'use strict';
// =============================================================== Madeline (Celeste): ficha y efectos
// Ficha: melena roja larga que ondea y se queda atrás al girar (azul con el impulso gastado, rosa con dos impulsos),
// parka azul y mochila. Impulso: destello blanco al salir, siluetas azules que se quedan en el camino, líneas de
// velocidad y polvo. Al recuperar el impulso, el pelo destella. Cristales: gemas verdes que brillan y se rompen en
// trozos. Pluma (C): aura dorada de estrella con estela. Badeline: aparece rompiendo un espejo oscuro. Solo visual.

const ML_RED = '#dc2626', ML_BLUE = '#3b82f6', ML_PINK = '#f472b6', ML_G = '74,222,128';

function mlHairCol(o) { const pl = o.pl; if (o.bade) return '#7e22ce'; if (!pl) return ML_RED; if (pl.abCd > 0) return ML_BLUE; return pl.dash2 ? ML_PINK : ML_RED; }
HEROES.madeline = { head: SKIN.claro, suit: '#2563eb', line: '#1e3a8a', fist: SKIN.claro,
  back(g) {   // mochila y melena que ondea
    const r = g.r, o = g.o, pl = o.pl, hc = mlHairCol(o), t = g.t;
    hrect(-r * 1.15, -r * 0.55, r * 0.6, r * 1.1, '#7c5a3a', '#3f2a14', 1, 3);
    let lag = 0; if (pl) { if (pl._mlA === undefined) pl._mlA = pl.angle; pl._mlA += angDiff(pl.angle, pl._mlA) * 0.12; lag = angDiff(pl.angle, pl._mlA); }
    let x = -r * 0.45, y = 0, ang = Math.PI;
    for (let k = 0; k < 4; k++) {   // melena abultada: mechones encadenados que siguen al anterior con retraso
      ang += Math.sin(t * 5 - k * 0.8) * 0.2 - lag * 0.3; x += Math.cos(ang) * r * 0.3; y += Math.sin(ang) * r * 0.3;
      const s = r * (0.72 - k * 0.1);
      ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.3, s * 0.35, 0, TAU); ctx.fill();
    }
  },
  weapon(g) { const r = g.r, b = g.rc * 3; for (const s of [-1, 1]) hhand(8 + (s > 0 ? b : 0), s * r * 0.7, SKIN.claro); if (g.rc > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = g.rc; ctx.drawImage(rkGlowSpr(ML_G), 8 + b - 8, r * 0.7 - 8, 16, 16); ctx.restore(); } },
  top(g) {   // flequillo y pelo sobre la cabeza
    const r = g.r, hc = mlHairCol(g.o);
    hair(r, hc, 1.15, 'rgba(0,0,0,.35)');   // deja ver la cara por delante
    ctx.fillStyle = hc; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(r * 0.38, s * r * 0.55, r * 0.26, r * 0.13, s * 0.7, 0, TAU); ctx.fill(); }   // mechones del flequillo a los lados
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.35, r * 0.4, r * 0.14, -0.3, 0, TAU); ctx.fill();
  },
  face(g) { heyes(g.r, g.o, g.o.bade ? '#ef4444' : '#7c2d12', 1.7, 0.55, 0.3); } };

