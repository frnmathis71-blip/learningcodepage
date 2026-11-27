---
number: 8
title: "Les classes"
chapter: "Programmation orientée objet et robustesse"
description: "constructor, this, méthodes, getters, champs privés #, static, héritage avec extends."
concepts: [js.classes, js.constructor, js.this-in-methods, js.getters, js.private-fields, js.static, js.inheritance]
requires: [07-recapitulatif-taskflow]
estimatedMinutes: 40
---

## Pourquoi des classes ?

Dans TaskFlow 1.0, les données (les objets tâches) et les fonctions qui les
manipulent sont séparées. Ça marche très bien… mais quand l'application
grandit, on aimerait **ranger ensemble** une donnée et ses actions :
« une tâche sait se cocher », « une liste sait ajouter une tâche ». C'est le
principe de la **programmation orientée objet**, que vous connaissez en PHP.

Une **classe** est un **plan de fabrication** : elle décrit les propriétés et
les méthodes ; chaque objet créé avec `new` (une **instance**) suit ce plan.

## Déclarer une classe

```js
class Task {
  // Le constructeur est appelé par « new » : il initialise l'objet.
  constructor(id, title, priority = 2) {
    this.id = id;            // this = l'objet en train d'être créé
    this.title = title;
    this.priority = priority;
    this.done = false;
  }

  // Une méthode : une fonction rangée dans la classe.
  toggle() {
    this.done = !this.done;
  }
}

const t = new Task(1, "Lire");
t.toggle();
console.log(t.done);         // true
console.log(t instanceof Task); // true
```

> [!PHP]
> | PHP | JavaScript |
> |---|---|
> | `public function __construct($id)` | `constructor(id)` |
> | `$this->id = $id;` | `this.id = id;` |
> | `$t->toggle();` | `t.toggle();` |
> | `public function toggle() {…}` | `toggle() {…}` (pas de mot-clé `function`) |
>
> Pas besoin de déclarer les propriétés avant : on les crée dans le
> constructeur. Et pas de `$` ni de `->` : on écrit `this.` partout.

> [!PIEGE]
> Dans une méthode, **oublier `this.`** est l'erreur n°1 : `done = true`
> crée (ou cherche) une variable `done`, pas la propriété de l'objet. Et
> oublier `new` (`Task(1, "Lire")`) provoque une `TypeError`.

## Getters : une propriété calculée

Un **getter** se lit comme une propriété, mais c'est une méthode qui calcule
sa valeur à chaque lecture :

```js
class Task {
  // … constructeur …
  get label() {
    return `${this.done ? "✅" : "⬜"} ${this.title}`;
  }
}
console.log(t.label);   // pas de parenthèses : c'est un getter
```

## Champs privés `#`

Un champ dont le nom commence par `#` est **privé** : invisible et
inaccessible en dehors de la classe.

```js
class TaskList {
  #tasks = [];            // champ privé, initialisé directement

  add(task) {
    this.#tasks.push(task);
  }

  get count() {
    return this.#tasks.length;
  }
}

const list = new TaskList();
list.add(new Task(1, "Lire"));
console.log(list.count);   // 1
// list.#tasks              // ❌ SyntaxError : champ privé
```

> [!PHP]
> `#tasks` correspond à `private array $tasks`. JavaScript n'a pas de mot-clé
> `private` : c'est le `#` qui rend le champ privé.

## Méthodes statiques

Une méthode `static` appartient à la **classe** elle-même, pas aux instances.
On s'en sert souvent pour des « fabriques » :

```js
class Task {
  // …
  static fromObject(obj) {
    return new Task(obj.id, obj.title, obj.priority);
  }
}
const t2 = Task.fromObject({ id: 2, title: "Coder", priority: 1 });
```

## Héritage : `extends` et `super`

Une classe peut **hériter** d'une autre et la compléter :

```js
class DeadlineTask extends Task {
  constructor(id, title, priority, deadline) {
    super(id, title, priority);   // appelle le constructeur de Task (obligatoire, en premier)
    this.deadline = deadline;
  }

  isLate(today) {
    return !this.done && today > this.deadline;
  }
}
```

> [!PHP]
> Même mots-clés qu'en PHP : `extends`. `parent::__construct(...)` devient
> `super(...)`, et `parent::methode()` devient `super.methode()`.

> [!ASTUCE]
> N'abusez pas de l'héritage : une hiérarchie de 4 niveaux devient vite
> illisible. Préférez des classes simples qui **utilisent** d'autres objets
> (une `TaskList` **contient** des `Task`).

## Mini-résumé

> [!RESUME]
> - `class X { constructor() {…} methode() {…} }` puis `new X()`.
> - `this.` désigne l'objet courant : ne l'oubliez pas dans les méthodes.
> - `get nom()` : propriété calculée ; `#champ` : privé ; `static` : appartient à la classe.
> - `class B extends A` + `super(...)` en premier dans le constructeur.
