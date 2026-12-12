create table public.customer_vehicles(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 nickname text not null default '' check(length(nickname)<=60),
 vehicle_make text not null check(length(trim(vehicle_make)) between 1 and 100),
 vehicle_model text not null check(length(trim(vehicle_model)) between 1 and 100),
 vehicle_year integer check(vehicle_year between 1900 and 2100),
 engine text check(length(engine)<=100), ecu text check(length(ecu)<=120),
 created_at timestamptz not null default now(),
 unique(owner_id,id));
alter table public.customer_vehicles enable row level security;
revoke all on public.customer_vehicles from public,anon,authenticated;
grant select,delete,insert(nickname,vehicle_make,vehicle_model,vehicle_year,engine,ecu),update(nickname,vehicle_make,vehicle_model,vehicle_year,engine,ecu) on public.customer_vehicles to authenticated;
create policy vehicle_owner on public.customer_vehicles for all to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
alter table public.technical_requests add column garage_id uuid,
 add constraint request_own_vehicle foreign key(user_id,garage_id) references public.customer_vehicles(owner_id,id) on delete set null (garage_id);
create index requests_by_vehicle on public.technical_requests(user_id,garage_id);
grant select(garage_id),insert(garage_id) on public.technical_requests to authenticated;
create function public.assign_own_vehicle(ticket uuid,vehicle uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (vehicle is not null and not exists(select from public.customer_vehicles where id=vehicle and owner_id=auth.uid())) then raise insufficient_privilege;end if;
 update public.technical_requests set garage_id=vehicle where id=ticket and user_id=auth.uid();
 if not found then raise insufficient_privilege;end if;
end $$;
revoke all on function public.assign_own_vehicle(uuid,uuid) from public,anon;
grant execute on function public.assign_own_vehicle(uuid,uuid) to authenticated;