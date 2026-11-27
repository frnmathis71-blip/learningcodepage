// @ts-check
/**
 * Moteur d'exécution isolé du code des élèves.
 *
 * Ce fichier est volontairement écrit en JavaScript « classique » (pas de
 * module, pas de build) : il est chargé tel quel par sandbox/index.html, dans
 * une iframe à origine opaque. `// @ts-check` demande quand même à TypeScript
 * de le vérifier dans l'éditeur grâce aux commentaires JSDoc.
 *
 * Chaîne d'exécution :
 *   page du site ──postMessage──► iframe (ce fichier) ──► Worker (lcExecute)
 * Le Worker peut être tué avec terminate() même pendant une boucle infinie :
 * c'est ce qui garantit le délai maximal.
 *
 * Il contient trois morceaux :
 *   1. lcExecute()         : exécute le JS compilé + les tests (fonction pure) ;
 *   2. lcWorkerBootstrap() : branche lcExecute sur les messages du Worker ;
 *   3. le code « page »    : reçoit les demandes du site, crée le Worker, gère le délai.
 * Les fonctions 1 et 2 sont converties en texte (toString) pour créer le Worker :
 * elles ne doivent donc utiliser AUCUNE variable extérieure.
 */
'use strict';

/**
 * @typedef {{ type: 'log', level: 'log'|'info'|'warn'|'error', text: string }} LogMessage
 * @typedef {{ name: string, passed: boolean, message?: string }} TestResult
 * @typedef {{ tests: TestResult[], runtimeError?: string }} ExecuteResult
 */

/**
 * @param {string} code  JavaScript à exécuter (code élève puis tests)
 * @param {(m: LogMessage) => void} emit  reçoit chaque console.log
 * @returns {Promise<ExecuteResult>}
 */
