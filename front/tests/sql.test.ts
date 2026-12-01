/** Tests du moteur SQL (sections, comparaison avec la solution, compatibilité MySQL). */
import { describe, expect, test } from 'vitest';
import { checkScript, mysqlCompat, parseTests, runScript, splitSections, translateError } from '../src/runners/sql/engine';
import { loadSqlJs } from './node-runner';

const SETUP = `
CREATE TABLE client (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, ville TEXT);
INSERT INTO client VALUES (1, 'Durand', 'Lyon'), (2, 'Martin', 'Paris'), (3, 'Petit', 'Lyon'), (4, 'Roux', NULL);
CREATE TABLE commande (id INTEGER PRIMARY KEY, id_client INTEGER NOT NULL REFERENCES client(id), montant REAL);
INSERT INTO commande VALUES (1, 1, 10.5), (2, 1, 20), (3, 2, 7);
`;

describe('découpage et compatibilité', () => {
  test('découpe le code en sections -- Q1, -- Q2', () => {
    const s = splitSections('-- intro\nSELECT 1;\n-- Q1. Les clients\nSELECT 2;\n-- q2\nSELECT 3;');
    expect(s.map((x) => [x.label, x.line])).toEqual([
      ['', 1],
      ['Q1', 3],
      ['Q2', 5],
    ]);
  });

  test('traduit AUTO_INCREMENT et ENGINE, sans toucher aux chaînes', () => {
    expect(mysqlCompat("CREATE TABLE t (id INT AUTO_INCREMENT PRIMARY KEY, n VARCHAR(5) DEFAULT 'AUTO_INCREMENT') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;")).toBe(
      "CREATE TABLE t (id INTEGER PRIMARY KEY AUTOINCREMENT, n VARCHAR(5) DEFAULT 'AUTO_INCREMENT');",
    );
    expect(mysqlCompat('START TRANSACTION;')).toBe('BEGIN TRANSACTION;');
    expect(mysqlCompat('DELIMITER //\nCREATE TRIGGER t AFTER INSERT ON a FOR EACH ROW\nBEGIN\n  DELETE FROM b;\nEND //\nDELIMITER ;\nSELECT 1;')).toBe(
      '\nCREATE TRIGGER t AFTER INSERT ON a FOR EACH ROW\nBEGIN\n  DELETE FROM b;\nEND;\n\nSELECT 1;',
    );
  });

  test('messages d’erreur en français', () => {
    expect(translateError('no such table: clients')).toBe('table inconnue : clients');
    expect(translateError('near "FORM": syntax error')).toBe('erreur de syntaxe près de « FORM »');
  });

  test('lit le format de tests.sql', () => {
    const specs = parseTests('-- @test Q1 ok\n-- @result Q1 ordered\n-- @test Base\n-- @ordered\nSELECT 1;\n');
    expect(specs[0]!.result).toEqual({ section: 'Q1', ordered: true, names: false });
    expect(specs[1]!.ordered).toBe(true);
    expect(specs[1]!.query).toContain('SELECT 1;');
  });
});

describe('exécution', () => {
  test('renvoie un tableau par SELECT, même vide, et les lignes modifiées', async () => {
    const SQL = await loadSqlJs();
    const r = runScript(SQL, SETUP, "SELECT nom FROM client WHERE ville = 'Lyon';\nSELECT * FROM client WHERE 0;\nUPDATE client SET ville = 'Lille' WHERE ville IS NULL;");
    expect(r[0]!.table!.rows).toEqual([['Durand'], ['Petit']]);
    expect(r[1]!.table).toEqual({ columns: ['id', 'nom', 'ville'], rows: [] });
    expect(r[2]!.changes).toBe(1);
    expect(r[2]!.line).toBe(3);
  });

  test('une erreur arrête sa section seulement, avec le bon numéro de ligne', async () => {
    const SQL = await loadSqlJs();
    const r = runScript(SQL, SETUP, '-- Q1\nSELECT 1;\n\nSELECT nom FROM clients;\nSELECT 2;\n-- Q2\nSELECT 3;');
    expect(r.map((x) => [x.section, x.line, x.error ?? x.table?.rows[0]![0]])).toEqual([
      ['Q1', 2, 1],
      ['Q1', 4, 'table inconnue : clients'],
      ['Q2', 7, 3],
    ]);
  });

  test('les clés étrangères sont vérifiées', async () => {
    const SQL = await loadSqlJs();
    const r = runScript(SQL, SETUP, 'INSERT INTO commande VALUES (9, 99, 1);');
    expect(r[0]!.error).toContain('clé étrangère');
  });

  test('fonctions MySQL ajoutées : YEAR, DATEDIFF, LEFT', async () => {
    const SQL = await loadSqlJs();
    const r = runScript(SQL, '', "SELECT YEAR('2026-03-15'), MONTH('2026-03-15'), DATEDIFF('2026-03-15', '2026-03-01'), LEFT('Bonjour', 3), RIGHT('Bonjour', 4);");
    expect(r[0]!.table!.rows[0]).toEqual([2026, 3, 14, 'Bon', 'jour']);
  });
});

