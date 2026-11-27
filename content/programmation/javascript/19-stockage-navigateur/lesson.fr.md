---
number: 19
title: "Le stockage dans le navigateur"
chapter: "JavaScript dans un vrai projet"
description: "Garder des données entre deux visites : localStorage, JSON, données abîmées, versions."
concepts: [js.local-storage, js.json, js.defensive-parsing, js.storage-versioning, js.preferences]
requires: [18-evenements-et-formulaires]
estimatedMinutes: 35
---

## Pourquoi stocker dans le navigateur ?

Rechargez la page TaskFlow de la leçon 18 : toutes vos tâches disparaissent.
Les variables JavaScript vivent en **mémoire**, et la mémoire est vidée à
chaque rechargement. Pour garder des données **entre deux visites** sans
serveur, le navigateur offre le **`localStorage`** : un petit espace de
stockage (environ 5 Mo) propre à chaque site.

C'est exactement ce que fait ce site pour votre progression quand vous
n'êtes pas connecté (le fichier `front/src/lib/storage.ts`).

## Les quatre méthodes

```js
localStorage.setItem("theme", "sombre");     // enregistrer (clé, valeur)
localStorage.getItem("theme");               // "sombre"  (ou null si la clé n'existe pas)
localStorage.removeItem("theme");            // supprimer une clé
localStorage.clear();                        // tout supprimer (à éviter !)
```

> [!PIEGE]
> `localStorage` ne stocke que du **texte**. Un tableau ou un objet doit être
> converti en JSON (leçon 6) :
>
> ```js
> localStorage.setItem("tasks", tasks);                  // ❌ enregistre "[object Object]"
> localStorage.setItem("tasks", JSON.stringify(tasks));  // ✅
> const back = JSON.parse(localStorage.getItem("tasks"));
> ```

> [!PHP]
> Ne confondez pas avec la **session** PHP (`$_SESSION`), stockée **sur le
> serveur**. `localStorage` est **dans le navigateur** de l'utilisateur : il
> peut le lire, le modifier, l'effacer. On n'y met **jamais** de mot de passe
> ni de donnée sensible.

## Lire de façon défensive

Une donnée stockée peut être **absente** (première visite), **abîmée**
(modifiée à la main, coupure pendant l'écriture) ou dans un **ancien format**.
Une bonne fonction de lecture ne plante jamais :

```js
function loadTasks() {
  const raw = localStorage.getItem("taskflow:v1");
  if (raw === null) return [];             // première visite
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : []; // format inattendu
  } catch {
    return [];                              // JSON abîmé
  }
}
```

> [!ASTUCE]
> Mettez une **version** dans le nom de la clé (`taskflow:v1`). Le jour où le
> format des tâches change, vous passerez à `taskflow:v2` sans risquer de
> relire de vieilles données incompatibles. Ce site fait pareil (`lc:v1:`).

> [!NOTE]
> Dans les exercices, le code s'exécute dans une page isolée (pour votre
> sécurité), où le vrai `localStorage` est interdit. L'exercice fournit un
> `localStorage` **simulé**, qui s'utilise exactement de la même façon.

## Mini-résumé

> [!RESUME]
> - `localStorage` garde des données entre les visites, propres à chaque site (~5 Mo).
> - `setItem`, `getItem` (→ `null` si absent), `removeItem`.
> - Uniquement du texte : `JSON.stringify` pour écrire, `JSON.parse` pour lire.
> - Lecture défensive : clé absente, JSON abîmé, mauvais format → valeur par défaut.
> - Pas de données sensibles ; une version dans le nom de la clé.
