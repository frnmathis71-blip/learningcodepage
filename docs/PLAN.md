# Étape 1 — Plan du projet

> Site d'apprentissage et d'entraînement à TypeScript (puis PHP, Python, SQL…),
> hébergé sur un mutualisé OVH (PHP 8 + MySQL, accès SSH, sans Node.js côté serveur).

> **Mise à jour après vos réponses (étape 1 validée)** : site **personnel**
> (un seul utilisateur, inscription fermée, pas de statistiques anonymes),
> sous-domaine `learningcode.codenyr.fr`, offre OVH Perso avec SSH et PHP 8.4,
> front en **React + Vite** (le plus utilisé en entreprise), apprenant en BTS
> SIO SLAM sans bases JavaScript (comparaisons avec PHP dans les cours).

Ce document décrit l'architecture, l'arborescence, le schéma de base et les choix
techniques. Il sert de référence pour toutes les étapes suivantes. Les points
marqués **[À VÉRIFIER EN ÉTAPE 2]** dépendent de votre offre OVH et seront testés
dès la mise en ligne du MVP.

---

## 1. Vue d'ensemble

```
┌──────────────────────────── Navigateur de l'élève ────────────────────────────┐
│                                                                               │
│  Application React (Vite)  ──►  pages chargées à la demande (React.lazy)      │
│        │                              │                                       │
│        │                              ├─ Monaco Editor (édition + erreurs TS) │
│        │                              │                                       │
│        │                              ├─ Runner TypeScript                    │
│        │                              │    ├─ Worker « compilateur »          │
│        │                              │    │   (typescript.js : diagnostics,  │
│        │                              │    │    transpilation, tests de types)│
│        │                              │    └─ iframe sandbox (origine opaque) │
│        │                              │         └─ Worker « exécution »       │
│        │                              │             (code élève + tests,      │
│        │                              │              délai max, console.log)  │
│        │                              │                                       │
│        │                              └─ Stockage local (progression anonyme) │
│        ▼                                                                      │
│   fetch('/api/…')  (JSON, cookie de session, en-tête CSRF)                    │
└────────────────────────────────────┬──────────────────────────────────────────┘
                                     │ HTTPS
┌────────────────────────────────────▼──────────────────────────────────────────┐
│ Mutualisé OVH : Apache + PHP 8 + MySQL                                        │
│   /            → fichiers statiques générés (cache long via .htaccess)        │
│   /api/*       → api/public/index.php (front controller PHP, PDO)             │
│   Le serveur n'exécute JAMAIS le code des élèves.                             │
└───────────────────────────────────────────────────────────────────────────────┘
```

Principe clé : **tout ce qui est « intelligent » côté code (compilation, exécution,
tests) se passe dans le navigateur.** Le PHP ne fait que de la persistance
(comptes, progression, statistiques). C'est ce qui rend le projet compatible
avec un mutualisé, et c'est aussi la meilleure posture de sécurité.

---

## 2. Choix techniques justifiés

### 2.1 Front : React + Vite (SPA), en TypeScript

Choix demandé : **le plus utilisé en entreprise et le plus accessible pour
apprendre**. C'est **React** (de loin la bibliothèque front la plus demandée
dans les offres d'emploi), construit avec **Vite**, avec **React Router** pour
la navigation.

