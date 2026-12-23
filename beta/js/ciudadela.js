'use strict';
// =============================================================== La base: una ciudadela flotante sobre un mar de nubes (versión ligera)
// Viene de la base de la alfa. El decorado es una foto cenital modelada en 3D; aquí va lo que vive encima: nubes, agua, fuego, portal, vecinos, copas…
//   cdFloor  cielo + isla     cdGround  a ras de suelo     drawLobby (05-base.js)  lo que se mueve en cada estación     cdAir  copas, noche y placas
// Cómo se mantiene ligera (no deshacer):
//   · la foto va en 20 baldosas (img/arte/ciudadela/XY.webp): solo están en memoria las que se ven, al tamaño exacto de la pantalla, y se sueltan al salir (cdSoltar)
//   · el cielo se pinta solo en la franja que asoma por fuera de la isla
//   · el agua y la noche se calculan en lienzos pequeños anclados al mundo; la noche solo rehace las luces que se mueven
//   · fuego, placas, expositores, remolino y cartas son dibujos guardados
//   · si el ordenador no llega, baja sola de nivel (cdCalidad): CD.q 0 completo · 1 sin adornos · 2 sin vecinos
// Las posiciones coinciden con las de la foto: si mueves algo aquí, dejará de cuadrar. Prefijo: cd

const CD = { x: 1040, y: 860, m: 300, q: 0, luces: [], n: 0 };   // centro de la plaza y margen de la foto alrededor del mundo
const CD_TREES = [[1575, 540, 98, 'v', 1], [505, 1180, 98, 'v', 2], [790, 470, 56, 'r', 3], [440, 660, 56, 'r', 4], [1290, 470, 56, 'r', 5], [1640, 660, 56, 'r', 6], [790, 1250, 56, 'r', 7], [440, 1060, 56, 'r', 8], [1640, 1060, 56, 'r', 9], [1290, 1250, 56, 'r', 10],
  [1860, 150, 66, 'r', 11], [2060, 470, 72, 'v', 12], [2480, 150, 78, 'r', 13], [2490, 420, 64, 'v', 14], [1900, 420, 46, 'v', 15], [1880, 1270, 56, 'n', 16], [1790, 1560, 58, 'n', 17], [2510, 1290, 58, 'n', 18], [2500, 1560, 66, 'n', 19], [1960, 1590, 50, 'n', 20], [104, 1130, 46, 'v', 21], [118, 590, 50, 'v', 22], [480, 1580, 44, 'v', 23], [1260, 1560, 50, 'v', 24]];
