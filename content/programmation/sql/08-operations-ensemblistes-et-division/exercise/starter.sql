-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Annuaire clients + employés, trié (nom, prenom, type)


-- Q2. Produits à 500 € ou plus, ou en rupture, avec UNION (nom)


-- Q3. Clients ayant commandé en 2025 ET en 2026 (nom, prenom)


-- Q4. Clients ayant commandé en 2025 mais pas en 2026 (nom, prenom)


-- Q5. Produits achetés par le client 1 et par le client 2 (nom)


-- Q6. Clients ayant acheté tous les produits « Réseau » (nom, prenom)

