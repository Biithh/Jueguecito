'use strict';
// =============================================================== Coloso (El Gigante de Hierro): puñetazos de hierro, pisotón, rayo de los ojos y máquina de guerra
// Estética: robot gigante de hierro. Golpes que suenan a metal (chispas naranjas, polvo, grietas), pasos que hacen
// temblar el suelo y, al enfadarse, se convierte en arma: placas que se abren, ojos rojos y retículas.
// Solo visual (motor RFX y marcas KFX).

const CO_SPARK = '253,186,116', CO_RED = '239,68,68', CO_GRN = '74,222,128';
function coPlates(x, y, n) { for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.2, 0.2); rfx({ k: 'coplate', x: x + Math.cos(a) * 20, y: y + Math.sin(a) * 20, vx: Math.cos(a) * rand(80, 150), vy: Math.sin(a) * rand(80, 150), drag: 0.05, life: 0.5, rot: a, vr: rand(-6, 6) }); } }

// ---------------------------------------------------------------- puñetazo de hierro
function coPunchFx(s) {
  if (s._co) return; s._co = true; const R = s.range + 14;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    rkGlow(e.x, e.y, 46, 0.15, CO_SPARK); rkSparks(e.x, e.y, 6, 320, CO_SPARK, s.ang, 0.8); rkRing(e.x, e.y, e.r * 0.5, e.r + 26, 0.25, 5, '226,232,240', 0); kjDust(e.x, e.y, 18, 0.5, Math.cos(s.ang) * 120, Math.sin(s.ang) * 120);
  }
  const fx = s.x + Math.cos(s.ang) * s.range * 0.8, fy = s.y + Math.sin(s.ang) * s.range * 0.8; kjCracks(fx, fy, 6, 40, 5, 0.9); game.shake = Math.max(game.shake, 3);
}

// ---------------------------------------------------------------- pisotón
function coStompFx(Q) {
  const R = 170 * (Q.stompBig || 1);
  rkRing(Q.x, Q.y, 20, R, 0.45, 12, '214,211,209', 4); rkRing(Q.x, Q.y, 10, R * 0.6, 0.3, 5, '255,255,255', 0);
  kjCracks(Q.x, Q.y, 20, R * 0.95, 12, 1.8); kfx({ k: 'crater', x: Q.x, y: Q.y, r: 70, life: 2 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; kjDust(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 26, 0.9, Math.cos(a) * 220, Math.sin(a) * 220); }
  for (let i = 0; i < 10; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(140, 280), '#78716c');
  for (const e of enemies) { if (e.dead || (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 > (R + e.r) ** 2) continue; rkChunk(e.x, e.y, Math.random() * TAU, 120, '#57534e'); }
  game.shake = Math.max(game.shake, 10);
}

// ---------------------------------------------------------------- rayo de los ojos (C): dos rayos verdes que funden el suelo
function coEyesFx(Q, b, cx, cy) {
  const e = b.eye || 14, px = -Math.sin(b.ang), py = Math.cos(b.ang), off = Q.r * 0.32, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), g = ctx, t = game.t;
  g.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) { const ox = Q.x + ux * e + px * off * s - cx, oy = Q.y + uy * e + py * off * s - cy, r = 18 + Math.sin(t * 45 + s) * 3; g.globalAlpha = 1; g.drawImage(rkGlowSpr(CO_GRN), ox - r, oy - r, r * 2, r * 2); }
  const ex = Q.x + ux * (e + L), ey = Q.y + uy * (e + L), ir = 34 + Math.sin(t * 30) * 6; g.drawImage(rkGlowSpr(CO_GRN), ex - cx - ir, ey - cy - ir, ir * 2, ir * 2);
  g.globalCompositeOperation = 'source-over';
  const st = Q._coB && Q._coB.b === b ? Q._coB : (Q._coB = { b, last: 0 });
  if (t - st.last > 0.06) { st.last = t; for (const s of [-1, 1]) kfx({ k: 'melt', x1: Q.x + ux * 30 + px * off * s, y1: Q.y + uy * 30 + py * off * s, x2: ex + px * off * s, y2: ey + py * off * s, w: 8, rgb: CO_GRN, life: 1.4 }); rkSparks(ex, ey, 3, 260, CO_GRN); if (Math.random() < 0.5) rkSmoke(ex, ey, 14, 0.6, 30); }
}

