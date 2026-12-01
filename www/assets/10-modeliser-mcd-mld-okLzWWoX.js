var e={summary:{number:10,title:`Modéliser : du MCD au schéma relationnel`,chapter:`Concevoir une base`,description:`Méthode Merise : entités, associations, cardinalités, passage du MCD au MLD, formes normales, et équivalences avec UML.`,concepts:[`sql.mcd`,`sql.cardinalites`,`sql.passage-mld`,`sql.normalisation`],items:[],requires:[`09-recapitulatif-requetes`],estimatedMinutes:55,track:`programmation/sql`,slug:`10-modeliser-mcd-mld`,hasExercise:!0,stepTypes:[`qcm`,`saisie`],exerciseTitle:`Le cahier des charges de VéloCité`,exerciseType:`exercise`},html:`<h2 id="pourquoi-modeliser-avant-de-creer">Pourquoi modéliser avant de créer ?</h2>
<p>Avant d&#39;écrire le moindre <code>CREATE TABLE</code>, il faut décider <strong>quelles tables</strong>
créer, avec <strong>quelles colonnes</strong> et <strong>quels liens</strong>. Une mauvaise structure se
paie pendant toute la vie de l&#39;application : doublons, incohérences, requêtes
impossibles. En France (et au BTS), on utilise la méthode <strong>Merise</strong>, en trois
niveaux :</p>
<table>
<thead>
<tr>
<th>Niveau</th>
<th>Question</th>
<th>Livrable</th>
</tr>
</thead>
<tbody><tr>
<td><strong>Conceptuel</strong></td>
<td>De quoi parle-t-on ?</td>
<td><strong>MCD</strong> : entités, associations, cardinalités</td>
</tr>
<tr>
<td><strong>Logique</strong></td>
<td>Avec quelles tables ?</td>
<td><strong>MLD</strong> (schéma relationnel)</td>
</tr>
<tr>
<td><strong>Physique</strong></td>
<td>Dans quel SGBD ?</td>
<td><strong>MPD</strong> : le script SQL (<code>CREATE TABLE</code>)</td>
</tr>
</tbody></table>
<p>Tout part des <strong>règles de gestion</strong> fournies par l&#39;énoncé, par exemple :</p>
<ul>
<li>RG1 : un client est identifié par un numéro ; on connaît son nom et sa ville ;</li>
<li>RG2 : une commande est passée par <strong>un seul</strong> client ; un client peut passer
<strong>plusieurs</strong> commandes (ou aucune) ;</li>
<li>RG3 : une commande porte sur <strong>un ou plusieurs</strong> produits, en une certaine
<strong>quantité</strong> ; un produit peut figurer dans plusieurs commandes.</li>
</ul>
<h2 id="le-mcd">Le MCD</h2>
<h3 id="entites-et-proprietes">Entités et propriétés</h3>
<p>Une <strong>entité</strong> représente un objet du domaine (client, produit, commande).
Elle a des <strong>propriétés</strong> (nom, prix…) et un <strong>identifiant</strong> (souligné), qui
distingue chaque occurrence.</p>
<h3 id="associations">Associations</h3>
<p>Une <strong>association</strong> relie des entités et porte un <strong>verbe</strong> : un client
<em>passe</em> une commande, une commande <em>contient</em> des produits. Une association
peut porter des <strong>propriétés</strong> : la <strong>quantité</strong> n&#39;appartient ni à la commande
ni au produit, mais au <strong>couple</strong> (commande, produit).</p>
<pre class="code-block" data-lang="text"><code class="hljs">   CLIENT (id_client, nom, ville)
      │ 0,n
   ( PASSER )
      │ 1,1
   COMMANDE (id_commande, date_commande, statut)
      │ 1,n
   ( CONTENIR : quantite )          ← propriété portée par l&#39;association
      │ 0,n
   PRODUIT (id_produit, nom, prix, stock)
      │ 1,1
   ( APPARTENIR )
      │ 0,n
   CATEGORIE (id_categorie, libelle)</code></pre>
<p>(Dans un vrai MCD, les entités sont des rectangles, les associations des
ovales, et l&#39;identifiant est souligné ; ici, il est écrit en premier.)</p>
<h3 id="les-cardinalites">Les cardinalités</h3>
<p>Chaque « patte » d&#39;une association porte un couple <strong>(minimum, maximum)</strong> qui
répond à la question : « <strong>pour une</strong> occurrence de cette entité, combien de
fois participe-t-elle à l&#39;association ? »</p>
<table>
<thead>
<tr>
<th>Cardinalité</th>
<th>Se lit</th>
<th>Exemple</th>
</tr>
</thead>
<tbody><tr>
<td><strong>0,1</strong></td>
<td>au plus une fois (facultatif)</td>
<td>un employé a 0 ou 1 place de parking</td>
</tr>
<tr>
<td><strong>1,1</strong></td>
<td>exactement une fois</td>
<td>une commande est passée par 1 et 1 seul client</td>
</tr>
<tr>
<td><strong>0,n</strong></td>
<td>autant de fois qu&#39;on veut, même zéro</td>
<td>un client passe 0 à n commandes</td>
</tr>
<tr>
<td><strong>1,n</strong></td>
<td>au moins une fois</td>
<td>une commande contient 1 à n produits</td>
</tr>
</tbody></table>
<aside class="callout callout-note"><p class="callout-title">À retenir</p><p>On lit les cardinalités <strong>du côté de l&#39;entité</strong> : la patte <code>CLIENT —0,n— PASSE</code>
se lit « <strong>un client</strong> passe <strong>0 à n</strong> commandes » ; la patte
<code>COMMANDE —1,1— PASSE</code> se lit « <strong>une commande</strong> est passée par <strong>1 et 1
seul</strong> client ».</p>
</aside>
<h3 id="l-39-association-reflexive">L&#39;association réflexive</h3>
<p>Une association peut relier une entité <strong>à elle-même</strong>, avec deux rôles :
un EMPLOYÉ (0,1 : <em>est dirigé par</em>) — DIRIGER — EMPLOYÉ (0,n : <em>dirige</em>).</p>
<h2 id="le-passage-au-schema-relationnel-mld">Le passage au schéma relationnel (MLD)</h2>
<p>Quatre règles suffisent pour presque tous les sujets.</p>
<p><strong>Règle 1 — chaque entité devient une table.</strong> Ses propriétés deviennent des
colonnes ; son identifiant devient la <strong>clé primaire</strong>.</p>
<p><strong>Règle 2 — association « un à plusieurs » (une patte en x,1, l&#39;autre en
x,n) : clé étrangère.</strong> L&#39;identifiant de l&#39;entité côté <strong>x,n</strong> devient une
<strong>clé étrangère</strong> dans la table de l&#39;entité côté <strong>x,1</strong>.</p>
<p>« Une commande est passée par <strong>1</strong> client » → la commande <strong>contient</strong> le
numéro de son client :</p>
<div class="mld"><p>client (<u>id</u>, nom, ville)<br>
commande (<u>id</u>, date_commande, statut, #id_client)</p>
</div><p>Une cardinalité <strong>1,1</strong> donne une clé étrangère <strong>obligatoire</strong> (<code>NOT NULL</code>) ;
<strong>0,1</strong> donne une clé étrangère <strong>facultative</strong> (NULL autorisé).</p>
<p><strong>Règle 3 — association « plusieurs à plusieurs » (deux pattes en x,n) :
nouvelle table.</strong> L&#39;association devient une table, dont la clé primaire est
<strong>composée des deux clés étrangères</strong> ; elle reçoit les propriétés de
l&#39;association.</p>
<div class="mld"><p>ligne_commande (<u>#id_commande, #id_produit</u>, quantite)</p>
</div><p><strong>Règle 4 — association « un à un » (0,1 – 1,1) : clé étrangère du côté 1,1</strong>,
avec une contrainte <code>UNIQUE</code> (une seule ligne peut y faire référence).</p>
<p><strong>Cas particulier — association réflexive :</strong> une clé étrangère qui
référence la même table, comme <code>employe (…, #id_responsable)</code>.</p>
<aside class="callout callout-warning"><p class="callout-title">Piège courant</p><p>L&#39;erreur classique est de placer la clé étrangère <strong>du mauvais côté</strong> :
mettre une liste de commandes dans <code>client</code> est impossible (une colonne ne
contient qu&#39;<strong>une</strong> valeur). La clé étrangère va toujours du côté où le
maximum est <strong>1</strong> : chaque commande a <strong>un</strong> client.</p>
</aside>
<h2 id="les-formes-normales">Les formes normales</h2>
<p>La <strong>normalisation</strong> vérifie qu&#39;une table ne contient pas de redondance.</p>
<ul>
<li><strong>1re forme normale (1FN)</strong> : chaque colonne contient une valeur
<strong>atomique</strong> (pas de liste « Lyon, Paris », pas de colonnes <code>tel1</code>,
<code>tel2</code>, <code>tel3</code>).</li>
<li><strong>2e forme normale (2FN)</strong> : 1FN, et chaque colonne non-clé dépend de
<strong>toute</strong> la clé primaire. Dans <code>ligne_commande (#id_commande, #id_produit, quantite, nom_produit)</code>, <code>nom_produit</code> ne dépend que d&#39;<code>id_produit</code> : il doit
rester dans <code>produit</code>.</li>
<li><strong>3e forme normale (3FN)</strong> : 2FN, et aucune colonne non-clé ne dépend d&#39;une
<strong>autre colonne non-clé</strong>. Dans <code>client (id, nom, code_postal, ville)</code>,
la ville dépend du code postal (dépendance <strong>transitive</strong>) : en toute rigueur,
il faudrait une table des communes.</li>
</ul>
<aside class="callout callout-tip"><p class="callout-title">Bonne pratique</p><p>Un MCD bien construit (chaque information à sa place, associations n-n
transformées en tables) donne <strong>directement</strong> un schéma en 3FN. Les formes
normales servent surtout à <strong>critiquer</strong> un schéma donné : « quelle
redondance voyez-vous ? » est une question fréquente.</p>
</aside>
<h2 id="heritage-specialisation">Héritage (spécialisation)</h2>
<p>Quand plusieurs entités partagent des propriétés (un PERSONNEL est soit
MÉDECIN, soit INFIRMIER), on peut les représenter par une entité <strong>générique</strong>
et des entités <strong>spécialisées</strong>. Au passage au MLD, la solution la plus
courante crée une table par entité, et la clé primaire de chaque table
spécialisée est <strong>aussi</strong> une clé étrangère vers la table générique :</p>
<div class="mld"><p>personnel (<u>id</u>, nom, prenom, date_embauche)<br>
medecin (<u>#id</u>, specialite)<br>
infirmier (<u>#id</u>, service_garde)</p>
</div><h2 id="et-uml">Et UML ?</h2>
<p>En développement objet, on représente la même structure avec un <strong>diagramme
de classes UML</strong>. Les <strong>multiplicités</strong> UML correspondent aux cardinalités,
mais s&#39;écrivent <strong>de l&#39;autre côté</strong> de l&#39;association, et avec une autre
notation :</p>
<table>
<thead>
<tr>
<th>Merise (côté de l&#39;entité)</th>
<th>UML (côté opposé)</th>
</tr>
</thead>
<tbody><tr>
<td>0,1</td>
<td>0..1</td>
</tr>
<tr>
<td>1,1</td>
<td>1</td>
</tr>
<tr>
<td>0,n</td>
<td>0..* (ou *)</td>
</tr>
<tr>
<td>1,n</td>
<td>1..*</td>
</tr>
</tbody></table>
<p>Ainsi, « un client passe 0 à n commandes » s&#39;écrit en UML <code>Client 1 —— 0..* Commande</code> : le <code>0..*</code> est placé <strong>près de Commande</strong>.</p>
<aside class="callout callout-tip"><p class="callout-title">Pour l’examen</p><p>Les questions types : compléter des cardinalités à partir des règles de
gestion, justifier une cardinalité, traduire un MCD en schéma relationnel,
repérer une redondance (forme normale), ou ajouter une entité pour une
nouvelle règle de gestion. Justifiez toujours avec une phrase : « une
commande est passée par un et un seul client, donc… ».</p>
</aside>
<aside class="callout callout-summary"><p class="callout-title">En résumé</p><p></p>
<ul>
<li>MCD : entités (identifiant souligné), associations (verbe, propriétés),
cardinalités (min, max) lues du côté de l&#39;entité.</li>
<li>x,1 — x,n → clé étrangère côté x,1 (NOT NULL si 1,1).</li>
<li>x,n — x,n → table d&#39;association, clé primaire = les deux clés étrangères.</li>
<li>1FN : valeurs atomiques ; 2FN : dépend de toute la clé ; 3FN : pas de
dépendance entre colonnes non-clés.</li>
</ul>
</aside>
`,exercise:{number:10,title:`Le cahier des charges de VéloCité`,type:`exercise`,hints:[`<p>Lisez chaque cardinalité « pour UNE occurrence de l&#39;entité de ce côté » : un vélo est rattaché à combien de stations ?</p>
`,`<p>La clé étrangère va toujours du côté où le maximum est 1. Deux maximums à n → une table d&#39;association.</p>
`],storyHtml:`<p>L&#39;agence <strong>VéloCité</strong> loue des vélos en libre-service. Vous participez à la
conception de sa base de données. Règles de gestion : un <strong>abonné</strong> peut
effectuer plusieurs <strong>locations</strong> (ou aucune) ; une location concerne <strong>un
seul vélo</strong> et <strong>un seul abonné</strong> ; un vélo est rattaché à <strong>une station</strong> ;
une station accueille <strong>plusieurs</strong> vélos ; un vélo peut subir plusieurs
<strong>réparations</strong>, chacune pouvant concerner plusieurs <strong>pièces</strong> en une
certaine quantité.</p>
`,instructionsHtml:``,solutionNotesHtml:``,solutionAfterAttempts:2,passScore:.8,steps:[{type:`qcm`,title:`Cardinalités et passage au MLD`,questions:[{prompt:`« Une location concerne un seul vélo. » Quelle cardinalité porte la patte LOCATION de l'association LOCATION — VÉLO ?`,choices:[`1,1`,`0,1`,`1,n`,`0,n`],answer:0,explanation:`Chaque location concerne exactement un vélo : minimum 1, maximum 1.`},{prompt:`« Un abonné peut effectuer plusieurs locations, ou aucune. » Quelle cardinalité côté ABONNÉ ?`,choices:[`0,n`,`1,n`,`1,1`,`0,1`],answer:0,explanation:`Minimum 0 (un abonné peut ne jamais louer), maximum n.`},{prompt:`Association VÉLO (1,1) — ÊTRE RATTACHÉ — STATION (0,n). Où va la clé étrangère ?`,choices:[`#id_station dans la table velo`,`#id_velo dans la table station`,`dans une nouvelle table velo_station`,`dans les deux tables`],answer:0,explanation:`La clé étrangère va du côté où le maximum est 1 : chaque vélo a une station.`},{prompt:`Une réparation utilise plusieurs pièces, une pièce sert à plusieurs réparations, avec une quantité. Que devient l'association au MLD ?`,choices:[`Une table utiliser(#id_reparation, #id_piece, quantite)`,`Une clé étrangère #id_piece dans reparation`,`Une colonne quantite dans piece`,`Rien, elle disparaît`],answer:0,explanation:`Association plusieurs à plusieurs (x,n des deux côtés) : nouvelle table, clé primaire composée des deux clés étrangères, plus la propriété portée.`},{prompt:`La cardinalité 1,1 côté VÉLO se traduit dans la table velo par…`,choices:[`une clé étrangère #id_station NOT NULL`,`une clé étrangère #id_station qui peut être NULL`,`une contrainte UNIQUE sur id_station`,`une clé primaire composée`],answer:0,explanation:`1,1 : le vélo a obligatoirement une station, donc la clé étrangère est obligatoire (NOT NULL). Avec 0,1, elle serait facultative.`},{prompt:`La table abonne(id, nom, telephones) stocke « 0601020304, 0611223344 » dans telephones. Quelle forme normale n'est pas respectée ?`,choices:[`1re forme normale`,`2e forme normale`,`3e forme normale`,`Aucune, c'est correct`],answer:0,explanation:`La 1FN exige des valeurs atomiques : une liste de numéros dans une seule colonne la viole.`},{prompt:`Dans station(id, nom, code_postal, ville), la ville dépend du code postal. Quelle forme normale est en cause ?`,choices:[`3e forme normale`,`1re forme normale`,`2e forme normale`,`Aucune`],answer:0,explanation:`Une colonne non-clé (ville) dépend d'une autre colonne non-clé (code_postal) : dépendance transitive, contraire à la 3FN.`},{prompt:`Un abonné peut parrainer d'autres abonnés ; chacun a au plus un parrain. Comment le traduire ?`,choices:[`Une clé étrangère #id_parrain dans abonne, qui référence abonne`,`Une table parrain séparée`,`Une colonne filleuls dans abonne`,`Une clé primaire composée dans abonne`],answer:0,explanation:`C'est une association réflexive (0,1 — 0,n) : une clé étrangère facultative vers la même table.`},{prompt:`En UML, « une station accueille 0 à n vélos ; un vélo est dans 1 station » s'écrit…`,choices:[`Station 1 —— 0..* Velo`,`Station 0..* —— 1 Velo`,`Station 0,n —— 1,1 Velo`,`Station * —— * Velo`],answer:0,explanation:`En UML, la multiplicité s'écrit du côté opposé : 0..* près de Velo (une station a 0..* vélos), 1 près de Station.`}]},{type:`saisie`,title:`Le vocabulaire de la modélisation`,questions:[{prompt:`Quelle propriété d'une entité permet de distinguer chacune de ses occurrences (et devient la clé primaire) ?`,accept:[`identifiant`,`l'identifiant`,`un identifiant`]},{prompt:`Au MLD, quel symbole précède le nom d'une clé étrangère ?`,accept:[`#`,`dièse`,`diese`,`le dièse`]},{prompt:`Quel est le nom de la méthode de conception (MCD, MLD, MPD) utilisée en France ?`,accept:[`Merise`,`la méthode Merise`]},{prompt:`Une association qui relie une entité à elle-même est dite…`,accept:[`réflexive`,`reflexive`]}]}],code:null,data:null}};export{e as default};