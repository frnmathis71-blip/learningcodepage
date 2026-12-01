-- @test Q1 : vélos électriques disponibles à la Gare
-- @result Q1

-- @test Q2 : nombre de départs par station, trié
-- @result Q2 ordered names

-- @test Q3 : chiffre d'affaires mensuel 2026
-- @result Q3 ordered names

-- @test Q4 : abonnés sans location de vélo électrique
-- @result Q4

-- @test Q5 : vélo(s) le(s) plus loué(s)
-- @result Q5 names

-- @test Q6 : la table reparation a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('reparation');

-- @test Q6 : une réparation valide est acceptée (id automatique)
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (5, '2026-03-12', 'Changement de chaîne', 35.50);
SELECT id, id_velo, cout FROM reparation;

-- @test Q6 : un coût négatif est refusé
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (5, '2026-03-12', 'Erreur', -10);

-- @test Q6 : la description est obligatoire
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (5, '2026-03-12', NULL, 10);

-- @test Q6 : le vélo réparé doit exister
INSERT INTO reparation (id_velo, date_reparation, description, cout)
VALUES (99, '2026-03-12', 'Fantôme', 10);

-- @test Q7 : l'état des vélos après la mise en maintenance
SELECT numero, etat FROM velo;

-- @test Q8 : louer un vélo en maintenance est refusé
INSERT INTO location (id_velo, id_abonne, id_station_depart, date_location)
VALUES (5, 1, 2, '2026-03-12');

-- @test Q8 : louer un vélo déjà loué est refusé
INSERT INTO location (id_velo, id_abonne, id_station_depart, date_location)
VALUES (4, 1, 1, '2026-03-12');

-- @test Q8 et Q9 : louer un vélo disponible est accepté, et il passe à « loué »
INSERT INTO location (id_velo, id_abonne, id_station_depart, date_location)
VALUES (7, 6, 3, '2026-03-12');
SELECT numero, etat FROM velo WHERE id = 7;

-- @test Q10 : la vue v_stations a les bonnes colonnes
SELECT LOWER(name) FROM pragma_table_info('v_stations');

-- @test Q10 : le contenu de v_stations (toutes les stations)
SELECT * FROM v_stations;
