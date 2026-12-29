'use strict';
// =============================================================== La base «Cruce de multiversos»: lo que vive encima de la foto (prefijo mv)
// La foto, las colisiones, los faroles y las copas salen de beta/arte/multiverso.py (multiverso-datos.js). ciudadela.js es el motor de la base; aquí va lo de cada mundo.
const MV = {};
const mvSol = (g, rgb, x, y, r, a) => { g.globalAlpha = a; g.drawImage(cdSoft(rgb), x - r, y - r, r * 2, r * 2); };
// ---------------------------------------------------------------- el cielo: mar de nubes, grietas abiertas y cosas de otros mundos que salen por ellas
const MV_PZ = [   // [celda, x, y, escala, profundidad, giro por segundo]
  [0, -262, 392, 0.9, 0.94, 0], [1, 2960, 560, 1.1, 0.7, 0], [2, 1330, -205, 0.8, 0.84, 0.12], [3, 2850, 1180, 0.9, 0.9, 0], [4, -250, 1310, 0.86, 0.88, 0.03], [5, 560, 1925, 1, 0.9, 0], [6, 1900, -215, 0.9, 0.86, 0], [7, 0, 0, 0.7, 0.9, 0],
  [9, 2130, 1915, 0.95, 0.92, 0], [10, 0, 0, 0.62, 0.9, 0.35], [11, 1330, 1915, 0.7, 0.84, 0.5]];
