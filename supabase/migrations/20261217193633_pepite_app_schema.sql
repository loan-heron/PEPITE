-- =============================================================================
-- PÉPITE : schéma de l'application React
-- Étend le schéma initial sans rien supprimer de ses données :
--   1. spécialités (slug, nom court, couleur de la maquette)
--   2. profil étudiant complet (année, contrat, CV, liens...) + contrôles
--   3. lecture publique des profils (visiteurs non connectés)
--   4. protection des colonnes sensibles (email, téléphone)
--   5. création automatique du profil à l'inscription
--   6. favoris, messagerie (temps réel), fonctions RPC
--   7. stockage : limites de taille/type, bucket des CV
-- =============================================================================

-- 1. Spécialités ---------------------------------------------------------------
alter table public.specialties
  add column slug text,
  add column short_name text,
  add column color text,
  add column position smallint not null default 0;

insert into public.specialties (name, slug, short_name, color, position) values
  ('Création numérique et webdesign', 'crea', 'Création numérique & webdesign', 'rose', 1),
  ('Chef de projet marketing digital, communication & stratégie commerciale', 'marketing',
   'Marketing digital & communication', 'turquoise', 2),
  ('Chef de projet développement d''IA & Data', 'ia-data', 'Développement IA & Data', 'bleu', 3)
on conflict (name) do update
  set slug = excluded.slug, short_name = excluded.short_name,
      color = excluded.color, position = excluded.position;

alter table public.specialties
  alter column slug set not null,
  alter column short_name set not null,
  alter column color set not null,
  add constraint specialties_slug_key unique (slug),
  add constraint specialties_color_check check (color in ('rose', 'turquoise', 'bleu'));

-- Plus d'ajout libre de spécialités / compétences par n'importe quel compte :
-- les compétences passent par la fonction set_my_skills (contrôlée).
drop policy "specialties insertable" on public.specialties;
drop policy "skills insertable" on public.skills;

-- 2. Profil étudiant -----------------------------------------------------------
alter table public.students
  add column specialty_id uuid references public.specialties(id) on delete set null,
  add column study_year smallint,
  add column contract_types text[] not null default '{}',
  add column internship_months smallint,
  add column tagline text,
  add column banner_url text,
  add column cv_url text,
  add column cv_name text,
  add column github_url text,
  add column website_url text,
  add column is_demo boolean not null default false;

alter table public.students
  add constraint students_study_year_check check (study_year between 1 and 5),
  add constraint students_contract_types_check
    check (contract_types <@ array['stage', 'alternance']::text[]),
  add constraint students_internship_months_check check (internship_months between 1 and 6),
  add constraint students_first_name_len check (char_length(first_name) between 1 and 50),
  add constraint students_last_name_len check (char_length(last_name) between 1 and 50),
  add constraint students_tagline_len check (char_length(tagline) <= 140),
  add constraint students_bio_len check (char_length(bio) <= 1500),
  add constraint students_city_len check (char_length(city) <= 80),
  add constraint students_phone_len check (char_length(phone) <= 30),
  add constraint students_cv_name_len check (char_length(cv_name) <= 120),
  add constraint students_links_check check (
        (portfolio_url is null or (portfolio_url ~* '^https?://\S+$' and char_length(portfolio_url) <= 300))
    and (linkedin_url  is null or (linkedin_url  ~* '^https?://\S+$' and char_length(linkedin_url)  <= 300))
    and (github_url    is null or (github_url    ~* '^https?://\S+$' and char_length(github_url)    <= 300))
    and (website_url   is null or (website_url   ~* '^https?://\S+$' and char_length(website_url)   <= 300))),
  add constraint students_files_check check (
        (avatar_url is null or avatar_url ~* '^(https://|/demo/)\S+$')
    and (banner_url is null or banner_url ~* '^(https://|/demo/)\S+$')
    and (cv_url     is null or cv_url     ~* '^(https://|/demo/)\S+$'));

create index students_specialty_idx on public.students (specialty_id);

