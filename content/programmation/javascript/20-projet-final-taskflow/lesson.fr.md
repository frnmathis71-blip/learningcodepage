---
number: 20
title: "Projet final : TaskFlow, l'application web"
chapter: "JavaScript dans un vrai projet"
description: "Assembler tout le parcours : état, fonctions pures, DOM, événements, stockage."
concepts: [js.application-architecture, js.state, js.pure-functions, js.dom, js.events, js.local-storage]
requires: [19-stockage-navigateur]
estimatedMinutes: 90
---

## Le défi

Depuis la leçon 1, TaskFlow a grandi : des variables, des fonctions, des
tableaux d'objets, une classe, une API, et enfin une page. Ce projet final
assemble **tout** dans une vraie application web, utilisable au quotidien :
ajouter, cocher, supprimer, filtrer, compter… et tout retrouver au prochain
chargement.

Si vous réussissez ce projet sans regarder la solution, vous **savez**
programmer en JavaScript.

## L'architecture recommandée

Toute application web, de TaskFlow à Gmail, suit le même schéma :

```text
   ┌──────────── ÉTAT ────────────┐        ┌──────── AFFICHAGE ────────┐
   │ tasks = [...], filter = "all"│ ─────► │ render() : l'état → le DOM│
   └──────────────▲───────────────┘        └─────────────┬─────────────┘
                  │                                      │
          fonctions pures                         l'utilisateur clique,
     (addTask, toggleTask, …)                       tape, envoie…
                  │                                      │
                  └──────── ÉVÉNEMENTS ◄─────────────────┘
                     update(nouvelÉtat) : save() + render()
```

1. **L'état** : toutes les données dans quelques variables (`tasks`, `filter`).
2. **Les fonctions pures** (leçon 7) calculent un **nouvel état**, sans toucher au DOM.
3. **`render()`** reconstruit l'affichage **entièrement** à partir de l'état.
4. **Les événements** appellent les fonctions pures, puis une seule fonction
   `update` qui **enregistre** (leçon 19) et **réaffiche**.

> [!ASTUCE]
> Ne modifiez **jamais** le DOM « à la main » dans les écouteurs (ajouter un
> `<li>`, changer une classe…) : changez l'**état**, puis appelez `render()`.
> Ainsi, l'affichage ne peut jamais être désynchronisé des données. C'est
> exactement le principe de React.

## Les fonctionnalités attendues

| Fonction | Ce qu'elle fait | Leçons |
|---|---|---|
| Ajouter | formulaire, validation, priorité | 4, 9, 18 |
| Cocher / supprimer | clic sur le titre / sur ✕ (délégation, `closest`) | 6, 18 |
| Filtrer | toutes / à faire / terminées | 5, 7 |
| Effacer les terminées | un bouton | 5 |
| Statistiques | « 1 / 3 terminée(s) (33 %) » | 5, 7 |
| Persistance | tout est retrouvé après rechargement | 19 |
| Sécurité | `textContent`, jamais de données dans `innerHTML` | 17 |

## Méthode de travail

1. Écrivez et testez d'abord les **fonctions pures** (cliquez sur *Vérifier* :
   les premiers tests portent sur elles).
2. Puis `render()`, et vérifiez l'aperçu.
3. Enfin les **événements**, un par un.

> [!PIEGE]
> Dans `render()`, pensez au cas « liste vide » et respectez le filtre actif.
> Et dans la délégation, le clic sur ✕ est **aussi** un clic sur le `<li>` :
> testez le bouton **avant** le reste.

## Et après ?

- **TypeScript** : le parcours suivant reprend ce code pour le **typer**.
  TypeScript vous dira, avant même d'exécuter, si une tâche a oublié un champ.
- **React** : la même architecture (état → affichage), en plus confortable.
- **Votre API PHP** : remplacer `localStorage` par des appels `fetch` (leçon 14).

## Mini-résumé

> [!RESUME]
> - État (données) → `render()` (affichage) ; événements → nouvel état → `update()`.
> - Fonctions pures pour la logique, testables sans page.
> - Une seule fonction qui enregistre et réaffiche : jamais de désynchronisation.
> - Vous avez parcouru tout le JavaScript fondamental : bravo !
