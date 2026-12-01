var e={summary:{number:17,title:`Utilisateurs, droits et protection des données`,chapter:`Sécuriser la base`,description:`CREATE USER, GRANT, REVOKE, rôles, principe du moindre privilège, vues de sécurité, RGPD et sauvegardes.`,concepts:[`sql.utilisateurs`,`sql.grant-revoke`,`sql.roles`,`sql.moindre-privilege`,`sql.rgpd`],items:[],requires:[`16-procedures-et-fonctions`],estimatedMinutes:40,track:`programmation/sql`,slug:`17-utilisateurs-et-droits`,hasExercise:!0,stepTypes:[`qcm`,`saisie`],exerciseTitle:`Qui a accès à quoi ?`,exerciseType:`exercise`},html:`<h2 id="qui-a-le-droit-de-faire-quoi">Qui a le droit de faire quoi ?</h2>
<p>Un serveur MySQL héberge souvent plusieurs bases et sert plusieurs
applications et personnes. Chaque connexion se fait avec un <strong>compte
utilisateur</strong>, qui ne doit avoir <strong>que les droits nécessaires</strong> à son travail.
C&#39;est le rôle du <strong>langage de contrôle des données</strong> (LCD) : <code>GRANT</code> et
<code>REVOKE</code>.</p>
<aside class="callout callout-compare"><p class="callout-title">Sur ce site (SQLite) et dans MySQL</p><p>SQLite est une base dans un simple fichier, <strong>sans</strong> utilisateurs ni droits
(c&#39;est le système de fichiers qui protège l&#39;accès) : les instructions de
cette leçon sont propres aux SGBD serveurs comme MySQL. L&#39;exercice est un
questionnaire.</p>
</aside>
<h2 id="creer-un-utilisateur">Créer un utilisateur</h2>
<p>Un compte MySQL est un couple <strong>nom @ hôte</strong> : l&#39;hôte indique <strong>d&#39;où</strong> la
connexion est autorisée.</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">USER</span> <span class="hljs-string">&#x27;app_technova&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>   IDENTIFIED <span class="hljs-keyword">BY</span> <span class="hljs-string">&#x27;Un-M0t-de-passe-l0ng!&#x27;</span>;
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">USER</span> <span class="hljs-string">&#x27;claire&#x27;</span>@<span class="hljs-string">&#x27;192.168.10.%&#x27;</span>       IDENTIFIED <span class="hljs-keyword">BY</span> <span class="hljs-string">&#x27;…&#x27;</span>;   <span class="hljs-comment">-- depuis le réseau interne</span>
<span class="hljs-keyword">CREATE</span> <span class="hljs-keyword">USER</span> <span class="hljs-string">&#x27;stats&#x27;</span>@<span class="hljs-string">&#x27;%&#x27;</span>                   IDENTIFIED <span class="hljs-keyword">BY</span> <span class="hljs-string">&#x27;…&#x27;</span>;   <span class="hljs-comment">-- depuis n&#x27;importe où (à éviter)</span>

<span class="hljs-keyword">ALTER</span> <span class="hljs-keyword">USER</span> <span class="hljs-string">&#x27;claire&#x27;</span>@<span class="hljs-string">&#x27;192.168.10.%&#x27;</span> IDENTIFIED <span class="hljs-keyword">BY</span> <span class="hljs-string">&#x27;nouveau…&#x27;</span>;   <span class="hljs-comment">-- changer le mot de passe</span>
<span class="hljs-keyword">DROP</span> <span class="hljs-keyword">USER</span> <span class="hljs-string">&#x27;stats&#x27;</span>@<span class="hljs-string">&#x27;%&#x27;</span>;                                          <span class="hljs-comment">-- supprimer le compte</span></code></pre>
<h2 id="donner-des-droits-grant">Donner des droits : GRANT</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">GRANT</span> privilèges <span class="hljs-keyword">ON</span> portée <span class="hljs-keyword">TO</span> utilisateur;</code></pre>
<table>
<thead>
<tr>
<th>Privilège</th>
<th>Autorise</th>
</tr>
</thead>
<tbody><tr>
<td><code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code></td>
<td>lire, ajouter, modifier, supprimer des lignes</td>
</tr>
<tr>
<td><code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>, <code>INDEX</code></td>
<td>modifier la structure</td>
</tr>
<tr>
<td><code>EXECUTE</code></td>
<td>appeler les procédures et fonctions stockées</td>
</tr>
<tr>
<td><code>CREATE VIEW</code>, <code>TRIGGER</code></td>
<td>créer des vues, des déclencheurs</td>
</tr>
<tr>
<td><code>ALL PRIVILEGES</code></td>
<td>tout (sur la portée indiquée)</td>
</tr>
</tbody></table>
<table>
<thead>
<tr>
<th>Portée</th>
<th>Signifie</th>
</tr>
</thead>
<tbody><tr>
<td><code>*.*</code></td>
<td>toutes les bases (administration du serveur)</td>
</tr>
<tr>
<td><code>technova.*</code></td>
<td>toutes les tables de la base technova</td>
</tr>
<tr>
<td><code>technova.produit</code></td>
<td>une seule table</td>
</tr>
<tr>
<td><code>technova.employe (nom, prenom)</code></td>
<td>certaines colonnes (avec <code>SELECT (col) …</code>)</td>
</tr>
</tbody></table>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-comment">-- L&#x27;application web lit le catalogue et enregistre les commandes, rien de plus</span>
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">SELECT</span> <span class="hljs-keyword">ON</span> technova.produit   <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;app_technova&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">SELECT</span> <span class="hljs-keyword">ON</span> technova.categorie <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;app_technova&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">SELECT</span>, <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> technova.commande       <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;app_technova&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">SELECT</span>, <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> technova.ligne_commande <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;app_technova&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;

<span class="hljs-comment">-- L&#x27;accueil peut lire les noms et postes, mais pas les salaires</span>
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">SELECT</span> (nom, prenom, poste) <span class="hljs-keyword">ON</span> technova.employe <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;accueil&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;

<span class="hljs-comment">-- Le service comptable peut exécuter les procédures, sans toucher aux tables</span>
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">EXECUTE</span> <span class="hljs-keyword">ON</span> technova.<span class="hljs-operator">*</span> <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;compta&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;</code></pre>
<p><code>WITH GRANT OPTION</code> autorise l&#39;utilisateur à <strong>transmettre</strong> ses droits à
d&#39;autres : à réserver aux administrateurs.</p>
<h2 id="retirer-des-droits-revoke">Retirer des droits : REVOKE</h2>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">REVOKE</span> <span class="hljs-keyword">INSERT</span> <span class="hljs-keyword">ON</span> technova.commande <span class="hljs-keyword">FROM</span> <span class="hljs-string">&#x27;app_technova&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;
<span class="hljs-keyword">REVOKE</span> <span class="hljs-keyword">ALL</span> PRIVILEGES <span class="hljs-keyword">ON</span> technova.<span class="hljs-operator">*</span> <span class="hljs-keyword">FROM</span> <span class="hljs-string">&#x27;stagiaire&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;

<span class="hljs-keyword">SHOW</span> GRANTS <span class="hljs-keyword">FOR</span> <span class="hljs-string">&#x27;app_technova&#x27;</span>@<span class="hljs-string">&#x27;localhost&#x27;</span>;   <span class="hljs-comment">-- voir les droits d&#x27;un compte</span></code></pre>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>On écrit <code>GRANT … **TO**</code> mais <code>REVOKE … **FROM**</code>. Une inversion classique
dans les copies !</p>
</aside>
<h2 id="les-roles-mysql-8">Les rôles (MySQL 8)</h2>
<p>Plutôt que de répéter les mêmes <code>GRANT</code> pour chaque commercial, on crée un
<strong>rôle</strong> (un ensemble de droits) qu&#39;on attribue aux personnes :</p>
<pre class="code-block" data-lang="sql"><code class="hljs"><span class="hljs-keyword">CREATE</span> ROLE <span class="hljs-string">&#x27;r_commercial&#x27;</span>;
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">SELECT</span> <span class="hljs-keyword">ON</span> technova.<span class="hljs-operator">*</span> <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;r_commercial&#x27;</span>;
<span class="hljs-keyword">GRANT</span> <span class="hljs-keyword">INSERT</span>, <span class="hljs-keyword">UPDATE</span> <span class="hljs-keyword">ON</span> technova.commande <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;r_commercial&#x27;</span>;

<span class="hljs-keyword">GRANT</span> <span class="hljs-string">&#x27;r_commercial&#x27;</span> <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;julie&#x27;</span>@<span class="hljs-string">&#x27;%&#x27;</span>, <span class="hljs-string">&#x27;thomas&#x27;</span>@<span class="hljs-string">&#x27;%&#x27;</span>;
<span class="hljs-keyword">SET</span> <span class="hljs-keyword">DEFAULT</span> ROLE <span class="hljs-string">&#x27;r_commercial&#x27;</span> <span class="hljs-keyword">TO</span> <span class="hljs-string">&#x27;julie&#x27;</span>@<span class="hljs-string">&#x27;%&#x27;</span>, <span class="hljs-string">&#x27;thomas&#x27;</span>@<span class="hljs-string">&#x27;%&#x27;</span>;</code></pre>
<p>Quand les besoins du service changent, on modifie <strong>le rôle</strong>, une seule fois.</p>
<h2 id="le-principe-du-moindre-privilege">Le principe du moindre privilège</h2>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>Chaque compte n&#39;a <strong>que</strong> les droits strictement nécessaires à sa mission.
Si l&#39;application est piratée (injection SQL, leçon 18), l&#39;attaquant n&#39;obtient
que ces droits-là.</p>
</aside>
<p>En pratique :</p>
<ul>
<li><strong>un compte par application</strong> (et par usage), jamais le compte <code>root</code> dans
le code d&#39;un site ;</li>
<li>l&#39;application web n&#39;a <strong>pas</strong> de droit <code>DROP</code>, <code>ALTER</code> ou <code>GRANT</code> ;</li>
<li>on limite l&#39;hôte (<code>&#39;localhost&#39;</code> si l&#39;application est sur le même serveur) ;</li>
<li>on restreint les <strong>colonnes</strong> (droits par colonne) ou les <strong>lignes</strong>
visibles avec des <strong>vues</strong> : <code>GRANT SELECT ON technova.v_annuaire TO …</code>
au lieu de la table <code>employe</code> ;</li>
<li>on retire les droits (<code>REVOKE</code>, <code>DROP USER</code>) quand une personne change de
poste ou quitte l&#39;entreprise.</li>
</ul>
<h2 id="proteger-les-donnees-personnelles-rgpd">Protéger les données personnelles (RGPD)</h2>
<p>Le <strong>Règlement général sur la protection des données</strong> impose de protéger
toute information sur une personne identifiable (nom, e-mail, adresse IP…).
Côté base de données :</p>
<ul>
<li><strong>minimisation</strong> : ne stocker que les données utiles au traitement ;</li>
<li><strong>durée de conservation</strong> limitée : purger ou anonymiser les données
anciennes (un <code>DELETE</code> ou un <code>UPDATE</code> planifié) ;</li>
<li><strong>contrôle d&#39;accès</strong> : droits minimaux, comptes nominatifs, traçabilité
(journal des accès, déclencheurs d&#39;audit) ;</li>
<li><strong>sécurité</strong> : mots de passe <strong>hachés</strong> (jamais en clair, ni chiffrés de
façon réversible : en PHP, <code>password_hash</code> et <code>password_verify</code>),
chiffrement des données sensibles et des sauvegardes, connexions en TLS ;</li>
<li><strong>droits des personnes</strong> : pouvoir extraire (accès, portabilité), corriger
ou supprimer les données d&#39;une personne sur demande.</li>
</ul>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>La <strong>pseudonymisation</strong> remplace les données directement identifiantes par
un identifiant (pour les statistiques, les tests) ; l&#39;<strong>anonymisation</strong> rend
l&#39;identification impossible, même en croisant les données.</p>
</aside>
<h2 id="sauvegarder">Sauvegarder</h2>
<p>Des droits bien réglés ne protègent pas d&#39;une panne disque ou d&#39;un
rançongiciel : il faut des <strong>sauvegardes</strong> régulières, testées, et stockées
ailleurs que sur le serveur.</p>
<pre class="code-block" data-lang="bash"><code class="hljs">mysqldump -u sauvegarde -p technova &gt; technova_2026-03-12.sql   <span class="hljs-comment"># sauvegarde</span>
mysql     -u admin      -p technova &lt; technova_2026-03-12.sql   <span class="hljs-comment"># restauration</span></code></pre>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>L&#39;épreuve écrite contient presque toujours une partie <strong>cybersécurité</strong> :
écrire les <code>GRANT</code> / <code>REVOKE</code> adaptés à une situation, justifier le principe
du moindre privilège, proposer une vue pour masquer des colonnes, ou
identifier une donnée personnelle et la mesure RGPD correspondante.</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li><code>CREATE USER &#39;nom&#39;@&#39;hôte&#39; IDENTIFIED BY &#39;…&#39;;</code></li>
<li><code>GRANT privilèges ON base.table TO utilisateur;</code> /
<code>REVOKE privilèges ON base.table FROM utilisateur;</code></li>
<li>Rôles : <code>CREATE ROLE</code>, <code>GRANT rôle TO utilisateur</code>.</li>
<li>Moindre privilège, un compte par application, vues de sécurité.</li>
<li>RGPD : minimiser, limiter la durée, contrôler l&#39;accès, hacher les mots de
passe, sauvegarder.</li>
</ul>
</aside>
`,exercise:{number:17,title:`Qui a accès à quoi ?`,type:`exercise`,hints:[`<p>Moindre privilège : le minimum de droits, sur le minimum de tables, depuis le minimum d&#39;hôtes.</p>
`,`<p>GRANT … TO …, REVOKE … FROM …</p>
`],storyHtml:`<p>Un audit de sécurité chez TechNova révèle que le site web se connecte à la
base avec le compte <strong>root</strong>, et que le stagiaire peut lire les salaires.
Claire vous charge de remettre de l&#39;ordre dans les comptes et les droits.</p>
`,instructionsHtml:``,solutionNotesHtml:``,solutionAfterAttempts:2,passScore:.8,steps:[{type:`qcm`,title:`Les bons droits`,questions:[{prompt:`Le site web n'a besoin que de lire les produits. Quelle instruction est la plus adaptée ?`,choices:[`GRANT SELECT ON technova.produit TO 'app_web'@'localhost';`,`GRANT ALL PRIVILEGES ON *.* TO 'app_web'@'localhost';`,`GRANT SELECT ON *.* TO 'app_web'@'%';`,`GRANT SELECT, DELETE ON technova.* TO 'app_web'@'localhost';`],answer:0,explanation:`Principe du moindre privilège : uniquement SELECT, uniquement sur la table utile, uniquement depuis le serveur local.`},{prompt:`Quelle instruction retire au compte stagiaire le droit de modifier les commandes ?`,choices:[`REVOKE UPDATE ON technova.commande FROM 'stagiaire'@'localhost';`,`REVOKE UPDATE ON technova.commande TO 'stagiaire'@'localhost';`,`GRANT NOT UPDATE ON technova.commande TO 'stagiaire'@'localhost';`,`DELETE GRANT UPDATE FROM 'stagiaire'@'localhost';`],answer:0,explanation:`GRANT … TO, mais REVOKE … FROM.`},{prompt:`L'accueil doit voir le nom, le prénom et le poste des employés, mais pas leur salaire. Quelle solution convient ?`,choices:[`Un droit SELECT sur ces colonnes, ou sur une vue sans le salaire`,`Un droit SELECT sur toute la table employe`,`Supprimer la colonne salaire`,`Donner le mot de passe root à l'accueil`],answer:0,explanation:`Droits par colonne (GRANT SELECT (nom, prenom, poste) ON …) ou vue de sécurité : les deux masquent le salaire.`},{prompt:`Que désigne 'claire'@'192.168.10.%' ?`,choices:[`Le compte claire, autorisé à se connecter depuis les adresses 192.168.10.x`,`Le compte claire, sur toutes les bases commençant par 192`,`Un rôle nommé claire`,`Une erreur de syntaxe`],answer:0,explanation:`Un compte MySQL est un couple nom@hôte ; % est un joker sur l'adresse d'origine.`},{prompt:`Pourquoi ne faut-il jamais utiliser le compte root dans le code d'une application ?`,choices:[`Si l'application est compromise, l'attaquant obtient tous les droits sur tout le serveur`,`Parce que root est plus lent`,`Parce que root ne peut pas lire les tables`,`Parce que root n'a pas de mot de passe`],answer:0,explanation:`Moindre privilège : une injection SQL avec le compte root pourrait supprimer toutes les bases ou créer des comptes.`},{prompt:`Dix commerciaux ont exactement les mêmes besoins. Quelle est la meilleure organisation ?`,choices:[`Créer un rôle r_commercial avec les droits, et l'attribuer à chacun`,`Partager un seul compte entre les dix`,`Donner ALL PRIVILEGES à chacun`,`Faire 10 fois la même série de GRANT, sans rôle`],answer:0,explanation:`Un rôle centralise les droits ; chaque personne garde un compte nominatif (traçabilité).`},{prompt:`Comment stocker le mot de passe des clients du site ?`,choices:[`Haché avec password_hash() en PHP, dans une colonne VARCHAR(255)`,`En clair, pour pouvoir le renvoyer par e-mail`,`Chiffré avec une clé stockée dans le code`,`En MD5`],answer:0,explanation:`Un hachage lent et salé (bcrypt / argon2 via password_hash) ; on vérifie avec password_verify. MD5 est cassé.`},{prompt:`Selon le RGPD, quelle mesure respecte le principe de minimisation ?`,choices:[`Ne pas demander la date de naissance si elle n'est pas utile au service`,`Garder toutes les données indéfiniment, au cas où`,`Copier la base de production sur les postes des développeurs`,`Ajouter une colonne pour chaque information disponible`],answer:0,explanation:`Minimisation : ne collecter et conserver que les données nécessaires à la finalité du traitement.`},{prompt:`À quoi sert WITH GRANT OPTION ?`,choices:[`À permettre à l'utilisateur de transmettre ses droits à d'autres`,`À donner tous les droits`,`À retirer un droit`,`À créer un utilisateur`],answer:0,explanation:`Un compte WITH GRANT OPTION peut lui-même faire des GRANT : à réserver aux administrateurs.`}]},{type:`saisie`,title:`Les instructions`,questions:[{prompt:`Quelle instruction SQL donne des droits à un utilisateur ?`,accept:[`GRANT`]},{prompt:`Quelle instruction SQL retire des droits à un utilisateur ?`,accept:[`REVOKE`]},{prompt:`Quel privilège autorise à appeler les procédures stockées ?`,accept:[`EXECUTE`]},{prompt:`Quelle commande (outil en ligne de commande) sauvegarde une base MySQL dans un fichier .sql ?`,accept:[`mysqldump`]},{prompt:`Complétez : CREATE USER 'app'@'localhost' __________ BY 'motdepasse';`,accept:[`IDENTIFIED`]}]}],code:null,data:null}};export{e as default};