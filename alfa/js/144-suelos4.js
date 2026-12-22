'use strict';
// =============================================================== Suelos de la nieve, el planeta de arena y el mundo de cubos (se pintan una vez por trozos, como en 135-suelos.js)
// Prefijo: sv
function svIso(g, B, fn, L, S) {   // contornos suaves (marching squares): L = [[nivel, color], …] de abajo arriba
  S = S || 16; const nx = Math.ceil((B.x1 - B.x0) / S) + 2, ny = Math.ceil((B.y1 - B.y0) / S) + 2, ox = Math.floor(B.x0 / S) * S, oy = Math.floor(B.y0 / S) * S, V = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push(fn(ox + i * S, oy + j * S));
  const G = g;
  for (const [lv, c0, ln] of L) {
    let c = c0, al = 1, tmp = null; g = G; const m = /^rgba\((.+),([\d.]+)\)$/.exec(c0);
    if (m) { c = `rgb(${m[1]})`; al = +m[2]; tmp = document.createElement('canvas'); tmp.width = G.canvas.width; tmp.height = G.canvas.height; g = tmp.getContext('2d'); g.setTransform(G.getTransform()); }   // lo translúcido se pinta aparte y se pega de una vez: así no se ve la cuadrícula
    g.beginPath(); const E = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const n = j * (nx + 1) + i, v = [V[n] - lv, V[n + 1] - lv, V[n + nx + 2] - lv, V[n + nx + 1] - lv]; if (v[0] <= 0 && v[1] <= 0 && v[2] <= 0 && v[3] <= 0) continue;
      const c4 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = []; let first = true;
      for (let k = 0; k < 4; k++) { const a = c4[k], b = c4[(k + 1) % 4], va = v[k], vb = v[(k + 1) % 4], put = (x, y) => { if (first) { g.moveTo(ox + x * S, oy + y * S); first = false; } else g.lineTo(ox + x * S, oy + y * S); }; if (va > 0) put(a[0], a[1]); if (va > 0 !== vb > 0) { const f = va / (va - vb), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; put(x, y); cut.push(ox + x * S, oy + y * S); } }
      g.closePath(); if (cut.length > 3) E.push(cut);
    }
    g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = 1; g.stroke();
    if (tmp) { g = G; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = al; g.drawImage(tmp, 0, 0); g.restore(); }
    if (ln) { g.strokeStyle = ln[0]; g.lineWidth = ln[1]; g.lineCap = 'round'; g.beginPath(); for (const q of E) { g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); } g.stroke(); }
  }
}
const svF = (x, y, a, b, c) => Math.sin(x * a + c) * Math.cos(y * b - c * 1.7);

