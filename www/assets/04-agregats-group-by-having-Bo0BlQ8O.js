var e={summary:{number:4,title:`Compter et regrouper : agrégats, GROUP BY, HAVING`,chapter:`Interroger une base`,description:`COUNT, SUM, AVG, MIN, MAX ; regrouper les lignes avec GROUP BY ; filtrer les groupes avec HAVING.`,concepts:[`sql.agregats`,`sql.group-by`,`sql.having`],items:[],requires:[`03-trier-calculer-et-fonctions`],estimatedMinutes:45,track:`programmation/sql`,slug:`04-agregats-group-by-having`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Le tableau de bord de la direction`,exerciseType:`exercise`},html:`<h2 id="les-fonctions-d-39-agregat">Les fonctions d&#39;agrégat</h2>
<p>Jusqu&#39;ici, une ligne de la table donnait une ligne du résultat. Une <strong>fonction
d&#39;agrégat</strong> fait l&#39;inverse : elle <strong>résume plusieurs lignes en une seule
valeur</strong>.</p>
<table>
<thead>
<tr>
<th>Fonction</th>
<th>Calcule</th>
<th>Exemple</th>
</tr>
</thead>
<tbody><tr>
<td><code>COUNT(*)</code></td>
<td>le nombre de lignes</td>
<td><code>COUNT(*)</code> → 12 clients</td>
</tr>
<tr>
<td><code>COUNT(col)</code></td>
<td>le nombre de valeurs <strong>non NULL</strong></td>
<td><code>COUNT(email)</code> → 10</td>
</tr>
<tr>
<td><code>COUNT(DISTINCT col)</code></td>
<td>le nombre de valeurs <strong>différentes</strong></td>
<td><code>COUNT(DISTINCT ville)</code> → 7</td>
</tr>
<tr>
<td><code>SUM(col)</code></td>
<td>la somme</td>
<td><code>SUM(stock)</code></td>
</tr>
<tr>
<td><code>AVG(col)</code></td>
<td>la moyenne</td>
<td><code>AVG(prix)</code></td>
</tr>
<tr>
<td><code>MIN(col)</code> / <code>MAX(col)</code></td>
<td>la plus petite / grande valeur</td>
<td><code>MAX(prix)</code> → 1349</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>)              <span class="hljs-keyword">AS</span> nb_clients,
       <span class="hljs-built_in">COUNT</span>(email)          <span class="hljs-keyword">AS</span> nb_avec_email,
       <span class="hljs-built_in">COUNT</span>(<span class="hljs-keyword">DISTINCT</span> ville) <span class="hljs-keyword">AS</span> nb_villes
<span class="hljs-keyword">FROM</span>   client;</code></pre>
<table>
<thead>
<tr>
<th align="right">nb_clients</th>
<th align="right">nb_avec_email</th>
<th align="right">nb_villes</th>
</tr>
</thead>
<tbody><tr>
<td align="right">12</td>
<td align="right">10</td>
<td align="right">7</td>
</tr>
</tbody></table>
<p>Le <code>WHERE</code> s&#39;applique <strong>avant</strong> le calcul :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Prix moyen des périphériques (catégorie 3)</span>
<span class="hljs-keyword">SELECT</span> ROUND(<span class="hljs-built_in">AVG</span>(prix), <span class="hljs-number">2</span>) <span class="hljs-keyword">AS</span> prix_moyen <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id_categorie <span class="hljs-operator">=</span> <span class="hljs-number">3</span>;</code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Les agrégats <strong>ignorent les NULL</strong> (sauf <code>COUNT(*)</code>). <code>AVG(salaire)</code> fait
la moyenne des salaires <strong>connus</strong> : la stagiaire sans salaire n&#39;est pas
comptée comme un 0. C&#39;est souvent ce qu&#39;on veut… mais il faut le savoir.</p>
</aside>
<h2 id="regrouper-group-by">Regrouper : GROUP BY</h2>
<p>« Le nombre de produits <strong>par</strong> catégorie » : il faut <strong>un agrégat par
groupe</strong>. <code>GROUP BY</code> range les lignes qui ont la même valeur dans un même
paquet, puis calcule l&#39;agrégat <strong>pour chaque paquet</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   id_categorie, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb_produits
<span class="hljs-keyword">FROM</span>     produit
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> id_categorie;</code></pre>
<table>
<thead>
<tr>
<th align="right">id_categorie</th>
<th align="right">nb_produits</th>
</tr>
</thead>
<tbody><tr>
<td align="right">NULL</td>
<td align="right">1</td>
</tr>
<tr>
<td align="right">1</td>
<td align="right">3</td>
</tr>
<tr>
<td align="right">2</td>
<td align="right">2</td>
</tr>
<tr>
<td align="right">3</td>
<td align="right">5</td>
</tr>
<tr>
<td align="right">…</td>
<td align="right">…</td>
</tr>
</tbody></table>
<p>Les lignes sans catégorie forment leur propre groupe (<code>NULL</code>).</p>
<p>On peut regrouper sur <strong>plusieurs colonnes</strong> et calculer <strong>plusieurs
agrégats</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   id_service,
         <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>)               <span class="hljs-keyword">AS</span> nb_employes,
         <span class="hljs-built_in">SUM</span>(salaire)           <span class="hljs-keyword">AS</span> masse_salariale,
         ROUND(<span class="hljs-built_in">AVG</span>(salaire), <span class="hljs-number">2</span>) <span class="hljs-keyword">AS</span> salaire_moyen
