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
  // saved = dernière valeur écrite (au départ, celle qu'on vient de charger) :
  // tant que rien n'a changé, on n'écrit rien.
  const latest = useRef({ value, save, saved: value });
  latest.current.value = value;
  latest.current.save = save;

  const flush = (): void => {
    if (latest.current.value === latest.current.saved) return;
    latest.current.saved = latest.current.value;
    latest.current.save(latest.current.value);
  };

  useEffect(() => {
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
