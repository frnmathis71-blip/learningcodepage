---
number: 1
title: "Console, variables et types de base"
chapter: "Les bases de JavaScript"
description: "Afficher des valeurs, let et const, nombres, textes, booléens, et une première fonction."
concepts: [js.console, js.let-const, js.primitive-types, js.template-literals, js.functions-intro]
requires: []
estimatedMinutes: 25
---

## Pourquoi apprendre JavaScript ?

**JavaScript est le seul langage que les navigateurs savent exécuter.** Dès
qu'une page web réagit à un clic, vérifie un formulaire ou se met à jour sans
recharger, c'est du JavaScript. Il tourne aussi côté serveur grâce à
**Node.js**, un peu comme PHP.

Et **TypeScript, c'est du JavaScript auquel on ajoute des types**. Tout ce que
vous apprenez ici servira tel quel en TypeScript. C'est pour ça qu'on commence
par là.

Vous connaissez déjà PHP : bonne nouvelle, les **idées** sont les mêmes
(variables, conditions, boucles, fonctions). Ce parcours se concentre sur ce
qui **change**.

## Afficher une valeur : `console.log`

En PHP, on affiche avec `echo` ou `var_dump`. En JavaScript, on utilise
`console.log(...)`. Sur ce site, le résultat apparaît dans le panneau
**Console**, sous l'éditeur.

```js
console.log("Bonjour !");            // affiche : Bonjour !
console.log("Total :", 42);          // plusieurs valeurs, séparées par un espace
console.log(2 + 3);                  // affiche : 5
```

> [!NOTE]
> Une instruction se termine par un point-virgule `;`, comme en PHP.
> JavaScript tolère qu'on l'oublie, mais prenez l'habitude de le mettre.

## Les variables : `let` et `const`

En PHP, une variable commence par `$`. En JavaScript, **pas de `$`**, mais on
**déclare** la variable avec un mot-clé :

- `const` : la variable ne sera **jamais réassignée** (une « constante ») ;
- `let` : la variable **pourra changer** plus tard.

```js
const appName = "TaskFlow";   // ne changera jamais
let score = 0;                // va évoluer
score = score + 10;           // ✅ autorisé avec let

appName = "Autre";            // ❌ TypeError: Assignment to constant variable.
```

> [!PHP]
> | PHP | JavaScript |
> |---|---|
> | `$score = 0;` | `let score = 0;` |
> | `define('APP', 'TaskFlow');` ou `const APP = ...` | `const appName = "TaskFlow";` |
> | `echo $score;` | `console.log(score);` |
>
> En JavaScript, on nomme les variables en **camelCase** : `taskTitle`,
> `isDone`, `maxPriority`.

> [!ASTUCE]
> Utilisez **`const` par défaut**, et `let` seulement quand la valeur doit
> changer. Le code est plus facile à comprendre : on sait d'un coup d'œil ce
> qui bouge. (Il existe un ancien mot-clé, `var` : ne l'utilisez plus.)

## Les types de base

Chaque valeur a un **type**. L'opérateur `typeof` permet de le connaître :

```js
console.log(typeof 42);          // "number"    (un nombre)
console.log(typeof 3.14);        // "number"    (pas de différence int/float !)
console.log(typeof "café");      // "string"    (du texte)
console.log(typeof true);        // "boolean"   (vrai ou faux)
console.log(typeof undefined);   // "undefined" (pas de valeur)
```

| Type | Exemples | Remarque |
|---|---|---|
| `number` | `42`, `-3`, `3.14` | Un seul type pour les entiers et les décimaux (PHP en a deux : `int` et `float`). |
| `string` | `"texte"`, `'texte'`, `` `texte` `` | Trois façons d'écrire du texte. |
| `boolean` | `true`, `false` | Comme en PHP. |
| `undefined` | `undefined` | Une variable déclarée mais sans valeur. |
| `null` | `null` | « Aucune valeur », mise **volontairement**. |

```js
let notes;                 // déclarée sans valeur
console.log(notes);        // undefined
let deadline = null;       // « pas d'échéance », choisi exprès
```

## Assembler du texte

Il y a deux méthodes. La plus moderne est le **gabarit** (*template literal*),
écrit entre accents graves `` ` `` (touches **AltGr + 7** sur un clavier
français). On y insère une valeur avec `${...}` :

```js
const name = "Ada";
const tasks = 3;
console.log(`Bonjour ${name}, vous avez ${tasks} tâches.`);
// Bonjour Ada, vous avez 3 tâches.
```

L'autre méthode est la **concaténation**, avec le signe `+` :

```js
console.log("Bonjour " + name + " !");   // Bonjour Ada !
```

> [!PIEGE]
> **En PHP, on concatène avec un point `.` ; en JavaScript, avec `+`.** Et `+`
> sert AUSSI à additionner. Si l'un des deux côtés est du texte, JavaScript
> colle au lieu d'additionner :
>
> ```js
> console.log(5 + 1);     // 6
> console.log("5" + 1);   // "51"  ← du texte collé, pas une addition !
> ```
>
> C'est l'un des bugs les plus fréquents en JavaScript, et l'une des raisons
> d'exister de TypeScript.

## Une première fonction

Les fonctions seront détaillées dans la leçon 4, mais vous en aurez besoin
dès maintenant. Bonne nouvelle : elles s'écrivent **presque comme en PHP**,
sans les `$` :

```js
// Déclaration : nom, paramètres entre parenthèses, corps entre accolades
function greet(name) {
  return `Bonjour ${name} !`;   // return renvoie le résultat
}

// Appel
console.log(greet("Ada"));      // Bonjour Ada !
```

> [!PHP]
> En PHP : `function greet($name) { return "Bonjour $name !"; }`.
> En JavaScript : même chose sans `$`, et avec un gabarit `` `${name}` ``
> au lieu de `"$name"`.

## Pièges courants

> [!PIEGE]
> **Oublier `let` ou `const`.** Sur ce site (et dans tout code moderne, en
> « mode strict »), écrire `total = 5;` sans avoir déclaré `total` provoque
> l'erreur `ReferenceError: total is not defined`.

> [!PIEGE]
> **Les décimaux ne sont pas exacts.** `0.1 + 0.2` donne `0.30000000000000004`.
> C'est vrai dans presque tous les langages (PHP aussi). Pour de l'argent, on
> calcule en centimes (nombres entiers).

## Mini-résumé

> [!RESUME]
> - `console.log(...)` affiche des valeurs (l'équivalent de `echo`).
> - `const` pour une valeur qui ne change pas, `let` sinon. Pas de `$`, pas de `var`.
> - Types de base : `number`, `string`, `boolean`, `undefined`, `null` ; `typeof` les révèle.
> - Gabarits `` `Bonjour ${nom}` `` pour assembler du texte ; attention, `+` colle le texte.
> - `function nom(param) { return ...; }` : comme en PHP, sans `$`.
