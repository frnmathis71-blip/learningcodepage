// Tests : ils lisent la page, comme le ferait un utilisateur.

const items = () => [...document.querySelectorAll("#task-list li")];

test("renderTasks crée un <li> par tâche, avec le titre", () => {
  renderTasks(tasks);
  expect(items().map((li) => li.textContent)).toEqual(["Lire la leçon 17", "Coder l'affichage", "<b>Hack</b>"]);
});

test("le titre est affiché comme du texte (pas de faille XSS)", () => {
  renderTasks(tasks);
  const hack = items()[2];
  expect(hack.children.length).toBe(0);
  expect(hack.querySelector("b")).toBe(null);
});

test("chaque <li> porte data-id", () => {
  renderTasks(tasks);
  expect(items().map((li) => li.dataset.id)).toEqual(["1", "2", "3"]);
});

test("classes done et urgent", () => {
  renderTasks(tasks);
  const [a, b, c] = items();
  expect(a.classList.contains("done")).toBe(true);
  expect(b.classList.contains("done")).toBe(false);
  expect(b.classList.contains("urgent")).toBe(true);
  expect(c.classList.contains("urgent")).toBe(false);
});

test("renderTasks vide la liste avant de la remplir", () => {
  renderTasks(tasks);
  renderTasks(tasks.slice(0, 1));
  expect(items()).toHaveLength(1);
});

test("renderSummary affiche le nombre de tâches à faire", () => {
  renderSummary(tasks);
  expect(document.querySelector("#summary").textContent).toBe("2 tâche(s) à faire sur 3");
});

test("select : un seul élément sélectionné à la fois", () => {
  renderTasks(tasks);
  select(2);
  select(3);
  const selected = items().filter((li) => li.classList.contains("selected"));
  expect(selected.map((li) => li.dataset.id)).toEqual(["3"]);
});
