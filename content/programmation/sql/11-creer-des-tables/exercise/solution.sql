-- Q1. Table fournisseur
CREATE TABLE fournisseur (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  raison_sociale VARCHAR(100) NOT NULL,
  siret          CHAR(14)     NOT NULL UNIQUE,
  ville          VARCHAR(50),
  email          VARCHAR(100)
);

-- Q2. Table approvisionnement
CREATE TABLE approvisionnement (
  id_fournisseur INT          NOT NULL,
  id_produit     INT          NOT NULL,
  date_livraison DATE         NOT NULL,
  quantite       INT          NOT NULL CHECK (quantite > 0),
  prix_achat     DECIMAL(8,2) NOT NULL CHECK (prix_achat >= 0),
  PRIMARY KEY (id_fournisseur, id_produit, date_livraison),
  FOREIGN KEY (id_fournisseur) REFERENCES fournisseur(id),
  FOREIGN KEY (id_produit)     REFERENCES produit(id)
);

-- Q3. Colonne telephone dans client
ALTER TABLE client ADD telephone VARCHAR(15);

-- Q4. Colonne actif dans produit (vrai par défaut)
ALTER TABLE produit ADD actif BOOLEAN NOT NULL DEFAULT TRUE;

-- Q5. Supprimer la table ancien_catalogue
DROP TABLE ancien_catalogue;
