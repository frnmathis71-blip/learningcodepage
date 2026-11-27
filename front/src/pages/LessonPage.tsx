import { useEffect, type MouseEvent } from 'react';
import { Link } from 'react-router';
import { RomajiToggle } from '../components/RomajiToggle';
import { t } from '../i18n';
import type { TrackData } from '../lib/content';
import { useLesson } from '../lib/useLesson';

/** [Cours N°X : Titre] — page de lecture, sans Monaco (légère, lisible sur mobile). */
export function LessonPage({ track, slug }: { track: TrackData; slug: string }) {
  const trackId = track.meta.id;
  const state = useLesson(trackId, slug);

  useEffect(() => {
    if (state.status === 'ready') document.title = `${state.lesson.summary.title} · ${t('app.name')}`;
  }, [state]);

  if (state.status === 'loading') return <p className="page">{t('lesson.loading')}</p>;
  if (state.status === 'missing') return <p className="page">{t('lesson.notFound')}</p>;
  const { summary, html, exercise } = state.lesson;

  return (
    <article className="page page-narrow lesson">
      <p className="breadcrumb">
        <Link to={`/${trackId}`}>{track.meta.title}</Link> · {summary.chapter} · {t('lesson.minutes', { n: summary.estimatedMinutes })}
      </p>
      <h1>
        <span className="tag">[{t('lesson.course', { n: summary.number })}]</span> {summary.title}
      </h1>
      {track.meta.kind === 'langue' && (
        <div className="track-toolbar">
          <RomajiToggle />
        </div>
      )}
      {/* HTML généré au build depuis le Markdown de /content (contenu de confiance).
          Un clic sur une animation de traits la rejoue. */}
      <div className="prose" onClick={replayStrokes} dangerouslySetInnerHTML={{ __html: html }} />
      {exercise && (
        <div className="lesson-next">
          <Link className="button button-primary" to={`/${trackId}/${slug}/exercice`}>
            {t('lesson.goExercise')} : {exercise.title} →
          </Link>
        </div>
      )}
    </article>
  );
}

/** Rejoue l'animation CSS des traits : on remplace le SVG par une copie, ce qui relance l'animation. */
function replayStrokes(e: MouseEvent<HTMLDivElement>): void {
  const button = (e.target as Element).closest('.stroke-anim');
  const svg = button?.querySelector('svg');
  if (svg) svg.replaceWith(svg.cloneNode(true));
}

