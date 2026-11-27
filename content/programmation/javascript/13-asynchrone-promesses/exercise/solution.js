// TaskFlow — des rappels qui arrivent à l'heure (corrigé).

// 1. On « emballe » setTimeout dans une promesse : resolve est appelé à la fin.
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 2. then transforme la valeur une fois l'attente terminée.
function remind(message, ms) {
  return wait(ms).then(() => "⏰ " + message);
}

// 3. Course entre la vraie promesse et un « chronomètre » qui échoue.
function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error("Délai dépassé")), ms);
  });
  return Promise.race([promise, timeout]);
}

// 4. map APPELLE chaque fonction : tout démarre en même temps.
function loadAll(loaders) {
  return Promise.all(loaders.map((load) => load()));
}

// 5. Une chaîne de then : chaque étape attend 10 ms puis ajoute un nombre.
function countdown(n) {
  let chain = Promise.resolve([]);
  for (let i = n; i >= 1; i--) {
    chain = chain.then((list) => wait(10).then(() => [...list, i]));
  }
  return chain;
}

remind("Pause terminée !", 100).then((m) => console.log(m));
