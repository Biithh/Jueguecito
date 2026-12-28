'use strict';
// =============================================================== Médico (estilo TF2): pistola de curación, jeringas, sierra de huesos y Supercarga
// Rayo rojo de dos cintas en hélice con partículas que fluyen hacia el paciente; en la Supercarga, rayo dorado con
// chispazos y un brillo metálico que barre al médico y a su paciente. Jeringas de cristal que salpican, sierra con
// dientes y chispas, y la jeringa gorda de la C que estalla en líquido. Solo visual.

const MD_RED = '239,68,68', MD_GOLD = '253,230,138', MD_BLUE = '56,189,248';

// ---------------------------------------------------------------- rayo de la pistola de curación
function drawMdBeam(Q, T, sx, sy, tx, ty, A) {   // A = hacia dónde mira la boca de la pistola: el haz sale recto de ella y se curva hasta el paciente
  const g = ctx, ub = Q.uber > 0, rgb = ub ? MD_GOLD : MD_RED, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (T === Q) { g.strokeStyle = `rgb(${rgb})`; g.globalAlpha = 0.6; g.lineWidth = 3; for (let i = 0; i < 2; i++) { efCurvo(g, tx, ty, Q.r + 9, t * 5 + i * Math.PI, t * 5 + i * Math.PI + 1.6); } g.globalAlpha = 0.3; g.drawImage(rkGlowSpr(rgb), tx - Q.r * 2, ty - Q.r * 2, Q.r * 4, Q.r * 4); g.restore(); return; }
  const dx = tx - sx, dy = ty - sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, sag = Math.sin(t * 2.5) * Math.min(26, L * 0.08);
  const w = A === undefined ? 0 : Math.min(90, L * 0.55), ax = sx + (w ? Math.cos(A) * w : dx * 0.33), ay = sy + (w ? Math.sin(A) * w : dy * 0.33), bx = tx - dx * 0.25, by = ty - dy * 0.25;
  const at = (q, o) => { const p = 1 - q, a = p * p * p, b = 3 * p * p * q, c = 3 * p * q * q, d = q * q * q, ux = 3 * (p * p * (ax - sx) + 2 * p * q * (bx - ax) + q * q * (tx - bx)), uy = 3 * (p * p * (ay - sy) + 2 * p * q * (by - ay) + q * q * (ty - by)), l = Math.hypot(ux, uy) || 1, z = Math.sin(q * Math.PI) * sag + o; return [a * sx + b * ax + c * bx + d * tx - uy / l * z, a * sy + b * ay + c * by + d * ty + ux / l * z]; };
  g.strokeStyle = `rgb(${rgb})`; g.globalAlpha = 0.16; g.lineWidth = ub ? 22 : 16; g.beginPath(); for (let i = 0; i <= 16; i++) { const p = at(i / 16, 0); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
  for (const s of [0, Math.PI]) for (const [w, a] of [[5, 0.45], [2, 1]]) {   // dos cintas en hélice que fluyen hacia el paciente
    g.strokeStyle = w < 3 ? '#fff' : `rgb(${rgb})`; g.globalAlpha = a; g.lineWidth = w * (ub ? 1.4 : 1); g.beginPath();
    for (let i = 0; i <= 36; i++) { const q = i / 36, o = Math.sin(q * L * 0.045 - t * 14 + s) * (ub ? 8 : 6) * Math.min(1, q * 6, (1 - q) * 6); const p = at(q, o); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
  }
  for (let k = 0; k < 8; k++) { const q = (t * 1.8 + k / 8) % 1, p = at(q, Math.sin(k * 2.3 + t * 9) * 5); g.globalAlpha = Math.sin(q * Math.PI); g.drawImage(rkGlowSpr(rgb), p[0] - 6, p[1] - 6, 12, 12); }
  if (ub && Math.random() < 0.5) { const q = Math.random(), p = at(q, 0), p2 = at(Math.min(1, q + 0.08), rand(-14, 14)); g.globalAlpha = 0.9; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo((p[0] + p2[0]) / 2 + rand(-6, 6), (p[1] + p2[1]) / 2 + rand(-6, 6)); g.lineTo(p2[0], p2[1]); g.stroke(); }   // chispazos
  g.globalAlpha = 0.45; g.drawImage(rkGlowSpr(rgb), tx - T.r * 2.2, ty - T.r * 2.2, T.r * 4.4, T.r * 4.4);
  g.globalAlpha = 0.8; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2; g.beginPath(); g.arc(tx, ty, T.r + 5, -t * 3, -t * 3 + 4.2); g.stroke();   // contorno del paciente
  g.restore();
  if (Math.random() < 0.15) rfx({ k: 'mdcross', x: T.x + rand(-12, 12), y: T.y - 8, life: 0.7, gold: ub });
}

// ---------------------------------------------------------------- Supercarga: brillo metálico en el médico y su paciente
const mdProtege = Q => players.some(M => M.c.id === 'medico' && M.uber > 0 && !M.dead && (M === Q || M.beamIdx === Q.idx));   // la Supercarga lleva su propio dibujo: con el escudo azul encima no se veía a quién protegía
function mdUberShine(Q, cx, cy, ub = 0) {   // quién está protegido y cuánto le queda: destello que barre, cruz dorada y aro que se vacía; los dos últimos segundos parpadea en rojo
  const g = ctx, x = Q.x - cx, y = Q.y - cy, R = Q.r + 3, t = game.t, sw = ((t * 1.3) % 1) * 2 - 1, k = clamp(ub / 8, 0, 1), fin = ub < 2, on = !fin || (ub * (ub < 1 ? 4 : 2)) % 1 > 0.42, W = Q.r + 24;
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.translate(x + sw * R * 1.6, y); g.rotate(0.6); g.fillStyle = 'rgba(255,240,190,.5)'; g.fillRect(-3, -R * 2, 6, R * 4); g.fillStyle = 'rgba(255,230,150,.22)'; g.fillRect(-9, -R * 2, 18, R * 4); g.restore();
  g.save(); efBurbuja(g, x, y, W - 3, fin ? '#ff8a5c' : '#ffc857', on ? 0.42 : 0.15, t); g.restore();
  g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#2a1503'; g.lineWidth = 6.5; g.beginPath(); g.arc(x, y, W, 0, TAU); g.stroke(); if (fin) { g.globalAlpha = on ? 1 : 0.25; g.strokeStyle = on ? '#ff3b2a' : '#7a1710'; g.lineWidth = 5.5; g.beginPath(); g.arc(x, y, W, 0, TAU); g.stroke(); const v = (ub * (ub < 1 ? 4 : 2)) % 1; g.globalAlpha = 0.8 * (1 - v); g.strokeStyle = '#ff8a5c'; efCurvo(g, x, y, W + 4 + 20 * v, 0, TAU); }   // los dos últimos segundos: el aro entero late en rojo, cada vez más deprisa
  g.globalAlpha = on ? 1 : 0.5; g.strokeStyle = fin ? '#fff0dc' : '#ffc53d'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, W, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.01, k)); g.stroke(); g.strokeStyle = '#fff6cf'; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, W + 0.8, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.01, k)); g.stroke();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = on ? 0.32 : 0.1; g.drawImage(rkGlowBig(fin ? MD_RED : '255,190,60'), x - W * 1.5, y - W * 1.5, W * 3, W * 3); g.restore(); mdCruz(g, x, y - W, 8 + (fin ? on ? 6 : 3 : 0), 1, 0, !fin); g.globalAlpha = 1;
  if (OPT.fx === 'bajo') return; const la = (t * (fin ? 2.4 : 1.35)) % 1, lz = la < 0.18 ? la / 0.18 : 1 - (la - 0.18) / 0.82;   // la Supercarga late: haces de oro que giran, una onda corta en cada latido y tres cruces que le rondan dejando luz
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, W * 3, 0, TAU); g.arc(0, 0, W + 2, 0, TAU, true); g.clip(); const Z = W * (2.05 + 0.3 * lz); g.globalAlpha = 0.5 + 0.3 * lz; g.drawImage(cdSoft(fin ? '255,84,44' : '255,176,32'), -Z, -Z, Z * 2, Z * 2); efHaces(g, W * (2 + 0.35 * lz), 9, fin ? '255,150,110' : '255,236,160', fin ? '255,70,40' : '255,170,40', 0.55 + 0.35 * lz, t * 0.5); g.restore(); g.save(); efOnda(g, x, y, W + 34 * la, 0.25 + 0.75 * la, fin ? '#ff7a4a' : '#ffc84a', 0.7 * (1 - la), true); g.restore();
  for (let i = 0; i < 3; i++) for (let j = 3; j >= 0; j--) { const a = t * 2.6 + i * TAU / 3 - j * 0.16, X = x + Math.cos(a) * (W + 13), Y = y + Math.sin(a) * (W + 13) * 0.94; if (j) { const z = 11 - j * 2; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 - j * 0.13; g.drawImage(rkGlowSpr('255,206,96'), X - z, Y - z, z * 2, z * 2); g.restore(); } else mdCruz(g, X, Y, 5.2 + 1.4 * lz, 1, 0, !fin); } g.globalAlpha = 1;
}

