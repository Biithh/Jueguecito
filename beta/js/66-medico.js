'use strict';
// =============================================================== Médico (estilo TF2): pistola de curación, jeringas, sierra de huesos y Supercarga
// Rayo rojo de dos cintas en hélice con partículas que fluyen hacia el paciente; en la Supercarga, rayo dorado con
// chispazos y un brillo metálico que barre al médico y a su paciente. Jeringas de cristal que salpican, sierra con
// dientes y chispas, y la jeringa gorda de la C que estalla en líquido. Solo visual.

const MD_RED = '239,68,68', MD_GOLD = '253,230,138', MD_BLUE = '56,189,248';

// ---------------------------------------------------------------- rayo de la pistola de curación
function drawMdBeam(Q, T, sx, sy, tx, ty) {
  const g = ctx, ub = Q.uber > 0, rgb = ub ? MD_GOLD : MD_RED, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (T === Q) { g.strokeStyle = `rgb(${rgb})`; g.globalAlpha = 0.6; g.lineWidth = 3; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(tx, ty, Q.r + 9, t * 5 + i * Math.PI, t * 5 + i * Math.PI + 1.6); g.stroke(); } g.globalAlpha = 0.3; g.drawImage(rkGlowSpr(rgb), tx - Q.r * 2, ty - Q.r * 2, Q.r * 4, Q.r * 4); g.restore(); return; }
  const dx = tx - sx, dy = ty - sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, sag = Math.sin(t * 2.5) * Math.min(26, L * 0.08);
  const at = (q, o) => { const b = Math.sin(q * Math.PI) * sag + o; return [sx + dx * q + nx * b, sy + dy * q + ny * b]; };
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
function mdUberShine(Q, cx, cy) {
  if (Nuevas.supercarga) return Nuevas.supercarga(Q, cx, cy);   // nuevas-5.js
  const g = ctx, x = Q.x - cx, y = Q.y - cy, R = Q.r + 3, sw = ((game.t * 1.3) % 1) * 2 - 1;
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = 'rgba(253,230,138,.12)'; g.fillRect(x - R, y - R, R * 2, R * 2);
  g.translate(x + sw * R * 1.6, y); g.rotate(0.6); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-3, -R * 2, 6, R * 4); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-9, -R * 2, 18, R * 4); g.restore();   // destello que barre
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(game.t * 12); g.strokeStyle = `rgb(${MD_GOLD})`; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R + 3, 0, TAU); g.stroke(); g.globalAlpha = 0.2; g.drawImage(rkGlowSpr(MD_RED), x - R * 2.4, y - R * 2.4, R * 4.8, R * 4.8); g.restore();
}

