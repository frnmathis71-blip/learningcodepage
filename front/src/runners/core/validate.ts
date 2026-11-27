/**
 * Application des règles de validation d'un exercice.
 *
 * Fonction pure, indépendante du langage et du navigateur : elle reçoit le
 * résultat de la compilation (et éventuellement de l'exécution) et décide si
 * l'exercice est réussi, avec un message clair pour chaque règle.
 */
import type { CompileResult, RuleOutcome, RunResult, ValidationReport, ValidationRule } from './types';

/** Libellés lisibles des éléments interdits (règle « forbid »). */
const FORBIDDEN_LABELS: Record<string, string> = {
  any: 'le type any',
  as: 'les assertions « as »',
  '!': "l'opérateur « ! » (non-null)",
  'ts-ignore': 'les commentaires @ts-ignore',
  boucles: 'les boucles (for, while) : utilisez les méthodes de tableaux',
};

/** Faut-il exécuter le programme ? Seulement si une règle « runtime » existe et que ça compile. */
export function needsRun(rules: ValidationRule[], compile: CompileResult): boolean {
  return rules.some((r) => r.kind === 'runtime') && compile.ok;
}

export function evaluate(
  rules: ValidationRule[],
  mainFile: string,
  compile: CompileResult,
  forbidden: string[],
  run?: RunResult,
): ValidationReport {
  const errors = compile.diagnostics.filter((d) => d.severity === 'error');
  const mainErrors = errors.filter((d) => d.file === mainFile);
  const outcomes: RuleOutcome[] = rules.map((rule): RuleOutcome => {
    switch (rule.kind) {
      case 'compile-ok':
        return errors.length === 0
          ? { rule: rule.kind, passed: true, message: 'Le code compile sans erreur.' }
          : {
              rule: rule.kind,
              passed: false,
              message:
                mainErrors.length > 0
                  ? `Le code contient ${mainErrors.length} erreur(s) de compilation.`
                  : 'Votre code compile, mais les tests ne compilent pas avec lui : vérifiez les noms et les types attendus.',
            };
      case 'compile-error': {
        const found = new Set(mainErrors.map((d) => d.code));
        const missing = rule.codes.filter((c) => !found.has(c));
        return missing.length === 0
          ? { rule: rule.kind, passed: true, message: 'TypeScript détecte bien l’erreur attendue.' }
          : {
              rule: rule.kind,
              passed: false,
              message: `TypeScript devrait signaler l’erreur ${missing.map((c) => 'TS' + c).join(', ')}.`,
            };
      }
      case 'forbid':
        return forbidden.length === 0
          ? { rule: rule.kind, passed: true, message: 'Aucun élément interdit.' }
          : { rule: rule.kind, passed: false, message: `Interdit dans cet exercice : ${forbidden.map((f) => FORBIDDEN_LABELS[f] ?? f).join(', ')}.` };
      case 'runtime': {
        if (!run) return { rule: rule.kind, passed: false, message: 'Tests non exécutés : corrigez d’abord les erreurs de compilation.' };
        if (run.timedOut) return { rule: rule.kind, passed: false, message: 'Délai dépassé : y a-t-il une boucle infinie ?' };
        if (run.runtimeError) return { rule: rule.kind, passed: false, message: `Erreur à l’exécution : ${run.runtimeError}` };
        const failed = run.tests.filter((t) => !t.passed).length;
        if (run.tests.length === 0) return { rule: rule.kind, passed: false, message: 'Aucun test n’a été exécuté.' };
        return failed === 0
          ? { rule: rule.kind, passed: true, message: `${run.tests.length} test(s) réussi(s).` }
          : { rule: rule.kind, passed: false, message: `${failed} test(s) sur ${run.tests.length} en échec.` };
      }
    }
  });
  return { passed: outcomes.every((o) => o.passed), outcomes, compile, run };
}
