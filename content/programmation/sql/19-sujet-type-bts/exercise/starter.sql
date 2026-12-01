-- VéloCité :
--   station (id, nom, adresse, capacite)
--   velo (id, numero, modele, electrique, etat, km, #id_station)
--        etat : 'disponible', 'loué' ou 'maintenance' ; electrique : TRUE / FALSE
--   abonne (id, nom, prenom, email, formule, date_inscription)
--   location (id, #id_velo, #id_abonne, #id_station_depart, #id_station_arrivee,
--             date_location, duree_min, montant)

-- ══ Partie A : interroger la base ══════════════════════════════════════

-- Q1. Vélos électriques disponibles à la station « Gare » (numero, modele)


-- Q2. Nombre de départs de chaque station, y compris 0 (nom, nb_departs), trié


-- Q3. Chiffre d'affaires par mois en 2026 (mois, chiffre_affaires)


-- Q4. Abonnés n'ayant jamais loué de vélo électrique (nom, prenom)


-- Q5. Le ou les vélos les plus loués (numero, nb_locations)


-- ══ Partie B : faire évoluer la base ═══════════════════════════════════

-- Q6. Table reparation


-- Q7. Vélos disponibles de plus de 2 000 km → maintenance


-- ══ Partie C : automatiser ═════════════════════════════════════════════

-- Q8. Refuser la location d'un vélo qui n'est pas disponible


-- Q9. Un vélo loué passe à l'état « loué »


-- ══ Partie D : une vue pour l'application mobile ═══════════════════════

-- Q10. Vue v_stations (station, velos_disponibles)

