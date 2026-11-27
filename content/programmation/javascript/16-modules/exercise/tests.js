// Tests : on importe votre module exactement comme le ferait le reste de l'application.
import createTask, { describeTask, PRIORITY_LABELS } from "./main.js";

test("PRIORITY_LABELS est exporté", () => {
  expect(PRIORITY_LABELS).toEqual({ 1: "haute", 2: "moyenne", 3: "basse" });
});

test("describeTask est exporté et utilise formatDuration", () => {
  expect(describeTask({ title: "Réviser", priority: 2, minutes: 90 })).toBe("Réviser (moyenne, 1 h 30)");
  expect(describeTask({ title: "Courir", priority: 3, minutes: 5 })).toBe("Courir (basse, 0 h 05)");
});

test("createTask est l'export par défaut", () => {
  expect(typeof createTask).toBe("function");
  expect(createTask("Réviser le JS !")).toEqual({ title: "Réviser le JS !", priority: 2, minutes: 30, slug: "reviser-le-js" });
});

test("createTask refuse un titre trop long (MAX_TITLE_LENGTH)", () => {
  expect(() => createTask("x".repeat(51))).toThrow("Titre trop long");
  expect(createTask("x".repeat(50)).title).toHaveLength(50);
});
