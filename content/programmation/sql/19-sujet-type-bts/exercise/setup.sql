-- ════════════════════════════════════════════════════════════════════════
--  VéloCité : vélos en libre-service
--
--  station (id, nom, adresse, capacite)
--  velo (id, numero, modele, electrique, etat, km, #id_station)
--  abonne (id, nom, prenom, email, formule, date_inscription)
--  location (id, #id_velo, #id_abonne, #id_station_depart, #id_station_arrivee,
--            date_location, duree_min, montant)
--     id_station_arrivee, duree_min et montant valent NULL tant que la
--     location est en cours.
-- ════════════════════════════════════════════════════════════════════════

CREATE TABLE station (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL UNIQUE,
  adresse VARCHAR(100) NOT NULL,
  capacite INT NOT NULL CHECK (capacite > 0)
);

CREATE TABLE velo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero CHAR(6) NOT NULL UNIQUE,
  modele VARCHAR(30) NOT NULL,
  electrique BOOLEAN NOT NULL,
  etat VARCHAR(20) NOT NULL DEFAULT 'disponible'
    CHECK (etat IN ('disponible', 'loué', 'maintenance')),
  km INT NOT NULL DEFAULT 0,
  id_station INT,
  FOREIGN KEY (id_station) REFERENCES station(id)
);

CREATE TABLE abonne (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  formule VARCHAR(20) NOT NULL CHECK (formule IN ('occasionnel', 'mensuel', 'annuel')),
  date_inscription DATE NOT NULL
);

CREATE TABLE location (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_velo INT NOT NULL,
  id_abonne INT NOT NULL,
  id_station_depart INT NOT NULL,
  id_station_arrivee INT,
  date_location DATE NOT NULL,
  duree_min INT,
  montant DECIMAL(6,2),
  FOREIGN KEY (id_velo) REFERENCES velo(id),
  FOREIGN KEY (id_abonne) REFERENCES abonne(id),
  FOREIGN KEY (id_station_depart) REFERENCES station(id),
  FOREIGN KEY (id_station_arrivee) REFERENCES station(id)
);

INSERT INTO station (id, nom, adresse, capacite) VALUES
  (1, 'Gare', 'Place de la Gare', 20),
  (2, 'Hôtel de Ville', 'Place du Marché', 15),
  (3, 'Campus', 'Avenue des Sciences', 25),
  (4, 'Port', 'Quai des Pêcheurs', 10),
  (5, 'Parc des Expositions', 'Boulevard de l''Europe', 12);

INSERT INTO velo (id, numero, modele, electrique, etat, km, id_station) VALUES
  (1, 'V-0001', 'Urbain', FALSE, 'disponible', 1520, 1),
  (2, 'V-0002', 'Urbain', FALSE, 'disponible', 2310, 1),
  (3, 'V-0003', 'E-City', TRUE, 'disponible', 870, 1),
  (4, 'V-0004', 'E-City', TRUE, 'loué', 2650, 1),
  (5, 'V-0005', 'Urbain', FALSE, 'maintenance', 3105, 2),
  (6, 'V-0006', 'E-City', TRUE, 'disponible', 430, 2),
  (7, 'V-0007', 'Urbain', FALSE, 'disponible', 1980, 3),
  (8, 'V-0008', 'E-Trek', TRUE, 'disponible', 2120, 3),
  (9, 'V-0009', 'Urbain', FALSE, 'disponible', 760, 3),
  (10, 'V-0010', 'E-Trek', TRUE, 'disponible', 150, 4);

INSERT INTO abonne (id, nom, prenom, email, formule, date_inscription) VALUES
  (1, 'Arnaud', 'Léo', 'leo.arnaud@mail.fr', 'mensuel', '2025-09-01'),
  (2, 'Benoît', 'Clara', 'clara.benoit@mail.fr', 'annuel', '2025-06-15'),
  (3, 'Caron', 'Malik', 'malik.caron@mail.fr', 'occasionnel', '2025-11-20'),
  (4, 'Denis', 'Sofia', 'sofia.denis@mail.fr', 'annuel', '2024-03-10'),
  (5, 'Étienne', 'Rayan', 'rayan.etienne@mail.fr', 'mensuel', '2026-01-02'),
  (6, 'Fleury', 'Nina', 'nina.fleury@mail.fr', 'occasionnel', '2026-02-28');

INSERT INTO location (id, id_velo, id_abonne, id_station_depart, id_station_arrivee, date_location, duree_min, montant) VALUES
  (1, 1, 1, 1, 2, '2026-01-05', 25, 1.50),
  (2, 3, 2, 1, 3, '2026-01-07', 40, 3.00),
  (3, 6, 1, 2, 1, '2026-01-12', 18, 2.00),
  (4, 7, 3, 3, 3, '2026-01-20', 55, 2.50),
  (5, 3, 4, 1, 4, '2026-02-02', 35, 3.00),
  (6, 8, 2, 3, 1, '2026-02-03', 62, 4.50),
  (7, 1, 5, 1, 1, '2026-02-14', 12, 1.00),
  (8, 9, 3, 3, 2, '2026-02-21', 28, 1.50),
  (9, 3, 1, 1, 2, '2026-03-01', 22, 2.00),
  (10, 10, 4, 4, 1, '2026-03-03', 47, 3.50),
  (11, 2, 5, 1, 3, '2026-03-06', 33, 1.50),
  (12, 6, 2, 2, 2, '2026-03-08', 15, 2.00),
  (13, 4, 3, 1, NULL, '2026-03-12', NULL, NULL);
