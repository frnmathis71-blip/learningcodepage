/**
 * Déclarations globales visibles par le code de l'élève.
 *
 * On compile avec `lib: ["es2022"]` SANS la bibliothèque DOM : le code s'exécute
 * dans un Worker isolé, sans page web. Il faut donc déclarer nous-mêmes les
 * quelques globales réellement disponibles (console, timers) ainsi que les
 * fonctions de test `test()` et `expect()` utilisées par les fichiers tests.ts.
 *
 * Ce texte est donné au compilateur du runner ET à Monaco, pour que l'éditeur
 * et la validation voient exactement les mêmes types.
 */
export const AMBIENT_FILE_NAME = '/lc-ambient.d.ts';

export const AMBIENT_DTS = `
interface Console {
  log(...data: unknown[]): void;
  info(...data: unknown[]): void;
  warn(...data: unknown[]): void;
  error(...data: unknown[]): void;
  table(data: unknown): void;
}
declare var console: Console;

declare function setTimeout(handler: (...args: unknown[]) => void, timeout?: number): number;
declare function clearTimeout(id: number | undefined): void;
declare function setInterval(handler: (...args: unknown[]) => void, timeout?: number): number;
declare function clearInterval(id: number | undefined): void;
declare function structuredClone<T>(value: T): T;

/** Assertions disponibles dans les fichiers de tests des exercices. */
interface LcMatchers {
  toBe(expected: unknown): void;
  toEqual(expected: unknown): void;
  toBeTruthy(): void;
  toBeFalsy(): void;
  toBeGreaterThan(n: number): void;
  toBeLessThan(n: number): void;
  toContain(item: unknown): void;
  toHaveLength(n: number): void;
  toThrow(messagePart?: string): void;
  not: Omit<LcMatchers, 'not'>;
}
/** Déclare un test : nom lisible + fonction qui lance des assertions. */
declare function test(name: string, fn: () => void | Promise<void>): void;
declare function expect(actual: unknown): LcMatchers;

/** Outils de tests « au niveau des types » (vérifiés à la compilation). */
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;
`;
