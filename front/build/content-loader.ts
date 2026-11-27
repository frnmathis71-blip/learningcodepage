/**
 * Lecture du dossier /content (exécuté dans Node, au build ou par les tests).
 *
 * Pour chaque langage : content/<langage>/language.yaml
 * Pour chaque leçon   : content/<langage>/<NN-slug>/lesson.fr.md
 *                       content/<langage>/<NN-slug>/exercise/{exercise.fr.yaml, starter, solution, tests}.<ts|js>
 *
 * Le Markdown est converti en HTML ICI, à la compilation : le navigateur ne
 * télécharge aucune bibliothèque Markdown, et le HTML provient uniquement de
 * fichiers écrits par l'auteur du site (contenu de confiance).
 */
import fs from 'node:fs';
import path from 'node:path';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import php from 'highlight.js/lib/languages/php';
import typescript from 'highlight.js/lib/languages/typescript';
import { Marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import {
  exerciseFileSchema,
  languageSchema,
  lessonFrontMatterSchema,
  type ExerciseFile,
  type LanguageMeta,
  type LessonFrontMatter,
} from './content-schema.ts';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('php', php);

// ─── Types produits (utilisés aussi par le front, en import de type) ─────────

export interface LessonSummary extends LessonFrontMatter {
  language: string;
  slug: string;
  hasExercise: boolean;
  exerciseTitle?: string;
  exerciseType?: ExerciseFile['type'];
}

export interface ExerciseData extends Omit<ExerciseFile, 'story' | 'instructions' | 'solutionNotes'> {
  storyHtml: string;
  instructionsHtml: string;
  solutionNotesHtml: string;
  starter: string;
  solution: string;
  tests: string;
}

export interface LessonData {
  summary: LessonSummary;
  html: string;
  exercise: ExerciseData | null;
}

export interface LanguageData {
  meta: LanguageMeta;
  lessons: LessonSummary[];
}

// ─── Markdown → HTML ─────────────────────────────────────────────────────────

const CALLOUTS: Record<string, { cls: string; title: string }> = {
  NOTE: { cls: 'note', title: 'À retenir' },
  ASTUCE: { cls: 'tip', title: 'Bonne pratique' },
  PIEGE: { cls: 'warning', title: 'Piège courant' },
  JS: { cls: 'compare', title: 'Et en JavaScript ?' },
  PHP: { cls: 'compare', title: 'Comparaison avec PHP' },
  RESUME: { cls: 'summary', title: 'En résumé' },
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const marked = new Marked({
  gfm: true,
  renderer: {
    // Coloration des blocs de code à la compilation.
    code({ text, lang }) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
      const html = language === 'plaintext' ? escapeHtml(text) : hljs.highlight(text, { language }).value;
      return `<pre class="code-block" data-lang="${escapeHtml(lang ?? '')}"><code class="hljs">${html}</code></pre>\n`;
    },
    // Titres avec ancre (id) pour pouvoir y faire un lien.
    heading({ tokens, depth }) {
      const inner = this.parser.parseInline(tokens);
      return `<h${depth} id="${slugify(inner)}">${inner}</h${depth}>\n`;
    },
  },
});

/** Encadrés : un blockquote qui commence par [!PIEGE] devient <aside class="callout …">. */
function applyCallouts(html: string): string {
  return html.replace(
    /<blockquote>\s*<p>\[!([A-Z]+)\]\s*([\s\S]*?)<\/blockquote>/g,
    (match, kind: string, rest: string) => {
      const c = CALLOUTS[kind];
      if (!c) return match;
      return `<aside class="callout callout-${c.cls}"><p class="callout-title">${c.title}</p><p>${rest}</aside>`;
    },
  );
}

export function renderMarkdown(md: string): string {
  return applyCallouts(marked.parse(md, { async: false }));
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

// ─── Lecture des fichiers ────────────────────────────────────────────────────

/** Sépare l'en-tête YAML (entre deux lignes ---) du corps Markdown. */
function splitFrontMatter(raw: string, file: string): { data: unknown; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`${file} : en-tête YAML (---) manquant`);
  return { data: parseYaml(m[1]!), body: m[2]! };
}

function parseWith<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> {
  const r = schema.safeParse(data);
  if (!r.success) {
    const details = r.error.issues.map((i) => `  - ${i.path.join('.') || '(racine)'} : ${i.message}`).join('\n');
    throw new Error(`Contenu invalide dans ${file} :\n${details}`);
  }
  return r.data;
}

const read = (file: string): string => fs.readFileSync(file, 'utf8');
const LESSON_DIR = /^\d{2,3}-[a-z0-9-]+$/;

export function listLanguages(contentDir: string): string[] {
  return fs
    .readdirSync(contentDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(contentDir, d.name, 'language.yaml')))
    .map((d) => d.name);
}

