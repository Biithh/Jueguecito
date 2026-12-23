'use strict';
// =============================================================== Efectos de combate en volumen: explosiones, ondas de choque y chispas
// Las hojas salen de arte/efectos.py (humo y fuego calculados en 3D). Solo dibuja: no toca daños ni posiciones. Las usan `rings`, `particles` y `explosionAt`, o sea, casi todas las habilidades. Prefijo: ef
const EF_JABON = '#bfe9fe';   // color reservado a las pompas: su reventón moja en vez de quemar
const EF_BOOM = 0.33;   // vida de la onda que deja explosionAt: así el invitado en línea también sabe que ahí ha estallado algo
const efT = new Map(), efB = [], efS = [];   // tintes guardados, estallidos y quemaduras del suelo
function efHoja(name, col, w, h) {   // copia de una hoja blanca teñida de un color (sin leer píxeles: funciona también abriendo el archivo suelto)
  const k = name + col; let c = efT.get(k); if (c) { if (!c.fijo) { efT.delete(k); efT.set(k, c); } return c; } const im = artGet(name); if (!im) return null;
  c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, im.naturalWidth * h / w), 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, im.naturalWidth, Math.min(im.naturalHeight, im.naturalWidth * h / w), 0, 0, w, h);
  efT.set(k, c); if (efT.size > 40) efT.delete(efT.keys().next().value); return c;
}
const efTn = new Map(); function efTono(col) {   // el blanco puro no tiene volumen: se tiñe de acero claro para que se vean las volutas
  let v = efTn.get(col); if (v) return v; const [r, g, b] = efRGB(col).split(',').map(Number); v = Math.min(r, g, b) > 205 ? '#9fb2e2' : col; efTn.set(col, v); if (efTn.size > 200) efTn.clear(); return v;
}
const efPl = new Map(); function efPiel(col) {   // tono de manos y mangas modeladas: los blancos se quedan blancos (la hoja ya trae su sombra)
  let v = efPl.get(col); if (v) return v; v = efTono(col) === col ? col : '#f3f4fa'; efPl.set(col, v); if (efPl.size > 200) efPl.clear(); return v;
}
const efCal = new Map(); function efCalido(col) {   // ¿es un color de fuego? Entonces arde de verdad; si no, estalla en energía de su color
  let v = efCal.get(col); if (v !== undefined) return v; const g = ftTest; g.fillStyle = '#000'; g.fillStyle = col; const s = g.fillStyle; let r = 0, q = 0, b = 0; if (s[0] === '#') { r = parseInt(s.slice(1, 3), 16); q = parseInt(s.slice(3, 5), 16); b = parseInt(s.slice(5, 7), 16); } else [r, q, b] = s.match(/[\d.]+/g).map(Number);
  v = r > 170 && q > 50 && q < r * 0.86 && b < q * 0.72; efCal.set(col, v); if (efCal.size > 200) efCal.clear(); return v;
}
function efOnda(g, x, y, R, u, col, al, low) {   // frente de choque de radio R en el instante u (0-1)
  const W = efHoja('fx-onda', col, 768, 384), i = Math.min(7, Math.floor(u * 8)), s = R / 0.9; if (!W) return false; const n = 192, ox = (i % 4) * n, oy = (i >> 2) * n;
  if (R > 70 && rkPalido(efRGB(col))) { al *= 0.5; low = true; }   // un frente grande casi blanco quemaba la imagen
  g.globalAlpha = al; g.drawImage(W, ox, oy, n, n, x - s, y - s, s * 2, s * 2); if (!low && R < 700) { const im = artGet('fx-onda'), m = im.naturalWidth / 4; g.globalAlpha = al * 0.42; g.drawImage(im, (i % 4) * m, (i >> 2) * m, m, m, x - s, y - s, s * 2, s * 2); } return true;
}
function efCresta(g, x, y, w, rot, al, i = 0) {   // cresta de ola que rompe hacia arriba (girada rot): w de ancho
  const im = artGet('fx-espuma'); if (!im) return; g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al; g.drawImage(im, (i % 4) * 256, 0, 256, 158, -w / 2, -w * 0.16, w, w * 0.617); g.restore();
}
function efFranja(g, P, h, mov, al, lado = 1) {   // espuma pegada a un borde: P son puntos [x, y, k] (k: cuánto queda en ese tramo); lado 1 u -1 dice hacia dónde se deshace, mov la hace correr
  const im = artGet('fx-espuma'); if (!im) return; let s = ((mov % 1024) + 1024) % 1024;
  for (let i = 1; i < P.length; i++) { const [x0, y0, k0 = 1] = P[i - 1], [x1, y1, k1 = 1] = P[i], L = Math.hypot(x1 - x0, y1 - y0), k = (k0 + k1) / 2, w = Math.min(120, L + 0.4); if (s + w > 1024) s -= 1024 - w > 0 ? s : 0; if (k > 0.02 && L) { g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.scale(1, lado); g.globalAlpha = al * Math.min(1, k * 1.4); g.drawImage(im, s, 161, w, 94, 0, 0, L + 0.4, h * (0.35 + 0.65 * k)); g.restore(); } s += L; }
}
function efEstela(g, x, y, a, L, t, al = 0.8) {   // estela de quien nada o navega: proa que rompe y dos brazos de espuma que se abren (x, y: la proa; a: rumbo)
  for (const q of [-1, 1]) { const P = []; for (let i = 0; i <= 6; i++) { const u = i / 6, d = u * L, b = q * (L * 0.05 + d * 0.36 + Math.sin(t * 2.4 - u * 5 + q) * u * 3); P.push([x - Math.cos(a) * d - Math.sin(a) * b, y - Math.sin(a) * d + Math.cos(a) * b, (1 - u) ** 0.8]); } efFranja(g, P, L * 0.2, t * -46 + q * 200, al, q); }
}
function efRings(g, cx, cy) {
  const low = OPT.fx === 'bajo'; for (const r of rings) {
    const u = clamp(r.t / r.life, 0, 1); if (!r._ef) { r._ef = 1; if (Math.abs(r.life - EF_BOOM) < 0.004 && efB.length < (low ? 14 : 44)) { const E = { x: r.x, y: r.y, R: r.max, t0: game.t, col: r.color, k: srnd(Math.round(r.x * 3 + r.y * 7), 2801) }; E.seg = efB.some(o => E.t0 - o.t0 < 1.1 && d2(o.x, o.y, E.x, E.y) < (E.R * 1.3) ** 2); efB.push(E);   // explosiones seguidas en el mismo sitio: más pequeñas y con menos humo, para que se vea a quién das
      if (!low) { efS.push(E); if (efS.length > 26) efS.shift(); } } }
    if (r.x + r.max < cx || r.y + r.max < cy || r.x - r.max > cx + VW || r.y - r.max > cy + VH || r.r < 2) continue;
    const f = 1 - u; if (!efOnda(g, r.x - cx, r.y - cy, r.r, u, r.color, Math.min(1, f * 1.5), low)) { g.globalAlpha = f; g.strokeStyle = r.color; g.lineWidth = 3 + 5 * f; circle(r.x - cx, r.y - cy, r.r); g.stroke(); }
    if (r.max < 420) { const s = r.r * 1.05; g.globalAlpha = f * f * 0.3; const q = efHoja('fx-halo', r.color, 64, 64); if (q) g.drawImage(q, r.x - cx - s, r.y - cy - s, s * 2, s * 2); }
  }
}
function efTerroso(c) { if (typeof c !== 'string' || c[0] !== '#' || c.length < 7) return false; const [r, v, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r < 185 && r >= v && v >= b && r - b > 8 && r - b < 90; }   // marrones y piedras: levantan tierra
function efBooms(g, cx, cy) {   // bolas de fuego o de energía: duran más que su onda y se apagan en humo
  for (let i = efB.length - 1; i >= 0; i--) { const E = efB[i], cal = efCalido(E.col), L = (cal ? 0.78 : 0.56) + Math.min(0.3, E.R / 900), u = (game.t - E.t0) / L; if (u >= 1 || u < 0) { efB.splice(i, 1); continue; } const x = E.x - cx, y = E.y - cy, s = E.R * (E.R > 130 ? 1.28 : cal || E.R > 90 ? 1.1 : 1.02) * (E.seg ? 0.72 : 1); if (x + s < 0 || y + s < 0 || x - s > VW || y - s > VH) continue;
    if (E.col === EF_JABON) {   // pompa que revienta: la película se abre en gotas y salen pompitas, sin humo ni fuego
      const v = 1 - Math.pow(1 - u, 3), N = OPT.fx === 'bajo' ? 8 : 18; g.save(); g.translate(x, y); g.fillStyle = '#f2fbff'; g.globalAlpha = 1 - u * u;
      for (let k = 0; k < N; k++) { const a = k * TAU / N + E.k * 6 + srnd(k, 4301) * 0.3, d = E.R * (0.3 + 0.75 * v * (0.6 + 0.4 * srnd(k, 4302))), l = E.R * 0.2 * (1 - u) + 2, w = Math.max(0.8, E.R * 0.035 * (1 - u * 0.6)); g.save(); g.rotate(a); g.beginPath(); g.moveTo(d - l, 0); g.quadraticCurveTo(d, -w * 1.6, d + w, 0); g.quadraticCurveTo(d, w * 1.6, d - l, 0); g.fill(); g.restore(); }
      for (let k = 0; k < N / 3; k++) { const a = k * 2.39996 + E.k * 9, d = E.R * 0.8 * v * (0.4 + 0.6 * srnd(k, 4303)); if (u < 0.6 + 0.35 * srnd(k, 4304)) efPompa(g, Math.cos(a) * d, Math.sin(a) * d - 14 * u, E.R * (0.09 + 0.1 * srnd(k, 4305)), 1, k + E.k); } g.restore(); g.globalAlpha = 1; continue;
    }
    if (!cal && efTerroso(E.col)) {   // reventón de tierra: polvo que se hincha hacia fuera y cascotes, no una bola de energía
      const N = OPT.fx === 'bajo' ? 6 : 13; for (let k = 0; k < N; k++) { const a = k * 2.39996 + E.k * 6, q = 0.35 + 0.65 * srnd(k, 4111), v = clamp(u * 1.15 - 0.12 * (1 - q), 0, 1); if (v <= 0) continue; const d = E.R * (0.12 + 0.72 * q * (1 - Math.pow(1 - v, 3))); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d - 10 * v, E.R * (0.2 + 0.26 * v), v, k % 3 ? null : E.col, 0.6 * Math.min(1, v * 9) * (1 - v * v), k * 1.3 + E.k * 4); }
      g.globalAlpha = 1; continue;
    }
    const im = cal ? artGet('fx-fuego') : efHoja('fx-energia', efTono(E.col), 512, 512); if (!im) continue; const n = (im.naturalWidth || im.width) / 4, F = u * 16, a = Math.floor(F), m = F - a; g.save(); g.translate(x, y); g.rotate((E.k - 0.5) * 0.9); if (E.k > 0.5) g.scale(1, 0.97);
    const pon = (I, N, k, al, oy = 0) => { if (k > 15 || al <= 0) return; g.globalAlpha = al * (u > 0.4 ? Math.max(0, 1 - (u - 0.4) * (E.seg ? 1.65 : E.R > 190 ? 1.5 : 1.05)) : 1); g.drawImage(I, (k % 4) * N, (k >> 2) * N + oy, N, N, -s, -s, s * 2, s * 2); };
    const chico = !cal && E.R <= 90, q0 = efTono(E.col); if (chico) { const H = efHoja('fx-energia', shade(q0, -0.42), 512, 512); if (H) { g.save(); g.scale(1.12, 1.12); pon(H, H.width / 4, Math.min(15, a + 2), 0.75 * (1 - u)); g.restore(); } }   // reventón pequeño: borde oscuro, cuerpo de color y corazón encendido
    pon(im, n, a, chico ? 0.9 * (1 - u * u) : 1); pon(im, n, a + 1, chico ? m * 0.9 * (1 - u * u) : m);   // funde un fotograma con el siguiente
    if (chico && u > 0.3 && OPT.fx !== 'bajo') { const v = (u - 0.3) / 0.7; for (let j = 0; j < 5; j++) { const an = j * 2.39996 + E.k * 8, d = E.R * (0.25 + 0.5 * v) * (0.5 + 0.5 * srnd(j, 4205)); efBocanada(g, Math.cos(an) * d, Math.sin(an) * d - 8 * v, E.R * (0.2 + 0.24 * v), v, shade(q0, j % 2 ? -0.72 : -0.5), 0.45 * Math.min(1, v * 5) * (1 - v), j + E.k * 5); } g.globalAlpha = 1; }   // se apaga en humo oscuro con su color dentro
    if (chico && u < 0.75) { const k = 1 - u / 0.75, e = 1 - Math.pow(1 - u, 3), hl = E.R * (0.34 + 0.5 * k); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.drawImage(cdSoft('255,255,255'), -hl, -hl, hl * 2, hl * 2); g.fillStyle = '#ffffff'; const N = OPT.fx === 'bajo' ? 5 : 9;
      for (let j = 0; j < N; j++) { const an = j * TAU / N + E.k * 9 + srnd(j, 4201) * 0.5, L1 = E.R * (0.35 + 0.8 * e * (0.6 + 0.4 * srnd(j, 4202))), L0 = L1 * (0.25 + 0.6 * e), w = E.R * 0.05 * k, c = Math.cos(an), z = Math.sin(an), M = (L0 + L1) / 2; g.beginPath(); g.moveTo(c * L0, z * L0); g.lineTo(c * M - z * w, z * M + c * w); g.lineTo(c * L1, z * L1); g.lineTo(c * M + z * w, z * M - c * w); g.fill(); } g.restore(); }
    if (!cal) { const w = artGet('fx-energia'); if (w) { const N = w.naturalWidth / 4; g.globalCompositeOperation = 'lighter'; pon(w, N, a, efTono(E.col) === E.col ? 0.75 : 0.5, N * 4); } }
    g.restore(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function efSuelo(g, cx, cy) {   // quemadura que deja cada explosión y se borra en unos segundos
  for (const o of RFX) if (o.k === 'pisada') { const u = o.t / o.life; efGrieta(g, o.x - cx, o.y - cy, o.r, Math.min(1, (1 - u) * 2.5), o.a, Math.min(1, o.t * 9)); }
  for (const Q of players) if (Q.flyF > 0 && !Q.dead) furiaVuelo(g, Q, cx, cy);
  for (let i = efS.length - 1; i >= 0; i--) { const E = efS[i], u = (game.t - E.t0) / 5; if (u >= 1 || u < 0) { efS.splice(i, 1); continue; } const s = E.R * 0.62, x = E.x - cx, y = E.y - cy; if (x + s < 0 || y + s < 0 || x - s > VW || y - s > VH) continue; if (E.col === EF_JABON) {   // suelo mojado con espumita, no quemado
      const k = Math.min(1, u * 30) * (1 - u); g.fillStyle = '#8fdcf0'; g.globalAlpha = 0.22 * k; efVelo(g, x, y, E.R * 0.55, E.k * TAU); g.globalAlpha = 1; for (let j = 0; j < 8; j++) { const a = j * 2.39996 + E.k * 5, d = E.R * 0.5 * Math.sqrt(srnd(j, 4311)); if (u < 0.35 + 0.6 * srnd(j, 4312)) efPompa(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + 3.4 * srnd(j, 4313), 0.9 * k, j); } continue; }
    const im = artGet('fx-quemado'); if (!im) return; if (E.R > 165) { g.globalAlpha = Math.min(1, u * 40, (1 - u) * 2.2); efCrater(g, x, y, Math.min(1.25, E.R * 0.46 / 106), E.k * 9); } g.save(); g.globalAlpha = Math.min(1, u * 40) * (1 - u) * 0.8; g.translate(x, y); g.rotate(E.k * TAU); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); }
  g.globalAlpha = 1;
}
const efP = new Map();
function efChispas(g, cx, cy) {   // chispas: trazos que siguen su velocidad, con el corazón blanco mientras están calientes. Agrupadas por color para que mil cuesten como diez
  for (const p of particles) { const f = 1 - p.t / p.life, x = p.x - cx, y = p.y - cy; if (f <= 0 || x < -30 || y < -30 || x > VW + 30 || y > VH + 30) continue; const q = f > 0.66 ? 2 : f > 0.33 ? 1 : 0, z = p.size > 5 ? 2 : p.size > 2.6 ? 1 : 0, k = p.color + '|' + q + z; let L = efP.get(k); if (!L) efP.set(k, L = { c: p.color, q, z, n: 0, v: [] }); const v = Math.hypot(p.vx, p.vy) || 1, l = clamp(v * 0.045, 1.5, 15 + p.size); L.v[L.n++] = x; L.v[L.n++] = y; L.v[L.n++] = x - p.vx / v * l; L.v[L.n++] = y - p.vy / v * l; }
  g.lineCap = 'round'; for (const L of efP.values()) { if (!L.n) continue; const w = [2, 3, 5.5][L.z] * (0.55 + 0.25 * L.q); g.beginPath(); for (let i = 0; i < L.n; i += 4) { g.moveTo(L.v[i], L.v[i + 1]); g.lineTo(L.v[i + 2], L.v[i + 3]); } g.strokeStyle = L.c; g.globalAlpha = [0.32, 0.66, 1][L.q]; g.lineWidth = w; g.stroke(); if (L.q > 1) { g.strokeStyle = '#ffffff'; g.globalAlpha = 0.7; g.lineWidth = w * 0.4; g.stroke(); } L.n = 0; }
  if (efP.size > 160) efP.clear(); g.lineCap = 'butt';
}
const EF_OSC = /^#(1c1917|1f2937|1e293b|292524|1c1208)$/;
function efMancha(g, d, x, y) {
  if (d.color === '#1c1208' && topoPieza(g, 3, x, y, d.rot, d.r * 3.1 * Math.min(1, 0.4 + d.t * 6), Math.min(1, (30 - d.t) / 5))) return true;   // agujero del topo
  if (EF_OSC.test(d.color) && d.r >= 30 && artGet('fx-grieta')) { efGrieta(g, x, y, d.r * 1.25, 0.9 * clamp(1 - (d.t - 7) / 6, 0, 1), d.rot + d.x, Math.min(1, d.t * 5 + 0.2)); return; }   // golpe grande de color carbón: suelo reventado, no una mancha
   // salpicadura brillante del enemigo caído, que se abre de golpe y se va secando
  const W = efHoja('fx-mancha', d.color, 384, 384); if (!W) return false; const k = Math.abs(Math.round(d.x * 7 + d.y * 3)) % 4, a = Math.min(1, d.t * 7), s = d.r * 2.1 * (0.55 + 0.45 * a * (2 - a)); g.save(); g.globalAlpha = 0.62 * (1 - d.t / 30); g.translate(x, y); g.rotate(d.rot); g.drawImage(W, (k % 2) * 192, (k >> 1) * 192, 192, 192, -s, -s, s * 2, s * 2); g.restore(); return true;
}
const EF_RAYO = { azul: ['96,165,250', '191,219,254', '255,255,255'], red: ['239,68,68', '252,165,165', '255,240,240'], dark: ['220,38,38', '90,10,20', '12,4,10'], needle: ['239,68,68', '254,202,202', '255,255,255'] };
function efRayos(g, cx, cy) {   // rayo: halo, cuerpo y alma; el trazo tiembla, echa ramas y deja un destello donde toca
  if (!bolts.length) return; const low = OPT.fx === 'bajo'; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  for (const b of bolts) { const al = clamp(1 - b.t / b.life, 0, 1), n = b.pts.length, R = b.dark ? EF_RAYO.dark : b.needle ? EF_RAYO.needle : b.red ? EF_RAYO.red : EF_RAYO.azul, z = b.needle ? 0.6 : 1; if (n < 2 || !al) continue; const e = b.pts[n - 1], a0 = b.pts[0]; if (Math.max(a0.x, e.x) < cx - 80 || Math.min(a0.x, e.x) > cx + VW + 80 || Math.max(a0.y, e.y) < cy - 80 || Math.min(a0.y, e.y) > cy + VH + 80) continue;
    const q = Math.floor(b.t * 28), P0 = new Path2D(), P1 = new Path2D(), sd = Math.round(e.x * 3 + e.y * 5);
    for (let i = 0; i < n - 1; i++) { const p = b.pts[i], o = b.pts[i + 1], dx = o.x - p.x, dy = o.y - p.y, L = Math.hypot(dx, dy) || 1, k = low ? 1 : Math.max(1, Math.min(5, Math.round(L / 22))); if (!i) P0.moveTo(p.x - cx, p.y - cy);
      for (let j = 1; j <= k; j++) { const f = j / k, w = j === k ? 0 : (srnd(i * 9 + j + q * 31, sd) - 0.5) * Math.min(16, L * 0.22) * z; P0.lineTo(p.x + dx * f - dy / L * w - cx, p.y + dy * f + dx / L * w - cy); }
      if (!low && !b.needle && i && srnd(i + q * 7, sd + 1) < 0.5) { let x = p.x - cx, y = p.y - cy, a = Math.atan2(dy, dx) + (srnd(i + q, sd + 2) < 0.5 ? -1 : 1) * (0.5 + srnd(i, sd + 3) * 0.7); P1.moveTo(x, y); for (let j = 0; j < 4; j++) { const l = (9 + srnd(i * 5 + j, sd + 4) * 13) * (1 - j * 0.16); a += (srnd(i * 3 + j + q, sd + 5) - 0.5) * 1.3; x += Math.cos(a) * l; y += Math.sin(a) * l; P1.lineTo(x, y); } } }
    g.globalCompositeOperation = 'lighter'; const t = al * (0.8 + 0.2 * Math.sin(b.t * 190)); for (const [w, a] of low ? [[10, 0.35]] : [[22, 0.1], [13, 0.2], [7, 0.45]]) { g.strokeStyle = 'rgba(' + R[0] + ',' + a * t + ')'; g.lineWidth = w * z; g.stroke(P0); }
    g.strokeStyle = 'rgba(' + R[0] + ',' + 0.4 * t + ')'; g.lineWidth = 3.4; g.stroke(P1); if (b.dark) g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(' + R[1] + ',' + 0.9 * t + ')'; g.lineWidth = 4 * z; g.stroke(P0); g.lineWidth = 1.2; g.stroke(P1); g.strokeStyle = 'rgba(' + R[2] + ',' + t + ')'; g.lineWidth = 1.9 * z; g.stroke(P0);
    if (!b.needle) { g.globalCompositeOperation = 'lighter'; const s = 26 + 34 * al; g.globalAlpha = al * 0.8; g.drawImage(cdSoft(R[0]), e.x - cx - s, e.y - cy - s, s * 2, s * 2); g.globalAlpha = al * 0.9; g.drawImage(cdSoft('255,255,255'), e.x - cx - s * 0.35, e.y - cy - s * 0.35, s * 0.7, s * 0.7); g.globalAlpha = 1; }
  } g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// ---------------------------------------------------------------- zonas del suelo, avisos y proyectiles (trozos modelados en arte/trozos.py)
const EF_TZ = 'fx-trozos', EF_PIEDRA = [[200, 320, 60], [270, 320, 50], [340, 320, 46], [410, 320, 36], [480, 320, 60], [550, 320, 26]];
const efCrater = (g, x, y, k, rot) => efGrieta(g, x, y, k * 145, 1, rot) || efTrozo(g, 910, 130, 256, x, y, k, rot);   // cráter cuyo borde de losas queda a k × 106
const efTrozo = (g, sx, sy, s, x, y, k, rot) => ftPiece(g, EF_TZ, sx, sy, s, s, x, y, k, rot);
function efCuadro(g, im, n, k, x, y, s, rot = 0, esp = 1) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (esp < 0) g.scale(-1, 1); g.drawImage(im, (k % 4) * n, (k >> 2) * n, n, n, -s, -s, s * 2, s * 2); g.restore(); }
function efFuego(g, x, y, R, u, sd = 0, al = 1) {   // una explosión de fuego de la hoja en el instante u (0-1): nace blanca, se abre en llamas y acaba en humo; false si aún no está la hoja
  const im = artGet('fx-fuego'); if (!im) return false; if (u < 0 || u >= 1) return true; const n = im.naturalWidth / 4, F = u * 16, a = Math.floor(F), m = F - a, s = R * 1.28; g.globalAlpha = al; efCuadro(g, im, n, a, x, y, s, sd * 2.4, sd % 2 < 1 ? 1 : -1); if (a < 15) { g.globalAlpha = al * m; efCuadro(g, im, n, a + 1, x, y, s, sd * 2.4, sd % 2 < 1 ? 1 : -1); } g.globalAlpha = 1; return true;
}
function efLlama(g, x, y, s, t, rot) {   // llamarada continua: dos fotogramas de la explosión que se relevan sin fin
  const im = artGet('fx-fuego'); if (!im) return; const n = im.naturalWidth / 4, al = g.globalAlpha; for (let q = 0; q < 2; q++) { const u = (t * 0.8 + q * 0.5) % 1, k = 2 + Math.floor(u * 8); g.globalAlpha = al * Math.sin(Math.PI * u); efCuadro(g, im, n, k, x, y, s * (0.7 + 0.5 * u), rot + q * 2 + Math.floor(t * 0.8 + q * 0.5) * 1.9); } g.globalAlpha = al;
}
const efLs = new Map(); function efLlamas(c1, c2, c3) {   // hoja de doce llamas ya coloreada: cuerpo c1, interior c2 y corazón c3
  const k = c1 + c2 + c3; let c = efLs.get(k); if (c) return c; const im = artGet('fx-llama'); if (!im) return null; const W = 512, H = 480, n = im.naturalWidth; c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), h = n * H / W;
  [c1, c2, c3].forEach((col, j) => { const q = document.createElement('canvas'); q.width = W; q.height = H; const e = q.getContext('2d'); e.drawImage(im, 0, j * h, n, h, 0, 0, W, H); e.globalCompositeOperation = 'multiply'; e.fillStyle = col; e.fillRect(0, 0, W, H); e.globalCompositeOperation = 'destination-in'; e.drawImage(im, 0, j * h, n, h, 0, 0, W, H); g.drawImage(q, 0, 0); });
  efLs.set(k, c); if (efLs.size > 24) efLs.delete(efLs.keys().next().value); return c;
}
const EF_LL = { maldito: ['#1a050c', '#b3122a', '#ff8f7a'], fuego: ['#f4570c', '#ffb52e', '#fff6d8'], verde: ['#1fb455', '#86f2a4', '#f0fff2'], azul: ['#1c84f0', '#8ad4ff', '#f4fcff'], morado: ['#8a2be2', '#d49bff', '#fff4ff'], broly: ['#3fc21a', '#c6ff5a', '#fffff0'], oro: ['#f0a010', '#ffe45a', '#fffdf0'], fantasma: ['#5a6cf0', '#c4d0ff', '#ffffff'] };
function efLengua(g, tono, x, y, s, a, t, al, esp) {   // llama con la base en (x, y), de largo s, que apunta hacia a; devuelve false si la hoja aún no está
  const p = EF_LL[tono] || EF_LL.fuego, im = efLlamas(p[0], p[1], p[2]); if (!im) return false; const k = ((Math.floor(t * 17) % 12) + 12) % 12, h = s * 1.2, w = h * 0.8; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); if (esp) g.scale(-1, 1); g.globalAlpha = al; g.drawImage(im, (k % 4) * 128, (k >> 2) * 160, 128, 160, -w / 2, -h * 0.93, w, h); g.restore(); return true;
}
function efCerco(g, x, y, R, t) {   // cerco del combate con un jefe: fuera, la oscuridad se va cerrando; en el borde, un muro de llamas espectrales que lamen hacia fuera y dejan ver el límite justo
  if (!efLlamas(...EF_LL.morado)) return false; const low = OPT.fx === 'bajo' || MOBILE, d0 = Math.hypot(Math.max(0, x - VW, -x), Math.max(0, y - VH, -y)), d1 = Math.hypot(Math.max(x, VW - x), Math.max(y, VH - y)); if (d1 < R - 60 || d0 > R + 900) return true;
  g.save(); const G = g.createRadialGradient(x, y, Math.max(0, R - 4), x, y, R + 420); G.addColorStop(0, 'rgba(6,2,18,.42)'); G.addColorStop(0.35, 'rgba(6,2,18,.66)'); G.addColorStop(1, 'rgba(4,1,12,.86)'); g.fillStyle = G; g.beginPath(); g.rect(0, 0, VW, VH); g.arc(x, y, R, 0, TAU, true); g.fill();
  g.globalCompositeOperation = 'lighter'; const H = g.createRadialGradient(x, y, Math.max(0, R - 90), x, y, R + 70); H.addColorStop(0, 'rgba(140,80,255,0)'); H.addColorStop(0.56, 'rgba(150,90,255,.34)'); H.addColorStop(1, 'rgba(110,50,230,0)'); g.fillStyle = H; g.beginPath(); g.arc(x, y, R + 70, 0, TAU); g.arc(x, y, Math.max(0, R - 90), 0, TAU, true); g.fill();
  g.globalCompositeOperation = 'source-over'; const n = Math.max(24, Math.round(R * TAU / (low ? 34 : 17)));
  for (let i = 0; i < n; i++) { const a = (i + 0.35 * srnd(i, 3301)) / n * TAU, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; if (X < -90 || Y < -90 || X > VW + 90 || Y > VH + 90) continue; const s = (i % 3 ? 62 + 34 * srnd(i, 3302) : 92 + 46 * srnd(i, 3302)) * (0.86 + 0.14 * Math.sin(t * 2.3 + i * 1.7)); efLengua(g, i % 7 ? 'morado' : 'fantasma', X - Math.cos(a) * 14, Y - Math.sin(a) * 14, s, a + 0.2 * Math.sin(t * 1.1 + i * 0.9), t * 0.8 + i * 0.37, 0.42 + 0.26 * srnd(i, 3303), i & 1); }
  if (!low) { g.globalCompositeOperation = 'lighter'; const c = cdSoft('206,170,255'); for (let i = 0; i < 90; i++) { const u = (t * (0.22 + 0.2 * srnd(i, 3304)) + srnd(i, 3305)) % 1, a = srnd(i, 3306) * TAU + t * 0.03, d = R - 6 + u * 120, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, z = 3 + 4 * srnd(i, 3307); if (X < -9 || Y < -9 || X > VW + 9 || Y > VH + 9) continue; g.globalAlpha = 0.9 * Math.sin(Math.PI * u); g.drawImage(c, X - z, Y - z, z * 2, z * 2); } }
  g.restore(); return true;
}
function efHumareda(g, x, y, z, fade) {   // cortina de humo: bocanadas con volumen que giran despacio, claras por arriba
  const A = efHoja('fx-humo', '#8d97a6', 512, 256), B = efHoja('fx-humo', '#c3cad6', 512, 256); if (!A || !B) return false; const low = OPT.fx === 'bajo', ab = Math.min(1, z.t * 3.5), R = z.r * (0.5 + 0.5 * ab * (2 - ab)), n = low ? 7 : 15;
  for (let i = 0; i < n; i++) { const c = i ? 0.24 + 0.46 * srnd(i, 2901) : 0, a = i * 2.4 + z.t * (0.16 + 0.12 * srnd(i, 2902)) * (i % 2 ? 1 : -1), rr = R * c, s = R * (0.62 - 0.22 * c) * (1 + 0.06 * Math.sin(z.t * 1.7 + i)); g.globalAlpha = (i < n * 0.6 ? 0.8 : 0.62) * fade * ab; efCuadro(g, i < n * 0.6 ? A : B, 128, i % 3, x + Math.cos(a) * rr, y + Math.sin(a) * rr, s, i * 1.3 + z.t * 0.12, i % 2 ? 1 : -1); }
  return true;
}
function efHielo(g, x, y, z) {   // placa de hielo que brota del golpe, destella y se resquebraja al irse
  if (!artGet(EF_TZ)) return false; const u = Math.min(1, z.t * 5), k = z.r / 118 * (0.3 + 0.7 * u * (2 - u)) * (u < 1 ? 1 : 1), fin = clamp((z.life - z.t) * 1.4, 0, 1), rot = srnd(Math.round(z.x + z.y), 2911) * TAU;
  g.globalAlpha = 0.28 * fin; g.drawImage(cdSoft('120,210,255'), x - z.r * 1.5, y - z.r * 1.5, z.r * 3, z.r * 3); g.globalAlpha = 0.86 * fin; { const im = artGet('fx-placa'); if (im) { const s = 142 * k; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); } else efTrozo(g, 130, 130, 256, x, y, k, rot); } if (OPT.fx === 'bajo') return true;
  g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { const f = (z.t * 0.8 + srnd(i, 2912)) % 1, a = srnd(i, 2913) * TAU, d = z.r * Math.sqrt(srnd(i, 2914)) * 0.88, s = 5 * Math.sin(Math.PI * f), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.globalAlpha = 0.85 * fin * Math.sin(Math.PI * f); g.fillRect(X - s, Y - 0.6, s * 2, 1.2); g.fillRect(X - 0.6, Y - s, 1.2, s * 2); }
  for (let i = 0; i < 5; i++) { const a = z.t * 0.2 + i * 1.26, d = z.r * 0.5; g.globalAlpha = 0.09 * fin; g.drawImage(cdSoft('200,240,255'), x + Math.cos(a) * d - z.r * 0.6, y + Math.sin(a) * d - z.r * 0.4, z.r * 1.2, z.r * 0.8); }
  return true;
}
function efBrasas(g, x, y, z) {   // suelo reventado y al rojo que se va apagando
  const im = artGet('fx-quemado'); if (!im || !artGet(EF_TZ)) return false; const c = Math.max(0, 1 - z.t / z.life), fa = Math.min(1, (z.life - z.t) * 0.8), R = z.r; g.globalAlpha = 0.95 * fa; g.save(); g.translate(x, y); g.rotate(z.seed); g.drawImage(im, -R * 0.95, -R * 0.95, R * 1.9, R * 1.9); g.restore();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * c * fa * (0.85 + 0.15 * Math.sin(game.t * 5)); g.drawImage(cdSoft('255,110,30'), x - R * 0.8, y - R * 0.8, R * 1.6, R * 1.6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95 * fa; efCrater(g, x, y, R * 0.62 / 106, z.seed);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * c * fa * (0.8 + 0.2 * Math.sin(game.t * 7)); g.drawImage(cdSoft('255,150,50'), x - R * 0.4, y - R * 0.4, R * 0.8, R * 0.8); return true;
}
function efAroFuego(g, x, y, z, fade) {   // aro de llamas alrededor del jugador
  if (efAro(g, x, y, z.r * 0.92, 0.95 * fade, z.t)) return;
  const low = OPT.fx === 'bajo', n = low ? 8 : Math.max(12, Math.round(z.r / 8)), q = cdSoft('255,120,30'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.2 * fade; g.drawImage(q, x - z.r * 1.35, y - z.r * 1.35, z.r * 2.7, z.r * 2.7); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n; i++) { const a = i * TAU / n + z.t * 1.1, R = z.r * (0.93 + 0.04 * Math.sin(z.t * 5 + i * 2)); g.globalAlpha = 0.92 * fade; efLlama(g, x + Math.cos(a) * R, y + Math.sin(a) * R, z.r * 0.26 + 9, z.t * 1.4 + srnd(i, 2921), a + 1.57); }
}
function efGeiser(g, x, y, z, f) {   // columna de fuego que revienta el suelo
  const im = artGet('fx-fuego'); if (!im) return; g.globalAlpha = Math.min(1, (1 - f) * 2); efCrater(g, x, y, z.r * 0.8 / 106, 1); const n = im.naturalWidth / 4; for (let q = 0; q < 3; q++) { const u = clamp(f * 1.25 - q * 0.12, 0, 0.99); g.globalAlpha = 1 - q * 0.2; efCuadro(g, im, n, Math.floor(u * 15), x, y - q * 26 * f, z.r * (1.25 - q * 0.24), q * 2); }
}
const efAv = new Map(); function efAviso(rgb) {   // disco de peligro: borde nítido, dentro casi nada y dientes que apuntan al centro
  let c = efAv.get(rgb); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 320; const g = c.getContext('2d'); g.translate(160, 160); const q = g.createRadialGradient(0, 0, 40, 0, 0, 152); q.addColorStop(0, 'rgba(' + rgb + ',.05)'); q.addColorStop(0.72, 'rgba(' + rgb + ',.13)'); q.addColorStop(1, 'rgba(' + rgb + ',.46)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 152, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(' + rgb + ',1)'; g.lineWidth = 3.4; g.stroke(); g.fillStyle = 'rgba(' + rgb + ',.9)'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); g.beginPath(); g.moveTo(148, -8); g.lineTo(i % 3 ? 136 : 122, 0); g.lineTo(148, 8); g.fill(); g.restore(); } efAv.set(rgb, c); return c;
}
function efPonAviso(g, x, y, r, f, rgb, rot) { const im = efAviso(rgb), s = r * 160 / 152; for (const [k, a] of [[1, 0.95], [Math.max(0.04, f), 0.75]]) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(k === 1 ? rot : -rot); g.drawImage(im, -s * k, -s * k, s * 2 * k, s * 2 * k); g.restore(); } g.globalAlpha = 1; }
function efMeteoro(g, x, y, k, rot, dir, al = 1) {   // roca al rojo con su cola de fuego hacia `dir`
  const c = Math.cos(dir), s = Math.sin(dir), low = OPT.fx === 'bajo'; g.save(); g.globalAlpha = al; for (let i = low ? 3 : 7; i > 0; i--) { g.globalAlpha = al * (1 - i * 0.11); efLlama(g, x + c * i * 34 * k, y + s * i * 34 * k, 112 * k * (1 - i * 0.09), game.t * 1.6 + i * 0.37, i); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * al; const R = 120 * k; g.drawImage(cdSoft('255,130,40'), x - R, y - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; const mt = artGet('fx-meteoro'); if (mt) { const s = 66 * k; g.translate(x, y); g.save(); g.rotate(rot * 0.4); g.drawImage(mt, -s, -s, s * 2, s * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.55 + 0.15 * Math.sin(game.t * 17)) * al; g.drawImage(mt, -s, -s, s * 2, s * 2); g.restore(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al; g.drawImage(cdSoft('255,110,20'), -s * 1.1, -s * 1.1, s * 2.2, s * 2.2); if (!low) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.5 * al; const b = dir + (i - 1) * 1.1; efLlama(g, Math.cos(b) * s * 0.62, Math.sin(b) * s * 0.62, s * 0.7, game.t * 2 + i * 0.3, b); } } else efTrozo(g, 80, 340, 108, x, y, k, rot); g.restore();
}
const EF_CHARCO = { acido: ['#7ed321', '150,240,50', '#b6ef4a', '#4c8a12', '#eaffb0'], veneno: ['#8a2fd0', '190,90,255', '#c986ff', '#4a1080', '#f0d8ff'], tinta: ['#15131c', '20,16,40', '#3a3648', '#000000', '#8a86a0'] };
function efCharco(g, x, y, r, t, acid, fa, k, tipo = 'acido') {   // ácido o fuego en el suelo
  if (!acid) { const im = artGet('fx-quemado'); if (im) { g.globalAlpha = 0.8 * fa; g.drawImage(im, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); } g.globalAlpha = 0.3 * fa; g.drawImage(cdSoft('255,120,30'), x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); const n = OPT.fx === 'bajo' ? 4 : 9; for (let i = 0; i < n; i++) { const a = i * 2.4 + k, d = r * 0.8 * Math.sqrt((i + 0.3) / n); g.globalAlpha = 0.95 * fa; efLlama(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.4, t + srnd(i, 2931), a); } return; }
  const [C1, C2, C3, C4, C5] = EF_CHARCO[tipo], W = efHoja('fx-mancha', C1, 384, 384); g.globalAlpha = 0.3 * fa; g.drawImage(cdSoft(C2), x - r * 1.5, y - r * 1.5, r * 3, r * 3); if (W) { g.globalAlpha = 0.9 * fa; for (let i = 0; i < 3; i++) { const q = (Math.floor(k * 9) + i) % 4, s = r * (1.24 - i * 0.24) * (1 + 0.03 * Math.sin(t * 2 + i)); g.save(); g.translate(x, y); g.rotate(k * 6 + i * 2); g.drawImage(W, (q % 2) * 192, (q >> 1) * 192, 192, 192, -s, -s, s * 2, s * 2); g.restore(); } }
  for (let i = 0; i < 8; i++) { const q = t * (0.7 + 0.5 * srnd(i, 2941)) + srnd(i, 2942), f = q % 1, n = Math.floor(q) * 8 + i, a = srnd(n, 2943) * TAU, d = r * 0.68 * Math.sqrt(srnd(n, 2944)), s = (2 + 5 * srnd(n, 2945)) * Math.min(1, f * 1.6), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (f > 0.86) { g.globalAlpha = fa * (1 - f) * 7; g.strokeStyle = C5; g.lineWidth = 1.4; g.beginPath(); g.arc(X, Y, s * (1 + (f - 0.86) * 6), 0, TAU); g.stroke(); continue; } g.globalAlpha = 0.9 * fa; g.fillStyle = C3; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill(); g.fillStyle = C4; g.globalAlpha = 0.35 * fa; g.beginPath(); g.arc(X + s * 0.2, Y + s * 0.25, s * 0.72, 0, TAU); g.fill(); g.globalAlpha = 0.95 * fa; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X - s * 0.35, Y - s * 0.4, s * 0.24, 0, TAU); g.fill(); }
}
function efAvisosCopa(g, cx, cy) {   // los avisos se adivinan también por encima de las copas de los árboles
  if (!FT[curBiome] || !FT[curBiome].copa) return; for (const h of hazards) { const c = h.kind === 'glob' ? '170,235,60' : h.kind === 'mortar' || h.kind === 'shadow' ? '255,70,50' : 0, x = h.x - cx, y = h.y - cy; if (!c || x < -h.r || y < -h.r || x > VW + h.r || y > VH + h.r) continue; const s = h.r * 160 / 152; g.globalAlpha = 0.42; g.save(); g.translate(x, y); g.rotate(game.t * 0.5); g.drawImage(efAviso(c), -s, -s, s * 2, s * 2); g.restore(); } g.globalAlpha = 1;
}
function efPeligro(g, h, x, y, f, top) {
  const K = h.kind, low = OPT.fx === 'bajo', k = srnd(Math.round(h.x * 3 + h.y), 2951);
  if (!top) {
    if (K === 'mortar' || K === 'glob') efPonAviso(g, x, y, h.r, f, K === 'glob' ? '170,235,60' : '255,70,50', game.t * 0.5);
    else if (K === 'shadow') { g.globalAlpha = 0.3 + 0.55 * f; const s = h.r * (0.75 + 0.45 * f); g.drawImage(cdSoft('0,0,0'), x - s * 1.25, y - s * 1.25, s * 2.5, s * 2.5); g.globalAlpha = 1; efPonAviso(g, x, y, h.r, f, '255,70,50', game.t * 0.5); }
    else if (K === 'acid' || K === 'fire') efCharco(g, x, y, h.r, h.t, K === 'acid', Math.min(1, (h.life - h.t) * 1.5, h.t * 5), k);
    else if (K === 'quake') {   // el suelo se levanta en anillo: polvo, cascotes que saltan y losas rotas en el centro
      const R = h.r, M = h.max || R; g.globalAlpha = Math.min(1, (1 - f) * 2.4); efCrater(g, x, y, Math.min(1.1, M / 260) * Math.min(1, h.t * 9), k * TAU); efOnda(g, x, y, Math.max(4, R), f * 0.8, '#e8d4b0', Math.min(1, (1 - f) * 2.4), low); efOnda(g, x, y, Math.max(4, R * 0.94), f * 0.6, '#b89a70', Math.min(1, (1 - f) * 2), true);
      const n = low ? 10 : 26; for (let i = 0; i < n; i++) { const a = i * TAU / n + k, s = EF_PIEDRA[i % 6], j = Math.abs(Math.sin(f * 9 + i * 1.7)) * 16 * (1 - f), X = x + Math.cos(a) * (R - 6 - 10 * srnd(i, 2952)), Y = y + Math.sin(a) * (R - 6 - 10 * srnd(i, 2952)); g.globalAlpha = 0.35 * (1 - f); g.fillStyle = '#000'; g.beginPath(); g.ellipse(X + 3, Y + 4, 8, 5, 0, 0, TAU); g.fill(); g.globalAlpha = Math.min(1, (1 - f) * 2); efTrozo(g, ...s, X, Y - j, 0.3 + 0.3 * srnd(i, 2953) + j * 0.006, i + f * 5); } }
  } else if (K === 'mortar') { const d = 1 - f; efMeteoro(g, x + d * 120, y - d * 420, 0.26 + 0.08 * f, game.t * 7 + k * 6, Math.atan2(-420, 120), 1); }
  else if (K === 'glob') { const X = h.sx + (h.x - h.sx) * f - (h.x - x), Y = h.sy + (h.y - h.sy) * f - (h.y - y), z = Math.sin(f * Math.PI), W = efHoja('fx-mancha', '#8be02a', 384, 384), s = 13 + 8 * z; g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(X, Y, 11 - 4 * z, 7 - 3 * z, 0, 0, TAU); g.fill(); g.globalAlpha = 0.6; g.drawImage(cdSoft('170,255,70'), X - s * 2, Y - z * 220 - s * 2, s * 4, s * 4); g.globalAlpha = 1; if (W) { g.save(); g.translate(X, Y - z * 220); g.rotate(game.t * 6 + k); g.drawImage(W, 0, 0, 192, 192, -s * 1.3, -s * 1.3, s * 2.6, s * 2.6); g.restore(); } g.fillStyle = '#c8f56a'; g.beginPath(); g.arc(X, Y - z * 220, s * 0.62, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X - s * 0.2, Y - z * 220 - s * 0.24, s * 0.17, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}
for (const k of ['fuego', 'energia', 'onda', 'tinta', 'nota', 'hornet', 'halo', 'quemado', 'mancha', 'humo', 'trozos', 'plasma', 'bola', 'tajo', 'armas', 'enseres', 'puno', 'palma', 'brazo', 'mazos', 'mantel', 'placa', 'llama', 'altavoz', 'seda', 'grieta', 'zapato', 'agua', 'aro', 'bulbo', 'meteoro', 'anillo', 'corazon', 'hielo', 'portal', 'yoyo', 'cubo', 'espuma', 'taladro', 'aguila', 'fisura', 'billete', 'cheque', 'panuelo', 'naipes', 'gemas', 'escenario', 'fauces', 'boca', 'impacto', 'sierra', 'cine', 'topo', 'buceo', 'botin', 'iconos', 'lugares', 'bomba', 'hojas', 'tragaperras']) artGet('fx-' + k);   // que estén listas antes del primer golpe
// ---------------------------------------------------------------- chorros, bolas de energía, tajos y armas arrojadizas (fx-plasma, fx-bola y fx-tajo de arte/efectos.py; fx-armas de arte/armas.py)
const EF_ARMA = { dardo: 0, kunai: 1, cuchillo: 2, flecha: 3, arpon: 4, misil: 5, zanahoria: 6, erizo: 7, bomba: 8, estrella: 9, aguja: 10, clavo: 11, hacha: 12, sierra: 13, hueso: 14, tuerca: 15 };
let efUlt = null;   // proyectil que se está dibujando: si lleva pieza o cola propias, Fulgor no le añade la suya (_ef3)
function efArma(g, n, x, y, largo, rot, alto = 1) {   // pieza de `largo` píxeles con su sombra en el suelo; false si la hoja aún no está
  if (!artGet('fx-armas')) return false; if (efUlt) efUlt._ef3 = 1; const i = EF_ARMA[n], k = largo / 108; if (alto && OPT.fx !== 'bajo') { const s = largo * 0.42; g.save(); g.globalAlpha *= 0.34; g.translate(x + 5 * alto, y + 9 * alto); g.rotate(rot); g.scale(1, i > 6 && i !== 10 && i !== 11 && i !== 14 ? 0.9 : 0.42); g.drawImage(cdSoft('0,0,0'), -s, -s, s * 2, s * 2); g.restore(); }
  ftPiece(g, 'fx-armas', 65 + (i % 8) * 130, 65 + (i >> 3) * 130, 130, 130, x, y, k, rot); return true;
}
const EF_CHORRO = { red: '#ff3d2e', ink: '#2f6bff', pink: '#ff5fb4', green: '#3fe06a', gold: '#ffc21f', purple: '#a855ff' };
function efTira(g, im, sy, sh, W, len, H, off, y0 = 0, x0 = 0, fin = 0) {   // tira de plasma que casa consigo misma y corre a lo largo del chorro; `fin`: largo en el que se ensancha
  const P = H * 4; for (let x = -(((off % P) + P) % P); x < len; x += P) { const a = Math.max(0, x), b = Math.min(len, x + P); if (b - a < 0.5) continue; if (a >= fin) { g.drawImage(im, (a - x) / P * W, sy, (b - a) / P * W, sh, x0 + a, y0 - H / 2, b - a + 0.4, H); continue; }
    for (let u = a; u < b;) { const v = Math.min(b, u < fin ? u + Math.max(3, fin / (OPT.fx === 'bajo' ? 14 : 44)) : b), h = u < fin ? H * (0.12 + 0.88 * Math.pow(Math.sin(u / fin * 1.5708), 0.8)) : H; g.drawImage(im, (u - x) / P * W, sy, Math.max(1, (v - u) / P * W), sh, x0 + u, y0 - h / 2, v - u + 0.4, h); u = v; } }
}
function efChorro(g, ox, oy, ang, len, w, al, col, fin = 0) {   // rayo continuo: halo, cuerpo de plasma teñido, corazón blanco, boca y remate
  const T = efHoja('fx-plasma', col, 512, 256), im = artGet('fx-plasma'); if (!T || !im || !(len > 2)) return false; const low = OPT.fx === 'bajo', t = game.t, H = Math.max(7, w * 2.5 * al * (1 + 0.06 * Math.sin(t * 45))), n = im.naturalWidth, q = efHoja('fx-halo', col, 64, 64);
  g.save(); g.translate(ox, oy); g.rotate(ang); g.lineCap = 'butt'; if (q) { g.globalAlpha = 0.5 * Math.min(1, al); const F = Math.min(len, Math.max(fin * 1.7, H * 0.7)), al2 = g.globalAlpha; for (let i = 0; i < 24; i++) { const k = Math.sin((i + 0.5) / 24 * 1.5708), h = H * 1.25 * (0.25 + 0.75 * k); g.globalAlpha = al2 * k; g.drawImage(q, 32, 0, 1, 64, i * F / 24, -h, F / 24, h * 2); } g.globalAlpha = al2; if (len > F) g.drawImage(q, 32, 0, 1, 64, F, -H * 1.25, len - F, H * 2.5); g.drawImage(q, 32, 0, 32, 64, len, -H * 1.25, H * 0.9, H * 2.5); }
  g.globalAlpha = Math.min(1, al * 1.1); efTira(g, T, 0, 128, 512, len, H, -t * 900, 0, 0, fin); g.globalCompositeOperation = 'lighter'; if (!low) { g.globalAlpha = 0.45 * al; efTira(g, T, 0, 128, 512, len, H * 1.32, -t * 1500 - 90, 0, 0, fin); }
  g.globalAlpha = Math.min(1, al); efTira(g, im, n / 4, n / 4, n, len, H * 0.92, -t * 1250, 0, 0, fin); g.restore();
  const b = Math.max(5, w * (fin ? 0.4 : 0.85)) * al; efBola(g, ox, oy, b, col, Math.min(1, al), t * 2); const X = ox + Math.cos(ang) * len, Y = oy + Math.sin(ang) * len; efBola(g, X, Y, Math.max(6, w * 1.05) * al, col, 0.9 * Math.min(1, al), -t * 3);
  if (!low) for (let i = 0; i < 2; i++) { const u = (t * 3.2 + i * 0.5) % 1; efOnda(g, X, Y, w * (0.8 + 1.7 * u), u, col, (1 - u) * 0.8 * al, true); } g.globalAlpha = 1; return true;
}
function efBola(g, x, y, r, col, al = 1, rot = 0, sd = 0) {   // esfera de energía que hierve por dentro
  const T = efHoja('fx-bola', col, 512, 256), im = artGet('fx-bola'); if (!T || !im) return false; const k = Math.floor(game.t * 15 + sd * 8) & 7, s = r * 1.3, n = im.naturalWidth / 4, q = efHoja('fx-halo', col, 64, 64), h = r * 2.7; g.save(); g.translate(x, y); if (q) { g.globalAlpha = al * 0.6; g.drawImage(q, -h, -h, h * 2, h * 2); }
  g.rotate(rot); g.globalAlpha = al; g.drawImage(T, (k & 3) * 128, (k >> 2) * 128, 128, 128, -s, -s, s * 2, s * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.9; g.drawImage(im, (k & 3) * n, (2 + (k >> 2)) * n, n, n, -s, -s, s * 2, s * 2); g.restore(); return true;
}
function efProy(g, b, x, y, a, r, col, cola = 1) {   // bola de energía en vuelo, con cola de plasma detrás
  const T = efHoja('fx-plasma', col, 512, 256); if (!T) return false; b._ef3 = 2; if (b._efk === undefined) b._efk = srnd(Math.round(b.x * 3 + b.y * 5), 2901);
  if (cola && OPT.fx !== 'bajo') { const L = r * 4.2 * cola, P = r * 9, o = (((game.t * 700 + b._efk * 400) % P) + P) % P; g.save(); g.translate(x, y); g.rotate(a + Math.PI); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const u = i / 6, h = r * 2.5 * (1 - u * 0.85), sx = ((o + u * L) % P) / P * 440; g.globalAlpha = 0.85 * (1 - u) * (1 - u * 0.3); g.drawImage(T, sx, 0, 72, 128, u * L, -h / 2, L / 6 + 0.5, h); } g.restore(); }
  return efBola(g, x, y, r, col, 1, game.t * 5 + b._efk * 6, b._efk);
}
// la estela de cada disparo depende de qué vuela: un objeto deja aire movido, una bala una línea caliente, el agua gotas, el fuego lenguas y el ki anillos
const EF_COLA = { bala: 'bala', tracer: 'bala' };
for (const [f, L] of [['solido', 'hqball rlcard card knife kunai bone boomerang bottle carrot hammer spear syringe sqring tdisc sball salt mbcash gem dmdart dmspike maring spike dart geshur pshield'], ['agua', 'tear bubble paint ink goo aawater'], ['fuego', 'bkblast fireball gfire missile aafire'], ['ki', 'ki pcki']]) for (const k of L.split(' ')) EF_COLA[k] = f;
function efCola(g, b, x, y, a) {
  const f = EF_COLA[b.style || 'bala']; if (!f || OPT.fx === 'bajo' || !b.color) return; b._ef3 = 3; if (b._efk === undefined) b._efk = srnd(Math.round(b.x * 3 + b.y * 5), 2901);
  const t = game.t, r = Math.min(22, Math.max(3, b.r || 4)), c = b.color, k0 = Math.floor(b._efk * 99), cono = (L, w, col, al) => { const G = g.createLinearGradient(0, 0, -L, 0); G.addColorStop(0, col); G.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = al; g.fillStyle = G; g.beginPath(); g.moveTo(w * 0.5, 0); g.quadraticCurveTo(0, -w, -w, -w * 0.8); g.lineTo(-L, 0); g.lineTo(-w, w * 0.8); g.quadraticCurveTo(0, w, w * 0.5, 0); g.fill(); };
  g.save(); g.translate(x, y); g.rotate(a);
  if (f === 'solido') { cono(r * 6.5, r * 0.85, '#ffffff', 0.26); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const u = (t * 5 + i / 3 + b._efk) % 1, s = (i - 1) * r * 0.95; g.globalAlpha = 0.4 * (1 - u) * Math.min(1, u * 5); g.fillRect(-r * (1.5 + u * 5) - r * 1.8, s - 0.6, r * 1.8 * (1 - u * 0.5), 1.2); } }
  else if (f === 'bala') { g.globalCompositeOperation = 'lighter'; cono(r * 13, r * 0.95, c, 0.75); cono(r * 9, r * 0.42, '#fff6dc', 0.95); g.globalAlpha = 0.5; g.drawImage(efHoja('fx-halo', efTono(c), 64, 64) || rkGlowSpr('255,220,150'), -r * 2.4, -r * 2.4, r * 4.8, r * 4.8); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#d8d2c8'; for (let i = 0; i < 4; i++) { const u = (i + (t * 6) % 1) / 4; g.globalAlpha = 0.13 * (1 - u); g.beginPath(); g.arc(-r * (7 + u * 11), Math.sin(u * 5 + k0) * r * 0.5 * u, r * (0.5 + u * 0.7), 0, TAU); g.fill(); } }
  else if (f === 'agua') for (let i = 0; i < 7; i++) { const u = (t * 2.6 + i / 7 + b._efk) % 1, s = srnd(i + k0, 3401) - 0.5, q = r * (0.5 - 0.36 * u) * (0.6 + 0.7 * srnd(i + k0, 3402)), X = -r * (1.1 + u * 5.5), Y = s * r * (0.7 + u * 2.2); g.globalAlpha = 0.85 * (1 - u * u); g.fillStyle = c; g.beginPath(); g.moveTo(X - q * 2.1, Y); g.quadraticCurveTo(X - q * 0.3, Y - q, X + q * 0.4, Y - q * 0.8); g.arc(X + q * 0.2, Y, q, -1.2, 1.2); g.quadraticCurveTo(X - q * 0.3, Y + q, X - q * 2.1, Y); g.fill(); g.fillStyle = '#fff'; g.globalAlpha *= 0.7; g.beginPath(); g.arc(X + q * 0.3, Y - q * 0.3, q * 0.28, 0, TAU); g.fill(); }
  else if (f === 'fuego') { g.globalCompositeOperation = 'lighter'; for (const [w, L, col, al] of [[1.25, 7, '#d8381a', 0.5], [0.95, 5.6, '#ff8a1e', 0.75], [0.5, 4, '#ffe7a0', 0.95]]) for (let i = 0; i < 3; i++) { const s = i - 1, P = []; for (let j = 0; j <= 7; j++) { const u = j / 7; P.push([-u * r * L * (i === 1 ? 1 : 0.72), s * r * 0.42 * (1 + u) + Math.sin(u * 7 - t * 26 + i * 2 + k0) * r * 0.42 * u]); } g.globalAlpha = al; g.fillStyle = col; g.fill(efTrazo(P, r * 1.7 * w, i + k0)); } g.fillStyle = '#ffd27a'; for (let i = 0; i < 6; i++) { const u = (t * 2.2 + i / 6 + b._efk) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.arc(-r * (2 + u * 9), (srnd(i + k0, 3403) - 0.5) * r * (1 + 4 * u), 1.6 * (1 - u) + 0.4, 0, TAU); g.fill(); } }
  else { g.globalCompositeOperation = 'lighter'; cono(r * 5.5, r * 1.05, c, 0.6); cono(r * 3.6, r * 0.5, '#ffffff', 0.7); g.fillStyle = c; for (let i = 0; i < 3; i++) { const u = (t * 2.8 + i / 3 + b._efk) % 1, X = -r * (0.6 + u * 6), A = r * (0.34 + u * 0.3), B = r * (1.15 + u * 0.9), e = 1 - 0.32 * (1 - u); g.globalAlpha = 0.75 * (1 - u) * Math.min(1, u * 6); g.beginPath(); g.ellipse(X, 0, A, B, 0, 0, TAU); g.ellipse(X - r * 0.1, 0, A * e, B * (0.9 + 0.06 * u), 0, 0, TAU, true); g.fill('evenodd'); } }
  g.restore();
}
const EF_ARCO = [40, 80, 120, 165, 215, 280, 350].map(v => v * Math.PI / 180);
function efTajo(g, x, y, R, cur, barrido, dir, f, col, al = 1) {   // estela del arma: el filo va en `cur` y la cola se deshace detrás
  const T = efHoja('fx-tajo', col, 512, 896), im = artGet('fx-tajo'); if (!T || !im) return false; let i = 0; while (i < 6 && EF_ARCO[i] < barrido * 0.88) i++; const j = f < 0.42 ? 0 : Math.min(3, 1 + Math.floor((f - 0.42) / 0.2)), s = R / 0.955, n = im.naturalWidth / 4;
  g.save(); g.translate(x, y); g.rotate(cur); g.scale(1, dir < 0 ? -1 : 1); g.globalAlpha = al; g.drawImage(T, j * 128, i * 128, 128, 128, -s, -s, s * 2, s * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.95; g.drawImage(im, j * n, (i + 7) * n, n, n, -s, -s, s * 2, s * 2); if (OPT.fx !== 'bajo') { g.globalAlpha = al * 0.4; g.drawImage(T, j * 128, i * 128, 128, 128, -s * 1.03, -s * 1.03, s * 2.06, s * 2.06); } g.restore(); return true;
}
function efZarpa(g, x, y, r, a0, a1, w, col, al, luz = '#ffffff') {   // arañazo: media luna que se afila en las dos puntas
  const N = 14, p = new Path2D(), q = new Path2D(); for (const [P, k] of [[p, 1], [q, 0.45]]) { for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + (a1 - a0) * u, h = r + w * k * Math.sin(Math.PI * Math.pow(u, 0.8)); P[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * h, y + Math.sin(a) * h); } for (let i = N; i >= 0; i--) { const u = i / N, a = a0 + (a1 - a0) * u, h = r - w * k * 0.7 * Math.sin(Math.PI * Math.pow(u, 0.8)); P.lineTo(x + Math.cos(a) * h, y + Math.sin(a) * h); } P.closePath(); }
  g.save(); g.lineJoin = 'round'; g.globalAlpha = al * 0.35; g.strokeStyle = col; g.lineWidth = w * 1.6; g.stroke(p); g.globalAlpha = al; g.fillStyle = col; g.fill(p); g.fillStyle = luz; g.fill(q); g.restore();
}
function efLuna(g, x, y, a, r, col, esp = 1, al = 1) {   // onda cortante en vuelo: filo blanco, cuerpo de color y vetas que se quedan atrás
  if (efUlt) efUlt._ef3 = 2; const t = game.t; g.save(); g.translate(x, y); g.rotate(a); const s = 1.2, X = Math.cos(s) * r, Y = Math.sin(s) * r, G = g.createRadialGradient(0, 0, r * (0.72 - 0.3 * esp), 0, 0, r); G.addColorStop(0, col + '18'); G.addColorStop(0.5, col + '88'); G.addColorStop(0.86, col); G.addColorStop(1, '#ffffff'); const q = efHoja('fx-halo', col, 64, 64); if (q) { g.globalAlpha = al * 0.55; g.drawImage(q, r * 0.35 - r * 1.1, -r * 1.5, r * 2.2, r * 3); }
  if (OPT.fx !== 'bajo') { g.lineCap = 'round'; g.strokeStyle = col; for (let i = 0; i < 7; i++) { const b = (i - 3) * 0.33, u = (t * 4 + srnd(i, 2911)) % 1, l = r * (0.5 + 0.9 * srnd(i, 2912)); g.globalAlpha = al * 0.6 * (1 - u); g.lineWidth = 1 + 1.6 * srnd(i, 2913); const px = Math.cos(b) * r * (0.75 - u * 0.4), py = Math.sin(b) * r; g.beginPath(); g.moveTo(px, py); g.lineTo(px - l, py * 0.94); g.stroke(); } }
  g.globalAlpha = al; g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, -s, s); g.quadraticCurveTo(r * (1.12 - 0.42 * esp), 0, X, -Y); g.closePath(); g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffffff'; g.globalAlpha = al * 0.9; g.lineWidth = Math.max(1.2, r * 0.07); g.beginPath(); g.arc(0, 0, r * 0.985, -s * 0.86, s * 0.86); g.stroke(); g.restore(); g.globalAlpha = 1;
}
// ---------------------------------------------------------------- objetos modelados (arte/enseres.py) y volúmenes de las zonas
const EF_ENSER = { barricada: 0, mina: 3, tnt: 4, yunque: 5, bomba: 6, trampa: 7, trampaAb: 8, tripode: 9, torreta: 10, disp: 13, tele: 14, robot: 15, bloque: 16, artefacto: 21, cereza: 22, huevo: 23, calabaza: 24 };
function efEnser(g, n, x, y, largo, rot = 0, sombra = 1) {   // objeto de `largo` píxeles (la celda entera mide 130); false si la hoja aún no está
  if (!artGet('fx-enseres')) return false; const i = typeof n === 'number' ? n : EF_ENSER[n], k = largo / 116; if (sombra && OPT.fx !== 'bajo') { const s = largo * 0.62; g.save(); g.globalAlpha *= 0.42; g.drawImage(cdSoft('0,0,0'), x - s + 4 * sombra, y - s * 0.86 + 7 * sombra, s * 2, s * 1.8); g.restore(); }
  ftPiece(g, 'fx-enseres', 65 + (i % 8) * 130, 65 + (i >> 3) * 130, 130, 130, x, y, k, rot); return true;
}
function efBarricada(g, x1, y1, x2, y2) {   // parapeto de sacos, tablones y estacas, por tramos
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.max(1, Math.round(L / 46)), k = L / n / 98; if (!artGet('fx-enseres')) return false;
  if (OPT.fx !== 'bajo') { const a0 = g.globalAlpha, q = cdSoft('0,0,0'); g.globalAlpha = a0 * 0.3; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; g.drawImage(q, x1 + (x2 - x1) * u - 38, y1 + (y2 - y1) * u - 30, 84, 80); } g.globalAlpha = a0; }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; ftPiece(g, 'fx-enseres', 65 + (i * 2 + Math.round(x1)) % 3 * 130, 65, 130, 130, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, k * 1.04, a); } return true;
}
const efRgb = new Map(); function efRGB(c) { let v = efRgb.get(c); if (v) return v; const g = ftTest; g.fillStyle = '#ffffff'; g.fillStyle = c; const s = g.fillStyle; v = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)).join(',') : s.match(/[\d.]+/g).slice(0, 3).join(','); efRgb.set(c, v); if (efRgb.size > 300) efRgb.clear(); return v; }
function efAura(g, x, y, r, col, al, t, sd = 0) {   // zona de poder en el suelo: por dentro casi nada, borde encendido que respira, vetas de luz que giran y motas que suben
  const c = efRGB(col), G = g.createRadialGradient(x, y, r * 0.2, x, y, r), low = OPT.fx === 'bajo'; G.addColorStop(0, `rgba(${c},0.05)`); G.addColorStop(0.7, `rgba(${c},0.12)`); G.addColorStop(0.94, `rgba(${c},0.42)`); G.addColorStop(1, `rgba(${c},0)`);
  g.save(); g.globalAlpha = al; g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${c})`; g.lineCap = 'round';
  for (let i = 0; i < (low ? 2 : 5); i++) { const a = t * (i % 2 ? -0.7 : 0.9) + i * 1.9 + sd, w = 0.5 + 0.35 * Math.sin(t * 1.7 + i * 2); for (const [lw, o] of low ? [[2, 0.7]] : [[9, 0.12], [4, 0.3], [1.6, 0.9]]) { g.globalAlpha = al * o; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r * (0.965 - 0.02 * (i % 3)), a, a + w); g.stroke(); } }
  if (!low) for (let i = 0; i < 12; i++) { const u = (t * (0.35 + 0.3 * srnd(i, 2951)) + srnd(i, 2952)) % 1, a = srnd(i, 2953) * TAU + sd, d = r * 0.9 * Math.sqrt(srnd(i, 2954)), s = 2 + 3 * srnd(i, 2955); g.globalAlpha = al * 0.9 * Math.sin(Math.PI * u); g.drawImage(cdSoft(c), x + Math.cos(a) * d - s * 2, y + Math.sin(a) * d - u * 34 - s * 2, s * 4, s * 4); }
  g.restore();
}
function efBurbuja(g, x, y, r, col, al, t) {   // cúpula de energía: transparente por dentro, canto grueso y reflejos que se deslizan
  const c = efRGB(col), G = g.createRadialGradient(x, y, r * 0.55, x, y, r); G.addColorStop(0, `rgba(${c},0.03)`); G.addColorStop(0.72, `rgba(${c},0.13)`); G.addColorStop(0.95, `rgba(${c},0.55)`); G.addColorStop(1, `rgba(${c},0.12)`); g.save(); g.globalAlpha = al; g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const q = g.createLinearGradient(x - r, y - r, x + r * 0.2, y); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.globalAlpha = al * Math.min(1, 90 / r); g.lineWidth = clamp(r * 0.07, 3, 8); g.beginPath(); g.arc(x, y, r * 0.87, Math.PI * 0.98 + 0.05 * Math.sin(t), Math.PI * 1.46); g.stroke(); g.lineWidth = Math.max(2, r * 0.03); g.beginPath(); g.arc(x, y, r * 0.88, Math.PI * 1.53, Math.PI * 1.6); g.stroke();
  g.strokeStyle = `rgb(${c})`; for (let i = 0; i < 4; i++) { const a = t * (i % 2 ? 0.8 : -0.6) + i * 1.7; g.globalAlpha = al * 0.55; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 0.97, r * (0.5 + 0.44 * Math.abs(Math.sin(t * 0.5 + i))), a, 0, 1.3); g.stroke(); } g.restore();
}
function efTornado(g, x, y, r, t, al) {   // tornado visto desde arriba: polvo que gira por capas, vetas de viento y astillas arrastradas
  const A = efHoja('fx-humo', '#8f8570', 512, 256), B = efHoja('fx-humo', '#d8cfb8', 512, 256); if (!A || !B) return false; const low = OPT.fx === 'bajo'; g.save(); g.globalAlpha = al * 0.5; g.drawImage(cdSoft('0,0,0'), x - r * 1.1, y - r, r * 2.2, r * 2.2);
  for (let j = 5; j >= 0; j--) { const R = r * (0.12 + 0.155 * j), n = (low ? 3 : 5) + j * (low ? 1 : 2), v = 6.4 - j * 0.75, wx = Math.sin(t * 2 + j * 0.6) * r * 0.05, wy = Math.cos(t * 1.7 + j * 0.6) * r * 0.05; for (let i = 0; i < n; i++) { const a = i * TAU / n + t * v + j, s = r * (0.17 + 0.035 * j) * (1 + 0.15 * Math.sin(i * 3 + t * 3)); g.globalAlpha = al * (0.5 - 0.045 * j); efCuadro(g, (i + j) % 2 ? A : B, 128, i % 3, x + wx + Math.cos(a) * R, y + wy + Math.sin(a) * R, s, a + 1.4); } }
  for (let j = 0; j < (low ? 2 : 5); j++) efTajo(g, x, y, r * (0.34 + 0.16 * j), t * (8 - j) + j * 2.1, 4.4, 1, 0.2, '#e9e2cf', al * 0.5);
  if (!low) for (let i = 0; i < 11; i++) { const a = t * (3 + 2 * srnd(i, 2961)) + i * 1.9, d = r * (0.4 + 0.55 * srnd(i, 2962)); g.globalAlpha = al; if (i % 3) efTrozo(g, 740 + (i % 5) * 62, 440, 62, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.42, a * 2); else { const q = EF_PIEDRA[i % 6]; efTrozo(g, q[0], q[1], q[2], x + Math.cos(a) * d, y + Math.sin(a) * d, 0.32, a * 2); } }
  g.globalAlpha = al * 0.55; g.drawImage(cdSoft('40,32,24'), x - r * 0.16, y - r * 0.16, r * 0.32, r * 0.32); g.restore(); return true;
}

// las losas que se levantan son del suelo de cada mapa: [multiplica, aclara]
const EF_TIERRA = { base: ['#cfa678', '#080402'], bosque: ['#cfa678', '#080402'], claro: ['#cfa678', '#080402'], camping: ['#cfa678', '#080402'], ooo: ['#cfa678', '#080402'], reino: ['#dcb27a', '#0c0702'], jurasico: ['#c08e60', '#060200'], tren: ['#b98d62', '#040200'], desierto: ['#f2b672', '#2c1806'], coliseo: ['#f0c78e', '#22160a'], sanctum: ['#dccaa6', '#0c0a06'], pantano: ['#9d9870', '#020402'], nieve: ['#d4e6ff', '#3e5068'], cementerio: ['#a498cc', '#06040e'], cristal: ['#a286ea', '#140a30'], agencia: ['#ebe6dc', '#1e1e1c'], super: ['#e8e8ee', '#222226'], nave: ['#9db0d0', '#0a1224'], estrella: ['#9db0d0', '#0a1224'], barco: ['#c08a54', '#060200'], shibuya: ['#9ea3b2', '#000000'], namek: ['#a4d29c', '#04160a'] };
const efTi = new Map();
function efTierra(name) {
  const im = artGet(name); if (!im) return null; const b = game.mode === 'base' ? 'base' : curBiome, T = EF_TIERRA[b]; if (!T || OPT.fx === 'bajo') return im; const k = name + b; let c = efTi.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = Math.min(1024, im.naturalWidth); c.height = Math.round(im.naturalHeight * c.width / im.naturalWidth); const g = c.getContext('2d'), p = () => g.drawImage(im, 0, 0, c.width, c.height); p(); for (const [m, q] of [['multiply', T[0]], ['screen', T[1]]]) { g.globalCompositeOperation = m; g.globalAlpha = name === 'fx-fisura' && m === 'multiply' ? 0.4 : 1; g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; p();
  if (efTi.size > 7) efTi.delete(efTi.keys().next().value); efTi.set(k, c); return c;
}
function efGrieta(g, x, y, R, al, rot = 0, nace = 1) {   // suelo reventado: R es hasta donde llegan las grietas; las losas ocupan el 60 %
  const im = efTierra('fx-grieta'); if (!im) return false; const s = R * 1.05 * (nace < 1 ? 0.72 + 0.28 * rkBack(nace) : 1); g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(rot); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); return true;
}
function efPintura(g, x, y, r, col, seed, al, nace) {   // salpicón de pintura con cuerpo: dos manchas giradas, sombra en el borde y brillos húmedos
  const W = efHoja('fx-mancha', col, 384, 384); if (!W) return false; const N = efHoja('fx-mancha', '#06121a', 384, 384), z = nace < 1 ? 0.45 + 0.55 * rkBack(nace) : 1, k = Math.floor(Math.abs(seed) * 7); g.save(); g.translate(x, y);
  for (const [i, s0, d] of [[0, 1.5, 1], [0, 1.5, 0], [1, 1.22, 0], [2, 0.92, 0]]) { const q = (k + i) % 4, s = r * s0 * z; g.save(); if (d) g.translate(2, 4); g.rotate(seed * 3 + i * 2.1); g.globalAlpha = al * (d ? 0.35 : 1); g.drawImage(d ? N : W, (q % 2) * 192, (q >> 1) * 192, 192, 192, -s, -s, s * 2, s * 2); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.5; for (let i = 0; i < 3; i++) { const a = -2.3 + i * 0.5, d = r * (0.34 + 0.14 * srnd(k + i, 77)); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + 1.57); g.drawImage(cdSoft('255,255,255'), -r * 0.16, -r * 0.05, r * 0.32, r * 0.1); g.restore(); }
  g.restore(); return true;
}

function efAgua(g, x, y, R, al, t, k = 1) {   // anillo de agua de radio R que gira: dos capas a distinta velocidad para que la corriente no se repita
  const im = artGet('fx-agua'); if (!im) return false; const s = R / 0.76 * (1 + 0.012 * Math.sin(t * 5)); g.save(); g.translate(x, y); g.globalAlpha = al * 0.3; g.drawImage(efHoja('fx-agua', '#04141f', 512, 512), -s + 3, -s + 6, s * 2, s * 2);
  g.save(); g.rotate(t * 2.1 * k); g.globalAlpha = al; g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); if (OPT.fx !== 'bajo') { g.rotate(2 + t * 3.4 * k); g.globalAlpha = al * 0.55; const q = s * 0.97; g.drawImage(im, -q, -q, q * 2, q * 2); } g.restore(); return true;
}

function efPiedra(g, x, y, s, seed, rot, al = 1) {   // canto rodado modelado de radio s, con su sombra
  if (!artGet(EF_TZ)) return false; const X = [198, 271, 340, 478][Math.abs(Math.floor(seed)) & 3], k = s / 20; g.save(); g.globalAlpha = al * 0.4; g.drawImage(cdSoft('0,0,0'), x - s * 1.1, y - s * 0.8, s * 2.7, s * 2.6); g.globalAlpha = al; efTrozo(g, X, 320, 62, x, y, k, rot); g.restore(); return true;
}

function efAro(g, x, y, R, al, t, giro = 1) {   // aro de fuego de radio R: funde los cuatro momentos de la hoja mientras gira
  const im = artGet('fx-aro'); if (!im) return false; const n = im.naturalWidth / 2, s = R / 0.70, f = t * 11, a = Math.floor(f) & 3, b = (a + 1) & 3, m = f % 1, low = OPT.fx === 'bajo'; g.save(); g.translate(x, y); if (giro < 0) g.scale(1, -1); g.rotate(t * 1.7);
  const pon = (k, o, q, z) => { g.save(); g.rotate(z); g.globalAlpha = al * o; g.drawImage(im, (k & 1) * n, (k >> 1) * n, n, n, -s * q, -s * q, s * 2 * q, s * 2 * q); g.restore(); };
  pon(a, 1, 1, 0); if (!low) { pon(b, m, 1, 0.12); g.globalCompositeOperation = 'lighter'; pon((a + 2) & 3, 0.4, 1.05, 2.3 - t * 0.6); g.globalAlpha = al * 0.22; const h = R * 1.45; g.drawImage(cdSoft('255,120,30'), -h, -h, h * 2, h * 2); } g.restore(); return true;
}
function psyDomo(g, Q, x, y, R) {   // desborde psíquico: cúpula que hierve, pulsos que salen del centro, arcos que lamen el canto y piedras arrancadas del suelo que flotan
  const t = game.t, low = OPT.fx === 'bajo', a0 = Math.min(1, Q.overflow * 2); efBurbuja(g, x, y, R, '#c26bff', 0.8 * a0, t);
  for (let i = 0; i < (low ? 1 : 3); i++) { const u = (t * 0.55 + i / 3) % 1; efOnda(g, x, y, R * (0.15 + 0.85 * u), 0.15 + u * 0.7, i % 2 ? '#8f5bff' : '#ff8bf0', 0.6 * a0 * Math.sin(Math.PI * u), true); }
  if (low) return; g.save(); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 9; i++) { const u = (t * 0.45 + srnd(i, 2971)) % 1, k = Math.floor(t * 0.45 + srnd(i, 2971)), a = srnd(i + k * 13, 2972) * TAU + t * 0.5, d = R * (0.35 + 0.55 * srnd(i + k * 13, 2973)), h = 46 * u, s = (7 + 8 * srnd(i, 2974)) * Math.min(1, u * 6, (1 - u) * 4), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g.globalAlpha = 0.35 * a0; g.drawImage(cdSoft('10,4,24'), X + h * 0.35 - s, Y + h * 0.5 - s * 0.8, s * 2, s * 1.6); g.globalAlpha = a0; efPiedra(g, X, Y - h * 0.4, s * (1 + u * 0.35), i, t * (i % 2 ? 1.4 : -1.1) + i); }
  g.globalCompositeOperation = 'lighter'; const sd = Math.floor(t * 14);
  for (let i = 0; i < 5; i++) { if (srnd(i + sd * 7, 2975) < 0.35) continue; const a = srnd(i + (sd >> 2) * 5, 2976) * TAU, w = 0.35 + 0.5 * srnd(i, 2977); for (const [lw, o, c] of [[7, 0.16, '#b45cff'], [2.6, 0.6, '#e2a4ff'], [1, 1, '#fff']]) { g.globalAlpha = o * a0; g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); for (let j = 0; j <= 9; j++) { const b = a + w * j / 9, r = R * (0.95 + 0.09 * (srnd(j + i * 17 + sd * 31, 2978) - 0.5)); j ? g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r) : g.moveTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } g.stroke(); } }
  g.restore();
}
function efTrazo(pts, w, sd = 0, dx = 0, dy = 0) {   // contorno de una rotura: nace ancha, se afila y lleva los labios desiguales
  const n = pts.length, A = [], B = []; for (let i = 0; i < n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, u = i / (n - 1), k = w * 0.5 * Math.pow(1 - u, 0.7) * (0.65 + 0.7 * srnd(sd + i, 3021)), h = w * 0.5 * Math.pow(1 - u, 0.7) * (0.65 + 0.7 * srnd(sd + i, 3022)); A.push([pts[i][0] + nx * k + dx, pts[i][1] + ny * k + dy]); B.push([pts[i][0] - nx * h + dx, pts[i][1] - ny * h + dy]); }
  const P = new Path2D(); A.forEach((p, i) => i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1])); for (let i = n - 1; i >= 0; i--) P.lineTo(B[i][0], B[i][1]); P.closePath(); return P;
}
const efCurva = (pts, paso) => {   // la misma línea con los codos redondeados y puntos cada `paso` píxeles
  const o = [], n = pts.length - 1; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)], m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso)); for (let j = 0; j < m; j++) { const u = j / m, u2 = u * u, u3 = u2 * u; o.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3))); } } o.push(pts[n]); return o; };
function efFalla(g, pts, w, al, sd) {   // suelo rajado de verdad (fx-fisura, arte/enseres.py): la franja modelada se dobla siguiendo la línea y se afila hacia la punta
  const im = efTierra('fx-fisura'); if (!im) return false; const K = (im.naturalWidth || im.width) / 1024, P = efCurva(pts, Math.max(7, w * 0.8)), n = P.length - 1, oy = (Math.abs(sd) % 2) * 128; let s = srnd(sd, 3027) * 500, L = 0, T = 0; for (let i = 0; i < n; i++) T += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (T < 6) return true;
  for (let i = 0; i < n; i++) { const [x, y] = P[i], dx = P[i + 1][0] - x, dy = P[i + 1][1] - y, l = Math.hypot(dx, dy) || 0.01, f = (L + l / 2) / T, k = Math.min(1, 0.45 + f * 5) * Math.pow(1 - f, 0.62), z = w * 5.2 / 128, h = 128 * z * k, sw = Math.min(120, l / z); if (s + sw + 4 > 1024) s = 0; g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.globalAlpha = al; g.drawImage(im, s * K, oy * K, (sw + 2) * K, 128 * K, 0, -h / 2, l + 2 * z, h); g.restore(); s += sw; L += l; }
  return true;
}
function efFisura(g, pts, w, al, sd = 0, hot, heat = 0) {   // grieta del suelo: labio iluminado, hueco oscuro y, si arde, luz en el fondo
  g.save(); const mod = OPT.fx !== 'bajo' && w > 4 && efFalla(g, pts, w, al, sd); if (!mod) { g.globalAlpha = al * 0.55; g.fillStyle = '#d9c3a0'; g.fill(efTrazo(pts, w * 1.25, sd, 1.4, 1.9)); g.globalAlpha = al; g.fillStyle = '#17100c'; g.fill(efTrazo(pts, w, sd)); } else { g.globalAlpha = al; g.fillStyle = '#17100c'; }
  if (OPT.fx !== 'bajo' && !mod) for (let i = 2; i < pts.length - 2; i += 3) if (srnd(sd + i, 3023) < 0.6) { const p = pts[i], a = Math.atan2(pts[i + 1][1] - p[1], pts[i + 1][0] - p[0]) + (srnd(sd + i, 3024) < 0.5 ? 0.9 : -0.9), l = w * (2 + 3 * srnd(sd + i, 3025)); g.fill(efTrazo([p, [p[0] + Math.cos(a) * l * 0.5, p[1] + Math.sin(a) * l * 0.5], [p[0] + Math.cos(a + 0.4) * l, p[1] + Math.sin(a + 0.4) * l]], w * 0.5, sd + i)); }
  if (heat > 0 && hot) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${hot},.16)`; g.lineJoin = g.lineCap = 'round'; g.lineWidth = w * 2.6; g.globalAlpha = al * heat; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); const cur = mod ? efCurva(pts, Math.max(7, w * 0.8)) : pts; g.fillStyle = `rgb(${hot})`; g.globalAlpha = al * Math.min(1, heat * 1.7); g.fill(efTrazo(cur, w * (mod ? 0.2 + 0.36 * heat : 0.62), sd + 5)); g.fillStyle = '#fff1c0'; g.globalAlpha = al * Math.min(1, heat * 1.3); g.fill(efTrazo(cur, w * (mod ? 0.08 + 0.2 * heat : 0.26), sd + 9)); }
  g.restore();
}
const efQuiebra = (pts, sd, k = 0.16) => { const o = [pts[0]]; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], j = (srnd(sd + i, 3026) - 0.5) * 2 * k; o.push([(p[0] + q[0]) / 2 - (q[1] - p[1]) * j, (p[1] + q[1]) / 2 + (q[0] - p[0]) * j], q); } return o; };   // un punto más, desviado, en cada tramo
const efPan = []; const efPantalla = fn => { efPan.push(fn); };   // un cartel a pantalla completa no puede quedar tapado por la copa de un árbol: se guarda y se pinta al final
function efPantallas(g) { for (const fn of efPan.splice(0)) { g.save(); fn(g); g.restore(); } }
function efSorbo(g, x, y, R, t, a, arco, rgb) {   // aire que se traga una boca: vetas de viento y volutas que caen en espiral hacia (x, y); con arco < vuelta es un embudo hacia `a`
  const W = efHoja('fx-humo', '#ffe3f2', 512, 256); if (!W) return false; const full = arco > 6, low = OPT.fx === 'bajo', n = low ? 10 : full ? 34 : 20; g.save();
  if (full) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28; const q = R * 1.1; g.globalAlpha = rgb ? 0.12 : 0.28; g.drawImage(cdSoft(rgb || '255,150,205'), x - q, y - q, q * 2, q * 2); for (let j = 0; j < (low ? 2 : 5); j++) { const f = 1 - (t * 0.9 + j / 5) % 1; efTajo(g, x, y, R * (0.12 + 0.88 * f), t * 5 + j * 2.4 + (1 - f) * 5, 2.4, 1, 0.1, rgb ? (j % 2 ? '#bff3ff' : '#6fd6f5') : j % 2 ? '#ffd9ec' : '#ff9ccb', 0.2 * Math.min(1, (1 - f) * 4, f * 5)); } g.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < n; i++) { const q = t * (0.9 + 0.5 * srnd(i, 3061)) + srnd(i, 3062), f = 1 - q % 1, b = full ? srnd(i + Math.floor(q) * 31, 3063) * TAU + (1 - f) * 3.6 : a + (srnd(i + Math.floor(q) * 31, 3063) - 0.5) * arco * (0.35 + 0.65 * f), d = 14 + (R - 14) * f * f, s = (8 + 20 * srnd(i, 3064)) * (0.35 + 0.65 * f); g.globalAlpha = 0.6 * Math.min(1, (1 - f) * 5, f * 6); efCuadro(g, W, 128, i % 8, x + Math.cos(b) * d, y + Math.sin(b) * d, s, b + t * 3); }
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < (low ? 6 : 16); i++) { const q = t * 1.7 + srnd(i, 3065), f = 1 - q % 1, b = full ? srnd(i + Math.floor(q) * 17, 3066) * TAU + (1 - f) * 2.2 : a + (srnd(i + Math.floor(q) * 17, 3066) - 0.5) * arco * f, d = 12 + R * f, L = 12 + 30 * f, X = x + Math.cos(b) * d, Y = y + Math.sin(b) * d, c = b + (full ? 0.55 : 0); g.fillStyle = '#fff3fa'; g.globalAlpha = 0.55 * Math.min(1, (1 - f) * 5); g.fill(efTrazo([[X, Y], [X + Math.cos(c) * L * 0.5, Y + Math.sin(c) * L * 0.5], [X + Math.cos(c - 0.12) * L, Y + Math.sin(c - 0.12) * L]], 3, i)); }
  g.restore(); return true;
}
function efEstrella(g, x, y, R, rot, rgb, al) {   // estrella de cinco puntas proyectada con luz: vacía por dentro y con el borde difuminado
  const G = g.createRadialGradient(x, y, R * 0.2, x, y, R); G.addColorStop(0, `rgba(${rgb},.05)`); G.addColorStop(0.7, `rgba(${rgb},.22)`); G.addColorStop(1, `rgba(${rgb},.42)`); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.fillStyle = G; g.lineJoin = 'round'; gmStar(g, x, y, R, R * 0.42, rot); g.fill(); g.strokeStyle = `rgba(${rgb},.10)`; for (const w of [26, 14, 6]) { g.lineWidth = w; g.stroke(); } g.restore();
}
function efFuria(g, x, y, r, t, al) {   // rabia: suelo agrietado al rojo, llamas de sangre que lamen el cuerpo y latidos
  const low = OPT.fx === 'bajo', b = Math.pow(1 - (t * 1.7) % 1, 2); g.save(); g.globalCompositeOperation = 'lighter'; const q = r * (3.4 + 0.5 * b); g.globalAlpha = al * (0.4 + 0.25 * b); g.drawImage(cdSoft('255,40,30'), x - q, y - q, q * 2, q * 2); g.globalCompositeOperation = 'source-over';
  if (!low) for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + 0.4, p = [[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]]; for (let k = 1; k < 4; k++) { const d = r * (0.8 + k * 0.62), c = a + (srnd(i * 5 + k, 3081) - 0.5) * 0.5; p.push([x + Math.cos(c) * d, y + Math.sin(c) * d]); } efFisura(g, p, 6, al * 0.8, i, '255,60,30', 0.5 + 0.5 * b); }
  for (let i = 0; i < (low ? 5 : 11); i++) { const a = i * TAU / (low ? 5 : 11) + t * 0.6, d = r * 0.82; efLengua(g, 'fuego', x + Math.cos(a) * d, y + Math.sin(a) * d, r * (1.75 + 0.5 * srnd(i, 3082) + 0.4 * b), a, t * 1.3 + i * 0.29, al * 0.85, i % 2); }
  g.restore();
}
function efAgarre(g, x, y, R, f, hx, hy, t) {   // presión invisible: el aire se oscurece y se cierra hacia el centro, el suelo cruje y unos hilos rojos tiran desde la mano (hx, hy)
  const low = OPT.fx === 'bajo', k = Math.min(1, f * 6), G = g.createRadialGradient(x, y, R * 0.1, x, y, R); g.save(); G.addColorStop(0, `rgba(40,2,8,${0.35 + 0.35 * f})`); G.addColorStop(0.75, 'rgba(30,2,8,.38)'); G.addColorStop(1, 'rgba(20,0,6,0)'); g.globalAlpha = k; g.fillStyle = G; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  for (let i = 0; i < (low ? 4 : 9); i++) { const a = i * TAU / 9 + 0.3, p = [[x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.86]]; for (let q = 1; q < 5; q++) { const d = R * (0.86 - 0.19 * q * Math.min(1, f * 1.6)), c = a + (srnd(i * 7 + q, 3091) - 0.5) * 0.5; p.push([x + Math.cos(c) * d, y + Math.sin(c) * d]); } efFisura(g, efQuiebra(p, i * 11, 0.22), 8, k * 0.8, i * 3, '255,40,40', 0.12 + 0.45 * f * f); }
  efAura(g, x, y, R * (1 - f * 0.25), '#ff2a2a', k * 0.9, t);
  const W = efHoja('fx-humo', '#5a0d18', 512, 256); if (W) for (let i = 0; i < (low ? 6 : 16); i++) { const q = t * (0.7 + 0.4 * srnd(i, 3092)) + srnd(i, 3093), u = 1 - q % 1, a = srnd(i + Math.floor(q) * 19, 3094) * TAU + (1 - u) * 1.6, d = R * 0.95 * u; g.globalAlpha = 0.5 * k * Math.min(1, (1 - u) * 4, u * 5); efCuadro(g, W, 128, i % 8, x + Math.cos(a) * d, y + Math.sin(a) * d, 26 * (0.5 + u), a); }
  g.globalCompositeOperation = 'lighter'; const D = Math.hypot(x - hx, y - hy) || 1; if (D > 24) for (let i = 0; i < 3; i++) { const sd = i * 5 + Math.floor(t * 20), P = efQuiebra(efQuiebra([[hx, hy], [(hx + x) / 2, (hy + y) / 2], [x, y]], sd, 0.16), sd + 3, 0.2), w = clamp(D * 0.05, 3, 8); g.fillStyle = '#ff2a2a'; g.globalAlpha = 0.25; g.fill(efTrazo(P, w * 2.4, sd)); g.globalAlpha = 0.85; g.fill(efTrazo(P, w * 0.8, sd)); g.fillStyle = '#ffd0d0'; g.fill(efTrazo(P, w * 0.3, sd)); }
  g.restore();
}
function efHebra(g, x0, y0, x1, y1, w, t, al) {   // hebra de seda tensa: dos cabos trenzados con sombra, brillo que corre y un leve pandeo que vibra
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(6, Math.min(26, Math.round(L / 13))), B = Math.min(9, L * 0.03) * Math.sin(t * 19); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const hilo = (f, o) => { g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, k = B * Math.sin(u * Math.PI) + f * w * 0.75 * Math.sin(u * n * 1.1 + t * 6), x = x0 + dx * u + nx * k + o, y = y0 + dy * u + ny * k + o * 1.4; i ? g.lineTo(x, y) : g.moveTo(x, y); } };
  g.globalAlpha = al * 0.3; g.strokeStyle = '#0b1020'; g.lineWidth = w * 1.5; hilo(0, 4); g.stroke(); g.globalAlpha = al; g.strokeStyle = '#a9b6cc'; g.lineWidth = w * 0.75; hilo(1, 0); g.stroke(); g.strokeStyle = '#f8fbff'; hilo(-1, 0); g.stroke();
  const u = (t * 1.6) % 1, q = 9; g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.8; g.drawImage(cdSoft('200,225,255'), x0 + dx * u - q, y0 + dy * u - q, q * 2, q * 2); g.restore();
}
function efTela(g, x, y, R, rot, al, n = 9) {   // pegote de telaraña: radios desiguales, hilos que cuelgan hacia dentro entre uno y otro y nudo espeso en el centro
  const A = [], D = []; for (let i = 0; i < n; i++) { A.push(rot + (i + 0.5 * (srnd(i, 3101) - 0.5)) * TAU / n); D.push(R * (0.72 + 0.4 * srnd(i, 3102))); } const T = new Path2D(), V = new Path2D();
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, c = Math.cos(A[i]), s = Math.sin(A[i]); T.moveTo(x, y); T.lineTo(x + c * D[i], y + s * D[i]); for (let k = 1; k < 4; k++) { const u = k * 0.27, m = (A[i] + A[j] + (j ? 0 : TAU)) / 2, r = (D[i] + D[j]) / 2 * u * 0.72; V.moveTo(x + c * D[i] * u, y + s * D[i] * u); V.quadraticCurveTo(x + Math.cos(m) * r, y + Math.sin(m) * r, x + Math.cos(A[j]) * D[j] * u, y + Math.sin(A[j]) * D[j] * u); } }
  g.save(); g.lineCap = 'round'; g.save(); g.translate(1.5, 2.5); g.globalAlpha = al * 0.3; g.strokeStyle = '#0b1020'; g.lineWidth = R * 0.09; g.stroke(T); g.stroke(V); g.restore(); g.globalAlpha = al * 0.85; g.strokeStyle = '#dbe5f5'; g.lineWidth = Math.max(0.8, R * 0.045); g.stroke(V); g.globalAlpha = al; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, R * 0.075); g.stroke(T);
  const G = g.createRadialGradient(x - R * 0.08, y - R * 0.1, 0, x, y, R * 0.34); G.addColorStop(0, '#ffffff'); G.addColorStop(0.6, 'rgba(226,235,250,.95)'); G.addColorStop(1, 'rgba(200,214,238,0)'); g.fillStyle = G; g.beginPath(); g.arc(x, y, R * 0.34, 0, TAU); g.fill(); g.restore();
}
function efSello(g, x, y, R, rot, al, rgb, nace, sd = 0) {   // sello grabado en el suelo: aro doble y estrella de cinco puntas hechos de grietas encendidas, que se trazan de una punta a otra (nace 0-1)
  const A = [], pt = i => { const a = rot + i * TAU * 2 / 5 - Math.PI / 2; return [x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8]; }, n = OPT.fx === 'bajo' ? 20 : 34;
  for (const [k, w] of [[0.97, 6], [0.82, 4]]) { const p = [], m = Math.ceil(n * nace); for (let i = 0; i <= m; i++) { const a = rot * -0.5 + i * TAU / n, d = R * k * (1 + 0.014 * (srnd(i % n + sd, 3111) - 0.5)); p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); } if (p.length > 2) A.push([p, w]); }
  const F = nace * 5; for (let i = 0; i < 5 && i < F; i++) { const a = pt(i), b = pt(i + 1), u = Math.min(1, F - i), p = []; for (let k = 0; k <= 7; k++) { const v = k / 7 * u, q = k && k < 7 ? (srnd(i * 9 + k + sd, 3112) - 0.5) * R * 0.035 : 0; p.push([a[0] + (b[0] - a[0]) * v + q, a[1] + (b[1] - a[1]) * v - q]); } A.push([p, 7]); }
  A.forEach(([p, w], i) => efFisura(g, p, w * Math.max(0.6, R / 80), al, i * 7 + sd, rgb, 0.85));
}
function efInfierno(g, x, y, R, t, al, sd) {   // boca del infierno: suelo carbonizado, sello al rojo, corona de llamas y brasas que suben
  const low = OPT.fx === 'bajo', G = g.createRadialGradient(x, y, 0, x, y, R * 1.12), b = 0.5 + 0.5 * Math.sin(t * 8); g.save(); G.addColorStop(0, 'rgba(255,90,20,.75)'); G.addColorStop(0.22, 'rgba(150,18,8,.85)'); G.addColorStop(0.6, 'rgba(34,4,4,.88)'); G.addColorStop(0.88, 'rgba(16,3,3,.72)'); G.addColorStop(1, 'rgba(16,3,3,0)'); g.globalAlpha = al; g.fillStyle = G; g.beginPath(); g.arc(x, y, R * 1.12, 0, TAU); g.fill();
  efSello(g, x, y, R, t * 0.25, al, '255,70,24', Math.min(1, t * 1.8), Math.round(sd) % 97); g.globalCompositeOperation = 'lighter'; const q = R * (0.42 + 0.1 * b); g.globalAlpha = al * 0.7; g.drawImage(cdSoft('255,120,40'), x - q, y - q, q * 2, q * 2); g.globalCompositeOperation = 'source-over';
  const n = low ? 8 : 18; for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.2 * Math.sin(t + i), d = R * 0.97; efLengua(g, 'fuego', x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.24 + 0.14 * srnd(i, 3113)), a, t * 1.2 + i * 0.31, al * 0.9, i % 2); }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (low ? 5 : 14); i++) { const u = (t * (0.5 + 0.5 * srnd(i, 3114)) + srnd(i, 3115)) % 1, a = srnd(i, 3116) * TAU + u, d = R * (0.2 + 0.95 * u), s = 2.6 * (1 - u) + 0.8; g.globalAlpha = al * (1 - u); g.drawImage(cdSoft('255,170,60'), x + Math.cos(a) * d - s * 2, y + Math.sin(a) * d - s * 2 - u * 14, s * 4, s * 4); }
  g.restore();
}
function efYoyo(g, x, y, r, t, hx, hy, al) {   // yoyó de acero modelado en Blender: sombra, hilo tenso, giro con rastro y destello del canto
  const im = artGet('fx-yoyo'), d = Math.hypot(x - hx, y - hy); g.save(); g.globalAlpha = al * 0.35; g.fillStyle = '#0a0f1c'; g.beginPath(); g.ellipse(x + r * 0.3, y + r * 0.6, r, r * 0.9, 0, 0, TAU); g.fill();
  if (d > r) { const mx = (x + hx) / 2 - (y - hy) * 0.06, my = (y + hy) / 2 + (x - hx) * 0.06; g.lineCap = 'round'; for (const [w, c, o] of [[2.6, '#0a0f1c', 0.25], [1.7, '#8fa3c4', 0.9], [0.8, '#ffffff', 1]]) { g.globalAlpha = al * o; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(mx, my, x, y); g.stroke(); } }
  g.translate(x, y); if (!im) { g.globalAlpha = al; g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); return; }
  const s = r * 1.09; for (const [q, o] of OPT.fx === 'bajo' ? [[0, 1]] : [[0, 1], [0.35, 0.45], [0.7, 0.25]]) { g.save(); g.rotate(t * 22 - q); g.globalAlpha = al * o; g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.75; g.drawImage(cdSoft('220,235,255'), -r * 0.95, -r * 0.95, r, r); g.restore();
}
let efPor = null; function efPortal(g, x, y, R, t, giro, big) {   // portal líquido: labio espeso que tiembla, remolino que gira por dentro a dos velocidades y centro de luz
  const im = artGet('fx-portal'); if (!im) return false; const low = OPT.fx === 'bajo';
  if (!efPor) { efPor = document.createElement('canvas'); efPor.width = efPor.height = 384; const e = efPor.getContext('2d'); e.drawImage(im, 0, 0, 384, 384); const G = e.createRadialGradient(192, 192, 0, 192, 192, 192); G.addColorStop(0.6, '#000'); G.addColorStop(0.72, 'rgba(0,0,0,0)'); e.globalCompositeOperation = 'destination-in'; e.fillStyle = G; e.fillRect(0, 0, 384, 384); }
  const s = R / 0.86, a = 1 + 0.022 * Math.sin(t * 5), b = 1 + 0.022 * Math.cos(t * 4.3), al = g.globalAlpha = 1; g.save();
  g.globalAlpha = 0.4; g.fillStyle = '#06210a'; g.beginPath(); g.ellipse(x + 5, y + 8, R * 1.04, R * 1.02, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.08 * Math.sin(t * 6); g.drawImage(cdSoft('130,255,60'), x - R * 1.8, y - R * 1.8, R * 3.6, R * 3.6); g.globalCompositeOperation = 'source-over';
  g.translate(x, y); g.globalAlpha = al; g.save(); g.scale(a, b); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore();
  const v = s * 0.98; g.save(); g.rotate(giro); g.drawImage(efPor, -v, -v, v * 2, v * 2); g.restore(); if (!low) { const w = s * 0.62; g.save(); g.rotate(giro * 1.7 + 1); g.globalAlpha = 0.6; g.drawImage(efPor, -w, -w, w * 2, w * 2); g.restore(); }
  g.globalCompositeOperation = 'lighter'; const q = R * (0.5 + 0.06 * Math.sin(t * 9)); g.globalAlpha = 0.9; g.drawImage(cdSoft('240,255,190'), -q, -q, q * 2, q * 2);
  if (!low) for (let i = 0; i < (big ? 22 : 11); i++) { const u = (t * (0.45 + 0.4 * srnd(i, 3121)) + srnd(i, 3122)) % 1, c = srnd(i, 3123) * TAU + giro * 0.5 + u * 3, d = R * 0.9 * (1 - u), z = 3.4 * (1 - u) + 1; g.globalAlpha = Math.min(1, u * 5); g.drawImage(cdSoft('225,255,150'), Math.cos(c) * d - z * 1.6, Math.sin(c) * d - z * 1.6, z * 3.2, z * 3.2); }
  g.restore(); return true;
}
const efCg = new Map(); function efCasco(g, x, y, s, o, al) {   // cascote que salta: si es de tierra o piedra, el canto modelado; si es de color, una esquirla con dos caras y brillo
  let gris = efCg.get(o.col); if (gris === undefined) { const c = efRGB(o.col).split(',').map(Number); gris = Math.max(...c) - Math.min(...c) < 46; efCg.set(o.col, gris); if (efCg.size > 200) efCg.clear(); }
  const k = Math.floor(o.w * 97 + o.h * 31); if (gris) { if (!artGet(EF_TZ)) return false; g.globalAlpha = al; efTrozo(g, [198, 271, 340, 478][k & 3], 320, 62, x, y, s / 18, o.rot); return true; }
  g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = al; const a = s * (1 + 0.3 * srnd(k, 3141)), b = s * 0.62; g.fillStyle = o.col; g.beginPath(); g.moveTo(-a, -b * 0.3); g.lineTo(-a * 0.2, -b); g.lineTo(a, -b * 0.35); g.lineTo(a * 0.55, b); g.lineTo(-a * 0.6, b * 0.7); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.moveTo(-a, -b * 0.3); g.lineTo(a * 0.1, b * 0.05); g.lineTo(a * 0.55, b); g.lineTo(-a * 0.6, b * 0.7); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(-a * 0.2, -b); g.lineTo(a, -b * 0.35); g.lineTo(a * 0.1, b * 0.05); g.closePath(); g.fill(); g.restore(); return true;
}
function efCono(g, x, y, h, w0, w1, rgb, al, t) {   // haz de luz que sube desde una boca de ancho w0 hasta abrirse w1: velo suave y hebras que se mecen
  if (h < 4) return; const im = cdSoft(rgb), bl = cdSoft('255,255,255'), n = OPT.fx === 'bajo' ? 5 : 13; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = al * 0.16; g.drawImage(im, -w1, -h * 1.05, w1 * 2, h * 1.35); g.globalAlpha = al * 0.5; g.drawImage(im, -w0 * 2.2, -w0 * 1.5, w0 * 4.4, w0 * 3);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1 + 0.12 * Math.sin(t * 1.7 + i * 2.1), tx = u * w1, bx = u * w0, L = h * (0.75 + 0.35 * srnd(i, 3151)), w = (3 + 7 * srnd(i, 3152)) * (0.7 + 0.3 * Math.sin(t * 6 + i * 1.9)); g.save(); g.translate(bx, 0); g.rotate(Math.atan2(tx - bx, h)); g.globalAlpha = al * (0.10 + 0.16 * srnd(i, 3153)); g.drawImage(im, -w, -L, w * 2, L * 1.25); g.globalAlpha *= 0.8; g.drawImage(bl, -w * 0.3, -L * 0.72, w * 0.6, L * 0.8); g.restore(); }
  for (let i = 0; i < n; i++) { const u = (t * (0.5 + 0.5 * srnd(i, 3154)) + srnd(i, 3155)) % 1, q = srnd(i, 3156) * 2 - 1, X = q * (w1 + (w0 - w1) * u) + Math.sin(t * 5 + i) * 3, s = 1.5 + 2.5 * srnd(i, 3157); g.globalAlpha = al * Math.sin(u * Math.PI); g.drawImage(bl, X - s, -h * (1 - u) - s, s * 2, s * 2); }
  g.restore();
}
function efRayoPts(x0, y0, x1, y1, k, amp, n) {   // recorrido de un rayo por octavas: curva amplia, quiebros y nervio fino (nunca zigzag de sierra). Igual para la misma semilla k
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, P = [[x0, y0]]; n = n || clamp(Math.round(L / (OPT.fx === 'bajo' ? 20 : 11)), 3, 40); amp = Math.min(amp || L * 0.16, L * 0.4); k = Math.round(k * 97);
  const o = (f, z, s) => { const q = f * z, i = Math.floor(q), w = q - i; return srnd(i + 1, s) * (1 - w) + srnd(i + 2, s) * w - 0.5; };
  for (let i = 1; i < n; i++) { const f = i / n, j = Math.sin(Math.PI * f) ** 0.55 * amp * (o(f, 3, k) * 1.9 + o(f, 8, k + 31) * 0.84 + o(f, n * 0.72, k + 77) * 0.48) * 0.7; P.push([x0 + dx * f - dy / L * j, y0 + dy * f + dx / L * j]); } P.push([x1, y1]); return P;
}
function efRelamp(g, x0, y0, x1, y1, rgb, k, al, w = 4, amp, ramas = 3) {   // relámpago entre dos puntos: halo, cuerpo que se afila y alma blanca, con ramas que nacen en los quiebros
  const P = efRayoPts(x0, y0, x1, y1, k, amp), L = Math.hypot(x1 - x0, y1 - y0), h = Math.atan2(y1 - y0, x1 - x0), was = g.globalCompositeOperation, low = OPT.fx === 'bajo'; g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round';
  const tr = (Q, z, a) => { g.beginPath(); Q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = `rgb(${rgb})`; if (!low) { g.globalAlpha = al * a * 0.1; g.lineWidth = z * 4.6; g.stroke(); } g.globalAlpha = al * a * 0.24; g.lineWidth = z * 2.3; g.stroke(); g.globalAlpha = al * a * 0.8; g.lineWidth = z; g.stroke(); g.strokeStyle = '#fff'; g.globalAlpha = al * a; g.lineWidth = z * 0.45; g.stroke(); };
  tr(P, w, 1); if (!low) for (let i = 0; i < ramas; i++) { const p = P[1 + Math.floor(srnd(i + 3, Math.round(k * 97) + 5) * (P.length - 2))] || P[0], a = h + (i % 2 ? 1 : -1) * (0.4 + srnd(i, 61) * 0.7), l = L * (0.12 + 0.16 * srnd(i + 1, Math.round(k * 97) + 9)); tr(efRayoPts(p[0], p[1], p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, k + i * 3.7 + 1, l * 0.3), w * 0.42, 0.8); }
  g.globalAlpha = 1; g.globalCompositeOperation = was;
}
function efRayito(g, x0, y0, x1, y1, rgb, t) {   // tirón de energía entre dos puntos: hilo que tiembla con halo
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); if (d < 6) return; const n = Math.max(4, Math.min(14, Math.round(d / 14))), P2 = []; for (let i = 0; i <= n; i++) { const u = i / n, o = Math.sin(u * Math.PI) * (Math.sin(u * 13 - t * 19) * 5 + Math.sin(u * 29 + t * 31) * 2.5); P2.push([x0 + dx * u - dy / d * o, y0 + dy * u + dx / d * o]); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round'; for (const [w, a, c] of [[7, 0.14, rgb], [3, 0.4, rgb], [1.1, 0.95, '255,255,255']]) { g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; g.beginPath(); P2.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } g.restore();
}
const efCq = new Map(); function efCirc(g, x, y, r) {   // aro de radio r con el trazo que esté puesto: si es de luz (lighter), en vez de una línea lisa es un frente de energía con flecos que gira despacio
  g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); const c = g.strokeStyle;
  if (!(r > 17 && r < 1200) || !/screen|lighter/.test(g.globalCompositeOperation) || typeof c !== 'string' || g.getLineDash().length) { g.stroke(); return; }
  let q = efCq.get(c); if (!q) { const m = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).map(Number), z = m.slice(0, 3).map(v => Math.min(255, Math.round(v / 36) * 36)); q = [efTono('#' + z.map(v => v.toString(16).padStart(2, '0')).join('')), m[3] === undefined ? 1 : m[3]]; if (efCq.size > 400) efCq.clear(); efCq.set(c, q); }
  const lw = g.lineWidth, a0 = g.globalAlpha; g.save(); g.translate(x, y); g.rotate(game.t * 0.5 + r * 0.01);
  if (!efOnda(g, 0, 0, r, 0.12 + 0.62 * (1 - Math.min(1, lw / 6)), q[0], Math.min(1, a0 * q[1] * (0.55 + lw * 0.12)), true)) { g.restore(); g.stroke(); return; } g.restore(); g.beginPath(); g.arc(x, y, r, 0, TAU);
}
function efEncendido(c, col) {   // convierte un dibujo de líneas ya hecho en un grabado al rojo: resplandor a tres distancias, trazo desigual y núcleo blanco. Se hace una vez y se guarda
  const W = c.width, H = c.height, nuevo = (w, h) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return [q, q.getContext('2d')]; }, [o, g] = nuevo(W, H), [m, mg] = nuevo(W, H), P = artGet('fx-plasma');
  mg.drawImage(c, 0, 0); if (P) { mg.globalCompositeOperation = 'destination-out'; mg.globalAlpha = 0.75; const n = P.naturalWidth / 2; for (let i = 0; i < 9; i++) mg.drawImage(P, srnd(i, 3161) * n, 0, n, n, (i % 3) * W / 3 - 20, Math.floor(i / 3) * H / 3 - 20, W / 3 + 40, H / 3 + 40); mg.globalCompositeOperation = 'source-over'; mg.globalAlpha = 0.45; mg.drawImage(c, 0, 0); }
  const [t, tg] = nuevo(W, H); tg.drawImage(c, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (const [f, a] of [[16, 0.9], [8, 0.75], [4, 0.6]]) { let q = t; for (let k = 2; k <= f; k *= 2) { const [r, rg] = nuevo(Math.ceil(W / k), Math.ceil(H / k)); rg.drawImage(q, 0, 0, r.width, r.height); q = r; } while (q.width < W / 2) { const [r, rg] = nuevo(q.width * 2, q.height * 2); rg.drawImage(q, 0, 0, r.width, r.height); q = r; } g.globalAlpha = a; g.drawImage(q, 0, 0, W, H); g.drawImage(q, 0, 0, W, H); }
  g.globalAlpha = 1; g.drawImage(m, 0, 0); return o;
}
function efArco(g, x, y, R, u, col, al, a, arc) {   // trozo de frente de choque: abierto en abanico y con las puntas deshechas en vez de cortadas a cuchillo
  if (arc >= TAU - 0.05) return efOnda(g, x, y, R, u, col, al); let ok = false; for (let i = 0; i < 4; i++) { const h = arc * (0.5 + 0.07 * i - 0.12), L = R * 1.3; g.save(); g.beginPath(); g.moveTo(x, y); g.arc(x, y, L, a - h, a + h); g.closePath(); g.clip(); ok = efOnda(g, x, y, R, u, col, al * 0.36, i > 0) || ok; g.restore(); } return ok;
}
function efPeonza(g, x, y, R, t, al, gran) {   // alguien que gira a toda velocidad: aspas de aire que se persiguen a distintas alturas, polvo que levanta y hojas arrastradas
  g.save(); const hu = efHoja('fx-humo', '#d9b48a', 512, 256); if (hu) for (let i = 0; i < (gran ? 9 : 5); i++) { const f = (t * 1.3 + i / 9) % 1, a = i * 2.4 + t * 5, d = R * (0.55 + f * 0.75), s = R * (0.24 + f * 0.36), n = 128, k = i & 3; g.globalAlpha = al * 0.4 * Math.sin(Math.PI * f); g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(a); g.drawImage(hu, k * n, 0, n, n, -s, -s, s * 2, s * 2); g.restore(); }
  for (const [k, q, v, c, o] of [[0, 1, 21, '#ff9a3c', 0.85], [1, 0.8, 27, '#ffd9a0', 0.8], [2, 0.58, 34, '#ff7a1f', 0.75], [3, 1.06, 17, '#fff0d8', 0.45]]) { if (!gran && k === 3) continue; for (let m = 0; m < 2; m++) efTajo(g, x, y - (gran ? k * 2 : 0), R * q * (1 + 0.04 * Math.sin(t * 9 + k)), t * v + m * Math.PI + k * 1.3, 2.3, 1, 0.12, c, al * o * 0.72); }
  if (gran) for (let i = 0; i < 12; i++) { const a = t * (9 + srnd(i, 3201) * 7) + i * 1.9, d = R * (0.5 + srnd(i, 3202) * 0.75), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (i % 3 === 0) efPiedra(g, X, Y, 3 + srnd(i, 3203) * 4, i, a * 2, al * 0.9); else { g.save(); g.globalAlpha = al * 0.9; g.translate(X, Y); g.rotate(a * 1.7 + i); g.fillStyle = ['#6f9a3a', '#4f7a2e', '#a8893c'][i % 3]; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, -4, 6, 0); g.quadraticCurveTo(0, 4, -6, 0); g.fill(); g.restore(); } }
  g.restore();
}

