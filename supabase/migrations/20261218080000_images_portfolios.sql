-- Les images des profils passent de /profils/ à /portfolios/ :
-- /profils est aussi une page de l'application, le dossier du même nom la masquait (erreur 403).
alter table public.students drop constraint students_files_check;
alter table public.student_projects drop constraint student_projects_links_check;

update public.students set avatar_url = replace(avatar_url, '/profils/', '/portfolios/') where avatar_url like '/profils/%';
update public.student_projects set cover_url = replace(cover_url, '/profils/', '/portfolios/') where cover_url like '/profils/%';

alter table public.students add constraint students_files_check check (
      (avatar_url is null or avatar_url ~* '^(https://|/demo/|/portfolios/)\S+$')
  and (banner_url is null or banner_url ~* '^(https://|/demo/|/portfolios/)\S+$')
  and (cv_url     is null or cv_url     ~* '^(https://|/demo/|/portfolios/)\S+$'));
alter table public.student_projects add constraint student_projects_links_check check (
      (project_url is null or project_url ~* '^https?://\S+$')
  and (repo_url    is null or repo_url    ~* '^https?://\S+$')
  and (cover_url   is null or cover_url   ~* '^(https://|/demo/|/portfolios/)\S+$'));
