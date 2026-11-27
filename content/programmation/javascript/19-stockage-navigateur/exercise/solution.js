// TaskFlow se souvient (corrigé).

const TASKS_KEY = "taskflow:v1"; // version dans le nom de la clé
const PREFS_KEY = "taskflow:prefs";

// 1. localStorage ne stocke que du texte : JSON.stringify.
function saveTasks(tasks) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

/** Lecture défensive d'un JSON : absent, abîmé ou mauvais format → valeur par défaut. */
function readJson(key, isValid, fallback) {
  const raw = localStorage.getItem(key);
  if (raw === null) return fallback;
  try {
    const data = JSON.parse(raw);
    return isValid(data) ? data : fallback;
  } catch {
    return fallback;
  }
}

// 2. Ne plante jamais.
function loadTasks() {
  return readJson(TASKS_KEY, Array.isArray, []);
}

const isPlainObject = (d) => typeof d === "object" && d !== null && !Array.isArray(d);

// 3. On relit l'objet complet, on met à jour UNE clé, on réenregistre.
function savePreference(name, value) {
  const prefs = readJson(PREFS_KEY, isPlainObject, {});
  localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, [name]: value }));
}

function loadPreference(name, defaultValue) {
  return readJson(PREFS_KEY, isPlainObject, {})[name] ?? defaultValue;
}

// 4. Appliquer au démarrage, puis basculer et enregistrer à chaque clic.
function setupThemeButton() {
  let theme = loadPreference("theme", "clair");
  document.body.classList.toggle("dark", theme === "sombre");
  document.querySelector("#theme").addEventListener("click", () => {
    theme = theme === "sombre" ? "clair" : "sombre";
    document.body.classList.toggle("dark", theme === "sombre");
    savePreference("theme", theme);
  });
}

saveTasks([{ id: 1, title: "Lire", done: false }]);
console.log(loadTasks());
setupThemeButton();
