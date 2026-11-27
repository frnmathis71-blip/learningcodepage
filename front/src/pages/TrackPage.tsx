import { useState } from 'react';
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
  const [, refresh] = useState(0); // pour réafficher après un déverrouillage manuel
  const done = lessons.filter((l) => exerciseStore.get(meta.id, l.slug).completedAt).length;

  /** Déblocage progressif : une leçon est ouverte si ses leçons requises sont
   *  validées (test de maîtrise réussi), ou si on l'a déverrouillée à la main. */
  const isCompleted = (slug: string): boolean => exerciseStore.get(meta.id, slug).completedAt !== null;
  const isOpen = (l: LessonSummary): boolean => exerciseStore.get(meta.id, l.slug).unlocked || l.requires.every(isCompleted);
  const unlock = (l: LessonSummary): void => {
    if (!window.confirm(t('lock.confirm', { title: l.title }))) return;
    exerciseStore.update(meta.id, l.slug, { unlocked: true });
    refresh((n) => n + 1);
  };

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
              const completed = isCompleted(l.slug);
              if (!isOpen(l)) {
                return (
                  <li key={l.slug}>
                    <div className="lesson-link lesson-locked">
                      <span className="lesson-number" aria-hidden="true">
                        🔒
                      </span>
                      <span className="lesson-title">
                        {l.number}. {l.title}
                        <span className="muted"> — {t('lock.reason')}</span>
                      </span>
                      <button type="button" className="button button-ghost" onClick={() => unlock(l)}>
                        {t('lock.unlock')}
                      </button>
                    </div>
                  </li>
                );
              }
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
