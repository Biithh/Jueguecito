'use strict';
// =============================================================== Duo (Duolingo): tarjetas, «¡Es hora de tu lección!», notificaciones, racha y Duo furioso
// Estética: la app. Verde búho, botones con canto (relieve abajo), el «✓» de respuesta correcta, notificaciones
// blancas con el globo rojo, la llama naranja de la racha y, en la ulti, el Duo que te persigue: oscuridad roja,
// ojos encendidos, plumas y mobs aterrados. Solo visual (motor RFX de la Rockera); se lanza al dibujar a partir de lo
// que ya existe (balas 'lesson', el tajo 'shock' verde, P.streak, P.angryDuo), así que los invitados lo ven igual.

const DY_G = '88,204,2', DY_LIME = '137,226,25', DY_FIRE = '255,150,0', DY_RED = '255,75,75', DY_BLUE = '28,176,246';
const DY_WORDS = ['Hola', 'Hello', 'Bonjour', 'Ciao', 'Hallo', 'Olá', 'Hej', 'Salut'];
const DY_NOTIF = ['¡Es hora de tu lección!', '¿5 minutitos?', 'Te echo de menos…', '¡Tu racha corre peligro!', '¿Practicamos?'];
let dyWordN = 0;
const dyIsDuo = Q => Q && Q.c && Q.c.id === 'duo';
function dyRR(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

// ---------------------------------------------------------------- piezas dibujadas (búho, llama, notificación)
function dyOwl(g, x, y, s, mad) {   // cara del búho en pequeño (icono de la app)
  hcirc(x, y, s, '#58cc02', '#3c8d00', 1);
  for (const k of [-1, 1]) { hcirc(x + k * s * 0.38, y - s * 0.1, s * 0.36, '#fff'); hcirc(x + k * s * 0.32, y - s * 0.06, s * 0.17, mad ? '#ef4444' : '#111'); }
  hpoly([[x - s * 0.2, y + s * 0.25], [x + s * 0.2, y + s * 0.25], [x, y + s * 0.55]], '#ffc800');
  if (mad) { g.strokeStyle = '#111'; g.lineWidth = Math.max(1, s * 0.18); g.beginPath(); g.moveTo(x - s * 0.75, y - s * 0.6); g.lineTo(x - s * 0.1, y - s * 0.3); g.moveTo(x + s * 0.75, y - s * 0.6); g.lineTo(x + s * 0.1, y - s * 0.3); g.stroke(); }
}
function dyFlame(g, x, y, s, t, a, cold) {   // llama de la racha (gota con dos capas que tiembla)
  g.globalAlpha = a * 0.5; g.drawImage(rkGlowSpr(cold ? DY_BLUE : DY_FIRE), x - s * 1.7, y - s * 1.9, s * 3.4, s * 3.4); if (efLengua(g, cold ? 'azul' : 'fuego', x, y + s * 0.7, s * 2.6, -Math.PI / 2, t, a)) { g.globalAlpha = 1; return; }
  const w = Math.sin(t * 13) * 0.08, w2 = Math.sin(t * 17 + 1) * 0.1;
  const drop = (sc, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s * sc * (1.25 + w2)); g.bezierCurveTo(x + s * sc * (0.75 + w), y - s * sc * 0.45, x + s * sc * 0.75, y + s * sc * 0.55, x, y + s * sc * 0.6); g.bezierCurveTo(x - s * sc * 0.75, y + s * sc * 0.55, x - s * sc * (0.75 - w), y - s * sc * 0.45, x, y - s * sc * (1.25 + w2)); g.fill(); };
  g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(cold ? DY_BLUE : DY_FIRE), x - s * 1.8, y - s * 2, s * 3.6, s * 3.6); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; drop(1.08, 'rgba(0,0,0,.45)');
  drop(1, cold ? '#1cb0f6' : '#ff9600'); drop(0.62, cold ? '#a5e7ff' : '#ffc800'); drop(0.3, '#fff7d6');
  g.globalAlpha = 1;
}
function dyNotifCard(g, x, y, w, txt, a, red) {   // notificación del móvil: tarjeta blanca, icono del búho y globo rojo
  const h = 20; g.globalAlpha = a * 0.35; g.fillStyle = '#000'; dyRR(g, x - w / 2 + 2, y - h / 2 + 3, w, h, 6); g.fill();
  g.globalAlpha = a; g.fillStyle = red ? '#ffe4e4' : '#fff'; dyRR(g, x - w / 2, y - h / 2, w, h, 6); g.fill(); g.strokeStyle = red ? '#ff4b4b' : '#d7d7d7'; g.lineWidth = 1.5; g.stroke();
  dyOwl(g, x - w / 2 + 11, y, 7, red);
  g.fillStyle = red ? '#b91c1c' : '#3c3c3c'; g.font = '800 9px Segoe UI, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, x - w / 2 + 21, y + 0.5);
  hcirc(x + w / 2 - 1, y - h / 2 + 1, 5.5, '#ff4b4b', '#fff', 1.5); g.fillStyle = '#fff'; g.font = '900 7px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText('1', x + w / 2 - 1, y - h / 2 + 1.5);
  g.textBaseline = 'alphabetic'; g.globalAlpha = 1;
}
function dyFeathers(x, y, n, a0, spread, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = (sp || 160) * rand(0.4, 1.1); rfx({ k: 'dyfeather', x, y, z: rand(4, 14), vz: rand(20, 60), vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.08, life: rand(0.9, 1.5), rot: Math.random() * TAU, vr: rand(-6, 6), ph: Math.random() * TAU, dark: Math.random() < 0.4 }); } }
function dyPaper(x, y, n, a0) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 + rand(-1.1, 1.1), v = rand(80, 200); rfx({ k: 'dypaper', x, y, z: 8, vz: rand(90, 180), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.5, 0.8), rot: Math.random() * TAU, vr: rand(-14, 14), green: Math.random() < 0.35 }); } }

