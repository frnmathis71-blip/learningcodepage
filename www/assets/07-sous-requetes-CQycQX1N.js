var e={summary:{number:7,title:`Les sous-requêtes`,chapter:`Interroger plusieurs tables`,description:`Une requête dans une requête : valeur unique, IN / NOT IN, EXISTS / NOT EXISTS, sous-requêtes corrélées, ALL / ANY, tables dérivées.`,concepts:[`sql.sous-requete`,`sql.in-sous-requete`,`sql.exists`,`sql.correlee`,`sql.table-derivee`],items:[],requires:[`06-jointures-externes`],estimatedMinutes:55,track:`programmation/sql`,slug:`07-sous-requetes`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Les questions qui en cachent une autre`,exerciseType:`exercise`},html:`<h2 id="une-requete-dans-une-requete">Une requête dans une requête</h2>
<p>« Les produits <strong>plus chers que la moyenne</strong> » : il faut d&#39;abord connaître la
moyenne… qui est elle-même le résultat d&#39;une requête. Une <strong>sous-requête</strong>
est un <code>SELECT</code> entre parenthèses, placé à l&#39;intérieur d&#39;une autre requête :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, prix
<span class="hljs-keyword">FROM</span>   produit
<span class="hljs-keyword">WHERE</span>  prix <span class="hljs-operator">&gt;</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">AVG</span>(prix) <span class="hljs-keyword">FROM</span> produit);</code></pre>
<p>Le SGBD calcule d&#39;abord la sous-requête (235,13), puis l&#39;utilise comme une
simple valeur : <code>WHERE prix &gt; 235.13</code>.</p>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>On ne peut <strong>pas</strong> écrire <code>WHERE prix &gt; AVG(prix)</code> : un agrégat n&#39;est pas
permis dans un <code>WHERE</code> (leçon 4). La sous-requête est la solution.</p>
</aside>
<h2 id="sous-requete-qui-renvoie-une-valeur">Sous-requête qui renvoie UNE valeur</h2>
<p>Avec <code>=</code>, <code>&lt;&gt;</code>, <code>&lt;</code>, <code>&gt;</code>… la sous-requête doit renvoyer <strong>une seule ligne et
une seule colonne</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Le ou les produits les plus chers (en cas d&#x27;égalité, tous sont affichés)</span>
<span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit
<span class="hljs-keyword">WHERE</span>  prix <span class="hljs-operator">=</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">MAX</span>(prix) <span class="hljs-keyword">FROM</span> produit);

<span class="hljs-comment">-- Les clients inscrits le même jour que le premier client</span>
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> client
<span class="hljs-keyword">WHERE</span>  date_inscription <span class="hljs-operator">=</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">MIN</span>(date_inscription) <span class="hljs-keyword">FROM</span> client);</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p><code>ORDER BY prix DESC LIMIT 1</code> ne renvoie qu&#39;<strong>un</strong> produit, même s&#39;il y a des
ex æquo. La sous-requête avec <code>MAX</code> les renvoie <strong>tous</strong> : c&#39;est la réponse
attendue à « le produit le plus cher ».</p>
</aside>
<h2 id="sous-requete-qui-renvoie-une-liste-in-et-not-in">Sous-requête qui renvoie une LISTE : IN et NOT IN</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Clients ayant passé au moins une commande en 2026</span>
<span class="hljs-keyword">SELECT</span> nom, prenom
<span class="hljs-keyword">FROM</span>   client
<span class="hljs-keyword">WHERE</span>  id <span class="hljs-keyword">IN</span> (<span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2026</span>);

<span class="hljs-comment">-- Produits jamais commandés</span>
<span class="hljs-keyword">SELECT</span> nom
<span class="hljs-keyword">FROM</span>   produit
<span class="hljs-keyword">WHERE</span>  id <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">IN</span> (<span class="hljs-keyword">SELECT</span> id_produit <span class="hljs-keyword">FROM</span> ligne_commande);</code></pre>
<p>La sous-requête renvoie une <strong>colonne</strong> de valeurs ; <code>IN</code> teste si la valeur
est dans cette liste. C&#39;est souvent plus lisible qu&#39;une jointure quand on n&#39;a
besoin d&#39;<strong>afficher</strong> que les colonnes d&#39;une seule table.</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Si la liste renvoyée par la sous-requête contient un <strong>NULL</strong>, <code>NOT IN</code>
ne renvoie <strong>plus rien du tout</strong> (comparer à NULL donne « inconnu »).
Exemple : <code>WHERE id NOT IN (SELECT id_responsable FROM employe)</code> → 0 ligne,
car la directrice a un <code>id_responsable</code> NULL. Ajoutez
<code>WHERE id_responsable IS NOT NULL</code> dans la sous-requête, ou utilisez
<code>NOT EXISTS</code>.</p>
</aside>
<h2 id="exists-et-not-exists">EXISTS et NOT EXISTS</h2>
<p><code>EXISTS (sous-requête)</code> est vrai si la sous-requête renvoie <strong>au moins une
ligne</strong> (peu importe les colonnes : on écrit souvent <code>SELECT *</code> ou <code>SELECT 1</code>).</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les catégories qui ont au moins un produit en rupture de stock</span>
<span class="hljs-keyword">SELECT</span> ca.libelle
<span class="hljs-keyword">FROM</span>   categorie ca
<span class="hljs-keyword">WHERE</span>  <span class="hljs-keyword">EXISTS</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span>
               <span class="hljs-keyword">FROM</span>   produit p
               <span class="hljs-keyword">WHERE</span>  p.id_categorie <span class="hljs-operator">=</span> ca.id     <span class="hljs-comment">-- lien avec la requête principale</span>
                 <span class="hljs-keyword">AND</span>  p.stock <span class="hljs-operator">=</span> <span class="hljs-number">0</span>);</code></pre>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les clients qui n&#x27;ont jamais commandé</span>
<span class="hljs-keyword">SELECT</span> cl.nom, cl.prenom
<span class="hljs-keyword">FROM</span>   client cl
<span class="hljs-keyword">WHERE</span>  <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">EXISTS</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> commande c <span class="hljs-keyword">WHERE</span> c.id_client <span class="hljs-operator">=</span> cl.id);</code></pre>
<p><code>NOT EXISTS</code> n&#39;a pas le piège des NULL de <code>NOT IN</code> : c&#39;est l&#39;écriture la plus
sûre pour « les … qui n&#39;ont jamais … ».</p>
<h2 id="les-sous-requetes-correlees">Les sous-requêtes corrélées</h2>
<p>Dans l&#39;exemple <code>EXISTS</code> ci-dessus, la sous-requête utilise <code>ca.id</code>, une
colonne de la requête <strong>principale</strong> : elle est <strong>corrélée</strong>. Elle est
(logiquement) recalculée <strong>pour chaque ligne</strong> de la requête principale.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les produits plus chers que la moyenne DE LEUR catégorie</span>
<span class="hljs-keyword">SELECT</span> p.nom, p.prix
<span class="hljs-keyword">FROM</span>   produit p
<span class="hljs-keyword">WHERE</span>  p.prix <span class="hljs-operator">&gt;</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">AVG</span>(p2.prix)
                 <span class="hljs-keyword">FROM</span>   produit p2
                 <span class="hljs-keyword">WHERE</span>  p2.id_categorie <span class="hljs-operator">=</span> p.id_categorie);</code></pre>
<p>Pour le clavier (catégorie 3), la sous-requête calcule la moyenne des
périphériques ; pour le portable (catégorie 1), celle des ordinateurs. Les
<strong>alias différents</strong> (<code>p</code> et <code>p2</code>) sont indispensables pour distinguer les
deux « copies » de la table.</p>
<h2 id="all-et-any">ALL et ANY</h2>
<ul>
<li><code>x &gt; ALL (sous-requête)</code> : x est plus grand que <strong>toutes</strong> les valeurs ;</li>
<li><code>x &gt; ANY (sous-requête)</code> : x est plus grand qu&#39;<strong>au moins une</strong> valeur.</li>
</ul>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- MySQL : les produits plus chers que TOUS les écrans</span>
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> produit
<span class="hljs-keyword">WHERE</span>  prix <span class="hljs-operator">&gt;</span> <span class="hljs-keyword">ALL</span> (<span class="hljs-keyword">SELECT</span> prix <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id_categorie <span class="hljs-operator">=</span> <span class="hljs-number">2</span>);</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>SQLite ne connaît pas <code>ALL</code> ni <code>ANY</code>. Ils se réécrivent toujours avec un
agrégat, ce qui marche partout : <code>&gt; ALL (…)</code> devient <code>&gt; (SELECT MAX(…) …)</code>,
et <code>&gt; ANY (…)</code> devient <code>&gt; (SELECT MIN(…) …)</code>. <code>= ANY (…)</code> équivaut à <code>IN</code>.</p>
</aside>
<h2 id="sous-requete-dans-le-from-la-table-derivee">Sous-requête dans le FROM : la table dérivée</h2>
<p>Le résultat d&#39;un <code>SELECT</code> est une table… on peut donc l&#39;interroger à son tour.
On lui donne obligatoirement un <strong>alias</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Nombre moyen de commandes par client (parmi ceux qui ont commandé)</span>
<span class="hljs-keyword">SELECT</span> ROUND(<span class="hljs-built_in">AVG</span>(nb), <span class="hljs-number">2</span>) <span class="hljs-keyword">AS</span> moyenne
<span class="hljs-keyword">FROM</span>   (<span class="hljs-keyword">SELECT</span> id_client, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb
        <span class="hljs-keyword">FROM</span>   commande
        <span class="hljs-keyword">GROUP</span>  <span class="hljs-keyword">BY</span> id_client) <span class="hljs-keyword">AS</span> t;</code></pre>
<p>C&#39;est la solution pour <strong>enchaîner deux agrégats</strong> (une moyenne de comptages,
un maximum de sommes…), interdits l&#39;un dans l&#39;autre : <code>AVG(COUNT(*))</code> est une
erreur.</p>
<h2 id="le-classique-celui-qui-a-le-plus-de">Le classique : « celui qui a le plus de… »</h2>
<p>« Le ou les clients ayant passé <strong>le plus</strong> de commandes » combine tout :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   cl.nom, cl.prenom, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb_commandes
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">JOIN</span>     commande c <span class="hljs-keyword">ON</span> c.id_client <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom, cl.prenom
<span class="hljs-keyword">HAVING</span>   <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-operator">=</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">MAX</span>(nb)
                     <span class="hljs-keyword">FROM</span>   (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb
                             <span class="hljs-keyword">FROM</span>   commande
                             <span class="hljs-keyword">GROUP</span>  <span class="hljs-keyword">BY</span> id_client) <span class="hljs-keyword">AS</span> t);</code></pre>
