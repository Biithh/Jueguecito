'use strict';
// =============================================================== Suelos del pantano y del laberinto amarillo, y el paisaje que pasa junto al tren
// Pantano y laberinto usan el sistema de 135-suelos.js (SU[mapa]). trLand y trTrack los llama drawMapFloor (12-dibujo.js) con el tren. Prefijo: tr
BIOMES.pantano.dark = 0.3; BIOMES.laberinto.dark = 0.34; BIOMES.shibuya.grade = 'rgba(120,80,220,.22)';

// ---------------------------------------------------------------- Pantano: orillas de barro y musgo entre charcas verdes poco hondas, con nenúfares y raíces
const trWet = (x, y) => { const f = (a, b, c) => Math.sin(x * a + c) * Math.cos(y * b - c * 1.7); const dx = x - WORLD.w / 2 - 20, dy = y - WORLD.h / 2 + 10; return f(0.0042, 0.0049, 1.3) + 0.55 * f(0.0091, 0.0079, 4.1) + 0.25 * f(0.021, 0.024, 2.2) - 1.5 * Math.exp(-(dx * dx + dy * dy * 1.4) / 34000); };   // > 0.42: agua
// ondas de quien pisa el agua: un cerco alrededor del cuerpo y anillos que se quedan atrás
const TR_RIP = [];
function trRipples(cx, cy) {
  const low = OPT.fx === 'bajo', t = game.t, g = ctx, N = low ? 20 : 70;
  g.save(); g.lineCap = 'round';
  const one = q => {
    if (q.dead || q.flight || q.jump || q.hp <= 0) return; const x = q.x - cx, y = q.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40 || trWet(q.x, q.y) < 0.43) return;
    const r = (q.r || 14) * 1.15, mv = Math.abs(q.x - (q._rpX || 0)) + Math.abs(q.y - (q._rpY || 0));
    if (mv > r * 1.3 || t - (q._rpT || -9) > 1.1 || t < (q._rpT || 0)) { q._rpX = q.x; q._rpY = q.y; q._rpT = t; TR_RIP.push([q.x, q.y, t, r]); if (TR_RIP.length > N) TR_RIP.shift(); }
    g.fillStyle = 'rgba(8,40,36,.38)'; g.beginPath(); g.arc(x, y, r * 1.18, 0, TAU); g.fill(); g.strokeStyle = 'rgba(205,250,226,.5)'; g.lineWidth = 1.8; for (let k = 0; k < 3; k++) { const a = k * 2.1 + t * 0.7; g.beginPath(); g.arc(x, y, r * (1.2 + 0.05 * Math.sin(t * 4 + k)), a, a + 1.35); g.stroke(); }
  };
  for (const Q of players) one(Q); if (!low) for (const e of enemies) if (e.type !== 'fantasma' && e.type !== 'murcielago') one(e);
  for (let i = TR_RIP.length - 1; i >= 0; i--) { const q = TR_RIP[i], f = (t - q[2]) / 1.25; if (f > 1 || f < 0) { TR_RIP.splice(i, 1); continue; } g.strokeStyle = `rgba(205,250,226,${0.42 * (1 - f)})`; g.lineWidth = 2.2 * (1 - f) + 0.5; g.beginPath(); g.arc(q[0] - cx, q[1] - cy, q[3] * (1 + f * 1.7), 0, TAU); g.stroke(); if (f < 0.6) { g.beginPath(); g.arc(q[0] - cx, q[1] - cy, q[3] * (0.8 + f * 1.1), 0, TAU); g.stroke(); } }
  g.restore();
}
SU.pantano = (g, B) => {
  const S = 16, W0 = 0.42, dry = (x, y) => trWet(x, y) < W0 - 0.16;
  suGrass(g, B, { base: '#46582f', blobs: ['30,48,28', '92,108,52', '58,62,34'], ba: 0.6, hi: ['128,144,70', '34,58,40'], ha: 0.35, d: 23, tufts: ['#33502b', '#6f8a3e', '#2a4428', '#8ea34c', '#54733a'], ok: dry });
  const nx = Math.ceil((B.x1 - B.x0) / S) + 2, ny = Math.ceil((B.y1 - B.y0) / S) + 2, ox = Math.floor(B.x0 / S) * S, oy = Math.floor(B.y0 / S) * S, V = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push(trWet(ox + i * S, oy + j * S));
  const area = lv => {   // contorno suave (marching squares) de todo lo que pasa de lv
    g.beginPath(); const at = (i, j) => V[j * (nx + 1) + i];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(q => at(q[0], q[1]) - lv); if (v.every(q => q <= 0)) continue; const P9 = [];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4], va = v[k], vb = v[(k + 1) % 4]; if (va > 0) P9.push(a); if (va > 0 !== vb > 0) { const f = va / (va - vb); P9.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } }
      P9.forEach((q, k) => { const x = ox + q[0] * S, y = oy + q[1] * S; if (k) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath();
    }
  };
  for (const [lv, c] of [[W0 - 0.13, '#4f4428'], [W0 - 0.06, '#3c331e'], [W0 - 0.015, '#8b8a55'], [W0, '#1f5048'], [W0 + 0.09, '#1b655a'], [W0 + 0.24, '#175349'], [W0 + 0.48, '#123f3b']]) { area(lv); g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = 1; g.stroke(); }
  suCells(B, 30, 10, (x, y, h) => { const v = trWet(x, y) - W0; if (v < 0 && v > -0.13 && h(3) < 0.8) { g.fillStyle = h(4) < 0.5 ? 'rgba(28,20,8,.35)' : 'rgba(150,130,84,.35)'; g.beginPath(); g.ellipse(x, y, 3 + h(5) * 7, 2 + h(6) * 3.5, h(7) * 3, 0, TAU); g.fill(); } }, 2);
  suCells(B, 46, 26, (x, y, h) => { if (trWet(x, y) < W0 + 0.08) return; g.strokeStyle = `rgba(190,240,210,${0.08 + h(3) * 0.14})`; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, 9 + h(4) * 13, 3.4 + h(5), 5.2 + h(5)); g.stroke(); }, 3);
  suCells(B, 78, 30, (x, y, h) => { if (trWet(x, y) < W0 + 0.05 || h(3) > 0.62) return; const n = 1 + Math.floor(h(4) * 4); for (let k = 0; k < n; k++) { const px = x + (h(10 + k) - 0.5) * 46, py = y + (h(20 + k) - 0.5) * 40, r = 5 + h(30 + k) * 7, a = h(40 + k) * TAU; if (trWet(px, py) < W0 + 0.03) continue; g.fillStyle = 'rgba(4,24,20,.4)'; g.beginPath(); g.arc(px + 2, py + 3, r, 0, TAU); g.fill(); g.fillStyle = k % 2 ? '#4f9a3f' : '#6cb24a'; g.beginPath(); g.moveTo(px, py); g.arc(px, py, r, a, a + TAU - 0.7); g.closePath(); g.fill(); g.strokeStyle = 'rgba(20,60,24,.5)'; g.lineWidth = 1; g.stroke(); g.strokeStyle = 'rgba(210,240,150,.4)'; g.beginPath(); for (let q = 0; q < 4; q++) { const b = a + 0.6 + q * 1.4; g.moveTo(px, py); g.lineTo(px + Math.cos(b) * r * 0.75, py + Math.sin(b) * r * 0.75); } g.stroke(); if (h(50 + k) < 0.3) { for (let q = 0; q < 6; q++) { const b = q * TAU / 6; g.fillStyle = '#f5b8dc'; g.beginPath(); g.ellipse(px + Math.cos(b) * 3, py + Math.sin(b) * 3, 3, 1.8, b, 0, TAU); g.fill(); } g.fillStyle = '#fde68a'; g.beginPath(); g.arc(px, py, 1.7, 0, TAU); g.fill(); } } }, 4);   // nenúfares
  suCells(B, 40, 16, (x, y, h) => { const v = trWet(x, y) - W0; if (v > 0.02 || v < -0.1 || h(3) > 0.55) return; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (h(10 + k) - 0.5) * 1.1, L = 10 + h(20 + k) * 9, bx = x + (k - 2) * 3; g.strokeStyle = k % 2 ? '#7f9a3e' : '#4d6b2c'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); if (h(30 + k) < 0.4) { g.fillStyle = '#6b3f1c'; g.beginPath(); g.ellipse(bx + Math.cos(a) * L, y + Math.sin(a) * L, 1.8, 4.2, a + Math.PI / 2, 0, TAU); g.fill(); } } }, 5);   // juncos de la orilla
  suCells(B, 210, 60, (x, y, h) => { if (h(3) > 0.5 || !dry(x, y)) return; for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + h(4) * 3, L = 26 + h(10 + k) * 26; for (const [w, c, o] of [[7, 'rgba(10,14,6,.35)', 3], [5, '#4b3a22', 0], [1.6, '#7d6640', -1]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + Math.cos(a + 0.5) * L * 0.5, y + Math.sin(a + 0.5) * L * 0.5 + o, x + Math.cos(a) * L, y + Math.sin(a) * L + o); g.stroke(); } } g.lineCap = 'butt'; }, 6);   // raíces
  suFlowers(g, B, 200, [['#c4b5fd', '#fde68a'], ['#fde68a', '#a16207']], dry, 0.35); suPebbles(g, B, 130, ['#6d7258', '#5a6048'], dry, 3, 8, 0.4);
};

