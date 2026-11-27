var e={summary:{number:2,title:`Opérateurs et conditions`,chapter:`Les bases de JavaScript`,description:`Calculer, comparer avec ===, combiner avec && et ||, et décider avec if, le ternaire et switch.`,concepts:[`js.operators`,`js.strict-equality`,`js.truthy-falsy`,`js.if-else`,`js.ternary`,`js.switch`,`js.nullish`],items:[],requires:[`01-variables-et-types`],estimatedMinutes:30,track:`programmation/javascript`,slug:`02-operateurs-et-conditions`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Priorités et urgences`,exerciseType:`exercise`},html:`<h2 id="pourquoi-c-39-est-important">Pourquoi c&#39;est important</h2>
<p>Un programme passe son temps à <strong>décider</strong> : la tâche est-elle en retard ?
L&#39;utilisateur est-il connecté ? Pour décider, il faut <strong>comparer</strong> des
valeurs. Et c&#39;est justement là que JavaScript réserve des surprises, même à
ceux qui connaissent PHP.</p>
<h2 id="calculer">Calculer</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">7</span> + <span class="hljs-number">2</span>);    <span class="hljs-comment">// 9   addition</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">7</span> - <span class="hljs-number">2</span>);    <span class="hljs-comment">// 5   soustraction</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">7</span> * <span class="hljs-number">2</span>);    <span class="hljs-comment">// 14  multiplication</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">7</span> / <span class="hljs-number">2</span>);    <span class="hljs-comment">// 3.5 division (toujours décimale si besoin)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">7</span> % <span class="hljs-number">2</span>);    <span class="hljs-comment">// 1   reste de la division (modulo)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">2</span> ** <span class="hljs-number">3</span>);   <span class="hljs-comment">// 8   puissance</span>

<span class="hljs-keyword">let</span> points = <span class="hljs-number">10</span>;
points += <span class="hljs-number">5</span>;           <span class="hljs-comment">// raccourci de points = points + 5  → 15</span>
points++;              <span class="hljs-comment">// ajoute 1                         → 16</span></code></pre>
<p>Comme en PHP, sauf le <code>+</code> qui colle les textes (voir leçon 1).</p>
<h2 id="comparer-toujours">Comparer : toujours <code>===</code></h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">5</span> &gt; <span class="hljs-number">3</span>);     <span class="hljs-comment">// true</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">5</span> &lt;= <span class="hljs-number">3</span>);    <span class="hljs-comment">// false</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">5</span> === <span class="hljs-number">5</span>);   <span class="hljs-comment">// true   égalité STRICTE (valeur ET type)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">5</span> !== <span class="hljs-number">3</span>);   <span class="hljs-comment">// true   différence stricte</span></code></pre>
<p>Il existe aussi <code>==</code> (égalité « souple »), qui <strong>convertit</strong> les valeurs avant
de comparer. Résultat : des comparaisons absurdes deviennent vraies.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">1</span> == <span class="hljs-string">&quot;1&quot;</span>);     <span class="hljs-comment">// true  😬 le texte &quot;1&quot; est converti en nombre</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">0</span> == <span class="hljs-string">&quot;&quot;</span>);      <span class="hljs-comment">// true  😬</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">1</span> === <span class="hljs-string">&quot;1&quot;</span>);    <span class="hljs-comment">// false ✅ un nombre n&#x27;est pas un texte</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>C&#39;est exactement comme en PHP : <code>==</code> compare de façon souple et <code>===</code>
compare aussi le type. La règle est la même dans les deux langages :
<strong>utilisez toujours <code>===</code> et <code>!==</code></strong>.</p>
</aside>
<h2 id="combiner-des-conditions-amp-amp">Combiner des conditions : <code>&amp;&amp;</code>, <code>||</code>, <code>!</code></h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> priority = <span class="hljs-number">1</span>;
<span class="hljs-keyword">const</span> isDone = <span class="hljs-literal">false</span>;

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(priority === <span class="hljs-number">1</span> &amp;&amp; !isDone);   <span class="hljs-comment">// true : « ET » — les deux doivent être vrais</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(priority === <span class="hljs-number">3</span> || isDone);    <span class="hljs-comment">// false : « OU » — au moins un doit être vrai</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(!isDone);                     <span class="hljs-comment">// true : « NON » — inverse</span></code></pre>
<p>PHP accepte aussi <code>and</code> et <code>or</code> ; JavaScript, <strong>uniquement</strong> <code>&amp;&amp;</code> et <code>||</code>.</p>
<h2 id="vrai-ou-faux-les-valeurs-truthy-et-falsy">Vrai ou faux ? Les valeurs « truthy » et « falsy »</h2>
<p>Dans un <code>if</code>, JavaScript accepte <strong>n&#39;importe quelle valeur</strong> et la convertit
en vrai ou faux. Seules <strong>six valeurs</strong> sont considérées comme fausses
(<em>falsy</em>) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-literal">false</span>, <span class="hljs-number">0</span>, <span class="hljs-string">&quot;&quot;</span>, <span class="hljs-literal">null</span>, <span class="hljs-literal">undefined</span>, <span class="hljs-title class_">NaN</span>   <span class="hljs-comment">// falsy : tout le reste est « truthy »</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Deux différences avec PHP qui piègent tout le monde :</strong></p>
<table>
<thead>
<tr>
<th>Valeur</th>
<th>PHP</th>
<th>JavaScript</th>
</tr>
</thead>
<tbody><tr>
<td><code>&quot;0&quot;</code> (le texte zéro)</td>
<td>faux</td>
<td><strong>vrai</strong> (c&#39;est un texte non vide)</td>
</tr>
<tr>
<td><code>[]</code> (tableau vide)</td>
<td>faux</td>
<td><strong>vrai</strong> (c&#39;est un objet)</td>
</tr>
</tbody></table>
<p>Pour tester qu&#39;un tableau est vide en JavaScript : <code>liste.length === 0</code>.</p>
</aside>
<h2 id="decider-if-else-if-else">Décider : <code>if</code>, <code>else if</code>, <code>else</code></h2>
<p>La syntaxe est celle de PHP, à un détail près : on écrit <code>else if</code> en deux
mots (pas de <code>elseif</code>).</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> minutes = <span class="hljs-number">45</span>;

<span class="hljs-keyword">if</span> (minutes &lt; <span class="hljs-number">15</span>) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Tâche rapide&quot;</span>);
} <span class="hljs-keyword">else</span> <span class="hljs-keyword">if</span> (minutes &lt; <span class="hljs-number">60</span>) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Tâche moyenne&quot;</span>);   <span class="hljs-comment">// ← affiché</span>
} <span class="hljs-keyword">else</span> {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Grosse tâche&quot;</span>);
}</code></pre>
<h2 id="le-ternaire-un-if-en-une-ligne">Le ternaire : un <code>if</code> en une ligne</h2>
<p><code>condition ? valeurSiVrai : valeurSiFaux</code> — pratique pour choisir une valeur.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> isDone = <span class="hljs-literal">true</span>;
<span class="hljs-keyword">const</span> icon = isDone ? <span class="hljs-string">&quot;✅&quot;</span> : <span class="hljs-string">&quot;⬜&quot;</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(icon);   <span class="hljs-comment">// ✅</span></code></pre>
<h2 id="switch-comparer-une-valeur-a-plusieurs-cas"><code>switch</code> : comparer une valeur à plusieurs cas</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">dayName</span>(<span class="hljs-params">day</span>) {
  <span class="hljs-keyword">switch</span> (day) {
    <span class="hljs-keyword">case</span> <span class="hljs-number">1</span>:
      <span class="hljs-keyword">return</span> <span class="hljs-string">&quot;lundi&quot;</span>;
    <span class="hljs-keyword">case</span> <span class="hljs-number">2</span>:
      <span class="hljs-keyword">return</span> <span class="hljs-string">&quot;mardi&quot;</span>;
    <span class="hljs-attr">default</span>:            <span class="hljs-comment">// aucun cas ne correspond</span>
      <span class="hljs-keyword">return</span> <span class="hljs-string">&quot;autre jour&quot;</span>;
  }
}</code></pre>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p><code>switch</code> compare avec <code>===</code> en JavaScript (en PHP, avec <code>==</code>). Si on n&#39;utilise
pas <code>return</code>, il faut terminer chaque cas par <code>break;</code>, sinon l&#39;exécution
« tombe » dans le cas suivant.</p>
</aside>
<h2 id="une-valeur-par-defaut-et">Une valeur par défaut : <code>||</code> et <code>??</code></h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> title = <span class="hljs-string">&quot;&quot;</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(title || <span class="hljs-string">&quot;(sans titre)&quot;</span>);   <span class="hljs-comment">// &quot;(sans titre)&quot; : &quot;&quot; est falsy</span>

