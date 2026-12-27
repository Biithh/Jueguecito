'use strict';
// =============================================================== Brigitte (Overwatch): mangual, golpe de escudo, latigazo y «¡Reagrupaos!»
// Estética: ingeniera con armadura naranja y dorada. Mangual con cadena y bola de pinchos, chispas de metal, escudo
// grande por delante, curas de «Inspiración» en dorado y verde, y un estandarte al reagrupar. Solo visual (RFX y KFX).

const BR_OR = '249,115,22', BR_GOLD = '251,191,36', BR_HEAL = '134,239,172';
function brMace(g, x, y, s) { if (efPieza(g, 6, x, y, s * 3.5, game.t * 9)) return; g.fillStyle = '#57534e'; g.strokeStyle = '#1c1917'; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a - 0.25) * s, y + Math.sin(a - 0.25) * s); g.lineTo(x + Math.cos(a) * s * 1.55, y + Math.sin(a) * s * 1.55); g.lineTo(x + Math.cos(a + 0.25) * s, y + Math.sin(a + 0.25) * s); g.fill(); } const gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, 1, x, y, s); gr.addColorStop(0, '#d6d3d1'); gr.addColorStop(1, '#57534e'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.stroke(); }
function brChain(g, x0, y0, x1, y1) { if (efCadena(g, x0, y0, x1, y1, 7.5, game.t, 0.8, g.globalAlpha)) return; const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.floor(L / 7)); g.strokeStyle = '#a8a29e'; g.lineWidth = 1.6; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f; g.beginPath(); g.ellipse(x, y, 3, 1.8, Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? Math.PI / 2 : 0), 0, TAU); g.stroke(); } }
function brInspire(Q) {   // Inspiración: pulso de cura dorado y cruces verdes que suben
  rkRing(Q.x, Q.y, Q.r, Q.r + 40, 0.35, 3, BR_GOLD, 0);
  for (let i = 0; i < 3; i++) rfx({ k: 'brplus', x: Q.x + rand(-16, 16), y: Q.y + rand(-10, 10), life: 0.8, ph: Math.random() * TAU });
}

// ---------------------------------------------------------------- mangual: la bola recorre el arco con su cadena
function brFlailFx(s, x, y, f) {
  const g = ctx, own = s.o || P;
  if (!s._br) { s._br = true; let hit = false;
    for (const e of enemies) { if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r + 6) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue; hit = true; rkGlow(e.x, e.y, 40, 0.14, BR_OR); rkSparks(e.x, e.y, 5, 300, BR_GOLD, Math.atan2(dy, dx), 0.8); rkRing(e.x, e.y, e.r * 0.5, e.r + 18, 0.22, 4, '255,255,255', 0); }
    if (hit && own) brInspire(own); }
  const p = rkOut(Math.min(1, f * 2.2)), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, cur = s.flip > 0 ? a0 + (a1 - a0) * p : a1 - (a1 - a0) * p, R = s.range * 0.85;
  const mx = x + Math.cos(cur) * R, my = y + Math.sin(cur) * R, al = 1 - Math.max(0, (f - 0.5) / 0.5);
  g.globalAlpha = al; brChain(g, x + Math.cos(cur) * 12, y + Math.sin(cur) * 12, mx, my); brMace(g, mx, my, 10); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- golpe de escudo: escudo grande por delante durante la embestida
function brBashFx(Q, cx, cy) {
  const st = Q._br || (Q._br = {}), on = !!(Q.dash && Q.dash.charge);
  if (on) {
    const a = Math.atan2(Q.dash.vy, Q.dash.vx), g = ctx, x = Q.x - cx + Math.cos(a) * (Q.r + 6), y = Q.y - cy + Math.sin(a) * (Q.r + 6);
    if (!st.bash) { st.bash = { hit: new Set() }; rkGlow(Q.x, Q.y, 60, 0.2, BR_OR); }
    if (efPieza(g, 12, x - Math.cos(a) * 3, y - Math.sin(a) * 3, 62, a, 1, 0.6)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; g.drawImage(rkGlowSpr(BR_OR), x + Math.cos(a) * 12 - 24, y + Math.sin(a) * 12 - 24, 48, 48); g.restore(); } else {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#9a3412'; g.strokeStyle = `rgb(${BR_GOLD})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, 0, 7, 22, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = `rgb(${BR_GOLD})`; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(BR_OR), -20, -30, 40, 60); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (Math.random() < 0.6) kjDust(Q.x - Math.cos(a) * Q.r, Q.y - Math.sin(a) * Q.r, 12, 0.5, -Math.cos(a) * 80, -Math.sin(a) * 80);
    for (const e of enemies) { if (e.dead || st.bash.hit.has(e)) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < (Q.r + e.r + 16) ** 2) { st.bash.hit.add(e); jkPow(e.x, e.y, 24, 0.2); rkSparks(e.x, e.y, 6, 320, BR_GOLD, a, 0.8); game.shake = Math.max(game.shake, 4); } }
  } else if (st.bash) { st.bash = null; rkRing(Q.x, Q.y, 10, 90, 0.3, 6, BR_OR, 0); avStars(Q.x, Q.y, 4, 120); }
}

