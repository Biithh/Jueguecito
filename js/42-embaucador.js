'use strict';
// =============================================================== Embaucador (Reigen, Mob Psycho 100): sal, labia, patada especial y «Reigen al 100 %»
// Estética: un «experto en lo paranormal» con mucha cara. Sal que cruje, bocadillos de charla, tarjetas de visita,
// brillos rosas y, en la ulti, el poder psíquico prestado (aura violeta, escombros que flotan, contador «100 %»).
// Solo visual (motor RFX y marcas KFX).

const RG_PINK = '244,114,182', RG_VIO = '192,132,252';
const RG_TALK = ['bla bla', '¡Confíe en mí!', 'Soy un profesional', '¡Técnica secreta!', 'Relájese…', '¡Sal purificadora!'];

// ---------------------------------------------------------------- sal
function drawSalt(b, x, y) {
  const g = ctx, a = Math.atan2(b.vy, b.vx);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - Math.cos(a) * 8 - 1, y - Math.sin(a) * 8 - 1, 2, 2);
  g.save(); g.translate(x, y); g.rotate(game.t * 10 + b.x); g.fillStyle = '#f8fafc'; g.strokeStyle = '#94a3b8'; g.lineWidth = 0.8; g.fillRect(-2.5, -2.5, 5, 5); g.strokeRect(-2.5, -2.5, 5, 5); g.restore();
  if (Math.random() < 0.15) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.drawImage(rkGlowSpr('255,255,255'), x - 5, y - 5, 10, 10); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
}
function rgSaltHit(b, e) { for (let i = 0; i < 4; i++) rfx({ k: 'rgsalt', x: b.x, y: b.y, z: 4, vz: rand(40, 120), g: 600, vx: rand(-90, 90), vy: rand(-90, 90), drag: 0.4, life: 0.5 }); rfx({ k: 'rgpuff', x: b.x, y: b.y, life: 0.3 }); if (b.saltStun && e.stun > 0 && Math.random() < 0.5) rfx({ k: 'rgword', x: e.x, y: e.y - 22, life: 0.6, w: '¡Purificado!' }); }

// ---------------------------------------------------------------- labia: bocadillos, tarjetas y mobs confundidos
function rgTalkFx(Q) {
  rkRing(Q.x, Q.y, 20, 300, 0.5, 5, RG_PINK, 6); rkGlow(Q.x, Q.y, 80, 0.25, RG_PINK);
  for (let i = 0; i < 4; i++) rfx({ k: 'rgbubble', x: Q.x + rand(-30, 30), y: Q.y - 40 - i * 4, vx: rand(-60, 60), vy: rand(-50, -20), drag: 0.6, life: 1.4 + i * 0.15, w: RG_TALK[(Math.random() * RG_TALK.length) | 0], d: i * 0.15 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rfx({ k: 'rgcard', x: Q.x, y: Q.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, drag: 0.08, life: 0.9, rot: a, vr: rand(-10, 10) }); }
}
function drawConfused(cx, cy) {
  const g = ctx;
  for (const e of enemies) {
    if (e.dead || !(e.confuse > 0)) continue; const x = e.x - cx, y = e.y - cy - e.r - 10, t = game.t;
    g.strokeStyle = `rgba(${RG_PINK},.9)`; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i * 0.7 + t * 6, r = 2 + i * 0.45; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55); } g.stroke();
  }
}

// ---------------------------------------------------------------- patada especial (C)
function rgKickFx(Q) {
  const h = Q.rgKick; rkGlow(h.ex, h.ey, 60, 0.2, RG_PINK); rkRing(h.ex, h.ey, 8, 70, 0.3, 5, RG_PINK, 0); jkPow(h.ex, h.ey, 30, 0.25);
  rfx({ k: 'rgword', x: h.ex, y: h.ey - 30, life: 0.8, w: '¡PATADA ESPECIAL!', big: true });
  for (let i = 0; i < 6; i++) { const f = i / 6; rfx({ k: 'rgline', x: h.sx + (h.ex - h.sx) * f, y: h.sy + (h.ey - h.sy) * f, life: 0.3 + f * 0.1, a: Math.atan2(h.ey - h.sy, h.ex - h.sx) }); }
  game.shake = Math.max(game.shake, 4);
}

