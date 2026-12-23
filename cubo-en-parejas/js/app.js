/* Interfaz: une la escena, la guía paso a paso y los cuatro paneles. */
{
  'use strict';
  const C = Cubo, S = Solucion, A = Algoritmos, G = Guia, F = Frases, X = Fridrich, P = Principiante;
  const $ = (id) => document.getElementById(id);
  const html = (el, partes) => { el.innerHTML = partes.join(''); };
  const signo = (m) => m.replace("'", '′');
  const algo = (movs) => movs.map(signo).join(' ');
  const LECTURA = {
    R: 'La derecha sube', "R'": 'La derecha baja', R2: 'La derecha, media vuelta',
    L: 'La izquierda baja', "L'": 'La izquierda sube', L2: 'La izquierda, media vuelta',
    U: 'Arriba, hacia la izquierda', "U'": 'Arriba, hacia la derecha', U2: 'Arriba, media vuelta',
    D: 'La base, hacia la derecha', "D'": 'La base, hacia la izquierda', D2: 'La base, media vuelta',
    F: 'El frente, como el reloj', "F'": 'El frente, contra el reloj', F2: 'El frente, media vuelta',
    B: 'La cara de atrás baja por la derecha y sube por la izquierda', "B'": 'La cara de atrás baja por la izquierda y sube por la derecha', B2: 'La cara de atrás, media vuelta',
    M: 'La columna central baja', "M'": 'La columna central sube', M2: 'La columna central, media vuelta',
    r: 'Las dos columnas de la derecha suben', "r'": 'Las dos columnas de la derecha bajan',
    r2: 'Las dos columnas de la derecha, media vuelta',
    E: 'La capa de en medio, hacia la derecha', "E'": 'La capa de en medio, hacia la izquierda', E2: 'La capa de en medio, media vuelta',
    S: 'La capa entre delante y detrás, como el reloj', "S'": 'La capa entre delante y detrás, contra el reloj', S2: 'La capa entre delante y detrás, media vuelta',
    f: 'Las dos capas de delante, como el reloj', "f'": 'Las dos capas de delante, contra el reloj', f2: 'Las dos capas de delante, media vuelta',
    x: 'Todo el cubo, hacia atrás', "x'": 'Todo el cubo, hacia ti',
    y: 'Todo el cubo, hacia la izquierda', "y'": 'Todo el cubo, hacia la derecha', y2: 'Todo el cubo, media vuelta',
  };

  /* ---------- memoria en este navegador ---------- */
  const CLAVE = 'cubo-en-parejas';
  const memoria = (() => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } })();
  const sabidos = new Set(memoria.sabidos || []), vistas = new Set(memoria.vistas || []);
  let metodo = memoria.metodo === 'principiante' ? 'principiante' : 'fridrich', variante = memoria.variante === 'dos' ? 'dos' : 'completo';
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ sabidos: [...sabidos], vistas: [...vistas], ritmo: $('ritmo').value, metodo, variante })); } catch { /* sin almacenamiento */ } };

  /* ---------- catálogo: los casos de los dos métodos con un mismo formato ---------- */
  const CATALOGO = [];
  const DOS = new Map([['oll2', A.OLL_ESQUINAS], ['pll1', A.PLL_ESQUINAS], ['pll2', A.PLL_ARISTAS]].flatMap(([g, l]) => l.map((a) => [a.id, [g, a.nombre]])));
  for (const c of S.CASOS) {
    const e = F.pareja(c);
    CATALOGO.push({ id: c.id, metodo: 'fridrich', filtro: 'f2l', grupo: c.familia, corto: String(c.num), nombre: `Caso ${c.num} de F2L`, ver: e.ver, idea: e.idea, movs: c.movs, sol: 'completo', fase: { id: 'f2l', titulo: `Caso ${c.num}`, colores: c.colores, inicio: c.inicio, pasos: e.pasos, ver: e.ver, idea: e.idea } });
  }
  for (const c of [...X.OLL, ...X.PLL]) {
    const l = X.leccion(c), dos = DOS.get(c.id) || [];
    CATALOGO.push({ id: c.id, metodo: 'fridrich', filtro: c.tipo, grupo: c.grupo, corto: c.tipo === 'oll' ? String(c.num) : c.letra, dosGrupo: dos[0], dosNombre: dos[1], nombre: c.nombre, ver: l.ver, idea: l.idea, movs: l.movs, sol: 'completo', flechas: c.tipo === 'pll' ? X.flechas(c) : [],
      fase: { id: c.tipo, titulo: c.nombre, inicio: l.inicio, pasos: l.pasos, ver: l.ver, idea: l.idea } });
  }
  for (const a of A.OLL_ARISTAS) {
    const l = G.ultimaCapa(a);
    CATALOGO.push({ id: a.id, metodo: 'fridrich', filtro: 'dos', dosGrupo: 'oll1', dosNombre: a.nombre, corto: a.nombre, nombre: a.nombre, ver: a.ver, idea: a.idea, movs: l.movs, sol: 'dos', fase: { id: 'oll1', titulo: a.nombre, inicio: l.inicio, pasos: l.pasos, ver: a.ver, idea: a.idea } });
  }
  for (const c of P.CASOS) CATALOGO.push({ id: c.id, metodo: 'principiante', filtro: 'b', grupo: c.grupo, corto: c.nombre, nombre: `${P.GRUPOS[c.grupo][0]}: ${c.nombre.toLowerCase()}`, ver: c.ver, idea: c.idea, movs: c.pasos.map((p) => p.mov), sol: 'principiante', fase: c.fase });
  const buscarCaso = (id) => CATALOGO.find((c) => c.id === id);

  const en = (tabla, orden) => orden.map((id) => [id, ...tabla[id]]);
  const FILTROS = {
    f2l: ['F2L', 'Los 41 casos de F2L', en(Familias, Object.keys(Familias))],
    oll: ['OLL', 'Los 57 OLL', en(X.GRUPOS, ['cruces', 'hechas', 'cuadrados', 'tes', 'pes', 'ces', 'rayos', 'peces', 'eles', 'caballos', 'lineas', 'uves', 'raros', 'puntos'])],
    pll: ['PLL', 'Los 21 PLL', en(X.GRUPOS, ['aristas', 'esquinas', 'vecinas', 'diagonales', 'ges'])],
    dos: ['En dos vistazos', 'Última capa con 16 algoritmos', [['oll1', 'OLL: cruz amarilla', 'Primer vistazo: orienta las aristas.'], ['oll2', 'OLL: esquinas', 'Segundo vistazo: todo amarillo arriba.'], ['pll1', 'PLL: esquinas', 'Primer vistazo: cada esquina en su sitio.'], ['pll2', 'PLL: aristas', 'Segundo vistazo: cubo resuelto.']]],
    b: ['', 'Las 13 situaciones del método', en(P.GRUPOS, Object.keys(P.GRUPOS))],
  };
  const delFiltro = (f) => CATALOGO.filter((c) => (f === 'dos' ? c.dosGrupo : c.filtro === f));

  /* ---------- qué pegatinas se apagan en cada fase ---------- */
  const pegatinasDe = (cols) => C.PIEZAS.find((p) => p.f.length === cols.length && cols.every((c) => p.f.some((i) => C.color(i) === c))).f;
  const CENTROS = C.FACETAS.filter((f) => f.pos.filter(Boolean).length === 1).map((f) => f.i);
  const TODAS = C.FACETAS.map((f) => f.i);
  const encaja = (s, pos, caras) => caras.every((c) => C.colorEn(s, pos, c) === C.centro(s, c));
  const esquinasPuestas = (s) => S.HUECOS.map((h) => encaja(s, h.esquina, ['D', ...h.caras]));
  const aristasPuestas = (s) => S.HUECOS.map((h) => encaja(s, h.arista, h.caras));
  function apagadas(fase) {
    const s = fase.inicio, base = C.centro(s, 'D'), techo = C.centro(s, 'U'), lados = S.LADOS.map((l) => C.centro(s, l));
    const cruz = lados.flatMap((l) => pegatinasDe([base, l])), pares = S.HUECOS.map((h) => h.caras.map((c) => C.centro(s, c)));
    const esq = (l) => l.flatMap((p) => pegatinasDe([base, ...p])), ari = (l) => l.flatMap((p) => pegatinasDe(p));
    const hechos = (l) => pares.filter((_, k) => l[k]);
    const amarillas = TODAS.filter((i) => C.color(i) === techo);
    let ven = TODAS;
    if (['cruz', 'margarita', 'bajar'].includes(fase.id)) ven = [...CENTROS, ...cruz];
    else if (fase.id === 'f2l') { const h = [...hechos(S.parejasHechas(s)), fase.colores]; ven = [...CENTROS, ...cruz, ...esq(h), ...ari(h)]; }
    else if (fase.id === 'esquina') ven = [...CENTROS, ...cruz, ...esq([...hechos(esquinasPuestas(s)), fase.colores])];
    else if (fase.id === 'media') ven = [...CENTROS, ...cruz, ...esq(pares), ...ari([...hechos(aristasPuestas(s)), fase.colores])];
    else if (fase.id.startsWith('oll') || fase.id === 'amarilla') ven = [...CENTROS, ...cruz, ...esq(pares), ...ari(pares), ...amarillas];
    else if (fase.id === 'casar') ven = [...CENTROS, ...cruz, ...esq(pares), ...ari(pares), ...amarillas, ...lados.flatMap((l) => pegatinasDe([techo, l]))];
    const v = new Set(ven);
    return new Set(TODAS.filter((i) => !v.has(i)));
  }
  const colorear = (estado, fuera) => Array.from(estado, (i) => (fuera.has(i) ? 'X' : C.color(i)));
  const MARCO = { f2l: 'pareja', esquina: 'esquina', media: 'arista' };
  const huecoDe = (fase) => (MARCO[fase.id] ? S.HUECOS.findIndex((h) => h.caras.every((c) => fase.colores.includes(C.centro(fase.inicio, c)))) : null);

  /* ---------- escena (con reserva en 2D si no hay WebGL) ---------- */
  let escena;
  try { escena = Escena.crear($('cubo'), { hilos: $('hilos'), etiquetas: $('etiquetas'), region: $('region'), evitar: [document.querySelector('.ajustes'), document.querySelector('.plano')] }); } catch (e) {
    $('cubo').hidden = true;  $('plan2d').hidden = false; $('vista').hidden = true; $('espejo').parentElement.hidden = true; 
    escena = { animar: (m, fin) => fin(), acabar() {}, pintar: (c) => html($('plan2d'), [Dibujo.esquina(c)]), ponerMarco() {}, espejo() {}, vista() {}, etiquetar() {}, alTocar() {}, celebrar() {} };
  }
  /* ---------- plano de la base: qué está en su sitio ahora mismo ---------- */
  function plano(estado) {
    const T = Dibujo.TINTA, col = (c) => T[C.centro(estado, c)], par = S.parejasHechas(estado);
    const cruz = S.LADOS.map((l) => C.colorEn(estado, S.abajo(l), 'D') === C.centro(estado, 'D') && C.colorEn(estado, S.abajo(l), l) === C.centro(estado, l));
    const xy = { F: [1, 2], R: [2, 1], B: [1, 0], L: [0, 1] }, q = (x, y) => [x * 32 + 3, y * 32 + 3];
    const t = [`<rect x="0" y="0" width="100" height="100" rx="12" fill="#1d1a1f"/><rect x="35" y="35" width="30" height="30" rx="6" fill="${col('D')}"/>`];
    S.LADOS.forEach((l, i) => { const [x, y] = q(...xy[l]); t.push(cruz[i] ? `<rect x="${x}" y="${y}" width="30" height="30" rx="6" fill="${col('D')}"/><circle cx="${x + 15}" cy="${y + 15}" r="8" fill="${col(l)}"/>` : `<rect x="${x + 2}" y="${y + 2}" width="26" height="26" rx="5" fill="none" stroke="${T.X}" stroke-width="3" stroke-dasharray="5 4"/>`); });
    const esq = esquinasPuestas(estado), sueltas = metodo === 'principiante';
    S.HUECOS.forEach(({ caras: [a, b] }, i) => {
      const cx = [a, b].includes('R') ? 2 : 0, cy = [a, b].includes('F') ? 2 : 0, [x, y] = q(cx, cy), fr = [a, b].includes('F') ? 'F' : 'B', la = [a, b].includes('R') ? 'R' : 'L';
      if (!par[i] && sueltas && esq[i]) { t.push(`<rect x="${x}" y="${y}" width="30" height="30" rx="6" fill="${col('D')}"/>`); return; }
      if (!par[i]) { t.push(`<rect x="${x + 2}" y="${y + 2}" width="26" height="26" rx="5" fill="none" stroke="${T.X}" stroke-width="3" stroke-dasharray="5 4"/>`); return; }
      t.push(`<rect x="${x}" y="${y}" width="30" height="30" rx="6" fill="${col(la)}"/><rect x="${x}" y="${cy ? y + 15 : y}" width="30" height="15" rx="5" fill="${col(fr)}"/>`);
    });
    html($('plano'), [`<svg viewBox="0 0 100 100">${t.join('')}</svg>`]);
    const cu = (l, uno, varios) => { const n = l.filter(Boolean).length; return `${n} ${n === 1 ? uno : varios}`; };
    $('planoTexto').textContent = `${cruz.every(Boolean) ? 'Cruz entera' : `Cruz: ${cruz.filter(Boolean).length} de 4`}\n${sueltas ? `${cu(esq, 'esquina', 'esquinas')}, ${cu(aristasPuestas(estado), 'arista', 'aristas')}` : cu(par, 'pareja', 'parejas')}`;
  }

  /* ---------- reproductor ---------- */
  const guia = { fases: [], items: [], pos: 0, sonando: 0 };
  let red = false; // el cubo muestra lo que se está pintando, no una guía
  const enRed = (si) => { red = si; $('plano').parentElement.hidden = si; document.querySelector('.app').classList.toggle('pintando', si); };
  const fuera = (fase) => ($('todos').checked ? new Set() : fase.fuera);
  const actual = () => guia.items[guia.pos];

  function cargar(fases, pos = 0) {
    parar(); escena.acabar(); enRed(false);
    guia.fases = fases.map((f) => ({ ...f, fuera: apagadas(f), para: Foco.paraQue(f) }));
    guia.items = guia.fases.flatMap((f, nf) => {
      let s = f.inicio;
      const fase = guia.fases[nf]; fase.estados = [s];
      return [{ tipo: 'intro', nf, k: 0, estado: s }, ...f.pasos.map((p, i) => { s = C.mover(s, p.mov); fase.estados.push(s); return { ...p, tipo: 'giro', nf, k: i + 1, estado: s }; })];
    });
    guia.pos = Math.min(pos, guia.items.length - 1);
    encuadrar(); mostrar(); pintar();
  }
  const vistaDe = (id) => (MARCO[id] ? 'frente' : id === 'cruz' || id === 'bajar' ? 'cruz' : 'techo');
  function encuadrar() {
    const f = guia.fases[actual().nf];
    escena.vista(vistaDe(f.id)); girado = 0; $('vista').lastElementChild.textContent = VISTA[0][1];
    verEspejo(f.id === 'cruz' || f.id === 'bajar' || f.id === 'margarita');
  }
  // Las aristas blancas pueden estar en cualquier cara: ahí las ocultas se enseñan siempre.
  function verEspejo(siempre) {
    $('espejo').disabled = $('espejo').indeterminate = siempre;
    escena.espejo(siempre || $('espejo').checked);
  }
  /** Etiquetas del paso k colocadas sobre el cubo tal como está tras j giros (al animar aún no se ha hecho el giro k). */
  function etiquetar(f, k, j = k) {
    escena.etiquetar(Foco.de(f, k, f.estados).map((x) => ({ texto: x.texto, pos: C.FACETAS[f.estados[j].indexOf(x.id)].pos })));
  }
  function pintar(it = actual()) {
    const f = guia.fases[it.nf];
    etiquetar(f, it.k);
    escena.pintar(colorear(it.estado, fuera(f)));
    escena.ponerMarco(huecoDe(f), f.pasos.slice(0, it.k).map((p) => p.mov), MARCO[f.id]);
    plano(it.estado);
  }
  function mostrar() {
    const it = actual(), f = guia.fases[it.nf], intro = it.tipo === 'intro';
    document.querySelector('.voz').classList.toggle('intro', intro);
    html($('titulo'), [`<span>${intro ? f.titulo : `${f.titulo}: ${it.trozo.toLowerCase()}`}</span>`, intro ? '' : `<small>giro ${it.k} de ${f.pasos.length}</small>`]);
    vivo('frase', intro ? f.idea : it.frase);
    const acabado = guia.fases.length > 1 && guia.pos === guia.items.length - 1 && C.estaResuelto(it.estado);
    vivo('lectura', intro ? f.ver : acabado ? 'Cubo resuelto. Mézclalo otra vez y repite.' : LECTURA[it.mov]);
    vivo('para', intro ? '' : f.para[it.k - 1]);
    if (acabado) escena.celebrar();
    $('ficha').textContent = intro ? '' : signo(it.mov);
    // cinta de la fase actual, agrupada por trozos
    const base = guia.items.findIndex((x) => x.nf === it.nf), grupos = [];
    f.pasos.forEach((p, i) => { const u = grupos[grupos.length - 1]; if (u && u.g === p.grupo) u.m.push([p.mov, i + 1]); else grupos.push({ t: p.trozo, g: p.grupo, m: [[p.mov, i + 1]] }); });
    html($('cinta'), grupos.map((x) => `<div class="trozo${x.m.some(([, k]) => k === it.k) ? ' activo' : ''}"><span>${x.t}</span><div>${x.m.map(([m, k]) => `<button type="button" data-p="${base + k}" class="${k < it.k ? 'hecho' : ''}"${k === it.k ? ' aria-current="step"' : ''}>${signo(m)}</button>`).join('')}</div></div>`));
    const cur = $('cinta').querySelector('[aria-current]');
    $('cinta').scrollLeft = cur ? cur.offsetLeft - $('cinta').offsetLeft - $('cinta').clientWidth / 2 : 0;
    const fin = guia.pos === guia.items.length - 1;
    $('adelante').disabled = fin; $('atras').disabled = $('inicio').disabled = guia.pos === 0;
    for (const b of document.querySelectorAll('#fases [data-fase]')) b.toggleAttribute('aria-current', Number(b.dataset.fase) === it.nf);
  }
  // Cada color nombrado lleva al lado una muestra de su tono en el cubo.
  const TONO = Object.fromEntries([...Object.entries(C.NOMBRE), ...Object.entries({ U: 'amarilla', D: 'blanca', L: 'roja' })].flatMap(([c, n]) => [[n, c], [n + 's', c]]));
  function vivo(id, texto) { html($(id), [texto.replace(/\p{L}+/gu, (p) => { const c = TONO[p.toLowerCase()]; return c ? `<span class="tono" style="--t:${Colores.TINTA[c]}">${p}</span>` : p; })]); }
  const VEL = { lento: [66, 820], normal: [42, 560], rapido: [6, 280] };
  function ir(p) {
    if (p < 0 || p >= guia.items.length || p === guia.pos) return;
    const antes = actual(), previo = guia.pos; guia.pos = p;
    const it = actual(), ms = VEL[$('ritmo').value][1], seguido = Math.abs(p - previo) === 1 && it.nf === antes.nf;
    if (!seguido) escena.acabar();
    if (it.nf !== antes.nf) encuadrar();
    mostrar();
    const f = guia.fases[it.nf];
    if (seguido && p > previo) { etiquetar(f, it.k, it.k - 1); escena.animar(it.mov, () => pintar(it), { ms, espera: ms * 0.5 }); } else if (seguido) escena.animar(C.invertir([antes.mov])[0], () => pintar(it), { ms: ms * 0.75 });
    else pintar();
  }
  function parar() { clearTimeout(guia.sonando); guia.sonando = 0; $('tocar').setAttribute('aria-label', 'Reproducir'); $('tocarIcono').setAttribute('d', 'M7 4v16l13-8z'); }
  function tocar() {
    if (guia.sonando) { parar(); return; }
    if (guia.pos === guia.items.length - 1) ir(0);
    $('tocar').setAttribute('aria-label', 'Pausa'); $('tocarIcono').setAttribute('d', 'M8 5v14M16 5v14');
    const seguir = () => {
      if (guia.pos === guia.items.length - 1) { parar(); return; }
      ir(guia.pos + 1);
      const [porLetra, ms] = VEL[$('ritmo').value], it = actual();
      const leer = (it.tipo === 'intro' ? $('frase').textContent + $('lectura').textContent : it.frase + $('para').textContent.slice(0, 40)).length * porLetra;
      guia.sonando = setTimeout(seguir, Math.max(leer, ms * 1.9) + 150);
    };
    guia.sonando = setTimeout(seguir, 350);
  }
  $('tocar').onclick = tocar;
  $('adelante').onclick = () => { parar(); ir(guia.pos + 1); };
  $('atras').onclick = () => { parar(); ir(guia.pos - 1); };
  $('inicio').onclick = () => { parar(); ir(0); };
  $('cinta').onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) { parar(); ir(Number(b.dataset.p)); $('cinta').querySelector('[aria-current]')?.focus(); } };
  $('ritmo').value = VEL[memoria.ritmo] ? memoria.ritmo : 'normal';
  $('ritmo').onchange = guardar;
  const VISTA = [['frente', 'Ver por detrás'], ['detras', 'Ver por debajo'], ['abajo', 'Ver de frente']];
  let girado = 0;
  $('vista').onclick = () => { girado = (girado + 1) % 3; escena.vista(VISTA[girado][0]); $('vista').lastElementChild.textContent = VISTA[girado][1]; };
  const ajustes = document.querySelector('.ajustes details');
  addEventListener('pointerdown', (e) => { if (ajustes.open && !ajustes.contains(e.target)) ajustes.open = false; });
  ajustes.onkeydown = (e) => { if (e.key === 'Escape') { ajustes.open = false; ajustes.firstElementChild.focus(); } };
  $('todos').onchange = () => { escena.acabar(); if (tab === 'practica') pintarReto(); else if (!red) pintar(); };
  $('espejo').onchange = () => escena.espejo($('espejo').checked);
  const estrecho = () => matchMedia('(max-width: 880px), (max-height: 540px)').matches;
  // En móvil, la pestaña lleva a su contenido; en Practica el cubo y las teclas ya se ven juntos.
  const alPanel = () => { if (estrecho()) (tab === 'practica' ? document.querySelector('.campo') : document.querySelector('.panel')).scrollIntoView({ behavior: 'smooth' }); };
  const alCubo = () => { if (estrecho()) document.querySelector('.campo').scrollIntoView({ behavior: 'smooth' }); };

  /* ---------- controles de vidrio ---------- */
  const gota = (el, i) => el.style.setProperty('--i', i);
  Vidrio.lente(document.querySelector('.muelle')); Vidrio.lente(document.querySelector('nav'), { canto: 16, fuerza: 26, blur: 4 });

  /* ---------- Aprende ---------- */
  const leccion = { principiante: 0, fridrich: 0 };
  function fasesDemo(d) {
    if (d.mezcla) return G.completa(C.aplicar(C.resuelto(), d.mezcla), metodo === 'principiante' ? 'principiante' : 'dos').fases.filter((f) => f.id === d.solo);
    return [buscarCaso(d.caso).fase];
  }
  function verLecciones() {
    const lista = Lecciones[metodo], n = leccion[metodo];
    html($('lecciones'), lista.map((l, i) => `<li class="${i === n ? 'abierta' : ''} ${vistas.has(l.id) ? 'vista' : ''}">
      <button type="button" data-l="${i}" aria-expanded="${i === n}">${l.titulo}</button>
      ${i === n ? `<div class="cuerpo">${l.texto.map((t) => `<p>${t}</p>`).join('')}
        ${l.barras ? `<div class="barras">${l.barras.map(([q, v, t]) => `<div>${q}, ${t}<div>${'<i></i>'.repeat(v)}</div></div>`).join('')}</div>` : ''}
        <div class="fila">${l.demos.map((d, k) => `<button type="button" data-demo="${k}">${d.t}</button>`).join('')}</div>
        <div class="fila">${l.practica ? `<button type="button" data-practica="${l.practica}">Practicar esto</button>` : ''}<button type="button" class="fuerte" data-l="${i + 1 < lista.length ? i + 1 : 'fin'}">${i + 1 < lista.length ? 'Siguiente lección' : 'Resolver un cubo entero'}</button></div></div>` : ''}</li>`));
  }
  function abrirLeccion(i) {
    const l = Lecciones[metodo][i];
    leccion[metodo] = i; vistas.add(l.id); guardar(); verLecciones(); cargar(fasesDemo(l.demos[0]));
  }
  $('lecciones').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.demo) { cargar(fasesDemo(Lecciones[metodo][leccion[metodo]].demos[b.dataset.demo])); alCubo(); tocar(); } else if (b.dataset.practica) { $('familia').value = b.dataset.practica; elegirReto(); cambiar('practica'); } else if (b.dataset.l === 'fin') cambiar('resuelve');
    else { abrirLeccion(Number(b.dataset.l)); $('lecciones').querySelector(`[data-l="${leccion[metodo]}"]`).focus(); }
  };

  /* ---------- Casos ---------- */
  const elegido = { b: 'b-esq1', f2l: 'f10', oll: 'o33', pll: 'pJb', dos: 'linea' };
  let filtroFridrich = 'f2l', pintadoFiltro = null;
  const filtro = () => (metodo === 'principiante' ? 'b' : filtroFridrich);
  const usaTecho = (c) => !MARCO[c.fase.id];
  function verListaCasos() {
    const f = filtro();
    html($('filtros'), metodo === 'principiante' ? [] : ['f2l', 'oll', 'pll', 'dos'].map((k) => `<button type="button" data-f="${k}" aria-pressed="${k === f}">${FILTROS[k][0]}</button>`));
    $('tituloCasos').textContent = FILTROS[f][1];
    if (pintadoFiltro === f) return;
    pintadoFiltro = f;
    const lista = delFiltro(f);
    html($('listaCasos'), FILTROS[f][2].map(([id, t, d]) => `<section class="familia"><h3>${t}</h3><p>${d}</p><div class="casos">${lista.filter((c) => (f === 'dos' ? c.dosGrupo : c.grupo) === id).map((c) => {
      const cols = colorear(c.fase.inicio, apagadas(c.fase));
      return `<button type="button" data-caso="${c.id}">${usaTecho(c) ? Dibujo.techo(cols, c.flechas) : Dibujo.esquina(cols)}<b>${f === 'dos' ? c.dosNombre : c.corto}</b><span>${c.movs.length > 16 ? `${c.movs.length} giros` : algo(c.movs)}</span></button>`;
    }).join('')}</div></section>`));
  }
  function verCaso() {
    verListaCasos();
    const f = filtro(), c = buscarCaso(elegido[f]), si = sabidos.has(c.id), lista = delFiltro(f), n = lista.filter((x) => sabidos.has(x.id)).length;
    html($('detalle'), [`<h3>${c.nombre}</h3><p>${c.ver}</p><p>${c.idea}</p><p><strong>${algo(c.movs)}</strong></p><div class="fila"><button type="button" class="fuerte" data-a="practicar">Practicar este caso</button><button type="button" data-a="sabido" aria-pressed="${si}">${si ? 'Ya lo domino ✓' : 'Marcar como dominado'}</button></div>`]);
    for (const b of $('listaCasos').querySelectorAll('[data-caso]')) { b.toggleAttribute('aria-current', b.dataset.caso === c.id); b.classList.toggle('sabido', sabidos.has(b.dataset.caso)); }
    $('progreso').textContent = n ? `Dominas ${n} de ${lista.length}.` : 'Marca los que ya te salgan sin mirar.';
    $('progresoBarra').style.width = `${n / lista.length * 100}%`;
  }
  $('filtros').onclick = (e) => { const k = e.target.dataset.f; if (!k) return; filtroFridrich = k; verCaso(); cargar([buscarCaso(elegido[k]).fase]); $('filtros').querySelector(`[data-f=${k}]`).focus(); };
  $('listaCasos').onclick = (e) => { const b = e.target.closest('[data-caso]'); if (!b) return; elegido[filtro()] = b.dataset.caso; verCaso(); cargar([buscarCaso(b.dataset.caso).fase]); alCubo(); };
  $('detalle').onclick = (e) => {
    const a = e.target.closest('button')?.dataset.a, id = elegido[filtro()];
    if (a === 'sabido') { if (!sabidos.delete(id)) sabidos.add(id); guardar(); verCaso(); $('detalle').querySelector('[data-a=sabido]').focus(); }
    if (a === 'practicar') { elegirReto(id); cambiar('practica'); }
  };

  /* ---------- Resuelve ---------- */
  let resolucion = null, soluciones = null, pintando = false, pintado = C.colores(C.resuelto()), pincel = 'D';
  const PASO = { oll1: 'OLL, aristas: ', oll2: 'OLL, esquinas: ', pll1: 'PLL, esquinas: ', pll2: 'PLL, aristas: ' };
  const NOMBRE_METODO = { principiante: 'Principiante', dos: 'Fridrich en dos vistazos', completo: 'Fridrich completo' };
  const elMetodo = () => (metodo === 'principiante' ? 'principiante' : variante);
  const cuantos = (n) => `${n} ${n === 1 ? 'giro' : 'giros'}`;
  function resolver(estado) {
    if (C.estaResuelto(estado)) return false;
    soluciones = Object.fromEntries(Object.keys(NOMBRE_METODO).map((m) => [m, G.completa(estado, m).fases]));
    verSolucion();
    return true;
  }
  function verSolucion() {
    const m = elMetodo(), max = Math.max(...Object.values(soluciones).map(G.giros));
    resolucion = soluciones[m];
    html($('comparar'), Object.entries(NOMBRE_METODO).map(([k, t]) => { const n = G.giros(soluciones[k]); return `<button type="button" data-v="${k}" aria-pressed="${k === m}"><b>${t}</b><span>${cuantos(n)}</span><i style="width:${n / max * 100}%"></i></button>`; }));
    html($('fases'), [`<ol class="fases">${resolucion.map((f, i) => `<li><button type="button" data-fase="${i}"><b>${PASO[f.id] && f.caso ? PASO[f.id] : ''}${f.titulo}</b><span>${cuantos(G.giros([f]))}</span><small>${algo(f.pasos.map((p) => p.mov))}</small></button></li>`).join('')}</ol>`]);
    cargar(resolucion);
  }
  $('comparar').onclick = (e) => {
    const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return;
    metodo = v === 'principiante' ? v : 'fridrich'; if (v !== 'principiante') variante = v;
    guardar(); verMetodo(); verSolucion(); $('comparar').querySelector(`[data-v=${v}]`).focus();
  };
  $('fases').onclick = (e) => { const b = e.target.closest('[data-fase]'); if (!b) return; parar(); if (guia.fases.length !== resolucion.length) cargar(resolucion); ir(guia.items.findIndex((x) => x.nf === Number(b.dataset.fase))); alCubo(); };
  function resolverMezcla() {
    $('errorMezcla').textContent = '';
    try {
      const movs = C.parsear($('mezcla').value);
      if (!movs.length) throw new Error('Escribe una mezcla o pide otra.');
      if (!resolver(C.aplicar(C.resuelto(), movs))) throw new Error('Esa mezcla deja el cubo resuelto. Añade algún giro.');
      return true;
    } catch (e) { $('errorMezcla').textContent = e.message; return false; }
  }
  $('formMezcla').onsubmit = (e) => { e.preventDefault(); if (resolverMezcla()) alCubo(); };
  $('otraMezcla').onclick = () => { $('mezcla').value = C.mezcla(20).join(' '); resolverMezcla(); };
  function modoPintar(si) {
    pintando = si; $('formPintar').hidden = !si; $('formMezcla').hidden = si;
    $('modoPintar').setAttribute('aria-pressed', si); $('modoMezcla').setAttribute('aria-pressed', !si); gota($('modo'), si ? 1 : 0);
    if (si) verRed(); else resolverMezcla();
  }
  $('modoMezcla').onclick = () => modoPintar(false);
  $('modoPintar').onclick = () => modoPintar(true);
  const LUGAR = { U: [4, 1], L: [1, 4], F: [4, 4], R: [7, 4], B: [10, 4], D: [4, 7] };
  html($('paleta'), ['D', 'U', 'F', 'B', 'R', 'L'].map((c) => `<button type="button" data-c="${c}" aria-label="${C.NOMBRE[c]}" style="--c:${Dibujo.TINTA[c]}"></button>`));
  html($('red'), C.FACETAS.map((f) => {
    const k = f.i % 9, [x, y] = LUGAR[f.cara], centro = k === 4;
    return `<button type="button" data-i="${f.i}" style="grid-column:${x + k % 3};grid-row:${y + Math.floor(k / 3)}"${centro ? ' disabled' : ''}></button>`;
  }).concat([['Arriba', 7, 1], ['Izquierda', 1, 3], ['Derecha', 7, 3], ['Atrás', 10, 3], ['Abajo', 7, 9]].map(([t, x, y]) => `<span aria-hidden="true" style="grid-area:${y}/${x}/auto/span 3">${t}</span>`)));
  function verRed() {
    for (const b of $('red').querySelectorAll('button')) { const c = pintado[b.dataset.i]; if (c) b.style.setProperty('--c', Dibujo.TINTA[c]); else b.style.removeProperty('--c'); b.setAttribute('aria-label', `${{ U: 'Arriba', D: 'Abajo', F: 'Frente', B: 'Atrás', R: 'Derecha', L: 'Izquierda' }[C.FACETAS[b.dataset.i].cara]} ${b.dataset.i % 9 + 1}: ${c ? C.NOMBRE[c] : 'sin pintar'}`); }
    for (const b of $('paleta').children) b.setAttribute('aria-pressed', b.dataset.c === pincel);
    parar(); escena.acabar(); enRed(true); resolucion = null; html($('fases'), []); html($('comparar'), []); escena.ponerMarco(null); escena.etiquetar([]); verEspejo(false); escena.pintar(pintado.map((c) => c || 'X'));
    voz('Pintando tu cubo', 'Copia los colores cara a cara.', 'Este cubo se pinta a la vez, para que lo compares con el tuyo.');
  }
  $('paleta').onclick = (e) => { const c = e.target.dataset.c; if (c) { pincel = c; verRed(); } };
  $('red').onclick = (e) => { const i = e.target.dataset.i; if (i !== undefined) { pintado[i] = pintado[i] === pincel ? null : pincel; $('errorPintar').textContent = ''; verRed(); } };
  $('vaciar').onclick = () => { pintado = C.FACETAS.map((f) => (f.i % 9 === 4 ? f.cara : null)); $('errorPintar').textContent = ''; verRed(); };
  $('resolverPintado').onclick = () => {
    const r = C.desdeColores(pintado);
    $('errorPintar').textContent = r.error || (resolver(r.estado) ? '' : 'Ese cubo ya está resuelto.');
    if (!$('errorPintar').textContent) alCubo();
  };
  function voz(t, f, l) { document.querySelector('.voz').classList.add('intro'); $('titulo').textContent = t; vivo('frase', f); vivo('lectura', l); $('para').textContent = ''; }

  /* ---------- Practica ---------- */
  const reto = { caso: null, inicio: null, movs: [], base: 0, pistas: 0, hecho: false };
  let racha = 0;
  const FAMILIAS = {
    principiante: [['primera', 'Esquinas blancas'], ['margarita', 'La margarita'], ['segunda', 'Aristas de en medio'], ['cruz', 'Cruz amarilla'], ['lados', 'Lados de la cruz'], ['esquinas', 'Esquinas amarillas']],
    fridrich: [['todo', 'Todo el F2L'], ['cruzf', 'La cruz blanca'], ...Object.entries(Familias).slice(0, 3).map(([id, [t]]) => [id, t]), ['dentro', 'Piezas atascadas'], ['dos', 'Última capa en dos vistazos'], ['oll', 'Los 57 OLL'], ['pll', 'Los 21 PLL']],
  };
  const DENTRO = ['esquinaDentro', 'aristaDentro', 'ambasDentro'];
  const vale = (c, f) => c.metodo === metodo && (f === 'todo' ? c.filtro === 'f2l' : f === 'dentro' ? DENTRO.includes(c.grupo) : f === 'dos' ? c.dosGrupo : f === 'oll' || f === 'pll' ? c.filtro === f : c.grupo === f);
  const azar = (l) => l[Math.floor(Math.random() * l.length)];
  const primeraFase = (s) => G.completa(s, reto.caso.sol).fases[0];
  function verFamilias() { html($('familia'), FAMILIAS[metodo].map(([v, t]) => `<option value="${v}">${t}</option>`)); }
  function elegirReto(id) {
    const f = $('familia').value;
    Object.assign(reto, { movs: [], base: 0, pistas: 0, hecho: false, mezcla: null, plan: null });
    if (!id && (f === 'cruzf' || f === 'margarita')) {
      reto.caso = { id: null, sol: metodo === 'principiante' ? 'principiante' : 'completo', nombre: 'una mezcla al azar' };
      do { reto.mezcla = C.mezcla(15); reto.inicio = C.aplicar(C.resuelto(), reto.mezcla); reto.fase = primeraFase(reto.inicio); } while (!['cruz', 'margarita'].includes(reto.fase.id));
    } else {
      const c = id ? buscarCaso(id) : azar(CATALOGO.filter((x) => vale(x, f) && (x !== reto.caso || f === 'lados')));
      const s0 = C.aplicar(C.resuelto(), azar([[], ['y'], ['y2'], ["y'"]])); // cambia los colores que tocan
      const quieto = c.fase.id === 'colocar' || c.fase.id === 'girar'; // aquí la capa de arriba ya va alineada
      const deshacer = C.invertir(c.fase.pasos.map((p) => p.mov));
      reto.caso = c; reto.inicio = C.aplicar(C.aplicar(s0, deshacer), quieto ? [] : azar([[], ['U'], ['U2'], ["U'"]]));
      reto.fase = { ...c.fase, inicio: reto.inicio, colores: c.fase.colores?.map((x) => C.centro(s0, x)) };
    }
    reto.fase = { ...reto.fase, fuera: apagadas(reto.fase) };
    reto.minimo = G.giros([primeraFase(reto.inicio)]);
    if (tab === 'practica') empezarReto();
  }
  const META = {
    cruz: 'Haz la cruz blanca en la base.', margarita: 'Rodea el centro amarillo con cuatro pétalos blancos.', f2l: 'Mete la pareja en su hueco.', esquina: 'Mete la esquina en su hueco.', media: 'Mete la arista en su hueco.',
    amarilla: 'Consigue la cruz amarilla.', casar: 'Haz que los cuatro lados de la cruz casen.', colocar: 'Lleva cada esquina a su sitio.', girar: 'Gira las esquinas y termina el cubo.',
    oll: 'Deja toda la cara de arriba amarilla.', pll: 'Termina el cubo.', oll1: 'Consigue la cruz amarilla.',
  };
  const CONSEJO = { f2l: 'Mira hacia dónde apunta el blanco y dónde está la arista.', esquina: 'Mira hacia dónde apunta el blanco.', media: 'Casa primero el color lateral con su centro.', cruz: 'Arrastra el fondo para girar el cubo y buscar las aristas blancas.', margarita: 'Arrastra el fondo para girar el cubo y buscar las aristas blancas.', pll: 'Busca faros y bloques en los lados.', girar: 'Trabaja solo con la esquina de delante a la derecha.' };
  const LOGRO = { ...P.LOGRO, cruz: S.cruzHecha, f2l: S.f2lHecho, oll1: P.LOGRO.amarilla, oll: (s) => S.f2lHecho(s) && S.caraArriba(s), pll: C.estaResuelto };
  const ABIERTO = { f2l: 'Hueco abierto: la base está rota un momento.', esquina: 'Hueco abierto: la base está rota un momento.', media: 'Hueco abierto: la base está rota un momento.', girar: 'El cubo parece deshecho. Es normal: sigue.' };
  const tres = (l) => l.filter(Boolean).length >= 3;
  // Un estado es estable cuando lo ya construido está entero: desde ahí se puede volver a pensar.
  const estable = (s) => {
    const id = reto.fase.id;
    if (id === 'cruz' || id === 'margarita') return true;
    if (id === 'f2l') return S.cruzHecha(s) && tres(S.parejasHechas(s));
    if (id === 'esquina') return S.cruzHecha(s) && tres(esquinasPuestas(s));
    if (id === 'media') return P.LOGRO.esquina(s) && tres(aristasPuestas(s));
    return S.f2lHecho(s);
  };
  // El plan se calcula una vez y se mantiene mientras se siga: así una pista nunca contradice a la anterior.
  function sigueElPlan() {
    reto.plan = reto.plan || primeraFase(C.aplicar(reto.inicio, reto.movs.slice(0, reto.base))).pasos;
    return reto.movs.slice(reto.base).every((m, i) => reto.plan[i]?.mov === m);
  }
  function empezarReto() {
    escena.vista(reto.fase.id === 'cruz' ? 'cruz' : vistaDe(reto.fase.id)); verEspejo(!reto.caso.id);
    pintarReto();
    voz('Tu turno', META[reto.fase.id], CONSEJO[reto.fase.id] || 'Busca primero qué dibujo forma el amarillo.');
    verReto();
  }
  const estadoReto = () => C.aplicar(reto.inicio, reto.movs);
  function etiquetarReto(s) {
    escena.etiquetar(MARCO[reto.fase.id] ? Foco.de({ ...reto.fase, pasos: [] }, 0, [s]).map((x) => ({ texto: x.texto, pos: C.FACETAS[s.indexOf(x.id)].pos })) : []);
  }
  function pintarReto(s = estadoReto(), movs = reto.movs) {
    escena.pintar(colorear(s, fuera(reto.fase)));
    escena.ponerMarco(huecoDe(reto.fase), movs, MARCO[reto.fase.id]); plano(s); etiquetarReto(s);
  }
  function verReto() {
    const n = reto.movs.filter((m) => !/^[xyz]/.test(m)).length;
    $('hechos').textContent = algo(reto.movs);
    $('deshacer').disabled = $('repetir').disabled = !reto.movs.length; $('pista').disabled = reto.hecho;
    $('marcador').textContent = reto.hecho ? `Hecho en ${cuantos(n)}. La guía lo hace en ${reto.minimo}.${racha > 1 ? ` Llevas ${racha} seguidos sin pistas.` : ''}` : cuantos(n);
  }
  function girar(mov) {
    if (reto.hecho) return;
    reto.movs.push(mov);
    const s = estadoReto(), movs = [...reto.movs];
    if (!sigueElPlan() && estable(s)) { reto.base = reto.movs.length; reto.plan = null; }
    if (LOGRO[reto.fase.id](s)) {
      reto.hecho = true; racha = reto.pistas ? 0 : racha + 1;
      voz('Conseguido', 'Paso superado.', reto.pistas ? 'Repítelo ahora sin pistas para fijarlo.' : reto.caso.id ? `Era ${reto.caso.nombre}. Si te sale solo, márcalo como dominado en Casos.` : 'Pide otro caso para seguir con otra mezcla.');
    } else voz('Tu turno', estable(s) ? META[reto.fase.id] : ABIERTO[reto.fase.id] || 'Dos primeras capas abiertas: sigue hasta cerrarlas.', LECTURA[mov] || '');
    verReto(); escena.animar(mov, () => pintarReto(s, movs), { ms: 300 });
  }
  function quitar() {
    if (!reto.movs.length) return;
    const m = reto.movs.pop(); reto.hecho = false;
    if (reto.movs.length < reto.base) {
      reto.base = 0; reto.plan = null;
      if (!sigueElPlan()) {
        let s = reto.inicio;
        reto.movs.forEach((x, i) => { s = C.mover(s, x); if (estable(s)) reto.base = i + 1; });
        reto.plan = null;
      }
    }
    voz('Tu turno', META[reto.fase.id], ''); verReto(); const s2 = estadoReto(), movs = [...reto.movs]; escena.animar(C.invertir([m])[0], () => pintarReto(s2, movs), { ms: 240 });
  }
  function pista() {
    if (reto.hecho) return;
    reto.pistas++;
    const desde = reto.movs.slice(reto.base);
    if (sigueElPlan() && reto.plan[desde.length]) {
      const p = reto.plan[desde.length]; voz(`Pista: haz ${signo(p.mov)}`, p.frase, LECTURA[p.mov]);
    } else voz(`Pista: deshaz ${signo(desde[desde.length - 1])}`, 'Cierra lo que has abierto y busca otro camino.', 'Con la base entera otra vez, la pista te dirá por dónde seguir.');
  }
  html($('teclas'), ["U'", 'U', 'U2', "R'", 'R', 'R2', "F'", 'F', 'F2', "L'", 'L', 'L2', "D'", 'D', 'D2', "B'", 'B', 'B2', "M'", 'M', 'M2', "r'", 'r', 'r2', "f'", 'f', "y'", 'y', "x'", 'x'].map((m, i) => `<button type="button" data-m="${m}" class="${i > 8 ? 'poco' : ''}" title="${LECTURA[m]}">${signo(m)}</button>`));
  $('teclas').onclick = (e) => { const m = e.target.dataset.m; if (m) girar(m); };
  $('familia').onchange = $('otroReto').onclick = () => elegirReto();
  $('pista').onclick = pista; $('deshacer').onclick = quitar;
  $('repetir').onclick = () => { escena.acabar(); Object.assign(reto, { movs: [], base: 0, hecho: false, plan: null }); empezarReto(); };
  $('verSolucion').onclick = () => {
    reto.pistas++; racha = 0;
    if (reto.mezcla) { $('mezcla').value = reto.mezcla.join(' '); if (pintando) modoPintar(false); resolucion = null; cambiar('resuelve'); } else {
      if (metodo === 'fridrich' && !(filtroFridrich === 'dos' && reto.caso.dosGrupo)) filtroFridrich = reto.caso.filtro;
      elegido[filtro()] = reto.caso.id; cambiar('casos', true); verCaso(); cargar([primeraFase(reto.inicio)]);
    }
    alCubo(); tocar();
  };

  /* ---------- pestañas, teclado y arranque ---------- */
  const TABS = ['aprende', 'casos', 'resuelve', 'practica'];
  let tab = null;
  function verMetodo() { for (const b of $('metodo').children) b.setAttribute('aria-pressed', b.dataset.metodo === metodo); gota($('metodo'), metodo === 'fridrich' ? 1 : 0); verFamilias(); reto.caso = null; }
  $('metodo').onclick = (e) => {
    const m = e.target.dataset.metodo; if (!m || m === metodo) return;
    metodo = m; guardar(); verMetodo();
    if (tab === 'resuelve' && soluciones && resolucion) verSolucion(); else cambiar(tab);
  };
  function cambiar(t, sinCargar) {
    if (!TABS.includes(t)) t = 'aprende';
    parar(); escena.acabar(); enRed(false); tab = t;
    for (const x of TABS) { $('p-' + x).hidden = x !== t; $('t-' + x).setAttribute('aria-selected', x === t); $('t-' + x).tabIndex = x === t ? 0 : -1; }
    gota(document.querySelector('nav'), TABS.indexOf(t)); document.querySelector('.app').classList.toggle('practicando', t === 'practica');
    escena.alTocar(t === 'practica' ? girar : null);
    try { if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t); } catch { /* marco sin historial */ }
    if (sinCargar) return;
    if (t === 'aprende') abrirLeccion(leccion[metodo]);
    if (t === 'casos') { verCaso(); cargar([buscarCaso(elegido[filtro()]).fase]); }
    if (t === 'resuelve') { if (pintando && !resolucion) verRed(); else if (resolucion) verSolucion(); else resolverMezcla(); }
    if (t === 'practica') { if (reto.caso) empezarReto(); else elegirReto(); }
  }
  document.querySelector('nav').onclick = (e) => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t) { cambiar(t); alPanel(); } };
  document.querySelector('nav').onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); e.stopPropagation(); cambiar(TABS[(TABS.indexOf(tab) + d + 4) % 4]); $('t-' + tab).focus();
  };
  addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t !== tab && TABS.includes(t)) cambiar(t); });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select')) return;
    if (tab === 'practica') {
      if (e.key === 'Backspace') { e.preventDefault(); quitar(); return; }
      const c = e.key.toUpperCase();
      if (/^[URFLDBMY]$/.test(c) && !e.repeat) girar((c === 'Y' ? 'y' : c) + (e.shiftKey ? "'" : ''));
      return;
    }
    if (red) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); parar(); ir(guia.pos + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); parar(); ir(guia.pos - 1); }
    if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); tocar(); }
  });

  function arrancar(d) {
    $('mezcla').value = d?.mezcla || "D2 F U' R2 B L' U F2 R D' L2 B' U2 R' F";
    if (d?.pintado) pintado = d.pintado;
    if (d?.metodo) { metodo = d.metodo; variante = d.variante; filtroFridrich = d.filtro; Object.assign(leccion, d.leccion); Object.assign(elegido, d.elegido); }
    verMetodo();
    cambiar(d?.tab || location.hash.slice(1));
    if (d?.pos && tab !== 'practica') ir(d.pos);
  }
  const caliente = window.claude?.hot;
  caliente?.snapshot?.(() => ({ tab, metodo, variante, filtro: filtroFridrich, leccion, elegido, pintado, mezcla: $('mezcla').value, pos: guia.pos }));
  if (caliente?.ready) caliente.ready(arrancar); else arrancar(caliente?.data);
}
