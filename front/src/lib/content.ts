/**
 * Accès au contenu généré par le plugin (voir build/content-plugin.ts).
 */
import { categories, lessonLoaders } from 'virtual:lc-content';
import type { CategoryData, LessonData, TrackData } from '../../build/content-loader';

export type {
  CategoryData,
  ExerciseData,
  Kana,
  LessonData,
  LessonSummary,
  StepFile,
  Stroke,
  TrackData,
  TrackMeta,
  WordData,
} from '../../build/content-loader';

export function getCategories(): CategoryData[] {
  return categories;
}

export function getTracks(): TrackData[] {
  return categories.flatMap((c) => c.tracks);
}

export function getTrack(id: string): TrackData | undefined {
  return getTracks().find((t) => t.meta.id === id);
}

/** Parcours de programmation (pour le bac à sable). */
export function getCodeTracks(): TrackData[] {
  return getTracks().filter((t) => t.meta.kind === 'code');
}

export async function loadLesson(trackId: string, slug: string): Promise<LessonData | null> {
  const loader = lessonLoaders[`${trackId}/${slug}`];
  return loader ? (await loader()).default : null;
}

/** Ce que désigne une URL du contenu. */
export type ContentRoute =
  | { kind: 'category'; category: CategoryData }
  | { kind: 'track'; track: TrackData }
  | { kind: 'lesson'; track: TrackData; slug: string }
  | { kind: 'exercise'; track: TrackData; slug: string }
  | { kind: 'redirect'; to: string }
  | { kind: 'not-found' };

/**
 * Analyse une URL : /langues            → catégorie
 *                   /langues/japonais/kana → parcours (le plus long préfixe connu)
 *                   …/02-voyelles       → cours
 *                   …/02-voyelles/exercice → exercice
 * Les anciennes URL (/typescript/…, avant les catégories) sont redirigées.
 */
export function resolveContentPath(pathname: string): ContentRoute {
  const parts = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { kind: 'not-found' };
  const category = categories.find((c) => c.id === parts[0]);
  if (category && parts.length === 1) return { kind: 'category', category };

  // Parcours dont l'identifiant est le plus long préfixe de l'URL.
  const tracks = getTracks().sort((a, b) => b.meta.id.length - a.meta.id.length);
  const path = parts.join('/');
  const track = tracks.find((t) => path === t.meta.id || path.startsWith(t.meta.id + '/'));
  if (!track) {
    // Ancienne URL : /typescript/... → /programmation/typescript/...
    const legacy = tracks.find((t) => t.meta.id.split('/').slice(1).join('/') === parts[0]);
    return legacy ? { kind: 'redirect', to: '/' + [legacy.meta.id, ...parts.slice(1)].join('/') } : { kind: 'not-found' };
  }
  const rest = parts.slice(track.meta.id.split('/').length);
  if (rest.length === 0) return { kind: 'track', track };
  const slug = rest[0]!;
  if (!track.lessons.some((l) => l.slug === slug)) return { kind: 'not-found' };
  if (rest.length === 1) return { kind: 'lesson', track, slug };
  if (rest.length === 2 && rest[1] === 'exercice') return { kind: 'exercise', track, slug };
  return { kind: 'not-found' };
}
