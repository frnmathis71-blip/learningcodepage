var e={summary:{number:1,title:`Qu'est-ce que TypeScript ?`,chapter:`Premiers pas`,description:`Pourquoi TypeScript existe, tsc, tsconfig.json et le mode strict.`,concepts:[`ts.what-is-typescript`,`ts.tsc`,`ts.tsconfig`,`ts.strict`],items:[],requires:[],estimatedMinutes:20,track:`programmation/typescript`,slug:`01-introduction`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Premiers bugs attrapés dans TaskFlow`,exerciseType:`exercise`},html:`<h2 id="pourquoi-typescript-existe">Pourquoi TypeScript existe</h2>
<p>Le <strong>JavaScript</strong> est le seul langage que les navigateurs savent exécuter. C&#39;est
grâce à lui qu&#39;une page web réagit quand vous cliquez, qu&#39;un formulaire se
vérifie avant l&#39;envoi, ou qu&#39;une application comme Gmail fonctionne sans
recharger la page. On l&#39;utilise aussi côté serveur, avec <strong>Node.js</strong>.</p>
<p>JavaScript a une particularité : il est <strong>dynamiquement typé</strong>. Une variable
peut contenir un nombre, puis du texte, puis une liste, et personne ne vérifie
rien avant l&#39;exécution. Les erreurs n&#39;apparaissent que <strong>quand le code tourne</strong>,
parfois chez l&#39;utilisateur, parfois des semaines plus tard.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// JavaScript : aucune vérification avant l&#x27;exécution</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">total</span>(<span class="hljs-params">prix, quantite</span>) {
  <span class="hljs-keyword">return</span> prix * quantite;
}

<span class="hljs-title function_">total</span>(<span class="hljs-number">10</span>, <span class="hljs-string">&quot;3&quot;</span>);     <span class="hljs-comment">// 30 : JavaScript convertit &quot;3&quot; en nombre, ça « marche » par chance</span>
<span class="hljs-title function_">total</span>(<span class="hljs-number">10</span>, <span class="hljs-string">&quot;trois&quot;</span>); <span class="hljs-comment">// NaN (Not a Number) : bug silencieux, aucune erreur affichée</span></code></pre>
<p><strong>TypeScript</strong> a été créé par Microsoft en 2012 pour résoudre ce problème. C&#39;est
du JavaScript <strong>auquel on ajoute des types</strong> : on indique ce que contient chaque
variable, ce qu&#39;attend chaque fonction, et un outil vérifie tout <strong>avant</strong>
l&#39;exécution.</p>
<pre class="code-block" data-lang="ts"><code class="hljs"><span class="hljs-comment">// TypeScript : on annonce les types attendus</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">total</span>(<span class="hljs-params"><span class="hljs-attr">prix</span>: <span class="hljs-built_in">number</span>, <span class="hljs-attr">quantite</span>: <span class="hljs-built_in">number</span></span>): <span class="hljs-built_in">number</span> {
  <span class="hljs-keyword">return</span> prix * quantite;
}

<span class="hljs-title function_">total</span>(<span class="hljs-number">10</span>, <span class="hljs-number">3</span>);       <span class="hljs-comment">// ✅ OK</span>
<span class="hljs-title function_">total</span>(<span class="hljs-number">10</span>, <span class="hljs-string">&quot;trois&quot;</span>); <span class="hljs-comment">// ❌ Erreur AVANT même d&#x27;exécuter :</span>
                    <span class="hljs-comment">// L&#x27;argument de type &#x27;string&#x27; n&#x27;est pas attribuable</span>
                    <span class="hljs-comment">// au paramètre de type &#x27;number&#x27;.</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Vous connaissez sans doute PHP. Depuis PHP 7, on peut écrire
<code>function total(int $prix, int $quantite): int</code>. Mais PHP vérifie ces types
<strong>pendant l&#39;exécution</strong> : l&#39;erreur survient quand la ligne est atteinte.
TypeScript, lui, vérifie <strong>avant</strong> l&#39;exécution, sur tout le code d&#39;un coup,
même les lignes qui ne s&#39;exécutent presque jamais.</p>
</aside>
<p>Aujourd&#39;hui, TypeScript est utilisé par la grande majorité des projets web
professionnels (React, Angular, Vue, Node.js…). Le savoir, c&#39;est savoir lire et
écrire le code de la plupart des entreprises.</p>
<h2 id="comment-ca-marche-tsc-le-compilateur">Comment ça marche : <code>tsc</code>, le compilateur</h2>
<p>Un navigateur <strong>ne comprend pas</strong> TypeScript. Il faut donc une étape de
traduction, appelée <strong>compilation</strong> (ou « transpilation ») :</p>
<pre class="code-block" data-lang="text"><code class="hljs">  votre-code.ts  ──►  tsc  ──►  votre-code.js  ──►  navigateur / Node.js
  (avec types)      (vérifie      (types effacés)
                     + traduit)</code></pre>
