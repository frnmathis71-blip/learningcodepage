---
number: 7
title: "Les sous-requêtes"
chapter: "Interroger plusieurs tables"
description: "Une requête dans une requête : valeur unique, IN / NOT IN, EXISTS / NOT EXISTS, sous-requêtes corrélées, ALL / ANY, tables dérivées."
concepts: [sql.sous-requete, sql.in-sous-requete, sql.exists, sql.correlee, sql.table-derivee]
requires: [06-jointures-externes]
estimatedMinutes: 55
---

## Une requête dans une requête

« Les produits **plus chers que la moyenne** » : il faut d'abord connaître la
moyenne… qui est elle-même le résultat d'une requête. Une **sous-requête**
est un `SELECT` entre parenthèses, placé à l'intérieur d'une autre requête :

```sql
SELECT nom, prix
FROM   produit
WHERE  prix > (SELECT AVG(prix) FROM produit);
```

Le SGBD calcule d'abord la sous-requête (235,13), puis l'utilise comme une
simple valeur : `WHERE prix > 235.13`.

> [!NOTE]
> On ne peut **pas** écrire `WHERE prix > AVG(prix)` : un agrégat n'est pas
> permis dans un `WHERE` (leçon 4). La sous-requête est la solution.

## Sous-requête qui renvoie UNE valeur

Avec `=`, `<>`, `<`, `>`… la sous-requête doit renvoyer **une seule ligne et
une seule colonne** :

```sql
-- Le ou les produits les plus chers (en cas d'égalité, tous sont affichés)
SELECT nom, prix FROM produit
WHERE  prix = (SELECT MAX(prix) FROM produit);

-- Les clients inscrits le même jour que le premier client
SELECT nom FROM client
WHERE  date_inscription = (SELECT MIN(date_inscription) FROM client);
```

> [!ASTUCE]
> `ORDER BY prix DESC LIMIT 1` ne renvoie qu'**un** produit, même s'il y a des
> ex æquo. La sous-requête avec `MAX` les renvoie **tous** : c'est la réponse
> attendue à « le produit le plus cher ».

## Sous-requête qui renvoie une LISTE : IN et NOT IN

```sql
-- Clients ayant passé au moins une commande en 2026
SELECT nom, prenom
FROM   client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);

-- Produits jamais commandés
SELECT nom
FROM   produit
WHERE  id NOT IN (SELECT id_produit FROM ligne_commande);
```

La sous-requête renvoie une **colonne** de valeurs ; `IN` teste si la valeur
est dans cette liste. C'est souvent plus lisible qu'une jointure quand on n'a
besoin d'**afficher** que les colonnes d'une seule table.

> [!PIEGE]
> Si la liste renvoyée par la sous-requête contient un **NULL**, `NOT IN`
> ne renvoie **plus rien du tout** (comparer à NULL donne « inconnu »).
> Exemple : `WHERE id NOT IN (SELECT id_responsable FROM employe)` → 0 ligne,
> car la directrice a un `id_responsable` NULL. Ajoutez
> `WHERE id_responsable IS NOT NULL` dans la sous-requête, ou utilisez
> `NOT EXISTS`.

## EXISTS et NOT EXISTS

`EXISTS (sous-requête)` est vrai si la sous-requête renvoie **au moins une
ligne** (peu importe les colonnes : on écrit souvent `SELECT *` ou `SELECT 1`).

```sql
-- Les catégories qui ont au moins un produit en rupture de stock
SELECT ca.libelle
FROM   categorie ca
WHERE  EXISTS (SELECT *
               FROM   produit p
               WHERE  p.id_categorie = ca.id     -- lien avec la requête principale
                 AND  p.stock = 0);
```

```sql
-- Les clients qui n'ont jamais commandé
SELECT cl.nom, cl.prenom
FROM   client cl
WHERE  NOT EXISTS (SELECT * FROM commande c WHERE c.id_client = cl.id);
```

`NOT EXISTS` n'a pas le piège des NULL de `NOT IN` : c'est l'écriture la plus
sûre pour « les … qui n'ont jamais … ».

## Les sous-requêtes corrélées

