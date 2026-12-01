-- Médiathèque :
--   auteur (id, nom, prenom, nationalite)
--   livre (id, titre, annee, genre, nb_pages, #id_auteur)
--   adherent (id, nom, prenom, ville, date_adhesion, cotisation)
--   emprunt (id, #id_livre, #id_adherent, date_emprunt, date_retour_prevue, date_retour)

-- Explorez d'abord la base, par exemple :
SELECT * FROM emprunt;

-- Q1. Livres de science-fiction, du plus ancien au plus récent (titre, annee)


-- Q2. Livres d'auteurs français (titre, auteur)


-- Q3. Nombre d'emprunts de tous les adhérents, trié (nom, prenom, nb_emprunts)


-- Q4. Livres actuellement empruntés (titre, nom, date_retour_prevue)


-- Q5. Emprunts rendus en retard (titre, nom, jours_retard)


-- Q6. Livres jamais empruntés (titre)


-- Q7. Genres d'au moins 3 livres (genre, nb_livres, pages_moyennes)


-- Q8. Auteur(s) le(s) plus emprunté(s) (nom, nb_emprunts)


-- Q9. Adhérents ayant emprunté tous les livres de Fred Vargas (nom, prenom)


-- Q10. Adhérents de Rennes sans emprunt en cours (nom, prenom)

