var e={summary:{number:3,title:`Les boucles`,chapter:`Les bases de JavaScript`,description:`Répéter des instructions avec while, for et for…of, et parcourir un premier tableau.`,concepts:[`js.while`,`js.for`,`js.for-of`,`js.arrays-intro`,`js.break-continue`],items:[],requires:[`02-operateurs-et-conditions`],estimatedMinutes:30,track:`programmation/javascript`,slug:`03-boucles`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Les statistiques de la liste`,exerciseType:`exercise`},html:`<h2 id="pourquoi-des-boucles">Pourquoi des boucles ?</h2>
<p>Une liste de tâches peut en contenir 3 ou 3 000. Pour compter celles qui sont
terminées ou additionner leurs durées, on ne va pas écrire une ligne par
tâche : on <strong>répète</strong> la même instruction pour chaque élément. C&#39;est le rôle
des boucles.</p>
<h2 id="un-premier-tableau">Un premier tableau</h2>
<p>Pour avoir quelque chose à parcourir, il faut une liste. En JavaScript, un
<strong>tableau</strong> s&#39;écrit entre crochets, comme en PHP :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> durations = [<span class="hljs-number">30</span>, <span class="hljs-number">15</span>, <span class="hljs-number">45</span>];   <span class="hljs-comment">// trois durées en minutes</span>

<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(durations[<span class="hljs-number">0</span>]);        <span class="hljs-comment">// 30  : le premier élément est à l&#x27;indice 0</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(durations[<span class="hljs-number">2</span>]);        <span class="hljs-comment">// 45  : le dernier, à l&#x27;indice 2</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(durations.<span class="hljs-property">length</span>);    <span class="hljs-comment">// 3   : le nombre d&#x27;éléments</span>
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(durations[<span class="hljs-number">3</span>]);        <span class="hljs-comment">// undefined : il n&#x27;y a rien à l&#x27;indice 3</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p></p>
<table>
<thead>
<tr>
<th>PHP</th>
<th>JavaScript</th>
</tr>
</thead>
<tbody><tr>
<td><code>$durations = [30, 15, 45];</code></td>
<td><code>const durations = [30, 15, 45];</code></td>
</tr>
<tr>
<td><code>count($durations)</code></td>
<td><code>durations.length</code></td>
</tr>
<tr>
<td><code>$durations[] = 20;</code></td>
<td><code>durations.push(20);</code></td>
</tr>
</tbody></table>
<p>On verra les tableaux en détail dans la leçon 5.</p>
</aside>
<h2 id="while-tant-que"><code>while</code> : tant que…</h2>
<p><code>while</code> répète son bloc <strong>tant que</strong> la condition est vraie.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">let</span> countdown = <span class="hljs-number">3</span>;
<span class="hljs-keyword">while</span> (countdown &gt; <span class="hljs-number">0</span>) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(countdown);
  countdown--;              <span class="hljs-comment">// indispensable : sinon la condition reste vraie pour toujours</span>
}
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Partez !&quot;</span>);
<span class="hljs-comment">// 3, 2, 1, Partez !</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>La boucle infinie.</strong> Si rien dans la boucle ne rend la condition fausse,
elle ne s&#39;arrête jamais et le programme se fige. Sur ce site, votre code est
automatiquement arrêté au bout de quelques secondes, avec le message
« Délai dépassé ». Dans un vrai navigateur, l&#39;onglet se bloquerait.</p>
</aside>
<h2 id="for-la-boucle-a-compteur"><code>for</code> : la boucle à compteur</h2>
<p><code>for</code> regroupe sur une ligne les trois éléments d&#39;une boucle à compteur :
départ, condition, et pas.</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-comment">//   départ      condition                pas</span>
<span class="hljs-keyword">for</span> (<span class="hljs-keyword">let</span> i = <span class="hljs-number">0</span>; i &lt; durations.<span class="hljs-property">length</span>; i++) {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">\`Tâche <span class="hljs-subst">\${i}</span> : <span class="hljs-subst">\${durations[i]}</span> min\`</span>);
}
<span class="hljs-comment">// Tâche 0 : 30 min</span>
<span class="hljs-comment">// Tâche 1 : 15 min</span>
<span class="hljs-comment">// Tâche 2 : 45 min</span></code></pre>
<p>C&#39;est exactement le <code>for</code> de PHP, avec <code>let i</code> au lieu de <code>$i</code>.</p>
<h2 id="for-of-pour-chaque-element"><code>for…of</code> : pour chaque élément</h2>
<p>Quand on n&#39;a pas besoin de l&#39;indice, <code>for…of</code> est plus simple et plus sûr :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">let</span> total = <span class="hljs-number">0</span>;
<span class="hljs-keyword">for</span> (<span class="hljs-keyword">const</span> minutes <span class="hljs-keyword">of</span> durations) {
  total += minutes;
}
<span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(total);   <span class="hljs-comment">// 90</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p><code>for (const minutes of durations)</code> est l&#39;équivalent de
<code>foreach ($durations as $minutes)</code>. Attention à l&#39;ordre : en JavaScript,
la variable vient <strong>avant</strong> <code>of</code>.</p>
</aside>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Il existe aussi <code>for…in</code>, qui ressemble beaucoup mais parcourt les
<strong>indices</strong> (sous forme de textes <code>&quot;0&quot;</code>, <code>&quot;1&quot;</code>…), pas les valeurs. Pour un
tableau, utilisez toujours <code>for…of</code>.</p>
</aside>
<h2 id="break-et-continue"><code>break</code> et <code>continue</code></h2>
<ul>
<li><code>break</code> sort immédiatement de la boucle ;</li>
<li><code>continue</code> passe directement au tour suivant.</li>
</ul>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> priorities = [<span class="hljs-number">3</span>, <span class="hljs-number">2</span>, <span class="hljs-number">1</span>, <span class="hljs-number">3</span>];
<span class="hljs-keyword">for</span> (<span class="hljs-keyword">let</span> i = <span class="hljs-number">0</span>; i &lt; priorities.<span class="hljs-property">length</span>; i++) {
  <span class="hljs-keyword">if</span> (priorities[i] === <span class="hljs-number">1</span>) {
    <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">\`Première tâche urgente à l&#x27;indice <span class="hljs-subst">\${i}</span>\`</span>);   <span class="hljs-comment">// indice 2</span>
    <span class="hljs-keyword">break</span>;   <span class="hljs-comment">// inutile de continuer à chercher</span>
  }
}</code></pre>
<p>À l&#39;intérieur d&#39;une <strong>fonction</strong>, on peut aussi utiliser <code>return</code> dans la
boucle : il sort de la boucle <strong>et</strong> de la fonction d&#39;un coup.</p>
<h2 id="pieges-courants">Pièges courants</h2>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><strong>L&#39;erreur « d&#39;un de trop ».</strong> Un tableau de 3 éléments a les indices 0, 1
et 2. La condition doit être <code>i &lt; tableau.length</code>, et non <code>&lt;=</code> : sinon on lit
<code>tableau[3]</code>, qui vaut <code>undefined</code>, et un calcul comme <code>total + undefined</code>
donne <code>NaN</code> (<em>Not a Number</em>).</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Préférez <code>for…of</code> dès que l&#39;indice ne sert à rien : pas de compteur à gérer,
donc pas d&#39;erreur « d&#39;un de trop » possible.</p>
</aside>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Un tableau : <code>[a, b, c]</code>, indices à partir de 0, taille avec <code>.length</code>.</li>
<li><code>while (condition)</code> répète tant que c&#39;est vrai ; attention aux boucles infinies.</li>
<li><code>for (let i = 0; i &lt; t.length; i++)</code> quand on a besoin de l&#39;indice.</li>
<li><code>for (const x of t)</code> pour parcourir les valeurs (le <code>foreach</code> de PHP).</li>
<li><code>break</code> sort de la boucle, <code>continue</code> passe au tour suivant, <code>return</code> sort de la fonction.</li>
</ul>
</aside>
`,exercise:{number:3,title:`Les statistiques de la liste`,type:`exercise`,hints:[`<p>Dans <code>countDone</code>, la variable <code>i</code> ne change jamais : la condition
<code>i &lt; doneFlags.length</code> reste vraie pour toujours. Ajoutez <code>i++</code> dans la
boucle (en dehors du <code>if</code>).</p>
`,`<p>Dans <code>totalMinutes</code>, regardez la condition <code>i &lt;= durations.length</code> : le
dernier indice d&#39;un tableau de 3 éléments est 2, pas 3. Ou plus simple :
une boucle <code>for (const minutes of durations)</code>.</p>
`,`<p>Pour <code>firstUrgentIndex</code>, il faut l&#39;indice : une boucle <code>for</code> classique.
Dès qu&#39;une priorité vaut <code>1</code>, faites <code>return i;</code>. Après la boucle (rien
trouvé), <code>return -1;</code>.</p>
`],storyHtml:`<p>Le tableau de bord de TaskFlow doit afficher trois statistiques : le nombre
de tâches terminées, le temps total prévu, et la position de la première
tâche urgente.</p>
<p>Les trois fonctions sont écrites… mais la première bloque l&#39;application,
la deuxième affiche <code>NaN</code>, et la troisième n&#39;est pas terminée.</p>
`,instructionsHtml:`<ol>
<li><code>countDone(doneFlags)</code> reçoit un tableau de booléens (par exemple
<code>[true, false, true]</code>) et renvoie le nombre de <code>true</code> (ici <code>2</code>).
<strong>Elle tourne à l&#39;infini</strong> : trouvez pourquoi (cliquez sur <em>Exécuter</em>).</li>
<li><code>totalMinutes(durations)</code> renvoie la somme des durées. Elle renvoie
<code>NaN</code> : corrigez-la.</li>
<li><code>firstUrgentIndex(priorities)</code> renvoie l&#39;<strong>indice</strong> de la première
priorité égale à <code>1</code>, ou <code>-1</code> s&#39;il n&#39;y en a aucune.</li>
</ol>
<p>Les trois fonctions doivent aussi fonctionner avec un tableau vide <code>[]</code>.</p>
`,solutionNotesHtml:`<ul>
<li><strong>Boucle infinie</strong> : dans un <code>while</code>, c&#39;est à vous de faire avancer le
compteur. Oublier <code>i++</code> fige le programme. Ici, une boucle <code>for…of</code> aurait
évité le problème.</li>
<li><strong>NaN</strong> : avec <code>&lt;=</code>, la boucle lisait <code>durations[3]</code>, qui vaut <code>undefined</code>,
et <code>90 + undefined</code> donne <code>NaN</code>. <code>for…of</code> élimine ce risque.</li>
<li><strong>Recherche</strong> : <code>return i</code> à l&#39;intérieur de la boucle arrête tout dès que
l&#39;on a trouvé. Le <code>return -1</code> après la boucle n&#39;est atteint que si on n&#39;a
rien trouvé. (On verra plus tard la méthode toute faite <code>findIndex</code>.)</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`script`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — statistiques de la liste de tâches.

