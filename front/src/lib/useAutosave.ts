import { useEffect, useRef } from 'react';

/**
 * Sauvegarde automatique « anti-rafale » : on attend `delayMs` sans frappe
 * avant d'écrire, pour ne pas sauvegarder à chaque touche.
 *
 * Piège évité : si l'élève recharge ou quitte la page pendant ce délai, la
 * dernière modification serait perdue. On force donc une sauvegarde
 * immédiate quand la page se ferme (événement pagehide) ou quand le
 * composant disparaît (changement de page dans le site).
 */
export function useAutosave(value: string, save: (value: string) => void, delayMs = 500): void {
  const latest = useRef({ value, save, dirty: false });
  latest.current.value = value;
  latest.current.save = save;

  const flush = (): void => {
    if (!latest.current.dirty) return;
    latest.current.dirty = false;
    latest.current.save(latest.current.value);
  };

  useEffect(() => {
    latest.current.dirty = true;
    const id = window.setTimeout(flush, delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);

  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);
}
