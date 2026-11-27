// Tests automatiques de l'exercice 4.

test("formatDuration : heures et minutes", () => {
  expect(formatDuration(90)).toBe("1 h 30");
  expect(formatDuration(45)).toBe("0 h 45");
});

test("formatDuration : minutes toujours sur deux chiffres", () => {
  expect(formatDuration(120)).toBe("2 h 00");
  expect(formatDuration(65)).toBe("1 h 05");
});

test("createLabel avec une priorité", () => {
  expect(createLabel("Coder", 1)).toBe("Coder [P1]");
});

test("createLabel : priorité 2 par défaut", () => {
  expect(createLabel("Lire")).toBe("Lire [P2]");
});

test("isLong renvoie un booléen", () => {
  expect(isLong(75)).toBe(true);
  expect(isLong(60)).toBe(false);
  expect(isLong(10)).toBe(false);
});

test("applyToAll applique la fonction à chaque élément", () => {
  expect(applyToAll([30, 90], formatDuration)).toEqual(["0 h 30", "1 h 30"]);
  expect(applyToAll([1, 2, 3], (n) => n * 10)).toEqual([10, 20, 30]);
});

test("applyToAll ne modifie pas le tableau d'origine", () => {
  const original = [5, 10];
  applyToAll(original, (n) => n + 1);
  expect(original).toEqual([5, 10]);
});