// ---------------------------------------------------------------- naipes y gemas modelados (arte/enseres.py naipes, gemas)
const EF_PALO = ['♥', '♦', '♣', '♠'], EF_RANGO = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }, EF_GEMAS = ['poder', 'espacio', 'realidad', 'mente', 'tiempo', 'alma'];
function efNaipe(g, c, x, y, h, rot, flip = 1, al = 1, z = 0) {   // carta de alto h: c es 0-4 (10 J Q K A de corazones), 5 el dorso o { r, s } con cualquier valor; flip de -1 a 1 la voltea, z la separa del suelo
  const im = artGet('fx-naipes'); if (!im) return false; const w = im.naturalWidth / 7, k = h / 166, any = typeof c === 'object', i = flip < 0 ? 5 : any ? 6 : c, so = OPT.fx === 'bajo' ? null : cdSoft('0,0,0');
  g.save(); if (so) { g.save(); g.globalAlpha *= al * 0.5 / (1 + z * 0.012); g.translate(x + 3 + z * 0.35, y + 5 + z); g.rotate(rot); g.drawImage(so, -h * 0.5, -h * 0.66, h, h * 1.32); g.restore(); }
  g.globalAlpha *= al; g.translate(x, y); g.rotate(rot); g.scale(k * Math.max(0.06, Math.abs(flip)), k); g.drawImage(im, i * w, 0, w, im.naturalHeight, -65, -90, 130, 180);
  if (any && flip > 0) { const q = EF_RANGO[c.r] || String(c.r), u = EF_PALO[c.s]; g.fillStyle = c.s < 2 ? '#c3202f' : '#232038'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '400 74px system-ui, sans-serif'; g.fillText(u, 0, 4); for (let j = 0; j < 2; j++) { g.font = '900 28px system-ui, sans-serif'; g.fillText(q, -43, -62); g.font = '400 26px system-ui, sans-serif'; g.fillText(u, -43, -36); g.rotate(Math.PI); } }
  g.restore(); return true;
}
function efGema(g, k, x, y, d, al, rot = 0, viva = 1) {   // piedra tallada de diámetro d; sin viva queda el hueco apagado
  const im = viva ? artGet('fx-gemas') : efHoja('fx-gemas', '#1b1626', 624, 104), i = EF_GEMAS.indexOf(k); if (!im || i < 0) return false; const w = (im.naturalWidth || im.width) / 6, h = im.naturalHeight || im.height, s = d * 0.55;
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= al; g.drawImage(im, i * w, 0, w, h, -s, -s, s * 2, s * 2); g.restore(); return true;
}
function naMano(h, x, y, royal) {   // mano jugada: la escalera real clava cinco cartas gigantes alrededor; una mano normal cae en abanico donde golpea
  const n = royal ? 5 : h.length; for (let i = 0; i < n; i++) { const a = royal ? -Math.PI / 2 + i * TAU / 5 : (i - (n - 1) / 2) * 0.2, o = rfx({ k: 'naipe', c: royal ? i : h[i], i, x: P.x, y: P.y, tx: royal ? x + Math.cos(a) * 185 : x + Math.sin(a) * 120, ty: royal ? y + Math.sin(a) * 165 : y - Math.cos(a) * 100 + 92, h: royal ? 132 : 62, a: royal ? Math.sin(a * 1.7) * 0.32 : a, n, royal, life: royal ? 4.6 : 1.7 }); if (o) o.t = -i * (royal ? 0.07 : 0.035); }
}
function drawNaipes(cx, cy, aire) {
  const g = ctx; for (const o of RFX) {
    if (o.k !== 'naipe' || o.t < 0) continue; const R = o.royal, T0 = R ? 0.24 : 0, T1 = R ? 0.2 : 0.22, u = clamp((o.t - T0) / T1, 0, 1), suelo = u >= 1; if (suelo === !!aire) continue; const al = clamp((o.life - o.t) / 0.7, 0, 1);
    if (!suelo) { const b = (o.i - (o.n - 1) / 2) * 0.3, s = Math.min(1, o.t / 0.12), fx = o.x + Math.sin(b) * 95 * (R ? s : 0.2), fy = o.y - 62 * (R ? s : 0.5) + (1 - Math.cos(b)) * 80, q = u * u, z = 46 * Math.sin(Math.PI * Math.sqrt(u)) + 8; efNaipe(g, o.c, fx + (o.tx - fx) * q - cx, fy + (o.ty - fy) * q - cy - z, o.h * (R ? 0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.1) / 2) : 0.8 + 0.4 * Math.sin(Math.PI * u)), b + (o.a - b) * u, R ? 1 : Math.cos((1 - u) * Math.PI), s, z); continue; }
    if (!o.golpe) { o.golpe = 1; if (R) { kfx({ k: 'hkcrater', x: o.tx, y: o.ty, r: 74, life: 5, v: o.i % 4, rot: o.i * 1.3 }); rkGlow(o.tx, o.ty, 105, 0.3, o.i % 2 ? '96,165,250' : '248,113,113'); game.shake = Math.max(game.shake, 8); } kjDust(o.tx, o.ty, R ? 46 : 22, R ? 0.7 : 0.4); }
    const v = o.t - T0 - T1, bote = 1 + 0.12 * Math.exp(-v * 9) * Math.cos(v * 30); if (R) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.3 + 0.12 * Math.sin(o.t * 5 + o.i)); g.drawImage(rkGlowSpr(o.i % 2 ? '96,165,250' : '248,113,113'), o.tx - cx - 92, o.ty - cy - 112, 184, 224); g.restore(); }
    efNaipe(g, o.c, o.tx - cx, o.ty - cy, o.h * bote, o.a, 1, al, 2);
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- luz de foco: haz con el borde deshecho y polvo dentro (nunca un triángulo)
const efFocoC = new Map();
function efFocoSpr(rgb) {
  let c = efFocoC.get(rgb); if (c) return c; const W = 256, H = 128, [r, v, b] = rgb.split(',').map(Number); c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), D = g.createImageData(W, H);
  for (let x = 0; x < W; x++) { const u = x / (W - 1), w = 0.05 + 0.4 * u, k = (1 - u) ** 1.25 * 0.9 + 0.1 * (1 - u); for (let y = 0; y < H; y++) { const d = Math.abs(y - 63.5) / 64 / w, i = (y * W + x) * 4, a = Math.exp(-d * d * 2.6) * k * (0.86 + 0.14 * Math.sin((y - 63.5) / w * 0.16 + 1)), m = Math.max(0, 1 - d * 1.7) * (1 - u) * 0.65; D.data[i] = r + (255 - r) * m; D.data[i + 1] = v + (255 - v) * m; D.data[i + 2] = b + (255 - b) * m; D.data[i + 3] = a * 255; } }
  g.putImageData(D, 0, 0); if (efFocoC.size > 15) efFocoC.delete(efFocoC.keys().next().value); efFocoC.set(rgb, c); return c;
}
function efFoco(g, x0, y0, x1, y1, w, rgb, al) {   // de la lámpara (x0, y0) al suelo (x1, y1): w es la mitad del ancho al llegar
  const L = Math.hypot(x1 - x0, y1 - y0) * 1.18, a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.translate(x0, y0); g.rotate(a); g.drawImage(efFocoSpr(rgb), 0, -w * 1.9, L, w * 3.8); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.55; g.translate(x1, y1); g.rotate(a); g.drawImage(rkGlowSpr(rgb), -w * 1.25, -w * 0.95, w * 2.5, w * 1.9); g.restore();
}
function efFauces(g, x, y, R, u, rot) {   // boca del gusano: u son los segundos desde que asoma. Sale de golpe, muerde a los 0,45 y se hunde a los 0,9
  const im = artGet('fx-fauces'); if (!im) return false; const s2 = u < 0.2 ? rkBack(u / 0.2) : u < 0.9 ? 1 : Math.max(0, 1 - (u - 0.9) / 0.5), w = im.naturalWidth / 3, i = u < 0.4 ? 0 : u < 0.47 ? 1 : u < 0.62 ? 2 : u < 0.72 ? 1 : u < 0.86 ? 0 : 1, h = R * 1.52 * (0.55 + 0.45 * s2) * (u > 0.47 && u < 0.62 ? 1.05 : 1), tb = u < 0.9 ? Math.sin(u * 70) * 2.2 : 0;
  g.save(); g.globalAlpha *= 0.5 * s2; g.drawImage(cdSoft('0,0,0'), x - h * 1.02, y - h * 0.95, h * 2.12, h * 2.12); g.restore();
  g.save(); g.translate(x + tb, y); g.rotate(rot * 0.25); g.globalAlpha *= Math.min(1, s2 * 1.8); if (s2 < 1 && u > 0.5) { g.beginPath(); g.arc(0, 0, h * (0.35 + 0.75 * s2), 0, TAU); g.clip(); } g.drawImage(im, i * w, 0, w, im.naturalHeight, -h, -h, h * 2, h * 2); g.restore();
  if (OPT.fx !== 'bajo') for (let k = 0; k < 16; k++) { const v = (u * 1.5 + srnd(k, 3201)) % 1, a = k * 2.4 + rot, d = R * (0.95 + 0.75 * v), q = 9 + 16 * srnd(k, 3202) * (1 + v); g.globalAlpha = 0.5 * Math.sin(Math.PI * v) * s2; g.drawImage(cdSoft('214,170,110'), x + Math.cos(a) * d - q, y + Math.sin(a) * d - 34 * Math.sin(Math.PI * v) - q, q * 2, q * 2); } g.globalAlpha = 1; return true;
}

