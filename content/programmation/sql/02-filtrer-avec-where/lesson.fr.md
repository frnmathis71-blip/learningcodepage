---
number: 2
title: "Filtrer les lignes avec WHERE"
chapter: "Interroger une base"
description: "Comparaisons, AND / OR / NOT, IN, BETWEEN, LIKE, IS NULL et DISTINCT : ne garder que les lignes utiles."
concepts: [sql.where, sql.operateurs-logiques, sql.in-between, sql.like, sql.null, sql.distinct]
requires: [01-decouvrir-les-bases-de-donnees]
estimatedMinutes: 40
---

## La sélection : WHERE

`SELECT` choisit les **colonnes** ; `WHERE` choisit les **lignes**. Seules les
lignes pour lesquelles la **condition est vraie** sont gardées.

```sql
SELECT nom, prix
FROM   produit
WHERE  prix < 50;
```

Le SGBD lit la table `produit`, teste `prix < 50` sur **chaque ligne**, garde
celles où c'est vrai (6 produits), puis n'affiche que `nom` et `prix`.

> [!NOTE]
> Une requête se lit dans cet ordre : **FROM** (dans quelle table ?) →
> **WHERE** (quelles lignes ?) → **SELECT** (quelles colonnes ?). Même si on
> l'écrit en commençant par `SELECT`.

## Les opérateurs de comparaison

| Opérateur | Sens | Exemple |
|---|---|---|
| `=` | égal | `ville = 'Lyon'` |
| `<>` (ou `!=`) | différent | `statut <> 'annulée'` |
| `<`, `>` | strictement inférieur, supérieur | `stock > 100` |
| `<=`, `>=` | inférieur ou égal, supérieur ou égal | `prix >= 1000` |

On compare des nombres, mais aussi des **textes** (ordre alphabétique) et des
**dates** (ordre chronologique) :

```sql
SELECT id, date_commande FROM commande WHERE date_commande >= '2026-01-01';
SELECT nom FROM client WHERE nom < 'D';   -- noms qui commencent par A, B ou C
```

> [!PIEGE]
> Les textes et les dates s'écrivent **entre apostrophes**. Sans elles,
> `WHERE ville = Lyon` cherche une **colonne** nommée Lyon : erreur « colonne
> inconnue ».

## Combiner les conditions : AND, OR, NOT

- `A AND B` : vrai si **les deux** conditions sont vraies ;
- `A OR B` : vrai si **au moins une** est vraie ;
- `NOT A` : inverse la condition.

```sql
-- Produits disponibles ET à moins de 100 €
SELECT nom, prix, stock FROM produit
WHERE  stock > 0 AND prix < 100;

-- Clients de Lyon OU de Paris
SELECT nom, ville FROM client
WHERE  ville = 'Lyon' OR ville = 'Paris';
```

### La priorité : AND passe avant OR

Comme la multiplication avant l'addition, **`AND` est évalué avant `OR`**.

```sql
-- ⚠️ Lu : catégorie 3  OU  (catégorie 4 ET prix > 50)
SELECT nom, prix FROM produit
WHERE  id_categorie = 3 OR id_categorie = 4 AND prix > 50;

-- ✅ Ce qu'on voulait : (catégorie 3 OU 4) ET prix > 50
SELECT nom, prix FROM produit
WHERE  (id_categorie = 3 OR id_categorie = 4) AND prix > 50;
```

La première requête renvoie aussi la souris à 24,90 € (catégorie 3, quel que
soit le prix) : un bug silencieux, sans message d'erreur.

> [!ASTUCE]
> Dès qu'une condition mélange `AND` et `OR`, **mettez des parenthèses**, même
> si elles ne sont pas obligatoires : la requête devient évidente à relire.

## IN : une valeur dans une liste

`IN` remplace une suite de `OR` sur la même colonne :

```sql
SELECT nom, ville FROM client WHERE ville IN ('Lyon', 'Paris', 'Lille');
SELECT nom FROM produit WHERE id_categorie NOT IN (1, 2);
```

## BETWEEN : un intervalle (bornes comprises)

```sql
SELECT nom, prix FROM produit WHERE prix BETWEEN 50 AND 150;
-- équivaut à : prix >= 50 AND prix <= 150

SELECT id, date_commande FROM commande
WHERE  date_commande BETWEEN '2025-01-01' AND '2025-12-31';   -- l'année 2025
```

> [!PIEGE]
> `BETWEEN` **inclut** les deux bornes. Et la plus petite valeur se met en
> premier : `BETWEEN 150 AND 50` ne renvoie rien.

## LIKE : rechercher un motif dans un texte

`LIKE` compare un texte à un **motif** avec deux jokers :

| Joker | Remplace | Exemple | Trouve |
|---|---|---|---|
| `%` | **n'importe quelle suite** de caractères (même vide) | `'Portable%'` | les noms qui **commencent** par Portable |
| `_` | **exactement un** caractère | `'_c%'` | les textes dont la 2ᵉ lettre est un c |

```sql
SELECT nom FROM produit WHERE nom LIKE '%USB%';      -- contient « USB »
SELECT nom FROM client  WHERE email LIKE '%@mail.fr'; -- se termine par @mail.fr
SELECT nom FROM client  WHERE code_postal LIKE '69%'; -- département du Rhône
```

> [!MYSQL]
> Dans MySQL (avec l'interclassement par défaut) comme dans SQLite, `LIKE` ne
> distingue **pas** les majuscules des minuscules pour les lettres simples :
> `'%usb%'` trouve aussi « USB ».

## NULL : l'absence de valeur

`NULL` signifie « **pas de valeur** » (inconnue, ou sans objet). Ce n'est ni
`0`, ni une chaîne vide `''`. Toute comparaison avec `NULL` donne… « inconnu »,
donc la ligne n'est jamais gardée :

```sql
SELECT nom FROM client WHERE email = NULL;      -- ❌ toujours 0 ligne !
SELECT nom FROM client WHERE email IS NULL;     -- ✅ clients sans e-mail
SELECT nom FROM client WHERE email IS NOT NULL; -- ✅ clients avec e-mail
```

> [!PIEGE]
> `NULL` est aussi « oublié » par les autres conditions :
> `WHERE ville <> 'Lyon'` ne renvoie **pas** les clients dont la ville est
> `NULL`. Pour les inclure : `WHERE ville <> 'Lyon' OR ville IS NULL`.

## DISTINCT : supprimer les doublons

```sql
SELECT ville FROM client;           -- Lyon apparaît 3 fois
SELECT DISTINCT ville FROM client;  -- chaque ville une seule fois
```

`DISTINCT` s'applique à **toute la ligne du résultat** :
`SELECT DISTINCT ville, code_postal` garde chaque **couple** différent (les
trois clients lyonnais ont des codes postaux différents : 3 lignes).

> [!BTS]
> Les sujets aiment les formulations pièges : « la liste **des** villes » →
> pensez `DISTINCT` ; « les clients **sans** e-mail » → `IS NULL` ; « entre
> le 1er et le 31 mars » → bornes comprises, `BETWEEN`.

> [!RESUME]
> - `WHERE` garde les lignes dont la condition est **vraie**.
> - `=`, `<>`, `<`, `>`, `<=`, `>=` ; textes et dates entre apostrophes.
> - `AND` avant `OR` : **mettez des parenthèses**.
> - `IN (liste)`, `BETWEEN a AND b` (bornes comprises), `LIKE` avec `%` et `_`.
> - `IS NULL` / `IS NOT NULL`, jamais `= NULL`.
> - `DISTINCT` supprime les lignes en double du résultat.
