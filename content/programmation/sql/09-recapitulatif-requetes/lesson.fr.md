---
number: 9
title: "Récapitulatif : la méthode pour toutes les requêtes"
chapter: "Interroger plusieurs tables"
description: "Une méthode pas à pas pour écrire n'importe quelle requête d'examen, les erreurs à éviter, et un exercice complet sur une nouvelle base."
concepts: [sql.methode-requete]
requires: [08-operations-ensemblistes-et-division]
estimatedMinutes: 60
---

## Ce que vous savez faire

Vous connaissez maintenant tout le `SELECT` attendu au BTS. Cette leçon
rassemble les notions et propose une **méthode** applicable à n'importe quelle
question, puis un exercice complet sur une **base que vous n'avez jamais
vue** : c'est exactement la situation de l'examen.

```sql
SELECT   [DISTINCT] colonnes, calculs, agrégats AS alias
FROM     table1 t1
[LEFT] JOIN table2 t2 ON t2.cle = t1.cle_etrangere
WHERE    conditions sur les lignes          -- IN, BETWEEN, LIKE, IS NULL, sous-requêtes
GROUP BY colonnes de regroupement
HAVING   conditions sur les agrégats
ORDER BY colonnes [ASC|DESC]
LIMIT    n;
```

## La méthode en 6 étapes

**1. Que faut-il afficher ?** Soulignez dans l'énoncé les informations
demandées : ce sont les colonnes du `SELECT`. Un « nombre de », « total »,
« moyenne » → un agrégat.

**2. Où sont ces informations ?** Pour chaque colonne (et chaque condition),
cherchez sa table dans le schéma relationnel.

**3. Comment relier ces tables ?** Sur le schéma, suivez le chemin des clés
étrangères. Chaque étape du chemin = un `JOIN … ON`. Faut-il garder les lignes
sans correspondance (« tous », « même ceux qui… », « jamais ») ? → `LEFT JOIN`.

**4. Quelles lignes garder ?** Les conditions sur les données → `WHERE`. Une
comparaison à un résultat calculé (moyenne, maximum…) → sous-requête.

**5. Faut-il regrouper ?** Le mot « **par** » (par client, par mois…) →
`GROUP BY`. Une condition sur un agrégat (« plus de 3 commandes ») → `HAVING`.

**6. Comment présenter ?** Tri (`ORDER BY`), doublons (`DISTINCT`), noms des
colonnes (`AS`), limite (`LIMIT`).

> [!ASTUCE]
> Construisez la requête **progressivement** et exécutez-la à chaque étape :
> d'abord le `FROM` et les `JOIN` avec `SELECT *`, puis le `WHERE`, puis le
> regroupement. Une erreur est bien plus facile à trouver dans une requête de
> trois lignes que dans une requête de quinze.

## Repérer la bonne technique d'après l'énoncé

| L'énoncé dit… | Pensez à… |
|---|---|
| « la liste **des** villes » | `DISTINCT` |
| « **sans** e-mail », « non renseigné » | `IS NULL` |
| « **entre** le … et le … » | `BETWEEN` (bornes comprises) |
| « **commence** par », « **contient** » | `LIKE 'x%'`, `LIKE '%x%'` |
| « le **nombre** de… **par**… » | `COUNT` + `GROUP BY` |
| « ayant **plus de** 3 … » | `HAVING COUNT(*) > 3` |
| « **supérieur à la moyenne** » | `> (SELECT AVG(…) …)` |
| « le **plus** … », « le **moins** … » | `= (SELECT MAX/MIN …)` ou `HAVING … = (SELECT MAX …)` |
| « **tous** les … (y compris…) » | `LEFT JOIN`, `COUNT(colonne)` |
| « **jamais** », « **aucun** » | `NOT EXISTS`, `NOT IN`, `LEFT JOIN … IS NULL` |
| « à la fois … **et** … » | `INTERSECT` ou deux `IN` |
| « … **mais pas** … » | `EXCEPT` ou `NOT IN` |
| « **tous les** produits de … » (division) | `HAVING COUNT(DISTINCT …) = (SELECT COUNT(*) …)` |

## Les dix erreurs les plus fréquentes

1. `= NULL` au lieu de `IS NULL`.
2. Oublier les apostrophes autour d'un texte ou d'une date.
3. `AND` et `OR` mélangés sans parenthèses.
4. Un agrégat dans le `WHERE` (il faut `HAVING` ou une sous-requête).
5. Une colonne affichée qui n'est ni dans le `GROUP BY` ni dans un agrégat.
6. Une condition de jointure oubliée (résultat énorme) ou fausse.
7. Une colonne ambiguë non préfixée (`id`, `nom`).
8. `COUNT(*)` avec un `LEFT JOIN` (compte 1 au lieu de 0).
9. Une condition sur la table de droite d'un `LEFT JOIN` placée dans le
   `WHERE`.
10. `NOT IN` sur une sous-requête qui peut renvoyer NULL.

> [!BTS]
> Le correcteur lit votre requête **sans l'exécuter**. Présentez-la proprement
> (une clause par ligne, alias clairs, mots-clés en majuscules) : une requête
> lisible avec une petite erreur rapporte plus de points qu'une ligne
> illisible.

## La base de l'exercice : la médiathèque

Une médiathèque municipale gère ses livres et ses prêts :

<div class="mld">

auteur (<u>id</u>, nom, prenom, nationalite)<br>
livre (<u>id</u>, titre, annee, genre, nb_pages, #id_auteur)<br>
adherent (<u>id</u>, nom, prenom, ville, date_adhesion, cotisation)<br>
emprunt (<u>id</u>, #id_livre, #id_adherent, date_emprunt, date_retour_prevue, date_retour)

</div>

`date_retour` vaut **NULL** tant que le livre n'a pas été rendu. Avant de
commencer l'exercice, prenez cinq minutes pour **explorer** la base
(`SELECT * FROM …` sur chaque table) : à l'examen aussi, comprendre les
données avant d'écrire est du temps gagné.

> [!RESUME]
> - Méthode : colonnes → tables → chemin de jointure → filtres → regroupement
>   → présentation.
> - Construisez et testez la requête par étapes.
> - Les mots de l'énoncé indiquent la technique (tableau ci-dessus).