const CD_LAMPS = [[890, 400], [1190, 400], [890, 585], [1190, 585], [905, 1135], [1175, 1135], [905, 1330], [1175, 1330], [322, 690], [322, 1030], [560, 742], [560, 978], [1520, 742], [1520, 978], [1760, 742], [1760, 978], [420, 180], [660, 200], [1370, 190], [1860, 640], [1860, 1090], [420, 1530], [850, 1560], [1620, 1560], [1960, 1290], [170, 480], [170, 1240]];
const CD_HEDGES = [[[380,412],[380,486]],[[380,594],[380,720],[451,720]],[[559,720],[698,720],[709,694],[733,654],[761,617],[783,594]],[[882,486],[882,412],[559,412]],[[451,412],[380,412]],[[380,1000],[380,1126]],[[380,1234],[380,1308],[451,1308]],[[559,1308],[882,1308],[882,1234]],[[783,1126],[761,1103],[733,1066],[709,1026],[698,1000],[559,1000]],[[451,1000],[380,1000]],[[1297,594],[1319,617],[1347,654],[1371,694],[1382,720],[1521,720]],[[1629,720],[1700,720],[1700,594]],[[1700,486],[1700,412],[1629,412]],[[1521,412],[1198,412],[1198,486]],[[1198,1234],[1198,1308],[1521,1308]],[[1629,1308],[1700,1308],[1700,1234]],[[1700,1126],[1700,1000],[1629,1000]],[[1521,1000],[1382,1000],[1371,1026],[1347,1066],[1319,1103],[1297,1126]]];
const CD_FIRES = [0, 1, 2, 3].flatMap(i => (i < 2 ? [i ? 1 : -1] : [-1, 1]).map(q => { const a = i * TAU / 4 + TAU / 8 + q * 0.32; return [1040 + Math.cos(a) * 158, 232 + Math.sin(a) * 158]; }));
const CD_FUENTES = [[505, 540], [1575, 1180]];
// ---------------------------------------------------------------- lo que choca
function cdSolids() {   // [x, y, radio]
  const S = [], ring = (x, y, r, n, s, a0 = 0, a1 = TAU) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (a1 - a0 >= TAU ? n : n - 1); S.push([x + Math.cos(a) * r, y + Math.sin(a) * r, s]); } };
  for (const [x, y, r, k] of CD_TREES) if (r < 90) S.push([x, y, k === 'n' ? 9 : 10]);
  for (const [x, y] of CD_LAMPS) S.push([x, y, 6]); for (const [x, y] of CD_FIRES) S.push([x, y, 11]);
  for (const [x, y] of CD_FUENTES) S.push([x, y, 62]); S.push([1575, 540, 55], [505, 1180, 55]);
  for (const H of CD_HEDGES) for (let i = 1; i < H.length; i++) { const [ax, ay] = H[i - 1], [bx, by] = H[i]; if (ax === bx || ay === by) continue; const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 14); for (let k = 0; k <= n; k++) S.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n, 10]); }   // tramos en diagonal
  S.push([1040, 232, 50]);   // la cápsula
  S.push([240, 250, 46]); ring(240, 250, 97, 6, 18, 0.52, 0.52 + TAU); ring(240, 250, 158, 26, 15, Math.PI * 0.775, Math.PI * 1.725);   // rotonda
  S.push([228, 860, 62], [328, 760, 20]);                                                                                          // mesa del mundo y globo
  S.push([202, 1408, 11], [302, 1406, 11], [366, 1480, 11]);                                                                       // taburetes
  S.push([660, 1478, 72], [772, 1556, 14], [782, 1526, 11], [772, 1418, 17], [764, 1482, 19]);                                       // taller
  S.push([1040, 1470, 60]); ring(1040, 1470, 111, 12, 11, -0.22, Math.PI + 0.22);                                                   // trofeos
  S.push([1470, 1494, 86]); ring(1700, 264, 100, 3, 13, -Math.PI / 2, -Math.PI / 2 + TAU);                                           // gachapón y teletransportador
  S.push([2170, 1430, 58]); for (let i = 0; i < 15; i++) { const a = -0.75 + i * (Math.PI + 1.2) / 14; S.push([2170 + Math.cos(a) * 155, 1430 + Math.sin(a) * 145, 22]); }   // castillo y corona de cristales
  S.push([1955, 1335, 20], [2455, 1490, 20], [1980, 1540, 26], [2400, 1310, 20], [2436, 1318, 20], [2030, 215, 14], [2462, 360, 14], [2534, 262, 13], [2534, 338, 13], [2460, 1075, 38]);
  for (const [x, y] of [[862, 330], [1218, 330], [1610, 1330], [905, 1365], [1175, 1365], [384, 800], [384, 920], [1880, 742], [1880, 978], [740, 160], [460, 172]]) S.push([x, y, 13]);   // macetas
  for (const [x, y, r] of [[730, 120, 17], [762, 128, 14], [1300, 100, 16], [880, 1600, 16], [850, 1612, 13], [1640, 1610, 17], [790, 110, 14], [1290, 132, 14], [1610, 1600, 14], [1605, 1628, 14], [835, 330, 6], [1245, 330, 6]]) S.push([x, y, r]);
  for (const [x, y] of [[2016, 604], [2050, 602], [2014, 640], [2506, 604], [2472, 602], [2508, 640]]) S.push([x, y, 18]);   // cajas de la arena
  S.push([630, 640, 52], [1460, 636, 46], [1534, 1056, 9], [1534, 1112, 9]);   // reloj de sol, conejo de seto y macetas
  S.push([1992, 1112, 14], [2524, 1118, 14]);
  for (const [x, y, r] of [[20, 20, 82], [2580, 20, 82], [2580, 1680, 82], [20, 1680, 82]]) S.push([x, y, r]);   // torres de las esquinas
  return S;
}
function cdWalls() {   // cajas invisibles [x, y, ancho, alto]
  const W = WORLD.w, H = WORLD.h, B = [[0, 0, W, 58], [0, H - 58, W, 58], [0, 0, 58, H], [W - 58, 0, 58, H], [470, 58, 230, 84], [1330, 58, 70, 92], [1440, 58, 320, 82], [520, 1590, 280, 60], [896, 1590, 288, 60],
    [1960, 556, 590, 22], [1960, 1132, 590, 22], [2532, 560, 18, 590],
    [78, 710, 58, 300], [143, 732, 130, 20], [143, 968, 130, 20], [180, 1428, 164, 100], [127, 1578, 230, 22], [104, 1387, 24, 170], [533, 1463, 46, 118], [622, 1574, 88, 44], [1465, 220, 70, 90], [2016, 1036, 108, 58], [2226, 580, 112, 16], [2108, 584, 100, 24], [2360, 584, 42, 24], [1398, 1042, 124, 84], [557, 1009, 146, 146], [516, 172, 82, 50]];
  for (const [x, y, v] of [[1935, 660, 1], [1935, 1060, 1], [1360, 770], [1500, 770], [1360, 950], [1500, 950], [580, 770], [440, 770], [580, 950], [440, 950]].map(([x, y, v]) => v ? [x, y, 1] : [x + 70, y + (y < 860 ? 12 : -12), 0])) B.push(v ? [x - 12, y - 36, 24, 72] : [x - 36, y - 11, 72, 22]);   // bancos
  for (const P of CD_HEDGES) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; if (ax === bx || ay === by) B.push([Math.min(ax, bx) - 9, Math.min(ay, by) - 9, Math.abs(ax - bx) + 18, Math.abs(ay - by) + 18]); }
  return B;
}
// ---------------------------------------------------------------- imágenes
const ARTS = {};
function artGet(name) {   // hoja de dibujos: se pide al usarla por primera vez; mientras llega devuelve null
  let im = ARTS[name];
  if (!im) { im = ARTS[name] = new Image(); im.onerror = () => { im.bad = true; }; im.src = 'img/arte/' + name + '.webp'; if (im.decode) im.decode().then(() => { im.ok = true; }, () => { im.ok = !im.bad && im.naturalWidth > 0; }); else im.onload = () => { im.ok = true; }; }
  return im.ok ? im : null;
}
function ftPiece(g, name, sx, sy, sw, sh, x, y, k = 1, rot = 0) { const im = artGet(name); if (!im) return; const K = im.naturalWidth / 1040; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(k, k); g.drawImage(im, (sx - sw / 2) * K, (sy - sh / 2) * K, sw * K, sh * K, -sw / 2, -sh / 2, sw, sh); g.restore(); }   // hojas de piezas: 1040 px de ancho a escala 1
const cdLienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const cdSoft = rgb => rkSpr('cdsoft' + rgb, 128, (g, S) => { const c = S / 2, q = g.createRadialGradient(c, c, 0, c, c, c); for (const [f, a] of [[0, 1], [0.2, 0.78], [0.45, 0.38], [0.7, 0.12], [1, 0]]) q.addColorStop(f, `rgba(${rgb},${a})`); g.fillStyle = q; g.fillRect(0, 0, S, S); });   // luz suave sin el núcleo blanco
const cdTono = rgb => rgb.split(',').map(v => Math.round(v / 24) * 24).map(v => Math.min(255, v)).join(',');   // redondea los colores que cambian sin parar, para no llenar la memoria de luces
function cdRR(q, x, y, w, h, r) { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); }
const cdSee = (x, y, m) => x > cam.x - m && y > cam.y - m && x < cam.x + VW + m && y < cam.y + VH + m;
const cdLow = () => OPT.fx === 'bajo' || CD.q > 0;
const cdSc = () => DPR * ZOOM;
function cdCalidad() {   // mide los fotogramas de verdad: si va a menos de ~42 por segundo durante un rato, quita adornos
  const now = performance.now(), d = now - (CD.ft || now); CD.ft = now; CD.n++;
  if (lobbyPanel || d > 250 || document.hidden) { CD.lento = 0; return; }
  CD.ema = (CD.ema || 16) * 0.95 + d * 0.05; if (game.t < 4) { CD.lento = 0; return; }
  CD.lento = CD.ema > 24 ? (CD.lento || 0) + d : Math.max(0, (CD.lento || 0) - d);
  if (CD.lento > 2500 && CD.q < 2) { CD.q++; CD.lento = -3000; }
}
// ---------------------------------------------------------------- cielo e isla
let cdPat = null;
const CD_ISLOTES = [[555, 200, 304, 400, -390, 330, 0.62, 0.8], [863, 200, 286, 400, 2960, 760, 0.74, 0.82], [555, 200, 304, 400, 2840, 1960, 0.5, 0.7], [863, 200, 286, 400, 560, 2010, 0.6, 0.76], [863, 200, 286, 400, 1700, -330, 0.5, 0.72], [555, 200, 304, 400, 420, -300, 0.44, 0.68]];
const cdAire = (g, u, v, w, h, x, y, k, a) => { const im = artGet('aire'); if (!im) return; const K = im.naturalWidth / 1040; g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(im, (u - w / 2) * K, (v - h / 2) * K, w * K, h * K, -w / 2 * k, -h / 2 * k, w * k, h * k); g.restore(); };
function cdCielo(g, cx, cy, t) {
  if (cx > 10 && cy > 10 && cx + VW < WORLD.w - 10 && cy + VH < WORLD.h - 10) return; const mx = cx + VW / 2, my = cy + VH / 2;
  CD_ISLOTES.forEach(([u, v, w, h, x, y, k, par], i) => { const X = (x - mx) * par + VW / 2 + Math.sin(t * 0.17 + i * 2) * 6, Y = (y - my) * par + VH / 2 + Math.sin(t * 0.5 + i * 1.7) * 5, R = 200 * k; if (X < -R || Y < -R || X > VW + R || Y > VH + R) return; cdAire(g, u, v, w, h, X, Y, k); if (u === 555) cdAspas(g, X + 11 * k, Y - 12 * k, k, t * 0.7 + i); });
  { const c = (t * 7) % 3600, X = c - 400 - cx * 0.86, Y = 1790 + Math.sin(t * 0.13) * 30 - cy * 0.86; if (X > -90 && X < VW + 90 && Y > -120 && Y < VH + 120) cdAire(g, 470, 590, 220, 240, X, Y, 0.62); }   // globo que cruza despacio bajo la muralla sur
  const X = -206 - cx + Math.sin(t * 0.31) * 7, Y = 1090 - cy + Math.sin(t * 0.43) * 9, a = Math.sin(t * 0.23) * 0.03; if (X < -140 || Y < -260 || Y > VH + 260) return;   // dirigible amarrado al torreón oeste
  g.strokeStyle = '#6b4a2c'; g.lineWidth = 2.4; for (const [dx, dy, tx, ty] of [[36, -170, -18, 1044], [40, 60, -18, 1078]]) { const x0 = X + dx, y0 = Y + dy, x1 = tx - cx, y1 = ty - cy; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 16, x1, y1); g.stroke(); }
  g.save(); g.translate(X, Y); g.rotate(a); cdAire(g, 180, 390, 360, 780, 0, 0, 0.6); for (const q of [-1, 1]) { g.globalAlpha = 0.16; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(q * 74.4, 44, 20, 0, TAU); g.fill(); for (let j = 0; j < 3; j++) { g.globalAlpha = [0.95, 0.4, 0.2][j]; cdAire(g, 640, 560, 84, 84, q * 74.4, 44, 0.55, (t * 7 - j * 0.35) * q); } } g.globalAlpha = 1; g.restore();
}
function cdAspas(g, x, y, k, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#7a4d24'; g.fillRect(4, -2, 62, 4); g.fillStyle = 'rgba(255,248,232,.95)'; g.fillRect(16, 2, 50, 15); g.strokeStyle = '#a9713a'; g.lineWidth = 1.5; g.strokeRect(16, 2, 50, 15); g.beginPath(); g.moveTo(33, 2); g.lineTo(33, 17); g.moveTo(50, 2); g.lineTo(50, 17); g.stroke(); } g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); g.restore(); }
function cdArco() { return rkSpr('cdarco', 190, (g, S) => { g.lineWidth = 3.8; ['255,90,90', '255,190,80', '250,250,120', '110,240,140', '100,190,255', '190,130,255'].forEach((c, i) => { g.strokeStyle = `rgb(${c})`; for (let j = 0; j < 16; j++) { const a = -2.7 + j * 0.135; g.globalAlpha = Math.sin(Math.PI * (j + 0.5) / 16) ** 1.4; g.beginPath(); g.arc(S / 2, S / 2, 82 - i * 3.5, a, a + 0.137); g.stroke(); } }); }); }
function cdCascada(g, t) {   // el salto de agua del este: hilos que aceleran y se deshacen en bruma antes de llegar a las nubes, con un arcoíris
  if (!cdSee(2740, 300, 190)) return; const low = cdLow(), X = f => 2662 + 128 * (1 - (1 - f) ** 1.35), W = f => 21 + 9 * f + 11 * f * f, noc = cdHora(t)[0]; g.save(); g.lineCap = 'round';
  for (let i = 0; i < (low ? 20 : 52); i++) { const v = 0.95 + srnd(i, 91) * 0.6, f = (t * v + srnd(i, 92)) % 1, u = srnd(i, 93) * 2 - 1, q = f * f * 0.55 + f * 0.45, e = Math.min(1, q + 0.05 + 0.13 * q), al = Math.min(1, f * 7) * (1 - q) ** 0.8; g.globalAlpha = (i % 4 ? 0.62 : 0.85) * al; g.strokeStyle = i % 3 ? '#ffffff' : '#a9e6fb'; g.lineWidth = 1.3 + srnd(i, 94) * 2.6 + q; g.beginPath(); g.moveTo(X(q), 300 + u * W(q)); g.lineTo(X(e), 300 + u * W(e) + Math.sin(t * 5 + i) * q * 2); g.stroke(); }
  for (let i = 0; i < (low ? 6 : 16); i++) { const f = (t * (0.13 + srnd(i, 95) * 0.07) + srnd(i, 789)) % 1, u = srnd(i, 790) * 2 - 1, z = 14 + f * 36, w = 1.5 + srnd(i, 791); g.globalAlpha = 0.42 * Math.sin(Math.PI * f) ** 0.8 * (1 - 0.35 * noc); g.drawImage(cdSoft('244,251,255'), 2752 + f * 128 - z * w, 300 + u * (34 + f * 26) + Math.sin(t * 0.7 + i * 2) * 7 - z * 0.7, z * 2 * w, z * 1.4); }   // jirones de bruma que se lleva el viento
  for (let i = 0; i < (low ? 7 : 14); i++) { const u = srnd(i, 781) * 2 - 1, f = (t * (0.5 + srnd(i, 782) * 0.3) + srnd(i, 783)) % 1, z = 14 + srnd(i, 784) * 12 + f * 12; g.globalAlpha = 0.66 * Math.sin(Math.PI * f) ** 0.7; g.drawImage(cdSoft('240,250,255'), 2734 + f * 34 - z + (1 - u * u) * 6, 300 + u * (37 + f * 5) - z, z * 2, z * 2); }   // espuma: no se ve dónde acaba
  if (!low) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.2 + 0.06 * Math.sin(t * 0.8)) * (1 - noc); if (g.globalAlpha > 0.01) g.drawImage(cdArco(), 2752 - 95, 322 - 95, 190, 190); }
  g.restore(); g.globalAlpha = 1;
}
// La foto: 5 × 4 baldosas de 640 × 575 unidades de mundo
const CDT = { w: 640, h: 575, nx: 5, ny: 4, T: new Map(), sc: 0, van: 0 };
function cdPide(k, sc) {   // carga una baldosa y la deja al tamaño justo de la pantalla (fuera del hilo principal si se puede)
  const o = { b: null, al: 0, u: CD.n }, url = 'img/arte/ciudadela/' + k + '.webp', op = sc < 1.39 ? { resizeWidth: Math.round(CDT.w * sc), resizeHeight: Math.round(CDT.h * sc), resizeQuality: 'high' } : undefined; CDT.T.set(k, o); CDT.van++;
  const listo = b => { CDT.van--; if (CDT.T.get(k) === o) o.b = b; else if (b && b.close) b.close(); };
  const imagen = () => { const im = new Image(); im.onload = () => { if (window.createImageBitmap) createImageBitmap(im, op).then(listo, () => listo(im)); else listo(im); }; im.onerror = () => { CDT.van--; }; im.src = url; };
  if (window.createImageBitmap && window.fetch && location.protocol.startsWith('http')) fetch(url).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => createImageBitmap(b, op)).then(listo, imagen); else imagen();
}
function cdTira(k) { const o = CDT.T.get(k); CDT.T.delete(k); if (o && o.b && o.b.close) o.b.close(); }
function cdSoltar() {   // al salir de la base se suelta todo lo pesado; queda la miniatura para volver sin esperar
  for (const k of [...CDT.T.keys()]) cdTira(k); for (const k in ARTS) if (k !== 'ciudadela-s') delete ARTS[k];
  cdPat = null; CD.agua = null; CD.lm = CD.lf = null; CD.exp = null; CD.rem = null; CD.viva = false; for (const k in ST_CARD) delete ST_CARD[k];
}
function cdNubes(g, cx, cy, t) {   // mar de nubes: dos capas a distinta velocidad, solo en la franja que asoma por fuera de la isla
  const x0 = clamp(12 - cx, 0, VW), y0 = clamp(12 - cy, 0, VH), x1 = clamp(WORLD.w - 12 - cx, 0, VW), y1 = clamp(WORLD.h - 12 - cy, 0, VH), R = [];
  if (y0 > 0) R.push([0, 0, VW, y0]); if (y1 < VH) R.push([0, y1, VW, VH - y1]); if (x0 > 0) R.push([0, y0, x0, y1 - y0]); if (x1 < VW) R.push([x1, y0, VW - x1, y1 - y0]);
  if (!R.length) return; g.fillStyle = '#7fa3d8'; for (const [x, y, w, h] of R) g.fillRect(x, y, w, h);
  const n = artGet('nubes'); if (n && !cdPat) cdPat = g.createPattern(n, 'repeat'); if (!cdPat) return;
  for (const [s, par, v, al] of cdLow() ? [[1.5, 0.6, 9, 1]] : [[2.3, 0.4, 6, 0.6], [1.25, 0.68, 15, 0.95]]) { const ox = -cx * par - t * v, oy = -cy * par - t * v * 0.35; g.save(); g.globalAlpha = al; g.translate(ox, oy); g.scale(s, s); g.fillStyle = cdPat; for (const [x, y, w, h] of R) g.fillRect((x - ox) / s, (y - oy) / s, w / s, h / s); g.restore(); }
}
function cdFloor(cx, cy) {
  const g = ctx, t = game.t, S = cdSc(), sc = Math.min(1.4, OPT.fx === 'bajo' ? Math.min(1, S) : S); CD.viva = true; cdCalidad(); const ms = performance.now(), paso = Math.min(0.5, (ms - (CDT.ms || ms)) / 160); CDT.ms = ms;
  if (Math.abs(sc - CDT.sc) > 0.01) { for (const k of [...CDT.T.keys()]) cdTira(k); CDT.sc = sc; }
  cdNubes(g, cx, cy, t); cdCielo(g, cx, cy, t);
  const mini = artGet('ciudadela-s'), M = CD.m, px = v => Math.round(v * S) / S, falta = []; let nuevas = 0;
  for (let j = 0; j < CDT.ny; j++) for (let i = 0; i < CDT.nx; i++) {
    const wx = i * CDT.w - M, wy = j * CDT.h - M, d = Math.max(wx - cx - VW, cx - wx - CDT.w, wy - cy - VH, cy - wy - CDT.h), k = i + '' + j, o = CDT.T.get(k);
    if (d > 520) { if (o && o.b) cdTira(k); continue; }
    if (!o) { if (d < 240) falta.push([d, k]); if (d > 0) continue; }
    if (d > 0) continue;
    const x = px(wx - cx), y = px(wy - cy), w = px(wx + CDT.w - cx) - x, h = px(wy + CDT.h - cy) - y;   // bordes al píxel: sin rayas entre baldosas
    if (o && o.b && (o.al > 0 || nuevas < 1)) { if (!o.al) nuevas++; o.al = Math.min(1, o.al + Math.max(0.1, paso)); }   // como mucho una baldosa nueva por fotograma
    const al = o && o.b ? o.al : 0;
    if (al < 1 && mini) { const q = mini.naturalWidth / 3200; g.drawImage(mini, i * CDT.w * q, j * CDT.h * q, CDT.w * q, CDT.h * q, x, y, w, h); }
    if (al > 0) { g.globalAlpha = al; g.drawImage(o.b, x, y, w, h); g.globalAlpha = 1; }
  }
  falta.sort((a, b) => a[0] - b[0]); for (const [, k] of falta) { if (CDT.van > 2) break; cdPide(k, sc); }
}
// ---------------------------------------------------------------- a ras de suelo (coordenadas de mundo)
const cdPiece = (g, u, v, w, h, x, y, k, a) => { const im = artGet('ciudadela-piezas'); if (!im) return; const K = im.naturalWidth / 1040; g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(im, (u - w / 2) * K, (v - h / 2) * K, w * K, h * K, -w / 2 * k, -h / 2 * k, w * k, h * k); g.restore(); };   // pieza suelta (unidades de piezas(): celdas de 260)
const cdInCanal = (x, y) => { const d = Math.hypot(x - CD.x, y - CD.y); return d > 270 && d < 298 && Math.abs(x - CD.x) > 118 && Math.abs(y - CD.y) > 100; };
const cdPondIn = (x, y) => ((x - 2230) / 195) ** 2 + ((y - 300) / 112) ** 2 < 1 && Math.abs(x - 2237 + (y - 300) * 0.18) > 34;
function cdRipple(g, x, y, t) { for (let k = 0; k < 3; k++) { const f = (t * 1.1 + k / 3) % 1; g.globalAlpha = 0.65 * (1 - f); g.strokeStyle = '#eafcff'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, 12 + f * 28, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
function cdFish(g, x, y, h, s, c1, c2, w) {   // carpa koi: cuerpo afinado, aletas y cola que ondea
  g.save(); g.translate(x, y); g.rotate(h); g.scale(s, s); g.globalAlpha = 0.28; g.fillStyle = '#04324a'; g.beginPath(); g.ellipse(4, 6, 12, 5, 0, 0, TAU); g.fill(); g.globalAlpha = 0.8;
  g.fillStyle = c1; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-15, -4 + w * 5, -21, -6 + w * 9); g.quadraticCurveTo(-17, w * 6, -21, 6 + w * 9); g.quadraticCurveTo(-15, 4 + w * 5, -8, 0); g.fill();
  g.beginPath(); g.moveTo(4, -4); g.quadraticCurveTo(-1, -11, -5, -10); g.lineTo(-2, -3); g.moveTo(4, 4); g.quadraticCurveTo(-1, 11, -5, 10); g.lineTo(-2, 3); g.fill();
  g.beginPath(); g.moveTo(14, 0); g.bezierCurveTo(11, -6, -2, -6, -11, w * 1.5); g.bezierCurveTo(-2, 6, 11, 6, 14, 0); g.fill(); g.fillStyle = c2; g.beginPath(); g.ellipse(5, -1, 4.4, 3.2, 0.3, 0, TAU); g.ellipse(-4, 1, 3, 2, -0.3, 0, TAU); g.fill(); g.restore();
}
function cdAgua(g, key, path, x0, y0, w, h, t, orilla, tapa) {   // red de luz del agua: dos capas de cáusticas recortadas a su forma, en un lienzo a media escala que se renueva 20 veces por segundo
  if (cdLow() || !cdSee(x0 + w / 2, y0 + h / 2, Math.max(w, h) / 2 + 10)) return; const im = artGet('causticas'); if (!im) return; const A = CD.agua || (CD.agua = {}), K = 0.5;
  if (!A.pat) { const N = 1024, c = cdLienzo(N, N), q = c.getContext('2d'); for (const [X, Y] of [[0, 0], [512, 0], [0, 512], [512, 512]]) q.drawImage(im, X, Y, 512, 512);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, N, N); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 15; i++) { const X = srnd(i, 3311) * N, Y = srnd(i, 3312) * N, r = 130 + srnd(i, 3313) * 190; q.globalAlpha = 0.45 + srnd(i, 3314) * 0.5; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) q.drawImage(cdSoft('0,0,0'), X + ox - r, Y + oy - r, r * 2, r * 2); } A.pat = g.createPattern(c, 'repeat'); }   // claros sin reflejos
  let o = A[key]; if (!o) { o = A[key] = { c: cdLienzo(w * K, h * K), m: cdLienzo(w * K, h * K), n: -9 }; const q = o.m.getContext('2d'); q.setTransform(K, 0, 0, K, -x0 * K, -y0 * K); if (tapa) tapa(q); q.beginPath(); path(q); q.fill(); q.globalCompositeOperation = 'destination-out'; q.lineJoin = 'round'; for (const [W, a] of orilla) { q.globalAlpha = a; q.lineWidth = W; q.stroke(); } }   // la forma, con la luz apagándose hacia la orilla
  if (CD.n - o.n > 2 || CD.n < o.n) { o.n = CD.n; const q = o.c.getContext('2d'), W = o.c.width, H = o.c.height; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, W, H); q.fillStyle = A.pat;
    for (const [s, dx, dy, a, rot] of [[0.58, 11, 7, 0.4, 0], [0.37, -9, 10, 0.34, 0.6]]) { const e = s * K; q.save(); q.globalAlpha = a; q.rotate(rot); q.translate(t * dx * K, t * dy * K); q.scale(e, e); const c = Math.cos(rot), z = Math.sin(rot), P = [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => [(x * c + y * z - t * dx * K) / e, (-x * z + y * c - t * dy * K) / e]), a0 = Math.min(...P.map(p => p[0])), a1 = Math.max(...P.map(p => p[0])), b0 = Math.min(...P.map(p => p[1])), b1 = Math.max(...P.map(p => p[1])); q.fillRect(a0, b0, a1 - a0, b1 - b0); q.restore(); }
    q.globalCompositeOperation = 'destination-in'; q.drawImage(o.m, 0, 0); }
  g.drawImage(o.c, x0, y0, o.c.width / K, o.c.height / K);
}
const CD_LILY = [[2130, 260, 17], [2160, 285, 13], [2330, 350, 18], [2362, 330, 13], [2310, 240, 15], [2110, 330, 12]];
const cdPondPath = g => { for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU; g.lineTo(2230 + Math.cos(t) * (203 + 18 * Math.sin(t * 3 + 1) + 10 * Math.sin(t * 5)), 300 + Math.sin(t) * (116 + 12 * Math.sin(t * 2) + 8 * Math.sin(t * 4 + 2))); } g.closePath(); g.moveTo(2424, 288); g.lineTo(2450, 291); g.lineTo(2520, 280); g.lineTo(2534, 280); g.lineTo(2534, 320); g.lineTo(2520, 320); g.lineTo(2450, 332); g.lineTo(2424, 328); g.closePath(); for (const [x, y, r] of CD_LILY) { g.moveTo(x + r, y); g.arc(x, y, r, TAU, 0, true); } };   // la orilla, con huecos para los nenúfares
const cdPuente = g => { g.beginPath(); g.rect(1900, 60, 760, 500); g.moveTo(2300, 158); g.lineTo(2253, 437); g.lineTo(2176, 437); g.lineTo(2222, 158); g.closePath(); g.clip('evenodd'); };   // todo menos el puente: el agua y las carpas pasan por debajo
const cdCanalPath = g => { for (const a of [0, 1, 2, 3]) { const R = 294, q = 274, c = a * TAU / 4, o = [Math.asin(104 / R), Math.acos(122 / R)], i = [Math.asin(104 / q), Math.acos(122 / q)], A = a % 2 ? [TAU / 4 - o[1], TAU / 4 - o[0], TAU / 4 - i[1], TAU / 4 - i[0]] : [o[0], o[1], i[0], i[1]]; g.moveTo(CD.x + Math.cos(c + A[0]) * R, CD.y + Math.sin(c + A[0]) * R); g.arc(CD.x, CD.y, R, c + A[0], c + A[1]); g.arc(CD.x, CD.y, q, c + A[3], c + A[2], true); g.closePath(); } };
const cdCometa = () => rkSpr('cdcometa', 340, (g, S) => { g.lineWidth = 9; g.strokeStyle = '#ffe7a0'; for (let k = 0; k < 24; k++) { g.globalAlpha = Math.sin(Math.PI * (k + 0.5) / 24) ** 2; g.beginPath(); g.arc(S / 2, S / 2, 153.5, -k * 0.05 - 0.05, -k * 0.05); g.stroke(); } });
function cdGround() {
  const g = ctx, t = game.t, low = cdLow(), noc = cdHora(t)[0]; cdTema(); if (CD.ondaP && !lobbyPanel) { CD.ondaP = false; CD.ondaT = t; CD.cine = me ? [me.x, me.y] : null; } CD.luces.length = 0; if (CD.fiestaP) { CD.fiestaP = false; CD.fiesta = t + 0.01; } if (CD.ondaT > t + 1) CD.ondaT = -99; if (CD.fiesta > t + 1) CD.fiesta = 0;
  if (cdSee(CD.x, CD.y, 300)) {   // canal: brillos que corren
    cdAgua(g, 'canal', cdCanalPath, CD.x - 296, CD.y - 296, 592, 592, t, [[3, 0.6]]);
    g.lineCap = 'round'; g.strokeStyle = '#e4fbff'; g.lineWidth = 1.8; for (let i = 0; i < (low ? 8 : 22); i++) { const r = 274 + srnd(i, 1) * 20, a = srnd(i, 2) * TAU + t * (0.05 + srnd(i, 3) * 0.05), L = 0.03 + srnd(i, 4) * 0.07; if (!cdInCanal(CD.x + Math.cos(a) * r, CD.y + Math.sin(a) * r) || !cdInCanal(CD.x + Math.cos(a + L) * r, CD.y + Math.sin(a + L) * r)) continue; g.globalAlpha = 0.2 + 0.5 * Math.max(0, Math.sin(t * 1.6 + i * 2.1)); g.beginPath(); g.arc(CD.x, CD.y, r, a, a + L); g.stroke(); }
    g.lineCap = 'butt'; g.globalAlpha = 1;
    g.save(); g.globalCompositeOperation = 'lighter';   // un destello recorre el aro de latón y la rosa respira
    g.save(); g.globalAlpha = 0.34; g.translate(CD.x, CD.y); g.rotate(t * 0.5); g.drawImage(cdCometa(), -170, -170, 340, 340); g.restore();
    g.globalAlpha = 0.16 + 0.08 * Math.sin(t * 1.6); g.drawImage(cdSoft('190,150,255'), CD.x - 150, CD.y - 150, 300, 300);
    if (!low) for (let i = 0; i < 9; i++) { const f = (t * 0.23 + srnd(i, 31)) % 1, n = Math.floor(t * 0.23 + srnd(i, 31)), a = srnd(n + i * 7, 32) * TAU, d = 20 + srnd(n + i * 7, 33) * 118, s = Math.sin(Math.PI * f); g.globalAlpha = s; g.fillStyle = '#fff6d6'; avStar(g, CD.x + Math.cos(a) * d, CD.y + Math.sin(a) * d, 6 * s, 0.3); g.fill(); }
    g.restore();
  }
  for (const Q of players) if (!Q.dead && (cdInCanal(Q.x, Q.y) || cdPondIn(Q.x, Q.y))) cdRipple(g, Q.x, Q.y, t);
  for (const [i, [x, y]] of CD_FUENTES.entries()) if (cdSee(x, y, 70)) {   // fuentes: chorro, anillos y gotas que caen en arco
    g.strokeStyle = '#effdff'; for (let k = 0; k < 3; k++) { const f = (t * 0.55 + k / 3) % 1; g.globalAlpha = 0.55 * (1 - f); g.lineWidth = 2; g.beginPath(); g.arc(x, y, 27 + f * 24, 0, TAU); g.stroke(); }
    g.fillStyle = '#f4feff'; for (let k = 0; k < (low ? 8 : 18); k++) { const f = (t * 1.1 + srnd(k, 41 + i)) % 1, a = k * 2.39996, d = 6 + f * (22 + srnd(k, 43) * 14), z = Math.sin(f * Math.PI); g.globalAlpha = 0.95 - f * 0.4; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6 + z * 1.9, 0, TAU); g.fill(); }
    g.globalAlpha = 0.75 + 0.2 * Math.sin(t * 11); g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('200,245,255'), x - 16, y - 16, 32, 32); g.restore(); g.globalAlpha = 1;
  }
  cdCascada(g, t);
  if (cdSee(2230, 300, 240)) {   // estanque: carpas, ondas y destellos
    g.save(); cdPuente(g);
    for (let i = 0; i < 6; i++) { const sp = (0.16 + srnd(i, 51) * 0.12) * (i % 2 ? -1 : 1), a = t * sp + i * 1.7, ra = 70 + srnd(i, 52) * 95, rb = 34 + srnd(i, 53) * 50, x = 2230 + Math.cos(a) * ra, y = 300 + Math.sin(a) * rb; cdFish(g, x, y, Math.atan2(Math.cos(a) * rb * sp, -Math.sin(a) * ra * sp), 1.05 + srnd(i, 54) * 0.35, ['#ff7a2e', '#fff3e2', '#ffb02e', '#f4442e', '#fffaf0', '#ff8f4a'][i], ['#fff3e2', '#ff6a2a', '#fff', '#fff3e2', '#2b2b35', '#fff'][i], Math.sin(t * 7 + i * 2)); }
    g.restore(); cdAgua(g, 'poza', cdPondPath, 1995, 160, 545, 280, t, [[12, 0.3], [6, 0.4]], cdPuente); if (!low) cdFlotan(g, t, noc);
    g.strokeStyle = '#dcf9ff'; for (let i = 0; i < 6; i++) { const f = (t * 0.22 + srnd(i, 5)) % 1, px = 2230 + (srnd(i, 6) - 0.5) * 240, py = 300 + (srnd(i, 7) - 0.5) * 120; if (Math.abs(px - 2237) < 60) continue; g.globalAlpha = 0.4 * Math.sin(Math.PI * f); g.lineWidth = 1.6; g.beginPath(); g.arc(px, py, 4 + f * 24, 0, TAU); g.stroke(); } g.globalAlpha = 1;
  }
  for (const [i, [x, y]] of CD_BRASEROS.entries()) if (cdSee(x, y, 70)) cdFire(g, x, y + 4, t + i * 1.3 + 5);   // braseros de las torres
  cdVentanas(g, noc); if (CD.q < 2) { cdVecinos(g, t, low); cdVisitas(g, t); }
  { const n = lbNear('start');   // la alfombra guía hacia el portal: los rombos se encienden uno tras otro
    if (cdSee(1040, 500, 140)) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const f = Math.max(0, Math.sin(t * 2.6 + i * 0.75)); g.globalAlpha = 0.8 * f * f; g.drawImage(cdSoft('255,214,110'), 1040 - 30, 440 + i * 36 - 24, 60, 48); } g.restore(); }
    Capsula.base(1040, 232, n); }
  if (cdSee(2170, 1430, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 + 0.1 * Math.sin(t * 1.4); g.drawImage(cdSoft('150,225,255'), 2030, 1290, 280, 280); for (let i = 0; i < (low ? 6 : 12); i++) { const f = (t * 0.5 + srnd(i, 61)) % 1, a = srnd(i, 62) * TAU, d = 30 + srnd(i, 63) * 140, s = Math.sin(Math.PI * f); g.globalAlpha = s; g.fillStyle = '#ffffff'; avStar(g, 2170 + Math.cos(a) * d, 1430 + Math.sin(a) * d * 0.93, 5.5 * s, 0.2); g.fill(); } g.restore(); }   // el hielo centellea
  g.globalAlpha = 1;
}
function cdRemolino(rgb) {   // el remolino ya teñido del color del mapa y con su hondura (se rehace solo si cambia el color)
  const V = artGet('remolino'); if (!V) return null; let o = CD.rem; if (o && o.rgb === rgb) return o.c; if (!o) o = CD.rem = { c: cdLienzo(222, 222) }; o.rgb = rgb;
  const q = o.c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, 222, 222); q.drawImage(V, 0, 0, 222, 222); q.globalCompositeOperation = 'color'; q.globalAlpha = 0.82; q.fillStyle = `rgb(${rgb})`; q.fillRect(0, 0, 222, 222);
  q.globalCompositeOperation = 'destination-in'; q.globalAlpha = 1; q.beginPath(); q.arc(111, 111, 106.5, 0, TAU); q.fill(); return o.c;
}
const cdHondo = () => rkSpr('cdhondo', 148, (g, S) => { const c = S / 2, q = g.createRadialGradient(c, c, 50, c, c, 72); q.addColorStop(0, 'rgba(20,4,2,0)'); q.addColorStop(1, 'rgba(20,4,2,.75)'); g.fillStyle = q; g.beginPath(); g.arc(c, c, 72, 0, TAU); g.fill(); });
function cdPortal(x, y, near) {   // remolino dentro del estrado: dos capas que giran, ascuas que se traga y runas que laten
  if (!cdSee(x, y, 200)) return; const t = game.t, g = ctx, [T0, forma] = cdTema(), T3 = cdTono(T0), V = cdRemolino(T3); g.save();
  if (V) { g.save(); g.translate(x, y); g.rotate(-t * 0.9); g.drawImage(V, -74, -74, 148, 148); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 + 0.25 * near; g.rotate(-t * 0.8); g.drawImage(V, -52, -52, 104, 104); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 + 0.2 * Math.sin(t * 5); g.drawImage(cdSoft('255,222,150'), x - 46, y - 46, 92, 92);
  for (let k = 0; k < 14; k++) { const f = (t * 0.6 + k * 0.137) % 1, a = k * 2.4 - f * 5.5, r = 66 * (1 - f); g.globalAlpha = f; g.drawImage(rkGlowSpr('255,232,180'), x + Math.cos(a) * r - 5, y + Math.sin(a) * r - 5, 10, 10); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(cdHondo(), x - 74, y - 74, 148, 148);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + TAU / 32, on = Math.max(0, Math.sin(t * 2.4 - i * TAU / 16)); g.globalAlpha = (0.12 + 0.75 * on * on) * (0.7 + 0.5 * near); g.drawImage(cdSoft(T3), x + Math.cos(a) * 94 - 24, y + Math.sin(a) * 94 - 24, 48, 48); }
  if (!cdLow()) cdEscapa(g, x, y, t, forma, T3);
  for (const [i, [bx, by]] of CD_FIRES.entries()) cdFire(g, bx, by, t + i * 0.37);
  if (near > 0) { g.globalAlpha = 0.55 * near; g.strokeStyle = '#ffdca0'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 77 + Math.sin(t * 6) * 2, 0, TAU); g.stroke(); }
  g.restore();
}
function cdGull(g, x, y, h, t, k) {   // vista desde arriba: alas largas en M con las puntas negras, cuerpo fino y cola en abanico; alterna planeo y aleteo
  const cyc = (t * 0.35 + k * 0.37) % 1, fl = cyc < 0.42 ? Math.sin(cyc / 0.42 * TAU * 3) * Math.sin(cyc / 0.42 * Math.PI) : 0.06 * Math.sin(t * 2 + k), sp = 1 - Math.abs(fl) * 0.38, sw = fl * 5;
  for (const sh of [1, 0]) { g.save(); g.translate(x + (sh ? 42 : 0), y + (sh ? 56 : 0)); g.rotate(h); g.scale(0.92, 0.92); g.globalAlpha = sh ? 0.16 : 1;
    for (const q of [-1, 1]) { g.save(); g.scale(1, q * sp); g.fillStyle = sh ? '#0a1430' : '#eef2f8'; g.beginPath(); g.moveTo(5, 1); g.quadraticCurveTo(10 + sw, 12, 8 + sw, 19); g.quadraticCurveTo(3 + sw, 31, -9 - sw, 43); g.quadraticCurveTo(-6, 29, -3, 20); g.quadraticCurveTo(-5, 10, -6, 1); g.closePath(); g.fill(); if (!sh) { g.fillStyle = '#b9c4d6'; g.beginPath(); g.moveTo(-4, 3); g.quadraticCurveTo(-1, 14, -1, 20); g.quadraticCurveTo(-4, 31, -8.4 - sw, 41); g.quadraticCurveTo(-6, 29, -3, 20); g.quadraticCurveTo(-5, 10, -6, 1); g.fill(); g.fillStyle = '#2b3140'; g.beginPath(); g.moveTo(-9 - sw, 43); g.quadraticCurveTo(-3, 37, -1.6 + sw * 0.4, 33); g.lineTo(-5.6, 33); g.closePath(); g.fill(); } g.restore(); }
    g.fillStyle = sh ? '#0a1430' : '#ffffff'; g.beginPath(); g.moveTo(-8, -1.6); g.lineTo(-16, -4.6); g.quadraticCurveTo(-14.4, 0, -16, 4.6); g.lineTo(-8, 1.6); g.fill(); g.beginPath(); g.moveTo(13, 0); g.bezierCurveTo(11, -4, 2, -4.6, -10, -1.2); g.lineTo(-10, 1.2); g.bezierCurveTo(2, 4.6, 11, 4, 13, 0); g.fill(); if (!sh) { g.fillStyle = '#ffa928'; g.beginPath(); g.moveTo(12, -1.4); g.lineTo(17.4, 0); g.lineTo(12, 1.4); g.fill(); g.fillStyle = '#1c2230'; g.fillRect(9.2, -2.9, 1.3, 1.3); g.fillRect(9.2, 1.6, 1.3, 1.3); } g.restore(); }
}
function cdFire(g, x, y, t) {   // llama vista desde arriba con su resplandor y sus chispas (hoja `fuego`: 32 fotogramas en bucle)
  const L = artGet('fuego'), op = g.globalCompositeOperation, f = Math.floor(t * 21 + 320) % 32, f2 = Math.floor(t * 17 + 331) % 32, put = (k, ox, w, h, flip) => { g.save(); g.translate(x + ox, y + 9); if (flip) g.scale(-1, 1); g.drawImage(L, (k % 8) * 56, (k >> 3) * 72, 56, 72, -w / 2, -h, w, h); g.restore(); };
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + 0.07 * Math.sin(t * 11) * Math.sin(t * 4.3); g.drawImage(cdSoft('255,120,36'), x - 50, y - 54, 100, 100); if (!L) { g.globalAlpha = 1; g.globalCompositeOperation = op; return; }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95; if (!cdLow()) { put((f + 9) % 32, -10, 42, 37); put((f + 19) % 32, 10, 38, 34, true); } put(f, 0, 58, 52); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4; put(f2, 0, 40, 38, true);
  g.fillStyle = '#ffc861'; for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i * 0.35) % 1; g.globalAlpha = 1 - u; g.fillRect(x + Math.sin(t * 3 + i * 2.6) * (3 + u * 8) - 1.2, y - 12 - u * 34, 2.4 * (1 - u * 0.5), 2.4 * (1 - u * 0.5)); }
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}
// ---------------------------------------------------------------- estaciones (coordenadas de mundo)
function cdExpuesto(k, c, a) {   // ficha de un expositor, dibujada una vez (como mucho una por fotograma)
  const E = CD.exp || (CD.exp = { o: [], n: -1 }), S = cdSc(), z = 110; let o = E.o[k]; if (o && o.id === c.id && o.S === S) return o.c; if (E.n === CD.n) return null; E.n = CD.n;
  if (!o || o.S !== S) o = E.o[k] = { c: cdLienzo(z * S, z * S), S }; o.id = c.id; const q = o.c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, o.c.width, o.c.height); q.setTransform(S, 0, 0, S, 0, 0);
  withCtx(q, () => drawAvatar(c, z / 2, z / 2, a, { t: 1, scale: 0.78, noShadow: true, preview: true })); return o.c;
}
function cdVest(x, y) {   // rotonda: seis personajes expuestos que van cambiando y el tuyo en el centro
  if (!cdSee(x, y, 200)) return; const t = game.t, g = ctx, f = (t / 9) % 1, sc = Math.min(1, f * 14, (1 - f) * 14), lp = Math.floor(t / 9);
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.52, px = x + Math.cos(a) * 97, py = y + Math.sin(a) * 97, c = CHARS[(k * 11 + 3 + lp * 7) % CHARS.length], im = cdExpuesto(k, c, a + Math.PI); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * sc; g.drawImage(cdSoft(cdTono(rkHex(c.color))), px - 34, py - 34, 68, 68); g.restore(); if (im && sc > 0.05) g.drawImage(im, px - 55 * sc, py - 55 * sc, 110 * sc, 110 * sc); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.12 * Math.sin(t * 2.4); g.drawImage(cdSoft('255,222,130'), x - 56, y - 56, 112, 112); g.strokeStyle = '#ffeeb0'; g.lineWidth = 2; for (let k = 0; k < 2; k++) { const q = (t * 0.5 + k / 2) % 1; g.globalAlpha = 0.8 * (1 - q); g.beginPath(); g.arc(x, y, 14 + q * 18, 0, TAU); g.stroke(); } g.restore();
  drawAvatar(me.c, x, y, t * 0.9, { t, scale: 1.4, noShadow: true, preview: true });
}
function cdMapa(x, y) {   // sobre el mundo en relieve: nubes que pasan, barrido de luz y chinchetas
  if (!cdSee(x, y, 120)) return; const t = game.t, g = ctx; g.save(); g.beginPath(); g.arc(x, y, 55, 0, TAU); g.clip();
  for (let k = 0; k < 5; k++) { const f = (t * 0.045 + srnd(k, 71)) % 1, nx = x - 75 + f * 150, ny = y - 40 + srnd(k, 72) * 80; for (const [o, al, c] of [[7, 0.22, '10,40,60'], [0, 0.75, '255,255,255']]) { g.globalAlpha = al * Math.sin(Math.PI * f); for (const [dx, dy, r] of [[0, 0, 11], [10, 3, 9], [-10, 3, 8], [3, -5, 8]]) g.drawImage(cdSoft(c), nx + dx - r + o, ny + dy - r + o, r * 2, r * 2); } }
  g.globalCompositeOperation = 'lighter'; const a = t * 0.8; for (let k = 0; k < 5; k++) { g.globalAlpha = 0.2 * (1 - k / 5); g.fillStyle = '#9fe4ff'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 56, a - k * 0.14 - 0.14, a - k * 0.14); g.closePath(); g.fill(); } g.restore();
  for (const [i, [px, py]] of [[-26, -8], [2, -24], [20, 16], [-8, 24], [30, -14]].entries()) { const b = 4 + Math.abs(Math.sin(t * 1.8 + i * 1.3)) * 5, X = x + px, Y = y + py; g.globalAlpha = 0.4; g.fillStyle = '#06202e'; g.beginPath(); g.ellipse(X + b * 0.7, Y + b * 0.8, 5, 4, 0.6, 0, TAU); g.fill(); g.globalAlpha = 1; hcirc(X, Y, 4.6 + b * 0.16, ['#ff4d5a', '#ffc62e', '#4dd08a', '#ff4d5a', '#b07cff'][i], '#2a0d12', 1.2); hcirc(X - 1.4, Y - 1.6, 1.5, '#fff'); }
}
function cdAjustes(x, y, near) {   // engranajes que encajan y giran más deprisa cuando te acercas
  if (!cdSee(x, y, 120)) return; const g = ctx; CD.gear = (CD.gear || 0) + Math.min(0.05, Math.max(0, game.t - (CD.gt || game.t))) * (0.45 + near * 1.5); CD.gt = game.t; const a = CD.gear;
  for (const [u, n, gx, gy, R, off] of [[130, 14, -19, 12, 42, 0], [390, 9, 33, -24, 28, 0.12], [650, 9, 35, 36, 22, 0.3]]) { g.globalAlpha = 0.42; g.fillStyle = '#05070c'; g.beginPath(); g.arc(x + gx + 4, y + gy + 5, R * 0.94, 0, TAU); g.fill(); g.globalAlpha = 1; cdPiece(g, u, 650, 252, 252, x + gx, y + gy, R / 118, (n === 14 ? a : -a * 14 / 9) + off); }
  g.save(); g.globalCompositeOperation = 'lighter'; const f = Math.max(0, Math.sin(a * 9)); g.globalAlpha = f * f * 0.9 * (0.3 + near); g.drawImage(cdSoft('255,220,140'), x + 9 - 12, y - 8 - 12, 24, 24);   // chispa del engrane
  const F = game.t; g.globalAlpha = 0.45 + 0.15 * Math.sin(F * 9) * Math.sin(F * 5.3); g.drawImage(cdSoft('255,110,30'), 666 - 70, 1596 - 60, 140, 120); for (let k = 0; k < 8; k++) { const q = (F * 0.7 + srnd(k, 81)) % 1; g.globalAlpha = 1 - q; g.drawImage(rkGlowSpr('255,190,90'), 646 + srnd(k, 82) * 40 + Math.sin(F * 3 + k) * 5 - 4, 1594 - q * 26 - 4, 8, 8); } g.restore();   // ascuas de la fragua
}
const CD_TROFEOS = ['sangre cien quinientos mil tot5k tot25k', 'jefe1 jefe3 jefe25 modojefes', 'ola10 ola20 ola30 intocable modohorda', 'min10 min20 modocaos diario', 'nivel20 nivel40', 'golpe1k golpe10k crit500 ultis10 combo100', 'rico netherita', 'leg evo alienx aura100', 'online revive', 'dorado act4', 'pjs10 pjs30', 'partidas10 partidas100 inspector'].map(s => s.split(' '));   // cada pedestal cuenta una clase de hazaña
let cdGanados = { t: -9 };
function cdVitrina(x, y) {   // doce pedestales: aparece el objeto al lograr la primera hazaña de su clase y brilla cuando las tienes todas
  if (!cdSee(x, y, 170)) return; const t = game.t, g = ctx, im = artGet('trofeos'); if (Math.abs(t - cdGanados.t) > 2) cdGanados = { t, g: achGot() };
  for (let i = 0; i < 12; i++) { const a = -0.22 + (11 - i) * (Math.PI + 0.44) / 11, px = x + Math.cos(a) * 111, py = y + Math.sin(a) * 111, G = CD_TROFEOS[i], n = G.filter(k => cdGanados.g[k]).length; if (!n) continue; const todo = n === G.length;
    g.save(); g.globalAlpha = 0.45; g.drawImage(cdSoft('30,14,10'), px - 21, py - 17, 46, 46); if (todo) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.2 * Math.sin(t * 2.6 + i); g.drawImage(cdSoft('255,206,96'), px - 40, py - 40, 80, 80); } g.restore();
    if (im) { const K = im.naturalWidth / 780, z = 40 + (todo ? 2 * Math.sin(t * 2.6 + i) : 0); g.save(); g.translate(px, py); g.rotate((a - Math.PI / 2) * 0.55); g.drawImage(im, (i % 6) * 130 * K, Math.floor(i / 6) * 130 * K, 130 * K, 130 * K, -z / 2, -z / 2, z, z); g.restore(); }
    if (todo && !cdLow()) { const f = (t * 0.6 + i * 0.37) % 1; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = '#fffbe6'; avStar(g, px - 11 + f * 22, py - 9 + f * 6, 7 * Math.sin(Math.PI * f), 0.2); g.fill(); g.restore(); } }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + 0.1 * Math.sin(t * 2); g.drawImage(cdSoft('255,214,90'), x - 80, y - 80, 160, 160);
  for (let k = 0; k < 5; k++) { const q = t * 0.42 + k * 0.23, f = q % 1, n = Math.floor(q) + k * 9, a = srnd(n, 91) * TAU, d = 8 + srnd(n, 92) * 26, s = Math.sin(Math.PI * f); g.globalAlpha = s; g.fillStyle = '#fffbe6'; avStar(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 8 * s, 0.2); g.fill(); } g.restore();
}
const CD_FOTOS = [[-58, -20, 'guerrero'], [-24, 22, 'vegeta'], [4, -22, 'piccolo'], [34, 20, 'broly'], [62, -18, 'aang']];
function cdTablon(x, y) {   // mesa del estratega: fotos de personajes que combinan, unidas por un hilo rojo
  if (!cdSee(x, y, 170)) return; const t = game.t, g = ctx, F = CD_FOTOS.slice(0, 5);
  const S = rkSpr('cdfotos', 420, (q, Z) => { q.translate(Z / 2, Z / 2); q.scale(2, 2); withCtx(q, () => { for (const [i, [px, py, id]] of F.entries()) { const c = charById(id); q.save(); q.translate(px, py); q.rotate([-0.12, 0.08, -0.05, 0.1, -0.09][i]); q.fillStyle = 'rgba(20,10,4,.45)'; q.fillRect(-13, -14, 32, 38); q.fillStyle = '#fbf5e6'; q.fillRect(-16, -18, 32, 38); const gr = q.createLinearGradient(0, -15, 0, 12); gr.addColorStop(0, shade(c.color, -0.1)); gr.addColorStop(1, shade(c.color, -0.55)); q.fillStyle = gr; q.fillRect(-13, -15, 26, 26); q.beginPath(); q.rect(-13, -15, 26, 26); q.clip(); drawAvatar(c, 0, -3, Math.PI / 2, { t: 1, scale: 0.7, noShadow: true, preview: true }); q.restore(); } }); });
  g.drawImage(S, x - 105, y - 105, 210, 210); const pin = F.map(([a, b]) => [x + a, y + b - 16]);
  for (const [o, c, w] of [[2.5, 'rgba(30,8,4,.4)', 2.2], [0, '#e0293a', 1.9]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pin.forEach(([a, b], i) => i ? g.quadraticCurveTo((a + pin[i - 1][0]) / 2 + o, (b + pin[i - 1][1]) / 2 + 5 + o, a + o, b + o) : g.moveTo(a + o, b + o)); g.stroke(); }
  for (const [a, b] of pin) { hcirc(a, b, 3.4, '#ff4a56', '#4a0a12', 1); hcirc(a - 1, b - 1.1, 1.1, '#fff'); }
  const f = (t * 0.45) % 1, n = 4, k = Math.floor(f * n), u = f * n - k, A = pin[k], B = pin[k + 1]; g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('255,200,150'), A[0] + (B[0] - A[0]) * u - 12, A[1] + (B[1] - A[1]) * u + 10 * u * (1 - u) - 12, 24, 24); g.restore();
}
function cdGacha(x, y, near) {   // carpa: bombillas que corren, cápsulas que saltan dentro de la cúpula y reflejo del cristal
  if (!cdSee(x, y, 150)) return; const t = game.t, g = ctx; g.save(); g.beginPath(); g.arc(x, y, 38, 0, TAU); g.clip();
  for (let k = 0; k < 7; k++) { const q = (t * (0.5 + near * 0.6) + srnd(k, 101)) % 1, n = Math.floor(t * (0.5 + near * 0.6) + srnd(k, 101)), a = srnd(n * 7 + k, 102) * TAU, d = q * 34, z = Math.sin(Math.PI * q), r = 6 + z * 3, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, c = ['#ff5d7a', '#ffc93c', '#4fb3ff', '#6bd06b', '#b68cff', '#ff9a4a', '#ff7ac0'][k]; g.globalAlpha = 0.35 * z; g.fillStyle = '#3a0c1c'; g.beginPath(); g.arc(px + z * 5, py + z * 6, r, 0, TAU); g.fill(); g.globalAlpha = 1; drawCapsule(px, py, r, c, 0, a + t * 3); }
  g.restore(); g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 31, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(x, y, 31, Math.PI * 1.5, Math.PI * 1.56); g.stroke();
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 20; i++) { const a = i * TAU / 20, on = Math.max(0, Math.sin(t * 4 - i * TAU / 5)); g.globalAlpha = 0.25 + 0.75 * on; g.drawImage(cdSoft('255,226,140'), x + Math.cos(a) * 92 - 13, y + Math.sin(a) * 92 - 13, 26, 26); } g.restore();
}
function cdTele(busy, df) {   // consola con su código y plataforma arcana que se cierra como un iris
  const g = ctx, t = game.t, S = LOBBY.net, C = LOBBY.chamber, x = C.x, y = C.y; if (!cdSee(1600, 264, 260)) return; const host = net.role === 'host' && net.code;
  g.save(); g.translate(S.x + 6, S.y); g.rotate(Math.PI / 2); g.fillStyle = '#1b1240'; g.fillRect(-30, -14, 60, 28); g.globalAlpha = 0.16; g.fillStyle = '#b9a2ff'; for (let k = 0; k < 7; k++) g.fillRect(-30, -14 + ((k * 4 + t * 8) % 28), 60, 1.2); g.globalAlpha = 1; g.fillStyle = host ? '#8dffb0' : busy ? '#ffe08a' : '#e2d5ff'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(busy ? 'CONECTA…' : host ? net.code : state === 'netguest' ? 'EN LÍNEA' : 'LISTO', 0, 0.5); g.textBaseline = 'alphabetic'; g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) { const f = (t * (busy ? 1.8 : 0.45) + k / 3) % 1; g.globalAlpha = Math.sin(Math.PI * f) * (busy || host ? 1 : 0.6); g.drawImage(cdSoft('200,150,255'), S.x + 36 + f * 84 - 12, S.y - 14 + k * 14 - 12 + Math.sin(f * 6) * 4, 24, 24); }
  g.globalAlpha = 0.35 + 0.12 * Math.sin(t * 3) + (busy ? 0.3 : 0); g.drawImage(cdSoft('170,110,255'), x - 120, y - 120, 240, 240);
  g.beginPath(); g.arc(x, y, 53, 0, TAU); g.save(); g.clip(); for (let k = 0; k < 5; k++) { const f = (t * (busy ? 1.4 : 0.4) + k / 5) % 1; g.globalAlpha = 0.75 * (1 - f) * f * 4; g.strokeStyle = '#d9b8ff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 52 * (1 - f), 0, TAU); g.stroke(); }
  g.globalAlpha = 0.85; g.strokeStyle = '#b98bff'; g.lineWidth = 2; for (const [r, n, sp] of [[44, 3, 0.7], [30, 4, -1.1]]) { g.beginPath(); for (let i = 0; i < n; i++) { const a = t * sp * (busy ? 4 : 1) + i * TAU / n, b = a + TAU / n * 2 / (n === 3 ? 1 : 1); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + TAU / n) * r, y + Math.sin(a + TAU / n) * r); } g.stroke(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  g.restore(); g.restore();
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3 - Math.PI / 2, px = x + Math.cos(a) * 100, py = y + Math.sin(a) * 100, f = 0.7 + 0.3 * Math.sin(t * 5 + k * 2); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * 0.8; g.drawImage(cdSoft('190,130,255'), px - 30, py - 30, 60, 60); if (busy || Math.sin(t * 1.3 + k * 2.1) > 0.93) { g.globalAlpha = 0.9; g.strokeStyle = '#eddcff'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); for (let i = 1; i < 6; i++) { const q = i / 6; g.lineTo(px + (x - px) * q + rand(-8, 8), py + (y - py) * q + rand(-8, 8)); } g.lineTo(x, y); g.stroke(); } g.restore(); }
  if (df > 0) { g.save(); g.beginPath(); g.arc(x, y, 54, 0, TAU); g.clip(); const o = (1 - Math.min(1, df)) * 56; for (let i = 0; i < 8; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / 8 + (1 - df) * 0.8); const q = g.createLinearGradient(o, -40, o + 50, 40); q.addColorStop(0, i % 2 ? '#8d7fc8' : '#7a6cb4'); q.addColorStop(1, '#352b63'); g.fillStyle = q; g.beginPath(); g.moveTo(o, -80); g.lineTo(o + 90, -80); g.lineTo(o + 90, 24); g.lineTo(o, 24); g.closePath(); g.fill(); g.strokeStyle = '#1a1338'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = 'rgba(225,210,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(o + 1.6, -80); g.lineTo(o + 1.6, 22); g.stroke(); g.restore(); } g.restore(); }
}
const cdCarta = k => rkSpr('cdcarta' + k, 90, (g, S) => { const col = ['#a855f7', '#eab308', '#3b82f6'][k]; g.translate(S / 2, S / 2); g.scale(2, 2); withCtx(g, () => { hrect(-13, -18, 26, 36, '#fdf6e4', '#2a1c10', 1.4, 4); const q = g.createLinearGradient(-10, -15, 10, 15); q.addColorStop(0, shade(col, 0.15)); q.addColorStop(1, shade(col, -0.5)); g.fillStyle = q; rrect(-10, -15, 20, 30, 3); g.fill(); g.fillStyle = '#fff'; if (k === 0) { avStar(g, 0, 0, 8, -Math.PI / 2); g.fill(); } else if (k === 1) hpoly([[1, -9], [-6, 2], [-1, 2], [-2, 9], [6, -2], [1, -2]], '#fff'); else hpoly([[0, -8], [7, 0], [3, 0], [3, 8], [-3, 8], [-3, 0], [-7, 0]], '#fff'); }); });
function cdBanco(x, y) {   // tres cartas de mejora flotando sobre el tapete
  if (!cdSee(x, y, 110)) return; const t = game.t, g = ctx;
  for (let k = 0; k < 3; k++) { const b = 4 + 3 * Math.sin(t * 2.2 + k * 1.3), px = x - 32 + k * 32, z = 22.5 * (1 + b * 0.012); g.fillStyle = 'rgba(0,10,4,.42)'; rrect(px - 10 + b, y - 14 + b * 1.1, 24, 34, 4); g.fill(); g.save(); g.translate(px, y); g.rotate((k - 1) * 0.1 + Math.sin(t * 1.4 + k) * 0.05); g.drawImage(cdCarta(k), -z, -z, z * 2, z * 2); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28 + 0.1 * Math.sin(t * 3 + k * 2); g.drawImage(cdSoft(['168,85,247', '234,179,8', '59,130,246'][k]), px - 32, y - 32, 64, 64); g.restore(); }
}
const cdOrbe = () => rkSpr('cdorbe', 64, (g, S) => { const c = S / 2, q = g.createRadialGradient(c - 10, c - 12, 2, c, c, 30); q.addColorStop(0, '#ffffff'); q.addColorStop(0.3, '#e2c4ff'); q.addColorStop(0.7, '#9a4bf0'); q.addColorStop(1, '#4a1590'); g.fillStyle = q; g.beginPath(); g.arc(c, c, 30, 0, TAU); g.fill(); });
function cdPedestal(x, y, full) {   // orbe de la ulti: esfera de energía con cristales en órbita
  if (!cdSee(x, y, 110)) return; const t = game.t, g = ctx, k0 = full ? 0.55 : 1, R = 16 * (1 + 0.06 * Math.sin(t * 4));
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * k0; g.drawImage(cdSoft('180,100,255'), x - 66, y - 66, 132, 132); g.restore();
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * 0.9, X = x + Math.cos(a) * 29, Y = y + Math.sin(a) * 29; g.fillStyle = 'rgba(10,4,30,.4)'; g.beginPath(); g.ellipse(X + 3, Y + 4, 7, 4, a, 0, TAU); g.fill(); g.save(); g.translate(X, Y); g.rotate(a + Math.PI / 2); hpoly([[9, 0], [0, -4.5], [0, 0]], '#f6edff'); hpoly([[-7, 0], [0, -4.5], [0, 0]], '#d8b8ff'); hpoly([[9, 0], [0, 4.5], [0, 0]], '#b887f5'); hpoly([[-7, 0], [0, 4.5], [0, 0]], '#8a4fe0'); g.restore(); }
  g.drawImage(cdOrbe(), x - R, y - R, R * 2, R * 2);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const f = (t * 0.6 + i / 8) % 1, a = i * 2.4 + f * 2; g.globalAlpha = Math.sin(f * Math.PI) * k0; g.drawImage(rkGlowSpr('233,213,255'), x + Math.cos(a) * 40 * (1 - f) - 5, y + Math.sin(a) * 40 * (1 - f) - 5, 10, 10); } g.restore();
}
// ---------------------------------------------------------------- por encima de los personajes
const cdPetalo = k => rkSpr('cdpetalo' + k, 24, (g, S) => { g.translate(S / 2, S / 2); g.scale(2, 2); g.fillStyle = k ? '#ffc3d9' : '#fff0f6'; g.beginPath(); g.moveTo(5, 0); g.quadraticCurveTo(1, -4.4, -4.6, -1); g.lineTo(-3.4, 0); g.lineTo(-4.6, 1); g.quadraticCurveTo(1, 4.4, 5, 0); g.fill(); });
function cdAir(cx, cy) {
  if (!me) return; const g = ctx, t = game.t, low = cdLow(), noc = cdHora(t)[0]; g.save(); g.translate(-cx, -cy);
  if (noc < 0.9) { g.globalCompositeOperation = 'lighter'; for (const [i, [x, y]] of CD_LAMPS.entries()) if (cdSee(x, y, 60)) { g.globalAlpha = 0.3 * (0.8 + 0.12 * Math.sin(t * 6 + i * 1.9)) * (1 - noc); g.drawImage(cdSoft('255,190,100'), x - 58, y - 58, 116, 116); } g.globalCompositeOperation = 'source-over'; }
  for (const [i, T] of CD_TREES.entries()) { const [x, y, r, k, s] = T; if (!cdSee(x, y, r * 1.3 + 6)) continue; const d = Math.hypot(me.x - x, me.y - y), to = d < r * 0.95 + 8 ? 0.34 : 1; T.al = T.al === undefined ? to : T.al + (to - T.al) * 0.12; g.globalAlpha = T.al; const w = 1 + 0.01 * Math.sin(t * 1.1 + i), X = x + Math.sin(t * 0.8 + i * 1.7) * 2.6, Y = y + Math.cos(t * 0.7 + i) * 1.8, a = (srnd(i, 771) - 0.5) * 1.1; if (k === 'n') ftPiece(g, 'nieve-piezas', 130 + (i % 2) * 260, 130, 256, 256, X, Y, r / 100 * w, a); else cdPiece(g, 130 + (s % 3) * 260, k === 'v' ? 130 : 390, 256, 256, X, Y, r / 100 * w, a); }   // copas con vaivén; se aclaran si estás debajo
  g.globalAlpha = 1;
  if (!low) {
    for (const [ch, [x, y]] of [[520, 92], [640, 110]].entries()) if (cdSee(x + 60, y, 160)) for (let k = 0; k < 6; k++) { const f = (t * 0.16 + k / 6 + ch * 0.4) % 1, r = 9 + f * 26; g.globalAlpha = 0.42 * Math.sin(Math.PI * Math.min(1, f * 1.3 + 0.05)) * (1 - f * 0.4); g.drawImage(cdSoft('232,228,232'), x + f * 95 + Math.sin(f * 7 + k) * 7 - r, y - f * 34 + Math.cos(f * 6 + k) * 5 - r, r * 2, r * 2); }   // humo de las chimeneas
    for (let i = 0; i < 32; i++) {   // pétalos en el aire (y copos sobre el patio helado)
      const cw = VW + 120, chh = VH + 120, sp = 26 + srnd(i, 111) * 26, wx = ((srnd(i, 112) * cw + t * sp - cx * 1.06) % cw + cw) % cw - 60 + cx, wy = ((srnd(i, 113) * chh + t * sp * 0.45 + Math.sin(t * 0.9 + i) * 26 - cy * 1.06) % chh + chh) % chh - 60 + cy; if (wx < -40 || wy < -40 || wx > WORLD.w + 40 || wy > WORLD.h + 40) continue; const snow = wx > 1850 && wy > 1150; if (!snow && i % 2) continue;
      g.globalAlpha = 0.9; if (snow) { const z = 2.4 + srnd(i, 114) * 2.4; g.drawImage(cdSoft('255,255,255'), wx - z, wy - z, z * 2, z * 2); } else { g.save(); g.translate(wx, wy); g.rotate(t * (1 + srnd(i, 115)) + i); g.scale(1, Math.abs(Math.cos(t * 2 + i)) * 0.7 + 0.3); g.drawImage(cdPetalo(i % 4 ? 1 : 0), -6, -6, 12, 12); g.restore(); }
    }
    for (let b = 0; b < 2; b++) {   // gaviotas: planean en grupo por los bordes de la isla y de vez en cuando baten las alas
      const n = Math.floor(t * 0.03 + b * 0.5), f = (t * 0.03 + b * 0.5) % 1, dir = n % 2 ? -1 : 1, y0 = b ? 1560 - srnd(n, 120) * 420 : 560 + srnd(n, 121) * 420, X = dir > 0 ? -300 + f * 3200 : 2900 - f * 3200;
      for (let k = 0; k < 3; k++) { const px = X - dir * k * 46, py = y0 + (k === 1 ? 38 : k === 2 ? -30 : 0) + Math.sin(t * 0.5 + b + k * 0.6) * 36; if (cdSee(px, py, 80)) cdGull(g, px, py, (dir > 0 ? 0 : Math.PI) + Math.cos(t * 0.5 + b + k * 0.6) * 0.16 * dir, t, k + b * 3); }
    }
  }
  cdNoche(g, t); cdOnda(g, t, cdTono(cdTema()[0])); cdFiesta(g, t, low);
  g.restore(); g.globalAlpha = 1;
  LB_PLACAS.length = 0; const av = !lobbyPanel && !lobbyAnim && stationNear(me); if (!cdCineOn() && !Capsula.enBase()) for (const L of CD_LABELS) if (!(av && Math.abs(L[0] - VW / 2) < 330 && L[1] > VH - 185 && L[1] < VH - 88)) stationLabel(...L); CD_LABELS.length = 0;   // debajo del aviso «pulsa E» no se pinta ninguna
}
const CD_LABELS = [];
function cdLabel(x, y, text, col, sub) {   // placa de una estación: si cae bajo el título de arriba, baja lo justo para leerse
  if (x < -200 || x > VW + 200 || y < -90 || y > VH + 60) return; if (y < 96 && Math.abs(x - VW / 2) < 330) y = 96; if (y < 72 && (x > VW - 230 || x < 290)) y = 72; if (text === LOBBY.train.name && me && me.x > ARENA.x && me.y > ARENA.y - 10 && me.y < ARENA.y + ARENA.h) return; CD_LABELS.push([x, y, text, col, sub]);
}
function lbNear(k) { const s = LOBBY[k]; return me && !game.inspect ? Math.max(0, 1 - Math.hypot(me.x - s.x, me.y - s.y) / 260) : 0; }
// ---------------------------------------------------------------- los vecinos (hoja `gente`): pasean, trabajan y se giran a saludarte
const CD_GENTE = i => [65 + (i % 8) * 130, 65 + (i >> 3) * 130];   // 0 jardinera, 1 herrero, 2 guardia, 3 lectora, 4 niña del globo, 5 mercader, 6 trovador, 7 gato, 8 gato negro, 9 perro, 10 aprendiz de maga
const CD_PASEOS = [[0, 20, 0.36, [[575, 540], [700, 540], [860, 540]]], [5, 26, 0.38, [[380, 862], [600, 850], [770, 862], [842, 962], [930, 1056], [1040, 1092], [1040, 1335]]], [2, 24, 0.37, [[560, 1680], [1050, 1680], [1610, 1680]]], [2, 22, 0.37, [[1310, 20], [1560, 20], [1820, 20]]],
  [7, 30, 0.3, [[20, 738], [20, 860], [20, 985]]], [8, 24, 0.3, [[930, 20], [1040, 20], [1150, 20]]], [10, 21, 0.37, [[1330, 312], [1330, 356], [1500, 362], [1720, 362]]]];