const MV_GC = [[560, -190, 150, -0.35, 1], [2880, 860, 170, 1.25, 2], [980, 1905, 165, 0.12, 3], [-275, 640, 130, 1.7, 4]];   // grietas del cielo: [x, y, medio largo, giro, semilla]
function mvPieza(g, i, x, y, k, a) { const im = artGet('vacio-piezas'); if (!im) return; const K = im.naturalWidth / 1040, u = (i % 4) * 260, v = Math.floor(i / 4) * 260, z = 260 * k; g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(im, u * K, v * K, 260 * K, 260 * K, -z / 2, -z / 2, z, z); g.restore(); }
function mvRotura(R, s) {   // grieta de cristal de luz: se dibuja una vez y se guarda
  return rkSpr('mvrot' + s, R * 2.7, (g, S) => {
    g.translate(S / 2, S / 2); g.lineJoin = 'miter'; g.miterLimit = 6; const n = 13, A = [], B = [], C = [], P = [];
    for (let i = 0; i <= n; i++) { const f = i / n * 2 - 1, c = (srnd(i, 1300 + s) - 0.5) * R * 0.2 * (1 - f * f), w = R * 0.25 * (1 - Math.abs(f) ** 1.5) * (0.55 + srnd(i, 1310 + s) * 0.75); A.push([f * R, c - w]); B.push([f * R, c + w * (0.7 + srnd(i, 1320 + s) * 0.5)]); if (i && i < n && srnd(i, 1330 + s) > 0.35) { const q = srnd(i, 1340 + s) > 0.5 ? 1 : -1, l = R * (0.16 + srnd(i, 1350 + s) * 0.3), y = q > 0 ? B[i][1] : A[i][1]; C.push([f * R, y, f * R + (srnd(i, 1360 + s) - 0.5) * l * 1.3, y + q * l, R * 0.028]); } }
    const boca = () => { g.beginPath(); A.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); [...B].reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); }, puas = () => { g.beginPath(); for (const [x, y, u, v, w] of C) { g.moveTo(x - w, y); g.lineTo(u, v); g.lineTo(x + w, y); g.closePath(); } };
    g.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { const f = i / 4 - 1, r = R * (0.5 - 0.22 * Math.abs(f)); g.drawImage(cdSoft('120,150,255'), f * R * 0.82 - r, -r, r * 2, r * 2); } g.globalAlpha = 1;
    for (const [c, w] of [['#7a4dff', R * 0.085], ['#59c8ff', R * 0.052], ['#ffffff', R * 0.026]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; boca(); g.stroke(); puas(); g.stroke(); g.fill(); }
    g.save(); boca(); g.clip(); const q = g.createRadialGradient(0, 0, 2, 0, 0, R); q.addColorStop(0, '#5a2fd0'); q.addColorStop(0.45, '#2a1a9c'); q.addColorStop(1, '#130c52'); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { const r = R * (0.07 + srnd(i, 1370 + s) * 0.13); g.globalAlpha = 0.4; g.drawImage(cdSoft(i % 3 ? '90,140,255' : '255,110,230'), (srnd(i, 1380 + s) * 2 - 1) * R * 0.85 - r, (srnd(i, 1390 + s) - 0.5) * R * 0.4 - r, r * 2, r * 2); } g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { g.globalAlpha = 0.4 + srnd(i, 1400 + s) * 0.6; g.beginPath(); g.arc((srnd(i, 1410 + s) * 2 - 1) * R * 0.9, (srnd(i, 1420 + s) - 0.5) * R * 0.5, 0.6 + srnd(i, 1430 + s) * 1.2, 0, TAU); g.fill(); } g.restore();
    g.globalAlpha = 1; g.strokeStyle = '#eafaff'; g.lineWidth = Math.max(1, R * 0.012); boca(); g.stroke();
  });
}
function mvEsquirla(g, x, y, r, a, i) { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(a * 1.7 + i))); g.beginPath(); g.moveTo(-r, r * 0.5); g.lineTo(r * 0.2, -r); g.lineTo(r, r * 0.6); g.closePath(); g.fillStyle = ['#8fe4ff', '#b7a0ff', '#e9fbff', '#7f9bff'][i % 4]; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke(); g.restore(); }
function mvGrietaCielo(g, x, y, R, a, s, t, low) {
  const p = 1 + 0.035 * Math.sin(t * 1.9 + s * 2), S = mvRotura(R, s), z = R * 2.7; g.save(); g.translate(x, y); g.rotate(a); g.save(); g.scale(p, p * (1 + 0.05 * Math.sin(t * 3.1 + s))); g.drawImage(S, -z / 2, -z / 2, z, z); g.restore();
  g.globalCompositeOperation = 'lighter'; if (Math.sin(t * 2.3 + s * 5) > 0.93) { g.globalAlpha = 0.5; g.drawImage(cdSoft('190,220,255'), -R, -R * 0.6, R * 2, R * 1.2); } g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < (low ? 5 : 13); i++) { const f = (t * (0.05 + srnd(i, 1440 + s) * 0.05) + srnd(i, 1450 + s)) % 1, b = srnd(i, 1460 + s) * TAU, d = R * (0.25 + f * 0.85); g.globalAlpha = 0.95 * Math.sin(Math.PI * f); mvEsquirla(g, Math.cos(b) * d, Math.sin(b) * d * 0.62, 3 + srnd(i, 1470 + s) * 7, t * (0.5 + srnd(i, 1480 + s)) + i, i); }
  g.restore(); g.globalAlpha = 1;
}
function mvCielo(g, cx, cy, t) {
  if (cx > 10 && cy > 10 && cx + VW < WORLD.w - 10 && cy + VH < WORLD.h - 10) return; const mx = cx + VW / 2, my = cy + VH / 2, low = cdLow(), pon = (x, y, par) => [(x - mx) * par + VW / 2, (y - my) * par + VH / 2];
  for (const [x, y, R, a, s] of MV_GC) { const [X, Y] = pon(x, y, 0.86); if (X > -R * 1.3 && Y > -R * 1.3 && X < VW + R * 1.3 && Y < VH + R * 1.3) mvGrietaCielo(g, X, Y, R, a, s, t, low); }
  for (const [n, [i, x0, y0, k, par, gi]] of MV_PZ.entries()) {
    let x = x0, y = y0, a = gi * t; if (i === 7) { const u = (t * 26 + 500) % 4200; x = u - 700; y = -190 + Math.sin(t * 0.4) * 24; a = Math.PI / 2 + Math.cos(t * 0.4) * 0.1; } if (i === 10) { const u = (t * 20) % 4000; x = 3300 - u; y = 1890 + Math.sin(t * 0.7) * 26; a = t * 1.3; } if (i === 2) a = Math.sin(t * 0.7) * 0.2;
    const [x1, y1] = pon(x, y, par), X = x1 + Math.sin(t * 0.21 + n * 2) * 7, Y = y1 + Math.sin(t * 0.5 + n * 1.7) * 7, R = 185 * k; if (X < -R || Y < -R || X > VW + R || Y > VH + R) continue;
    if (i === 7) { g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 9; j++) mvSol(g, j < 3 ? '255,220,140' : '255,120,50', X - 74 - j * 15, Y + Math.sin(t * 20 + j) * 2, 22 - j * 1.6, 0.7 * (1 - j / 9)); g.restore(); g.globalAlpha = 1; }
    if (i === 2) { g.save(); g.globalCompositeOperation = 'lighter'; mvSol(g, '125,255,120', X, Y, 120, 0.35 + 0.15 * Math.sin(t * 3)); g.restore(); g.globalAlpha = 1; }
    mvPieza(g, i, X, Y, k, a);
  }
}
let mvPat = null;
function mvNubes(g, cx, cy, t) {   // mar de nubes: dos capas a distinta velocidad, solo en la franja que asoma por fuera de la isla
  const x0 = clamp(12 - cx, 0, VW), y0 = clamp(12 - cy, 0, VH), x1 = clamp(WORLD.w - 12 - cx, 0, VW), y1 = clamp(WORLD.h - 12 - cy, 0, VH), R = [];
  if (y0 > 0) R.push([0, 0, VW, y0]); if (y1 < VH) R.push([0, y1, VW, VH - y1]); if (x0 > 0) R.push([0, y0, x0, y1 - y0]); if (x1 < VW) R.push([x1, y0, VW - x1, y1 - y0]);
  if (!R.length) return; g.fillStyle = '#7fa3d8'; for (const [x, y, w, h] of R) g.fillRect(x, y, w, h);
  const n = artGet('nubes'); if (n && !mvPat) mvPat = g.createPattern(n, 'repeat'); if (!mvPat) return;
  for (const [s, par, v, al] of cdLow() ? [[1.5, 0.6, 9, 1]] : [[2.3, 0.4, 6, 0.6], [1.25, 0.68, 15, 0.95]]) { const ox = -cx * par - t * v, oy = -cy * par - t * v * 0.35; g.save(); g.globalAlpha = al; g.translate(ox, oy); g.scale(s, s); g.fillStyle = mvPat; for (const [x, y, w, h] of R) g.fillRect((x - ox) / s, (y - oy) / s, w / s, h / s); g.restore(); }
}
// ---------------------------------------------------------------- lo que cae por el borde: agua del estanque y del muelle, chocolate y lava
const MV_CAE = [['#ffffff', '#a9e6fb', '244,251,255', '240,250,255'], ['#c08a5a', '#6e3a1c', '196,150,116', '176,120,84'], ['#fff0a0', '#ff8a2c', '255,176,110', '255,150,60']];
function mvSalto(g, t, noc) {
  const low = cdLow(); for (const [cx, cy, ang, w0, tipo] of MV_DATA.cae) {
    if (!cdSee(cx, cy, 200)) continue; const [c1, c2, br, es] = MV_CAE[tipo], k = w0 / 23, L = 116, n = Math.min(3, Math.max(1, k)), X = f => -10 + L * (1 - (1 - f) ** 1.35), W = f => w0 * (0.92 + 0.4 * f + 0.45 * f * f), v0 = tipo ? 0.35 : 0.95;
    g.save(); g.translate(cx, cy); g.rotate(ang); g.lineCap = 'round'; if (tipo === 2) g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (low ? 16 : 42) * n; i++) { const v = v0 * (1 + srnd(i, 91) * 0.6), f = (t * v + srnd(i, 92)) % 1, u = srnd(i, 93) * 2 - 1, q = f * f * 0.55 + f * 0.45, e = Math.min(1, q + 0.05 + 0.13 * q); g.globalAlpha = (i % 4 ? 0.55 : 0.8) * Math.min(1, f * 7) * (1 - q) ** 0.8; g.strokeStyle = i % 3 ? c1 : c2; g.lineWidth = 1.3 + srnd(i, 94) * 2.6 + q; g.beginPath(); g.moveTo(X(q), u * W(q)); g.lineTo(X(e), u * W(e) + Math.sin(t * 5 + i) * q * 2); g.stroke(); }
    for (let i = 0; i < (low ? 5 : 13) * n; i++) { const f = (t * (0.13 + srnd(i, 95) * 0.07) + srnd(i, 789)) % 1, u = srnd(i, 790) * 2 - 1, z = 13 + f * 34; g.globalAlpha = (tipo ? 0.24 : 0.42) * Math.sin(Math.PI * f) ** 0.8 * (1 - 0.35 * noc); g.drawImage(cdSoft(br), L - 16 + f * 110 - z * 1.8, u * (w0 * 1.4 + f * 26) - z, z * 3.6, z * 2); }   // jirones que se lleva el viento
    for (let i = 0; i < (low ? 6 : 12) * n; i++) { const u = srnd(i, 781) * 2 - 1, f = (t * (0.5 + srnd(i, 782) * 0.3) * (tipo ? 0.5 : 1) + srnd(i, 783)) % 1, z = 13 + srnd(i, 784) * 12 + f * 12; g.globalAlpha = (tipo ? 0.4 : 0.66) * Math.sin(Math.PI * f) ** 0.7; g.drawImage(cdSoft(es), L * 0.76 + f * 34 - z, u * (w0 * 1.6 + f * 5) - z, z * 2, z * 2); }
    if (!low && !tipo) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.2 + 0.06 * Math.sin(t * 0.8)) * (1 - noc); if (g.globalAlpha > 0.01) g.drawImage(mvArco(), L * 0.78 - 95, -95, 190, 190); }
    if (tipo === 2) for (let i = 0; i < 9; i++) { const f = (t * 0.5 + i / 9) % 1; mvSol(g, '255,150,60', f * 130, (srnd(i, 1491) - 0.5) * 60 * (0.3 + f), 4 * (1 - f) + 1, 1 - f); }
    g.restore(); g.globalAlpha = 1;
  }
}
const mvArco = () => rkSpr('mvarco', 190, (g, S) => { g.lineWidth = 3.8; ['255,90,90', '255,190,80', '250,250,120', '110,240,140', '100,190,255', '190,130,255'].forEach((c, i) => { g.strokeStyle = `rgb(${c})`; for (let j = 0; j < 16; j++) { const a = -2.7 + j * 0.135; g.globalAlpha = Math.sin(Math.PI * (j + 0.5) / 16) ** 1.4; g.beginPath(); g.arc(S / 2, S / 2, 82 - i * 3.5, a, a + 0.137); g.stroke(); } }); });
function mvGrietas(g, t, low, noc) {   // las grietas del suelo laten: una luz las recorre y sueltan esquirlas
  for (const [i, [x0, y0, x1, y1, x2, y2]] of MV_DATA.grieta.entries()) {
    const l = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1); if (l < 40 || !cdSee(x1, y1, l * 0.6 + 40)) continue; const en = f => f < 0.5 ? [x0 + (x1 - x0) * f * 2, y0 + (y1 - y0) * f * 2] : [x1 + (x2 - x1) * (f * 2 - 1), y1 + (y2 - y1) * (f * 2 - 1)];
    g.save(); g.globalCompositeOperation = 'lighter'; const n = Math.max(2, Math.round(l / 46)); for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, [x, y] = en(f), q = 0.5 + 0.5 * Math.sin(t * 2.2 - f * l / 40 + i * 1.7); mvSol(g, k % 2 ? '90,120,255' : '110,215,255', x, y, 40, 0.16 + 0.3 * q + 0.12 * noc); }
    if (!low) { const f = (t * 60 / l + i * 0.37) % 1.8; if (f < 1) { const [x, y] = en(f); mvSol(g, '235,250,255', x, y, 26, 0.9 * Math.sin(Math.PI * f)); } } g.restore(); g.globalAlpha = 1;
    if (!low) for (let k = 0; k < Math.min(5, l / 55); k++) { const s = i * 7 + k, f = (t * (0.16 + srnd(s, 1501) * 0.12) + srnd(s, 1502)) % 1, [x, y] = en(srnd(s, 1503)); g.globalAlpha = Math.sin(Math.PI * f); mvEsquirla(g, x + (srnd(s, 1504) - 0.5) * 30 * (0.4 + f), y - f * 26, 2 + srnd(s, 1505) * 3.6, t * 1.5 + s, s); }
  }
  g.globalAlpha = 1;
}
// ---------------------------------------------------------------- a ras de suelo
const mvGal = () => rkSpr('mvgal', 340, (g, S) => { g.translate(S / 2, S / 2); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 260; i++) { const b = i % 2 * Math.PI, d = 16 + (i / 260) * 142, a = b + Math.log(d / 14) * 2.5 + (srnd(i, 1201) - 0.5) * 0.5, r = 5 + srnd(i, 1202) * 9; g.globalAlpha = 0.16 * (1 - d / 175); g.drawImage(cdSoft(i % 3 ? '255,190,240' : '170,210,255'), Math.cos(a) * d - r, Math.sin(a) * d - r, r * 2, r * 2); } for (let i = 0; i < 90; i++) { const a = srnd(i, 1203) * TAU, d = 20 + srnd(i, 1204) * 138; g.globalAlpha = 0.5 + srnd(i, 1205) * 0.5; g.fillStyle = '#fff'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 0.6 + srnd(i, 1206) * 1.1, 0, TAU); g.fill(); } });
function mvPlaza(g, t, low) {
  if (!cdSee(CD.x, CD.y, 330)) return; g.save(); g.globalCompositeOperation = 'lighter';
  g.save(); g.translate(CD.x, CD.y); g.rotate(-t * 0.16); g.globalAlpha = 0.55; g.drawImage(mvGal(), -170, -170); if (!low) { g.rotate(-t * 0.1); g.globalAlpha = 0.3; g.scale(0.7, 0.7); g.drawImage(mvGal(), -170, -170); } g.restore();
  mvSol(g, '255,226,180', CD.x, CD.y, 74, 0.5 + 0.1 * Math.sin(t * 1.7));
  for (let i = 0; i < (low ? 8 : 18); i++) { const f = (t * 0.2 + i / 18) % 1, a = i * 2.4 + f * 5, d = 165 * (1 - f); g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = '#fff6ff'; avStar(g, CD.x + Math.cos(a) * d, CD.y + Math.sin(a) * d, 5 * (1 - f * 0.5), t + i); g.fill(); }   // estrellas que caen al centro
  for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + i * TAU / 12, q = Math.max(0, Math.sin(t * 1.2 - i * TAU / 12)) ** 6; if (q > 0.02) mvSol(g, '255,240,190', CD.x + Math.cos(a) * 216, CD.y + Math.sin(a) * 216, 46, 0.6 * q); }   // los medallones se encienden por turnos
  for (let i = 0; i < (low ? 6 : 14); i++) { const a = srnd(i, 1211) * TAU + t * (0.5 + srnd(i, 1212) * 0.3), r = 266 + srnd(i, 1213) * 38; g.globalAlpha = 0.55 * (0.5 + 0.5 * Math.sin(t * 3 + i)); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 2; g.beginPath(); g.arc(CD.x, CD.y, r, a, a + 0.12); g.stroke(); }
  g.restore(); g.globalAlpha = 1;
  if (CD.q < 2) for (let i = 0; i < 2; i++) mvKart(g, i, t);
}
function mvKartEn(i, t) { const a = t * 0.62 + i * 0.5 + Math.sin(t * 0.31 + i * 2) * 0.22, r = 285 + (i ? -9 : 10) + 5 * Math.sin(t * 0.9 + i * 3); return [CD.x + Math.cos(a) * r, CD.y + Math.sin(a) * r, a + Math.PI / 2, a, r]; }
function mvKart(g, i, t) {   // dos karts que dan vueltas a la pista arcoíris; frenan si tienes los pies en medio
  const [x, y, h, a, r] = mvKartEn(i, t); if (!cdSee(x, y, 60)) return; g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 1; k < 8; k++) { const b = a - k * 0.032; mvSol(g, ['255,90,90', '255,190,80', '250,250,120', '110,240,140', '100,190,255', '150,130,255', '220,130,255'][(k + Math.floor(t * 12)) % 7], CD.x + Math.cos(b) * r, CD.y + Math.sin(b) * r, 15 - k, 0.7 * (1 - k / 8)); } g.restore(); g.globalAlpha = 1;
  g.fillStyle = 'rgba(20,8,50,.35)'; g.beginPath(); g.ellipse(x + 5, y + 6, 24, 15, h, 0, TAU); g.fill(); ftPiece(g, 'reino-piezas', 330 + i * 150, 700, 148, 100, x, y, 0.5, h);
}
function mvPortales(g, t, low) {   // lo que entra por el naranja sale por el azul
  if (!cdSee(1536, 116, 110)) return; const Pn = [[1482, 116, '255,150,40', -1], [1590, 116, '60,170,255', 1]];
  for (const [x, y, c, s] of Pn) { g.save(); g.beginPath(); g.ellipse(x, y, 20, 32, 0, 0, TAU); g.clip(); g.fillStyle = `rgba(${c},.25)`; g.fillRect(x - 22, y - 34, 44, 68); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(0.62, 1); g.lineCap = 'round'; for (let k = 0; k < (low ? 4 : 9); k++) { const f = ((t * 0.55 + k / 9) % 1 + 1) % 1, q = s > 0 ? f : 1 - f, a = k * 2.4 + t * 1.6 * s; g.globalAlpha = Math.sin(Math.PI * f) * 0.9; g.strokeStyle = `rgb(${c})`; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 4 + q * 30, a, a + 1.7); g.stroke(); } g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; mvSol(g, c, x, y, 62, 0.4 + 0.08 * Math.sin(t * 4)); g.restore(); }
  { const f = (t * 0.23) % 1, q = f < 0.5 ? f * 2 : f * 2 - 1, en = f < 0.5, x = en ? 1482 : 1590, z = en ? 1 - q : q, X = x + (en ? (1 - q) * 0 : 0), Y = 116 + (en ? (1 - q) * -0 : 0), d = en ? (1 - q) * 58 : q * 58; g.save(); g.globalAlpha = Math.min(1, z * 3); g.translate(X + (en ? -d * 0.2 : d * 0.2), Y + d); g.rotate(t * 3); g.scale(0.4 + 0.6 * z, 0.4 + 0.6 * z); g.fillStyle = '#8d96a2'; rrect(-10, -10, 20, 20, 3); g.fill(); g.fillStyle = '#dfe5ec'; for (const a of [-1, 1]) for (const b of [-1, 1]) { rrect(a * 6.5 - 4.5, b * 6.5 - 4.5, 9, 9, 2); g.fill(); } g.fillStyle = '#ff6fa8'; g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill(); g.restore(); }
  g.globalAlpha = 1;
}
const MV_FRASE = 'BIENVENIDO AL MULTIVERSO ELIGE TU BATALLA CORRE '.replace(/[^A-Z ]/g, '');
function mvMundos(g, t, low, noc) {
  const D = MV_DATA; mvGrietas(g, t, low, noc); mvSalto(g, t, noc);
  if (cdSee(200, 230, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.92 + i * Math.PI * 0.84 / 6, x = 240 + Math.cos(a) * 150, y = 256 + Math.sin(a) * 146, q = Math.max(0, Math.sin(t * 1.3 - i * 0.5)) ** 3; mvSol(g, '255,190,70', x, y, 40, 0.25 + 0.55 * q); } g.restore(); g.globalAlpha = 1; }   // las siete bolas laten
  for (const [i, [x, y]] of D.llama.entries()) if (cdSee(x, y, 50)) { g.save(); g.translate(x, y); g.scale(0.52, 0.52); cdFire(g, 0, 0, t + i * 0.7); g.restore(); }
  if (cdSee(700, 160, 90)) { g.save(); g.globalCompositeOperation = 'lighter'; const q = Math.max(0, Math.sin(t * 7)) * (Math.sin(t * 0.7) > 0.4 ? 1 : 0.2); mvSol(g, '110,220,255', 752, 160, 100, 0.12 + 0.25 * q); g.restore(); g.globalAlpha = 1; }
  if (cdSee(538, 240, 60)) { g.save(); g.globalCompositeOperation = 'lighter'; mvSol(g, '210,235,255', 538, 214, 40, 0.35 + 0.35 * Math.sin(t * 1.6)); g.restore(); g.globalAlpha = 1; }
  if (cdSee(1322, 230, 60)) { g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) mvSol(g, '255,130,80', 1318 + s * 17, 224, 14 + 2 * Math.sin(t * 19 + s), 0.5 + 0.2 * Math.sin(t * 13)); g.restore(); g.globalAlpha = 1; }
  mvPortales(g, t, low);
  if (cdSee(1984, 190, 110)) { g.save(); g.globalCompositeOperation = 'lighter'; mvSol(g, '190,225,255', 1984, 180, 84, 0.24 + 0.08 * Math.sin(t * 1.5)); mvSol(g, '255,214,90', 1984, 242, 30, 0.35 + 0.2 * Math.sin(t * 2.1)); for (let i = 0; i < (low ? 3 : 8); i++) { const f = (t * 0.3 + srnd(i, 1221)) % 1; g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = '#eafcff'; avStar(g, 1984 + (srnd(i, 1222) - 0.5) * 80, 214 - f * 70, 4.6 * Math.sin(Math.PI * f), t); g.fill(); } g.restore(); g.globalAlpha = 1; }
  for (const [i, [x, y]] of D.moneda.entries()) if (cdSee(x, y, 20)) { const f = Math.abs(Math.cos(t * 3 + i * 0.35)), b = 3 * Math.sin(t * 2.4 + i * 0.5); g.fillStyle = 'rgba(30,60,10,.32)'; g.beginPath(); g.ellipse(x + 4, y + 6, 8 * Math.max(0.3, f), 6, 0, 0, TAU); g.fill(); g.save(); g.translate(x, y - 3 + b); g.scale(Math.max(0.16, f), 1); hcirc(0, 0, 9, '#ffcf3a', '#a86a12', 2); g.fillStyle = '#fff2ad'; g.fillRect(-2, -5, 4, 10); g.restore(); }
  for (const i of [0, 1]) { const x = 698 + i * 60, y = 470; if (!cdSee(x, y, 30)) continue; const u = (t * 0.33 + i * 0.5) % 1; if (u > 0.22) continue; const f = u / 0.22, z = Math.sin(Math.PI * f) * 34; hcirc(x, y - 12 - z, 8, '#ffcf3a', '#a86a12', 2); g.save(); g.globalCompositeOperation = 'lighter'; mvSol(g, '255,220,120', x, y - 4, 34, 0.6 * (1 - f)); g.restore(); g.globalAlpha = 1; }   // el bloque suelta una moneda
  mvPlanta(g, t); mvLetras(g, t);
  if (cdSee(150, 1200, 210)) { g.save(); g.globalCompositeOperation = 'lighter'; const q = 0.5 + 0.5 * Math.sin(t * 1.3); mvSol(g, '255,50,30', 150, 1200, 150, 0.22 + 0.16 * q); mvSol(g, '255,190,140', 150, 1200, 46, 0.2 + 0.2 * q); g.restore(); g.globalAlpha = 1; }
  if (cdSee(720, 1262, 60)) { const q = 0.5 + 0.25 * Math.sin(t * 17) * Math.sin(t * 5.3) + 0.2 * Math.sin(t * 2); g.save(); g.globalCompositeOperation = 'lighter'; mvSol(g, '150,220,255', 716, 1236, 48, q); g.restore(); g.globalAlpha = 1; }
  if (cdSee(1575, 1180, 90)) { g.save(); const f = 0.5 + 0.5 * Math.sin(t * 0.9); mvSol(g, '20,4,4', 1575, 1180, 34 + 8 * f, 0.6); g.globalCompositeOperation = 'lighter'; mvSol(g, '255,90,60', 1575, 1180, 40, 0.16 * f); g.restore(); g.globalAlpha = 1; }   // el foso respira
  if (cdSee(2514, 86, 190)) { g.save(); g.globalCompositeOperation = 'lighter'; const q = 0.4 + 0.12 * Math.sin(t * 6) * Math.sin(t * 2.2); mvSol(g, '255,120,30', 2574, 30, 110, q); g.restore(); g.globalAlpha = 1; }
  if (cdSee(1857, 606, 150)) { const b = (t * 2) % 1, q = (1 - b) ** 2; g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) mvSol(g, s < 0 ? '255,80,210' : '80,225,255', 1857 + s * 74, 556, 38 + 10 * q, 0.35 + 0.4 * q); for (let i = 0; i < 4; i++) { const f = (t * 0.8 + srnd(i, 1231)) % 1, x = 1857 + (-18 + i * 12) + (-12.4 + i * 8.3) * f; mvSol(g, ['80,225,120', '255,75,90', '255,215,60', '65,170,255'][i], x, 564 + f * 86, 6 + 6 * f, 0.9); if (f > 0.93) mvSol(g, '255,255,255', x, 650, 22, 0.7); } g.restore(); g.globalAlpha = 1; }   // la pista de notas sigue sonando sola
  if (!low && cdSee(1660, 860, 320)) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const f = (t * 0.3 + i / 3) % 1; for (let k = 0; k < 6; k++) mvSol(g, i % 2 ? '255,150,60' : '80,230,255', 1380 + f * 570 - k * 11, 860 + (i - 1) * 40 - 0, 11 - k, 0.8 * Math.sin(Math.PI * f) * (1 - k / 6)); } g.restore(); g.globalAlpha = 1; }
  if (cdSee(2250, 850, 420)) { g.save(); g.globalCompositeOperation = 'lighter'; const f = (t * 0.18) % 1.6; if (f < 1) { const y = 562 + f * 586; g.globalAlpha = 0.35 * Math.sin(Math.PI * f); const q = g.createLinearGradient(0, y - 46, 0, y + 3); q.addColorStop(0, 'rgba(60,220,255,0)'); q.addColorStop(1, 'rgba(120,240,255,.8)'); g.fillStyle = q; g.fillRect(1962, Math.max(562, y - 46), 576, Math.min(49, y - 562 + 3)); } g.restore(); g.globalAlpha = 1; }   // barrido del simulador
}
function mvPlanta(g, t) {   // plantas que asoman de las tuberías; se esconden si te acercas
  for (const [i, [x, y, k]] of MV_DATA.tubo.entries()) { if (i === 3 || !cdSee(x, y, 70)) continue; const cerca = me && Math.hypot(me.x - x, me.y - y) < 92 * k + 20, ob = cerca ? 0 : clamp(Math.sin(t * 0.9 + i * 2.1) * 2.4 + 0.6, 0, 1), S = MV['p' + i] = (MV['p' + i] || 0) + (ob - (MV['p' + i] || 0)) * 0.09; if (S < 0.03) continue; const r = 18 * k * (0.5 + 0.5 * S), ab = 0.35 + 0.3 * Math.sin(t * 9 + i), ang = me ? Math.atan2(me.y - y, me.x - x) : 0;
    g.save(); g.translate(x, y); g.globalAlpha = Math.min(1, S * 3); g.beginPath(); g.arc(0, 0, 30 * k * 0.96, 0, TAU); g.save(); if (S < 0.6) g.clip(); g.rotate(ang); for (const s of [-1, 1]) { g.fillStyle = '#2f9a3a'; g.beginPath(); g.ellipse(-r * 0.7, s * r * 1.0, r * 0.8, r * 0.4, s * 0.6, 0, TAU); g.fill(); } g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(3, 5, r * 1.04, 0, TAU); g.fill();
    for (const s of [-1, 1]) { g.save(); g.rotate(s * ab); g.fillStyle = '#e5322e'; g.strokeStyle = '#4a0c10'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : TAU); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const [a, d, z] of [[0.7, 0.62, 0.2], [1.6, 0.66, 0.24], [2.5, 0.6, 0.18]]) { g.beginPath(); g.arc(Math.cos(a * s) * r * d, Math.sin(a * s) * r * d, r * z, 0, TAU); g.fill(); } g.fillStyle = '#fff6ee'; g.fillRect(0, s > 0 ? -1 : -3, r, 4); g.restore(); } g.restore(); g.restore(); }
  g.globalAlpha = 1;
}
function mvLetras(g, t) {   // las luces del abecedario deletrean un mensaje
  if (!cdSee(248, 1604, 140)) return; const n = Math.floor(t / 0.62) % MV_FRASE.length, u = (t / 0.62) % 1, c = MV_FRASE.charCodeAt(n) - 65; g.save(); g.globalCompositeOperation = 'lighter'; const C = ['255,80,60', '255,215,70', '80,185,255', '100,230,130', '255,130,225'];
  for (const [i, [x, y, k]] of MV_DATA.letra.entries()) { const on = i === c ? Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.5 : 0; if (on > 0.02) { mvSol(g, C[k], x, y, 26, on); mvSol(g, '255,255,240', x, y, 9, on); mvSol(g, C[k], x, y + 10, 40, on * 0.35); } else mvSol(g, C[k], x, y, 8, 0.25); } g.restore(); g.globalAlpha = 1;
}
// ---------------------------------------------------------------- cada uno en su mundo: personajes del juego que viven aquí (solo dibujo)
const MV_GENTE = [   // id, sitio [x, y, hacia dónde mira] o paseo; si te acercas, se gira y da un saltito
  ['guerrero', { x: 128, y: 366, a: 0 }], ['vegeta', { x: 178, y: 366, a: Math.PI }], ['shinobi', { x: 158, y: 594, a: -Math.PI / 2 }], ['saltarin', { P: [[410, 566], [610, 590], [700, 566], [850, 566]], sp: 58, salta: 1 }],
  ['esponja', { P: [[1360, 652], [1480, 664], [1670, 650]], sp: 40, salta: 0.5 }], ['patricio', { x: 1352, y: 566, a: Math.PI / 2 }], ['homer', { x: 720, y: 1216, a: Math.PI / 2 }], ['tirano', { P: [[1240, 1150], [1330, 1130], [1390, 1080]], sp: 24 }], ['minero', { P: [[570, 1568], [610, 1440], [600, 1400]], sp: 30 }],
  ['sombra', { x: 1040, y: 1572, a: -Math.PI / 2 }], ['eleven', { x: 222, y: 1200, a: Math.PI }], ['elastico', { x: 128, y: 904, a: Math.PI }], ['explorador', { P: [[1960, 300], [1950, 410], [2090, 440]], sp: 36 }], ['reyhielo', { x: 2068, y: 1546, a: -0.7 }], ['gunter', { P: [[2010, 1470], [2080, 1590], [2260, 1604]], sp: 26 }],
  ['aventurero', { x: 1742, y: 1540, a: 2.2 }], ['perrito', { x: 1690, y: 1530, a: 0.2 }], ['tron', { x: 1800, y: 1092, a: 0.1 }], ['miku', { x: 1857, y: 562, a: Math.PI / 2, baila: 1 }], ['rayo', { x: 800, y: 1080, a: Math.PI, w: 1 }], ['chell', { P: [[1540, 232], [1540, 300], [1700, 370]], sp: 26 }], ['pikachu', { P: [[1330, 1494], [1352, 1390], [1420, 1348]], sp: 44, salta: 0.4 }], ['gengar', { x: 1626, y: 1494, a: Math.PI }]];
