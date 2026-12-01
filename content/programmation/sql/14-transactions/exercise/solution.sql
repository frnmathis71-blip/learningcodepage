-- Q1. Virement de 150 € du compte 1 vers le compte 2 (transaction validée)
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
