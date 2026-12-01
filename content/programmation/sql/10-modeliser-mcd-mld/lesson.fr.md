---
number: 10
title: "Modéliser : du MCD au schéma relationnel"
chapter: "Concevoir une base"
description: "Méthode Merise : entités, associations, cardinalités, passage du MCD au MLD, formes normales, et équivalences avec UML."
concepts: [sql.mcd, sql.cardinalites, sql.passage-mld, sql.normalisation]
requires: [09-recapitulatif-requetes]
estimatedMinutes: 55
---

## Pourquoi modéliser avant de créer ?

Avant d'écrire le moindre `CREATE TABLE`, il faut décider **quelles tables**
créer, avec **quelles colonnes** et **quels liens**. Une mauvaise structure se
paie pendant toute la vie de l'application : doublons, incohérences, requêtes
impossibles. En France (et au BTS), on utilise la méthode **Merise**, en trois
niveaux :

| Niveau | Question | Livrable |
|---|---|---|
| **Conceptuel** | De quoi parle-t-on ? | **MCD** : entités, associations, cardinalités |
| **Logique** | Avec quelles tables ? | **MLD** (schéma relationnel) |
| **Physique** | Dans quel SGBD ? | **MPD** : le script SQL (`CREATE TABLE`) |

Tout part des **règles de gestion** fournies par l'énoncé, par exemple :

- RG1 : un client est identifié par un numéro ; on connaît son nom et sa ville ;
- RG2 : une commande est passée par **un seul** client ; un client peut passer
  **plusieurs** commandes (ou aucune) ;
- RG3 : une commande porte sur **un ou plusieurs** produits, en une certaine
  **quantité** ; un produit peut figurer dans plusieurs commandes.

## Le MCD

### Entités et propriétés

Une **entité** représente un objet du domaine (client, produit, commande).
Elle a des **propriétés** (nom, prix…) et un **identifiant** (souligné), qui
distingue chaque occurrence.

### Associations

Une **association** relie des entités et porte un **verbe** : un client
*passe* une commande, une commande *contient* des produits. Une association
peut porter des **propriétés** : la **quantité** n'appartient ni à la commande
ni au produit, mais au **couple** (commande, produit).

```text
   CLIENT (id_client, nom, ville)
      │ 0,n
   ( PASSER )
      │ 1,1
   COMMANDE (id_commande, date_commande, statut)
      │ 1,n
   ( CONTENIR : quantite )          ← propriété portée par l'association
      │ 0,n
   PRODUIT (id_produit, nom, prix, stock)
      │ 1,1
   ( APPARTENIR )
      │ 0,n
   CATEGORIE (id_categorie, libelle)
```

