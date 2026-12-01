-- Q1. Annuaire clients + employés, trié (nom, prenom, type)
SELECT nom, prenom, 'client' AS type FROM client
UNION
SELECT nom, prenom, 'employé' FROM employe
ORDER BY nom, prenom;

-- Q2. Produits à 500 € ou plus, ou en rupture, avec UNION (nom)
SELECT nom FROM produit WHERE prix >= 500
UNION
SELECT nom FROM produit WHERE stock = 0;

-- Q3. Clients ayant commandé en 2025 ET en 2026 (nom, prenom)
SELECT nom, prenom FROM client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2025
              INTERSECT
              SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);

-- Q4. Clients ayant commandé en 2025 mais pas en 2026 (nom, prenom)
SELECT nom, prenom FROM client
WHERE  id IN (SELECT id_client FROM commande WHERE YEAR(date_commande) = 2025
              EXCEPT
              SELECT id_client FROM commande WHERE YEAR(date_commande) = 2026);

-- Q5. Produits achetés par le client 1 et par le client 2 (nom)
SELECT p.nom FROM produit p
WHERE  p.id IN (SELECT lc.id_produit FROM ligne_commande lc
                JOIN commande c ON c.id = lc.id_commande WHERE c.id_client = 1
                INTERSECT
                SELECT lc.id_produit FROM ligne_commande lc
                JOIN commande c ON c.id = lc.id_commande WHERE c.id_client = 2);

-- Q6. Clients ayant acheté tous les produits « Réseau » (nom, prenom)
SELECT   cl.nom, cl.prenom
FROM     client cl
JOIN     commande c        ON c.id_client    = cl.id
JOIN     ligne_commande lc ON lc.id_commande = c.id
JOIN     produit p         ON p.id           = lc.id_produit
JOIN     categorie ca      ON ca.id          = p.id_categorie
WHERE    ca.libelle = 'Réseau'
GROUP BY cl.id, cl.nom, cl.prenom
HAVING   COUNT(DISTINCT p.id) = (SELECT COUNT(*) FROM produit p2
                                 JOIN categorie ca2 ON ca2.id = p2.id_categorie
                                 WHERE ca2.libelle = 'Réseau');
