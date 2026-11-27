/// <reference types="vite/client" />

// Types des modules virtuels créés par build/content-plugin.ts.
declare module 'virtual:lc-content' {
  import type { LanguageData, LessonData } from '../build/content-loader';
  export const languages: LanguageData[];
  export const lessonLoaders: Record<string, () => Promise<{ default: LessonData }>>;
}
