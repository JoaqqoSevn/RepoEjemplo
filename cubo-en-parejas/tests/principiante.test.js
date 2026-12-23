const { test } = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['cubo', 'algoritmos', 'solucion', 'frases', 'fridrich', 'principiante', 'guia']) require(`../js/${f}.js`);
const C = globalThis.Cubo, S = globalThis.Solucion, P = globalThis.Principiante, G = globalThis.Guia;
const N = Number(process.env.N || 120);
const ORDEN = ['margarita', 'bajar', 'esquina', 'media', 'amarilla', 'casar', 'colocar', 'girar'];
const primera = (s) => S.cruzHecha(s) && S.HUECOS.every((h) => ['D', ...h.caras].every((c) => C.colorEn(s, h.esquina, c) === C.centro(s, c)));
const petalos = (s) => S.LADOS.filter((l) => C.colorEn(s, S.arriba(l), 'U') === C.centro(s, 'D')).length;
const casada = (s) => S.f2lHecho(s) && S.cruzArriba(s) && S.LADOS.every((l) => C.colorEn(s, S.arriba(l), l) === C.centro(s, l));
const muestras = Array.from({ length: N }, () => { const s = C.aplicar(C.resuelto(), C.mezcla(20)); return [s, P.completa(s).fases]; });

test('resuelve cualquier mezcla y respeta el orden de los pasos', () => {
  for (const [s, fases] of muestras) {
    assert.ok(C.estaResuelto(C.aplicar(s, fases.flatMap((f) => f.pasos.map((p) => p.mov)))));
    const orden = fases.map((f) => ORDEN.indexOf(f.id));
    assert.ok(orden.every((x, i) => x >= 0 && (!i || x >= orden[i - 1])), fases.map((f) => f.id).join());
  }
});
test('cada paso deja hecho lo suyo', () => {
  const logro = { margarita: (s) => petalos(s) === 4, bajar: S.cruzHecha, esquina: S.cruzHecha, media: primera, amarilla: (s) => S.f2lHecho(s) && S.cruzArriba(s), casar: casada, colocar: casada, girar: C.estaResuelto };
  for (const [s0, fases] of muestras) {
    let s = s0;
    fases.forEach((f, i) => {
      assert.deepEqual([...f.inicio], [...s]);
      s = C.aplicar(s, f.pasos.map((p) => p.mov));
      if (fases[i + 1]?.id !== f.id) assert.ok(logro[f.id](s), f.id);
    });
  }
});
test('desde las esquinas solo usa los algoritmos que se enseñan', () => {
  const T = P.ALGORITMOS, validos = { esquina: [T.gatillo, T.espejo], media: [T.derecha, T.izquierda], amarilla: [T.amarilla], casar: [T.casar], colocar: [T.colocar], girar: [T.girar] };
  for (const [, fases] of muestras) for (const f of fases) {
    if (!validos[f.id]) continue;
    let resto = f.pasos.map((p) => p.mov).join(' ') + ' ';
    for (const a of validos[f.id].sort((x, y) => y.length - x.length)) resto = resto.split(a + ' ').join('| ');
    assert.ok(/^((y2?'?|U2?'?|\|) )*$/.test(resto), `${f.id}: ${resto}`);
  }
});
test('cada giro lleva su frase, y cada fase su idea', () => {
  for (const [, fases] of muestras) for (const f of fases) {
    assert.ok(f.titulo && f.ver && f.idea, f.id);
    for (const p of f.pasos) assert.ok(p.trozo && p.frase.length > 8 && p.frase.length <= 95 && !/undefined/.test(p.frase), `${f.id} ${p.mov}: ${p.frase}`);
  }
});
test('cuando dice que una pieza ya está en su sitio, lo está', () => {
  const col = (n) => Object.keys(C.NOMBRE).find((c) => C.NOMBRE[c] === n || S.LADOS.includes(c) && globalThis.Frases.FEM[c] === n);
  for (const [s0, fases] of muestras) {
    let s = s0;
    for (const f of fases) for (const p of f.pasos) {
      s = C.mover(s, p.mov);
      const m = /La blanca-(\w+) baja a la base, en su sitio/.exec(p.frase);
      if (m) { const l = S.LADOS.find((x) => C.centro(s, x) === col(m[1])); assert.equal(C.colorEn(s, S.abajo(l), 'D'), C.centro(s, 'D'), p.frase); assert.equal(C.colorEn(s, S.abajo(l), l), col(m[1]), p.frase); }
      if (/La esquina ya está en su sitio/.test(p.frase)) assert.ok(['D', 'F', 'R'].every((c) => C.colorEn(s, [1, -1, 1], c) === C.centro(s, c)), p.frase);
      if (/La arista ya está en su sitio/.test(p.frase)) { const x = p.mov[0] === 'F' && f.lado === 'izquierda' ? -1 : 1; assert.ok(['F', x > 0 ? 'R' : 'L'].every((c) => C.colorEn(s, [x, 0, 1], c) === C.centro(s, c)), p.frase); }
    }
  }
});
test('la segunda capa dice que la pareja está unida solo cuando lo está', () => {
  let vistas = 0;
  for (const [, fases] of muestras) for (const f of fases) {
    if (f.id !== 'media') continue;
    let s = f.inicio;
    for (const p of f.pasos) { s = C.mover(s, p.mov); if (/ya está unida/.test(p.frase)) { vistas++; assert.ok(S.LADOS.some((l) => [['F', 'R'], ['R', 'B'], ['B', 'L'], ['L', 'F']].some(([a, b]) => globalThis.Frases.seguir(s, 'D', [C.centro(s, a), C.centro(s, b)]).unidas && globalThis.Frases.seguir(s, 'D', [C.centro(s, a), C.centro(s, b)]).eArr)), p.frase); } }
  }
  assert.ok(vistas > 50);
});
test('tiene lecciones de caso para cada algoritmo y todas funcionan', () => {
  assert.ok(P.CASOS.length >= 9);
  for (const c of P.CASOS) {
    const s = C.aplicar(c.inicio, c.pasos.map((p) => p.mov));
    assert.ok(c.cumple(s), c.id); assert.ok(!c.cumple(c.inicio), c.id);
    if (c.grupo === 'lados') assert.equal(c.fase.id, 'casar', c.id);
    assert.ok(c.nombre && c.ver && c.idea && c.pasos.every((p) => p.frase));
  }
});
test('un pétalo que ya ha subido no se vuelve a perder', () => {
  for (const [, fases] of muestras) for (const f of fases.filter((x) => x.id === 'margarita')) {
    const suben = f.pasos.flatMap((p) => (/sube a la margarita|Suben juntas/.test(p.frase) ? p.frase.match(/blanca-\w+/g) : []));
    assert.equal(new Set(suben).size, suben.length, suben.join());
  }
});
test('los casos de repetir y no repetir piden las veces que dicen', () => {
  const veces = (id) => P.CASOS.find((c) => c.id === id).fase.veces;
  assert.equal(veces('b-cas1'), 1); assert.equal(veces('b-cas2'), 2);
});
test('la guía elige el método que se le pide', () => {
  const s = C.aplicar(C.resuelto(), "D2 F U' R2 B L' U F2 R D' L2 B' U2 R' F");
  assert.ok(G.completa(s, 'principiante').fases.every((f) => ORDEN.includes(f.id)));
  assert.ok(G.completa(s, 'completo').fases.every((f) => ['cruz', 'f2l', 'oll', 'pll'].includes(f.id)));
  assert.ok(G.giros(G.completa(s, 'principiante').fases) > G.giros(G.completa(s, 'completo').fases));
});
