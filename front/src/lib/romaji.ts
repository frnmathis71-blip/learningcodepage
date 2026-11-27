/**
 * Afficher ou masquer le romaji (lecture en lettres latines) sous les
 * caractères japonais, pour apprendre à s'en passer progressivement.
 * Même principe que le thème : un attribut sur <html> (data-romaji="off"),
 * et le CSS masque tous les éléments .romaji.
 */
import { useSyncExternalStore } from 'react';
import { prefsStore } from './storage';

const listeners = new Set<() => void>();

function apply(): void {
  document.documentElement.dataset.romaji = prefsStore.getShowRomaji() ? 'on' : 'off';
  listeners.forEach((l) => l());
}
apply();

export function setShowRomaji(show: boolean): void {
  prefsStore.setShowRomaji(show);
  apply();
}

export function useShowRomaji(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    prefsStore.getShowRomaji,
  );
}
