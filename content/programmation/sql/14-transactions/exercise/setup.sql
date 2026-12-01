-- Banque coopérative du comité d'entreprise
CREATE TABLE compte (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulaire VARCHAR(80) NOT NULL,
  solde DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (solde >= 0)
);

CREATE TABLE operation (
  id INT AUTO_INCREMENT PRIMARY KEY,
  id_compte INT NOT NULL,
  date_op DATE NOT NULL,
  montant DECIMAL(10,2) NOT NULL,
  libelle VARCHAR(100) NOT NULL,
  FOREIGN KEY (id_compte) REFERENCES compte(id)
);

INSERT INTO compte (id, titulaire, solde) VALUES
  (1, 'Sophie Lefebvre', 1200.00),
  (2, 'Marc Fontaine', 340.50),
  (3, 'Julie Chevalier', 75.00),
  (4, 'Paul Guérin', 80.00);

INSERT INTO operation (id_compte, date_op, montant, libelle) VALUES
  (1, '2026-03-01', 1200.00, 'Ouverture'),
  (2, '2026-03-01', 340.50, 'Ouverture'),
  (3, '2026-03-02', 75.00, 'Ouverture'),
  (4, '2026-03-02', 80.00, 'Ouverture');
