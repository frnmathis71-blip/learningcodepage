// Tests automatiques de l'exercice 10.

test("slugify : minuscules, accents, tirets", () => {
  expect(slugify("Réviser le JavaScript !")).toBe("reviser-le-javascript");
  expect(slugify("Été  à   Kyoto")).toBe("ete-a-kyoto");
});

test("slugify : pas de tiret au début ni à la fin", () => {
  expect(slugify("  !Bonjour!  ")).toBe("bonjour");
  expect(slugify("TaskFlow 2.0")).toBe("taskflow-2-0");
});

test("extractTags renvoie les mots-clés sans #", () => {
  expect(extractTags("Lire #travail et #urgent")).toEqual(["travail", "urgent"]);
});

test("extractTags renvoie [] sans mot-clé", () => {
  expect(extractTags("Rien ici")).toEqual([]);
});

test("truncate coupe avec … et respecte la longueur max", () => {
  expect(truncate("Apprendre JavaScript", 10)).toBe("Apprendre…");
  expect(truncate("Apprendre JavaScript", 10)).toHaveLength(10);
});

test("truncate ne touche pas un texte assez court", () => {
  expect(truncate("Lire", 10)).toBe("Lire");
  expect(truncate("1234567890", 10)).toBe("1234567890");
});

test("parseDuration : formats acceptés", () => {
  expect(parseDuration("1h30")).toBe(90);
  expect(parseDuration("2h")).toBe(120);
  expect(parseDuration("1h05")).toBe(65);
  expect(parseDuration("45min")).toBe(45);
});

test("parseDuration : formats refusés → null", () => {
  expect(parseDuration("abc")).toBe(null);
  expect(parseDuration("1h30abc")).toBe(null);
  expect(parseDuration("")).toBe(null);
});
