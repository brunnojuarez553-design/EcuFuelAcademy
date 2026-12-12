alter table public.profiles
 add column workshop text check(length(workshop)<=100),
 add column country text check(length(country)<=80),
 add column city text check(length(city)<=80),
 add column avatar_jpg text check(length(avatar_jpg)<=100000 and avatar_jpg like 'data:image/jpeg;base64,/9j/%'),
 add column email_quotes boolean not null default true,
 add column email_deliveries boolean not null default true;

create function ecu_mail.respect_preferences() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select from public.technical_requests r join public.profiles p on p.id=r.user_id where r.id=new.ticket and
 ((new.kind='quoted' and not p.email_quotes) or (new.kind='delivered' and not p.email_deliveries))) then
 new.finished=now(); new.result=0;
 end if;
 return new;
end $$;
revoke all on function ecu_mail.respect_preferences() from public,anon,authenticated;
create trigger check_preferences before insert on ecu_mail.queue for each row execute function ecu_mail.respect_preferences();

create table public.stock_price_drafts(
 reference_key text primary key check(length(reference_key) between 1 and 600),
 usd numeric(10,2) not null check(usd>0 and usd<=99999999.99)
);
alter table public.stock_price_drafts enable row level security;
revoke all on public.stock_price_drafts from public,anon,authenticated;
grant select,insert,update on public.stock_price_drafts to authenticated;
create policy draft_admin on public.stock_price_drafts for all to authenticated using (exists(select from public.admin_users where user_id=(select auth.uid()))) with check (exists(select from public.admin_users where user_id=(select auth.uid())));