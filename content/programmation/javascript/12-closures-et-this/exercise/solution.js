// TaskFlow — le minuteur Pomodoro (corrigé).

// 1. count vit dans la closure : seules les trois fonctions y ont accès.
function createCounter(start = 0) {
  let count = start;
  return {
    increment: () => {
      count++;
    },
    decrement: () => {
      count--;
    },
    value: () => count,
  };
}

// 2. Chaque appel de createIdGenerator crée SON propre « last ».
function createIdGenerator(prefix) {
  let last = 0;
  return () => `${prefix}-${++last}`;
}

// 3. called et result sont mémorisés entre les appels grâce à la closure.
function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      result = fn(...args);
      called = true;
    }
    return result;
  };
}

// 4. Fonction fléchée dans forEach : elle reprend le this de addMinutes.
//    bind(this) fixe le this de tick, même une fois la fonction détachée.
const pomodoro = {
  minutes: 0,
  tick() {
    this.minutes++;
  },
  addMinutes(list) {
    list.forEach((m) => {
      this.minutes += m;
    });
  },
  getTicker() {
    return this.tick.bind(this);
  },
};

pomodoro.addMinutes([5, 10]);
const ticker = pomodoro.getTicker();
ticker();
console.log(pomodoro.minutes);
