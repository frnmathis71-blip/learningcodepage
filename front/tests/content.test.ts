/**
 * Contrôle qualité de TOUT le contenu (npm run content:check).
 *
 * Programmation — pour chaque exercice de code :
 *   - la SOLUTION passe toutes les règles de validation ;
 *   - le CODE DE DÉPART échoue (sinon l'exercice serait déjà résolu).
 *   (SQL : la solution sert de référence, voir src/runners/sql/engine.ts.)
 * Langues — pour chaque exercice à étapes :
 *   - chaque étape produit des questions valides (4 choix distincts, bonne
 *     réponse présente, réponse attendue acceptée) ;
 *   - les mots à lire n'utilisent QUE des caractères déjà vus.
 * (La validité des fichiers eux-mêmes est vérifiée par loadAllContent.)
 */
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { allTracks, loadAllContent, loadLesson } from '../build/content-loader';
import { buildQuestions, isAccepted } from '../src/engines/generate';
import { runSqlTests, runTests } from './node-runner';

const contentDir = path.resolve(__dirname, '../../content');

/** Aléatoire déterministe (mêmes questions à chaque lancement des tests). */
function seeded(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

for (const track of allTracks(loadAllContent(contentDir))) {
  const meta = track.meta;
  describe(meta.id, () => {
    const learned = new Set<string>();
    for (const summary of track.lessons) {
      summary.items.forEach((id) => learned.add(id));
      const known = new Set(learned); // éléments vus jusqu'à cette leçon incluse
      const { exercise } = loadLesson(contentDir, meta.id, summary.slug);
      if (!exercise) continue;

      if (exercise.code && meta.kind === 'code') {
        const step = exercise.steps.find((s) => s.type === 'code');
        if (step?.type !== 'code') continue;
        if (meta.code.runner === 'sql') {
          const sqlSpec = { tests: exercise.code.tests, solution: exercise.code.solution, validation: step.validation, files: exercise.code.files };
          test(`${summary.slug} : la solution est acceptée`, async () => {
            const report = await runSqlTests(exercise.code!.solution, sqlSpec);
            const failedTests = report.run?.tests.filter((t) => !t.passed).map((t) => `${t.name} : ${t.message}`) ?? [];
            expect({ failedTests, error: report.run?.runtimeError }).toEqual({ failedTests: [], error: undefined });
            expect(report.passed).toBe(true);
          });
          test(`${summary.slug} : le code de départ est refusé`, async () => {
            const report = await runSqlTests(exercise.code!.starter, sqlSpec);
            expect(report.passed).toBe(false);
          });
          continue;
        }
        const runner = meta.code.runner as 'typescript' | 'javascript';
        const spec = {
          tests: exercise.code.tests,
          validation: step.validation,
          timeoutMs: step.timeoutMs,
          mode: step.mode,
          files: exercise.code.files,
          page: exercise.code.page,
        };

        test(`${summary.slug} : la solution est acceptée`, async () => {
          const report = await runTests(exercise.code!.solution, spec, runner);
          const failures = report.outcomes.filter((o) => !o.passed).map((o) => o.message);
          const diags = report.compile.diagnostics.map((d) => `${d.file}:${d.line} TS${d.code} ${d.message}`);
          const failedTests = report.run?.tests.filter((t) => !t.passed).map((t) => `${t.name} : ${t.message}`) ?? [];
          expect({ failures, diags, failedTests }).toEqual({ failures: [], diags: [], failedTests: [] });
        });

        test(`${summary.slug} : le code de départ est refusé`, async () => {
          const report = await runTests(exercise.code!.starter, spec, runner);
          expect(report.passed).toBe(false);
        });
        continue;
      }

      test(`${summary.slug} : chaque étape produit des questions valides`, () => {
        exercise.steps.forEach((step, i) => {
          const questions = buildQuestions(step, exercise.data, seeded(i + 1));
          expect(questions.length, `étape ${i + 1} sans question`).toBeGreaterThan(0);
          for (const q of questions) {
            if (q.kind === 'choice') {
              expect(new Set(q.choices).size, `choix en double : ${q.choices.join(', ')}`).toBe(q.choices.length);
              expect(q.answer).toBeGreaterThanOrEqual(0);
            } else if (q.kind === 'input') {
              expect(isAccepted(q, q.expected), `« ${q.expected} » devrait être accepté`).toBe(true);
            } else {
              expect(q.strokes.length, `pas de tracé pour ${q.char}`).toBeGreaterThan(0);
            }
          }
        });
      });

      test(`${summary.slug} : les mots n'utilisent que des caractères déjà vus`, () => {
        const words = new Map((exercise.data?.words ?? []).map((w) => [w.id, w]));
        for (const step of exercise.steps) {
          if (step.type !== 'lecture') continue;
          for (const id of step.words) {
            const unknown = words.get(id)!.chars.filter((c) => !known.has(c));
            expect(unknown, `le mot « ${id} » utilise des caractères pas encore vus`).toEqual([]);
          }
        }
      });
    }
  });
}
