/**
 * [Exercice N°X : Titre] — exercice à ÉTAPES (QCM, saisie, lecture…).
 *
 * Déroulement : mise en situation → étape 1 → étape 2 → … → bilan.
 * Chaque étape est jouée par le moteur correspondant (engines/registry.ts),
 * et chaque réponse met à jour la maîtrise de l'élément concerné (Leitner).
 * Les questions sont tirées au hasard à chaque tentative.
 */
import { Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { t } from '../../i18n';
import type { ExerciseData, Kana, TrackData, WordData } from '../../lib/content';
import { exerciseStore, itemStore, type ExerciseState } from '../../lib/storage';
import { buildQuestions } from '../../engines/generate';
import { defaultStepTitle, engines } from '../../engines/registry';
import type { StepResult } from '../../engines/types';
import { HintsPanel } from './HintsPanel';

type Phase = { kind: 'intro' } | { kind: 'step'; index: number } | { kind: 'summary' };

export default function StepsExercise({ track, slug, exercise }: { track: TrackData; slug: string; exercise: ExerciseData }) {
  const trackId = track.meta.id;
  const [progress, setProgress] = useState<ExerciseState>(() => exerciseStore.get(trackId, slug));
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' });
  const [results, setResults] = useState<StepResult[]>([]);
  const [run, setRun] = useState(0); // incrémenté à chaque tentative → nouvelles questions
  const [showSolution, setShowSolution] = useState(false);
  const steps = exercise.steps.filter((s) => s.type !== 'code');
  const lang = track.meta.kind === 'langue' ? track.meta.langue.lang : undefined;

  useEffect(() => {
    document.title = `${exercise.title} · ${t('app.name')}`;
  }, [exercise.title]);

  // Questions de toutes les étapes, tirées une fois par tentative.
  const questions = useMemo(() => steps.map((s) => buildQuestions(s, exercise.data)), [run]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (patch: Partial<ExerciseState>): void => setProgress(exerciseStore.update(trackId, slug, patch));

  const onStepDone = (index: number, r: StepResult): void => {
    const all = [...results, r];
    setResults(all);
    if (index + 1 < steps.length) {
      setPhase({ kind: 'step', index: index + 1 });
      return;
    }
    // Fin de l'exercice : une tentative de plus, réussie si le score suffit.
    const correct = all.reduce((n, x) => n + x.correct, 0);
    const total = all.reduce((n, x) => n + x.total, 0);
    const passed = total > 0 && correct / total >= exercise.passScore;
    update({
      attempts: progress.attempts + 1,
      ...(passed && !progress.completedAt ? { completedAt: new Date().toISOString() } : {}),
    });
    setPhase({ kind: 'summary' });
  };

  const restart = (): void => {
    setResults([]);
    setRun((n) => n + 1);
    setPhase({ kind: 'step', index: 0 });
  };

  const solutionUnlocked = progress.completedAt !== null || progress.attempts >= exercise.solutionAfterAttempts;

  return (
    <div className="page page-narrow steps-exercise">
      <p className="breadcrumb">
        <Link to={`/${trackId}/${slug}`}>← {t('exercise.backToCourse')}</Link>
      </p>
      <h1>
        <span className="tag">
          [{exercise.type === 'recap' ? t('lesson.recap') : t('lesson.exercise', { n: exercise.number })}]
        </span>{' '}
        {exercise.title}
        {progress.completedAt && <span className="badge-done"> ✓ {t('lesson.done')}</span>}
      </h1>

      {phase.kind === 'intro' && (
        <>
          <h2>{t('exercise.context')}</h2>
          <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.storyHtml }} />
          {exercise.instructionsHtml && (
            <>
              <h2>{t('exercise.instructions')}</h2>
              <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.instructionsHtml }} />
            </>
          )}
          <button type="button" className="button button-primary button-big" onClick={() => setPhase({ kind: 'step', index: 0 })}>
            {t('steps.start')} →
          </button>
        </>
      )}

      {phase.kind === 'step' && (
        <>
          <p className="muted">{t('steps.stepOf', { n: phase.index + 1, total: steps.length })}</p>
          <Suspense fallback={<p className="muted">…</p>}>
            <StepView
              key={`${run}-${phase.index}`}
              title={defaultStepTitle(steps[phase.index]!)}
              type={steps[phase.index]!.type as keyof typeof engines}
              questions={questions[phase.index] ?? []}
              lang={lang}
              onDone={(r) => onStepDone(phase.index, r)}
            />
          </Suspense>
        </>
      )}

      {phase.kind === 'summary' && <Summary results={results} passScore={exercise.passScore} onRetry={restart} trackId={trackId} />}

      <HintsPanel
        hints={exercise.hints}
        shown={progress.hintsShown}
        onShowMore={() => update({ hintsShown: progress.hintsShown + 1 })}
      />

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
            {solutionUnlocked
              ? t('exercise.solution')
              : t('exercise.solutionLocked', {
                  n: exercise.solutionAfterAttempts,
                  left: Math.max(0, exercise.solutionAfterAttempts - progress.attempts),
                })}
          </button>
        ) : (
          <SolutionView exercise={exercise} />
        )}
      </div>
    </div>
  );
}

