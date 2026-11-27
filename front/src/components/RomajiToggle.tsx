import { t } from '../i18n';
import { setShowRomaji, useShowRomaji } from '../lib/romaji';

/** Interrupteur « Afficher le romaji » (pages de japonais). */
export function RomajiToggle() {
  const show = useShowRomaji();
  return (
    <label className="switch">
      <input type="checkbox" checked={show} onChange={(e) => setShowRomaji(e.target.checked)} />
      <span>{t('romaji.show')}</span>
    </label>
  );
}
