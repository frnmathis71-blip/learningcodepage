---
number: 7
title: "Récapitulatif : TaskFlow, première version"
chapter: "Les bases de JavaScript"
description: "Assembler variables, conditions, fonctions, tableaux et objets dans une vraie petite application."
concepts: [js.functions, js.arrays, js.objects, js.immutability, js.pure-functions]
requires: [06-objets]
estimatedMinutes: 45
---

## Pourquoi un récapitulatif ?

Vous connaissez maintenant les briques essentielles du langage. Le plus dur
n'est plus de comprendre chaque brique, mais de **les assembler** pour
construire quelque chose de complet. C'est l'objet de cet exercice : la
**première vraie version de TaskFlow**.

## Ce que vous allez réutiliser

| Leçon | Notion | Dans TaskFlow |
|---|---|---|
| 1 | `const` / `let`, gabarits `${}` | l'affichage des tâches |
| 2 | `===`, conditions, ternaire | les filtres « à faire » / « terminées » |
| 3 | boucles | (remplacées par les méthodes de tableaux !) |
| 4 | fonctions, paramètres par défaut | une fonction par action |
| 5 | `map`, `filter`, `find`, `reduce`, `...` | ajouter, supprimer, filtrer, compter |
| 6 | objets, spread, références | chaque tâche est un objet |

## L'architecture : des données + des fonctions pures

Une application, c'est d'abord des **données** (ici, un tableau de tâches)
et des **actions** qui les font évoluer (ajouter, cocher, supprimer…).

On va écrire chaque action comme une **fonction pure** :

- elle **reçoit** le tableau de tâches actuel (et ce qu'il faut : un titre, un id…) ;
- elle **renvoie** un **nouveau** tableau, sans jamais modifier celui reçu ;
- avec les mêmes entrées, elle donne **toujours** le même résultat.

```js
// Chaque action renvoie un nouvel état ; l'ancien reste intact.
let tasks = [];
tasks = addTask(tasks, "Lire", 2);
tasks = addTask(tasks, "Coder", 1);
tasks = toggleTask(tasks, 1);
console.log(render(tasks));
```

> [!ASTUCE]
> Pourquoi s'imposer cette discipline ? Parce que c'est **exactement** ainsi
> que fonctionnent React (le framework de ce site !) et la plupart des
> applications modernes : on ne modifie jamais l'état, on en crée un nouveau.
> Les bugs du type « mais qui a modifié ça ? » disparaissent.

## Générer un identifiant

Chaque tâche a un `id` unique. Une méthode simple : prendre le plus grand id
existant et ajouter 1.

```js
const ids = tasks.map((t) => t.id);        // [1, 2, 5]
const nextId = Math.max(0, ...ids) + 1;     // 6  (0 si la liste est vide)
```

`Math.max(...ids)` « étale » le tableau en arguments : `Math.max(1, 2, 5)`.

## Pièges courants

> [!PIEGE]
> **Modifier au lieu de copier** : `task.done = !task.done` dans un `map`
> modifie l'objet d'origine. Écrivez `{ ...t, done: !t.done }`.

> [!PIEGE]
> **Diviser par zéro** : un pourcentage sur une liste vide donne `NaN`
> (0 / 0). Pensez au cas « aucune tâche ».

## Mini-résumé

> [!RESUME]
> - Une application = des données + des fonctions qui les transforment.
> - Fonction pure : reçoit l'état, renvoie un nouvel état, ne modifie rien.
> - `map` + spread pour modifier un élément, `filter` pour supprimer, `[...t, x]` pour ajouter.
> - Toujours penser aux cas limites : liste vide, id inexistant.