// ---------------------------------------------------------------- balas: tarjeta de vocabulario y notificación push (C)
function drawDuoCard(b, x, y, a) {
  const g = ctx, push = b.homing || b.dyPush; if (b._dyw === undefined) b._dyw = dyWordN++ % DY_WORDS.length;
  const sp = Math.hypot(b.vx || 0, b.vy || 0) || 1, ux = (b.vx || 0) / sp, uy = (b.vy || 0) / sp;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45;   // estela verde
  g.translate(x, y); g.rotate(Math.atan2(uy, ux)); g.drawImage(rkGlowSpr(push ? DY_RED : DY_G), -34, -9, 40, 18); g.restore();
  if (push && !b._dyN) { b._dyN = true; const o = b.o || P; if (o && (!o._dyBz || game.t - o._dyBz > 0.3)) { o._dyBz = game.t; rkGlow(o.x, o.y, 60, 0.25, DY_RED); rkRing(o.x, o.y, o.r, o.r + 30, 0.35, 3, DY_RED, 0); rfx({ k: 'dybuzz', x: o.x, y: o.y, life: 0.5, o }); } }
  if (push && Math.random() < 0.35) rkSparks(b.x, b.y, 1, 60, DY_RED);
  if (push) {   // notificación que persigue: tarjeta con el búho y el globo «1» que late
    g.save(); g.translate(x, y); g.rotate(Math.sin(game.t * 9 + b._dyw) * 0.12); g.scale(1.35, 1.35); dyNotifCard(g, 0, 0, 46, DY_WORDS[b._dyw], 1, false);
    const p = 1 + 0.25 * Math.max(0, Math.sin(game.t * 14)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(DY_RED), 22 - 9 * p, -10 - 9 * p, 18 * p, 18 * p); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return;
  }
  const flip = Math.cos(game.t * 16 + b._dyw * 1.7);   // la tarjeta gira sobre sí misma como un naipe lanzado
  g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux) * 0.25 + Math.sin(game.t * 7 + b._dyw) * 0.25); g.scale(0.35 + 0.65 * Math.abs(flip), 1);
  g.fillStyle = 'rgba(0,0,0,.35)'; dyRR(g, -11, -6, 24, 17, 4); g.fill();
  g.fillStyle = '#3c8d00'; dyRR(g, -12, -7, 24, 17, 4); g.fill();   // canto verde (relieve de botón de la app)
  g.fillStyle = flip > -0.35 ? '#fff' : '#58cc02'; dyRR(g, -12, -9, 24, 15, 4); g.fill(); g.strokeStyle = '#3c8d00'; g.lineWidth = 1.2; g.stroke();
  if (flip > -0.35) { g.fillStyle = '#3c3c3c'; g.font = '800 7.5px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(DY_WORDS[b._dyw], 0, -1.5); g.textBaseline = 'alphabetic'; }
  else { dyOwl(g, 0, -1.5, 5, false); }
  g.restore();
}
function dyHit(b, e) {   // respuesta correcta: «✓» verde que salta, papelitos y un aro; la notificación estalla en rojo
  const a = Math.atan2(b.vy, b.vx);
  if (b.homing) {
    rkGlow(e.x, e.y, 46, 0.18, DY_RED); rkRing(e.x, e.y, 4, 34, 0.3, 4, DY_RED, 0); rkSparks(e.x, e.y, 6, 260, DY_RED, a, 1);
    rfx({ k: 'dybadge', x: e.x - e.r * 0.7, y: e.y - e.r * 0.3, life: 0.75 }); rfx({ k: 'dybell', x: e.x, y: e.y, e, life: 0.8 }); dyPaper(e.x, e.y, 4, a); game.shake = Math.max(game.shake, 2.5); return;
  }
  rkGlow(e.x, e.y, 32, 0.14, DY_G); rkRing(e.x, e.y, 3, e.r + 14, 0.22, 3, DY_LIME, 0); rkSparks(e.x, e.y, 3, 220, DY_LIME, a, 0.8); dyPaper(e.x, e.y, 3, a);
  rfx({ k: 'dycheck', x: e.x - e.r * 0.6 + rand(-4, 4), y: e.y - e.r * 0.3, life: 0.6, s: rand(1.15, 1.35) });
}

