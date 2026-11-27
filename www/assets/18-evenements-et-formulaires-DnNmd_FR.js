var e={summary:{number:18,title:`Événements et formulaires`,chapter:`JavaScript dans un vrai projet`,description:`Réagir aux clics et à la saisie : addEventListener, l'objet événement, preventDefault, délégation.`,concepts:[`js.events`,`js.add-event-listener`,`js.event-object`,`js.prevent-default`,`js.forms`,`js.event-delegation`],items:[],requires:[`17-dom`],estimatedMinutes:45,track:`programmation/javascript`,slug:`18-evenements-et-formulaires`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Ajouter et cocher des tâches`,exerciseType:`exercise`},html:`<h2 id="pourquoi-les-evenements">Pourquoi les événements ?</h2>
<p>Une page interactive <strong>réagit</strong> : un clic coche une tâche, une touche lance
une recherche, un formulaire ajoute un élément. Le navigateur émet un
<strong>événement</strong> à chaque action de l&#39;utilisateur ; votre code s&#39;y <strong>abonne</strong>
avec une fonction (un callback, leçon 4) appelée à chaque fois.</p>
<h2 id="ecouter-un-evenement">Écouter un événement</h2>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> button = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelector</span>(<span class="hljs-string">&quot;#hello&quot;</span>);

button.<span class="hljs-title function_">addEventListener</span>(<span class="hljs-string">&quot;click&quot;</span>, <span class="hljs-function">(<span class="hljs-params">event</span>) =&gt;</span> {
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Cliqué !&quot;</span>, event.<span class="hljs-property">target</span>);   <span class="hljs-comment">// event.target : l&#x27;élément cliqué</span>
});</code></pre>
<p>Événements courants : <code>click</code>, <code>input</code> (à chaque frappe), <code>change</code> (valeur
validée), <code>submit</code> (formulaire envoyé), <code>keydown</code> (touche enfoncée).</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>On passe la <strong>fonction</strong>, on ne l&#39;<strong>appelle</strong> pas :
<code>addEventListener(&quot;click&quot;, save)</code> ✅ ; <code>addEventListener(&quot;click&quot;, save())</code> ❌
appelle <code>save</code> tout de suite et abonne… son résultat.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Évitez les attributs HTML <code>onclick=&quot;…&quot;</code> : ils mélangent HTML et JavaScript,
et sont bloqués par les politiques de sécurité (CSP) comme celle de ce site.
<code>addEventListener</code> est la bonne méthode.</p>
</aside>
<h2 id="les-formulaires">Les formulaires</h2>
<p>Par défaut, envoyer un formulaire <strong>recharge la page</strong> (le navigateur
l&#39;envoie au serveur, comme en PHP). Dans une application JavaScript, on
<strong>empêche</strong> ce comportement et on traite les données soi-même :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> form = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelector</span>(<span class="hljs-string">&quot;#add-form&quot;</span>);
<span class="hljs-keyword">const</span> input = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelector</span>(<span class="hljs-string">&quot;#title&quot;</span>);

form.<span class="hljs-title function_">addEventListener</span>(<span class="hljs-string">&quot;submit&quot;</span>, <span class="hljs-function">(<span class="hljs-params">event</span>) =&gt;</span> {
  event.<span class="hljs-title function_">preventDefault</span>();            <span class="hljs-comment">// ⚠️ pas de rechargement de la page</span>
  <span class="hljs-keyword">const</span> title = input.<span class="hljs-property">value</span>.<span class="hljs-title function_">trim</span>();  <span class="hljs-comment">// .value : le contenu d&#x27;un champ</span>
  <span class="hljs-keyword">if</span> (title === <span class="hljs-string">&quot;&quot;</span>) {
    <span class="hljs-keyword">return</span>;                          <span class="hljs-comment">// on pourrait afficher une erreur</span>
  }
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Nouvelle tâche :&quot;</span>, title);
  input.<span class="hljs-property">value</span> = <span class="hljs-string">&quot;&quot;</span>;                  <span class="hljs-comment">// vider le champ</span>
  input.<span class="hljs-title function_">focus</span>();                     <span class="hljs-comment">// remettre le curseur dedans</span>
});</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>En PHP, on lit <code>$_POST[&#39;title&#39;]</code> <strong>après</strong> l&#39;envoi, sur une nouvelle page.
Ici, on lit <code>input.value</code> <strong>avant</strong>, et la page ne se recharge pas.
Écouter <code>submit</code> (plutôt que le <code>click</code> du bouton) gère aussi la touche
<strong>Entrée</strong> dans le champ, gratuitement.</p>
</aside>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p><code>.value</code> est <strong>toujours une chaîne</strong>, même pour un <code>&lt;select&gt;</code> de nombres :
pensez à <code>Number(select.value)</code>.</p>
</aside>
<h2 id="la-delegation-d-39-evenements">La délégation d&#39;événements</h2>
<p>Dans une liste qui change sans cesse, ajouter un écouteur sur chaque <code>&lt;li&gt;</code>
est fastidieux (et il faut recommencer après chaque affichage). Les
événements <strong>remontent</strong> (<em>bubbling</em>) : un clic sur un <code>&lt;li&gt;</code> est aussi un
clic sur son <code>&lt;ul&gt;</code>. On écoute donc <strong>une seule fois</strong> le parent :</p>
<pre class="code-block" data-lang="js"><code class="hljs"><span class="hljs-keyword">const</span> list = <span class="hljs-variable language_">document</span>.<span class="hljs-title function_">querySelector</span>(<span class="hljs-string">&quot;#task-list&quot;</span>);
list.<span class="hljs-title function_">addEventListener</span>(<span class="hljs-string">&quot;click&quot;</span>, <span class="hljs-function">(<span class="hljs-params">event</span>) =&gt;</span> {
  <span class="hljs-keyword">const</span> li = event.<span class="hljs-property">target</span>.<span class="hljs-title function_">closest</span>(<span class="hljs-string">&quot;li&quot;</span>);   <span class="hljs-comment">// le &lt;li&gt; cliqué (ou un de ses ancêtres)</span>
  <span class="hljs-keyword">if</span> (!li) <span class="hljs-keyword">return</span>;                         <span class="hljs-comment">// clic dans le vide</span>
  <span class="hljs-variable language_">console</span>.<span class="hljs-title function_">log</span>(<span class="hljs-string">&quot;Tâche cliquée :&quot;</span>, li.<span class="hljs-property">dataset</span>.<span class="hljs-property">id</span>);
});</code></pre>
<p><code>closest(sélecteur)</code> remonte l&#39;arbre jusqu&#39;à trouver un élément qui
correspond : indispensable si le <code>&lt;li&gt;</code> contient d&#39;autres éléments (un
bouton, une icône…).</p>
<h2 id="mini-resume">Mini-résumé</h2>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>element.addEventListener(&quot;click&quot;, fonction)</code> ; <code>event.target</code> = l&#39;élément concerné.</li>
<li>Formulaire : écouter <code>submit</code>, appeler <code>event.preventDefault()</code>, lire <code>input.value</code>.</li>
<li><code>.value</code> est toujours une chaîne ; <code>Number(...)</code> pour un nombre.</li>
<li>Délégation : un seul écouteur sur le parent + <code>event.target.closest(&quot;li&quot;)</code>.</li>
</ul>
</aside>
`,exercise:{number:18,title:`Ajouter et cocher des tâches`,type:`exercise`,hints:[`<p><code>form.addEventListener(&quot;submit&quot;, (event) =&gt; { event.preventDefault(); … });</code>
Écouter <code>submit</code> (et non le clic du bouton) gère aussi la touche Entrée.</p>
`,`<p>La priorité : <code>Number(prioritySelect.value)</code>. Après l&#39;ajout :
<code>titleInput.value = &quot;&quot;;</code> puis <code>render();</code>.</p>
`,`<p>Délégation : <code>list.addEventListener(&quot;click&quot;, (event) =&gt; { const li = event.target.closest(&quot;li&quot;); if (!li) return; const id = Number(li.dataset.id); … });</code></p>
`],storyHtml:`<p>La page TaskFlow s&#39;affiche, mais elle est immobile. Il faut maintenant que
l&#39;utilisateur puisse <strong>ajouter</strong> une tâche avec le formulaire, et la
<strong>cocher</strong> d&#39;un clic. La première version recharge la page à chaque ajout…
et oublie la priorité choisie.</p>
`,instructionsHtml:`<p>Complétez <code>setupApp()</code> (déjà appelée en bas du fichier) :</p>
<ol>
<li>À l&#39;envoi du formulaire <code>#add-form</code> (événement <code>submit</code>, <strong>sans
rechargement</strong>) :<ul>
<li>titre vide → <code>#error</code> affiche <code>&quot;Le titre est obligatoire&quot;</code>, rien n&#39;est ajouté ;</li>
<li>sinon : <code>#error</code> est vidé, la tâche <code>{ id, title, priority, done: false }</code>
est ajoutée (id = nombre de tâches + 1, priorité = valeur <strong>numérique</strong> de
<code>#priority</code>), la liste est réaffichée, et le champ <code>#title</code> est vidé.</li>
</ul>
</li>
<li>Un <strong>clic sur un <code>&lt;li&gt;</code></strong> de <code>#task-list</code> inverse <code>done</code> de cette tâche
(une seule écoute, sur la liste : délégation).</li>
<li>La fonction <code>render()</code> (fournie) affiche la liste. <code>setupApp()</code> renvoie
<code>{ getTasks }</code>, pour que les tests lisent l&#39;état.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>preventDefault()</code> empêche le rechargement : sans lui, toute la page (et
l&#39;état en mémoire) serait perdue à chaque ajout.</li>
<li>Une seule écoute sur <code>#task-list</code> suffit pour tous les <code>&lt;li&gt;</code>, même ceux
créés plus tard par <code>render()</code>.</li>
<li>Les données (<code>tasks</code>) vivent dans la closure de <code>setupApp</code> : seules ses
fonctions peuvent les modifier.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:3e3,mode:`dom`,validation:[{kind:`compile-ok`},{kind:`runtime`}]}],code:{starter:`// TaskFlow — ajouter et cocher des tâches.

function setupApp() {
  let tasks = [];
  const form = document.querySelector("#add-form");
  const titleInput = document.querySelector("#title");
  const prioritySelect = document.querySelector("#priority");
  const error = document.querySelector("#error");
  const list = document.querySelector("#task-list");

  // Fournie : affiche la liste.
  function render() {
    list.replaceChildren();
    for (const task of tasks) {
      const li = document.createElement("li");
      li.textContent = \`[P\${task.priority}] \${task.title}\`;
      li.dataset.id = task.id;
      li.classList.toggle("done", task.done);
      list.append(li);
    }
  }

  // 1. Ajout (à corriger : rechargement, priorité, titre vide…)
  form.querySelector("button").addEventListener("click", () => {
    tasks.push({ id: tasks.length + 1, title: titleInput.value, priority: prioritySelect.value, done: false });
    render();
  });

  // 2. Clic sur un <li> : inverser done (à compléter)

  return { getTasks: () => tasks };
}

const app = setupApp();
`,solution:`// TaskFlow — ajouter et cocher des tâches (corrigé).

function setupApp() {
  let tasks = [];
  const form = document.querySelector("#add-form");
  const titleInput = document.querySelector("#title");
  const prioritySelect = document.querySelector("#priority");
  const error = document.querySelector("#error");
  const list = document.querySelector("#task-list");

  function render() {
    list.replaceChildren();
    for (const task of tasks) {
      const li = document.createElement("li");
      li.textContent = \`[P\${task.priority}] \${task.title}\`;
      li.dataset.id = task.id;
      li.classList.toggle("done", task.done);
      list.append(li);
    }
  }

  // 1. « submit » : clic sur le bouton ET touche Entrée. preventDefault : pas de rechargement.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    if (title === "") {
      error.textContent = "Le titre est obligatoire";
      return;
    }
    error.textContent = "";
    tasks = [...tasks, { id: tasks.length + 1, title, priority: Number(prioritySelect.value), done: false }];
    titleInput.value = "";
    titleInput.focus();
    render();
  });

  // 2. Délégation : une seule écoute sur la liste, pour tous les <li>.
  list.addEventListener("click", (event) => {
    const li = event.target.closest("li");
    if (!li) return;
    const id = Number(li.dataset.id);
    tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    render();
  });

  return { getTasks: () => tasks };
}

const app = setupApp();
`,tests:`// Tests : ils remplissent le formulaire et cliquent, comme un utilisateur.

const $ = (selector) => document.querySelector(selector);

/** Remplit le formulaire et l'envoie ; renvoie l'événement (pour vérifier preventDefault). */
function submitTask(title, priority = "2") {
  $("#title").value = title;
  $("#priority").value = priority;
  const event = new Event("submit", { cancelable: true, bubbles: true });
  $("#add-form").dispatchEvent(event);
  return event;
}

test("l'envoi du formulaire ajoute une tâche, sans recharger la page", () => {
  const event = submitTask("Lire", "2");
  expect(event.defaultPrevented).toBe(true);
  expect(app.getTasks()).toEqual([{ id: 1, title: "Lire", priority: 2, done: false }]);
});

test("la priorité est enregistrée comme un nombre", () => {
  submitTask("Coder", "1");
  expect(app.getTasks()[1].priority).toBe(1);
});

test("la liste est réaffichée et le champ vidé", () => {
  expect([...document.querySelectorAll("#task-list li")].map((li) => li.textContent)).toEqual(["[P2] Lire", "[P1] Coder"]);
  expect($("#title").value).toBe("");
});

test("un titre vide affiche une erreur et n'ajoute rien", () => {
  submitTask("   ");
  expect($("#error").textContent).toBe("Le titre est obligatoire");
  expect(app.getTasks()).toHaveLength(2);
});

test("l'erreur disparaît après un ajout valide", () => {
  submitTask("Courir", "3");
  expect($("#error").textContent).toBe("");
  expect(app.getTasks()).toHaveLength(3);
});

test("cliquer sur un <li> coche puis décoche la tâche", () => {
  document.querySelector('#task-list li[data-id="2"]').click();
  expect(app.getTasks()[1].done).toBe(true);
  expect(document.querySelector('#task-list li[data-id="2"]').classList.contains("done")).toBe(true);
  document.querySelector('#task-list li[data-id="2"]').click();
  expect(app.getTasks()[1].done).toBe(false);
});
`,files:[],page:{html:`<h1>TaskFlow</h1>
<form id="add-form">
  <label for="title">Nouvelle tâche</label>
  <input id="title" placeholder="Ex. : réviser le DOM" autocomplete="off">
  <select id="priority" aria-label="Priorité">
    <option value="1">Haute</option>
    <option value="2" selected>Moyenne</option>
    <option value="3">Basse</option>
  </select>
  <button type="submit">Ajouter</button>
</form>
<p id="error" role="alert"></p>
<ul id="task-list"></ul>
`,css:`form { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
#error { color: #c4232b; min-height: 1.5em; margin: 6px 0; }
#task-list { padding-left: 0; list-style: none; }
#task-list li { padding: 6px 10px; margin: 4px 0; border: 1px solid #d5dae1; border-radius: 6px; cursor: pointer; }
#task-list li.done { text-decoration: line-through; color: #777; }
`}},data:null}};export{e as default};