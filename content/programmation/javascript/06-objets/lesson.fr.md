---
number: 6
title: "Les objets"
chapter: "Les bases de JavaScript"
description: "Regrouper des données : propriétés, déstructuration, spread, références, tableaux d'objets et JSON."
concepts: [js.objects, js.property-access, js.destructuring, js.spread-object, js.references, js.json, js.array-of-objects]
requires: [05-tableaux]
estimatedMinutes: 40
---

## Pourquoi des objets ?

Jusqu'ici, une tâche TaskFlow était éparpillée dans plusieurs variables (ou
plusieurs tableaux) : `taskTitle`, `taskPriority`, `isDone`… Pour gérer **des**
tâches, c'est vite ingérable. Un **objet** regroupe toutes les informations
d'une même chose sous un seul nom.

```js
const task = {
  id: 1,
  title: "Réviser JavaScript",
  priority: 2,
  done: false,
};
```

Chaque ligne est une **propriété** : un nom (la *clé*) et une valeur.

> [!PHP]
> C'est l'équivalent du **tableau associatif** de PHP :
> `$task = ['id' => 1, 'title' => 'Réviser JavaScript'];`.
> En JavaScript : des `{ }`, des `:` au lieu de `=>`, et pas de guillemets
> autour des clés simples.

## Lire et modifier des propriétés

```js
console.log(task.title);        // "Réviser JavaScript"   (notation pointée)
console.log(task["priority"]);  // 2                      (notation crochets)

task.done = true;               // modifier
task.tags = ["étude"];          // ajouter une propriété
console.log(task.deadline);     // undefined : la propriété n'existe pas
```

La notation crochets sert quand la clé est **dans une variable** :

```js
const field = "title";
console.log(task[field]);       // "Réviser JavaScript"
```

## La déstructuration : sortir des valeurs d'un objet

Au lieu d'écrire `const title = task.title; const priority = task.priority;` :

```js
const { title, priority } = task;
console.log(title, priority);   // Réviser JavaScript 2
```

Ça marche aussi directement dans les **paramètres** d'une fonction :

```js
function describe({ title, priority }) {
  return `${title} (P${priority})`;
}
console.log(describe(task));    // Réviser JavaScript (P2)
```

Et pour les tableaux, avec des crochets : `const [first, second] = ["a", "b"];`.

## Copier et modifier : le spread `...`

```js
const updated = { ...task, done: true };   // copie de task, avec done remplacé
console.log(task.done);     // false : l'original n'a pas bougé
console.log(updated.done);  // true
```

Les propriétés écrites **après** `...task` remplacent celles de la copie.

## Le piège des références

> [!PIEGE]
> Une variable ne **contient** pas l'objet : elle contient une **référence**
> vers lui (une adresse). Copier la variable ne copie pas l'objet !
>
> ```js
> const a = { done: false };
> const b = a;          // b désigne LE MÊME objet
> b.done = true;
> console.log(a.done);  // true 😬 a a été modifié aussi !
> ```
>
> Pour une vraie copie : `const b = { ...a };`. Et pour la même raison,
> `{ x: 1 } === { x: 1 }` vaut **false** : ce sont deux objets différents,
> même s'ils se ressemblent.

> [!PHP]
> En PHP, un tableau est **copié** quand on l'affecte (`$b = $a;`). En
> JavaScript, les objets et les tableaux sont **partagés**. C'est la source de
> bugs n°1 quand on vient de PHP.

## Parcourir un objet

```js
const counts = { 1: 2, 2: 5, 3: 1 };
console.log(Object.keys(counts));    // [ "1", "2", "3" ]   (les clés sont des textes)
console.log(Object.values(counts));  // [ 2, 5, 1 ]
for (const [priority, n] of Object.entries(counts)) {
  console.log(`P${priority} : ${n} tâche(s)`);
}
```

## Des tableaux d'objets

C'est la structure la plus courante de toute application :

```js
const tasks = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 2, title: "Coder", priority: 1, done: false },
];

const todo = tasks.filter((t) => !t.done);            // les tâches à faire
const titles = tasks.map((t) => t.title);             // [ "Lire", "Coder" ]
const urgent = tasks.find((t) => t.priority === 1);   // l'objet de la tâche « Coder »
```

## JSON : des objets en texte

**JSON** est un format texte qui reprend la syntaxe des objets JavaScript.
C'est ce qu'échangent un site et son API (et ce que votre API PHP renverra) :

```js
const text = JSON.stringify(tasks);   // objet → texte JSON
const back = JSON.parse(text);        // texte JSON → objet
```

> [!PHP]
> `JSON.stringify` ↔ `json_encode`, `JSON.parse` ↔ `json_decode`.

## Mini-résumé

> [!RESUME]
> - Un objet `{ cle: valeur }` regroupe les données d'une même chose ; `obj.cle` ou `obj["cle"]`.
> - Déstructuration : `const { title } = task;`, aussi dans les paramètres.
> - Copie modifiée : `{ ...task, done: true }` ; une simple affectation partage le même objet.
> - Tableaux d'objets + `map`/`filter`/`find` = le cœur de toute application.
> - `JSON.stringify` / `JSON.parse` pour passer de l'objet au texte.
