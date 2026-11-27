---
number: 15
title: "Récapitulatif : TaskFlow 2.0"
chapter: "JavaScript asynchrone"
description: "Une classe, des erreurs personnalisées, une API asynchrone : la version 2.0 de TaskFlow."
concepts: [js.classes, js.private-fields, js.custom-errors, js.async-functions, js.fetch, js.dependency-injection]
requires: [14-async-await-fetch]
estimatedMinutes: 50
---

## Pourquoi ce récapitulatif ?

TaskFlow 1.0 (leçon 7) était un ensemble de fonctions pures sur un tableau.
Depuis, vous avez appris les **classes**, les **erreurs**, le **texte**, les
**closures** et l'**asynchrone**. TaskFlow 2.0 les réunit, avec
l'architecture d'une vraie application qui parle à un serveur.

## L'architecture de TaskFlow 2.0

```text
                 ┌────────────────────────── TaskStore ──────────────────────────┐
  interface  ──► │ add(), toggle(), remove(), search(), stats                    │
  (plus tard)    │ #tasks (privé)          ValidationError si saisie invalide    │
                 │ load() / save()  ──►  api.get / api.put  (asynchrones)        │
                 └───────────────────────────────┬───────────────────────────────┘
                                                 │  injection de dépendance
                                     vraie API PHP (fetch)  ou  faux serveur (tests)
```

- **`TaskStore`** est la seule classe qui détient les tâches (champ privé).
- Les **saisies invalides** lèvent une `ValidationError` : l'interface pourra
  afficher le message.
- Le **stockage** est délégué à un objet `api` reçu dans le constructeur :
  en production, il utilisera `fetch` vers votre API PHP ; dans les tests, un
  faux serveur en mémoire.

## Rappels utiles

| Besoin | Outil | Leçon |
|---|---|---|
| Garder les tâches privées | `#tasks` | 8 |
| Refuser un titre vide | `throw new ValidationError(…)` | 9 |
| Nettoyer et chercher du texte | `trim`, `toLowerCase`, `includes` | 10 |
| Des données parfois absentes | `?.`, `??` | 11 |
| Attendre le serveur | `async` / `await`, `try/catch` | 13–14 |

> [!PIEGE]
> Une méthode `async` renvoie une **promesse** : `store.load()` sans `await`
> ne charge rien « tout de suite ». Pensez à `await store.load()`.

> [!ASTUCE]
> Les accesseurs (`get stats`) recalculent la valeur à chaque lecture : pas
> besoin de tenir des compteurs à jour à la main, ils ne peuvent jamais être
> faux.

## Mini-résumé

> [!RESUME]
> - Une classe qui protège ses données et expose des méthodes claires.
> - Des erreurs personnalisées pour les saisies, propagées jusqu'à l'interface.
> - Un stockage asynchrone injecté : le même code marche avec la vraie API et avec un faux serveur.
