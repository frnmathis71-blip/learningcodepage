import { Link } from 'react-router';
import { RomajiToggle } from '../components/RomajiToggle';
import { t } from '../i18n';
import { getCategories, type LessonSummary, type TrackData } from '../lib/content';
import { exerciseStore } from '../lib/storage';

/** Un parcours : ses leçons, regroupées par chapitre. */
export function TrackPage({ track }: { track: TrackData }) {
  const { meta, lessons } = track;
  const category = getCategories().find((c) => c.id === meta.category);

  // Regroupement par chapitre, dans l'ordre des leçons.
  const chapters = new Map<string, LessonSummary[]>();
  for (const l of lessons) chapters.set(l.chapter, [...(chapters.get(l.chapter) ?? []), l]);
  const done = lessons.filter((l) => exerciseStore.get(meta.id, l.slug).completedAt).length;

  return (
    <div className="page page-narrow">
      <p className="breadcrumb">
        <Link to="/">{t('nav.home')}</Link> · {category && <Link to={`/${category.id}`}>{category.meta.title}</Link>}
      </p>
      <h1>{meta.title}</h1>
      <p className="lead">{meta.description}</p>
      <div className="track-toolbar">
        <p className="muted">{t('language.progress', { done, total: lessons.length })}</p>
        {meta.kind === 'langue' && <RomajiToggle />}
      </div>
      {[...chapters].map(([chapter, list]) => (
        <section key={chapter} className="chapter">
          <h2>{chapter}</h2>
          <ol className="lesson-list">
            {list.map((l) => {
              const completed = exerciseStore.get(meta.id, l.slug).completedAt !== null;
              return (
                <li key={l.slug}>
                  <Link to={`/${meta.id}/${l.slug}`} className="lesson-link">
                    <span className="lesson-number">{l.number}</span>
                    <span className="lesson-title">
                      {l.title}
                      <span className="muted"> — {l.description}</span>
                    </span>
                    {completed && (
                      <span className="badge-done" title={t('lesson.done')}>
                        ✓ <span className="sr-only">{t('lesson.done')}</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
