/**
 * Moteur SQL commun au navigateur (sql.worker.ts) et aux tests (Node).
 *
 * Il ne dépend que d'un objet « sql.js » (SQLite compilé en WebAssembly) :
 *   - runScript()   : crée une base, exécute la base de l'exercice puis le code
 *                     de l'élève, et renvoie le résultat de chaque instruction ;
 *   - checkScript() : exécute le code de l'élève ET la solution sur deux bases
 *                     identiques, puis compare les résultats (tests.sql).
 *
 * La solution est la référence : pas besoin d'écrire les résultats attendus à
 * la main, et une question accepte toute requête qui donne le bon résultat.
 *
 * ── Sections ───────────────────────────────────────────────────────────────
 * Le code de l'élève est découpé par des commentaires-repères « -- Q1 »,
 * « -- Q2 »… Le résultat d'une question est celui de la DERNIÈRE requête qui
 * renvoie des lignes dans sa section. Une erreur n'arrête que sa section.
 *
 * ── Format de tests.sql ────────────────────────────────────────────────────
 *   -- @test Q1 : les clients de Lyon        ← nom affiché du test
 *   -- @result Q1 ordered names              ← compare le résultat de la section Q1
 *                                              (ordered : ordre des lignes vérifié ;
 *                                               names : noms des colonnes vérifiés)
 *   -- @test La table client existe
 *   SELECT COUNT(*) FROM client;             ← requête de vérification, exécutée sur
 *                                              les deux bases à la fin (isolée dans un
 *                                              SAVEPOINT) ; ajouter « -- @ordered » si
 *                                              l'ordre compte. Si la solution refuse
 *                                              l'instruction (contrainte…), l'élève
 *                                              doit la refuser aussi.
 */

// ─── Types minimaux de sql.js (seules les fonctions utilisées) ───────────────

export type SqlValue = number | string | Uint8Array | null;

export interface SqlStatement {
  step(): boolean;
  get(): SqlValue[];
  getColumnNames(): string[];
  getSQL(): string;
  free(): boolean;
}

export interface SqlStatementIterator extends Iterator<SqlStatement> {
  getRemainingSQL(): string;
}

export interface SqlDatabase {
  run(sql: string): unknown;
  iterateStatements(sql: string): SqlStatementIterator & Iterable<SqlStatement>;
  getRowsModified(): number;
  create_function(name: string, fn: (...args: SqlValue[]) => SqlValue): unknown;
  close(): void;
}

export interface SqlJs {
  Database: new () => SqlDatabase;
}

// ─── Résultats ───────────────────────────────────────────────────────────────

export interface SqlTable {
  columns: string[];
  rows: SqlValue[][];
  /** Vrai si des lignes ont été coupées pour l'affichage (MAX_ROWS). */
  truncated?: boolean;
}

export interface SqlStatementResult {
  /** Section (« Q1 », « Q2 »…) ou chaîne vide avant le premier repère. */
  section: string;
  /** Texte de l'instruction, sans les commentaires qui la précèdent. */
  sql: string;
  /** Ligne de début dans le code de l'élève (base 1). */
  line: number;
  /** Instruction qui renvoie des lignes (SELECT…), même zéro ligne. */
  table?: SqlTable;
  /** Lignes ajoutées, modifiées ou supprimées (INSERT, UPDATE, DELETE). */
  changes?: number;
  /** Message d'erreur, traduit en français. */
  error?: string;
}

export interface SqlTestResult {
  name: string;
  passed: boolean;
  message?: string;
}

const MAX_ROWS = 2000;

// ─── Compatibilité MySQL ─────────────────────────────────────────────────────

/**
 * Le cours enseigne la syntaxe MySQL (celle du BTS) ; le site exécute SQLite.
 * Les écarts les plus fréquents sont traduits avant l'exécution, pour que
 * l'élève puisse écrire « comme en MySQL » :
 *   - id INT AUTO_INCREMENT PRIMARY KEY  →  id INTEGER PRIMARY KEY AUTOINCREMENT
 *   - ENGINE=InnoDB, DEFAULT CHARSET=…   →  supprimés
 *   - START TRANSACTION                  →  BEGIN TRANSACTION
 *   - DELIMITER // … END //              →  … END;  (DELIMITER est une commande
 *                                           du client mysql, pas du SQL)
 * Les commentaires et les chaînes sont laissés intacts, et aucun saut de ligne
 * n'est ajouté ni retiré (les numéros de ligne des erreurs restent justes).
 */
