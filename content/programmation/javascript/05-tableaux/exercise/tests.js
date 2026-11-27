// Tests automatiques de l'exercice 5.

test("upperTitles met les titres en majuscules", () => {
  expect(upperTitles(["lire", "coder"])).toEqual(["LIRE", "CODER"]);
  expect(upperTitles([])).toEqual([]);
});

test("longTasks garde les durées strictement supérieures à 30", () => {
  expect(longTasks([45, 10, 120, 30])).toEqual([45, 120]);
});

test("totalMinutes additionne (et vaut 0 pour un tableau vide)", () => {
  expect(totalMinutes([45, 10, 120, 30])).toBe(205);
  expect(totalMinutes([])).toBe(0);
});

test("hasUrgent détecte une priorité 1", () => {
  expect(hasUrgent([3, 2, 1])).toBe(true);
  expect(hasUrgent([2, 3])).toBe(false);
});

test("sortedDurations trie numériquement", () => {
  expect(sortedDurations([10, 9, 100, 45])).toEqual([9, 10, 45, 100]);
});

test("sortedDurations ne modifie pas le tableau reçu", () => {
  const original = [30, 10, 20];
  sortedDurations(original);
  expect(original).toEqual([30, 10, 20]);
});

test("addTitle renvoie un nouveau tableau, sans modifier l'original", () => {
  const original = ["Lire"];
  const result = addTitle(original, "Coder");
  expect(result).toEqual(["Lire", "Coder"]);
  expect(original).toEqual(["Lire"]);
});
