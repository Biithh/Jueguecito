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
  for (let i = 0; i < 6; i++) { const a = t * 0.4 + i * TAU / 6, r = R * (0.5 + 0.3 * Math.sin(t + i)); g.globalAlpha = 0.4 * k; efVol(g, '#4a4352', x + Math.cos(a) * r - 24, y + Math.sin(a) * r - 24, 48, 48); }
  g.globalAlpha = 1;
}

// Estela del vuelo: cinta roja entre dos filos azules que sigue el rumbo de verdad, y rachas de aire a los lados
function pgTrail(g, Q, F, cx, cy, a) {
  const t = game.t, H = F.H || (F.H = []), h = H[H.length - 1]; if (!h || t - h[2] > 0.018 && d2(h[0], h[1], Q.x, Q.y) > 36) H.push([Q.x, Q.y, t]);
  while (H.length && t - H[0][2] > 0.42) H.shift(); if (H.length < 3) return;
  const T = [...H, [Q.x, Q.y, t]], n = T.length, N = T.map((p, i) => { const q = T[Math.max(0, i - 1)], w = T[Math.min(n - 1, i + 1)], l = Math.hypot(w[0] - q[0], w[1] - q[1]) || 1; return [-(w[1] - q[1]) / l, (w[0] - q[0]) / l]; });
  const cinta = (off, w, col, al) => { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); for (const s of [1, -1]) for (let j = 0; j < n; j++) { const i = s > 0 ? j : n - 1 - j, u = Math.max(0, 1 - (t - T[i][2]) / 0.42), d = off * (0.5 + 0.5 * u) + s * w * u + Math.sin(t * 16 - i * 0.7) * (1 - u) * 3; g[j || s < 0 ? 'lineTo' : 'moveTo'](T[i][0] + N[i][0] * d - cx, T[i][1] + N[i][1] * d - cy); } g.closePath(); g.fill(); };
  cinta(0, Q.r * 1.15, '#dc2626', 0.3); cinta(0, Q.r * 0.72, '#ef4444', 0.45); cinta(0, Q.r * 0.22, '#ffd9d0', 0.55);
  if (OPT.fx !== 'bajo') for (const s of [-1, 1]) { cinta(s * Q.r * 1.25, Q.r * 0.22, '#2563eb', 0.7); cinta(s * Q.r * 1.25, Q.r * 0.08, '#dbeafe', 0.9); }
  for (let i = 0; i < (OPT.fx === 'bajo' ? 4 : 9); i++) {   // rachas que se quedan atrás
    const v = (t * 3.1 + srnd(i, 4101)) % 1, k = Math.floor(t * 3.1 + srnd(i, 4101)), b = (srnd(i + k * 7, 4102) - 0.5) * Q.r * 7, d = Q.r * 2.4 - v * Q.r * 11, L = Q.r * (2 + 2 * srnd(i, 4103)), x = Q.x - cx + Math.cos(a) * d - Math.sin(a) * b, y = Q.y - cy + Math.sin(a) * d + Math.cos(a) * b;
    g.save(); g.translate(x, y); g.rotate(a); for (const [w, c, al] of [[2.6, '#7fa9e6', 0.45], [1.3, '#ffffff', 0.9]]) { g.globalAlpha = al * Math.sin(v * Math.PI); g.fillStyle = c; g.beginPath(); g.moveTo(w * 2, 0); g.quadraticCurveTo(0, w, -L, 0); g.quadraticCurveTo(0, -w, w * 2, 0); g.fill(); } g.restore();
  }
  g.globalAlpha = 1;
}
// Cono de vapor que se forma al romper la barrera del sonido: el morro abre el aire y la niebla se pega a los lados
const pgCono = () => efEstHoja('pgcono', 260, q => {
  for (const s of [-1, 1]) for (let i = 0; i < 46; i++) {
    const u = srnd(i, 4110 + s), v = srnd(i, 4113 + s), x0 = 104 - u * 60, y0 = s * (10 + (104 - x0) * 0.62), L = 60 + 90 * v, k = 0.5 + 0.5 * v;
    q.strokeStyle = i % 4 ? `rgba(255,255,255,${0.1 + 0.2 * k})` : `rgba(120,170,235,${0.24 * k})`; q.lineWidth = 2 + 7 * v; q.lineCap = 'round';
    q.beginPath(); q.moveTo(x0, y0 * 0.92); q.quadraticCurveTo(x0 - L * 0.5, y0 + s * L * 0.34, x0 - L, y0 + s * L * (0.42 + 0.1 * u)); q.stroke();
  }
  q.globalCompositeOperation = 'destination-out'; const G = q.createLinearGradient(-20, 0, -122, 0); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); q.fillStyle = G; q.fillRect(-130, -130, 112, 260); q.globalCompositeOperation = 'source-over';
  for (const [w, c] of [[13, '110,160,230'], [7, '255,255,255'], [2.6, '255,255,255']]) { const G2 = q.createLinearGradient(-20, 0, 96, 0); G2.addColorStop(0, `rgba(${c},0)`); G2.addColorStop(1, `rgba(${c},${w > 10 ? 0.4 : w > 5 ? 0.6 : 1})`); q.fillStyle = G2;   // media luna: gorda en el morro, afilada en las puntas
    q.beginPath(); q.moveTo(-20, -92); q.quadraticCurveTo(66, -52, 100, -24); q.quadraticCurveTo(122, 0, 100, 24); q.quadraticCurveTo(66, 52, -20, 92); q.quadraticCurveTo(60, 50, 98 - w, 23); q.quadraticCurveTo(120 - w * 1.5, 0, 98 - w, -23); q.quadraticCurveTo(60, -50, -20, -92); q.fill(); }
});
function pgShock(Q, cx, cy) {   // por encima de él
  const F = Q._pg && Q._pg.fly; if (!F || !Q.rush || !Q.rush.sonic) return; const g = ctx, t = game.t, z = Q.r * 4.4 * (1 + 0.04 * Math.sin(t * 40)), im = pgCono(); F.k = Math.min(1, (F.k || 0) + 0.08);
  g.save(); g.translate(Q.x - cx, Q.y - cy); g.rotate(Q.angle); g.globalAlpha = 0.85 * F.k; g.scale(1, Math.sin(t * 23) > 0 ? 1 : -1); g.drawImage(im, -z * 0.86, -z, z * 2, z * 2); g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- vuelo supersónico (ulti): capa al viento, sombra en el suelo y estampidos
function pgFlightFx(Q, cx, cy) {
  const r = Q.rush, st = Q._pg || (Q._pg = {});
  if (r && r.sonic) {
    if (!st.fly) { st.fly = { last: 0, boom: 0 }; rkGlow(Q.x, Q.y, 140, 0.3, '255,255,255'); rkRing(Q.x, Q.y, 20, 200, 0.5, 9, PG_MIST, 5); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 22, 0.8, Math.cos(a) * 260, Math.sin(a) * 260); } game.shake = Math.max(game.shake, 8); }
    const g = ctx, a = Q.angle, x = Q.x - cx, y = Q.y - cy;
    g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 14, y + 26, Q.r * 0.9, Q.r * 0.45, 0, 0, TAU); g.fill(); g.globalAlpha = 1;   // sombra lejos: va volando
    pgTrail(g, Q, st.fly, cx, cy, a);
    if (game.t - st.fly.boom > 0.5) { st.fly.boom = game.t; rfx({ k: 'pgcone', x: Q.x - Math.cos(a) * 10, y: Q.y - Math.sin(a) * 10, life: 0.55, a, big: true }); }
  } else if (st.fly) { st.fly = null; rkRing(Q.x, Q.y, 10, 120, 0.4, 7, PG_MIST, 0); kjCracks(Q.x, Q.y, 16, 90, 8, 1.2); }
}

