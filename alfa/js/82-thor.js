'use strict';
// =============================================================== Tronador (Thor, Marvel): efectos rehechos
// Mjolnir: cabeza de metal con relieve, mango de cuero con correa, chispas que lo rodean y estela eléctrica; al volver a
// la mano suelta un chispazo. Rayo del trueno: un rayo grueso con varias hebras que tiemblan, destello en el origen y
// chispas donde da. Los rayos que invoca Thor (tormenta, C, mejora de rayos) caen con destello del cielo, ramas y una
// quemadura con grietas brillantes en el suelo. Tormenta divina: nubes oscuras que pasan por encima, la pantalla se
// oscurece, relámpagos que la iluminan y Thor cargado de electricidad. Solo visual: daño y tiempos no cambian.

const TD_B = '96,165,250', TD_L = '191,219,254', TD_W = '255,255,255';
let tdFlash = 0, tdFlashT = 0;

function tdCloudSpr() {   // nubes de tormenta vistas desde arriba (manchas oscuras suaves), se repiten en mosaico
  return rkSpr('tdcloud', 512, (g, S) => {
    let sd = 3; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    for (let i = 0; i < 26; i++) { const x = rnd() * S, y = rnd() * S, r = S * (0.08 + rnd() * 0.16); for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, 'rgba(10,14,30,.55)'); gr.addColorStop(1, 'rgba(10,14,30,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
  });
}

// ---------------------------------------------------------------- Mjolnir
function drawTdHammer(b, x, y) {
  const g = ctx, R = b.r, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(TD_B), x - R * 2.6, y - R * 2.6, R * 5.2, R * 5.2); g.restore();
  g.save(); g.translate(x, y); g.rotate(b.rot);
  g.fillStyle = '#5b3a1e'; g.fillRect(-2.2, 0, 4.4, R * 1.5); g.strokeStyle = '#2b1a0c'; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(-2.2, k * R * 0.28); g.lineTo(2.2, k * R * 0.28 + 1.5); g.stroke(); }   // mango de cuero
  g.strokeStyle = '#3f2a14'; g.lineWidth = 1.2; efCirc(g, 0, R * 1.75, 2.6);   // correa
  const hg = g.createLinearGradient(-R, -R * 0.6, R, R * 0.6); hg.addColorStop(0, '#e5e7eb'); hg.addColorStop(0.5, '#9ca3af'); hg.addColorStop(1, '#4b5563');
  g.fillStyle = hg; g.strokeStyle = '#1f2937'; g.lineWidth = 1.6; g.beginPath(); g.rect(-R, -R * 0.6, R * 2, R * 1.2); g.fill(); g.stroke();   // cabeza
  g.strokeStyle = 'rgba(31,41,55,.7)'; g.lineWidth = 0.9; g.strokeRect(-R * 0.75, -R * 0.38, R * 1.5, R * 0.76); g.beginPath(); g.moveTo(-R * 0.4, 0); g.lineTo(R * 0.4, 0); g.stroke();   // relieve
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#dbeafe'; g.lineWidth = 1.2;   // chispas que lo rodean
  for (let k = 0; k < 2; k++) { const a0 = t * 23 + k * 3.1 + b.x * 0.01; g.globalAlpha = 0.85; g.beginPath(); for (let i = 0; i <= 5; i++) { const a = a0 + i * 0.35, rr = R * (1.25 + Math.sin(t * 90 + i * 7 + k) * 0.22); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.stroke(); }
  g.restore();
  if (Math.random() < 0.45) rfx({ k: 'spark', x: b.x + rand(-R, R), y: b.y + rand(-R, R), vx: rand(-60, 60), vy: rand(-60, 60), drag: 0.05, life: 0.25, rgb: TD_L, len: 6 });
}
const TD_TRACK = [];
function tdHammerTick() {
  for (const b of bullets) if (b.style === 'hammer' && !b._td) { b._td = 1; TD_TRACK.push(b); }
  for (let i = TD_TRACK.length - 1; i >= 0; i--) { const b = TD_TRACK[i]; if (!b.dead && bullets.includes(b)) continue; TD_TRACK.splice(i, 1); const Q = b.o; if (Q && !Q.dead) { rkGlow(Q.x, Q.y, 40, 0.15, TD_B); rkSparks(Q.x + Math.cos(Q.angle) * 12, Q.y + Math.sin(Q.angle) * 12, 6, 200, TD_L); rkRing(Q.x, Q.y, Q.r, Q.r + 26, 0.2, 2, TD_L, 0); } }   // vuelve a la mano
  if (TD_TRACK.length > 20) TD_TRACK.length = 0;
}

// ---------------------------------------------------------------- rayos de Thor
function tdStrike(x, y) {
  rkGlow(x, y, 120, 0.25, TD_B); rkGlow(x, y, 50, 0.12, TD_W); rkRing(x, y, 10, 110, 0.3, 5, TD_L, 0); rkSparks(x, y, 8, 320, TD_L);
  for (let k = 0; k < 2; k++) { const a = Math.random() * TAU, L = rand(50, 90); bolts.push({ pts: jagged(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, 5), t: 0, life: 0.18 }); }   // ramas por el suelo
  kfx({ k: 'tdscorch', x, y, r: rand(26, 36), life: 3, rot: Math.random() * TAU, seed: Math.random() * 9 });
  tdFlash = Math.max(tdFlash, 0.55); game.shake = Math.max(game.shake, 4);
}

