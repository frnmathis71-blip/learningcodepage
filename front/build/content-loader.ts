/**
 * Lecture du dossier /content (exécuté dans Node, au build ou par les tests).
 *
 *   content/<catégorie>/category.yaml
 *   content/<catégorie>/…/<parcours>/track.yaml        (un parcours peut être imbriqué :
 *                                                        langues/japonais/kana)
 *   content/<catégorie>/…/<parcours>/<NN-leçon>/lesson.fr.md
 *   content/<catégorie>/…/<parcours>/<NN-leçon>/exercise/exercise.fr.yaml
 *                                                       (+ starter/solution/tests.<ts|js> pour le code)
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
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import { Marked } from 'marked';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import {
  categorySchema,
  exerciseFileSchema,
  kanaFileSchema,
  lessonFrontMatterSchema,
  trackSchema,
  traitsFileSchema,
  wordsFileSchema,
  type CategoryMeta,
  type ExerciseFile,
  type Kana,
  type LessonFrontMatter,
  type StepFile,
  type Stroke,
  type TrackFile,
  type Word,
} from './content-schema.ts';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('php', php);
hljs.registerLanguage('sql', sql);

// ─── Types produits (utilisés aussi par le front, en import de type) ─────────

export type { Kana, StepFile, Stroke } from './content-schema.ts';

/** Un mot, avec la liste des caractères qu'il utilise (calculée). */
export interface WordData extends Word {
  chars: string[];
}

export interface LessonSummary extends LessonFrontMatter {
  /** Identifiant du parcours = son chemin, ex. "programmation/typescript". */
  track: string;
  slug: string;
  hasExercise: boolean;
  exerciseTitle?: string;
  exerciseType?: ExerciseFile['type'];
  /** Types d'étapes de l'exercice (code, qcm, saisie…). */
  stepTypes: StepFile['type'][];
}

export interface ExerciseData {
  number: number;
  title: string;
  type: ExerciseFile['type'];
  storyHtml: string;
  instructionsHtml: string;
  solutionNotesHtml: string;
  /** Indices, déjà convertis en HTML. */
  hints: string[];
  solutionAfterAttempts: number;
  passScore: number;
  steps: StepFile[];
  /** Fichiers de l'étape « code » (programmation). */
  code: {
    starter: string;
    solution: string;
    tests: string;
    /** Modules fournis par l'exercice, en lecture seule (mode module). */
    files: { name: string; content: string }[];
    /** Page de départ (mode dom) : page.html et style.css du dossier de l'exercice. */
    page: { html: string; css: string } | null;
  } | null;
  /** Données de langue embarquées (pour générer les questions dans le navigateur). */
  data: {
    kana: Kana[];
    words: WordData[];
    /** Éléments des leçons précédentes (questions de révision). */
    reviewItems: string[];
    /** Tracés (KanjiVG) des caractères à dessiner dans cet exercice, par caractère. */
    traits: Record<string, Stroke[]>;
  } | null;
}

export interface LessonData {
  summary: LessonSummary;
  html: string;
  exercise: ExerciseData | null;
}

export type TrackMeta = TrackFile & {
  id: string;
  category: string;
};

export interface TrackData {
  meta: TrackMeta;
  lessons: LessonSummary[];
}

export interface CategoryData {
  id: string;
  meta: CategoryMeta;
  tracks: TrackData[];
}

// ─── Markdown → HTML ─────────────────────────────────────────────────────────

