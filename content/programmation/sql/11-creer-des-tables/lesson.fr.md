---
number: 11
title: "Créer et modifier des tables (LDD)"
chapter: "Concevoir une base"
description: "CREATE TABLE, types de données MySQL, contraintes (PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, DEFAULT, CHECK), ON DELETE, ALTER TABLE et DROP TABLE."
concepts: [sql.create-table, sql.types, sql.contraintes, sql.foreign-key, sql.alter-table, sql.drop-table]
requires: [10-modeliser-mcd-mld]
estimatedMinutes: 55
---

## Du schéma relationnel au script SQL

Le **langage de définition des données** (LDD) crée la structure de la base.
Chaque ligne du schéma relationnel devient une instruction `CREATE TABLE` :

<div class="mld">

categorie (<u>id</u>, libelle)<br>
produit (<u>id</u>, nom, prix, stock, #id_categorie)

</div>

```sql
CREATE TABLE categorie (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  libelle VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE produit (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nom          VARCHAR(80)  NOT NULL,
  prix         DECIMAL(8,2) NOT NULL CHECK (prix >= 0),
  stock        INT          NOT NULL DEFAULT 0,
  id_categorie INT,
  FOREIGN KEY (id_categorie) REFERENCES categorie(id)
);
```

Chaque colonne a un **nom**, un **type** et des **contraintes** facultatives ;
les définitions sont séparées par des virgules (pas après la dernière !).

## Les types de données (MySQL)

| Type | Contient | Exemple |
|---|---|---|
| `INT` | entier | quantité, identifiant |
| `DECIMAL(p, s)` | nombre décimal **exact** : p chiffres dont s après la virgule | `DECIMAL(8,2)` : jusqu'à 999 999,99 — pour les **montants** |
| `FLOAT`, `DOUBLE` | décimal **approché** | mesures scientifiques (jamais pour l'argent) |
| `VARCHAR(n)` | texte de **longueur variable**, n caractères au plus | nom, e-mail |
| `CHAR(n)` | texte de longueur **fixe** | code postal `CHAR(5)`, SIRET `CHAR(14)` |
| `TEXT` | texte long | description, commentaire |
| `DATE`, `DATETIME` | date ; date et heure | `'2026-03-10'`, `'2026-03-10 14:30:00'` |
| `BOOLEAN` | vrai / faux (stocké comme 0 / 1) | `actif` |
| `ENUM('a','b')` | une valeur parmi une liste (propre à MySQL) | `ENUM('en attente','livrée')` |

> [!ASTUCE]
> Un code postal ou un numéro de téléphone **n'est pas un nombre** : on ne
> calcule pas avec, et `06000` perdrait son zéro. Utilisez `CHAR` ou `VARCHAR`.

> [!MYSQL]
> SQLite est très souple avec les types : il accepte `VARCHAR(50)` mais ne
> vérifie **pas** la longueur, et n'a pas d'`ENUM` (utilisez
> `CHECK (statut IN (…))`, qui marche partout). MySQL, lui, refuse (en mode
> strict) un texte trop long ou une date invalide.

## Les contraintes

Une **contrainte** est une règle que le SGBD vérifie à **chaque** insertion ou
modification : une donnée qui ne la respecte pas est **refusée**. C'est la
dernière ligne de défense, même si l'application PHP a oublié un contrôle.

| Contrainte | Garantit que… |
|---|---|
| `PRIMARY KEY` | la valeur est unique et non NULL (identifiant) |
| `NOT NULL` | la colonne est toujours renseignée |
| `UNIQUE` | deux lignes n'ont jamais la même valeur (NULL autorisé) |
| `DEFAULT valeur` | la valeur utilisée si on n'en donne pas |
| `CHECK (condition)` | la condition est vraie |
| `FOREIGN KEY … REFERENCES` | la valeur existe dans l'autre table |

### Clé primaire et AUTO_INCREMENT

`AUTO_INCREMENT` laisse MySQL numéroter les lignes (1, 2, 3…) : on n'indique
pas l'`id` lors de l'insertion. Une clé primaire **composée** s'écrit en fin
de table :

```sql
CREATE TABLE ligne_commande (
  id_commande   INT NOT NULL,
  id_produit    INT NOT NULL,
  quantite      INT NOT NULL CHECK (quantite > 0),
  prix_unitaire DECIMAL(8,2) NOT NULL,
  PRIMARY KEY (id_commande, id_produit),
  FOREIGN KEY (id_commande) REFERENCES commande(id),
  FOREIGN KEY (id_produit)  REFERENCES produit(id)
);
```

> [!MYSQL]
> Dans SQLite, l'équivalent d'`AUTO_INCREMENT` est
> `id INTEGER PRIMARY KEY`. Ce site traduit automatiquement la forme MySQL
> `id INT AUTO_INCREMENT PRIMARY KEY` (écrite sur une seule ligne) : écrivez
> comme dans MySQL.

### Nommer ses contraintes

On peut donner un nom à une contrainte : les messages d'erreur sont plus
clairs, et on peut la supprimer ensuite par son nom.

```sql
CREATE TABLE commande (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  date_commande DATE NOT NULL,
  statut        VARCHAR(20) NOT NULL DEFAULT 'en attente',
  id_client     INT NOT NULL,
  CONSTRAINT chk_statut  CHECK (statut IN ('en attente', 'expédiée', 'livrée', 'annulée')),
  CONSTRAINT fk_cde_cli  FOREIGN KEY (id_client) REFERENCES client(id)
);
```

### Clés étrangères : que faire à la suppression ?

Que se passe-t-il si l'on supprime une catégorie à laquelle des produits font
référence ? On le précise avec `ON DELETE` (et `ON UPDATE`) :

| Option | Effet quand la ligne référencée est supprimée |
|---|---|
| `RESTRICT` / `NO ACTION` (défaut) | la suppression est **refusée** |
| `CASCADE` | les lignes qui y font référence sont **supprimées aussi** |
| `SET NULL` | la clé étrangère est mise à **NULL** |

```sql
FOREIGN KEY (id_commande) REFERENCES commande(id) ON DELETE CASCADE
-- supprimer une commande supprime ses lignes de commande
```

> [!PIEGE]
> `CASCADE` est pratique mais dangereux : supprimer un client pourrait effacer
> tout son historique de commandes. Réservez-le aux données qui n'ont **aucun
> sens seules** (les lignes d'une commande), et préférez le refus par défaut
> ailleurs.

### L'ordre de création

Une table doit exister **avant** qu'une clé étrangère y fasse référence : on
crée d'abord `categorie`, puis `produit`. Pour supprimer, c'est l'inverse.

> [!MYSQL]
> Dans MySQL, les clés étrangères ne sont vérifiées qu'avec le moteur
> **InnoDB** (le moteur par défaut) : `CREATE TABLE … ( … ) ENGINE=InnoDB;`.
> Les `CHECK` ne sont réellement vérifiés que depuis MySQL 8.0.16. Dans SQLite,
> il faut activer les clés étrangères (`PRAGMA foreign_keys = ON`) : ce site
> le fait pour vous.

## Modifier une table : ALTER TABLE

```sql
ALTER TABLE client ADD telephone VARCHAR(15);           -- ajouter une colonne
ALTER TABLE client DROP COLUMN telephone;               -- supprimer une colonne
ALTER TABLE client RENAME COLUMN ville TO commune;      -- renommer une colonne
ALTER TABLE client RENAME TO acheteur;                  -- renommer la table

-- MySQL uniquement :
ALTER TABLE client MODIFY email VARCHAR(150) NOT NULL;  -- changer le type
ALTER TABLE produit ADD CONSTRAINT fk_prod_cat
  FOREIGN KEY (id_categorie) REFERENCES categorie(id);  -- ajouter une contrainte
ALTER TABLE produit DROP FOREIGN KEY fk_prod_cat;       -- la supprimer
```

Une colonne ajoutée à une table qui contient déjà des lignes prend la valeur
`NULL`… ou sa valeur par défaut :
`ALTER TABLE produit ADD actif BOOLEAN NOT NULL DEFAULT TRUE;`

> [!MYSQL]
> SQLite ne permet ni `MODIFY` ni `ADD CONSTRAINT` : il faut recréer la
> table. Sur ce site, déclarez donc vos contraintes dès le `CREATE TABLE`.

## Supprimer une table : DROP TABLE

```sql
DROP TABLE ancien_catalogue;            -- supprime la table ET ses données
DROP TABLE IF EXISTS ancien_catalogue;  -- sans erreur si elle n'existe pas
```

De même, `CREATE TABLE IF NOT EXISTS` ne crée la table que si elle n'existe
pas encore (pratique dans un script d'installation).

> [!BTS]
> On vous demandera d'écrire le `CREATE TABLE` d'une table du schéma, avec
> **toutes** ses contraintes : clé primaire, clés étrangères, colonnes
> obligatoires, et les règles de gestion traduites en `CHECK` ou `UNIQUE`
> (« la quantité est strictement positive », « deux fournisseurs ne peuvent
> pas avoir le même SIRET »). Relisez chaque règle de l'énoncé et demandez-vous
> quelle contrainte la garantit.

> [!RESUME]
> - `CREATE TABLE t (col TYPE contraintes, …, PRIMARY KEY (…), FOREIGN KEY (…)
>   REFERENCES autre(id));`
> - Types : `INT`, `DECIMAL(p,s)` pour l'argent, `VARCHAR(n)`, `CHAR(n)`,
>   `DATE`, `BOOLEAN`.
> - Contraintes : `NOT NULL`, `UNIQUE`, `DEFAULT`, `CHECK`, clés ;
>   `ON DELETE CASCADE / SET NULL`.
> - `ALTER TABLE … ADD / DROP COLUMN / RENAME` ; `DROP TABLE [IF EXISTS]`.
