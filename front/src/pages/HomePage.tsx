import { Link } from 'react-router';
import { t } from '../i18n';
import { getLanguages } from '../lib/content';

export function HomePage() {
  return (
    <div className="page page-narrow">
      <h1>{t('home.title')}</h1>
      <p className="lead">{t('home.intro')}</p>
      <ul className="card-grid">
        {getLanguages().map(({ meta, lessons }) => (
          <li key={meta.id} className="card">
            <h2>{meta.title}</h2>
            <p>{meta.description}</p>
            <p className="muted">{t('home.lessons', { count: lessons.length })}</p>
            <Link className="button button-primary" to={`/${meta.id}`}>
              {t('home.start')}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
