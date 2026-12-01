-- Base TechNova :
--   categorie (id, libelle)
--   produit (id, nom, prix, stock, #id_categorie)
--   client (id, nom, prenom, email, ville, code_postal, date_inscription)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   service (id, nom)
--   employe (id, nom, prenom, poste, salaire, date_embauche, #id_service, #id_responsable)

-- Q1. Vue v_catalogue (nom, prix, stock, categorie)


-- Q2. Vue v_ca_client (id_client, nom, prenom, chiffre_affaires)


-- Q3. Clients à plus de 1 000 € de CA, via la vue (nom, chiffre_affaires)


-- Q4. Vue v_annuaire sans salaire (nom, prenom, poste, service)


-- Q5. Index idx_client_nom


-- Q6. Index unique idx_produit_nom


-- Q7. Index composé idx_commande_client_date

