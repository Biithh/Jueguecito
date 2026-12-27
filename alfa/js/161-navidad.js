'use strict';
// =============================================================== Navidad en la base (del 8 de diciembre al 6 de enero, según la fecha del aparato): solo adorno
// Un árbol del jardín se viste de fiesta con regalos al pie, guirnaldas de bombillas cruzan las avenidas y nieva sobre la ciudadela. Dibujos: arte/navidad.py → img/arte/navidad.webp
// Lo llama 134-ciudadela.js (cdSolids, cdGround y cdAir). Para probarlo en otra fecha: NV.on = true (o false).
const NV = { on: (d => { const m = d.getMonth(), n = d.getDate(); return m === 11 && n >= 8 || m === 0 && n <= 6; })(new Date()) };
const NV_REGALOS = [[1452, 502, 0, 0.62], [1474, 446, 1, 0.54], [1686, 478, 3, 0.58], [1514, 424, 3, 0.44], [1556, 420, 2, 0.56], [1660, 444, 0, 0.5]];
const NV_HILOS = [[0, 1], [2, 3], [4, 5], [6, 7], [10, 11], [12, 13], [14, 15]].map(([a, b], i) => { const [x0, y0] = CD_LAMPS[a], [x1, y1] = CD_LAMPS[b], ho = Math.abs(x1 - x0) > Math.abs(y1 - y0), s = ho ? 1 : -1; return [x0 + 19, y0 - 14, x1 - 19 * s, y1 - 14, i % 2, [x0, y0, 1], [x1, y1, -s]]; }), NV_LUZ = ['255,86,70', '255,206,90', '96,220,130', '96,170,255', '255,140,220'];
function nvNoche(L, n, t) {   // lo que alumbran de noche: entra en el mapa de luces de cdNoche
  L.push([1575, 540, 260, '255,214,150', n * (0.92 + 0.08 * Math.sin(t * 2.2))]); for (const [i, H] of NV_HILOS.entries()) L.push([(H[0] + H[2]) / 2, (H[1] + H[3]) / 2, 170, ['255,170,150', '255,226,160', '170,235,190'][i % 3], n * 0.7]);
}
function nvPieza(g, sx, sy, w, h, x, y, k, rot) { const im = artGet('navidad'); if (!im) return; const q = im.naturalWidth / 640; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(im, (sx - w / 2) * q, (sy - h / 2) * q, w * q, h * q, -w * k / 2, -h * k / 2, w * k, h * k); g.restore(); }
function nvSuelo(g) {   // regalos al pie del árbol
  if (!NV.on || !cdSee(1575, 540, 240)) return; for (const [i, [x, y, n, k]] of NV_REGALOS.entries()) { g.globalAlpha = 0.5; g.drawImage(cdSoft('6,10,20'), x - 34 * k / 0.56 + 7, y - 30 * k / 0.56 + 9, 68 * k / 0.56, 60 * k / 0.56); g.globalAlpha = 1; nvPieza(g, 375 + (n % 2) * 110, 55 + (n >> 1) * 110, 108, 108, x, y, k * 1.1, (srnd(i, 1611) - 0.5) * 1.2); }
}
function nvArbol(g, x, y, r, t) {   // el árbol; sus luces, aparte (nvArbolLuz)
  nvPieza(g, 160, 160, 312, 312, x + Math.sin(t * 0.8) * 1.6, y + Math.cos(t * 0.7) * 1.2, r / 100 * (1 + 0.006 * Math.sin(t * 1.1)), 0);
}
function nvIslote(g, u, v, w, h, x, y, k) {   // los islotes de alrededor, nevados (arte/nevada.py islotes): recorte de la hoja `aire` desde x = 395
  const im = artGet('navidad-islotes'); if (!im) return false; const q = im.naturalWidth / 611; g.drawImage(im, (u - w / 2 - 395) * q, 0, w * q, h * q, x - w / 2 * k, y - h / 2 * k, w * k, h * k); return true;
}
function nvCopa(g, u, v, x, y, k, rot) {   // las copas del jardín, con la nieve encima (arte/nevada.py)
  const im = artGet('navidad-copas'); if (!im) return false; const q = im.naturalWidth / 780; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(im, (2 + u * 260) * q, (2 + v * 260) * q, 256 * q, 256 * q, -128 * k, -128 * k, 256 * k, 256 * k); g.restore(); return true;
}
function nvNevada(g, cx, cy, t, low) {   // la nevada, en tres profundidades: lejos cae fina y despacio; cerca, copos grandes y blandos que cruzan rápido la vista. Cada copo deja un puntito al posarse
  const W = VW + 160, H = VH + 160, S = [[low ? 26 : 110, 1.02, 3.8, 26, 0.85], [low ? 14 : 60, 1.12, 6.4, 44, 1], [low ? 0 : 14, 1.45, 17, 92, 0.5]], c = cdSoft('255,255,255'); g.fillStyle = '#fff';
  for (const [j, [n, par, s0, v, al]] of S.entries()) for (let i = 0; i < n; i++) {
    const q = srnd(i, 1621 + j), s = s0 * (0.7 + 0.7 * q), X = ((srnd(i, 1631 + j) * W + t * v * 0.35 + Math.sin(t * (0.6 + q) + i) * (8 + s0) - cx * par) % W + W) % W - 80 + cx, Y = ((srnd(i, 1641 + j) * H + t * v * (0.8 + 0.5 * q) - cy * par) % H + H) % H - 80 + cy;
    g.globalAlpha = al * (0.7 + 0.3 * Math.sin(t * 1.4 + i * 2.1)); g.drawImage(c, X - s, Y - s, s * 2, s * 2); if (j < 2) { g.beginPath(); g.arc(X, Y, s * 0.42, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;
}
function nvArbolLuz(g, x, y, t, al) {   // va después de la noche: es luz
  const low = OPT.fx === 'bajo', n = low ? 26 : 64; g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const d = 30 + 84 * Math.sqrt((i + 0.5) / n), a = i * 2.39996, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (Math.hypot(X - 1640, Y - 660) < 60) continue; /* ahí tapa la copa rosa */ const f = Math.max(0, Math.sin(t * (1.3 + srnd(i, 1612) * 1.6) + i * 1.9)) ** 1.5, c = NV_LUZ[i % 5]; g.globalAlpha = al * (0.25 + 0.75 * f); g.drawImage(cdSoft(c), X - 11, Y - 11, 22, 22); g.globalAlpha = al * (0.4 + 0.6 * f); g.drawImage(cdSoft('255,250,235'), X - 4, Y - 4, 8, 8); }
  const e = 0.75 + 0.25 * Math.sin(t * 2.2); g.globalAlpha = 0.55 * e * al; g.drawImage(cdSoft('255,214,110'), x - 62, y - 62, 124, 124); g.globalAlpha = 0.5 * e * al; g.translate(x, y); g.rotate(t * 0.12); g.fillStyle = 'rgba(255,240,190,.8)'; for (let i = 0; i < 4; i++) { g.rotate(TAU / 8 + (i % 2) * 0.0); const L = i % 2 ? 30 : 52; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -1.8, L, 0); g.quadraticCurveTo(0, 1.8, -L, 0); g.fill(); } g.restore();
}
const nvPunto = ([x0, y0, x1, y1], u, t, i) => { const c = 4 * u * (1 - u), v = Math.sin(t * 0.9 + i * 1.3 + u * 2) * 2.4 * c, ho = Math.abs(x1 - x0) > Math.abs(y1 - y0); return [x0 + (x1 - x0) * u + (ho ? 0 : 20 * c + v), y0 + (y1 - y0) * u + (ho ? 24 * c + v : 0)]; };   // la catenaria, vista desde arriba con la misma inclinación que las sombras
function nvPostes(g) {   // bastones de caramelo de los que cuelgan las guirnaldas (arte/bastones.py): el pie, en [x, y]; el gancho mira al cable
  const im = artGet('navidad-poste'); if (!im) return; for (const H of NV_HILOS) for (const [x, y, s] of [H[5], H[6]]) {
    if (!cdSee(x, y, 70)) continue; g.globalAlpha = 0.5; g.drawImage(cdSoft('10,8,24'), x - 14, y - 12, 46, 40); g.globalAlpha = 0.2; g.strokeStyle = '#120c20'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 4, y + 3); g.lineTo(x + 24 + s * 2, y + 12); g.quadraticCurveTo(x + 40, y + 16, x + 28 + s * 16, y + 24); g.stroke(); g.globalAlpha = 1;
    g.save(); g.translate(x, y); g.scale(s, 1); g.drawImage(im, -31, -46.5, 62, 62); g.restore();
  }
}
function nvHilos(g, t) {   // el cable y su sombra, con una corona o unas campanas colgando del centro
  nvPostes(g);
  for (const [i, H] of NV_HILOS.entries()) {
    if (!cdSee((H[0] + H[2]) / 2, (H[1] + H[3]) / 2, 240)) continue; const L = [...Array(17)].map((_, k) => nvPunto(H, k / 16, t, i)), m = nvPunto(H, 0.5, t, i), ln = (dx, dy) => { g.beginPath(); L.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x + dx, y + dy)); g.stroke(); };
    g.lineCap = g.lineJoin = 'round'; g.globalAlpha = 0.22; g.strokeStyle = '#120c20'; g.lineWidth = 3; ln(20, 27); g.globalAlpha = 0.3; g.drawImage(cdSoft('10,8,24'), m[0] - 12, m[1] - 2, 64, 60);
    g.globalAlpha = 1; g.strokeStyle = '#143a22'; g.lineWidth = 3.4; ln(0, 0); g.strokeStyle = '#3f8a4c'; g.lineWidth = 1.2; ln(-0.5, -0.8); nvPieza(g, H[4] ? 485 : 375, 265, 108, 108, ...m, H[4] ? 0.5 : 0.56, Math.sin(t * 1.1 + i) * 0.07);
  }
}
function nvLuces(g, t) {   // las bombillas van después de la noche: son luz. Una ola las va encendiendo
  const T = CD_TREES[0]; if (cdSee(T[0], T[1], 160) && artGet('navidad')) nvArbolLuz(g, T[0], T[1], t, T.al === undefined ? 1 : T.al);
  g.save(); for (const [i, H] of NV_HILOS.entries()) {
    if (!cdSee((H[0] + H[2]) / 2, (H[1] + H[3]) / 2, 240)) continue; const n = Math.round(Math.hypot(H[2] - H[0], H[3] - H[1]) / 21);
    for (let k = 1; k < n; k++) { if (Math.abs(k - n / 2) < 1.3) continue; const [x, y] = nvPunto(H, k / n, t, i), c = NV_LUZ[(k + i) % 5], f = 0.62 + 0.38 * Math.sin(t * 2.4 - k * 0.8 + i); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * f; g.drawImage(cdSoft(c), x - 17, y - 14, 34, 34); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#12301c'; g.fillRect(x - 1.6, y - 0.5, 3.2, 3); g.fillStyle = `rgb(${c})`; g.beginPath(); g.ellipse(x, y + 5, 3.1, 4.1, 0, 0, TAU); g.fill(); g.globalAlpha = 0.85 * f; g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(x - 0.7, y + 4, 1.4, 2, 0, 0, TAU); g.fill(); }
  } g.restore();
}
