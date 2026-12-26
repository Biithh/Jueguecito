'use strict';
// =============================================================== Ángel (Mercy): rayo del bastón, pistola, Ángel de la guarda, Resplandor y Valquiria
// Luz dorada y plumas: el rayo del bastón con hebras que giran en espiral y motas que viajan hasta el aliado (amarillo
// cura, azul da daño, con su símbolo encima), balas doradas, vuelo con estela de plumas, estallido de luz con rayos y,
// en Valquiria, halo, plumas que caen y un pilar de luz en cada resurrección. Solo visual.

const AG_GOLD = '253,224,71', AG_WHITE = '255,251,235', AG_BLUE = '96,165,250';
function agFeatherSpr() { return rkSpr('agfeather', 32, (g, S) => { g.translate(S / 2, S / 2); g.fillStyle = '#fefce8'; g.strokeStyle = '#ca8a04'; g.lineWidth = 1; g.beginPath(); g.moveTo(-S * 0.42, 0); g.quadraticCurveTo(-S * 0.05, -S * 0.28, S * 0.42, -S * 0.04); g.quadraticCurveTo(0, S * 0.22, -S * 0.42, 0); g.fill(); g.stroke(); g.strokeStyle = 'rgba(202,138,4,.8)'; g.beginPath(); g.moveTo(-S * 0.42, 0); g.lineTo(S * 0.35, -S * 0.03); g.stroke(); }); }
function agFeathers(x, y, n, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(0.3, 1) * sp; rfx({ k: 'agfeather', x, y, z: rand(10, 30), vz: rand(20, 80), g: 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.25, life: rand(1, 1.6), rot: Math.random() * TAU, vr: rand(-3, 3), ph: Math.random() * TAU, s: rand(9, 13) }); } }

// ---------------------------------------------------------------- rayo del bastón
function drawAgBeam(Q, T, sx, sy, tx, ty, dmg) {
  const g = ctx, rgb = dmg ? AG_BLUE : AG_GOLD, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (T === Q) { g.strokeStyle = `rgb(${rgb})`; g.globalAlpha = 0.6; g.lineWidth = 3; g.beginPath(); g.arc(tx, ty, Q.r + 10, t * 4, t * 4 + Math.PI * 1.4); g.stroke(); g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(rgb), tx - Q.r * 2, ty - Q.r * 2, Q.r * 4, Q.r * 4); g.restore(); agGlyph(tx, ty - Q.r - 16, dmg, 0.8); return; }
  const dx = tx - sx, dy = ty - sy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, sag = Math.sin(t * 3) * Math.min(20, L * 0.06);
  const P2 = q => { const b = Math.sin(q * Math.PI) * sag; return [sx + dx * q + nx * b, sy + dy * q + ny * b]; };
  for (const [w, a] of [[16, 0.14], [7, 0.4], [2.5, 0.95]]) { g.strokeStyle = w < 3 ? `rgb(${AG_WHITE})` : `rgb(${rgb})`; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 16; i++) { const p = P2(i / 16); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
  for (const s of [-1, 1]) { g.strokeStyle = `rgb(${rgb})`; g.globalAlpha = 0.7; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i <= 30; i++) { const q = i / 30, p = P2(q), o = Math.sin(q * L * 0.06 - t * 12 * s) * 6 * Math.sin(q * Math.PI); i ? g.lineTo(p[0] + nx * o * s, p[1] + ny * o * s) : g.moveTo(p[0], p[1]); } g.stroke(); }   // dos hebras en espiral
  for (let k = 0; k < 6; k++) { const q = (t * 1.4 + k / 6) % 1, p = P2(q); g.globalAlpha = 0.9 * Math.sin(q * Math.PI); g.drawImage(rkGlowSpr(rgb), p[0] - 7, p[1] - 7, 14, 14); }   // motas que viajan
  g.globalAlpha = 0.45; g.drawImage(rkGlowSpr(rgb), tx - T.r * 2.2, ty - T.r * 2.2, T.r * 4.4, T.r * 4.4); g.drawImage(rkGlowSpr(rgb), sx - 10, sy - 10, 20, 20);
  g.restore(); agGlyph(tx, ty - T.r - 18, dmg, 1);
}
function agGlyph(x, y, dmg, al) {   // + amarillo si cura, flecha azul si da daño
  const g = ctx, b = Math.sin(game.t * 4) * 2; g.save(); g.globalAlpha = al; g.translate(x, y + b); g.lineWidth = 2; g.strokeStyle = dmg ? '#1e3a8a' : '#854d0e'; g.fillStyle = dmg ? '#93c5fd' : '#fde047';
  g.beginPath(); if (dmg) { g.moveTo(0, -7); g.lineTo(7, 2); g.lineTo(2.5, 2); g.lineTo(2.5, 7); g.lineTo(-2.5, 7); g.lineTo(-2.5, 2); g.lineTo(-7, 2); } else { const a = 2.6, c = 7; g.moveTo(-a, -c); g.lineTo(a, -c); g.lineTo(a, -a); g.lineTo(c, -a); g.lineTo(c, a); g.lineTo(a, a); g.lineTo(a, c); g.lineTo(-a, c); g.lineTo(-a, a); g.lineTo(-c, a); g.lineTo(-c, -a); g.lineTo(-a, -a); }
  g.closePath(); g.fill(); g.stroke(); g.restore();
}

