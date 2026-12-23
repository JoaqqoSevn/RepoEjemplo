/* Escena 3D: un cubo sin pegatinas, de plástico pastel satinado.
   Los cubitos nunca cambian de sitio: se gira la capa y, al terminar, se repinta. */
(function (g) {
  'use strict';
  const C = g.Cubo;
  const VISTAS = { frente: [0.6, 0.48], techo: [0.55, 0.8], cruz: [0.6, 0.4], detras: [0.6 + Math.PI, 0.48], abajo: [0.6, -0.55] };
  const SUFIJO = ['', '2', "'"];
  const CAPA = { x: { 1: 'R', 0: 'M', '-1': 'L' }, y: { 1: 'U', 0: 'E', '-1': 'D' }, z: { 1: 'F', 0: 'S', '-1': 'B' } };

  function crear(lienzo, { hilos, etiquetas: caja, region, evitar = [] } = {}) {
    const T = g.THREE, { TINTA, APAGADO, NUCLEO } = g.Colores;
    const lineal = (h) => new T.Color(h).convertSRGBToLinear();
    const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
    render.outputEncoding = T.sRGBEncoding;
    const escena = new T.Scene(), camara = new T.PerspectiveCamera(24, 1, 0.1, 100);

    /* ---------- luz de estudio: el entorno se dibuja una vez y da los reflejos ---------- */
    (() => {
      const cuarto = new T.Scene(), panel = (color, fuerza, pos, tam) => {
        const m = new T.Mesh(new T.PlaneGeometry(...tam), new T.MeshBasicMaterial({ color: lineal(color).multiplyScalar(fuerza), side: T.DoubleSide }));
        m.position.set(...pos); m.lookAt(0, 0, 0); cuarto.add(m);
      };
      cuarto.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: lineal('#8f8a96'), side: T.BackSide })));
      panel('#ffffff', 5, [-2, 11, 3], [12, 8]); panel('#fff4ec', 3, [-11, 4, 8], [5, 10]);
      panel('#ff8a90', 2.2, [12, 1, -3], [4, 10]); panel('#dfe8ff', 2.4, [9, 5, 9], [3, 9]);
      const gen = new T.PMREMGenerator(render);
      escena.environment = gen.fromScene(cuarto, 0.035).texture; gen.dispose();
    })();
    const foco = new T.DirectionalLight(0xffffff, 0.16); foco.position.set(-3, 7, 5); escena.add(foco);

    /* ---------- piezas ---------- */
    const H = 0.4965, RAD = 0.095, PLANO = H - RAD, REDONDO = 0.27;
    const medio = [...Array(6)].map((_, k) => PLANO + RAD * (k + 1) / 6), llano = [0, 1, 2, 3, 4].map((k) => H - REDONDO + (REDONDO - RAD) * k / 4);
    const pasos = [...llano, ...medio].flatMap((v) => [v, -v]).sort((a, b) => a - b);
    // Lleva una esquina cuadrada a un cuarto de círculo.
    const curvar = (x, y) => { const k = H - REDONDO, a = Math.abs(x) - k, b = Math.abs(y) - k; if (a <= 0 || b <= 0) return [x, y]; return [Math.sign(x) * (k + a * Math.sqrt(1 - b * b / (2 * REDONDO ** 2))), Math.sign(y) * (k + b * Math.sqrt(1 - a * a / (2 * REDONDO ** 2)))]; };
    /** Una cara de cubito. Las esquinas que dan a otras piezas son muy redondas, como en los cubos sin pegatinas,
        y los bordes que tocan a otra pieza se oscurecen, como la sombra de la ranura. */
    function parche(pos, n) {
      const eje = n.findIndex(Boolean), [a, b] = [0, 1, 2].filter((i) => i !== eje), v = [], co = [], ix = [], N = pasos.length;
      for (const t of pasos) for (const u of pasos) {
        const p = [0, 0, 0]; p[eje] = n[eje] * H; p[a] = u; p[b] = t;
        const q = p.map((x) => Math.max(-PLANO, Math.min(PLANO, x))), d = p.map((x, i) => x - q[i]), l = Math.hypot(...d);
        const r = q.map((x, i) => x + d[i] / l * RAD);
        if (n[eje] === pos[eje] && pos[a] !== Math.sign(u) && pos[b] !== Math.sign(t)) [r[a], r[b]] = curvar(r[a], r[b]);
        v.push(...r.map((x, i) => x + pos[i]));
        let luz = 1;
        for (const [i, w] of [[a, u], [b, t]]) { const e = Math.max(0, (Math.abs(w) - PLANO) / RAD); if (pos[i] !== Math.sign(w)) luz *= 1 - 0.5 * e * e; }
        co.push(luz, luz, luz);
      }
      const giro = n[eje] * (eje === 1 ? -1 : 1) > 0;
      for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
        const [p, q, r, s] = [j * N + i, j * N + i + 1, (j + 1) * N + i, (j + 1) * N + i + 1];
        if (giro) ix.push(p, q, s, p, s, r); else ix.push(p, s, q, p, r, s);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(co, 3)); geo.setIndex(ix); geo.computeVertexNormals();
      return geo;
    }
    const LUZ = { difusa: 0.42, propia: 0.62, entorno: 0.62 }, mat = {}, matEspejo = {};
    for (const [k, h] of Object.entries({ ...TINTA, X: APAGADO })) {
      // Parte del color sale del propio plástico: así el pastel se mantiene limpio también en los lados en sombra.
      mat[k] = new T.MeshPhysicalMaterial({ color: lineal(h).multiplyScalar(LUZ.difusa), emissive: lineal(h), emissiveIntensity: k === 'X' ? LUZ.propia * 0.6 : LUZ.propia, vertexColors: true, roughness: k === 'X' ? 0.62 : 0.46, metalness: 0, clearcoat: k === 'X' ? 0.12 : 0.32, clearcoatRoughness: 0.32, envMapIntensity: LUZ.entorno });
      matEspejo[k] = new T.MeshBasicMaterial({ color: lineal(h), side: T.BackSide, transparent: true, opacity: k === 'X' ? 0.4 : 0.95 });
    }
    const matNucleo = new T.MeshPhysicalMaterial({ color: lineal(NUCLEO), roughness: 0.5, envMapIntensity: 0.6, vertexColors: true });

    const raiz = new T.Group(), pivote = new T.Group(); escena.add(raiz); raiz.add(pivote);
    const cubitos = new Map(), caras = [], espejos = [], ejeZ = new T.Vector3(0, 0, 1);
    const cuadrado = (lado, r) => {
      const h = lado / 2, s = new T.Shape();
      s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h);
      s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
      return new T.ShapeGeometry(s);
    };
    const geoEspejo = cuadrado(0.84, 0.2);
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      if (!x && !y && !z) continue;
      const pos = [x, y, z], grupo = new T.Group(); grupo.userData.pos = pos;
      for (const n of Object.values(C.NORMAL)) if (!n.some((v, i) => v && v === pos[i])) grupo.add(new T.Mesh(parche(pos, n), matNucleo));
      cubitos.set(pos.join(), grupo); raiz.add(grupo);
    }
    for (const f of C.FACETAS) {
      const m = new T.Mesh(parche(f.pos, f.n), mat.X); m.userData.i = f.i;
      const n = new T.Vector3(...f.n), e = new T.Mesh(geoEspejo, matEspejo.X);
      e.quaternion.setFromUnitVectors(ejeZ, n); e.position.set(...f.pos).addScaledVector(n, 2.1); e.visible = false;
      cubitos.get(f.pos.join()).add(m, e); caras.push(m); espejos.push(e);
    }

    /* ---------- marco del hueco: viaja con la cara que lo abre y no con la capa de arriba ---------- */
    const marco = new T.Group(), matMarco = new T.MeshBasicMaterial({ color: lineal('#fff3e4') });
    const MARCOS = { pareja: [-1.55, 0.52, [[1, -1, 1], [1, 0, 1]]], esquina: [-1.55, -0.48, [[1, -1, 1]]], arista: [-0.52, 0.52, [[1, 0, 1]]] };
    let tipoMarco = 'pareja';
    for (const [tipo, [y0, y1]] of Object.entries(MARCOS)) {
      const grupo = new T.Group(), r = 0.036, [a0, a1] = [0.48, 1.55]; grupo.name = tipo; marco.add(grupo);
      const barra = (p, q) => {
        const [u, v] = [p, q].map((k) => new T.Vector3(...k)), l = u.distanceTo(v), m = new T.Mesh(new T.CylinderGeometry(r, r, l, 10), matMarco);
        m.position.copy(u).lerp(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().sub(u).normalize()); grupo.add(m);
      };
      for (const y of [y0, y1]) for (const z of [a0, a1]) barra([a0, y, z], [a1, y, z]);
      for (const x of [a0, a1]) for (const z of [a0, a1]) barra([x, y0, z], [x, y1, z]);
      for (const x of [a0, a1]) for (const y of [y0, y1]) barra([x, y, a0], [x, y, a1]);
      for (const x of [a0, a1]) for (const y of [y0, y1]) for (const z of [a0, a1]) { const m = new T.Mesh(new T.SphereGeometry(r, 10, 8), matMarco); m.position.set(x, y, z); grupo.add(m); }
    }
    marco.visible = false; raiz.add(marco);
    const VEC = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
    const marcoViaja = (mov) => {
      if (mov[0] === 'U' || !marco.visible) return false;
      const { eje, capas } = C.geometria(mov);
      return MARCOS[tipoMarco][2].every((p) => capas.includes(Math.round(new T.Vector3(...p).applyQuaternion(marco.quaternion)[eje])));
    };
    const angulo = (cuartos) => (cuartos === 3 ? Math.PI / 2 : -cuartos * Math.PI / 2);
    const cocerMarco = (mov) => { const { eje, cuartos } = C.geometria(mov); marco.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(VEC[eje], angulo(cuartos))); };

    /* ---------- sombra y flecha ---------- */
    const lz = document.createElement('canvas'); lz.width = lz.height = 128;
    const cx = lz.getContext('2d'), gr = cx.createRadialGradient(64, 64, 6, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(0.5, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const sombra = new T.Mesh(new T.PlaneGeometry(6.6, 6.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(lz), transparent: true, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = -2.25; escena.add(sombra);

    // Cinta curva alrededor de la capa: nace transparente y termina en punta.
    const flecha = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false }));
    flecha.visible = false; raiz.add(flecha);
    const tinta = lineal('#ffffff');
    function ponerFlecha(mov) {
      const { eje, capas, cuartos } = C.geometria(mov), radio = capas.length === 3 ? 2.5 : 2.2, off = capas.reduce((a, b) => a + b, 0) / capas.length;
      const q = new T.Quaternion().setFromUnitVectors(ejeZ, VEC[eje]), c = camara.position.clone().applyQuaternion(q.clone().invert()), medio = Math.atan2(c.y, c.x);
      const barrido = cuartos === 2 ? 2.6 : 1.55, dir = cuartos === 3 ? 1 : -1, a0 = medio - dir * barrido / 2, N = 36, punta = 0.24, v = [], co = [], ix = [];
      const poner = (t, ancho, alfa) => { const a = a0 + dir * barrido * t; for (const s of [-1, 1]) { v.push(Math.cos(a) * radio, Math.sin(a) * radio, s * ancho); co.push(tinta.r, tinta.g, tinta.b, alfa); } };
      const corte = 1 - punta / barrido * 1.1;
      for (let i = 0; i <= N; i++) { const t = i / N * corte; poner(t, 0.05 + 0.09 * i / N, 0.95 * (i / N) ** 0.8); }
      poner(corte, 0.3, 0.95); poner(1, 0.001, 0.95);
      for (let i = 0; i < N; i++) { const p = i * 2; ix.push(p, p + 1, p + 3, p, p + 3, p + 2); }
      const p = (N + 1) * 2; ix.push(p, p + 1, p + 3, p, p + 3, p + 2);
      flecha.geometry.dispose(); flecha.geometry = new T.BufferGeometry();
      flecha.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3)); flecha.geometry.setAttribute('color', new T.Float32BufferAttribute(co, 4)); flecha.geometry.setIndex(ix);
      flecha.quaternion.copy(q); flecha.position.copy(VEC[eje]).multiplyScalar(off); flecha.material.opacity = 0; flecha.visible = true;
    }

    /* ---------- cámara: el cubo llena siempre la región libre, sea cual sea la pantalla ---------- */
    const cam = { az: VISTAS.frente[0], el: VISTAS.frente[1], tAz: VISTAS.frente[0], tEl: VISTAS.frente[1], d: 14, tD: 14, ox: 0, tOx: 0, oy: 0, tOy: 0, vAz: 0, vEl: 0 };
    let ancho = 0, alto = 0, conEspejo = false, nuevo = true;
    const base = (az, el) => {
      const f = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), r = new T.Vector3(Math.cos(az), 0, -Math.sin(az));
      return [f, r, f.clone().cross(r)];
    };
    function encajar() {
      if (!ancho || !alto) return;
      const m = region.getBoundingClientRect(), l = lienzo.getBoundingClientRect(), w = m.width, h = m.height;
      if (w < 20 || h < 20) return;
      const [f, r, u] = base(cam.tAz, cam.tEl), K = alto / 2 / Math.tan(camara.fov * Math.PI / 360), pts = [];
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push(new T.Vector3(x, y, z).multiplyScalar(1.56));
      if (conEspejo) for (const e of espejos) { const n = e.position.clone(); if (new T.Vector3(...C.FACETAS[espejos.indexOf(e)].n).dot(f) < 0) pts.push(n.multiplyScalar(1.06)); }
      const caja2 = (d) => { let [a, b, c, e] = [9, -9, 9, -9]; for (const p of pts) { const z = d - p.dot(f), x = p.dot(r) / z, y = p.dot(u) / z; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); e = Math.max(e, y); } return [a, b, c, e]; };
      let lo = 4, hi = 60;
      for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2, [a, b, c, e] = caja2(d); if ((b - a) * K > w || (e - c) * K > h) lo = d; else hi = d; }
      const [a, b, c, e] = caja2(hi);
      cam.tD = hi; cam.tOx = (m.left - l.left + w / 2 - ancho / 2) - (a + b) / 2 * K; cam.tOy = (m.top - l.top + h / 2 - alto / 2) + (c + e) / 2 * K;
      if (nuevo) { nuevo = false; Object.assign(cam, { d: cam.tD, ox: cam.tOx, oy: cam.tOy }); }
      pedir();
    }
    function colocarCamara() {
      camara.position.copy(base(cam.az, cam.el)[0]).multiplyScalar(cam.d); camara.lookAt(0, 0, 0);
      camara.setViewOffset(ancho, alto, -cam.ox, -cam.oy, ancho, alto); camara.updateMatrixWorld();
    }
    function vista(nombre) {
      const [az, el] = VISTAS[nombre], vuelta = 2 * Math.PI;
      cam.tAz = az + Math.round((cam.az - az) / vuelta) * vuelta; cam.tEl = el; cam.vAz = cam.vEl = 0; encajar();
    }

    /* ---------- tocar: arrastrar fuera gira la vista; arrastrar una pieza gira su capa ---------- */
    let toque = null, tacto = null, libre = null;
    const rayo = new T.Raycaster(), aPantalla = (v) => { const p = v.clone().project(camara); return [(p.x + 1) / 2 * ancho, (1 - p.y) / 2 * alto]; };
    const enLienzo = (e) => { const l = lienzo.getBoundingClientRect(); return [e.clientX - l.left, e.clientY - l.top]; };
    lienzo.addEventListener('pointerdown', (e) => {
      if (toque) return;
      const [x, y] = enLienzo(e); toque = { id: e.pointerId, x, y, x0: x, y0: y, t: e.timeStamp }; cam.vAz = cam.vEl = 0;
      try { lienzo.setPointerCapture(e.pointerId); } catch { /* puntero ya suelto */ }
      if (!tacto) return;
      // si se toca a mitad de otro giro, hay que terminarlo y recalcular dónde está cada pieza antes de mirar cuál se tocó
      acabar(); colocarCamara(); raiz.updateMatrixWorld(true);
      rayo.setFromCamera(new T.Vector2(x / ancho * 2 - 1, 1 - y / alto * 2), camara);
      const golpe = rayo.intersectObjects(caras)[0];
      if (golpe) toque.pieza = { f: C.FACETAS[golpe.object.userData.i], punto: golpe.point };
    });
    function empezarCapa(dx, dy) {
      const { f, punto } = toque.pieza, n = new T.Vector3(...f.n), p0 = aPantalla(punto); let mejor = null;
      for (const k of ['x', 'y', 'z']) {
        if (n[k]) continue;
        const t = VEC[k], p1 = aPantalla(punto.clone().addScaledVector(t, 0.5)), d = [(p1[0] - p0[0]) * 2, (p1[1] - p0[1]) * 2], l = Math.hypot(...d), nota = Math.abs(dx * d[0] + dy * d[1]) / l;
        if (!mejor || nota > mejor.nota) mejor = { nota, t, dir: [d[0] / l, d[1] / l], px: l };
      }
      const a = n.clone().cross(mejor.t), eje = ['x', 'y', 'z'].find((k) => Math.abs(a[k]) > 0.5), capa = f.pos[C.EJE[eje]];
      Object.assign(toque, { eje, capa, signo: Math.sign(a[eje]), dir: mejor.dir, px: mejor.px, ang: 0, vel: 0 });
      for (const c of cubitos.values()) if (c.userData.pos[C.EJE[eje]] === capa) pivote.add(c);
      if (marcoViaja(CAPA[eje][capa])) pivote.add(marco);
    }
    lienzo.addEventListener('pointermove', (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const [x, y] = enLienzo(e), dt = Math.max(1, e.timeStamp - toque.t);
      if (toque.pieza) {
        const dx = x - toque.x0, dy = y - toque.y0;
        if (!toque.eje) { if (Math.hypot(dx, dy) < 9) return; empezarCapa(dx, dy); }
        const ang = Math.max(-3.3, Math.min(3.3, toque.signo * (dx * toque.dir[0] + dy * toque.dir[1]) / toque.px / 1.35));
        toque.vel = toque.vel * 0.6 + (ang - toque.ang) / dt * 0.4; toque.ang = ang; toque.t = e.timeStamp;
        pivote.setRotationFromAxisAngle(VEC[toque.eje], ang); pedir(); return;
      }
      const dAz = -(x - toque.x) * 0.0085, dEl = (y - toque.y) * 0.0085;
      cam.vAz = cam.vAz * 0.5 + dAz / dt * 8; cam.vEl = cam.vEl * 0.5 + dEl / dt * 8;
      cam.tAz = cam.az += dAz; cam.tEl = cam.el = Math.max(-1.4, Math.min(1.4, cam.el + dEl));
      Object.assign(toque, { x, y, t: e.timeStamp }); pedir();
    });
    const soltar = (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const t = toque; toque = null;
      if (!t.eje) { if (!t.pieza && e.timeStamp - t.t < 60) pedir(); else cam.vAz = cam.vEl = 0; encajar(); return; }
      // El imán: decide el cuarto de vuelta más cercano contando con el impulso.
      const k = Math.max(-2, Math.min(2, Math.round((t.ang + t.vel * 110) / (Math.PI / 2)))), cuartos = ((-k % 4) + 4) % 4;
      libre = { eje: t.eje, capa: t.capa, ang: t.ang, k };
      if (cuartos) {
        const letra = CAPA[t.eje][t.capa], mov = SUFIJO.map((s) => letra + s).find((m) => C.geometria(m).cuartos === cuartos);
        tacto(mov);
      }
      if (libre) { const l = libre; libre = null; anim = { eje: l.eje, desde: l.ang, total: 0, t: 0, ms: 200, espera: 0, fin() {}, suelto: true }; pedir(); }
    };
    for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, soltar);
    lienzo.addEventListener('dblclick', () => vista('frente'));

    /* ---------- etiquetas pegadas a las piezas ---------- */
    let notas = [];
    /** lista: [{ texto, pos }] con la posición actual de la pieza. Siguen a la pieza mientras gira. */
    function etiquetar(lista) {
      const clave = (l) => l.map((x) => x.texto).join('|');
      if (clave(lista) !== clave(notas)) {
        caja.innerHTML = lista.map((x) => `<span>${x.texto}</span>`).join(''); hilos.innerHTML = lista.map(() => '<path/><circle r="3.5"/>').join('');
      }
      notas = lista.map((x, i) => ({ ...x, el: caja.children[i], hilo: hilos.children[i * 2], punto: hilos.children[i * 2 + 1] })); pedir();
    }
    function colocarNotas() {
      if (!notas.length) return;
      const l0 = lienzo.getBoundingClientRect();
      // las etiquetas esquivan los controles que flotan sobre la escena y a las demás etiquetas
      const centro = aPantalla(new T.Vector3()), puestas = [], suelo = region.getBoundingClientRect().bottom - l0.top - 16, fijas = evitar.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left - l0.left + r.width / 2, y: r.top - l0.top + r.height / 2, w: r.width, h: r.height }; });
      for (const n of notas) {
        const p = new T.Vector3(...n.pos), dentro = cubitos.get(n.pos.join())?.parent === pivote;
        const normales = ['x', 'y', 'z'].filter((k) => p[k]).map((k) => VEC[k].clone().multiplyScalar(p[k]));
        if (dentro) { p.applyQuaternion(pivote.quaternion); normales.forEach((v) => v.applyQuaternion(pivote.quaternion)); }
        // se ancla en la cara de la pieza que mejor se ve
        const ver = normales.map((v) => ({ v, luz: camara.position.clone().sub(p).normalize().dot(v) })).sort((a, b) => b.luz - a.luz)[0], detras = ver.luz < 0.12;
        const ancla = aPantalla(p.clone().addScaledVector(ver.v, 0.5)), fuera = aPantalla(p.clone().multiplyScalar(1.5));
        const d = [fuera[0] - centro[0], fuera[1] - centro[1]], l = Math.hypot(...d) || 1, w = n.el.offsetWidth, h = n.el.offsetHeight;
        let x = fuera[0] + d[0] / l * (w / 2 + 6), y = fuera[1] + d[1] / l * (h / 2 + 10);
        // bajo el cubo está el muelle: las piezas de abajo llevan la etiqueta al costado
        if (y > suelo) { x = ancla[0] + (d[0] < -8 ? -1 : 1) * (w / 2 + 46); y = Math.min(ancla[1] + 14, suelo); }
        const choca = (q) => Math.abs(q.x - x) < (q.w + w) / 2 + 6 && Math.abs(q.y - y) < (q.h + h) / 2 + 6;
        for (const q of fijas) if (choca(q)) y = q.y + (q.h + h) / 2 + 8;
        for (const q of puestas) if (choca(q)) y = q.y + (y < q.y ? -1 : 1) * ((q.h + h) / 2 + 8);
        x = Math.max(w / 2 + 8, Math.min(ancho - w / 2 - 8, x)); y = Math.max(h / 2 + 8, Math.min(suelo, y));
        puestas.push({ x, y, w, h });
        n.el.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px)`; n.el.classList.toggle('detras', detras);
        n.hilo.setAttribute('d', `M${ancla[0].toFixed(1)} ${ancla[1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`); n.punto.setAttribute('cx', ancla[0]); n.punto.setAttribute('cy', ancla[1]);
        for (const o of [n.hilo, n.punto]) o.classList.toggle('detras', detras);
      }
    }

    /* ---------- bucle bajo demanda ---------- */
    const quieto = g.matchMedia('(prefers-reduced-motion: reduce)');
    let pedido = 0, anim = null, previo = 0, lentos = 0, calidad = 1;
    const cola = [];
    function pedir() { if (!pedido) pedido = requestAnimationFrame(cuadro); }
    const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    // Arranque progresivo, un pelo de más y el imán lo devuelve a su sitio.
    const iman = (t) => (t < 0.74 ? 1.026 * suave(t / 0.74) : 1 + 0.026 * (1 - suave((t - 0.74) / 0.26)));
    function cuadro(ahora) {
      pedido = 0;
      if (!ancho) return; // aún sin medidas: el observador de tamaño volverá a pedir
      const real = previo ? ahora - previo : 16, dt = Math.min(90, real); previo = ahora;
      // En equipos justos vale más un giro fluido que un borde nítido: baja la resolución por pasos.
      lentos = real > 34 ? lentos + 1 : Math.max(0, lentos - 1);
      if (lentos > 8 && calidad > 0.4) { calidad *= 0.72; lentos = 0; medir(); }
      let seguir = false;
      if (!toque && (Math.abs(cam.vAz) > 0.0006 || Math.abs(cam.vEl) > 0.0006) && !quieto.matches) {
        const f = Math.exp(-dt / 190); cam.tAz = cam.az += cam.vAz * dt / 16; cam.tEl = cam.el = Math.max(-1.4, Math.min(1.4, cam.el + cam.vEl * dt / 16)); cam.vAz *= f; cam.vEl *= f; seguir = true;
      }
      const paso = 1 - Math.exp(-dt / 105);
      for (const [a, b, min] of [['az', 'tAz', 0.0008], ['el', 'tEl', 0.0008], ['d', 'tD', 0.004], ['ox', 'tOx', 0.2], ['oy', 'tOy', 0.2]]) {
        const falta = cam[b] - cam[a];
        if (Math.abs(falta) > min && !quieto.matches) { cam[a] += falta * paso; seguir = true; } else cam[a] = cam[b];
      }
      colocarCamara();
      if (anim) {
        // Si hay giros esperando, el actual se acelera en vez de cortarse.
        anim.t += dt * (1 + cola.length * 2.6);
        const e = Math.min(1, anim.t / (anim.espera || 1)), t = (anim.t - anim.espera) / anim.ms;
        if (flecha.visible) flecha.material.opacity = t > 0.7 ? Math.max(0, (1 - t) / 0.3) : e;
        if (t >= 1) acabarUno(); else if (t > 0) pivote.setRotationFromAxisAngle(VEC[anim.eje], anim.desde + (anim.total - anim.desde) * iman(t));
        seguir = true;
      }
      render.render(escena, camara);
      colocarNotas();
      if (seguir) pedir(); else previo = 0;
    }
    function acabarUno() {
      const a = anim; anim = null;
      for (const c of [...pivote.children]) raiz.add(c);
      pivote.rotation.set(0, 0, 0); flecha.visible = false;
      if (a.conMarco) cocerMarco(a.mov);
      a.fin();
      if (!anim && cola.length) empezar(cola.shift());
      pedir();
    }
    /** Termina de golpe lo que esté en marcha y lo que espere en la cola. */
    function acabar() {
      if (toque && toque.eje) { toque = null; for (const c of [...pivote.children]) raiz.add(c); pivote.rotation.set(0, 0, 0); }
      while (anim) acabarUno();
    }
    function empezar({ mov, fin, ms, espera }) {
      const { eje, capas, cuartos } = C.geometria(mov), i = C.EJE[eje];
      let desde = 0, total = angulo(cuartos), conMarco;
      if (libre && libre.eje === eje && capas.length === 1 && capas[0] === libre.capa) {
        desde = libre.ang; total = libre.k * Math.PI / 2; conMarco = marco.parent === pivote; libre = null; ms = Math.max(110, ms * Math.abs(total - desde) / 1.6); espera = 0;
      } else {
        if (espera) ponerFlecha(mov);
        for (const c of cubitos.values()) if (capas.includes(c.userData.pos[i])) pivote.add(c);
        conMarco = marcoViaja(mov); if (conMarco) pivote.add(marco);
      }
      anim = { mov, eje, desde, total, t: 0, ms: quieto.matches ? 1 : ms * (cuartos === 2 && !desde ? 1.45 : 1), espera: quieto.matches ? 0 : espera, fin, conMarco };
      pedir();
    }
    /** Anima un giro y llama a fin() al terminar. Si ya hay uno en marcha, espera su turno. */
    function animar(mov, fin, { ms = 420, espera = 0 } = {}) {
      const giro = { mov, fin, ms, espera };
      if (anim && !anim.suelto) cola.push({ ...giro, espera: 0 }); else { acabar(); empezar(giro); }
    }

    /** colores: 54 letras de cara; 'X' o nada se pinta apagado. */
    function pintar(colores) { colores.forEach((c, i) => { caras[i].material = mat[c] || mat.X; espejos[i].material = matEspejo[c] || matEspejo.X; }); pedir(); }
    /** Recorrido del marco desde el hueco de delante a la derecha, o null para esconderlo. */
    function ponerMarco(hueco, movs = [], tipo = 'pareja') {
      tipoMarco = tipo; for (const c of marco.children) c.visible = c.name === tipo;
      marco.visible = hueco !== null; marco.quaternion.identity();
      if (hueco !== null) { for (let k = 0; k < hueco; k++) cocerMarco("y'"); for (const m of movs) if (marcoViaja(m)) cocerMarco(m); }
      pedir();
    }
    function espejo(si) { conEspejo = si; for (const e of espejos) e.visible = si; sombra.visible = !si; encajar(); }
    /** Con una función, arrastrar una pieza gira su capa y avisa del giro hecho. */
    function alTocar(fn) { tacto = fn; lienzo.style.touchAction = fn ? 'none' : 'pan-y'; }
    /** Una vuelta entera, solo para celebrar. */
    function celebrar() { if (!quieto.matches) { cam.tAz += 2 * Math.PI; pedir(); } }

    function medir() { render.setPixelRatio(Math.min(g.devicePixelRatio || 1, 2, Math.sqrt(4e6 / (ancho * alto))) * calidad); render.setSize(ancho, alto, false); }
    const ro = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = lienzo.parentElement;
      if (!w || !h) return;
      if (w !== ancho || h !== alto) {
        ancho = w; alto = h; nuevo = true;
        medir();
        camara.aspect = w / h; camara.updateProjectionMatrix();
      }
      encajar();
    });
    ro.observe(lienzo.parentElement); ro.observe(region);
    return { animar, acabar, pintar, ponerMarco, espejo, vista, etiquetar, alTocar, celebrar };
  }
  g.Escena = { crear };
})(globalThis);
