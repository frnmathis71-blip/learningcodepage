/// <reference types="vite/client" />

// Types des modules virtuels créés par build/content-plugin.ts.
declare module 'virtual:lc-content' {
  import type { CategoryData, LessonData } from '../build/content-loader';
  export const categories: CategoryData[];
  export const lessonLoaders: Record<string, () => Promise<{ default: LessonData }>>;
}
