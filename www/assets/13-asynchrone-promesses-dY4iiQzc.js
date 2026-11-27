var e={summary:{number:13,title:`L'asynchrone : minuteurs et promesses`,chapter:`JavaScript asynchrone`,description:`Pourquoi JavaScript n'attend pas, la boucle d'événements, setTimeout, Promise, then/catch, Promise.all.`,concepts:[`js.async-model`,`js.event-loop`,`js.settimeout`,`js.promises`,`js.then-catch`,`js.promise-all`,`js.promise-race`],items:[],requires:[`12-closures-et-this`],estimatedMinutes:45,track:`programmation/javascript`,slug:`13-asynchrone-promesses`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Des rappels qui arrivent à l'heure`,exerciseType:`exercise`},html:`<h2 id="pourquoi-l-39-asynchrone">Pourquoi l&#39;asynchrone ?</h2>
<p>Charger des tâches depuis un serveur peut prendre une seconde. Si JavaScript
<strong>attendait</strong> sans rien faire, la page entière serait <strong>gelée</strong> : impossible
de cliquer, de défiler, de taper. JavaScript n&#39;a qu&#39;<strong>un seul fil
d&#39;exécution</strong> : il ne peut faire qu&#39;une chose à la fois.</p>
<p>La solution : les opérations longues sont <strong>asynchrones</strong>. On les lance, on
dit « préviens-moi quand c&#39;est fini », et le programme <strong>continue</strong>.</p>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>En PHP, <code>file_get_contents($url)</code> <strong>bloque</strong> jusqu&#39;à la réponse : ce n&#39;est
pas grave, chaque visiteur a son propre processus. Dans un navigateur, il n&#39;y
a qu&#39;un fil pour toute la page : bloquer, c&#39;est figer l&#39;interface.</p>
</aside>
<h2 id="settimeout-et-l-39-ordre-d-39-execution"><code>setTimeout</code> et l&#39;ordre d&#39;exécution</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;1. Avant&quot;</span>);
<span class="hljs-built_in">setTimeout</span>(<span class="hljs-function">() =&gt;</span> <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;3. Après 1 seconde&quot;</span>), <span class="hljs-number">1000</span>);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;2. Juste après&quot;</span>);
<span class="hljs-comment">// 1. Avant</span>
<span class="hljs-comment">// 2. Juste après</span>
<span class="hljs-comment">// 3. Après 1 seconde</span></code></pre>
<p>Même avec un délai de <strong>0</strong>, le callback passe <strong>après</strong> le code en cours :
JavaScript termine toujours ce qu&#39;il est en train de faire, puis regarde sa
<strong>file d&#39;attente</strong> de callbacks prêts. C&#39;est la <strong>boucle d&#39;événements</strong>
(<em>event loop</em>).</p>
<h2 id="les-promesses">Les promesses</h2>
<p>Une <strong>promesse</strong> (<code>Promise</code>) représente un résultat <strong>à venir</strong>. Elle est
d&#39;abord <strong>en attente</strong>, puis devient soit <strong>tenue</strong> (avec une valeur), soit
<strong>rompue</strong> (avec une erreur).</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Créer une promesse : on reçoit deux fonctions, resolve (réussite) et reject (échec)</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">wait</span>(<span class="hljs-params">ms</span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-keyword">new</span> <span class="hljs-title class_">Promise</span>(<span class="hljs-function">(<span class="hljs-params">resolve</span>) =&gt;</span> {
    <span class="hljs-built_in">setTimeout</span>(<span class="hljs-function">() =&gt;</span> <span class="hljs-title function_">resolve</span>(<span class="hljs-string">\`attendu <span class="hljs-subst">\${ms}</span> ms\`</span>), ms);
  });
}

<span class="hljs-comment">// Utiliser une promesse : then (réussite), catch (échec), finally (toujours)</span>
<span class="hljs-title function_">wait</span>(<span class="hljs-number">500</span>)
  .<span class="hljs-title function_">then</span>(<span class="hljs-function">(<span class="hljs-params">message</span>) =&gt;</span> <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(message))     <span class="hljs-comment">// « attendu 500 ms »</span>
  .<span class="hljs-title function_">catch</span>(<span class="hljs-function">(<span class="hljs-params">error</span>) =&gt;</span> <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Erreur :&quot;</span>, error.<span class="hljs-property">message</span>))
  .<span class="hljs-title function_">finally</span>(<span class="hljs-function">() =&gt;</span> <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Terminé&quot;</span>));</code></pre>
<p>Chaque <code>then</code> renvoie une <strong>nouvelle promesse</strong> : on peut <strong>enchaîner</strong> des
étapes, et un seul <code>catch</code> à la fin attrape une erreur survenue n&#39;importe où.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-title function_">wait</span>(<span class="hljs-number">100</span>)
  .<span class="hljs-title function_">then</span>(<span class="hljs-function">() =&gt;</span> <span class="hljs-number">21</span>)                <span class="hljs-comment">// la valeur renvoyée passe au then suivant</span>
  .<span class="hljs-title function_">then</span>(<span class="hljs-function">(<span class="hljs-params">n</span>) =&gt;</span> n * <span class="hljs-number">2</span>)
  .<span class="hljs-title function_">then</span>(<span class="hljs-function">(<span class="hljs-params">n</span>) =&gt;</span> <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(n));  <span class="hljs-comment">// 42</span></code></pre>
<h2 id="plusieurs-promesses-a-la-fois">Plusieurs promesses à la fois</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Promise.all : attend que TOUTES soient tenues (en parallèle), dans l&#x27;ordre donné.</span>
<span class="hljs-comment">// Si UNE échoue, le tout échoue.</span>
<span class="hljs-title class_">Promise</span>.<span class="hljs-title function_">all</span>([<span class="hljs-title function_">wait</span>(<span class="hljs-number">300</span>), <span class="hljs-title function_">wait</span>(<span class="hljs-number">100</span>)]).<span class="hljs-title function_">then</span>(<span class="hljs-function">(<span class="hljs-params">results</span>) =&gt;</span> <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(results));
<span class="hljs-comment">// [ &quot;attendu 300 ms&quot;, &quot;attendu 100 ms&quot; ]  (au bout de 300 ms, pas 400)</span>

<span class="hljs-comment">// Promise.race : la PREMIÈRE qui se termine gagne (utile pour un délai maximal).</span>
<span class="hljs-title class_">Promise</span>.<span class="hljs-title function_">race</span>([<span class="hljs-title function_">wait</span>(<span class="hljs-number">300</span>), <span class="hljs-title function_">wait</span>(<span class="hljs-number">100</span>)]).<span class="hljs-title function_">then</span>(<span class="hljs-function">(<span class="hljs-params">first</span>) =&gt;</span> <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(first));
<span class="hljs-comment">// &quot;attendu 100 ms&quot;</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Oublier de renvoyer une promesse.</strong> Une fonction qui lance une opération
asynchrone sans <strong>renvoyer</strong> sa promesse empêche l&#39;appelant de savoir quand
elle est finie. Et une promesse rompue sans <code>catch</code> produit l&#39;erreur
« Promesse rejetée non gérée ».</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>On écrit rarement <code>new Promise</code> à la main : la plupart des fonctions
asynchrones (comme <code>fetch</code>) <strong>renvoient déjà</strong> une promesse. Et la leçon
suivante présente <code>async</code>/<code>await</code>, une syntaxe bien plus lisible que les
chaînes de <code>then</code>.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>JavaScript n&#39;a qu&#39;un fil : les opérations longues sont asynchrones pour ne pas figer la page.</li>
<li><code>setTimeout(fn, ms)</code> : <code>fn</code> passe après le code en cours, même avec 0 ms.</li>
<li><code>new Promise((resolve, reject) =&gt; …)</code> ; puis <code>.then</code>, <code>.catch</code>, <code>.finally</code>.</li>
<li><code>Promise.all</code> attend tout (en parallèle), <code>Promise.race</code> garde la première terminée.</li>
</ul>
</aside>
`,exercise:{number:13,title:`Des rappels qui arrivent à l'heure`,type:`exercise`,hints:[`<p><code>wait</code> : <code>return new Promise((resolve) =&gt; setTimeout(resolve, ms));</code>.
<code>remind</code> : <code>return wait(ms).then(() =&gt; &quot;⏰ &quot; + message);</code>.</p>
`,`<p><code>withTimeout</code> : faites la course entre la promesse et une promesse qui
échoue au bout de <code>ms</code> :
<code>Promise.race([promise, new Promise((_, reject) =&gt; setTimeout(() =&gt; reject(new Error(&quot;Délai dépassé&quot;)), ms))])</code>.</p>
`,`<p><code>loadAll</code> : <code>Promise.all(loaders.map((load) =&gt; load()))</code>. <code>countdown</code> :
commencez avec <code>let chain = Promise.resolve([]);</code> puis, pour i de n à 1,
<code>chain = chain.then((list) =&gt; wait(10).then(() =&gt; [...list, i]));</code>.</p>
`],storyHtml:`<p>TaskFlow va envoyer des <strong>rappels</strong> (« Ta pause est finie ! ») et charger
plusieurs listes en même temps. Il faut des outils asynchrones fiables, y
compris pour abandonner une opération trop lente.</p>
`,instructionsHtml:`<ol>
<li><code>wait(ms)</code> renvoie une promesse <strong>tenue</strong> après <code>ms</code> millisecondes (sa
valeur n&#39;a pas d&#39;importance).</li>
<li><code>remind(message, ms)</code> renvoie une promesse tenue après <code>ms</code>
millisecondes avec la valeur <code>&quot;⏰ &quot; + message</code>.</li>
<li><code>withTimeout(promise, ms)</code> renvoie une promesse qui donne le résultat de
<code>promise</code>, <strong>sauf</strong> si elle met plus de <code>ms</code> millisecondes : dans ce cas,
elle est <strong>rompue</strong> avec une <code>Error(&quot;Délai dépassé&quot;)</code>.</li>
<li><code>loadAll(loaders)</code> reçoit un tableau de <strong>fonctions</strong> qui renvoient
chacune une promesse ; elle les lance <strong>toutes en même temps</strong> et renvoie
une promesse tenue avec le tableau des résultats, dans l&#39;ordre.</li>
<li><code>countdown(n)</code> renvoie une promesse tenue avec le tableau
<code>[n, n-1, …, 1]</code>, en ajoutant un nombre toutes les 10 ms (avec <code>then</code>).</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>then</code> renvoie une nouvelle promesse : on construit une <strong>chaîne</strong>
d&#39;étapes qui s&#39;exécutent l&#39;une après l&#39;autre (countdown).</li>
<li><code>Promise.race</code> sert à mettre un <strong>délai maximal</strong> sur n&#39;importe quelle
opération ; <code>Promise.all</code> lance tout en parallèle.</li>
<li><code>loaders.map((load) =&gt; load())</code> <strong>appelle</strong> chaque fonction : c&#39;est à ce
moment que les opérations démarrent, toutes ensemble.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:4e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — des rappels qui arrivent à l'heure.

// 1. Promesse tenue après ms millisecondes
function wait(ms) {
  setTimeout(() => {}, ms);
}

// 2. "⏰ message" après ms millisecondes
function remind(message, ms) {
  wait(ms);
  return "⏰ " + message;
}

// 3. Le résultat de promise, ou Error("Délai dépassé") après ms
function withTimeout(promise, ms) {
  return promise;
}

// 4. Lance tous les chargements en même temps
function loadAll(loaders) {
  // À compléter…
}

// 5. [n, n-1, …, 1], un nombre toutes les 10 ms
function countdown(n) {
  // À compléter…
}

remind("Pause terminée !", 100).then((m) => console.log(m));
`,solution:`// TaskFlow — des rappels qui arrivent à l'heure (corrigé).

// 1. On « emballe » setTimeout dans une promesse : resolve est appelé à la fin.
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 2. then transforme la valeur une fois l'attente terminée.
function remind(message, ms) {
  return wait(ms).then(() => "⏰ " + message);
}

// 3. Course entre la vraie promesse et un « chronomètre » qui échoue.
function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error("Délai dépassé")), ms);
  });
  return Promise.race([promise, timeout]);
}

// 4. map APPELLE chaque fonction : tout démarre en même temps.
function loadAll(loaders) {
  return Promise.all(loaders.map((load) => load()));
}

// 5. Une chaîne de then : chaque étape attend 10 ms puis ajoute un nombre.
function countdown(n) {
  let chain = Promise.resolve([]);
  for (let i = n; i >= 1; i--) {
    chain = chain.then((list) => wait(10).then(() => [...list, i]));
  }
  return chain;
}

remind("Pause terminée !", 100).then((m) => console.log(m));
`,tests:`// Tests automatiques de l'exercice 13 (les tests asynchrones utilisent async/await,
// que vous découvrirez à la leçon suivante : « await » attend une promesse).

test("wait renvoie une promesse qui attend", async () => {
  const p = wait(20);
  expect(p instanceof Promise).toBe(true);
  const start = Date.now();
  await p;
  expect(Date.now() - start).toBeGreaterThan(15);
});

test("remind donne le message après le délai", async () => {
  const p = remind("Pause", 10);
  expect(p instanceof Promise).toBe(true);
  expect(await p).toBe("⏰ Pause");
});

test("withTimeout laisse passer une promesse rapide", async () => {
  expect(await withTimeout(remind("ok", 10), 200)).toBe("⏰ ok");
});

test("withTimeout rejette une promesse trop lente", async () => {
  let message = "";
  try {
    await withTimeout(remind("lent", 300), 30);
  } catch (e) {
    message = e.message;
  }
  expect(message).toBe("Délai dépassé");
});

test("loadAll renvoie les résultats dans l'ordre", async () => {
  const results = await loadAll([() => remind("A", 60), () => remind("B", 10)]);
  expect(results).toEqual(["⏰ A", "⏰ B"]);
});

test("loadAll lance tout en parallèle", async () => {
  const start = Date.now();
  await loadAll([() => wait(80), () => wait(80), () => wait(80)]);
  expect(Date.now() - start).toBeLessThan(200);
});

test("countdown compte à rebours", async () => {
  expect(await countdown(3)).toEqual([3, 2, 1]);
});
`,files:[],page:null},data:null}};export{e as default};