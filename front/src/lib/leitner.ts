/**
 * Révision espacée : système de Leitner à 6 boîtes, PAR ÉLÉMENT
 * (un caractère, un mot, une notion).
 *
 *  boîte : 1    2    3    4    5     6
 *  revoir: 0 j  1 j  3 j  7 j  16 j  35 j  après une bonne réponse
 *
 * - Bonne réponse  → boîte suivante (max 6), MAIS seulement si l'élément
 *   était à réviser : réussir 5 fois あ dans la même séance ne doit pas le
 *   repousser à dans 16 jours. Sinon, on compte la réponse sans changer de boîte.
 * - Mauvaise réponse → retour en boîte 1 ; si l'élément était bien maîtrisé
 *   (boîte ≥ 4), seulement en boîte 2 : une erreur isolée ne remet pas tout à zéro.
 *
 * Fonctions pures (testées dans tests/leitner.test.ts). Le stockage est
 * ailleurs (storage.ts), et la base MySQL utilisera exactement les mêmes champs.
 */
export const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35] as const;
export const MAX_BOX = INTERVAL_DAYS.length;

export interface ItemState {
  box: number;
  /** Date ISO de la prochaine révision. */
  due: string;
  correct: number;
  wrong: number;
  lastSeen: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function review(previous: ItemState | undefined, correct: boolean, now: Date = new Date()): ItemState {
  const box = previous?.box ?? 0; // 0 = jamais vu
  const due = previous === undefined || isDue(previous, now);
  if (correct && !due) {
    // Bonne réponse en avance : on la compte, sans changer la date de révision.
    return { ...previous, correct: previous.correct + 1, lastSeen: now.toISOString() };
  }
  const nextBox = correct ? Math.min(box + 1, MAX_BOX) : box >= 4 ? 2 : 1;
  const days = INTERVAL_DAYS[nextBox - 1]!;
  return {
    box: nextBox,
    due: new Date(now.getTime() + days * DAY_MS).toISOString(),
    correct: (previous?.correct ?? 0) + (correct ? 1 : 0),
    wrong: (previous?.wrong ?? 0) + (correct ? 0 : 1),
    lastSeen: now.toISOString(),
  };
}

/** L'élément est-il à réviser aujourd'hui ? */
export function isDue(state: ItemState, now: Date = new Date()): boolean {
  return new Date(state.due).getTime() <= now.getTime();
}

/** Niveau de maîtrise de 0 à 1 (pour colorer le tableau des kanas). */
export function mastery(state: ItemState | undefined): number {
  return state ? state.box / MAX_BOX : 0;
}