describe('vérification par comparaison avec la solution', () => {
  const tests = `
-- @test Q1 : clients de Lyon
-- @result Q1
-- @test Q2 : clients triés par nom décroissant
-- @result Q2 ordered
-- @test La ville manquante est remplie
SELECT id, ville FROM client;
-- @test Une commande sans client est refusée
INSERT INTO commande VALUES (50, NULL, 3);
`;
  const solution = `
-- Q1
SELECT nom FROM client WHERE ville = 'Lyon';
-- Q2
SELECT nom FROM client ORDER BY nom DESC;
-- Q3
UPDATE client SET ville = 'Nice' WHERE id = 4;
`;

  test('la solution est acceptée, et une autre écriture équivalente aussi', async () => {
    const SQL = await loadSqlJs();
    const other = "-- Q1\nSELECT c.nom FROM client c WHERE c.ville IN ('Lyon') ORDER BY 1 DESC;\n-- Q2\nSELECT nom FROM client ORDER BY 1 DESC;\n-- Q3\nUPDATE client SET ville = 'Nice' WHERE ville IS NULL;";
    for (const code of [solution, other]) {
      const r = checkScript(SQL, SETUP, code, solution, tests);
      expect(r.tests.filter((t) => !t.passed)).toEqual([]);
    }
  });

  test('explique chaque échec', async () => {
    const SQL = await loadSqlJs();
    const code = "-- Q1\nSELECT nom, ville FROM client WHERE ville = 'Lyon';\n-- Q2\nSELECT nom FROM client ORDER BY nom;\n";
    const r = checkScript(SQL, SETUP, code, solution, tests);
    expect(r.tests.map((t) => t.passed)).toEqual([false, false, false, true]);
    expect(r.tests[0]!.message).toContain('1 colonne attendue');
    expect(r.tests[1]!.message).toContain('pas dans le bon ordre');
    expect(r.tests[2]!.message).toContain('contenu de la base');
  });

  test('section vide ou erreur SQL', async () => {
    const SQL = await loadSqlJs();
    const r = checkScript(SQL, SETUP, '-- Q1\n\n-- Q2\nSELECT nom FROM clien;', solution, tests);
    expect(r.tests[0]!.message).toContain('aucune requête');
    expect(r.tests[1]!.message).toContain('table inconnue : clien');
  });

  test('une contrainte manquante est détectée', async () => {
    const SQL = await loadSqlJs();
    const setup = 'CREATE TABLE p (id INTEGER PRIMARY KEY, prix REAL);';
    const sol = 'ALTER TABLE p ADD COLUMN stock INT;\nCREATE TABLE q (id INTEGER PRIMARY KEY, prix REAL CHECK (prix >= 0));';
    const r = checkScript(SQL, setup, 'CREATE TABLE q (id INTEGER PRIMARY KEY, prix REAL);', sol, '-- @test Prix négatif refusé\nINSERT INTO q VALUES (1, -5);');
    expect(r.tests[0]!.passed).toBe(false);
    expect(r.tests[0]!.message).toContain('devrait être refusée');
  });
});

describe('transactions', () => {
  test('une transaction restée ouverte est signalée', async () => {
    const SQL = await loadSqlJs();
    const run = runScript(SQL, SETUP, "BEGIN;\nUPDATE client SET ville = 'Nice' WHERE id = 4;");
    expect(run.at(-1)!.error).toContain('COMMIT ou ROLLBACK manquant');
    const r = checkScript(SQL, SETUP, 'BEGIN;\nSELECT 1;', 'BEGIN;\nSELECT 1;\nCOMMIT;', '-- @test ok\nSELECT 1;');
    expect(r.tests.map((t) => [t.name, t.passed])).toEqual([
      ['ok', true],
      ['Les transactions sont terminées', false],
    ]);
  });
});
