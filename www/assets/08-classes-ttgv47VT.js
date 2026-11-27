var e={summary:{number:8,title:`Les classes`,chapter:`Programmation orientée objet et robustesse`,description:`constructor, this, méthodes, getters, champs privés #, static, héritage avec extends.`,concepts:[`js.classes`,`js.constructor`,`js.this-in-methods`,`js.getters`,`js.private-fields`,`js.static`,`js.inheritance`],items:[],requires:[`07-recapitulatif-taskflow`],estimatedMinutes:40,track:`programmation/javascript`,slug:`08-classes`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow passe à l'objet`,exerciseType:`exercise`},html:`<h2 id="pourquoi-des-classes">Pourquoi des classes ?</h2>
<p>Dans TaskFlow 1.0, les données (les objets tâches) et les fonctions qui les
manipulent sont séparées. Ça marche très bien… mais quand l&#39;application
grandit, on aimerait <strong>ranger ensemble</strong> une donnée et ses actions :
« une tâche sait se cocher », « une liste sait ajouter une tâche ». C&#39;est le
principe de la <strong>programmation orientée objet</strong>, que vous connaissez en PHP.</p>
<p>Une <strong>classe</strong> est un <strong>plan de fabrication</strong> : elle décrit les propriétés et
les méthodes ; chaque objet créé avec <code>new</code> (une <strong>instance</strong>) suit ce plan.</p>
<h2 id="declarer-une-classe">Déclarer une classe</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">class</span> <span class="hljs-title class_">Task</span> {
  <span class="hljs-comment">// Le constructeur est appelé par « new » : il initialise l&#x27;objet.</span>
  <span class="hljs-title function_">constructor</span>(<span class="hljs-params">id, title, priority = <span class="hljs-number">2</span></span>) {
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">id</span> = id;            <span class="hljs-comment">// this = l&#x27;objet en train d&#x27;être créé</span>
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">title</span> = title;
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">priority</span> = priority;
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">done</span> = <span class="hljs-literal">false</span>;
  }

  <span class="hljs-comment">// Une méthode : une fonction rangée dans la classe.</span>
  <span class="hljs-title function_">toggle</span>(<span class="hljs-params"></span>) {
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">done</span> = !<span class="hljs-variable language_">this</span>.<span class="hljs-property">done</span>;
  }
}

<span class="hljs-keyword">const</span> t = <span class="hljs-keyword">new</span> <span class="hljs-title class_">Task</span>(<span class="hljs-number">1</span>, <span class="hljs-string">&quot;Lire&quot;</span>);
t.<span class="hljs-title function_">toggle</span>();
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(t.<span class="hljs-property">done</span>);         <span class="hljs-comment">// true</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(t <span class="hljs-keyword">instanceof</span> <span class="hljs-title class_">Task</span>); <span class="hljs-comment">// true</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p></p>
<table>
<thead>
<tr>
<th>PHP</th>
<th>JavaScript</th>
</tr>
</thead>
<tbody><tr>
<td><code>public function __construct($id)</code></td>
<td><code>constructor(id)</code></td>
</tr>
<tr>
<td><code>$this-&gt;id = $id;</code></td>
<td><code>this.id = id;</code></td>
</tr>
<tr>
<td><code>$t-&gt;toggle();</code></td>
<td><code>t.toggle();</code></td>
</tr>
<tr>
<td><code>public function toggle() {…}</code></td>
<td><code>toggle() {…}</code> (pas de mot-clé <code>function</code>)</td>
</tr>
</tbody></table>
<p>Pas besoin de déclarer les propriétés avant : on les crée dans le
constructeur. Et pas de <code>$</code> ni de <code>-&gt;</code> : on écrit <code>this.</code> partout.</p>
</aside>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Dans une méthode, <strong>oublier <code>this.</code></strong> est l&#39;erreur n°1 : <code>done = true</code>
crée (ou cherche) une variable <code>done</code>, pas la propriété de l&#39;objet. Et
oublier <code>new</code> (<code>Task(1, &quot;Lire&quot;)</code>) provoque une <code>TypeError</code>.</p>
</aside>
<h2 id="getters-une-propriete-calculee">Getters : une propriété calculée</h2>
<p>Un <strong>getter</strong> se lit comme une propriété, mais c&#39;est une méthode qui calcule
sa valeur à chaque lecture :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">class</span> <span class="hljs-title class_">Task</span> {
  <span class="hljs-comment">// … constructeur …</span>
  <span class="hljs-keyword">get</span> <span class="hljs-title function_">label</span>() {
    <span class="hljs-keyword">return</span> <span class="hljs-string">\`<span class="hljs-subst">\${<span class="hljs-variable language_">this</span>.done ? <span class="hljs-string">&quot;✅&quot;</span> : <span class="hljs-string">&quot;⬜&quot;</span>}</span> <span class="hljs-subst">\${<span class="hljs-variable language_">this</span>.title}</span>\`</span>;
  }
}
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(t.<span class="hljs-property">label</span>);   <span class="hljs-comment">// pas de parenthèses : c&#x27;est un getter</span></code></pre>
<h2 id="champs-prives">Champs privés <code>#</code></h2>
<p>Un champ dont le nom commence par <code>#</code> est <strong>privé</strong> : invisible et
inaccessible en dehors de la classe.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">class</span> <span class="hljs-title class_">TaskList</span> {
  #tasks = [];            <span class="hljs-comment">// champ privé, initialisé directement</span>

  <span class="hljs-title function_">add</span>(<span class="hljs-params">task</span>) {
    <span class="hljs-variable language_">this</span>.#tasks.<span class="hljs-title function_">push</span>(task);
  }

  <span class="hljs-keyword">get</span> <span class="hljs-title function_">count</span>() {
    <span class="hljs-keyword">return</span> <span class="hljs-variable language_">this</span>.#tasks.<span class="hljs-property">length</span>;
  }
}

<span class="hljs-keyword">const</span> list = <span class="hljs-keyword">new</span> <span class="hljs-title class_">TaskList</span>();
list.<span class="hljs-title function_">add</span>(<span class="hljs-keyword">new</span> <span class="hljs-title class_">Task</span>(<span class="hljs-number">1</span>, <span class="hljs-string">&quot;Lire&quot;</span>));
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(list.<span class="hljs-property">count</span>);   <span class="hljs-comment">// 1</span>
<span class="hljs-comment">// list.#tasks              // ❌ SyntaxError : champ privé</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p><code>#tasks</code> correspond à <code>private array $tasks</code>. JavaScript n&#39;a pas de mot-clé
<code>private</code> : c&#39;est le <code>#</code> qui rend le champ privé.</p>
</aside>
<h2 id="methodes-statiques">Méthodes statiques</h2>
<p>Une méthode <code>static</code> appartient à la <strong>classe</strong> elle-même, pas aux instances.
On s&#39;en sert souvent pour des « fabriques » :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">class</span> <span class="hljs-title class_">Task</span> {
  <span class="hljs-comment">// …</span>
  <span class="hljs-keyword">static</span> <span class="hljs-title function_">fromObject</span>(<span class="hljs-params">obj</span>) {
    <span class="hljs-keyword">return</span> <span class="hljs-keyword">new</span> <span class="hljs-title class_">Task</span>(obj.<span class="hljs-property">id</span>, obj.<span class="hljs-property">title</span>, obj.<span class="hljs-property">priority</span>);
  }
}
<span class="hljs-keyword">const</span> t2 = <span class="hljs-title class_">Task</span>.<span class="hljs-title function_">fromObject</span>({ <span class="hljs-attr">id</span>: <span class="hljs-number">2</span>, <span class="hljs-attr">title</span>: <span class="hljs-string">&quot;Coder&quot;</span>, <span class="hljs-attr">priority</span>: <span class="hljs-number">1</span> });</code></pre>
<h2 id="heritage-extends-et-super">Héritage : <code>extends</code> et <code>super</code></h2>
<p>Une classe peut <strong>hériter</strong> d&#39;une autre et la compléter :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">class</span> <span class="hljs-title class_">DeadlineTask</span> <span class="hljs-keyword">extends</span> <span class="hljs-title class_ inherited__">Task</span> {
  <span class="hljs-title function_">constructor</span>(<span class="hljs-params">id, title, priority, deadline</span>) {
    <span class="hljs-variable language_">super</span>(id, title, priority);   <span class="hljs-comment">// appelle le constructeur de Task (obligatoire, en premier)</span>
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">deadline</span> = deadline;
  }

  <span class="hljs-title function_">isLate</span>(<span class="hljs-params">today</span>) {
    <span class="hljs-keyword">return</span> !<span class="hljs-variable language_">this</span>.<span class="hljs-property">done</span> &amp;&amp; today &gt; <span class="hljs-variable language_">this</span>.<span class="hljs-property">deadline</span>;
  }
}</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Même mots-clés qu&#39;en PHP : <code>extends</code>. <code>parent::__construct(...)</code> devient
<code>super(...)</code>, et <code>parent::methode()</code> devient <code>super.methode()</code>.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>N&#39;abusez pas de l&#39;héritage : une hiérarchie de 4 niveaux devient vite
illisible. Préférez des classes simples qui <strong>utilisent</strong> d&#39;autres objets
(une <code>TaskList</code> <strong>contient</strong> des <code>Task</code>).</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>class X { constructor() {…} methode() {…} }</code> puis <code>new X()</code>.</li>
<li><code>this.</code> désigne l&#39;objet courant : ne l&#39;oubliez pas dans les méthodes.</li>
<li><code>get nom()</code> : propriété calculée ; <code>#champ</code> : privé ; <code>static</code> : appartient à la classe.</li>
<li><code>class B extends A</code> + <code>super(...)</code> en premier dans le constructeur.</li>
</ul>
</aside>
`,exercise:{number:8,title:`TaskFlow passe à l'objet`,type:`exercise`,hints:[`<p>Dans <code>toggle</code>, il manque <code>this.</code> : <code>this.done = !this.done;</code>. Dans le
getter, utilisez <code>this.done</code>, <code>this.priority</code> et <code>this.title</code>.</p>
`,`<p><code>fromObject</code> : <code>const t = new Task(obj.id, obj.title, obj.priority);</code>
puis <code>t.done = obj.done;</code> et <code>return t;</code>.</p>
`,`<p><code>DeadlineTask</code> : <code>constructor(id, title, priority, deadline) { super(id, title, priority); this.deadline = deadline; }</code>.</p>
`],storyHtml:`<p>L&#39;équipe de TaskFlow (qui vient du PHP) veut organiser le code en
<strong>classes</strong> : une <code>Task</code> qui sait se cocher et s&#39;afficher, une <code>TaskList</code>
qui protège ses données, et une <code>DeadlineTask</code> pour les tâches à échéance.</p>
`,instructionsHtml:`<ol>
<li>Classe <code>Task</code> :<ul>
<li><code>constructor(id, title, priority = 2)</code> : enregistre les trois valeurs
et <code>done</code> à <code>false</code> ;</li>
<li><code>toggle()</code> : inverse <code>done</code> ;</li>
<li>getter <code>label</code> : <code>&quot;⬜ [P2] Lire&quot;</code> ou <code>&quot;✅ [P2] Lire&quot;</code> ;</li>
<li>méthode statique <code>fromObject(obj)</code> : crée une <code>Task</code> à partir de
<code>{ id, title, priority, done }</code> (en reprenant aussi <code>done</code>).</li>
</ul>
</li>
<li>Classe <code>TaskList</code>, avec un champ <strong>privé</strong> <code>#tasks</code> :<ul>
<li><code>add(title, priority)</code> crée une <code>Task</code> (id = nombre de tâches + 1),
l&#39;ajoute et la <strong>renvoie</strong> ;</li>
<li><code>remove(id)</code> supprime la tâche ;</li>
<li>getter <code>count</code> : le nombre de tâches ;</li>
<li><code>getDone()</code> : un tableau des tâches terminées.</li>
</ul>
</li>
<li>Classe <code>DeadlineTask</code> qui <strong>hérite</strong> de <code>Task</code>, avec un 4e paramètre
<code>deadline</code> (une chaîne <code>&quot;2026-12-24&quot;</code>) et une méthode <code>isLate(today)</code> :
<code>true</code> si la tâche n&#39;est pas terminée et que <code>today &gt; deadline</code>.
(Deux dates au format <code>AAAA-MM-JJ</code> se comparent comme du texte.)</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>this.</code> est indispensable dans chaque méthode pour atteindre les propriétés.</li>
<li><code>#tasks</code> est réellement privé : <code>list.#tasks</code> est une erreur de syntaxe en
dehors de la classe. Le seul moyen d&#39;agir sur la liste, ce sont ses méthodes.</li>
<li><code>super(...)</code> doit être appelé <strong>avant</strong> tout <code>this.</code> dans le constructeur
d&#39;une classe fille.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow passe à l'objet.

class Task {
  constructor(id, title, priority = 2) {
    this.id = id;
    this.title = title;
    this.priority = priority;
    this.done = false;
  }

  toggle() {
    done = !done;
  }

  // Getter : "⬜ [P2] Lire" ou "✅ [P2] Lire"
  get label() {
    // À compléter…
  }

  // Fabrique à partir d'un objet { id, title, priority, done }
  static fromObject(obj) {
    // À compléter…
  }
}

class TaskList {
  // À compléter : champ privé #tasks, add, remove, count, getDone
}

// Hérite de Task, avec une échéance "AAAA-MM-JJ"
class DeadlineTask {
  // À compléter…
}

const list = new TaskList();
const first = list.add("Lire", 2);
first.toggle();
console.log(first.label);
`,solution:`// TaskFlow passe à l'objet (corrigé).

class Task {
  constructor(id, title, priority = 2) {
    this.id = id;
    this.title = title;
    this.priority = priority;
    this.done = false;
  }

  // this. désigne l'objet sur lequel on appelle la méthode.
  toggle() {
    this.done = !this.done;
  }

  // Un getter se lit comme une propriété : task.label (sans parenthèses).
  get label() {
    return \`\${this.done ? "✅" : "⬜"} [P\${this.priority}] \${this.title}\`;
  }

  // Méthode statique : appelée sur la classe, Task.fromObject(...).
  static fromObject(obj) {
    const t = new Task(obj.id, obj.title, obj.priority);
    t.done = obj.done;
    return t;
  }
}

class TaskList {
  // Champ privé : inaccessible en dehors de la classe.
  #tasks = [];

  add(title, priority) {
    const task = new Task(this.#tasks.length + 1, title, priority);
    this.#tasks.push(task);
    return task;
  }

  remove(id) {
    this.#tasks = this.#tasks.filter((t) => t.id !== id);
  }

  get count() {
    return this.#tasks.length;
  }

  getDone() {
    return this.#tasks.filter((t) => t.done);
  }
}

// extends : DeadlineTask reprend tout ce que sait faire Task.
class DeadlineTask extends Task {
  constructor(id, title, priority, deadline) {
    super(id, title, priority); // d'abord le constructeur parent
    this.deadline = deadline;
  }

  isLate(today) {
    return !this.done && today > this.deadline;
  }
}

const list = new TaskList();
const first = list.add("Lire", 2);
first.toggle();
console.log(first.label);
`,tests:`// Tests automatiques de l'exercice 8.

test("Task : constructeur et priorité par défaut", () => {
  const t = new Task(1, "Lire");
  expect(t.id).toBe(1);
  expect(t.title).toBe("Lire");
  expect(t.priority).toBe(2);
  expect(t.done).toBe(false);
});

test("Task : toggle inverse done", () => {
  const t = new Task(1, "Lire");
  t.toggle();
  expect(t.done).toBe(true);
  t.toggle();
  expect(t.done).toBe(false);
});

test("Task : getter label", () => {
  const t = new Task(1, "Coder", 1);
  expect(t.label).toBe("⬜ [P1] Coder");
  t.toggle();
  expect(t.label).toBe("✅ [P1] Coder");
});

test("Task.fromObject reprend toutes les valeurs", () => {
  const t = Task.fromObject({ id: 7, title: "Nager", priority: 3, done: true });
  expect(t instanceof Task).toBe(true);
  expect(t.label).toBe("✅ [P3] Nager");
});

test("TaskList : add renvoie la tâche créée, count compte", () => {
  const list = new TaskList();
  const a = list.add("Lire", 2);
  list.add("Coder", 1);
  expect(a instanceof Task).toBe(true);
  expect(a.id).toBe(1);
  expect(list.count).toBe(2);
});

test("TaskList : remove et getDone", () => {
  const list = new TaskList();
  const a = list.add("Lire", 2);
  list.add("Coder", 1);
  a.toggle();
  expect(list.getDone().map((t) => t.title)).toEqual(["Lire"]);
  list.remove(1);
  expect(list.count).toBe(1);
});

test("TaskList : les tâches sont privées", () => {
  const list = new TaskList();
  list.add("Lire");
  expect(list.tasks).toBe(undefined);
  expect(Object.keys(list)).toEqual([]);
});

test("DeadlineTask hérite de Task", () => {
  const d = new DeadlineTask(1, "Cadeaux", 1, "2026-12-24");
  expect(d instanceof Task).toBe(true);
  expect(d.label).toBe("⬜ [P1] Cadeaux");
  expect(d.deadline).toBe("2026-12-24");
});

test("DeadlineTask : isLate", () => {
  const d = new DeadlineTask(1, "Cadeaux", 1, "2026-12-24");
  expect(d.isLate("2026-12-20")).toBe(false);
  expect(d.isLate("2026-12-25")).toBe(true);
  d.toggle();
  expect(d.isLate("2026-12-25")).toBe(false);
});
`,files:[],page:null},data:null}};export{e as default};