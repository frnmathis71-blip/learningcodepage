/**
 * Moteur « tracé » : l'élève dessine chaque caractère trait par trait, à la
 * souris, au doigt ou au stylet.
 *
 *  - Mode guidé : le modèle est affiché en transparence, avec un point de
 *    départ (●) pour le trait attendu.
 *  - Mode libre : case vide (seulement le quadrillage).
 *
 * Chaque trait est vérifié dès qu'on lève le doigt (match.ts) :
 *   bon trait → il « s'aimante » sur le modèle et devient noir ;
 *   erreur    → message (sens, ordre, forme) et on recommence ce trait ;
 *   2 erreurs sur le même trait → le trait attendu est montré en animation.
 * Un caractère est « réussi » s'il est tracé avec au plus 1 erreur et sans aide.
 *
 * Technique : un <svg viewBox="0 0 109 109"> (les coordonnées de KanjiVG)
 * et les Pointer Events, qui unifient souris, tactile et stylet.
 * `touch-action: none` (CSS) empêche la page de défiler pendant le tracé.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { t } from '../../i18n';
import type { Question, TraceQuestion } from '../generate';
import type { AnswerEvent, StepResult } from '../types';
import { checkStroke, TOLERANCE, VERDICT_MESSAGES, type Point } from './match';

interface Props {
  title: string;
  questions: Question[];
  onAnswer: (e: AnswerEvent) => void;
  onDone: (r: StepResult) => void;
}

export default function TraceStep({ title, questions, onAnswer, onDone }: Props) {
  const traces = questions.filter((q): q is TraceQuestion => q.kind === 'trace');
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ correct: boolean } | null>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const q = traces[index];

  useEffect(() => {
    if (result) continueRef.current?.focus();
  }, [result]);

  if (!q) return null;

  const finishChar = (correct: boolean): void => {
    setResult({ correct });
    if (correct) setScore((s) => s + 1);
    onAnswer({ itemId: q.itemId, correct, given: correct ? q.char : '(tracé incorrect)', expected: q.char });
  };

  const next = (): void => {
    if (index + 1 >= traces.length) {
      onDone({ correct: score, total: traces.length });
      return;
    }
    setIndex(index + 1);
    setResult(null);
  };

  return (
    <section className="question-step" aria-labelledby="step-title">
      <div className="question-head">
        <h2 id="step-title">{title}</h2>
        <span className="muted">{t('engine.progress', { n: index + 1, total: traces.length })}</span>
      </div>
      <div className="progress-bar" role="progressbar" aria-label={t('engine.progressLabel')} aria-valuemin={0} aria-valuemax={traces.length} aria-valuenow={index}>
        <div style={{ width: `${(index / traces.length) * 100}%` }} />
      </div>
      <p className="trace-instruction">
        {t('trace.draw')} <strong className="romaji-always">{q.romaji}</strong>
        {q.guided ? ` — ${t('trace.guidedHint')}` : ` — ${t('trace.freeHint')}`}
      </p>
      <TraceBoard key={`${index}-${q.char}`} q={q} locked={result !== null} onFinish={finishChar} />
      <div className="feedback" aria-live="polite">
        {result && (
          <div className={`feedback-box ${result.correct ? 'feedback-ok' : 'feedback-ko'}`}>
            <p className="feedback-title">{result.correct ? '✅ ' + t('trace.success') : '❌ ' + t('trace.failure')}</p>
            {q.explanation && <p className="feedback-explanation">{q.explanation}</p>}
            <button ref={continueRef} type="button" className="button button-primary" onClick={next}>
              {index + 1 >= traces.length ? t('engine.finish') : t('engine.next')} →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/** La zone de dessin d'un caractère. */
