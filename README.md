# LearningCode

Plateforme personnelle d'apprentissage, hébergée sur un mutualisé OVH
(PHP 8.4 + MySQL) : `learningcode.codenyr.fr`. Deux catégories :

- **Programmation** : JavaScript, TypeScript et SQL (niveau BTS SIO SLAM, SQLite dans le navigateur). Le code est compilé et
  exécuté **uniquement dans le navigateur** (compilateur dans un Web Worker,
  exécution dans une iframe isolée).
- **Langues** : japonais, hiragana et katakana. Exercices générés à partir
  des données des caractères (QCM, saisie, lecture de mots…).

| Dossier | Contenu |
|---|---|
| `front/` | Application React + Vite + TypeScript (éditeur Monaco, runners) |
| `content/` | `catégorie/…/parcours/leçon/` : cours (Markdown), exercices (YAML), données des langues |
| `api/` | API PHP 8 (étape 2 : simple `/api/health`) |
| `deploy/` | `deploy.sh` (déploiement en une commande), `rollback.sh` |
| `docs/` | [Plan](docs/PLAN.md) · [Guide de déploiement](docs/DEPLOIEMENT.md) |

Démarrage rapide :

```bash
cd front && npm install && npm run dev
```
