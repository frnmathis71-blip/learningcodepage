/**
 * Worker SQL : SQLite (sql.js, WebAssembly) tourne ici, hors de la page.
 * Une requête trop longue (ex. récursion infinie) est arrêtée par le runner
 * avec worker.terminate(), sans bloquer l'interface.
 */
import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { checkScript, runScript, type SqlJs, type SqlStatementResult, type SqlTestResult } from './engine';

export type SqlRequest =
  | { id: number; kind: 'run'; setup: string; code: string }
  | { id: number; kind: 'check'; setup: string; code: string; solution: string; tests: string };

export interface SqlResponse {
  id: number;
  statements: SqlStatementResult[];
  tests: SqlTestResult[];
  error?: string;
}

let engine: Promise<SqlJs> | null = null;

self.onmessage = async (e: MessageEvent<SqlRequest>) => {
  const req = e.data;
  try {
    engine ??= initSqlJs({ locateFile: () => wasmUrl });
    const SQL = await engine;
    const res: SqlResponse =
      req.kind === 'run'
        ? { id: req.id, statements: runScript(SQL, req.setup, req.code), tests: [] }
        : { id: req.id, ...checkScript(SQL, req.setup, req.code, req.solution, req.tests) };
    self.postMessage(res);
  } catch (err) {
    self.postMessage({ id: req.id, statements: [], tests: [], error: err instanceof Error ? err.message : String(err) } satisfies SqlResponse);
  }
};
