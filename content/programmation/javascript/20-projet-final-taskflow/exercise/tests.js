// Tests du projet final : d'abord les fonctions pures, puis l'application.

const sample = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 3, title: "Coder", priority: 1, done: false },
];

test("Partie 1 — addTask, toggleTask, removeTask", () => {
  expect(addTask(sample, "Courir", 3)[2]).toEqual({ id: 4, title: "Courir", priority: 3, done: false });
  expect(addTask([], "A", 1)[0].id).toBe(1);
  expect(toggleTask(sample, 3)[1].done).toBe(true);
  expect(removeTask(sample, 1).map((t) => t.id)).toEqual([3]);
  expect(sample).toHaveLength(2); // rien n'a été modifié
});

test("Partie 1 — clearDone, filterTasks", () => {
  expect(clearDone(sample).map((t) => t.title)).toEqual(["Coder"]);
  expect(filterTasks(sample, "all")).toHaveLength(2);
  expect(filterTasks(sample, "todo").map((t) => t.title)).toEqual(["Coder"]);
  expect(filterTasks(sample, "done").map((t) => t.title)).toEqual(["Lire"]);
});

test("Partie 1 — statsText", () => {
  expect(statsText(sample)).toBe("1 / 2 terminée(s) (50 %)");
  expect(statsText([...sample, { id: 9, title: "x", priority: 3, done: false }])).toBe("1 / 3 terminée(s) (33 %)");
  expect(statsText([])).toBe("0 / 0 terminée(s) (0 %)");
});

// ── Partie 2 : on utilise la page comme un utilisateur ──
const $ = (s) => document.querySelector(s);
const titles = () => [...document.querySelectorAll("#task-list li .title")].map((el) => el.textContent);
const liOf = (title) => [...document.querySelectorAll("#task-list li")].find((li) => li.textContent.includes(title));
function submit(title, priority = "2") {
  $("#title").value = title;
  $("#priority").value = priority;
  $("#add-form").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
}
const stored = () => JSON.parse(localStorage.getItem("taskflow:v2") ?? "null");

test("Partie 2 — ajouter des tâches via le formulaire", () => {
  submit("Lire la leçon 20", "2");
  submit("Coder le projet", "1");
  submit("  Faire une pause  ", "3");
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P1] Coder le projet", "[P3] Faire une pause"]);
  expect($("#title").value).toBe("");
});

test("Partie 2 — titre vide : message d'erreur, rien n'est ajouté", () => {
  submit("   ");
  expect($("#error").textContent).toBe("Le titre est obligatoire");
  expect(titles()).toHaveLength(3);
  submit("Courir");
  expect($("#error").textContent).toBe("");
});

test("Partie 2 — chaque <li> a son titre et son bouton ✕", () => {
  const li = liOf("Coder le projet");
  expect(li.dataset.id).toBe("2");
  expect(li.querySelector(".title").textContent).toBe("[P1] Coder le projet");
  expect(li.querySelector("button.delete")).not.toBe(null);
});

test("Partie 2 — cocher une tâche, et les statistiques", () => {
  liOf("Coder le projet").querySelector(".title").click();
  expect(liOf("Coder le projet").classList.contains("done")).toBe(true);
  expect($("#stats").textContent).toBe("1 / 4 terminée(s) (25 %)");
});

test("Partie 2 — supprimer avec ✕ (sans cocher)", () => {
  liOf("Courir").querySelector(".delete").click();
  expect(titles()).not.toContain("[P2] Courir");
  expect($("#stats").textContent).toBe("1 / 3 terminée(s) (33 %)");
});

test("Partie 2 — filtres et bouton actif", () => {
  $('[data-filter="todo"]').click();
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P3] Faire une pause"]);
  expect($('[data-filter="todo"]').classList.contains("active")).toBe(true);
  expect($('[data-filter="all"]').classList.contains("active")).toBe(false);
  $('[data-filter="done"]').click();
  expect(titles()).toEqual(["[P1] Coder le projet"]);
  $('[data-filter="all"]').click();
  expect(titles()).toHaveLength(3);
});

test("Partie 2 — effacer les terminées", () => {
  $("#clear-done").click();
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P3] Faire une pause"]);
});

test("Partie 2 — tout est enregistré dans localStorage", () => {
  expect(stored().map((t) => t.title)).toEqual(["Lire la leçon 20", "Faire une pause"]);
});

test("Partie 2 — au redémarrage, les tâches sont rechargées", () => {
  // On simule un rechargement : une page neuve (sans écouteurs), même stockage.
  for (const sel of ["#add-form", "#task-list", "#clear-done", ".filters"]) {
    const el = document.querySelector(sel);
    el.replaceWith(el.cloneNode(true));
  }
  document.querySelector("#task-list").replaceChildren();
  startApp();
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P3] Faire une pause"]);
});

test("Partie 2 — pas de faille XSS dans les titres", () => {
  submit("<img src=x>");
  expect(liOf("<img src=x>").querySelector("img")).toBe(null);
});
