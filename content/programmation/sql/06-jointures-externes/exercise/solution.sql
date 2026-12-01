-- Q1. Chaque catégorie et ses produits (libelle, nom)
SELECT ca.libelle, p.nom
FROM   categorie ca
LEFT JOIN produit p ON p.id_categorie = ca.id;

-- Q2. Clients n'ayant jamais commandé (nom, prenom)
SELECT cl.nom, cl.prenom
FROM   client cl
LEFT JOIN commande c ON c.id_client = cl.id
WHERE  c.id IS NULL;

-- Q3. Nombre de commandes de tous les clients (nom, prenom, nb_commandes)
SELECT   cl.nom, cl.prenom, COUNT(c.id) AS nb_commandes
FROM     client cl
LEFT JOIN commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom;

-- Q4. Produits jamais commandés (nom)
SELECT p.nom
FROM   produit p
LEFT JOIN ligne_commande lc ON lc.id_produit = p.id
WHERE  lc.id_produit IS NULL;

-- Q5. Nombre de produits de chaque catégorie (libelle, nb_produits)
SELECT   ca.libelle, COUNT(p.id) AS nb_produits
FROM     categorie ca
LEFT JOIN produit p ON p.id_categorie = ca.id
GROUP BY ca.id, ca.libelle;

-- Q6. Services sans employé (nom)
SELECT s.nom
FROM   service s
LEFT JOIN employe e ON e.id_service = s.id
WHERE  e.id IS NULL;

-- Q7. Tous les employés et leur responsable, 'aucun' sinon (employe, responsable)
SELECT e.nom AS employe, COALESCE(r.nom, 'aucun') AS responsable
FROM   employe e
LEFT JOIN employe r ON e.id_responsable = r.id;

-- Q8. Total dépensé par client hors commandes annulées (nom, prenom, total)
SELECT   cl.nom, cl.prenom, COALESCE(SUM(lc.quantite * lc.prix_unitaire), 0) AS total
FROM     client cl
LEFT JOIN commande c        ON c.id_client = cl.id AND c.statut <> 'annulée'
LEFT JOIN ligne_commande lc ON lc.id_commande = c.id
GROUP BY cl.id, cl.nom, cl.prenom
ORDER BY total DESC, cl.nom;
