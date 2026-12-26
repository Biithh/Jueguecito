'use strict';
// =============================================================== La base: «Cruce de multiversos», una plaza entre dimensiones (motor)
// El decorado es una foto cenital modelada en 3D (beta/arte/multiverso.py); lo que vive en cada mundo está en multiverso.js y las colisiones, en multiverso-datos.js.
//   cdFloor  cielo + isla     cdGround  a ras de suelo     drawLobby (05-base.js)  lo que se mueve en cada estación     cdAir  copas, noche y placas
// Cómo se mantiene ligera (no deshacer):
//   · la foto va en 20 baldosas (img/arte/ciudadela/XY.webp): solo están en memoria las que se ven, al tamaño exacto de la pantalla, y se sueltan al salir (cdSoltar)
//   · el cielo se pinta solo en la franja que asoma por fuera de la isla
//   · el agua y la noche se calculan en lienzos pequeños anclados al mundo; la noche solo rehace las luces que se mueven
//   · fuego, placas, expositores, remolino y cartas son dibujos guardados
//   · si el ordenador no llega, baja sola de nivel (cdCalidad): CD.q 0 completo · 1 sin adornos · 2 sin vecinos
// Las posiciones coinciden con las de la foto: si mueves algo aquí, dejará de cuadrar. Prefijo: cd

