var e={summary:{number:19,title:`Le stockage dans le navigateur`,chapter:`JavaScript dans un vrai projet`,description:`Garder des données entre deux visites : localStorage, JSON, données abîmées, versions.`,concepts:[`js.local-storage`,`js.json`,`js.defensive-parsing`,`js.storage-versioning`,`js.preferences`],items:[],requires:[`18-evenements-et-formulaires`],estimatedMinutes:35,track:`programmation/javascript`,slug:`19-stockage-navigateur`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow se souvient`,exerciseType:`exercise`},html:`<h2 id="pourquoi-stocker-dans-le-navigateur">Pourquoi stocker dans le navigateur ?</h2>
<p>Rechargez la page TaskFlow de la leçon 18 : toutes vos tâches disparaissent.
Les variables JavaScript vivent en <strong>mémoire</strong>, et la mémoire est vidée à
chaque rechargement. Pour garder des données <strong>entre deux visites</strong> sans
serveur, le navigateur offre le <strong><code>localStorage</code></strong> : un petit espace de
stockage (environ 5 Mo) propre à chaque site.</p>
<p>C&#39;est exactement ce que fait ce site pour votre progression quand vous
n&#39;êtes pas connecté (le fichier <code>front/src/lib/storage.ts</code>).</p>
<h2 id="les-quatre-methodes">Les quatre méthodes</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">setItem</span>(<span class="hljs-string">&quot;theme&quot;</span>, <span class="hljs-string">&quot;sombre&quot;</span>);     <span class="hljs-comment">// enregistrer (clé, valeur)</span>
<span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">getItem</span>(<span class="hljs-string">&quot;theme&quot;</span>);               <span class="hljs-comment">// &quot;sombre&quot;  (ou null si la clé n&#x27;existe pas)</span>
<span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">removeItem</span>(<span class="hljs-string">&quot;theme&quot;</span>);            <span class="hljs-comment">// supprimer une clé</span>
<span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">clear</span>();                        <span class="hljs-comment">// tout supprimer (à éviter !)</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>localStorage</code> ne stocke que du <strong>texte</strong>. Un tableau ou un objet doit être
converti en JSON (leçon 6) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">setItem</span>(<span class="hljs-string">&quot;tasks&quot;</span>, tasks);                  <span class="hljs-comment">// ❌ enregistre &quot;[object Object]&quot;</span>
<span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">setItem</span>(<span class="hljs-string">&quot;tasks&quot;</span>, <span class="hljs-title class_">JSON</span>.<span class="hljs-title function_">stringify</span>(tasks));  <span class="hljs-comment">// ✅</span>
<span class="hljs-keyword">const</span> back = <span class="hljs-title class_">JSON</span>.<span class="hljs-title function_">parse</span>(<span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">getItem</span>(<span class="hljs-string">&quot;tasks&quot;</span>));</code></pre>
</aside>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Ne confondez pas avec la <strong>session</strong> PHP (<code>$_SESSION</code>), stockée <strong>sur le
serveur</strong>. <code>localStorage</code> est <strong>dans le navigateur</strong> de l&#39;utilisateur : il
peut le lire, le modifier, l&#39;effacer. On n&#39;y met <strong>jamais</strong> de mot de passe
ni de donnée sensible.</p>
</aside>
<h2 id="lire-de-facon-defensive">Lire de façon défensive</h2>
<p>Une donnée stockée peut être <strong>absente</strong> (première visite), <strong>abîmée</strong>
(modifiée à la main, coupure pendant l&#39;écriture) ou dans un <strong>ancien format</strong>.
Une bonne fonction de lecture ne plante jamais :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">loadTasks</span>(<span class="hljs-params"></span>) {
  <span class="hljs-keyword">const</span> raw = <span class="hljs-variable language_">localStorage</span>.<span class="hljs-title function_">getItem</span>(<span class="hljs-string">&quot;taskflow:v1&quot;</span>);
  <span class="hljs-keyword">if</span> (raw === <span class="hljs-literal">null</span>) <span class="hljs-keyword">return</span> [];             <span class="hljs-comment">// première visite</span>
  <span class="hljs-keyword">try</span> {
    <span class="hljs-keyword">const</span> data = <span class="hljs-title class_">JSON</span>.<span class="hljs-title function_">parse</span>(raw);
    <span class="hljs-keyword">return</span> <span class="hljs-title class_">Array</span>.<span class="hljs-title function_">isArray</span>(data) ? data : []; <span class="hljs-comment">// format inattendu</span>
  } <span class="hljs-keyword">catch</span> {
    <span class="hljs-keyword">return</span> [];                              <span class="hljs-comment">// JSON abîmé</span>
  }
}</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Mettez une <strong>version</strong> dans le nom de la clé (<code>taskflow:v1</code>). Le jour où le
format des tâches change, vous passerez à <code>taskflow:v2</code> sans risquer de
relire de vieilles données incompatibles. Ce site fait pareil (<code>lc:v1:</code>).</p>
</aside>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Dans les exercices, le code s&#39;exécute dans une page isolée (pour votre
sécurité), où le vrai <code>localStorage</code> est interdit. L&#39;exercice fournit un
<code>localStorage</code> <strong>simulé</strong>, qui s&#39;utilise exactement de la même façon.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>localStorage</code> garde des données entre les visites, propres à chaque site (~5 Mo).</li>
<li><code>setItem</code>, <code>getItem</code> (→ <code>null</code> si absent), <code>removeItem</code>.</li>
<li>Uniquement du texte : <code>JSON.stringify</code> pour écrire, <code>JSON.parse</code> pour lire.</li>
<li>Lecture défensive : clé absente, JSON abîmé, mauvais format → valeur par défaut.</li>
<li>Pas de données sensibles ; une version dans le nom de la clé.</li>
</ul>
</aside>
`,exercise:{number:19,title:`TaskFlow se souvient`,type:`exercise`,hints:[`<p><code>saveTasks</code> : <code>localStorage.setItem(&quot;taskflow:v1&quot;, JSON.stringify(tasks));</code>.
Pour <code>loadTasks</code>, reprenez le modèle « lecture défensive » du cours.</p>
`,`<p><code>savePreference</code> : lisez l&#39;objet existant (avec la même prudence que
<code>loadTasks</code>, <code>{}</code> par défaut), puis enregistrez <code>{ ...prefs, [name]: value }</code>.
<code>[name]</code> entre crochets utilise la VALEUR de la variable comme clé.</p>
`,`<p><code>setupThemeButton</code> : <code>document.body.classList.toggle(&quot;dark&quot;, theme === &quot;sombre&quot;)</code>
au démarrage et à chaque clic, après avoir inversé <code>theme</code> et appelé
<code>savePreference(&quot;theme&quot;, theme)</code>.</p>
`],storyHtml:`<p>Les utilisateurs se plaignent : au moindre rechargement, leurs tâches et
leur thème disparaissent. Pire, un utilisateur a modifié son stockage à la
main et TaskFlow ne démarre plus. Il faut une sauvegarde <strong>fiable</strong>.</p>
`,instructionsHtml:`<ol>
<li><code>saveTasks(tasks)</code> enregistre le tableau sous la clé <code>&quot;taskflow:v1&quot;</code> (en JSON).</li>
<li><code>loadTasks()</code> renvoie le tableau enregistré, ou <code>[]</code> si la clé est
absente, si le JSON est abîmé, ou si ce n&#39;est pas un tableau. Elle ne
doit <strong>jamais</strong> planter.</li>
<li><code>savePreference(name, value)</code> enregistre une préférence dans un <strong>objet</strong>
stocké sous la clé <code>&quot;taskflow:prefs&quot;</code>, sans effacer les autres
préférences ; <code>loadPreference(name, defaultValue)</code> la relit (ou renvoie
<code>defaultValue</code>).</li>
<li><code>setupThemeButton()</code> : applique au démarrage le thème enregistré
(préférence <code>&quot;theme&quot;</code>, <code>&quot;clair&quot;</code> par défaut) en ajoutant la classe
<code>dark</code> à <code>document.body</code> si le thème est <code>&quot;sombre&quot;</code>. Chaque clic sur
<code>#theme</code> bascule le thème, met à jour la classe et l&#39;<strong>enregistre</strong>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Écrire en JSON, relire avec <code>try/catch</code> et vérifier le format : la
sauvegarde résiste aux données absentes, abîmées ou anciennes.</li>
<li><code>{ ...prefs, [name]: value }</code> (spread + clé calculée) met à jour une
préférence sans perdre les autres.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`dom`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow se souvient.

// 1. Sous la clé "taskflow:v1"
function saveTasks(tasks) {
  localStorage.setItem("taskflow:v1", tasks);
}

// 2. Ne doit jamais planter
function loadTasks() {
  return JSON.parse(localStorage.getItem("taskflow:v1"));
}

// 3. Préférences dans un objet, sous "taskflow:prefs"
function savePreference(name, value) {
  localStorage.setItem("taskflow:prefs", JSON.stringify({ [name]: value }));
}

function loadPreference(name, defaultValue) {
  // À compléter…
}

// 4. Bouton #theme
function setupThemeButton() {
  // À compléter…
}

saveTasks([{ id: 1, title: "Lire", done: false }]);
console.log(loadTasks());
setupThemeButton();
`,solution:`// TaskFlow se souvient (corrigé).

const TASKS_KEY = "taskflow:v1"; // version dans le nom de la clé
const PREFS_KEY = "taskflow:prefs";

// 1. localStorage ne stocke que du texte : JSON.stringify.
function saveTasks(tasks) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

/** Lecture défensive d'un JSON : absent, abîmé ou mauvais format → valeur par défaut. */
function readJson(key, isValid, fallback) {
  const raw = localStorage.getItem(key);
  if (raw === null) return fallback;
  try {
    const data = JSON.parse(raw);
    return isValid(data) ? data : fallback;
  } catch {
    return fallback;
  }
}

// 2. Ne plante jamais.
function loadTasks() {
  return readJson(TASKS_KEY, Array.isArray, []);
}

const isPlainObject = (d) => typeof d === "object" && d !== null && !Array.isArray(d);

// 3. On relit l'objet complet, on met à jour UNE clé, on réenregistre.
function savePreference(name, value) {
  const prefs = readJson(PREFS_KEY, isPlainObject, {});
  localStorage.setItem(PREFS_KEY, JSON.stringify({ ...prefs, [name]: value }));
}

function loadPreference(name, defaultValue) {
  return readJson(PREFS_KEY, isPlainObject, {})[name] ?? defaultValue;
}

// 4. Appliquer au démarrage, puis basculer et enregistrer à chaque clic.
function setupThemeButton() {
  let theme = loadPreference("theme", "clair");
  document.body.classList.toggle("dark", theme === "sombre");
  document.querySelector("#theme").addEventListener("click", () => {
    theme = theme === "sombre" ? "clair" : "sombre";
    document.body.classList.toggle("dark", theme === "sombre");
    savePreference("theme", theme);
  });
}

saveTasks([{ id: 1, title: "Lire", done: false }]);
console.log(loadTasks());
setupThemeButton();
`,tests:`// Tests : chaque test part d'un stockage vide.
const reset = () => localStorage.clear();

test("saveTasks enregistre du JSON sous taskflow:v1", () => {
  reset();
  saveTasks([{ id: 1, title: "Lire" }]);
  expect(localStorage.getItem("taskflow:v1")).toBe('[{"id":1,"title":"Lire"}]');
});

test("loadTasks relit les tâches enregistrées", () => {
  reset();
  saveTasks([{ id: 2, title: "Coder", done: true }]);
  expect(loadTasks()).toEqual([{ id: 2, title: "Coder", done: true }]);
});

test("loadTasks : clé absente → []", () => {
  reset();
  expect(loadTasks()).toEqual([]);
});

test("loadTasks : JSON abîmé ou mauvais format → [] sans planter", () => {
  reset();
  localStorage.setItem("taskflow:v1", "{ abîmé");
  expect(loadTasks()).toEqual([]);
  localStorage.setItem("taskflow:v1", '{"pas":"un tableau"}');
  expect(loadTasks()).toEqual([]);
});

test("les préférences s'additionnent sans s'effacer", () => {
  reset();
  savePreference("theme", "sombre");
  savePreference("lang", "fr");
  expect(loadPreference("theme", "clair")).toBe("sombre");
  expect(loadPreference("lang", "en")).toBe("fr");
  expect(loadPreference("taille", 14)).toBe(14);
});

test("loadPreference résiste à un stockage abîmé", () => {
  reset();
  localStorage.setItem("taskflow:prefs", "abîmé");
  expect(loadPreference("theme", "clair")).toBe("clair");
});

test("setupThemeButton applique le thème enregistré", () => {
  reset();
  savePreference("theme", "sombre");
  document.body.classList.remove("dark");
  setupThemeButton();
  expect(document.body.classList.contains("dark")).toBe(true);
});

test("un clic bascule le thème et l'enregistre", () => {
  reset();
  document.body.classList.remove("dark");
  // On remplace le bouton par une copie propre (sans les écouteurs des tests précédents).
  const fresh = document.querySelector("#theme").cloneNode(true);
  document.querySelector("#theme").replaceWith(fresh);
  setupThemeButton();
  fresh.click();
  expect(document.body.classList.contains("dark")).toBe(true);
  expect(loadPreference("theme", "?")).toBe("sombre");
  fresh.click();
  expect(document.body.classList.contains("dark")).toBe(false);
  expect(loadPreference("theme", "?")).toBe("clair");
});
`,files:[],page:{html:`<h1>TaskFlow</h1>
<p>Le thème choisi est conservé entre deux visites.</p>
<button id="theme" type="button">🌓 Changer de thème</button>
`,css:`body { transition: background 0.2s; }
body.dark { background: #171b21; color: #e6e9ed; }
`}},data:null}};export{e as default};