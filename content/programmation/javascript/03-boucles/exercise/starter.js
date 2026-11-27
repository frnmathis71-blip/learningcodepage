// TaskFlow — statistiques de la liste de tâches.

// 1. Nombre de tâches terminées (nombre de true dans le tableau)
function countDone(doneFlags) {
  let count = 0;
  let i = 0;
  while (i < doneFlags.length) {
    if (doneFlags[i]) {
      count++;
    }
  }
  return count;
}

// 2. Somme des durées, en minutes
function totalMinutes(durations) {
  let total = 0;
  for (let i = 0; i <= durations.length; i++) {
    total += durations[i];
  }
  return total;
}

// 3. Indice de la première priorité égale à 1, ou -1 s'il n'y en a pas
function firstUrgentIndex(priorities) {
  // À compléter…
  return -1;
}

console.log("Terminées :", countDone([true, false, true]));
console.log("Total :", totalMinutes([30, 15, 45]), "min");
console.log("Première urgente :", firstUrgentIndex([3, 2, 1, 1]));
