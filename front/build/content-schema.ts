/**
 * Schémas du contenu (validés avec Zod au moment du build).
 *
 * Si un fichier de cours, d'exercice ou de données est mal rempli (champ
 * manquant, type incorrect, référence inconnue), le build échoue avec un
 * message précis : on ne peut pas mettre en ligne un contenu cassé. Les types
 * TypeScript sont DÉDUITS des schémas (z.infer) : une seule source de vérité.
 *
 * Organisation :  content/<catégorie>/category.yaml
 *                 content/<catégorie>/…/<parcours>/track.yaml
 *                 content/<catégorie>/…/<parcours>/<NN-leçon>/lesson.fr.md
 *                 content/<catégorie>/…/<parcours>/<NN-leçon>/exercise/exercise.fr.yaml
 */
import { z } from 'zod';

// ─── Catégories et parcours ──────────────────────────────────────────────────

export const categorySchema = z.object({
  title: z.string(),
  description: z.string(),
  /** Petit symbole affiché sur la carte (texte, pas d'image). */
  icon: z.string(),
  order: z.number().int(),
});

/** Parcours de programmation : quel runner exécute le code. */
const codeTrackSchema = z.object({
  /** Identifiant du runner (voir src/runners/registry.ts). */
  runner: z.string(),
  /** Langage Monaco pour la coloration (typescript, javascript, python…). */
  editorLanguage: z.string(),
  /** Extension des fichiers d'exercice : starter.<ext>, solution.<ext>, tests.<ext>. */
  fileExtension: z.enum(['ts', 'js', 'sql']),
});

/** Parcours de langue : où sont les données, quelle police charger. */
const langueTrackSchema = z.object({
  /** Dossier des données (kana.yaml, mots.yaml…), relatif au track.yaml. */
  data: z.string(),
  font: z.enum(['japanese']).optional(),
  /** Code de langue HTML (attribut lang), ex. "ja". */
  lang: z.string(),
});

export const trackSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('code'), title: z.string(), description: z.string(), order: z.number().int(), code: codeTrackSchema }),
  z.object({ kind: z.literal('langue'), title: z.string(), description: z.string(), order: z.number().int(), langue: langueTrackSchema }),
]);

// ─── Leçon ───────────────────────────────────────────────────────────────────

export const lessonFrontMatterSchema = z.object({
  number: z.number().int().positive(),
  title: z.string(),
  chapter: z.string(),
  description: z.string(),
  /** Notions abordées (programmation), pour la révision espacée. */
  concepts: z.array(z.string()).default([]),
  /** Éléments de données introduits par cette leçon (langues), ex. ja.h.a. */
  items: z.array(z.string()).default([]),
  /** Slugs des leçons à terminer avant (déblocage progressif). */
  requires: z.array(z.string()).default([]),
  estimatedMinutes: z.number().int().positive(),
});

// ─── Étapes d'exercice (une par moteur) ──────────────────────────────────────

export const validationRuleSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('compile-ok') }),
  z.object({ kind: z.literal('compile-error'), codes: z.array(z.number().int()).min(1) }),
  z.object({ kind: z.literal('runtime') }),
  z.object({ kind: z.literal('forbid'), patterns: z.array(z.enum(['any', 'as', '!', 'ts-ignore', 'boucles'])).min(1) }),
]);

/** Génération automatique de questions à partir des données. */
const generateSchema = z.object({
  /** Éléments interrogés (ex. ja.h.a). */
  items: z.array(z.string()).min(1),
  /** Ce qui est affiché : le caractère ou sa lecture. */
  ask: z.enum(['kana', 'romaji']).default('kana'),
  /** Nombre de questions. */
  count: z.number().int().positive().default(10),
  /** Nombre de questions supplémentaires sur les éléments des leçons précédentes
   *  (choisis en priorité parmi ceux que l'élève rate le plus). */
  review: z.number().int().min(0).default(0),
});

/** Question écrite à la main (QCM). */
const manualQcmSchema = z.object({
  prompt: z.string(),
  choices: z.array(z.string()).min(2).max(6),
  /** Index (à partir de 0) de la bonne réponse dans choices. */
  answer: z.number().int().min(0),
  explanation: z.string().optional(),
  /** Élément de révision associé (facultatif), ex. ja.concept.katakana. */
  item: z.string().optional(),
});

/** Question écrite à la main (saisie). */
const manualInputSchema = z.object({
  prompt: z.string(),
  accept: z.array(z.string()).min(1),
  explanation: z.string().optional(),
  item: z.string().optional(),
});

