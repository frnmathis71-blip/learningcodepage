var e={summary:{number:6,title:`Les objets`,chapter:`Les bases de JavaScript`,description:`Regrouper des données : propriétés, déstructuration, spread, références, tableaux d'objets et JSON.`,concepts:[`js.objects`,`js.property-access`,`js.destructuring`,`js.spread-object`,`js.references`,`js.json`,`js.array-of-objects`],items:[],requires:[`05-tableaux`],estimatedMinutes:40,track:`programmation/javascript`,slug:`06-objets`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Les tâches deviennent des objets`,exerciseType:`exercise`},html:`<h2 id="pourquoi-des-objets">Pourquoi des objets ?</h2>
<p>Jusqu&#39;ici, une tâche TaskFlow était éparpillée dans plusieurs variables (ou
plusieurs tableaux) : <code>taskTitle</code>, <code>taskPriority</code>, <code>isDone</code>… Pour gérer <strong>des</strong>
tâches, c&#39;est vite ingérable. Un <strong>objet</strong> regroupe toutes les informations
d&#39;une même chose sous un seul nom.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> task = {
  <span class="hljs-attr">id</span>: <span class="hljs-number">1</span>,
  <span class="hljs-attr">title</span>: <span class="hljs-string">&quot;Réviser JavaScript&quot;</span>,
  <span class="hljs-attr">priority</span>: <span class="hljs-number">2</span>,
  <span class="hljs-attr">done</span>: <span class="hljs-literal">false</span>,
};</code></pre>
<p>Chaque ligne est une <strong>propriété</strong> : un nom (la <em>clé</em>) et une valeur.</p>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>C&#39;est l&#39;équivalent du <strong>tableau associatif</strong> de PHP :
<code>$task = [&#39;id&#39; =&gt; 1, &#39;title&#39; =&gt; &#39;Réviser JavaScript&#39;];</code>.
En JavaScript : des <code>{ }</code>, des <code>:</code> au lieu de <code>=&gt;</code>, et pas de guillemets
autour des clés simples.</p>
</aside>
<h2 id="lire-et-modifier-des-proprietes">Lire et modifier des propriétés</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task.<span class="hljs-property">title</span>);        <span class="hljs-comment">// &quot;Réviser JavaScript&quot;   (notation pointée)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task[<span class="hljs-string">&quot;priority&quot;</span>]);  <span class="hljs-comment">// 2                      (notation crochets)</span>