/** Joue une étape avec le bon moteur, et enregistre chaque réponse. */
function StepView(props: {
  title: string;
  type: keyof typeof engines;
  questions: ReturnType<typeof buildQuestions>;
  lang: string | undefined;
  onDone: (r: StepResult) => void;
}) {
  const Engine = engines[props.type];
  return (
    <div lang={undefined}>
      <Engine
        title={props.title}
        questions={props.questions}
        onAnswer={(e) => {
          if (e.itemId) itemStore.record(e.itemId, e.correct);
        }}
        onDone={props.onDone}
      />
    </div>
  );
}

function Summary({ results, passScore, onRetry, trackId }: { results: StepResult[]; passScore: number; onRetry: () => void; trackId: string }) {
  const correct = results.reduce((n, r) => n + r.correct, 0);
  const total = results.reduce((n, r) => n + r.total, 0);
  const percent = total ? Math.round((correct / total) * 100) : 0;
  const passed = total > 0 && correct / total >= passScore;
  return (
    <section className="summary" aria-live="polite">
      <h2>{t('steps.summaryTitle')}</h2>
      <p className={`verdict ${passed ? 'verdict-ok' : 'verdict-ko'}`}>
        {passed ? '✅ ' : '❌ '}
        {t('steps.score', { correct, total, percent })}
      </p>
      <p>{passed ? t('steps.passed') : t('steps.failed', { percent: Math.round(passScore * 100) })}</p>
      <div className="toolbar">
        <button type="button" className="button button-primary" onClick={onRetry}>
          ↺ {t('steps.retry')}
        </button>
        <Link className="button" to={`/${trackId}`}>
          {t('lesson.back')}
        </Link>
      </div>
    </section>
  );
}

/** « Solution » d'un exercice de langue : les caractères et mots à connaître. */
function SolutionView({ exercise }: { exercise: ExerciseData }) {
  const data = exercise.data;
  const kanaIds = new Set<string>();
  const wordIds = new Set<string>();
  const manual: { prompt: string; answer: string; explanation?: string }[] = [];
  for (const s of exercise.steps) {
    if ((s.type === 'qcm' || s.type === 'saisie') && s.generate) s.generate.items.forEach((id) => kanaIds.add(id));
    if (s.type === 'lecture') s.words.forEach((id) => wordIds.add(id));
    if (s.type === 'qcm' && s.questions)
      s.questions.forEach((q) => manual.push({ prompt: q.prompt, answer: q.choices[q.answer]!, ...(q.explanation ? { explanation: q.explanation } : {}) }));
    if (s.type === 'saisie' && s.questions)
      s.questions.forEach((q) => manual.push({ prompt: q.prompt, answer: q.accept[0]!, ...(q.explanation ? { explanation: q.explanation } : {}) }));
  }
  const kana = (data?.kana ?? []).filter((k: Kana) => kanaIds.has(k.id));
  const words = (data?.words ?? []).filter((w: WordData) => wordIds.has(w.id));
  return (
    <div className="solution-box">
      <h2>{t('steps.solutionItems')}</h2>
      {kana.length > 0 && (
        <div className="kana-cards">
          {kana.map((k) => (
            <figure key={k.id} className="kana-card">
              <div className="kana-char" lang="ja">
                {k.char}
              </div>
              <figcaption>
                <span>{k.romaji}</span>
              </figcaption>
              {k.mnemonic && <p className="kana-mnemonic">{k.mnemonic}</p>}
            </figure>
          ))}
        </div>
      )}
      {words.length > 0 && (
        <table className="word-table">
          <tbody>
            {words.map((w) => (
              <tr key={w.id}>
                <td className="word-kana" lang="ja">
                  {w.kana}
                </td>
                <td>{w.romaji}</td>
                <td>{w.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {manual.length > 0 && (
        <ul className="manual-answers">
          {manual.map((m, i) => (
            <li key={i}>
              <strong>{m.prompt}</strong> → {m.answer}
              {m.explanation && <div className="muted">{m.explanation}</div>}
            </li>
          ))}
        </ul>
      )}
      <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.solutionNotesHtml }} />
    </div>
  );
}
