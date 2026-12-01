---
number: 6
title: "Garder les lignes sans correspondance : les jointures externes"
chapter: "Interroger plusieurs tables"
description: "LEFT JOIN, recherche des « absents » avec IS NULL, compter des zéros, le piège du WHERE, RIGHT JOIN, FULL et CROSS JOIN."
concepts: [sql.left-join, sql.anti-jointure, sql.right-join, sql.cross-join]
requires: [05-jointures-internes]
estimatedMinutes: 45
---

## Le problème de la jointure interne

```sql
SELECT ca.libelle, p.nom
FROM   categorie ca
JOIN   produit p ON p.id_categorie = ca.id;
```

La catégorie **Logiciels** n'a aucun produit : elle n'a pas de
correspondance, donc la jointure interne la **fait disparaître**. Or on
voudrait souvent la voir, justement pour remarquer qu'elle est vide.

## LEFT JOIN : toutes les lignes de la table de gauche

```sql
SELECT ca.libelle, p.nom
FROM   categorie ca                                -- table de GAUCHE
LEFT JOIN produit p ON p.id_categorie = ca.id;     -- table de droite
```

| libelle | nom |
|---|---|
| Ordinateurs | Portable Nova 14 |
| … | … |
| Logiciels | NULL |

`LEFT JOIN` (ou `LEFT OUTER JOIN`) garde **toutes** les lignes de la table de
gauche (celle du `FROM`). Quand une ligne n'a pas de correspondance, les
colonnes de la table de droite sont remplies avec **NULL**.

> [!NOTE]
> La table « dont on veut tout garder » s'écrit **en premier**, dans le
> `FROM`, puis on fait un `LEFT JOIN` vers l'autre.

## Trouver les absents : LEFT JOIN … IS NULL

C'est l'usage le plus fréquent (et un grand classique du BTS) : « les clients
qui n'ont **jamais** commandé ».

```sql
SELECT cl.nom, cl.prenom
FROM   client cl
LEFT JOIN commande c ON c.id_client = cl.id
WHERE  c.id IS NULL;
```

Après le `LEFT JOIN`, un client sans commande a `NULL` dans toutes les
colonnes de `commande`. On ne garde que ces lignes-là. Testez de préférence la
**clé primaire** de la table de droite (`c.id`), qui n'est jamais NULL quand
la correspondance existe.

> [!ASTUCE]
> Même idée pour « les produits jamais commandés »
> (`produit LEFT JOIN ligne_commande … WHERE lc.id_produit IS NULL`) ou
> « les services sans employé ». La leçon 7 montrera une autre écriture
> avec `NOT IN` et `NOT EXISTS`.

## Compter des zéros : COUNT(colonne)

```sql
SELECT   cl.nom, cl.prenom, COUNT(c.id) AS nb_commandes
FROM     client cl
LEFT JOIN commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom;
```

Un client sans commande a **une** ligne (avec `c.id` à NULL). `COUNT(*)`
compterait cette ligne : **1**, faux ! `COUNT(c.id)` ne compte que les
valeurs non NULL : **0**, juste.

> [!PIEGE]
> Avec un `LEFT JOIN`, comptez toujours **une colonne de la table de droite**
> (`COUNT(c.id)`), jamais `COUNT(*)`. De même, `SUM` sur des lignes NULL donne
> NULL : utilisez `COALESCE(SUM(…), 0)` pour afficher 0.

## Le piège du WHERE qui annule le LEFT JOIN

« Le nombre de commandes **livrées** par client, y compris 0 » :

```sql
-- ❌ Les clients sans commande livrée disparaissent !
SELECT   cl.nom, COUNT(c.id) AS nb_livrees
FROM     client cl
LEFT JOIN commande c ON c.id_client = cl.id
WHERE    c.statut = 'livrée'
GROUP BY cl.id, cl.nom;
```

Le `WHERE` est appliqué **après** la jointure : pour un client sans commande,
`c.statut` vaut NULL, la condition est fausse… et la ligne est supprimée. Le
`LEFT JOIN` est redevenu une jointure interne.

```sql
-- ✅ La condition sur la table de droite va dans le ON
SELECT   cl.nom, COUNT(c.id) AS nb_livrees
FROM     client cl
LEFT JOIN commande c ON c.id_client = cl.id AND c.statut = 'livrée'
GROUP BY cl.id, cl.nom;
```

> [!NOTE]
> Avec un `LEFT JOIN` : une condition sur la table de **droite** se place dans
> le `ON` (elle choisit les correspondances) ; une condition sur la table de
> **gauche** se place dans le `WHERE` (elle choisit les lignes gardées).

## Plusieurs LEFT JOIN

Quand on part d'une table et qu'on veut tout garder, **chaque** jointure
suivante doit être externe : un seul `JOIN` interne plus loin dans la chaîne
ferait à nouveau disparaître les lignes sans correspondance.

```sql
-- Montant total acheté par chaque client (0 si aucun achat)
SELECT   cl.nom, COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) AS total
FROM     client cl
LEFT JOIN commande c        ON c.id_client    = cl.id
LEFT JOIN ligne_commande lc ON lc.id_commande = c.id
GROUP BY cl.id, cl.nom;
```

## RIGHT JOIN, FULL JOIN et CROSS JOIN

- `RIGHT JOIN` garde toutes les lignes de la table de **droite**.
  `A RIGHT JOIN B` équivaut à `B LEFT JOIN A` : on préfère presque toujours
  écrire un `LEFT JOIN`, plus facile à lire.
- `FULL OUTER JOIN` garde les lignes sans correspondance **des deux côtés**.
- `CROSS JOIN` forme le **produit cartésien** : toutes les combinaisons
  (utile pour générer, par exemple, chaque couple service × mois).

> [!MYSQL]
> MySQL ne connaît **pas** `FULL OUTER JOIN` : on l'obtient avec
> `A LEFT JOIN B … UNION A RIGHT JOIN B …` (leçon 8). SQLite (depuis 2022)
> connaît `RIGHT JOIN` et `FULL JOIN`.

> [!BTS]
> Dès que l'énoncé dit « **tous** les … », « **y compris** ceux qui n'ont
> pas… », « **même** s'il n'y en a aucun » ou « qui n'ont **jamais**… »,
> pensez jointure externe.

> [!RESUME]
> - `A LEFT JOIN B ON …` : toutes les lignes de A, NULL dans les colonnes de B
>   si pas de correspondance.
> - Les absents : `LEFT JOIN … WHERE B.id IS NULL`.
> - Compter avec `COUNT(B.id)`, additionner avec `COALESCE(SUM(…), 0)`.
> - Condition sur B : dans le `ON`, pas dans le `WHERE`.
