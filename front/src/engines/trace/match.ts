/**
 * Vérification d'un trait dessiné par l'élève (fonctions pures, testées).
 *
 * Principe : on « rééchantillonne » le trait de l'élève en N points
 * régulièrement espacés (comme le trait modèle de KanjiVG), puis on calcule
 * la distance moyenne entre les points correspondants :
 *   - petite distance               → bon trait, bon sens ;
 *   - petite distance À L'ENVERS    → bon trait, mais tracé dans le mauvais sens ;
 *   - proche d'un trait SUIVANT     → mauvais ordre ;
 *   - sinon                         → trait mal placé ou mal formé.
 * Les coordonnées sont celles de KanjiVG : une boîte de 109 × 109.
 */
export type Point = [number, number];

export type StrokeVerdict =
  | { ok: true; distance: number }
  | { ok: false; reason: 'too-short' | 'reversed' | 'wrong-order' | 'wrong-shape'; distance: number };

export const SAMPLES = 24;

/** Tolérance (distance moyenne maximale, en unités de la boîte de 109). */
export const TOLERANCE = { guided: 15, free: 20 } as const;

export function pathLength(points: Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]);
  return total;
}

/** N points régulièrement espacés le long d'une ligne brisée. */
export function resample(points: Point[], n = SAMPLES): Point[] {
  if (points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: n }, () => points[0]!);
  const total = pathLength(points);
  if (total === 0) return Array.from({ length: n }, () => points[0]!);
  const step = total / (n - 1);
  const out: Point[] = [points[0]!];
  let carried = 0; // distance parcourue depuis le dernier point émis
  for (let i = 1; i < points.length && out.length < n; i++) {
    let [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    let seg = Math.hypot(bx - ax, by - ay);
    while (carried + seg >= step && out.length < n) {
      const t = (step - carried) / seg;
      ax = ax + (bx - ax) * t;
      ay = ay + (by - ay) * t;
      out.push([ax, ay]);
      seg = Math.hypot(bx - ax, by - ay);
      carried = 0;
    }
    carried += seg;
  }
  while (out.length < n) out.push(points[points.length - 1]!);
  return out;
}

export function meanDistance(a: Point[], b: Point[]): number {
  const n = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < n; i++) sum += Math.hypot(a[i]![0] - b[i]![0], a[i]![1] - b[i]![1]);
  return sum / n;
}

/**
 * Compare le trait dessiné au trait n°`index` du modèle.
 * @param drawn    points du trait de l'élève (coordonnées 0–109)
 * @param model    points de TOUS les traits du caractère (déjà échantillonnés)
 */
export function checkStroke(drawn: Point[], model: Point[][], index: number, tolerance: number): StrokeVerdict {
  const expected = model[index]!;
  const user = resample(drawn);
  // Un simple « clic » (ou presque) n'est pas un trait.
  if (pathLength(drawn) < Math.min(6, pathLength(expected) * 0.4)) return { ok: false, reason: 'too-short', distance: Infinity };

  const forward = meanDistance(user, expected);
  if (forward <= tolerance) return { ok: true, distance: forward };

  const backward = meanDistance(user, [...expected].reverse());
  if (backward <= tolerance) return { ok: false, reason: 'reversed', distance: backward };

  // Ressemble-t-il à un trait qui vient plus tard ? → l'ordre n'est pas respecté.
  for (let j = index + 1; j < model.length; j++) {
    if (meanDistance(user, model[j]!) <= tolerance) return { ok: false, reason: 'wrong-order', distance: forward };
  }
  return { ok: false, reason: 'wrong-shape', distance: forward };
}

/** Messages affichés à l'élève. */
export const VERDICT_MESSAGES: Record<Exclude<StrokeVerdict, { ok: true }>['reason'], string> = {
  'too-short': 'Trait trop court : dessinez tout le trait, sans lever le doigt.',
  reversed: 'Bon trait, mais dans le mauvais sens : partez de l’autre extrémité.',
  'wrong-order': 'Ce trait vient plus tard : respectez l’ordre des traits.',
  'wrong-shape': 'Ce trait n’est pas au bon endroit ou n’a pas la bonne forme.',
};
