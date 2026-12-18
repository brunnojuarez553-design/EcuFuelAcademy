begin;
create table private.efa_reservations(ticket uuid primary key,intent uuid unique not null);
revoke all on private.efa_reservations from public,anon,authenticated;
grant select,insert,update on private.efa_reservations to service_role;
insert into public.products(name,slug,kind,price,active) values('Servicio a medida · uso interno','efa-servicio-privado','calibration',0,false);
create function public.efa_settled_tickets() returns setof uuid language sql stable security definer set search_path='' as $$
select s.ticket from private.efa_ticket_sales s join public.technical_requests t on t.id=s.ticket where t.user_id=auth.uid();$$;
revoke all on function public.efa_settled_tickets() from public,anon;
grant execute on function public.efa_settled_tickets() to authenticated;
create function public.efa_downloads(asset uuid default null) returns table(file_id uuid,filename text,product text,storage_path text,bytes bigint) language sql stable security definer set search_path='' as $$
select distinct a.id,a.label::text,i.name_snapshot,case when asset=a.id then a.object_key end,a.size_bytes from private.efa_pay_intents v join public.order_items i on i.order_id=v.id join lateral jsonb_array_elements(v.items) j on j->>'id'=i.product_id::text join public.product_assets pa on pa.product_id=i.product_id and (j->'assets') ? pa.asset_id::text join public.private_assets a on a.id=pa.asset_id where v.buyer=auth.uid() and a.provider='r2' and (asset is null or a.id=asset) and private.efa_paid(i.id,i.product_id);$$;
revoke all on function public.efa_downloads(uuid) from public,anon;
grant execute on function public.efa_downloads(uuid) to authenticated;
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
if op='reserve' then
 select * into strict v from private.efa_pay_intents where remote_id=p->>'remote' for update;
 if v.mode='live' and v.items->0->>'ticket' is not null then
 perform 1 from public.technical_requests where id=(v.items->0->>'ticket')::uuid and user_id=v.buyer and quote_amount=v.total and quote_currency='USD' and status in ('accepted','processing','delivered') for update;
 if not found then raise exception 'changed quote';end if;
 insert into private.efa_reservations(ticket,intent) values((v.items->0->>'ticket')::uuid,v.id) on conflict(ticket) do update set intent=excluded.intent where private.efa_reservations.intent=excluded.intent;
 if not found then raise exception 'reserved';end if;
 end if;return 'true';end if;
if op='create' then
 if (select count(*) from private.efa_pay_intents where buyer=u and created_at>now()-interval '5 minutes')>=10 then raise exception 'limit';end if;
 if p->>'ticket' is not null then
 select jsonb_build_array(jsonb_build_object('id',pr.id,'price',t.quote_amount,'name','Calibración #'||left(t.id::text,8),'ticket',t.id)),t.quote_amount into v.items,v.total
 from public.technical_requests t join public.products pr on pr.slug='efa-servicio-privado' and pr.kind='calibration' and not pr.active
 where t.id=(p->>'ticket')::uuid and t.user_id=u and t.status in ('accepted','processing','delivered') and t.quote_currency='USD' and t.quote_amount>0
 and not exists(select from private.efa_ticket_sales where ticket=t.id) for update of t;
 else
 select jsonb_agg(jsonb_build_object('id',pr.id,'name',pr.name,'price',pr.price,'course',c.id,'assets',f.ids)),sum(pr.price) into v.items,v.total
 from public.products pr left join public.courses c on c.product_id=pr.id and pr.kind='course'
 left join lateral(select jsonb_agg(pa.asset_id) ids from public.product_assets pa join public.private_assets a on a.id=pa.asset_id where pa.product_id=pr.id and a.provider='r2' and pr.kind in ('software','calibration')) f on true
 where pr.active and pr.price>0 and pr.currency='USD' and (p->'ids') ? pr.id::text and pr.slug<>'efa-servicio-privado' and (f.ids is not null or (c.id is not null and exists(select from public.course_modules m join public.lessons l on l.module_id=m.id where m.course_id=c.id and l.published) and not exists(select from public.enrollments e where e.course_id=c.id and e.user_id=u and e.status='active' and e.order_item_id is not null)));
 end if;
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
 insert into public.enrollments(user_id,course_id,order_item_id,status)
 select v.buyer,c.id,i.id,'active' from public.order_items i join public.courses c on c.product_id=i.product_id join jsonb_array_elements(v.items) j on j->>'course'=c.id::text where i.order_id=v.id
 on conflict(user_id,course_id) do update set order_item_id=excluded.order_item_id,status='active',granted_at=now();
 insert into private.efa_ticket_sales(ticket,item) select (j->>'ticket')::uuid,i.id from public.order_items i join jsonb_array_elements(v.items) j on j->>'id'=i.product_id::text where i.order_id=v.id and j->>'ticket' is not null on conflict do nothing;
 end if;end if;
end if;return to_jsonb(v);end $function$
;
commit;