// ---------------------------------------------------------------- pistola
function drawAgBolt(b, x, y) {
  const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = `rgba(${AG_GOLD},.5)`; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * 22, y - uy * 22); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * 12, y - uy * 12); g.stroke(); g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(AG_GOLD), x - 9, y - 9, 18, 18); g.restore();
}
function agBoltHit(b, e) { rkGlow(e.x, e.y, 22, 0.12, AG_GOLD); rkSparks(e.x, e.y, 3, 200, AG_GOLD, Math.atan2(b.vy, b.vx), 0.8); }
function agMuzzle() { const x = P.x + Math.cos(P.angle) * 22, y = P.y + Math.sin(P.angle) * 22; rkGlow(x, y, 18, 0.08, AG_GOLD); }

// ---------------------------------------------------------------- Ángel de la guarda (habilidad) y Resplandor (C)
function agFly(sx, sy, ex, ey) { rfx({ k: 'agtrail', x: sx, y: sy, ex, ey, life: 0.55 }); rkGlow(ex, ey, 60, 0.25, AG_GOLD); rkRing(ex, ey, 6, 60, 0.35, 3, AG_WHITE, 0); agFeathers(ex, ey, 5, 90); for (let i = 0; i < 6; i++) { const f = i / 6; agFeathers(sx + (ex - sx) * f, sy + (ey - sy) * f, 1, 40); } }
function agRadiance(x, y, R) {
  rfx({ k: 'agrays', x, y, R, life: 0.8 }); rkGlow(x, y, 140, 0.45, AG_GOLD); rkRing(x, y, 10, R, 0.55, 6, AG_GOLD, 0); rkRing(x, y, 6, R * 0.6, 0.4, 3, AG_WHITE, 0); agFeathers(x, y, 12, 220); game.shake = Math.max(game.shake, 4);
  for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, x, y) < R * R) rfx({ k: 'agpillar', x: Q.x, y: Q.y, o: Q, life: 0.9, s: 0.6 });
}

