-- @test Q1 : les soldes des comptes 1 et 2 après le virement
SELECT id, solde FROM compte WHERE id IN (1, 2);

-- @test Q1 : les deux opérations du virement sont enregistrées
SELECT id_compte, date_op, montant, libelle FROM operation WHERE libelle LIKE 'Virement%';

-- @test Q2 : aucune opération n'a été perdue (ROLLBACK)
SELECT id_compte, montant FROM operation WHERE libelle = 'Ouverture';

-- @test Q3 : le dépôt est conservé, les frais annulés
SELECT id, solde FROM compte WHERE id = 3;

-- @test Q3 : l'opération de dépôt est enregistrée
SELECT id_compte, date_op, montant FROM operation WHERE libelle = 'Dépôt';

