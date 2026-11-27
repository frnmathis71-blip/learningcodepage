---
number: 4
title: "Les fonctions"
chapter: "Les bases de JavaScript"
description: "Déclarer, appeler, paramètres par défaut, fonctions fléchées, portée, et fonctions passées en paramètre."
concepts: [js.function-declaration, js.arrow-functions, js.default-parameters, js.scope, js.callbacks]
requires: [03-boucles]
estimatedMinutes: 35
---

## Pourquoi des fonctions ?

Dès qu'un même calcul revient plusieurs fois (formater une durée, vérifier
une priorité…), on le range dans une **fonction** : on l'écrit une fois, on
lui donne un nom clair, et on l'appelle partout. Si un bug apparaît, on le
corrige à un seul endroit.

En JavaScript, les fonctions ont une particularité très importante : ce sont
des **valeurs** comme les autres. On peut les ranger dans une variable, et
même les **donner à une autre fonction**. C'est la base de tout le JavaScript
moderne (et des méthodes de tableaux de la leçon 5).

## Déclarer et appeler une fonction

Vous l'avez déjà vu : c'est presque du PHP, sans les `$`.

```js
// Déclaration : un nom, des paramètres, un corps
function add(a, b) {
  return a + b;          // return renvoie le résultat ET arrête la fonction
}

console.log(add(2, 3));  // 5   ← appel avec deux arguments
```

> [!PIEGE]
> Une fonction **sans `return`** renvoie `undefined`. Si votre fonction
> « ne renvoie rien » alors qu'elle devrait, vérifiez que chaque chemin (if,
> else…) se termine bien par un `return`.

## Paramètres par défaut

On peut donner une valeur par défaut à un paramètre, utilisée si l'argument
est absent (ou vaut `undefined`) :

```js
function createLabel(title, priority = 2) {
  return `${title} (priorité ${priority})`;
}

console.log(createLabel("Lire"));       // Lire (priorité 2)
console.log(createLabel("Coder", 1));   // Coder (priorité 1)
```

> [!PHP]
> Même syntaxe qu'en PHP : `function createLabel($title, $priority = 2)`.
> Différence : en JavaScript, appeler une fonction avec **trop peu**
> d'arguments ne provoque **aucune erreur** : les paramètres manquants valent
> simplement `undefined`. (TypeScript, lui, le signalera.)

## Les fonctions fléchées `=>`

Une écriture plus courte, très utilisée :

```js
// Fonction « classique » rangée dans une variable
const double = function (n) {
  return n * 2;
};

// La même, en fonction fléchée
const doubleArrow = (n) => {
  return n * 2;
};

// Encore plus courte : si le corps est UNE expression, on retire { } et return
const doubleShort = (n) => n * 2;

console.log(doubleShort(21));   // 42
```

Les trois font exactement la même chose. On utilise surtout la forme courte
pour les **petites fonctions**, en particulier quand on les passe à une autre
fonction.

> [!PIEGE]
> Avec les accolades, le `return` redevient **obligatoire** :
> `(n) => { n * 2 }` renvoie `undefined` ! Soit on écrit `(n) => n * 2`, soit
> `(n) => { return n * 2; }`.

> [!PHP]
> PHP 7.4 a aussi ses fonctions fléchées : `fn($n) => $n * 2`. En
> JavaScript, pas de mot-clé `fn` : juste `(n) => n * 2`.

## La portée : où une variable existe-t-elle ?

Une variable déclarée avec `let` ou `const` n'existe **que dans le bloc `{ }`**
où elle est déclarée (et ses sous-blocs).

```js
const appName = "TaskFlow";       // portée globale : visible partout

function greet() {
  const message = `Bienvenue dans ${appName}`;  // ✅ on voit appName
  return message;
}

console.log(greet());
console.log(message);   // ❌ ReferenceError : message n'existe que dans greet
```

> [!PHP]
> Grosse différence avec PHP : en PHP, une fonction **ne voit pas** les
> variables extérieures (il faut `global` ou `use`). En JavaScript, une
> fonction **voit** les variables des blocs qui l'entourent.

## Des fonctions passées en paramètre (callbacks)

Puisqu'une fonction est une valeur, on peut la donner à une autre fonction,
qui l'appellera quand elle en aura besoin. On parle de **callback** (« fonction
de rappel »).

```js
// applyTwice reçoit une valeur et une FONCTION, et l'applique deux fois
function applyTwice(value, fn) {
  return fn(fn(value));
}

console.log(applyTwice(3, (n) => n * 2));    // 12  (3 → 6 → 12)
console.log(applyTwice("a", (s) => s + "!")); // a!!
```

C'est exactement ainsi que fonctionnent `setTimeout(fn, 1000)`, ou les
méthodes `map` et `filter` que vous verrez à la leçon suivante.

> [!ASTUCE]
> Donnez des noms de fonctions qui commencent par un **verbe** : `formatDuration`,
> `isLong`, `createTask`. Et une fonction = **une** responsabilité : si son
> nom contient « et », c'est souvent qu'il faut la découper.

## Mini-résumé

> [!RESUME]
> - `function nom(a, b = 2) { return ...; }` : sans `return`, le résultat est `undefined`.
> - Fonction fléchée : `(n) => n * 2` ; avec `{ }`, le `return` est obligatoire.
> - Les variables `let`/`const` vivent dans leur bloc ; une fonction voit les variables qui l'entourent.
> - Une fonction est une valeur : on peut la passer à une autre fonction (callback).
