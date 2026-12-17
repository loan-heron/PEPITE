-- =============================================================================
-- PÉPITE : profils de DÉMONSTRATION (fictifs)
-- Huit étudiants fictifs pour que l'application ne soit pas vide.
-- Ils n'ont pas de mot de passe : impossible de se connecter avec.
-- Les images des projets sont servies par l'application (/demo/...).
-- Pour tout supprimer : exécuter supabase/demo-remove.sql
-- Le script peut être relancé sans créer de doublons.
-- =============================================================================

-- 1. Comptes (le trigger on_auth_user_created crée les lignes public.students)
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
       now() - (d.n || ' hours')::interval, now(),
       '', '', '', '', '', '', '', '', false, false
from (values
  (1, 'de000000-0000-4000-8000-000000000001', 'lea.martin@demo.pepite.invalid',     'Léa',     'Martin'),
  (2, 'de000000-0000-4000-8000-000000000002', 'hugo.bernard@demo.pepite.invalid',   'Hugo',    'Bernard'),
  (3, 'de000000-0000-4000-8000-000000000003', 'ines.petit@demo.pepite.invalid',     'Inès',    'Petit'),
  (4, 'de000000-0000-4000-8000-000000000004', 'nathan.robert@demo.pepite.invalid',  'Nathan',  'Robert'),
  (5, 'de000000-0000-4000-8000-000000000005', 'sarah.dubois@demo.pepite.invalid',   'Sarah',   'Dubois'),
  (6, 'de000000-0000-4000-8000-000000000006', 'yanis.moreau@demo.pepite.invalid',   'Yanis',   'Moreau'),
  (7, 'de000000-0000-4000-8000-000000000007', 'camille.laurent@demo.pepite.invalid','Camille', 'Laurent'),
  (8, 'de000000-0000-4000-8000-000000000008', 'tom.lefevre@demo.pepite.invalid',    'Tom',     'Lefèvre')
) as d(n, id, email, fn, ln)
on conflict (id) do nothing;