// ---------------------------------------------------------------- Reigen al 100 %
function rgHundredFx(Q, cx, cy, lay) {
  const st = Q._rg || (Q._rg = {}), on = Q.r100 > 0, g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (lay === 0) {
    if (on && !st.h) { st.h = { t0: t }; rkGlow(Q.x, Q.y, 220, 0.45, RG_VIO); rkRing(Q.x, Q.y, 20, 420, 0.8, 14, RG_VIO, 10); rkRing(Q.x, Q.y, 10, 300, 0.6, 6, RG_PINK, 0); kjCracks(Q.x, Q.y, 30, 200, 12, 2.5, RG_VIO); for (let i = 0; i < 16; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(150, 320), '#57534e'); game.shake = Math.max(game.shake, 10); }
    if (!on && st.h) { st.h = null; rkGlow(Q.x, Q.y, 90, 0.3, RG_VIO); }
    if (!on) return;
    const k = Math.min(1, (t - st.h.t0) / 0.4) * Math.min(1, Q.r100 / 0.6);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.4 + 0.1 * Math.sin(t * 8)) * k; g.drawImage(rkGlowSpr(RG_VIO), x - 90, y - 90, 180, 180);
    g.strokeStyle = `rgb(${RG_VIO})`; g.lineWidth = 2.5;   // aura con forma de llama que ondula (como el ???% de Mob)
    g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = Q.r + 14 + Math.max(0, Math.sin(a * 6 + t * 9)) * 12 + Math.sin(a * 11 - t * 7) * 3; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.globalAlpha = 0.85 * k; g.stroke();
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 7; i++) {   // escombros que flotan y giran alrededor (con sombra)
      const a = t * 0.9 + i * TAU / 7, r = 70 + 12 * Math.sin(t * 2 + i), z = 18 + 6 * Math.sin(t * 3 + i * 2), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8;
      g.globalAlpha = 0.3 * k; g.fillStyle = '#000'; g.beginPath(); g.ellipse(px, py, 7, 3, 0, 0, TAU); g.fill();
      g.globalAlpha = k; g.save(); g.translate(px, py - z); g.rotate(t * 2 + i); g.fillStyle = i % 2 ? '#78716c' : '#a8a29e'; g.strokeStyle = `rgb(${RG_VIO})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(7, 0); g.lineTo(2, -6); g.lineTo(-6, -3); g.lineTo(-5, 5); g.lineTo(3, 6); g.closePath(); g.fill(); g.stroke(); g.restore();
    }
    g.globalAlpha = 1;
  } else if (on && st.h) {   // contador «100 %» encima de la cabeza
    const k = Math.min(1, (t - st.h.t0) / 0.4), n = Math.min(100, Math.floor((t - st.h.t0) * 160)), s = 1 + 0.15 * Math.max(0, 1 - (t - st.h.t0 - 0.6) / 0.3) * (n >= 100 ? 1 : 0);
    g.save(); g.translate(x, y - Q.r - 30); g.scale(s, s); g.globalAlpha = k; g.font = '900 18px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#2e1065'; g.strokeText(n + ' %', 0, 0); g.fillStyle = n >= 100 ? '#f0abfc' : '#e9d5ff'; g.fillText(n + ' %', 0, 0); g.restore(); g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- capas
function drawRgGround(cx, cy) { drawConfused(cx, cy); for (const Q of players) if (!Q.dead && Q.c.id === 'embaucador') rgHundredFx(Q, cx, cy, 0); }
function drawRgAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'rgsalt') { g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#f8fafc'; g.fillRect(o.x - cx - 1.5, o.y - cy - o.z - 1.5, 3, 3); }
    else if (o.k === 'rgpuff') { const r = 8 + f * 18; g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkSmokeSpr(), o.x - cx - r, o.y - cy - r, r * 2, r * 2); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr('255,255,255'), o.x - cx - r * 0.6, o.y - cy - r * 0.6, r * 1.2, r * 1.2); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'rgbubble') { if (o.t < o.d) continue; const ff = (o.t - o.d) / (o.life - o.d), s = rkBack(Math.min(1, ff * 4)), x = o.x - cx, y = o.y - cy; g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (ff - 0.7) / 0.3); g.font = '700 12px Segoe UI, sans-serif'; const w = g.measureText(o.w).width + 14; g.fillStyle = '#fff'; g.strokeStyle = '#1f2937'; g.lineWidth = 1.5; g.beginPath(); if (g.roundRect) g.roundRect(-w / 2, -11, w, 22, 10); else g.rect(-w / 2, -11, w, 22); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, 11); g.lineTo(-9, 18); g.lineTo(3, 11); g.fill(); g.fillStyle = '#1f2937'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.w, 0, 0); g.restore(); g.textBaseline = 'alphabetic'; }
    else if (o.k === 'rgcard') { g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#fff'; g.strokeStyle = '#1f2937'; g.lineWidth = 1; g.fillRect(-7, -4, 14, 8); g.strokeRect(-7, -4, 14, 8); g.fillStyle = `rgb(${RG_PINK})`; g.fillRect(-5, -2, 6, 1.5); g.fillStyle = '#64748b'; g.fillRect(-5, 1, 9, 1); g.restore(); }
    else if (o.k === 'rgword') { const s = rkBack(Math.min(1, f * 4)), x = o.x - cx, y = o.y - cy - f * 12; g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.font = `900 ${o.big ? 17 : 13}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#500724'; g.strokeText(o.w, 0, 0); g.fillStyle = '#fbcfe8'; g.fillText(o.w, 0, 0); g.restore(); }
    else if (o.k === 'rgline') { g.globalAlpha = 0.7 * (1 - f); g.strokeStyle = `rgb(${RG_PINK})`; g.lineWidth = 3; g.beginPath(); g.moveTo(o.x - cx - Math.cos(o.a) * 20, o.y - cy - Math.sin(o.a) * 20); g.lineTo(o.x - cx + Math.cos(o.a) * 20, o.y - cy + Math.sin(o.a) * 20); g.stroke(); }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'embaucador') rgHundredFx(Q, cx, cy, 1);
}