function efBoca(g, x, y, a, rgb, u, L) {   // fogonazo de boca (arte/efectos.py boca) de largo L en el instante u (0-1): cuerpo del color del personaje y corazón blanco
  const c = efHoja('fx-boca', efTono(`rgb(${efRGB(rgb)})`), 768, 171), im = artGet('fx-boca'); if (!c || !im || u >= 1) return; const j = Math.min(5, Math.floor(u * 6)), W = L * 1.1, H = W * 0.667, n = im.naturalWidth / 6; g.save(); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(a); if (Math.floor(a * 7 + x) & 1) g.scale(1, -1);
  g.globalAlpha = 0.92 * (1 - u * 0.7); g.drawImage(c, j * 128, 0, 128, 85.5, -W * 0.1, -H / 2, W, H); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; g.drawImage(im, j * n, im.naturalHeight / 2, n, im.naturalHeight / 2, -W * 0.1, -H / 2, W, H); g.restore();
}

function efLanza(g, x, y, a, L, hw, tipo, t) {   // chorro de lanzallamas o de escarcha: bocanadas que nacen pequeñas y muy calientes en la boca, se hinchan y se deshacen al final (tipo: fuego, azul o hielo)
  const F = tipo === 'fuego', im = F ? artGet('fx-fuego') : efHoja('fx-energia', tipo === 'hielo' ? '#8fd4ff' : '#2f74ff', 512, 512), co = artGet('fx-energia'); if (!im || !co) return false; const low = OPT.fx === 'bajo', n = low ? 14 : 34, w = (im.naturalWidth || im.width) / 4, m = co.naturalWidth / 4, rgb = F ? '255,120,30' : tipo === 'hielo' ? '120,205,255' : '60,130,255';
  g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(cdSoft(rgb), -L * 0.1, -L * hw * 1.15, L * 1.15, L * hw * 2.3); g.globalCompositeOperation = 'source-over';
  const f0 = (t * 2.3) % (1 / n), b0 = Math.floor(t * 2.3 * n);
  for (let i = n - 1; i >= 0; i--) { const u = f0 + i / n, s = ((b0 - i) % 997 + 997) % 997, q = (srnd(s, 3221) * 2 - 1) * hw * 0.86, d = L * Math.pow(u, 0.86) * (0.9 + 0.12 * srnd(s, 3222)), r = 9 + L * hw * 0.62 * Math.pow(u, 0.9), k = Math.min(13, 2 + Math.floor(u * 11)); g.globalAlpha = Math.min(1, (1 - u) * 2.4) * (0.8 + 0.2 * srnd(s, 3223)); g.save(); g.translate(Math.cos(q * u ** 0.3) * d, Math.sin(q * u ** 0.3) * d - (F ? 6 * u : 0)); g.rotate(s * 1.7 + t * (s % 2 ? 2 : -2)); g.drawImage(im, (k & 3) * w, (k >> 2) * w, w, w, -r, -r, r * 2, r * 2); if (!F && u < 0.75) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.8; g.drawImage(co, (k & 3) * m, (4 + (k >> 2)) * m, m, m, -r, -r, r * 2, r * 2); } g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; const z = 15 + 3 * Math.sin(t * 50); g.drawImage(cdSoft(F ? '255,226,150' : '225,244,255'), -z * 0.6, -z * 0.7, z * 2.6, z * 1.4);
  if (!low) for (let i = 0; i < 12; i++) { const u = (t * (1.5 + srnd(i, 3225)) + srnd(i, 3226)) % 1, q = (srnd(i + Math.floor(t * 2) * 13, 3227) * 2 - 1) * hw * 1.1, d = L * u * 1.08, s = (F ? 3 : 4) * (1 - u * 0.6); g.globalAlpha = Math.sin(Math.PI * u); g.drawImage(cdSoft(F ? '255,200,90' : '235,250,255'), Math.cos(q) * d - s, Math.sin(q) * d - s, s * 2, s * 2); }
  g.restore(); return true;
}

