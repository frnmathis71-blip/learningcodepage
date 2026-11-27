var e={summary:{number:11,title:`Map, Set et syntaxe moderne`,chapter:`Programmation orientée objet et robustesse`,description:`Set pour l'unicité, Map pour les dictionnaires, ?. , ??, paramètres rest et valeurs par défaut.`,concepts:[`js.set`,`js.map`,`js.optional-chaining`,`js.nullish`,`js.rest-parameters`,`js.default-destructuring`],items:[],requires:[`10-chaines-et-regex`],estimatedMinutes:35,track:`programmation/javascript`,slug:`11-map-set-syntaxe-moderne`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Des données qui arrivent incomplètes`,exerciseType:`exercise`},html:`<h2 id="pourquoi-c-39-est-important">Pourquoi c&#39;est important</h2>
<p>Les tableaux et les objets suffisent souvent, mais pas toujours. Pour
<strong>éliminer des doublons</strong> ou associer des valeurs à des <strong>clés quelconques</strong>,
JavaScript propose deux structures dédiées : <code>Set</code> et <code>Map</code>. Et la syntaxe
moderne (<code>?.</code>, <code>??</code>, <code>...</code>) rend le code plus court et <strong>plus sûr</strong> face aux
données manquantes, un problème permanent quand on lit les données d&#39;une API.</p>
<h2 id="set-une-collection-sans-doublons"><code>Set</code> : une collection sans doublons</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> tags = <span class="hljs-keyword">new</span> <span class="hljs-title class_">Set</span>([<span class="hljs-string">&quot;travail&quot;</span>, <span class="hljs-string">&quot;urgent&quot;</span>, <span class="hljs-string">&quot;travail&quot;</span>]);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(tags.<span class="hljs-property">size</span>);            <span class="hljs-comment">// 2  (le doublon est ignoré)</span>
tags.<span class="hljs-title function_">add</span>(<span class="hljs-string">&quot;perso&quot;</span>);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(tags.<span class="hljs-title function_">has</span>(<span class="hljs-string">&quot;urgent&quot;</span>));   <span class="hljs-comment">// true</span>
tags.<span class="hljs-title function_">delete</span>(<span class="hljs-string">&quot;urgent&quot;</span>);

<span class="hljs-comment">// Astuce très courante : dédoublonner un tableau</span>
<span class="hljs-keyword">const</span> unique = [...<span class="hljs-keyword">new</span> <span class="hljs-title class_">Set</span>([<span class="hljs-string">&quot;a&quot;</span>, <span class="hljs-string">&quot;b&quot;</span>, <span class="hljs-string">&quot;a&quot;</span>])];   <span class="hljs-comment">// [ &quot;a&quot;, &quot;b&quot; ]</span></code></pre>
<p><code>has</code> est <strong>beaucoup plus rapide</strong> que <code>includes</code> sur un tableau quand la
collection est grande.</p>
<h2 id="map-un-dictionnaire"><code>Map</code> : un dictionnaire</h2>
<p>Une <code>Map</code> associe des <strong>clés</strong> à des <strong>valeurs</strong>, comme un objet, mais :
les clés peuvent être de <strong>n&#39;importe quel type</strong> (nombres, objets…), l&#39;ordre
d&#39;insertion est conservé, et la taille se lit avec <code>size</code>.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> byPriority = <span class="hljs-keyword">new</span> <span class="hljs-title class_">Map</span>();
byPriority.<span class="hljs-title function_">set</span>(<span class="hljs-number">1</span>, [<span class="hljs-string">&quot;Coder&quot;</span>]);
byPriority.<span class="hljs-title function_">set</span>(<span class="hljs-number">2</span>, [<span class="hljs-string">&quot;Lire&quot;</span>, <span class="hljs-string">&quot;Courir&quot;</span>]);

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(byPriority.<span class="hljs-title function_">get</span>(<span class="hljs-number">2</span>));     <span class="hljs-comment">// [ &quot;Lire&quot;, &quot;Courir&quot; ]</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(byPriority.<span class="hljs-title function_">has</span>(<span class="hljs-number">3</span>));     <span class="hljs-comment">// false</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(byPriority.<span class="hljs-property">size</span>);       <span class="hljs-comment">// 2</span>
<span class="hljs-keyword">for</span> (<span class="hljs-keyword">const</span> [priority, titles] <span class="hljs-keyword">of</span> byPriority) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(priority, titles.<span class="hljs-title function_">join</span>(<span class="hljs-string">&quot;, &quot;</span>));
}</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>En PHP, le tableau associatif sert à tout. En JavaScript, on utilise
l&#39;<strong>objet</strong> pour une structure fixe (<code>{ id, title }</code>) et la <strong>Map</strong> pour un
dictionnaire dont les clés varient (des tâches classées par priorité, par
date…).</p>
</aside>
<h2 id="le-chainage-optionnel">Le chaînage optionnel <code>?.</code></h2>
<p>Lire une propriété d&#39;un objet <code>undefined</code> provoque une erreur. <code>?.</code> s&#39;arrête
proprement et renvoie <code>undefined</code> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> task = { <span class="hljs-attr">title</span>: <span class="hljs-string">&quot;Lire&quot;</span>, <span class="hljs-attr">owner</span>: <span class="hljs-literal">null</span> };
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task.<span class="hljs-property">owner</span>.<span class="hljs-property">name</span>);      <span class="hljs-comment">// ❌ TypeError : Cannot read properties of null</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task.<span class="hljs-property">owner</span>?.<span class="hljs-property">name</span>);     <span class="hljs-comment">// undefined ✅</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(task.<span class="hljs-property">tags</span>?.<span class="hljs-property">length</span>);    <span class="hljs-comment">// undefined ✅ (tags n&#x27;existe pas)</span></code></pre>
<p>Combiné avec <code>??</code> (leçon 2), on obtient une valeur par défaut sûre :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> ownerName = task.<span class="hljs-property">owner</span>?.<span class="hljs-property">name</span> ?? <span class="hljs-string">&quot;Personne&quot;</span>;   <span class="hljs-comment">// &quot;Personne&quot;</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>PHP 8 a exactement le même opérateur : <code>$task?-&gt;owner?-&gt;name ?? &quot;Personne&quot;</code>.</p>
</aside>
<h2 id="parametres-rest-args">Paramètres « rest » <code>...args</code></h2>
<p>Les trois points, <strong>dans les paramètres</strong>, rassemblent tous les arguments
restants dans un tableau :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">sum</span>(<span class="hljs-params">...numbers</span>) {
  <span class="hljs-keyword">return</span> numbers.<span class="hljs-title function_">reduce</span>(<span class="hljs-function">(<span class="hljs-params">total, n</span>) =&gt;</span> total + n, <span class="hljs-number">0</span>);
}
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">sum</span>(<span class="hljs-number">1</span>, <span class="hljs-number">2</span>, <span class="hljs-number">3</span>));   <span class="hljs-comment">// 6</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">sum</span>());          <span class="hljs-comment">// 0</span></code></pre>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Mêmes trois points, deux usages : dans un <strong>appel</strong> ou un <strong>littéral</strong>
(<code>[...t]</code>, <code>{...o}</code>, <code>Math.max(...t)</code>) ils <strong>étalent</strong> (spread) ; dans des
<strong>paramètres</strong> ou une déstructuration, ils <strong>rassemblent</strong> (rest) :
<code>const [first, ...others] = [1, 2, 3];</code>.</p>
</aside>
<h2 id="valeurs-par-defaut-dans-la-destructuration">Valeurs par défaut dans la déstructuration</h2>
<p>Très utile pour une fonction qui reçoit un objet d&#39;options :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">createSettings</span>(<span class="hljs-params">{ theme = <span class="hljs-string">&quot;clair&quot;</span>, lang = <span class="hljs-string">&quot;fr&quot;</span> } = {}</span>) {
  <span class="hljs-keyword">return</span> { theme, lang };
}
<span class="hljs-title function_">createSettings</span>();                    <span class="hljs-comment">// { theme: &quot;clair&quot;, lang: &quot;fr&quot; }</span>
<span class="hljs-title function_">createSettings</span>({ <span class="hljs-attr">theme</span>: <span class="hljs-string">&quot;sombre&quot;</span> }); <span class="hljs-comment">// { theme: &quot;sombre&quot;, lang: &quot;fr&quot; }</span></code></pre>
<p>Le <code>= {}</code> final permet d&#39;appeler la fonction <strong>sans argument du tout</strong>.</p>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>Set</code> : valeurs uniques (<code>add</code>, <code>has</code>, <code>size</code>) ; <code>[...new Set(t)]</code> dédoublonne.</li>
<li><code>Map</code> : dictionnaire à clés de tout type (<code>set</code>, <code>get</code>, <code>has</code>, <code>size</code>).</li>
<li><code>obj?.prop</code> ne plante pas sur <code>null</code>/<code>undefined</code> ; avec <code>??</code>, valeur par défaut sûre.</li>
<li><code>...</code> rassemble dans les paramètres (rest) et étale dans les appels (spread).</li>
<li><code>function f({ a = 1 } = {})</code> : options avec valeurs par défaut.</li>
</ul>
</aside>
`,exercise:{number:11,title:`Des données qui arrivent incomplètes`,type:`exercise`,hints:[`<p><code>uniqueTags</code> : <code>tasks.flatMap((t) =&gt; t.tags ?? [])</code> met tous les mots-clés
dans un seul tableau, puis <code>[...new Set(...)]</code> retire les doublons.</p>
`,`<p><code>groupByPriority</code> : <code>const groups = new Map();</code> puis, pour chaque tâche,
<code>groups.set(p, [...(groups.get(p) ?? []), t.title]);</code>.</p>
`,`<p><code>ownerName</code> : <code>task.owner?.name ?? &quot;Personne&quot;</code>. <code>createSettings</code> :
<code>function createSettings({ theme = &quot;clair&quot;, lang = &quot;fr&quot;, pageSize = 20 } = {})</code>.</p>
`],storyHtml:`<p>TaskFlow reçoit maintenant des tâches d&#39;autres applications. Problème :
certaines n&#39;ont pas de mots-clés, d&#39;autres pas de responsable, et les
mots-clés sont parfois en double. Les vieilles fonctions plantent sur ces
données incomplètes.</p>
`,instructionsHtml:`<p>Une tâche ressemble à <code>{ title, priority, tags, owner }</code>, mais <code>tags</code> et
<code>owner</code> peuvent <strong>manquer</strong> (ou valoir <code>null</code>).</p>
<ol>
<li><code>uniqueTags(tasks)</code> renvoie tous les mots-clés de toutes les tâches,
<strong>sans doublon</strong>, dans l&#39;ordre d&#39;apparition (<code>[]</code> si aucun).</li>
<li><code>groupByPriority(tasks)</code> renvoie une <strong><code>Map</code></strong> : priorité → tableau des
titres, par exemple <code>Map { 1 =&gt; [&quot;Coder&quot;], 2 =&gt; [&quot;Lire&quot;, &quot;Courir&quot;] }</code>.</li>
<li><code>ownerName(task)</code> renvoie <code>task.owner.name</code>, ou <code>&quot;Personne&quot;</code> si le
responsable ou son nom manque. Sans <code>if</code>.</li>
<li><code>average(...numbers)</code> renvoie la moyenne de tous ses arguments, ou <code>0</code>
s&#39;il n&#39;y en a aucun.</li>
<li><code>createSettings(options)</code> renvoie <code>{ theme, lang, pageSize }</code> avec les
valeurs par défaut <code>&quot;clair&quot;</code>, <code>&quot;fr&quot;</code> et <code>20</code>, et doit fonctionner même
appelée <strong>sans argument</strong>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>?? []</code> et <code>?.</code> rendent le code tolérant aux données incomplètes, sans
accumuler les <code>if</code>.</li>
<li><code>Set</code> dédoublonne en une ligne ; <code>Map</code> garde l&#39;ordre et accepte des
nombres comme clés (un objet les aurait transformés en texte).</li>
<li><code>...numbers</code> rassemble un nombre quelconque d&#39;arguments dans un tableau.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — des données qui arrivent incomplètes.

