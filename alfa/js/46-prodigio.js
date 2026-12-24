'use strict';
// =============================================================== Prodigio (Deku, My Hero Academia): One For All
// Estética: rayos verdes del Full Cowl alrededor del cuerpo, presión de aire que arrastra polvo y escombros y los
// nombres de los «Smash» en grande. Usar el 100 % le rompe el brazo (grietas rojas). Solo visual (RFX y KFX).

const DK_G = '74,222,128', DK_L = '187,247,208';
function dkWord(x, y, w, big) { rfx({ k: 'dkword', x, y, life: big ? 1.1 : 0.8, w, big }); }
function dkSparkAround(Q, n, R) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Q.r + rand(2, R || 10); rkBolt(Q.x + Math.cos(a) * d * 0.5, Q.y + Math.sin(a) * d * 0.5, Q.x + Math.cos(a + rand(-0.6, 0.6)) * (d + 12), Q.y + Math.sin(a + rand(-0.6, 0.6)) * (d + 12), 0.1, Math.random() < 0.3 ? DK_L : DK_G); } }

// ---------------------------------------------------------------- Full Cowl: chispas verdes siempre (más al moverse y atacar)
function dkCowl(Q) { if (Math.random() < (Q.moving ? 0.35 : 0.15)) dkSparkAround(Q, 1, 8); }

// ---------------------------------------------------------------- golpe de aire: chispas al lanzar, presión al golpear
function dkAirHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkRing(e.x, e.y, 6, 40, 0.22, 4, DK_L, 3); kjDust(e.x, e.y, 14, 0.45, Math.cos(a) * 160, Math.sin(a) * 160); rkSparks(e.x, e.y, 3, 220, DK_G, a, 0.6); }

