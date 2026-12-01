---
number: 8
title: "Opérations ensemblistes et division"
chapter: "Interroger plusieurs tables"
description: "UNION, UNION ALL, INTERSECT, EXCEPT, la division relationnelle (« tous les… ») et les requêtes nommées avec WITH."
concepts: [sql.union, sql.intersect, sql.except, sql.division, sql.with]
requires: [07-sous-requetes]
estimatedMinutes: 45
---

## Combiner des résultats comme des ensembles

Les résultats de deux `SELECT` sont deux ensembles de lignes. On peut les
combiner comme en mathématiques :

| Opérateur | Garde les lignes… | Schéma |
|---|---|---|
| `UNION` | de A **ou** de B (sans doublon) | A ∪ B |
| `UNION ALL` | de A puis de B (avec les doublons) | A + B |
| `INTERSECT` | présentes dans A **et** dans B | A ∩ B |
| `EXCEPT` | de A **qui ne sont pas** dans B | A − B |

Règles communes :

- les deux requêtes ont **le même nombre de colonnes**, de types compatibles ;
- les noms des colonnes du résultat sont ceux de la **première** requête ;
- un seul `ORDER BY`, à la **toute fin**, qui trie le résultat final.

## UNION et UNION ALL

```sql
-- L'annuaire de TechNova : clients et employés dans une même liste
SELECT nom, prenom, 'client'  AS type FROM client
UNION
SELECT nom, prenom, 'employé'         FROM employe
ORDER BY nom, prenom;
```

La colonne constante `type` indique d'où vient chaque ligne.

`UNION` supprime les doublons (ce qui demande un tri, donc du temps) ;
`UNION ALL` les garde et est plus rapide. Utilisez `UNION ALL` quand les deux
parties ne peuvent pas se recouvrir, ou quand les doublons ont un sens (par
exemple pour additionner ensuite).

> [!NOTE]
> Une union sur la **même table** peut souvent s'écrire avec `OR` :
> `WHERE prix >= 500 OR stock = 0`. `UNION` devient indispensable quand les
> lignes viennent de **tables différentes**.

## INTERSECT : ce qui est dans les deux

```sql
-- Les clients qui ont commandé en 2025 ET en 2026 (clients fidèles)
SELECT id_client FROM commande WHERE YEAR(date_commande) = 2025
INTERSECT
SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026;
```

Pour afficher leurs noms, on place l'intersection dans une sous-requête :

```sql
SELECT nom, prenom FROM client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2025
              INTERSECT
              SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);
```

## EXCEPT : ce qui est dans l'un mais pas dans l'autre

```sql
-- Les clients de 2025 qui n'ont pas recommandé en 2026 (à relancer !)
SELECT id_client FROM commande WHERE YEAR(date_commande) = 2025
EXCEPT
SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026;
```

> [!MYSQL]
> `INTERSECT` et `EXCEPT` n'existent dans MySQL que depuis la version 8.0.31
> (fin 2022) ; Oracle écrit `MINUS` au lieu d'`EXCEPT`. Sur une version plus
> ancienne, on les réécrit avec `IN` et `NOT IN` (ou `EXISTS` / `NOT EXISTS`),
> ce qu'attendent souvent les corrigés de BTS :
> `WHERE … 2025 AND id_client NOT IN (SELECT id_client … 2026)`.

## La division relationnelle : « tous les… »

« Les clients qui ont acheté **tous** les produits de la catégorie Réseau » :
ce type de question s'appelle une **division**. Aucun mot-clé SQL ne la fait
directement ; deux méthodes classiques.

### Méthode 1 : compter

Un client a tout acheté si le nombre de produits **différents** de la
catégorie qu'il a achetés est **égal** au nombre total de produits de la
catégorie :

```sql
SELECT   cl.nom, cl.prenom
FROM     client cl
JOIN     commande c        ON c.id_client    = cl.id
JOIN     ligne_commande lc ON lc.id_commande = c.id
JOIN     produit p         ON p.id           = lc.id_produit
JOIN     categorie ca      ON ca.id          = p.id_categorie
WHERE    ca.libelle = 'Réseau'
GROUP BY cl.id, cl.nom, cl.prenom
HAVING   COUNT(DISTINCT p.id) = (SELECT COUNT(*)
                                 FROM   produit p2
                                 JOIN   categorie ca2 ON ca2.id = p2.id_categorie
                                 WHERE  ca2.libelle = 'Réseau');
```

Le `DISTINCT` est essentiel : un client qui achète deux fois le même câble ne
doit pas compter deux produits.

### Méthode 2 : la double négation

« Il a tout acheté » = « il n'existe **aucun** produit de la catégorie qu'il
n'ait **pas** acheté » :

```sql
SELECT cl.nom, cl.prenom
FROM   client cl
WHERE  NOT EXISTS (
         SELECT *
         FROM   produit p
         JOIN   categorie ca ON ca.id = p.id_categorie
         WHERE  ca.libelle = 'Réseau'
           AND  NOT EXISTS (
                  SELECT *
                  FROM   commande c
                  JOIN   ligne_commande lc ON lc.id_commande = c.id
                  WHERE  c.id_client   = cl.id
                    AND  lc.id_produit = p.id));
```

> [!ASTUCE]
> La méthode « compter » est plus facile à écrire et à relire ; la double
> négation est la traduction exacte de la logique, et figure dans de nombreux
> corrigés. Sachez reconnaître les deux.

## Nommer une étape : WITH

Quand une requête empile les sous-requêtes, on peut **nommer** chaque étape au
début, avec `WITH` (une *expression de table commune*, ou CTE) :

```sql
WITH nb_par_client AS (
  SELECT id_client, COUNT(*) AS nb
  FROM   commande
  GROUP  BY id_client
)
SELECT cl.nom, n.nb
FROM   nb_par_client n
JOIN   client cl ON cl.id = n.id_client
WHERE  n.nb = (SELECT MAX(nb) FROM nb_par_client);
```

La « table » `nb_par_client` n'existe que le temps de la requête. Le calcul
est écrit **une seule fois** et réutilisé deux fois.

> [!MYSQL]
> `WITH` est disponible depuis MySQL 8.0 (et dans SQLite). Sur MySQL 5.7, on
> écrit des tables dérivées (leçon 7).

> [!RESUME]
> - `UNION` (sans doublon), `UNION ALL` (avec), `INTERSECT`, `EXCEPT` :
>   mêmes colonnes des deux côtés, `ORDER BY` à la fin.
> - Sans `INTERSECT` / `EXCEPT` : `IN` / `NOT IN`, `EXISTS` / `NOT EXISTS`.
> - Division (« tous les… ») : `HAVING COUNT(DISTINCT …) = (SELECT COUNT(*) …)`
>   ou double `NOT EXISTS`.
> - `WITH nom AS (SELECT …)` nomme une étape réutilisable.
