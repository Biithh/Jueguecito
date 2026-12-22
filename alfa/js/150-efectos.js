'use strict';
// =============================================================== Efectos de combate en volumen: explosiones, ondas de choque y chispas
// Las hojas salen de arte/efectos.py (humo y fuego calculados en 3D). Solo dibuja: no toca daños ni posiciones. Las usan `rings`, `particles` y `explosionAt`, o sea, casi todas las habilidades. Prefijo: ef
const EF_BOOM = 0.33;   // vida de la onda que deja explosionAt: así el invitado en línea también sabe que ahí ha estallado algo
const efT = new Map(), efB = [], efS = [];   // tintes guardados, estallidos y quemaduras del suelo
function efHoja(name, col, w, h) {   // copia de una hoja blanca teñida de un color (sin leer píxeles: funciona también abriendo el archivo suelto)
  const k = name + col; let c = efT.get(k); if (c) { if (!c.fijo) { efT.delete(k); efT.set(k, c); } return c; } const im = artGet(name); if (!im) return null;
  c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, im.naturalWidth * h / w), 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, im.naturalWidth * h / w), 0, 0, w, h);
  efT.set(k, c); if (efT.size > 40) efT.delete(efT.keys().next().value); return c;
}
const efCal = new Map(); function efCalido(col) {   // ¿es un color de fuego? Entonces arde de verdad; si no, estalla en energía de su color
  let v = efCal.get(col); if (v !== undefined) return v; const g = ftTest; g.fillStyle = '#000'; g.fillStyle = col; const s = g.fillStyle; let r = 0, q = 0, b = 0; if (s[0] === '#') { r = parseInt(s.slice(1, 3), 16); q = parseInt(s.slice(3, 5), 16); b = parseInt(s.slice(5, 7), 16); } else [r, q, b] = s.match(/[\d.]+/g).map(Number);
  v = r > 170 && q > 50 && q < r * 0.86 && b < q * 0.72; efCal.set(col, v); if (efCal.size > 200) efCal.clear(); return v;
}
function efOnda(g, x, y, R, u, col, al, low) {   // frente de choque de radio R en el instante u (0-1)
  const W = efHoja('fx-onda', col, 768, 384), i = Math.min(7, Math.floor(u * 8)), s = R / 0.9; if (!W) return false; const n = 192, ox = (i % 4) * n, oy = (i >> 2) * n;
  g.globalAlpha = al; g.drawImage(W, ox, oy, n, n, x - s, y - s, s * 2, s * 2); if (!low && R < 700) { const im = artGet('fx-onda'), m = im.naturalWidth / 4; g.globalAlpha = al * 0.42; g.drawImage(im, (i % 4) * m, (i >> 2) * m, m, m, x - s, y - s, s * 2, s * 2); } return true;
}
function efRings(g, cx, cy) {
  const low = OPT.fx === 'bajo'; for (const r of rings) {
    const u = clamp(r.t / r.life, 0, 1); if (!r._ef) { r._ef = 1; if (Math.abs(r.life - EF_BOOM) < 0.004 && efB.length < (low ? 14 : 44)) { const E = { x: r.x, y: r.y, R: r.max, t0: game.t, col: r.color, k: srnd(Math.round(r.x * 3 + r.y * 7), 2801) }; efB.push(E); if (!low) { efS.push(E); if (efS.length > 26) efS.shift(); } } }
    if (r.x + r.max < cx || r.y + r.max < cy || r.x - r.max > cx + VW || r.y - r.max > cy + VH || r.r < 2) continue;
    const f = 1 - u; if (!efOnda(g, r.x - cx, r.y - cy, r.r, u, r.color, Math.min(1, f * 1.5), low)) { g.globalAlpha = f; g.strokeStyle = r.color; g.lineWidth = 3 + 5 * f; circle(r.x - cx, r.y - cy, r.r); g.stroke(); }
    if (r.max < 420) { const s = r.r * 1.05; g.globalAlpha = f * f * 0.3; const q = efHoja('fx-halo', r.color, 64, 64); if (q) g.drawImage(q, r.x - cx - s, r.y - cy - s, s * 2, s * 2); }
  }
}
function efBooms(g, cx, cy) {   // bolas de fuego o de energía: duran más que su onda y se apagan en humo
  for (let i = efB.length - 1; i >= 0; i--) { const E = efB[i], cal = efCalido(E.col), L = (cal ? 0.78 : 0.56) + Math.min(0.3, E.R / 900), u = (game.t - E.t0) / L; if (u >= 1 || u < 0) { efB.splice(i, 1); continue; } const x = E.x - cx, y = E.y - cy, s = E.R * 1.28; if (x + s < 0 || y + s < 0 || x - s > VW || y - s > VH) continue;
    const im = cal ? artGet('fx-fuego') : efHoja('fx-energia', E.col, 512, 512); if (!im) continue; const n = (im.naturalWidth || im.width) / 4, F = u * 16, a = Math.floor(F), m = F - a; g.save(); g.translate(x, y); g.rotate((E.k - 0.5) * 0.9); if (E.k > 0.5) g.scale(1, 0.97);
    const pon = (I, N, k, al, oy = 0) => { if (k > 15 || al <= 0) return; g.globalAlpha = al; g.drawImage(I, (k % 4) * N, (k >> 2) * N + oy, N, N, -s, -s, s * 2, s * 2); };
    pon(im, n, a, 1); pon(im, n, a + 1, m);   // funde un fotograma con el siguiente
    if (!cal) { const w = artGet('fx-energia'); if (w) { const N = w.naturalWidth / 4; g.globalCompositeOperation = 'lighter'; pon(w, N, a, 0.9, N * 4); } }
    g.restore(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function efSuelo(g, cx, cy) {   // quemadura que deja cada explosión y se borra en unos segundos
  for (let i = efS.length - 1; i >= 0; i--) { const E = efS[i], u = (game.t - E.t0) / 5; if (u >= 1 || u < 0) { efS.splice(i, 1); continue; } const s = E.R * 0.62, x = E.x - cx, y = E.y - cy; if (x + s < 0 || y + s < 0 || x - s > VW || y - s > VH) continue; const im = artGet('fx-quemado'); if (!im) return; g.save(); g.globalAlpha = Math.min(1, u * 40) * (1 - u) * 0.8; g.translate(x, y); g.rotate(E.k * TAU); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); }
  g.globalAlpha = 1;
}
const efP = new Map();
function efChispas(g, cx, cy) {   // chispas: trazos que siguen su velocidad, con el corazón blanco mientras están calientes. Agrupadas por color para que mil cuesten como diez
  for (const p of particles) { const f = 1 - p.t / p.life, x = p.x - cx, y = p.y - cy; if (f <= 0 || x < -30 || y < -30 || x > VW + 30 || y > VH + 30) continue; const q = f > 0.66 ? 2 : f > 0.33 ? 1 : 0, z = p.size > 5 ? 2 : p.size > 2.6 ? 1 : 0, k = p.color + '|' + q + z; let L = efP.get(k); if (!L) efP.set(k, L = { c: p.color, q, z, n: 0, v: [] }); const v = Math.hypot(p.vx, p.vy) || 1, l = clamp(v * 0.045, 1.5, 15 + p.size); L.v[L.n++] = x; L.v[L.n++] = y; L.v[L.n++] = x - p.vx / v * l; L.v[L.n++] = y - p.vy / v * l; }
  g.lineCap = 'round'; for (const L of efP.values()) { if (!L.n) continue; const w = [2, 3, 5.5][L.z] * (0.55 + 0.25 * L.q); g.beginPath(); for (let i = 0; i < L.n; i += 4) { g.moveTo(L.v[i], L.v[i + 1]); g.lineTo(L.v[i + 2], L.v[i + 3]); } g.strokeStyle = L.c; g.globalAlpha = [0.32, 0.66, 1][L.q]; g.lineWidth = w; g.stroke(); if (L.q > 1) { g.strokeStyle = '#ffffff'; g.globalAlpha = 0.7; g.lineWidth = w * 0.4; g.stroke(); } L.n = 0; }
  if (efP.size > 160) efP.clear(); g.lineCap = 'butt';
}
function efMancha(g, d, x, y) {   // salpicadura brillante del enemigo caído, que se abre de golpe y se va secando
  const W = efHoja('fx-mancha', d.color, 192, 192); if (!W) return false; const k = Math.abs(Math.round(d.x * 7 + d.y * 3)) % 4, a = Math.min(1, d.t * 7), s = d.r * 2.1 * (0.55 + 0.45 * a * (2 - a)); g.save(); g.globalAlpha = 0.62 * (1 - d.t / 30); g.translate(x, y); g.rotate(d.rot); g.drawImage(W, (k % 2) * 96, (k >> 1) * 96, 96, 96, -s, -s, s * 2, s * 2); g.restore(); return true;
}
for (const k of ['fuego', 'energia', 'onda', 'halo', 'quemado', 'mancha']) artGet('fx-' + k);   // que estén listas antes del primer golpe
