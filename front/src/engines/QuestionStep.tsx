/**
 * Moteur « questions » : joue une suite de questions à choix (QCM) ou à
 * saisie, une par une, avec correction immédiate.
 *
 * Il sert aux étapes de type qcm, saisie et lecture, dans TOUTES les
 * catégories : quiz de TypeScript comme reconnaissance des kanas.
 *
 * Confort :
 *  - QCM : 4 gros boutons (faciles au doigt), touches 1 à 4 au clavier ;
 *  - saisie : Entrée pour valider ;
 *  - après chaque réponse : la correction, une astuce, puis Entrée ou
 *    « Continuer » pour la question suivante.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { t } from '../i18n';
import { isAccepted, type ChoiceQuestion, type InputQuestion, type Question } from './generate';
import type { AnswerEvent, StepResult } from './types';

interface Props {
  title: string;
  questions: Question[];
  onAnswer: (e: AnswerEvent) => void;
  onDone: (r: StepResult) => void;
}

type Feedback = { correct: boolean; given: string; expected: string } | null;

export default function QuestionStep({ title, questions, onAnswer, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const q = questions[index];

  // Après une réponse, le bouton « Continuer » prend le focus : Entrée suffit.
  useEffect(() => {
    if (feedback) continueRef.current?.focus();
  }, [feedback]);

  // Ce moteur ne joue que les QCM et les saisies (le tracé a son propre moteur).
  if (!q || q.kind === 'trace') return null;

  const answer = (correct: boolean, given: string, expected: string): void => {
    setFeedback({ correct, given, expected });
    if (correct) setScore((s) => s + 1);
    onAnswer({ itemId: q.itemId, correct, given, expected });
  };

  const next = (): void => {
    const finalScore = score; // déjà mis à jour lors de la réponse
    if (index + 1 >= questions.length) {
      onDone({ correct: finalScore, total: questions.length });
      return;
    }
    setIndex(index + 1);
    setFeedback(null);
    setChosen(null);
  };

  return (
    <section className="question-step" aria-labelledby="step-title">
      <div className="question-head">
        <h2 id="step-title">{title}</h2>
        <span className="muted">{t('engine.progress', { n: index + 1, total: questions.length })}</span>
      </div>
      <div
        className="progress-bar"
        role="progressbar"
        aria-label={t('engine.progressLabel')}
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index}
      >
        <div style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <div className="question-prompt">
        {q.promptIsJapanese ? (
          <span className="big-japanese" lang="ja">
            {q.prompt}
          </span>
        ) : (
          <span className="question-text">{q.prompt}</span>
        )}
      </div>

      {q.kind === 'choice' ? (
        <ChoiceView
          q={q}
          chosen={chosen}
          locked={feedback !== null}
          onChoose={(i) => {
            setChosen(i);
            answer(i === q.answer, q.choices[i]!, q.choices[q.answer]!);
          }}
        />
      ) : (
        <InputView key={index} q={q} locked={feedback !== null} onSubmit={(v) => answer(isAccepted(q, v), v, q.expected)} />
      )}

      <div className="feedback" aria-live="polite">
        {feedback && (
          <div className={`feedback-box ${feedback.correct ? 'feedback-ok' : 'feedback-ko'}`}>
            <p className="feedback-title">
              {feedback.correct ? '✅ ' + t('engine.correct') : '❌ ' + t('engine.wrong', { expected: feedback.expected })}
            </p>
            {q.explanation && <p className="feedback-explanation">{q.explanation}</p>}
            <button ref={continueRef} type="button" className="button button-primary" onClick={next}>
              {index + 1 >= questions.length ? t('engine.finish') : t('engine.next')} →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ChoiceView({ q, chosen, locked, onChoose }: { q: ChoiceQuestion; chosen: number | null; locked: boolean; onChoose: (i: number) => void }) {
  // Raccourcis clavier 1, 2, 3, 4.
  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent): void => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.choices.length) onChoose(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, q, onChoose]);

  return (
    // Réponses courtes (romaji, kana) : 2 colonnes même sur mobile, tout tient à l'écran.
    <div className={`choices ${q.choices.every((c) => c.length <= 6) ? 'choices-short' : ''}`} role="group" aria-label={t('engine.choices')}>
      {q.choices.map((c, i) => {
        const state = !locked ? '' : i === q.answer ? 'choice-ok' : i === chosen ? 'choice-ko' : 'choice-dim';
        return (
          <button key={i} type="button" className={`choice ${state}`} disabled={locked} onClick={() => onChoose(i)}>
            <span className="choice-key" aria-hidden="true">
              {i + 1}
            </span>
            <span className={q.choicesAreJapanese ? 'choice-japanese' : 'choice-label'} lang={q.choicesAreJapanese ? 'ja' : undefined}>
              {c}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function InputView({ q, locked, onSubmit }: { q: InputQuestion; locked: boolean; onSubmit: (value: string) => void }) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  const submit = (e: FormEvent): void => {
    e.preventDefault();
    if (!locked && value.trim()) onSubmit(value);
  };

  return (
    <form className="input-answer" onSubmit={submit}>
      <label htmlFor="answer-input" className="sr-only">
        {t('engine.yourAnswer')}
      </label>
      <input
        id="answer-input"
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={locked}
        placeholder={t('engine.typeReading')}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        inputMode="text"
      />
      <button type="submit" className="button button-primary" disabled={locked || !value.trim()}>
        {t('engine.validate')}
      </button>
    </form>
  );
}