// ---------------------------------------------------------------- impulso
function mlDash(Q, sx, sy) {
  const ex = Q.x, ey = Q.y, a = Math.atan2(ey - sy, ex - sx), n = 6;
  rkGlow(sx, sy, 40, 0.15, '255,255,255'); rkRing(sx, sy, 6, 46, 0.25, 4, '191,219,254', 0);
  for (let k = 0; k < n; k++) { const f = k / n; const o = rfx({ k: 'mlghost', o: Q, x: sx + (ex - sx) * f, y: sy + (ey - sy) * f, a, life: 0.35 + f * 0.15, hc: Q.dash2 && Q.abCd > 0 ? ML_PINK : ML_BLUE }); o.t = -f * 0.06; }
  for (let k = 0; k < 6; k++) { const s = a + Math.PI + rand(-0.6, 0.6), v = rand(60, 140); rfx({ k: 'mldust', x: sx, y: sy, vx: Math.cos(s) * v, vy: Math.sin(s) * v, drag: 0.1, life: rand(0.4, 0.6), s: rand(5, 9) }); }
  rfx({ k: 'mlcinta', x: sx, y: sy, x2: ex, y2: ey, life: 0.42, hc: Q.dash2 && Q.abCd > 0 ? ML_PINK : ML_BLUE });
  game.shake = Math.max(game.shake, 3);
}
// ---------------------------------------------------------------- cristales
function drawMlGem(b, x, y, a) {
  efDiamante(ctx, b, x, y, a, 1);
}
const ML_TRACK = [];
function mlShotsTick() {
  for (const b of bullets) if (b.style === 'gem' && !b._ml) { b._ml = 1; ML_TRACK.push(b); }
  for (let i = ML_TRACK.length - 1; i >= 0; i--) { const b = ML_TRACK[i]; if (!b.dead && bullets.includes(b)) continue; ML_TRACK.splice(i, 1); if (b.life > 0.03) for (let k = 0; k < 5; k++) { const s = Math.random() * TAU, v = rand(60, 180); rfx({ k: 'mlshard', x: b.x, y: b.y, vx: Math.cos(s) * v, vy: Math.sin(s) * v, drag: 0.05, life: 0.4, rot: Math.random() * TAU, vr: rand(-15, 15) }); } }
  if (ML_TRACK.length > 80) ML_TRACK.length = 0;
}

