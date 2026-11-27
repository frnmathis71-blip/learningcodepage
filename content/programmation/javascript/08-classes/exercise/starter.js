// TaskFlow passe à l'objet.

class Task {
  constructor(id, title, priority = 2) {
    this.id = id;
    this.title = title;
    this.priority = priority;
    this.done = false;
  }

  toggle() {
    done = !done;
  }

  // Getter : "⬜ [P2] Lire" ou "✅ [P2] Lire"
  get label() {
    // À compléter…
  }

  // Fabrique à partir d'un objet { id, title, priority, done }
  static fromObject(obj) {
    // À compléter…
  }
}

class TaskList {
  // À compléter : champ privé #tasks, add, remove, count, getDone
}

// Hérite de Task, avec une échéance "AAAA-MM-JJ"
class DeadlineTask {
  // À compléter…
}

const list = new TaskList();
const first = list.add("Lire", 2);
first.toggle();
console.log(first.label);
