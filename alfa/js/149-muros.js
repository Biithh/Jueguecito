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
{ // --------------------------------------------------------------- Laberinto amarillo
  let charco = null; const luzTecho = () => {   // la luz de una pantalla de fluorescentes sobre la moqueta: un rectángulo que se deshace en los bordes, no un círculo
    if (charco) return charco; const c = document.createElement('canvas'), W = 170, H = 130; c.width = W; c.height = H; const q = c.getContext('2d'), d = q.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = Math.max(0, Math.abs(x - W / 2 + 0.5) - 34) / 50, dy = Math.max(0, Math.abs(y - H / 2 + 0.5) - 16) / 48, k = clamp(1 - Math.hypot(dx, dy), 0, 1), v = k * k * (3 - 2 * k), i = (y * W + x) * 4; d.data[i] = 255; d.data[i + 1] = 238; d.data[i + 2] = 168; d.data[i + 3] = v * 255; }
    q.putImageData(d, 0, 0); return (charco = c); };
  muLuces = (g, cx, cy) => {
    const G = 260, t = game.t; g.save(); g.translate(-cx, -cy); g.globalCompositeOperation = 'lighter';
    for (let j = Math.floor(cy / G) - 1; j * G < cy + VH + 80; j++) for (let i = Math.floor(cx / G) - 1; i * G < cx + VW + 80; i++) {
      const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1, x = (i + 0.5) * G, y = (j + 0.5) * G; if (h < 0.12) continue;   // fundido
      let a = 0.32; if (h < 0.2) a = Math.sin(t * 37 + i) > 0.3 || Math.sin(t * 3.1 + j) > 0.8 ? 0.05 : 0.32; g.globalAlpha = a * (0.94 + 0.06 * Math.sin(t * 50 + h * 9)); g.drawImage(luzTecho(), x - 170, y - 130, 340, 260);
    } g.restore(); g.globalAlpha = 1;
  };
  const HOJA = 'laberinto-piezas', MU = [[130, 66, 40], [50, 50, 17], [146, 90, 38], [130, 84, 36], [54, 60, 18], [90, 90, 15], [90, 90, 32], [100, 90, 36], [90, 80, 32], [60, 70, 12], [60, 60, 19], [50, 50, 17]];   // ancho y alto de la celda y radio que choca
  FT.laberinto = {
    bg: '#a8964c', azar: true, sinfoto: true,
    gen() {   muAbre();   // y luego, los muebles abandonados: los reparte quien crea la partida y viajan con el resto del mapa
      for (let k = 0, n = 0; k < 2600 && n < 420; k++) { const x = rand(90, WORLD.w - 90), y = rand(90, WORLD.h - 90), v = Math.floor(Math.random() * 12), r = MU[v][2]; if (Math.hypot(x - WORLD.w / 2, y - WORLD.h / 2) < 230 || wallHit(x, y, r + 44) || props.some(o => Math.hypot(o.x - x, o.y - y) < 150)) continue; props.push({ kind: 'lbmue', x, y, v, s: 1, solid: r, rot: v === 0 || v === 2 || v === 3 || v === 6 ? 0 : rand(-0.6, 0.6) }); n++; }
    },
    bajo(g, cx, cy) { muSuelo(g, cx, cy, 'laberinto-moqueta', 208, (a, b) => a < 0.72 ? [0, 1, 3, 5, 8, 10, 14][Math.floor(b * 7)] : Math.floor(b * 15)); },
    ground(g, t, low) {
      if (!low) { g.fillStyle = '#fff6cc'; for (let j = Math.floor(cam.y / 260) - 1; j * 260 < cam.y + VH + 80; j++) for (let i = Math.floor(cam.x / 260) - 1; i * 260 < cam.x + VW + 80; i++) { const h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1; if (h < 0.2) continue; g.globalAlpha = 0.13; for (const [m, w] of [[1, 6], [0.96, 2.5]]) for (const s of [-1, 1]) { g.beginPath(); g.roundRect((i + 0.5) * 260 - 34 * m, (j + 0.5) * 260 + s * 9 - w / 2, 68 * m, w, w / 2); g.fill(); } } g.globalAlpha = 1; }   // el reflejo de los dos tubos, en la moqueta (debajo de muebles y muros)
      for (const o of props) if (o.kind === 'lbmue' && cdSee(o.x, o.y, 90)) { const [w, h] = MU[o.v]; g.globalAlpha = 0.42; g.drawImage(cdSoft('50,36,6'), o.x - w * 0.56 + 8, o.y - h * 0.5 + 12, w * 1.15, h * 1.15); g.globalAlpha = 1; ftPiece(g, HOJA, 160 + (o.v % 5) * 180, 140 + Math.floor(o.v / 5) * 150, 176, 146, o.x, o.y, 1, o.rot || 0);
        if (o.v === 8) { g.save(); g.globalCompositeOperation = 'lighter'; const f = 0.5 + 0.5 * Math.sin(t * 31 + o.x) * Math.sin(t * 17); g.globalAlpha = 0.3 + 0.24 * f; g.drawImage(cdSoft('190,230,220'), o.x - 60 - Math.sin(o.rot) * 30, o.y - 30 + Math.cos(o.rot) * 36, 120, 90); g.restore(); g.globalAlpha = 1; } }   // televisión con nieve
    },
    muros(ctx2, cx, cy) {
      const g = ctx2; g.save(); g.translate(-cx, -cy); const L = mapWalls.filter(w => muVe(w, 60)), im = artGet(HOJA); muSombras(g, L, 13, 19, 'rgba(54,38,6,.42)'); if (!im) { g.fillStyle = '#ece2b4'; for (const w of L) g.fillRect(w.x, w.y, w.w, w.h); g.restore(); return; } const K = im.naturalWidth / 1040;
      g.fillStyle = 'rgba(48,32,4,.16)'; for (const m of [11, 7]) { g.beginPath(); for (const w of L) g.rect(w.x - m, w.y - m, w.w + m * 2, w.h + m * 2); g.fill(); }   // la penumbra que se junta al pie del muro
      const col = w => w.w === w.h || (w.w > 30 && w.h > 30), tira = (w, a) => { const h = w.w >= w.h, N = h ? w.w : w.h; for (let u = 0; u < N; u += 468) { const l = Math.min(468, N - u), e = u + l < N ? 0.6 : 0; if (h) { if (w.x + u < cam.x + VW && w.x + u + l > cam.x) g.drawImage(im, 24 * K, (24 - a) * K, l * K, a * 2 * K, w.x + u, w.y + w.h / 2 - a, l + e, a * 2); } else if (w.y + u < cam.y + VH && w.y + u + l > cam.y) g.drawImage(im, (24 - a) * K, 86 * K, a * 2 * K, l * K, w.x + w.w / 2 - a, w.y + u, a * 2, l + e); } };
      const cruce = (w, e) => { const h = w.w >= w.h, x = h ? (e ? w.x + w.w : w.x) : w.x + w.w / 2, y = h ? w.y + w.h / 2 : (e ? w.y + w.h : w.y), o = mapWalls.find(o => o !== w && (o.w >= o.h) !== h && x > o.x - 14 && x < o.x + o.w + 14 && y > o.y - 14 && y < o.y + o.h + 14); return o ? (h ? o.x + o.w / 2 - x : o.y + o.h / 2 - y) * (e ? 1 : -1) : null; };   // lo que falta hasta el eje del muro con el que se junta
      const pasa = (m, k, col2) => { if (col2) g.fillStyle = col2; for (const w of L) if (!col(w)) { const h = w.w >= w.h, p = cruce(w, 0), q = cruce(w, 1), a = p === null ? 0 : p + k, b = q === null ? 0 : q + k, r = h ? { x: w.x - a, y: w.y, w: w.w + a + b, h: w.h } : { x: w.x, y: w.y - a, w: w.w, h: w.h + a + b }; if (!col2) tira(r, m); else if (h) g.fillRect(r.x, w.y + w.h / 2 - m, r.w, m * 2); else g.fillRect(w.x + w.w / 2 - m, r.y, m * 2, r.h); } };
      pasa(16, 16, '#4c3812'); pasa(13, 13, '#c9a63a'); pasa(16, -15); pasa(8, 8);   // primero, rodapié y papel pintado; encima, el remate de todos de una vez: en las esquinas y los cruces queda de una pieza
      for (const w of L) { if (col(w)) { ftPiece(g, HOJA, 560, 24, 34, 34, w.x + w.w / 2, w.y + w.h / 2, w.w / 30); continue; } const h = w.w >= w.h; for (const e of [0, 1]) if (cruce(w, e) === null) ftPiece(g, HOJA, 620, 24, 34, 34, h ? w.x + (e ? w.w - 13 : 13) : w.x + w.w / 2, h ? w.y + w.h / 2 : w.y + (e ? w.h - 13 : 13), 1.06); }   // pilares: solo en las jambas, donde el muro termina de verdad
      g.restore();
    },
    air(g, t, low) { if (epKit && !low) epKit.motas(g, 30, 2691, 5, 6, ['#fff6c8', '#ffe99a'], 1.2, 0.4); },
  };
}
