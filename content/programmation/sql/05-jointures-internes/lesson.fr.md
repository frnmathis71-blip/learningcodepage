---
number: 5
title: "Relier les tables : les jointures internes"
chapter: "Interroger plusieurs tables"
description: "INNER JOIN … ON, alias de tables, jointures sur 3 tables et plus, jointure + GROUP BY, auto-jointure, ancienne syntaxe."
concepts: [sql.inner-join, sql.alias-table, sql.jointures-multiples, sql.auto-jointure]
requires: [04-agregats-group-by-having]
estimatedMinutes: 50
---

## Pourquoi joindre ?

Les informations sont réparties dans plusieurs tables (c'est tout l'intérêt
du modèle relationnel : chaque information une seule fois). Mais pour afficher
« le nom du produit **et** le libellé de sa catégorie », il faut **recoller**
les deux tables en suivant la clé étrangère : c'est une **jointure**.

<div class="mld">

categorie (<u>id</u>, libelle)<br>
produit (<u>id</u>, nom, prix, stock, #id_categorie)

</div>

## INNER JOIN … ON

```sql
SELECT produit.nom, categorie.libelle
FROM   produit
INNER JOIN categorie ON produit.id_categorie = categorie.id;
```

Pour chaque produit, le SGBD cherche **la** catégorie dont l'`id` est égal à
l'`id_categorie` du produit, et colle les deux lignes ensemble.

| produit.nom | categorie.libelle |
|---|---|
| Portable Nova 14 | Ordinateurs |
| Écran 24 pouces Full HD | Écrans |
| … | … |

- La condition `ON` relie **la clé étrangère à la clé primaire** qu'elle
  référence. C'est presque toujours `table1.#cle = table2.id`.
- `INNER` est facultatif : `JOIN` seul signifie `INNER JOIN`.
- Une jointure **interne** ne garde que les lignes **qui ont une
  correspondance** : la station d'accueil (sans catégorie) disparaît du
  résultat, ainsi que la catégorie « Logiciels » (sans produit). La leçon 6
  montrera comment les garder.

> [!NOTE]
> Méthode pour toute jointure : **1.** repérer les tables qui contiennent les
> informations demandées ; **2.** sur le schéma, trouver le **chemin** de clés
> étrangères qui les relie ; **3.** écrire un `JOIN … ON` par étape du chemin.

## Les alias de tables

Préfixer chaque colonne par le nom complet de la table devient vite pénible.
On donne un **alias** court à chaque table, dans le `FROM` :

```sql
SELECT p.nom, p.prix, c.libelle
FROM   produit p
JOIN   categorie c ON p.id_categorie = c.id
WHERE  c.libelle = 'Stockage'
ORDER  BY p.prix;
```

Le préfixe est **obligatoire** quand une colonne existe dans plusieurs tables
(sinon : erreur « colonne ambiguë »). Ici `id` est dans les deux tables ; et
dans `employe JOIN service`, les deux tables ont une colonne `nom` :

```sql
SELECT e.nom AS employe, s.nom AS service
FROM   employe e
JOIN   service s ON e.id_service = s.id;
```

> [!ASTUCE]
> Préfixez **toutes** les colonnes dès qu'il y a une jointure, même quand ce
> n'est pas obligatoire : la requête est plus lisible, et elle ne cassera pas
> si quelqu'un ajoute plus tard une colonne de même nom dans l'autre table.

## Joindre trois tables ou plus

« Quels produits Alice Durand a-t-elle achetés ? » Le chemin sur le schéma :
`client` → `commande` (par `id_client`) → `ligne_commande` (par
`id_commande`) → `produit` (par `id_produit`).

```sql
SELECT DISTINCT p.nom
FROM   client cl
JOIN   commande c        ON c.id_client   = cl.id
JOIN   ligne_commande lc ON lc.id_commande = c.id
JOIN   produit p         ON p.id          = lc.id_produit
WHERE  cl.nom = 'Durand' AND cl.prenom = 'Alice';
```

Chaque `JOIN` ajoute une table au « grand tableau » en cours de
construction. Avec **n tables, il faut n − 1 conditions de jointure**.

> [!PIEGE]
> Oublier une condition de jointure (ou se tromper de colonne) ne provoque
> souvent **aucune erreur** : on obtient des lignes absurdes ou des centaines
> de doublons. Comptez vos `ON`, et vérifiez que chacun relie une clé
> étrangère à **sa** clé primaire.

## Jointure et regroupement

Les jointures se combinent avec tout ce que vous connaissez :

```sql
-- Nombre de commandes par client (clients ayant commandé)
SELECT   cl.nom, cl.prenom, COUNT(*) AS nb_commandes
FROM     client cl
JOIN     commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom
ORDER BY nb_commandes DESC;
```

On regroupe par `cl.id` (deux clients peuvent avoir le même nom), et on ajoute
`cl.nom, cl.prenom` au `GROUP BY` pour pouvoir les afficher (règle d'or).

```sql
-- Chiffre d'affaires des commandes livrées, par catégorie
SELECT   ca.libelle, SUM(lc.quantite * lc.prix_unitaire) AS chiffre_affaires
FROM     categorie ca
JOIN     produit p         ON p.id_categorie = ca.id
JOIN     ligne_commande lc ON lc.id_produit  = p.id
JOIN     commande c        ON c.id           = lc.id_commande
WHERE    c.statut = 'livrée'
GROUP BY ca.id, ca.libelle
ORDER BY chiffre_affaires DESC;
```

## L'auto-jointure : une table jointe à elle-même

`employe.id_responsable` fait référence à `employe.id`. Pour afficher chaque
employé **et le nom de son responsable**, on utilise la table `employe`
**deux fois**, avec deux alias différents :

```sql
SELECT e.nom AS employe, r.nom AS responsable
FROM   employe e                              -- e : l'employé
JOIN   employe r ON e.id_responsable = r.id;  -- r : son responsable
```

Pensez-y comme à deux copies de la même table : dans la copie `e` on lit
l'employé, dans la copie `r` on cherche la ligne de son responsable.

## L'ancienne syntaxe (à savoir lire)

Avant la norme SQL-92, on écrivait les jointures **dans le WHERE**. Vous la
rencontrerez dans des corrigés et du code ancien :

```sql
SELECT p.nom, c.libelle
FROM   produit p, categorie c
WHERE  p.id_categorie = c.id
  AND  c.libelle = 'Stockage';
```

`FROM produit, categorie` forme le **produit cartésien** (chaque produit
associé à **chaque** catégorie : 17 × 6 = 102 lignes), et le `WHERE` ne garde
que les associations cohérentes. Le résultat est identique, mais la syntaxe
`JOIN … ON` sépare clairement **les liens** (`ON`) **des filtres** (`WHERE`) :
préférez-la.

> [!MYSQL]
> On rencontre aussi `JOIN … USING (colonne)` quand les deux colonnes ont le
> même nom, et `NATURAL JOIN`, qui joint automatiquement sur **toutes** les
> colonnes de même nom… y compris `nom` ou `id` par accident : à éviter.

> [!BTS]
> Dans une copie, une jointure correcte se reconnaît à ses conditions
> **clé étrangère = clé primaire**. Écrivez-les explicitement, préfixez les
> colonnes, et ajoutez `DISTINCT` quand une jointure peut créer des doublons
> (un client qui a acheté deux fois le même produit…).

> [!RESUME]
> - `FROM a JOIN b ON a.#cle = b.id` : relie les lignes correspondantes.
> - Jointure **interne** : les lignes sans correspondance disparaissent.
> - Alias de tables (`produit p`), préfixes obligatoires si colonne ambiguë.
> - n tables → n − 1 conditions de jointure ; suivez le chemin du schéma.
> - Auto-jointure : la même table deux fois, avec deux alias.
