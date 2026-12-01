-- Historique des prix, alimenté par le déclencheur de la question 3.
CREATE TABLE historique_prix (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_produit INT NOT NULL,
  ancien_prix DECIMAL(8,2) NOT NULL,
  nouveau_prix DECIMAL(8,2) NOT NULL,
  date_modif DATE NOT NULL,
  FOREIGN KEY (id_produit) REFERENCES produit(id)
);
