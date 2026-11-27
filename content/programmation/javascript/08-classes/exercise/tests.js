// Tests automatiques de l'exercice 8.

test("Task : constructeur et priorité par défaut", () => {
  const t = new Task(1, "Lire");
  expect(t.id).toBe(1);
  expect(t.title).toBe("Lire");
  expect(t.priority).toBe(2);
  expect(t.done).toBe(false);
});

test("Task : toggle inverse done", () => {
  const t = new Task(1, "Lire");
  t.toggle();
  expect(t.done).toBe(true);
  t.toggle();
  expect(t.done).toBe(false);
});

test("Task : getter label", () => {
  const t = new Task(1, "Coder", 1);
  expect(t.label).toBe("⬜ [P1] Coder");
  t.toggle();
  expect(t.label).toBe("✅ [P1] Coder");
});

test("Task.fromObject reprend toutes les valeurs", () => {
  const t = Task.fromObject({ id: 7, title: "Nager", priority: 3, done: true });
  expect(t instanceof Task).toBe(true);
  expect(t.label).toBe("✅ [P3] Nager");
});

test("TaskList : add renvoie la tâche créée, count compte", () => {
  const list = new TaskList();
  const a = list.add("Lire", 2);
  list.add("Coder", 1);
  expect(a instanceof Task).toBe(true);
  expect(a.id).toBe(1);
  expect(list.count).toBe(2);
});

test("TaskList : remove et getDone", () => {
  const list = new TaskList();
  const a = list.add("Lire", 2);
  list.add("Coder", 1);
  a.toggle();
  expect(list.getDone().map((t) => t.title)).toEqual(["Lire"]);
  list.remove(1);
  expect(list.count).toBe(1);
});

test("TaskList : les tâches sont privées", () => {
  const list = new TaskList();
  list.add("Lire");
  expect(list.tasks).toBe(undefined);
  expect(Object.keys(list)).toEqual([]);
});

test("DeadlineTask hérite de Task", () => {
  const d = new DeadlineTask(1, "Cadeaux", 1, "2026-12-24");
  expect(d instanceof Task).toBe(true);
  expect(d.label).toBe("⬜ [P1] Cadeaux");
  expect(d.deadline).toBe("2026-12-24");
});

test("DeadlineTask : isLate", () => {
  const d = new DeadlineTask(1, "Cadeaux", 1, "2026-12-24");
  expect(d.isLate("2026-12-20")).toBe(false);
  expect(d.isLate("2026-12-25")).toBe(true);
  d.toggle();
  expect(d.isLate("2026-12-25")).toBe(false);
});