// ---------------------------------------------------------------- «¡Es hora de tu lección!»: grito con ondas de altavoz, notificaciones y campanas
function dyYellFx(s, x, y, f) {
  const g = ctx, R = s.range, a = s.ang, half = s.arc / 2;
  if (!s._dy) {
    s._dy = true; game.shake = Math.max(game.shake, 6);
    rkGlow(s.x + Math.cos(a) * 20, s.y + Math.sin(a) * 20, 90, 0.3, DY_G);
    for (let w = 0; w < 4; w++) { const o = rfx({ k: 'dywave', x: s.x, y: s.y, a, half, R, life: 0.6 }); o.t = -w * 0.09; }
    for (let i = 0; i < 2; i++) { const o = rfx({ k: 'dynotif', x: s.x, y: s.y, a: a + (i ? 1 : -1) * (half + 0.42), d: R * 0.36, life: 0.75, txt: DY_NOTIF[(i + Math.floor(game.t)) % DY_NOTIF.length] }); o.t = -i * 0.12; }   // a los lados del grito, sin tapar a los que lo oyen
    for (let i = 0; i < 4; i++) rfx({ k: 'dyexcl', x: s.x, y: s.y, a: a + (i % 2 ? 1 : -1) * rand(half * 0.6, half * 1.05), d: R * rand(0.55, 0.95), life: 0.8, s: rand(0.8, 1.3) });
    for (const e of enemies) {   // los que oyen el grito: campanita que suena sobre la cabeza mientras están parados
      if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > half + 0.1) continue;
      rfx({ k: 'dybell', x: e.x, y: e.y, e, life: Math.max(0.6, Math.min(4, e.stun || 2)) }); rkRing(e.x, e.y, e.r, e.r + 18, 0.3, 3, DY_LIME, 0);
    }
  }
  // en la boca: abanico de luz que se abre y se apaga (el resto lo dibujan las ondas)
  const k = 1 - f; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k;
  const gr = g.createRadialGradient(x, y, 0, x, y, 90); gr.addColorStop(0, `rgba(${DY_LIME},.9)`); gr.addColorStop(1, `rgba(${DY_G},0)`); g.fillStyle = gr;
  g.beginPath(); g.moveTo(x, y); g.arc(x, y, 90, a - half, a + half); g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- racha (pasiva): llama que crece, se celebra y se apaga
function dyStreakFx(Q, cx, cy) {
  const st = Q._dy || (Q._dy = { s: Q.streak || 0, fr: Q.streakFreeze || 0, pop: 0, ang: 0 }), n = Q.streak || 0, t = game.t;
  const hx = Q.x - Q.r * 0.95, hy = Q.y - Q.r * 1.05;   // la llama va por encima, a la izquierda de la ficha
  if (n > st.s) { st.pop = t; if (Math.floor(n / 25) > Math.floor(st.s / 25)) dyMilestone(Q, n); }
  else if (n < st.s && (Q.streakFreeze || 0) >= st.fr) { if (st.s >= 3) dyLoseFx(Q, hx, hy, st.s); }
  if ((Q.streakFreeze || 0) < st.fr && n >= st.s) { rkRing(hx, hy, 4, 40, 0.5, 4, DY_BLUE, 0); rkSparks(hx, hy, 8, 180, '186,230,253'); rfx({ k: 'dyice', x: hx, y: hy, life: 0.7 }); }   // protector de racha: hielo azul
  st.s = n; st.fr = Q.streakFreeze || 0;
  if (n <= 0) return;
  const g = ctx, x = hx - cx, y = hy - cy, grow = Math.min(1, n / 60), p = t - st.pop, bump = p < 0.25 ? Math.sin(p / 0.25 * Math.PI) * 0.35 : 0;
  dyFlame(g, x, y, 6 + grow * 6 + bump * 6, t, 0.95, false);
  g.font = '900 10px Segoe UI, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#3a1d00'; g.strokeText(n, x + 7 + grow * 5, y + 3); g.fillStyle = '#ffc800'; g.fillText(n, x + 7 + grow * 5, y + 3); g.textBaseline = 'alphabetic';
  if (n >= 25 && Math.random() < 0.15) rfx({ k: 'dyember', x: hx + rand(-4, 4), y: hy, vx: rand(-15, 15), vy: rand(-50, -25), life: rand(0.5, 0.9) });
}
function dyMilestone(Q, n) {   // ¡racha de 25, 50…!: la llama estalla hacia arriba con brasas y un aro dorado
  rkGlow(Q.x, Q.y, 150, 0.45, DY_FIRE); rkRing(Q.x, Q.y, 10, 120, 0.6, 7, '255,200,0', 4); rkRing(Q.x, Q.y, 10, 80, 0.45, 4, '255,255,255', 0);
  for (let i = 0; i < 14; i++) rfx({ k: 'dyember', x: Q.x + rand(-14, 14), y: Q.y + rand(-14, 14), vx: rand(-90, 90), vy: rand(-170, -60), life: rand(0.7, 1.2) });
  rfx({ k: 'dybigflame', x: Q.x, y: Q.y - Q.r * 1.4, life: 1.2, n }); game.shake = Math.max(game.shake, 5);
}
function dyLoseFx(Q, x, y, lost) {   // racha perdida: humo, la llama se apaga y un corazón que se parte
  for (let i = 0; i < 4; i++) rkSmoke(x + rand(-5, 5), y + rand(-5, 5), rand(12, 20), rand(0.6, 1), 30);
  rfx({ k: 'dyheart', x: Q.x, y: Q.y - Q.r - 20, life: 1.1, big: lost >= 20 });
  rkRing(Q.x, Q.y, 6, 60, 0.4, 4, DY_RED, 0);
}

