var e={summary:{number:16,title:`Procédures stockées et fonctions (MySQL)`,chapter:`Programmer la base`,description:`Programmer dans le SGBD : CREATE PROCEDURE et CALL, paramètres IN / OUT, variables, IF, boucles, curseurs, et fonctions stockées.`,concepts:[`sql.procedure`,`sql.fonction-stockee`,`sql.variables`,`sql.curseur`],items:[],requires:[`15-declencheurs`],estimatedMinutes:50,track:`programmation/sql`,slug:`16-procedures-et-fonctions`,hasExercise:!0,stepTypes:[`qcm`,`saisie`],exerciseTitle:`Le code qui vit dans la base`,exerciseType:`exercise`},html:`<h2 id="du-code-range-dans-la-base">Du code rangé dans la base</h2>
<p>Une <strong>procédure stockée</strong> est un programme (des instructions SQL, des
variables, des conditions, des boucles) <strong>enregistré dans la base</strong> et exécuté
par le SGBD quand on l&#39;appelle. Une <strong>fonction stockée</strong> est une procédure qui
<strong>renvoie une valeur</strong> et s&#39;utilise dans une requête, comme <code>ROUND</code> ou
<code>CONCAT</code>.</p>
<p>Avantages :</p>
<ul>
<li><strong>réutilisation</strong> : la même règle (« valider une commande ») est codée une
fois, et appelée depuis le site web, l&#39;application interne, un script…</li>
<li><strong>sécurité</strong> : on peut donner le droit d&#39;<strong>exécuter</strong> une procédure sans
donner le droit de modifier directement les tables (leçon 17) ;</li>
<li><strong>performance</strong> : plusieurs requêtes s&#39;exécutent sur le serveur en un seul
aller-retour.</li>
</ul>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>SQLite n&#39;a <strong>ni procédures ni fonctions stockées</strong> (on les écrit dans le
langage de l&#39;application) : les exemples de cette leçon ne s&#39;exécutent donc
pas sur ce site. L&#39;exercice est un questionnaire. Pour vous entraîner,
installez MySQL ou MariaDB (avec XAMPP, WAMP ou Docker) et utilisez
phpMyAdmin ou MySQL Workbench.</p>
</aside>
<h2 id="creer-et-appeler-une-procedure">Créer et appeler une procédure</h2>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">PROCEDURE</span> produits_en_rupture()
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> stock <span class="hljs-operator">=</span> <span class="hljs-number">0</span>;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;

<span class="hljs-keyword">CALL</span> produits_en_rupture();</code></pre>
<p>Comme pour les déclencheurs, <code>DELIMITER</code> permet d&#39;écrire des <code>;</code> dans le corps.</p>
<h2 id="les-parametres-in-out-inout">Les paramètres : IN, OUT, INOUT</h2>
<table>
<thead>
<tr>
<th>Mode</th>
<th>Rôle</th>
</tr>
</thead>
<tbody><tr>
<td><code>IN</code> (par défaut)</td>
<td>valeur <strong>reçue</strong> par la procédure</td>
</tr>
<tr>
<td><code>OUT</code></td>
<td>valeur <strong>renvoyée</strong> à l&#39;appelant</td>
</tr>
<tr>
<td><code>INOUT</code></td>
<td>reçue, modifiée, et renvoyée</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">PROCEDURE</span> produits_categorie(<span class="hljs-keyword">IN</span> p_libelle <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">50</span>))
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">SELECT</span> p.nom, p.prix
  <span class="hljs-keyword">FROM</span>   produit p
  <span class="hljs-keyword">JOIN</span>   categorie c <span class="hljs-keyword">ON</span> c.id <span class="hljs-operator">=</span> p.id_categorie
  <span class="hljs-keyword">WHERE</span>  c.libelle <span class="hljs-operator">=</span> p_libelle;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>

<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">PROCEDURE</span> nb_commandes_client(<span class="hljs-keyword">IN</span> p_id_client <span class="hljs-type">INT</span>, <span class="hljs-keyword">OUT</span> p_nb <span class="hljs-type">INT</span>)
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">INTO</span> p_nb <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> id_client <span class="hljs-operator">=</span> p_id_client;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;

<span class="hljs-keyword">CALL</span> produits_categorie(<span class="hljs-string">&#x27;Stockage&#x27;</span>);
<span class="hljs-keyword">CALL</span> nb_commandes_client(<span class="hljs-number">1</span>, <span class="hljs-variable">@nb</span>);   <span class="hljs-comment">-- @nb : variable de session qui reçoit le résultat</span>
<span class="hljs-keyword">SELECT</span> <span class="hljs-variable">@nb</span>;                          <span class="hljs-comment">-- 3</span></code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Préfixez les paramètres (<code>p_</code>) et les variables (<code>v_</code>) : un paramètre nommé
comme une colonne (<code>id_client</code>) rendrait <code>WHERE id_client = id_client</code>
toujours vrai !</p>
</aside>
<h2 id="variables-conditions-et-boucles">Variables, conditions et boucles</h2>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">PROCEDURE</span> reapprovisionner(<span class="hljs-keyword">IN</span> p_id_produit <span class="hljs-type">INT</span>, <span class="hljs-keyword">IN</span> p_seuil <span class="hljs-type">INT</span>)
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">DECLARE</span> v_stock <span class="hljs-type">INT</span>;                       <span class="hljs-comment">-- variable locale (au début du bloc)</span>
  <span class="hljs-keyword">SELECT</span> stock <span class="hljs-keyword">INTO</span> v_stock <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> p_id_produit;

  IF v_stock <span class="hljs-keyword">IS</span> <span class="hljs-keyword">NULL</span> <span class="hljs-keyword">THEN</span>
    SIGNAL <span class="hljs-keyword">SQLSTATE</span> <span class="hljs-string">&#x27;45000&#x27;</span> <span class="hljs-keyword">SET</span> MESSAGE_TEXT <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Produit inconnu&#x27;</span>;
  ELSEIF v_stock <span class="hljs-operator">&lt;</span> p_seuil <span class="hljs-keyword">THEN</span>
    <span class="hljs-keyword">UPDATE</span> produit <span class="hljs-keyword">SET</span> stock <span class="hljs-operator">=</span> p_seuil <span class="hljs-operator">*</span> <span class="hljs-number">2</span> <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> p_id_produit;
  <span class="hljs-keyword">ELSE</span>
    <span class="hljs-keyword">SELECT</span> <span class="hljs-string">&#x27;Stock suffisant&#x27;</span> <span class="hljs-keyword">AS</span> message;
  <span class="hljs-keyword">END</span> IF;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;</code></pre>
<ul>
<li><code>DECLARE nom TYPE [DEFAULT valeur];</code> déclare une variable locale ;</li>
<li><code>SET v = expression;</code> ou <code>SELECT … INTO v …</code> lui donne une valeur ;</li>
<li><code>IF … THEN … ELSEIF … ELSE … END IF;</code> et <code>CASE … END CASE;</code> ;</li>
<li>boucles : <code>WHILE condition DO … END WHILE;</code>,
<code>REPEAT … UNTIL condition END REPEAT;</code>, et <code>LOOP</code> avec <code>LEAVE</code>.</li>
</ul>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Créer les 12 lignes d&#x27;objectifs mensuels d&#x27;une année</span>
<span class="hljs-keyword">DECLARE</span> v_mois <span class="hljs-type">INT</span> <span class="hljs-keyword">DEFAULT</span> <span class="hljs-number">1</span>;
WHILE v_mois <span class="hljs-operator">&lt;=</span> <span class="hljs-number">12</span> DO
  <span class="hljs-keyword">INSERT INTO</span> objectif (annee, mois, montant) <span class="hljs-keyword">VALUES</span> (p_annee, v_mois, <span class="hljs-number">10000</span>);
  <span class="hljs-keyword">SET</span> v_mois <span class="hljs-operator">=</span> v_mois <span class="hljs-operator">+</span> <span class="hljs-number">1</span>;
<span class="hljs-keyword">END</span> WHILE;</code></pre>
<h2 id="les-curseurs-parcourir-un-resultat-ligne-par-ligne">Les curseurs : parcourir un résultat ligne par ligne</h2>
<p>Un <strong>curseur</strong> permet de traiter les lignes d&#39;un <code>SELECT</code> <strong>une par une</strong>
(rarement indispensable : une seule requête ensembliste est presque toujours
plus simple et plus rapide).</p>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">PROCEDURE</span> relancer_clients_inactifs()
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">DECLARE</span> v_fini <span class="hljs-type">BOOLEAN</span> <span class="hljs-keyword">DEFAULT</span> <span class="hljs-literal">FALSE</span>;
  <span class="hljs-keyword">DECLARE</span> v_email <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">100</span>);
  <span class="hljs-keyword">DECLARE</span> cur <span class="hljs-keyword">CURSOR</span> <span class="hljs-keyword">FOR</span>
    <span class="hljs-keyword">SELECT</span> email <span class="hljs-keyword">FROM</span> client cl
    <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">EXISTS</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> commande c <span class="hljs-keyword">WHERE</span> c.id_client <span class="hljs-operator">=</span> cl.id)
      <span class="hljs-keyword">AND</span> email <span class="hljs-keyword">IS</span> <span class="hljs-keyword">NOT NULL</span>;
  <span class="hljs-keyword">DECLARE</span> CONTINUE HANDLER <span class="hljs-keyword">FOR</span> <span class="hljs-keyword">NOT</span> FOUND <span class="hljs-keyword">SET</span> v_fini <span class="hljs-operator">=</span> <span class="hljs-literal">TRUE</span>;  <span class="hljs-comment">-- fin du résultat</span>

  <span class="hljs-keyword">OPEN</span> cur;
  boucle: LOOP
    <span class="hljs-keyword">FETCH</span> cur <span class="hljs-keyword">INTO</span> v_email;                <span class="hljs-comment">-- ligne suivante</span>
    IF v_fini <span class="hljs-keyword">THEN</span> LEAVE boucle; <span class="hljs-keyword">END</span> IF;
    <span class="hljs-keyword">INSERT INTO</span> mail_a_envoyer (destinataire, objet) <span class="hljs-keyword">VALUES</span> (v_email, <span class="hljs-string">&#x27;Vous nous manquez !&#x27;</span>);
  <span class="hljs-keyword">END</span> LOOP;
  <span class="hljs-keyword">CLOSE</span> cur;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;</code></pre>
<p>L&#39;ordre des déclarations est imposé : <strong>variables</strong>, puis <strong>curseurs</strong>, puis
<strong>gestionnaires</strong> (<code>HANDLER</code>).</p>
<h2 id="les-fonctions-stockees">Les fonctions stockées</h2>
<p>Une fonction <strong>renvoie une valeur</strong> avec <code>RETURN</code> et s&#39;utilise dans une
requête :</p>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">FUNCTION</span> prix_ttc(p_prix_ht <span class="hljs-type">DECIMAL</span>(<span class="hljs-number">8</span>,<span class="hljs-number">2</span>))
<span class="hljs-keyword">RETURNS</span> <span class="hljs-type">DECIMAL</span>(<span class="hljs-number">8</span>,<span class="hljs-number">2</span>)
<span class="hljs-keyword">DETERMINISTIC</span>
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">RETURN</span> ROUND(p_prix_ht <span class="hljs-operator">*</span> <span class="hljs-number">1.2</span>, <span class="hljs-number">2</span>);
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>

<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">FUNCTION</span> ca_client(p_id_client <span class="hljs-type">INT</span>)
<span class="hljs-keyword">RETURNS</span> <span class="hljs-type">DECIMAL</span>(<span class="hljs-number">10</span>,<span class="hljs-number">2</span>)
<span class="hljs-keyword">READS</span> <span class="hljs-keyword">SQL</span> DATA
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">DECLARE</span> v_total <span class="hljs-type">DECIMAL</span>(<span class="hljs-number">10</span>,<span class="hljs-number">2</span>);
  <span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">COALESCE</span>(<span class="hljs-built_in">SUM</span>(lc.quantite <span class="hljs-operator">*</span> lc.prix_unitaire), <span class="hljs-number">0</span>) <span class="hljs-keyword">INTO</span> v_total
  <span class="hljs-keyword">FROM</span>   commande c <span class="hljs-keyword">JOIN</span> ligne_commande lc <span class="hljs-keyword">ON</span> lc.id_commande <span class="hljs-operator">=</span> c.id
  <span class="hljs-keyword">WHERE</span>  c.id_client <span class="hljs-operator">=</span> p_id_client <span class="hljs-keyword">AND</span> c.statut <span class="hljs-operator">&lt;&gt;</span> <span class="hljs-string">&#x27;annulée&#x27;</span>;
  <span class="hljs-keyword">RETURN</span> v_total;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;

<span class="hljs-keyword">SELECT</span> nom, prix, prix_ttc(prix) <span class="hljs-keyword">AS</span> ttc <span class="hljs-keyword">FROM</span> produit;
<span class="hljs-keyword">SELECT</span> nom, prenom, ca_client(id) <span class="hljs-keyword">AS</span> ca <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> ca <span class="hljs-keyword">DESC</span>;</code></pre>
<p><code>DETERMINISTIC</code> (même entrée → même résultat) ou <code>READS SQL DATA</code> (la fonction
lit des tables) sont exigés par MySQL lorsque la journalisation binaire est
active.</p>
<h2 id="procedure-fonction-ou-declencheur">Procédure, fonction ou déclencheur ?</h2>
<table>
<thead>
<tr>
<th></th>
<th>Procédure</th>
<th>Fonction</th>
<th>Déclencheur</th>
</tr>
</thead>
<tbody><tr>
<td>Lancement</td>
<td><code>CALL p(…)</code></td>
<td>dans une requête : <code>SELECT f(…)</code></td>
<td>automatique (INSERT, UPDATE, DELETE)</td>
</tr>
<tr>
<td>Renvoie</td>
<td>des résultats, des paramètres <code>OUT</code></td>
<td><strong>une</strong> valeur (<code>RETURN</code>)</td>
<td>rien</td>
</tr>
<tr>
<td>Paramètres</td>
<td><code>IN</code>, <code>OUT</code>, <code>INOUT</code></td>
<td><code>IN</code> uniquement</td>
<td>aucun (<code>NEW</code>, <code>OLD</code>)</td>
</tr>
<tr>
<td>Usage typique</td>
<td>un traitement complet (valider une commande)</td>
<td>un calcul réutilisable</td>
<td>une règle toujours vraie</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SHOW</span> <span class="hljs-keyword">PROCEDURE</span> STATUS;  <span class="hljs-keyword">SHOW</span> <span class="hljs-keyword">FUNCTION</span> STATUS;     <span class="hljs-comment">-- lister</span>
<span class="hljs-keyword">DROP</span> <span class="hljs-keyword">PROCEDURE</span> IF <span class="hljs-keyword">EXISTS</span> reapprovisionner;        <span class="hljs-comment">-- supprimer</span>
<span class="hljs-keyword">DROP</span> <span class="hljs-keyword">FUNCTION</span>  IF <span class="hljs-keyword">EXISTS</span> prix_ttc;</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Depuis PHP avec PDO : <code>$stmt = $pdo-&gt;prepare(&#39;CALL produits_categorie(?)&#39;); $stmt-&gt;execute([&#39;Stockage&#39;]); $produits = $stmt-&gt;fetchAll();</code>. Pour un
paramètre <code>OUT</code>, on passe une variable de session :
<code>$pdo-&gt;exec(&#39;CALL nb_commandes_client(1, @nb)&#39;);</code> puis
<code>$pdo-&gt;query(&#39;SELECT @nb&#39;)-&gt;fetchColumn();</code>.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>À l&#39;écrit, on vous demande d&#39;écrire ou de compléter une procédure ou une
fonction courte : la structure <code>DELIMITER // CREATE … BEGIN … END //</code>, les
paramètres typés, <code>DECLARE</code>, <code>SELECT … INTO</code>, un <code>IF</code> et éventuellement une
boucle. Soignez l&#39;indentation et n&#39;oubliez pas les <code>;</code> à la fin de chaque
instruction du corps.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>CREATE PROCEDURE nom(IN p TYPE, OUT r TYPE) BEGIN … END</code> ; <code>CALL nom(…)</code>.</li>
<li><code>CREATE FUNCTION nom(p TYPE) RETURNS TYPE DETERMINISTIC BEGIN … RETURN … END</code>.</li>
<li><code>DECLARE</code>, <code>SET</code>, <code>SELECT … INTO</code>, <code>IF … END IF</code>, <code>WHILE … END WHILE</code>.</li>
<li>Curseur : <code>DECLARE … CURSOR FOR</code>, <code>HANDLER FOR NOT FOUND</code>, <code>OPEN</code>,
<code>FETCH</code>, <code>CLOSE</code>.</li>
</ul>
</aside>
`,exercise:{number:16,title:`Le code qui vit dans la base`,type:`exercise`,hints:[`<p>Procédure : CALL. Fonction : dans un SELECT, avec RETURN et RETURNS.</p>
`,`<p>Les paramètres OUT renvoient une valeur ; les variables locales se déclarent avec DECLARE au début du bloc.</p>
`],storyHtml:`<p>Yanis, développeur chez TechNova, a écrit plusieurs procédures et fonctions
MySQL pour le nouveau back-office. Avant la mise en production, il vous
demande de les relire et de compléter les parties manquantes.</p>
`,instructionsHtml:``,solutionNotesHtml:``,solutionAfterAttempts:2,passScore:.8,steps:[{type:`qcm`,title:`Lire et comprendre`,questions:[{prompt:`Comment exécute-t-on la procédure stockée produits_en_rupture ?`,choices:[`CALL produits_en_rupture();`,`SELECT produits_en_rupture();`,`EXECUTE produits_en_rupture;`,`RUN produits_en_rupture();`],answer:0,explanation:`Une procédure s'appelle avec CALL ; une fonction s'utilise dans une requête (SELECT f()).`},{prompt:`Pourquoi écrit-on DELIMITER // avant CREATE PROCEDURE ?`,choices:[`Pour que les ; du corps ne terminent pas l'instruction CREATE`,`Pour commenter la procédure`,`Pour rendre la procédure plus rapide`,`C'est obligatoire dans toute requête SQL`],answer:0,explanation:`Le client MySQL envoie une instruction à chaque ;. On change le délimiteur pour envoyer tout le bloc d'un coup.`},{prompt:`Dans nb_commandes_client(IN p_id INT, OUT p_nb INT), que permet p_nb ?`,choices:[`Renvoyer une valeur à l'appelant`,`Recevoir une valeur de l'appelant`,`Déclarer une variable locale`,`Créer une colonne`],answer:0,explanation:`Un paramètre OUT est renvoyé à l'appelant, souvent dans une variable de session : CALL nb_commandes_client(1, @nb); SELECT @nb;`},{prompt:`Quelle instruction range le résultat d'une requête dans une variable locale v_total ?`,choices:[`SELECT SUM(montant) INTO v_total FROM paiement;`,`SET v_total = SELECT SUM(montant) FROM paiement;`,`v_total := SUM(montant);`,`INSERT INTO v_total SELECT SUM(montant) FROM paiement;`],answer:0,explanation:`SELECT … INTO variable. (SET v_total = (SELECT …) avec des parenthèses fonctionne aussi.)`},{prompt:`Quelle est la principale différence entre une fonction et une procédure stockées ?`,choices:[`La fonction renvoie une valeur avec RETURN et s'utilise dans une requête`,`La fonction ne peut pas lire de table`,`La procédure s'exécute automatiquement`,`Il n'y a aucune différence`],answer:0,explanation:`Une fonction renvoie une seule valeur et s'appelle dans un SELECT ; une procédure s'appelle avec CALL.`},{prompt:`Dans un curseur, à quoi sert DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_fini = TRUE ?`,choices:[`À détecter qu'il n'y a plus de ligne à lire (FETCH)`,`À ignorer toutes les erreurs`,`À ouvrir le curseur`,`À trier le résultat`],answer:0,explanation:`Quand FETCH ne trouve plus de ligne, le gestionnaire passe v_fini à TRUE, ce qui permet de sortir de la boucle avec LEAVE.`},{prompt:`Un paramètre de procédure s'appelle id_client, comme une colonne. Que risque WHERE id_client = id_client ?`,choices:[`La condition est toujours vraie : toutes les lignes sont concernées`,`Une erreur de syntaxe`,`Aucun problème`,`La requête est plus rapide`],answer:0,explanation:`MySQL compare la colonne à elle-même. D'où la convention de préfixer les paramètres : p_id_client.`},{prompt:`Quel ordre des déclarations MySQL impose-t-il au début d'un bloc BEGIN … END ?`,choices:[`Variables, puis curseurs, puis gestionnaires (HANDLER)`,`Curseurs, puis variables, puis gestionnaires`,`Gestionnaires, puis variables, puis curseurs`,`Aucun ordre imposé`],answer:0,explanation:`DECLARE des variables d'abord, puis des curseurs, puis des HANDLER.`},{prompt:`Comment refuser une opération dans une procédure, avec le message « Produit inconnu » ?`,choices:[`SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Produit inconnu';`,`RETURN 'Produit inconnu';`,`ROLLBACK 'Produit inconnu';`,`PRINT 'Produit inconnu';`],answer:0,explanation:`SIGNAL lève une erreur personnalisée (SQLSTATE '45000') qui interrompt la procédure et remonte à l'application.`}]},{type:`saisie`,title:`Compléter le code`,questions:[{prompt:`Complétez : CREATE FUNCTION prix_ttc(p DECIMAL(8,2)) ______ DECIMAL(8,2) DETERMINISTIC BEGIN RETURN ROUND(p * 1.2, 2); END`,accept:[`RETURNS`],explanation:`On déclare le type renvoyé avec RETURNS (avec un S), et on renvoie la valeur avec RETURN.`},{prompt:`Quel mot-clé déclare une variable locale dans une procédure MySQL ?`,accept:[`DECLARE`]},{prompt:`Complétez la boucle : WHILE v_i <= 12 __ … END WHILE;`,accept:[`DO`]},{prompt:`Quel mot-clé permet de sortir d'une boucle LOOP étiquetée (ex. ______ boucle;) ?`,accept:[`LEAVE`]},{prompt:`Quel mode de paramètre est à la fois reçu et renvoyé par une procédure ?`,accept:[`INOUT`]}]}],code:null,data:null}};export{e as default};