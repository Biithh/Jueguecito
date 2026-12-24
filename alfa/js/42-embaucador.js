'use strict';
// =============================================================== Embaucador (Reigen, Mob Psycho 100): sal, labia, patada especial y «Reigen al 100 %»
// Estética: un «experto en lo paranormal» con mucha cara. Sal que cruje, bocadillos de charla, tarjetas de visita,
// brillos rosas y, en la ulti, el poder psíquico prestado (aura violeta, escombros que flotan, contador «100 %»).
// Solo visual (motor RFX y marcas KFX).

const RG_PINK = '244,114,182', RG_VIO = '192,132,252';
const RG_TALK = ['bla bla', '¡Confíe en mí!', 'Soy un profesional', '¡Técnica secreta!', 'Relájese…', '¡Sal purificadora!'];

// ---------------------------------------------------------------- sal: puñado de granos cristalinos que brillan
function rgGrano(g, x, y, r, rot, al) {   // cristal de sal: cubo con su cara iluminada, su cara en sombra y el canto oscuro
  const c = efEstHoja('grano', 48, (q, H) => { const s = H * 0.86, X = s * 0.87, Y = s * 0.5; const cara = (col, p) => { q.fillStyle = col; q.beginPath(); for (const [a, b] of p) q.lineTo(a, b); q.closePath(); q.fill(); }; q.lineJoin = 'round'; q.strokeStyle = '#42546b'; q.lineWidth = 5; q.beginPath(); for (const [a, b] of [[0, -s], [X, -Y], [X, Y], [0, s], [-X, Y], [-X, -Y]]) q.lineTo(a, b); q.closePath(); q.stroke(); cara('#ffffff', [[0, -s], [X, -Y], [0, 0], [-X, -Y]]); cara('#d3e0ee', [[-X, -Y], [0, 0], [0, s], [-X, Y]]); cara('#9fb4cb', [[X, -Y], [0, 0], [0, s], [X, Y]]); });
  g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.drawImage(c, -r, -r, r * 2, r * 2); g.restore();
}
function drawSalt(b, x, y) {
  const g = ctx, a = Math.atan2(b.vy, b.vx), k = (b.x * 0.13 + b.y * 0.07) % 1, Q = P;
  if (!b._rg && Q) { b._rg = true; if (game.t - (Q._rgThrow || -9) > 0.08) { Q._rgThrow = game.t; const hx = Q.x + Math.cos(Q.angle) * 18, hy = Q.y + Math.sin(Q.angle) * 18; rfx({ k: 'rgpuff', x: hx, y: hy, life: 0.28, a: Q.angle }); for (let i = 0; i < 6; i++) { const aa = Q.angle + rand(-0.5, 0.5), v = rand(80, 200); rfx({ k: 'rgdust', x: hx, y: hy, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.05, life: rand(0.2, 0.4) }); } } }
  g.save(); g.globalAlpha = 0.5; g.translate(x, y); g.rotate(a); g.drawImage(cdSoft('244,250,255'), -30, -6, 38, 12); g.globalAlpha = 0.3; g.drawImage(cdSoft('0,0,0'), -7, 4, 14, 9); g.restore();   // nubecilla de sal que se queda atrás, y su sombra
  for (let i = OPT.fx === 'bajo' ? 1 : 4; i >= 0; i--) { const u = srnd(i, Math.floor(k * 900)), v = srnd(i, Math.floor(k * 900) + 7), d = i ? 4 + u * 17 : 0, o = i ? (v - 0.5) * 11 : 0; rgGrano(g, x - Math.cos(a) * d - Math.sin(a) * o, y - Math.sin(a) * d + Math.cos(a) * o, i ? 1.7 + v * 1.6 : 4.2, game.t * 9 + k * 6 + i, 1); }
  const tw = Math.sin(game.t * 22 + k * 40);   // destello en estrella
  if (tw > 0.6) { const s = (tw - 0.6) * 18; g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#fff'; g.lineWidth = 1; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke(); g.globalAlpha = 0.6; g.drawImage(rkGlowSpr('255,255,255'), x - 6, y - 6, 12, 12); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
}
function rgSaltHit(b, e) {
  for (let i = 0; i < 4; i++) rfx({ k: 'rgsalt', x: b.x, y: b.y, z: 4, vz: rand(60, 150), g: 650, vx: rand(-90, 90), vy: rand(-90, 90), drag: 0.4, life: 0.55 });
  rfx({ k: 'rgspark', x: b.x, y: b.y, life: 0.16, s: rand(6, 10) });
  if (Math.random() < 0.35) rfx({ k: 'rgsteam', x: e.x + rand(-6, 6), y: e.y, vx: rand(-10, 10), vy: -rand(30, 60), drag: 0.5, life: 0.7, s: rand(6, 10) });   // la sal «quema» al espíritu
  if (b.saltStun && e.stun > 0 && !e._rgPur) { e._rgPur = 1; later(1, () => { e._rgPur = 0; }); rfx({ k: 'rgword', x: e.x, y: e.y - 24, life: 0.8, w: '¡Purificado!' }); rkRing(e.x, e.y, 6, e.r + 30, 0.3, 3, '255,255,255', 0); rkGlow(e.x, e.y, 46, 0.2, '255,255,255'); for (let i = 0; i < 3; i++) rfx({ k: 'rgsteam', x: e.x + rand(-8, 8), y: e.y, vx: rand(-15, 15), vy: -rand(40, 80), drag: 0.5, life: 0.9, s: rand(8, 13) }); }
}

// ---------------------------------------------------------------- labia: bocadillo de cómic, onda de carisma, tarjetas a cada mob
function rgTalkFx(Q, line) {
  rkGlow(Q.x, Q.y, 110, 0.3, RG_PINK); rkRing(Q.x, Q.y, 20, 300, 0.55, 6, RG_PINK, 8); rkRing(Q.x, Q.y, 10, 220, 0.4, 3, '255,255,255', 0);
  rfx({ k: 'rgbig', x: Q.x, y: Q.y - 58, life: 1.6, w: line || RG_TALK[(Math.random() * RG_TALK.length) | 0] });
  for (let i = 0; i < 3; i++) rfx({ k: 'rgbubble', x: Q.x + (i - 1) * 74, y: Q.y + (i === 1 ? 44 : 6), vx: (i - 1) * 46, vy: i === 1 ? 14 : rand(-6, 10), drag: 0.6, life: 1.3 + i * 0.1, w: RG_TALK[(Math.floor(game.t * 7) + i * 2 + (i > 1 ? 1 : 0)) % RG_TALK.length], d: 0.25 + i * 0.12 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, v = rand(160, 260); rfx({ k: 'rgsparkle', x: Q.x, y: Q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.05, life: rand(0.5, 0.8), s: rand(3, 6) }); }
  let n = 0;
  for (const e of enemies) {   // una tarjeta de visita vuela a cada mob convencido
    if (e.dead || !(e.confuse > 0) || n >= 14) continue; n++;
    rfx({ k: 'rgcard2', x: Q.x, y: Q.y, sx: Q.x, sy: Q.y, tx: e.x, ty: e.y - e.r * 0.3, life: 0.45 + n * 0.02, rot: Math.random() * TAU, e });
  }
}
function drawConfused(cx, cy) {
  const g = ctx, t = game.t;
  for (const e of enemies) {
    if (e.dead || !(e.confuse > 0)) continue; const x = e.x - cx, y = e.y - cy - e.r - 12, inn = Math.min(1, (e.confuse > 3.6 ? (4 - e.confuse) / 0.3 : 1)), out = Math.min(1, e.confuse / 0.4), al = inn * out;
    g.globalAlpha = al; g.strokeStyle = `rgba(${RG_PINK},.95)`; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i * 0.7 + t * 6, r = 2 + i * 0.5; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55); } g.stroke();
    for (let i = 0; i < 3; i++) { const a = t * 3 + i * TAU / 3, px = x + Math.cos(a) * 13, py = y + Math.sin(a) * 5; g.fillStyle = i ? '#fbcfe8' : '#fff'; g.beginPath(); for (let j = 0; j < 8; j++) { const aa = j * Math.PI / 4, r = j % 2 ? 1.2 : 3; g.lineTo(px + Math.cos(aa) * r, py + Math.sin(aa) * r); } g.closePath(); g.fill(); }
    const bob = Math.sin(t * 5 + e.x) * 2; g.font = '900 12px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#500724'; g.strokeText('?', x + 12, y - 8 + bob); g.fillStyle = '#fbcfe8'; g.fillText('?', x + 12, y - 8 + bob);
    g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- patada especial (C): siluetas, golpe de cómic
function rgKickFx(Q) {
  const h = Q.rgKick, a = Math.atan2(h.ey - h.sy, h.ex - h.sx);
  rkGlow(h.ex, h.ey, 70, 0.22, RG_PINK); rkRing(h.ex, h.ey, 8, 90, 0.3, 5, RG_PINK, 0); rkRing(h.ex, h.ey, 4, 60, 0.22, 3, '255,255,255', 0);
  rfx({ k: 'rgboom', x: h.ex + Math.cos(a) * 18, y: h.ey + Math.sin(a) * 18, life: 0.4, rot: Math.random() * TAU });
  rfx({ k: 'rgword', x: h.ex, y: h.ey + 70, life: 0.9, w: '¡PATADA ESPECIAL!', big: true });
  for (let i = 0; i < 5; i++) { const f = (i + 0.5) / 5; rfx({ k: 'rgghost', x: h.sx + (h.ex - h.sx) * f, y: h.sy + (h.ey - h.sy) * f, life: 0.22 + f * 0.18, a, r: Q.r }); }
  for (let i = 0; i < 8; i++) { const f = i / 8; rfx({ k: 'rgline', x: h.sx + (h.ex - h.sx) * f + rand(-10, 10), y: h.sy + (h.ey - h.sy) * f + rand(-10, 10), life: 0.25 + f * 0.15, a }); }
  for (let i = 0; i < 6; i++) kjDust(h.ex + rand(-20, 20), h.ey + rand(-20, 20), 16, 0.5, Math.cos(a + rand(-1.5, 1.5)) * 140, Math.sin(a + rand(-1.5, 1.5)) * 140);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, h.ex, h.ey) < 90 * 90) { rfx({ k: 'rgspark', x: e.x, y: e.y, life: 0.2, s: 14 }); rkGlow(e.x, e.y, 40, 0.15, '255,255,255'); }
  game.shake = Math.max(game.shake, 7);
}