-- 2. Profils
update public.students s
   set specialty_id      = (select id from public.specialties where slug = d.spec),
       study_year        = d.year,
       contract_types    = d.contracts,
       internship_months = d.months,
       city              = d.city,
       remote_ok         = d.remote,
       tagline           = d.tagline,
       bio               = d.bio,
       portfolio_url     = d.portfolio,
       phone             = d.phone
  from (values
    ('de000000-0000-4000-8000-000000000001', 'crea', 1, array['stage'], 2, 'Le Havre', false,
     'Graphiste passionnée de typographie et d''affiches.',
     'Étudiante en première année de création numérique à La Manu. J''aime raconter une marque avec peu d''éléments : une typo forte, une couleur, une idée. Je cherche un stage de 2 mois pour travailler sur de vrais supports print et web.',
     'https://example.com/lea-martin', '06 00 00 00 01'),
    ('de000000-0000-4000-8000-000000000002', 'crea', 2, array['stage','alternance'], 3, 'Rouen', true,
     'Designer packaging et identité visuelle.',
     'En deuxième année, je me spécialise dans le packaging et l''identité de marque. J''adore passer du croquis à l''objet imprimé. Disponible pour un stage de 3 mois ou une alternance à la rentrée.',
     'https://example.com/hugo-bernard', '06 00 00 00 02'),
    ('de000000-0000-4000-8000-000000000003', 'crea', 3, array['alternance'], null, 'Le Havre', false,
     'Directrice artistique en devenir, entre musique et édition.',
     'Je conçois des univers visuels pour des artistes et des petites maisons d''édition. Motion design, mise en page, retouche : je suis à l''aise du concept jusqu''aux fichiers d''impression.',
     'https://example.com/ines-petit', '06 00 00 00 03'),
    ('de000000-0000-4000-8000-000000000004', 'marketing', 3, array['alternance'], null, 'Caen', true,
     'Je transforme les idées en campagnes qui se voient.',
     'Étudiant en marketing digital, j''aime construire une stratégie de A à Z : analyse, messages, création des contenus et suivi des résultats. Je cherche une alternance dans une PME ou une agence.',
     'https://example.com/nathan-robert', '06 00 00 00 04'),
    ('de000000-0000-4000-8000-000000000005', 'ia-data', 4, array['alternance'], null, 'Paris', true,
     'Data & IA : du prototype au tableau de bord.',
     'Je développe des modèles de prévision et des tableaux de bord clairs pour les équipes métier. Python, SQL et beaucoup de pédagogie pour expliquer les chiffres.',
     'https://example.com/sarah-dubois', '06 00 00 00 05'),
    ('de000000-0000-4000-8000-000000000006', 'marketing', 1, array['stage'], 2, 'Le Havre', false,
     'Créateur de contenus, à l''aise caméra en main.',
     'Première année en marketing digital. Je tourne, monte et publie des vidéos courtes depuis trois ans. Je cherche un stage de 2 mois pour animer les réseaux sociaux d''une marque.',
     null, '06 00 00 00 06'),
    ('de000000-0000-4000-8000-000000000007', 'ia-data', 2, array['stage'], 3, 'Rouen', true,
     'Développeuse web qui aime les données propres.',
     'Je construis des applications web avec React et des bases de données bien pensées. Curieuse et rigoureuse, je cherche un stage de 3 mois dans une équipe produit.',
     'https://example.com/camille-laurent', '06 00 00 00 07'),
    ('de000000-0000-4000-8000-000000000008', 'crea', 5, array['alternance'], null, 'Paris', true,
     'UX/UI designer : des interfaces simples avant tout.',
     'Dernière année en création numérique, option UX/UI. Recherche utilisateur, prototypes et design system : je fais le lien entre les besoins des utilisateurs et l''équipe technique.',
     'https://example.com/tom-lefevre', '06 00 00 00 08')
  ) as d(id, spec, year, contracts, months, city, remote, tagline, bio, portfolio, phone)
 where s.id = d.id::uuid;

-- 3. Compétences
insert into public.skills (name)
select unnest(array['Photoshop','Illustrator','InDesign','Figma','After Effects','Premiere Pro',
                    'Blender','Meta Ads','Google Analytics','SEO','Canva','Notion',
                    'Community management','Python','SQL','Power BI','Machine Learning',
                    'HTML/CSS','JavaScript','React','Maze'])
on conflict (name) do nothing;

insert into public.student_skills (student_id, skill_id)
select d.id::uuid, sk.id
  from (values
    ('de000000-0000-4000-8000-000000000001', array['Photoshop','Illustrator','InDesign','Figma']),
    ('de000000-0000-4000-8000-000000000002', array['Illustrator','Photoshop','Blender','Figma']),
    ('de000000-0000-4000-8000-000000000003', array['Photoshop','After Effects','Premiere Pro','InDesign','Figma']),
    ('de000000-0000-4000-8000-000000000004', array['Meta Ads','Google Analytics','SEO','Canva','Notion']),
    ('de000000-0000-4000-8000-000000000005', array['Python','SQL','Power BI','Machine Learning','React']),
    ('de000000-0000-4000-8000-000000000006', array['Canva','Premiere Pro','Community management','Meta Ads']),
    ('de000000-0000-4000-8000-000000000007', array['HTML/CSS','JavaScript','React','SQL','Python']),
    ('de000000-0000-4000-8000-000000000008', array['Figma','Maze','Illustrator','HTML/CSS'])
  ) as d(id, names)
  join public.skills sk on sk.name = any (d.names)
on conflict do nothing;

