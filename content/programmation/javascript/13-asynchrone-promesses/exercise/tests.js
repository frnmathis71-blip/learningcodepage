// Tests automatiques de l'exercice 13 (les tests asynchrones utilisent async/await,
// que vous découvrirez à la leçon suivante : « await » attend une promesse).

test("wait renvoie une promesse qui attend", async () => {
  const p = wait(20);
  expect(p instanceof Promise).toBe(true);
  const start = Date.now();
  await p;
  expect(Date.now() - start).toBeGreaterThan(15);
});

test("remind donne le message après le délai", async () => {
  const p = remind("Pause", 10);
  expect(p instanceof Promise).toBe(true);
  expect(await p).toBe("⏰ Pause");
});

test("withTimeout laisse passer une promesse rapide", async () => {
  expect(await withTimeout(remind("ok", 10), 200)).toBe("⏰ ok");
});

test("withTimeout rejette une promesse trop lente", async () => {
  let message = "";
  try {
    await withTimeout(remind("lent", 300), 30);
  } catch (e) {
    message = e.message;
  }
  expect(message).toBe("Délai dépassé");
});

test("loadAll renvoie les résultats dans l'ordre", async () => {
  const results = await loadAll([() => remind("A", 60), () => remind("B", 10)]);
  expect(results).toEqual(["⏰ A", "⏰ B"]);
});

test("loadAll lance tout en parallèle", async () => {
  const start = Date.now();
  await loadAll([() => wait(80), () => wait(80), () => wait(80)]);
  expect(Date.now() - start).toBeLessThan(200);
});

test("countdown compte à rebours", async () => {
  expect(await countdown(3)).toEqual([3, 2, 1]);
});
