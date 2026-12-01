---
number: 16
title: "Procédures stockées et fonctions (MySQL)"
chapter: "Programmer la base"
description: "Programmer dans le SGBD : CREATE PROCEDURE et CALL, paramètres IN / OUT, variables, IF, boucles, curseurs, et fonctions stockées."
concepts: [sql.procedure, sql.fonction-stockee, sql.variables, sql.curseur]
requires: [15-declencheurs]
estimatedMinutes: 50
---

## Du code rangé dans la base

Une **procédure stockée** est un programme (des instructions SQL, des
variables, des conditions, des boucles) **enregistré dans la base** et exécuté
par le SGBD quand on l'appelle. Une **fonction stockée** est une procédure qui
**renvoie une valeur** et s'utilise dans une requête, comme `ROUND` ou
`CONCAT`.

Avantages :

- **réutilisation** : la même règle (« valider une commande ») est codée une
  fois, et appelée depuis le site web, l'application interne, un script…
- **sécurité** : on peut donner le droit d'**exécuter** une procédure sans
  donner le droit de modifier directement les tables (leçon 17) ;
- **performance** : plusieurs requêtes s'exécutent sur le serveur en un seul
  aller-retour.

> [!MYSQL]
> SQLite n'a **ni procédures ni fonctions stockées** (on les écrit dans le
> langage de l'application) : les exemples de cette leçon ne s'exécutent donc
> pas sur ce site. L'exercice est un questionnaire. Pour vous entraîner,
> installez MySQL ou MariaDB (avec XAMPP, WAMP ou Docker) et utilisez
> phpMyAdmin ou MySQL Workbench.

## Créer et appeler une procédure

```sql
DELIMITER //
CREATE PROCEDURE produits_en_rupture()
BEGIN
  SELECT nom, prix FROM produit WHERE stock = 0;
END //
DELIMITER ;

CALL produits_en_rupture();
```

Comme pour les déclencheurs, `DELIMITER` permet d'écrire des `;` dans le corps.

## Les paramètres : IN, OUT, INOUT

| Mode | Rôle |
|---|---|
| `IN` (par défaut) | valeur **reçue** par la procédure |
| `OUT` | valeur **renvoyée** à l'appelant |
| `INOUT` | reçue, modifiée, et renvoyée |

```sql
DELIMITER //
CREATE PROCEDURE produits_categorie(IN p_libelle VARCHAR(50))
BEGIN
  SELECT p.nom, p.prix
  FROM   produit p
  JOIN   categorie c ON c.id = p.id_categorie
  WHERE  c.libelle = p_libelle;
END //

CREATE PROCEDURE nb_commandes_client(IN p_id_client INT, OUT p_nb INT)
BEGIN
  SELECT COUNT(*) INTO p_nb FROM commande WHERE id_client = p_id_client;
END //
DELIMITER ;

CALL produits_categorie('Stockage');
CALL nb_commandes_client(1, @nb);   -- @nb : variable de session qui reçoit le résultat
SELECT @nb;                          -- 3
```

> [!ASTUCE]
> Préfixez les paramètres (`p_`) et les variables (`v_`) : un paramètre nommé
> comme une colonne (`id_client`) rendrait `WHERE id_client = id_client`
> toujours vrai !

## Variables, conditions et boucles

```sql
DELIMITER //
CREATE PROCEDURE reapprovisionner(IN p_id_produit INT, IN p_seuil INT)
BEGIN
  DECLARE v_stock INT;                       -- variable locale (au début du bloc)
  SELECT stock INTO v_stock FROM produit WHERE id = p_id_produit;

  IF v_stock IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Produit inconnu';
  ELSEIF v_stock < p_seuil THEN
    UPDATE produit SET stock = p_seuil * 2 WHERE id = p_id_produit;
  ELSE
    SELECT 'Stock suffisant' AS message;
  END IF;
END //
DELIMITER ;
```

- `DECLARE nom TYPE [DEFAULT valeur];` déclare une variable locale ;
- `SET v = expression;` ou `SELECT … INTO v …` lui donne une valeur ;
- `IF … THEN … ELSEIF … ELSE … END IF;` et `CASE … END CASE;` ;
- boucles : `WHILE condition DO … END WHILE;`,
  `REPEAT … UNTIL condition END REPEAT;`, et `LOOP` avec `LEAVE`.

```sql
-- Créer les 12 lignes d'objectifs mensuels d'une année
DECLARE v_mois INT DEFAULT 1;
WHILE v_mois <= 12 DO
  INSERT INTO objectif (annee, mois, montant) VALUES (p_annee, v_mois, 10000);
  SET v_mois = v_mois + 1;
END WHILE;
```

## Les curseurs : parcourir un résultat ligne par ligne

