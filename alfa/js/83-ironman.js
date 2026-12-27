'use strict';
// =============================================================== Armadura (Iron Man, Marvel): efectos rehechos
// Repulsores: destello en la palma, anillo de choque al disparar y un rayo de luz azul con núcleo blanco; al chocar,
// aro y chispas. Micromisiles: misiles rojos y dorados con llama, estela de humo y explosión con bola de fuego.
// Unirrayo (ulti): el reactor del pecho se carga, destello en forma de lente en el origen, aros de calor que recorren
// el rayo, chispas y suelo quemado donde da. Ficha: reactor del pecho que brilla. Solo visual.

const IR_C = '125,211,252', IR_W = '255,255,255', IR_O = '251,146,60', IR_F = '253,224,71';
const irOwn = b => b.o && b.o.c && b.o.c.id === 'armadura';

// ---------------------------------------------------------------- repulsores
function drawIrRepulsor(b, x, y, a) {
  const g = ctx, L = 22, ca = Math.cos(a), sa = Math.sin(a);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.45; g.strokeStyle = `rgb(${IR_C})`; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ca * L, y - sa * L); g.stroke();
  g.globalAlpha = 1; g.strokeStyle = '#e0f2fe'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ca * L * 0.7, y - sa * L * 0.7); g.stroke();
  g.drawImage(rkGlowSpr(IR_C), x - 12, y - 12, 24, 24);
  g.restore();
}
const IR_TRACK = [];
function irShotsTick() {
  for (const b of bullets) if ((b.style === 'plasma' || b.style === 'missile') && !b._ir && irOwn(b)) {
    b._ir = 1; IR_TRACK.push(b); const a = Math.atan2(b.vy, b.vx);
    if (b.style === 'plasma') { const l = balaLado(b), y0 = b.y - balaAlto(b) + Math.cos(a) * l, x0 = b.x - Math.sin(a) * l; rfx({ k: 'irpalm', x: x0, y: y0, a, life: 0.14 }); rkGlow(x0, y0, 22, 0.1, IR_C); }
    else rkGlow(b.x, b.y, 18, 0.12, IR_O);
  }
  for (let i = IR_TRACK.length - 1; i >= 0; i--) {
    const b = IR_TRACK[i];
    if (!b.dead && bullets.includes(b)) { if (b.style === 'missile' && Math.random() < 0.8) rfx({ k: 'irsmoke', x: b.x - b.vx * 0.012, y: b.y - b.vy * 0.012, life: rand(0.5, 0.8), s: rand(5, 8) }); continue; }
    IR_TRACK.splice(i, 1);
    if (b.style === 'plasma') { if (b.life > 0.03) { rkRing(b.x, b.y, 3, 22, 0.18, 2, IR_C, 0); rkSparks(b.x, b.y, 3, 200, IR_C, Math.atan2(b.vy, b.vx) + Math.PI, 0.9); } }
    else { rkGlow(b.x, b.y, 70, 0.25, IR_O); rkGlow(b.x, b.y, 30, 0.12, IR_F); rkRing(b.x, b.y, 8, 62, 0.3, 5, IR_O, 0); rkSparks(b.x, b.y, 6, 260, IR_F); for (let k = 0; k < 3; k++) rfx({ k: 'irsmoke', x: b.x + rand(-10, 10), y: b.y + rand(-10, 10), life: rand(0.7, 1.1), s: rand(7, 11), dark: 1 }); game.shake = Math.max(game.shake, 3); }
  }
  if (IR_TRACK.length > 80) IR_TRACK.length = 0;
}
function drawIrMissile(b, x, y, a) {
  const g = ctx;
  g.save(); g.translate(x, y); g.rotate(a);
  g.globalCompositeOperation = 'lighter'; const fl = 0.8 + Math.random() * 0.4; g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(IR_O), -18 * fl, -6, 14 * fl, 12); g.fillStyle = '#fef3c7'; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-6 - 9 * fl, 0); g.lineTo(-6, 2); g.closePath(); g.fill();   // llama
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#b91c1c'; g.strokeStyle = '#450a0a'; g.lineWidth = 1; g.beginPath(); g.moveTo(8, 0); g.lineTo(4, -2.6); g.lineTo(-6, -2.6); g.lineTo(-6, 2.6); g.lineTo(4, 2.6); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#facc15'; g.fillRect(2, -2.6, 2, 5.2); g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(8, 0); g.lineTo(5, -1.6); g.lineTo(5, 1.6); g.closePath(); g.fill();
  g.restore();
}

