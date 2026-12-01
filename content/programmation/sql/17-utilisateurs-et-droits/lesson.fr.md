---
number: 17
title: "Utilisateurs, droits et protection des données"
chapter: "Sécuriser la base"
description: "CREATE USER, GRANT, REVOKE, rôles, principe du moindre privilège, vues de sécurité, RGPD et sauvegardes."
concepts: [sql.utilisateurs, sql.grant-revoke, sql.roles, sql.moindre-privilege, sql.rgpd]
requires: [16-procedures-et-fonctions]
estimatedMinutes: 40
---

## Qui a le droit de faire quoi ?

Un serveur MySQL héberge souvent plusieurs bases et sert plusieurs
applications et personnes. Chaque connexion se fait avec un **compte
utilisateur**, qui ne doit avoir **que les droits nécessaires** à son travail.
C'est le rôle du **langage de contrôle des données** (LCD) : `GRANT` et
`REVOKE`.

> [!MYSQL]
> SQLite est une base dans un simple fichier, **sans** utilisateurs ni droits
> (c'est le système de fichiers qui protège l'accès) : les instructions de
> cette leçon sont propres aux SGBD serveurs comme MySQL. L'exercice est un
> questionnaire.

## Créer un utilisateur

Un compte MySQL est un couple **nom @ hôte** : l'hôte indique **d'où** la
connexion est autorisée.

```sql
CREATE USER 'app_technova'@'localhost'   IDENTIFIED BY 'Un-M0t-de-passe-l0ng!';
CREATE USER 'claire'@'192.168.10.%'       IDENTIFIED BY '…';   -- depuis le réseau interne
CREATE USER 'stats'@'%'                   IDENTIFIED BY '…';   -- depuis n'importe où (à éviter)

ALTER USER 'claire'@'192.168.10.%' IDENTIFIED BY 'nouveau…';   -- changer le mot de passe
DROP USER 'stats'@'%';                                          -- supprimer le compte
```

## Donner des droits : GRANT

```sql
GRANT privilèges ON portée TO utilisateur;
```

| Privilège | Autorise |
|---|---|
| `SELECT`, `INSERT`, `UPDATE`, `DELETE` | lire, ajouter, modifier, supprimer des lignes |
| `CREATE`, `ALTER`, `DROP`, `INDEX` | modifier la structure |
| `EXECUTE` | appeler les procédures et fonctions stockées |
| `CREATE VIEW`, `TRIGGER` | créer des vues, des déclencheurs |
| `ALL PRIVILEGES` | tout (sur la portée indiquée) |

| Portée | Signifie |
|---|---|
| `*.*` | toutes les bases (administration du serveur) |
| `technova.*` | toutes les tables de la base technova |
| `technova.produit` | une seule table |
| `technova.employe (nom, prenom)` | certaines colonnes (avec `SELECT (col) …`) |

```sql
-- L'application web lit le catalogue et enregistre les commandes, rien de plus
GRANT SELECT ON technova.produit   TO 'app_technova'@'localhost';
GRANT SELECT ON technova.categorie TO 'app_technova'@'localhost';
GRANT SELECT, INSERT ON technova.commande       TO 'app_technova'@'localhost';
GRANT SELECT, INSERT ON technova.ligne_commande TO 'app_technova'@'localhost';

-- L'accueil peut lire les noms et postes, mais pas les salaires
GRANT SELECT (nom, prenom, poste) ON technova.employe TO 'accueil'@'localhost';

-- Le service comptable peut exécuter les procédures, sans toucher aux tables
GRANT EXECUTE ON technova.* TO 'compta'@'localhost';
```

`WITH GRANT OPTION` autorise l'utilisateur à **transmettre** ses droits à
d'autres : à réserver aux administrateurs.

## Retirer des droits : REVOKE

```sql
REVOKE INSERT ON technova.commande FROM 'app_technova'@'localhost';
REVOKE ALL PRIVILEGES ON technova.* FROM 'stagiaire'@'localhost';

SHOW GRANTS FOR 'app_technova'@'localhost';   -- voir les droits d'un compte
```

