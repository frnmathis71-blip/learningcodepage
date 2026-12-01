var e={summary:{number:1,title:`Découvrir les bases de données`,chapter:`Interroger une base`,description:`Base de données, SGBD, tables, clés primaires et étrangères, schéma relationnel, et vos premières requêtes SELECT.`,concepts:[`sql.sgbd`,`sql.table`,`sql.cle-primaire`,`sql.cle-etrangere`,`sql.select`],items:[],requires:[],estimatedMinutes:35,track:`programmation/sql`,slug:`01-decouvrir-les-bases-de-donnees`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Premier jour chez TechNova`,exerciseType:`exercise`},html:`<h2 id="pourquoi-une-base-de-donnees">Pourquoi une base de données ?</h2>
<p>Une application (site marchand, logiciel de gestion, application mobile…) doit
<strong>mémoriser</strong> des informations : des clients, des commandes, des produits. On
pourrait les ranger dans des fichiers ou un tableur, mais on se heurte vite à
des problèmes :</p>
<ul>
<li><strong>Doublons et incohérences</strong> : l&#39;adresse d&#39;un client recopiée dans chaque
commande… et modifiée à un seul endroit.</li>
<li><strong>Accès simultanés</strong> : deux vendeurs qui modifient le même fichier en même
temps.</li>
<li><strong>Sécurité</strong> : impossible de dire « le stagiaire peut lire les produits mais
pas les salaires ».</li>
<li><strong>Volume</strong> : retrouver une commande parmi des millions de lignes doit rester
instantané.</li>
</ul>
<p>Une <strong>base de données</strong> range les informations de façon organisée, et un
<strong>SGBD</strong> (Système de Gestion de Bases de Données) est le logiciel qui la gère :
il stocke, vérifie, protège et retrouve les données. Les plus connus sont
<strong>MySQL</strong> / <strong>MariaDB</strong> (très utilisés avec PHP, et au BTS), PostgreSQL,
SQL Server, Oracle et <strong>SQLite</strong> (une base dans un simple fichier, présente
dans tous les téléphones… et dans ce site).</p>
<p>Pour parler à un SGBD, on utilise un langage normalisé : <strong>SQL</strong> (<em>Structured
Query Language</em>). On écrit <strong>ce que l&#39;on veut obtenir</strong>, et le SGBD trouve
lui-même <strong>comment</strong> l&#39;obtenir.</p>
<h2 id="le-modele-relationnel-des-tables">Le modèle relationnel : des tables</h2>
<p>Dans une base <strong>relationnelle</strong>, les données sont rangées dans des <strong>tables</strong>
(on dit aussi <em>relations</em>). Voici un extrait de la table <code>produit</code> de TechNova,
la boutique en ligne qui servira de fil rouge à ce parcours :</p>
<table>
<thead>
<tr>
<th align="right">id</th>
<th>nom</th>
<th align="right">prix</th>
<th align="right">stock</th>
<th align="right">id_categorie</th>
</tr>
</thead>
<tbody><tr>
<td align="right">1</td>
<td>Portable Nova 14</td>
<td align="right">899.00</td>
<td align="right">12</td>
<td align="right">1</td>
</tr>
<tr>
<td align="right">4</td>
<td>Écran 24 pouces Full HD</td>
<td align="right">139.90</td>
<td align="right">25</td>
<td align="right">2</td>
</tr>
<tr>
<td align="right">7</td>
<td>Souris sans fil</td>
<td align="right">24.90</td>
<td align="right">120</td>
<td align="right">3</td>
</tr>
</tbody></table>
<table>
<thead>
<tr>
<th>Terme</th>
<th>Signification</th>
<th>Synonymes</th>
</tr>
</thead>
<tbody><tr>
<td><strong>Table</strong></td>
<td>Ensemble de données sur un même sujet</td>
<td>relation</td>
</tr>
<tr>
<td><strong>Colonne</strong></td>
<td>Une information précise (le prix)</td>
<td>attribut, champ</td>
</tr>
<tr>
<td><strong>Ligne</strong></td>
<td>Un élément (un produit)</td>
<td>enregistrement, tuple, occurrence</td>
</tr>
<tr>
<td><strong>Type</strong> (domaine)</td>
<td>Ce qu&#39;une colonne peut contenir : nombre, texte, date…</td>
<td>—</td>
</tr>
<tr>
<td><strong>NULL</strong></td>
<td>Absence de valeur (inconnue ou sans objet)</td>
<td>—</td>
</tr>
</tbody></table>
<h3 id="la-cle-primaire">La clé primaire</h3>
<p>Chaque ligne doit pouvoir être <strong>identifiée sans ambiguïté</strong>. C&#39;est le rôle de
la <strong>clé primaire</strong> (<em>primary key</em>) : une colonne (ou un groupe de colonnes)
dont la valeur est <strong>unique</strong> et <strong>jamais vide</strong>. Ici, <code>id</code> : deux produits
peuvent avoir le même nom ou le même prix, jamais le même <code>id</code>.</p>
<h3 id="la-cle-etrangere">La clé étrangère</h3>
<p>La colonne <code>id_categorie</code> contient l&#39;<code>id</code> d&#39;une ligne de la table <code>categorie</code>.
C&#39;est une <strong>clé étrangère</strong> (<em>foreign key</em>) : elle <strong>fait référence</strong> à la clé
primaire d&#39;une autre table, et crée le <strong>lien</strong> entre les deux.</p>
<table>
<thead>
<tr>
<th align="right">id</th>
<th>libelle</th>
</tr>
</thead>
<tbody><tr>
<td align="right">1</td>
<td>Ordinateurs</td>
</tr>
<tr>
<td align="right">2</td>
<td>Écrans</td>
</tr>
<tr>
<td align="right">3</td>
<td>Périphériques</td>
</tr>
</tbody></table>
<p>Le produit n°7 a <code>id_categorie = 3</code> : c&#39;est un <strong>périphérique</strong>. On n&#39;écrit
pas « Périphériques » dans chaque produit : on écrit l&#39;information <strong>une seule
fois</strong>, et on fait référence à elle. Le SGBD vérifie que la catégorie 3
existe vraiment : c&#39;est l&#39;<strong>intégrité référentielle</strong>.</p>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Clé primaire = <strong>qui je suis</strong> (unique, obligatoire).
Clé étrangère = <strong>à qui je suis relié</strong> (doit exister dans l&#39;autre table).</p>
</aside>
<h2 id="lire-un-schema-relationnel">Lire un schéma relationnel</h2>
<p>Au BTS, la structure d&#39;une base est donnée sous forme de <strong>schéma relationnel</strong>
(on dit aussi <strong>MLD</strong>, modèle logique des données) : une ligne par table, la
clé primaire <strong>soulignée</strong>, les clés étrangères précédées d&#39;un <strong>#</strong>.</p>
<div class="mld"><p>categorie (<u>id</u>, libelle)<br>
produit (<u>id</u>, nom, prix, stock, #id_categorie)<br>
client (<u>id</u>, nom, prenom, email, ville, code_postal, date_inscription)<br>
commande (<u>id</u>, date_commande, statut, #id_client)<br>
ligne_commande (<u>#id_commande, #id_produit</u>, quantite, prix_unitaire)<br>
service (<u>id</u>, nom)<br>
employe (<u>id</u>, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)</p>
</div><p>On lit aussi les <strong>contraintes</strong> qui l&#39;accompagnent :</p>
<ul>
<li><code>produit.id_categorie</code> fait référence à <code>categorie.id</code> ;</li>
<li><code>commande.id_client</code> fait référence à <code>client.id</code> ;</li>
<li><code>ligne_commande</code> a une clé primaire <strong>composée</strong> de deux colonnes : une
commande contient plusieurs produits, et un produit apparaît dans plusieurs
commandes, mais le couple (commande, produit) est unique ;</li>
<li><code>employe.id_responsable</code> fait référence à <code>employe.id</code> : le responsable
d&#39;un employé est… un autre employé.</li>
</ul>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Savoir <strong>lire</strong> un schéma relationnel est la première compétence évaluée :
avant d&#39;écrire une requête, repérez les tables utiles et les clés qui les
relient. Gardez le schéma sous les yeux pendant tout le parcours.</p>
</aside>
<h2 id="les-familles-d-39-instructions-sql">Les familles d&#39;instructions SQL</h2>
<table>
<thead>
<tr>
<th>Famille</th>
<th>Rôle</th>
<th>Instructions</th>
</tr>
</thead>
<tbody><tr>
<td><strong>LDD</strong> — langage de définition des données</td>
<td>Créer la structure</td>
<td><code>CREATE</code>, <code>ALTER</code>, <code>DROP</code></td>
</tr>
<tr>
<td><strong>LMD</strong> — langage de manipulation des données</td>
<td>Lire et modifier les données</td>
<td><code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code></td>
</tr>
<tr>
<td><strong>LCD</strong> — langage de contrôle des données</td>
<td>Gérer les droits</td>
<td><code>GRANT</code>, <code>REVOKE</code></td>
</tr>
<tr>
<td><strong>LCT</strong> — contrôle des transactions</td>
<td>Valider ou annuler</td>
<td><code>COMMIT</code>, <code>ROLLBACK</code></td>
</tr>
</tbody></table>
<p>On commence par la plus utilisée : <strong><code>SELECT</code></strong>, qui interroge la base.</p>
<h2 id="votre-premiere-requete-select-from">Votre première requête : SELECT … FROM</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Toutes les colonnes de toutes les lignes de la table categorie</span>
<span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> categorie;</code></pre>
<ul>
<li><code>SELECT</code> : <strong>quelles colonnes</strong> afficher. <code>*</code> signifie « toutes ».</li>
<li><code>FROM</code> : <strong>dans quelle table</strong>.</li>
<li>Le <code>;</code> termine l&#39;instruction.</li>
</ul>
<p>Le résultat d&#39;un <code>SELECT</code> est lui-même… une table (6 lignes ici).</p>
<h3 id="choisir-ses-colonnes-la-projection">Choisir ses colonnes : la projection</h3>
<p>On cite les colonnes voulues, séparées par des virgules, <strong>dans l&#39;ordre où on
veut les voir</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> nom, prix <span class="hljs-keyword">FROM</span> produit;
<span class="hljs-keyword">SELECT</span> prenom, nom, ville <span class="hljs-keyword">FROM</span> client;</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Préférez toujours la liste des colonnes à <code>SELECT *</code> dans une application :
la requête est plus claire, plus rapide, et ne casse pas si l&#39;on ajoute une
colonne à la table. <code>SELECT *</code> reste pratique pour <strong>explorer</strong> une table.</p>
</aside>
<h2 id="regles-d-39-ecriture">Règles d&#39;écriture</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">/* Un commentaire
   sur plusieurs lignes */</span>
<span class="hljs-keyword">SELECT</span> nom,          <span class="hljs-comment">-- un commentaire jusqu&#x27;à la fin de la ligne</span>
       prix
<span class="hljs-keyword">FROM</span>   produit;</code></pre>
<ul>
<li>Les <strong>mots-clés</strong> ne sont pas sensibles à la casse (<code>select</code> = <code>SELECT</code>), mais
la convention est de les écrire en <strong>MAJUSCULES</strong> et les noms de tables et de
colonnes en minuscules.</li>
<li>Les retours à la ligne et les espaces sont libres : présentez une clause par
ligne dès que la requête grandit.</li>
<li>Les <strong>textes</strong> s&#39;écrivent entre <strong>apostrophes</strong> : <code>&#39;Lyon&#39;</code>. Une apostrophe
dans un texte se double : <code>&#39;Station d&#39;&#39;accueil&#39;</code>.</li>
<li>Les <strong>nombres</strong> s&#39;écrivent sans guillemets, avec un <strong>point</strong> décimal :
<code>24.90</code>. Les <strong>dates</strong> au format <code>&#39;AAAA-MM-JJ&#39;</code> : <code>&#39;2026-03-10&#39;</code>.</li>
</ul>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>L&#39;oubli de la <strong>virgule</strong> entre deux colonnes ne provoque pas toujours une
erreur : <code>SELECT nom prix FROM produit</code> affiche la colonne <code>nom</code>… renommée
« prix » ! Relisez vos virgules.</p>
</aside>
<h2 id="comment-fonctionnent-les-exercices-sql-de-ce-site">Comment fonctionnent les exercices SQL de ce site</h2>
<ul>
<li>La base de l&#39;exercice (ici TechNova) est <strong>recréée à chaque exécution</strong> :
vous ne pouvez rien casser, testez sans crainte.</li>
<li>Écrivez chaque requête sous son repère <strong><code>-- Q1</code></strong>, <strong><code>-- Q2</code></strong>… Pour chaque
question, c&#39;est la <strong>dernière requête</strong> de la section qui compte.</li>
<li><strong>Exécuter</strong> (Ctrl + Entrée) affiche le résultat de chaque requête.
<strong>Vérifier</strong> compare vos résultats à ceux attendus, question par question :
toute requête qui donne <strong>le bon résultat</strong> est acceptée.</li>
<li>Le moteur du site est <strong>SQLite</strong> ; le cours utilise la syntaxe <strong>MySQL</strong>, celle
du BTS. Elles sont identiques à 95 % ; les différences sont signalées dans
des encadrés comme celui-ci :</li>
</ul>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Dans MySQL, on choisit d&#39;abord la base à utiliser : <code>USE technova;</code>. Sur ce
site, la base de l&#39;exercice est déjà ouverte : inutile (et impossible)
d&#39;écrire <code>USE</code>.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Un <strong>SGBD</strong> (MySQL, SQLite…) gère une base de données ; on lui parle en <strong>SQL</strong>.</li>
<li>Une <strong>table</strong> = des <strong>colonnes</strong> (attributs) et des <strong>lignes</strong> (enregistrements).</li>
<li><strong>Clé primaire</strong> : identifie chaque ligne (unique, non vide).
<strong>Clé étrangère</strong> : référence la clé primaire d&#39;une autre table.</li>
<li>Schéma relationnel : clé primaire soulignée, clé étrangère précédée de <code>#</code>.</li>
<li><code>SELECT colonnes FROM table;</code> — <code>*</code> pour toutes les colonnes.</li>
</ul>
</aside>
`,exercise:{number:1,title:`Premier jour chez TechNova`,type:`exercise`,hints:[`<p>La forme générale est <code>SELECT colonne1, colonne2 FROM table;</code>. Pour
toutes les colonnes : <code>SELECT * FROM table;</code>.</p>
`,`<p>Q3 : l&#39;ordre des colonnes du résultat est celui du <code>SELECT</code> :
<code>SELECT prenom, nom, ville FROM client;</code></p>
`],storyHtml:`<p>Vous commencez votre stage de BTS SIO chez <strong>TechNova</strong>, une boutique en
ligne de matériel informatique. Claire, la responsable informatique, vous
donne un accès en lecture à la base de données : « Commence par explorer les
tables, et prépare-moi quelques listes simples. »</p>
`,instructionsHtml:`<p>Écrivez une requête sous chaque repère <code>-- Qn</code> :</p>
<ol>
<li><strong>Q1</strong> — tout le contenu de la table <code>categorie</code> ;</li>
<li><strong>Q2</strong> — le <code>nom</code> et le <code>prix</code> de chaque produit ;</li>
<li><strong>Q3</strong> — le <code>prenom</code>, le <code>nom</code> et la <code>ville</code> de chaque client, <strong>dans cet
ordre de colonnes</strong> ;</li>
<li><strong>Q4</strong> — le <code>nom</code>, le <code>poste</code> et la <code>date_embauche</code> de chaque employé.</li>
</ol>
<p>Le schéma de la base est rappelé en haut du fichier de départ. Cliquez sur
<strong>Exécuter</strong> pour voir vos résultats, puis sur <strong>Vérifier</strong>.</p>
`,solutionNotesHtml:`<ul>
<li><code>*</code> sélectionne toutes les colonnes, dans l&#39;ordre de la table.</li>
<li>L&#39;ordre des colonnes cité après <code>SELECT</code> est l&#39;ordre d&#39;affichage.</li>
<li>Remarquez les valeurs <strong>NULL</strong> dans la table <code>client</code> : Jules Simon n&#39;a
renseigné ni e-mail ni ville. Ce n&#39;est pas une chaîne vide, c&#39;est
« aucune valeur ». Vous apprendrez à les traiter à la leçon 2.</li>
</ul>
`,solutionAfterAttempts:2,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Schéma de la base TechNova (clé primaire en premier, # = clé étrangère) :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Tout le contenu de la table categorie


-- Q2. Le nom et le prix de chaque produit


-- Q3. Le prénom, le nom et la ville de chaque client


-- Q4. Le nom, le poste et la date d'embauche de chaque employé

`,solution:`-- Q1. Tout le contenu de la table categorie
SELECT * FROM categorie;

-- Q2. Le nom et le prix de chaque produit
SELECT nom, prix FROM produit;

-- Q3. Le prénom, le nom et la ville de chaque client
SELECT prenom, nom, ville FROM client;

-- Q4. Le nom, le poste et la date d'embauche de chaque employé
SELECT nom, poste, date_embauche FROM employe;
`,tests:`-- @test Q1 : toutes les catégories
-- @result Q1
-- @test Q2 : nom et prix des produits
-- @result Q2
-- @test Q3 : prénom, nom et ville des clients
-- @result Q3
-- @test Q4 : nom, poste et date d'embauche des employés
-- @result Q4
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