var e={summary:{number:5,title:`Relier les tables : les jointures internes`,chapter:`Interroger plusieurs tables`,description:`INNER JOIN … ON, alias de tables, jointures sur 3 tables et plus, jointure + GROUP BY, auto-jointure, ancienne syntaxe.`,concepts:[`sql.inner-join`,`sql.alias-table`,`sql.jointures-multiples`,`sql.auto-jointure`],items:[],requires:[`04-agregats-group-by-having`],estimatedMinutes:50,track:`programmation/sql`,slug:`05-jointures-internes`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Recoller les morceaux`,exerciseType:`exercise`},html:`<h2 id="pourquoi-joindre">Pourquoi joindre ?</h2>
<p>Les informations sont réparties dans plusieurs tables (c&#39;est tout l&#39;intérêt
du modèle relationnel : chaque information une seule fois). Mais pour afficher
« le nom du produit <strong>et</strong> le libellé de sa catégorie », il faut <strong>recoller</strong>
les deux tables en suivant la clé étrangère : c&#39;est une <strong>jointure</strong>.</p>
<div class="mld"><p>categorie (<u>id</u>, libelle)<br>
produit (<u>id</u>, nom, prix, stock, #id_categorie)</p>
</div><h2 id="inner-join-on">INNER JOIN … ON</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> produit.nom, categorie.libelle
<span class="hljs-keyword">FROM</span>   produit
<span class="hljs-keyword">INNER</span> <span class="hljs-keyword">JOIN</span> categorie <span class="hljs-keyword">ON</span> produit.id_categorie <span class="hljs-operator">=</span> categorie.id;</code></pre>
<p>Pour chaque produit, le SGBD cherche <strong>la</strong> catégorie dont l&#39;<code>id</code> est égal à
l&#39;<code>id_categorie</code> du produit, et colle les deux lignes ensemble.</p>
<table>
<thead>
<tr>
<th>produit.nom</th>
<th>categorie.libelle</th>
</tr>
</thead>
<tbody><tr>
<td>Portable Nova 14</td>
<td>Ordinateurs</td>
</tr>
<tr>
<td>Écran 24 pouces Full HD</td>
<td>Écrans</td>
</tr>
<tr>
<td>…</td>
<td>…</td>
</tr>
</tbody></table>
<ul>
<li>La condition <code>ON</code> relie <strong>la clé étrangère à la clé primaire</strong> qu&#39;elle
référence. C&#39;est presque toujours <code>table1.#cle = table2.id</code>.</li>
<li><code>INNER</code> est facultatif : <code>JOIN</code> seul signifie <code>INNER JOIN</code>.</li>
<li>Une jointure <strong>interne</strong> ne garde que les lignes <strong>qui ont une
correspondance</strong> : la station d&#39;accueil (sans catégorie) disparaît du
résultat, ainsi que la catégorie « Logiciels » (sans produit). La leçon 6
montrera comment les garder.</li>
</ul>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Méthode pour toute jointure : <strong>1.</strong> repérer les tables qui contiennent les
informations demandées ; <strong>2.</strong> sur le schéma, trouver le <strong>chemin</strong> de clés
étrangères qui les relie ; <strong>3.</strong> écrire un <code>JOIN … ON</code> par étape du chemin.</p>
</aside>
<h2 id="les-alias-de-tables">Les alias de tables</h2>
<p>Préfixer chaque colonne par le nom complet de la table devient vite pénible.
On donne un <strong>alias</strong> court à chaque table, dans le <code>FROM</code> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> p.nom, p.prix, c.libelle
<span class="hljs-keyword">FROM</span>   produit p
<span class="hljs-keyword">JOIN</span>   categorie c <span class="hljs-keyword">ON</span> p.id_categorie <span class="hljs-operator">=</span> c.id
<span class="hljs-keyword">WHERE</span>  c.libelle <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Stockage&#x27;</span>
<span class="hljs-keyword">ORDER</span>  <span class="hljs-keyword">BY</span> p.prix;</code></pre>
<p>Le préfixe est <strong>obligatoire</strong> quand une colonne existe dans plusieurs tables
(sinon : erreur « colonne ambiguë »). Ici <code>id</code> est dans les deux tables ; et
dans <code>employe JOIN service</code>, les deux tables ont une colonne <code>nom</code> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> e.nom <span class="hljs-keyword">AS</span> employe, s.nom <span class="hljs-keyword">AS</span> service
<span class="hljs-keyword">FROM</span>   employe e
<span class="hljs-keyword">JOIN</span>   service s <span class="hljs-keyword">ON</span> e.id_service <span class="hljs-operator">=</span> s.id;</code></pre>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Préfixez <strong>toutes</strong> les colonnes dès qu&#39;il y a une jointure, même quand ce
n&#39;est pas obligatoire : la requête est plus lisible, et elle ne cassera pas
si quelqu&#39;un ajoute plus tard une colonne de même nom dans l&#39;autre table.</p>
</aside>
<h2 id="joindre-trois-tables-ou-plus">Joindre trois tables ou plus</h2>
<p>« Quels produits Alice Durand a-t-elle achetés ? » Le chemin sur le schéma :
<code>client</code> → <code>commande</code> (par <code>id_client</code>) → <code>ligne_commande</code> (par
<code>id_commande</code>) → <code>produit</code> (par <code>id_produit</code>).</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> <span class="hljs-keyword">DISTINCT</span> p.nom
<span class="hljs-keyword">FROM</span>   client cl
<span class="hljs-keyword">JOIN</span>   commande c        <span class="hljs-keyword">ON</span> c.id_client   <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">JOIN</span>   ligne_commande lc <span class="hljs-keyword">ON</span> lc.id_commande <span class="hljs-operator">=</span> c.id
<span class="hljs-keyword">JOIN</span>   produit p         <span class="hljs-keyword">ON</span> p.id          <span class="hljs-operator">=</span> lc.id_produit
<span class="hljs-keyword">WHERE</span>  cl.nom <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Durand&#x27;</span> <span class="hljs-keyword">AND</span> cl.prenom <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Alice&#x27;</span>;</code></pre>
<p>Chaque <code>JOIN</code> ajoute une table au « grand tableau » en cours de
construction. Avec <strong>n tables, il faut n − 1 conditions de jointure</strong>.</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Oublier une condition de jointure (ou se tromper de colonne) ne provoque
souvent <strong>aucune erreur</strong> : on obtient des lignes absurdes ou des centaines
de doublons. Comptez vos <code>ON</code>, et vérifiez que chacun relie une clé
étrangère à <strong>sa</strong> clé primaire.</p>
</aside>
<h2 id="jointure-et-regroupement">Jointure et regroupement</h2>
<p>Les jointures se combinent avec tout ce que vous connaissez :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Nombre de commandes par client (clients ayant commandé)</span>
<span class="hljs-keyword">SELECT</span>   cl.nom, cl.prenom, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb_commandes
<span class="hljs-keyword">FROM</span>     client cl
<span class="hljs-keyword">JOIN</span>     commande c <span class="hljs-keyword">ON</span> c.id_client <span class="hljs-operator">=</span> cl.id
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> cl.id, cl.nom, cl.prenom
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> nb_commandes <span class="hljs-keyword">DESC</span>;</code></pre>
<p>On regroupe par <code>cl.id</code> (deux clients peuvent avoir le même nom), et on ajoute
<code>cl.nom, cl.prenom</code> au <code>GROUP BY</code> pour pouvoir les afficher (règle d&#39;or).</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- Chiffre d&#x27;affaires des commandes livrées, par catégorie</span>
<span class="hljs-keyword">SELECT</span>   ca.libelle, <span class="hljs-built_in">SUM</span>(lc.quantite <span class="hljs-operator">*</span> lc.prix_unitaire) <span class="hljs-keyword">AS</span> chiffre_affaires
<span class="hljs-keyword">FROM</span>     categorie ca
<span class="hljs-keyword">JOIN</span>     produit p         <span class="hljs-keyword">ON</span> p.id_categorie <span class="hljs-operator">=</span> ca.id
<span class="hljs-keyword">JOIN</span>     ligne_commande lc <span class="hljs-keyword">ON</span> lc.id_produit  <span class="hljs-operator">=</span> p.id
<span class="hljs-keyword">JOIN</span>     commande c        <span class="hljs-keyword">ON</span> c.id           <span class="hljs-operator">=</span> lc.id_commande
<span class="hljs-keyword">WHERE</span>    c.statut <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;livrée&#x27;</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> ca.id, ca.libelle
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> chiffre_affaires <span class="hljs-keyword">DESC</span>;</code></pre>
<h2 id="l-39-auto-jointure-une-table-jointe-a-elle-meme">L&#39;auto-jointure : une table jointe à elle-même</h2>
<p><code>employe.id_responsable</code> fait référence à <code>employe.id</code>. Pour afficher chaque
employé <strong>et le nom de son responsable</strong>, on utilise la table <code>employe</code>
<strong>deux fois</strong>, avec deux alias différents :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> e.nom <span class="hljs-keyword">AS</span> employe, r.nom <span class="hljs-keyword">AS</span> responsable
<span class="hljs-keyword">FROM</span>   employe e                              <span class="hljs-comment">-- e : l&#x27;employé</span>
<span class="hljs-keyword">JOIN</span>   employe r <span class="hljs-keyword">ON</span> e.id_responsable <span class="hljs-operator">=</span> r.id;  <span class="hljs-comment">-- r : son responsable</span></code></pre>
<p>Pensez-y comme à deux copies de la même table : dans la copie <code>e</code> on lit
l&#39;employé, dans la copie <code>r</code> on cherche la ligne de son responsable.</p>
<h2 id="l-39-ancienne-syntaxe-a-savoir-lire">L&#39;ancienne syntaxe (à savoir lire)</h2>
<p>Avant la norme SQL-92, on écrivait les jointures <strong>dans le WHERE</strong>. Vous la
rencontrerez dans des corrigés et du code ancien :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span> p.nom, c.libelle
<span class="hljs-keyword">FROM</span>   produit p, categorie c
<span class="hljs-keyword">WHERE</span>  p.id_categorie <span class="hljs-operator">=</span> c.id
  <span class="hljs-keyword">AND</span>  c.libelle <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Stockage&#x27;</span>;</code></pre>
<p><code>FROM produit, categorie</code> forme le <strong>produit cartésien</strong> (chaque produit
associé à <strong>chaque</strong> catégorie : 17 × 6 = 102 lignes), et le <code>WHERE</code> ne garde
que les associations cohérentes. Le résultat est identique, mais la syntaxe
<code>JOIN … ON</code> sépare clairement <strong>les liens</strong> (<code>ON</code>) <strong>des filtres</strong> (<code>WHERE</code>) :
préférez-la.</p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>On rencontre aussi <code>JOIN … USING (colonne)</code> quand les deux colonnes ont le
même nom, et <code>NATURAL JOIN</code>, qui joint automatiquement sur <strong>toutes</strong> les
colonnes de même nom… y compris <code>nom</code> ou <code>id</code> par accident : à éviter.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Dans une copie, une jointure correcte se reconnaît à ses conditions
<strong>clé étrangère = clé primaire</strong>. Écrivez-les explicitement, préfixez les
colonnes, et ajoutez <code>DISTINCT</code> quand une jointure peut créer des doublons
(un client qui a acheté deux fois le même produit…).</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>FROM a JOIN b ON a.#cle = b.id</code> : relie les lignes correspondantes.</li>
<li>Jointure <strong>interne</strong> : les lignes sans correspondance disparaissent.</li>
<li>Alias de tables (<code>produit p</code>), préfixes obligatoires si colonne ambiguë.</li>
<li>n tables → n − 1 conditions de jointure ; suivez le chemin du schéma.</li>
<li>Auto-jointure : la même table deux fois, avec deux alias.</li>
</ul>
</aside>
`,exercise:{number:5,title:`Recoller les morceaux`,type:`exercise`,hints:[`<p>Q2 : <code>FROM commande c JOIN client cl ON c.id_client = cl.id WHERE c.statut &lt;&gt; &#39;livrée&#39;</code>. Q3 et Q8 : suivez le chemin client → commande →
ligne_commande → produit (→ categorie), et ajoutez <code>DISTINCT</code>.</p>
`,`<p>Q4 : <code>GROUP BY cl.id, cl.nom, cl.prenom</code> puis
<code>ORDER BY nb_commandes DESC, cl.nom</code>. Q5 : quatre tables, un <code>WHERE</code> sur le
statut, <code>GROUP BY ca.id, ca.libelle</code>.</p>
`,`<p>Q6 : auto-jointure, <code>FROM employe e JOIN employe r ON e.id_responsable = r.id</code>, puis <code>SELECT e.nom AS employe, r.nom AS responsable</code>.</p>
`],storyHtml:`<p>Les extractions de Marc ne lui suffisent plus : des numéros comme
<code>id_categorie = 3</code> ou <code>id_client = 6</code>, « ça ne parle à personne ! ». Il veut
des <strong>noms</strong>, des <strong>libellés</strong>, et des liens entre clients, commandes et
produits.</p>
`,instructionsHtml:`<ol>
<li><strong>Q1</strong> — <code>nom</code> du produit et <code>libelle</code> de sa catégorie, pour tous les
produits <strong>qui ont une catégorie</strong> ;</li>
<li><strong>Q2</strong> — <code>id</code> et <code>date_commande</code> des commandes <strong>non livrées</strong>, avec le
<code>nom</code> et le <code>prenom</code> du client ;</li>
<li><strong>Q3</strong> — le <code>nom</code> des produits (sans doublon) achetés par la cliente
<strong>Alice Durand</strong> ;</li>
<li><strong>Q4</strong> — <code>nom</code>, <code>prenom</code> et <code>nb_commandes</code> des clients ayant passé au
moins une commande, triés par nombre décroissant puis par nom ;</li>
<li><strong>Q5</strong> — <code>libelle</code> et <code>chiffre_affaires</code> (somme de quantité × prix
unitaire) par catégorie, <strong>pour les commandes livrées</strong>, du plus grand
chiffre d&#39;affaires au plus petit ;</li>
<li><strong>Q6</strong> — <code>employe</code> (nom de l&#39;employé) et <code>responsable</code> (nom de son
responsable) ;</li>
<li><strong>Q7</strong> — <code>employe</code> (nom de l&#39;employé) et <code>service</code> (nom de son service) ;</li>
<li><strong>Q8</strong> — <code>nom</code> et <code>prenom</code> des clients (sans doublon) ayant acheté au
moins un produit de la catégorie <strong>« Réseau »</strong>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Q1 : la station d&#39;accueil (sans catégorie) disparaît, c&#39;est le
comportement d&#39;une jointure <strong>interne</strong>.</li>
<li>Q4 : les 3 clients qui n&#39;ont jamais commandé n&#39;apparaissent pas. Pour les
voir avec 0 commande, il faudra une jointure externe (leçon 6).</li>
<li>Q6 : la directrice n&#39;a pas de responsable (<code>id_responsable</code> NULL) : elle
n&#39;apparaît pas comme « employé », seulement comme « responsable ».</li>
<li>Q7 : <code>e.nom</code> et <code>s.nom</code> portent le même nom de colonne, d&#39;où les alias.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`technova`}],code:{starter:`-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   service (id, nom)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Produit et libellé de sa catégorie (nom, libelle)


-- Q2. Commandes non livrées et leur client (id, date_commande, nom, prenom)


-- Q3. Produits achetés par Alice Durand, sans doublon (nom)


-- Q4. Nombre de commandes par client, trié (nom, prenom, nb_commandes)


-- Q5. Chiffre d'affaires des commandes livrées par catégorie (libelle, chiffre_affaires)


-- Q6. Employé et son responsable (employe, responsable)


-- Q7. Employé et son service (employe, service)


-- Q8. Clients ayant acheté un produit « Réseau » (nom, prenom)

`,solution:`-- Q1. Produit et libellé de sa catégorie (nom, libelle)
SELECT p.nom, c.libelle
FROM   produit p
JOIN   categorie c ON p.id_categorie = c.id;

-- Q2. Commandes non livrées et leur client (id, date_commande, nom, prenom)
SELECT c.id, c.date_commande, cl.nom, cl.prenom
FROM   commande c
JOIN   client cl ON c.id_client = cl.id
WHERE  c.statut <> 'livrée';

-- Q3. Produits achetés par Alice Durand, sans doublon (nom)
SELECT DISTINCT p.nom
FROM   client cl
JOIN   commande c        ON c.id_client    = cl.id
JOIN   ligne_commande lc ON lc.id_commande = c.id
JOIN   produit p         ON p.id           = lc.id_produit
WHERE  cl.nom = 'Durand' AND cl.prenom = 'Alice';

-- Q4. Nombre de commandes par client, trié (nom, prenom, nb_commandes)
SELECT   cl.nom, cl.prenom, COUNT(*) AS nb_commandes
FROM     client cl
JOIN     commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom
ORDER BY nb_commandes DESC, cl.nom;

-- Q5. Chiffre d'affaires des commandes livrées par catégorie (libelle, chiffre_affaires)
SELECT   ca.libelle, SUM(lc.quantite * lc.prix_unitaire) AS chiffre_affaires
FROM     categorie ca
JOIN     produit p         ON p.id_categorie = ca.id
JOIN     ligne_commande lc ON lc.id_produit  = p.id
JOIN     commande c        ON c.id           = lc.id_commande
WHERE    c.statut = 'livrée'
GROUP BY ca.id, ca.libelle
ORDER BY chiffre_affaires DESC;

-- Q6. Employé et son responsable (employe, responsable)
SELECT e.nom AS employe, r.nom AS responsable
FROM   employe e
JOIN   employe r ON e.id_responsable = r.id;

-- Q7. Employé et son service (employe, service)
SELECT e.nom AS employe, s.nom AS service
FROM   employe e
JOIN   service s ON e.id_service = s.id;

-- Q8. Clients ayant acheté un produit « Réseau » (nom, prenom)
SELECT DISTINCT cl.nom, cl.prenom
FROM   client cl
JOIN   commande c        ON c.id_client    = cl.id
JOIN   ligne_commande lc ON lc.id_commande = c.id
JOIN   produit p         ON p.id           = lc.id_produit
JOIN   categorie ca      ON ca.id          = p.id_categorie
WHERE  ca.libelle = 'Réseau';
`,tests:`-- @test Q1 : produits et libellé de catégorie
-- @result Q1
-- @test Q2 : commandes non livrées et leur client
-- @result Q2
-- @test Q3 : produits achetés par Alice Durand
-- @result Q3
-- @test Q4 : nombre de commandes par client, trié
-- @result Q4 ordered names
-- @test Q5 : chiffre d'affaires par catégorie
-- @result Q5 ordered names
-- @test Q6 : employé et responsable
-- @result Q6 names
-- @test Q7 : employé et service
-- @result Q7 names
-- @test Q8 : clients ayant acheté du matériel réseau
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