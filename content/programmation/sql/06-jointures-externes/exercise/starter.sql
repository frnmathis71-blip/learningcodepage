-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   service (id, nom)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Chaque catégorie et ses produits (libelle, nom)


-- Q2. Clients n'ayant jamais commandé (nom, prenom)


-- Q3. Nombre de commandes de tous les clients (nom, prenom, nb_commandes)


-- Q4. Produits jamais commandés (nom)


-- Q5. Nombre de produits de chaque catégorie (libelle, nb_produits)


-- Q6. Services sans employé (nom)


-- Q7. Tous les employés et leur responsable, 'aucun' sinon (employe, responsable)


-- Q8. Total dépensé par client hors commandes annulées (nom, prenom, total)