// ---------------------------------------------------------------- «Duo furioso» (ulti): oscuridad roja, ojos encendidos, picotazos y mobs aterrados
function dyAngry(Q) { return dyIsDuo(Q) && !Q.dead && Q.angryDuo > 0; }
function dyAnyAngry() { for (const Q of players) if (dyAngry(Q)) return true; return false; }
const dySombraSpr = () => efEstHoja('dysombra', 460, (q, H) => {   // cabeza de búho hecha de sombra: plumas en capas, penachos, discos de los ojos hundidos, ceño y pico
  const u = H / 115, P = (n, R, w, h, c, a0, a1, sd) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n + (srnd(i, sd) - 0.5) * 0.12, r = R * (0.95 + 0.1 * srnd(i, sd + 1)); q.save(); q.translate(Math.cos(a) * r * u, Math.sin(a) * r * 0.94 * u); q.rotate(a); q.beginPath(); q.moveTo(-h * 0.5 * u, -w * u); q.quadraticCurveTo(h * 0.35 * u, -w * u, h * u, 0); q.quadraticCurveTo(h * 0.35 * u, w * u, -h * 0.5 * u, w * u); q.closePath(); q.fillStyle = c; q.fill(); q.strokeStyle = 'rgba(255,70,60,.16)'; q.lineWidth = 0.9 * u; q.beginPath(); q.moveTo(-h * 0.2 * u, 0); q.lineTo(h * 0.86 * u, 0); q.stroke(); q.restore(); } };
  const G = q.createRadialGradient(0, 0, 30 * u, 0, 0, 112 * u); G.addColorStop(0, 'rgba(20,2,4,.85)'); G.addColorStop(0.6, 'rgba(26,3,6,.5)'); G.addColorStop(1, 'rgba(40,4,8,0)'); q.fillStyle = G; q.fillRect(-H, -H, H * 2, H * 2);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { q.save(); q.translate(s * (34 + i * 7) * u, (-46 + i * 7) * u); q.rotate(-Math.PI / 2 + s * (0.42 + i * 0.13)); q.beginPath(); q.moveTo(-10 * u, -9 * u); q.quadraticCurveTo(26 * u, -9 * u, (50 - i * 9) * u, 0); q.quadraticCurveTo(24 * u, 8 * u, -10 * u, 9 * u); q.closePath(); q.fillStyle = ['#1c0507', '#260709', '#30090b', '#3a0c0e'][i]; q.fill(); q.restore(); }   // penachos
  P(26, 66, 9.5, 20, '#1a0506', 0, TAU, 3721); P(23, 55, 9, 19, '#260809', 0.1, TAU + 0.1, 3723); P(18, 43, 8.5, 18, '#340b0d', 0, TAU, 3725); q.fillStyle = '#2a090b'; q.beginPath(); q.ellipse(0, 2 * u, 42 * u, 38 * u, 0, 0, TAU); q.fill();
  for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; q.save(); q.translate(s * 21 * u, -5 * u); q.rotate(a); q.fillStyle = i % 2 ? '#47110f' : '#3a0d0d'; q.beginPath(); q.moveTo(7 * u, -3.4 * u); q.quadraticCurveTo(20 * u, -3 * u, 25 * u, 0); q.quadraticCurveTo(20 * u, 3 * u, 7 * u, 3.4 * u); q.fill(); q.restore(); } const D = q.createRadialGradient(s * 21 * u, -5 * u, 2, s * 21 * u, -5 * u, 17 * u); D.addColorStop(0, '#050001'); D.addColorStop(0.75, '#0c0203'); D.addColorStop(1, 'rgba(12,2,3,0)'); q.fillStyle = D; q.beginPath(); q.arc(s * 21 * u, -5 * u, 17 * u, 0, TAU); q.fill(); }
  q.fillStyle = '#160304'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(0, 2 * u); q.quadraticCurveTo(s * 16 * u, -22 * u, s * 52 * u, -34 * u); q.quadraticCurveTo(s * 26 * u, -36 * u, 0, -18 * u); q.closePath(); q.fill(); }   // ceño
  const B = q.createLinearGradient(-8 * u, 8 * u, 9 * u, 26 * u); B.addColorStop(0, '#a4502a'); B.addColorStop(1, '#3c1208'); q.fillStyle = B; q.beginPath(); q.moveTo(-9 * u, 8 * u); q.quadraticCurveTo(0, 1 * u, 9 * u, 8 * u); q.quadraticCurveTo(7 * u, 22 * u, 0, 31 * u); q.quadraticCurveTo(-7 * u, 22 * u, -9 * u, 8 * u); q.fill();
});
function dySombra(g, x, y, S, k, t) {   // el búho de sombra que se cierne detrás: alas que se alzan despacio, cuerpo de plumas y ojos encendidos bajo el ceño
  const z = S / 56, b = 0.5 + 0.5 * Math.sin(t * 1.9); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(x, y);
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(-0.42 - 0.22 * b); efAla(g, 26 * z, 4 * z, 1, 0.68 * z, 0.55 + 0.45 * b, '#3a0c10', 0.8 * k, '#7a1418'); g.restore(); }
  g.globalAlpha = 0.84 * k; const R = 78 * z * (1 + 0.02 * b); g.drawImage(dySombraSpr(), -R, -R, R * 2, R * 2); g.globalCompositeOperation = 'lighter';
  const pa = Math.sin(t * 1.7) > 0.96 ? 0.12 : 1, e = R / 115; for (const s of [-1, 1]) { const X = s * 21 * e, Y = -5 * e, h = 11 * e; g.globalAlpha = 0.95 * k; g.drawImage(rkGlowSpr(DY_RED), X - h * 2.6, Y - h * 2.6 * pa, h * 5.2, h * 5.2 * pa); g.save(); g.beginPath(); g.moveTo(X - s * h * 1.5, Y + h * 0.3); g.lineTo(X + s * h * 1.7, Y - h * 1.15); g.lineTo(X + s * h * 1.7, Y + h * 2); g.lineTo(X - s * h * 1.5, Y + h * 2); g.closePath(); g.clip(); const q = g.createRadialGradient(X, Y, 0, X, Y, h); q.addColorStop(0, '#fff3d8'); q.addColorStop(0.35, '#ff7a4a'); q.addColorStop(1, '#d3121c'); g.fillStyle = q; g.globalCompositeOperation = 'source-over'; g.beginPath(); g.ellipse(X, Y, h, h * pa, 0, 0, TAU); g.fill(); g.fillStyle = '#1a0204'; g.beginPath(); g.ellipse(X, Y, h * 0.24, h * 0.72 * pa, 0, 0, TAU); g.fill(); g.restore(); g.globalCompositeOperation = 'lighter'; }
  g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function dyRageFx(Q, cx, cy) {
  const st = Q._dy || (Q._dy = { s: 0, fr: 0, pop: 0, ang: 0 }), on = dyAngry(Q), t = game.t, g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (on && !st.ang) {   // arranque: estallido de plumas y una tormenta de notificaciones rojas
    st.ang = t; game.shake = Math.max(game.shake, 12); game.flash = Math.max(game.flash || 0, 0.25);
    rkGlow(Q.x, Q.y, 260, 0.5, DY_RED); rkRing(Q.x, Q.y, 10, 420, 0.8, 12, DY_RED, 8); rkRing(Q.x, Q.y, 10, 260, 0.55, 6, '255,255,255', 0);
    dyFeathers(Q.x, Q.y, 22, undefined, 0, 320);
    for (let i = 0; i < 6; i++) { const o = rfx({ k: 'dynotif', x: Q.x, y: Q.y, a: -0.42 + i / 5 * (Math.PI + 0.84), d: rand(165, 225), life: 1.3, txt: DY_NOTIF[i % DY_NOTIF.length], red: true }); o.t = -i * 0.04; }
  }
  if (!on) { if (st.ang) st.ang = 0; return; }
  const k = Math.min(1, (t - st.ang) / 0.35) * Math.min(1, Q.angryDuo / 0.5), R = 600;
  g.globalAlpha = 0.5 * k; g.drawImage(rkPoolSpr(), x - 120, y - 120, 240, 240);   // charco de sombra bajo los pies
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.55 * k; { const r = 150 + Math.sin(t * 5) * 8, q = cdSoft('60,6,10'); g.globalCompositeOperation = 'source-over'; g.drawImage(q, x - r, y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * k; g.drawImage(rkGlowSpr(DY_RED), x - 70, y - 70, 140, 140);
  g.globalAlpha = 0.18 * k * (0.7 + 0.3 * Math.sin(t * 8)); g.strokeStyle = `rgb(${DY_RED})`; g.lineWidth = 3; g.setLineDash([14, 12]); g.lineDashOffset = -t * 60; efCirc(g, x, y, R * (0.98 + 0.02 * Math.sin(t * 3))); g.setLineDash([]);   // hasta dónde llega el miedo
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.12) { const fa = Math.random() * TAU; dyFeathers(Q.x + Math.cos(fa) * Q.r, Q.y + Math.sin(fa) * Q.r, 1, fa, 0.3, 160); }
  // la sombra gigante del búho que se cierne detrás de él, con los ojos encendidos (el «Duo que te vigila»)
  const ba = (Q.angle || 0) + Math.PI, bx = x + Math.cos(ba) * 172, by = y + Math.sin(ba) * 172 - 10, S = 68 * (0.7 + 0.3 * rkBack(k)) + Math.sin(t * 2) * 2;
  dySombra(g, bx, by, S, k, t);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function dyRageAir(Q, cx, cy) {   // por encima: ojos rojos que dejan estela, venas de enfado y picotazos
  if (!dyAngry(Q)) return; const g = ctx, t = game.t, a = Q.angle || 0, ca = Math.cos(a), sa = Math.sin(a), r = Q.r;
  g.globalCompositeOperation = 'lighter';
  for (const k of [-1, 1]) { const ex = Q.x + ca * r * 0.45 - sa * k * r * 0.35 - cx, ey = Q.y + sa * r * 0.45 + ca * k * r * 0.35 - cy; g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(DY_RED), ex - 9, ey - 9, 18, 18); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.6) for (const k of [-1, 1]) rfx({ k: 'dyeye', x: Q.x + ca * r * 0.45 - sa * k * r * 0.35, y: Q.y + sa * r * 0.45 + ca * k * r * 0.35, life: 0.35 });
  const vx = Q.x - cx + r * 0.7, vy = Q.y - cy - r * 1.1, vs = 5 + Math.sin(t * 12) * 1.2;   // vena de enfado (💢) que late
  g.strokeStyle = '#ff4b4b'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2 + Math.PI / 4, px = vx + Math.cos(b) * vs, py = vy + Math.sin(b) * vs; g.moveTo(px + Math.cos(b + 2.2) * vs * 0.6, py + Math.sin(b + 2.2) * vs * 0.6); g.quadraticCurveTo(px, py, px + Math.cos(b - 2.2) * vs * 0.6, py + Math.sin(b - 2.2) * vs * 0.6); }
  g.stroke();
  for (const e of enemies) {   // picotazos: cuando el anfitrión cobra el daño de contacto
    if (e.dead || e.duoCd === undefined || e._dyPk === e.duoCd) continue; e._dyPk = e.duoCd; const pa = Math.atan2(e.y - Q.y, e.x - Q.x);
    rfx({ k: 'dypeck', x: e.x, y: e.y, a: pa, life: 0.3 }); rkGlow(e.x, e.y, 40, 0.15, DY_RED); dyFeathers(e.x, e.y, 2, pa, 0.8, 120); rkSparks(e.x, e.y, 4, 240, DY_RED, pa, 0.7); game.shake = Math.max(game.shake, 2.5);
  }
}
function drawDuoFear(e, x, y, r) {   // mob aterrado por Duo: pálido, tiembla, sudor y «!»
  const g = ctx, t = game.t, j = Math.sin(t * 60 + e.x) * 1.4;
  g.save(); g.globalAlpha = 0.85; { const q = r * 1.45; g.drawImage(cdSoft('236,242,250'), x + j - q, y - q, q * 2, q * 2); } g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; for (const k of [-1, 1]) { efCurvo(g, x, y, r + 4, (k > 0 ? 0 : Math.PI) - 0.5, (k > 0 ? 0 : Math.PI) + 0.5); }   // líneas de temblor
  for (let i = 0; i < 2; i++) { const p = (t * 1.6 + i * 0.5 + e.x * 0.01) % 1, sx = x + (i ? 1 : -1) * r * 0.7, sy = y - r * 0.4 + p * r * 1.2; g.globalAlpha = 1 - p; g.fillStyle = '#7dd3fc'; g.beginPath(); g.moveTo(sx, sy - 4); g.quadraticCurveTo(sx + 3, sy + 1, sx, sy + 2.5); g.quadraticCurveTo(sx - 3, sy + 1, sx, sy - 4); g.fill(); }
  g.globalAlpha = 1; const by = y - r - 10 - Math.abs(Math.sin(t * 9 + e.x)) * 3; g.font = '900 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#450a0a'; g.strokeText('!', x, by); g.fillStyle = '#ff4b4b'; g.fillText('!', x, by);
  g.restore();
}

