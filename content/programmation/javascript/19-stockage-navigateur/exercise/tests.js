// Tests : chaque test part d'un stockage vide.
const reset = () => localStorage.clear();

test("saveTasks enregistre du JSON sous taskflow:v1", () => {
  reset();
  saveTasks([{ id: 1, title: "Lire" }]);
  expect(localStorage.getItem("taskflow:v1")).toBe('[{"id":1,"title":"Lire"}]');
});

test("loadTasks relit les tâches enregistrées", () => {
  reset();
  saveTasks([{ id: 2, title: "Coder", done: true }]);
  expect(loadTasks()).toEqual([{ id: 2, title: "Coder", done: true }]);
});

test("loadTasks : clé absente → []", () => {
  reset();
  expect(loadTasks()).toEqual([]);
});

test("loadTasks : JSON abîmé ou mauvais format → [] sans planter", () => {
  reset();
  localStorage.setItem("taskflow:v1", "{ abîmé");
  expect(loadTasks()).toEqual([]);
  localStorage.setItem("taskflow:v1", '{"pas":"un tableau"}');
  expect(loadTasks()).toEqual([]);
});

test("les préférences s'additionnent sans s'effacer", () => {
  reset();
  savePreference("theme", "sombre");
  savePreference("lang", "fr");
  expect(loadPreference("theme", "clair")).toBe("sombre");
  expect(loadPreference("lang", "en")).toBe("fr");
  expect(loadPreference("taille", 14)).toBe(14);
});

test("loadPreference résiste à un stockage abîmé", () => {
  reset();
  localStorage.setItem("taskflow:prefs", "abîmé");
  expect(loadPreference("theme", "clair")).toBe("clair");
});

test("setupThemeButton applique le thème enregistré", () => {
  reset();
  savePreference("theme", "sombre");
  document.body.classList.remove("dark");
  setupThemeButton();
  expect(document.body.classList.contains("dark")).toBe(true);
});

test("un clic bascule le thème et l'enregistre", () => {
  reset();
  document.body.classList.remove("dark");
  // On remplace le bouton par une copie propre (sans les écouteurs des tests précédents).
  const fresh = document.querySelector("#theme").cloneNode(true);
  document.querySelector("#theme").replaceWith(fresh);
  setupThemeButton();
  fresh.click();
  expect(document.body.classList.contains("dark")).toBe(true);
  expect(loadPreference("theme", "?")).toBe("sombre");
  fresh.click();
  expect(document.body.classList.contains("dark")).toBe(false);
  expect(loadPreference("theme", "?")).toBe("clair");
});