<span class="hljs-keyword">const</span> delay = <span class="hljs-number">0</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(delay || <span class="hljs-number">10</span>);   <span class="hljs-comment">// 10  😬 0 est falsy, il a été remplacé !</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(delay ?? <span class="hljs-number">10</span>);   <span class="hljs-comment">// 0   ✅ ?? ne remplace que null et undefined</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p><code>??</code> existe aussi en PHP, avec le même sens : « si c&#39;est <code>null</code> (ou
indéfini), prends la valeur de droite ».</p>
</aside>
<h2 id="pieges-courants">Pièges courants</h2>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong><code>=</code> au lieu de <code>===</code>.</strong> <code>if (priority = 1)</code> n&#39;est pas une comparaison :
c&#39;est une affectation, qui met 1 dans <code>priority</code> et vaut… toujours vrai.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Préférez <code>??</code> à <code>||</code> pour une valeur par défaut quand <code>0</code> ou <code>&quot;&quot;</code> sont des
valeurs valables.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Comparez toujours avec <code>===</code> et <code>!==</code>, jamais <code>==</code>.</li>
<li><code>&amp;&amp;</code> (et), <code>||</code> (ou), <code>!</code> (non) combinent des conditions.</li>
<li>Falsy : <code>false</code>, <code>0</code>, <code>&quot;&quot;</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Attention, <code>&quot;0&quot;</code> et <code>[]</code> sont vrais en JS.</li>
<li><code>if / else if / else</code>, ternaire <code>a ? b : c</code>, <code>switch</code> (qui compare avec <code>===</code>).</li>
<li><code>??</code> donne une valeur par défaut seulement pour <code>null</code> et <code>undefined</code>.</li>
</ul>
</aside>
`,exercise:{number:2,title:`Priorités et urgences`,type:`exercise`,hints:[`<p><code>&quot;1&quot; == 1</code> est vrai à cause de la conversion. Utilisez <code>===</code>, et pensez au
cas <code>3</code> et au cas « sinon » (<code>else</code> ou <code>default</code>).</p>
`,`<p>« urgente » = priorité 1 <strong>ET</strong> pas terminée : c&#39;est <code>&amp;&amp;</code>, et « pas
terminée » s&#39;écrit <code>!isDone</code>.</p>
`,`<p><code>&quot;&quot;</code> et <code>undefined</code> sont tous les deux <em>falsy</em> : <code>title || &quot;(sans titre)&quot;</code>
règle les deux cas d&#39;un coup.</p>
`],storyHtml:`<p>TaskFlow grandit : chaque tâche a maintenant une <strong>priorité</strong> (1 = haute,
2 = moyenne, 3 = basse). L&#39;écran principal doit afficher un libellé
lisible, signaler les tâches <strong>urgentes</strong>, et ne jamais afficher un titre
vide.</p>
<p>Un collègue a commencé les trois fonctions… avec quelques erreurs classiques.</p>
`,instructionsHtml:`<p>Complétez et corrigez les trois fonctions :</p>
<ol>
<li><code>priorityLabel(priority)</code> renvoie <code>&quot;haute&quot;</code> pour <code>1</code>, <code>&quot;moyenne&quot;</code> pour
<code>2</code>, <code>&quot;basse&quot;</code> pour <code>3</code>, et <code>&quot;inconnue&quot;</code> pour toute autre valeur — y
compris le <strong>texte</strong> <code>&quot;1&quot;</code> (une priorité doit être un nombre).</li>
<li><code>isUrgent(priority, isDone)</code> renvoie <code>true</code> seulement si la priorité vaut
<code>1</code> <strong>et</strong> que la tâche n&#39;est <strong>pas</strong> terminée.</li>
<li><code>displayTitle(title)</code> renvoie le titre, ou <code>&quot;(sans titre)&quot;</code> si le titre
est vide (<code>&quot;&quot;</code>) ou absent (<code>undefined</code>).</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Avec <code>==</code>, <code>priorityLabel(&quot;1&quot;)</code> renvoyait <code>&quot;haute&quot;</code> : la donnée était
invalide mais acceptée en silence. <code>===</code> refuse la conversion.</li>
<li>Sans <code>else</code> final, la fonction ne renvoyait rien pour <code>4</code> : le résultat
était <code>undefined</code>. Une fonction doit renvoyer une valeur <strong>dans tous les cas</strong>.</li>
<li><code>isUrgent</code> utilisait <code>||</code> (OU) au lieu de <code>&amp;&amp;</code> (ET) : toute tâche non
terminée devenait urgente.</li>
<li><code>title || &quot;(sans titre)&quot;</code> : si <code>title</code> est <em>falsy</em> (<code>&quot;&quot;</code>, <code>undefined</code>),
on prend la valeur de droite. Ici, <code>??</code> ne suffirait pas : il laisserait
passer <code>&quot;&quot;</code>.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — priorités et urgences.

