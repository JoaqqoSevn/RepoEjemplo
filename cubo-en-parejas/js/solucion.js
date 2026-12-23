/* Solucionador CFOP pensado para enseñar: cruz corta, F2L solo con gatillos y última capa en dos vistazos. */
(function (g) {
  'use strict';
  const C = g.Cubo, A = g.Algoritmos;
  const { DESTINO, FACETAS, indice, centro, colorEn, mover, aplicar } = C;

  /* ---------- comprobaciones, siempre respecto a los centros ---------- */
  const bien = (s, pos, caras) => caras.every((c) => colorEn(s, pos, c) === centro(s, c));
  // Los cuatro huecos en el orden en que «y» los trae delante a la derecha.
  const HUECOS = [['F', 'R'], ['R', 'B'], ['B', 'L'], ['L', 'F']].map(([a, b]) => {
    const n = C.NORMAL[a].map((v, i) => v + C.NORMAL[b][i]);
    return { caras: [a, b], esquina: [n[0], -1, n[2]], arista: [n[0], 0, n[2]] };
  });
  const LADOS = ['F', 'R', 'B', 'L'];
  const abajo = (c) => C.NORMAL[c].map((v, i) => (i === 1 ? -1 : v));
  const arriba = (c) => C.NORMAL[c].map((v, i) => (i === 1 ? 1 : v));

  const cruzHecha = (s) => LADOS.every((c) => bien(s, abajo(c), ['D', c]));
  const parejasHechas = (s) => HUECOS.map((h) => bien(s, h.esquina, ['D', ...h.caras]) && bien(s, h.arista, h.caras));
  const f2lHecho = (s) => cruzHecha(s) && parejasHechas(s).every(Boolean);
  const cruzArriba = (s) => LADOS.every((c) => colorEn(s, arriba(c), 'U') === centro(s, 'U'));
  const caraArriba = (s) => FACETAS.every((f) => f.cara !== 'U' || C.color(s[f.i]) === centro(s, 'U'));
  // Esquinas de arriba bien colocadas entre sí, aunque falte girar la capa.
  const esquinasHechas = (s) => caraArriba(s) && HUECOS.every(({ caras: [a], esquina: [x, , z] }) => {
    const vecina = HUECOS.find((h) => h.caras[1] === a).esquina;
    return colorEn(s, [x, 1, z], a) === colorEn(s, [vecina[0], 1, vecina[2]], a);
  });

  const donde = (s, pegatina) => s.indexOf(pegatina);

  /* ---------- cruz: distancia exacta de las 190 080 posiciones ---------- */
  const DIR_ARISTA = FACETAS.filter((f) => f.pos.filter(Boolean).length === 2).map((f) => f.i);
  const NUM = new Map(DIR_ARISTA.map((i, k) => [i, k]));
  const GIROS_CARA = ['U', 'D', 'R', 'L', 'F', 'B'].flatMap((c) => [c, c + "'", c + '2']);
  const PASO_ARISTA = GIROS_CARA.map((m) => Uint8Array.from(DIR_ARISTA, (i) => NUM.get(DESTINO[m][i])));
  const BLANCAS = LADOS.map((c) => indice(abajo(c), 'D'));
  let tabla = null;
  const cod = (a) => ((a[0] * 24 + a[1]) * 24 + a[2]) * 24 + a[3];
  function tablaCruz() {
    if (tabla) return tabla;
    tabla = new Uint8Array(24 ** 4).fill(255);
    const ini = cod(BLANCAS.map((i) => NUM.get(i)));
    tabla[ini] = 0;
    let frente = [ini];
    for (let d = 1; frente.length; d++) {
      const sig = [];
      for (const c of frente) {
        const a = (c / 13824) | 0, b = ((c / 576) | 0) % 24, e = ((c / 24) | 0) % 24, f = c % 24;
        for (const p of PASO_ARISTA) {
          const n = ((p[a] * 24 + p[b]) * 24 + p[e]) * 24 + p[f];
          if (tabla[n] === 255) { tabla[n] = d; sig.push(n); }
        }
      }
      frente = sig;
    }
    return tabla;
  }
  const posCruz = (s) => BLANCAS.map((i) => NUM.get(donde(s, i)));
  const distanciaCruz = (s) => tablaCruz()[cod(posCruz(s))];

  /** Entre las cruces óptimas (o un giro más larga) elige la que menos deshace lo ya colocado. */
  function cruz(s) {
    const t = tablaCruz(), ini = posCruz(s), d0 = t[cod(ini)];
    if (!d0) return [];
    const meta = BLANCAS.map((i) => NUM.get(i));
    const puestas = (p) => p.reduce((n, v, i) => n + (v === meta[i]), 0);
    let mejor = null, mejorNota = Infinity, nodos = 0;
    const baja = (p, quedan, camino, nota) => {
      if (nota >= mejorNota || nodos++ > 60000) return;
      const d = t[cod(p)];
      if (!d) { mejor = camino; mejorNota = nota; return; }
      const antes = puestas(p), ultimo = camino.length ? camino[camino.length - 1][0] : '', previo = camino.length > 1 ? camino[camino.length - 2][0] : '';
      GIROS_CARA.forEach((m, k) => {
        if (m[0] === ultimo || (C.OPUESTA[m[0]] === ultimo && (m[0] === previo || m[0] < ultimo))) return;
        const q = p.map((v) => PASO_ARISTA[k][v]), dq = t[cod(q)];
        if (dq > quedan - 1) return;
        const roto = Math.max(0, antes - puestas(q));
        baja(q, quedan - 1, [...camino, m], nota + 1 + roto * 0.5 + (m[0] === 'B' ? 0.35 : 0) + (m.endsWith('2') ? 0.05 : 0));
      });
    };
    for (const extra of [0, 1]) { nodos = 0; baja(ini, d0 + extra, [], 0); }
    return mejor;
  }

  /* ---------- F2L: búsqueda sobre una pareja usando solo gatillos en el hueco de delante a la derecha ---------- */
  const comp = (alg) => { const m = C.parsear(alg); return FACETAS.map((f) => m.reduce((i, x) => DESTINO[x][i], f.i)); };
  const GATILLOS = [
    ["R U R'", 3], ["R U' R'", 3], ["R U2 R'", 3.2], ["F' U' F", 3.1], ["F' U F", 3.1], ["F' U2 F", 3.3],
  ].map(([alg, coste]) => ({ movs: C.parsear(alg), coste, destino: comp(alg), tipo: 'gatillo', vuelta: 0 }));
  const SUELTOS = [
    ['U', 1, 'arriba', 0], ["U'", 1, 'arriba', 0], ['U2', 1.15, 'arriba', 0],
    ['y', 0.7, 'cubo', 1], ["y'", 0.7, 'cubo', 3], ['y2', 0.9, 'cubo', 2],
  ].map(([alg, coste, tipo, vuelta]) => ({ movs: [alg], coste, destino: DESTINO[alg], tipo, vuelta }));

  const mod = (n) => ((n % 4) + 4) % 4;
  /* Con «y» el cubo gira hacia la izquierda: lo de la derecha pasa delante.
     Tras v giros «y», el hueco h pasa a la posición h - v de la lista HUECOS. */
  function buscarPareja(s, hueco, abiertos) {
    const [a, b] = HUECOS[hueco].caras.map((c) => centro(s, c)), base = centro(s, 'D');
    const cas = (cols, tipo) => C.PIEZAS.find((p) => p.tipo === tipo && cols.every((c) => p.f.some((i) => C.color(i) === c)));
    const pegC = cas([base, a, b], 'esquina').f.find((i) => C.color(i) === base);
    const pegA = cas([a, b], 'arista').f.find((i) => C.color(i) === a);
    const meta = [0, 1, 2, 3].map((v) => {
      const h = HUECOS[mod(hueco - v)];
      return [indice(h.esquina, 'D'), indice(h.arista, h.caras[0])];
    });
    const ini = [donde(s, pegC), donde(s, pegA), 0];
    const k = ([c, e, v]) => (c * 54 + e) * 4 + v;
    const mejor = new Map([[k(ini), 0]]), cola = [{ n: ini, coste: 0, previo: null, op: null }];
    while (cola.length) {
      let i = 0;
      for (let j = 1; j < cola.length; j++) if (cola[j].coste < cola[i].coste - 1e-9) i = j;
      const act = cola.splice(i, 1)[0], [c, e, v] = act.n;
      if (act.coste > mejor.get(k(act.n)) + 1e-9) continue;
      if (c === meta[v][0] && e === meta[v][1]) {
        const ops = [];
        for (let x = act; x.op; x = x.previo) ops.unshift(x.op);
        // «y» y «U» conmutan: primero se coloca el cubo y luego se gira arriba
        for (let j = 1; j < ops.length; j++) if (ops[j].tipo === 'cubo' && ops[j - 1].tipo === 'arriba') [ops[j], ops[j - 1]] = [ops[j - 1], ops[j]];
        return { ops, coste: act.coste, vueltas: v };
      }
      for (const op of [...SUELTOS, ...GATILLOS]) {
        if (op.tipo === 'gatillo' && !abiertos[mod(v)]) continue;
        if (act.op && act.op.tipo === op.tipo && op.tipo !== 'gatillo') continue;
        const n = [op.destino[c], op.destino[e], mod(v + op.vuelta)], coste = act.coste + op.coste;
        if (coste < (mejor.get(k(n)) ?? Infinity) - 1e-9) { mejor.set(k(n), coste); cola.push({ n, coste, previo: act, op }); }
      }
    }
    return null;
  }

  const aplanar = (ops) => ops.flatMap((op, k) => op.movs.map((mov, j) => ({ mov, tipo: op.tipo, op: k, j })));

  /** Elige siempre la pareja más barata. Devuelve un paso por pareja. */
  function f2l(s) {
    const pasos = [];
    for (;;) {
      const hechas = parejasHechas(s), abiertos = hechas.map((x) => !x);
      if (hechas.every(Boolean)) return pasos;
      let mejor = null;
      hechas.forEach((ok, h) => {
        if (ok) return;
        const r = buscarPareja(s, h, abiertos);
        if (r && (!mejor || r.coste < mejor.coste - 1e-9)) mejor = { ...r, hueco: h };
      });
      const giros = aplanar(mejor.ops), movs = giros.map((x) => x.mov);
      const colores = HUECOS[mejor.hueco].caras.map((c) => centro(s, c));
      pasos.push({ inicio: s, movs, giros, colores });
      s = aplicar(s, movs);
    }
  }

  /* ---------- los 41 casos ---------- */
  function generarCasos() {
    const base = C.resuelto(), esq = [], ari = [];
    const pC = indice([1, -1, 1], 'D'), pA = indice([1, 0, 1], 'F');
    for (const f of FACETAS) {
      const enHueco = f.pos[0] === 1 && f.pos[2] === 1, n = f.pos.filter(Boolean).length;
      if (n === 3 && (f.pos[1] === 1 || enHueco)) esq.push(f.i);
      if (n === 2 && (f.pos[1] === 1 || (enHueco && f.pos[1] === 0))) ari.push(f.i);
    }
    const vistos = new Set(), casos = [];
    const abiertos = [true, false, false, false];
    for (const c of esq) for (const a of ari) {
      if (vistos.has(c + ',' + a) || (c === pC && a === pA)) continue;
      const orbita = ['', 'U', 'U2', "U'"].map((u) => (u ? [DESTINO[u][c], DESTINO[u][a]] : [c, a]));
      orbita.forEach((o) => vistos.add(o.join()));
      // esquina encima del hueco si está arriba; si no, la colocación que menos giros pide
      const sinY = orbita.map(([x, y]) => ({ x, y, r: buscarDesde(x, y, abiertos) }));
      const cand = FACETAS[c].pos[1] === 1 ? sinY.filter((o) => FACETAS[o.x].pos.join() === '1,1,1') : sinY;
      const el = cand.reduce((m, o) => (o.r.coste < m.r.coste - 1e-9 ? o : m));
      const giros = aplanar(el.r.ops), movs = giros.map((x) => x.mov);
      const inicio = aplicar(base, C.invertir(movs));
      casos.push({ inicio, movs, giros, coste: el.r.coste, colores: ['F', 'R'], familia: familia(el.x, el.y, movs) });
    }
    return casos;
  }
  const familia = (c, a, movs) => {
    const cArr = FACETAS[c].pos[1] === 1, aArr = FACETAS[a].pos[1] === 1;
    if (!cArr && !aArr) return 'ambasDentro';
    if (!cArr) return 'esquinaDentro';
    if (!aArr) return 'aristaDentro';
    if (FACETAS[c].cara === 'U') return 'arriba';
    return movs.length <= 4 ? 'directos' : 'lado';
  };
  function buscarDesde(c, a, abiertos) {
    // un estado ficticio basta: la búsqueda solo mira dónde están las dos pegatinas
    const s = C.resuelto(), pC = indice([1, -1, 1], 'D'), pA = indice([1, 0, 1], 'F');
    s[pC] = 255; s[pA] = 255; s[c] = pC; s[a] = pA;
    return buscarPareja(s, 0, abiertos);
  }
  const ORDEN = ['directos', 'lado', 'arriba', 'esquinaDentro', 'aristaDentro', 'ambasDentro'];
  const CASOS = generarCasos().sort((p, q) => ORDEN.indexOf(p.familia) - ORDEN.indexOf(q.familia) || p.coste - q.coste);
  CASOS.forEach((c, i) => { c.id = 'f' + (i + 1); c.num = i + 1; });

  g.Solucion = {
    HUECOS, LADOS, abajo, arriba, donde, CASOS,
    cruzHecha, parejasHechas, f2lHecho, cruzArriba, caraArriba, esquinasHechas,
    tablaCruz, distanciaCruz, cruz, f2l,
  };
})(globalThis);
