// TaskFlow — priorités et urgences (corrigé).

// 1. === compare aussi le type : le texte "1" n'est pas le nombre 1.
//    Le else final garantit qu'on renvoie TOUJOURS une valeur.
function priorityLabel(priority) {
  if (priority === 1) {
    return "haute";
  } else if (priority === 2) {
    return "moyenne";
  } else if (priority === 3) {
    return "basse";
  } else {
    return "inconnue";
  }
}

// 2. Les DEUX conditions doivent être vraies : && (et non ||).
function isUrgent(priority, isDone) {
  return priority === 1 && !isDone;
}

// 3. "" et undefined sont falsy : || les remplace par la valeur par défaut.
function displayTitle(title) {
  return title || "(sans titre)";
}

console.log(priorityLabel(1), priorityLabel(3), priorityLabel("1"));
console.log(isUrgent(1, false), isUrgent(2, false));
console.log(displayTitle("Acheter du café"), displayTitle(""));