// ---------------------------------------------------------------- capas
function drawDuoGround(cx, cy) { for (const Q of players) if (dyIsDuo(Q) && !Q.dead) dyRageFx(Q, cx, cy); }
function drawDuoAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 100 || o.k.charCodeAt(1) !== 121) continue;   // solo las de Duo ('dy…')
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'dywave') {   // onda de altavoz: arco grueso verde con filo blanco y rayitas de vibración
      const r = o.R * rkOut(f), al = 1 - f; g.globalCompositeOperation = 'lighter';
      g.globalCompositeOperation = 'source-over'; efZarpa(g, x, y, r, o.a - o.half, o.a + o.half, 15 * al + 3, '#58cc02', 0.85 * al, '#e9ffc7'); efZarpa(g, x, y, r * 0.86, o.a - o.half * 0.8, o.a + o.half * 0.8, 6 * al + 1.5, '#a8f04a', 0.6 * al, '#ffffff');
    } else if (o.k === 'dynotif') {   // notificación que sale disparada y se queda un momento flotando
      const p = rkOut(Math.min(1, f * 2.2)), d = o.d * p, nx = x + Math.cos(o.a) * d, ny = y + Math.sin(o.a) * d - f * 14, sc = rkBack(Math.min(1, f * 3.5)), al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      g.save(); g.translate(nx, ny); g.scale(sc, sc); g.rotate(Math.sin(o.t * 30) * 0.05 * (1 - f)); g.font = '800 9px Segoe UI, sans-serif'; dyNotifCard(g, 0, 0, g.measureText(o.txt).width + 34, o.txt, al, o.red); g.restore();
    } else if (o.k === 'dyexcl') {
      const p = rkOut(f), nx = x + Math.cos(o.a) * o.d * p, ny = y + Math.sin(o.a) * o.d * p - f * 20; g.globalAlpha = 1 - f; g.font = `900 ${Math.round(16 * o.s)}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#1a3d00'; g.strokeText('!', nx, ny); g.fillStyle = '#89e219'; g.fillText('!', nx, ny);
    } else if (o.k === 'dybell') {   // campana que se balancea sobre el mob aturdido, con ondas de «ring»
      const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } const bx = e.x - cx, by = e.y - cy - e.r - 14, al = Math.min(1, o.t / 0.12, (o.life - o.t) / 0.25), sw = Math.sin(o.t * 22) * 0.45 * Math.max(0.3, 1 - o.t);
      g.save(); g.globalAlpha = al; g.translate(bx, by); g.rotate(sw);
      g.fillStyle = '#ffc800'; g.strokeStyle = '#8a5a00'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(-6, -7, 0, -7); g.quadraticCurveTo(6, -7, 6, 4); g.lineTo(7.5, 5.5); g.lineTo(-7.5, 5.5); g.closePath(); g.fill(); g.stroke();
      hcirc(0, 7, 1.8, '#8a5a00'); hcirc(-2, -3, 1.5, 'rgba(255,255,255,.7)'); g.restore();
      const rp = (o.t * 2.5) % 1; g.globalAlpha = al * (1 - rp) * 0.8; g.strokeStyle = '#ffe58a'; g.lineWidth = 1.5; for (const k of [-1, 1]) { efCurvo(g, bx, by, 8 + rp * 8, (k > 0 ? 0 : Math.PI) - 0.6, (k > 0 ? 0 : Math.PI) + 0.6); }
    } else if (o.k === 'dycheck') {   // «✓» de respuesta correcta en un círculo verde que salta
      const sc = rkBack(Math.min(1, f * 4)) * o.s, al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1, yy = y - f * 16;
      g.save(); g.translate(x, yy); g.scale(sc, sc); g.globalAlpha = al; hcirc(0, 1.5, 7, '#3c8d00'); hcirc(0, 0, 7, '#58cc02', '#fff', 1.5);
      g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-3.2, 0.2); g.lineTo(-0.8, 2.6); g.lineTo(3.4, -2.4); g.stroke(); g.restore();
    } else if (o.k === 'dybadge') {   // globo rojo que salta: los avisos seguidos en el mismo sitio se juntan en uno que cuenta
      const J = RFX.filter(q => q.k === 'dybadge' && Math.abs(q.x - o.x) < 34 && Math.abs(q.y - o.y) < 34); if (J[J.length - 1] !== o) continue; const cu = '+' + J.length;
      const sc = rkBack(Math.min(1, f * 4)), al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1; g.save(); g.translate(x, y - f * 18); g.scale(sc, sc); g.globalAlpha = al; hcirc(0, 0, 10, '#ff4b4b', '#fff', 2.2); g.fillStyle = '#fff'; g.font = '900 11px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cu, 0, 0.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (o.k === 'dypaper') { const yy = y - o.z; g.save(); g.translate(x, yy); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = o.green ? '#58cc02' : '#fff'; g.fillRect(-2.5, -1.5, 5, 3); g.restore(); }
    else if (o.k === 'dyfeather') {   // pluma verde que planea
      const xx = x + Math.sin(o.t * 5 + o.ph) * 6, yy = y - o.z; g.save(); g.translate(xx, yy); g.rotate(o.rot + Math.sin(o.t * 4 + o.ph) * 0.6); g.globalAlpha = Math.min(1, (1 - f) * 3);
      g.fillStyle = o.dark ? '#3c8d00' : '#58cc02'; g.beginPath(); g.ellipse(0, 0, 6, 2.4, 0, 0, TAU); g.fill(); g.strokeStyle = o.dark ? '#89e219' : '#2b6a00'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke(); g.restore();
    } else if (o.k === 'dyember') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(f < 0.4 ? '255,200,0' : DY_FIRE), x - 5, y - 5, 10, 10); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'dybigflame') {   // llama gigante de la racha con el número
      const sc = rkBack(Math.min(1, f * 3)), al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, yy = y - f * 26; dyFlame(g, x, yy, 18 * sc, game.t, al, false);
      g.globalAlpha = al; g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#3a1d00'; g.strokeText(o.n, x, yy + 32); g.fillStyle = '#ffc800'; g.fillText(o.n, x, yy + 32); g.globalAlpha = 1;
    } else if (o.k === 'dyheart') {   // corazón que se parte en dos y cae
      const s = o.big ? 1.4 : 1, sp = Math.max(0, f - 0.25) / 0.75, al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1;
      for (const k of [-1, 1]) { g.save(); g.translate(x + k * sp * 12, y + sp * sp * 30); g.rotate(k * sp * 0.6); g.scale(s, s); g.globalAlpha = al; g.fillStyle = '#ff4b4b'; g.strokeStyle = '#7f1d1d'; g.lineWidth = 1.5; g.beginPath();
        if (k < 0) { g.moveTo(0, 8); g.bezierCurveTo(-10, 1, -9, -8, -4.5, -8); g.bezierCurveTo(-2, -8, 0, -6, 0, -4); g.lineTo(-2, -1); g.lineTo(1, 2); g.closePath(); }
        else { g.moveTo(0, 8); g.lineTo(1, 2); g.lineTo(-2, -1); g.lineTo(0, -4); g.bezierCurveTo(0, -6, 2, -8, 4.5, -8); g.bezierCurveTo(9, -8, 10, 1, 0, 8); g.closePath(); }
        g.fill(); g.stroke(); g.restore(); }
    } else if (o.k === 'dyice') { const sc = rkBack(Math.min(1, f * 4)), al = 1 - f; g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = al * 0.85; hrect(-10, -10, 20, 20, 'rgba(186,230,253,.55)', '#e0f2fe', 2, 4); dyFlame(g, 0, 2, 5, game.t, al, true); g.restore(); }
    else if (o.k === 'dybuzz') {   // el móvil vibra: rayitas a los lados de Duo
      const Q = o.o || o, qx = Q.x - cx, qy = Q.y - cy, j = Math.sin(o.t * 80) * 2; g.globalAlpha = 1 - f; g.strokeStyle = '#ff4b4b'; g.lineWidth = 2; g.lineCap = 'round';
      for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const yy = qy - 8 + i * 8, xx = qx + k * (Q.r + 6 + i % 2 * 3) + j; g.beginPath(); g.moveTo(xx, yy - 3); g.lineTo(xx + k * 6, yy + 3); g.stroke(); }
    }
    else if (o.k === 'dyeye') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * (1 - f); g.drawImage(rkGlowSpr(DY_RED), x - 5, y - 5, 10, 10); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'dypeck') {   // tres marcas de picotazo
      g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 3 * (1 - f) + 1; g.lineCap = 'round'; const L = 14 + f * 6;
      for (let i = -1; i <= 1; i++) { const b = o.a + Math.PI / 2, ox = Math.cos(b) * i * 6, oy = Math.sin(b) * i * 6; efPua(g, x + ox - Math.cos(o.a) * L / 2, y + oy - Math.sin(o.a) * L / 2, x + ox + Math.cos(o.a) * L / 2, y + oy + Math.sin(o.a) * L / 2); }
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (const Q of players) if (dyIsDuo(Q) && !Q.dead) { dyRageAir(Q, cx, cy); dyStreakFx(Q, cx, cy); }
}
