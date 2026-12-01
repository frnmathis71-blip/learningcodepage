# Plan du projet (v2) — plateforme multi-catégories

> Plateforme d'apprentissage hébergée sur un mutualisé OVH (PHP 8.4 + MySQL,
> SSH, pas de Node.js côté serveur), sur `learningcode.codenyr.fr`.
> Deux catégories au départ : **Programmation** (JavaScript puis TypeScript ;
> plus tard PHP, Python, SQL) et **Langues** (japonais : hiragana et katakana ;
> plus tard kanjis, vocabulaire, autres langues).
>
> La v1 de ce plan (programmation seule) est dans l'historique Git. Cette v2
> **garde tout ce qui est déjà construit et en ligne** et généralise
> l'architecture.

---

## 0. Où en est-on ?

| Élément | État |
|---|---|
| Front React + Vite, thème clair/sombre, responsive, i18n | ✅ en ligne |
| Contenu en fichiers (Markdown + YAML), plugin Vite + validation Zod | ✅ à adapter (catégories, étapes d'exercice) |
| Runners JavaScript et TypeScript (compilateur dans un Worker, exécution isolée, délai maximal, console) | ✅ en ligne |
| Monaco (coloration, autocomplétion, erreurs en direct) + bac à sable | ✅ en ligne |
| Cours JS 1 à 3, cours TS 1 (+ exercices, tests automatiques du contenu) | ✅ en ligne |
| Déploiement : `git pull` en SSH, `.htaccess` (HTTPS, réécriture, CSP, cache) | ✅ en ligne |
| Catégories, moteurs QCM/saisie/lecture, données des 46 hiragana, police japonaise, cours kana 1 et 2, Leitner local, page Crédits | ✅ étape 2 |
| Moteur de tracé (KanjiVG, guidé/libre), animations des traits, test de maîtrise + entraînement ciblé, révision pondérée, étapes enregistrées, déblocage progressif, cours kana 3 (ligne K) | ✅ lot « moteurs de langue » 1/2 |
| Contenu hiragana : leçons 4 à 19 (lignes S → W/ん, dakuten G Z D B, handakuten P, récapitulatifs 1 à 3), 71 caractères tracés, ~140 mots | ✅ |
| Tableau-poster + tableau à remplir, révision du jour, catégorie Évaluation, défi chronométré, paires (à ajouter dans les récapitulatifs), export/import ; puis yōon, petit っ, particules, katakana | ⏳ |
| Parcours SQL (niveau BTS SIO SLAM) : 19 leçons, runner SQL (SQLite/sql.js dans un Worker, compatibilité MySQL, vérification par comparaison avec la solution) | ✅ |
| Comptes, MySQL, révision espacée, tableau de bord, admin… | ⏳ étapes 3 et suivantes |

---

## 1. Vue d'ensemble

```
┌───────────────────────────── Navigateur ─────────────────────────────────┐
│ Application React (Vite) — pages chargées à la demande                   │
│                                                                          │
│  Leçon = [Cours N°X] (HTML généré au build)                              │
│        + [Exercice N°X] = suite d'ÉTAPES, chacune jouée par un MOTEUR :  │
│                                                                          │
│   moteur « code »  ──► runner du langage (JS, TS, plus tard Python…)     │
│                         ├─ Worker compilateur                            │
│                         └─ iframe sandbox + Worker (délai, console)      │
│   moteur « qcm »  ─┐                                                     │
│   moteur « saisie »├─► données structurées (kana.yaml, mots.yaml…)       │
│   « trace », « audio », « association », « defi », « flashcard »…        │
│                                                                          │
│  Chaque réponse ──► résultat par ÉLÉMENT (un caractère, une notion)      │
│                 ──► révision espacée (Leitner) + progression locale      │
│                 ──► API PHP si connecté                                  │
└──────────────────────────────────┬───────────────────────────────────────┘
                                   │ HTTPS, JSON, session + CSRF
┌──────────────────────────────────▼───────────────────────────────────────┐
│ OVH mutualisé : Apache + PHP 8.4 + MySQL                                 │
│   www/      → site compilé (statique) + api/index.php                    │
│   api/src/  → classes PHP (hors de www)                                  │
│   Le serveur n'exécute JAMAIS le code des élèves.                        │
└──────────────────────────────────────────────────────────────────────────┘
```

Deux idées structurent tout le projet :

1. **Un exercice est une suite d'étapes typées.** Une leçon de programmation a
   en général une étape `code` (et parfois un `qcm`) ; une leçon de kana
   enchaîne `qcm` → `saisie` → `trace` → `lecture`… Le **même moteur QCM** sert
   aux quiz TypeScript et aux kanas.
2. **Tout résultat est rattaché à des « éléments »** (un caractère `あ`, une
   notion `ts.union-types`). C'est ce qui permet la révision espacée par
   élément, le tableau des kanas coloré selon la maîtrise, et les statistiques
   « où est-ce que je bloque ».

---

## 2. Choix techniques (et pourquoi)

| Sujet | Choix | Justification |
|---|---|---|
| Front | **React + Vite + TypeScript** (déjà en place) | Le plus utilisé en entreprise, composants typés, découpage à la demande avec `lazy()`. Next.js exclu : son intérêt principal exige Node.js sur le serveur. |
| Éditeur | **Monaco** auto-hébergé | Moteur de VS Code ; aucun CDN, CSP simple. Chargé uniquement par le moteur `code`. |
| Compilateur | **typescript 6.0** dans un Web Worker | TypeScript 7 est natif (Go) et ne tourne pas dans un navigateur ; la 6.0 est la dernière version JS, même langage. Messages en français. |
| Exécution | iframe `sandbox="allow-scripts"` + Worker | Origine opaque (aucun accès au site) ; `terminate()` arrête même une boucle infinie. |
| Romaji → kana | **WanaKana** (licence MIT) | Conversion à la frappe, éprouvée ; ~20 Ko. Chargé seulement par le moteur `saisie-kana`. |
| Tracés | **KanjiVG** (licence CC BY-SA 3.0) | Contient les kanas avec l'ordre et le sens des traits. Attribution obligatoire (page Crédits) ; nos fichiers dérivés restent sous la même licence. |
| Vérification du tracé | Algorithme maison (~200 lignes) | Comparaison trait par trait : ordre, sens (début → fin), position et forme approximatives, après rééchantillonnage. Plus pédagogique et maîtrisé qu'une bibliothèque prévue pour le chinois. |
| Police japonaise | **Noto Sans JP** (SIL OFL), auto-hébergée via `@fontsource` | Découpée par plages Unicode : le navigateur ne télécharge que les morceaux utiles (kana ≈ quelques dizaines de Ko). Chargée seulement sur les pages de japonais. |
| Sons | **Fichiers audio uniquement** (pas de synthèse vocale, décision validée) | Source des enregistrements à choisir à l'étape 5 (enregistrements personnels ou fichiers libres, licence vérifiée un par un). |
| Révision espacée | **Leitner à 6 boîtes**, par élément | Simple à comprendre et à afficher (« boîte 3/6 »). Intervalles : 0 j, 1 j, 3 j, 7 j, 16 j, 35 j. Erreur → retour en boîte 1 (ou 2 si l'élément était en boîte ≥ 4). Suffisant pour ~200 kanas ; SM-2 reste possible plus tard sans changer la base. |
| Recherche | **MiniSearch** (MIT), index généré au build | Recherche plein texte côté navigateur, sans serveur. |
| Back | PHP 8.4 sans framework, PDO, requêtes préparées, Composer | Composer **fonctionne en SSH sur votre serveur** (PHP CLI 8.4 vérifié) : pas besoin d'envoyer `vendor/`. |

---

## 3. Organisation du contenu

### 3.1 Arborescence

```
content/
├─ programmation/
│  ├─ category.yaml                  # titre, icône, ordre de la catégorie
│  ├─ javascript/
│  │  ├─ track.yaml                  # un « parcours » : titre, runner, extension…
│  │  └─ 01-variables-et-types/
│  │     ├─ lesson.fr.md             # [Cours N°1]
│  │     └─ exercise/
│  │        ├─ exercise.fr.yaml      # [Exercice N°1] : liste des étapes
│  │        └─ starter.js, solution.js, tests.js
│  └─ typescript/
│     └─ …même structure…
├─ langues/
│  ├─ category.yaml
│  └─ japonais/
│     ├─ data/                       # données partagées par TOUS les modules japonais
│     │  ├─ kana.yaml                # chaque caractère (voir 3.3)
│     │  ├─ mots.yaml                # mots d'exemple (lecture, sens, caractères utilisés)
│     │  └─ traits/                  # tracés dérivés de KanjiVG (un JSON par caractère)
│     ├─ kana/                       # un parcours = un module
│     │  ├─ track.yaml
│     │  ├─ 01-ecritures-japonaises/
│     │  └─ 02-voyelles/
│     │     ├─ lesson.fr.md
│     │     └─ exercise/exercise.fr.yaml
│     └─ kanji/                      # plus tard, mêmes moteurs, mêmes données
└─ badges.yaml
```

Un **parcours** est tout dossier qui contient un `track.yaml`. Son identifiant
est son chemin (`programmation/typescript`, `langues/japonais/kana`), et ses
URL suivent ce chemin (`/langues/japonais/kana/02-voyelles`). Ajouter un
parcours ou une leçon reste **un simple ajout de dossier**.

Les parcours actuels `content/javascript` et `content/typescript` seront
déplacés dans `content/programmation/`. Les anciennes URL seront redirigées, et
la progression déjà enregistrée dans votre navigateur sera conservée grâce à
une migration du stockage local.

### 3.2 Un exercice = une suite d'étapes

```yaml
# content/langues/japonais/kana/02-voyelles/exercise/exercise.fr.yaml
number: 2
title: "Le panneau de la gare"
story: |
  Vous arrivez à l'aéroport de Narita. Sur un panneau, des caractères…
steps:
  - type: qcm                       # reconnaissance : kana → romaji
    generate:
      items: [ja.h.a, ja.h.i, ja.h.u, ja.h.e, ja.h.o]
      ask: kana
      answer: romaji
      distractors: similar          # les caractères qui se ressemblent, pas au hasard
      count: 10
      review: true                  # mélange aussi des caractères des leçons précédentes
  - type: qcm                       # reconnaissance inverse : romaji → kana
    generate: { items: [ja.h.a, ja.h.i, ja.h.u, ja.h.e, ja.h.o], ask: romaji, answer: kana, count: 5 }
  - type: saisie                    # je tape la lecture
    generate: { items: [ja.h.a, ja.h.i, ja.h.u, ja.h.e, ja.h.o], ask: kana, count: 5 }
  - type: lecture                   # vrais mots, uniquement avec des caractères vus
    words: [ue, ie, ai, aoi]
hints:
  - "あ ressemble à un « A » avec une boucle…"
solutionAfterAttempts: 2
```

Côté programmation, l'exercice actuel devient simplement :

```yaml
steps:
  - type: code
    validation: [{ kind: compile-ok }, { kind: runtime }]
```

Les étapes peuvent être **écrites à la main** (questions explicites) ou
**générées depuis les données** (`generate:`), ce qui évite de rédiger des
centaines de questions de kana.

### 3.3 Données d'un caractère

```yaml
# content/langues/japonais/data/kana.yaml (extrait)
- id: ja.h.shi
  char: し
  script: hiragana               # hiragana | katakana
  romaji: shi                    # Hepburn (affiché)
  accept: [shi, si]              # variantes acceptées à la saisie
  row: s                         # ligne du tableau gojūon
  vowel: i
  kind: base                     # base | dakuten | handakuten | yoon | small
  order: 12                      # ordre d'apprentissage
  strokes: 1                     # nombre de traits (détail dans data/traits/3057.json)
  similar: [ja.h.tsu, ja.k.shi]  # caractères qui se ressemblent → distracteurs + exercices « paires pièges »
  counterpart: ja.k.shi          # le katakana du même son
  mnemonic: "Un hameçon de pêche : « she » pêche… shi !"
  audio: kana/shi.mp3            # facultatif ; sinon synthèse vocale
```

---

## 4. Les moteurs d'exercices

Tous les moteurs ont la **même interface** :

```ts
interface ExerciseEngine<Step> {
  type: string;                                   // 'qcm', 'saisie', 'code'…
  // Composant React : affiche l'étape et signale chaque réponse
  Component: React.ComponentType<{ step: Step; onAnswer: (a: AnswerEvent) => void; onDone: (r: StepResult) => void }>;
}
interface AnswerEvent { itemId: string; correct: boolean; given?: string; expected?: string; ms: number }
```

Le registre charge chaque moteur **à la demande** (`import()`), comme les
runners : un élève qui fait du japonais ne télécharge jamais Monaco.

| Type | Description | Utilisé par | Bibliothèque | Étape |
|---|---|---|---|---|
| `code` | Éditeur + runner + tests (existant) | Programmation | Monaco, typescript | ✅ |
| `qcm` | 4 choix, distracteurs « ressemblants » | Les deux | — | 2 |
| `saisie` | Taper une réponse (romaji, valeur…), variantes acceptées | Les deux | — | 2 |
| `saisie-kana` | Taper en romaji, conversion en kana à la frappe | Langues | WanaKana | 5 |
| `lecture` | Lire un mot réel et donner sa lecture / son sens | Langues | — | 2 |
| `trace` | Dessiner au doigt/souris ; mode guidé puis libre | Langues (kanji plus tard) | KanjiVG + maison | 5 |
| `audio` | Écouter puis choisir/taper | Langues | Web Speech / fichiers | 5 |
| `association` | Jeu de paires (memory) | Les deux | — | 5 |
| `defi` | Chronométré 60 s, record personnel | Les deux | — | 5 |
| `flashcard` | Révision libre, pilotée par la révision espacée | Les deux | — | 4 |

Les « paires pièges » (シ/ツ, ソ/ン, ぬ/め…) ne sont pas un moteur à part : ce
sont des étapes `qcm`/`trace` générées à partir du champ `similar`.

---

## 5. Base de données (une seule base, commune à tout)

Préfixe `lc_`, InnoDB, `utf8mb4` (obligatoire pour les caractères japonais),
dates UTC. Aucune table par langage ou par catégorie : tout est identifié par
des chaînes (`track`, `item_key`).

```sql
lc_users            (id, email UNIQUE, password_hash, display_name, role ENUM('user','admin'),
                     locale, preferences JSON,            -- thème, romaji affiché/masqué…
                     xp, email_verified_at, last_login_at, created_at, updated_at)
lc_user_tokens      (id, user_id→CASCADE, type ENUM('password_reset','email_verify'),
                     token_hash CHAR(64) UNIQUE, expires_at, used_at, created_at)

-- Progression des leçons et exercices (tous parcours confondus)
lc_progress         (user_id, track VARCHAR(120), lesson_slug VARCHAR(120),
                     status ENUM('unlocked','started','completed'),
                     attempts, hints_used, solution_viewed, best_score, time_spent_s,
                     completed_at, updated_at,
                     PRIMARY KEY (user_id, track, lesson_slug))
lc_code_saves       (user_id, track, lesson_slug, code MEDIUMTEXT, updated_at, PK(user_id, track, lesson_slug))

-- Maîtrise PAR ÉLÉMENT (caractère, mot, notion) : révision espacée
lc_srs_items        (user_id, item_key VARCHAR(120),       -- 'ja.h.shi', 'ts.union-types'
                     track VARCHAR(120), box TINYINT, due_at DATETIME,
                     correct_count, wrong_count, last_seen_at,
                     PRIMARY KEY (user_id, item_key), INDEX (user_id, due_at))

-- Historique fin des réponses (statistiques « où je bloque », confusions)
lc_answers          (id, user_id NULL→SET NULL, track, lesson_slug, step_type VARCHAR(20),
                     item_key, correct BOOL, given VARCHAR(60), expected VARCHAR(60),
                     duration_ms, created_at,
                     INDEX (item_key, correct), INDEX (track, lesson_slug))   -- purge après 12 mois

-- Motivation
lc_activity_days    (user_id, day DATE, seconds, xp_gained, PK(user_id, day))   -- séries, temps passé
lc_xp_events        (id, user_id, source, ref, amount, created_at, UNIQUE(user_id, source, ref))
lc_user_badges      (user_id, badge_slug, awarded_at, PK(user_id, badge_slug))
lc_records          (user_id, challenge_key VARCHAR(120), score, achieved_at, PK(user_id, challenge_key))

-- Technique
lc_rate_limits      (bucket VARCHAR(190) PK, hits, window_start, blocked_until)
lc_audit_log        (id, actor_id, action, target, ip_hash, created_at)
lc_schema_migrations(version PK, applied_at)
```

Exemple de requête « caractères où je bloque le plus » :

```sql
SELECT item_key, SUM(NOT correct) AS erreurs, COUNT(*) AS essais
FROM lc_answers WHERE track = 'langues/japonais/kana'
GROUP BY item_key HAVING essais >= 5
ORDER BY erreurs / essais DESC LIMIT 10;
```

Et « avec quoi je confonds シ » : `SELECT given, COUNT(*) FROM lc_answers
WHERE item_key = 'ja.k.shi' AND NOT correct GROUP BY given`.

---

## 6. Arborescence du dépôt

```
learningcodepage/
├─ front/                 # React + Vite (src/engines/, src/runners/, src/pages/…)
│  ├─ build/              # plugin de contenu (catégories, parcours, données, index de recherche)
│  └─ tests/              # tests du moteur et de TOUT le contenu
├─ content/               # catégories → parcours → leçons ; données des langues
├─ api/                   # PHP : public/index.php, src/, migrations/, bin/, composer.json
├─ www/                   # site compilé (généré par deploy/build-www.sh, versionné)
├─ deploy/                # build-www.sh, publish.sh (étape 8), rollback
├─ docs/                  # ce plan, guide de déploiement, crédits/licences
└─ .htaccess              # sécurité : tout est redirigé vers www/
```

## 7. Sur le serveur OVH (déploiement par Git, en place)

```
~/                                   # home OVH (codenyl)
├─ .ovhconfig                        # PHP 8.4
├─ learningcode/                     # clone Git (branche de déploiement)
│  ├─ www/                           # ← dossier racine du sous-domaine
│  ├─ api/src/, api/vendor/          # PHP, HORS de www
│  └─ .htaccess                      # filet de sécurité
├─ learningcode-shared/              # HORS Git
│  ├─ config.php                     # identifiants MySQL et SMTP (chmod 600)
│  ├─ .my.cnf                        # pour mysqldump (chmod 600)
│  └─ sessions/, logs/
└─ backups/                          # sauvegardes MySQL (rotation)
```

Déploiement (étape 8, en une commande depuis votre PC) : `deploy/publish.sh`
construit `www/`, lance les tests, crée un **tag Git** de version, pousse, puis
en SSH : `git pull`, `php composer.phar install --no-dev`, `php api/bin/migrate.php`.
Retour arrière : `git checkout <tag précédent>` sur le serveur.

---

## 8. Sécurité, licences, RGPD (résumé)

- Tout ce qui a été annoncé reste valable : `password_hash`, sessions
  `Secure/HttpOnly/SameSite`, CSRF, requêtes préparées, limitation de débit en
  base, secrets hors Git et hors `www`.
- CSP : ajouter `media-src 'self' blob:` (fichiers audio) ; la police est
  auto-hébergée (`font-src 'self'`) ; aucune ressource externe.
- **Page Crédits** obligatoire : KanjiVG (CC BY-SA 3.0, © Ulrich Apel), Noto Sans
  JP (SIL OFL 1.1), WanaKana (MIT), Monaco (MIT), TypeScript (Apache 2.0),
  et la source de chaque fichier audio.
- Les moyens mnémotechniques sont **écrits pour ce site** (ceux de sites comme
  Tofugu sont protégés par le droit d'auteur).

---

## 9. Parcours japonais (kana) en détail

Objectif : connaître **tous** les hiragana et katakana par cœur (lecture,
écriture, oreille), **ligne par ligne** du tableau, jamais tout d'un coup.
Programme : 25 leçons de hiragana + 21 de katakana (liste complète dans la
demande du 27/11, reprise telle quelle dans `content/langues/japonais/kana/`).

### 9.1 Une leçon de ligne

`[Cours N°X : la ligne K, か き く け こ]` — généré en grande partie depuis
les données (`::kana`, `::trace`, `::son`, `::mots`) :

- fiche de chaque caractère : grand affichage, romaji, **son**, **tracé animé** ;
- moyen mnémotechnique (écrit pour ce site) ;
- exceptions de prononciation de la ligne (し = shi, ち = chi, つ = tsu, ふ = fu) ;
- caractères **déjà vus** qui ressemblent aux nouveaux (champ `similar`) ;
- mots utilisant uniquement les lignes apprises (vérifié par les tests) ;
- mini-résumé : la ligne seule, à mémoriser.
- Katakana : le hiragana correspondant affiché à côté (champ `counterpart`).

### 9.2 L'exercice d'une ligne : 10 étapes, du plus facile au plus dur

| # | Étape | Moteur | Génération |
|---|---|---|---|
| 1 | Découverte guidée : tracer chaque caractère 3 fois, modèle en transparence | `trace` (mode guidé) | items de la ligne × 3 |
| 2 | QCM caractère → romaji (nouvelle ligne seule) | `qcm` | `ask: kana` |
| 3 | QCM romaji → caractère (pas de son : décision validée) | `qcm` | `ask: romaji` |
| 4 | Saisie en romaji, dans le désordre (variantes acceptées) | `saisie` | `accept` |
| 6 | Tracé libre, sans modèle (ordre et sens vérifiés) | `trace` (mode libre) | items de la ligne |
| 7 | Révision cumulative : ~70 % nouvelle ligne, ~30 % lignes précédentes, **pondérée par les erreurs** | `qcm` + `saisie` | `review: weighted` |
| 8 | Lecture de mots (nouvelle ligne + anciennes) | `lecture` | `mots.yaml` |
| 9 | Mise en situation (fil rouge : voyage au Japon) | `lecture` + `qcm` écrits à la main | — |
| 10 | **Test de maîtrise** : 20 questions mélangées, **≥ 90 %** pour débloquer la ligne suivante ; sinon, entraînement ciblé sur les caractères ratés | `test` (QCM + saisie + écoute) | — |

Chaque étape réussie est **enregistrée** : on peut faire l'exercice en
plusieurs fois et reprendre là où on s'est arrêté.

Toutes les 4 ou 5 lignes, un `[Exercice récapitulatif]` : toutes les lignes
vues, **défi chronométré** (`defi`, record personnel), **jeu de paires**
(`association`), mise en situation plus longue.

### 9.3 Mémorisation à long terme

- **Maîtrise par caractère** (Leitner 6 boîtes, déjà en place localement).
- **Révision du jour** (5–10 min) : les caractères dont l'échéance est
  passée, toutes lignes confondues, en priorité ceux qu'on rate le plus.
- **Tableau-poster** des kanas, consultable à tout moment : case colorée
  (non vu / en cours / maîtrisé) ; un clic montre le tracé animé et joue le son.
- **Tableau à remplir** : le tableau vide, retrouver chaque caractère de
  mémoire, par ligne ou en entier.
- Romaji masquable (déjà en place).

### 9.4 Données à ajouter

| Donnée | Source | Licence |
|---|---|---|
| Tracés (ordre, sens des traits) | **KanjiVG** : un SVG par kana, converti au build en JSON léger | CC BY-SA 3.0 (attribution, partage dans les mêmes conditions) |
| Sons | à décider (question n°1) | selon la source |
| Katakana, dakuten, yōon, petits caractères | à saisir dans `kana.yaml` | — |
| Mots par ligne, mises en situation | à écrire, vérifiés par les tests | — |

## 9 bis. Parcours JavaScript (programmation)

Pour un apprenant sans bases JavaScript, avant TypeScript. Fil rouge : TaskFlow.

| N° | Leçon | État |
|---|---|---|
| 1–3 | Variables et types, conditions, boucles | ✅ |
| 4–6 | Fonctions, tableaux, objets | ✅ |
| 7 | Récapitulatif : TaskFlow 1.0 | ✅ |
| 8–12 | Classes, erreurs, texte et regex, Map/Set et syntaxe moderne, closures et this | ✅ |
| 13–14 | Asynchrone : promesses, async/await et fetch | ✅ |
| 15 | Récapitulatif : TaskFlow 2.0 | ✅ |
| 16 | Modules (import / export) — exercices multi-fichiers (`mode: module`) | ✅ |
| 17–19 | DOM, événements et formulaires, stockage navigateur — vraie page dans l'aperçu (`mode: dom`) | ✅ |
| 20 | Projet final : TaskFlow, application web complète | ✅ |

## 9 ter. Parcours SQL (programmation)

Objectif : le niveau attendu au BTS SIO option SLAM. Fil rouge : TechNova
(boutique en ligne), plus une médiathèque (leçon 9) et VéloCité (leçons 10 et 19).

| N° | Leçon | Exercice |
|---|---|---|
| 1–4 | Bases de données et SELECT, WHERE, tri/calculs/fonctions, agrégats GROUP BY/HAVING | code |
| 5–8 | Jointures internes, externes, sous-requêtes, opérations ensemblistes et division | code |
| 9 | Récapitulatif requêtes (base médiathèque) | code |
| 10 | Modélisation MCD → MLD, formes normales, UML | QCM + saisie |
| 11–13 | CREATE/ALTER/DROP, INSERT/UPDATE/DELETE, vues et index | code |
| 14–15 | Transactions, déclencheurs | code |
| 16–18 | Procédures stockées (MySQL), droits et RGPD, PDO et injections SQL | QCM + saisie |
| 19 | Sujet type BTS (VéloCité) + fiche mémo | code |

Runner `sql` (`front/src/runners/sql/`) : base de l'exercice (`data/<nom>.sql`
du parcours via `database:`, puis `setup.sql`), code découpé par repères
`-- Q1`, `-- Q2`… ; `tests.sql` compare les résultats à ceux de la solution
(`-- @result Q1 [ordered] [names]`) ou exécute des requêtes de vérification
isolées dans un SAVEPOINT. Syntaxe MySQL courante traduite (AUTO_INCREMENT,
ENGINE, START TRANSACTION, DELIMITER, YEAR/MONTH/DATEDIFF/LEFT…).
CSP : `'wasm-unsafe-eval'` ajouté pour WebAssembly.

## 10. Feuille de route

| Étape | Contenu | État |
|---|---|---|
| 1 | Plan v2 (ce document) | ✅ validé |
| 2 | MVP : catégories sur l'accueil, réorganisation du contenu, moteurs `qcm` / `saisie` / `lecture`, police japonaise, données kana, leçons kana 1–2 | ✅ |
| 3 | Comptes + MySQL + synchronisation de la progression | |
| 4 | Révision espacée, flashcards, tableau de bord par catégorie, tableau des kanas coloré, badges | |
| 5 | Moteurs avancés : tracé, écoute, association, défi, saisie en kana | |
| 6 | Contenu par lots (JS 4–10, TS 2–21, kana 1–17), en alternant si demandé | |
| 7 | Admin, sécurité, RGPD, crédits | |
| 8 | `publish.sh` + retour arrière + sauvegardes cron | |
| 9 | Guides : nouveau langage (Python/Pyodide), nouveau module (kanji) | |