// 1. Nombre de tâches terminées (nombre de true dans le tableau)
function countDone(doneFlags) {
  let count = 0;
  let i = 0;
  while (i < doneFlags.length) {
    if (doneFlags[i]) {
      count++;
    }
  }
  return count;
}

// 2. Somme des durées, en minutes
function totalMinutes(durations) {
  let total = 0;
  for (let i = 0; i <= durations.length; i++) {
    total += durations[i];
  }
  return total;
}

// 3. Indice de la première priorité égale à 1, ou -1 s'il n'y en a pas
function firstUrgentIndex(priorities) {
  // À compléter…
  return -1;
}

console.log("Terminées :", countDone([true, false, true]));
console.log("Total :", totalMinutes([30, 15, 45]), "min");
console.log("Première urgente :", firstUrgentIndex([3, 2, 1, 1]));
`,solution:`// TaskFlow — statistiques de la liste de tâches (corrigé).

// 1. Le compteur i doit avancer à CHAQUE tour (en dehors du if),
//    sinon la condition reste vraie pour toujours.
function countDone(doneFlags) {
  let count = 0;
  let i = 0;
  while (i < doneFlags.length) {
    if (doneFlags[i]) {
      count++;
    }
    i++;
  }
  return count;
}

// 2. for…of : pas d'indice à gérer, donc pas d'erreur « d'un de trop ».
function totalMinutes(durations) {
  let total = 0;
  for (const minutes of durations) {
    total += minutes;
  }
  return total;
}