Dans l'exemple `EXISTS` ci-dessus, la sous-requête utilise `ca.id`, une
colonne de la requête **principale** : elle est **corrélée**. Elle est
(logiquement) recalculée **pour chaque ligne** de la requête principale.

```sql
-- Les produits plus chers que la moyenne DE LEUR catégorie
SELECT p.nom, p.prix
FROM   produit p
WHERE  p.prix > (SELECT AVG(p2.prix)
                 FROM   produit p2
                 WHERE  p2.id_categorie = p.id_categorie);
```

Pour le clavier (catégorie 3), la sous-requête calcule la moyenne des
périphériques ; pour le portable (catégorie 1), celle des ordinateurs. Les
**alias différents** (`p` et `p2`) sont indispensables pour distinguer les
deux « copies » de la table.

## ALL et ANY

- `x > ALL (sous-requête)` : x est plus grand que **toutes** les valeurs ;
- `x > ANY (sous-requête)` : x est plus grand qu'**au moins une** valeur.

```sql
-- MySQL : les produits plus chers que TOUS les écrans
SELECT nom FROM produit
WHERE  prix > ALL (SELECT prix FROM produit WHERE id_categorie = 2);
```

> [!MYSQL]
> SQLite ne connaît pas `ALL` ni `ANY`. Ils se réécrivent toujours avec un
> agrégat, ce qui marche partout : `> ALL (…)` devient `> (SELECT MAX(…) …)`,
> et `> ANY (…)` devient `> (SELECT MIN(…) …)`. `= ANY (…)` équivaut à `IN`.

## Sous-requête dans le FROM : la table dérivée

Le résultat d'un `SELECT` est une table… on peut donc l'interroger à son tour.
On lui donne obligatoirement un **alias** :

```sql
-- Nombre moyen de commandes par client (parmi ceux qui ont commandé)
SELECT ROUND(AVG(nb), 2) AS moyenne
FROM   (SELECT id_client, COUNT(*) AS nb
        FROM   commande
        GROUP  BY id_client) AS t;
```

C'est la solution pour **enchaîner deux agrégats** (une moyenne de comptages,
un maximum de sommes…), interdits l'un dans l'autre : `AVG(COUNT(*))` est une
erreur.

## Le classique : « celui qui a le plus de… »

« Le ou les clients ayant passé **le plus** de commandes » combine tout :

```sql
SELECT   cl.nom, cl.prenom, COUNT(*) AS nb_commandes
FROM     client cl
JOIN     commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom
HAVING   COUNT(*) = (SELECT MAX(nb)
                     FROM   (SELECT COUNT(*) AS nb
                             FROM   commande
                             GROUP  BY id_client) AS t);
```

Lisez-la de l'intérieur vers l'extérieur : nombre de commandes par client →
le maximum de ces nombres → les clients dont le nombre est égal à ce maximum.

> [!MYSQL]
> Dans MySQL, `HAVING COUNT(*) >= ALL (SELECT COUNT(*) FROM commande GROUP BY
> id_client)` est une autre écriture courante dans les corrigés de BTS.

## Sous-requête dans le SELECT

Une sous-requête qui renvoie une seule valeur peut aussi être une **colonne**
du résultat :

```sql
SELECT p.nom, p.prix,
       p.prix - (SELECT AVG(prix) FROM produit) AS ecart_moyenne
FROM   produit p;
```

> [!BTS]
> Jointure ou sous-requête ? Si l'on doit **afficher** des colonnes de
> plusieurs tables → jointure. Si une table ne sert qu'à **filtrer** → `IN`
> ou `EXISTS` sont souvent plus clairs. Pour « jamais », « aucun », « sans » →
> `NOT EXISTS` (ou `LEFT JOIN … IS NULL`). Pour une comparaison à un
> agrégat → sous-requête obligatoire.

> [!RESUME]
> - `(SELECT …)` à une valeur : se compare avec `=`, `<`, `>`…
> - `IN` / `NOT IN (SELECT col …)` : appartenance à une liste ;
>   attention aux NULL avec `NOT IN`.
> - `EXISTS` / `NOT EXISTS` : y a-t-il au moins une ligne ? (souvent corrélée)
> - Corrélée : la sous-requête utilise une colonne de la requête principale.
> - Table dérivée : `FROM (SELECT …) AS t` pour enchaîner deux agrégats.
