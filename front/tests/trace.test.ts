/** Tests de la vérification des tracés, sur les vraies données KanjiVG. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { checkStroke, resample, TOLERANCE, type Point } from '../src/engines/trace/match';

const traits = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../content/langues/japonais/data/traits.json'), 'utf8')) as {
  strokes: Record<string, { d: string; points: Point[] }[]>;
};
const model = (ch: string): Point[][] => traits.strokes[ch]!.map((s) => s.points);

/** Ajoute un « tremblement » régulier pour simuler une main humaine. */
const wobble = (pts: Point[], amp: number): Point[] => pts.map(([x, y], i) => [x + Math.sin(i * 1.7) * amp, y + Math.cos(i * 2.3) * amp]);

describe('checkStroke', () => {
  test('chaque trait modèle, même tremblé, est accepté (toutes les lignes)', () => {
    for (const [ch, strokes] of Object.entries(traits.strokes)) {
      const m = model(ch);
      strokes.forEach((_, i) => {
        const v = checkStroke(wobble(m[i]!, 3), m, i, TOLERANCE.guided);
        expect(v.ok, `${ch}, trait ${i + 1}`).toBe(true);
      });
    }
  });

  test('un trait tracé à l’envers est signalé', () => {
    const m = model('あ');
    expect(checkStroke([...m[1]!].reverse(), m, 1, TOLERANCE.guided)).toMatchObject({ ok: false, reason: 'reversed' });
  });

  test('commencer par le 3e trait est une erreur d’ordre', () => {
    const m = model('あ');
    expect(checkStroke(m[2]!, m, 0, TOLERANCE.guided)).toMatchObject({ ok: false, reason: 'wrong-order' });
  });

  test('un trait au mauvais endroit est refusé', () => {
    const m = model('い');
    const shifted = m[0]!.map(([x, y]) => [x + 45, y] as Point); // déplacé vers la droite
    expect(checkStroke(shifted, m, 0, TOLERANCE.guided).ok).toBe(false);
  });

  test('un simple clic n’est pas un trait', () => {
    const m = model('う');
    expect(checkStroke([[50, 50]], m, 0, TOLERANCE.guided)).toMatchObject({ ok: false, reason: 'too-short' });
  });

  test('resample renvoie toujours le bon nombre de points', () => {
    expect(resample([[0, 0], [10, 0]], 24)).toHaveLength(24);
    expect(resample([[0, 0], [10, 0], [10, 10]], 5)[2]).toEqual([10, 0]);
  });
});
