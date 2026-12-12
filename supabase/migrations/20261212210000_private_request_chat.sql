alter table public.request_assets drop constraint request_assets_purpose_check, add constraint request_assets_purpose_check check(purpose in ('input','delivery','chat'));
alter table public.ecu_notifications drop constraint ecu_notifications_kind_check, add constraint ecu_notifications_kind_check check(kind in ('received','quoted','delivered','chat_admin','chat_client'));
create table public.request_messages(
 id uuid primary key default gen_random_uuid(),
 ticket uuid not null references public.technical_requests(id) on delete cascade,
 sender uuid not null default auth.uid(),
 staff boolean not null default false,
 body text not null default '' check(length(body)<=2000),
 asset uuid unique references public.private_assets(id) on delete cascade,
 created_at timestamptz not null default clock_timestamp(),
 check(asset is not null or length(trim(body))>0));
create index request_chat_order on public.request_messages(ticket,created_at desc,id);
alter table public.request_messages enable row level security;
revoke all on public.request_messages from public,anon,authenticated;
grant select,insert(ticket,body) on public.request_messages to authenticated;
create policy ticket_chat_read on public.request_messages for select to authenticated using(exists(select from public.technical_requests t where t.id=request_messages.ticket and (t.user_id=(select auth.uid()) or exists(select 1 from public.admin_users au where au.user_id=(select auth.uid())))));
create policy ticket_chat_post on public.request_messages for insert to authenticated with check(sender=(select auth.uid()) and exists(select from public.technical_requests t where t.id=request_messages.ticket and (t.user_id=(select auth.uid()) or exists(select 1 from public.admin_users au where au.user_id=(select auth.uid()))) and t.status<>'cancelled'));
create function private.chat_before() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.staff:=exists(select from public.admin_users a where a.user_id=new.sender);
 return new;
end $$;
create function private.chat_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.ecu_notifications(ticket,recipient,kind)
 select new.ticket,x.recipient,x.kind from (
 select user_id as recipient,'chat_admin' as kind from public.admin_users where not new.staff
 union all select user_id,'chat_client' from public.technical_requests where id=new.ticket and new.staff
 ) x where x.recipient<>new.sender
 on conflict(ticket,recipient,kind) do update set is_read=false,created_at=clock_timestamp();
 return new;
end $$;
revoke all on function private.chat_before(),private.chat_notice() from public,anon,authenticated;
create trigger chat_before before insert on public.request_messages for each row execute function private.chat_before();
create trigger chat_notice after insert on public.request_messages for each row execute function private.chat_notice();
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
    not coalesce((p_purpose='chat' and (v_admin or v_request.user_id=v_user) and v_request.status<>'cancelled') or
    (p_purpose = 'input' and v_request.user_id = v_user and v_request.status in ('received','reviewing','quoted')) or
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
 if p_purpose='chat' then
 insert into public.request_messages(ticket,asset,body) values(p_request,p_asset,trim(p_label));
 end if;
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
 or (r.user_id = auth.uid() and (ra.purpose in ('input','chat') or r.status = 'delivered')))
 order by a.created_at;
$$;

