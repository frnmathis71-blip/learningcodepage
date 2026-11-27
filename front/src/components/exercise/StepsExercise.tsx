/**
 * [Exercice N°X : Titre] — exercice à ÉTAPES (tracé, QCM, saisie, lecture, test…).
 *
 * L'écran principal est le PLAN de l'exercice : la liste des étapes, avec
 * celles déjà réussies (✓). On peut faire l'exercice en plusieurs fois :
 * chaque étape terminée est enregistrée, et « Reprendre » repart de la
 * première étape non faite.
 *
 * Si l'exercice contient un TEST DE MAÎTRISE, c'est lui qui valide la leçon
 * (et débloque la suivante) : il faut atteindre son seuil (90 % par défaut).
 * En cas d'échec, on propose un entraînement ciblé sur les caractères ratés.
 * Sinon, la leçon est validée quand toutes les étapes sont faites avec le
 * score minimal (passScore).
 */
import { Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { t } from '../../i18n';
import type { ExerciseData, Kana, StepFile, TrackData, WordData } from '../../lib/content';
import { exerciseStore, itemStore, type ExerciseState } from '../../lib/storage';
import { buildDrill, buildQuestions, type Question } from '../../engines/generate';
import { defaultStepTitle, engines } from '../../engines/registry';
import type { AnswerEvent, StepResult } from '../../engines/types';
import { HintsPanel } from './HintsPanel';

type Phase =
  | { kind: 'plan' }
  | { kind: 'step'; index: number; questions: Question[] }
  | { kind: 'step-result'; index: number; result: StepResult; missed: string[] }
  | { kind: 'drill'; questions: Question[] };

const stepThreshold = (step: StepFile, exercise: ExerciseData): number => (step.type === 'test' ? step.passScore : exercise.passScore);

export default function StepsExercise({ track, slug, exercise }: { track: TrackData; slug: string; exercise: ExerciseData }) {
  const trackId = track.meta.id;
  const [progress, setProgress] = useState<ExerciseState>(() => exerciseStore.get(trackId, slug));
  const [phase, setPhase] = useState<Phase>({ kind: 'plan' });
  const [showSolution, setShowSolution] = useState(false);
  const steps = exercise.steps.filter((s) => s.type !== 'code');
  const testIndex = steps.findIndex((s) => s.type === 'test');

  useEffect(() => {
    document.title = `${exercise.title} · ${t('app.name')}`;
  }, [exercise.title]);

  const update = (patch: Partial<ExerciseState>): ExerciseState => {
    const next = exerciseStore.update(trackId, slug, patch);
    setProgress(next);
    return next;
  };

  /** Démarre une étape : les questions sont tirées maintenant (différentes à chaque fois),
   *  en tenant compte des statistiques de l'élève pour la révision pondérée. */
  const startStep = (index: number): void => {
    setPhase({ kind: 'step', index, questions: buildQuestions(steps[index]!, exercise.data, Math.random, itemStore.all()) });
    window.scrollTo({ top: 0 });
  };

  const isPassed = (i: number, p: ExerciseState = progress): boolean => (p.steps[i] ?? -1) >= stepThreshold(steps[i]!, exercise);
  const firstTodo = steps.findIndex((_, i) => !isPassed(i));

  const onStepDone = (index: number, result: StepResult, missed: string[]): void => {
    const step = steps[index]!;
    const ratio = result.total ? result.correct / result.total : 0;
    const best = Math.max(progress.steps[index] ?? 0, ratio);
    let next = update({ steps: { ...progress.steps, [index]: best } });
    const passed = ratio >= stepThreshold(step, exercise);

    // Validation de la leçon : par le test de maîtrise s'il existe, sinon toutes les étapes.
    if (step.type === 'test') next = update({ attempts: next.attempts + 1 });
    const lessonDone = testIndex >= 0 ? isPassed(testIndex, next) : steps.every((_, i) => isPassed(i, next));
    if (lessonDone && !next.completedAt) next = update({ completedAt: new Date().toISOString() });
    if (step.type !== 'test' && index === steps.length - 1 && !passed) update({ attempts: next.attempts + 1 });

    setPhase({ kind: 'step-result', index, result, missed });
  };

  const solutionUnlocked = progress.completedAt !== null || progress.attempts >= exercise.solutionAfterAttempts;
  const lang = track.meta.kind === 'langue' ? track.meta.langue.lang : undefined;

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

      {phase.kind === 'plan' && (
        <>
          <h2>{t('exercise.context')}</h2>
          <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.storyHtml }} />
          {exercise.instructionsHtml && <div className="prose" dangerouslySetInnerHTML={{ __html: exercise.instructionsHtml }} />}

          <h2>{t('steps.planTitle')}</h2>
          <ol className="step-plan">
            {steps.map((s, i) => (
              <li key={i} className={isPassed(i) ? 'step-done' : i === firstTodo ? 'step-current' : ''}>
                <span className="step-status" aria-hidden="true">
                  {isPassed(i) ? '✓' : i + 1}
                </span>
                <span className="step-name">
                  {defaultStepTitle(s)}
                  {s.type === 'test' && <span className="muted"> — {t('steps.testRule', { percent: Math.round(s.passScore * 100) })}</span>}
                  {progress.steps[i] !== undefined && (
                    <span className="muted"> · {t('steps.best', { percent: Math.round(progress.steps[i]! * 100) })}</span>
                  )}
                </span>
                <button type="button" className="button" onClick={() => startStep(i)}>
                  {progress.steps[i] !== undefined ? t('steps.redo') : t('steps.do')}
                </button>
              </li>
            ))}
          </ol>
          {firstTodo >= 0 && (
            <button type="button" className="button button-primary button-big" onClick={() => startStep(firstTodo)}>
              {firstTodo === 0 && Object.keys(progress.steps).length === 0 ? t('steps.start') : t('steps.resume', { n: firstTodo + 1 })} →
            </button>
          )}
        </>
      )}

      {phase.kind === 'step' && (
        <>
          <p className="muted">
            {t('steps.stepOf', { n: phase.index + 1, total: steps.length })} ·{' '}
            <button type="button" className="link-button" onClick={() => setPhase({ kind: 'plan' })}>
              {t('steps.backToPlan')}
            </button>
          </p>
          <StepRunner
            title={defaultStepTitle(steps[phase.index]!)}
            type={steps[phase.index]!.type}
            questions={phase.questions}
            lang={lang}
            onDone={(r, missed) => onStepDone(phase.index, r, missed)}
          />
        </>
      )}

      {phase.kind === 'step-result' && (
        <StepResultView
          step={steps[phase.index]!}
          index={phase.index}
          total={steps.length}
          result={phase.result}
          missed={phase.missed}
          threshold={stepThreshold(steps[phase.index]!, exercise)}
          data={exercise.data}
          trackId={trackId}
          onNext={() => (phase.index + 1 < steps.length ? startStep(phase.index + 1) : setPhase({ kind: 'plan' }))}
          onRetry={() => startStep(phase.index)}
          onPlan={() => setPhase({ kind: 'plan' })}
          onDrill={() => setPhase({ kind: 'drill', questions: buildDrill(phase.missed, exercise.data) })}
        />
      )}

      {phase.kind === 'drill' && (
        <StepRunner
          title={t('steps.drillTitle')}
          type="qcm"
          questions={phase.questions}
          lang={lang}
          onDone={() => setPhase({ kind: 'plan' })}
        />
      )}

      <HintsPanel hints={exercise.hints} shown={progress.hintsShown} onShowMore={() => update({ hintsShown: progress.hintsShown + 1 })} />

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
              : t('exercise.solutionLocked', { n: exercise.solutionAfterAttempts, left: Math.max(0, exercise.solutionAfterAttempts - progress.attempts) })}
          </button>
        ) : (
          <SolutionView exercise={exercise} />
        )}
      </div>
    </div>
  );
}