(Dans un vrai MCD, les entités sont des rectangles, les associations des
ovales, et l'identifiant est souligné ; ici, il est écrit en premier.)

### Les cardinalités

Chaque « patte » d'une association porte un couple **(minimum, maximum)** qui
répond à la question : « **pour une** occurrence de cette entité, combien de
fois participe-t-elle à l'association ? »

| Cardinalité | Se lit | Exemple |
|---|---|---|
| **0,1** | au plus une fois (facultatif) | un employé a 0 ou 1 place de parking |
| **1,1** | exactement une fois | une commande est passée par 1 et 1 seul client |
| **0,n** | autant de fois qu'on veut, même zéro | un client passe 0 à n commandes |
| **1,n** | au moins une fois | une commande contient 1 à n produits |

> [!NOTE]
> On lit les cardinalités **du côté de l'entité** : la patte `CLIENT —0,n— PASSE`
> se lit « **un client** passe **0 à n** commandes » ; la patte
> `COMMANDE —1,1— PASSE` se lit « **une commande** est passée par **1 et 1
> seul** client ».

### L'association réflexive

Une association peut relier une entité **à elle-même**, avec deux rôles :
un EMPLOYÉ (0,1 : *est dirigé par*) — DIRIGER — EMPLOYÉ (0,n : *dirige*).

## Le passage au schéma relationnel (MLD)

Quatre règles suffisent pour presque tous les sujets.

**Règle 1 — chaque entité devient une table.** Ses propriétés deviennent des
colonnes ; son identifiant devient la **clé primaire**.

**Règle 2 — association « un à plusieurs » (une patte en x,1, l'autre en
x,n) : clé étrangère.** L'identifiant de l'entité côté **x,n** devient une
**clé étrangère** dans la table de l'entité côté **x,1**.

« Une commande est passée par **1** client » → la commande **contient** le
numéro de son client :

<div class="mld">

client (<u>id</u>, nom, ville)<br>
commande (<u>id</u>, date_commande, statut, #id_client)

</div>

Une cardinalité **1,1** donne une clé étrangère **obligatoire** (`NOT NULL`) ;
**0,1** donne une clé étrangère **facultative** (NULL autorisé).

**Règle 3 — association « plusieurs à plusieurs » (deux pattes en x,n) :
nouvelle table.** L'association devient une table, dont la clé primaire est
**composée des deux clés étrangères** ; elle reçoit les propriétés de
l'association.

<div class="mld">

ligne_commande (<u>#id_commande, #id_produit</u>, quantite)

</div>

**Règle 4 — association « un à un » (0,1 – 1,1) : clé étrangère du côté 1,1**,
avec une contrainte `UNIQUE` (une seule ligne peut y faire référence).

**Cas particulier — association réflexive :** une clé étrangère qui
référence la même table, comme `employe (…, #id_responsable)`.

> [!PIEGE]
> L'erreur classique est de placer la clé étrangère **du mauvais côté** :
> mettre une liste de commandes dans `client` est impossible (une colonne ne
> contient qu'**une** valeur). La clé étrangère va toujours du côté où le
> maximum est **1** : chaque commande a **un** client.

## Les formes normales

La **normalisation** vérifie qu'une table ne contient pas de redondance.

- **1re forme normale (1FN)** : chaque colonne contient une valeur
  **atomique** (pas de liste « Lyon, Paris », pas de colonnes `tel1`,
  `tel2`, `tel3`).
- **2e forme normale (2FN)** : 1FN, et chaque colonne non-clé dépend de
  **toute** la clé primaire. Dans `ligne_commande (#id_commande, #id_produit,
  quantite, nom_produit)`, `nom_produit` ne dépend que d'`id_produit` : il doit
  rester dans `produit`.
- **3e forme normale (3FN)** : 2FN, et aucune colonne non-clé ne dépend d'une
  **autre colonne non-clé**. Dans `client (id, nom, code_postal, ville)`,
  la ville dépend du code postal (dépendance **transitive**) : en toute rigueur,
  il faudrait une table des communes.

> [!ASTUCE]
> Un MCD bien construit (chaque information à sa place, associations n-n
> transformées en tables) donne **directement** un schéma en 3FN. Les formes
> normales servent surtout à **critiquer** un schéma donné : « quelle
> redondance voyez-vous ? » est une question fréquente.

## Héritage (spécialisation)

Quand plusieurs entités partagent des propriétés (un PERSONNEL est soit
MÉDECIN, soit INFIRMIER), on peut les représenter par une entité **générique**
et des entités **spécialisées**. Au passage au MLD, la solution la plus
courante crée une table par entité, et la clé primaire de chaque table
spécialisée est **aussi** une clé étrangère vers la table générique :

<div class="mld">

personnel (<u>id</u>, nom, prenom, date_embauche)<br>
medecin (<u>#id</u>, specialite)<br>
infirmier (<u>#id</u>, service_garde)

</div>

## Et UML ?

En développement objet, on représente la même structure avec un **diagramme
de classes UML**. Les **multiplicités** UML correspondent aux cardinalités,
mais s'écrivent **de l'autre côté** de l'association, et avec une autre
notation :

| Merise (côté de l'entité) | UML (côté opposé) |
|---|---|
| 0,1 | 0..1 |
| 1,1 | 1 |
| 0,n | 0..* (ou *) |
| 1,n | 1..* |

Ainsi, « un client passe 0 à n commandes » s'écrit en UML `Client 1 —— 0..*
Commande` : le `0..*` est placé **près de Commande**.

> [!BTS]
> Les questions types : compléter des cardinalités à partir des règles de
> gestion, justifier une cardinalité, traduire un MCD en schéma relationnel,
> repérer une redondance (forme normale), ou ajouter une entité pour une
> nouvelle règle de gestion. Justifiez toujours avec une phrase : « une
> commande est passée par un et un seul client, donc… ».

> [!RESUME]
> - MCD : entités (identifiant souligné), associations (verbe, propriétés),
>   cardinalités (min, max) lues du côté de l'entité.
> - x,1 — x,n → clé étrangère côté x,1 (NOT NULL si 1,1).
> - x,n — x,n → table d'association, clé primaire = les deux clés étrangères.
> - 1FN : valeurs atomiques ; 2FN : dépend de toute la clé ; 3FN : pas de
>   dépendance entre colonnes non-clés.
