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
const LU_VU = [['#7ddc2e', '#a8f04a', '#e4f94e', '#ffd23a', '#ff7a3c'], ['#ffc21f', '#ffd84a', '#ffe98a', '#fff6c8', '#ff9a3c']];   // de abajo arriba, como un vúmetro
function luBarras(g, x, y, R, N, giro, alto, ancho, bh, al, song) {   // corro de barras de ecualizador hechas de bloques; alto(i) = bloques encendidos (0 a 5)
  const P5 = [], O = new Path2D(); for (let k = 0; k < 5; k++) P5.push(new Path2D());
  for (let i = 0; i < N; i++) { const a = giro + i / N * TAU, C = Math.cos(a), Z = Math.sin(a), n = Math.min(5, Math.round(alto(i))); if (n < 1) continue;
    const q = (p, r0, r1, w) => { p.moveTo(x + C * r0 - Z * w, y + Z * r0 + C * w); p.lineTo(x + C * r1 - Z * w, y + Z * r1 + C * w); p.lineTo(x + C * r1 + Z * w, y + Z * r1 - C * w); p.lineTo(x + C * r0 + Z * w, y + Z * r0 - C * w); p.closePath(); };
    q(O, R - 1.6, R + n * bh + 0.4, ancho / 2 + 1.6); for (let k = 0; k < n; k++) q(P5[k], R + k * bh, R + (k + 0.74) * bh, ancho / 2); }
  const op = g.globalCompositeOperation; g.globalCompositeOperation = 'source-over'; g.globalAlpha = al * 0.62; g.fillStyle = '#0f1c0a'; g.fill(O); g.globalAlpha = al; for (let k = 0; k < 5; k++) { g.fillStyle = LU_VU[song ? 1 : 0][k]; g.fill(P5[k]); } g.globalCompositeOperation = op; g.globalAlpha = 1;
}
function luVinilo(song) {   // disco negro con surcos, brillo de luz y la galleta del color de la canción
  return efEstHoja('luvinilo' + (song ? 1 : 0), 280, (q, h) => {
    const R = h * 0.96, disco = (r, c) => { q.fillStyle = c; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); }; disco(R, '#05070c'); disco(R * 0.975, '#171c28');
    for (let i = 0; i < 34; i++) { q.strokeStyle = i % 7 === 3 ? 'rgba(0,0,0,.75)' : `rgba(150,170,205,${0.09 + 0.12 * srnd(i, 7301)})`; q.lineWidth = i % 7 === 3 ? 3 : 1; q.beginPath(); q.arc(0, 0, R * (0.4 + 0.56 * i / 34), 0, TAU); q.stroke(); }
    q.globalCompositeOperation = 'lighter'; for (const [a, w, k] of [[-0.7, 0.34, 0.4], [2.44, 0.34, 0.4], [0.5, 0.15, 0.18], [3.64, 0.15, 0.18]]) for (let j = 0; j < 8; j++) { q.fillStyle = `rgba(${song ? '255,226,130' : '196,255,140'},${k / 8})`; q.beginPath(); q.arc(0, 0, R * 0.96, a - w * (1 - j / 8), a + w * (1 - j / 8)); q.arc(0, 0, R * 0.38, a + w * (1 - j / 8), a - w * (1 - j / 8), true); q.fill(); } q.globalCompositeOperation = 'source-over';
    disco(R * 0.37, song ? '#8a5a06' : '#33600f'); disco(R * 0.35, song ? '#ffc928' : '#8fdc3c'); q.strokeStyle = 'rgba(0,0,0,.3)'; q.lineWidth = 2; q.beginPath(); q.arc(0, 0, R * 0.26, 0, TAU); q.stroke();
    q.fillStyle = song ? '#6b3d02' : '#1f4508'; if (song) for (const X of [-0.13, 0.03]) { q.beginPath(); q.moveTo(R * X, -R * 0.13); q.lineTo(R * (X + 0.13), 0); q.lineTo(R * X, R * 0.13); q.closePath(); q.fill(); } else { q.fillRect(-R * 0.05, -R * 0.16, R * 0.1, R * 0.32); q.fillRect(-R * 0.16, -R * 0.05, R * 0.32, R * 0.1); }   // flechas = velocidad, cruz = curación
  });
}
function luSongFx(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, amp = Q.amp > 0 ? 1.7 : 1, low = OPT.fx === 'bajo', N = low ? 14 : 22, b = Math.pow(1 - (t * 2.1 % 1), 2);
  luBarras(g, x, y, Q.r + 13, N, t * 0.35, i => (0.8 + 1.5 * b + 2 * Math.abs(Math.sin(t * 6 + i * 1.7) * Math.sin(t * 2.3 + i))) * amp, 4.6, 4, 0.92, Q.song === 1);
  if (Math.random() < 0.06 * amp) rfx({ k: 'lunote', x: Q.x + rand(-30, 30), y: Q.y + rand(-10, 20), life: 1.1, rgb: luCol(Q), ph: Math.random() * TAU });
}
function luSwitchFx(Q) { kfx({ k: 'ludisco', x: Q.x, y: Q.y, q: Q, s: Q.song === 1 ? 1 : 0, life: 1.15 }); rkGlow(Q.x, Q.y, 70, 0.25, luCol(Q)); for (let i = 0; i < 7; i++) rfx({ k: 'lunote', x: Q.x + Math.cos(i * 0.9) * 62, y: Q.y + Math.sin(i * 0.9) * 62 + 14, life: 0.9 + 0.05 * i, rgb: luCol(Q), ph: i }); }

