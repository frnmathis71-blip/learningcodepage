// TaskFlow — le tableau de bord, sans boucle (corrigé).

// 1. map transforme chaque élément → nouveau tableau.
function upperTitles(titles) {
  return titles.map((t) => t.toUpperCase());
}

// 2. filter garde les éléments pour lesquels la fonction renvoie true.
function longTasks(durations) {
  return durations.filter((m) => m > 30);
}

// 3. Valeur de départ 0 : indispensable pour un tableau vide.
function totalMinutes(durations) {
  return durations.reduce((sum, m) => sum + m, 0);
}

// 4. some : « existe-t-il au moins un élément qui… ? »
function hasUrgent(priorities) {
  return priorities.some((p) => p === 1);
}

// 5. Copie avec [...], puis tri numérique (a - b) : l'original reste intact.
function sortedDurations(durations) {
  return [...durations].sort((a, b) => a - b);
}

// 6. Nouveau tableau : on « étale » les anciens titres puis on ajoute le nouveau.
function addTitle(titles, title) {
  return [...titles, title];
}

const durations = [45, 10, 120, 30];
console.log(upperTitles(["lire", "coder"]));
console.log(longTasks(durations));
console.log(totalMinutes(durations));
console.log(sortedDurations(durations), "— original :", durations);
