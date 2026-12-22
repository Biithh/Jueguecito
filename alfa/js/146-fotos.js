'use strict';
// =============================================================== Mapas modelados en 3D
// El decorado de estos mapas se modela y se fotografía desde arriba con Blender (`arte/<mapa>.py` → img/arte/<mapa>.webp) y las colisiones, luces, fuegos y aguas
// salen del mismo guion (js/145-mapas-datos.js, `FT_DATA`). Aquí se dibuja la foto y todo lo que vive encima: agua, lava, copas, humo, animales, clima.
//   ftOn     ¿el mapa actual es una foto?      ftGen    colisiones       ftFloor  suelo + agua + vida a ras de suelo
//   ftLights luces con su parpadeo             ftAir    copas de los árboles, humo, niebla, nubes, copos…
// Para añadir un mapa: guion de Python con `datos('<mapa>')`, `arte/empaquetar.py` y su entrada en FT. Prefijo: ft

const FT = {};   // por mapa: { bg, copa: {tipo: [hoja, celdas]}, ground(g, t, low), air(g, t, low), pieces: [...] }
const ftOn = k => { k = k || curBiome; return !!(FT[k] && FT_DATA[k]); };
const ftArt = k => artGet(MOBILE ? k + '-m' : k);
let ftLast = null, ftIn = 0;
function ftGen() {   // lo que choca: igual en todos los jugadores, así que al invitado le basta el nombre del mapa
  const D = FT_DATA[curBiome], F = FT[curBiome]; for (const [x, y, w, h] of D.wall) mapWalls.push({ x, y, w, h, inv: true });
  for (const [x, y, r] of D.sol) props.push({ kind: 'cdsol', x, y, v: 0, s: 1, solid: r }); for (const [x, y, r] of D.agua) props.push({ kind: 'cdsol', x, y, v: 0, s: 1, solid: r, low: true });
  if (F.gen) F.gen(); baseWalls = mapWalls.slice(); solids = props.filter(o => o.solid); buildSolidGrid();
}
function ftPreload(k) { if (k && ftOn(k)) { ftArt(k); artGet(k + '-s'); } }
function ftThumb(k, g, S) { artGet(k + '-s'); const im = ARTS[k + '-s'], go = () => g.drawImage(im, 0, 0, S, S); g.fillStyle = BIOMES[k].base; g.fillRect(0, 0, S, S); if (im.ok) go(); else im.addEventListener('load', go); }
function ftFloor(cx, cy) {
  const g = ctx, F = FT[curBiome], big = ftArt(curBiome), sm = artGet(curBiome + '-s'), t = game.t, low = OPT.fx === 'bajo';
  if (ftLast !== curBiome) { ftLast = curBiome; ftIn = big ? 1 : 0; } ftIn = big ? Math.min(1, ftIn + 0.05) : 0;
  const put = im => { const K = im.naturalWidth / WORLD.w, x0 = Math.max(0, cx), y0 = Math.max(0, cy), x1 = Math.min(WORLD.w, cx + VW), y1 = Math.min(WORLD.h, cy + VH); if (x1 > x0 && y1 > y0) g.drawImage(im, x0 * K, y0 * K, (x1 - x0) * K, (y1 - y0) * K, x0 - cx, y0 - cy, x1 - x0, y1 - y0); };
  if (!big || ftIn < 1 || cx < 0 || cy < 0 || cx + VW > WORLD.w || cy + VH > WORLD.h) { g.fillStyle = F.bg || BIOMES[curBiome].base; g.fillRect(0, 0, VW, VH); if (sm) put(sm); }
  if (big) { g.globalAlpha = ftIn; put(big); g.globalAlpha = 1; }
  g.save(); g.translate(-cx, -cy);
  for (const W of FT_DATA[curBiome].poza || []) ftPoza(g, W, t, low);
  for (const [x, y, r] of FT_DATA[curBiome].fuego) if (cdSee(x, y, 90)) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(r / 11, r / 11); cdFire(g, 0, 0, t + x); g.restore(); }
  if (F.ground) F.ground(g, t, low);
  for (const Q of players) if (!Q.dead && Q.tunnel === undefined && F.wet && F.wet(Q.x, Q.y)) cdRipple(g, Q.x, Q.y, t);
  g.restore(); g.globalAlpha = 1;
}
// ---------------------------------------------------------------- aguas: [tipo, contorno, hueco…] con las coordenadas seguidas
const FT_AGUA = { agua: ['240,255,250', 1], gaseosa: ['235,255,255', 1.15], choco: ['255,206,160', 0.5], cueva: ['150,255,240', 0.9], lava: ['255,206,100', 0.7], hielo: ['255,255,255', 0.5] };
function ftPoza(g, W, t, low) {
  let B = W.box; if (!B) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const p = W[1]; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } B = W.box = [a, b, c - a, d - b]; W.path = new Path2D(); for (let k = 1; k < W.length; k++) { const q = W[k]; W.path.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) W.path.lineTo(q[i], q[i + 1]); W.path.closePath(); } }
  if (B[0] > cam.x + VW || B[1] > cam.y + VH || B[0] + B[2] < cam.x || B[1] + B[3] < cam.y) return; const k = W[0], [rgb, al] = FT_AGUA[k];
  if (k === 'lava') { g.save(); g.clip(W.path); g.globalCompositeOperation = 'lighter'; for (let y = Math.floor(Math.max(B[1], cam.y) / 150) * 150; y < Math.min(B[1] + B[3], cam.y + VH); y += 150) for (let x = Math.floor(Math.max(B[0], cam.x) / 150) * 150; x < Math.min(B[0] + B[2], cam.x + VW); x += 150) { const i = x * 7 + y * 13; g.globalAlpha = 0.13 + 0.11 * Math.sin(t * 1.1 + i); g.drawImage(cdSoft('255,120,30'), x + Math.sin(t * 0.3 + i) * 40 - 55, y + Math.cos(t * 0.24 + i) * 40 - 55, 260, 260); }
    if (!low) { g.lineCap = 'round'; const n = Math.min(90, Math.ceil(B[2] * B[3] / 5200)), sp = 34; for (let i = 0; i < n; i++) { const x = B[0] + (srnd(i, 471) * B[2] + t * sp * (0.7 + srnd(i, 472) * 0.6)) % B[2], y = B[1] + srnd(i, 473) * B[3] + Math.sin(x * 0.02 + i) * 9, L = 16 + srnd(i, 474) * 30; if (!cdSee(x, y, 50)) continue; g.globalAlpha = 0.5 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 2)); g.strokeStyle = i % 3 ? '#ffd27a' : '#fff3c4'; g.lineWidth = 2 + srnd(i, 475) * 3; g.beginPath(); g.moveTo(x - L, y - Math.sin(x * 0.02 + i) * 4); g.quadraticCurveTo(x, y + 5, x + L, y + Math.sin(x * 0.02 + i) * 4); g.stroke(); } }
    g.restore(); }
  if (low) return; g.save(); if (k === 'lava') g.globalCompositeOperation = 'lighter'; cdWater(g, null, B[0], B[1], B[2], B[3], k === 'choco' ? t * 0.35 : k === 'lava' ? t * 0.3 : t, al, rgb, W.path); g.restore();
  const n = Math.min(26, Math.ceil(B[2] * B[3] / 9000)); if (k === 'choco' || k === 'lava' || k === 'gaseosa') for (let i = 0; i < n; i++) {   // burbujas que se hinchan y revientan
    const sp = k === 'gaseosa' ? 0.8 : 0.32, c = t * sp + srnd(i, 201), f = c % 1, q = Math.floor(c), x = B[0] + srnd(q * 5 + i, 202) * B[2], y = B[1] + srnd(q * 5 + i, 203) * B[3]; if (!cdSee(x, y, 30)) continue; if (!ftIn2D(g, W, x, y)) continue;
    const R = (k === 'gaseosa' ? 3 : 6) + srnd(i, 204) * (k === 'gaseosa' ? 4 : 8); if (f < 0.72) { const r = R * Math.sin(f / 0.72 * Math.PI / 2); g.globalAlpha = k === 'gaseosa' ? 0.6 : 0.95; g.fillStyle = k === 'lava' ? '#ffb23e' : k === 'choco' ? '#8a5230' : 'rgba(230,255,255,.35)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (k !== 'gaseosa') { g.strokeStyle = k === 'lava' ? '#fff0a8' : '#5d3219'; g.lineWidth = 1.6; g.stroke(); } else { g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.stroke(); } g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.24, 0, TAU); g.fill(); }
    else { const u = (f - 0.72) / 0.28; g.globalAlpha = 0.8 * (1 - u); g.strokeStyle = k === 'lava' ? '#ffd97a' : k === 'choco' ? '#d79a6a' : '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * (1 + u * 1.1), 0, TAU); g.stroke(); if (k === 'lava') { g.fillStyle = '#ffe08a'; for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + i; g.beginPath(); g.arc(x + Math.cos(a) * R * (1 + u * 2), y + Math.sin(a) * R * (1 + u * 2) - Math.sin(u * Math.PI) * 9, 2 * (1 - u) + 0.4, 0, TAU); g.fill(); } } } } g.globalAlpha = 1;
}
const ftTest = document.createElement('canvas').getContext('2d');
const ftIn2D = (g, W, x, y) => ftTest.isPointInPath(W.path, x, y);
// ---------------------------------------------------------------- luces y copas
function ftLights(L, glows, cx, cy) { const t = game.t; for (const [x, y, r, rgb, fl] of FT_DATA[curBiome].luz) if (cdSee(x, y, r)) { const f = 1 - fl * (0.5 + 0.5 * Math.sin(t * 9 + x * 0.13) * Math.sin(t * 5.3 + y * 0.07)); L(x, y, r * 2 * f, 0.9); if (glows) { ctx.globalAlpha = 0.24 * f; ctx.drawImage(cdSoft(rgb), x - cx - r, y - cy - r, r * 2, r * 2); } } }
const FT_COPA = { v: ['ciudadela-piezas', s => [130 + s * 260, 130]], r: ['ciudadela-piezas', s => [130 + s * 260, 390]], n: ['ciudadela-piezas', () => [910, 390]], o: ['ciudadela-piezas', () => [910, 130]] };   // hoja y centro de cada copa (radio 100 en una celda de 256)
function ftPiece(g, name, sx, sy, sw, sh, x, y, k = 1, rot = 0) { const im = artGet(name); if (!im) return; const K = im.naturalWidth / 1040; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(k, k); g.drawImage(im, (sx - sw / 2) * K, (sy - sh / 2) * K, sw * K, sh * K, -sw / 2, -sh / 2, sw, sh); g.restore(); }   // hojas de piezas: 1040 px de ancho a escala 1
function ftAir(cx, cy) {
  const g = ctx, t = game.t, F = FT[curBiome], low = OPT.fx === 'bajo', D = FT_DATA[curBiome]; g.save(); g.translate(-cx, -cy);
  for (let i = 0; i < D.copa.length; i++) { const T = D.copa[i], [x, y, r, k, s] = T; if (!cdSee(x, y, r + 30)) continue; const C = (F.copa && F.copa[k]) || FT_COPA[k]; if (!C) continue; const near = players.some(Q => !Q.dead && Q === me && d2(Q.x, Q.y, x, y) < (r * 0.95 + 8) ** 2), to = near ? 0.34 : 1; T.al = T.al === undefined ? to : T.al + (to - T.al) * 0.12; g.globalAlpha = T.al; const [sx, sy] = C[1](s); ftPiece(g, C[0], sx, sy, 256, 256, x + Math.sin(t * 0.8 + i * 1.7) * 2.4, y + Math.cos(t * 0.7 + i) * 1.6, r / 100 * (1 + 0.01 * Math.sin(t * 1.1 + i))); }
  g.globalAlpha = 1; if (F.air) F.air(g, t, low); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// ---------------------------------------------------------------- ayudantes de ambiente
function ftDrift(g, n, seed, sp, wind, draw, inside) {   // n motas que flotan por la pantalla ancladas al mundo
  const cw = VW + 140, ch = VH + 140; for (let i = 0; i < n; i++) { const v = sp * (0.6 + srnd(i, seed) * 0.8), X = ((srnd(i, seed + 1) * cw + game.t * wind * (0.6 + srnd(i, seed + 2)) + Math.sin(game.t * 0.8 + i) * 18 - cam.x) % cw + cw) % cw - 70 + cam.x, Y = ((srnd(i, seed + 3) * ch + game.t * v - cam.y) % ch + ch) % ch - 70 + cam.y; if (!inside || inside(X, Y)) draw(X, Y, i); }
}
function ftSmoke(g, x, y, t, rgb, s = 1, seed = 0) { if (!cdSee(x + 60 * s, y, 170 * s)) return; for (let k = 0; k < 7; k++) { const f = (t * 0.16 + k / 7 + seed) % 1, r = (9 + f * 26) * s; g.globalAlpha = 0.42 * Math.sin(Math.PI * Math.min(1, f * 1.3 + 0.05)) * (1 - f * 0.4); g.drawImage(cdSoft(rgb), x + (f * 95 + Math.sin(f * 7 + k) * 7) * s - r, y - (f * 34 - Math.cos(f * 6 + k) * 5) * s - r, r * 2, r * 2); } g.globalAlpha = 1; }
function ftFog(g, t, x0, y0, x1, y1, rgb, al, n, seed) { for (let i = 0; i < n; i++) { const r = 130 + srnd(i, seed) * 150, w = x1 - x0 + r * 2, x = x0 - r + ((srnd(i, seed + 1) * w + t * (8 + srnd(i, seed + 2) * 10)) % w), y = y0 + srnd(i, seed + 3) * (y1 - y0) + Math.sin(t * 0.2 + i) * 20; if (!cdSee(x, y, r)) continue; g.globalAlpha = al * (0.7 + 0.3 * Math.sin(t * 0.5 + i)) * Math.min(1, (x - x0 + r) / r, (x1 + r - x) / r); g.drawImage(cdSoft(rgb), x - r, y - r * 0.62, r * 2, r * 1.24); } g.globalAlpha = 1; }
const ftMari = (g, x, y, a, s, t, i, c1, c2) => { const f = Math.abs(Math.sin(t * 13 + i)); g.save(); g.translate(x, y); g.rotate(a); for (const q of [-1, 1]) { g.save(); g.scale(1, q * (0.25 + 0.75 * f)); g.fillStyle = c1; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.9, -s * 1.5, s * 1.6, -s * 0.9, s * 0.15, -0.4); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * 0.2, -s * 1.2, -s * 1.3, -s * 0.9, -s * 0.5, -0.3); g.fill(); g.restore(); } g.strokeStyle = '#2a1c33'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-s * 0.45, 0); g.lineTo(s * 0.5, 0); g.stroke(); g.restore(); };   // mariposa: cuatro alas que baten
let copaCv = null; const copaAl = {};
function ftCopon(g, t, name, x, y, S, rx, ry) {   // copa enorme (S px de lado, centrada en x, y): se abre solo un claro difuminado alrededor de quien pasa por debajo
  if (!cdSee(x, y, S * 0.52)) return; const im = artGet(name); if (!im) return; const near = Math.hypot((me.x - x) / rx, (me.y - y) / ry) < 1, al = copaAl[name] = clamp((copaAl[name] || 0) + (near ? 0.07 : -0.07), 0, 1), X = x - S / 2 + Math.sin(t * 0.6) * 2, Y = y - S / 2 + Math.cos(t * 0.5) * 1.5;
  if (al <= 0) { g.drawImage(im, X, Y, S, S); return; } const c = copaCv || (copaCv = document.createElement('canvas')); if (c.width !== S) c.width = c.height = S; const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, S, S); q.drawImage(im, 0, 0, S, S); q.globalCompositeOperation = 'destination-out';
  const px = me.x - X, py = me.y - Y, R = 150, d = q.createRadialGradient(px, py, 0, px, py, R); d.addColorStop(0, `rgba(0,0,0,${0.92 * al})`); d.addColorStop(0.55, `rgba(0,0,0,${0.86 * al})`); d.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = d; q.fillRect(px - R, py - R, R * 2, R * 2); g.drawImage(c, X, Y);
}
function ftWalk(P, t, sp) {   // paseo por una línea de puntos, ida y vuelta: [x, y, ángulo, andando]
  if (!P.L) { P.L = [0]; for (let i = 1; i < P.length; i++) P.L.push(P.L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); } const T = P.L[P.L.length - 1], per = 2 * T / sp + 6; let u = t % per, d, dir = 1; if (u < T / sp) d = u * sp; else if (u < T / sp + 3) d = T; else if (u < 2 * T / sp + 3) { d = T - (u - T / sp - 3) * sp; dir = -1; } else { d = 0; dir = -1; }
  let i = 1; while (i < P.length - 1 && P.L[i] < d) i++; const f = (d - P.L[i - 1]) / (P.L[i] - P.L[i - 1] || 1), a = P[i - 1], b = P[i], rest = d === T || d === 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2((b[1] - a[1]) * dir, (b[0] - a[0]) * dir), !rest];
}
function ftWalker(g, name, sx, sy, sw, W, t, k, bob = 1, seed = 0) { const [x, y, a, go] = W; if (!cdSee(x, y, 60)) return; { const q = sw * k * 0.3; g.globalAlpha = 0.5; g.drawImage(cdSoft('8,12,30'), x + 3 - q * 1.25, y + 4 - q * 1.1, q * 2.5, q * 2.3); g.globalAlpha = 1; } const s = go ? Math.sin(t * 9 + seed) : 0; ftPiece(g, name, sx, sy, sw, sw, x, y + Math.abs(s) * -1.5 * bob, k, a + s * 0.12 * bob); }

