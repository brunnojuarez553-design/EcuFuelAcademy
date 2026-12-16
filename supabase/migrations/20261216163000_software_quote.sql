alter table public.products drop constraint software_draft_price,add constraint software_quote_price check (price is not null or kind='software');
create or replace function public.catalog_prices(ids uuid[],amount numeric) returns integer language plpgsql security invoker set search_path='' as $$
declare n int;
begin
 if not exists(select from public.admin_users where user_id=auth.uid()) or amount is null or amount<=0 or amount<>round(amount,2) then raise exception 'Invalid';end if;
 update public.products set price=amount where id=any(ids) and currency='USD' and (not active or price is null);
 get diagnostics n=row_count;
 if n<>cardinality(ids) then raise exception 'Refresh';end if;return n;
end $$;