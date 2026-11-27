/**
 * Accès au contenu généré par le plugin (voir build/content-plugin.ts).
 */
import { languages, lessonLoaders } from 'virtual:lc-content';
import type { LanguageData, LessonData } from '../../build/content-loader';

export type { LanguageData, LessonData, LessonSummary, ExerciseData } from '../../build/content-loader';

export function getLanguages(): LanguageData[] {
  return languages;
}

export function getLanguage(id: string): LanguageData | undefined {
  return languages.find((l) => l.meta.id === id);
}

export async function loadLesson(language: string, slug: string): Promise<LessonData | null> {
  const loader = lessonLoaders[`${language}/${slug}`];
  return loader ? (await loader()).default : null;
}
