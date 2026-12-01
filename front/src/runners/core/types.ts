/**
 * Contrat commun à tous les « runners » (un par langage).
 *
 * L'interface ne parle que de fichiers sources, de diagnostics et de résultats :
 * elle ne sait rien de TypeScript. Plus tard, PythonRunner (Pyodide), PhpRunner
 * (php-wasm) et SqlRunner (sql.js) implémenteront exactement la même interface,
 * et les pages d'exercice fonctionneront sans modification.
 */

import type { SqlStatementResult } from '../sql/engine';

/** Un fichier virtuel (rien n'est écrit sur disque). */
export interface SourceFile {
  /** Nom logique, ex. "main.ts" (code élève) ou "tests.ts" (tests de l'exercice). */
  name: string;
  content: string;
}

export type Severity = 'error' | 'warning';

/** Une erreur ou un avertissement du compilateur, prêt à afficher. */
export interface Diagnostic {
  file: string;
  /** Ligne et colonne en base 1 (comme dans l'éditeur). */
  line: number;
  column: number;
  /** Code numérique du langage (ex. 2322 pour TS2322). 0 si inconnu. */
  code: number;
  message: string;
  severity: Severity;
}

export interface CompileResult {
  ok: boolean;
  diagnostics: Diagnostic[];
  /** Code exécutable produit, par fichier (ex. JavaScript pour TypeScript). */
  output: Record<string, string>;
}

export type LogLevel = 'log' | 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  text: string;
}

export interface TestResult {
  name: string;
  passed: boolean;
  /** Message d'échec lisible (ex. « Attendu 3, reçu 2 »). */
  message?: string;
}

export interface RunResult {
  logs: LogEntry[];
  /** SQL : résultat de chaque instruction (tableaux de lignes, lignes modifiées, erreurs). */
  sql?: SqlStatementResult[];
  tests: TestResult[];
  /** Erreur levée par le programme et non rattrapée. */
  runtimeError?: string;
  /** Vrai si l'exécution a dépassé le délai maximal (boucle infinie…). */
  timedOut: boolean;
  durationMs: number;
}

/**
 * Mode d'exécution d'un exercice :
 *  - script : un seul fichier, exécuté dans un Worker isolé (par défaut) ;
 *  - module : plusieurs fichiers reliés par import/export ;
 *  - dom    : le code manipule une vraie page HTML, affichée dans l'aperçu.
 */
export type ExecutionMode = 'script' | 'module' | 'dom';

/** Page HTML/CSS de départ d'un exercice DOM. */
export interface PageSpec {
  html: string;
  css: string;
}

export interface RunOptions {
  timeoutMs: number;
  mode?: ExecutionMode;
  /** Mode DOM : la page et l'élément où afficher l'aperçu (iframe visible). */
  page?: PageSpec & { container: HTMLElement };
}

/** Une règle de validation d'exercice (décrite dans exercise.fr.yaml). */
export type ValidationRule =
  /** Le code doit compiler sans erreur. */
  | { kind: 'compile-ok' }
  /** Ces codes d'erreur précis doivent apparaître dans le code de l'élève. */
  | { kind: 'compile-error'; codes: number[] }
  /** Les tests de tests.ts doivent tous passer à l'exécution. */
  | { kind: 'runtime' }
  /** Certains éléments de syntaxe sont interdits (ex. "any", "boucles"). */
  | { kind: 'forbid'; patterns: string[] };

export interface RuleOutcome {
  rule: ValidationRule['kind'];
  passed: boolean;
  /** Explication en français affichée à l'élève. */
  message: string;
}

export interface ValidationReport {
  passed: boolean;
  outcomes: RuleOutcome[];
  compile: CompileResult;
  run?: RunResult;
}

export interface ExerciseSpec {
  /** Code des tests (fichier tests.ts de l'exercice). Vide si pas de tests. */
  tests: string;
  /** SQL : la solution sert de référence (ses résultats sont comparés à ceux de l'élève). */
  solution?: string;
  validation: ValidationRule[];
  timeoutMs: number;
  mode?: ExecutionMode;
  /** Modules fournis par l'exercice (lecture seule), ex. format.js. */
  files?: SourceFile[];
  /** Mode DOM : page de départ + conteneur de l'aperçu. */
  page?: PageSpec & { container: HTMLElement };
}

export interface LanguageRunner {
  readonly id: string;
  /** Nom du fichier qui contient le code de l'élève (ex. "main.ts"). */
  readonly mainFile: string;
  /** Charge le moteur (lourd) à la demande. Appelable plusieurs fois. */
  load(): Promise<void>;
  compile(files: SourceFile[], mode?: ExecutionMode): Promise<CompileResult>;
  run(compiled: CompileResult, options: RunOptions): Promise<RunResult>;
  /** Compile + exécute + applique toutes les règles de l'exercice. */
  test(code: string, spec: ExerciseSpec): Promise<ValidationReport>;
}
