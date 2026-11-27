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
import type { ExerciseData, Kana, StepFile, Stroke, WordData } from '../lib/content';
import type { ItemState } from '../lib/leitner';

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

/** Dessiner un caractère (moteur de tracé). */
export interface TraceQuestion {
  kind: 'trace';
  char: string;
  romaji: string;
  strokes: Stroke[];
  /** Modèle affiché en transparence (découverte) ou case vide (tracé libre). */
  guided: boolean;
  itemId: string;
  explanation?: string;
}

export type Question = ChoiceQuestion | InputQuestion | TraceQuestion;

/** Statistiques de l'élève par élément (révision espacée), pour pondérer la révision. */
export type ItemStats = Record<string, ItemState>;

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
      // じ et ぢ se lisent tous deux « ji » : jamais deux bonnes réponses possibles.
      if (k.romaji === target.romaji) continue;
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

/**
 * Poids d'un élément pour la révision : plus on le rate, plus il revient.
 *   1 (base) + 4 × taux d'erreur + 1 s'il est à réviser aujourd'hui.
 */
export function reviewWeight(state: ItemState | undefined, now = Date.now()): number {
  if (!state) return 1;
  const errorRate = state.wrong / (state.correct + state.wrong || 1);
  const due = new Date(state.due).getTime() <= now ? 1 : 0;
  return 1 + 4 * errorRate + due;
}

/** Tirage pondéré (avec remise, sans répéter deux fois de suite le même). */
export function pickWeighted<T>(items: readonly T[], weight: (x: T) => number, count: number, rng: Rng): T[] {
  const out: T[] = [];
  if (items.length === 0) return out;
  for (let n = 0; n < count; n++) {
    const candidates = items.length > 1 ? items.filter((x) => x !== out[out.length - 1]) : items;
    const total = candidates.reduce((sum, x) => sum + weight(x), 0);
    let r = rng() * total;
    const chosen = candidates.find((x) => (r -= weight(x)) < 0) ?? candidates[candidates.length - 1]!;
    out.push(chosen);
  }
  return out;
}

/**
 * Éléments interrogés : `count` sur ceux de l'étape + `review` sur les leçons
 * précédentes, choisis en priorité parmi ceux que l'élève rate le plus.
 */
function targetsFor(items: string[], count: number, review: number, data: Data, rng: Rng, stats: ItemStats): Kana[] {
  const main = pickSequence(itemsOf(items, data), count, rng);
  const previous = itemsOf(data.reviewItems, data);
  const extra = review > 0 ? pickWeighted(previous, (k) => reviewWeight(stats[k.id]), review, rng) : [];
  // Les questions de révision sont réparties au hasard parmi les autres.
  return extra.length ? shuffle([...main, ...extra], rng) : main;
}

export function buildQcm(step: Extract<StepFile, { type: 'qcm' }>, data: Data | null, rng: Rng, stats: ItemStats = {}): ChoiceQuestion[] {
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
  return targetsFor(gen.items, gen.count, gen.review, data, rng, stats).map((target) => kanaChoice(target, gen.ask === 'kana', pool, data, rng));
}

/** Une question QCM sur un caractère : afficher le caractère (askKana) ou sa lecture. */
function kanaChoice(target: Kana, askKana: boolean, pool: Kana[], data: Data, rng: Rng): ChoiceQuestion {
  const show = (k: Kana): string => (askKana ? k.romaji : k.char);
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
}

function kanaInput(k: Kana): InputQuestion {
  return {
    kind: 'input',
    prompt: k.char,
    promptIsJapanese: true,
    accept: acceptedReadings(k),
    expected: k.romaji,
    itemId: k.id,
    ...(k.mnemonic ? { explanation: k.mnemonic } : {}),
  };
}

// ─── Saisie ──────────────────────────────────────────────────────────────────

export function buildInput(step: Extract<StepFile, { type: 'saisie' }>, data: Data | null, rng: Rng, stats: ItemStats = {}): InputQuestion[] {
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
  const gen = step.generate;
  return targetsFor(gen.items, gen.count, gen.review, data, rng, stats).map(kanaInput);
}

// ─── Tracé ───────────────────────────────────────────────────────────────────

/**
 * Découverte guidée : chaque caractère `repeat` fois de suite, dans l'ordre de
 * la leçon. Tracé libre : dans le désordre.
 */
export function buildTrace(step: Extract<StepFile, { type: 'trace' }>, data: Data | null, rng: Rng): TraceQuestion[] {
  if (!data) return [];
  const kana = itemsOf(step.items, data);
  const ordered = step.mode === 'guided' ? kana.flatMap((k) => Array<Kana>(step.repeat).fill(k)) : pickSequence(kana, kana.length * step.repeat, rng);
  return ordered.map((k) => ({
    kind: 'trace',
    char: k.char,
    romaji: k.romaji,
    strokes: data.traits[k.char] ?? [],
    guided: step.mode === 'guided',
    itemId: k.id,
    ...(k.mnemonic ? { explanation: k.mnemonic } : {}),
  }));
}

// ─── Test de maîtrise ────────────────────────────────────────────────────────

/**
 * 20 questions (par défaut) mélangeant QCM caractère → romaji, QCM romaji →
 * caractère et saisie, dont `review` sur les leçons précédentes (pondérées).
 */
export function buildTest(step: Extract<StepFile, { type: 'test' }>, data: Data | null, rng: Rng, stats: ItemStats = {}): Question[] {
  if (!data) return [];
  const pool = itemsOf(step.items, data);
  const targets = targetsFor(step.items, step.count - step.review, step.review, data, rng, stats);
  return targets.map((k, i) => {
    switch (i % 3) {
      case 0:
        return kanaChoice(k, true, pool, data, rng);
      case 1:
        return kanaChoice(k, false, pool, data, rng);
      default:
        return kanaInput(k);
    }
  });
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
export function buildQuestions(step: StepFile, data: Data | null, rng: Rng = Math.random, stats: ItemStats = {}): Question[] {
  switch (step.type) {
    case 'qcm':
      return buildQcm(step, data, rng, stats);
    case 'saisie':
      return buildInput(step, data, rng, stats);
    case 'lecture':
      return buildReading(step, data, rng);
    case 'trace':
      return buildTrace(step, data, rng);
    case 'test':
      return buildTest(step, data, rng, stats);
    case 'code':
      return [];
  }
}

/**
 * Entraînement ciblé après un test raté : pour chaque caractère raté, un QCM
 * caractère → romaji, un QCM inverse et une saisie.
 */
export function buildDrill(itemIds: string[], data: Data | null, rng: Rng = Math.random): Question[] {
  if (!data) return [];
  const kana = itemsOf([...new Set(itemIds)], data);
  return shuffle(
    kana.flatMap((k) => [kanaChoice(k, true, kana, data, rng), kanaChoice(k, false, kana, data, rng), kanaInput(k)]),
    rng,
  );
}

/** Une réponse tapée est-elle correcte ? */
export function isAccepted(q: InputQuestion, given: string): boolean {
  return q.accept.includes(normalizeAnswer(given));
}
