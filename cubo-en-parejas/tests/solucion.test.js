const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../js/cubo.js'); require('../js/algoritmos.js'); require('../js/solucion.js'); require('../js/frases.js'); require('../js/guia.js');
const C = globalThis.Cubo, A = globalThis.Algoritmos, S = globalThis.Solucion, G = globalThis.Guia;
const N = Number(process.env.N || 150);

test('la tabla de la cruz cubre las 190 080 posiciones y ninguna pasa de 8 giros', () => {
  const t = S.tablaCruz();
  let total = 0, max = 0;
  for (const d of t) if (d !== 255) { total++; max = Math.max(max, d); }
  assert.equal(total, 190080);
  assert.equal(max, 8);
});

test('la cruz queda resuelta y como mucho un giro por encima del óptimo', () => {
  for (let k = 0; k < N; k++) {
    const s = C.aplicar(C.resuelto(), C.mezcla(20)), movs = S.cruz(s);
    assert.ok(movs.length <= S.distanciaCruz(s) + 1);
    assert.ok(S.cruzHecha(C.aplicar(s, movs)));
  }
});

test('hay 41 casos de F2L distintos, repartidos como en las tablas clásicas', () => {
  assert.equal(S.CASOS.length, 41);
  const por = {};
  for (const c of S.CASOS) por[c.familia] = (por[c.familia] || 0) + 1;
  assert.deepEqual(por, { directos: 4, lado: 12, arriba: 8, esquinaDentro: 6, aristaDentro: 6, ambasDentro: 5 });
});

test('cada caso de F2L mete su pareja sin tocar la cruz ni las otras tres', () => {
  for (const c of S.CASOS) {
    assert.ok(S.cruzHecha(c.inicio), c.id);
    assert.equal(S.parejasHechas(c.inicio).filter(Boolean).length, 3, c.id);
    const fin = C.aplicar(c.inicio, c.movs);
    assert.ok(S.f2lHecho(fin), c.id + ' ' + c.movs.join(' '));
    assert.ok(c.movs.length <= 12, c.id + ' es demasiado largo');
  }
});

test('los cuatro casos directos usan un solo gatillo', () => {
  const algs = S.CASOS.filter((c) => c.familia === 'directos').map((c) => c.movs.join(' ')).sort();
  assert.deepEqual(algs, ["F' U' F", "R U R'", "U R U' R'", "U' F' U F"]);
});

test('el F2L se completa desde cualquier mezcla y solo toca huecos abiertos', () => {
  for (let k = 0; k < N; k++) {
    let s = C.aplicar(C.resuelto(), C.mezcla(20));
    s = C.aplicar(s, S.cruz(s));
    let hechas = S.parejasHechas(s).filter(Boolean).length;
    for (const paso of S.f2l(s)) {
      s = C.aplicar(s, paso.movs);
      assert.ok(S.cruzHecha(s));
      const ahora = S.parejasHechas(s).filter(Boolean).length;
      assert.ok(ahora > hechas);
      hechas = ahora;
    }
    assert.equal(hechas, 4);
  }
});

test('los algoritmos de la última capa conservan las dos primeras', () => {
  for (const a of [...A.OLL_ARISTAS, ...A.OLL_ESQUINAS, ...A.PLL_ESQUINAS, ...A.PLL_ARISTAS])
    assert.ok(S.f2lHecho(C.aplicar(C.resuelto(), a.alg)), a.id);
});

test('cada caso de última capa cumple lo que promete en su paso', () => {
  const caso = (a) => C.aplicar(C.resuelto(), C.invertir(a.alg));
  for (const a of A.OLL_ARISTAS) { assert.ok(!S.cruzArriba(caso(a)), a.id); assert.ok(S.cruzArriba(C.aplicar(caso(a), a.alg))); }
  for (const a of A.OLL_ESQUINAS) { assert.ok(S.cruzArriba(caso(a)), a.id); assert.ok(!S.caraArriba(caso(a)), a.id); }
  for (const a of A.PLL_ESQUINAS) { assert.ok(S.caraArriba(caso(a)), a.id); assert.ok(!S.esquinasHechas(caso(a)), a.id); }
  for (const a of A.PLL_ARISTAS) { assert.ok(S.esquinasHechas(caso(a)), a.id); assert.ok(!C.estaResuelto(caso(a)), a.id); }
});

test('cada giro de los algoritmos de última capa tiene su frase', () => {
  for (const a of [...A.OLL_ARISTAS, ...A.OLL_ESQUINAS, ...A.PLL_ESQUINAS, ...A.PLL_ARISTAS]) {
    const n = a.trozos.reduce((t, x) => t + x.frases.length, 0);
    assert.equal(n, C.parsear(a.alg).length, a.id);
    assert.equal(a.trozos.map((t) => t.alg).join(' '), a.alg, a.id);
    for (const t of a.trozos) assert.equal(t.frases.length, C.parsear(t.alg).length, `${a.id}: ${t.alg}`);
  }
});

test('la solución completa resuelve cualquier mezcla y cada giro lleva frase', () => {
  let suma = 0;
  for (let k = 0; k < N; k++) {
    const s = C.aplicar(C.resuelto(), C.mezcla(20)), r = G.completa(s);
    const pasos = r.fases.flatMap((f) => f.pasos);
    assert.ok(C.estaResuelto(C.aplicar(s, pasos.map((p) => p.mov))));
    for (const p of pasos) assert.ok(p.frase && p.frase.length > 5 && p.frase.length <= 120, p.mov + ': ' + p.frase);
    suma += pasos.filter((p) => !/^[xyz]/.test(p.mov)).length;
  }
  assert.ok(suma / N < 80, 'media ' + suma / N);
});

test('un cubo ya resuelto no necesita fases', () => {
  assert.equal(G.completa(C.resuelto()).fases.length, 0);
});

test('la solución funciona aunque solo falte girar la capa de arriba', () => {
  const s = C.aplicar(C.resuelto(), 'U2');
  const movs = G.completa(s).fases.flatMap((f) => f.pasos.map((p) => p.mov));
  assert.deepEqual(movs, ['U2']);
});

test('cada fase arranca donde terminó la anterior y sabe qué debe quedar hecho', () => {
  for (let k = 0; k < 40; k++) {
    let s = C.aplicar(C.resuelto(), C.mezcla(20));
    const logro = { cruz: S.cruzHecha, f2l: S.cruzHecha, oll1: S.cruzArriba, oll2: S.caraArriba, pll1: S.esquinasHechas, pll2: C.estaResuelto };
    for (const f of G.completa(s).fases) {
      assert.deepEqual([...f.inicio], [...s]);
      s = C.aplicar(s, f.pasos.map((p) => p.mov));
      assert.ok(logro[f.id](s), f.id);
      assert.ok(f.titulo && f.idea);
    }
  }
});

test('la lección de última capa coincide con su caso', () => {
  for (const a of [...A.OLL_ARISTAS, ...A.OLL_ESQUINAS, ...A.PLL_ESQUINAS, ...A.PLL_ARISTAS]) {
    const l = G.ultimaCapa(a);
    assert.equal(l.pasos.map((p) => p.mov).join(' '), a.alg);
    assert.ok(l.pasos.every((p) => p.frase && p.trozo));
  }
});
