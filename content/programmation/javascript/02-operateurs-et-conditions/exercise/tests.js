// Tests automatiques de l'exercice 2.

test("priorityLabel : 1, 2 et 3", () => {
  expect(priorityLabel(1)).toBe("haute");
  expect(priorityLabel(2)).toBe("moyenne");
  expect(priorityLabel(3)).toBe("basse");
});

test('priorityLabel : toute autre valeur donne "inconnue"', () => {
  expect(priorityLabel(4)).toBe("inconnue");
  expect(priorityLabel(0)).toBe("inconnue");
});

test('priorityLabel : le texte "1" n\'est pas une priorité valide', () => {
  expect(priorityLabel("1")).toBe("inconnue");
});

test("isUrgent : priorité 1 et pas terminée", () => {
  expect(isUrgent(1, false)).toBe(true);
});

test("isUrgent : une tâche terminée n'est jamais urgente", () => {
  expect(isUrgent(1, true)).toBe(false);
});

test("isUrgent : une priorité 2 ou 3 n'est pas urgente", () => {
  expect(isUrgent(2, false)).toBe(false);
  expect(isUrgent(3, false)).toBe(false);
});

test("displayTitle : garde un titre normal", () => {
  expect(displayTitle("Acheter du café")).toBe("Acheter du café");
});

test("displayTitle : remplace un titre vide ou absent", () => {
  expect(displayTitle("")).toBe("(sans titre)");
  expect(displayTitle(undefined)).toBe("(sans titre)");
});
