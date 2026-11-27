// format.js — outils d'affichage de TaskFlow (fourni, ne pas modifier).

// Fonction interne : non exportée, donc invisible depuis les autres modules.
function pad(n) {
  return String(n).padStart(2, "0");
}

/** 90 → "1 h 30" */
export function formatDuration(minutes) {
  return `${Math.floor(minutes / 60)} h ${pad(minutes % 60)}`;
}

/** Longueur maximale d'un titre. */
export const MAX_TITLE_LENGTH = 50;

/** "Réviser le JS !" → "reviser-le-js" (export par défaut du module) */
export default function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
