'use strict';
// =============================================================== Madeline (Celeste): ficha y efectos
// Ficha: melena roja larga que ondea y se queda atrás al girar (azul con el impulso gastado, rosa con dos impulsos),
// parka azul y mochila. Impulso: destello blanco al salir, siluetas azules que se quedan en el camino, líneas de
// velocidad y polvo. Al recuperar el impulso, el pelo destella. Cristales: gemas verdes que brillan y se rompen en
// trozos. Pluma (C): aura dorada de estrella con estela. Badeline: aparece rompiendo un espejo oscuro. Solo visual.

const ML_RED = '#dc2626', ML_BLUE = '#3b82f6', ML_PINK = '#f472b6', ML_G = '74,222,128';

function mlHairCol(o) { const pl = o.pl; if (o.bade) return '#7e22ce'; if (!pl) return ML_RED; if (pl.abCd > 0) return ML_BLUE; return pl.dash2 ? ML_PINK : ML_RED; }
HEROES.madeline = { head: SKIN.claro, suit: '#2563eb', line: '#1e3a8a', fist: SKIN.claro,
  back(g) {   // mochila y melena que ondea
    const r = g.r, o = g.o, pl = o.pl, hc = mlHairCol(o), t = g.t;
    hrect(-r * 1.15, -r * 0.55, r * 0.6, r * 1.1, '#7c5a3a', '#3f2a14', 1, 3);
    let lag = 0; if (pl) { if (pl._mlA === undefined) pl._mlA = pl.angle; pl._mlA += angDiff(pl.angle, pl._mlA) * 0.12; lag = angDiff(pl.angle, pl._mlA); }
    let x = -r * 0.45, y = 0, ang = Math.PI;
    for (let k = 0; k < 4; k++) {   // melena abultada: mechones encadenados que siguen al anterior con retraso
      ang += Math.sin(t * 5 - k * 0.8) * 0.2 - lag * 0.3; x += Math.cos(ang) * r * 0.3; y += Math.sin(ang) * r * 0.3;
      const s = r * (0.72 - k * 0.1);
      ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.3, s * 0.35, 0, TAU); ctx.fill();
    }
  },
  weapon(g) { const r = g.r, b = g.rc * 3; for (const s of [-1, 1]) hhand(8 + (s > 0 ? b : 0), s * r * 0.7, SKIN.claro); if (g.rc > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = g.rc; ctx.drawImage(rkGlowSpr(ML_G), 8 + b - 8, r * 0.7 - 8, 16, 16); ctx.restore(); } },
  top(g) {   // flequillo y pelo sobre la cabeza
    const r = g.r, hc = mlHairCol(g.o);
    hair(r, hc, 1.15, 'rgba(0,0,0,.35)');   // deja ver la cara por delante
    ctx.fillStyle = hc; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(r * 0.38, s * r * 0.55, r * 0.26, r * 0.13, s * 0.7, 0, TAU); ctx.fill(); }   // mechones del flequillo a los lados
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.35, r * 0.4, r * 0.14, -0.3, 0, TAU); ctx.fill();
  },
  face(g) { heyes(g.r, g.o, g.o.bade ? '#ef4444' : '#7c2d12', 1.7, 0.55, 0.3); } };

// ---------------------------------------------------------------- impulso
function mlDash(Q, sx, sy) {
  const ex = Q.x, ey = Q.y, a = Math.atan2(ey - sy, ex - sx), n = 6;
  rkGlow(sx, sy, 40, 0.15, '255,255,255'); rkRing(sx, sy, 6, 46, 0.25, 4, '191,219,254', 0);
  for (let k = 0; k < n; k++) { const f = k / n; const o = rfx({ k: 'mlghost', x: sx + (ex - sx) * f, y: sy + (ey - sy) * f, a, life: 0.35 + f * 0.15, hc: Q.dash2 && Q.abCd > 0 ? ML_PINK : ML_BLUE }); o.t = -f * 0.06; }
  for (let k = 0; k < 6; k++) { const s = a + Math.PI + rand(-0.6, 0.6), v = rand(60, 140); rfx({ k: 'mldust', x: sx, y: sy, vx: Math.cos(s) * v, vy: Math.sin(s) * v, drag: 0.1, life: rand(0.4, 0.6), s: rand(5, 9) }); }
  rfx({ k: 'mlstreak', x: sx, y: sy, x2: ex, y2: ey, life: 0.25 });
  game.shake = Math.max(game.shake, 3);
}
// ---------------------------------------------------------------- cristales
function drawMlGem(b, x, y, a) {
  const g = ctx, R = b.r * 1.1;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(ML_G), x - R * 3, y - R * 3, R * 6, R * 6);
  g.globalAlpha = 0.35; g.strokeStyle = `rgb(${ML_G})`; g.lineWidth = R; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * R * 3.5, y - Math.sin(a) * R * 3.5); g.stroke(); g.restore();
  g.save(); g.translate(x, y); g.rotate(a + game.t * 4);
  g.beginPath(); g.moveTo(R * 1.5, 0); g.lineTo(0, -R); g.lineTo(-R * 1.5, 0); g.lineTo(0, R); g.closePath(); g.fillStyle = '#22c55e'; g.fill(); g.strokeStyle = '#dcfce7'; g.lineWidth = 1.2; g.stroke();
  g.beginPath(); g.moveTo(R * 1.5, 0); g.lineTo(0, -R); g.lineTo(0, R * 0.1); g.closePath(); g.fillStyle = '#86efac'; g.fill();
  g.fillStyle = '#fff'; g.fillRect(-R * 0.3, -R * 0.5, R * 0.35, R * 0.35);
  g.restore();
}
const ML_TRACK = [];
function mlShotsTick() {
  for (const b of bullets) if (b.style === 'gem' && !b._ml) { b._ml = 1; ML_TRACK.push(b); }
  for (let i = ML_TRACK.length - 1; i >= 0; i--) { const b = ML_TRACK[i]; if (!b.dead && bullets.includes(b)) continue; ML_TRACK.splice(i, 1); if (b.life > 0.03) for (let k = 0; k < 5; k++) { const s = Math.random() * TAU, v = rand(60, 180); rfx({ k: 'mlshard', x: b.x, y: b.y, vx: Math.cos(s) * v, vy: Math.sin(s) * v, drag: 0.05, life: 0.4, rot: Math.random() * TAU, vr: rand(-15, 15) }); } }
  if (ML_TRACK.length > 80) ML_TRACK.length = 0;
}