// ---------------------------------------------------------------- capas
function drawMadelineGround(cx, cy) {
  mlShotsTick();
  for (const Q of players) {
    if (Q.c.id !== 'madeline' || Q.dead) continue;
    const ready = !(Q.abCd > 0);
    if (ready && Q._mlUsed) { rkGlow(Q.x - Math.cos(Q.angle) * 10, Q.y - Math.sin(Q.angle) * 10, 30, 0.25, '248,113,113'); for (let k = 0; k < 5; k++) rfx({ k: 'mltw', x: Q.x + rand(-14, 14), y: Q.y + rand(-14, 14), life: 0.5 }); }   // recupera el impulso
    Q._mlUsed = !ready;
    if (Q.bSpd > 0 && Q.evoSec && Math.random() < 0.2 && Math.abs(Q.x - (Q._mlx || 0)) + Math.abs(Q.y - (Q._mly || 0)) > 1) rfx({ k: 'mlfeather', x: Q.x + rand(-12, 12), y: Q.y + rand(-12, 12), life: 0.9 });   // pluma: estela dorada
  }
  for (const Q of players) if (Q.c.id === 'madeline' && !Q.dead && Q.bSpd > 0 && Q.evoSec) { mlVuelo(ctx, Q, Q.x - cx, Q.y - cy, true); Q._mlx = Q.x; Q._mly = Q.y; }
  mlBadeSuelo(cx, cy);
}
const ML_COLA = new Map(), ML_ROTO = 0.52;   // melena de cada Badeline (por jugador) e instante en que estalla el espejo
function mlBadeSitio(al) { const q = clamp((al.bt0 - al.t - 0.75) / 0.45, 0, 1), k = q * q * (3 - 2 * q); return [al.bx + (al.x - al.bx) * k, al.by + (al.y - al.by) * k]; }   // sale por el centro del espejo y luego se une a la pelea
function mlBadeSuelo(cx, cy) {   // Badeline: un espejo antiguo brota del suelo, se agrieta con luz por dentro y revienta al salir ella. Todo sale de al.t, así que las dos pantallas en línea ven lo mismo
  const g = ctx, im = artGet('fx-espejo'), low = OPT.fx === 'bajo';
  for (const al of allies) {
    if (!al.badeline || !al.bt0) continue; const u = al.bt0 - al.t, x = al.bx - cx, y = al.by - cy;
    if (im && u < 2.1 && u >= 0) {
      const k = im.naturalWidth / 730, s = clamp(u / 0.2, 0, 1), e = 1 + 2.2 * Math.pow(s - 1, 3) + 1.2 * Math.pow(s - 1, 2), al0 = clamp(u * 9, 0, 1) * clamp((2.1 - u) / 0.6, 0, 1), f = u < 0.24 ? 0 : u < ML_ROTO ? 1 : 2, tiembla = f === 1 ? (u - 0.24) * 9 : 0, z = 0.7 * Math.max(0.05, e);
      g.save(); g.translate(x + Math.sin(u * 190) * tiembla, y + Math.cos(u * 160) * tiembla); g.rotate(-0.1);
      if (!low) { g.globalAlpha = 0.5 * al0; g.drawImage(cdSoft('20,6,40'), -84 * e, -98 * e, 184 * e, 214 * e); }
      g.globalAlpha = al0; g.drawImage(im, f * 220 * k, 0, 220 * k, 260 * k, -110 * z, -130 * z, 220 * z, 260 * z);
      if (!f && s >= 0.4) { const q = (u - 0.08) / 0.16; g.save(); g.beginPath(); g.ellipse(0, 0, 55 * z, 77 * z, 0, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al0; g.rotate(0.5); g.drawImage(cdSoft('200,170,255'), -30 - 70 + 140 * q, -90, 60, 180); g.restore(); }   // reflejo que cruza la luna
      if (f === 1) { const q = (u - 0.24) / 0.28; g.globalCompositeOperation = 'lighter'; efHaces(g, 60 + 80 * q, low ? 7 : 12, '214,180,255', '140,80,240', 0.6 * q, 0.6); }
      if (f === 2) { const q = clamp(1 - (u - ML_ROTO) / 0.9, 0, 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * q * al0; g.drawImage(cdSoft('150,80,255'), -46, -62, 92, 124); }
      g.restore();
      if (f === 2 && u < ML_ROTO + 0.42) { g.save(); efOnda(g, x, y, 130, (u - ML_ROTO) / 0.42, '#b07cff', 0.8, low); g.restore(); }
    }
    if (u < ML_ROTO) continue;
    const id = players.indexOf(al.o), [ax, ay] = mlBadeSitio(al), hx = ax - Math.cos(al.angle) * 13, hy = ay - Math.sin(al.angle) * 13; let C = ML_COLA.get(id); if (!C || C.T > game.t || game.t - C.T > 0.5 || Math.hypot(C[0][0] - hx, C[0][1] - hy) > 160) { C = Array.from({ length: 7 }, () => [hx, hy]); C.T = game.t; ML_COLA.set(id, C); }
    const dt = Math.min(0.05, game.t - C.T); C.T = game.t; C[0] = [hx, hy];
    for (let i = 1; i < 7; i++) { const A = C[i - 1], B = C[i], w = Math.sin(game.t * 5 - i * 0.9) * 10 * dt * 6, a = al.angle, k2 = 1 - Math.exp(-16 * dt), tx = A[0] - Math.cos(a) * 8.5 - Math.sin(a) * w, ty = A[1] - Math.sin(a) * 8.5 + Math.cos(a) * w; B[0] += (tx - B[0]) * k2; B[1] += (ty - B[1]) * k2; }
    const cr = clamp((u - ML_ROTO) / 0.5, 0, 1); g.save();
    for (const [col, m] of [['#24093f', 2.4], ['#6b21a8', 0], ['#9a4be0', -4.4]]) { g.fillStyle = col; for (let i = 6; i > 0; i--) { const r = (13 - i * 1.55) * cr + m; if (r <= 0.6) continue; g.globalAlpha = 1 - i * 0.07; g.beginPath(); g.arc(C[i][0] - cx - (m < -1 ? 2 : 0), C[i][1] - cy - (m < -1 ? 2.4 : 0), r, 0, TAU); g.fill(); } }
    if (!low) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const q = (game.t * 0.55 + srnd(i, 921)) % 1, n = 2 + Math.floor(srnd(i, 922) * 4.9), L = C[n]; g.globalAlpha = 0.6 * Math.sin(Math.PI * q) * cr; const r = 5 * (1 - q) + 2; g.drawImage(cdSoft('190,120,255'), L[0] - cx + 13 * Math.sin(i * 2.4 + q * 4) - r, L[1] - cy + 13 * Math.cos(i * 1.9 + q * 3) - r - q * 12, r * 2, r * 2); } }   // motas que se le desprenden
    g.restore();
  }
}
function mlBadeAire(cx, cy) {   // esquirlas del espejo: saltan girando, botan y se quedan brillando un momento
  const g = ctx, im = artGet('fx-espejo'); if (!im) return; const k = im.naturalWidth / 730, n = OPT.fx === 'bajo' ? 9 : 20;
  for (const al of allies) {
    if (!al.badeline || !al.bt0) continue; const u = al.bt0 - al.t - ML_ROTO; if (u < 0 || u > 1.5) continue;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + srnd(i, 931) * 0.5, V = 90 + 150 * srnd(i, 932), d = V * (1 - Math.exp(-2.6 * u)) / 1.7 + 16, T = 0.5 + 0.25 * srnd(i, 933), z = u < T ? 70 * Math.sin(Math.PI * u / T) * (0.5 + srnd(i, 934)) : u < T * 1.5 ? 12 * Math.sin(Math.PI * (u - T) / (T * 0.5)) : 0, giro = Math.min(u, T * 1.5), s = (0.42 + 0.5 * srnd(i, 935)) * k, x = al.bx - cx + Math.cos(a) * d, y = al.by - cy + Math.sin(a) * d, fl = z > 1 ? 0.35 + 0.65 * Math.abs(Math.cos(giro * 11 + i)) : 1, c = i % 4, al1 = clamp((1.5 - u) / 0.45, 0, 1);
      g.save(); g.globalAlpha = 0.3 * al1; g.fillStyle = '#12061f'; g.beginPath(); g.ellipse(x + 2 + z * 0.4, y + 3 + z * 0.5, 13 * s / k, 7 * s / k, a, 0, TAU); g.fill();
      g.globalAlpha = al1; g.translate(x, y - z * 0.35); g.rotate(a + giro * (6 + 6 * srnd(i, 936)) * (i % 2 ? 1 : -1)); g.scale((1 + z * 0.006), (1 + z * 0.006) * fl); g.drawImage(im, 660 * k, (2 + c * 64) * k, 70 * k, 64 * k, -35 * s / k, -32 * s / k, 70 * s / k, 64 * s / k);
      const b = Math.pow(Math.max(0, Math.sin(giro * 9 + i * 1.7)), 14); if (b > 0.1 && u < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = b * al1; g.drawImage(cdSoft('235,215,255'), -13, -13, 26, 26); } g.restore();
    }
  }
}
function mlCinta(g, o, x0, y0, x1, y1, f) {   // la melena dibuja el recorrido: mechones que ondean, se recogen hacia ella y sueltan copos
  const low = OPT.fx === 'bajo', L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, u0 = f * f * 0.9, al = Math.min(1, (1 - f) * 2.4), n = 16;
  const mecha = (fase, sep, W, col, a) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const u = u0 + (1 - u0) * i / n, w = W * Math.sin(Math.PI * Math.min(1, 0.06 + (i / n) * 0.62)) * (1 - f * 0.5), d = Math.sin(u * 8 - o.t * 16 + fase) * 7 * (1 - i / n) + sep * Math.sin(Math.PI * i / n), X = x0 + ux * L * u - uy * d, Y = y0 + uy * L * u + ux * d; A.push([X - uy * w, Y + ux * w]); B.push([X + uy * w, Y - ux * w]); } g.globalAlpha = al * a; g.fillStyle = col; g.beginPath(); for (const p of A) g.lineTo(p[0], p[1]); for (const p of B.reverse()) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
  g.save(); const h = shade(o.hc, -0.55), c = shade(o.hc, 0.45); mecha(0, 0, 13, h, 0.55); mecha(0, 0, 10.5, o.hc, 0.95); for (const [q, s] of [[1.6, 9], [3.4, -9]]) { mecha(q, s, 5.4, h, 0.6); mecha(q, s, 3.8, o.hc, 1); } mecha(0.5, -2, 4, c, 0.8); mecha(0.8, 3, 1.6, '#ffffff', 0.85);
  for (let i = 0, m = low ? 5 : 12; i < m; i++) { const u = srnd(i, 8101), s = srnd(i, 8102) < 0.5 ? -1 : 1, d = s * (10 + 26 * rkOut(f) * srnd(i, 8103)), r = (3 + 4 * srnd(i, 8104)) * (1 - f * 0.6), X = x0 + ux * L * u - uy * d, Y = y0 + uy * L * u + ux * d, a = srnd(i, 8105) * 3 + f * 3; g.globalAlpha = al; for (const [w, k] of [[2.6, h], [1.3, '#ffffff']]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); for (let j = 0; j < 3; j++) { const b = a + j * Math.PI / 3; g.moveTo(X - Math.cos(b) * r, Y - Math.sin(b) * r); g.lineTo(X + Math.cos(b) * r, Y + Math.sin(b) * r); } g.stroke(); } }
  g.restore();
}
let mlPl = null;
function mlPluma(g, x, y, L, rot, al, suma) {   // pluma dorada de largo L: raquis claro, barbas que se abren y dos cortes del viento
  if (!mlPl) {
    mlPl = document.createElement('canvas'); mlPl.width = 192; mlPl.height = 64; const q = mlPl.getContext('2d'); q.translate(6, 32); q.lineJoin = q.lineCap = 'round';
    const an = u => 21 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.16) / 0.84) ** 0.72)), 0.75) * (Math.abs(u - 0.5) < 0.012 || Math.abs(u - 0.74) < 0.01 ? 0.45 : 1), eje = u => 5 * Math.sin(u * 2.6);
    const borde = () => { q.beginPath(); q.moveTo(0, 0); for (let i = 0; i <= 60; i++) { const u = i / 60; q.lineTo(u * 178, eje(u) - an(u)); } for (let i = 60; i >= 0; i--) { const u = i / 60; q.lineTo(u * 178, eje(u) + an(u) * 0.8); } q.closePath(); };
    borde(); const G = q.createLinearGradient(0, 0, 178, 0); G.addColorStop(0, '#fff6d8'); G.addColorStop(0.45, '#ffd65c'); G.addColorStop(1, '#ff9a3c'); q.strokeStyle = '#8a4310'; q.lineWidth = 5; q.stroke(); q.fillStyle = G; q.fill(); q.save(); borde(); q.clip();
    for (let i = 0; i < 46; i++) { const u = 0.14 + i / 52, X = u * 178, Y = eje(u); for (const l of [-1, 1]) { q.strokeStyle = i % 2 ? 'rgba(255,250,225,.6)' : 'rgba(168,84,18,.4)'; q.lineWidth = 1.3; q.beginPath(); q.moveTo(X, Y); q.quadraticCurveTo(X + 9, Y + l * 9, X + 19, Y + l * 23); q.stroke(); } }
    q.restore(); q.strokeStyle = '#fffdf0'; q.lineWidth = 2.6; q.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 32; q[i ? 'lineTo' : 'moveTo'](u * 178, eje(u)); } q.stroke();
  }
  g.save(); g.globalAlpha = al; if (suma) g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(rot); g.drawImage(mlPl, -L / 2, -L / 6, L, L / 3); g.restore();
}
function mlVuelo(g, Q, x, y, suelo) {   // mientras dura la pluma: dos alas de oro que baten, luz a los pies y tres plumas que la rodean por delante y por detrás
  const t = game.t, low = OPT.fx === 'bajo', q = Q.bSpd, sale = clamp((3.75 - q) / 0.35, 0, 1), va = Math.min(1, q / 0.4), al = va * (q < 1 ? 0.6 + 0.4 * Math.sin(t * 22) : 1), b = Math.sin(t * 9), a = Q.angle || 0;
  if (suelo) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * al; const r = 44 + 4 * b; g.drawImage(cdSoft('255,190,70'), x - r, y - r, r * 2, r * 2); g.restore();
  g.save(); g.translate(x, y); g.rotate(a); for (const l of [-1, 1]) { g.save(); g.translate(-6, l * 10); g.rotate(l * (0.22 + 0.2 * b)); efAla(g, 0, 0, l, 0.34 * rkBack(sale) * (1 - 0.06 * b), 1 - 0.4 * Math.max(0, b), '#ffd9a0', al * sale, '#ff8a2c'); g.restore(); } g.restore();
    return;
  }
  for (let i = 0; i < (low ? 2 : 3); i++) { const c = t * 4.2 + i * TAU / 3, d = 40 + 4 * Math.sin(t * 3 + i * 2), X = x + Math.cos(c) * d, Y = y + Math.sin(c) * d; if (!low) for (let k = 3; k > 0; k--) mlPluma(g, x + Math.cos(c - k * 0.17) * d, y + Math.sin(c - k * 0.17) * d, 24, c - k * 0.17 - Math.PI / 2 - 0.5, 0.16 * al, true); mlPluma(g, X, Y, 26 * (0.9 + 0.1 * Math.cos(t * 7 + i)), c - Math.PI / 2 - 0.5, al); }
}
function drawMadelineAir(cx, cy) {
  const g = ctx;
  mlBadeAire(cx, cy);
  for (const Q of players) if (Q.c.id === 'madeline' && !Q.dead && Q.bSpd > 0 && Q.evoSec) mlVuelo(g, Q, Q.x - cx, Q.y - cy);
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 108) continue;   // solo las 'ml…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'mlghost') lgSilueta(g, o, x, y, o.a, 0.7 * (1 - f), efRGB(o.hc), 'madeline');   // silueta del impulso
    else if (o.k === 'mlcinta') mlCinta(g, o, x, y, o.x2 - cx, o.y2 - cy, f);
    else if (o.k === 'mlstreak') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#e0f2fe'; g.lineCap = 'round'; const ax = o.x2 - o.x, ay = o.y2 - o.y, L = Math.hypot(ax, ay) || 1; for (const s of [-1, 0, 1]) { g.lineWidth = s ? 1.5 : 3; const ox = -ay / L * s * 9, oy = ax / L * s * 9; efPua(g, x + ox, y + oy, o.x2 - cx + ox, o.y2 - cy + oy); } g.restore(); }
    else if (o.k === 'mldust') { const s = o.s * (0.6 + f); g.save(); g.globalAlpha = 0.5 * (1 - f); efVol(g, null, x - s, y - s, s * 2, s * 2); g.restore(); }
    else if (o.k === 'mltw') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = '#fecaca'; gmTwinkle(g, x, y - f * 8, 3.5); g.restore(); }
    else if (o.k === 'mlfeather') { const v = srnd(Math.floor(o.x * 7 + o.y * 3), 861); mlPluma(g, x + Math.sin(f * 6 + v * 9) * 7, y + f * 12, 17 * (1 - 0.4 * f), v * TAU + f * 4 * (v > 0.5 ? 1 : -1), 0.9 * (1 - f * f)); }
    else if (o.k === 'mlshard') { g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.rot); g.fillStyle = o.dark ? '#581c87' : '#4ade80'; g.beginPath(); g.moveTo(4, 0); g.lineTo(0, -2.5); g.lineTo(-3, 0); g.lineTo(0, 2.5); g.closePath(); g.fill(); g.strokeStyle = o.dark ? '#c084fc' : '#dcfce7'; g.lineWidth = 0.6; g.stroke(); g.restore(); }
  }
  g.globalAlpha = 1;
}
