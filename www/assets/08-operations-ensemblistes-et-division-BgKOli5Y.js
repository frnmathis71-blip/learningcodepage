var e={summary:{number:8,title:`Opérations ensemblistes et division`,chapter:`Interroger plusieurs tables`,description:`UNION, UNION ALL, INTERSECT, EXCEPT, la division relationnelle (« tous les… ») et les requêtes nommées avec WITH.`,concepts:[`sql.union`,`sql.intersect`,`sql.except`,`sql.division`,`sql.with`],items:[],requires:[`07-sous-requetes`],estimatedMinutes:45,track:`programmation/sql`,slug:`08-operations-ensemblistes-et-division`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Fidèles, perdus de vue et collectionneurs`,exerciseType:`exercise`},html:`<h2 id="combiner-des-resultats-comme-des-ensembles">Combiner des résultats comme des ensembles</h2>
<p>Les résultats de deux <code>SELECT</code> sont deux ensembles de lignes. On peut les
combiner comme en mathématiques :</p>
<table>
<thead>
<tr>
<th>Opérateur</th>
<th>Garde les lignes…</th>
<th>Schéma</th>
</tr>
</thead>
<tbody><tr>
<td><code>UNION</code></td>
<td>de A <strong>ou</strong> de B (sans doublon)</td>
<td>A ∪ B</td>
</tr>
<tr>
<td><code>UNION ALL</code></td>
<td>de A puis de B (avec les doublons)</td>
<td>A + B</td>
</tr>
<tr>
<td><code>INTERSECT</code></td>
<td>présentes dans A <strong>et</strong> dans B</td>
<td>A ∩ B</td>
</tr>
<tr>
<td><code>EXCEPT</code></td>
<td>de A <strong>qui ne sont pas</strong> dans B</td>
<td>A − B</td>
</tr>
</tbody></table>
<p>Règles communes :</p>
<ul>
<li>les deux requêtes ont <strong>le même nombre de colonnes</strong>, de types compatibles ;</li>
<li>les noms des colonnes du résultat sont ceux de la <strong>première</strong> requête ;</li>
<li>un seul <code>ORDER BY</code>, à la <strong>toute fin</strong>, qui trie le résultat final.</li>
</ul>
<h2 id="union-et-union-all">UNION et UNION ALL</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- L&#x27;annuaire de TechNova : clients et employés dans une même liste</span>
<span class="hljs-keyword">SELECT</span> nom, prenom, <span class="hljs-string">&#x27;client&#x27;</span>  <span class="hljs-keyword">AS</span> type <span class="hljs-keyword">FROM</span> client
<span class="hljs-keyword">UNION</span>
<span class="hljs-keyword">SELECT</span> nom, prenom, <span class="hljs-string">&#x27;employé&#x27;</span>         <span class="hljs-keyword">FROM</span> employe
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> nom, prenom;</code></pre>
<p>La colonne constante <code>type</code> indique d&#39;où vient chaque ligne.</p>
<p><code>UNION</code> supprime les doublons (ce qui demande un tri, donc du temps) ;
<code>UNION ALL</code> les garde et est plus rapide. Utilisez <code>UNION ALL</code> quand les deux
parties ne peuvent pas se recouvrir, ou quand les doublons ont un sens (par
exemple pour additionner ensuite).</p>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Une union sur la <strong>même table</strong> peut souvent s&#39;écrire avec <code>OR</code> :
<code>WHERE prix &gt;= 500 OR stock = 0</code>. <code>UNION</code> devient indispensable quand les
lignes viennent de <strong>tables différentes</strong>.</p>
</aside>
<h2 id="intersect-ce-qui-est-dans-les-deux">INTERSECT : ce qui est dans les deux</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les clients qui ont commandé en 2025 ET en 2026 (clients fidèles)</span>
<span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2025</span>
<span class="hljs-keyword">INTERSECT</span>
<span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2026</span>;</code></pre>
<p>Pour afficher leurs noms, on place l&#39;intersection dans une sous-requête :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, prenom <span class="hljs-keyword">FROM</span> client
<span class="hljs-keyword">WHERE</span>  id <span class="hljs-keyword">IN</span> (<span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2025</span>
              <span class="hljs-keyword">INTERSECT</span>
              <span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2026</span>);</code></pre>
<h2 id="except-ce-qui-est-dans-l-39-un-mais-pas-dans-l-39-autre">EXCEPT : ce qui est dans l&#39;un mais pas dans l&#39;autre</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les clients de 2025 qui n&#x27;ont pas recommandé en 2026 (à relancer !)</span>
<span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2025</span>
<span class="hljs-keyword">EXCEPT</span>
<span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">YEAR</span>(date_commande) <span class="hljs-operator">=</span> <span class="hljs-number">2026</span>;</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p><code>INTERSECT</code> et <code>EXCEPT</code> n&#39;existent dans MySQL que depuis la version 8.0.31
(fin 2022) ; Oracle écrit <code>MINUS</code> au lieu d&#39;<code>EXCEPT</code>. Sur une version plus
ancienne, on les réécrit avec <code>IN</code> et <code>NOT IN</code> (ou <code>EXISTS</code> / <code>NOT EXISTS</code>),
ce qu&#39;attendent souvent les corrigés de BTS :
<code>WHERE … 2025 AND id_client NOT IN (SELECT id_client … 2026)</code>.</p>
</aside>
<h2 id="la-division-relationnelle-tous-les">La division relationnelle : « tous les… »</h2>
<p>« Les clients qui ont acheté <strong>tous</strong> les produits de la catégorie Réseau » :
ce type de question s&#39;appelle une <strong>division</strong>. Aucun mot-clé SQL ne la fait
directement ; deux méthodes classiques.</p>
<h3 id="methode-1-compter">Méthode 1 : compter</h3>
<p>Un client a tout acheté si le nombre de produits <strong>différents</strong> de la
catégorie qu&#39;il a achetés est <strong>égal</strong> au nombre total de produits de la
catégorie :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   cl.nom, cl.prenom
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">JOIN</span>     commande c        <span class="hljs-keyword">ON</span> c.id_client    <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">JOIN</span>     ligne_commande lc <span class="hljs-keyword">ON</span> lc.id_commande <span class="hljs-operator">=</span> c.id
<span class="hljs-keyword">JOIN</span>     produit p         <span class="hljs-keyword">ON</span> p.id           <span class="hljs-operator">=</span> lc.id_produit
<span class="hljs-keyword">JOIN</span>     categorie ca      <span class="hljs-keyword">ON</span> ca.id          <span class="hljs-operator">=</span> p.id_categorie
<span class="hljs-keyword">WHERE</span>    ca.libelle <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Réseau&#x27;</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom, cl.prenom
<span class="hljs-keyword">HAVING</span>   <span class="hljs-built_in">COUNT</span>(<span class="hljs-keyword">DISTINCT</span> p.id) <span class="hljs-operator">=</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>)
                                 <span class="hljs-keyword">FROM</span>   produit p2
                                 <span class="hljs-keyword">JOIN</span>   categorie ca2 <span class="hljs-keyword">ON</span> ca2.id <span class="hljs-operator">=</span> p2.id_categorie
                                 <span class="hljs-keyword">WHERE</span>  ca2.libelle <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Réseau&#x27;</span>);</code></pre>
<p>Le <code>DISTINCT</code> est essentiel : un client qui achète deux fois le même câble ne
doit pas compter deux produits.</p>
<h3 id="methode-2-la-double-negation">Méthode 2 : la double négation</h3>
<p>« Il a tout acheté » = « il n&#39;existe <strong>aucun</strong> produit de la catégorie qu&#39;il
n&#39;ait <strong>pas</strong> acheté » :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> cl.nom, cl.prenom
<span class="hljs-keyword">FROM</span>   client cl
<span class="hljs-keyword">WHERE</span>  <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">EXISTS</span> (
         <span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span>
         <span class="hljs-keyword">FROM</span>   produit p
         <span class="hljs-keyword">JOIN</span>   categorie ca <span class="hljs-keyword">ON</span> ca.id <span class="hljs-operator">=</span> p.id_categorie
         <span class="hljs-keyword">WHERE</span>  ca.libelle <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Réseau&#x27;</span>
           <span class="hljs-keyword">AND</span>  <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">EXISTS</span> (
                  <span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span>
                  <span class="hljs-keyword">FROM</span>   commande c
                  <span class="hljs-keyword">JOIN</span>   ligne_commande lc <span class="hljs-keyword">ON</span> lc.id_commande <span class="hljs-operator">=</span> c.id
                  <span class="hljs-keyword">WHERE</span>  c.id_client   <span class="hljs-operator">=</span> cl.id
                    <span class="hljs-keyword">AND</span>  lc.id_produit <span class="hljs-operator">=</span> p.id));</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>La méthode « compter » est plus facile à écrire et à relire ; la double
