// TaskFlow — la boîte à outils.

// 1. 90 → "1 h 30", 45 → "0 h 45", 120 → "2 h 00"
function formatDuration(minutes) {
  const hours = minutes / 60;
  // À compléter…
}

// 2. "Titre [P2]" — priorité 2 par défaut
function createLabel(title, priority) {
  return `${title} [P${priority}]`;
}

// 3. true si la durée dépasse 60 minutes (fonction fléchée)
const isLong = (minutes) => {
  minutes > 60;
};

// 4. Nouveau tableau : fn appliquée à chaque durée
function applyToAll(durations, fn) {
  // À compléter…
}

console.log(formatDuration(90));
console.log(createLabel("Réviser JavaScript"));
console.log(isLong(75));
console.log(applyToAll([30, 90], formatDuration));