<p>Lisez-la de l&#39;intérieur vers l&#39;extérieur : nombre de commandes par client →
le maximum de ces nombres → les clients dont le nombre est égal à ce maximum.</p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Dans MySQL, <code>HAVING COUNT(*) &gt;= ALL (SELECT COUNT(*) FROM commande GROUP BY id_client)</code> est une autre écriture courante dans les corrigés de BTS.</p>
</aside>
<h2 id="sous-requete-dans-le-select">Sous-requête dans le SELECT</h2>
<p>Une sous-requête qui renvoie une seule valeur peut aussi être une <strong>colonne</strong>
du résultat :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> p.nom, p.prix,
       p.prix <span class="hljs-operator">-</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">AVG</span>(prix) <span class="hljs-keyword">FROM</span> produit) <span class="hljs-keyword">AS</span> ecart_moyenne
<span class="hljs-keyword">FROM</span>   produit p;</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Jointure ou sous-requête ? Si l&#39;on doit <strong>afficher</strong> des colonnes de
plusieurs tables → jointure. Si une table ne sert qu&#39;à <strong>filtrer</strong> → <code>IN</code>
ou <code>EXISTS</code> sont souvent plus clairs. Pour « jamais », « aucun », « sans » →
<code>NOT EXISTS</code> (ou <code>LEFT JOIN … IS NULL</code>). Pour une comparaison à un
agrégat → sous-requête obligatoire.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>(SELECT …)</code> à une valeur : se compare avec <code>=</code>, <code>&lt;</code>, <code>&gt;</code>…</li>
<li><code>IN</code> / <code>NOT IN (SELECT col …)</code> : appartenance à une liste ;
attention aux NULL avec <code>NOT IN</code>.</li>
<li><code>EXISTS</code> / <code>NOT EXISTS</code> : y a-t-il au moins une ligne ? (souvent corrélée)</li>
<li>Corrélée : la sous-requête utilise une colonne de la requête principale.</li>
<li>Table dérivée : <code>FROM (SELECT …) AS t</code> pour enchaîner deux agrégats.</li>
</ul>
</aside>
`,exercise:{number:7,title:`Les questions qui en cachent une autre`,type:`exercise`,hints:[`<p>Q1 : <code>WHERE prix &gt; (SELECT AVG(prix) FROM produit)</code>. Q2 : même idée avec
<code>= (SELECT MAX(prix) …)</code>. Q3 : <code>WHERE id IN (SELECT id_client FROM commande WHERE …)</code>.</p>
`,`<p>Q5 et Q6 : sous-requêtes corrélées, avec deux alias :
<code>FROM produit p WHERE p.prix &gt; (SELECT AVG(p2.prix) FROM produit p2 WHERE p2.id_categorie = p.id_categorie)</code>.</p>
`,`<p>Q7 : <code>SELECT ROUND(AVG(nb), 2) AS moyenne FROM (SELECT COUNT(*) AS nb FROM commande GROUP BY id_client) AS t</code>. Q8 : réutilisez cette table dérivée
avec <code>MAX</code> dans un <code>HAVING COUNT(*) = (…)</code>.</p>
`],storyHtml:`<p>Sophie Lefebvre a lu vos premiers rapports. Ses nouvelles questions sont plus
subtiles : « au-dessus de la moyenne », « jamais », « le plus »… Chacune
demande de calculer <strong>une première réponse</strong> avant de pouvoir répondre.</p>
`,instructionsHtml:`<p>Utilisez des sous-requêtes (d&#39;autres écritures donnant le même résultat sont
acceptées).</p>
<ol>
<li><strong>Q1</strong> — <code>nom</code> et <code>prix</code> des produits plus chers que le <strong>prix moyen</strong> ;</li>
<li><strong>Q2</strong> — <code>nom</code> et <code>prix</code> du ou des produits <strong>les plus chers</strong> ;</li>
<li><strong>Q3</strong> — <code>nom</code> et <code>prenom</code> des clients ayant passé une commande <strong>en
2026</strong> (avec <code>IN</code>) ;</li>
<li><strong>Q4</strong> — <code>nom</code> des produits <strong>jamais commandés</strong> (avec <code>NOT IN</code> ou
<code>NOT EXISTS</code>) ;</li>
<li><strong>Q5</strong> — <code>libelle</code> des catégories ayant <strong>au moins un produit en rupture</strong>
de stock (avec <code>EXISTS</code>) ;</li>
<li><strong>Q6</strong> — <code>nom</code> et <code>prix</code> des produits plus chers que le prix moyen <strong>de
leur catégorie</strong> ;</li>
<li><strong>Q7</strong> — <code>moyenne</code> : le nombre moyen de commandes par client ayant
commandé, arrondi à 2 décimales ;</li>
<li><strong>Q8</strong> — <code>nom</code>, <code>prenom</code> et <code>nb_commandes</code> du ou des clients ayant passé
<strong>le plus</strong> de commandes.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Q2 : avec <code>MAX</code>, les éventuels ex æquo sont tous affichés, contrairement à
<code>LIMIT 1</code>.</li>
<li>Q4 : <code>NOT IN (SELECT id_produit FROM ligne_commande)</code> fonctionne ici car
<code>id_produit</code> n&#39;est jamais NULL (clé primaire). En cas de doute,
<code>NOT EXISTS</code> est plus sûr.</li>
<li>Q8 : Alice Durand et Lucas Martin sont ex æquo avec 3 commandes : la
requête doit renvoyer les deux.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)

