// TaskFlow — des rappels qui arrivent à l'heure.

// 1. Promesse tenue après ms millisecondes
function wait(ms) {
  setTimeout(() => {}, ms);
}

// 2. "⏰ message" après ms millisecondes
function remind(message, ms) {
  wait(ms);
  return "⏰ " + message;
}

// 3. Le résultat de promise, ou Error("Délai dépassé") après ms
function withTimeout(promise, ms) {
  return promise;
}

// 4. Lance tous les chargements en même temps
function loadAll(loaders) {
  // À compléter…
}

// 5. [n, n-1, …, 1], un nombre toutes les 10 ms
function countdown(n) {
  // À compléter…
}

remind("Pause terminée !", 100).then((m) => console.log(m));