/** Joue une étape avec le bon moteur ; enregistre chaque réponse (Leitner) et note les ratés. */
function StepRunner(props: {
  title: string;
  type: StepFile['type'];
  questions: Question[];
  lang: string | undefined;
  onDone: (r: StepResult, missed: string[]) => void;
}) {
  const [missed] = useState<string[]>([]);
  const Engine = props.type === 'code' ? null : engines[props.type];
  if (!Engine) return null;
  const onAnswer = (e: AnswerEvent): void => {
    if (!e.itemId) return;
    itemStore.record(e.itemId, e.correct);
    if (!e.correct) missed.push(e.itemId);
  };
  return (
    <Suspense fallback={<p className="muted">…</p>}>
      <Engine title={props.title} questions={props.questions} onAnswer={onAnswer} onDone={(r) => props.onDone(r, [...missed])} />
    </Suspense>
  );
}

function StepResultView(props: {
  step: StepFile;
  index: number;
  total: number;
  result: StepResult;
  missed: string[];
  threshold: number;
  data: ExerciseData['data'];
  trackId: string;
  onNext: () => void;
  onRetry: () => void;
  onPlan: () => void;
  onDrill: () => void;
}) {
  const { result, step } = props;
  const percent = result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const passed = result.total > 0 && result.correct / result.total >= props.threshold;
  const isTest = step.type === 'test';
  const missedKana = (props.data?.kana ?? []).filter((k) => props.missed.includes(k.id));
  return (
    <section className="summary" aria-live="polite">
      <h2>{isTest ? t('steps.testResult') : t('steps.stepResult', { n: props.index + 1 })}</h2>
      <p className={`verdict ${passed ? 'verdict-ok' : 'verdict-ko'}`}>
        {passed ? '✅ ' : '❌ '}
        {t('steps.score', { correct: result.correct, total: result.total, percent })}
      </p>
      {isTest && <p>{passed ? t('steps.testPassed') : t('steps.testFailed', { percent: Math.round(props.threshold * 100) })}</p>}
      {missedKana.length > 0 && (
        <p>
          {t('steps.missed')}{' '}
          {missedKana.map((k) => (
            <span key={k.id} className="missed-kana" lang="ja" title={k.romaji}>
              {k.char}
            </span>
          ))}
        </p>
      )}
      <div className="toolbar">
        {isTest && !passed && missedKana.length > 0 && (
          <button type="button" className="button button-primary" onClick={props.onDrill}>
            🎯 {t('steps.drill')}
          </button>
        )}
        {isTest && passed ? (
          <Link className="button button-primary" to={`/${props.trackId}`}>
            {t('steps.nextLesson')} →
          </Link>
        ) : (
          props.index + 1 < props.total && (
            <button type="button" className={`button ${isTest ? '' : 'button-primary'}`} onClick={props.onNext}>
              {t('steps.nextStep')} →
            </button>
          )
        )}
        <button type="button" className="button" onClick={props.onRetry}>
          ↺ {t('steps.retryStep')}
        </button>
        <button type="button" className="button button-ghost" onClick={props.onPlan}>
          {t('steps.backToPlan')}
        </button>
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
    if (s.type === 'trace' || s.type === 'test') s.items.forEach((id) => kanaIds.add(id));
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