// 1. Tous les mots-clés, sans doublon
function uniqueTags(tasks) {
  const all = [];
  for (const t of tasks) {
    all.push(...t.tags);
  }
  return all;
}

// 2. Map : priorité → titres
function groupByPriority(tasks) {
  // À compléter…
}

// 3. Nom du responsable, ou "Personne"
function ownerName(task) {
  return task.owner.name;
}

// 4. Moyenne d'un nombre quelconque d'arguments
function average() {
  // À compléter…
}

// 5. Options avec valeurs par défaut
function createSettings(options) {
  return { theme: options.theme, lang: options.lang, pageSize: options.pageSize };
}

const imported = [
  { title: "Lire", priority: 2, tags: ["perso", "lecture"], owner: { name: "Ada" } },
  { title: "Coder", priority: 1, tags: ["travail", "perso"] },
  { title: "Courir", priority: 2, owner: null },
];
console.log(uniqueTags(imported));
console.log(ownerName(imported[1]));
`,solution:`// TaskFlow — des données qui arrivent incomplètes (corrigé).

// 1. flatMap aplatit les tableaux de mots-clés ; ?? [] gère les tâches sans tags.
//    new Set retire les doublons, [...] le retransforme en tableau.
function uniqueTags(tasks) {
  return [...new Set(tasks.flatMap((t) => t.tags ?? []))];
}

