var e={summary:{number:15,title:`Récapitulatif : TaskFlow 2.0`,chapter:`JavaScript asynchrone`,description:`Une classe, des erreurs personnalisées, une API asynchrone : la version 2.0 de TaskFlow.`,concepts:[`js.classes`,`js.private-fields`,`js.custom-errors`,`js.async-functions`,`js.fetch`,`js.dependency-injection`],items:[],requires:[`14-async-await-fetch`],estimatedMinutes:50,track:`programmation/javascript`,slug:`15-recapitulatif-taskflow-2`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow 2.0`,exerciseType:`recap`},html:`<h2 id="pourquoi-ce-recapitulatif">Pourquoi ce récapitulatif ?</h2>
<p>TaskFlow 1.0 (leçon 7) était un ensemble de fonctions pures sur un tableau.
Depuis, vous avez appris les <strong>classes</strong>, les <strong>erreurs</strong>, le <strong>texte</strong>, les
<strong>closures</strong> et l&#39;<strong>asynchrone</strong>. TaskFlow 2.0 les réunit, avec
l&#39;architecture d&#39;une vraie application qui parle à un serveur.</p>
<h2 id="l-39-architecture-de-taskflow-2-0">L&#39;architecture de TaskFlow 2.0</h2>
<pre class="code-block" data-lang="text"><code class="hljs">                 ┌────────────────────────── TaskStore ──────────────────────────┐
  interface  ──► │ add(), toggle(), remove(), search(), stats                    │
  (plus tard)    │ #tasks (privé)          ValidationError si saisie invalide    │
                 │ load() / save()  ──►  api.get / api.put  (asynchrones)        │
                 └───────────────────────────────┬───────────────────────────────┘
                                                 │  injection de dépendance
                                     vraie API PHP (fetch)  ou  faux serveur (tests)</code></pre>
<ul>
<li><strong><code>TaskStore</code></strong> est la seule classe qui détient les tâches (champ privé).</li>
<li>Les <strong>saisies invalides</strong> lèvent une <code>ValidationError</code> : l&#39;interface pourra
afficher le message.</li>
<li>Le <strong>stockage</strong> est délégué à un objet <code>api</code> reçu dans le constructeur :
en production, il utilisera <code>fetch</code> vers votre API PHP ; dans les tests, un
faux serveur en mémoire.</li>
</ul>
<h2 id="rappels-utiles">Rappels utiles</h2>
<table>
<thead>
<tr>
<th>Besoin</th>
<th>Outil</th>
<th>Leçon</th>
</tr>
</thead>
<tbody><tr>
<td>Garder les tâches privées</td>
<td><code>#tasks</code></td>
<td>8</td>
</tr>
<tr>
<td>Refuser un titre vide</td>
<td><code>throw new ValidationError(…)</code></td>
<td>9</td>
</tr>
<tr>
<td>Nettoyer et chercher du texte</td>
<td><code>trim</code>, <code>toLowerCase</code>, <code>includes</code></td>
<td>10</td>
</tr>
<tr>
<td>Des données parfois absentes</td>
<td><code>?.</code>, <code>??</code></td>
<td>11</td>
</tr>
<tr>
<td>Attendre le serveur</td>
<td><code>async</code> / <code>await</code>, <code>try/catch</code></td>
<td>13–14</td>
</tr>
</tbody></table>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Une méthode <code>async</code> renvoie une <strong>promesse</strong> : <code>store.load()</code> sans <code>await</code>
ne charge rien « tout de suite ». Pensez à <code>await store.load()</code>.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Les accesseurs (<code>get stats</code>) recalculent la valeur à chaque lecture : pas
besoin de tenir des compteurs à jour à la main, ils ne peuvent jamais être
faux.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Une classe qui protège ses données et expose des méthodes claires.</li>
<li>Des erreurs personnalisées pour les saisies, propagées jusqu&#39;à l&#39;interface.</li>
<li>Un stockage asynchrone injecté : le même code marche avec la vraie API et avec un faux serveur.</li>
</ul>
</aside>
`,exercise:{number:15,title:`TaskFlow 2.0`,type:`recap`,hints:[`<p>Squelette : <code>class TaskStore { #api; #tasks = []; constructor(api) { this.#api = api; } … }</code>.
Les méthodes <code>load</code> et <code>save</code> sont précédées de <code>async</code>.</p>
`,`<p>Doublon : <code>this.#tasks.some((t) =&gt; t.title.toLowerCase() === clean.toLowerCase())</code>.
Tâche introuvable : <code>const task = this.#tasks.find((t) =&gt; t.id === id); if (!task) throw new Error(&quot;Tâche introuvable&quot;);</code>.</p>
`,`<p><code>get all() { return [...this.#tasks]; }</code> : on renvoie une copie pour que
personne ne modifie la liste privée de l&#39;extérieur.</p>
`],storyHtml:`<p>TaskFlow 2.0 est prête à être branchée sur un vrai serveur. Toute la logique
tient dans une classe, <code>TaskStore</code>. Le faux serveur <code>createMemoryApi</code> (en
bas du fichier, à ne pas modifier) simule l&#39;API.</p>
`,instructionsHtml:`<p>Écrivez la classe <code>ValidationError</code> (comme à la leçon 9) et la classe
<code>TaskStore</code> :</p>
<ul>
<li><code>constructor(api)</code> : garde l&#39;<code>api</code> et démarre avec une liste vide, dans un
champ <strong>privé</strong> <code>#tasks</code>.</li>
<li><code>async load()</code> : <code>this.#tasks = await api.get()</code> ; renvoie le nombre de
tâches chargées.</li>
<li><code>async save()</code> : appelle <code>await api.put(tâches)</code>.</li>
<li><code>add(title, priority = 2)</code> : titre nettoyé ; <code>ValidationError(&quot;Le titre est obligatoire&quot;)</code>
s&#39;il est vide ; <code>ValidationError(&quot;Cette tâche existe déjà&quot;)</code> si une tâche a
déjà ce titre (sans tenir compte des majuscules) ; sinon ajoute
<code>{ id, title, priority, done: false }</code> (id = plus grand + 1) et <strong>renvoie</strong>
la tâche.</li>
<li><code>toggle(id)</code> et <code>remove(id)</code> ; les deux lèvent <code>Error(&quot;Tâche introuvable&quot;)</code>
si l&#39;id n&#39;existe pas.</li>
<li><code>search(text)</code> : les tâches dont le titre contient le texte (sans tenir
compte des majuscules ni des espaces autour).</li>
<li>getter <code>all</code> : une <strong>copie</strong> du tableau des tâches.</li>
<li>getter <code>stats</code> : <code>{ total, done, percent }</code> (percent arrondi, 0 si vide).</li>
</ul>
`,solutionNotesHtml:`<p>Vous avez assemblé une vraie couche « métier » : données privées, règles de
validation, erreurs explicites, stockage asynchrone injecté. C&#39;est exactement
ce que fera votre site quand l&#39;API PHP sera prête. Prochaine étape :
l&#39;<strong>interface</strong> (le DOM), puis le passage à <strong>TypeScript</strong>, qui vérifiera
automatiquement la forme de chaque tâche.</p>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:4e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow 2.0 — la couche « métier ».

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
`,solution:`// TaskFlow 2.0 — la couche « métier » (corrigé).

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
`,tests:`// Tests automatiques du récapitulatif 15.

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
`,files:[],page:null},data:null}};export{e as default};