-- 4. Projets phares (les 4 premiers utilisent les visuels de la maquette)
insert into public.student_projects (id, student_id, title, description, cover_url, position)
values
  ('de100000-0000-4000-8000-000000000001', 'de000000-0000-4000-8000-000000000001',
   'Affiche streetwear',
   'Série d''affiches pour une marque de streetwear fictive : grille typographique et impression en deux tons.',
   '/demo/demo-supreme.webp', 0),
  ('de100000-0000-4000-8000-000000000002', 'de000000-0000-4000-8000-000000000002',
   'Étiquette de bière artisanale',
   'Identité et étiquette d''une bière de saison : illustration, choix du papier et déclinaisons.',
   '/demo/demo-beer.webp', 0),
  ('de100000-0000-4000-8000-000000000003', 'de000000-0000-4000-8000-000000000003',
   'Pochette d''album',
   'Pochette et visuels de lancement pour l''album d''un groupe local.',
   '/demo/demo-cd.webp', 0),
  ('de100000-0000-4000-8000-000000000004', 'de000000-0000-4000-8000-000000000004',
   'Campagne presse locale',
   'Campagne d''annonces presse et réseaux sociaux pour la réouverture d''un commerce de centre-ville.',
   '/demo/demo-newspaper.webp', 0),
  ('de100000-0000-4000-8000-000000000005', 'de000000-0000-4000-8000-000000000005',
   'Prévision des ventes',
   'Modèle de prévision des ventes hebdomadaires et tableau de bord Power BI pour une enseigne régionale.',
   null, 0),
  ('de100000-0000-4000-8000-000000000006', 'de000000-0000-4000-8000-000000000006',
   'Stratégie TikTok d''un club de sport',
   'Ligne éditoriale, calendrier et douze vidéos courtes pour faire connaître un club de boxe.',
   null, 0),
  ('de100000-0000-4000-8000-000000000007', 'de000000-0000-4000-8000-000000000007',
   'Application de suivi de colis',
   'Application React connectée à une base SQL pour suivre les livraisons d''une petite entreprise.',
   null, 0),
  ('de100000-0000-4000-8000-000000000008', 'de000000-0000-4000-8000-000000000008',
   'Refonte d''une appli de covoiturage',
   'Tests utilisateurs, nouveau parcours de réservation et design system complet dans Figma.',
   null, 0)
on conflict (id) do nothing;

-- 5. Expériences
insert into public.student_experiences
  (id, student_id, job_title, company, company_url, location, start_date, end_date, description)
values
  ('de200000-0000-4000-8000-000000000002', 'de000000-0000-4000-8000-000000000002',
   'Graphiste (stage)', 'Brasserie de la Côte', null, 'Fécamp', '2026-04-01', '2026-05-29',
   'Création des étiquettes de la gamme été et des visuels pour les réseaux sociaux.'),
  ('de200000-0000-4000-8000-000000000003', 'de000000-0000-4000-8000-000000000003',
   'Graphiste en alternance', 'Agence Onde Claire', null, 'Le Havre', '2025-09-01', null,
   'Identités visuelles, pochettes et affiches de concerts pour des artistes de la région.'),
  ('de200000-0000-4000-8000-000000000004', 'de000000-0000-4000-8000-000000000004',
   'Chargé de communication (stage)', 'Mairie de Honfleur', null, 'Honfleur', '2026-01-05', '2026-03-27',
   'Refonte de la gazette municipale et animation des réseaux sociaux.'),
  ('de200000-0000-4000-8000-000000000005', 'de000000-0000-4000-8000-000000000005',
   'Développeuse data en alternance', 'Logi Normandie', null, 'Paris', '2025-09-01', null,
   'Prévision de la demande et automatisation des rapports hebdomadaires.'),
  ('de200000-0000-4000-8000-000000000008', 'de000000-0000-4000-8000-000000000008',
   'UX designer en alternance', 'Mobilité Plus', null, 'Paris', '2024-09-01', null,
   'Recherche utilisateur et conception des nouvelles fonctionnalités de l''application mobile.')
on conflict (id) do nothing;
