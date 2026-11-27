/**
 * Stockage local (localStorage), seule couche autorisée à y accéder.
 *
 * - Clés préfixées et versionnées ("lc:v1:") : si le format change, on
 *   passera à v2 sans lire de vieilles données incompatibles.
 * - Chaque accès est protégé par try/catch : en navigation privée ou si le
 *   stockage est plein, le site continue de fonctionner (sans sauvegarde).
 * - À l'étape 3, cette couche enverra AUSSI les données à l'API quand
 *   l'élève sera connecté : les composants n'auront rien à changer.
 */
const PREFIX = 'lc:v1:';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* stockage indisponible : on ignore */
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* idem */
  }
}

// ─── Code en cours ───────────────────────────────────────────────────────────

const codeKey = (language: string, slug: string): string => `code:${language}/${slug}`;

export const codeStore = {
  get: (language: string, slug: string): string | null => readJson<string | null>(codeKey(language, slug), null),
  set: (language: string, slug: string, code: string): void => writeJson(codeKey(language, slug), code),
  clear: (language: string, slug: string): void => remove(codeKey(language, slug)),
};

// ─── État d'un exercice ──────────────────────────────────────────────────────

export interface ExerciseState {
  attempts: number;
  hintsShown: number;
  solutionViewed: boolean;
  completedAt: string | null;
}

const EMPTY_STATE: ExerciseState = { attempts: 0, hintsShown: 0, solutionViewed: false, completedAt: null };
const stateKey = (language: string, slug: string): string => `exercise:${language}/${slug}`;

export const exerciseStore = {
  get: (language: string, slug: string): ExerciseState => ({ ...EMPTY_STATE, ...readJson(stateKey(language, slug), EMPTY_STATE) }),
  update(language: string, slug: string, patch: Partial<ExerciseState>): ExerciseState {
    const next = { ...exerciseStore.get(language, slug), ...patch };
    writeJson(stateKey(language, slug), next);
    return next;
  },
};

// ─── Préférences ─────────────────────────────────────────────────────────────

export type Theme = 'light' | 'dark';

export const prefsStore = {
  getTheme: (): Theme | null => {
    // Stocké en texte brut (lu aussi par public/theme-init.js).
    try {
      const v = localStorage.getItem(PREFIX + 'theme');
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  },
  setTheme: (theme: Theme): void => {
    try {
      localStorage.setItem(PREFIX + 'theme', theme);
    } catch {
      /* ignore */
    }
  },
  getSandboxCode: (language: string): string | null => readJson<string | null>(`sandbox:${language}`, null),
  setSandboxCode: (language: string, code: string): void => writeJson(`sandbox:${language}`, code),
  getSandboxLanguage: (): string | null => readJson<string | null>('sandbox-language', null),
  setSandboxLanguage: (language: string): void => writeJson('sandbox-language', language),
};
