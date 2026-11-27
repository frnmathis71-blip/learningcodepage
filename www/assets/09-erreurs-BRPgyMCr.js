var e={summary:{number:9,title:`Gérer les erreurs`,chapter:`Programmation orientée objet et robustesse`,description:`throw, try / catch / finally, erreurs personnalisées, et quand renvoyer plutôt que lever.`,concepts:[`js.throw`,`js.try-catch`,`js.finally`,`js.custom-errors`,`js.error-handling-strategy`],items:[],requires:[`08-classes`],estimatedMinutes:35,track:`programmation/javascript`,slug:`09-erreurs`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Des saisies qui ne cassent plus rien`,exerciseType:`exercise`},html:`<h2 id="pourquoi-gerer-les-erreurs">Pourquoi gérer les erreurs ?</h2>
<p>Un programme rencontre forcément des situations anormales : un titre vide,
un fichier JSON abîmé, un serveur qui ne répond pas. Deux mauvaises réactions
sont possibles : <strong>planter</strong> (l&#39;utilisateur voit une page blanche), ou
<strong>ignorer</strong> le problème (les données deviennent fausses en silence). Gérer
les erreurs, c&#39;est <strong>signaler</strong> clairement le problème à l&#39;endroit où il est
détecté, et le <strong>traiter</strong> à l&#39;endroit où on sait quoi faire.</p>
<h2 id="lever-une-erreur-throw">Lever une erreur : <code>throw</code></h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">validateTitle</span>(<span class="hljs-params">title</span>) {
  <span class="hljs-keyword">if</span> (title.<span class="hljs-title function_">trim</span>() === <span class="hljs-string">&quot;&quot;</span>) {
    <span class="hljs-keyword">throw</span> <span class="hljs-keyword">new</span> <span class="hljs-title class_">Error</span>(<span class="hljs-string">&quot;Le titre est obligatoire&quot;</span>);   <span class="hljs-comment">// arrête la fonction immédiatement</span>
  }
  <span class="hljs-keyword">return</span> title.<span class="hljs-title function_">trim</span>();
}</code></pre>
<p><code>throw</code> interrompt la fonction <strong>et toutes celles qui l&#39;ont appelée</strong>,
jusqu&#39;à ce qu&#39;un <code>try/catch</code> attrape l&#39;erreur. S&#39;il n&#39;y en a aucun, le
programme s&#39;arrête (c&#39;est le message rouge « Erreur à l&#39;exécution »).</p>
<h2 id="attraper-une-erreur-try-catch-finally">Attraper une erreur : <code>try</code> / <code>catch</code> / <code>finally</code></h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">try</span> {
  <span class="hljs-keyword">const</span> title = <span class="hljs-title function_">validateTitle</span>(<span class="hljs-string">&quot;   &quot;</span>);
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Titre valide :&quot;</span>, title);   <span class="hljs-comment">// jamais exécuté</span>
} <span class="hljs-keyword">catch</span> (error) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Problème :&quot;</span>, error.<span class="hljs-property">message</span>); <span class="hljs-comment">// Problème : Le titre est obligatoire</span>
} <span class="hljs-keyword">finally</span> {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Toujours exécuté, erreur ou pas&quot;</span>);
}</code></pre>
<ul>
<li><code>try</code> : le code « risqué » ;</li>
<li><code>catch (error)</code> : exécuté seulement si une erreur est levée ; <code>error.message</code> contient le message ;</li>
<li><code>finally</code> (facultatif) : exécuté <strong>dans tous les cas</strong> (fermer un chargement, une connexion…).</li>
</ul>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Exactement le même fonctionnement qu&#39;en PHP : <code>throw new Exception(&quot;…&quot;)</code>
devient <code>throw new Error(&quot;…&quot;)</code>, et <code>$e-&gt;getMessage()</code> devient
<code>error.message</code>. Différence : en JavaScript, un seul <code>catch</code> (pas de
<code>catch (TypeError $e)</code> par type) : on teste le type dans le bloc.</p>
</aside>
<h2 id="des-erreurs-personnalisees">Des erreurs personnalisées</h2>
<p>Pour distinguer les erreurs « attendues » (une saisie invalide) des bugs, on
crée ses propres classes d&#39;erreur en <strong>héritant</strong> d&#39;<code>Error</code> (leçon 8) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">class</span> <span class="hljs-title class_">ValidationError</span> <span class="hljs-keyword">extends</span> <span class="hljs-title class_ inherited__">Error</span> {
  <span class="hljs-title function_">constructor</span>(<span class="hljs-params">message</span>) {
    <span class="hljs-variable language_">super</span>(message);
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">name</span> = <span class="hljs-string">&quot;ValidationError&quot;</span>;
  }
}