// ---------------------------------------------------------------- Nieve: ventisqueros con su sombra, charcos helados con grietas, sendero pisado y huellas
BIOMES.shibuya.dark = 0.34;
const svIce = (x, y) => { const dx = x - WORLD.w / 2, dy = y - WORLD.h / 2; return svF(x, y, 0.0051, 0.0062, 2.6) + 0.5 * svF(x, y, 0.0113, 0.0097, 0.7) + 0.22 * svF(x, y, 0.027, 0.023, 3.9) - 1.3 * Math.exp(-(dx * dx + dy * dy) / 30000); };
SU.nieve = (g, B) => {
  const W = 0.8, dry = (x, y) => svIce(x, y) < W - 0.12;
  suFill(g, B, '#b4c5da'); suBlobs(g, B, 230, ['234,242,251', '132,156,188', '222,233,246'], 0.75, 100, 230, 1);
  svIso(g, B, (x, y) => Math.sin((y + 46 * Math.sin(x * 0.0061) + 22 * Math.sin(x * 0.017 + y * 0.004)) * 0.021 + Math.sin(x * 0.0043 + y * 0.0021) * 2.2), [[0.62, 'rgba(236,243,251,.34)'], [0.86, 'rgba(255,255,255,.42)', ['rgba(110,136,172,.3)', 1.4]]], 18);   // ventisqueros
  suPath(g, B, suTrail(1), 34, ['#8fa3bd', '#a6b8cf', '#d8e3ef']);
  svIso(g, B, svIce, [[W - 0.1, '#e9f1f9'], [W - 0.045, '#ffffff'], [W - 0.01, '#7f9dbd'], [W, '#a5d3ea'], [W + 0.1, '#8cc3e0'], [W + 0.26, '#73b1d4']], 16);
  suCells(B, 58, 40, (x, y, h) => { if (svIce(x, y) < W + 0.05) return; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 12, y + 9); g.lineTo(x + 9, y - 9); g.stroke(); if (h(3) < 0.55) { g.strokeStyle = 'rgba(240,250,255,.75)'; g.lineWidth = 1.3; g.beginPath(); for (let k = 0; k < 3; k++) { let a = h(5) * TAU + k * 2.1, px = x, py = y; g.moveTo(px, py); for (let q = 0; q < 3; q++) { a += (h(10 + k * 3 + q) - 0.5) * 1.1; px += Math.cos(a) * 12; py += Math.sin(a) * 12; if (svIce(px, py) < W + 0.02) break; g.lineTo(px, py); } } g.stroke(); } }, 3);
  suCells(B, 96, 60, (x, y, h) => { if (!dry(x, y)) return; const r = h(3); if (r < 0.3) { const q = 13 + h(4) * 15; g.fillStyle = 'rgba(74,100,138,.34)'; g.beginPath(); g.arc(x + 4, y + 5, q, 0, TAU); g.arc(x + q * 0.9 + 4, y + 7, q * 0.66, 0, TAU); g.fill(); g.fillStyle = '#dfe9f4'; g.beginPath(); g.arc(x, y, q, 0, TAU); g.arc(x + q * 0.9, y + 2, q * 0.66, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - q * 0.2, y - q * 0.22, q * 0.66, 0, TAU); g.arc(x + q * 0.8, y - q * 0.12, q * 0.42, 0, TAU); g.fill(); }   // montones
    else if (r < 0.42) { const a = h(4) * TAU, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 6; k++) { const px = x + c * k * 15 - s * (k % 2 ? 5 : -5), py = y + s * k * 15 + c * (k % 2 ? 5 : -5); g.fillStyle = 'rgba(82,106,142,.45)'; g.beginPath(); g.ellipse(px, py, 5.4, 3.2, a, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(px + 1.5, py + 2.4, 4.4, 1.2, a, 0, TAU); g.fill(); } }   // huellas
    else if (r < 0.62) for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (h(10 + k) - 0.5) * 1.5, L = 7 + h(20 + k) * 8, bx = x + (k - 2.5) * 3; g.strokeStyle = k % 2 ? '#8b7a58' : '#a89a74'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }   // hierba seca que asoma
    else if (r < 0.7) { const a = h(4) * TAU; g.lineCap = 'round'; for (const [w, c, o] of [[6, 'rgba(60,84,120,.35)', 3], [4.4, '#5b4632', 0], [1.6, '#eef5fc', -1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34 + o); g.moveTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18 + o); g.lineTo(x + Math.cos(a + 0.8) * 32, y + Math.sin(a + 0.8) * 32 + o); g.stroke(); } } }, 5);   // ramas
  suPebbles(g, B, 120, ['#7c8ea6', '#68788f'], dry, 4, 9, 0.35); suSpeck(g, B, 12, ['rgba(255,255,255,.75)', 'rgba(104,130,166,.35)', 'rgba(255,255,255,.4)']);
};

