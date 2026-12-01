var e={summary:{number:3,title:`Trier, calculer et utiliser des fonctions`,chapter:`Interroger une base`,description:`ORDER BY, LIMIT, alias AS, colonnes calculées, fonctions sur les textes, les nombres et les dates, COALESCE et CASE.`,concepts:[`sql.order-by`,`sql.limit`,`sql.alias`,`sql.calculs`,`sql.fonctions`,`sql.case`],items:[],requires:[`02-filtrer-avec-where`],estimatedMinutes:45,track:`programmation/sql`,slug:`03-trier-calculer-et-fonctions`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Le catalogue et les fiches de paie`,exerciseType:`exercise`},html:`<h2 id="trier-order-by">Trier : ORDER BY</h2>
<p>Sans <code>ORDER BY</code>, <strong>l&#39;ordre des lignes n&#39;est pas garanti</strong> : le SGBD les rend
dans l&#39;ordre qui l&#39;arrange. Pour trier :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> prix;        <span class="hljs-comment">-- croissant (ASC, par défaut)</span>
<span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> prix <span class="hljs-keyword">DESC</span>;   <span class="hljs-comment">-- décroissant</span></code></pre>
<p>On peut trier sur <strong>plusieurs colonnes</strong> : la deuxième départage les égalités
de la première.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Par ville (A → Z), puis, dans chaque ville, par nom (A → Z)</span>
<span class="hljs-keyword">SELECT</span> ville, nom, prenom <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> ville <span class="hljs-keyword">ASC</span>, nom <span class="hljs-keyword">ASC</span>;</code></pre>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p><code>ORDER BY</code> s&#39;écrit <strong>toujours en dernier</strong> (juste avant <code>LIMIT</code>). On peut trier
sur une colonne qui n&#39;est pas affichée, ou sur un alias (voir plus bas).
Les <code>NULL</code> sont placés <strong>en premier</strong> dans un tri croissant, en MySQL comme
en SQLite.</p>
</aside>
<h2 id="limiter-le-nombre-de-lignes-limit">Limiter le nombre de lignes : LIMIT</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les 3 produits les plus chers</span>
<span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> prix <span class="hljs-keyword">DESC</span> LIMIT <span class="hljs-number">3</span>;

<span class="hljs-comment">-- Pagination : 5 clients par page, page 2 (on saute les 5 premiers)</span>
<span class="hljs-keyword">SELECT</span> nom, prenom <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> nom LIMIT <span class="hljs-number">5</span> <span class="hljs-keyword">OFFSET</span> <span class="hljs-number">5</span>;</code></pre>
<p><code>LIMIT</code> sans <code>ORDER BY</code> n&#39;a pas de sens : « les 3 premiers »… selon quel ordre ?</p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>MySQL accepte aussi <code>LIMIT 5, 5</code> (décalage d&#39;abord, nombre ensuite) : c&#39;est
la même chose que <code>LIMIT 5 OFFSET 5</code>. SQL Server utilise <code>TOP 3</code> et Oracle
<code>FETCH FIRST 3 ROWS ONLY</code> : <code>LIMIT</code> n&#39;est pas universel.</p>
</aside>
<h2 id="renommer-une-colonne-les-alias-as">Renommer une colonne : les alias (AS)</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">AS</span> produit, prix <span class="hljs-keyword">AS</span> prix_ht <span class="hljs-keyword">FROM</span> produit;</code></pre>
<p>L&#39;alias renomme la colonne <strong>dans le résultat</strong> (pas dans la table). Il est
indispensable pour donner un nom lisible à une colonne calculée. S&#39;il contient
des espaces, il faut l&#39;entourer : <code>AS &quot;Prix TTC&quot;</code> (ou, dans MySQL,
<code>AS \`Prix TTC\`</code>).</p>
<h2 id="les-colonnes-calculees">Les colonnes calculées</h2>
<p>On peut calculer avec <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code> et <code>%</code> (reste de la division) :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom,
       prix <span class="hljs-operator">*</span> stock        <span class="hljs-keyword">AS</span> valeur_stock,
       ROUND(prix <span class="hljs-operator">*</span> <span class="hljs-number">1.2</span>, <span class="hljs-number">2</span>) <span class="hljs-keyword">AS</span> prix_ttc
<span class="hljs-keyword">FROM</span>   produit
<span class="hljs-keyword">ORDER</span>  <span class="hljs-keyword">BY</span> valeur_stock <span class="hljs-keyword">DESC</span>;</code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Calcul avec <code>NULL</code> = <code>NULL</code> : <code>salaire * 12</code> vaut <code>NULL</code> pour la stagiaire
dont le salaire n&#39;est pas renseigné. Et dans SQLite, <code>10 / 4</code> vaut <strong>2</strong>
(division entière de deux entiers) alors que MySQL donne <code>2.5000</code>. Sur ce
site, écrivez <code>10 / 4.0</code> ou <code>prix * 1.0 / quantite</code> pour forcer un résultat
décimal.</p>
</aside>
<h2 id="les-fonctions-les-plus-utiles">Les fonctions les plus utiles</h2>
<h3 id="sur-les-nombres">Sur les nombres</h3>
<table>
<thead>
<tr>
<th>Fonction</th>
<th>Rôle</th>
<th>Exemple → résultat</th>
</tr>
</thead>
<tbody><tr>
<td><code>ROUND(x, n)</code></td>
<td>arrondit à n décimales</td>
<td><code>ROUND(167.876, 2)</code> → 167.88</td>
</tr>
<tr>
<td><code>ABS(x)</code></td>
<td>valeur absolue</td>
<td><code>ABS(-5)</code> → 5</td>
</tr>
<tr>
<td><code>FLOOR(x)</code> / <code>CEIL(x)</code></td>
<td>arrondi inférieur / supérieur</td>
<td><code>FLOOR(2.7)</code> → 2</td>
</tr>
</tbody></table>
<h3 id="sur-les-textes">Sur les textes</h3>
<table>
<thead>
<tr>
<th>Fonction</th>
<th>Rôle</th>
<th>Exemple → résultat</th>
</tr>
</thead>
<tbody><tr>
<td><code>CONCAT(a, b, …)</code></td>
<td>met bout à bout</td>
<td><code>CONCAT(prenom, &#39; &#39;, nom)</code> → Alice Durand</td>
</tr>
<tr>
<td><code>UPPER(t)</code> / <code>LOWER(t)</code></td>
<td>majuscules / minuscules</td>
<td><code>UPPER(&#39;lyon&#39;)</code> → LYON</td>
</tr>
<tr>
<td><code>LENGTH(t)</code></td>
<td>longueur</td>
<td><code>LENGTH(&#39;Lyon&#39;)</code> → 4</td>
</tr>
<tr>
<td><code>SUBSTRING(t, début, longueur)</code></td>
<td>extrait (1er caractère = 1)</td>
<td><code>SUBSTRING(&#39;69003&#39;, 1, 2)</code> → 69</td>
</tr>
<tr>
<td><code>LEFT(t, n)</code> / <code>RIGHT(t, n)</code></td>
<td>n premiers / derniers caractères</td>
<td><code>LEFT(&#39;69003&#39;, 2)</code> → 69</td>
</tr>
<tr>
<td><code>REPLACE(t, a, b)</code></td>
<td>remplace a par b</td>
<td><code>REPLACE(&#39;Nova 14&#39;, &#39; &#39;, &#39;-&#39;)</code> → Nova-14</td>
</tr>
<tr>
<td><code>TRIM(t)</code></td>
<td>retire les espaces autour</td>
<td><code>TRIM(&#39;  ok &#39;)</code> → ok</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> CONCAT(<span class="hljs-built_in">UPPER</span>(nom), <span class="hljs-string">&#x27; &#x27;</span>, prenom) <span class="hljs-keyword">AS</span> client,
       <span class="hljs-keyword">LEFT</span>(code_postal, <span class="hljs-number">2</span>)            <span class="hljs-keyword">AS</span> departement
<span class="hljs-keyword">FROM</span>   client;</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Dans MySQL, <code>LENGTH</code> compte les <strong>octets</strong> (« é » en compte 2) : utilisez
<code>CHAR_LENGTH</code> pour compter les caractères. Dans SQLite, <code>LENGTH</code> compte les
caractères, et <code>UPPER</code> ne transforme que les lettres sans accent. SQLite
utilise aussi <code>||</code> pour concaténer (<code>prenom || &#39; &#39; || nom</code>).</p>
</aside>
<h3 id="sur-les-dates">Sur les dates</h3>
<table>
<thead>
<tr>
<th>Fonction (MySQL)</th>
<th>Rôle</th>
<th>Exemple → résultat</th>
</tr>
</thead>
<tbody><tr>
<td><code>YEAR(d)</code>, <code>MONTH(d)</code>, <code>DAY(d)</code></td>
<td>année, mois, jour</td>
<td><code>YEAR(&#39;2026-03-10&#39;)</code> → 2026</td>
</tr>
<tr>
<td><code>CURDATE()</code>, <code>NOW()</code></td>
<td>date du jour, date et heure</td>
<td>—</td>
</tr>
<tr>
<td><code>DATEDIFF(d1, d2)</code></td>
<td>nombre de jours de d2 à d1</td>
<td><code>DATEDIFF(&#39;2026-03-10&#39;, &#39;2026-03-01&#39;)</code> → 9</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les commandes de 2026</span>
<span class="hljs-keyword">SELECT</span> id, date_commande <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2026</span>;</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>SQLite n&#39;a pas <code>YEAR</code>, <code>MONTH</code>, <code>DAY</code>, <code>DATEDIFF</code>, <code>CURDATE</code>, <code>NOW</code>, <code>LEFT</code>
ni <code>RIGHT</code> : ce site les <strong>ajoute</strong> pour que vous puissiez écrire comme dans
MySQL. L&#39;équivalent SQLite natif de <code>YEAR(d)</code> est <code>strftime(&#39;%Y&#39;, d)</code>.
MySQL a aussi <code>DATE_ADD(d, INTERVAL 30 DAY)</code> et <code>DATE_FORMAT(d, &#39;%d/%m/%Y&#39;)</code>.</p>
</aside>
<h3 id="remplacer-null-coalesce">Remplacer NULL : COALESCE</h3>
<p><code>COALESCE(a, b, …)</code> renvoie la <strong>première valeur non NULL</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, <span class="hljs-built_in">COALESCE</span>(email, <span class="hljs-string">&#x27;pas d&#x27;&#x27;e-mail&#x27;</span>) <span class="hljs-keyword">AS</span> contact <span class="hljs-keyword">FROM</span> client;
<span class="hljs-keyword">SELECT</span> nom, <span class="hljs-built_in">COALESCE</span>(salaire, <span class="hljs-number">0</span>) <span class="hljs-operator">*</span> <span class="hljs-number">12</span> <span class="hljs-keyword">AS</span> salaire_annuel <span class="hljs-keyword">FROM</span> employe;</code></pre>
<p>(<code>IFNULL(a, b)</code> fait la même chose avec deux valeurs, dans MySQL et SQLite.)</p>
<h2 id="des-conditions-dans-le-select-case">Des conditions dans le SELECT : CASE</h2>
<p><code>CASE</code> choisit une valeur selon des conditions, testées <strong>dans l&#39;ordre</strong> ; la
première vraie l&#39;emporte :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, stock,
       <span class="hljs-keyword">CASE</span>
         <span class="hljs-keyword">WHEN</span> stock <span class="hljs-operator">=</span> <span class="hljs-number">0</span>   <span class="hljs-keyword">THEN</span> <span class="hljs-string">&#x27;rupture&#x27;</span>
         <span class="hljs-keyword">WHEN</span> stock <span class="hljs-operator">&lt;</span> <span class="hljs-number">10</span>  <span class="hljs-keyword">THEN</span> <span class="hljs-string">&#x27;stock faible&#x27;</span>
         <span class="hljs-keyword">ELSE</span>                  <span class="hljs-string">&#x27;disponible&#x27;</span>
       <span class="hljs-keyword">END</span> <span class="hljs-keyword">AS</span> disponibilite
<span class="hljs-keyword">FROM</span>   produit;</code></pre>
<p>Sans <code>ELSE</code>, les lignes qui ne vérifient aucune condition obtiennent <code>NULL</code>.</p>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>C&#39;est l&#39;équivalent d&#39;un <code>if / elseif / else</code> (ou d&#39;un <code>match</code>) appliqué à
chaque ligne. Faire ce calcul <strong>dans la requête</strong> évite de le recoder en PHP.</p>
</aside>
<h2 id="l-39-ordre-des-clauses">L&#39;ordre des clauses</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   colonnes, calculs <span class="hljs-keyword">AS</span> alias   <span class="hljs-comment">-- 5. ce qu&#x27;on affiche</span>
<span class="hljs-keyword">FROM</span>     <span class="hljs-keyword">table</span>                        <span class="hljs-comment">-- 1. la source</span>
<span class="hljs-keyword">WHERE</span>    <span class="hljs-keyword">condition</span>                    <span class="hljs-comment">-- 2. le filtre des lignes</span>
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> colonne <span class="hljs-keyword">DESC</span>                 <span class="hljs-comment">-- 6. le tri</span>
LIMIT    n;                           <span class="hljs-comment">-- 7. la coupe</span></code></pre>
<p>(Les étapes 3 et 4, <code>GROUP BY</code> et <code>HAVING</code>, arrivent à la leçon suivante.)</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Un alias défini dans le <code>SELECT</code> peut servir dans <code>ORDER BY</code> (évalué
après), mais <strong>pas dans <code>WHERE</code></strong> (évalué avant) : écrivez
<code>WHERE prix * stock &gt; 1000</code>, pas <code>WHERE valeur_stock &gt; 1000</code>.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>ORDER BY col [ASC|DESC], …</code> trie ; <code>LIMIT n OFFSET m</code> coupe.</li>
<li><code>AS</code> donne un nom aux colonnes, surtout aux calculs.</li>
<li>Fonctions : <code>ROUND</code>, <code>CONCAT</code>, <code>UPPER</code>, <code>LENGTH</code>, <code>SUBSTRING</code>, <code>YEAR</code>,
<code>DATEDIFF</code>, <code>COALESCE</code>…</li>
<li><code>CASE WHEN … THEN … ELSE … END</code> : une valeur différente selon la ligne.</li>
</ul>
</aside>
`,exercise:{number:3,title:`Le catalogue et les fiches de paie`,type:`exercise`,hints:[`<p>Q2 : <code>ORDER BY prix DESC LIMIT 3</code>. Q3 : <code>ROUND(prix * 1.2, 2) AS prix_ttc</code>.
Q8 : <code>ORDER BY nom LIMIT 5 OFFSET 5</code>.</p>
`,`<p>Q4 : <code>CONCAT(UPPER(nom), &#39; &#39;, prenom) AS client</code>. Q5 : filtrez avec
<code>WHERE stock &gt; 0</code>, et triez sur l&#39;alias <code>valeur_stock</code>.</p>
`,`<p>Q6 : testez NULL <strong>en premier</strong> :
<code>CASE WHEN salaire IS NULL THEN &#39;inconnu&#39; WHEN salaire &gt;= 3500 THEN &#39;élevé&#39; WHEN salaire &gt;= 2500 THEN &#39;moyen&#39; ELSE &#39;standard&#39; END AS niveau</code>.</p>
`],storyHtml:`<p>TechNova prépare son nouveau catalogue et un tableau de bord pour la
direction. Les données brutes ne suffisent plus : il faut <strong>trier</strong>,
<strong>calculer</strong> et <strong>présenter</strong> les résultats proprement.</p>
`,instructionsHtml:`<p>Quand un nom de colonne est imposé (en <code>code</code>), utilisez un alias <code>AS</code>.</p>
<ol>
<li><strong>Q1</strong> — <code>nom</code> et <code>prix</code> de tous les produits, <strong>du plus cher au moins
cher</strong> ;</li>
<li><strong>Q2</strong> — les <strong>3 produits les plus chers</strong> (<code>nom</code>, <code>prix</code>) ;</li>
<li><strong>Q3</strong> — <code>nom</code> et <code>prix_ttc</code> de chaque produit : prix × 1,2 <strong>arrondi à
2 décimales</strong> ;</li>
<li><strong>Q4</strong> — une seule colonne <code>client</code> au format <code>DURAND Alice</code> (nom en
majuscules, une espace, prénom), triée par nom ;</li>
<li><strong>Q5</strong> — <code>nom</code> et <code>valeur_stock</code> (prix × stock) des produits <strong>en
stock</strong>, de la plus grande valeur à la plus petite ;</li>
<li><strong>Q6</strong> — <code>nom</code>, <code>salaire</code> et <code>niveau</code> de chaque employé : <code>&#39;inconnu&#39;</code> si
le salaire est NULL, <code>&#39;élevé&#39;</code> à partir de 3 500 €, <code>&#39;moyen&#39;</code> à partir de
2 500 €, sinon <code>&#39;standard&#39;</code> ;</li>
<li><strong>Q7</strong> — <code>id</code> et <code>date_commande</code> des commandes passées <strong>en 2026</strong> (avec
la fonction <code>YEAR</code>) ;</li>
<li><strong>Q8</strong> — <code>nom</code> et <code>prenom</code> des clients <strong>6 à 10</strong> dans l&#39;ordre
alphabétique des noms (deuxième « page » de 5).</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Les questions « triées » vérifient aussi <strong>l&#39;ordre</strong> des lignes.</li>
<li>Q6 : l&#39;ordre des <code>WHEN</code> compte. Si <code>salaire &gt;= 2500</code> était testé avant
<code>salaire &gt;= 3500</code>, la directrice serait classée « moyen ».</li>
<li>Q7 : <code>YEAR(date_commande) = 2026</code> est lisible ; <code>date_commande BETWEEN &#39;2026-01-01&#39; AND &#39;2026-12-31&#39;</code> donne le même résultat et permet au SGBD
d&#39;utiliser un index (leçon 13).</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Produits du plus cher au moins cher (nom, prix)


-- Q2. Les 3 produits les plus chers (nom, prix)


-- Q3. Prix TTC arrondi à 2 décimales (nom, prix_ttc)


-- Q4. Colonne client « DURAND Alice », triée par nom


-- Q5. Valeur du stock des produits en stock, décroissante (nom, valeur_stock)


-- Q6. Niveau de salaire (nom, salaire, niveau)


-- Q7. Commandes de 2026 (id, date_commande)


-- Q8. Clients 6 à 10 par ordre alphabétique (nom, prenom)

`,solution:`-- Q1. Produits du plus cher au moins cher (nom, prix)
SELECT nom, prix FROM produit ORDER BY prix DESC;

-- Q2. Les 3 produits les plus chers (nom, prix)
SELECT nom, prix FROM produit ORDER BY prix DESC LIMIT 3;

-- Q3. Prix TTC arrondi à 2 décimales (nom, prix_ttc)
SELECT nom, ROUND(prix * 1.2, 2) AS prix_ttc FROM produit;

-- Q4. Colonne client « DURAND Alice », triée par nom
SELECT CONCAT(UPPER(nom), ' ', prenom) AS client FROM client ORDER BY nom;

-- Q5. Valeur du stock des produits en stock, décroissante (nom, valeur_stock)
SELECT nom, prix * stock AS valeur_stock
FROM   produit
WHERE  stock > 0
ORDER  BY valeur_stock DESC;

-- Q6. Niveau de salaire (nom, salaire, niveau)
SELECT nom, salaire,
       CASE
         WHEN salaire IS NULL THEN 'inconnu'
         WHEN salaire >= 3500 THEN 'élevé'
         WHEN salaire >= 2500 THEN 'moyen'
         ELSE 'standard'
       END AS niveau
FROM   employe;

-- Q7. Commandes de 2026 (id, date_commande)
SELECT id, date_commande FROM commande WHERE YEAR(date_commande) = 2026;

-- Q8. Clients 6 à 10 par ordre alphabétique (nom, prenom)
SELECT nom, prenom FROM client ORDER BY nom LIMIT 5 OFFSET 5;
`,tests:`-- @test Q1 : produits triés par prix décroissant
-- @result Q1 ordered
-- @test Q2 : les 3 produits les plus chers
-- @result Q2 ordered
-- @test Q3 : colonne prix_ttc arrondie
-- @result Q3 names
-- @test Q4 : colonne client « NOM Prénom » triée
-- @result Q4 ordered names
-- @test Q5 : valeur du stock décroissante
-- @result Q5 ordered names
-- @test Q6 : niveau de salaire
-- @result Q6 names
-- @test Q7 : commandes de 2026
-- @result Q7
-- @test Q8 : deuxième page de clients
-- @result Q8 ordered
`,files:[{name:`technova.sql`,content:`-- ════════════════════════════════════════════════════════════════════════
--  TechNova : boutique en ligne de matériel informatique (fil rouge)
--
--  categorie (id, libelle)
--  produit (id, nom, prix, stock, #id_categorie)
--  client (id, nom, prenom, email, ville, code_postal, date_inscription)
--  commande (id, date_commande, statut, #id_client)
--  ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--  service (id, nom)
--  employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)
-- ════════════════════════════════════════════════════════════════════════

CREATE TABLE categorie (
  id INT AUTO_INCREMENT PRIMARY KEY,
  libelle VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE produit (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(80) NOT NULL,
  prix DECIMAL(8,2) NOT NULL CHECK (prix >= 0),
  stock INT NOT NULL DEFAULT 0,
  id_categorie INT,
  FOREIGN KEY (id_categorie) REFERENCES categorie(id)
);

CREATE TABLE client (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE,
  ville VARCHAR(50),
  code_postal CHAR(5),
  date_inscription DATE NOT NULL
);

CREATE TABLE commande (
  id INT AUTO_INCREMENT PRIMARY KEY,
  date_commande DATE NOT NULL,
  statut VARCHAR(20) NOT NULL DEFAULT 'en attente'
    CHECK (statut IN ('en attente', 'expédiée', 'livrée', 'annulée')),
  id_client INT NOT NULL,
  FOREIGN KEY (id_client) REFERENCES client(id)
);

CREATE TABLE ligne_commande (
  id_commande INT NOT NULL,
  id_produit INT NOT NULL,
  quantite INT NOT NULL CHECK (quantite > 0),
  prix_unitaire DECIMAL(8,2) NOT NULL,
  PRIMARY KEY (id_commande, id_produit),
  FOREIGN KEY (id_commande) REFERENCES commande(id),
  FOREIGN KEY (id_produit) REFERENCES produit(id)
);

CREATE TABLE service (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE employe (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  poste VARCHAR(50) NOT NULL,
  salaire DECIMAL(8,2),
  date_embauche DATE NOT NULL,
  id_service INT,
  id_responsable INT,
  FOREIGN KEY (id_service) REFERENCES service(id),
  FOREIGN KEY (id_responsable) REFERENCES employe(id)
);

INSERT INTO categorie (id, libelle) VALUES
  (1, 'Ordinateurs'), (2, 'Écrans'), (3, 'Périphériques'),
  (4, 'Stockage'), (5, 'Réseau'), (6, 'Logiciels');

INSERT INTO produit (id, nom, prix, stock, id_categorie) VALUES
  (1, 'Portable Nova 14', 899.00, 12, 1),
  (2, 'Portable Nova 16 Pro', 1349.00, 5, 1),
  (3, 'PC fixe Bureau Basic', 549.00, 8, 1),
  (4, 'Écran 24 pouces Full HD', 139.90, 25, 2),
  (5, 'Écran 27 pouces 4K', 329.00, 0, 2),
  (6, 'Clavier mécanique', 79.90, 40, 3),
  (7, 'Souris sans fil', 24.90, 120, 3),
  (8, 'Casque audio USB', 49.90, 0, 3),
  (9, 'Webcam HD', 59.00, 18, 3),
  (10, 'Disque SSD 1 To', 89.90, 60, 4),
  (11, 'Disque dur externe 2 To', 74.50, 33, 4),
  (12, 'Clé USB 64 Go', 12.90, 200, 4),
  (13, 'Routeur Wi-Fi 6', 119.00, 9, 5),
  (14, 'Switch 8 ports', 34.90, 15, 5),
  (15, 'Câble réseau 5 m', 7.50, 300, 5),
  (16, 'Station d''accueil USB-C', 159.00, 4, NULL),
  (17, 'Tapis de souris XXL', 19.90, 75, 3);

INSERT INTO client (id, nom, prenom, email, ville, code_postal, date_inscription) VALUES
  (1, 'Durand', 'Alice', 'alice.durand@mail.fr', 'Lyon', '69003', '2025-01-15'),
  (2, 'Martin', 'Lucas', 'lucas.martin@mail.fr', 'Paris', '75011', '2025-02-03'),
  (3, 'Bernard', 'Emma', 'emma.bernard@mail.fr', 'Lyon', '69007', '2025-03-21'),
  (4, 'Petit', 'Hugo', NULL, 'Marseille', '13001', '2025-04-10'),
  (5, 'Robert', 'Chloé', 'chloe.robert@mail.fr', 'Lille', '59000', '2025-05-05'),
  (6, 'Richard', 'Nathan', 'nathan.richard@mail.fr', 'Paris', '75015', '2025-06-18'),
  (7, 'Dubois', 'Léa', 'lea.dubois@mail.fr', 'Nantes', '44000', '2025-07-01'),
  (8, 'Moreau', 'Louis', 'louis.moreau@mail.fr', 'Bordeaux', '33000', '2025-09-12'),
  (9, 'Laurent', 'Manon', 'manon.laurent@mail.fr', 'Lyon', '69001', '2025-10-30'),
  (10, 'Simon', 'Jules', NULL, NULL, NULL, '2026-01-08'),
  (11, 'Michel', 'Camille', 'camille.michel@mail.fr', 'Paris', '75005', '2026-02-14'),
  (12, 'Garcia', 'Inès', 'ines.garcia@mail.fr', 'Nice', '06000', '2026-03-02');

INSERT INTO commande (id, date_commande, statut, id_client) VALUES
  (1, '2025-02-10', 'livrée', 1),
  (2, '2025-03-05', 'livrée', 2),
  (3, '2025-03-28', 'livrée', 1),
  (4, '2025-04-15', 'livrée', 3),
  (5, '2025-05-20', 'annulée', 4),
  (6, '2025-06-25', 'livrée', 5),
  (7, '2025-07-14', 'livrée', 2),
  (8, '2025-09-03', 'livrée', 6),
  (9, '2025-10-18', 'livrée', 8),
  (10, '2025-11-25', 'livrée', 1),
  (11, '2025-12-12', 'livrée', 9),
  (12, '2026-01-20', 'expédiée', 11),
  (13, '2026-02-05', 'expédiée', 3),
  (14, '2026-02-27', 'en attente', 6),
  (15, '2026-03-10', 'en attente', 2);

INSERT INTO ligne_commande (id_commande, id_produit, quantite, prix_unitaire) VALUES
  (1, 1, 1, 899.00), (1, 7, 1, 24.90),
  (2, 4, 2, 139.90), (2, 6, 1, 79.90),
  (3, 10, 2, 89.90),
  (4, 2, 1, 1349.00), (4, 5, 1, 329.00), (4, 7, 1, 24.90),
  (5, 3, 1, 549.00),
  (6, 12, 5, 12.90), (6, 15, 3, 7.50),
  (7, 1, 1, 879.00), (7, 9, 1, 59.00),
  (8, 13, 1, 119.00), (8, 14, 2, 34.90), (8, 15, 4, 7.50),
  (9, 6, 1, 79.90), (9, 7, 2, 24.90), (9, 8, 1, 49.90),
  (10, 11, 1, 74.50),
  (11, 4, 1, 139.90), (11, 9, 1, 59.00),
  (12, 2, 1, 1349.00),
  (13, 10, 1, 89.90), (13, 12, 3, 12.90),
  (14, 1, 2, 899.00), (14, 6, 2, 79.90),
  (15, 7, 1, 24.90), (15, 11, 2, 74.50);

INSERT INTO service (id, nom) VALUES
  (1, 'Direction'), (2, 'Commercial'), (3, 'Logistique'), (4, 'Informatique'), (5, 'Marketing');

INSERT INTO employe (id, nom, prenom, poste, salaire, date_embauche, id_service, id_responsable) VALUES
  (1, 'Lefebvre', 'Sophie', 'Directrice générale', 5200.00, '2018-03-01', 1, NULL),
  (2, 'Fontaine', 'Marc', 'Responsable commercial', 3900.00, '2019-06-15', 2, 1),
  (3, 'Chevalier', 'Julie', 'Commerciale', 2600.00, '2021-09-01', 2, 2),
  (4, 'Blanc', 'Thomas', 'Commercial', 2450.00, '2023-01-10', 2, 2),
  (5, 'Guérin', 'Paul', 'Responsable logistique', 3400.00, '2019-11-04', 3, 1),
  (6, 'Muller', 'Sarah', 'Préparatrice', 2100.00, '2022-04-19', 3, 5),
  (7, 'Henry', 'Kévin', 'Préparateur', 2050.00, '2024-02-01', 3, 5),
  (8, 'Roussel', 'Claire', 'Responsable informatique', 4100.00, '2020-01-06', 4, 1),
  (9, 'Nicolas', 'Yanis', 'Développeur', 3100.00, '2022-09-05', 4, 8),
  (10, 'Perrin', 'Lina', 'Développeuse en alternance', 1300.00, '2025-09-01', 4, 8),
  (11, 'Garnier', 'Eva', 'Stagiaire', NULL, '2026-01-05', NULL, 8);
`}],page:null},data:null}};export{e as default};