const CALLOUTS: Record<string, { cls: string; title: string }> = {
  NOTE: { cls: 'note', title: 'À retenir' },
  ASTUCE: { cls: 'tip', title: 'Bonne pratique' },
  PIEGE: { cls: 'warning', title: 'Piège courant' },
  JS: { cls: 'compare', title: 'Et en JavaScript ?' },
  PHP: { cls: 'compare', title: 'Comparaison avec PHP' },
  MYSQL: { cls: 'compare', title: 'Sur ce site (SQLite) et dans MySQL' },
  BTS: { cls: 'tip', title: 'Pour l’examen' },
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
const readYaml = (file: string): unknown => parseYaml(read(file));
const LESSON_DIR = /^\d{2,3}-[a-z0-9-]+$/;

// ─── Données de langue (kana.yaml, mots.yaml) ────────────────────────────────

export interface LangueData {
  kana: Kana[];
  kanaById: Map<string, Kana>;
  kanaByChar: Map<string, Kana>;
  words: WordData[];
  wordsById: Map<string, WordData>;
  /** Tracés par caractère (traits.json, facultatif). */
  traits: Record<string, Stroke[]>;
}

const dataCache = new Map<string, LangueData>();

/** Lit et vérifie les données d'un dossier data/ (mis en cache). */
export function loadLangueData(dataDir: string): LangueData {
  const cached = dataCache.get(dataDir);
  if (cached) return cached;
  const kanaFile = path.join(dataDir, 'kana.yaml');
  const wordsFile = path.join(dataDir, 'mots.yaml');
  const kana = parseWith(kanaFileSchema, readYaml(kanaFile), kanaFile).kana;
  const kanaById = new Map(kana.map((k) => [k.id, k]));
  const kanaByChar = new Map(kana.map((k) => [k.char, k]));
  for (const k of kana) {
    for (const s of k.similar) if (!kanaById.has(s)) throw new Error(`${kanaFile} : ${k.id} cite un caractère inconnu dans similar : ${s}`);
  }
  const rawWords = fs.existsSync(wordsFile) ? parseWith(wordsFileSchema, readYaml(wordsFile), wordsFile).words : [];
  const words: WordData[] = rawWords.map((w) => {
    const chars = [...w.kana].map((ch) => {
      const k = kanaByChar.get(ch);
      if (!k) throw new Error(`${wordsFile} : le mot « ${w.kana} » utilise un caractère absent de kana.yaml : ${ch}`);
      return k.id;
    });
    return { ...w, chars };
  });
  const traitsFile = path.join(dataDir, 'traits.json');
  const traits = fs.existsSync(traitsFile) ? parseWith(traitsFileSchema, JSON.parse(read(traitsFile)), traitsFile).strokes : {};
  for (const k of kana) {
    const t = traits[k.char];
    if (t && t.length !== k.strokes) throw new Error(`${kanaFile} : ${k.id} a ${k.strokes} traits, mais ${t.length} dans traits.json`);
  }
  const result = { kana, kanaById, kanaByChar, words, wordsById: new Map(words.map((w) => [w.id, w])), traits };
  dataCache.set(dataDir, result);
  return result;
}

/** Directives propres aux cours de langue, remplacées par du HTML avant le Markdown :
 *    ::kana ja.h.a ja.h.i      → fiches des caractères (grand caractère, romaji, traits, astuce)
 *    ::mots ai ie ue           → tableau de mots (mot, lecture, sens) */
function applyDirectives(md: string, data: LangueData | null, file: string): string {
  return md.replace(/^::(kana|mots)\s+(.+)$/gm, (_m, kind: string, args: string) => {
    if (!data) throw new Error(`${file} : la directive ::${kind} n'existe que dans un parcours de langue`);
    const ids = args.trim().split(/\s+/);
    if (kind === 'kana') {
      const cards = ids.map((id) => {
        const k = data.kanaById.get(id);
        if (!k) throw new Error(`${file} : ::kana cite un caractère inconnu : ${id}`);
        return (
          `<figure class="kana-card"><div class="kana-char" lang="ja">${k.char}</div>` +
          strokeAnimationSvg(data.traits[k.char], k.char) +
          `<figcaption><span class="romaji">${escapeHtml(k.romaji)}</span>` +
          `<span class="kana-strokes">${k.strokes} trait${k.strokes > 1 ? 's' : ''}</span></figcaption>` +
          (k.mnemonic ? `<p class="kana-mnemonic">${escapeHtml(k.mnemonic)}</p>` : '') +
          `</figure>`
        );
      });
      return `\n<div class="kana-cards">${cards.join('')}</div>\n`;
    }
    const rows = ids.map((id) => {
      const w = data.wordsById.get(id);
      if (!w) throw new Error(`${file} : ::mots cite un mot inconnu : ${id}`);
      return `<tr><td class="word-kana" lang="ja">${w.kana}</td><td class="romaji">${escapeHtml(w.romaji)}</td><td>${escapeHtml(w.meaning)}</td></tr>`;
    });
    return `\n<table class="word-table"><thead><tr><th>Mot</th><th>Lecture</th><th>Sens</th></tr></thead><tbody>${rows.join('')}</tbody></table>\n`;
  });
}

/**
 * Animation de l'ordre des traits, SANS JavaScript : chaque trait est un
 * <path pathLength="1"> dont le CSS anime le « pointillé » (stroke-dashoffset)
 * de 1 à 0, avec un délai croissant. Un clic rejoue l'animation (LessonPage).
 * Les numéros indiquent l'ordre, placés au début de chaque trait.
 */
function strokeAnimationSvg(strokes: Stroke[] | undefined, char: string): string {
  if (!strokes?.length) return '';
  const paths = strokes
    .map((s, i) => `<path class="stroke" d="${s.d}" pathLength="1" style="animation-delay:${(i * 0.8).toFixed(1)}s"/>`)
    .join('');
  const numbers = strokes
    .map((s, i) => {
      const [x, y] = s.points[0]!;
      return `<text x="${(x - 5).toFixed(1)}" y="${(y - 3).toFixed(1)}">${i + 1}</text>`;
    })
    .join('');
  return (
    `<button type="button" class="stroke-anim" aria-label="Rejouer l'ordre des traits de ${char}" title="Rejouer l'animation">` +
    `<svg viewBox="0 0 109 109" aria-hidden="true"><g class="stroke-model">${strokes.map((s) => `<path d="${s.d}"/>`).join('')}</g>` +
    `<g class="stroke-draw">${paths}</g><g class="stroke-numbers">${numbers}</g></svg></button>`
  );
}

// ─── Catégories et parcours ──────────────────────────────────────────────────

const toPosix = (p: string): string => p.split(path.sep).join('/');

/** Trouve tous les parcours (dossiers contenant un track.yaml), à n'importe quelle profondeur. */
function findTracks(dir: string, root: string): string[] {
  const found: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'data' || LESSON_DIR.test(entry.name)) continue;
    const sub = path.join(dir, entry.name);
    if (fs.existsSync(path.join(sub, 'track.yaml'))) found.push(toPosix(path.relative(root, sub)));
    found.push(...findTracks(sub, root));
  }
  return found;
}

