var e={summary:{number:2,title:`Filtrer les lignes avec WHERE`,chapter:`Interroger une base`,description:`Comparaisons, AND / OR / NOT, IN, BETWEEN, LIKE, IS NULL et DISTINCT : ne garder que les lignes utiles.`,concepts:[`sql.where`,`sql.operateurs-logiques`,`sql.in-between`,`sql.like`,`sql.null`,`sql.distinct`],items:[],requires:[`01-decouvrir-les-bases-de-donnees`],estimatedMinutes:40,track:`programmation/sql`,slug:`02-filtrer-avec-where`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Les listes du service client`,exerciseType:`exercise`},html:`<h2 id="la-selection-where">La sélection : WHERE</h2>
<p><code>SELECT</code> choisit les <strong>colonnes</strong> ; <code>WHERE</code> choisit les <strong>lignes</strong>. Seules les
lignes pour lesquelles la <strong>condition est vraie</strong> sont gardées.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, prix
<span class="hljs-keyword">FROM</span>   produit
<span class="hljs-keyword">WHERE</span>  prix <span class="hljs-operator">&lt;</span> <span class="hljs-number">50</span>;</code></pre>
<p>Le SGBD lit la table <code>produit</code>, teste <code>prix &lt; 50</code> sur <strong>chaque ligne</strong>, garde
celles où c&#39;est vrai (6 produits), puis n&#39;affiche que <code>nom</code> et <code>prix</code>.</p>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Une requête se lit dans cet ordre : <strong>FROM</strong> (dans quelle table ?) →
<strong>WHERE</strong> (quelles lignes ?) → <strong>SELECT</strong> (quelles colonnes ?). Même si on
l&#39;écrit en commençant par <code>SELECT</code>.</p>
</aside>
<h2 id="les-operateurs-de-comparaison">Les opérateurs de comparaison</h2>
<table>
<thead>
<tr>
<th>Opérateur</th>
<th>Sens</th>
<th>Exemple</th>
</tr>
</thead>
<tbody><tr>
<td><code>=</code></td>
<td>égal</td>
<td><code>ville = &#39;Lyon&#39;</code></td>
</tr>
<tr>
<td><code>&lt;&gt;</code> (ou <code>!=</code>)</td>
<td>différent</td>
<td><code>statut &lt;&gt; &#39;annulée&#39;</code></td>
</tr>
<tr>
<td><code>&lt;</code>, <code>&gt;</code></td>
<td>strictement inférieur, supérieur</td>
<td><code>stock &gt; 100</code></td>
</tr>
<tr>
<td><code>&lt;=</code>, <code>&gt;=</code></td>
<td>inférieur ou égal, supérieur ou égal</td>
<td><code>prix &gt;= 1000</code></td>
</tr>
</tbody></table>
<p>On compare des nombres, mais aussi des <strong>textes</strong> (ordre alphabétique) et des
<strong>dates</strong> (ordre chronologique) :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> id, date_commande <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> date_commande <span class="hljs-operator">&gt;=</span> <span class="hljs-string">&#x27;2026-01-01&#x27;</span>;
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> nom <span class="hljs-operator">&lt;</span> <span class="hljs-string">&#x27;D&#x27;</span>;   <span class="hljs-comment">-- noms qui commencent par A, B ou C</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Les textes et les dates s&#39;écrivent <strong>entre apostrophes</strong>. Sans elles,
<code>WHERE ville = Lyon</code> cherche une <strong>colonne</strong> nommée Lyon : erreur « colonne
inconnue ».</p>
</aside>
<h2 id="combiner-les-conditions-and-or-not">Combiner les conditions : AND, OR, NOT</h2>
<ul>
<li><code>A AND B</code> : vrai si <strong>les deux</strong> conditions sont vraies ;</li>
<li><code>A OR B</code> : vrai si <strong>au moins une</strong> est vraie ;</li>
<li><code>NOT A</code> : inverse la condition.</li>
</ul>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Produits disponibles ET à moins de 100 €</span>
<span class="hljs-keyword">SELECT</span> nom, prix, stock <span class="hljs-keyword">FROM</span> produit
<span class="hljs-keyword">WHERE</span>  stock <span class="hljs-operator">&gt;</span> <span class="hljs-number">0</span> <span class="hljs-keyword">AND</span> prix <span class="hljs-operator">&lt;</span> <span class="hljs-number">100</span>;

<span class="hljs-comment">-- Clients de Lyon OU de Paris</span>
<span class="hljs-keyword">SELECT</span> nom, ville <span class="hljs-keyword">FROM</span> client
<span class="hljs-keyword">WHERE</span>  ville <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Lyon&#x27;</span> <span class="hljs-keyword">OR</span> ville <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Paris&#x27;</span>;</code></pre>
<h3 id="la-priorite-and-passe-avant-or">La priorité : AND passe avant OR</h3>
<p>Comme la multiplication avant l&#39;addition, <strong><code>AND</code> est évalué avant <code>OR</code></strong>.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- ⚠️ Lu : catégorie 3  OU  (catégorie 4 ET prix &gt; 50)</span>
<span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit
<span class="hljs-keyword">WHERE</span>  id_categorie <span class="hljs-operator">=</span> <span class="hljs-number">3</span> <span class="hljs-keyword">OR</span> id_categorie <span class="hljs-operator">=</span> <span class="hljs-number">4</span> <span class="hljs-keyword">AND</span> prix <span class="hljs-operator">&gt;</span> <span class="hljs-number">50</span>;

<span class="hljs-comment">-- ✅ Ce qu&#x27;on voulait : (catégorie 3 OU 4) ET prix &gt; 50</span>
<span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit
<span class="hljs-keyword">WHERE</span>  (id_categorie <span class="hljs-operator">=</span> <span class="hljs-number">3</span> <span class="hljs-keyword">OR</span> id_categorie <span class="hljs-operator">=</span> <span class="hljs-number">4</span>) <span class="hljs-keyword">AND</span> prix <span class="hljs-operator">&gt;</span> <span class="hljs-number">50</span>;</code></pre>
<p>La première requête renvoie aussi la souris à 24,90 € (catégorie 3, quel que
soit le prix) : un bug silencieux, sans message d&#39;erreur.</p>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Dès qu&#39;une condition mélange <code>AND</code> et <code>OR</code>, <strong>mettez des parenthèses</strong>, même
si elles ne sont pas obligatoires : la requête devient évidente à relire.</p>
</aside>
<h2 id="in-une-valeur-dans-une-liste">IN : une valeur dans une liste</h2>
<p><code>IN</code> remplace une suite de <code>OR</code> sur la même colonne :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, ville <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> ville <span class="hljs-keyword">IN</span> (<span class="hljs-string">&#x27;Lyon&#x27;</span>, <span class="hljs-string">&#x27;Paris&#x27;</span>, <span class="hljs-string">&#x27;Lille&#x27;</span>);
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id_categorie <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">IN</span> (<span class="hljs-number">1</span>, <span class="hljs-number">2</span>);</code></pre>
<h2 id="between-un-intervalle-bornes-comprises">BETWEEN : un intervalle (bornes comprises)</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> prix <span class="hljs-keyword">BETWEEN</span> <span class="hljs-number">50</span> <span class="hljs-keyword">AND</span> <span class="hljs-number">150</span>;
<span class="hljs-comment">-- équivaut à : prix &gt;= 50 AND prix &lt;= 150</span>

<span class="hljs-keyword">SELECT</span> id, date_commande <span class="hljs-keyword">FROM</span> commande
<span class="hljs-keyword">WHERE</span>  date_commande <span class="hljs-keyword">BETWEEN</span> <span class="hljs-string">&#x27;2025-01-01&#x27;</span> <span class="hljs-keyword">AND</span> <span class="hljs-string">&#x27;2025-12-31&#x27;</span>;   <span class="hljs-comment">-- l&#x27;année 2025</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>BETWEEN</code> <strong>inclut</strong> les deux bornes. Et la plus petite valeur se met en
premier : <code>BETWEEN 150 AND 50</code> ne renvoie rien.</p>
</aside>
<h2 id="like-rechercher-un-motif-dans-un-texte">LIKE : rechercher un motif dans un texte</h2>
<p><code>LIKE</code> compare un texte à un <strong>motif</strong> avec deux jokers :</p>
<table>
<thead>
<tr>
<th>Joker</th>
<th>Remplace</th>
<th>Exemple</th>
<th>Trouve</th>
</tr>
</thead>
<tbody><tr>
<td><code>%</code></td>
<td><strong>n&#39;importe quelle suite</strong> de caractères (même vide)</td>
<td><code>&#39;Portable%&#39;</code></td>
<td>les noms qui <strong>commencent</strong> par Portable</td>
</tr>
<tr>
<td><code>_</code></td>
<td><strong>exactement un</strong> caractère</td>
<td><code>&#39;_c%&#39;</code></td>
<td>les textes dont la 2ᵉ lettre est un c</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> nom <span class="hljs-keyword">LIKE</span> <span class="hljs-string">&#x27;%USB%&#x27;</span>;      <span class="hljs-comment">-- contient « USB »</span>
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> client  <span class="hljs-keyword">WHERE</span> email <span class="hljs-keyword">LIKE</span> <span class="hljs-string">&#x27;%@mail.fr&#x27;</span>; <span class="hljs-comment">-- se termine par @mail.fr</span>
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> client  <span class="hljs-keyword">WHERE</span> code_postal <span class="hljs-keyword">LIKE</span> <span class="hljs-string">&#x27;69%&#x27;</span>; <span class="hljs-comment">-- département du Rhône</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Dans MySQL (avec l&#39;interclassement par défaut) comme dans SQLite, <code>LIKE</code> ne
distingue <strong>pas</strong> les majuscules des minuscules pour les lettres simples :
<code>&#39;%usb%&#39;</code> trouve aussi « USB ».</p>
</aside>
<h2 id="null-l-39-absence-de-valeur">NULL : l&#39;absence de valeur</h2>
<p><code>NULL</code> signifie « <strong>pas de valeur</strong> » (inconnue, ou sans objet). Ce n&#39;est ni
<code>0</code>, ni une chaîne vide <code>&#39;&#39;</code>. Toute comparaison avec <code>NULL</code> donne… « inconnu »,
donc la ligne n&#39;est jamais gardée :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> email <span class="hljs-operator">=</span> <span class="hljs-keyword">NULL</span>;      <span class="hljs-comment">-- ❌ toujours 0 ligne !</span>
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> email <span class="hljs-keyword">IS</span> <span class="hljs-keyword">NULL</span>;     <span class="hljs-comment">-- ✅ clients sans e-mail</span>
<span class="hljs-keyword">SELECT</span> nom <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> email <span class="hljs-keyword">IS</span> <span class="hljs-keyword">NOT NULL</span>; <span class="hljs-comment">-- ✅ clients avec e-mail</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>NULL</code> est aussi « oublié » par les autres conditions :
<code>WHERE ville &lt;&gt; &#39;Lyon&#39;</code> ne renvoie <strong>pas</strong> les clients dont la ville est
<code>NULL</code>. Pour les inclure : <code>WHERE ville &lt;&gt; &#39;Lyon&#39; OR ville IS NULL</code>.</p>
</aside>
<h2 id="distinct-supprimer-les-doublons">DISTINCT : supprimer les doublons</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> ville <span class="hljs-keyword">FROM</span> client;           <span class="hljs-comment">-- Lyon apparaît 3 fois</span>
<span class="hljs-keyword">SELECT</span> <span class="hljs-keyword">DISTINCT</span> ville <span class="hljs-keyword">FROM</span> client;  <span class="hljs-comment">-- chaque ville une seule fois</span></code></pre>
<p><code>DISTINCT</code> s&#39;applique à <strong>toute la ligne du résultat</strong> :
<code>SELECT DISTINCT ville, code_postal</code> garde chaque <strong>couple</strong> différent (les
trois clients lyonnais ont des codes postaux différents : 3 lignes).</p>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Les sujets aiment les formulations pièges : « la liste <strong>des</strong> villes » →
pensez <code>DISTINCT</code> ; « les clients <strong>sans</strong> e-mail » → <code>IS NULL</code> ; « entre
le 1er et le 31 mars » → bornes comprises, <code>BETWEEN</code>.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>WHERE</code> garde les lignes dont la condition est <strong>vraie</strong>.</li>
<li><code>=</code>, <code>&lt;&gt;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, <code>&gt;=</code> ; textes et dates entre apostrophes.</li>
<li><code>AND</code> avant <code>OR</code> : <strong>mettez des parenthèses</strong>.</li>
<li><code>IN (liste)</code>, <code>BETWEEN a AND b</code> (bornes comprises), <code>LIKE</code> avec <code>%</code> et <code>_</code>.</li>
<li><code>IS NULL</code> / <code>IS NOT NULL</code>, jamais <code>= NULL</code>.</li>
<li><code>DISTINCT</code> supprime les lignes en double du résultat.</li>
</ul>
</aside>
`,exercise:{number:2,title:`Les listes du service client`,type:`exercise`,hints:[`<p>Q2 : <code>WHERE ville IN (&#39;Lyon&#39;, &#39;Paris&#39;, &#39;Nice&#39;)</code>. Q4 : <code>BETWEEN</code> pour les
dates, puis <code>AND statut &lt;&gt; &#39;annulée&#39;</code>.</p>
`,`<p>Q5 : <code>IS NULL</code>, jamais <code>= NULL</code>. Q6 : <code>LIKE &#39;%USB%&#39;</code>. Q7 :
<code>SELECT DISTINCT ville … WHERE ville IS NOT NULL</code>.</p>
`,`<p>Q8 : attention à la priorité ! <code>WHERE (id_service = 2 OR id_service = 3) AND salaire &gt; 2500</code>, ou plus simple : <code>id_service IN (2, 3) AND …</code>.</p>
`],storyHtml:`<p>Le service client de TechNova croule sous les demandes. Marc, le responsable
commercial, vous envoie sa liste de courses : « J&#39;ai besoin de plusieurs
extractions <strong>précises</strong>, pas de toute la base ! »</p>
`,instructionsHtml:`<ol>
<li><strong>Q1</strong> — <code>nom</code> et <code>prix</code> des produits à <strong>moins de 50 €</strong> ;</li>
<li><strong>Q2</strong> — <code>nom</code>, <code>prenom</code> et <code>ville</code> des clients habitant <strong>Lyon, Paris ou
Nice</strong> ;</li>
<li><strong>Q3</strong> — <code>nom</code> des produits <strong>en rupture de stock</strong> (stock à 0) ;</li>
<li><strong>Q4</strong> — <code>id</code>, <code>date_commande</code> et <code>statut</code> des commandes passées <strong>du 1er
juin au 31 décembre 2025 inclus</strong>, sauf celles <strong>annulées</strong> ;</li>
<li><strong>Q5</strong> — <code>nom</code> et <code>prenom</code> des clients <strong>qui n&#39;ont pas d&#39;e-mail</strong> ;</li>
<li><strong>Q6</strong> — <code>nom</code> des produits dont le nom <strong>contient « USB »</strong> ;</li>
<li><strong>Q7</strong> — la liste des <strong>villes</strong> des clients, <strong>sans doublon</strong> et sans
la valeur NULL ;</li>
<li><strong>Q8</strong> — <code>nom</code>, <code>prenom</code> et <code>salaire</code> des employés des services
<strong>2 ou 3</strong> qui gagnent <strong>plus de 2 500 €</strong>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>IN</code> est plus lisible qu&#39;une suite de <code>OR</code> sur la même colonne.</li>
<li><code>BETWEEN</code> inclut ses bornes : parfait pour « du … au … inclus ».</li>
<li>Sans parenthèses, Q8 aurait renvoyé tous les employés du service 2, même
ceux qui gagnent moins de 2 500 €.</li>
<li>Q7 : <code>DISTINCT</code> garde une seule fois chaque ville. Sans le <code>IS NOT NULL</code>,
la valeur NULL (Jules Simon) apparaîtrait comme une « ville ».</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Produits à moins de 50 € (nom, prix)


-- Q2. Clients de Lyon, Paris ou Nice (nom, prenom, ville)


-- Q3. Produits en rupture de stock (nom)


-- Q4. Commandes du 01/06/2025 au 31/12/2025, sauf annulées (id, date_commande, statut)


-- Q5. Clients sans e-mail (nom, prenom)


-- Q6. Produits dont le nom contient « USB » (nom)


-- Q7. Villes des clients, sans doublon et sans NULL


-- Q8. Employés des services 2 ou 3 gagnant plus de 2 500 € (nom, prenom, salaire)

`,solution:`-- Q1. Produits à moins de 50 € (nom, prix)
SELECT nom, prix FROM produit WHERE prix < 50;

-- Q2. Clients de Lyon, Paris ou Nice (nom, prenom, ville)
SELECT nom, prenom, ville FROM client WHERE ville IN ('Lyon', 'Paris', 'Nice');

-- Q3. Produits en rupture de stock (nom)
SELECT nom FROM produit WHERE stock = 0;

-- Q4. Commandes du 01/06/2025 au 31/12/2025, sauf annulées (id, date_commande, statut)
SELECT id, date_commande, statut
FROM   commande
WHERE  date_commande BETWEEN '2025-06-01' AND '2025-12-31'
  AND  statut <> 'annulée';

-- Q5. Clients sans e-mail (nom, prenom)
SELECT nom, prenom FROM client WHERE email IS NULL;

-- Q6. Produits dont le nom contient « USB » (nom)
SELECT nom FROM produit WHERE nom LIKE '%USB%';

-- Q7. Villes des clients, sans doublon et sans NULL
SELECT DISTINCT ville FROM client WHERE ville IS NOT NULL;

-- Q8. Employés des services 2 ou 3 gagnant plus de 2 500 € (nom, prenom, salaire)
SELECT nom, prenom, salaire
FROM   employe
WHERE  id_service IN (2, 3) AND salaire > 2500;
`,tests:`-- @test Q1 : produits à moins de 50 €
-- @result Q1
-- @test Q2 : clients de Lyon, Paris ou Nice
-- @result Q2
-- @test Q3 : produits en rupture de stock
-- @result Q3
-- @test Q4 : commandes du second semestre 2025 non annulées
-- @result Q4
-- @test Q5 : clients sans e-mail
-- @result Q5
-- @test Q6 : produits dont le nom contient USB
-- @result Q6
-- @test Q7 : villes sans doublon
-- @result Q7
-- @test Q8 : employés des services 2 ou 3 à plus de 2 500 €
-- @result Q8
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