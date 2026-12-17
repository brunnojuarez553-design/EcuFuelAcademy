create table public.shop_inquiries (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 items jsonb not null,
 status text not null default 'Recibida' check(status in ('Recibida','En revisión','Respondida','Cerrada')),
 response text check(char_length(response)<=1500),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(status <> 'Respondida' or coalesce(length(trim(response)),0)>0)
);
create index shop_inquiries_owner on public.shop_inquiries(user_id,created_at desc);
create index shop_inquiries_recent on public.shop_inquiries(created_at desc);
alter table public.shop_inquiries enable row level security;
revoke all on public.shop_inquiries from public,anon,authenticated;
grant select,insert(items),update(status,response) on public.shop_inquiries to authenticated;
create policy inquiry_read on public.shop_inquiries for select to authenticated using(user_id=(select auth.uid()) or exists(select from public.admin_users where user_id=(select auth.uid())));
create policy inquiry_send on public.shop_inquiries for insert to authenticated with check(user_id=(select auth.uid()));
create policy inquiry_answer on public.shop_inquiries for update to authenticated using(exists(select from public.admin_users where user_id=(select auth.uid())));
create function private.check_shop_inquiry() returns trigger language plpgsql set search_path='' as $$
declare snapshot jsonb;
begin
new.updated_at:=clock_timestamp();
if tg_op='INSERT' then
if jsonb_typeof(new.items)<>'array' or jsonb_array_length(new.items) not between 1 and 50 then raise exception 'Invalid cart';end if;
perform pg_advisory_xact_lock(hashtext(new.user_id::text));
if exists(select from public.shop_inquiries where user_id=new.user_id and created_at>now()-interval '30 seconds') then raise exception 'Wait 30 seconds';end if;
select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'qty',i.qty,'price',p.price,'currency',p.currency) order by p.name) into snapshot
from jsonb_to_recordset(new.items) i(id uuid,qty int) join public.products p on p.id=i.id
where p.active and p.kind in ('software','physical') and i.qty between 1 and (case when p.kind='software' then 1 else least(99,coalesce(p.stock,99)) end)
having count(distinct p.id)=jsonb_array_length(new.items);
if snapshot is null then raise exception 'Invalid cart';end if;
new.items:=snapshot;
end if;
return new;
end $$;
revoke all on function private.check_shop_inquiry() from public,anon,authenticated;
create trigger check_inquiry before insert or update on public.shop_inquiries for each row execute function private.check_shop_inquiry();
create trigger log_inquiry after update on public.shop_inquiries for each row execute function private.record_admin_activity();