<span class="hljs-keyword">try</span> {
  <span class="hljs-keyword">throw</span> <span class="hljs-keyword">new</span> <span class="hljs-title class_">ValidationError</span>(<span class="hljs-string">&quot;Titre trop long&quot;</span>);
} <span class="hljs-keyword">catch</span> (error) {
  <span class="hljs-keyword">if</span> (error <span class="hljs-keyword">instanceof</span> <span class="hljs-title class_">ValidationError</span>) {
    <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Saisie à corriger :&quot;</span>, error.<span class="hljs-property">message</span>);  <span class="hljs-comment">// on prévient l&#x27;utilisateur</span>
  } <span class="hljs-keyword">else</span> {
    <span class="hljs-keyword">throw</span> error;    <span class="hljs-comment">// autre chose (un bug ?) : on ne l&#x27;avale pas, on le relance</span>
  }
}</code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Un <code>catch</code> vide</strong> (<code>catch (e) {}</code>) fait disparaître les erreurs, y compris
les vrais bugs : le programme continue avec des données fausses, et vous ne
saurez jamais pourquoi. Traitez l&#39;erreur, affichez-la, ou relancez-la.</p>
</aside>
<h2 id="des-erreurs-venues-du-langage">Des erreurs venues du langage</h2>
<p>Certaines fonctions lèvent elles-mêmes des erreurs. La plus courante :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">try</span> {
  <span class="hljs-title class_">JSON</span>.<span class="hljs-title function_">parse</span>(<span class="hljs-string">&quot;{ pas du json }&quot;</span>);
} <span class="hljs-keyword">catch</span> (error) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(error.<span class="hljs-property">name</span>);   <span class="hljs-comment">// SyntaxError</span>
}</code></pre>
<h2 id="lever-ou-renvoyer">Lever ou renvoyer ?</h2>
<p>Lever une erreur n&#39;est pas toujours le meilleur choix. Une règle simple :</p>
<table>
<thead>
<tr>
<th>Situation</th>
<th>Réaction</th>
</tr>
</thead>
<tbody><tr>
<td>Un cas <strong>anormal</strong>, que l&#39;appelant doit traiter (donnée invalide, serveur en panne)</td>
<td><code>throw</code></td>
</tr>
<tr>
<td>Un cas <strong>normal</strong> (une recherche sans résultat)</td>
<td>renvoyer <code>undefined</code>, <code>null</code> ou <code>[]</code></td>
</tr>
<tr>
<td>On veut tout traiter sans <code>try</code> chez l&#39;appelant</td>
<td>renvoyer un objet <code>{ ok: true, value }</code> / <code>{ ok: false, error }</code></td>
</tr>
</tbody></table>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>throw new Error(&quot;message&quot;)</code> arrête l&#39;exécution jusqu&#39;au <code>catch</code> le plus proche.</li>
<li><code>try { … } catch (error) { … } finally { … }</code> ; le message est dans <code>error.message</code>.</li>
<li>Erreurs personnalisées : <code>class XError extends Error</code>, puis <code>instanceof</code> dans le <code>catch</code>.</li>
<li>Jamais de <code>catch</code> vide : on traite, on affiche ou on relance.</li>
</ul>
</aside>
`,exercise:{number:9,title:`Des saisies qui ne cassent plus rien`,type:`exercise`,hints:[`<p><code>class ValidationError extends Error { constructor(message) { super(message); this.name = &quot;ValidationError&quot;; } }</code></p>
`,`<p><code>parseTasks</code> : <code>try { return JSON.parse(json); } catch (error) { return []; }</code>.</p>
`,`<p><code>tryAddTask</code> : appelez <code>validateTitle</code> dans un <code>try</code>. Dans le <code>catch</code>,
<code>if (error instanceof ValidationError) return { ok: false, tasks, error: error.message };</code>
sinon <code>throw error;</code>.</p>
`],storyHtml:`<p>Un utilisateur a ajouté une tâche de 300 caractères, un autre une tâche vide,
et un fichier de sauvegarde abîmé a fait planter TaskFlow au démarrage. Il
est temps de rendre l&#39;application <strong>robuste</strong>.</p>
`,instructionsHtml:`<ol>
<li>Créez une classe <code>ValidationError</code> qui hérite d&#39;<code>Error</code>, avec
<code>this.name = &quot;ValidationError&quot;</code>.</li>
<li><code>validateTitle(title)</code> renvoie le titre nettoyé (<code>trim()</code>), mais <strong>lève</strong>
une <code>ValidationError</code> :<ul>
<li><code>&quot;Le titre est obligatoire&quot;</code> s&#39;il est vide ;</li>
<li><code>&quot;Le titre ne doit pas dépasser 50 caractères&quot;</code> s&#39;il est trop long.</li>
</ul>
</li>
<li><code>parseTasks(json)</code> renvoie le tableau lu avec <code>JSON.parse</code>, ou un
tableau <strong>vide</strong> si le JSON est invalide (sans planter).</li>
<li><code>tryAddTask(tasks, title)</code> ne lève jamais d&#39;erreur. Elle renvoie :<ul>
<li><code>{ ok: true, tasks: [...tasks, title nettoyé] }</code> si le titre est valide ;</li>
<li><code>{ ok: false, tasks, error: &quot;message&quot; }</code> pour une <code>ValidationError</code> ;</li>
<li>et <strong>relance</strong> toute autre erreur (ce serait un bug).</li>
</ul>
</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>validateTitle</code> <strong>signale</strong> le problème (throw) ; <code>tryAddTask</code> le
<strong>traite</strong> (catch) et le transforme en résultat <code>{ ok, error }</code> facile à
afficher dans l&#39;interface.</li>
<li>Relancer les erreurs inconnues évite de cacher de vrais bugs.</li>
<li><code>parseTasks</code> illustre une erreur « venue du langage » : <code>JSON.parse</code> lève
une <code>SyntaxError</code> sur un texte invalide.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — des saisies qui ne cassent plus rien.