function ftWalk(P, t, sp) {   // paseo por una línea de puntos, ida y vuelta: [x, y, ángulo, andando]
  if (!P.R) { P.R = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const p = P[i], f = o => { const d = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1, m = Math.min(26, d * 0.4); return [p[0] + (o[0] - p[0]) / d * m, p[1] + (o[1] - p[1]) / d * m]; }, a = f(P[i - 1]), b = f(P[i + 1]); P.R.push(a, [(a[0] + b[0] + p[0] * 2) / 4, (a[1] + b[1] + p[1] * 2) / 4], b); } P.R.push(P[P.length - 1]); P.L = [0]; for (let i = 1; i < P.R.length; i++) P.L.push(P.L[i - 1] + Math.hypot(P.R[i][0] - P.R[i - 1][0], P.R[i][1] - P.R[i - 1][1])); }   // esquinas redondeadas
  const R = P.R, T = P.L[P.L.length - 1], per = 2 * T / sp + 6, u = t % per; let d, dir = 1; if (u < T / sp) d = u * sp; else if (u < T / sp + 3) d = T; else if (u < 2 * T / sp + 3) { d = T - (u - T / sp - 3) * sp; dir = -1; } else { d = 0; dir = -1; }
  let i = 1; while (i < R.length - 1 && P.L[i] < d) i++; const f = (d - P.L[i - 1]) / (P.L[i] - P.L[i - 1] || 1), a = R[i - 1], b = R[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2((b[1] - a[1]) * dir, (b[0] - a[0]) * dir), d !== T && d !== 0];
}
function cdVecino(g, i, x, y, a, k, t) { k *= i > 6 && i < 10 ? 1.3 : 1.5; const q = 30 * k / 0.5, [u, v] = CD_GENTE(i); g.globalAlpha = 0.5; g.drawImage(cdSoft('10,10,26'), x + 4 - q, y + 5 - q * 0.85, q * 2, q * 1.8); g.globalAlpha = 1; ftPiece(g, 'gente', u, v, 130, 130, x, y, k * (1 + 0.012 * Math.sin(t * 2 + i)), a); }
const CD_MIRA = {}, CD_TURNO = {};
function cdTurno(id, x, y) { const n = cdHora(game.t)[0] > 0.45; if (CD_TURNO[id] === undefined || !cdSee(x, y, 130)) CD_TURNO[id] = n; return CD_TURNO[id]; }   // de noche salen otros vecinos; el relevo se hace cuando no miras
function cdAntorcha(g, x, y, a, k, t) { const X = x + Math.cos(a + 0.75) * 27 * k, Y = y + Math.sin(a + 0.75) * 27 * k; g.save(); g.translate(X, Y); g.strokeStyle = '#6b4522'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-Math.cos(a) * 9, 4 - Math.sin(a) * 9); g.lineTo(0, 2); g.stroke(); g.scale(0.5, 0.5); cdFire(g, 0, 0, t + x * 0.001); g.restore(); CD.luces.push([X, Y, 190, '255,206,140', 0.95 + 0.05 * Math.sin(t * 13)]); }
function cdQuieto(g, i, id, x, y, a0, k, t) {   // los que no andan te siguen con la mirada si te acercas
  if (!cdSee(x, y, 70)) return; const cerca = me && !me.dead && d2(me.x, me.y, x, y) < 95 * 95, to = cerca ? Math.atan2(me.y - y, me.x - x) : a0, o = CD_MIRA[id] === undefined ? a0 : CD_MIRA[id], d = Math.atan2(Math.sin(to - o), Math.cos(to - o)); CD_MIRA[id] = o + d * 0.09; cdVecino(g, i, x, y, CD_MIRA[id] + Math.sin(t * 1.1 + id) * 0.05, k, t);
}
function cdVecinos(g, t, low) {
  for (const [n, [i, sp, k, P]] of CD_PASEOS.entries()) { const W = ftWalk(P, t + n * 13, sp); const noc = cdTurno(n, W[0], W[1]); if (!cdSee(W[0], W[1], 200)) continue; const s = W[3] ? Math.sin(t * 8.5 + n) : 0; cdVecino(g, noc && n === 0 ? 2 : i, W[0], W[1] - Math.abs(s) * 1.4, W[2] + s * 0.09, k * (1 + 0.012 * Math.abs(s)), t);
    if (noc && i !== 7 && i !== 8) cdAntorcha(g, W[0], W[1], W[2], 1, t);
    if (i === 0 && !low && !noc) for (let j = 0; j < 9; j++) { const f = (t * 1.5 + j / 9) % 1, c = Math.cos(W[2]), z = Math.sin(W[2]), d = 23 + f * 13, u = (srnd(j, 701) - 0.5) * 11 * (0.4 + f); g.globalAlpha = 0.85 * (1 - f); g.fillStyle = '#d8f6ff'; g.beginPath(); g.arc(W[0] + c * d - z * u, W[1] + z * d + c * u, 1.5, 0, TAU); g.fill(); } g.globalAlpha = 1; }   // va regando
  { const A = t * 0.1, P = (a, r) => [CD.x + Math.cos(a) * r, CD.y + Math.sin(a) * r], [x, y] = P(A, 238), s = Math.sin(t * 9); if (cdTurno('n', x, y)) { const b = t * 0.055, z = Math.sin(t * 8), Q = P(b, 196), V = ftWalk(CD_PASEOS[1][3], t + 13, CD_PASEOS[1][1]), dv = Math.hypot(V[0] - Q[0], V[1] - Q[1]), [X, Y] = P(b, 196 - 62 * clamp((130 - dv) / 90, 0, 1)); if (cdSee(X, Y, 200)) { cdVecino(g, 2, X, Y - Math.abs(z), b + Math.PI / 2 + z * 0.07, 0.38, t); cdAntorcha(g, X, Y, b + Math.PI / 2, 1, t); } } else if (cdSee(x, y, 90)) { cdVecino(g, 4, x, y - Math.abs(s) * 2, A + Math.PI / 2 + s * 0.1, 0.36, t); const [px, py] = P(A - 0.21 + 0.03 * Math.sin(t * 0.9), 240 + 10 * Math.sin(t * 0.7)); cdVecino(g, 9, px, py - Math.abs(Math.sin(t * 12)) * 1.6, A + Math.PI / 2 + Math.sin(t * 12) * 0.1, 0.32, t); } }   // la niña del globo da vueltas a la plaza y el perro va detrás
  cdQuieto(g, 2, 0, 866, 296, Math.PI / 2, 0.38, t); cdQuieto(g, 2, 1, 1214, 296, Math.PI / 2, 0.38, t); if (cdTurno('l', 1430, 786)) cdQuieto(g, 7, 9, 1430, 782, 0.6, 0.3, t); else cdQuieto(g, 3, 2, 1430, 786, Math.PI / 2, 0.37, t); cdQuieto(g, 6, 3, 1478, 1180, Math.PI, 0.38, t);
  if (cdSee(1478, 1180, 90) && !low) for (let i = 0; i < 4; i++) { const f = (t * 0.32 + i / 4) % 1, x = 1462 + Math.sin(f * 7 + i * 2) * 13 - f * 16, y = 1160 - f * 52; g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = ['#ffe08a', '#ff9cc4', '#a8e6ff', '#c9a4ff'][i]; g.font = 'bold 17px serif'; g.textAlign = 'center'; g.strokeStyle = 'rgba(40,20,60,.7)'; g.lineWidth = 2.4; g.strokeText(i % 2 ? '♪' : '♫', x, y); g.fillText(i % 2 ? '♪' : '♫', x, y); } g.globalAlpha = 1;   // la música del trovador
  if (cdTurno('h', 764, 1455)) cdQuieto(g, 8, 10, 781, 1446, 2.4, 0.3, t); else if (cdSee(764, 1455, 80)) {   // el herrero: levanta el martillo, golpea el yunque y saltan chispas
    const u = (t * 0.85) % 1, h = u < 0.7 ? Math.sin(u / 0.7 * Math.PI / 2) : 1 - (u - 0.7) / 0.12, z = clamp(h, 0, 1); cdVecino(g, 1, 764 + 17, 1442 - z * 3, Math.PI / 2 - 0.35 * z + 0.12, 0.38 * (1 + 0.05 * z), t);
    if (u > 0.82 && !low) { const f = (u - 0.82) / 0.18, n = Math.floor(t * 0.85); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(cdSoft('255,190,90'), 764 - 26, 1482 - 26, 52, 52); for (let i = 0; i < 12; i++) { const a = srnd(i + n * 3, 711) * TAU, d = f * (16 + srnd(i, 712) * 26); g.fillStyle = i % 2 ? '#ffd98a' : '#fff6da'; g.beginPath(); g.arc(764 + Math.cos(a) * d, 1482 + Math.sin(a) * d, 1.8 * (1 - f * 0.6), 0, TAU); g.fill(); } g.restore(); } }
}
// ---------------------------------------------------------------- los personajes que tienes viven aquí: pasean, charlan y te saludan si te acercas (solo dibujo)
const CD_VISITAS = [{ P: [[282, 350], [282, 660], [300, 860], [282, 1080], [282, 1290]], sp: 46 }, { P: [[1800, 400], [1812, 700], [1800, 860], [1812, 1100], [1800, 1290]], sp: 40 }, { x: 806, y: 214, a: 0.15 }, { x: 858, y: 222, a: Math.PI + 0.15 }, { x: 2262, y: 296, a: Math.PI * 0.8 }, { x: 742, y: 786, a: Math.PI / 2 + 0.2 }], CD_VIS = [];
function cdVisita(n, x, y, t) {   // quién ocupa el sitio n: un personaje desbloqueado que no lleve nadie ni esté ya en otro sitio
  const v = CD_VIS[n]; if (v && (t < v.t || cdSee(x, y, 160)) && !players.some(p => p.c === v.c)) return v; const L = CHARS.filter(c => isUnlocked(c.id) && c.id !== 'kaiju' && c.id !== 'pilota' && !players.some(p => p.c === c) && !CD_VIS.some(q => q && q.c === c));
  return (CD_VIS[n] = { c: L.length ? L[Math.floor(Math.random() * L.length)] : null, t: t + 70 + n * 9, a: null, h: 0 });
}
function cdVisitas(g, t) {
  for (const [n, s] of CD_VISITAS.entries()) { const W = s.P ? ftWalk(s.P, t + n * 31, s.sp) : [s.x, s.y, s.a, false]; if (!cdSee(W[0], W[1], 70)) { if (CD_VIS[n] && t > CD_VIS[n].t) CD_VIS[n] = null; continue; }
    const v = cdVisita(n, W[0], W[1], t); if (!v.c) continue; const cerca = me && !me.dead && d2(me.x, me.y, W[0], W[1]) < 105 * 105; if (cerca && !v.near) v.h = t; v.near = cerca;
    const to = cerca ? Math.atan2(me.y - W[1], me.x - W[0]) : W[2] + (W[3] ? 0 : Math.sin(t * 0.7 + n) * 0.16); if (v.a === null) v.a = to; v.a += Math.atan2(Math.sin(to - v.a), Math.cos(to - v.a)) * 0.12; const hop = t - v.h < 0.7 && v.h ? Math.abs(Math.sin((t - v.h) / 0.7 * TAU)) * 11 : 0, X = W[0], Y = W[1] - hop;
    if (cdHora(t)[0] > 0.3) CD.luces.push([X, Y, 105, '214,216,240', cdHora(t)[0] * 0.7]);
    drawAvatar(v.c, X, Y, v.a, { t: t + n * 3, moving: W[3], scale: 1.05 + hop * 0.006 });
    const e = t - v.h; if (v.h && e < 1.5) { const q = Math.min(1, e * 6), z = 7 * q * (1 + 0.1 * Math.sin(e * 14)); g.save(); g.globalAlpha = clamp((1.5 - e) * 3, 0, 1); g.translate(X, W[1] - 46 - e * 9); g.fillStyle = '#ff5d86'; g.strokeStyle = '#5a1230'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, z); g.bezierCurveTo(-z * 1.9, -z * 0.3, -z * 0.9, -z * 1.5, 0, -z * 0.45); g.bezierCurveTo(z * 0.9, -z * 1.5, z * 1.9, -z * 0.3, 0, z); g.stroke(); g.fill(); g.restore(); } }
  { const e = t % 7.2, i = Math.floor(t / 3.6) % 2, [x, y] = i ? [806, 214] : [858, 222]; if (cdSee(x, y, 60) && CD_VIS[2] && CD_VIS[2].c && CD_VIS[3] && CD_VIS[3].c && e % 3.6 < 2.2) { const u = e % 3.6, q = Math.min(1, u * 5, (2.2 - u) * 5); g.save(); g.translate(x, y - 44); g.scale(q, q); g.fillStyle = '#fffdf4'; g.strokeStyle = '#4a3a5c'; g.lineWidth = 2; rrect(-17, -12, 34, 19, 9); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-3, 6); g.lineTo(0, 13); g.lineTo(5, 6); g.fill(); g.stroke(); g.fillStyle = '#fffdf4'; g.fillRect(-3, 3, 9, 4); g.fillStyle = '#6a5a80'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-8 + k * 8, -2.5 - 2.4 * Math.max(0, Math.sin(u * 9 - k * 0.9)), 2.2, 0, TAU); g.fill(); } g.restore(); } }   // dos que charlan: bocadillos por turnos
  g.globalAlpha = 1;
}
// ---------------------------------------------------------------- el portal toma el color del mapa elegido y suelta cosas suyas
const CD_TEMAS = { bosque: ['110,225,110', 'hoja'], desierto: ['255,186,84', 'arena'], nieve: ['150,218,255', 'copo'], cementerio: ['255,130,40', 'brasa'], volcan: ['255,96,30', 'brasa'], ciudad: ['120,175,255', 'chispa'], pantano: ['160,220,90', 'burbuja'], cristal: ['200,130,255', 'cristal'], laberinto: ['245,220,110', 'chispa'], agencia: ['255,160,80', 'chispa'], nave: ['90,230,220', 'burbuja'],
  reino: ['120,225,100', 'moneda'], estrella: ['130,175,255', 'estrella'], cubos: ['120,220,120', 'cubo'], tren: ['235,185,125', 'arena'], barco: ['95,165,240', 'burbuja'], hogwarts: ['255,205,110', 'estrella'], ooo: ['255,130,195', 'dulce'], sanctum: ['120,255,190', 'hoja'], claro: ['150,210,150', 'hoja'], camping: ['255,180,100', 'brasa'], jurasico: ['130,210,90', 'hoja'], coliseo: ['255,205,120', 'arena'], shibuya: ['255,90,195', 'chispa'], super: ['255,100,100', 'dulce'], namek: ['110,240,190', 'burbuja'],
  olimpo: ['130,205,255', 'estrella'], duat: ['255,196,96', 'arena'], maravillas: ['255,130,195', 'dulce'], atlantida: ['80,235,205', 'burbuja'], bifrost: ['160,190,255', 'estrella'], nautilus: ['100,220,235', 'burbuja'], oz: ['110,230,140', 'cristal'] };
