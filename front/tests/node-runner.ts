/**
 * Équivalent « Node » du runner TypeScript, pour les tests automatiques.
 *
 * Il réutilise exactement les mêmes briques que le navigateur :
 *   - compileProgram() et findForbidden()   (src/runners/typescript/compile.ts)
 *   - lcExecute()                            (public/sandbox/runtime.js)
 *   - evaluate()                             (src/runners/core/validate.ts)
 * Seule différence : pas d'iframe ni de Worker (donc pas de délai maximal ici).
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import ts from 'typescript';
import type { ExerciseSpec, RunResult, ValidationReport } from '../src/runners/core/types';
import { evaluate, needsRun } from '../src/runners/core/validate';
import { compileProgram, findForbidden } from '../src/runners/typescript/compile';

const require = createRequire(import.meta.url);
const tsDir = path.dirname(require.resolve('typescript'));

const libFiles = new Map<string, string>();
for (const f of fs.readdirSync(tsDir)) {
  if (/^lib\.(es|decorators).*\.d\.ts$/.test(f)) libFiles.set(f, fs.readFileSync(path.join(tsDir, f), 'utf8'));
}

type Execute = (code: string, emit: (m: { level: string; text: string }) => void) => Promise<Omit<RunResult, 'logs' | 'timedOut' | 'durationMs'>>;

/** Charge lcExecute depuis le fichier du bac à sable (script classique, sans export). */
export const lcExecute: Execute = new Function(
  fs.readFileSync(path.join(__dirname, '../public/sandbox/runtime.js'), 'utf8') + '\nreturn lcExecute;',
)();

export async function runTests(code: string, spec: ExerciseSpec): Promise<ValidationReport> {
  const files = [{ name: 'main.ts', content: code }];
  if (spec.tests.trim()) files.push({ name: 'tests.ts', content: spec.tests });
  const { program, ...compile } = compileProgram(ts, libFiles, files);
  const forbidRule = spec.validation.find((r) => r.kind === 'forbid');
  const forbidden = forbidRule ? findForbidden(ts, program, 'main.ts', forbidRule.patterns) : [];

  let run: RunResult | undefined;
  if (needsRun(spec.validation, compile)) {
    const logs: RunResult['logs'] = [];
    const js = [compile.output['main.ts'] ?? '', compile.output['tests.ts'] ?? ''].join('\n;\n');
    const started = Date.now();
    const r = await lcExecute(js, (m) => logs.push(m as RunResult['logs'][number]));
    // lcExecute remplace globalThis.console : on remet celle de Node.
    run = { ...r, logs, timedOut: false, durationMs: Date.now() - started };
  }
  return evaluate(spec.validation, 'main.ts', compile, forbidden, run);
}