// 2. Une Map garde l'ordre d'insertion et accepte des nombres comme clés.
function groupByPriority(tasks) {
  const groups = new Map();
  for (const t of tasks) {
    groups.set(t.priority, [...(groups.get(t.priority) ?? []), t.title]);
  }
  return groups;
}

// 3. ?. s'arrête sans erreur si owner vaut null ou undefined.
function ownerName(task) {
  return task.owner?.name ?? "Personne";
}

// 4. ...numbers rassemble tous les arguments dans un tableau.
function average(...numbers) {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

// 5. Valeurs par défaut dans la déstructuration, et = {} pour un appel sans argument.
function createSettings({ theme = "clair", lang = "fr", pageSize = 20 } = {}) {
  return { theme, lang, pageSize };
}

const imported = [
  { title: "Lire", priority: 2, tags: ["perso", "lecture"], owner: { name: "Ada" } },
  { title: "Coder", priority: 1, tags: ["travail", "perso"] },
  { title: "Courir", priority: 2, owner: null },
];
console.log(uniqueTags(imported));
console.log(ownerName(imported[1]));
`,tests:`// Tests automatiques de l'exercice 11.

const sample = [
  { title: "Lire", priority: 2, tags: ["perso", "lecture"], owner: { name: "Ada" } },
  { title: "Coder", priority: 1, tags: ["travail", "perso"] },
  { title: "Courir", priority: 2, owner: null },
];

test("uniqueTags : sans doublon, dans l'ordre, malgré les tags manquants", () => {
  expect(uniqueTags(sample)).toEqual(["perso", "lecture", "travail"]);
  expect(uniqueTags([])).toEqual([]);
});

test("groupByPriority renvoie une Map priorité → titres", () => {
  const groups = groupByPriority(sample);
  expect(groups instanceof Map).toBe(true);
  expect(groups.get(1)).toEqual(["Coder"]);
  expect(groups.get(2)).toEqual(["Lire", "Courir"]);
  expect(groups.size).toBe(2);
});

test("ownerName : nom, responsable null ou absent", () => {
  expect(ownerName(sample[0])).toBe("Ada");
  expect(ownerName(sample[1])).toBe("Personne");
  expect(ownerName(sample[2])).toBe("Personne");
  expect(ownerName({ title: "x", owner: {} })).toBe("Personne");
});

test("average accepte un nombre quelconque d'arguments", () => {
  expect(average(10, 20)).toBe(15);
  expect(average(1, 2, 3, 4)).toBe(2.5);
  expect(average()).toBe(0);
});

test("createSettings : valeurs par défaut et valeurs données", () => {
  expect(createSettings()).toEqual({ theme: "clair", lang: "fr", pageSize: 20 });
  expect(createSettings({ theme: "sombre" })).toEqual({ theme: "sombre", lang: "fr", pageSize: 20 });
  expect(createSettings({ pageSize: 50, lang: "en" })).toEqual({ theme: "clair", lang: "en", pageSize: 50 });
});
`,files:[],page:null},data:null}};export{e as default};