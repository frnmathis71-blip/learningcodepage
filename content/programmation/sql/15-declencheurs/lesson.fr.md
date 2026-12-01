---
number: 15
title: "Les déclencheurs (triggers)"
chapter: "Programmer la base"
description: "Exécuter automatiquement du SQL à chaque INSERT, UPDATE ou DELETE : BEFORE / AFTER, NEW et OLD, contrôles, historisation, mise à jour de données calculées."
concepts: [sql.trigger, sql.new-old, sql.signal]
requires: [14-transactions]
estimatedMinutes: 50
---

## Qu'est-ce qu'un déclencheur ?

Un **déclencheur** (*trigger*) est un bloc d'instructions SQL attaché à une
table, que le SGBD exécute **automatiquement** quand un événement se
produit : une insertion, une modification ou une suppression.

On s'en sert pour garantir des **règles de gestion** quelle que soit
l'application qui modifie la base (site web, logiciel interne, script…) :

- **contrôler** une donnée trop complexe pour un `CHECK` (« on ne peut pas
  commander plus que le stock disponible ») ;
- **mettre à jour** une donnée calculée (diminuer le stock à chaque vente) ;
- **historiser** (garder la trace de chaque changement de prix) ;
- **auditer** (qui a supprimé quoi, et quand).

## La syntaxe (MySQL)

```sql
DELIMITER //
CREATE TRIGGER trg_maj_stock
AFTER INSERT ON ligne_commande          -- moment et événement
FOR EACH ROW                            -- exécuté pour chaque ligne insérée
BEGIN
  UPDATE produit
  SET    stock = stock - NEW.quantite
  WHERE  id = NEW.id_produit;
END //
DELIMITER ;
```

- **Moment** : `BEFORE` (avant la modification : on peut encore la refuser ou
  corriger les valeurs) ou `AFTER` (après : la modification est faite).
- **Événement** : `INSERT`, `UPDATE` ou `DELETE`.
- `FOR EACH ROW` : le corps s'exécute une fois **par ligne** concernée.
- Le corps est entre `BEGIN` et `END`, chaque instruction terminée par `;`.

> [!NOTE]
> Pourquoi `DELIMITER` ? Le client MySQL envoie une instruction au serveur à
> chaque `;`. Or le corps du déclencheur contient des `;`. On change donc
> temporairement le délimiteur (`//` ou `$$`) pour que tout le `CREATE TRIGGER`
> parte d'un bloc, puis on remet `;`. (phpMyAdmin a un champ « Délimiteur »
> pour la même raison.)

## NEW et OLD

Dans le corps, deux pseudo-lignes donnent accès aux données :

| Événement | `NEW` (nouvelle ligne) | `OLD` (ancienne ligne) |
|---|---|---|
| `INSERT` | ✅ la ligne insérée | ❌ |
| `UPDATE` | ✅ la ligne après | ✅ la ligne avant |
| `DELETE` | ❌ | ✅ la ligne supprimée |

```sql
-- Historiser chaque changement de prix
DELIMITER //
CREATE TRIGGER trg_historique_prix
AFTER UPDATE ON produit
FOR EACH ROW
BEGIN
  IF OLD.prix <> NEW.prix THEN
    INSERT INTO historique_prix (id_produit, ancien_prix, nouveau_prix, date_modif)
    VALUES (OLD.id, OLD.prix, NEW.prix, NOW());
  END IF;
END //
DELIMITER ;
```

Dans un trigger `BEFORE INSERT` ou `BEFORE UPDATE`, MySQL permet aussi de
**corriger** la valeur qui va être écrite : `SET NEW.email = LOWER(NEW.email);`.

## Refuser une opération : SIGNAL

Pour bloquer une modification, on **lève une erreur** : l'instruction qui a
déclenché le trigger est annulée, et l'application reçoit le message.

