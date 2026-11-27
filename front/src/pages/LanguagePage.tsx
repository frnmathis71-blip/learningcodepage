import { Link, useParams } from 'react-router';
import { t } from '../i18n';
import { getLanguage, type LessonSummary } from '../lib/content';
import { exerciseStore } from '../lib/storage';
import { NotFoundPage } from './NotFoundPage';

/** Parcours d'un langage : leçons regroupées par chapitre. */
export function LanguagePage() {
  const { language = '' } = useParams();
  const data = getLanguage(language);
  if (!data) return <NotFoundPage />;

  // Regroupement par chapitre, dans l'ordre des leçons.
  const chapters = new Map<string, LessonSummary[]>();
  for (const l of data.lessons) chapters.set(l.chapter, [...(chapters.get(l.chapter) ?? []), l]);
  const done = data.lessons.filter((l) => exerciseStore.get(language, l.slug).completedAt).length;

  return (
    <div className="page page-narrow">
      <h1>{data.meta.title}</h1>
      <p className="lead">{data.meta.description}</p>
      <p className="muted">{t('language.progress', { done, total: data.lessons.length })}</p>
      {[...chapters].map(([chapter, lessons]) => (
        <section key={chapter} className="chapter">
          <h2>{chapter}</h2>
          <ol className="lesson-list">
            {lessons.map((l) => {
              const completed = exerciseStore.get(language, l.slug).completedAt !== null;
              return (
                <li key={l.slug}>
                  <Link to={`/${language}/${l.slug}`} className="lesson-link">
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
