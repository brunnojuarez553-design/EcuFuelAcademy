alter table public.profiles add column if not exists workshop_owner boolean, add column if not exists contact_email text;
grant select (workshop_owner,contact_email) on public.profiles to authenticated;
grant insert (country,city,workshop,workshop_owner) on public.profiles to authenticated;
grant update (country,city,workshop,workshop_owner,avatar_jpg,email_quotes,email_deliveries) on public.profiles to authenticated;
update public.profiles p set contact_email=u.email from auth.users u where p.id=u.id;
create or replace function private.diagram_profile_on_signup() returns trigger language plpgsql security definer set search_path='' as $$
declare m jsonb:=coalesce(new.raw_user_meta_data,'{}'::jsonb);
begin
 if tg_op='UPDATE' then
  update public.profiles set contact_email=new.email where id=new.id;
  return new;
 end if;
 if new.raw_app_meta_data->>'provider'='email' and new.invited_at is null and new.email_confirmed_at is null then
  if length(trim(coalesce(m->>'full_name',''))) not between 2 and 100 or length(trim(coalesce(m->>'country',''))) not between 2 and 80 or length(trim(coalesce(m->>'city',''))) not between 2 and 80 or coalesce(m->>'phone','') !~ '^\+[1-9][0-9]{6,14}$' or jsonb_typeof(m->'workshop_owner') is distinct from 'boolean' then
   raise exception 'Complete los datos obligatorios de registro' using errcode='23514';
  end if;
 end if;
 if length(trim(coalesce(m->>'full_name',''))) between 2 and 100 and length(trim(coalesce(m->>'country',''))) between 2 and 80 and length(trim(coalesce(m->>'city',''))) between 2 and 80 and coalesce(m->>'phone','') ~ '^\+[1-9][0-9]{6,14}$' and jsonb_typeof(m->'workshop_owner')='boolean' then
  insert into public.profiles(id,full_name,country,city,phone,workshop_owner,contact_email) values(new.id,trim(m->>'full_name'),trim(m->>'country'),trim(m->>'city'),m->>'phone',(m->>'workshop_owner')::boolean,new.email) on conflict(id) do nothing;
 end if;
 return new;
end $$;
revoke all on function private.diagram_profile_on_signup() from public,anon,authenticated;
create trigger diagram_profile_signup after insert on auth.users for each row execute function private.diagram_profile_on_signup();
create trigger diagram_email_sync after update of email on auth.users for each row execute function private.diagram_profile_on_signup();
create or replace function private.diagram_profile_email() returns trigger language plpgsql security definer set search_path='' as $$begin select email into new.contact_email from auth.users where id=new.id; return new;end$$;
revoke all on function private.diagram_profile_email() from public,anon,authenticated;
create trigger diagram_profile_email before insert on public.profiles for each row execute function private.diagram_profile_email();
create table public.diagram_files(
 id uuid primary key default gen_random_uuid(),
 brand text not null check(length(trim(brand)) between 1 and 80),
 model text not null check(length(trim(model)) between 1 and 120),
 model_year integer check(model_year between 1900 and 2100),
 title text not null check(length(trim(title)) between 1 and 240),
 bytes bigint not null check(bytes between 5 and 104857600),
 source_path text not null check(length(source_path) between 1 and 1000),
 published boolean not null default true,
 created_at timestamptz not null default now(),
 unique(source_path)
);
alter table public.diagram_files enable row level security;
revoke all on public.diagram_files from anon,authenticated;
grant select,insert,update on public.diagram_files to authenticated;
create policy diagram_read on public.diagram_files for select to authenticated using (exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())) or (published and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and length(trim(p.full_name))>=2 and length(trim(p.country))>=2 and length(trim(p.city))>=2 and p.phone ~ '^\+[1-9][0-9]{6,14}$' and p.workshop_owner is not null)));
create policy diagram_admin_insert on public.diagram_files for insert to authenticated with check (exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
create policy diagram_admin_update on public.diagram_files for update to authenticated using (exists(select 1 from public.admin_users a where a.user_id=(select auth.uid()))) with check (exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
create index diagram_brand_model_idx on public.diagram_files(brand,model,model_year);