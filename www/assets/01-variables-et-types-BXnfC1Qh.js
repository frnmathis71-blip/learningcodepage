var e={summary:{number:1,title:`Console, variables et types de base`,chapter:`Les bases de JavaScript`,description:`Afficher des valeurs, let et const, nombres, textes, booléens, et une première fonction.`,concepts:[`js.console`,`js.let-const`,`js.primitive-types`,`js.template-literals`,`js.functions-intro`],items:[],requires:[],estimatedMinutes:25,track:`programmation/javascript`,slug:`01-variables-et-types`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`La fiche d'une tâche TaskFlow`,exerciseType:`exercise`},html:`<h2 id="pourquoi-apprendre-javascript">Pourquoi apprendre JavaScript ?</h2>
<p><strong>JavaScript est le seul langage que les navigateurs savent exécuter.</strong> Dès
qu&#39;une page web réagit à un clic, vérifie un formulaire ou se met à jour sans
recharger, c&#39;est du JavaScript. Il tourne aussi côté serveur grâce à
<strong>Node.js</strong>, un peu comme PHP.</p>
<p>Et <strong>TypeScript, c&#39;est du JavaScript auquel on ajoute des types</strong>. Tout ce que
vous apprenez ici servira tel quel en TypeScript. C&#39;est pour ça qu&#39;on commence
par là.</p>
<p>Vous connaissez déjà PHP : bonne nouvelle, les <strong>idées</strong> sont les mêmes
(variables, conditions, boucles, fonctions). Ce parcours se concentre sur ce
qui <strong>change</strong>.</p>
<h2 id="afficher-une-valeur-console-log">Afficher une valeur : <code>console.log</code></h2>
<p>En PHP, on affiche avec <code>echo</code> ou <code>var_dump</code>. En JavaScript, on utilise
<code>console.log(...)</code>. Sur ce site, le résultat apparaît dans le panneau
<strong>Console</strong>, sous l&#39;éditeur.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Bonjour !&quot;</span>);            <span class="hljs-comment">// affiche : Bonjour !</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Total :&quot;</span>, <span class="hljs-number">42</span>);          <span class="hljs-comment">// plusieurs valeurs, séparées par un espace</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">2</span> + <span class="hljs-number">3</span>);                  <span class="hljs-comment">// affiche : 5</span></code></pre>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Une instruction se termine par un point-virgule <code>;</code>, comme en PHP.
JavaScript tolère qu&#39;on l&#39;oublie, mais prenez l&#39;habitude de le mettre.</p>
</aside>
<h2 id="les-variables-let-et-const">Les variables : <code>let</code> et <code>const</code></h2>
<p>En PHP, une variable commence par <code>$</code>. En JavaScript, <strong>pas de <code>$</code></strong>, mais on
<strong>déclare</strong> la variable avec un mot-clé :</p>
<ul>
<li><code>const</code> : la variable ne sera <strong>jamais réassignée</strong> (une « constante ») ;</li>
<li><code>let</code> : la variable <strong>pourra changer</strong> plus tard.</li>
</ul>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> appName = <span class="hljs-string">&quot;TaskFlow&quot;</span>;   <span class="hljs-comment">// ne changera jamais</span>
<span class="hljs-keyword">let</span> score = <span class="hljs-number">0</span>;                <span class="hljs-comment">// va évoluer</span>
score = score + <span class="hljs-number">10</span>;           <span class="hljs-comment">// ✅ autorisé avec let</span>

appName = <span class="hljs-string">&quot;Autre&quot;</span>;            <span class="hljs-comment">// ❌ TypeError: Assignment to constant variable.</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p></p>
<table>
<thead>
<tr>
<th>PHP</th>
<th>JavaScript</th>
</tr>
</thead>
<tbody><tr>
<td><code>$score = 0;</code></td>
<td><code>let score = 0;</code></td>
</tr>
<tr>
<td><code>define(&#39;APP&#39;, &#39;TaskFlow&#39;);</code> ou <code>const APP = ...</code></td>
<td><code>const appName = &quot;TaskFlow&quot;;</code></td>
</tr>
<tr>
<td><code>echo $score;</code></td>
<td><code>console.log(score);</code></td>
</tr>
</tbody></table>
<p>En JavaScript, on nomme les variables en <strong>camelCase</strong> : <code>taskTitle</code>,
<code>isDone</code>, <code>maxPriority</code>.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Utilisez <strong><code>const</code> par défaut</strong>, et <code>let</code> seulement quand la valeur doit
changer. Le code est plus facile à comprendre : on sait d&#39;un coup d&#39;œil ce
qui bouge. (Il existe un ancien mot-clé, <code>var</code> : ne l&#39;utilisez plus.)</p>
</aside>
<h2 id="les-types-de-base">Les types de base</h2>
<p>Chaque valeur a un <strong>type</strong>. L&#39;opérateur <code>typeof</code> permet de le connaître :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-keyword">typeof</span> <span class="hljs-number">42</span>);          <span class="hljs-comment">// &quot;number&quot;    (un nombre)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-keyword">typeof</span> <span class="hljs-number">3.14</span>);        <span class="hljs-comment">// &quot;number&quot;    (pas de différence int/float !)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-keyword">typeof</span> <span class="hljs-string">&quot;café&quot;</span>);      <span class="hljs-comment">// &quot;string&quot;    (du texte)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-keyword">typeof</span> <span class="hljs-literal">true</span>);        <span class="hljs-comment">// &quot;boolean&quot;   (vrai ou faux)</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-keyword">typeof</span> <span class="hljs-literal">undefined</span>);   <span class="hljs-comment">// &quot;undefined&quot; (pas de valeur)</span></code></pre>
<table>
<thead>
<tr>
<th>Type</th>
<th>Exemples</th>
<th>Remarque</th>
</tr>
</thead>
<tbody><tr>
<td><code>number</code></td>
<td><code>42</code>, <code>-3</code>, <code>3.14</code></td>
<td>Un seul type pour les entiers et les décimaux (PHP en a deux : <code>int</code> et <code>float</code>).</td>
</tr>
<tr>
<td><code>string</code></td>
<td><code>&quot;texte&quot;</code>, <code>&#39;texte&#39;</code>, <code>\`texte\`</code></td>
<td>Trois façons d&#39;écrire du texte.</td>
</tr>
<tr>
<td><code>boolean</code></td>
<td><code>true</code>, <code>false</code></td>
<td>Comme en PHP.</td>
</tr>
<tr>
<td><code>undefined</code></td>
<td><code>undefined</code></td>
<td>Une variable déclarée mais sans valeur.</td>
</tr>
<tr>
<td><code>null</code></td>
<td><code>null</code></td>
<td>« Aucune valeur », mise <strong>volontairement</strong>.</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">let</span> notes;                 <span class="hljs-comment">// déclarée sans valeur</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(notes);        <span class="hljs-comment">// undefined</span>
<span class="hljs-keyword">let</span> deadline = <span class="hljs-literal">null</span>;       <span class="hljs-comment">// « pas d&#x27;échéance », choisi exprès</span></code></pre>
<h2 id="assembler-du-texte">Assembler du texte</h2>
<p>Il y a deux méthodes. La plus moderne est le <strong>gabarit</strong> (<em>template literal</em>),
écrit entre accents graves <code>\`</code> (touches <strong>AltGr + 7</strong> sur un clavier
français). On y insère une valeur avec <code>\${...}</code> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> name = <span class="hljs-string">&quot;Ada&quot;</span>;
<span class="hljs-keyword">const</span> tasks = <span class="hljs-number">3</span>;
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">\`Bonjour <span class="hljs-subst">\${name}</span>, vous avez <span class="hljs-subst">\${tasks}</span> tâches.\`</span>);
<span class="hljs-comment">// Bonjour Ada, vous avez 3 tâches.</span></code></pre>
<p>L&#39;autre méthode est la <strong>concaténation</strong>, avec le signe <code>+</code> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Bonjour &quot;</span> + name + <span class="hljs-string">&quot; !&quot;</span>);   <span class="hljs-comment">// Bonjour Ada !</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>En PHP, on concatène avec un point <code>.</code> ; en JavaScript, avec <code>+</code>.</strong> Et <code>+</code>
sert AUSSI à additionner. Si l&#39;un des deux côtés est du texte, JavaScript
colle au lieu d&#39;additionner :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-number">5</span> + <span class="hljs-number">1</span>);     <span class="hljs-comment">// 6</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;5&quot;</span> + <span class="hljs-number">1</span>);   <span class="hljs-comment">// &quot;51&quot;  ← du texte collé, pas une addition !</span></code></pre>
<p>C&#39;est l&#39;un des bugs les plus fréquents en JavaScript, et l&#39;une des raisons
d&#39;exister de TypeScript.</p>
</aside>
<h2 id="une-premiere-fonction">Une première fonction</h2>
<p>Les fonctions seront détaillées dans la leçon 4, mais vous en aurez besoin
dès maintenant. Bonne nouvelle : elles s&#39;écrivent <strong>presque comme en PHP</strong>,
sans les <code>$</code> :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">// Déclaration : nom, paramètres entre parenthèses, corps entre accolades</span>
<span class="hljs-keyword">function</span> <span class="hljs-title function_">greet</span>(<span class="hljs-params">name</span>) {
  <span class="hljs-keyword">return</span> <span class="hljs-string">\`Bonjour <span class="hljs-subst">\${name}</span> !\`</span>;   <span class="hljs-comment">// return renvoie le résultat</span>
}

<span class="hljs-comment">// Appel</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">greet</span>(<span class="hljs-string">&quot;Ada&quot;</span>));      <span class="hljs-comment">// Bonjour Ada !</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>En PHP : <code>function greet($name) { return &quot;Bonjour $name !&quot;; }</code>.
En JavaScript : même chose sans <code>$</code>, et avec un gabarit <code>\`\${name}\`</code>
au lieu de <code>&quot;$name&quot;</code>.</p>
</aside>
<h2 id="pieges-courants">Pièges courants</h2>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Oublier <code>let</code> ou <code>const</code>.</strong> Sur ce site (et dans tout code moderne, en
« mode strict »), écrire <code>total = 5;</code> sans avoir déclaré <code>total</code> provoque
l&#39;erreur <code>ReferenceError: total is not defined</code>.</p>
</aside>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Les décimaux ne sont pas exacts.</strong> <code>0.1 + 0.2</code> donne <code>0.30000000000000004</code>.
C&#39;est vrai dans presque tous les langages (PHP aussi). Pour de l&#39;argent, on
calcule en centimes (nombres entiers).</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>console.log(...)</code> affiche des valeurs (l&#39;équivalent de <code>echo</code>).</li>
<li><code>const</code> pour une valeur qui ne change pas, <code>let</code> sinon. Pas de <code>$</code>, pas de <code>var</code>.</li>
<li>Types de base : <code>number</code>, <code>string</code>, <code>boolean</code>, <code>undefined</code>, <code>null</code> ; <code>typeof</code> les révèle.</li>
<li>Gabarits <code>\`Bonjour \${nom}\`</code> pour assembler du texte ; attention, <code>+</code> colle le texte.</li>
<li><code>function nom(param) { return ...; }</code> : comme en PHP, sans <code>$</code>.</li>
</ul>
</aside>
`,exercise:{number:1,title:`La fiche d'une tâche TaskFlow`,type:`exercise`,hints:[`<p>Une constante se déclare ainsi : <code>const nom = valeur;</code>. Un nombre s&#39;écrit
<strong>sans</strong> guillemets : <code>2</code>, et non <code>&quot;2&quot;</code>.</p>
`,"<p>Il manque la parenthèse fermante dans le texte renvoyé. Plus simple : un\ngabarit, <code>`${title} (priorité ${priority})`</code>.</p>\n",`<p>« Assignment to constant variable » : on essaie de modifier une <code>const</code>.
Une valeur qui change se déclare avec <code>let</code>.</p>
`],storyHtml:`<p>Bienvenue dans <strong>TaskFlow</strong>, une application de gestion de tâches. C&#39;est le
fil rouge de tout le parcours : vous allez la construire leçon après leçon,
d&#39;abord en JavaScript, puis vous la « typerez » en TypeScript.</p>
<p>Première mission : décrire une tâche avec des variables, et réparer un
compteur qui refuse d&#39;augmenter.</p>
`,instructionsHtml:`<ol>
<li>Déclarez une <strong>constante</strong> <code>appName</code> qui vaut <code>&quot;TaskFlow&quot;</code>.</li>
<li>Déclarez les variables <code>taskTitle</code> (le texte <code>&quot;Acheter du café&quot;</code>),
<code>taskPriority</code> (le <strong>nombre</strong> <code>2</code>) et <code>isDone</code> (le booléen <code>false</code>).</li>
<li>Corrigez la fonction <code>describeTask</code> : <code>describeTask(&quot;Réviser&quot;, 1)</code> doit
renvoyer exactement <code>&quot;Réviser (priorité 1)&quot;</code>.</li>
<li>Le compteur <code>taskCount</code> doit passer de <code>0</code> à <code>1</code>, mais le programme
plante : lisez le message d&#39;erreur dans la console et corrigez.</li>
</ol>
<p>Cliquez sur <strong>Exécuter</strong> pour voir la console, puis sur <strong>Vérifier</strong> pour
lancer les tests.</p>
`,solutionNotesHtml:`<ul>
<li><code>const</code> pour <code>appName</code>, qui ne changera jamais ; <code>let</code> pour les données de
la tâche, qui pourront évoluer (on cochera la tâche plus tard).</li>
<li>Le gabarit <code>\`\${title} (priorité \${priority})\`</code> est plus lisible que la
concaténation avec <code>+</code>, et évite d&#39;oublier un espace ou une parenthèse.</li>
<li><code>taskCount</code> change de valeur : il faut <code>let</code>. Avec <code>const</code>, JavaScript lève
une <strong>TypeError</strong> dès qu&#39;on tente de le modifier.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — version JavaScript, premier fichier.

// 1. Déclarez la constante appName ici :


// 2. Déclarez les variables taskTitle, taskPriority et isDone ici :


// 3. Corrigez la fonction : describeTask("Réviser", 1) doit renvoyer
//    "Réviser (priorité 1)"
function describeTask(title, priority) {
  return title + " (priorité " + priority;
}

// 4. Ce compteur doit augmenter… mais quelque chose cloche !
const taskCount = 0;
taskCount = taskCount + 1;

console.log(\`Bienvenue dans \${appName} !\`);
console.log(describeTask(taskTitle, taskPriority));
console.log("Nombre de tâches :", taskCount);
`,solution:`// TaskFlow — version JavaScript, premier fichier (corrigé).

// 1. const : le nom de l'application ne changera jamais.
const appName = "TaskFlow";

// 2. let : les informations de la tâche pourront évoluer.
let taskTitle = "Acheter du café";
let taskPriority = 2;      // un nombre : pas de guillemets
let isDone = false;        // un booléen

// 3. Un gabarit \`...\${}...\` : lisible, et impossible d'oublier la parenthèse.
function describeTask(title, priority) {
  return \`\${title} (priorité \${priority})\`;
}

// 4. taskCount change de valeur : il faut let, et non const.
let taskCount = 0;
taskCount = taskCount + 1;

console.log(\`Bienvenue dans \${appName} !\`);
console.log(describeTask(taskTitle, taskPriority));
console.log("Nombre de tâches :", taskCount);
`,tests:`// Tests automatiques de l'exercice 1 (bouton « Vérifier »).

test('appName vaut "TaskFlow"', () => {
  expect(appName).toBe("TaskFlow");
});

test('taskTitle vaut "Acheter du café"', () => {
  expect(taskTitle).toBe("Acheter du café");
});

test("taskPriority est le nombre 2 (et pas le texte \\"2\\")", () => {
  expect(typeof taskPriority).toBe("number");
  expect(taskPriority).toBe(2);
});

test("isDone est le booléen false", () => {
  expect(isDone).toBe(false);
});

test("describeTask construit la description", () => {
  expect(describeTask("Réviser", 1)).toBe("Réviser (priorité 1)");
  expect(describeTask("Sport", 3)).toBe("Sport (priorité 3)");
});

test("taskCount est passé à 1", () => {
  expect(taskCount).toBe(1);
});

// En dernier : ce test essaie de modifier appName, ce qui doit échouer.
test("appName est bien une constante (impossible à modifier)", () => {
  expect(() => {
    appName = "Autre chose";
  }).toThrow();
});
`,files:[],page:null},data:null}};export{e as default};