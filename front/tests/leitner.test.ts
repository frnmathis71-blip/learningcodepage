/** Tests de la révision espacée (src/lib/leitner.ts). */
import { describe, expect, test } from 'vitest';
import { isDue, review } from '../src/lib/leitner';

const now = new Date('2026-12-01T10:00:00Z');
const days = (iso: string) => Math.round((new Date(iso).getTime() - now.getTime()) / 86400000);

describe('Leitner', () => {
  test('un nouvel élément réussi passe en boîte 1, à revoir aujourd’hui', () => {
    const s = review(undefined, true, now);
    expect(s.box).toBe(1);
    expect(days(s.due)).toBe(0);
  });

  test('chaque réussite LE JOUR PRÉVU allonge l’intervalle', () => {
    let s = review(undefined, true, now);
    const intervals = [];
    for (let i = 0; i < 6; i++) {
      s = review(s, true, new Date(s.due)); // on révise exactement à l'échéance
      intervals.push(Math.round((new Date(s.due).getTime() - new Date(s.lastSeen).getTime()) / 86400000));
    }
    expect(intervals).toEqual([1, 3, 7, 16, 35, 35]);
  });

  test('réussir plusieurs fois dans la même séance ne fait pas sauter les boîtes', () => {
    let s = review(undefined, true, now); // boîte 1, à revoir aujourd'hui
    s = review(s, true, now); // boîte 2, à revoir demain
    s = review(s, true, now);
    s = review(s, true, now);
    expect(s.box).toBe(2);
    expect(s.correct).toBe(4);
  });

  test('une erreur renvoie en boîte 1, ou 2 si l’élément était bien maîtrisé', () => {
    const weak = review(review(undefined, true, now), false, now);
    expect(weak.box).toBe(1);
    let strong = review(undefined, true, now);
    for (let i = 0; i < 4; i++) strong = review(strong, true, new Date(strong.due));
    expect(review(strong, false, now).box).toBe(2);
  });

  test('isDue', () => {
    const s = review(review(undefined, true, now), true, now); // dans 1 jour
    expect(isDue(s, now)).toBe(false);
    expect(isDue(s, new Date(now.getTime() + 2 * 86400000))).toBe(true);
  });
});
