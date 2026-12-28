-- Match the write permission for lesson progress to the actual media entitlement.
-- Keep manual admin previews working; customers must retain a valid paid entitlement.
alter policy progress_insert on public.lesson_progress
with check (user_id = (select auth.uid()) and public.efa_can_watch(lesson_id));
alter policy progress_update on public.lesson_progress
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and public.efa_can_watch(lesson_id));