function efProton(g, x0, y0, xc, yc, x1, y1, w, t) {   // rayo de protones que se retuerce: tres hebras naranjas trenzadas alrededor de una curva, venas azules que saltan de una a otra y corazón fino
  const low = OPT.fx === 'bajo', L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(10, Math.round(L / (low ? 14 : 8))), pt = (u, off) => { const v = 1 - u, x = v * v * x0 + 2 * v * u * xc + u * u * x1, y = v * v * y0 + 2 * v * u * yc + u * u * y1, dx = 2 * v * (xc - x0) + 2 * u * (x1 - xc), dy = 2 * v * (yc - y0) + 2 * u * (y1 - yc), m = Math.hypot(dx, dy) || 1; return [x - dy / m * off, y + dx / m * off]; };
  const amp = u => w * 0.62 * Math.sin(Math.PI * Math.min(1, u * 1.04 + 0.02)) ** 0.6, hebra = (k, a, f) => { const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push(pt(u, amp(u) * a * (Math.sin(u * L * f + k * 2.09 - t * 26) + 0.45 * Math.sin(u * L * f * 2.7 + k * 4 + t * 39) + 0.35 * Math.sin(u * L * 0.31 - t * 61 + k)))); } return P; };
  const tr = (P, s, z, al) => { g.strokeStyle = s; g.lineWidth = z; g.globalAlpha = al; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  g.save(); g.lineCap = g.lineJoin = 'round'; for (let k = 0; k < 3; k++) { const P = hebra(k, 1, 0.052); tr(P, '#c8380a', w * 0.42, 0.4); tr(P, '#f0620e', w * 0.24, 0.75); } g.globalCompositeOperation = 'lighter'; const gl = cdSoft('255,110,24'); g.globalAlpha = 0.34; for (let i = 0; i <= n; i += 2) { const p = pt(i / n, 0), s = w * (1.5 + 0.25 * Math.sin(i * 1.3 + t * 30)); g.drawImage(gl, p[0] - s, p[1] - s, s * 2, s * 2); }
  for (let k = 0; k < 3; k++) { const P = hebra(k, 1, 0.052); tr(P, '#ff6a12', w * 0.16, 0.45); tr(P, '#ffd08a', w * 0.05, 0.9); }
  tr(hebra(5, 0.45, 0.03), '#fff3d8', w * 0.13, 0.9); if (!low) for (let k = 0; k < 4; k++) { const s = Math.floor(t * 20) + k * 31, u = 0.04 + 0.78 * srnd(s, 3231), A = pt(u, amp(u) * (k % 2 ? 1.1 : -1.1)), B = pt(Math.min(1, u + 34 / L + 0.05), amp(u) * (k % 2 ? -1.3 : 1.3)); efRelamp(g, A[0], A[1], B[0], B[1], '90,170,255', s * 0.7, 0.95, w * 0.13, 9, 1); }
  g.restore(); efBola(g, x0, y0, w * 0.42, '#ff8a22', 0.9, t * 2); efBola(g, x1, y1, w * 0.66, '#ff8a22', 1, -t * 3); g.globalAlpha = 1; return true;
}

