-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)

-- Q1. Produits plus chers que le prix moyen (nom, prix)


-- Q2. Le ou les produits les plus chers (nom, prix)


-- Q3. Clients ayant commandé en 2026, avec IN (nom, prenom)


-- Q4. Produits jamais commandés (nom)


-- Q5. Catégories ayant un produit en rupture, avec EXISTS (libelle)


-- Q6. Produits plus chers que la moyenne de leur catégorie (nom, prix)


-- Q7. Nombre moyen de commandes par client ayant commandé (moyenne)


-- Q8. Le ou les clients ayant le plus de commandes (nom, prenom, nb_commandes)

