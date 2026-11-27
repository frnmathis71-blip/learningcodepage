/**
 * Contrôle qualité de TOUT le contenu (npm run content:check).
 *
 * Pour chaque exercice de chaque langage :
 *   - les fichiers sont valides (schémas Zod, leçons requises existantes) ;
 *   - la SOLUTION passe toutes les règles de validation ;
 *   - le CODE DE DÉPART échoue (sinon l'exercice serait déjà résolu).
 * Le déploiement est bloqué si un seul de ces tests échoue.
 */
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { loadAllContent, loadLesson } from '../build/content-loader';
import { runTests } from './node-runner';

const contentDir = path.resolve(__dirname, '../../content');
const realConsole = globalThis.console;

for (const lang of loadAllContent(contentDir)) {
  // Seul le runner TypeScript existe dans Node pour l'instant.
  if (lang.meta.runner !== 'typescript') continue;
  describe(`${lang.meta.id}`, () => {
    for (const summary of lang.lessons) {
      const { exercise } = loadLesson(contentDir, lang.meta.id, summary.slug);
      if (!exercise) continue;
      const spec = { tests: exercise.tests, validation: exercise.validation, timeoutMs: exercise.timeoutMs };

      test(`${summary.slug} : la solution est acceptée`, async () => {
        const report = await runTests(exercise.solution, spec);
        globalThis.console = realConsole;
        const failures = report.outcomes.filter((o) => !o.passed).map((o) => o.message);
        const diags = report.compile.diagnostics.map((d) => `${d.file}:${d.line} TS${d.code} ${d.message}`);
        const failedTests = report.run?.tests.filter((t) => !t.passed).map((t) => `${t.name} : ${t.message}`) ?? [];
        expect({ failures, diags, failedTests }).toEqual({ failures: [], diags: [], failedTests: [] });
      });

      test(`${summary.slug} : le code de départ est refusé`, async () => {
        const report = await runTests(exercise.starter, spec);
        globalThis.console = realConsole;
        expect(report.passed).toBe(false);
      });
    }
  });
}
