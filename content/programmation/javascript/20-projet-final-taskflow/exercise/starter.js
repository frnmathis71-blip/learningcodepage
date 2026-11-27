// TaskFlow — l'application complète.
// Une tâche : { id, title, priority, done }

// ═══ Partie 1 : fonctions pures (aucun accès au DOM ici) ═══════════════

function addTask(tasks, title, priority) {
  // À compléter…
}

function toggleTask(tasks, id) {
  // À compléter…
}

function removeTask(tasks, id) {
  // À compléter…
}

function clearDone(tasks) {
  // À compléter…
}

function filterTasks(tasks, filter) {
  // À compléter…
}

// "1 / 3 terminée(s) (33 %)"
function statsText(tasks) {
  // À compléter…
}

// ═══ Partie 2 : l'application ═══════════════════════════════════════════

const STORAGE_KEY = "taskflow:v2";

function startApp() {
  const list = document.querySelector("#task-list");
  // État de l'application
  let tasks = []; // à charger depuis localStorage
  let filter = "all";

  function save() {
    // À compléter…
  }

  function render() {
    // À compléter…
  }

  // Une seule fonction pour changer l'état : enregistre puis réaffiche.
  function update(newTasks) {
    tasks = newTasks;
    save();
    render();
  }

  // À compléter : formulaire, liste (délégation), filtres, #clear-done

  render();
}

startApp();
