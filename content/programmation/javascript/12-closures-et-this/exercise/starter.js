// TaskFlow — le minuteur Pomodoro.

// 1. { increment, decrement, value } avec un compteur privé
function createCounter(start = 0) {
  // À compléter…
}

// 2. Fonction qui produit "T-1", "T-2"…
function createIdGenerator(prefix) {
  return () => `${prefix}-1`;
}

// 3. N'appelle fn qu'une seule fois
function once(fn) {
  return (...args) => fn(...args);
}

// 4. this se perd : à corriger
const pomodoro = {
  minutes: 0,
  tick() {
    this.minutes++;
  },
  addMinutes(list) {
    list.forEach(function (m) {
      this.minutes += m;
    });
  },
  getTicker() {
    return this.tick;
  },
};

pomodoro.addMinutes([5, 10]);
const ticker = pomodoro.getTicker();
ticker();
console.log(pomodoro.minutes);
