'use strict';
// =============================================================== Navidad entre mundos: la base del 8 de diciembre al 6 de enero (según la fecha del aparato). Solo adorno
// Los prados amanecen nevados, dos abetos con adornos de medio multiverso, guirnaldas de luces entre las farolas, muñecos de nieve, regalos y un trenecito que da
// vueltas al cristal del Reino Helado (se para si te pones en la vía). Dibujos: beta/arte/navidad.py y nieve_base.py. En otra fecha: Navidad.on = true y volver a la base.
const Navidad = (() => {
  const h = new Date(), on = h.getMonth() === 11 && h.getDate() >= 8 || h.getMonth() === 0 && h.getDate() <= 6;
  const ABETOS = [[1912, 338, 88], [470, 972, 64]], VIA = [2170, 1430, 205], HILOS = [[0, 1], [1, 2], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15], [3, 19], [22, 23]], LUZ = ['255,92,76', '255,214,96', '108,232,140', '104,184,255', '255,150,224'];
  const COSAS = [[0, 1912, 430, .42, .1], [1, 536, 1002, .34, -.2], [2, 660, 742, .5, 0], [3, 1130, 1322, .5, 0], [4, 2420, 1545, .52, -.45], [5, 938, 474, .36, 0], [5, 1142, 474, .36, 0], [1, 2392, 470, .42, .3]];   // pieza, x, y, tamaño, giro
  const SOL = [[660, 750, 17], [1130, 1330, 17], [2420, 1545, 30], [1912, 430, 24], [2392, 470, 24], [470, 972, 10]];
  const pieza = (g, i, x, y, k, a = 0) => ftPiece(g, 'navidad', 130 + (i % 4) * 260, 130 + (i >> 2) * 260, 256, 256, x, y, k, a), sombra = (g, x, y, r) => g.drawImage(cdSoft('10,14,40'), x - r + r * .22, y - r * .8 + r * .28, r * 2, r * 1.7);
  const T = { a: 0, v: 1, u: -1 }, HUMO = [];
  function suelo(g, t) {   // va encima de la foto y debajo de todo lo demás
    if (!Navidad.on) return;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = i * 640 - 300, y = j * 575 - 300; if (!cdSee(x + 320, y + 288, 320)) continue; const im = artGet(`ciudadela/n${i}${j}`); if (im) g.drawImage(im, x, y, 640, 575); }
    if (cdSee(VIA[0], VIA[1], 235)) { const im = artGet('navidad-via'); if (im) g.drawImage(im, VIA[0] - 230, VIA[1] - 230, 460, 460); }
    for (const [i, x, y, k, a] of COSAS) if (cdSee(x, y, 90)) { g.globalAlpha = .4; sombra(g, x, y, 92 * k); g.globalAlpha = 1; pieza(g, i, x, y, k, a); }
    tren(g, t); const n = cdHora(t)[0]; if (n > .05) for (const [x, y, r] of ABETOS) CD.luces.push([x, y, r * 2.6, '255,222,160', n * (.9 + .1 * Math.sin(t * 2.1 + x))]);
  }
  function tren(g, t) {
    const dt = clamp(t - T.u, 0, .1); T.u = t; const en = (d, r = VIA[2]) => [VIA[0] + Math.cos(T.a - d) * r, VIA[1] + Math.sin(T.a - d) * r]; const [fx, fy] = en(-.3), alto = players.some(Q => !Q.dead && Math.hypot(Q.x - fx, Q.y - fy) < 48); T.v += ((alto ? 0 : 1) - T.v) * (1 - Math.exp(-dt * (alto ? 7 : 1.6))); T.a = (T.a + dt * .3 * T.v) % TAU;
    if (!cdSee(VIA[0], VIA[1], 270)) { HUMO.length = 0; return; } const K = .37; g.globalAlpha = .45; for (let i = 0; i < 4; i++) { const [x, y] = en(i * .275 + (i ? .02 : 0)); sombra(g, x, y, 30); } g.globalAlpha = 1;
    for (let i = 3; i >= 0; i--) { const d = i * .275 + (i ? .02 : 0), [x, y] = en(d); pieza(g, i ? 7 : 6, x, y, K, T.a - d + Math.PI / 2 + Math.sin(t * 19 + i) * .008 * T.v); }
    const n = cdHora(t)[0], [lx, ly] = en(-.24); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 + .3 * n; g.drawImage(cdSoft('255,226,150'), lx - 34, ly - 34, 68, 68); g.restore(); if (n > .1) CD.luces.push([lx, ly, 120, '255,226,170', n]);
    const [cx, cy] = en(-.085); if (T.v > .15 && !cdLow() && t - (T.h || 0) > .16) { T.h = t; HUMO.push([cx, cy, t, Math.random()]); } while (HUMO.length && t - HUMO[0][2] > 1.7) HUMO.shift();
  }
  function aire(g, t) {   // por encima de los personajes: humo, abetos y guirnaldas
    if (!Navidad.on) return;
    for (const [x, y, t0, s] of HUMO) { const f = (t - t0) / 1.7, r = 6 + 17 * f; if (f < 0) continue; g.globalAlpha = .75 * (1 - f); g.drawImage(cdSoft('240,244,255'), x - r * 1.4 + (s - .5) * 14 * f + 16 * f, y - r * 1.4 - 24 * f, r * 2.8, r * 2.8); }
    for (const T of ABETOS) abeto(g, T, t); g.globalAlpha = 1;
    for (const [i, [a, b]] of HILOS.entries()) hilo(g, CD_LAMPS[a], CD_LAMPS[b], i, t); g.globalAlpha = 1;
  }
  function abeto(g, A, t) {
    const [x, y, r] = A; if (!cdSee(x, y, r * 1.3)) return; const im = artGet('navidad-arbol'), bajo = players.some(Q => Q === me && Math.hypot(Q.x - x, Q.y - y) < r * .9), k = r / 150 * 380; A[3] = A[3] === undefined ? 1 : A[3] + ((bajo ? .36 : 1) - A[3]) * .12; if (!im) return;
    g.globalAlpha = .5 * A[3]; sombra(g, x + r * .16, y + r * .2, r * 1.2); g.globalAlpha = A[3]; g.save(); g.translate(x, y); g.rotate(Math.sin(t * .7 + x) * .012); g.drawImage(im, -k / 2, -k / 2, k, k); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; const s = 1 + .12 * Math.sin(t * 2.4); g.globalAlpha = .55 * A[3]; g.drawImage(cdSoft('255,226,120'), x - r * .5 * s, y - r * .5 * s, r * s, r * s);
    for (let i = 0; i < (cdLow() ? 8 : 18); i++) { const q = Math.max(0, Math.sin(t * (1.3 + srnd(i, 5)) + i * 2.1)), a = i * 2.4, d = r * (.25 + .66 * Math.sqrt((i + .5) / 18)), z = r * .13 * (.5 + q); g.globalAlpha = .9 * q * q * A[3]; g.drawImage(cdSoft(LUZ[i % 5]), x + Math.cos(a) * d - z, y + Math.sin(a) * d - z, z * 2, z * 2); } g.restore();
  }
  function hilo(g, [x0, y0], [x1, y1], i, t) {   // cable que cuelga un poco y bombillas que se encienden por turnos
    const L = Math.hypot(x1 - x0, y1 - y0); if (!cdSee((x0 + x1) / 2, (y0 + y1) / 2, L / 2 + 30)) return; const ux = (x1 - x0) / L, uy = (y1 - y0) / L, vert = Math.abs(uy) > .8, C = L > 220 ? 26 : 13, px = vert ? C * (i % 2 ? -1 : 1) : 0, py = vert ? 0 : C, mx = (x0 + x1) / 2 + px * 1.7, my = (y0 + y1) / 2 + py * 1.7, en = u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * my + u * u * y1];
    g.globalAlpha = .3; g.strokeStyle = '#0a0a24'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 7, y0 + 12); g.quadraticCurveTo(mx + 7, my + 12, x1 + 7, y1 + 12); g.stroke(); g.globalAlpha = 1; g.strokeStyle = '#1f3a2c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); g.stroke();
    const n = Math.round(L / 24), no = cdHora(t)[0]; for (let k = 1; k < n; k++) { const [x, y] = en(k / n); if (!cdSee(x, y, 20)) continue; const c = LUZ[(k + i) % 5], e = Math.floor(t * 1.4 + k) % 3 ? 1 : .3, s = k % 2 ? 1 : -1, bx = x + (vert ? 3.4 * s : 0), by = y + (vert ? 0 : 3.4);
      g.globalAlpha = .85 * e; g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft(c), bx - 21, by - 21, 42, 42); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#14251c'; g.beginPath(); g.arc(bx, by, 5.6, 0, TAU); g.fill(); g.fillStyle = `rgb(${c})`; g.beginPath(); g.arc(bx, by, 4.3, 0, TAU); g.fill(); if (e === 1) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(bx - 1.3, by - 1.3, 1.5, 0, TAU); g.fill(); } }
    if (no > .1) for (let k = 1; k < 4; k++) { const [x, y] = en(k / 4); CD.luces.push([x, y, 95, LUZ[(k + i) % 5], no * .55]); }
  }
  let copo = null;
  function copos(g, W, H, t, cx = 0, cy = 0, n = 90) {   // nieva en tres planos: los de cerca, más grandes y más rápidos
    if (!Navidad.on) return; if (!copo) { copo = document.createElement('canvas'); copo.width = copo.height = 32; const q = copo.getContext('2d'), G = q.createRadialGradient(16, 16, 1, 16, 16, 15); G.addColorStop(0, '#fff'); G.addColorStop(.55, 'rgba(255,255,255,.95)'); G.addColorStop(1, 'rgba(225,238,255,0)'); q.fillStyle = G; q.fillRect(0, 0, 32, 32); }
    g.save(); for (let i = 0; i < n; i++) { const z = i % 3, v = [26, 44, 72][z], r = [2.1, 3.1, 4.7][z] * (.8 + .4 * srnd(i, 3)), w = W + 40, h = H + 40, x = (((srnd(i, 1) * w + Math.sin(t * .6 + i) * 22 + t * 11 - cx * (.6 + z * .25)) % w) + w) % w - 20, y = (((srnd(i, 2) * h + t * v - cy * (.6 + z * .25)) % h) + h) % h - 20; g.globalAlpha = [.6, .75, .85][z]; g.drawImage(copo, x - r, y - r, r * 2, r * 2); } g.restore();
  }
  return { on, suelo, aire, copos, sol: () => Navidad.on ? SOL : [] };
})();