<p><code>tsc</code> (<em>TypeScript Compiler</em>) fait deux choses :</p>
<ol>
<li><strong>Il vérifie les types</strong> et affiche les erreurs trouvées.</li>
<li><strong>Il produit du JavaScript</strong> en <strong>effaçant</strong> simplement les annotations de types.</li>
</ol>
<pre class="code-block" data-lang="ts"><code class="hljs"><span class="hljs-comment">// Fichier bonjour.ts</span>
<span class="hljs-keyword">const</span> <span class="hljs-attr">prenom</span>: <span class="hljs-built_in">string</span> = <span class="hljs-string">&quot;Ada&quot;</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">\`Bonjour <span class="hljs-subst">\${prenom}</span> !\`</span>);</code></pre>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Fichier bonjour.js produit par tsc : le « : string » a disparu</span>
<span class="hljs-keyword">const</span> prenom = <span class="hljs-string">&quot;Ada&quot;</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">\`Bonjour <span class="hljs-subst">\${prenom}</span> !\`</span>);</code></pre>
<p>Quelques notions JavaScript utilisées ci-dessus :</p>
<ul>
<li><code>const</code> déclare une variable qu&#39;on ne réassignera pas ; <code>let</code> une variable qui
pourra changer. (L&#39;ancien mot-clé <code>var</code> est à éviter.)</li>
<li><code>console.log(...)</code> affiche une valeur dans la console : c&#39;est le <code>echo</code> /
<code>var_dump</code> du JavaScript. Ici, il s&#39;affiche dans le panneau « Console ».</li>
<li>Les guillemets inversés <code>\`...\`</code> créent un texte où <code>\${...}</code> insère une
valeur, comme <code>&quot;Bonjour $prenom&quot;</code> en PHP.</li>
</ul>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Les types n&#39;existent <strong>qu&#39;au moment de la compilation</strong>. Une fois le
JavaScript produit, il n&#39;en reste aucune trace : TypeScript ne ralentit donc
jamais votre programme.</p>
</aside>
<p>Sur un vrai projet, on installe TypeScript avec Node.js puis on lance <code>tsc</code> :</p>
<pre class="code-block" data-lang="bash"><code class="hljs">npm install --save-dev typescript   <span class="hljs-comment"># installe le compilateur dans le projet</span>
npx tsc --init                      <span class="hljs-comment"># crée un fichier tsconfig.json</span>
npx tsc                             <span class="hljs-comment"># compile tout le projet</span></code></pre>
<p>Sur ce site, <strong>pas besoin d&#39;installer quoi que ce soit</strong> : le compilateur
TypeScript tourne directement dans votre navigateur. C&#39;est lui qui souligne vos
erreurs en rouge dans l&#39;éditeur, pendant que vous tapez.</p>
<h2 id="tsconfig-json-les-reglages-du-projet"><code>tsconfig.json</code> : les réglages du projet</h2>
<p>Le fichier <code>tsconfig.json</code>, à la racine d&#39;un projet, indique à <code>tsc</code> <strong>quoi</strong>
compiler et <strong>comment</strong>. Un exemple minimal et commenté :</p>
<pre class="code-block" data-lang="json"><code class="hljs"><span class="hljs-punctuation">{</span>
  <span class="hljs-attr">&quot;compilerOptions&quot;</span><span class="hljs-punctuation">:</span> <span class="hljs-punctuation">{</span>
    <span class="hljs-attr">&quot;target&quot;</span><span class="hljs-punctuation">:</span> <span class="hljs-string">&quot;ES2022&quot;</span><span class="hljs-punctuation">,</span>      <span class="hljs-comment">// version de JavaScript à produire</span>
    <span class="hljs-attr">&quot;strict&quot;</span><span class="hljs-punctuation">:</span> <span class="hljs-literal"><span class="hljs-keyword">true</span></span><span class="hljs-punctuation">,</span>          <span class="hljs-comment">// active toutes les vérifications strictes</span>
    <span class="hljs-attr">&quot;outDir&quot;</span><span class="hljs-punctuation">:</span> <span class="hljs-string">&quot;dist&quot;</span><span class="hljs-punctuation">,</span>        <span class="hljs-comment">// dossier où écrire les fichiers .js</span>
    <span class="hljs-attr">&quot;rootDir&quot;</span><span class="hljs-punctuation">:</span> <span class="hljs-string">&quot;src&quot;</span>         <span class="hljs-comment">// dossier où se trouvent les fichiers .ts</span>
  <span class="hljs-punctuation">}</span><span class="hljs-punctuation">,</span>
  <span class="hljs-attr">&quot;include&quot;</span><span class="hljs-punctuation">:</span> <span class="hljs-punctuation">[</span><span class="hljs-string">&quot;src&quot;</span><span class="hljs-punctuation">]</span>         <span class="hljs-comment">// fichiers à compiler</span>
<span class="hljs-punctuation">}</span></code></pre>
<p>Vous n&#39;avez pas à retenir toutes les options (il y en a plus de cent). Retenez
surtout la plus importante : <code>strict</code>.</p>
<h2 id="le-mode-strict">Le mode <code>strict</code></h2>
<p>Par défaut, TypeScript est <strong>tolérant</strong> pour faciliter la migration d&#39;anciens
projets JavaScript. Avec <code>&quot;strict&quot;: true</code>, il devient exigeant et attrape
beaucoup plus de bugs. Exemple typique : une valeur qui peut être <strong>absente</strong>.</p>
<pre class="code-block" data-lang="ts"><code class="hljs"><span class="hljs-comment">// Rechercher un utilisateur peut échouer : le résultat est string OU undefined</span>
<span class="hljs-keyword">const</span> <span class="hljs-attr">users</span>: <span class="hljs-built_in">string</span>[] = [<span class="hljs-string">&quot;Ada&quot;</span>, <span class="hljs-string">&quot;Linus&quot;</span>];
<span class="hljs-keyword">const</span> found = users.<span class="hljs-title function_">find</span>(<span class="hljs-function">(<span class="hljs-params">name</span>) =&gt;</span> name.<span class="hljs-title function_">startsWith</span>(<span class="hljs-string">&quot;Z&quot;</span>)); <span class="hljs-comment">// aucun nom en Z !</span>

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(found.<span class="hljs-title function_">toUpperCase</span>());
<span class="hljs-comment">// ❌ En mode strict : « &#x27;found&#x27; est peut-être &#x27;undefined&#x27; ».</span>
<span class="hljs-comment">// Sans le mode strict : aucune erreur… et le programme plante à l&#x27;exécution.</span></code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Activez <strong>toujours</strong> <code>&quot;strict&quot;: true</code> sur un nouveau projet. Tous les exemples
et exercices de ce site sont compilés en mode strict, comme en entreprise.</p>
</aside>
<h2 id="pieges-courants">Pièges courants</h2>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>« Ça compile, donc ça marche. »</strong> Non : TypeScript vérifie la <em>forme</em> des
données (un nombre est bien un nombre), pas la <em>logique</em> (additionner au lieu
de multiplier). Les tests restent indispensables : c&#39;est pour ça que les
exercices ont des tests automatiques.</p>
</aside>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Faire taire les erreurs au lieu de les corriger.</strong> Le type <code>any</code> (« n&#39;importe
quoi ») ou le commentaire <code>// @ts-ignore</code> désactivent la vérification. Ils
existent, nous les étudierons, mais une erreur TypeScript est presque toujours
un vrai bug à corriger. Dans les exercices, ils sont souvent interdits.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>TypeScript = JavaScript + des <strong>types</strong>, vérifiés <strong>avant</strong> l&#39;exécution.</li>
<li><code>tsc</code> vérifie les types, puis produit du JavaScript en <strong>effaçant</strong> les types.</li>
<li><code>tsconfig.json</code> contient les réglages du compilateur pour tout le projet.</li>
<li><code>&quot;strict&quot;: true</code> active les vérifications importantes : on l&#39;utilise toujours.</li>
<li>Une erreur TypeScript se <strong>corrige</strong>, on ne la fait pas taire.</li>
</ul>
</aside>
`,exercise:{number:1,title:`Premiers bugs attrapés dans TaskFlow`,type:`exercise`,hints:[`<p>Erreur 1 : <code>&quot;0&quot;</code> (avec guillemets) est un texte. Un nombre s&#39;écrit sans guillemets.</p>
`,`<p>Erreur 2 : lisez bien le nom de la propriété… La longueur d&#39;un tableau s&#39;obtient avec <code>length</code>.</p>
`,`<p>Erreur 3 : la fonction attend <code>priority: number</code>. Remplacez <code>&quot;haute&quot;</code> par le nombre <code>1</code>.</p>
`],storyHtml:`<p>Vous lancez <strong>TaskFlow</strong>, une petite application de gestion de tâches. C&#39;est
le fil rouge de tout le parcours : leçon après leçon, elle va s&#39;enrichir
(statuts, priorités, filtres, sauvegarde…).</p>
<p>Un ami a écrit le tout premier fichier du projet en JavaScript, puis l&#39;a
renommé en <code>.ts</code>. Résultat : TypeScript a immédiatement repéré <strong>trois
bugs</strong> qui seraient passés inaperçus en JavaScript.</p>
`,instructionsHtml:`<p>Corrigez les <strong>trois erreurs</strong> signalées en rouge dans l&#39;éditeur (survolez
une ligne soulignée pour lire le message), sans changer le comportement prévu :</p>
<ol>
<li><code>taskCount</code> doit être un <strong>nombre</strong> qui vaut <code>0</code>.</li>
<li><code>countWords</code> doit renvoyer le <strong>nombre de mots</strong> d&#39;un texte.</li>
<li>L&#39;appel à <code>describeTask</code> doit utiliser une priorité <strong>numérique</strong> : <code>1</code>.</li>
</ol>
<p>Puis cliquez sur <strong>Exécuter</strong> pour voir le résultat dans la console, et sur
<strong>Vérifier</strong> pour lancer les tests automatiques.</p>
<p><em>Interdits : <code>any</code> et <code>// @ts-ignore</code>. On corrige, on ne cache pas !</em></p>
`,solutionNotesHtml:`<p>Les trois erreurs sont des bugs <strong>classiques</strong> en JavaScript :</p>
<ul>
<li><code>&quot;0&quot;</code> au lieu de <code>0</code> : en JavaScript, <code>&quot;0&quot; + 1</code> donne <code>&quot;01&quot;</code> (collage de
texte) et non <code>1</code>. TypeScript refuse de mettre un <code>string</code> dans une variable
déclarée <code>number</code> (erreur <strong>TS2322</strong>).</li>
<li><code>lenght</code> au lieu de <code>length</code> : en JavaScript, une propriété mal orthographiée
vaut simplement <code>undefined</code>, sans erreur. TypeScript connaît les propriétés
d&#39;un tableau et signale la faute (erreur <strong>TS2551</strong>, avec une suggestion !).</li>
<li><code>&quot;haute&quot;</code> au lieu d&#39;un nombre : TypeScript vérifie que chaque argument
correspond au type du paramètre (erreur <strong>TS2345</strong>).</li>
</ul>
<p>À retenir : ces trois bugs ont été trouvés <strong>sans exécuter le code</strong>.</p>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`forbid`,patterns:[`any`,`ts-ignore`]},{kind:`runtime`}]}],code:{starter:`// TaskFlow — premier fichier du projet.
// TypeScript a repéré 3 problèmes dans ce code : à vous de les corriger !

const appName: string = "TaskFlow";
let taskCount: number = "0";

// Construit une description lisible d'une tâche.
function describeTask(title: string, priority: number): string {
  return \`\${title} (priorité \${priority})\`;
}

// Compte les mots d'un texte : on découpe le texte à chaque espace.
function countWords(text: string): number {
  return text.split(" ").lenght;
}

console.log(\`Bienvenue dans \${appName} !\`);
console.log(describeTask("Acheter du café", "haute"));
console.log("Nombre de mots :", countWords("Apprendre TypeScript pas à pas"));
`,solution:`// TaskFlow — premier fichier du projet (corrigé).

const appName: string = "TaskFlow";
// ✅ 1. Un nombre s'écrit sans guillemets : 0 (number) et non "0" (string).
let taskCount: number = 0;

// Construit une description lisible d'une tâche.
function describeTask(title: string, priority: number): string {
  return \`\${title} (priorité \${priority})\`;
}

// Compte les mots d'un texte : on découpe le texte à chaque espace.
function countWords(text: string): number {
  // ✅ 2. La propriété s'appelle length (et non lenght).
  return text.split(" ").length;
}

console.log(\`Bienvenue dans \${appName} !\`);
// ✅ 3. La priorité est un nombre, comme l'annonce le paramètre priority: number.
console.log(describeTask("Acheter du café", 1));
console.log("Nombre de mots :", countWords("Apprendre TypeScript pas à pas"));
`,tests:`// Tests automatiques de l'exercice 1 (lancés par le bouton « Vérifier »).

test("taskCount est un nombre qui vaut 0", () => {
  expect(typeof taskCount).toBe("number");
  expect(taskCount).toBe(0);
});

test("appName vaut toujours \\"TaskFlow\\"", () => {
  expect(appName).toBe("TaskFlow");
});

test("describeTask construit la description", () => {
  expect(describeTask("Réviser", 2)).toBe("Réviser (priorité 2)");
});

test("countWords compte les mots", () => {
  expect(countWords("Apprendre TypeScript vite")).toBe(3);
  expect(countWords("TaskFlow")).toBe(1);
});
`,files:[],page:null},data:null}};export{e as default};