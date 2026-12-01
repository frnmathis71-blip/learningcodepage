-- Q1. Nombre total de clients (nb_clients)
SELECT COUNT(*) AS nb_clients FROM client;

-- Q2. Nombre de clients ayant un e-mail (nb_emails)
SELECT COUNT(email) AS nb_emails FROM client;

-- Q3. Prix moyen arrondi, minimum et maximum (prix_moyen, prix_min, prix_max)
SELECT ROUND(AVG(prix), 2) AS prix_moyen, MIN(prix) AS prix_min, MAX(prix) AS prix_max
FROM   produit;

-- Q4. Nombre de produits par catégorie (id_categorie, nb_produits)
SELECT id_categorie, COUNT(*) AS nb_produits FROM produit GROUP BY id_categorie;

-- Q5. Nombre de clients par ville, triés (ville, nb_clients)
SELECT   ville, COUNT(*) AS nb_clients
FROM     client
WHERE    ville IS NOT NULL
GROUP BY ville
ORDER BY nb_clients DESC, ville;

-- Q6. Effectif et masse salariale par service (id_service, nb_employes, masse_salariale)
SELECT   id_service, COUNT(*) AS nb_employes, SUM(salaire) AS masse_salariale
FROM     employe
WHERE    id_service IS NOT NULL
GROUP BY id_service;

-- Q7. Statuts concernant au moins 2 commandes (statut, nb_commandes)
SELECT   statut, COUNT(*) AS nb_commandes
FROM     commande
GROUP BY statut
HAVING   COUNT(*) >= 2;

-- Q8. Commandes de plus de 500 €, décroissantes (id_commande, montant)
SELECT   id_commande, SUM(quantite * prix_unitaire) AS montant
FROM     ligne_commande
GROUP BY id_commande
HAVING   SUM(quantite * prix_unitaire) > 500
ORDER BY montant DESC;