// ---------------------------------------------------------------- máquina de guerra (ulti): transformación, ojos rojos y retículas
function coWarFx(Q, cx, cy, lay) {
  const st = Q._co || (Q._co = {}), on = Q.war > 0, g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (lay === 0) {
    if (on && !st.war) { st.war = { t0: t }; coPlates(Q.x, Q.y, 12); rkGlow(Q.x, Q.y, 200, 0.4, CO_RED); rkRing(Q.x, Q.y, 20, 320, 0.7, 12, CO_RED, 6); kjCracks(Q.x, Q.y, 30, 200, 14, 2.5, CO_RED); for (let i = 0; i < 12; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(150, 300), '#57534e'); }
    if (!on && st.war) { st.war = null; coPlates(Q.x, Q.y, 8); for (let i = 0; i < 6; i++) rkSmoke(Q.x + rand(-20, 20), Q.y + rand(-20, 20), 20, 1, 40); }
    if (!on) return;
    const k = Math.min(1, (t - st.war.t0) / 0.5) * Math.min(1, Q.war / 0.6), pulse = 0.5 + 0.5 * Math.sin(t * 6);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.3 + 0.15 * pulse) * k; g.drawImage(rkGlowSpr(CO_RED), x - 100, y - 100, 200, 200);
    g.strokeStyle = `rgb(${CO_RED})`; g.lineWidth = 2;   // anillos de puntería que giran
    for (let i = 0; i < 2; i++) { const r = 60 + i * 22, rot = t * (i ? -1.2 : 0.8); g.globalAlpha = 0.6 * k; g.setLineDash([16, 10]); g.lineDashOffset = rot * 40; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
    g.setLineDash([]); g.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.15) { const a = Math.random() * TAU; rkBolt(Q.x + Math.cos(a) * 20, Q.y + Math.sin(a) * 20, Q.x + Math.cos(a) * 60, Q.y + Math.sin(a) * 60, 0.1, CO_RED); }
    // retículas sobre los mobs más cercanos
    const list = enemies.filter(e => !e.dead && onScreen(e, 0)).map(e => [e, (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 6);
    for (const [e] of list) { const ex = e.x - cx, ey = e.y - cy, s = e.r + 8; g.save(); g.translate(ex, ey); g.rotate(t * 2); g.globalAlpha = 0.85 * k; g.strokeStyle = `rgb(${CO_RED})`; g.lineWidth = 2; for (let q = 0; q < 4; q++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(s, s - 6); g.lineTo(s, s); g.lineTo(s - 6, s); g.stroke(); } g.restore(); }
    g.globalAlpha = 1;
  } else if (on) {   // ojos rojos que brillan por encima de la ficha
    const a = Q.angle; g.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) { const ex = x + Math.cos(a) * Q.r * 0.45 - Math.sin(a) * s * Q.r * 0.3, ey = y + Math.sin(a) * Q.r * 0.45 + Math.cos(a) * s * Q.r * 0.3; g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(CO_RED), ex - 12, ey - 12, 24, 24); g.drawImage(rkGlowSpr('255,255,255'), ex - 3, ey - 3, 6, 6); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- capas
function drawColosoGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'coloso') coWarFx(Q, cx, cy, 0); }
function drawColosoAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) if (o.k === 'coplate') { const f = o.t / o.life; g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.rot); g.globalAlpha = 1 - f; g.fillStyle = '#64748b'; g.strokeStyle = '#1e293b'; g.lineWidth = 1.5; g.fillRect(-8, -5, 16, 10); g.strokeRect(-8, -5, 16, 10); g.fillStyle = '#94a3b8'; g.fillRect(-6, -3, 3, 3); g.restore(); }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'coloso') coWarFx(Q, cx, cy, 1);
}