function readTrackMeta(contentDir: string, trackId: string): TrackMeta {
  const file = path.join(contentDir, trackId, 'track.yaml');
  const meta = parseWith(trackSchema, readYaml(file), file);
  return { ...meta, id: trackId, category: trackId.split('/')[0]! };
}

function trackDataDir(contentDir: string, meta: TrackMeta): string | null {
  return meta.kind === 'langue' ? path.resolve(contentDir, meta.id, meta.langue.data) : null;
}

function lessonSlugs(contentDir: string, trackId: string): string[] {
  return fs
    .readdirSync(path.join(contentDir, trackId), { withFileTypes: true })
    .filter((d) => d.isDirectory() && LESSON_DIR.test(d.name))
    .map((d) => d.name)
    .sort();
}

/** Éléments introduits par les leçons AVANT `slug` (pour les questions de révision). */
function previousItems(contentDir: string, trackId: string, slug: string): string[] {
  const items: string[] = [];
  for (const s of lessonSlugs(contentDir, trackId)) {
    if (s >= slug) break;
    const file = path.join(contentDir, trackId, s, 'lesson.fr.md');
    const fm = parseWith(lessonFrontMatterSchema, splitFrontMatter(read(file), file).data, file);
    items.push(...fm.items);
  }
  return items;
}

