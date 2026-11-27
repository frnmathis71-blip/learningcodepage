/**
 * Composant React autour de Monaco.
 *
 * - `value` initiale + `onChange` à chaque frappe ;
 * - `extraFiles` : fichiers invisibles mais connus de l'analyse (ex. tests.ts,
 *   pour que l'élève voie si son code est compatible avec les tests) ;
 * - suit le thème clair/sombre du site.
 * Chargé avec React.lazy : voir LazyCodeEditor.tsx.
 */
import { useEffect, useRef } from 'react';
import { monaco } from '../editor/monaco';
import { useTheme } from '../lib/theme';

export interface CodeEditorProps {
  /** Identifiant unique du fichier (ex. "typescript/01-introduction"). */
  path: string;
  value: string;
  /** Langage Monaco : "typescript" ou "javascript". */
  language: string;
  /** Nom du fichier élève, ex. "main.ts" ou "main.js". */
  fileName: string;
  onChange: (value: string) => void;
  extraFiles?: { name: string; content: string }[];
  /** Raccourci Ctrl/Cmd + Entrée. */
  onRun?: () => void;
  ariaLabel: string;
}

export default function CodeEditor({ path, value, language, fileName, onChange, extraFiles = [], onRun, ariaLabel }: CodeEditorProps) {
  const container = useRef<HTMLDivElement>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const theme = useTheme();
  // Références à jour pour les callbacks enregistrés une seule fois.
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  // Création de l'éditeur et du modèle (le « document » édité).
  useEffect(() => {
    const uri = monaco.Uri.parse(`file:///${path}/${fileName}`);
    const model = monaco.editor.getModel(uri) ?? monaco.editor.createModel(value, language, uri);
    model.setValue(value);
    const extras = extraFiles.map((f) => {
      const u = monaco.Uri.parse(`file:///${path}/${f.name}`);
      const m = monaco.editor.getModel(u) ?? monaco.editor.createModel(f.content, language, u);
      m.setValue(f.content);
      return m;
    });

    const editor = monaco.editor.create(container.current!, {
      model,
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 14,
      tabSize: 2,
      scrollBeyondLastLine: false,
      fixedOverflowWidgets: true,
      ariaLabel,
      // Tab sert à indenter ; Ctrl+M (ou Échap puis Tab) permet de quitter l'éditeur au clavier.
      tabFocusMode: false,
    });
    editorRef.current = editor;
    const sub = model.onDidChangeContent(() => onChangeRef.current(model.getValue()));
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => onRunRef.current?.());

    return () => {
      sub.dispose();
      editor.dispose();
      model.dispose();
      extras.forEach((m) => m.dispose());
      editorRef.current = null;
    };
    // L'éditeur est recréé seulement si on change d'exercice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, fileName]);

  // Remplacement du contenu depuis l'extérieur (réinitialiser, solution).
  useEffect(() => {
    const model = editorRef.current?.getModel();
    if (model && model.getValue() !== value) model.setValue(value);
  }, [value]);

  useEffect(() => {
    monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs');
  }, [theme]);

  return <div className="code-editor" ref={container} />;
}
