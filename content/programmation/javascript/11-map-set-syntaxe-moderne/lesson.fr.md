---
number: 11
title: "Map, Set et syntaxe moderne"
chapter: "Programmation orientée objet et robustesse"
description: "Set pour l'unicité, Map pour les dictionnaires, ?. , ??, paramètres rest et valeurs par défaut."
concepts: [js.set, js.map, js.optional-chaining, js.nullish, js.rest-parameters, js.default-destructuring]
requires: [10-chaines-et-regex]
estimatedMinutes: 35
---

## Pourquoi c'est important

Les tableaux et les objets suffisent souvent, mais pas toujours. Pour
**éliminer des doublons** ou associer des valeurs à des **clés quelconques**,
JavaScript propose deux structures dédiées : `Set` et `Map`. Et la syntaxe
moderne (`?.`, `??`, `...`) rend le code plus court et **plus sûr** face aux
données manquantes, un problème permanent quand on lit les données d'une API.

## `Set` : une collection sans doublons

```js
const tags = new Set(["travail", "urgent", "travail"]);
console.log(tags.size);            // 2  (le doublon est ignoré)
tags.add("perso");
console.log(tags.has("urgent"));   // true
tags.delete("urgent");

// Astuce très courante : dédoublonner un tableau
const unique = [...new Set(["a", "b", "a"])];   // [ "a", "b" ]
```

`has` est **beaucoup plus rapide** que `includes` sur un tableau quand la
collection est grande.

## `Map` : un dictionnaire

Une `Map` associe des **clés** à des **valeurs**, comme un objet, mais :
les clés peuvent être de **n'importe quel type** (nombres, objets…), l'ordre
d'insertion est conservé, et la taille se lit avec `size`.

```js
const byPriority = new Map();
byPriority.set(1, ["Coder"]);
byPriority.set(2, ["Lire", "Courir"]);

console.log(byPriority.get(2));     // [ "Lire", "Courir" ]
console.log(byPriority.has(3));     // false
console.log(byPriority.size);       // 2
for (const [priority, titles] of byPriority) {
  console.log(priority, titles.join(", "));
}
```

> [!PHP]
> En PHP, le tableau associatif sert à tout. En JavaScript, on utilise
> l'**objet** pour une structure fixe (`{ id, title }`) et la **Map** pour un
> dictionnaire dont les clés varient (des tâches classées par priorité, par
> date…).

## Le chaînage optionnel `?.`

Lire une propriété d'un objet `undefined` provoque une erreur. `?.` s'arrête
proprement et renvoie `undefined` :

```js
const task = { title: "Lire", owner: null };
console.log(task.owner.name);      // ❌ TypeError : Cannot read properties of null
console.log(task.owner?.name);     // undefined ✅
console.log(task.tags?.length);    // undefined ✅ (tags n'existe pas)
```

Combiné avec `??` (leçon 2), on obtient une valeur par défaut sûre :

```js
const ownerName = task.owner?.name ?? "Personne";   // "Personne"
```

> [!PHP]
> PHP 8 a exactement le même opérateur : `$task?->owner?->name ?? "Personne"`.

## Paramètres « rest » `...args`

Les trois points, **dans les paramètres**, rassemblent tous les arguments
restants dans un tableau :

```js
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}
console.log(sum(1, 2, 3));   // 6
console.log(sum());          // 0
```

> [!NOTE]
> Mêmes trois points, deux usages : dans un **appel** ou un **littéral**
> (`[...t]`, `{...o}`, `Math.max(...t)`) ils **étalent** (spread) ; dans des
> **paramètres** ou une déstructuration, ils **rassemblent** (rest) :
> `const [first, ...others] = [1, 2, 3];`.

## Valeurs par défaut dans la déstructuration

Très utile pour une fonction qui reçoit un objet d'options :

```js
function createSettings({ theme = "clair", lang = "fr" } = {}) {
  return { theme, lang };
}
createSettings();                    // { theme: "clair", lang: "fr" }
createSettings({ theme: "sombre" }); // { theme: "sombre", lang: "fr" }
```

Le `= {}` final permet d'appeler la fonction **sans argument du tout**.

## Mini-résumé

> [!RESUME]
> - `Set` : valeurs uniques (`add`, `has`, `size`) ; `[...new Set(t)]` dédoublonne.
> - `Map` : dictionnaire à clés de tout type (`set`, `get`, `has`, `size`).
> - `obj?.prop` ne plante pas sur `null`/`undefined` ; avec `??`, valeur par défaut sûre.
> - `...` rassemble dans les paramètres (rest) et étale dans les appels (spread).
> - `function f({ a = 1 } = {})` : options avec valeurs par défaut.
