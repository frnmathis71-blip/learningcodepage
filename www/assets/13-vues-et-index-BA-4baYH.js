var e={summary:{number:13,title:`Vues et index`,chapter:`Concevoir une base`,description:`Les vues (requêtes enregistrées : simplifier, sécuriser) et les index (accélérer les recherches) : créer, utiliser, choisir.`,concepts:[`sql.vue`,`sql.index`,`sql.explain`],items:[],requires:[`12-inserer-modifier-supprimer`],estimatedMinutes:40,track:`programmation/sql`,slug:`13-vues-et-index`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Des vues pour chacun, des index pour tous`,exerciseType:`exercise`},html:`<h2 id="les-vues-des-requetes-enregistrees">Les vues : des requêtes enregistrées</h2>
<p>Une <strong>vue</strong> est une requête <code>SELECT</code> à laquelle on donne un <strong>nom</strong>. On
l&#39;interroge ensuite <strong>comme une table</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">VIEW</span> v_catalogue <span class="hljs-keyword">AS</span>
<span class="hljs-keyword">SELECT</span> p.nom, p.prix, p.stock, c.libelle <span class="hljs-keyword">AS</span> categorie
<span class="hljs-keyword">FROM</span>   produit p
<span class="hljs-keyword">JOIN</span>   categorie c <span class="hljs-keyword">ON</span> c.id <span class="hljs-operator">=</span> p.id_categorie
<span class="hljs-keyword">WHERE</span>  p.stock <span class="hljs-operator">&gt;</span> <span class="hljs-number">0</span>;

<span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> v_catalogue <span class="hljs-keyword">WHERE</span> categorie <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Stockage&#x27;</span> <span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> prix;</code></pre>
<p>Une vue <strong>ne stocke pas de données</strong> : à chaque utilisation, le SGBD exécute
la requête enregistrée. Elle est donc <strong>toujours à jour</strong> : si un stock change
dans <code>produit</code>, la vue le montre immédiatement. (On l&#39;appelle parfois « table
virtuelle ».)</p>
<h3 id="a-quoi-servent-les-vues">À quoi servent les vues ?</h3>
<ol>
<li><strong>Simplifier</strong> : une requête compliquée (jointures, regroupements) est
écrite une fois ; les développeurs et les outils de reporting utilisent
ensuite une « table » simple.</li>
<li><strong>Sécuriser</strong> : on donne à un utilisateur le droit de lire la <strong>vue</strong>, pas
la table. Une vue de l&#39;annuaire des employés <strong>sans la colonne salaire</strong>
permet de partager les noms et postes sans exposer les rémunérations
(droits : leçon 17).</li>
<li><strong>Isoler l&#39;application de la structure</strong> : si l&#39;on réorganise les tables,
il suffit de réécrire la vue ; les programmes qui l&#39;utilisent ne changent
pas.</li>
</ol>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Chiffre d&#x27;affaires par client (hors commandes annulées)</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">VIEW</span> v_ca_client <span class="hljs-keyword">AS</span>
<span class="hljs-keyword">SELECT</span>   cl.id <span class="hljs-keyword">AS</span> id_client, cl.nom, cl.prenom,
         <span class="hljs-built_in">SUM</span>(lc.quantite <span class="hljs-operator">*</span> lc.prix_unitaire) <span class="hljs-keyword">AS</span> chiffre_affaires
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">JOIN</span>     commande c        <span class="hljs-keyword">ON</span> c.id_client    <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">JOIN</span>     ligne_commande lc <span class="hljs-keyword">ON</span> lc.id_commande <span class="hljs-operator">=</span> c.id
<span class="hljs-keyword">WHERE</span>    c.statut <span class="hljs-operator">&lt;&gt;</span> <span class="hljs-string">&#x27;annulée&#x27;</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom, cl.prenom;

<span class="hljs-comment">-- Les meilleurs clients : la requête devient triviale</span>
<span class="hljs-keyword">SELECT</span> nom, chiffre_affaires <span class="hljs-keyword">FROM</span> v_ca_client <span class="hljs-keyword">WHERE</span> chiffre_affaires <span class="hljs-operator">&gt;</span> <span class="hljs-number">1000</span>;</code></pre>
<h3 id="modifier-et-supprimer-une-vue">Modifier et supprimer une vue</h3>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">DROP</span> <span class="hljs-keyword">VIEW</span> v_catalogue;                <span class="hljs-comment">-- supprime la vue (pas les données !)</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">OR</span> REPLACE <span class="hljs-keyword">VIEW</span> v_catalogue <span class="hljs-keyword">AS</span> <span class="hljs-keyword">SELECT</span> …;   <span class="hljs-comment">-- MySQL : remplace la définition</span></code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>SQLite ne connaît pas <code>CREATE OR REPLACE VIEW</code> : on écrit
<code>DROP VIEW IF EXISTS v_catalogue;</code> puis <code>CREATE VIEW …</code>. Dans MySQL, une vue
simple (une seule table, sans agrégat ni <code>DISTINCT</code>) est même <strong>modifiable</strong> :
un <code>UPDATE</code> sur la vue modifie la table. <code>WITH CHECK OPTION</code> empêche alors
d&#39;y écrire des lignes que la vue ne montrerait pas.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Préfixez les noms des vues (<code>v_</code>, ou <code>vue_</code>) : on voit tout de suite, dans une
requête, qu&#39;on lit une vue et pas une table.</p>
</aside>
<h2 id="les-index-accelerer-les-recherches">Les index : accélérer les recherches</h2>
<p>Pour trouver les clients nommés « Martin », sans aide, le SGBD doit <strong>lire
toute la table</strong>, ligne par ligne. Sur des millions de lignes, c&#39;est lent.</p>
<p>Un <strong>index</strong> est une structure annexe, <strong>triée</strong>, qui associe chaque valeur
d&#39;une colonne aux lignes qui la contiennent — comme l&#39;index à la fin d&#39;un
livre : on cherche le mot, on obtient directement les pages. Les SGBD
utilisent un <strong>arbre B</strong> (<em>B-tree</em>) : retrouver une valeur parmi un million ne
demande qu&#39;une vingtaine de comparaisons.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE</span> INDEX idx_client_nom <span class="hljs-keyword">ON</span> client (nom);

<span class="hljs-comment">-- Désormais, cette requête utilise l&#x27;index au lieu de parcourir la table :</span>
<span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> nom <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Martin&#x27;</span>;</code></pre>
<p>L&#39;index est utilisé <strong>automatiquement</strong> par le SGBD quand il est utile : on
ne le cite jamais dans les requêtes.</p>
<h3 id="index-unique-et-index-compose">Index unique et index composé</h3>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Un index UNIQUE accélère ET interdit les doublons</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">UNIQUE</span> INDEX idx_produit_nom <span class="hljs-keyword">ON</span> produit (nom);

<span class="hljs-comment">-- Index composé : pour les recherches sur id_client, ou id_client + date</span>
<span class="hljs-keyword">CREATE</span> INDEX idx_commande_client_date <span class="hljs-keyword">ON</span> commande (id_client, date_commande);</code></pre>
<p>Un index composé (A, B) sert pour les conditions sur <strong>A</strong>, ou sur <strong>A et B</strong>,
mais <strong>pas</strong> sur B seul : comme un annuaire trié par nom puis prénom ne permet
pas de chercher par prénom.</p>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Une <strong>clé primaire</strong> et une contrainte <strong>UNIQUE</strong> créent automatiquement un
index. Dans MySQL (InnoDB), chaque <strong>clé étrangère</strong> en reçoit un aussi.</p>
</aside>
<h3 id="le-prix-d-39-un-index">Le prix d&#39;un index</h3>
<p>Un index n&#39;est pas gratuit :</p>
<ul>
<li>il occupe de la <strong>place</strong> sur le disque ;</li>
<li>il <strong>ralentit les écritures</strong> : chaque <code>INSERT</code>, <code>UPDATE</code> ou <code>DELETE</code> doit
aussi mettre à jour les index de la table.</li>
</ul>
<p>On indexe donc les colonnes <strong>souvent utilisées pour chercher</strong> : dans les
<code>WHERE</code>, les jointures (<code>ON</code>) et les <code>ORDER BY</code>, et de préférence quand elles
contiennent beaucoup de valeurs différentes. Indexer une colonne <code>statut</code> à
quatre valeurs aide peu ; indexer <code>email</code> ou <code>nom</code> aide beaucoup.</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Une fonction appliquée à la colonne empêche (en général) d&#39;utiliser son
index : <code>WHERE YEAR(date_commande) = 2026</code> parcourt toute la table, alors que
<code>WHERE date_commande BETWEEN &#39;2026-01-01&#39; AND &#39;2026-12-31&#39;</code> utilise l&#39;index.</p>
</aside>
<h3 id="voir-si-un-index-est-utilise-explain">Voir si un index est utilisé : EXPLAIN</h3>
<pre class="code-block" data-lang="sql"><code class="hljs">EXPLAIN <span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> nom <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Martin&#x27;</span>;        <span class="hljs-comment">-- MySQL</span>
EXPLAIN QUERY PLAN <span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> nom <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Martin&#x27;</span>;  <span class="hljs-comment">-- SQLite</span></code></pre>
<p>Le SGBD décrit son plan : « parcours complet de la table » (<code>ALL</code> dans MySQL,
<code>SCAN</code> dans SQLite) ou « recherche par index » (<code>ref</code> / <code>SEARCH … USING INDEX</code>).</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">DROP</span> INDEX idx_client_nom <span class="hljs-keyword">ON</span> client;   <span class="hljs-comment">-- MySQL</span>
<span class="hljs-keyword">DROP</span> INDEX idx_client_nom;             <span class="hljs-comment">-- SQLite</span></code></pre>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Questions types : « Quel est l&#39;intérêt de cette vue ? » (simplifier,
sécuriser en masquant des colonnes) ; « Écrire la vue qui… » ; « Sur quelle
colonne créer un index pour accélérer cette requête, et quel en est
l&#39;inconvénient ? » (écritures plus lentes, place occupée).</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>CREATE VIEW v AS SELECT …;</code> : une requête nommée, interrogée comme une
table, toujours à jour ; sert à simplifier et à sécuriser.</li>
<li><code>CREATE [UNIQUE] INDEX nom ON table (colonnes);</code> : accélère les
recherches, ralentit les écritures.</li>
<li>Indexer les colonnes des <code>WHERE</code>, <code>JOIN</code> et <code>ORDER BY</code> fréquents ;
vérifier avec <code>EXPLAIN</code>.</li>
</ul>
</aside>
`,exercise:{number:13,title:`Des vues pour chacun, des index pour tous`,type:`exercise`,hints:[`<p>Une vue : <code>CREATE VIEW v_catalogue AS SELECT p.nom, p.prix, p.stock, c.libelle AS categorie FROM produit p JOIN categorie c ON … WHERE p.stock &gt; 0;</code></p>
`,`<p>Q3 : une vue s&#39;interroge comme une table : <code>SELECT nom, chiffre_affaires FROM v_ca_client WHERE … ORDER BY chiffre_affaires DESC;</code>. Q4 :
<code>LEFT JOIN service</code>, pour garder la stagiaire sans service.</p>
`,`<p><code>CREATE INDEX idx_client_nom ON client (nom);</code>,
<code>CREATE UNIQUE INDEX idx_produit_nom ON produit (nom);</code>, et pour Q7 deux
colonnes entre les parenthèses, dans l&#39;ordre demandé.</p>
`],storyHtml:`<p>Le site de TechNova ralentit, et plusieurs services réclament des accès à la
base : le marketing veut le chiffre d&#39;affaires par client, l&#39;accueil veut un
annuaire des employés… <strong>sans les salaires</strong>. Claire vous charge des vues et
des index.</p>
`,instructionsHtml:`<ol>
<li><strong>Q1</strong> — créez la vue <code>v_catalogue</code> : <code>nom</code>, <code>prix</code>, <code>stock</code> et
<code>categorie</code> (libellé) des produits <strong>en stock</strong> qui ont une catégorie ;</li>
<li><strong>Q2</strong> — créez la vue <code>v_ca_client</code> : <code>id_client</code>, <code>nom</code>, <code>prenom</code> et
<code>chiffre_affaires</code> (somme de quantité × prix unitaire, <strong>hors commandes
annulées</strong>) de chaque client ayant commandé ;</li>
<li><strong>Q3</strong> — en interrogeant <strong>la vue</strong> <code>v_ca_client</code>, affichez <code>nom</code> et
<code>chiffre_affaires</code> des clients dont le chiffre d&#39;affaires dépasse
<strong>1 000 €</strong>, du plus grand au plus petit ;</li>
<li><strong>Q4</strong> — créez la vue <code>v_annuaire</code> : <code>nom</code>, <code>prenom</code>, <code>poste</code> et <code>service</code>
(nom du service, NULL si aucun) de <strong>tous</strong> les employés, <strong>sans</strong> le
salaire ;</li>
<li><strong>Q5</strong> — créez l&#39;index <code>idx_client_nom</code> sur le nom des clients ;</li>
<li><strong>Q6</strong> — deux produits ne doivent jamais porter le même nom : créez
l&#39;index <strong>unique</strong> <code>idx_produit_nom</code> ;</li>
<li><strong>Q7</strong> — créez l&#39;index composé <code>idx_commande_client_date</code> sur les
colonnes <code>id_client</code> puis <code>date_commande</code> de la table <code>commande</code>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Les vues ne copient rien : modifiez un stock, puis relisez <code>v_catalogue</code>,
le changement y est déjà.</li>
<li><code>v_annuaire</code> est un exemple de <strong>sécurité par les vues</strong> : on donnera au
personnel de l&#39;accueil le droit de lire la vue, pas la table <code>employe</code>.</li>
<li>L&#39;ordre des colonnes d&#39;un index composé compte : (id_client,
date_commande) sert aussi aux recherches sur <code>id_client</code> seul.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   service (id, nom)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Vue v_catalogue (nom, prix, stock, categorie)


