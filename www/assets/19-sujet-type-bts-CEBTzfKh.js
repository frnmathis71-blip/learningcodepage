var e={summary:{number:19,title:`Sujet type BTS et fiche mémo`,chapter:`Bilan`,description:`Comment le SQL est évalué au BTS SIO SLAM, la méthode pour un sujet complet, une fiche mémo de toute la syntaxe, et une étude de cas d'entraînement.`,concepts:[`sql.methode-examen`],items:[],requires:[`18-sql-dans-une-application-pdo`],estimatedMinutes:90,track:`programmation/sql`,slug:`19-sujet-type-bts`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`Étude de cas : VéloCité`,exerciseType:`recap`},html:`<h2 id="le-sql-au-bts-sio-option-slam">Le SQL au BTS SIO option SLAM</h2>
<p>Les bases de données sont au cœur de l&#39;option SLAM. Vous serez évalué :</p>
<ul>
<li><strong>à l&#39;écrit</strong>, sur une <strong>étude de cas</strong> : un contexte d&#39;entreprise, un
schéma relationnel, et des questions de modélisation, de requêtes, de
programmation (déclencheur, procédure) et de <strong>cybersécurité</strong> (droits,
injections, données personnelles) ;</li>
<li><strong>en pratique</strong>, à travers vos <strong>réalisations professionnelles</strong> : la base
de données de vos projets (conception, script de création, requêtes de
l&#39;application, sécurité de l&#39;accès aux données), que vous devez pouvoir
expliquer et justifier.</li>
</ul>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Les modalités précises (durée, coefficients, numéros d&#39;épreuves) sont fixées
par le référentiel du diplôme : vérifiez-les auprès de votre établissement,
et entraînez-vous sur les <strong>sujets des sessions précédentes</strong>, faciles à
trouver. Cette leçon porte sur les <strong>compétences</strong> qu&#39;ils évaluent.</p>
</aside>
<h2 id="ce-qu-39-il-faut-savoir-faire-autoevaluation">Ce qu&#39;il faut savoir faire (autoévaluation)</h2>
<table>
<thead>
<tr>
<th>Compétence</th>
<th>Leçons</th>
<th>Je sais…</th>
</tr>
</thead>
<tbody><tr>
<td>Lire un schéma relationnel, identifier clés primaires et étrangères</td>
<td>1, 10</td>
<td>☐</td>
</tr>
<tr>
<td>Écrire un <code>SELECT</code> avec filtres, tri, calculs, fonctions</td>
<td>2, 3</td>
<td>☐</td>
</tr>
<tr>
<td>Compter, regrouper (<code>GROUP BY</code>), filtrer les groupes (<code>HAVING</code>)</td>
<td>4</td>
<td>☐</td>
</tr>
<tr>
<td>Joindre plusieurs tables, auto-jointure, jointure externe</td>
<td>5, 6</td>
<td>☐</td>
</tr>
<tr>
<td>Utiliser une sous-requête (<code>IN</code>, <code>EXISTS</code>, corrélée, table dérivée)</td>
<td>7</td>
<td>☐</td>
</tr>
<tr>
<td>Opérations ensemblistes et division (« tous les… »)</td>
<td>8</td>
<td>☐</td>
</tr>
<tr>
<td>Construire un MCD, le traduire en schéma relationnel, normaliser</td>
<td>10</td>
<td>☐</td>
</tr>
<tr>
<td>Écrire un <code>CREATE TABLE</code> complet avec toutes les contraintes</td>
<td>11</td>
<td>☐</td>
</tr>
<tr>
<td><code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code> (avec sous-requête)</td>
<td>12</td>
<td>☐</td>
</tr>
<tr>
<td>Créer une vue, choisir un index</td>
<td>13</td>
<td>☐</td>
</tr>
<tr>
<td>Expliquer et écrire une transaction (ACID)</td>
<td>14</td>
<td>☐</td>
</tr>
<tr>
<td>Écrire un déclencheur (<code>BEFORE</code> / <code>AFTER</code>, <code>NEW</code> / <code>OLD</code>, <code>SIGNAL</code>)</td>
<td>15</td>
<td>☐</td>
</tr>
<tr>
<td>Écrire une procédure ou une fonction stockée simple</td>
<td>16</td>
<td>☐</td>
</tr>
<tr>
<td>Gérer les utilisateurs et les droits (<code>GRANT</code> / <code>REVOKE</code>)</td>
<td>17</td>
<td>☐</td>
</tr>
<tr>
<td>Repérer et corriger une injection SQL (PDO, requêtes préparées)</td>
<td>18</td>
<td>☐</td>
</tr>
</tbody></table>
<h2 id="methode-pour-une-etude-de-cas">Méthode pour une étude de cas</h2>
<ol>
<li><strong>Lisez tout le contexte</strong> et le schéma avant la première question. Notez
sur le schéma, au crayon, les liens entre tables (flèches clé étrangère →
clé primaire).</li>
<li><strong>Repérez les données particulières</strong> : colonnes qui peuvent être NULL
(« date de retour », « station d&#39;arrivée »), valeurs possibles d&#39;un état,
clés composées.</li>
<li>Pour chaque requête, appliquez la <strong>méthode en 6 étapes</strong> (leçon 9) :
colonnes → tables → jointures → filtres → regroupement → présentation.</li>
<li>Pour chaque <strong>règle de gestion</strong> à garantir, choisissez l&#39;outil :
contrainte (<code>NOT NULL</code>, <code>UNIQUE</code>, <code>CHECK</code>, clé étrangère) si elle porte sur
<strong>une ligne</strong> ; <strong>déclencheur</strong> si elle dépend d&#39;<strong>autres lignes ou
d&#39;autres tables</strong> ; <strong>transaction</strong> si plusieurs opérations doivent réussir
<strong>ensemble</strong>.</li>
<li><strong>Relisez</strong> chaque requête : virgules, apostrophes, <code>IS NULL</code>, <code>GROUP BY</code>
complet, conditions de jointure, <code>;</code> final.</li>
<li><strong>Justifiez</strong> quand on vous le demande, en une ou deux phrases précises :
« une location peut être en cours, donc <code>id_station_arrivee</code> peut être
NULL : on utilise une jointure externe ».</li>
</ol>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Une réponse partielle mais <strong>lisible</strong> rapporte des points. Si vous bloquez
sur une sous-requête, écrivez la requête principale et décrivez en
commentaire ce que la sous-requête doit renvoyer.</p>
</aside>
<h2 id="fiche-memo">Fiche mémo</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- ═════ Interroger ═════</span>
<span class="hljs-keyword">SELECT</span>   [<span class="hljs-keyword">DISTINCT</span>] t1.col, f(col) <span class="hljs-keyword">AS</span> alias, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb
<span class="hljs-keyword">FROM</span>     table1 t1
[<span class="hljs-keyword">LEFT</span>] <span class="hljs-keyword">JOIN</span> table2 t2 <span class="hljs-keyword">ON</span> t2.id <span class="hljs-operator">=</span> t1.id_table2
<span class="hljs-keyword">WHERE</span>    cond <span class="hljs-keyword">AND</span> (cond <span class="hljs-keyword">OR</span> cond)     <span class="hljs-comment">-- = &lt;&gt; &lt; &gt; BETWEEN IN LIKE IS NULL EXISTS</span>
<span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> t1.col
<span class="hljs-keyword">HAVING</span>   <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-operator">&gt;</span> <span class="hljs-number">1</span>
<span class="hljs-keyword">ORDER</span> <span class="hljs-keyword">BY</span> nb <span class="hljs-keyword">DESC</span>, t1.col
LIMIT    <span class="hljs-number">10</span>;

<span class="hljs-comment">-- Sous-requêtes</span>
<span class="hljs-keyword">WHERE</span> prix <span class="hljs-operator">&gt;</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-built_in">AVG</span>(prix) <span class="hljs-keyword">FROM</span> produit)
<span class="hljs-keyword">WHERE</span> id <span class="hljs-keyword">IN</span> (<span class="hljs-keyword">SELECT</span> id_client <span class="hljs-keyword">FROM</span> commande)
<span class="hljs-keyword">WHERE</span> <span class="hljs-keyword">NOT</span> <span class="hljs-keyword">EXISTS</span> (<span class="hljs-keyword">SELECT</span> <span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> commande c <span class="hljs-keyword">WHERE</span> c.id_client <span class="hljs-operator">=</span> cl.id)
<span class="hljs-keyword">FROM</span> (<span class="hljs-keyword">SELECT</span> id_client, <span class="hljs-built_in">COUNT</span>(<span class="hljs-operator">*</span>) <span class="hljs-keyword">AS</span> nb <span class="hljs-keyword">FROM</span> commande <span class="hljs-keyword">GROUP</span> <span class="hljs-keyword">BY</span> id_client) <span class="hljs-keyword">AS</span> t

<span class="hljs-comment">-- Ensembles</span>
<span class="hljs-keyword">SELECT</span> … <span class="hljs-keyword">UNION</span> [<span class="hljs-keyword">ALL</span>] <span class="hljs-keyword">SELECT</span> … ;   <span class="hljs-keyword">INTERSECT</span> ;   <span class="hljs-keyword">EXCEPT</span>

<span class="hljs-comment">-- ═════ Structure ═════</span>
<span class="hljs-keyword">CREATE TABLE</span> t (
  id     <span class="hljs-type">INT</span> AUTO_INCREMENT <span class="hljs-keyword">PRIMARY KEY</span>,
  libelle <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">50</span>) <span class="hljs-keyword">NOT NULL</span> <span class="hljs-keyword">UNIQUE</span>,
  prix   <span class="hljs-type">DECIMAL</span>(<span class="hljs-number">8</span>,<span class="hljs-number">2</span>) <span class="hljs-keyword">NOT NULL</span> <span class="hljs-keyword">DEFAULT</span> <span class="hljs-number">0</span> <span class="hljs-keyword">CHECK</span> (prix <span class="hljs-operator">&gt;=</span> <span class="hljs-number">0</span>),
  id_x   <span class="hljs-type">INT</span> <span class="hljs-keyword">NOT NULL</span>,
  <span class="hljs-keyword">FOREIGN KEY</span> (id_x) <span class="hljs-keyword">REFERENCES</span> x(id) [<span class="hljs-keyword">ON</span> <span class="hljs-keyword">DELETE</span> CASCADE]
);
<span class="hljs-keyword">ALTER TABLE</span> t <span class="hljs-keyword">ADD</span> col TYPE;   <span class="hljs-keyword">ALTER TABLE</span> t <span class="hljs-keyword">DROP</span> <span class="hljs-keyword">COLUMN</span> col;   <span class="hljs-keyword">DROP</span> <span class="hljs-keyword">TABLE</span> t;
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">VIEW</span> v <span class="hljs-keyword">AS</span> <span class="hljs-keyword">SELECT</span> … ;   <span class="hljs-keyword">CREATE</span> [<span class="hljs-keyword">UNIQUE</span>] INDEX idx <span class="hljs-keyword">ON</span> t (col);

<span class="hljs-comment">-- ═════ Données ═════</span>
<span class="hljs-keyword">INSERT INTO</span> t (c1, c2) <span class="hljs-keyword">VALUES</span> (v1, v2), (v3, v4);
<span class="hljs-keyword">INSERT INTO</span> t (c1, c2) <span class="hljs-keyword">SELECT</span> … ;
<span class="hljs-keyword">UPDATE</span> t <span class="hljs-keyword">SET</span> c1 <span class="hljs-operator">=</span> v1 <span class="hljs-keyword">WHERE</span> … ;
<span class="hljs-keyword">DELETE</span> <span class="hljs-keyword">FROM</span> t <span class="hljs-keyword">WHERE</span> … ;

<span class="hljs-comment">-- ═════ Transactions ═════</span>
<span class="hljs-keyword">START</span> TRANSACTION;  …  <span class="hljs-keyword">COMMIT</span>;   <span class="hljs-comment">-- ou ROLLBACK;   SAVEPOINT s; ROLLBACK TO s;</span>

<span class="hljs-comment">-- ═════ Déclencheur (MySQL) ═════</span>
DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">TRIGGER</span> trg BEFORE <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> t <span class="hljs-keyword">FOR</span> <span class="hljs-keyword">EACH</span> <span class="hljs-type">ROW</span>
<span class="hljs-keyword">BEGIN</span>
  IF NEW.col <span class="hljs-operator">&lt;</span> <span class="hljs-number">0</span> <span class="hljs-keyword">THEN</span>
    SIGNAL <span class="hljs-keyword">SQLSTATE</span> <span class="hljs-string">&#x27;45000&#x27;</span> <span class="hljs-keyword">SET</span> MESSAGE_TEXT <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Message&#x27;</span>;
  <span class="hljs-keyword">END</span> IF;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;

<span class="hljs-comment">-- ═════ Procédure et fonction (MySQL) ═════</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">PROCEDURE</span> p(<span class="hljs-keyword">IN</span> a <span class="hljs-type">INT</span>, <span class="hljs-keyword">OUT</span> b <span class="hljs-type">INT</span>) <span class="hljs-keyword">BEGIN</span> <span class="hljs-keyword">DECLARE</span> v <span class="hljs-type">INT</span>; <span class="hljs-keyword">SELECT</span> … <span class="hljs-keyword">INTO</span> v …; <span class="hljs-keyword">END</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">FUNCTION</span> f(a <span class="hljs-type">INT</span>) <span class="hljs-keyword">RETURNS</span> <span class="hljs-type">INT</span> <span class="hljs-keyword">DETERMINISTIC</span> <span class="hljs-keyword">BEGIN</span> <span class="hljs-keyword">RETURN</span> a <span class="hljs-operator">*</span> <span class="hljs-number">2</span>; <span class="hljs-keyword">END</span>
<span class="hljs-keyword">CALL</span> p(<span class="hljs-number">1</span>, <span class="hljs-variable">@b</span>);   <span class="hljs-keyword">SELECT</span> f(<span class="hljs-number">3</span>);

<span class="hljs-comment">-- ═════ Droits ═════</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">USER</span> <span class="hljs-string">&#x27;app&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span> IDENTIFIED <span class="hljs-keyword">BY</span> <span class="hljs-string">&#x27;…&#x27;</span>;
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">SELECT</span>, <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> base.table <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;app&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;
<span class="hljs-keyword">REVOKE</span> <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> base.table <span class="hljs-keyword">FROM</span> <span class="hljs-string">&#x27;app&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;</code></pre>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-comment">// ═════ PHP / PDO ═════</span>
<span class="hljs-variable">$stmt</span> = <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">prepare</span>(<span class="hljs-string">&#x27;SELECT * FROM client WHERE email = :email&#x27;</span>);
<span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">execute</span>([<span class="hljs-string">&#x27;email&#x27;</span> =&gt; <span class="hljs-variable">$email</span>]);
<span class="hljs-variable">$client</span> = <span class="hljs-variable">$stmt</span>-&gt;<span class="hljs-title function_ invoke__">fetch</span>();</code></pre>
<h2 id="l-39-etude-de-cas-d-39-entrainement-velocite">L&#39;étude de cas d&#39;entraînement : VéloCité</h2>
<p>L&#39;agence VéloCité (que vous avez modélisée à la leçon 10) a mis en service
sa base de données :</p>
<div class="mld"><p>station (<u>id</u>, nom, adresse, capacite)<br>
velo (<u>id</u>, numero, modele, electrique, etat, km, #id_station)<br>
abonne (<u>id</u>, nom, prenom, email, formule, date_inscription)<br>
location (<u>id</u>, #id_velo, #id_abonne, #id_station_depart, #id_station_arrivee, date_location, duree_min, montant)</p>
</div><ul>
<li><code>velo.etat</code> vaut <code>&#39;disponible&#39;</code>, <code>&#39;loué&#39;</code> ou <code>&#39;maintenance&#39;</code> ;
<code>velo.electrique</code> vaut <code>TRUE</code> ou <code>FALSE</code> ;</li>
<li><code>location.id_station_depart</code> et <code>location.id_station_arrivee</code> font <strong>toutes
les deux</strong> référence à <code>station.id</code> ;</li>
<li>tant qu&#39;une location est en cours, <code>id_station_arrivee</code>, <code>duree_min</code> et
<code>montant</code> valent NULL.</li>
</ul>
<p>Prévoyez <strong>1 h 30</strong> sans regarder le cours, comme à l&#39;examen ; utilisez la
fiche mémo seulement si vous bloquez. Les questions couvrent tout le
parcours : requêtes, structure, données, déclencheurs et vue.</p>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>Lisez le contexte et le schéma en entier avant d&#39;écrire.</li>
<li>Requêtes : méthode en 6 étapes. Règles de gestion : contrainte,
déclencheur ou transaction selon leur portée.</li>
<li>Présentez proprement, justifiez en une phrase, relisez la syntaxe.</li>
<li>Entraînez-vous sur les sujets des sessions précédentes.</li>
</ul>
</aside>
`,exercise:{number:19,title:`Étude de cas : VéloCité`,type:`recap`,hints:[`<p>Q2 et Q10 : « chaque station, y compris 0 » → <code>station LEFT JOIN …</code> et
<code>COUNT(colonne_de_droite)</code>. Pour Q10, la condition sur l&#39;état va dans le
<code>ON</code> du <code>LEFT JOIN</code>.</p>
`,`<p>Q3 : <code>MONTH(date_location) AS mois</code>, <code>SUM(montant)</code>, <code>GROUP BY</code> sur le mois.
Q4 : <code>NOT EXISTS</code> sur les locations de l&#39;abonné jointes aux vélos
électriques. Q5 : <code>HAVING COUNT(*) = (SELECT MAX(nb) FROM (…) AS t)</code>.</p>
`,`<p>Q8 : <code>BEFORE INSERT ON location FOR EACH ROW WHEN (SELECT etat FROM velo WHERE id = NEW.id_velo) &lt;&gt; &#39;disponible&#39; BEGIN SELECT RAISE(ABORT, &#39;Vélo indisponible&#39;); END;</code>. Q9 : <code>AFTER INSERT</code>, puis un <code>UPDATE velo … WHERE id = NEW.id_velo</code>.</p>
`],storyHtml:`<p><strong>VéloCité</strong> gère des vélos en libre-service répartis dans cinq stations.
Vous êtes développeur ou développeuse dans l&#39;ESN chargée de faire évoluer
son application. Le responsable du projet vous transmet une série de
demandes, des statistiques jusqu&#39;aux règles automatiques de location.</p>
`,instructionsHtml:`<p>Exécutez les questions <strong>dans l&#39;ordre</strong>. Les déclencheurs s&#39;écrivent avec la
syntaxe SQLite (<code>WHEN</code>, <code>RAISE</code>) ; l&#39;équivalent MySQL est donné dans la
correction.</p>
<p><strong>Partie A — Interroger la base</strong></p>
<ol>
<li><strong>Q1</strong> — <code>numero</code> et <code>modele</code> des vélos <strong>électriques disponibles</strong> à la
station <strong>« Gare »</strong> ;</li>
<li><strong>Q2</strong> — <code>nom</code> de <strong>chaque</strong> station et <code>nb_departs</code> (nombre de locations
parties de cette station, 0 si aucune), du plus grand nombre au plus
petit, puis par nom ;</li>
<li><strong>Q3</strong> — <code>mois</code> (numéro) et <code>chiffre_affaires</code> (somme des montants) de
chaque mois de <strong>2026</strong>, par mois croissant ;</li>
<li><strong>Q4</strong> — <code>nom</code> et <code>prenom</code> des abonnés qui n&#39;ont <strong>jamais loué de vélo
électrique</strong> ;</li>
<li><strong>Q5</strong> — <code>numero</code> et <code>nb_locations</code> du ou des vélos <strong>les plus loués</strong>.</li>
</ol>
<p><strong>Partie B — Faire évoluer la base</strong></p>
<ol start="6">
<li><strong>Q6</strong> — créez la table <code>reparation (id, #id_velo, date_reparation, description, cout)</code> : identifiant automatique, toutes les colonnes
obligatoires, coût en euros <strong>positif ou nul</strong>, vélo existant ;</li>
<li><strong>Q7</strong> — mettez à l&#39;état <strong>« maintenance »</strong> les vélos <strong>disponibles</strong>
qui ont parcouru <strong>plus de 2 000 km</strong>.</li>
</ol>
<p><strong>Partie C — Automatiser</strong></p>
<ol start="8">
<li><strong>Q8</strong> — <code>trg_location_controle</code> : <strong>refusez</strong> (message <code>&#39;Vélo indisponible&#39;</code>) l&#39;enregistrement d&#39;une location si le vélo n&#39;est pas à
l&#39;état « disponible » ;</li>
<li><strong>Q9</strong> — <code>trg_location_etat</code> : après l&#39;enregistrement d&#39;une location,
passez le vélo à l&#39;état <strong>« loué »</strong>.</li>
</ol>
<p><strong>Partie D — Une vue pour l&#39;application mobile</strong></p>
<ol start="10">
<li><strong>Q10</strong> — créez la vue <code>v_stations</code> : <code>station</code> (nom) et
<code>velos_disponibles</code> (nombre de vélos à l&#39;état « disponible ») pour
<strong>chaque</strong> station, y compris celles qui n&#39;en ont aucun.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li><p>Q3 : la location en cours (montant NULL) est ignorée par <code>SUM</code>.</p>
</li>
<li><p>Q6 : <code>DECIMAL(7,2)</code> pour un montant, <code>CHECK (cout &gt;= 0)</code>, clé étrangère
vers <code>velo</code>.</p>
</li>
<li><p>Q8 en <strong>MySQL</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs">DELIMITER <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">TRIGGER</span> trg_location_controle
BEFORE <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> location
<span class="hljs-keyword">FOR</span> <span class="hljs-keyword">EACH</span> <span class="hljs-type">ROW</span>
<span class="hljs-keyword">BEGIN</span>
  <span class="hljs-keyword">DECLARE</span> v_etat <span class="hljs-type">VARCHAR</span>(<span class="hljs-number">20</span>);
  <span class="hljs-keyword">SELECT</span> etat <span class="hljs-keyword">INTO</span> v_etat <span class="hljs-keyword">FROM</span> velo <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> NEW.id_velo;
  IF v_etat <span class="hljs-operator">&lt;&gt;</span> <span class="hljs-string">&#x27;disponible&#x27;</span> <span class="hljs-keyword">THEN</span>
    SIGNAL <span class="hljs-keyword">SQLSTATE</span> <span class="hljs-string">&#x27;45000&#x27;</span> <span class="hljs-keyword">SET</span> MESSAGE_TEXT <span class="hljs-operator">=</span> <span class="hljs-string">&#x27;Vélo indisponible&#x27;</span>;
  <span class="hljs-keyword">END</span> IF;
<span class="hljs-keyword">END</span> <span class="hljs-operator">/</span><span class="hljs-operator">/</span>
DELIMITER ;</code></pre>
</li>
<li><p>Pour aller plus loin : qui doit avoir le droit d&#39;insérer dans <code>location</code> ?
(Le compte de l&#39;application, avec <code>GRANT INSERT ON velocite.location</code>, et
les requêtes de l&#39;application en <code>prepare</code> / <code>execute</code>.)</p>
</li>
</ul>
`,solutionAfterAttempts:4,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}]}],code:{starter:`-- VéloCité :
--   station (id, nom, adresse, capacite)
--   velo (id, numero, modele, electrique, etat, km, #id_station)
--        etat : 'disponible', 'loué' ou 'maintenance' ; electrique : TRUE / FALSE
--   abonne (id, nom, prenom, email, formule, date_inscription)
--   location (id, #id_velo, #id_abonne, #id_station_depart, #id_station_arrivee,
--             date_location, duree_min, montant)

-- ══ Partie A : interroger la base ══════════════════════════════════════

-- Q1. Vélos électriques disponibles à la station « Gare » (numero, modele)


-- Q2. Nombre de départs de chaque station, y compris 0 (nom, nb_departs), trié


-- Q3. Chiffre d'affaires par mois en 2026 (mois, chiffre_affaires)


-- Q4. Abonnés n'ayant jamais loué de vélo électrique (nom, prenom)


-- Q5. Le ou les vélos les plus loués (numero, nb_locations)


-- ══ Partie B : faire évoluer la base ═══════════════════════════════════

-- Q6. Table reparation


-- Q7. Vélos disponibles de plus de 2 000 km → maintenance


-- ══ Partie C : automatiser ═════════════════════════════════════════════

-- Q8. Refuser la location d'un vélo qui n'est pas disponible


-- Q9. Un vélo loué passe à l'état « loué »


-- ══ Partie D : une vue pour l'application mobile ═══════════════════════

-- Q10. Vue v_stations (station, velos_disponibles)

`,solution:`-- ══ Partie A : interroger la base ══════════════════════════════════════

-- Q1. Vélos électriques disponibles à la station « Gare » (numero, modele)
SELECT v.numero, v.modele
FROM   velo v
JOIN   station s ON s.id = v.id_station
WHERE  s.nom = 'Gare' AND v.electrique = TRUE AND v.etat = 'disponible';

-- Q2. Nombre de départs de chaque station, y compris 0 (nom, nb_departs), trié
SELECT   s.nom, COUNT(l.id) AS nb_departs
FROM     station s
LEFT JOIN location l ON l.id_station_depart = s.id
GROUP BY s.id, s.nom
ORDER BY nb_departs DESC, s.nom;

-- Q3. Chiffre d'affaires par mois en 2026 (mois, chiffre_affaires)
SELECT   MONTH(date_location) AS mois, SUM(montant) AS chiffre_affaires
FROM     location
WHERE    YEAR(date_location) = 2026
GROUP BY MONTH(date_location)
ORDER BY mois;

-- Q4. Abonnés n'ayant jamais loué de vélo électrique (nom, prenom)
SELECT a.nom, a.prenom
FROM   abonne a
WHERE  NOT EXISTS (SELECT *
                   FROM   location l
                   JOIN   velo v ON v.id = l.id_velo
                   WHERE  l.id_abonne = a.id AND v.electrique = TRUE);

-- Q5. Le ou les vélos les plus loués (numero, nb_locations)
SELECT   v.numero, COUNT(*) AS nb_locations
FROM     velo v
JOIN     location l ON l.id_velo = v.id
GROUP BY v.id, v.numero
HAVING   COUNT(*) = (SELECT MAX(nb)
                     FROM   (SELECT COUNT(*) AS nb FROM location GROUP BY id_velo) AS t);

-- ══ Partie B : faire évoluer la base ═══════════════════════════════════

-- Q6. Table reparation
CREATE TABLE reparation (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  id_velo         INT          NOT NULL,
  date_reparation DATE         NOT NULL,
  description     VARCHAR(200) NOT NULL,
  cout            DECIMAL(7,2) NOT NULL CHECK (cout >= 0),
  FOREIGN KEY (id_velo) REFERENCES velo(id)
);

-- Q7. Vélos disponibles de plus de 2 000 km → maintenance
UPDATE velo SET etat = 'maintenance' WHERE km > 2000 AND etat = 'disponible';

-- ══ Partie C : automatiser ═════════════════════════════════════════════

-- Q8. Refuser la location d'un vélo qui n'est pas disponible
CREATE TRIGGER trg_location_controle
BEFORE INSERT ON location
FOR EACH ROW
WHEN (SELECT etat FROM velo WHERE id = NEW.id_velo) <> 'disponible'
BEGIN
  SELECT RAISE(ABORT, 'Vélo indisponible');
END;

-- Q9. Un vélo loué passe à l'état « loué »
CREATE TRIGGER trg_location_etat
AFTER INSERT ON location
FOR EACH ROW
BEGIN
  UPDATE velo SET etat = 'loué' WHERE id = NEW.id_velo;
END;

-- ══ Partie D : une vue pour l'application mobile ═══════════════════════

-- Q10. Vue v_stations (station, velos_disponibles), y compris 0
CREATE VIEW v_stations AS
SELECT   s.nom AS station, COUNT(v.id) AS velos_disponibles
FROM     station s
LEFT JOIN velo v ON v.id_station = s.id AND v.etat = 'disponible'
GROUP BY s.id, s.nom;
`,tests:`-- @test Q1 : vélos électriques disponibles à la Gare
-- @result Q1

-- @test Q2 : nombre de départs par station, trié
-- @result Q2 ordered names

-- @test Q3 : chiffre d'affaires mensuel 2026
-- @result Q3 ordered names

-- @test Q4 : abonnés sans location de vélo électrique
-- @result Q4

-- @test Q5 : vélo(s) le(s) plus loué(s)
-- @result Q5 names

-- @test Q6 : la table reparation a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('reparation');

-- @test Q6 : une réparation valide est acceptée (id automatique)
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (5, '2026-03-12', 'Changement de chaîne', 35.50);
SELECT id, id_velo, cout FROM reparation;

-- @test Q6 : un coût négatif est refusé
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (5, '2026-03-12', 'Erreur', -10);

-- @test Q6 : la description est obligatoire
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (5, '2026-03-12', NULL, 10);

-- @test Q6 : le vélo réparé doit exister
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (99, '2026-03-12', 'Fantôme', 10);

-- @test Q7 : l'état des vélos après la mise en maintenance
SELECT numero, etat FROM velo;

-- @test Q8 : louer un vélo en maintenance est refusé
INSERT INTO location (id_velo, id_abonne, id_station_depart, date_location)
VALUES (5, 1, 2, '2026-03-12');

-- @test Q8 : louer un vélo déjà loué est refusé
INSERT INTO location (id_velo, id_abonne, id_station_depart, date_location)
VALUES (4, 1, 1, '2026-03-12');

-- @test Q8 et Q9 : louer un vélo disponible est accepté, et il passe à « loué »
INSERT INTO location (id_velo, id_abonne, id_station_depart, date_location)
VALUES (7, 6, 3, '2026-03-12');
SELECT numero, etat FROM velo WHERE id = 7;

-- @test Q10 : la vue v_stations a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('v_stations');

-- @test Q10 : le contenu de v_stations (toutes les stations)
SELECT * FROM v_stations;
`,files:[{name:`setup.sql`,content:`-- ════════════════════════════════════════════════════════════════════════
--  VéloCité : vélos en libre-service
--
--  station (id, nom, adresse, capacite)
--  velo (id, numero, modele, electrique, etat, km, #id_station)
--  abonne (id, nom, prenom, email, formule, date_inscription)
--  location (id, #id_velo, #id_abonne, #id_station_depart, #id_station_arrivee,
--            date_location, duree_min, montant)
--     id_station_arrivee, duree_min et montant valent NULL tant que la
--     location est en cours.
-- ════════════════════════════════════════════════════════════════════════

CREATE TABLE station (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL UNIQUE,
  adresse VARCHAR(100) NOT NULL,
  capacite INT NOT NULL CHECK (capacite > 0)
);

CREATE TABLE velo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero CHAR(6) NOT NULL UNIQUE,
  modele VARCHAR(30) NOT NULL,
  electrique BOOLEAN NOT NULL,
  etat VARCHAR(20) NOT NULL DEFAULT 'disponible'
    CHECK (etat IN ('disponible', 'loué', 'maintenance')),
  km INT NOT NULL DEFAULT 0,
  id_station INT,
  FOREIGN KEY (id_station) REFERENCES station(id)
);

CREATE TABLE abonne (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  formule VARCHAR(20) NOT NULL CHECK (formule IN ('occasionnel', 'mensuel', 'annuel')),
  date_inscription DATE NOT NULL
);

CREATE TABLE location (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_velo INT NOT NULL,
  id_abonne INT NOT NULL,
  id_station_depart INT NOT NULL,
  id_station_arrivee INT,
  date_location DATE NOT NULL,
  duree_min INT,
  montant DECIMAL(6,2),
  FOREIGN KEY (id_velo) REFERENCES velo(id),
  FOREIGN KEY (id_abonne) REFERENCES abonne(id),
  FOREIGN KEY (id_station_depart) REFERENCES station(id),
  FOREIGN KEY (id_station_arrivee) REFERENCES station(id)
);

INSERT INTO station (id, nom, adresse, capacite) VALUES
  (1, 'Gare', 'Place de la Gare', 20),
  (2, 'Hôtel de Ville', 'Place du Marché', 15),
  (3, 'Campus', 'Avenue des Sciences', 25),
  (4, 'Port', 'Quai des Pêcheurs', 10),
  (5, 'Parc des Expositions', 'Boulevard de l''Europe', 12);

INSERT INTO velo (id, numero, modele, electrique, etat, km, id_station) VALUES
  (1, 'V-0001', 'Urbain', FALSE, 'disponible', 1520, 1),
  (2, 'V-0002', 'Urbain', FALSE, 'disponible', 2310, 1),
  (3, 'V-0003', 'E-City', TRUE, 'disponible', 870, 1),
  (4, 'V-0004', 'E-City', TRUE, 'loué', 2650, 1),
  (5, 'V-0005', 'Urbain', FALSE, 'maintenance', 3105, 2),
  (6, 'V-0006', 'E-City', TRUE, 'disponible', 430, 2),
  (7, 'V-0007', 'Urbain', FALSE, 'disponible', 1980, 3),
  (8, 'V-0008', 'E-Trek', TRUE, 'disponible', 2120, 3),
  (9, 'V-0009', 'Urbain', FALSE, 'disponible', 760, 3),
  (10, 'V-0010', 'E-Trek', TRUE, 'disponible', 150, 4);

INSERT INTO abonne (id, nom, prenom, email, formule, date_inscription) VALUES
  (1, 'Arnaud', 'Léo', 'leo.arnaud@mail.fr', 'mensuel', '2025-09-01'),
  (2, 'Benoît', 'Clara', 'clara.benoit@mail.fr', 'annuel', '2025-06-15'),
  (3, 'Caron', 'Malik', 'malik.caron@mail.fr', 'occasionnel', '2025-11-20'),
  (4, 'Denis', 'Sofia', 'sofia.denis@mail.fr', 'annuel', '2024-03-10'),
  (5, 'Étienne', 'Rayan', 'rayan.etienne@mail.fr', 'mensuel', '2026-01-02'),
  (6, 'Fleury', 'Nina', 'nina.fleury@mail.fr', 'occasionnel', '2026-02-28');

INSERT INTO location (id, id_velo, id_abonne, id_station_depart, id_station_arrivee, date_location, duree_min, montant) VALUES
  (1, 1, 1, 1, 2, '2026-01-05', 25, 1.50),
  (2, 3, 2, 1, 3, '2026-01-07', 40, 3.00),
  (3, 6, 1, 2, 1, '2026-01-12', 18, 2.00),
  (4, 7, 3, 3, 3, '2026-01-20', 55, 2.50),
  (5, 3, 4, 1, 4, '2026-02-02', 35, 3.00),
  (6, 8, 2, 3, 1, '2026-02-03', 62, 4.50),
  (7, 1, 5, 1, 1, '2026-02-14', 12, 1.00),
  (8, 9, 3, 3, 2, '2026-02-21', 28, 1.50),
  (9, 3, 1, 1, 2, '2026-03-01', 22, 2.00),
  (10, 10, 4, 4, 1, '2026-03-03', 47, 3.50),
  (11, 2, 5, 1, 3, '2026-03-06', 33, 1.50),
  (12, 6, 2, 2, 2, '2026-03-08', 15, 2.00),
  (13, 4, 3, 1, NULL, '2026-03-12', NULL, NULL);
`}],page:null},data:null}};export{e as default};