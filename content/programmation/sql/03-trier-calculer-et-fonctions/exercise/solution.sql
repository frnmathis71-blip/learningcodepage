-- Q1. Produits du plus cher au moins cher (nom, prix)
SELECT nom, prix FROM produit ORDER BY prix DESC;

-- Q2. Les 3 produits les plus chers (nom, prix)
SELECT nom, prix FROM produit ORDER BY prix DESC LIMIT 3;

-- Q3. Prix TTC arrondi à 2 décimales (nom, prix_ttc)
SELECT nom, ROUND(prix * 1.2, 2) AS prix_ttc FROM produit;

-- Q4. Colonne client « DURAND Alice », triée par nom
SELECT CONCAT(UPPER(nom), ' ', prenom) AS client FROM client ORDER BY nom;

-- Q5. Valeur du stock des produits en stock, décroissante (nom, valeur_stock)
SELECT nom, prix * stock AS valeur_stock
FROM   produit
WHERE  stock > 0
ORDER  BY valeur_stock DESC;

-- Q6. Niveau de salaire (nom, salaire, niveau)
SELECT nom, salaire,
       CASE
         WHEN salaire IS NULL THEN 'inconnu'
         WHEN salaire >= 3500 THEN 'élevé'
         WHEN salaire >= 2500 THEN 'moyen'
         ELSE 'standard'
       END AS niveau
FROM   employe;

-- Q7. Commandes de 2026 (id, date_commande)
SELECT id, date_commande FROM commande WHERE YEAR(date_commande) = 2026;

-- Q8. Clients 6 à 10 par ordre alphabétique (nom, prenom)
SELECT nom, prenom FROM client ORDER BY nom LIMIT 5 OFFSET 5;