async function lcExecute(code, emit) {
  const MAX_LOGS = 500;
  let logCount = 0;

  /** Affichage lisible d'une valeur, comme dans la console du navigateur. */
  function format(value, depth = 0, seen = new WeakSet()) {
    const t = typeof value;
    if (value === null) return 'null';
    if (t === 'undefined') return 'undefined';
    if (t === 'string') return depth === 0 ? value : JSON.stringify(value);
    if (t === 'number' || t === 'boolean') return String(value);
    if (t === 'bigint') return value + 'n';
    if (t === 'symbol') return value.toString();
    if (t === 'function') return '[Function ' + (value.name || 'anonyme') + ']';
    if (value instanceof Error) return value.name + ': ' + value.message;
    if (seen.has(value)) return '[Circulaire]';
    if (depth > 4) return Array.isArray(value) ? '[Array]' : '[Object]';
    seen.add(value);
    if (Array.isArray(value)) {
      const items = value.slice(0, 100).map((v) => format(v, depth + 1, seen));
      if (value.length > 100) items.push('… ' + (value.length - 100) + ' de plus');
      return '[ ' + items.join(', ') + ' ]';
    }
    if (value instanceof Map) {
      const items = [...value].map(([k, v]) => format(k, depth + 1, seen) + ' => ' + format(v, depth + 1, seen));
      return 'Map(' + value.size + ') { ' + items.join(', ') + ' }';
    }
    if (value instanceof Set) {
      return 'Set(' + value.size + ') { ' + [...value].map((v) => format(v, depth + 1, seen)).join(', ') + ' }';
    }
    if (value instanceof Date) return value.toISOString();
    const ctor = value.constructor && value.constructor.name !== 'Object' ? value.constructor.name + ' ' : '';
    const entries = Object.keys(value).map((k) => k + ': ' + format(value[k], depth + 1, seen));
    return ctor + (entries.length ? '{ ' + entries.join(', ') + ' }' : '{}');
  }

  /** @param {'log'|'info'|'warn'|'error'} level */
  const makeLogger = (level) => (/** @type {unknown[]} */ ...args) => {
    logCount++;
    if (logCount > MAX_LOGS) {
      if (logCount === MAX_LOGS + 1) emit({ type: 'log', level: 'warn', text: '… sortie tronquée (plus de ' + MAX_LOGS + ' lignes)' });
      return;
    }
    emit({ type: 'log', level, text: args.map((a) => format(a)).join(' ') });
  };
  const fakeConsole = {
    log: makeLogger('log'),
    info: makeLogger('info'),
    warn: makeLogger('warn'),
    error: makeLogger('error'),
    table: makeLogger('log'),
  };
  // Remplace aussi la console globale (au cas où le code y accède via globalThis).
  /** @type {any} */ (globalThis).console = fakeConsole;

  /** Égalité « profonde » pour toEqual (objets, tableaux, Map, Set, dates). */
  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (a instanceof Date) return a.getTime() === b.getTime();
    if (a instanceof Map || a instanceof Set) return deepEqual([...a], [...b]);
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
  }

  /** Mini-bibliothèque d'assertions, inspirée de Jest/Vitest. */
  function expect(actual) {
    /** @param {boolean} negate */
    const build = (negate) => {
      /** @param {boolean} ok @param {string} msg */
      const check = (ok, msg) => {
        if (ok === negate) throw new Error(negate ? 'Contraire attendu : ' + msg : msg);
      };
      const f = (/** @type {unknown} */ v) => format(v, 1);
      return {
        toBe: (expected) => check(Object.is(actual, expected), 'attendu ' + f(expected) + ', reçu ' + f(actual)),
        toEqual: (expected) => check(deepEqual(actual, expected), 'attendu ' + f(expected) + ', reçu ' + f(actual)),
        toBeTruthy: () => check(Boolean(actual), 'valeur « vraie » attendue, reçu ' + f(actual)),
        toBeFalsy: () => check(!actual, 'valeur « fausse » attendue, reçu ' + f(actual)),
        toBeGreaterThan: (n) => check(actual > n, 'attendu > ' + n + ', reçu ' + f(actual)),
        toBeLessThan: (n) => check(actual < n, 'attendu < ' + n + ', reçu ' + f(actual)),
        toContain: (item) =>
          check(
            (typeof actual === 'string' || Array.isArray(actual)) && actual.includes(item),
            f(actual) + ' devrait contenir ' + f(item),
          ),
        toHaveLength: (n) => check(actual != null && actual.length === n, 'longueur ' + n + ' attendue, reçu ' + (actual == null ? f(actual) : actual.length)),
        toThrow: (part) => {
          if (typeof actual !== 'function') throw new Error('toThrow() attend une fonction : expect(() => …)');
          let threw = false;
          let message = '';
          try {
            actual();
          } catch (e) {
            threw = true;
            message = e instanceof Error ? e.message : String(e);
          }
          if (part === undefined) check(threw, 'une erreur devait être levée');
          else check(threw && message.includes(part), 'erreur contenant « ' + part + ' » attendue, reçu ' + (threw ? '« ' + message + ' »' : 'aucune erreur'));
        },
      };
    };
    return Object.assign(build(false), { not: build(true) });
  }

  // Minuteurs « surveillés » : on compte ceux qui sont en attente, pour
  // attendre la fin du code asynchrone (setTimeout, setInterval) avant de
  // déclarer l'exécution terminée. Le délai maximal reste la limite.
  const realSetTimeout = globalThis.setTimeout;
  const realClearTimeout = globalThis.clearTimeout;
  const realSetInterval = globalThis.setInterval;
  const realClearInterval = globalThis.clearInterval;
  /** @type {Set<unknown>} */
  const pendingTimers = new Set();
  const timers = {
    setTimeout: (/** @type {(...a: unknown[]) => void} */ fn, /** @type {number|undefined} */ ms, /** @type {unknown[]} */ ...args) => {
      const id = realSetTimeout(() => {
        pendingTimers.delete(id);
        fn(...args);
      }, ms);
      pendingTimers.add(id);
      return id;
    },
    clearTimeout: (/** @type {any} */ id) => {
      pendingTimers.delete(id);
      realClearTimeout(id);
    },
    setInterval: (/** @type {(...a: unknown[]) => void} */ fn, /** @type {number|undefined} */ ms, /** @type {unknown[]} */ ...args) => {
      const id = realSetInterval(fn, ms, ...args);
      pendingTimers.add(id);
      return id;
    },
    clearInterval: (/** @type {any} */ id) => {
      pendingTimers.delete(id);
      realClearInterval(id);
    },
  };
  /** Attend que les minuteurs en cours soient terminés (et les promesses résolues). */
  const settle = async () => {
    do {
      await new Promise((r) => realSetTimeout(r, pendingTimers.size ? 10 : 0));
    } while (pendingTimers.size > 0);
  };

  /** @type {{ name: string, fn: () => unknown }[]} */
  const registered = [];
  const test = (/** @type {string} */ name, /** @type {() => unknown} */ fn) => {
    registered.push({ name, fn });
  };

  // 1) Exécution du programme. `new Function` crée une fonction à partir du
  //    texte : les paramètres console/test/expect masquent les globales.
  try {
    const program = new Function('console', 'test', 'expect', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', code);
    program(fakeConsole, test, expect, timers.setTimeout, timers.clearTimeout, timers.setInterval, timers.clearInterval);
    await settle();
  } catch (e) {
    return { tests: [], runtimeError: format(e) };
  }

  // 2) Exécution des tests, un par un (ils peuvent être asynchrones).
  /** @type {TestResult[]} */
  const tests = [];
  for (const t of registered) {
    try {
      await t.fn();
      tests.push({ name: t.name, passed: true });
    } catch (e) {
      tests.push({ name: t.name, passed: false, message: e instanceof Error ? e.message : format(e) });
    }
  }
  await settle();
  return { tests };
}

