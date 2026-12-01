-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   service (id, nom)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Produit et libellé de sa catégorie (nom, libelle)


-- Q2. Commandes non livrées et leur client (id, date_commande, nom, prenom)


-- Q3. Produits achetés par Alice Durand, sans doublon (nom)


-- Q4. Nombre de commandes par client, trié (nom, prenom, nb_commandes)


-- Q5. Chiffre d'affaires des commandes livrées par catégorie (libelle, chiffre_affaires)


-- Q6. Employé et son responsable (employe, responsable)


-- Q7. Employé et son service (employe, service)


-- Q8. Clients ayant acheté un produit « Réseau » (nom, prenom)