// ---------------------------------------------------------------- Planeta de arena: dunas con cresta iluminada, losas de arenisca, costillas gigantes, barro cuarteado y especia
const svDune = (x, y) => { const u = (y + 70 * Math.sin(x * 0.0037) + 34 * Math.sin(x * 0.0089 + y * 0.003)) * 0.0118 + 1.7 * Math.sin(x * 0.0021 - y * 0.0013), s = ((u / TAU) % 1 + 1) % 1; return s < 0.78 ? s / 0.78 : 1 - (s - 0.78) / 0.22; };
SU.desierto = (g, B) => {
  suFill(g, B, '#8f5a26'); svIso(g, B, svDune, [[0.12, '#99622b'], [0.3, '#a56c30'], [0.48, '#b17736'], [0.66, '#bd833e'], [0.82, '#c99048'], [0.94, '#dba75c', ['rgba(255,222,160,.55)', 1.6]]], 14); suBlobs(g, B, 240, ['88,46,14', '240,190,110', '150,84,30'], 0.32, 100, 230, 1);
  suCells(B, 74, 50, (x, y, h) => { if (h(3) > 0.62 || svDune(x, y) > 0.86) return; g.lineCap = 'round'; const n = 3 + Math.floor(h(4) * 3), L = 26 + h(5) * 22; for (let k = 0; k < n; k++) for (const [o, c] of [[1.6, 'rgba(86,44,12,.3)'], [0, 'rgba(255,226,170,.28)']]) { g.strokeStyle = c; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - L, y + k * 7 + o); g.bezierCurveTo(x - L * 0.4, y + k * 7 - 6 + o, x + L * 0.3, y + k * 7 + 5 + o, x + L, y + k * 7 - 2 + o); g.stroke(); } }, 2);   // rizos del viento
  suCells(B, 300, 120, (x, y, h) => { const r = h(3);
    if (r < 0.34) { for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + h(4) * 3, d = k ? 34 + h(10 + k) * 22 : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, q = 20 + h(20 + k) * 20, pts = []; for (let v = 0; v < 7; v++) { const b = v * TAU / 7 + h(30 + k), w = q * (0.76 + 0.3 * h(40 + k * 7 + v)); pts.push([px + Math.cos(b) * w, py + Math.sin(b) * w]); } const poly = (dx, dy, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] + dx, p[1] + dy) : g.moveTo(p[0] + dx, p[1] + dy)); g.closePath(); g.fill(); }; poly(4, 5, 'rgba(60,28,6,.4)'); poly(0, 0, '#6e4422'); poly(-1.5, -2, ['#a8713f', '#b57d49', '#9c6636'][k % 3]); g.strokeStyle = 'rgba(64,32,10,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px - q * 0.4, py - q * 0.2); g.lineTo(px, py + q * 0.1); g.lineTo(px + q * 0.3, py + q * 0.5); g.stroke(); } }   // losas de arenisca
    else if (r < 0.46) { const a = h(4) * TAU, c = Math.cos(a), s = Math.sin(a), T = (u, v) => [x + c * u - s * v, y + s * u + c * v], ln = (pts, w, col, o) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0][0] + o, pts[0][1] + o); g.quadraticCurveTo(pts[1][0] + o, pts[1][1] + o, pts[2][0] + o, pts[2][1] + o); g.stroke(); }; for (const [w, col, o] of [[3, 'rgba(60,28,6,.4)', 7], [3, '#5d3c1c', 0], [-1.5, '#e6d3aa', 0]]) { for (let k = 0; k < 5; k++) for (const v of [-1, 1]) { if (h(10 + k * 2 + (v > 0)) < 0.12) continue; const u = -70 + k * 36, L = (92 - Math.abs(k - 1.8) * 13) * (0.8 + h(20 + k * 2 + (v > 0)) * 0.25); ln([T(u, v * 8), T(u + 40, v * L * 0.62), T(u + 6, v * L)], 11 - k * 0.9 + w, col, o); } for (let k = 0; k < 9; k++) { const p = T(-92 + k * 22, Math.sin(k * 0.5) * 5); g.fillStyle = col; g.beginPath(); g.arc(p[0] + o, p[1] + o, 10.5 - Math.abs(k - 3) * 0.8 + w * 0.5, 0, TAU); g.fill(); } } g.fillStyle = 'rgba(176,112,48,.55)'; g.beginPath(); for (const [u, v, q] of [[-20, 66, 26], [44, -58, 24], [92, 4, 18]]) { const p = T(u, v); g.moveTo(p[0] + q, p[1]); g.ellipse(p[0], p[1], q * 1.5, q * 0.7, a, 0, TAU); } g.fill(); }   // costillar enorme medio enterrado
    else if (r < 0.62) { g.strokeStyle = 'rgba(66,34,10,.42)'; g.lineWidth = 1.8; for (let k = 0; k < 9; k++) { const px = x + (h(10 + k) - 0.5) * 120, py = y + (h(20 + k) - 0.5) * 84; g.beginPath(); for (let v = 0; v < 3; v++) { const b = h(30 + k) * 3 + v * 2.1; g.moveTo(px, py); g.lineTo(px + Math.cos(b) * 15, py + Math.sin(b) * 13); g.lineTo(px + Math.cos(b + 0.4) * 27, py + Math.sin(b + 0.4) * 23); } g.stroke(); } }   // barro cuarteado
    else if (r < 0.74) for (let k = 0; k < 4; k++) { const px = x + (h(10 + k) - 0.5) * 70, py = y + (h(20 + k) - 0.5) * 60; g.lineCap = 'round'; for (let v = 0; v < 8; v++) { const b = v * TAU / 8 + h(30 + k) * 2, L = 8 + h(40 + k * 8 + v) * 7; g.strokeStyle = v % 2 ? '#6b5a24' : '#94803a'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * L, py + Math.sin(b) * L); g.stroke(); } } }, 3);   // matojos secos
  suPebbles(g, B, 105, ['#7a4c24', '#94612f'], null, 3, 8, 0.45); suSpeck(g, B, 16, ['rgba(255,214,140,.35)', 'rgba(70,34,8,.28)', 'rgba(255,150,50,.4)']);
};

