// TaskFlow se souvient.

// 1. Sous la clé "taskflow:v1"
function saveTasks(tasks) {
  localStorage.setItem("taskflow:v1", tasks);
}

// 2. Ne doit jamais planter
function loadTasks() {
  return JSON.parse(localStorage.getItem("taskflow:v1"));
}

// 3. Préférences dans un objet, sous "taskflow:prefs"
function savePreference(name, value) {
  localStorage.setItem("taskflow:prefs", JSON.stringify({ [name]: value }));
}

function loadPreference(name, defaultValue) {
  // À compléter…
}

// 4. Bouton #theme
function setupThemeButton() {
  // À compléter…
}

saveTasks([{ id: 1, title: "Lire", done: false }]);
console.log(loadTasks());
setupThemeButton();
