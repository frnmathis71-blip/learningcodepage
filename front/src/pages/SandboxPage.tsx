/** Bac à sable : écrire et exécuter du TypeScript librement, hors exercices. */
import { useEffect, useState } from 'react';
import { LazyCodeEditor } from '../components/LazyCodeEditor';
import { ConsoleOutput, DiagnosticsList } from '../components/OutputPanel';
import { t } from '../i18n';
import { prefsStore } from '../lib/storage';
import { useAutosave } from '../lib/useAutosave';
import type { CompileResult, RunResult } from '../runners/core/types';
import { getRunner } from '../runners/registry';

const DEFAULT_CODE = `// Bac à sable : testez ce que vous voulez !
type Task = { title: string; done: boolean };

const tasks: Task[] = [
  { title: "Installer Node.js", done: true },
  { title: "Apprendre TypeScript", done: false },
];

for (const task of tasks) {
  console.log(\`\${task.done ? "✅" : "⬜"} \${task.title}\`);
}
`;

export default function SandboxPage() {
  const [code, setCode] = useState(() => prefsStore.getSandboxCode() ?? DEFAULT_CODE);
  const [result, setResult] = useState<{ compile: CompileResult; run?: RunResult } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = `${t('sandbox.title')} · ${t('app.name')}`;
    void getRunner('typescript').then((r) => r.load());
  }, []);

  useAutosave(code, prefsStore.setSandboxCode);

  const run = async () => {
    setBusy(true);
    try {
      const runner = await getRunner('typescript');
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
          <button type="button" className="button button-primary" onClick={run} disabled={busy} title="Ctrl + Entrée">
            ▶ {t('exercise.run')}
          </button>
        </div>
      </div>
      <LazyCodeEditor path="sandbox" value={code} language="typescript" onChange={setCode} onRun={run} ariaLabel="Bac à sable TypeScript" />
      <div className="output" aria-live="polite">
        {busy && <p className="muted">{t('exercise.working')}</p>}
        {result && <DiagnosticsList diagnostics={result.compile.diagnostics} mainFile="main.ts" />}
        <ConsoleOutput run={result?.run} />
      </div>
    </div>
  );
}
