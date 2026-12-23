/* Colores del cubo: pastel, como un cubo sin pegatinas, pero con suficiente distancia entre ellos.
   La letra es la cara a la que pertenece cada color cuando el cubo está resuelto. */
(function (g) {
  'use strict';
  const TINTA = { U: '#ffe88a', D: '#fbf9f6', F: '#86dca8', B: '#86b4ff', R: '#ffa35e', L: '#ff7787' };
  g.Colores = { TINTA, APAGADO: '#6b6470', NUCLEO: '#39343d' };
})(globalThis);
