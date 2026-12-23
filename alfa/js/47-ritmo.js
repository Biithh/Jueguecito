'use strict';
// =============================================================== Lúcio (Overwatch): ondas sónicas, canciones, pared de sonido y barrera de sonido
// Estética: DJ brasileño. Verde lima (curación) y amarillo (velocidad), ecualizador alrededor, disco que gira al
// cambiar de canción, ondas que empujan y, en la ulti, el salto y el golpe al suelo con la barrera brillante sobre el
// equipo. Solo visual (motor RFX y marcas KFX).

const LU_G = '163,230,53', LU_Y = '250,204,21';
const luCol = Q => Q && Q.song === 1 ? LU_Y : LU_G;

// ---------------------------------------------------------------- disparos: bolitas sónicas con anillos
function drawLucioShot(b, x, y) {
  const g = ctx, rgb = luCol(P), sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, t = game.t;
  b._ef3 = 2; g.globalCompositeOperation = 'lighter';
  for (let i = 3; i >= 1; i--) { g.globalAlpha = 0.15 * (4 - i); g.drawImage(rkGlowSpr(rgb), x - ux * i * 8 - 9, y - uy * i * 8 - 9, 18, 18); }
  g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(rgb), x - 14, y - 14, 28, 28); g.globalCompositeOperation = 'source-over';
  const a = Math.atan2(uy, ux), col = `rgb(${rgb})`;   // ondas de altavoz que empujan la nota, con su filo oscuro para que se lean al sol
  g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * 3.2 + i / 3) % 1, X = 18 - q * 40, R = 10 + 12 * q, al = Math.sin(Math.PI * Math.min(1, q + 0.12)); for (const [c, w, k] of [['#24380a', 4.6, 0.5], [col, 2.8, 0.95], ['#fbffe8', 1, 0.8]]) { g.globalAlpha = al * k; g.strokeStyle = c; g.lineWidth = w * (1 - q * 0.45); g.beginPath(); g.arc(X - R * 0.55, 0, R, -0.95, 0.95); g.stroke(); } }
  g.restore(); g.globalAlpha = 1; if (b._nt === undefined) b._nt = srnd(Math.round(b.x * 3 + b.y * 5), 471); efNota(g, x, y, 14, rgb === LU_Y ? '#facc15' : '#a3e635', b._nt > 0.5, Math.sin(t * 9 + b._nt * 9) * 0.22);
  g.globalAlpha = 1;
}
function luHit(b, e) { rkRing(e.x, e.y, 6, 32, 0.22, 3, luCol(P), 3); rkGlow(e.x, e.y, 26, 0.12, luCol(P)); }

// ---------------------------------------------------------------- canción: ecualizador y notas alrededor
function luSongFx(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, rgb = luCol(Q), amp = Q.amp > 0 ? 1.6 : 1, N = OPT.fx === 'bajo' ? 16 : 28, R = Q.r + 12;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) { const a = i / N * TAU + t * 0.4, h = (3 + 9 * Math.abs(Math.sin(t * 7 + i * 1.7)) * Math.abs(Math.sin(t * 2.3 + i))) * amp; g.globalAlpha = 0.75; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.lineTo(x + Math.cos(a) * (R + h), y + Math.sin(a) * (R + h)); g.stroke(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.06 * amp) rfx({ k: 'lunote', x: Q.x + rand(-30, 30), y: Q.y + rand(-10, 20), life: 1.1, rgb, ph: Math.random() * TAU });
}
function luSwitchFx(Q) { rfx({ k: 'ludisc', x: Q.x, y: Q.y - Q.r - 26, life: 0.8, Q }); rkRing(Q.x, Q.y, 10, 120, 0.4, 6, luCol(Q), 5); rkGlow(Q.x, Q.y, 70, 0.25, luCol(Q)); }

