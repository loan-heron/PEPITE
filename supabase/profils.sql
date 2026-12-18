-- =============================================================================
-- PÉPITE : profils des étudiants de l'équipe (infos et images tirées de leurs portfolios)
-- Les images sont servies par l'application : public/portfolios/<prénom>/...
-- Les comptes n'ont pas de mot de passe : pour qu'un étudiant gère son profil,
-- lui définir un mot de passe et sa vraie adresse dans Supabase (Authentication > Users).
-- Le script peut être relancé : il remet les profils dans l'état ci-dessous.
-- =============================================================================

-- 1. Comptes. Le drapeau "demo" sert uniquement à passer la règle d'adresse école
--    du trigger à la création ; il est retiré juste après (étape 2).
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token,
  is_sso_user, is_anonymous)
select '00000000-0000-0000-0000-000000000000', d.id::uuid, 'authenticated', 'authenticated',
       d.email, '', now(),
       '{"provider":"email","providers":["email"],"demo":true}'::jsonb,
       jsonb_build_object('role', 'student', 'first_name', d.fn, 'last_name', d.ln),
       now(), now(), '', '', '', '', '', '', '', '', false, false
from (values
  ('c0000000-0000-4000-8000-000000000001', 'loan.heron@profil.pepite.invalid',        'Loan',    'Heron'),
  ('c0000000-0000-4000-8000-000000000002', 'erwan.lemoult@profil.pepite.invalid',     'Erwan',   'Lemoult'),
  ('c0000000-0000-4000-8000-000000000003', 'ange.bequet@profil.pepite.invalid',       'Ange',    'Bequet'),
  ('c0000000-0000-4000-8000-000000000004', 'raphael.banquetti@profil.pepite.invalid', 'Raphaël', 'Banquetti')
) as d(id, email, fn, ln)
on conflict (id) do nothing;

-- 2. Ce sont de vrais profils, pas des démos.
update auth.users set raw_app_meta_data = (raw_app_meta_data - 'demo') || '{"profil_equipe":true}'::jsonb
 where id::text like 'c0000000-0000-4000-8000-00000000000_';

-- 3. Infos des profils
update public.students s
   set is_demo           = false,
       specialty_id      = (select id from public.specialties where slug = d.spec),
       study_year        = d.year,
       contract_types    = array['stage','alternance'],
       internship_months = null,
       tagline           = d.tagline,
       bio               = d.bio,
       avatar_url        = d.avatar,
       portfolio_url     = d.portfolio,
       github_url        = d.github,
       linkedin_url      = d.linkedin,
       website_url       = d.website,
       updated_at        = now() - (d.n || ' minutes')::interval
  from (values
    (1, 'c0000000-0000-4000-8000-000000000001', 'ia-data', 1,
     'Développeur full-stack, avec la sécurité et l’IA au cœur du code.',
     'Étudiant en Bachelor Développement & Design à La Manu, je construis des sites et des applications de bout en bout, de la base de données au serveur. La sécurité n’est pas une couche ajoutée à la fin : elle guide le code dès le départ. J’ai fondé Elvo Studio pour créer des sites sur mesure pour les commerces et les indépendants, et je travaille chez Carrefour en CDI étudiant. Je suis passé par les Cadets de la Gendarmerie après le SNU : j’y ai appris à tenir un rythme, à travailler en équipe et à parler simplement avec un client.',
     '/portfolios/loan/portrait.webp', 'https://loan-heron.fr', 'https://github.com/loan-heron',
     'https://www.linkedin.com/in/loan-heron', 'https://elvo-studio.fr'),
    (2, 'c0000000-0000-4000-8000-000000000002', 'crea', 2,
     'Étudiant en design UX/UI et en design graphique.',
     'Étudiant à La Manu, je travaille entre le design graphique (affiches, pochettes d’album, presse) et le design UX/UI (maquettes d’applications et de sites). J’aime les univers visuels forts, inspirés de la musique et de la culture streetwear.',
     null, 'https://portfolio-lemoult-erwan-2026.vercel.app', null,
     'https://www.linkedin.com/in/erwan-lemoult-b999923a2/', null),
    (3, 'c0000000-0000-4000-8000-000000000003', 'ia-data', 2,
     'Étudiant développeur : HTML, CSS et JavaScript.',
     'Étudiant à La Manu, je développe des sites et des interfaces en HTML, CSS et JavaScript. Mon portfolio est lui-même un projet : une « usine à projets » à explorer comme un jeu.',
     null, 'https://codecapture.wstr.fr/Portfolio/', 'https://github.com/Michtigris', null, null),
    (4, 'c0000000-0000-4000-8000-000000000004', 'ia-data', 2,
     'Étudiant en bachelor Développement IA & Data à La Manu.',
     'J’ai 22 ans et je suis en bachelor Développement d’IA & Data à La Manu. Je code des sites en HTML, CSS, Sass et JavaScript, avec les méthodes BEM et SMACSS, et j’aime ajouter une touche de jeu et de 3D à mes projets.',
     null, 'https://portfolio-two-zeta-45.vercel.app', 'https://github.com/h-raph', null, null)
  ) as d(n, id, spec, year, tagline, bio, avatar, portfolio, github, linkedin, website)
 where s.id = d.id::uuid;

