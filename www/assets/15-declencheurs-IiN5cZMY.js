var e={summary:{number:15,title:`Les déclencheurs (triggers)`,chapter:`Programmer la base`,description:`Exécuter automatiquement du SQL à chaque INSERT, UPDATE ou DELETE : BEFORE / AFTER, NEW et OLD, contrôles, historisation, mise à jour de données calculées.`,concepts:[`sql.trigger`,`sql.new-old`,`sql.signal`],items:[],requires:[`14-transactions`],estimatedMinutes:50,track:`programmation/sql`,slug:`15-declencheurs`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Le stock qui se gère tout seul`,exerciseType:`exercise`},html:`<h2 id="qu-39-est-ce-qu-39-un-declencheur">Qu&#39;est-ce qu&#39;un déclencheur ?</h2>
<p>Un <strong>déclencheur</strong> (<em>trigger</em>) est un bloc d&#39;instructions SQL attaché à une
table, que le SGBD exécute <strong>automatiquement</strong> quand un événement se
produit : une insertion, une modification ou une suppression.</p>
<p>On s&#39;en sert pour garantir des <strong>règles de gestion</strong> quelle que soit
l&#39;application qui modifie la base (site web, logiciel interne, script…) :</p>
<ul>
<li><strong>contrôler</strong> une donnée trop complexe pour un <code>CHECK</code> (« on ne peut pas
commander plus que le stock disponible ») ;</li>
<li><strong>mettre à jour</strong> une donnée calculée (diminuer le stock à chaque vente) ;</li>
<li><strong>historiser</strong> (garder la trace de chaque changement de prix) ;</li>
<li><strong>auditer</strong> (qui a supprimé quoi, et quand).</li>
</ul>
<h2 id="la-syntaxe-mysql">La syntaxe (MySQL)</h2>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">TRIGGER</span> trg_maj_stock
AFTER <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> ligne_commande          <span class="hljs-comment">-- moment et événement</span>
<span class="hljs-keyword">FOR</span> <span class="hljs-keyword">EACH</span> <span class="hljs-type">ROW</span>                            <span class="hljs-comment">-- exécuté pour chaque ligne insérée</span>
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">UPDATE</span> produit
  <span class="hljs-keyword">SET</span>    stock <span class="hljs-operator">=</span> stock <span class="hljs-operator">-</span> NEW.quantite
  <span class="hljs-keyword">WHERE</span>  id <span class="hljs-operator">=</span> NEW.id_produit;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;</code></pre>
<ul>
<li><strong>Moment</strong> : <code>BEFORE</code> (avant la modification : on peut encore la refuser ou
corriger les valeurs) ou <code>AFTER</code> (après : la modification est faite).</li>
<li><strong>Événement</strong> : <code>INSERT</code>, <code>UPDATE</code> ou <code>DELETE</code>.</li>
<li><code>FOR EACH ROW</code> : le corps s&#39;exécute une fois <strong>par ligne</strong> concernée.</li>
<li>Le corps est entre <code>BEGIN</code> et <code>END</code>, chaque instruction terminée par <code>;</code>.</li>
</ul>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Pourquoi <code>DELIMITER</code> ? Le client MySQL envoie une instruction au serveur à
chaque <code>;</code>. Or le corps du déclencheur contient des <code>;</code>. On change donc
temporairement le délimiteur (<code>//</code> ou <code>$$</code>) pour que tout le <code>CREATE TRIGGER</code>
parte d&#39;un bloc, puis on remet <code>;</code>. (phpMyAdmin a un champ « Délimiteur »
pour la même raison.)</p>
</aside>
<h2 id="new-et-old">NEW et OLD</h2>
<p>Dans le corps, deux pseudo-lignes donnent accès aux données :</p>
<table>
<thead>
<tr>
<th>Événement</th>
<th><code>NEW</code> (nouvelle ligne)</th>
<th><code>OLD</code> (ancienne ligne)</th>
</tr>
</thead>
<tbody><tr>
<td><code>INSERT</code></td>
<td>✅ la ligne insérée</td>
<td>❌</td>
</tr>
<tr>
<td><code>UPDATE</code></td>
<td>✅ la ligne après</td>
<td>✅ la ligne avant</td>
</tr>
<tr>
<td><code>DELETE</code></td>
<td>❌</td>
<td>✅ la ligne supprimée</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Historiser chaque changement de prix</span>
DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">TRIGGER</span> trg_historique_prix
AFTER <span class="hljs-keyword">UPDATE</span> <span class="hljs-keyword">ON</span> produit
<span class="hljs-keyword">FOR</span> <span class="hljs-keyword">EACH</span> <span class="hljs-type">ROW</span>
<span class="hljs-keyword">BEGIN</span>
  IF OLD.prix <span class="hljs-operator">&lt;&gt;</span> NEW.prix <span class="hljs-keyword">THEN</span>
    <span class="hljs-keyword">INSERT INTO</span> historique_prix (id_produit, ancien_prix, nouveau_prix, date_modif)
    <span class="hljs-keyword">VALUES</span> (OLD.id, OLD.prix, NEW.prix, NOW());
  <span class="hljs-keyword">END</span> IF;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;</code></pre>
<p>Dans un trigger <code>BEFORE INSERT</code> ou <code>BEFORE UPDATE</code>, MySQL permet aussi de
<strong>corriger</strong> la valeur qui va être écrite : <code>SET NEW.email = LOWER(NEW.email);</code>.</p>
<h2 id="refuser-une-operation-signal">Refuser une opération : SIGNAL</h2>
<p>Pour bloquer une modification, on <strong>lève une erreur</strong> : l&#39;instruction qui a
déclenché le trigger est annulée, et l&#39;application reçoit le message.</p>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">TRIGGER</span> trg_controle_stock
BEFORE <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> ligne_commande
<span class="hljs-keyword">FOR</span> <span class="hljs-keyword">EACH</span> <span class="hljs-type">ROW</span>
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">DECLARE</span> stock_dispo <span class="hljs-type">INT</span>;
  <span class="hljs-keyword">SELECT</span> stock <span class="hljs-keyword">INTO</span> stock_dispo <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> NEW.id_produit;
  IF NEW.quantite <span class="hljs-operator">&gt;</span> stock_dispo <span class="hljs-keyword">THEN</span>
    SIGNAL <span class="hljs-keyword">SQLSTATE</span> <span class="hljs-string">&#x27;45000&#x27;</span> <span class="hljs-keyword">SET</span> MESSAGE_TEXT <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Stock insuffisant&#x27;</span>;
  <span class="hljs-keyword">END</span> IF;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;</code></pre>
<p><code>SQLSTATE &#39;45000&#39;</code> est le code réservé aux erreurs « définies par
l&#39;utilisateur ». <code>DECLARE</code> crée une variable locale, <code>SELECT … INTO</code> y range
une valeur (leçon 16).</p>
<h2 id="sur-ce-site-les-triggers-sqlite">Sur ce site : les triggers SQLite</h2>
<p>SQLite connaît les déclencheurs, avec quelques différences : pas de
<code>IF … THEN</code>, pas de variables, pas de <code>SIGNAL</code>. On utilise à la place :</p>
<ul>
<li>une clause <strong><code>WHEN condition</code></strong> avant <code>BEGIN</code> : le corps ne s&#39;exécute que si
la condition est vraie ;</li>
<li><strong><code>SELECT RAISE(ABORT, &#39;message&#39;);</code></strong> pour refuser l&#39;opération.</li>
</ul>
<table>
<thead>
<tr>
<th>MySQL</th>
<th>SQLite (ce site)</th>
</tr>
</thead>
<tbody><tr>
<td><code>IF condition THEN … END IF;</code> dans le corps</td>
<td><code>WHEN condition</code> avant <code>BEGIN</code></td>
</tr>
<tr>
<td><code>SIGNAL SQLSTATE &#39;45000&#39; SET MESSAGE_TEXT = &#39;msg&#39;;</code></td>
<td><code>SELECT RAISE(ABORT, &#39;msg&#39;);</code></td>
</tr>
<tr>
<td><code>DECLARE v INT; SELECT … INTO v …</code></td>
<td>une sous-requête dans la condition</td>
</tr>
<tr>
<td><code>NOW()</code>, <code>CURDATE()</code></td>
<td>idem (ajoutées par ce site), ou <code>DATE(&#39;now&#39;)</code></td>
</tr>
</tbody></table>
<p>Le contrôle de stock s&#39;écrit donc ainsi sur ce site :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">TRIGGER</span> trg_controle_stock
BEFORE <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> ligne_commande
<span class="hljs-keyword">FOR</span> <span class="hljs-keyword">EACH</span> <span class="hljs-type">ROW</span>
<span class="hljs-keyword">WHEN</span> NEW.quantite <span class="hljs-operator">&gt;</span> (<span class="hljs-keyword">SELECT</span> stock <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> NEW.id_produit)
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">SELECT</span> RAISE(ABORT, <span class="hljs-string">&#x27;Stock insuffisant&#x27;</span>);
<span class="hljs-keyword">END</span>;</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Ce site accepte aussi l&#39;écriture MySQL avec <code>DELIMITER // … END //</code> : les
lignes <code>DELIMITER</code> sont retirées automatiquement. Seul le <strong>corps</strong> doit
respecter la syntaxe SQLite (<code>WHEN</code>, <code>RAISE</code>). Une table ne peut avoir
qu&#39;un seul trigger par moment et par événement dans les vieilles versions
de MySQL (avant 5.7) ; aujourd&#39;hui, MySQL comme SQLite en acceptent
plusieurs.</p>
</aside>
<h2 id="gerer-ses-declencheurs">Gérer ses déclencheurs</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SHOW</span> TRIGGERS;                         <span class="hljs-comment">-- MySQL : liste des déclencheurs</span>
<span class="hljs-keyword">DROP</span> <span class="hljs-keyword">TRIGGER</span> trg_maj_stock;            <span class="hljs-comment">-- supprimer (pour le recréer modifié)</span>
<span class="hljs-keyword">DROP</span> <span class="hljs-keyword">TRIGGER</span> IF <span class="hljs-keyword">EXISTS</span> trg_maj_stock;</code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Les déclencheurs sont <strong>invisibles</strong> depuis l&#39;application : un <code>INSERT</code>
qui modifie trois autres tables peut surprendre un développeur qui ne les
connaît pas. Documentez-les, gardez-les courts, et évitez les cascades de
triggers qui en déclenchent d&#39;autres.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Le déclencheur est un grand classique de l&#39;épreuve écrite : on vous donne
une règle de gestion (« un adhérent ne peut pas avoir plus de 3 emprunts
en cours », « conserver l&#39;historique des salaires ») et vous écrivez le
trigger MySQL. Choisissez bien : <strong>BEFORE</strong> pour <strong>contrôler</strong> (et refuser),
<strong>AFTER</strong> pour <strong>répercuter</strong> (mettre à jour, historiser). Indiquez toujours
<code>FOR EACH ROW</code>, et utilisez <code>NEW</code> / <code>OLD</code> à bon escient.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>CREATE TRIGGER nom {BEFORE|AFTER} {INSERT|UPDATE|DELETE} ON table FOR EACH ROW BEGIN … END</code></li>
<li><code>NEW</code> : la ligne après (INSERT, UPDATE) ; <code>OLD</code> : la ligne avant
(UPDATE, DELETE).</li>
<li>Refuser : MySQL <code>SIGNAL SQLSTATE &#39;45000&#39; SET MESSAGE_TEXT = &#39;…&#39;</code> ;
SQLite <code>SELECT RAISE(ABORT, &#39;…&#39;)</code>.</li>
<li>BEFORE pour contrôler, AFTER pour répercuter.</li>
</ul>
</aside>
`,exercise:{number:15,title:`Le stock qui se gère tout seul`,type:`exercise`,hints:[`<p>Q1 : <code>CREATE TRIGGER trg_maj_stock AFTER INSERT ON ligne_commande FOR EACH ROW BEGIN UPDATE produit SET stock = stock - NEW.quantite WHERE id = NEW.id_produit; END;</code></p>
`,`<p>Q2 : <code>BEFORE INSERT … FOR EACH ROW WHEN NEW.quantite &gt; (SELECT stock FROM produit WHERE id = NEW.id_produit) BEGIN SELECT RAISE(ABORT, &#39;Stock insuffisant&#39;); END;</code></p>
`,`<p>Q3 : <code>AFTER UPDATE ON produit FOR EACH ROW WHEN OLD.prix &lt;&gt; NEW.prix BEGIN INSERT INTO historique_prix (…) VALUES (OLD.id, OLD.prix, NEW.prix, CURDATE()); END;</code>. Q4 : <code>AFTER DELETE</code>, avec <code>OLD</code>.</p>
`],storyHtml:`<p>Chez TechNova, le stock est mis à jour… à la main, quand quelqu&#39;un y pense.
Résultat : des produits vendus alors qu&#39;ils étaient en rupture. Claire veut
que <strong>la base elle-même</strong> garantisse les règles, quelle que soit
l&#39;application qui l&#39;utilise.</p>
`,instructionsHtml:`<p>Écrivez les déclencheurs avec la syntaxe SQLite (<code>WHEN</code>, <code>RAISE</code>) présentée
dans le cours.</p>
<ol>
<li><strong>Q1</strong> — <code>trg_maj_stock</code> : après l&#39;insertion d&#39;une ligne de commande,
<strong>diminuez</strong> le stock du produit de la quantité commandée ;</li>
<li><strong>Q2</strong> — <code>trg_controle_stock</code> : <strong>avant</strong> l&#39;insertion d&#39;une ligne de
commande, <strong>refusez-la</strong> avec le message <code>&#39;Stock insuffisant&#39;</code> si la
quantité dépasse le stock du produit ;</li>
<li><strong>Q3</strong> — <code>trg_historique_prix</code> : après une modification d&#39;un produit, si
son <strong>prix a changé</strong>, ajoutez une ligne dans <code>historique_prix (id_produit, ancien_prix, nouveau_prix, date_modif)</code> (date du jour :
<code>CURDATE()</code>) ;</li>
<li><strong>Q4</strong> — <code>trg_retour_stock</code> : après la suppression d&#39;une ligne de commande,
<strong>remettez</strong> la quantité en stock.</li>
</ol>
<p>La vérification insère, modifie et supprime des lignes pour tester chaque
déclencheur.</p>
`,solutionNotesHtml:`<ul>
<li>Q2 est un <code>BEFORE</code> : la ligne est refusée <strong>avant</strong> d&#39;être écrite, et le
trigger <code>AFTER</code> de Q1 ne se déclenche donc pas.</li>
<li>Q3 : la clause <code>WHEN</code> évite d&#39;historiser une modification du stock seul.</li>
<li>En MySQL, Q2 s&#39;écrirait avec <code>DECLARE</code>, <code>IF … THEN</code> et
<code>SIGNAL SQLSTATE &#39;45000&#39; SET MESSAGE_TEXT = &#39;Stock insuffisant&#39;;</code>.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   produit (id, nom, prix, stock, #id_categorie)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   historique_prix (id, #id_produit, ancien_prix, nouveau_prix, date_modif)

-- Q1. trg_maj_stock : diminuer le stock après chaque ligne de commande


-- Q2. trg_controle_stock : refuser une ligne si le stock est insuffisant


-- Q3. trg_historique_prix : historiser chaque changement de prix


-- Q4. trg_retour_stock : remettre en stock après suppression d'une ligne


-- Essais (facultatif) : écrivez des INSERT / UPDATE ici et cliquez sur « Exécuter ».
`,solution:`-- Q1. trg_maj_stock : diminuer le stock après chaque ligne de commande
CREATE TRIGGER trg_maj_stock
AFTER INSERT ON ligne_commande
FOR EACH ROW
BEGIN
  UPDATE produit SET stock = stock - NEW.quantite WHERE id = NEW.id_produit;
END;

-- Q2. trg_controle_stock : refuser une ligne si le stock est insuffisant
CREATE TRIGGER trg_controle_stock
BEFORE INSERT ON ligne_commande
FOR EACH ROW
WHEN NEW.quantite > (SELECT stock FROM produit WHERE id = NEW.id_produit)
BEGIN
  SELECT RAISE(ABORT, 'Stock insuffisant');
END;

-- Q3. trg_historique_prix : historiser chaque changement de prix
CREATE TRIGGER trg_historique_prix
AFTER UPDATE ON produit
FOR EACH ROW
WHEN OLD.prix <> NEW.prix
BEGIN
  INSERT INTO historique_prix (id_produit, ancien_prix, nouveau_prix, date_modif)
  VALUES (OLD.id, OLD.prix, NEW.prix, CURDATE());
END;

-- Q4. trg_retour_stock : remettre en stock après suppression d'une ligne
CREATE TRIGGER trg_retour_stock
AFTER DELETE ON ligne_commande
FOR EACH ROW
BEGIN
  UPDATE produit SET stock = stock + OLD.quantite WHERE id = OLD.id_produit;
END;
`,tests:`-- @test Q1 : une vente de 3 souris fait passer leur stock de 120 à 117
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 7, 3, 24.90);
SELECT id, stock FROM produit WHERE id = 7;

-- @test Q1 : chaque ligne d'une commande met à jour son propre produit
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 6, 2, 79.90), (100, 12, 10, 12.90);
SELECT id, stock FROM produit WHERE id IN (6, 7, 12);

-- @test Q2 : commander un produit en rupture est refusé
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 5, 1, 329.00);

-- @test Q2 : commander plus que le stock est refusé
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 16, 5, 159.00);

-- @test Q2 : commander exactement le stock disponible est accepté
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 16, 4, 159.00);
SELECT id, stock FROM produit WHERE id = 16;

-- @test Q3 : un changement de prix est historisé
UPDATE produit SET prix = 849.00 WHERE id = 1;
SELECT id_produit, ancien_prix, nouveau_prix, date_modif = CURDATE() FROM historique_prix;

-- @test Q3 : une modification du stock seul n'est pas historisée
UPDATE produit SET stock = stock + 5 WHERE id = 2;
SELECT COUNT(*) FROM historique_prix;

-- @test Q3 : une hausse de prix sur plusieurs produits crée une ligne par produit
UPDATE produit SET prix = prix + 1 WHERE id_categorie = 5;
SELECT id_produit, ancien_prix, nouveau_prix FROM historique_prix;

-- @test Q4 : supprimer une ligne de commande remet la quantité en stock
DELETE FROM ligne_commande WHERE id_commande = 13 AND id_produit = 12;
SELECT id, stock FROM produit WHERE id = 12;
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
`},{name:`setup.sql`,content:`-- Historique des prix, alimenté par le déclencheur de la question 3.
CREATE TABLE historique_prix (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_produit INT NOT NULL,
  ancien_prix DECIMAL(8,2) NOT NULL,
  nouveau_prix DECIMAL(8,2) NOT NULL,
  date_modif DATE NOT NULL,
  FOREIGN KEY (id_produit) REFERENCES produit(id)
);
`}],page:null},data:null}};export{e as default};