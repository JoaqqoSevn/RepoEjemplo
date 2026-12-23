/* Motor del cubo: estado como 54 pegatinas y giros como permutaciones.
   Ejes: x hacia la derecha, y hacia arriba, z hacia quien mira.
   Cada letra de cara es también un color: U amarillo, D blanco, F verde, B azul, R naranja, L rojo. */
(function (g) {
  'use strict';

  const CARAS = ['U', 'R', 'F', 'D', 'L', 'B'];
  const NORMAL = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
  const OPUESTA = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' };
  const NOMBRE = { U: 'amarillo', D: 'blanco', F: 'verde', B: 'azul', R: 'naranja', L: 'rojo' };
  // Orden de lectura de cada cara, vista de frente: [hacia la derecha, hacia abajo].
  const LECTURA = {
    U: [[1, 0, 0], [0, 0, 1]], D: [[1, 0, 0], [0, 0, -1]], F: [[1, 0, 0], [0, -1, 0]],
    B: [[-1, 0, 0], [0, -1, 0]], R: [[0, 0, -1], [0, -1, 0]], L: [[0, 0, 1], [0, -1, 0]],
  };

  const clave = (p, n) => p.join() + '|' + n.join();
  const FACETAS = [];
  const POR_CLAVE = new Map();
  for (const cara of CARAS) {
    const n = NORMAL[cara], [dx, dy] = LECTURA[cara];
    for (let fila = -1; fila <= 1; fila++) for (let col = -1; col <= 1; col++) {
      const pos = n.map((v, i) => v + dx[i] * col + dy[i] * fila + 0);
      POR_CLAVE.set(clave(pos, n), FACETAS.length);
      FACETAS.push({ i: FACETAS.length, pos, n, cara });
    }
  }
  const indice = (pos, cara) => POR_CLAVE.get(clave(pos, NORMAL[cara]));

  // Un cuarto de vuelta de -90° alrededor del eje positivo correspondiente.
  const GIRO = {
    x: ([x, y, z]) => [x, z, -y + 0],
    y: ([x, y, z]) => [-z + 0, y, x],
    z: ([x, y, z]) => [y, -x + 0, z],
  };
  const EJE = { x: 0, y: 1, z: 2 };
  // eje, capas que se mueven y sentido (1 = -90° sobre el eje, 3 = +90°)
  const BASE = {
    R: ['x', [1], 1], L: ['x', [-1], 3], M: ['x', [0], 3], r: ['x', [0, 1], 1], l: ['x', [-1, 0], 3], x: ['x', [-1, 0, 1], 1],
    U: ['y', [1], 1], D: ['y', [-1], 3], E: ['y', [0], 3], u: ['y', [0, 1], 1], d: ['y', [-1, 0], 3], y: ['y', [-1, 0, 1], 1],
    F: ['z', [1], 1], B: ['z', [-1], 3], S: ['z', [0], 1], f: ['z', [0, 1], 1], b: ['z', [-1, 0], 3], z: ['z', [-1, 0, 1], 1],
  };
  const SUFIJOS = { '': 1, '2': 2, "'": 3 };

  /** Descripción geométrica de un giro: { eje, capas, cuartos } con cuartos de -90° sobre el eje. */
  function geometria(mov) {
    const [eje, capas, sentido] = BASE[mov[0]];
    return { eje, capas, cuartos: (sentido * SUFIJOS[mov.slice(1)]) % 4 };
  }

  // DESTINO[mov][i] = faceta a la que viaja la pegatina que está en i
  const DESTINO = {};
  for (const letra of Object.keys(BASE)) for (const suf of Object.keys(SUFIJOS)) {
    const mov = letra + suf, { eje, capas, cuartos } = geometria(mov);
    DESTINO[mov] = FACETAS.map((f) => {
      if (!capas.includes(f.pos[EJE[eje]])) return f.i;
      let p = f.pos, n = f.n;
      for (let k = 0; k < cuartos; k++) { p = GIRO[eje](p); n = GIRO[eje](n); }
      return POR_CLAVE.get(clave(p, n));
    });
  }

  function parsear(texto) {
    const limpio = String(texto).replace(/[’´`′]/g, "'").replace(/[()[\],.\s]+/g, ' ').trim();
    const lista = [];
    let resto = limpio;
    while (resto) {
      const m = /^([URFDLBMESxyzrludfb])(2'|'2|2|')?\s*/.exec(resto);
      if (!m) throw new Error(`No entiendo «${resto.split(' ')[0]}». Usa U D L R F B, con ' o 2 detrás.`);
      const suf = !m[2] ? '' : m[2].includes('2') ? '2' : "'";
      lista.push(m[1] + suf);
      resto = resto.slice(m[0].length);
    }
    return lista;
  }
  const lista = (a) => (typeof a === 'string' ? parsear(a) : a);
  const invertirMov = (m) => (m.endsWith("'") ? m[0] : m.endsWith('2') ? m : m + "'");
  const invertir = (a) => lista(a).map(invertirMov).reverse();

  const resuelto = () => Uint8Array.from({ length: 54 }, (_, i) => i);
  function mover(estado, mov) {
    const d = DESTINO[mov], s = new Uint8Array(54);
    for (let i = 0; i < 54; i++) s[d[i]] = estado[i];
    return s;
  }
  const aplicar = (estado, alg) => lista(alg).reduce(mover, estado);
  const color = (pegatina) => FACETAS[pegatina].cara;
  const colores = (estado) => Array.from(estado, color);
  const colorEn = (estado, pos, cara) => color(estado[indice(pos, cara)]);
  const centro = (estado, cara) => colorEn(estado, NORMAL[cara], cara);
  const estaResuelto = (estado) => FACETAS.every((f) => color(estado[f.i]) === centro(estado, f.cara));

  function mezcla(n) {
    const out = [];
    while (out.length < n) {
      const c = CARAS[Math.floor(Math.random() * 6)], a = out[out.length - 1], b = out[out.length - 2];
      if (a && a[0] === c) continue;
      if (b && b[0] === c && OPUESTA[c] === a[0]) continue;
      out.push(c + ['', "'", '2'][Math.floor(Math.random() * 3)]);
    }
    return out;
  }

  // Piezas: posiciones de aristas y esquinas con sus facetas en sentido horario vistas desde fuera.
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const PIEZAS = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const pos = [x, y, z], caras = FACETAS.filter((f) => f.pos.join() === pos.join());
    if (caras.length < 2) continue;
    // primero la faceta U/D (o F/B en las aristas centrales): es la referencia de orientación
    caras.sort((a, b) => 'UDFBRL'.indexOf(a.cara) - 'UDFBRL'.indexOf(b.cara));
    if (caras.length === 3 && punto(cruz(caras[0].n, caras[1].n), caras[2].n) > 0) [caras[1], caras[2]] = [caras[2], caras[1]];
    PIEZAS.push({ pos, tipo: caras.length === 3 ? 'esquina' : 'arista', f: caras.map((c) => c.i) });
  }

  const paridad = (perm) => {
    let p = 0; const visto = [];
    perm.forEach((_, i) => { let l = 0; for (let j = i; !visto[j]; j = perm[j]) { visto[j] = 1; l++; } if (l) p ^= (l - 1) & 1; });
    return p;
  };

  /** Convierte 54 colores pintados (letras de cara) en un estado, o explica por qué ese cubo no existe. */
  function desdeColores(cols) {
    const faltan = cols.filter((c) => !c).length;
    if (faltan) return { error: `Faltan ${faltan} pegatinas por pintar.` };
    const mal = CARAS.map((c) => [c, cols.filter((k) => k === c).length]).filter(([, n]) => n !== 9);
    if (mal.length) return { error: `Debe haber 9 de cada color: ahora hay ${mal.map(([c, n]) => `${NOMBRE[c]} ${n}`).join(', ')}.` };

    const estado = resuelto();
    const giro = { esquina: 0, arista: 0 }, perm = { esquina: [], arista: [] };
    const porTipo = { esquina: PIEZAS.filter((p) => p.tipo === 'esquina'), arista: PIEZAS.filter((p) => p.tipo === 'arista') };
    for (const tipo of ['esquina', 'arista']) {
      const usados = new Set();
      for (const hueco of porTipo[tipo]) {
        const leidos = hueco.f.map((i) => cols[i]), n = leidos.length;
        const nombre = leidos.map((c) => NOMBRE[c]).join('-');
        let hallada = -1, vuelta = 0;
        porTipo[tipo].forEach((pieza, k) => {
          for (let v = 0; v < n; v++) if (pieza.f.every((fi, j) => FACETAS[fi].cara === leidos[(j + v) % n])) { hallada = k; vuelta = v; }
        });
        if (hallada < 0) return { error: `La ${tipo} ${nombre} no existe en un cubo real. Revisa esas pegatinas.` };
        if (usados.has(hallada)) return { error: `La ${tipo} ${nombre} está repetida. Revisa esas pegatinas.` };
        usados.add(hallada);
        porTipo[tipo][hallada].f.forEach((fi, j) => { estado[hueco.f[(j + vuelta) % n]] = fi; });
        giro[tipo] += vuelta;
        perm[tipo].push(hallada);
      }
    }
    if (giro.esquina % 3) return { error: 'Hay una esquina girada sobre sí misma. Revisa sus colores o gírala a mano en tu cubo.' };
    if (giro.arista % 2) return { error: 'Hay una arista volteada. Revisa sus colores o dale la vuelta en tu cubo.' };
    if (paridad(perm.esquina) !== paridad(perm.arista)) return { error: 'Hay dos piezas intercambiadas. Revisa los colores: con giros no se puede llegar ahí.' };
    return { estado };
  }

  g.Cubo = {
    CARAS, NORMAL, OPUESTA, NOMBRE, FACETAS, PIEZAS, DESTINO, EJE,
    indice, geometria, parsear, lista, invertir, resuelto, mover, aplicar,
    color, colores, colorEn, centro, estaResuelto, mezcla, desdeColores,
  };
})(globalThis);
