const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../js/cubo.js');
const C = globalThis.Cubo;
const igual = (a, b) => assert.deepEqual([...a], [...b]);

test('cada giro repetido cuatro veces devuelve el cubo al inicio', () => {
  for (const m of ['U','D','R','L','F','B','M','E','S','x','y','z','r','l','u','d','f','b'])
    igual(C.aplicar(C.resuelto(), `${m} ${m} ${m} ${m}`), C.resuelto());
});

test("R U R' U' tiene orden 6", () => {
  let s = C.resuelto();
  for (let i = 1; i <= 6; i++) { s = C.aplicar(s, "R U R' U'"); assert.equal(C.estaResuelto(s), i === 6); }
});

test('R sube las pegatinas del frente hacia arriba', () => {
  const s = C.aplicar(C.resuelto(), 'R');
  assert.equal(C.colorEn(s, [1, 1, 0], 'U'), 'F');
  assert.equal(C.colorEn(s, [1, 0, 1], 'F'), 'D');
});

test('U lleva la capa de arriba del frente a la izquierda', () => {
  const s = C.aplicar(C.resuelto(), 'U');
  assert.equal(C.colorEn(s, [-1, 1, 0], 'L'), 'F');
});

test('F lleva la fila de arriba a la derecha', () => {
  const s = C.aplicar(C.resuelto(), 'F');
  assert.equal(C.colorEn(s, [1, 0, 1], 'R'), 'U');
});

test('las capas anchas y centrales equivalen a su descomposición', () => {
  igual(C.aplicar(C.resuelto(), 'r'), C.aplicar(C.resuelto(), "R M'"));
  igual(C.aplicar(C.resuelto(), 'x'), C.aplicar(C.resuelto(), "R M' L'"));
  igual(C.aplicar(C.resuelto(), 'y'), C.aplicar(C.resuelto(), "U E' D'"));
});

test('un cubo resuelto y girado entero sigue estando resuelto', () => {
  assert.equal(C.estaResuelto(C.aplicar(C.resuelto(), 'x y2 z')), true);
});

test('la T se aplica dos veces y vuelve', () => {
  const t = "R U R' U' R' F R2 U' R' U' R U R' F'";
  assert.equal(C.estaResuelto(C.aplicar(C.resuelto(), t)), false);
  igual(C.aplicar(C.aplicar(C.resuelto(), t), t), C.resuelto());
});

test('parsear normaliza apóstrofos, paréntesis y espacios', () => {
  assert.deepEqual(C.parsear("(R U’ R´)  F2' r"), ["R", "U'", "R'", "F2", "r"]);
  assert.deepEqual(C.parsear("RUR'U'"), ["R", "U", "R'", "U'"]);
});

test('parsear dice qué giro no entiende', () => {
  assert.throws(() => C.parsear('R K U'), /K/);
});

test('invertir deshace cualquier secuencia', () => {
  const a = C.parsear("R U2 F' M y D2 r'");
  igual(C.aplicar(C.aplicar(C.resuelto(), a), C.invertir(a)), C.resuelto());
});

test('una mezcla no repite cara ni alterna caras opuestas en bucle', () => {
  for (let k = 0; k < 50; k++) {
    const m = C.mezcla(20);
    assert.equal(m.length, 20);
    for (let i = 1; i < 20; i++) assert.notEqual(m[i][0], m[i - 1][0]);
    for (let i = 2; i < 20; i++) assert.ok(!(m[i][0] === m[i - 2][0] && C.OPUESTA[m[i][0]] === m[i - 1][0]));
  }
});

test('desdeColores reconstruye el estado exacto de una mezcla', () => {
  for (let k = 0; k < 40; k++) {
    const s = C.aplicar(C.resuelto(), C.mezcla(25));
    const r = C.desdeColores(C.colores(s));
    assert.equal(r.error, undefined);
    igual(r.estado, s);
  }
});

const pinta = (s, cambios) => { const c = C.colores(s); for (const [i, v] of cambios) c[i] = v; return c; };
test('desdeColores explica un recuento de color incorrecto', () => {
  const i = C.indice([1, 1, 1], 'U');
  assert.match(C.desdeColores(pinta(C.resuelto(), [[i, 'D']])).error, /amarillo.*8|blanco.*10/);
});
test('desdeColores detecta pegatinas sin pintar', () => {
  assert.match(C.desdeColores(pinta(C.resuelto(), [[0, null]])).error, /pintar/);
});
test('desdeColores detecta una esquina girada', () => {
  const u = C.indice([1, 1, 1], 'U'), f = C.indice([1, 1, 1], 'F'), r = C.indice([1, 1, 1], 'R');
  assert.match(C.desdeColores(pinta(C.resuelto(), [[u, 'F'], [f, 'R'], [r, 'U']])).error, /esquina/);
  assert.match(C.desdeColores(pinta(C.resuelto(), [[u, 'R'], [r, 'F'], [f, 'U']])).error, /esquina/);
});
test('desdeColores detecta una arista volteada', () => {
  const u = C.indice([0, 1, 1], 'U'), f = C.indice([0, 1, 1], 'F');
  assert.match(C.desdeColores(pinta(C.resuelto(), [[u, 'F'], [f, 'U']])).error, /arista/);
});
test('desdeColores detecta dos piezas intercambiadas', () => {
  const f = C.indice([0, 1, 1], 'F'), r = C.indice([1, 1, 0], 'R');
  assert.match(C.desdeColores(pinta(C.resuelto(), [[f, 'R'], [r, 'F']])).error, /intercambiad/);
});
test('desdeColores detecta una pieza imposible', () => {
  // amarillo y blanco en la misma arista; se compensa en otra para que cuadre el recuento
  const f = C.indice([0, 1, 1], 'F'), d = C.indice([0, -1, 1], 'F'), dd = C.indice([0, -1, 1], 'D');
  assert.match(C.desdeColores(pinta(C.resuelto(), [[f, 'D'], [dd, 'F'], [d, 'F']])).error, /no existe|repetid/);
});
