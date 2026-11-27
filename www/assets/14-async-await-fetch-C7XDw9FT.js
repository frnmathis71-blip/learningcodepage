var e={summary:{number:14,title:`async / await et fetch`,chapter:`JavaScript asynchrone`,description:`Écrire du code asynchrone qui se lit comme du code normal, et dialoguer avec une API.`,concepts:[`js.async-functions`,`js.await`,`js.async-errors`,`js.fetch`,`js.http-status`,`js.parallel-await`,`js.dependency-injection`],items:[],requires:[`13-asynchrone-promesses`],estimatedMinutes:45,track:`programmation/javascript`,slug:`14-async-await-fetch`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow se connecte à son API`,exerciseType:`exercise`},html:`<h2 id="pourquoi-async-await">Pourquoi <code>async</code> / <code>await</code> ?</h2>
<p>Les chaînes de <code>.then()</code> fonctionnent, mais deviennent vite difficiles à
lire dès qu&#39;il y a des conditions ou des boucles. <code>async</code>/<code>await</code> permet
d&#39;écrire du code asynchrone <strong>comme du code normal</strong>, de haut en bas.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Avec then</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">loadTitle</span>(<span class="hljs-params"></span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-title function_">wait</span>(<span class="hljs-number">100</span>).<span class="hljs-title function_">then</span>(<span class="hljs-function">() =&gt;</span> <span class="hljs-string">&quot;Lire&quot;</span>).<span class="hljs-title function_">then</span>(<span class="hljs-function">(<span class="hljs-params">t</span>) =&gt;</span> t.<span class="hljs-title function_">toUpperCase</span>());
}

<span class="hljs-comment">// Avec async / await : même chose, lisible comme du code synchrone</span>
<span class="hljs-keyword">async</span> <span class="hljs-keyword">function</span> <span class="hljs-title function_">loadTitle2</span>(<span class="hljs-params"></span>) {
  <span class="hljs-keyword">await</span> <span class="hljs-title function_">wait</span>(<span class="hljs-number">100</span>);           <span class="hljs-comment">// « attends que cette promesse soit tenue »</span>
  <span class="hljs-keyword">const</span> t = <span class="hljs-string">&quot;Lire&quot;</span>;
  <span class="hljs-keyword">return</span> t.<span class="hljs-title function_">toUpperCase</span>();
}</code></pre>
<p>Deux règles :</p>
<ol>
<li><code>await</code> ne s&#39;utilise <strong>que dans une fonction <code>async</code></strong> ;</li>
<li>une fonction <code>async</code> renvoie <strong>toujours une promesse</strong> (même si on écrit
<code>return &quot;LIRE&quot;</code>, l&#39;appelant reçoit une promesse de <code>&quot;LIRE&quot;</code>).</li>
</ol>
<h2 id="les-erreurs-try-catch-comme-d-39-habitude">Les erreurs : <code>try</code> / <code>catch</code>, comme d&#39;habitude</h2>
<p>Une promesse rompue, attendue avec <code>await</code>, <strong>lève une erreur</strong> : on la
traite avec le <code>try/catch</code> de la leçon 9.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">async</span> <span class="hljs-keyword">function</span> <span class="hljs-title function_">safeLoad</span>(<span class="hljs-params"></span>) {
  <span class="hljs-keyword">try</span> {
    <span class="hljs-keyword">const</span> result = <span class="hljs-keyword">await</span> <span class="hljs-title function_">withTimeout</span>(<span class="hljs-title function_">slowOperation</span>(), <span class="hljs-number">1000</span>);
    <span class="hljs-keyword">return</span> result;
  } <span class="hljs-keyword">catch</span> (error) {
    <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Échec :&quot;</span>, error.<span class="hljs-property">message</span>);
    <span class="hljs-keyword">return</span> <span class="hljs-literal">null</span>;
  }
}</code></pre>
<h2 id="fetch-interroger-une-api"><code>fetch</code> : interroger une API</h2>
<p><code>fetch(url)</code> envoie une requête HTTP et renvoie une <strong>promesse de réponse</strong>.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">async</span> <span class="hljs-keyword">function</span> <span class="hljs-title function_">loadTasks</span>(<span class="hljs-params"></span>) {
  <span class="hljs-keyword">const</span> response = <span class="hljs-keyword">await</span> <span class="hljs-title function_">fetch</span>(<span class="hljs-string">&quot;/api/tasks&quot;</span>);   <span class="hljs-comment">// 1. la réponse (en-têtes, statut)</span>
  <span class="hljs-keyword">if</span> (!response.<span class="hljs-property">ok</span>) {                            <span class="hljs-comment">// 2. le statut HTTP est-il 2xx ?</span>
    <span class="hljs-keyword">throw</span> <span class="hljs-keyword">new</span> <span class="hljs-title class_">Error</span>(<span class="hljs-string">\`Erreur HTTP <span class="hljs-subst">\${response.status}</span>\`</span>);
  }
  <span class="hljs-keyword">return</span> <span class="hljs-keyword">await</span> response.<span class="hljs-title function_">json</span>();                  <span class="hljs-comment">// 3. le corps, lu comme du JSON</span>
}</code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>fetch</code> ne lève <strong>pas</strong> d&#39;erreur pour une réponse 404 ou 500 : la
requête a « réussi » techniquement. Il faut <strong>vérifier <code>response.ok</code></strong>
soi-même. <code>fetch</code> ne lève une erreur que si le réseau est coupé.</p>
</aside>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Côté serveur, c&#39;est votre API PHP qui répondra : <code>http_response_code(404)</code>
donne <code>response.status === 404</code>, et <code>echo json_encode($tasks)</code> donne ce que
lit <code>response.json()</code>.</p>
</aside>
<h2 id="sequentiel-ou-parallele">Séquentiel ou parallèle ?</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Séquentiel : 2 secondes au total si chaque appel dure 1 seconde</span>
<span class="hljs-keyword">const</span> tasks = <span class="hljs-keyword">await</span> <span class="hljs-title function_">loadTasks</span>();
<span class="hljs-keyword">const</span> user = <span class="hljs-keyword">await</span> <span class="hljs-title function_">loadUser</span>();

<span class="hljs-comment">// Parallèle : 1 seconde au total (les deux requêtes partent ensemble)</span>
<span class="hljs-keyword">const</span> [tasks2, user2] = <span class="hljs-keyword">await</span> <span class="hljs-title class_">Promise</span>.<span class="hljs-title function_">all</span>([<span class="hljs-title function_">loadTasks</span>(), <span class="hljs-title function_">loadUser</span>()]);</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Utilisez le parallèle (<code>Promise.all</code>) quand les requêtes sont
<strong>indépendantes</strong>, et le séquentiel quand l&#39;une a besoin du résultat de
l&#39;autre.</p>
</aside>
<h2 id="rendre-le-code-testable-passer-fetch-en-parametre">Rendre le code testable : passer <code>fetch</code> en paramètre</h2>
<p>Dans les exercices (et dans les vrais projets !), on ne veut pas appeler un
vrai serveur à chaque test. On passe donc la fonction de requête <strong>en
paramètre</strong> : en production on donne <code>fetch</code>, dans les tests une <strong>fausse</strong>
fonction qui répond instantanément.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">async</span> <span class="hljs-keyword">function</span> <span class="hljs-title function_">loadTasks</span>(<span class="hljs-params">fetchFn</span>) {
  <span class="hljs-keyword">const</span> response = <span class="hljs-keyword">await</span> <span class="hljs-title function_">fetchFn</span>(<span class="hljs-string">&quot;/api/tasks&quot;</span>);
  <span class="hljs-comment">// …</span>
}
<span class="hljs-title function_">loadTasks</span>(fetch);          <span class="hljs-comment">// en vrai</span>
<span class="hljs-title function_">loadTasks</span>(fakeFetch);      <span class="hljs-comment">// dans un test</span></code></pre>
<p>On appelle cela l&#39;<strong>injection de dépendance</strong>.</p>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>async function</code> renvoie toujours une promesse ; <code>await</code> attend une promesse (seulement dans <code>async</code>).</li>
<li>Une promesse rompue + <code>await</code> = une erreur, traitée avec <code>try/catch</code>.</li>
<li><code>fetch</code> : vérifier <code>response.ok</code> (404 et 500 ne lèvent pas d&#39;erreur), puis <code>await response.json()</code>.</li>
<li>Requêtes indépendantes → <code>await Promise.all([...])</code>.</li>
<li>Passer <code>fetch</code> en paramètre rend le code testable.</li>
</ul>
</aside>
`,exercise:{number:14,title:`TaskFlow se connecte à son API`,type:`exercise`,hints:[`<p><code>loadTasks</code> : <code>const response = await fetchFn(&quot;/api/tasks&quot;);</code>, puis
<code>if (!response.ok) throw new Error(&quot;Erreur HTTP &quot; + response.status);</code>
et <code>return response.json();</code>.</p>
`,`<p><code>loadDashboard</code> : <code>const [tasks, user] = await Promise.all([loadTasks(fetchFn), loadUser(fetchFn)]);</code>
en écrivant une petite fonction <code>loadUser</code> sur le modèle de <code>loadTasks</code>.</p>
`,`<p><code>loadWithRetry</code> : une boucle <code>for</code> de 1 à <code>attempts</code> ; dans un <code>try</code>,
<code>return await loadTasks(fetchFn);</code> ; dans le <code>catch</code>, mémorisez l&#39;erreur.
Après la boucle : <code>throw lastError;</code>.</p>
`],storyHtml:`<p>TaskFlow ne garde plus ses tâches en mémoire : elles viennent maintenant
d&#39;une <strong>API</strong> (comme celle que vous écrirez en PHP). Le serveur est parfois
lent, parfois en panne. Votre code doit le supporter.</p>
<p>Les fonctions reçoivent <code>fetchFn</code> en paramètre (injection de dépendance) :
en bas du fichier, <code>fakeFetch</code> simule le serveur pour la démonstration.</p>
`,instructionsHtml:`<p>Toutes les fonctions sont <code>async</code>.</p>
<ol>
<li><code>loadTasks(fetchFn)</code> appelle <code>fetchFn(&quot;/api/tasks&quot;)</code>. Si la réponse n&#39;est
pas <code>ok</code>, lève <code>Error(&quot;Erreur HTTP &quot; + status)</code> (par exemple
<code>&quot;Erreur HTTP 500&quot;</code>) ; sinon renvoie le JSON lu avec <code>response.json()</code>.</li>
<li><code>loadTodoTitles(fetchFn)</code> renvoie les <strong>titres</strong> des tâches non terminées
(en réutilisant <code>loadTasks</code>).</li>
<li><code>loadDashboard(fetchFn)</code> charge <strong>en parallèle</strong> <code>&quot;/api/tasks&quot;</code> (via
<code>loadTasks</code>) et <code>&quot;/api/user&quot;</code> (même vérification), et renvoie
<code>{ user: &lt;nom de l&#39;utilisateur&gt;, count: &lt;nombre de tâches&gt; }</code>.</li>
<li><code>loadWithRetry(fetchFn, attempts)</code> appelle <code>loadTasks</code> et, en cas
d&#39;erreur, <strong>réessaie</strong> jusqu&#39;à <code>attempts</code> fois au total. Si toutes les
tentatives échouent, elle relance la <strong>dernière</strong> erreur.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>response.ok</code> est indispensable : <code>fetch</code> ne lève pas d&#39;erreur sur un 500.</li>
<li><code>Promise.all</code> lance les deux requêtes en même temps : le tableau de bord
s&#39;affiche deux fois plus vite qu&#39;avec deux <code>await</code> successifs.</li>
<li><code>return await</code> dans le <code>try</code> est important : sans <code>await</code>, l&#39;erreur de la
promesse échapperait au <code>catch</code> de cette tentative.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:4e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — connexion à l'API.

// 1. Tâches depuis /api/tasks, ou Error("Erreur HTTP 500")
async function loadTasks(fetchFn) {
  const response = fetchFn("/api/tasks");
  return response.json();
}

// 2. Titres des tâches non terminées
async function loadTodoTitles(fetchFn) {
  // À compléter…
}

// 3. { user, count }, avec les deux requêtes en parallèle
async function loadDashboard(fetchFn) {
  // À compléter…
}

// 4. Réessaie jusqu'à attempts fois
async function loadWithRetry(fetchFn, attempts) {
  return loadTasks(fetchFn);
}

// ── Faux serveur pour la démonstration (ne pas modifier) ──────────
async function fakeFetch(url) {
  await new Promise((resolve) => setTimeout(resolve, 50));
  const data = {
    "/api/tasks": [
      { id: 1, title: "Lire", done: true },
      { id: 2, title: "Coder", done: false },
    ],
    "/api/user": { name: "Ada" },
  };
  return { ok: url in data, status: url in data ? 200 : 404, json: async () => data[url] };
}

loadTodoTitles(fakeFetch).then((titles) => console.log("À faire :", titles));
`,solution:`// TaskFlow — connexion à l'API (corrigé).

// 1. await la réponse, vérifier ok (fetch ne lève rien sur un 500), lire le JSON.
async function loadTasks(fetchFn) {
  const response = await fetchFn("/api/tasks");
  if (!response.ok) {
    throw new Error("Erreur HTTP " + response.status);
  }
  return response.json();
}

// 2. On réutilise loadTasks : ses erreurs remontent automatiquement.
async function loadTodoTitles(fetchFn) {
  const tasks = await loadTasks(fetchFn);
  return tasks.filter((t) => !t.done).map((t) => t.title);
}

// Même modèle que loadTasks, pour l'utilisateur.
async function loadUser(fetchFn) {
  const response = await fetchFn("/api/user");
  if (!response.ok) {
    throw new Error("Erreur HTTP " + response.status);
  }
  return response.json();
}

// 3. Les deux requêtes partent en même temps.
async function loadDashboard(fetchFn) {
  const [tasks, user] = await Promise.all([loadTasks(fetchFn), loadUser(fetchFn)]);
  return { user: user.name, count: tasks.length };
}

// 4. « return await » : l'erreur est attrapée par le catch de CETTE tentative.
async function loadWithRetry(fetchFn, attempts) {
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await loadTasks(fetchFn);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

// ── Faux serveur pour la démonstration (ne pas modifier) ──────────
async function fakeFetch(url) {
  await new Promise((resolve) => setTimeout(resolve, 50));
  const data = {
    "/api/tasks": [
      { id: 1, title: "Lire", done: true },
      { id: 2, title: "Coder", done: false },
    ],
    "/api/user": { name: "Ada" },
  };
  return { ok: url in data, status: url in data ? 200 : 404, json: async () => data[url] };
}

loadTodoTitles(fakeFetch).then((titles) => console.log("À faire :", titles));
`,tests:`// Tests automatiques de l'exercice 14. Chaque test utilise son propre faux serveur.

const TASKS = [
  { id: 1, title: "Lire", done: true },
  { id: 2, title: "Coder", done: false },
  { id: 3, title: "Courir", done: false },
];

/** Fabrique un faux fetch : routes = { url: données }, delay en ms, failures = nombre d'échecs 500 avant de répondre. */
function makeFetch({ delay = 5, failures = 0 } = {}) {
  let calls = 0;
  const routes = { "/api/tasks": TASKS, "/api/user": { name: "Ada" } };
  const fn = async (url) => {
    calls++;
    await new Promise((r) => setTimeout(r, delay));
    if (calls <= failures) return { ok: false, status: 500, json: async () => ({}) };
    if (!(url in routes)) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => routes[url] };
  };
  fn.calls = () => calls;
  return fn;
}

async function errorOf(promise) {
  try {
    await promise;
    return null;
  } catch (e) {
    return e.message;
  }
}

test("loadTasks renvoie les tâches", async () => {
  expect(await loadTasks(makeFetch())).toEqual(TASKS);
});

test("loadTasks lève une erreur sur un statut HTTP en échec", async () => {
  expect(await errorOf(loadTasks(makeFetch({ failures: 1 })))).toBe("Erreur HTTP 500");
});

test("loadTodoTitles garde les titres des tâches non terminées", async () => {
  expect(await loadTodoTitles(makeFetch())).toEqual(["Coder", "Courir"]);
});

test("loadDashboard renvoie l'utilisateur et le nombre de tâches", async () => {
  expect(await loadDashboard(makeFetch())).toEqual({ user: "Ada", count: 3 });
});

test("loadDashboard lance les deux requêtes en parallèle", async () => {
  const start = Date.now();
  await loadDashboard(makeFetch({ delay: 100 }));
  expect(Date.now() - start).toBeLessThan(180);
});

test("loadWithRetry réussit après deux échecs", async () => {
  const fetchFn = makeFetch({ failures: 2 });
  expect(await loadWithRetry(fetchFn, 3)).toEqual(TASKS);
  expect(fetchFn.calls()).toBe(3);
});

test("loadWithRetry relance l'erreur si toutes les tentatives échouent", async () => {
  const fetchFn = makeFetch({ failures: 5 });
  expect(await errorOf(loadWithRetry(fetchFn, 2))).toBe("Erreur HTTP 500");
  expect(fetchFn.calls()).toBe(2);
});
`,files:[],page:null},data:null}};export{e as default};