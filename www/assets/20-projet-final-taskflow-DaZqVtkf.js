var e={summary:{number:20,title:`Projet final : TaskFlow, l'application web`,chapter:`JavaScript dans un vrai projet`,description:`Assembler tout le parcours : état, fonctions pures, DOM, événements, stockage.`,concepts:[`js.application-architecture`,`js.state`,`js.pure-functions`,`js.dom`,`js.events`,`js.local-storage`],items:[],requires:[`19-stockage-navigateur`],estimatedMinutes:90,track:`programmation/javascript`,slug:`20-projet-final-taskflow`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow, l'application complète`,exerciseType:`recap`},html:`<h2 id="le-defi">Le défi</h2>
<p>Depuis la leçon 1, TaskFlow a grandi : des variables, des fonctions, des
tableaux d&#39;objets, une classe, une API, et enfin une page. Ce projet final
assemble <strong>tout</strong> dans une vraie application web, utilisable au quotidien :
ajouter, cocher, supprimer, filtrer, compter… et tout retrouver au prochain
chargement.</p>
<p>Si vous réussissez ce projet sans regarder la solution, vous <strong>savez</strong>
programmer en JavaScript.</p>
<h2 id="l-39-architecture-recommandee">L&#39;architecture recommandée</h2>
<p>Toute application web, de TaskFlow à Gmail, suit le même schéma :</p>
<pre class="code-block" data-lang="text"><code class="hljs">   ┌──────────── ÉTAT ────────────┐        ┌──────── AFFICHAGE ────────┐
   │ tasks = [...], filter = &quot;all&quot;│ ─────► │ render() : l&#39;état → le DOM│
   └──────────────▲───────────────┘        └─────────────┬─────────────┘
                  │                                      │
          fonctions pures                         l&#39;utilisateur clique,
     (addTask, toggleTask, …)                       tape, envoie…
                  │                                      │
                  └──────── ÉVÉNEMENTS ◄─────────────────┘
                     update(nouvelÉtat) : save() + render()</code></pre>
<ol>
<li><strong>L&#39;état</strong> : toutes les données dans quelques variables (<code>tasks</code>, <code>filter</code>).</li>
<li><strong>Les fonctions pures</strong> (leçon 7) calculent un <strong>nouvel état</strong>, sans toucher au DOM.</li>
<li><strong><code>render()</code></strong> reconstruit l&#39;affichage <strong>entièrement</strong> à partir de l&#39;état.</li>
<li><strong>Les événements</strong> appellent les fonctions pures, puis une seule fonction
<code>update</code> qui <strong>enregistre</strong> (leçon 19) et <strong>réaffiche</strong>.</li>
</ol>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Ne modifiez <strong>jamais</strong> le DOM « à la main » dans les écouteurs (ajouter un
<code>&lt;li&gt;</code>, changer une classe…) : changez l&#39;<strong>état</strong>, puis appelez <code>render()</code>.
Ainsi, l&#39;affichage ne peut jamais être désynchronisé des données. C&#39;est
exactement le principe de React.</p>
</aside>
<h2 id="les-fonctionnalites-attendues">Les fonctionnalités attendues</h2>
<table>
<thead>
<tr>
<th>Fonction</th>
<th>Ce qu&#39;elle fait</th>
<th>Leçons</th>
</tr>
</thead>
<tbody><tr>
<td>Ajouter</td>
<td>formulaire, validation, priorité</td>
<td>4, 9, 18</td>
</tr>
<tr>
<td>Cocher / supprimer</td>
<td>clic sur le titre / sur ✕ (délégation, <code>closest</code>)</td>
<td>6, 18</td>
</tr>
<tr>
<td>Filtrer</td>
<td>toutes / à faire / terminées</td>
<td>5, 7</td>
</tr>
<tr>
<td>Effacer les terminées</td>
<td>un bouton</td>
<td>5</td>
</tr>
<tr>
<td>Statistiques</td>
<td>« 1 / 3 terminée(s) (33 %) »</td>
<td>5, 7</td>
</tr>
<tr>
<td>Persistance</td>
<td>tout est retrouvé après rechargement</td>
<td>19</td>
</tr>
<tr>
<td>Sécurité</td>
<td><code>textContent</code>, jamais de données dans <code>innerHTML</code></td>
<td>17</td>
</tr>
</tbody></table>
<h2 id="methode-de-travail">Méthode de travail</h2>
<ol>
<li>Écrivez et testez d&#39;abord les <strong>fonctions pures</strong> (cliquez sur <em>Vérifier</em> :
les premiers tests portent sur elles).</li>
<li>Puis <code>render()</code>, et vérifiez l&#39;aperçu.</li>
<li>Enfin les <strong>événements</strong>, un par un.</li>
</ol>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Dans <code>render()</code>, pensez au cas « liste vide » et respectez le filtre actif.
Et dans la délégation, le clic sur ✕ est <strong>aussi</strong> un clic sur le <code>&lt;li&gt;</code> :
testez le bouton <strong>avant</strong> le reste.</p>
</aside>
<h2 id="et-apres">Et après ?</h2>
<ul>
<li><strong>TypeScript</strong> : le parcours suivant reprend ce code pour le <strong>typer</strong>.
TypeScript vous dira, avant même d&#39;exécuter, si une tâche a oublié un champ.</li>
<li><strong>React</strong> : la même architecture (état → affichage), en plus confortable.</li>
<li><strong>Votre API PHP</strong> : remplacer <code>localStorage</code> par des appels <code>fetch</code> (leçon 14).</li>
</ul>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>État (données) → <code>render()</code> (affichage) ; événements → nouvel état → <code>update()</code>.</li>
<li>Fonctions pures pour la logique, testables sans page.</li>
<li>Une seule fonction qui enregistre et réaffiche : jamais de désynchronisation.</li>
<li>Vous avez parcouru tout le JavaScript fondamental : bravo !</li>
</ul>
</aside>
`,exercise:{number:20,title:`TaskFlow, l'application complète`,type:`recap`,hints:[`<p>Reprenez vos fonctions de TaskFlow 1.0 (leçon 7) pour la partie 1.
<code>clearDone</code> : <code>tasks.filter((t) =&gt; !t.done)</code>.</p>
`,`<p>Dans <code>startApp</code>, écrivez une fonction <code>update(newTasks)</code> qui fait
<code>tasks = newTasks; save(); render();</code>, et appelez-la dans TOUS les écouteurs.</p>
`,`<p>Délégation dans la liste : testez d&#39;abord le bouton,
<code>if (event.target.closest(&quot;.delete&quot;)) { update(removeTask(tasks, id)); return; }</code>,
puis le cochage. Pour les filtres : un écouteur sur chaque bouton
<code>document.querySelectorAll(&quot;[data-filter]&quot;)</code>, qui lit <code>button.dataset.filter</code>.</p>
`],storyHtml:`<p>C&#39;est le projet final : une vraie application TaskFlow, que vous pourriez
utiliser tous les jours. La page HTML est prête (<code>page.html</code>). Le squelette
du code est en place : à vous de le remplir, partie par partie.</p>
`,instructionsHtml:`<p><strong>Partie 1 — fonctions pures</strong> (sans DOM), sur un tableau <code>tasks</code> de
<code>{ id, title, priority, done }</code>, qui renvoient un <strong>nouveau</strong> tableau :
<code>addTask(tasks, title, priority)</code> (id = plus grand + 1), <code>toggleTask(tasks, id)</code>,
<code>removeTask(tasks, id)</code>, <code>clearDone(tasks)</code>, <code>filterTasks(tasks, filter)</code>
(<code>&quot;all&quot;</code>, <code>&quot;todo&quot;</code>, <code>&quot;done&quot;</code>) et <code>statsText(tasks)</code> qui renvoie
<code>&quot;1 / 3 terminée(s) (33 %)&quot;</code> (<code>&quot;0 / 0 terminée(s) (0 %)&quot;</code> si vide).</p>
<p><strong>Partie 2 — <code>startApp()</code></strong> (appelée en bas du fichier) :</p>
<ul>
<li>charge les tâches depuis <code>localStorage</code> (clé <code>&quot;taskflow:v2&quot;</code>, <code>[]</code> si
absente ou abîmée) ; chaque modification est <strong>enregistrée</strong> ;</li>
<li><code>render()</code> affiche les tâches <strong>du filtre actif</strong> dans <code>#task-list</code>, une
par <code>&lt;li data-id=&quot;…&quot;&gt;</code> contenant
<code>&lt;span class=&quot;title&quot;&gt;[P1] Coder&lt;/span&gt;</code> et <code>&lt;button class=&quot;delete&quot;&gt;✕&lt;/button&gt;</code>,
avec la classe <code>done</code> si besoin, puis met à jour <code>#stats</code> ;</li>
<li>formulaire <code>#add-form</code> : ajoute la tâche (titre nettoyé, priorité
numérique de <code>#priority</code>), ou affiche <code>&quot;Le titre est obligatoire&quot;</code> dans
<code>#error</code> ; vide le champ après un ajout ;</li>
<li>clic sur <code>.delete</code> → supprime ; clic ailleurs sur un <code>&lt;li&gt;</code> → coche/décoche ;</li>
<li>boutons <code>[data-filter]</code> → change le filtre, et seul le bouton actif a la
classe <code>active</code> ;</li>
<li><code>#clear-done</code> → supprime les tâches terminées.</li>
</ul>
`,solutionNotesHtml:`<p>Toute l&#39;application repose sur trois idées : un <strong>état</strong> (<code>tasks</code>,
<code>filter</code>), des <strong>fonctions pures</strong> qui calculent le nouvel état, et une
fonction <strong><code>update</code></strong> qui enregistre puis réaffiche <strong>tout</strong> avec <code>render()</code>.
Aucun écouteur ne modifie le DOM directement : l&#39;affichage ne peut jamais
mentir. Félicitations, vous avez terminé le parcours JavaScript !</p>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:4e3,mode:`dom`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — l'application complète.
// Une tâche : { id, title, priority, done }

