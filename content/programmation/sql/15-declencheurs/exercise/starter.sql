-- Base TechNova :
--   produit (id, nom, prix, stock, #id_categorie)
--   commande (id, date_commande, statut, #id_client)
--   ligne_commande (#id_commande, #id_produit, quantite, prix_unitaire)
--   historique_prix (id, #id_produit, ancien_prix, nouveau_prix, date_modif)

-- Q1. trg_maj_stock : diminuer le stock après chaque ligne de commande


-- Q2. trg_controle_stock : refuser une ligne si le stock est insuffisant


-- Q3. trg_historique_prix : historiser chaque changement de prix


-- Q4. trg_retour_stock : remettre en stock après suppression d'une ligne


-- Essais (facultatif) : écrivez des INSERT / UPDATE ici et cliquez sur « Exécuter ».