> [!PIEGE]
> On écrit `GRANT … **TO**` mais `REVOKE … **FROM**`. Une inversion classique
> dans les copies !

## Les rôles (MySQL 8)

Plutôt que de répéter les mêmes `GRANT` pour chaque commercial, on crée un
**rôle** (un ensemble de droits) qu'on attribue aux personnes :

```sql
CREATE ROLE 'r_commercial';
GRANT SELECT ON technova.* TO 'r_commercial';
GRANT INSERT, UPDATE ON technova.commande TO 'r_commercial';

GRANT 'r_commercial' TO 'julie'@'%', 'thomas'@'%';
SET DEFAULT ROLE 'r_commercial' TO 'julie'@'%', 'thomas'@'%';
```

Quand les besoins du service changent, on modifie **le rôle**, une seule fois.

## Le principe du moindre privilège

> [!NOTE]
> Chaque compte n'a **que** les droits strictement nécessaires à sa mission.
> Si l'application est piratée (injection SQL, leçon 18), l'attaquant n'obtient
> que ces droits-là.

En pratique :

- **un compte par application** (et par usage), jamais le compte `root` dans
  le code d'un site ;
- l'application web n'a **pas** de droit `DROP`, `ALTER` ou `GRANT` ;
- on limite l'hôte (`'localhost'` si l'application est sur le même serveur) ;
- on restreint les **colonnes** (droits par colonne) ou les **lignes**
  visibles avec des **vues** : `GRANT SELECT ON technova.v_annuaire TO …`
  au lieu de la table `employe` ;
- on retire les droits (`REVOKE`, `DROP USER`) quand une personne change de
  poste ou quitte l'entreprise.

## Protéger les données personnelles (RGPD)

Le **Règlement général sur la protection des données** impose de protéger
toute information sur une personne identifiable (nom, e-mail, adresse IP…).
Côté base de données :

- **minimisation** : ne stocker que les données utiles au traitement ;
- **durée de conservation** limitée : purger ou anonymiser les données
  anciennes (un `DELETE` ou un `UPDATE` planifié) ;
- **contrôle d'accès** : droits minimaux, comptes nominatifs, traçabilité
  (journal des accès, déclencheurs d'audit) ;
- **sécurité** : mots de passe **hachés** (jamais en clair, ni chiffrés de
  façon réversible : en PHP, `password_hash` et `password_verify`),
  chiffrement des données sensibles et des sauvegardes, connexions en TLS ;
- **droits des personnes** : pouvoir extraire (accès, portabilité), corriger
  ou supprimer les données d'une personne sur demande.

> [!ASTUCE]
> La **pseudonymisation** remplace les données directement identifiantes par
> un identifiant (pour les statistiques, les tests) ; l'**anonymisation** rend
> l'identification impossible, même en croisant les données.

## Sauvegarder

Des droits bien réglés ne protègent pas d'une panne disque ou d'un
rançongiciel : il faut des **sauvegardes** régulières, testées, et stockées
ailleurs que sur le serveur.

```bash
mysqldump -u sauvegarde -p technova > technova_2026-03-12.sql   # sauvegarde
mysql     -u admin      -p technova < technova_2026-03-12.sql   # restauration
```

> [!BTS]
> L'épreuve écrite contient presque toujours une partie **cybersécurité** :
> écrire les `GRANT` / `REVOKE` adaptés à une situation, justifier le principe
> du moindre privilège, proposer une vue pour masquer des colonnes, ou
> identifier une donnée personnelle et la mesure RGPD correspondante.

> [!RESUME]
> - `CREATE USER 'nom'@'hôte' IDENTIFIED BY '…';`
> - `GRANT privilèges ON base.table TO utilisateur;` /
>   `REVOKE privilèges ON base.table FROM utilisateur;`
> - Rôles : `CREATE ROLE`, `GRANT rôle TO utilisateur`.
> - Moindre privilège, un compte par application, vues de sécurité.
> - RGPD : minimiser, limiter la durée, contrôler l'accès, hacher les mots de
>   passe, sauvegarder.
