var e={summary:{number:16,title:`Les modules : import et export`,chapter:`JavaScript dans un vrai projet`,description:`Découper un projet en fichiers : export nommé, export par défaut, import, et pourquoi c'est indispensable.`,concepts:[`js.modules`,`js.named-export`,`js.default-export`,`js.import`,`js.module-scope`],items:[],requires:[`15-recapitulatif-taskflow-2`],estimatedMinutes:30,track:`programmation/javascript`,slug:`16-modules`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`TaskFlow en plusieurs fichiers`,exerciseType:`exercise`},html:`<h2 id="pourquoi-des-modules">Pourquoi des modules ?</h2>
<p>TaskFlow 2.0 tient en un seul fichier de 150 lignes. Une vraie application en
compte des <strong>milliers</strong> : impossible de tout mettre au même endroit. On
découpe donc le code en <strong>modules</strong> : un fichier = un module, avec une
responsabilité claire (<code>format.js</code> pour l&#39;affichage, <code>api.js</code> pour le serveur,
<code>store.js</code> pour les données…).</p>
<p>Chaque module :</p>
<ul>
<li>a sa <strong>propre portée</strong> : ses variables ne « fuient » pas dans les autres fichiers ;</li>
<li>choisit ce qu&#39;il <strong>exporte</strong> (rend visible) ;</li>
<li><strong>importe</strong> ce dont il a besoin, explicitement.</li>
</ul>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>C&#39;est l&#39;équivalent de <code>require</code>/<code>include</code> + <code>namespace</code> + <code>use</code> en PHP, en
plus strict : en JavaScript, <strong>rien</strong> n&#39;est visible d&#39;un fichier à l&#39;autre
sans <code>export</code> et <code>import</code>.</p>
</aside>
<h2 id="exporter">Exporter</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// format.js</span>

<span class="hljs-comment">// Export NOMMÉ : on peut en avoir autant qu&#x27;on veut.</span>
<span class="hljs-keyword">export</span> <span class="hljs-keyword">function</span> <span class="hljs-title function_">formatDuration</span>(<span class="hljs-params">minutes</span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-string">\`<span class="hljs-subst">\${<span class="hljs-built_in">Math</span>.floor(minutes / <span class="hljs-number">60</span>)}</span> h <span class="hljs-subst">\${<span class="hljs-built_in">String</span>(minutes % <span class="hljs-number">60</span>).padStart(<span class="hljs-number">2</span>, <span class="hljs-string">&quot;0&quot;</span>)}</span>\`</span>;
}

<span class="hljs-keyword">export</span> <span class="hljs-keyword">const</span> <span class="hljs-variable constant_">MAX_TITLE_LENGTH</span> = <span class="hljs-number">50</span>;

<span class="hljs-comment">// Fonction interne : PAS exportée, invisible depuis les autres fichiers.</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">pad</span>(<span class="hljs-params">n</span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-title class_">String</span>(n).<span class="hljs-title function_">padStart</span>(<span class="hljs-number">2</span>, <span class="hljs-string">&quot;0&quot;</span>);
}

<span class="hljs-comment">// Export PAR DÉFAUT : un seul par fichier, la « chose principale » du module.</span>
<span class="hljs-keyword">export</span> <span class="hljs-keyword">default</span> <span class="hljs-keyword">function</span> <span class="hljs-title function_">slugify</span>(<span class="hljs-params">text</span>) {
  <span class="hljs-comment">/* … */</span>
}</code></pre>
<h2 id="importer">Importer</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// main.js</span>
<span class="hljs-keyword">import</span> slugify, { formatDuration, <span class="hljs-variable constant_">MAX_TITLE_LENGTH</span> } <span class="hljs-keyword">from</span> <span class="hljs-string">&quot;./format.js&quot;</span>;
<span class="hljs-comment">//     ↑ export par défaut (nom libre)   ↑ exports nommés (mêmes noms, entre accolades)</span>

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">formatDuration</span>(<span class="hljs-number">90</span>));   <span class="hljs-comment">// &quot;1 h 30&quot;</span></code></pre>
<ul>
<li>Le chemin commence par <code>./</code> (même dossier) ou <code>../</code> (dossier parent) pour
vos propres fichiers.</li>
<li>On peut <strong>renommer</strong> un import nommé : <code>import { formatDuration as fmt } from &quot;./format.js&quot;;</code>.</li>
<li>Ou tout importer d&#39;un coup : <code>import * as format from &quot;./format.js&quot;;</code> puis <code>format.formatDuration(90)</code>.</li>
</ul>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Accolades ou pas ?</strong> Export nommé → <strong>avec</strong> accolades et le <strong>même nom</strong>
; export par défaut → <strong>sans</strong> accolades, nom au choix. Mélanger les deux
est l&#39;erreur la plus fréquente (<code>import { slugify }</code> alors que c&#39;est un
export par défaut donne <code>undefined</code>).</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Préférez les <strong>exports nommés</strong> : les éditeurs les complètent
automatiquement, et un renommage reste cohérent dans tout le projet.
Réservez l&#39;export par défaut à la classe ou fonction principale du fichier.</p>
</aside>
<h2 id="dans-le-navigateur-et-dans-les-outils">Dans le navigateur et dans les outils</h2>
<p>Dans une page HTML, on charge un module avec <code>&lt;script type=&quot;module&quot; src=&quot;main.js&quot;&gt;</code>.
En pratique, les projets utilisent un <strong>outil de build</strong> (comme <strong>Vite</strong>, qui
construit ce site !) : il suit les <code>import</code>, regroupe et optimise tous les
fichiers. C&#39;est ce que fait la commande <code>npm run build</code>.</p>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Un fichier = un module, avec sa propre portée ; rien n&#39;est visible sans <code>export</code>.</li>
<li><code>export function f</code>, <code>export const X</code> (nommés) ; <code>export default</code> (un seul).</li>
<li><code>import def, { a, b } from &quot;./fichier.js&quot;</code> : sans accolades pour le défaut, avec pour les nommés.</li>
<li>Les vrais projets utilisent un outil de build (Vite) qui assemble les modules.</li>
</ul>
</aside>
`,exercise:{number:16,title:`TaskFlow en plusieurs fichiers`,type:`exercise`,hints:[`<p>Première ligne : <code>import slugify, { formatDuration, MAX_TITLE_LENGTH } from &quot;./format.js&quot;;</code></p>
`,`<p>Il suffit d&#39;ajouter <code>export</code> devant la déclaration :
<code>export const PRIORITY_LABELS = …</code> et <code>export function describeTask(task) { … }</code>.</p>
`,`<p>Pour l&#39;export par défaut : <code>export default function createTask(title, priority = 2, minutes = 30) { … }</code>.</p>
`],storyHtml:`<p>TaskFlow est découpé en modules. Un collègue a déjà écrit <code>format.js</code>
(affiché ci-dessous, en lecture seule). À vous d&#39;écrire <code>main.js</code> : il doit
<strong>importer</strong> les outils de <code>format.js</code> et <strong>exporter</strong> ses propres fonctions,
que le reste de l&#39;application (et les tests) importeront.</p>
`,instructionsHtml:`<p>Dans votre fichier :</p>
<ol>
<li>Importez <code>formatDuration</code> et <code>MAX_TITLE_LENGTH</code> (exports <strong>nommés</strong>) et
<code>slugify</code> (export <strong>par défaut</strong>) depuis <code>&quot;./format.js&quot;</code>.</li>
<li>Exportez (export nommé) la constante <code>PRIORITY_LABELS</code> :
<code>{ 1: &quot;haute&quot;, 2: &quot;moyenne&quot;, 3: &quot;basse&quot; }</code>.</li>
<li>Exportez (export nommé) <code>describeTask(task)</code> qui renvoie par exemple
<code>&quot;Réviser (moyenne, 1 h 30)&quot;</code> pour <code>{ title: &quot;Réviser&quot;, priority: 2, minutes: 90 }</code>
(utilisez <code>formatDuration</code>).</li>
<li>Exportez <strong>par défaut</strong> <code>createTask(title, priority = 2, minutes = 30)</code> qui
renvoie <code>{ title, priority, minutes, slug }</code>, où <code>slug</code> vient de
<code>slugify(title)</code>. Elle lève <code>Error(&quot;Titre trop long&quot;)</code> si le titre
dépasse <code>MAX_TITLE_LENGTH</code>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>slugify</code> est l&#39;export <strong>par défaut</strong> de <code>format.js</code> : on l&#39;importe <strong>sans</strong>
accolades. Les deux autres sont <strong>nommés</strong> : entre accolades.</li>
<li>La fonction <code>pad</code> de <code>format.js</code> n&#39;est pas exportée : elle reste un détail
interne, inaccessible depuis votre fichier.</li>
<li>Les tests font <code>import createTask, { describeTask, PRIORITY_LABELS } from &quot;./main.js&quot;</code> :
c&#39;est exactement ainsi qu&#39;un autre module de l&#39;application utilisera le vôtre.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`module`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// main.js — votre module.
// 1. Importez ici formatDuration, MAX_TITLE_LENGTH et slugify depuis "./format.js"


// 2. À exporter (export nommé)
const PRIORITY_LABELS = { 1: "haute", 2: "moyenne", 3: "basse" };

// 3. À exporter (export nommé) : "Réviser (moyenne, 1 h 30)"
function describeTask(task) {
  return \`\${task.title} (\${PRIORITY_LABELS[task.priority]}, \${formatDuration(task.minutes)})\`;
}

// 4. À exporter PAR DÉFAUT
function createTask(title, priority = 2, minutes = 30) {
  return { title, priority, minutes, slug: slugify(title) };
}

console.log(describeTask(createTask("Réviser les modules", 1, 45)));
`,solution:`// main.js — votre module (corrigé).

// Défaut sans accolades (nom libre), nommés entre accolades (mêmes noms).
import slugify, { formatDuration, MAX_TITLE_LENGTH } from "./format.js";

// « export » devant la déclaration : visible par les autres modules.
export const PRIORITY_LABELS = { 1: "haute", 2: "moyenne", 3: "basse" };

export function describeTask(task) {
  return \`\${task.title} (\${PRIORITY_LABELS[task.priority]}, \${formatDuration(task.minutes)})\`;
}

// Un seul export par défaut par fichier : la fonction principale du module.
export default function createTask(title, priority = 2, minutes = 30) {
  if (title.length > MAX_TITLE_LENGTH) {
    throw new Error("Titre trop long");
  }
  return { title, priority, minutes, slug: slugify(title) };
}

console.log(describeTask(createTask("Réviser les modules", 1, 45)));
`,tests:`// Tests : on importe votre module exactement comme le ferait le reste de l'application.
import createTask, { describeTask, PRIORITY_LABELS } from "./main.js";

test("PRIORITY_LABELS est exporté", () => {
  expect(PRIORITY_LABELS).toEqual({ 1: "haute", 2: "moyenne", 3: "basse" });
});

test("describeTask est exporté et utilise formatDuration", () => {
  expect(describeTask({ title: "Réviser", priority: 2, minutes: 90 })).toBe("Réviser (moyenne, 1 h 30)");
  expect(describeTask({ title: "Courir", priority: 3, minutes: 5 })).toBe("Courir (basse, 0 h 05)");
});

test("createTask est l'export par défaut", () => {
  expect(typeof createTask).toBe("function");
  expect(createTask("Réviser le JS !")).toEqual({ title: "Réviser le JS !", priority: 2, minutes: 30, slug: "reviser-le-js" });
});

test("createTask refuse un titre trop long (MAX_TITLE_LENGTH)", () => {
  expect(() => createTask("x".repeat(51))).toThrow("Titre trop long");
  expect(createTask("x".repeat(50)).title).toHaveLength(50);
});
`,files:[{name:`format.js`,content:`// format.js — outils d'affichage de TaskFlow (fourni, ne pas modifier).

// Fonction interne : non exportée, donc invisible depuis les autres modules.
function pad(n) {
  return String(n).padStart(2, "0");
}

/** 90 → "1 h 30" */
export function formatDuration(minutes) {
  return \`\${Math.floor(minutes / 60)} h \${pad(minutes % 60)}\`;
}

/** Longueur maximale d'un titre. */
export const MAX_TITLE_LENGTH = 50;

/** "Réviser le JS !" → "reviser-le-js" (export par défaut du module) */
export default function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
`}],page:null},data:null}};export{e as default};