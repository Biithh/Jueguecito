'use strict';
// =============================================================== Ninjago: Spinjitzu común y efectos propios de Kai (fuego), Zane (hielo), Jay (rayo) y Cole (tierra)
// El Spinjitzu de la serie es un tornado del color del ninja con hilos dorados; aquí se ve desde arriba: bandas que
// giran muy rápido alrededor de un núcleo brillante, el borde de alcance en el suelo y lo propio de cada elemento
// (llamas y brasas, nieve y cristales, chispazos, rocas y polvo). Solo visual (motores RFX y KFX).

const NJ_EL = {
  kai: { a: '239,68,68', b: '251,191,36', c: '255,237,213', dark: '#7f1d1d' },
  zane: { a: '125,211,252', b: '224,242,254', c: '255,255,255', dark: '#0c4a6e' },
  jay: { a: '59,130,246', b: '253,224,71', c: '239,246,255', dark: '#1e3a8a' },
  cole: { a: '146,90,48', b: '120,113,108', c: '253,186,116', dark: '#292524' },   // tierra: marrón y piedra, núcleo ámbar
};
const NJ_GOLD = '250,204,21';
function njFlame(g, x, y, s, t, ph, al, hot) {   // lengua de fuego vista desde arriba-delante: gota que sube y tiembla
  { const co = g.globalCompositeOperation; g.globalAlpha = al * 0.35; g.drawImage(rkGlowSpr('249,115,22'), x - s * 1.6, y - s * 2.1, s * 3.2, s * 3.2); g.globalCompositeOperation = 'source-over'; const ok = efLengua(g, hot ? 'oro' : 'fuego', x, y + s * 0.4, s * 2.9, -Math.PI / 2 + 0.14 * Math.sin(t * 6 + ph), t + ph, al, ph % 2 > 1); g.globalCompositeOperation = co; if (ok) return; }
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
  if (Q.spinAbs > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < Q.spinAbs; k++) { const a = t * 7 + k * TAU / Q.spinAbs, rr = 40 + (k % 3) * 14; g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(E.b), x + Math.cos(a) * rr - 6, y + Math.sin(a) * rr - 6, 12, 12); } g.restore(); }   // balas tragadas girando dentro
  const k = Math.min(1, (t - st.on) / 0.3), end = Math.min(1, (Q.spin || 0) / 0.4), K = k * end, R = 64 * (0.6 + 0.4 * k);
  // sombra, alcance real (110) y surco que gira en el suelo
  g.globalAlpha = 0.3 * K; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 4, y + 8, R * 0.95, R * 0.75, 0, 0, TAU); g.fill();
  g.globalAlpha = 0.35 * K; g.strokeStyle = `rgb(${E.a})`; g.lineWidth = 2; efAlcance(g, x, y, 110);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * K; g.drawImage(rkGlowSpr(E.a), x - R * 1.9, y - R * 1.9, R * 3.8, R * 3.8);
  // bandas del tornado: de fuera a dentro, cada una más rápida y más clara, un poco más arriba (efecto de cono)
  const hx = q => '#' + q.split(',').map(v => (+v).toString(16).padStart(2, '0')).join(''), low = OPT.fx === 'bajo', co = c.id === 'cole', H1 = efHoja('fx-humo', co ? '#4e3826' : hx(E.a), 512, 256), H2 = efHoja('fx-humo', co ? '#94704a' : hx(E.b), 512, 256);
  if (H1 && H2) {   // tornado del elemento en volumen: bocanadas teñidas por capas, vetas doradas y su materia arrastrada (llamas, rocas, hielo o rayos)
    const r = R * 1.45; g.globalCompositeOperation = 'source-over';
    for (let j = 4; j >= (co ? 1 : 0); j--) { const rr = r * (0.14 + 0.17 * j), n = (low ? 3 : 5) + j * (low ? 1 : 2), v = 13 - j * 1.5; for (let i = 0; i < n; i++) { const a = i * TAU / n + t * v + j, s = r * (0.2 + 0.04 * j); g.globalAlpha = K * (0.72 - 0.07 * j); efCuadro(g, (i + j) % 2 ? H1 : H2, 128, i % 3, x + Math.cos(a) * rr, y - (4 - j) * 3 + Math.sin(a) * rr, s, a + 1.4); } }
    const brazos = !low && (co || c.id === 'zane');   // tierra y hielo: el remolino se abre en brazos de roca o de cristal, sin aros cerrados
    if (brazos) for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) efTajo(g, x, y - (4 - j) * 2.2, r * (0.34 + 0.17 * j), t * 7.5 + k * TAU / 3 - j * 0.42 + 0.5, 1.35, 1, 0.1, co ? ['#f2cf9c', '#6b4a2c', '#c9a273', '#3d2a1a', '#d9923a'][(j + k) % 5] : ['#ffffff', '#7dd3fc', '#e0f2fe', '#38a8e8', '#facc15'][(j + k * 2) % 5], K * 0.8);
    else for (let j = low ? 1 : 0; j < 6; j += low ? 2 : 1) efTajo(g, x, y - (5 - j) * 2.4, r * (0.3 + 0.15 * j), t * (17 - j * 1.6) + j * 2.1, 4.2, 1, 0.12, j === 3 ? (co ? '#d9923a' : '#facc15') : co ? (j % 2 ? '#3d2a1a' : '#c9a273') : c.id === 'kai' ? ['#ffb23e', '#f0480f', '#fff0c2', '', '#d8260a', '#ff7a1c'][j] : hx(j % 2 ? E.b : E.c), K * (co ? 0.6 : j === 3 ? 0.55 : 0.8));
    if (!low && c.id === 'kai') for (let j = 6; j >= 0; j--) for (let k = 0; k < 3; k++) {   // tres brazos de fuego que se abren en espiral: cada llama tira hacia atrás del giro
      const a = t * 7.5 + k * TAU / 3 - j * 0.27, d = r * (0.5 + 0.095 * j) * (1 + 0.04 * Math.sin(t * 9 + j)), s = r * (j ? 0.84 - 0.055 * j : 0.62) * (0.92 + 0.12 * Math.sin(t * 13 + j * 1.7 + k)); efLengua(g, 'fuego', x + Math.cos(a) * d, y + Math.sin(a) * d, s, a - 1.18 + 0.12 * Math.sin(t * 11 + j + k * 2), t * 1.2 + j * 0.23 + k * 0.4, K * (1 - j * 0.07), (j + k) % 2);
    }
    else if (brazos) for (let j = 6; j >= 0; j--) for (let k = 0; k < 3; k++) {
      const a = t * 7.5 + k * TAU / 3 - j * 0.34, d = r * (0.36 + 0.125 * j) * (1 + 0.03 * Math.sin(t * 9 + j)), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, al = K * (1 - j * 0.05);
      if (co) { efPiedra(g, X, Y, r * (0.075 + 0.026 * j) * (0.8 + 0.4 * srnd(j * 3 + k, 3324)), j * 3 + k, a * 1.6 + j, al); if (j > 2) { const b = a - 0.24; efPiedra(g, x + Math.cos(b) * d * 1.13, y + Math.sin(b) * d * 1.13, r * 0.055, j + k * 5, a * 3, al); } }
      else { const L = r * (0.2 + 0.055 * j), w = L * 0.24; g.save(); g.translate(X, Y); g.rotate(a - 1.05); g.globalAlpha = al; g.beginPath(); g.moveTo(L * 0.95, 0); g.lineTo(L * 0.1, -w); g.lineTo(-L * 0.7, 0); g.lineTo(L * 0.1, w); g.closePath(); g.fillStyle = '#5bb8ea'; g.fill(); g.beginPath(); g.moveTo(L * 0.95, 0); g.lineTo(L * 0.1, -w); g.lineTo(-L * 0.7, 0); g.closePath(); g.fillStyle = '#f2fbff'; g.fill(); g.beginPath(); g.moveTo(L * 0.95, 0); g.lineTo(L * 0.1, w * 0.35); g.lineTo(-L * 0.7, 0); g.closePath(); g.fillStyle = '#b4e4fb'; g.fill(); g.restore(); }
    }
    else if (!low) for (let i = 0; i < (co ? 15 : 9); i++) { const a = t * (7 + 3 * srnd(i, 3321)) + i * 1.9, d = r * (0.6 + 0.5 * srnd(i, 3322)), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.globalAlpha = K; if (c.id === 'kai') efLengua(g, i % 3 ? 'fuego' : 'oro', X, Y, r * 0.6, a - 1.9, t + i * 0.3, K, i % 2); else if (c.id === 'cole') { const q = EF_PIEDRA[i % 6]; efTrozo(g, q[0], q[1], q[2], X, Y, 0.26 + 0.3 * srnd(i, 3324), a * 2); } else if (c.id === 'zane') { const s = 7 + 5 * srnd(i, 3323); g.save(); g.translate(X, Y); g.rotate(a * 2); const q = g.createLinearGradient(-s, 0, s, 0); q.addColorStop(0, '#6cc8f4'); q.addColorStop(0.5, '#ffffff'); q.addColorStop(1, '#a8e4ff'); g.fillStyle = q; g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -s * 0.4); g.lineTo(s * 1.4, 0); g.lineTo(0, s * 0.4); g.closePath(); g.fill(); g.restore(); } }
    g.globalCompositeOperation = 'lighter';
  } else for (let i = 0; i < 7; i++) {
    g.lineCap = 'round'; const rr = R * (1 - i * 0.12), sp = 18 + i * 3, a0 = t * sp + i * 1.3, yy = y - i * 3.2, col = i % 3 === 2 ? NJ_GOLD : i % 2 ? E.b : E.a;
    g.globalAlpha = (0.85 - i * 0.06) * K; g.strokeStyle = `rgb(${col})`; g.lineWidth = Math.max(2, 9 - i);
    for (let j = 0; j < 2; j++) { g.beginPath(); g.arc(x, yy, rr, a0 + j * Math.PI, a0 + j * Math.PI + 2.4 - i * 0.12); g.stroke(); }
  }
  g.globalAlpha = 0.55 * K; g.drawImage(rkGlowSpr(E.c), x - 34, y - 34, 68, 68);   // núcleo brillante, con el ninja girando dentro
  g.globalCompositeOperation = 'source-over'; for (let i = low ? 1 : 3; i >= 0; i--) { g.globalAlpha = (i ? 0.3 : 0.62) * K; g.save(); g.translate(x, y - 4); drawAvatar(c, 0, 0, t * 26 - i * 0.55, { pl: Q, big: true, t }); g.restore(); }   // gira tan deprisa que se le ve en varias posturas a la vez
  for (let j = 0; j < (low ? 1 : 3); j++) efTajo(g, x, y - 6 - j * 2, R * (0.34 + 0.2 * j), t * (24 - j * 4) + j * 2.4, co || c.id === 'zane' ? 1.7 : 3.6, 1, 0.1, co ? ['#e8c79a', '#6b4a2c', '#d9923a'][j] : hx(j % 2 ? E.b : E.c), K * 0.8); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1;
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
  else if (id === 'zane') znElemTick(Q, R);
  else if (id === 'jay') jyElemTick(Q, R);
  else if (id === 'cole') cnElemTick(Q, R);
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
  g.globalAlpha = 0.32 * Math.min(1, z.t / 0.1) * (1 - f * f); g.drawImage(cdSoft('28,10,5'), x - z.r * 1.9, y - z.r * 1.5, z.r * 3.8, z.r * 3);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * k; g.drawImage(rkGlowSpr('249,115,22'), x - z.r * 1.3, y - z.r * 1.3, z.r * 2.6, z.r * 2.6);
  const M = Math.abs(z.x * 0.37 + z.y * 0.61), q = srnd(Math.floor(M), 6111), au = clamp(z.t * 5, 0, 1);   // cada mata de fuego sale distinta: alto, sitio, ritmo e inclinación
  if (artGet('fx-llama') || efLlamas(...EF_LL.fuego)) { g.globalCompositeOperation = 'source-over'; const n = OPT.fx === 'bajo' ? 3 : 5; for (let i = 0; i < n; i++) { const h = srnd(Math.floor(M) + i * 7, 6112), w = srnd(Math.floor(M) + i * 3, 6114) - 0.5, l = (i + 0.5) / n - 0.5, A = z.a === undefined ? q * 6 + i * 2.1 : z.a, d = z.a === undefined ? z.r * 0.8 * h : 0; efLengua(g, 'fuego', x + Math.cos(A) * (l * 54 + d) - Math.sin(A) * w * 26, y + Math.sin(A) * (l * 54 + d) + Math.cos(A) * w * 26, z.r * (1.1 + 1.5 * h * h) * (1 - f * 0.6) * au, -1.57 + (srnd(Math.floor(M) + i, 6113) - 0.5) * 1.3, game.t * (0.9 + 0.5 * h) + q * 5 + i * 0.37, k * 0.95, (Math.floor(M) + i) & 1); } } else
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + (z.x % 7), d = z.r * 0.4; njFlame(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, s * (0.8 + 0.2 * i), game.t, i * 2 + z.x, k * 0.9, f < 0.3); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.08 * k) njEmbers(z.x, z.y, 1, 50);
}
function kaDashFx(Q) { rkGlow(Q.x, Q.y, 80, 0.25, '249,115,22'); rkRing(Q.x, Q.y, 8, 70, 0.3, 5, '251,191,36', 0); njEmbers(Q.x, Q.y, 8, 200); }

