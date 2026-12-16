alter table public.products alter column price drop not null,
add constraint software_draft_price check (price is not null or (kind='software' and active=false)),
add constraint software_publish_price check (kind<>'software' or not active or price>0) not valid;