var e={summary:{number:7,title:`Récapitulatif : TaskFlow, première version`,chapter:`Les bases de JavaScript`,description:`Assembler variables, conditions, fonctions, tableaux et objets dans une vraie petite application.`,concepts:[`js.functions`,`js.arrays`,`js.objects`,`js.immutability`,`js.pure-functions`],items:[],requires:[`06-objets`],estimatedMinutes:45,track:`programmation/javascript`,slug:`07-recapitulatif-taskflow`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow 1.0`,exerciseType:`recap`},html:`<h2 id="pourquoi-un-recapitulatif">Pourquoi un récapitulatif ?</h2>
<p>Vous connaissez maintenant les briques essentielles du langage. Le plus dur
n&#39;est plus de comprendre chaque brique, mais de <strong>les assembler</strong> pour
construire quelque chose de complet. C&#39;est l&#39;objet de cet exercice : la
<strong>première vraie version de TaskFlow</strong>.</p>
<h2 id="ce-que-vous-allez-reutiliser">Ce que vous allez réutiliser</h2>
<table>
<thead>
<tr>
<th>Leçon</th>
<th>Notion</th>
<th>Dans TaskFlow</th>
</tr>
</thead>
<tbody><tr>
<td>1</td>
<td><code>const</code> / <code>let</code>, gabarits <code>\${}</code></td>
<td>l&#39;affichage des tâches</td>
</tr>
<tr>
<td>2</td>
<td><code>===</code>, conditions, ternaire</td>
<td>les filtres « à faire » / « terminées »</td>
</tr>
<tr>
<td>3</td>
<td>boucles</td>
<td>(remplacées par les méthodes de tableaux !)</td>
</tr>
<tr>
<td>4</td>
<td>fonctions, paramètres par défaut</td>
<td>une fonction par action</td>
</tr>
<tr>
<td>5</td>
<td><code>map</code>, <code>filter</code>, <code>find</code>, <code>reduce</code>, <code>...</code></td>
<td>ajouter, supprimer, filtrer, compter</td>
</tr>
<tr>
<td>6</td>
<td>objets, spread, références</td>
<td>chaque tâche est un objet</td>
</tr>
</tbody></table>
<h2 id="l-39-architecture-des-donnees-des-fonctions-pures">L&#39;architecture : des données + des fonctions pures</h2>
<p>Une application, c&#39;est d&#39;abord des <strong>données</strong> (ici, un tableau de tâches)
et des <strong>actions</strong> qui les font évoluer (ajouter, cocher, supprimer…).</p>
<p>On va écrire chaque action comme une <strong>fonction pure</strong> :</p>
<ul>
<li>elle <strong>reçoit</strong> le tableau de tâches actuel (et ce qu&#39;il faut : un titre, un id…) ;</li>
<li>elle <strong>renvoie</strong> un <strong>nouveau</strong> tableau, sans jamais modifier celui reçu ;</li>
<li>avec les mêmes entrées, elle donne <strong>toujours</strong> le même résultat.</li>
</ul>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Chaque action renvoie un nouvel état ; l&#x27;ancien reste intact.</span>
<span class="hljs-keyword">let</span> tasks = [];
tasks = <span class="hljs-title function_">addTask</span>(tasks, <span class="hljs-string">&quot;Lire&quot;</span>, <span class="hljs-number">2</span>);
tasks = <span class="hljs-title function_">addTask</span>(tasks, <span class="hljs-string">&quot;Coder&quot;</span>, <span class="hljs-number">1</span>);
tasks = <span class="hljs-title function_">toggleTask</span>(tasks, <span class="hljs-number">1</span>);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">render</span>(tasks));</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Pourquoi s&#39;imposer cette discipline ? Parce que c&#39;est <strong>exactement</strong> ainsi
que fonctionnent React (le framework de ce site !) et la plupart des
applications modernes : on ne modifie jamais l&#39;état, on en crée un nouveau.
Les bugs du type « mais qui a modifié ça ? » disparaissent.</p>
</aside>
<h2 id="generer-un-identifiant">Générer un identifiant</h2>
<p>Chaque tâche a un <code>id</code> unique. Une méthode simple : prendre le plus grand id
existant et ajouter 1.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> ids = tasks.<span class="hljs-title function_">map</span>(<span class="hljs-function">(<span class="hljs-params">t</span>) =&gt;</span> t.<span class="hljs-property">id</span>);        <span class="hljs-comment">// [1, 2, 5]</span>
<span class="hljs-keyword">const</span> nextId = <span class="hljs-title class_">Math</span>.<span class="hljs-title function_">max</span>(<span class="hljs-number">0</span>, ...ids) + <span class="hljs-number">1</span>;     <span class="hljs-comment">// 6  (0 si la liste est vide)</span></code></pre>
<p><code>Math.max(...ids)</code> « étale » le tableau en arguments : <code>Math.max(1, 2, 5)</code>.</p>
<h2 id="pieges-courants">Pièges courants</h2>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Modifier au lieu de copier</strong> : <code>task.done = !task.done</code> dans un <code>map</code>
modifie l&#39;objet d&#39;origine. Écrivez <code>{ ...t, done: !t.done }</code>.</p>
</aside>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Diviser par zéro</strong> : un pourcentage sur une liste vide donne <code>NaN</code>
(0 / 0). Pensez au cas « aucune tâche ».</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Une application = des données + des fonctions qui les transforment.</li>
<li>Fonction pure : reçoit l&#39;état, renvoie un nouvel état, ne modifie rien.</li>
<li><code>map</code> + spread pour modifier un élément, <code>filter</code> pour supprimer, <code>[...t, x]</code> pour ajouter.</li>
<li>Toujours penser aux cas limites : liste vide, id inexistant.</li>
</ul>
</aside>
`,exercise:{number:7,title:`TaskFlow 1.0`,type:`recap`,hints:[`<p><code>addTask</code> : <code>const clean = title.trim(); if (clean === &quot;&quot;) return tasks;</code>,
puis <code>const nextId = Math.max(0, ...tasks.map((t) =&gt; t.id)) + 1;</code> et
<code>return [...tasks, { id: nextId, title: clean, priority, done: false }];</code>.</p>
`,`<p><code>toggleTask</code> : <code>tasks.map((t) =&gt; (t.id === id ? { ...t, done: !t.done } : t))</code>.
<code>removeTask</code> : <code>tasks.filter((t) =&gt; t.id !== id)</code>.</p>
`,`<p><code>render</code> : triez une <strong>copie</strong> : <code>[...tasks].sort((a, b) =&gt; a.priority - b.priority)</code>,
puis <code>map</code> vers une ligne de texte, puis <code>.join(&quot;\\n&quot;)</code>.</p>
`],storyHtml:`<p>C&#39;est le grand jour : TaskFlow passe en <strong>version 1.0</strong>. Toute la logique de
l&#39;application tient dans six fonctions. Écrivez-les, et la liste de tâches
fonctionnera de bout en bout (cliquez sur <em>Exécuter</em> pour voir la démo en
bas du fichier).</p>
`,instructionsHtml:`<p>Une tâche est un objet <code>{ id, title, priority, done }</code>. Toutes les fonctions
reçoivent le tableau <code>tasks</code> et <strong>ne doivent jamais le modifier</strong> : elles
renvoient un nouveau tableau (ou une valeur).</p>
<ol>
<li><code>addTask(tasks, title, priority = 2)</code> ajoute une tâche non terminée, avec
l&#39;id <strong>le plus grand + 1</strong> (1 pour une liste vide). Si le titre est vide
(ou ne contient que des espaces), renvoie <code>tasks</code> sans rien ajouter. Le
titre est enregistré sans espaces inutiles (<code>trim()</code>).</li>
<li><code>toggleTask(tasks, id)</code> inverse <code>done</code> pour la tâche qui a cet id.</li>
<li><code>removeTask(tasks, id)</code> supprime la tâche qui a cet id.</li>
<li><code>filterTasks(tasks, filter)</code> : <code>&quot;all&quot;</code> → toutes, <code>&quot;todo&quot;</code> → non
terminées, <code>&quot;done&quot;</code> → terminées.</li>
<li><code>stats(tasks)</code> renvoie <code>{ total, done, todo, percent }</code>, où <code>percent</code> est
le pourcentage de tâches terminées, <strong>arrondi</strong> (<code>Math.round</code>) ; 0 pour
une liste vide.</li>
<li><code>render(tasks)</code> renvoie une ligne par tâche, triées par <strong>priorité</strong>
croissante (1 d&#39;abord), au format <code>&quot;⬜ [P1] Coder&quot;</code> ou <code>&quot;✅ [P2] Lire&quot;</code>,
séparées par des retours à la ligne <code>&quot;\\n&quot;</code>. Liste vide → <code>&quot;Aucune tâche&quot;</code>.</li>
</ol>
`,solutionNotesHtml:`<p>Six fonctions, aucune boucle, aucune modification des données reçues :
chaque action renvoie un <strong>nouvel état</strong>. C&#39;est précisément le modèle de
React. Dans le parcours TypeScript, vous reprendrez ce code pour le
<strong>typer</strong> : TypeScript vérifiera qu&#39;une tâche a toujours les bons champs.</p>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow 1.0 — toute la logique de l'application.
// Une tâche : { id, title, priority, done }

// 1. Ajoute une tâche (id = plus grand id + 1). Titre vide → rien ne change.
function addTask(tasks, title, priority = 2) {
  // À compléter…
  return tasks;
}

// 2. Inverse done pour la tâche qui a cet id.
function toggleTask(tasks, id) {
  // À compléter…
  return tasks;
}

// 3. Supprime la tâche qui a cet id.
function removeTask(tasks, id) {
  // À compléter…
  return tasks;
}

// 4. "all" | "todo" | "done"
function filterTasks(tasks, filter) {
  // À compléter…
  return tasks;
}

// 5. { total, done, todo, percent }
function stats(tasks) {
  // À compléter…
}

// 6. Une ligne par tâche, triées par priorité : "⬜ [P1] Coder"
function render(tasks) {
  // À compléter…
}

// ── Démonstration ──────────────────────────────────────────────
let tasks = [];
tasks = addTask(tasks, "Lire la leçon 7", 2);
tasks = addTask(tasks, "Coder TaskFlow", 1);
tasks = addTask(tasks, "   ");
tasks = addTask(tasks, "Faire une pause", 3);
tasks = toggleTask(tasks, 1);
console.log(render(tasks));
console.log(stats(tasks));
`,solution:`// TaskFlow 1.0 — toute la logique de l'application (corrigé).
// Une tâche : { id, title, priority, done }

// 1. Titre nettoyé avec trim() ; liste vide → Math.max(0) + 1 = 1.
function addTask(tasks, title, priority = 2) {
  const clean = title.trim();
  if (clean === "") return tasks;
  const nextId = Math.max(0, ...tasks.map((t) => t.id)) + 1;
  return [...tasks, { id: nextId, title: clean, priority, done: false }];
}

// 2. map + spread : on remplace UNE tâche par une copie modifiée.
function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

// 3. Supprimer = garder toutes les autres.
function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}

// 4. Un filtre par valeur ; "all" (ou toute autre valeur) → toutes les tâches.
function filterTasks(tasks, filter) {
  if (filter === "todo") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

// 5. Attention à la division par zéro pour une liste vide.
function stats(tasks) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, todo: total - done, percent };
}

// 6. Tri sur une COPIE (sort modifie le tableau), puis une ligne par tâche.
function render(tasks) {
  if (tasks.length === 0) return "Aucune tâche";
  return [...tasks]
    .sort((a, b) => a.priority - b.priority)
    .map((t) => \`\${t.done ? "✅" : "⬜"} [P\${t.priority}] \${t.title}\`)
    .join("\\n");
}

// ── Démonstration ──────────────────────────────────────────────
let tasks = [];
tasks = addTask(tasks, "Lire la leçon 7", 2);
tasks = addTask(tasks, "Coder TaskFlow", 1);
tasks = addTask(tasks, "   ");
tasks = addTask(tasks, "Faire une pause", 3);
tasks = toggleTask(tasks, 1);
console.log(render(tasks));
console.log(stats(tasks));
`,tests:`// Tests automatiques de l'exercice récapitulatif 7.

const base = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 4, title: "Coder", priority: 1, done: false },
];
const frozenCopy = () => JSON.stringify(base);
const snapshot = frozenCopy();

test("addTask ajoute une tâche avec l'id suivant", () => {
  const result = addTask(base, "Courir", 3);
  expect(result).toHaveLength(3);
  expect(result[2]).toEqual({ id: 5, title: "Courir", priority: 3, done: false });
});

test("addTask : id 1 pour une liste vide, priorité 2 par défaut", () => {
  expect(addTask([], "Lire")).toEqual([{ id: 1, title: "Lire", priority: 2, done: false }]);
});

test("addTask ignore un titre vide et nettoie les espaces", () => {
  expect(addTask(base, "   ")).toHaveLength(2);
  expect(addTask([], "  Nager  ")[0].title).toBe("Nager");
});

test("toggleTask inverse done pour la bonne tâche seulement", () => {
  const result = toggleTask(base, 4);
  expect(result[1].done).toBe(true);
  expect(result[0].done).toBe(true);
  expect(toggleTask(result, 4)[1].done).toBe(false);
});

test("removeTask supprime la tâche demandée", () => {
  expect(removeTask(base, 1).map((t) => t.id)).toEqual([4]);
  expect(removeTask(base, 99)).toHaveLength(2);
});

test("filterTasks : all, todo, done", () => {
  expect(filterTasks(base, "all")).toHaveLength(2);
  expect(filterTasks(base, "todo").map((t) => t.title)).toEqual(["Coder"]);
  expect(filterTasks(base, "done").map((t) => t.title)).toEqual(["Lire"]);
});

test("stats calcule les totaux et le pourcentage arrondi", () => {
  expect(stats(base)).toEqual({ total: 2, done: 1, todo: 1, percent: 50 });
  const three = [...base, { id: 5, title: "x", priority: 3, done: false }];
  expect(stats(three).percent).toBe(33);
});

test("stats d'une liste vide : 0 %, pas NaN", () => {
  expect(stats([])).toEqual({ total: 0, done: 0, todo: 0, percent: 0 });
});

test("render trie par priorité et formate chaque ligne", () => {
  expect(render(base)).toBe("⬜ [P1] Coder\\n✅ [P2] Lire");
  expect(render([])).toBe("Aucune tâche");
});

test("aucune fonction n'a modifié le tableau reçu", () => {
  addTask(base, "Test");
  toggleTask(base, 1);
  removeTask(base, 1);
  render(base);
  expect(JSON.stringify(base)).toBe(snapshot);
});
`,files:[],page:null},data:null}};export{e as default};