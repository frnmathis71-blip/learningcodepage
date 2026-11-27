/** Tests du moteur d'exécution (assertions, formatage, asynchrone, délai). */
import { describe, expect, test } from 'vitest';
import { execute } from './node-runner';

async function exec(code: string, timeoutMs = 3000) {
  const r = await execute(code, timeoutMs);
  return { ...r, logs: r.logs.map((l) => l.text) };
}

describe('exécution', () => {
  test('capture console.log avec un formatage lisible', async () => {
    const r = await exec('console.log("a", 1, [1, "b"], { x: { y: true } }, null, undefined);');
    expect(r.logs).toEqual(['a 1 [ 1, "b" ] { x: { y: true } } null undefined']);
  });

  test('signale une erreur non rattrapée', async () => {
    const r = await exec('throw new TypeError("oups");');
    expect(r.runtimeError).toBe('TypeError: oups');
  });

  test('exécute les tests, y compris asynchrones', async () => {
    const r = await exec(`
      test("ok", () => expect(1 + 1).toBe(2));
      test("ko", () => expect([1, 2]).toEqual([1, 3]));
      test("async", async () => { await Promise.resolve(); expect("abc").toContain("b"); });
      test("throw", () => expect(() => { throw new Error("boum"); }).toThrow("boum"));
      test("not", () => expect(3).not.toBe(4));
    `);
    expect(r.tests.map((t) => [t.name, t.passed])).toEqual([
      ['ok', true],
      ['ko', false],
      ['async', true],
      ['throw', true],
      ['not', true],
    ]);
    expect(r.tests[1]!.message).toBe('attendu [ 1, 3 ], reçu [ 1, 2 ]');
  });

  test('gère les références circulaires', async () => {
    const r = await exec('const o = { a: 1 }; o.self = o; console.log(o);');
    expect(r.logs[0]).toBe('{ a: 1, self: [Circulaire] }');
  });

  test('arrête une boucle infinie au bout du délai', async () => {
    const r = await exec('console.log("avant"); while (true) {}', 300);
    expect(r.timedOut).toBe(true);
    expect(r.logs).toEqual(['avant']);
  });
});

describe('code asynchrone', () => {
  test('attend la fin des setTimeout avant de terminer', async () => {
    const r = await exec('setTimeout(() => console.log("plus tard"), 30); console.log("tout de suite");');
    expect(r.logs).toEqual(['tout de suite', 'plus tard']);
  });

  test('clearTimeout annule un minuteur', async () => {
    const r = await exec('const id = setTimeout(() => console.log("jamais"), 20); clearTimeout(id);');
    expect(r.logs).toEqual([]);
  });
});