export function loadLesson(contentDir: string, trackId: string, slug: string): LessonData {
  const meta = readTrackMeta(contentDir, trackId);
  const dataDir = trackDataDir(contentDir, meta);
  const data = dataDir ? loadLangueData(dataDir) : null;
  const dir = path.join(contentDir, trackId, slug);
  const lessonFile = path.join(dir, 'lesson.fr.md');
  const { data: fmRaw, body } = splitFrontMatter(read(lessonFile), lessonFile);
  const fm = parseWith(lessonFrontMatterSchema, fmRaw, lessonFile);
  for (const id of fm.items) {
    if (!data?.kanaById.has(id)) throw new Error(`${lessonFile} : « items » cite un élément inconnu : ${id}`);
  }

  let exercise: ExerciseData | null = null;
  const exDir = path.join(dir, 'exercise');
  const exFile = path.join(exDir, 'exercise.fr.yaml');
  if (fs.existsSync(exFile)) {
    const ex = parseWith(exerciseFileSchema, readYaml(exFile), exFile);
    checkSteps(ex.steps, meta, data, exFile);
    let code: ExerciseData['code'] = null;
    if (ex.steps.some((s) => s.type === 'code')) {
      if (meta.kind !== 'code') throw new Error(`${exFile} : une étape « code » n'est possible que dans un parcours de programmation`);
      const ext = meta.code.fileExtension;
      const opt = (name: string): string => (fs.existsSync(path.join(exDir, name)) ? read(path.join(exDir, name)) : '');
      const step = ex.steps.find((st) => st.type === 'code');
      const reserved = new Set([`starter.${ext}`, `solution.${ext}`, `tests.${ext}`]);
      const files = fs
        .readdirSync(exDir)
        .filter((f) => f.endsWith(`.${ext}`) && !reserved.has(f))
        .sort()
        .map((name) => ({ name, content: read(path.join(exDir, name)) }));
      // SQL : la base de départ (data/<database>.sql du parcours, puis setup.sql de
      // l'exercice) est fournie en lecture seule, comme un module.
      if (ext === 'sql' && step?.type === 'code' && step.database) {
        const dbFile = path.join(contentDir, trackId, 'data', `${step.database}.sql`);
        if (!fs.existsSync(dbFile)) throw new Error(`${exFile} : base inconnue « ${step.database} » (fichier ${dbFile} absent)`);
        files.unshift({ name: `${step.database}.sql`, content: read(dbFile) });
      }
      if (ext !== 'sql' && files.length && step?.type === 'code' && step.mode !== 'module') {
        throw new Error(`${exFile} : des modules fournis (${files.map((f) => f.name).join(', ')}) exigent « mode: module »`);
      }
      const isDom = step?.type === 'code' && step.mode === 'dom';
      if (isDom && !fs.existsSync(path.join(exDir, 'page.html'))) throw new Error(`${exFile} : « mode: dom » exige un fichier page.html`);
      code = {
        starter: read(path.join(exDir, `starter.${ext}`)),
        solution: read(path.join(exDir, `solution.${ext}`)),
        tests: opt(`tests.${ext}`),
        files,
        page: isDom ? { html: read(path.join(exDir, 'page.html')), css: opt('style.css') } : null,
      };
    }
    exercise = {
      number: ex.number,
      title: ex.title,
      type: ex.type,
      // Les indices sont de courts textes Markdown (souvent avec du `code`).
      hints: ex.hints.map((h) => renderMarkdown(h)),
      storyHtml: renderMarkdown(ex.story),
      instructionsHtml: renderMarkdown(ex.instructions),
      solutionNotesHtml: renderMarkdown(ex.solutionNotes),
      solutionAfterAttempts: ex.solutionAfterAttempts,
      passScore: ex.passScore,
      steps: ex.steps,
      code,
      // Toutes les données du module (quelques Ko) : le générateur de questions
      // a besoin des caractères « ressemblants » et des leçons précédentes.
      data: data
        ? {
            kana: data.kana,
            words: data.words,
            reviewItems: previousItems(contentDir, trackId, slug),
            traits: tracesFor(ex.steps, data),
          }
        : null,
    };
  }

  return {
    summary: {
      ...fm,
      track: trackId,
      slug,
      hasExercise: exercise !== null,
      stepTypes: exercise ? exercise.steps.map((s) => s.type) : [],
      ...(exercise ? { exerciseTitle: exercise.title, exerciseType: exercise.type } : {}),
    },
    html: renderMarkdown(applyDirectives(body, data, lessonFile)),
    exercise,
  };
}

