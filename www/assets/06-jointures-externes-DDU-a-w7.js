var e={summary:{number:6,title:`Garder les lignes sans correspondance : les jointures externes`,chapter:`Interroger plusieurs tables`,description:`LEFT JOIN, recherche des « absents » avec IS NULL, compter des zéros, le piège du WHERE, RIGHT JOIN, FULL et CROSS JOIN.`,concepts:[`sql.left-join`,`sql.anti-jointure`,`sql.right-join`,`sql.cross-join`],items:[],requires:[`05-jointures-internes`],estimatedMinutes:45,track:`programmation/sql`,slug:`06-jointures-externes`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Ceux qu'on oublie`,exerciseType:`exercise`},html:`<h2 id="le-probleme-de-la-jointure-interne">Le problème de la jointure interne</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> ca.libelle, p.nom
<span class="hljs-keyword">FROM</span>   categorie ca
<span class="hljs-keyword">JOIN</span>   produit p <span class="hljs-keyword">ON</span> p.id_categorie <span class="hljs-operator">=</span> ca.id;</code></pre>
<p>La catégorie <strong>Logiciels</strong> n&#39;a aucun produit : elle n&#39;a pas de
correspondance, donc la jointure interne la <strong>fait disparaître</strong>. Or on
voudrait souvent la voir, justement pour remarquer qu&#39;elle est vide.</p>
<h2 id="left-join-toutes-les-lignes-de-la-table-de-gauche">LEFT JOIN : toutes les lignes de la table de gauche</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> ca.libelle, p.nom
<span class="hljs-keyword">FROM</span>   categorie ca                                <span class="hljs-comment">-- table de GAUCHE</span>
<span class="hljs-keyword">LEFT</span> <span class="hljs-keyword">JOIN</span> produit p <span class="hljs-keyword">ON</span> p.id_categorie <span class="hljs-operator">=</span> ca.id;     <span class="hljs-comment">-- table de droite</span></code></pre>
<table>
<thead>
<tr>
<th>libelle</th>
<th>nom</th>
</tr>
</thead>
<tbody><tr>
<td>Ordinateurs</td>
<td>Portable Nova 14</td>
</tr>
<tr>
<td>…</td>
<td>…</td>
</tr>
<tr>
<td>Logiciels</td>
<td>NULL</td>
</tr>
</tbody></table>
<p><code>LEFT JOIN</code> (ou <code>LEFT OUTER JOIN</code>) garde <strong>toutes</strong> les lignes de la table de
gauche (celle du <code>FROM</code>). Quand une ligne n&#39;a pas de correspondance, les
colonnes de la table de droite sont remplies avec <strong>NULL</strong>.</p>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>La table « dont on veut tout garder » s&#39;écrit <strong>en premier</strong>, dans le
<code>FROM</code>, puis on fait un <code>LEFT JOIN</code> vers l&#39;autre.</p>
</aside>
<h2 id="trouver-les-absents-left-join-is-null">Trouver les absents : LEFT JOIN … IS NULL</h2>
<p>C&#39;est l&#39;usage le plus fréquent (et un grand classique du BTS) : « les clients
qui n&#39;ont <strong>jamais</strong> commandé ».</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> cl.nom, cl.prenom
<span class="hljs-keyword">FROM</span>   client cl
<span class="hljs-keyword">LEFT</span> <span class="hljs-keyword">JOIN</span> commande c <span class="hljs-keyword">ON</span> c.id_client <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">WHERE</span>  c.id <span class="hljs-keyword">IS</span> <span class="hljs-keyword">NULL</span>;</code></pre>
<p>Après le <code>LEFT JOIN</code>, un client sans commande a <code>NULL</code> dans toutes les
colonnes de <code>commande</code>. On ne garde que ces lignes-là. Testez de préférence la
<strong>clé primaire</strong> de la table de droite (<code>c.id</code>), qui n&#39;est jamais NULL quand
la correspondance existe.</p>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Même idée pour « les produits jamais commandés »
(<code>produit LEFT JOIN ligne_commande … WHERE lc.id_produit IS NULL</code>) ou
« les services sans employé ». La leçon 7 montrera une autre écriture
avec <code>NOT IN</code> et <code>NOT EXISTS</code>.</p>
</aside>
<h2 id="compter-des-zeros-count-colonne">Compter des zéros : COUNT(colonne)</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   cl.nom, cl.prenom, <span class="hljs-built_in">COUNT</span>(c.id) <span class="hljs-keyword">AS</span> nb_commandes
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">LEFT</span> <span class="hljs-keyword">JOIN</span> commande c <span class="hljs-keyword">ON</span> c.id_client <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom, cl.prenom;</code></pre>
<p>Un client sans commande a <strong>une</strong> ligne (avec <code>c.id</code> à NULL). <code>COUNT(*)</code>
compterait cette ligne : <strong>1</strong>, faux ! <code>COUNT(c.id)</code> ne compte que les
valeurs non NULL : <strong>0</strong>, juste.</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Avec un <code>LEFT JOIN</code>, comptez toujours <strong>une colonne de la table de droite</strong>
(<code>COUNT(c.id)</code>), jamais <code>COUNT(*)</code>. De même, <code>SUM</code> sur des lignes NULL donne
NULL : utilisez <code>COALESCE(SUM(…), 0)</code> pour afficher 0.</p>
</aside>
<h2 id="le-piege-du-where-qui-annule-le-left-join">Le piège du WHERE qui annule le LEFT JOIN</h2>
<p>« Le nombre de commandes <strong>livrées</strong> par client, y compris 0 » :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- ❌ Les clients sans commande livrée disparaissent !</span>
<span class="hljs-keyword">SELECT</span>   cl.nom, <span class="hljs-built_in">COUNT</span>(c.id) <span class="hljs-keyword">AS</span> nb_livrees
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">LEFT</span> <span class="hljs-keyword">JOIN</span> commande c <span class="hljs-keyword">ON</span> c.id_client <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">WHERE</span>    c.statut <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;livrée&#x27;</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom;</code></pre>
<p>Le <code>WHERE</code> est appliqué <strong>après</strong> la jointure : pour un client sans commande,
<code>c.statut</code> vaut NULL, la condition est fausse… et la ligne est supprimée. Le
<code>LEFT JOIN</code> est redevenu une jointure interne.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- ✅ La condition sur la table de droite va dans le ON</span>
<span class="hljs-keyword">SELECT</span>   cl.nom, <span class="hljs-built_in">COUNT</span>(c.id) <span class="hljs-keyword">AS</span> nb_livrees
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">LEFT</span> <span class="hljs-keyword">JOIN</span> commande c <span class="hljs-keyword">ON</span> c.id_client <span class="hljs-operator">=</span> cl.id <span class="hljs-keyword">AND</span> c.statut <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;livrée&#x27;</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom;</code></pre>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Avec un <code>LEFT JOIN</code> : une condition sur la table de <strong>droite</strong> se place dans
le <code>ON</code> (elle choisit les correspondances) ; une condition sur la table de
<strong>gauche</strong> se place dans le <code>WHERE</code> (elle choisit les lignes gardées).</p>
</aside>
<h2 id="plusieurs-left-join">Plusieurs LEFT JOIN</h2>
<p>Quand on part d&#39;une table et qu&#39;on veut tout garder, <strong>chaque</strong> jointure
suivante doit être externe : un seul <code>JOIN</code> interne plus loin dans la chaîne
ferait à nouveau disparaître les lignes sans correspondance.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Montant total acheté par chaque client (0 si aucun achat)</span>
<span class="hljs-keyword">SELECT</span>   cl.nom, <span class="hljs-built_in">COALESCE</span>(<span class="hljs-built_in">SUM</span>(lc.quantite <span class="hljs-operator">*</span> lc.prix_unitaire), <span class="hljs-number">0</span>) <span class="hljs-keyword">AS</span> total
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">LEFT</span> <span class="hljs-keyword">JOIN</span> commande c        <span class="hljs-keyword">ON</span> c.id_client    <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">LEFT</span> <span class="hljs-keyword">JOIN</span> ligne_commande lc <span class="hljs-keyword">ON</span> lc.id_commande <span class="hljs-operator">=</span> c.id
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom;</code></pre>
<h2 id="right-join-full-join-et-cross-join">RIGHT JOIN, FULL JOIN et CROSS JOIN</h2>
<ul>
<li><code>RIGHT JOIN</code> garde toutes les lignes de la table de <strong>droite</strong>.
<code>A RIGHT JOIN B</code> équivaut à <code>B LEFT JOIN A</code> : on préfère presque toujours
écrire un <code>LEFT JOIN</code>, plus facile à lire.</li>
<li><code>FULL OUTER JOIN</code> garde les lignes sans correspondance <strong>des deux côtés</strong>.</li>
<li><code>CROSS JOIN</code> forme le <strong>produit cartésien</strong> : toutes les combinaisons
(utile pour générer, par exemple, chaque couple service × mois).</li>
</ul>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>MySQL ne connaît <strong>pas</strong> <code>FULL OUTER JOIN</code> : on l&#39;obtient avec
<code>A LEFT JOIN B … UNION A RIGHT JOIN B …</code> (leçon 8). SQLite (depuis 2022)
connaît <code>RIGHT JOIN</code> et <code>FULL JOIN</code>.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Dès que l&#39;énoncé dit « <strong>tous</strong> les … », « <strong>y compris</strong> ceux qui n&#39;ont
pas… », « <strong>même</strong> s&#39;il n&#39;y en a aucun » ou « qui n&#39;ont <strong>jamais</strong>… »,
pensez jointure externe.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>A LEFT JOIN B ON …</code> : toutes les lignes de A, NULL dans les colonnes de B
si pas de correspondance.</li>
<li>Les absents : <code>LEFT JOIN … WHERE B.id IS NULL</code>.</li>
<li>Compter avec <code>COUNT(B.id)</code>, additionner avec <code>COALESCE(SUM(…), 0)</code>.</li>
<li>Condition sur B : dans le <code>ON</code>, pas dans le <code>WHERE</code>.</li>
</ul>
</aside>
`,exercise:{number:6,title:`Ceux qu'on oublie`,type:`exercise`,hints:[`<p>Q2, Q4, Q6 : <code>FROM table_a_garder a LEFT JOIN autre b ON … WHERE b.id IS NULL</code> (pour Q4, testez <code>lc.id_produit IS NULL</code>).</p>
`,`<p>Q3 et Q5 : <code>COUNT(c.id)</code> et non <code>COUNT(*)</code>. Q7 :
<code>COALESCE(r.nom, &#39;aucun&#39;) AS responsable</code> avec une auto-jointure externe.</p>
`,`<p>Q8 : <code>client LEFT JOIN commande c ON c.id_client = cl.id AND c.statut &lt;&gt; &#39;annulée&#39; LEFT JOIN ligne_commande lc ON …</code>, puis
<code>COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) AS total</code>.</p>
`],storyHtml:`<p>La directrice veut relancer les clients inactifs et faire le ménage dans le
catalogue : « Je veux voir <strong>aussi</strong> ce qui est vide : les clients qui
n&#39;achètent pas, les produits qui ne se vendent pas, les services sans
personne. »</p>
`,instructionsHtml:`<ol>
<li><strong>Q1</strong> — <code>libelle</code> de <strong>chaque</strong> catégorie et <code>nom</code> de ses produits
(NULL pour une catégorie sans produit) ;</li>
<li><strong>Q2</strong> — <code>nom</code> et <code>prenom</code> des clients qui n&#39;ont <strong>jamais</strong> passé de
commande ;</li>
<li><strong>Q3</strong> — <code>nom</code>, <code>prenom</code> et <code>nb_commandes</code> de <strong>tous</strong> les clients
(0 pour ceux qui n&#39;ont jamais commandé) ;</li>
<li><strong>Q4</strong> — <code>nom</code> des produits qui n&#39;ont <strong>jamais</strong> été commandés ;</li>
<li><strong>Q5</strong> — <code>libelle</code> et <code>nb_produits</code> de <strong>chaque</strong> catégorie ;</li>
<li><strong>Q6</strong> — <code>nom</code> des services qui n&#39;ont <strong>aucun</strong> employé ;</li>
<li><strong>Q7</strong> — <code>employe</code> (nom) et <code>responsable</code> (nom du responsable) de <strong>tous</strong>
les employés ; afficher <code>&#39;aucun&#39;</code> pour celui qui n&#39;a pas de responsable ;</li>
<li><strong>Q8</strong> — <code>nom</code>, <code>prenom</code> et <code>total</code> dépensé par <strong>chaque</strong> client, en ne
comptant <strong>pas</strong> les commandes annulées (0 si rien), du plus grand total au
plus petit, puis par nom.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Q3 : <code>COUNT(*)</code> donnerait 1 aux clients sans commande.</li>
<li>Q8 : Hugo Petit n&#39;a qu&#39;une commande, annulée. Avec la condition sur le
statut dans le <code>WHERE</code>, il disparaîtrait ; dans le <code>ON</code>, il reste avec 0.</li>
<li>Q7 : une auto-jointure peut aussi être externe : <code>employe e LEFT JOIN employe r ON e.id_responsable = r.id</code>.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   service (id, nom)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Chaque catégorie et ses produits (libelle, nom)


-- Q2. Clients n'ayant jamais commandé (nom, prenom)


-- Q3. Nombre de commandes de tous les clients (nom, prenom, nb_commandes)


-- Q4. Produits jamais commandés (nom)


-- Q5. Nombre de produits de chaque catégorie (libelle, nb_produits)


-- Q6. Services sans employé (nom)


-- Q7. Tous les employés et leur responsable, 'aucun' sinon (employe, responsable)


-- Q8. Total dépensé par client hors commandes annulées (nom, prenom, total)

`,solution:`-- Q1. Chaque catégorie et ses produits (libelle, nom)
SELECT ca.libelle, p.nom
FROM   categorie ca
LEFT JOIN produit p ON p.id_categorie = ca.id;

-- Q2. Clients n'ayant jamais commandé (nom, prenom)
SELECT cl.nom, cl.prenom
FROM   client cl
LEFT JOIN commande c ON c.id_client = cl.id
WHERE  c.id IS NULL;

-- Q3. Nombre de commandes de tous les clients (nom, prenom, nb_commandes)
SELECT   cl.nom, cl.prenom, COUNT(c.id) AS nb_commandes
FROM     client cl
LEFT JOIN commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom;

-- Q4. Produits jamais commandés (nom)
SELECT p.nom
FROM   produit p
LEFT JOIN ligne_commande lc ON lc.id_produit = p.id
WHERE  lc.id_produit IS NULL;

-- Q5. Nombre de produits de chaque catégorie (libelle, nb_produits)
SELECT   ca.libelle, COUNT(p.id) AS nb_produits
FROM     categorie ca
LEFT JOIN produit p ON p.id_categorie = ca.id
GROUP BY ca.id, ca.libelle;

-- Q6. Services sans employé (nom)
SELECT s.nom
FROM   service s
LEFT JOIN employe e ON e.id_service = s.id
WHERE  e.id IS NULL;

-- Q7. Tous les employés et leur responsable, 'aucun' sinon (employe, responsable)
SELECT e.nom AS employe, COALESCE(r.nom, 'aucun') AS responsable
FROM   employe e
LEFT JOIN employe r ON e.id_responsable = r.id;

-- Q8. Total dépensé par client hors commandes annulées (nom, prenom, total)
SELECT   cl.nom, cl.prenom, COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) AS total
FROM     client cl
LEFT JOIN commande c        ON c.id_client = cl.id AND c.statut <> 'annulée'
LEFT JOIN ligne_commande lc ON lc.id_commande = c.id
GROUP BY cl.id, cl.nom, cl.prenom
ORDER BY total DESC, cl.nom;
`,tests:`-- @test Q1 : toutes les catégories et leurs produits
-- @result Q1
-- @test Q2 : clients sans commande
-- @result Q2
-- @test Q3 : nombre de commandes, y compris 0
-- @result Q3 names
-- @test Q4 : produits jamais commandés
-- @result Q4
-- @test Q5 : nombre de produits par catégorie, y compris 0
-- @result Q5 names
-- @test Q6 : services sans employé
-- @result Q6
-- @test Q7 : employés et responsables (aucun)
-- @result Q7 names
-- @test Q8 : total dépensé par client, hors annulations
-- @result Q8 ordered names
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