-- Images des profils servies par l'application (/profils/...) en plus de https:// et /demo/.
alter table public.students drop constraint students_files_check;
alter table public.students add constraint students_files_check check (
      (avatar_url is null or avatar_url ~* '^(https://|/demo/|/profils/)\S+$')
  and (banner_url is null or banner_url ~* '^(https://|/demo/|/profils/)\S+$')
  and (cv_url     is null or cv_url     ~* '^(https://|/demo/|/profils/)\S+$'));

alter table public.student_projects drop constraint student_projects_links_check;
alter table public.student_projects add constraint student_projects_links_check check (
      (project_url is null or project_url ~* '^https?://\S+$')
  and (repo_url    is null or repo_url    ~* '^https?://\S+$')
  and (cover_url   is null or cover_url   ~* '^(https://|/demo/|/profils/)\S+$'));
