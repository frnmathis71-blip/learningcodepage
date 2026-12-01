---
number: 12
title: "Insérer, modifier, supprimer (LMD)"
chapter: "Concevoir une base"
description: "INSERT (une ou plusieurs lignes, INSERT … SELECT), UPDATE et DELETE avec WHERE, sous-requêtes, intégrité référentielle."
concepts: [sql.insert, sql.update, sql.delete, sql.integrite-referentielle]
requires: [11-creer-des-tables]
estimatedMinutes: 45
---

## INSERT : ajouter des lignes

```sql
INSERT INTO categorie (libelle) VALUES ('Imprimantes');
```

- On cite les **colonnes** à remplir, puis les **valeurs**, dans le même ordre.
- Les colonnes non citées prennent leur valeur **par défaut** (`DEFAULT`),
  ou `NULL` ; l'`id` en `AUTO_INCREMENT` est calculé automatiquement.
- Une colonne `NOT NULL` sans valeur par défaut **doit** être citée.

On peut insérer **plusieurs lignes** en une instruction :

```sql
INSERT INTO client (nom, prenom, email, ville, code_postal, date_inscription) VALUES
  ('Fabre',  'Tom', 'tom.fabre@mail.fr',  'Rennes', '35000', '2026-03-12'),
  ('Lemoine','Ana', NULL,                 'Brest',  '29200', '2026-03-12');
```

> [!PIEGE]
> `INSERT INTO client VALUES (…)` **sans** liste de colonnes oblige à donner
> une valeur pour **chaque** colonne, dans l'ordre exact de la table. Si l'on
> ajoute une colonne plus tard, toutes ces requêtes cassent. Citez toujours
> les colonnes.

### Utiliser une sous-requête

On ne connaît pas toujours l'`id` d'une ligne référencée : une sous-requête le
retrouve.

```sql
INSERT INTO produit (nom, prix, stock, id_categorie)
VALUES ('Imprimante laser', 189.00, 10,
        (SELECT id FROM categorie WHERE libelle = 'Imprimantes'));
```

### INSERT … SELECT : copier le résultat d'une requête

```sql
-- Archiver les clients qui n'ont jamais commandé
INSERT INTO client_inactif (id_client, nom, prenom)
SELECT cl.id, cl.nom, cl.prenom
FROM   client cl
WHERE  NOT EXISTS (SELECT * FROM commande c WHERE c.id_client = cl.id);
```

Pas de `VALUES` : les lignes insérées sont celles du `SELECT`.

> [!PHP]
> Après un `INSERT`, on a souvent besoin de l'`id` généré (pour insérer
> ensuite les lignes de la commande, par exemple). En MySQL :
> `SELECT LAST_INSERT_ID();`, et en PHP avec PDO : `$pdo->lastInsertId()`.
> (SQLite : `last_insert_rowid()`.)

## UPDATE : modifier des lignes

```sql
UPDATE produit
SET    prix = 799.00, stock = stock + 10
WHERE  id = 1;
```

- `SET` liste les colonnes à modifier ; la nouvelle valeur peut utiliser
  l'ancienne (`stock + 10`).
- `WHERE` choisit les lignes modifiées.

> [!PIEGE]
> Un `UPDATE` **sans `WHERE` modifie toutes les lignes de la table**. C'est
> l'erreur la plus coûteuse du SQL. Avant un `UPDATE` (ou un `DELETE`),
> exécutez d'abord un `SELECT` **avec le même `WHERE`** pour voir quelles
> lignes seront touchées.

```sql
-- Hausse de 5 % des produits de la catégorie Réseau, arrondie au centime
UPDATE produit
SET    prix = ROUND(prix * 1.05, 2)
WHERE  id_categorie = (SELECT id FROM categorie WHERE libelle = 'Réseau');
```

> [!MYSQL]
> MySQL permet aussi une jointure dans un `UPDATE` :
> `UPDATE produit p JOIN categorie c ON p.id_categorie = c.id SET p.prix = …
> WHERE c.libelle = 'Réseau';`. Mais MySQL **refuse** une sous-requête qui
> lit la table même que l'on modifie (erreur 1093) : pour
> `UPDATE produit … WHERE prix > (SELECT AVG(prix) FROM produit)`, il faut
> passer par une table dérivée. SQLite accepte les deux.

## DELETE : supprimer des lignes

```sql
DELETE FROM produit WHERE id = 17;
DELETE FROM commande WHERE statut = 'annulée' AND date_commande < '2026-01-01';
```

Mêmes règles : **sans `WHERE`, toute la table est vidée**.

> [!MYSQL]
> `TRUNCATE TABLE t;` vide une table plus vite qu'un `DELETE` sans `WHERE`,
> et remet le compteur `AUTO_INCREMENT` à 1 ; mais il ne peut pas être annulé
> par un `ROLLBACK` (leçon 14). SQLite n'a pas `TRUNCATE` : on écrit
> `DELETE FROM t;`.

## L'intégrité référentielle en action

Les clés étrangères protègent la cohérence des données :

```sql
INSERT INTO commande (date_commande, id_client) VALUES ('2026-03-12', 999);
-- ❌ refusé : le client 999 n'existe pas

DELETE FROM commande WHERE id = 5;
-- ❌ refusé : des lignes de ligne_commande font référence à la commande 5
```

Pour supprimer une commande, il faut d'abord supprimer ses lignes de
commande (les « enfants »), puis la commande (le « parent ») :

```sql
DELETE FROM ligne_commande WHERE id_commande = 5;
DELETE FROM commande       WHERE id = 5;
```

… à moins que la clé étrangère n'ait été déclarée avec `ON DELETE CASCADE`
(leçon 11), qui supprime les enfants automatiquement.

> [!NOTE]
> Insertion : d'abord les **parents** (le client), puis les **enfants** (la
> commande). Suppression : d'abord les **enfants**, puis les **parents**.

> [!BTS]
> On vous demandera des `INSERT`, `UPDATE` et `DELETE` précis, souvent avec une
> sous-requête (« augmenter de 3 % le salaire des employés du service
> Logistique »). Vérifiez trois choses : la **liste des colonnes** de
> l'`INSERT`, la présence du **`WHERE`**, et l'**ordre** des suppressions
> imposé par les clés étrangères.

> [!RESUME]
> - `INSERT INTO t (cols) VALUES (…), (…);` ou `INSERT INTO t (cols) SELECT …;`
> - `UPDATE t SET col = valeur, … WHERE …;`
> - `DELETE FROM t WHERE …;` — **jamais sans `WHERE`** par inadvertance.
> - Une sous-requête retrouve un `id` ou filtre les lignes à modifier.
> - Clés étrangères : insérer les parents d'abord, supprimer les enfants d'abord.