// ---------------------------------------------------------------- pared de sonido (C): ondas que empujan
function luWallFx(Q) {
  for (let i = 0; i < 4; i++) later(i * 0.06, () => rkRing(Q.x, Q.y, 20, 230, 0.45, 8 - i * 1.5, i % 2 ? '255,255,255' : luCol(Q), 7));
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; kjDust(Q.x + Math.cos(a) * 40, Q.y + Math.sin(a) * 40, 18, 0.7, Math.cos(a) * 260, Math.sin(a) * 260); }
  for (const e of enemies) { if (e.dead || (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 > 240 * 240) continue; const a = Math.atan2(e.y - Q.y, e.x - Q.x); rfx({ k: 'ctline', x: e.x, y: e.y, life: 0.3, a: a + Math.PI }); }
  game.shake = Math.max(game.shake, 5);
}

// ---------------------------------------------------------------- barrera de sonido (ulti): salto, golpe al suelo y escudo brillante
function luBarrierFx(Q) {
  rfx({ k: 'lujump', life: 0.5, Q });
  later(0.0, () => { rkGlow(Q.x, Q.y, 220, 0.4, LU_G); rkGlow(Q.x, Q.y, 120, 0.3, LU_Y); kjCracks(Q.x, Q.y, 20, 140, 10, 1.8, LU_G); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; kjDust(Q.x + Math.cos(a) * 40, Q.y + Math.sin(a) * 40, 24, 0.9, Math.cos(a) * 300, Math.sin(a) * 300); } for (let i = 0; i < 14; i++) rkSparks(Q.x, Q.y, 2, 400, i % 2 ? LU_G : LU_Y); });
}
function luShellFx(cx, cy) {   // el escudo de la barrera brilla sobre cada jugador que la tiene
  const g = ctx, t = game.t;
  for (const Q of players) {
    if (Q.dead || !(Q.extraHp > 0) || !players.some(o => o.c.id === 'ritmo')) continue;
    const x = Q.x - cx, y = Q.y - cy, R = Q.r + 9, k = Q.extraMax ? Math.max(0.3, Q.extraHp / Q.extraMax) : 1;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * k; g.drawImage(rkGlowSpr(LU_G), x - R * 1.6, y - R * 1.6, R * 3.2, R * 3.2);
    g.globalAlpha = 0.8 * k; g.strokeStyle = `rgb(${LU_Y})`; g.lineWidth = 2; efCirc(g, x, y, R);
    const sh = (t * 1.5) % 1; g.globalAlpha = 0.7 * k; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R, -2.4 + sh * 5, -1.9 + sh * 5); g.stroke();   // brillo que recorre el escudo
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- capas
function drawLucioGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'ritmo') luSongFx(Q, cx, cy); }
function drawLucioAir(cx, cy) {
  const g = ctx; luShellFx(cx, cy);
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'lunote') { const x = o.x - cx + Math.sin(o.t * 4 + o.ph) * 6, y = o.y - cy - f * 40; g.globalAlpha = Math.sin(Math.PI * f); efNota(g, x, y - 5, 9, `rgb(${o.rgb})`, o.ph > 3, Math.sin(o.t * 4 + o.ph) * 0.35); }
    else if (o.k === 'ludisc' && o.Q) { const Q = o.Q, x = Q.x - cx, y = Q.y - cy - Q.r - 26 - f * 6, s = rkBack(Math.min(1, f * 4)), sq = Math.abs(Math.cos(f * Math.PI * 3)); g.save(); g.translate(x, y); g.scale(s * (0.15 + 0.85 * sq), s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.fillStyle = '#111827'; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.strokeStyle = '#374151'; g.lineWidth = 1; efCirc(g, 0, 0, 8); g.fillStyle = `rgb(${luCol(Q)})`; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); g.restore(); }
    else if (o.k === 'lujump' && o.Q) { const Q = o.Q, z = Math.sin(Math.PI * f) * 50; g.globalAlpha = 0.6 * Math.sin(Math.PI * f); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(LU_G), Q.x - cx - 30, Q.y - cy - 30 - z, 60, 60); g.globalCompositeOperation = 'source-over'; }
  }
  g.globalAlpha = 1;
}
