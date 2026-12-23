const { test } = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['cubo', 'algoritmos', 'solucion', 'frases']) require(`../js/${f}.js`);
const C = globalThis.Cubo, S = globalThis.Solucion, Fr = globalThis.Frases;

// Comprobación independiente: dónde está cada pieza de la pareja, buscándola por sus colores.
const pieza = (s, cols) => C.PIEZAS.find((p) => p.f.length === cols.length && cols.every((c) => p.f.some((i) => C.color(s[i]) === c)));
const cara = (s, p, col) => C.FACETAS[p.f.find((i) => C.color(s[i]) === col)].cara;
const unidas = (s, [a, b]) => {
  const e = pieza(s, ['D', a, b]), r = pieza(s, [a, b]);
  const dist = e.pos.reduce((t, v, i) => t + Math.abs(v - r.pos[i]), 0);
  return dist === 1 && cara(s, e, a) === cara(s, r, a) && cara(s, e, b) === cara(s, r, b);
};
const recorrer = (inicio, pasos, colores, ver) => {
  let s = inicio;
  for (const p of pasos) { const antes = s; s = C.mover(s, p.mov); ver(p, antes, s, colores); }
  return s;
};
const muestras = [];
for (const c of S.CASOS) muestras.push([c.inicio, Fr.pareja(c).pasos, c.colores]);
for (let k = 0; k < 120; k++) {
  let s = C.aplicar(C.resuelto(), C.mezcla(20));
  s = C.aplicar(s, S.cruz(s));
  for (const p of S.f2l(s)) muestras.push([p.inicio, Fr.pareja(p).pasos, p.colores]);
}

test('cada giro de F2L tiene una frase corta', () => {
  for (const [, pasos] of muestras) for (const p of pasos) assert.ok(p.frase.length > 10 && p.frase.length <= 90, `${p.mov}: ${p.frase}`);
});
test('solo se dice que están unidas cuando lo están', () => {
  for (const [ini, pasos, col] of muestras) recorrer(ini, pasos, col, (p, a, d) => {
    if (/unidas|se encuentra con/.test(p.frase)) assert.ok(unidas(d, col), `${p.mov}: ${p.frase}`);
  });
});
test('solo se dice que una pieza se guarda cuando sale de la capa de arriba', () => {
  for (const [ini, pasos, col] of muestras) recorrer(ini, pasos, col, (p, a, d) => {
    if (/la esquina se guarda/.test(p.frase)) assert.ok(pieza(a, ['D', ...col]).pos[1] === 1 && pieza(d, ['D', ...col]).pos[1] === -1, p.frase);
    if (/la arista se guarda/.test(p.frase)) assert.ok(pieza(a, col).pos[1] === 1 && pieza(d, col).pos[1] === 0, p.frase);
  });
});
test('cuando una pieza se mueve sola la otra no cambia de sitio', () => {
  for (const [ini, pasos, col] of muestras) recorrer(ini, pasos, col, (p, a, d) => {
    if (/arista se mueve sola/.test(p.frase)) assert.equal(pieza(a, ['D', ...col]), pieza(d, ['D', ...col]));
    if (/esquina se mueve sola/.test(p.frase)) assert.equal(pieza(a, col), pieza(d, col));
  });
});
test('si dice que el blanco mira a un lado, mira a un lado', () => {
  for (const [ini, pasos, col] of muestras) recorrer(ini, pasos, col, (p, a, d) => {
    if (/blanco ya mira a un lado/.test(p.frase)) { const e = pieza(d, ['D', ...col]); assert.equal(e.pos[1], 1); assert.notEqual(cara(d, e, 'D'), 'U'); }
  });
});
test('la pareja termina siempre con la frase de meterla, y solo ahí', () => {
  for (const [, pasos] of muestras) pasos.forEach((p, i) => assert.equal(/^Baja la pareja/.test(p.frase), i === pasos.length - 1));
});
test('tras girar el cubo, si dice que el hueco queda delante a la derecha, así es', () => {
  for (const [ini, pasos, col] of muestras) recorrer(ini, pasos, col, (p, a, d) => {
    if (p.mov[0] === 'y' && /queda delante a la derecha/.test(p.frase)) assert.deepEqual([C.centro(d, 'F'), C.centro(d, 'R')].sort(), [...col].sort());
  });
});
test('cada caso trae pista para reconocerlo, plan y trozos que cubren todos los giros', () => {
  for (const c of S.CASOS) {
    const p = Fr.pareja(c);
    assert.ok(p.ver && p.idea && !/undefined/.test(p.ver + p.idea));
    assert.deepEqual(p.pasos.map((x) => x.mov), c.movs);
    assert.ok(p.pasos.every((x) => x.trozo));
  }
});
test('las frases de la cruz dicen la verdad', () => {
  for (let k = 0; k < 200; k++) {
    let s = C.aplicar(C.resuelto(), C.mezcla(20));
    const pasos = Fr.cruz(s, S.cruz(s));
    pasos.forEach((p, i) => {
      s = C.mover(s, p.mov);
      assert.ok(p.frase.length <= 90 && !/undefined/.test(p.frase), p.frase);
      const m = /blanca-(\w+) baja a su sitio/.exec(p.frase);
      if (m) { const c = Object.keys(C.NOMBRE).find((x) => C.NOMBRE[x] === { roja: 'rojo' }[m[1]] || C.NOMBRE[x] === m[1]); assert.equal(C.colorEn(s, S.abajo(c), c), c, p.frase); assert.equal(C.colorEn(s, S.abajo(c), 'D'), 'D'); }
      assert.equal(/completa/.test(p.frase), i === pasos.length - 1);
    });
  }
});
test('la pista de cada pareja se da ya colocada y apunta a uno de los 41 casos', () => {
  for (const c of S.CASOS) assert.equal(Fr.pareja(c).caso, c.num);
  for (const [ini, , col] of muestras.slice(41, 200)) {
    const p = S.f2l(ini)[0], e = Fr.pareja(p);
    assert.ok(!/mira atrás|mira a la izquierda/.test(e.ver), e.ver);
    const s = C.aplicar(ini, e.pasos[0].mov[0] === 'y' ? e.pasos[0].mov : []);
    const propio = [C.centro(s, 'F'), C.centro(s, 'R')].every((x) => p.colores.includes(x));
    if (!propio) assert.equal(e.caso, null);
    if (/atascad/.test(e.ver)) assert.equal(e.caso, null);
  }
});
