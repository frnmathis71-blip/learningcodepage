/**
 * Affiche le résultat d'une exécution ou d'une vérification :
 * erreurs de compilation, sorties de console.log, résultats des tests.
 */
import type { Diagnostic, RunResult, ValidationReport } from '../runners/core/types';
import type { SqlStatementResult, SqlValue } from '../runners/sql/engine';
import { t } from '../i18n';

export function DiagnosticsList({ diagnostics, mainFile }: { diagnostics: Diagnostic[]; mainFile: string }) {
  const errors = diagnostics.filter((d) => d.severity === 'error');
  if (errors.length === 0) return null;
  return (
    <section className="output-block" aria-label={t('diagnostics.title')}>
      <h3>{t('diagnostics.title')}</h3>
      <ul className="diagnostics">
        {errors.map((d, i) => (
          <li key={i}>
            <span className="diag-pos">
              {d.file === mainFile ? '' : `${d.file} `}ligne {d.line}, col. {d.column}
            </span>{' '}
            <code className="diag-code">TS{d.code}</code> {d.message}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Nombre maximal de lignes affichées par tableau de résultat SQL. */
const SQL_DISPLAY_ROWS = 100;

function cell(v: SqlValue) {
  if (v === null) return <span className="sql-null">NULL</span>;
  if (v instanceof Uint8Array) return `[${v.length} octets]`;
  return String(v);
}

/** Résultats SQL : une ligne par instruction, et un tableau pour chaque SELECT. */
function SqlResults({ results }: { results: SqlStatementResult[] }) {
  if (results.length === 0) return <p className="console-empty">{t('sql.empty')}</p>;
  let lastSection = '';
  return (
    <div className="sql-results">
      {results.map((r, i) => {
        const header = r.section && r.section !== lastSection ? <h4 className="sql-section">{r.section}</h4> : null;
        lastSection = r.section;
        const preview = r.sql.length > 160 ? r.sql.slice(0, 160) + '…' : r.sql;
        return (
          <div key={i} className={`sql-statement${r.error ? ' sql-error' : ''}`}>
            {header}
            <p className="sql-meta">
              <span className="diag-pos">{t('sql.line', { n: r.line })}</span> <code>{preview}</code>
            </p>
            {r.error && <pre className="console-line console-error">{t('sql.error', { message: r.error })}</pre>}
            {r.table && (
              <>
                <div className="sql-table-wrap">
                  <table className="sql-table">
                    <thead>
                      <tr>
                        {r.table.columns.map((c, j) => (
                          <th key={j} scope="col">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {r.table.rows.slice(0, SQL_DISPLAY_ROWS).map((row, j) => (
                        <tr key={j}>
                          {row.map((v, k) => (
                            <td key={k} className={typeof v === 'number' ? 'num' : undefined}>
                              {cell(v)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="console-meta">
                  {t('sql.rows', { n: r.table.rows.length })}
                  {(r.table.rows.length > SQL_DISPLAY_ROWS || r.table.truncated) && ' · ' + t('sql.truncated', { n: SQL_DISPLAY_ROWS })}
                </p>
              </>
            )}
            {!r.error && !r.table && (
              <p className="console-meta">{r.changes !== undefined ? t('sql.changes', { n: r.changes }) : t('sql.ok')}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ConsoleOutput({ run }: { run: RunResult | undefined }) {
  if (run?.sql) {
    return (
      <section className="output-block" aria-label={t('sql.title')}>
        <h3>{t('sql.title')}</h3>
        <div className="console" role="log">
          <SqlResults results={run.sql} />
          {run.runtimeError && <pre className="console-line console-error">{t('console.runtimeError', { message: run.runtimeError })}</pre>}
          {run.timedOut && <pre className="console-line console-error">{t('console.timeout', { ms: run.durationMs })}</pre>}
          {!run.timedOut && <p className="console-meta">{t('console.duration', { ms: run.durationMs })}</p>}
        </div>
      </section>
    );
  }
  return (
    <section className="output-block" aria-label={t('console.title')}>
      <h3>{t('console.title')}</h3>
      <div className="console" role="log">
        {!run || (run.logs.length === 0 && !run.runtimeError && !run.timedOut) ? (
          <p className="console-empty">{t('console.empty')}</p>
        ) : (
          <>
            {run.logs.map((l, i) => (
              <pre key={i} className={`console-line console-${l.level}`}>
                {l.text}
              </pre>
            ))}
            {run.runtimeError && (
              <pre className="console-line console-error">{t('console.runtimeError', { message: run.runtimeError })}</pre>
            )}
            {run.timedOut && <pre className="console-line console-error">{t('console.timeout', { ms: run.durationMs })}</pre>}
          </>
        )}
        {run && !run.timedOut && <p className="console-meta">{t('console.duration', { ms: run.durationMs })}</p>}
      </div>
    </section>
  );
}

export function ReportView({ report }: { report: ValidationReport }) {
  return (
    <section className="output-block" aria-label={t('tests.title')}>
      <p className={`verdict ${report.passed ? 'verdict-ok' : 'verdict-ko'}`} role="status">
        {report.passed ? '✅ ' + t('exercise.success') : '❌ ' + t('exercise.failure')}
      </p>
      <ul className="outcomes">
        {report.outcomes.map((o, i) => (
          <li key={i} className={o.passed ? 'ok' : 'ko'}>
            <span aria-hidden="true">{o.passed ? '✔' : '✘'}</span> {o.message}
          </li>
        ))}
      </ul>
      {report.run && report.run.tests.length > 0 && (
        <>
          <h3>{t('tests.title')}</h3>
          <ul className="tests">
            {report.run.tests.map((tr, i) => (
              <li key={i} className={tr.passed ? 'ok' : 'ko'}>
                <span aria-hidden="true">{tr.passed ? '✔' : '✘'}</span> {tr.name}
                {tr.message && <div className="test-message">{tr.message}</div>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
