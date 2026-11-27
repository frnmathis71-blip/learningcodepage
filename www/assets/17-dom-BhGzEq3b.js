var e={summary:{number:17,title:`Le DOM : lire et modifier une page`,chapter:`JavaScript dans un vrai projet`,description:`Trouver des éléments, changer leur texte et leurs classes, en créer de nouveaux, et le piège de innerHTML.`,concepts:[`js.dom`,`js.query-selector`,`js.text-content`,`js.class-list`,`js.create-element`,`js.dataset`,`js.xss`],items:[],requires:[`16-modules`],estimatedMinutes:40,track:`programmation/javascript`,slug:`17-dom`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow s'affiche enfin`,exerciseType:`exercise`},html:`<h2 id="pourquoi-le-dom">Pourquoi le DOM ?</h2>
<p>Jusqu&#39;ici, votre code affichait ses résultats dans la console. Mais
l&#39;utilisateur, lui, voit une <strong>page web</strong>. Quand le navigateur lit le HTML, il
construit en mémoire un <strong>arbre d&#39;objets</strong>, un objet par balise : c&#39;est le
<strong>DOM</strong> (<em>Document Object Model</em>). JavaScript peut lire et modifier cet arbre,
et <strong>la page se met à jour immédiatement</strong>. C&#39;est ainsi que fonctionnent
toutes les applications web (y compris ce site).</p>
<pre class="code-block" data-lang="text"><code class="hljs">document
└─ body
   ├─ h1          &quot;TaskFlow&quot;
   ├─ p#summary   &quot;Chargement…&quot;
   └─ ul#task-list
      ├─ li       &quot;Lire&quot;
      └─ li       &quot;Coder&quot;</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>En PHP, on <strong>génère</strong> le HTML côté serveur, puis la page est envoyée et
figée. Avec le DOM, on modifie la page <strong>déjà affichée</strong>, dans le navigateur,
sans la recharger.</p>
</aside>
<h2 id="trouver-des-elements">Trouver des éléments</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> title = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelector</span>(<span class="hljs-string">&quot;h1&quot;</span>);          <span class="hljs-comment">// le PREMIER élément qui correspond</span>
<span class="hljs-keyword">const</span> list = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelector</span>(<span class="hljs-string">&quot;#task-list&quot;</span>);   <span class="hljs-comment">// par id (#)</span>
<span class="hljs-keyword">const</span> urgent = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelectorAll</span>(<span class="hljs-string">&quot;.urgent&quot;</span>); <span class="hljs-comment">// TOUS les éléments (classe .)</span></code></pre>
<p><code>querySelector</code> utilise les <strong>sélecteurs CSS</strong> que vous connaissez : <code>#id</code>,
<code>.classe</code>, <code>ul li</code>, <code>[data-id=&quot;3&quot;]</code>… Il renvoie <code>null</code> si rien ne correspond.</p>
<h2 id="modifier-le-texte-les-classes-les-attributs">Modifier le texte, les classes, les attributs</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> summary = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelector</span>(<span class="hljs-string">&quot;#summary&quot;</span>);
summary.<span class="hljs-property">textContent</span> = <span class="hljs-string">&quot;3 tâches à faire&quot;</span>;     <span class="hljs-comment">// remplace le texte</span>

summary.<span class="hljs-property">classList</span>.<span class="hljs-title function_">add</span>(<span class="hljs-string">&quot;important&quot;</span>);           <span class="hljs-comment">// ajoute une classe CSS</span>
summary.<span class="hljs-property">classList</span>.<span class="hljs-title function_">remove</span>(<span class="hljs-string">&quot;important&quot;</span>);
summary.<span class="hljs-property">classList</span>.<span class="hljs-title function_">toggle</span>(<span class="hljs-string">&quot;done&quot;</span>, <span class="hljs-literal">true</span>);       <span class="hljs-comment">// ajoute (true) ou retire (false)</span>

summary.<span class="hljs-title function_">setAttribute</span>(<span class="hljs-string">&quot;title&quot;</span>, <span class="hljs-string">&quot;Résumé&quot;</span>);      <span class="hljs-comment">// un attribut quelconque</span>
summary.<span class="hljs-property">dataset</span>.<span class="hljs-property">count</span> = <span class="hljs-string">&quot;3&quot;</span>;                  <span class="hljs-comment">// attribut data-count=&quot;3&quot;</span>
summary.<span class="hljs-property">style</span>.<span class="hljs-property">color</span> = <span class="hljs-string">&quot;crimson&quot;</span>;              <span class="hljs-comment">// style en ligne (à éviter : préférez les classes)</span></code></pre>
<h2 id="creer-et-ajouter-des-elements">Créer et ajouter des éléments</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> li = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">createElement</span>(<span class="hljs-string">&quot;li&quot;</span>);      <span class="hljs-comment">// 1. créer</span>
li.<span class="hljs-property">textContent</span> = <span class="hljs-string">&quot;Nouvelle tâche&quot;</span>;            <span class="hljs-comment">// 2. remplir</span>
li.<span class="hljs-property">dataset</span>.<span class="hljs-property">id</span> = <span class="hljs-string">&quot;4&quot;</span>;
li.<span class="hljs-property">classList</span>.<span class="hljs-title function_">add</span>(<span class="hljs-string">&quot;urgent&quot;</span>);
list.<span class="hljs-title function_">append</span>(li);                              <span class="hljs-comment">// 3. insérer dans la page (à la fin)</span>

list.<span class="hljs-title function_">replaceChildren</span>();                       <span class="hljs-comment">// vider la liste</span>
li.<span class="hljs-title function_">remove</span>();                                  <span class="hljs-comment">// retirer un élément</span></code></pre>
<h2 id="le-piege-de-innerhtml">Le piège de <code>innerHTML</code></h2>
<p><code>innerHTML</code> permet d&#39;écrire du HTML d&#39;un coup. C&#39;est tentant… et dangereux :</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Faille XSS.</strong> Si le texte vient de l&#39;utilisateur, il peut contenir du
HTML, voire du code :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> title = <span class="hljs-string">&#x27;&lt;img src=x onerror=&quot;alert(\\&#x27;piraté\\&#x27;)&quot;&gt;&#x27;</span>;
li.<span class="hljs-property">innerHTML</span> = title;     <span class="hljs-comment">// ❌ le navigateur EXÉCUTE le code de l&#x27;attaquant</span>
li.<span class="hljs-property">textContent</span> = title;   <span class="hljs-comment">// ✅ affiché tel quel, comme du texte</span></code></pre>
<p>Règle : <strong><code>textContent</code> pour toute donnée</strong>, <code>innerHTML</code> uniquement pour du
HTML <strong>écrit par vous</strong>, sans aucune donnée extérieure.</p>
</aside>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>C&#39;est le même danger qu&#39;oublier <code>htmlspecialchars()</code> en PHP. <code>textContent</code>
fait cet échappement automatiquement.</p>
</aside>
<h2 id="ou-s-39-execute-le-code-des-exercices">Où s&#39;exécute le code des exercices ?</h2>
<p>Dans les exercices DOM, votre code s&#39;exécute dans une <strong>vraie page</strong>, affichée
dans le panneau <strong>Aperçu</strong>. Après « Exécuter », vous pouvez interagir avec
elle. Le HTML de départ (<code>page.html</code>) est affiché dans l&#39;énoncé.</p>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Le DOM est l&#39;arbre des éléments de la page ; le modifier met la page à jour.</li>
<li><code>querySelector</code> / <code>querySelectorAll</code> avec des sélecteurs CSS.</li>
<li><code>textContent</code>, <code>classList</code>, <code>dataset</code>, <code>setAttribute</code> pour modifier.</li>
<li><code>createElement</code> puis <code>append</code> pour ajouter ; <code>replaceChildren()</code> pour vider.</li>
<li>Jamais de données dans <code>innerHTML</code> (faille XSS) : <code>textContent</code>.</li>
</ul>
</aside>
`,exercise:{number:17,title:`TaskFlow s'affiche enfin`,type:`exercise`,hints:[`<p><code>const list = document.querySelector(&quot;#task-list&quot;); list.replaceChildren();</code>
puis pour chaque tâche : <code>const li = document.createElement(&quot;li&quot;);</code>,
<code>li.textContent = task.title;</code>, <code>li.dataset.id = task.id;</code>, <code>list.append(li);</code>.</p>
`,`<p><code>li.classList.toggle(&quot;done&quot;, task.done);</code> ajoute la classe si
<code>task.done</code> est vrai, et la retire sinon.</p>
`,`<p><code>select</code> : parcourez <code>document.querySelectorAll(&quot;#task-list li&quot;)</code> et faites
<code>li.classList.toggle(&quot;selected&quot;, li.dataset.id === String(id))</code>.</p>
`],storyHtml:`<p>Fini la console : TaskFlow s&#39;affiche dans une vraie page ! Le HTML est prêt
(<code>page.html</code>, ci-dessous). À vous d&#39;écrire le JavaScript qui remplit la
liste. Attention : la première version, écrite avec <code>innerHTML</code>, a une
<strong>faille de sécurité</strong>. Une tâche nommée <code>&lt;b&gt;Hack&lt;/b&gt;</code> s&#39;affiche en gras…</p>
`,instructionsHtml:`<ol>
<li><code>renderTasks(tasks)</code> vide <code>#task-list</code>, puis crée un <code>&lt;li&gt;</code> par tâche :<ul>
<li>texte : le titre (avec <code>textContent</code>, <strong>jamais</strong> <code>innerHTML</code>) ;</li>
<li>attribut <code>data-id</code> : l&#39;id de la tâche ;</li>
<li>classe <code>done</code> si la tâche est terminée, classe <code>urgent</code> si sa priorité vaut 1.</li>
</ul>
</li>
<li><code>renderSummary(tasks)</code> écrit dans <code>#summary</code> : <code>&quot;2 tâche(s) à faire sur 3&quot;</code>.</li>
<li><code>select(id)</code> ajoute la classe <code>selected</code> au <code>&lt;li&gt;</code> qui a ce <code>data-id</code>, et
la <strong>retire</strong> de tous les autres.</li>
</ol>
<p>Cliquez sur <strong>Exécuter</strong> : la page apparaît dans l&#39;aperçu.</p>
`,solutionNotesHtml:`<ul>
<li><code>textContent</code> affiche <code>&lt;b&gt;Hack&lt;/b&gt;</code> tel quel : pas de faille XSS.</li>
<li><code>dataset.id</code> lit et écrit l&#39;attribut <code>data-id</code> ; il contient toujours du
<strong>texte</strong>, d&#39;où le <code>String(id)</code> pour comparer.</li>
<li><code>classList.toggle(nom, condition)</code> évite les <code>if/else</code> pour ajouter ou
retirer une classe.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`dom`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow s'affiche dans la page.

const tasks = [
  { id: 1, title: "Lire la leçon 17", priority: 2, done: true },
  { id: 2, title: "Coder l'affichage", priority: 1, done: false },
  { id: 3, title: "<b>Hack</b>", priority: 3, done: false },
];

// 1. Remplit #task-list (attention : innerHTML est dangereux !)
function renderTasks(tasks) {
  const list = document.querySelector("#task-list");
  let html = "";
  for (const task of tasks) {
    html += "<li>" + task.title + "</li>";
  }
  list.innerHTML = html;
}

// 2. "2 tâche(s) à faire sur 3" dans #summary
function renderSummary(tasks) {
  // À compléter…
}

// 3. Classe "selected" sur le <li> qui a ce data-id, et sur lui seul
function select(id) {
  // À compléter…
}

renderTasks(tasks);
renderSummary(tasks);
select(2);
`,solution:`// TaskFlow s'affiche dans la page (corrigé).

const tasks = [
  { id: 1, title: "Lire la leçon 17", priority: 2, done: true },
  { id: 2, title: "Coder l'affichage", priority: 1, done: false },
  { id: 3, title: "<b>Hack</b>", priority: 3, done: false },
];

// 1. createElement + textContent : aucune donnée n'est interprétée comme du HTML.
function renderTasks(tasks) {
  const list = document.querySelector("#task-list");
  list.replaceChildren(); // vide la liste
  for (const task of tasks) {
    const li = document.createElement("li");
    li.textContent = task.title;
    li.dataset.id = task.id;
    li.classList.toggle("done", task.done);
    li.classList.toggle("urgent", task.priority === 1);
    list.append(li);
  }
}

// 2. Un simple texte : textContent.
function renderSummary(tasks) {
  const todo = tasks.filter((t) => !t.done).length;
  document.querySelector("#summary").textContent = \`\${todo} tâche(s) à faire sur \${tasks.length}\`;
}

// 3. dataset.id est du texte : on compare avec String(id).
function select(id) {
  for (const li of document.querySelectorAll("#task-list li")) {
    li.classList.toggle("selected", li.dataset.id === String(id));
  }
}

renderTasks(tasks);
renderSummary(tasks);
select(2);
`,tests:`// Tests : ils lisent la page, comme le ferait un utilisateur.

const items = () => [...document.querySelectorAll("#task-list li")];

test("renderTasks crée un <li> par tâche, avec le titre", () => {
  renderTasks(tasks);
  expect(items().map((li) => li.textContent)).toEqual(["Lire la leçon 17", "Coder l'affichage", "<b>Hack</b>"]);
});

test("le titre est affiché comme du texte (pas de faille XSS)", () => {
  renderTasks(tasks);
  const hack = items()[2];
  expect(hack.children.length).toBe(0);
  expect(hack.querySelector("b")).toBe(null);
});

test("chaque <li> porte data-id", () => {
  renderTasks(tasks);
  expect(items().map((li) => li.dataset.id)).toEqual(["1", "2", "3"]);
});

test("classes done et urgent", () => {
  renderTasks(tasks);
  const [a, b, c] = items();
  expect(a.classList.contains("done")).toBe(true);
  expect(b.classList.contains("done")).toBe(false);
  expect(b.classList.contains("urgent")).toBe(true);
  expect(c.classList.contains("urgent")).toBe(false);
});

test("renderTasks vide la liste avant de la remplir", () => {
  renderTasks(tasks);
  renderTasks(tasks.slice(0, 1));
  expect(items()).toHaveLength(1);
});

test("renderSummary affiche le nombre de tâches à faire", () => {
  renderSummary(tasks);
  expect(document.querySelector("#summary").textContent).toBe("2 tâche(s) à faire sur 3");
});

test("select : un seul élément sélectionné à la fois", () => {
  renderTasks(tasks);
  select(2);
  select(3);
  const selected = items().filter((li) => li.classList.contains("selected"));
  expect(selected.map((li) => li.dataset.id)).toEqual(["3"]);
});
`,files:[],page:{html:`<h1>TaskFlow</h1>
<p id="summary">Chargement…</p>
<ul id="task-list"></ul>
`,css:`#task-list { padding-left: 0; list-style: none; }
#task-list li { padding: 6px 10px; margin: 4px 0; border: 1px solid #d5dae1; border-radius: 6px; }
.done { text-decoration: line-through; color: #777; }
.urgent { border-left: 4px solid #c4232b !important; font-weight: 600; }
.selected { background: #e8f0ff; }
`}},data:null}};export{e as default};