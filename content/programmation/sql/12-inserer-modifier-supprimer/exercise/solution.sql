-- Q1. Nouvelle catégorie « Imprimantes »
INSERT INTO categorie (libelle) VALUES ('Imprimantes');

-- Q2. Nouveau produit « Imprimante laser » (189 €, stock 10)
INSERT INTO produit (nom, prix, stock, id_categorie)
VALUES ('Imprimante laser', 189.00, 10,
        (SELECT id FROM categorie WHERE libelle = 'Imprimantes'));

-- Q3. Deux nouveaux clients en une instruction
INSERT INTO client (nom, prenom, email, ville, code_postal, date_inscription) VALUES
  ('Fabre',   'Tom', 'tom.fabre@mail.fr', 'Rennes', '35000', '2026-03-12'),
  ('Lemoine', 'Ana', NULL,                'Brest',  '29200', '2026-03-12');

-- Q4. Hausse de 5 % des produits « Réseau »
UPDATE produit
SET    prix = ROUND(prix * 1.05, 2)
WHERE  id_categorie = (SELECT id FROM categorie WHERE libelle = 'Réseau');

-- Q5. Commandes expédiées → livrées
UPDATE commande SET statut = 'livrée' WHERE statut = 'expédiée';

-- Q6. Nouvelle adresse de Jules Simon
UPDATE client
SET    ville = 'Toulouse', code_postal = '31000'
WHERE  nom = 'Simon' AND prenom = 'Jules';

-- Q7. Suppression des commandes annulées
DELETE FROM ligne_commande
WHERE  id_commande IN (SELECT id FROM commande WHERE statut = 'annulée');
DELETE FROM commande WHERE statut = 'annulée';

-- Q8. Archivage des clients sans commande
INSERT INTO client_inactif (id_client, nom, prenom)
SELECT cl.id, cl.nom, cl.prenom
FROM   client cl
WHERE  NOT EXISTS (SELECT * FROM commande c WHERE c.id_client = cl.id);
