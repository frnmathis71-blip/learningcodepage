/**
 * Registre des moteurs d'exercices : associe le type d'une étape (champ
 * `type` dans exercise.fr.yaml) au composant qui sait la jouer.
 *
 * Chaque moteur est chargé à la demande avec lazy() : le moteur de tracé
 * (étape 5) ne sera jamais téléchargé par quelqu'un qui fait un QCM.
 * L'étape « code » a son propre écran (CodeExercise) : voir ExercisePage.
 */
import { lazy } from 'react';
import type { StepFile } from '../lib/content';

const QuestionStep = lazy(() => import('./QuestionStep'));
const TraceStep = lazy(() => import('./trace/TraceStep'));

export const engines = {
  qcm: QuestionStep,
  saisie: QuestionStep,
  lecture: QuestionStep,
  test: QuestionStep,
  trace: TraceStep,
  // association: lazy(() => import('./pairs/PairsStep')), (étape 5)
} satisfies Partial<Record<StepFile['type'], unknown>>;

/** Titre par défaut d'une étape, si le fichier n'en donne pas. */
export function defaultStepTitle(step: StepFile): string {
  if ('title' in step && step.title) return step.title;
  switch (step.type) {
    case 'qcm':
      return step.generate?.ask === 'romaji' ? 'Trouvez le bon caractère' : 'Reconnaître les caractères';
    case 'saisie':
      return 'Tapez la lecture';
    case 'lecture':
      return 'Lisez ces mots';
    case 'trace':
      return step.mode === 'guided' ? 'Tracez avec le modèle' : 'Tracez de mémoire';
    case 'test':
      return 'Test de maîtrise';
    case 'code':
      return 'Écrivez le code';
  }
}