export const stepSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('code'),
    timeoutMs: z.number().int().min(100).max(10000).default(3000),
    /** script (défaut) | module (import/export entre fichiers) | dom (vraie page HTML). */
    mode: z.enum(['script', 'module', 'dom']).default('script'),
    validation: z.array(validationRuleSchema).min(1),
    /** SQL : base de départ partagée, fichier data/<nom>.sql du parcours. */
    database: z.string().regex(/^[a-z0-9-]+$/).optional(),
  }),
  z.object({
    type: z.literal('qcm'),
    title: z.string().optional(),
    questions: z.array(manualQcmSchema).optional(),
    generate: generateSchema.optional(),
  }),
  z.object({
    type: z.literal('saisie'),
    title: z.string().optional(),
    questions: z.array(manualInputSchema).optional(),
    generate: generateSchema.optional(),
  }),
  z.object({
    type: z.literal('trace'),
    title: z.string().optional(),
    /** guided : modèle en transparence ; free : case vide. */
    mode: z.enum(['guided', 'free']),
    items: z.array(z.string()).min(1),
    /** Nombre de fois que chaque caractère est tracé. */
    repeat: z.number().int().min(1).max(5).default(1),
  }),
  z.object({
    /** Test de maîtrise : questions mélangées, seuil élevé, débloque la leçon suivante. */
    type: z.literal('test'),
    title: z.string().optional(),
    items: z.array(z.string()).min(1),
    count: z.number().int().positive().default(20),
    /** Dont questions sur les leçons précédentes (pondérées par les erreurs). */
    review: z.number().int().min(0).default(6),
    passScore: z.number().min(0).max(1).default(0.9),
  }),
  z.object({
    type: z.literal('lecture'),
    title: z.string().optional(),
    /** Identifiants de mots (data/mots.yaml). */
    words: z.array(z.string()).min(1),
    count: z.number().int().positive().optional(),
  }),
]);

export const exerciseFileSchema = z.object({
  number: z.number().int().positive(),
  title: z.string(),
  type: z.enum(['exercise', 'recap']).default('exercise'),
  /** Mise en situation (Markdown). */
  story: z.string(),
  /** Énoncé (Markdown). */
  instructions: z.string().default(''),
  steps: z.array(stepSchema).min(1),
  hints: z.array(z.string()).min(1).max(3),
  /** Nombre de tentatives avant de pouvoir afficher la solution. */
  solutionAfterAttempts: z.number().int().min(0).default(3),
  /** Explications affichées avec la solution (Markdown). */
  solutionNotes: z.string().default(''),
  /** Score minimal (0 à 1) pour réussir un exercice à questions. */
  passScore: z.number().min(0).max(1).default(0.8),
});

// ─── Données de langue ───────────────────────────────────────────────────────

export const kanaSchema = z.object({
  id: z.string().regex(/^ja\.[hk]\.[a-z]+$/),
  char: z.string().min(1).max(2),
  script: z.enum(['hiragana', 'katakana']),
  romaji: z.string(),
  accept: z.array(z.string()).optional(),
  row: z.string(),
  kind: z.enum(['base', 'dakuten', 'handakuten', 'yoon', 'small']),
  order: z.number().int().positive(),
  strokes: z.number().int().positive(),
  similar: z.array(z.string()).default([]),
  counterpart: z.string().optional(),
  mnemonic: z.string().optional(),
});

export const wordSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kana: z.string(),
  romaji: z.string(),
  accept: z.array(z.string()).optional(),
  meaning: z.string(),
});

export const kanaFileSchema = z.object({ kana: z.array(kanaSchema) });

/** Un trait : chemin SVG + points échantillonnés (KanjiVG, boîte 109 × 109). */
export const strokeSchema = z.object({ d: z.string(), points: z.array(z.tuple([z.number(), z.number()])) });
export const traitsFileSchema = z.object({
  source: z.string(),
  license: z.string(),
  viewBox: z.number(),
  strokes: z.record(z.string(), z.array(strokeSchema)),
});
export const wordsFileSchema = z.object({ words: z.array(wordSchema) });

export type CategoryMeta = z.infer<typeof categorySchema>;
export type TrackFile = z.infer<typeof trackSchema>;
export type LessonFrontMatter = z.infer<typeof lessonFrontMatterSchema>;
export type ExerciseFile = z.infer<typeof exerciseFileSchema>;
export type StepFile = z.infer<typeof stepSchema>;
export type Kana = z.infer<typeof kanaSchema>;
export type Word = z.infer<typeof wordSchema>;
export type Stroke = z.infer<typeof strokeSchema>;
