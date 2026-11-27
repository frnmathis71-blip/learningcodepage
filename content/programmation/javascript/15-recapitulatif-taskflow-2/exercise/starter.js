// TaskFlow 2.0 — la couche « métier ».

class ValidationError extends Error {
  // À compléter (comme à la leçon 9)
}

class TaskStore {
  // À compléter : #api, #tasks, constructor, load, save, add, toggle,
  // remove, search, get all, get stats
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