// ---------------------------------------------------------------- unirrayo
function irUniFx(s, cx, cy) {   // Unirrayo: sale del reactor del pecho, llega a la punta con el proyectil que hace el daño y se afina hasta apagarse
  const Q = s.o || P, u = s.t / s.life, len = Math.min(s.range, 30 + s.t * 1600), fade = Math.min(1, (1 - u) * 2.2), w = (s.w || 27) * (0.35 + 0.65 * fade), b = { ang: s.ang, len: Math.max(8, len - 14), eye: 14 }, q = { x: Q ? Q.x : s.x, y: Q ? Q.y : s.y };
  if (s.color === '#ef4444') { const dx = -Math.sin(s.ang) * (s.dy || 0), dy = Math.cos(s.ang) * (s.dy || 0), g = ctx, ex = q.x - cx + dx + Math.cos(s.ang) * len, ey = q.y - cy + dy + Math.sin(s.ang) * len, z = w * 2.4; drawBeam(q.x - cx + dx + Math.cos(s.ang) * 14, q.y - cy + dy + Math.sin(s.ang) * 14, s.ang, b.len, w, fade, 'red'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade; g.drawImage(rkGlowSpr('239,68,68'), ex - z, ey - z, z * 2, z * 2); g.restore(); return; }   // Rayo doble de Cíclope
  drawBeam(q.x - cx + Math.cos(s.ang) * 14, q.y - cy + Math.sin(s.ang) * 14, s.ang, b.len, w, fade, 'blue'); irBeamFx(q, b, cx, cy, w * 0.8, fade);
}
function irBeamFx(Q, b, cx, cy, w, fade) {
  const g = ctx, ox = Q.x - cx + Math.cos(b.ang) * (b.eye || 14), oy = Q.y - cy + Math.sin(b.ang) * (b.eye || 14), ex = ox + Math.cos(b.ang) * b.len, ey = oy + Math.sin(b.ang) * b.len, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = fade; g.drawImage(rkGlowSpr(IR_C), ox - w * 2.2, oy - w * 2.2, w * 4.4, w * 4.4);
  g.translate(ox, oy); g.rotate(b.ang); g.globalAlpha = fade * (0.8 + 0.2 * Math.sin(t * 38)); g.drawImage(rkGlowSpr(IR_W), -w * 0.5, -w * 1.15, w * 1.5, w * 2.3); g.restore();   // boca del reactor: la luz se aplasta contra el pecho
  g.save(); g.globalCompositeOperation = 'lighter'; if (OPT.fx !== 'bajo') { g.translate(ox, oy); g.rotate(b.ang); g.fillStyle = '#e0f2fe'; const n = Math.min(1100, b.len);
    for (let k = 0; k < 12; k++) { const v = t * (2 + srnd(k, 1241)) + srnd(k, 1242), p = v % 1, s2 = k % 2 ? 1 : -1, y = s2 * w * (0.5 + 0.35 * srnd(Math.floor(v) * 13 + k, 1243)) * Math.min(1, p * 6), L = 26 + 46 * srnd(k, 1244); g.globalAlpha = fade * Math.sin(Math.PI * p) * 0.85; g.beginPath(); g.moveTo(p * n + L, y); g.quadraticCurveTo(p * n + L * 0.4, y - 2.1, p * n, y); g.quadraticCurveTo(p * n + L * 0.4, y + 2.1, p * n + L, y); g.fill(); } g.rotate(-b.ang); g.translate(-ox, -oy); }   // esquirlas de luz que corren pegadas al rayo
  g.globalAlpha = fade; g.drawImage(rkGlowSpr(IR_W), ex - w * 1.4, ey - w * 1.4, w * 2.8, w * 2.8);
  g.restore();
  if (Math.random() < 0.6) rkSparks(ex + cx, ey + cy, 2, 300, IR_F);
  if (Math.random() < 0.35) kfx({ k: 'irburn', x: ex + cx + rand(-w * 0.4, w * 0.4), y: ey + cy + rand(-w * 0.4, w * 0.4), r: w * rand(0.4, 0.7), life: 2.5 });
}

// ---------------------------------------------------------------- capas
function drawIronGround(cx, cy) {
  irShotsTick();
  const g = ctx;
  for (const o of KFX) { if (o.k !== 'irburn') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy; g.save(); g.globalAlpha = 0.45 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.5, y - o.r * 1.5, o.r * 3, o.r * 3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.6 - f * 1.2); g.drawImage(rkGlowSpr(IR_O), x - o.r, y - o.r, o.r * 2, o.r * 2); g.restore(); }   // suelo quemado por el unirrayo
}
function drawIronAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 105 || o.k.charCodeAt(1) !== 114) continue;   // solo las 'ir…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'irpalm') { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(o.a); g.globalAlpha = 1 - f; g.fillStyle = '#c9f2ff'; for (let k = -2; k <= 2; k++) { const q = k * 0.5, L = (15 - Math.abs(k) * 3) * (0.5 + f), d = 3 + f * 10; g.save(); g.rotate(q); g.beginPath(); g.moveTo(d, -1.7 * (1 - f)); g.lineTo(d + L, 0); g.lineTo(d, 1.7 * (1 - f)); g.fill(); g.restore(); } g.restore(); }   // abanico de chispa del repulsor
    else if (o.k === 'irsmoke') { g.save(); g.globalAlpha = (1 - f) * (o.dark ? 0.55 : 0.4); const s = o.s * (1 + f * 1.5); efVol(g, o.dark ? '#4a4352' : null, x - s, y - s, s * 2, s * 2); g.restore(); }
  }
  g.globalAlpha = 1;
}
Object.assign(HEROES.armadura, {
  weapon(g) {   // guanteletes rojos con la palma encendida (más al disparar) y reactor del pecho
    const r = g.r, b = g.rc * 4;
    for (const s of [-1, 1]) { const k = HH_V && HH_V.tm === s ? HH_V.mk : 0, X = 12 - (k ? 0 : b * 0.5), Y = s * r * 0.65, X1 = X + r * 0.72 * k, Y1 = Y * (1 - 0.32 * k), z = 6 + k * 6; if (HAND_BUSY !== 2 && HAND_BUSY !== s) { ctx.lineCap = 'round'; for (const [w, c] of [[r * 0.5, '#4a0808'], [r * 0.36, '#c5202a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-r * 0.05, s * r * 0.85); ctx.lineTo(X1 - 2, Y1); ctx.stroke(); } ctx.lineCap = 'butt'; } hhand(X, Y, '#eab308', '#5c3b06', 4.8); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + k * 0.4; ctx.drawImage(rkGlowSpr(IR_C), X1 + 4 - z, Y1 - z, z * 2, z * 2); ctx.restore(); }
    for (const s of [-1, 1]) hell(-3, s * r * 0.9, r * 0.42, r * 0.3, 0, '#facc15', '#a16207', 1);   // hombreras doradas
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fire = g.o.pl && g.o.pl.breath && g.o.pl.c.id === 'armadura'; ctx.globalAlpha = fire ? 1 : 0.75 + 0.2 * Math.sin(g.t * 4); ctx.drawImage(rkGlowSpr(IR_C), r * 1.05 - 7, -7, 14, 14); ctx.restore(); hcirc(r * 1.05, 0, 2.6, '#e0f2fe', '#0e7490', 0.8);   // reactor
  } });