// ---------------------------------------------------------------- jeringas, sierra y C
function mdSyrHit(b, e) {
  const big = b.r >= 8, n = big ? 14 : 3; rkGlow(e.x, e.y, big ? 90 : 18, 0.15, MD_BLUE);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(60, big ? 280 : 140); rfx({ k: 'mddrop', x: e.x, y: e.y, z: 6, vz: rand(40, 140), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.35, 0.6), s: rand(1.5, big ? 4 : 2.5) }); }
  if (big) { kfx({ k: 'mdsplat', x: e.x, y: e.y, r: 70, life: 2.5, seed: Math.random() * 40 }); rkRing(e.x, e.y, 10, 110, 0.4, 5, MD_BLUE, 0); for (let i = 0; i < 6; i++) rfx({ k: 'mdglass', x: e.x, y: e.y, vx: rand(-200, 200), vy: rand(-200, 200), drag: 0.1, life: 0.45, rot: Math.random() * TAU, vr: rand(-15, 15) }); game.shake = Math.max(game.shake, 5); }
}
function drawMdBigSyringe(b, x, y, a) {   // jeringa gorda de la C
  const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(MD_BLUE), -24, -14, 48, 28); g.restore();
  efJeringa(g, x, y, a, 66, b);
}
let mdCruzCv = {};
function mdCruz(g, x, y, s, al, rot, gold) {   // cruz de botiquín con canto, brillo y sombra: s es medio lado
  const K = gold ? 'o' : 'r'; let c = mdCruzCv[K];
  if (!c) { c = mdCruzCv[K] = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'), [a, b, d] = gold ? ['#fff3c4', '#f2b632', '#8a5a0c'] : ['#ff9a8f', '#e23b3b', '#7d1420'], F = (m, W, col) => { q.fillStyle = col; q.beginPath(); q.roundRect(48 - W, 48 - m, W * 2, m * 2, 6); q.roundRect(48 - m, 48 - W, m * 2, W * 2, 6); q.fill(); };
    F(41, 18, '#ffffff'); q.save(); q.translate(0, 2.5); F(35, 12, d); q.restore(); const G = q.createLinearGradient(20, 10, 70, 88); G.addColorStop(0, a); G.addColorStop(0.45, b); G.addColorStop(1, d); F(34, 11.5, G); q.globalAlpha = 0.6; q.fillStyle = '#fff'; q.beginPath(); q.roundRect(40, 17, 5, 22, 2.5); q.roundRect(17, 40, 20, 4.5, 2.2); q.fill(); }
  g.save(); g.globalAlpha = al * 0.4; g.drawImage(cdSoft('10,14,24'), x - s * 1.3 + 2, y - s * 1.2 + 5, s * 2.6, s * 2.6); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.drawImage(c, -s, -s, s * 2, s * 2); g.restore();
}
function mdSaw(Q, hits) {
  for (let i = 0; i < hits.length && i < 6; i++) for (let k = 0; k < (OPT.fx === 'bajo' ? 2 : 5); k++) rfx({ k: 'mdvida', x: hits[i].x + rand(-9, 9), y: hits[i].y + rand(-9, 9), o: Q, life: rand(0.38, 0.62), h: rand(-46, 46), s: rand(3.2, 6) }).t = -k * 0.045;   // la vida robada vuela hasta el médico
  for (const e of hits) { rkSparks(e.x, e.y, 5, 260, '254,240,138', Math.atan2(e.y - Q.y, e.x - Q.x), 0.9); rkGlow(e.x, e.y, 26, 0.12, MD_RED); }
  if (hits.length) { game.shake = Math.max(game.shake, 3); for (let i = 0; i < hits.length && i < 4; i++) rfx({ k: 'mdcross', x: Q.x + (i - (Math.min(4, hits.length) - 1) / 2) * 24, y: Q.y - 14 - (i % 2) * 9, life: 1.05, s: 11 }).t = -0.22 - i * 0.07; }
}
function mdUberStart(Q, T) { rkGlow(Q.x, Q.y, 240, 0.4, MD_GOLD); rkRing(Q.x, Q.y, 10, 220, 0.45, 8, MD_GOLD, 0); rkRing(Q.x, Q.y, 6, 160, 0.35, 3, '255,255,255', 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * 200, Q.y + Math.sin(a) * 200, 0.25, MD_GOLD); } if (T && T !== Q) rkRing(T.x, T.y, 6, 80, 0.4, 5, MD_GOLD, 0); }

