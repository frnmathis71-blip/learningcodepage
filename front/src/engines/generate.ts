/**
 * Génération des questions d'un exercice à partir des données.
 *
 * Fonctions PURES : elles reçoivent l'étape, les données et un générateur
 * aléatoire, et renvoient une liste de questions. Aucune dépendance au
 * navigateur : elles sont testées dans Node (tests/generate.test.ts), et on
 * peut leur passer un aléatoire « fixe » pour obtenir toujours le même résultat.
 *
 * Les questions sont tirées à chaque tentative : refaire un exercice ne
 * donne jamais exactement la même série.
 */
import type { ExerciseData, Kana, StepFile, WordData } from '../lib/content';

/** Fonction qui renvoie un nombre dans [0, 1[, comme Math.random. */
export type Rng = () => number;

export interface ChoiceQuestion {
  kind: 'choice';
  prompt: string;
  /** Le prompt est-il du japonais (grand affichage, police japonaise) ? */
  promptIsJapanese: boolean;
  choices: string[];
  choicesAreJapanese: boolean;
  /** Index de la bonne réponse dans choices. */
  answer: number;
  /** Élément concerné (pour la révision espacée), ex. ja.h.a. */
  itemId?: string;
  explanation?: string;
}

export interface InputQuestion {
  kind: 'input';
  prompt: string;
  promptIsJapanese: boolean;
  /** Réponses acceptées (déjà normalisées). */
  accept: string[];
  /** Réponse affichée en cas d'erreur. */
  expected: string;
  itemId?: string;
  explanation?: string;
}

export type Question = ChoiceQuestion | InputQuestion;

type Data = NonNullable<ExerciseData['data']>;

// ─── Outils ──────────────────────────────────────────────────────────────────

/** Mélange de Fisher-Yates : chaque ordre a la même probabilité. */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Tire `count` éléments en parcourant la liste mélangée, plusieurs fois si
 * besoin, sans jamais proposer deux fois de suite le même.
 */
export function pickSequence<T>(items: readonly T[], count: number, rng: Rng): T[] {
  const out: T[] = [];
  while (out.length < count && items.length > 0) {
    let round = shuffle(items, rng);
    if (round.length > 1 && round[0] === out[out.length - 1]) round = [...round.slice(1), round[0]!];
    out.push(...round.slice(0, count - out.length));
  }
  return out;
}

/**
 * Normalise une réponse tapée : minuscules, sans espaces ni apostrophes, et
 * voyelles longues Hepburn (ā, ū…) écrites en double (aa, uu).
 */
