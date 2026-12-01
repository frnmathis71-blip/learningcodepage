---
number: 3
title: "Trier, calculer et utiliser des fonctions"
chapter: "Interroger une base"
description: "ORDER BY, LIMIT, alias AS, colonnes calculées, fonctions sur les textes, les nombres et les dates, COALESCE et CASE."
concepts: [sql.order-by, sql.limit, sql.alias, sql.calculs, sql.fonctions, sql.case]
requires: [02-filtrer-avec-where]
estimatedMinutes: 45
---

## Trier : ORDER BY

Sans `ORDER BY`, **l'ordre des lignes n'est pas garanti** : le SGBD les rend
dans l'ordre qui l'arrange. Pour trier :

```sql
SELECT nom, prix FROM produit ORDER BY prix;        -- croissant (ASC, par défaut)
SELECT nom, prix FROM produit ORDER BY prix DESC;   -- décroissant
```

On peut trier sur **plusieurs colonnes** : la deuxième départage les égalités
de la première.

```sql
-- Par ville (A → Z), puis, dans chaque ville, par nom (A → Z)
SELECT ville, nom, prenom FROM client ORDER BY ville ASC, nom ASC;
```

> [!NOTE]
> `ORDER BY` s'écrit **toujours en dernier** (juste avant `LIMIT`). On peut trier
> sur une colonne qui n'est pas affichée, ou sur un alias (voir plus bas).
> Les `NULL` sont placés **en premier** dans un tri croissant, en MySQL comme
> en SQLite.

## Limiter le nombre de lignes : LIMIT

```sql
-- Les 3 produits les plus chers
SELECT nom, prix FROM produit ORDER BY prix DESC LIMIT 3;

-- Pagination : 5 clients par page, page 2 (on saute les 5 premiers)
SELECT nom, prenom FROM client ORDER BY nom LIMIT 5 OFFSET 5;
```

`LIMIT` sans `ORDER BY` n'a pas de sens : « les 3 premiers »… selon quel ordre ?

> [!MYSQL]
> MySQL accepte aussi `LIMIT 5, 5` (décalage d'abord, nombre ensuite) : c'est
> la même chose que `LIMIT 5 OFFSET 5`. SQL Server utilise `TOP 3` et Oracle
> `FETCH FIRST 3 ROWS ONLY` : `LIMIT` n'est pas universel.

## Renommer une colonne : les alias (AS)

```sql
SELECT nom AS produit, prix AS prix_ht FROM produit;
```

L'alias renomme la colonne **dans le résultat** (pas dans la table). Il est
indispensable pour donner un nom lisible à une colonne calculée. S'il contient
des espaces, il faut l'entourer : `AS "Prix TTC"` (ou, dans MySQL,
`` AS `Prix TTC` ``).

## Les colonnes calculées

On peut calculer avec `+`, `-`, `*`, `/` et `%` (reste de la division) :

```sql
SELECT nom,
       prix * stock        AS valeur_stock,
       ROUND(prix * 1.2, 2) AS prix_ttc
FROM   produit
ORDER  BY valeur_stock DESC;
```

> [!PIEGE]
> Calcul avec `NULL` = `NULL` : `salaire * 12` vaut `NULL` pour la stagiaire
> dont le salaire n'est pas renseigné. Et dans SQLite, `10 / 4` vaut **2**
> (division entière de deux entiers) alors que MySQL donne `2.5000`. Sur ce
> site, écrivez `10 / 4.0` ou `prix * 1.0 / quantite` pour forcer un résultat
> décimal.

## Les fonctions les plus utiles

### Sur les nombres

| Fonction | Rôle | Exemple → résultat |
|---|---|---|
| `ROUND(x, n)` | arrondit à n décimales | `ROUND(167.876, 2)` → 167.88 |
| `ABS(x)` | valeur absolue | `ABS(-5)` → 5 |
| `FLOOR(x)` / `CEIL(x)` | arrondi inférieur / supérieur | `FLOOR(2.7)` → 2 |

### Sur les textes

| Fonction | Rôle | Exemple → résultat |
|---|---|---|
| `CONCAT(a, b, …)` | met bout à bout | `CONCAT(prenom, ' ', nom)` → Alice Durand |
| `UPPER(t)` / `LOWER(t)` | majuscules / minuscules | `UPPER('lyon')` → LYON |
| `LENGTH(t)` | longueur | `LENGTH('Lyon')` → 4 |
| `SUBSTRING(t, début, longueur)` | extrait (1er caractère = 1) | `SUBSTRING('69003', 1, 2)` → 69 |
| `LEFT(t, n)` / `RIGHT(t, n)` | n premiers / derniers caractères | `LEFT('69003', 2)` → 69 |
| `REPLACE(t, a, b)` | remplace a par b | `REPLACE('Nova 14', ' ', '-')` → Nova-14 |
| `TRIM(t)` | retire les espaces autour | `TRIM('  ok ')` → ok |