// =============================================================== Los cinco reinos (mapa `ooo`)
{
  const HOJA = 'ooo-piezas', PAS = [[[1120, 632], [1290, 646], [1420, 676], [1500, 640]], [[2050, 520], [2200, 600], [2330, 560]], [[700, 480], [860, 540], [980, 480]], [[2700, 420], [2820, 500], [2980, 470]]];
  const GUA = [[[1500, 1385], [1420, 1372], [1300, 1384]], [[1712, 1385], [1790, 1372], [1910, 1384]]];
  const HAB = i => [65 + (i % 8) * 130, 325 + (i >> 3) * 130];   // celdas de los habitantes: 0 piruleta, 1 gominola, 2 galleta, 3 pastelito, 4 reina, 5 yeti, 6 farolero, 7 dragoncito, 8 señor de la forja, 9 salamandra, 10 caracol, 11 búho
  const VEC = [[0, 24, [[884, 966], [1010, 960], [1150, 948], [1262, 956]]], [1, 19, [[1240, 976], [1100, 966], [960, 982], [872, 1000], [790, 1052]]], [2, 27, [[720, 940], [770, 900], [842, 912], [876, 966], [866, 1020]]], [3, 17, [[610, 1000], [700, 992], [742, 1022]]],
    [2, 25, [[1940, 954], [2070, 962], [2190, 954], [2300, 962]]], [0, 18, [[2310, 990], [2200, 974], [2080, 984], [1950, 974]]], [3, 20, [[2470, 930], [2462, 1000], [2410, 1050], [2330, 1030]]], [1, 23, [[2480, 976], [2560, 988], [2650, 1034], [2712, 1108]]], [3, 16, [[1330, 780], [1290, 900], [1282, 1010], [1330, 1130]]], [1, 18, [[1872, 780], [1912, 900], [1920, 1010], [1880, 1120]]]];
  const SAL = [[[700, 2985], [780, 2960], [900, 2985], [980, 2960]], [[2300, 2990], [2360, 2910], [2480, 2920], [2560, 2990]], [[330, 2660], [380, 2740], [500, 2790]]], CAR = [[1080, 1960], [1170, 1930], [1260, 1950], [1330, 1905]];
  const quieto = (g, i, x, y, k, a, t, r = 0.03) => { if (cdSee(x, y, 60)) ftPiece(g, HOJA, ...HAB(i), 130, 130, x, y, k * (1 + r * Math.sin(t * 1.6 + i)), a); };
  // ---- el dragón despierta: al acercarse alguien se le encienden los ojos, una ola de brasas le recorre la espina y resopla humo
  const DR = []; for (let i = 0; i < 26; i++) { const u = 0.1 + 2.9 * i / 25; DR.push([620 + Math.cos(u) * 150 * (1 - u * 0.05), 3070 + Math.sin(u * 1.5) * 52]); } let drK = 0, drT = 0;
  function dragonVivo(g, t, low) {
    if (!cdSee(640, 3080, 260)) { drK = 0; return; } const cerca = players.some(Q => !Q.dead && d2(Q.x, Q.y, 660, 3080) < 250 * 250); if (cerca && drK < 0.02) drT = t; drK = clamp(drK + (cerca ? 0.03 : -0.012), 0, 1); if (drK <= 0) return;
    const hx = DR[0][0] + 34, hy = DR[0][1] - 14, u = t - drT; g.save(); g.globalCompositeOperation = 'lighter';
    DR.forEach(([x, y], i) => { const w = Math.max(0, 1 - Math.abs((u * 11) % 46 - i) / 5), a = drK * (0.16 + 0.75 * w); g.globalAlpha = a; const q = 20 + 22 * w; g.drawImage(cdSoft('255,120,30'), x - q, y - q, q * 2, q * 2); g.drawImage(cdSoft('255,225,150'), x - q * 0.4, y - q * 0.4, q * 0.8, q * 0.8); });
    for (const q of [-1, 1]) { const x = hx + 6 + q * 4, y = hy - 3 + q * 9, z = 9 + 2 * Math.sin(t * 9); g.globalAlpha = drK; g.drawImage(cdSoft('255,90,20'), x - z * 1.8, y - z * 1.8, z * 3.6, z * 3.6); g.drawImage(cdSoft('255,240,180'), x - z * 0.7, y - z * 0.7, z * 1.4, z * 1.4); }
    if (!low) for (let i = 0; i < 14; i++) { const f = (t * 0.6 + srnd(i, 441)) % 1, [x, y] = DR[i * 2 % 26 | 0]; g.globalAlpha = drK * Math.sin(Math.PI * f); g.fillStyle = i % 2 ? '#ffb04a' : '#ffe39a'; g.beginPath(); g.arc(x + Math.sin(t * 2 + i) * 9, y - f * 58, 1.9 * (1 - f * 0.5), 0, TAU); g.fill(); }
    g.restore(); if (!low) { const v = u % 4.2; if (v < 1.9) for (let i = 0; i < 12; i++) { const f = v / 1.9 - i * 0.035; if (f <= 0 || f >= 1) continue; const a = -0.4 + (srnd(i, 443) - 0.5) * 0.7, d = 22 + f * 105, z = 9 + f * 26; g.globalAlpha = drK * 0.42 * Math.sin(Math.PI * f); g.drawImage(cdSoft(i % 3 ? '205,195,200' : '255,150,70'), hx + 30 + Math.cos(a) * d - z, hy - 13 + Math.sin(a) * d - f * 16 - z, z * 2, z * 2); } } g.globalAlpha = 1;
  }
  // ---- el foso entra en erupción cada 24 s: la lava sube de brillo, saltan tres géiseres y barre las murallas un resplandor (solo se ve; no hace daño)
  function erupcion(g, t, low) {
    const T = 24, u = t % T, n = Math.floor(t / T); if (u > 7 || !cdSee(1600, 2905, 420)) return; const k = Math.sin(Math.PI * clamp(u / 7, 0, 1)); g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.34 * k; g.drawImage(cdSoft('255,110,25'), 1180, 2485, 840, 840); if (low) { g.restore(); return; }
    for (let j = 0; j < 3; j++) { const a = srnd(n * 3 + j, 451) * TAU, x = 1600 + Math.cos(a) * 238, y = 2905 + Math.sin(a) * 215, v = (u - 1 - j * 1.4) / 2.4; if (v <= 0 || v >= 1 || (Math.abs(x - 1600) < 70 && y < 2905)) continue; const h = Math.sin(Math.PI * v);
      g.save(); g.beginPath(); g.arc(1600, 2905, 262, 0, TAU); g.arc(1600, 2905, 208, 0, TAU, true); g.clip(); for (let q = 0; q < 2; q++) for (let i = 0; i < 20; i++) { const b = i * TAU / 20 + q, d = 12 + (v + q * 0.2) * 40; g.globalAlpha = 0.4 * (1 - v); g.drawImage(cdSoft('255,150,40'), x + Math.cos(b) * d - 10, y + Math.sin(b) * d * 0.8 - 8, 20, 16); } g.restore();
      for (let i = 0; i < 26; i++) { const f = (v * 2.2 + srnd(i, 452)) % 1, b = srnd(i, 453) * TAU, d = f * (18 + srnd(i, 454) * 46), z = (11 - f * 7) * (0.7 + h); g.globalAlpha = h * (1 - f); g.drawImage(cdSoft(i % 3 ? '255,120,25' : '255,225,140'), x + Math.cos(b) * d - z, y + Math.sin(b) * d * 0.8 - Math.sin(Math.PI * f) * 62 - z, z * 2, z * 2); } }
    g.restore(); g.globalAlpha = 1;
  }
  // ---- el castillo es una caja de música: cada 30 s la aguja lanza fuegos artificiales de azúcar que se reflejan en el foso
  const PIRO = ['255,110,170', '120,225,255', '255,220,90', '190,140,255', '140,240,160'];
  function cajaMusica(g, t, low) {
    if (low || !cdSee(1600, 960, 420)) return; const T = 30, u = t % T, n = Math.floor(t / T); if (u > 11) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 8; j++) { const v = (u - j * 1.15) / 2.6; if (v <= 0 || v >= 1) continue; const a = srnd(n * 8 + j, 461) * TAU, R = 110 + srnd(n * 8 + j, 462) * 120, X = 1600 + Math.cos(a) * R, Y = 880 + Math.sin(a) * R * 0.7, rgb = PIRO[(n + j) % 5];
      if (v < 0.28) { const f = v / 0.28, x = 1600 + (X - 1600) * f, y = 945 + (Y - 945) * f; for (let q = 0; q < 6; q++) { const b = 1 - q / 6; g.globalAlpha = b * 0.9; g.drawImage(cdSoft('255,240,200'), x - (X - 1600) * q * 0.03 - 5 * b, y - (Y - 945) * q * 0.03 - 5 * b, 10 * b, 10 * b); } continue; }
      const f = (v - 0.28) / 0.72, e = 1 - (1 - f) ** 3, al = 1 - f * f, forma = (n + j) % 3; g.globalAlpha = 0.5 * (1 - f) ** 2; g.drawImage(cdSoft(rgb), X - 120, Y - 120, 240, 240);
      for (let i = 0; i < 38; i++) { const b = i * TAU / 38, r = (forma === 1 ? 0.62 + 0.38 * Math.cos(b * 5) : forma === 2 ? 0.55 + 0.45 * Math.abs(Math.sin(b * 1.5)) : 1) * 92 * e, x = X + Math.cos(b) * r, y = Y + Math.sin(b) * r + f * f * 26, z = (i % 2 ? 5 : 7) * (1 - f * 0.6); g.globalAlpha = al * (0.65 + 0.35 * Math.sin(t * 22 + i * 3)); g.drawImage(cdSoft(i % 3 ? rgb : '255,250,235'), x - z, y - z, z * 2, z * 2); if (i % 4 === 0) { g.globalAlpha = al * 0.5; g.strokeStyle = `rgba(${rgb},.8)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X + Math.cos(b) * r * 0.72, Y + Math.sin(b) * r * 0.72 + f * f * 18); g.lineTo(x, y); g.stroke(); } }
      g.globalAlpha = 0.5 * (1 - f); const ra = Math.atan2(Y - 960, X - 1600), fx = 1600 + Math.cos(ra) * 238, fy = 960 + Math.sin(ra) * 238; g.drawImage(cdSoft(rgb), fx - 60, fy - 34, 120, 68); }   // reflejo en el foso
    g.restore(); g.globalAlpha = 1;
  }
  FT.ooo = {
    bg: '#6fae52', copa: { dulce: [HOJA, s => [130 + s * 260, 130]] },
    ground(g, t, low) {
      PAS.forEach((P, i) => { for (let k = 0; k < (i ? 1 : 3); k++) ftWalker(g, HOJA, 845, 65, 120, ftWalk(P, t - k * 0.9 + i * 11, 34), t, 0.42, 1, k * 2 + i); });   // pingüinos en fila
      GUA.forEach((P, i) => ftWalker(g, HOJA, 845, 195, 130, ftWalk(P, t + i * 4, 40), t, 0.5, 0.6, i));   // caballeros barquillo de ronda
      VEC.forEach(([q, v, P], i) => ftWalker(g, HOJA, ...HAB(q), 130, ftWalk(P, t + i * 5.3, v), t, 0.4, 1, i));   // vecinos de paseo por la villa
      { const a = t * 0.32 + Math.sin(t * 0.5) * 0.4, x = 1600 + Math.cos(a) * 68, y = 338 + Math.sin(a) * 68; ftWalker(g, HOJA, ...HAB(5), 130, [x, y, a + TAU / 4, true], t * 0.55, 0.52, 1.3); }   // el yeti da vueltas a su cristal
      quieto(g, 4, 1600, 1118, 0.42, TAU / 4 + Math.sin(t * 0.6) * 0.25, t); quieto(g, 7, 771, 1690, 0.72, 0.5, t, 0.035); if (cdSee(1600, 2992, 120)) { const f = 0.5 + 0.5 * Math.sin(t * 1.6); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.25 * f; g.drawImage(cdSoft('255,120,30'), 1530, 2922, 140, 140); g.restore(); g.globalAlpha = 1; quieto(g, 8, 1600, 2990, 0.78, -TAU / 4 + Math.sin(t * 0.5) * 0.12, t); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 + 0.5 * f; ftPiece(g, HOJA, ...HAB(8), 130, 130, 1600, 2990, 0.78, -TAU / 4 + Math.sin(t * 0.5) * 0.12); const ja = -TAU / 4 + Math.sin(t * 0.5) * 0.12, jx = Math.cos(ja), jy = Math.sin(ja); for (const q of [-1, 1]) { const ex = 1600 + jx * 15 - jy * q * 8, ey = 2990 + jy * 15 + jx * q * 8; g.globalAlpha = 0.85; g.drawImage(cdSoft('255,170,40'), ex - 11, ey - 11, 22, 22); g.drawImage(cdSoft('255,255,220'), ex - 4.5, ey - 4.5, 9, 9); } g.restore(); for (let q = 0; q < 5; q++) { const b = ja + Math.PI + (q - 2) * 0.62; g.save(); g.translate(1600 + Math.cos(b) * 17, 2990 + Math.sin(b) * 17); g.scale(0.5, 0.62); cdFire(g, 0, 0, t + q * 0.7); g.restore(); } g.globalAlpha = 1; }   // el señor del fuego: corona de llamas y ojos encendidos
      dragonVivo(g, t, low); erupcion(g, t, low); quieto(g, 11, 2996, 1634, 0.44, -0.7 + Math.sin(t * 0.4) * 0.3, t);
      if (cdSee(771, 1690, 60) && !low) for (let k = 0; k < 3; k++) { const f = (t * 0.3 + k / 3) % 1; g.globalAlpha = Math.sin(Math.PI * f) * 0.9; g.fillStyle = '#ffffff'; g.font = `800 ${10 + f * 9}px sans-serif`; g.fillText('z', 806 + f * 26 + Math.sin(f * 7) * 4, 1690 - f * 34); g.globalAlpha = 1; }   // el dragoncito duerme sobre el tesoro
      SAL.forEach((P, i) => ftWalker(g, HOJA, ...HAB(9), 130, ftWalk(P, t + i * 6, 46), t * 1.4, 0.55, 1.4, i)); ftWalker(g, HOJA, ...HAB(10), 130, ftWalk(CAR, t, 6), t * 0.3, 0.36, 0.4);
      { const u = t * 0.22, x = 2570 + Math.cos(u) * 130, y = 2330 + Math.sin(u * 2) * 46, a = Math.atan2(Math.cos(u * 2) * 92, -Math.sin(u) * 130); if (cdSee(x, y, 140)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 + 0.08 * Math.sin(t * 7); const lx = x + Math.cos(a) * 24, ly = y + Math.sin(a) * 24; g.drawImage(cdSoft('255,200,110'), lx - 80, ly - 80, 160, 160); g.restore(); g.globalAlpha = 0.22; g.fillStyle = '#0b1020'; g.beginPath(); g.ellipse(x + 14, y + 20, 17, 13, a, 0, TAU); g.fill(); g.globalAlpha = 0.9; ftPiece(g, HOJA, ...HAB(6), 130, 130, x, y + Math.sin(t * 1.8) * 3, 0.58, a); g.globalAlpha = 1; } }   // el farolero flota por la gruta
    },
    air(g, t, low) {
      ftCopon(g, t, 'ooo-fuerte', 775, 1690, 780, 330, 300); cajaMusica(g, t, low);
      if (low) return;
      ftDrift(g, 60, 301, 70, 26, (x, y, i) => { g.globalAlpha = 0.9 * clamp((640 - y) / 90, 0, 1); if (g.globalAlpha > 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 1.4 + srnd(i, 310) * 2.2, 0, TAU); g.fill(); } }, (x, y) => y < 640);   // nieve
      ftDrift(g, 34, 321, 24, 14, (x, y, i) => { const c = ['#ff8fc2', '#fff3a8', '#9fe8ff', '#d3b0ff', '#b8f5c0'][i % 5]; g.save(); g.globalAlpha = 0.85; g.translate(x, y); g.rotate(t * (0.6 + srnd(i, 322)) + i); g.fillStyle = c; cdRR(g, -4.5, -1.6, 9, 3.2, 1.6); g.fill(); g.restore(); }, (x, y) => y > 640 && y < 1370);   // virutas de azúcar
      ftDrift(g, 26, 341, 16, 20, (x, y, i) => { const f = Math.sin(t * 3 + i * 2); g.save(); g.globalAlpha = 0.9; g.translate(x, y); g.rotate(t * 0.7 + i); g.fillStyle = i % 3 ? '#fffdf4' : '#ffe48a'; g.beginPath(); g.ellipse(0, 0, 3.4, 1.6 + Math.abs(f), 0, 0, TAU); g.fill(); g.restore(); }, (x, y) => y > 1390 && y < 2050);   // vilanos
      ftFog(g, t, 0, 2080, 3200, 2600, '178,160,226', 0.3, 30, 361);   // niebla del cementerio
      for (let i = 0; i < 12; i++) { const c = t * 0.12 + srnd(i, 381), q = Math.floor(c), f = c % 1, x = srnd(q * 3 + i, 382) * 2500, y = 2120 + srnd(q * 3 + i, 383) * 420 - f * 60; if (!cdSee(x, y, 40)) continue; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * Math.sin(Math.PI * f); const s = 13 + 4 * Math.sin(t * 5 + i); g.drawImage(cdSoft('150,190,255'), x + Math.sin(t + i) * 24 - s, y - s, s * 2, s * 2); g.drawImage(cdSoft('240,250,255'), x + Math.sin(t + i) * 24 - s * 0.35, y - s * 0.35, s * 0.7, s * 0.7); g.globalCompositeOperation = 'source-over'; }   // fuegos fatuos
      g.globalCompositeOperation = 'lighter'; ftDrift(g, 46, 401, -46, 12, (x, y, i) => { const a = 0.5 + 0.5 * Math.sin(t * 6 + i * 3); g.globalAlpha = (0.4 + 0.6 * a) * clamp((y - 2620) / 80, 0, 1); const s = 3 + srnd(i, 402) * 4; g.drawImage(cdSoft(i % 3 ? '255,150,50' : '255,220,130'), x - s, y - s, s * 2, s * 2); }, (x, y) => y > 2620); g.globalCompositeOperation = 'source-over';   // ascuas
    },
  };
}

// =============================================================== Sanctum
{
  const HOJA = 'sanctum-piezas', C = 1600, pol = (r, a) => [C + Math.cos(a * Math.PI / 180) * r, C + Math.sin(a * Math.PI / 180) * r], MOL = pol(610, -158), PIL = [0, 1, 2, 3, 4, 5, 6, 7].map(i => pol(374, 22.5 + 45 * i));
  const CIE = [[[640, 1010], [560, 1120], [430, 1150], [330, 1250]], [[2560, 2230], [2700, 2160], [2860, 2180], [2960, 2090]], [[1230, 2980], [1080, 2900], [900, 3000]]];
  const HIVES = [0, 1, 2, 3, 4, 5].map(i => pol(700 + (i % 2) * 36, -29 + i * 4.4));
  const copas = { b: [HOJA, () => [130, 650]] }; 'mtrg'.split('').forEach((k, i) => { copas[k] = [HOJA, v => [130 + i * 260, 130 + v * 260]]; });
  const mari = ftMari;
  let shieldA = null;
  function shieldSpr() {   // cúpula de energía: celdas hexagonales que se ven solo cerca del borde
    if (shieldA) return shieldA; const S = 760, c = shieldA = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = SANC.dome, o = S / 2; const q = g.createRadialGradient(o, o, R * 0.62, o, o, R); q.addColorStop(0, 'rgba(120,220,255,0)'); q.addColorStop(0.8, 'rgba(120,220,255,.12)'); q.addColorStop(1, 'rgba(170,240,255,.42)'); g.fillStyle = q; g.beginPath(); g.arc(o, o, R, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(o, o, R, 0, TAU); g.clip(); g.lineWidth = 1.3; const h = 26; for (let j = -17; j <= 17; j++) for (let i = -17; i <= 17; i++) { const u = (i + (j & 1) * 0.5) * h * 1.732, v = j * h * 1.5, d = Math.hypot(u, v) / R; if (d < 0.55 || d > 1.1) continue; const k = 1 - 0.35 * d * d, x = o + u * k * 1.3, y = o + v * k * 1.3, dd = Math.hypot(x - o, y - o) / R; if (dd < 0.6) continue; g.strokeStyle = `rgba(200,245,255,${Math.min(0.5, (dd - 0.6) * 1.1)})`; g.beginPath(); for (let n = 0; n < 6; n++) { const a = n * TAU / 6 + TAU / 12; g.lineTo(x + Math.cos(a) * h * k, y + Math.sin(a) * h * k); } g.closePath(); g.stroke(); } g.restore();
    return c;
  }
  FT.sanctum = {
    bg: '#3f7a4a', copa: copas,
    ground(g, t, low) {
      const im = ftArt('sanctum'); if (im && cdSee(2790, 420, 120)) {   // el vórtice gira: es el propio remolino de la foto dando vueltas, en dos anillos a distinta velocidad
        const K = im.naturalWidth / WORLD.w; for (const [r, w] of [[94, 0.35], [52, 0.8]]) { g.save(); g.translate(2790, 420); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.rotate(t * w); g.drawImage(im, (2790 - r) * K, (420 - r) * K, r * 2 * K, r * 2 * K, -r, -r, r * 2, r * 2); g.restore(); }
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 + 0.2 * Math.sin(t * 2); g.drawImage(cdSoft('140,255,200'), 2790 - 60, 420 - 60, 120, 120); g.restore();
      }
      CIE.forEach((P, i) => ftWalker(g, HOJA, 650, 650, 250, ftWalk(P, t + i * 7, 30), t, 0.36, 0.5, i));   // ciervos lunares
      const e = game.ecl || 0, S = SANC, pul = 0.5 + 0.5 * Math.sin(t * (2 + e * 4));
      if (cdSee(S.x, S.y, S.dome + 40)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.2 + 0.08 * pul + e * 0.6; g.drawImage(shieldSpr(), S.x - 380, S.y - 380);
        for (let i = 0; i < 8; i++) { const [x, y] = PIL[i], a = Math.atan2(y - C, x - C), f = (t * 0.35 + i / 8) % 1; g.globalAlpha = (0.35 + 0.65 * e) * (0.7 + 0.3 * pul); const r = 26 + 10 * pul; g.drawImage(cdSoft('140,235,255'), x - r, y - r, r * 2, r * 2); g.strokeStyle = 'rgba(190,245,255,.9)'; g.lineWidth = 2 + e * 2; g.globalAlpha = (0.25 + 0.6 * e) * Math.sin(Math.PI * f); g.beginPath(); g.arc(C, C, S.dome, a + f * TAU / 8, a + f * TAU / 8 + 0.22); g.stroke(); }   // pilones y chispa que recorre el borde de uno a otro
        g.restore(); }
      if (e > 0.01) { g.save(); g.globalAlpha = 0.85 * e; g.lineWidth = 3; g.strokeStyle = '#c9f6ff'; circle(S.x, S.y, S.dome); g.stroke(); g.restore(); }
    },
    air(g, t, low) {
      if (cdSee(MOL[0], MOL[1], 150)) { g.save(); g.globalAlpha = 0.25; g.fillStyle = '#0b1020'; g.translate(MOL[0] + 26, MOL[1] + 30); g.rotate(t * 0.55); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillRect(22, 3, 92, 25); } g.restore(); g.globalAlpha = 1; ftPiece(g, HOJA, 390, 650, 250, 250, MOL[0], MOL[1], 1, t * 0.55); }   // aspas del molino con su sombra
      if (low) return;
      ftDrift(g, 40, 501, 22, 26, (x, y, i) => { const c = ['#ff9ad0', '#ffd0e8', '#c9a4ff', '#ffe08a', '#8fe0ff'][i % 5], f = Math.sin(t * 2.4 + i); g.save(); g.globalAlpha = 0.85; g.translate(x, y); g.rotate(t * 0.9 + i); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 4.2, 1.2 + Math.abs(f) * 1.8, 0, 0, TAU); g.fill(); g.restore(); });   // pétalos de los campos
      for (let i = 0; i < 34; i++) {   // mariposas: de colores en los campos y luminosas en el bosque
        const bos = i > 17, a0 = srnd(i, 521) * 360, [ox, oy] = bos ? [120 + srnd(i, 522) * 2960, srnd(i, 523) < 0.5 ? 90 + srnd(i, 524) * 480 : 2640 + srnd(i, 524) * 470] : pol(900 + srnd(i, 522) * 340, a0), w = 0.25 + srnd(i, 525) * 0.3, px = u => ox + Math.sin(u * w * 2.1 + i) * 80 + Math.sin(u * 1.7 + i * 3) * 18, py = u => oy + Math.cos(u * w * 1.6 + i * 2) * 60 + Math.sin(u * 2.3 + i) * 14, x = px(t), y = py(t); if (!cdSee(x, y, 40)) continue; const a = Math.atan2(py(t + 0.05) - y, px(t + 0.05) - x);
        if (bos) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(cdSoft('90,190,255'), x - 26, y - 26, 52, 52); g.restore(); mari(g, x, y, a, 7.5, t, i, '#7fe0ff', '#3f8fff'); } else { g.globalAlpha = 0.2; g.fillStyle = '#0b1020'; g.beginPath(); g.ellipse(x + 7, y + 10, 5, 3, a, 0, TAU); g.fill(); g.globalAlpha = 1; const c = [['#ffb13d', '#ff7a2d'], ['#fff3c4', '#ffd84a'], ['#ff9ad0', '#e0508f'], ['#d6c7ff', '#8f6bff']][i % 4]; mari(g, x, y, a, 7, t, i, c[0], c[1]); }
      }
      for (let i = 0; i < 18; i++) { const [hx, hy] = HIVES[i % 6], u = t * (0.9 + srnd(i, 541)) + i * 2.1, x = hx + Math.cos(u) * (18 + 16 * Math.sin(u * 0.37 + i)), y = hy + Math.sin(u * 1.3) * 22; if (!cdSee(x, y, 20)) continue; g.fillStyle = '#2b1a0c'; g.beginPath(); g.arc(x, y, 1.9, 0, TAU); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x - 1, y, 1.4, 0, TAU); g.fill(); }   // abejas
      g.globalCompositeOperation = 'lighter';   // luz verde que sube del vórtice
      if (cdSee(2790, 420, 340)) for (let i = 0; i < 26; i++) { const c = t * 0.22 + srnd(i, 551), f = c % 1, a = srnd(i, 552) * TAU + t * 0.5 + f * 2, r = 120 * (1 - f) + 12, x = 2790 + Math.cos(a) * r, y = 420 + Math.sin(a) * r - f * 70, s = 3 + 6 * (1 - f); g.globalAlpha = 0.9 * Math.sin(Math.PI * f); g.drawImage(cdSoft('130,255,190'), x - s, y - s, s * 2, s * 2); }
      g.globalCompositeOperation = 'source-over'; ftSmoke(g, 440, 2745, t, '210,205,215', 0.8, 0.3); ftFog(g, t, 0, 0, 3200, 520, '190,180,240', 0.13, 12, 561); ftFog(g, t, 0, 2700, 3200, 3200, '170,220,230', 0.13, 12, 571);
    },
  };
}

// =============================================================== Bosque perdido
{
  const HOJA = 'bosque-piezas', CEL = i => [65 + i * 130, 585], copas = {}; 'abcd'.split('').forEach((k, i) => { copas[k] = [HOJA, v => [130 + i * 260, 130 + v * 260]]; });
  const ZOR = [[[980, 640], [1120, 720], [1230, 860], [1420, 880]], [[2700, 1720], [2860, 1800], [2980, 1960]]], CIE = [[[1960, 520], [2060, 640], [1980, 800], [1860, 900]], [[820, 2050], [960, 2120], [1120, 2080], [1240, 1960]], [[2760, 1500], [2920, 1480], [3040, 1580]]];
  const CON = [[[1360, 1980], [1440, 2060], [1520, 2050]], [[2060, 1700], [2140, 1760], [2110, 1860]], [[420, 1130], [520, 1180], [600, 1120]], [[2060, 2640], [2160, 2700], [2230, 2660]]], ERI = [[[1000, 2700], [1080, 2760], [1170, 2740]], [[1760, 320], [1850, 380], [1900, 330]]];
  const DUE = [[[560, 2480], [640, 2500], [690, 2590], [610, 2660]], [[700, 2470], [760, 2560], [730, 2650]], [[470, 2560], [510, 2640], [600, 2680]]];
  const and = (P, t, sp, dt) => ftWalk(P, t + dt, sp);
  function noria(g, t) {   // rueda de palas del aserradero, de canto: las palas suben por un lado y bajan por el otro
    const x = 2466, y = 640, R = 78; if (!cdSee(x, y, 120)) return; g.save(); g.translate(x, y); g.globalAlpha = 0.3; g.fillStyle = '#04211f'; g.fillRect(-R + 10, -20, R * 2, 58); g.globalAlpha = 1; const a = t * 0.55, N = 12, L = []; for (let i = 0; i < N; i++) { const q = a + i * TAU / N; L.push([Math.cos(q) * R, Math.sin(q)]); } L.sort((p, q) => p[1] - q[1]);
    for (const [px, h] of L) { const k = 0.55 + 0.45 * (h * 0.5 + 0.5), w = 7 + 9 * Math.abs(px / R); g.fillStyle = `rgb(${150 * k + 20 | 0},${104 * k + 12 | 0},${62 * k + 6 | 0})`; cdRR(g, px - w / 2, -25, w, 50, 2); g.fill(); if (h > 0) { g.fillStyle = 'rgba(255,240,210,.22)'; g.fillRect(px - w / 2 + 1, -24, 2.4, 48); } }
    for (const q of [-1, 1]) { g.fillStyle = '#6b4522'; cdRR(g, -R - 5, q * 29 - 4.5, R * 2 + 10, 9, 4); g.fill(); g.fillStyle = '#a9713a'; cdRR(g, -R - 3, q * 29 - 3.4, R * 2 + 6, 3, 1.5); g.fill(); } g.fillStyle = '#4b2f18'; cdRR(g, -9, -36, 18, 72, 5); g.fill(); g.fillStyle = '#8a5a2b'; cdRR(g, -6, -36, 5, 72, 2.5); g.fill();
    if (OPT.fx !== 'bajo') { g.strokeStyle = '#eafffb'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const f = (t * 1.3 + srnd(i, 611)) % 1, u = srnd(i, 612) * 2 - 1; g.globalAlpha = 0.8 * (1 - f); g.lineWidth = 2; g.beginPath(); g.arc(-R - 6 - f * 16, u * 24, 2 + f * 5, 0, TAU); g.stroke(); } } g.restore(); g.globalAlpha = 1;
  }
  FT.bosque = {
    bg: '#3d6a35', copa: copas,
    gen() { props.push({ kind: 'swordped', x: 1600, y: 1520, v: 0, s: 1 }); },   // la espada: el decorado está en la foto, el juego solo necesita saber dónde está
    ground(g, t, low) {
      noria(g, t);
      ZOR.forEach((P, i) => ftWalker(g, HOJA, ...CEL(0), 130, and(P, t, 62, i * 9), t * 1.2, 0.55, 0.8, i)); CIE.forEach((P, i) => ftWalker(g, HOJA, ...CEL(1), 130, and(P, t, 30, i * 7), t, 0.78, 0.4, i));
      CON.forEach((P, i) => { const W = and(P, t, 74, i * 5), h = W[3] ? Math.abs(Math.sin(t * 7 + i)) : 0; ftWalker(g, HOJA, ...CEL(2), 130, [W[0], W[1] - h * 7, W[2], false], t, 0.34 + h * 0.03, 0, i); }); ERI.forEach((P, i) => ftWalker(g, HOJA, ...CEL(3), 130, and(P, t, 13, i * 8), t * 0.8, 0.32, 0.6, i));
      DUE.forEach((P, i) => { const W = and(P, t, 24, i * 6); if (cdSee(W[0], W[1], 70)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(cdSoft('255,205,120'), W[0] - 42, W[1] - 42, 84, 84); g.restore(); } ftWalker(g, HOJA, ...CEL(4), 130, W, t, 0.4, 1, i); });
      if (cdSee(1600, 1520, 260)) {   // la espada espera: halo, runas que laten y chispas; apagada mientras se recupera
        const on = !me || !(me.swordCd > game.t); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = on ? 0.4 + 0.12 * Math.sin(t * 2) : 0.1; g.drawImage(cdSoft('140,205,255'), 1480, 1400, 240, 240);
        for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + 0.1, f = 0.5 + 0.5 * Math.sin(t * 1.6 - i * 0.8); g.globalAlpha = (on ? 0.65 : 0.15) * f; g.drawImage(cdSoft('110,205,255'), 1600 + Math.cos(a) * 150 - 17, 1520 + Math.sin(a) * 150 - 17, 34, 34); }
        if (on && !low) for (let i = 0; i < 12; i++) { const f = (t * 0.35 + srnd(i, 621)) % 1, a = srnd(i, 622) * TAU + f; g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = '#d8f0ff'; g.beginPath(); g.arc(1604 + Math.cos(a) * (14 + 22 * (1 - f)), 1512 + Math.sin(a) * (12 + 18 * (1 - f)) - f * 46, 1.8, 0, TAU); g.fill(); } g.restore(); g.globalAlpha = 1; }
      if (!low && cdSee(1560, 2700, 330)) for (let i = 0; i < 5; i++) { const a = t * (0.14 + srnd(i, 631) * 0.1) * (i % 2 ? -1 : 1) + i * 1.3, ra = 80 + srnd(i, 632) * 70, rb = 40 + srnd(i, 633) * 40; cdFish(g, 1600 + Math.cos(a) * ra, 2760 + Math.sin(a) * rb, Math.atan2(Math.cos(a) * rb * (i % 2 ? -1 : 1), -Math.sin(a) * ra * (i % 2 ? -1 : 1)), 0.9, ['#d8a23a', '#8fae6a', '#e8763a'][i % 3], '#fff3d6', Math.sin(t * 7 + i)); }
      if (!low && cdSee(2430, 760, 120)) for (let i = 0; i < 22; i++) { const f = (t * 0.9 + srnd(i, 641)) % 1, u = srnd(i, 642) * 2 - 1; g.globalAlpha = 0.7 * Math.sin(Math.PI * f); g.strokeStyle = '#ffffff'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(2430 + u * 60, 726 + f * 46); g.lineTo(2430 + u * 61, 738 + f * 50); g.stroke(); } g.globalAlpha = 1;   // el salto del río
    },
    air(g, t, low) {
      ftCopon(g, t, 'bosque-roble', 430, 1560, 660, 270, 250);
      ftSmoke(g, 2972, 552, t, '225,225,230', 0.9, 0.2); ftSmoke(g, 425, 2390, t, '225,220,225', 0.6, 0.5); if (low) return;
      ftDrift(g, 44, 651, 26, 22, (x, y, i) => { const f = Math.sin(t * 2.2 + i * 1.3), c = ['#8fbf4a', '#c8d65a', '#e8a63c', '#d9702a', '#6fa83e'][i % 5]; g.save(); g.globalAlpha = 0.9; g.translate(x, y); g.rotate(t * 0.8 + i); g.fillStyle = c; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(0, -3.4 * Math.abs(f) - 0.8, 5, 0); g.quadraticCurveTo(0, 3.4 * Math.abs(f) + 0.8, -5, 0); g.fill(); g.restore(); });   // hojas
      g.globalCompositeOperation = 'lighter'; ftDrift(g, 40, 671, 7, 9, (x, y, i) => { const a = Math.max(0, Math.sin(t * 1.7 + i * 2.1)), s = 8 + 3 * a; g.globalAlpha = 0.85 * a; g.drawImage(cdSoft('210,255,120'), x - s, y - s, s * 2, s * 2); g.fillStyle = '#fbffd8'; g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }); g.globalCompositeOperation = 'source-over';   // luciérnagas
      for (let i = 0; i < 12; i++) { const ox = srnd(i, 681) * 3000 + 100, oy = srnd(i, 682) * 3000 + 100, w = 0.3 + srnd(i, 683) * 0.25, px = u => ox + Math.sin(u * w * 2 + i) * 90 + Math.sin(u * 1.8 + i * 3) * 16, py = u => oy + Math.cos(u * w * 1.6 + i) * 70, x = px(t), y = py(t); if (!cdSee(x, y, 40)) continue; const c = [['#ffb13d', '#ff7a2d'], ['#8fd8ff', '#4f8fff'], ['#fff3c4', '#ffd84a'], ['#ff9ad0', '#e0508f']][i % 4]; ftMari(g, x, y, Math.atan2(py(t + 0.05) - y, px(t + 0.05) - x), 7, t, i, c[0], c[1]); }
      ftFog(g, t, 0, 0, 3200, 700, '205,235,220', 0.1, 9, 691); ftFog(g, t, 1200, 2450, 2100, 2950, '205,240,230', 0.15, 6, 695);
    },
  };
}

// =============================================================== El Muro
{
  const HOJA = 'nieve-piezas', CEL = i => [[58, 325], [185, 325], [325, 325], [440, 325], [585, 325]][i], W = (g, i, w, t, k, bob = 1, sd = 0) => ftWalker(g, HOJA, ...CEL(i), 125, w, t, k, bob, sd);   // 0 lobo, 1 centinela, 2 aldeana, 3 ciervo, 4 mono de las nieves
  const LOB = [[1010, 1980], [1180, 1880], [1400, 1960], [1420, 2240], [1220, 2420], [1010, 2300], [1010, 1980]], RON = [[[120, 425], [560, 425], [1000, 425], [1480, 425]], [[1720, 425], [2200, 425], [2700, 425], [3080, 425]], [[1500, 700], [1500, 880], [1420, 1000]]];
  const ALD = [[[2500, 1560], [2590, 1490], [2720, 1470], [2790, 1560]], [[2560, 1330], [2700, 1390], [2820, 1440]], [[2450, 1440], [2540, 1510], [2620, 1610], [2700, 1640]]], CIE = [[[2100, 2560], [2220, 2680], [2160, 2820], [2020, 2900]], [[1900, 1560], [2040, 1640], [2160, 1580], [2280, 1640]]];
  const HUM = [[2471, 1319], [2712, 1255], [2931, 1350], [2422, 1570], [2911, 1605], [2682, 1673], [810, 2503]], MON = [[455, 2528, 0.6], [640, 2580, 2.7], [450, 2745, -0.4], [595, 2655, -2.2]];
  FT.nieve = {
    bg: '#cbd9ec', copa: { n: [HOJA, s => [130 + s * 260, 130]] },
    ground(g, t, low) {
      if (!low && cdSee(600, 1500, 380)) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const f = (t * 0.35 + srnd(i, 801)) % 1, n = Math.floor(t * 0.35 + srnd(i, 801)) + i * 9, x = 600 + (srnd(n, 802) - 0.5) * 440, y = 1530 + (srnd(n, 803) - 0.5) * 340, z = Math.sin(Math.PI * f); g.globalAlpha = z; g.fillStyle = '#ffffff'; avStar(g, x, y, 7 * z, 0.2); g.fill(); } g.restore(); g.globalAlpha = 1; }   // el hielo del lago centellea
      for (const [i, [x, y, a]] of MON.entries()) if (cdSee(x, y, 60)) { ftPiece(g, HOJA, ...CEL(4), 125, 125, x + Math.sin(t * 0.6 + i) * 3, y + Math.cos(t * 0.5 + i) * 2, 0.36 + 0.006 * Math.sin(t * 2 + i), a + Math.sin(t * 0.4 + i * 2) * 0.2); g.strokeStyle = '#eafffb'; g.lineWidth = 1.8; for (let k = 0; k < 2; k++) { const f = (t * 0.4 + k / 2 + i * 0.3) % 1; g.globalAlpha = 0.5 * (1 - f); g.beginPath(); g.arc(x, y, 14 + f * 18, 0, TAU); g.stroke(); } g.globalAlpha = 1; }   // monos a remojo
      for (let i = 0; i < 4; i++) { const w = ftWalk(LOB, t - i * 1.1 + 40, 66), o = (i % 2 ? 1 : -1) * (i ? 16 : 0); W(g, 0, [w[0] - Math.sin(w[2]) * o, w[1] + Math.cos(w[2]) * o, w[2], w[3]], t * 1.4, 0.52, 0.5, i * 1.7); }   // la manada, en fila
      RON.forEach((P, i) => W(g, 1, ftWalk(P, t + i * 11, 30), t, 0.52, 0.8, i)); ALD.forEach((P, i) => W(g, 2, ftWalk(P, t + i * 8, 26), t, 0.46, 1, i)); CIE.forEach((P, i) => W(g, 3, ftWalk(P, t + i * 9, 32), t, 0.68, 0.4, i));
      if (cdSee(2700, 2700, 280)) { g.save(); g.globalCompositeOperation = 'lighter'; const b = 0.5 + 0.5 * Math.sin(t * 1.3); g.globalAlpha = 0.28 + 0.2 * b; g.drawImage(cdSoft('90,200,255'), 2700 - 210, 2700 - 210, 420, 420); if (!low) for (let k = 0; k < 3; k++) { const f = (t * 0.22 + k / 3) % 1; for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + k, r = 36 + f * 108; g.globalAlpha = 0.55 * Math.sin(Math.PI * f); g.drawImage(cdSoft('170,235,255'), 2700 + Math.cos(a) * r - 7, 2700 + Math.sin(a) * r - 7, 14, 14); } } g.restore(); }   // el corazón de la cueva late
      if (cdSee(1600, 2325, 120)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 + 0.08 * Math.sin(t); g.drawImage(cdSoft('255,120,120'), 1500, 2240, 170, 150); g.restore(); }
    },
    air(g, t, low) {
      ftCopon(g, t, 'nieve-rojo', 1600, 2130, 540, 235, 225); HUM.forEach(([x, y], i) => ftSmoke(g, x, y, t, '222,226,236', 0.7, i * 0.23)); ftSmoke(g, 1720, 1150, t, '150,145,150', 0.7, 0.4); if (low) return;
      for (const [x, y] of [[470, 2550], [590, 2620], [480, 2730], [690, 2750]]) if (cdSee(x, y, 170)) for (let k = 0; k < 6; k++) { const f = (t * 0.13 + k / 6 + x * 0.01) % 1, r = 26 + f * 50; g.globalAlpha = 0.34 * Math.sin(Math.PI * f); g.drawImage(cdSoft('240,250,255'), x + Math.sin(k * 2.4 + f * 2) * 42 - r, y - f * 46 + Math.cos(k * 1.9) * 26 - r, r * 2, r * 2); }   // vapor de las termas
      ftDrift(g, 14, 811, 26, 20, (x, y, i) => { g.save(); g.globalAlpha = 0.95; g.translate(x, y); g.rotate(t * 1.1 + i); const f = Math.sin(t * 2.4 + i); g.fillStyle = i % 2 ? '#d8363a' : '#a8202c'; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(0, -3.6 * Math.abs(f) - 0.8, 5, 0); g.quadraticCurveTo(0, 3.6 * Math.abs(f) + 0.8, -5, 0); g.fill(); g.restore(); }, (x, y) => (x - 1700) ** 2 + (y - 2220) ** 2 < 560 * 560);   // hojas rojas que se lleva el viento
      g.globalAlpha = 1; for (const [n, sd, sp, w, r] of [[70, 821, 44, 26, 1.7], [36, 831, 70, 44, 2.7]]) { g.fillStyle = '#ffffff'; g.beginPath(); ftDrift(g, n, sd, sp, w, (x, y, i) => { const q = r * (0.7 + srnd(i, 841) * 0.7); g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); }); g.globalAlpha = 0.85; g.fill(); }
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const c = ['90,255,190', '120,170,255', '200,120,255'][k], y0 = 130 + k * 70; if (y0 > cam.y + VH + 160 || y0 < cam.y - 260) continue; for (let i = 0; i < 26; i++) { const x = (i / 25) * 3400 - 100, y = y0 + Math.sin(x * 0.004 + t * 0.35 + k * 2) * 60 + Math.sin(x * 0.011 - t * 0.5) * 20; if (!cdSee(x, y, 190)) continue; g.globalAlpha = 0.13 * (0.6 + 0.4 * Math.sin(t * 0.9 + i * 0.8 + k)); g.drawImage(cdSoft(c), x - 150, y - 105, 300, 210); } } g.restore();   // reflejo de la aurora al otro lado del muro
      ftFog(g, t, 0, 0, 3200, 330, '225,238,255', 0.2, 10, 851); ftFog(g, t, 0, 2300, 3200, 3200, '225,238,255', 0.12, 9, 861); g.globalAlpha = 1;
    },
  };
}

// =============================================================== Planeta de arena
{
  const HOJA = 'desierto-piezas', CEL = i => [585 + (i % 3) * 130, 65 + (i / 3 | 0) * 130], W = (g, i, w, t, k, bob = 1, sd = 0) => ftWalker(g, HOJA, ...CEL(i), 130, w, t, k, bob, sd);   // 0 camello, 1 lagarto, 2 escorpión, 3-5 nómadas, 6 buitre
  const CAR = [[1700, 2080], [1880, 2040], [2060, 1960], [2220, 1980], [2380, 2090], [2300, 2240], [2100, 2320], [1900, 2260], [1760, 2180]];
  const NOM = [[3, [[1480, 1440], [1600, 1400], [1740, 1450]]], [4, [[1420, 1640], [1500, 1740], [1640, 1770], [1740, 1700]]], [5, [[1780, 1500], [1790, 1620], [1730, 1720]]], [3, [[2720, 2090], [2800, 2160], [2860, 2110]]], [5, [[820, 1040], [900, 1100], [1000, 1080]]], [4, [[1460, 1350], [1420, 1440], [1450, 1560]]]];
  const LAG = [[[1100, 1560], [1180, 1620], [1240, 1580], [1300, 1640]], [[2140, 860], [2240, 800], [2320, 860]], [[880, 2280], [980, 2340], [1080, 2300]], [[2960, 1520], [3040, 1600], [3000, 1680]]], ESC = [[[1980, 2620], [2080, 2700], [2180, 2660]], [[420, 1980], [520, 2060], [640, 2020]], [[1240, 460], [1320, 560], [1420, 520]]];
  FT.desierto = {
    bg: '#d99a55',
    copa: { p: [HOJA, s => [130 + s * 260, 130]] },
    ground(g, t, low) {
      if (cdSee(1600, 1560, 130)) { g.strokeStyle = '#effdff'; for (let k = 0; k < 4; k++) { const f = (t * 0.55 + k / 4) % 1; g.globalAlpha = 0.6 * (1 - f); g.lineWidth = 2; g.beginPath(); g.arc(1600, 1560, 30 + f * 26, 0, TAU); g.stroke(); } if (!low) for (let k = 0; k < 24; k++) { const f = (t * 1.1 + srnd(k, 871)) % 1, a = k * 2.39996, d = 8 + f * (30 + srnd(k, 872) * 14); g.globalAlpha = 0.95 - f * 0.4; g.fillStyle = '#f4feff'; g.beginPath(); g.arc(1600 + Math.cos(a) * d, 1560 + Math.sin(a) * d, 1.6 + Math.sin(f * Math.PI) * 1.8, 0, TAU); g.fill(); } g.globalAlpha = 1; }   // la fuente del zoco
      for (let i = 0; i < 4; i++) { const w = ftWalk(CAR, t - i * 2.1 + 60, 34); W(g, 0, w, t * 0.55, 0.78, 0.35, i * 1.3); } NOM.forEach(([k, P], i) => W(g, k, ftWalk(P, t + i * 6, 24), t, 0.46, 1, i));   // la caravana y los nómadas
      LAG.forEach((P, i) => { const u = t * 0.9 + i * 3, w = ftWalk(P, Math.floor(u) + Math.min(1, (u % 1) * 2.4) + i * 5, 52); W(g, 1, [w[0], w[1], w[2] + Math.sin(t * 20) * ((u % 1) < 0.42 ? 0.08 : 0), false], t, 0.42, 0, i); });   // lagartos: carrera corta y parón
      ESC.forEach((P, i) => W(g, 2, ftWalk(P, t + i * 6, 16), t * 1.6, 0.42, 0.4, i));
      if (cdSee(2560, 2720, 330)) {   // la madriguera respira: los dientes laten y la arena cae hacia dentro
        const b = 0.5 + 0.5 * Math.sin(t * 0.9); g.globalAlpha = 0.3 + 0.3 * b; g.drawImage(cdSoft('60,10,6'), 2560 - 70, 2720 - 70, 140, 140); if (!low) for (let i = 0; i < 44; i++) { const f = (t * 0.17 + srnd(i, 881)) % 1, a = srnd(i, 882) * TAU + f * 2.6, r = 200 * (1 - f * f) + 50; g.globalAlpha = 0.85 * Math.sin(Math.PI * f); g.fillStyle = i % 2 ? '#ffe0a0' : '#b8763a'; g.beginPath(); g.arc(2560 + Math.cos(a) * r, 2720 + Math.sin(a) * r, 1.5 + srnd(i, 883) * 1.6, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      if (cdSee(1500, 2720, 380) && !low) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const f = (t * 0.3 + srnd(i, 891)) % 1, n = Math.floor(t * 0.3 + srnd(i, 891)) + i * 5, a = srnd(n, 892) * TAU, d = 130 + srnd(n, 893) * 210, z = 5 * Math.sin(Math.PI * f); g.globalAlpha = 0.9 * Math.sin(Math.PI * f); g.drawImage(cdSoft('255,150,50'), 1500 + Math.cos(a) * d - z * 1.6, 2720 + Math.sin(a) * d * 0.85 - f * 26 - z * 1.6, z * 3.2, z * 3.2); } g.restore(); }   // la especia chispea
      if (cdSee(2660, 620, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; const b = 0.5 + 0.5 * Math.sin(t * 1.5); g.globalAlpha = 0.35 + 0.35 * b; g.drawImage(cdSoft('255,214,110'), 2660 - 70, 620 - 70, 140, 140); if (!low) for (let i = 0; i < 8; i++) { g.save(); g.translate(2660, 620); g.rotate(t * 0.12 + i * TAU / 8); g.globalAlpha = 0.12 + 0.08 * Math.sin(t * 2 + i * 2); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(10, -2); g.lineTo(200, -15); g.lineTo(200, 15); g.lineTo(10, 2); g.fill(); g.restore(); } g.restore(); }   // la cúspide de la pirámide
    },
    air(g, t, low) {
      for (let i = 0; i < 3; i++) { const a = t * 0.16 + i * TAU / 3, x = 700 + Math.cos(a) * (240 + i * 26), y = 2540 + Math.sin(a) * (190 + i * 20), k = 0.85 + 0.03 * Math.sin(t * 1.2 + i); if (!cdSee(x, y, 130)) continue; g.save(); g.globalAlpha = 0.2; g.filter = 'none'; g.drawImage(cdSoft('40,16,4'), x + 40, y + 50, 70, 70); g.restore(); g.globalAlpha = 1; ftPiece(g, HOJA, ...CEL(6), 130, 150, x, y, k, a + Math.PI / 2 + 0.1); }   // buitres en círculo sobre la osamenta
      ftSmoke(g, 1370, 2700, t, '70,58,52', 1.1, 0.1); ftSmoke(g, 1375, 2790, t, '80,66,58', 0.9, 0.6); if (low) return;
      g.lineCap = 'round'; ftDrift(g, 46, 901, 10, 190, (x, y, i) => { const L = 16 + srnd(i, 902) * 26; g.globalAlpha = 0.34 * (0.5 + 0.5 * Math.sin(t * 1.6 + i)); g.strokeStyle = i % 3 ? '#ffe7b8' : '#fff6de'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - L, y - L * 0.06); g.quadraticCurveTo(x, y + 3 * Math.sin(t * 3 + i), x + L * 0.6, y); g.stroke(); });   // arena que corre a ras de duna
      for (let k = 0; k < 3; k++) { const c = t * 0.045 + k / 3, f = c % 1, n = Math.floor(c) * 3 + k, x0 = 300 + srnd(n, 911) * 2200, y0 = 300 + srnd(n, 912) * 2500, x = x0 + f * 420, y = y0 + Math.sin(f * 9) * 60, al = Math.sin(Math.PI * f); if (!cdSee(x, y, 110)) continue; for (let i = 0; i < 26; i++) { const h = i / 26, a = t * 7 - h * 5 + i * 2.1, r = 8 + h * 32, z = 7 + h * 15; g.globalAlpha = 0.34 * al * (1 - h * 0.5); g.drawImage(cdSoft(i % 2 ? '236,190,120' : '200,146,84'), x + Math.cos(a) * r + h * 12 - z, y + Math.sin(a) * r - h * 18 - z, z * 2, z * 2); } }   // remolinos de polvo
      ftFog(g, t * 2, 0, 0, 3200, 3200, '255,214,150', 0.1, 16, 921); g.globalAlpha = 1;
    },
  };
}

// =============================================================== Pueblo de Halloween
{
  const HOJA = 'cementerio-piezas', CEL = i => [65 + i * 130, 325], W = (g, i, w, t, k, bob = 1, sd = 0) => ftWalker(g, HOJA, ...CEL(i), 130, w, t, k, bob, sd);   // 0 murciélago, 1 fantasma, 2 bruja en escoba, 3 cabeza de calabaza, 4 esqueleto con chistera
  const VEC = [[3, [[1430, 1560], [1600, 1480], [1770, 1560], [1800, 1720]]], [4, [[1420, 1760], [1560, 1830], [1740, 1800]]], [3, [[1240, 1740], [1080, 1710], [940, 1740]]], [4, [[2060, 1700], [2220, 1680], [2360, 1750]]], [4, [[560, 1500], [700, 1460], [760, 1560]]], [3, [[720, 1980], [560, 2010], [430, 1960]]], [4, [[2380, 900], [2380, 800], [2560, 700], [2380, 800]]], [3, [[860, 2560], [1060, 2580], [1060, 2560], [860, 2560]]]];
  const FAN = [[2140, 620, 150, 90], [2620, 560, 130, 120], [2300, 830, 170, 60], [2560, 1560, 120, 160], [2860, 1980, 130, 90], [700, 960, 170, 60], [2380, 420, 220, 60]];
  FT.cementerio = {
    bg: '#2b3a3f', copa: { c: [HOJA, s => [130 + s * 260, 130]], m: [HOJA, s => [650 + s * 260, 130]] },
    ground(g, t, low) {
      VEC.forEach(([k, P], i) => W(g, k, ftWalk(P, t + i * 7, 27), t, 0.42, 1, i));
      if (cdSee(1600, 1640, 160) && !low) for (let i = 0; i < 22; i++) { const f = (t * 0.45 + srnd(i, 931)) % 1, a = srnd(i, 932) * TAU, d = 52 + srnd(i, 933) * 26, r = (2 + srnd(i, 934) * 4) * Math.min(1, f * 3); g.globalAlpha = f < 0.85 ? 0.8 : (1 - f) * 5; g.strokeStyle = '#d6ffb8'; g.fillStyle = 'rgba(150,255,130,.35)'; g.lineWidth = 1.1; g.beginPath(); g.arc(1600 + Math.cos(a) * d, 1640 + Math.sin(a) * d - f * 9, f < 0.85 ? r : r * 1.5, 0, TAU); g.fill(); g.stroke(); }   // la poción hierve
      g.globalAlpha = 1; if (cdSee(2280, 2766, 90)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + 0.12 * Math.sin(t * 3); g.drawImage(cdSoft('110,255,120'), 2220, 2706, 120, 120); g.restore(); g.fillStyle = '#c8ffae'; for (let i = 0; i < 6; i++) { const f = (t * 0.9 + i / 6) % 1, a = i * 2.4; g.globalAlpha = 1 - f; g.beginPath(); g.arc(2280 + Math.cos(a) * 11, 2766 + Math.sin(a) * 11, 1.5 + f * 4.5, 0, TAU); g.fill(); } g.globalAlpha = 1; }   // el caldero borbotea
      if (cdSee(860, 2780, 220)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + 0.13 * Math.sin(t * 7) * Math.sin(t * 3.1); g.drawImage(cdSoft('255,150,50'), 860 - 170, 2800 - 110, 340, 260); g.restore(); }   // la calabaza gigante parpadea
    },
    air(g, t, low) {
      FAN.forEach(([x0, y0, rx, ry], i) => {   // fantasmas: aparecen, pasean flotando y se deshacen
        const a = t * (0.22 + i * 0.02) + i * 2, x = x0 + Math.cos(a) * rx, y = y0 + Math.sin(a * 1.0) * ry, dx = -Math.sin(a) * rx, dy = Math.cos(a) * ry; if (!cdSee(x, y, 90)) return; const v = clamp(0.62 + 0.55 * Math.sin(t * 0.37 + i * 1.7), 0, 0.88); if (v <= 0.01) return;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = v * 0.3; g.drawImage(cdSoft('150,190,255'), x - 60, y - 60, 120, 120); g.restore(); g.globalAlpha = v; ftPiece(g, HOJA, ...CEL(1), 130, 130, x, y + Math.sin(t * 2 + i) * 4, 0.62 + 0.02 * Math.sin(t * 3 + i), Math.atan2(dy, dx) + Math.sin(t * 2.6 + i) * 0.08); g.globalAlpha = 1; });
      { const a = t * 0.21, R = 1050 + 160 * Math.sin(t * 0.11), x = 1750 + Math.cos(a) * R, y = 1700 + Math.sin(a) * R * 0.86; if (cdSee(x, y, 160)) { g.globalAlpha = 0.3; g.drawImage(cdSoft('10,8,24'), x + 40, y + 62, 90, 60); g.globalAlpha = 1; const r = Math.atan2(Math.cos(a) * 0.86, -Math.sin(a)); if (!low) for (let i = 0; i < 18; i++) { const b = a - 0.045 - i * 0.012, q = Math.sin(t * 9 + i * 2); g.globalAlpha = 0.9 * (1 - i / 18); g.fillStyle = i % 2 ? '#ffd35c' : '#c79aff'; avStar(g, 1750 + Math.cos(b) * R + q * 5, 1700 + Math.sin(b) * R * 0.86 + Math.cos(t * 7 + i) * 5, 5 * (1 - i / 22), t + i); g.fill(); } g.globalAlpha = 1; ftPiece(g, HOJA, ...CEL(2), 130, 130, x, y + Math.sin(t * 1.7) * 5, 0.95, r + Math.sin(t * 1.3) * 0.07); } }   // la bruja patrulla el valle dejando chispas
      for (const [q, [bx, by, br, n]] of [[2660, 1700, 330, 9], [700, 640, 240, 6], [2380, 470, 260, 6]].entries()) for (let i = 0; i < n; i++) { const a = t * (0.5 + srnd(i, 941 + q) * 0.4) * (i % 2 ? 1 : -1) + i * 2.1, r = br * (0.5 + 0.5 * srnd(i, 951 + q) + 0.18 * Math.sin(t * 1.3 + i)), x = bx + Math.cos(a) * r, y = by + Math.sin(a) * r * 0.8; if (!cdSee(x, y, 40)) continue; const f = Math.sin(t * 13 + i * 2), s = 0.42; g.save(); g.globalAlpha = 0.25; g.drawImage(cdSoft('8,6,20'), x + 14, y + 22, 34, 26); g.globalAlpha = 1; g.translate(x, y); g.rotate(a + (i % 2 ? 1 : -1) * TAU / 4); g.scale(1, 0.62 + 0.38 * Math.abs(f)); ftPiece(g, HOJA, ...CEL(0), 130, 130, 0, 0, s, 0); g.restore(); }   // murciélagos
      for (const [i, [x, y]] of [[1229, 1393], [1449, 1284], [1682, 1280], [1919, 1427], [1209, 1859], [1379, 1960], [1901, 1868], [2730, 1660], [2600, 1616]].entries()) ftSmoke(g, x, y, t, '168,160,190', 0.62, i * 0.21); if (low) return;
      ftDrift(g, 26, 961, 24, 26, (x, y, i) => { g.save(); g.globalAlpha = 0.95; g.translate(x, y); g.rotate(t * 1.3 + i); const f = Math.sin(t * 2.6 + i); g.fillStyle = ['#e8761c', '#f0a83a', '#a8351a', '#8a5ab5'][i % 4]; g.beginPath(); g.moveTo(-5.5, 0); g.quadraticCurveTo(0, -4 * Math.abs(f) - 0.8, 5.5, 0); g.quadraticCurveTo(0, 4 * Math.abs(f) + 0.8, -5.5, 0); g.fill(); g.restore(); });
      g.globalAlpha = 1; for (let i = 0; i < 16; i++) { const x = 2300 + (srnd(i, 971) - 0.5) * 620 + Math.sin(t * 0.4 + i) * 30, y = 2700 + (srnd(i, 972) - 0.5) * 460 + Math.cos(t * 0.35 + i * 2) * 24; if (!cdSee(x, y, 20)) continue; g.globalAlpha = Math.max(0, Math.sin(t * 1.4 + i * 2)); g.drawImage(cdSoft('150,255,170'), x - 13, y - 13, 26, 26); g.drawImage(cdSoft('240,255,235'), x - 4, y - 4, 8, 8); }   // fuegos fatuos
      ftFog(g, t, 1950, 260, 2850, 1000, '190,200,235', 0.2, 9, 981); ftFog(g, t, 1850, 2350, 2800, 3050, '160,220,170', 0.17, 8, 986); ftFog(g, t, 0, 0, 3200, 3200, '170,165,215', 0.09, 14, 991); g.globalAlpha = 1;
    },
  };
}

// =============================================================== Cueva de cristal
{
  const HOJA = 'cristal-piezas', CEL = i => [65 + i * 130, 325], W = (g, i, w, t, k, bob = 1, sd = 0) => ftWalker(g, HOJA, ...CEL(i), 130, w, t, k, bob, sd);   // 0 vagoneta, 1 y 2 mineros, 3 polilla de luz, 4 gólem, 5 ajolote
  const VIA = [[2660, 860], [2745, 1010], [2755, 1120], [2700, 1300], [2590, 1370], [2480, 1420], [2395, 1510], [2360, 1640], [2395, 1770], [2460, 1880], [2560, 1970], [2640, 2060], [2676, 2170]];
  const MIN = [[1, [[2430, 660], [2380, 560], [2440, 520], [2560, 470], [2640, 500]]], [2, [[2620, 700], [2640, 800], [2480, 860], [2420, 780]]], [1, [[2250, 860], [2140, 980], [2010, 1110]]], [2, [[2560, 1560], [2760, 1540], [2960, 1530]]]], GOL = [[[1160, 1060], [1240, 1180], [1340, 1350]], [[1570, 700], [1610, 960], [1590, 1120]], [[2160, 2170], [2020, 2010], [1900, 1870]]];
  const AJO = [[[480, 860], [560, 990], [720, 960], [860, 1000]], [[820, 520], [930, 600], [900, 660], [960, 520]], [[330, 1180], [300, 1290], [330, 1440], [400, 1560]], [[560, 1740], [545, 1860], [490, 1960], [380, 2070]]];
  const LUZ = [['176,108,255', '90,230,255'], ['255,122,200', '176,108,255'], ['90,255,176', '90,230,255']];
  FT.cristal = {
    bg: '#231f33', copa: { h: [HOJA, s => [650 + s * 260, 130]], g: [HOJA, s => [130 + s * 260, 130]] },
    ground(g, t, low) {
      AJO.forEach((P, i) => { const w = ftWalk(P, t + i * 7, 22); if (!cdSee(w[0], w[1], 60)) return; g.globalAlpha = 0.86; ftPiece(g, HOJA, ...CEL(5), 130, 130, w[0], w[1], 0.44, w[2] + Math.sin(t * 5 + i) * 0.13); g.globalAlpha = 1; });   // ajolotes en el lago y el río
      GOL.forEach((P, i) => W(g, 4, ftWalk(P, t + i * 14, 15), t * 0.5, 0.72, 0.5, i)); MIN.forEach(([k, P], i) => W(g, k, ftWalk(P, t + i * 6, 26), t, 0.42, 1, i));
      for (let i = 0; i < 3; i++) { const w = ftWalk(VIA, t - i * 0.52 + 30, 120); if (!cdSee(w[0], w[1], 60)) continue; const j = Math.sin(t * 31 + i) * 0.6; ftPiece(g, HOJA, ...CEL(0), 130, 130, w[0], w[1] + j, 0.86, w[2] + j * 0.012); if (!low && i === 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(cdSoft('255,205,120'), w[0] + Math.cos(w[2]) * 62 - 55, w[1] + Math.sin(w[2]) * 62 - 55, 110, 110); g.restore(); } }   // el trenecito de la mina
      if (cdSee(1600, 1580, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; const b = 0.5 + 0.5 * Math.sin(t * 1.1); g.globalAlpha = 0.16 + 0.16 * b; g.drawImage(cdSoft('170,130,255'), 1600 - 190, 1580 - 190, 380, 380); if (!low) for (let k = 0; k < 2; k++) { const f = (t * 0.28 + k / 2) % 1; for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + k * 0.1, r = 74 + f * 62; g.globalAlpha = 0.5 * Math.sin(Math.PI * f); g.drawImage(cdSoft('220,170,255'), 1600 + Math.cos(a) * r - 8, 1580 + Math.sin(a) * r - 8, 16, 16); } } g.restore(); }   // la geoda late
      if (cdSee(1620, 2720, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const A = [-0.75, 0.75, 2.4, 3.88], C = ['90,230,255', '255,122,200', '255,190,90', '90,255,176'], q = (t * 0.4) % 4; for (let i = 0; i < 4; i++) { const x = 1620 + Math.cos(A[i]) * 122, y = 2720 + Math.sin(A[i]) * 122, on = 0.35 + 0.65 * Math.max(0, 1 - Math.min(Math.abs(q - i), 4 - Math.abs(q - i))); for (const [w, al] of [[13, 0.13], [6, 0.28], [2.2, 0.8]]) { g.strokeStyle = `rgba(${C[i]},${al * on})`; g.lineWidth = w; g.beginPath(); g.moveTo(1620, 2700); g.lineTo(x, y - 8); g.stroke(); } g.globalAlpha = on * 0.7; g.drawImage(cdSoft(C[i]), x - 34, y - 42, 68, 68); g.globalAlpha = 1; } g.restore(); }   // los prismas se encienden por turno
      if (cdSee(2560, 2520, 320) && !low) { for (let i = 0; i < 16; i++) { const f = (t * 0.7 + srnd(i, 1001)) % 1, n = Math.floor(t * 0.7 + srnd(i, 1001)) + i * 9, a = srnd(n, 1002) * TAU, d = 190 + srnd(n, 1003) * 38, z = Math.sin(Math.PI * f); g.globalAlpha = z; g.fillStyle = '#fffbe0'; avStar(g, 2560 + Math.cos(a) * d, 2520 + Math.sin(a) * d, 8 * z, 0.3); g.fill(); } g.globalAlpha = 1; }   // el oro destella
    },
    air(g, t, low) {
      if (cdSee(2640, 2560, 200)) { const f = (t * 0.22) % 1; for (let s = -1; s < 2; s += 2) for (let k = 0; k < 4; k++) { const q = clamp(f * 1.6 - k * 0.1, 0, 1); if (q <= 0 || q >= 1) continue; const r = 7 + q * 20; g.globalAlpha = 0.3 * Math.sin(Math.PI * q); g.drawImage(cdSoft('215,200,255'), 2612 + s * (6 + q * 18) - r, 2528 - q * 52 - r, r * 2, r * 2); } g.globalAlpha = 1; }   // el dragón respira dormido
      for (let i = 0; i < 9; i++) { const bx = [700, 640, 760, 1600, 1500, 700, 620, 1620, 2300][i], by = [2540, 2420, 2640, 1580, 1500, 760, 900, 2700, 1500][i], a = t * (0.3 + srnd(i, 1011) * 0.2) + i * 2, x = bx + Math.sin(a) * 190 + Math.sin(a * 2.3) * 50, y = by + Math.cos(a * 0.8) * 150, dx = Math.cos(a) * 190 + Math.cos(a * 2.3) * 115, dy = -Math.sin(a * 0.8) * 120; if (!cdSee(x, y, 50)) continue; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4; g.drawImage(cdSoft('140,190,255'), x - 34, y - 34, 68, 68); g.restore(); g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(t * 7 + i * 2))); ftPiece(g, HOJA, ...CEL(3), 130, 130, 0, 0, 0.44, 0); g.restore(); }   // polillas de luz
      ftSmoke(g, 2370, 600, t, '190,180,200', 0.6, 0.3); if (low) return; g.globalAlpha = 1;
      g.save(); g.globalCompositeOperation = 'lighter';
      ftDrift(g, 40, 1021, 7, 14, (x, y, i) => { const z = 3 + srnd(i, 1022) * 6, al = 0.35 + 0.4 * Math.sin(t * 1.3 + i * 2); if (al <= 0) return; g.globalAlpha = al; g.drawImage(cdSoft(LUZ[i % 3][i % 2]), x - z, y - z, z * 2, z * 2); });
      for (let i = 0; i < 5; i++) { const x = [1600, 760, 2620, 2560, 700][i], y = [1420, 560, 460, 2380, 2400][i]; if (!cdSee(x, y, 420)) continue; g.save(); g.translate(x, y); g.rotate(0.5); g.globalAlpha = 0.05 + 0.025 * Math.sin(t * 0.5 + i); g.fillStyle = '#cfd8ff'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-26 + k * 34, -330); g.lineTo(-4 + k * 34, -330); g.lineTo(60 + k * 70, 330); g.lineTo(-40 + k * 60, 330); g.fill(); } g.restore(); }   // rayos que se cuelan por el techo
      g.restore(); ftFog(g, t, 0, 0, 3200, 3200, '150,130,220', 0.08, 14, 1031); ftFog(g, t, 250, 450, 1150, 1100, '120,220,240', 0.12, 6, 1036); g.globalAlpha = 1;
    },
  };
}
