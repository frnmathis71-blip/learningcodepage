---
number: 16
title: "Les modules : import et export"
chapter: "JavaScript dans un vrai projet"
description: "Découper un projet en fichiers : export nommé, export par défaut, import, et pourquoi c'est indispensable."
concepts: [js.modules, js.named-export, js.default-export, js.import, js.module-scope]
requires: [15-recapitulatif-taskflow-2]
estimatedMinutes: 30
---

## Pourquoi des modules ?

TaskFlow 2.0 tient en un seul fichier de 150 lignes. Une vraie application en
compte des **milliers** : impossible de tout mettre au même endroit. On
découpe donc le code en **modules** : un fichier = un module, avec une
responsabilité claire (`format.js` pour l'affichage, `api.js` pour le serveur,
`store.js` pour les données…).

Chaque module :

- a sa **propre portée** : ses variables ne « fuient » pas dans les autres fichiers ;
- choisit ce qu'il **exporte** (rend visible) ;
- **importe** ce dont il a besoin, explicitement.

> [!PHP]
> C'est l'équivalent de `require`/`include` + `namespace` + `use` en PHP, en
> plus strict : en JavaScript, **rien** n'est visible d'un fichier à l'autre
> sans `export` et `import`.

## Exporter

```js
// format.js

// Export NOMMÉ : on peut en avoir autant qu'on veut.
export function formatDuration(minutes) {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
}

export const MAX_TITLE_LENGTH = 50;

// Fonction interne : PAS exportée, invisible depuis les autres fichiers.
function pad(n) {
  return String(n).padStart(2, "0");
}

// Export PAR DÉFAUT : un seul par fichier, la « chose principale » du module.
export default function slugify(text) {
  /* … */
}
```

## Importer

```js
// main.js
import slugify, { formatDuration, MAX_TITLE_LENGTH } from "./format.js";
//     ↑ export par défaut (nom libre)   ↑ exports nommés (mêmes noms, entre accolades)

console.log(formatDuration(90));   // "1 h 30"
```

- Le chemin commence par `./` (même dossier) ou `../` (dossier parent) pour
  vos propres fichiers.
- On peut **renommer** un import nommé : `import { formatDuration as fmt } from "./format.js";`.
- Ou tout importer d'un coup : `import * as format from "./format.js";` puis `format.formatDuration(90)`.

> [!PIEGE]
> **Accolades ou pas ?** Export nommé → **avec** accolades et le **même nom**
> ; export par défaut → **sans** accolades, nom au choix. Mélanger les deux
> est l'erreur la plus fréquente (`import { slugify }` alors que c'est un
> export par défaut donne `undefined`).

> [!ASTUCE]
> Préférez les **exports nommés** : les éditeurs les complètent
> automatiquement, et un renommage reste cohérent dans tout le projet.
> Réservez l'export par défaut à la classe ou fonction principale du fichier.

## Dans le navigateur et dans les outils

Dans une page HTML, on charge un module avec `<script type="module" src="main.js">`.
En pratique, les projets utilisent un **outil de build** (comme **Vite**, qui
construit ce site !) : il suit les `import`, regroupe et optimise tous les
fichiers. C'est ce que fait la commande `npm run build`.

## Mini-résumé

> [!RESUME]
> - Un fichier = un module, avec sa propre portée ; rien n'est visible sans `export`.
> - `export function f`, `export const X` (nommés) ; `export default` (un seul).
> - `import def, { a, b } from "./fichier.js"` : sans accolades pour le défaut, avec pour les nommés.
> - Les vrais projets utilisent un outil de build (Vite) qui assemble les modules.
