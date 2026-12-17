-- Sépare les droits d'écriture par opération (déjà appliqué le 11/12/2026).
drop policy "student manages own profile" on public.students;
create policy "student inserts own profile" on public.students
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "student updates own profile" on public.students
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "student deletes own profile" on public.students
  for delete to authenticated using ((select auth.uid()) = id);

drop policy "recruiter manages own profile" on public.recruiters;
create policy "recruiter inserts own profile" on public.recruiters
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "recruiter updates own profile" on public.recruiters
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "recruiter deletes own profile" on public.recruiters
  for delete to authenticated using ((select auth.uid()) = id);

do $$
declare t text;
begin
  foreach t in array array['student_experiences','student_specialties','student_skills',
                           'student_projects','student_gallery_images']
  loop
    execute format('drop policy "%1$s owner writes" on public.%1$I;', t);
    execute format('create policy "%1$s owner inserts" on public.%1$I
                      for insert to authenticated with check ((select auth.uid()) = student_id);', t);
    execute format('create policy "%1$s owner updates" on public.%1$I
                      for update to authenticated using ((select auth.uid()) = student_id)
                      with check ((select auth.uid()) = student_id);', t);
    execute format('create policy "%1$s owner deletes" on public.%1$I
                      for delete to authenticated using ((select auth.uid()) = student_id);', t);
  end loop;
end $$;
