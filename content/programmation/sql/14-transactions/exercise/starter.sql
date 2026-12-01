-- compte (id, titulaire, solde)                 solde >= 0
-- operation (id, #id_compte, date_op, montant, libelle)
-- Pour voir l'état de départ :
SELECT * FROM compte;

-- Q1. Virement de 150 € du compte 1 vers le compte 2 (transaction validée)


-- Q2. Transaction annulée (DELETE FROM operation;)


-- Q3. Dépôt de 500 € sur le compte 3, point de sauvegarde, frais annulés