/** Côté Worker : attend un message { code }, répond { type: 'done', ... }. */
function lcWorkerBootstrap() {
  self.addEventListener('unhandledrejection', (e) => {
    postMessage({ type: 'log', level: 'error', text: 'Promesse rejetée non gérée : ' + String(e.reason) });
  });
  self.onmessage = (e) => {
    // @ts-ignore — lcExecute est concaténé avant ce code dans le Worker.
    lcExecute(e.data.code, (m) => postMessage(m)).then((r) => postMessage(Object.assign({ type: 'done' }, r)));
  };
}

// ── 3. Partie « page » : uniquement quand on est dans l'iframe ────────────────
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const workerSource = lcExecute.toString() + '\n(' + lcWorkerBootstrap.toString() + ')();';
  const workerUrl = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));

  window.addEventListener('message', (event) => {
    // On n'accepte que les messages de la page qui nous contient.
    if (event.source !== window.parent) return;
    const data = event.data;
    if (!data || data.type !== 'run') return;
    const reply = (/** @type {object} */ msg) => window.parent.postMessage(Object.assign({ id: data.id }, msg), '*');

    const worker = new Worker(workerUrl);
    let finished = false;
    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      worker.terminate(); // arrête net, même une boucle infinie
      reply({ type: 'done', tests: [], timedOut: true });
    }, data.timeoutMs);

    worker.onmessage = (e) => {
      if (finished) return;
      if (e.data.type === 'done') {
        finished = true;
        clearTimeout(timer);
        worker.terminate();
        reply(Object.assign({}, e.data, { timedOut: false }));
      } else {
        reply(e.data);
      }
    };
    worker.onerror = (e) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      reply({ type: 'done', tests: [], timedOut: false, runtimeError: e.message || 'Erreur inconnue' });
    };
    worker.postMessage({ code: data.code });
  });

  window.parent.postMessage({ type: 'ready' }, '*');
}
