// TaskFlow s'affiche dans la page.

const tasks = [
  { id: 1, title: "Lire la leçon 17", priority: 2, done: true },
  { id: 2, title: "Coder l'affichage", priority: 1, done: false },
  { id: 3, title: "<b>Hack</b>", priority: 3, done: false },
];

// 1. Remplit #task-list (attention : innerHTML est dangereux !)
function renderTasks(tasks) {
  const list = document.querySelector("#task-list");
  let html = "";
  for (const task of tasks) {
    html += "<li>" + task.title + "</li>";
  }
  list.innerHTML = html;
}

// 2. "2 tâche(s) à faire sur 3" dans #summary
function renderSummary(tasks) {
  // À compléter…
}

// 3. Classe "selected" sur le <li> qui a ce data-id, et sur lui seul
function select(id) {
  // À compléter…
}

renderTasks(tasks);
renderSummary(tasks);
select(2);
