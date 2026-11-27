import { Link } from 'react-router';
import { t } from '../i18n';
import { getCategories } from '../lib/content';

/** Accueil : une carte par catégorie, avec ses parcours. */
export function HomePage() {
  return (
    <div className="page page-narrow">
      <h1>{t('home.title')}</h1>
      <p className="lead">{t('home.intro')}</p>
      <ul className="card-grid">
        {getCategories().map(({ id, meta, tracks }) => (
          <li key={id} className="card category-card">
            <div className="category-icon" aria-hidden="true" lang={id === 'langues' ? 'ja' : undefined}>
              {meta.icon}
            </div>
            <h2>
              <Link to={`/${id}`}>{meta.title}</Link>
            </h2>
            <p>{meta.description}</p>
            <ul className="track-links">
              {tracks.map((tr) => (
                <li key={tr.meta.id}>
                  <Link to={`/${tr.meta.id}`}>{tr.meta.title}</Link>{' '}
                  <span className="muted">· {t('home.lessons', { count: tr.lessons.length })}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
