---
number: 4
title: "Compter et regrouper : agrégats, GROUP BY, HAVING"
chapter: "Interroger une base"
description: "COUNT, SUM, AVG, MIN, MAX ; regrouper les lignes avec GROUP BY ; filtrer les groupes avec HAVING."
concepts: [sql.agregats, sql.group-by, sql.having]
requires: [03-trier-calculer-et-fonctions]
estimatedMinutes: 45
---

## Les fonctions d'agrégat

Jusqu'ici, une ligne de la table donnait une ligne du résultat. Une **fonction
d'agrégat** fait l'inverse : elle **résume plusieurs lignes en une seule
valeur**.

| Fonction | Calcule | Exemple |
|---|---|---|
| `COUNT(*)` | le nombre de lignes | `COUNT(*)` → 12 clients |
| `COUNT(col)` | le nombre de valeurs **non NULL** | `COUNT(email)` → 10 |
| `COUNT(DISTINCT col)` | le nombre de valeurs **différentes** | `COUNT(DISTINCT ville)` → 7 |
| `SUM(col)` | la somme | `SUM(stock)` |
| `AVG(col)` | la moyenne | `AVG(prix)` |
| `MIN(col)` / `MAX(col)` | la plus petite / grande valeur | `MAX(prix)` → 1349 |

```sql
SELECT COUNT(*)              AS nb_clients,
       COUNT(email)          AS nb_avec_email,
       COUNT(DISTINCT ville) AS nb_villes
FROM   client;
```

| nb_clients | nb_avec_email | nb_villes |
|---:|---:|---:|
| 12 | 10 | 7 |

Le `WHERE` s'applique **avant** le calcul :

```sql
-- Prix moyen des périphériques (catégorie 3)
SELECT ROUND(AVG(prix), 2) AS prix_moyen FROM produit WHERE id_categorie = 3;
```

> [!PIEGE]
> Les agrégats **ignorent les NULL** (sauf `COUNT(*)`). `AVG(salaire)` fait
> la moyenne des salaires **connus** : la stagiaire sans salaire n'est pas
> comptée comme un 0. C'est souvent ce qu'on veut… mais il faut le savoir.

## Regrouper : GROUP BY

« Le nombre de produits **par** catégorie » : il faut **un agrégat par
groupe**. `GROUP BY` range les lignes qui ont la même valeur dans un même
paquet, puis calcule l'agrégat **pour chaque paquet** :

```sql
SELECT   id_categorie, COUNT(*) AS nb_produits
FROM     produit
GROUP BY id_categorie;
```

| id_categorie | nb_produits |
|---:|---:|
| NULL | 1 |
| 1 | 3 |
| 2 | 2 |
| 3 | 5 |
| … | … |

Les lignes sans catégorie forment leur propre groupe (`NULL`).

On peut regrouper sur **plusieurs colonnes** et calculer **plusieurs
agrégats** :

```sql
SELECT   id_service,
         COUNT(*)               AS nb_employes,
         SUM(salaire)           AS masse_salariale,
         ROUND(AVG(salaire), 2) AS salaire_moyen
FROM     employe
WHERE    id_service IS NOT NULL
GROUP BY id_service;
```

### La règle d'or du GROUP BY

> [!NOTE]
> Dans une requête avec `GROUP BY`, chaque colonne du `SELECT` doit être :
> **soit** une colonne du `GROUP BY`, **soit** à l'intérieur d'un agrégat.

```sql
-- ❌ Quel « nom » afficher pour la catégorie 3, qui a 5 produits ?
SELECT id_categorie, nom, COUNT(*) FROM produit GROUP BY id_categorie;
```

MySQL (mode `ONLY_FULL_GROUP_BY`, actif par défaut depuis la version 5.7)
**refuse** cette requête. SQLite, lui, l'accepte et affiche un nom… au
hasard. Au BTS, une telle requête est **fausse** : respectez la règle d'or.

> [!ASTUCE]
> Pour trouver le `GROUP BY`, repérez le mot **« par »** dans la question :
> « nombre de commandes **par client** » → `GROUP BY id_client` ;
> « chiffre d'affaires **par mois** » → `GROUP BY MONTH(date_commande)`.

## Filtrer les groupes : HAVING

`WHERE` filtre les **lignes avant** le regroupement ; il ne peut pas utiliser
un agrégat (qui n'est pas encore calculé). Pour filtrer **les groupes**
d'après leur agrégat, on utilise `HAVING` :

```sql
-- Les villes qui comptent au moins 2 clients
SELECT   ville, COUNT(*) AS nb_clients
FROM     client
GROUP BY ville
HAVING   COUNT(*) >= 2;
```

```sql
-- ❌ Erreur : un agrégat ne peut pas être dans WHERE
SELECT ville, COUNT(*) FROM client WHERE COUNT(*) >= 2 GROUP BY ville;
```

On combine souvent les deux :

```sql
-- Montant des commandes de plus de 500 €, hors commandes 1 à 3
SELECT   id_commande, SUM(quantite * prix_unitaire) AS montant
FROM     ligne_commande
WHERE    id_commande > 3                       -- filtre des LIGNES
GROUP BY id_commande
HAVING   SUM(quantite * prix_unitaire) > 500   -- filtre des GROUPES
ORDER BY montant DESC;
```

> [!MYSQL]
> MySQL et SQLite acceptent un alias dans `HAVING` (`HAVING montant > 500`),
> mais la norme SQL (et d'autres SGBD) ne le permet pas. Répéter l'agrégat est
> toujours correct.

## L'ordre d'exécution complet

```sql
SELECT   …        -- 5. calcule les colonnes et les agrégats affichés
FROM     …        -- 1. lit la table
WHERE    …        -- 2. garde certaines LIGNES
GROUP BY …        -- 3. forme les groupes
HAVING   …        -- 4. garde certains GROUPES
ORDER BY …        -- 6. trie
LIMIT    …;       -- 7. coupe
```

Retenir cet ordre explique presque toutes les erreurs : pas d'agrégat dans
`WHERE` (étape 2, avant les groupes), pas d'alias du `SELECT` dans `WHERE`
(étape 2, avant l'étape 5).

> [!BTS]
> Les questions de dénombrement sont des classiques : « combien de… »,
> « le total de… par… », « les … ayant plus de … ». Vérifiez toujours :
> `COUNT(*)` ou `COUNT(col)` ? Faut-il un `WHERE`, un `HAVING`, ou les deux ?

> [!RESUME]
> - `COUNT(*)`, `COUNT(col)` (non NULL), `COUNT(DISTINCT col)`, `SUM`,
>   `AVG`, `MIN`, `MAX` résument plusieurs lignes en une valeur.
> - `GROUP BY` : un résultat **par** groupe. Toute colonne affichée est dans le
>   `GROUP BY` ou dans un agrégat.
> - `WHERE` filtre les lignes **avant** ; `HAVING` filtre les groupes **après**.
