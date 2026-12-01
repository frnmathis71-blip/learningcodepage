/**
 * Équivalent « Node » des runners TypeScript/JavaScript, pour les tests.
 *
 * Il réutilise exactement les mêmes briques que le navigateur :
 *   - compileProgram() et findForbidden()   (src/runners/typescript/compile.ts)
 *   - lcExecute()                            (public/sandbox/runtime.js)
 *   - evaluate()                             (src/runners/core/validate.ts)
 * Le code est exécuté dans un thread séparé (worker_threads), tué au bout du
 * délai maximal : une boucle infinie ne bloque pas les tests.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { Window } from 'happy-dom';
import ts from 'typescript';
import type { ExecutionMode, LogEntry, PageSpec, RunResult, SourceFile, ValidationReport, ValidationRule } from '../src/runners/core/types';
import { evaluate, needsRun } from '../src/runners/core/validate';
import { checkScript, type SqlJs } from '../src/runners/sql/engine';
import { compileProgram, findForbidden, type ScriptLanguage } from '../src/runners/typescript/compile';

type Program = string | { modules: Record<string, string>; entries: string[] };

const require = createRequire(import.meta.url);
const tsDir = path.dirname(require.resolve('typescript'));

const libFiles = new Map<string, string>();
for (const f of fs.readdirSync(tsDir)) {
  if (/^lib\.(es|decorators).*\.d\.ts$/.test(f)) libFiles.set(f, fs.readFileSync(path.join(tsDir, f), 'utf8'));
}

const runtimeSource = fs.readFileSync(path.join(__dirname, '../public/sandbox/runtime.js'), 'utf8');
// Script du thread : runtime.js (qui définit lcExecute) + branchement sur parentPort.
const threadSource = `${runtimeSource}
const { parentPort, workerData } = require('node:worker_threads');
lcExecute(workerData.code, (m) => parentPort.postMessage(m), { timeoutMs: workerData.timeoutMs })
  .then((r) => parentPort.postMessage(Object.assign({ type: 'done' }, r)));`;

/** lcExecute et lcMemoryStorage, chargés depuis runtime.js pour le mode DOM (thread principal). */
const runtime = new Function(`${runtimeSource}\nreturn { lcExecute, lcMemoryStorage };`)() as {
  lcExecute: (p: Program, emit: (m: LogEntry) => void, o: { globals?: Record<string, unknown>; timeoutMs?: number }) => Promise<Partial<RunResult>>;
  lcMemoryStorage: () => unknown;
};

/**
 * Mode DOM : exécution dans une page simulée par happy-dom (thread principal).
 * Les boucles infinies sont arrêtées par la garde insérée à la compilation.
 */
export async function executeDom(program: Program, page: PageSpec, timeoutMs = 3000): Promise<RunResult> {
  const window = new Window();
  window.document.body.innerHTML = page.html;
  const logs: LogEntry[] = [];
  const started = Date.now();
  const realConsole = globalThis.console;
  try {
    const r = await runtime.lcExecute(program, (m) => logs.push(m), {
      timeoutMs,
      globals: { document: window.document, window, localStorage: runtime.lcMemoryStorage(), Event: window.Event },
    });
    return { tests: [], timedOut: false, ...r, logs, durationMs: Date.now() - started };
  } finally {
    globalThis.console = realConsole; // lcExecute remplace la console globale
    await window.happyDOM.close();
  }
}

/** Exécute du JavaScript dans un thread isolé, avec délai maximal. */
export function execute(code: Program, timeoutMs = 3000): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = Date.now();
    const logs: LogEntry[] = [];
    const worker = new Worker(threadSource, { eval: true, workerData: { code, timeoutMs } });
    const finish = (r: Partial<RunResult>): void => {
      clearTimeout(timer);
      void worker.terminate();
      resolve({ tests: [], timedOut: false, ...r, logs, durationMs: Date.now() - started });
    };
    const timer = setTimeout(() => finish({ timedOut: true }), timeoutMs);
    worker.on('message', (m: { type: string } & Record<string, unknown>) => {
      if (m.type === 'log') logs.push({ level: m.level as LogEntry['level'], text: String(m.text) });
      else if (m.type === 'done') finish(m as Partial<RunResult>);
    });
    worker.on('error', (e: Error) => finish({ runtimeError: e.message }));
  });
}

export interface NodeExerciseSpec {
  tests: string;
  validation: ValidationRule[];
  timeoutMs: number;
  mode?: ExecutionMode;
  files?: SourceFile[];
  page?: PageSpec | null;
}

export async function runTests(code: string, spec: NodeExerciseSpec, language: ScriptLanguage = 'typescript'): Promise<ValidationReport> {
  const ext = language === 'typescript' ? 'ts' : 'js';
  const main = `main.${ext}`;
  const testsFile = `tests.${ext}`;
  const files = [{ name: main, content: code }, ...(spec.files ?? [])];
  if (spec.tests.trim()) files.push({ name: testsFile, content: spec.tests });
  const { program, ...compile } = compileProgram(ts, libFiles, files, language, {
    module: spec.mode === 'module',
    loopGuard: spec.mode === 'dom',
  });
  const forbidRule = spec.validation.find((r) => r.kind === 'forbid');
  const forbidden = forbidRule ? findForbidden(ts, program, main, forbidRule.patterns) : [];

  let run: RunResult | undefined;
  if (needsRun(spec.validation, compile)) {
    const js: Program =
      spec.mode === 'module'
        ? { modules: compile.output, entries: [main, ...(testsFile in compile.output ? [testsFile] : [])] }
        : [compile.output[main] ?? '', compile.output[testsFile] ?? ''].join('\n;\n');
    run = spec.mode === 'dom' && spec.page ? await executeDom(js, spec.page, spec.timeoutMs) : await execute(js, spec.timeoutMs);
  }
  return evaluate(spec.validation, main, compile, forbidden, run);
}

// ─── SQL ─────────────────────────────────────────────────────────────────────

let sqlEngine: Promise<SqlJs> | null = null;
/** sql.js dans Node : le même moteur SQLite (WebAssembly) que dans le navigateur. */
export function loadSqlJs(): Promise<SqlJs> {
  sqlEngine ??= (require('sql.js') as (config?: object) => Promise<SqlJs>)();
  return sqlEngine;
}

export interface NodeSqlSpec {
  tests: string;
  solution: string;
  validation: ValidationRule[];
  files?: SourceFile[];
}

/** Équivalent Node de sqlRunner.test() (même moteur, mêmes règles). */
export async function runSqlTests(code: string, spec: NodeSqlSpec): Promise<ValidationReport> {
  const SQL = await loadSqlJs();
  const started = Date.now();
  const setup = (spec.files ?? []).map((f) => f.content).join('\n');
  const { statements, tests } = checkScript(SQL, setup, code, spec.solution, spec.tests);
  const run: RunResult = { logs: [], sql: statements, tests, timedOut: false, durationMs: Date.now() - started };
  return evaluate(spec.validation, 'main.sql', { ok: true, diagnostics: [], output: {} }, [], run);
}