// ---------------------------------------------------------------- capas
function drawMadelineGround(cx, cy) {
  mlShotsTick();
  for (const Q of players) {
    if (Q.c.id !== 'madeline' || Q.dead) continue;
    const ready = !(Q.abCd > 0);
    if (ready && Q._mlUsed) { rkGlow(Q.x - Math.cos(Q.angle) * 10, Q.y - Math.sin(Q.angle) * 10, 30, 0.25, '248,113,113'); for (let k = 0; k < 5; k++) rfx({ k: 'mltw', x: Q.x + rand(-14, 14), y: Q.y + rand(-14, 14), life: 0.5 }); }   // recupera el impulso
    Q._mlUsed = !ready;
    if (Q.bSpd > 0 && Q.evoSec && Math.random() < 0.6) rfx({ k: 'mlfeather', x: Q.x + rand(-8, 8), y: Q.y + rand(-8, 8), life: 0.5 });   // pluma: estela dorada
  }
  for (const al of allies) if (al.badeline && !al._mlIn) { al._mlIn = 1; rfx({ k: 'mlmirror', x: al.x, y: al.y, life: 0.8 }); rkGlow(al.x, al.y, 70, 0.3, '168,85,247'); for (let k = 0; k < 10; k++) { const s = Math.random() * TAU, v = rand(80, 200); rfx({ k: 'mlshard', x: al.x, y: al.y, vx: Math.cos(s) * v, vy: Math.sin(s) * v, drag: 0.05, life: 0.6, rot: Math.random() * TAU, vr: rand(-12, 12), dark: 1 }); } }
}
function drawMadelineAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'madeline' && !Q.dead && Q.bSpd > 0 && Q.evoSec) { const x = Q.x - cx, y = Q.y - cy, r = 34 + 4 * Math.sin(game.t * 12); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(rkGlowSpr('250,204,21'), x - r, y - r, r * 2, r * 2); g.translate(x, y); g.rotate(game.t * 3); g.fillStyle = '#fef08a'; g.globalAlpha = 0.7; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? 9 : 22, a = k * Math.PI / 5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.restore(); }   // pluma: estrella dorada
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 108) continue;   // solo las 'ml…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'mlghost') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.fillStyle = o.hc; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(x - Math.cos(o.a) * k * 6, y - Math.sin(o.a) * k * 6, 9 - k * 2, 0, TAU); g.fill(); } g.restore(); }   // silueta del impulso
    else if (o.k === 'mlstreak') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#e0f2fe'; g.lineCap = 'round'; const ax = o.x2 - o.x, ay = o.y2 - o.y, L = Math.hypot(ax, ay) || 1; for (const s of [-1, 0, 1]) { g.lineWidth = s ? 1.5 : 3; const ox = -ay / L * s * 9, oy = ax / L * s * 9; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(o.x2 - cx + ox, o.y2 - cy + oy); g.stroke(); } g.restore(); }
    else if (o.k === 'mldust') { const s = o.s * (0.6 + f); g.save(); g.globalAlpha = 0.5 * (1 - f); g.drawImage(hkDustSpr(), x - s, y - s, s * 2, s * 2); g.restore(); }
    else if (o.k === 'mltw') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = '#fecaca'; gmTwinkle(g, x, y - f * 8, 3.5); g.restore(); }
    else if (o.k === 'mlfeather') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * (1 - f); g.drawImage(rkGlowSpr('250,204,21'), x - 10, y - 10, 20, 20); g.restore(); }
    else if (o.k === 'mlshard') { g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = o.dark ? '#581c87' : '#4ade80'; g.beginPath(); g.moveTo(4, 0); g.lineTo(0, -2.5); g.lineTo(-3, 0); g.lineTo(0, 2.5); g.closePath(); g.fill(); g.strokeStyle = o.dark ? '#c084fc' : '#dcfce7'; g.lineWidth = 0.6; g.stroke(); g.restore(); }
    else if (o.k === 'mlmirror') {   // espejo oscuro que se rompe al salir Badeline
      const p = Math.min(1, f * 3), al = 1 - f; g.save(); g.translate(x, y); g.globalAlpha = al; g.strokeStyle = '#c084fc'; g.lineWidth = 2.5; g.fillStyle = 'rgba(30,10,50,.7)'; g.beginPath(); g.ellipse(0, 0, 22 * p, 30 * p, 0, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = '#e9d5ff'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const a = k * 1.05; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 22 * p, Math.sin(a) * 30 * p); g.stroke(); } g.restore();
    }
  }
  g.globalAlpha = 1;
}
