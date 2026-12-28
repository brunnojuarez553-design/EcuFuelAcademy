-- Group once by model/year, then aggregate by brand to avoid sorting composite distinct keys.
-- SECURITY INVOKER preserves existing registered-user access policies.
create or replace function public.diagram_catalog_brands()
returns table(brand text, model_count bigint, document_count bigint)
language sql stable security invoker set search_path = ''
as $function$
 select x.brand,count(*),sum(x.n)::bigint
 from (select d.brand,d.model,d.model_year,count(*) n
       from public.diagram_files d where d.published
       group by d.brand,d.model,d.model_year) x
 group by x.brand order by x.brand
$function$;