function drawThorGround(cx, cy) {
  tdHammerTick();
  const g = ctx;
  for (const o of KFX) {   // quemaduras de los rayos con grietas que se apagan
    if (o.k !== 'tdscorch') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy, al = f < 0.7 ? 1 : (1 - f) / 0.3;
    efMarca(g, x, y, o.r, f, TD_L, o.rot); g.save(); g.translate(x, y); g.rotate(o.rot);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * Math.max(0, 1 - f * 2.2); g.strokeStyle = `rgb(${TD_L})`; g.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + o.seed; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a + 0.2) * o.r * 0.5, Math.sin(a + 0.2) * o.r * 0.5); g.lineTo(Math.cos(a) * o.r, Math.sin(a) * o.r); g.stroke(); }
    g.restore();
  }
}
function drawThorAir(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.c.id !== 'tronador' || Q.dead) continue;
    if (Q.thorBeam > 0) {   // rayo del trueno
      const L = rayClip(Q.x, Q.y, Q.angle, 560), ux = Math.cos(Q.angle), uy = Math.sin(Q.angle), mk = Q.r / 22, sx = Q.x + (ux * 46 - uy * 16) * mk - cx, sy = Q.y + (uy * 46 + ux * 16) * mk - cy, ex = Q.x + ux * L - cx, ey = Q.y + uy * L - cy, k = Math.min(1, Q.thorBeam * 4), m1 = Math.min(L * 0.5, 88), m2 = Math.min(L * 0.8, 150), px = d => Q.x + ux * d - cx, py = d => Q.y + uy * d - cy;   // sale de la cabeza del martillo y se pone en la línea de tiro
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [w, a, c] of [[30, 0.25, TD_B], [12, 0.5, TD_L], [3.5, 1, TD_W]]) { g.globalAlpha = a * k; g.strokeStyle = `rgb(${c})`; g.lineWidth = w * (0.85 + 0.15 * Math.sin(game.t * 60)); g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(px(m1), py(m1), px(m2), py(m2)); g.lineTo(ex, ey); g.stroke(); }
      g.lineJoin = 'round'; for (let s = 0; s < 3; s++) { const p = jagged(sx, sy, px(m2), py(m2), 5).concat(jagged(px(m2), py(m2), ex, ey, 11)); g.globalAlpha = 0.8 * k; g.strokeStyle = s ? `rgb(${TD_L})` : '#fff'; g.lineWidth = s ? 1.4 : 2; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); }   // hebras que tiemblan
      g.globalAlpha = k; g.drawImage(rkGlowSpr(TD_B), sx - 34, sy - 34, 68, 68); g.drawImage(rkGlowSpr(TD_B), ex - 40, ey - 40, 80, 80);
      g.restore();
      if (Math.random() < 0.5) rkSparks(ex + cx, ey + cy, 2, 260, TD_L);
    }
    const storm = Q.ultBuff && Q.ultBuff.id === 'storm';
    if (storm) {   // Thor cargado: arcos alrededor y ojos blancos
      if (Math.random() < 0.35) { const a = Math.random() * TAU; rkBolt(Q.x + Math.cos(a) * Q.r * 0.6, Q.y + Math.sin(a) * Q.r * 0.6, Q.x + Math.cos(a) * Q.r * 2.4, Q.y + Math.sin(a) * Q.r * 2.4, 0.1, TD_L); }
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(game.t * 30); g.drawImage(rkGlowSpr(TD_B), Q.x - cx - Q.r * 3, Q.y - cy - Q.r * 3, Q.r * 6, Q.r * 6); g.restore();
    }
  }
}
function tdStormOverlay(cx, cy) {   // nubes que pasan, oscuridad y relámpagos (encima de todo, debajo del HUD)
  const on = players.some(q => q.c.id === 'tronador' && !q.dead && q.ultBuff && q.ultBuff.id === 'storm'), g = ctx;
  tdStormOverlay.k = Math.max(0, Math.min(1, (tdStormOverlay.k || 0) + (on ? 0.05 : -0.04)));
  const k = tdStormOverlay.k;
  if (k > 0) {
    g.save(); g.globalAlpha = 0.28 * k; g.fillStyle = '#0b1020'; g.fillRect(0, 0, VW, VH);
    const S = 900, ox = -((cx * 0.6 + game.t * 70) % S) - S, oy = -((cy * 0.6 + game.t * 25) % S) - S; g.globalAlpha = 0.9 * k;
    for (let xx = ox; xx < VW; xx += S) for (let yy = oy; yy < VH; yy += S) g.drawImage(tdCloudSpr(), xx, yy, S, S);
    g.restore();
    if (on && game.t > tdFlashT) { tdFlashT = game.t + rand(0.5, 1.2); tdFlash = Math.max(tdFlash, 0.35); }   // relámpagos entre las nubes
  }
  if (tdFlash > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = tdFlash * 0.35; g.fillStyle = '#c7d2fe'; g.fillRect(0, 0, VW, VH); g.restore(); tdFlash *= 0.8; }
}