// ═══ Partie 1 : fonctions pures (aucun accès au DOM ici) ═══════════════

function addTask(tasks, title, priority) {
  // À compléter…
}

function toggleTask(tasks, id) {
  // À compléter…
}

function removeTask(tasks, id) {
  // À compléter…
}

function clearDone(tasks) {
  // À compléter…
}

function filterTasks(tasks, filter) {
  // À compléter…
}

// "1 / 3 terminée(s) (33 %)"
function statsText(tasks) {
  // À compléter…
}

// ═══ Partie 2 : l'application ═══════════════════════════════════════════

const STORAGE_KEY = "taskflow:v2";

function startApp() {
  const list = document.querySelector("#task-list");
  // État de l'application
  let tasks = []; // à charger depuis localStorage
  let filter = "all";

  function save() {
    // À compléter…
  }

  function render() {
    // À compléter…
  }

  // Une seule fonction pour changer l'état : enregistre puis réaffiche.
  function update(newTasks) {
    tasks = newTasks;
    save();
    render();
  }

  // À compléter : formulaire, liste (délégation), filtres, #clear-done

  render();
}

startApp();
`,solution:`// TaskFlow — l'application complète (corrigé).
// Une tâche : { id, title, priority, done }

// ═══ Partie 1 : fonctions pures (aucun accès au DOM ici) ═══════════════

