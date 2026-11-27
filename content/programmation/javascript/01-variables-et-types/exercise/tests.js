// Tests automatiques de l'exercice 1 (bouton « Vérifier »).

test('appName vaut "TaskFlow"', () => {
  expect(appName).toBe("TaskFlow");
});

test('taskTitle vaut "Acheter du café"', () => {
  expect(taskTitle).toBe("Acheter du café");
});

test("taskPriority est le nombre 2 (et pas le texte \"2\")", () => {
  expect(typeof taskPriority).toBe("number");
  expect(taskPriority).toBe(2);
});

test("isDone est le booléen false", () => {
  expect(isDone).toBe(false);
});

test("describeTask construit la description", () => {
  expect(describeTask("Réviser", 1)).toBe("Réviser (priorité 1)");
  expect(describeTask("Sport", 3)).toBe("Sport (priorité 3)");
});

test("taskCount est passé à 1", () => {
  expect(taskCount).toBe(1);
});

// En dernier : ce test essaie de modifier appName, ce qui doit échouer.
test("appName est bien une constante (impossible à modifier)", () => {
  expect(() => {
    appName = "Autre chose";
  }).toThrow();
});
