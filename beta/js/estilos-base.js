'use strict';
// =============================================================== Estilos de la base: Navidad (js/navidad.js), Halloween, primavera y verano. Solo adorno
// Cuál toca lo dice la fecha del aparato, o lo eliges en Ajustes → «Estilo de la base» (OPT.base: auto · navidad · halloween · primavera · verano · no). En línea manda el
// anfitrión. Cada estilo trae su suelo (una capa por baldosa, `letra`), copas de árbol, piezas, vecinos que reaccionan, guirnaldas y tiempo.
// Dibujos: beta/arte/estilos.py (piezas) y suelo_estilos.py (suelo). Estilo nuevo → su objeto en L, su letra y su fecha en `toca`.
const Temporada = (() => {
  const TREN = [[0, 1], [1, 2], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15], [3, 19], [22, 23]], cel = (g, h, i, x, y, k, a = 0) => ftPiece(g, 'estilo-' + h, 130 + (i % 4) * 260, 130 + (i >> 2) * 260, 256, 256, x, y, k, a);
  function men(g, n, x, y, k, a = 0) { const im = artGet('estilo-menudo'); if (!im) return; const K = im.naturalWidth / 1040; g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(k, k); g.drawImage(im, (n % 16) * 65 * K, (n >> 4) * 65 * K, 65 * K, 65 * K, -32.5, -32.5, 65, 65); g.restore(); }
  const sombra = (g, x, y, r, a = .4) => { const b = g.globalAlpha; g.globalAlpha = b * a; g.drawImage(cdSoft('10,12,34'), x - r + r * .2, y - r * .72 + r * .26, r * 2, r * 1.6); g.globalAlpha = b; };
  const cerca = (x, y, r) => players.some(Q => !Q.dead && Math.hypot(Q.x - x, Q.y - y) < r), brilla = (g, rgb, x, y, r, a) => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(cdSoft(rgb), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  function piezas(g, h, C) { for (const [i, x, y, k, a = 0] of C) if (cdSee(x, y, 260 * k * .6 + 10)) { sombra(g, x, y + 20 * k, 118 * k); cel(g, h, i, x, y, k, a); } }
  function cables(g, t, col, paso, fn) {   // un cable entre cada par de farolas que cuelga un poco; fn(x, y, k, i, giro) pinta lo que lleva
    for (const [i, [a, b]] of TREN.entries()) {
      const [x0, y0] = CD_LAMPS[a], [x1, y1] = CD_LAMPS[b], L = Math.hypot(x1 - x0, y1 - y0); if (!cdSee((x0 + x1) / 2, (y0 + y1) / 2, L / 2 + 40)) continue; const vert = Math.abs(y1 - y0) > .8 * L, C = L > 220 ? 26 : 13, mx = (x0 + x1) / 2 + (vert ? C * (i % 2 ? -1.7 : 1.7) : 0), my = (y0 + y1) / 2 + (vert ? 0 : C * 1.7), en = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1];
      for (const [dx, dy, c, w, al] of [[7, 12, '#0a0a24', 2, .3], [0, 0, col, 2.4, 1]]) { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.quadraticCurveTo(mx + dx, my + dy, x1 + dx, y1 + dy); g.stroke(); } g.globalAlpha = 1;
      const n = Math.max(2, Math.round(L / paso)); for (let k = 1; k < n; k++) { const [x, y] = en(k / n); if (cdSee(x, y, 30)) fn(x, y, k, i, Math.sin(t * 1.3 + k * .9 + i) * .12); } }
    g.globalAlpha = 1;
  }
  function llueve(g, W, H, t, cx, cy, n, V) {   // cosas que caen por delante de la cámara, en tres planos; V: [hoja o número, tamaño, caída, vaivén, viento]
    const [que, k0, cae, va, viento] = V; for (let i = 0; i < n; i++) { const z = i % 3, w = W + 80, h = H + 80, x = (((srnd(i, 1) * w + Math.sin(t * .9 + i) * va + t * viento * (.7 + z * .3) - cx * (.6 + z * .25)) % w) + w) % w - 40, y = (((srnd(i, 2) * h + t * cae * (.7 + z * .35) + Math.sin(t * 1.7 + i * 2) * va * .3 - cy * (.6 + z * .25)) % h) + h) % h - 40, vuelta = Math.cos(t * (1.6 + srnd(i, 4)) + i); g.save(); g.globalAlpha = [.6, .8, .95][z]; g.translate(x, y); g.rotate(t * (.5 + srnd(i, 5)) * (i % 2 ? 1 : -1) + i); g.scale(1, .35 + .65 * Math.abs(vuelta)); que(g, i, k0 * (.7 + z * .3)); g.restore(); } g.globalAlpha = 1;
  }
  const rgba = (g, c, a) => { g.globalAlpha = a; g.fillStyle = c; };

  // ================================================================ Halloween: siempre de noche, con fantasmas que se tapan la cara si los miras
  const halloween = (() => {
    const COSAS = [[3, 660, 742, .4], [4, 1912, 436, .46], [5, 470, 972, .36], [6, 2392, 470, .5], [7, 1130, 1322, .5], [8, 2420, 1545, .5, .35], [3, 938, 474, .2], [4, 1142, 474, .24], [4, 536, 1002, .3], [3, 300, -44, .5], [6, 1260, -42, .46], [7, 700, -36, .48], [4, 1790, -40, .46], [3, 1500, 1742, .5], [6, 420, 1742, .46], [7, 980, 1736, .48], [4, 1980, 1744, .46], [3, -38, 560, .46], [4, -40, 1130, .42], [7, 2622, 860, .48], [3, 2622, 1330, .46], [4, 2620, 520, .4]];
    const SOL = [[660, 750, 26], [1912, 440, 30], [470, 978, 26], [2392, 462, 34], [1130, 1334, 14], [2420, 1545, 30], [938, 478, 13], [1142, 478, 14], [536, 1008, 17]], LUZ = COSAS.filter(c => c[0] === 3 || c[0] === 4), TELAS = [[2408, 108, 78, .3, 1.2], [620, 1262, 52, .2, 2.6]];
    const FAN = Array.from({ length: 5 }, (_, i) => ({ i, x: [560, 1560, 2100, 820, 1700][i], y: [620, 640, 160, 1230, 1500][i], a: 1, m: 0, u: 0, d: 1 })); let tela = null, HU = [], ATA = -99, tb = 0;
    function alas(g, x, y, s, f, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); for (const q of [-1, 1]) { const w = q * (.35 + .65 * f); g.moveTo(5, 0); g.quadraticCurveTo(4, 7 * w, 8, 16 * w); g.lineTo(3, 13 * w); g.quadraticCurveTo(0, 17 * w, 2, 25 * w); g.quadraticCurveTo(-4, 20 * w, -5, 13 * w); g.quadraticCurveTo(-7, 9 * w, -5, 0); g.closePath(); } g.fill(); g.beginPath(); g.ellipse(0, 0, 7.5, 3.4, 0, 0, TAU); g.moveTo(6, -3); g.lineTo(11, -3.4); g.lineTo(9, 0); g.lineTo(11, 3.4); g.lineTo(6, 3); g.fill(); g.restore(); }
    const murci = (g, x, y, s, t, i, a) => { const f = .5 + .5 * Math.sin(t * 15 + i * 1.7); g.globalAlpha = .28; g.fillStyle = '#05030f'; alas(g, x + 26, y + 38, s, f, a); g.globalAlpha = 1; g.fillStyle = '#5a3f86'; alas(g, x, y, s * 1.12, f, a); g.fillStyle = '#20143a'; alas(g, x, y, s, f, a); };
    function hazTela() { if (tela) return tela; const c = tela = cdLienzo(320, 320), q = c.getContext('2d'); q.translate(160, 160); q.lineCap = 'round'; q.strokeStyle = 'rgba(240,244,255,.95)'; const R = i => 150 - 16 * srnd(i, 9), A = i => i * TAU / 11 + (srnd(i, 8) - .5) * .16; q.lineWidth = 1.8; for (let i = 0; i < 11; i++) { q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(A(i)) * R(i), Math.sin(A(i)) * R(i)); q.stroke(); }
      for (let k = 1; k < 9; k++) { q.lineWidth = .9 + k * .1; q.beginPath(); for (let i = 0; i < 11; i++) { const p = j => [Math.cos(A(j % 11)) * k * 15.6, Math.sin(A(j % 11)) * k * 15.6], [x0, y0] = p(i), [x1, y1] = p(i + 1); q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2 * .84, (y0 + y1) / 2 * .84, x1, y1); } q.stroke(); } return c; }
    return { letra: 'h', copas: 'halloween', sol: SOL, hora: ([n]) => [Math.max(.9, n), 0], noche: [92, 66, 160, .5],   // la noche: más morada y con las farolas a media luz
      suelo(g, t) {
        piezas(g, 'halloween', COSAS); for (const [i, x, y, k] of LUZ) if (cdSee(x, y, 130)) { const f = .85 + .15 * Math.sin(t * 9 + x) * Math.sin(t * 5.3 + y); brilla(g, '255,150,40', x, y + 70 * k, 150 * k, .42 * f); CD.luces.push([x, y + 40 * k, 270 * k, '255,170,84', .85 * f]); }
        if (cdSee(470, 972, 120)) {   // caldero que borbotea
          for (let i = 0; i < 7; i++) { const f = (t * .9 + srnd(i, 21)) % 1, a = srnd(i + Math.floor(t * .9 + srnd(i, 21)) * 7, 22) * TAU, d = 13 * Math.sqrt(srnd(i, 23)), r = 1.4 + 3 * f; g.globalAlpha = f < .9 ? .95 : 0; hcirc(470 + Math.cos(a) * d, 966 + Math.sin(a) * d * .8, r, '#c9ff8a', '#3f9a24', .9); } g.globalAlpha = 1;
          brilla(g, '130,255,80', 470, 966, 74, .5 + .1 * Math.sin(t * 3)); CD.luces.push([470, 966, 130, '130,255,90', .85]); }
        if (cerca(2420, 1545, 118) && t - ATA > 14) ATA = t; if (t < ATA) ATA = -99; if (cdSee(2420, 1545, 100)) { brilla(g, '190,100,255', 2412, 1545, 70, .35 + .1 * Math.sin(t * 2.1)); CD.luces.push([2415, 1545, 150, '196,130,255', .8]); }
        for (const [x, y] of [[2392, 470]]) if (cdSee(x, y, 120)) CD.luces.push([x, y, 150, '170,190,255', .55]);
      },
      aire(g, t, low) {
        const dt = clamp(t - tb, 0, .05); tb = t; const im = hazTela();
        for (const [j, [x, y, r, k, s]] of TELAS.entries()) if (cdSee(x, y, r + 20)) { const to = cerca(x, y, r) ? .35 : 1; g.globalAlpha = .75 * to; g.save(); g.translate(x, y); g.rotate(s); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); const u = t * .22 + j * 2, q = Math.sin(u) ** 3, X = x + Math.cos(s) * q * r * .5, Y = y + Math.sin(s) * q * r * .5; g.globalAlpha = to; sombra(g, X + 5, Y + 8, 30 * k / .3, .4); cel(g, 'halloween', 9, X, Y, k, s + (Math.cos(u) < 0 ? Math.PI : 0) + Math.sin(t * 7) * .04 * Math.abs(Math.cos(u))); g.globalAlpha = 1; }
        cables(g, t, '#2b2038', 62, (x, y, k, i, a) => { const n = [10, 12, 11][(k + i) % 3], low2 = n !== 12; if (low2) brilla(g, n === 10 ? '255,150,50' : '190,170,255', x, y + 10, 36, .5); men(g, n, x, y + 12, n === 12 ? .56 : .5, a); if (low2 && k % 2) CD.luces.push([x, y + 10, 78, n === 10 ? '255,160,80' : '190,170,255', .5]); });
        for (const o of FAN) fantasma(g, o, t, dt, low); g.globalAlpha = 1;
        const u = t - ATA; if (u >= 0 && u < 2.6) for (let i = 0; i < 12; i++) { const v = u - i * .05; if (v < 0) continue; const a = -2.6 + srnd(i, 31) * 3.2, d = v * (210 + srnd(i, 32) * 160), x = 2412 + Math.cos(a) * d + Math.sin(v * 7 + i) * 14, y = 1540 + Math.sin(a) * d - v * v * 40; if (cdSee(x, y, 40)) murci(g, x, y, Math.min(1, .3 + v * 1.6), t, i, a); }   // salen del ataúd
        const T = 13, q = t / T, n = Math.floor(q), f = (q - n) * T / 6.5; if (f < 1) { const a = srnd(n, 41) * TAU, cx = cam.x + VW / 2, cy = cam.y + VH / 2, D = Math.hypot(VW, VH) * .5 + 120; for (let i = 0; i < (low ? 5 : 11); i++) { const lado = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 34, atras = Math.ceil(i / 2) * 30 + srnd(i, 42) * 22, d = -D + f * 2 * D - atras, x = cx + Math.cos(a) * d - Math.sin(a) * (lado + Math.sin(t * 2 + i) * 9), y = cy + Math.sin(a) * d + Math.cos(a) * (lado + Math.cos(t * 1.7 + i) * 9); if (cdSee(x, y, 40)) murci(g, x, y, .8 + srnd(i, 43) * .35, t, i, a); } }   // la bandada que cruza
        g.globalAlpha = 1; if (!low) for (let i = 0; i < 15; i++) { const [bx, by, w, h] = [[2230, 300, 640, 420], [660, 1180, 560, 300], [1300, -40, 2500, 120], [1300, 1740, 2500, 120], [-30, 860, 100, 1500]][i % 5], x = bx + ((srnd(i, 51) + t * .006 * (i % 2 ? 1 : -1)) % 1 - .5) * w, y = by + (srnd(i, 52) - .5) * h, r = 120 + srnd(i, 53) * 110; if (!cdSee(x, y, r)) continue; g.globalAlpha = .13 + .05 * Math.sin(t * .5 + i * 2); g.drawImage(cdSoft('200,190,240'), x - r * 1.5, y - r * .7, r * 3, r * 1.4); } g.globalAlpha = 1;
      },
      clima: (g, W, H, t, cx, cy, n) => llueve(g, W, H, t, cx, cy, Math.round(n * .28), [(q, i, k) => men(q, [0, 1, 2, 4, 5, 3][i % 6], 0, 0, k), .36, 46, 46, 34]) };
    function fantasma(g, o, t, dt, low) {   // tímido: si le das la espalda se te acerca; si lo miras, se tapa los ojos y se queda quieto
      const Q = me && !me.dead ? me : null, dx = Q ? Q.x - o.x : 0, dy = Q ? Q.y - o.y : 0, d = Math.hypot(dx, dy) || 1; let mira = false; if (Q && d < 520) { const a = Q.angle || 0; mira = Math.cos(a) * -dx / d + Math.sin(a) * -dy / d > .45; }
      o.m += ((mira ? 1 : 0) - o.m) * Math.min(1, dt * 9); const [hx, hy] = [[560, 620], [1560, 640], [2100, 160], [820, 1230], [1700, 1500]][o.i], va = d < 430 && !mira && d > 84, tx = va ? Q.x : hx + Math.sin(t * .21 + o.i * 2) * 170, ty = va ? Q.y : hy + Math.cos(t * .17 + o.i * 3) * 110, D = Math.hypot(tx - o.x, ty - o.y) || 1, v = mira && d < 430 ? 0 : va ? 62 : Math.min(46, D * .8); o.u += (v - o.u) * Math.min(1, dt * 4); o.x += (tx - o.x) / D * o.u * dt; o.y += (ty - o.y) / D * o.u * dt; if (Math.abs(tx - o.x) > 6 && o.u > 8) o.d = tx > o.x ? 1 : -1;
      if (!cdSee(o.x, o.y, 90)) return; const alto = 12 + 6 * Math.sin(t * 2.1 + o.i * 1.4), al = .92 - .34 * o.m, k = .34 * (1 + .03 * Math.sin(t * 3 + o.i)); g.globalAlpha = al; sombra(g, o.x + 8, o.y + 26, 30, .4); if (!low) { g.globalAlpha = .3 * al; g.drawImage(cdSoft('190,200,255'), o.x - 62, o.y - alto - 62, 124, 124); }
      for (const [i, a] of [[10, 1 - o.m], [11, o.m]]) if (a > .03) { g.save(); g.globalAlpha = al * a; g.translate(o.x, o.y - alto); g.rotate(o.d * (.1 + .05 * Math.sin(t * 2.4 + o.i)) * (1 - o.m)); g.scale(1, 1 - .06 * o.m); cel(g, 'halloween', i, 0, 0, k); g.restore(); } CD.luces.push([o.x, o.y - alto, 96, '205,212,255', .6 * al]);
    }
  })();

  // ================================================================ primavera: cerezos en flor, molinillos, mariposas y conejos que se meten en su madriguera
  const primavera = (() => {
    const COSAS = [[4, 660, 742, .42], [3, 1912, 436, .44], [5, 2392, 470, .5, .16], [6, 470, 978, .42, -.2], [4, 1130, 1322, .3], [11, 1956, 212, .3], [11, 2420, 176, .3], [11, 622, 1290, .28], [3, 1260, -42, .46], [4, 320, -40, .5], [5, 1820, -40, .46, .1], [4, 1440, 1744, .5], [3, 380, 1744, .46], [5, 1960, 1742, .46, -.12], [4, -38, 1110, .42], [3, 2624, 900, .4], [4, 2622, 1340, .42]];
    const SOL = [[660, 754, 26], [1912, 436, 34], [2392, 470, 28], [470, 978, 24], [1130, 1330, 17], [938, 480, 7], [1142, 480, 7], [2418, 1552, 8]], MOL = [[938, 470, .34], [1142, 470, .34], [2418, 1540, .4], [620, -40, .42], [980, -44, .36], [1560, -40, .42], [2100, -42, .4], [700, 1738, .42], [1080, 1744, .36], [1700, 1738, .42], [2240, 1740, .4], [-38, 560, .4], [2622, 560, .4]];
    const RUTAS = [[[1956, 212], [2000, 150], [2090, 112], [2190, 92], [2290, 112], [2420, 176]], [[2110, 490], [2200, 505], [2300, 498], [2010, 440]], [[622, 1290], [560, 1100], [640, 1100], [610, 1210], [850, 1120], [900, 1100]]], CASA = [[1956, 212], [2420, 176], [622, 1290]];
    const CON = Array.from({ length: 6 }, (_, i) => { const r = [0, 0, 1, 2, 2, 0][i], p = RUTAS[r][i % RUTAS[r].length]; return { i, r, n: i % RUTAS[r].length, x: p[0], y: p[1], a: 0, h: 0, e: 1 + i * .4, esc: 0, x0: p[0], y0: p[1], x1: p[0], y1: p[1], f: 1, d: .4 }; }), MARI = [['#ffb13d', '#ff7a2d'], ['#8fd8ff', '#4f8fff'], ['#fff3c4', '#ffd84a'], ['#ff9ad0', '#e0508f'], ['#c8a0ff', '#8a5cf0']], ZONA = [[2230, 300, 560, 380], [660, 1140, 480, 260], [1000, -40, 1700, 90], [1000, 1742, 1700, 90], [1912, 380, 200, 160]]; let tb = 0;
    function conejo(g, o, t, dt) {
      const Q = players.find(q => !q.dead && Math.hypot(q.x - o.x, q.y - o.y) < 108), [cx, cy] = CASA[o.r === 1 ? 0 : o.r === 2 ? 2 : o.i % 2 ? 1 : 0]; if (Q && o.r !== 1 && o.esc < 1) o.esc = 1;
      if (o.esc === 2) { o.e -= dt; if (o.e < 0 && !cerca(cx, cy, 170)) { o.esc = 0; o.x = o.x1 = cx; o.y = o.y1 = cy; o.f = 1; o.e = .5; o.n = RUTAS[o.r].findIndex(p => p[0] === cx && p[1] === cy); } return; }
      if (o.f < 1) { o.f = Math.min(1, o.f + dt / o.d); o.x = o.x0 + (o.x1 - o.x0) * o.f; o.y = o.y0 + (o.y1 - o.y0) * o.f; if (o.f >= 1) { o.h++; o.e = o.esc || Q ? .02 : o.q > 0 ? .1 : .7 + srnd(o.h, 61 + o.i) * 2.6; } }
      else if ((o.e -= dt) < 0) {   // siguiente saltito: hacia el punto que toca, hacia casa o, si no tiene, lejos de quien asusta
        const R = RUTAS[o.r]; let [tx, ty] = o.esc ? [cx, cy] : R[o.n]; if (Q && o.r === 1) { const a = Math.atan2(o.y - Q.y, o.x - Q.x); tx = clamp(o.x + Math.cos(a) * 90, 2000, 2470); ty = clamp(o.y + Math.sin(a) * 40, 482, 520); } const d = Math.hypot(tx - o.x, ty - o.y); if (d < 8) { if (o.esc) { o.esc = 2; o.e = 3.5 + srnd(o.h, 62) * 3; return; } o.n = clamp(o.n + (srnd(o.h, 63 + o.i) < .5 ? -1 : 1), 0, R.length - 1); o.q = 0; o.e = .3; }
        else { const s = Math.min(d, o.esc || Q ? 52 : 34); o.x0 = o.x; o.y0 = o.y; o.x1 = o.x + (tx - o.x) / d * s; o.y1 = o.y + (ty - o.y) / d * s; o.a = Math.atan2(ty - o.y, tx - o.x); o.f = 0; o.d = o.esc || Q ? .2 : .34; o.q = o.q > 0 ? o.q - 1 : 2 + Math.floor(srnd(o.h, 64) * 3); } }
      if (!cdSee(o.x, o.y, 50)) return; const s = Math.sin(Math.PI * o.f), en = o.esc && Math.hypot(cx - o.x, cy - o.y) < 40 ? Math.hypot(cx - o.x, cy - o.y) / 40 : 1, k = .27 * (.35 + .65 * en); sombra(g, o.x + s * 5, o.y + 4 + s * 7, 24 - s * 4, .5); g.globalAlpha = Math.min(1, en * 2 + .2); cel(g, 'primavera', o.f < 1 && s > .3 ? 10 : 9, o.x, o.y - s * 13, k * (1 + s * .08), o.a + (o.f >= 1 ? Math.sin(t * 1.4 + o.i * 2) * .1 : 0)); g.globalAlpha = 1;
    }
    return { letra: 'p', copas: 'primavera', sol: SOL,
      suelo(g, t) {
        const dt = clamp(t - tb, 0, .05); tb = t; piezas(g, 'primavera', COSAS); for (const o of CON) conejo(g, o, t, dt);
        for (const [i, [x, y, k]] of MOL.entries()) if (cdSee(x, y, 70)) { sombra(g, x + 12, y + 22, 80 * k, .4); cel(g, 'primavera', 8, x, y, k); const v = t * (1.6 + .5 * srnd(i, 71)) + 1.4 * Math.sin(t * .4 + i); cel(g, 'primavera', 7, x, y - 44 * k, k * .62, v); }
      },
      aire(g, t, low) {
        cables(g, t, '#4c8a3a', 27, (x, y, k, i, a) => { const n = [21, 17, 22, 20, 25][(k + i) % 5]; if (k % 2) men(g, 24, x + 5, y + 3, .34, a * 3 + k); men(g, n, x, y + 3, .36, a * 2 + k); }); const noc = cdHora(t)[0]; if (noc > .3) return;
        for (let i = 0; i < (low ? 6 : 18); i++) { const [bx, by, w, h] = ZONA[i % 5], w2 = .3 + srnd(i, 83) * .25, ox = bx + (srnd(i, 81) - .5) * w, oy = by + (srnd(i, 82) - .5) * h, px = u => ox + Math.sin(u * w2 * 2 + i) * 60 + Math.sin(u * 1.8 + i * 3) * 14, py = u => oy + Math.cos(u * w2 * 1.6 + i) * 42, x = px(t), y = py(t); if (!cdSee(x, y, 40)) continue; const [c1, c2] = MARI[i % 5]; g.globalAlpha = .22; g.fillStyle = '#0a1a10'; g.beginPath(); g.ellipse(x + 8, y + 13, 7, 4, 0, 0, TAU); g.fill(); g.globalAlpha = 1 - noc * 3; ftMari(g, x, y, Math.atan2(py(t + .05) - y, px(t + .05) - x), 7.5, t, i, c1, c2); } g.globalAlpha = 1;
      },
      clima: (g, W, H, t, cx, cy, n) => llueve(g, W, H, t, cx, cy, Math.round(n * .55), [(q, i, k) => { const c = cdPetalo(i % 2), r = 10 * k; q.drawImage(c, -r, -r, r * 2, r * 2); }, 1.05, 34, 40, 26]) };
  })();

  // ================================================================ verano: playa alrededor de la isla, flotadores en el estanque y una pelota para darle patadas
  const verano = (() => {
    const COSAS = [[5, 660, 742, .4], [3, 1912, 436, .46], [4, 2392, 470, .46], [8, 2420, 1540, .52], [9, 1130, 1322, .52], [11, 470, 978, .4, .3], [3, 330, -36, .5], [11, 620, -42, .46], [4, 980, -36, .5], [8, 1300, -48, .5], [5, 1640, -42, .42], [3, 2060, -36, .5], [4, 420, 1748, .5], [9, 760, 1736, .5], [3, 1160, 1748, .5], [11, 1460, 1742, .46], [5, 1900, 1742, .42], [4, 2260, 1748, .5], [8, -36, 560, .42], [3, -34, 1140, .42], [4, 2626, 640, .42], [11, 2624, 960, .4, 1.57], [3, 2624, 1300, .42], [10, 1990, 196, .001]];
    const SOL = [[660, 746, 42], [1900, 427, 38], [2380, 461, 38], [2420, 1554, 26], [1130, 1328, 30], [470, 978, 26], [938, 474, 17], [1142, 474, 17], [2330, 180, 0]], HOG = [[2060, 512, .3], [700, 1210, 0]], FLO = [[6, 2120, 330, .3], [7, 2330, 268, .27], [6, 2370, 330, .21]].map(([i, x, y, k]) => ({ i, k, x, y, ox: x, oy: y, vx: 0, vy: 0, a: x, w: .15 }));
    const PEL = [[1200, 700], [2010, 330]].map(([x, y]) => ({ x, y, x0: x, y0: y, vx: 0, vy: 0, f: 0, a: 0, z: 0, vz: 0, q: 0 })), CAN = Array.from({ length: 9 }, (_, i) => { const [x, y, r] = [[2010, 470, 60], [2320, 500, 60], [2440, 330, 30], [500, -20, 120], [1450, -20, 130], [900, 1720, 120], [1700, 1722, 130], [2100, 120, 70], [1960, 452, 40]][i]; return { x0: x, x, y, r, d: 1, v: 0, e: 0, hu: 0 }; }); let tb = 0, S = null;
    const PAPEL = ['255,130,96', '255,210,90', '110,210,240', '160,235,130'];
    function pelota(g, o, t, dt) {
      for (const Q of players) if (!Q.dead) { const dx = o.x - Q.x, dy = o.y - Q.y, d = Math.hypot(dx, dy) || 1, m = Q.r + 15; if (d < m) { const v = Math.hypot(o.vx, o.vy); o.x = Q.x + dx / d * m; o.y = Q.y + dy / d * m; if (o.z < 26) { const f = Q.moving ? 430 : 120; o.vx = o.vx * .2 + dx / d * f; o.vy = o.vy * .2 + dy / d * f; if (Q.moving && o.z < 8) o.vz = 150; if (Math.abs(t - o.q) > .18 && v < 330) sfx('pelotazo'); o.q = t; } } }
      const v = Math.hypot(o.vx, o.vy); if (v > 1 || o.z > 0) {
        o.x += o.vx * dt; o.y += o.vy * dt; const fr = Math.exp(-dt * (o.z > 2 ? .25 : 1.25)); o.vx *= fr; o.vy *= fr; o.vz -= 420 * dt; o.z += o.vz * dt; if (o.z < 0) { o.z = 0; if (o.vz < -60) { o.vz *= -.55; if (o.vz > 55) sfx('pelotazo', .5); } else o.vz = 0; } o.f += v * dt / 15 * 16 / TAU; if (v > 8) o.a = Math.atan2(o.vy, o.vx);
        for (const s of solids) { const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy) || 1, m = s.solid + 13; if (d < m) { const nx = dx / d, ny = dy / d, p = o.vx * nx + o.vy * ny; o.x = s.x + nx * m; o.y = s.y + ny * m; if (p < 0) { o.vx -= 1.75 * p * nx; o.vy -= 1.75 * p * ny; } } }
        for (const w of mapWalls) { const px = clamp(o.x, w.x, w.x + w.w), py = clamp(o.y, w.y, w.y + w.h), dx = o.x - px, dy = o.y - py, d = Math.hypot(dx, dy); if (d >= 13) continue; if (d > .01) { const nx = dx / d, ny = dy / d, p = o.vx * nx + o.vy * ny; o.x = px + nx * 13; o.y = py + ny * 13; if (p < 0) { o.vx -= 1.75 * p * nx; o.vy -= 1.75 * p * ny; } } else { o.x = o.x0; o.y = o.y0; o.vx = o.vy = 0; } }
      }
      if (!cdSee(o.x, o.y, 60)) return; const f = ((Math.floor(o.f) % 16) + 16) % 16, k = .52 * (1 + o.z * .004); sombra(g, o.x + 4 + o.z * .5, o.y + 7 + o.z * .6, 21 + o.z * .08, .6); men(g, 48 + f, o.x, o.y - o.z * .5, k, o.a);
    }
    function cangrejo(g, o, t, dt) {
      const Q = players.find(q => !q.dead && Math.hypot(q.x - o.x, q.y - o.y) < 100); if (Q && !o.hu) { o.hu = 1; o.d = o.x > Q.x ? 1 : -1; } if (!Q) o.hu = 0; if ((o.e -= dt) < 0) { o.e = .8 + Math.random() * 2; if (!o.hu) { o.v = Math.random() < .4 ? 0 : 26; if (Math.random() < .4) o.d *= -1; } } const v = o.hu ? 150 : o.v; o.x += o.d * v * dt; if (Math.abs(o.x - o.x0) > o.r) { o.x = clamp(o.x, o.x0 - o.r, o.x0 + o.r); o.d *= -1; }
      if (!cdSee(o.x, o.y, 30)) return; sombra(g, o.x, o.y + 3, 15, .5); men(g, 46 + (v ? Math.floor(t * (o.hu ? 16 : 7)) % 2 : 0), o.x, o.y + (v ? Math.sin(t * 20) * .5 : 0), .42, Math.sin(t * 2 + o.x0) * .05); g.globalAlpha = 1;
    }
    return { letra: 'v', copas: 'verano', sol: SOL, fuegos: 3.4,
      suelo(g, t) {
        const dt = clamp(t - tb, 0, .05), noc = cdHora(t)[0]; tb = t; piezas(g, 'verano', COSAS.slice(0, -1));
        if (cdSee(2230, 300, 260)) for (const [n, o] of FLO.entries()) {   // flotadores a la deriva: te apartas nadando y se van
          for (const Q of players) { const dx = o.x - Q.x, dy = o.y - Q.y, d = Math.hypot(dx, dy) || 1, m = Q.r + 100 * o.k; if (!Q.dead && d < m) { o.vx += dx / d * (m - d) * 14 * dt * 10; o.vy += dy / d * (m - d) * 14 * dt * 10; o.w += (dx * 2 - dy) * .0006; } }
          for (const b of FLO) if (b !== o) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1, m = 92 * (o.k + b.k); if (d < m) { o.vx += dx / d * (m - d) * 40 * dt; o.vy += dy / d * (m - d) * 40 * dt; } }
          o.vx += (o.ox + Math.sin(t * .13 + n * 2) * 34 - o.x) * .25 * dt; o.vy += (o.oy + Math.cos(t * .11 + n) * 16 - o.y) * .25 * dt; const q = Math.exp(-dt * .9); o.vx *= q; o.vy *= q; o.x += o.vx * dt; o.y += o.vy * dt; o.w += (Math.sin(t * .2 + n) * .16 - o.w) * dt * .5; o.a += o.w * dt;
          const lado = n ? 1 : -1, ex = (o.x - 2230) / 172, ey = (o.y - 300) / 88, e = Math.hypot(ex, ey); if (e > 1) { o.x = 2230 + ex / e * 172; o.y = 300 + ey / e * 88; o.vx *= -.4; o.vy *= -.4; } const lim = 2237 - (o.y - 300) * .18 + lado * (40 + 92 * o.k); if (lado > 0 ? o.x < lim : o.x > lim) { o.x = lim; o.vx = Math.abs(o.vx) * .4 * lado; }
          g.strokeStyle = '#e6fbff'; g.lineWidth = 1.8; for (let j = 0; j < 2; j++) { const f = (t * .35 + n * .3 + j / 2) % 1; g.globalAlpha = .5 * (1 - f); g.beginPath(); g.arc(o.x, o.y, (92 + 40 * f) * o.k, 0, TAU); g.stroke(); } g.globalAlpha = 1; sombra(g, o.x + 3, o.y + 6, 100 * o.k, .5); cel(g, 'verano', o.i, o.x, o.y + Math.sin(t * 1.6 + n * 2), o.k, o.a); }
        for (const o of CAN) cangrejo(g, o, t, dt);
        for (const [x, y] of [[938, 474], [1142, 474]]) if (cdSee(x, y, 80)) { sombra(g, x, y + 5, 34, .5); cel(g, 'verano', 10, x, y, .27); cdFire(g, x, y + 2, t + x); CD.luces.push([x, y, 190, '255,176,96', .9]); }
        for (const o of PEL) pelota(g, o, t, dt);
        if (noc < .5) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const f = Math.max(0, Math.sin(t * 1.4 + i * 2.7)) ** 8, x = i % 2 ? -260 + srnd(i, 91) * 2900 : 2000 + srnd(i, 91) * 480, y = i % 2 ? (i % 4 === 1 ? -70 + srnd(i, 92) * 80 : 1700 + srnd(i, 92) * 80) : 110 + srnd(i, 92) * 400; if (f < .05 || !cdSee(x, y, 20)) continue; g.globalAlpha = f * (1 - noc * 2); g.drawImage(cdSoft('255,250,220'), x - 9 * f, y - 9 * f, 18 * f, 18 * f); } g.restore(); }   // la arena centellea
      },
      aire(g, t) { const noc = cdHora(t)[0]; cables(g, t, '#6b4a34', 46, (x, y, k, i, a) => { const c = (k + i) % 4; if (noc > .05) { brilla(g, PAPEL[c], x, y + 6, 44, .6 * noc); if (k % 2) CD.luces.push([x, y + 6, 110, PAPEL[c], noc * .8]); } men(g, 42 + c, x, y + 6, .44, a); }); },
      clima() { } };
  })();

  const vieja = { letra: 'n', sol: [], suelo: (g, t) => Navidad.suelo(g, t), aire: (g, t) => Navidad.aire(g, t), clima: (g, W, H, t, cx, cy, n) => Navidad.copos(g, W, H, t, cx, cy, n) };
  const L = { navidad: vieja, halloween, primavera, verano }, NOM = { navidad: 'Navidad', halloween: 'Halloween', primavera: 'Primavera', verano: 'Verano' };
  function toca(h = new Date()) { const d = (h.getMonth() + 1) * 100 + h.getDate(); return d >= 1201 || d <= 107 ? 'navidad' : d >= 1010 && d <= 1105 ? 'halloween' : d >= 320 && d <= 620 ? 'primavera' : d >= 621 && d <= 922 ? 'verano' : ''; }
  const cual = () => { const k = state === 'netguest' && net.hostEs !== undefined ? net.hostEs : OPT.base && OPT.base !== 'auto' ? OPT.base : toca(); return L[k] ? k : ''; };
  let act = null;
  function mira() {   // ¿ha cambiado? (ajuste, fecha o anfitrión): suelo, choques y árboles nuevos
    const k = cual(); if (k === act) return; act = k; Navidad.on = k === 'navidad'; if (typeof CDT !== 'undefined') for (const q of [...CDT.T.keys()]) cdTira(q); if (game && game.lobby && curBiome === 'base') genProps();
  }
  const E = () => { mira(); return L[act]; };
  Object.assign(SFX_EXTRA, { pelotazo: (a, v = 1) => { tone(a, 'sine', 210, 92, .13, .13 * v); noiseBurst(a, .05, .05 * v, 'bandpass', 900); tone(a, 'triangle', 420, 240, .07, .04 * v); } });
  return { L, NOM, toca, mira, get k() { E(); return act; }, vista: () => E() ? artGet(act === 'navidad' ? 'nieve-isla' : 'suelo-' + act) : null, get letra() { return E()?.letra || ''; }, get noche() { return L[act]?.noche || [112, 104, 184, 1]; }, get fuegos() { return E()?.fuegos; }, sol: () => { E(); return act === 'navidad' ? Navidad.sol() : L[act]?.sol.filter(s => s[2]) || []; },
    hora: v => act && L[act].hora ? L[act].hora(v) : v, suelo(g, t) { E()?.suelo(g, t); g.globalAlpha = 1; }, aire(g, t, low) { E()?.aire(g, t, low); g.globalAlpha = 1; }, clima(g, W, H, t, cx = 0, cy = 0, n = 90) { E()?.clima(g, W, H, t, cx, cy, n); g.globalAlpha = 1; },
    copa(g, T, x, y, r, a, w) { const e = L[act]; if (!e || !e.copas || T[3] === 'n') return false; cel(g, e.copas, T[4] % 3, x, y, r / 100 * w * (act === 'verano' ? 1.12 : 1), a); return true; }, cel };
})();