// ---------------------------------------------------------------- capas
function drawNinjaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'znfrost') { const f = o.t / o.life; if (OPT.fx === 'bajo') znFrostDraw(g, o.x - cx, o.y - cy, o.r * rkOut(Math.min(1, o.t / 0.25)), o.rot, 0.7 * (1 - f * f)); else znSueloHelado(g, o.x - cx, o.y - cy, o.r * 1.12 * rkOut(Math.min(1, o.t / 0.3)), o.rot, 0.95 * (1 - f * f * f)); }
  for (const o of KFX) if (o.k === 'jyburn') { const f = o.t / o.life, x = o.x - cx, y = o.y - cy; g.globalAlpha = 0.45 * (1 - f); g.strokeStyle = '#0f172a'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.26 + o.seed; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * o.r, y + Math.sin(a) * o.r); } g.stroke(); g.fillStyle = 'rgba(15,23,42,.6)'; g.beginPath(); g.arc(x, y, o.r * 0.35, 0, TAU); g.fill(); }
  for (const o of KFX) if (o.k === 'njscorch') efMarca(g, o.x - cx, o.y - cy, o.r * 1.3, o.t / o.life, '255,120,40', (o.x * 7 + o.y) % 6, 0);
  g.globalAlpha = 1; njSpinEnd();
}
function drawNinjaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0) continue; const c0 = o.k.charCodeAt(0), c1 = o.k.charCodeAt(1); if (c0 === 106 && c1 === 121) { jyDrawAir(g, o, cx, cy, o.t / o.life); continue; }
    if (c0 === 99 && c1 === 110) { cnDrawAir(g, o, cx, cy, o.t / o.life); continue; }
    if (!(c0 === 110 && c1 === 106) && !(c0 === 122 && c1 === 110)) continue;   // solo las 'nj…' y 'zn…' ('jy…' arriba)
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'znsnow') { g.globalAlpha = 1 - f; g.fillStyle = '#f0f9ff'; g.beginPath(); g.arc(x, y, o.s, 0, TAU); g.fill(); continue; }
    if (o.k === 'znflake') { g.globalCompositeOperation = 'lighter'; znFrostDraw(g, x, y, o.R * rkOut(f), o.rot + f * 0.5, 1 - f); g.globalCompositeOperation = 'source-over'; continue; }
    if (o.k === 'znshard') { const yy = y - o.z; g.save(); g.translate(x, yy); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#e0f2fe'; g.strokeStyle = '#0369a1'; g.lineWidth = 1; g.beginPath(); g.moveTo(o.s, 0); g.lineTo(0, -o.s * 0.45); g.lineTo(-o.s, 0); g.lineTo(0, o.s * 0.45); g.closePath(); g.fill(); g.stroke(); g.restore(); continue; }
    if (o.k === 'njember') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(f < 0.4 ? '251,191,36' : '239,68,68'), x - o.s * 2, y - o.s * 2, o.s * 4, o.s * 4); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'njflame') { g.globalCompositeOperation = 'lighter'; njFlame(g, x, y, o.s * (f < 0.2 ? f / 0.2 : 1 - (f - 0.2) * 0.6), game.t, o.ph, (1 - f) * 0.9, f < 0.3); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'njwisp') {   // hilo dorado que sale girando del tornado
      const a = o.a + o.va * o.t, r = o.r0 + f * 70; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.col})`; g.lineWidth = 2.5 * (1 - f) + 0.5; g.lineCap = 'round';
      g.beginPath(); g.arc(x, y, r, a - 0.6, a); g.stroke();
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- Zane: shurikens de hielo, lluvia de shurikens, escarcha en el suelo y ventisca
const ZN_I = '125,211,252', ZN_W = '240,249,255';
function znStar(g, x, y, R, rot, glow) {   // shuriken de 4 puntas de hielo con filo blanco y agujero central
  g.save(); g.translate(x, y); g.rotate(rot);
  if (glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(ZN_I), -R * 2.2, -R * 2.2, R * 4.4, R * 4.4); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (R > 9 && efPieza(g, 8, 0, 0, R * 2.15, 0, 1, 0)) { g.restore(); return; }
  g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a + Math.PI / 4) * R * 0.32, Math.sin(a + Math.PI / 4) * R * 0.32); } g.closePath();
  g.fillStyle = '#bae6fd'; g.fill(); g.strokeStyle = '#0369a1'; g.lineWidth = Math.max(1, R * 0.12); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); g.lineTo(Math.cos(a + 0.35) * R * 0.3, Math.sin(a + 0.35) * R * 0.3); } g.fill();
  g.fillStyle = '#0c4a6e'; g.beginPath(); g.arc(0, 0, R * 0.14, 0, TAU); g.fill(); g.restore();
}
function drawZnShuriken(b, x, y) {
  const gran = b.r >= 20, R = Math.max(7, b.r * (gran ? 2 : 1.5)); if (gran) zhEscarcha(b); znStar(ctx, x, y, R, game.t * 22 + (b._zn || (b._zn = Math.random() * 6)), true);
  if (Math.random() < (b.r > 12 ? 0.8 : 0.35)) rfx({ k: 'znsnow', x: b.x + rand(-4, 4), y: b.y + rand(-4, 4), vx: rand(-15, 15), vy: rand(-15, 15), life: rand(0.4, 0.8), s: rand(1.2, 2.4) });
}
function znHit(b, e) {   // el shuriken se clava, cruje y suelta cristalitos y un copo
  const a = Math.atan2(b.vy, b.vx);
  rkGlow(e.x, e.y, 34, 0.14, ZN_I); rfx({ k: 'znflake', x: e.x, y: e.y, life: 0.45, R: e.r + 8, rot: Math.random() }); rkSparks(e.x, e.y, 4, 220, ZN_W, a, 0.9);
  for (let i = 0; i < 3; i++) rfx({ k: 'znshard', x: e.x, y: e.y, z: 6, vz: rand(80, 160), g: 600, vx: Math.cos(a + rand(-1, 1)) * rand(80, 180), vy: Math.sin(a + rand(-1, 1)) * rand(80, 180), drag: 0.4, life: rand(0.4, 0.7), rot: Math.random() * TAU, vr: rand(-12, 12), s: rand(2.5, 4.5) });
}
function znRainFx(Q) {   // lluvia de shurikens: estallido de escarcha con un copo gigante en el suelo
  rkGlow(Q.x, Q.y, 110, 0.3, ZN_I); rkRing(Q.x, Q.y, 10, 150, 0.4, 6, ZN_W, 0);
  kfx({ k: 'znfrost', x: Q.x, y: Q.y, r: 120, life: 2.2, rot: Math.random() }); rfx({ k: 'znflake', x: Q.x, y: Q.y, life: 0.6, R: 90, rot: 0 }); game.shake = Math.max(game.shake, 4);
}
function znElemTick(Q, R) {   // ventisca del Spinjitzu de hielo
  if (Math.random() < 0.9) { const a = Math.random() * TAU, d = rand(R * 0.5, 110); rfx({ k: 'znsnow', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: -Math.sin(a) * 160, vy: Math.cos(a) * 160, life: rand(0.4, 0.8), s: rand(1.5, 3) }); }
  if (Math.random() < 0.08) kfx({ k: 'znfrost', x: Q.x + rand(-40, 40), y: Q.y + rand(-40, 40), r: rand(30, 50), life: 2, rot: Math.random() });
  if (Math.random() < 0.15) { const a = Math.random() * TAU; rfx({ k: 'znflake', x: Q.x + Math.cos(a) * rand(40, 100), y: Q.y + Math.sin(a) * rand(40, 100), life: 0.5, R: rand(8, 14), rot: Math.random() }); }
}
const znHeladas = [];
function znHelada(n) {   // hoja de escarcha dibujada una vez: seis helechos de hielo que se afinan, con ramas que se ramifican, canto de luz y sombra
  if (znHeladas[n]) return znHeladas[n];
  const S = 384, H = S / 2, c = znHeladas[n] = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), T = []; let sd = n * 60 + 1; const rnd = () => srnd(sd++, 5203);
  const rama = (x, y, a, L, w, niv) => { const N = Math.max(4, Math.round(L / 9)), P = [[x, y, w]]; let b = a; for (let i = 1; i <= N; i++) { b += (rnd() - 0.5) * (niv ? 0.16 : 0.1); x += Math.cos(b) * L / N; y += Math.sin(b) * L / N; P.push([x, y, w * (1 - i / N) + 0.25]); if (niv < 2 && i > 1 && i < N) for (const s of [-1, 1]) if (rnd() < 0.86) rama(x, y, b + s * (0.92 + rnd() * 0.24), L * (niv ? 0.26 : 0.4) * (1 - i / N * 0.72) * (0.7 + rnd() * 0.5), w * 0.5 * (1 - i / N * 0.5), niv + 1); } T.push(P); };
  for (let i = 0; i < 6; i++) rama(H, H, i * TAU / 6 + (rnd() - 0.5) * 0.14, H * (0.8 + rnd() * 0.16), 6.2, 0);
  const pinta = (dx, dy, k, col, al) => { q.fillStyle = col; q.globalAlpha = al; for (const P of T) { q.beginPath(); const D = P.map((p, i) => { const o = P[Math.min(P.length - 1, i + 1)], r = P[Math.max(0, i - 1)], L = Math.hypot(o[0] - r[0], o[1] - r[1]) || 1; return [-(o[1] - r[1]) / L, (o[0] - r[0]) / L]; }); P.forEach((p, i) => q.lineTo(p[0] + dx + D[i][0] * p[2] * k, p[1] + dy + D[i][1] * p[2] * k)); for (let i = P.length - 1; i >= 0; i--) q.lineTo(P[i][0] + dx - D[i][0] * P[i][2] * k, P[i][1] + dy - D[i][1] * P[i][2] * k); q.fill(); } };
  let G = q.createRadialGradient(H, H, 0, H, H, H); G.addColorStop(0, 'rgba(214,240,255,.62)'); G.addColorStop(0.55, 'rgba(190,228,250,.34)'); G.addColorStop(1, 'rgba(190,228,250,0)'); q.fillStyle = G; q.fillRect(0, 0, S, S);
  for (let i = 0; i < 420; i++) { const a = rnd() * TAU, d = H * Math.sqrt(rnd()) * 0.94; q.globalAlpha = 0.5 * (1 - d / H) + 0.08; q.fillStyle = i % 3 ? '#ffffff' : '#9fd4f2'; q.fillRect(H + Math.cos(a) * d, H + Math.sin(a) * d, 1 + rnd() * 1.6, 1 + rnd() * 1.6); }
  pinta(1.8, 2.6, 1.15, '#2f6d96', 0.42); pinta(0, 0, 1, '#a9dcf7', 0.95); pinta(-0.7, -0.9, 0.5, '#ffffff', 0.95); q.globalAlpha = 1; return c;
}
function znSueloHelado(g, x, y, R, rot, al) { const c = znHelada(Math.floor(Math.abs(rot) * 97) % 3); g.globalAlpha = al; g.save(); g.translate(x, y); g.rotate(rot * TAU); g.drawImage(c, -R, -R, R * 2, R * 2); g.restore(); g.globalAlpha = 1; }
function znFrostDraw(g, x, y, R, rot, al) {   // escarcha en el suelo: copo de 6 brazos con ramitas, como helechos de hielo
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al; g.strokeStyle = 'rgba(224,242,254,.9)'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a); g.moveTo(0, 0); g.lineTo(ca * R, sa * R); for (let j = 1; j <= 3; j++) { const d = R * j / 4, L = R * (0.32 - j * 0.06); for (const s2 of [-1, 1]) { const b = a + s2 * 0.7; g.moveTo(ca * d, sa * d); g.lineTo(ca * d + Math.cos(b) * L, sa * d + Math.sin(b) * L); } } }
  g.stroke(); g.globalAlpha = al * 0.45; g.drawImage(cdSoft(ZN_I), -R, -R, R * 2, R * 2); g.restore();
}

// ---------------------------------------------------------------- Jay: nunchakus del rayo, arcos que saltan de mob en mob
// Sus rayos ya no caen del cielo (eso es vista lateral): salen de Jay y saltan en cadena. Mismo daño y área que
// lightningAt (120 de radio, base × 1,5), solo cambia el dibujo.
const JY_B = '96,165,250', JY_Y = '253,224,71', JY_W = '239,246,255';
function jyStrike(x, y, base, fx, fy, delay) {
  stats.bolts++;
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (120 + e.r) * (120 + e.r)) damageEnemy(e, base * 1.5);
  const o = rfx({ k: 'jyarc', x: fx, y: fy, tx: x, ty: y, life: 0.28, seed: Math.random() * 100 }); o.t = -(delay || 0);
  const h = rfx({ k: 'jyhit', x, y, life: 0.35 }); h.t = -(delay || 0);
  sfx('zap');
}
function jyChain(n, dmg) {   // como H.bolts: los n más cercanos, pero el rayo sale de Jay y salta de uno a otro
  const l = enemies.filter(e => !e.dead).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y)).slice(0, n);
  let px = P.x, py = P.y; rkGlow(P.x, P.y, 70, 0.2, JY_B);
  l.forEach((e, i) => { jyStrike(e.x, e.y, dmg * P.wDmg / 1.5, px, py, i * 0.04); px = e.x; py = e.y; });
}
function jySwingFx(s, x, y, f) {   // chispazo que recorre el arco de los nunchakus
  const g = ctx; if (f < 0.6) { const a = s.ang + (Math.random() - 0.5) * s.arc, r = s.range * rand(0.5, 0.95); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = `rgb(${JY_W})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 4; i++) { const q = i / 4; g.lineTo(x + Math.cos(a) * r * q + rand(-6, 6), y + Math.sin(a) * r * q + rand(-6, 6)); } g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (s._jy) return; s._jy = true;
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue; rkSparks(e.x, e.y, 4, 260, JY_Y, s.ang, 1); rfx({ k: 'jycrackle', x: e.x, y: e.y, e, life: 0.4 }); }
}
function jyElemTick(Q, R) { if (Math.random() < 0.5) { const a = Math.random() * TAU, d = rand(R * 0.7, 110); rkBolt(Q.x + Math.cos(a) * R * 0.5, Q.y + Math.sin(a) * R * 0.5, Q.x + Math.cos(a + rand(-0.4, 0.4)) * d, Q.y + Math.sin(a + rand(-0.4, 0.4)) * d, 0.12, Math.random() < 0.5 ? JY_Y : JY_W); } }
function jyDrawAir(g, o, cx, cy, f) {
  if (o.k === 'jyarc') {
    const al = f < 0.15 ? 1 : 1 - (f - 0.15) / 0.85, k = o.seed + Math.floor(o.t * 24) * 0.7;
    efRelamp(g, o.x - cx, o.y - cy, o.tx - cx, o.ty - cy, JY_B, k, al, 5, 0, 4); if (OPT.fx !== 'bajo') efRelamp(g, o.x - cx, o.y - cy, o.tx - cx, o.ty - cy, JY_Y, k + 5, al * 0.6, 2, 0, 2);
  } else if (o.k === 'jyhit') {
    const x = o.x - cx, y = o.y - cy; if (!o.done) { o.done = 1; rkSparks(o.x, o.y, 6, 280, JY_Y); kfx({ k: 'jyburn', x: o.x, y: o.y, r: rand(14, 20), life: 1.6, seed: Math.random() * 9 }); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9 * (1 - f); g.drawImage(rkGlowSpr(JY_B), x - 40, y - 40, 80, 80); { const lw = OPT.fx === 'bajo', n = lw ? 3 : 6, k = Math.floor(o.t * 22) + (o.x * 7 | 0), r1 = 26 + 44 * rkOut(f); for (let i = 0; i < n; i++) { const a = i * TAU / n + srnd(i, k) * 0.9, l = r1 * (0.6 + 0.6 * srnd(i, k + 3)); efRelamp(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, x + Math.cos(a + 0.25) * l, y + Math.sin(a + 0.25) * l, i % 3 ? JY_B : JY_Y, k + i, (1 - f) * 0.95, 2.6 * (1 - f) + 0.8, 0, lw ? 0 : 1); } }   // el rayo revienta en el enemigo y se escapa por el suelo en chispazos, distintos en cada uno
    g.globalCompositeOperation = 'source-over';
  } else if (o.k === 'jycrackle') {   // el mob se queda chisporroteando un momento
    const e = o.e; if (!e || e.dead) { o.t = o.life; return; } const x = e.x - cx, y = e.y - cy, r = e.r + 3; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${f < 0.5 ? JY_W : JY_Y})`; g.lineWidth = 1.5; g.beginPath();
    for (let i = 0; i < 2; i++) { const a = Math.random() * TAU; g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + 0.4) * (r + 6), y + Math.sin(a + 0.4) * (r + 6)); g.lineTo(x + Math.cos(a + 0.8) * r, y + Math.sin(a + 0.8) * r); } g.stroke();
  }
}

// ---------------------------------------------------------------- Cole: martillo de tierra, terremoto y rocas que orbitan
const CN_S = '168,162,158', CN_G = '250,204,21';
function cnSlab(x, y, a, s, delay) { const o = rfx({ k: 'cnslab', x, y, a, s, life: 0.9, rot: rand(-0.4, 0.4) }); o.t = -(delay || 0); }
function cnPunchFx(s) {   // cada martillazo: polvo, trozos de roca y una grieta corta en el suelo delante
  if (s._cn) return; s._cn = true; let hit = false; rfx({ k: 'cngolpe', x: s.x, y: s.y, a: s.ang, R: s.range, life: 0.42 });
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + 10 + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue; hit = true; rkGlow(e.x, e.y, 40, 0.12, CN_S); for (let i = 0; i < 3; i++) rkChunk(e.x, e.y, s.ang + rand(-0.8, 0.8), rand(140, 240), i % 2 ? '#78716c' : '#57534e'); kjDust(e.x, e.y, 16, 0.5, Math.cos(s.ang) * 60, Math.sin(s.ang) * 60); }
  if (hit) { const fx = s.x + Math.cos(s.ang) * s.range * 0.8, fy = s.y + Math.sin(s.ang) * s.range * 0.8; kjCracks(fx, fy, 6, 36, 5, 1.2); rkRing(fx, fy, 6, 40, 0.25, 4, CN_S, 3); game.shake = Math.max(game.shake, 5); }
}
function cnQuakeFx(Q, R) {   // terremoto: el suelo se raja en estrella, las losas saltan en ondas y sube una nube de polvo
  rkGlow(Q.x, Q.y, R * 0.8, 0.25, '214,211,209'); if (!artGet('fx-grieta')) kjCracks(Q.x, Q.y, 16, R, 12, 4, undefined); kjCracks(Q.x, Q.y, 10, R * 0.62, 5, 3.5, '250,204,21');
  for (let w = 0; w < 3; w++) { const o = rfx({ k: 'cnwave', x: Q.x, y: Q.y, R, life: 0.55 }); o.t = -w * 0.12; }
  for (let i = 0; i < (OPT.fx === 'bajo' ? 8 : 16); i++) { const a = Math.random() * TAU, d = rand(30, R * 0.95), px = Q.x + Math.cos(a) * d, py = Q.y + Math.sin(a) * d; if (enemies.some(e => !e.dead && d2(e.x, e.y, px, py) < (e.r + 20) ** 2)) continue; cnSlab(Q.x + Math.cos(a) * d, Q.y + Math.sin(a) * d, a, rand(7, 13), d / R * 0.3); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(Q.x + Math.cos(a) * R * 0.5, Q.y + Math.sin(a) * R * 0.5, 30, 0.9, Math.cos(a) * 90, Math.sin(a) * 90); }
  for (let i = 0; i < 10; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(180, 320), i % 2 ? '#78716c' : '#44403c');
}
function cnElemTick(Q, R) {   // Spinjitzu de tierra: rocas que orbitan, polvo y surcos
  if (Math.random() < 0.5) { const a = Math.random() * TAU; rfx({ k: 'cnorb', x: Q.x, y: Q.y, a, d: rand(R * 0.8, 105), va: rand(7, 10), life: rand(0.5, 0.9), s: rand(4, 8), o: Q }); }
  if (Math.random() < 0.25) { const a = Math.random() * TAU; kjDust(Q.x + Math.cos(a) * 80, Q.y + Math.sin(a) * 80, 22, 0.6, -Math.sin(a) * 120, Math.cos(a) * 120); }
}
function cnDrawAir(g, o, cx, cy, f) {
  if (o.k === 'cngolpe') {   // martillazo: frente de tierra que sale en abanico, con cascotes que saltan y el suelo hundido
    const x = o.x - cx, y = o.y - cy, e = 1 - (1 - f) ** 3, v = Math.min(1, f * 12) * (1 - f), c = Math.cos(o.a), s = Math.sin(o.a);
    for (let i = 0; i < 2; i++) efArco(g, x, y, o.R * (0.55 + 0.75 * e) - i * 9, Math.min(0.95, f), i ? '#f2d6a2' : '#a8794a', 0.95 * Math.sqrt(v), o.a, 1.25);
    for (let i = 0; i < 7; i++) { const a = o.a + (i - 3) * 0.2 + 0.1 * srnd(i, 6121), d = o.R * (0.5 + (0.5 + 0.55 * srnd(i, 6122)) * e), z = Math.sin(Math.PI * Math.min(1, f * 1.15)) * (10 + 12 * srnd(i, 6123)), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (i % 2) efBocanada(g, X, Y, 11 + 13 * f, f, null, 0.75 * (1 - f), i); g.globalAlpha = 0.35 * (1 - f); g.drawImage(cdSoft('0,0,0'), X - 8, Y - 5, 16, 11); efPiedra(g, X, Y - z, 6 + 6 * srnd(i, 6124), i + Math.floor(o.y) % 5, a + o.t * 9, Math.min(1, (1 - f) * 3)); }
    g.globalAlpha = 1;
  } else if (o.k === 'cnslab') {   // losa de suelo que se levanta, se inclina y vuelve a caer
    const up = Math.sin(Math.min(1, f * 1.4) * Math.PI), x = o.x - cx, y = o.y - cy, z = up * 14, s = o.s;
    g.globalAlpha = 0.45 * up; g.drawImage(cdSoft('0,0,0'), x - s * 1.6, y - s * 1.1, s * 3.6, s * 2.8);
    efPiedra(g, x, y - z, s * 1.25, Math.floor(Math.abs(o.a * 97 + s * 13)), o.a + o.rot * up, Math.min(1, (1 - f) * 4));
    if (f > 0.7 && !o.done) { o.done = 1; kjDust(o.x, o.y, 12, 0.4); }
  } else if (o.k === 'cnwave') { const x = o.x - cx, y = o.y - cy, r = o.R * rkOut(f); if (f > 0) { for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + o.R; efBocanada(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 14 + 14 * f, f, null, 0.6 * (1 - f), i); } efOnda(g, x, y, r, f * 0.95, '#d6c3a0', 0.6 * (1 - f), true); } }
  else if (o.k === 'cnorb') {   // roca que gira alrededor del tornado
    const Q = o.o, a = o.a + o.va * o.t, d = o.d * (1 - f * 0.3), x = (Q ? Q.x : o.x) + Math.cos(a) * d - cx, y = (Q ? Q.y : o.y) + Math.sin(a) * d - cy, s = o.s;
    if (efPiedra(g, x, y - 6, s * 1.5, Math.floor(s * 97), a * 2, Math.min(1, f * 6, (1 - f) * 3)) !== false) return; g.save(); g.translate(x, y - 6); g.rotate(a * 2); g.globalAlpha = Math.min(1, f * 6, (1 - f) * 3); g.fillStyle = '#78716c'; g.strokeStyle = '#1c1917'; g.lineWidth = 1; g.beginPath(); g.moveTo(s, 0); g.lineTo(s * 0.2, -s * 0.9); g.lineTo(-s, -s * 0.3); g.lineTo(-s * 0.5, s * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
}
