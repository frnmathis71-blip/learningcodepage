var e={summary:{number:9,title:`Récapitulatif : la méthode pour toutes les requêtes`,chapter:`Interroger plusieurs tables`,description:`Une méthode pas à pas pour écrire n'importe quelle requête d'examen, les erreurs à éviter, et un exercice complet sur une nouvelle base.`,concepts:[`sql.methode-requete`],items:[],requires:[`08-operations-ensemblistes-et-division`],estimatedMinutes:60,track:`programmation/sql`,slug:`09-recapitulatif-requetes`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`La médiathèque Les Mots Passants`,exerciseType:`recap`},html:`<h2 id="ce-que-vous-savez-faire">Ce que vous savez faire</h2>
<p>Vous connaissez maintenant tout le <code>SELECT</code> attendu au BTS. Cette leçon
rassemble les notions et propose une <strong>méthode</strong> applicable à n&#39;importe quelle
question, puis un exercice complet sur une <strong>base que vous n&#39;avez jamais
vue</strong> : c&#39;est exactement la situation de l&#39;examen.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SELECT</span>   [<span class="hljs-keyword">DISTINCT</span>] colonnes, calculs, agrégats <span class="hljs-keyword">AS</span> alias
<span class="hljs-keyword">FROM</span>     table1 t1
[<span class="hljs-keyword">LEFT</span>] <span class="hljs-keyword">JOIN</span> table2 t2 <span class="hljs-keyword">ON</span> t2.cle <span class="hljs-operator">=</span> t1.cle_etrangere
<span class="hljs-keyword">WHERE</span>    conditions sur les lignes          <span class="hljs-comment">-- IN, BETWEEN, LIKE, IS NULL, sous-requêtes</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> colonnes de regroupement
<span class="hljs-keyword">HAVING</span>   conditions sur les agrégats
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> colonnes [<span class="hljs-keyword">ASC</span><span class="hljs-operator">|</span><span class="hljs-keyword">DESC</span>]
LIMIT    n;</code></pre>
<h2 id="la-methode-en-6-etapes">La méthode en 6 étapes</h2>
<p><strong>1. Que faut-il afficher ?</strong> Soulignez dans l&#39;énoncé les informations
demandées : ce sont les colonnes du <code>SELECT</code>. Un « nombre de », « total »,
« moyenne » → un agrégat.</p>
<p><strong>2. Où sont ces informations ?</strong> Pour chaque colonne (et chaque condition),
cherchez sa table dans le schéma relationnel.</p>
<p><strong>3. Comment relier ces tables ?</strong> Sur le schéma, suivez le chemin des clés
étrangères. Chaque étape du chemin = un <code>JOIN … ON</code>. Faut-il garder les lignes
sans correspondance (« tous », « même ceux qui… », « jamais ») ? → <code>LEFT JOIN</code>.</p>
<p><strong>4. Quelles lignes garder ?</strong> Les conditions sur les données → <code>WHERE</code>. Une
comparaison à un résultat calculé (moyenne, maximum…) → sous-requête.</p>
<p><strong>5. Faut-il regrouper ?</strong> Le mot « <strong>par</strong> » (par client, par mois…) →
<code>GROUP BY</code>. Une condition sur un agrégat (« plus de 3 commandes ») → <code>HAVING</code>.</p>
<p><strong>6. Comment présenter ?</strong> Tri (<code>ORDER BY</code>), doublons (<code>DISTINCT</code>), noms des
colonnes (<code>AS</code>), limite (<code>LIMIT</code>).</p>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Construisez la requête <strong>progressivement</strong> et exécutez-la à chaque étape :
d&#39;abord le <code>FROM</code> et les <code>JOIN</code> avec <code>SELECT *</code>, puis le <code>WHERE</code>, puis le
regroupement. Une erreur est bien plus facile à trouver dans une requête de
trois lignes que dans une requête de quinze.</p>
</aside>
<h2 id="reperer-la-bonne-technique-d-39-apres-l-39-enonce">Repérer la bonne technique d&#39;après l&#39;énoncé</h2>
<table>
<thead>
<tr>
<th>L&#39;énoncé dit…</th>
<th>Pensez à…</th>
</tr>
</thead>
<tbody><tr>
<td>« la liste <strong>des</strong> villes »</td>
<td><code>DISTINCT</code></td>
</tr>
<tr>
<td>« <strong>sans</strong> e-mail », « non renseigné »</td>
<td><code>IS NULL</code></td>
</tr>
<tr>
<td>« <strong>entre</strong> le … et le … »</td>
<td><code>BETWEEN</code> (bornes comprises)</td>
</tr>
<tr>
<td>« <strong>commence</strong> par », « <strong>contient</strong> »</td>
<td><code>LIKE &#39;x%&#39;</code>, <code>LIKE &#39;%x%&#39;</code></td>
</tr>
<tr>
<td>« le <strong>nombre</strong> de… <strong>par</strong>… »</td>
<td><code>COUNT</code> + <code>GROUP BY</code></td>
</tr>
<tr>
<td>« ayant <strong>plus de</strong> 3 … »</td>
<td><code>HAVING COUNT(*) &gt; 3</code></td>
</tr>
<tr>
<td>« <strong>supérieur à la moyenne</strong> »</td>
<td><code>&gt; (SELECT AVG(…) …)</code></td>
</tr>
<tr>
<td>« le <strong>plus</strong> … », « le <strong>moins</strong> … »</td>
<td><code>= (SELECT MAX/MIN …)</code> ou <code>HAVING … = (SELECT MAX …)</code></td>
</tr>
<tr>
<td>« <strong>tous</strong> les … (y compris…) »</td>
<td><code>LEFT JOIN</code>, <code>COUNT(colonne)</code></td>
</tr>
<tr>
<td>« <strong>jamais</strong> », « <strong>aucun</strong> »</td>
<td><code>NOT EXISTS</code>, <code>NOT IN</code>, <code>LEFT JOIN … IS NULL</code></td>
</tr>
<tr>
<td>« à la fois … <strong>et</strong> … »</td>
<td><code>INTERSECT</code> ou deux <code>IN</code></td>
</tr>
<tr>
<td>« … <strong>mais pas</strong> … »</td>
<td><code>EXCEPT</code> ou <code>NOT IN</code></td>
</tr>
<tr>
<td>« <strong>tous les</strong> produits de … » (division)</td>
<td><code>HAVING COUNT(DISTINCT …) = (SELECT COUNT(*) …)</code></td>
</tr>
</tbody></table>
<h2 id="les-dix-erreurs-les-plus-frequentes">Les dix erreurs les plus fréquentes</h2>
<ol>
<li><code>= NULL</code> au lieu de <code>IS NULL</code>.</li>
<li>Oublier les apostrophes autour d&#39;un texte ou d&#39;une date.</li>
<li><code>AND</code> et <code>OR</code> mélangés sans parenthèses.</li>
<li>Un agrégat dans le <code>WHERE</code> (il faut <code>HAVING</code> ou une sous-requête).</li>
<li>Une colonne affichée qui n&#39;est ni dans le <code>GROUP BY</code> ni dans un agrégat.</li>
<li>Une condition de jointure oubliée (résultat énorme) ou fausse.</li>
<li>Une colonne ambiguë non préfixée (<code>id</code>, <code>nom</code>).</li>
<li><code>COUNT(*)</code> avec un <code>LEFT JOIN</code> (compte 1 au lieu de 0).</li>
<li>Une condition sur la table de droite d&#39;un <code>LEFT JOIN</code> placée dans le
<code>WHERE</code>.</li>
<li><code>NOT IN</code> sur une sous-requête qui peut renvoyer NULL.</li>
</ol>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Le correcteur lit votre requête <strong>sans l&#39;exécuter</strong>. Présentez-la proprement
(une clause par ligne, alias clairs, mots-clés en majuscules) : une requête
lisible avec une petite erreur rapporte plus de points qu&#39;une ligne
illisible.</p>
</aside>
<h2 id="la-base-de-l-39-exercice-la-mediatheque">La base de l&#39;exercice : la médiathèque</h2>
<p>Une médiathèque municipale gère ses livres et ses prêts :</p>
<div class="mld"><p>auteur (<u>id</u>, nom, prenom, nationalite)<br>
livre (<u>id</u>, titre, annee, genre, nb_pages, #id_auteur)<br>
adherent (<u>id</u>, nom, prenom, ville, date_adhesion, cotisation)<br>
emprunt (<u>id</u>, #id_livre, #id_adherent, date_emprunt, date_retour_prevue, date_retour)</p>
</div><p><code>date_retour</code> vaut <strong>NULL</strong> tant que le livre n&#39;a pas été rendu. Avant de
commencer l&#39;exercice, prenez cinq minutes pour <strong>explorer</strong> la base
(<code>SELECT * FROM …</code> sur chaque table) : à l&#39;examen aussi, comprendre les
données avant d&#39;écrire est du temps gagné.</p>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Méthode : colonnes → tables → chemin de jointure → filtres → regroupement
→ présentation.</li>
<li>Construisez et testez la requête par étapes.</li>
<li>Les mots de l&#39;énoncé indiquent la technique (tableau ci-dessus).</li>
</ul>
</aside>
`,exercise:{number:9,title:`La médiathèque Les Mots Passants`,type:`recap`,hints:[`<p>Q4 : emprunt en cours = <code>date_retour IS NULL</code>. Q5 : <code>DATEDIFF(e.date_retour, e.date_retour_prevue) AS jours_retard</code> avec <code>WHERE e.date_retour &gt; e.date_retour_prevue</code>.</p>
`,`<p>Q3 : <code>LEFT JOIN</code> et <code>COUNT(e.id)</code>. Q8 : comptez les emprunts par auteur
(auteur → livre → emprunt), puis gardez ceux dont le nombre est égal au
maximum (table dérivée).</p>
`,`<p>Q9 : division, <code>HAVING COUNT(DISTINCT e.id_livre) = (SELECT COUNT(*) FROM livre l JOIN auteur au … WHERE au.nom = &#39;Vargas&#39;)</code>. Q10 : <code>WHERE ville = &#39;Rennes&#39; AND NOT EXISTS (SELECT * FROM emprunt e WHERE e.id_adherent = a.id AND e.date_retour IS NULL)</code>.</p>
`],storyHtml:`<p>La médiathèque de votre ville informatise enfin ses prêts. La directrice a
besoin d&#39;une série de requêtes pour son rapport annuel et pour relancer les
retardataires. La base est <strong>nouvelle pour vous</strong> : explorez-la d&#39;abord.</p>
`,instructionsHtml:`<p>Schéma : <code>auteur (id, nom, prenom, nationalite)</code>, <code>livre (id, titre, annee, genre, nb_pages, #id_auteur)</code>, <code>adherent (id, nom, prenom, ville, date_adhesion, cotisation)</code>, <code>emprunt (id, #id_livre, #id_adherent, date_emprunt, date_retour_prevue, date_retour)</code>.</p>
<ol>
<li><strong>Q1</strong> — <code>titre</code> et <code>annee</code> des livres de <strong>science-fiction</strong>, du plus
ancien au plus récent ;</li>
<li><strong>Q2</strong> — <code>titre</code> et <code>auteur</code> (prénom, espace, nom de l&#39;auteur) des livres
d&#39;auteurs de nationalité <strong>française</strong> ;</li>
<li><strong>Q3</strong> — <code>nom</code>, <code>prenom</code> et <code>nb_emprunts</code> de <strong>tous</strong> les adhérents, du
plus grand nombre au plus petit, puis par nom ;</li>
<li><strong>Q4</strong> — <code>titre</code>, <code>nom</code> (de l&#39;adhérent) et <code>date_retour_prevue</code> des livres
<strong>actuellement empruntés</strong>, par date de retour prévue croissante ;</li>
<li><strong>Q5</strong> — <code>titre</code>, <code>nom</code> (de l&#39;adhérent) et <code>jours_retard</code> (nombre de jours
entre le retour prévu et le retour réel) des emprunts <strong>rendus en
retard</strong> ;</li>
<li><strong>Q6</strong> — <code>titre</code> des livres <strong>jamais empruntés</strong> ;</li>
<li><strong>Q7</strong> — <code>genre</code>, <code>nb_livres</code> et <code>pages_moyennes</code> (arrondi à l&#39;unité) des
genres comptant <strong>au moins 3</strong> livres ;</li>
<li><strong>Q8</strong> — <code>nom</code> et <code>nb_emprunts</code> du ou des auteurs dont les livres ont été
<strong>le plus empruntés</strong> ;</li>
<li><strong>Q9</strong> — <code>nom</code> et <code>prenom</code> des adhérents ayant emprunté <strong>tous</strong> les
livres de l&#39;autrice <strong>Fred Vargas</strong> ;</li>
<li><strong>Q10</strong> — <code>nom</code> et <code>prenom</code> des adhérents <strong>de Rennes</strong> qui n&#39;ont
<strong>aucun</strong> emprunt en cours.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Q2 : <code>CONCAT(au.prenom, &#39; &#39;, au.nom) AS auteur</code>.</li>
<li>Q3 : Adam Mercier et Raphaël Legrand apparaissent avec 0 emprunt grâce au
<code>LEFT JOIN</code> et à <code>COUNT(e.id)</code>.</li>
<li>Q8 : trois auteurs sont ex æquo (3 emprunts chacun) ; <code>LIMIT 1</code> n&#39;en
afficherait qu&#39;un.</li>
<li>Q10 : un <code>LEFT JOIN emprunt … AND e.date_retour IS NULL</code> suivi de
<code>WHERE e.id IS NULL</code> est aussi correct.</li>
</ul>
`,solutionAfterAttempts:4,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}],database:`mediatheque`}],code:{starter:`-- Médiathèque :
--   auteur (id, nom, prenom, nationalite)
--   livre (id, titre, annee, genre, nb_pages, #id_auteur)
--   adherent (id, nom, prenom, ville, date_adhesion, cotisation)
--   emprunt (id, #id_livre, #id_adherent, date_emprunt, date_retour_prevue, date_retour)

-- Explorez d'abord la base, par exemple :
SELECT * FROM emprunt;

-- Q1. Livres de science-fiction, du plus ancien au plus récent (titre, annee)


-- Q2. Livres d'auteurs français (titre, auteur)


-- Q3. Nombre d'emprunts de tous les adhérents, trié (nom, prenom, nb_emprunts)


-- Q4. Livres actuellement empruntés (titre, nom, date_retour_prevue)


-- Q5. Emprunts rendus en retard (titre, nom, jours_retard)


-- Q6. Livres jamais empruntés (titre)


-- Q7. Genres d'au moins 3 livres (genre, nb_livres, pages_moyennes)


-- Q8. Auteur(s) le(s) plus emprunté(s) (nom, nb_emprunts)


-- Q9. Adhérents ayant emprunté tous les livres de Fred Vargas (nom, prenom)


-- Q10. Adhérents de Rennes sans emprunt en cours (nom, prenom)

`,solution:`-- Q1. Livres de science-fiction, du plus ancien au plus récent (titre, annee)
SELECT titre, annee FROM livre WHERE genre = 'science-fiction' ORDER BY annee;

-- Q2. Livres d'auteurs français (titre, auteur)
SELECT l.titre, CONCAT(au.prenom, ' ', au.nom) AS auteur
FROM   livre l
JOIN   auteur au ON au.id = l.id_auteur
WHERE  au.nationalite = 'française';

-- Q3. Nombre d'emprunts de tous les adhérents, trié (nom, prenom, nb_emprunts)
SELECT   a.nom, a.prenom, COUNT(e.id) AS nb_emprunts
FROM     adherent a
LEFT JOIN emprunt e ON e.id_adherent = a.id
GROUP BY a.id, a.nom, a.prenom
ORDER BY nb_emprunts DESC, a.nom;

-- Q4. Livres actuellement empruntés (titre, nom, date_retour_prevue)
SELECT   l.titre, a.nom, e.date_retour_prevue
FROM     emprunt e
JOIN     livre l    ON l.id = e.id_livre
JOIN     adherent a ON a.id = e.id_adherent
WHERE    e.date_retour IS NULL
ORDER BY e.date_retour_prevue;

-- Q5. Emprunts rendus en retard (titre, nom, jours_retard)
SELECT l.titre, a.nom, DATEDIFF(e.date_retour, e.date_retour_prevue) AS jours_retard
FROM   emprunt e
JOIN   livre l    ON l.id = e.id_livre
JOIN   adherent a ON a.id = e.id_adherent
WHERE  e.date_retour > e.date_retour_prevue;

-- Q6. Livres jamais empruntés (titre)
SELECT l.titre FROM livre l
WHERE  NOT EXISTS (SELECT * FROM emprunt e WHERE e.id_livre = l.id);

-- Q7. Genres d'au moins 3 livres (genre, nb_livres, pages_moyennes)
SELECT   genre, COUNT(*) AS nb_livres, ROUND(AVG(nb_pages)) AS pages_moyennes
FROM     livre
GROUP BY genre
HAVING   COUNT(*) >= 3;

-- Q8. Auteur(s) le(s) plus emprunté(s) (nom, nb_emprunts)
SELECT   au.nom, COUNT(*) AS nb_emprunts
FROM     auteur au
JOIN     livre l   ON l.id_auteur = au.id
JOIN     emprunt e ON e.id_livre  = l.id
GROUP BY au.id, au.nom
HAVING   COUNT(*) = (SELECT MAX(nb)
                     FROM   (SELECT COUNT(*) AS nb
                             FROM   livre l2
                             JOIN   emprunt e2 ON e2.id_livre = l2.id
                             GROUP  BY l2.id_auteur) AS t);

-- Q9. Adhérents ayant emprunté tous les livres de Fred Vargas (nom, prenom)
SELECT   a.nom, a.prenom
FROM     adherent a
JOIN     emprunt e ON e.id_adherent = a.id
JOIN     livre l   ON l.id = e.id_livre
JOIN     auteur au ON au.id = l.id_auteur
WHERE    au.nom = 'Vargas' AND au.prenom = 'Fred'
GROUP BY a.id, a.nom, a.prenom
HAVING   COUNT(DISTINCT l.id) = (SELECT COUNT(*) FROM livre l2
                                 JOIN auteur au2 ON au2.id = l2.id_auteur
                                 WHERE au2.nom = 'Vargas' AND au2.prenom = 'Fred');

-- Q10. Adhérents de Rennes sans emprunt en cours (nom, prenom)
SELECT a.nom, a.prenom
FROM   adherent a
WHERE  a.ville = 'Rennes'
  AND  NOT EXISTS (SELECT * FROM emprunt e
                   WHERE e.id_adherent = a.id AND e.date_retour IS NULL);
`,tests:`-- @test Q1 : livres de science-fiction triés par année
-- @result Q1 ordered
-- @test Q2 : livres d'auteurs français
-- @result Q2 names
-- @test Q3 : nombre d'emprunts de tous les adhérents
-- @result Q3 ordered names
-- @test Q4 : livres actuellement empruntés
-- @result Q4 ordered
-- @test Q5 : emprunts rendus en retard
-- @result Q5 names
-- @test Q6 : livres jamais empruntés
-- @result Q6
-- @test Q7 : genres d'au moins 3 livres
-- @result Q7 names
-- @test Q8 : auteur(s) le(s) plus emprunté(s)
-- @result Q8 names
-- @test Q9 : division, tous les livres de Fred Vargas
-- @result Q9
-- @test Q10 : adhérents de Rennes sans emprunt en cours
-- @result Q10
`,files:[{name:`mediatheque.sql`,content:`-- ════════════════════════════════════════════════════════════════════════
--  Médiathèque municipale « Les Mots Passants »
--
--  auteur (id, nom, prenom, nationalite)
--  livre (id, titre, annee, genre, nb_pages, #id_auteur)
--  adherent (id, nom, prenom, ville, date_adhesion, cotisation)
--  emprunt (id, #id_livre, #id_adherent, date_emprunt, date_retour_prevue, date_retour)
--     date_retour vaut NULL tant que le livre n'est pas rendu.
-- ════════════════════════════════════════════════════════════════════════

CREATE TABLE auteur (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50),
  nationalite VARCHAR(30)
);

CREATE TABLE livre (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(120) NOT NULL,
  annee INT,
  genre VARCHAR(30) NOT NULL,
  nb_pages INT,
  id_auteur INT NOT NULL,
  FOREIGN KEY (id_auteur) REFERENCES auteur(id)
);

CREATE TABLE adherent (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  ville VARCHAR(50) NOT NULL,
  date_adhesion DATE NOT NULL,
  cotisation DECIMAL(5,2) NOT NULL DEFAULT 15.00
);

CREATE TABLE emprunt (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_livre INT NOT NULL,
  id_adherent INT NOT NULL,
  date_emprunt DATE NOT NULL,
  date_retour_prevue DATE NOT NULL,
  date_retour DATE,
  FOREIGN KEY (id_livre) REFERENCES livre(id),
  FOREIGN KEY (id_adherent) REFERENCES adherent(id)
);

INSERT INTO auteur (id, nom, prenom, nationalite) VALUES
  (1, 'Hugo', 'Victor', 'française'),
  (2, 'Camus', 'Albert', 'française'),
  (3, 'Orwell', 'George', 'britannique'),
  (4, 'Christie', 'Agatha', 'britannique'),
  (5, 'Murakami', 'Haruki', 'japonaise'),
  (6, 'Vargas', 'Fred', 'française'),
  (7, 'Asimov', 'Isaac', 'américaine'),
  (8, 'Ernaux', 'Annie', 'française');

INSERT INTO livre (id, titre, annee, genre, nb_pages, id_auteur) VALUES
  (1, 'Les Misérables', 1862, 'roman', 1900, 1),
  (2, 'Notre-Dame de Paris', 1831, 'roman', 940, 1),
  (3, 'L''Étranger', 1942, 'roman', 185, 2),
  (4, 'La Peste', 1947, 'roman', 336, 2),
  (5, '1984', 1949, 'science-fiction', 438, 3),
  (6, 'La Ferme des animaux', 1945, 'roman', 150, 3),
  (7, 'Le Crime de l''Orient-Express', 1934, 'policier', 256, 4),
  (8, 'Dix petits nègres', 1939, 'policier', 224, 4),
  (9, 'Kafka sur le rivage', 2002, 'roman', 640, 5),
  (10, 'L''Homme à l''envers', 1999, 'policier', 448, 6),
  (11, 'Pars vite et reviens tard', 2001, 'policier', 352, 6),
  (12, 'Fondation', 1951, 'science-fiction', 416, 7),
  (13, 'Les Robots', 1950, 'science-fiction', 320, 7),
  (14, 'Les Années', 2008, 'récit', 256, 8),
  (15, 'Le Dernier Jour d''un condamné', 1829, 'roman', 120, 1);

INSERT INTO adherent (id, nom, prenom, ville, date_adhesion, cotisation) VALUES
  (1, 'Lambert', 'Zoé', 'Rennes', '2023-09-12', 15.00),
  (2, 'Faure', 'Noah', 'Rennes', '2024-01-20', 15.00),
  (3, 'Rousseau', 'Jade', 'Cesson-Sévigné', '2024-03-02', 20.00),
  (4, 'Mercier', 'Adam', 'Rennes', '2024-06-15', 0.00),
  (5, 'Blanchard', 'Lou', 'Bruz', '2025-01-08', 20.00),
  (6, 'Bonnet', 'Gabriel', 'Rennes', '2025-02-27', 15.00),
  (7, 'François', 'Rose', 'Bruz', '2025-05-30', 20.00),
  (8, 'Legrand', 'Raphaël', 'Rennes', '2025-10-04', 0.00);

INSERT INTO emprunt (id, id_livre, id_adherent, date_emprunt, date_retour_prevue, date_retour) VALUES
  (1, 5, 1, '2025-09-01', '2025-09-22', '2025-09-18'),
  (2, 7, 1, '2025-09-18', '2025-10-09', '2025-10-12'),
  (3, 3, 2, '2025-10-02', '2025-10-23', '2025-10-20'),
  (4, 12, 3, '2025-10-15', '2025-11-05', '2025-11-03'),
  (5, 5, 2, '2025-11-04', '2025-11-25', '2025-11-30'),
  (6, 9, 5, '2025-11-20', '2025-12-11', '2025-12-10'),
  (7, 10, 1, '2025-12-01', '2025-12-22', '2025-12-20'),
  (8, 14, 6, '2026-01-10', '2026-01-31', '2026-01-28'),
  (9, 1, 3, '2026-01-15', '2026-02-05', '2026-02-20'),
  (10, 7, 5, '2026-02-02', '2026-02-23', '2026-02-21'),
  (11, 13, 7, '2026-02-14', '2026-03-07', NULL),
  (12, 5, 6, '2026-02-20', '2026-03-13', NULL),
  (13, 11, 1, '2026-03-01', '2026-03-22', NULL),
  (14, 4, 2, '2026-03-03', '2026-03-24', '2026-03-15'),
  (15, 8, 5, '2026-03-05', '2026-03-26', NULL),
  (16, 12, 2, '2026-03-08', '2026-03-29', NULL);
`}],page:null},data:null}};export{e as default};