---
number: 17
title: "Le DOM : lire et modifier une page"
chapter: "JavaScript dans un vrai projet"
description: "Trouver des éléments, changer leur texte et leurs classes, en créer de nouveaux, et le piège de innerHTML."
concepts: [js.dom, js.query-selector, js.text-content, js.class-list, js.create-element, js.dataset, js.xss]
requires: [16-modules]
estimatedMinutes: 40
---

## Pourquoi le DOM ?

Jusqu'ici, votre code affichait ses résultats dans la console. Mais
l'utilisateur, lui, voit une **page web**. Quand le navigateur lit le HTML, il
construit en mémoire un **arbre d'objets**, un objet par balise : c'est le
**DOM** (*Document Object Model*). JavaScript peut lire et modifier cet arbre,
et **la page se met à jour immédiatement**. C'est ainsi que fonctionnent
toutes les applications web (y compris ce site).

```text
document
└─ body
   ├─ h1          "TaskFlow"
   ├─ p#summary   "Chargement…"
   └─ ul#task-list
      ├─ li       "Lire"
      └─ li       "Coder"
```

> [!PHP]
> En PHP, on **génère** le HTML côté serveur, puis la page est envoyée et
> figée. Avec le DOM, on modifie la page **déjà affichée**, dans le navigateur,
> sans la recharger.

## Trouver des éléments

```js
const title = document.querySelector("h1");          // le PREMIER élément qui correspond
const list = document.querySelector("#task-list");   // par id (#)
const urgent = document.querySelectorAll(".urgent"); // TOUS les éléments (classe .)
```

`querySelector` utilise les **sélecteurs CSS** que vous connaissez : `#id`,
`.classe`, `ul li`, `[data-id="3"]`… Il renvoie `null` si rien ne correspond.

## Modifier le texte, les classes, les attributs

```js
const summary = document.querySelector("#summary");
summary.textContent = "3 tâches à faire";     // remplace le texte

summary.classList.add("important");           // ajoute une classe CSS
summary.classList.remove("important");
summary.classList.toggle("done", true);       // ajoute (true) ou retire (false)

summary.setAttribute("title", "Résumé");      // un attribut quelconque
summary.dataset.count = "3";                  // attribut data-count="3"
summary.style.color = "crimson";              // style en ligne (à éviter : préférez les classes)
```

## Créer et ajouter des éléments

```js
const li = document.createElement("li");      // 1. créer
li.textContent = "Nouvelle tâche";            // 2. remplir
li.dataset.id = "4";
li.classList.add("urgent");
list.append(li);                              // 3. insérer dans la page (à la fin)

list.replaceChildren();                       // vider la liste
li.remove();                                  // retirer un élément
```

## Le piège de `innerHTML`

`innerHTML` permet d'écrire du HTML d'un coup. C'est tentant… et dangereux :

> [!PIEGE]
> **Faille XSS.** Si le texte vient de l'utilisateur, il peut contenir du
> HTML, voire du code :
>
> ```js
> const title = '<img src=x onerror="alert(\'piraté\')">';
> li.innerHTML = title;     // ❌ le navigateur EXÉCUTE le code de l'attaquant
> li.textContent = title;   // ✅ affiché tel quel, comme du texte
> ```
>
> Règle : **`textContent` pour toute donnée**, `innerHTML` uniquement pour du
> HTML **écrit par vous**, sans aucune donnée extérieure.

> [!PHP]
> C'est le même danger qu'oublier `htmlspecialchars()` en PHP. `textContent`
> fait cet échappement automatiquement.

## Où s'exécute le code des exercices ?

Dans les exercices DOM, votre code s'exécute dans une **vraie page**, affichée
dans le panneau **Aperçu**. Après « Exécuter », vous pouvez interagir avec
elle. Le HTML de départ (`page.html`) est affiché dans l'énoncé.

## Mini-résumé

> [!RESUME]
> - Le DOM est l'arbre des éléments de la page ; le modifier met la page à jour.
> - `querySelector` / `querySelectorAll` avec des sélecteurs CSS.
> - `textContent`, `classList`, `dataset`, `setAttribute` pour modifier.
> - `createElement` puis `append` pour ajouter ; `replaceChildren()` pour vider.
> - Jamais de données dans `innerHTML` (faille XSS) : `textContent`.