// ---------------------------------------------------------------- Reigen al 100 %: el poder psíquico prestado de Mob
function rgHundredFx(Q, cx, cy, lay) {
  const st = Q._rg || (Q._rg = {}), on = Q.r100 > 0, g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (lay === 0) {
    if (on && !st.h) { st.h = { t0: t }; rkGlow(Q.x, Q.y, 260, 0.5, RG_VIO); rkGlow(Q.x, Q.y, 90, 0.3, '255,255,255'); rkRing(Q.x, Q.y, 20, 420, 0.8, 14, RG_VIO, 10); rkRing(Q.x, Q.y, 10, 300, 0.6, 6, RG_PINK, 0); rkRing(Q.x, Q.y, 10, 200, 0.45, 3, '255,255,255', 0); kjCracks(Q.x, Q.y, 30, 220, 14, 3, RG_VIO); for (let i = 0; i < 18; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(150, 340), '#57534e'); for (let i = 0; i < 10; i++) kjDust(Q.x + rand(-40, 40), Q.y + rand(-40, 40), 30, 0.9, rand(-220, 220), rand(-220, 220)); game.shake = Math.max(game.shake, 12); }
    if (!on && st.h) { st.h = null; rkGlow(Q.x, Q.y, 120, 0.35, RG_VIO); rkRing(Q.x, Q.y, 10, 160, 0.4, 4, RG_PINK, 0); }
    if (!on) return;
    const k = Math.min(1, (t - st.h.t0) / 0.4) * Math.min(1, Q.r100 / 0.6);
    if ((Q.r100Tk || 0) > (st.tk || 0) + 0.5) { rkRing(Q.x, Q.y, 30, 290, 0.45, 9, RG_VIO, 12); rkRing(Q.x, Q.y, 20, 240, 0.35, 3, '255,255,255', 0); rkGlow(Q.x, Q.y, 150, 0.25, RG_VIO); }   // empujón telequinético
    st.tk = Q.r100Tk || 0;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = (0.32 + 0.1 * Math.sin(t * 8)) * k; g.drawImage(rkGlowSpr(RG_VIO), x - 120, y - 120, 240, 240);
    g.globalAlpha = 0.18 * k; g.drawImage(rkGlowSpr(RG_PINK), x - 60, y - 60, 120, 120);
    for (const [lw, col, al, sc, sp] of [[9, RG_VIO, 0.35, 1.25, 1], [3, RG_PINK, 0.75, 1, 1.3], [1.6, '255,255,255', 0.95, 0.8, 1.7]]) {   // aura en llamas de tres capas (como el ???% de Mob)
      g.strokeStyle = `rgb(${col})`; g.lineWidth = lw; g.globalAlpha = al * k; g.beginPath();
      for (let i = 0; i <= 56; i++) { const a = i / 56 * TAU, fl = Math.max(0, Math.sin(a * 7 + t * 9 * sp)) * 15 + Math.max(0, Math.sin(a * 4 - t * 6 * sp + 1)) * 8, up = Math.max(0, -Math.sin(a)) * 10, r = (Q.r + 12 + fl + up + Math.sin(a * 13 - t * 11) * 2.5) * sc; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      g.closePath(); g.stroke();
    }
    for (let i = 0; i < 10; i++) {   // chispas que suben por el aura
      const f = (t * 1.3 + i / 10) % 1, a = i * 2.39, r = Q.r + 10 + 18 * f; g.globalAlpha = (1 - f) * k; g.fillStyle = i % 3 ? `rgb(${RG_PINK})` : '#fff';
      g.fillRect(x + Math.cos(a) * r - 1.5, y + Math.sin(a) * r * 0.8 - f * 30 - 1.5, 3, 3);
    }
    g.globalCompositeOperation = 'source-over';
    for (const e of enemies) if (!e.dead && e.carry && e.carry.t > 0) {   // mobs levantados por la telequinesis
      const ex = e.x - cx, ey = e.y - cy; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.strokeStyle = `rgb(${RG_VIO})`; g.lineWidth = 3; efCirc(g, ex, ey, e.r + 5 + Math.sin(t * 20) * 2); g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(RG_VIO), ex - e.r * 2, ey - e.r * 2, e.r * 4, e.r * 4); g.globalCompositeOperation = 'source-over';
    }
    for (let i = 0; i < 8; i++) {   // escombros que flotan y giran alrededor (con sombra)
      const a = t * 0.9 + i * TAU / 8, r = 74 + 14 * Math.sin(t * 2 + i), z = 18 + 7 * Math.sin(t * 3 + i * 2), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8, sz = 0.8 + (i % 3) * 0.25;
      g.globalAlpha = 0.3 * k; g.fillStyle = '#000'; g.beginPath(); g.ellipse(px + 3, py + 3, 7 * sz, 3 * sz, 0, 0, TAU); g.fill();
      g.globalAlpha = k; g.save(); g.translate(px, py - z); g.rotate(t * 2 + i); g.scale(sz, sz); g.fillStyle = i % 2 ? '#78716c' : '#a8a29e'; g.strokeStyle = `rgb(${RG_VIO})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(7, 0); g.lineTo(2, -6); g.lineTo(-6, -3); g.lineTo(-5, 5); g.lineTo(3, 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(2, -6); g.lineTo(-6, -3); g.lineTo(-1, -1); g.closePath(); g.fill(); g.restore();
    }
    g.globalAlpha = 1;
  } else if (on && st.h) {   // contador «100 %» encima de la cabeza
    const k = Math.min(1, (t - st.h.t0) / 0.4), n = Math.min(100, Math.floor((t - st.h.t0) * 160)), s = 1 + 0.25 * Math.max(0, 1 - (t - st.h.t0 - 0.62) / 0.3) * (n >= 100 ? 1 : 0);
    g.save(); g.translate(x, y - Q.r - 34); g.scale(s, s); g.globalAlpha = k;
    if (n >= 100) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k; g.drawImage(rkGlowSpr(RG_VIO), -46, -26, 92, 40); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; }
    g.font = '900 20px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#2e1065'; g.strokeText(n + ' %', 0, 0); g.fillStyle = n >= 100 ? '#f0abfc' : '#e9d5ff'; g.fillText(n + ' %', 0, 0); g.restore(); g.globalAlpha = 1;
  }
}
function drawRgPsy(b, x, y) {   // disparos psíquicos al 100 %: bola blanca con llamas rosas y violetas
  const g = ctx, a = Math.atan2(b.vy, b.vx), R = b.r || 8;
  g.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.3 / i; g.drawImage(rkGlowSpr(RG_VIO), x - Math.cos(a) * i * 8 - R * 2, y - Math.sin(a) * i * 8 - R * 2, R * 4, R * 4); }
  g.globalAlpha = 0.8; g.strokeStyle = `rgb(${RG_PINK})`; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i <= 16; i++) { const aa = i / 16 * TAU, r = R * (1.2 + 0.35 * Math.max(0, Math.sin(aa * 5 + game.t * 20))); i ? g.lineTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r) : g.moveTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r); } g.closePath(); g.stroke();
  g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, R * 0.6, 0, TAU); g.fill();
  g.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- capas
function drawRgGround(cx, cy) { drawConfused(cx, cy); for (const Q of players) if (!Q.dead && Q.c.id === 'embaucador') rgHundredFx(Q, cx, cy, 0); }
function rgSpike(g, n, r0, r1) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, r = i % 2 ? r0 : r1 * (0.85 + 0.15 * Math.sin(i * 2.7)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
function drawRgAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 114 || o.k.charCodeAt(1) !== 103) continue;   // solo las «rg…»
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'rgsalt') { const al = Math.min(1, (1 - f) * 3), r = 1.8 + 1.6 * srnd(Math.floor(Math.abs(o.vx)), 6401); g.globalAlpha = al * 0.3; g.drawImage(cdSoft('0,0,0'), x - 4, y - 2, 8, 6); rgGrano(g, x, y - o.z, r, o.t * 9 + o.vx, al); }
    else if (o.k === 'rgpuff') { const r = 8 + f * 20; efBocanada(g, x, y, r, f, '#b9a6cf', 0.6, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * (1 - f); g.drawImage(rkGlowSpr('255,255,255'), x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'rgdust') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * (1 - f); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'rgspark') { const s = o.s * (0.6 + f); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.3; g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.stroke(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'rgsteam') { const r = o.s * (0.6 + f * 0.9); g.globalAlpha = 0.45 * Math.sin(f * Math.PI); efVol(g, '#4a4352', x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * (1 - f); g.drawImage(rkGlowSpr('255,255,255'), x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'rgsparkle') { const s = o.s * (1 - f * 0.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = f < 0.3 ? '#fff' : `rgb(${RG_PINK})`; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * 0.3 : s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'rgbig') {   // bocadillo de cómic con la frase, con pinchos y temblor
      const pop = rkBack(Math.min(1, f * 6)), out = 1 - Math.max(0, (f - 0.75) / 0.25), sh = f < 0.3 ? Math.sin(o.t * 70) * 1.5 : 0;
      g.save(); g.translate(x + sh, y - f * 8); g.scale(pop, pop); g.globalAlpha = out; g.font = '900 14px Segoe UI, sans-serif'; const w = g.measureText(o.w).width / 2 + 16;
      g.fillStyle = '#fff'; g.strokeStyle = '#1f2937'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 1 : 1.14; g.lineTo(Math.cos(a) * w * r, Math.sin(a) * 19 * r); } g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-6, 17); g.lineTo(-14, 34); g.lineTo(6, 18); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-7, 14, 12, 5);
      g.lineWidth = 3; g.strokeStyle = `rgb(${RG_PINK})`; g.beginPath(); g.ellipse(0, 0, w - 6, 14, 0, 0, TAU); g.globalAlpha = 0.35 * out; g.stroke(); g.globalAlpha = out;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#be185d'; g.fillText(o.w, 0, 1); g.restore(); g.textBaseline = 'alphabetic'; g.globalAlpha = 1;
    }
    else if (o.k === 'rgbubble') { if (o.t < o.d) continue; const ff = (o.t - o.d) / (o.life - o.d), s = rkBack(Math.min(1, ff * 4)); g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (ff - 0.7) / 0.3); g.font = '700 11px Segoe UI, sans-serif'; const w = g.measureText(o.w).width + 14; g.fillStyle = '#fff'; g.strokeStyle = '#1f2937'; g.lineWidth = 1.5; g.beginPath(); if (g.roundRect) g.roundRect(-w / 2, -10, w, 20, 9); else g.rect(-w / 2, -10, w, 20); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, 10); g.lineTo(-8, 17); g.lineTo(3, 10); g.fill(); g.stroke(); g.fillStyle = '#1f2937'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.w, 0, 0.5); g.restore(); g.textBaseline = 'alphabetic'; }
    else if (o.k === 'rgcard' || o.k === 'rgcard2') {
      let px = x, py = y, rot = o.rot, al = Math.min(1, (1 - f) * 3);
      if (o.k === 'rgcard2') { const p = rkOut(Math.min(1, o.t / 0.3)), ex = (o.e && !o.e.dead ? o.e.x : o.tx) - cx, ey = (o.e && !o.e.dead ? o.e.y - o.e.r * 0.3 : o.ty) - cy; px = o.sx - cx + (ex - o.sx + cx) * p; py = o.sy - cy + (ey - o.sy + cy) * p - Math.sin(p * Math.PI) * 30; rot = o.rot + p * 10; al = 1 - Math.max(0, (f - 0.75) / 0.25); if (p >= 1 && !o.pop) { o.pop = 1; rfx({ k: 'rgspark', x: px + cx, y: py + cy, life: 0.18, s: 9 }); } }
      g.save(); g.translate(px, py); g.rotate(rot); g.globalAlpha = al; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-6, -2, 16, 10); g.fillStyle = '#fff'; g.strokeStyle = '#1f2937'; g.lineWidth = 1; g.fillRect(-8, -5, 16, 10); g.strokeRect(-8, -5, 16, 10); g.fillStyle = `rgb(${RG_PINK})`; g.fillRect(-6, -3, 7, 2); g.fillStyle = '#64748b'; g.fillRect(-6, 1, 11, 1); g.fillRect(-6, 3, 8, 1); g.restore();
    }
    else if (o.k === 'rgword') { const s = rkBack(Math.min(1, f * 4)), yy = y - f * 12; g.save(); g.translate(x, yy); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.font = `900 ${o.big ? 18 : 13}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#500724'; g.strokeText(o.w, 0, 0); g.fillStyle = o.big ? '#fff' : '#fbcfe8'; g.fillText(o.w, 0, 0); g.restore(); }
    else if (o.k === 'rgline') { g.globalAlpha = 0.7 * (1 - f); g.strokeStyle = f < 0.3 ? '#fff' : `rgb(${RG_PINK})`; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - Math.cos(o.a) * 26, y - Math.sin(o.a) * 26); g.lineTo(x + Math.cos(o.a) * 26, y + Math.sin(o.a) * 26); g.stroke(); }
    else if (o.k === 'rgghost') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * (1 - f); g.fillStyle = `rgb(${RG_PINK})`; g.beginPath(); g.arc(x, y, o.r * 1.05, 0, TAU); g.fill(); g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, o.r * 1.05, o.a + 0.6, o.a + TAU - 0.6); g.stroke(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'rgboom') {   // golpe de cómic: estrella blanca con borde y rayas
      const s = rkBack(Math.min(1, f * 5)) * (1 - Math.max(0, (f - 0.6) / 0.4) * 0.3), al = 1 - Math.max(0, (f - 0.55) / 0.45);
      g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = al;
      g.strokeStyle = '#fff'; g.lineWidth = 2.5; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 34 * s, Math.sin(a) * 34 * s); g.lineTo(Math.cos(a) * (50 + 10 * f) * s, Math.sin(a) * (50 + 10 * f) * s); g.stroke(); }
      rgSpike(g, 9, 14 * s, 30 * s); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = `rgb(${RG_PINK})`; g.stroke();
      rgSpike(g, 9, 7 * s, 16 * s); g.fillStyle = '#fbcfe8'; g.fill(); g.restore();
    }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'embaucador') rgHundredFx(Q, cx, cy, 1);
}