-- 4. Compétences
insert into public.skills (name)
select distinct unnest(array[
  'HTML / CSS', 'JavaScript', 'React', 'Python', 'Back-end et API', 'Bases de données', 'IA (LLM)',
  'Linux et serveurs', 'Réseaux et VPN', 'Sécurité web',
  'Illustrator', 'Photoshop', 'InDesign', 'Figma', 'WordPress',
  'Sass', 'NPM', 'GitHub', 'three.js'])
on conflict (name) do nothing;

delete from public.student_skills where student_id::text like 'c0000000-0000-4000-8000-00000000000_';
insert into public.student_skills (student_id, skill_id)
select d.id::uuid, sk.id
  from (values
    ('c0000000-0000-4000-8000-000000000001', array['HTML / CSS','JavaScript','React','Python','Back-end et API','Bases de données','IA (LLM)','Linux et serveurs','Réseaux et VPN','Sécurité web']),
    ('c0000000-0000-4000-8000-000000000002', array['Illustrator','Photoshop','InDesign','Figma','HTML / CSS','WordPress']),
    ('c0000000-0000-4000-8000-000000000003', array['HTML / CSS','JavaScript','GitHub']),
    ('c0000000-0000-4000-8000-000000000004', array['HTML / CSS','Sass','JavaScript','NPM','GitHub','three.js'])
  ) as d(id, names)
  join public.skills sk on sk.name = any (d.names);

-- 5. Expériences
delete from public.student_experiences where student_id::text like 'c0000000-0000-4000-8000-00000000000_';
insert into public.student_experiences (student_id, company, job_title, description, company_url)
values
  ('c0000000-0000-4000-8000-000000000001', 'Elvo Studio', 'Fondateur',
   'Studio de création de sites web pour les commerces et les indépendants : développement, mise en ligne et suivi.',
   'https://elvo-studio.fr'),
  ('c0000000-0000-4000-8000-000000000001', 'Carrefour', 'Caissier (CDI étudiant)', null, null);

