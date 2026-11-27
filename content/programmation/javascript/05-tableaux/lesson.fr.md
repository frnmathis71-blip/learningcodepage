---
number: 5
title: "Les tableaux et leurs méthodes"
chapter: "Les bases de JavaScript"
description: "Ajouter, chercher, transformer, filtrer, additionner : map, filter, find, some, reduce… sans boucle."
concepts: [js.arrays, js.array-mutation, js.map, js.filter, js.find, js.some-every, js.reduce, js.sort, js.spread-array]
requires: [04-fonctions]
estimatedMinutes: 40
---

## Pourquoi c'est important

Une application manipule presque toujours des **listes** : des tâches, des
produits, des messages. Vous savez déjà les parcourir avec une boucle (leçon
3). Mais le JavaScript moderne utilise surtout des **méthodes de tableaux**
qui disent directement **ce qu'on veut** (« garde les tâches terminées »)
plutôt que **comment le faire** (« crée un tableau vide, boucle, teste,
ajoute… »). Le code est plus court, plus lisible, et contient moins de bugs.

## Les bases (rappel et compléments)

```js
const titles = ["Lire", "Coder"];

titles.push("Courir");              // ajoute à la fin      → ["Lire", "Coder", "Courir"]
const last = titles.pop();          // retire le dernier    → "Courir"
console.log(titles.length);         // 2
console.log(titles.includes("Lire"));  // true  : contient-il cet élément ?
console.log(titles.indexOf("Coder"));  // 1     : à quel indice ? (-1 si absent)
```

> [!PHP]
> | PHP | JavaScript |
> |---|---|
> | `$t[] = "x";` ou `array_push($t, "x")` | `t.push("x")` |
> | `in_array("x", $t)` | `t.includes("x")` |
> | `array_search("x", $t)` | `t.indexOf("x")` |
> | `count($t)` | `t.length` |
>
> En JavaScript, les fonctions sur les tableaux sont des **méthodes** :
> on écrit `tableau.methode(...)` au lieu de `fonction($tableau, ...)`.

> [!PIEGE]
> `const` empêche de **réassigner** la variable, mais pas de **modifier** le
> tableau : `const t = []; t.push(1);` est autorisé. `t = [1];` ne l'est pas.

## Transformer : `map`

`map` crée un **nouveau** tableau en appliquant une fonction à chaque élément
(c'est le `applyToAll` de la leçon 4 !) :

```js
const durations = [30, 90, 15];
const hours = durations.map((m) => m / 60);
console.log(hours);       // [ 0.5, 1.5, 0.25 ]
console.log(durations);   // [ 30, 90, 15 ]  ← l'original n'a pas changé
```

## Garder certains éléments : `filter`

`filter` garde les éléments pour lesquels la fonction renvoie `true` :

```js
const long = durations.filter((m) => m > 20);
console.log(long);        // [ 30, 90 ]
```

## Chercher : `find`, `findIndex`, `some`, `every`

```js
const priorities = [3, 2, 1, 1];
console.log(priorities.find((p) => p < 3));       // 2   : le PREMIER qui convient (ou undefined)
console.log(priorities.findIndex((p) => p === 1)); // 2   : son indice (ou -1)
console.log(priorities.some((p) => p === 1));      // true  : au moins un ?
console.log(priorities.every((p) => p <= 3));      // true  : tous ?
```

## Tout combiner en une valeur : `reduce`

`reduce` parcourt le tableau en gardant un **accumulateur** (ici, la somme) :

```js
//                         accumulateur  élément   valeur de départ
const total = durations.reduce((sum, m) => sum + m, 0);
console.log(total);   // 135
```

À chaque tour, la fonction reçoit le total « jusqu'ici » et l'élément
courant, et renvoie le nouveau total.

> [!PHP]
> `map`, `filter` et `reduce` existent aussi en PHP : `array_map`,
> `array_filter`, `array_reduce`. Attention, en PHP l'ordre des arguments
> varie d'une fonction à l'autre ; en JavaScript, c'est toujours
> `tableau.methode(fonction)`.

## Enchaîner les méthodes

Comme chaque méthode renvoie un tableau, on peut les **enchaîner** :

```js
const totalLong = durations
  .filter((m) => m > 20)          // [30, 90]
  .reduce((sum, m) => sum + m, 0); // 120
```

## Trier : `sort` (attention !)

> [!PIEGE]
> Par défaut, `sort` trie **comme du texte**, même des nombres :
>
> ```js
> [10, 9, 100].sort();          // [ 10, 100, 9 ]  😬 « 1 » vient avant « 9 »
> [10, 9, 100].sort((a, b) => a - b);  // [ 9, 10, 100 ] ✅ tri numérique
> ```
>
> Et `sort` **modifie** le tableau d'origine. Pour garder l'original intact,
> on trie une copie : `[...durations].sort((a, b) => a - b)`.

`[...tableau]` crée une **copie** : les trois points (*spread*, « étaler »)
déversent tous les éléments dans un nouveau tableau. On s'en sert aussi pour
ajouter sans modifier : `const next = [...titles, "Nager"];`.

> [!ASTUCE]
> Prenez l'habitude de **ne pas modifier** les tableaux reçus en paramètre :
> renvoyez un nouveau tableau (`map`, `filter`, `[...t, x]`). C'est ce
> qu'exige React, et ça évite des bugs très difficiles à trouver.

## Mini-résumé

> [!RESUME]
> - `push`, `pop`, `includes`, `indexOf`, `length` : les bases.
> - `map` transforme, `filter` garde, `find` cherche, `some`/`every` testent, `reduce` combine.
> - Ces méthodes renvoient un **nouveau** tableau (sauf `push`, `pop`, `sort`, qui modifient).
> - Tri numérique : `sort((a, b) => a - b)`, sur une copie `[...t]`.
