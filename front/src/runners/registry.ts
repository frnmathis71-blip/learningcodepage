/**
 * Registre des runners : associe un identifiant de langage (champ `runner`
 * de content/<langage>/language.yaml) au module qui sait l'exécuter.
 *
 * Chaque runner est chargé à la demande avec import() : le moteur Python
 * (Pyodide, ~10 Mo) ne sera jamais téléchargé par quelqu'un qui fait du TS.
 */
import type { LanguageRunner } from './core/types';

const loaders: Record<string, () => Promise<LanguageRunner>> = {
  typescript: () => import('./typescript/runner').then((m) => m.typescriptRunner),
  // JavaScript réutilise le runner TypeScript (même compilateur, sans vérification de types).
  javascript: () => import('./typescript/runner').then((m) => m.javascriptRunner),
  sql: () => import('./sql/runner').then((m) => m.sqlRunner),
  // python: () => import('./python/runner').then((m) => m.pythonRunner),
};

export async function getRunner(id: string): Promise<LanguageRunner> {
  const load = loaders[id];
  if (!load) throw new Error(`Aucun runner pour le langage « ${id} »`);
  return load();
}