-- 6. Projets (images dans public/portfolios/<prénom>/)
delete from public.student_projects where student_id::text like 'c0000000-0000-4000-8000-00000000000_';
insert into public.student_projects (student_id, title, description, cover_url, project_url, repo_url, position)
values
  -- Loan
  ('c0000000-0000-4000-8000-000000000001', 'Brèche',
   'Une école pratique de cybersécurité : 24 modules, du terminal à l’Active Directory. Chaque leçon se termine sur une vraie cible isolée, puis on répare la faille.',
   '/portfolios/loan/breche.webp', 'https://breche.loan-heron.fr', null, 0),
  ('c0000000-0000-4000-8000-000000000001', 'Halteo',
   'Application d’entraînement complète : exercices filtrables par muscle, comptes, programmes, suivi des records et coach IA.',
   '/portfolios/loan/halteo.webp', 'https://halteo.loan-heron.fr', null, 1),
  ('c0000000-0000-4000-8000-000000000001', 'Elvo Studio',
   'Le site de mon studio de création de sites web : offres et tarifs, réalisations, méthode de travail et demande de devis.',
   '/portfolios/loan/elvo.webp', 'https://elvo-studio.fr', null, 2),
  ('c0000000-0000-4000-8000-000000000001', 'Homelab & Ulysse',
   'Mon serveur personnel (virtualisation, HTTPS, bases de données, sauvegardes automatiques), administré avec l’aide d’Ulysse, un assistant IA.',
   null, null, null, 3),
  -- Erwan
  ('c0000000-0000-4000-8000-000000000002', 'Affiche Supreme', 'Création d’une affiche pour la nouvelle collection Supreme.', '/portfolios/erwan/supreme.webp', null, null, 0),
  ('c0000000-0000-4000-8000-000000000002', 'Babyboi', 'Conception d’une cover pour un album fictif.', '/portfolios/erwan/babyboi.webp', null, null, 1),
  ('c0000000-0000-4000-8000-000000000002', 'The Music Times', 'Conception d’une première page de journal.', '/portfolios/erwan/music-times.webp', null, null, 2),
  ('c0000000-0000-4000-8000-000000000002', 'Nostalgia', 'Projet personnel pour un album fictif.', '/portfolios/erwan/nostalgia.webp', null, null, 3),
  ('c0000000-0000-4000-8000-000000000002', 'Street Fusion', 'Création d’un site web pour un foodtruck fictif (UX/UI, HTML/CSS).', '/portfolios/erwan/street-fusion.webp', null, null, 4),
  ('c0000000-0000-4000-8000-000000000002', 'Parkease', 'Création d’une maquette pour une application mobile fictive.', '/portfolios/erwan/parkease.webp', null, null, 5),
  ('c0000000-0000-4000-8000-000000000002', 'Culture & Co', 'Création d’une maquette pour une application fictive.', '/portfolios/erwan/culture-co.webp', null, null, 6),
  ('c0000000-0000-4000-8000-000000000002', 'Super Mega Pizza 2000', 'Création d’une affiche pour une pizzeria fictive.', '/portfolios/erwan/pizza.webp', null, null, 7),
  -- Ange
  ('c0000000-0000-4000-8000-000000000003', 'Star Wars', 'Projet thématique Star Wars (HTML, CSS, JavaScript).', '/portfolios/ange/star-wars.webp', 'https://star-wars-rosy-mu.vercel.app/', 'https://github.com/Michtigris/Star-wars', 0),
  ('c0000000-0000-4000-8000-000000000003', 'Rainbow Photo', 'Galerie photo au style rainbow (HTML, CSS).', '/portfolios/ange/rainbow.webp', 'https://rainbow-photo.vercel.app/', 'https://github.com/Michtigris/RAINBOW-PHOTO', 1),
  ('c0000000-0000-4000-8000-000000000003', 'Pantone', 'Projet autour des couleurs Pantone (HTML, CSS).', '/portfolios/ange/pantone.webp', 'https://pantone-lime.vercel.app/', 'https://github.com/Michtigris/PANTONE', 2),
  ('c0000000-0000-4000-8000-000000000003', 'Catalogue de livres', 'Une bibliothèque de livres en ligne (HTML, CSS, JavaScript).', '/portfolios/ange/catalogue.webp', 'https://catalogue-de-livres.vercel.app/', 'https://github.com/Michtigris/Catalogue-de-Livres', 3),
  ('c0000000-0000-4000-8000-000000000003', 'Club Lecture', 'Site pour un club de lecture (HTML, CSS).', '/portfolios/ange/club-lecture.webp', 'https://club-lecture-three.vercel.app/', 'https://github.com/Michtigris/Club-Lecture', 4),
  ('c0000000-0000-4000-8000-000000000003', 'Interface Âge', 'Interface en HTML, CSS et JavaScript.', '/portfolios/ange/age.webp', 'https://js-age-eight.vercel.app/', 'https://github.com/Michtigris/Js-Age', 5),
  -- Raphaël
  ('c0000000-0000-4000-8000-000000000004', 'Resonance', 'Pages créées avec les méthodes SMACSS et BEM (SCSS, NPM).', '/portfolios/raphael/resonance.webp', 'https://gitflow-sigma.vercel.app/', 'https://github.com/h-raph/Resonance', 0),
  ('c0000000-0000-4000-8000-000000000004', 'Médiathèque', 'Une page en Sass suivant la méthode BEM.', '/portfolios/raphael/mediatheque.webp', 'https://mediatheque-tau.vercel.app/', 'https://github.com/h-raph/Mediatheque', 1),
  ('c0000000-0000-4000-8000-000000000004', 'Mangathèque', 'Bibliothèque de mangas : les couvertures sont récupérées via l’API AniList.', null, 'https://mangatheque.alwaysdata.net/index.php', 'https://github.com/h-raph/Librairy-mangatheque', 2),
  ('c0000000-0000-4000-8000-000000000004', 'Mini-jeu hacking', 'Shoot’em up isométrique inspiré des phases de piratage de NieR:Automata (JavaScript, three.js).', null, 'https://portfolio-two-zeta-45.vercel.app/pages/miniGame.html', null, 3),
  ('c0000000-0000-4000-8000-000000000004', 'Site mariage', 'Mise en forme d’une page avec CSS.', '/portfolios/raphael/mariage.webp', 'https://site-mariage-six.vercel.app/', 'https://github.com/h-raph/Site-mariage', 4),
  ('c0000000-0000-4000-8000-000000000004', 'Star Wars, la première trilogie', 'Mise en forme d’une page avec CSS.', '/portfolios/raphael/star-wars.webp', 'https://star-wars-trilogie.vercel.app/', 'https://github.com/h-raph/star-wars-trilogie', 5),
  ('c0000000-0000-4000-8000-000000000004', 'Collectif Rainbow Photo', 'Mise en forme d’une page avec CSS.', '/portfolios/raphael/rainbow.webp', 'https://collectif-rainbow-photo.vercel.app/', 'https://github.com/h-raph/Collectif-Rainbow-Photo', 6);
