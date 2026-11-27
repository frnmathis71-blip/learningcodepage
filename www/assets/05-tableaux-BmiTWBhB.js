var e={summary:{number:5,title:`Les tableaux et leurs méthodes`,chapter:`Les bases de JavaScript`,description:`Ajouter, chercher, transformer, filtrer, additionner : map, filter, find, some, reduce… sans boucle.`,concepts:[`js.arrays`,`js.array-mutation`,`js.map`,`js.filter`,`js.find`,`js.some-every`,`js.reduce`,`js.sort`,`js.spread-array`],items:[],requires:[`04-fonctions`],estimatedMinutes:40,track:`programmation/javascript`,slug:`05-tableaux`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Le tableau de bord, sans boucle`,exerciseType:`exercise`},html:`<h2 id="pourquoi-c-39-est-important">Pourquoi c&#39;est important</h2>
<p>Une application manipule presque toujours des <strong>listes</strong> : des tâches, des
produits, des messages. Vous savez déjà les parcourir avec une boucle (leçon
3). Mais le JavaScript moderne utilise surtout des <strong>méthodes de tableaux</strong>
qui disent directement <strong>ce qu&#39;on veut</strong> (« garde les tâches terminées »)
plutôt que <strong>comment le faire</strong> (« crée un tableau vide, boucle, teste,
ajoute… »). Le code est plus court, plus lisible, et contient moins de bugs.</p>
<h2 id="les-bases-rappel-et-complements">Les bases (rappel et compléments)</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> titles = [<span class="hljs-string">&quot;Lire&quot;</span>, <span class="hljs-string">&quot;Coder&quot;</span>];

titles.<span class="hljs-title function_">push</span>(<span class="hljs-string">&quot;Courir&quot;</span>);              <span class="hljs-comment">// ajoute à la fin      → [&quot;Lire&quot;, &quot;Coder&quot;, &quot;Courir&quot;]</span>
<span class="hljs-keyword">const</span> last = titles.<span class="hljs-title function_">pop</span>();          <span class="hljs-comment">// retire le dernier    → &quot;Courir&quot;</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(titles.<span class="hljs-property">length</span>);         <span class="hljs-comment">// 2</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(titles.<span class="hljs-title function_">includes</span>(<span class="hljs-string">&quot;Lire&quot;</span>));  <span class="hljs-comment">// true  : contient-il cet élément ?</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(titles.<span class="hljs-title function_">indexOf</span>(<span class="hljs-string">&quot;Coder&quot;</span>));  <span class="hljs-comment">// 1     : à quel indice ? (-1 si absent)</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p></p>
<table>
<thead>
<tr>
<th>PHP</th>
<th>JavaScript</th>
</tr>
</thead>
<tbody><tr>
<td><code>$t[] = &quot;x&quot;;</code> ou <code>array_push($t, &quot;x&quot;)</code></td>
<td><code>t.push(&quot;x&quot;)</code></td>
</tr>
<tr>
<td><code>in_array(&quot;x&quot;, $t)</code></td>
<td><code>t.includes(&quot;x&quot;)</code></td>
</tr>
<tr>
<td><code>array_search(&quot;x&quot;, $t)</code></td>
<td><code>t.indexOf(&quot;x&quot;)</code></td>
</tr>
<tr>
<td><code>count($t)</code></td>
<td><code>t.length</code></td>
</tr>
</tbody></table>
<p>En JavaScript, les fonctions sur les tableaux sont des <strong>méthodes</strong> :
on écrit <code>tableau.methode(...)</code> au lieu de <code>fonction($tableau, ...)</code>.</p>
</aside>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>const</code> empêche de <strong>réassigner</strong> la variable, mais pas de <strong>modifier</strong> le
tableau : <code>const t = []; t.push(1);</code> est autorisé. <code>t = [1];</code> ne l&#39;est pas.</p>
</aside>
<h2 id="transformer-map">Transformer : <code>map</code></h2>
<p><code>map</code> crée un <strong>nouveau</strong> tableau en appliquant une fonction à chaque élément
(c&#39;est le <code>applyToAll</code> de la leçon 4 !) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> durations = [<span class="hljs-number">30</span>, <span class="hljs-number">90</span>, <span class="hljs-number">15</span>];
<span class="hljs-keyword">const</span> hours = durations.<span class="hljs-title function_">map</span>(<span class="hljs-function">(<span class="hljs-params">m</span>) =&gt;</span> m / <span class="hljs-number">60</span>);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(hours);       <span class="hljs-comment">// [ 0.5, 1.5, 0.25 ]</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(durations);   <span class="hljs-comment">// [ 30, 90, 15 ]  ← l&#x27;original n&#x27;a pas changé</span></code></pre>
<h2 id="garder-certains-elements-filter">Garder certains éléments : <code>filter</code></h2>
<p><code>filter</code> garde les éléments pour lesquels la fonction renvoie <code>true</code> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> long = durations.<span class="hljs-title function_">filter</span>(<span class="hljs-function">(<span class="hljs-params">m</span>) =&gt;</span> m &gt; <span class="hljs-number">20</span>);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(long);        <span class="hljs-comment">// [ 30, 90 ]</span></code></pre>
<h2 id="chercher-find-findindex-some-every">Chercher : <code>find</code>, <code>findIndex</code>, <code>some</code>, <code>every</code></h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> priorities = [<span class="hljs-number">3</span>, <span class="hljs-number">2</span>, <span class="hljs-number">1</span>, <span class="hljs-number">1</span>];
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(priorities.<span class="hljs-title function_">find</span>(<span class="hljs-function">(<span class="hljs-params">p</span>) =&gt;</span> p &lt; <span class="hljs-number">3</span>));       <span class="hljs-comment">// 2   : le PREMIER qui convient (ou undefined)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(priorities.<span class="hljs-title function_">findIndex</span>(<span class="hljs-function">(<span class="hljs-params">p</span>) =&gt;</span> p === <span class="hljs-number">1</span>)); <span class="hljs-comment">// 2   : son indice (ou -1)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(priorities.<span class="hljs-title function_">some</span>(<span class="hljs-function">(<span class="hljs-params">p</span>) =&gt;</span> p === <span class="hljs-number">1</span>));      <span class="hljs-comment">// true  : au moins un ?</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(priorities.<span class="hljs-title function_">every</span>(<span class="hljs-function">(<span class="hljs-params">p</span>) =&gt;</span> p &lt;= <span class="hljs-number">3</span>));      <span class="hljs-comment">// true  : tous ?</span></code></pre>
<h2 id="tout-combiner-en-une-valeur-reduce">Tout combiner en une valeur : <code>reduce</code></h2>
<p><code>reduce</code> parcourt le tableau en gardant un <strong>accumulateur</strong> (ici, la somme) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">//                         accumulateur  élément   valeur de départ</span>
<span class="hljs-keyword">const</span> total = durations.<span class="hljs-title function_">reduce</span>(<span class="hljs-function">(<span class="hljs-params">sum, m</span>) =&gt;</span> sum + m, <span class="hljs-number">0</span>);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(total);   <span class="hljs-comment">// 135</span></code></pre>
<p>À chaque tour, la fonction reçoit le total « jusqu&#39;ici » et l&#39;élément
courant, et renvoie le nouveau total.</p>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p><code>map</code>, <code>filter</code> et <code>reduce</code> existent aussi en PHP : <code>array_map</code>,
<code>array_filter</code>, <code>array_reduce</code>. Attention, en PHP l&#39;ordre des arguments
varie d&#39;une fonction à l&#39;autre ; en JavaScript, c&#39;est toujours
<code>tableau.methode(fonction)</code>.</p>
</aside>
<h2 id="enchainer-les-methodes">Enchaîner les méthodes</h2>
<p>Comme chaque méthode renvoie un tableau, on peut les <strong>enchaîner</strong> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> totalLong = durations
  .<span class="hljs-title function_">filter</span>(<span class="hljs-function">(<span class="hljs-params">m</span>) =&gt;</span> m &gt; <span class="hljs-number">20</span>)          <span class="hljs-comment">// [30, 90]</span>
  .<span class="hljs-title function_">reduce</span>(<span class="hljs-function">(<span class="hljs-params">sum, m</span>) =&gt;</span> sum + m, <span class="hljs-number">0</span>); <span class="hljs-comment">// 120</span></code></pre>
<h2 id="trier-sort-attention">Trier : <code>sort</code> (attention !)</h2>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Par défaut, <code>sort</code> trie <strong>comme du texte</strong>, même des nombres :</p>
<pre class="code-block" data-lang="js"><code class="hljs">[<span class="hljs-number">10</span>, <span class="hljs-number">9</span>, <span class="hljs-number">100</span>].<span class="hljs-title function_">sort</span>();          <span class="hljs-comment">// [ 10, 100, 9 ]  😬 « 1 » vient avant « 9 »</span>
[<span class="hljs-number">10</span>, <span class="hljs-number">9</span>, <span class="hljs-number">100</span>].<span class="hljs-title function_">sort</span>(<span class="hljs-function">(<span class="hljs-params">a, b</span>) =&gt;</span> a - b);  <span class="hljs-comment">// [ 9, 10, 100 ] ✅ tri numérique</span></code></pre>
<p>Et <code>sort</code> <strong>modifie</strong> le tableau d&#39;origine. Pour garder l&#39;original intact,
on trie une copie : <code>[...durations].sort((a, b) =&gt; a - b)</code>.</p>
</aside>
<p><code>[...tableau]</code> crée une <strong>copie</strong> : les trois points (<em>spread</em>, « étaler »)
déversent tous les éléments dans un nouveau tableau. On s&#39;en sert aussi pour
ajouter sans modifier : <code>const next = [...titles, &quot;Nager&quot;];</code>.</p>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Prenez l&#39;habitude de <strong>ne pas modifier</strong> les tableaux reçus en paramètre :
renvoyez un nouveau tableau (<code>map</code>, <code>filter</code>, <code>[...t, x]</code>). C&#39;est ce
qu&#39;exige React, et ça évite des bugs très difficiles à trouver.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>push</code>, <code>pop</code>, <code>includes</code>, <code>indexOf</code>, <code>length</code> : les bases.</li>
<li><code>map</code> transforme, <code>filter</code> garde, <code>find</code> cherche, <code>some</code>/<code>every</code> testent, <code>reduce</code> combine.</li>
<li>Ces méthodes renvoient un <strong>nouveau</strong> tableau (sauf <code>push</code>, <code>pop</code>, <code>sort</code>, qui modifient).</li>
<li>Tri numérique : <code>sort((a, b) =&gt; a - b)</code>, sur une copie <code>[...t]</code>.</li>
</ul>
</aside>
`,exercise:{number:5,title:`Le tableau de bord, sans boucle`,type:`exercise`,hints:[`<p><code>map</code> pour transformer, <code>filter</code> pour garder, <code>some</code> pour « au moins un ».
Exemple : <code>titles.map((t) =&gt; t.toUpperCase())</code>.</p>
`,`<p><code>reduce((sum, m) =&gt; sum + m, 0)</code> : le <code>0</code> final est la valeur de départ ;
sans lui, un tableau vide provoque une erreur.</p>
`,`<p><code>sort()</code> trie comme du texte ET modifie le tableau : écrivez
<code>[...durations].sort((a, b) =&gt; a - b)</code>. Pour ajouter sans modifier :
<code>[...titles, title]</code>.</p>
`],storyHtml:`<p>Le tableau de bord de TaskFlow (leçon 3) était écrit avec des boucles. Votre
collègue veut le moderniser avec les méthodes de tableaux… mais il a laissé
deux bugs, dont un qui <strong>abîme les données</strong> d&#39;origine.</p>
`,instructionsHtml:`<p>Complétez ou corrigez les fonctions, <strong>sans écrire de boucle</strong>
(<code>for</code>/<code>while</code>) : utilisez les méthodes de tableaux.</p>
<ol>
<li><code>upperTitles(titles)</code> renvoie les titres en majuscules (<code>toUpperCase()</code>).</li>
<li><code>longTasks(durations)</code> renvoie les durées <strong>strictement</strong> supérieures à 30.</li>
<li><code>totalMinutes(durations)</code> renvoie la somme (0 pour un tableau vide).</li>
<li><code>hasUrgent(priorities)</code> renvoie <code>true</code> si au moins une priorité vaut 1.</li>
<li><code>sortedDurations(durations)</code> renvoie les durées triées <strong>numériquement</strong>
par ordre croissant, <strong>sans modifier</strong> le tableau reçu.</li>
<li><code>addTitle(titles, title)</code> renvoie un <strong>nouveau</strong> tableau avec le titre
ajouté à la fin, <strong>sans modifier</strong> celui reçu.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Aucune boucle : chaque fonction tient en <strong>une ligne</strong> qui dit ce qu&#39;elle fait.</li>
<li><code>sort()</code> sans fonction de comparaison donnait <code>[10, 100, 9]</code>, et modifiait
le tableau de l&#39;appelant : un bug sournois, qui apparaît « ailleurs ».</li>
<li><code>push</code> modifiait aussi le tableau reçu. <code>[...titles, title]</code> crée une
copie : l&#39;original reste intact.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`forbid`,patterns:[`boucles`]},{kind:`runtime`}]}],code:{starter:`// TaskFlow — le tableau de bord, sans boucle.

// 1. Titres en majuscules
function upperTitles(titles) {
  // À compléter avec map
}

// 2. Durées strictement supérieures à 30
function longTasks(durations) {
  // À compléter avec filter
}

// 3. Somme des durées (0 si le tableau est vide)
function totalMinutes(durations) {
  return durations.reduce((sum, m) => sum + m);
}

// 4. true si au moins une priorité vaut 1
function hasUrgent(priorities) {
  // À compléter avec some
}

// 5. Durées triées numériquement, SANS modifier le tableau reçu
function sortedDurations(durations) {
  return durations.sort();
}

// 6. Nouveau tableau avec le titre ajouté, SANS modifier le tableau reçu
function addTitle(titles, title) {
  titles.push(title);
  return titles;
}

const durations = [45, 10, 120, 30];
console.log(upperTitles(["lire", "coder"]));
console.log(longTasks(durations));
console.log(totalMinutes(durations));
console.log(sortedDurations(durations), "— original :", durations);
`,solution:`// TaskFlow — le tableau de bord, sans boucle (corrigé).

// 1. map transforme chaque élément → nouveau tableau.
function upperTitles(titles) {
  return titles.map((t) => t.toUpperCase());
}

// 2. filter garde les éléments pour lesquels la fonction renvoie true.
function longTasks(durations) {
  return durations.filter((m) => m > 30);
}

// 3. Valeur de départ 0 : indispensable pour un tableau vide.
function totalMinutes(durations) {
  return durations.reduce((sum, m) => sum + m, 0);
}

// 4. some : « existe-t-il au moins un élément qui… ? »
function hasUrgent(priorities) {
  return priorities.some((p) => p === 1);
}

// 5. Copie avec [...], puis tri numérique (a - b) : l'original reste intact.
function sortedDurations(durations) {
  return [...durations].sort((a, b) => a - b);
}

// 6. Nouveau tableau : on « étale » les anciens titres puis on ajoute le nouveau.
function addTitle(titles, title) {
  return [...titles, title];
}

const durations = [45, 10, 120, 30];
console.log(upperTitles(["lire", "coder"]));
console.log(longTasks(durations));
console.log(totalMinutes(durations));
console.log(sortedDurations(durations), "— original :", durations);
`,tests:`// Tests automatiques de l'exercice 5.

test("upperTitles met les titres en majuscules", () => {
  expect(upperTitles(["lire", "coder"])).toEqual(["LIRE", "CODER"]);
  expect(upperTitles([])).toEqual([]);
});

test("longTasks garde les durées strictement supérieures à 30", () => {
  expect(longTasks([45, 10, 120, 30])).toEqual([45, 120]);
});

test("totalMinutes additionne (et vaut 0 pour un tableau vide)", () => {
  expect(totalMinutes([45, 10, 120, 30])).toBe(205);
  expect(totalMinutes([])).toBe(0);
});

test("hasUrgent détecte une priorité 1", () => {
  expect(hasUrgent([3, 2, 1])).toBe(true);
  expect(hasUrgent([2, 3])).toBe(false);
});

test("sortedDurations trie numériquement", () => {
  expect(sortedDurations([10, 9, 100, 45])).toEqual([9, 10, 45, 100]);
});

test("sortedDurations ne modifie pas le tableau reçu", () => {
  const original = [30, 10, 20];
  sortedDurations(original);
  expect(original).toEqual([30, 10, 20]);
});

test("addTitle renvoie un nouveau tableau, sans modifier l'original", () => {
  const original = ["Lire"];
  const result = addTitle(original, "Coder");
  expect(result).toEqual(["Lire", "Coder"]);
  expect(original).toEqual(["Lire"]);
});
`,files:[],page:null},data:null}};export{e as default};