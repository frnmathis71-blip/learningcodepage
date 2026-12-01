-- @test Q1 : la vue v_catalogue a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('v_catalogue');

-- @test Q1 : le contenu de v_catalogue
SELECT * FROM v_catalogue;

-- @test Q1 : la vue suit les modifications de la table
UPDATE produit SET stock = 0 WHERE id = 1;
SELECT nom FROM v_catalogue;

-- @test Q2 : la vue v_ca_client a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('v_ca_client');

-- @test Q2 : le contenu de v_ca_client
SELECT * FROM v_ca_client;

-- @test Q3 : les meilleurs clients, lus dans la vue
-- @result Q3 ordered names

-- @test Q4 : v_annuaire a les bonnes colonnes (et pas de salaire)
SELECT LOWER(name) FROM pragma_table_info('v_annuaire');

-- @test Q4 : le contenu de v_annuaire (tous les employés)
SELECT * FROM v_annuaire;

-- @test Q5 : l'index idx_client_nom porte sur client(nom)
SELECT i.tbl_name, c.name FROM sqlite_master i, pragma_index_info(i.name) c
WHERE  i.type = 'index' AND i.name = 'idx_client_nom';

-- @test Q6 : l'index idx_produit_nom existe sur produit(nom)
SELECT i.tbl_name, c.name FROM sqlite_master i, pragma_index_info(i.name) c
WHERE  i.type = 'index' AND i.name = 'idx_produit_nom';

-- @test Q6 : deux produits ne peuvent plus avoir le même nom
INSERT INTO produit (nom, prix, stock) VALUES ('Souris sans fil', 19.90, 5);

-- @test Q7 : l'index composé porte sur (id_client, date_commande), dans cet ordre
-- @ordered
SELECT i.tbl_name, c.name FROM sqlite_master i, pragma_index_info(i.name) c
WHERE  i.type = 'index' AND i.name = 'idx_commande_client_date'
ORDER  BY c.seqno;
