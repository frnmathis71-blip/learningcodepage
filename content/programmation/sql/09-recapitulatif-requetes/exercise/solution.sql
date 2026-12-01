-- Q1. Livres de science-fiction, du plus ancien au plus récent (titre, annee)
SELECT titre, annee FROM livre WHERE genre = 'science-fiction' ORDER BY annee;

-- Q2. Livres d'auteurs français (titre, auteur)
SELECT l.titre, CONCAT(au.prenom, ' ', au.nom) AS auteur
FROM   livre l
JOIN   auteur au ON au.id = l.id_auteur
WHERE  au.nationalite = 'française';

-- Q3. Nombre d'emprunts de tous les adhérents, trié (nom, prenom, nb_emprunts)
SELECT   a.nom, a.prenom, COUNT(e.id) AS nb_emprunts
FROM     adherent a
LEFT JOIN emprunt e ON e.id_adherent = a.id
GROUP BY a.id, a.nom, a.prenom
ORDER BY nb_emprunts DESC, a.nom;

-- Q4. Livres actuellement empruntés (titre, nom, date_retour_prevue)
SELECT   l.titre, a.nom, e.date_retour_prevue
FROM     emprunt e
JOIN     livre l    ON l.id = e.id_livre
JOIN     adherent a ON a.id = e.id_adherent
WHERE    e.date_retour IS NULL
ORDER BY e.date_retour_prevue;

-- Q5. Emprunts rendus en retard (titre, nom, jours_retard)
SELECT l.titre, a.nom, DATEDIFF(e.date_retour, e.date_retour_prevue) AS jours_retard
FROM   emprunt e
JOIN   livre l    ON l.id = e.id_livre
JOIN   adherent a ON a.id = e.id_adherent
WHERE  e.date_retour > e.date_retour_prevue;

-- Q6. Livres jamais empruntés (titre)
SELECT l.titre FROM livre l
WHERE  NOT EXISTS (SELECT * FROM emprunt e WHERE e.id_livre = l.id);

-- Q7. Genres d'au moins 3 livres (genre, nb_livres, pages_moyennes)
SELECT   genre, COUNT(*) AS nb_livres, ROUND(AVG(nb_pages)) AS pages_moyennes
FROM     livre
GROUP BY genre
HAVING   COUNT(*) >= 3;

-- Q8. Auteur(s) le(s) plus emprunté(s) (nom, nb_emprunts)
SELECT   au.nom, COUNT(*) AS nb_emprunts
FROM     auteur au
JOIN     livre l   ON l.id_auteur = au.id
JOIN     emprunt e ON e.id_livre  = l.id
GROUP BY au.id, au.nom
HAVING   COUNT(*) = (SELECT MAX(nb)
                     FROM   (SELECT COUNT(*) AS nb
                             FROM   livre l2
                             JOIN   emprunt e2 ON e2.id_livre = l2.id
                             GROUP  BY l2.id_auteur) AS t);

-- Q9. Adhérents ayant emprunté tous les livres de Fred Vargas (nom, prenom)
SELECT   a.nom, a.prenom
FROM     adherent a
JOIN     emprunt e ON e.id_adherent = a.id
JOIN     livre l   ON l.id = e.id_livre
JOIN     auteur au ON au.id = l.id_auteur
WHERE    au.nom = 'Vargas' AND au.prenom = 'Fred'
GROUP BY a.id, a.nom, a.prenom
HAVING   COUNT(DISTINCT l.id) = (SELECT COUNT(*) FROM livre l2
                                 JOIN auteur au2 ON au2.id = l2.id_auteur
                                 WHERE au2.nom = 'Vargas' AND au2.prenom = 'Fred');

-- Q10. Adhérents de Rennes sans emprunt en cours (nom, prenom)
SELECT a.nom, a.prenom
FROM   adherent a
WHERE  a.ville = 'Rennes'
  AND  NOT EXISTS (SELECT * FROM emprunt e
                   WHERE e.id_adherent = a.id AND e.date_retour IS NULL);
