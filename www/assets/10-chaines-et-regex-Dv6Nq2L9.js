var e={summary:{number:10,title:`Chaînes de caractères et expressions régulières`,chapter:`Programmation orientée objet et robustesse`,description:`Découper, chercher, remplacer du texte, et premiers pas avec les expressions régulières.`,concepts:[`js.string-methods`,`js.split-join`,`js.slice`,`js.replace`,`js.regex-basics`,`js.normalize`],items:[],requires:[`09-erreurs`],estimatedMinutes:40,track:`programmation/javascript`,slug:`10-chaines-et-regex`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Des tâches bien écrites`,exerciseType:`exercise`},html:`<h2 id="pourquoi-c-39-est-important">Pourquoi c&#39;est important</h2>
<p>Une grande partie du travail d&#39;un développeur web consiste à <strong>manipuler du
texte</strong> : nettoyer une saisie, créer une URL à partir d&#39;un titre, repérer des
mots-clés, vérifier un format d&#39;e-mail ou de durée. JavaScript fournit des
méthodes très pratiques, et un outil puissant : les <strong>expressions
régulières</strong>.</p>
<h2 id="les-methodes-essentielles">Les méthodes essentielles</h2>
<p>Une chaîne est <strong>immuable</strong> : aucune méthode ne la modifie, elles renvoient
toutes une <strong>nouvelle</strong> chaîne.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> s = <span class="hljs-string">&quot;  Réviser JavaScript  &quot;</span>;

s.<span class="hljs-title function_">trim</span>();                    <span class="hljs-comment">// &quot;Réviser JavaScript&quot;     enlève les espaces aux extrémités</span>
s.<span class="hljs-title function_">trim</span>().<span class="hljs-title function_">toLowerCase</span>();      <span class="hljs-comment">// &quot;réviser javascript&quot;</span>
s.<span class="hljs-title function_">includes</span>(<span class="hljs-string">&quot;Java&quot;</span>);          <span class="hljs-comment">// true</span>
s.<span class="hljs-title function_">trim</span>().<span class="hljs-title function_">startsWith</span>(<span class="hljs-string">&quot;Rév&quot;</span>);  <span class="hljs-comment">// true</span>
s.<span class="hljs-title function_">trim</span>().<span class="hljs-property">length</span>;             <span class="hljs-comment">// 18</span>

<span class="hljs-string">&quot;TaskFlow&quot;</span>.<span class="hljs-title function_">slice</span>(<span class="hljs-number">0</span>, <span class="hljs-number">4</span>);      <span class="hljs-comment">// &quot;Task&quot;   de l&#x27;indice 0 (inclus) à 4 (exclu)</span>
<span class="hljs-string">&quot;TaskFlow&quot;</span>.<span class="hljs-title function_">slice</span>(-<span class="hljs-number">4</span>);        <span class="hljs-comment">// &quot;Flow&quot;   indice négatif = depuis la fin</span>
<span class="hljs-string">&quot;lire,coder,courir&quot;</span>.<span class="hljs-title function_">split</span>(<span class="hljs-string">&quot;,&quot;</span>);      <span class="hljs-comment">// [ &quot;lire&quot;, &quot;coder&quot;, &quot;courir&quot; ]</span>
[<span class="hljs-string">&quot;lire&quot;</span>, <span class="hljs-string">&quot;coder&quot;</span>].<span class="hljs-title function_">join</span>(<span class="hljs-string">&quot; + &quot;</span>);       <span class="hljs-comment">// &quot;lire + coder&quot;</span>
<span class="hljs-string">&quot;a-b-c&quot;</span>.<span class="hljs-title function_">replaceAll</span>(<span class="hljs-string">&quot;-&quot;</span>, <span class="hljs-string">&quot; &quot;</span>);        <span class="hljs-comment">// &quot;a b c&quot;</span>
<span class="hljs-string">&quot;5&quot;</span>.<span class="hljs-title function_">padStart</span>(<span class="hljs-number">3</span>, <span class="hljs-string">&quot;0&quot;</span>);                <span class="hljs-comment">// &quot;005&quot;</span>
<span class="hljs-string">&quot;ab&quot;</span>.<span class="hljs-title function_">repeat</span>(<span class="hljs-number">3</span>);                      <span class="hljs-comment">// &quot;ababab&quot;</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p></p>
<table>
<thead>
<tr>
<th>PHP</th>
<th>JavaScript</th>
</tr>
</thead>
<tbody><tr>
<td><code>strlen($s)</code></td>
<td><code>s.length</code></td>
</tr>
<tr>
<td><code>strtolower($s)</code>, <code>trim($s)</code></td>
<td><code>s.toLowerCase()</code>, <code>s.trim()</code></td>
</tr>
<tr>
<td><code>str_contains($s, &quot;x&quot;)</code></td>
<td><code>s.includes(&quot;x&quot;)</code></td>
</tr>
<tr>
<td><code>substr($s, 0, 4)</code></td>
<td><code>s.slice(0, 4)</code></td>
</tr>
<tr>
<td><code>explode(&quot;,&quot;, $s)</code> / <code>implode(&quot;,&quot;, $t)</code></td>
<td><code>s.split(&quot;,&quot;)</code> / <code>t.join(&quot;,&quot;)</code></td>
</tr>
<tr>
<td><code>str_replace(&quot;-&quot;, &quot; &quot;, $s)</code></td>
<td><code>s.replaceAll(&quot;-&quot;, &quot; &quot;)</code></td>
</tr>
<tr>
<td><code>preg_match(&#39;/\\d+/&#39;, $s)</code></td>
<td><code>/\\d+/.test(s)</code></td>
</tr>
</tbody></table>
</aside>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>replace(&quot;-&quot;, &quot; &quot;)</code> ne remplace que la <strong>première</strong> occurrence. Pour toutes :
<code>replaceAll</code>, ou une expression régulière avec le drapeau <code>g</code>.</p>
</aside>
<h2 id="les-expressions-regulieres">Les expressions régulières</h2>
<p>Une <strong>expression régulière</strong> (regex) décrit un <strong>motif</strong> de texte. Elle
s&#39;écrit entre deux barres obliques : <code>/motif/drapeaux</code>.</p>
<table>
<thead>
<tr>
<th>Motif</th>
<th>Signification</th>
<th>Exemple</th>
</tr>
</thead>
<tbody><tr>
<td><code>\\d</code></td>
<td>un chiffre</td>
<td><code>/\\d/</code> trouve « 7 » dans « P7 »</td>
</tr>
<tr>
<td><code>\\w</code></td>
<td>une lettre (sans accent), un chiffre ou <code>_</code></td>
<td></td>
</tr>
<tr>
<td><code>\\s</code></td>
<td>un espace (ou tabulation, retour à la ligne)</td>
<td></td>
</tr>
<tr>
<td><code>+</code></td>
<td>une fois ou plus</td>
<td><code>/\\d+/</code> : « 2026 »</td>
</tr>
<tr>
<td><code>*</code></td>
<td>zéro fois ou plus</td>
<td></td>
</tr>
<tr>
<td><code>?</code></td>
<td>facultatif</td>
<td><code>/https?/</code> : « http » ou « https »</td>
</tr>
<tr>
<td><code>^</code> et <code>$</code></td>
<td>début et fin du texte</td>
<td><code>/^\\d+$/</code> : uniquement des chiffres</td>
</tr>
<tr>
<td><code>[a-z]</code></td>
<td>un caractère de la liste</td>
<td><code>/[aeiou]/</code> : une voyelle</td>
</tr>
<tr>
<td><code>( … )</code></td>
<td>un <strong>groupe</strong>, qu&#39;on peut récupérer</td>
<td></td>
</tr>
</tbody></table>
<p>Drapeaux : <code>g</code> (toutes les occurrences), <code>i</code> (ignorer majuscules/minuscules).</p>
<pre class="code-block" data-lang="js"><code class="hljs">/^\\d{<span class="hljs-number">4</span>}-\\d{<span class="hljs-number">2</span>}-\\d{<span class="hljs-number">2</span>}$/.<span class="hljs-title function_">test</span>(<span class="hljs-string">&quot;2026-12-24&quot;</span>);     <span class="hljs-comment">// true : format AAAA-MM-JJ</span>
<span class="hljs-string">&quot;Tâche #travail #urgent&quot;</span>.<span class="hljs-title function_">match</span>(<span class="hljs-regexp">/#\\w+/g</span>);      <span class="hljs-comment">// [ &quot;#travail&quot;, &quot;#urgent&quot; ]</span>
<span class="hljs-string">&quot;  trop   d&#x27;espaces &quot;</span>.<span class="hljs-title function_">replace</span>(<span class="hljs-regexp">/\\s+/g</span>, <span class="hljs-string">&quot; &quot;</span>);   <span class="hljs-comment">// &quot; trop d&#x27;espaces &quot;</span>

<span class="hljs-comment">// Groupes : récupérer des morceaux</span>
<span class="hljs-keyword">const</span> m = <span class="hljs-string">&quot;1h30&quot;</span>.<span class="hljs-title function_">match</span>(<span class="hljs-regexp">/^(\\d+)h(\\d+)$/</span>);
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(m[<span class="hljs-number">1</span>], m[<span class="hljs-number">2</span>]);   <span class="hljs-comment">// &quot;1&quot; &quot;30&quot;   (m[0] est le texte entier)</span></code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Une regex illisible est une regex dangereuse. Gardez-les <strong>courtes</strong>,
commentez ce qu&#39;elles reconnaissent, et testez-les sur plusieurs exemples
(c&#39;est ce que font les tests de l&#39;exercice).</p>
</aside>
<h2 id="enlever-les-accents">Enlever les accents</h2>
<p>Pour fabriquer une adresse web (un <em>slug</em>) à partir d&#39;un titre, il faut
retirer les accents. Une astuce classique : <code>normalize(&quot;NFD&quot;)</code> sépare chaque
lettre de son accent, puis une regex supprime les accents.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-string">&quot;Réviser&quot;</span>.<span class="hljs-title function_">normalize</span>(<span class="hljs-string">&quot;NFD&quot;</span>).<span class="hljs-title function_">replace</span>(<span class="hljs-regexp">/[̀-ͯ]/g</span>, <span class="hljs-string">&quot;&quot;</span>);   <span class="hljs-comment">// &quot;Reviser&quot;</span></code></pre>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Les chaînes sont immuables : <code>trim</code>, <code>slice</code>, <code>replaceAll</code>… renvoient une nouvelle chaîne.</li>
<li><code>split</code> ↔ <code>join</code> passent de la chaîne au tableau et inversement.</li>
<li>Regex : <code>/motif/g</code> ; <code>test</code> (vrai/faux), <code>match</code> (trouver), <code>replace</code> (remplacer).</li>
<li><code>\\d</code> chiffre, <code>\\w</code> lettre, <code>\\s</code> espace, <code>+</code> « un ou plus », <code>( )</code> groupe à récupérer.</li>
</ul>
</aside>
`,exercise:{number:10,title:`Des tâches bien écrites`,type:`exercise`,hints:[`<p><code>slugify</code> : <code>normalize(&quot;NFD&quot;)</code>, retirer les accents (<code>/[̀-ͯ]/g</code>),
<code>toLowerCase()</code>, remplacer tout ce qui n&#39;est pas <code>[a-z0-9]</code> par <code>-</code> avec
<code>/[^a-z0-9]+/g</code>, puis enlever les tirets au bord avec <code>/^-|-$/g</code>.</p>
`,`<p><code>extractTags</code> : <code>text.match(/#(\\w+)/g)</code> renvoie <code>[&quot;#travail&quot;, &quot;#urgent&quot;]</code>
ou <code>null</code>. Utilisez <code>?? []</code> puis <code>map((t) =&gt; t.slice(1))</code>.</p>
`,`<p><code>parseDuration</code> : essayez <code>/^(\\d+)h(\\d*)$/</code> (heures + minutes facultatives),
puis <code>/^(\\d+)min$/</code>. <code>Number(&quot;&quot;)</code> vaut 0, et <code>Number(&quot;05&quot;)</code> vaut 5.</p>
`],storyHtml:`<p>TaskFlow s&#39;enrichit : chaque tâche aura une adresse web lisible, des
mots-clés <code>#travail</code>, et l&#39;utilisateur pourra taper une durée comme <code>1h30</code>.
Il faut des outils pour traiter tout ce texte.</p>
`,instructionsHtml:`<ol>
<li><code>slugify(title)</code> : <code>&quot;Réviser le JavaScript !&quot;</code> → <code>&quot;reviser-le-javascript&quot;</code>
(minuscules, sans accents, mots séparés par <strong>un seul</strong> tiret, aucun autre
caractère, pas de tiret au début ni à la fin).</li>
<li><code>extractTags(text)</code> : <code>&quot;Lire #travail et #urgent&quot;</code> → <code>[&quot;travail&quot;, &quot;urgent&quot;]</code>
(sans le <code>#</code>) ; <code>[]</code> s&#39;il n&#39;y en a pas.</li>
<li><code>truncate(text, max)</code> : si le texte dépasse <code>max</code> caractères, le couper
à <code>max - 1</code> caractères et ajouter <code>&quot;…&quot;</code> (le total fait donc <code>max</code>) ;
sinon le renvoyer tel quel.</li>
<li><code>parseDuration(text)</code> : <code>&quot;1h30&quot;</code> → <code>90</code>, <code>&quot;2h&quot;</code> → <code>120</code>, <code>&quot;45min&quot;</code> → <code>45</code>,
<code>&quot;1h05&quot;</code> → <code>65</code>. Tout autre format → <code>null</code>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>[^a-z0-9]+</code> : le <code>^</code> <strong>à l&#39;intérieur</strong> des crochets signifie « tout sauf ».
Le <code>+</code> regroupe plusieurs caractères interdits en un seul tiret.</li>
<li><code>match</code> avec <code>g</code> renvoie <code>null</code> quand il n&#39;y a rien : <code>?? []</code> évite une erreur.</li>
<li>Dans <code>parseDuration</code>, les groupes <code>( )</code> récupèrent les heures et les minutes ;
<code>^</code> et <code>$</code> refusent tout ce qui dépasse (« 1h30abc »).</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — des tâches bien écrites.

// 1. "Réviser le JavaScript !" → "reviser-le-javascript"
function slugify(title) {
  return title.toLowerCase().replace(" ", "-");
}

// 2. "Lire #travail et #urgent" → ["travail", "urgent"]
function extractTags(text) {
  return text.match(/#\\w+/g);
}

// 3. Couper avec « … » si le texte dépasse max caractères
function truncate(text, max) {
  // À compléter…
}

// 4. "1h30" → 90, "2h" → 120, "45min" → 45, sinon null
function parseDuration(text) {
  // À compléter…
}

console.log(slugify("Réviser le JavaScript !"));
console.log(extractTags("Lire #travail et #urgent"));
console.log(parseDuration("1h30"));
`,solution:`// TaskFlow — des tâches bien écrites (corrigé).

// 1. Accents retirés, minuscules, tout le reste devient un tiret unique.
function slugify(title) {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // retire les accents séparés par NFD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // tout ce qui n'est pas lettre/chiffre → un tiret
    .replace(/^-|-$/g, ""); // pas de tiret au début ni à la fin
}

// 2. match renvoie null s'il n'y a aucun résultat : ?? [] évite le plantage.
function extractTags(text) {
  return (text.match(/#\\w+/g) ?? []).map((tag) => tag.slice(1));
}

// 3. slice(0, max - 1) + "…" : le résultat fait exactement max caractères.
function truncate(text, max) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

// 4. Deux formats acceptés ; ^ et $ refusent tout caractère en trop.
function parseDuration(text) {
  const hours = text.match(/^(\\d+)h(\\d*)$/);
  if (hours) {
    return Number(hours[1]) * 60 + Number(hours[2]);
  }
  const minutes = text.match(/^(\\d+)min$/);
  if (minutes) {
    return Number(minutes[1]);
  }
  return null;
}

console.log(slugify("Réviser le JavaScript !"));
console.log(extractTags("Lire #travail et #urgent"));
console.log(parseDuration("1h30"));
`,tests:`// Tests automatiques de l'exercice 10.

test("slugify : minuscules, accents, tirets", () => {
  expect(slugify("Réviser le JavaScript !")).toBe("reviser-le-javascript");
  expect(slugify("Été  à   Kyoto")).toBe("ete-a-kyoto");
});

test("slugify : pas de tiret au début ni à la fin", () => {
  expect(slugify("  !Bonjour!  ")).toBe("bonjour");
  expect(slugify("TaskFlow 2.0")).toBe("taskflow-2-0");
});

test("extractTags renvoie les mots-clés sans #", () => {
  expect(extractTags("Lire #travail et #urgent")).toEqual(["travail", "urgent"]);
});

test("extractTags renvoie [] sans mot-clé", () => {
  expect(extractTags("Rien ici")).toEqual([]);
});

test("truncate coupe avec … et respecte la longueur max", () => {
  expect(truncate("Apprendre JavaScript", 10)).toBe("Apprendre…");
  expect(truncate("Apprendre JavaScript", 10)).toHaveLength(10);
});

test("truncate ne touche pas un texte assez court", () => {
  expect(truncate("Lire", 10)).toBe("Lire");
  expect(truncate("1234567890", 10)).toBe("1234567890");
});

test("parseDuration : formats acceptés", () => {
  expect(parseDuration("1h30")).toBe(90);
  expect(parseDuration("2h")).toBe(120);
  expect(parseDuration("1h05")).toBe(65);
  expect(parseDuration("45min")).toBe(45);
});

test("parseDuration : formats refusés → null", () => {
  expect(parseDuration("abc")).toBe(null);
  expect(parseDuration("1h30abc")).toBe(null);
  expect(parseDuration("")).toBe(null);
});
`,files:[],page:null},data:null}};export{e as default};