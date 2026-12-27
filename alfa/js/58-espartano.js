'use strict';
// =============================================================== Espartano (Kratos, God of War): hacha Leviatán, Espadas del caos y Furia espartana
// Estética: el hacha deja escarcha azul y runas al volar, se clava con un estallido de hielo, vuelve girando con un
// silbido (arcos de movimiento) y Kratos la atrapa de golpe. La Furia espartana es roja: aura de llamas, onda de
// rugido, brasas y el tatuaje encendido. Solo visual (motor RFX y marcas KFX).

const SP_I = '147,197,253', SP_W = '224,242,254', SP_R = '239,68,68', SP_O = '249,115,22';
function spFrostPatch(x, y, r) { kfx({ k: 'spfrost', x, y, r, life: 3, seed: Math.random() * 100 }); }

// ---------------------------------------------------------------- el hacha
function spStickFx(x, y) {   // se clava: estallido de hielo, cristales y escarcha en el suelo
  rkGlow(x, y, 70, 0.25, SP_W); rkRing(x, y, 6, 70, 0.35, 5, SP_I, 4); rkSparks(x, y, 8, 260, SP_W);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + rand(-0.2, 0.2); rfx({ k: 'spspike', x, y, a, L: rand(30, 48), life: 1.1 }); }
  spFrostPatch(x, y, 34); kjDust(x, y, 18, 0.5); game.shake = Math.max(game.shake, 5);
}
function spAxeTick(Q) {   // vuelo, vuelta y atrapada (se detecta por el estado del hacha)
  const st = Q._sp || (Q._sp = { s: Q.axeState });
  if (Q.axeState === 'fly') { for (const b of bullets) if (b.axe && b.o === Q && !b.dead) { rfx({ k: 'sptrail', x: b.x, y: b.y, life: 0.35, a: b.rot || 0 }); if (Math.random() < 0.5) rkSparks(b.x, b.y, 1, 60, SP_W); } }
  if (Q.axeState === 'back') {
    if (st.s !== 'back') { rkGlow(Q.axeX, Q.axeY, 50, 0.2, SP_I); rkRing(Q.axeX, Q.axeY, 30, 4, 0.25, 3, SP_W, 0); }   // se arranca del suelo
    rfx({ k: 'spwhirl', x: Q.axeX, y: Q.axeY, life: 0.22, a: Q.axeRot || 0 }); if (Math.random() < 0.5) rkSparks(Q.axeX, Q.axeY, 1, 80, SP_W);
  }
  if (Q.axeState === 'hand' && st.s === 'back') {   // ¡la atrapa!
    rkGlow(Q.x, Q.y, 70, 0.25, SP_W); rkRing(Q.x, Q.y, 4, 46, 0.25, 4, SP_I, 0); rkSparks(Q.x, Q.y, 8, 220, SP_W); rfx({ k: 'spcatch', x: Q.x, y: Q.y, life: 0.35, o: Q }); game.shake = Math.max(game.shake, 4);
  }
  st.s = Q.axeState;
}
function spSwingFx(s) {   // hachazo con el hacha en la mano: filo de escarcha y vaho en los mobs
  if (s._sp) return; s._sp = true;
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue; rkSparks(e.x, e.y, 4, 240, SP_W, s.ang, 0.8); rkGlow(e.x, e.y, 34, 0.12, SP_I); kjDust(e.x, e.y, 14, 0.4); }
}

