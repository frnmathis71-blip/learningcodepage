// TaskFlow — connexion à l'API (corrigé).

// 1. await la réponse, vérifier ok (fetch ne lève rien sur un 500), lire le JSON.
async function loadTasks(fetchFn) {
  const response = await fetchFn("/api/tasks");
  if (!response.ok) {
    throw new Error("Erreur HTTP " + response.status);
  }
  return response.json();
}

// 2. On réutilise loadTasks : ses erreurs remontent automatiquement.
async function loadTodoTitles(fetchFn) {
  const tasks = await loadTasks(fetchFn);
  return tasks.filter((t) => !t.done).map((t) => t.title);
}

// Même modèle que loadTasks, pour l'utilisateur.
async function loadUser(fetchFn) {
  const response = await fetchFn("/api/user");
  if (!response.ok) {
    throw new Error("Erreur HTTP " + response.status);
  }
  return response.json();
}

// 3. Les deux requêtes partent en même temps.
async function loadDashboard(fetchFn) {
  const [tasks, user] = await Promise.all([loadTasks(fetchFn), loadUser(fetchFn)]);
  return { user: user.name, count: tasks.length };
}

// 4. « return await » : l'erreur est attrapée par le catch de CETTE tentative.
async function loadWithRetry(fetchFn, attempts) {
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await loadTasks(fetchFn);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

// ── Faux serveur pour la démonstration (ne pas modifier) ──────────
async function fakeFetch(url) {
  await new Promise((resolve) => setTimeout(resolve, 50));
  const data = {
    "/api/tasks": [
      { id: 1, title: "Lire", done: true },
      { id: 2, title: "Coder", done: false },
    ],
    "/api/user": { name: "Ada" },
  };
  return { ok: url in data, status: url in data ? 200 : 404, json: async () => data[url] };
}

loadTodoTitles(fakeFetch).then((titles) => console.log("À faire :", titles));
