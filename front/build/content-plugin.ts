/**
 * Plugin Vite : expose le contenu sous forme de « modules virtuels ».
 *
 *   import { categories, lessonLoaders } from 'virtual:lc-content';
 *     → catégories → parcours → leçons (petit, chargé tout de suite)
 *
 *   lessonLoaders['programmation/typescript/01-introduction']()
 *     → import('virtual:lc-lesson/programmation/typescript/01-introduction') : le cours
 *       complet (HTML, énoncé, code), dans un fichier JS séparé, téléchargé
 *       seulement quand on ouvre la leçon.
 *
 * Ajouter une leçon = ajouter un dossier dans /content. Aucun code à modifier.
 */
import path from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';
import { allTracks, loadAllContent, loadLesson } from './content-loader.ts';

const MANIFEST_ID = 'virtual:lc-content';
const LESSON_PREFIX = 'virtual:lc-lesson/';
// Convention Rollup : un id résolu préfixé par \0 signale un module virtuel.
const RESOLVED_MANIFEST = '\0' + MANIFEST_ID;
const RESOLVED_LESSON = '\0' + LESSON_PREFIX;

export function contentPlugin(contentDir: string): Plugin {
  const dir = path.resolve(contentDir);
  return {
    name: 'lc-content',

    resolveId(id) {
      if (id === MANIFEST_ID) return RESOLVED_MANIFEST;
      if (id.startsWith(LESSON_PREFIX)) return '\0' + id;
      return null;
    },

    load(id) {
      if (id === RESOLVED_MANIFEST) {
        const categories = loadAllContent(dir);
        const loaders = allTracks(categories)
          .flatMap((t) => t.lessons.map((s) => `${t.meta.id}/${s.slug}`))
          .map((key) => `  ${JSON.stringify(key)}: () => import(${JSON.stringify(LESSON_PREFIX + key)}),`)
          .join('\n');
        return `export const categories = ${JSON.stringify(categories)};\nexport const lessonLoaders = {\n${loaders}\n};\n`;
      }
      if (id.startsWith(RESOLVED_LESSON)) {
        // "langues/japonais/kana/02-voyelles" → parcours "langues/japonais/kana", leçon "02-voyelles"
        const key = id.slice(RESOLVED_LESSON.length);
        const cut = key.lastIndexOf('/');
        const data = loadLesson(dir, key.slice(0, cut), key.slice(cut + 1));
        return `export default ${JSON.stringify(data)};`;
      }
      return null;
    },

    // En développement : recharger la page quand un fichier de contenu change.
    configureServer(server: ViteDevServer) {
      server.watcher.add(dir);
      const onChange = (file: string): void => {
        if (!file.startsWith(dir)) return;
        for (const mod of server.moduleGraph.idToModuleMap.values()) {
          if (mod.id?.startsWith('\0virtual:lc-')) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('change', onChange);
      server.watcher.on('add', onChange);
      server.watcher.on('unlink', onChange);
    },
  };
}
