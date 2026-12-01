-- Q1. trg_maj_stock : diminuer le stock après chaque ligne de commande
CREATE TRIGGER trg_maj_stock
AFTER INSERT ON ligne_commande
FOR EACH ROW
BEGIN
  UPDATE produit SET stock = stock - NEW.quantite WHERE id = NEW.id_produit;
END;

-- Q2. trg_controle_stock : refuser une ligne si le stock est insuffisant
CREATE TRIGGER trg_controle_stock
BEFORE INSERT ON ligne_commande
FOR EACH ROW
WHEN NEW.quantite > (SELECT stock FROM produit WHERE id = NEW.id_produit)
BEGIN
  SELECT RAISE(ABORT, 'Stock insuffisant');
END;

-- Q3. trg_historique_prix : historiser chaque changement de prix
CREATE TRIGGER trg_historique_prix
AFTER UPDATE ON produit
FOR EACH ROW
WHEN OLD.prix <> NEW.prix
BEGIN
  INSERT INTO historique_prix (id_produit, ancien_prix, nouveau_prix, date_modif)
  VALUES (OLD.id, OLD.prix, NEW.prix, CURDATE());
END;

-- Q4. trg_retour_stock : remettre en stock après suppression d'une ligne
CREATE TRIGGER trg_retour_stock
AFTER DELETE ON ligne_commande
FOR EACH ROW
BEGIN
  UPDATE produit SET stock = stock + OLD.quantite WHERE id = OLD.id_produit;
END;
