var e={summary:{number:12,title:`Closures et this`,chapter:`Programmation orientée objet et robustesse`,description:`Une fonction qui se souvient (closure), et les règles de this : méthode, callback, fonction fléchée, bind.`,concepts:[`js.closures`,`js.factory-functions`,`js.this-binding`,`js.arrow-this`,`js.bind`],items:[],requires:[`11-map-set-syntaxe-moderne`],estimatedMinutes:40,track:`programmation/javascript`,slug:`12-closures-et-this`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Le minuteur Pomodoro`,exerciseType:`exercise`},html:`<h2 id="pourquoi-c-39-est-important">Pourquoi c&#39;est important</h2>
<p>Ces deux notions n&#39;ont pas d&#39;équivalent direct en PHP, et ce sont les plus
grandes sources de bugs (et les questions préférées des entretiens
d&#39;embauche). Une fois comprises, elles expliquent une bonne partie du
comportement de JavaScript, en particulier des callbacks et des événements.</p>
<h2 id="les-closures-une-fonction-qui-se-souvient">Les closures : une fonction qui se souvient</h2>
<p>Une fonction <strong>garde l&#39;accès</strong> aux variables de l&#39;endroit où elle a été
<strong>créée</strong>, même après que cet endroit a fini de s&#39;exécuter. On appelle cela
une <strong>closure</strong> (fermeture).</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">createCounter</span>(<span class="hljs-params"></span>) {
  <span class="hljs-keyword">let</span> count = <span class="hljs-number">0</span>;                 <span class="hljs-comment">// variable locale à createCounter</span>
  <span class="hljs-keyword">return</span> <span class="hljs-function">() =&gt;</span> {
    count++;                     <span class="hljs-comment">// la fonction renvoyée « se souvient » de count</span>
    <span class="hljs-keyword">return</span> count;
  };
}

<span class="hljs-keyword">const</span> next = <span class="hljs-title function_">createCounter</span>();
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">next</span>());   <span class="hljs-comment">// 1</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">next</span>());   <span class="hljs-comment">// 2   ← count a survécu entre deux appels !</span>
<span class="hljs-keyword">const</span> other = <span class="hljs-title function_">createCounter</span>();
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-title function_">other</span>());  <span class="hljs-comment">// 1   ← chaque appel de createCounter crée SON count</span></code></pre>
<p>À quoi ça sert ? À créer un <strong>état privé</strong>, sans classe :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">function</span> <span class="hljs-title function_">createIdGenerator</span>(<span class="hljs-params">prefix</span>) {
  <span class="hljs-keyword">let</span> last = <span class="hljs-number">0</span>;                  <span class="hljs-comment">// personne d&#x27;autre ne peut modifier last</span>
  <span class="hljs-keyword">return</span> <span class="hljs-function">() =&gt;</span> <span class="hljs-string">\`<span class="hljs-subst">\${prefix}</span>-<span class="hljs-subst">\${++last}</span>\`</span>;
}
<span class="hljs-keyword">const</span> newTaskId = <span class="hljs-title function_">createIdGenerator</span>(<span class="hljs-string">&quot;T&quot;</span>);
<span class="hljs-title function_">newTaskId</span>();   <span class="hljs-comment">// &quot;T-1&quot;</span>
<span class="hljs-title function_">newTaskId</span>();   <span class="hljs-comment">// &quot;T-2&quot;</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>PHP a des closures, mais il faut <strong>déclarer</strong> les variables capturées avec
<code>use ($count)</code>, et par défaut elles sont <strong>copiées</strong>. En JavaScript, la
capture est <strong>automatique</strong> et porte sur la <strong>variable elle-même</strong>.</p>
</aside>
<h2 id="this-il-depend-de-la-facon-d-39-appeler"><code>this</code> : il dépend de la façon d&#39;appeler</h2>
<p>Dans une méthode, <code>this</code> désigne l&#39;objet <strong>sur lequel on a appelé la
méthode</strong> (ce qu&#39;il y a <strong>avant le point</strong>) :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> timer = {
  <span class="hljs-attr">seconds</span>: <span class="hljs-number">0</span>,
  <span class="hljs-title function_">tick</span>(<span class="hljs-params"></span>) {
    <span class="hljs-variable language_">this</span>.<span class="hljs-property">seconds</span>++;
  },
};
timer.<span class="hljs-title function_">tick</span>();             <span class="hljs-comment">// « timer.tick() » → this = timer ✅</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>Le <code>this</code> perdu.</strong> Si on « détache » la méthode (pour la donner comme
callback), il n&#39;y a plus d&#39;objet avant le point : <code>this</code> vaut <code>undefined</code>.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> tick = timer.<span class="hljs-property">tick</span>;
<span class="hljs-title function_">tick</span>();                         <span class="hljs-comment">// ❌ TypeError : this est undefined</span>
<span class="hljs-built_in">setTimeout</span>(timer.<span class="hljs-property">tick</span>, <span class="hljs-number">1000</span>);   <span class="hljs-comment">// ❌ même problème, une seconde plus tard</span></code></pre>
</aside>
<h2 id="deux-solutions">Deux solutions</h2>
<p><strong>1. Une fonction fléchée</strong> : elle n&#39;a <strong>pas</strong> son propre <code>this</code>, elle
utilise celui de l&#39;endroit où elle est écrite.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> timer2 = {
  <span class="hljs-attr">seconds</span>: <span class="hljs-number">0</span>,
  <span class="hljs-title function_">start</span>(<span class="hljs-params"></span>) {
    [<span class="hljs-number">1</span>, <span class="hljs-number">2</span>, <span class="hljs-number">3</span>].<span class="hljs-title function_">forEach</span>(<span class="hljs-function">() =&gt;</span> {
      <span class="hljs-variable language_">this</span>.<span class="hljs-property">seconds</span>++;          <span class="hljs-comment">// ✅ this = timer2 (celui de start)</span>
    });
  },
};</code></pre>
<p>Avec <code>function () { this.seconds++ }</code> à la place, <code>this</code> serait <code>undefined</code>.</p>
<p><strong>2. <code>bind</code></strong> : crée une copie de la fonction dont le <code>this</code> est <strong>fixé</strong>.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-built_in">setTimeout</span>(timer.<span class="hljs-property">tick</span>.<span class="hljs-title function_">bind</span>(timer), <span class="hljs-number">1000</span>);   <span class="hljs-comment">// ✅</span></code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Règle pratique : <strong>méthodes</strong> d&#39;objet ou de classe → syntaxe normale
<code>tick() { … }</code> ; <strong>callbacks</strong> à l&#39;intérieur (forEach, setTimeout,
événements) → <strong>fonctions fléchées</strong>. Vous éviterez 95 % des problèmes
de <code>this</code>.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Une closure garde l&#39;accès aux variables de l&#39;endroit où la fonction a été créée.</li>
<li>Utilité : un état privé, une « fabrique » de fonctions (compteurs, générateurs d&#39;id…).</li>
<li><code>this</code> = l&#39;objet avant le point au moment de l&#39;appel ; détacher une méthode le perd.</li>
<li>Les fonctions fléchées n&#39;ont pas leur propre <code>this</code> ; <code>bind(obj)</code> fixe <code>this</code>.</li>
</ul>
</aside>
`,exercise:{number:12,title:`Le minuteur Pomodoro`,type:`exercise`,hints:[`<p><code>createCounter</code> : <code>let count = start;</code> puis
<code>return { increment: () =&gt; { count++; }, decrement: () =&gt; { count--; }, value: () =&gt; count };</code>.</p>
`,`<p><code>once</code> : gardez deux variables dans la closure, <code>let called = false; let result;</code>.
À l&#39;appel : si <code>!called</code>, on appelle <code>fn(...args)</code>, on mémorise le résultat
et on passe <code>called</code> à <code>true</code>. Dans tous les cas, on renvoie <code>result</code>.</p>
`,`<p>Dans <code>addMinutes</code>, remplacez <code>function (m) { … }</code> par une fonction fléchée
<code>(m) =&gt; { this.minutes += m; }</code>. Dans <code>getTicker</code>, renvoyez
<code>this.tick.bind(this)</code> (ou <code>() =&gt; this.tick()</code>).</p>
`],storyHtml:`<p>TaskFlow ajoute un <strong>minuteur Pomodoro</strong> (25 minutes de travail, puis une
pause). Le code utilise des closures et <code>this</code>… et le minuteur ne compte
rien du tout : <code>this</code> s&#39;est perdu en route.</p>
`,instructionsHtml:`<ol>
<li><code>createCounter(start = 0)</code> renvoie un objet <code>{ increment, decrement, value }</code>
où <code>increment()</code> et <code>decrement()</code> modifient un compteur <strong>privé</strong>, et
<code>value()</code> renvoie sa valeur.</li>
<li><code>createIdGenerator(prefix)</code> renvoie une fonction qui produit <code>&quot;T-1&quot;</code>,
<code>&quot;T-2&quot;</code>… (chaque générateur a sa propre numérotation).</li>
<li><code>once(fn)</code> renvoie une fonction qui appelle <code>fn</code> <strong>la première fois
seulement</strong> et renvoie son résultat ; les appels suivants renvoient ce
même premier résultat sans rappeler <code>fn</code>.</li>
<li>Corrigez l&#39;objet <code>pomodoro</code> : <code>addMinutes([5, 10])</code> doit ajouter 15 à
<code>pomodoro.minutes</code>, et <code>getTicker()</code> doit renvoyer une fonction qui, même
<strong>détachée</strong> de l&#39;objet, ajoute 1 minute à <code>pomodoro</code>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Les compteurs vivent dans la <strong>closure</strong> : impossible de les modifier
autrement que par les fonctions renvoyées.</li>
<li><code>function (m) { this.minutes += m }</code> dans <code>forEach</code> : <code>this</code> est
<code>undefined</code> (ce n&#39;est pas un appel « objet.méthode() »). La fonction
fléchée reprend le <code>this</code> de <code>addMinutes</code>.</li>
<li><code>bind(this)</code> fixe définitivement le <code>this</code> : la fonction peut être
détachée, passée à <code>setTimeout</code>, à un bouton…</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — le minuteur Pomodoro.

// 1. { increment, decrement, value } avec un compteur privé
function createCounter(start = 0) {
  // À compléter…
}

// 2. Fonction qui produit "T-1", "T-2"…
function createIdGenerator(prefix) {
  return () => \`\${prefix}-1\`;
}

// 3. N'appelle fn qu'une seule fois
function once(fn) {
  return (...args) => fn(...args);
}

// 4. this se perd : à corriger
const pomodoro = {
  minutes: 0,
  tick() {
    this.minutes++;
  },
  addMinutes(list) {
    list.forEach(function (m) {
      this.minutes += m;
    });
  },
  getTicker() {
    return this.tick;
  },
};

pomodoro.addMinutes([5, 10]);
const ticker = pomodoro.getTicker();
ticker();
console.log(pomodoro.minutes);
`,solution:`// TaskFlow — le minuteur Pomodoro (corrigé).

// 1. count vit dans la closure : seules les trois fonctions y ont accès.
function createCounter(start = 0) {
  let count = start;
  return {
    increment: () => {
      count++;
    },
    decrement: () => {
      count--;
    },
    value: () => count,
  };
}

// 2. Chaque appel de createIdGenerator crée SON propre « last ».
function createIdGenerator(prefix) {
  let last = 0;
  return () => \`\${prefix}-\${++last}\`;
}

// 3. called et result sont mémorisés entre les appels grâce à la closure.
function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      result = fn(...args);
      called = true;
    }
    return result;
  };
}

// 4. Fonction fléchée dans forEach : elle reprend le this de addMinutes.
//    bind(this) fixe le this de tick, même une fois la fonction détachée.
const pomodoro = {
  minutes: 0,
  tick() {
    this.minutes++;
  },
  addMinutes(list) {
    list.forEach((m) => {
      this.minutes += m;
    });
  },
  getTicker() {
    return this.tick.bind(this);
  },
};

pomodoro.addMinutes([5, 10]);
const ticker = pomodoro.getTicker();
ticker();
console.log(pomodoro.minutes);
`,tests:`// Tests automatiques de l'exercice 12.

test("createCounter : incrémente, décrémente, valeur de départ", () => {
  const c = createCounter(5);
  c.increment();
  c.increment();
  c.decrement();
  expect(c.value()).toBe(6);
  expect(createCounter().value()).toBe(0);
});

test("createCounter : chaque compteur est indépendant et privé", () => {
  const a = createCounter();
  const b = createCounter();
  a.increment();
  expect(a.value()).toBe(1);
  expect(b.value()).toBe(0);
  expect(a.count).toBe(undefined);
});

test("createIdGenerator : numérotation propre à chaque générateur", () => {
  const task = createIdGenerator("T");
  const user = createIdGenerator("U");
  expect(task()).toBe("T-1");
  expect(task()).toBe("T-2");
  expect(user()).toBe("U-1");
});

test("once n'appelle la fonction qu'une fois", () => {
  let calls = 0;
  const init = once((x) => {
    calls++;
    return x * 2;
  });
  expect(init(21)).toBe(42);
  expect(init(100)).toBe(42);
  expect(calls).toBe(1);
});

test("pomodoro.addMinutes ajoute toutes les minutes", () => {
  pomodoro.minutes = 0;
  pomodoro.addMinutes([5, 10]);
  expect(pomodoro.minutes).toBe(15);
});

test("le ticker fonctionne même détaché de l'objet", () => {
  pomodoro.minutes = 0;
  const ticker = pomodoro.getTicker();
  ticker();
  ticker();
  expect(pomodoro.minutes).toBe(2);
});
`,files:[],page:null},data:null}};export{e as default};