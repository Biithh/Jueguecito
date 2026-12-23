'use strict';
// =============================================================== Paragón (Superman): puñetazos, visión térmica, soplido helado y vuelo supersónico
// Estética: azul y rojo del traje, capa al viento, rayos de calor rojos que funden el suelo, aliento helado que
// cubre de escarcha (vaho y cristales, no el hielo del Rey Hielo) y estampidos sónicos al volar. Solo visual.

const PG_RED = '239,68,68', PG_BLUE = '96,165,250', PG_MIST = '224,242,254';

// ---------------------------------------------------------------- puñetazo: estampido de aire y polvo
function pgPunchFx(s) {
  if (s._pg) return; s._pg = true; const R = s.range + 14;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    rkGlow(e.x, e.y, 40, 0.12, '255,255,255'); rfx({ k: 'pgcone', x: e.x, y: e.y, life: 0.25, a: s.ang }); kjDust(e.x, e.y, 18, 0.5, Math.cos(s.ang) * 200, Math.sin(s.ang) * 200);
  }
  game.shake = Math.max(game.shake, 3);
}

// ---------------------------------------------------------------- visión térmica (habilidad): ojos rojos, suelo fundido, humo
function pgHeatFx(Q, b, cx, cy) {
  const e = b.eye || 14, px = -Math.sin(b.ang), py = Math.cos(b.ang), off = Q.r * 0.32, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), g = ctx, t = game.t;
  g.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) { const ox = Q.x + ux * e + px * off * s - cx, oy = Q.y + uy * e + py * off * s - cy, r = 14 + Math.sin(t * 50 + s) * 3; g.globalAlpha = 1; g.drawImage(rkGlowSpr(PG_RED), ox - r, oy - r, r * 2, r * 2); g.drawImage(rkGlowSpr('255,255,255'), ox - 4, oy - 4, 8, 8); }
  const ex = Q.x + ux * (e + L), ey = Q.y + uy * (e + L), ir = 26 + Math.sin(t * 30) * 5; g.drawImage(rkGlowSpr('255,140,60'), ex - cx - ir, ey - cy - ir, ir * 2, ir * 2);
  g.globalCompositeOperation = 'source-over';
  const st = Q._pgB && Q._pgB.b === b ? Q._pgB : (Q._pgB = { b, last: 0 });
  if (t - st.last > 0.05) { st.last = t; for (const s of [-1, 1]) kfx({ k: 'melt', x1: Q.x + ux * 30 + px * off * s, y1: Q.y + uy * 30 + py * off * s, x2: ex + px * off * s, y2: ey + py * off * s, w: 7, rgb: '255,120,60', life: 1.4 }); rkSparks(ex, ey, 3, 260, '255,170,80'); if (Math.random() < 0.6) rkSmoke(ex, ey, 14, 0.7, 40); }
}

