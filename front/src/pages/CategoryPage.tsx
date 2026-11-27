import { Link } from 'react-router';
import { t } from '../i18n';
import type { CategoryData } from '../lib/content';
import { exerciseStore } from '../lib/storage';

/** Une catégorie (Programmation, Langues) : la liste de ses parcours. */
export function CategoryPage({ category }: { category: CategoryData }) {
  return (
    <div className="page page-narrow">
      <p className="breadcrumb">
        <Link to="/">{t('nav.home')}</Link>
      </p>
      <h1>{category.meta.title}</h1>
      <p className="lead">{category.meta.description}</p>
      <ul className="card-grid">
        {category.tracks.map((tr) => {
          const done = tr.lessons.filter((l) => exerciseStore.get(tr.meta.id, l.slug).completedAt).length;
          return (
            <li key={tr.meta.id} className="card">
              <h2>{tr.meta.title}</h2>
              <p>{tr.meta.description}</p>
              <p className="muted">{t('language.progress', { done, total: tr.lessons.length })}</p>
              <Link className="button button-primary" to={`/${tr.meta.id}`}>
                {done > 0 ? t('home.continue') : t('home.start')}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
