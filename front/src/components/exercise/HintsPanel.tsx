import { t } from '../../i18n';

/** Indices dévoilés un par un (communs à tous les types d'exercices). */
export function HintsPanel({ hints, shown, onShowMore }: { hints: string[]; shown: number; onShowMore: () => void }) {
  return (
    <div className="hints">
      {hints.slice(0, shown).map((h, i) => (
        <div key={i} className="hint callout callout-tip">
          <p className="callout-title">{t('exercise.hintTitle', { n: i + 1 })}</p>
          {/* HTML généré au build (contenu de confiance). */}
          <div dangerouslySetInnerHTML={{ __html: h }} />
        </div>
      ))}
      {shown < hints.length && (
        <button type="button" className="button" onClick={onShowMore}>
          💡 {t('exercise.hint', { shown, total: hints.length })}
        </button>
      )}
    </div>
  );
}