```sql
DELIMITER //
CREATE TRIGGER trg_controle_stock
BEFORE INSERT ON ligne_commande
FOR EACH ROW
BEGIN
  DECLARE stock_dispo INT;
  SELECT stock INTO stock_dispo FROM produit WHERE id = NEW.id_produit;
  IF NEW.quantite > stock_dispo THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Stock insuffisant';
  END IF;
END //
DELIMITER ;
```

`SQLSTATE '45000'` est le code réservé aux erreurs « définies par
l'utilisateur ». `DECLARE` crée une variable locale, `SELECT … INTO` y range
une valeur (leçon 16).

## Sur ce site : les triggers SQLite

SQLite connaît les déclencheurs, avec quelques différences : pas de
`IF … THEN`, pas de variables, pas de `SIGNAL`. On utilise à la place :

- une clause **`WHEN condition`** avant `BEGIN` : le corps ne s'exécute que si
  la condition est vraie ;
- **`SELECT RAISE(ABORT, 'message');`** pour refuser l'opération.

| MySQL | SQLite (ce site) |
|---|---|
| `IF condition THEN … END IF;` dans le corps | `WHEN condition` avant `BEGIN` |
| `SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'msg';` | `SELECT RAISE(ABORT, 'msg');` |
| `DECLARE v INT; SELECT … INTO v …` | une sous-requête dans la condition |
| `NOW()`, `CURDATE()` | idem (ajoutées par ce site), ou `DATE('now')` |

Le contrôle de stock s'écrit donc ainsi sur ce site :

```sql
CREATE TRIGGER trg_controle_stock
BEFORE INSERT ON ligne_commande
FOR EACH ROW
WHEN NEW.quantite > (SELECT stock FROM produit WHERE id = NEW.id_produit)
BEGIN
  SELECT RAISE(ABORT, 'Stock insuffisant');
END;
```

> [!MYSQL]
> Ce site accepte aussi l'écriture MySQL avec `DELIMITER // … END //` : les
> lignes `DELIMITER` sont retirées automatiquement. Seul le **corps** doit
> respecter la syntaxe SQLite (`WHEN`, `RAISE`). Une table ne peut avoir
> qu'un seul trigger par moment et par événement dans les vieilles versions
> de MySQL (avant 5.7) ; aujourd'hui, MySQL comme SQLite en acceptent
> plusieurs.

## Gérer ses déclencheurs

```sql
SHOW TRIGGERS;                         -- MySQL : liste des déclencheurs
DROP TRIGGER trg_maj_stock;            -- supprimer (pour le recréer modifié)
DROP TRIGGER IF EXISTS trg_maj_stock;
```

> [!PIEGE]
> Les déclencheurs sont **invisibles** depuis l'application : un `INSERT`
> qui modifie trois autres tables peut surprendre un développeur qui ne les
> connaît pas. Documentez-les, gardez-les courts, et évitez les cascades de
> triggers qui en déclenchent d'autres.

> [!BTS]
> Le déclencheur est un grand classique de l'épreuve écrite : on vous donne
> une règle de gestion (« un adhérent ne peut pas avoir plus de 3 emprunts
> en cours », « conserver l'historique des salaires ») et vous écrivez le
> trigger MySQL. Choisissez bien : **BEFORE** pour **contrôler** (et refuser),
> **AFTER** pour **répercuter** (mettre à jour, historiser). Indiquez toujours
> `FOR EACH ROW`, et utilisez `NEW` / `OLD` à bon escient.

> [!RESUME]
> - `CREATE TRIGGER nom {BEFORE|AFTER} {INSERT|UPDATE|DELETE} ON table
>   FOR EACH ROW BEGIN … END`
> - `NEW` : la ligne après (INSERT, UPDATE) ; `OLD` : la ligne avant
>   (UPDATE, DELETE).
> - Refuser : MySQL `SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '…'` ;
>   SQLite `SELECT RAISE(ABORT, '…')`.
> - BEFORE pour contrôler, AFTER pour répercuter.
