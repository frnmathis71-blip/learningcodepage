# Guide : installer, tester en local et mettre en ligne chez OVH

Ce guide suppose **Windows** (les différences macOS/Linux sont signalées).
Toutes les commandes se tapent dans **Git Bash** (installé avec Git), jamais
dans l'invite de commandes `cmd`.

---

## 1. Installer les outils sur votre ordinateur (une seule fois)

| Outil | Pourquoi | Où |
|---|---|---|
| **Git pour Windows** | Git + **Git Bash** (terminal Linux avec `ssh`, `tar`, `curl`) | git-scm.com → Download for Windows (options par défaut) |
| **Node.js LTS** (v22 ou plus récent) | Vite, compilation du front, tests | nodejs.org → version « LTS » |
| **VS Code** | Éditeur de code | code.visualstudio.com |

> macOS : installez Node.js LTS depuis nodejs.org ; Git, `ssh`, `tar` et `curl`
> sont déjà présents (Terminal). Linux : paquets `git`, `nodejs`, `npm`.

Vérification dans Git Bash :

```bash
git --version
```

```bash
node -v
```

```bash
npm -v
```

PHP et Composer ne sont **pas** nécessaires sur votre ordinateur pour l'étape 2.

---

## 2. Récupérer le projet et le lancer en local

```bash
git clone https://github.com/frnmathis71-blip/learningcodepage.git
```

```bash
cd learningcodepage
```

```bash
git checkout claude/zealous-edison-4q7201
```

```bash
cd front && npm install
```

### Lancer le serveur de développement

```bash
npm run dev
```

Ouvrez http://localhost:5173. Le site se recharge tout seul quand vous modifiez
un fichier (code **ou** contenu dans `/content`). `Ctrl + C` pour arrêter.

### Lancer les tests

```bash
npm test
```

Ils vérifient le moteur d'exécution **et tout le contenu** : chaque solution
doit passer ses tests, chaque code de départ doit échouer.

### Tester le build de production en local

```bash
npm run build && npm run preview
```

Ouvrez http://localhost:4173. (Le `.htaccess` n'est pas lu en local : les
en-têtes de sécurité ne seront testés qu'en ligne.)

### Ce qu'il faut vérifier en local

1. Accueil → **Commencer** → **Cours N°1** : le cours s'affiche, avec la coloration du code.
2. **Passer à l'exercice** : l'éditeur souligne 3 erreurs en rouge (survol = message en français).
3. **Vérifier** : ❌ et la liste des 3 erreurs. Après 3 tentatives, **Voir la solution** se débloque.
4. Corrigez les erreurs → **Vérifier** : ✅ et 4 tests verts. **Exécuter** : la console affiche les 3 lignes.
5. Rechargez la page (F5) : votre code et le badge « Terminé » sont conservés.
6. **Bac à sable** : tapez `while (true) {}` puis **Exécuter** → après 5 s, « Délai dépassé », et la page reste utilisable.
7. Bouton 🌙/☀️ : thème sombre/clair. Réduisez la fenêtre : la mise en page s'adapte.

---

## 3. Préparer l'accès SSH à OVH (une seule fois)

### 3.1 Récupérer les informations de connexion

Espace client OVH → **Web Cloud** → **Hébergements** → votre hébergement →
onglet **FTP - SSH**. Notez :

- le **serveur SSH** : `ssh.clusterXXX.hosting.ovh.net` ;
- le **login** (identique au login FTP) ;
- vérifiez que la colonne **SSH** indique « Activé » pour ce login.

Le mot de passe est celui du FTP (modifiable sur cette même page). Il ne
servira qu'une fois, pour installer la clé.

### 3.2 Créer une clé SSH (au lieu d'un mot de passe)