task.<span class="hljs-property">done</span> = <span class="hljs-literal">true</span>;               <span class="hljs-comment">// modifier</span>
task.<span class="hljs-property">tags</span> = [<span class="hljs-string">&quot;étude&quot;</span>];          <span class="hljs-comment">// ajouter une propriété</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task.<span class="hljs-property">deadline</span>);     <span class="hljs-comment">// undefined : la propriété n&#x27;existe pas</span></code></pre>
<p>La notation crochets sert quand la clé est <strong>dans une variable</strong> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> field = <span class="hljs-string">&quot;title&quot;</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task[field]);       <span class="hljs-comment">// &quot;Réviser JavaScript&quot;</span></code></pre>
<h2 id="la-destructuration-sortir-des-valeurs-d-39-un-objet">La déstructuration : sortir des valeurs d&#39;un objet</h2>
<p>Au lieu d&#39;écrire <code>const title = task.title; const priority = task.priority;</code> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> { title, priority } = task;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(title, priority);   <span class="hljs-comment">// Réviser JavaScript 2</span></code></pre>
<p>Ça marche aussi directement dans les <strong>paramètres</strong> d&#39;une fonction :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">describe</span>(<span class="hljs-params">{ title, priority }</span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-string">\`<span class="hljs-subst">\${title}</span> (P<span class="hljs-subst">\${priority}</span>)\`</span>;
}
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">describe</span>(task));    <span class="hljs-comment">// Réviser JavaScript (P2)</span></code></pre>
<p>Et pour les tableaux, avec des crochets : <code>const [first, second] = [&quot;a&quot;, &quot;b&quot;];</code>.</p>
<h2 id="copier-et-modifier-le-spread">Copier et modifier : le spread <code>...</code></h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> updated = { ...task, <span class="hljs-attr">done</span>: <span class="hljs-literal">true</span> };   <span class="hljs-comment">// copie de task, avec done remplacé</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task.<span class="hljs-property">done</span>);     <span class="hljs-comment">// false : l&#x27;original n&#x27;a pas bougé</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(updated.<span class="hljs-property">done</span>);  <span class="hljs-comment">// true</span></code></pre>
<p>Les propriétés écrites <strong>après</strong> <code>...task</code> remplacent celles de la copie.</p>
<h2 id="le-piege-des-references">Le piège des références</h2>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Une variable ne <strong>contient</strong> pas l&#39;objet : elle contient une <strong>référence</strong>
vers lui (une adresse). Copier la variable ne copie pas l&#39;objet !</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> a = { <span class="hljs-attr">done</span>: <span class="hljs-literal">false</span> };
<span class="hljs-keyword">const</span> b = a;          <span class="hljs-comment">// b désigne LE MÊME objet</span>
b.<span class="hljs-property">done</span> = <span class="hljs-literal">true</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(a.<span class="hljs-property">done</span>);  <span class="hljs-comment">// true 😬 a a été modifié aussi !</span></code></pre>
<p>Pour une vraie copie : <code>const b = { ...a };</code>. Et pour la même raison,
<code>{ x: 1 } === { x: 1 }</code> vaut <strong>false</strong> : ce sont deux objets différents,
même s&#39;ils se ressemblent.</p>
</aside>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>En PHP, un tableau est <strong>copié</strong> quand on l&#39;affecte (<code>$b = $a;</code>). En
JavaScript, les objets et les tableaux sont <strong>partagés</strong>. C&#39;est la source de
bugs n°1 quand on vient de PHP.</p>
</aside>
<h2 id="parcourir-un-objet">Parcourir un objet</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> counts = { <span class="hljs-number">1</span>: <span class="hljs-number">2</span>, <span class="hljs-number">2</span>: <span class="hljs-number">5</span>, <span class="hljs-number">3</span>: <span class="hljs-number">1</span> };
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title class_">Object</span>.<span class="hljs-title function_">keys</span>(counts));    <span class="hljs-comment">// [ &quot;1&quot;, &quot;2&quot;, &quot;3&quot; ]   (les clés sont des textes)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title class_">Object</span>.<span class="hljs-title function_">values</span>(counts));  <span class="hljs-comment">// [ 2, 5, 1 ]</span>
<span class="hljs-keyword">for</span> (<span class="hljs-keyword">const</span> [priority, n] <span class="hljs-keyword">of</span> <span class="hljs-title class_">Object</span>.<span class="hljs-title function_">entries</span>(counts)) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">\`P<span class="hljs-subst">\${priority}</span> : <span class="hljs-subst">\${n}</span> tâche(s)\`</span>);
}</code></pre>
<h2 id="des-tableaux-d-39-objets">Des tableaux d&#39;objets</h2>
<p>C&#39;est la structure la plus courante de toute application :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> tasks = [
  { <span class="hljs-attr">id</span>: <span class="hljs-number">1</span>, <span class="hljs-attr">title</span>: <span class="hljs-string">&quot;Lire&quot;</span>, <span class="hljs-attr">priority</span>: <span class="hljs-number">2</span>, <span class="hljs-attr">done</span>: <span class="hljs-literal">true</span> },
  { <span class="hljs-attr">id</span>: <span class="hljs-number">2</span>, <span class="hljs-attr">title</span>: <span class="hljs-string">&quot;Coder&quot;</span>, <span class="hljs-attr">priority</span>: <span class="hljs-number">1</span>, <span class="hljs-attr">done</span>: <span class="hljs-literal">false</span> },
];

