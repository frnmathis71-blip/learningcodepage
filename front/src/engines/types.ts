/** Contrat commun à tous les moteurs d'exercices (sauf « code », qui a son propre écran). */

/** Une réponse donnée par l'élève, rattachée à un élément (pour la révision espacée). */
export interface AnswerEvent {
  itemId: string | undefined;
  correct: boolean;
  given: string;
  expected: string;
}

/** Bilan d'une étape. */
export interface StepResult {
  correct: number;
  total: number;
}
