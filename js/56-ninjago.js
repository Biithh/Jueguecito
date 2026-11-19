'use strict';
// =============================================================== Ninjago: Spinjitzu común y efectos propios de Kai (fuego), Zane (hielo), Jay (rayo) y Cole (tierra)
// El Spinjitzu de la serie es un tornado del color del ninja con hilos dorados; aquí se ve desde arriba: bandas que
// giran muy rápido alrededor de un núcleo brillante, el borde de alcance en el suelo y lo propio de cada elemento
// (llamas y brasas, nieve y cristales, chispazos, rocas y polvo). Solo visual (motores RFX y KFX).

const NJ_EL = {
  kai: { a: '239,68,68', b: '251,191,36', c: '255,237,213', dark: '#7f1d1d' },
  zane: { a: '125,211,252', b: '224,242,254', c: '255,255,255', dark: '#0c4a6e' },
  jay: { a: '59,130,246', b: '253,224,71', c: '239,246,255', dark: '#1e3a8a' },
  cole: { a: '120,113,108', b: '214,211,209', c: '250,250,249', dark: '#292524' },
};
const NJ_GOLD = '250,204,21';
function njFlame(g, x, y, s, t, ph, al, hot) {   // lengua de fuego vista desde arriba-delante: gota que sube y tiembla
  const w = 1 + 0.25 * Math.sin(t * 19 + ph), h = s * (1.4 + 0.4 * Math.sin(t * 13 + ph * 2));
  g.globalAlpha = al; g.drawImage(rkGlowSpr(hot ? '251,191,36' : '249,115,22'), x - s * w, y - h * 1.1, s * 2 * w, h * 1.6);
  g.globalAlpha = al * 0.9; g.drawImage(rkGlowSpr('255,237,213'), x - s * 0.45, y - h * 0.55, s * 0.9, h * 0.7);
}
function njEmbers(x, y, n, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (sp || 80) * rand(0.3, 1); rfx({ k: 'njember', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, drag: 0.3, life: rand(0.5, 1.0), s: rand(2, 4) }); } }

// ---------------------------------------------------------------- Spinjitzu (ulti de los cuatro)
function drawSpinjitzu(Q, c, x, y) {
  const g = ctx, t = game.t, E = NJ_EL[c.id] || NJ_EL.kai, st = Q._nj || (Q._nj = {});
  if (!st.on) { st.on = t; rkGlow(Q.x, Q.y, 160, 0.4, E.b); rkRing(Q.x, Q.y, 10, 130, 0.45, 8, E.a, 6); rkRing(Q.x, Q.y, 10, 90, 0.35, 4, NJ_GOLD, 0); game.shake = Math.max(game.shake, 6); njElemBurst(c.id, Q.x, Q.y, 1); }
  st.seen = t;
  const k = Math.min(1, (t - st.on) / 0.3), end = Math.min(1, (Q.spin || 0) / 0.4), K = k * end, R = 46 * (0.6 + 0.4 * k);
  // sombra, alcance real (110) y surco que gira en el suelo
  g.globalAlpha = 0.3 * K; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 4, y + 8, R * 0.95, R * 0.75, 0, 0, TAU); g.fill();
  g.globalAlpha = 0.35 * K; g.strokeStyle = `rgb(${E.a})`; g.lineWidth = 2; g.setLineDash([16, 10]); g.lineDashOffset = -t * 160; g.beginPath(); g.arc(x, y, 110, 0, TAU); g.stroke(); g.setLineDash([]);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * K; g.drawImage(rkGlowSpr(E.a), x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4);
  // bandas del tornado: de fuera a dentro, cada una más rápida y más clara, un poco más arriba (efecto de cono)
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const rr = R * (1 - i * 0.12), sp = 18 + i * 3, a0 = t * sp + i * 1.3, yy = y - i * 3.2, col = i % 3 === 2 ? NJ_GOLD : i % 2 ? E.b : E.a;
    g.globalAlpha = (0.85 - i * 0.06) * K; g.strokeStyle = `rgb(${col})`; g.lineWidth = Math.max(2, 9 - i);
    for (let j = 0; j < 2; j++) { g.beginPath(); g.arc(x, yy, rr, a0 + j * Math.PI, a0 + j * Math.PI + 2.4 - i * 0.12); g.stroke(); }
  }
  g.globalAlpha = K; g.drawImage(rkGlowSpr(E.c), x - 18, y - 30, 36, 36);   // núcleo brillante (el ninja dentro)
  g.globalCompositeOperation = 'source-over';
  // hilos dorados que salen despedidos
  if (Math.random() < 0.6) { const a = Math.random() * TAU; rfx({ k: 'njwisp', x: Q.x, y: Q.y, a, va: rand(8, 12), r0: R * 0.8, life: rand(0.3, 0.5), col: Math.random() < 0.5 ? NJ_GOLD : E.b }); }
  njElemTick(c.id, Q, R);
  g.globalAlpha = 1;
}
function njSpinEnd() {   // cuando termina el Spinjitzu, el tornado se deshace con un soplo
  for (const Q of players) { const st = Q._nj; if (!st || !st.on || game.t - (st.seen || 0) < 0.12) continue; const E = NJ_EL[Q.c.id] || NJ_EL.kai; st.on = 0; rkRing(Q.x, Q.y, 20, 120, 0.4, 5, E.b, 4); rkGlow(Q.x, Q.y, 90, 0.25, E.c); njElemBurst(Q.c.id, Q.x, Q.y, 0.6); }
}
function njElemBurst(id, x, y, k) {
  if (id === 'kai') { njEmbers(x, y, Math.round(18 * k), 220); for (let i = 0; i < 6 * k; i++) rfx({ k: 'njflame', x: x + rand(-50, 50), y: y + rand(-50, 50), life: rand(0.4, 0.7), s: rand(8, 14), ph: Math.random() * 9 }); }
  else if (id === 'zane') { rkSparks(x, y, Math.round(14 * k), 260, NJ_EL.zane.b); }
  else if (id === 'jay') { for (let i = 0; i < 6 * k; i++) { const a = Math.random() * TAU; rkBolt(x, y, x + Math.cos(a) * 110, y + Math.sin(a) * 110, 0.2, NJ_EL.jay.b); } }
  else if (id === 'cole') { for (let i = 0; i < 12 * k; i++) rkChunk(x, y, Math.random() * TAU, rand(150, 280), '#78716c'); kjDust(x, y, 40, 0.7); }
}
function njElemTick(id, Q, R) {   // lo propio de cada elemento mientras gira
  if (id === 'kai') {
    for (let n = 0; n < 2; n++) if (Math.random() < 0.7) { const a = Math.random() * TAU, d = rand(R * 0.6, 108); rfx({ k: 'njflame', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, life: rand(0.35, 0.6), s: rand(6, 11), ph: Math.random() * 9 }); }
    if (Math.random() < 0.4) njEmbers(Q.x, Q.y, 1, 200);
    if (Math.random() < 0.35) kfx({ k: 'njscorch', x: Q.x + rand(-20, 20), y: Q.y + rand(-20, 20), r: rand(16, 26), life: 2.5 });
  }
}

