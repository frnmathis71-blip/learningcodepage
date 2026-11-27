// TaskFlow 2.0 — la couche « métier » (corrigé).

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

class TaskStore {
  // Données privées : on ne les modifie qu'à travers les méthodes.
  #api;
  #tasks = [];

  // Injection de dépendance : vraie API (fetch) ou faux serveur (tests).
  constructor(api) {
    this.#api = api;
  }

  async load() {
    this.#tasks = await this.#api.get();
    return this.#tasks.length;
  }

  async save() {
    await this.#api.put(this.#tasks);
  }

  add(title, priority = 2) {
    const clean = title.trim();
    if (clean === "") {
      throw new ValidationError("Le titre est obligatoire");
    }
    if (this.#tasks.some((t) => t.title.toLowerCase() === clean.toLowerCase())) {
      throw new ValidationError("Cette tâche existe déjà");
    }
    const id = Math.max(0, ...this.#tasks.map((t) => t.id)) + 1;
    const task = { id, title: clean, priority, done: false };
    this.#tasks = [...this.#tasks, task];
    return task;
  }

  // Méthode privée : un seul endroit pour l'erreur « introuvable ».
  #find(id) {
    const task = this.#tasks.find((t) => t.id === id);
    if (!task) throw new Error("Tâche introuvable");
    return task;
  }

  toggle(id) {
    this.#find(id);
    this.#tasks = this.#tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  }

  remove(id) {
    this.#find(id);
    this.#tasks = this.#tasks.filter((t) => t.id !== id);
  }

  search(text) {
    const needle = text.trim().toLowerCase();
    return this.#tasks.filter((t) => t.title.toLowerCase().includes(needle));
  }

  // Copie : l'extérieur ne peut pas modifier la liste privée.
  get all() {
    return [...this.#tasks];
  }

  // Recalculé à chaque lecture : jamais désynchronisé.
  get stats() {
    const total = this.#tasks.length;
    const done = this.#tasks.filter((t) => t.done).length;
    return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
  }
}

// ── Faux serveur (ne pas modifier) ────────────────────────────────
function createMemoryApi(initial = []) {
  let stored = JSON.stringify(initial);
  return {
    async get() {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return JSON.parse(stored);
    },
    async put(tasks) {
      await new Promise((resolve) => setTimeout(resolve, 20));
      stored = JSON.stringify(tasks);
    },
    peek: () => JSON.parse(stored),
  };
}

// ── Démonstration ─────────────────────────────────────────────────
async function demo() {
  const store = new TaskStore(createMemoryApi([{ id: 1, title: "Lire", priority: 2, done: false }]));
  await store.load();
  store.add("Coder TaskFlow 2.0", 1);
  try {
    store.add("   ");
  } catch (error) {
    console.log("Refusé :", error.message);
  }
  console.log(store.all, store.stats);
}
demo();
