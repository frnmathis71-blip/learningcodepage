/**
 * Web Worker « compilateur » : charge le compilateur TypeScript (plusieurs Mo)
 * dans un fil d'exécution séparé, pour que la page reste fluide pendant
 * l'analyse du code.
 *
 * Sert à TypeScript ET à JavaScript (seulement la syntaxe pour JS).
 *
 * Protocole : la page envoie { id, language, files, forbid? }, le worker répond
 * { id, result, forbidden }.
 */
import ts from 'typescript';
import frMessages from 'typescript/lib/fr/diagnosticMessages.generated.json?raw';
import type { SourceFile } from '../core/types';
import { compileProgram, findForbidden, type CompileMode, type ScriptLanguage } from './compile';

// Vite regroupe ici, au moment du build, tous les fichiers lib.es*.d.ts
// (définitions de Array, Promise, Map…). `eager: true` : inclus directement.
const libModules = import.meta.glob('/node_modules/typescript/lib/lib.{es,decorators}*.d.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const libFiles = new Map<string, string>();
for (const [path, text] of Object.entries(libModules)) {
  libFiles.set(path.split('/').pop()!, text);
}

// Messages d'erreur du compilateur en français.
ts.validateLocaleAndSetLanguage('fr', {
  getExecutingFilePath: () => '/ts/tsc.js',
  resolvePath: (p) => p,
  fileExists: (p) => p.endsWith('fr/diagnosticMessages.generated.json'),
  readFile: () => frMessages,
});

export interface CompileRequest {
  id: number;
  language: ScriptLanguage;
  files: SourceFile[];
  mode?: CompileMode;
  forbid?: { file: string; patterns: string[] };
}

self.onmessage = (e: MessageEvent<CompileRequest>) => {
  const { id, language, files, mode, forbid } = e.data;
  const { program, ...result } = compileProgram(ts, libFiles, files, language, mode);
  const forbidden = forbid ? findForbidden(ts, program, forbid.file, forbid.patterns) : [];
  self.postMessage({ id, result, forbidden });
};
