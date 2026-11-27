/**
 * Cœur de la compilation TypeScript, en mémoire.
 *
 * Cette fonction est « pure » : elle reçoit le module `typescript` et le
 * contenu des fichiers de bibliothèque (lib.es2022.d.ts…) en paramètres.
 * Ainsi le MÊME code sert :
 *   - dans le navigateur (compiler.worker.ts, libs chargées par Vite) ;
 *   - dans Node (tests Vitest, libs lues sur disque) pour vérifier tout le contenu.
 */
import type * as TS from 'typescript';
import type { CompileResult, Diagnostic, SourceFile } from '../core/types';
import { AMBIENT_DTS, AMBIENT_FILE_NAME } from './ambient';

export type TypeScriptModule = typeof TS;

/**
 * Le même compilateur sert à deux langages :
 *  - 'typescript' : vérification complète des types (mode strict) ;
 *  - 'javascript' : fichiers .js analysés SANS vérification de types
 *    (checkJs: false) — seules les erreurs de syntaxe sont signalées, comme
 *    le ferait un navigateur avant d'exécuter le code.
 */
export type ScriptLanguage = 'typescript' | 'javascript';

/** Options de compilation propres à un exercice. */
export interface CompileMode {
  /** Fichiers = modules (import/export), émis en CommonJS pour notre petit chargeur. */
  module?: boolean;
  /** Insère __lcLoopGuard() au début de chaque boucle (code exécuté hors Worker : DOM). */
  loopGuard?: boolean;
}

/** Nom de la fonction de garde injectée dans les boucles (fournie par runtime.js). */
export const LOOP_GUARD = '__lcLoopGuard';

/** Options du compilateur imposées aux élèves : mode strict, JS moderne, pas de DOM. */
export function compilerOptions(ts: TypeScriptModule, language: ScriptLanguage = 'typescript', mode: CompileMode = {}): TS.CompilerOptions {
  return {
    ...(mode.module ? { module: ts.ModuleKind.CommonJS, esModuleInterop: true } : {}),
    allowJs: language === 'javascript',
    checkJs: false,
    // Dossier de sortie virtuel : évite d'écraser main.js quand la source est déjà du JS.
    outDir: '/out',
    strict: true,
    target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2022.d.ts'],
    // Les fichiers sans import/export sont des « scripts » : main.ts et tests.ts
    // partagent la même portée globale, donc les tests voient les fonctions de
    // l'élève sans qu'il ait besoin d'écrire `export` dès la leçon 1.
    moduleDetection: ts.ModuleDetectionKind.Legacy,
    noEmitOnError: false,
    noUnusedLocals: false,
    noImplicitReturns: true,
    noFallthroughCasesInSwitch: true,
    exactOptionalPropertyTypes: false,
    skipLibCheck: true,
    types: [],
  };
}

/**
 * @param libFiles  nom de fichier (ex. "lib.es2022.d.ts") → contenu
 * @param files     fichiers de l'élève et de l'exercice
 */