function addTask(tasks, title, priority) {
  const id = Math.max(0, ...tasks.map((t) => t.id)) + 1;
  return [...tasks, { id, title, priority, done: false }];
}

function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}

function clearDone(tasks) {
  return tasks.filter((t) => !t.done);
}

function filterTasks(tasks, filter) {
  if (filter === "todo") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

function statsText(tasks) {
  const done = tasks.filter((t) => t.done).length;
  const percent = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);
  return \`\${done} / \${tasks.length} terminée(s) (\${percent} %)\`;
}

// ═══ Partie 2 : l'application ═══════════════════════════════════════════

const STORAGE_KEY = "taskflow:v2";

/** Lecture défensive (leçon 19) : jamais de plantage au démarrage. */
function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function startApp() {
  const form = document.querySelector("#add-form");
  const titleInput = document.querySelector("#title");
  const prioritySelect = document.querySelector("#priority");
  const error = document.querySelector("#error");
  const list = document.querySelector("#task-list");
  const stats = document.querySelector("#stats");
  const filterButtons = document.querySelectorAll("[data-filter]");

  // ── État ──
  let tasks = loadTasks();
  let filter = "all";

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // ── Affichage : tout est reconstruit à partir de l'état ──
  function render() {
    list.replaceChildren();
    for (const task of filterTasks(tasks, filter)) {
      const li = document.createElement("li");
      li.dataset.id = task.id;
      li.classList.toggle("done", task.done);
      const title = document.createElement("span");
      title.className = "title";
      title.textContent = \`[P\${task.priority}] \${task.title}\`; // textContent : pas de XSS
      const del = document.createElement("button");
      del.type = "button";
      del.className = "delete";
      del.textContent = "✕";
      del.setAttribute("aria-label", \`Supprimer \${task.title}\`);
      li.append(title, del);
      list.append(li);
    }
    for (const button of filterButtons) {
      button.classList.toggle("active", button.dataset.filter === filter);
    }
    stats.textContent = statsText(tasks);
  }

  // ── Une seule façon de changer les tâches : enregistrer puis réafficher ──
  function update(newTasks) {
    tasks = newTasks;
    save();
    render();
  }

  // ── Événements ──
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (title === "") {
      error.textContent = "Le titre est obligatoire";
      return;
    }
    error.textContent = "";
    titleInput.value = "";
    update(addTask(tasks, title, Number(prioritySelect.value)));
  });

  // Délégation : le bouton ✕ d'abord (son clic est aussi un clic sur le <li>).
  list.addEventListener("click", (event) => {
    const li = event.target.closest("li");
    if (!li) return;
    const id = Number(li.dataset.id);
    if (event.target.closest(".delete")) {
      update(removeTask(tasks, id));
    } else {
      update(toggleTask(tasks, id));
    }
  });

  for (const button of filterButtons) {
    button.addEventListener("click", () => {
      filter = button.dataset.filter;
      render(); // le filtre ne change pas les données : pas besoin d'enregistrer
    });
  }

  document.querySelector("#clear-done").addEventListener("click", () => update(clearDone(tasks)));

  render();
}

startApp();
`,tests:`// Tests du projet final : d'abord les fonctions pures, puis l'application.

const sample = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 3, title: "Coder", priority: 1, done: false },
];

test("Partie 1 — addTask, toggleTask, removeTask", () => {
  expect(addTask(sample, "Courir", 3)[2]).toEqual({ id: 4, title: "Courir", priority: 3, done: false });
  expect(addTask([], "A", 1)[0].id).toBe(1);
  expect(toggleTask(sample, 3)[1].done).toBe(true);
  expect(removeTask(sample, 1).map((t) => t.id)).toEqual([3]);
  expect(sample).toHaveLength(2); // rien n'a été modifié
});

test("Partie 1 — clearDone, filterTasks", () => {
  expect(clearDone(sample).map((t) => t.title)).toEqual(["Coder"]);
  expect(filterTasks(sample, "all")).toHaveLength(2);
  expect(filterTasks(sample, "todo").map((t) => t.title)).toEqual(["Coder"]);
  expect(filterTasks(sample, "done").map((t) => t.title)).toEqual(["Lire"]);
});

test("Partie 1 — statsText", () => {
  expect(statsText(sample)).toBe("1 / 2 terminée(s) (50 %)");
  expect(statsText([...sample, { id: 9, title: "x", priority: 3, done: false }])).toBe("1 / 3 terminée(s) (33 %)");
  expect(statsText([])).toBe("0 / 0 terminée(s) (0 %)");
});

// ── Partie 2 : on utilise la page comme un utilisateur ──
const $ = (s) => document.querySelector(s);
const titles = () => [...document.querySelectorAll("#task-list li .title")].map((el) => el.textContent);
const liOf = (title) => [...document.querySelectorAll("#task-list li")].find((li) => li.textContent.includes(title));
function submit(title, priority = "2") {
  $("#title").value = title;
  $("#priority").value = priority;
  $("#add-form").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
}
const stored = () => JSON.parse(localStorage.getItem("taskflow:v2") ?? "null");

test("Partie 2 — ajouter des tâches via le formulaire", () => {
  submit("Lire la leçon 20", "2");
  submit("Coder le projet", "1");
  submit("  Faire une pause  ", "3");
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P1] Coder le projet", "[P3] Faire une pause"]);
  expect($("#title").value).toBe("");
});

test("Partie 2 — titre vide : message d'erreur, rien n'est ajouté", () => {
  submit("   ");
  expect($("#error").textContent).toBe("Le titre est obligatoire");
  expect(titles()).toHaveLength(3);
  submit("Courir");
  expect($("#error").textContent).toBe("");
});

test("Partie 2 — chaque <li> a son titre et son bouton ✕", () => {
  const li = liOf("Coder le projet");
  expect(li.dataset.id).toBe("2");
  expect(li.querySelector(".title").textContent).toBe("[P1] Coder le projet");
  expect(li.querySelector("button.delete")).not.toBe(null);
});

test("Partie 2 — cocher une tâche, et les statistiques", () => {
  liOf("Coder le projet").querySelector(".title").click();
  expect(liOf("Coder le projet").classList.contains("done")).toBe(true);
  expect($("#stats").textContent).toBe("1 / 4 terminée(s) (25 %)");
});

test("Partie 2 — supprimer avec ✕ (sans cocher)", () => {
  liOf("Courir").querySelector(".delete").click();
  expect(titles()).not.toContain("[P2] Courir");
  expect($("#stats").textContent).toBe("1 / 3 terminée(s) (33 %)");
});

test("Partie 2 — filtres et bouton actif", () => {
  $('[data-filter="todo"]').click();
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P3] Faire une pause"]);
  expect($('[data-filter="todo"]').classList.contains("active")).toBe(true);
  expect($('[data-filter="all"]').classList.contains("active")).toBe(false);
  $('[data-filter="done"]').click();
  expect(titles()).toEqual(["[P1] Coder le projet"]);
  $('[data-filter="all"]').click();
  expect(titles()).toHaveLength(3);
});

test("Partie 2 — effacer les terminées", () => {
  $("#clear-done").click();
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P3] Faire une pause"]);
});

test("Partie 2 — tout est enregistré dans localStorage", () => {
  expect(stored().map((t) => t.title)).toEqual(["Lire la leçon 20", "Faire une pause"]);
});

test("Partie 2 — au redémarrage, les tâches sont rechargées", () => {
  // On simule un rechargement : une page neuve (sans écouteurs), même stockage.
  for (const sel of ["#add-form", "#task-list", "#clear-done", ".filters"]) {
    const el = document.querySelector(sel);
    el.replaceWith(el.cloneNode(true));
  }
  document.querySelector("#task-list").replaceChildren();
  startApp();
  expect(titles()).toEqual(["[P2] Lire la leçon 20", "[P3] Faire une pause"]);
});

test("Partie 2 — pas de faille XSS dans les titres", () => {
  submit("<img src=x>");
  expect(liOf("<img src=x>").querySelector("img")).toBe(null);
});
`,files:[],page:{html:`<h1>✅ TaskFlow</h1>
<form id="add-form">
  <input id="title" placeholder="Nouvelle tâche" aria-label="Titre de la tâche" autocomplete="off">
  <select id="priority" aria-label="Priorité">
    <option value="1">Haute</option>
    <option value="2" selected>Moyenne</option>
    <option value="3">Basse</option>
  </select>
  <button type="submit">Ajouter</button>
</form>
<p id="error" role="alert"></p>
<nav class="filters" aria-label="Filtres">
  <button type="button" data-filter="all" class="active">Toutes</button>
  <button type="button" data-filter="todo">À faire</button>
  <button type="button" data-filter="done">Terminées</button>
</nav>
<ul id="task-list"></ul>
<footer>
  <span id="stats"></span>
  <button type="button" id="clear-done">Effacer les terminées</button>
</footer>
`,css:`body { max-width: 560px; }
form, .filters, footer { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; margin: 8px 0; }
#title { flex: 1; min-width: 160px; }
#error { color: #c4232b; min-height: 1.4em; margin: 4px 0; }
.filters button.active { background: #2459c4; color: #fff; border-color: #2459c4; }
button { padding: 4px 10px; border: 1px solid #c8ced6; border-radius: 6px; background: #f3f5f8; cursor: pointer; }
#task-list { list-style: none; padding: 0; }
#task-list li { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; margin: 4px 0; border: 1px solid #d5dae1; border-radius: 6px; cursor: pointer; }
#task-list li.done .title { text-decoration: line-through; color: #777; }
.delete { border: none; background: none; color: #c4232b; font-size: 1rem; }
footer { justify-content: space-between; color: #555; }
`}},data:null}};export{e as default};