---
number: 14
title: "Les transactions"
chapter: "Programmer la base"
description: "Tout ou rien : START TRANSACTION, COMMIT, ROLLBACK, SAVEPOINT, les propriétés ACID, les accès concurrents et les niveaux d'isolation."
concepts: [sql.transaction, sql.acid, sql.commit-rollback, sql.savepoint, sql.isolation]
requires: [13-vues-et-index]
estimatedMinutes: 40
---

## Le problème : des opérations qui vont ensemble

Un virement de 150 € du compte A vers le compte B, c'est **deux** `UPDATE` :

```sql
UPDATE compte SET solde = solde - 150 WHERE id = 1;   -- débit
UPDATE compte SET solde = solde + 150 WHERE id = 2;   -- crédit
```

Si le serveur tombe en panne **entre les deux**, 150 € ont disparu. De même,
valider une commande, c'est créer la commande, ses lignes **et** diminuer les
stocks : tout doit réussir… ou rien.

Une **transaction** est un groupe d'instructions traité comme **une seule
opération indivisible**.

```sql
START TRANSACTION;                                   -- (ou BEGIN)
UPDATE compte SET solde = solde - 150 WHERE id = 1;
UPDATE compte SET solde = solde + 150 WHERE id = 2;
COMMIT;                                              -- valide tout, définitivement
```

- `START TRANSACTION` ouvre la transaction ;
- `COMMIT` **valide** : toutes les modifications deviennent définitives et
  visibles par les autres utilisateurs ;
- `ROLLBACK` **annule** : la base revient exactement à l'état d'avant le
  `START TRANSACTION`.

```sql
START TRANSACTION;
DELETE FROM operation;        -- oups, pas de WHERE !
ROLLBACK;                     -- ouf : rien n'a été supprimé
```

> [!NOTE]
> Hors transaction, MySQL est en mode **autocommit** : chaque instruction est
> validée **immédiatement** et seule. `START TRANSACTION` suspend
> l'autocommit jusqu'au `COMMIT` ou au `ROLLBACK`.

## Les propriétés ACID

Un SGBD transactionnel garantit quatre propriétés :

| Propriété | Signifie | Exemple |
|---|---|---|
| **A**tomicité | tout ou rien | le débit n'existe jamais sans le crédit |
| **C**ohérence | la base passe d'un état valide à un autre état valide | les contraintes (`CHECK solde >= 0`…) sont respectées à la fin |
| **I**solation | les transactions en cours ne se gênent pas | un autre utilisateur ne voit pas le virement « à moitié fait » |
| **D**urabilité | une fois validé, c'est définitif | même après une panne de courant juste après le `COMMIT` |

## Les points de sauvegarde : SAVEPOINT

On peut poser des **jalons** dans une transaction et revenir à l'un d'eux
sans tout annuler :

```sql
START TRANSACTION;
INSERT INTO operation (id_compte, montant, libelle) VALUES (3, 500, 'Dépôt');
SAVEPOINT avant_frais;
UPDATE compte SET solde = solde - 1000 WHERE id = 3;   -- erreur de saisie !
ROLLBACK TO avant_frais;     -- annule seulement ce qui suit le jalon
COMMIT;                      -- le dépôt est validé
```

## Dans une application : PHP et PDO

Dans la pratique, c'est le **programme** qui décide de valider ou d'annuler,
selon qu'une erreur s'est produite :

```php
try {
    $pdo->beginTransaction();
    $pdo->prepare('UPDATE compte SET solde = solde - ? WHERE id = ?')->execute([150, 1]);
    $pdo->prepare('UPDATE compte SET solde = solde + ? WHERE id = ?')->execute([150, 2]);
    $pdo->commit();          // tout s'est bien passé
} catch (PDOException $e) {
    $pdo->rollBack();        // une erreur : on annule tout
    throw $e;
}
```

> [!MYSQL]
> Dans MySQL, seules les tables **InnoDB** (le moteur par défaut) gèrent les
> transactions ; l'ancien moteur MyISAM les ignore. Attention aussi : une
> instruction du LDD (`CREATE`, `ALTER`, `DROP`) provoque un **COMMIT
> implicite** et ne peut pas être annulée. Ce site (SQLite) accepte aussi
> `BEGIN` et traduit `START TRANSACTION` automatiquement.

## Les accès concurrents

Plusieurs utilisateurs travaillent **en même temps** sur la même base. Sans
précaution, des anomalies apparaissent :

| Anomalie | Ce qui se passe |
|---|---|
| **Mise à jour perdue** | deux vendeurs lisent le stock (10), chacun en retire 1 et écrit 9 : il devrait rester 8 |
| **Lecture sale** | on lit une donnée modifiée par une transaction **pas encore validée**, qui sera peut-être annulée |
| **Lecture non reproductible** | la même lecture, refaite dans la transaction, donne une autre valeur (modifiée entre-temps) |
| **Lecture fantôme** | une nouvelle ligne apparaît entre deux lectures du même ensemble |

Pour les éviter, le SGBD pose des **verrous** et propose des **niveaux
d'isolation**, du plus permissif au plus strict :

| Niveau | Lecture sale | Non reproductible | Fantôme |
|---|:-:|:-:|:-:|
| `READ UNCOMMITTED` | possible | possible | possible |
| `READ COMMITTED` | évitée | possible | possible |
| `REPEATABLE READ` (défaut MySQL) | évitée | évitée | possible (\*) |
| `SERIALIZABLE` | évitée | évitée | évitée |

(\*) InnoDB évite aussi la plupart des lectures fantômes en `REPEATABLE READ`.

```sql
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;   -- MySQL
```

Plus l'isolation est forte, plus les transactions s'attendent mutuellement
(moins de performances). Pour réserver une ligne qu'on va modifier, on la lit
avec un **verrou** :

```sql
START TRANSACTION;
SELECT stock FROM produit WHERE id = 7 FOR UPDATE;  -- les autres attendent
UPDATE produit SET stock = stock - 1 WHERE id = 7;
COMMIT;                                              -- verrou libéré
```

> [!PIEGE]
> Deux transactions qui s'attendent mutuellement (A verrouille la ligne 1 et
> attend la ligne 2, B verrouille la 2 et attend la 1) forment un **interblocage**
> (*deadlock*) : MySQL le détecte et annule l'une des deux. Gardez les
> transactions **courtes**, et modifiez les tables toujours dans le même ordre.

> [!BTS]
> Sachez expliquer **pourquoi** une suite d'instructions doit être une
> transaction (atomicité), écrire le squelette `START TRANSACTION … COMMIT /
> ROLLBACK`, citer les propriétés ACID, et décrire une anomalie de concurrence
> (mise à jour perdue) avec sa solution (transaction + verrou).

> [!RESUME]
> - `START TRANSACTION` … `COMMIT` (valider) ou `ROLLBACK` (annuler).
> - `SAVEPOINT nom` / `ROLLBACK TO nom` : annulation partielle.
> - ACID : Atomicité, Cohérence, Isolation, Durabilité.
> - Concurrence : verrous (`FOR UPDATE`) et niveaux d'isolation.
