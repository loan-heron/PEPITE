# PÉPITE — Adopte un étudiant

Plateforme mobile qui met en relation les entreprises et les étudiants de **La Manu**
(Créa, Dev, Marketing). Les recruteurs jugent d'abord sur pièce (les projets),
swipent ou filtrent les profils, se laissent guider par un quiz, puis contactent
les étudiants par messagerie.

> Projet en cours de reconstruction en **React + Supabase** (remplace l'ancienne version PHP).
> Le README est complété à chaque fonctionnalité livrée.

## Organisation du dépôt

| Branche       | Rôle                                                        |
| ------------- | ----------------------------------------------------------- |
| `main`        | Version stable, livrée. On n'y pousse jamais directement.   |
| `dev`         | Intégration : toutes les fonctionnalités terminées.         |
| `feature/...` | Une branche par fonctionnalité, fusionnée dans `dev` par PR. |

Cycle : `feature/xxx` → Pull Request vers `dev` → relecture + CI verte → fusion.
Quand `dev` est stable : Pull Request `dev` → `main` + tag de version.