const CD = { x: 1040, y: 860, m: 300, q: 0, luces: [], n: 0 };   // centro de la plaza y margen de la foto alrededor del mundo
const CD_TREES = MV_DATA.copa, CD_LAMPS = MV_DATA.farol;
// ---------------------------------------------------------------- lo que choca
const cdSolids = () => [...MV_DATA.sol, [1040, 232, 50], ...Temporada.sol(), ...CD_TREES.map(([x, y]) => [x, y, 10])];   // [x, y, radio]; el segundo es la cápsula
const cdWalls = () => { const W = WORLD.w, H = WORLD.h; return [[0, 0, W, 58], [0, H - 58, W, 58], [0, 0, 58, H], [W - 58, 0, 58, H], ...MV_DATA.wall]; };   // cajas invisibles [x, y, ancho, alto]
// ---------------------------------------------------------------- imágenes
const ARTS = {};
function artGet(name) {   // hoja de dibujos: se pide al usarla por primera vez; mientras llega devuelve null
  let im = ARTS[name];
  if (!im) { im = ARTS[name] = new Image(); im.onerror = () => { im.bad = true; }; im.src = 'img/arte/' + name + '.webp'; if (im.decode) im.decode().then(() => name === 'emblemas' ? artAbre(im) : Motor.on ? Motor.trae(im, im.src) : 0).then(() => { im.ok = true; }, () => { im.ok = !im.bad && im.naturalWidth > 0; }); else im.onload = () => { im.ok = true; }; }
  return im.ok ? im : null;
}
function ftPiece(g, name, sx, sy, sw, sh, x, y, k = 1, rot = 0) { const im = artGet(name); if (!im) return; const K = im.naturalWidth / 1040; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(k, k); g.drawImage(im, (sx - sw / 2) * K, (sy - sh / 2) * K, sw * K, sh * K, -sw / 2, -sh / 2, sw, sh); g.restore(); }   // hojas de piezas: 1040 px de ancho a escala 1
const artAbre = im => PUEDE_BLOB ? bajaBlob(im.src).then(b => createImageBitmap(b)).then(b => { im._nb = b; setTimeout(() => { b.close(); im._nb = null; }, 60000); }, () => {}) : 0;   // abierta en otro hilo durante un minuto: recortar de ella no para el juego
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
// La foto: 5 × 4 baldosas de 640 × 575 unidades de mundo
const CDT = { w: 640, h: 575, nx: 5, ny: 4, T: new Map(), sc: 0, van: 0 };
function cdPide(k, sc) {   // carga una baldosa y la deja al tamaño justo de la pantalla (fuera del hilo principal si se puede)
  const L = Temporada.letra, o = { b: null, al: 0, u: CD.n, c: L ? undefined : null }, base = 'img/arte/ciudadela/', op = sc < 1.98 ? { resizeWidth: Math.round(CDT.w * sc), resizeHeight: Math.round(CDT.h * sc), resizeQuality: 'high' } : undefined; CDT.T.set(k, o); CDT.van++;
  const trae = (url, listo) => { const imagen = () => { const im = new Image(); im.onload = () => { if (window.createImageBitmap) createImageBitmap(im, op).then(listo, () => listo(im)); else listo(im); }; im.onerror = () => listo(null); im.src = url; }; if (PUEDE_BLOB) bajaBlob(url).then(b => createImageBitmap(b, op)).then(listo, imagen); else imagen(); }, deja = q => b => { if (CDT.T.get(k) === o) o[q] = b; else if (b && b.close) b.close(); };
  trae(base + k + '.webp', b => { CDT.van--; deja('b')(b); }); if (L) trae(base + L + k + '.webp', deja('c'));   // `c`: el suelo del estilo de la temporada (js/estilos-base.js), encima de la foto
}
function cdTira(k) { const o = CDT.T.get(k); CDT.T.delete(k); if (o && o.b && o.b.close) o.b.close(); if (o && o.c && o.c.close) o.c.close(); }
function cdSoltar() {   // al salir de la base se suelta todo lo pesado; queda la miniatura para volver sin esperar
  for (const k of [...CDT.T.keys()]) cdTira(k); for (const k in ARTS) if (k !== 'ciudadela-s' && !/^(rescate|nubes|fx-humo|capsula)$/.test(k) && !Baldosas.suya(k)) delete ARTS[k];
  mvPat = null; CD.agua = null; CD.lm = CD.lf = null; CD.exp = null; CD.rem = null; CD.viva = false; for (const k in ST_CARD) delete ST_CARD[k];
}
function cdLista() {   // ¿están ya puestas todas las baldosas que se ven?
  const M = CD.m; for (let j = 0; j < CDT.ny; j++) for (let i = 0; i < CDT.nx; i++) { const x = i * CDT.w - M, y = j * CDT.h - M; if (x > cam.x + VW || y > cam.y + VH || x + CDT.w < cam.x || y + CDT.h < cam.y) continue; const o = CDT.T.get(i + '' + j); if (!o || !o.b || o.al < 1) return false; } return true;
}
function cdFloor(cx, cy) {
  const g = ctx, t = game.t, S = cdSc(), sc = Math.min(2, OPT.fx === 'bajo' ? Math.min(1, S) : S); CD.viva = true; cdCalidad(); const ms = performance.now(), paso = Math.min(0.5, (ms - (CDT.ms || ms)) / 160); CDT.ms = ms;
  if (Math.abs(sc - CDT.sc) > 0.01) { for (const k of [...CDT.T.keys()]) cdTira(k); CDT.sc = sc; }
  mvNubes(g, cx, cy, t); mvCielo(g, cx, cy, t);
  const mini = artGet('ciudadela-s'), M = CD.m, px = v => Math.round(v * S) / S, falta = [], tapado = Baldosas.tapado || Rescate.on; let nuevas = 0;
  for (let j = 0; j < CDT.ny; j++) for (let i = 0; i < CDT.nx; i++) {
    const wx = i * CDT.w - M, wy = j * CDT.h - M, d = Math.max(wx - cx - VW, cx - wx - CDT.w, wy - cy - VH, cy - wy - CDT.h), k = i + '' + j, o = CDT.T.get(k);
    if (d > 520) { if (o && o.b) cdTira(k); continue; }
    if (!o) { if (d < 240) falta.push([d, k]); if (d > 0) continue; }
    if (d > 0) continue;
    const x = px(wx - cx), y = px(wy - cy), w = px(wx + CDT.w - cx) - x, h = px(wy + CDT.h - cy) - y;   // bordes al píxel: sin rayas entre baldosas
    if (o && o.b && o.c !== undefined && (o.al > 0 || nuevas < 1 || tapado)) { if (!o.al) nuevas++; o.al = tapado ? 1 : Math.min(1, o.al + Math.max(0.1, paso)); }   // como mucho una baldosa nueva por fotograma
    const al = o && o.b ? o.al : 0;
    if (al < 1 && mini) { const q = mini.naturalWidth / 3200; g.drawImage(mini, i * CDT.w * q, j * CDT.h * q, CDT.w * q, CDT.h * q, x, y, w, h); const v = Temporada.vista(), e = v && v.naturalWidth / 3200; if (v) g.drawImage(v, i * CDT.w * e, j * CDT.h * e, CDT.w * e, CDT.h * e, x, y, w, h); }
    if (al > 0) { g.globalAlpha = al; g.drawImage(o.b, x, y, w, h); if (o.c) g.drawImage(o.c, x, y, w, h); g.globalAlpha = 1; }
  }
  falta.sort((a, b) => a[0] - b[0]); for (const [, k] of falta) { if (CDT.van > 4) break; cdPide(k, sc); }
}
// ---------------------------------------------------------------- a ras de suelo (coordenadas de mundo)
const cdPiece = (g, u, v, w, h, x, y, k, a) => { const im = artGet('ciudadela-piezas'); if (!im) return; const K = im.naturalWidth / 1040; g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(im, (u - w / 2) * K, (v - h / 2) * K, w * K, h * K, -w / 2 * k, -h / 2 * k, w * k, h * k); g.restore(); };   // pieza suelta (unidades de piezas(): celdas de 260)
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
const cdPondPath = g => { for (let i = 0; i <= 60; i++) { const t = i / 60 * TAU; g.lineTo(2230 + Math.cos(t) * (203 + 18 * Math.sin(t * 3 + 1) + 10 * Math.sin(t * 5)), 300 + Math.sin(t) * (116 + 12 * Math.sin(t * 2) + 8 * Math.sin(t * 4 + 2))); } g.closePath(); for (const [x, y, r] of CD_LILY) { g.moveTo(x + r, y); g.arc(x, y, r, TAU, 0, true); } };   // la orilla, con huecos para los nenúfares
const cdPuente = g => { g.beginPath(); g.rect(1900, 60, 760, 500); g.moveTo(2300, 158); g.lineTo(2253, 437); g.lineTo(2176, 437); g.lineTo(2222, 158); g.closePath(); g.clip('evenodd'); };   // todo menos el puente: el agua y las carpas pasan por debajo
function cdGround() {
  const g = ctx, t = game.t, low = cdLow(), noc = cdHora(t)[0]; cdTema(); if (CD.ondaP && !lobbyPanel) { CD.ondaP = false; CD.ondaT = t; CD.cine = me && state !== 'netguest' ? [me.x, me.y] : null; } CD.luces.length = 0; if (CD.fiestaP) { CD.fiestaP = false; CD.fiesta = t + 0.01; } if (CD.ondaT > t + 1) CD.ondaT = -99; if (CD.fiesta > t + 1) CD.fiesta = 0;
  Temporada.suelo(g, t); mvPlaza(g, t, low);
  for (const Q of players) if (!Q.dead && cdPondIn(Q.x, Q.y)) cdRipple(g, Q.x, Q.y, t);
  if (cdSee(2230, 300, 240)) {   // estanque: carpas, ondas y destellos
    g.save(); cdPuente(g);
    for (let i = 0; i < 6; i++) { const sp = (0.16 + srnd(i, 51) * 0.12) * (i % 2 ? -1 : 1), a = t * sp + i * 1.7, ra = 70 + srnd(i, 52) * 95, rb = 34 + srnd(i, 53) * 50, x = 2230 + Math.cos(a) * ra, y = 300 + Math.sin(a) * rb; cdFish(g, x, y, Math.atan2(Math.cos(a) * rb * sp, -Math.sin(a) * ra * sp), 1.05 + srnd(i, 54) * 0.35, ['#ff7a2e', '#fff3e2', '#ffb02e', '#f4442e', '#fffaf0', '#ff8f4a'][i], ['#fff3e2', '#ff6a2a', '#fff', '#fff3e2', '#2b2b35', '#fff'][i], Math.sin(t * 7 + i * 2)); }
    g.restore(); cdAgua(g, 'poza', cdPondPath, 1995, 160, 545, 280, t, [[12, 0.3], [6, 0.4]], cdPuente); if (!low) cdFlotan(g, t, noc);
    g.strokeStyle = '#dcf9ff'; for (let i = 0; i < 6; i++) { const f = (t * 0.22 + srnd(i, 5)) % 1, px = 2230 + (srnd(i, 6) - 0.5) * 240, py = 300 + (srnd(i, 7) - 0.5) * 120; if (Math.abs(px - 2237) < 60) continue; g.globalAlpha = 0.4 * Math.sin(Math.PI * f); g.lineWidth = 1.6; g.beginPath(); g.arc(px, py, 4 + f * 24, 0, TAU); g.stroke(); } g.globalAlpha = 1;
  }
  mvMundos(g, t, low, noc); if (CD.q < 2) { mvGente(g, t); cdVisitas(g, t); }
  { const n = lbNear('start');   // las baldosas amarillas se encienden una tras otra hacia la cápsula
    if (cdSee(1040, 500, 140)) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const f = Math.max(0, Math.sin(t * 2.6 + i * 0.75)); g.globalAlpha = 0.8 * f * f; g.drawImage(cdSoft('255,214,110'), 1040 - 30, 440 + i * 36 - 24, 60, 48); } g.restore(); }
    Capsula.base(1040, 232, n); }
  if (cdSee(2170, 1430, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 + 0.1 * Math.sin(t * 1.4); g.drawImage(cdSoft('150,225,255'), 2030, 1290, 280, 280); for (let i = 0; i < (low ? 6 : 12); i++) { const f = (t * 0.5 + srnd(i, 61)) % 1, a = srnd(i, 62) * TAU, d = 30 + srnd(i, 63) * 140, s = Math.sin(Math.PI * f); g.globalAlpha = s; g.fillStyle = '#ffffff'; avStar(g, 2170 + Math.cos(a) * d, 1430 + Math.sin(a) * d * 0.93, 5.5 * s, 0.2); g.fill(); } g.restore(); }   // el hielo centellea
  g.globalAlpha = 1;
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
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.52, px = x + Math.cos(a) * 97, py = y + Math.sin(a) * 97, c0 = CHARS[(k * 11 + 3 + lp * 7) % CHARS.length], c = prestado(c0.id) ? CHARS[0] : c0, im = cdExpuesto(k, c, a + Math.PI); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * sc; g.drawImage(cdSoft(cdTono(rkHex(c.color))), px - 34, py - 34, 68, 68); g.restore(); if (im && sc > 0.05) g.drawImage(im, px - 55 * sc, py - 55 * sc, 110 * sc, 110 * sc); }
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
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 20; i++) { const a = i * TAU / 20, on = Math.max(0, Math.sin(t * 4 - i * TAU / 5)); g.globalAlpha = 0.25 + 0.75 * on; g.drawImage(cdSoft('255,226,140'), x + Math.cos(a) * 97 - 13, y + Math.sin(a) * 97 - 13, 26, 26); } g.restore();
}
function cdTele(busy, df) {   // consola con su código y plataforma arcana que se cierra como un iris
  const g = ctx, t = game.t, S = LOBBY.net, C = LOBBY.chamber, x = C.x, y = C.y; if (!cdSee(1600, 264, 260)) return; const host = net.role === 'host' && net.code;
  g.save(); g.translate(S.x + 6, S.y); g.rotate(Math.PI / 2); g.fillStyle = '#0b1420'; g.fillRect(-30, -14, 60, 28); g.globalAlpha = 0.16; g.fillStyle = '#ffb060'; for (let k = 0; k < 7; k++) g.fillRect(-30, -14 + ((k * 4 + t * 8) % 28), 60, 1.2); g.globalAlpha = 1; g.fillStyle = host ? '#8dffb0' : busy ? '#ffe08a' : '#ffc88a'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(busy ? 'CONECTA…' : host ? net.code : state === 'netguest' ? 'EN LÍNEA' : 'LISTO', 0, 0.5); g.textBaseline = 'alphabetic'; g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) { const f = (t * (busy ? 1.8 : 0.45) + k / 3) % 1; g.globalAlpha = Math.sin(Math.PI * f) * (busy || host ? 1 : 0.6); g.drawImage(cdSoft('110,220,255'), S.x + 36 + f * 84 - 12, S.y - 14 + k * 14 - 12 + Math.sin(f * 6) * 4, 24, 24); }
  g.globalAlpha = 0.35 + 0.12 * Math.sin(t * 3) + (busy ? 0.3 : 0); g.drawImage(cdSoft('90,200,255'), x - 120, y - 120, 240, 240);
  g.beginPath(); g.arc(x, y, 53, 0, TAU); g.save(); g.clip(); for (let k = 0; k < 5; k++) { const f = (t * (busy ? 1.4 : 0.4) + k / 5) % 1; g.globalAlpha = 0.75 * (1 - f) * f * 4; g.strokeStyle = '#a8ecff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 52 * (1 - f), 0, TAU); g.stroke(); }
  g.globalAlpha = 0.85; g.strokeStyle = '#5fd6ff'; g.lineWidth = 2; for (const [r, n, sp] of [[44, 3, 0.7], [30, 4, -1.1]]) { g.beginPath(); for (let i = 0; i < n; i++) { const a = t * sp * (busy ? 4 : 1) + i * TAU / n, b = a + TAU / n * 2 / (n === 3 ? 1 : 1); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + TAU / n) * r, y + Math.sin(a + TAU / n) * r); } g.stroke(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  g.restore(); g.restore();
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3 - Math.PI / 2, px = x + Math.cos(a) * 100, py = y + Math.sin(a) * 100, f = 0.7 + 0.3 * Math.sin(t * 5 + k * 2); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * 0.8; g.drawImage(cdSoft('90,210,255'), px - 30, py - 30, 60, 60); if (busy || Math.sin(t * 1.3 + k * 2.1) > 0.93) { g.globalAlpha = 0.9; g.strokeStyle = '#e4faff'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); for (let i = 1; i < 6; i++) { const q = i / 6; g.lineTo(px + (x - px) * q + rand(-8, 8), py + (y - py) * q + rand(-8, 8)); } g.lineTo(x, y); g.stroke(); } g.restore(); }
  if (df > 0) { g.save(); g.beginPath(); g.arc(x, y, 54, 0, TAU); g.clip(); const o = (1 - Math.min(1, df)) * 56; for (let i = 0; i < 8; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / 8 + (1 - df) * 0.8); const q = g.createLinearGradient(o, -40, o + 50, 40); q.addColorStop(0, i % 2 ? '#c6ced8' : '#aab4c0'); q.addColorStop(1, '#4a5564'); g.fillStyle = q; g.beginPath(); g.moveTo(o, -80); g.lineTo(o + 90, -80); g.lineTo(o + 90, 24); g.lineTo(o, 24); g.closePath(); g.fill(); g.strokeStyle = '#1c2430'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = 'rgba(225,210,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(o + 1.6, -80); g.lineTo(o + 1.6, 22); g.stroke(); g.restore(); } g.restore(); }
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
  if (noc < 0.9) { g.globalCompositeOperation = 'lighter'; for (const [i, [x, y]] of CD_LAMPS.entries()) if (cdSee(x, y, 60)) { g.globalAlpha = 0.3 * (0.8 + 0.12 * Math.sin(t * 6 + i * 1.9)) * (1 - noc); g.drawImage(cdSoft('110,225,255'), x - 58, y - 58, 116, 116); } g.globalCompositeOperation = 'source-over'; }
  for (const [i, T] of CD_TREES.entries()) { const [x, y, r, k, s] = T; if (!i && Navidad.on || !cdSee(x, y, r * 1.3 + 6)) continue; const d = Math.hypot(me.x - x, me.y - y), to = d < r * 0.95 + 8 ? 0.34 : 1; T.al = T.al === undefined ? to : T.al + (to - T.al) * 0.12; g.globalAlpha = T.al; const w = 1 + 0.01 * Math.sin(t * 1.1 + i), X = x + Math.sin(t * 0.8 + i * 1.7) * 2.6, Y = y + Math.cos(t * 0.7 + i) * 1.8, a = (srnd(i, 771) - 0.5) * 1.1; if (Temporada.copa(g, T, X, Y, r, a, w)); else if (k === 'n') ftPiece(g, 'nieve-piezas', 130 + (i % 2) * 260, 130, 256, 256, X, Y, r / 100 * w, a); else cdPiece(g, 130 + (s % 3) * 260, k === 'v' ? 130 : 390, 256, 256, X, Y, r / 100 * w, a); }   // copas con vaivén; se aclaran si estás debajo
  g.globalAlpha = 1;
  if (!low) {
    if (cx + VW > 1850 && cy + VH > 1150) for (let i = 0; i < 26; i++) { const sp = 26 + srnd(i, 111) * 26, wx = 1870 + (srnd(i, 112) * 660 + t * sp) % 660, wy = 1200 + (srnd(i, 113) * 430 + t * sp * 0.45) % 430; if (!cdSee(wx, wy, 6)) continue; const z = 2.4 + srnd(i, 114) * 2.4; g.globalAlpha = 0.9 * Math.min(1, (wx - 1870) / 40, (2530 - wx) / 40); g.drawImage(cdSoft('255,255,255'), wx - z, wy - z, z * 2, z * 2); }   // copos sobre el reino helado
  }
  Temporada.aire(g, t, low);
  mvAire(g, t, low, noc, cx, cy);
  cdNoche(g, t); cdOnda(g, t, cdTono(cdTema()[0])); cdFiesta(g, t, low); if (Eco.m) Eco.m.aire(g, t);
  g.restore(); g.globalAlpha = 1; Temporada.clima(g, VW, VH, t, cx, cy, low ? 36 : 96);
  LB_PLACAS.length = 0; const av = !lobbyPanel && !lobbyAnim && stationNear(me); if (!cdCineOn() && !Eco.m?.cine() && !Capsula.enBase()) for (const L of CD_LABELS) if (!(av && Math.abs(L[0] - VW / 2) < 330 && L[1] > VH - 185 && L[1] < VH - 88)) stationLabel(...L); CD_LABELS.length = 0;   // debajo del aviso «pulsa E» no se pinta ninguna
}
const CD_LABELS = [];
function cdLabel(x, y, text, col, sub) {   // placa de una estación: si cae bajo el título de arriba, baja lo justo para leerse
  if (x < -200 || x > VW + 200 || y < -90 || y > VH + 60) return; if (y < 96 && Math.abs(x - VW / 2) < 330) y = 96; if (y < 72 && (x > VW - 230 || x < 290)) y = 72; if (!MOBILE && Math.abs(x - VW / 2) < 290 && y > VH - 92) y = VH - 92; if (text === LOBBY.train.name && me && me.x > ARENA.x && me.y > ARENA.y - 10 && me.y < ARENA.y + ARENA.h) return; CD_LABELS.push([x, y, text, col, sub]);
}
function lbNear(k) { const s = LOBBY[k]; return me && !game.inspect ? Math.max(0, 1 - Math.hypot(me.x - s.x, me.y - s.y) / 260) : 0; }
function ftWalk(P, t, sp) {   // paseo por una línea de puntos, ida y vuelta: [x, y, ángulo, andando]
  if (!P.R) { P.R = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const p = P[i], f = o => { const d = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1, m = Math.min(26, d * 0.4); return [p[0] + (o[0] - p[0]) / d * m, p[1] + (o[1] - p[1]) / d * m]; }, a = f(P[i - 1]), b = f(P[i + 1]); P.R.push(a, [(a[0] + b[0] + p[0] * 2) / 4, (a[1] + b[1] + p[1] * 2) / 4], b); } P.R.push(P[P.length - 1]); P.L = [0]; for (let i = 1; i < P.R.length; i++) P.L.push(P.L[i - 1] + Math.hypot(P.R[i][0] - P.R[i - 1][0], P.R[i][1] - P.R[i - 1][1])); }   // esquinas redondeadas
  const R = P.R, T = P.L[P.L.length - 1], per = 2 * T / sp + 6, u = t % per; let d, dir = 1; if (u < T / sp) d = u * sp; else if (u < T / sp + 3) d = T; else if (u < 2 * T / sp + 3) { d = T - (u - T / sp - 3) * sp; dir = -1; } else { d = 0; dir = -1; }
  let i = 1; while (i < R.length - 1 && P.L[i] < d) i++; const f = (d - P.L[i - 1]) / (P.L[i] - P.L[i - 1] || 1), a = R[i - 1], b = R[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2((b[1] - a[1]) * dir, (b[0] - a[0]) * dir), d !== T && d !== 0];
}
// ---------------------------------------------------------------- los personajes que tienes viven aquí: pasean, charlan y te saludan si te acercas (solo dibujo)
const CD_VISITAS = [{ P: [[300, 420], [300, 660], [352, 760], [352, 960], [300, 1010], [300, 1360]], sp: 46 }, { P: [[1862, 440], [1770, 520], [1716, 640], [1716, 860], [1716, 1180], [1770, 1300]], sp: 40 }, { x: 806, y: 380, a: 0.15 }, { x: 858, y: 388, a: Math.PI + 0.15 }, { x: 2262, y: 296, a: Math.PI * 0.8 }, { P: [[960, 520], [960, 440], [1120, 440], [1120, 520]], sp: 30 }], CD_VIS = [];
function cdVisita(n, x, y, t) {   // quién ocupa el sitio n: un personaje desbloqueado que no lleve nadie ni esté ya en otro sitio
  const v = CD_VIS[n]; if (v && (t < v.t || cdSee(x, y, 160)) && !players.some(p => p.c === v.c)) return v; const L = CHARS.filter(c => isUnlocked(c.id) && c.id !== 'kaiju' && c.id !== 'pilota' && !players.some(p => p.c === c) && !CD_VIS.some(q => q && q.c === c) && !MV_GENTE.some(q => q[0] === c.id));
  return (CD_VIS[n] = { c: L.length ? L[Math.floor(Math.random() * L.length)] : null, t: t + 70 + n * 9, a: null, h: 0 });
}
function cdVisitas(g, t) {
  for (const [n, s] of CD_VISITAS.entries()) { const W = s.P ? ftWalk(s.P, t + n * 31, s.sp) : [s.x, s.y, s.a, false]; if (!cdSee(W[0], W[1], 70)) { if (CD_VIS[n] && t > CD_VIS[n].t) CD_VIS[n] = null; continue; }
    const v = cdVisita(n, W[0], W[1], t); if (!v.c) continue; const cerca = me && !me.dead && d2(me.x, me.y, W[0], W[1]) < 105 * 105; if (cerca && !v.near) v.h = t; v.near = cerca;
    const to = cerca ? Math.atan2(me.y - W[1], me.x - W[0]) : W[2] + (W[3] ? 0 : Math.sin(t * 0.7 + n) * 0.16); if (v.a === null) v.a = to; v.a += Math.atan2(Math.sin(to - v.a), Math.cos(to - v.a)) * 0.12; const hop = v.h && t >= v.h && t - v.h < 0.7 ? Math.abs(Math.sin((t - v.h) / 0.7 * TAU)) * 11 : 0, X = W[0], Y = W[1] - hop;
    if (cdHora(t)[0] > 0.3) CD.luces.push([X, Y, 105, '214,216,240', cdHora(t)[0] * 0.7]);
    drawAvatar(v.c, X, Y, v.a, { t: t + n * 3, moving: W[3], vivo: 1, scale: 1.05 + hop * 0.006 });
    const e = t - v.h; if (v.h && e >= 0 && e < 1.5) { const q = Math.min(1, e * 6), z = 7 * q * (1 + 0.1 * Math.sin(e * 14)); g.save(); g.globalAlpha = clamp((1.5 - e) * 3, 0, 1); g.translate(X, W[1] - 46 - e * 9); g.fillStyle = '#ff5d86'; g.strokeStyle = '#5a1230'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, z); g.bezierCurveTo(-z * 1.9, -z * 0.3, -z * 0.9, -z * 1.5, 0, -z * 0.45); g.bezierCurveTo(z * 0.9, -z * 1.5, z * 1.9, -z * 0.3, 0, z); g.stroke(); g.fill(); g.restore(); } }
  { const e = t % 7.2, i = Math.floor(t / 3.6) % 2, [x, y] = i ? [806, 380] : [858, 388]; if (cdSee(x, y, 60) && CD_VIS[2] && CD_VIS[2].c && CD_VIS[3] && CD_VIS[3].c && e % 3.6 < 2.2) { const u = e % 3.6, q = Math.min(1, u * 5, (2.2 - u) * 5); g.save(); g.translate(x, y - 44); g.scale(q, q); g.fillStyle = '#fffdf4'; g.strokeStyle = '#4a3a5c'; g.lineWidth = 2; rrect(-17, -12, 34, 19, 9); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-3, 6); g.lineTo(0, 13); g.lineTo(5, 6); g.fill(); g.stroke(); g.fillStyle = '#fffdf4'; g.fillRect(-3, 3, 9, 4); g.fillStyle = '#6a5a80'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-8 + k * 8, -2.5 - 2.4 * Math.max(0, Math.sin(u * 9 - k * 0.9)), 2.2, 0, TAU); g.fill(); } g.restore(); } }   // dos que charlan: bocadillos por turnos
  g.globalAlpha = 1;
}
// ---------------------------------------------------------------- el portal toma el color del mapa elegido y suelta cosas suyas
const CD_TEMAS = { bosque: ['110,225,110', 'hoja'], desierto: ['255,186,84', 'arena'], nieve: ['150,218,255', 'copo'], cementerio: ['255,130,40', 'brasa'], volcan: ['255,96,30', 'brasa'], ciudad: ['120,175,255', 'chispa'], pantano: ['160,220,90', 'burbuja'], cristal: ['200,130,255', 'cristal'], laberinto: ['245,220,110', 'chispa'], agencia: ['255,160,80', 'chispa'], nave: ['90,230,220', 'burbuja'],
  reino: ['120,225,100', 'moneda'], estrella: ['130,175,255', 'estrella'], cubos: ['120,220,120', 'cubo'], tren: ['235,185,125', 'arena'], barco: ['95,165,240', 'burbuja'], hogwarts: ['255,205,110', 'estrella'], ooo: ['255,130,195', 'dulce'], sanctum: ['120,255,190', 'hoja'], claro: ['150,210,150', 'hoja'], camping: ['255,180,100', 'brasa'], jurasico: ['130,210,90', 'hoja'], coliseo: ['255,205,120', 'arena'], shibuya: ['255,90,195', 'chispa'], super: ['255,100,100', 'dulce'], namek: ['110,240,190', 'burbuja'],
  olimpo: ['130,205,255', 'estrella'], duat: ['255,196,96', 'arena'], maravillas: ['255,130,195', 'dulce'], atlantida: ['80,235,205', 'burbuja'], bifrost: ['160,190,255', 'estrella'], nautilus: ['100,220,235', 'burbuja'], oz: ['110,230,140', 'cristal'] };
