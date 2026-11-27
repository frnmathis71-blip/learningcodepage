/**
 * Schémas du contenu (validés avec Zod au moment du build).
 *
 * Si un fichier de cours ou d'exercice est mal rempli (champ manquant, type
 * incorrect), le build échoue avec un message précis : on ne peut pas mettre
 * en ligne un contenu cassé. Les types TypeScript sont DÉDUITS des schémas
 * (z.infer) : une seule source de vérité.
 */
import { z } from 'zod';

export const languageSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  description: z.string(),
  /** Identifiant du runner (voir src/runners/registry.ts). */
  runner: z.string(),
  /** Langage Monaco pour la coloration (typescript, python, php, sql…). */
  editorLanguage: z.string(),
  /** Extension des fichiers d'exercice : starter.<ext>, solution.<ext>, tests.<ext>. */
  fileExtension: z.enum(['ts', 'js']),
  order: z.number().int(),
});

export const lessonFrontMatterSchema = z.object({
  number: z.number().int().positive(),
  title: z.string(),
  chapter: z.string(),
  description: z.string(),
  concepts: z.array(z.string()).default([]),
  /** Slugs des leçons à terminer avant (déblocage progressif). */
  requires: z.array(z.string()).default([]),
  estimatedMinutes: z.number().int().positive(),
});

export const validationRuleSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('compile-ok') }),
  z.object({ kind: z.literal('compile-error'), codes: z.array(z.number().int()).min(1) }),
  z.object({ kind: z.literal('runtime') }),
  z.object({ kind: z.literal('forbid'), patterns: z.array(z.enum(['any', 'as', '!', 'ts-ignore'])).min(1) }),
]);

export const exerciseFileSchema = z.object({
  number: z.number().int().positive(),
  title: z.string(),
  type: z.enum(['exercise', 'recap']).default('exercise'),
  /** Mise en situation (Markdown). */
  story: z.string(),
  /** Énoncé (Markdown). */
  instructions: z.string(),
  validation: z.array(validationRuleSchema).min(1),
  hints: z.array(z.string()).min(1).max(3),
  /** Nombre de tentatives avant de pouvoir afficher la solution. */
  solutionAfterAttempts: z.number().int().min(0).default(3),
  /** Explications affichées avec la solution (Markdown). */
  solutionNotes: z.string(),
  timeoutMs: z.number().int().min(100).max(10000).default(3000),
});

export type LanguageMeta = z.infer<typeof languageSchema>;
export type LessonFrontMatter = z.infer<typeof lessonFrontMatterSchema>;
export type ExerciseFile = z.infer<typeof exerciseFileSchema>;
