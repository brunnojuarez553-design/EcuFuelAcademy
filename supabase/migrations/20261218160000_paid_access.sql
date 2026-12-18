begin;
create table private.efa_ticket_sales(ticket uuid primary key references public.technical_requests(id),item uuid unique not null references public.order_items(id));
create table private.efa_holds(capture text primary key,reason text not null);
revoke all on private.efa_ticket_sales,private.efa_holds from public,anon,authenticated;
grant select,insert on private.efa_holds,private.efa_ticket_sales to service_role;
create function private.efa_paid(iid uuid,pid uuid) returns boolean language sql stable security definer set search_path='' as $$
select exists(select from public.order_items i join public.orders o on o.id=i.order_id join public.payments p on p.order_id=o.id join private.efa_pay_intents v on v.id=o.id and v.buyer=o.user_id and v.capture_id=p.provider_reference
where o.user_id=auth.uid() and i.id=iid and i.product_id=pid and i.quantity=1 and i.unit_price>0
and o.status in ('paid','processing','shipped','completed') and o.total>0 and o.currency='USD'
and v.mode='live' and v.remote_id is not null and v.capture_id<>'' and v.total=o.total
and p.status='confirmed' and p.method='paypal' and p.currency=o.currency and p.amount=o.total
and exists(select from jsonb_array_elements(v.items) x where x->>'id'=pid::text and (x->>'price')::numeric=i.unit_price)
and not exists(select from private.efa_holds h where h.capture=v.capture_id)
and o.total=(select sum(unit_price*quantity) from public.order_items where order_id=o.id));$$;
create function private.efa_course(cid uuid) returns boolean language sql stable security definer set search_path='' as $$
select exists(select from public.enrollments e join public.courses c on e.course_id=c.id where c.id=cid and e.user_id=auth.uid() and e.status='active' and private.efa_paid(e.order_item_id,c.product_id));$$;
revoke all on function private.efa_paid(uuid,uuid),private.efa_course(uuid) from public,anon;
grant execute on function private.efa_course(uuid) to authenticated;
create policy efa_paid_enrollment on public.enrollments as restrictive for select to authenticated using (exists(select from public.admin_users where user_id=auth.uid()) or (user_id=auth.uid() and private.efa_course(course_id)));
create policy efa_no_guest on public.lessons as restrictive for select to anon using(false);
create policy efa_paid_lessons on public.lessons as restrictive for select to authenticated using (exists(select from public.admin_users where user_id=auth.uid()) or (published and exists(select from public.course_modules m join public.enrollments e on e.course_id=m.course_id where m.id=lessons.module_id and e.user_id=auth.uid() and e.status='active')));
create policy efa_paid_resources on public.academy_resources as restrictive for select using (exists(select from public.admin_users where user_id=auth.uid()) or exists(select from public.lessons l where l.id=academy_resources.lesson_id and l.published));
CREATE OR REPLACE FUNCTION public.my_certificate(cid uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); token uuid;
begin
 if uid is null or not private.efa_course(cid) or not exists(select from public.enrollments where user_id=uid and course_id=cid and status='active') then return null;end if;
 perform pg_advisory_xact_lock(hashtext(uid::text),hashtext(cid::text));
 select code into token from private.course_certificates where student=uid and course=cid;
 if found then return token; end if;
 if not (select count(*)>0 and count(*)=count(p.lesson_id) from public.course_modules m join public.lessons l on l.module_id=m.id and l.published left join public.lesson_progress p on p.user_id=uid and p.lesson_id=l.id and p.completed where m.course_id=cid) then return null;end if;
 insert into private.course_certificates(student,course,holder,title,instructor)
 select uid,cid,btrim(f.full_name),p.name,c.instructor from public.courses c join public.products p on p.id=c.product_id join public.profiles f on f.id=uid where c.id=cid and length(trim(f.full_name))>0 and f.full_name not like '%@%' returning code into token;
 return token;
end $function$
;
CREATE OR REPLACE FUNCTION private.list_request_files(p_request uuid)
 RETURNS TABLE(id uuid, label text, size_bytes bigint, purpose text, created_at timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select a.id,a.label,a.size_bytes,ra.purpose,a.created_at
 from public.technical_requests r
 join public.request_assets ra on ra.request_id = r.id
 join public.private_assets a on a.id = ra.asset_id
 where r.id = p_request and a.provider = 'r2'
 and a.object_key = 'requests/' || r.id || '/' || a.id
 and auth.uid() is not null
 and (exists(select from public.admin_users au where au.user_id = auth.uid())
 or (r.user_id = auth.uid() and (ra.purpose='input' or (ra.purpose='chat' and exists(select from public.request_messages msg where msg.ticket=r.id and msg.asset=a.id and msg.sender=r.user_id and not msg.staff)) or (ra.purpose in ('delivery','chat') and r.status='delivered' and exists(select from private.efa_ticket_sales s join public.order_items i on i.id=s.item join public.products prod on prod.id=i.product_id where s.ticket=r.id and prod.kind='calibration' and r.quote_amount=i.unit_price and r.quote_currency='USD' and private.efa_paid(i.id,i.product_id))))))
 order by a.created_at;
$function$
;
CREATE OR REPLACE FUNCTION public.efa_pay_bridge(op text, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v private.efa_pay_intents; u uuid:=(p->>'buyer')::uuid;
begin

if op='hold' then insert into private.efa_holds(capture,reason) values(p->>'capture',p->>'reason') on conflict do nothing;return 'true';end if;
if op='config' then return (select to_jsonb(sealed) from private.efa_pay_config);end if;
if op='save' then
 if not exists(select 1 from public.admin_users a where a.user_id=u) then raise exception 'denied';end if;
 insert into private.efa_pay_config(sealed) values(p->>'sealed') on conflict(id) do update set sealed=excluded.sealed;return 'true';end if;
if op='create' then
 if (select count(*) from private.efa_pay_intents where buyer=u and created_at>now()-interval '5 minutes')>=10 then raise exception 'limit';end if;
 select jsonb_agg(jsonb_build_object('id',id,'name',name,'price',price)),sum(price) into v.items,v.total from public.products where active and price>0 and currency='USD' and kind='software' and (p->'ids') ? id::text;
 if v.total is null or jsonb_array_length(v.items)<>jsonb_array_length(p->'ids') or v.total<>(p->>'total')::numeric then raise exception 'price';end if;
 insert into private.efa_pay_intents(id,buyer,mode,merchant,items,total) values((p->>'id')::uuid,u,p->>'mode',p->>'merchant',v.items,v.total) returning * into v;
elsif op='link' then update private.efa_pay_intents set remote_id=p->>'remote' where id=(p->>'id')::uuid and remote_id is null returning * into v;
else
 select * into strict v from private.efa_pay_intents where remote_id=p->>'remote' for update;
 if op='paid' and v.capture_id is null then
 update private.efa_pay_intents set capture_id=p->>'capture' where id=v.id returning * into v;
 if v.mode='live' then
 insert into public.orders(id,user_id,status,total,currency) values(v.id,v.buyer,'paid',v.total,'USD');
 insert into public.order_items(order_id,product_id,name_snapshot,quantity,unit_price) select v.id,(x->>'id')::uuid,x->>'name',1,(x->>'price')::numeric from jsonb_array_elements(v.items) x;
 insert into public.payments(order_id,method,provider_reference,amount,currency,status) values(v.id,'paypal',v.capture_id,v.total,'USD','confirmed');
 end if;end if;
end if;return to_jsonb(v);end $function$
;
commit;