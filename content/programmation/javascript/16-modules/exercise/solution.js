// main.js — votre module (corrigé).

// Défaut sans accolades (nom libre), nommés entre accolades (mêmes noms).
import slugify, { formatDuration, MAX_TITLE_LENGTH } from "./format.js";

// « export » devant la déclaration : visible par les autres modules.
export const PRIORITY_LABELS = { 1: "haute", 2: "moyenne", 3: "basse" };

export function describeTask(task) {
  return `${task.title} (${PRIORITY_LABELS[task.priority]}, ${formatDuration(task.minutes)})`;
}

// Un seul export par défaut par fichier : la fonction principale du module.
export default function createTask(title, priority = 2, minutes = 30) {
  if (title.length > MAX_TITLE_LENGTH) {
    throw new Error("Titre trop long");
  }
  return { title, priority, minutes, slug: slugify(title) };
}

console.log(describeTask(createTask("Réviser les modules", 1, 45)));