// 3. On a besoin de l'indice : boucle for classique.
//    return i arrête tout dès qu'on a trouvé ; -1 si on arrive au bout.
function firstUrgentIndex(priorities) {
  for (let i = 0; i < priorities.length; i++) {
    if (priorities[i] === 1) {
      return i;
    }
  }
  return -1;
}

console.log("Terminées :", countDone([true, false, true]));
console.log("Total :", totalMinutes([30, 15, 45]), "min");
console.log("Première urgente :", firstUrgentIndex([3, 2, 1, 1]));
`,tests:`// Tests automatiques de l'exercice 3.

test("countDone compte les tâches terminées", () => {
  expect(countDone([true, false, true])).toBe(2);
  expect(countDone([false, false])).toBe(0);
});

test("countDone fonctionne avec une liste vide", () => {
  expect(countDone([])).toBe(0);
});

test("totalMinutes additionne les durées", () => {
  expect(totalMinutes([30, 15, 45])).toBe(90);
  expect(totalMinutes([10])).toBe(10);
});

test("totalMinutes d'une liste vide vaut 0", () => {
  expect(totalMinutes([])).toBe(0);
});

test("firstUrgentIndex trouve la PREMIÈRE priorité 1", () => {
  expect(firstUrgentIndex([3, 2, 1, 1])).toBe(2);
  expect(firstUrgentIndex([1, 3])).toBe(0);
});

test("firstUrgentIndex renvoie -1 s'il n'y a aucune urgence", () => {
  expect(firstUrgentIndex([2, 3])).toBe(-1);
  expect(firstUrgentIndex([])).toBe(-1);
});
`,files:[],page:null},data:null}};export{e as default};