// 1. Erreur personnalisée
class ValidationError {
  // À compléter : hériter d'Error, définir name
}

// 2. Titre nettoyé, ou ValidationError
function validateTitle(title) {
  if (title === "") {
    return "";
  }
  return title.trim();
}

// 3. Tableau lu depuis le JSON, ou [] si le JSON est invalide
function parseTasks(json) {
  return JSON.parse(json);
}

// 4. { ok: true, tasks } ou { ok: false, tasks, error }
function tryAddTask(tasks, title) {
  // À compléter…
}

console.log(parseTasks('["Lire", "Coder"]'));
console.log(parseTasks("{ fichier abîmé"));
`,solution:`// TaskFlow — des saisies qui ne cassent plus rien (corrigé).

// 1. Hérite d'Error : on garde message et la pile d'appels, on précise le nom.
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

// 2. On SIGNALE le problème là où on le détecte.
function validateTitle(title) {
  const clean = title.trim();
  if (clean === "") {
    throw new ValidationError("Le titre est obligatoire");
  }
  if (clean.length > 50) {
    throw new ValidationError("Le titre ne doit pas dépasser 50 caractères");
  }
  return clean;
}

// 3. JSON.parse lève une SyntaxError sur un texte invalide : on la traite ici.
function parseTasks(json) {
  try {
    return JSON.parse(json);
  } catch (error) {
    console.warn("Sauvegarde illisible, on repart d'une liste vide :", error.message);
    return [];
  }
}

// 4. On TRAITE l'erreur attendue ; on relance les autres (ce seraient des bugs).
function tryAddTask(tasks, title) {
  try {
    const clean = validateTitle(title);
    return { ok: true, tasks: [...tasks, clean] };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { ok: false, tasks, error: error.message };
    }
    throw error;
  }
}

console.log(parseTasks('["Lire", "Coder"]'));
console.log(parseTasks("{ fichier abîmé"));
`,tests:`// Tests automatiques de l'exercice 9.

test("ValidationError hérite d'Error", () => {
  const e = new ValidationError("oups");
  expect(e instanceof Error).toBe(true);
  expect(e.name).toBe("ValidationError");
  expect(e.message).toBe("oups");
});

test("validateTitle renvoie le titre nettoyé", () => {
  expect(validateTitle("  Lire  ")).toBe("Lire");
});

test("validateTitle refuse un titre vide (même avec des espaces)", () => {
  expect(() => validateTitle("")).toThrow("Le titre est obligatoire");
  expect(() => validateTitle("   ")).toThrow("Le titre est obligatoire");
});

test("validateTitle refuse un titre de plus de 50 caractères", () => {
  expect(() => validateTitle("x".repeat(51))).toThrow("50 caractères");
  expect(validateTitle("x".repeat(50))).toHaveLength(50);
});

test("validateTitle lève bien une ValidationError", () => {
  let caught = null;
  try {
    validateTitle("");
  } catch (e) {
    caught = e;
  }
  expect(caught instanceof ValidationError).toBe(true);
});

test("parseTasks lit un JSON valide", () => {
  expect(parseTasks('["Lire", "Coder"]')).toEqual(["Lire", "Coder"]);
});

test("parseTasks renvoie [] pour un JSON invalide, sans planter", () => {
  expect(parseTasks("{ abîmé")).toEqual([]);
});

test("tryAddTask : titre valide", () => {
  expect(tryAddTask(["Lire"], " Coder ")).toEqual({ ok: true, tasks: ["Lire", "Coder"] });
});

test("tryAddTask : titre invalide → ok: false et message", () => {
  const r = tryAddTask(["Lire"], "  ");
  expect(r.ok).toBe(false);
  expect(r.tasks).toEqual(["Lire"]);
  expect(r.error).toBe("Le titre est obligatoire");
});

test("tryAddTask relance les erreurs qui ne sont pas des ValidationError", () => {
  // title n'est pas une chaîne : title.trim() lève une TypeError (un « bug »)
  expect(() => tryAddTask([], 42)).toThrow();
});
`,files:[],page:null},data:null}};export{e as default};