// 1. 1 → "haute", 2 → "moyenne", 3 → "basse", sinon "inconnue"
function priorityLabel(priority) {
  if (priority == 1) {
    return "haute";
  } else if (priority == 2) {
    return "moyenne";
  }
  // À compléter…
}

// 2. Urgente = priorité 1 ET pas encore terminée
function isUrgent(priority, isDone) {
  return priority === 1 || !isDone;
}

// 3. Le titre, ou "(sans titre)" s'il est vide ou absent
function displayTitle(title) {
  return title;
}

console.log(priorityLabel(1), priorityLabel(3), priorityLabel("1"));
console.log(isUrgent(1, false), isUrgent(2, false));
console.log(displayTitle("Acheter du café"), displayTitle(""));
`,solution:`// TaskFlow — priorités et urgences (corrigé).

// 1. === compare aussi le type : le texte "1" n'est pas le nombre 1.
//    Le else final garantit qu'on renvoie TOUJOURS une valeur.
function priorityLabel(priority) {
  if (priority === 1) {
    return "haute";
  } else if (priority === 2) {
    return "moyenne";
  } else if (priority === 3) {
    return "basse";
  } else {
    return "inconnue";
  }
}

// 2. Les DEUX conditions doivent être vraies : && (et non ||).
function isUrgent(priority, isDone) {
  return priority === 1 && !isDone;
}

