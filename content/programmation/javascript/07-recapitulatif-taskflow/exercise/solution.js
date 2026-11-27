// TaskFlow 1.0 — toute la logique de l'application (corrigé).
// Une tâche : { id, title, priority, done }

// 1. Titre nettoyé avec trim() ; liste vide → Math.max(0) + 1 = 1.
function addTask(tasks, title, priority = 2) {
  const clean = title.trim();
  if (clean === "") return tasks;
  const nextId = Math.max(0, ...tasks.map((t) => t.id)) + 1;
  return [...tasks, { id: nextId, title: clean, priority, done: false }];
}

// 2. map + spread : on remplace UNE tâche par une copie modifiée.
function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

// 3. Supprimer = garder toutes les autres.
function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}

// 4. Un filtre par valeur ; "all" (ou toute autre valeur) → toutes les tâches.
function filterTasks(tasks, filter) {
  if (filter === "todo") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

// 5. Attention à la division par zéro pour une liste vide.
function stats(tasks) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, todo: total - done, percent };
}

// 6. Tri sur une COPIE (sort modifie le tableau), puis une ligne par tâche.
function render(tasks) {
  if (tasks.length === 0) return "Aucune tâche";
  return [...tasks]
    .sort((a, b) => a.priority - b.priority)
    .map((t) => `${t.done ? "✅" : "⬜"} [P${t.priority}] ${t.title}`)
    .join("\n");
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