alter table public.recruiters
  add constraint recruiters_first_name_len check (char_length(first_name) between 1 and 50),
  add constraint recruiters_last_name_len check (char_length(last_name) between 1 and 50),
  add constraint recruiters_company_len check (char_length(company) between 1 and 80),
  add constraint recruiters_links_check check (
        (website_url  is null or website_url  ~* '^https?://\S+$')
    and (linkedin_url is null or linkedin_url ~* '^https?://\S+$')
    and (avatar_url   is null or avatar_url   ~* '^(https://|/demo/)\S+$'));

alter table public.student_experiences
  add column company_url text,
  add constraint student_experiences_company_len check (char_length(company) between 1 and 80),
  add constraint student_experiences_job_title_len check (char_length(job_title) between 1 and 80),
  add constraint student_experiences_location_len check (char_length(location) <= 80),
  add constraint student_experiences_description_len check (char_length(description) <= 600),
  add constraint student_experiences_company_url_check
    check (company_url is null or company_url ~* '^https?://\S+$'),
  add constraint student_experiences_dates_check
    check (end_date is null or start_date is null or end_date >= start_date);

alter table public.student_projects
  add column position integer not null default 0,
  add constraint student_projects_title_len check (char_length(title) between 1 and 80),
  add constraint student_projects_description_len check (char_length(description) <= 600),
  add constraint student_projects_links_check check (
        (project_url is null or project_url ~* '^https?://\S+$')
    and (repo_url    is null or repo_url    ~* '^https?://\S+$')
    and (cover_url   is null or cover_url   ~* '^(https://|/demo/)\S+$'));

-- 3. Lecture publique des profils (visiteurs non connectés) -----------------
create policy "students readable by anon" on public.students
  for select to anon using (true);
create policy "student_experiences readable by anon" on public.student_experiences
  for select to anon using (true);
create policy "student_projects readable by anon" on public.student_projects
  for select to anon using (true);
create policy "student_skills readable by anon" on public.student_skills
  for select to anon using (true);
create policy "skills readable by anon" on public.skills
  for select to anon using (true);
create policy "specialties readable by anon" on public.specialties
  for select to anon using (true);

