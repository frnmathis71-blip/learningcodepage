/**
 * [Exercice N°X : Titre] — exercice de PROGRAMMATION (étape « code »).
 *
 * Gauche : mise en situation, énoncé, indices, solution, résultats.
 * Droite : éditeur Monaco + boutons + console.
 *
 * Toute la logique de compilation/exécution passe par l'interface
 * LanguageRunner : cette page fonctionnera telle quelle pour Python ou SQL.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { LazyCodeEditor } from '../LazyCodeEditor';
import { ConsoleOutput, DiagnosticsList, ReportView } from '../OutputPanel';
import { t } from '../../i18n';
import type { ExerciseData, StepFile, TrackData } from '../../lib/content';
import { codeStore, exerciseStore, type ExerciseState } from '../../lib/storage';
import { useAutosave } from '../../lib/useAutosave';
import type { CompileResult, LanguageRunner, RunResult, ValidationReport } from '../../runners/core/types';
import { getRunner } from '../../runners/registry';

type Output =
  | { kind: 'none' }
  | { kind: 'run'; compile: CompileResult; run?: RunResult }
  | { kind: 'check'; report: ValidationReport };

export default function CodeExercise({ track, slug, exercise }: { track: TrackData; slug: string; exercise: ExerciseData }) {
  // Les champs propres au code (runner, fichiers) existent forcément ici :
  // le chargeur de contenu refuse une étape « code » hors programmation.
  if (track.meta.kind !== 'code' || !exercise.code) throw new Error('Exercice de code attendu');
  const cfg = track.meta.code;
  const files = exercise.code;
  const step = exercise.steps.find((s): s is Extract<StepFile, { type: 'code' }> => s.type === 'code')!;
  const language = track.meta.id;
  const ext = cfg.fileExtension;
  const mainFile = `main.${ext}`;
  const [code, setCode] = useState(() => codeStore.get(language, slug) ?? files.starter);
  const [progress, setProgress] = useState<ExerciseState>(() => exerciseStore.get(language, slug));
  const [output, setOutput] = useState<Output>({ kind: 'none' });
  const [busy, setBusy] = useState<false | 'engine' | 'working'>(false);
  const [showSolution, setShowSolution] = useState(false);
  const runnerRef = useRef<LanguageRunner | null>(null);
  // Mode DOM : élément où l'aperçu de la page (iframe visible) est affiché.
  const previewRef = useRef<HTMLDivElement>(null);
  const pageFor = () => (files.page && previewRef.current ? { page: { ...files.page, container: previewRef.current } } : {});

  useEffect(() => {
    document.title = `${exercise.title} · ${t('app.name')}`;
  }, [exercise.title]);

  // Préchargement du compilateur en arrière-plan dès l'ouverture de la page.
  useEffect(() => {
    getRunner(cfg.runner).then((r) => {
      runnerRef.current = r;
      void r.load();
    });
  }, [cfg.runner]);

  // Sauvegarde automatique, 500 ms après la dernière frappe (anti-rafale).
  useAutosave(code, (value) => codeStore.set(language, slug, value));

  const update = (patch: Partial<ExerciseState>): void => setProgress(exerciseStore.update(language, slug, patch));

  const withRunner = async (fn: (r: LanguageRunner) => Promise<void>): Promise<void> => {
    setBusy(runnerRef.current ? 'working' : 'engine');
    try {
      const runner = runnerRef.current ?? (runnerRef.current = await getRunner(cfg.runner));
      setBusy('working');
      await fn(runner);
    } finally {
      setBusy(false);
    }
  };

  /** « Exécuter » : compile le code seul et l'exécute (sans les tests). */
  const run = useCallback(
    () =>
      withRunner(async (runner) => {
        // Le code de l'élève + les modules fournis par l'exercice (mode module).
        const compile = await runner.compile([{ name: runner.mainFile, content: code }, ...files.files], step.mode);
        const result = compile.ok ? await runner.run(compile, { timeoutMs: step.timeoutMs, mode: step.mode, ...pageFor() }) : undefined;
        setOutput({ kind: 'run', compile, run: result });
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [code, step.timeoutMs],
  );

  /** « Vérifier » : applique toutes les règles de l'exercice. Compte une tentative. */
  const check = () =>
    withRunner(async (runner) => {
      const report = await runner.test(code, {
        tests: files.tests,
        solution: files.solution,
        validation: step.validation,
        timeoutMs: step.timeoutMs,
        mode: step.mode,
        files: files.files,
        ...pageFor(),
      });
      update({
        attempts: progress.attempts + 1,
        ...(report.passed && !progress.completedAt ? { completedAt: new Date().toISOString() } : {}),
      });
      setOutput({ kind: 'check', report });
    });

  const reset = () => {
    if (!window.confirm(t('exercise.resetConfirm'))) return;
    setCode(files.starter);
    codeStore.clear(language, slug);
    setOutput({ kind: 'none' });
  };

  const solutionUnlocked = progress.completedAt !== null || progress.attempts >= exercise.solutionAfterAttempts;
  const attemptsLeft = Math.max(0, exercise.solutionAfterAttempts - progress.attempts);

  return (
    <div className="exercise-layout">
      <section className="exercise-brief" aria-labelledby="exercise-title">
        <p className="breadcrumb">
          <Link to={`/${language}/${slug}`}>← {t('exercise.backToCourse')}</Link>
        </p>
        <h1 id="exercise-title">
          <span className="tag">
            [{exercise.type === 'recap' ? t('lesson.recap') : t('lesson.exercise', { n: exercise.number })}]
          </span>{' '}
          {exercise.title}
          {progress.completedAt && <span className="badge-done"> ✓ {t('lesson.done')}</span>}
        </h1>
        <p className="mobile-note">{t('exercise.mobileNote')}</p>

        <h2>{t('exercise.context')}</h2>
        <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.storyHtml }} />
        <h2>{t('exercise.instructions')}</h2>
        <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.instructionsHtml }} />
        {/* Fichiers fournis par l'exercice (lecture seule) : modules à importer, page HTML. */}
        {files.files.map((f) => (
          <details key={f.name} className="provided-file" open={ext !== 'sql'}>
            <summary>
              {ext === 'sql' ? t('exercise.providedDatabase') : t('exercise.providedFile')} <code>{f.name}</code>
            </summary>
            <pre className="code-block">
              <code>{f.content}</code>
            </pre>
          </details>
        ))}
        {files.page && (
          <details className="provided-file">
            <summary>
              {t('exercise.providedFile')} <code>page.html</code>
            </summary>
            <pre className="code-block">
              <code>{files.page.html}</code>
            </pre>
          </details>
        )}

        {/* Indices dévoilés un par un. */}
        <div className="hints">
          {exercise.hints.slice(0, progress.hintsShown).map((h, i) => (
            <div key={i} className="hint callout callout-tip">
              <p className="callout-title">{t('exercise.hintTitle', { n: i + 1 })}</p>
              <div dangerouslySetInnerHTML={{ __html: h }} />
            </div>
          ))}
          {progress.hintsShown < exercise.hints.length && (
            <button type="button" className="button" onClick={() => update({ hintsShown: progress.hintsShown + 1 })}>
              💡 {t('exercise.hint', { shown: progress.hintsShown, total: exercise.hints.length })}
            </button>
          )}
        </div>

        {/* Solution : seulement après plusieurs tentatives. */}
        <div className="solution">
          {!showSolution ? (
            <button
              type="button"
              className="button"
              disabled={!solutionUnlocked}
              onClick={() => {
                setShowSolution(true);
                update({ solutionViewed: true });
              }}
            >
              {solutionUnlocked ? t('exercise.solution') : t('exercise.solutionLocked', { n: exercise.solutionAfterAttempts, left: attemptsLeft })}
            </button>
          ) : (
            <div className="solution-box">
              <h2>{t('exercise.solutionTitle')}</h2>
              <pre className="code-block">
                <code>{files.solution}</code>
              </pre>
              <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.solutionNotesHtml }} />
              <button type="button" className="button" onClick={() => setCode(files.solution)}>
                {t('exercise.loadSolution')}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="exercise-work" aria-label="Éditeur de code">
        <div className="toolbar" role="toolbar" aria-label="Actions">
          <button type="button" className="button" onClick={run} disabled={busy !== false} title="Ctrl + Entrée">
            ▶ {t('exercise.run')}
          </button>
          <button type="button" className="button button-primary" onClick={check} disabled={busy !== false}>
            ✔ {t('exercise.check')}
          </button>
          <button type="button" className="button button-ghost" onClick={reset} disabled={busy !== false}>
            ↺ {t('exercise.reset')}
          </button>
          <span className="muted toolbar-info">{t('exercise.attempts', { n: progress.attempts })}</span>
        </div>
        <LazyCodeEditor
          path={`${language}/${slug}`}
          value={code}
          language={cfg.editorLanguage}
          fileName={mainFile}
          onChange={setCode}
          onRun={run}
          extraFiles={[...files.files, ...(files.tests ? [{ name: `tests.${ext}`, content: files.tests }] : [])]}
          ariaLabel={`Code de l'exercice ${exercise.title}`}
        />
        {files.page && (
          <section className="preview-panel" aria-label={t('preview.title')}>
            <h3>{t('preview.title')}</h3>
            <div ref={previewRef} className="preview-container">
              <p className="muted">{t('preview.empty')}</p>
            </div>
          </section>
        )}
        <div className="output" aria-live="polite">
          {busy && <p className="muted">{busy === 'engine' ? t('exercise.loadingEngine') : t('exercise.working')}</p>}
          {output.kind === 'run' && (
            <>
              <DiagnosticsList diagnostics={output.compile.diagnostics} mainFile={mainFile} />
              <ConsoleOutput run={output.run} />
            </>
          )}
          {output.kind === 'check' && (
            <>
              <ReportView report={output.report} />
              <DiagnosticsList diagnostics={output.report.compile.diagnostics} mainFile={mainFile} />
              {output.report.run && (output.report.run.logs.length > 0 || output.report.run.sql?.length) ? (
                <ConsoleOutput run={output.report.run} />
              ) : null}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