// ---------------------------------------------------------------- Laberinto amarillo: moqueta parda con rombos, bien distinta de las paredes; cercos de humedad con borde y zócalo de luz
SU.laberinto = (g, B) => {
  suFill(g, B, '#75632f'); const S = 40;
  for (let i = Math.floor(B.x0 / S) - 1; i * S < B.x1 + S; i++) for (let j = Math.floor(B.y0 / S) - 1; j * S < B.y1 + S; j++) {
    const x = i * S, y = j * S, d = (cx, cy, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r, cy); g.closePath(); g.fill(); };
    d(x + 20, y + 20, 19, (i + j) % 2 ? '#7f6c35' : '#6c5b2a'); d(x + 20, y + 20, 12, (i + j) % 2 ? '#64532a' : '#8b773c'); d(x + 20, y + 20, 5, '#a8924e'); d(x, y, 5, '#554622');
  }
  suSpeck(g, B, 34, ['rgba(40,30,10,.25)', 'rgba(230,210,140,.16)', 'rgba(40,30,10,.18)']); suBlobs(g, B, 300, ['52,42,16', '150,132,70'], 0.35, 120, 230, 1);
  suCells(B, 520, 110, (x, y, h) => { if (h(3) > 0.5) return; const n = 26, R = 40 + h(4) * 34; const P9 = () => { g.beginPath(); for (let k = 0; k <= n; k++) { const a = k * TAU / n, r = R * (0.8 + 0.2 * Math.sin(a * 3 + h(5) * 6) + 0.1 * Math.sin(a * 7 + h(6) * 6)); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } g.closePath(); }; P9(); g.fillStyle = 'rgba(44,34,10,.26)'; g.fill(); g.strokeStyle = 'rgba(38,28,8,.38)'; g.lineWidth = 3; g.stroke(); g.save(); g.translate(x, y); g.scale(0.72, 0.72); g.translate(-x, -y); P9(); g.restore(); g.strokeStyle = 'rgba(38,28,8,.2)'; g.lineWidth = 2; g.stroke(); }, 3);   // cercos de humedad
  suCells(B, 560, 60, (x, y, h) => { if (h(3) > 0.4) return; g.save(); g.translate(x, y); g.rotate(h(4) * TAU); for (let k = 0; k < 3; k++) { g.rotate(0.5); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(k * 14 - 8, 3, 20, 26); g.fillStyle = '#f0ead0'; g.fillRect(k * 14 - 10, 0, 20, 26); g.fillStyle = 'rgba(60,55,40,.5)'; for (let q = 4; q < 22; q += 4) g.fillRect(k * 14 - 7, q, 14, 1.2); } g.restore(); }, 6);   // papeles
};