-- 4. Colonnes protégées --------------------------------------------------------
-- email et téléphone ne sont jamais lisibles directement :
-- seule la fonction student_contact les donne (à l'étudiant lui-même ou à une entreprise).
-- Les profils sont créés par le trigger d'inscription, jamais par le client.
revoke all on public.students from anon, authenticated;
grant select (id, first_name, last_name, city, remote_ok, bio, avatar_url, portfolio_url,
              linkedin_url, created_at, updated_at, specialty_id, study_year, contract_types,
              internship_months, tagline, banner_url, cv_url, cv_name, github_url, website_url,
              is_demo)
  on public.students to anon, authenticated;
grant update (first_name, last_name, phone, city, remote_ok, bio, avatar_url, portfolio_url,
              linkedin_url, specialty_id, study_year, contract_types, internship_months,
              tagline, banner_url, cv_url, cv_name, github_url, website_url)
  on public.students to authenticated;

revoke all on public.recruiters from anon, authenticated;
grant select (id, first_name, last_name, company, avatar_url, bio, presentation, website_url,
              linkedin_url, created_at, updated_at)
  on public.recruiters to authenticated;
grant update (first_name, last_name, company, phone, avatar_url, bio, presentation,
              website_url, linkedin_url)
  on public.recruiters to authenticated;

revoke insert, update, delete, truncate on public.specialties, public.skills from anon, authenticated;
revoke insert, update, delete, truncate on public.student_experiences, public.student_projects,
  public.student_skills from anon;

-- 5. Création automatique du profil à l'inscription --------------------------
-- Règle : un compte étudiant exige une adresse @lamanu-student.fr
-- (modifier cette fonction pour changer le domaine).
create or replace function public.is_school_email(p_email text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(split_part(coalesce(p_email, ''), '@', 2)) = 'lamanu-student.fr';
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta      jsonb   := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  user_role text    := meta ->> 'role';
  first_n   text    := left(coalesce(nullif(btrim(meta ->> 'first_name'), ''), 'Prénom'), 50);
  last_n    text    := left(coalesce(nullif(btrim(meta ->> 'last_name'), ''), 'Nom'), 50);
  demo      boolean := coalesce((new.raw_app_meta_data ->> 'demo')::boolean, false);
begin
  if user_role = 'student' then
    if not demo and not public.is_school_email(new.email) then
      raise exception 'student_email_domain'
        using hint = 'Les comptes étudiants utilisent une adresse @lamanu-student.fr';
    end if;
    insert into public.students (id, first_name, last_name, email, is_demo)
    values (new.id, first_n, last_n, new.email, demo);
  elsif user_role = 'recruiter' then
    insert into public.recruiters (id, first_name, last_name, email, company)
    values (new.id, first_n, last_n, new.email,
            left(coalesce(nullif(btrim(meta ->> 'company'), ''), 'Entreprise'), 80));
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6a. Coordonnées d'un étudiant (lui-même ou une entreprise connectée) -------
create or replace function public.student_contact(p_student_id uuid)
returns table (email text, phone text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.email, s.phone
  from public.students s
  where s.id = p_student_id
    and ((select auth.uid()) = s.id
         or exists (select 1 from public.recruiters r where r.id = (select auth.uid())));
$$;

-- 6b. Compétences de l'étudiant connecté (remplace la liste entière) ---------
create or replace function public.set_my_skills(p_names text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid   uuid := (select auth.uid());
  clean text[];
begin
  if uid is null or not exists (select 1 from public.students where id = uid) then
    raise exception 'not_a_student';
  end if;

  select coalesce(array_agg(distinct n), '{}')
    into clean
    from (select left(btrim(x), 40) as n from unnest(coalesce(p_names, '{}')) as x) t
   where n <> '';

  if cardinality(clean) > 30 then
    raise exception 'too_many_skills';
  end if;

  insert into public.skills (name) select unnest(clean) on conflict (name) do nothing;
  delete from public.student_skills where student_id = uid;
  insert into public.student_skills (student_id, skill_id)
    select uid, s.id from public.skills s where s.name = any (clean);
end;
$$;

-- 6c. Favoris ----------------------------------------------------------------
create table public.favorites (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, student_id)
);
create index favorites_student_idx on public.favorites (student_id);
alter table public.favorites enable row level security;

create policy "favorites read own" on public.favorites
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "favorites insert own" on public.favorites
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "favorites delete own" on public.favorites
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.favorites from anon, authenticated;
grant select, delete on public.favorites to authenticated;
grant insert (student_id) on public.favorites to authenticated;

-- 6d. Messagerie -------------------------------------------------------------
create table public.conversations (
  id              uuid primary key default gen_random_uuid(),
  student_id      uuid not null references public.students(id) on delete cascade,
  recruiter_id    uuid not null references public.recruiters(id) on delete cascade,
  created_at      timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  unique (student_id, recruiter_id)
);
create index conversations_recruiter_idx on public.conversations (recruiter_id);
alter table public.conversations enable row level security;

create policy "conversations read by participants" on public.conversations
  for select to authenticated
  using ((select auth.uid()) in (student_id, recruiter_id));
-- Seule une entreprise ouvre une conversation (avec un étudiant).
create policy "conversations started by recruiter" on public.conversations
  for insert to authenticated
  with check ((select auth.uid()) = recruiter_id);

revoke all on public.conversations from anon, authenticated;
grant select on public.conversations to authenticated;
grant insert (student_id, recruiter_id) on public.conversations to authenticated;

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body            text not null,
  created_at      timestamptz not null default now(),
  read_at         timestamptz,
  constraint messages_body_len check (char_length(btrim(body)) between 1 and 2000)
);
create index messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index messages_sender_idx on public.messages (sender_id);
alter table public.messages enable row level security;

create policy "messages read by participants" on public.messages
  for select to authenticated
  using (exists (select 1 from public.conversations c
                 where c.id = conversation_id
                   and (select auth.uid()) in (c.student_id, c.recruiter_id)));
create policy "messages sent by participants" on public.messages
  for insert to authenticated
  with check (sender_id = (select auth.uid())
              and exists (select 1 from public.conversations c
                          where c.id = conversation_id
                            and (select auth.uid()) in (c.student_id, c.recruiter_id)));
create policy "messages marked read by recipient" on public.messages
  for update to authenticated
  using (sender_id <> (select auth.uid())
         and exists (select 1 from public.conversations c
                     where c.id = conversation_id
                       and (select auth.uid()) in (c.student_id, c.recruiter_id)))
  with check (sender_id <> (select auth.uid()));

revoke all on public.messages from anon, authenticated;
grant select on public.messages to authenticated;
grant insert (conversation_id, body) on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;

-- Met à jour la date du dernier message (tri de la messagerie).
create or replace function public.touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversations
     set last_message_at = new.created_at
   where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_touch_conversation
  after insert on public.messages
  for each row execute function public.touch_conversation();

-- Messages reçus en direct (Realtime respecte les règles RLS ci-dessus).
alter publication supabase_realtime add table public.messages;

-- Ouvre (ou retrouve) la conversation entre l'entreprise connectée et un étudiant.
create or replace function public.start_conversation(p_student_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  cid uuid;
begin
  select id into cid from public.conversations
   where student_id = p_student_id and recruiter_id = uid;
  if cid is null then
    insert into public.conversations (student_id, recruiter_id)
    values (p_student_id, uid)
    on conflict (student_id, recruiter_id) do nothing
    returning id into cid;
    if cid is null then
      select id into cid from public.conversations
       where student_id = p_student_id and recruiter_id = uid;
    end if;
  end if;
  return cid;
end;
$$;

-- Liste des conversations de l'utilisateur connecté (pour la messagerie).
create or replace function public.my_conversations()
returns table (
  id               uuid,
  other_id         uuid,
  other_first_name text,
  other_last_name  text,
  other_avatar_url text,
  other_subtitle   text,
  last_body        text,
  last_sender_id   uuid,
  last_message_at  timestamptz,
  unread_count     integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.id,
         coalesce(s.id, r.id),
         coalesce(s.first_name, r.first_name),
         coalesce(s.last_name, r.last_name),
         coalesce(s.avatar_url, r.avatar_url),
         coalesce(sp.short_name, r.company),
         lm.body,
         lm.sender_id,
         c.last_message_at,
         (select count(*)::integer from public.messages m
           where m.conversation_id = c.id
             and m.sender_id <> (select auth.uid())
             and m.read_at is null)
    from public.conversations c
    left join public.students s
           on s.id = c.student_id and c.student_id <> (select auth.uid())
    left join public.specialties sp on sp.id = s.specialty_id
    left join public.recruiters r
           on r.id = c.recruiter_id and c.recruiter_id <> (select auth.uid())
    left join lateral (
           select m.body, m.sender_id from public.messages m
            where m.conversation_id = c.id
            order by m.created_at desc
            limit 1) lm on true
   order by c.last_message_at desc;
$$;

-- Marque comme lus les messages reçus dans une conversation.
create or replace function public.mark_conversation_read(p_conversation_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.messages
     set read_at = now()
   where conversation_id = p_conversation_id
     and sender_id <> (select auth.uid())
     and read_at is null;
$$;

-- Droits d'exécution des fonctions : jamais pour les visiteurs anonymes.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.touch_conversation() from public, anon, authenticated;
revoke execute on function public.student_contact(uuid) from public, anon;
revoke execute on function public.set_my_skills(text[]) from public, anon;
revoke execute on function public.start_conversation(uuid) from public, anon;
revoke execute on function public.my_conversations() from public, anon;
revoke execute on function public.mark_conversation_read(uuid) from public, anon;
grant execute on function public.student_contact(uuid) to authenticated;
grant execute on function public.set_my_skills(text[]) to authenticated;
grant execute on function public.start_conversation(uuid) to authenticated;
grant execute on function public.my_conversations() to authenticated;
grant execute on function public.mark_conversation_read(uuid) to authenticated;

-- 7. Stockage ----------------------------------------------------------------
update storage.buckets
   set file_size_limit = 5242880,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id in ('avatars', 'gallery');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', true, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "users upload own cv" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cvs'
              and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "users update own cv" on storage.objects
  for update to authenticated
  using (bucket_id = 'cvs'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "users delete own cv" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cvs'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
-- Chacun peut lister ses propres fichiers (nécessaire pour remplacer / supprimer).
create policy "users read own files" on storage.objects
  for select to authenticated
  using (bucket_id in ('avatars', 'gallery', 'cvs')
         and (storage.foldername(name))[1] = (select auth.uid())::text);