// ---------------------------------------------------------------- Golpe al 100 % (DETROIT SMASH): estilo de tajo propio 'deku'
function drawDekuSlash(s, x, y, f) {
  const g = ctx, own = s.o || P;
  if (!s._dk) {
    s._dk = true; const ex = s.x + Math.cos(s.ang) * s.range * 0.5, ey = s.y + Math.sin(s.ang) * s.range * 0.5;
    dkWord(s.x + Math.cos(s.ang) * 60, s.y + Math.sin(s.ang) * 60 - 40, '¡DETROIT SMASH!', true);
    rkGlow(s.x + Math.cos(s.ang) * 30, s.y + Math.sin(s.ang) * 30, 80, 0.25, DK_G); rkGlow(ex, ey, 120, 0.3, '255,255,255');
    for (let i = 0; i < 14; i++) { const a = s.ang + rand(-s.arc / 2, s.arc / 2), d = rand(30, s.range); kjDust(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 22, 0.8, Math.cos(a) * 320, Math.sin(a) * 320); }
    for (let i = 0; i < 8; i++) rkChunk(ex, ey, s.ang + rand(-0.6, 0.6), rand(200, 380), '#57534e');
    kjCracks(s.x + Math.cos(s.ang) * 40, s.y + Math.sin(s.ang) * 40, 10, s.range * 0.6, 7, 1.5, DK_G);
    if (own) { dkSparkAround(own, 8, 30); rfx({ k: 'dkarm', x: own.x, y: own.y, life: 1.2, a: s.ang, Q: own }); }
    game.shake = Math.max(game.shake, 9);
  }
  // cono de presión con rayas de viento que salen disparadas
  const p = rkOut(Math.min(1, f * 2.5)), R = s.range * (0.2 + 0.85 * p), al = 1 - f;
  g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 10, x, y, R); gr.addColorStop(0, `rgba(${DK_G},${0.35 * al})`); gr.addColorStop(0.7, `rgba(${DK_L},${0.2 * al})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, s.ang - s.arc / 2, s.ang + s.arc / 2); g.closePath(); g.fill();
  g.strokeStyle = '#fff'; g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = s.ang + (srnd(i, 3) - 0.5) * s.arc, d0 = R * (0.3 + 0.5 * srnd(i, 4)), d1 = d0 + 40 + 60 * srnd(i, 5); g.globalAlpha = al * 0.8; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); g.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); g.stroke(); }
  g.globalAlpha = al; g.lineWidth = 4; g.strokeStyle = `rgb(${DK_L})`; g.beginPath(); g.arc(x, y, R, s.ang - s.arc / 2, s.ang + s.arc / 2); g.stroke();
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- Smash de aire (C): DELAWARE SMASH
function dkFrente(g, b, ox, oy, x, y) {   // tramo de un frente de aire a presión centrado en quien lo lanza: canto blanco, cuerpo turquesa y jirones que se quedan atrás
  const d = Math.max(24, Math.hypot(x - ox, y - oy)), a = Math.atan2(y - oy, x - ox), v = clamp(1.25 - d / 760, 0.25, 1), gr = Math.min(d * 0.7, 74);
  const G = g.createRadialGradient(ox, oy, d - gr, ox, oy, d + 5); G.addColorStop(0, 'rgba(45,212,191,0)'); G.addColorStop(0.62, 'rgba(60,220,200,.3)'); G.addColorStop(0.86, 'rgba(150,250,232,.72)'); G.addColorStop(0.94, 'rgba(255,255,255,1)'); G.addColorStop(1, 'rgba(255,255,255,0)');
  g.save(); g.globalAlpha = 0.16 * v; g.fillStyle = '#04302c'; g.beginPath(); g.arc(ox, oy + 7, d, a - 0.12, a + 0.12); g.arc(ox, oy + 7, d - gr * 0.5, a + 0.12, a - 0.12, true); g.fill();
  g.globalCompositeOperation = 'lighter'; g.fillStyle = G; for (const [w, k] of [[0.19, 0.3], [0.15, 0.4], [0.105, 0.62]]) { g.globalAlpha = k * v; g.beginPath(); g.arc(ox, oy, d + 5, a - w, a + w); g.arc(ox, oy, d - gr, a + w, a - w, true); g.fill(); }
  if (OPT.fx !== 'bajo') { g.fillStyle = '#d9fff6'; for (let i = 0; i < 7; i++) { const q = a + (srnd(i, 4601 + Math.round(a * 50)) - 0.5) * 0.3, r1 = d - 4 - srnd(i, 4602) * 26, l = 26 + 46 * srnd(i, 4603), w = 1.6, c = Math.cos(q), s = Math.sin(q); g.globalAlpha = 0.6 * v; g.beginPath(); g.moveTo(ox + c * r1, oy + s * r1); g.lineTo(ox + c * (r1 - 8) - s * w, oy + s * (r1 - 8) + c * w); g.lineTo(ox + c * (r1 - l), oy + s * (r1 - l)); g.lineTo(ox + c * (r1 - 8) + s * w, oy + s * (r1 - 8) - c * w); g.fill(); } }
  g.restore();
}
function dkFlickFx(Q) { dkWord(Q.x, Q.y + 66, '¡DELAWARE SMASH!', false); dkSparkAround(Q, 5, 20); rkGlow(Q.x + Math.cos(Q.angle) * 20, Q.y + Math.sin(Q.angle) * 20, 50, 0.2, DK_G); rkRing(Q.x, Q.y, 10, 70, 0.3, 4, DK_L, 0); }

// ---------------------------------------------------------------- Golpe definitivo (ulti): carga con rayos y golpe con todo el cuerpo
function dkUltFx(Q, cx, cy) {
  const W = Q.windup && Q.windup.kind === 'prodigio' ? Q.windup : null, st = Q._dk || (Q._dk = {}), g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (W) {
    const p = 1 - W.t / W.total; if (!st.w) { st.w = true; dkWord(Q.x, Q.y - 60, 'ONE FOR ALL… 100 %', false); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + p * 0.6; g.drawImage(rkGlowSpr(DK_G), x - 40 - p * 50, y - 40 - p * 50, 80 + p * 100, 80 + p * 100); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (Math.random() < 0.4 + p * 0.6) dkSparkAround(Q, 2, 20 + p * 40);
    if (Math.random() < p * 0.5) kjDust(Q.x + rand(-80, 80), Q.y + rand(-80, 80), 14, 0.4, (Q.x - (Q.x + rand(-80, 80))) * 2, 0);
    game.shake = Math.max(game.shake, p * 4);
  } else if (st.w) { st.w = false; }
}
function dkSmashZone(z) {   // al nacer la zona del golpe definitivo
  if (z._dk2) return; z._dk2 = true; const a = z.ang !== undefined ? z.ang : (P ? P.angle : 0);
  dkWord(z.x + Math.cos(a) * 120, z.y + Math.sin(a) * 120 - 60, '¡UNITED STATES OF SMASH!', true);
  rkGlow(z.x, z.y, 200, 0.4, DK_G); rkRing(z.x, z.y, 20, (z.range || 300) * 1.2, 0.7, 14, DK_L, 8);
  for (let i = 0; i < 24; i++) { const b = a + rand(-0.9, 0.9), d = rand(40, z.range || 300); kjDust(z.x + Math.cos(b) * d, z.y + Math.sin(b) * d, 28, 1, Math.cos(b) * 380, Math.sin(b) * 380); }
  for (let i = 0; i < 16; i++) rkChunk(z.x + Math.cos(a) * 80, z.y + Math.sin(a) * 80, a + rand(-0.7, 0.7), rand(250, 450), '#57534e');
  kjCracks(z.x, z.y, 20, (z.range || 300) * 0.8, 12, 2.5, DK_G); game.shake = Math.max(game.shake, 16);
}

// ---------------------------------------------------------------- capas
function drawDekuGround(cx, cy) {
  for (const z of zones) if (z.type === 'dekuSmash') dkSmashZone(z);
  for (const Q of players) if (!Q.dead && Q.c.id === 'prodigio') { dkCowl(Q); dkUltFx(Q, cx, cy); }
}
function drawDekuAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'dkword') { const s = rkBack(Math.min(1, f * 5)), x = o.x - cx, y = o.y - cy - f * 10; g.save(); g.translate(x, y); g.rotate(-0.06); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.7) / 0.3); g.font = `900 italic ${o.big ? 24 : 15}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = o.big ? 7 : 5; g.strokeStyle = '#052e16'; g.strokeText(o.w, 0, 0); g.fillStyle = o.big ? '#bbf7d0' : '#dcfce7'; g.fillText(o.w, 0, 0); g.restore(); }
    else if (o.k === 'dkarm' && o.Q) {   // el brazo se resiente: grietas rojas que brillan y se apagan
      const Q = o.Q, hx = Q.x - cx + Math.cos(o.a + 0.6) * Q.r * 0.9, hy = Q.y - cy + Math.sin(o.a + 0.6) * Q.r * 0.9; g.globalAlpha = (1 - f) * (0.6 + 0.4 * Math.sin(o.t * 20)); g.strokeStyle = '#dc2626'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(hx - 5, hy - 3); g.lineTo(hx, hy + 1); g.lineTo(hx - 2, hy + 5); g.moveTo(hx, hy + 1); g.lineTo(hx + 5, hy - 1); g.stroke();
    }
  }
  g.globalAlpha = 1;
}
