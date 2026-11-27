import { lazy, Suspense } from 'react';
import type { CodeEditorProps } from './CodeEditor';

// import() dynamique : Monaco est placé dans un fichier séparé, téléchargé
// uniquement quand ce composant s'affiche.
const CodeEditor = lazy(() => import('./CodeEditor'));

export function LazyCodeEditor(props: CodeEditorProps) {
  return (
    <Suspense fallback={<div className="code-editor code-editor-loading">Chargement de l'éditeur…</div>}>
      <CodeEditor {...props} />
    </Suspense>
  );
}