<span class="hljs-keyword">const</span> todo = tasks.<span class="hljs-title function_">filter</span>(<span class="hljs-function">(<span class="hljs-params">t</span>) =&gt;</span> !t.<span class="hljs-property">done</span>);            <span class="hljs-comment">// les tâches à faire</span>
<span class="hljs-keyword">const</span> titles = tasks.<span class="hljs-title function_">map</span>(<span class="hljs-function">(<span class="hljs-params">t</span>) =&gt;</span> t.<span class="hljs-property">title</span>);             <span class="hljs-comment">// [ &quot;Lire&quot;, &quot;Coder&quot; ]</span>
<span class="hljs-keyword">const</span> urgent = tasks.<span class="hljs-title function_">find</span>(<span class="hljs-function">(<span class="hljs-params">t</span>) =&gt;</span> t.<span class="hljs-property">priority</span> === <span class="hljs-number">1</span>);   <span class="hljs-comment">// l&#x27;objet de la tâche « Coder »</span></code></pre>
<h2 id="json-des-objets-en-texte">JSON : des objets en texte</h2>
<p><strong>JSON</strong> est un format texte qui reprend la syntaxe des objets JavaScript.
C&#39;est ce qu&#39;échangent un site et son API (et ce que votre API PHP renverra) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> text = <span class="hljs-title class_">JSON</span>.<span class="hljs-title function_">stringify</span>(tasks);   <span class="hljs-comment">// objet → texte JSON</span>
<span class="hljs-keyword">const</span> back = <span class="hljs-title class_">JSON</span>.<span class="hljs-title function_">parse</span>(text);        <span class="hljs-comment">// texte JSON → objet</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p><code>JSON.stringify</code> ↔ <code>json_encode</code>, <code>JSON.parse</code> ↔ <code>json_decode</code>.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Un objet <code>{ cle: valeur }</code> regroupe les données d&#39;une même chose ; <code>obj.cle</code> ou <code>obj[&quot;cle&quot;]</code>.</li>
<li>Déstructuration : <code>const { title } = task;</code>, aussi dans les paramètres.</li>
<li>Copie modifiée : <code>{ ...task, done: true }</code> ; une simple affectation partage le même objet.</li>
<li>Tableaux d&#39;objets + <code>map</code>/<code>filter</code>/<code>find</code> = le cœur de toute application.</li>
<li><code>JSON.stringify</code> / <code>JSON.parse</code> pour passer de l&#39;objet au texte.</li>
</ul>
</aside>
`,exercise:{number:6,title:`Les tâches deviennent des objets`,type:`exercise`,hints:[`<p>Raccourci : quand la variable a le même nom que la propriété, <code>{ id, title }</code>
suffit (au lieu de <code>{ id: id, title: title }</code>).</p>
`,`<p><code>task.done = true</code> modifie l&#39;objet de l&#39;appelant. Écrivez
<code>return { ...task, done: true };</code>.</p>
`,`<p>Pour compter : partez de <code>const counts = {};</code>, puis pour chaque tâche
<code>counts[t.priority] = (counts[t.priority] ?? 0) + 1;</code>. Pour chercher :
<code>tasks.find((t) =&gt; t.id === id)</code>.</p>
`],storyHtml:`<p>Fini les variables éparpillées : dans TaskFlow, une tâche est désormais un
<strong>objet</strong> <code>{ id, title, priority, done }</code>. Votre collègue a écrit les
premières fonctions… et un bug étrange est apparu : quand on termine une
tâche, <strong>l&#39;ancienne version change aussi</strong> dans l&#39;historique.</p>
`,instructionsHtml:`<ol>
<li><code>createTask(id, title, priority)</code> renvoie un objet
<code>{ id, title, priority, done: false }</code>, avec une priorité <strong>2 par défaut</strong>.</li>
<li><code>completeTask(task)</code> renvoie une <strong>copie</strong> de la tâche avec <code>done: true</code>,
<strong>sans modifier</strong> l&#39;objet reçu (c&#39;est le bug à corriger).</li>
<li><code>describe(task)</code> renvoie <code>&quot;✅ Lire (P2)&quot;</code> si la tâche est terminée,
<code>&quot;⬜ Lire (P2)&quot;</code> sinon. Utilisez la <strong>déstructuration</strong> dans le paramètre.</li>
<li><code>countByPriority(tasks)</code> renvoie un objet qui compte les tâches par
priorité, par exemple <code>{ 1: 1, 2: 2 }</code>.</li>
<li><code>findTask(tasks, id)</code> renvoie la tâche qui a cet <code>id</code>, ou <code>undefined</code>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>{ id, title, priority, done: false }</code> utilise le <strong>raccourci de propriété</strong>.</li>
<li>Le bug de l&#39;historique venait de <code>task.done = true</code> : la fonction modifiait
l&#39;objet reçu, partagé par référence. <code>{ ...task, done: true }</code> crée une copie.</li>
<li><code>counts[t.priority] ?? 0</code> : la première fois, la case n&#39;existe pas
(<code>undefined</code>), donc on part de 0.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — les tâches deviennent des objets.