| Besoin du projet | Solution |
|---|---|
| Monaco et le compilateur seulement sur les pages d'exercice | `React.lazy()` + `import()` : chaque page lourde est un fichier séparé, téléchargé à la demande. |
| Contenu séparé du code (Markdown + YAML) | Un **plugin Vite** (`front/build/content-plugin.ts`) lit `/content` au build, valide avec **Zod**, convertit le Markdown en HTML. Ajouter un dossier = une nouvelle leçon. |
| Lecture rapide sur mobile | Le cours est du HTML pré-généré ; la page de cours ne charge ni Monaco ni le compilateur. |
| Référencement Google | Inutile : site personnel (`robots.txt` interdit l'indexation). Une SPA convient donc parfaitement. |

Pourquoi pas Next.js (très utilisé aussi) ? Son intérêt principal est le rendu
côté serveur… qui exige Node.js sur le serveur, impossible sur un mutualisé.

### 2.2 Éditeur : Monaco Editor, auto-hébergé

- Installé via npm (`monaco-editor`) et empaqueté par Vite : **aucun CDN**, ce
  qui simplifie la CSP et évite une dépendance externe.
- Coloration, autocomplétion, survol des types et soulignement des erreurs
  viennent du service de langage TypeScript intégré à Monaco (lui-même dans un
  Web Worker).
- Chargé dynamiquement (`import()`) uniquement sur les pages exercice et bac à
  sable.

### 2.3 Compilation : `typescript` dans un Web Worker dédié

On charge le paquet officiel `typescript` **6.0** (API du compilateur, version
épinglée) dans **notre propre** Worker. Pourquoi pas la 7 ? TypeScript 7 est
une réécriture en Go, distribuée sous forme de programmes natifs (Windows,
Linux…) : elle ne fonctionne pas dans un navigateur. La 6.0 est la dernière
version écrite en JavaScript, et le langage est le même. Les messages d'erreur
sont affichés **en français**. Le Worker est chargé, en plus de celui de Monaco. Pourquoi ne pas
réutiliser celui de Monaco ?

1. **Le runner ne dépend pas de l'éditeur** : le même code de validation tourne
   dans le navigateur *et* dans Node (Vitest) sur mon/votre ordinateur. On peut
   ainsi vérifier automatiquement, avant chaque déploiement, que **chaque
   solution passe ses tests et que chaque code de départ échoue** — garantie
   précieuse quand on aura 21 leçons.
2. On maîtrise la version de TypeScript et les options (`strict`, `lib`, cible).
3. On a accès aux codes d'erreur précis (ex. `TS2322`) pour les exercices
   « une erreur précise doit être détectée ».

Coût : environ 3 Mo compressés téléchargés une seule fois, puis servis depuis le
cache navigateur (fichiers versionnés, cache d'un an).

### 2.4 Exécution sécurisée : iframe sandbox + Worker + délai maximal

Chaîne d'exécution :

1. Le code compilé (JavaScript) est envoyé par `postMessage` à une
   **iframe `sandbox="allow-scripts"`** (sans `allow-same-origin`) : elle a une
   origine « opaque », donc **aucun accès** aux cookies, au `localStorage`, au
   DOM de la page ni à l'API avec la session de l'élève.
2. L'iframe lance un **Worker** qui exécute le code. Un Worker peut être tué
   net avec `terminate()`, même au milieu d'une boucle infinie (ce qu'un simple
   `setTimeout` dans la page ne permet pas : la page serait gelée).
3. **Délai maximal** (ex. 3 s) : passé ce délai, le Worker est terminé et
   l'élève voit « Votre code a pris trop de temps (boucle infinie ?) ».
   Ceinture + bretelles : la page parente détruit aussi l'iframe si elle ne
   répond plus.
4. `console.log/warn/error` sont remplacés dans le Worker pour **capturer** les
   sorties (avec un formatage lisible des objets) et les renvoyer à la page.
5. La page `sandbox/index.html` (+ `runtime.js`, écrit en JavaScript simple
   vérifié par `// @ts-check`) a sa propre CSP très stricte (`connect-src 'none'` :
   le code de l'élève ne peut pas faire de requêtes réseau, sauf exercices
   `fetch` qui utiliseront un faux `fetch` simulé — leçon 18).

### 2.5 Runners multi-langages

Une interface commune, une implémentation par langage, choisie d'après le champ
`runner` du fichier de langage du contenu :

```ts
// front/src/runners/core/types.ts (esquisse)
export interface LanguageRunner {
  readonly id: string;                  // 'typescript' | 'python' | 'php' | 'sql'
  load(): Promise<void>;                // charge le moteur à la demande (lourd)
  compile(files: SourceFile[]): Promise<CompileResult>;   // diagnostics + sortie
  run(program: CompileResult, opts: RunOptions): Promise<RunResult>; // logs, erreur, durée, timeout
  test(files: SourceFile[], spec: TestSpec): Promise<TestReport>;    // verdict par test
}
```

| Langage | Moteur dans le navigateur | `compile` | `run` / `test` |
|---|---|---|---|
| TypeScript | `typescript` (JS) | diagnostics + transpilation | Worker isolé |
| Python | Pyodide (WASM) | vérif. syntaxe | Pyodide dans un Worker |
| PHP | php-wasm | `php -l` | php-wasm dans un Worker |
| SQL | sql.js (SQLite WASM) | analyse de la requête | comparaison du résultat |

Un registre (`runners/registry.ts`) fait `import()` du bon runner : le moteur
Python n'est jamais téléchargé par quelqu'un qui fait du TypeScript.

### 2.6 Types de validation d'un exercice

Déclarés dans le YAML de l'exercice, combinables :

- `runtime` : des tests (`tests.ts`) appellent les fonctions de l'élève avec une
  mini-bibliothèque d'assertions (`expect(x).toBe(y)`, `toEqual`, `toThrow`…).
- `compile-ok` : le code doit compiler sans aucune erreur en mode `strict`.
- `compile-error` : une erreur précise doit apparaître (code `TS2345`,
  éventuellement à une ligne donnée). Ex. : « Faites en sorte que TypeScript
  refuse cet appel ».
- `type-tests` : assertions sur les types eux-mêmes, vérifiées à la compilation
  (`type T = Expect<Equal<MonType, { id: number }>>`, `// @ts-expect-error`).
  Indispensable pour les leçons sur les génériques et types conditionnels.
- `forbid` : motifs interdits (ex. pas de `any`, pas de `as`) vérifiés via
  l'arbre syntaxique, pas une simple recherche de texte.

### 2.7 Back : PHP 8 « maison », sans framework

- `declare(strict_types=1)` partout, PSR-4 via l'autoloader Composer.
- Un **front controller** unique (`index.php`) + un petit routeur (~80 lignes),
  des contrôleurs fins, des « repositories » PDO (requêtes préparées
  uniquement), des réponses JSON.
- Dépendances minimales : **PHPMailer** (envoi SMTP fiable) et, en dev
  seulement, **PHPUnit** et **PHPStan**.
- Sessions PHP natives, cookies `Secure; HttpOnly; SameSite=Lax`, fichiers de
  session stockés dans un dossier privé (pas dans `/tmp` partagé).
- Composer : voir §6.4.

### 2.8 Base de données : une seule base, schéma commun à tous les langages

- Toutes les tables préfixées **`lc_`** (le préfixe est configurable) : si un
  jour la base accueille autre chose, pas de collision.
- **Pas de table par langage** : chaque ligne de progression porte une colonne
  `language` (`typescript`, `python`…) et un `item_slug` stable (ex.
  `01-introduction`). Ajouter Python ne demande **aucune migration**.
- Le contenu (cours, exercices) **n'est pas en base** : il vit dans les fichiers
  et est compilé en pages statiques. La base ne stocke que ce qui concerne les
  utilisateurs.
- Migrations : fichiers SQL numérotés, appliqués par `php bin/migrate.php` en
  SSH, suivis dans `lc_schema_migrations`.

### 2.9 Révision espacée : système de Leitner (5 boîtes)

Plus simple à comprendre et à expliquer que SM-2, largement suffisant ici.
Chaque leçon déclare des **notions** (`concepts: [ts.union-types, …]`) ; chaque
notion a une boîte de 1 à 5 → prochaine révision dans 1, 3, 7, 14 puis 30 jours.
Bonne réponse : boîte suivante ; erreur : retour en boîte 1. Les cartes de
révision sont des questions de quiz ou des micro-exercices étiquetés avec la
notion.

### 2.10 Mode sans compte

Tout fonctionne sans compte : progression, code en cours et révisions sont dans
le `localStorage` (via une couche `storage` unique). À l'inscription/connexion,
les données locales sont **fusionnées** dans le compte (`POST /api/sync/import`).
Quand l'élève est connecté, la même couche écrit en local *et* sur l'API
(sauvegarde du code avec un délai anti-rafale de ~2 s).

---

## 3. Format du contenu

### 3.1 Arborescence

```
content/
├─ typescript/
│  ├─ language.yaml            # titre, description, runner: typescript, version TS, options du compilateur
│  ├─ 01-introduction/
│  │  ├─ lesson.fr.md          # [Cours N°1] : front-matter YAML + Markdown
│  │  ├─ quiz.fr.yaml          # QCM de fin de cours (facultatif)
│  │  └─ exercise/
│  │     ├─ exercise.fr.yaml   # [Exercice N°1] : énoncé, indices, validation, texte de la solution
│  │     ├─ starter.ts         # code de départ
│  │     ├─ solution.ts        # solution commentée
│  │     └─ tests.ts           # tests automatiques
│  ├─ 02-types-primitifs/ …
│  └─ 05-recap-1/              # [Exercice récapitulatif] (type: recap)
├─ python/                     # plus tard, même structure
└─ badges.yaml                 # définitions des badges (communes à tous les langages)
```

Le suffixe `.fr` prépare la traduction : une version anglaise sera
`lesson.en.md`, sans réorganiser les dossiers.

### 3.2 Exemple de front-matter

```yaml
# content/typescript/06-union-literal-types/lesson.fr.md (en-tête)
---
number: 6
title: "Union types, literal types et `type`"
chapter: "Les bases du typage"
concepts: [ts.union-types, ts.literal-types, ts.type-alias]
requires: [05-fonctions]       # déblocage progressif
estimatedMinutes: 25
---
```

```yaml
# content/typescript/06-union-literal-types/exercise/exercise.fr.yaml
number: 6
title: "Des statuts de tâche qui ne mentent pas"
story: >
  Dans notre gestionnaire de tâches, le statut est encore une simple string…
instructions: |
  1. Créez un type `TaskStatus` …
validation:
  - kind: compile-ok
  - kind: runtime            # exécute tests.ts
  - kind: forbid
    patterns: [any]
hints:
  - "Une union de chaînes littérales s'écrit `'a' | 'b'`."
  - "…"
solutionAfterAttempts: 3
timeoutMs: 3000
```

### 3.3 Validation du contenu

Un script `npm run content:check` (Vitest, dans Node) vérifie pour **chaque**
exercice : front-matter valide (schéma Zod), la solution passe toutes les
validations, le code de départ échoue (sinon l'exercice est trivial), les
`requires` pointent vers des leçons existantes. Le déploiement refuse de partir
si ce contrôle échoue.

---

## 4. Arborescence du dépôt (local)

```
learningcodepage/
├─ front/                         # site statique (React + Vite + TypeScript)
│  ├─ vite.config.ts
│  ├─ build/                      # plugin Vite du contenu (lecture /content, Markdown → HTML, Zod)
│  ├─ package.json
│  ├─ tsconfig.json
│  ├─ public/
│  │  ├─ .htaccess                # HTTPS, réécriture, en-têtes, cache (copié tel quel dans le build)
│  │  ├─ sandbox/                 # iframe d'exécution : index.html, runtime.js, .htaccess (CSP dédiée)
│  │  └─ robots.txt, favicon…
│  └─ src/
│     ├─ pages/                   # pages : accueil, parcours, cours, exercice, bac à sable (+ tableau de bord, compte, admin…)
│     ├─ components/              # composants React (Layout, CodeEditor, OutputPanel…)
│     ├─ editor/                  # chargement et configuration de Monaco
│     ├─ runners/
│     │  ├─ core/                 # interface LanguageRunner, types communs, protocole des messages
│     │  ├─ typescript/           # compiler.worker.ts, runner.ts, assertions de test
│     │  └─ registry.ts
│     ├─ lib/                     # client API typé, storage, Leitner, i18n, thème
│     ├─ i18n/fr.json             # tous les textes de l'interface
│     └─ styles/                  # CSS (variables pour thèmes clair/sombre)
├─ api/                           # back PHP 8
│  ├─ composer.json
│  ├─ public/index.php            # front controller (déployé dans /api/ du site)
│  ├─ src/                        # App\Http, App\Controller, App\Repository, App\Security, App\Mail…
│  ├─ migrations/                 # 0001_init.sql, 0002_…
│  ├─ bin/                        # migrate.php, backup.php, create-admin.php
│  ├─ config/config.example.php   # modèle — le vrai config.php n'est JAMAIS dans Git
│  └─ tests/                      # PHPUnit
├─ content/                       # cours et exercices (voir §3)
├─ deploy/
│  ├─ deploy.sh                   # tests + build + envoi SSH + bascule (+ migrations à l'étape 7)
│  ├─ rollback.sh
│  └─ deploy.env.example          # hôte SSH, chemins (sans secret)
├─ docs/                          # ce plan, guide de déploiement, guide « nouveau langage »
├─ .gitignore
└─ README.md
```

---

## 5. Arborescence sur le serveur OVH

Organisation par « releases » (testée en local avec Apache + lien symbolique) (comme Capistrano/Deployer) : chaque déploiement
crée un nouveau dossier, puis un lien symbolique `current` bascule dessus d'un
coup. **Revenir en arrière = refaire pointer `current` sur la release
précédente** (une seconde).

```
~/                                    # votre « home » OVH (/homez.XXX/login)
├─ .ssh/authorized_keys               # votre clé publique SSH
├─ learningcode/
│  ├─ releases/
│  │  ├─ 20261127-153000/
│  │  │  ├─ public/                   # ← racine web du domaine (via « current »)
│  │  │  │  ├─ index.html, assets/…, sandbox/… (build Vite)
│  │  │  │  ├─ api/index.php          # 3 lignes : charge ../../app/bootstrap.php
│  │  │  │  ├─ .htaccess
│  │  │  │  └─ .ovhconfig
│  │  │  └─ app/                      # HORS racine web : src/, vendor/, migrations/, bin/
│  │  └─ 20261126-101500/             # release précédente (on en garde 3 à 5)
│  ├─ current -> releases/20261127-153000
│  └─ shared/                         # survit aux déploiements, HORS racine web
│     ├─ config.php                   # identifiants MySQL, SMTP, clés (chmod 600)
│     ├─ .my.cnf                      # identifiants pour mysqldump (chmod 600)
│     ├─ sessions/                    # fichiers de session PHP
│     └─ logs/
├─ backups/                           # dumps MySQL gzip, rotation des N derniers
└─ www/                               # dossier par défaut d'OVH (inutilisé ou page d'attente)
```

Dans l'espace client OVH (Hébergement → Multisite), le **dossier racine** du
domaine sera `learningcode/current/public`. **[À VÉRIFIER EN ÉTAPE 2]** : qu'Apache
d'OVH suit bien le lien symbolique `current` pour la racine du multisite. Si ce
n'est pas le cas, plan B : envoi direct dans un dossier fixe + copie de
sauvegarde de la version précédente pour le retour arrière.

Le code PHP (`app/`), `vendor/`, la configuration et les sauvegardes sont **hors
de la racine web** : même une erreur de `.htaccess` ne pourrait pas les exposer.

---

## 6. Déploiement (principes — le pas-à-pas détaillé arrive à l'étape 2)

### 6.1 Pourquoi un envoi d'archive plutôt que `git pull` sur le serveur

Le serveur n'a pas Node.js : il ne peut pas construire le front. Il faudrait de
toute façon envoyer le build. Le plus simple et le plus fiable :

1. sur votre ordinateur : `npm run build` (front), `composer install --no-dev`
   (back), `npm run content:check` + tests ;
2. envoi du résultat vers une nouvelle release via SSH, sous forme d'archive
   (`tar … | ssh … tar -x`) : `rsync` n'existe pas dans Git Bash sous Windows,
   alors que `tar` et `ssh` y sont fournis ;
3. via SSH : lien vers `shared/config.php`, `php app/bin/migrate.php`, bascule
   de `current`, suppression des vieilles releases.

Git (GitHub) reste la source de vérité du **code source** ; le serveur ne reçoit
que des artefacts construits. Le tout tiendra dans `./deploy/deploy.sh` (une
commande), et `./deploy/rollback.sh` pour revenir en arrière.

### 6.2 SSH par clé

Clé `ed25519` générée en local, clé publique ajoutée à
`~/.ssh/authorized_keys` sur le serveur, alias dans `~/.ssh/config` (ex.
`ssh learningcode`). Pas-à-pas complet à l'étape 2.

### 6.3 Domaine, SSL, `.htaccess`

- Multisite OVH : rattacher le domaine, dossier racine (§5), cocher SSL.
- Certificat **Let's Encrypt gratuit** inclus dans l'hébergement.
- `.htaccess` : redirection HTTP→HTTPS et `www`→sans `www` (ou l'inverse),
  `/api/*` vers `api/index.php`, pages d'erreur, en-têtes de sécurité (CSP,
  HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
  `frame-ancestors`), cache long pour `/_astro/*` (fichiers versionnés) et court
  pour le HTML, compression.

### 6.4 Composer sur le serveur ?

Sur les offres OVH avec SSH, PHP en ligne de commande est disponible, et on peut
télécharger `composer.phar` dans son home puis lancer
`php composer.phar install --no-dev`. **Mais je recommande de construire
`vendor/` en local et de l'envoyer avec le reste** : c'est déterministe (mêmes
versions que testées), plus rapide, et ça ne dépend pas de la version de PHP
utilisée par le terminal SSH (qui peut différer de celle du site). Nous
vérifierons quand même en étape 2 que la commande fonctionne, comme solution de
secours.

### 6.5 Version de PHP

Fichier `.ovhconfig` à la racine du site :

```ini
app.engine=php
app.engine.version=8.3      ; ou la plus récente proposée par votre offre
http.firewall=none
environment=production
container.image=stable64
```

---

## 7. Schéma de la base de données

Moteur InnoDB, `utf8mb4_unicode_ci`, dates en UTC. Préfixe `lc_`.

```sql
-- Comptes ----------------------------------------------------------------
lc_users (
  id               BIGINT UNSIGNED PK AUTO_INCREMENT,
  email            VARCHAR(190) UNIQUE NOT NULL,      -- stocké en minuscules
  password_hash    VARCHAR(255) NOT NULL,             -- password_hash(PASSWORD_DEFAULT)
  display_name     VARCHAR(60)  NOT NULL,
  role             ENUM('user','admin') NOT NULL DEFAULT 'user',
  locale           VARCHAR(10)  NOT NULL DEFAULT 'fr',
  preferences      JSON NULL,                         -- thème, « tout déverrouiller »…
  xp               INT UNSIGNED NOT NULL DEFAULT 0,   -- total dénormalisé (recalculable)
  email_verified_at DATETIME NULL,
  last_login_at    DATETIME NULL,
  created_at, updated_at DATETIME NOT NULL
)

lc_user_tokens (                                      -- mot de passe oublié, vérif. e-mail
  id          BIGINT UNSIGNED PK,
  user_id     → lc_users ON DELETE CASCADE,
  type        ENUM('password_reset','email_verify'),
  token_hash  CHAR(64) UNIQUE,                        -- SHA-256 du jeton ; le jeton clair n'est jamais stocké
  expires_at  DATETIME, used_at DATETIME NULL, created_at
)

-- Progression (commune à tous les langages) ------------------------------
lc_progress (
  user_id      → lc_users ON DELETE CASCADE,
  language     VARCHAR(32),                           -- 'typescript', 'python'…
  item_slug    VARCHAR(120),                          -- '06-union-literal-types'
  item_type    ENUM('lesson','exercise','quiz','recap'),
  status       ENUM('unlocked','started','completed'),
  attempts     SMALLINT UNSIGNED DEFAULT 0,
  hints_used   TINYINT UNSIGNED DEFAULT 0,
  solution_viewed BOOLEAN DEFAULT FALSE,
  score        TINYINT UNSIGNED NULL,                 -- quiz : % de bonnes réponses
  time_spent_s INT UNSIGNED DEFAULT 0,
  completed_at DATETIME NULL, updated_at DATETIME,
  PRIMARY KEY (user_id, language, item_slug, item_type)
)

lc_code_saves (                                       -- code en cours, un par exercice
  user_id → lc_users ON DELETE CASCADE, language, exercise_slug,
  code MEDIUMTEXT, updated_at,
  PRIMARY KEY (user_id, language, exercise_slug)
)

lc_review_cards (                                     -- révision espacée (Leitner)
  user_id → lc_users ON DELETE CASCADE, language, concept_slug VARCHAR(120),
  box TINYINT UNSIGNED (1..5), due_at DATETIME, last_reviewed_at DATETIME NULL,
  PRIMARY KEY (user_id, language, concept_slug), INDEX (user_id, due_at)
)

lc_activity_days (                                    -- séries de jours, temps passé
  user_id → lc_users ON DELETE CASCADE, day DATE,
  seconds INT UNSIGNED, xp_gained INT UNSIGNED,
  PRIMARY KEY (user_id, day)
)

lc_xp_events (                                        -- historique des points (anti-doublon)
  id PK, user_id → lc_users ON DELETE CASCADE,
  source VARCHAR(40), ref VARCHAR(160), amount SMALLINT, created_at,
  UNIQUE (user_id, source, ref)                       -- on ne gagne pas 2 fois l'XP d'un exercice
)

lc_user_badges (
  user_id → lc_users ON DELETE CASCADE, badge_slug VARCHAR(80), awarded_at,
  PRIMARY KEY (user_id, badge_slug)                   -- définitions dans content/badges.yaml
)

-- Statistiques (admin : où je bloque le plus) ----------------------------
lc_attempts (
  id PK, user_id NULL → lc_users ON DELETE SET NULL,
  language, exercise_slug,
  passed BOOLEAN, failure_kind VARCHAR(40) NULL,      -- 'compile', 'test', 'timeout', 'runtime'
  duration_ms INT UNSIGNED, created_at,
  INDEX (language, exercise_slug, created_at)
)                                                      -- purge automatique après 12 mois (RGPD)

-- Technique --------------------------------------------------------------
lc_rate_limits (                                      -- remplace Redis
  bucket       VARCHAR(190) PK,                       -- 'login:ip:1.2.3.4', 'login:email:<sha256>', 'api:ip:…'
  hits         INT UNSIGNED, window_start DATETIME,
  blocked_until DATETIME NULL
)

lc_audit_log (                                        -- actions sensibles (admin, suppression de compte)
  id PK, actor_id NULL, action VARCHAR(60), target VARCHAR(120) NULL,
  ip_hash CHAR(64) NULL, created_at
)

lc_schema_migrations ( version VARCHAR(40) PK, applied_at DATETIME )
```

Remarques pédagogiques :

- **Clés composites** `(user_id, language, item_slug)` : une ligne unique par
  élève et par élément, ce qui permet des `INSERT … ON DUPLICATE KEY UPDATE`
  simples et sûrs.
- `ON DELETE CASCADE` : supprimer un compte (droit à l'effacement RGPD)
  supprime automatiquement toutes ses données ; les statistiques d'échec
  restent mais deviennent anonymes (`SET NULL`).
- L'XP total dans `lc_users.xp` est une **dénormalisation** assumée (lecture
  rapide), recalculable à tout moment depuis `lc_xp_events`.
- Les IP ne sont jamais stockées en clair (hachées avec un sel secret).

---

## 8. API REST (aperçu)

Préfixe `/api/v1`, JSON, cookie de session + en-tête `X-CSRF-Token` pour toute
requête qui modifie quelque chose.

| Méthode | Route | Rôle |
|---|---|---|
| GET  | `/csrf` | obtenir le jeton CSRF de la session |
| POST | `/auth/login`, `/auth/logout` | connexion (le compte est créé en SSH : `php bin/create-user.php`, inscription fermée) |
| POST | `/auth/forgot`, `/auth/reset` | mot de passe oublié |
| GET  | `/me` | utilisateur connecté + préférences |
| GET/PUT | `/progress[/{language}]` | progression |
| GET/PUT | `/code/{language}/{exercise}` | sauvegarde du code |
| POST | `/attempts` | enregistrer une tentative (stats) |
| GET/POST | `/review/due`, `/review/answer` | révision espacée |
| GET  | `/dashboard` | agrégats (séries, %, temps, badges) |
| POST | `/sync/import` | fusion de la progression locale à la connexion |
| GET  | `/me/export` ; DELETE `/me` | RGPD : export JSON, suppression |
| GET  | `/admin/stats`, `/admin/users` … | admin (rôle `admin`) |

---

## 9. Sécurité (résumé, détaillé à l'étape 6)

- `password_hash`/`password_verify` (bcrypt ou Argon2 selon PHP), rehash auto.
- Sessions : `session_regenerate_id(true)` à la connexion, cookies `Secure`,
  `HttpOnly`, `SameSite=Lax`, expiration d'inactivité.
- CSRF : jeton par session, vérifié en temps constant (`hash_equals`).
- XSS : le Markdown est converti en HTML **à la compilation** (contenu de
  confiance, écrit par vous) ; toute donnée utilisateur affichée passe par
  l'échappement automatique de React ; CSP stricte sans `unsafe-eval` sur le site.
- SQL : PDO, `ATTR_EMULATE_PREPARES=false`, requêtes préparées exclusivement.
- Limitation de débit en base (connexion : par IP et par e-mail ; API : par IP).
- CSP compatible Monaco (esquisse) :
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'`
  (Monaco injecte des styles), `worker-src 'self' blob:`, `font-src 'self'`,
  `img-src 'self' data:`, `frame-src 'self'`, `connect-src 'self'`,
  `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
  La page `sandbox.html` a sa propre CSP (`connect-src 'none'`, scripts `blob:`).
- Secrets uniquement dans `shared/config.php` (hors Git, hors racine web, chmod 600).

---

## 10. Qualité

- Front : TypeScript `strict`, ESLint, Vitest (runners, Leitner, storage,
  validation de tout le contenu).
- Back : PHPStan (niveau élevé), PHPUnit sur les parties critiques (auth,
  CSRF, limitation de débit, migrations) avec une base MySQL de test locale.
- Le script de déploiement lance tests + `content:check` et s'arrête au moindre
  échec.

---

## 11. Adaptation du programme à votre profil

Sans bases en JavaScript, le programme TypeScript reste celui demandé (1 → 21),
mais :

- chaque cours introduit **au moment où il en a besoin** la syntaxe JavaScript
  utile (variables, conditions, boucles, fonctions fléchées, tableaux, objets),
  dans des encadrés « Et en JavaScript ? » ;
- des encadrés « Comparaison avec PHP » s'appuient sur ce que vous connaissez
  du BTS SIO SLAM (types de PHP 8, classes, interfaces…) ;
- **décision (validée)** : un **parcours JavaScript complet** passe AVANT
  TypeScript (`content/javascript/`, runner `javascript` qui réutilise le
  compilateur TS sans vérification de types) :

  | N° | Leçon | État |
  |---|---|---|
  | 1 | Console, variables, types de base | ✅ |
  | 2 | Opérateurs et conditions | ✅ |
  | 3 | Boucles | ✅ |
  | 4 | Fonctions (fléchées, paramètres par défaut, portée) | à faire |
  | 5 | Tableaux (`map`, `filter`, `find`, `reduce`…) | à faire |
  | 6 | Objets (déstructuration, spread, JSON) | à faire |
  | 7 | Exercice récapitulatif : TaskFlow en JavaScript | à faire |
  | 8 | Classes | à faire |
  | 9 | Erreurs et modules | à faire |
  | 10 | Asynchrone (`Promise`, `async`/`await`) | à faire |

  Le parcours TypeScript reprend ensuite le code TaskFlow écrit en JavaScript
  pour le typer.

## 12. Feuille de route

| Étape | Contenu | Livrable testable |
|---|---|---|
| 1 | Ce plan | validation des choix |
| 2 | MVP : 1 cours + 1 exercice TS (compile, exécute, valide), sans compte | **en ligne chez OVH** (SSH par clé, SSL, `.htaccess`) |
| 3 | Comptes + sauvegarde progression/code | inscription, connexion, mot de passe oublié |
| 4 | Tableau de bord, XP, badges, Leitner, quiz | |
| 5 | Leçons 1 → 21 par lots de 3 à 5 | `content:check` vert |
| 6 | Admin, durcissement sécurité, RGPD | |
| 7 | `deploy.sh` / `rollback.sh` + sauvegardes cron | |
| 8 | Guide « ajouter un langage » (Python/Pyodide) | |
