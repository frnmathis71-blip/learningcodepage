// TaskFlow 1.0 — toute la logique de l'application.
// Une tâche : { id, title, priority, done }

// 1. Ajoute une tâche (id = plus grand id + 1). Titre vide → rien ne change.
function addTask(tasks, title, priority = 2) {
  // À compléter…
  return tasks;
}

// 2. Inverse done pour la tâche qui a cet id.
function toggleTask(tasks, id) {
  // À compléter…
  return tasks;
}

// 3. Supprime la tâche qui a cet id.
function removeTask(tasks, id) {
  // À compléter…
  return tasks;
}

// 4. "all" | "todo" | "done"
function filterTasks(tasks, filter) {
  // À compléter…
  return tasks;
}

// 5. { total, done, todo, percent }
function stats(tasks) {
  // À compléter…
}

// 6. Une ligne par tâche, triées par priorité : "⬜ [P1] Coder"
function render(tasks) {
  // À compléter…
}

// ── Démonstration ──────────────────────────────────────────────
let tasks = [];
tasks = addTask(tasks, "Lire la leçon 7", 2);
tasks = addTask(tasks, "Coder TaskFlow", 1);
tasks = addTask(tasks, "   ");
tasks = addTask(tasks, "Faire une pause", 3);
tasks = toggleTask(tasks, 1);
console.log(render(tasks));
console.log(stats(tasks));