// ---------------------------------------------------------------- capas
function mdCharco(g, o, x, y) {   // la medicina de la jeringa: charco translúcido con canto claro, espuma que burbujea y gotas sueltas; se encoge al secarse
  const f = o.t / o.life, n = Math.min(1, o.t / 0.16), r = o.r * (0.45 + 0.55 * rkBack(n)) * (1 - 0.22 * f * f), al = Math.min(1, o.t / 0.06) * (1 - f ** 3), k = Math.floor(Math.abs(o.seed) * 7), q = k % 4, W = (c, s, a, i = 0, gi = 0) => { const h = efHoja('fx-mancha', c, 384, 384), j = (q + i) % 4; if (!h) return; g.save(); g.rotate(o.seed * 3 + gi); g.globalAlpha = al * a; g.drawImage(h, (j % 2) * 192, (j >> 1) * 192, 192, 192, -r * s, -r * s, r * s * 2, r * s * 2); g.restore(); };
  g.save(); g.translate(x, y); g.save(); g.translate(3, 5); W('#0a2434', 1.3, 0.2); g.restore(); W('#e6faff', 1.3, 0.42); W('#5cc4ee', 1.22, 0.4); W('#9be6fd', 0.9, 0.26, 1, 1.9); W('#d8f6ff', 0.55, 0.3, 2, 0.8);
  for (let i = 0; i < (OPT.fx === 'bajo' ? 6 : 15); i++) { const u = (game.t * (0.55 + 0.5 * srnd(k + i, 811)) + srnd(k + i, 812)) % 1, a = srnd(k + i, 813) * TAU, d = r * 0.78 * Math.sqrt(srnd(k + i, 814)), s = (2.2 + 4.2 * srnd(k + i, 815)) * (0.35 + 0.65 * u), v = al * (u > 0.88 ? (1 - u) / 0.12 : 1), X = Math.cos(a) * d, Y = Math.sin(a) * d; g.globalAlpha = 0.32 * v; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill(); g.globalAlpha = 0.9 * v; g.strokeStyle = '#eafaff'; g.lineWidth = 1; efCurvo(g, X, Y, s, 2.6, 5.4); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X - s * 0.35, Y - s * 0.4, s * 0.2, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = -2.5 + i * 0.6; g.save(); g.translate(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); g.rotate(a + 1.57); g.globalAlpha = al * 0.7; g.drawImage(cdSoft('255,255,255'), -r * 0.17, -r * 0.045, r * 0.34, r * 0.09); g.restore(); } g.restore();
}
function drawMedicoGround(cx, cy) { for (const o of KFX) if (o.k === 'mdsplat') mdCharco(ctx, o, o.x - cx, o.y - cy); }
function drawMedicoAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'medico' && Q.uber > 0 && !Q.dead) { mdUberShine(Q, cx, cy, Q.uber); const T = Q.beamIdx >= 0 ? players.find(o => o.idx === Q.beamIdx) : null; if (T && !T.dead && T !== Q) mdUberShine(T, cx, cy, Q.uber); }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 100) continue;   // solo las 'md…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'mdcross') { const yy = y - f * 30; const s = (o.s || 8) * rkBack(Math.min(1, f * 5)); mdCruz(g, x + Math.sin(f * 7 + o.x) * 3, yy, s, Math.min(1, (1 - f) * 2.6), Math.sin(f * 6 + o.x) * 0.16, o.gold); g.globalAlpha = 1; }
    else if (o.k === 'mdvida') { const Q = o.o; if (!Q) continue; g.save(); g.globalCompositeOperation = 'lighter'; const X = Q.x - cx, Y = Q.y - cy, L = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / L, ny = (X - x) / L, en = u => { const e = u * u * (3 - 2 * u), b = Math.sin(e * Math.PI) * o.h; return [x + (X - x) * e + nx * b, y + (Y - y) * e + ny * b]; }; for (let i = 6; i >= 0; i--) { const u = f - i * 0.05; if (u < 0) continue; const p = en(u), s = o.s * (1 - i * 0.12) * (i ? 1.5 : 2.4); g.globalAlpha = (i ? 0.5 * (1 - i / 7) : 1) * Math.min(1, (1 - f) * 5); g.drawImage(cdSoft(i ? '255,70,80' : '255,214,205'), p[0] - s, p[1] - s, s * 2, s * 2); } g.restore(); }
    else if (o.k === 'mddrop') { g.globalAlpha = Math.min(1, (1 - f) * 2.5); lgGota(g, x, y - o.z, o.s * 1.4, o.vx, (o.vy || 0) - (o.vz || 0), rgbHex(MD_BLUE), 1); }
    else if (o.k === 'mdglass') { g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = 'rgba(226,232,240,.9)'; g.beginPath(); g.moveTo(-4, -2); g.lineTo(4, -1); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); }
  }
  g.globalAlpha = 1;
}
