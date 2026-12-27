'use strict';
// =============================================================== Mapas con muros al azar: El Claro y el laberinto amarillo
// El plano cambia en cada partida (genClaro, genMaze), así que no hay una foto entera: el suelo son baldosas y los muros tramos modelados en 3D (arte/claro.py, arte/laberinto.py).
// `azar` en FT: genProps levanta los muros como siempre y ftGen solo añade lo fijo; `muros` los dibuja; `sinfoto`: no hay foto del mapa. Prefijo: mu
FT_DATA.laberinto = { wall: [], sol: [], agua: [], luz: [], fuego: [], copa: [], poza: [] };
let muLuces = null; const muBrillos = [];   // luces de los pasillos del Claro que se adivinan a través de la penumbra (las pinta drawMazeFog)
function muSuelo(g, cx, cy, hoja, S, elige) {   // baldosas de 208 px que casan entre sí, en la hoja de 5×3
  const im = artGet(hoja); g.fillStyle = FT[curBiome].bg; g.fillRect(0, 0, VW, VH); if (!im) return; const K = im.naturalWidth / 1040;
  for (let j = Math.floor(cy / S); j * S < cy + VH; j++) for (let i = Math.floor(cx / S); i * S < cx + VW; i++) { const v = elige(srnd(i * 91 + j * 37, 2601), srnd(i * 53 - j * 71, 2602)); g.drawImage(im, (v % 5) * 208 * K, Math.floor(v / 5) * 208 * K, 208 * K, 208 * K, i * S - cx, j * S - cy, S + 0.7, S + 0.7); if (hoja === 'claro-losas' && (v === 3 || v === 7 || v === 11)) muCharco(g, (i + 0.5) * S - cx, (j + 0.5) * S - cy, game.t, i * 7 + j * 13); }
}
function muCharco(g, x, y, t, n) {   // charco del laberinto: el cielo que asoma entre los muros se refleja y resbala, y del borde cae una gota que lo riza
  const low = OPT.fx === 'bajo'; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = t * (0.16 + i * 0.05) + i * 2.1 + n, X = x + Math.cos(a) * 16, Y = y + Math.sin(a * 0.8) * 13, r = 24 - i * 4; g.globalAlpha = 0.34; g.drawImage(cdSoft('150,190,205'), X - r, Y - r * 0.55, r * 2, r * 1.1); }
  g.globalCompositeOperation = 'source-over'; if (low) { g.restore(); return; }
  const T = 2.4 + srnd(n, 2611) * 1.6, c = t / T + srnd(n, 2612), k = Math.floor(c), u = (c - k) * T, a = srnd(k + n * 31, 2613) * TAU, d = srnd(k + n * 31, 2614) * 18, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d;
  if (u < 0.35) { const f = u / 0.35; g.globalAlpha = 0.35 * f; g.drawImage(cdSoft('6,14,16'), X - 5, Y - 4, 10, 8); g.globalAlpha = 0.9; g.fillStyle = '#e4f4f6'; g.beginPath(); g.ellipse(X - (1 - f) * 10, Y - (1 - f * f) * 30, 1.3 + (1 - f) * 1.2, 2.4 + (1 - f) * 1.6, 0, 0, TAU); g.fill(); }
  else for (let i = 0; i < 3; i++) { const f = (u - 0.35 - i * 0.2) / 1.5; if (f <= 0 || f >= 1) continue; const r = 2 + f * (38 - d) * (1 - i * 0.18), w = 2.4 * (1 - f) + 0.5; g.globalAlpha = 0.5 * (1 - f) * (1 - f); g.lineWidth = w; g.strokeStyle = '#0d1a1c'; g.beginPath(); g.arc(X + w * 0.5, Y + w * 0.6, r, 0, TAU); g.stroke(); g.globalAlpha = 0.85 * (1 - f); g.strokeStyle = '#d6ecf0'; g.beginPath(); g.arc(X, Y, r, Math.PI * 0.85, Math.PI * 1.75); g.stroke(); g.globalAlpha *= 0.4; g.beginPath(); g.arc(X, Y, r, 0, Math.PI * 0.55); g.stroke(); }
  g.restore();
}
function muSombras(g, L, dx, dy, col) {   // una sola mancha con la sombra de todos los muros a la vez: así no se oscurece donde se cruzan
  g.beginPath(); for (const w of L) { const x = w.x, y = w.y, X = x + w.w, Y = y + w.h; g.moveTo(x, y); g.lineTo(X, y); g.lineTo(X + dx, y + dy); g.lineTo(X + dx, Y + dy); g.lineTo(x + dx, Y + dy); g.lineTo(x, Y); g.closePath(); } g.fillStyle = col; g.fill('nonzero');
}
function muAbre(min = 9000) {   // las paredes al azar a veces se tapan las puertas unas a otras: se abre un hueco entre cada dos zonas incomunicadas
  const G = 16, M = 22, W = Math.ceil(WORLD.w / G), H = Math.ceil(WORLD.h / G), Z = new Int32Array(W * H), area = [0], pa = [0], D = 120;
  for (const w of mapWalls) for (let j = Math.max(0, Math.floor((w.y - M) / G)); j < H && j * G < w.y + w.h + M; j++) for (let i = Math.max(0, Math.floor((w.x - M) / G)); i < W && i * G < w.x + w.w + M; i++) { const x = i * G + G / 2, y = j * G + G / 2; if (x > w.x - M && x < w.x + w.w + M && y > w.y - M && y < w.y + w.h + M) Z[j * W + i] = -1; }
  for (let s = 0; s < Z.length; s++) { if (Z[s]) continue; const id = area.length, q = [s]; let n = 0; Z[s] = id; while (q.length) { const c = q.pop(), i = c % W; n++; if (i && !Z[c - 1]) { Z[c - 1] = id; q.push(c - 1); } if (i < W - 1 && !Z[c + 1]) { Z[c + 1] = id; q.push(c + 1); } if (c >= W && !Z[c - W]) { Z[c - W] = id; q.push(c - W); } if (c + W < Z.length && !Z[c + W]) { Z[c + W] = id; q.push(c + W); } } area.push(n * G * G); pa.push(id); }
  const raiz = i => { while (pa[i] !== i) i = pa[i] = pa[pa[i]]; return i; }, en = (x, y) => x < 0 || y < 0 || x >= WORLD.w || y >= WORLD.h ? -1 : Z[Math.floor(y / G) * W + Math.floor(x / G)], out = [];
  const cola = mapWalls.slice(); for (let k = 0; k < cola.length; k++) {
    const w = cola[k], hz = w.w > w.h, L = hz ? w.w : w.h, a = hz ? w.x : w.y, c = hz ? w.y + w.h / 2 : w.x + w.w / 2, e = (hz ? w.h : w.w) / 2 + M + 12; let corte = null;
    if (L > 60) for (let u = a + 20; u < a + L - 20 && corte === null; u += 16) {
      const p = hz ? en(u, c - e) : en(c - e, u), q = hz ? en(u, c + e) : en(c + e, u); if (p < 1 || q < 1 || area[p] < min || area[q] < min || raiz(p) === raiz(q)) continue;
      if (mapWalls.some(o => o !== w && (hz ? u > o.x - 20 && u < o.x + o.w + 20 && o.y < c + e && o.y + o.h > c - e : u > o.y - 20 && u < o.y + o.h + 20 && o.x < c + e && o.x + o.w > c - e))) continue;
      corte = u; pa[raiz(p)] = raiz(q);
    }
    if (corte === null) { out.push(w); continue; }
    const c0 = Math.max(a, corte - D / 2), c1 = Math.min(a + L, corte + D / 2); if (c0 - a > 8) cola.push(hz ? { ...w, w: c0 - a } : { ...w, h: c0 - a }); if (a + L - c1 > 8) cola.push(hz ? { ...w, x: c1, w: a + L - c1 } : { ...w, y: c1, h: a + L - c1 });
  }
  mapWalls = out;
}
const muVe = (w, m = 60) => w.x < cam.x + VW + m && w.y < cam.y + VH + m && w.x + w.w > cam.x - m && w.y + w.h > cam.y - m;
{ // --------------------------------------------------------------- El Claro
  const HOJA = 'claro-piezas', C = 2400, PO = 200; let nudos = null, nudosDe = null;
  const RESTO = [[370, 520, 100, 80], [472, 520, 70, 70], [604, 530, 156, 100], [740, 540, 116, 120], [860, 540, 70, 70]];
  const GEN = [[0, 26, [[2670, 2640], [2670, 2560], [2880, 2590], [2640, 2900]]], [3, 26, [[2160, 2300], [2260, 2250], [2340, 2380], [2050, 2420]]], [2, 34, [[2400, 1900], [2400, 2200], [2290, 2400], [1880, 2400]]], [5, 24, [[2480, 2640], [2560, 2470], [2620, 2400], [2880, 2390]]], [1, 24, [[2700, 2130], [2620, 2200], [2560, 2300]]], [7, 34, [[2130, 2190], [2200, 2240], [2260, 2170]]]];
  const SECTOR = [[2, 5], [0, 3, 1], [7, 2], [4, 3], [6, 0, 1], [5, 2], [7, 4], [1, 6, 3]];   // cada rumbo del laberinto tiene lo suyo, y así se sabe por dónde se anda: 0 campamento, 1 cesto de fuego, 2 raíces, 3 huesos, 4 zarpazo, 5 rosal, 6 escalera, 7 rejilla
  function resto(g, n, x, y, a, t, low) {
    if (n !== 4 && n !== 7) { g.globalAlpha = 0.34; const s = n === 1 ? 46 : 84; g.drawImage(cdSoft('8,12,10'), x - s + 8, y - s * 0.8 + 12, s * 2, s * 1.7); g.globalAlpha = 1; }
    const X = 130 + (n % 4) * 260, Y = 130 + (n >> 2) * 260; ftPiece(g, 'claro-restos', X, Y, 252, 252, x, y, 0.62, a); g.save(); g.globalCompositeOperation = 'lighter';
    if (n === 1 || n === 2 || n === 7) muBrillos.push([x, y, n === 1 ? '255,150,60' : n === 2 ? '90,220,220' : '70,230,160', n === 1 ? 120 : 74, t * (n === 1 ? 9 : 1.6) + x]);
    if (n === 1) { const f = 0.42 + 0.07 * Math.sin(t * 9 + x) * Math.sin(t * 5.3 + y); g.globalAlpha = f; g.drawImage(cdSoft('255,150,60'), x - 170, y - 170, 340, 340); g.globalAlpha = 1; g.translate(x, y + 2); g.scale(0.6, 0.6); cdFire(g, 0, 0, t + x * 0.01); }
    else if (n === 2) { g.globalAlpha = 0.3 + 0.08 * Math.sin(t * 1.6 + x); g.drawImage(cdSoft('90,220,220'), x - 100, y - 100, 200, 200); if (!low) for (let k = 0; k < 5; k++) { const f = (t * 0.22 + k / 5 + srnd(k, 2691)) % 1, u = k * 2.4 + x; g.globalAlpha = Math.sin(f * Math.PI) * 0.8; g.drawImage(cdSoft('170,255,240'), x + Math.cos(u) * 44 + Math.sin(t + k) * 7 - 6, y + Math.sin(u) * 40 - f * 34 - 6, 12, 12); } }
    else if (n === 7) { g.globalAlpha = 0.36 + 0.08 * Math.sin(t * 2 + y); g.drawImage(cdSoft('70,230,160'), x - 78, y - 78, 156, 156); if (!low) for (let k = 0; k < 3; k++) { const f = (t * 0.25 + k / 3) % 1, r = 12 + f * 30; g.globalAlpha = 0.2 * Math.sin(f * Math.PI); g.drawImage(cdSoft('170,240,210'), x + Math.sin(k * 3 + t * 0.6) * 12 - r, y - f * 40 - r, r * 2, r * 2); } }
    g.restore(); g.globalAlpha = 1;
  }
  const CL_GENTE = [[5, 2352, 1996, Math.PI, 0.56], [1, 2050, 2378, -1.75, 0.56], [3, 2712, 2566, -1.57, 0.54], [0, 2574, 2836, 2.6, 0.56], [4, 2478, 2982, -1.3, 0.5], [6, 2320, 2492, 0.75, 0.56]], CL_ARQ = [715, 65], CL_VELAS = [[-38, 14], [-26, 18], [-14, 14], [18, 15], [30, 19], [42, 13]];
  function clOficios(g, t, low) {   // los oficios de la pradera: tejer, ensayar la carrera, tirar con arco, hornear, cuidar las colmenas…
    for (const [i, x, y, a, k] of CL_GENTE) ftWalker(g, 'gente', 65 + i * 130, 65, 130, [x, y, a + Math.sin(t * (i === 1 ? 3.4 : 0.7) + x) * (i === 1 ? 0.2 : 0.06), 0], t, k, 1, x);
    if (cdSee(2296, 1965, 60)) { const f = t * 0.8, u = Math.floor(f) % 2 ? 1 - f % 1 : f % 1, q = clamp((u - 0.2) / 0.6, 0, 1); g.fillStyle = 'rgba(20,14,8,.4)'; g.fillRect(2267 + q * 44, 1972, 16, 4); g.fillStyle = '#c8482e'; g.fillRect(2266 + q * 44, 1969, 16, 4.4); g.fillStyle = '#ffd9b0'; g.fillRect(2272 + q * 44, 1970, 4, 2.4); }   // la lanzadera va y viene
    if (cdSee(2538, 2128, 130)) {   // un corredor ensaya las vallas y se vuelve trotando
      const L = 196, T = 4.6, f = (t % T) / T, ida = f < 0.56, u = ida ? f / 0.56 : 1 - (f - 0.56) / 0.44, d = -98 + u * L, v = ida ? -30 : -66, c = Math.cos(-0.72), s = Math.sin(-0.72); let h = 0; if (ida) for (const q of [-54, -20, 14]) h = Math.max(h, 1 - ((d - q + 3) / 17) ** 2);
      const x = 2538 + d * c - v * s, y = 2128 + d * s + v * c; g.globalAlpha = 0.34; g.drawImage(cdSoft('10,12,8'), x + 4 + h * 9 - 15, y + 5 + h * 11 - 13, 30, 26); g.globalAlpha = 1; ftWalker(g, 'gente', 65 + 130, 65, 130, [x, y - h * 7, -0.72 + (ida ? 0 : Math.PI), 1], t * 1.7, 0.52 + h * 0.07, 1, 7); }
    if (cdSee(2770, 1866, 130)) {   // quien practica con el arco: tensa, suelta y la flecha se clava
      const n = Math.floor(t / 3.2), f = (t / 3.2) % 1, B = n % 2 ? [2836, 1894] : [2828, 1838], A = [2718, 1866], a = Math.atan2(B[1] - A[1], B[0] - A[0]), fl = (x, y) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#8a5e3a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-22, 0); g.lineTo(0, 0); g.stroke(); g.fillStyle = '#f4eee0'; g.fillRect(-23, -2.6, 7, 1.8); g.fillRect(-23, 0.8, 7, 1.8); g.restore(); };
      ftWalker(g, 'camping-piezas', ...CL_ARQ, 130, [A[0], A[1], a - (f > 0.5 && f < 0.56 ? 0.06 : 0), 0], t, 0.56, 1, 3); if (f > 0.5) { const q = Math.min(1, (f - 0.5) / 0.07), w = q >= 1 && f < 0.66 ? Math.sin(t * 70) * 1.2 * (1 - (f - 0.57) / 0.09) : 0; g.globalAlpha = f > 0.92 ? (1 - f) / 0.08 : 1; fl(A[0] + 14 + (B[0] - A[0] - 14) * q, A[1] + (B[1] - A[1]) * q + w); g.globalAlpha = 1; } }
    if (cdSee(1864, 2752, 90)) for (let i = 0; i < (low ? 5 : 14); i++) { const a = t * (0.9 + srnd(i, 2661) * 0.8) * (i % 2 ? 1 : -1) + i * 1.7, x = 1872 + Math.cos(a) * (12 + srnd(i, 2662) * 34) + Math.sin(t * 5 + i) * 3, y = 2718 + (i % 3) * 34 + Math.sin(a * 1.3) * (8 + srnd(i, 2663) * 22) + Math.cos(t * 6 + i) * 2.4; g.globalAlpha = 0.3; g.fillStyle = '#0c140a'; g.fillRect(x + 4, y + 6, 4, 2.4); g.globalAlpha = 0.65; g.fillStyle = '#f4faff'; circleEn(g, x, y - 1.8, 2.3); circleEn(g, x, y + 1.8, 2.3); g.globalAlpha = 1; g.fillStyle = '#ffc93a'; circleEn(g, x, y, 2.1); g.fillStyle = '#3a2410'; g.fillRect(x - 0.6, y - 2, 1.2, 4); }   // abejas
    if (cdSee(2506, 2960, 90)) for (const [n, [x, y]] of CL_VELAS.entries()) { g.globalAlpha = 0.32 + 0.12 * Math.sin(t * 9 + n * 2) * Math.sin(t * 5.3 + n); g.drawImage(cdSoft('255,196,110'), 2506 + x - 15, 2944 + y - 15, 30, 30); } g.globalAlpha = 1;
    if (!low && cdSee(2320, 2470, 90)) for (let i = 0; i < 3; i++) { const f = (t * 0.32 + i / 3) % 1; g.globalAlpha = Math.sin(Math.PI * f) * 0.9; efNota(g, 2334 + i * 9 + Math.sin(t * 2 + i) * 7, 2484 - f * 52, 7, ['#ffe27a', '#9be8ff', '#ffb0c8'][i], i % 2 === 1, Math.sin(t * 2 + i) * 0.2); } g.globalAlpha = 1;   // la canción junto a la hoguera
    if (cdSee(2228, 2600, 110)) for (let i = 0; i < (low ? 2 : 5); i++) { const f = (t * 0.2 + i / 5) % 1; efBocanada(g, 2228 + Math.sin(t * 0.6 + i) * 6 * f + f * 22, 2620 - f * 66, 7 + 18 * f, f, '#d8d4cc', 0.42 * Math.sin(Math.PI * Math.min(1, f * 1.5)), i); } g.globalAlpha = 1;   // humo del horno
  }
  const fuera = (x, y) => Math.abs(x - C) > 660 || Math.abs(y - C) > 660;
  FT.claro = {
    bg: '#2e342c', azar: true,
    bajo(g, cx, cy, t, low) { muSuelo(g, cx, cy, 'claro-losas', 208, (a, b) => a < 0.5 ? [0, 2, 5, 8, 10, 14][Math.floor(b * 6)] : [1, 3, 4, 6, 7, 9, 11, 12, 13, 1, 4, 6, 9, 12, 13, 1, 4, 6, 9, 12][Math.floor(b * 20)]); g.save(); g.translate(-cx, -cy); muSombras(g, mapWalls.filter(w => w.stone && !w.gate && muVe(w, 90)), 24, 32, 'rgba(8,14,12,.44)'); g.restore(); },   // las sombras van antes que la foto: la de la muralla cae fuera
    ground(g, t, low) {
      muBrillos.length = 0; for (let j = Math.floor(cam.y / PO); j * PO < cam.y + VH + 100; j++) for (let i = Math.floor(cam.x / PO); i * PO < cam.x + VW + 100; i++) {   // lo que dejaron otros corredores, siempre en el mismo sitio
        const h = srnd(i * 31 + j * 57, 2611); if (h > 0.36) continue; const x = (i + 0.5 + (srnd(i, j + 2612) - 0.5) * 0.16) * PO, y = (j + 0.5 + (srnd(j, i + 2613) - 0.5) * 0.16) * PO; if (!fuera(x, y)) continue; const k = Math.floor(srnd(i * 7 + j, 2614) * 5), z0 = srnd(i + j * 3, 2615);
        if (h > 0.1) { const Z = Math.floor((Math.atan2(y - C, x - C) / TAU + 1) * 8) % 8, q = SECTOR[Z], n = srnd(i * 13 - j * 5, 2616) < 0.72 ? q[Math.floor(srnd(i * 3 + j * 11, 2617) * q.length)] : Math.floor(srnd(j * 17 + i, 2618) * 8), giro = n === 1 || n === 7 ? 0 : Math.floor(z0 * 4) * Math.PI / 2 + (srnd(j, i + 2619) - 0.5) * 0.3; if (cdSee(x, y, 210)) resto(g, n, x, y, giro, t, low); continue; }
        const R = RESTO[k]; g.globalAlpha = 0.4; g.drawImage(cdSoft('8,12,10'), x - R[2] * 0.42, y - R[3] * 0.32, R[2], R[3] * 0.9); g.globalAlpha = 1; ftPiece(g, HOJA, ...R, x, y, k === 4 ? 0.7 : 0.8, k === 4 ? 0 : (z0 - 0.5) * 0.9);
        if (k === 4) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.42 + 0.08 * Math.sin(t * 9 + i) * Math.sin(t * 5 + j); g.drawImage(cdSoft('255,190,100'), x - 100, y - 100, 200, 200); g.restore(); } }
      if (!cdSee(C, C, 1300)) return;
      if (epKit) { epKit.picotea(g, t, 'gallina', 2290, 2745, [70, 60], 0.42, low ? 3 : 6, 2621); epKit.picotea(g, t, 'oveja', 2040, 2690, [60, 26], 0.62, 1, 2631); epKit.picotea(g, t, 'oveja', 2150, 2800, [50, 24], 0.6, 2, 2641); }
      for (const [n, [i, sp, P]] of GEN.entries()) ftWalker(g, 'gente', 65 + (i % 8) * 130, 65, 130, ftWalk(P, t + n * 9, sp), t, i > 6 ? 0.42 : 0.6, 1, n + 180);
      clOficios(g, t, low);
      for (let i = 0; i < 3; i++) { const a = t * 0.12 + i * 2.1, x = 2750 + Math.cos(a) * 26, y = 2280 + Math.sin(a) * 22; if (!cdSee(x, y, 30)) continue; g.globalAlpha = 0.5; g.strokeStyle = '#e8fff8'; g.lineWidth = 1.2; for (const q of [0, 0.5]) { const f = (t * 0.6 + q + i) % 1; g.globalAlpha = 0.4 * (1 - f); efCirc(g, x, y, 5 + f * 12); } g.globalAlpha = 1; ftPiece(g, HOJA, 960, 540, 60, 60, x, y, 0.62, a + Math.PI / 2); }
    },
    muros(ctx2, cx, cy) {
      const g = ctx2, t = game.t; if (nudosDe !== baseWalls) { nudosDe = baseWalls; const M = new Map(); for (const w of baseWalls) if (w.stone && !w.big) { const h = w.w > w.h, n = Math.round((h ? w.w : w.h) / PO); for (let k = 0; k <= n; k++) { const x = w.x + 17 + (h ? k * PO : 0), y = w.y + 17 + (h ? 0 : k * PO); M.set(x + ',' + y, [x, y]); } } nudos = [...M.values()]; }
      g.save(); g.translate(-cx, -cy); const L = mapWalls.filter(w => w.stone && !w.big && !w.gate && muVe(w, 90)), G = game.gates || CLARO_GATES || [], gf = game.gateF || 0;
      for (const w of L) { const h = w.w > w.h, v = Math.floor(srnd(w.x * 3 + w.y * 7, 2651) * 8); if (h) ftPiece(g, HOJA, 30 + (v % 4) * 258 + 100, 40 + (v >> 2) * 96, 236, 92, w.x + w.w / 2, w.y + 17, 1); else ftPiece(g, HOJA, 45 + v * 92, 320, 88, 236, w.x + 17, w.y + w.h / 2, 1); }
      for (const [x, y] of nudos) if (cdSee(x, y, 40)) { const v = Math.floor(srnd(x + y * 3, 2652) * 4); ftPiece(g, HOJA, 800 + (v % 2) * 100, 260 + (v >> 1) * 110, 74, 74, x, y, 1); }
      if (gf > 0.01) for (const w of G) { if (!muVe(w, 90)) continue; const h = w.w > w.h, X = w.x + w.w / 2, Y = w.y + w.h / 2, o = (1 - gf) * 134, tr = gf < 0.99 ? Math.sin(t * 60) * 1.4 : 0; g.save(); g.beginPath(); g.rect(w.x - (h ? 0 : 6), w.y - (h ? 6 : 0), w.w + (h ? 0 : 44), w.h + (h ? 44 : 0)); g.clip(); for (const s of [-1, 1]) { const x = X + (h ? s * (65 + o) : tr), y = Y + (h ? tr : s * (65 + o)); g.fillStyle = 'rgba(6,10,8,.45)'; g.fillRect(x - (h ? 66 : 29) + 16, y - (h ? 29 : 66) + 20, h ? 132 : 58, h ? 58 : 132); ftPiece(g, HOJA, h ? 90 : 230, h ? 520 : 540, h ? 136 : 62, h ? 62 : 136, x, y, 1); } g.restore(); if (gf < 0.98) for (let k = 0; k < 3; k++) ftSmoke(g, X + (h ? (k - 1) * 90 : 0), Y + (h ? 0 : (k - 1) * 90), t, '190,184,168', 0.8, k * 0.3); }
      g.restore(); g.globalAlpha = 1;
    },
    air(g, t, low) {
      if (cdSee(C, C + 120, 160)) ftSmoke(g, C, C + 96, t, '200,196,190', 0.9, 0.2);
      if (epKit && cdSee(C, C, 900) && !low) epKit.motas(g, 26, 2661, 10, 9, ['#fff4c0', '#d8f0b0'], 1.3, 0.5);
      for (let i = 0; i < (low ? 2 : 6); i++) { const u = t * (0.2 + srnd(i, 2671) * 0.16) + i * 2, x = C + Math.cos(u) * (260 + i * 46) + Math.sin(u * 3.1) * 40, y = C + Math.sin(u * 1.3) * (250 + i * 40); if (cdSee(x, y, 20)) ftMari(g, x, y, u * 2, 0.7, t, i, ['#ffd05a', '#ff9ad0', '#8ad8ff'][i % 3], '#ffffff'); }
      const n = game.night || 0; if (n > 0.1) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (low ? 8 : 26); i++) { const u = t * 0.3 + i * 1.7, x = C + (srnd(i, 2681) - 0.5) * 1120 + Math.sin(u) * 30, y = C + (srnd(i, 2682) - 0.5) * 1120 + Math.cos(u * 1.3) * 26; if (!cdSee(x, y, 20)) continue; g.globalAlpha = n * (0.4 + 0.5 * Math.sin(t * 2.4 + i * 2)); if (g.globalAlpha > 0.02) g.drawImage(cdSoft('210,255,120'), x - 13, y - 13, 26, 26); } g.restore(); g.globalAlpha = 1; }   // luciérnagas
    },
  };
}
const LB_A = 1248, LB_B = 1872, LB_C = [null, [624, 624], [2496, 624], [624, 2496], [2496, 2496]];   // el pasillo amarillo hace una cruz de 624 de ancho; fuera quedan cuatro salas de esquina, y LB_C es el centro de cada una
function lbZona(x, y) { const a = x < LB_A ? 0 : x > LB_B ? 1 : -1, b = y < LB_A ? 0 : y > LB_B ? 1 : -1; return a < 0 || b < 0 ? 0 : 1 + a + 2 * b; }   // 0 pasillo amarillo · 1 piscina interior · 2 sótano sin luz · 3 oficina azul · 4 sala de fiestas
{ // --------------------------------------------------------------- Laberinto amarillo
  const luzes = {}, luzTecho = (rgb = '255,238,168') => {   // la luz de una pantalla de fluorescentes sobre la moqueta: un rectángulo que se deshace en los bordes, no un círculo
    if (luzes[rgb]) return luzes[rgb]; const [cr, cg, cb] = rgb.split(',').map(Number), c = document.createElement('canvas'), W = 170, H = 130; c.width = W; c.height = H; const q = c.getContext('2d'), d = q.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = Math.max(0, Math.abs(x - W / 2 + 0.5) - 34) / 50, dy = Math.max(0, Math.abs(y - H / 2 + 0.5) - 16) / 48, k = clamp(1 - Math.hypot(dx, dy), 0, 1), v = k * k * (3 - 2 * k), i = (y * W + x) * 4; d.data[i] = cr; d.data[i + 1] = cg; d.data[i + 2] = cb; d.data[i + 3] = v * 255; }
    q.putImageData(d, 0, 0); return (luzes[rgb] = c); };
  muLuces = (g, cx, cy) => {
    const G = 260, t = game.t; g.save(); g.translate(-cx, -cy); g.globalCompositeOperation = 'lighter';
    for (let j = Math.floor(cy / G) - 1; j * G < cy + VH + 80; j++) for (let i = Math.floor(cx / G) - 1; i * G < cx + VW + 80; i++) {
      const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1, x = (i + 0.5) * G, y = (j + 0.5) * G; if (h < 0.12) continue;   // fundido
      const z = lbZona(x, y); if (z === 2 && h < 0.9) continue;   // en el sótano casi todos están rotos
      let a = 0.32; if (h < 0.2) a = Math.sin(t * 37 + i) > 0.3 || Math.sin(t * 3.1 + j) > 0.8 ? 0.05 : 0.32; g.globalAlpha = a * (0.94 + 0.06 * Math.sin(t * 50 + h * 9)); g.drawImage(luzTecho(z === 1 ? '190,240,246' : z === 3 ? '206,226,255' : z === 4 ? ['255,140,200', '130,224,255', '255,214,120'][Math.floor(h * 60) % 3] : undefined), x - 170, y - 130, 340, 260);
    } g.restore(); g.globalAlpha = 1;
  };
  const HOJA = 'laberinto-piezas', SALAS = 'laberinto-salas', PLAZAS = 'laberinto-plazas', MU = [[130, 66, 40], [50, 50, 17], [146, 90, 38], [130, 84, 36], [54, 60, 18], [90, 90, 15], [90, 90, 32], [100, 90, 36], [90, 80, 32], [60, 70, 12], [60, 60, 19], [50, 50, 17],
    [130, 56, 30], [92, 92, 26], [146, 146, 30], [150, 124, 50], [84, 72, 34], [124, 86, 46], [98, 94, 42], [104, 92, 46], [104, 56, 34], [102, 88, 38], [138, 118, 54], [142, 142, 60], [132, 66, 42], [114, 92, 40], [118, 60, 36], [68, 88, 38], [140, 140, 68], [116, 70, 42], [110, 92, 22], [74, 72, 38]];   // ancho y alto de la celda y radio que choca
  let lbPz = null, lbPzW = null; const FV = [null, [0, 0, 1, 4, 0, 2, 3, 4, 0, 1, 0, 3], [0, 0, 2, 0, 3, 1, 4, 0, 0, 1, 0, 0], [0, 0, 1, 0, 3, 0, 2, 0, 4, 0, 1, 0], [0, 3, 0, 4, 1, 2, 3, 1, 0, 1, 3, 0]];
  function lbBaldosa(i, j, z) {   // qué dibujo toca en cada casilla de sala; una piscinita, un sumidero o una franja solo salen donde no los pisa un muro ni la plaza
    if (lbPzW !== mapWalls) { lbPz = new Map(); lbPzW = mapWalls; } const k = i * 64 + j; let v = lbPz.get(k); if (v !== undefined) return v;
    v = FV[z][Math.floor(srnd(i * 53 - j * 71, 2602) * 12)]; const x = i * 208, y = j * 208; if ((z === 1 || z === 2) && v && (v < 4) && (mapWalls.some(w => w.x < x + 200 && w.x + w.w > x + 8 && w.y < y + 200 && w.y + w.h > y + 8) || Math.hypot(x + 104 - LB_C[z][0], y + 104 - LB_C[z][1]) < 250)) v = 0; lbPz.set(k, v); return v;
  }
  function lbAgua(g, x, y, R, t, sd) {   // red de luz que baila en el agua, dentro de un cuadro de lado 2R
    if (OPT.fx === 'bajo') return; g.save(); g.beginPath(); g.roundRect(x - R, y - R, R * 2, R * 2, 12); g.clip(); lbRed(g, x, y, R, t, sd); g.restore();
  }
  function lbRed(g, x, y, R, t, sd) { g.globalCompositeOperation = 'suma'; g.lineCap = 'round'; for (let c = 0; c < 2; c++) { g.strokeStyle = c ? 'rgba(220,255,255,.5)' : 'rgba(150,240,245,.32)'; g.lineWidth = c ? 1.3 : 3.4; g.beginPath(); for (let a = -R; a < R + 26; a += 26) for (let b = -R; b < R + 26; b += 26) { const p = (i, j) => [x + i + 9 * Math.sin(t * 1.3 + j * 0.09 + i * 0.05 + sd), y + j + 9 * Math.cos(t * 1.1 + i * 0.08 - j * 0.04 + sd * 2)], [x0, y0] = p(a, b), [x1, y1] = p(a + 26, b), [x2, y2] = p(a, b + 26), k = 5 * Math.sin(t * 0.9 + a + b); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + k, x1, y1); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x2) / 2 + k, (y0 + y2) / 2, x2, y2); } g.stroke(); } g.globalCompositeOperation = 'source-over'; }
  function lbPenumbra(g, t) {   // el sótano está a oscuras: más negro cuanto más adentro, y se queda en el suelo para que se vea bien a quien ande por él
    const x = LB_B, w = WORLD.w - LB_B, h = LB_A; if (cam.x + VW < x || cam.y > h) return; const G = g.createRadialGradient(LB_C[2][0], LB_C[2][1], 60, LB_C[2][0], LB_C[2][1], 560); G.addColorStop(0, 'rgba(30,8,4,.2)'); G.addColorStop(0.35, 'rgba(8,9,20,.42)'); G.addColorStop(1, 'rgba(6,7,18,.5)'); g.fillStyle = G; g.fillRect(x, 0, w, h);
  }
  function lbPlaza(g, o, t, low) {
    const x = o.x, y = o.y, P5 = (i, a = 0, k = 1) => ftPiece(g, PLAZAS, 170 + (i % 3) * 340, 170 + Math.floor(i / 3) * 340, 336, 336, x, y, k, a); g.globalAlpha = 0.5; g.drawImage(cdSoft('10,10,24'), x - 158, y - 146, 336, 336); g.globalAlpha = 1;
    if (o.v === 1) {   // piscina: la luz del agua, ondas que nacen y tres patos a la deriva
      P5(0); g.save(); g.beginPath(); g.arc(x, y, 109, 0, TAU); g.clip(); if (!low) { lbRed(g, x, y, 112, t, 3); g.strokeStyle = '#e8ffff'; for (let i = 0; i < 4; i++) { const u = (t * 0.32 + i * 0.25) % 1, n = Math.floor(t * 0.32 + i * 0.25), a = srnd(n * 7 + i, 2611) * TAU, d = 74 * srnd(n * 5 + i, 2612); g.globalAlpha = 0.5 * (1 - u); g.lineWidth = 1.6; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 4 + u * 26, 3 + u * 22, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; } g.restore();
      for (let i = 0; i < 3; i++) { const a = t * (0.09 + i * 0.03) + i * 2.2, d = [78, 44, 70][i] + 8 * Math.sin(t * 0.5 + i), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, k = [0.34, 0.2, 0.2][i]; g.globalAlpha = 0.35; g.drawImage(cdSoft('0,40,60'), X - 90 * k, Y - 78 * k, 190 * k, 176 * k); g.globalAlpha = 1; ftPiece(g, SALAS, 290 + 3 * 164, 270, 162, 162, X, Y + Math.sin(t * 2 + i) * 1.2, k, a + Math.PI / 2 + 0.25 * Math.sin(t * 0.8 + i)); }
    } else if (o.v === 2) {   // caldera: respira, se le ve el fuego por las rejillas y echa vapor por la chimenea
      const f = 0.6 + 0.25 * Math.sin(t * 2.1) + 0.15 * Math.sin(t * 11.3) * Math.sin(t * 7.1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * f; g.drawImage(cdSoft('255,92,24'), x - 290, y - 290, 580, 580); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; P5(1, 0, 1 + 0.006 * Math.sin(t * 2.1)); g.globalCompositeOperation = 'lighter'; for (const a of [0, 3.4]) { const X = x + 40 * Math.cos(a), Y = y + 40 * Math.sin(a); g.globalAlpha = 0.85 * f; g.drawImage(cdSoft('255,130,40'), X - 34, Y - 34, 68, 68); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    } else if (o.v === 3) { P5(2); if (!low) { g.globalCompositeOperation = 'suma'; g.globalAlpha = 0.3 + 0.04 * Math.sin(t * 0.7); g.drawImage(cdSoft('255,244,206'), x - 210, y - 210, 420, 420); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }   // jardín interior bajo una claraboya
    else {   // tiovivo: gira solo, y las bombillas del borde se persiguen
      P5(3); P5(4, t * 0.45, 1); if (!low) { g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, on = ((k - Math.floor(t * 7)) % 4 + 4) % 4 === 0; if (!on) continue; g.globalAlpha = 0.9; g.drawImage(cdSoft(['255,214,90', '110,232,232', '255,130,190'][k % 3]), x + 130 * Math.cos(a) - 13, y + 130 * Math.sin(a) - 13, 26, 26); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    }
  }
  function lbVida(g, o, q, t, low) {   // lo que se mueve o alumbra en cada mueble de las salas
    if (low) return; const L = (rgb, dx, dy, r, a) => { const c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), X = o.x + dx * c - dy * s, Y = o.y + dx * s + dy * c; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(cdSoft(rgb), X - r, Y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; return [X, Y]; };
    if (q === 9) { const [X, Y] = L('255,50,30', 30, 24, 60, 0.4 + 0.2 * Math.sin(t * 6 + o.x)); const a = t * 3.2 + o.y; g.globalCompositeOperation = 'lighter'; for (const s of [0, Math.PI]) { const im = hazLuz('255,60,36'); g.save(); g.translate(X, Y); g.rotate(a + s); g.globalAlpha = 0.5; g.drawImage(im, 2, -46, 190, 92); g.restore(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }   // sirena de emergencia: dos haces que barren la sala a oscuras
    else if (q === 5) L('255,170,60', 24, -20, 34, 0.35 + 0.15 * Math.sin(t * 9 + o.x));
    else if (q === 10) L('120,200,255', 26, -22, 46, 0.24 + 0.03 * Math.sin(t * 13));
    else if (q === 12) { for (let k = 0; k < 6; k++) if (srnd(Math.floor(t * 5) + k * 7 + Math.floor(o.x), 2621) > 0.45) L(k % 3 ? '90,240,150' : '255,190,70', -52 + k * 20, 26, 9, 0.9); }
    else if (q === 15) L(['60,210,255', '255,100,190', '255,224,90'][Math.floor(t * 1.6 + o.x) % 3], 0, -4, 50, 0.36 + 0.06 * Math.sin(t * 21));
    else if (q === 17) for (let k = 0; k < 5; k++) { const a = k * TAU / 5; L('255,190,70', -8 + 7 * Math.cos(a), 7 * Math.sin(a), 10 + 2 * Math.sin(t * 13 + k * 3), 0.8); }
    else if (q === 19) L('255,214,90', 0, 0, 54, 0.26 + 0.1 * Math.sin(t * 4 + o.y));
  }
  function lbAire(g, t, low) {   // por encima de todo: el vapor de la caldera, el sol de la claraboya y las luces de colores que dan vueltas por la fiesta. El origen ya es el del mundo
    if (low) return; const [ax, ay] = LB_C[2], [bx, by] = LB_C[4];
    if (cdSee(ax, ay, 220)) for (let i = 0; i < 7; i++) { const u = (t * 0.3 + i / 7) % 1; efBocanada(g, ax + 16 * Math.sin(i * 2 + t * 0.5) * u + 30 * u, ay - 96 * u, 16 + 40 * u, u, '#a8a4a4', 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.4)), i); }
    if (cdSee(bx, by, 760)) { g.save(); g.beginPath(); g.rect(LB_B, LB_B, WORLD.w - LB_B, WORLD.h - LB_B); g.clip(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const a = t * (0.16 + 0.05 * (i % 3)) * (i % 2 ? 1 : -1) + i * 2.4, d = 150 + 560 * srnd(i, 2631), X = bx + Math.cos(a) * d, Y = by + Math.sin(a) * d, r = 20 + 12 * srnd(i, 2632); if (!cdSee(X, Y, 40)) continue; g.globalAlpha = 0.3; g.drawImage(cdSoft(['255,110,180', '100,224,240', '255,214,90', '150,240,110'][i % 4]), X - r * 1.4, Y - r, r * 2.8, r * 2); } g.restore(); g.globalAlpha = 1; }
  }
  FT.laberinto = {
    bg: '#a8964c', azar: true, sinfoto: true,
    gen() {   muAbre();   // y luego, los muebles abandonados: los reparte quien crea la partida y viajan con el resto del mapa
      for (let z = 1; z < 5; z++) props.push({ kind: 'lbplaza', x: LB_C[z][0], y: LB_C[z][1], v: z, s: 1, solid: [0, 132, 104, 104, 128][z], low: z === 1 });   // la pieza grande de cada sala; los disparos pasan por encima del agua
      const DE = [[2, 2, 5, 8, 8, 9, 10, 7, 1, 11, 6, 0], null, null, [12, 12, 13, 13, 14, 15, 16, 0, 1, 3, 4, 6].map(v => v > 11 ? v + 10 : v), null]; for (const z of [1, 2, 4]) DE[z] = [0, 1, 2, 3, 4].map(q => 12 + (z - 1) * 5 + q);
      for (let k = 0, n = 0; k < 3600 && n < 420; k++) { const x = rand(90, WORLD.w - 90), y = rand(90, WORLD.h - 90), z = lbZona(x, y), L = DE[z], v = L[Math.floor(Math.random() * L.length)], r = MU[v][2], C = LB_C[z]; if (Math.hypot(x - WORLD.w / 2, y - WORLD.h / 2) < 230 || C && Math.hypot(x - C[0], y - C[1]) < 215 + r || wallHit(x, y, r + 44) || props.some(o => { const d = Math.hypot(o.x - x, o.y - y); return d < 118 + r || o.v === v && z && d < 460; }) || z === 1 && lbBaldosa(Math.floor(x / 208), Math.floor(y / 208), 1) === 3) continue; props.push({ kind: 'lbmue', x, y, v, s: 1, solid: r, rot: v < 12 ? (v === 0 || v === 2 || v === 3 || v === 6 ? 0 : rand(-0.6, 0.6)) : v === 13 || v === 14 || v === 15 || v === 30 ? rand(-2.2, 2.2) : rand(-0.12, 0.12) }); n++; }
    },
    bajo(g, cx, cy) {   // moqueta amarilla en la cruz y el suelo de cada sala en su esquina; entre uno y otro, un listón de latón
      const S = 208, A = artGet('laberinto-moqueta'), Q = artGet('laberinto-suelos'); g.fillStyle = FT.laberinto.bg; g.fillRect(0, 0, VW, VH); if (!A) return;
      for (let j = Math.floor(cy / S); j * S < cy + VH; j++) for (let i = Math.floor(cx / S); i * S < cx + VW; i++) {
        const a = srnd(i * 91 + j * 37, 2601), b = srnd(i * 53 - j * 71, 2602), z = Q ? lbZona((i + 0.5) * S, (j + 0.5) * S) : 0, im = z ? Q : A, K = im.naturalWidth / 1040; let v = z ? (z - 1) * 5 + lbBaldosa(i, j, z) : a < 0.72 ? [0, 1, 3, 5, 8, 10, 14][Math.floor(b * 7)] : Math.floor(b * 15);
        const X = i * S - cx, Y = j * S - cy; g.drawImage(im, (v % 5) * S * K + 1, Math.floor(v / 5) * S * K + 1, S * K - 2, S * K - 2, X, Y, S + 0.7, S + 0.7); if (v === 3 && z === 1) lbAgua(g, X + 104, Y + 104, 55, game.t, i * 7 + j);
      }
      const li = (x, y, w, h) => { x -= cx; y -= cy; if (x > VW || y > VH || x + w < 0 || y + h < 0) return; g.fillStyle = '#4d3c14'; g.fillRect(x, y, w, h); g.fillStyle = '#c9a548'; w > h ? g.fillRect(x, y + 1.5, w, h - 3) : g.fillRect(x + 1.5, y, w - 3, h); g.fillStyle = 'rgba(255,240,190,.7)'; w > h ? g.fillRect(x, y + 2, w, 1.2) : g.fillRect(x + 2, y, 1.2, h); };
      for (const p of [LB_A, LB_B]) { li(-9, p - 4, LB_A + 13, 8); li(LB_B - 4, p - 4, WORLD.w, 8); li(p - 4, -9, 8, LB_A + 13); li(p - 4, LB_B - 4, 8, WORLD.h); }
    },
    ground(g, t, low) {
      if (!low) { g.fillStyle = '#fff6cc'; for (let j = Math.floor(cam.y / 260) - 1; j * 260 < cam.y + VH + 80; j++) for (let i = Math.floor(cam.x / 260) - 1; i * 260 < cam.x + VW + 80; i++) { const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1; const Z = lbZona((i + 0.5) * 260, (j + 0.5) * 260); if (h < 0.2 || Z === 2) continue; if (Z !== 1) { g.globalAlpha = Z ? 0.13 : 0.2; g.drawImage(cdSoft(Z === 3 ? '205,226,255' : Z === 4 ? '255,214,240' : '255,246,204'), (i + 0.5) * 260 - 125, (j + 0.5) * 260 - 90, 250, 180); continue; } g.globalAlpha = 0.13; for (const [m, w] of [[1, 6], [0.96, 2.5]]) for (const s of [-1, 1]) { g.beginPath(); g.roundRect((i + 0.5) * 260 - 34 * m, (j + 0.5) * 260 + s * 9 - w / 2, 68 * m, w, w / 2); g.fill(); } } g.globalAlpha = 1; }   // los tubos del techo: reflejo en las baldosas mojadas y charco de luz en la moqueta, que no refleja (debajo de muebles y muros)
      lbPenumbra(g, t);
      for (const o of props) if (o.kind === 'lbplaza' && cdSee(o.x, o.y, 200)) lbPlaza(g, o, t, low);
      for (const o of props) if (o.kind === 'lbmue' && cdSee(o.x, o.y, 90)) { const [w, h] = MU[o.v]; g.globalAlpha = 0.42; g.drawImage(cdSoft('50,36,6'), o.x - w * 0.56 + 8, o.y - h * 0.5 + 12, w * 1.15, h * 1.15); g.globalAlpha = 1; if (o.v > 11) { const q = o.v - 12; ftPiece(g, SALAS, 290 + (q % 5) * 164, 270 + Math.floor(q / 5) * 164, 162, 162, o.x, o.y, 1, o.rot || 0); lbVida(g, o, q, t, low); } else ftPiece(g, HOJA, 160 + (o.v % 5) * 180, 140 + Math.floor(o.v / 5) * 150, 176, 146, o.x, o.y, 1, o.rot || 0);
        if (o.v === 8) { g.save(); g.globalCompositeOperation = 'lighter'; const f = 0.5 + 0.5 * Math.sin(t * 31 + o.x) * Math.sin(t * 17); g.globalAlpha = 0.3 + 0.24 * f; g.drawImage(cdSoft('190,230,220'), o.x - 60 - Math.sin(o.rot) * 30, o.y - 30 + Math.cos(o.rot) * 36, 120, 90); g.restore(); g.globalAlpha = 1; } }   // televisión con nieve
    },
    muros(ctx2, cx, cy) {
      const g = ctx2; g.save(); g.translate(-cx, -cy); const L = mapWalls.filter(w => muVe(w, 60)), im = artGet(HOJA); muSombras(g, L, 13, 19, 'rgba(54,38,6,.42)'); if (!im) { g.fillStyle = '#ece2b4'; for (const w of L) g.fillRect(w.x, w.y, w.w, w.h); g.restore(); return; } const K = im.naturalWidth / 1040;
      g.fillStyle = 'rgba(48,32,4,.16)'; for (const m of [11, 7]) { g.beginPath(); for (const w of L) g.rect(w.x - m, w.y - m, w.w + m * 2, w.h + m * 2); g.fill(); }   // la penumbra que se junta al pie del muro
      const IS = artGet(SALAS), KS = IS ? IS.naturalWidth / 1040 : 0, col = w => w.w === w.h || (w.w > 30 && w.h > 30);
      const zona = (x, y) => IS ? lbZona(x, y) : 0, trozos = (w, tope, f) => { const h = w.w >= w.h, N = h ? w.w : w.h, o = h ? w.x : w.y, c = h ? w.y + w.h / 2 : w.x + w.w / 2; for (let u = 0; u < N - 0.01;) { let l = Math.min(tope, N - u); for (const q of [LB_A, LB_B]) if (o + u < q - 0.5 && o + u + l > q) l = q - o - u; f(u, l, h ? zona(o + u + l / 2, c) : zona(c, o + u + l / 2), h, u + l < N ? 0.6 : 0); u += l; } };   // un muro que entra en una sala cambia de pared justo en el listón
      const tira = (w, a) => trozos(w, 468, (u, l, z, h, e) => { const I = z ? IS : im, k = z ? KS : K, d = z ? 24 + 44 * (z - 1) : 24, v0 = z ? 200 : 86; if (h) { if (w.x + u < cam.x + VW && w.x + u + l > cam.x) g.drawImage(I, 24 * k, (d - a) * k, l * k, a * 2 * k, w.x + u, w.y + w.h / 2 - a, l + e, a * 2); } else if (w.y + u < cam.y + VH && w.y + u + l > cam.y) g.drawImage(I, (d - a) * k, v0 * k, a * 2 * k, l * k, w.x + w.w / 2 - a, w.y + u, a * 2, l + e); });
      const cruce = (w, e) => { const h = w.w >= w.h, x = h ? (e ? w.x + w.w : w.x) : w.x + w.w / 2, y = h ? w.y + w.h / 2 : (e ? w.y + w.h : w.y), o = mapWalls.find(o => o !== w && (o.w >= o.h) !== h && x > o.x - 14 && x < o.x + o.w + 14 && y > o.y - 14 && y < o.y + o.h + 14); return o ? (h ? o.x + o.w / 2 - x : o.y + o.h / 2 - y) * (e ? 1 : -1) : null; };   // lo que falta hasta el eje del muro con el que se junta
      const pasa = (m, k, col2) => { for (const w of L) if (!col(w)) { const h = w.w >= w.h, p = cruce(w, 0), q = cruce(w, 1), a = p === null ? 0 : p + k, b = q === null ? 0 : q + k, r = h ? { x: w.x - a, y: w.y, w: w.w + a + b, h: w.h } : { x: w.x, y: w.y - a, w: w.w, h: w.h + a + b }; if (!col2) tira(r, m); else trozos(r, 9999, (u, l, z, h2, e) => { g.fillStyle = col2[z]; if (h) g.fillRect(r.x + u, w.y + w.h / 2 - m, l + e, m * 2); else g.fillRect(w.x + w.w / 2 - m, r.y + u, m * 2, l + e); }); } };
      pasa(16, 16, ['#4c3812', '#1f6a72', '#17191d', '#1f3042', '#2c1748']); pasa(13, 13, ['#c9a63a', '#4fb4b8', '#5a382e', '#466b8a', '#cc4e70']); pasa(16, -15); pasa(8, 8);   // primero, rodapié y papel pintado; encima, el remate de todos de una vez: en las esquinas y los cruces queda de una pieza
      for (const w of L) { const jamba = (x, y, c, k) => { const z = zona(x, y); ftPiece(g, z ? SALAS : HOJA, c, z ? 24 + 44 * (z - 1) : 24, 34, 34, x, y, k); }; if (col(w)) { jamba(w.x + w.w / 2, w.y + w.h / 2, 560, w.w / 30); continue; } const h = w.w >= w.h; for (const e of [0, 1]) if (cruce(w, e) === null) jamba(h ? w.x + (e ? w.w - 13 : 13) : w.x + w.w / 2, h ? w.y + w.h / 2 : w.y + (e ? w.h - 13 : 13), 620, 1.06); trozos(w, 9999, (u, l, z, h2, e) => { if (e && u + l > 44 && Math.max(w.w, w.h) - u - l > 44) ftPiece(g, HOJA, 620, 24, 34, 34, h ? w.x + u + l : w.x + w.w / 2, h ? w.y + w.h / 2 : w.y + u + l, 1.06); }); }   // pilares: solo en las jambas, donde el muro termina de verdad
      g.restore();
    },
    air(g, t, low) { if (epKit && !low) epKit.motas(g, 30, 2691, 5, 6, ['#fff6c8', '#ffe99a'], 1.2, 0.4); lbAire(g, t, low); },
  };
}
