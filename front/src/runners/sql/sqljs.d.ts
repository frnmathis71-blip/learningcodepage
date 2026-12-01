/** sql.js n'est pas livré avec ses types : déclaration minimale (voir engine.ts). */
declare module 'sql.js' {
  import type { SqlJs } from './engine';
  export default function initSqlJs(config?: { locateFile?: (file: string) => string }): Promise<SqlJs>;
}
