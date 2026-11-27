// TaskFlow — connexion à l'API.

// 1. Tâches depuis /api/tasks, ou Error("Erreur HTTP 500")
async function loadTasks(fetchFn) {
  const response = fetchFn("/api/tasks");
  return response.json();
}

// 2. Titres des tâches non terminées
async function loadTodoTitles(fetchFn) {
  // À compléter…
}

// 3. { user, count }, avec les deux requêtes en parallèle
async function loadDashboard(fetchFn) {
  // À compléter…
}

// 4. Réessaie jusqu'à attempts fois
async function loadWithRetry(fetchFn, attempts) {
  return loadTasks(fetchFn);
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