```sql
SELECT CONCAT(UPPER(nom), ' ', prenom) AS client,
       LEFT(code_postal, 2)            AS departement
FROM   client;
```

> [!MYSQL]
> Dans MySQL, `LENGTH` compte les **octets** (« é » en compte 2) : utilisez
> `CHAR_LENGTH` pour compter les caractères. Dans SQLite, `LENGTH` compte les
> caractères, et `UPPER` ne transforme que les lettres sans accent. SQLite
> utilise aussi `||` pour concaténer (`prenom || ' ' || nom`).

### Sur les dates

| Fonction (MySQL) | Rôle | Exemple → résultat |
|---|---|---|
| `YEAR(d)`, `MONTH(d)`, `DAY(d)` | année, mois, jour | `YEAR('2026-03-10')` → 2026 |
| `CURDATE()`, `NOW()` | date du jour, date et heure | — |
| `DATEDIFF(d1, d2)` | nombre de jours de d2 à d1 | `DATEDIFF('2026-03-10', '2026-03-01')` → 9 |

```sql
-- Les commandes de 2026
SELECT id, date_commande FROM commande WHERE YEAR(date_commande) = 2026;
```

> [!MYSQL]
> SQLite n'a pas `YEAR`, `MONTH`, `DAY`, `DATEDIFF`, `CURDATE`, `NOW`, `LEFT`
> ni `RIGHT` : ce site les **ajoute** pour que vous puissiez écrire comme dans
> MySQL. L'équivalent SQLite natif de `YEAR(d)` est `strftime('%Y', d)`.
> MySQL a aussi `DATE_ADD(d, INTERVAL 30 DAY)` et `DATE_FORMAT(d, '%d/%m/%Y')`.

### Remplacer NULL : COALESCE

`COALESCE(a, b, …)` renvoie la **première valeur non NULL** :

```sql
SELECT nom, COALESCE(email, 'pas d''e-mail') AS contact FROM client;
SELECT nom, COALESCE(salaire, 0) * 12 AS salaire_annuel FROM employe;
```

(`IFNULL(a, b)` fait la même chose avec deux valeurs, dans MySQL et SQLite.)

## Des conditions dans le SELECT : CASE

`CASE` choisit une valeur selon des conditions, testées **dans l'ordre** ; la
première vraie l'emporte :

```sql
SELECT nom, stock,
       CASE
         WHEN stock = 0   THEN 'rupture'
         WHEN stock < 10  THEN 'stock faible'
         ELSE                  'disponible'
       END AS disponibilite
FROM   produit;
```

Sans `ELSE`, les lignes qui ne vérifient aucune condition obtiennent `NULL`.

> [!PHP]
> C'est l'équivalent d'un `if / elseif / else` (ou d'un `match`) appliqué à
> chaque ligne. Faire ce calcul **dans la requête** évite de le recoder en PHP.

## L'ordre des clauses

```sql
SELECT   colonnes, calculs AS alias   -- 5. ce qu'on affiche
FROM     table                        -- 1. la source
WHERE    condition                    -- 2. le filtre des lignes
ORDER BY colonne DESC                 -- 6. le tri
LIMIT    n;                           -- 7. la coupe
```

(Les étapes 3 et 4, `GROUP BY` et `HAVING`, arrivent à la leçon suivante.)

> [!PIEGE]
> Un alias défini dans le `SELECT` peut servir dans `ORDER BY` (évalué
> après), mais **pas dans `WHERE`** (évalué avant) : écrivez
> `WHERE prix * stock > 1000`, pas `WHERE valeur_stock > 1000`.

> [!RESUME]
> - `ORDER BY col [ASC|DESC], …` trie ; `LIMIT n OFFSET m` coupe.
> - `AS` donne un nom aux colonnes, surtout aux calculs.
> - Fonctions : `ROUND`, `CONCAT`, `UPPER`, `LENGTH`, `SUBSTRING`, `YEAR`,
>   `DATEDIFF`, `COALESCE`…
> - `CASE WHEN … THEN … ELSE … END` : une valeur différente selon la ligne.
