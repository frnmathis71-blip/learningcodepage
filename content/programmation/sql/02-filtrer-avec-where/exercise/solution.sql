-- Q1. Produits à moins de 50 € (nom, prix)
SELECT nom, prix FROM produit WHERE prix < 50;

-- Q2. Clients de Lyon, Paris ou Nice (nom, prenom, ville)
SELECT nom, prenom, ville FROM client WHERE ville IN ('Lyon', 'Paris', 'Nice');

-- Q3. Produits en rupture de stock (nom)
SELECT nom FROM produit WHERE stock = 0;

-- Q4. Commandes du 01/06/2025 au 31/12/2025, sauf annulées (id, date_commande, statut)
SELECT id, date_commande, statut
FROM   commande
WHERE  date_commande BETWEEN '2025-06-01' AND '2025-12-31'
  AND  statut <> 'annulée';

-- Q5. Clients sans e-mail (nom, prenom)
SELECT nom, prenom FROM client WHERE email IS NULL;

-- Q6. Produits dont le nom contient « USB » (nom)
SELECT nom FROM produit WHERE nom LIKE '%USB%';

-- Q7. Villes des clients, sans doublon et sans NULL
SELECT DISTINCT ville FROM client WHERE ville IS NOT NULL;

-- Q8. Employés des services 2 ou 3 gagnant plus de 2 500 € (nom, prenom, salaire)
SELECT nom, prenom, salaire
FROM   employe
WHERE  id_service IN (2, 3) AND salaire > 2500;
