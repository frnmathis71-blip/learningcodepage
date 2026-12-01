---
number: 13
title: "Vues et index"
chapter: "Concevoir une base"
description: "Les vues (requêtes enregistrées : simplifier, sécuriser) et les index (accélérer les recherches) : créer, utiliser, choisir."
concepts: [sql.vue, sql.index, sql.explain]
requires: [12-inserer-modifier-supprimer]
estimatedMinutes: 40
---

## Les vues : des requêtes enregistrées

Une **vue** est une requête `SELECT` à laquelle on donne un **nom**. On
l'interroge ensuite **comme une table** :

```sql
CREATE VIEW v_catalogue AS
SELECT p.nom, p.prix, p.stock, c.libelle AS categorie
FROM   produit p
JOIN   categorie c ON c.id = p.id_categorie
WHERE  p.stock > 0;

SELECT nom, prix FROM v_catalogue WHERE categorie = 'Stockage' ORDER BY prix;
```

Une vue **ne stocke pas de données** : à chaque utilisation, le SGBD exécute
la requête enregistrée. Elle est donc **toujours à jour** : si un stock change
dans `produit`, la vue le montre immédiatement. (On l'appelle parfois « table
virtuelle ».)

### À quoi servent les vues ?

1. **Simplifier** : une requête compliquée (jointures, regroupements) est
   écrite une fois ; les développeurs et les outils de reporting utilisent
   ensuite une « table » simple.
2. **Sécuriser** : on donne à un utilisateur le droit de lire la **vue**, pas
   la table. Une vue de l'annuaire des employés **sans la colonne salaire**
   permet de partager les noms et postes sans exposer les rémunérations
   (droits : leçon 17).
3. **Isoler l'application de la structure** : si l'on réorganise les tables,
   il suffit de réécrire la vue ; les programmes qui l'utilisent ne changent
   pas.

```sql
-- Chiffre d'affaires par client (hors commandes annulées)
CREATE VIEW v_ca_client AS
SELECT   cl.id AS id_client, cl.nom, cl.prenom,
         SUM(lc.quantite * lc.prix_unitaire) AS chiffre_affaires
FROM     client cl
JOIN     commande c        ON c.id_client    = cl.id
JOIN     ligne_commande lc ON lc.id_commande = c.id
WHERE    c.statut <> 'annulée'
GROUP BY cl.id, cl.nom, cl.prenom;

-- Les meilleurs clients : la requête devient triviale
SELECT nom, chiffre_affaires FROM v_ca_client WHERE chiffre_affaires > 1000;
```

### Modifier et supprimer une vue

```sql
DROP VIEW v_catalogue;                -- supprime la vue (pas les données !)
CREATE OR REPLACE VIEW v_catalogue AS SELECT …;   -- MySQL : remplace la définition
```

> [!MYSQL]
> SQLite ne connaît pas `CREATE OR REPLACE VIEW` : on écrit
> `DROP VIEW IF EXISTS v_catalogue;` puis `CREATE VIEW …`. Dans MySQL, une vue
> simple (une seule table, sans agrégat ni `DISTINCT`) est même **modifiable** :
> un `UPDATE` sur la vue modifie la table. `WITH CHECK OPTION` empêche alors
> d'y écrire des lignes que la vue ne montrerait pas.

> [!ASTUCE]
> Préfixez les noms des vues (`v_`, ou `vue_`) : on voit tout de suite, dans une
> requête, qu'on lit une vue et pas une table.

## Les index : accélérer les recherches

Pour trouver les clients nommés « Martin », sans aide, le SGBD doit **lire
toute la table**, ligne par ligne. Sur des millions de lignes, c'est lent.

Un **index** est une structure annexe, **triée**, qui associe chaque valeur
d'une colonne aux lignes qui la contiennent — comme l'index à la fin d'un
livre : on cherche le mot, on obtient directement les pages. Les SGBD
utilisent un **arbre B** (*B-tree*) : retrouver une valeur parmi un million ne
demande qu'une vingtaine de comparaisons.

```sql
CREATE INDEX idx_client_nom ON client (nom);

-- Désormais, cette requête utilise l'index au lieu de parcourir la table :
SELECT * FROM client WHERE nom = 'Martin';
```

L'index est utilisé **automatiquement** par le SGBD quand il est utile : on
ne le cite jamais dans les requêtes.

### Index unique et index composé

```sql
-- Un index UNIQUE accélère ET interdit les doublons
CREATE UNIQUE INDEX idx_produit_nom ON produit (nom);

-- Index composé : pour les recherches sur id_client, ou id_client + date
CREATE INDEX idx_commande_client_date ON commande (id_client, date_commande);
```

Un index composé (A, B) sert pour les conditions sur **A**, ou sur **A et B**,
mais **pas** sur B seul : comme un annuaire trié par nom puis prénom ne permet
pas de chercher par prénom.

> [!NOTE]
> Une **clé primaire** et une contrainte **UNIQUE** créent automatiquement un
> index. Dans MySQL (InnoDB), chaque **clé étrangère** en reçoit un aussi.

### Le prix d'un index

Un index n'est pas gratuit :

- il occupe de la **place** sur le disque ;
- il **ralentit les écritures** : chaque `INSERT`, `UPDATE` ou `DELETE` doit
  aussi mettre à jour les index de la table.

On indexe donc les colonnes **souvent utilisées pour chercher** : dans les
`WHERE`, les jointures (`ON`) et les `ORDER BY`, et de préférence quand elles
contiennent beaucoup de valeurs différentes. Indexer une colonne `statut` à
quatre valeurs aide peu ; indexer `email` ou `nom` aide beaucoup.

> [!PIEGE]
> Une fonction appliquée à la colonne empêche (en général) d'utiliser son
> index : `WHERE YEAR(date_commande) = 2026` parcourt toute la table, alors que
> `WHERE date_commande BETWEEN '2026-01-01' AND '2026-12-31'` utilise l'index.

### Voir si un index est utilisé : EXPLAIN

```sql
EXPLAIN SELECT * FROM client WHERE nom = 'Martin';        -- MySQL
EXPLAIN QUERY PLAN SELECT * FROM client WHERE nom = 'Martin';  -- SQLite
```

Le SGBD décrit son plan : « parcours complet de la table » (`ALL` dans MySQL,
`SCAN` dans SQLite) ou « recherche par index » (`ref` / `SEARCH … USING
INDEX`).

```sql
DROP INDEX idx_client_nom ON client;   -- MySQL
DROP INDEX idx_client_nom;             -- SQLite
```

> [!BTS]
> Questions types : « Quel est l'intérêt de cette vue ? » (simplifier,
> sécuriser en masquant des colonnes) ; « Écrire la vue qui… » ; « Sur quelle
> colonne créer un index pour accélérer cette requête, et quel en est
> l'inconvénient ? » (écritures plus lentes, place occupée).

> [!RESUME]
> - `CREATE VIEW v AS SELECT …;` : une requête nommée, interrogée comme une
>   table, toujours à jour ; sert à simplifier et à sécuriser.
> - `CREATE [UNIQUE] INDEX nom ON table (colonnes);` : accélère les
>   recherches, ralentit les écritures.
> - Indexer les colonnes des `WHERE`, `JOIN` et `ORDER BY` fréquents ;
>   vérifier avec `EXPLAIN`.
