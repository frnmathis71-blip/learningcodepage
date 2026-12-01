-- ════════════════════════════════════════════════════════════════════════
--  Médiathèque municipale « Les Mots Passants »
--
--  auteur (id, nom, prenom, nationalite)
--  livre (id, titre, annee, genre, nb_pages, #id_auteur)
--  adherent (id, nom, prenom, ville, date_adhesion, cotisation)
--  emprunt (id, #id_livre, #id_adherent, date_emprunt, date_retour_prevue, date_retour)
--     date_retour vaut NULL tant que le livre n'est pas rendu.
-- ════════════════════════════════════════════════════════════════════════

CREATE TABLE auteur (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50),
  nationalite VARCHAR(30)
);

CREATE TABLE livre (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(120) NOT NULL,
  annee INT,
  genre VARCHAR(30) NOT NULL,
  nb_pages INT,
  id_auteur INT NOT NULL,
  FOREIGN KEY (id_auteur) REFERENCES auteur(id)
);

CREATE TABLE adherent (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(50) NOT NULL,
  prenom VARCHAR(50) NOT NULL,
  ville VARCHAR(50) NOT NULL,
  date_adhesion DATE NOT NULL,
  cotisation DECIMAL(5,2) NOT NULL DEFAULT 15.00
);

CREATE TABLE emprunt (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_livre INT NOT NULL,
  id_adherent INT NOT NULL,
  date_emprunt DATE NOT NULL,
  date_retour_prevue DATE NOT NULL,
  date_retour DATE,
  FOREIGN KEY (id_livre) REFERENCES livre(id),
  FOREIGN KEY (id_adherent) REFERENCES adherent(id)
);

INSERT INTO auteur (id, nom, prenom, nationalite) VALUES
  (1, 'Hugo', 'Victor', 'française'),
  (2, 'Camus', 'Albert', 'française'),
  (3, 'Orwell', 'George', 'britannique'),
  (4, 'Christie', 'Agatha', 'britannique'),
  (5, 'Murakami', 'Haruki', 'japonaise'),
  (6, 'Vargas', 'Fred', 'française'),
  (7, 'Asimov', 'Isaac', 'américaine'),
  (8, 'Ernaux', 'Annie', 'française');

INSERT INTO livre (id, titre, annee, genre, nb_pages, id_auteur) VALUES
  (1, 'Les Misérables', 1862, 'roman', 1900, 1),
  (2, 'Notre-Dame de Paris', 1831, 'roman', 940, 1),
  (3, 'L''Étranger', 1942, 'roman', 185, 2),
  (4, 'La Peste', 1947, 'roman', 336, 2),
  (5, '1984', 1949, 'science-fiction', 438, 3),
  (6, 'La Ferme des animaux', 1945, 'roman', 150, 3),
  (7, 'Le Crime de l''Orient-Express', 1934, 'policier', 256, 4),
  (8, 'Dix petits nègres', 1939, 'policier', 224, 4),
  (9, 'Kafka sur le rivage', 2002, 'roman', 640, 5),
  (10, 'L''Homme à l''envers', 1999, 'policier', 448, 6),
  (11, 'Pars vite et reviens tard', 2001, 'policier', 352, 6),
  (12, 'Fondation', 1951, 'science-fiction', 416, 7),
  (13, 'Les Robots', 1950, 'science-fiction', 320, 7),
  (14, 'Les Années', 2008, 'récit', 256, 8),
  (15, 'Le Dernier Jour d''un condamné', 1829, 'roman', 120, 1);

INSERT INTO adherent (id, nom, prenom, ville, date_adhesion, cotisation) VALUES
  (1, 'Lambert', 'Zoé', 'Rennes', '2023-09-12', 15.00),
  (2, 'Faure', 'Noah', 'Rennes', '2024-01-20', 15.00),
  (3, 'Rousseau', 'Jade', 'Cesson-Sévigné', '2024-03-02', 20.00),
  (4, 'Mercier', 'Adam', 'Rennes', '2024-06-15', 0.00),
  (5, 'Blanchard', 'Lou', 'Bruz', '2025-01-08', 20.00),
  (6, 'Bonnet', 'Gabriel', 'Rennes', '2025-02-27', 15.00),
  (7, 'François', 'Rose', 'Bruz', '2025-05-30', 20.00),
  (8, 'Legrand', 'Raphaël', 'Rennes', '2025-10-04', 0.00);

INSERT INTO emprunt (id, id_livre, id_adherent, date_emprunt, date_retour_prevue, date_retour) VALUES
  (1, 5, 1, '2025-09-01', '2025-09-22', '2025-09-18'),
  (2, 7, 1, '2025-09-18', '2025-10-09', '2025-10-12'),
  (3, 3, 2, '2025-10-02', '2025-10-23', '2025-10-20'),
  (4, 12, 3, '2025-10-15', '2025-11-05', '2025-11-03'),
  (5, 5, 2, '2025-11-04', '2025-11-25', '2025-11-30'),
  (6, 9, 5, '2025-11-20', '2025-12-11', '2025-12-10'),
  (7, 10, 1, '2025-12-01', '2025-12-22', '2025-12-20'),
  (8, 14, 6, '2026-01-10', '2026-01-31', '2026-01-28'),
  (9, 1, 3, '2026-01-15', '2026-02-05', '2026-02-20'),
  (10, 7, 5, '2026-02-02', '2026-02-23', '2026-02-21'),
  (11, 13, 7, '2026-02-14', '2026-03-07', NULL),
  (12, 5, 6, '2026-02-20', '2026-03-13', NULL),
  (13, 11, 1, '2026-03-01', '2026-03-22', NULL),
  (14, 4, 2, '2026-03-03', '2026-03-24', '2026-03-15'),
  (15, 8, 5, '2026-03-05', '2026-03-26', NULL),
  (16, 12, 2, '2026-03-08', '2026-03-29', NULL);
