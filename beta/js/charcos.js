'use strict';
// =============================================================== salpicaduras con cuerpo: pintura, sangre, baba (beta)
// Líquido espeso visto desde arriba: el contorno sale de muchas gotas que se funden (nada de palitos con una bola en la punta), con el canto abombado,
// luz arriba a la izquierda y brillos mojados. Tres formas calculadas una vez; se tiñen del color de cada técnica.
const Charco = (() => {
  const { min, max, sin, cos, hypot, sqrt, exp, PI, floor, abs } = Math, T = PI * 2, S = MOBILE ? 176 : 288, F = [], sat = v => v < 0 ? 0 : v > 1 ? 1 : v, sd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
  function hace(k) {   // campo de gotas: centro gordo, dedos que se estrechan y goterones sueltos alargados hacia fuera
    const G = [], pon = (a, d, r, l) => G.push([cos(a) * d, sin(a) * d, r, cos(a), sin(a), l]); let s = k * 57 + 3; const z = () => sd(s++);
    for (let i = 0; i < 9; i++) pon(T * z(), .3 * sqrt(z()), .2 + .1 * z(), 1);
    const n = 11 + k; for (let i = 0; i < n; i++) { const a = T * (i + .75 * z()) / n, L = .5 + .4 * z() ** 1.2, w = .06 + .055 * z(); for (let j = 0; j < 9; j++) { const u = j / 8; pon(a + .1 * sin(u * 4 + i) * u, .26 + (L - .26) * u, w * (1.25 - .85 * u + (u > .8 ? .35 : 0)), 1.4); } if (z() > .3) pon(a + .05 * (z() - .5), min(.95, L + .07 + .09 * z()), .022 + .028 * z(), 1.9); }
    for (let i = 0; i < 12; i++) pon(T * z(), .6 + .34 * z(), .01 + .016 * z(), 1.5);
    const H = new Float32Array(S * S);
    for (const [x, y, r, c, q, l] of G) { const e = r * l * 2.4, i0 = max(0, floor((x - e + 1) * S / 2)), i1 = min(S - 1, floor((x + e + 1) * S / 2) + 1), j0 = max(0, floor((y - e + 1) * S / 2)), j1 = min(S - 1, floor((y + e + 1) * S / 2) + 1); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = (i + .5) / S * 2 - 1 - x, Y = (j + .5) / S * 2 - 1 - y, u = (X * c + Y * q) / l, v = -X * q + Y * c, d = (u * u + v * v) / (r * r); if (d < 5.76) { const w = 1 - d / 5.76; H[j * S + i] += w * w * w * 1.72; } } }   // vale 1 a una distancia r de la gota
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, A = mk(), B = mk(), C = mk(), I = [A, B, C].map(c => c.getContext('2d').createImageData(S, S)), alto = v => { const u = sat((v - .97) / 1.5); return sqrt(u * (2 - u)); };
    for (let j = 1, p; j < S - 1; j++) for (let i = 1; i < S - 1; i++) { const o = j * S + i, h = H[o]; if (h < .8) continue; p = o * 4; const m = sat((h - .93) / .1), gx = (alto(H[o + 1]) - alto(H[o - 1])) * S * .035, gy = (alto(H[o + S]) - alto(H[o - S])) * S * .035, nz = 1 / sqrt(1 + gx * gx + gy * gy), l = (gx * .5 + gy * .62 + .62) * nz, esp = max(0, (gx * .42 + gy * .55 + .73) * nz) ** 26;
      I[0].data[p + 3] = 255 * m; const f = 255 * min(1, .42 + .72 * sat(l)); I[1].data[p] = I[1].data[p + 1] = I[1].data[p + 2] = f; I[1].data[p + 3] = 255; I[2].data[p] = I[2].data[p + 1] = I[2].data[p + 2] = 255; I[2].data[p + 3] = 255 * m * (min(1, esp * 1.1) * .85 * sat(hypot(gx, gy) * 3)); }
    [A, B, C].forEach((c, i) => c.getContext('2d').putImageData(I[i], 0, 0)); return [A, B, C];
  }
  addEventListener('load', () => { for (let k = 0; k < 3; k++) setTimeout(() => { F[k] = hace(k); }, 700 + k * 110); });
  const tintes = new Map();
  function hoja(k, col) {   // el color de la técnica con su sombra y su brillo
    const v = Luces.lee(col), key = k + '|' + (v[0] >> 3) + ',' + (v[1] >> 3) + ',' + (v[2] >> 3); let c = tintes.get(key); if (c) return c; if (tintes.size > 40) tintes.delete(tintes.keys().next().value);
    c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), osc = `rgb(${v[0] * .22 | 0},${v[1] * .2 | 0},${v[2] * .28 | 0})`;
    g.fillStyle = `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'multiply'; g.drawImage(F[k][1], 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(F[k][0], 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(F[k][2], 0, 0);
    const h = document.createElement('canvas'); h.width = h.height = S; const q = h.getContext('2d'), w = S / 96; q.fillStyle = osc; for (let i = 0; i < 8; i++) q.drawImage(F[k][0], cos(i * T / 8) * w, sin(i * T / 8) * w); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, S, S); q.globalCompositeOperation = 'source-over'; q.drawImage(c, 0, 0); tintes.set(key, h); return h;
  }
  // x, y; R: alcance de los dedos; col; al: opacidad; s: semilla (forma y giro); k: cuánto se ha extendido (0-1)
  function pon(x, y, R, col, al, s, k) {
    const i = floor(abs(s * 7.3)) % 3; if (!F[i] || R < 4) return false; k = k ?? 1; const g = ctx, q = R / .93 * (.35 + .65 * k); const P = Terreno.charco(x, y, R); g.save(); if (P) Terreno.ponClip(P); g.translate(x, y); g.globalAlpha *= al; g.rotate((floor(abs(s * 3.7)) % 5 - 2) * .16); g.drawImage(hoja(i, col), -q, -q, q * 2, q * 2); g.restore(); return true;
  }
  // red de luz del agua, dibujada: mallas de color plano que se deslizan una sobre otra. Rellena el camino que haya puesto (o un círculo de radio R)
  const Z = MOBILE ? 128 : 192, U = 150; let malla = null; const rd = new Map();
  addEventListener('load', () => setTimeout(() => {
    const P = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) P.push([(i + .15 + .7 * sd(i * 5 + j * 31)) / 4, (j + .15 + .7 * sd(i * 17 + j * 7 + 90)) / 4]); const D = new Uint8Array(Z * Z);
    for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) { const X = (x + .5) / Z, Y = (y + .5) / Z, dx = .02 * sin(Y * T * 2 + X * T), dy = .02 * cos(X * T * 2); let a = 9, b = 9; for (const [p, q] of P) { let u = X + dx - p, v = Y + dy - q; u -= Math.round(u); v -= Math.round(v); const d = hypot(u, v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } D[y * Z + x] = 255 * sat((.006 + .034 * sat(a * 4.4) ** 2 - (b - a)) * 70 + .5); } malla = D;
  }, 980));
  function red(R, t, c1, c2, al) {
    if (!malla || OPT.fx === 'bajo') return; const g = ctx, q = g.globalAlpha, f = g.fillStyle, uno = (c, x, y, k, o) => { let p = rd.get(c); if (!p) { const v = Luces.lee(c), h = document.createElement('canvas'); h.width = h.height = Z; const w = h.getContext('2d'), I = w.createImageData(Z, Z); for (let i = 0; i < malla.length; i++) { I.data[i * 4] = v[0]; I.data[i * 4 + 1] = v[1]; I.data[i * 4 + 2] = v[2]; I.data[i * 4 + 3] = malla[i]; } w.putImageData(I, 0, 0); if (rd.size > 24) rd.clear(); rd.set(c, p = g.trama ? g.trama(h) : g.createPattern(h, 'repeat')); } p.setTransform(new DOMMatrix([U * k / Z, 0, 0, U * k / Z, x, y])); g.globalAlpha = q * o * al; g.fillStyle = p; g.fill(); };
    uno(c1, t * 9, -t * 6 + 30, 1.15, .8); uno(c2, -t * 11, t * 8, .9, .6); g.fillStyle = f; g.globalAlpha = q;
  }
  return { pon, red, F };
})();
