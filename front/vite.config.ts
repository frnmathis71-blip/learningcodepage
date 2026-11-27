import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { contentPlugin } from './build/content-plugin.ts';

// Configuration de Vite (serveur de développement + build de production).
export default defineConfig({
  plugins: [
    react(),
    // Transforme /content (Markdown + YAML) en modules JavaScript.
    contentPlugin('../content'),
  ],
  // Les Workers (compilateur TS, Monaco) sont produits en modules ES.
  worker: { format: 'es' },
  server: {
    port: 5173,
    // Autorise Vite à lire ../content, en dehors du dossier front/.
    fs: { allow: ['..'] },
  },
  build: {
    target: 'es2022',
    // Le compilateur TypeScript fait plusieurs Mo : c'est attendu, il est
    // chargé uniquement sur les pages d'exercice et mis en cache.
    chunkSizeWarningLimit: 10000,
  },
});
