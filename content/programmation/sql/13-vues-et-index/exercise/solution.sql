-- Q1. Vue v_catalogue (nom, prix, stock, categorie)
CREATE VIEW v_catalogue AS
SELECT p.nom, p.prix, p.stock, c.libelle AS categorie
FROM   produit p
JOIN   categorie c ON c.id = p.id_categorie
WHERE  p.stock > 0;

-- Q2. Vue v_ca_client (id_client, nom, prenom, chiffre_affaires)
CREATE VIEW v_ca_client AS
SELECT   cl.id AS id_client, cl.nom, cl.prenom,
         SUM(lc.quantite * lc.prix_unitaire) AS chiffre_affaires
FROM     client cl
JOIN     commande c        ON c.id_client    = cl.id
JOIN     ligne_commande lc ON lc.id_commande = c.id
WHERE    c.statut <> 'annulée'
GROUP BY cl.id, cl.nom, cl.prenom;

-- Q3. Clients à plus de 1 000 € de CA, via la vue (nom, chiffre_affaires)
SELECT   nom, chiffre_affaires
FROM     v_ca_client
WHERE    chiffre_affaires > 1000
ORDER BY chiffre_affaires DESC;

-- Q4. Vue v_annuaire sans salaire (nom, prenom, poste, service)
CREATE VIEW v_annuaire AS
SELECT e.nom, e.prenom, e.poste, s.nom AS service
FROM   employe e
LEFT JOIN service s ON s.id = e.id_service;

-- Q5. Index idx_client_nom
CREATE INDEX idx_client_nom ON client (nom);

-- Q6. Index unique idx_produit_nom
CREATE UNIQUE INDEX idx_produit_nom ON produit (nom);

-- Q7. Index composé idx_commande_client_date
CREATE INDEX idx_commande_client_date ON commande (id_client, date_commande);
