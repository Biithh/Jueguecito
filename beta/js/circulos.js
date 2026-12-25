'use strict';
// =============================================================== círculos mágicos (beta)
// Grabados una vez, con trazo de tinta, color plano y runas de verdad: el aro (0) y tres centros (1 estrella, 2 cuadros, 3 ojo y lunas). Se tiñen del color de cada uno.
const Circulo = (() => {
  const { sin, cos, PI, floor, min, max } = Math, T = PI * 2, S = MOBILE ? 256 : 512, H = [], sd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
  function dibuja(g, k, m) {   // solo el trazo: quien llama pone el color y el grosor base
    const w0 = g.lineWidth, L = w => { g.lineWidth = w0 + m * .0125 * w; }, aro = (r, x, y) => { g.beginPath(); g.arc(x || 0, y || 0, r, 0, T); g.stroke(); }, poli = (n, r, a0, s) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i * (s || 1) * T / n; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.stroke(); };
    if (k === 0) {
      L(3); aro(m); L(1.2); aro(m * .95); L(2.2); aro(m * .8); const n = 24;
      for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * T); g.translate(m * .875, 0); g.rotate(PI / 2); const u = m * .046, a = sd(i + 4), b = sd(i + 90); L(1.5); g.beginPath(); if (i % 6 === 0) { g.moveTo(0, -u * 1.2); g.lineTo(u, 0); g.lineTo(0, u * 1.2); g.lineTo(-u, 0); g.closePath(); g.stroke(); g.fill(); } else { g.moveTo(-u * .5, u); g.lineTo(-u * .5, -u); g.lineTo(u * .6, -u * (.2 + .7 * a)); if (b > .3) { g.moveTo(-u * .5, u * .1); g.lineTo(u * .6, u * (.2 + .7 * b)); } if (a > .6) { g.moveTo(u * .6, -u); g.lineTo(u * .6, u * .3); } g.stroke(); } g.restore(); }
    } else if (k === 1) { L(2.6); poli(5, m * .95, -PI / 2, 2); L(1.2); aro(m * .4); L(1); aro(m * .34); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * T / 5; g.beginPath(); g.arc(cos(a) * m * .62, sin(a) * m * .62, m * .055, 0, T); g.stroke(); g.fill(); }
    } else if (k === 2) { L(2.4); poli(4, m * .95, 0); poli(4, m * .95, PI / 4); L(1); poli(4, m * .82, 0); poli(4, m * .82, PI / 4); L(1.8); aro(m * .5); poli(8, m * .5, 0, 3);
    } else { L(2.4); poli(3, m * .95, -PI / 2); poli(3, m * .95, PI / 2); L(1.4); aro(m * .46); for (let i = 0; i < 6; i++) { const a = i * T / 6, x = cos(a) * m * .7, y = sin(a) * m * .7; g.beginPath(); g.arc(x, y, m * .085, a - 2, a + 2); g.arc(x + cos(a) * m * .045, y + sin(a) * m * .045, m * .07, a + 1.8, a - 1.8, true); g.closePath(); g.fill(); g.stroke(); } L(2); g.beginPath(); g.moveTo(-m * .34, 0); g.quadraticCurveTo(0, -m * .34, m * .34, 0); g.quadraticCurveTo(0, m * .34, -m * .34, 0); g.stroke(); g.beginPath(); g.arc(0, 0, m * .1, 0, T); g.fill(); }
  }
  function hoja(k, C) {
    const key = k + C.deep + C.mid + C.light, q = H.find(h => h[0] === key); if (q) return q[1]; if (H.length > 28) H.shift(); const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S * .47; g.translate(S / 2, S / 2); g.lineCap = g.lineJoin = 'round';
    for (const [col, w] of [[Pulido.mix(C.deep, '#000000', .45), S * .013], [C.mid, S * .0045], [Pulido.mix(C.light, '#ffffff', .25), -S * .0025]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = 0; const o = new Proxy(g, { get: (t, p) => p === 'lineWidth' ? w : typeof t[p] === 'function' ? t[p].bind(t) : t[p], set: (t, p, v) => { t[p] = p === 'lineWidth' ? max(.7, v) : v; return true; } }); dibuja(o, k, m); }
    H.push([key, c]); return c;
  }
  // R: radio del trazo exterior; C: paleta {deep, mid, light}; o: opacidad
  function pon(k, R, C, a, o) { if (R < 5 || o <= .01) return; const g = ctx, r = R / .94; g.save(); g.rotate(a); g.globalAlpha *= min(1, o); g.drawImage(hoja(k, C), -r, -r, r * 2, r * 2); g.restore(); }
  return { pon };
})();
