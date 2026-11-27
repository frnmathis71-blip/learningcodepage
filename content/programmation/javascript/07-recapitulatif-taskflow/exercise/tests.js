// Tests automatiques de l'exercice récapitulatif 7.

const base = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 4, title: "Coder", priority: 1, done: false },
];
const frozenCopy = () => JSON.stringify(base);
const snapshot = frozenCopy();

test("addTask ajoute une tâche avec l'id suivant", () => {
  const result = addTask(base, "Courir", 3);
  expect(result).toHaveLength(3);
  expect(result[2]).toEqual({ id: 5, title: "Courir", priority: 3, done: false });
});

test("addTask : id 1 pour une liste vide, priorité 2 par défaut", () => {
  expect(addTask([], "Lire")).toEqual([{ id: 1, title: "Lire", priority: 2, done: false }]);
});

test("addTask ignore un titre vide et nettoie les espaces", () => {
  expect(addTask(base, "   ")).toHaveLength(2);
  expect(addTask([], "  Nager  ")[0].title).toBe("Nager");
});

test("toggleTask inverse done pour la bonne tâche seulement", () => {
  const result = toggleTask(base, 4);
  expect(result[1].done).toBe(true);
  expect(result[0].done).toBe(true);
  expect(toggleTask(result, 4)[1].done).toBe(false);
});

test("removeTask supprime la tâche demandée", () => {
  expect(removeTask(base, 1).map((t) => t.id)).toEqual([4]);
  expect(removeTask(base, 99)).toHaveLength(2);
});

test("filterTasks : all, todo, done", () => {
  expect(filterTasks(base, "all")).toHaveLength(2);
  expect(filterTasks(base, "todo").map((t) => t.title)).toEqual(["Coder"]);
  expect(filterTasks(base, "done").map((t) => t.title)).toEqual(["Lire"]);
});

test("stats calcule les totaux et le pourcentage arrondi", () => {
  expect(stats(base)).toEqual({ total: 2, done: 1, todo: 1, percent: 50 });
  const three = [...base, { id: 5, title: "x", priority: 3, done: false }];
  expect(stats(three).percent).toBe(33);
});

test("stats d'une liste vide : 0 %, pas NaN", () => {
  expect(stats([])).toEqual({ total: 0, done: 0, todo: 0, percent: 0 });
});

test("render trie par priorité et formate chaque ligne", () => {
  expect(render(base)).toBe("⬜ [P1] Coder\n✅ [P2] Lire");
  expect(render([])).toBe("Aucune tâche");
});

test("aucune fonction n'a modifié le tableau reçu", () => {
  addTask(base, "Test");
  toggleTask(base, 1);
  removeTask(base, 1);
  render(base);
  expect(JSON.stringify(base)).toBe(snapshot);
});