// ---------------------------------------------------------------- jeringas, sierra y C
function mdSyrHit(b, e) {
  const big = b.r >= 8, n = big ? 14 : 3; rkGlow(e.x, e.y, big ? 90 : 18, 0.15, MD_BLUE);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(60, big ? 280 : 140); rfx({ k: 'mddrop', x: e.x, y: e.y, z: 6, vz: rand(40, 140), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.35, 0.6), s: rand(1.5, big ? 4 : 2.5) }); }
  if (big) { kfx({ k: 'mdsplat', x: e.x, y: e.y, r: 70, life: 2.5, seed: Math.random() * 40 }); rkRing(e.x, e.y, 10, 110, 0.4, 5, MD_BLUE, 0); for (let i = 0; i < 6; i++) rfx({ k: 'mdglass', x: e.x, y: e.y, vx: rand(-200, 200), vy: rand(-200, 200), drag: 0.1, life: 0.45, rot: Math.random() * TAU, vr: rand(-15, 15) }); game.shake = Math.max(game.shake, 5); }
}
function drawMdBigSyringe(b, x, y, a) {   // jeringa gorda de la C
  const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(MD_BLUE), -24, -14, 48, 28); g.restore();
  g.save(); g.translate(x, y); g.rotate(a); hrect(-16, -5, 24, 10, 'rgba(226,232,240,.95)', '#475569', 1.2, 2); hrect(-14, -3.5, 18, 7, `rgba(${MD_BLUE},${0.8 + 0.2 * Math.sin(game.t * 20)})`); hrect(-22, -6.5, 6, 13, '#94a3b8', '#334155', 1, 1);
  g.strokeStyle = '#cbd5e1'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(8, 0); g.lineTo(20, 0); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-12, -3, 14, 1.5); g.restore();
}
function mdSaw(Q, hits) {
  rfx({ k: 'mdsaw', x: Q.x, y: Q.y, o: Q, a: Q.angle, life: 0.25 });
  for (const e of hits) { rkSparks(e.x, e.y, 5, 260, '254,240,138', Math.atan2(e.y - Q.y, e.x - Q.x), 0.9); rkGlow(e.x, e.y, 26, 0.12, MD_RED); }
  if (hits.length) { game.shake = Math.max(game.shake, 3); for (let i = 0; i < hits.length && i < 4; i++) rfx({ k: 'mdcross', x: Q.x + rand(-14, 14), y: Q.y - 10, life: 0.8 }); }
}
function mdUberStart(Q, T) { rkGlow(Q.x, Q.y, 240, 0.4, MD_GOLD); rkRing(Q.x, Q.y, 10, 220, 0.45, 8, MD_GOLD, 0); rkRing(Q.x, Q.y, 6, 160, 0.35, 3, '255,255,255', 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * 200, Q.y + Math.sin(a) * 200, 0.25, MD_GOLD); } if (T && T !== Q) rkRing(T.x, T.y, 6, 80, 0.4, 5, MD_GOLD, 0); }

// ---------------------------------------------------------------- capas
function drawMedicoGround(cx, cy) { const g = ctx; for (const o of KFX) if (o.k === 'mdsplat') { const f = o.t / o.life, k = Math.min(1, o.t / 0.1) * (1 - f * f); g.globalAlpha = 0.45 * k; g.fillStyle = '#0284c7'; ckBlob(g, o.x - cx, o.y - cy, o.r * 0.7, o.seed, 18, 0.2); g.fill(); g.globalAlpha = 0.35 * k; g.fillStyle = '#7dd3fc'; ckBlob(g, o.x - cx - 6, o.y - cy - 6, o.r * 0.35, o.seed + 3, 12, 0.2); g.fill(); } g.globalAlpha = 1; }
function drawMedicoAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'medico' && Q.uber > 0 && !Q.dead) { mdUberShine(Q, cx, cy); const T = Q.beamIdx >= 0 ? players.find(o => o.idx === Q.beamIdx) : null; if (T && !T.dead && T !== Q) mdUberShine(T, cx, cy); }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 100) continue;   // solo las 'md…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'mdcross') { const yy = y - f * 30; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = o.gold ? '#fde68a' : '#ef4444'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.rect(x - 2, yy - 6, 4, 12); g.rect(x - 6, yy - 2, 12, 4); g.fill(); }
    else if (o.k === 'mddrop') { g.globalAlpha = Math.min(1, (1 - f) * 2.5); g.fillStyle = `rgb(${MD_BLUE})`; g.beginPath(); g.arc(x, y - o.z, o.s, 0, TAU); g.fill(); }
    else if (o.k === 'mdglass') { g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = 'rgba(226,232,240,.9)'; g.beginPath(); g.moveTo(-4, -2); g.lineTo(4, -1); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); }
    else if (o.k === 'mdsaw') {   // la sierra barre el arco: dientes que giran
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, p = rkOut(Math.min(1, f * 1.6)), a = o.a - 0.8 + 1.6 * p, R = 62, px = qx + Math.cos(a) * R, py = qy + Math.sin(a) * R;
      g.save(); g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = '#e5e7eb'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(qx, qy, R, o.a - 0.8, a); g.stroke();
      g.globalAlpha = 1 - f * 0.5; g.translate(px, py); g.rotate(game.t * 30); g.fillStyle = '#d1d5db'; g.strokeStyle = '#475569'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 20; i++) { const aa = i / 20 * TAU, r = i % 2 ? 9 : 12; g.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#64748b'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); g.restore();
    }
  }
  g.globalAlpha = 1;
}