function TraceBoard({ q, locked, onFinish }: { q: TraceQuestion; locked: boolean; onFinish: (correct: boolean) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [done, setDone] = useState(0); // nombre de traits réussis
  const [current, setCurrent] = useState<Point[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState(0); // erreurs sur le caractère
  const [errorsOnStroke, setErrorsOnStroke] = useState(0);
  const [helped, setHelped] = useState(false);
  const model = q.strokes.map((s) => s.points as Point[]);
  const tolerance = q.guided ? TOLERANCE.guided : TOLERANCE.free;
  const showHint = errorsOnStroke >= 2 && done < q.strokes.length;

  /** Position du pointeur dans les coordonnées du SVG (0–109), quelle que soit sa taille à l'écran. */
  const toSvg = (e: PointerEvent): Point => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return [p.x, p.y];
  };

  const onDown = (e: PointerEvent<SVGSVGElement>): void => {
    if (locked || done >= q.strokes.length) return;
    e.currentTarget.setPointerCapture(e.pointerId); // on suit le doigt même s'il sort de la case
    setCurrent([toSvg(e)]);
    setMessage(null);
  };

  const onMove = (e: PointerEvent<SVGSVGElement>): void => {
    if (!current) return;
    setCurrent([...current, toSvg(e)]);
  };

  const onUp = (): void => {
    if (!current) return;
    const verdict = checkStroke(current, model, done, tolerance);
    setCurrent(null);
    if (verdict.ok) {
      const nowDone = done + 1;
      setDone(nowDone);
      setErrorsOnStroke(0);
      if (nowDone === q.strokes.length) onFinish(errors <= 1 && !helped);
    } else {
      setMessage(VERDICT_MESSAGES[verdict.reason]);
      setErrors(errors + 1);
      setErrorsOnStroke(errorsOnStroke + 1);
      if (errorsOnStroke + 1 >= 2) setHelped(true);
    }
  };

  const restart = (): void => {
    setDone(0);
    setCurrent(null);
    setMessage(null);
    setErrorsOnStroke(0);
  };

  const next = q.strokes[done];
  const start = next?.points[0];

  return (
    <div className="trace-area">
      <svg
        ref={svgRef}
        className={`trace-board ${locked ? 'trace-locked' : ''}`}
        viewBox="0 0 109 109"
        role="img"
        aria-label={t('trace.boardLabel', { romaji: q.romaji, done, total: q.strokes.length })}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {/* Quadrillage d'aide (comme un cahier d'écriture japonais). */}
        <g className="trace-grid">
          <line x1="54.5" y1="0" x2="54.5" y2="109" />
          <line x1="0" y1="54.5" x2="109" y2="54.5" />
        </g>
        {q.guided && (
          <g className="trace-model">
            {q.strokes.map((s, i) => (
              <path key={i} d={s.d} />
            ))}
          </g>
        )}
        {/* Traits déjà réussis : dessinés proprement d'après le modèle. */}
        <g className="trace-done">
          {q.strokes.slice(0, done).map((s, i) => (
            <path key={i} d={s.d} />
          ))}
        </g>
        {/* Aide après 2 erreurs : le trait attendu, animé. */}
        {showHint && next && (
          <path key={`hint-${done}-${errorsOnStroke}`} className="trace-hint" d={next.d} pathLength={1} />
        )}
        {q.guided && start && !locked && <circle className="trace-start" cx={start[0]} cy={start[1]} r="3" />}
        {current && current.length > 1 && <polyline className="trace-current" points={current.map((p) => p.join(',')).join(' ')} />}
      </svg>
      <div className="trace-side">
        <p className="muted">{t('trace.strokes', { done, total: q.strokes.length })}</p>
        {message && (
          <p className="trace-message" role="alert">
            {message}
          </p>
        )}
        {showHint && <p className="muted">{t('trace.hintShown')}</p>}
        <div className="toolbar">
          <button type="button" className="button" onClick={restart} disabled={locked || done === 0}>
            ↺ {t('trace.restart')}
          </button>
          {/* Accessibilité : passer le tracé si l'on ne peut pas dessiner (clavier seul). */}
          <button type="button" className="button button-ghost" onClick={() => onFinish(false)} disabled={locked}>
            {t('trace.skip')}
          </button>
        </div>
      </div>
    </div>
  );
}