const MV_EST = [];
function mvGente(g, t) {
  for (const [n, [id, s]] of MV_GENTE.entries()) {
    const W = s.P ? ftWalk(s.P, t + n * 17, s.sp) : [s.x, s.y, s.a, false]; if (!cdSee(W[0], W[1], 80)) continue; const c = charById(id); if (!c || c.id !== id || players.some(p => p.c === c)) continue; const v = MV_EST[n] || (MV_EST[n] = { a: null, h: -9 });
    const cerca = me && !me.dead && d2(me.x, me.y, W[0], W[1]) < 105 * 105; if (cerca && !v.near && t - v.h > 5) v.h = t; if (v.h > t) v.h = -9; v.near = cerca; const to = cerca && !W[3] ? Math.atan2(me.y - W[1], me.x - W[0]) : W[2] + (W[3] ? 0 : Math.sin(t * 0.7 + n) * 0.16); if (v.a === null) v.a = to; v.a += Math.atan2(Math.sin(to - v.a), Math.cos(to - v.a)) * 0.12;
    const e = t - v.h, hop = e < 0.7 ? Math.abs(Math.sin(e / 0.7 * TAU)) * 10 : s.salta && W[3] ? Math.max(0, Math.sin(t * 3.4 + n)) * 22 * s.salta : s.baila ? Math.abs(Math.sin(t * TAU)) * 5 : 0, X = W[0], Y = W[1] - hop; if (cdHora(t)[0] > 0.3) CD.luces.push([X, Y, 105, '214,216,240', cdHora(t)[0] * 0.7]);
    drawAvatar(c, X, Y, v.a + (s.baila ? Math.sin(t * TAU) * 0.35 : 0), { t: t + n * 3, moving: W[3], vivo: 1, quieto: s.salta, scale: 1.05 + hop * 0.007 });
  }
  g.globalAlpha = 1;
}
// ---------------------------------------------------------------- por encima
function mvAire(g, t, low, noc, cx, cy) {
  if (low) return;
  if (cdSee(1450, 570, 330)) { g.strokeStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 20; i++) { const f = (t * (0.1 + srnd(i, 1241) * 0.1) + srnd(i, 1242)) % 1, x = 1230 + srnd(i, 1243) * 440 + Math.sin(t * 1.4 + i) * 8, y = 700 - f * 250, r = 2.5 + srnd(i, 1244) * 6 * (0.5 + f); if (Math.hypot(x - CD.x, y - CD.y) < 330) continue; g.globalAlpha = 0.75 * Math.sin(Math.PI * f); g.lineWidth = 1.4; g.fillStyle = 'rgba(190,240,255,.16)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.62, 3.6, 4.6); g.stroke(); }   // pompas
    for (let i = 0; i < 3; i++) mvMedusa(g, 1290 + i * 150 + Math.sin(t * 0.3 + i * 2) * 60, 470 + i * 60 % 120 + Math.cos(t * 0.37 + i) * 40, t + i * 1.3); }
  if (cdSee(160, 1200, 230)) for (let i = 0; i < 26; i++) { const f = (t * (0.05 + srnd(i, 1251) * 0.05) + srnd(i, 1252)) % 1, x = 70 + srnd(i, 1253) * 190 + Math.sin(t * 0.6 + i * 2) * 16, y = 1366 - f * 340; mvSol(g, i % 4 ? '214,222,240' : '255,120,110', x, y, 3.4 + srnd(i, 1254) * 3, 0.85 * Math.sin(Math.PI * f)); }   // esporas
  if (cdSee(180, 560, 200)) for (let i = 0; i < 9; i++) { const f = (t * 0.09 + i / 9) % 1, x = 246 - f * 170 + Math.sin(f * 9 + i) * 14, y = 610 - 80 * Math.sin(i) * 0.4 + f * 90; g.globalAlpha = Math.sin(Math.PI * f); g.save(); g.translate(x, y); g.rotate(t * (1 + srnd(i, 115)) + i); g.scale(1, Math.abs(Math.cos(t * 2 + i)) * 0.7 + 0.3); g.drawImage(cdPetalo(i % 3 ? 1 : 0), -6, -6, 12, 12); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const cw = VW + 100, ch = VH + 100, sp = 9 + srnd(i, 1261) * 14, wx = ((srnd(i, 1262) * cw + t * sp - cx * 1.05) % cw + cw) % cw - 50 + cx, wy = ((srnd(i, 1263) * ch - t * sp * 0.7 + Math.sin(t * 0.7 + i) * 18 - cy * 1.05) % ch + ch) % ch - 50 + cy; if (wx < 40 || wy < 40 || wx > WORLD.w - 40 || wy > WORLD.h - 40 || (wx > 1850 && wy > 1150)) continue; const a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); mvSol(g, ['255,120,230', '110,230,255', '190,150,255'][i % 3], wx, wy, 6 + 2 * a, 0.75 * a); }   // chispas entre dimensiones
  g.restore();
  { const f = (t * 0.021) % 1, x = -260 + f * 3200, y = 430 + Math.sin(t * 0.35) * 210, h = Math.cos(t * 0.35) * 0.3; if (cdSee(x, y, 90)) mvNube(g, x, y, h, t); }
  { const f = (t * 0.017 + 0.5) % 1, x = 2900 - f * 3300, y = 1150 + Math.sin(t * 0.29) * 260; if (cdSee(x, y, 90)) { g.fillStyle = 'rgba(10,6,40,.26)'; g.save(); g.translate(x + 60, y + 78); g.scale(-0.34, 0.34); g.beginPath(); g.ellipse(0, 0, 110, 26, 0, 0, TAU); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 8; k++) mvSol(g, '255,210,110', x + 26 + k * 12, y + Math.sin(t * 6 + k) * 4, 11 - k, 0.7 * (1 - k / 8)); g.restore(); g.globalAlpha = 1; mvEscoba(g, x, y, Math.PI + Math.cos(t * 0.29) * -0.2, t); } }
  g.globalAlpha = 1;
}
function mvMedusa(g, x, y, t) { if (Math.hypot(x - CD.x, y - CD.y) < 345) return; const p = 1 + 0.14 * Math.sin(t * 3); g.save(); g.translate(x, y - 10); g.globalAlpha = 0.85; g.strokeStyle = '#ff9ad8'; g.lineWidth = 2; g.lineCap = 'round'; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * 5, 4); g.quadraticCurveTo(k * 7 + Math.sin(t * 5 + k) * 4, 12, k * 5 + Math.sin(t * 5 + k + 1) * 5, 20); g.stroke(); } g.fillStyle = 'rgba(255,140,215,.8)'; g.beginPath(); g.ellipse(0, 0, 12 * p, 10 / p, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,225,245,.9)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(190,60,160,.75)'; for (const [a, b, r] of [[-4, -2, 2.6], [4, -1, 2.2], [0, 4, 1.8]]) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); } g.restore(); }
function mvNube(g, x, y, h, t) {   // nube amarilla voladora, con su sombra en el suelo
  const S = rkSpr('mvnube', 200, (q, Z) => { q.translate(Z / 2, Z / 2); for (const [c, d] of [['#d98a1c', 6], ['#ffc83a', 0], ['#ffe68a', -5]]) for (let i = 0; i < 13; i++) { const u = i / 12, a = -62 + u * 118, r = (22 - 13 * (1 - u) ** 1.5 - 5 * Math.max(0, u - 0.8) * 5) * (d < 0 ? 0.62 : 1); q.fillStyle = c; q.beginPath(); q.arc(a, d + Math.sin(i * 2.3) * 7 * Math.sin(Math.PI * u), Math.max(5, r), 0, TAU); q.fill(); } });
  g.globalAlpha = 0.22; g.fillStyle = '#0a0628'; g.save(); g.translate(x + 56, y + 74); g.rotate(h); g.beginPath(); g.ellipse(0, 0, 58, 20, 0, 0, TAU); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 8; k++) mvSol(g, '255,214,110', x - 50 * Math.cos(h) - k * 16, y - 50 * Math.sin(h) - k * 5 * h + Math.sin(t * 5 + k) * 4, 20 - k * 1.8, 0.4 * (1 - k / 8)); g.restore(); g.globalAlpha = 1; g.save(); g.translate(x, y); g.rotate(h); g.scale(1 + 0.03 * Math.sin(t * 6), 1 - 0.03 * Math.sin(t * 6)); g.drawImage(S, -100, -100); g.restore();
}
function mvEscoba(g, x, y, h, t) { g.save(); g.translate(x, y); g.rotate(h); g.lineCap = 'round'; g.strokeStyle = '#4a2c14'; g.lineWidth = 5.4; g.beginPath(); g.moveTo(44, 0); g.quadraticCurveTo(10, -3, -16, 0); g.stroke(); g.strokeStyle = '#8a5a2c'; g.lineWidth = 3.2; g.stroke(); for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.075, q = Math.sin(t * 14 + i) * 1.4; g.strokeStyle = i % 2 ? '#d9a65a' : '#b57f3a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-28, a * 60, -48, a * 70 + q); g.stroke(); } g.fillStyle = '#c8222c'; rrect(-20, -4.5, 7, 9, 2); g.fill(); g.restore(); }