function efImpacto(g, x, y, a, col, u, R, sd, crit) {   // golpe recibido (arte/efectos.py impacto): estallido de lenguas de radio R empujado hacia a, instante u (0-1)
  const c = efHoja('fx-impacto', efTono(col), 768, 768), im = artGet('fx-impacto'); if (!c || !im || u >= 1) return false; const v = Math.abs(sd | 0) % 3, j = Math.min(5, Math.floor(u * 6)), W = R * 2, n = im.naturalWidth / 6;
  g.save(); g.translate(x, y); g.rotate(a); if (sd & 4) g.scale(1, -1); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95 * (1 - u * 0.5); g.drawImage(c, j * 128, v * 256, 128, 128, -W * 0.44, -W / 2, W, W);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = crit ? 0.95 : 0.7; g.drawImage(im, j * n, (v * 2 + 1) * n, n, n, -W * 0.44, -W / 2, W, W); g.restore(); return true;
}

function topoPieza(g, i, x, y, a, w, al) {   // tierra del topo (arte/enseres.py topo): 0-2 lomo de terrones que avanza hacia a, 3 agujero
  const im = artGet('fx-topo'); if (!im) return false; const c = (im.naturalWidth || im.width) / 4;
  g.save(); g.globalAlpha = al; g.translate(x, y); if (i < 3) { g.fillStyle = 'rgba(20,12,4,.34)'; g.beginPath(); g.ellipse(5, 8, w * 0.36, w * 0.28, a, 0, TAU); g.fill(); } g.rotate(a); g.drawImage(im, i * c, 0, c, c, -w / 2, -w / 2, w, w); g.restore(); return true;
}
function efBocanada(g, x, y, r, u, col, al, sd) {   // voluta de humo o polvo con volumen: nace apretada, se hincha girando y se deshace (col: color de la voluta, o null para el polvo del suelo de cada mapa)
  if (al <= 0.01 || r < 0.5) return; if (!col) { const T = EF_TIERRA[game.mode === 'base' ? 'base' : curBiome]; col = T ? T[0] : '#b9b2a6'; } const ch = r < 44, c = ch ? efHumoSuave(col) : efHoja('fx-humo', col, 512, 256), q = ch ? 48 : 128; if (!c) { g.globalAlpha = al * 0.6; g.drawImage(kjDustSpr(), x - r, y - r, r * 2, r * 2); return; }
  const j = clamp(Math.floor(u * 6.5) + 1, 0, 6), a = sd * 2.4 + u * (sd % 2 < 1 ? 0.7 : -0.7), W = r * 2.5, ca = Math.cos(a), sa = Math.sin(a), op = g.globalCompositeOperation; g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, al);
  g.transform(ca, sa, -sa, ca, x, y); g.drawImage(c, (j & 3) * q, (j >> 2) * q, q, q, -W / 2, -W / 2, W, W); g.transform(ca, -sa, sa, ca, -x * ca - y * sa, x * sa - y * ca); g.globalCompositeOperation = op;
}

