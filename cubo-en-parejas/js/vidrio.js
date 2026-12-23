/* Vidrio líquido: brillo que sigue al puntero y, donde el navegador lo admite, bordes que refractan lo que pasa por detrás. */
(function (g) {
  'use strict';
  addEventListener('pointermove', (e) => {
    const b = e.target.closest?.('button, .chip'); if (!b) return;
    const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  // Solo Chromium aplica filtros SVG al fondo; en los demás queda el desenfoque normal del CSS.
  const admite = Boolean(navigator.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand)) || /HeadlessChrome/.test(navigator.userAgent));
  let n = 0;
  /** Dobla los bordes del elemento como una lente: el centro queda limpio y el canto desplaza el fondo hacia dentro. */
  function lente(el, { canto = 22, fuerza = 34, blur = 5 } = {}) {
    if (!admite) return;
    const id = `lente${++n}`, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.setAttribute('aria-hidden', 'true'); svg.style.position = 'absolute';
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage x="0" y="0" result="mapa" preserveAspectRatio="none"/><feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feDisplacementMap in="b" in2="mapa" scale="${fuerza}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    document.body.append(svg);
    const img = svg.querySelector('feImage'); let espera = 0;
    const dibujar = () => {
      const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
      const k = Math.min(1, 420 / w), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx = cv.getContext('2d'), d = cx.createImageData(W, H), rad = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const x = i / k, y = j / k, qx = Math.max(rad - x, x - (w - rad), 0) * (x < rad ? -1 : 1), qy = Math.max(rad - y, y - (h - rad), 0) * (y < rad ? -1 : 1);
        let nx = 0, ny = 0, dist;
        if (qx && qy) { const l = Math.hypot(qx, qy); dist = rad - l; nx = qx / l; ny = qy / l; } else {
          const m = [[x, -1, 0], [w - x, 1, 0], [y, 0, -1], [h - y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; [dist, nx, ny] = m;
        }
        const f = Math.max(0, 1 - Math.max(0, dist) / canto) ** 2, o = (j * W + i) * 4;
        d.data[o] = 128 - nx * f * 127; d.data[o + 1] = 128 - ny * f * 127; d.data[o + 2] = 128; d.data[o + 3] = 255;
      }
      cx.putImageData(d, 0, 0);
      img.setAttribute('width', w); img.setAttribute('height', h); img.setAttribute('href', cv.toDataURL());
      el.style.setProperty('--lente', `url(#${id})`); el.classList.add('con-lente');
    };
    const ro = new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(dibujar, 120); }); ro.observe(el);
  }
  g.Vidrio = { lente };
})(globalThis);
