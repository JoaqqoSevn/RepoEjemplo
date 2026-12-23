/* Convierte giros en explicaciones. Cada frase sale de mirar el cubo antes y después del giro,
   así que lo que dice siempre es lo que está pasando. */
(function (g) {
  'use strict';
  const C = g.Cubo, S = g.Solucion;
  const { FACETAS, NOMBRE, color, centro, mover } = C;
  const FEM = { ...NOMBRE, L: 'roja' };
  const cap = (t) => t[0].toUpperCase() + t.slice(1);

  /* ---------- seguimiento de una pareja ---------- */
  function seguir(s, base, [a, b]) {
    const cara = (cols, n) => {
      const p = C.PIEZAS.find((q) => q.f.length === n && cols.every((c) => q.f.some((i) => color(s[i]) === c)));
      return { pos: p.pos, mira: (c) => FACETAS[p.f.find((i) => color(s[i]) === c)].cara };
    };
    const e = cara([base, a, b], 3), r = cara([a, b], 2);
    const dist = e.pos.reduce((t, v, i) => t + Math.abs(v - r.pos[i]), 0);
    const delante = (p) => p[0] === 1 && p[2] === 1;
    return {
      e, r, blanco: e.mira(base),
      eArr: e.pos[1] === 1, rArr: r.pos[1] === 1,
      eHueco: e.pos[1] === -1 && delante(e.pos), rHueco: r.pos[1] === 0 && delante(r.pos),
      unidas: dist === 1 && e.mira(a) === r.mira(a) && e.mira(b) === r.mira(b),
      dentro: e.pos[1] === -1 && r.pos[1] === 0 && dist === 1 && e.mira(base) === 'D' && e.mira(a) === r.mira(a) && e.mira(a) === caraDe(s, a),
    };
  }
  const caraDe = (s, col) => C.CARAS.find((c) => centro(s, c) === col);
  const movida = (x, y) => x.pos.join() !== y.pos.join();
  const LADO_DE = { '0,1,1': 'delante', '1,1,0': 'a la derecha', '0,1,-1': 'detrás', '-1,1,0': 'a la izquierda' };

  /** Explica un paso de F2L. Entrada: { inicio, giros, colores }. */
  function pareja({ inicio, giros, colores }) {
    const base = centro(inicio, 'D');
    const est = [inicio];
    giros.forEach((x) => est.push(mover(est[est.length - 1], x.mov)));
    const h = est.map((s) => seguir(s, base, colores));
    const ultimoOp = giros[giros.length - 1].op;
    const finOp = (i) => { let j = i; while (j + 1 < giros.length && giros[j + 1].op === giros[i].op) j++; return j; };

    // Qué consigue cada gatillo: [nombre del trozo, cómo se cuenta en el plan]
    const proposito = (i, j) => {
      const a = h[i], d = h[j + 1];
      if (giros[i].op === ultimoOp) return ['Meter la pareja', 'mete la pareja'];
      const e = !a.eArr && a.eHueco, r = !a.rArr && a.rHueco;
      if (r && d.eHueco && !e) return ['Cambiar', 'cambia en el hueco la arista por la esquina'];
      if (e || r) {
        if (a.unidas) return ['Sacar juntas', 'sácalas juntas sin separarlas'];
        const que = e && r ? 'las dos piezas' : e ? 'la esquina' : 'la arista';
        if (d.unidas) return ['Sacar y unir', `saca ${que} de forma que queden unidas`];
        const previo = i > 0 && h[0].eArr && e;
        return ['Sacar', previo ? 'sácala por el otro lado' : `saca ${que}`];
      }
      if (d.unidas) return ['Unir', 'usa el hueco para unirlas'];
      if (d.eHueco) return ['Guardar la esquina', 'mete la esquina sola para cambiar su giro'];
      if (a.eArr && a.blanco === 'U' && d.eArr && d.blanco !== 'U') return ['Tumbar el blanco', 'tumba la esquina para que el blanco mire a un lado'];
      const quieta = h[i + 1].eArr ? ['la arista en el lateral', 'la esquina'] : ['la esquina abajo', 'la arista'];
      return ['Acercar', `guarda ${quieta[0]} mientras recolocas ${quieta[1]}`];
    };

    const pasos = giros.map((x, i) => {
      const a = h[i], d = h[i + 1], j = finOp(i);
      if (x.tipo === 'cubo') {
        const col = [centro(est[i + 1], 'F'), centro(est[i + 1], 'R')];
        const suyo = colores.every((c) => col.includes(c));
        return { mov: x.mov, trozo: 'Colocar', frase: suyo ? 'Gira todo el cubo: su hueco queda delante a la derecha.' : 'Gira todo el cubo: la pieza que buscas está atascada en este hueco.' };
      }
      if (x.tipo === 'arriba') return { mov: x.mov, trozo: 'Colocar', frase: suelto(i) };
      const ini = i - x.j, fin = x.op === ultimoOp, [trozo, plan] = proposito(ini, j);
      const fr = [abrir, enMedio, cerrar][x.j](a, d, h[ini], h[j + 1], fin, h[i + 2]);
      return { mov: x.mov, trozo, plan, frase: fr };
    });

    // Giro suelto de la capa de arriba: se explica por lo que prepara.
    function suelto(i) {
      const d = h[i + 1], sig = giros[i + 1], k = h[i + 2];
      if (!sig || sig.tipo === 'cubo') return 'Gira arriba para preparar el siguiente paso.';
      if (sig.op === ultimoOp) {
        if (d.unidas) return 'Aleja la pareja del hueco, para que quepa al abrirlo.';
        return `Esquina sobre su hueco y arista ${LADO_DE[d.r.pos.join()]}: a un gatillo.`;
      }
      if (d.eArr && !k.eArr) return `Pon la esquina ${d.e.pos[2] < 0 ? 'detrás' : 'a la izquierda'}: al abrir quedará guardada.`;
      if (d.rArr && !k.rArr) return `Pon la arista ${LADO_DE[d.r.pos.join()]}: al abrir quedará guardada.`;
      if (d.rHueco || d.eHueco) return `Aparta la ${d.rHueco ? 'esquina' : 'arista'} para que la ${d.rHueco ? 'arista' : 'esquina'} salga sola.`;
      return 'Aleja la esquina para traerla cuando el hueco esté abierto.';
    }

    function abrir(a, d, _i, _f, fin) {
      if (fin) return a.unidas ? 'Abre el hueco mientras la pareja espera fuera.' : 'Abre el hueco: la esquina viaja con la cara y se encuentra con la arista.';
      const saleE = a.eHueco && d.eArr, saleR = a.rHueco && d.rArr;
      if (saleE && saleR) return 'Abre: esquina y arista salen del hueco.';
      if (saleE) return a.unidas || !d.unidas ? 'Abre: la esquina sale del hueco.' : 'Abre: la esquina sale y las dos quedan unidas.';
      if (saleR && a.eArr && !d.eArr) return 'Abre: sale la arista y la esquina se guarda abajo.';
      if (saleR) return a.unidas ? 'Abre: salen juntas, sin separarse.' : 'Abre: la arista sale del hueco.';
      if (a.eArr && !d.eArr) return 'Abre: la esquina se guarda abajo un momento.';
      if (a.rArr && !d.rArr) return 'Abre: la arista se guarda en el lateral un momento.';
      if (a.eArr && a.blanco === 'U' && d.blanco !== 'U') return 'Abre: el blanco deja de mirar arriba.';
      return 'Abre el hueco: tus dos piezas esperan fuera.';
    }

    function enMedio(a, d, _i, f, fin) {
      if (fin) return 'La pareja entra en el hueco abierto.';
      const e = movida(a.e, d.e), r = movida(a.r, d.r);
      if (r && !e) return `La arista se mueve sola${a.eArr ? '' : ': la esquina está guardada'}.`;
      if (e && !r) return `La esquina se mueve sola${a.rArr ? '' : ': la arista está guardada'}.`;
      if (f.eHueco && !a.eHueco) return 'Mete solo la esquina: así cambia hacia dónde mira.';
      if (d.eArr && f.eArr && d.blanco === 'U' && f.blanco !== 'U') return 'Trae la esquina a la capa abierta para tumbarla.';
      return d.unidas ? 'Aparta la pareja, ya unida, antes de cerrar.' : 'Apártalas del hueco antes de cerrar.';
    }

    function cerrar(a, d, i, _f, fin) {
      if (fin) return 'Baja la pareja: hueco lleno y cruz entera.';
      if (d.unidas) return i.unidas ? 'Cierra: siguen unidas y la cruz está entera.' : 'Cierra: la cruz vuelve y ya están unidas.';
      if (d.eHueco && !i.eHueco) return 'Cierra: la esquina queda dentro, lista para salir bien.';
      if (d.eArr && d.blanco !== 'U' && i.eArr && i.blanco === 'U') return 'Cierra: el blanco ya mira a un lado.';
      if (!a.eArr && d.eArr) return 'Cierra: la esquina vuelve arriba y la cruz está entera.';
      if (!a.rArr && d.rArr) return 'Cierra: la arista vuelve arriba y la cruz está entera.';
      return 'Cierra: las dos están arriba y la cruz está entera.';
    }

    const plan = [...new Set(pasos.map((p) => p.plan).filter(Boolean))];
    // Para reconocerla: cubo ya colocado y, si se puede, la esquina encima de su hueco.
    const suHueco = (t) => colores.every((c) => [centro(t, 'F'), centro(t, 'R')].includes(c));
    const vista = giros[0].tipo === 'cubo' ? est[1] : est[0];
    const ref = AUF.map((u) => C.aplicar(vista, u)).find((t) => { const k = seguir(t, base, colores); return k.eArr && k.e.pos.join() === '1,1,1'; }) || vista;
    const k = seguir(ref, base, colores), propio = suHueco(ref);
    const caso = propio && (k.eArr || k.eHueco) && (k.rArr || k.rHueco) ? numeroDeCaso(ref, base, colores) : null;
    return { pasos, caso, ver: reconocer(k, colores, ref, propio), idea: redactar(plan, h[0]) };
  }

  const AUF = [[], ['U'], ['U2'], ["U'"]];
  // Firma de la situación sin importar cómo esté girada la capa de arriba.
  const firma = (s, base, [a, b]) => {
    if (centro(s, 'F') !== a) [a, b] = [b, a];
    return AUF.map((u) => { const k = seguir(C.aplicar(s, u), base, [a, b]); return [k.e.pos, k.blanco, k.e.mira(a), k.r.pos, k.r.mira(a)].join(); }).sort()[0];
  };
  let firmas = null;
  function numeroDeCaso(s, base, colores) {
    firmas = firmas || new Map(S.CASOS.map((c) => [firma(c.inicio, 'D', c.colores), c.num]));
    return firmas.get(firma(s, base, colores)) ?? null;
  }

  const MIRA = { U: 'arriba', F: 'al frente', R: 'a la derecha' };
  function reconocer(k, [a, b], s, propio) {
    const enSuyo = propio && k.eHueco;
    const esq = k.eArr ? `El blanco mira ${MIRA[k.blanco]}` : !enSuyo ? 'La esquina está atascada en otro hueco'
      : k.blanco === 'D' ? 'La esquina está en su hueco, bien puesta' : `La esquina está en su hueco con el blanco ${MIRA[k.blanco]}`;
    if (!k.rArr) {
      if (!propio || !k.rHueco) return `${esq}; la arista está atascada en otro hueco.`;
      return `${esq}; la arista está en su hueco, ${k.r.mira(a) === caraDe(s, a) ? 'bien puesta' : 'del revés'}.`;
    }
    const techo = (p) => (p.mira(a) === 'U' ? a : b), lugar = LADO_DE[k.r.pos.join()];
    if (!k.eArr) return `${esq}; la arista está arriba y enseña el ${NOMBRE[techo(k.r)]}.`;
    if (k.blanco === 'U') return `${esq}; la arista está ${lugar} y enseña arriba el ${NOMBRE[techo(k.r)]}.`;
    return `${esq}; la arista está ${lugar} y arriba enseñan ${techo(k.e) === techo(k.r) ? 'el mismo color' : 'colores distintos'}.`;
  }
  function redactar(plan, h) {
    if (plan.length === 1) return h.unidas ? 'Ya están unidas. Solo falta apartarlas, abrir y dejarlas caer.' : 'Están a la distancia justa: al abrir el hueco se unen solas.';
    return cap(plan.slice(0, -1).join(', ') + ' y ' + plan[plan.length - 1]) + '.';
  }

  /* ---------- cruz ---------- */
  function cruz(inicio, movs) {
    let s = inicio;
    const nom = (c) => `blanca-${FEM[c]}`;
    const lista = (cs) => { const n = cs.map((c) => 'la ' + nom(c)); return n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1]; };
    const foto = (t) => S.LADOS.map((l) => {
      const col = centro(t, l), p = C.PIEZAS.find((q) => q.f.length === 2 && ['D', col].every((c) => q.f.some((i) => color(t[i]) === c)));
      const mira = FACETAS[p.f.find((i) => color(t[i]) === 'D')].cara;
      return { col, pos: p.pos, base: p.pos[1] === -1 && mira === 'D', puesta: p.pos.join() === S.abajo(l).join() && mira === 'D' };
    });
    return movs.map((mov, k) => {
      const a = foto(s), t = mover(s, mov), d = foto(t);
      const cuales = (f) => d.filter((x, i) => f(a[i], x)).map((x) => x.col);
      const nuevas = cuales((x, y) => !x.puesta && y.puesta), bajan = cuales((x, y) => !x.base && y.base), salen = cuales((x, y) => x.base && !y.base);
      const movidas = cuales((x, y) => movida(x, y));
      const medias = cuales((x, y) => movida(x, y) && y.pos[1] === 0), altas = cuales((x, y) => movida(x, y) && y.pos[1] === 1);
      let f;
      if (k === movs.length - 1) f = mov[0] === 'D' ? 'Gira la base: las cuatro casan con los centros. Cruz completa.' : `Baja ${lista(bajan.length ? bajan : nuevas)}: cruz completa.`;
      else if (mov[0] === 'D') f = nuevas.length ? `Gira la base: ${lista(nuevas)} ${nuevas.length > 1 ? 'casan' : 'casa'} con su centro.` : 'Gira la base para hacer sitio a la siguiente.';
      else if (bajan.length && bajan.every((c) => nuevas.includes(c))) f = bajan.length === 1 ? `La ${nom(bajan[0])} baja a su sitio.` : `Bajan juntas ${lista(bajan)}.`;
      else if (bajan.length) f = `La ${nom(bajan.find((c) => !nuevas.includes(c)))} baja a la base; luego la alinearás.`;
      else if (salen.length && movidas.length === salen.length) f = `Saca la ${nom(salen[0])} un momento para colocarla mejor.`;
      else if (mov[0] === 'U') f = `Lleva la ${nom(altas[0])} por arriba hasta la cara que le conviene.`;
      else if (medias.length) {
        const c = medias.find((q) => !salen.includes(q)) || medias[0], yaEstaba = a.find((x) => x.col === c).pos[1] === 0;
        f = yaEstaba ? `Cambia de lado la ${nom(c)}: así podrá bajar bien.` : `Lleva la ${nom(c)} a la capa media: desde ahí baja con un giro.`;
      }
      else f = `Sube la ${nom(movidas[0])} para poder girarla.`;
      s = t;
      return { mov, frase: f, trozo: 'Cruz' };
    });
  }

  g.Frases = { pareja, cruz, FEM, cap };
})(globalThis);
