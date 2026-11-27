---
number: 3
title: "Les boucles"
chapter: "Les bases de JavaScript"
description: "Répéter des instructions avec while, for et for…of, et parcourir un premier tableau."
concepts: [js.while, js.for, js.for-of, js.arrays-intro, js.break-continue]
requires: [02-operateurs-et-conditions]
estimatedMinutes: 30
---

## Pourquoi des boucles ?

Une liste de tâches peut en contenir 3 ou 3 000. Pour compter celles qui sont
terminées ou additionner leurs durées, on ne va pas écrire une ligne par
tâche : on **répète** la même instruction pour chaque élément. C'est le rôle
des boucles.

## Un premier tableau

Pour avoir quelque chose à parcourir, il faut une liste. En JavaScript, un
**tableau** s'écrit entre crochets, comme en PHP :

```js
const durations = [30, 15, 45];   // trois durées en minutes

console.log(durations[0]);        // 30  : le premier élément est à l'indice 0
console.log(durations[2]);        // 45  : le dernier, à l'indice 2
console.log(durations.length);    // 3   : le nombre d'éléments
console.log(durations[3]);        // undefined : il n'y a rien à l'indice 3
```

> [!PHP]
> | PHP | JavaScript |
> |---|---|
> | `$durations = [30, 15, 45];` | `const durations = [30, 15, 45];` |
> | `count($durations)` | `durations.length` |
> | `$durations[] = 20;` | `durations.push(20);` |
>
> On verra les tableaux en détail dans la leçon 5.

## `while` : tant que…

`while` répète son bloc **tant que** la condition est vraie.

```js
let countdown = 3;
while (countdown > 0) {
  console.log(countdown);
  countdown--;              // indispensable : sinon la condition reste vraie pour toujours
}
console.log("Partez !");
// 3, 2, 1, Partez !
```

> [!PIEGE]
> **La boucle infinie.** Si rien dans la boucle ne rend la condition fausse,
> elle ne s'arrête jamais et le programme se fige. Sur ce site, votre code est
> automatiquement arrêté au bout de quelques secondes, avec le message
> « Délai dépassé ». Dans un vrai navigateur, l'onglet se bloquerait.

## `for` : la boucle à compteur

`for` regroupe sur une ligne les trois éléments d'une boucle à compteur :
départ, condition, et pas.

```js
//   départ      condition                pas
for (let i = 0; i < durations.length; i++) {
  console.log(`Tâche ${i} : ${durations[i]} min`);
}
// Tâche 0 : 30 min
// Tâche 1 : 15 min
// Tâche 2 : 45 min
```

C'est exactement le `for` de PHP, avec `let i` au lieu de `$i`.

## `for…of` : pour chaque élément

Quand on n'a pas besoin de l'indice, `for…of` est plus simple et plus sûr :

```js
let total = 0;
for (const minutes of durations) {
  total += minutes;
}
console.log(total);   // 90
```

> [!PHP]
> `for (const minutes of durations)` est l'équivalent de
> `foreach ($durations as $minutes)`. Attention à l'ordre : en JavaScript,
> la variable vient **avant** `of`.

> [!PIEGE]
> Il existe aussi `for…in`, qui ressemble beaucoup mais parcourt les
> **indices** (sous forme de textes `"0"`, `"1"`…), pas les valeurs. Pour un
> tableau, utilisez toujours `for…of`.

## `break` et `continue`

- `break` sort immédiatement de la boucle ;
- `continue` passe directement au tour suivant.

```js
const priorities = [3, 2, 1, 3];
for (let i = 0; i < priorities.length; i++) {
  if (priorities[i] === 1) {
    console.log(`Première tâche urgente à l'indice ${i}`);   // indice 2
    break;   // inutile de continuer à chercher
  }
}
```

À l'intérieur d'une **fonction**, on peut aussi utiliser `return` dans la
boucle : il sort de la boucle **et** de la fonction d'un coup.

## Pièges courants

> [!PIEGE]
> **L'erreur « d'un de trop ».** Un tableau de 3 éléments a les indices 0, 1
> et 2. La condition doit être `i < tableau.length`, et non `<=` : sinon on lit
> `tableau[3]`, qui vaut `undefined`, et un calcul comme `total + undefined`
> donne `NaN` (*Not a Number*).

> [!ASTUCE]
> Préférez `for…of` dès que l'indice ne sert à rien : pas de compteur à gérer,
> donc pas d'erreur « d'un de trop » possible.

## Mini-résumé

> [!RESUME]
> - Un tableau : `[a, b, c]`, indices à partir de 0, taille avec `.length`.
> - `while (condition)` répète tant que c'est vrai ; attention aux boucles infinies.
> - `for (let i = 0; i < t.length; i++)` quand on a besoin de l'indice.
> - `for (const x of t)` pour parcourir les valeurs (le `foreach` de PHP).
> - `break` sort de la boucle, `continue` passe au tour suivant, `return` sort de la fonction.