// ---------------------------------------------------------------- Valquiria (ulti) y resurrección
function drawAngelGround(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.c.id !== 'angel') continue;
    const on = Q.valk > 0 && !Q.dead;
    if (on && !Q._agV) { Q._agV = game.t; rkGlow(Q.x, Q.y, 170, 0.45, AG_WHITE); rkRing(Q.x, Q.y, 20, 700, 0.8, 10, AG_GOLD, 0); agFeathers(Q.x, Q.y, 24, 320); game.shake = Math.max(game.shake, 8); for (const R of players) if (!R.dead) rfx({ k: 'agpillar', x: R.x, y: R.y, o: R, life: 1.3, s: R === Q ? 1.2 : 1 }); }
    if (!on && Q._agV) { Q._agV = 0; agFeathers(Q.x, Q.y, 10, 160); }
    if (!on) continue;
    const age = game.t - Q._agV, k = Math.min(1, age * 3, Q.valk * 1.5), x = Q.x - cx, y = Q.y - cy;
    g.save(); g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(x, y, 10, x, y, 200); rg.addColorStop(0, `rgba(${AG_WHITE},.5)`); rg.addColorStop(0.4, `rgba(${AG_GOLD},.22)`); rg.addColorStop(1, `rgba(${AG_GOLD},0)`);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + age * 0.5; g.globalAlpha = k * (0.7 + 0.3 * Math.sin(age * 3 + i)); g.fillStyle = rg; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 200, a - 0.07, a + 0.07); g.closePath(); g.fill(); }   // rayos de luz que giran detrás
    g.globalAlpha = 0.3 * k; g.drawImage(rkGlowSpr(AG_GOLD), x - 110, y - 110, 220, 220); g.restore();
    { const b = Math.sin(game.t * 4.6), pli = Math.max(0, b), K = k * (0.5 - 0.035 * pli); g.save(); g.translate(x, y); g.rotate(Q.angle || 0); for (const l of [-1, 1]) { g.save(); g.translate(-3, l * Q.r * 0.42); g.rotate(l * (0.08 + 0.15 * b)); efAla(g, 0, 0, l, Math.max(0.05, K), k, '#fff4cf', 1, '#f2b21c'); g.restore(); } g.restore(); }   // las alas de plumas, batiendo mientras dura
    if (Math.random() < 0.25) rfx({ k: 'agfeather', x: Q.x + rand(-50, 50), y: Q.y + rand(-40, 40), z: 60, vz: 0, g: 25, vx: rand(-15, 15), vy: rand(-10, 10), drag: 0.5, life: 1.6, rot: Math.random() * TAU, vr: rand(-2, 2), ph: Math.random() * TAU, s: rand(9, 12) });
  }
}
function drawAngelAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'angel' && Q.valk > 0 && !Q.dead) {   // halo sobre la cabeza
    const x = Q.x - cx, y = Q.y - cy - Q.r - 8 + Math.sin(game.t * 3) * 2; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${AG_GOLD})`; g.lineWidth = 3; g.globalAlpha = 0.9; g.beginPath(); g.ellipse(x, y, 11, 4, 0, 0, TAU); g.stroke(); g.globalAlpha = 0.4; g.drawImage(rkGlowSpr(AG_GOLD), x - 16, y - 10, 32, 20); g.restore();
  }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 97 || o.k.charCodeAt(1) !== 103) continue;   // solo las 'ag…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'agfeather') { const yy = y - o.z; g.save(); g.globalAlpha = Math.min(1, (1 - f) * 3); g.translate(x + Math.sin(o.t * 3 + o.ph) * 8, yy); g.rotate(o.rot + Math.sin(o.t * 4 + o.ph) * 0.6); g.drawImage(agFeatherSpr(), -o.s / 2, -o.s / 2, o.s, o.s); g.restore(); }
    else if (o.k === 'agtrail') { const ex = o.ex - cx, ey = o.ey - cy; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, a, c] of [[26, 0.25, AG_GOLD], [10, 0.6, AG_GOLD], [3, 1, AG_WHITE]]) { g.globalAlpha = a * (1 - f); g.strokeStyle = `rgb(${c})`; g.lineWidth = w * (1 - f * 0.6); g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); }
      const a = Math.atan2(ey - y, ex - x); for (const s of [-1, 1]) { g.globalAlpha = 0.5 * (1 - f); g.fillStyle = `rgb(${AG_WHITE})`; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex - Math.cos(a) * 30 - Math.sin(a) * s * 30, ey - Math.sin(a) * 30 + Math.cos(a) * s * 30, ex - Math.cos(a) * 55 - Math.sin(a) * s * 12, ey - Math.sin(a) * 55 + Math.cos(a) * s * 12); g.closePath(); g.fill(); }   // silueta de alas al llegar
      g.restore(); }
    else if (o.k === 'agrays') { const R = Math.max(20, o.R * rkOut(f)); g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(x, y, 8, x, y, R); rg.addColorStop(0, `rgba(${AG_WHITE},.8)`); rg.addColorStop(0.5, `rgba(${AG_GOLD},.35)`); rg.addColorStop(1, `rgba(${AG_GOLD},0)`); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + f * 0.6; g.globalAlpha = 1 - f; g.fillStyle = rg; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, a - 0.06, a + 0.06); g.closePath(); g.fill(); } g.restore(); }
    else if (o.k === 'agpillar') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, al = Math.min(1, f * 8) * (1 - f), w = 26 * o.s; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, qy - 260, 0, qy); gr.addColorStop(0, `rgba(${AG_GOLD},0)`); gr.addColorStop(1, `rgba(${AG_WHITE},${0.75 * al})`); g.fillStyle = gr; g.fillRect(qx - w / 2, qy - 260, w, 260); g.globalAlpha = 0.6 * al; g.drawImage(rkGlowSpr(AG_GOLD), qx - w * 2, qy - w * 2, w * 4, w * 4); g.restore(); }   // pilar de luz
  }
  g.globalAlpha = 1;
}
function agRevive(Q) { rfx({ k: 'agpillar', x: Q.x, y: Q.y, o: Q, life: 1.6, s: 1.6 }); agFeathers(Q.x, Q.y, 14, 160); rkRing(Q.x, Q.y, 10, 120, 0.6, 6, AG_GOLD, 0); }
