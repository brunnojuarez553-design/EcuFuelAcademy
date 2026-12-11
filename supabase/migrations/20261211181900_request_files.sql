create or replace function private.check_request_file_upload(
 p_request uuid, p_asset uuid, p_purpose text, p_label text, p_size integer
) returns void
language plpgsql security definer set search_path = '' as $$
declare
 v_user uuid := auth.uid();
 v_admin boolean;
 v_request public.technical_requests%rowtype;
begin
 select * into v_request from public.technical_requests where id = p_request;
 select exists(select from public.admin_users where user_id = v_user) into v_admin;
 if v_user is null or v_request.id is null or p_asset is null or
    p_purpose is null or p_size is null or p_size not between 1 and 3145728 or
    p_label is null or char_length(trim(p_label)) not between 1 and 180 or
    not coalesce((p_purpose = 'input' and v_request.user_id = v_user and v_request.status in ('received','reviewing','quoted')) or
    (p_purpose = 'delivery' and v_admin and v_request.status not in ('cancelled','delivered')), false)
 then raise exception using errcode = '42501', message = 'Carga no permitida'; end if;
 if (select count(*) from public.request_assets where request_id = p_request and purpose = p_purpose) >= 10
 then raise exception using errcode = '42501', message = 'Límite de archivos alcanzado'; end if;
end;
$$;

create or replace function private.register_request_file(
 p_request uuid, p_asset uuid, p_purpose text, p_label text, p_size integer
) returns void
language plpgsql security definer set search_path = '' as $$
begin
 perform 1 from public.technical_requests where id = p_request for update;
 perform private.check_request_file_upload(p_request,p_asset,p_purpose,p_label,p_size);
 insert into public.private_assets (id, provider, object_key, label, size_bytes, mime_type)
 values (p_asset,'r2','requests/' || p_request || '/' || p_asset,trim(p_label),p_size,'application/octet-stream');
 insert into public.request_assets (request_id, asset_id, purpose)
 values (p_request,p_asset,p_purpose);
end;
$$;

create or replace function private.list_request_files(p_request uuid)
returns table(id uuid,label text,size_bytes bigint,purpose text,created_at timestamptz)
language sql stable security definer set search_path = '' as $$
 select a.id,a.label,a.size_bytes,ra.purpose,a.created_at
 from public.technical_requests r
 join public.request_assets ra on ra.request_id = r.id
 join public.private_assets a on a.id = ra.asset_id
 where r.id = p_request and a.provider = 'r2'
 and a.object_key = 'requests/' || r.id || '/' || a.id
 and auth.uid() is not null
 and (exists(select from public.admin_users au where au.user_id = auth.uid())
 or (r.user_id = auth.uid() and (ra.purpose = 'input' or r.status = 'delivered')))
 order by a.created_at;
$$;

create or replace function public.check_request_file_upload(p_request uuid,p_asset uuid,p_purpose text,p_label text,p_size integer)
returns void language sql security invoker set search_path = '' as $$
 select private.check_request_file_upload(p_request,p_asset,p_purpose,p_label,p_size);
$$;
create or replace function public.register_request_file(p_request uuid,p_asset uuid,p_purpose text,p_label text,p_size integer)
returns void language sql security invoker set search_path = '' as $$
 select private.register_request_file(p_request,p_asset,p_purpose,p_label,p_size);
$$;
create or replace function public.list_request_files(p_request uuid)
returns table(id uuid,label text,size_bytes bigint,purpose text,created_at timestamptz)
language sql stable security invoker set search_path = '' as $$
 select * from private.list_request_files(p_request);
$$;

grant usage on schema private to authenticated;
revoke all on function private.check_request_file_upload(uuid,uuid,text,text,integer),private.register_request_file(uuid,uuid,text,text,integer),private.list_request_files(uuid),public.check_request_file_upload(uuid,uuid,text,text,integer),public.register_request_file(uuid,uuid,text,text,integer),public.list_request_files(uuid) from public,anon;
grant execute on function private.check_request_file_upload(uuid,uuid,text,text,integer),private.register_request_file(uuid,uuid,text,text,integer),private.list_request_files(uuid),public.check_request_file_upload(uuid,uuid,text,text,integer),public.register_request_file(uuid,uuid,text,text,integer),public.list_request_files(uuid) to authenticated;
