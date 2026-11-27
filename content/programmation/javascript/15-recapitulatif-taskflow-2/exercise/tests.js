// Tests automatiques du récapitulatif 15.

const INITIAL = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 3, title: "Coder", priority: 1, done: false },
];

async function loadedStore() {
  const api = createMemoryApi(INITIAL);
  const store = new TaskStore(api);
  await store.load();
  return { store, api };
}

function messageOf(fn) {
  try {
    fn();
    return null;
  } catch (e) {
    return e;
  }
}

test("load charge les tâches depuis l'API et renvoie leur nombre", async () => {
  const api = createMemoryApi(INITIAL);
  const store = new TaskStore(api);
  expect(store.all).toEqual([]);
  expect(await store.load()).toBe(2);
  expect(store.all).toEqual(INITIAL);
});

test("add ajoute une tâche avec l'id suivant et la renvoie", async () => {
  const { store } = await loadedStore();
  const task = store.add("  Courir  ", 3);
  expect(task).toEqual({ id: 4, title: "Courir", priority: 3, done: false });
  expect(store.all).toHaveLength(3);
  expect(store.add("Nager").priority).toBe(2);
});

test("add refuse un titre vide (ValidationError)", async () => {
  const { store } = await loadedStore();
  const e = messageOf(() => store.add("   "));
  expect(e instanceof ValidationError).toBe(true);
  expect(e.message).toBe("Le titre est obligatoire");
});

test("add refuse un doublon, sans tenir compte des majuscules", async () => {
  const { store } = await loadedStore();
  const e = messageOf(() => store.add("LIRE"));
  expect(e instanceof ValidationError).toBe(true);
  expect(e.message).toBe("Cette tâche existe déjà");
});

test("toggle et remove", async () => {
  const { store } = await loadedStore();
  store.toggle(3);
  expect(store.all.find((t) => t.id === 3).done).toBe(true);
  store.remove(1);
  expect(store.all.map((t) => t.id)).toEqual([3]);
});

test("toggle et remove signalent une tâche introuvable", async () => {
  const { store } = await loadedStore();
  expect(() => store.toggle(99)).toThrow("Tâche introuvable");
  expect(() => store.remove(99)).toThrow("Tâche introuvable");
});

test("search ignore les majuscules et les espaces", async () => {
  const { store } = await loadedStore();
  expect(store.search("  co ").map((t) => t.title)).toEqual(["Coder"]);
  expect(store.search("zzz")).toEqual([]);
});

test("les tâches sont privées et all renvoie une copie", async () => {
  const { store } = await loadedStore();
  store.all.push({ id: 99 });
  expect(store.all).toHaveLength(2);
  expect(store.tasks).toBe(undefined);
});

test("stats", async () => {
  const { store } = await loadedStore();
  expect(store.stats).toEqual({ total: 2, done: 1, percent: 50 });
  expect(new TaskStore(createMemoryApi()).stats).toEqual({ total: 0, done: 0, percent: 0 });
});

test("save enregistre l'état courant dans l'API", async () => {
  const { store, api } = await loadedStore();
  store.add("Courir");
  await store.save();
  expect(api.peek().map((t) => t.title)).toEqual(["Lire", "Coder", "Courir"]);
});
