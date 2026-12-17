create index bookmarks_course_idx on public.academy_bookmarks(course_id);
create index bookmarks_lesson_idx on public.academy_bookmarks(lesson_id);
create index certificates_course_idx on private.course_certificates(course);
alter table public.delivery_downloads add column id bigint generated always as identity primary key;
revoke insert,update,delete,truncate,references,trigger on public.admin_users,public.orders,public.payments,public.delivery_downloads from public,anon,authenticated;
create table public.admin_activity(id bigint generated always as identity primary key, actor uuid not null, entity text not null, operation text not null,target text,created_at timestamptz default now() not null);
alter table public.admin_activity enable row level security;
revoke all on public.admin_activity from public,anon,authenticated;
grant select on public.admin_activity to authenticated;
create policy activity_admin on public.admin_activity for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create function private.record_admin_activity() returns trigger language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r jsonb;
begin
if exists(select from public.admin_users where user_id=u) then
if tg_op='UPDATE' and new is not distinct from old then return null;end if;
r:=case when tg_op='DELETE' then to_jsonb(old) else to_jsonb(new) end;
insert into public.admin_activity(actor,entity,operation,target) values(u,tg_table_name,tg_op,left(coalesce(r->>'name',r->>'title',r->>'reference_key',r->>'id',r->>'course_id'),100));
end if;
return null;
end $$;
revoke all on function private.record_admin_activity() from public,anon,authenticated;
do $$declare t text;begin
foreach t in array array['products','categories','technical_requests','courses','course_modules','lessons','academy_resources','enrollments','stock_price_drafts'] loop
execute format('create trigger log_admin_activity after insert or update or delete on public.%I for each row execute function private.record_admin_activity()',t);
end loop;end $$;