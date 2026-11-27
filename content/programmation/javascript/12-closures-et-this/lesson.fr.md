---
number: 12
title: "Closures et this"
chapter: "Programmation orientée objet et robustesse"
description: "Une fonction qui se souvient (closure), et les règles de this : méthode, callback, fonction fléchée, bind."
concepts: [js.closures, js.factory-functions, js.this-binding, js.arrow-this, js.bind]
requires: [11-map-set-syntaxe-moderne]
estimatedMinutes: 40
---

## Pourquoi c'est important

Ces deux notions n'ont pas d'équivalent direct en PHP, et ce sont les plus
grandes sources de bugs (et les questions préférées des entretiens
d'embauche). Une fois comprises, elles expliquent une bonne partie du
comportement de JavaScript, en particulier des callbacks et des événements.

## Les closures : une fonction qui se souvient

Une fonction **garde l'accès** aux variables de l'endroit où elle a été
**créée**, même après que cet endroit a fini de s'exécuter. On appelle cela
une **closure** (fermeture).

```js
function createCounter() {
  let count = 0;                 // variable locale à createCounter
  return () => {
    count++;                     // la fonction renvoyée « se souvient » de count
    return count;
  };
}

const next = createCounter();
console.log(next());   // 1
console.log(next());   // 2   ← count a survécu entre deux appels !
const other = createCounter();
console.log(other());  // 1   ← chaque appel de createCounter crée SON count
```

À quoi ça sert ? À créer un **état privé**, sans classe :

```js
function createIdGenerator(prefix) {
  let last = 0;                  // personne d'autre ne peut modifier last
  return () => `${prefix}-${++last}`;
}
const newTaskId = createIdGenerator("T");
newTaskId();   // "T-1"
newTaskId();   // "T-2"
```

> [!PHP]
> PHP a des closures, mais il faut **déclarer** les variables capturées avec
> `use ($count)`, et par défaut elles sont **copiées**. En JavaScript, la
> capture est **automatique** et porte sur la **variable elle-même**.

## `this` : il dépend de la façon d'appeler

Dans une méthode, `this` désigne l'objet **sur lequel on a appelé la
méthode** (ce qu'il y a **avant le point**) :

```js
const timer = {
  seconds: 0,
  tick() {
    this.seconds++;
  },
};
timer.tick();             // « timer.tick() » → this = timer ✅
```

> [!PIEGE]
> **Le `this` perdu.** Si on « détache » la méthode (pour la donner comme
> callback), il n'y a plus d'objet avant le point : `this` vaut `undefined`.
>
> ```js
> const tick = timer.tick;
> tick();                         // ❌ TypeError : this est undefined
> setTimeout(timer.tick, 1000);   // ❌ même problème, une seconde plus tard
> ```

## Deux solutions

**1. Une fonction fléchée** : elle n'a **pas** son propre `this`, elle
utilise celui de l'endroit où elle est écrite.

```js
const timer2 = {
  seconds: 0,
  start() {
    [1, 2, 3].forEach(() => {
      this.seconds++;          // ✅ this = timer2 (celui de start)
    });
  },
};
```

Avec `function () { this.seconds++ }` à la place, `this` serait `undefined`.

**2. `bind`** : crée une copie de la fonction dont le `this` est **fixé**.

```js
setTimeout(timer.tick.bind(timer), 1000);   // ✅
```

> [!ASTUCE]
> Règle pratique : **méthodes** d'objet ou de classe → syntaxe normale
> `tick() { … }` ; **callbacks** à l'intérieur (forEach, setTimeout,
> événements) → **fonctions fléchées**. Vous éviterez 95 % des problèmes
> de `this`.

## Mini-résumé

> [!RESUME]
> - Une closure garde l'accès aux variables de l'endroit où la fonction a été créée.
> - Utilité : un état privé, une « fabrique » de fonctions (compteurs, générateurs d'id…).
> - `this` = l'objet avant le point au moment de l'appel ; détacher une méthode le perd.
> - Les fonctions fléchées n'ont pas leur propre `this` ; `bind(obj)` fixe `this`.
