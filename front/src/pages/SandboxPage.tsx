/** Bac à sable : écrire et exécuter du code librement, hors exercices. */
import { useEffect, useState } from 'react';
import { LazyCodeEditor } from '../components/LazyCodeEditor';
import { ConsoleOutput, DiagnosticsList } from '../components/OutputPanel';
import { t } from '../i18n';
import { getCodeTracks } from '../lib/content';
import { prefsStore } from '../lib/storage';
import { useAutosave } from '../lib/useAutosave';
import type { CompileResult, RunResult } from '../runners/core/types';
import { getRunner } from '../runners/registry';

const DEFAULT_CODE: Record<string, string> = {
  javascript: `// Bac à sable JavaScript : testez ce que vous voulez !
const tasks = [
  { title: "Installer Node.js", done: true },
  { title: "Apprendre JavaScript", done: false },
];

for (const task of tasks) {
  console.log(\`\${task.done ? "✅" : "⬜"} \${task.title}\`);
}
`,
  typescript: `// Bac à sable TypeScript : testez ce que vous voulez !
type Task = { title: string; done: boolean };

const tasks: Task[] = [
  { title: "Installer Node.js", done: true },
  { title: "Apprendre TypeScript", done: false },
];

for (const task of tasks) {
  console.log(\`\${task.done ? "✅" : "⬜"} \${task.title}\`);
}
`,
  sql: `-- Bac à sable SQL : une base vide, rien que pour vous !
CREATE TABLE tache (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(100) NOT NULL,
  terminee BOOLEAN DEFAULT FALSE
);

INSERT INTO tache (titre, terminee) VALUES
  ('Installer MySQL', TRUE),
  ('Apprendre SQL', FALSE);

SELECT id, titre, terminee FROM tache ORDER BY titre;
`,
};

export default function SandboxPage() {
  // Un choix par parcours de programmation, identifié par son runner (javascript, typescript…).
  const languages = getCodeTracks().flatMap((tr) => (tr.meta.kind === 'code' ? [{ title: tr.meta.title, ...tr.meta.code }] : []));
  const [langId, setLangId] = useState(() => prefsStore.getSandboxLanguage() ?? languages[0]?.runner ?? 'javascript');
  const lang = languages.find((l) => l.runner === langId) ?? languages[0]!;
  const [code, setCode] = useState(() => prefsStore.getSandboxCode(langId) ?? DEFAULT_CODE[langId] ?? '');
  const [result, setResult] = useState<{ compile: CompileResult; run?: RunResult } | null>(null);
  const [busy, setBusy] = useState(false);
  const mainFile = `main.${lang.fileExtension}`;

  useEffect(() => {
    document.title = `${t('sandbox.title')} · ${t('app.name')}`;
  }, []);

  useEffect(() => {
    void getRunner(lang.runner).then((r) => r.load());
  }, [lang.runner]);

  useAutosave(code, (value) => prefsStore.setSandboxCode(langId, value));

  const changeLanguage = (id: string): void => {
    prefsStore.setSandboxCode(langId, code); // garde le code de l'autre langage
    prefsStore.setSandboxLanguage(id);
    setLangId(id);
    setCode(prefsStore.getSandboxCode(id) ?? DEFAULT_CODE[id] ?? '');
    setResult(null);
  };

  const run = async () => {
    setBusy(true);
    try {
      const runner = await getRunner(lang.runner);
      const compile = await runner.compile([{ name: runner.mainFile, content: code }]);
      // Dans le bac à sable, on exécute même s'il y a des erreurs de types :
      // utile pour expérimenter (le JavaScript est quand même produit).
      const run = await runner.run(compile, { timeoutMs: 5000 });
      setResult({ compile, run });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sandbox-layout">
      <div className="sandbox-head">
        <h1>{t('sandbox.title')}</h1>
        <p className="muted">{t('sandbox.intro')}</p>
        <div className="toolbar">
          <label>
            {t('sandbox.language')}{' '}
            <select value={langId} onChange={(e) => changeLanguage(e.target.value)}>
              {languages.map((l) => (
                <option key={l.runner} value={l.runner}>
                  {l.title}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="button button-primary" onClick={run} disabled={busy} title="Ctrl + Entrée">
            ▶ {t('exercise.run')}
          </button>
        </div>
      </div>
      <LazyCodeEditor
        key={langId}
        path={`sandbox/${langId}`}
        value={code}
        language={lang.editorLanguage}
        fileName={mainFile}
        onChange={setCode}
        onRun={run}
        ariaLabel={`Bac à sable ${lang.title}`}
      />
      <div className="output" aria-live="polite">
        {busy && <p className="muted">{t('exercise.working')}</p>}
        {result && <DiagnosticsList diagnostics={result.compile.diagnostics} mainFile={mainFile} />}
        <ConsoleOutput run={result?.run} />
      </div>
    </div>
  );
}
