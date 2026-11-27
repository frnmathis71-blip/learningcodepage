// TaskFlow s'affiche dans la page (corrigé).

const tasks = [
  { id: 1, title: "Lire la leçon 17", priority: 2, done: true },
  { id: 2, title: "Coder l'affichage", priority: 1, done: false },
  { id: 3, title: "<b>Hack</b>", priority: 3, done: false },
];

// 1. createElement + textContent : aucune donnée n'est interprétée comme du HTML.
function renderTasks(tasks) {
  const list = document.querySelector("#task-list");
  list.replaceChildren(); // vide la liste
  for (const task of tasks) {
    const li = document.createElement("li");
    li.textContent = task.title;
    li.dataset.id = task.id;
    li.classList.toggle("done", task.done);
    li.classList.toggle("urgent", task.priority === 1);
    list.append(li);
  }
}

// 2. Un simple texte : textContent.
function renderSummary(tasks) {
  const todo = tasks.filter((t) => !t.done).length;
  document.querySelector("#summary").textContent = `${todo} tâche(s) à faire sur ${tasks.length}`;
}

// 3. dataset.id est du texte : on compare avec String(id).
function select(id) {
  for (const li of document.querySelectorAll("#task-list li")) {
    li.classList.toggle("selected", li.dataset.id === String(id));
  }
}

renderTasks(tasks);
renderSummary(tasks);
select(2);
