create function public.academy_start(title_in text, slug_in text, teacher text, summary_in text, usd numeric, outline jsonb)
returns uuid language plpgsql security invoker set search_path='' as $$
declare pid uuid; cid uuid; mid uuid; item jsonb; pos int:=0;
begin
 if not exists(select from public.admin_users where user_id=auth.uid()) or usd is null or usd<=0 or trim(title_in)='' or jsonb_array_length(outline) not between 1 and 50 then raise exception 'Invalid'; end if;
 insert into public.products(name,slug,kind,description,price,currency,active) values(title_in,slug_in,'course',summary_in,usd,'USD',true) returning id into pid;
 insert into public.courses(product_id,instructor,syllabus) values(pid,teacher,(select string_agg(v->>'title',E'\n' order by i) from jsonb_array_elements(outline) with ordinality a(v,i))) returning id into cid;
 for item in select * from jsonb_array_elements(outline) loop
 pos:=pos+1;
 insert into public.course_modules(course_id,title,position) values(cid,item->>'title',pos) returning id into mid;
 insert into public.lessons(module_id,title,position,description,published) select mid,l,i::int,'',false from jsonb_array_elements_text(item->'lessons') with ordinality as a(l,i);
 end loop;
 return cid;
end $$;
create function public.academy_report(cid uuid) returns table(student uuid, total bigint, finished bigint, last_change timestamptz)
language sql stable security definer set search_path='' as $$
 select e.user_id,count(l.id),count(p.lesson_id) filter(where p.completed),max(p.updated_at)
 from public.enrollments e left join public.course_modules m on m.course_id=e.course_id
 left join public.lessons l on l.module_id=m.id and l.published
 left join public.lesson_progress p on p.user_id=e.user_id and p.lesson_id=l.id
 where e.course_id=cid and e.status='active' and exists(select from public.admin_users where user_id=auth.uid())
 group by e.user_id;
$$;
revoke all on function public.academy_start(text,text,text,text,numeric,jsonb),public.academy_report(uuid) from public,anon;
grant execute on function public.academy_start(text,text,text,text,numeric,jsonb),public.academy_report(uuid) to authenticated;