-- Q2. Vue v_ca_client (id_client, nom, prenom, chiffre_affaires)


-- Q3. Clients à plus de 1 000 € de CA, via la vue (nom, chiffre_affaires)


-- Q4. Vue v_annuaire sans salaire (nom, prenom, poste, service)


-- Q5. Index idx_client_nom


-- Q6. Index unique idx_produit_nom


-- Q7. Index composé idx_commande_client_date

`,solution:`-- Q1. Vue v_catalogue (nom, prix, stock, categorie)
CREATE VIEW v_catalogue AS
SELECT p.nom, p.prix, p.stock, c.libelle AS categorie
FROM   produit p
JOIN   categorie c ON c.id = p.id_categorie
WHERE  p.stock > 0;

-- Q2. Vue v_ca_client (id_client, nom, prenom, chiffre_affaires)
CREATE VIEW v_ca_client AS
SELECT   cl.id AS id_client, cl.nom, cl.prenom,
         SUM(lc.quantite * lc.prix_unitaire) AS chiffre_affaires
FROM     client cl
JOIN     commande c        ON c.id_client    = cl.id
JOIN     ligne_commande lc ON lc.id_commande = c.id
WHERE    c.statut <> 'annulée'
GROUP BY cl.id, cl.nom, cl.prenom;

