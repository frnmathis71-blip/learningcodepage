---
number: 9
title: "Gérer les erreurs"
chapter: "Programmation orientée objet et robustesse"
description: "throw, try / catch / finally, erreurs personnalisées, et quand renvoyer plutôt que lever."
concepts: [js.throw, js.try-catch, js.finally, js.custom-errors, js.error-handling-strategy]
requires: [08-classes]
estimatedMinutes: 35
---

## Pourquoi gérer les erreurs ?

Un programme rencontre forcément des situations anormales : un titre vide,
un fichier JSON abîmé, un serveur qui ne répond pas. Deux mauvaises réactions
sont possibles : **planter** (l'utilisateur voit une page blanche), ou
**ignorer** le problème (les données deviennent fausses en silence). Gérer
les erreurs, c'est **signaler** clairement le problème à l'endroit où il est
détecté, et le **traiter** à l'endroit où on sait quoi faire.

## Lever une erreur : `throw`

```js
function validateTitle(title) {
  if (title.trim() === "") {
    throw new Error("Le titre est obligatoire");   // arrête la fonction immédiatement
  }
  return title.trim();
}
```

`throw` interrompt la fonction **et toutes celles qui l'ont appelée**,
jusqu'à ce qu'un `try/catch` attrape l'erreur. S'il n'y en a aucun, le
programme s'arrête (c'est le message rouge « Erreur à l'exécution »).

## Attraper une erreur : `try` / `catch` / `finally`

```js
try {
  const title = validateTitle("   ");
  console.log("Titre valide :", title);   // jamais exécuté
} catch (error) {
  console.log("Problème :", error.message); // Problème : Le titre est obligatoire
} finally {
  console.log("Toujours exécuté, erreur ou pas");
}
```

- `try` : le code « risqué » ;
- `catch (error)` : exécuté seulement si une erreur est levée ; `error.message` contient le message ;
- `finally` (facultatif) : exécuté **dans tous les cas** (fermer un chargement, une connexion…).

> [!PHP]
> Exactement le même fonctionnement qu'en PHP : `throw new Exception("…")`
> devient `throw new Error("…")`, et `$e->getMessage()` devient
> `error.message`. Différence : en JavaScript, un seul `catch` (pas de
> `catch (TypeError $e)` par type) : on teste le type dans le bloc.

## Des erreurs personnalisées

Pour distinguer les erreurs « attendues » (une saisie invalide) des bugs, on
crée ses propres classes d'erreur en **héritant** d'`Error` (leçon 8) :

```js
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

try {
  throw new ValidationError("Titre trop long");
} catch (error) {
  if (error instanceof ValidationError) {
    console.log("Saisie à corriger :", error.message);  // on prévient l'utilisateur
  } else {
    throw error;    // autre chose (un bug ?) : on ne l'avale pas, on le relance
  }
}
```

> [!PIEGE]
> **Un `catch` vide** (`catch (e) {}`) fait disparaître les erreurs, y compris
> les vrais bugs : le programme continue avec des données fausses, et vous ne
> saurez jamais pourquoi. Traitez l'erreur, affichez-la, ou relancez-la.

## Des erreurs venues du langage

Certaines fonctions lèvent elles-mêmes des erreurs. La plus courante :

```js
try {
  JSON.parse("{ pas du json }");
} catch (error) {
  console.log(error.name);   // SyntaxError
}
```

## Lever ou renvoyer ?

Lever une erreur n'est pas toujours le meilleur choix. Une règle simple :

| Situation | Réaction |
|---|---|
| Un cas **anormal**, que l'appelant doit traiter (donnée invalide, serveur en panne) | `throw` |
| Un cas **normal** (une recherche sans résultat) | renvoyer `undefined`, `null` ou `[]` |
| On veut tout traiter sans `try` chez l'appelant | renvoyer un objet `{ ok: true, value }` / `{ ok: false, error }` |

## Mini-résumé

> [!RESUME]
> - `throw new Error("message")` arrête l'exécution jusqu'au `catch` le plus proche.
> - `try { … } catch (error) { … } finally { … }` ; le message est dans `error.message`.
> - Erreurs personnalisées : `class XError extends Error`, puis `instanceof` dans le `catch`.
> - Jamais de `catch` vide : on traite, on affiche ou on relance.
