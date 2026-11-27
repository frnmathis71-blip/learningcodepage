---
number: 18
title: "Événements et formulaires"
chapter: "JavaScript dans un vrai projet"
description: "Réagir aux clics et à la saisie : addEventListener, l'objet événement, preventDefault, délégation."
concepts: [js.events, js.add-event-listener, js.event-object, js.prevent-default, js.forms, js.event-delegation]
requires: [17-dom]
estimatedMinutes: 45
---

## Pourquoi les événements ?

Une page interactive **réagit** : un clic coche une tâche, une touche lance
une recherche, un formulaire ajoute un élément. Le navigateur émet un
**événement** à chaque action de l'utilisateur ; votre code s'y **abonne**
avec une fonction (un callback, leçon 4) appelée à chaque fois.

## Écouter un événement

```js
const button = document.querySelector("#hello");

button.addEventListener("click", (event) => {
  console.log("Cliqué !", event.target);   // event.target : l'élément cliqué
});
```

Événements courants : `click`, `input` (à chaque frappe), `change` (valeur
validée), `submit` (formulaire envoyé), `keydown` (touche enfoncée).

> [!PIEGE]
> On passe la **fonction**, on ne l'**appelle** pas :
> `addEventListener("click", save)` ✅ ; `addEventListener("click", save())` ❌
> appelle `save` tout de suite et abonne… son résultat.

> [!ASTUCE]
> Évitez les attributs HTML `onclick="…"` : ils mélangent HTML et JavaScript,
> et sont bloqués par les politiques de sécurité (CSP) comme celle de ce site.
> `addEventListener` est la bonne méthode.

## Les formulaires

Par défaut, envoyer un formulaire **recharge la page** (le navigateur
l'envoie au serveur, comme en PHP). Dans une application JavaScript, on
**empêche** ce comportement et on traite les données soi-même :

```js
const form = document.querySelector("#add-form");
const input = document.querySelector("#title");

form.addEventListener("submit", (event) => {
  event.preventDefault();            // ⚠️ pas de rechargement de la page
  const title = input.value.trim();  // .value : le contenu d'un champ
  if (title === "") {
    return;                          // on pourrait afficher une erreur
  }
  console.log("Nouvelle tâche :", title);
  input.value = "";                  // vider le champ
  input.focus();                     // remettre le curseur dedans
});
```

> [!PHP]
> En PHP, on lit `$_POST['title']` **après** l'envoi, sur une nouvelle page.
> Ici, on lit `input.value` **avant**, et la page ne se recharge pas.
> Écouter `submit` (plutôt que le `click` du bouton) gère aussi la touche
> **Entrée** dans le champ, gratuitement.

> [!NOTE]
> `.value` est **toujours une chaîne**, même pour un `<select>` de nombres :
> pensez à `Number(select.value)`.

## La délégation d'événements

Dans une liste qui change sans cesse, ajouter un écouteur sur chaque `<li>`
est fastidieux (et il faut recommencer après chaque affichage). Les
événements **remontent** (*bubbling*) : un clic sur un `<li>` est aussi un
clic sur son `<ul>`. On écoute donc **une seule fois** le parent :

```js
const list = document.querySelector("#task-list");
list.addEventListener("click", (event) => {
  const li = event.target.closest("li");   // le <li> cliqué (ou un de ses ancêtres)
  if (!li) return;                         // clic dans le vide
  console.log("Tâche cliquée :", li.dataset.id);
});
```

`closest(sélecteur)` remonte l'arbre jusqu'à trouver un élément qui
correspond : indispensable si le `<li>` contient d'autres éléments (un
bouton, une icône…).

## Mini-résumé

> [!RESUME]
> - `element.addEventListener("click", fonction)` ; `event.target` = l'élément concerné.
> - Formulaire : écouter `submit`, appeler `event.preventDefault()`, lire `input.value`.
> - `.value` est toujours une chaîne ; `Number(...)` pour un nombre.
> - Délégation : un seul écouteur sur le parent + `event.target.closest("li")`.
