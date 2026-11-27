/**
 * Internationalisation minimale.
 *
 * Tous les textes de l'interface sont dans src/i18n/<langue>.json et appelés
 * par une clé : t('exercise.run'). Traduire le site = ajouter en.json.
 * Les {paramètres} sont remplacés : t('home.lessons', { count: 3 }).
 */
import fr from './fr.json';

export type MessageKey = keyof typeof fr;
type Params = Record<string, string | number>;

const messages: Record<MessageKey, string> = fr;

export function t(key: MessageKey, params: Params = {}): string {
  return messages[key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}
