// TaskFlow — priorités et urgences.

// 1. 1 → "haute", 2 → "moyenne", 3 → "basse", sinon "inconnue"
function priorityLabel(priority) {
  if (priority == 1) {
    return "haute";
  } else if (priority == 2) {
    return "moyenne";
  }
  // À compléter…
}

// 2. Urgente = priorité 1 ET pas encore terminée
function isUrgent(priority, isDone) {
  return priority === 1 || !isDone;
}

// 3. Le titre, ou "(sans titre)" s'il est vide ou absent
function displayTitle(title) {
  return title;
}

console.log(priorityLabel(1), priorityLabel(3), priorityLabel("1"));
console.log(isUrgent(1, false), isUrgent(2, false));
console.log(displayTitle("Acheter du café"), displayTitle(""));
