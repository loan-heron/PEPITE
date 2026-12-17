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

## Organisation du dépôt

| Branche       | Rôle                                                        |
| ------------- | ----------------------------------------------------------- |
| `main`        | Version stable, livrée. On n'y pousse jamais directement.   |
| `dev`         | Intégration : toutes les fonctionnalités terminées.         |
| `feature/...` | Une branche par fonctionnalité, fusionnée dans `dev` par PR. |

Cycle : `feature/xxx` → Pull Request vers `dev` → relecture + CI verte → fusion.
Quand `dev` est stable : Pull Request `dev` → `main` + tag de version.