// 1. { id, title, priority, done: false } — priorité 2 par défaut
function createTask(id, title, priority) {
  return { id: id, title: title };
}

// 2. Copie de la tâche avec done: true, SANS modifier l'objet reçu
function completeTask(task) {
  task.done = true;
  return task;
}

// 3. "✅ Lire (P2)" ou "⬜ Lire (P2)", avec la déstructuration
function describe(task) {
  // À compléter…
}

// 4. { 1: nombre de tâches P1, 2: nombre de tâches P2, … }
function countByPriority(tasks) {
  // À compléter…
}

// 5. La tâche qui a cet id, ou undefined
function findTask(tasks, id) {
  // À compléter…
}

const before = createTask(1, "Lire");
const after = completeTask(before);
console.log("avant :", before, "après :", after);
`,solution:`// TaskFlow — les tâches deviennent des objets (corrigé).

// 1. Raccourci de propriété : { id } équivaut à { id: id }.
function createTask(id, title, priority = 2) {
  return { id, title, priority, done: false };
}

// 2. Copie avec le spread : l'objet reçu (partagé par référence) reste intact.
function completeTask(task) {
  return { ...task, done: true };
}

// 3. Déstructuration directement dans le paramètre.
function describe({ title, priority, done }) {
  return \`\${done ? "✅" : "⬜"} \${title} (P\${priority})\`;
}

// 4. On remplit un objet « compteur » : la clé est la priorité.
function countByPriority(tasks) {
  const counts = {};
  for (const t of tasks) {
    counts[t.priority] = (counts[t.priority] ?? 0) + 1;
  }
  return counts;
}

// 5. find renvoie le premier élément qui convient, ou undefined.
function findTask(tasks, id) {
  return tasks.find((t) => t.id === id);
}

const before = createTask(1, "Lire");
const after = completeTask(before);
console.log("avant :", before, "après :", after);
`,tests:`// Tests automatiques de l'exercice 6.

test("createTask construit l'objet complet", () => {
  expect(createTask(1, "Coder", 1)).toEqual({ id: 1, title: "Coder", priority: 1, done: false });
});

test("createTask : priorité 2 par défaut", () => {
  expect(createTask(2, "Lire")).toEqual({ id: 2, title: "Lire", priority: 2, done: false });
});

test("completeTask renvoie une tâche terminée", () => {
  const done = completeTask({ id: 1, title: "Lire", priority: 2, done: false });
  expect(done.done).toBe(true);
  expect(done.title).toBe("Lire");
});

test("completeTask ne modifie pas l'objet reçu", () => {
  const original = { id: 1, title: "Lire", priority: 2, done: false };
  const copy = completeTask(original);
  expect(original.done).toBe(false);
  expect(copy === original).toBe(false);
});

test("describe affiche l'état, le titre et la priorité", () => {
  expect(describe({ id: 1, title: "Lire", priority: 2, done: true })).toBe("✅ Lire (P2)");
  expect(describe({ id: 2, title: "Coder", priority: 1, done: false })).toBe("⬜ Coder (P1)");
});

const sampleTasks = [
  { id: 1, title: "Lire", priority: 2, done: true },
  { id: 2, title: "Coder", priority: 1, done: false },
  { id: 3, title: "Courir", priority: 2, done: false },
];

test("countByPriority compte les tâches par priorité", () => {
  expect(countByPriority(sampleTasks)).toEqual({ 1: 1, 2: 2 });
  expect(countByPriority([])).toEqual({});
});

test("findTask trouve une tâche par son id", () => {
  expect(findTask(sampleTasks, 2)).toEqual({ id: 2, title: "Coder", priority: 1, done: false });
  expect(findTask(sampleTasks, 99)).toBe(undefined);
});
`,files:[],page:null},data:null}};export{e as default};