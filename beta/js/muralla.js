'use strict';
// =============================================================== la muralla de fuego de la arena del jefe (beta)
// El borde del que no se puede salir: un corro de lenguas de fuego dibujadas (tonos planos y contorno), con el color de cada jefe.
// Un tramo de 128 unidades que casa consigo mismo se calcula una vez (ocho fotogramas) y se repite girado por todo el corro; solo se pinta lo que se ve.
const Muralla = (() => {
  const { min, max, sin, cos, abs, floor, round, hypot, atan2, PI } = Math, T = PI * 2, LA = 128, AL = 116, PIE = 26, K = MOBILE ? 1 : 1.7, NF = 8, W = round(LA * K), H = round(AL * K), CAL = [], sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
  // lenguas: [sitio, alto, medio ancho, fase, pulsos por vuelta, hacia dónde se tumba]
  const LG = [[10, 76, 23, .1, 1, 15], [36, 44, 16, .55, 2, -8], [60, 86, 25, .7, 1, 17], [86, 50, 17, .3, 1, 11], [108, 66, 20, .42, 1, -13]];
  function calor(k) {
    const D = new Uint8Array(W * H), f = k / NF, L = LG.map(([x, a, w, p, v, t]) => { const u = (f * v + p) % 1, q = .5 + .5 * sin(T * u); return { x, a: a * (.62 + .38 * q), w: w * (1.1 - .18 * q), t: t + 4 * sin(T * u + 1.3), u, m: a }; });
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const X = (i + .5) / W * LA, y = AL - PIE - (j + .5) / H * AL, s = X / LA * T;   // y: altura sobre la línea del corro
      const abajo = 15 + 2.5 * sin(s * 3 + f * T) + 1.5 * sin(s * 5 - f * T), arriba = 17 + 4 * sin(s * 2 - f * T) + 2 * sin(s * 5 + f * T * 2); let h = sat(y < 0 ? 1 + y / abajo : 1 - y / arriba), b = h, len = 0;
      for (const o of L) { const z = (y + 10) / (o.a + 10); if (z <= 0) continue; let e = X - o.x; e -= round(e / LA) * LA; if (z < 1) { const w = o.w * Math.pow(1 - z, .62) * (1 + .5 * z * (1 - z)), c = abs(e - o.t * z * z - 5 * sin(z * 4.4 - T * o.u) * z) / w; if (c < 1) len = max(len, (1 - c * c) * (.9 - .62 * z) * sat(z * 6)); }
        if (o.u > .45 && o.u < .95) { const q = (o.u - .45) / .5, r = 6 * sin(PI * q) * (o.m / 70), d = hypot(e - o.t * (1.1 + .5 * q), (y - o.m * (.92 + .22 * q)) * .72); if (d < r) len = max(len, .75 * (1 - d * d / (r * r))); } }
      h = max(b, len) + min(b, len) * (1 - max(b, len)) * .5; if (h > 0) D[j * W + i] = 255 * sat(h);
    }
    return D;
  }
  const KB = [.04, .2, .5, .86], tiras = new Map();   // color del jefe → sus ocho fotogramas en una hoja
  function tinta(cols, D, g, k) {
    const v = cols.map(c => Luces.lee(c)), I = g.createImageData(W, H), O = I.data; for (let i = 0; i < D.length; i++) { const h = D[i] / 255; if (!h) continue; let [r, q, b] = v[0]; for (let j = 1; j < 4; j++) { const u = sat((h - KB[j]) / .05 + .5); r += (v[j][0] - r) * u; q += (v[j][1] - q) * u; b += (v[j][2] - b) * u; } O[i * 4] = r; O[i * 4 + 1] = q; O[i * 4 + 2] = b; O[i * 4 + 3] = 255 * sat(h / KB[0] / 2); }
    g.putImageData(I, k * (W + 2) + 1, 0);
  }
  function hoja(cols) {
    const key = cols.join(); let t = tiras.get(key); if (t) return t; if (tiras.size > 3) { const v = tiras.keys().next().value; tiras.get(v).c.width = 0; tiras.delete(v); }
    t = { c: document.createElement('canvas'), n: 0 }; t.c.width = (W + 2) * NF; t.c.height = H; tiras.set(key, t); const g = t.c.getContext('2d');
    Fogon.cola('muralla' + key, () => { if (!t.c.width) return; if (!CAL[t.n]) CAL[t.n] = calor(t.n); tinta(cols, CAL[t.n], g, t.n); return ++t.n >= NF; }, true); return t;
  }
  let quien = null, tono = null; const jefe = () => { const b = game.vs ? null : enemies.find(e => e.type === 'jefe' && !e.dead && JefesVista.PAL[e.kind]); return b ? b.kind : ''; };   // el invitado no tiene game.boss: se busca entre los enemigos
  const paleta = () => { const p = JefesVista.PAL[jefe()] || JefesVista.PAL.guardian; return [Pulido.mix(p[0], '#0a0412', .45), p[1], p[2], '#fffbe8']; };
  function pinta(cx, cy) {
    const a = game.arena; if (!a) return; const g = ctx, x = a.x - cx, y = a.y - cy, R = a.r, t = game.t; const k = jefe(); if (k !== quien && (k || quien === null)) { quien = k; tono = paleta(); } const C = tono, S = hoja(C);
    g.save(); g.fillStyle = 'rgba(8,5,16,.5)'; g.beginPath(); g.rect(0, 0, VW, VH); g.arc(x, y, R, 0, T, true); g.fill();
    const lejos = hypot(max(abs(x), abs(VW - x)), max(abs(y), abs(VH - y))); if (lejos < R - 70) { g.restore(); return; }   // no se ve el borde
    // suelo tiznado por fuera y claridad por dentro, en dos escalones
    g.globalAlpha = .34; g.strokeStyle = C[0]; g.lineWidth = 58; aroPlano(x, y, R + 20); g.globalAlpha = .12 + .02 * sin(t * 7); g.strokeStyle = C[1]; g.lineWidth = 74; aroPlano(x, y, R - 40); g.globalAlpha = .16; g.lineWidth = 32; aroPlano(x, y, R - 20); g.globalAlpha = 1;
    if (S.n < NF) { g.strokeStyle = C[0]; g.lineWidth = 16; aroPlano(x, y, R); g.strokeStyle = C[1]; g.lineWidth = 9; aroPlano(x, y, R); g.restore(); return; }
    const n = max(8, round(T * R / LA)), w = T * R / n, m = AL + 20, bajo = OPT.fx === 'bajo', cu = floor(t * (bajo ? 7 : 12));
    for (let i = 0; i < n; i++) { const q = i / n * T, X = x + cos(q) * (R + 20), Y = y + sin(q) * (R + 20); if (X < -m || Y < -m || X > VW + m || Y > VH + m) continue; g.save(); g.translate(x + cos(q) * R, y + sin(q) * R); g.rotate(q + PI / 2); g.drawImage(S.c, cu % NF * (W + 2) + 1, 0, W, H, -w / 2 - 1.5, PIE - AL, w + 3, AL); g.restore(); }
    if (!bajo) for (let i = 0; i < 40; i++) { const c = t * (.35 + .3 * srnd(i, 3301)) + srnd(i, 3302), u = c % 1, z = floor(c), q = (srnd(i * 7 + z, 3303)) * T, d = R + 30 + 80 * u, X = x + cos(q) * d + 8 * sin(t * 3 + i), Y = y + sin(q) * d - 26 * u, s = 3.4 * (1 - u) + 1; if (X < 0 || Y < 0 || X > VW || Y > VH) continue; g.fillStyle = i % 3 ? C[2] : C[3]; g.globalAlpha = min(1, 4 * (1 - u)); g.fillRect(X - s / 2, Y - s / 2, s, s); }
    g.restore();
  }
  function aroPlano(x, y, r) { ctx.beginPath(); ctx.arc(x, y, max(1, r), 0, T); ctx.stroke(); }
  return { pinta };
})();
