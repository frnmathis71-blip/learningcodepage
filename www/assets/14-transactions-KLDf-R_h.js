var e={summary:{number:14,title:`Les transactions`,chapter:`Programmer la base`,description:`Tout ou rien : START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT, les propriétés ACID, les accès concurrents et les niveaux d'isolation.`,concepts:[`sql.transaction`,`sql.acid`,`sql.commit-rollback`,`sql.savepoint`,`sql.isolation`],items:[],requires:[`13-vues-et-index`],estimatedMinutes:40,track:`programmation/sql`,slug:`14-transactions`,hasExercise:!0,stepTypes:[`code`],exerciseTitle:`La banque coopérative`,exerciseType:`exercise`},html:`<h2 id="le-probleme-des-operations-qui-vont-ensemble">Le problème : des opérations qui vont ensemble</h2>
<p>Un virement de 150 € du compte A vers le compte B, c&#39;est <strong>deux</strong> <code>UPDATE</code> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">UPDATE</span> compte <span class="hljs-keyword">SET</span> solde <span class="hljs-operator">=</span> solde <span class="hljs-operator">-</span> <span class="hljs-number">150</span> <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">1</span>;   <span class="hljs-comment">-- débit</span>
<span class="hljs-keyword">UPDATE</span> compte <span class="hljs-keyword">SET</span> solde <span class="hljs-operator">=</span> solde <span class="hljs-operator">+</span> <span class="hljs-number">150</span> <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">2</span>;   <span class="hljs-comment">-- crédit</span></code></pre>
<p>Si le serveur tombe en panne <strong>entre les deux</strong>, 150 € ont disparu. De même,
valider une commande, c&#39;est créer la commande, ses lignes <strong>et</strong> diminuer les
stocks : tout doit réussir… ou rien.</p>
<p>Une <strong>transaction</strong> est un groupe d&#39;instructions traité comme <strong>une seule
opération indivisible</strong>.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">START</span> TRANSACTION;                                   <span class="hljs-comment">-- (ou BEGIN)</span>
<span class="hljs-keyword">UPDATE</span> compte <span class="hljs-keyword">SET</span> solde <span class="hljs-operator">=</span> solde <span class="hljs-operator">-</span> <span class="hljs-number">150</span> <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">1</span>;
<span class="hljs-keyword">UPDATE</span> compte <span class="hljs-keyword">SET</span> solde <span class="hljs-operator">=</span> solde <span class="hljs-operator">+</span> <span class="hljs-number">150</span> <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">2</span>;
<span class="hljs-keyword">COMMIT</span>;                                              <span class="hljs-comment">-- valide tout, définitivement</span></code></pre>
<ul>
<li><code>START TRANSACTION</code> ouvre la transaction ;</li>
<li><code>COMMIT</code> <strong>valide</strong> : toutes les modifications deviennent définitives et
visibles par les autres utilisateurs ;</li>
<li><code>ROLLBACK</code> <strong>annule</strong> : la base revient exactement à l&#39;état d&#39;avant le
<code>START TRANSACTION</code>.</li>
</ul>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">START</span> TRANSACTION;
<span class="hljs-keyword">DELETE</span> <span class="hljs-keyword">FROM</span> operation;        <span class="hljs-comment">-- oups, pas de WHERE !</span>
<span class="hljs-keyword">ROLLBACK</span>;                     <span class="hljs-comment">-- ouf : rien n&#x27;a été supprimé</span></code></pre>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Hors transaction, MySQL est en mode <strong>autocommit</strong> : chaque instruction est
validée <strong>immédiatement</strong> et seule. <code>START TRANSACTION</code> suspend
l&#39;autocommit jusqu&#39;au <code>COMMIT</code> ou au <code>ROLLBACK</code>.</p>
</aside>
<h2 id="les-proprietes-acid">Les propriétés ACID</h2>
<p>Un SGBD transactionnel garantit quatre propriétés :</p>
<table>
<thead>
<tr>
<th>Propriété</th>
<th>Signifie</th>
<th>Exemple</th>
</tr>
</thead>
<tbody><tr>
<td><strong>A</strong>tomicité</td>
<td>tout ou rien</td>
<td>le débit n&#39;existe jamais sans le crédit</td>
</tr>
<tr>
<td><strong>C</strong>ohérence</td>
<td>la base passe d&#39;un état valide à un autre état valide</td>
<td>les contraintes (<code>CHECK solde &gt;= 0</code>…) sont respectées à la fin</td>
</tr>
<tr>
<td><strong>I</strong>solation</td>
<td>les transactions en cours ne se gênent pas</td>
<td>un autre utilisateur ne voit pas le virement « à moitié fait »</td>
</tr>
<tr>
<td><strong>D</strong>urabilité</td>
<td>une fois validé, c&#39;est définitif</td>
<td>même après une panne de courant juste après le <code>COMMIT</code></td>
</tr>
</tbody></table>
<h2 id="les-points-de-sauvegarde-savepoint">Les points de sauvegarde : SAVEPOINT</h2>
<p>On peut poser des <strong>jalons</strong> dans une transaction et revenir à l&#39;un d&#39;eux
sans tout annuler :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">START</span> TRANSACTION;
<span class="hljs-keyword">INSERT INTO</span> operation (id_compte, montant, libelle) <span class="hljs-keyword">VALUES</span> (<span class="hljs-number">3</span>, <span class="hljs-number">500</span>, <span class="hljs-string">&#x27;Dépôt&#x27;</span>);
<span class="hljs-keyword">SAVEPOINT</span> avant_frais;
<span class="hljs-keyword">UPDATE</span> compte <span class="hljs-keyword">SET</span> solde <span class="hljs-operator">=</span> solde <span class="hljs-operator">-</span> <span class="hljs-number">1000</span> <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">3</span>;   <span class="hljs-comment">-- erreur de saisie !</span>
<span class="hljs-keyword">ROLLBACK</span> <span class="hljs-keyword">TO</span> avant_frais;     <span class="hljs-comment">-- annule seulement ce qui suit le jalon</span>
<span class="hljs-keyword">COMMIT</span>;                      <span class="hljs-comment">-- le dépôt est validé</span></code></pre>
<h2 id="dans-une-application-php-et-pdo">Dans une application : PHP et PDO</h2>
<p>Dans la pratique, c&#39;est le <strong>programme</strong> qui décide de valider ou d&#39;annuler,
selon qu&#39;une erreur s&#39;est produite :</p>
<pre class="code-block" data-lang="php"><code class="hljs"><span class="hljs-keyword">try</span> {
    <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">beginTransaction</span>();
    <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">prepare</span>(<span class="hljs-string">&#x27;UPDATE compte SET solde = solde - ? WHERE id = ?&#x27;</span>)-&gt;<span class="hljs-title function_ invoke__">execute</span>([<span class="hljs-number">150</span>, <span class="hljs-number">1</span>]);
    <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">prepare</span>(<span class="hljs-string">&#x27;UPDATE compte SET solde = solde + ? WHERE id = ?&#x27;</span>)-&gt;<span class="hljs-title function_ invoke__">execute</span>([<span class="hljs-number">150</span>, <span class="hljs-number">2</span>]);
    <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">commit</span>();          <span class="hljs-comment">// tout s&#x27;est bien passé</span>
} <span class="hljs-keyword">catch</span> (PDOException <span class="hljs-variable">$e</span>) {
    <span class="hljs-variable">$pdo</span>-&gt;<span class="hljs-title function_ invoke__">rollBack</span>();        <span class="hljs-comment">// une erreur : on annule tout</span>
    <span class="hljs-keyword">throw</span> <span class="hljs-variable">$e</span>;
}</code></pre>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>Dans MySQL, seules les tables <strong>InnoDB</strong> (le moteur par défaut) gèrent les
transactions ; l&#39;ancien moteur MyISAM les ignore. Attention aussi : une
instruction du LDD (<code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>) provoque un <strong>COMMIT
implicite</strong> et ne peut pas être annulée. Ce site (SQLite) accepte aussi
<code>BEGIN</code> et traduit <code>START TRANSACTION</code> automatiquement.</p>
</aside>
<h2 id="les-acces-concurrents">Les accès concurrents</h2>
<p>Plusieurs utilisateurs travaillent <strong>en même temps</strong> sur la même base. Sans
précaution, des anomalies apparaissent :</p>
<table>
<thead>
<tr>
<th>Anomalie</th>
<th>Ce qui se passe</th>
</tr>
</thead>
<tbody><tr>
<td><strong>Mise à jour perdue</strong></td>
<td>deux vendeurs lisent le stock (10), chacun en retire 1 et écrit 9 : il devrait rester 8</td>
</tr>
<tr>
<td><strong>Lecture sale</strong></td>
<td>on lit une donnée modifiée par une transaction <strong>pas encore validée</strong>, qui sera peut-être annulée</td>
</tr>
<tr>
<td><strong>Lecture non reproductible</strong></td>
<td>la même lecture, refaite dans la transaction, donne une autre valeur (modifiée entre-temps)</td>
</tr>
<tr>
<td><strong>Lecture fantôme</strong></td>
<td>une nouvelle ligne apparaît entre deux lectures du même ensemble</td>
</tr>
</tbody></table>
<p>Pour les éviter, le SGBD pose des <strong>verrous</strong> et propose des <strong>niveaux
d&#39;isolation</strong>, du plus permissif au plus strict :</p>
<table>
<thead>
<tr>
<th>Niveau</th>
<th align="center">Lecture sale</th>
<th align="center">Non reproductible</th>
<th align="center">Fantôme</th>
</tr>
</thead>
<tbody><tr>
<td><code>READ UNCOMMITTED</code></td>
<td align="center">possible</td>
<td align="center">possible</td>
<td align="center">possible</td>
</tr>
<tr>
<td><code>READ COMMITTED</code></td>
<td align="center">évitée</td>
<td align="center">possible</td>
<td align="center">possible</td>
</tr>
<tr>
<td><code>REPEATABLE READ</code> (défaut MySQL)</td>
<td align="center">évitée</td>
<td align="center">évitée</td>
<td align="center">possible (*)</td>
</tr>
<tr>
<td><code>SERIALIZABLE</code></td>
<td align="center">évitée</td>
<td align="center">évitée</td>
<td align="center">évitée</td>
</tr>
</tbody></table>
<p>(*) InnoDB évite aussi la plupart des lectures fantômes en <code>REPEATABLE READ</code>.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">SET</span> TRANSACTION ISOLATION LEVEL SERIALIZABLE;   <span class="hljs-comment">-- MySQL</span></code></pre>
<p>Plus l&#39;isolation est forte, plus les transactions s&#39;attendent mutuellement
(moins de performances). Pour réserver une ligne qu&#39;on va modifier, on la lit
avec un <strong>verrou</strong> :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">START</span> TRANSACTION;
<span class="hljs-keyword">SELECT</span> stock <span class="hljs-keyword">FROM</span> produit <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">7</span> <span class="hljs-keyword">FOR</span> <span class="hljs-keyword">UPDATE</span>;  <span class="hljs-comment">-- les autres attendent</span>
<span class="hljs-keyword">UPDATE</span> produit <span class="hljs-keyword">SET</span> stock <span class="hljs-operator">=</span> stock <span class="hljs-operator">-</span> <span class="hljs-number">1</span> <span class="hljs-keyword">WHERE</span> id <span class="hljs-operator">=</span> <span class="hljs-number">7</span>;
<span class="hljs-keyword">COMMIT</span>;                                              <span class="hljs-comment">-- verrou libéré</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>Deux transactions qui s&#39;attendent mutuellement (A verrouille la ligne 1 et
attend la ligne 2, B verrouille la 2 et attend la 1) forment un <strong>interblocage</strong>
(<em>deadlock</em>) : MySQL le détecte et annule l&#39;une des deux. Gardez les
transactions <strong>courtes</strong>, et modifiez les tables toujours dans le même ordre.</p>
</aside>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Sachez expliquer <strong>pourquoi</strong> une suite d&#39;instructions doit être une
transaction (atomicité), écrire le squelette <code>START TRANSACTION … COMMIT / ROLLBACK</code>, citer les propriétés ACID, et décrire une anomalie de concurrence
(mise à jour perdue) avec sa solution (transaction + verrou).</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>START TRANSACTION</code> … <code>COMMIT</code> (valider) ou <code>ROLLBACK</code> (annuler).</li>
<li><code>SAVEPOINT nom</code> / <code>ROLLBACK TO nom</code> : annulation partielle.</li>
<li>ACID : Atomicité, Cohérence, Isolation, Durabilité.</li>
<li>Concurrence : verrous (<code>FOR UPDATE</code>) et niveaux d&#39;isolation.</li>
</ul>
</aside>
`,exercise:{number:14,title:`La banque coopérative`,type:`exercise`,hints:[`<p>Q1 : <code>START TRANSACTION;</code> puis deux <code>UPDATE compte SET solde = solde ± 150 WHERE id = …;</code>, deux <code>INSERT INTO operation (id_compte, date_op, montant, libelle) VALUES …;</code>, et <code>COMMIT;</code>.</p>
`,`<p>Q2 : <code>START TRANSACTION; DELETE FROM operation; ROLLBACK;</code> — sans le
<code>START TRANSACTION</code>, le <code>DELETE</code> serait validé immédiatement (autocommit).</p>
`,`<p>Q3 : <code>SAVEPOINT avant_frais;</code> puis, après l&#39;erreur,
<code>ROLLBACK TO avant_frais;</code> et enfin <code>COMMIT;</code>.</p>
`],storyHtml:`<p>TechNova héberge aussi l&#39;application de gestion de la <strong>banque coopérative</strong>
de son comité d&#39;entreprise. Les opérations sur les comptes doivent être
<strong>irréprochables</strong> : un virement à moitié fait, c&#39;est de l&#39;argent qui
disparaît.</p>
`,instructionsHtml:`<p>Base : <code>compte (id, titulaire, solde)</code> avec la contrainte <code>solde &gt;= 0</code>, et
<code>operation (id, #id_compte, date_op, montant, libelle)</code> — un débit a un
montant <strong>négatif</strong>. Exécutez les questions <strong>dans l&#39;ordre</strong>, chacune dans sa
propre transaction.</p>
<ol>
<li><strong>Q1</strong> — dans une transaction <strong>validée</strong>, virez <strong>150 €</strong> du compte <strong>1</strong>
vers le compte <strong>2</strong> : mettez à jour les deux soldes et enregistrez les
deux opérations du <strong>2026-03-12</strong> (<code>-150</code>, libellé <code>&#39;Virement vers 2&#39;</code> ;
<code>150</code>, libellé <code>&#39;Virement de 1&#39;</code>) ;</li>
<li><strong>Q2</strong> — un collègue s&#39;est trompé : ouvrez une transaction, exécutez sa
requête <code>DELETE FROM operation;</code>, puis <strong>annulez</strong> la transaction ;</li>
<li><strong>Q3</strong> — dans une transaction : enregistrez un dépôt de <strong>500 €</strong> sur le
compte <strong>3</strong> (solde et opération <code>&#39;Dépôt&#39;</code> du 2026-03-12), posez un point
de sauvegarde <code>avant_frais</code>, retirez par erreur <strong>50 €</strong> de frais du compte
3, revenez au point de sauvegarde, puis <strong>validez</strong>.</li>
</ol>
`,solutionNotesHtml:`<ul>
<li>Q1 : si une erreur survenait entre les deux <code>UPDATE</code>, un <code>ROLLBACK</code>
remettrait les soldes d&#39;origine : c&#39;est l&#39;<strong>atomicité</strong>.</li>
<li>Q2 : un <code>ROLLBACK</code> annule tout depuis le <code>START TRANSACTION</code>.</li>
<li>Q3 : <code>ROLLBACK TO</code> n&#39;annule que ce qui suit le point de sauvegarde ; le
dépôt, fait avant, est conservé par le <code>COMMIT</code>.</li>
</ul>
`,solutionAfterAttempts:3,passScore:.8,steps:[{type:`code`,timeoutMs:5e3,mode:`script`,validation:[{kind:`runtime`}]}],code:{starter:`-- compte (id, titulaire, solde)                 solde >= 0
-- operation (id, #id_compte, date_op, montant, libelle)
-- Pour voir l'état de départ :
SELECT * FROM compte;

-- Q1. Virement de 150 € du compte 1 vers le compte 2 (transaction validée)


-- Q2. Transaction annulée (DELETE FROM operation;)


-- Q3. Dépôt de 500 € sur le compte 3, point de sauvegarde, frais annulés

`,solution:`-- Q1. Virement de 150 € du compte 1 vers le compte 2 (transaction validée)
START TRANSACTION;
UPDATE compte SET solde = solde - 150 WHERE id = 1;
UPDATE compte SET solde = solde + 150 WHERE id = 2;
INSERT INTO operation (id_compte, date_op, montant, libelle) VALUES
  (1, '2026-03-12', -150, 'Virement vers 2'),
  (2, '2026-03-12', 150, 'Virement de 1');
COMMIT;

-- Q2. Transaction annulée (DELETE FROM operation;)
START TRANSACTION;
DELETE FROM operation;
ROLLBACK;

-- Q3. Dépôt de 500 € sur le compte 3, point de sauvegarde, frais annulés
START TRANSACTION;
UPDATE compte SET solde = solde + 500 WHERE id = 3;
INSERT INTO operation (id_compte, date_op, montant, libelle)
VALUES (3, '2026-03-12', 500, 'Dépôt');
SAVEPOINT avant_frais;
UPDATE compte SET solde = solde - 50 WHERE id = 3;
ROLLBACK TO avant_frais;
COMMIT;
`,tests:`-- @test Q1 : les soldes des comptes 1 et 2 après le virement
SELECT id, solde FROM compte WHERE id IN (1, 2);

-- @test Q1 : les deux opérations du virement sont enregistrées
SELECT id_compte, date_op, montant, libelle FROM operation WHERE libelle LIKE 'Virement%';

-- @test Q2 : aucune opération n'a été perdue (ROLLBACK)
SELECT id_compte, montant FROM operation WHERE libelle = 'Ouverture';

-- @test Q3 : le dépôt est conservé, les frais annulés
SELECT id, solde FROM compte WHERE id = 3;

-- @test Q3 : l'opération de dépôt est enregistrée
SELECT id_compte, date_op, montant FROM operation WHERE libelle = 'Dépôt';

`,files:[{name:`setup.sql`,content:`-- Banque coopérative du comité d'entreprise
CREATE TABLE compte (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulaire VARCHAR(80) NOT NULL,
  solde DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (solde >= 0)
);

CREATE TABLE operation (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_compte INT NOT NULL,
  date_op DATE NOT NULL,
  montant DECIMAL(10,2) NOT NULL,
  libelle VARCHAR(100) NOT NULL,
  FOREIGN KEY (id_compte) REFERENCES compte(id)
);

INSERT INTO compte (id, titulaire, solde) VALUES
  (1, 'Sophie Lefebvre', 1200.00),
  (2, 'Marc Fontaine', 340.50),
  (3, 'Julie Chevalier', 75.00),
  (4, 'Paul Guérin', 80.00);

INSERT INTO operation (id_compte, date_op, montant, libelle) VALUES
  (1, '2026-03-01', 1200.00, 'Ouverture'),
  (2, '2026-03-01', 340.50, 'Ouverture'),
  (3, '2026-03-02', 75.00, 'Ouverture'),
  (4, '2026-03-02', 80.00, 'Ouverture');
`}],page:null},data:null}};export{e as default};