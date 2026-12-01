-- Q1. Produit et libellé de sa catégorie (nom, libelle)
SELECT p.nom, c.libelle
FROM   produit p
JOIN   categorie c ON p.id_categorie = c.id;

-- Q2. Commandes non livrées et leur client (id, date_commande, nom, prenom)
SELECT c.id, c.date_commande, cl.nom, cl.prenom
FROM   commande c
JOIN   client cl ON c.id_client = cl.id
WHERE  c.statut <> 'livrée';

-- Q3. Produits achetés par Alice Durand, sans doublon (nom)
SELECT DISTINCT p.nom
FROM   client cl
JOIN   commande c        ON c.id_client    = cl.id
JOIN   ligne_commande lc ON lc.id_commande = c.id
JOIN   produit p         ON p.id           = lc.id_produit
WHERE  cl.nom = 'Durand' AND cl.prenom = 'Alice';

-- Q4. Nombre de commandes par client, trié (nom, prenom, nb_commandes)
SELECT   cl.nom, cl.prenom, COUNT(*) AS nb_commandes
FROM     client cl
JOIN     commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom
ORDER BY nb_commandes DESC, cl.nom;

-- Q5. Chiffre d'affaires des commandes livrées par catégorie (libelle, chiffre_affaires)
SELECT   ca.libelle, SUM(lc.quantite * lc.prix_unitaire) AS chiffre_affaires
FROM     categorie ca
JOIN     produit p         ON p.id_categorie = ca.id
JOIN     ligne_commande lc ON lc.id_produit  = p.id
JOIN     commande c        ON c.id           = lc.id_commande
WHERE    c.statut = 'livrée'
GROUP BY ca.id, ca.libelle
ORDER BY chiffre_affaires DESC;

-- Q6. Employé et son responsable (employe, responsable)
SELECT e.nom AS employe, r.nom AS responsable
FROM   employe e
JOIN   employe r ON e.id_responsable = r.id;

-- Q7. Employé et son service (employe, service)
SELECT e.nom AS employe, s.nom AS service
FROM   employe e
JOIN   service s ON e.id_service = s.id;

-- Q8. Clients ayant acheté un produit « Réseau » (nom, prenom)
SELECT DISTINCT cl.nom, cl.prenom
FROM   client cl
JOIN   commande c        ON c.id_client    = cl.id
JOIN   ligne_commande lc ON lc.id_commande = c.id
JOIN   produit p         ON p.id           = lc.id_produit
JOIN   categorie ca      ON ca.id          = p.id_categorie
WHERE  ca.libelle = 'Réseau';
