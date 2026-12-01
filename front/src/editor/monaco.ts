/**
 * Configuration de Monaco Editor (le moteur de VS Code).
 *
 * Ce module n'est importé QUE par CodeEditor.tsx, lui-même chargé à la
 * demande : Monaco (plusieurs Mo) n'est jamais téléchargé sur les pages de cours.
 *
 * On importe uniquement le cœur de l'éditeur + TypeScript (et SQL), au lieu des
 * ~80 langages fournis, pour alléger le fichier.
 */
import * as monaco from 'monaco-editor/editor';
import './contributions';
import 'monaco-editor/languages/definitions/typescript/register';
import 'monaco-editor/languages/definitions/javascript/register';
// SQL : coloration seulement (pas de worker d'analyse).
import 'monaco-editor/languages/definitions/sql/register';
import * as tsLanguage from 'monaco-editor/languages/features/typescript/register';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
import TsWorker from 'monaco-editor/languages/features/typescript/ts.worker?worker';
import { AMBIENT_DTS, AMBIENT_FILE_NAME } from '../runners/typescript/ambient';

// Monaco délègue l'analyse lourde à des Web Workers : on lui indique lesquels.
self.MonacoEnvironment = {
  getWorker(_workerId: string, label: string): Worker {
    if (label === 'typescript' || label === 'javascript') return new TsWorker();
    return new EditorWorker();
  },
};

const ts = tsLanguage.typescriptDefaults;

// Mêmes règles que le compilateur de validation (runners/typescript/compile.ts) :
// ce que l'éditeur souligne correspond à ce que la validation refusera.
ts.setCompilerOptions({
  strict: true,
  // ES2022 vaut 9 dans TypeScript ; l'énumération exposée par Monaco s'arrête à ES2020.
  target: 9 as tsLanguage.ScriptTarget,
  lib: ['es2022'],
  noImplicitReturns: true,
  noFallthroughCasesInSwitch: true,
  allowNonTsExtensions: true,
});
ts.setDiagnosticsOptions({ noSemanticValidation: false, noSyntaxValidation: false });
// Analyse immédiate de tous les fichiers ouverts (code élève + tests).
ts.setEagerModelSync(true);
ts.addExtraLib(AMBIENT_DTS, 'file://' + AMBIENT_FILE_NAME);

// JavaScript : même moteur, mais sans vérification de types (comme le runner).
const js = tsLanguage.javascriptDefaults;
js.setCompilerOptions({
  target: 9 as tsLanguage.ScriptTarget,
  lib: ['es2022'],
  allowJs: true,
  checkJs: false,
  allowNonTsExtensions: true,
});
js.setDiagnosticsOptions({ noSemanticValidation: false, noSyntaxValidation: false, noSuggestionDiagnostics: true });
js.setEagerModelSync(true);
js.addExtraLib(AMBIENT_DTS, 'file://' + AMBIENT_FILE_NAME);

export { monaco };