function cdTema() {
  const k = state === 'netguest' ? net.hostMap || 'aleatorio' : OPT.map; if (CD.mapa !== k) { if (CD.mapa !== undefined) CD.ondaP = true; CD.mapa = k; }
  if (k === 'aleatorio' || !k) { const h = game.t * 0.35, c = i => 150 + 105 * Math.sin(h + i * 2.1) | 0, q = v => v - v % 15; return [`${q(c(0))},${q(c(1))},${q(c(2))}`, 'estrella']; } return CD_TEMAS[k] || ['255,150,60', 'brasa'];
}
function cdEscapa(g, x, y, t, k, rgb) {
  g.save(); for (let i = 0; i < 16; i++) { const f = (t * 0.17 + i / 16) % 1, a = i * 2.39996 + f * 1.9, d = 40 + f * 122, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d - Math.sin(Math.PI * f) * 14, s = (0.6 + srnd(i, 721) * 0.7) * Math.min(1, f * 5); g.globalAlpha = Math.sin(Math.PI * Math.min(1, f * 1.05)) * 0.95; g.globalCompositeOperation = 'source-over'; g.save(); g.translate(X, Y); g.rotate(t * (i % 2 ? 1.4 : -1.1) + i); g.scale(s, s);
    if (k === 'hoja') { g.fillStyle = ['#7ed957', '#4fae3f', '#b6e25a'][i % 3]; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -7, 9, 0); g.quadraticCurveTo(0, 7, -9, 0); g.fill(); g.strokeStyle = 'rgba(20,60,20,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7, 0); g.lineTo(8, 0); g.stroke(); }
    else if (k === 'copo') { g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.lineCap = 'round'; for (let j = 0; j < 3; j++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.moveTo(5, -3); g.lineTo(7.5, 0); g.lineTo(5, 3); g.moveTo(-5, -3); g.lineTo(-7.5, 0); g.lineTo(-5, 3); g.stroke(); } }
    else if (k === 'dulce') { const c = ['#ff5d8f', '#7fd8ff', '#ffd35c'][i % 3]; g.fillStyle = c; g.beginPath(); g.moveTo(-6, 0); g.lineTo(-13, -5); g.lineTo(-12, 5); g.closePath(); g.moveTo(6, 0); g.lineTo(13, -5); g.lineTo(12, 5); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, 4, 0.4, 4.6); g.stroke(); }
    else if (k === 'moneda') { g.scale(Math.abs(Math.cos(t * 4 + i)) * 0.85 + 0.15, 1); hcirc(0, 0, 8, '#ffcf3a', '#a86a12', 2); g.fillStyle = '#fff2ad'; g.fillRect(-1.6, -4.5, 3.2, 9); }
    else if (k === 'cristal') { hpoly([[11, 0], [0, -5], [0, 0]], '#f6e6ff'); hpoly([[-9, 0], [0, -5], [0, 0]], '#d8a8ff'); hpoly([[11, 0], [0, 5], [0, 0]], '#a86af0'); hpoly([[-9, 0], [0, 5], [0, 0]], '#7a3fd0'); }
    else if (k === 'burbuja') { g.fillStyle = `rgba(${rgb},.3)`; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-3, -3, 1.9, 0, TAU); g.fill(); }
    else if (k === 'cubo') { g.fillStyle = ['#79c05a', '#8a5a35', '#9aa3ad'][i % 3]; g.fillRect(-6, -6, 12, 12); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-6, -6, 12, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-6, 3, 12, 3); }
    else if (k === 'estrella') { g.fillStyle = '#fff3c0'; avStar(g, 0, 0, 9, 0); g.fill(); }
    else { g.globalCompositeOperation = 'lighter'; const z = k === 'arena' ? 6 : 11; g.drawImage(cdSoft(rgb), -z, -z, z * 2, z * 2); g.drawImage(cdSoft('255,250,225'), -z * 0.4, -z * 0.4, z * 0.8, z * 0.8); }
    g.restore(); } g.restore();
}
const cdOndaU = () => (game.t - (CD.ondaT === undefined ? -99 : CD.ondaT)) / 2.2, cdOndaXY = v => { const d = clamp(v, 0, 1) * 1440; return d < 812 ? [228 + d, 860] : [1040, 860 - (d - 812)]; };
function cdOnda(g, t, rgb) {   // al elegir mapa, una bola de luz sale de la mesa, cruza la plaza y enciende el portal, runa a runa
  const u = cdOndaU(); if (u < 0 || u > 1.6) return; const e = v => v * v * (3 - 2 * v); g.save(); g.globalCompositeOperation = 'source-over';
  if (u < 1.12) { for (let i = 0; i < 26; i++) { const v = u - i * 0.013; if (v < 0 || v > 1) continue; const [x, y] = cdOndaXY(e(v)), z = 44 * (1 - i / 26) + 7; g.globalAlpha = 0.62 * (1 - i / 26); g.drawImage(cdSoft(rgb), x - z, y - z, z * 2, z * 2); }
    const [x, y] = cdOndaXY(e(clamp(u, 0, 1))); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = t * 9 + i * TAU / 3, X = x + Math.cos(a) * 24, Y = y + Math.sin(a) * 24; g.globalAlpha = 0.9; g.drawImage(cdSoft(rgb), X - 13, Y - 13, 26, 26); g.drawImage(cdSoft('255,255,240'), X - 4, Y - 4, 8, 8); } g.globalAlpha = 0.75; g.drawImage(cdSoft('255,255,240'), x - 14, y - 14, 28, 28);
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 22; i++) { const v = u - 0.05 - srnd(i, 751) * 0.32; if (v < 0) continue; const [px, py] = cdOndaXY(e(Math.min(1, v))), k = clamp((u - v) * 2.8, 0, 1), a = srnd(i, 752) * TAU; g.globalAlpha = 1 - k; g.fillStyle = i % 3 ? `rgb(${rgb})` : '#fffbe8'; avStar(g, px + Math.cos(a) * k * 46, py + Math.sin(a) * k * 46, 5 * (1 - k * 0.5), t * 2 + i); g.fill(); } g.globalCompositeOperation = 'lighter'; }
  if (u > 1) { g.globalCompositeOperation = 'lighter'; const f = (u - 1) / 0.6; g.globalAlpha = 0.42 * (1 - f); const z = 90 + f * 150; g.drawImage(cdSoft(rgb), 1040 - z, 232 - z, z * 2, z * 2); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + TAU / 32 - Math.PI / 2, k = clamp(f * 2.2 - i / 16, 0, 1); if (!k) continue; g.globalAlpha = Math.min(1, (1 - f) * 1.6) * k; const X = 1040 + Math.cos(a) * 94, Y = 232 + Math.sin(a) * 94, w = 24 + 14 * Math.max(0, 1 - Math.abs(f * 2.2 - i / 16 - 0.35) * 3); g.drawImage(cdSoft(rgb), X - w, Y - w, w * 2, w * 2); }
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 34; i++) { const a = srnd(i, 753) * TAU, d = (60 + srnd(i, 754) * 170) * (1 - (1 - f) ** 2.4); g.globalAlpha = (1 - f) ** 0.7; g.fillStyle = i % 3 ? `rgb(${rgb})` : '#fffbe8'; avStar(g, 1040 + Math.cos(a) * d, 232 + Math.sin(a) * d, 7 * (1 - f * 0.6), t * 3 + i); g.fill(); } }
  g.restore();
}
const cdCineOn = () => !!(CD.cine && cdOndaU() >= 0 && cdOndaU() < 1.95 && me && !lobbyPanel && Math.hypot(me.x - CD.cine[0], me.y - CD.cine[1]) <= 6);
function cdCine(tx, ty) {   // la cámara acompaña a la luz mientras no te muevas; en cuanto andas, vuelve contigo
  const u = cdOndaU(), c = CD.cine; if (!c || u < 0 || u > 1.95 || P !== me || lobbyPanel || lobbyAnim) return null; if (Math.hypot(P.x - c[0], P.y - c[1]) > 6) { CD.cine = null; return null; }
  const v = clamp(u, 0, 1), [x, y] = cdOndaXY(v * v * (3 - 2 * v)), q = clamp((1.95 - u) / 0.45, 0, 1), k = Math.min(1, u * 5, q * q * (3 - 2 * q)); return [tx + (x - VW / 2 - tx) * k, ty + (y - VH / 2 - ty) * k];
}
function cdFiesta(g, t, low) {   // fuegos artificiales sobre el mar de nubes: de noche, de vez en cuando; y al volver con un récord, seguidos
  const fiesta = CD.fiesta && t - CD.fiesta < 45, n = cdHora(t)[0]; if (low || (n < 0.6 && !fiesta)) return; g.save(); g.globalCompositeOperation = n > 0.4 ? 'lighter' : 'source-over';
  for (let j = 0; j < 3; j++) { const T = fiesta ? 2.6 : 9, q = t / T + j / 3, k = Math.floor(q), u = (q - k) * T; if (u > 2.2) continue; const s = j + k * 3, lado = Math.floor(srnd(s, 761) * 4), v = srnd(s, 762), [x, y] = fiesta ? [cam.x + VW * (0.14 + 0.72 * srnd(s, 765)), cam.y + VH * (0.2 + 0.55 * v)] : lado === 0 ? [v * 2600, -120] : lado === 1 ? [-130, v * 1700] : lado === 2 ? [2730, 420 + v * 1300] : [v * 2600, 1840]; if (!cdSee(x, y, 190)) continue;
    const c = (n > 0.4 ? ['255,120,120', '255,210,100', '120,230,255', '190,140,255', '130,255,160', '255,150,220'] : ['232,40,64', '255,150,0', '0,132,232', '132,60,232', '0,164,84', '236,50,150'])[Math.floor(srnd(s, 763) * 6)], f = u / 2.2, R = (fiesta ? 120 + srnd(s, 764) * 70 : 130 + srnd(s, 764) * 90) * (1 - (1 - f) ** 3); if (n > 0.4 && f < 0.5) { const z = 520, q = Math.sin(Math.PI * Math.min(1, f * 2 + 0.12)); g.globalAlpha = 0.2 * q; g.drawImage(cdSoft(c), x - z, y - z, z * 2, z * 2); } { const z = R * 1.25; g.globalAlpha = 0.3 * (1 - f); g.drawImage(cdSoft(c), x - z, y - z, z * 2, z * 2); } if (u < 0.35) { const z = 60 * (1 - u / 0.35) + 20; g.globalAlpha = 1 - u / 0.35; g.drawImage(cdSoft('255,250,230'), x - z, y - z, z * 2, z * 2); }
    for (const [m, r] of [[30, 1], [18, 0.62], [10, 0.3]]) for (let i = 0; i < m; i++) { const a = i * TAU / m + r * 3, w = 1 + 0.1 * Math.sin(i * 5), X = x + Math.cos(a) * R * r * w, Y = y + Math.sin(a) * R * r * w + f * f * 16, tl = 0.42 * (1 - f) ** 1.5; g.globalAlpha = (1 - f) ** 0.8 * (f > 0.6 ? 0.5 + 0.5 * Math.sin(t * 40 + i * 3) : 1); g.strokeStyle = `rgb(${r === 0.62 ? '255,250,225' : c})`; g.lineWidth = 4 * (1 - f * 0.5); g.lineCap = 'round'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - Math.cos(a) * R * r * tl, Y - Math.sin(a) * R * r * tl); g.stroke(); if (r === 1 || i % 2) { const z = 11 * (1 - f * 0.4); g.drawImage(cdSoft(r === 0.62 ? '255,250,225' : c), X - z, Y - z, z * 2, z * 2); } } }
  g.restore(); g.globalAlpha = 1;
}
// ---------------------------------------------------------------- pasa el día: mañana, ocaso, noche con faroles y luciérnagas, y amanecer (8 minutos; solo colorea)
let cdHT = null, cdHV = [0, 0];
function cdHora(t) { if (cdHT === t) return cdHV; const u = (t / 480) % 1, s = (a, b) => { const q = clamp((u - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }; cdHT = t; return cdHV = [s(0.5, 0.64) - s(0.88, 0.99), Math.max(0, 1 - Math.abs(u - 0.53) / 0.1, 1 - Math.abs(u - 0.93) / 0.07)]; }   // [noche, ocaso]
const CD_BRASEROS = [[2590, 474], [480, 1693]];
const CDL = { k: 10, m: 520 };   // mapa de luces: 1 punto cada 10 unidades, con margen alrededor del mundo
function cdLuces(g, amb, clave, fijas, L) {   // la noche se pinta aparte y en pequeño, anclada al mundo: las luces fijas se guardan y cada fotograma solo se añaden las que se mueven; todo se multiplica sobre la escena
  const { k, m } = CDL, W = (WORLD.w + m * 2) / k, H = (WORLD.h + m * 2) / k, luz = (q, l) => { for (const [x, y, r, col, a] of l) if (a > 0.01) { q.globalAlpha = Math.min(1, a); q.drawImage(cdSoft(col), x - r, y - r, r * 2, r * 2); } }, pon = q => { q.setTransform(1 / k, 0, 0, 1 / k, m / k, m / k); q.globalCompositeOperation = 'lighter'; }, limpia = q => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; };
  let f = CD.lf; if (!f || f.width !== Math.ceil(W)) { f = CD.lf = cdLienzo(W, H); CD.lm = cdLienzo(W, H); CD.lk = ''; }
  if (CD.lk !== clave) { CD.lk = clave; const q = f.getContext('2d'); limpia(q); q.fillStyle = amb; q.fillRect(0, 0, f.width, f.height); pon(q); luz(q, fijas()); }
  const c = CD.lm, q = c.getContext('2d'), vx = Math.max(0, Math.floor((cam.x + m) / k) - 1), vy = Math.max(0, Math.floor((cam.y + m) / k) - 1), vw = Math.min(c.width - vx, Math.ceil(VW / k) + 3), vh = Math.min(c.height - vy, Math.ceil(VH / k) + 3); if (vw <= 0 || vh <= 0) return;
  limpia(q); q.globalCompositeOperation = 'copy'; q.save(); q.beginPath(); q.rect(vx, vy, vw, vh); q.clip(); q.drawImage(f, vx, vy, vw, vh, vx, vy, vw, vh); q.restore(); pon(q); luz(q, L.filter(l => cdSee(l[0], l[1], l[2])));
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(c, vx, vy, vw, vh, vx * k - m, vy * k - m, vw * k, vh * k);
}
const cdFarolillos = t => [0, 1, 2, 3, 4, 5].map(i => { const a = t * 0.05 + i * 2.1, s = i % 2 ? 1 : -1, b = (i >> 1) - 1; return [2230 + s * (100 - Math.abs(b) * 16 + 20 * Math.sin(a * 1.3)) + (s > 0 ? 8 : 0) + b * (s > 0 ? -10 : 14), 304 + b * 47 + 9 * Math.sin(a)]; });   // tres a cada lado del puente, cada uno en su franja: no se pisan ni tocan la barandilla
let CD_LOTO = null;
function cdLoto(k) {   // farolillo de papel en forma de loto, visto desde arriba (tres colores): pétalos translúcidos, más claros hacia la vela
  if (!CD_LOTO) CD_LOTO = [['255,138,150', '255,214,190'], ['255,166,84', '255,232,170'], ['226,150,255', '255,220,246']].map(([a, b]) => { const c = document.createElement('canvas'); c.width = c.height = 132; const g = c.getContext('2d'); g.translate(66, 66); g.scale(2, 2);
    for (const [n, R, w, of, m] of [[9, 29, 8.4, 0, 0.75], [9, 23, 7.4, 0.35, 0.9], [7, 16, 6, 0.1, 1]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n + of); const q = g.createLinearGradient(5, 0, R, 0); q.addColorStop(0, '#fffbe4'); q.addColorStop(0.4, `rgba(${b},${m})`); q.addColorStop(1, `rgba(${a},${m})`); g.fillStyle = q; g.shadowColor = 'rgba(70,20,40,.45)'; g.shadowBlur = 5; g.beginPath(); g.moveTo(4, 0); g.bezierCurveTo(R * 0.45, -w, R * 0.85, -w * 0.75, R, 0); g.bezierCurveTo(R * 0.85, w * 0.75, R * 0.45, w, 4, 0); g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(8, 0); g.lineTo(R * 0.88, 0); g.stroke(); g.restore(); }
    g.fillStyle = '#fff6cf'; g.beginPath(); g.arc(0, 0, 5.4, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); return c; }); return CD_LOTO[k % 3];
}
function cdFlotan(g, t, n) {   // de noche, lotos de papel con una vela a la deriva por el estanque
  if (n < 0.05 || !cdSee(2230, 300, 240)) return; g.save();
  for (const [i, [x, y]] of cdFarolillos(t).entries()) { const f = 0.88 + 0.12 * Math.sin(t * 9 + i * 2) * Math.sin(t * 3.7 + i), z = 21 + Math.sin(t * 1.3 + i) * 0.7;
    g.strokeStyle = 'rgba(255,226,180,1)'; g.lineWidth = 1.2; for (let k = 0; k < 2; k++) { const u = (t * 0.28 + i * 0.3 + k / 2) % 1; g.globalAlpha = 0.3 * n * (1 - u); g.beginPath(); g.ellipse(x, y, 20 + u * 24, 18 + u * 20, 0, 0, TAU); g.stroke(); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.26 * n * f; g.drawImage(cdSoft('255,150,70'), x - 58, y - 58, 116, 116); for (let k = 0; k < 4; k++) { const w = 13 - k * 2, Y = y + 22 + k * 9; g.globalAlpha = 0.5 * n * f * (1 - k / 4.6); g.drawImage(cdSoft('255,206,130'), x - w + Math.sin(t * 2.6 + k * 1.4 + i) * 3, Y - 4, w * 2, 8); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = n; g.save(); g.translate(x, y); g.rotate(t * 0.1 + i); g.drawImage(cdLoto(i), -z - 12, -z - 12, z * 2 + 24, z * 2 + 24); g.restore();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * n * f; g.drawImage(cdSoft('255,240,190'), x - 9, y - 9, 18, 18); g.globalCompositeOperation = 'source-over'; }
  g.restore(); g.globalAlpha = 1;
}
const CD_VENT = [[574, 102, 1], [682, 124, 1], [1345, 112, 1], [1480, 112, 2], [1590, 100, 2], [1712, 116, 2], [570, 1614, 1], [735, 1614, 1], [955, 1614, 1], [1040, 1614, 1], [1128, 1614, 1]];
function cdVentanas(g, n, luz) {   // tragaluces de los tejados: de día, cristal; de noche se encienden uno a uno y a ratos cruza una sombra
  for (const [i, [x, y, k]] of CD_VENT.entries()) { if (!cdSee(x, y, 90)) continue; const e = clamp(n * 4 - srnd(i, 751) * 2.6, 0, 1), W = 13, H = 10; if (luz) { if (e > 0) { g.globalAlpha = 0.3 * e; g.drawImage(cdSoft(k === 2 ? '226,170,255' : '255,190,110'), x - 54, y - 46, 108, 100); g.globalAlpha = 0.5 * e; g.drawImage(cdSoft('255,226,170'), x - 20, y - 16, 40, 32); } continue; }
    g.fillStyle = 'rgba(20,10,20,.35)'; g.fillRect(x - W + 2, y - H + 3, W * 2 + 3, H * 2 + 3); g.fillStyle = k === 2 ? '#3d2a63' : '#5a2c20'; g.fillRect(x - W - 2, y - H - 2, W * 2 + 4, H * 2 + 4); g.fillStyle = '#5f86ac'; g.fillRect(x - W, y - H, W * 2, H * 2); g.fillStyle = 'rgba(214,236,255,.55)'; g.beginPath(); g.moveTo(x - W, y + H); g.lineTo(x - 2, y - H); g.lineTo(x + 5, y - H); g.lineTo(x - W + 7, y + H); g.fill();
    if (e > 0) { g.globalAlpha = e; g.fillStyle = k === 2 ? '#f0d4ff' : '#ffe2a4'; g.fillRect(x - W, y - H, W * 2, H * 2); const f = (game.t * 0.09 + srnd(i, 752)) % 1; if (f < 0.12) { g.save(); g.beginPath(); g.rect(x - W, y - H, W * 2, H * 2); g.clip(); g.fillStyle = 'rgba(120,60,40,.55)'; g.beginPath(); g.arc(x - 24 + f / 0.12 * 48, y + 2, 7, 0, TAU); g.fill(); g.restore(); } g.globalAlpha = 1; }
    g.fillStyle = k === 2 ? '#4e3780' : '#7a4030'; g.fillRect(x - 1.2, y - H, 2.4, H * 2); g.fillRect(x - W, y - 1.2, W * 2, 2.4); }
}
function cdNoche(g, t) {
  const [n, o] = cdHora(t); if (n < 0.01 && o < 0.01) return; const low = cdLow(), m = (a, b) => Math.round(255 - (255 - a) * n - (255 - b) * o * (1 - n * 0.7)), amb = `rgb(${m(92, 255)},${m(104, 206)},${m(176, 160)})`, tema = cdTono(cdTema()[0]), enc = (x, y) => clamp(n * 3 - Math.hypot(x - CD.x, y - CD.y) / 900, 0, 1), L = [];   // los faroles se encienden en cadena desde la plaza
  const fijas = () => { const F = []; if (n <= 0.01) return F; for (const [x, y] of CD_LAMPS) F.push([x, y, 205, '255,214,150', enc(x, y) * (x > 1850 && y > 1150 ? 0.5 : 1)]); for (const [x, y] of [...CD_FIRES, ...CD_BRASEROS]) F.push([x, y, 250, '255,206,140', n]);
    const T = tema.split(',').map(v => Math.round(150 + v * 0.41)).join(','); F.push([1040, 232, 330, T, n], [1700, 264, 270, '214,190,255', n], [1470, 1494, 250, '255,220,225', n], [666, 1590, 190, '255,190,130', n], [2170, 1430, 350, '196,232,255', n], [2460, 1075, 190, '222,190,255', n], [240, 250, 230, '255,226,180', n], [228, 860, 200, '255,226,170', n], [1040, 1470, 220, '255,226,150', n], [262, 1478, 170, '255,222,170', n], [585, 150, 170, '255,214,140', n], [1365, 158, 140, '255,214,140', n], [2690, 300, 120, '196,214,240', n * 0.55], [2790, 296, 150, '170,196,240', n * 0.32]);
    for (const [i, [x, y]] of CD_VENT.entries()) F.push([x, y, 62, '255,232,190', clamp(n * 4 - srnd(i, 751) * 2.6, 0, 1)]); for (const x of [2060, 2255, 2450]) for (const y of [700, 960]) F.push([x, y, 260, '236,240,255', n * 0.95]); return F; };
  if (n > 0.01) { if (!low && cdSee(2230, 300, 300)) for (const [x, y] of cdFarolillos(t)) L.push([x, y, 105, '255,204,140', 0.55 * n]); if (me) L.push([me.x, me.y, 120, '200,205,230', n * 0.7]); L.push(...CD.luces); }
  cdLuces(g, amb, Math.round(n * 60) + '|' + Math.round(o * 60) + '|' + tema, fijas, L); g.globalCompositeOperation = 'lighter'; if (n > 0.05) cdVentanas(g, n, true);
  if (n > 0.01) { for (const [i, [x, y]] of CD_LAMPS.entries()) { if (!cdSee(x, y, 120)) continue; const e = enc(x, y); if (e <= 0) continue; if (!low) { g.globalAlpha = (x > 1850 && y > 1150 ? 0.05 : 0.16) * e * (0.9 + 0.1 * Math.sin(t * 6 + i * 1.9)); g.drawImage(cdSoft('255,176,84'), x - 120, y - 120, 240, 240); } g.globalAlpha = 0.85 * e; g.drawImage(cdSoft('255,226,160'), x - 20, y - 20, 40, 40); }
    if (!low) { for (const [x, y, r, c] of [[1040, 232, 260, tema], [1700, 264, 200, '170,110,255'], [1470, 1494, 200, '255,150,170'], [666, 1590, 150, '255,120,50'], [2170, 1430, 240, '110,200,255'], [2460, 1075, 130, '190,120,255'], [585, 150, 120, '255,190,110'], [1365, 158, 90, '255,190,110']]) if (cdSee(x, y, r)) { g.globalAlpha = 0.24 * n; g.drawImage(cdSoft(c), x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 34; i++) { const [bx, by, w, h] = i < 18 ? [2230, 300, 330, 210] : [[505, 540], [1575, 540], [505, 1180], [1575, 1180]][i % 4].concat([330, 260]), x = bx + (srnd(i, 731) - 0.5) * w + Math.sin(t * 0.5 + i * 2) * 26, y = by + (srnd(i, 732) - 0.5) * h + Math.cos(t * 0.42 + i) * 20, a = Math.max(0, Math.sin(t * 1.6 + i * 2.3)) * n; if (a <= 0 || !cdSee(x, y, 20)) continue; g.globalAlpha = a; g.drawImage(cdSoft('214,255,120'), x - 10, y - 10, 20, 20); g.drawImage(cdSoft('255,255,230'), x - 3, y - 3, 6, 6); } } }   // luciérnagas
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

