/* Método de principiantes, capa a capa, con el amarillo arriba todo el rato.
   Pocos algoritmos y muy repetidos: cada fase usa solo los que se enseñan. */
(function (g) {
  'use strict';
  const C = g.Cubo, S = g.Solucion, Fr = g.Frases;
  const { centro, colorEn, mover, aplicar, parsear, FACETAS, DESTINO, indice } = C;

  const ALGORITMOS = {
    gatillo: "R U R' U'", espejo: "F' U' F U",
    derecha: "U R U' R' U' F' U F", izquierda: "U' L' U L U F U' F'",
    amarilla: "F R U R' U' F'", casar: "R U R' U R U2 R'", colocar: "U R U' L' U R' U' L", girar: "R' D' R D",
  };
  const AUF = [[], ['U'], ["U'"], ['U2']], GIRAR = [[], ['y'], ["y'"], ['y2']];
  const T = ALGORITMOS, nombre = (c) => C.NOMBRE[c], fem = (c) => Fr.FEM[c];
  const con = (movs, trozo, frase) => movs.map((mov) => ({ mov, trozo, frase }));
  const vestir = (alg, trozo, frases) => parsear(alg).map((mov, i) => ({ mov, trozo, frase: frases[i] }));
  const tras = (s, pasos) => aplicar(s, pasos.map((p) => p.mov));

  /* ---------- 1. margarita ---------- */
  const PETALOS = S.LADOS.map((l) => indice(S.arriba(l), 'U'));
  const CARAS18 = ['U', 'D', 'R', 'L', 'F', 'B'].flatMap((c) => [c, c + "'", c + '2']);
  function margarita(s0) {
    const pasos = [];
    let s = s0;
    const base = centro(s, 'D'), lados = S.LADOS.map((l) => centro(s, l));
    const blancas = lados.map((c) => C.PIEZAS.find((p) => p.f.length === 2 && p.f.some((i) => C.color(i) === base) && p.f.some((i) => C.color(i) === c)).f.find((i) => C.color(i) === base));
    const nom = (k) => `blanca-${fem(lados[k])}`;
    const cuenta = (e) => e.reduce((n, i) => n + PETALOS.includes(i), 0);
    let e = blancas.map((i) => s.indexOf(i));
    while (cuenta(e) < 4) {
      const n = cuenta(e), vistos = new Set([e.join()]);
      let capa = [{ e, movs: [] }], fin = null;
      while (!fin) {
        const sig = [];
        for (const x of capa) for (const m of CARAS18) {
          if (x.movs.length && x.movs[x.movs.length - 1][0] === m[0]) continue;
          const q = x.e.map((i) => DESTINO[m][i]), k = q.join();
          if (vistos.has(k)) continue;
          vistos.add(k);
          const y = { e: q, movs: [...x.movs, m] };
          if (cuenta(q) > n && e.every((i, j) => !PETALOS.includes(i) || PETALOS.includes(q[j]))) { fin = y; break; }
          sig.push(y);
        }
        capa = fin ? capa : sig;
        if (fin) break;
      }
      const nuevas = [0, 1, 2, 3].filter((k) => PETALOS.includes(fin.e[k]) && !PETALOS.includes(e[k])), obj = nom(nuevas[0]);
      fin.movs.forEach((mov, i) => {
        const antes = e, alt = (j) => FACETAS[e[j]].pos[1];
        e = e.map((x) => DESTINO[mov][x]); s = mover(s, mov);
        let f;
        if (i === fin.movs.length - 1) f = nuevas.length > 1 ? `Suben juntas la ${nuevas.map(nom).join(' y la ')}.` : `La ${obj} sube a la margarita.`;
        else if (mov[0] === 'U') f = cuenta(antes) ? 'Gira arriba para no echar a otro pétalo con el siguiente giro.' : `Gira arriba para colocar la ${obj}.`;
        else if (mov[0] === 'D') f = `Gira la base para acercar la ${obj}.`;
        else f = alt(nuevas[0]) === 0 ? `La ${obj} queda en la capa media, a un giro de subir.` : `Mueve la ${obj} para poder subirla bien.`;
        pasos.push({ mov, trozo: `Pétalo ${n + 1}`, frase: f });
      });
    }
    return pasos;
  }

  /* ---------- 2. bajar los pétalos ---------- */
  function bajar(s) {
    const pasos = [], base = centro(s, 'D');
    for (;;) {
      const opciones = [];
      for (const [k, u] of AUF.entries()) for (const l of S.LADOS) {
        const t = aplicar(s, u);
        if (colorEn(t, S.arriba(l), 'U') === base && colorEn(t, S.arriba(l), l) === centro(t, l)) opciones.push({ k, u, l });
      }
      if (!opciones.length) return pasos;
      const { u, l } = opciones[0], c = centro(s, l);
      const nuevos = [...con(u, `Blanca-${fem(c)}`, `Gira arriba hasta que la blanca-${fem(c)} case con el centro ${nombre(c)}.`),
        { mov: l + '2', trozo: `Blanca-${fem(c)}`, frase: `La blanca-${fem(c)} baja a la base, en su sitio.` }];
      pasos.push(...nuevos); s = tras(s, nuevos);
    }
  }

  /* ---------- 3. esquinas blancas ---------- */
  const lugar = (s, cols) => { const p = C.PIEZAS.find((q) => q.f.length === cols.length && cols.every((c) => q.f.some((i) => C.color(s[i]) === c))); return { pos: p.pos, mira: (c) => FACETAS[p.f.find((i) => C.color(s[i]) === c)].cara }; };
  const enHueco = (s, c = 'esquina') => (c === 'esquina' ? ['D', 'F', 'R'].every((x) => colorEn(s, [1, -1, 1], x) === centro(s, x)) : ['F', 'R'].every((x) => colorEn(s, [1, 0, 1], x) === centro(s, x)));
  const enCasaTras = (s, cols, y) => { const t = aplicar(s, y); return cols.every((c) => [centro(t, 'F'), centro(t, 'R')].includes(c)); };
  const FIN_ESQ = 'La esquina ya está en su sitio.';
  function gatillos(s, cols) {
    // Repite el gatillo hasta que la esquina encaje; cada frase cuenta cómo ha quedado.
    const pasos = [], base = centro(s, 'D');
    const frente = lugar(s, [base, ...cols]).mira(base) === 'F';
    for (let n = 1; !enHueco(s); n++) {
      const alg = frente ? T.espejo : T.gatillo, movs = parsear(alg);
      const t = aplicar(s, movs.slice(0, 3)), p = lugar(t, [base, ...cols]);
      const queda = enHueco(t) ? FIN_ESQ : p.pos[1] === -1 ? 'La esquina entra, pero torcida: repite.' : 'La esquina sale mejor colocada: repite.';
      const f = [frente ? 'Abre el hueco por el frente.' : 'Abre el hueco: la derecha sube.', 'Gira arriba con el hueco abierto.', queda, 'Arriba vuelve atrás.'];
      pasos.push(...movs.map((mov, i) => ({ mov, trozo: n > 1 ? `Gatillo, vez ${n}` : 'Gatillo', frase: f[i] })));
      s = aplicar(s, movs);
    }
    return pasos;
  }
  function esquinas(s) {
    const fases = [];
    for (;;) {
      const base = centro(s, 'D'), faltan = S.HUECOS.filter((h) => !['D', ...h.caras].every((c) => colorEn(s, h.esquina, c) === centro(s, c))).map((h) => h.caras.map((c) => centro(s, c)));
      if (!faltan.length) return fases;
      const plan = faltan.map((cols) => {
        const pasos = [], p0 = lugar(s, [base, ...cols]);
        let t = s;
        const poner = (l) => { pasos.push(...l); t = tras(t, l); };
        if (p0.pos[1] === -1) {
          const y = GIRAR.find((v) => { const p = lugar(aplicar(s, v), [base, ...cols]).pos; return p[0] === 1 && p[2] === 1; });
          poner(con(y, 'Colocar', 'Gira todo el cubo: la esquina atascada queda delante a la derecha.'));
          poner(vestir(T.gatillo, 'Sacar', ['Abre el hueco: la derecha sube.', 'Gira arriba con el hueco abierto.', 'Cierra: la esquina atascada ya está arriba.', 'Arriba vuelve atrás.']));
        }
        const y = GIRAR.find((v) => enCasaTras(t, cols, v));
        poner(con(y, 'Colocar', `Gira todo el cubo: su hueco, entre ${nombre(cols[0])} y ${nombre(cols[1])}, queda delante.`));
        const u = AUF.find((v) => lugar(aplicar(t, v), [base, ...cols]).pos.join() === '1,1,1');
        poner(con(u, 'Colocar', 'Gira arriba hasta dejar la esquina encima de su hueco.'));
        const mira = { R: 'a la derecha: un gatillo', F: 'al frente: un gatillo por el frente', U: 'arriba: tres gatillos' }[lugar(t, [base, ...cols]).mira(base)];
        poner(gatillos(t, cols));
        return { cols, pasos, ver: `Con la esquina sobre su hueco, el blanco mira ${mira}.`, atascada: p0.pos[1] === -1 };
      }).sort((x, y) => x.pasos.length - y.pasos.length)[0];
      fases.push({ id: 'esquina', titulo: `Esquina blanca, ${fem(plan.cols[0])} y ${fem(plan.cols[1])}`, colores: plan.cols, ver: plan.ver,
        idea: plan.atascada ? 'Está abajo pero mal. Un gatillo la saca y luego la metes bien.' : 'Ponla encima de su hueco y repite el gatillo hasta que encaje.', pasos: plan.pasos, inicio: s });
      s = tras(s, plan.pasos);
    }
  }

  /* ---------- 4. aristas de en medio ---------- */
  const MEDIA = {
    derecha: ['Aleja la arista del hueco.', 'Abre por la derecha.', 'Gira arriba con el hueco abierto.', 'Cierra: la esquina blanca ha subido y ya está unida a la arista.', 'Aparta la pareja.', 'Abre por el frente.', 'La pareja entra en el hueco abierto.', 'La arista ya está en su sitio.'],
    izquierda: ['Aleja la arista del hueco.', 'Abre por la izquierda.', 'Gira arriba con el hueco abierto.', 'Cierra: la esquina blanca ha subido y ya está unida a la arista.', 'Aparta la pareja.', 'Abre por el frente.', 'La pareja entra en el hueco abierto.', 'La arista ya está en su sitio.'],
    sacar: ['Vas a sacar la arista atascada: gira arriba.', 'Abre por la derecha.', 'Gira arriba con el hueco abierto.', 'Cierra la derecha.', 'Gira arriba otra vez.', 'Abre por el frente.', 'Gira arriba con el hueco abierto.', 'Cierra: la arista atascada ya está arriba.'],
  };
  function medias(s) {
    const fases = [];
    for (;;) {
      const faltan = S.HUECOS.filter((h) => !h.caras.every((c) => colorEn(s, h.arista, c) === centro(s, c))).map((h) => h.caras.map((c) => centro(s, c)));
      if (!faltan.length) return fases;
      const plan = faltan.map((cols) => {
        const pasos = [], atascada = lugar(s, cols).pos[1] === 0;
        let t = s;
        const poner = (l) => { pasos.push(...l); t = tras(t, l); };
        if (atascada) {
          const y = GIRAR.find((v) => { const p = lugar(aplicar(s, v), cols).pos; return p[0] === 1 && p[2] === 1; });
          poner(con(y, 'Colocar', 'Gira todo el cubo: la arista atascada queda delante a la derecha.'));
          poner(vestir(T.derecha, 'Sacar', MEDIA.sacar));
        }
        const p = lugar(t, cols), dentro = p.mira(cols[0]) === 'U' ? cols[0] : cols[1], fuera = cols.find((c) => c !== dentro);
        const y = GIRAR.find((v) => centro(aplicar(t, v), 'F') === fuera);
        poner(con(y, 'Colocar', `Gira todo el cubo: el centro ${nombre(fuera)} queda delante.`));
        const u = AUF.find((v) => { const q = lugar(aplicar(t, v), cols); return q.pos.join() === '0,1,1'; });
        poner(con(u, 'Colocar', `Gira arriba hasta que la arista case con el centro ${nombre(fuera)}.`));
        const lado = centro(t, 'R') === dentro ? 'derecha' : 'izquierda';
        poner(vestir(T[lado], lado === 'derecha' ? 'Hacia la derecha' : 'Hacia la izquierda', MEDIA[lado]));
        return { cols, pasos, lado, atascada, dentro };
      }).sort((x, y) => x.pasos.length - y.pasos.length)[0];
      fases.push({ id: 'media', titulo: `Arista ${fem(plan.cols[0])} y ${fem(plan.cols[1])}`, colores: plan.cols, lado: plan.lado,
        ver: `Arriba enseña el ${nombre(plan.dentro)}: tiene que ir hacia la ${plan.lado}.`,
        idea: plan.atascada ? 'Está en la capa media pero mal. Primero se saca y luego se mete bien.' : 'Subes la esquina, la unes con la arista y bajas las dos juntas. Es F2L sin saberlo.', pasos: plan.pasos, inicio: s });
      s = tras(s, plan.pasos);
    }
  }

  /* ---------- última capa: siempre el mismo algoritmo, repetido desde la colocación que toca ---------- */
  function repetir(s, alg, previos, hecho, max = 4) {
    let capa = [{ s, plan: [] }];
    for (let n = 0; n <= max; n++) {
      for (const x of capa) if (hecho(x.s)) return x.plan;
      capa = capa.flatMap((x) => previos.map((u) => ({ s: aplicar(aplicar(x.s, u), alg), plan: [...x.plan, u] })));
      // cada giro previo cuenta: primero los planes con menos
      capa.sort((x, y) => x.plan.flat().length - y.plan.flat().length);
    }
    return null;
  }
  const formaAmarilla = (s) => { const l = S.LADOS.filter((c) => colorEn(s, S.arriba(c), 'U') === centro(s, 'U')); return !l.length ? 'punto' : l.length === 4 ? 'cruz' : C.OPUESTA[l[0]] === l[1] ? 'linea' : 'ele'; };
  const veces = (n) => (n > 1 ? `Vez ${n}` : 'Algoritmo');

  function amarilla(s) {
    const pasos = [], forma = formaAmarilla(s);
    repetir(s, T.amarilla, AUF, S.cruzArriba).forEach((u, n) => {
      const antes = formaAmarilla(s);
      const l = con(u, 'Colocar', antes === 'linea' ? 'Gira arriba hasta que la línea quede horizontal.' : 'Gira arriba hasta que la L quede detrás a la izquierda.');
      const sale = { linea: 'ya tienes una línea', ele: 'ya tienes una L', cruz: 'sale la cruz amarilla', punto: 'repite' }[formaAmarilla(aplicar(aplicar(s, u), T.amarilla))];
      l.push(...vestir(T.amarilla, veces(n + 1), ['Abre por el frente.', 'La derecha sube.', 'Gira arriba.', 'La derecha baja.', 'Arriba vuelve atrás.', `Cierra el frente: ${sale}.`]));
      pasos.push(...l); s = tras(s, l);
    });
    return { id: 'amarilla', titulo: 'Cruz amarilla', pasos, ver: { punto: 'Solo ves el centro amarillo: harás el algoritmo tres veces.', ele: 'Ves una L amarilla: harás el algoritmo dos veces.', linea: 'Ves una línea amarilla: con una vez basta.' }[forma],
      idea: 'Un solo algoritmo lleva del punto a la L, de la L a la línea y de la línea a la cruz.' };
  }

  const casan = (s) => S.LADOS.filter((l) => colorEn(s, S.arriba(l), l) === centro(s, l)).length;
  const casada = (s) => S.f2lHecho(s) && S.cruzArriba(s) && casan(s) === 4;
  const alinea = (s, cumple) => AUF.find((u) => cumple(aplicar(s, u)));
  function casar(s) {
    const pasos = [], plan = repetir(s, T.casar, AUF, (t) => Boolean(alinea(t, casada)));
    plan.forEach((u, n) => {
      const l = [...con(u, 'Colocar', 'Gira arriba para colocar los lados que hay que cambiar.'),
        ...vestir(T.casar, veces(n + 1), ['Sube la pareja de la derecha.', 'Apártala hacia la izquierda.', 'La derecha baja sin ella.', 'La pareja sigue su paseo hacia atrás.', 'Abre su hueco otra vez.', 'La pareja llega por detrás y queda encima.', 'Bájala: tres aristas amarillas han cambiado de sitio.'])];
      pasos.push(...l); s = tras(s, l);
    });
    pasos.push(...con(alinea(s, casada), 'Alinear', 'Gira arriba: los cuatro lados casan con sus centros.'));
    return { id: 'casar', titulo: 'Casar la cruz con los lados', pasos, veces: plan.length, ver: 'Gira arriba y cuenta cuántos lados de la cruz casan con su centro.', idea: 'El algoritmo cambia tres aristas de sitio sin deshacer la cruz. Se repite si hace falta.' };
  }

  const colocada = (s, h) => { const p = [h.esquina[0], 1, h.esquina[2]], aqui = ['U', ...h.caras]; const cols = aqui.map((c) => colorEn(s, p, c)); return aqui.every((c) => cols.includes(centro(s, c))); };
  const todasColocadas = (s) => casada(s) && S.HUECOS.every((h) => colocada(s, h));
  function colocar(s) {
    const pasos = [], n0 = S.HUECOS.filter((h) => colocada(s, h)).length;
    repetir(s, T.colocar, GIRAR, todasColocadas).forEach((y, n) => {
      const t = aplicar(s, y), l = con(y, 'Colocar', colocada(t, S.HUECOS[0]) ? 'Gira todo el cubo: la esquina que ya está bien queda delante a la derecha.' : 'Gira todo el cubo para empezar desde el mejor lado.');
      const fin = todasColocadas(aplicar(t, T.colocar)) ? 'Baja la izquierda: cada esquina está en su sitio, aunque torcida.' : 'Baja la izquierda: tres esquinas han cambiado de sitio.';
      l.push(...vestir(T.colocar, veces(n + 1), ['Gira arriba.', 'La derecha sube.', 'Arriba vuelve atrás.', 'La izquierda sube.', 'Gira arriba.', 'La derecha baja.', 'Arriba vuelve atrás.', fin]));
      pasos.push(...l); s = tras(s, l);
    });
    return { id: 'colocar', titulo: 'Colocar las esquinas amarillas', pasos, ver: n0 ? 'Una esquina ya tiene los tres colores de su sitio. Esa no se mueve.' : 'Ninguna esquina está en su sitio: haz el algoritmo una vez y saldrá una.', idea: 'El algoritmo deja quieta la esquina de delante a la derecha y rota las otras tres.' };
  }

  function girar(s) {
    const pasos = [], bien = (t) => colorEn(t, [1, 1, 1], 'U') === centro(t, 'U');
    let n = 0;
    while (!S.HUECOS.every((h) => colorEn(s, [h.esquina[0], 1, h.esquina[2]], 'U') === centro(s, 'U'))) {
      const u = [[], ['U'], ['U2'], ["U'"]].find((v) => !bien(aplicar(s, v)));
      const l = con(u, 'Siguiente esquina', 'Gira solo arriba: trae la siguiente esquina torcida.');
      let t = aplicar(s, u); n++;
      for (let v = 1; !bien(t); v++) {
        const par = v % 2 === 0; t = aplicar(t, T.girar);
        l.push(...vestir(T.girar, `Esquina ${n}`, [v === 1 && n === 1 ? 'La derecha baja. El cubo se desordena: es normal.' : 'La derecha baja.', 'La base gira.', 'La derecha sube.',
          bien(t) ? 'La base vuelve: esta esquina ya mira arriba. No gires el cubo.' : par ? 'La base vuelve. Repite otras dos veces.' : 'La base vuelve. Repite una vez más.']));
      }
      pasos.push(...l); s = t;
    }
    pasos.push(...con(alinea(s, C.estaResuelto), 'Alinear', 'Último giro: alinea la capa de arriba. Cubo resuelto.'));
    return { id: 'girar', titulo: 'Girar las esquinas amarillas', pasos, ver: 'Sujeta el cubo siempre igual y trabaja solo con la esquina de delante a la derecha.', idea: 'Repites cuatro giros hasta que el amarillo mire arriba, y luego traes otra esquina.' };
  }

  /** Solución completa por fases, con el mismo formato que la guía de Fridrich. */
  function completa(s) {
    const fases = [];
    // Cada tramo seguido con el mismo nombre forma un grupo.
    const agrupar = (pasos) => { let grupo = 0; return pasos.map((p, i) => { if (i && pasos[i - 1].trozo !== p.trozo) grupo++; return { ...p, grupo }; }); };
    const anadir = (f) => { fases.push({ ...f, pasos: agrupar(f.pasos), inicio: f.inicio || s }); s = tras(fases[fases.length - 1].inicio, f.pasos); };
    if (!S.cruzHecha(s)) {
      const m = margarita(s);
      if (m.length) anadir({ id: 'margarita', titulo: 'La margarita', ver: 'Busca las cuatro aristas con blanco.', idea: 'Rodea el centro amarillo con cuatro pétalos blancos. Aún no importa el otro color.', pasos: m });
      anadir({ id: 'bajar', titulo: 'La cruz blanca', ver: 'Mira el color lateral de cada pétalo.', idea: 'Casa cada pétalo con el centro de su color y bájalo con media vuelta.', pasos: bajar(s) });
    }
    esquinas(s).forEach(anadir);
    medias(s).forEach(anadir);
    if (!S.cruzArriba(s)) anadir(amarilla(s));
    if (!casada(s)) anadir(casar(s));
    if (!todasColocadas(s)) anadir(colocar(s));
    if (!C.estaResuelto(s)) anadir(girar(s));
    return { fases };
  }

  const primeraCapa = (s) => S.cruzHecha(s) && S.HUECOS.every((h) => ['D', ...h.caras].every((c) => colorEn(s, h.esquina, c) === centro(s, c)));
  const LOGRO = {
    margarita: (s) => PETALOS.every((i) => C.color(s[i]) === centro(s, 'D')), bajar: S.cruzHecha, esquina: primeraCapa, media: S.f2lHecho,
    amarilla: (s) => S.f2lHecho(s) && S.cruzArriba(s), casar: casada, colocar: todasColocadas, girar: C.estaResuelto,
  };

  /* ---------- casos para mirar y practicar ---------- */
  const deshecho = (alg) => aplicar(C.resuelto(), C.invertir(alg));
  const x2 = (a, n) => Array(n).fill(a).join(' ');
  const CASOS = [
    ['b-esq1', 'Blanco a la derecha', 'primera', deshecho(T.gatillo)],
    ['b-esq2', 'Blanco al frente', 'primera', deshecho(T.espejo)],
    ['b-esq3', 'Blanco arriba', 'primera', deshecho(x2(T.gatillo, 3))],
    ['b-med1', 'Arista a la derecha', 'segunda', deshecho(T.derecha)],
    ['b-med2', 'Arista a la izquierda', 'segunda', deshecho(T.izquierda)],
    ['b-ama1', 'Línea', 'cruz', deshecho(T.amarilla)],
    ['b-ama2', 'L', 'cruz', deshecho(x2(T.amarilla, 2))],
    ['b-ama3', 'Punto', 'cruz', deshecho(`${T.amarilla} U2 ${x2(T.amarilla, 2)}`)],
    ['b-cas1', 'Basta una vez', 'lados', deshecho(`${T.casar} U`)],
    ['b-cas2', 'Hay que repetir', 'lados', deshecho(`${T.casar} U' ${T.casar} U`)],
    ['b-col1', 'Una esquina bien', 'esquinas', deshecho(T.colocar)],
    ['b-col2', 'Ninguna esquina bien', 'esquinas', deshecho(`${T.colocar} y ${T.colocar}`)],
    ['b-gir1', 'Dos esquinas torcidas', 'esquinas', deshecho(`${x2(T.girar, 2)} U ${x2(T.girar, 4)} U'`)],
  ].map(([id, nombreCaso, grupo, inicio]) => {
    const fase = completa(inicio).fases[0];
    return { id, nombre: nombreCaso, grupo, inicio, fase, pasos: fase.pasos, ver: fase.ver, idea: fase.idea, cumple: LOGRO[fase.id] };
  });
  const GRUPOS = {
    primera: ['Esquinas blancas', 'Completan la primera capa.'], segunda: ['Aristas de en medio', 'Completan la segunda capa.'],
    cruz: ['Cruz amarilla', 'Un algoritmo, una, dos o tres veces.'], lados: ['Lados de la cruz', 'Cada brazo con su centro.'], esquinas: ['Esquinas amarillas', 'Primero se colocan y después se giran.'],
  };
  g.Principiante = { ALGORITMOS, CASOS, GRUPOS, LOGRO, completa };
})(globalThis);
