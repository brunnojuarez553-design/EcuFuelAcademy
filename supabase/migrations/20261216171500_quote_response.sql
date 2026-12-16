create function public.respond_estimate(ticket_id uuid, expected_amount numeric, expected_currency text, expected_time timestamptz, approve boolean)
returns text language plpgsql security definer set search_path='' as $$
declare chosen text:=case when approve then 'accepted' else 'reviewing' end;
begin
 if approve is null then raise exception 'Invalid';end if;
 update public.technical_requests set status=chosen,updated_at=clock_timestamp()
 where id=ticket_id and user_id=auth.uid() and status='quoted' and quote_amount=expected_amount and quote_currency=expected_currency and updated_at=expected_time;
 if not found then raise exception 'Refresh';end if;
 insert into public.request_messages(ticket,sender,staff,body) values(ticket_id,auth.uid(),false,
 (case when approve then 'Acepté la cotización de ' else 'Solicité revisar la cotización de ' end)||expected_currency||' '||expected_amount::text||'.');
 return chosen;
end $$;
revoke all on function public.respond_estimate(uuid,numeric,text,timestamptz,boolean) from public,anon;
grant execute on function public.respond_estimate(uuid,numeric,text,timestamptz,boolean) to authenticated;
create function private.guard_estimate() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status='accepted' and old.status<>'accepted' and (old.status<>'quoted' or auth.uid() is distinct from old.user_id or auth.uid() is null) then raise exception 'Owner approval required';end if;
 if new.status='processing' and old.status not in ('accepted','processing') then raise exception 'Approval required';end if;
 if new.status in ('accepted','processing','delivered') and (new.quote_amount is distinct from old.quote_amount or new.quote_currency is distinct from old.quote_currency) then raise exception 'New quote required';end if;
 if new.status='delivered' and old.status<>'delivered' and (old.status<>'processing' or not exists(select from public.request_assets where request_id=new.id and purpose='delivery')) then raise exception 'Delivery file required';end if;
 if new.status='quoted' and (new.quote_amount is null or new.quote_currency is null) then raise exception 'Missing price';end if;
 return new;
end $$;
create trigger guard_estimate before update of status,quote_amount,quote_currency on public.technical_requests for each row execute function private.guard_estimate();