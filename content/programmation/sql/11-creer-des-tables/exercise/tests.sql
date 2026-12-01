-- @test Q1 : la table fournisseur a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('fournisseur');

-- @test Q1 : l'id du fournisseur est numéroté automatiquement
INSERT INTO fournisseur (raison_sociale, siret, ville, email)
VALUES ('ByteParts', '12345678900012', 'Lyon', 'contact@byteparts.fr');
SELECT id, raison_sociale FROM fournisseur;

-- @test Q1 : la raison sociale est obligatoire
INSERT INTO fournisseur (raison_sociale, siret) VALUES (NULL, '12345678900099');

-- @test Q1 : le SIRET est obligatoire
INSERT INTO fournisseur (raison_sociale, siret) VALUES ('Sans Siret', NULL);

-- @test Q1 : deux fournisseurs ne peuvent pas avoir le même SIRET
INSERT INTO fournisseur (raison_sociale, siret) VALUES ('A', '11111111100011');
INSERT INTO fournisseur (raison_sociale, siret) VALUES ('B', '11111111100011');

-- @test Q2 : la table approvisionnement a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('approvisionnement');

-- @test Q2 : un approvisionnement valide est accepté
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 50, 11.20);
SELECT id_fournisseur, id_produit, quantite FROM approvisionnement;

-- @test Q2 : le produit livré doit exister (clé étrangère)
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 999, '2026-03-01', 50, 11.20);

-- @test Q2 : le fournisseur doit exister (clé étrangère)
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (42, 7, '2026-03-01', 50, 11.20);

-- @test Q2 : la quantité doit être strictement positive
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 0, 11.20);

-- @test Q2 : le prix d'achat est obligatoire et positif
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 5, -3);

-- @test Q2 : prix d'achat NULL refusé
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 5, NULL);

-- @test Q2 : même fournisseur, même produit, même jour : refusé (clé primaire)
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement VALUES (1, 7, '2026-03-01', 5, 11.20);
INSERT INTO approvisionnement VALUES (1, 7, '2026-03-01', 8, 11.20);

-- @test Q2 : même produit livré deux jours différents : accepté
INSERT INTO fournisseur (id, raison_sociale, siret) VALUES (1, 'ByteParts', '12345678900012');
INSERT INTO approvisionnement (id_fournisseur, id_produit, date_livraison, quantite, prix_achat)
VALUES (1, 7, '2026-03-01', 5, 11.20), (1, 7, '2026-03-15', 8, 11.20);
SELECT COUNT(*) FROM approvisionnement;

-- @test Q3 : la colonne telephone existe et est facultative
SELECT id, telephone FROM client;

-- @test Q4 : la colonne actif vaut vrai pour tous les produits
SELECT id, actif FROM produit;

-- @test Q4 : actif est obligatoire
UPDATE produit SET actif = NULL WHERE id = 1;

-- @test Q5 : la table ancien_catalogue a été supprimée
SELECT COUNT(*) FROM sqlite_master WHERE name = 'ancien_catalogue';
