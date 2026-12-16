create table private.course_certificates(
 code uuid primary key default gen_random_uuid(), student uuid not null references auth.users(id) on delete cascade,
 course uuid not null references public.courses(id) on delete cascade, holder text not null, title text not null, instructor text,
 issued timestamptz not null default now(), unique(student,course));
revoke all on private.course_certificates from public,anon,authenticated;
alter table private.course_certificates enable row level security;
create function public.my_certificate(cid uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); token uuid;
begin
 if uid is null or not exists(select from public.enrollments where user_id=uid and course_id=cid and status='active') then return null;end if;
 perform pg_advisory_xact_lock(hashtext(uid::text),hashtext(cid::text));
 select code into token from private.course_certificates where student=uid and course=cid;
 if found then return token; end if;
 if not (select count(*)>0 and count(*)=count(p.lesson_id) from public.course_modules m join public.lessons l on l.module_id=m.id and l.published left join public.lesson_progress p on p.user_id=uid and p.lesson_id=l.id and p.completed where m.course_id=cid) then return null;end if;
 insert into private.course_certificates(student,course,holder,title,instructor)
 select uid,cid,btrim(f.full_name),p.name,c.instructor from public.courses c join public.products p on p.id=c.product_id join public.profiles f on f.id=uid where c.id=cid and length(trim(f.full_name))>0 and f.full_name not like '%@%' returning code into token;
 return token;
end $$;
create function private.issue_certificate() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.completed and new.user_id=auth.uid() then perform public.my_certificate(m.course_id) from public.course_modules m join public.lessons l on l.module_id=m.id where l.id=new.lesson_id and l.published;end if;
 return new;
end $$;
create trigger award_course after insert or update of completed on public.lesson_progress for each row execute function private.issue_certificate();
create function public.verify_certificate(token uuid) returns table(holder text,title text,instructor text,issued timestamptz,personal boolean) language sql stable security definer set search_path='' as $$
 select case when auth.uid()=c.student then c.holder else left(c.holder,1)||'. '||case when strpos(c.holder,' ')>0 then left(regexp_replace(c.holder,'^.* ',''),1)||'.' else '' end end,c.title,c.instructor,c.issued,coalesce(auth.uid()=c.student,false)
 from private.course_certificates c join public.enrollments e on e.course_id=c.course and e.user_id=c.student and e.status='active' where c.code=token
$$;
revoke all on function public.my_certificate(uuid),private.issue_certificate(),public.verify_certificate(uuid) from public,anon,authenticated;
grant execute on function public.my_certificate(uuid) to authenticated;
grant execute on function public.verify_certificate(uuid) to authenticated,anon;