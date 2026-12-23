const { test } = require('node:test');
const assert = require('node:assert/strict');
const { firmaOLL, firmaPLL } = require('./clases.js');
for (const f of ['algoritmos', 'solucion', 'frases', 'fridrich', 'principiante', 'guia']) require(`../js/${f}.js`);
const C = globalThis.Cubo, S = globalThis.Solucion, F = globalThis.Fridrich, G = globalThis.Guia, ref = require('./referencia.json');
const N = Number(process.env.N || 80);
const inicioDe = (c) => C.aplicar(C.resuelto(), C.invertir(c.alg));

test('están los 57 OLL, cada uno con el número de la clasificación estándar', () => {
  assert.equal(F.OLL.length, 57);
  for (const c of F.OLL) assert.equal(firmaOLL(inicioDe(c)), ref.oll[c.num], `OLL ${c.num}`);
});
test('están los 21 PLL, cada uno con su letra', () => {
  assert.equal(F.PLL.length, 21);
  for (const c of F.PLL) assert.equal(firmaPLL(inicioDe(c)), ref.pll[c.letra], `PLL ${c.letra}`);
});
test('ningún algoritmo toca el F2L ni deja el cubo girado', () => {
  for (const c of [...F.OLL, ...F.PLL]) {
    const s = C.aplicar(C.resuelto(), c.alg);
    assert.ok(C.FACETAS.every((f) => f.pos[1] === 1 || s[f.i] === f.i), c.id);
  }
});
test('cada caso trae grupo, pista, idea y una frase por giro', () => {
  const ids = new Set();
  for (const c of [...F.OLL, ...F.PLL]) {
    ids.add(c.id);
    const l = F.leccion(c);
    assert.ok(F.GRUPOS[c.grupo], c.id);
    for (const t of [l.ver, l.idea]) assert.ok(t.length > 12 && !/undefined|null/.test(t), `${c.id}: ${t}`);
    assert.equal(l.pasos.map((p) => p.mov).join(' '), C.parsear(c.alg).join(' '));
    for (const p of l.pasos) assert.ok(p.trozo && p.frase.length > 8 && p.frase.length <= 95 && !/undefined/.test(p.frase), `${c.id} ${p.mov}: ${p.frase}`);
  }
  assert.equal(ids.size, 78);
});

// Las parejas por el sitio que ocupan, comprobadas pieza a pieza sin usar el código de las frases.
const PARES = { 'delantera derecha': ['F', 'R'], 'trasera derecha': ['B', 'R'], 'trasera izquierda': ['B', 'L'], 'delantera izquierda': ['F', 'L'] };
const pegatinas = (cols) => C.PIEZAS.find((p) => p.f.length === cols.length && cols.every((c) => p.f.some((i) => C.color(i) === c))).f;
const enCasa = (s, n) => [...pegatinas(['D', ...PARES[n]]), ...pegatinas(PARES[n])].every((i) => s[i] === i);
const arriba = (s, n) => [pegatinas(['D', ...PARES[n]])[0], pegatinas(PARES[n])[0]].every((i) => C.FACETAS[s.indexOf(i)].pos[1] === 1);
test('las frases sobre parejas dicen lo que pasa de verdad', () => {
  let vistas = 0;
  for (const c of [...F.OLL, ...F.PLL]) {
    if (/[xyz]/.test(c.alg)) continue;
    let s = inicioDe(c);
    for (const p of F.leccion(c).pasos) {
      const a = s; s = C.mover(s, p.mov);
      for (const n of Object.keys(PARES)) {
        if (new RegExp(`(Vuelve|Entra) la pareja ${n}`).test(p.frase)) { assert.ok(!enCasa(a, n) && enCasa(s, n), `${c.id} ${p.mov}: ${p.frase}`); vistas++; }
        if (new RegExp(`Sube la pareja ${n}`).test(p.frase)) { assert.ok(arriba(s, n), `${c.id} ${p.mov}: ${p.frase}`); vistas++; }
      }
      if (/F2L entero/.test(p.frase)) assert.ok(C.FACETAS.every((f) => f.pos[1] === 1 || s[f.i] === f.i), `${c.id} ${p.mov}: ${p.frase}`);
    }
  }
  assert.ok(vistas > 150, 'pocas frases comprobadas: ' + vistas);
});

test('las flechas de cada PLL señalan solo las piezas que de verdad cambian', () => {
  const cuantas = { Ua: 3, Ub: 3, H: 4, Z: 4, Aa: 3, Ab: 3, E: 4, T: 4, Y: 4, V: 4, F: 4, Ja: 4, Jb: 4, Na: 4, Nb: 4, Ra: 4, Rb: 4, Ga: 6, Gb: 6, Gc: 6, Gd: 6 };
  for (const c of F.PLL) {
    const f = F.flechas(c);
    assert.equal(f.length, cuantas[c.letra], c.letra);
    assert.equal(new Set(f.map(([, a]) => a.join())).size, f.length);
    assert.deepEqual(f.map(([d]) => d.join()).sort(), f.map(([, a]) => a.join()).sort());
  }
});

test('Fridrich completo resuelve cualquier mezcla con un OLL y un PLL como mucho', () => {
  let completo = 0, dos = 0;
  for (let k = 0; k < N; k++) {
    const s = C.aplicar(C.resuelto(), C.mezcla(20)), r = G.completa(s, 'completo');
    assert.ok(C.estaResuelto(C.aplicar(s, r.fases.flatMap((f) => f.pasos.map((p) => p.mov)))));
    assert.ok(r.fases.filter((f) => f.id === 'oll').length <= 1 && r.fases.filter((f) => f.id === 'pll').length <= 1);
    assert.ok(r.fases.every((f) => ['cruz', 'f2l', 'oll', 'pll'].includes(f.id)));
    completo += G.giros(r.fases); dos += G.giros(G.completa(s, 'dos').fases);
  }
  assert.ok(completo < dos, `${completo / N} frente a ${dos / N}`);
});
test('los 78 casos de última capa se reconocen aunque estén girados', () => {
  for (const c of F.OLL) for (const u of ['', 'U', "U'", 'U2']) {
    const f = G.completa(C.aplicar(inicioDe(c), u), 'completo').fases[0];
    assert.equal(f.id, 'oll'); assert.equal(f.caso, c.id);
  }
  for (const c of F.PLL) for (const u of ['', 'U', "U'", 'U2']) {
    const f = G.completa(C.aplicar(inicioDe(c), u), 'completo').fases[0];
    assert.equal(f.id, 'pll'); assert.equal(f.caso, c.id);
  }
});
