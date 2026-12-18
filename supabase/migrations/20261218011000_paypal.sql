begin;
create table if not exists private.efa_pay_config(id boolean primary key default true check(id), sealed text not null);
create table if not exists private.efa_pay_intents(id uuid primary key, buyer uuid not null, mode text not null, merchant text not null, items jsonb not null,total numeric not null, remote_id text unique, capture_id text unique, created_at timestamptz default now());
create or replace function public.efa_pay_bridge(op text,p jsonb) returns jsonb language plpgsql security invoker set search_path='' as $$
declare v private.efa_pay_intents; u uuid:=(p->>'buyer')::uuid;
begin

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
end if;return to_jsonb(v);end $$;
revoke all on function public.efa_pay_bridge(text,jsonb) from public,authenticated,anon;
grant execute on function public.efa_pay_bridge(text,jsonb) to service_role;
grant usage on schema private to service_role;
grant select,insert,update on private.efa_pay_config,private.efa_pay_intents to service_role;
commit;