/* Qué mirar en cada giro: las piezas de las que habla la frase y para qué sirve el grupo de giros. */
(function (g) {
  'use strict';
  const C = g.Cubo, S = g.Solucion, F = g.Frases;
  const pegatinas = (cols) => C.PIEZAS.find((p) => p.f.length === cols.length && cols.every((c) => p.f.some((i) => C.color(i) === c))).f;
  const color = (nombre) => Object.keys(C.NOMBRE).find((c) => C.NOMBRE[c] === nombre || F.FEM[c] === nombre);
  const LUGARES = ['delantera derecha', 'trasera derecha', 'trasera izquierda', 'delantera izquierda'];
  const paresDe = (s) => S.HUECOS.map((h, i) => ({ caras: h.caras, nombre: LUGARES[i], a: C.centro(s, h.caras[0]), b: C.centro(s, h.caras[1]) }));
  const ULTIMA = /^(oll|pll|amarilla|casar|colocar)/;

  const pareja = (base, a, b) => { const e = pegatinas([base, a, b])[0], r = pegatinas([a, b])[0]; return { texto: 'pareja', id: e, piezas: [e, r] }; };

  /** Etiquetas tras k giros de la fase. estados[k] es el cubo tras k giros. Cada una lleva la pegatina que la ancla. */
  function de(fase, k, estados) {
    const s = estados[k], paso = fase.pasos[k - 1], base = C.centro(fase.inicio, 'D');
    if (fase.id === 'f2l' || fase.id === 'media') {
      const [a, b] = fase.colores, p = pareja(base, a, b);
      if (F.seguir(s, base, [a, b]).unidas) return [p];
      return fase.id === 'media' ? [{ texto: 'arista', id: p.piezas[1] }] : [{ texto: 'esquina', id: p.id }, { texto: 'arista', id: p.piezas[1] }];
    }
    if (fase.id === 'esquina') return [{ texto: 'esquina', id: pegatinas([base, ...fase.colores])[0] }];
    if (!paso) return [];
    if (['cruz', 'margarita', 'bajar'].includes(fase.id)) {
      return [...new Set(paso.frase.match(/blanca-\p{L}+/gu) || [])].slice(0, 2).map((t) => ({ texto: t, id: pegatinas([base, color(t.slice(7))])[0] }));
    }
    if (fase.id === 'girar') {
      if (/^Alinear/.test(paso.trozo)) return [];
      const ini = /^Esquina/.test(paso.trozo) ? fase.pasos.findIndex((p) => p.grupo === paso.grupo) : k;
      return [{ texto: 'esta esquina', id: estados[ini][C.indice([1, 1, 1], 'U')] }];
    }
    if (!ULTIMA.test(fase.id) || fase.pasos.some((p) => /^[xz]/.test(p.mov))) return [];
    // Última capa: la pareja del F2L que sale, espera arriba o vuelve a casa con este giro.
    const mirar = (t) => paresDe(fase.inicio).map((p) => { const q = F.seguir(t, base, [p.a, p.b]); return { ...p, q, arriba: q.unidas && q.eArr && q.rArr }; });
    const antes = mirar(estados[k - 1]), ahora = mirar(s);
    return ahora.map((p, i) => ({ p, sirve: p.q.unidas && (p.arriba || antes[i].arriba), cambia: p.arriba !== antes[i].arriba }))
      .filter((x) => x.sirve).sort((x, y) => y.cambia - x.cambia).slice(0, 2).map((x) => pareja(base, x.p.a, x.p.b));
  }

  const POR_FASE = {
    esquina: () => 'El gatillo mete la esquina, la saca o la gira. Por eso se repite.',
    amarilla: () => 'Abres el frente, haces el gatillo y cierras.',
    casar: () => 'La pareja de la derecha sale, da la vuelta entera a la capa y vuelve a casa.',
    colocar: () => 'Las dos manos se turnan: derecha, izquierda, derecha e izquierda.',
    girar: () => 'Dos repeticiones giran esta esquina un tercio de vuelta. Lo demás se arregla al final.',
    media: (n) => (n < 4 ? 'Primera mitad: unir la arista con su esquina.' : 'Segunda mitad: bajar las dos juntas.'),
  };

  /** Una frase por giro que explica el propósito del grupo al que pertenece; vacía si no hace falta. */
  function paraQue(fase) {
    const estados = [fase.inicio];
    for (const p of fase.pasos) estados.push(C.mover(estados[estados.length - 1], p.mov));
    const pares = paresDe(fase.inicio), base = C.centro(fase.inicio, 'D');
    const quietas = (ids) => (s) => ids.every((i) => s.indexOf(i) === fase.inicio.indexOf(i));
    const enCasa = pares.map((p) => quietas([...pegatinas([base, p.a, p.b]), ...pegatinas([p.a, p.b])]));
    const entera = (s) => C.FACETAS.every((f) => f.pos[1] === 1 || s[f.i] === fase.inicio[f.i]);
    return fase.pasos.map((p, i) => {
      if (/^(Colocar|Alinear|Siguiente|Sacar$|Inclinar)/.test(p.trozo) && !p.plan) return '';
      if (p.plan) return `Con estos tres giros, ${p.plan}.`;
      let a = i, b = i + 1;
      while (a > 0 && fase.pasos[a - 1].grupo === p.grupo) a--;
      while (b < fase.pasos.length && fase.pasos[b].grupo === p.grupo) b++;
      if (POR_FASE[fase.id]) return POR_FASE[fase.id](i - a);
      if (!/^(oll|pll)/.test(fase.id)) return '';
      const x = estados[a], y = estados[b], fueraX = pares.filter((_, k) => !enCasa[k](x)), fueraY = pares.filter((_, k) => !enCasa[k](y));
      if (entera(y)) return entera(x) ? 'Este grupo empieza y termina con el F2L entero.' : 'Este grupo lo devuelve todo a su sitio.';
      const salen = fueraY.filter((q) => !fueraX.includes(q)), vuelven = fueraX.filter((q) => !fueraY.includes(q));
      if (salen.length && !vuelven.length) return `Este grupo saca ${F.nombrarParejas(salen)}.`;
      if (vuelven.length && !salen.length) return `Este grupo devuelve ${F.nombrarParejas(vuelven)}.`;
      if (salen.length) return 'Este grupo cambia unas parejas por otras: unas vuelven y otras salen.';
      return fueraY.length ? 'Este grupo recoloca lo de arriba sin cerrar todavía.' : 'Este grupo trabaja con la cruz abierta y las parejas en casa.';
    });
  }
  g.Foco = { de, paraQue };
})(globalThis);
