import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { t } from '../i18n';
import { useLesson } from '../lib/useLesson';

/** [Cours N°X : Titre] — page de lecture, sans Monaco (légère, lisible sur mobile). */
export function LessonPage() {
  const { language = '', slug = '' } = useParams();
  const state = useLesson(language, slug);

  useEffect(() => {
    if (state.status === 'ready') document.title = `${state.lesson.summary.title} · ${t('app.name')}`;
  }, [state]);

  if (state.status === 'loading') return <p className="page">{t('lesson.loading')}</p>;
  if (state.status === 'missing') return <p className="page">{t('lesson.notFound')}</p>;
  const { summary, html, exercise } = state.lesson;

  return (
    <article className="page page-narrow lesson">
      <p className="breadcrumb">
        <Link to={`/${language}`}>{t('lesson.back')}</Link> · {summary.chapter} · {t('lesson.minutes', { n: summary.estimatedMinutes })}
      </p>
      <h1>
        <span className="tag">[{t('lesson.course', { n: summary.number })}]</span> {summary.title}
      </h1>
      {/* HTML généré au build depuis le Markdown de /content (contenu de confiance). */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {exercise && (
        <div className="lesson-next">
          <Link className="button button-primary" to={`/${language}/${slug}/exercice`}>
            {t('lesson.goExercise')} : {exercise.title} →
          </Link>
        </div>
      )}
    </article>
  );
}
