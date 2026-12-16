insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('catalog-covers','catalog-covers',true,3145728,array['image/jpeg','image/png','image/webp']);
create policy catalog_cover_upload on storage.objects for insert to authenticated with check(bucket_id='catalog-covers' and exists(select from public.admin_users where user_id=(select auth.uid())));
create function public.catalog_files(pid uuid, filename text default null, path text default null, bytes bigint default null, detach uuid default null)
returns table(asset uuid,title text,size_bytes bigint) language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from public.admin_users where user_id=auth.uid()) then raise exception 'Forbidden';end if;
 perform 1 from public.products where id=pid for update;
 if not found then raise exception 'Missing product';end if;
 if detach is not null then
 delete from public.product_assets where product_id=pid and asset_id=detach;
 elsif filename is not null then
 if path is null or path !~ ('^catalog/'||pid::text||'/[a-f0-9-]{36}$') or bytes is null or bytes<1 or length(filename)>200 then raise exception 'Invalid file';end if;
 with a as (insert into public.private_assets(provider,object_key,label,size_bytes,mime_type) values ('r2',path,filename,bytes,'application/octet-stream') returning id)
 insert into public.product_assets(product_id,asset_id) select pid,id from a;
 end if;
 return query select a.id,a.label,a.size_bytes from public.product_assets p join public.private_assets a on a.id=p.asset_id where p.product_id=pid;
end $$;
create function public.catalog_prices(ids uuid[],amount numeric) returns integer language plpgsql security invoker set search_path='' as $$
declare n int;
begin
 if not exists(select from public.admin_users where user_id=auth.uid()) or amount is null or amount<=0 or amount<>round(amount,2) then raise exception 'Invalid';end if;
 update public.products set price=amount where id=any(ids) and currency='USD' and not active;
 get diagnostics n=row_count;
 if n<>cardinality(ids) then raise exception 'Refresh';end if;return n;
end $$;
revoke all on function public.catalog_files(uuid,text,text,bigint,uuid),public.catalog_prices(uuid[],numeric) from public,anon;
grant execute on function public.catalog_files(uuid,text,text,bigint,uuid),public.catalog_prices(uuid[],numeric) to authenticated;
create table public.delivery_downloads(asset uuid not null, downloaded_at timestamptz default now() not null);
alter table public.delivery_downloads enable row level security;
revoke all on public.delivery_downloads from anon,authenticated;
grant select on public.delivery_downloads to authenticated;
create policy downloads_admin on public.delivery_downloads for select to authenticated using(exists(select from public.admin_users where user_id=(select auth.uid())));
create function public.log_delivery_download(ticket uuid,file_id uuid) returns void language sql security definer set search_path='' as $$
 insert into public.delivery_downloads(asset) select file_id where exists(select from public.technical_requests r join public.request_assets a on a.request_id=r.id where r.id=ticket and r.user_id=auth.uid() and r.status='delivered' and a.asset_id=file_id and a.purpose='delivery');
$$;
revoke all on function public.log_delivery_download(uuid,uuid) from public,anon;
grant execute on function public.log_delivery_download(uuid,uuid) to authenticated;