// ---------------------------------------------------------------- latigazo (C): la bola sale disparada con su cadena
function drawBrWhip() {}   // la bala no se dibuja: el mangual entero (ida, golpe y vuelta) es brLatigo
function brLatigo(g, o, cx, cy) {   // sale disparada hasta donde pega (o.L), rebota y la cadena la recoge de vuelta a la mano
  const Q = o.q || o, x = Q.x - cx + Math.cos(o.a + 0.7) * 20, y = Q.y - cy + Math.sin(o.a + 0.7) * 20, tx = o.x - cx + Math.cos(o.a) * o.L, ty = o.y - cy + Math.sin(o.a) * o.L, ida = o.L / 900, u = o.t < ida ? o.t / ida : o.t < ida + 0.07 ? 1 : 1 - Math.min(1, (o.t - ida - 0.07) / Math.max(0.05, o.life - ida - 0.07)) ** 1.7;
  const cv = o.t > ida ? Math.sin(Math.PI * u) * 34 : 0, mx = x + (tx - x) * u - Math.sin(o.a) * cv, my = y + (ty - y) * u + Math.cos(o.a) * cv, h = Math.atan2(ty - y, tx - x);
  g.save(); g.globalAlpha = 1; brChain(g, x, y, mx, my);
  if (o.t < ida + 0.04) { for (let i = 4; i > 0; i--) efPieza(g, 6, mx - Math.cos(h) * i * 15, my - Math.sin(h) * i * 15, 56 - i * 5, o.t * 24 - i * 0.5, 0.34 - i * 0.07, 0); efArco(g, mx - Math.cos(h) * 30, my - Math.sin(h) * 30, 50, 0.45, '#ffb35c', 0.85, h, 1.5); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (!efPieza(g, 6, mx, my, 56, o.t * 24)) brMace(g, mx, my, 14);
  if (o.hit && o.t > ida && o.t < ida + 0.2) efImpacto(g, tx, ty, o.a, '#ffb35c', (o.t - ida) / 0.2, 44, 3);
  g.restore();
}
const brFuera = Q => !!Q && (RFX.some(o => o.k === 'latigo' && o.q === Q) || slashes.some(s => s.style === 'blade' && s.o === Q && s.t < s.life * 0.9));   // ¿está la bola fuera de la mano?
function brWhipHit(b, e) { const o = RFX.find(o => o.k === 'latigo' && o.q === P && !o.hit); if (o) { o.hit = 1; o.L = Math.max(30, Math.hypot(e.x - o.x, e.y - o.y) - e.r * 0.5); } jkPow(e.x, e.y, 26, 0.22); rkSparks(e.x, e.y, 6, 320, BR_GOLD, Math.atan2(b.vy, b.vx), 0.7); kjDust(e.x, e.y, 16, 0.5, b.vx * 0.2, b.vy * 0.2); }

// ---------------------------------------------------------------- ¡Reagrupaos! (ulti): estandarte, aura dorada y armadura extra en el equipo
function brPendon(g, x, y, S, t, k) {   // estandarte plantado en (x, y): la tela se dibuja a tiras que ondean más cuanto más lejos del asta
  const im = artGet('fx-lanza'); if (!im) return; const N = im.naturalHeight, n = OPT.fx === 'bajo' ? 6 : 16, s = S * 1.3 / 2, X = x + s * 0.68, sube = 1 - (1 - k) ** 3, y0 = y - s * 0.92 * sube; g.save(); g.globalAlpha *= k; g.save(); g.globalAlpha *= 0.3; g.drawImage(cdSoft('0,0,0'), x - 4, y - 4, s * 1.5, s * 0.5); g.restore();
  const q0 = 0.2, a = q0 * N; g.drawImage(im, 11 * N, 0, a, N, X - s, y0 - s, s * 2 * q0 + 0.6, s * 2 * (0.4 + 0.6 * sube));
  for (let i = 0; i < n; i++) { const u = i / n, w = (1 - q0) / n, d = Math.sin(t * 7 - u * 5.2) * s * 0.1 * Math.min(1, u * 1.6 + 0.04), c = Math.cos(t * 7 - u * 5.2); g.drawImage(im, 11 * N + (q0 + i * w) * N, 0, w * N, N, X - s + (q0 + i * w) * s * 2 - u * s * 0.1, y0 - s + d, w * s * 2 + 0.7, s * 2 * (0.4 + 0.6 * sube) * (1 + 0.03 * c * u)); }
  g.restore();
}
function brRallyFx(Q, cx, cy, lay) {
  const st = Q._br || (Q._br = {}), on = Q.rally > 0, g = ctx, t = game.t;
  if (on && !st.rally) { st.rally = { t0: t }; rkGlow(Q.x, Q.y, 200, 0.4, BR_GOLD); rkRing(Q.x, Q.y, 20, 400, 0.7, 10, BR_GOLD, 6); for (let i = 0; i < 20; i++) rfx({ k: 'brspark', x: Q.x + rand(-40, 40), y: Q.y + rand(-40, 40), life: rand(0.8, 1.4), ph: Math.random() * TAU }); game.shake = Math.max(game.shake, 6); }
  if (!on && st.rally) st.rally = null;
  if (!on) return;
  const k = Math.min(1, (t - st.rally.t0) / 0.4) * Math.min(1, Q.rally / 0.5);
  for (const O of players) {
    if (O.dead || (O.x - Q.x) ** 2 + (O.y - Q.y) ** 2 > 400 * 400) continue; const x = O.x - cx, y = O.y - cy;
    if (lay === 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.3 + 0.1 * Math.sin(t * 5)) * k; g.drawImage(rkGlowSpr(BR_GOLD), x - 45, y - 45, 90, 90); g.globalCompositeOperation = 'source-over'; }
    else { g.globalAlpha = 1; for (let i = 0; i < 2; i++) efLuna(g, x, y, i * Math.PI + t * 1.6, O.r + 8, '#ffc93f', 0.3, 0.45 * k); }   // placas de armadura doradas
  }
  if (lay === 1) {   // estandarte que ondea sobre ella
    g.globalAlpha = 1; brPendon(g, Q.x - cx + 13, Q.y - cy - Q.r * 0.4, 76, t, k);
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function brHealArea(z, cx, cy) {   // al pegar: el alcance donde cura «Inspiración» (radio real, 300): una onda cálida y, al borde, un corro de pétalos de luz con cruces entre medias
  const g = ctx, f = z.t / z.life, x = z.x - cx, y = z.y - cy, R = z.r, k = f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85, oro = `rgb(${BR_GOLD})`, sana = `rgb(${BR_HEAL})`;
  const co = efEstHoja('brinsp', 640, (q, H) => { const r = H * 0.93, N = 12; for (let i = 0; i < N; i++) { const a = i * TAU / N, d = 0.185;
    for (const [w, c, al] of [[0.034, '#5a3204', 0.35], [0.024, oro, 0.95], [0.009, '#fffbe8', 1]]) { q.globalAlpha = al; q.fillStyle = c; q.beginPath(); for (let j = 0; j <= 16; j++) { const u = j / 16, b = a - d + 2 * d * u, h = H * w * Math.sin(Math.PI * u); q.lineTo(Math.cos(b) * (r + h), Math.sin(b) * (r + h)); } for (let j = 16; j >= 0; j--) { const u = j / 16, b = a - d + 2 * d * u, h = H * w * 0.7 * Math.sin(Math.PI * u); q.lineTo(Math.cos(b) * (r - h), Math.sin(b) * (r - h)); } q.fill(); }
    q.save(); q.rotate(a + TAU / N / 2); q.translate(r, 0); q.globalAlpha = 1; for (const [e, l, c] of [[H * 0.024, H * 0.036, '#0c4a24'], [H * 0.015, H * 0.028, sana]]) { q.fillStyle = c; q.fillRect(-l, -e / 2, l * 2, e); q.fillRect(-e / 2, -l, e, l * 2); } q.restore(); } });
  g.globalAlpha = 0.09 * k; g.fillStyle = sana; efVelo(g, x, y, R); g.globalAlpha = 1; efOnda(g, x, y, R * (0.25 + 0.72 * rkOut(f)), f, '#ffd36a', 0.55 * k, OPT.fx === 'bajo', 'escudera');
  g.save(); g.translate(x, y); g.rotate(z.t * 0.35); g.globalAlpha = 0.8 * k; const S = R / 0.93 * (0.94 + 0.06 * rkOut(Math.min(1, f * 3))); g.drawImage(co, -S, -S, S * 2, S * 2); g.restore(); g.globalAlpha = 1;
}
function drawBrGround(cx, cy) { for (const z of zones) if (z.type === 'healpulse') brHealArea(z, cx, cy); for (const Q of players) if (!Q.dead && Q.c.id === 'escudera') { brRallyFx(Q, cx, cy, 0); brBashFx(Q, cx, cy); } }
function drawBrAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'brplus') { const x = o.x - cx + Math.sin(o.t * 5 + o.ph) * 4, y = o.y - cy - f * 30; g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = '#4ade80'; g.fillRect(x - 1.5, y - 5, 3, 10); g.fillRect(x - 5, y - 1.5, 10, 3); }
    else if (o.k === 'brspark') { const x = o.x - cx + Math.sin(o.t * 3 + o.ph) * 10, y = o.y - cy - f * 50; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * f); g.drawImage(rkGlowSpr(BR_GOLD), x - 6, y - 6, 12, 12); g.globalCompositeOperation = 'source-over'; }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'escudera') brRallyFx(Q, cx, cy, 1);
}
