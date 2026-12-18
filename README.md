# PÉPITE — Adopte un étudiant

Plateforme mobile qui met en relation les entreprises et les étudiants de **La Manu**
(Créa, Dev, Marketing). Les recruteurs jugent d'abord sur pièce (les projets),
swipent ou filtrent les profils, se laissent guider par un quiz, puis contactent
les étudiants par messagerie.

> Projet en cours de reconstruction en **React + Supabase** (remplace l'ancienne version PHP).
> Le README est complété à chaque fonctionnalité livrée.

## Stack

| Besoin            | Choix                                              |
| ----------------- | -------------------------------------------------- |
| Interface         | React 19 + TypeScript 6, Vite 8                    |
| Navigation        | React Router 7                                     |
| Données           | Supabase (Postgres, Auth, Storage, Realtime)       |
| Cache des requêtes| TanStack Query 5                                   |
| Style             | CSS Modules + variables CSS issues de la maquette  |
| Police            | Jost (libre, proche de Futura PT de la maquette)   |
| Qualité           | ESLint, Vitest, CI GitHub Actions                  |

## Démarrer en local

```bash
npm install
cp .env.example .env.local   # puis remplir l'URL et la clé publishable Supabase
npm run dev                  # http://localhost:5173
```

| Commande            | Effet                                          |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Serveur de développement                       |
| `npm run check`     | Lint + types + tests + build (comme la CI)     |
| `npm test`          | Tests unitaires (Vitest)                       |
| `npm run build`     | Build de production dans `dist/`               |

## Base de données (Supabase)

Tout le schéma est versionné dans [`supabase/migrations`](supabase/migrations) :

| Table                  | Contenu                                                         |
| ---------------------- | --------------------------------------------------------------- |
| `students`             | Profil étudiant : spécialité, année, contrat, bio, CV, liens    |
| `specialties`          | Les 3 spécialités de La Manu (nom, nom court, couleur)          |
| `student_projects`     | Projets phares (image, titre, description, lien)                |
| `student_experiences`  | Expériences (poste, entreprise, dates)                          |
| `skills` / `student_skills` | Compétences et outils                                      |
| `recruiters`           | Comptes entreprise                                              |
| `favorites`            | Profils mis en favoris                                          |
| `conversations` / `messages` | Messagerie entreprise ↔ étudiant (temps réel)             |

Sécurité :

- **RLS partout** : chacun ne modifie que ses propres données.
- Les profils étudiants sont **publics** (visiteurs non connectés compris), sauf
  **email et téléphone**, visibles uniquement par l'étudiant et les entreprises connectées
  (fonction `student_contact`).
- Le profil est créé automatiquement à l'inscription (trigger `on_auth_user_created`).
  Un compte étudiant exige une adresse **@lamanu-student.fr** (fonction `is_school_email`).
- Seule une entreprise peut ouvrir une conversation ; les messages ne sont lisibles
  que par les deux participants.
- Stockage : `avatars` et `gallery` (images ≤ 5 Mo), `cvs` (PDF ≤ 5 Mo), chacun
  n'écrit que dans son dossier.

### Profils de l'équipe

[`supabase/profils.sql`](supabase/profils.sql) crée les profils des 4 étudiants de l'équipe
(Loan Heron, Erwan Lemoult, Ange Bequet, Raphaël Banquetti), avec les infos et les images
de leurs portfolios. Les images sont dans [`public/portfolios/`](public/portfolios/), réduites en WebP.
Ces comptes n'ont pas de mot de passe : pour qu'un étudiant gère son profil, lui définir
un mot de passe et sa vraie adresse dans Supabase (Authentication → Users).

## Organisation du dépôt

| Branche       | Rôle                                                        |
| ------------- | ----------------------------------------------------------- |
| `main`        | Version stable, livrée. On n'y pousse jamais directement.   |
| `dev`         | Intégration : toutes les fonctionnalités terminées.         |
| `feature/...` | Une branche par fonctionnalité, fusionnée dans `dev` par PR. |

Cycle : `feature/xxx` → Pull Request vers `dev` → relecture + CI verte → fusion.
Quand `dev` est stable : Pull Request `dev` → `main` + tag de version.
