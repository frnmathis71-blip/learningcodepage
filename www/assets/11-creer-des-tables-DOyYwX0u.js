var e={summary:{number:11,title:`Créer et modifier des tables (LDD)`,chapter:`Concevoir une base`,description:`CREATE TABLE, types de données MySQL, contraintes (PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, DEFAULT, CHECK), ON DELETE, ALTER TABLE et DROP TABLE.`,concepts:[`sql.create-table`,`sql.types`,`sql.contraintes`,`sql.foreign-key`,`sql.alter-table`,`sql.drop-table`],items:[],requires:[`10-modeliser-mcd-mld`],estimatedMinutes:55,track:`programmation/sql`,slug:`11-creer-des-tables`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Les fournisseurs de TechNova`,exerciseType:`exercise`},html:`<h2 id="du-schema-relationnel-au-script-sql">Du schéma relationnel au script SQL</h2>
<p>Le <strong>langage de définition des données</strong> (LDD) crée la structure de la base.
Chaque ligne du schéma relationnel devient une instruction <code>CREATE TABLE</code> :</p>
<div class="mld"><p>categorie (<u>id</u>, libelle)<br>
produit (<u>id</u>, nom, prix, stock, #id_categorie)</p>
</div><pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE TABLE</span> categorie (
  id      <span class="hljs-type">INT</span> AUTO_INCREMENT <span class="hljs-keyword">PRIMARY KEY</span>,
  libelle <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">50</span>) <span class="hljs-keyword">NOT NULL</span> <span class="hljs-keyword">UNIQUE</span>
);

<span class="hljs-keyword">CREATE TABLE</span> produit (
  id           <span class="hljs-type">INT</span> AUTO_INCREMENT <span class="hljs-keyword">PRIMARY KEY</span>,
  nom          <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">80</span>)  <span class="hljs-keyword">NOT NULL</span>,
  prix         <span class="hljs-type">DECIMAL</span>(<span class="hljs-number">8</span>,<span class="hljs-number">2</span>) <span class="hljs-keyword">NOT NULL</span> <span class="hljs-keyword">CHECK</span> (prix <span class="hljs-operator">&gt;=</span> <span class="hljs-number">0</span>),
  stock        <span class="hljs-type">INT</span>          <span class="hljs-keyword">NOT NULL</span> <span class="hljs-keyword">DEFAULT</span> <span class="hljs-number">0</span>,
  id_categorie <span class="hljs-type">INT</span>,
  <span class="hljs-keyword">FOREIGN KEY</span> (id_categorie) <span class="hljs-keyword">REFERENCES</span> categorie(id)
);</code></pre>
<p>Chaque colonne a un <strong>nom</strong>, un <strong>type</strong> et des <strong>contraintes</strong> facultatives ;
les définitions sont séparées par des virgules (pas après la dernière !).</p>
<h2 id="les-types-de-donnees-mysql">Les types de données (MySQL)</h2>
<table>
<thead>
<tr>
<th>Type</th>
<th>Contient</th>
<th>Exemple</th>
</tr>
</thead>
<tbody><tr>
<td><code>INT</code></td>
<td>entier</td>
<td>quantité, identifiant</td>
</tr>
<tr>
<td><code>DECIMAL(p, s)</code></td>
<td>nombre décimal <strong>exact</strong> : p chiffres dont s après la virgule</td>
<td><code>DECIMAL(8,2)</code> : jusqu&#39;à 999 999,99 — pour les <strong>montants</strong></td>
</tr>
<tr>
<td><code>FLOAT</code>, <code>DOUBLE</code></td>
<td>décimal <strong>approché</strong></td>
<td>mesures scientifiques (jamais pour l&#39;argent)</td>
</tr>
<tr>
<td><code>VARCHAR(n)</code></td>
<td>texte de <strong>longueur variable</strong>, n caractères au plus</td>
<td>nom, e-mail</td>
</tr>
<tr>
<td><code>CHAR(n)</code></td>
<td>texte de longueur <strong>fixe</strong></td>
<td>code postal <code>CHAR(5)</code>, SIRET <code>CHAR(14)</code></td>
</tr>
<tr>
<td><code>TEXT</code></td>
<td>texte long</td>
<td>description, commentaire</td>
</tr>
<tr>
<td><code>DATE</code>, <code>DATETIME</code></td>
<td>date ; date et heure</td>
<td><code>&#39;2026-03-10&#39;</code>, <code>&#39;2026-03-10 14:30:00&#39;</code></td>
</tr>
<tr>
<td><code>BOOLEAN</code></td>
<td>vrai / faux (stocké comme 0 / 1)</td>
<td><code>actif</code></td>
</tr>
<tr>
<td><code>ENUM(&#39;a&#39;,&#39;b&#39;)</code></td>
<td>une valeur parmi une liste (propre à MySQL)</td>
<td><code>ENUM(&#39;en attente&#39;,&#39;livrée&#39;)</code></td>
</tr>
</tbody></table>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Un code postal ou un numéro de téléphone <strong>n&#39;est pas un nombre</strong> : on ne
calcule pas avec, et <code>06000</code> perdrait son zéro. Utilisez <code>CHAR</code> ou <code>VARCHAR</code>.</p>
</aside>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>SQLite est très souple avec les types : il accepte <code>VARCHAR(50)</code> mais ne
vérifie <strong>pas</strong> la longueur, et n&#39;a pas d&#39;<code>ENUM</code> (utilisez
<code>CHECK (statut IN (…))</code>, qui marche partout). MySQL, lui, refuse (en mode
strict) un texte trop long ou une date invalide.</p>
</aside>
<h2 id="les-contraintes">Les contraintes</h2>
<p>Une <strong>contrainte</strong> est une règle que le SGBD vérifie à <strong>chaque</strong> insertion ou
modification : une donnée qui ne la respecte pas est <strong>refusée</strong>. C&#39;est la
dernière ligne de défense, même si l&#39;application PHP a oublié un contrôle.</p>
<table>
<thead>
<tr>
<th>Contrainte</th>
<th>Garantit que…</th>
</tr>
</thead>
<tbody><tr>
<td><code>PRIMARY KEY</code></td>
<td>la valeur est unique et non NULL (identifiant)</td>
</tr>
<tr>
<td><code>NOT NULL</code></td>
<td>la colonne est toujours renseignée</td>
</tr>
<tr>
<td><code>UNIQUE</code></td>
<td>deux lignes n&#39;ont jamais la même valeur (NULL autorisé)</td>
</tr>
<tr>
<td><code>DEFAULT valeur</code></td>
<td>la valeur utilisée si on n&#39;en donne pas</td>
</tr>
<tr>
<td><code>CHECK (condition)</code></td>
<td>la condition est vraie</td>
</tr>
<tr>
<td><code>FOREIGN KEY … REFERENCES</code></td>
<td>la valeur existe dans l&#39;autre table</td>
</tr>
</tbody></table>
<h3 id="cle-primaire-et-auto-increment">Clé primaire et AUTO_INCREMENT</h3>
<p><code>AUTO_INCREMENT</code> laisse MySQL numéroter les lignes (1, 2, 3…) : on n&#39;indique
pas l&#39;<code>id</code> lors de l&#39;insertion. Une clé primaire <strong>composée</strong> s&#39;écrit en fin
de table :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE TABLE</span> ligne_commande (
  id_commande   <span class="hljs-type">INT</span> <span class="hljs-keyword">NOT NULL</span>,
  id_produit    <span class="hljs-type">INT</span> <span class="hljs-keyword">NOT NULL</span>,
  quantite      <span class="hljs-type">INT</span> <span class="hljs-keyword">NOT NULL</span> <span class="hljs-keyword">CHECK</span> (quantite <span class="hljs-operator">&gt;</span> <span class="hljs-number">0</span>),
  prix_unitaire <span class="hljs-type">DECIMAL</span>(<span class="hljs-number">8</span>,<span class="hljs-number">2</span>) <span class="hljs-keyword">NOT NULL</span>,
  <span class="hljs-keyword">PRIMARY KEY</span> (id_commande, id_produit),
  <span class="hljs-keyword">FOREIGN KEY</span> (id_commande) <span class="hljs-keyword">REFERENCES</span> commande(id),
  <span class="hljs-keyword">FOREIGN KEY</span> (id_produit)  <span class="hljs-keyword">REFERENCES</span> produit(id)
);</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Dans SQLite, l&#39;équivalent d&#39;<code>AUTO_INCREMENT</code> est
<code>id INTEGER PRIMARY KEY</code>. Ce site traduit automatiquement la forme MySQL
<code>id INT AUTO_INCREMENT PRIMARY KEY</code> (écrite sur une seule ligne) : écrivez
comme dans MySQL.</p>
</aside>
<h3 id="nommer-ses-contraintes">Nommer ses contraintes</h3>
<p>On peut donner un nom à une contrainte : les messages d&#39;erreur sont plus
clairs, et on peut la supprimer ensuite par son nom.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE TABLE</span> commande (
  id            <span class="hljs-type">INT</span> AUTO_INCREMENT <span class="hljs-keyword">PRIMARY KEY</span>,
  date_commande <span class="hljs-type">DATE</span> <span class="hljs-keyword">NOT NULL</span>,
  statut        <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">20</span>) <span class="hljs-keyword">NOT NULL</span> <span class="hljs-keyword">DEFAULT</span> <span class="hljs-string">&#x27;en attente&#x27;</span>,
  id_client     <span class="hljs-type">INT</span> <span class="hljs-keyword">NOT NULL</span>,
  <span class="hljs-keyword">CONSTRAINT</span> chk_statut  <span class="hljs-keyword">CHECK</span> (statut <span class="hljs-keyword">IN</span> (<span class="hljs-string">&#x27;en attente&#x27;</span>, <span class="hljs-string">&#x27;expédiée&#x27;</span>, <span class="hljs-string">&#x27;livrée&#x27;</span>, <span class="hljs-string">&#x27;annulée&#x27;</span>)),
  <span class="hljs-keyword">CONSTRAINT</span> fk_cde_cli  <span class="hljs-keyword">FOREIGN KEY</span> (id_client) <span class="hljs-keyword">REFERENCES</span> client(id)
);</code></pre>
<h3 id="cles-etrangeres-que-faire-a-la-suppression">Clés étrangères : que faire à la suppression ?</h3>
<p>Que se passe-t-il si l&#39;on supprime une catégorie à laquelle des produits font
référence ? On le précise avec <code>ON DELETE</code> (et <code>ON UPDATE</code>) :</p>
<table>
<thead>
<tr>
<th>Option</th>
<th>Effet quand la ligne référencée est supprimée</th>
</tr>
</thead>
<tbody><tr>
<td><code>RESTRICT</code> / <code>NO ACTION</code> (défaut)</td>
<td>la suppression est <strong>refusée</strong></td>
</tr>
<tr>
<td><code>CASCADE</code></td>
<td>les lignes qui y font référence sont <strong>supprimées aussi</strong></td>
</tr>
<tr>
<td><code>SET NULL</code></td>
<td>la clé étrangère est mise à <strong>NULL</strong></td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">FOREIGN KEY</span> (id_commande) <span class="hljs-keyword">REFERENCES</span> commande(id) <span class="hljs-keyword">ON</span> <span class="hljs-keyword">DELETE</span> CASCADE
<span class="hljs-comment">-- supprimer une commande supprime ses lignes de commande</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p><code>CASCADE</code> est pratique mais dangereux : supprimer un client pourrait effacer
tout son historique de commandes. Réservez-le aux données qui n&#39;ont <strong>aucun
sens seules</strong> (les lignes d&#39;une commande), et préférez le refus par défaut
ailleurs.</p>
</aside>
<h3 id="l-39-ordre-de-creation">L&#39;ordre de création</h3>
<p>Une table doit exister <strong>avant</strong> qu&#39;une clé étrangère y fasse référence : on
crée d&#39;abord <code>categorie</code>, puis <code>produit</code>. Pour supprimer, c&#39;est l&#39;inverse.</p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Dans MySQL, les clés étrangères ne sont vérifiées qu&#39;avec le moteur
<strong>InnoDB</strong> (le moteur par défaut) : <code>CREATE TABLE … ( … ) ENGINE=InnoDB;</code>.
Les <code>CHECK</code> ne sont réellement vérifiés que depuis MySQL 8.0.16. Dans SQLite,
il faut activer les clés étrangères (<code>PRAGMA foreign_keys = ON</code>) : ce site
le fait pour vous.</p>
</aside>
<h2 id="modifier-une-table-alter-table">Modifier une table : ALTER TABLE</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">ALTER TABLE</span> client <span class="hljs-keyword">ADD</span> telephone <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">15</span>);           <span class="hljs-comment">-- ajouter une colonne</span>
<span class="hljs-keyword">ALTER TABLE</span> client <span class="hljs-keyword">DROP</span> <span class="hljs-keyword">COLUMN</span> telephone;               <span class="hljs-comment">-- supprimer une colonne</span>
<span class="hljs-keyword">ALTER TABLE</span> client RENAME <span class="hljs-keyword">COLUMN</span> ville <span class="hljs-keyword">TO</span> commune;      <span class="hljs-comment">-- renommer une colonne</span>
<span class="hljs-keyword">ALTER TABLE</span> client RENAME <span class="hljs-keyword">TO</span> acheteur;                  <span class="hljs-comment">-- renommer la table</span>

<span class="hljs-comment">-- MySQL uniquement :</span>
<span class="hljs-keyword">ALTER TABLE</span> client MODIFY email <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">150</span>) <span class="hljs-keyword">NOT NULL</span>;  <span class="hljs-comment">-- changer le type</span>
<span class="hljs-keyword">ALTER TABLE</span> produit <span class="hljs-keyword">ADD CONSTRAINT</span> fk_prod_cat
  <span class="hljs-keyword">FOREIGN KEY</span> (id_categorie) <span class="hljs-keyword">REFERENCES</span> categorie(id);  <span class="hljs-comment">-- ajouter une contrainte</span>
<span class="hljs-keyword">ALTER TABLE</span> produit <span class="hljs-keyword">DROP</span> <span class="hljs-keyword">FOREIGN KEY</span> fk_prod_cat;       <span class="hljs-comment">-- la supprimer</span></code></pre>
<p>Une colonne ajoutée à une table qui contient déjà des lignes prend la valeur
<code>NULL</code>… ou sa valeur par défaut :
<code>ALTER TABLE produit ADD actif BOOLEAN NOT NULL DEFAULT TRUE;</code></p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>SQLite ne permet ni <code>MODIFY</code> ni <code>ADD CONSTRAINT</code> : il faut recréer la
table. Sur ce site, déclarez donc vos contraintes dès le <code>CREATE TABLE</code>.</p>
</aside>
<h2 id="supprimer-une-table-drop-table">Supprimer une table : DROP TABLE</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">DROP</span> <span class="hljs-keyword">TABLE</span> ancien_catalogue;            <span class="hljs-comment">-- supprime la table ET ses données</span>
<span class="hljs-keyword">DROP</span> <span class="hljs-keyword">TABLE</span> IF <span class="hljs-keyword">EXISTS</span> ancien_catalogue;  <span class="hljs-comment">-- sans erreur si elle n&#x27;existe pas</span></code></pre>
<p>De même, <code>CREATE TABLE IF NOT EXISTS</code> ne crée la table que si elle n&#39;existe
pas encore (pratique dans un script d&#39;installation).</p>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>On vous demandera d&#39;écrire le <code>CREATE TABLE</code> d&#39;une table du schéma, avec
<strong>toutes</strong> ses contraintes : clé primaire, clés étrangères, colonnes
obligatoires, et les règles de gestion traduites en <code>CHECK</code> ou <code>UNIQUE</code>
(« la quantité est strictement positive », « deux fournisseurs ne peuvent
pas avoir le même SIRET »). Relisez chaque règle de l&#39;énoncé et demandez-vous
quelle contrainte la garantit.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>CREATE TABLE t (col TYPE contraintes, …, PRIMARY KEY (…), FOREIGN KEY (…) REFERENCES autre(id));</code></li>
<li>Types : <code>INT</code>, <code>DECIMAL(p,s)</code> pour l&#39;argent, <code>VARCHAR(n)</code>, <code>CHAR(n)</code>,
<code>DATE</code>, <code>BOOLEAN</code>.</li>
<li>Contraintes : <code>NOT NULL</code>, <code>UNIQUE</code>, <code>DEFAULT</code>, <code>CHECK</code>, clés ;
<code>ON DELETE CASCADE / SET NULL</code>.</li>
<li><code>ALTER TABLE … ADD / DROP COLUMN / RENAME</code> ; <code>DROP TABLE [IF EXISTS]</code>.</li>
</ul>
</aside>
`,exercise:{number:11,title:`Les fournisseurs de TechNova`,type:`exercise`,hints:[`<p><code>CREATE TABLE fournisseur (id INT AUTO_INCREMENT PRIMARY KEY, raison_sociale VARCHAR(100) NOT NULL, siret CHAR(14) NOT NULL UNIQUE, ville VARCHAR(50), email VARCHAR(100));</code></p>
`,`<p>Pour <code>approvisionnement</code> : la clé primaire composée s&#39;écrit à la fin,
<code>PRIMARY KEY (id_fournisseur, id_produit, date_livraison)</code>, suivie de deux
<code>FOREIGN KEY (…) REFERENCES …(id)</code> ; <code>CHECK (quantite &gt; 0)</code>.</p>
`,`<p>Q3 et Q4 : <code>ALTER TABLE client ADD telephone VARCHAR(15);</code> et
<code>ALTER TABLE produit ADD actif BOOLEAN NOT NULL DEFAULT TRUE;</code>.
Q5 : <code>DROP TABLE ancien_catalogue;</code></p>
`],storyHtml:`<p>TechNova veut suivre ses <strong>fournisseurs</strong> et ses <strong>approvisionnements</strong>
(chaque livraison d&#39;un produit par un fournisseur). Claire, la responsable
informatique, vous confie la création des tables : « Mets <strong>toutes</strong> les
contraintes : je ne veux pas de données incohérentes dans la base. »</p>
`,instructionsHtml:`<p>Schéma à créer :</p>
<ul>
<li>fournisseur (<u>id</u>, raison_sociale, siret, ville, email)</li>
<li>approvisionnement (<u>#id_fournisseur, #id_produit, date_livraison</u>,
quantite, prix_achat)</li>
</ul>
<p>Règles de gestion :</p>
<ul>
<li>l&#39;<code>id</code> du fournisseur est <strong>numéroté automatiquement</strong> ;</li>
<li>la <code>raison_sociale</code> et le <code>siret</code> (14 caractères) sont <strong>obligatoires</strong> ;
deux fournisseurs ne peuvent pas avoir <strong>le même SIRET</strong> ;</li>
<li>un approvisionnement concerne un fournisseur et un produit <strong>existants</strong> ;</li>
<li>la <code>quantite</code> est <strong>strictement positive</strong>, le <code>prix_achat</code> (montant en
euros) est obligatoire et <strong>positif ou nul</strong>, la <code>date_livraison</code> est une
date.</li>
</ul>
<p>Travail demandé :</p>
<ol>
<li><strong>Q1</strong> — créez la table <code>fournisseur</code> ;</li>
<li><strong>Q2</strong> — créez la table <code>approvisionnement</code> ;</li>
<li><strong>Q3</strong> — ajoutez à la table <code>client</code> une colonne <code>telephone</code> (texte de 15
caractères au plus, facultative) ;</li>
<li><strong>Q4</strong> — ajoutez à la table <code>produit</code> une colonne <code>actif</code>, booléen
obligatoire valant <strong>vrai</strong> par défaut ;</li>
<li><strong>Q5</strong> — supprimez la table obsolète <code>ancien_catalogue</code>.</li>
</ol>
<p>La vérification insère des données de test (valides et invalides) pour
contrôler chacune de vos contraintes.</p>
`,solutionNotesHtml:`<ul>
<li><code>prix_achat</code> est un montant : <code>DECIMAL(8,2)</code>, jamais <code>FLOAT</code>.</li>
<li>La date fait partie de la clé primaire : un même fournisseur peut livrer le
même produit plusieurs fois, mais pas deux fois le même jour (selon la
règle choisie ici).</li>
<li>Sans <code>UNIQUE</code> sur <code>siret</code>, deux fiches pour la même entreprise pourraient
coexister : c&#39;est la vérification qui insère deux fois le même SIRET.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova (tables existantes) :
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--
-- À créer :
--   fournisseur (id, raison_sociale, siret, ville, email)
--   approvisionnement (#id_fournisseur, #id_produit, date_livraison, quantite, prix_achat)

-- Q1. Table fournisseur


-- Q2. Table approvisionnement


-- Q3. Colonne telephone dans client


-- Q4. Colonne actif dans produit (vrai par défaut)


-- Q5. Supprimer la table ancien_catalogue

`,solution:`-- Q1. Table fournisseur
CREATE TABLE fournisseur (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  raison_sociale VARCHAR(100) NOT NULL,
  siret          CHAR(14)     NOT NULL UNIQUE,
  ville          VARCHAR(50),
  email          VARCHAR(100)
);

-- Q2. Table approvisionnement
CREATE TABLE approvisionnement (
  id_fournisseur INT          NOT NULL,
  id_produit     INT          NOT NULL,
  date_livraison DATE         NOT NULL,
  quantite       INT          NOT NULL CHECK (quantite > 0),
  prix_achat     DECIMAL(8,2) NOT NULL CHECK (prix_achat >= 0),
  PRIMARY KEY (id_fournisseur, id_produit, date_livraison),
  FOREIGN KEY (id_fournisseur) REFERENCES fournisseur(id),
  FOREIGN KEY (id_produit)     REFERENCES produit(id)
);

-- Q3. Colonne telephone dans client
ALTER TABLE client ADD telephone VARCHAR(15);

-- Q4. Colonne actif dans produit (vrai par défaut)
ALTER TABLE produit ADD actif BOOLEAN NOT NULL DEFAULT TRUE;

-- Q5. Supprimer la table ancien_catalogue
DROP TABLE ancien_catalogue;
`,tests:`-- @test Q1 : la table fournisseur a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('fournisseur');

-- @test Q1 : l'id du fournisseur est numéroté automatiquement
INSERT INTO fournisseur (raison_sociale, siret, ville, email)
VALUES ('ByteParts', '12345678900012', 'Lyon', 'contact@byteparts.fr');
SELECT id, raison_sociale FROM fournisseur;

-- @test Q1 : la raison sociale est obligatoire
INSERT INTO fournisseur (raison_sociale, siret) VALUES (NULL, '12345678900099');

-- @test Q1 : le SIRET est obligatoire
INSERT INTO fournisseur (raison_sociale, siret) VALUES ('Sans Siret', NULL);

-- @test Q1 : deux fournisseurs ne peuvent pas avoir le même SIRET
INSERT INTO fournisseur (raison_sociale, siret) VALUES ('A', '11111111100011');
INSERT INTO fournisseur (raison_sociale, siret) VALUES ('B', '11111111100011');

-- @test Q2 : la table approvisionnement a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('approvisionnement');

-- @test Q2 : un approvisionnement valide est accepté
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 50, 11.20);
SELECT id_fournisseur, id_produit, quantite FROM approvisionnement;

-- @test Q2 : le produit livré doit exister (clé étrangère)
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 999, '2026-03-01', 50, 11.20);

-- @test Q2 : le fournisseur doit exister (clé étrangère)
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (42, 7, '2026-03-01', 50, 11.20);

-- @test Q2 : la quantité doit être strictement positive
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 0, 11.20);

-- @test Q2 : le prix d'achat est obligatoire et positif
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 5, -3);

-- @test Q2 : prix d'achat NULL refusé
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 5, NULL);

-- @test Q2 : même fournisseur, même produit, même jour : refusé (clé primaire)
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement VALUES (1, 7, '2026-03-01', 5, 11.20);
INSERT INTO approvisionnement VALUES (1, 7, '2026-03-01', 8, 11.20);

-- @test Q2 : même produit livré deux jours différents : accepté
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 5, 11.20), (1, 7, '2026-03-15', 8, 11.20);
SELECT COUNT(*) FROM approvisionnement;

-- @test Q3 : la colonne telephone existe et est facultative
SELECT id, telephone FROM client;

-- @test Q4 : la colonne actif vaut vrai pour tous les produits
SELECT id, actif FROM produit;

-- @test Q4 : actif est obligatoire
UPDATE produit SET actif = NULL WHERE id = 1;

-- @test Q5 : la table ancien_catalogue a été supprimée
SELECT COUNT(*) FROM sqlite_master WHERE name = 'ancien_catalogue';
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
`},{name:`setup.sql`,content:`-- Table obsolète, à supprimer dans la question 5.
CREATE TABLE ancien_catalogue (ref VARCHAR(20), designation VARCHAR(100));
INSERT INTO ancien_catalogue VALUES ('REF-001', 'Écran cathodique 15 pouces');
`}],page:null},data:null}};export{e as default};