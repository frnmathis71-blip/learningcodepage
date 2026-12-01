-- @test Q1 : une vente de 3 souris fait passer leur stock de 120 à 117
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 7, 3, 24.90);
SELECT id, stock FROM produit WHERE id = 7;

-- @test Q1 : chaque ligne d'une commande met à jour son propre produit
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 6, 2, 79.90), (100, 12, 10, 12.90);
SELECT id, stock FROM produit WHERE id IN (6, 7, 12);

-- @test Q2 : commander un produit en rupture est refusé
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 5, 1, 329.00);

-- @test Q2 : commander plus que le stock est refusé
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 16, 5, 159.00);

-- @test Q2 : commander exactement le stock disponible est accepté
INSERT INTO commande (id, date_commande, id_client) VALUES (100, '2026-03-12', 1);
INSERT INTO ligne_commande VALUES (100, 16, 4, 159.00);
SELECT id, stock FROM produit WHERE id = 16;

-- @test Q3 : un changement de prix est historisé
UPDATE produit SET prix = 849.00 WHERE id = 1;
SELECT id_produit, ancien_prix, nouveau_prix, date_modif = CURDATE() FROM historique_prix;

-- @test Q3 : une modification du stock seul n'est pas historisée
UPDATE produit SET stock = stock + 5 WHERE id = 2;
SELECT COUNT(*) FROM historique_prix;

-- @test Q3 : une hausse de prix sur plusieurs produits crée une ligne par produit
UPDATE produit SET prix = prix + 1 WHERE id_categorie = 5;
SELECT id_produit, ancien_prix, nouveau_prix FROM historique_prix;

-- @test Q4 : supprimer une ligne de commande remet la quantité en stock
DELETE FROM ligne_commande WHERE id_commande = 13 AND id_produit = 12;
SELECT id, stock FROM produit WHERE id = 12;