function cdTema() {
  const k = state === 'netguest' ? net.hostMap || 'aleatorio' : OPT.map; if (CD.mapa !== k) { if (CD.mapa !== undefined && CD.mapaG === game && game.t > .6) CD.ondaP = true; CD.mapa = k; }   // solo si se elige estando aquí: al volver de una partida no
  if (CD.mapaG !== game) { CD.mapaG = game; CD.ondaP = false; CD.ondaT = -99; CD.cine = null; CD_VIS.length = 0; }   // el reloj vuelve a empezar: los que pasean, también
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
function cdFiesta(g, t, low) {   // fuegos artificiales sobre el vacío: de noche, de vez en cuando; y al volver con un récord, seguidos
  const fiesta = CD.fiesta && t - CD.fiesta < 45, n = cdHora(t)[0]; if (low || (n < 0.6 && !fiesta)) return; g.save(); g.globalCompositeOperation = n > 0.4 ? 'lighter' : 'source-over';
  for (let j = 0; j < 3; j++) { const T = fiesta ? 2.6 : Temporada.fuegos || 9, q = t / T + j / 3, k = Math.floor(q), u = (q - k) * T; if (u > 2.2) continue; const s = j + k * 3, lado = Math.floor(srnd(s, 761) * 4), v = srnd(s, 762), [x, y] = fiesta ? [cam.x + VW * (0.14 + 0.72 * srnd(s, 765)), cam.y + VH * (0.2 + 0.55 * v)] : lado === 0 ? [v * 2600, -120] : lado === 1 ? [-130, v * 1700] : lado === 2 ? [2730, 420 + v * 1300] : [v * 2600, 1840]; if (!cdSee(x, y, 190)) continue;
    const c = (n > 0.4 ? ['255,120,120', '255,210,100', '120,230,255', '190,140,255', '130,255,160', '255,150,220'] : ['232,40,64', '255,150,0', '0,132,232', '132,60,232', '0,164,84', '236,50,150'])[Math.floor(srnd(s, 763) * 6)], f = u / 2.2, R = (fiesta ? 120 + srnd(s, 764) * 70 : 130 + srnd(s, 764) * 90) * (1 - (1 - f) ** 3); if (n > 0.4 && f < 0.5) { const z = 520, q = Math.sin(Math.PI * Math.min(1, f * 2 + 0.12)); g.globalAlpha = 0.2 * q; g.drawImage(cdSoft(c), x - z, y - z, z * 2, z * 2); } { const z = R * 1.25; g.globalAlpha = 0.3 * (1 - f); g.drawImage(cdSoft(c), x - z, y - z, z * 2, z * 2); } if (u < 0.35) { const z = 60 * (1 - u / 0.35) + 20; g.globalAlpha = 1 - u / 0.35; g.drawImage(cdSoft('255,250,230'), x - z, y - z, z * 2, z * 2); }
    for (const [m, r] of [[30, 1], [18, 0.62], [10, 0.3]]) for (let i = 0; i < m; i++) { const a = i * TAU / m + r * 3, w = 1 + 0.1 * Math.sin(i * 5), X = x + Math.cos(a) * R * r * w, Y = y + Math.sin(a) * R * r * w + f * f * 16, tl = 0.42 * (1 - f) ** 1.5; g.globalAlpha = (1 - f) ** 0.8 * (f > 0.6 ? 0.5 + 0.5 * Math.sin(t * 40 + i * 3) : 1); g.strokeStyle = `rgb(${r === 0.62 ? '255,250,225' : c})`; g.lineWidth = 4 * (1 - f * 0.5); g.lineCap = 'round'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - Math.cos(a) * R * r * tl, Y - Math.sin(a) * R * r * tl); g.stroke(); if (r === 1 || i % 2) { const z = 11 * (1 - f * 0.4); g.drawImage(cdSoft(r === 0.62 ? '255,250,225' : c), X - z, Y - z, z * 2, z * 2); } } }
  g.restore(); g.globalAlpha = 1;
}
// ---------------------------------------------------------------- pasa el día: mañana, ocaso, noche con faroles y luciérnagas, y amanecer (8 minutos; solo colorea)
let cdHT = null, cdHV = [0, 0];
function cdHora(t) { if (cdHT === t) return cdHV; const u = (t / 480) % 1, s = (a, b) => { const q = clamp((u - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }; cdHT = t; return cdHV = Temporada.hora([s(0.5, 0.64) - s(0.88, 0.99), Math.max(0, 1 - Math.abs(u - 0.53) / 0.1, 1 - Math.abs(u - 0.93) / 0.07)]); }   // [noche, ocaso]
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
function cdNoche(g, t) {
  const [n, o] = cdHora(t); if (n < 0.01 && o < 0.01) return; const low = cdLow(), m = (a, b) => Math.round(255 - (255 - a) * n - (255 - b) * o * (1 - n * 0.7)), [nr, ng, nb, nl] = Temporada.noche, amb = `rgb(${m(nr, 255)},${m(ng, 196)},${m(nb, 214)})`, tema = cdTono(cdTema()[0]), enc = (x, y) => clamp(n * 3 - Math.hypot(x - CD.x, y - CD.y) / 900, 0, 1), L = [];   // los faroles se encienden en cadena desde la plaza
  const fijas = () => { const F = []; if (n <= 0.01) return F; for (const [x, y] of CD_LAMPS) F.push([x, y, 205, '190,236,255', enc(x, y) * (x > 1850 && y > 1150 ? 0.5 : 1)]); for (const [x, y, r, c, a] of MV_DATA.luz) F.push([x, y, r * 1.25, c, n * Math.min(1, 0.55 + a)]);
    const T = tema.split(',').map(v => Math.round(150 + v * 0.41)).join(','); F.push([1040, 232, 330, T, n], [1700, 264, 270, '190,235,255', n], [1470, 1494, 250, '255,220,225', n], [666, 1590, 190, '255,190,130', n], [2170, 1430, 350, '196,232,255', n], [2460, 1075, 190, '222,190,255', n], [240, 250, 230, '255,226,180', n], [228, 860, 200, '255,226,170', n], [1040, 1470, 220, '255,226,150', n], [262, 1478, 170, '255,222,170', n],);
    for (const x of [2060, 2255, 2450]) for (const y of [700, 960]) F.push([x, y, 260, '170,232,255', n * 0.9]); if (nl < 1) for (const l of F) l[4] *= nl; return F; };
  if (n > 0.01) { if (!low && cdSee(2230, 300, 300)) for (const [x, y] of cdFarolillos(t)) L.push([x, y, 105, '255,204,140', 0.55 * n]); if (me) L.push([me.x, me.y, 120, '200,205,230', n * 0.7]); L.push(...CD.luces); }
  cdLuces(g, amb, Math.round(n * 60) + '|' + Math.round(o * 60) + '|' + tema + nr, fijas, L); g.globalCompositeOperation = 'lighter';
  if (n > 0.01) { for (const [i, [x, y]] of CD_LAMPS.entries()) { if (!cdSee(x, y, 120)) continue; const e = enc(x, y); if (e <= 0) continue; if (!low) { g.globalAlpha = (x > 1850 && y > 1150 ? 0.05 : 0.16) * e * (0.9 + 0.1 * Math.sin(t * 6 + i * 1.9)); g.drawImage(cdSoft('90,210,255'), x - 120, y - 120, 240, 240); } g.globalAlpha = 0.85 * e; g.drawImage(cdSoft('200,246,255'), x - 20, y - 20, 40, 40); }
    if (!low) { for (const [x, y, r, c] of [[1040, 232, 260, tema], [1700, 264, 200, '90,200,255'], [1470, 1494, 200, '255,150,170'], [666, 1590, 150, '255,120,50'], [2170, 1430, 240, '110,200,255'], [2460, 1075, 130, '190,120,255']]) if (cdSee(x, y, r)) { g.globalAlpha = 0.24 * n; g.drawImage(cdSoft(c), x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 34; i++) { const [bx, by, w, h] = i < 18 ? [2230, 300, 330, 210] : [620, 570, 440, 260], x = bx + (srnd(i, 731) - 0.5) * w + Math.sin(t * 0.5 + i * 2) * 26, y = by + (srnd(i, 732) - 0.5) * h + Math.cos(t * 0.42 + i) * 20, a = Math.max(0, Math.sin(t * 1.6 + i * 2.3)) * n; if (a <= 0 || !cdSee(x, y, 20)) continue; g.globalAlpha = a; g.drawImage(cdSoft('214,255,120'), x - 10, y - 10, 20, 20); g.drawImage(cdSoft('255,255,230'), x - 3, y - 3, 6, 6); } } }   // luciérnagas
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

