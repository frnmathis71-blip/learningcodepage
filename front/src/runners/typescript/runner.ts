/**
 * Runner TypeScript : implémentation de LanguageRunner pour TypeScript.
 *
 *  compile() → envoie les fichiers au Worker compilateur (compiler.worker.ts)
 *  run()     → exécute le JavaScript produit dans l'iframe isolée
 *  test()    → compile + exécute + applique les règles de l'exercice
 */
import type { CompileResult, ExerciseSpec, LanguageRunner, RunOptions, RunResult, SourceFile, ValidationReport } from '../core/types';
import { evaluate, needsRun } from '../core/validate';
import { executeInSandbox } from '../sandbox/host';
import type { CompileRequest } from './compiler.worker';

interface CompileResponse {
  id: number;
  result: CompileResult;
  forbidden: string[];
}

export const MAIN_FILE = 'main.ts';
export const TESTS_FILE = 'tests.ts';

class TypeScriptRunner implements LanguageRunner {
  readonly id = 'typescript';
  readonly mainFile = MAIN_FILE;
  private worker: Worker | null = null;
  private nextId = 1;
  private waiting = new Map<number, (r: CompileResponse) => void>();

  async load(): Promise<void> {
    if (this.worker) return;
    // Syntaxe reconnue par Vite : le worker est compilé et découpé à part.
    this.worker = new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e: MessageEvent<CompileResponse>) => {
      this.waiting.get(e.data.id)?.(e.data);
      this.waiting.delete(e.data.id);
    };
  }

  private async request(files: SourceFile[], forbid?: CompileRequest['forbid']): Promise<CompileResponse> {
    await this.load();
    const id = this.nextId++;
    return new Promise((resolve) => {
      this.waiting.set(id, resolve);
      this.worker!.postMessage({ id, files, forbid } satisfies CompileRequest);
    });
  }

  async compile(files: SourceFile[]): Promise<CompileResult> {
    return (await this.request(files)).result;
  }

  /** Concatène le JS du code élève puis celui des tests (même portée). */
  run(compiled: CompileResult, options: RunOptions): Promise<RunResult> {
    const code = [compiled.output[MAIN_FILE] ?? '', compiled.output[TESTS_FILE] ?? ''].join('\n;\n');
    return executeInSandbox(code, options.timeoutMs);
  }

  async test(code: string, spec: ExerciseSpec): Promise<ValidationReport> {
    const files: SourceFile[] = [{ name: MAIN_FILE, content: code }];
    if (spec.tests.trim()) files.push({ name: TESTS_FILE, content: spec.tests });
    const forbidRule = spec.validation.find((r) => r.kind === 'forbid');
    const { result, forbidden } = await this.request(
      files,
      forbidRule ? { file: MAIN_FILE, patterns: forbidRule.patterns } : undefined,
    );
    const run = needsRun(spec.validation, result) ? await this.run(result, { timeoutMs: spec.timeoutMs }) : undefined;
    return evaluate(spec.validation, MAIN_FILE, result, forbidden, run);
  }
}

export const typescriptRunner: LanguageRunner = new TypeScriptRunner();