function readLanguageMeta(contentDir: string, language: string): LanguageMeta {
  const langFile = path.join(contentDir, language, 'language.yaml');
  return parseWith(languageSchema, parseYaml(read(langFile)), langFile);
}

export function loadLesson(contentDir: string, language: string, slug: string): LessonData {
  const ext = readLanguageMeta(contentDir, language).fileExtension;
  const dir = path.join(contentDir, language, slug);
  const lessonFile = path.join(dir, 'lesson.fr.md');
  const { data, body } = splitFrontMatter(read(lessonFile), lessonFile);
  const fm = parseWith(lessonFrontMatterSchema, data, lessonFile);

  let exercise: ExerciseData | null = null;
  const exDir = path.join(dir, 'exercise');
  const exFile = path.join(exDir, 'exercise.fr.yaml');
  if (fs.existsSync(exFile)) {
    const ex = parseWith(exerciseFileSchema, parseYaml(read(exFile)), exFile);
    const opt = (name: string): string => (fs.existsSync(path.join(exDir, name)) ? read(path.join(exDir, name)) : '');
    const { story, instructions, solutionNotes, ...rest } = ex;
    exercise = {
      ...rest,
      // Les indices sont de courts textes Markdown (souvent avec du `code`).
      hints: ex.hints.map((h) => renderMarkdown(h)),
      storyHtml: renderMarkdown(story),
      instructionsHtml: renderMarkdown(instructions),
      solutionNotesHtml: renderMarkdown(solutionNotes),
      starter: read(path.join(exDir, `starter.${ext}`)),
      solution: read(path.join(exDir, `solution.${ext}`)),
      tests: opt(`tests.${ext}`),
    };
  }

  return {
    summary: {
      ...fm,
      language,
      slug,
      hasExercise: exercise !== null,
      ...(exercise ? { exerciseTitle: exercise.title, exerciseType: exercise.type } : {}),
    },
    html: renderMarkdown(body),
    exercise,
  };
}

export function loadLanguage(contentDir: string, language: string): LanguageData {
  const meta = readLanguageMeta(contentDir, language);
  const slugs = fs
    .readdirSync(path.join(contentDir, language), { withFileTypes: true })
    .filter((d) => d.isDirectory() && LESSON_DIR.test(d.name))
    .map((d) => d.name)
    .sort();
  const lessons = slugs.map((slug) => loadLesson(contentDir, language, slug).summary);

  // Vérifications de cohérence entre leçons.
  const known = new Set(slugs);
  for (const l of lessons) {
    for (const req of l.requires) {
      if (!known.has(req)) throw new Error(`${language}/${l.slug} : « requires » cite une leçon inconnue : ${req}`);
    }
  }
  return { meta, lessons };
}

export function loadAllContent(contentDir: string): LanguageData[] {
  return listLanguages(contentDir)
    .map((l) => loadLanguage(contentDir, l))
    .sort((a, b) => a.meta.order - b.meta.order);
}