négation est la traduction exacte de la logique, et figure dans de nombreux
corrigés. Sachez reconnaître les deux.</p>
</aside>
<h2 id="nommer-une-etape-with">Nommer une étape : WITH</h2>
<p>Quand une requête empile les sous-requêtes, on peut <strong>nommer</strong> chaque étape au
début, avec <code>WITH</code> (une <em>expression de table commune</em>, ou CTE) :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">WITH</span> nb_par_client <span class="hljs-keyword">AS</span> (
  <span class="hljs-keyword">SELECT</span> id_client, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb
  <span class="hljs-keyword">FROM</span>   commande
  <span class="hljs-keyword">GROUP</span>  <span class="hljs-keyword">BY</span> id_client
)
<span class="hljs-keyword">SELECT</span> cl.nom, n.nb
<span class="hljs-keyword">FROM</span>   nb_par_client n
<span class="hljs-keyword">JOIN</span>   client cl <span class="hljs-keyword">ON</span> cl.id <span class="hljs-operator">=</span> n.id_client
<span class="hljs-keyword">WHERE</span>  n.nb <span class="hljs-operator">=</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">MAX</span>(nb) <span class="hljs-keyword">FROM</span> nb_par_client);</code></pre>
<p>La « table » <code>nb_par_client</code> n&#39;existe que le temps de la requête. Le calcul
est écrit <strong>une seule fois</strong> et réutilisé deux fois.</p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p><code>WITH</code> est disponible depuis MySQL 8.0 (et dans SQLite). Sur MySQL 5.7, on
écrit des tables dérivées (leçon 7).</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>UNION</code> (sans doublon), <code>UNION ALL</code> (avec), <code>INTERSECT</code>, <code>EXCEPT</code> :
mêmes colonnes des deux côtés, <code>ORDER BY</code> à la fin.</li>
<li>Sans <code>INTERSECT</code> / <code>EXCEPT</code> : <code>IN</code> / <code>NOT IN</code>, <code>EXISTS</code> / <code>NOT EXISTS</code>.</li>
<li>Division (« tous les… ») : <code>HAVING COUNT(DISTINCT …) = (SELECT COUNT(*) …)</code>
ou double <code>NOT EXISTS</code>.</li>
<li><code>WITH nom AS (SELECT …)</code> nomme une étape réutilisable.</li>
</ul>
</aside>
`,exercise:{number:8,title:`Fidèles, perdus de vue et collectionneurs`,type:`exercise`,hints:[`<p>Q1 : <code>SELECT nom, prenom, &#39;client&#39; AS type FROM client UNION SELECT nom, prenom, &#39;employé&#39; FROM employe ORDER BY nom, prenom;</code></p>
`,`<p>Q3 et Q4 : <code>WHERE id IN (SELECT id_client … 2025 INTERSECT SELECT id_client … 2026)</code> ; pour Q4, <code>EXCEPT</code> à la place d&#39;<code>INTERSECT</code>.</p>
`,`<p>Q6 : regroupez par client les achats de produits « Réseau », et gardez ceux
pour qui <code>COUNT(DISTINCT p.id)</code> est égal au nombre de produits de la
catégorie (sous-requête).</p>
`],storyHtml:`<p>Le service marketing (qui n&#39;a encore aucun employé… vous êtes en renfort !)
prépare trois campagnes : remercier les clients <strong>fidèles</strong>, relancer ceux
qui ne sont <strong>pas revenus</strong>, et récompenser les « collectionneurs ».</p>
`,instructionsHtml:`<ol>
<li><strong>Q1</strong> — l&#39;annuaire : <code>nom</code>, <code>prenom</code> et <code>type</code> (<code>&#39;client&#39;</code> ou
<code>&#39;employé&#39;</code>) de tous les clients et de tous les employés, triés par nom
puis prénom ;</li>
<li><strong>Q2</strong> — <code>nom</code> des produits qui coûtent <strong>au moins 500 €</strong> ou qui sont <strong>en
rupture</strong> de stock, avec <code>UNION</code> ;</li>
<li><strong>Q3</strong> — <code>nom</code> et <code>prenom</code> des clients ayant commandé <strong>en 2025 et en
2026</strong> ;</li>
<li><strong>Q4</strong> — <code>nom</code> et <code>prenom</code> des clients ayant commandé en 2025 mais <strong>pas
en 2026</strong> ;</li>
<li><strong>Q5</strong> — <code>nom</code> des produits achetés <strong>à la fois</strong> par Alice Durand
(client 1) et par Lucas Martin (client 2) ;</li>
<li><strong>Q6</strong> — <code>nom</code> et <code>prenom</code> des clients ayant acheté <strong>tous</strong> les produits
de la catégorie <strong>« Réseau »</strong>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Q2 s&#39;écrit aussi <code>WHERE prix &gt;= 500 OR stock = 0</code> : <code>UNION</code> est surtout
utile entre tables différentes, comme en Q1.</li>
<li>Q3 / Q4 : sans <code>INTERSECT</code> / <code>EXCEPT</code>, écrivez
<code>id IN (… 2025) AND id IN (… 2026)</code> / <code>id IN (… 2025) AND id NOT IN (… 2026)</code>.</li>
<li>Q6 : seul Nathan Richard a acheté le routeur, le switch <strong>et</strong> le câble.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Annuaire clients + employés, trié (nom, prenom, type)


-- Q2. Produits à 500 € ou plus, ou en rupture, avec UNION (nom)


-- Q3. Clients ayant commandé en 2025 ET en 2026 (nom, prenom)


-- Q4. Clients ayant commandé en 2025 mais pas en 2026 (nom, prenom)


-- Q5. Produits achetés par le client 1 et par le client 2 (nom)


-- Q6. Clients ayant acheté tous les produits « Réseau » (nom, prenom)

`,solution:`-- Q1. Annuaire clients + employés, trié (nom, prenom, type)
SELECT nom, prenom, 'client' AS type FROM client
UNION
SELECT nom, prenom, 'employé' FROM employe
ORDER BY nom, prenom;

-- Q2. Produits à 500 € ou plus, ou en rupture, avec UNION (nom)
SELECT nom FROM produit WHERE prix >= 500
UNION
SELECT nom FROM produit WHERE stock = 0;

-- Q3. Clients ayant commandé en 2025 ET en 2026 (nom, prenom)
SELECT nom, prenom FROM client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2025
              INTERSECT
              SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);

