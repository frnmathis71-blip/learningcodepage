---
number: 19
title: "Sujet type BTS et fiche mémo"
chapter: "Bilan"
description: "Comment le SQL est évalué au BTS SIO SLAM, la méthode pour un sujet complet, une fiche mémo de toute la syntaxe, et une étude de cas d'entraînement."
concepts: [sql.methode-examen]
requires: [18-sql-dans-une-application-pdo]
estimatedMinutes: 90
---

## Le SQL au BTS SIO option SLAM

Les bases de données sont au cœur de l'option SLAM. Vous serez évalué :

- **à l'écrit**, sur une **étude de cas** : un contexte d'entreprise, un
  schéma relationnel, et des questions de modélisation, de requêtes, de
  programmation (déclencheur, procédure) et de **cybersécurité** (droits,
  injections, données personnelles) ;
- **en pratique**, à travers vos **réalisations professionnelles** : la base
  de données de vos projets (conception, script de création, requêtes de
  l'application, sécurité de l'accès aux données), que vous devez pouvoir
  expliquer et justifier.

> [!NOTE]
> Les modalités précises (durée, coefficients, numéros d'épreuves) sont fixées
> par le référentiel du diplôme : vérifiez-les auprès de votre établissement,
> et entraînez-vous sur les **sujets des sessions précédentes**, faciles à
> trouver. Cette leçon porte sur les **compétences** qu'ils évaluent.

## Ce qu'il faut savoir faire (autoévaluation)

| Compétence | Leçons | Je sais… |
|---|---|---|
| Lire un schéma relationnel, identifier clés primaires et étrangères | 1, 10 | ☐ |
| Écrire un `SELECT` avec filtres, tri, calculs, fonctions | 2, 3 | ☐ |
| Compter, regrouper (`GROUP BY`), filtrer les groupes (`HAVING`) | 4 | ☐ |
| Joindre plusieurs tables, auto-jointure, jointure externe | 5, 6 | ☐ |
| Utiliser une sous-requête (`IN`, `EXISTS`, corrélée, table dérivée) | 7 | ☐ |
| Opérations ensemblistes et division (« tous les… ») | 8 | ☐ |
| Construire un MCD, le traduire en schéma relationnel, normaliser | 10 | ☐ |
| Écrire un `CREATE TABLE` complet avec toutes les contraintes | 11 | ☐ |
| `INSERT`, `UPDATE`, `DELETE` (avec sous-requête) | 12 | ☐ |
| Créer une vue, choisir un index | 13 | ☐ |
| Expliquer et écrire une transaction (ACID) | 14 | ☐ |
| Écrire un déclencheur (`BEFORE` / `AFTER`, `NEW` / `OLD`, `SIGNAL`) | 15 | ☐ |
| Écrire une procédure ou une fonction stockée simple | 16 | ☐ |
| Gérer les utilisateurs et les droits (`GRANT` / `REVOKE`) | 17 | ☐ |
| Repérer et corriger une injection SQL (PDO, requêtes préparées) | 18 | ☐ |

## Méthode pour une étude de cas

1. **Lisez tout le contexte** et le schéma avant la première question. Notez
   sur le schéma, au crayon, les liens entre tables (flèches clé étrangère →
   clé primaire).
2. **Repérez les données particulières** : colonnes qui peuvent être NULL
   (« date de retour », « station d'arrivée »), valeurs possibles d'un état,
   clés composées.
3. Pour chaque requête, appliquez la **méthode en 6 étapes** (leçon 9) :
   colonnes → tables → jointures → filtres → regroupement → présentation.
4. Pour chaque **règle de gestion** à garantir, choisissez l'outil :
   contrainte (`NOT NULL`, `UNIQUE`, `CHECK`, clé étrangère) si elle porte sur
   **une ligne** ; **déclencheur** si elle dépend d'**autres lignes ou
   d'autres tables** ; **transaction** si plusieurs opérations doivent réussir
   **ensemble**.
5. **Relisez** chaque requête : virgules, apostrophes, `IS NULL`, `GROUP BY`
   complet, conditions de jointure, `;` final.
6. **Justifiez** quand on vous le demande, en une ou deux phrases précises :
   « une location peut être en cours, donc `id_station_arrivee` peut être
   NULL : on utilise une jointure externe ».

> [!ASTUCE]
> Une réponse partielle mais **lisible** rapporte des points. Si vous bloquez
> sur une sous-requête, écrivez la requête principale et décrivez en
> commentaire ce que la sous-requête doit renvoyer.

## Fiche mémo

```sql
-- ═════ Interroger ═════
SELECT   [DISTINCT] t1.col, f(col) AS alias, COUNT(*) AS nb
FROM     table1 t1
[LEFT] JOIN table2 t2 ON t2.id = t1.id_table2
WHERE    cond AND (cond OR cond)     -- = <> < > BETWEEN IN LIKE IS NULL EXISTS
GROUP BY t1.col
HAVING   COUNT(*) > 1
ORDER BY nb DESC, t1.col
LIMIT    10;

-- Sous-requêtes
WHERE prix > (SELECT AVG(prix) FROM produit)
WHERE id IN (SELECT id_client FROM commande)
WHERE NOT EXISTS (SELECT * FROM commande c WHERE c.id_client = cl.id)
FROM (SELECT id_client, COUNT(*) AS nb FROM commande GROUP BY id_client) AS t

-- Ensembles
SELECT … UNION [ALL] SELECT … ;   INTERSECT ;   EXCEPT

-- ═════ Structure ═════
CREATE TABLE t (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  libelle VARCHAR(50) NOT NULL UNIQUE,
  prix   DECIMAL(8,2) NOT NULL DEFAULT 0 CHECK (prix >= 0),
  id_x   INT NOT NULL,
  FOREIGN KEY (id_x) REFERENCES x(id) [ON DELETE CASCADE]
);
ALTER TABLE t ADD col TYPE;   ALTER TABLE t DROP COLUMN col;   DROP TABLE t;
CREATE VIEW v AS SELECT … ;   CREATE [UNIQUE] INDEX idx ON t (col);

-- ═════ Données ═════
INSERT INTO t (c1, c2) VALUES (v1, v2), (v3, v4);
INSERT INTO t (c1, c2) SELECT … ;
UPDATE t SET c1 = v1 WHERE … ;
DELETE FROM t WHERE … ;

-- ═════ Transactions ═════
START TRANSACTION;  …  COMMIT;   -- ou ROLLBACK;   SAVEPOINT s; ROLLBACK TO s;

-- ═════ Déclencheur (MySQL) ═════
DELIMITER //
CREATE TRIGGER trg BEFORE INSERT ON t FOR EACH ROW
BEGIN
  IF NEW.col < 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Message';
  END IF;
END //
DELIMITER ;

-- ═════ Procédure et fonction (MySQL) ═════
CREATE PROCEDURE p(IN a INT, OUT b INT) BEGIN DECLARE v INT; SELECT … INTO v …; END
CREATE FUNCTION f(a INT) RETURNS INT DETERMINISTIC BEGIN RETURN a * 2; END
CALL p(1, @b);   SELECT f(3);

-- ═════ Droits ═════
CREATE USER 'app'@'localhost' IDENTIFIED BY '…';
GRANT SELECT, INSERT ON base.table TO 'app'@'localhost';
REVOKE INSERT ON base.table FROM 'app'@'localhost';
```

```php
// ═════ PHP / PDO ═════
$stmt = $pdo->prepare('SELECT * FROM client WHERE email = :email');
$stmt->execute(['email' => $email]);
$client = $stmt->fetch();
```

## L'étude de cas d'entraînement : VéloCité

L'agence VéloCité (que vous avez modélisée à la leçon 10) a mis en service
sa base de données :

<div class="mld">

station (<u>id</u>, nom, adresse, capacite)<br>
velo (<u>id</u>, numero, modele, electrique, etat, km, #id_station)<br>
abonne (<u>id</u>, nom, prenom, email, formule, date_inscription)<br>
location (<u>id</u>, #id_velo, #id_abonne, #id_station_depart, #id_station_arrivee, date_location, duree_min, montant)

</div>

- `velo.etat` vaut `'disponible'`, `'loué'` ou `'maintenance'` ;
  `velo.electrique` vaut `TRUE` ou `FALSE` ;
- `location.id_station_depart` et `location.id_station_arrivee` font **toutes
  les deux** référence à `station.id` ;
- tant qu'une location est en cours, `id_station_arrivee`, `duree_min` et
  `montant` valent NULL.

Prévoyez **1 h 30** sans regarder le cours, comme à l'examen ; utilisez la
fiche mémo seulement si vous bloquez. Les questions couvrent tout le
parcours : requêtes, structure, données, déclencheurs et vue.

> [!RESUME]
> - Lisez le contexte et le schéma en entier avant d'écrire.
> - Requêtes : méthode en 6 étapes. Règles de gestion : contrainte,
>   déclencheur ou transaction selon leur portée.
> - Présentez proprement, justifiez en une phrase, relisez la syntaxe.
> - Entraînez-vous sur les sujets des sessions précédentes.
