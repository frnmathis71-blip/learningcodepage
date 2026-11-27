// Tests automatiques de l'exercice 14. Chaque test utilise son propre faux serveur.

const TASKS = [
  { id: 1, title: "Lire", done: true },
  { id: 2, title: "Coder", done: false },
  { id: 3, title: "Courir", done: false },
];

/** Fabrique un faux fetch : routes = { url: données }, delay en ms, failures = nombre d'échecs 500 avant de répondre. */
function makeFetch({ delay = 5, failures = 0 } = {}) {
  let calls = 0;
  const routes = { "/api/tasks": TASKS, "/api/user": { name: "Ada" } };
  const fn = async (url) => {
    calls++;
    await new Promise((r) => setTimeout(r, delay));
    if (calls <= failures) return { ok: false, status: 500, json: async () => ({}) };
    if (!(url in routes)) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => routes[url] };
  };
  fn.calls = () => calls;
  return fn;
}

async function errorOf(promise) {
  try {
    await promise;
    return null;
  } catch (e) {
    return e.message;
  }
}

test("loadTasks renvoie les tâches", async () => {
  expect(await loadTasks(makeFetch())).toEqual(TASKS);
});

test("loadTasks lève une erreur sur un statut HTTP en échec", async () => {
  expect(await errorOf(loadTasks(makeFetch({ failures: 1 })))).toBe("Erreur HTTP 500");
});

test("loadTodoTitles garde les titres des tâches non terminées", async () => {
  expect(await loadTodoTitles(makeFetch())).toEqual(["Coder", "Courir"]);
});

test("loadDashboard renvoie l'utilisateur et le nombre de tâches", async () => {
  expect(await loadDashboard(makeFetch())).toEqual({ user: "Ada", count: 3 });
});

test("loadDashboard lance les deux requêtes en parallèle", async () => {
  const start = Date.now();
  await loadDashboard(makeFetch({ delay: 100 }));
  expect(Date.now() - start).toBeLessThan(180);
});

test("loadWithRetry réussit après deux échecs", async () => {
  const fetchFn = makeFetch({ failures: 2 });
  expect(await loadWithRetry(fetchFn, 3)).toEqual(TASKS);
  expect(fetchFn.calls()).toBe(3);
});

test("loadWithRetry relance l'erreur si toutes les tentatives échouent", async () => {
  const fetchFn = makeFetch({ failures: 5 });
  expect(await errorOf(loadWithRetry(fetchFn, 2))).toBe("Erreur HTTP 500");
  expect(fetchFn.calls()).toBe(2);
});
