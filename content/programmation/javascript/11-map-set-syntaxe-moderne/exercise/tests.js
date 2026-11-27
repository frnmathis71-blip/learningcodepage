// Tests automatiques de l'exercice 11.

const sample = [
  { title: "Lire", priority: 2, tags: ["perso", "lecture"], owner: { name: "Ada" } },
  { title: "Coder", priority: 1, tags: ["travail", "perso"] },
  { title: "Courir", priority: 2, owner: null },
];

test("uniqueTags : sans doublon, dans l'ordre, malgré les tags manquants", () => {
  expect(uniqueTags(sample)).toEqual(["perso", "lecture", "travail"]);
  expect(uniqueTags([])).toEqual([]);
});

test("groupByPriority renvoie une Map priorité → titres", () => {
  const groups = groupByPriority(sample);
  expect(groups instanceof Map).toBe(true);
  expect(groups.get(1)).toEqual(["Coder"]);
  expect(groups.get(2)).toEqual(["Lire", "Courir"]);
  expect(groups.size).toBe(2);
});

test("ownerName : nom, responsable null ou absent", () => {
  expect(ownerName(sample[0])).toBe("Ada");
  expect(ownerName(sample[1])).toBe("Personne");
  expect(ownerName(sample[2])).toBe("Personne");
  expect(ownerName({ title: "x", owner: {} })).toBe("Personne");
});

test("average accepte un nombre quelconque d'arguments", () => {
  expect(average(10, 20)).toBe(15);
  expect(average(1, 2, 3, 4)).toBe(2.5);
  expect(average()).toBe(0);
});

test("createSettings : valeurs par défaut et valeurs données", () => {
  expect(createSettings()).toEqual({ theme: "clair", lang: "fr", pageSize: 20 });
  expect(createSettings({ theme: "sombre" })).toEqual({ theme: "sombre", lang: "fr", pageSize: 20 });
  expect(createSettings({ pageSize: 50, lang: "en" })).toEqual({ theme: "clair", lang: "en", pageSize: 50 });
});