-- Q3. Clients à plus de 1 000 € de CA, via la vue (nom, chiffre_affaires)
SELECT   nom, chiffre_affaires
FROM     v_ca_client
WHERE    chiffre_affaires > 1000
ORDER BY chiffre_affaires DESC;

-- Q4. Vue v_annuaire sans salaire (nom, prenom, poste, service)
CREATE VIEW v_annuaire AS
SELECT e.nom, e.prenom, e.poste, s.nom AS service
FROM   employe e
LEFT JOIN service s ON s.id = e.id_service;

-- Q5. Index idx_client_nom
CREATE INDEX idx_client_nom ON client (nom);

-- Q6. Index unique idx_produit_nom
CREATE UNIQUE INDEX idx_produit_nom ON produit (nom);

-- Q7. Index composé idx_commande_client_date
CREATE INDEX idx_commande_client_date ON commande (id_client, date_commande);
`,tests:`-- @test Q1 : la vue v_catalogue a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('v_catalogue');

-- @test Q1 : le contenu de v_catalogue
SELECT * FROM v_catalogue;

-- @test Q1 : la vue suit les modifications de la table
UPDATE produit SET stock = 0 WHERE id = 1;
SELECT nom FROM v_catalogue;

-- @test Q2 : la vue v_ca_client a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('v_ca_client');

