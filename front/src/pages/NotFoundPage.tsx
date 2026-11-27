import { Link } from 'react-router';
import { t } from '../i18n';

export function NotFoundPage() {
  return (
    <div className="page page-narrow">
      <h1>{t('notFound.title')}</h1>
      <Link to="/">{t('notFound.back')}</Link>
    </div>
  );
}
