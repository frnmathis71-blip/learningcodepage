// Tests automatiques de l'exercice 12.

test("createCounter : incrémente, décrémente, valeur de départ", () => {
  const c = createCounter(5);
  c.increment();
  c.increment();
  c.decrement();
  expect(c.value()).toBe(6);
  expect(createCounter().value()).toBe(0);
});

test("createCounter : chaque compteur est indépendant et privé", () => {
  const a = createCounter();
  const b = createCounter();
  a.increment();
  expect(a.value()).toBe(1);
  expect(b.value()).toBe(0);
  expect(a.count).toBe(undefined);
});

test("createIdGenerator : numérotation propre à chaque générateur", () => {
  const task = createIdGenerator("T");
  const user = createIdGenerator("U");
  expect(task()).toBe("T-1");
  expect(task()).toBe("T-2");
  expect(user()).toBe("U-1");
});

test("once n'appelle la fonction qu'une fois", () => {
  let calls = 0;
  const init = once((x) => {
    calls++;
    return x * 2;
  });
  expect(init(21)).toBe(42);
  expect(init(100)).toBe(42);
  expect(calls).toBe(1);
});

test("pomodoro.addMinutes ajoute toutes les minutes", () => {
  pomodoro.minutes = 0;
  pomodoro.addMinutes([5, 10]);
  expect(pomodoro.minutes).toBe(15);
});

test("le ticker fonctionne même détaché de l'objet", () => {
  pomodoro.minutes = 0;
  const ticker = pomodoro.getTicker();
  ticker();
  ticker();
  expect(pomodoro.minutes).toBe(2);
});
