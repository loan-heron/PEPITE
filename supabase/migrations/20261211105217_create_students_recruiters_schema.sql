-- Schéma initial (déjà appliqué sur le projet Supabase le 11/12/2026).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.students (
  id              uuid primary key references auth.users(id) on delete cascade,
  first_name      text not null,
  last_name       text not null,
  email           text not null unique,
  phone           text,
  city            text,
  remote_ok       boolean not null default false,
  bio             text,
  avatar_url      text,
  portfolio_url   text,
  linkedin_url    text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index students_city_idx on public.students (lower(city));
create trigger students_updated_at before update on public.students
  for each row execute function public.set_updated_at();

create table public.student_experiences (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.students(id) on delete cascade,
  company      text not null,
  job_title    text not null,
  location     text,
  start_date   date,
  end_date     date,
  description  text,
  created_at   timestamptz not null default now()
);
create index student_experiences_student_idx on public.student_experiences (student_id);

create table public.specialties (
  id    uuid primary key default gen_random_uuid(),
  name  text not null unique
);
create table public.student_specialties (
  student_id    uuid not null references public.students(id) on delete cascade,
  specialty_id  uuid not null references public.specialties(id) on delete cascade,
  primary key (student_id, specialty_id)
);
create index student_specialties_specialty_idx on public.student_specialties (specialty_id);

create table public.skills (
  id    uuid primary key default gen_random_uuid(),
  name  text not null unique
);
create table public.student_skills (
  student_id  uuid not null references public.students(id) on delete cascade,
  skill_id    uuid not null references public.skills(id) on delete cascade,
  level       smallint check (level between 1 and 5),
  primary key (student_id, skill_id)
);
create index student_skills_skill_idx on public.student_skills (skill_id);

create table public.student_projects (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.students(id) on delete cascade,
  title        text not null,
  description  text,
  project_url  text,
  repo_url     text,
  cover_url    text,
  created_at   timestamptz not null default now()
);
create index student_projects_student_idx on public.student_projects (student_id);

create table public.student_gallery_images (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students(id) on delete cascade,
  image_url   text not null,
  caption     text,
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);
create index student_gallery_student_idx on public.student_gallery_images (student_id, position);

create table public.recruiters (
  id             uuid primary key references auth.users(id) on delete cascade,
  first_name     text not null,
  last_name      text not null,
  email          text not null unique,
  company        text not null,
  phone          text,
  avatar_url     text,
  bio            text,
  presentation   text,
  website_url    text,
  linkedin_url   text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index recruiters_company_idx on public.recruiters (lower(company));
create trigger recruiters_updated_at before update on public.recruiters
  for each row execute function public.set_updated_at();

alter table public.students               enable row level security;
alter table public.student_experiences    enable row level security;
alter table public.specialties            enable row level security;
alter table public.student_specialties    enable row level security;
alter table public.skills                 enable row level security;
alter table public.student_skills         enable row level security;
alter table public.student_projects       enable row level security;
alter table public.student_gallery_images enable row level security;
alter table public.recruiters             enable row level security;

create policy "students readable by authenticated" on public.students
  for select to authenticated using (true);
create policy "student manages own profile" on public.students
  for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "recruiters readable by authenticated" on public.recruiters
  for select to authenticated using (true);
create policy "recruiter manages own profile" on public.recruiters
  for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

do $$
declare t text;
begin
  foreach t in array array['student_experiences','student_specialties','student_skills',
                           'student_projects','student_gallery_images']
  loop
    execute format('create policy "%1$s readable by authenticated" on public.%1$I
                      for select to authenticated using (true);', t);
    execute format('create policy "%1$s owner writes" on public.%1$I
                      for all to authenticated
                      using ((select auth.uid()) = student_id)
                      with check ((select auth.uid()) = student_id);', t);
  end loop;
end $$;

create policy "specialties readable" on public.specialties
  for select to authenticated using (true);
create policy "specialties insertable" on public.specialties
  for insert to authenticated with check (true);
create policy "skills readable" on public.skills
  for select to authenticated using (true);
create policy "skills insertable" on public.skills
  for insert to authenticated with check (true);

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true),
       ('gallery', 'gallery', true)
on conflict (id) do nothing;

create policy "users upload own images" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('avatars','gallery')
              and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "users update own images" on storage.objects
  for update to authenticated
  using (bucket_id in ('avatars','gallery')
         and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "users delete own images" on storage.objects
  for delete to authenticated
  using (bucket_id in ('avatars','gallery')
         and (storage.foldername(name))[1] = (select auth.uid())::text);
