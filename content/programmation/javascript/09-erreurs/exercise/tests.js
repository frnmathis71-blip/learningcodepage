// Tests automatiques de l'exercice 9.

test("ValidationError hérite d'Error", () => {
  const e = new ValidationError("oups");
  expect(e instanceof Error).toBe(true);
  expect(e.name).toBe("ValidationError");
  expect(e.message).toBe("oups");
});

test("validateTitle renvoie le titre nettoyé", () => {
  expect(validateTitle("  Lire  ")).toBe("Lire");
});

test("validateTitle refuse un titre vide (même avec des espaces)", () => {
  expect(() => validateTitle("")).toThrow("Le titre est obligatoire");
  expect(() => validateTitle("   ")).toThrow("Le titre est obligatoire");
});

test("validateTitle refuse un titre de plus de 50 caractères", () => {
  expect(() => validateTitle("x".repeat(51))).toThrow("50 caractères");
  expect(validateTitle("x".repeat(50))).toHaveLength(50);
});

test("validateTitle lève bien une ValidationError", () => {
  let caught = null;
  try {
    validateTitle("");
  } catch (e) {
    caught = e;
  }
  expect(caught instanceof ValidationError).toBe(true);
});

test("parseTasks lit un JSON valide", () => {
  expect(parseTasks('["Lire", "Coder"]')).toEqual(["Lire", "Coder"]);
});

test("parseTasks renvoie [] pour un JSON invalide, sans planter", () => {
  expect(parseTasks("{ abîmé")).toEqual([]);
});

test("tryAddTask : titre valide", () => {
  expect(tryAddTask(["Lire"], " Coder ")).toEqual({ ok: true, tasks: ["Lire", "Coder"] });
});

test("tryAddTask : titre invalide → ok: false et message", () => {
  const r = tryAddTask(["Lire"], "  ");
  expect(r.ok).toBe(false);
  expect(r.tasks).toEqual(["Lire"]);
  expect(r.error).toBe("Le titre est obligatoire");
});

test("tryAddTask relance les erreurs qui ne sont pas des ValidationError", () => {
  // title n'est pas une chaîne : title.trim() lève une TypeError (un « bug »)
  expect(() => tryAddTask([], 42)).toThrow();
});