// ---------------------------------------------------------------- Kai: espada de fuego, estela en llamas y bola de fuego
function kaSlashFx(s, x, y, f) {   // arco de llamas que sigue al tajo + brasas; al golpear, estallido de fuego
  const g = ctx, a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, p = rkOut(Math.min(1, f * 2.2)), cur = s.flip > 0 ? a0 + (a1 - a0) * p : a1 - (a1 - a0) * p, R = s.range;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const q = i / 8, a = s.flip > 0 ? a0 + (cur - a0) * q : a1 + (cur - a1) * q, al = (1 - f) * (0.3 + 0.7 * q); njFlame(g, x + Math.cos(a) * R * 0.85, y + Math.sin(a) * R * 0.85, 7 + q * 5, game.t, i * 1.7, al * 0.8, q > 0.7); }
  g.restore();
  if (s._ka) return; s._ka = true;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue;
    rkGlow(e.x, e.y, 46, 0.18, '249,115,22'); njEmbers(e.x, e.y, 4, 160); rfx({ k: 'njflame', x: e.x, y: e.y, life: 0.45, s: 12, ph: Math.random() * 9 }); rkSparks(e.x, e.y, 3, 240, '251,191,36', s.ang, 0.7);
  }
}
function drawKaiTrail(z, x, y, f) {   // la estela: suelo quemado con llamas que bailan y se van apagando
  const g = ctx, k = Math.min(1, z.t / 0.1) * (1 - f), s = 22 * (1 - f * 0.45);
  g.globalAlpha = 0.32 * Math.min(1, z.t / 0.1) * (1 - f * f); g.fillStyle = '#1c0a05'; g.beginPath(); g.ellipse(x, y, z.r * 0.95, z.r * 0.75, 0, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * k; g.drawImage(rkGlowSpr('249,115,22'), x - z.r * 1.3, y - z.r * 1.3, z.r * 2.6, z.r * 2.6);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + (z.x % 7), d = z.r * 0.4; njFlame(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, s * (0.8 + 0.2 * i), game.t, i * 2 + z.x, k * 0.9, f < 0.3); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.08 * k) njEmbers(z.x, z.y, 1, 50);
}
function kaDashFx(Q) { rkGlow(Q.x, Q.y, 80, 0.25, '249,115,22'); rkRing(Q.x, Q.y, 8, 70, 0.3, 5, '251,191,36', 0); njEmbers(Q.x, Q.y, 8, 200); }

// ---------------------------------------------------------------- capas
function drawNinjaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'njscorch') { const f = o.t / o.life; g.globalAlpha = 0.35 * (1 - f) * Math.min(1, o.t / 0.1); g.fillStyle = '#1c0a05'; g.beginPath(); g.arc(o.x - cx, o.y - cy, o.r, 0, TAU); g.fill(); }
  g.globalAlpha = 1; njSpinEnd();
}
function drawNinjaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 110 || o.k.charCodeAt(1) !== 106) continue;   // solo las 'nj…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'njember') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(f < 0.4 ? '251,191,36' : '239,68,68'), x - o.s * 2, y - o.s * 2, o.s * 4, o.s * 4); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'njflame') { g.globalCompositeOperation = 'lighter'; njFlame(g, x, y, o.s * (f < 0.2 ? f / 0.2 : 1 - (f - 0.2) * 0.6), game.t, o.ph, (1 - f) * 0.9, f < 0.3); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'njwisp') {   // hilo dorado que sale girando del tornado
      const a = o.a + o.va * o.t, r = o.r0 + f * 70; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.col})`; g.lineWidth = 2.5 * (1 - f) + 0.5; g.lineCap = 'round';
      g.beginPath(); g.arc(x, y, r, a - 0.6, a); g.stroke();
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
