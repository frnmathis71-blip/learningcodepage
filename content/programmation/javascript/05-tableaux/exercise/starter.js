// TaskFlow — le tableau de bord, sans boucle.

// 1. Titres en majuscules
function upperTitles(titles) {
  // À compléter avec map
}

// 2. Durées strictement supérieures à 30
function longTasks(durations) {
  // À compléter avec filter
}

// 3. Somme des durées (0 si le tableau est vide)
function totalMinutes(durations) {
  return durations.reduce((sum, m) => sum + m);
}

// 4. true si au moins une priorité vaut 1
function hasUrgent(priorities) {
  // À compléter avec some
}

// 5. Durées triées numériquement, SANS modifier le tableau reçu
function sortedDurations(durations) {
  return durations.sort();
}

// 6. Nouveau tableau avec le titre ajouté, SANS modifier le tableau reçu
function addTitle(titles, title) {
  titles.push(title);
  return titles;
}

const durations = [45, 10, 120, 30];
console.log(upperTitles(["lire", "coder"]));
console.log(longTasks(durations));
console.log(totalMinutes(durations));
console.log(sortedDurations(durations), "— original :", durations);