-- @test Q2 : le contenu de v_ca_client
SELECT * FROM v_ca_client;

-- @test Q3 : les meilleurs clients, lus dans la vue
-- @result Q3 ordered names

-- @test Q4 : v_annuaire a les bonnes colonnes (et pas de salaire)
SELECT LOWER(name) FROM pragma_table_info('v_annuaire');

-- @test Q4 : le contenu de v_annuaire (tous les employés)
SELECT * FROM v_annuaire;

-- @test Q5 : l'index idx_client_nom porte sur client(nom)
SELECT i.tbl_name, c.name FROM sqlite_master i, pragma_index_info(i.name) c
WHERE  i.type = 'index' AND i.name = 'idx_client_nom';

-- @test Q6 : l'index idx_produit_nom existe sur produit(nom)
SELECT i.tbl_name, c.name FROM sqlite_master i, pragma_index_info(i.name) c
WHERE  i.type = 'index' AND i.name = 'idx_produit_nom';

-- @test Q6 : deux produits ne peuvent plus avoir le même nom
INSERT INTO produit (nom, prix, stock) VALUES ('Souris sans fil', 19.90, 5);

-- @test Q7 : l'index composé porte sur (id_client, date_commande), dans cet ordre
-- @ordered
SELECT i.tbl_name, c.name FROM sqlite_master i, pragma_index_info(i.name) c
WHERE  i.type = 'index' AND i.name = 'idx_commande_client_date'
ORDER  BY c.seqno;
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