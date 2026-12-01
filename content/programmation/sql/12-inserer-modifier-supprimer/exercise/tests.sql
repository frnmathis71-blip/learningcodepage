-- Chaque vérification ne regarde que les lignes concernées par SA question,
-- pour qu'une erreur dans une question n'en fasse pas échouer une autre.

-- @test Q1 : la catégorie Imprimantes existe
SELECT libelle FROM categorie;

-- @test Q2 : l'imprimante laser est dans la bonne catégorie
SELECT p.nom, p.prix, p.stock, c.libelle
FROM   produit p LEFT JOIN categorie c ON c.id = p.id_categorie
WHERE  p.nom = 'Imprimante laser';

-- @test Q3 : les deux nouveaux clients sont enregistrés
SELECT nom, prenom, email, ville, code_postal FROM client WHERE date_inscription = '2026-03-12';

-- @test Q4 : hausse de 5 % des produits Réseau uniquement
SELECT id, prix FROM produit WHERE id <= 17;

-- @test Q5 : plus aucune commande « expédiée »
SELECT id, statut FROM commande WHERE statut <> 'annulée';

-- @test Q6 : la nouvelle adresse de Jules Simon
SELECT nom, ville, code_postal FROM client WHERE nom = 'Simon';

-- @test Q7 : plus de commande annulée
SELECT COUNT(*) FROM commande WHERE statut = 'annulée';

-- @test Q7 : les lignes des commandes annulées ont disparu
SELECT id_commande, id_produit FROM ligne_commande;

-- @test Q8 : les clients archivés
SELECT id_client, nom, prenom FROM client_inactif;