Un **curseur** permet de traiter les lignes d'un `SELECT` **une par une**
(rarement indispensable : une seule requête ensembliste est presque toujours
plus simple et plus rapide).

```sql
DELIMITER //
CREATE PROCEDURE relancer_clients_inactifs()
BEGIN
  DECLARE v_fini BOOLEAN DEFAULT FALSE;
  DECLARE v_email VARCHAR(100);
  DECLARE cur CURSOR FOR
    SELECT email FROM client cl
    WHERE NOT EXISTS (SELECT * FROM commande c WHERE c.id_client = cl.id)
      AND email IS NOT NULL;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_fini = TRUE;  -- fin du résultat

  OPEN cur;
  boucle: LOOP
    FETCH cur INTO v_email;                -- ligne suivante
    IF v_fini THEN LEAVE boucle; END IF;
    INSERT INTO mail_a_envoyer (destinataire, objet) VALUES (v_email, 'Vous nous manquez !');
  END LOOP;
  CLOSE cur;
END //
DELIMITER ;
```

L'ordre des déclarations est imposé : **variables**, puis **curseurs**, puis
**gestionnaires** (`HANDLER`).

## Les fonctions stockées

Une fonction **renvoie une valeur** avec `RETURN` et s'utilise dans une
requête :

```sql
DELIMITER //
CREATE FUNCTION prix_ttc(p_prix_ht DECIMAL(8,2))
RETURNS DECIMAL(8,2)
DETERMINISTIC
BEGIN
  RETURN ROUND(p_prix_ht * 1.2, 2);
END //

CREATE FUNCTION ca_client(p_id_client INT)
RETURNS DECIMAL(10,2)
READS SQL DATA
BEGIN
  DECLARE v_total DECIMAL(10,2);
  SELECT COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) INTO v_total
  FROM   commande c JOIN ligne_commande lc ON lc.id_commande = c.id
  WHERE  c.id_client = p_id_client AND c.statut <> 'annulée';
  RETURN v_total;
END //
DELIMITER ;

SELECT nom, prix, prix_ttc(prix) AS ttc FROM produit;
SELECT nom, prenom, ca_client(id) AS ca FROM client ORDER BY ca DESC;
```

`DETERMINISTIC` (même entrée → même résultat) ou `READS SQL DATA` (la fonction
lit des tables) sont exigés par MySQL lorsque la journalisation binaire est
active.

## Procédure, fonction ou déclencheur ?

| | Procédure | Fonction | Déclencheur |
|---|---|---|---|
| Lancement | `CALL p(…)` | dans une requête : `SELECT f(…)` | automatique (INSERT, UPDATE, DELETE) |
| Renvoie | des résultats, des paramètres `OUT` | **une** valeur (`RETURN`) | rien |
| Paramètres | `IN`, `OUT`, `INOUT` | `IN` uniquement | aucun (`NEW`, `OLD`) |
| Usage typique | un traitement complet (valider une commande) | un calcul réutilisable | une règle toujours vraie |

```sql
SHOW PROCEDURE STATUS;  SHOW FUNCTION STATUS;     -- lister
DROP PROCEDURE IF EXISTS reapprovisionner;        -- supprimer
DROP FUNCTION  IF EXISTS prix_ttc;
```

> [!PHP]
> Depuis PHP avec PDO : `$stmt = $pdo->prepare('CALL produits_categorie(?)');
> $stmt->execute(['Stockage']); $produits = $stmt->fetchAll();`. Pour un
> paramètre `OUT`, on passe une variable de session :
> `$pdo->exec('CALL nb_commandes_client(1, @nb)');` puis
> `$pdo->query('SELECT @nb')->fetchColumn();`.

> [!BTS]
> À l'écrit, on vous demande d'écrire ou de compléter une procédure ou une
> fonction courte : la structure `DELIMITER // CREATE … BEGIN … END //`, les
> paramètres typés, `DECLARE`, `SELECT … INTO`, un `IF` et éventuellement une
> boucle. Soignez l'indentation et n'oubliez pas les `;` à la fin de chaque
> instruction du corps.

> [!RESUME]
> - `CREATE PROCEDURE nom(IN p TYPE, OUT r TYPE) BEGIN … END` ; `CALL nom(…)`.
> - `CREATE FUNCTION nom(p TYPE) RETURNS TYPE DETERMINISTIC BEGIN … RETURN … END`.
> - `DECLARE`, `SET`, `SELECT … INTO`, `IF … END IF`, `WHILE … END WHILE`.
> - Curseur : `DECLARE … CURSOR FOR`, `HANDLER FOR NOT FOUND`, `OPEN`,
>   `FETCH`, `CLOSE`.