// ---------------------------------------------------------------- Mundo de cubos: baldosas de 32 px con textura de píxeles, senderos de tierra, playas y claros de hierba alta
const svCb = (i, j) => { const x = i * 32, y = j * 32, n = svF(x, y, 0.0041, 0.0052, 1.1) + 0.5 * svF(x, y, 0.0117, 0.0091, 3.3), p = Math.abs(y - WORLD.h * 0.5 - 150 * Math.sin(x * 0.0036) - 90) < 44 || Math.abs(x - WORLD.w * 0.36 - 130 * Math.sin(y * 0.0041)) < 42; return p ? 3 : n > 0.86 ? 2 : n < -0.55 ? 1 : 0; };   // 0 hierba, 1 hierba oscura, 2 arena, 3 sendero
SU.cubos = (g, B) => {
  const T = 32, X = 4, PAL = [['#6aa544', '#77b54e', '#5c9539', '#86c45a'], ['#4d8a3a', '#589a43', '#41782f', '#67ab4e'], ['#dccb8e', '#e8d9a2', '#cbb878', '#f1e6b9'], ['#96703f', '#a67f4b', '#83602f', '#b58f5a']];
  for (let i = Math.floor(B.x0 / T); i * T < B.x1; i++) for (let j = Math.floor(B.y0 / T); j * T < B.y1; j++) {
    const k = svCb(i, j), P9 = PAL[k], x = i * T, y = j * T; g.fillStyle = P9[ooH(i, j, 1) < 0.5 ? 0 : 1]; g.fillRect(x, y, T, T);
    for (let q = 0; q < 15; q++) { g.fillStyle = P9[1 + Math.floor(ooH(i, j, 10 + q) * 3)]; g.fillRect(x + Math.floor(ooH(i, j, 40 + q) * 8) * X, y + Math.floor(ooH(i, j, 70 + q) * 8) * X, X * (1 + Math.floor(ooH(i, j, 100 + q) * 2)) % (T + 1), X); }
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, y, T, 1.5); g.fillRect(x, y, 1.5, T); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(x, y + T - 1.5, T, 1.5); g.fillRect(x + T - 1.5, y, 1.5, T);
    if (k >= 2) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (svCb(i + dx, j + dy) < 2) {   // borde: la hierba queda un poco por encima y hace sombra
      for (let q = 0; q < 8; q++) { const L = X * (1 + Math.floor(ooH(i * 3 + dx, j * 3 + dy, 200 + q) * 2)); g.fillStyle = PAL[0][q % 3]; if (dx) g.fillRect(dx < 0 ? x : x + T - L, y + q * X, L, X); else g.fillRect(x + q * X, dy < 0 ? y : y + T - L, X, L); g.fillStyle = 'rgba(40,24,6,.34)'; if (dx < 0) g.fillRect(x + L, y + q * X, X, X); else if (dy < 0) g.fillRect(x + q * X, y + L, X, X); } }
    const h = ooH(i, j, 5);
    if (k < 2 && h < (k ? 0.34 : 0.13)) for (let q = 0; q < 7; q++) { const px = x + 2 + q * X, L = X * (2 + Math.floor(ooH(i, j, 130 + q) * 4)); g.fillStyle = q % 2 ? '#9ad466' : '#3c7529'; g.fillRect(px, y + 28 - L, X * 0.75, L); }   // hierba alta
    else if (k < 2 && h > 0.955) { const c = ['#e2443b', '#f3d13b', '#f5f5f5', '#5c8df0'][Math.floor(ooH(i, j, 6) * 4)]; g.fillStyle = 'rgba(20,50,10,.35)'; g.fillRect(x + 10, y + 14, 16, 12); g.fillStyle = '#3c7529'; g.fillRect(x + 14, y + 16, 4, 10); g.fillStyle = c; g.fillRect(x + 8, y + 8, 16, 4); g.fillRect(x + 12, y + 4, 8, 12); g.fillStyle = c === '#f3d13b' ? '#c96a1e' : '#ffe27a'; g.fillRect(x + 14, y + 8, 4, 4); }
    else if (k === 3 && h < 0.16) { g.fillStyle = 'rgba(50,30,10,.4)'; g.fillRect(x + 10, y + 14, 14, 10); g.fillStyle = '#8f9196'; g.fillRect(x + 8, y + 10, 14, 10); g.fillStyle = '#b6b8bd'; g.fillRect(x + 8, y + 10, 10, 4); }
    else if (k === 2 && h < 0.07) { g.fillStyle = 'rgba(80,60,20,.35)'; g.fillRect(x + 8, y + 8, 22, 22); g.fillStyle = '#3f8a3a'; g.fillRect(x + 6, y + 6, 20, 20); g.fillStyle = '#62b254'; g.fillRect(x + 10, y + 10, 12, 12); g.fillStyle = '#1f4f1d'; for (const [a, b] of [[6, 6], [22, 6], [6, 22], [22, 22], [14, 14]]) g.fillRect(x + a, y + b, 4, 4); }   // cactus desde arriba
  }
  suBlobs(g, B, 260, ['20,50,14', '236,250,180'], 0.2, 110, 220, 2);
};
