// TaskFlow — l'application complète (corrigé).
// Une tâche : { id, title, priority, done }

// ═══ Partie 1 : fonctions pures (aucun accès au DOM ici) ═══════════════

function addTask(tasks, title, priority) {
  const id = Math.max(0, ...tasks.map((t) => t.id)) + 1;
  return [...tasks, { id, title, priority, done: false }];
}

function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}

function clearDone(tasks) {
  return tasks.filter((t) => !t.done);
}

function filterTasks(tasks, filter) {
  if (filter === "todo") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

function statsText(tasks) {
  const done = tasks.filter((t) => t.done).length;
  const percent = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);
  return `${done} / ${tasks.length} terminée(s) (${percent} %)`;
}

// ═══ Partie 2 : l'application ═══════════════════════════════════════════

const STORAGE_KEY = "taskflow:v2";

/** Lecture défensive (leçon 19) : jamais de plantage au démarrage. */
function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function startApp() {
  const form = document.querySelector("#add-form");
  const titleInput = document.querySelector("#title");
  const prioritySelect = document.querySelector("#priority");
  const error = document.querySelector("#error");
  const list = document.querySelector("#task-list");
  const stats = document.querySelector("#stats");
  const filterButtons = document.querySelectorAll("[data-filter]");

  // ── État ──
  let tasks = loadTasks();
  let filter = "all";

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // ── Affichage : tout est reconstruit à partir de l'état ──
  function render() {
    list.replaceChildren();
    for (const task of filterTasks(tasks, filter)) {
      const li = document.createElement("li");
      li.dataset.id = task.id;
      li.classList.toggle("done", task.done);
      const title = document.createElement("span");
      title.className = "title";
      title.textContent = `[P${task.priority}] ${task.title}`; // textContent : pas de XSS
      const del = document.createElement("button");
      del.type = "button";
      del.className = "delete";
      del.textContent = "✕";
      del.setAttribute("aria-label", `Supprimer ${task.title}`);
      li.append(title, del);
      list.append(li);
    }
    for (const button of filterButtons) {
      button.classList.toggle("active", button.dataset.filter === filter);
    }
    stats.textContent = statsText(tasks);
  }

  // ── Une seule façon de changer les tâches : enregistrer puis réafficher ──
  function update(newTasks) {
    tasks = newTasks;
    save();
    render();
  }

  // ── Événements ──
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (title === "") {
      error.textContent = "Le titre est obligatoire";
      return;
    }
    error.textContent = "";
    titleInput.value = "";
    update(addTask(tasks, title, Number(prioritySelect.value)));
  });

  // Délégation : le bouton ✕ d'abord (son clic est aussi un clic sur le <li>).
  list.addEventListener("click", (event) => {
    const li = event.target.closest("li");
    if (!li) return;
    const id = Number(li.dataset.id);
    if (event.target.closest(".delete")) {
      update(removeTask(tasks, id));
    } else {
      update(toggleTask(tasks, id));
    }
  });

  for (const button of filterButtons) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      render(); // le filtre ne change pas les données : pas besoin d'enregistrer
    });
  }

  document.querySelector("#clear-done").addEventListener("click", () => update(clearDone(tasks)));

  render();
}

startApp();
