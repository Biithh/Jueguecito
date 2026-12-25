'use strict';
// =============================================================== Tronador (Thor, Marvel): efectos rehechos
// Mjolnir: cabeza de metal con relieve, mango de cuero con correa, chispas que lo rodean y estela eléctrica; al volver a
// la mano suelta un chispazo. Rayo del trueno: un rayo grueso con varias hebras que tiemblan, destello en el origen y
// chispas donde da. Los rayos que invoca Thor (tormenta, C, mejora de rayos) caen con destello del cielo, ramas y una
// quemadura con grietas brillantes en el suelo. Tormenta divina: nubes oscuras que pasan por encima, la pantalla se
// oscurece, relámpagos que la iluminan y Thor cargado de electricidad. Solo visual: daño y tiempos no cambian.

const TD_B = '96,165,250', TD_L = '191,219,254', TD_W = '255,255,255';
let tdFlash = 0, tdFlashT = 0;

// nubes de tormenta dibujadas (contorno y tonos planos), dos formas; encendida: la misma nube con el relámpago por dentro
function tdNube(k, luz) {
  return Variantes.hoja('tdnube' + k + (luz ? 'l' : ''), 330, 220, g => {
    g.translate(165, 112); const B = k ? [[-104, 18, 44], [-58, -26, 52], [4, -44, 56], [66, -20, 50], [108, 20, 40], [44, 34, 52], [-30, 38, 54]] : [[-112, 6, 38], [-70, 30, 48], [-52, -34, 46], [14, -38, 60], [78, -8, 54], [116, 26, 34], [30, 40, 50], [-20, 34, 46]];
    const C = luz ? ['#2c4bdc', '#5b95ff', '#9ccbff', '#eef8ff', '#5b95ff'] : ['#0b102b', '#1d254d', '#2f3b70', '#4a5a98', '#1d254d'], masa = (d, x, y) => { const p = new Path2D(); for (const [X, Y, r] of B) { const q = r + d; p.moveTo(X + x + q, Y + y); p.arc(X + x, Y + y, q, 0, TAU); } return p; };
    g.fillStyle = C[0]; g.fill(masa(5, 0, 0)); g.clip(masa(0, 0, 0)); g.fillStyle = C[1]; g.fillRect(-165, -112, 330, 220); g.fillStyle = C[2]; g.fill(masa(0, -7, -13)); g.fillStyle = C[3]; g.fill(masa(-9, -15, -31));   // una sola masa: la luz entra por arriba a la izquierda
    g.lineCap = 'round'; g.strokeStyle = C[4]; g.lineWidth = 4.5; for (const [x, y, r, a] of k ? [[-52, -6, 26, .3], [18, -14, 30, .5], [66, 14, 22, .2], [-10, 34, 24, .6]] : [[-64, 10, 24, .3], [10, -8, 30, .4], [74, 14, 24, .3], [22, 38, 20, .6]]) { g.beginPath(); g.arc(x, y, r, a, a + 1.9); g.stroke(); }   // rizos
  });
}
// el sello del dios del trueno: aro con runas y el yelmo del terror (ocho brazos con tridentes)
const TD_RUNA = ['M-5 -9V9M-5 -4L4 0L-5 4', 'M-5 9V-9L5 -2V9', 'M-4 9V-9M-4 -9L5 -5L-4 0M-4 -3L5 2', 'M-5 -9V9M-5 -9L5 -4L-5 0L5 9', 'M0 -9V9M-6 -3L0 -9L6 -3', 'M5 -9L-4 -3L4 3L-5 9', 'M-6 -9L6 9M6 -9L-6 9', 'M-5 9V-9L0 -3L5 -9V9'];
function tdSello(fondo) {
  return Variantes.hoja('tdsello' + (fondo ? 'f' : ''), 392, 392, g => {
    g.translate(196, 196); const aro = (r, w, c) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    if (fondo) { g.beginPath(); g.arc(0, 0, 184, 0, TAU); g.fillStyle = '#0d1536'; g.fill(); g.beginPath(); g.arc(0, 0, 134, 0, TAU); g.fillStyle = '#182660'; g.fill(); return; }
    const p = new Path2D(), r = new Path2D(); for (let i = 0; i < 8; i++) { const m = new DOMMatrix().rotate(i * 45); p.addPath(new Path2D('M30 0H124M62 -13V13M80 -17V17M124 0H108M96 -22Q102 -4 124 -4M96 22Q102 4 124 4'), m); }
    for (let i = 0; i < 16; i++) r.addPath(new Path2D(TD_RUNA[i * 5 % 8]), new DOMMatrix().rotate(i * 22.5).translate(158, 0).rotate(90));
    for (const [w, c] of [[11, '#0a1030'], [5.6, '#2f86ff'], [2.2, '#d9f1ff']]) { aro(182, w, c); aro(134, w, c); aro(28, w, c); g.lineWidth = w; g.strokeStyle = c; g.stroke(p); if (w < 9) { g.lineWidth = w * .8; g.stroke(r); } }
  });
}
const tdManto = [Q => Q.ultBuff && Q.ultBuff.id === 'storm' ? Q.ultBuff.t : 0, (g, t, k) => {
  const { sal, trazo } = Nuevas, { pinta, zigzag, frente } = Variantes, e = 1.9 - .9 * sal(t / .3), c = Math.floor(t * 13), late = .8 + .2 * Math.sin(t * 9), sd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
  if (t < .34) { g.globalAlpha = k * .5; }
  g.save(); g.globalAlpha = .8 * k; pinta(tdSello(1), 0, 0, 0, e); g.globalAlpha = k * late; pinta(tdSello(0), 0, 0, t * .22, e); g.restore();
  g.globalAlpha = k; for (let i = 0; i < (Nuevas.pocos() ? 2 : 4); i++) {   // descargas que corren por el aro
    const a = TAU * (sd(c * 3 + i) + i) / 4, n = 5, P = []; for (let j = 0; j <= n; j++) { const b = a + j * .15, r = 182 + (j % n ? 26 * (sd(c + i * 7 + j * 3) - .5) : 0); P.push(Math.cos(b) * r, Math.sin(b) * r); }
    trazo(P, 10, '#13267a'); trazo(P, 6, '#3f9bff'); trazo(P, 2.4, '#ffffff'); }
  if (t < .6) { const u = t / .6; g.globalAlpha = 1 - u; frente(60 + 300 * sal(u), 34 * (1 - u) + 4, 50, 3, .3, '#cfeaff'); }
}];

