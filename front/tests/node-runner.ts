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
import ts from 'typescript';
import type { ExerciseSpec, LogEntry, RunResult, ValidationReport } from '../src/runners/core/types';
import { evaluate, needsRun } from '../src/runners/core/validate';
import { compileProgram, findForbidden, type ScriptLanguage } from '../src/runners/typescript/compile';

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
lcExecute(workerData.code, (m) => parentPort.postMessage(m))
  .then((r) => parentPort.postMessage(Object.assign({ type: 'done' }, r)));`;

/** Exécute du JavaScript dans un thread isolé, avec délai maximal. */
export function execute(code: string, timeoutMs = 3000): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = Date.now();
    const logs: LogEntry[] = [];
    const worker = new Worker(threadSource, { eval: true, workerData: { code } });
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

export async function runTests(code: string, spec: ExerciseSpec, language: ScriptLanguage = 'typescript'): Promise<ValidationReport> {
  const ext = language === 'typescript' ? 'ts' : 'js';
  const main = `main.${ext}`;
  const testsFile = `tests.${ext}`;
  const files = [{ name: main, content: code }];
  if (spec.tests.trim()) files.push({ name: testsFile, content: spec.tests });
  const { program, ...compile } = compileProgram(ts, libFiles, files, language);
  const forbidRule = spec.validation.find((r) => r.kind === 'forbid');
  const forbidden = forbidRule ? findForbidden(ts, program, main, forbidRule.patterns) : [];

  let run: RunResult | undefined;
  if (needsRun(spec.validation, compile)) {
    const js = [compile.output[main] ?? '', compile.output[testsFile] ?? ''].join('\n;\n');
    run = await execute(js, spec.timeoutMs);
  }
  return evaluate(spec.validation, main, compile, forbidden, run);
}