export function compileProgram(
  ts: TypeScriptModule,
  libFiles: ReadonlyMap<string, string>,
  files: SourceFile[],
  language: ScriptLanguage = 'typescript',
  mode: CompileMode = {},
): CompileResult & { program: TS.Program } {
  const options = compilerOptions(ts, language, mode);

  // 1. Système de fichiers virtuel : tout est en mémoire.
  const sources = new Map<string, string>();
  for (const [name, text] of libFiles) sources.set('/' + name, text);
  sources.set(AMBIENT_FILE_NAME, AMBIENT_DTS);
  for (const f of files) sources.set('/' + f.name, f.content);

  const sourceFileCache = new Map<string, TS.SourceFile>();
  const output: Record<string, string> = {};

  // 2. Le « CompilerHost » est l'objet par lequel le compilateur lit et écrit
  //    des fichiers. On le branche sur notre Map au lieu du disque.
  const host: TS.CompilerHost = {
    getSourceFile(fileName, languageVersion) {
      const cached = sourceFileCache.get(fileName);
      if (cached) return cached;
      const text = sources.get(fileName);
      if (text === undefined) return undefined;
      const sf = ts.createSourceFile(fileName, text, languageVersion, true);
      sourceFileCache.set(fileName, sf);
      return sf;
    },
    getDefaultLibFileName: () => '/lib.es2022.d.ts',
    getDefaultLibLocation: () => '/',
    writeFile(fileName, text) {
      // "/out/main.js" → rangé sous le nom du fichier source ("main.ts" ou "main.js").
      const stem = fileName.replace(/^\/out\//, '').replace(/\.js$/, '');
      const source = files.find((f) => f.name.replace(/\.(ts|js)$/, '') === stem);
      if (source) output[source.name] = text;
    },
    getCurrentDirectory: () => '/',
    getDirectories: () => [],
    fileExists: (fileName) => sources.has(fileName),
    readFile: (fileName) => sources.get(fileName),
    getCanonicalFileName: (fileName) => fileName,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
  };

  // 3. Programme = ensemble des fichiers à analyser ensemble.
  const rootNames = [AMBIENT_FILE_NAME, ...files.map((f) => '/' + f.name)];
  const program = ts.createProgram({ rootNames, options, host });

  // 4. Diagnostics (erreurs de syntaxe + erreurs de types), puis émission du JS.
  const raw = ts.getPreEmitDiagnostics(program);
  program.emit(undefined, undefined, undefined, false, mode.loopGuard ? { before: [loopGuardTransformer(ts)] } : undefined);

  const diagnostics = raw
    .filter((d) => d.file === undefined || !d.file.fileName.startsWith('/lib.'))
    .map((d) => toDiagnostic(ts, d));

  return {
    ok: diagnostics.every((d) => d.severity !== 'error'),
    diagnostics,
    output,
    program,
  };
}

function toDiagnostic(ts: TypeScriptModule, d: TS.Diagnostic): Diagnostic {
  let line = 1;
  let column = 1;
  let file = '';
  if (d.file && d.start !== undefined) {
    const pos = d.file.getLineAndCharacterOfPosition(d.start);
    line = pos.line + 1;
    column = pos.character + 1;
    file = d.file.fileName.replace(/^\//, '');
  }
  return {
    file,
    line,
    column,
    code: d.code,
    message: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
    severity: d.category === ts.DiagnosticCategory.Error ? 'error' : 'warning',
  };
}

/**
 * Règle « forbid » : recherche d'éléments de syntaxe interdits en parcourant
 * l'arbre syntaxique (AST) — bien plus fiable qu'une recherche de texte, qui
 * se tromperait sur un mot « any » dans un commentaire ou une chaîne.
 */
export function findForbidden(
  ts: TypeScriptModule,
  program: TS.Program,
  fileName: string,
  patterns: string[],
): string[] {
  const sf = program.getSourceFile('/' + fileName);
  if (!sf) return [];
  const found = new Set<string>();
  const visit = (node: TS.Node): void => {
    if (patterns.includes('any') && node.kind === ts.SyntaxKind.AnyKeyword) found.add('any');
    if (patterns.includes('as') && ts.isAsExpression(node)) found.add('as');
    if (patterns.includes('!') && ts.isNonNullExpression(node)) found.add('!');
    if (
      patterns.includes('boucles') &&
      (ts.isForStatement(node) || ts.isForOfStatement(node) || ts.isForInStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node))
    )
      found.add('boucles');
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (patterns.includes('ts-ignore') && /@ts-(ignore|nocheck)/.test(sf.text)) found.add('ts-ignore');
  return [...found];
}

/**
 * Transformateur TypeScript : ajoute `__lcLoopGuard();` au début du corps de
 * chaque boucle (for, for…of, for…in, while, do…while).
 *
 * Pourquoi ? Le code des exercices DOM s'exécute dans la page de l'iframe et
 * non dans un Worker : on ne peut pas le « tuer » avec terminate(). La garde
 * vérifie à chaque tour que le délai maximal n'est pas dépassé, et lève une
 * erreur sinon : une boucle infinie s'arrête proprement.
 */
export function loopGuardTransformer(ts: TypeScriptModule): TS.TransformerFactory<TS.SourceFile> {
  return (context) => {
    const f = context.factory;
    const guard = (): TS.Statement => f.createExpressionStatement(f.createCallExpression(f.createIdentifier(LOOP_GUARD), undefined, []));
    const guardBody = (body: TS.Statement): TS.Statement =>
      ts.isBlock(body) ? f.updateBlock(body, [guard(), ...body.statements]) : f.createBlock([guard(), body], true);
    const visit = (node: TS.Node): TS.Node => {
      const n = ts.visitEachChild(node, visit, context);
      if (ts.isForStatement(n)) return f.updateForStatement(n, n.initializer, n.condition, n.incrementor, guardBody(n.statement));
      if (ts.isForOfStatement(n)) return f.updateForOfStatement(n, n.awaitModifier, n.initializer, n.expression, guardBody(n.statement));
      if (ts.isForInStatement(n)) return f.updateForInStatement(n, n.initializer, n.expression, guardBody(n.statement));
      if (ts.isWhileStatement(n)) return f.updateWhileStatement(n, n.expression, guardBody(n.statement));
      if (ts.isDoStatement(n)) return f.updateDoStatement(n, guardBody(n.statement), n.expression);
      return n;
    };
    return (sf) => ts.visitNode(sf, visit) as TS.SourceFile;
  };
}

