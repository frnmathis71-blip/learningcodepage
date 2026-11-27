/** Tests du générateur de questions (src/engines/generate.ts). */
import { describe, expect, test } from 'vitest';
import type { Kana } from '../src/lib/content';
import { buildQcm, distractorsFor, isAccepted, normalizeAnswer, pickSequence } from '../src/engines/generate';

const k = (romaji: string, char: string, similar: string[] = [], accept?: string[]): Kana => ({
  id: `ja.h.${romaji}`,
  char,
  romaji,
  script: 'hiragana',
  row: 'x',
  kind: 'base',
  order: 1,
  strokes: 1,
  similar: similar.map((s) => `ja.h.${s}`),
  ...(accept ? { accept } : {}),
});

const kana = [k('a', 'あ', ['o', 'me']), k('i', 'い'), k('u', 'う'), k('e', 'え'), k('o', 'お', ['a']), k('me', 'め', ['a']), k('shi', 'し', [], ['shi', 'si'])];
const fixed = () => 0.42;

describe('normalizeAnswer', () => {
  test('ignore majuscules, espaces et macrons', () => {
    expect(normalizeAnswer('  Tōkyō ')).toBe('toukyou');
    expect(normalizeAnswer("ka n'i")).toBe('kani');
  });
});

describe('pickSequence', () => {
  test('ne propose jamais deux fois de suite le même élément', () => {
    let s = 7;
    const rng = () => ((s = (s * 48271) % 2147483647) / 2147483647);
    const seq = pickSequence(['a', 'b', 'c'], 30, rng);
    expect(seq).toHaveLength(30);
    seq.forEach((x, i) => i > 0 && expect(x).not.toBe(seq[i - 1]));
  });
});

describe('QCM', () => {
  test('les mauvaises réponses sont d’abord les caractères qui se ressemblent', () => {
    const d = distractorsFor(kana[0]!, [], kana, (x) => x.romaji, 2, fixed);
    expect(d.map((x) => x.romaji).sort()).toEqual(['me', 'o']);
  });

  test('4 choix distincts, la bonne réponse est au bon index', () => {
    const qs = buildQcm(
      { type: 'qcm', generate: { items: ['ja.h.a', 'ja.h.i'], ask: 'kana', count: 6, review: 0 } },
      { kana, words: [], reviewItems: [], traits: {} },
      Math.random,
    );
    expect(qs).toHaveLength(6);
    for (const q of qs) {
      expect(new Set(q.choices).size).toBe(4);
      const target = kana.find((x) => x.char === q.prompt)!;
      expect(q.choices[q.answer]).toBe(target.romaji);
    }
  });
});

describe('saisie', () => {
  test('accepte les variantes (si/shi)', () => {
    const q = { kind: 'input' as const, prompt: 'し', promptIsJapanese: true, accept: ['shi', 'si'], expected: 'shi' };
    expect(isAccepted(q, 'SI')).toBe(true);
    expect(isAccepted(q, 'chi')).toBe(false);
  });
});