export function normalizeAnswer(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[āâ]/g, 'aa')
    .replace(/[īî]/g, 'ii')
    .replace(/[ūû]/g, 'uu')
    .replace(/[ēê]/g, 'ee')
    .replace(/[ōô]/g, 'ou')
    .replace(/[\s'’-]/g, '');
}

const acceptedReadings = (k: Kana): string[] => [...new Set([k.romaji, ...(k.accept ?? [])].map(normalizeAnswer))];

// ─── QCM ─────────────────────────────────────────────────────────────────────

/**
 * Mauvaises réponses d'un QCM sur un caractère : d'abord les caractères qui
 * lui RESSEMBLENT (champ similar), puis ceux de l'exercice, puis n'importe
 * lequel du même syllabaire. Jamais deux fois la même réponse affichée.
 */
export function distractorsFor(target: Kana, pool: Kana[], all: Kana[], show: (k: Kana) => string, n: number, rng: Rng): Kana[] {
  const byId = new Map(all.map((k) => [k.id, k]));
  const seen = new Set([show(target)]);
  const out: Kana[] = [];
  const take = (list: Kana[]): void => {
    for (const k of list) {
      if (out.length >= n) return;
      const label = show(k);
      if (seen.has(label)) continue;
      seen.add(label);
      out.push(k);
    }
  };
  take(shuffle(target.similar.map((id) => byId.get(id)).filter((k): k is Kana => k !== undefined), rng));
  take(shuffle(pool, rng));
  take(shuffle(all.filter((k) => k.script === target.script), rng));
  return out;
}

function itemsOf(ids: string[], data: Data): Kana[] {
  const byId = new Map(data.kana.map((k) => [k.id, k]));
  return ids.map((id) => byId.get(id)).filter((k): k is Kana => k !== undefined);
}

/** Éléments interrogés : ceux de l'étape + quelques-uns des leçons précédentes. */
function targetsFor(gen: NonNullable<Extract<StepFile, { type: 'qcm' }>['generate']>, data: Data, rng: Rng): Kana[] {
  const main = pickSequence(itemsOf(gen.items, data), gen.count, rng);
  const review = gen.review > 0 ? pickSequence(itemsOf(data.reviewItems, data), gen.review, rng) : [];
  // Les questions de révision sont réparties au hasard parmi les autres.
  return review.length ? shuffle([...main, ...review], rng) : main;
}

export function buildQcm(step: Extract<StepFile, { type: 'qcm' }>, data: Data | null, rng: Rng): ChoiceQuestion[] {
  if (step.questions) {
    // Questions écrites à la main : on mélange l'ordre des questions ET des choix.
    return shuffle(step.questions, rng).map((q) => {
      const order = shuffle(q.choices.map((_, i) => i), rng);
      return {
        kind: 'choice',
        prompt: q.prompt,
        promptIsJapanese: false,
        choices: order.map((i) => q.choices[i]!),
        choicesAreJapanese: false,
        answer: order.indexOf(q.answer),
        ...(q.item ? { itemId: q.item } : {}),
        ...(q.explanation ? { explanation: q.explanation } : {}),
      };
    });
  }
  if (!step.generate || !data) return [];
  const gen = step.generate;
  const pool = itemsOf(gen.items, data);
  const askKana = gen.ask === 'kana';
  // On affiche le caractère et on choisit la lecture, ou l'inverse.
  const show = (k: Kana): string => (askKana ? k.romaji : k.char);
  return targetsFor(gen, data, rng).map((target): ChoiceQuestion => {
    const choices = shuffle([target, ...distractorsFor(target, pool, data.kana, show, 3, rng)], rng);
    return {
      kind: 'choice',
      prompt: askKana ? target.char : target.romaji,
      promptIsJapanese: askKana,
      choices: choices.map(show),
      choicesAreJapanese: !askKana,
      answer: choices.indexOf(target),
      itemId: target.id,
      ...(target.mnemonic ? { explanation: target.mnemonic } : {}),
    };
  });
}

// ─── Saisie ──────────────────────────────────────────────────────────────────

export function buildInput(step: Extract<StepFile, { type: 'saisie' }>, data: Data | null, rng: Rng): InputQuestion[] {
  if (step.questions) {
    return shuffle(step.questions, rng).map((q) => ({
      kind: 'input',
      prompt: q.prompt,
      promptIsJapanese: false,
      accept: q.accept.map(normalizeAnswer),
      expected: q.accept[0]!,
      ...(q.item ? { itemId: q.item } : {}),
      ...(q.explanation ? { explanation: q.explanation } : {}),
    }));
  }
  if (!step.generate || !data) return [];
  return targetsFor(step.generate, data, rng).map((k) => ({
    kind: 'input',
    prompt: k.char,
    promptIsJapanese: true,
    accept: acceptedReadings(k),
    expected: k.romaji,
    itemId: k.id,
    ...(k.mnemonic ? { explanation: k.mnemonic } : {}),
  }));
}

// ─── Lecture de mots ─────────────────────────────────────────────────────────

export function buildReading(step: Extract<StepFile, { type: 'lecture' }>, data: Data | null, rng: Rng): InputQuestion[] {
  if (!data) return [];
  const byId = new Map(data.words.map((w) => [w.id, w]));
  const words = step.words.map((id) => byId.get(id)).filter((w): w is WordData => w !== undefined);
  return pickSequence(words, step.count ?? words.length, rng).map((w) => ({
    kind: 'input',
    prompt: w.kana,
    promptIsJapanese: true,
    accept: [...new Set([w.romaji, ...(w.accept ?? [])].map(normalizeAnswer))],
    expected: w.romaji,
    itemId: `ja.word.${w.id}`,
    explanation: `${w.kana} (${w.romaji}) signifie « ${w.meaning} ».`,
  }));
}

/** Questions d'une étape, quel que soit son type (sauf « code »). */
export function buildQuestions(step: StepFile, data: Data | null, rng: Rng = Math.random): Question[] {
  switch (step.type) {
    case 'qcm':
      return buildQcm(step, data, rng);
    case 'saisie':
      return buildInput(step, data, rng);
    case 'lecture':
      return buildReading(step, data, rng);
    case 'code':
      return [];
  }
}

/** Une réponse tapée est-elle correcte ? */
export function isAccepted(q: InputQuestion, given: string): boolean {
  return q.accept.includes(normalizeAnswer(given));
}
