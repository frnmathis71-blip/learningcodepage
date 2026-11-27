---
number: 2
title: "Opérateurs et conditions"
chapter: "Les bases de JavaScript"
description: "Calculer, comparer avec ===, combiner avec && et ||, et décider avec if, le ternaire et switch."
concepts: [js.operators, js.strict-equality, js.truthy-falsy, js.if-else, js.ternary, js.switch, js.nullish]
requires: [01-variables-et-types]
estimatedMinutes: 30
---

## Pourquoi c'est important

Un programme passe son temps à **décider** : la tâche est-elle en retard ?
L'utilisateur est-il connecté ? Pour décider, il faut **comparer** des
valeurs. Et c'est justement là que JavaScript réserve des surprises, même à
ceux qui connaissent PHP.

## Calculer

```js
console.log(7 + 2);    // 9   addition
console.log(7 - 2);    // 5   soustraction
console.log(7 * 2);    // 14  multiplication
console.log(7 / 2);    // 3.5 division (toujours décimale si besoin)
console.log(7 % 2);    // 1   reste de la division (modulo)
console.log(2 ** 3);   // 8   puissance

let points = 10;
points += 5;           // raccourci de points = points + 5  → 15
points++;              // ajoute 1                         → 16
```

Comme en PHP, sauf le `+` qui colle les textes (voir leçon 1).

## Comparer : toujours `===`

```js
console.log(5 > 3);     // true
console.log(5 <= 3);    // false
console.log(5 === 5);   // true   égalité STRICTE (valeur ET type)
console.log(5 !== 3);   // true   différence stricte
```

Il existe aussi `==` (égalité « souple »), qui **convertit** les valeurs avant
de comparer. Résultat : des comparaisons absurdes deviennent vraies.

```js
console.log(1 == "1");     // true  😬 le texte "1" est converti en nombre
console.log(0 == "");      // true  😬
console.log(1 === "1");    // false ✅ un nombre n'est pas un texte
```

> [!PHP]
> C'est exactement comme en PHP : `==` compare de façon souple et `===`
> compare aussi le type. La règle est la même dans les deux langages :
> **utilisez toujours `===` et `!==`**.

## Combiner des conditions : `&&`, `||`, `!`

```js
const priority = 1;
const isDone = false;

console.log(priority === 1 && !isDone);   // true : « ET » — les deux doivent être vrais
console.log(priority === 3 || isDone);    // false : « OU » — au moins un doit être vrai
console.log(!isDone);                     // true : « NON » — inverse
```

PHP accepte aussi `and` et `or` ; JavaScript, **uniquement** `&&` et `||`.

## Vrai ou faux ? Les valeurs « truthy » et « falsy »

Dans un `if`, JavaScript accepte **n'importe quelle valeur** et la convertit
en vrai ou faux. Seules **six valeurs** sont considérées comme fausses
(*falsy*) :

```js
false, 0, "", null, undefined, NaN   // falsy : tout le reste est « truthy »
```

> [!PIEGE]
> **Deux différences avec PHP qui piègent tout le monde :**
>
> | Valeur | PHP | JavaScript |
> |---|---|---|
> | `"0"` (le texte zéro) | faux | **vrai** (c'est un texte non vide) |
> | `[]` (tableau vide) | faux | **vrai** (c'est un objet) |
>
> Pour tester qu'un tableau est vide en JavaScript : `liste.length === 0`.

## Décider : `if`, `else if`, `else`

La syntaxe est celle de PHP, à un détail près : on écrit `else if` en deux
mots (pas de `elseif`).

```js
const minutes = 45;

if (minutes < 15) {
  console.log("Tâche rapide");
} else if (minutes < 60) {
  console.log("Tâche moyenne");   // ← affiché
} else {
  console.log("Grosse tâche");
}
```

## Le ternaire : un `if` en une ligne

`condition ? valeurSiVrai : valeurSiFaux` — pratique pour choisir une valeur.

```js
const isDone = true;
const icon = isDone ? "✅" : "⬜";
console.log(icon);   // ✅
```

## `switch` : comparer une valeur à plusieurs cas

```js
function dayName(day) {
  switch (day) {
    case 1:
      return "lundi";
    case 2:
      return "mardi";
    default:            // aucun cas ne correspond
      return "autre jour";
  }
}
```

> [!NOTE]
> `switch` compare avec `===` en JavaScript (en PHP, avec `==`). Si on n'utilise
> pas `return`, il faut terminer chaque cas par `break;`, sinon l'exécution
> « tombe » dans le cas suivant.

## Une valeur par défaut : `||` et `??`

```js
const title = "";
console.log(title || "(sans titre)");   // "(sans titre)" : "" est falsy

const delay = 0;
console.log(delay || 10);   // 10  😬 0 est falsy, il a été remplacé !
console.log(delay ?? 10);   // 0   ✅ ?? ne remplace que null et undefined
```

> [!PHP]
> `??` existe aussi en PHP, avec le même sens : « si c'est `null` (ou
> indéfini), prends la valeur de droite ».

## Pièges courants

> [!PIEGE]
> **`=` au lieu de `===`.** `if (priority = 1)` n'est pas une comparaison :
> c'est une affectation, qui met 1 dans `priority` et vaut… toujours vrai.

> [!ASTUCE]
> Préférez `??` à `||` pour une valeur par défaut quand `0` ou `""` sont des
> valeurs valables.

## Mini-résumé

> [!RESUME]
> - Comparez toujours avec `===` et `!==`, jamais `==`.
> - `&&` (et), `||` (ou), `!` (non) combinent des conditions.
> - Falsy : `false`, `0`, `""`, `null`, `undefined`, `NaN`. Attention, `"0"` et `[]` sont vrais en JS.
> - `if / else if / else`, ternaire `a ? b : c`, `switch` (qui compare avec `===`).
> - `??` donne une valeur par défaut seulement pour `null` et `undefined`.
