// main.js — votre module.
// 1. Importez ici formatDuration, MAX_TITLE_LENGTH et slugify depuis "./format.js"


// 2. À exporter (export nommé)
const PRIORITY_LABELS = { 1: "haute", 2: "moyenne", 3: "basse" };

// 3. À exporter (export nommé) : "Réviser (moyenne, 1 h 30)"
function describeTask(task) {
  return `${task.title} (${PRIORITY_LABELS[task.priority]}, ${formatDuration(task.minutes)})`;
}

// 4. À exporter PAR DÉFAUT
function createTask(title, priority = 2, minutes = 30) {
  return { title, priority, minutes, slug: slugify(title) };
}

console.log(describeTask(createTask("Réviser les modules", 1, 45)));
