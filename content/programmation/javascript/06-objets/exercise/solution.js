// TaskFlow — les tâches deviennent des objets (corrigé).

// 1. Raccourci de propriété : { id } équivaut à { id: id }.
function createTask(id, title, priority = 2) {
  return { id, title, priority, done: false };
}

// 2. Copie avec le spread : l'objet reçu (partagé par référence) reste intact.
function completeTask(task) {
  return { ...task, done: true };
}

// 3. Déstructuration directement dans le paramètre.
function describe({ title, priority, done }) {
  return `${done ? "✅" : "⬜"} ${title} (P${priority})`;
}

// 4. On remplit un objet « compteur » : la clé est la priorité.
function countByPriority(tasks) {
  const counts = {};
  for (const t of tasks) {
    counts[t.priority] = (counts[t.priority] ?? 0) + 1;
  }
  return counts;
}

// 5. find renvoie le premier élément qui convient, ou undefined.
function findTask(tasks, id) {
  return tasks.find((t) => t.id === id);
}

const before = createTask(1, "Lire");
const after = completeTask(before);
console.log("avant :", before, "après :", after);