-- Q4. Clients ayant commandé en 2025 mais pas en 2026 (nom, prenom)
SELECT nom, prenom FROM client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2025
              EXCEPT
              SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);

-- Q5. Produits achetés par le client 1 et par le client 2 (nom)
SELECT p.nom FROM produit p
WHERE  p.id IN (SELECT lc.id_produit FROM ligne_commande lc
                JOIN commande c ON c.id = lc.id_commande WHERE c.id_client = 1
                INTERSECT
                SELECT lc.id_produit FROM ligne_commande lc
                JOIN commande c ON c.id = lc.id_commande WHERE c.id_client = 2);

-- Q6. Clients ayant acheté tous les produits « Réseau » (nom, prenom)
SELECT   cl.nom, cl.prenom
FROM     client cl
JOIN     commande c        ON c.id_client    = cl.id
JOIN     ligne_commande lc ON lc.id_commande = c.id
JOIN     produit p         ON p.id           = lc.id_produit
JOIN     categorie ca      ON ca.id          = p.id_categorie
WHERE    ca.libelle = 'Réseau'
GROUP BY cl.id, cl.nom, cl.prenom
HAVING   COUNT(DISTINCT p.id) = (SELECT COUNT(*) FROM produit p2
                                 JOIN categorie ca2 ON ca2.id = p2.id_categorie
                                 WHERE ca2.libelle = 'Réseau');
`,tests:`-- @test Q1 : annuaire clients et employés, trié
-- @result Q1 ordered
-- @test Q2 : produits chers ou en rupture
-- @result Q2
-- @test Q3 : clients fidèles (2025 et 2026)
-- @result Q3
-- @test Q4 : clients de 2025 non revenus en 2026
-- @result Q4
-- @test Q5 : produits communs aux clients 1 et 2
-- @result Q5
-- @test Q6 : division, tous les produits Réseau
-- @result Q6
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