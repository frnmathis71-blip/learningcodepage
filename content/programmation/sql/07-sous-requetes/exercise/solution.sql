-- Q1. Produits plus chers que le prix moyen (nom, prix)
SELECT nom, prix FROM produit
WHERE  prix > (SELECT AVG(prix) FROM produit);

-- Q2. Le ou les produits les plus chers (nom, prix)
SELECT nom, prix FROM produit
WHERE  prix = (SELECT MAX(prix) FROM produit);

-- Q3. Clients ayant commandé en 2026, avec IN (nom, prenom)
SELECT nom, prenom FROM client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);

-- Q4. Produits jamais commandés (nom)
SELECT nom FROM produit
WHERE  id NOT IN (SELECT id_produit FROM ligne_commande);

-- Q5. Catégories ayant un produit en rupture, avec EXISTS (libelle)
SELECT ca.libelle
FROM   categorie ca
WHERE  EXISTS (SELECT * FROM produit p WHERE p.id_categorie = ca.id AND p.stock = 0);

-- Q6. Produits plus chers que la moyenne de leur catégorie (nom, prix)
SELECT p.nom, p.prix
FROM   produit p
WHERE  p.prix > (SELECT AVG(p2.prix) FROM produit p2 WHERE p2.id_categorie = p.id_categorie);

-- Q7. Nombre moyen de commandes par client ayant commandé (moyenne)
SELECT ROUND(AVG(nb), 2) AS moyenne
FROM   (SELECT COUNT(*) AS nb FROM commande GROUP BY id_client) AS t;

-- Q8. Le ou les clients ayant le plus de commandes (nom, prenom, nb_commandes)
SELECT   cl.nom, cl.prenom, COUNT(*) AS nb_commandes
FROM     client cl
JOIN     commande c ON c.id_client = cl.id
GROUP BY cl.id, cl.nom, cl.prenom
HAVING   COUNT(*) = (SELECT MAX(nb)
                     FROM   (SELECT COUNT(*) AS nb FROM commande GROUP BY id_client) AS t);
