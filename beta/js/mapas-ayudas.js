'use strict';
// =============================================================== lo que los mapas fotografiados necesitan del resto de la alfa
// Los mapas (145 a 149 y 154) son los mismos archivos que en `alfa/js`; aquí van las pocas ayudas de dibujo de la alfa que usan.
//   cdWater  reflejos del agua       hazLuz  haz de linterna       ef…  humo, espuma, hojas y notas (hojas img/arte/fx-*.webp)
const efT = new Map();   // hojas teñidas guardadas
let cdCau = null, hazCv = {};
const cdOrillas = new WeakMap();
function cdOrilla(p, x0, y0, w, h) {   // la forma de cada charco, ya difuminada hacia la orilla (se hace una vez)
  let c = cdOrillas.get(p); if (c) return c; const K = Math.min(0.6, 900 / Math.max(w, h)); c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w * K)); c.height = Math.max(2, Math.ceil(h * K)); const g = c.getContext('2d'); g.setTransform(c.width / w, 0, 0, c.height / h, -x0 * c.width / w, -y0 * c.height / h);
  g.fill(p); g.globalCompositeOperation = 'destination-out'; g.lineJoin = 'round'; for (const [w2, a] of [[44, 0.2], [32, 0.25], [21, 0.35], [11, 0.5]]) { g.globalAlpha = a; g.lineWidth = w2; g.stroke(p); } cdOrillas.set(p, c); return c;
}
function cdWater(g, path, x0, y0, w, h, t, al = 1, rgb, p2) {   // red de luz del agua: dos capas de cáusticas que se cruzan, recortadas a la forma del agua (también la usan los mapas)
  const im = artGet('causticas'); if (!im || cdLow() || !cdSee(x0 + w / 2, y0 + h / 2, Math.max(w, h) / 2 + 20)) return; if (!cdCau) cdCau = {}; const key = rgb || '255,255,255';
  const kP = key + (g.trama ? '|m' : ''), P2 = cdCau[kP]; if (!P2) {   // se prepara a ratos (fogon.js): la red de luz, su color y, uno a uno, los claros sin reflejos (el agua no es una red igual por todas partes)
    const N = 1024; let q = null, i = -1; Fogon.cola('agua' + kP, () => { if (cdCau[kP]) return; if (!q) { const c = document.createElement('canvas'); c.width = c.height = N; q = c.getContext('2d', g.trama ? { willReadFrequently: true } : undefined); for (const [X, Y] of [[0, 0], [512, 0], [0, 512], [512, 512]]) q.drawImage(im, X, Y, 512, 512); if (g.trama) q.getImageData(0, 0, 1, 1); return false; }
      if (i < 0) { q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${key})`; q.fillRect(0, 0, N, N); q.globalCompositeOperation = 'destination-out'; } else { const X = srnd(i, 3311) * N, Y = srnd(i, 3312) * N, r = 130 + srnd(i, 3313) * 190; q.globalAlpha = 0.45 + srnd(i, 3314) * 0.5; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) if (X + ox + r > 0 && X + ox - r < N && Y + oy + r > 0 && Y + oy - r < N) q.drawImage(cdSoft('0,0,0'), X + ox - r, Y + oy - r, r * 2, r * 2); }
      if (g.trama) q.getImageData(0, 0, 1, 1); if (++i < 15) return false; cdCau[kP] = g.trama ? g.trama(q.canvas) : g.createPattern(q.canvas, 'repeat'); }, true); return; }
  const X0 = Math.max(x0, cam.x), Y0 = Math.max(y0, cam.y), X1 = Math.min(x0 + w, cam.x + VW), Y1 = Math.min(y0 + h, cam.y + VH); if (!(X1 > X0 && Y1 > Y0)) return; let G = g; const K = 0.6;
  if (p2) { G = capaAbre('agua', (X1 - X0) * K + 2, (Y1 - Y0) * K + 2); G.setTransform(K, 0, 0, K, -X0 * K, -Y0 * K); }   // en un lienzo aparte, para poder deshacer la orilla
  g = (cdCau.dst = g, G); g.save(); if (!p2) { g.beginPath(); path(g); g.clip(); } g.fillStyle = P2;
  if (X1 > X0 && Y1 > Y0) for (const [s, dx, dy, a, rot] of [[0.58, 11, 7, 0.4, 0], [0.37, -9, 10, 0.34, 0.6]]) { g.save(); g.globalAlpha = a * al; g.rotate(rot); g.translate(t * dx, t * dy); g.scale(s, s); const c = Math.cos(rot), q = Math.sin(rot), P = [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]].map(([x, y]) => [((x * c + y * q) - t * dx) / s, ((-x * q + y * c) - t * dy) / s]), a0 = Math.min(...P.map(p => p[0])), a1 = Math.max(...P.map(p => p[0])), b0 = Math.min(...P.map(p => p[1])), b1 = Math.max(...P.map(p => p[1])); g.fillRect(a0, b0, a1 - a0, b1 - b0); g.restore(); }
  g.restore(); if (!p2) return;
  g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.imageSmoothingEnabled = true; const M = cdOrilla(p2, x0, y0, w, h); g.drawImage(M, x0, y0, w, h);   // la luz se apaga hacia la orilla en vez de cortarse
  const z = capaCierra('agua'); cdCau.dst.drawImage(z, 0, 0, (X1 - X0) * K, (Y1 - Y0) * K, X0, Y0, X1 - X0, Y1 - Y0);
}
function hazLuz(rgb) {   // haz de linterna ya difuminado (se calcula una vez): nace ancho, se abre y se apaga por los bordes
  if (hazCv[rgb]) return hazCv[rgb]; const N = 280, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = N; c.height = N; const I = g.createImageData(N, N), D = I.data, [r, gg, b] = rgb.split(',').map(Number);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = (j / N - 0.5), a = Math.abs(Math.atan2(y, x + 0.045)), d = Math.hypot(x, y), u = clamp((0.74 - a) / 0.58, 0, 1), v = clamp((1 - d) / 0.42, 0, 1), k = i * 4 + j * N * 4; D[k] = r; D[k + 1] = gg; D[k + 2] = b; D[k + 3] = 255 * u * u * (3 - 2 * u) * v * v * (3 - 2 * v); }
  g.putImageData(I, 0, 0); return hazCv[rgb] = c;
}
function efBocanada(g, x, y, r, u, col, al, sd) {   // voluta de humo o polvo con volumen: nace apretada, se hincha girando y se deshace (col: color de la voluta, o null para el polvo del suelo de cada mapa)
  if (al <= 0.01 || r < 0.5) return; if (!col) { const T = EF_TIERRA[game.mode === 'base' ? 'base' : curBiome]; col = T ? T[0] : '#b9b2a6'; } const ch = r < 44, c = ch ? efHumoSuave(col) : efHoja('fx-humo', col, 512, 256), q = ch ? 48 : 128; if (!c) { g.globalAlpha = al * 0.6; g.drawImage(kjDustSpr(), x - r, y - r, r * 2, r * 2); return; }
  const j = clamp(Math.floor(u * 6.5) + 1, 0, 6), a = sd * 2.4 + u * (sd % 2 < 1 ? 0.7 : -0.7), W = r * 2.5, ca = Math.cos(a), sa = Math.sin(a), op = g.globalCompositeOperation; g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, al);
  g.transform(ca, sa, -sa, ca, x, y); g.drawImage(c, (j & 3) * q, (j >> 2) * q, q, q, -W / 2, -W / 2, W, W); g.transform(ca, -sa, sa, ca, -x * ca - y * sa, x * sa - y * ca); g.globalCompositeOperation = op;
}
function efCresta(g, x, y, w, rot, al, i = 0) {   // cresta de ola que rompe hacia arriba (girada rot): w de ancho
  const im = artGet('fx-espuma'); if (!im) return; g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al; g.drawImage(im, (i % 4) * 256, 0, 256, 158, -w / 2, -w * 0.16, w, w * 0.617); g.restore();
}
function efEstela(g, x, y, a, L, t, al = 0.8) {   // estela de quien nada o navega: proa que rompe y dos brazos de espuma que se abren (x, y: la proa; a: rumbo)
  for (const q of [-1, 1]) { const P = []; for (let i = 0; i <= 6; i++) { const u = i / 6, d = u * L, b = q * (L * 0.05 + d * 0.36 + Math.sin(t * 2.4 - u * 5 + q) * u * 3); P.push([x - Math.cos(a) * d - Math.sin(a) * b, y - Math.sin(a) * d + Math.cos(a) * b, (1 - u) ** 0.8]); } efFranja(g, P, L * 0.2, t * -46 + q * 200, al, q); }
}
function efFranja(g, P, h, mov, al, lado = 1) {   // espuma pegada a un borde: P son puntos [x, y, k] (k: cuánto queda en ese tramo); lado 1 u -1 dice hacia dónde se deshace, mov la hace correr
  const im = artGet('fx-espuma'); if (!im) return; let s = ((mov % 1024) + 1024) % 1024;
  for (let i = 1; i < P.length; i++) { const [x0, y0, k0 = 1] = P[i - 1], [x1, y1, k1 = 1] = P[i], L = Math.hypot(x1 - x0, y1 - y0), k = (k0 + k1) / 2, w = Math.min(120, L + 0.4); if (s + w > 1024) s -= 1024 - w > 0 ? s : 0; if (k > 0.02 && L) { g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.scale(1, lado); g.globalAlpha = al * Math.min(1, k * 1.4); g.drawImage(im, s, 161, w, 94, 0, 0, L + 0.4, h * (0.35 + 0.65 * k)); g.restore(); } s += L; }
}
function efHojilla(g, x, y, L, i, tipo, col, t, al = 1) {   // hoja o pétalo que cae dando vueltas, de largo L: haz y envés distintos, y su sombra en el suelo. tipo: 0 haya, 1 arce, 2 roble, 3 sauce, 4 rosa, 5 cerezo, 6 ginkgo, 7 helecho
  const c = efHoja('fx-hojas', col, 256, 64); if (!c) return; const a0 = g.globalAlpha, f = Math.sin(t * 2.1 + i * 1.7), h = L * (0.28 + 0.72 * Math.abs(f)), r = t * (0.5 + (i % 5) * 0.13) * (i % 2 ? 1 : -1) + i * 2.4, ca = Math.cos(r), sa = Math.sin(r), sx = tipo * 32;
  if (OPT.fx !== 'bajo') { const n = efHoja('fx-hojas', '#0a0c14', 256, 64), z = 8 + 5 * Math.sin(t * 0.9 + i); g.globalAlpha = 0.26 * al; g.transform(ca, sa, -sa, ca, x + z * 0.7, y + z); g.drawImage(n, sx, 0, 32, 32, -L / 2, -h / 2, L, h); g.transform(ca, -sa, sa, ca, -(x + z * 0.7) * ca - (y + z) * sa, (x + z * 0.7) * sa - (y + z) * ca); }
  g.globalAlpha = al; g.transform(ca, sa, -sa, ca, x, y); g.drawImage(c, sx, f < 0 ? 32 : 0, 32, 32, -L / 2, -h / 2, L, h); g.transform(ca, -sa, sa, ca, -x * ca - y * sa, x * sa - y * ca); g.globalAlpha = a0;
}
function efNota(g, x, y, s, col, doble, giro = 0) {   // nota musical modelada (fx-nota.webp) teñida, con su canto oscuro; s: medio alto
  const T = efHoja('fx-nota', col, 256, 128), N = efHoja('fx-nota', '#120c1e', 256, 128), o = doble ? 128 : 0; if (!T) return; g.save(); g.translate(x, y); if (giro) g.rotate(giro); g.drawImage(N, o, 0, 128, 128, -s * 1.42, -s * 1.42, s * 2.84, s * 2.84); g.drawImage(T, o, 0, 128, 128, -s * 1.24, -s * 1.24, s * 2.48, s * 2.48); g.restore();
}
const EF_TIERRA = { base: ['#cfa678', '#080402'], bosque: ['#cfa678', '#080402'], claro: ['#cfa678', '#080402'], camping: ['#cfa678', '#080402'], ooo: ['#cfa678', '#080402'], reino: ['#dcb27a', '#0c0702'], jurasico: ['#c08e60', '#060200'], tren: ['#b98d62', '#040200'], desierto: ['#f2b672', '#2c1806'], coliseo: ['#f0c78e', '#22160a'], sanctum: ['#dccaa6', '#0c0a06'], pantano: ['#9d9870', '#020402'], nieve: ['#d4e6ff', '#3e5068'], cementerio: ['#a498cc', '#06040e'], cristal: ['#a286ea', '#140a30'], agencia: ['#ebe6dc', '#1e1e1c'], super: ['#e8e8ee', '#222226'], nave: ['#9db0d0', '#0a1224'], estrella: ['#9db0d0', '#0a1224'], barco: ['#c08a54', '#060200'], shibuya: ['#9ea3b2', '#000000'], namek: ['#a4d29c', '#04160a'] };
function efHoja(name, col, w, h) {   // copia de una hoja blanca teñida de un color (sin leer píxeles: funciona también abriendo el archivo suelto)
  const k = name + col; let c = efT.get(k); if (c) { if (!c.fijo) { efT.delete(k); efT.set(k, c); } return c; } const im = artGet(name); if (!im) return null;
  c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, im.naturalWidth * h / w), 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, im.naturalWidth * h / w), 0, 0, w, h);
  efT.set(k, c); if (efT.size > 40) efT.delete(efT.keys().next().value); return c;
}
function efHumoSuave(col) {   // la hoja de humo a tamaño pequeño y sin grano, para volutas menudas
  let c = efHS.get(col); if (c) return c; const im = efHoja('fx-humo', col, 512, 256); if (!im) return null; c = document.createElement('canvas'); c.width = 192; c.height = 96; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  for (const [dx, dy, a] of [[0, 0, 1], [1.1, 0, 0.5], [-1.1, 0, 0.33], [0, 1.1, 0.25], [0, -1.1, 0.2]]) { g.globalAlpha = a; for (let i = 0; i < 8; i++) { const x = (i & 3) * 48, y = (i >> 2) * 48; g.save(); g.beginPath(); g.rect(x, y, 48, 48); g.clip(); g.drawImage(im, (i & 3) * 128, (i >> 2) * 128, 128, 128, x + dx, y + dy, 48, 48); g.restore(); } }
  if (efHS.size > 40) efHS.delete(efHS.keys().next().value); efHS.set(col, c); return c;
}
const efHS = new Map();
function efCirc(g, x, y, r) {   // aro de luz de radio r con el trazo que esté puesto: un halo ancho y suave con el filo encima
  if (r < 0.5) return; const w = g.lineWidth, a = g.globalAlpha; g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = w * 3.2; g.globalAlpha = a * 0.25; g.stroke(); g.lineWidth = w; g.globalAlpha = a; g.stroke();
}
