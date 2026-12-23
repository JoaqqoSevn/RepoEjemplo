/* Escena 3D. Los cubitos nunca cambian de sitio: se gira la capa, y al terminar se repinta. */
(function (g) {
  'use strict';
  const C = g.Cubo;
  const HEX = { U: 0xffd400, D: 0xfbfaf6, F: 0x00a550, B: 0x0a55d6, R: 0xff7300, L: 0xd3102c, X: 0x5c554f };
  const VISTAS = { frente: [0.62, 0.5], techo: [0.55, 0.82], cruz: [0.62, 0.42], detras: [0.62 + Math.PI, 0.5], abajo: [0.62, -0.55] };

  function crear(lienzo) {
    const T = g.THREE;
    const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
    render.outputEncoding = T.sRGBEncoding;
    render.setPixelRatio(Math.min(g.devicePixelRatio || 1, 2));
    const escena = new T.Scene(), camara = new T.PerspectiveCamera(28, 1, 0.1, 100);
    escena.add(new T.HemisphereLight(0xffffff, 0xd9b8c8, 0.78));
    const foco = new T.DirectionalLight(0xffffff, 0.5);
    foco.position.set(-3, 7, 6); escena.add(foco);

    const mat = {}, matEspejo = {};
    for (const [k, h] of Object.entries(HEX)) {
      const c = new T.Color(h).convertSRGBToLinear();
      mat[k] = new T.MeshPhongMaterial({ color: c, emissive: c, emissiveIntensity: 0.12, shininess: 60, specular: 0x222222 });
      matEspejo[k] = new T.MeshBasicMaterial({ color: c, side: T.BackSide, transparent: true, opacity: k === 'X' ? 0.35 : 0.95 });
    }

    const rect = (lado, r) => {
      const h = lado / 2, s = new T.Shape();
      s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r); s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h);
      s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r); s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
      return s;
    };
    const bisel = 0.055, geoCuerpo = new T.ExtrudeGeometry(rect(0.985 - 2 * bisel, 0.05), { depth: 0.985 - 2 * bisel, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: 4 });
    geoCuerpo.center();
    const geoPeg = new T.ExtrudeGeometry(rect(0.8, 0.15), { depth: 0.008, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 });
    const geoEspejo = new T.ShapeGeometry(rect(0.8, 0.15));
    const matCuerpo = new T.MeshPhongMaterial({ color: new T.Color(0x0b0a0a).convertSRGBToLinear(), shininess: 45, specular: 0x333333 });

    const raiz = new T.Group(), pivote = new T.Group(); escena.add(raiz); raiz.add(pivote);
    const cubitos = new Map(), pegatinas = [], espejos = [], ejeZ = new T.Vector3(0, 0, 1);
    for (const f of C.FACETAS) {
      const k = f.pos.join();
      if (!cubitos.has(k)) {
        const grupo = new T.Group(), cuerpo = new T.Mesh(geoCuerpo, matCuerpo);
        cuerpo.position.set(...f.pos); grupo.add(cuerpo); grupo.userData.pos = f.pos;
        cubitos.set(k, grupo); raiz.add(grupo);
      }
      const n = new T.Vector3(...f.n), giro = new T.Quaternion().setFromUnitVectors(ejeZ, n);
      const p = new T.Mesh(geoPeg, mat.X); p.quaternion.copy(giro); p.position.set(...f.pos).addScaledVector(n, 0.488);
      const e = new T.Mesh(geoEspejo, matEspejo.X); e.quaternion.copy(giro); e.position.set(...f.pos).addScaledVector(n, 2.3); e.visible = false;
      cubitos.get(k).add(p, e); pegatinas.push(p); espejos.push(e);
    }

    // Marco del hueco: viaja con la cara que lo abre y no con la capa de arriba.
    const marco = new T.Group(), matMarco = new T.MeshBasicMaterial({ color: new T.Color(0xff6168).convertSRGBToLinear() });
    const MARCOS = { pareja: [-1.53, 0.51, [[1, -1, 1], [1, 0, 1]]], esquina: [-1.53, -0.49, [[1, -1, 1]]], arista: [-0.51, 0.51, [[1, 0, 1]]] };
    let tipoMarco = 'pareja';
    for (const [tipo, [y0, y1]] of Object.entries(MARCOS)) {
      const [x0, x1, z0, z1] = [0.49, 1.53, 0.49, 1.53], g2 = 0.07, caja = new T.Group();
      caja.name = tipo; marco.add(caja);
      const barra = (a, b) => {
        const m = new T.Mesh(new T.BoxGeometry(...a.map((v, i) => Math.abs(b[i] - v) + g2)), matMarco);
        m.position.set(...a.map((v, i) => (v + b[i]) / 2)); caja.add(m);
      };
      for (const y of [y0, y1]) for (const z of [z0, z1]) barra([x0, y, z], [x1, y, z]);
      for (const x of [x0, x1]) for (const z of [z0, z1]) barra([x, y0, z], [x, y1, z]);
      for (const x of [x0, x1]) for (const y of [y0, y1]) barra([x, y, z0], [x, y, z1]);
    }
    marco.visible = false; raiz.add(marco);
    const VEC = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) };
    const marcoViaja = (mov) => {
      if (mov[0] === 'U' || !marco.visible) return false;
      const { eje, capas } = C.geometria(mov), extremos = MARCOS[tipoMarco][2];
      return extremos.every((p) => capas.includes(Math.round(new T.Vector3(...p).applyQuaternion(marco.quaternion)[eje])));
    };
    const angulo = (cuartos) => (cuartos === 3 ? Math.PI / 2 : -cuartos * Math.PI / 2);
    const cocerMarco = (mov) => { const { eje, cuartos } = C.geometria(mov); marco.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(VEC[eje], angulo(cuartos))); };

    // Sombra de contacto
    const lz = document.createElement('canvas'); lz.width = lz.height = 128;
    const cx = lz.getContext('2d'), gr = cx.createRadialGradient(64, 64, 8, 64, 64, 62);
    gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(0.55, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const sombra = new T.Mesh(new T.PlaneGeometry(4.5, 4.5), new T.MeshBasicMaterial({ map: new T.CanvasTexture(lz), transparent: true, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2; sombra.position.y = -1.62; escena.add(sombra);

    // Flecha del giro
    const flecha = new T.Group(), matFlecha = new T.MeshBasicMaterial({ color: 0xf5efe6 }); flecha.visible = false; raiz.add(flecha);
    function ponerFlecha(mov) {
      while (flecha.children.length) { flecha.children[0].geometry.dispose(); flecha.remove(flecha.children[0]); }
      const { eje, capas, cuartos } = C.geometria(mov), entero = capas.length === 3;
      const radio = entero ? 2.6 : 2.32, off = capas.reduce((a, b) => a + b, 0) / capas.length;
      const q = new T.Quaternion().setFromUnitVectors(ejeZ, VEC[eje]);
      const cam = camara.position.clone().applyQuaternion(q.clone().invert()), medio = Math.atan2(cam.y, cam.x);
      const barrido = cuartos === 2 ? 2.7 : 1.5, dir = cuartos === 3 ? 1 : -1, a0 = medio - dir * barrido / 2, a1 = medio + dir * barrido / 2;
      const pts = []; for (let i = 0; i <= 28; i++) { const a = a0 + (a1 - a0) * i / 28; pts.push(new T.Vector3(Math.cos(a) * radio, Math.sin(a) * radio, 0)); }
      flecha.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.055, 8), matFlecha));
      const punta = new T.Mesh(new T.ConeGeometry(0.19, 0.42, 20), matFlecha);
      const tang = new T.Vector3(-Math.sin(a1) * dir, Math.cos(a1) * dir, 0);
      punta.position.set(Math.cos(a1) * radio, Math.sin(a1) * radio, 0).addScaledVector(tang, 0.16);
      punta.quaternion.setFromUnitVectors(VEC.y, tang); flecha.add(punta);
      flecha.quaternion.copy(q); flecha.position.copy(VEC[eje]).multiplyScalar(off); flecha.visible = true;
    }

    /* ---------- cámara ---------- */
    const cam = { az: VISTAS.frente[0], el: VISTAS.frente[1], tAz: VISTAS.frente[0], tEl: VISTAS.frente[1], r: 2.62, tR: 2.62 };
    function colocarCamara() {
      const fv = camara.fov * Math.PI / 360, fh = Math.atan(Math.tan(fv) * camara.aspect), d = cam.r / Math.sin(Math.min(fv, fh));
      camara.position.set(Math.sin(cam.az) * Math.cos(cam.el), Math.sin(cam.el), Math.cos(cam.az) * Math.cos(cam.el)).multiplyScalar(d);
      camara.lookAt(0, -0.14, 0);
    }
    function vista(nombre) {
      const [az, el] = VISTAS[nombre], vuelta = 2 * Math.PI;
      cam.tAz = az + Math.round((cam.az - az) / vuelta) * vuelta; cam.tEl = el; pedir();
    }
    let arrastre = null;
    lienzo.addEventListener('pointerdown', (e) => { arrastre = [e.clientX, e.clientY]; lienzo.setPointerCapture(e.pointerId); });
    lienzo.addEventListener('pointermove', (e) => {
      if (!arrastre) return;
      cam.tAz = cam.az = cam.az - (e.clientX - arrastre[0]) * 0.009;
      cam.tEl = cam.el = Math.max(-1.35, Math.min(1.35, cam.el + (e.clientY - arrastre[1]) * 0.009));
      arrastre = [e.clientX, e.clientY]; pedir();
    });
    for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, () => { arrastre = null; });

    /* ---------- bucle bajo demanda ---------- */
    const quieto = g.matchMedia('(prefers-reduced-motion: reduce)');
    let pedido = 0, anim = null;
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(cuadro); };
    const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
    function cuadro(ahora) {
      pedido = 0;
      let seguir = false;
      for (const [a, b] of [['az', 'tAz'], ['el', 'tEl'], ['r', 'tR']]) {
        const falta = cam[b] - cam[a];
        if (Math.abs(falta) > 0.001 && !quieto.matches) { cam[a] += falta * 0.16; seguir = true; } else cam[a] = cam[b];
      }
      colocarCamara();
      if (anim) {
        anim.t0 = anim.t0 ?? ahora;
        const t = (ahora - anim.t0 - anim.espera) / anim.ms;
        if (t >= 1) acabar(); else { if (t > 0) pivote.setRotationFromAxisAngle(VEC[anim.eje], anim.total * suave(t)); seguir = true; }
      }
      render.render(escena, camara);
      if (seguir) pedir();
    }

    function acabar() {
      if (!anim) return;
      const a = anim; anim = null;
      for (const c of [...pivote.children]) raiz.add(c);
      pivote.rotation.set(0, 0, 0); flecha.visible = false;
      if (a.conMarco) cocerMarco(a.mov);
      a.fin(); pedir();
    }
    /** Anima un giro y llama a fin() justo al terminar (o al interrumpirlo), para repintar con el estado nuevo. */
    function animar(mov, fin, { ms = 420, espera = 0 } = {}) {
      acabar();
      const { eje, capas, cuartos } = C.geometria(mov), i = C.EJE[eje];
      ponerFlecha(mov);
      for (const c of cubitos.values()) if (capas.includes(c.userData.pos[i])) pivote.add(c);
      const conMarco = marcoViaja(mov); if (conMarco) pivote.add(marco);
      anim = { mov, eje, total: angulo(cuartos), ms: quieto.matches ? 1 : ms * (cuartos === 2 ? 1.4 : 1), espera: quieto.matches ? 0 : espera, fin, conMarco, t0: null };
      pedir();
    }
    /** colores: 54 letras de cara; 'X' o nada se pinta apagado. */
    function pintar(colores) {
      colores.forEach((c, i) => { pegatinas[i].material = mat[c] || mat.X; espejos[i].material = matEspejo[c] || matEspejo.X; });
      pedir();
    }
    /** Recorrido del marco desde el hueco de delante a la derecha, o null para esconderlo. */
    function ponerMarco(hueco, movs, tipo = 'pareja') {
      tipoMarco = tipo; for (const c of marco.children) c.visible = c.name === tipo;
      marco.visible = hueco !== null; marco.quaternion.identity();
      if (hueco !== null) {
        for (let k = 0; k < hueco; k++) cocerMarco("y'");
        for (const m of movs) if (marcoViaja(m)) cocerMarco(m);
      }
      pedir();
    }
    function espejo(si) { for (const e of espejos) e.visible = si; sombra.visible = !si; cam.tR = si ? 3.6 : 2.62; pedir(); }
    function tema(tinta) { matFlecha.color.set(tinta).convertSRGBToLinear(); pedir(); }
    const ro = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = lienzo.parentElement;
      if (!w || !h) return;
      render.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix(); pedir();
    });
    ro.observe(lienzo.parentElement);
    return { animar, acabar, pintar, ponerMarco, espejo, vista, tema, get ocupada() { return Boolean(anim); } };
  }
  g.Escena = { crear, HEX };
})(globalThis);
