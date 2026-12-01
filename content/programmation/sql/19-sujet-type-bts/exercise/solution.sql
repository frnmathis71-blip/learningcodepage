-- ══ Partie A : interroger la base ══════════════════════════════════════

-- Q1. Vélos électriques disponibles à la station « Gare » (numero, modele)
SELECT v.numero, v.modele
FROM   velo v
JOIN   station s ON s.id = v.id_station
WHERE  s.nom = 'Gare' AND v.electrique = TRUE AND v.etat = 'disponible';

-- Q2. Nombre de départs de chaque station, y compris 0 (nom, nb_departs), trié
SELECT   s.nom, COUNT(l.id) AS nb_departs
FROM     station s
LEFT JOIN location l ON l.id_station_depart = s.id
GROUP BY s.id, s.nom
ORDER BY nb_departs DESC, s.nom;

-- Q3. Chiffre d'affaires par mois en 2026 (mois, chiffre_affaires)
SELECT   MONTH(date_location) AS mois, SUM(montant) AS chiffre_affaires
FROM     location
WHERE    YEAR(date_location) = 2026
GROUP BY MONTH(date_location)
ORDER BY mois;

-- Q4. Abonnés n'ayant jamais loué de vélo électrique (nom, prenom)
SELECT a.nom, a.prenom
FROM   abonne a
WHERE  NOT EXISTS (SELECT *
                   FROM   location l
                   JOIN   velo v ON v.id = l.id_velo
                   WHERE  l.id_abonne = a.id AND v.electrique = TRUE);

-- Q5. Le ou les vélos les plus loués (numero, nb_locations)
SELECT   v.numero, COUNT(*) AS nb_locations
FROM     velo v
JOIN     location l ON l.id_velo = v.id
GROUP BY v.id, v.numero
HAVING   COUNT(*) = (SELECT MAX(nb)
                     FROM   (SELECT COUNT(*) AS nb FROM location GROUP BY id_velo) AS t);

-- ══ Partie B : faire évoluer la base ═══════════════════════════════════

-- Q6. Table reparation
CREATE TABLE reparation (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  id_velo         INT          NOT NULL,
  date_reparation DATE         NOT NULL,
  description     VARCHAR(200) NOT NULL,
  cout            DECIMAL(7,2) NOT NULL CHECK (cout >= 0),
  FOREIGN KEY (id_velo) REFERENCES velo(id)
);

-- Q7. Vélos disponibles de plus de 2 000 km → maintenance
UPDATE velo SET etat = 'maintenance' WHERE km > 2000 AND etat = 'disponible';

-- ══ Partie C : automatiser ═════════════════════════════════════════════

-- Q8. Refuser la location d'un vélo qui n'est pas disponible
CREATE TRIGGER trg_location_controle
BEFORE INSERT ON location
FOR EACH ROW
WHEN (SELECT etat FROM velo WHERE id = NEW.id_velo) <> 'disponible'
BEGIN
  SELECT RAISE(ABORT, 'Vélo indisponible');
END;

-- Q9. Un vélo loué passe à l'état « loué »
CREATE TRIGGER trg_location_etat
AFTER INSERT ON location
FOR EACH ROW
BEGIN
  UPDATE velo SET etat = 'loué' WHERE id = NEW.id_velo;
END;

-- ══ Partie D : une vue pour l'application mobile ═══════════════════════

-- Q10. Vue v_stations (station, velos_disponibles), y compris 0
CREATE VIEW v_stations AS
SELECT   s.nom AS station, COUNT(v.id) AS velos_disponibles
FROM     station s
LEFT JOIN velo v ON v.id_station = s.id AND v.etat = 'disponible'
GROUP BY s.id, s.nom;
