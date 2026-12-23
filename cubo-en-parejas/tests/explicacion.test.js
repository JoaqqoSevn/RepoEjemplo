const { test } = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['colores', 'cubo', 'algoritmos', 'solucion', 'frases', 'fridrich', 'principiante', 'guia', 'foco']) require(`../js/${f}.js`);
const C = globalThis.Cubo, S = globalThis.Solucion, X = globalThis.Fridrich, P = globalThis.Principiante, G = globalThis.Guia, Foco = globalThis.Foco, Fr = globalThis.Frases, T = globalThis.Colores;

/* ---------- colores pastel que aún se distinguen ---------- */
const lab = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
test('los seis colores son pastel y ninguno se confunde con otro', () => {
  const l = ['U', 'D', 'F', 'B', 'R', 'L'].map((c) => [c, lab(T.TINTA[c])]);
  for (const [c, [luz]] of l) assert.ok(luz >= 66, `${c} es oscuro para ser pastel: ${luz.toFixed(0)}`);
  for (const [a, p] of l) for (const [b, q] of l) if (a < b) {
    const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    assert.ok(d > 30, `${a} y ${b} se parecen demasiado: ${d.toFixed(0)}`);
  }
});

/* ---------- a qué pieza señala cada frase ---------- */
const fases = [];
for (const c of S.CASOS) { const e = Fr.pareja(c); fases.push({ id: 'f2l', inicio: c.inicio, colores: c.colores, pasos: e.pasos }); }
for (const c of [...X.OLL, ...X.PLL]) { const l = X.leccion(c); fases.push({ id: c.tipo, inicio: l.inicio, pasos: l.pasos }); }
for (const c of P.CASOS) fases.push(c.fase);
for (let k = 0; k < 25; k++) { const s = C.aplicar(C.resuelto(), C.mezcla(20)); for (const m of ['principiante', 'dos', 'completo']) fases.push(...G.completa(s, m).fases); }
const estados = (f) => { const l = [f.inicio]; for (const p of f.pasos) l.push(C.mover(l.at(-1), p.mov)); return l; };
const pos = (s, id) => C.FACETAS[s.indexOf(id)].pos;

test('cada etiqueta señala una pieza real y hay como mucho dos', () => {
  for (const f of fases) { const e = estados(f); for (let k = 0; k <= f.pasos.length; k++) { const l = Foco.de(f, k, e); assert.ok(l.length <= 2); for (const x of l) { assert.ok(x.texto && x.texto.length <= 16); assert.equal(pos(e[k], x.id).length, 3); } } }
});
test('solo se etiqueta «pareja» cuando esquina y arista van juntas', () => {
  let n = 0;
  for (const f of fases) {
    const e = estados(f);
    for (let k = 0; k <= f.pasos.length; k++) for (const x of Foco.de(f, k, e)) if (x.texto === 'pareja') {
      n++; const [a, b] = x.piezas.map((id) => pos(e[k], id)); // esquina y arista
      assert.equal(a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0), 1, `${f.id} giro ${k}`);
    }
  }
  assert.ok(n > 400);
});
test('en F2L siempre se señalan las piezas de la pareja, juntas o separadas', () => {
  for (const f of fases.filter((x) => x.id === 'f2l')) { const e = estados(f); for (let k = 0; k <= f.pasos.length; k++) assert.match(Foco.de(f, k, e).map((x) => x.texto).join(), /^(pareja|esquina,arista)$/); }
});
test('si la frase nombra una arista blanca, la etiqueta es esa arista', () => {
  let n = 0;
  for (const f of fases.filter((x) => ['cruz', 'margarita', 'bajar'].includes(x.id))) {
    const e = estados(f);
    f.pasos.forEach((p, i) => { const m = /blanca-(\w+)/.exec(p.frase); if (!m) return; n++; const l = Foco.de(f, i + 1, e); assert.ok(l.length && p.frase.includes(l[0].texto), p.frase); });
  }
  assert.ok(n > 100);
});

/* ---------- para qué sirve cada grupo de giros ---------- */
const enCasa = (s, i0) => ['F,R', 'B,R', 'B,L', 'F,L'].filter((k) => { const c = k.split(',').map((l) => C.centro(i0, l)), b = C.centro(i0, 'D'); return [[b, ...c], c].every((cs) => C.PIEZAS.find((p) => p.f.length === cs.length && cs.every((x) => p.f.some((i) => C.color(i) === x))).f.every((i) => s.indexOf(i) === i0.indexOf(i))); }).length;
test('la explicación de cada grupo dice la verdad sobre las parejas que salen y vuelven', () => {
  let n = 0;
  for (const f of fases) {
    const pq = Foco.paraQue(f), e = estados(f);
    assert.equal(pq.length, f.pasos.length);
    pq.forEach((t, i) => {
      assert.ok(t === '' || (t.length > 12 && t.length <= 110 && !/undefined/.test(t)), `${f.id}: ${t}`);
      if (!/^(oll|pll)/.test(f.id) || !t) return;
      let a = i, b = i + 1; while (a > 0 && f.pasos[a - 1].grupo === f.pasos[i].grupo) a--; while (b < f.pasos.length && f.pasos[b].grupo === f.pasos[i].grupo) b++;
      const antes = enCasa(e[a], f.inicio), despues = enCasa(e[b], f.inicio); n++;
      if (/lo devuelve todo a su sitio/.test(t)) assert.equal(despues, 4, `${f.titulo || f.id}: ${t}`);
      if (/^Este grupo saca/.test(t)) assert.ok(despues < antes, `${f.id}: ${t}`);
    });
  }
  assert.ok(n > 500);
});
