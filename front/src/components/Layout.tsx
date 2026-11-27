import { Link, NavLink, Outlet } from 'react-router';
import { t } from '../i18n';
import { setTheme, useTheme } from '../lib/theme';

/** Gabarit commun : lien d'évitement, en-tête, contenu, pied de page. */
export function Layout() {
  const theme = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <>
      {/* Accessibilité : premier élément atteint avec Tab, saute la navigation. */}
      <a className="skip-link" href="#main">
        {t('nav.skip')}
      </a>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-logo" aria-hidden="true">LC</span> {t('app.name')}
        </Link>
        <nav aria-label="Navigation principale">
          <NavLink to="/" end>
            {t('nav.home')}
          </NavLink>
          <NavLink to="/bac-a-sable">{t('nav.sandbox')}</NavLink>
          <button
            type="button"
            className="icon-button"
            onClick={() => setTheme(next)}
            aria-label={next === 'dark' ? t('theme.toDark') : t('theme.toLight')}
            title={next === 'dark' ? t('theme.toDark') : t('theme.toLight')}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        {t('footer.text')} · <Link to="/credits">{t('footer.credits')}</Link>
      </footer>
    </>
  );
}
