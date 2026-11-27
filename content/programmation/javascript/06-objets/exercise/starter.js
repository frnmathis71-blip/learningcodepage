// TaskFlow — les tâches deviennent des objets.

// 1. { id, title, priority, done: false } — priorité 2 par défaut
function createTask(id, title, priority) {
  return { id: id, title: title };
}

// 2. Copie de la tâche avec done: true, SANS modifier l'objet reçu
function completeTask(task) {
  task.done = true;
  return task;
}

// 3. "✅ Lire (P2)" ou "⬜ Lire (P2)", avec la déstructuration
function describe(task) {
  // À compléter…
}

// 4. { 1: nombre de tâches P1, 2: nombre de tâches P2, … }
function countByPriority(tasks) {
  // À compléter…
}

// 5. La tâche qui a cet id, ou undefined
function findTask(tasks, id) {
  // À compléter…
}

const before = createTask(1, "Lire");
const after = completeTask(before);
console.log("avant :", before, "après :", after);
