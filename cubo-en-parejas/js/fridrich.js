/* Fridrich completo: los 57 OLL y los 21 PLL. La barra | separa los trozos con sentido de cada algoritmo.
   Numeración estándar; tests/referencia.json guarda la clasificación con la que se comprueba. */
(function (g) {
  'use strict';
  const C = g.Cubo, S = g.Solucion, A = g.Algoritmos, Fr = g.Frases;

  const GRUPOS = {
    puntos: ['Puntos', 'Ninguna arista amarilla arriba.'],
    cuadrados: ['Cuadrados', 'Un cuadrado amarillo de dos por dos.'],
    rayos: ['Rayos', 'El amarillo dibuja un rayo.'],
    peces: ['Peces', 'El amarillo dibuja un pez en diagonal.'],
    caballos: ['Saltos de caballo', 'Línea amarilla con una sola esquina.'],
    cruces: ['Cruz hecha', 'Las cuatro aristas ya están; faltan esquinas.'],
    hechas: ['Esquinas hechas', 'Las cuatro esquinas ya están; faltan dos aristas.'],
    raros: ['Raros', 'Dos esquinas y dos aristas sin forma clara.'],
    pes: ['Formas de P', 'Un bloque amarillo con una pata.'],
    tes: ['Formas de T', 'Línea amarilla con dos esquinas del mismo lado.'],
    ces: ['Formas de C', 'Línea amarilla con dos esquinas que cierran una C.'],
    uves: ['Formas de W', 'El amarillo baja en escalera.'],
    eles: ['Formas de L', 'Una L amarilla sin ninguna esquina.'],
    lineas: ['Líneas', 'Una línea amarilla sin ninguna esquina.'],
    aristas: ['Solo aristas', 'Las cuatro esquinas ya están en su sitio.'],
    esquinas: ['Solo esquinas', 'Las cuatro aristas ya están en su sitio.'],
    vecinas: ['Esquinas vecinas', 'Se cambian dos esquinas de un mismo lado y dos aristas.'],
    diagonales: ['Esquinas en diagonal', 'Se cambian dos esquinas opuestas y dos aristas.'],
    ges: ['Las cuatro G', 'Giran tres esquinas y tres aristas a la vez.'],
  };

  const OLL = [
    { num: 1, grupo: 'puntos', t: "R U2 | R2 F R F' | U2 | R' F R F'", idea: "Dos martillos. La pareja sale, espera arriba durante el primero y entra con el segundo." },
    { num: 2, grupo: 'puntos', t: "F | R U R' U' | F' | f | R U R' U' | f'", idea: "Dos veces abrir, gatillo y cerrar. Con una capa delante sale una P y con dos capas la rematas." },
    { num: 3, grupo: 'puntos', t: "f | R U R' U' | f' | U' | F | R U R' U' | F'", idea: "Con dos capas delante conviertes el punto en la T del 45, que ya sabes hacer." },
    { num: 4, grupo: 'puntos', t: "f | R U R' U' | f' | U | F | R U R' U' | F'", idea: "Como el 3, pero giras arriba hacia el otro lado para llegar a la misma T." },
    { num: 5, grupo: 'cuadrados', t: "r' U2 R | U R' U r", idea: "Un Antisune por detrás, con la capa ancha al empezar y al terminar." },
    { num: 6, grupo: 'cuadrados', t: "r U2 R' | U' R U' r'", idea: "Un Antisune normal, con la capa ancha al empezar y al terminar." },
    { num: 7, grupo: 'rayos', t: "r U R' | U R U2 r'", idea: "Un Sune normal, con la capa ancha al empezar y al terminar." },
    { num: 8, grupo: 'rayos', t: "r' U' R | U' R' U2 r", idea: "Un Sune por detrás, con la capa ancha al empezar y al terminar." },
    { num: 9, grupo: 'peces', t: "R U R' U' | R' F R2 | U R' U' F'", idea: "Un gatillo saca la pareja, el frente se engancha y un cierre largo devuelve las tres." },
    { num: 10, grupo: 'peces', t: "R U R' U | R' F R F' | R U2 R'", idea: "Un Sune con un martillo en medio. La pareja espera arriba mientras el martillo trabaja." },
    { num: 11, grupo: 'rayos', t: "r U R' U | R' F R F' | R U2 r'", idea: "Es el 10 con la capa ancha al empezar y al terminar." },
    { num: 12, grupo: 'rayos', t: "M' | R' U' R U' R' U2 R | U' M", idea: "Un Sune por detrás, escondido entre dos giros de la columna central." },
    { num: 13, grupo: 'caballos', t: "F U R U' | R2 F' R | U R U' R'", idea: "Abres por el frente, cierras pronto y la pareja entra con el gatillo al revés." },
    { num: 14, grupo: 'caballos', t: "R' F R U R' | F' R | F U' F'", idea: "Salen tres parejas y vuelven poco a poco. La última entra con F U′ F′." },
    { num: 15, grupo: 'caballos', t: "r' U' r | R' U' R U | r' U r", idea: "Preparas con la capa ancha, haces un gatillo por detrás y deshaces la preparación." },
    { num: 16, grupo: 'caballos', t: "r U r' | R U R' U' | r U' r'", idea: "Preparas con la capa ancha, haces un gatillo y deshaces la preparación." },
    { num: 17, grupo: 'puntos', t: "R U R' U | R' F R F' | U2 | R' F R F'", idea: "Empieza como el 10. Luego, media vuelta arriba y otro martillo que guarda la pareja." },
    { num: 18, grupo: 'puntos', t: "r U R' U R U2 | r2 | U' R U' R' U2 r", idea: "El 7 y el 8 seguidos: un Sune ancho por delante y otro por detrás, unidos en el r2." },
    { num: 19, grupo: 'puntos', t: "M U | R U R' U' | M' | R' F R F'", idea: "Gatillo y martillo, como el 33, con la columna central movida antes y devuelta en medio." },
    { num: 20, grupo: 'puntos', t: "r U R' U' | M2 | U R U' R' | U' M'", idea: "Las esquinas ya están bien. La columna central da media vuelta para voltear las cuatro aristas." },
    { num: 21, grupo: 'cruces', de: 'hache' },
    { num: 22, grupo: 'cruces', de: 'pi' },
    { num: 23, grupo: 'cruces', de: 'faros' },
    { num: 24, grupo: 'cruces', de: 'te' },
    { num: 25, grupo: 'cruces', de: 'lazo' },
    { num: 26, grupo: 'cruces', de: 'antisune' },
    { num: 27, grupo: 'cruces', de: 'sune' },
    { num: 28, grupo: 'hechas', t: "r U R' U' | M | U R U' R'", idea: "Solo faltan dos aristas vecinas. Gatillo, columna central y el gatillo deshecho." },
    { num: 29, grupo: 'raros', t: "R U R' U' | R U' R' | F' U' F | R U R'", idea: "Solo abres y cierras el hueco de delante a la derecha: es F2L puro." },
    { num: 30, grupo: 'raros', t: "F R' F | R2 U' R' U' | R U R' F2", idea: "El frente abre dos veces, la pareja espera arriba y cierras con media vuelta del frente." },
    { num: 31, grupo: 'pes', t: "R' U' F | U R U' R' | F' R", idea: "Preparas con R′ U′ F, haces el gatillo al revés y cierras con F′ R." },
    { num: 32, grupo: 'pes', t: "L U F' | U' L' U L | F L'", idea: "Es el 31 en espejo, con la mano izquierda." },
    { num: 33, grupo: 'tes', t: "R U R' U' | R' F R F'", idea: "El gatillo saca la pareja y el martillo la mete por el otro lado. Es la base de muchos otros." },
    { num: 34, grupo: 'ces', t: "R U R2 U' | R' F R U | R U' F'", idea: "Subes las dos parejas de la derecha, y vuelven mientras el frente abre y cierra." },
    { num: 35, grupo: 'peces', t: "R U2 | R2 F R F' | R U2 R'", idea: "Sacas la pareja, haces un martillo y la guardas con R U2 R′." },
    { num: 36, grupo: 'uves', t: "L' U' L U' | L' U L U | L F' L' F", idea: "Es el 38 en espejo, con la mano izquierda." },
    { num: 37, grupo: 'peces', t: "F R' F' R | U R U' R'", idea: "Es el 33 hecho al revés, giro a giro." },
    { num: 38, grupo: 'uves', t: "R U R' U | R U' R' U' | R' F R F'", idea: "Principio de Sune, gatillo hacia atrás y un martillo que guarda la pareja." },
    { num: 39, grupo: 'rayos', t: "L F' | L' U' L U | F U' L'", idea: "Es el 40 en espejo, con la mano izquierda." },
    { num: 40, grupo: 'rayos', t: "R' F | R U R' U' | F' U R", idea: "Preparas con R′ F, haces el gatillo y deshaces la preparación." },
    { num: 41, grupo: 'raros', t: "R U R' U R U2 R' | F | R U R' U' | F'", idea: "Un Sune entero y te queda la T del 45. Son dos algoritmos que ya sabes." },
    { num: 42, grupo: 'raros', t: "R' U' R U' R' U2 R | F | R U R' U' | F'", idea: "Un Sune por detrás y te queda la T del 45." },
    { num: 43, grupo: 'pes', t: "F' | U' L' U L | F", idea: "Es el 44 en espejo, con la mano izquierda." },
    { num: 44, grupo: 'pes', t: "F | U R U' R' | F'", idea: "Abres el frente, haces el gatillo al revés y cierras." },
    { num: 45, grupo: 'tes', t: "F | R U R' U' | F'", idea: "Abres el frente, haces el gatillo y cierras. Es el primero que conviene aprender." },
    { num: 46, grupo: 'ces', t: "R' U' | R' F R F' | U R", idea: "Preparas con R′ U′, haces un martillo y deshaces con U R." },
    { num: 47, grupo: 'eles', t: "F' | L' U' L U | L' U' L U | F", idea: "Es el 48 en espejo, con la mano izquierda." },
    { num: 48, grupo: 'eles', t: "F | R U R' U' | R U R' U' | F'", idea: "Es el 45 con el gatillo repetido dos veces." },
    { num: 49, grupo: 'eles', t: "r U' r2 | U r2 U r2 | U' r", idea: "Solo usa la capa ancha y la de arriba, con medias vueltas en el centro." },
    { num: 50, grupo: 'eles', t: "r' U r2 | U' r2 U' r2 | U r'", idea: "Es el 49 hecho al revés, giro a giro." },
    { num: 51, grupo: 'lineas', t: "f | R U R' U' | R U R' U' | f'", idea: "Es el 48 abriendo y cerrando con dos capas delante." },
    { num: 52, grupo: 'lineas', t: "R' F' | U' F U' | R U R' U R", idea: "Abres con la derecha y el frente, y terminas con el principio de un Sune." },
    { num: 53, grupo: 'eles', t: "r' U2 R U R' U' R U R' U r", idea: "Es el 5 con un gatillo metido en medio." },
    { num: 54, grupo: 'eles', t: "r U2 R' U' R U R' U' R U' r'", idea: "Es el 6 con un gatillo por detrás metido en medio." },
    { num: 55, grupo: 'lineas', t: "R U2 | R2 U' R U' R' | U2 | F R F'", idea: "La pareja trasera espera arriba y entra al final, cuando el frente cierra." },
    { num: 56, grupo: 'lineas', t: "r U r' | U R U' R' | U R U' R' | r U' r'", idea: "Preparas con la capa ancha, haces dos gatillos al revés y deshaces la preparación." },
    { num: 57, grupo: 'hechas', t: "R U R' U' | M' | U R U' | r'", idea: "Solo faltan dos aristas opuestas. Gatillo, columna central y el gatillo deshecho." },
  ];
  const PLL = [
    { letra: 'Ua', grupo: 'aristas', de: 'ua' },
    { letra: 'Ub', grupo: 'aristas', de: 'ub' },
    { letra: 'H', grupo: 'aristas', de: 'h' },
    { letra: 'Z', grupo: 'aristas', de: 'z' },
    { letra: 'Aa', grupo: 'esquinas', t: "x | R' U R' | D2 | R U' R' | D2 | R2 | x'", idea: "Con el cubo inclinado, la base ayuda: da media vuelta, trabaja la derecha y la base vuelve." },
    { letra: 'Ab', grupo: 'esquinas', t: "x | R2 | D2 | R U R' | D2 | R U' R | x'", idea: "Es el Aa hecho al revés, giro a giro." },
    { letra: 'E', grupo: 'esquinas', t: "x' | L' U L D' | L' U' L D | L' U' L D' | L' U L D | x", idea: "El mismo gesto de la izquierda cuatro veces, mientras la base va y viene." },
    { letra: 'T', grupo: 'vecinas', de: 'vecinas' },
    { letra: 'Ja', grupo: 'vecinas', t: "L' U' L F | L' U' L U | L F' L2 U L", idea: "Es el Jb en espejo, con la mano izquierda." },
    { letra: 'Jb', grupo: 'vecinas', t: "R U R' F' | R U R' U' | R' F R2 U' R'", idea: "Es la T empezando por el final: sus cuatro últimos giros pasan delante." },
    { letra: 'F', grupo: 'vecinas', t: "R' U' F' | R U R' U' | R' F R2 U' | R' U' R U | R' U R", idea: "Preparas con R′ U′ F′ y haces la T. Su final se funde con deshacer la preparación." },
    { letra: 'Ra', grupo: 'vecinas', t: "R U' R' U' | R U R D | R' U' R D' | R' U2 R'", idea: "En medio, la base se mueve un giro, la derecha trabaja y la base vuelve." },
    { letra: 'Rb', grupo: 'vecinas', t: "R' U2 R U2 | R' F | R U R' U' | R' F' R2", idea: "La pareja trasera espera arriba, haces un gatillo con el frente abierto y cierras." },
    { letra: 'Y', grupo: 'diagonales', de: 'diagonal' },
    { letra: 'V', grupo: 'diagonales', t: "R' U R' U' | R D' R' D | R' U D' | R2 U' R2 | D R2", idea: "El frente no se toca: trabajan la derecha y la base, y las parejas vuelven al final." },
    { letra: 'Na', grupo: 'diagonales', t: "R U R' U | R U R' F' | R U R' U' | R' F R2 U' R' | U2 | R U' R'", idea: "Un Jb entero metido dentro de una entrada de F2L." },
    { letra: 'Nb', grupo: 'diagonales', t: "R' U R U' R' | F' U' F | R U R' | F R' F' | R U' R", idea: "Cinco trozos cortos. Entre uno y otro solo faltan las dos parejas de la derecha." },
    { letra: 'Ga', grupo: 'ges', t: "R2 U R' U R' U' R U' R2 | D U' | R' U R | D'", idea: "Un bloque largo entre dos R2 y luego un final corto con la base movida." },
    { letra: 'Gb', grupo: 'ges', t: "R' U' R | U D' | R2 U R' U R U' R U' R2 | D", idea: "Es el Ga al revés: primero el trozo corto y después el bloque largo." },
    { letra: 'Gc', grupo: 'ges', t: "R2 U' R U' R U R' U R2 | D' U | R U' R' | D", idea: "Es el Ga en espejo, cambiando delante por detrás." },
    { letra: 'Gd', grupo: 'ges', t: "R U R' | U' D | R2 U' R U' R' U R' U R2 | D'", idea: "Es el Gb en espejo, cambiando delante por detrás." },
  ];

  // Los tres PLL que inclinan el cubo llevan sus frases escritas a mano.
  const A_MANO = {
    Aa: ['Inclina el cubo hacia atrás: el frente queda arriba.', 'La derecha baja.', 'Gira arriba.', 'La derecha baja otra vez y deja una esquina en la base.', 'Media vuelta a la base: pasa otra esquina.',
      'La derecha sube y recoge la esquina nueva.', 'Deshaz el giro de arriba.', 'La derecha baja otra vez.', 'La base deshace su media vuelta.', 'Media vuelta a la derecha para cerrar.', 'Endereza el cubo: tres esquinas han cambiado de sitio.'],
    Ab: ['Inclina el cubo hacia atrás: el frente queda arriba.', 'Media vuelta a la derecha para abrir.', 'Media vuelta a la base: pasa otra esquina.', 'La derecha sube y recoge la esquina nueva.', 'Gira arriba.',
      'La derecha baja y deja una esquina en la base.', 'La base deshace su media vuelta.', 'La derecha sube otra vez.', 'Deshaz el giro de arriba.', 'La derecha sube y cierra.', 'Endereza el cubo: tres esquinas han cambiado de sitio.'],
    E: ['Inclina el cubo hacia ti: lo de arriba queda al frente.', 'La izquierda sube.', 'Gira arriba con la izquierda levantada.', 'La izquierda baja y deja una esquina en la base.', 'Mueve la base: pasa otra esquina.',
      'La izquierda sube otra vez.', 'Ahora arriba gira al revés.', 'La izquierda baja y deja otra esquina.', 'Devuelve la base a su sitio.', 'Repite el gesto: la izquierda sube.', 'Esta vez arriba empieza al revés.', 'La izquierda baja.',
      'Mueve la base otra vez.', 'La izquierda sube por última vez.', 'Arriba gira en el otro sentido.', 'La izquierda baja.', 'Devuelve la base a su sitio.', 'Endereza el cubo: las esquinas han cambiado de dos en dos.'],
  };

  const dosVistazos = [...A.OLL_ESQUINAS, ...A.PLL_ESQUINAS, ...A.PLL_ARISTAS];
  const completar = (c, tipo) => {
    c.tipo = tipo; c.base = c.de && dosVistazos.find((x) => x.id === c.de);
    c.id = c.de || (tipo === 'oll' ? 'o' + c.num : 'p' + c.letra);
    c.nombre = tipo === 'oll' ? `OLL ${c.num}` : `PLL ${c.letra}`;
    if (c.base) c.nombre += c.base.id.length > 2 && tipo === 'oll' ? `, ${c.base.nombre}` : '';
    c.alg = c.base ? c.base.alg : c.t.replace(/ \| /g, ' ');
    c.inicio = C.aplicar(C.resuelto(), C.invertir(c.alg));
  };
  OLL.forEach((c) => completar(c, 'oll')); PLL.forEach((c) => completar(c, 'pll'));

  /* ---------- cómo se reconoce ---------- */
  const DE_FRENTE = [[-1, 1, 1], [0, 1, 1], [1, 1, 1]], NOMBRES = ['a la izquierda', 'en el centro', 'a la derecha'];
  function verOLL(s) {
    const am = (p, c) => C.colorEn(s, p, c) === 'U';
    const ar = S.LADOS.filter((l) => am(S.arriba(l), 'U')), es = S.HUECOS.filter((h) => am([h.esquina[0], 1, h.esquina[2]], 'U')).length;
    const forma = !ar.length ? 'Punto amarillo' : ar.length === 4 ? 'Cruz amarilla' : C.OPUESTA[ar[0]] === ar[1] ? 'Línea amarilla' : 'L amarilla';
    const f = NOMBRES.filter((_, i) => am(DE_FRENTE[i], 'F'));
    return `${forma} con ${['ninguna esquina', 'una esquina', 'dos esquinas', 'tres esquinas', 'las cuatro esquinas'][es]}. ${f.length === 3 ? 'De frente todo es amarillo' : f.length ? `De frente ves amarillo ${f.join(' y ')}` : 'De frente no ves amarillo'}.`;
  }
  const FILA = { F: [[-1, 1, 1], [0, 1, 1], [1, 1, 1]], R: [[1, 1, 1], [1, 1, 0], [1, 1, -1]], B: [[1, 1, -1], [0, 1, -1], [-1, 1, -1]], L: [[-1, 1, -1], [-1, 1, 0], [-1, 1, 1]] };
  const DONDE = { F: 'delante', R: 'a la derecha', B: 'detrás', L: 'a la izquierda' };
  const enumerar = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]);
  function verPLL(s) {
    const t = { entero: [], faros: [], bloque: [] };
    for (const l of S.LADOS) {
      const [a, b, c] = FILA[l].map((p) => C.colorEn(s, p, l));
      if (a === b && b === c) t.entero.push(DONDE[l]); else if (a === c) t.faros.push(DONDE[l]); else if (a === b || b === c) t.bloque.push(DONDE[l]);
    }
    const p = [];
    if (t.entero.length) p.push(`un lado entero ${enumerar(t.entero)}`);
    if (t.faros.length) p.push(t.faros.length === 4 ? 'faros en los cuatro lados' : `faros ${enumerar(t.faros)}`);
    if (t.bloque.length) p.push(`bloque de dos ${enumerar(t.bloque)}`);
    return p.length ? Fr.cap(p.join('; ')) + '.' : 'Ningún lado tiene faros ni bloques.';
  }

  /* ---------- a dónde va cada pieza en un PLL, para dibujar las flechas ---------- */
  function flechas(c) {
    // Se prueba cada giro de la capa de arriba y se queda el que deja menos piezas por mover.
    return [[], ['U'], ['U2'], ["U'"]].map((u) => {
      const s = C.aplicar(c.inicio, u), vuelta = C.invertir(u), out = [];
      const sinU = (i) => C.FACETAS[vuelta.reduce((x, m) => C.DESTINO[m][x], i)].pos;
      for (const p of C.PIEZAS) {
        if (p.pos[1] !== 1) continue;
        const i = s.indexOf(p.f[0]);
        if (C.FACETAS[i].pos.join() !== p.pos.join()) out.push([sinU(i), sinU(p.f[0])]);
      }
      return out;
    }).sort((x, y) => x.length - y.length)[0];
  }

  const cache = new Map();
  /** Todo lo que se enseña de un caso: { ver, idea, inicio, movs, pasos }. */
  function leccion(c) {
    if (cache.has(c.id)) return cache.get(c.id);
    const ver = c.tipo === 'oll' ? verOLL(c.inicio) : verPLL(c.inicio), movs = C.parsear(c.alg);
    let pasos;
    if (c.base) pasos = c.base.trozos.flatMap((t, grupo) => C.parsear(t.alg).map((mov, i) => ({ mov, frase: t.frases[i], trozo: t.nombre, grupo })));
    else {
      pasos = Fr.ultimaCapa(c.inicio, c.t.split(' | '), c.tipo);
      if (A_MANO[c.letra]) pasos = pasos.map((p, i) => ({ ...p, frase: A_MANO[c.letra][i] }));
    }
    const l = { ver, idea: c.base ? c.base.idea : c.idea, inicio: c.inicio, movs, pasos };
    cache.set(c.id, l);
    return l;
  }
  const COLOCAR = { oll: 'Gira arriba hasta que el dibujo amarillo quede como en el caso.', pll: 'Gira arriba hasta que los lados iguales queden como en el caso.' };

  g.Fridrich = { OLL, PLL, GRUPOS, leccion, flechas, COLOCAR };
})(globalThis);
