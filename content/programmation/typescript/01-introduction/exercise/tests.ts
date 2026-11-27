// Tests automatiques de l'exercice 1 (lancés par le bouton « Vérifier »).

test("taskCount est un nombre qui vaut 0", () => {
  expect(typeof taskCount).toBe("number");
  expect(taskCount).toBe(0);
});

test("appName vaut toujours \"TaskFlow\"", () => {
  expect(appName).toBe("TaskFlow");
});

test("describeTask construit la description", () => {
  expect(describeTask("Réviser", 2)).toBe("Réviser (priorité 2)");
});

test("countWords compte les mots", () => {
  expect(countWords("Apprendre TypeScript vite")).toBe(3);
  expect(countWords("TaskFlow")).toBe(1);
});