Une clé SSH est une paire de fichiers : une **clé privée** qui ne quitte jamais
votre ordinateur, et une **clé publique** que l'on dépose sur le serveur.
C'est plus sûr qu'un mot de passe (impossible à deviner) et plus pratique (le
script de déploiement n'a rien à taper).

```bash
ssh-keygen -t ed25519 -C "learningcode-deploiement"
```

Appuyez sur Entrée pour l'emplacement par défaut (`~/.ssh/id_ed25519`).
Choisissez une **phrase de passe** (recommandé) : elle protège la clé si votre
ordinateur est volé.

### 3.3 Déposer la clé publique sur le serveur

Remplacez `LOGIN` et `clusterXXX` par vos valeurs (le mot de passe FTP est demandé une dernière fois) :

```bash
cat ~/.ssh/id_ed25519.pub | ssh LOGIN@ssh.clusterXXX.hosting.ovh.net "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

### 3.4 Créer un alias SSH

Ouvrez (ou créez) le fichier `~/.ssh/config` :

```bash
code ~/.ssh/config
```

Ajoutez :

```text
Host ovh-learningcode
  HostName ssh.clusterXXX.hosting.ovh.net
  User LOGIN
  IdentityFile ~/.ssh/id_ed25519
```

Désormais, `ssh ovh-learningcode` suffit, sans mot de passe :

```bash
ssh ovh-learningcode
```

### 3.5 Premières vérifications sur le serveur

Une fois connecté, tapez ces commandes et **notez les résultats** (je m'en
servirai pour l'étape 3) :

```bash
pwd
```

```bash
php -v
```

```bash
cat ~/.ovhconfig
```

```bash
mysqldump --version; git --version; which rsync
```

Puis `exit` pour vous déconnecter.

> **Composer sur le serveur ?** Oui, c'est possible en SSH (`php composer.phar`
> après l'avoir téléchargé dans votre home). Mais à partir de l'étape 3, le
> script construira le dossier `vendor/` sur votre ordinateur et l'enverra :
> mêmes versions que celles testées, et aucune dépendance à la version de PHP
> du terminal SSH, qui peut différer de celle du site.

---

## 4. Premier déploiement

### 4.1 Configurer le script

À la racine du projet :

```bash
cp deploy/deploy.env.example deploy/deploy.env
```

Vérifiez les valeurs dans `deploy/deploy.env` (ce fichier n'est jamais envoyé
sur GitHub) : `DEPLOY_SSH="ovh-learningcode"`, `DEPLOY_PATH="learningcode"`,
`SITE_URL="https://learningcode.codenyr.fr"`.

### 4.2 Lancer le déploiement

```bash
./deploy/deploy.sh
```

Le script : teste → construit → envoie dans `~/learningcode/releases/<date>/`
→ fait pointer `~/learningcode/current` vers cette version → supprime les
anciennes versions (il en garde 5) → vérifie que le site répond.

**Au tout premier déploiement**, la vérification finale échoue (⚠️) : c'est
normal, le sous-domaine n'est pas encore configuré. On le fait maintenant.

> Pourquoi déployer **avant** de configurer le sous-domaine ? Si OVH crée
> lui-même le dossier `learningcode/current/public`, `current` serait un vrai
> dossier et non un lien symbolique, et le script ne pourrait pas le remplacer.
> Si cela arrive quand même : `ssh ovh-learningcode "rm -rf ~/learningcode/current"`,
> puis relancez `./deploy/deploy.sh`.

---

## 5. Lier le sous-domaine `learningcode.codenyr.fr`

Espace client → **Hébergements** → votre hébergement → onglet **Multisite** →
**Ajouter un domaine ou un sous-domaine** :

1. Choisissez `codenyr.fr` (domaine de votre compte) et saisissez le
   sous-domaine `learningcode`. Décochez « Ajouter aussi le sous-domaine www ».
2. **Dossier racine** : `learningcode/current/public`
3. Cochez **SSL** (certificat HTTPS).
4. Laissez OVH **configurer la zone DNS** automatiquement.
5. Validez. La propagation DNS prend de quelques minutes à quelques heures.

## 6. Activer le certificat SSL gratuit (Let's Encrypt)

Onglet **Informations générales** de l'hébergement → **Certificat SSL** :

- s'il n'y a pas encore de certificat : **Commander un certificat SSL** →
  **Let's Encrypt** (gratuit, inclus, renouvelé automatiquement) ;
- s'il en existe déjà un (pour `codenyr.fr`) : **Régénérer le certificat SSL**,
  pour y ajouter le nouveau sous-domaine coché « SSL » dans le Multisite.

Comptez jusqu'à quelques heures. La redirection HTTP → HTTPS est assurée par
notre `.htaccess`.

## 7. Version de PHP

Vous avez choisi PHP 8.4 dans l'espace client. Le fichier `~/.ovhconfig`
(à la racine de votre hébergement) contient ce réglage, par exemple :

```ini
app.engine=php
app.engine.version=8.4
http.firewall=none
environment=production
container.image=stable64
```

Un modèle commenté est dans `deploy/ovh/.ovhconfig`. Ne le modifiez que si
`/api/health` n'affiche pas 8.4 : il s'applique à **tous** les sites de
l'hébergement.

---

## 8. Tester en ligne

Relancez la vérification (ou un déploiement complet) :

```bash
./deploy/deploy.sh
```

Puis dans le navigateur :

1. https://learningcode.codenyr.fr → l'accueil s'affiche, avec le cadenas HTTPS.
2. http://learningcode.codenyr.fr (sans *s*) → redirigé vers https.
3. https://learningcode.codenyr.fr/api/health → `{"status":"ok","php":"8.4.x",…}`.
4. Refaites le parcours de la section 2 (cours → exercice → bac à sable).
5. Ouvrez une leçon puis **F5** : la page se recharge (réécriture d'URL OK).
6. Outils de développement (F12) → **Console** : aucune erreur rouge
   (en particulier aucune erreur « Content Security Policy »).
7. Vérifier les en-têtes de sécurité :

```bash
curl -sI https://learningcode.codenyr.fr | grep -i "content-security\|strict-transport\|x-frame"
```

8. Vérifier qu'un fichier caché est bien bloqué (doit répondre 403) :

```bash
curl -sI https://learningcode.codenyr.fr/.htaccess | head -n 1
```

**Si la page affiche une erreur 403 ou 404 alors que le déploiement a réussi**,
l'hébergement ne suit peut-être pas le lien symbolique `current`. Dites-le-moi :
le plan B (dossier racine fixe + copie de la version précédente pour le retour
arrière) est prêt.

---

## 9. Revenir à la version précédente

```bash
./deploy/rollback.sh
```

Ou vers une version précise (la liste s'affiche avec `ssh ovh-learningcode "ls ~/learningcode/releases"`) :

```bash
./deploy/rollback.sh 20261127-153000
```

## 10. Secours sans SSH (FTP)

Si SSH est indisponible : lancez `./deploy/deploy.sh` jusqu'à l'étape 2 (ou
`cd front && npm run build`), puis avec FileZilla envoyez le **contenu** de
`deploy/.build/public/` dans un dossier `learningcode/ftp/public/`, et faites
temporairement pointer le Multisite vers ce dossier. (Un client FTP ne sait pas
créer de lien symbolique.)