// 3. "" et undefined sont falsy : || les remplace par la valeur par défaut.
function displayTitle(title) {
  return title || "(sans titre)";
}

console.log(priorityLabel(1), priorityLabel(3), priorityLabel("1"));
console.log(isUrgent(1, false), isUrgent(2, false));
console.log(displayTitle("Acheter du café"), displayTitle(""));
`,tests:`// Tests automatiques de l'exercice 2.

test("priorityLabel : 1, 2 et 3", () => {
  expect(priorityLabel(1)).toBe("haute");
  expect(priorityLabel(2)).toBe("moyenne");
  expect(priorityLabel(3)).toBe("basse");
});

test('priorityLabel : toute autre valeur donne "inconnue"', () => {
  expect(priorityLabel(4)).toBe("inconnue");
  expect(priorityLabel(0)).toBe("inconnue");
});

test('priorityLabel : le texte "1" n\\'est pas une priorité valide', () => {
  expect(priorityLabel("1")).toBe("inconnue");
});

test("isUrgent : priorité 1 et pas terminée", () => {
  expect(isUrgent(1, false)).toBe(true);
});

test("isUrgent : une tâche terminée n'est jamais urgente", () => {
  expect(isUrgent(1, true)).toBe(false);
});

test("isUrgent : une priorité 2 ou 3 n'est pas urgente", () => {
  expect(isUrgent(2, false)).toBe(false);
  expect(isUrgent(3, false)).toBe(false);
});

test("displayTitle : garde un titre normal", () => {
  expect(displayTitle("Acheter du café")).toBe("Acheter du café");
});

test("displayTitle : remplace un titre vide ou absent", () => {
  expect(displayTitle("")).toBe("(sans titre)");
  expect(displayTitle(undefined)).toBe("(sans titre)");
});
`,files:[],page:null},data:null}};export{e as default};