let efVT = -1, efVN = 0;
function efVol(g, col, x, y, w, h) {   // bocanada en el hueco x, y, w, h con la opacidad que ya tenga el lienzo; cada una del mismo fotograma sale con otro dibujo y otro giro
  if (efVT !== game.t) { efVT = game.t; efVN = 0; } const n = efVN++, al = g.globalAlpha; efBocanada(g, x + w / 2, y + h / 2, w * 0.46, 0.3 + (n * 0.37 % 1) * 0.36 + 0.05 * Math.sin(game.t * 1.3 + n), col, Math.min(1, al * 1.15), n * 1.7 + game.t * 0.12); g.globalAlpha = al;
}
const efHS = new Map();
function efReloj(g, x, y, R, k, t) {   // reloj de sombra que corre hacia atrás: k (1-0) es el tiempo que queda
  g.save(); g.translate(x, y); g.globalAlpha = 0.75; g.fillStyle = '#2a0d45'; efVelo(g, 0, 0, R * 1.12, -t * 0.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 14); g.drawImage(cdSoft('170,80,255'), -R * 1.5, -R * 1.5, R * 3, R * 3); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 12; i++) { const viva = i / 12 < k, a = -Math.PI / 2 + i * TAU / 12, L = i % 3 ? 6 : 10; g.save(); g.rotate(a); g.globalAlpha = viva ? 1 : 0.22; g.fillStyle = viva ? '#f0dcff' : '#6b4a8f'; g.beginPath(); g.moveTo(R - L, -1.2); g.lineTo(R + 2, -(i % 3 ? 1.8 : 2.8)); g.lineTo(R + 2, i % 3 ? 1.8 : 2.8); g.lineTo(R - L, 1.2); g.fill(); g.restore(); }   // doce marcas que se van apagando
  for (const [v, L, w] of [[-t * 9, 0.86, 2.6], [-t * 2.4, 0.6, 3.6]]) { g.save(); g.rotate(v); g.globalAlpha = 0.95; g.fillStyle = '#d9b3ff'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(R * L * 0.7, -w); g.lineTo(R * L, 0); g.lineTo(R * L * 0.7, w); g.closePath(); g.fill(); g.restore(); }   // agujas que giran al revés
  if (OPT.fx !== 'bajo') for (let i = 0; i < 6; i++) { const f = (t * 1.6 + i / 6) % 1, a = i * 2.4 - t; efBocanada(g, Math.cos(a) * R * (1.3 - f * 0.6), Math.sin(a) * R * (1.3 - f * 0.6), 9 + 9 * f, f, '#4a1d73', 0.55 * Math.sin(Math.PI * f), i); }
  g.restore();
}
function efSurco(g, x, y, r, a0, a1, w, sd) {   // surco de garra a lo largo de un arco: afilado en las puntas y de borde rasgado (rellena con el fillStyle del lienzo)
  const n = 14; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, q = r + w * Math.sin(Math.PI * u) * (0.42 + 0.3 * srnd(i, sd)); if (i) g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, q = r - w * Math.sin(Math.PI * u) * (0.3 + 0.35 * srnd(i, sd + 1)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill();
}
const efDs = new Map(); function efVelo(g, x, y, R, rot) {   // zona teñida en el suelo con el fillStyle y la opacidad que tenga el lienzo: velo moteado, más denso hacia el canto, de borde deshilachado y girando despacio (en vez de un disco liso)
  const col = g.fillStyle; if (R < 1) return; if (typeof col !== 'string' || col[0] !== '#') { g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); return; }
  let c = efDs.get(col); if (!c) { const S = 256; c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), rgb = efRGB(col), H = S / 2, G = q.createRadialGradient(H, H, 0, H, H, H * 0.96); G.addColorStop(0, `rgba(${rgb},.62)`); G.addColorStop(0.6, `rgba(${rgb},.8)`); G.addColorStop(0.88, `rgba(${rgb},1)`); G.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = G; q.fillRect(0, 0, S, S); q.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 90; i++) { const borde = i < 44, a = borde ? i / 44 * TAU : srnd(i, 5101) * TAU, d = borde ? H * (0.93 + 0.06 * srnd(i, 5102)) : H * 0.8 * Math.sqrt(srnd(i, 5103)), r = borde ? 7 + 15 * srnd(i, 5104) : 12 + 26 * srnd(i, 5105), px = H + Math.cos(a) * d, py = H + Math.sin(a) * d, F = q.createRadialGradient(px, py, 0, px, py, r); F.addColorStop(0, `rgba(0,0,0,${borde ? 0.85 : 0.34})`); F.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = F; q.fillRect(px - r, py - r, r * 2, r * 2); }
    if (efDs.size > 40) efDs.clear(); efDs.set(col, c); }
  g.save(); g.translate(x, y); g.rotate(rot === undefined ? game.t * 0.12 : rot); g.drawImage(c, -R * 1.03, -R * 1.03, R * 2.06, R * 2.06); g.restore();
}
const efTs = new Map(); function efTesela(g, s, col) {   // tesela esmaltada de lado 2s centrada en el origen: canto biselado, luz arriba a la izquierda y sombra al lado contrario
  let c = efTs.get(col); if (!c) { c = document.createElement('canvas'); c.width = c.height = 40; const q = c.getContext('2d'); q.fillStyle = 'rgba(6,8,18,.35)'; cdRR(q, 5, 6, 34, 34, 7); q.fill(); q.fillStyle = col; cdRR(q, 1, 1, 34, 34, 6); q.fill(); let G = q.createLinearGradient(1, 1, 35, 35); G.addColorStop(0, 'rgba(255,255,255,.6)'); G.addColorStop(0.45, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(8,8,30,.5)'); q.fillStyle = G; q.fill(); q.fillStyle = col; cdRR(q, 6, 6, 24, 24, 4); q.fill(); G = q.createLinearGradient(6, 6, 30, 30); G.addColorStop(0, 'rgba(8,8,30,.12)'); G.addColorStop(1, 'rgba(255,255,255,.28)'); q.fillStyle = G; q.fill(); q.fillStyle = 'rgba(255,255,255,.75)'; cdRR(q, 5, 4, 14, 2.6, 1.3); q.fill(); if (efTs.size > 60) efTs.clear(); efTs.set(col, c); }
  g.drawImage(c, -s * 1.06, -s * 1.06, s * 2.36, s * 2.36);
}
function efHojilla(g, x, y, L, i, tipo, col, t, al = 1) {   // hoja o pétalo que cae dando vueltas, de largo L: haz y envés distintos, y su sombra en el suelo. tipo: 0 haya, 1 arce, 2 roble, 3 sauce, 4 rosa, 5 cerezo, 6 ginkgo, 7 helecho
  const c = efHoja('fx-hojas', col, 256, 64); if (!c) return; const a0 = g.globalAlpha, f = Math.sin(t * 2.1 + i * 1.7), h = L * (0.28 + 0.72 * Math.abs(f)), r = t * (0.5 + (i % 5) * 0.13) * (i % 2 ? 1 : -1) + i * 2.4, ca = Math.cos(r), sa = Math.sin(r), sx = tipo * 32;
  if (OPT.fx !== 'bajo') { const n = efHoja('fx-hojas', '#0a0c14', 256, 64), z = 8 + 5 * Math.sin(t * 0.9 + i); g.globalAlpha = 0.26 * al; g.transform(ca, sa, -sa, ca, x + z * 0.7, y + z); g.drawImage(n, sx, 0, 32, 32, -L / 2, -h / 2, L, h); g.transform(ca, -sa, sa, ca, -(x + z * 0.7) * ca - (y + z) * sa, (x + z * 0.7) * sa - (y + z) * ca); }
  g.globalAlpha = al; g.transform(ca, sa, -sa, ca, x, y); g.drawImage(c, sx, f < 0 ? 32 : 0, 32, 32, -L / 2, -h / 2, L, h); g.transform(ca, -sa, sa, ca, -x * ca - y * sa, x * sa - y * ca); g.globalAlpha = a0;
}
function efHumoSuave(col) {   // la hoja de humo a tamaño pequeño y sin grano, para volutas menudas
  let c = efHS.get(col); if (c) return c; const im = efHoja('fx-humo', col, 512, 256); if (!im) return null; c = document.createElement('canvas'); c.width = 192; c.height = 96; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  for (const [dx, dy, a] of [[0, 0, 1], [1.1, 0, 0.5], [-1.1, 0, 0.33], [0, 1.1, 0.25], [0, -1.1, 0.2]]) { g.globalAlpha = a; for (let i = 0; i < 8; i++) { const x = (i & 3) * 48, y = (i >> 2) * 48; g.save(); g.beginPath(); g.rect(x, y, 48, 48); g.clip(); g.drawImage(im, (i & 3) * 128, (i >> 2) * 128, 128, 128, x + dx, y + dy, 48, 48); g.restore(); } }
  if (efHS.size > 40) efHS.delete(efHS.keys().next().value); efHS.set(col, c); return c;
}

function efCadena(g, x0, y0, x1, y1, w, t, tens = 1, al = 1) {   // cadena de eslabones modelada (fx-sierra, fila de abajo) entre dos puntos: ancho w, con sombra; tens 1 = tirante, 0 = floja y ondulando
  const im = artGet('fx-sierra'), L = Math.hypot(x1 - x0, y1 - y0); if (!im || L < 3) return false; const k = w / 30, n = tens > 0.95 ? Math.max(1, Math.round(L / 90)) : Math.max(4, Math.min(14, Math.round(L / 18))), a0 = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a0), ny = Math.cos(a0), P = [];
  for (let i = 0; i <= n; i++) { const u = i / n, h = Math.sin(Math.PI * u) * ((1 - tens) * 16 * Math.sin(u * 7 - t * 16) + 1.6 * Math.sin(t * 47 + u * 5)); P.push([x0 + (x1 - x0) * u + nx * h, y0 + (y1 - y0) * u + ny * h]); }
  g.save(); g.lineCap = 'round'; g.globalAlpha = 0.3 * al; g.strokeStyle = '#05070c'; g.lineWidth = w * 0.7; g.beginPath(); P.forEach(p => g.lineTo(p[0] + 4, p[1] + 7)); g.stroke(); g.globalAlpha = al; let s = 0;
  for (let i = 0; i < n; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], l = Math.hypot(bx - ax, by - ay); g.save(); g.translate(ax, ay); g.rotate(Math.atan2(by - ay, bx - ax)); for (let d = 0; d < l - 0.01;) { const o = (s / k) % 80, q = Math.min(320 - o, (l - d) / k); g.drawImage(im, o, 268, Math.max(1, q), 40, d - 0.3, -20 * k, q * k + 0.6, 40 * k); d += q * k; s += q * k; } g.restore(); }
  g.restore(); return true;
}
function efEspadin(g, x0, L, w, run) {   // espada de motosierra modelada, hacia +x desde x0: largo L y grueso w sin contar los dientes; `run` hace correr la cadena
  const im = artGet('fx-sierra'); if (!im) return false; const j = ((Math.floor(run / 4) % 4) + 4) % 4, k = L / 298, h = 64 * w / 30; g.drawImage(im, 0, j * 64, 320, 64, x0 - 8 * k, -h / 2, 320 * k, h); return true;
}
let efCorCv = null;
function efCorazon(g, x, y, s, al, rot) {   // corazón de cristal violeta con volumen: s es medio lado
  if (!efCorCv) { const S = 128, H = S / 2, c = efCorCv = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), F = k => { q.beginPath(); q.moveTo(0, 46 * k); q.bezierCurveTo(-62 * k, 6 * k, -46 * k, -52 * k, 0, -22 * k); q.bezierCurveTo(46 * k, -52 * k, 62 * k, 6 * k, 0, 46 * k); q.closePath(); };
    q.translate(H, H); q.fillStyle = '#3b0f5e'; F(1.12); q.fill(); const G = q.createRadialGradient(-14, -20, 2, 0, 4, 54); G.addColorStop(0, '#ffe3ff'); G.addColorStop(0.3, '#ee8bff'); G.addColorStop(0.7, '#a63df0'); G.addColorStop(1, '#5b1a9c'); q.fillStyle = G; F(1); q.fill();
    q.save(); F(1); q.clip(); q.fillStyle = 'rgba(255,190,255,.35)'; q.beginPath(); q.ellipse(10, 34, 40, 15, -0.6, 0, TAU); q.fill(); q.restore(); q.fillStyle = 'rgba(255,255,255,.9)'; q.beginPath(); q.ellipse(-19, -17, 9, 5, -0.7, 0, TAU); q.fill(); }
  g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.drawImage(efCorCv, -s, -s, s * 2, s * 2); g.restore();
}
function efEncanto(g, x, y, r, e) {   // enemigo hechizado: una cinta de bruma violeta le da vueltas y tres corazones flotan alrededor de su cabeza
  const t = game.t, sd = ((e.id || 0) % 17) * 0.7 + r, fin = Math.min(1, e.charm * 2), low = OPT.fx === 'bajo'; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * fin; g.drawImage(cdSoft('186,90,255'), x - r * 1.8, y - r * 1.8, r * 3.6, r * 3.6); const N = low ? 8 : 18;
  for (const h of [0, Math.PI]) for (let i = 0; i < N; i++) { const u = i / N, a = t * 2.6 + sd + h - u * 2.5, d = r * (1.28 + 0.1 * Math.sin(t * 3 + u * 5 + h)), s = r * 0.4 * (1 - u) + 1; g.globalAlpha = 0.55 * (1 - u) * fin; g.drawImage(cdSoft(i % 3 ? '205,120,255' : '255,190,255'), x + Math.cos(a) * d - s, y + Math.sin(a) * d - s, s * 2, s * 2); }
  g.restore(); for (let i = 0; i < 3; i++) { const a = t * 1.5 + sd + i * TAU / 3, late = 1 + 0.16 * Math.max(0, Math.sin(t * 6 + i * 2)), s = Math.max(6.5, r * 0.42) * late; efCorazon(g, x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12 - 3, s, 0.95 * fin, Math.sin(t * 2 + i) * 0.25); }
  return true;
}
// ---------------------------------------------------------------- estados de los enemigos: élite, dorado, fuego y veneno, lentitud, frío, aturdido, susto y barra de vida
const efEstCv = {};
function efEstHoja(n, S, fn) { let c = efEstCv[n]; if (!c) { c = efEstCv[n] = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'); q.translate(S / 2, S / 2); fn(q, S / 2); } return c; }
function efAstro(g, x, y, s, rot, al) {   // estrellita de oro macizo, con facetas y canto
  const c = efEstHoja('astro', 96, (q, H) => { const V = (R, r) => { const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, d = i % 2 ? r : R; P.push([Math.cos(a) * d, Math.sin(a) * d]); } return P; }, T = P => { q.beginPath(); P.forEach(p => q.lineTo(p[0], p[1])); q.closePath(); q.fill(); };
    q.lineJoin = 'round'; q.fillStyle = q.strokeStyle = '#6b3b05'; q.lineWidth = 9; T(V(H * 0.8, H * 0.38)); q.stroke(); const P = V(H * 0.8, H * 0.38); for (let i = 0; i < 10; i++) { q.fillStyle = ['#ffe98a', '#fff6c8', '#ffd23f', '#f2a81d', '#e08a12', '#f0a318', '#d97f0e', '#f7b92b', '#ffd84f', '#fff0a6'][i]; q.beginPath(); q.moveTo(0, 0); q.lineTo(P[i][0], P[i][1]); q.lineTo(P[(i + 1) % 10][0], P[(i + 1) % 10][1]); q.closePath(); q.fill(); } });
  g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(rot); g.drawImage(c, -s, -s, s * 2, s * 2); g.restore();
}
function efElite(g, x, y, r, sd) {   // élite: corona de rayos de oro que gira despacio en el suelo, con un pulso de luz y chispas que suben
  const t = game.t, c = efEstHoja('corona', 256, (q, H) => { q.rotate(0.1); for (let i = 0; i < 24; i++) { const L = i % 2 ? 0.8 : i % 4 ? 0.9 : 1, w = i % 2 ? 0.035 : 0.075, a = i * TAU / 24; q.save(); q.rotate(a); const G = q.createLinearGradient(H * 0.6, 0, H * L, 0); G.addColorStop(0, 'rgba(255,190,40,0)'); G.addColorStop(0.18, 'rgba(255,214,90,.95)'); G.addColorStop(0.5, 'rgba(255,240,180,1)'); G.addColorStop(1, 'rgba(255,170,20,0)'); q.fillStyle = G; q.beginPath(); q.moveTo(H * 0.6, 0); q.lineTo(H * 0.72, -H * w); q.lineTo(H * L, 0); q.lineTo(H * 0.72, H * w); q.closePath(); q.fill(); q.restore(); } });
  g.save(); g.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * Math.sin(t * 3.2 + sd), G = r * 2.7; g.globalAlpha = 0.5 + 0.2 * p; g.drawImage(cdSoft('255,176,30'), x - G, y - G, G * 2, G * 2); const s = r * (2.3 + 0.09 * p); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.34; g.drawImage(cdSoft('120,62,0'), x - s * 0.95, y - s * 0.95 + 2, s * 1.9, s * 1.9); g.globalAlpha = 1; g.translate(x, y); g.rotate(t * 0.5 + sd); g.drawImage(c, -s, -s, s * 2, s * 2);
  if (OPT.fx !== 'bajo') { g.rotate(-t * 0.95 - sd * 2); g.globalAlpha = 0.45; g.drawImage(c, -s * 0.92, -s * 0.92, s * 1.84, s * 1.84); } g.restore();
}
function efEliteAire(g, x, y, r, sd) {   // motas de oro que se levantan por delante
  if (OPT.fx === 'bajo') return; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const u = (game.t * 0.7 + i / 4 + sd) % 1, a = i * 2.4 + sd * 3 + Math.floor(game.t * 0.7 + i / 4 + sd) * 1.7, s = 3.6 * Math.sin(Math.PI * u); g.globalAlpha = 0.95 * Math.sin(Math.PI * u); g.drawImage(cdSoft('255,226,130'), x + Math.cos(a) * r * 0.95 - s, y + Math.sin(a) * r * 0.7 - u * r * 1.1 - s, s * 2, s * 2); } g.restore();
}
function efDorado(g, x, y, r) {   // enemigo de oro: halo cálido y destellos en cruz que recorren el contorno
  const t = game.t; g.save(); g.globalCompositeOperation = 'lighter'; const G = r * 2.6; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.75 + 0.12 * Math.sin(t * 4); g.drawImage(cdSoft('255,190,30'), x - G, y - G, G * 2, G * 2); g.fillStyle = '#fff3b8'; for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i * 0.27) % 1, a = i * 2.2 + Math.floor(t * 0.8 + i * 0.27) * 2.4, s = r * 0.75 * Math.sin(Math.PI * u), X = x + Math.cos(a) * r * 1.3, Y = y + Math.sin(a) * r * 1.3; g.globalAlpha = Math.sin(Math.PI * u); g.beginPath(); for (let k = 0; k < 8; k++) { const b = k * TAU / 8, d = k % 2 ? s * 0.13 : s; g.lineTo(X + Math.cos(b) * d, Y + Math.sin(b) * d); } g.fill(); } g.restore();
}
function efMal(g, x, y, r, col, sd, encima) {   // daño continuo: arde si es de fuego, burbujea si es veneno, gotea bruma si es otra cosa
  const t = game.t, low = OPT.fx === 'bajo', cal = efCalido(col), [R, V, A] = efRGB(col).split(',').map(Number), ver = V > R && V > A; g.save();
  if (!encima) { const G = r * 2.3; g.globalAlpha = 0.55 + 0.12 * Math.sin(t * 9 + sd); g.drawImage(cdSoft(cal ? '255,110,24' : efRGB(col)), x - G, y - G, G * 2, G * 2); g.restore(); return; }
  if (cal) { const N = low ? 2 : 4; for (let i = 0; i < N; i++) { const a = i * 2.4 + sd, d = r * (0.45 + 0.5 * srnd(i, 5301)), l = r * (1.35 + 0.5 * srnd(i, 5302)) * (0.9 + 0.12 * Math.sin(t * 11 + i * 2)); efLengua(g, 'fuego', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 + r * 0.25, l, -Math.PI / 2 + Math.sin(t * 5 + i * 1.7) * 0.22, t + i * 0.37 + sd, 0.88, 1); } }
  else if (ver) { const N = low ? 3 : 6; for (let i = 0; i < N; i++) { const v = t * (0.7 + 0.3 * srnd(i, 5303)) + i * 0.31 + sd, u = v % 1, a = srnd(i + Math.floor(v) * 7, 5304) * TAU, s = Math.max(2.6, r * (0.22 + 0.24 * srnd(i, 5305))) * Math.min(1, u * 4), X = x + Math.cos(a) * r * 0.95, Y = y + Math.sin(a) * r * 0.7 - u * r * 1.2; if (u > 0.9) { g.globalAlpha = (1 - u) * 8; g.strokeStyle = shade(col, 0.3); g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 5; k++) { const b = k * TAU / 5; g.moveTo(X + Math.cos(b) * s, Y + Math.sin(b) * s); g.lineTo(X + Math.cos(b) * s * 1.7, Y + Math.sin(b) * s * 1.7); } g.stroke(); continue; }
      const c = efEstHoja('burb' + col, 48, (q, H) => { const G = q.createRadialGradient(-H * 0.3, -H * 0.35, 1, 0, 0, H * 0.94); G.addColorStop(0, shade(col, 0.65)); G.addColorStop(0.45, col); G.addColorStop(0.85, shade(col, -0.45)); G.addColorStop(1, shade(col, -0.7)); q.fillStyle = G; q.beginPath(); q.arc(0, 0, H * 0.92, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.ellipse(-H * 0.35, -H * 0.4, H * 0.2, H * 0.12, -0.7, 0, TAU); q.fill(); }); g.globalAlpha = 0.9; g.drawImage(c, X - s, Y - s, s * 2, s * 2); } }
  else for (let i = 0; i < (low ? 2 : 5); i++) { const v = t * 0.9 + i * 0.23 + sd, u = v % 1, a = srnd(i + Math.floor(v) * 5, 5306) * TAU; efBocanada(g, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.4 - u * r, r * (0.35 + 0.3 * u), u, col, 0.6 * Math.sin(Math.PI * u), i + sd); }
  g.restore();
}
function efLento(g, x, y, r, sd) {   // ralentizado: tres medias lunas de aire helado que le frenan los pies, girando al revés
  const c = efEstHoja('lento', 192, (q, H) => { for (let i = 0; i < 3; i++) { q.save(); q.rotate(i * TAU / 3); for (let k = 0; k < 26; k++) { const u = k / 25; q.globalAlpha = Math.sin(Math.PI * u) * 0.9; q.strokeStyle = k % 4 ? '#8fd3f7' : '#e8f8ff'; q.lineWidth = 2 + 9 * Math.sin(Math.PI * u) * (1 - u * 0.4); q.beginPath(); q.arc(0, 0, H * 0.84, u * 1.45, u * 1.45 + 0.07); q.stroke(); } q.restore(); } });
  const s = r * 1.85; g.save(); g.translate(x, y); g.rotate(-game.t * 1.6 + sd); g.globalAlpha = 0.85; g.drawImage(c, -s, -s, s * 2, s * 2); g.restore();
}
function efFrio(g, x, y, r, k, sd) {   // se va helando: velo azul y agujas de hielo que le crecen por el contorno
  const c = efEstHoja('aguja', 64, (q, H) => { q.fillStyle = '#2d7fb0'; q.beginPath(); q.moveTo(-H * 0.8, -H * 0.36); q.lineTo(H * 0.95, 0); q.lineTo(-H * 0.8, H * 0.36); q.closePath(); q.fill(); q.fillStyle = '#e9f8ff'; q.beginPath(); q.moveTo(-H * 0.8, -H * 0.28); q.lineTo(H * 0.86, 0); q.lineTo(-H * 0.8, 0); q.closePath(); q.fill(); q.fillStyle = '#8fd0f3'; q.beginPath(); q.moveTo(-H * 0.8, 0); q.lineTo(H * 0.86, 0); q.lineTo(-H * 0.8, H * 0.28); q.closePath(); q.fill(); });
  g.save(); const G = r * 1.5; g.globalAlpha = 0.25 + 0.55 * k; g.drawImage(cdSoft('130,208,250'), x - G, y - G, G * 2, G * 2); const N = Math.round(3 + 8 * k); for (let i = 0; i < N; i++) { const a = i * 2.39996 + sd, l = r * (0.26 + 0.42 * k) * (0.7 + 0.5 * srnd(i, 5311)); g.save(); g.translate(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); g.rotate(a + (srnd(i, 5312) - 0.5) * 0.7); g.globalAlpha = 0.95; g.drawImage(c, -l * 0.6, -l * 0.8, l * 2, l * 1.6); g.restore(); } g.restore();
}
function efMazo(g, sar, len, ancho, k = 1) {   // martillo cohete (sar=0) o sartén (sar=1) en el eje +x: mango desde el origen hasta `len` y la cabeza, de `ancho` píxeles, en su punta (fx-mazos.webp, celdas de 192)
  const T = artGet('fx-mazos'); if (!T) return false; const m = sar ? 576 : 192, s = ancho * (sar ? 1.06 : 1.16) * k, fin = sar ? Math.max(4, len - ancho * 0.52 * k) : len, h = ancho * 0.84;
  g.drawImage(T, m, 0, 192, 192, -4, -h / 2, fin + 6, h); g.drawImage(T, sar ? 384 : 0, 0, 192, 192, len - s / 2, -s / 2, s, s); return true;
}
function efNota(g, x, y, s, col, doble, giro = 0) {   // nota musical modelada (fx-nota.webp) teñida, con su canto oscuro; s: medio alto
  const T = efHoja('fx-nota', col, 256, 128), N = efHoja('fx-nota', '#120c1e', 256, 128), o = doble ? 128 : 0; if (!T) return; g.save(); g.translate(x, y); if (giro) g.rotate(giro); g.drawImage(N, o, 0, 128, 128, -s * 1.42, -s * 1.42, s * 2.84, s * 2.84); g.drawImage(T, o, 0, 128, 128, -s * 1.24, -s * 1.24, s * 2.48, s * 2.48); g.restore();
}
function efAturde(g, x, y) {   // aturdido: tres estrellas de oro que dan vueltas sobre la cabeza y dejan rastro
  const t = game.t; y -= 9; for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3, z = 0.5 + 0.5 * Math.sin(a), s = 6 + 2.6 * z; if (OPT.fx !== 'bajo') { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 1; k < 5; k++) { const b = a - k * 0.17, q = 3.4 - k * 0.5; g.globalAlpha = 0.4 - k * 0.08; g.drawImage(cdSoft('255,214,90'), x + Math.cos(b) * 17 - q, y + Math.sin(b) * 6 - q, q * 2, q * 2); } g.restore(); } efAstro(g, x + Math.cos(a) * 17, y + Math.sin(a) * 6, s, t * 2 + i, 1); }
}
function efMira(g, x, y, r, rot, al) {   // mira de fijación: cuatro esquinas biseladas y triángulos que se cierran sobre el blanco
  const c = efEstHoja('mira', 192, (q, H) => { const R = H * 0.8; q.lineCap = 'round'; q.lineJoin = 'round'; for (const [w, col] of [[17, 'rgba(30,2,4,.75)'], [11, '#c81420'], [6, '#ff4b45'], [2, '#ffd9cc']]) { q.strokeStyle = col; q.lineWidth = w; for (let i = 0; i < 4; i++) { q.save(); q.rotate(i * TAU / 4); q.beginPath(); q.arc(0, 0, R, -0.36, 0.36); q.stroke(); q.beginPath(); q.moveTo(R * 0.62, 0); q.lineTo(R * 0.84, 0); q.stroke(); q.restore(); } } });
  g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(rot); const s = r * 1.25; g.drawImage(c, -s, -s, s * 2, s * 2); g.rotate(-rot * 2.4); const z = s * 0.72; g.globalAlpha = al * 0.6; g.drawImage(c, -z, -z, z * 2, z * 2); g.restore();
}
function efCopito(g, x, y, r, al) {   // carga de frío: cristal de nieve con canto oscuro
  const c = efEstHoja('copito', 64, (q, H) => { q.lineCap = 'round'; for (const [w, col] of [[13, 'rgba(8,38,74,.85)'], [7, '#7fd6ff'], [3, '#f2fdff']]) { q.strokeStyle = col; q.lineWidth = w; for (let i = 0; i < 6; i++) { q.save(); q.rotate(i * TAU / 6); q.beginPath(); q.moveTo(0, 0); q.lineTo(H * 0.76, 0); q.moveTo(H * 0.44, 0); q.lineTo(H * 0.66, H * 0.24); q.moveTo(H * 0.44, 0); q.lineTo(H * 0.66, -H * 0.24); q.stroke(); q.restore(); } } });
  g.globalAlpha = al; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}
