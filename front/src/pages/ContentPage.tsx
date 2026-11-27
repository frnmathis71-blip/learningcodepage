/**
 * Aiguillage de toutes les URL du contenu (catégories, parcours, cours,
 * exercices). Les identifiants de parcours ayant une profondeur variable
 * (programmation/typescript, langues/japonais/kana), on analyse l'URL
 * nous-mêmes au lieu de déclarer une route par niveau.
 */
import { lazy, Suspense } from 'react';
import { Navigate, useLocation } from 'react-router';
import { t } from '../i18n';
import { resolveContentPath } from '../lib/content';
import { CategoryPage } from './CategoryPage';
import { LessonPage } from './LessonPage';
import { NotFoundPage } from './NotFoundPage';
import { TrackPage } from './TrackPage';

const ExercisePage = lazy(() => import('./ExercisePage'));

export function ContentPage() {
  const { pathname } = useLocation();
  const route = resolveContentPath(pathname);
  switch (route.kind) {
    case 'category':
      return <CategoryPage category={route.category} />;
    case 'track':
      return <TrackPage track={route.track} />;
    case 'lesson':
      return <LessonPage track={route.track} slug={route.slug} />;
    case 'exercise':
      return (
        <Suspense fallback={<p className="page">{t('lesson.loading')}</p>}>
          <ExercisePage track={route.track} slug={route.slug} />
        </Suspense>
      );
    case 'redirect':
      return <Navigate to={route.to} replace />;
    case 'not-found':
      return <NotFoundPage />;
  }
}
