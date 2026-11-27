// TaskFlow — la boîte à outils (corrigé).

// 1. Math.floor garde la partie entière des heures, % donne les minutes restantes.
//    padStart(2, "0") écrit toujours les minutes sur deux chiffres.
function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours} h ${String(rest).padStart(2, "0")}`;
}

// 2. Valeur par défaut : utilisée quand on n'envoie pas de priorité.
function createLabel(title, priority = 2) {
  return `${title} [P${priority}]`;
}

// 3. Forme courte : sans accolades, le résultat est renvoyé automatiquement.
//    (Avec accolades, il fallait écrire return !)
const isLong = (minutes) => minutes > 60;

// 4. fn est une fonction reçue en paramètre (un « callback ») :
//    on l'appelle sur chaque élément et on range les résultats.
function applyToAll(durations, fn) {
  const result = [];
  for (const d of durations) {
    result.push(fn(d));
  }
  return result;
}

console.log(formatDuration(90));
console.log(createLabel("Réviser JavaScript"));
console.log(isLong(75));
console.log(applyToAll([30, 90], formatDuration));
