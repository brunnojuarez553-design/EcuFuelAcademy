create table public.academy_resources(
 id uuid primary key default gen_random_uuid(),
 lesson_id uuid not null references public.lessons(id) on delete cascade,
 kind text not null check(kind in ('video','material')),
 label text not null check(length(trim(label)) between 1 and 160),
 video_id uuid,
 size_bytes integer,
 created_at timestamptz not null default now(),
 check((kind='video' and video_id is not null and size_bytes is null) or
 (kind='material' and video_id is null and size_bytes is not null and size_bytes between 1 and 3145728)));
create index academy_resource_lesson on public.academy_resources(lesson_id);
create unique index academy_one_video on public.academy_resources(lesson_id) where kind='video';
alter table public.academy_resources enable row level security;
revoke all on public.academy_resources from public,anon,authenticated;
grant select,insert,delete,update(label,video_id) on public.academy_resources to authenticated;
create policy academy_staff on public.academy_resources for all to authenticated
 using(exists(select from public.admin_users where user_id=(select auth.uid())))
 with check(exists(select from public.admin_users where user_id=(select auth.uid())));
create policy active_students on public.academy_resources for select to authenticated using(
 exists(select from public.lessons l join public.course_modules m on m.id=l.module_id join public.enrollments e on e.course_id=m.course_id
 where l.id=academy_resources.lesson_id and l.published and e.user_id=(select auth.uid()) and e.status='active'));
create table public.academy_bookmarks(
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 course_id uuid not null references public.courses(id) on delete cascade,
 lesson_id uuid not null references public.lessons(id) on delete cascade,
 primary key(user_id,course_id));
alter table public.academy_bookmarks enable row level security;
revoke all on public.academy_bookmarks from public,anon,authenticated;
grant select,insert,update on public.academy_bookmarks to authenticated;
create policy student_bookmark on public.academy_bookmarks for all to authenticated
 using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and exists(
 select from public.lessons l join public.course_modules m on m.id=l.module_id join public.enrollments e on e.course_id=m.course_id
 where l.id=academy_bookmarks.lesson_id and m.course_id=academy_bookmarks.course_id and l.published and e.status='active' and e.user_id=(select auth.uid())));