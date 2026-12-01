/**
 * Runner SQL : implémentation de LanguageRunner avec SQLite (sql.js).
 *
 *  compile() → rien à compiler : le code est transmis tel quel (les erreurs
 *              SQL apparaissent à l'exécution, instruction par instruction) ;
 *  run()     → base de l'exercice (fichiers .sql fournis) + code de l'élève ;
 *  test()    → code de l'élève et solution sur deux bases identiques, puis
 *              comparaison des résultats décrite dans tests.sql (engine.ts).
 */
import type { CompileResult, ExecutionMode, ExerciseSpec, LanguageRunner, RunOptions, RunResult, SourceFile, ValidationReport } from '../core/types';
import { evaluate } from '../core/validate';
import type { SqlRequest, SqlResponse } from './sql.worker';

const MAIN = 'main.sql';
const SETUP = '__setup.sql';

type Request = Omit<Extract<SqlRequest, { kind: 'run' }>, 'id'> | Omit<Extract<SqlRequest, { kind: 'check' }>, 'id'>;

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, (r: SqlResponse) => void>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./sql.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<SqlResponse>) => {
      waiting.get(e.data.id)?.(e.data);
      waiting.delete(e.data.id);
    };
  }
  return worker;
}

/** Envoie une demande au worker ; au-delà du délai, le worker est arrêté (et recréé ensuite). */
function call(req: Request, timeoutMs: number): Promise<{ res?: SqlResponse; timedOut: boolean; durationMs: number }> {
  const id = nextId++;
  const started = performance.now();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      waiting.delete(id);
      worker?.terminate();
      worker = null;
      resolve({ timedOut: true, durationMs: Math.round(performance.now() - started) });
    }, timeoutMs);
    waiting.set(id, (res) => {
      clearTimeout(timer);
      resolve({ res, timedOut: false, durationMs: Math.round(performance.now() - started) });
    });
    getWorker().postMessage({ ...req, id } as SqlRequest);
  });
}

/** Les fichiers .sql fournis par l'exercice forment la base de départ. */
const setupOf = (files: SourceFile[] | undefined): string => (files ?? []).map((f) => f.content).join('\n');

function toRunResult(r: Awaited<ReturnType<typeof call>>): RunResult {
  return {
    logs: [],
    sql: r.res?.statements ?? [],
    tests: (r.res?.tests ?? []).map((t) => ({ name: t.name, passed: t.passed, ...(t.message ? { message: t.message } : {}) })),
    ...(r.res?.error ? { runtimeError: r.res.error } : {}),
    timedOut: r.timedOut,
    durationMs: r.durationMs,
  };
}

class SqlRunner implements LanguageRunner {
  readonly id = 'sql';
  readonly mainFile = MAIN;

  async load(): Promise<void> {
    getWorker();
  }

  async compile(files: SourceFile[], _mode?: ExecutionMode): Promise<CompileResult> {
    const main = files.find((f) => f.name === MAIN)?.content ?? '';
    return { ok: true, diagnostics: [], output: { [MAIN]: main, [SETUP]: setupOf(files.filter((f) => f.name !== MAIN)) } };
  }

  async run(compiled: CompileResult, options: RunOptions): Promise<RunResult> {
    const r = await call({ kind: 'run', setup: compiled.output[SETUP] ?? '', code: compiled.output[MAIN] ?? '' }, options.timeoutMs);
    return toRunResult(r);
  }

  async test(code: string, spec: ExerciseSpec): Promise<ValidationReport> {
    const compile = await this.compile([{ name: MAIN, content: code }, ...(spec.files ?? [])]);
    const r = await call(
      { kind: 'check', setup: compile.output[SETUP] ?? '', code, solution: spec.solution ?? '', tests: spec.tests },
      spec.timeoutMs,
    );
    return evaluate(spec.validation, MAIN, compile, [], toRunResult(r));
  }
}

export const sqlRunner: LanguageRunner = new SqlRunner();
