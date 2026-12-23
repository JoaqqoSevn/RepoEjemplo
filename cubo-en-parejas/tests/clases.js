// Firmas de los casos de última capa, independientes de cómo esté girada la capa o el cubo.
require('../js/cubo.js');
const C = globalThis.Cubo;
const LADOS = ['F', 'R', 'B', 'L'];
const FILA = { F: [[-1, 1, 1], [0, 1, 1], [1, 1, 1]], R: [[1, 1, 1], [1, 1, 0], [1, 1, -1]], B: [[1, 1, -1], [0, 1, -1], [-1, 1, -1]], L: [[-1, 1, -1], [-1, 1, 0], [-1, 1, 1]] };
const vueltas = (s) => ['', 'y', 'y2', "y'"].map((v) => C.aplicar(s, v || []));
const techos = (s) => ['', 'U', 'U2', "U'"].map((v) => C.aplicar(s, v || []));
exports.firmaOLL = (s) => vueltas(s).map((t) => {
  const u = C.centro(t, 'U');
  return LADOS.flatMap((l) => FILA[l].map((p) => (C.colorEn(t, p, l) === u ? 1 : 0))).join('') + LADOS.flatMap((l) => FILA[l].slice(0, 2).map((p) => (C.colorEn(t, p, 'U') === u ? 1 : 0))).join('');
}).sort()[0];
exports.firmaPLL = (s) => vueltas(s).flatMap(techos).map((t) => LADOS.flatMap((l) => FILA[l].map((p) => LADOS.findIndex((x) => C.centro(t, x) === C.colorEn(t, p, l)))).join('')).sort()[0];
