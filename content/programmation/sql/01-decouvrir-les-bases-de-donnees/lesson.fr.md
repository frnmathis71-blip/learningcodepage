---
number: 1
title: "Découvrir les bases de données"
chapter: "Interroger une base"
description: "Base de données, SGBD, tables, clés primaires et étrangères, schéma relationnel, et vos premières requêtes SELECT."
concepts: [sql.sgbd, sql.table, sql.cle-primaire, sql.cle-etrangere, sql.select]
estimatedMinutes: 35
---

## Pourquoi une base de données ?

Une application (site marchand, logiciel de gestion, application mobile…) doit
**mémoriser** des informations : des clients, des commandes, des produits. On
pourrait les ranger dans des fichiers ou un tableur, mais on se heurte vite à
des problèmes :

- **Doublons et incohérences** : l'adresse d'un client recopiée dans chaque
  commande… et modifiée à un seul endroit.
- **Accès simultanés** : deux vendeurs qui modifient le même fichier en même
  temps.
- **Sécurité** : impossible de dire « le stagiaire peut lire les produits mais
  pas les salaires ».
- **Volume** : retrouver une commande parmi des millions de lignes doit rester
  instantané.

Une **base de données** range les informations de façon organisée, et un
**SGBD** (Système de Gestion de Bases de Données) est le logiciel qui la gère :
il stocke, vérifie, protège et retrouve les données. Les plus connus sont
**MySQL** / **MariaDB** (très utilisés avec PHP, et au BTS), PostgreSQL,
SQL Server, Oracle et **SQLite** (une base dans un simple fichier, présente
dans tous les téléphones… et dans ce site).

Pour parler à un SGBD, on utilise un langage normalisé : **SQL** (*Structured
Query Language*). On écrit **ce que l'on veut obtenir**, et le SGBD trouve
lui-même **comment** l'obtenir.

## Le modèle relationnel : des tables

Dans une base **relationnelle**, les données sont rangées dans des **tables**
(on dit aussi *relations*). Voici un extrait de la table `produit` de TechNova,
la boutique en ligne qui servira de fil rouge à ce parcours :

| id | nom | prix | stock | id_categorie |
|---:|---|---:|---:|---:|
| 1 | Portable Nova 14 | 899.00 | 12 | 1 |
| 4 | Écran 24 pouces Full HD | 139.90 | 25 | 2 |
| 7 | Souris sans fil | 24.90 | 120 | 3 |

| Terme | Signification | Synonymes |
|---|---|---|
| **Table** | Ensemble de données sur un même sujet | relation |
| **Colonne** | Une information précise (le prix) | attribut, champ |
| **Ligne** | Un élément (un produit) | enregistrement, tuple, occurrence |
| **Type** (domaine) | Ce qu'une colonne peut contenir : nombre, texte, date… | — |
| **NULL** | Absence de valeur (inconnue ou sans objet) | — |

### La clé primaire

Chaque ligne doit pouvoir être **identifiée sans ambiguïté**. C'est le rôle de
la **clé primaire** (*primary key*) : une colonne (ou un groupe de colonnes)
dont la valeur est **unique** et **jamais vide**. Ici, `id` : deux produits
peuvent avoir le même nom ou le même prix, jamais le même `id`.

### La clé étrangère

La colonne `id_categorie` contient l'`id` d'une ligne de la table `categorie`.
C'est une **clé étrangère** (*foreign key*) : elle **fait référence** à la clé
primaire d'une autre table, et crée le **lien** entre les deux.

| id | libelle |
|---:|---|
| 1 | Ordinateurs |
| 2 | Écrans |
| 3 | Périphériques |

Le produit n°7 a `id_categorie = 3` : c'est un **périphérique**. On n'écrit
pas « Périphériques » dans chaque produit : on écrit l'information **une seule
fois**, et on fait référence à elle. Le SGBD vérifie que la catégorie 3
existe vraiment : c'est l'**intégrité référentielle**.

