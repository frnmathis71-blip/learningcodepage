---
number: 13
title: "L'asynchrone : minuteurs et promesses"
chapter: "JavaScript asynchrone"
description: "Pourquoi JavaScript n'attend pas, la boucle d'événements, setTimeout, Promise, then/catch, Promise.all."
concepts: [js.async-model, js.event-loop, js.settimeout, js.promises, js.then-catch, js.promise-all, js.promise-race]
requires: [12-closures-et-this]
estimatedMinutes: 45
---

## Pourquoi l'asynchrone ?

Charger des tâches depuis un serveur peut prendre une seconde. Si JavaScript
**attendait** sans rien faire, la page entière serait **gelée** : impossible
de cliquer, de défiler, de taper. JavaScript n'a qu'**un seul fil
d'exécution** : il ne peut faire qu'une chose à la fois.

La solution : les opérations longues sont **asynchrones**. On les lance, on
dit « préviens-moi quand c'est fini », et le programme **continue**.

> [!PHP]
> En PHP, `file_get_contents($url)` **bloque** jusqu'à la réponse : ce n'est
> pas grave, chaque visiteur a son propre processus. Dans un navigateur, il n'y
> a qu'un fil pour toute la page : bloquer, c'est figer l'interface.

## `setTimeout` et l'ordre d'exécution

```js
console.log("1. Avant");
setTimeout(() => console.log("3. Après 1 seconde"), 1000);
console.log("2. Juste après");
// 1. Avant
// 2. Juste après
// 3. Après 1 seconde
```

Même avec un délai de **0**, le callback passe **après** le code en cours :
JavaScript termine toujours ce qu'il est en train de faire, puis regarde sa
**file d'attente** de callbacks prêts. C'est la **boucle d'événements**
(*event loop*).

## Les promesses

Une **promesse** (`Promise`) représente un résultat **à venir**. Elle est
d'abord **en attente**, puis devient soit **tenue** (avec une valeur), soit
**rompue** (avec une erreur).

```js
// Créer une promesse : on reçoit deux fonctions, resolve (réussite) et reject (échec)
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(`attendu ${ms} ms`), ms);
  });
}

// Utiliser une promesse : then (réussite), catch (échec), finally (toujours)
wait(500)
  .then((message) => console.log(message))     // « attendu 500 ms »
  .catch((error) => console.log("Erreur :", error.message))
  .finally(() => console.log("Terminé"));
```

Chaque `then` renvoie une **nouvelle promesse** : on peut **enchaîner** des
étapes, et un seul `catch` à la fin attrape une erreur survenue n'importe où.

```js
wait(100)
  .then(() => 21)                // la valeur renvoyée passe au then suivant
  .then((n) => n * 2)
  .then((n) => console.log(n));  // 42
```

## Plusieurs promesses à la fois

```js
// Promise.all : attend que TOUTES soient tenues (en parallèle), dans l'ordre donné.
// Si UNE échoue, le tout échoue.
Promise.all([wait(300), wait(100)]).then((results) => console.log(results));
// [ "attendu 300 ms", "attendu 100 ms" ]  (au bout de 300 ms, pas 400)

// Promise.race : la PREMIÈRE qui se termine gagne (utile pour un délai maximal).
Promise.race([wait(300), wait(100)]).then((first) => console.log(first));
// "attendu 100 ms"
```

> [!PIEGE]
> **Oublier de renvoyer une promesse.** Une fonction qui lance une opération
> asynchrone sans **renvoyer** sa promesse empêche l'appelant de savoir quand
> elle est finie. Et une promesse rompue sans `catch` produit l'erreur
> « Promesse rejetée non gérée ».

> [!ASTUCE]
> On écrit rarement `new Promise` à la main : la plupart des fonctions
> asynchrones (comme `fetch`) **renvoient déjà** une promesse. Et la leçon
> suivante présente `async`/`await`, une syntaxe bien plus lisible que les
> chaînes de `then`.

## Mini-résumé

> [!RESUME]
> - JavaScript n'a qu'un fil : les opérations longues sont asynchrones pour ne pas figer la page.
> - `setTimeout(fn, ms)` : `fn` passe après le code en cours, même avec 0 ms.
> - `new Promise((resolve, reject) => …)` ; puis `.then`, `.catch`, `.finally`.
> - `Promise.all` attend tout (en parallèle), `Promise.race` garde la première terminée.