-- Q1. Produits plus chers que le prix moyen (nom, prix)


-- Q2. Le ou les produits les plus chers (nom, prix)


-- Q3. Clients ayant commandé en 2026, avec IN (nom, prenom)


-- Q4. Produits jamais commandés (nom)


-- Q5. Catégories ayant un produit en rupture, avec EXISTS (libelle)


-- Q6. Produits plus chers que la moyenne de leur catégorie (nom, prix)


-- Q7. Nombre moyen de commandes par client ayant commandé (moyenne)


-- Q8. Le ou les clients ayant le plus de commandes (nom, prenom, nb_commandes)

`,solution:`-- Q1. Produits plus chers que le prix moyen (nom, prix)
SELECT nom, prix FROM produit
WHERE  prix > (SELECT AVG(prix) FROM produit);

-- Q2. Le ou les produits les plus chers (nom, prix)
SELECT nom, prix FROM produit
WHERE  prix = (SELECT MAX(prix) FROM produit);

-- Q3. Clients ayant commandé en 2026, avec IN (nom, prenom)
SELECT nom, prenom FROM client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);

-- Q4. Produits jamais commandés (nom)
SELECT nom FROM produit
WHERE  id NOT IN (SELECT id_produit FROM ligne_commande);

-- Q5. Catégories ayant un produit en rupture, avec EXISTS (libelle)
SELECT ca.libelle
FROM   categorie ca
WHERE  EXISTS (SELECT * FROM produit p WHERE p.id_categorie = ca.id AND p.stock = 0);

