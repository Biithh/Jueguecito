'use strict';
// =============================================================== Broly (Dragon Ball Super: Broly): furia, embestida, rayo de la boca y súper saiyan legendario
// Estética: aura de ki verde que crece con la furia, golpes que agrietan el suelo, rocas que se levantan, rayos
// verdes y, en la ulti, el súper saiyan legendario: aura verde enorme con llamas, rayos y suelo que se rompe solo.
// Solo visual (motor RFX y marcas KFX).

const BL_G = '74,222,128', BL_L = '187,247,208', BL_GOLD = '250,204,21';
function blRage(Q) { return Math.min(1, (Q.rage || 0) / (Q.rageMax || 100)); }
function blAura(g, x, y, R, k, t, big) {   // aura de llama: lenguas verdes que suben (vista desde arriba: anillo que ondula hacia arriba)
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.35 * k; g.drawImage(rkGlowSpr(BL_G), x - R * 1.6, y - R * 1.6, R * 3.2, R * 3.2);
  const N = big ? 14 : 9;
  for (let i = 0; i < N; i++) { const a = i / N * TAU + Math.sin(t * 3 + i) * 0.2, h = (0.6 + 0.4 * Math.sin(t * 9 + i * 2.3)) * R * (big ? 1.1 : 0.8), bx = x + Math.cos(a) * R * 0.7, by = y + Math.sin(a) * R * 0.7; g.globalAlpha = 0.55 * k; g.drawImage(rkGlowSpr(i % 3 ? BL_G : BL_L), bx - R * 0.35, by - h - R * 0.1, R * 0.7, h + R * 0.2); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- puñetazos: el suelo se agrieta, más cuanto más furioso
function blPunchFx(s) {
  if (s._bl) return; s._bl = true; const own = s.o || P, r = own ? blRage(own) : 0, R = s.range + 14; let hit = false;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    hit = true; rkGlow(e.x, e.y, 40 + r * 30, 0.15, BL_G); rkRing(e.x, e.y, e.r * 0.5, e.r + 24 + r * 20, 0.25, 5, BL_L, 0); rkSparks(e.x, e.y, 4 + Math.round(r * 4), 300, BL_G, s.ang, 0.8); rkChunk(e.x, e.y, s.ang + rand(-0.6, 0.6), 200, '#57534e');
  }
  if (hit) { const fx = s.x + Math.cos(s.ang) * s.range * 0.7, fy = s.y + Math.sin(s.ang) * s.range * 0.7; kjCracks(fx, fy, 8, 40 + r * 40, 6, 1, r > 0.5 ? BL_G : undefined); game.shake = Math.max(game.shake, 3 + r * 4); }
}

// ---------------------------------------------------------------- embestida: cometa de ki y onda al final
function blChargeFx(Q, cx, cy) {
  const st = Q._bl || (Q._bl = {}), on = !!(Q.dash && Q.dash.charge);
  if (on) {
    const a = Math.atan2(Q.dash.vy, Q.dash.vx); if (!st.ch) { st.ch = true; rkGlow(Q.x, Q.y, 80, 0.25, BL_G); for (let i = 0; i < 6; i++) kjDust(Q.x, Q.y, 20, 0.6, -Math.cos(a + rand(-0.6, 0.6)) * 200, -Math.sin(a + rand(-0.6, 0.6)) * 200); }
    rfx({ k: 'blstreak', x: Q.x, y: Q.y, life: 0.3, a, r: Q.r });
    if (Math.random() < 0.5) kfx({ k: 'melt', x1: Q.x - Math.cos(a) * 20, y1: Q.y - Math.sin(a) * 20, x2: Q.x, y2: Q.y, w: 16, rgb: BL_G, life: 1 });
  } else if (st.ch) { st.ch = false; rkGlow(Q.x, Q.y, 120, 0.3, BL_G); rkRing(Q.x, Q.y, 10, 150, 0.4, 9, BL_L, 5); kjCracks(Q.x, Q.y, 14, 120, 10, 1.5, BL_G); for (let i = 0; i < 8; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(150, 280), '#57534e'); game.shake = Math.max(game.shake, 7); }
}

// ---------------------------------------------------------------- rayo de la boca (C)
function blBeamFx(Q, b, cx, cy, w, fade) {
  const e = b.eye || 14, ox = Q.x + Math.cos(b.ang) * e, oy = Q.y + Math.sin(b.ang) * e, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), t = game.t, g = ctx;
  const st = Q._blB && Q._blB.b === b ? Q._blB : (Q._blB = { b, last: 0 });
  g.globalCompositeOperation = 'lighter'; const ir = w * 2.4 + Math.sin(t * 35) * 6; g.globalAlpha = fade; g.drawImage(rkGlowSpr(BL_G), ox + ux * L - cx - ir, oy + uy * L - cy - ir, ir * 2, ir * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (t - st.last > 0.08) { st.last = t; const ex = ox + ux * L, ey = oy + uy * L; rkRing(ex, ey, 8, 70, 0.3, 5, BL_L, 0); for (let i = 0; i < 2; i++) rkChunk(ex, ey, Math.random() * TAU, rand(150, 260), '#57534e'); kjDust(ex, ey, 22, 0.7); kfx({ k: 'melt', x1: ox + ux * 30, y1: oy + uy * 30, x2: ex, y2: ey, w: w * 1.1, rgb: BL_G, life: 1.4 }); game.shake = Math.max(game.shake, 4); }
}

// ---------------------------------------------------------------- furia (pasiva) y súper saiyan legendario (ulti)
function blFuryFx(Q, cx, cy) {
  const st = Q._bl || (Q._bl = {}), g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, r = blRage(Q), on = Q.lssj > 0;
  if (on && !st.ss) { st.ss = { t0: t }; rkGlow(Q.x, Q.y, 260, 0.5, BL_G); rkGlow(Q.x, Q.y, 120, 0.3, '255,255,255'); rkRing(Q.x, Q.y, 20, 360, 0.8, 14, BL_G, 10); kjCracks(Q.x, Q.y, 30, 240, 16, 3, BL_G); for (let i = 0; i < 20; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(200, 420), '#57534e'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * 140, Q.y + Math.sin(a) * 140, 0.4, BL_L); } game.shake = Math.max(game.shake, 16); }
  if (!on && st.ss) st.ss = null;
  if (on) {
    const k = Math.min(1, (t - st.ss.t0) / 0.4) * Math.min(1, Q.lssj / 0.6);
    blAura(g, x, y, Q.r * 2.2, k, t, true);
    if (Math.random() < 0.5) { const a = Math.random() * TAU, d = Q.r + rand(4, 26); rkBolt(Q.x + Math.cos(a) * d * 0.6, Q.y + Math.sin(a) * d * 0.6, Q.x + Math.cos(a + rand(-0.5, 0.5)) * (d + 24), Q.y + Math.sin(a + rand(-0.5, 0.5)) * (d + 24), 0.1, Math.random() < 0.3 ? BL_GOLD : BL_L); }
    if (Math.random() < 0.12) { const a = Math.random() * TAU, d = rand(50, 120); rfx({ k: 'blrock', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, z: 0, vz: rand(40, 90), life: rand(1, 1.6), rot: Math.random() * TAU, vr: rand(-3, 3), s: rand(4, 8) }); }   // rocas que se levantan solas
    if (Math.random() < 0.05) { kjCracks(Q.x + rand(-40, 40), Q.y + rand(-40, 40), 6, 60, 5, 1.2, BL_G); game.shake = Math.max(game.shake, 3); }
  } else if (r > 0.05) blAura(g, x, y, Q.r * (1.1 + r * 0.7), r * 0.8, t, false);   // la furia se ve como un aura que crece
}

// ---------------------------------------------------------------- capas
function drawBrolyGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'broly') { blFuryFx(Q, cx, cy); blChargeFx(Q, cx, cy); } }
function drawBrolyAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'blstreak') { g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr(BL_G), -o.r * 2.5, -o.r * 1.2, o.r * 3, o.r * 2.4); g.restore(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'blrock') { const z = o.vz * o.t, x = o.x - cx, y = o.y - cy; g.globalAlpha = 0.3 * (1 - f); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, o.s, o.s * 0.4, 0, 0, TAU); g.fill(); g.save(); g.translate(x, y - z); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#78716c'; g.strokeStyle = `rgb(${BL_G})`; g.lineWidth = 1; g.beginPath(); g.moveTo(o.s, 0); g.lineTo(0, -o.s * 0.8); g.lineTo(-o.s, -o.s * 0.2); g.lineTo(-o.s * 0.5, o.s * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  }
  g.globalAlpha = 1;
}
