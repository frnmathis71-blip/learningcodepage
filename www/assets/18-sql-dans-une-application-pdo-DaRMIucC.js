var e={summary:{number:18,title:`SQL dans une application : PDO et injections SQL`,chapter:`Sécuriser la base`,description:`Interroger MySQL depuis PHP avec PDO, requêtes préparées, injections SQL (comment elles marchent, comment s'en protéger), et organisation du code d'accès aux données.`,concepts:[`sql.pdo`,`sql.requete-preparee`,`sql.injection`,`sql.dao`],items:[],requires:[`17-utilisateurs-et-droits`],estimatedMinutes:50,track:`programmation/sql`,slug:`18-sql-dans-une-application-pdo`,hasExercise:!0,stepTypes:[`qcm`,`saisie`],exerciseTitle:`L'audit du formulaire de connexion`,exerciseType:`exercise`},html:`<h2 id="le-sql-cote-developpeur">Le SQL côté développeur</h2>
<p>En option SLAM, vous écrirez surtout du SQL <strong>dans une application</strong> : le site
reçoit une demande, construit une requête, l&#39;envoie au SGBD et affiche le
résultat. En PHP, l&#39;outil standard est <strong>PDO</strong> (<em>PHP Data Objects</em>), qui
fonctionne avec MySQL, PostgreSQL, SQLite…</p>
<h2 id="se-connecter">Se connecter</h2>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-meta">&lt;?php</span>
<span class="hljs-variable">$pdo</span> = <span class="hljs-keyword">new</span> <span class="hljs-title function_ invoke__">PDO</span>(
    <span class="hljs-string">&#x27;mysql:host=localhost;dbname=technova;charset=utf8mb4&#x27;</span>,  <span class="hljs-comment">// DSN</span>
    <span class="hljs-string">&#x27;app_technova&#x27;</span>,                                           <span class="hljs-comment">// compte dédié (leçon 17)</span>
    <span class="hljs-variable">$motDePasse</span>,                                              <span class="hljs-comment">// lu dans un fichier de config, hors du dépôt Git</span>
    [
        PDO::<span class="hljs-variable constant_">ATTR_ERRMODE</span>            =&gt; PDO::<span class="hljs-variable constant_">ERRMODE_EXCEPTION</span>,  <span class="hljs-comment">// une erreur SQL lève une exception</span>
        PDO::<span class="hljs-variable constant_">ATTR_DEFAULT_FETCH_MODE</span> =&gt; PDO::<span class="hljs-variable constant_">FETCH_ASSOC</span>,        <span class="hljs-comment">// lignes en tableaux associatifs</span>
    ]
);</code></pre>
<ul>
<li><code>charset=utf8mb4</code> : pour tous les caractères (accents, emojis…).</li>
<li><code>ERRMODE_EXCEPTION</code> : sans lui, une requête fausse échoue <strong>en silence</strong>.</li>
</ul>
<h2 id="une-requete-sans-parametre-query">Une requête sans paramètre : query</h2>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-variable">$categories</span> = <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">query</span>(<span class="hljs-string">&#x27;SELECT id, libelle FROM categorie ORDER BY libelle&#x27;</span>)-&gt;<span class="hljs-title function_ invoke__">fetchAll</span>();
<span class="hljs-keyword">foreach</span> (<span class="hljs-variable">$categories</span> <span class="hljs-keyword">as</span> <span class="hljs-variable">$c</span>) {
    <span class="hljs-keyword">echo</span> <span class="hljs-variable">$c</span>[<span class="hljs-string">&#x27;libelle&#x27;</span>];
}</code></pre>
<h2 id="l-39-injection-sql-la-faille-n-1">L&#39;injection SQL : la faille n° 1</h2>
<p>Imaginons une page de connexion qui <strong>construit la requête en collant</strong> les
saisies de l&#39;utilisateur :</p>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-comment">// ❌ NE JAMAIS FAIRE ÇA</span>
<span class="hljs-variable">$sql</span> = <span class="hljs-string">&quot;SELECT * FROM client WHERE email = &#x27;&quot;</span> . <span class="hljs-variable">$_POST</span>[<span class="hljs-string">&#x27;email&#x27;</span>] . <span class="hljs-string">&quot;&#x27;
        AND mot_de_passe = &#x27;&quot;</span> . <span class="hljs-variable">$_POST</span>[<span class="hljs-string">&#x27;mdp&#x27;</span>] . <span class="hljs-string">&quot;&#x27;&quot;</span>;
<span class="hljs-variable">$client</span> = <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">query</span>(<span class="hljs-variable">$sql</span>)-&gt;<span class="hljs-title function_ invoke__">fetch</span>();</code></pre>
<p>Un attaquant saisit comme e-mail : <code>&#39; OR 1=1 -- </code>. La requête devient :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> email <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;&#x27;</span> <span class="hljs-keyword">OR</span> <span class="hljs-number">1</span><span class="hljs-operator">=</span><span class="hljs-number">1</span> <span class="hljs-comment">-- &#x27; AND mot_de_passe = &#x27;…&#x27;</span></code></pre>
<p>Le <code>--</code> transforme la fin en commentaire, et <code>OR 1=1</code> est toujours vrai :
l&#39;attaquant est connecté <strong>sans mot de passe</strong>, sur le premier compte (souvent
l&#39;administrateur). Avec d&#39;autres saisies, il peut lire toute la base
(<code>UNION SELECT …</code>), modifier des données, voire supprimer des tables si le
compte en a le droit.</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Le problème n&#39;est pas l&#39;apostrophe : c&#39;est de <strong>mélanger du code (la
requête) et des données (la saisie)</strong> dans une même chaîne. Échapper « à la
main » (<code>addslashes</code>, remplacer les <code>&#39;</code>) est fragile et oublie toujours un
cas.</p>
</aside>
<h2 id="la-solution-les-requetes-preparees">La solution : les requêtes préparées</h2>
<p>Une <strong>requête préparée</strong> envoie au SGBD la requête <strong>avec des emplacements</strong>
(<code>?</code> ou <code>:nom</code>), puis <strong>séparément</strong> les valeurs. Le SGBD ne les interprète
jamais comme du SQL : <code>&#39; OR 1=1 --</code> est cherché comme un e-mail… qui n&#39;existe
pas.</p>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-comment">// ✅ Paramètres nommés</span>
<span class="hljs-variable">$stmt</span> = <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">prepare</span>(<span class="hljs-string">&#x27;SELECT id, nom, mot_de_passe FROM client WHERE email = :email&#x27;</span>);
<span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">execute</span>([<span class="hljs-string">&#x27;email&#x27;</span> =&gt; <span class="hljs-variable">$_POST</span>[<span class="hljs-string">&#x27;email&#x27;</span>]]);
<span class="hljs-variable">$client</span> = <span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">fetch</span>();                          <span class="hljs-comment">// une ligne, ou false</span>

<span class="hljs-keyword">if</span> (<span class="hljs-variable">$client</span> &amp;&amp; <span class="hljs-title function_ invoke__">password_verify</span>(<span class="hljs-variable">$_POST</span>[<span class="hljs-string">&#x27;mdp&#x27;</span>], <span class="hljs-variable">$client</span>[<span class="hljs-string">&#x27;mot_de_passe&#x27;</span>])) {
    <span class="hljs-comment">// connecté</span>
}</code></pre>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-comment">// ✅ Paramètres positionnels</span>
<span class="hljs-variable">$stmt</span> = <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">prepare</span>(<span class="hljs-string">&#x27;INSERT INTO commande (date_commande, id_client) VALUES (?, ?)&#x27;</span>);
<span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">execute</span>([<span class="hljs-title function_ invoke__">date</span>(<span class="hljs-string">&#x27;Y-m-d&#x27;</span>), <span class="hljs-variable">$idClient</span>]);
<span class="hljs-variable">$idCommande</span> = (<span class="hljs-keyword">int</span>) <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">lastInsertId</span>();</code></pre>
<table>
<thead>
<tr>
<th>Méthode</th>
<th>Rôle</th>
</tr>
</thead>
<tbody><tr>
<td><code>prepare($sql)</code></td>
<td>prépare la requête avec ses emplacements</td>
</tr>
<tr>
<td><code>execute($valeurs)</code></td>
<td>l&#39;exécute avec les valeurs</td>
</tr>
<tr>
<td><code>fetch()</code></td>
<td>la ligne suivante (ou <code>false</code>)</td>
</tr>
<tr>
<td><code>fetchAll()</code></td>
<td>toutes les lignes, dans un tableau</td>
</tr>
<tr>
<td><code>fetchColumn()</code></td>
<td>la première colonne de la ligne suivante (un <code>COUNT(*)</code>…)</td>
</tr>
<tr>
<td><code>rowCount()</code></td>
<td>le nombre de lignes modifiées par un <code>UPDATE</code> / <code>DELETE</code></td>
</tr>
<tr>
<td><code>lastInsertId()</code></td>
<td>l&#39;<code>id</code> généré par le dernier <code>INSERT</code></td>
</tr>
</tbody></table>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p><strong>Toute</strong> valeur qui vient de l&#39;extérieur (formulaire, URL, cookie, fichier
importé, API… et même la base elle-même) passe par un paramètre de requête
préparée. Sans exception.</p>
</aside>
<h3 id="les-cas-particuliers">Les cas particuliers</h3>
<ul>
<li><strong>LIKE</strong> : le joker fait partie de la <strong>valeur</strong> :
<code>prepare(&#39;… WHERE nom LIKE :motif&#39;)</code> puis <code>execute([&#39;motif&#39; =&gt; &#39;%&#39; . $recherche . &#39;%&#39;])</code>.</li>
<li><strong>IN (…)</strong> : on génère autant de <code>?</code> que de valeurs :
<code>$marqueurs = implode(&#39;,&#39;, array_fill(0, count($ids), &#39;?&#39;));</code></li>
<li><strong>Noms de tables, de colonnes, ASC / DESC</strong> ne peuvent <strong>pas</strong> être des
paramètres. On les choisit dans une <strong>liste blanche</strong> :</li>
</ul>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-variable">$colonnes</span> = [<span class="hljs-string">&#x27;nom&#x27;</span>, <span class="hljs-string">&#x27;prix&#x27;</span>, <span class="hljs-string">&#x27;stock&#x27;</span>];
<span class="hljs-variable">$tri</span> = <span class="hljs-title function_ invoke__">in_array</span>(<span class="hljs-variable">$_GET</span>[<span class="hljs-string">&#x27;tri&#x27;</span>] ?? <span class="hljs-string">&#x27;&#x27;</span>, <span class="hljs-variable">$colonnes</span>, <span class="hljs-literal">true</span>) ? <span class="hljs-variable">$_GET</span>[<span class="hljs-string">&#x27;tri&#x27;</span>] : <span class="hljs-string">&#x27;nom&#x27;</span>;
<span class="hljs-variable">$ordre</span> = (<span class="hljs-variable">$_GET</span>[<span class="hljs-string">&#x27;ordre&#x27;</span>] ?? <span class="hljs-string">&#x27;&#x27;</span>) === <span class="hljs-string">&#x27;desc&#x27;</span> ? <span class="hljs-string">&#x27;DESC&#x27;</span> : <span class="hljs-string">&#x27;ASC&#x27;</span>;
<span class="hljs-variable">$produits</span> = <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">query</span>(<span class="hljs-string">&quot;SELECT nom, prix FROM produit ORDER BY <span class="hljs-subst">$tri</span> <span class="hljs-subst">$ordre</span>&quot;</span>)-&gt;<span class="hljs-title function_ invoke__">fetchAll</span>();</code></pre>
<h2 id="la-defense-en-profondeur">La défense en profondeur</h2>
<p>Les requêtes préparées bloquent l&#39;injection ; d&#39;autres couches limitent les
dégâts si une faille subsiste ailleurs :</p>
<ul>
<li><strong>compte SQL dédié</strong> avec le <strong>moindre privilège</strong> (leçon 17) ;</li>
<li><strong>ne jamais afficher</strong> les messages d&#39;erreur SQL à l&#39;utilisateur (ils
renseignent l&#39;attaquant) : les journaliser, afficher un message générique ;</li>
<li><strong>valider</strong> les saisies (type, longueur, format) avant même la requête ;</li>
<li><strong>échapper à l&#39;affichage</strong> (<code>htmlspecialchars</code>) contre le XSS : une donnée
sûre pour SQL ne l&#39;est pas forcément pour HTML ;</li>
<li>mots de passe <strong>hachés</strong> (<code>password_hash</code>), jamais comparés en SQL.</li>
</ul>
<h2 id="organiser-le-code-une-classe-d-39-acces-aux-donnees">Organiser le code : une classe d&#39;accès aux données</h2>
<p>Dans une application MVC, les requêtes SQL ne sont pas dispersées dans les
pages : elles sont regroupées dans des classes d&#39;<strong>accès aux données</strong> (DAO,
ou <em>repository</em>), une par table ou par entité.</p>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-keyword">final</span> <span class="hljs-class"><span class="hljs-keyword">class</span> <span class="hljs-title">ProduitRepository</span>
</span>{
    <span class="hljs-keyword">public</span> <span class="hljs-function"><span class="hljs-keyword">function</span> <span class="hljs-title">__construct</span>(<span class="hljs-params"><span class="hljs-keyword">private</span> PDO <span class="hljs-variable">$pdo</span></span>) </span>{}

    <span class="hljs-comment">/** <span class="hljs-doctag">@return</span> array&lt;int, array{id:int, nom:string, prix:string}&gt; */</span>
    <span class="hljs-keyword">public</span> <span class="hljs-function"><span class="hljs-keyword">function</span> <span class="hljs-title">parCategorie</span>(<span class="hljs-params"><span class="hljs-keyword">int</span> <span class="hljs-variable">$idCategorie</span></span>): <span class="hljs-title">array</span>
    </span>{
        <span class="hljs-variable">$stmt</span> = <span class="hljs-variable language_">$this</span>-&gt;pdo-&gt;<span class="hljs-title function_ invoke__">prepare</span>(
            <span class="hljs-string">&#x27;SELECT id, nom, prix FROM produit WHERE id_categorie = :cat AND stock &gt; 0 ORDER BY nom&#x27;</span>
        );
        <span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">execute</span>([<span class="hljs-string">&#x27;cat&#x27;</span> =&gt; <span class="hljs-variable">$idCategorie</span>]);
        <span class="hljs-keyword">return</span> <span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">fetchAll</span>();
    }

    <span class="hljs-keyword">public</span> <span class="hljs-function"><span class="hljs-keyword">function</span> <span class="hljs-title">diminuerStock</span>(<span class="hljs-params"><span class="hljs-keyword">int</span> <span class="hljs-variable">$idProduit</span>, <span class="hljs-keyword">int</span> <span class="hljs-variable">$quantite</span></span>): <span class="hljs-title">bool</span>
    </span>{
        <span class="hljs-variable">$stmt</span> = <span class="hljs-variable language_">$this</span>-&gt;pdo-&gt;<span class="hljs-title function_ invoke__">prepare</span>(<span class="hljs-string">&#x27;UPDATE produit SET stock = stock - ? WHERE id = ? AND stock &gt;= ?&#x27;</span>);
        <span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">execute</span>([<span class="hljs-variable">$quantite</span>, <span class="hljs-variable">$idProduit</span>, <span class="hljs-variable">$quantite</span>]);
        <span class="hljs-keyword">return</span> <span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">rowCount</span>() === <span class="hljs-number">1</span>;     <span class="hljs-comment">// false si stock insuffisant</span>
    }
}</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Et en JavaScript ?</p><p>Côté Node.js, le principe est identique : <code>mysql2</code> ou <code>pg</code> acceptent des
requêtes paramétrées (<code>db.execute(&#39;… WHERE id = ?&#39;, [id])</code>), et les ORM
(Prisma, Doctrine en PHP, Eloquent dans Laravel) génèrent des requêtes
préparées pour vous.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Questions types : repérer la faille dans un extrait de code PHP qui
concatène une saisie, expliquer comment l&#39;exploiter (<code>&#39; OR 1=1 --</code>), et
réécrire le code avec <code>prepare</code> / <code>execute</code>. Mentionnez aussi le compte
applicatif à droits limités : c&#39;est la réponse « défense en profondeur »
attendue.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>PDO : <code>new PDO(dsn, user, mdp, [ERRMODE_EXCEPTION…])</code>.</li>
<li><strong>Jamais</strong> de saisie concaténée dans une requête : <code>prepare</code> + <code>execute</code>
avec des paramètres <code>?</code> ou <code>:nom</code>.</li>
<li>Noms de colonnes / tri : liste blanche.</li>
<li>Défense en profondeur : moindre privilège, erreurs masquées, validation,
<code>htmlspecialchars</code>, <code>password_hash</code>.</li>
</ul>
</aside>
`,exercise:{number:18,title:`L'audit du formulaire de connexion`,type:`exercise`,hints:[`<p>La règle d&#39;or : jamais de saisie concaténée dans une requête, toujours prepare + execute.</p>
`,`<p>Ce qui ne peut pas être un paramètre (nom de colonne, ASC/DESC) se choisit dans une liste blanche.</p>
`],storyHtml:`<p>Un client signale qu&#39;il a pu se connecter au compte d&#39;un autre en tapant
« des caractères bizarres » dans le formulaire. Vous ouvrez le code PHP de
la page de connexion de TechNova… et vous trouvez une requête construite par
concaténation.</p>
`,instructionsHtml:``,solutionNotesHtml:``,solutionAfterAttempts:2,passScore:.8,steps:[{type:`qcm`,title:`Comprendre et corriger la faille`,questions:[{prompt:`Le code exécute : "SELECT * FROM client WHERE email = '" . $_POST['email'] . "'". Comment s'appelle cette faille ?`,choices:[`Injection SQL`,`Faille XSS`,`Attaque par force brute`,`Déni de service`],answer:0,explanation:`La saisie est collée dans la requête et peut en modifier la structure : c'est une injection SQL.`},{prompt:`Quelle saisie dans le champ e-mail permet de contourner la vérification ?`,choices:[`' OR 1=1 -- `,`admin@technova.fr`,`<script>alert(1)<\/script>`,`SELECT * FROM client`],answer:0,explanation:`L'apostrophe ferme la chaîne, OR 1=1 rend la condition toujours vraie, et -- commente la suite de la requête.`},{prompt:`Quelle est la correction recommandée ?`,choices:[`Une requête préparée : prepare('… WHERE email = ?') puis execute([$email])`,`Supprimer les apostrophes de la saisie avec str_replace`,`Vérifier que l'e-mail contient un @`,`Mettre la requête dans un try/catch`],answer:0,explanation:`Les requêtes préparées séparent le code SQL des données : la saisie ne peut plus être interprétée comme du SQL.`},{prompt:`Un paramètre ?tri=prix choisit la colonne de ORDER BY. Comment le sécuriser ?`,choices:[`Vérifier que la valeur appartient à une liste blanche de colonnes autorisées`,`Le passer comme paramètre de requête préparée`,`L'échapper avec htmlspecialchars`,`Aucune précaution n'est nécessaire`],answer:0,explanation:`Les noms de colonnes ne peuvent pas être des paramètres préparés : on les choisit dans une liste fixe.`},{prompt:`Quelle option PDO fait lever une exception à chaque erreur SQL ?`,choices:[`PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION`,`PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC`,`PDO::ATTR_PERSISTENT => true`,`PDO::ATTR_CASE => PDO::CASE_LOWER`],answer:0,explanation:`Sans ERRMODE_EXCEPTION, une requête fausse peut échouer silencieusement.`},{prompt:`Comment écrire une recherche « nom contient $mot » de façon sûre ?`,choices:[`prepare('… WHERE nom LIKE ?') puis execute(['%' . $mot . '%'])`,`prepare("… WHERE nom LIKE '%$mot%'")`,`prepare('… WHERE nom LIKE %?%')`,`query("… WHERE nom LIKE '%" . addslashes($mot) . "%'")`],answer:0,explanation:`Les jokers % font partie de la valeur transmise ; la requête ne contient qu'un emplacement.`},{prompt:`Même avec des requêtes préparées partout, pourquoi utiliser un compte SQL aux droits limités ?`,choices:[`Défense en profondeur : si une faille subsiste, les dégâts possibles sont limités`,`Parce que les requêtes préparées ne marchent qu'avec un compte limité`,`Pour accélérer les requêtes`,`Ce n'est pas utile`],answer:0,explanation:`Plusieurs couches de protection : une erreur dans l'une est rattrapée par les autres.`},{prompt:`Après un INSERT d'une commande, quelle méthode PDO donne l'id généré ?`,choices:[`$pdo->lastInsertId()`,`$stmt->rowCount()`,`$stmt->fetchColumn()`,`$pdo->query('SELECT id')`],answer:0,explanation:`lastInsertId() renvoie la valeur AUTO_INCREMENT générée par le dernier INSERT de la connexion.`},{prompt:`Que faut-il afficher à l'utilisateur quand une requête SQL échoue ?`,choices:[`Un message générique, et journaliser le détail de l'erreur côté serveur`,`Le message d'erreur complet de MySQL`,`La requête SQL qui a échoué`,`Le contenu de la table`],answer:0,explanation:`Les messages d'erreur détaillés aident l'attaquant à comprendre la structure de la base.`}]},{type:`saisie`,title:`Le vocabulaire PDO`,questions:[{prompt:`Quelle méthode de PDO prépare une requête avec des emplacements ?`,accept:[`prepare`,`prepare()`,`$pdo->prepare()`,`->prepare()`]},{prompt:`Quelle méthode de PDOStatement exécute une requête préparée avec ses valeurs ?`,accept:[`execute`,`execute()`,`$stmt->execute()`,`->execute()`]},{prompt:`Quelle méthode récupère toutes les lignes d'un résultat dans un tableau ?`,accept:[`fetchAll`,`fetchAll()`,`$stmt->fetchAll()`,`->fetchAll()`]},{prompt:`Quelle fonction PHP vérifie un mot de passe saisi contre un hachage stocké ?`,accept:[`password_verify`,`password_verify()`]}]}],code:null,data:null}};export{e as default};