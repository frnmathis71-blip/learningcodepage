var e={summary:{number:4,title:`Les fonctions`,chapter:`Les bases de JavaScript`,description:`Déclarer, appeler, paramètres par défaut, fonctions fléchées, portée, et fonctions passées en paramètre.`,concepts:[`js.function-declaration`,`js.arrow-functions`,`js.default-parameters`,`js.scope`,`js.callbacks`],items:[],requires:[`03-boucles`],estimatedMinutes:35,track:`programmation/javascript`,slug:`04-fonctions`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`La boîte à outils de TaskFlow`,exerciseType:`exercise`},html:`<h2 id="pourquoi-des-fonctions">Pourquoi des fonctions ?</h2>
<p>Dès qu&#39;un même calcul revient plusieurs fois (formater une durée, vérifier
une priorité…), on le range dans une <strong>fonction</strong> : on l&#39;écrit une fois, on
lui donne un nom clair, et on l&#39;appelle partout. Si un bug apparaît, on le
corrige à un seul endroit.</p>
<p>En JavaScript, les fonctions ont une particularité très importante : ce sont
des <strong>valeurs</strong> comme les autres. On peut les ranger dans une variable, et
même les <strong>donner à une autre fonction</strong>. C&#39;est la base de tout le JavaScript
moderne (et des méthodes de tableaux de la leçon 5).</p>
<h2 id="declarer-et-appeler-une-fonction">Déclarer et appeler une fonction</h2>
<p>Vous l&#39;avez déjà vu : c&#39;est presque du PHP, sans les <code>$</code>.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Déclaration : un nom, des paramètres, un corps</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">add</span>(<span class="hljs-params">a, b</span>) {
  <span class="hljs-keyword">return</span> a + b;          <span class="hljs-comment">// return renvoie le résultat ET arrête la fonction</span>
}

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">add</span>(<span class="hljs-number">2</span>, <span class="hljs-number">3</span>));  <span class="hljs-comment">// 5   ← appel avec deux arguments</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Une fonction <strong>sans <code>return</code></strong> renvoie <code>undefined</code>. Si votre fonction
« ne renvoie rien » alors qu&#39;elle devrait, vérifiez que chaque chemin (if,
else…) se termine bien par un <code>return</code>.</p>
</aside>
<h2 id="parametres-par-defaut">Paramètres par défaut</h2>
<p>On peut donner une valeur par défaut à un paramètre, utilisée si l&#39;argument
est absent (ou vaut <code>undefined</code>) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">createLabel</span>(<span class="hljs-params">title, priority = <span class="hljs-number">2</span></span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-string">\`<span class="hljs-subst">\${title}</span> (priorité <span class="hljs-subst">\${priority}</span>)\`</span>;
}

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">createLabel</span>(<span class="hljs-string">&quot;Lire&quot;</span>));       <span class="hljs-comment">// Lire (priorité 2)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">createLabel</span>(<span class="hljs-string">&quot;Coder&quot;</span>, <span class="hljs-number">1</span>));   <span class="hljs-comment">// Coder (priorité 1)</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Même syntaxe qu&#39;en PHP : <code>function createLabel($title, $priority = 2)</code>.
Différence : en JavaScript, appeler une fonction avec <strong>trop peu</strong>
d&#39;arguments ne provoque <strong>aucune erreur</strong> : les paramètres manquants valent
simplement <code>undefined</code>. (TypeScript, lui, le signalera.)</p>
</aside>
<h2 id="les-fonctions-flechees-gt">Les fonctions fléchées <code>=&gt;</code></h2>
<p>Une écriture plus courte, très utilisée :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Fonction « classique » rangée dans une variable</span>
<span class="hljs-keyword">const</span> double = <span class="hljs-keyword">function</span> (<span class="hljs-params">n</span>) {
  <span class="hljs-keyword">return</span> n * <span class="hljs-number">2</span>;
};

<span class="hljs-comment">// La même, en fonction fléchée</span>
<span class="hljs-keyword">const</span> <span class="hljs-title function_">doubleArrow</span> = (<span class="hljs-params">n</span>) =&gt; {
  <span class="hljs-keyword">return</span> n * <span class="hljs-number">2</span>;
};

<span class="hljs-comment">// Encore plus courte : si le corps est UNE expression, on retire { } et return</span>
<span class="hljs-keyword">const</span> <span class="hljs-title function_">doubleShort</span> = (<span class="hljs-params">n</span>) =&gt; n * <span class="hljs-number">2</span>;

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">doubleShort</span>(<span class="hljs-number">21</span>));   <span class="hljs-comment">// 42</span></code></pre>
<p>Les trois font exactement la même chose. On utilise surtout la forme courte
pour les <strong>petites fonctions</strong>, en particulier quand on les passe à une autre
fonction.</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Avec les accolades, le <code>return</code> redevient <strong>obligatoire</strong> :
<code>(n) =&gt; { n * 2 }</code> renvoie <code>undefined</code> ! Soit on écrit <code>(n) =&gt; n * 2</code>, soit
<code>(n) =&gt; { return n * 2; }</code>.</p>
</aside>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>PHP 7.4 a aussi ses fonctions fléchées : <code>fn($n) =&gt; $n * 2</code>. En
JavaScript, pas de mot-clé <code>fn</code> : juste <code>(n) =&gt; n * 2</code>.</p>
</aside>
<h2 id="la-portee-ou-une-variable-existe-t-elle">La portée : où une variable existe-t-elle ?</h2>
<p>Une variable déclarée avec <code>let</code> ou <code>const</code> n&#39;existe <strong>que dans le bloc <code>{ }</code></strong>
où elle est déclarée (et ses sous-blocs).</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> appName = <span class="hljs-string">&quot;TaskFlow&quot;</span>;       <span class="hljs-comment">// portée globale : visible partout</span>

<span class="hljs-keyword">function</span> <span class="hljs-title function_">greet</span>(<span class="hljs-params"></span>) {
  <span class="hljs-keyword">const</span> message = <span class="hljs-string">\`Bienvenue dans <span class="hljs-subst">\${appName}</span>\`</span>;  <span class="hljs-comment">// ✅ on voit appName</span>
  <span class="hljs-keyword">return</span> message;
}

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">greet</span>());
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(message);   <span class="hljs-comment">// ❌ ReferenceError : message n&#x27;existe que dans greet</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Grosse différence avec PHP : en PHP, une fonction <strong>ne voit pas</strong> les
variables extérieures (il faut <code>global</code> ou <code>use</code>). En JavaScript, une
fonction <strong>voit</strong> les variables des blocs qui l&#39;entourent.</p>
</aside>
<h2 id="des-fonctions-passees-en-parametre-callbacks">Des fonctions passées en paramètre (callbacks)</h2>
<p>Puisqu&#39;une fonction est une valeur, on peut la donner à une autre fonction,
qui l&#39;appellera quand elle en aura besoin. On parle de <strong>callback</strong> (« fonction
de rappel »).</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// applyTwice reçoit une valeur et une FONCTION, et l&#x27;applique deux fois</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">applyTwice</span>(<span class="hljs-params">value, fn</span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-title function_">fn</span>(<span class="hljs-title function_">fn</span>(value));
}

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">applyTwice</span>(<span class="hljs-number">3</span>, <span class="hljs-function">(<span class="hljs-params">n</span>) =&gt;</span> n * <span class="hljs-number">2</span>));    <span class="hljs-comment">// 12  (3 → 6 → 12)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">applyTwice</span>(<span class="hljs-string">&quot;a&quot;</span>, <span class="hljs-function">(<span class="hljs-params">s</span>) =&gt;</span> s + <span class="hljs-string">&quot;!&quot;</span>)); <span class="hljs-comment">// a!!</span></code></pre>
<p>C&#39;est exactement ainsi que fonctionnent <code>setTimeout(fn, 1000)</code>, ou les
méthodes <code>map</code> et <code>filter</code> que vous verrez à la leçon suivante.</p>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Donnez des noms de fonctions qui commencent par un <strong>verbe</strong> : <code>formatDuration</code>,
<code>isLong</code>, <code>createTask</code>. Et une fonction = <strong>une</strong> responsabilité : si son
nom contient « et », c&#39;est souvent qu&#39;il faut la découper.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>function nom(a, b = 2) { return ...; }</code> : sans <code>return</code>, le résultat est <code>undefined</code>.</li>
<li>Fonction fléchée : <code>(n) =&gt; n * 2</code> ; avec <code>{ }</code>, le <code>return</code> est obligatoire.</li>
<li>Les variables <code>let</code>/<code>const</code> vivent dans leur bloc ; une fonction voit les variables qui l&#39;entourent.</li>
<li>Une fonction est une valeur : on peut la passer à une autre fonction (callback).</li>
</ul>
</aside>
`,exercise:{number:4,title:`La boîte à outils de TaskFlow`,type:`exercise`,hints:[`<p>Pour <code>formatDuration</code> : heures = <code>Math.floor(minutes / 60)</code>, minutes
restantes = <code>minutes % 60</code>. Pour deux chiffres :
<code>String(rest).padStart(2, &quot;0&quot;)</code> transforme <code>5</code> en <code>&quot;05&quot;</code>.</p>
`,`<p>Paramètre par défaut : <code>function createLabel(title, priority = 2)</code>.
Fonction fléchée courte : <code>const isLong = (minutes) =&gt; minutes &gt; 60;</code></p>
`,`<p>Pour <code>applyToAll</code> : créez <code>const result = [];</code>, parcourez <code>durations</code> avec
<code>for (const d of durations)</code>, ajoutez <code>fn(d)</code> avec <code>result.push(...)</code>, puis
<code>return result;</code>.</p>
`],storyHtml:`<p>TaskFlow grandit, et le même code est recopié partout : formater une durée,
créer un libellé, repérer les tâches longues… Il est temps de ranger tout
ça dans des <strong>fonctions réutilisables</strong>.</p>
`,instructionsHtml:`<p>Complétez les quatre fonctions :</p>
<ol>
<li><code>formatDuration(minutes)</code> renvoie la durée en heures et minutes :
<code>90</code> → <code>&quot;1 h 30&quot;</code>, <code>45</code> → <code>&quot;0 h 45&quot;</code>, <code>120</code> → <code>&quot;2 h 00&quot;</code> (minutes
toujours sur <strong>deux chiffres</strong>). Indice : <code>%</code> donne le reste, et
<code>Math.floor</code> arrondit vers le bas.</li>
<li><code>createLabel(title, priority)</code> renvoie <code>&quot;Titre [P2]&quot;</code>. Si la priorité
n&#39;est pas donnée, elle vaut <strong>2 par défaut</strong>.</li>
<li><code>isLong</code> est une <strong>fonction fléchée</strong> (déjà déclarée avec <code>const</code>) qui
renvoie <code>true</code> si la durée dépasse 60 minutes.</li>
<li><code>applyToAll(durations, fn)</code> renvoie un <strong>nouveau</strong> tableau où <code>fn</code> a
été appliquée à chaque durée. Exemple :
<code>applyToAll([30, 90], formatDuration)</code> → <code>[&quot;0 h 30&quot;, &quot;1 h 30&quot;]</code>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>Math.floor</code> et <code>%</code> découpent une durée en heures et minutes ;
<code>padStart(2, &quot;0&quot;)</code> complète à gauche avec des zéros.</li>
<li><code>priority = 2</code> : la valeur par défaut s&#39;applique quand l&#39;argument est absent.</li>
<li><code>isLong</code> montre qu&#39;une fonction peut être <strong>rangée dans une variable</strong>.</li>
<li><code>applyToAll</code> reçoit une <strong>fonction en paramètre</strong> (callback) : vous venez
de recoder vous-même la méthode <code>map</code>, que la leçon 5 vous présentera !</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — la boîte à outils.

// 1. 90 → "1 h 30", 45 → "0 h 45", 120 → "2 h 00"
function formatDuration(minutes) {
  const hours = minutes / 60;
  // À compléter…
}

// 2. "Titre [P2]" — priorité 2 par défaut
function createLabel(title, priority) {
  return \`\${title} [P\${priority}]\`;
}

// 3. true si la durée dépasse 60 minutes (fonction fléchée)
const isLong = (minutes) => {
  minutes > 60;
};

// 4. Nouveau tableau : fn appliquée à chaque durée
function applyToAll(durations, fn) {
  // À compléter…
}

console.log(formatDuration(90));
console.log(createLabel("Réviser JavaScript"));
console.log(isLong(75));
console.log(applyToAll([30, 90], formatDuration));
`,solution:`// TaskFlow — la boîte à outils (corrigé).

// 1. Math.floor garde la partie entière des heures, % donne les minutes restantes.
//    padStart(2, "0") écrit toujours les minutes sur deux chiffres.
function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return \`\${hours} h \${String(rest).padStart(2, "0")}\`;
}

// 2. Valeur par défaut : utilisée quand on n'envoie pas de priorité.
function createLabel(title, priority = 2) {
  return \`\${title} [P\${priority}]\`;
}

// 3. Forme courte : sans accolades, le résultat est renvoyé automatiquement.
//    (Avec accolades, il fallait écrire return !)
const isLong = (minutes) => minutes > 60;

// 4. fn est une fonction reçue en paramètre (un « callback ») :
//    on l'appelle sur chaque élément et on range les résultats.
function applyToAll(durations, fn) {
  const result = [];
  for (const d of durations) {
    result.push(fn(d));
  }
  return result;
}

console.log(formatDuration(90));
console.log(createLabel("Réviser JavaScript"));
console.log(isLong(75));
console.log(applyToAll([30, 90], formatDuration));
`,tests:`// Tests automatiques de l'exercice 4.

test("formatDuration : heures et minutes", () => {
  expect(formatDuration(90)).toBe("1 h 30");
  expect(formatDuration(45)).toBe("0 h 45");
});

test("formatDuration : minutes toujours sur deux chiffres", () => {
  expect(formatDuration(120)).toBe("2 h 00");
  expect(formatDuration(65)).toBe("1 h 05");
});

test("createLabel avec une priorité", () => {
  expect(createLabel("Coder", 1)).toBe("Coder [P1]");
});

test("createLabel : priorité 2 par défaut", () => {
  expect(createLabel("Lire")).toBe("Lire [P2]");
});

test("isLong renvoie un booléen", () => {
  expect(isLong(75)).toBe(true);
  expect(isLong(60)).toBe(false);
  expect(isLong(10)).toBe(false);
});

test("applyToAll applique la fonction à chaque élément", () => {
  expect(applyToAll([30, 90], formatDuration)).toEqual(["0 h 30", "1 h 30"]);
  expect(applyToAll([1, 2, 3], (n) => n * 10)).toEqual([10, 20, 30]);
});

test("applyToAll ne modifie pas le tableau d'origine", () => {
  const original = [5, 10];
  applyToAll(original, (n) => n + 1);
  expect(original).toEqual([5, 10]);
});
`,files:[],page:null},data:null}};export{e as default};