// ---------------------------------------------------------------- Furia espartana (ulti)
function spRageFx(Q, cx, cy) {
  const st = Q._sp || (Q._sp = { s: Q.axeState }), on = Q.rage > 0, t = game.t, g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (on && !st.rage) { st.rage = t; rkGlow(Q.x, Q.y, 240, 0.5, SP_R); rkRing(Q.x, Q.y, 10, 260, 0.6, 12, SP_R, 8); rkRing(Q.x, Q.y, 10, 180, 0.45, 5, SP_O, 0); kjCracks(Q.x, Q.y, 14, 140, 10, 2.5, SP_O); njEmbers(Q.x, Q.y, 24, 260); game.shake = Math.max(game.shake, 14); game.flash = Math.max(game.flash || 0, 0.2); }
  if (!on) { if (st.rage) { st.rage = 0; rkGlow(Q.x, Q.y, 90, 0.3, SP_O); } return; }
  const k = Math.min(1, (t - st.rage) / 0.3) * Math.min(1, Q.rage / 0.5), R = Q.r * 2.2;
  g.globalAlpha = 0.55 * k; g.drawImage(cdSoft('150,20,6'), x - R * 1.9, y - R * 1.9, R * 3.8, R * 3.8); efPoder(g, x, y, Q.r + 17, 'fuego', k, t);   // la furia le arde pegada al cuerpo
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.4) njEmbers(Q.x, Q.y, 1, 120);
}
function spRageAir(Q, cx, cy) {   // el tatuaje rojo se enciende (franja que late sobre la ficha)
  if (!(Q.rage > 0)) return; const g = ctx, x = Q.x - cx, y = Q.y - cy, p = 0.6 + 0.4 * Math.sin(game.t * 10);
  g.save(); g.translate(x, y); g.rotate(Q.angle || 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * p; g.strokeStyle = `rgb(${SP_R})`; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-Q.r * 0.7, -Q.r * 0.5); g.quadraticCurveTo(0, -Q.r * 0.2, Q.r * 0.3, Q.r * 0.6); g.stroke(); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawSpartanGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'spfrost') {   // escarcha en el suelo: mancha blanca azulada con grietas finas
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy, k = Math.min(1, o.t / 0.15) * (1 - f * f);
    g.globalAlpha = 0.35 * k; g.fillStyle = `rgb(${SP_W})`; efVelo(g, x, y, o.r);
    g.globalAlpha = 0.6 * k; g.strokeStyle = '#e0f2fe'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785 + o.seed; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * o.r * 1.1, y + Math.sin(a) * o.r * 1.1); } g.stroke();
  }
  for (const o of RFX) if (o.k === 'spspike' && o.t >= 0) {   const f = o.t / o.life, x = o.x - cx, y = o.y - cy;   // púa de hielo que sale del suelo y se rompe
      const up = f < 0.15 ? f / 0.15 : f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, L = o.L * up, ca = Math.cos(o.a), sa = Math.sin(o.a);
      const px = x + ca * L, py = y + sa * L - L * 0.3, w = 3 + o.L * 0.09; g.globalAlpha = 0.35; g.fillStyle = '#0b2540'; g.beginPath(); g.moveTo(x - sa * w + 2, y + ca * w + 4); g.lineTo(px + 3, py + 6); g.lineTo(x + sa * w + 2, y - ca * w + 4); g.fill(); g.globalAlpha = 0.97;   // sombra y dos caras: una a la luz y otra en azul
      const mx = x + ca * L * 0.22, my = y + sa * L * 0.22 - L * 0.1; for (const [s, c] of [[1, ca - sa * 0.6 > 0 ? '#5fb2ec' : '#eefaff'], [-1, ca - sa * 0.6 > 0 ? '#eefaff' : '#5fb2ec']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x - sa * w * s, y + ca * w * s); g.lineTo(mx - sa * w * 1.15 * s, my + ca * w * 1.15 * s); g.lineTo(px, py); g.closePath(); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(px, py); g.stroke();
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'espartano') { spAxeTick(Q); spRageFx(Q, cx, cy); }
}
function drawSpartanAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 115 || o.k.charCodeAt(1) !== 112) continue;   // solo las 'sp…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'sptrail') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f); g.drawImage(rkGlowSpr(SP_I), x - 14, y - 14, 28, 28); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.4 * (1 - f); g.fillStyle = '#f0f9ff'; g.beginPath(); g.arc(x + Math.sin(o.a * 3) * 6, y + Math.cos(o.a * 3) * 6, 2, 0, TAU); g.fill(); }
    else if (o.k === 'spwhirl') {   // arcos de movimiento del hacha que vuelve girando
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * (1 - f); g.strokeStyle = `rgb(${SP_W})`; g.lineWidth = 3; g.lineCap = 'round';
      for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x, y, 18, o.a + i * Math.PI, o.a + i * Math.PI + 1.6); g.stroke(); }
      g.globalAlpha = 0.35 * (1 - f); g.drawImage(rkGlowSpr(SP_I), x - 22, y - 22, 44, 44); g.globalCompositeOperation = 'source-over';
    }
    else if (o.k === 'spcatch') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${SP_W})`; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r0 = 18 + f * 10, r1 = 26 + f * 22; efPua(g, qx + Math.cos(a) * r0, qy + Math.sin(a) * r0, qx + Math.cos(a) * r1, qy + Math.sin(a) * r1); } }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'espartano') spRageAir(Q, cx, cy);
}
