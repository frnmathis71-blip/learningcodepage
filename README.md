# LearningCode

Site personnel d'apprentissage et d'entraînement à TypeScript (puis PHP,
Python, SQL…), hébergé sur un mutualisé OVH (PHP 8.4 + MySQL) :
`learningcode.codenyr.fr`.

Le code des exercices est compilé et exécuté **uniquement dans le navigateur**
(compilateur TypeScript dans un Web Worker, exécution dans une iframe isolée).

| Dossier | Contenu |
|---|---|
| `front/` | Application React + Vite + TypeScript (éditeur Monaco, runners) |
| `content/` | Cours et exercices (Markdown + YAML + `.ts`), un dossier par leçon |
| `api/` | API PHP 8 (étape 2 : simple `/api/health`) |
| `deploy/` | `deploy.sh` (déploiement en une commande), `rollback.sh` |
| `docs/` | [Plan](docs/PLAN.md) · [Guide de déploiement](docs/DEPLOIEMENT.md) |

Démarrage rapide :

```bash
cd front && npm install && npm run dev
```
