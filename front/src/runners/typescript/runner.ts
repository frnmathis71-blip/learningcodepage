/**
 * Runners TypeScript et JavaScript : implémentations de LanguageRunner.
 *
 * Les deux langages partagent tout :
 *  compile() → Worker compilateur (compiler.worker.ts). En JavaScript, seule
 *              la syntaxe est vérifiée ; en TypeScript, aussi les types.
 *  run()     → exécute le JavaScript produit dans l'iframe isolée
 *  test()    → compile + exécute + applique les règles de l'exercice
 * Seuls changent l'identifiant et l'extension des fichiers (.ts / .js).
 */
import type { CompileResult, ExerciseSpec, LanguageRunner, RunOptions, RunResult, SourceFile, ValidationReport } from '../core/types';
import { evaluate, needsRun } from '../core/validate';
import { executeInSandbox } from '../sandbox/host';
import type { ScriptLanguage } from './compile';
import type { CompileRequest } from './compiler.worker';

interface CompileResponse {
  id: number;
  result: CompileResult;
  forbidden: string[];
}

/** Un seul Worker compilateur, partagé par les deux runners. */
let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, (r: CompileResponse) => void>();

function getWorker(): Worker {
  if (!worker) {
    // Syntaxe reconnue par Vite : le worker est compilé et découpé à part.
    worker = new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<CompileResponse>) => {
      waiting.get(e.data.id)?.(e.data);
      waiting.delete(e.data.id);
    };
  }
  return worker;
}

class ScriptRunner implements LanguageRunner {
  readonly mainFile: string;
  private readonly testsFile: string;

  constructor(readonly id: ScriptLanguage) {
    const ext = id === 'typescript' ? 'ts' : 'js';
    this.mainFile = `main.${ext}`;
    this.testsFile = `tests.${ext}`;
  }

  async load(): Promise<void> {
    getWorker();
  }

  private request(files: SourceFile[], forbid?: CompileRequest['forbid']): Promise<CompileResponse> {
    const id = nextId++;
    return new Promise((resolve) => {
      waiting.set(id, resolve);
      getWorker().postMessage({ id, language: this.id, files, forbid } satisfies CompileRequest);
    });
  }

  async compile(files: SourceFile[]): Promise<CompileResult> {
    return (await this.request(files)).result;
  }

  /** Concatène le JS du code élève puis celui des tests (même portée). */
  run(compiled: CompileResult, options: RunOptions): Promise<RunResult> {
    const code = [compiled.output[this.mainFile] ?? '', compiled.output[this.testsFile] ?? ''].join('\n;\n');
    return executeInSandbox(code, options.timeoutMs);
  }

  async test(code: string, spec: ExerciseSpec): Promise<ValidationReport> {
    const files: SourceFile[] = [{ name: this.mainFile, content: code }];
    if (spec.tests.trim()) files.push({ name: this.testsFile, content: spec.tests });
    const forbidRule = spec.validation.find((r) => r.kind === 'forbid');
    const { result, forbidden } = await this.request(
      files,
      forbidRule ? { file: this.mainFile, patterns: forbidRule.patterns } : undefined,
    );
    const run = needsRun(spec.validation, result) ? await this.run(result, { timeoutMs: spec.timeoutMs }) : undefined;
    return evaluate(spec.validation, this.mainFile, result, forbidden, run);
  }
}

export const typescriptRunner: LanguageRunner = new ScriptRunner('typescript');
export const javascriptRunner: LanguageRunner = new ScriptRunner('javascript');