// ---------------------------------------------------------------- capas
function drawPgGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'paragon') pgFlightFx(Q, cx, cy); }
function drawPgAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'pgcone') {   // disco de vapor visto de canto: se abre de lado a lado y se deshace en jirones
      const s = (o.big ? 78 : 30) * (0.35 + 0.65 * rkOut(f)), v = 1 - f; g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); g.save(); g.scale(0.34, 1); efOnda(g, 0, 0, s, f, '#8fb6ee', 0.9 * v, true); efOnda(g, 0, 0, s * 0.8, f, '#ffffff', 0.9 * v, true); g.restore();
      if (o.big && OPT.fx !== 'bajo') for (let i = 0; i < 18; i++) {   // jirones que el aire se lleva hacia atrás
        const th = i * TAU / 18 + 0.2 * srnd(i, 4120), X = Math.cos(th) * s * 0.3, Y = Math.sin(th) * s * 0.92, L = s * (0.35 + 0.7 * srnd(i, 4121)) * (0.3 + f), w = 5 + 6 * srnd(i, 4122); g.globalAlpha = 0.5 * v; g.fillStyle = i % 3 ? '#ffffff' : '#a9c8f2'; g.beginPath(); g.moveTo(X + 5, Y); g.quadraticCurveTo(X - L * 0.3, Y - w, X - L, Y + Math.sin(th) * L * 0.2); g.quadraticCurveTo(X - L * 0.3, Y + w, X + 5, Y); g.fill();
      }
      g.restore();
    }
    else if (o.k === 'pgmist') { const r = o.r * (0.6 + f * 0.8); efBocanada(g, o.x - cx, o.y - cy, r * 0.9, f, '#8f86a8', 0.5, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 * (1 - f); g.drawImage(rkGlowSpr(PG_MIST), o.x - cx - r * 0.6, o.y - cy - r * 0.6, r * 1.2, r * 1.2); g.globalCompositeOperation = 'source-over'; }
  }
  for (const Q of players) if (!Q.dead && Q.c.id === 'paragon') pgShock(Q, cx, cy);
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
