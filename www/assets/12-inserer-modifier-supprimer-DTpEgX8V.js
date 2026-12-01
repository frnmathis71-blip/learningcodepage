var e={summary:{number:12,title:`Insérer, modifier, supprimer (LMD)`,chapter:`Concevoir une base`,description:`INSERT (une ou plusieurs lignes, INSERT … SELECT), UPDATE et DELETE avec WHERE, sous-requêtes, intégrité référentielle.`,concepts:[`sql.insert`,`sql.update`,`sql.delete`,`sql.integrite-referentielle`],items:[],requires:[`11-creer-des-tables`],estimatedMinutes:45,track:`programmation/sql`,slug:`12-inserer-modifier-supprimer`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`La mise à jour du catalogue`,exerciseType:`exercise`},html:`<h2 id="insert-ajouter-des-lignes">INSERT : ajouter des lignes</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">INSERT INTO</span> categorie (libelle) <span class="hljs-keyword">VALUES</span> (<span class="hljs-string">&#x27;Imprimantes&#x27;</span>);</code></pre>
<ul>
<li>On cite les <strong>colonnes</strong> à remplir, puis les <strong>valeurs</strong>, dans le même ordre.</li>
<li>Les colonnes non citées prennent leur valeur <strong>par défaut</strong> (<code>DEFAULT</code>),
ou <code>NULL</code> ; l&#39;<code>id</code> en <code>AUTO_INCREMENT</code> est calculé automatiquement.</li>
<li>Une colonne <code>NOT NULL</code> sans valeur par défaut <strong>doit</strong> être citée.</li>
</ul>
<p>On peut insérer <strong>plusieurs lignes</strong> en une instruction :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">INSERT INTO</span> client (nom, prenom, email, ville, code_postal, date_inscription) <span class="hljs-keyword">VALUES</span>
  (<span class="hljs-string">&#x27;Fabre&#x27;</span>,  <span class="hljs-string">&#x27;Tom&#x27;</span>, <span class="hljs-string">&#x27;tom.fabre@mail.fr&#x27;</span>,  <span class="hljs-string">&#x27;Rennes&#x27;</span>, <span class="hljs-string">&#x27;35000&#x27;</span>, <span class="hljs-string">&#x27;2026-03-12&#x27;</span>),
  (<span class="hljs-string">&#x27;Lemoine&#x27;</span>,<span class="hljs-string">&#x27;Ana&#x27;</span>, <span class="hljs-keyword">NULL</span>,                 <span class="hljs-string">&#x27;Brest&#x27;</span>,  <span class="hljs-string">&#x27;29200&#x27;</span>, <span class="hljs-string">&#x27;2026-03-12&#x27;</span>);</code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>INSERT INTO client VALUES (…)</code> <strong>sans</strong> liste de colonnes oblige à donner
une valeur pour <strong>chaque</strong> colonne, dans l&#39;ordre exact de la table. Si l&#39;on
ajoute une colonne plus tard, toutes ces requêtes cassent. Citez toujours
les colonnes.</p>
</aside>
<h3 id="utiliser-une-sous-requete">Utiliser une sous-requête</h3>
<p>On ne connaît pas toujours l&#39;<code>id</code> d&#39;une ligne référencée : une sous-requête le
retrouve.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">INSERT INTO</span> produit (nom, prix, stock, id_categorie)
<span class="hljs-keyword">VALUES</span> (<span class="hljs-string">&#x27;Imprimante laser&#x27;</span>, <span class="hljs-number">189.00</span>, <span class="hljs-number">10</span>,
        (<span class="hljs-keyword">SELECT</span> id <span class="hljs-keyword">FROM</span> categorie <span class="hljs-keyword">WHERE</span> libelle <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Imprimantes&#x27;</span>));</code></pre>
<h3 id="insert-select-copier-le-resultat-d-39-une-requete">INSERT … SELECT : copier le résultat d&#39;une requête</h3>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Archiver les clients qui n&#x27;ont jamais commandé</span>
<span class="hljs-keyword">INSERT INTO</span> client_inactif (id_client, nom, prenom)
<span class="hljs-keyword">SELECT</span> cl.id, cl.nom, cl.prenom
<span class="hljs-keyword">FROM</span>   client cl
<span class="hljs-keyword">WHERE</span>  <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">EXISTS</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> commande c <span class="hljs-keyword">WHERE</span> c.id_client <span class="hljs-operator">=</span> cl.id);</code></pre>
<p>Pas de <code>VALUES</code> : les lignes insérées sont celles du <code>SELECT</code>.</p>
<aside class="callout callout-compare"><p class="callout-title">Comparaison avec PHP</p><p>Après un <code>INSERT</code>, on a souvent besoin de l&#39;<code>id</code> généré (pour insérer
ensuite les lignes de la commande, par exemple). En MySQL :
<code>SELECT LAST_INSERT_ID();</code>, et en PHP avec PDO : <code>$pdo-&gt;lastInsertId()</code>.
(SQLite : <code>last_insert_rowid()</code>.)</p>
</aside>
<h2 id="update-modifier-des-lignes">UPDATE : modifier des lignes</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">UPDATE</span> produit
<span class="hljs-keyword">SET</span>    prix <span class="hljs-operator">=</span> <span class="hljs-number">799.00</span>, stock <span class="hljs-operator">=</span> stock <span class="hljs-operator">+</span> <span class="hljs-number">10</span>
<span class="hljs-keyword">WHERE</span>  id <span class="hljs-operator">=</span> <span class="hljs-number">1</span>;</code></pre>
<ul>
<li><code>SET</code> liste les colonnes à modifier ; la nouvelle valeur peut utiliser
l&#39;ancienne (<code>stock + 10</code>).</li>
<li><code>WHERE</code> choisit les lignes modifiées.</li>
</ul>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Un <code>UPDATE</code> <strong>sans <code>WHERE</code> modifie toutes les lignes de la table</strong>. C&#39;est
l&#39;erreur la plus coûteuse du SQL. Avant un <code>UPDATE</code> (ou un <code>DELETE</code>),
exécutez d&#39;abord un <code>SELECT</code> <strong>avec le même <code>WHERE</code></strong> pour voir quelles
lignes seront touchées.</p>
</aside>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Hausse de 5 % des produits de la catégorie Réseau, arrondie au centime</span>
<span class="hljs-keyword">UPDATE</span> produit
<span class="hljs-keyword">SET</span>    prix <span class="hljs-operator">=</span> ROUND(prix <span class="hljs-operator">*</span> <span class="hljs-number">1.05</span>, <span class="hljs-number">2</span>)
<span class="hljs-keyword">WHERE</span>  id_categorie <span class="hljs-operator">=</span> (<span class="hljs-keyword">SELECT</span> id <span class="hljs-keyword">FROM</span> categorie <span class="hljs-keyword">WHERE</span> libelle <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Réseau&#x27;</span>);</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>MySQL permet aussi une jointure dans un <code>UPDATE</code> :
<code>UPDATE produit p JOIN categorie c ON p.id_categorie = c.id SET p.prix = … WHERE c.libelle = &#39;Réseau&#39;;</code>. Mais MySQL <strong>refuse</strong> une sous-requête qui
lit la table même que l&#39;on modifie (erreur 1093) : pour
<code>UPDATE produit … WHERE prix &gt; (SELECT AVG(prix) FROM produit)</code>, il faut
passer par une table dérivée. SQLite accepte les deux.</p>
</aside>
<h2 id="delete-supprimer-des-lignes">DELETE : supprimer des lignes</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">DELETE</span> <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">17</span>;
<span class="hljs-keyword">DELETE</span> <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> statut <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;annulée&#x27;</span> <span class="hljs-keyword">AND</span> date_commande <span class="hljs-operator">&lt;</span> <span class="hljs-string">&#x27;2026-01-01&#x27;</span>;</code></pre>
<p>Mêmes règles : <strong>sans <code>WHERE</code>, toute la table est vidée</strong>.</p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p><code>TRUNCATE TABLE t;</code> vide une table plus vite qu&#39;un <code>DELETE</code> sans <code>WHERE</code>,
et remet le compteur <code>AUTO_INCREMENT</code> à 1 ; mais il ne peut pas être annulé
par un <code>ROLLBACK</code> (leçon 14). SQLite n&#39;a pas <code>TRUNCATE</code> : on écrit
<code>DELETE FROM t;</code>.</p>
</aside>
<h2 id="l-39-integrite-referentielle-en-action">L&#39;intégrité référentielle en action</h2>
<p>Les clés étrangères protègent la cohérence des données :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">INSERT INTO</span> commande (date_commande, id_client) <span class="hljs-keyword">VALUES</span> (<span class="hljs-string">&#x27;2026-03-12&#x27;</span>, <span class="hljs-number">999</span>);
<span class="hljs-comment">-- ❌ refusé : le client 999 n&#x27;existe pas</span>

<span class="hljs-keyword">DELETE</span> <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">5</span>;
<span class="hljs-comment">-- ❌ refusé : des lignes de ligne_commande font référence à la commande 5</span></code></pre>
<p>Pour supprimer une commande, il faut d&#39;abord supprimer ses lignes de
commande (les « enfants »), puis la commande (le « parent ») :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">DELETE</span> <span class="hljs-keyword">FROM</span> ligne_commande <span class="hljs-keyword">WHERE</span> id_commande <span class="hljs-operator">=</span> <span class="hljs-number">5</span>;
<span class="hljs-keyword">DELETE</span> <span class="hljs-keyword">FROM</span> commande       <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">5</span>;</code></pre>
<p>… à moins que la clé étrangère n&#39;ait été déclarée avec <code>ON DELETE CASCADE</code>
(leçon 11), qui supprime les enfants automatiquement.</p>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Insertion : d&#39;abord les <strong>parents</strong> (le client), puis les <strong>enfants</strong> (la
commande). Suppression : d&#39;abord les <strong>enfants</strong>, puis les <strong>parents</strong>.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>On vous demandera des <code>INSERT</code>, <code>UPDATE</code> et <code>DELETE</code> précis, souvent avec une
sous-requête (« augmenter de 3 % le salaire des employés du service
Logistique »). Vérifiez trois choses : la <strong>liste des colonnes</strong> de
l&#39;<code>INSERT</code>, la présence du <strong><code>WHERE</code></strong>, et l&#39;<strong>ordre</strong> des suppressions
imposé par les clés étrangères.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>INSERT INTO t (cols) VALUES (…), (…);</code> ou <code>INSERT INTO t (cols) SELECT …;</code></li>
<li><code>UPDATE t SET col = valeur, … WHERE …;</code></li>
<li><code>DELETE FROM t WHERE …;</code> — <strong>jamais sans <code>WHERE</code></strong> par inadvertance.</li>
<li>Une sous-requête retrouve un <code>id</code> ou filtre les lignes à modifier.</li>
<li>Clés étrangères : insérer les parents d&#39;abord, supprimer les enfants d&#39;abord.</li>
</ul>
</aside>
`,exercise:{number:12,title:`La mise à jour du catalogue`,type:`exercise`,hints:[`<p>Q2 : <code>INSERT INTO produit (nom, prix, stock, id_categorie) VALUES (&#39;Imprimante laser&#39;, 189, 10, (SELECT id FROM categorie WHERE libelle = &#39;Imprimantes&#39;));</code></p>
`,`<p>Q4 : <code>UPDATE produit SET prix = ROUND(prix * 1.05, 2) WHERE id_categorie = (SELECT …)</code>. Q6 : un seul <code>UPDATE</code> avec deux colonnes dans le <code>SET</code>, et un
<code>WHERE</code> sur le nom <strong>et</strong> le prénom.</p>
`,`<p>Q7 : la base refuse de supprimer une commande qui a des lignes. Supprimez
d&#39;abord les lignes des commandes annulées (<code>WHERE id_commande IN (SELECT id FROM commande WHERE statut = &#39;annulée&#39;)</code>), puis les commandes. Q8 :
<code>INSERT INTO client_inactif (…) SELECT … WHERE NOT EXISTS (…)</code>.</p>
`],storyHtml:`<p>Grande journée chez TechNova : nouveau rayon, nouveaux clients, hausse des
prix du réseau, nettoyage des commandes annulées… La base doit refléter
tout ça <strong>avant ce soir</strong>. Chaque instruction modifie la base : exécutez-les
<strong>dans l&#39;ordre</strong> des questions.</p>
`,instructionsHtml:`<ol>
<li><strong>Q1</strong> — ajoutez la catégorie <strong>« Imprimantes »</strong> ;</li>
<li><strong>Q2</strong> — ajoutez le produit <strong>« Imprimante laser »</strong>, à <strong>189 €</strong>, stock
<strong>10</strong>, dans la catégorie Imprimantes (retrouvez son <code>id</code> par une
sous-requête) ;</li>
<li><strong>Q3</strong> — ajoutez, <strong>en une seule instruction</strong>, deux clients inscrits le
<strong>2026-03-12</strong> : Tom <strong>Fabre</strong> (<a href="mailto:tom.fabre@mail.fr">tom.fabre@mail.fr</a>, Rennes, 35000) et Ana
<strong>Lemoine</strong> (sans e-mail, Brest, 29200) ;</li>
<li><strong>Q4</strong> — augmentez de <strong>5 %</strong> le prix des produits de la catégorie
<strong>« Réseau »</strong>, arrondi à 2 décimales ;</li>
<li><strong>Q5</strong> — passez au statut <strong>« livrée »</strong> toutes les commandes
<strong>« expédiée »</strong> ;</li>
<li><strong>Q6</strong> — le client <strong>Jules Simon</strong> habite désormais à <strong>Toulouse</strong>
(code postal <strong>31000</strong>) : mettez à jour sa fiche ;</li>
<li><strong>Q7</strong> — supprimez les commandes <strong>annulées</strong> (et ce qui doit l&#39;être pour
que la base l&#39;accepte) ;</li>
<li><strong>Q8</strong> — copiez dans la table <code>client_inactif (id_client, nom, prenom)</code>,
déjà créée, tous les clients qui n&#39;ont <strong>aucune</strong> commande (à ce stade).</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Q2 : la sous-requête évite de deviner l&#39;<code>id</code> (7) de la nouvelle catégorie.</li>
<li>Q7 : l&#39;ordre enfants → parents est imposé par la clé étrangère de
<code>ligne_commande</code>.</li>
<li>Q8 : Hugo Petit, dont la seule commande était annulée, fait maintenant
partie des inactifs, tout comme les deux nouveaux clients.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   client_inactif (id_client, nom, prenom)     ← table vide, pour Q8

-- Q1. Nouvelle catégorie « Imprimantes »


-- Q2. Nouveau produit « Imprimante laser » (189 €, stock 10)


-- Q3. Deux nouveaux clients en une instruction


-- Q4. Hausse de 5 % des produits « Réseau »


-- Q5. Commandes expédiées → livrées


-- Q6. Nouvelle adresse de Jules Simon


-- Q7. Suppression des commandes annulées


-- Q8. Archivage des clients sans commande

`,solution:`-- Q1. Nouvelle catégorie « Imprimantes »
INSERT INTO categorie (libelle) VALUES ('Imprimantes');

-- Q2. Nouveau produit « Imprimante laser » (189 €, stock 10)
INSERT INTO produit (nom, prix, stock, id_categorie)
VALUES ('Imprimante laser', 189.00, 10,
        (SELECT id FROM categorie WHERE libelle = 'Imprimantes'));

-- Q3. Deux nouveaux clients en une instruction
INSERT INTO client (nom, prenom, email, ville, code_postal, date_inscription) VALUES
  ('Fabre',   'Tom', 'tom.fabre@mail.fr', 'Rennes', '35000', '2026-03-12'),
  ('Lemoine', 'Ana', NULL,                'Brest',  '29200', '2026-03-12');

-- Q4. Hausse de 5 % des produits « Réseau »
UPDATE produit
SET    prix = ROUND(prix * 1.05, 2)
WHERE  id_categorie = (SELECT id FROM categorie WHERE libelle = 'Réseau');

-- Q5. Commandes expédiées → livrées
UPDATE commande SET statut = 'livrée' WHERE statut = 'expédiée';

-- Q6. Nouvelle adresse de Jules Simon
UPDATE client
SET    ville = 'Toulouse', code_postal = '31000'
WHERE  nom = 'Simon' AND prenom = 'Jules';

-- Q7. Suppression des commandes annulées
DELETE FROM ligne_commande
WHERE  id_commande IN (SELECT id FROM commande WHERE statut = 'annulée');
DELETE FROM commande WHERE statut = 'annulée';

-- Q8. Archivage des clients sans commande
INSERT INTO client_inactif (id_client, nom, prenom)
SELECT cl.id, cl.nom, cl.prenom
FROM   client cl
WHERE  NOT EXISTS (SELECT * FROM commande c WHERE c.id_client = cl.id);
`,tests:`-- Chaque vérification ne regarde que les lignes concernées par SA question,
-- pour qu'une erreur dans une question n'en fasse pas échouer une autre.

-- @test Q1 : la catégorie Imprimantes existe
SELECT libelle FROM categorie;

-- @test Q2 : l'imprimante laser est dans la bonne catégorie
SELECT p.nom, p.prix, p.stock, c.libelle
FROM   produit p LEFT JOIN categorie c ON c.id = p.id_categorie
WHERE  p.nom = 'Imprimante laser';

-- @test Q3 : les deux nouveaux clients sont enregistrés
SELECT nom, prenom, email, ville, code_postal FROM client WHERE date_inscription = '2026-03-12';

-- @test Q4 : hausse de 5 % des produits Réseau uniquement
SELECT id, prix FROM produit WHERE id <= 17;

-- @test Q5 : plus aucune commande « expédiée »
SELECT id, statut FROM commande WHERE statut <> 'annulée';

-- @test Q6 : la nouvelle adresse de Jules Simon
SELECT nom, ville, code_postal FROM client WHERE nom = 'Simon';

-- @test Q7 : plus de commande annulée
SELECT COUNT(*) FROM commande WHERE statut = 'annulée';

-- @test Q7 : les lignes des commandes annulées ont disparu
SELECT id_commande, id_produit FROM ligne_commande;

-- @test Q8 : les clients archivés
SELECT id_client, nom, prenom FROM client_inactif;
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
`},{name:`setup.sql`,content:`-- Table d'archivage, utilisée dans la question 8.
CREATE TABLE client_inactif (
  id_client INT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL
);
`}],page:null},data:null}};export{e as default};