-- Q6. Produits plus chers que la moyenne de leur catégorie (nom, prix)
SELECT p.nom, p.prix
FROM   produit p
WHERE  p.prix > (SELECT AVG(p2.prix) FROM produit p2 WHERE p2.id_categorie = p.id_categorie);

-- Q7. Nombre moyen de commandes par client ayant commandé (moyenne)
SELECT ROUND(AVG(nb), 2) AS moyenne
FROM   (SELECT COUNT(*) AS nb FROM commande GROUP BY id_client) AS t;

-- Q8. Le ou les clients ayant le plus de commandes (nom, prenom, nb_commandes)
SELECT   cl.nom, cl.prenom, COUNT(*) AS nb_commandes
FROM     client cl
JOIN     commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom
HAVING   COUNT(*) = (SELECT MAX(nb)
                     FROM   (SELECT COUNT(*) AS nb FROM commande GROUP BY id_client) AS t);
`,tests:`-- @test Q1 : produits au-dessus du prix moyen
-- @result Q1
-- @test Q2 : produit(s) le(s) plus cher(s)
-- @result Q2
-- @test Q3 : clients ayant commandé en 2026
-- @result Q3
-- @test Q4 : produits jamais commandés
-- @result Q4
-- @test Q5 : catégories avec un produit en rupture
-- @result Q5
-- @test Q6 : produits au-dessus de la moyenne de leur catégorie
-- @result Q6
-- @test Q7 : nombre moyen de commandes par client
-- @result Q7 names
-- @test Q8 : client(s) ayant le plus de commandes
-- @result Q8 names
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