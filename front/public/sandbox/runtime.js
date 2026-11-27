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
 * @typedef {{ modules: Record<string, string>, entries: string[] }} ModuleProgram
 *   Programme en plusieurs fichiers (modules CommonJS produits par le compilateur) :
 *   `entries` sont exécutés dans l'ordre (ex. main puis tests), `require` relie le reste.
 * @typedef {{ globals?: Record<string, unknown>, timeoutMs?: number }} ExecuteOptions
 *   globals : variables supplémentaires visibles par le code (document, window… pour le DOM).
 */

/**
 * @param {string | ModuleProgram} program  JavaScript à exécuter (code élève puis tests)
 * @param {(m: LogMessage) => void} emit  reçoit chaque console.log
 * @param {ExecuteOptions} [options]
 * @returns {Promise<ExecuteResult>}
 */
async function lcExecute(program, emit, options = {}) {
  const MAX_LOGS = 500;
  let logCount = 0;
  // Garde des boucles (insérée par le compilateur pour le code exécuté hors Worker) :
  // au-delà du délai, on lève une erreur au lieu de geler la page.
  const deadline = Date.now() + (options.timeoutMs ?? 3000);
  const __lcLoopGuard = () => {
    if (Date.now() > deadline) throw new Error('Délai dépassé : y a-t-il une boucle infinie ?');
  };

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

  // Variables visibles par le code : on les passe en PARAMÈTRES de la fonction
  // créée par `new Function`, ce qui masque les globales du même nom.
  /** @type {Record<string, unknown>} */
  const scope = Object.assign(
    { console: fakeConsole, test, expect, __lcLoopGuard },
    timers,
    options.globals ?? {},
  );
  const names = Object.keys(scope);
  const values = names.map((n) => scope[n]);

  /** Chargeur de modules minimal (CommonJS) : chaque fichier n'est exécuté qu'une fois. */
  const runModules = (/** @type {ModuleProgram} */ prog) => {
    const strip = (/** @type {string} */ name) => name.replace(/^\.\//, '').replace(/\.(js|ts)$/, '');
    /** @type {Record<string, string>} */
    const sources = {};
    for (const [name, src] of Object.entries(prog.modules)) sources[strip(name)] = src;
    /** @type {Record<string, { exports: any }>} */
    const cache = {};
    const require = (/** @type {string} */ spec) => {
      const key = strip(spec);
      if (cache[key]) return cache[key].exports;
      if (!(key in sources)) throw new Error('Module introuvable : ' + spec);
      const module = { exports: {} };
      cache[key] = module;
      new Function(...names, 'exports', 'require', 'module', sources[key])(...values, module.exports, require, module);
      return module.exports;
    };
    for (const entry of prog.entries) require(entry);
  };

  // 1) Exécution du programme.
  try {
    if (typeof program === 'string') new Function(...names, program)(...values);
    else runModules(program);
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

/**
 * Stockage en mémoire qui imite localStorage. L'iframe d'exécution a une origine
 * « opaque » : le vrai localStorage y est interdit (c'est voulu, pour
 * l'isolation). Les exercices sur le stockage utilisent donc ce substitut.
 */
function lcMemoryStorage() {
  /** @type {Map<string, string>} */
  const data = new Map();
  return {
    getItem: (/** @type {string} */ k) => (data.has(String(k)) ? data.get(String(k)) : null),
    setItem: (/** @type {string} */ k, /** @type {unknown} */ v) => void data.set(String(k), String(v)),
    removeItem: (/** @type {string} */ k) => void data.delete(String(k)),
    clear: () => data.clear(),
    key: (/** @type {number} */ i) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
}

/** Côté Worker : attend un message { code }, répond { type: 'done', ... }. */
function lcWorkerBootstrap() {
  self.addEventListener('unhandledrejection', (e) => {
    postMessage({ type: 'log', level: 'error', text: 'Promesse rejetée non gérée : ' + String(e.reason) });
  });
  self.onmessage = (e) => {
    // @ts-ignore — lcExecute est concaténé avant ce code dans le Worker.
    lcExecute(e.data.code, (m) => postMessage(m), { timeoutMs: e.data.timeoutMs }).then((r) => postMessage(Object.assign({ type: 'done' }, r)));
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
    if (!data || (data.type !== 'run' && data.type !== 'run-dom')) return;
    const reply = (/** @type {object} */ msg) => window.parent.postMessage(Object.assign({ id: data.id }, msg), '*');

    // Mode DOM : le code s'exécute DANS cette page (visible dans l'aperçu), avec
    // le HTML et le CSS de l'exercice. Pas de Worker ici (pas de document dans
    // un Worker) : c'est la garde insérée dans les boucles qui protège du gel.
    if (data.type === 'run-dom') {
      document.body.innerHTML = data.html || '';
      const style = document.createElement('style');
      style.textContent = 'body{font-family:system-ui,sans-serif;margin:12px;line-height:1.5}' + (data.css || '');
      document.head.appendChild(style);
      lcExecute(data.code, (m) => reply(m), {
        timeoutMs: data.timeoutMs,
        globals: { document, window, localStorage: lcMemoryStorage(), Event: window.Event },
      })
        .then((r) => reply(Object.assign({ type: 'done', timedOut: false }, r)))
        .catch((e) => reply({ type: 'done', tests: [], timedOut: false, runtimeError: String(e) }));
      return;
    }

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
    worker.postMessage({ code: data.code, timeoutMs: data.timeoutMs });
  });

  window.parent.postMessage({ type: 'ready' }, '*');
}
