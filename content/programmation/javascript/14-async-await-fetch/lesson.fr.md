---
number: 14
title: "async / await et fetch"
chapter: "JavaScript asynchrone"
description: "Écrire du code asynchrone qui se lit comme du code normal, et dialoguer avec une API."
concepts: [js.async-functions, js.await, js.async-errors, js.fetch, js.http-status, js.parallel-await, js.dependency-injection]
requires: [13-asynchrone-promesses]
estimatedMinutes: 45
---

## Pourquoi `async` / `await` ?

Les chaînes de `.then()` fonctionnent, mais deviennent vite difficiles à
lire dès qu'il y a des conditions ou des boucles. `async`/`await` permet
d'écrire du code asynchrone **comme du code normal**, de haut en bas.

```js
// Avec then
function loadTitle() {
  return wait(100).then(() => "Lire").then((t) => t.toUpperCase());
}

// Avec async / await : même chose, lisible comme du code synchrone
async function loadTitle2() {
  await wait(100);           // « attends que cette promesse soit tenue »
  const t = "Lire";
  return t.toUpperCase();
}
```

Deux règles :

1. `await` ne s'utilise **que dans une fonction `async`** ;
2. une fonction `async` renvoie **toujours une promesse** (même si on écrit
   `return "LIRE"`, l'appelant reçoit une promesse de `"LIRE"`).

## Les erreurs : `try` / `catch`, comme d'habitude

Une promesse rompue, attendue avec `await`, **lève une erreur** : on la
traite avec le `try/catch` de la leçon 9.

```js
async function safeLoad() {
  try {
    const result = await withTimeout(slowOperation(), 1000);
    return result;
  } catch (error) {
    console.log("Échec :", error.message);
    return null;
  }
}
```

## `fetch` : interroger une API

`fetch(url)` envoie une requête HTTP et renvoie une **promesse de réponse**.

```js
async function loadTasks() {
  const response = await fetch("/api/tasks");   // 1. la réponse (en-têtes, statut)
  if (!response.ok) {                            // 2. le statut HTTP est-il 2xx ?
    throw new Error(`Erreur HTTP ${response.status}`);
  }
  return await response.json();                  // 3. le corps, lu comme du JSON
}
```

> [!PIEGE]
> `fetch` ne lève **pas** d'erreur pour une réponse 404 ou 500 : la
> requête a « réussi » techniquement. Il faut **vérifier `response.ok`**
> soi-même. `fetch` ne lève une erreur que si le réseau est coupé.

> [!PHP]
> Côté serveur, c'est votre API PHP qui répondra : `http_response_code(404)`
> donne `response.status === 404`, et `echo json_encode($tasks)` donne ce que
> lit `response.json()`.

## Séquentiel ou parallèle ?

```js
// Séquentiel : 2 secondes au total si chaque appel dure 1 seconde
const tasks = await loadTasks();
const user = await loadUser();

// Parallèle : 1 seconde au total (les deux requêtes partent ensemble)
const [tasks2, user2] = await Promise.all([loadTasks(), loadUser()]);
```

> [!ASTUCE]
> Utilisez le parallèle (`Promise.all`) quand les requêtes sont
> **indépendantes**, et le séquentiel quand l'une a besoin du résultat de
> l'autre.

## Rendre le code testable : passer `fetch` en paramètre

Dans les exercices (et dans les vrais projets !), on ne veut pas appeler un
vrai serveur à chaque test. On passe donc la fonction de requête **en
paramètre** : en production on donne `fetch`, dans les tests une **fausse**
fonction qui répond instantanément.

```js
async function loadTasks(fetchFn) {
  const response = await fetchFn("/api/tasks");
  // …
}
loadTasks(fetch);          // en vrai
loadTasks(fakeFetch);      // dans un test
```

On appelle cela l'**injection de dépendance**.

## Mini-résumé

> [!RESUME]
> - `async function` renvoie toujours une promesse ; `await` attend une promesse (seulement dans `async`).
> - Une promesse rompue + `await` = une erreur, traitée avec `try/catch`.
> - `fetch` : vérifier `response.ok` (404 et 500 ne lèvent pas d'erreur), puis `await response.json()`.
> - Requêtes indépendantes → `await Promise.all([...])`.
> - Passer `fetch` en paramètre rend le code testable.