// ---------------------------------------------------------------- pared de sonido (C): muralla de barras que sale disparada
function luWallFx(Q) {
  rfx({ k: 'lupared', x: Q.x, y: Q.y, s: Q.song === 1 ? 1 : 0, life: 0.75 }); kfx({ k: 'ludisco', x: Q.x, y: Q.y, s: Q.song === 1 ? 1 : 0, golpe: 1, life: 0.9 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(Q.x + Math.cos(a) * 60, Q.y + Math.sin(a) * 60, 20, 0.7, Math.cos(a) * 280, Math.sin(a) * 280); }
  for (const e of enemies) { if (e.dead || (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 > 240 * 240) continue; const a = Math.atan2(e.y - Q.y, e.x - Q.x); rfx({ k: 'ctline', x: e.x, y: e.y, life: 0.3, a: a + Math.PI }); }
  game.shake = Math.max(game.shake, 7);
}
function luPared(g, o, x, y, f) {   // tres murallas seguidas: la primera es la más alta; cada una se deshace por abajo según llega
  const low = OPT.fx === 'bajo'; for (let k = low ? 1 : 2; k >= 0; k--) { const u = clamp((f - k * 0.13) / 0.72, 0, 1); if (u <= 0 || u >= 1) continue; const e = rkOut(u), R = 26 + 196 * e, N = low ? 30 : 48, al = Math.min(1, (1 - u) * 2.2);
    luBarras(g, x, y, R, N, k * 0.06, i => (2.4 + 2.8 * Math.abs(Math.sin(i * 2.17 + k + o.t * 20))) * (1 - k * 0.25) * (1 - u * 0.45), R * TAU / N * 0.56, 7.5 - k, al * (1 - k * 0.18), (o.s + k) % 2); }
  const v = clamp(f / 0.55, 0, 1); if (v < 1) { g.globalAlpha = 1; efOnda(g, x, y, 40 + 230 * rkOut(v), v, o.s ? '#ffe27a' : '#c9ff7a', 0.8 * (1 - v), low, 'ritmo'); }
}
function luDisco(g, o, cx, cy, f) {   // el vinilo cae al suelo, el DJ lo rasca adelante y atrás y arranca a girar
  const Q = o.q && !o.q.dead ? o.q : o, x = Q.x - cx, y = Q.y - cy, t = o.t, R = (o.golpe ? 78 : 64) * rkBack(Math.min(1, f * 5)), al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1, giro = t < 0.42 ? Math.sin(t / 0.42 * TAU * 1.5) * 0.9 : (t - 0.42) * (4 + 16 * (t - 0.42)), im = luVinilo(o.s);
  g.save(); g.globalAlpha = 0.4 * al; g.drawImage(cdSoft('0,0,0'), x - R * 1.2 + 4, y - R * 1.2 + 6, R * 2.4, R * 2.4); g.globalAlpha = al; g.translate(x, y); g.rotate(giro); g.drawImage(im, -R, -R, R * 2, R * 2); g.restore();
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
function drawLucioGround(cx, cy) { for (const o of KFX) if (o.k === 'ludisco') luDisco(ctx, o, cx, cy, o.t / o.life); for (const Q of players) if (!Q.dead && Q.c.id === 'ritmo') luSongFx(Q, cx, cy); }
function drawLucioAir(cx, cy) {
  const g = ctx; luShellFx(cx, cy);
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'lunote') { const x = o.x - cx + Math.sin(o.t * 4 + o.ph) * 6, y = o.y - cy - f * 40; g.globalAlpha = Math.sin(Math.PI * f); efNota(g, x, y - 5, 9, `rgb(${o.rgb})`, o.ph > 3, Math.sin(o.t * 4 + o.ph) * 0.35); }
    else if (o.k === 'lupared') luPared(g, o, o.x - cx, o.y - cy, f);
    else if (o.k === 'lujump' && o.Q) { const Q = o.Q, z = Math.sin(Math.PI * f) * 50; g.globalAlpha = 0.6 * Math.sin(Math.PI * f); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(LU_G), Q.x - cx - 30, Q.y - cy - 30 - z, 60, 60); g.globalCompositeOperation = 'source-over'; }
  }
  g.globalAlpha = 1;
}
