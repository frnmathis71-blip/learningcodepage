/**
 * Thème clair / sombre.
 *
 * Le thème effectif = choix de l'utilisateur s'il existe, sinon préférence du
 * système (prefers-color-scheme). Il est posé sur <html data-theme="…"> et
 * tout le CSS en découle via des variables CSS.
 */
import { useSyncExternalStore } from 'react';
import { prefsStore, type Theme } from './storage';

const media = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function current(): Theme {
  return prefsStore.getTheme() ?? (media.matches ? 'dark' : 'light');
}

function apply(): void {
  document.documentElement.dataset.theme = current();
  listeners.forEach((l) => l());
}

media.addEventListener('change', apply);
apply();

export function setTheme(theme: Theme): void {
  prefsStore.setTheme(theme);
  apply();
}

/** Hook React : renvoie le thème courant et se met à jour s'il change. */
export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    current,
  );
}