export function mysqlCompat(sql: string): string {
  return mapCode(stripDelimiters(sql), (code) =>
    code
      .replace(
        /\bINT(?:EGER)?(?:\(\d+\))?(\s+UNSIGNED)?(\s+NOT\s+NULL)?\s+(?:AUTO_INCREMENT\s+PRIMARY\s+KEY|PRIMARY\s+KEY\s+AUTO_INCREMENT)\b/gi,
        'INTEGER PRIMARY KEY AUTOINCREMENT',
      )
      .replace(/\)[ \t]*((?:ENGINE|(?:DEFAULT[ \t]+)?CHARSET|COLLATE|AUTO_INCREMENT)[ \t]*=[ \t]*\w+[ \t]*)+(?=;|\n|$)/gi, ')')
      .replace(/\bSTART\s+TRANSACTION\b/gi, 'BEGIN TRANSACTION'),
  );
}

/** Retire les lignes « DELIMITER x » et remplace le délimiteur choisi par « ; » en fin de ligne. */
function stripDelimiters(sql: string): string {
  let delimiter = ';';
  return sql
    .split('\n')
    .map((line) => {
      const d = /^\s*DELIMITER\s+(\S+)\s*$/i.exec(line);
      if (d) {
        delimiter = d[1]!;
        return '';
      }
      if (delimiter !== ';' && line.trimEnd().endsWith(delimiter)) return line.trimEnd().slice(0, -delimiter.length).trimEnd() + ';';
      return line;
    })
    .join('\n');
}