/** Tracés des caractères à dessiner dans les étapes « trace » (seulement ceux-là). */
function tracesFor(steps: StepFile[], data: LangueData): Record<string, Stroke[]> {
  const out: Record<string, Stroke[]> = {};
  for (const s of steps) {
    if (s.type !== 'trace') continue;
    for (const id of s.items) {
      const ch = data.kanaById.get(id)!.char;
      out[ch] = data.traits[ch]!;
    }
  }
  return out;
}

/** Vérifie que les étapes ne citent que des éléments et des mots existants. */
function checkSteps(steps: StepFile[], meta: TrackMeta, data: LangueData | null, file: string): void {
  steps.forEach((step, i) => {
    const where = `${file} : étape ${i + 1} (${step.type})`;
    if (step.type === 'qcm' || step.type === 'saisie') {
      if (!step.questions && !step.generate) throw new Error(`${where} : il faut « questions » ou « generate »`);
      if (step.generate) {
        if (!data) throw new Error(`${where} : « generate » n'existe que dans un parcours de langue`);
        for (const id of step.generate.items) if (!data.kanaById.has(id)) throw new Error(`${where} : élément inconnu : ${id}`);
      }
      if (step.type === 'qcm') {
        step.questions?.forEach((q, j) => {
          if (q.answer >= q.choices.length) throw new Error(`${where}, question ${j + 1} : « answer » dépasse le nombre de choix`);
        });
      }
    }
    if (step.type === 'trace' || step.type === 'test') {
      if (!data) throw new Error(`${where} : « ${step.type} » n'existe que dans un parcours de langue`);
      for (const id of step.items) {
        const k = data.kanaById.get(id);
        if (!k) throw new Error(`${where} : élément inconnu : ${id}`);
        if (step.type === 'trace' && !data.traits[k.char]) throw new Error(`${where} : pas de tracé pour ${k.char} (lancez scripts/import-kanjivg.mjs)`);
      }
    }
    if (step.type === 'lecture') {
      if (!data) throw new Error(`${where} : « lecture » n'existe que dans un parcours de langue`);
      for (const id of step.words) if (!data.wordsById.has(id)) throw new Error(`${where} : mot inconnu : ${id}`);
    }
    if (step.type === 'code' && meta.kind !== 'code') throw new Error(`${where} : étape « code » hors programmation`);
  });
}

export function loadTrack(contentDir: string, trackId: string): TrackData {
  const meta = readTrackMeta(contentDir, trackId);
  const slugs = lessonSlugs(contentDir, trackId);
  const lessons = slugs.map((slug) => loadLesson(contentDir, trackId, slug).summary);
  const known = new Set(slugs);
  for (const l of lessons) {
    for (const req of l.requires) {
      if (!known.has(req)) throw new Error(`${trackId}/${l.slug} : « requires » cite une leçon inconnue : ${req}`);
    }
  }
  return { meta, lessons };
}

export function loadAllContent(contentDir: string): CategoryData[] {
  return fs
    .readdirSync(contentDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(contentDir, d.name, 'category.yaml')))
    .map((d): CategoryData => {
      const file = path.join(contentDir, d.name, 'category.yaml');
      const meta = parseWith(categorySchema, readYaml(file), file);
      const tracks = findTracks(path.join(contentDir, d.name), contentDir)
        .map((id) => loadTrack(contentDir, id))
        .sort((a, b) => a.meta.order - b.meta.order);
      return { id: d.name, meta, tracks };
    })
    .sort((a, b) => a.meta.order - b.meta.order);
}

/** Tous les parcours, toutes catégories confondues. */
export function allTracks(categories: CategoryData[]): TrackData[] {
  return categories.flatMap((c) => c.tracks);
}
