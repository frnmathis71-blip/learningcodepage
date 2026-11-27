// TaskFlow passe à l'objet (corrigé).

class Task {
  constructor(id, title, priority = 2) {
    this.id = id;
    this.title = title;
    this.priority = priority;
    this.done = false;
  }

  // this. désigne l'objet sur lequel on appelle la méthode.
  toggle() {
    this.done = !this.done;
  }

  // Un getter se lit comme une propriété : task.label (sans parenthèses).
  get label() {
    return `${this.done ? "✅" : "⬜"} [P${this.priority}] ${this.title}`;
  }

  // Méthode statique : appelée sur la classe, Task.fromObject(...).
  static fromObject(obj) {
    const t = new Task(obj.id, obj.title, obj.priority);
    t.done = obj.done;
    return t;
  }
}

class TaskList {
  // Champ privé : inaccessible en dehors de la classe.
  #tasks = [];

  add(title, priority) {
    const task = new Task(this.#tasks.length + 1, title, priority);
    this.#tasks.push(task);
    return task;
  }

  remove(id) {
    this.#tasks = this.#tasks.filter((t) => t.id !== id);
  }

  get count() {
    return this.#tasks.length;
  }

  getDone() {
    return this.#tasks.filter((t) => t.done);
  }
}

// extends : DeadlineTask reprend tout ce que sait faire Task.
class DeadlineTask extends Task {
  constructor(id, title, priority, deadline) {
    super(id, title, priority); // d'abord le constructeur parent
    this.deadline = deadline;
  }

  isLate(today) {
    return !this.done && today > this.deadline;
  }
}

const list = new TaskList();
const first = list.add("Lire", 2);
first.toggle();
console.log(first.label);
