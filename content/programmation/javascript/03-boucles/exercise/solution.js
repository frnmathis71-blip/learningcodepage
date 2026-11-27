// TaskFlow — statistiques de la liste de tâches (corrigé).

// 1. Le compteur i doit avancer à CHAQUE tour (en dehors du if),
//    sinon la condition reste vraie pour toujours.
function countDone(doneFlags) {
  let count = 0;
  let i = 0;
  while (i < doneFlags.length) {
    if (doneFlags[i]) {
      count++;
    }
    i++;
  }
  return count;
}

// 2. for…of : pas d'indice à gérer, donc pas d'erreur « d'un de trop ».
function totalMinutes(durations) {
  let total = 0;
  for (const minutes of durations) {
    total += minutes;
  }
  return total;
}

// 3. On a besoin de l'indice : boucle for classique.
//    return i arrête tout dès qu'on a trouvé ; -1 si on arrive au bout.
function firstUrgentIndex(priorities) {
  for (let i = 0; i < priorities.length; i++) {
    if (priorities[i] === 1) {
      return i;
    }
  }
  return -1;
}

console.log("Terminées :", countDone([true, false, true]));
console.log("Total :", totalMinutes([30, 15, 45]), "min");
console.log("Première urgente :", firstUrgentIndex([3, 2, 1, 1]));