<span class="hljs-keyword">FROM</span>     employe
<span class="hljs-keyword">WHERE</span>    id_service <span class="hljs-keyword">IS</span> <span class="hljs-keyword">NOT NULL</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> id_service;</code></pre>
<h3 id="la-regle-d-39-or-du-group-by">La règle d&#39;or du GROUP BY</h3>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Dans une requête avec <code>GROUP BY</code>, chaque colonne du <code>SELECT</code> doit être :
<strong>soit</strong> une colonne du <code>GROUP BY</code>, <strong>soit</strong> à l&#39;intérieur d&#39;un agrégat.</p>
</aside>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- ❌ Quel « nom » afficher pour la catégorie 3, qui a 5 produits ?</span>
<span class="hljs-keyword">SELECT</span> id_categorie, nom, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> id_categorie;</code></pre>
<p>MySQL (mode <code>ONLY_FULL_GROUP_BY</code>, actif par défaut depuis la version 5.7)
<strong>refuse</strong> cette requête. SQLite, lui, l&#39;accepte et affiche un nom… au
hasard. Au BTS, une telle requête est <strong>fausse</strong> : respectez la règle d&#39;or.</p>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Pour trouver le <code>GROUP BY</code>, repérez le mot <strong>« par »</strong> dans la question :
« nombre de commandes <strong>par client</strong> » → <code>GROUP BY id_client</code> ;
« chiffre d&#39;affaires <strong>par mois</strong> » → <code>GROUP BY MONTH(date_commande)</code>.</p>
</aside>
<h2 id="filtrer-les-groupes-having">Filtrer les groupes : HAVING</h2>
<p><code>WHERE</code> filtre les <strong>lignes avant</strong> le regroupement ; il ne peut pas utiliser
un agrégat (qui n&#39;est pas encore calculé). Pour filtrer <strong>les groupes</strong>
d&#39;après leur agrégat, on utilise <code>HAVING</code> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Les villes qui comptent au moins 2 clients</span>
<span class="hljs-keyword">SELECT</span>   ville, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb_clients
<span class="hljs-keyword">FROM</span>     client
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> ville
<span class="hljs-keyword">HAVING</span>   <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-operator">&gt;=</span> <span class="hljs-number">2</span>;</code></pre>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- ❌ Erreur : un agrégat ne peut pas être dans WHERE</span>
<span class="hljs-keyword">SELECT</span> ville, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">FROM</span> client <span class="hljs-keyword">WHERE</span> <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-operator">&gt;=</span> <span class="hljs-number">2</span> <span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> ville;</code></pre>
<p>On combine souvent les deux :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Montant des commandes de plus de 500 €, hors commandes 1 à 3</span>
<span class="hljs-keyword">SELECT</span>   id_commande, <span class="hljs-built_in">SUM</span>(quantite <span class="hljs-operator">*</span> prix_unitaire) <span class="hljs-keyword">AS</span> montant
<span class="hljs-keyword">FROM</span>     ligne_commande
<span class="hljs-keyword">WHERE</span>    id_commande <span class="hljs-operator">&gt;</span> <span class="hljs-number">3</span>                       <span class="hljs-comment">-- filtre des LIGNES</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> id_commande
<span class="hljs-keyword">HAVING</span>   <span class="hljs-built_in">SUM</span>(quantite <span class="hljs-operator">*</span> prix_unitaire) <span class="hljs-operator">&gt;</span> <span class="hljs-number">500</span>   <span class="hljs-comment">-- filtre des GROUPES</span>
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> montant <span class="hljs-keyword">DESC</span>;</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>MySQL et SQLite acceptent un alias dans <code>HAVING</code> (<code>HAVING montant &gt; 500</code>),
mais la norme SQL (et d&#39;autres SGBD) ne le permet pas. Répéter l&#39;agrégat est
toujours correct.</p>
</aside>
<h2 id="l-39-ordre-d-39-execution-complet">L&#39;ordre d&#39;exécution complet</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   …        <span class="hljs-comment">-- 5. calcule les colonnes et les agrégats affichés</span>
<span class="hljs-keyword">FROM</span>     …        <span class="hljs-comment">-- 1. lit la table</span>
<span class="hljs-keyword">WHERE</span>    …        <span class="hljs-comment">-- 2. garde certaines LIGNES</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> …        <span class="hljs-comment">-- 3. forme les groupes</span>
<span class="hljs-keyword">HAVING</span>   …        <span class="hljs-comment">-- 4. garde certains GROUPES</span>
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> …        <span class="hljs-comment">-- 6. trie</span>
LIMIT    …;       <span class="hljs-comment">-- 7. coupe</span></code></pre>
<p>Retenir cet ordre explique presque toutes les erreurs : pas d&#39;agrégat dans
<code>WHERE</code> (étape 2, avant les groupes), pas d&#39;alias du <code>SELECT</code> dans <code>WHERE</code>
(étape 2, avant l&#39;étape 5).</p>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Les questions de dénombrement sont des classiques : « combien de… »,
« le total de… par… », « les … ayant plus de … ». Vérifiez toujours :
<code>COUNT(*)</code> ou <code>COUNT(col)</code> ? Faut-il un <code>WHERE</code>, un <code>HAVING</code>, ou les deux ?</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>COUNT(*)</code>, <code>COUNT(col)</code> (non NULL), <code>COUNT(DISTINCT col)</code>, <code>SUM</code>,
<code>AVG</code>, <code>MIN</code>, <code>MAX</code> résument plusieurs lignes en une valeur.</li>
<li><code>GROUP BY</code> : un résultat <strong>par</strong> groupe. Toute colonne affichée est dans le
<code>GROUP BY</code> ou dans un agrégat.</li>
<li><code>WHERE</code> filtre les lignes <strong>avant</strong> ; <code>HAVING</code> filtre les groupes <strong>après</strong>.</li>
</ul>
</aside>
`,exercise:{number:4,title:`Le tableau de bord de la direction`,type:`exercise`,hints:[`<p>Q2 : <code>COUNT(email)</code> ne compte que les valeurs non NULL. Q3 :
<code>ROUND(AVG(prix), 2) AS prix_moyen, MIN(prix) AS prix_min, …</code>.</p>
`,`<p>Q5 : <code>WHERE ville IS NOT NULL GROUP BY ville ORDER BY nb_clients DESC, ville</code>.</p>
`,`<p>Q7 et Q8 : le filtre porte sur un agrégat, il va donc dans <code>HAVING</code>,
après le <code>GROUP BY</code> : <code>HAVING COUNT(*) &gt;= 2</code>.</p>
`],storyHtml:`<p>Sophie Lefebvre, la directrice, prépare la réunion trimestrielle. Elle veut
des <strong>chiffres</strong> : combien de clients, quels prix, quelles commandes
importantes… « Pas de longues listes : des totaux ! »</p>
`,instructionsHtml:`<p>Respectez les noms de colonnes indiqués en <code>code</code> (alias <code>AS</code>).</p>
<ol>
<li><strong>Q1</strong> — <code>nb_clients</code> : le nombre total de clients ;</li>
<li><strong>Q2</strong> — <code>nb_emails</code> : le nombre de clients <strong>ayant</strong> un e-mail ;</li>
<li><strong>Q3</strong> — <code>prix_moyen</code> (arrondi à 2 décimales), <code>prix_min</code> et <code>prix_max</code>
des produits ;</li>
<li><strong>Q4</strong> — <code>id_categorie</code> et <code>nb_produits</code> : le nombre de produits <strong>par</strong>
catégorie (y compris le groupe des produits sans catégorie) ;</li>
<li><strong>Q5</strong> — <code>ville</code> et <code>nb_clients</code> par ville (sans la ville NULL), triés du
plus grand nombre au plus petit, puis par ville (A → Z) ;</li>
<li><strong>Q6</strong> — <code>id_service</code>, <code>nb_employes</code> et <code>masse_salariale</code> (somme des
salaires) par service, pour les employés rattachés à un service ;</li>
<li><strong>Q7</strong> — <code>statut</code> et <code>nb_commandes</code> : les statuts qui concernent <strong>au moins
2</strong> commandes ;</li>
<li><strong>Q8</strong> — <code>id_commande</code> et <code>montant</code> (somme de quantité × prix unitaire) des
commandes dont le montant <strong>dépasse 500 €</strong>, du plus grand au plus petit.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><code>COUNT(*)</code> compte les lignes, <code>COUNT(email)</code> les valeurs renseignées.</li>
<li>Q5 : le second critère de tri départage Lyon et Paris (3 clients chacune).</li>
<li>Q7 et Q8 : <code>HAVING</code> filtre les groupes, une fois les agrégats calculés.
Un <code>WHERE COUNT(*) &gt;= 2</code> provoquerait une erreur.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Nombre total de clients (nb_clients)


-- Q2. Nombre de clients ayant un e-mail (nb_emails)


-- Q3. Prix moyen arrondi, minimum et maximum (prix_moyen, prix_min, prix_max)


-- Q4. Nombre de produits par catégorie (id_categorie, nb_produits)


-- Q5. Nombre de clients par ville, triés (ville, nb_clients)


-- Q6. Effectif et masse salariale par service (id_service, nb_employes, masse_salariale)


-- Q7. Statuts concernant au moins 2 commandes (statut, nb_commandes)


-- Q8. Commandes de plus de 500 €, décroissantes (id_commande, montant)

`,solution:`-- Q1. Nombre total de clients (nb_clients)
SELECT COUNT(*) AS nb_clients FROM client;

-- Q2. Nombre de clients ayant un e-mail (nb_emails)
SELECT COUNT(email) AS nb_emails FROM client;

-- Q3. Prix moyen arrondi, minimum et maximum (prix_moyen, prix_min, prix_max)
SELECT ROUND(AVG(prix), 2) AS prix_moyen, MIN(prix) AS prix_min, MAX(prix) AS prix_max
FROM   produit;

-- Q4. Nombre de produits par catégorie (id_categorie, nb_produits)
SELECT id_categorie, COUNT(*) AS nb_produits FROM produit GROUP BY id_categorie;

-- Q5. Nombre de clients par ville, triés (ville, nb_clients)
SELECT   ville, COUNT(*) AS nb_clients
FROM     client
WHERE    ville IS NOT NULL
GROUP BY ville
ORDER BY nb_clients DESC, ville;

-- Q6. Effectif et masse salariale par service (id_service, nb_employes, masse_salariale)
SELECT   id_service, COUNT(*) AS nb_employes, SUM(salaire) AS masse_salariale
FROM     employe
WHERE    id_service IS NOT NULL
GROUP BY id_service;

-- Q7. Statuts concernant au moins 2 commandes (statut, nb_commandes)
SELECT   statut, COUNT(*) AS nb_commandes
FROM     commande
GROUP BY statut
HAVING   COUNT(*) >= 2;

-- Q8. Commandes de plus de 500 €, décroissantes (id_commande, montant)
SELECT   id_commande, SUM(quantite * prix_unitaire) AS montant
FROM     ligne_commande
GROUP BY id_commande
HAVING   SUM(quantite * prix_unitaire) > 500
ORDER BY montant DESC;
`,tests:`-- @test Q1 : nombre de clients
-- @result Q1 names
-- @test Q2 : nombre de clients avec e-mail
-- @result Q2 names
-- @test Q3 : prix moyen, minimum et maximum
-- @result Q3 names
-- @test Q4 : produits par catégorie
-- @result Q4 names
-- @test Q5 : clients par ville, triés
-- @result Q5 ordered names
-- @test Q6 : effectif et masse salariale par service
-- @result Q6 names
-- @test Q7 : statuts d'au moins 2 commandes
-- @result Q7 names
-- @test Q8 : commandes de plus de 500 €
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