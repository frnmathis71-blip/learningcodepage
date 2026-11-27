/**
 * Page d'exercice : charge la leçon, puis choisit l'écran selon les étapes.
 *  - une étape « code »      → CodeExercise (éditeur Monaco + runner) ;
 *  - sinon (qcm, saisie…)    → StepsExercise (moteurs d'exercices).
 * Les deux écrans sont chargés à la demande : un exercice de japonais ne
 * télécharge jamais Monaco ni le compilateur TypeScript.
 */
import { lazy } from 'react';
import { t } from '../i18n';
import type { TrackData } from '../lib/content';
import { useLesson } from '../lib/useLesson';

const CodeExercise = lazy(() => import('../components/exercise/CodeExercise'));
const StepsExercise = lazy(() => import('../components/exercise/StepsExercise'));

export default function ExercisePage({ track, slug }: { track: TrackData; slug: string }) {
  const state = useLesson(track.meta.id, slug);
  if (state.status === 'loading') return <p className="page">{t('lesson.loading')}</p>;
  if (state.status === 'missing' || !state.lesson.exercise) return <p className="page">{t('lesson.notFound')}</p>;
  const exercise = state.lesson.exercise;
  const Screen = exercise.code ? CodeExercise : StepsExercise;
  return <Screen key={slug} track={track} slug={slug} exercise={exercise} />;
}