// ---------------------------------------------------------------- Mjolnir
function drawTdHammer(b, x, y) {
  const g = ctx, R = b.r, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(TD_B), x - R * 2.6, y - R * 2.6, R * 5.2, R * 5.2); g.restore();
  g.save(); g.translate(x, y); g.rotate(b.rot);
  g.fillStyle = '#5b3a1e'; g.fillRect(-2.2, 0, 4.4, R * 1.5); g.strokeStyle = '#2b1a0c'; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(-2.2, k * R * 0.28); g.lineTo(2.2, k * R * 0.28 + 1.5); g.stroke(); }   // mango de cuero
  g.strokeStyle = '#3f2a14'; g.lineWidth = 1.2; aro(g, 0, R * 1.75, 2.6);   // correa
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
  rkGlow(x, y, 90, 0.16, TD_B); rkSparks(x, y, 6, 340, TD_L);
  kfx({ k: 'tdscorch', x, y, r: rand(58, 74), life: 1.5, rot: Math.random() * TAU, seed: Math.floor(Math.random() * 999) });
  tdFlash = Math.max(tdFlash, 0.5); game.shake = Math.max(game.shake, 4);
}
function drawThorGround(cx, cy) {
  tdHammerTick();
  const g = ctx;
  for (const o of KFX.en(27)) {   // donde cae: suelo reventado con luz azul en las grietas, estrella del impacto, onda hasta donde hace daño y ramas por el suelo
    if (o.k !== 'tdscorch') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy, al = f < 0.6 ? 1 : (1 - f) / 0.4, u = Math.min(1, o.t / 0.3); if (x < -140 || y < -140 || x > VW + 140 || y > VH + 140) continue;
    g.save(); g.translate(x, y); Crater.pon(o.r, 0.8 * al, o.seed, Math.min(1, o.t * 9)); Crater.brasa(o.r, '#5ab4ff', Math.max(0, 1 - f * 1.5), o.seed, 1);
    if (u < 1) {
      const q = 1 - (1 - u) ** 3; g.globalAlpha = 1 - u; Variantes.frente(30 + 90 * q, 20 * (1 - u) + 2, 34, o.seed, 0.4, '#9fd4ff'); g.globalAlpha = 1;
      for (const [z, c] of [[1.2, '#13267a'], [1, '#4aa3ff'], [0.62, '#ffffff']]) { g.beginPath(); for (let i = 0; i < 18; i++) { const a = o.rot + i * TAU / 18, r = (i % 2 ? 15 : 34 + 30 * ((o.seed * 7 + i * 13) % 10) / 10) * z * (0.55 + 0.6 * q) * (1 - u * u); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); }
      if (OPT.fx !== 'bajo') for (let i = 0; i < 3; i++) { const a = o.rot + i * 2.1, L = 70 + (o.seed * (i + 3)) % 45, P = Variantes.zigzag(Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * L, Math.sin(a) * L, 5, 13, o.seed + i + Math.floor(o.t * 20)); g.globalAlpha = 1 - u * u; Nuevas.trazo(P, 7, '#13267a'); Nuevas.trazo(P, 4, '#4aa3ff'); Nuevas.trazo(P, 1.7, '#ffffff'); }
    }
    g.restore();
  }
}
function drawThorAir(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.c.id !== 'tronador' || Q.dead) continue;
    if (Q.thorBeam > 0) {   // rayo del trueno
      const L = rayClip(Q.x, Q.y, Q.angle, 560), ux = Math.cos(Q.angle), uy = Math.sin(Q.angle), sx = Q.x + ux * 20 - cx, sy = Q.y + uy * 20 - cy, ex = Q.x + ux * L - cx, ey = Q.y + uy * L - cy, k = Math.min(1, Q.thorBeam * 4);
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [w, a, c] of [[30, 0.25, TD_B], [12, 0.5, TD_L], [3.5, 1, TD_W]]) { g.globalAlpha = a * k; g.strokeStyle = `rgb(${c})`; g.lineWidth = w * (0.85 + 0.15 * Math.sin(game.t * 60)); g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); }
      g.lineJoin = 'round'; for (let s = 0; s < 3; s++) { const p = jagged(sx, sy, ex, ey, 14); g.globalAlpha = 0.8 * k; g.strokeStyle = s ? `rgb(${TD_L})` : '#fff'; g.lineWidth = s ? 1.4 : 2; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); }   // hebras que tiemblan
      g.globalAlpha = k; g.drawImage(rkGlowSpr(TD_B), sx - 34, sy - 34, 68, 68); g.drawImage(rkGlowSpr(TD_B), ex - 40, ey - 40, 80, 80);
      g.restore();
      if (Math.random() < 0.5) rkSparks(ex + cx, ey + cy, 2, 260, TD_L);
    }
    const storm = Q.ultBuff && Q.ultBuff.id === 'storm';
    if (storm && Q._tdS !== game) { Q._tdS = game; const px = Q.x - 90, py = Q.y - VH * 0.8; bolts.push({ w: 'tronador', pts: jagged(px, py, Q.x, Q.y, 26), t: 0, life: 0.5, k: 2 }); tdFlash = 1; game.shake = Math.max(game.shake, 12); }   // la tormenta le entra por el martillo
    if (!storm) Q._tdS = null;
    if (storm) {   // Thor cargado: arcos que le saltan alrededor
      const c = Math.floor(game.t * 16), x = Q.x - cx, y = Q.y - cy, R = Q.r;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(game.t * 30); g.drawImage(rkGlowSpr(TD_B), x - R * 3, y - R * 3, R * 6, R * 6); g.restore();
      g.save(); g.translate(x, y); for (let i = 0; i < 2; i++) { const a = srnd(c, i) * TAU, b = a + 0.9 + srnd(c, i + 5), P = Variantes.zigzag(Math.cos(a) * R * 1.1, Math.sin(a) * R * 1.1, Math.cos(b) * R * 2.1, Math.sin(b) * R * 2.1, 4, 10, c + i * 9); Nuevas.trazo(P, 6, '#13267a'); Nuevas.trazo(P, 3.4, '#4aa3ff'); Nuevas.trazo(P, 1.5, '#ffffff'); } g.restore();
    }
  }
}
function tdOscuro() { const k = tdStormOverlay.k || 0; if (k <= 0) return; const g = ctx; g.save(); g.globalAlpha = 0.5 * k; g.fillStyle = '#0a1238'; g.fillRect(0, 0, VW, VH); g.restore(); }   // solo el suelo: los rayos y los enemigos se quedan con su color
function tdStormOverlay(cx, cy) {   // nubes que pasan, oscuridad y relámpagos (encima de todo, debajo del HUD)
  const on = players.some(q => q.c.id === 'tronador' && !q.dead && q.ultBuff && q.ultBuff.id === 'storm'), g = ctx;
  tdStormOverlay.k = Math.max(0, Math.min(1, (tdStormOverlay.k || 0) + (on ? 0.05 : -0.04)));
  if (zones.some(z => z.k === 'dutrueno')) tdStormOverlay.k = Math.min(tdStormOverlay.k, Math.max(0.22, tdStormOverlay.k - 0.09));   // la armadura de Iron Man se bebe la tormenta (duos.js)
  const k = tdStormOverlay.k;
  if (k > 0) {   // el ojo de la tormenta: un banco de nubes rodea la pantalla, sin meterse en la pelea
    const u = k * k * (3 - 2 * k), n = OPT.fx === 'bajo' ? 10 : 18, z = Math.max(0.8, Math.min(1.25, VH / 720)) * 1.05, luz = Math.min(1, tdFlash * 1.5);
    g.save();
    const pot = v => Math.sign(v) * Math.abs(v) ** 0.55, lejos = 1.07 + 0.55 * (1 - u);
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + game.t * 0.09, x = VW / 2 + pot(Math.cos(a)) * (VW / 2 + 26) * lejos, y = VH / 2 + pot(Math.sin(a)) * (VH / 2 + 22) * lejos, s = z * (0.95 + 0.25 * srnd(i, 3)) * (1 + 0.03 * Math.sin(game.t * 2 + i));
      g.globalAlpha = 0.93 * u; Variantes.pinta(tdNube(i & 1), x, y, 0.12 * Math.sin(game.t + i), s); const l = luz * Math.max(0, 1.5 * srnd(i + Math.floor(game.t * 5) * 31, 7) - 0.45); if (l > 0.04) { g.globalAlpha = Math.min(1, l) * u; Variantes.pinta(tdNube(i & 1, 1), x, y, 0.12 * Math.sin(game.t + i), s); }
    }
    g.restore();
    if (on && game.t > tdFlashT) { tdFlashT = game.t + rand(0.35, 0.9); tdFlash = Math.max(tdFlash, 0.45); }   // relámpagos entre las nubes
  }
  if (tdFlash > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, tdFlash - 0.3) * 0.4; g.fillStyle = '#8fb4ff'; g.fillRect(0, 0, VW, VH); g.restore(); tdFlash *= 0.86; }
}