> [!NOTE]
> Clé primaire = **qui je suis** (unique, obligatoire).
> Clé étrangère = **à qui je suis relié** (doit exister dans l'autre table).

## Lire un schéma relationnel

Au BTS, la structure d'une base est donnée sous forme de **schéma relationnel**
(on dit aussi **MLD**, modèle logique des données) : une ligne par table, la
clé primaire **soulignée**, les clés étrangères précédées d'un **#**.

<div class="mld">

categorie (<u>id</u>, libelle)<br>
produit (<u>id</u>, nom, prix, stock, #id_categorie)<br>
client (<u>id</u>, nom, prenom, email, ville, code_postal, date_inscription)<br>
commande (<u>id</u>, date_commande, statut, #id_client)<br>
ligne_commande (<u>#id_commande, #id_produit</u>, quantite, prix_unitaire)<br>
service (<u>id</u>, nom)<br>
employe (<u>id</u>, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

</div>

On lit aussi les **contraintes** qui l'accompagnent :

- `produit.id_categorie` fait référence à `categorie.id` ;
- `commande.id_client` fait référence à `client.id` ;
- `ligne_commande` a une clé primaire **composée** de deux colonnes : une
  commande contient plusieurs produits, et un produit apparaît dans plusieurs
  commandes, mais le couple (commande, produit) est unique ;
- `employe.id_responsable` fait référence à `employe.id` : le responsable
  d'un employé est… un autre employé.

> [!BTS]
> Savoir **lire** un schéma relationnel est la première compétence évaluée :
> avant d'écrire une requête, repérez les tables utiles et les clés qui les
> relient. Gardez le schéma sous les yeux pendant tout le parcours.

## Les familles d'instructions SQL

| Famille | Rôle | Instructions |
|---|---|---|
| **LDD** — langage de définition des données | Créer la structure | `CREATE`, `ALTER`, `DROP` |
| **LMD** — langage de manipulation des données | Lire et modifier les données | `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| **LCD** — langage de contrôle des données | Gérer les droits | `GRANT`, `REVOKE` |
| **LCT** — contrôle des transactions | Valider ou annuler | `COMMIT`, `ROLLBACK` |

On commence par la plus utilisée : **`SELECT`**, qui interroge la base.

## Votre première requête : SELECT … FROM

```sql
-- Toutes les colonnes de toutes les lignes de la table categorie
SELECT * FROM categorie;
```

- `SELECT` : **quelles colonnes** afficher. `*` signifie « toutes ».
- `FROM` : **dans quelle table**.
- Le `;` termine l'instruction.

Le résultat d'un `SELECT` est lui-même… une table (6 lignes ici).

### Choisir ses colonnes : la projection

On cite les colonnes voulues, séparées par des virgules, **dans l'ordre où on
veut les voir** :

```sql
SELECT nom, prix FROM produit;
SELECT prenom, nom, ville FROM client;
```

> [!ASTUCE]
> Préférez toujours la liste des colonnes à `SELECT *` dans une application :
> la requête est plus claire, plus rapide, et ne casse pas si l'on ajoute une
> colonne à la table. `SELECT *` reste pratique pour **explorer** une table.

## Règles d'écriture

```sql
/* Un commentaire
   sur plusieurs lignes */
SELECT nom,          -- un commentaire jusqu'à la fin de la ligne
       prix
FROM   produit;
```

- Les **mots-clés** ne sont pas sensibles à la casse (`select` = `SELECT`), mais
  la convention est de les écrire en **MAJUSCULES** et les noms de tables et de
  colonnes en minuscules.
- Les retours à la ligne et les espaces sont libres : présentez une clause par
  ligne dès que la requête grandit.
- Les **textes** s'écrivent entre **apostrophes** : `'Lyon'`. Une apostrophe
  dans un texte se double : `'Station d''accueil'`.
- Les **nombres** s'écrivent sans guillemets, avec un **point** décimal :
  `24.90`. Les **dates** au format `'AAAA-MM-JJ'` : `'2026-03-10'`.

> [!PIEGE]
> L'oubli de la **virgule** entre deux colonnes ne provoque pas toujours une
> erreur : `SELECT nom prix FROM produit` affiche la colonne `nom`… renommée
> « prix » ! Relisez vos virgules.

## Comment fonctionnent les exercices SQL de ce site

- La base de l'exercice (ici TechNova) est **recréée à chaque exécution** :
  vous ne pouvez rien casser, testez sans crainte.
- Écrivez chaque requête sous son repère **`-- Q1`**, **`-- Q2`**… Pour chaque
  question, c'est la **dernière requête** de la section qui compte.
- **Exécuter** (Ctrl + Entrée) affiche le résultat de chaque requête.
  **Vérifier** compare vos résultats à ceux attendus, question par question :
  toute requête qui donne **le bon résultat** est acceptée.
- Le moteur du site est **SQLite** ; le cours utilise la syntaxe **MySQL**, celle
  du BTS. Elles sont identiques à 95 % ; les différences sont signalées dans
  des encadrés comme celui-ci :

> [!MYSQL]
> Dans MySQL, on choisit d'abord la base à utiliser : `USE technova;`. Sur ce
> site, la base de l'exercice est déjà ouverte : inutile (et impossible)
> d'écrire `USE`.

> [!RESUME]
> - Un **SGBD** (MySQL, SQLite…) gère une base de données ; on lui parle en **SQL**.
> - Une **table** = des **colonnes** (attributs) et des **lignes** (enregistrements).
> - **Clé primaire** : identifie chaque ligne (unique, non vide).
>   **Clé étrangère** : référence la clé primaire d'une autre table.
> - Schéma relationnel : clé primaire soulignée, clé étrangère précédée de `#`.
> - `SELECT colonnes FROM table;` — `*` pour toutes les colonnes.
