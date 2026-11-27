// Tests automatiques de l'exercice 6.

test("createTask construit l'objet complet", () => {
  expect(createTask(1, "Coder", 1)).toEqual({ id: 1, title: "Coder", priority: 1, done: false });
});

test("createTask : priorité 2 par défaut", () => {
  expect(createTask(2, "Lire")).toEqual({ id: 2, title: "Lire", priority: 2, done: false });
});

test("completeTask renvoie une tâche terminée", () => {
  const done = completeTask({ id: 1, title: "Lire", priority: 2, done: false });
  expect(done.done).toBe(true);
  expect(done.title).toBe("Lire");
});

test("completeTask ne modifie pas l'objet reçu", () => {
  const original = { id: 1, title: "Lire", priority: 2, done: false };
  const copy = completeTask(original);
  expect(original.done).toBe(false);
  expect(copy === original).toBe(false);
});

test("describe affiche l'état, le titre et la priorité", () => {
  expect(describe({ id: 1, title: "Lire", priority: 2, done: true })).toBe("✅ Lire (P2)");
  expect(describe({ id: 2, title: "Coder", priority: 1, done: false })).toBe("⬜ Coder (P1)");
});

const sampleTasks = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 2, title: "Coder", priority: 1, done: false },
  { id: 3, title: "Courir", priority: 2, done: false },
];

test("countByPriority compte les tâches par priorité", () => {
  expect(countByPriority(sampleTasks)).toEqual({ 1: 1, 2: 2 });
  expect(countByPriority([])).toEqual({});
});

test("findTask trouve une tâche par son id", () => {
  expect(findTask(sampleTasks, 2)).toEqual({ id: 2, title: "Coder", priority: 1, done: false });
  expect(findTask(sampleTasks, 99)).toBe(undefined);
});
