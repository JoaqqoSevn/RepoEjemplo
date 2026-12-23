/* Miniaturas SVG del cubo: vista en esquina para F2L y desde arriba para la última capa. */
(function (g) {
  'use strict';
  const C = g.Cubo;
  const TINTA = { ...g.Colores.TINTA, X: 'var(--apagada)' };
  const r = (n) => Math.round(n * 100) / 100;

  function esquina(cols) {
    // proyección isométrica: x abajo-derecha, z abajo-izquierda, y arriba
    const p = ([x, y, z]) => [r((x - z) * 0.866 * 13 + 50), r((x + z) * 0.5 * 13 - y * 13 + 50)];
    const partes = C.FACETAS.filter((f) => 'UFR'.includes(f.cara)).map((f) => {
      const c = f.pos.map((v, i) => v + f.n[i] * 0.5), ejes = [0, 1, 2].filter((i) => !f.n[i]), h = 0.39;
      const pts = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => { const q = [...c]; q[ejes[0]] += a; q[ejes[1]] += b; return p(q).join(); });
      return `<polygon points="${pts.join(' ')}" fill="${TINTA[cols[f.i]] || TINTA.X}" stroke="${TINTA[cols[f.i]] || TINTA.X}" stroke-width="2" stroke-linejoin="round"/>`;
    });
    const s = [[-1.5, 1.5, -1.5], [1.5, 1.5, -1.5], [1.5, -1.5, -1.5], [1.5, -1.5, 1.5], [-1.5, -1.5, 1.5], [-1.5, 1.5, 1.5]].map((q) => p(q).join());
    return `<svg viewBox="8 8 84 84" aria-hidden="true"><polygon points="${s.join(' ')}" fill="#1d1a1f" stroke="#1d1a1f" stroke-width="3" stroke-linejoin="round"/>${partes.join('')}</svg>`;
  }

  function techo(cols, flechas = []) {
    const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${TINTA[c] || TINTA.X}"/>`;
    const t = [];
    for (const f of C.FACETAS) {
      const [x, y, z] = f.pos;
      if (f.cara === 'U') t.push(rect(38 + x * 22 + 2, 38 + z * 22 + 2, 20, 20, cols[f.i]));
      else if (y === 1 && (f.cara === 'F' || f.cara === 'B')) t.push(rect(40 + x * 22, f.cara === 'F' ? 85 : 6, 20, 9, cols[f.i]));
      else if (y === 1 && f.cara !== 'D') t.push(rect(f.cara === 'R' ? 85 : 6, 40 + z * 22, 9, 20, cols[f.i]));
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="15" y="15" width="70" height="70" rx="7" fill="#1d1a1f"/>${t.join('')}${flechas.map(flecha).join('')}</svg>`;
  }
  // Flecha de una pieza a su destino, recortada para no tapar las pegatinas.
  function flecha([de, a]) {
    const [x0, y0, x1, y1] = [de[0], de[2], a[0], a[2]].map((v) => 50 + v * 22), l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l;
    const [ax, ay, bx, by] = [x0 + u * 4, y0 + v * 4, x1 - u * 9, y1 - v * 9], pta = [[x1 - u * 2, y1 - v * 2], [bx - v * 4.5, by + u * 4.5], [bx + v * 4.5, by - u * 4.5]];
    return `<path d="M${r(ax)} ${r(ay)}L${r(bx)} ${r(by)}" stroke="#111010" stroke-width="2.6"/><polygon points="${pta.map((q) => q.map(r).join()).join(' ')}" fill="#111010"/>`;
  }
  g.Dibujo = { esquina, techo, TINTA };
})(globalThis);