/** Applique `fn` au code SQL uniquement (pas aux chaînes '…' ni aux commentaires). */
function mapCode(sql: string, fn: (code: string) => string): string {
  const parts = sql.split(/('(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\/)/);
  return parts.map((p, i) => (i % 2 === 1 ? p : fn(p))).join('');
}

/** Fonctions MySQL absentes de SQLite, ajoutées à chaque base. */
function addMysqlFunctions(db: SqlDatabase): void {
  const date = (v: SqlValue): Date | null => {
    if (v === null || v instanceof Uint8Array) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
    return m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null;
  };
  const part = (name: string, get: (d: Date) => number) =>
    db.create_function(name, (v) => {
      const d = date(v);
      return d ? get(d) : null;
    });
  part('YEAR', (d) => d.getUTCFullYear());
  part('MONTH', (d) => d.getUTCMonth() + 1);
  part('DAY', (d) => d.getUTCDate());
  part('DAYOFMONTH', (d) => d.getUTCDate());
  db.create_function('DATEDIFF', (a, b) => {
    const da = date(a);
    const dbb = date(b);
    return da && dbb ? Math.round((da.getTime() - dbb.getTime()) / 86_400_000) : null;
  });
  db.create_function('CURDATE', () => new Date().toISOString().slice(0, 10));
  db.create_function('NOW', () => new Date().toISOString().slice(0, 19).replace('T', ' '));
  const str = (v: SqlValue): string | null => (v === null || v instanceof Uint8Array ? null : String(v));
  db.create_function('LEFT', (s, n) => (str(s) === null || n === null ? null : str(s)!.slice(0, Math.max(0, Number(n)))));
  db.create_function('RIGHT', (s, n) => (str(s) === null || n === null ? null : Number(n) <= 0 ? '' : str(s)!.slice(-Number(n))));
  db.create_function('UCASE', (s) => str(s)?.toUpperCase() ?? null);
  db.create_function('LCASE', (s) => str(s)?.toLowerCase() ?? null);
}

// ─── Messages d'erreur en français ───────────────────────────────────────────

const ERRORS: [RegExp, (...m: string[]) => string][] = [
  [/^no such table: (.+)$/, (t) => `table inconnue : ${t}`],
  [/^no such column: (.+)$/, (c) => `colonne inconnue : ${c} (vérifiez le nom, ou la jointure / l'alias de table)`],
  [/^ambiguous column name: (.+)$/, (c) => `colonne ambiguë : ${c} existe dans plusieurs tables, précisez laquelle (ex. client.${c.split('.').pop()})`],
  [/^near "AUTO_INCREMENT": syntax error$/i, () => 'erreur de syntaxe près de « AUTO_INCREMENT » : écrivez « id INT AUTO_INCREMENT PRIMARY KEY » sur une seule ligne (ou « id INTEGER PRIMARY KEY »)'],
  [/^near "(IF|SIGNAL|DECLARE)": syntax error$/i, (w) => `erreur de syntaxe près de « ${w} » : dans un déclencheur SQLite, pas de ${w.toUpperCase()} ; utilisez « WHEN condition » avant BEGIN et « SELECT RAISE(ABORT, 'message'); » (voir la leçon 15)`],
  [/^near "(.+)": syntax error$/, (w) => `erreur de syntaxe près de « ${w} »`],
  [/^incomplete input$/, () => 'instruction incomplète (parenthèse ou guillemet non fermé ?)'],
  [/^FOREIGN KEY constraint failed$/, () => 'contrainte de clé étrangère non respectée (la ligne référencée n’existe pas, ou d’autres lignes y font référence)'],
  [/^UNIQUE constraint failed: (.+)$/, (c) => `contrainte d’unicité non respectée : ${c} (valeur déjà présente)`],
  [/^NOT NULL constraint failed: (.+)$/, (c) => `contrainte NOT NULL non respectée : ${c} ne peut pas être vide`],
  [/^CHECK constraint failed: (.+)$/, (c) => `contrainte CHECK non respectée : ${c}`],
  [/^table (.+) already exists$/, (t) => `la table ${t} existe déjà`],
  [/^(?:index|view|trigger) (.+) already exists$/, (t) => `l’objet ${t} existe déjà`],
  [/^misuse of aggregate(?: function)?:? ?(.*)$/, (f) => `fonction d’agrégat ${f} mal placée (dans un WHERE ? utilisez HAVING)`],
  [/^a GROUP BY clause is required before HAVING$/, () => 'HAVING exige un GROUP BY'],
  [/^(?:sub-select|subquery) returns (\d+) columns - expected 1$/, (n) => `la sous-requête renvoie ${n} colonnes au lieu d’une seule`],
  [/^SELECTs to the left and right of (UNION|UNION ALL|INTERSECT|EXCEPT) do not have the same number of result columns$/, (op) => `les deux requêtes du ${op} n’ont pas le même nombre de colonnes`],
  [/^cannot start a transaction within a transaction$/, () => 'une transaction est déjà ouverte (COMMIT ou ROLLBACK manquant ?)'],
  [/^cannot (commit|rollback) - no transaction is active$/, (w) => `aucune transaction ouverte : ${w.toUpperCase()} impossible (BEGIN / START TRANSACTION manquant ?)`],
  [/^(\d+) values for (\d+) columns$/, (v, c) => `${v} valeurs pour ${c} colonnes : le nombre de valeurs doit correspondre au nombre de colonnes`],
  [/^table (\w+) has (\d+) columns but (\d+) values were supplied$/, (t, c, v) => `la table ${t} a ${c} colonnes, mais ${v} valeurs ont été données`],
  [/^wrong number of arguments to function (.+)\(\)$/, (f) => `mauvais nombre d’arguments pour la fonction ${f}()`],
  [/^no such function: (.+)$/, (f) => `fonction inconnue : ${f}()`],
];

export function translateError(raw: string): string {
  const msg = raw.replace(/^Error: /, '').trim();
  for (const [re, fr] of ERRORS) {
    const m = re.exec(msg);
    if (m) return fr(...m.slice(1));
  }
  return msg;
}

// ─── Découpage en sections ───────────────────────────────────────────────────

interface Section {
  label: string;
  sql: string;
  /** Ligne (base 1) de la première ligne de la section. */
  line: number;
}

const MARKER = /^[ \t]*--[ \t]*(Q\d+)\b/i;

export function splitSections(code: string): Section[] {
  const sections: Section[] = [{ label: '', sql: '', line: 1 }];
  code.split('\n').forEach((text, i) => {
    const m = MARKER.exec(text);
    if (m) sections.push({ label: m[1]!.toUpperCase(), sql: '', line: i + 1 });
    sections[sections.length - 1]!.sql += text + '\n';
  });
  return sections.filter((s) => s.label !== '' || s.sql.trim() !== '');
}

/** Retire les commentaires et blancs en tête ; renvoie aussi le nombre de lignes retirées. */
function stripLeading(sql: string): { text: string; lines: number } {
  const m = /^(?:\s+|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)*/.exec(sql)!;
  return { text: sql.slice(m[0].length).trim(), lines: (m[0].match(/\n/g) ?? []).length };
}

// ─── Exécution ───────────────────────────────────────────────────────────────

/** Crée une base prête à l'emploi : clés étrangères actives, fonctions MySQL, données de départ. */
export function createDatabase(SQL: SqlJs, setup: string): SqlDatabase {
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  addMysqlFunctions(db);
  if (setup.trim()) db.run(mysqlCompat(setup));
  return db;
}

/** Exécute un bloc d'instructions ; s'arrête à la première erreur. */
function execBlock(db: SqlDatabase, sql: string, section: string, firstLine: number, out: SqlStatementResult[]): boolean {
  // mysqlCompat ne retire jamais de saut de ligne : les numéros de ligne restent justes.
  const compiled = mysqlCompat(sql);
  const it = db.iterateStatements(compiled);
  const lineAt = (offset: number): number => firstLine + (compiled.slice(0, offset).match(/\n/g) ?? []).length;
  let offset = 0;
  for (;;) {
    let stmt: SqlStatement | undefined;
    let text = '';
    let line = lineAt(offset);
    try {
      const n = it.next();
      if (n.done) return true;
      stmt = n.value;
      const raw = stmt.getSQL();
      const lead = stripLeading(raw);
      text = lead.text;
      line = lineAt(offset) + lead.lines;
      offset += raw.length;
      const columns = stmt.getColumnNames();
      if (columns.length > 0) {
        const rows: SqlValue[][] = [];
        let truncated = false;
        while (stmt.step()) {
          if (rows.length < MAX_ROWS) rows.push(stmt.get());
          else truncated = true;
        }
        out.push({ section, sql: text, line, table: { columns, rows, ...(truncated ? { truncated } : {}) } });
      } else {
        stmt.step();
        const r: SqlStatementResult = { section, sql: text, line };
        if (/^(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(text)) r.changes = db.getRowsModified();
        out.push(r);
      }
    } catch (e) {
      if (!stmt) {
        // Erreur à la préparation (syntaxe, table inconnue…) : l'instruction
        // fautive est au début du SQL restant.
        const remaining = it.getRemainingSQL();
        const lead = stripLeading(remaining);
        line = lineAt(compiled.length - remaining.length) + lead.lines;
        text = lead.text.split(/;[ \t]*(?:\n|$)/)[0]!;
      }
      out.push({ section, sql: text.slice(0, 400), line, error: translateError(e instanceof Error ? e.message : String(e)) });
      return false;
    } finally {
      stmt?.free();
    }
  }
}

/** Exécute le code (découpé en sections) sur une base déjà préparée. */
export function execCode(db: SqlDatabase, code: string): SqlStatementResult[] {
  const out: SqlStatementResult[] = [];
  for (const s of splitSections(code)) execBlock(db, s.sql, s.label, s.line, out);
  return out;
}

/** Une transaction est-elle restée ouverte (BEGIN sans COMMIT ni ROLLBACK) ? */
function inTransaction(db: SqlDatabase): boolean {
  try {
    db.run('BEGIN; ROLLBACK;');
    return false;
  } catch {
    return true;
  }
}

const OPEN_TRANSACTION = 'une transaction est restée ouverte à la fin du script : COMMIT ou ROLLBACK manquant (ses modifications ne seraient jamais enregistrées).';

/** « Exécuter » : base de l'exercice + code de l'élève, résultat de chaque instruction. */
export function runScript(SQL: SqlJs, setup: string, code: string): SqlStatementResult[] {
  const db = createDatabase(SQL, setup);
  try {
    const out = execCode(db, code);
    if (inTransaction(db)) out.push({ section: '', sql: '-- fin du script', line: code.split('\n').length, error: OPEN_TRANSACTION });
    return out;
  } finally {
    db.close();
  }
}

// ─── Vérification ────────────────────────────────────────────────────────────

interface TestSpec {
  name: string;
  /** Comparer le résultat d'une section… */
  result?: { section: string; ordered: boolean; names: boolean };
  /** …ou exécuter une requête de vérification. */
  query?: string;
  ordered: boolean;
}

export function parseTests(tests: string): TestSpec[] {
  const specs: TestSpec[] = [];
  let current: TestSpec | null = null;
  for (const line of tests.split('\n')) {
    const t = /^\s*--\s*@test\s+(.+)$/.exec(line);
    if (t) {
      current = { name: t[1]!.trim(), query: '', ordered: false };
      specs.push(current);
      continue;
    }
    if (!current) continue;
    const r = /^\s*--\s*@result\s+(Q\d+)\b(.*)$/i.exec(line);
    if (r) {
      const opts = r[2]!.toLowerCase();
      current.result = { section: r[1]!.toUpperCase(), ordered: /\bordered\b/.test(opts), names: /\bnames\b/.test(opts) };
      continue;
    }
    if (/^\s*--\s*@ordered\b/.test(line)) {
      current.ordered = true;
      continue;
    }
    current.query += line + '\n';
  }
  for (const s of specs) if (!s.result && !s.query?.replace(/--[^\n]*/g, '').trim()) throw new Error(`tests.sql : le test « ${s.name} » n'a ni @result ni requête`);
  return specs;
}

/** Valeur normalisée pour comparer : 2 = 2.0, flottants arrondis à 6 décimales. */
function norm(v: SqlValue): string {
  if (v === null) return 'NULL';
  if (typeof v === 'number') return 'n:' + (Math.round(v * 1e6) / 1e6).toString();
  if (v instanceof Uint8Array) return 'b:' + Array.from(v).join(',');
  return 's:' + v;
}

export function formatValue(v: SqlValue): string {
  if (v === null) return 'NULL';
  if (v instanceof Uint8Array) return `[${v.length} octets]`;
  return String(v);
}

const rowKey = (row: SqlValue[]): string => JSON.stringify(row.map(norm));
const showRow = (row: SqlValue[]): string => `(${row.map(formatValue).join(', ')})`;
const plural = (n: number, word: string): string => `${n} ${word}${n > 1 ? 's' : ''}`;

/** Compare deux tables ; renvoie null si elles sont identiques, sinon l'explication. */
export function compareTables(got: SqlTable, expected: SqlTable, ordered: boolean, names: boolean): string | null {
  if (got.columns.length !== expected.columns.length) {
    return `${plural(expected.columns.length, 'colonne')} attendue${expected.columns.length > 1 ? 's' : ''}, votre requête en renvoie ${got.columns.length} (${got.columns.join(', ')}).`;
  }
  if (names) {
    const diff = expected.columns.findIndex((c, i) => c.toLowerCase() !== got.columns[i]!.toLowerCase());
    if (diff >= 0) return `colonnes attendues : ${expected.columns.join(', ')} ; reçues : ${got.columns.join(', ')} (pensez aux alias AS).`;
  }
  if (got.rows.length !== expected.rows.length) {
    return `${plural(expected.rows.length, 'ligne')} attendue${expected.rows.length > 1 ? 's' : ''}, votre requête en renvoie ${got.rows.length}.`;
  }
  const counts = new Map<string, number>();
  for (const r of expected.rows) counts.set(rowKey(r), (counts.get(rowKey(r)) ?? 0) + 1);
  for (const r of got.rows) {
    const k = rowKey(r);
    const c = counts.get(k) ?? 0;
    if (c === 0) return `le bon nombre de lignes, mais la ligne ${showRow(r)} n'est pas attendue (vérifiez les filtres, les calculs et l'ordre des colonnes).`;
    counts.set(k, c - 1);
  }
  if (ordered && got.rows.some((r, i) => rowKey(r) !== rowKey(expected.rows[i]!))) {
    return 'les bonnes lignes, mais pas dans le bon ordre (ORDER BY ?).';
  }
  return null;
}

/** Résultat d'une section : la dernière table produite, ou l'erreur rencontrée. */
function sectionOutcome(results: SqlStatementResult[], section: string): { table?: SqlTable; error?: string; found: boolean } {
  const own = results.filter((r) => r.section === section);
  const err = own.find((r) => r.error);
  if (err) return { error: err.error, found: true };
  const tables = own.filter((r) => r.table);
  return tables.length ? { table: tables[tables.length - 1]!.table, found: true } : { found: own.length > 0 };
}

/** Exécute une requête de vérification dans un SAVEPOINT (annulé ensuite). */
function runCheck(db: SqlDatabase, query: string): { table?: SqlTable; error?: string } {
  const out: SqlStatementResult[] = [];
  db.run('SAVEPOINT lc_check;');
  try {
    execBlock(db, query, '', 1, out);
  } finally {
    db.run('ROLLBACK TO lc_check; RELEASE lc_check;');
  }
  const err = out.find((r) => r.error);
  if (err) return { error: err.error };
  const tables = out.filter((r) => r.table);
  return tables.length ? { table: tables[tables.length - 1]!.table } : {};
}

export interface CheckOutcome {
  statements: SqlStatementResult[];
  tests: SqlTestResult[];
}

/** « Vérifier » : code de l'élève et solution sur deux bases identiques, puis tests.sql. */
export function checkScript(SQL: SqlJs, setup: string, code: string, solution: string, tests: string): CheckOutcome {
  const specs = parseTests(tests);
  const mine = createDatabase(SQL, setup);
  const ref = createDatabase(SQL, setup);
  try {
    const statements = execCode(mine, code);
    const expected = execCode(ref, solution);
    const broken = expected.find((r) => r.error);
    if (broken) throw new Error(`La solution de l'exercice provoque une erreur (${broken.section || 'début'}) : ${broken.error}`);

    const results = specs.map((spec): SqlTestResult => {
      const fail = (message: string): SqlTestResult => ({ name: spec.name, passed: false, message });
      if (spec.result) {
        const { section, ordered, names } = spec.result;
        const want = sectionOutcome(expected, section);
        if (!want.table) throw new Error(`La solution ne produit aucun résultat pour ${section} (test « ${spec.name} »)`);
        const got = sectionOutcome(statements, section);
        if (got.error) return fail(`erreur SQL : ${got.error}`);
        if (!got.found) return fail(`aucune requête : écrivez votre requête sous le repère « -- ${section} ».`);
        if (!got.table) return fail('votre code ne contient pas de requête SELECT qui renvoie un résultat.');
        const diff = compareTables(got.table, want.table, ordered, names);
        return diff ? fail(diff) : { name: spec.name, passed: true };
      }
      const want = runCheck(ref, spec.query!);
      const got = runCheck(mine, spec.query!);
      if (want.error && got.error) return { name: spec.name, passed: true };
      if (want.error) return fail('cette opération devrait être refusée par la base (contrainte manquante ?), mais elle a été acceptée.');
      if (got.error) return fail(`la vérification provoque une erreur : ${got.error}`);
      if (!want.table) return { name: spec.name, passed: true };
      if (!got.table) return fail('la vérification ne renvoie aucun résultat.');
      const diff = compareTables(got.table, want.table, spec.ordered, false);
      return diff ? fail(`le contenu de la base n'est pas celui attendu : ${diff}`) : { name: spec.name, passed: true };
    });
    // Transaction oubliée : signalée seulement si la solution, elle, n'en laisse pas.
    if (inTransaction(mine) && !inTransaction(ref)) results.push({ name: 'Les transactions sont terminées', passed: false, message: OPEN_TRANSACTION });
    return { statements, tests: results };
  } finally {
    mine.close();
    ref.close();
  }
}