// ---------------------------------------------------------------- Tren: campos de cultivo, setos y arboledas pre-dibujados que pasan a toda velocidad, y vías con balasto
const TR_W = 1280, TR_H = 1600;
const trLandSpr = () => rkSpr('trland', 640, (g, Sz) => { g.canvas.height = 800; g.scale(0.5, 0.5); let sd = 77; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, wrap = (x, y, r, fn) => { for (const a of [-TR_W, 0, TR_W]) for (const b of [-TR_H, 0, TR_H]) if (x + a > -r && x + a < TR_W + r && y + b > -r && y + b < TR_H + r) { g.save(); g.translate(x + a, y + b); fn(); g.restore(); } };
  g.fillStyle = '#5d8c3a'; g.fillRect(0, 0, TR_W, TR_H);
  const F = [['#c9a94b', '#b4933a'], ['#7ea544', '#6b9338'], ['#96713f', '#83602f'], ['#8fb552', '#7da345'], ['#d8bd62', '#c6a84e'], ['#5b8a3a', '#4c7a30']];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const w = 320, h = 400, x = i * w, y = j * h, f = F[(i * 5 + j * 3 + (i & j)) % 6], v = (i + j) % 2; g.fillStyle = f[0]; g.fillRect(x + 9, y + 9, w - 18, h - 18); g.fillStyle = f[1]; if (v) for (let k = 18; k < w - 18; k += 16) g.fillRect(x + k, y + 9, 7, h - 18); else for (let k = 18; k < h - 18; k += 16) g.fillRect(x + 9, y + k, w - 18, 7); g.strokeStyle = 'rgba(40,60,20,.35)'; g.lineWidth = 3; g.strokeRect(x + 9, y + 9, w - 18, h - 18); }
  for (let k = 0; k < 190; k++) { const v = rn() < 0.5, i = Math.floor(rn() * 4), x = v ? i * 320 + (rn() - 0.5) * 8 : rn() * TR_W, y = v ? rn() * TR_H : i * 400 + (rn() - 0.5) * 8, r = 10 + rn() * 9; wrap(x, y, 40, () => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(4, 6, r, 0, TAU); g.fill(); g.fillStyle = k % 2 ? '#3a6d30' : '#467c38'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(190,225,120,.35)'; g.beginPath(); g.arc(-r * 0.3, -r * 0.3, r * 0.45, 0, TAU); g.fill(); }); }   // setos
  for (let k = 0; k < 24; k++) { const x = rn() * TR_W, y = rn() * TR_H, R = 26 + rn() * 20, c = [['#2f6b34', '#4d9145', '#79b85a'], ['#3b6a2a', '#5f963c', '#9cc257'], ['#8a5a22', '#c07f2e', '#e8b04e']][k % 7 === 6 ? 2 : k % 2], a0 = rn() * 6; wrap(x, y, 90, () => { g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(12, 16, R * 1.1, R, 0, 0, TAU); g.fill(); for (const [q, d, s] of [[c[0], 0.62, 0.62], [c[1], 0.42, 0.52], [c[2], 0.2, 0.3]]) { g.fillStyle = q; for (let m = 0; m < 7; m++) { const a = a0 + m * TAU / 7; g.beginPath(); g.arc(Math.cos(a) * R * d - (s < 0.6 ? R * 0.12 : 0), Math.sin(a) * R * d - (s < 0.6 ? R * 0.14 : 0), R * s * (m % 2 ? 1 : 0.86), 0, TAU); g.fill(); } } }); }   // árboles
  for (const [x, y, c] of [[250, 330, '#b4472f'], [930, 1120, '#5a6b86']]) wrap(x, y, 110, () => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-42, -26, 110, 78); g.fillStyle = c; g.fillRect(-54, -36, 108, 36); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(-54, 0, 108, 36); g.fillStyle = c; g.globalAlpha = 0.75; g.fillRect(-54, 0, 108, 36); g.globalAlpha = 1; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let k = -48; k < 54; k += 12) { g.beginPath(); g.moveTo(k, -36); g.lineTo(k, 36); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-54, -2, 108, 4); });   // granjas
});
function trLand(cx, cy, off) { const s = trLandSpr(), o = off % TR_H; for (let x = Math.floor(cx / TR_W) * TR_W; x < cx + VW; x += TR_W) for (let y = Math.floor((cy - o) / TR_H) * TR_H + o; y < cy + VH; y += TR_H) ctx.drawImage(s, x, y, TR_W, TR_H + 1); }
function trTrack(xa, xb, cy, so) {   // balasto, traviesas de hormigón y raíles con brillo; so: desplazamiento (se repite cada 50 px)
  const w = xb - xa, s = rkSpr('trtrk' + w, 512, (g, Sz) => { g.canvas.width = w; g.canvas.height = 200; let sd = 5; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; g.fillStyle = '#6d665e'; g.fillRect(0, 0, w, 200);
    for (let k = 0; k < w * 7; k++) { g.fillStyle = ['#8a8279', '#59534c', '#9b948a', '#4b463f'][k % 4]; const x = rn() * w, y = rn() * 200, r = 1.4 + rn() * 2.2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    for (const [x, d] of [[0, 1], [w, -1]]) { const q = g.createLinearGradient(x, 0, x + 26 * d, 0); q.addColorStop(0, 'rgba(60,80,35,.85)'); q.addColorStop(1, 'rgba(60,80,35,0)'); g.fillStyle = q; g.fillRect(d > 0 ? 0 : w - 26, 0, 26, 200); }
    for (let y = 18; y < 200; y += 50) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(18, y + 4, w - 36, 15); g.fillStyle = '#a49b8e'; g.fillRect(18, y, w - 36, 14); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(18, y, w - 36, 2.5); g.fillStyle = '#5f574d'; for (const x of [34, w - 50]) { g.fillRect(x, y + 3, 16, 8); } }
    for (const x of [42, w - 42]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 1, 0, 9, 200); g.fillStyle = '#7b8794'; g.fillRect(x - 4, 0, 8, 200); g.fillStyle = '#eef3f8'; g.fillRect(x - 1.5, 0, 3, 200); } });
  for (let y = Math.floor(cy / 200) * 200 - 200 + so; y < cy + VH; y += 200) ctx.drawImage(s, xa, y, w, 201);
}
const trFloors = {};
function trWagon(k, x, y, W, h) {   // suelo de un vagón, pre-dibujado: linóleo, moqueta, madera o chapa según el vagón
  const key = k + Math.round(h); if (!trFloors[key]) { const c = document.createElement('canvas'), q = 0.75; c.width = W * q; c.height = h * q; const g = c.getContext('2d'); g.scale(q, q); let sd = 9; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, F = (a, x1, y1, w1, h1) => { g.fillStyle = a; g.fillRect(x1, y1, w1, h1); };
    if (k === 'cafeteria') { for (let a = 0; a < W; a += 40) for (let b = 0; b < h; b += 40) { F((a + b) / 40 % 2 ? '#a3978a' : '#876f62', a, b, 40, 40); F('rgba(255,255,255,.14)', a, b, 40, 2); F('rgba(0,0,0,.14)', a, b + 38, 40, 2); } }
    else if (k === 'equipaje') { for (let a = 0; a < W; a += 30) { let b = -rn() * 120; while (b < h) { const L = 90 + rn() * 120; F(['#7a5a3a', '#86643f', '#6f5033', '#7f5e3c'][Math.floor(rn() * 4)], a, b, 30, L); F('rgba(255,230,180,.13)', a, b, 2, L); F('rgba(0,0,0,.4)', a + 28.5, b, 1.5, L); F('rgba(0,0,0,.4)', a, b + L - 1.5, 30, 1.5); F('rgba(0,0,0,.45)', a + 6, b + 5, 3, 3); F('rgba(0,0,0,.45)', a + 21, b + 5, 3, 3); b += L; } } }
    else if (k === 'loco') { F('#2c3648', 0, 0, W, h); for (let a = 8; a < W; a += 22) for (let b = 8; b < h; b += 22) { g.save(); g.translate(a, b); g.rotate((a + b) / 22 % 2 ? 0.8 : -0.8); F('#48566e', -6, -1.6, 12, 3.2); g.restore(); } }
    else { F('#47546b', 0, 0, W, h); for (let n = 0; n < W * h / 300; n++) F(n % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.14)', rn() * W, rn() * h, 2, 2); const m = W / 2; F('#8d2f38', m - 140, 0, 280, h); F('#a83e46', m - 128, 0, 256, h); g.strokeStyle = '#e0b04c'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(m + s * 118, 0); g.lineTo(m + s * 118, h); g.stroke(); } g.fillStyle = 'rgba(224,176,76,.45)'; for (let b = 30; b < h; b += 60) for (const a of [-60, 0, 60]) { const r = a ? 8 : 13; g.beginPath(); g.moveTo(m + a, b - r); g.lineTo(m + a + r, b); g.lineTo(m + a, b + r); g.lineTo(m + a - r, b); g.closePath(); g.fill(); } }   // moqueta granate con ribete dorado
    for (const [a, b] of [[0, 30], [W, W - 30]]) { const l = g.createLinearGradient(a, 0, b, 0); l.addColorStop(0, 'rgba(0,0,0,.42)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(Math.min(a, b), 0, 30, h); } const l = g.createLinearGradient(0, 0, 0, 34); l.addColorStop(0, 'rgba(0,0,0,.42)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, W, 34); trFloors[key] = c; }
  ctx.drawImage(trFloors[key], x, y, W, h);
}
