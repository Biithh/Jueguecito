'use strict';
// =============================================================== cercos de fuego (beta)
// El borde de una zona que arde: un anillo seguido de lenguas que nacen, se estiran hacia fuera y se deshacen (nada de pétalos ni bolas en corro).
// Dibujo animado, no foto: cuatro tonos planos y contorno. Se calcula una vez el calor de cada fotograma del bucle y después se colorea con la paleta de cada técnica, un fotograma por vez, para no dar tirones.
const Cerco = (() => {
  const { min, max, sin, cos, atan2, hypot, floor, PI } = Math, T = PI * 2, S = MOBILE ? 256 : 560, NF = MOBILE ? 6 : 9, B = .7, CAL = [], sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const H = (x, y, s) => { let k = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) / 4294967296; };
  const pn = (x, y, px, py, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (n, p) => ((n % p) + p) % p, i0 = m(i, px), i1 = m(i + 1, px), j0 = m(j, py), j1 = m(j + 1, py), p = H(i0, j0, s), q = H(i1, j0, s), r = H(i0, j1, s), w = H(i1, j1, s); return p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b; };
  // Fuego dibujado: lenguas curvas bien definidas que salen del anillo, se estiran, se tumban hacia un lado y sueltan una gota al acortarse
  const LG = []; for (let i = 0; i < 26; i++) { const g = i % 3; LG.push({ a: (i + .55 * (H(i, 1, 3) - .5)) / 26, l: (g ? g === 1 ? .52 : .36 : .86) * (.8 + .4 * H(i, 2, 3)), w: (g ? g === 1 ? .56 : .44 : .74) / 26, p: H(i, 3, 3), v: g ? 2 : 1 }); }
  function calor(k) {
    const D = new Uint8Array(S * S), f = k / NF, L = LG.map(o => { const q = .5 + .5 * sin(T * (f * o.v + o.p)); return { a: o.a, l: o.l * (.5 + .5 * q), w: o.w * (1.12 - .2 * q), i: .034 + .012 * sin(T * (f * o.v + o.p) + 1.2), g: (f * o.v + o.p) % 1, m: o.l }; });
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = (x + .5) / S * 2 - 1, Y = (y + .5) / S * 2 - 1, d = hypot(X, Y); if (d > .995 || d < B - .13) continue; const u = (d - B) / (1 - B), a = (atan2(Y, X) / T + 1) % 1, n = pn(a * 30 + 2, u * 2 - f * 2 + 9, 30, 2, 4) - .5;
      // el anillo del que nacen: borde interior ondulado y limpio
      const den = .3 + .05 * sin(a * T * 11 + f * T) + .1 * n, fue = .17 + .05 * sin(a * T * 7 - f * T); let h = u < 0 ? 1 + u / den : 1 - u / fue; h = sat(h); const base = h; let len = 0;
      if (u > -.12) for (let q = 0; q < L.length; q++) { const o = L[q]; let e = a - o.a; e -= Math.round(e); if (e < -.06 || e > .1) continue; const z = (u + .12) / (o.l + .12); if (z < 1) { const w = o.w * Math.pow(1 - z, .72) * (1 + .5 * z * (1 - z)), c = Math.abs(e - o.i * z * z * (1 + o.m)) / w; if (c < 1) len = max(len, (1 - c * c) * (.9 - .5 * z * z) * sat((z + .05) * 5)); } else if (o.g > .5) { const gz = o.m * (.72 + .5 * (o.g - .5)), r = .052 * (1.05 - o.g) * 2, du = (u - gz) * (1 - B), da = (e - o.i * (1 + o.m)) * T * d; const c = hypot(du * .62, da) / (r * .5); if (c < 1) h = max(h, (1 - c * c) * .62); } }
      h = max(h, len) + min(base, len) * (1 - max(base, len)) * .5;   // anillo y lenguas se funden sin costura
      if (h > 0) D[y * S + x] = 255 * sat(h);
    }
    return D;
  }
  addEventListener('load', () => { for (let k = 0; k < NF; k++) setTimeout(() => { CAL[k] = calor(k); }, 1300 + k * 130); });
  // calor → color en cuatro tonos planos (contorno, hondo, medio y claro) con el corte apenas suavizado
  const KB = [.03, .2, .44, .8]; function banda(v, h, e) { let r = v[0][0], g = v[0][1], b = v[0][2]; for (let j = 1; j < 4; j++) { const u = sat((h - KB[j]) / e + .5); r += (v[j][0] - r) * u; g += (v[j][1] - g) * u; b += (v[j][2] - b) * u; } return [r, g, b, sat(h / KB[0] / 2)]; }
  const pal = new Map(); let ultimo = -1;
  function hoja(cols, k) {
    const key = cols.join(); let P = pal.get(key); if (!P) { if (pal.size > (MOBILE ? 3 : 5)) pal.delete(pal.keys().next().value); P = []; pal.set(key, P); } if (P[k]) return P[k];
    if (game && ultimo === game.t) { for (let i = 1; i < NF; i++) { const c = P[(k + NF - i) % NF]; if (c) return c; } } ultimo = game ? game.t : 0;   // como mucho uno nuevo por fotograma
    const v = cols.map(c => Luces.lee(c)), L = new Uint32Array(256); for (let i = 0; i < 256; i++) { const [r, g, b, a] = banda(v, i / 255, .035); L[i] = (a * 255 << 24 | b << 16 | g << 8 | r) >>> 0; }
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), I = g.createImageData(S, S), O = new Uint32Array(I.data.buffer), D = CAL[k]; for (let i = 0; i < D.length; i++) if (D[i]) O[i] = L[D[i]]; g.putImageData(I, 0, 0); return P[k] = c;
  }
  // alrededor de 0, 0; R: radio de la zona; t: segundos; cols: [borde oscuro, hondo, medio, claro]; al: opacidad; vel: pulso
  function pon(R, t, cols, al, vel, giro) {
    if (!CAL[NF - 1]) return false; const g = ctx, q = g.globalAlpha, m = R * .985 / B, k = floor(t * 11 * (vel || 1)) % NF; g.save(); g.rotate(giro || 0); g.globalAlpha = q * min(1, al); g.drawImage(hoja(cols, (k + NF) % NF), -m, -m, m * 2, m * 2); g.restore(); g.globalAlpha = q; return true;
  }
  // ------------------------------------------------------------------ llama suelta: cabeza a la derecha, cola a la izquierda que se deshilacha
  const LW = MOBILE ? 96 : 144, LH = LW * .56 | 0, LF = 8, LEN = [];
  function lengua(k) {   // gota con la cola partida en tres puntas que ondean
    const D = new Uint8Array(LW * LH), f = k / LF, P = [[0, 1, .5, 0], [-.34, .74, .3, .33], [.36, .66, .27, .66]]; for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
      const X = (x + .5) / LW, Y = (y + .5) / LH * 2 - 1, u = (.72 - X) / .7; let h = 0; const c0 = hypot(u < 0 ? (X - .72) / .25 : (X - .72) / .34, Y / .72); if (c0 < 1) h = 1 - c0 * c0;
      if (u > -.05) for (const [y0, l, w, p] of P) { const L = l * (.84 + .16 * sin(T * (f + p))), z = u / L; if (z >= 1) continue; const cy = y0 * min(1, z * 1.6 + .2) + .2 * z * z * sin(T * (f + p) - z * 3), c = Math.abs(Y - cy) / (w * Math.pow(1 - max(0, z), .7) * 1.15); if (c < 1) h = max(h, (1 - c * c) * (1 - .55 * max(0, z))); }
      if (h > 0) D[y * LW + x] = 255 * sat(h);
    }
    return D;
  }
  addEventListener('load', () => setTimeout(() => { for (let k = 0; k < LF; k++) LEN[k] = lengua(k); }, 1150));
  const lp = new Map();
  function tinta(cols, k) {
    const key = cols.join() + k; let c = lp.get(key); if (c) return c; if (lp.size > 90) lp.delete(lp.keys().next().value); const v = cols.map(q => Luces.lee(q)), cc = document.createElement('canvas'); cc.width = LW; cc.height = LH; const g = cc.getContext('2d'), I = g.createImageData(LW, LH), D = LEN[k];
    for (let i = 0; i < D.length; i++) { if (!D[i]) continue; const q = banda(v, D[i] / 255, .07); I.data[i * 4] = q[0]; I.data[i * 4 + 1] = q[1]; I.data[i * 4 + 2] = q[2]; I.data[i * 4 + 3] = 255 * q[3]; }
    g.putImageData(I, 0, 0); lp.set(key, cc); return cc;
  }
  const paletas = new Map(), tonos = c => { let p = paletas.get(c); if (!p) { const v = Luces.lee(c), m = Estallidos.paleta(c, 'fuego'); if (paletas.size > 60) paletas.clear(); paletas.set(c, p = v[0] > v[2] * 1.35 && v[0] > 150 ? v[1] > 170 ? ['#7a2a04', '#f0780c', '#ffc02e', '#fff6cc'] : ['#6a1204', '#e8420a', '#ff9a24', '#fff0b0'] : [Pulido.mix(m.deep, '#000000', .3), m.mid, m.light, '#ffffff']); } return p; };
  // centro de la cabeza en x, y; r: su radio; c: color o paleta de cuatro; a: hacia dónde va; s: semilla
  let nt = -1, nn = 0;
  function llama(x, y, r, c, a, t, s, largo) { if (!LEN[LF - 1]) return false; if (s === undefined) { const m = game ? game.t : 0; if (m !== nt) { nt = m; nn = 0; } s = ++nn % 23; } const g = ctx, p = Array.isArray(c) ? c : tonos(c), k = ((floor((t || 0) * 13 + (s || 0) * 3.7) % LF) + LF) % LF, w = r * 3.3 * (largo || 1), h = r * 3.3 * .56 * 1.15; g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(tinta(p, k), -w * .76, -h / 2, w, h); g.restore(); return true; }
  // ------------------------------------------------------------------ remolino visto desde arriba: hebras de aire o de agua que se enroscan, con el ojo limpio
  const RS = MOBILE ? 192 : 336, REM = []; 
  function giros(k) {   // cintas curvas de color plano que se afilan en las dos puntas. k 0: las finas de delante; 1: las anchas de detrás
    const c = document.createElement('canvas'); c.width = c.height = RS; const g = c.getContext('2d'), m = RS / 2, n = k ? 7 : 13; g.translate(m, m); g.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const s = H(i, k, 9), s2 = H(i, k + 4, 9), a0 = (i + .5 * s) * T / n * (k ? 1 : 3), r0 = k ? .16 + .12 * s : .14 + .62 * s2, r1 = k ? .96 : min(.98, r0 + .26 + .24 * s), w = k ? .15 : .03 + .03 * s2, N = 26, P = [], Q = []; for (let j = 0; j <= N; j++) { const v = j / N, r = r0 + (r1 - r0) * v, a = a0 - Math.log(r + .06) * (k ? 3.1 : 3.9), h = w * sin(PI * v ** .8) * (.5 + r); P.push([cos(a) * (r + h) * m, sin(a) * (r + h) * m]); Q.push([cos(a) * (r - h * .6) * m, sin(a) * (r - h * .6) * m]); } g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); for (const p of Q.reverse()) g.lineTo(p[0], p[1]); g.fill(); }
    return c;
  }
  addEventListener('load', () => setTimeout(() => { REM[0] = giros(0); REM[1] = giros(1); }, 1050));
  const rt = new Map(); function tenido(k, c) { const v = Luces.lee(c), key = k + '|' + (v[0] >> 4) + ',' + (v[1] >> 4) + ',' + (v[2] >> 4); let q = rt.get(key); if (q) return q; if (rt.size > 24) rt.delete(rt.keys().next().value); q = document.createElement('canvas'); q.width = q.height = RS; const g = q.getContext('2d'); g.drawImage(REM[k], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`; g.fillRect(0, 0, RS, RS); rt.set(key, q); return q; }
  // R: alcance; giro: ángulo (creciente = gira hacia donde se enroscan las hebras); c1: masas; c2: hebras
  function remolino(R, giro, c1, c2, al) {
    { const v = Luces.lee(c1); if (min(v[0], v[1], v[2]) > 190) c1 = '#8499bd'; }   // el viento blanco lleva detrás un azul gris para leerse sobre la arena
    if (!REM[1]) return false; const g = ctx, q = g.globalAlpha, p = (k, c, r, a, o) => { g.save(); g.rotate(a); g.globalAlpha = q * min(1, o * al); g.drawImage(tenido(k, c), -r, -r, r * 2, r * 2); g.restore(); };
    p(1, Pulido.mix(c1, '#000000', .45), R * 1.02, giro * .7 + .09, .5); p(1, c1, R, giro * .7, .85); p(0, Pulido.mix(c1, c2, .5), R * .95, giro + 2, .9); p(0, c2, R, giro * 1.15, 1); g.globalAlpha = q; return true;
  }
  return { pon, llama, tonos, remolino };
})();