function efVidaAliado(g, x, y, w, k, col, txt) {   // barra y nombre de un aliado: cápsula con brillo y etiqueta legible
  k = clamp(k, 0, 1); g.fillStyle = 'rgba(8,8,16,.82)'; g.beginPath(); g.roundRect(x - w / 2 - 1.5, y - 1.5, w + 3, 8, 4); g.fill(); if (k > 0) { const L = Math.max(3, w * k); g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y, L, 5, 2.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x - w / 2 + 1.2, y + 0.8, L - 2.4, 1.3); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - w / 2 + 1, y + 3.4, L - 2, 1.4); }
  if (txt) { g.font = '700 11px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 3.4; g.strokeStyle = 'rgba(10,8,26,.85)'; g.strokeText(txt, x, y - 6); g.fillStyle = '#f3ecff'; g.fillText(txt, x, y - 6); }
}
function efVida(g, x, y, w, e) {   // barra de vida: cápsula con canto, relleno con brillo y el golpe reciente que se vacía en blanco
  const k = clamp(e.hp / e.maxHp, 0, 1), t = game.t; if (e._hv === undefined || e._hv < k || t < (e._hvT || 0)) e._hv = k; e._hv = Math.max(k, e._hv - Math.min(0.1, t - (e._hvT || t)) * 0.9); e._hvT = t;
  const X = x - w / 2, H = 5; g.fillStyle = 'rgba(8,8,16,.82)'; g.beginPath(); g.roundRect(X - 1.5, y - 1.5, w + 3, H + 3, 4); g.fill(); if (e._hv > k + 0.004) { g.fillStyle = '#fff1d6'; g.fillRect(X + w * k, y, w * (e._hv - k), H); }
  if (k > 0) { const [a, b, c] = e.elite ? ['#ffe98a', '#f5b91e', '#b36b06'] : ['#ff8b7a', '#e5342f', '#94131f'], L = Math.max(2.5, w * k); g.fillStyle = b; g.beginPath(); g.roundRect(X, y, L, H, 2.5); g.fill(); g.fillStyle = c; g.fillRect(X + 1, y + H - 1.6, L - 2, 1.4); g.fillStyle = a; g.fillRect(X + 1.2, y + 0.8, L - 2.4, 1.3); }
}
function efSusto(g, x, y, r, claro) {   // asustado: bola de gelatina azul con volumen, ojos de susto, boca en zigzag y gotas de sudor
  const c = efEstHoja(claro ? 'susto2' : 'susto', 160, (q, H) => { const R = H * 0.84, C = claro ? ['#ffffff', '#dfe8ff', '#8fa3d8', '#3b4a86'] : ['#9dbbff', '#3a63ee', '#1b2fa0', '#0b1450'], G = q.createRadialGradient(-R * 0.35, -R * 0.45, R * 0.08, 0, 0, R); G.addColorStop(0, C[0]); G.addColorStop(0.35, C[1]); G.addColorStop(0.86, C[2]); G.addColorStop(1, C[3]); q.fillStyle = G; q.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * TAU / 60, d = R * (1 + 0.035 * Math.cos(a * 9)); q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.fill();
    q.fillStyle = 'rgba(255,255,255,.55)'; q.beginPath(); q.ellipse(-R * 0.4, -R * 0.58, R * 0.24, R * 0.11, -0.6, 0, TAU); q.fill(); for (const s of [-1, 1]) { q.fillStyle = '#fff6dc'; q.beginPath(); q.ellipse(s * R * 0.34, -R * 0.12, R * 0.19, R * 0.25, 0, 0, TAU); q.fill(); q.fillStyle = '#1a1030'; q.beginPath(); q.arc(s * R * 0.31, -R * 0.06, R * 0.075, 0, TAU); q.fill(); }
    q.strokeStyle = claro ? '#c22f3f' : '#fff0c0'; q.lineWidth = R * 0.085; q.lineJoin = q.lineCap = 'round'; q.beginPath(); for (let i = 0; i <= 6; i++) q.lineTo((i / 6 - 0.5) * R * 1.05, R * 0.42 + (i % 2 ? -1 : 1) * R * 0.075); q.stroke(); });
  const t = game.t, s = r * 1.32, X = x + Math.sin(t * 46) * 1.3, Y = y + Math.cos(t * 39) * 0.9, w = 1 + 0.05 * Math.sin(t * 13); g.save(); g.globalAlpha = 0.95; g.drawImage(c, X - s * w, Y - s * (2 - w), s * 2 * w, s * 2 * (2 - w)); g.fillStyle = '#bfe6ff'; for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1, a = -Math.PI / 2 + (i - 1) * 0.8, d = r * (1.15 + 0.6 * u), z = r * 0.13 * (1 - u); g.globalAlpha = 1 - u; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(a); g.beginPath(); g.moveTo(z * 2.4, 0); g.quadraticCurveTo(0, z * 1.3, -z, 0); g.quadraticCurveTo(0, -z * 1.3, z * 2.4, 0); g.fill(); g.restore(); } g.restore();
}
function efMiedo(g, x, y, r, a) {   // asustado: el propio bicho (ya teñido de azul por foSprite) con los ojos como platos, las cejas arriba y sudando
  const t = game.t, s = r * 0.3, sx = Math.sin(t * 46) * 1.2; g.save(); g.translate(x + sx, y); g.rotate(a); for (const d of [-1, 1]) { g.fillStyle = '#0b1450'; g.beginPath(); g.ellipse(r * 0.62, d * r * 0.36, s * 1.12, s * 1.28, 0, 0, TAU); g.fill(); g.fillStyle = '#fffdf2'; g.beginPath(); g.ellipse(r * 0.62, d * r * 0.36, s * 0.96, s * 1.1, 0, 0, TAU); g.fill(); g.fillStyle = '#10122a'; g.beginPath(); g.arc(r * 0.7 + Math.sin(t * 9) * s * 0.18, d * r * 0.34, s * 0.34, 0, TAU); g.fill(); } g.restore();
  g.fillStyle = '#c9ebff'; for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1, b = -Math.PI / 2 + (i - 1) * 0.8, d = r * (1.1 + 0.7 * u), z = r * 0.17 * (1 - u); g.save(); g.globalAlpha = 1 - u; g.translate(x + Math.cos(b) * d, y + Math.sin(b) * d); g.rotate(b); g.beginPath(); g.moveTo(z * 2.4, 0); g.quadraticCurveTo(0, z * 1.3, -z, 0); g.quadraticCurveTo(0, -z * 1.3, z * 2.4, 0); g.fill(); g.restore(); }
}
function efMarca(g, x, y, r, f, col, sd = 0, grieta = 1) {   // quemadura en el suelo: hollín modelado, losas rotas y una brasa del color del ataque que se apaga; f va de 0 a 1
  const im = artGet('fx-quemado'), k = Math.min(1, f * 12) * Math.min(1, (1 - f) * 2.4), s = r * 1.25; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.85 * k;
  if (im) { g.save(); g.translate(x, y); g.rotate(sd * 2.7); g.drawImage(im, -s, -s, s * 2, s * 2); g.restore(); } else g.drawImage(cdSoft('8,6,8'), x - s, y - s, s * 2, s * 2);
  if (grieta && r > 14) { g.globalAlpha = 1; efGrieta(g, x, y, r * 0.95, 0.9 * k, sd, Math.min(1, f * 14)); }
  if (col) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.75 - f * 1.5); g.drawImage(cdSoft(col), x - r, y - r, r * 2, r * 2); } g.restore();
}
function efSalpicon(g, x, y, r, col, al, sd) {   // mancha de líquido en el suelo, con su sombra y un brillo húmedo
  const W = efHoja('fx-mancha', col, 384, 384); if (!W) return; const N = efHoja('fx-mancha', '#06121a', 384, 384), q = Math.floor(Math.abs(sd) * 7) % 4; g.save(); g.translate(x, y); g.rotate(sd * 3);
  g.globalAlpha = al * 0.4; g.drawImage(N, (q % 2) * 192, (q >> 1) * 192, 192, 192, -r * 1.42, -r * 1.42, r * 2.84, r * 2.84); g.globalAlpha = al; g.drawImage(W, (q % 2) * 192, (q >> 1) * 192, 192, 192, -r * 1.35, -r * 1.35, r * 2.7, r * 2.7); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.6; g.translate(x - r * 0.3, y - r * 0.34); g.rotate(-0.7); g.drawImage(cdSoft('255,255,255'), -r * 0.3, -r * 0.1, r * 0.6, r * 0.2); g.restore();
}
function efPringue(g, x, y, r, sd) {   // ralentizado: pisa un charco viscoso que se le pega a los pies
  const c = efEstHoja('charco', 160, (q, H) => { const b = k => { q.beginPath(); for (let i = 0; i <= 48; i++) { const a = i * TAU / 48, d = H * k * (0.82 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5 + 2)); q.lineTo(Math.cos(a) * d, Math.sin(a) * d * 0.78); } q.closePath(); }; q.fillStyle = 'rgba(8,30,62,.75)'; b(1.08); q.fill(); const G = q.createRadialGradient(-H * 0.2, -H * 0.25, H * 0.1, 0, 0, H); G.addColorStop(0, '#a8e6ff'); G.addColorStop(0.45, '#3a9fdc'); G.addColorStop(1, '#135a94'); q.fillStyle = G; b(0.98); q.fill(); q.strokeStyle = 'rgba(232,250,255,.85)'; q.lineWidth = 3.5; q.lineCap = 'round'; q.beginPath(); q.ellipse(-H * 0.12, -H * 0.08, H * 0.6, H * 0.42, 0, 3.4, 4.9); q.stroke(); });
  const p = 1 + 0.05 * Math.sin(game.t * 3 + sd), s = r * 1.62; g.save(); g.globalAlpha = 0.8; g.drawImage(c, x - s * p, y + r * 0.25 - s / p, s * 2 * p, s * 2 / p); g.restore();
}
const EF_BOTIN = ['botiquin', 'iman', 'bomba', 'furia', 'escudo', 'cofre', 'comida', 'moneda'];
function efBotin(g, it, x, y, col) {   // objeto del suelo: la pieza modelada (arte/enseres.py) flota sobre un charco de luz de su color, con motas que suben y un brillo que la cruza
  const im = artGet('fx-botin'), n = EF_BOTIN.indexOf(it.key); if (!im || n < 0) return false; const K = (im.naturalHeight || im.height), t = it.t + (it.bob || 0), low = OPT.fx === 'bajo', rgb = efRGB(col), nace = Math.min(1, it.t * 3.2), z = (it.key === 'comida' ? 20 : it.key === 'cofre' || it.key === 'bomba' ? 27 : 23) * (nace < 1 ? 0.3 + 0.7 * rkBack(nace) : 1) * (1 + 0.03 * Math.sin(t * 4)), al = 7 + 3 * Math.sin(t * 3) + (1 - nace) * 26;
  g.save(); g.globalAlpha = 0.5; g.drawImage(cdSoft('6,8,18'), x - z * 1.05 + al * 0.35, y - z * 0.6 + al * 0.5, z * 2.1, z * 1.6);
  g.globalAlpha = 0.55 + 0.15 * Math.sin(t * 4); g.drawImage(cdSoft(rgb), x - z * 1.7, y - z * 1.5 + 3, z * 3.4, z * 3.1); if (!low) { const h = efEstHoja('botin' + col, 160, (q, H) => { for (let i = 0; i < 3; i++) for (let k = 0; k < 30; k++) { const u = k / 29, a = i * TAU / 3 + u * 1.75; q.globalAlpha = Math.sin(Math.PI * u) * 0.95; q.strokeStyle = shade(col, 0.45); q.lineWidth = 1 + 5 * Math.sin(Math.PI * u) * u; q.beginPath(); q.arc(0, 0, H * 0.86, a, a + 0.075); q.stroke(); } }), R = z * 1.42; g.save(); g.translate(x, y + 2); g.rotate(t * 1.1); g.globalAlpha = 0.8; g.drawImage(h, -R, -R, R * 2, R * 2); g.restore();
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const v = t * 0.6 + i / 5, u = v % 1, a = i * 2.4 + Math.floor(v) * 1.9, s = 3.2 * Math.sin(Math.PI * u); g.globalAlpha = Math.sin(Math.PI * u); g.drawImage(cdSoft(rgb), x + Math.cos(a) * z * 0.95 - s, y + Math.sin(a) * z * 0.6 - u * 30 - s, s * 2, s * 2); } g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = 1; g.translate(x, y - al); g.rotate(Math.sin(t * 1.7) * 0.1); g.imageSmoothingQuality = 'high'; g.drawImage(im, n * K, 0, K, K, -z, -z, z * 2, z * 2);
  const b = (t * 0.45) % 1; if (!low && b < 0.2) { const q = Math.sin(b / 0.2 * Math.PI) * z * 0.5; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + b * 3, d = i % 2 ? q * 0.13 : q; g.lineTo(-z * 0.38 + Math.cos(a) * d, -z * 0.42 + Math.sin(a) * d); } g.fill(); }
  g.restore(); return true;
}
function efMoneda(g, x, y, s, giro, al = 1) {   // moneda modelada que voltea en el aire: el canto se ve cuando se pone de perfil
  const im = artGet('fx-botin'); if (!im) return false; const K = im.naturalHeight || im.height, c = Math.cos(giro), w = Math.max(0.1, Math.abs(c)), e = s * 0.2 * Math.sqrt(1 - c * c) * (Math.sin(giro * 2) < 0 ? -1 : 1); g.save(); g.globalAlpha *= al; g.translate(x, y); g.fillStyle = '#9a5a0a'; g.beginPath(); g.ellipse(e, 0, s * 0.84 * w + 0.8, s * 0.84, 0, 0, TAU); g.fill(); if (Math.abs(e) > 0.4) { g.fillStyle = '#d98f1c'; g.fillRect(Math.min(0, e), -s * 0.82, Math.abs(e), s * 1.64); } g.scale(w, 1); g.drawImage(im, 7 * K, 0, K, K, -s, -s, s * 2, s * 2);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.8 * Math.max(0, w - 0.75) * 4 * (0.5 + 0.5 * Math.sin(giro * 0.5)); g.drawImage(cdSoft('255,244,190'), -s * 0.7, -s * 0.8, s, s); g.restore(); return true;
}
function efGoton(g, x, y, r, col) {   // gota gorda de pintura que cae: cuerpo con volumen, cola que se estira y brillo húmedo
  const c = efEstHoja('goton' + col, 128, (q, H) => { const G = q.createRadialGradient(-H * 0.2, H * 0.02, H * 0.04, 0, H * 0.3, H * 0.66); G.addColorStop(0, shade(col, 0.5)); G.addColorStop(0.4, col); G.addColorStop(1, shade(col, -0.5)); q.fillStyle = G; q.beginPath(); q.moveTo(0, -H * 0.95); q.bezierCurveTo(H * 0.12, -H * 0.4, H * 0.58, -H * 0.1, H * 0.56, H * 0.34); q.bezierCurveTo(H * 0.54, H * 0.98, -H * 0.54, H * 0.98, -H * 0.56, H * 0.34); q.bezierCurveTo(-H * 0.58, -H * 0.1, -H * 0.12, -H * 0.4, 0, -H * 0.95); q.fill(); q.fillStyle = 'rgba(255,255,255,.8)'; q.beginPath(); q.ellipse(-H * 0.24, H * 0.16, H * 0.09, H * 0.2, 0.35, 0, TAU); q.fill(); });
  g.drawImage(c, x - r, y - r * 1.25, r * 2, r * 2.5);
}
const EF_LETRA = new Map(), efMezcla = (col, otro, k) => { const a = efRGB(col).split(","), b = efRGB(otro).split(","); return `rgb(${a.map((v, i) => Math.round(+v + (b[i] - v) * k)).join(",")})`; };
function efLetra(s, col, n) {   // rótulo o cifra ya dibujado a tamaño fijo: relleno con degradado, canto oscuro del mismo tono y filo de luz arriba. {c, w} en unidades de 48 px de letra
  const key = s + '|' + col + '|' + n; let o = EF_LETRA.get(key); if (o) return o; if (EF_LETRA.size > 420) EF_LETRA.clear();
  const F = 48, f = `italic 900 ${F}px "Segoe UI", system-ui, sans-serif`, c = document.createElement('canvas'); let q = c.getContext('2d'); q.font = f; const w = Math.ceil(q.measureText(s).width), M = 14; c.width = w + M * 2; c.height = F + M * 2; q = c.getContext('2d'); q.font = f; q.textBaseline = 'middle'; q.lineJoin = 'round'; const y = c.height / 2 + 1;
  q.lineWidth = 12; q.strokeStyle = 'rgba(8,6,14,.55)'; q.strokeText(s, M, y + 4); q.lineWidth = 10; q.strokeStyle = efMezcla(col, '#0a0612', 0.84); q.strokeText(s, M, y); const G = q.createLinearGradient(0, y - F * 0.4, 0, y + F * 0.42); G.addColorStop(0, efMezcla(col, '#ffffff', 0.8)); G.addColorStop(0.45, efMezcla(col, '#ffffff', 0.18)); G.addColorStop(0.52, col); G.addColorStop(1, n ? '#ff5a1f' : efMezcla(col, '#1a1030', 0.3)); q.fillStyle = G; q.fillText(s, M, y);
  o = { c, w, M }; EF_LETRA.set(key, o); return o;
}
function efTexto(g, t, x, y) {   // número de daño o aviso: salta con rebote, los números se abren en abanico y los críticos llevan un estallido detrás
  const s = t.txt, num = /^[-+×x]?[\d.,]+[kKM%]?!?$/.test(s), crit = num && s.endsWith('!'), u = t.t / t.life, k = Math.min(1, t.t / 0.16), pop = k < 1 ? 0.45 + 0.55 * rkBack(k) : 1, z = t.size * (crit ? 1.24 : num ? (texts.length > 24 ? 1.12 : 1.3) : 1.2) * pop * (crit ? 1.12 : 1) / 48; if (t._sg === undefined) t._sg = srnd(Math.round(t.x * 3.1), Math.round(t.y * 1.7)) - 0.5;
  const al = u < 0.65 ? 1 : Math.max(0, 1 - (u - 0.65) / 0.35); if (al <= 0) return; g.save(); g.globalAlpha = al; g.translate(x + (num ? t._sg * 34 * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2) : 0), y - (num ? Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.8) * 10 : 0));
  if (crit) { g.rotate(t._sg * 0.34); const r = t.size * 1.75 * pop * (1 - 0.25 * u), h = efEstHoja('critico', 128, (q, H) => { for (const [e, c] of [[1, '#7a1606'], [0.86, '#ff7a1a'], [0.6, '#ffd23a']]) { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 22; i++) { const a = i * TAU / 22, d = H * 0.97 * e * (i % 2 ? 0.56 : 0.8 + srnd(i, 77) * 0.2); q.lineTo(Math.cos(a) * d * 1, Math.sin(a) * d * 0.74); } q.closePath(); q.fill(); } }); g.globalAlpha = al * 0.9 * Math.max(0, 1 - u * 1.5); if (g.globalAlpha > 0.02) g.drawImage(h, -r * 1.25, -r * 1.25 - z * 13, r * 2.5, r * 2.5); g.globalAlpha = al; }
  g.scale(z, z); if (num) { let W = 0; const L = []; for (const c of s) { const l = efLetra(c, t.color, crit); L.push(l); W += l.w - 1.5; } let X = -W / 2; for (const l of L) { g.drawImage(l.c, X - l.M, -l.c.height / 2 - 14); X += l.w - 1.5; } } else { const l = efLetra(s, t.color, false); g.drawImage(l.c, -l.c.width / 2, -l.c.height / 2 - 14); }
  g.restore();
}
let efPompaCv = null;
function efPompa(g, x, y, r, al, sd) {   // pompa de jabón: película irisada, casi hueca en el centro, con el reflejo de una ventana y otro abajo
  if (!efPompaCv) { const S = 160, H = S / 2, R = H - 4, c = efPompaCv = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'); q.beginPath(); q.arc(H, H, R, 0, TAU); q.clip();
    let G = q.createRadialGradient(H, H, R * 0.3, H, H, R); G.addColorStop(0, 'rgba(214,244,255,.05)'); G.addColorStop(0.7, 'rgba(190,232,255,.16)'); G.addColorStop(0.9, 'rgba(200,236,255,.5)'); G.addColorStop(1, 'rgba(255,255,255,.85)'); q.fillStyle = G; q.fillRect(0, 0, S, S);
    q.lineWidth = 11; const I = ['255,150,205', '255,214,140', '150,255,214', '140,190,255', '212,160,255', '255,150,205']; for (let i = 0; i < 60; i++) { const u = i / 60 * 5, k = Math.floor(u), f = u - k, A = I[k].split(','), B = I[k + 1].split(','); q.strokeStyle = `rgba(${A.map((v, j) => Math.round(+v + (B[j] - v) * f)).join(',')},.5)`; q.beginPath(); q.arc(H, H, R - 7, i / 60 * TAU, (i + 1.3) / 60 * TAU); q.stroke(); }
    q.save(); q.translate(H - R * 0.42, H - R * 0.44); q.rotate(-0.75); q.scale(1, 0.6); G = q.createRadialGradient(0, 0, 0, 0, 0, R * 0.34); G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(0.5, 'rgba(255,255,255,.75)'); G.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = G; q.fillRect(-R, -R, R * 2, R * 2); q.restore();
    q.lineCap = 'round'; q.lineWidth = 5; q.strokeStyle = 'rgba(255,255,255,.6)'; q.beginPath(); q.arc(H, H, R * 0.76, 0.35, 1.15); q.stroke(); }
  const t = game.t * 5 + sd * 7, w = 1 + 0.06 * Math.sin(t); g.save(); g.globalAlpha *= al * 0.22; g.drawImage(cdSoft('10,30,60'), x - r + r * 0.35, y - r * 0.7 + r * 0.8, r * 2, r * 1.4); g.restore(); g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(Math.sin(t * 0.3) * 0.3); g.scale(w, 2 - w); g.drawImage(efPompaCv, -r, -r, r * 2, r * 2); g.restore(); return true;
}
// vuelo del dragón: la sombra se despega, las alas dejan dos hilos de aire, el pecho una cinta de plasma, y la boca carga la bola que soltará al posarse
function furiaVuelo(g, Q, cx, cy) {
  const x = Q.x - cx, y = Q.y - cy, a = Q.angle || 0, k = Math.min(1, Q.flyF * 3), low = OPT.fx === 'bajo', t = game.t; let H = Q._vuelo; if (!H || H.t > t || t - H.t > 0.3) H = Q._vuelo = { t: 0, p: [] };
  if (t - H.t > 0.016) { H.t = t; H.p.push([Q.x, Q.y, a, t]); while (H.p.length && t - H.p[0][3] > 0.55) H.p.shift(); }
  g.save(); g.globalAlpha = 0.42 * k; g.translate(x + 20, y + 30); g.rotate(a); g.drawImage(cdSoft('4,2,14'), -44, -54, 88, 108); g.restore();
  const n = H.p.length; if (n < 3 || Math.hypot(H.p[0][0] - Q.x, H.p[0][1] - Q.y) < 14) return; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [lado, w, col, al] of [[0, 34, '110,60,235', 0.5], [0, 15, '196,165,255', 0.85], [-46, 5, '205,225,255', 0.5], [46, 5, '205,225,255', 0.5]]) { const A = [], B = []; for (let i = 0; i < n; i++) { const q = H.p[i], u = (i + 1) / n, s = Math.sin(t * 9 - i * 0.7) * 5 * (1 - u) * (lado ? 0.4 : 1), nx = -Math.sin(q[2]), ny = Math.cos(q[2]), h = w * 0.5 * u * u, X = q[0] - cx + nx * (lado + s), Y = q[1] - cy + ny * (lado + s); A.push([X + nx * h, Y + ny * h]); B.push([X - nx * h, Y - ny * h]); }
    g.globalAlpha = al * k; g.fillStyle = `rgb(${col})`; const F = low ? A : efCurva(A, 9), D = low ? B : efCurva(B, 9); g.beginPath(); F.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); for (let i = D.length - 1; i >= 0; i--) g.lineTo(D[i][0], D[i][1]); g.closePath(); g.fill(); }
  if (!low) for (let i = 0; i < n; i += 3) { const q = H.p[i], u = i / n, r = 12 * (1 - u) + 5, d = (srnd(Math.floor(q[3] * 60), 4201) - 0.5) * 40; g.globalAlpha = 0.7 * u * k; g.drawImage(cdSoft('170,120,255'), q[0] - cx - Math.sin(q[2]) * d - r, q[1] - cy + Math.cos(q[2]) * d - r, r * 2, r * 2); } g.restore();
}
function drawGestos(cx, cy) {
  for (const Q of players) if (Q.flyF > 0 && !Q.dead) { const a = Q.angle || 0, u = 1 - Math.min(1, Q.flyF / 2.6), r = 4 + 12 * u + (Q.flyF < 0.6 ? 2.5 * Math.sin(game.t * 40) : 0), x = Q.x - cx + Math.cos(a) * 40, y = Q.y - cy + Math.sin(a) * 40;
    if (OPT.fx !== 'bajo') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const f = (game.t * 2.2 + srnd(i, 4211)) % 1, b = i * TAU / 8 + srnd(i, 4212), d = (1 - f) * (22 + r * 1.6); ctx.globalAlpha = f * 0.9; ctx.drawImage(cdSoft('186,150,255'), x + Math.cos(b) * d - 5, y + Math.sin(b) * d - 5, 10, 10); } ctx.restore(); } efBola(ctx, x, y, r, '#8b5cf6', 1, game.t * 3); ctx.globalAlpha = 1; }
  for (const o of RFX) if (o.k === 'finpacto') { const Q = o.q || o, x = Q.x - cx, y = Q.y - cy, u = o.t / o.life, e = 1 - (1 - u) ** 3;   // el pacto se cierra: el velo violeta se contrae y estalla en esquirlas
    ctx.save(); if (u < 0.4) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9 * (1 - u / 0.4); const s = 62 * (1 - u * 1.6); ctx.drawImage(cdSoft('150,70,255'), x - s, y - s, s * 2, s * 2); } efOnda(ctx, x, y, 14 + 62 * e, Math.min(0.95, u), '#a855f7', 1 - u, true);
    ctx.globalAlpha = Math.min(1, (1 - u) * 2); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + srnd(i, 4221) * 0.5, d = 16 + (44 + 26 * srnd(i, 4222)) * e, l = (9 + 7 * srnd(i, 4223)) * (1 - u); ctx.save(); ctx.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); ctx.rotate(a + u * 2); ctx.fillStyle = i % 2 ? '#5b21b6' : '#c4a0ff'; ctx.beginPath(); ctx.moveTo(l, 0); ctx.lineTo(0, l * 0.32); ctx.lineTo(-l * 0.7, 0); ctx.lineTo(0, -l * 0.32); ctx.fill(); ctx.restore(); } ctx.restore(); }
  for (const o of RFX) if (o.k === 'pompa') { const u = o.t / o.life, r = o.s * Math.min(1, 0.4 + u * 4), x = o.x - cx, y = o.y - cy; if (u < 0.86) efPompa(ctx, x, y, r, 1, o.sd); else { const f = (u - 0.86) / 0.14; ctx.save(); ctx.strokeStyle = '#eaf8ff'; ctx.lineCap = 'round'; ctx.lineWidth = 1.6 * (1 - f) + 0.3; ctx.globalAlpha = 1 - f; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + o.sd; ctx.moveTo(x + Math.cos(a) * r * (0.8 + f * 0.5), y + Math.sin(a) * r * (0.8 + f * 0.5)); ctx.lineTo(x + Math.cos(a) * r * (1 + f * 0.9), y + Math.sin(a) * r * (1 + f * 0.9)); } ctx.stroke(); ctx.restore(); } }   // pompas: flotan y revientan en gotitas
   // gesto al cambiar de arma: dos tajos cruzados, dos pistolas que giran y chisporrotean, o tres dardos que se abren en abanico
  const g = ctx; for (const o of RFX) if (o.k === 'gesto' && !o.q.dead) { const Q = o.q, x = Q.x - cx, y = Q.y - cy, u = o.t / o.life, a = Q.angle || 0, al = Math.min(1, (1 - u) * 3);
    if (o.g === 'katanas') for (const s of [1, -1]) { const v = clamp((u - (s < 0 ? 0.16 : 0)) / 0.8, 0, 1), k = 1 - (1 - Math.min(1, v * 2.2)) ** 3; if (v > 0 && v < 1) efTajo(g, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 74, a + s * (-1.25 + 2.5 * k), 2.3 * k + 0.2, s, v, '#ff5a4a', Math.min(1, (1 - v) * 2.4)); }
    if (o.g === 'katanas' && u < 0.8) { g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [1, -1]) { const v = clamp((u - (s < 0 ? 0.12 : 0)) / 0.5, 0, 1); if (v <= 0 || v >= 1) continue; const e = 1 - (1 - v) ** 3, b = a + s * 0.8, L = 118 * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)), px = x + Math.cos(a) * 30, py = y + Math.sin(a) * 30; g.save(); g.translate(px, py); g.rotate(b); g.globalAlpha = 1 - v * v; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-L * (0.4 + 0.6 * e), 0); g.quadraticCurveTo(0, -3.4 * (1 - v) - 1, L, 0); g.quadraticCurveTo(0, 3.4 * (1 - v) + 1, -L * (0.4 + 0.6 * e), 0); g.fill(); g.drawImage(cdSoft('190,215,255'), -L, -9, L * 2, 18); g.translate(L * (2 * e - 1), 0); avStar(g, 0, 0, 15 * (1 - v), game.t * 3); g.fill(); g.restore(); } g.restore(); }   // desenvaine: dos destellos de acero que se cruzan y una chispa que corre por el filo
    else if (o.g === 'pistolas') for (const s of [1, -1]) { const px = x + Math.cos(a) * 22 - Math.sin(a) * s * 13, py = y + Math.sin(a) * 22 + Math.cos(a) * s * 13; efTajo(g, px, py, 21, a + s * u * 13, 4.6, s, 0.1 + u * 0.8, '#d7dee9', al * 0.8); if (u > 0.55) efBoca(g, px + Math.cos(a) * 8, py + Math.sin(a) * 8, a + s * 0.12, '253,186,60', (u - 0.55) / 0.45, 46); }
    else for (let i = -1; i < 2; i++) { const p = Math.min(1, u * 2.6), e = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, b = a + i * 0.42 * e, d = 20 + 30 * e + (u > 0.72 ? (u - 0.72) * 260 : 0); efArma(g, 'dardo', x + Math.cos(b) * d, y + Math.sin(b) * d, 34, b); }
    g.globalAlpha = 1; }
  for (const Q of players) if (!Q.dead && Q.gatling > 0 && Q.c && Q.c.id === 'elastico' && cdSee(Q.x, Q.y, 90)) {   // marcha rápida: el cuerpo hierve, suelta vapor por los hombros y el suelo late en rosa
    const x = Q.x - cx, y = Q.y - cy, k = Math.min(1, Q.gatling * 2.5), a = Q.angle || 0, p = 0.5 + 0.5 * Math.sin(game.t * 17), n = OPT.fx === 'bajo' ? 4 : 9; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.32 + 0.3 * p) * k; g.drawImage(cdSoft('255,70,110'), x - 40 - 5 * p, y - 40 - 5 * p, 80 + 10 * p, 80 + 10 * p); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < n; i++) { const f = (game.t * 1.5 + i / n) % 1, s = i % 2 ? 1 : -1, b = a + Math.PI + s * (0.5 + 0.35 * srnd(i, 811)), d = 9 + 48 * f; efBocanada(g, x - Math.sin(a) * s * 12 + Math.cos(b) * d, y + Math.cos(a) * s * 12 + Math.sin(b) * d, 7 + 15 * f, f, '#ffeef0', 0.75 * k * Math.min(1, f * 6), i); } g.restore(); }
  for (const Q of players) if (!Q.dead && Q.c && Q.c.id === 'mono' && Q.tripleT > 0) { const x = Q.x - cx, y = Q.y - cy, k = Math.min(1, Q.tripleT * 2); if (!cdSee(Q.x, Q.y, 80)) continue; for (let i = 0; i < 3; i++) { const a = game.t * 3.4 + i * TAU / 3, d = 38 + 3 * Math.sin(game.t * 6 + i * 2); g.globalAlpha = 0.95 * k; efArma(g, 'dardo', x + Math.cos(a) * d, y + Math.sin(a) * d * 0.94, 25, a + 1.75); } g.globalAlpha = 1; }   // con el triple dardo puesto, los tres de repuesto le rondan
}
function drawPresas(cx, cy) {   // enemigo arponeado: la cadena lo trae a tirones y luego le queda enrollada mientras está aturdido
  const g = ctx; for (const o of RFX) if (o.k === 'presa') { const Q = o.q, e = o.e, u = Math.min(1, o.t / 0.26), v = 1 - (1 - u) ** 2, tx = o.x + (e.x - o.x) * v, ty = o.y + (e.y - o.y) * v; if (u < 1) efCadena(g, Q.x - cx, Q.y - cy, tx - cx, ty - cy, 9, game.t, 0.3 + 0.6 * u, 1);
    if (e.dead) continue; const x = e.x - cx, y = e.y - cy, r = e.r * 0.98, al = Math.min(1, (o.life - o.t) * 5) * Math.min(1, o.t * 9); for (const [a, h] of [[0.5, -0.32], [-0.42, 0.1], [0.36, 0.5]]) { const c = Math.cos(a), s = Math.sin(a), m = Math.sqrt(1 - h * h) * r; efCadena(g, x - c * m - s * h * r, y - s * m + c * h * r, x + c * m - s * h * r, y + s * m + c * h * r, 7, 0, 1, al); } }
}
