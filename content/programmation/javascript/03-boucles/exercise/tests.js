// Tests automatiques de l'exercice 3.

test("countDone compte les tâches terminées", () => {
  expect(countDone([true, false, true])).toBe(2);
  expect(countDone([false, false])).toBe(0);
});

test("countDone fonctionne avec une liste vide", () => {
  expect(countDone([])).toBe(0);
});

test("totalMinutes additionne les durées", () => {
  expect(totalMinutes([30, 15, 45])).toBe(90);
  expect(totalMinutes([10])).toBe(10);
});

test("totalMinutes d'une liste vide vaut 0", () => {
  expect(totalMinutes([])).toBe(0);
});

test("firstUrgentIndex trouve la PREMIÈRE priorité 1", () => {
  expect(firstUrgentIndex([3, 2, 1, 1])).toBe(2);
  expect(firstUrgentIndex([1, 3])).toBe(0);
});

test("firstUrgentIndex renvoie -1 s'il n'y a aucune urgence", () => {
  expect(firstUrgentIndex([2, 3])).toBe(-1);
  expect(firstUrgentIndex([])).toBe(-1);
});