// ---------------------------------------------------------------- soplido helado (C): vaho que sale de la boca y escarcha en la zona
function pgBreathFx(Q, z) {
  const a = Math.atan2(z.y - Q.y, z.x - Q.x), d = Math.hypot(z.x - Q.x, z.y - Q.y);
  for (let i = 0; i < 18; i++) { const f = i / 18; later(f * 0.25, () => rfx({ k: 'pgmist', x: Q.x + Math.cos(a) * (20 + d * f), y: Q.y + Math.sin(a) * (20 + d * f), r: 14 + f * 30, life: 0.8, vx: Math.cos(a) * 60 + rand(-20, 20), vy: Math.sin(a) * 60 + rand(-20, 20) })); }
}
function drawPgFrost(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, k = Math.min(1, t / 0.35, (z.life - t) / 0.6);
  if (!z._pg) { z._pg = true; pgBreathFx(P, z); }
  g.globalAlpha = 0.35 * k; g.drawImage(rkSpr('pgfrost', 128, (q, S) => { const gr = q.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(240,249,255,.9)'); gr.addColorStop(0.7, 'rgba(186,230,253,.5)'); gr.addColorStop(1, 'rgba(186,230,253,0)'); q.fillStyle = gr; q.fillRect(0, 0, S, S); }), x - R, y - R, R * 2, R * 2);
  g.strokeStyle = `rgba(${PG_MIST},${0.8 * k})`; g.lineWidth = 1.2;   // cristales de escarcha que crecen (ramas finas)
  for (let i = 0; i < 12; i++) { const a = srnd(z.x, i) * TAU, d = R * (0.2 + 0.7 * srnd(z.y, i)), L = 10 + 14 * Math.min(1, t / 0.6), bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d; g.beginPath(); for (let j = 0; j < 3; j++) { const b = a + j * Math.PI / 3; g.moveTo(bx - Math.cos(b) * L, by - Math.sin(b) * L); g.lineTo(bx + Math.cos(b) * L, by + Math.sin(b) * L); } g.stroke(); }
  for (let i = 0; i < 6; i++) { const a = t * 0.4 + i * TAU / 6, r = R * (0.5 + 0.3 * Math.sin(t + i)); g.globalAlpha = 0.4 * k; g.drawImage(rkSmokeSpr(), x + Math.cos(a) * r - 24, y + Math.sin(a) * r - 24, 48, 48); }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- vuelo supersónico (ulti): capa al viento, sombra en el suelo y estampidos
function pgFlightFx(Q, cx, cy) {
  const r = Q.rush, st = Q._pg || (Q._pg = {});
  if (r && r.sonic) {
    if (!st.fly) { st.fly = { last: 0, boom: 0 }; rkGlow(Q.x, Q.y, 140, 0.3, '255,255,255'); rkRing(Q.x, Q.y, 20, 200, 0.5, 9, PG_MIST, 5); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 22, 0.8, Math.cos(a) * 260, Math.sin(a) * 260); } game.shake = Math.max(game.shake, 8); }
    const g = ctx, a = Q.angle, x = Q.x - cx, y = Q.y - cy;
    g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 14, y + 26, Q.r * 0.9, Q.r * 0.45, 0, 0, TAU); g.fill(); g.globalAlpha = 1;   // sombra lejos: va volando
    if (game.t - st.fly.last > 0.03) { st.fly.last = game.t; rfx({ k: 'pgcape', x: Q.x - Math.cos(a) * Q.r, y: Q.y - Math.sin(a) * Q.r, life: 0.3, a }); }
    if (game.t - st.fly.boom > 0.45) { st.fly.boom = game.t; rfx({ k: 'pgcone', x: Q.x + Math.cos(a) * 20, y: Q.y + Math.sin(a) * 20, life: 0.35, a, big: true }); }
  } else if (st.fly) { st.fly = null; rkRing(Q.x, Q.y, 10, 120, 0.4, 7, PG_MIST, 0); kjCracks(Q.x, Q.y, 16, 90, 8, 1.2); }
}

// ---------------------------------------------------------------- capas
function drawPgGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'paragon') pgFlightFx(Q, cx, cy); }
function drawPgAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'pgcone') { const s = (o.big ? 46 : 22) * (0.5 + rkOut(f)); g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = o.big ? 3 : 2; g.beginPath(); g.ellipse(0, 0, s * 0.35, s, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); g.restore(); }
    else if (o.k === 'pgmist') { const r = o.r * (0.6 + f * 0.8); efBocanada(g, o.x - cx, o.y - cy, r * 0.9, f, '#8f86a8', 0.5, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 * (1 - f); g.drawImage(rkGlowSpr(PG_MIST), o.x - cx - r * 0.6, o.y - cy - r * 0.6, r * 1.2, r * 1.2); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'pgcape') { g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a + Math.PI); g.globalAlpha = 0.7 * (1 - f); g.fillStyle = '#dc2626'; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(14 + f * 10, -6, 22 + f * 16, Math.sin(o.t * 30) * 4); g.quadraticCurveTo(14 + f * 10, 6, 0, 9); g.closePath(); g.fill(); g.restore(); }
  }
  g.globalAlpha = 1;
}

// Capa de Superman: roja con pliegues que ondean (más al moverse o volar) y el escudo de la S en la espalda
function pgCape(g) {
  const r = g.r, o = g.o, fly = !!(o.pl && o.pl.rush && o.pl.rush.sonic), mv = o.moving || fly ? 1 : 0, t = g.t;
  const L = r * (2.9 + mv * 0.5 + (fly ? 0.5 : 0)), W = r * (1.35 + mv * 0.1), n = 7, pts = [];
  pts.push([-2, -r * 1.1]);
  for (let i = 0; i <= n; i++) {   // borde de abajo con ondas que corren hacia atrás
    const v = -1 + 2 * i / n, wave = Math.sin(t * (5 + mv * 6) - i * 1.3) * r * (0.12 + mv * 0.12);
    pts.push([-L + wave - (1 - v * v) * r * 0.25, v * W + Math.sin(t * 3 + i) * 1.2]);
  }
  pts.push([-2, r * 1.1]);
  hpoly(pts, '#dc2626', '#7f1d1d', 1.6);
  ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.clip();
  for (let k = -2; k <= 2; k++) {   // pliegues: sombra y brillo alternos
    const yy = k * W * 0.36, ph = Math.sin(t * (4 + mv * 5) - k) * r * 0.12;
    ctx.strokeStyle = k % 2 ? 'rgba(127,29,29,.55)' : 'rgba(252,165,165,.28)'; ctx.lineWidth = k % 2 ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(-r * 0.6, yy * 0.75); ctx.quadraticCurveTo(-L * 0.6, yy + ph, -L - 2, yy * 1.05 + ph * 1.6); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-r * 0.9, -W - 2, r * 0.5, W * 2 + 4);   // sombra bajo los hombros
  ctx.restore();
  ctx.save(); ctx.translate(-r * 1.95 - L * 0.1, Math.sin(t * 3) * 0.8); ctx.rotate(Math.PI / 2);   // el escudo: la punta mira a los pies
  const sc = r / 13; ctx.scale(sc, sc);
  hpoly([[-8.5, -6], [8.5, -6], [11, -2], [0, 9.5], [-11, -2]], '#facc15', '#7f1d1d', 1.4);
  hpoly([[-6.8, -4.3], [6.8, -4.3], [8.4, -1.8], [0, 7], [-8.4, -1.8]], null, '#b91c1c', 1.1);
  ctx.fillStyle = '#dc2626'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('S', 0, 0.2);
  ctx.restore();
}
