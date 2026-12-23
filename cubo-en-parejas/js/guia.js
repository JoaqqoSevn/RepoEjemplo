/* Une solucionadores y frases: de un estado cualquiera a una lista de fases con giros explicados.
   Métodos: 'principiante', 'dos' (Fridrich con la última capa en dos vistazos) y 'completo'. */
(function (g) {
  'use strict';
  const C = g.Cubo, S = g.Solucion, A = g.Algoritmos, F = g.Frases;
  const giros = (fases) => fases.reduce((n, f) => n + f.pasos.filter((p) => !/^[xyz]/.test(p.mov)).length, 0);
  const AUF = [[], ['U'], ["U'"], ['U2']];

  /** Pasos de un algoritmo de última capa, con su frase por giro. */
  function ultimaCapa(a) {
    return {
      ver: a.ver, idea: a.idea, movs: C.parsear(a.alg), inicio: C.aplicar(C.resuelto(), C.invertir(a.alg)),
      pasos: a.trozos.flatMap((t, grupo) => C.parsear(t.alg).map((mov, i) => ({ mov, frase: t.frases[i], trozo: t.nombre, grupo }))),
    };
  }

  // Prueba cada caso con cada colocación de la capa de arriba y se queda con el más corto que cumple.
  function probar(s, casos, cumple) {
    let mejor = null;
    for (const a of casos) for (const u of AUF) {
      const movs = [...u, ...C.parsear(a.alg)];
      if ((!mejor || movs.length < mejor.movs.length) && cumple(C.aplicar(s, movs))) mejor = { a, u, movs };
    }
    return mejor;
  }

  function completa(inicio, metodo = 'dos') {
    if (metodo === 'principiante') return g.Principiante.completa(inicio);
    const fases = [];
    let s = inicio;
    const anadir = (f) => { fases.push({ ...f, inicio: s }); s = C.aplicar(s, f.pasos.map((p) => p.mov)); };

    if (!S.cruzHecha(s)) {
      anadir({ id: 'cruz', titulo: 'Cruz blanca', ver: 'Busca las cuatro aristas con blanco.',
        idea: 'Se hace abajo desde el principio: así ves las parejas y no tienes que dar la vuelta al cubo.', pasos: F.cruz(s, S.cruz(s)) });
    }
    S.f2l(s).forEach((p, i) => {
      const e = F.pareja(p);
      anadir({ id: 'f2l', n: i + 1, titulo: `Pareja ${p.colores.map((c) => F.FEM[c]).join(' y ')}`, colores: p.colores, caso: e.caso, ver: e.ver, idea: e.idea, pasos: e.pasos });
    });
    const etapa = (id, casos, hecho, cumple) => {
      if (hecho(s)) return;
      const r = probar(s, casos, cumple), l = ultimaCapa(r.a);
      const previo = r.u.map((mov) => ({ mov, frase: r.a.colocar, trozo: 'Colocar', grupo: 'antes' }));
      anadir({ id, caso: r.a.id, titulo: r.a.nombre, ver: l.ver, idea: l.idea, pasos: [...previo, ...l.pasos] });
    };
    const alinear = (t) => AUF.find((u) => C.estaResuelto(C.aplicar(t, u)));
    if (metodo === 'completo') {
      const X = g.Fridrich;
      const unVistazo = (id, casos, hecho) => {
        if (hecho(s)) return;
        const r = probar(s, casos, hecho), l = X.leccion(r.a);
        const previo = r.u.map((mov) => ({ mov, frase: X.COLOCAR[id], trozo: 'Colocar', grupo: 'antes' }));
        anadir({ id, caso: r.a.id, titulo: r.a.nombre, ver: l.ver, idea: l.idea, pasos: [...previo, ...l.pasos] });
      };
      unVistazo('oll', X.OLL, S.caraArriba);
      unVistazo('pll', X.PLL, (t) => Boolean(alinear(t)));
    } else {
      etapa('oll1', A.OLL_ARISTAS, S.cruzArriba, S.cruzArriba);
      etapa('oll2', A.OLL_ESQUINAS, S.caraArriba, S.caraArriba);
      etapa('pll1', A.PLL_ESQUINAS, S.esquinasHechas, S.esquinasHechas);
      if (!alinear(s)) etapa('pll2', A.PLL_ARISTAS, C.estaResuelto, (t) => Boolean(alinear(t)));
    }
    const u = alinear(s);
    if (u.length) {
      const paso = { mov: u[0], frase: 'Último giro: alinea la capa de arriba con los centros.', trozo: 'Alinear', grupo: 'fin' };
      const ult = fases[fases.length - 1];
      if (ult && ult.id.startsWith('pll') && ult.id !== 'pll1') { ult.pasos.push(paso); s = C.mover(s, u[0]); } else {
        anadir({ id: metodo === 'completo' ? 'pll' : 'pll2', titulo: 'Alinear', ver: 'Todo está en orden, solo falta girar.', idea: 'La última capa está bien, pero desplazada respecto a los centros.', pasos: [paso] });
      }
    }
    return { fases };
  }

  g.Guia = { completa, ultimaCapa, giros };
})(globalThis);
