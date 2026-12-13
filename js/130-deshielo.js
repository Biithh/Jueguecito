'use strict';
// =============================================================== modo incremental «Derretir el Reino Helado» (prefijo dh)
// El Rey Hielo ha congelado su reino. Se juega DENTRO del motor del juego con tu personaje y todo su kit: ataque, habilidad
// (clic derecho), 2.ª habilidad (C, desde el principio) y ulti (Q, se carga rompiendo hielo). Nada ataca solo.
// El glaciar es un mosaico de trozos de hielo (Voronoi). Para el motor, cada trozo cercano a la cámara es un «enemigo» invisible
// y quieto (e.dhc = número del trozo): cualquier golpe, bala, explosión, zona o ulti que le dé le quita vida (dhIceDamage) y al
// llegar a 0 revienta en pedazos (dhBreak). Ganchos en el motor: damageEnemy, killEnemy, el bucle de enemigos, separate,
// drawEnemy, render (dhFloor/dhWorld/dhAir), drawHud (dhHud), resize (dhPanelW) y mobileTick.
// Las gotas que da cada trozo mejoran Fuerza/Rapidez/Recarga y contratan ayudantes. Bajo el hielo hay secretos (DH_SEC).
// Al derretir el 99,5 % sale el Rey Hielo del castillo. Se guarda en asedio_hielo (v: 3, con la vida de cada trozo).
const DHW = 2400, DHH = 1720, DH_S = 40, DH_GW = DHW / DH_S, DH_GH = Math.round(DHH / DH_S);   // mundo y rejilla de los trozos
const DH_CASTLE = { x: 1200, y: 600 }, DH_START = { x: 1200, y: 1600 };
const DH_E = 6, DH_HP0 = 25;           // el hielo más fino aguanta 25; el más gordo, 25·10^6
const DH_END = 0.995;                  // con este tanto derretido sale el Rey Hielo
// solo los personajes cuyo ataque es fuego de verdad rompen el doble
const DH_FIRE = new Set(['escopetera', 'cadena', 'demonio', 'kai', 'lich', 'bakugo', 'aura']);
const DH_UPS = [
  { id: 'fuerza', name: 'Fuerza', c0: 3000, r: 1.65, max: 60 },
  { id: 'rapidez', name: 'Rapidez', c0: 9000, r: 3, max: 10 },
  { id: 'recarga', name: 'Recarga', c0: 12000, r: 3, max: 10 },
];
// ayudantes (solo si tienes el personaje): cada nivel rompe g de hielo por segundo; a los niveles 10, 25, 50… el doble
const DH_HELP = [
  { id: 'escopetera', c: 1000, how: 'Aliento de dragón', fx: 'cone', fire: 1 },
  { id: 'minero', c: 1e4, how: 'Pico de diamante', fx: 'pick' },
  { id: 'tronador', c: 1e5, how: 'Rayos del trueno', fx: 'bolt' },
  { id: 'verde', c: 1e6, how: 'Puñetazos sísmicos', fx: 'smash' },
  { id: 'kai', c: 1e7, how: 'Spinjitzu de fuego', fx: 'spin', fire: 1 },
  { id: 'taladro', c: 1e8, how: 'Taladro espiral', fx: 'drill' },
  { id: 'vegeta', c: 1e9, how: 'Final Flash', fx: 'beam' },
  { id: 'kaiju', c: 1e10, how: 'Rayo atómico', fx: 'atomic' },
];
for (const h of DH_HELP) h.g = h.c / 150;   // cada nivel se paga en unos 150 s de lo que rompe (así la partida dura ~½ hora)
// héroes congelados (secretos): al liberarlos te ayudan gratis
const DH_FRIEND = { aventurero: { how: 'Espadazos', fx: 'slash' }, perrito: { how: 'Puño elástico', fx: 'stretch' } };
const DH_MILES = [10, 25, 50, 100, 150, 200];
const DH_ET = { name: 'Hielo', r: 20, hp: 1, speed: 0, dmg: 0, xp: 0, color: '#bae6fd', dark: '#1e3a5f' };   // «tipo» de los trozos para el motor
const DH_PAGES = [   // páginas del diario del Rey Hielo
  '«Día 1 de mi reino perfecto: todo congelado. Por fin nadie me dice que no. Gunter me mira raro.»',
  '«He escrito otro capítulo de Fionna y Cake. Es mi mejor obra. Gunter se ha comido la página 3.»',
  '«Si congelo a todas las princesas a la vez, alguna tendrá que casarse conmigo, ¿no? Es pura estadística.»',
  '«Me he dejado la corona en el baño otra vez. Sin corona solo soy un señor muy frío con barba.»',
  '«Alguien está rompiendo mi glaciar a golpes. Muy maleducado. Le mandaré carámbanos con mucho cariño.»',
  '«Nota mental: los pingüinos NO son armas. Bueno, Gunter un poco sí.»',
];
const DH_GEMS = [['#f87171', '248,113,113', 'Gema de fuego'], ['#4ade80', '74,222,128', 'Gema del bosque'], ['#c084fc', '192,132,252', 'Gema del cosmos'], ['#fde047', '253,224,71', 'Gema del sol'], ['#f472b6', '244,114,182', 'Gema de dulce']];
const DH_MOBT = ['zombi', 'tanque', 'corredor', 'babosa', 'escupidor', 'golem', 'blindado', 'saltador', 'arquero', 'nigromante', 'chaman', 'kamikaze'];

let DHS = null;   // partida guardada
const DHX = { on: false, built: false, t: 0, pw: 0, act: new Set(), syncT: 0, parts: [], shards: [], flashes: [], hits: new Set(), drops: [], texts: [], rings: [], toasts: [],
  bolts: [], beams: [], shots: [], mobs: [], hs: [], peng: [], revs: [], ishards: [], spk: [], boss: null, bossE: null, win: null, frz: 0, atk: false, drawer: false,
  combo: 0, comboT: -9, comboBest: 0, brkF: 0, sndT: 0, tinkT: 0, gotPulse: 0, rate: 0, acc: 0, accT: 0, hacc: 0, hrA: 0, shopT: 0, saveT: 10, arrT: 0, arrow: null,
  intro: 0, flash: 0, paused: false, qty: 1, bot: null, tdirty: 0 };

// ---------------------------------------------------------------- guardado y cuentas
function dhNew() { return { v: 3, gotas: 0, total: 0, char: '', up: {}, lv: {}, sec: '', play: 0, hits: 0, last: Date.now(), boss: 0, bossHp: 0, bossMax: 0, done: 0, pct: 0, hrate: 0, grid: '', px: DH_START.x, py: DH_START.y - 30, best: 0 }; }
function dhLoad() { try { const s = JSON.parse(store('asedio_hielo') || 'null'); DHS = s && s.v === 3 ? Object.assign(dhNew(), s) : dhNew(); } catch (e) { DHS = dhNew(); } }
function dhSave() {
  if (!DHS) return; DHS.last = Date.now(); if (DH_C.length) DHS.grid = dhGridEnc(); if (DHX.on && me) { DHS.px = Math.round(me.x); DHS.py = Math.round(me.y); }
  DHS.pct = DHS.done ? 1 : dhProg(); store('asedio_hielo', JSON.stringify(DHS)); DH_STP = DHS.pct;
}
function dhMult(n) { let m = 1; for (const k of DH_MILES) if (n >= k) m *= 2; return m; }
function dhLv(i) { return DHS.lv[DH_HELP[i].id] || 0; }
function dhUp(id) { return DHS.up[id] || 0; }
function dhChar() { const id = DHS.char && isUnlocked(DHS.char) ? DHS.char : (me && me.c && isUnlocked(me.c.id) ? me.c.id : 'recluta'); return charById(id); }
function dhMelee(c) { return c.kind === 'melee' || c.kind === 'spin' || c.kind === 'strum'; }
function dhIsFire(c) { return DH_FIRE.has(c.id); }
function dhFound(k) { return DHS.sec[k] === '1'; }
function dhSecN(type) { let n = 0; DH_SEC.forEach((s, k) => { if (s.type === type && dhFound(k)) n++; }); return n; }
function dhGemMul() { return Math.pow(1.25, dhSecN('gem')); }
function dhGotMul() { const n = dhSecN('peng'); return 1 + n * 0.1 + (n >= 8 ? 0.5 : 0); }
function dhStrBase() { return Math.pow(1.5, dhUp('fuerza')) * dhGemMul(); }
function dhStr() { return dhStrBase() * (dhIsFire(dhChar()) ? 2 : 1); }
// los personajes que pegan poco por segundo rompen más por golpe (todos rinden parecido)
function dhK(c) { const dps = (c.dmg || 15) * (c.fireRate || 2) * Math.max(1, c.pellets || 1); return clamp(90 / dps, 0.3, 4) * (dhMelee(c) ? 1 : 1.3); }
function dhUpCost(u) { return u.c0 * Math.pow(u.r, dhUp(u.id)); }
function dhHelpPow(i) { const n = dhLv(i); return DH_HELP[i].g * n * dhMult(n); }
function dhFriendPow() { return dhStrBase() * 70; }
function dhHelpCost(i, n) { const r = 1.15, c0 = DH_HELP[i].c * Math.pow(r, dhLv(i)); return c0 * (Math.pow(r, n) - 1) / (r - 1); }
function dhMaxBuy(i) { let n = 0; while (n < 500 && dhHelpCost(i, n + 1) <= DHS.gotas) n++; return n; }
let DH_LEFT = 0, DH_TOT = 1;
function dhProg() { return DH_C.length ? 1 - DH_LEFT / DH_TOT : DHS.pct || 0; }
function dhFmt(n) {
  if (!isFinite(n)) n = 0;
  if (n < 1000) return (n < 10 && n % 1 > 0.05 ? n.toFixed(1) : Math.floor(n).toString()).replace('.', ',');
  for (const [v, s] of [[1e15, ' mil B'], [1e12, ' B'], [1e9, ' mil M'], [1e6, ' M'], [1e3, ' K']]) if (n >= v) { const x = n / v; return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + s; }
}
function dhPct(p) { const v = p * 100; return v >= 100 ? '100 %' : (Math.min(99.9, Math.floor(v * 10) / 10)).toFixed(1).replace('.', ',') + ' %'; }
function dhTime(s) { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`; }
function dhFew() { return OPT.fx === 'bajo' || (typeof autoFew !== 'undefined' && autoFew); }
function dhRgb(hex) { const h = (hex || '#ffffff').replace('#', ''), f = h.length === 3 ? h.split('').map(q => q + q).join('') : h.slice(0, 6), n = parseInt(f, 16); return isNaN(n) ? '255,255,255' : `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; }
function dhOn() { return !!(game && game.mode === 'hielo' && DHX.on); }

// ---------------------------------------------------------------- texturas y trozos (se hacen una vez)
let DH_MEADOW = null, DH_CASTLE_SPR = null, DH_STP = null, DH_C = [], DH_SEC = [], DH_TILES = [];
const DH_SPR = {}, DH_TS = 320, DH_TX = Math.ceil(DHW / DH_TS), DH_TY = Math.ceil(DHH / DH_TS);
function dhCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function dhGlow(rgb) {   // luz redonda pre-dibujada (para no crear degradados por partícula)
  if (DH_SPR[rgb]) return DH_SPR[rgb];
  const c = dhCv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return DH_SPR[rgb] = c;
}
function dhStar() {   // destello de 4 puntas (brillos del hielo)
  if (DH_SPR.star) return DH_SPR.star; const c = dhCv(64, 64), g = c.getContext('2d'); g.translate(32, 32);
  g.drawImage(dhGlow('210,240,255'), -18, -18, 36, 36); g.fillStyle = '#fff';
  for (const [w, l] of [[3.2, 30], [2.2, 18]]) { for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2 + (l < 20 ? Math.PI / 4 : 0)); g.beginPath(); g.moveTo(0, -w); g.lineTo(l, 0); g.lineTo(0, w); g.closePath(); g.fill(); g.restore(); } }
  return DH_SPR.star = c;
}
function dhRng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function dhBlob(g, x, y, r, rn, n) {   // mancha irregular
  n = n || 22; const ph = [rn() * 6, rn() * 6, rn() * 6]; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + 0.13 * Math.sin(a * 3 + ph[0]) + 0.08 * Math.sin(a * 5 + ph[1]) + 0.05 * Math.sin(a * 9 + ph[2]); const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}
function dhNoise(seed) {   // ruido de valor suave
  const S = 64, v = new Float32Array(S * S), rn = dhRng(seed); for (let i = 0; i < v.length; i++) v[i] = rn();
  const at = (x, y) => v[((y & (S - 1)) * S) + (x & (S - 1))], sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi); const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
}
function dhInCastle(x, y) { return Math.abs(x - DH_CASTLE.x) < 165 && Math.abs(y - DH_CASTLE.y) < 108; }
function dhBuild() {
  if (DHX.built) return; DHX.built = true;
  // --- pradera de debajo, con charcos y flores
  DH_MEADOW = dhCv(DHW, DHH); { const g = DH_MEADOW.getContext('2d'), rn = dhRng(11), rr = (a, b) => a + rn() * (b - a);
    g.fillStyle = '#3f7d34'; g.fillRect(0, 0, DHW, DHH);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rn() < 0.5 ? '86,150,64' : '45,98,40'},${rr(0.25, 0.6)})`; g.beginPath(); g.ellipse(rr(0, DHW), rr(0, DHH), rr(10, 44), rr(6, 24), rr(0, 3), 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(120,190,90,.55)'; g.lineWidth = 1.5; g.lineCap = 'round';
    for (let i = 0; i < 6400; i++) { const x = rr(0, DHW), y = rr(0, DHH); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y - rr(3, 7)); g.stroke(); }
    for (let i = 0; i < 260; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(3, 8); g.fillStyle = 'rgba(60,50,40,.35)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = '#9ca3af'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.4, r * 0.25, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 700; i++) { const x = rr(0, DHW), y = rr(0, DHH), col = ['#fef08a', '#fbcfe8', '#ffffff', '#c4b5fd'][i % 4];
      for (let k = 0; k < 5; k++) { g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 2.4, y + Math.sin(k * 1.26) * 2.4, 1.8, 0, TAU); g.fill(); } g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
    for (let i = 0; i < 60; i++) { const x = rr(40, DHW - 40), y = rr(40, DHH - 40), r = rr(12, 32); if (Math.hypot(x - DH_CASTLE.x, y - DH_CASTLE.y) < 240) continue;
      g.fillStyle = 'rgba(30,60,30,.45)'; dhBlob(g, x + 2, y + 3, r + 4, rn, 16); g.fill();
      const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#5fa9d6'); gr.addColorStop(1, '#1f5f8f'); g.fillStyle = gr; dhBlob(g, x, y, r, rn, 18); g.fill(); g.strokeStyle = 'rgba(20,50,30,.55)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.3, r * 0.45, r * 0.18, -0.4, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(30,60,30,.5)'; dhBlob(g, DH_CASTLE.x + 4, DH_CASTLE.y + 8, 170, dhRng(5), 30); g.fill();   // donde estaba el castillo queda un lago
    const lg = g.createRadialGradient(DH_CASTLE.x - 40, DH_CASTLE.y - 40, 10, DH_CASTLE.x, DH_CASTLE.y, 180); lg.addColorStop(0, '#a5ddf7'); lg.addColorStop(1, '#2f7db5'); g.fillStyle = lg; dhBlob(g, DH_CASTLE.x, DH_CASTLE.y, 160, dhRng(5), 30); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke(); }
  DH_CASTLE_SPR = DH_CASTLE_SPR || dhCv(340, 240); dhCastleDraw(DH_CASTLE_SPR.getContext('2d'), 170, 120);
  dhBuildChunks(); dhBuildSecrets();
  for (let ty = 0; ty < DH_TY; ty++) for (let tx = 0; tx < DH_TX; tx++) { const cv0 = dhCv(DH_TS, DH_TS); DH_TILES.push({ x: tx * DH_TS, y: ty * DH_TS, cv: cv0, g: cv0.getContext('2d'), ids: [], dirty: true }); }
  for (const c of DH_C) { const m = 14, [x0, y0, x1, y1] = c.bb; for (let ty = Math.max(0, Math.floor((y0 - m) / DH_TS)); ty <= Math.min(DH_TY - 1, Math.floor((y1 + m) / DH_TS)); ty++) for (let tx = Math.max(0, Math.floor((x0 - m) / DH_TS)); tx <= Math.min(DH_TX - 1, Math.floor((x1 + m) / DH_TS)); tx++) { DH_TILES[ty * DH_TX + tx].ids.push(c.id); c.tiles.push(ty * DH_TX + tx); } }
}
// recorta un polígono por el semiplano (p - a)·n <= 0
function dhClip(poly, ax, ay, nx, ny) {
  const out = [];
  for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], dp = (p[0] - ax) * nx + (p[1] - ay) * ny, dq = (q[0] - ax) * nx + (q[1] - ay) * ny;
    if (dp <= 0) out.push(p); if ((dp <= 0) !== (dq <= 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
  return out;
}
const DH_L = [-0.6, -0.8];   // la luz viene de arriba a la izquierda
function dhMix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function dhCol(c, a) { return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`; }
function dhBuildChunks() {
  const rn = dhRng(7), S = DH_S, N = DH_GW * DH_GH, sx = new Float32Array(N), sy = new Float32Array(N); DH_C = [];
  for (let j = 0; j < DH_GH; j++) for (let i = 0; i < DH_GW; i++) { const o = j * DH_GW + i; sx[o] = clamp((i + 0.5 + (rn() - 0.5) * 0.78) * S, 2, DHW - 2); sy[o] = clamp((j + 0.5 + (rn() - 0.5) * 0.78) * S, 2, DHH - 2); }
  const n1 = dhNoise(21), n2 = dhNoise(37), F = new Float32Array(N);
  for (let j = 0; j < DH_GH; j++) for (let i = 0; i < DH_GW; i++) {
    const o = j * DH_GW + i, x = sx[o], y = sy[o];
    let poly = [[Math.max(0, x - 2 * S), Math.max(0, y - 2 * S)], [Math.min(DHW, x + 2 * S), Math.max(0, y - 2 * S)], [Math.min(DHW, x + 2 * S), Math.min(DHH, y + 2 * S)], [Math.max(0, x - 2 * S), Math.min(DHH, y + 2 * S)]];
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= DH_GW || jj >= DH_GH) continue; const q = jj * DH_GW + ii; poly = dhClip(poly, (x + sx[q]) / 2, (y + sy[q]) / 2, sx[q] - x, sy[q] - y); }
    let A = 0, cx = 0, cy = 0; for (let k = 0; k < poly.length; k++) { const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length], cr = x1 * y2 - x2 * y1; A += cr; cx += (x1 + x2) * cr; cy += (y1 + y2) * cr; }
    A /= 2; cx /= 6 * A; cy /= 6 * A;
    let rin = 99; for (let k = 0; k < poly.length; k++) { const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length], L = Math.hypot(x2 - x1, y2 - y1) || 1, d = Math.abs((x2 - x1) * (y1 - cy) - (x1 - cx) * (y2 - y1)) / L; rin = Math.min(rin, d); }
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const [px, py] of poly) { bx0 = Math.min(bx0, px); by0 = Math.min(by0, py); bx1 = Math.max(bx1, px); by1 = Math.max(by1, py); }
    const c = { id: o, sx: x, sy: y, x: cx, y: cy, poly, A: Math.abs(A), rin, r: Math.sqrt(Math.abs(A) / Math.PI) * 0.95, bb: [bx0, by0, bx1, by1], tiles: [], alive: true, hp: 0, max: 0, rank: 0, st: 0, e: null, castle: dhInCastle(cx, cy), seed: rn() * 1e6 | 0 };
    DH_C.push(c);
    // campo del hielo: fino cerca del principio; gordo lejos y alrededor del castillo
    const f = Math.hypot(cx - DH_START.x, (cy - DH_START.y) * 1.1) / 1900, nz = n1(cx / 180, cy / 180) * 0.6 + n1(cx / 70 + 7, cy / 70) * 0.3 + n2(cx / 26, cy / 26) * 0.1;
    const kx = (cx - DH_CASTLE.x) / 330, ky = (cy - DH_CASTLE.y) / 250; F[o] = f + nz * 0.22 + 0.62 * Math.exp(-(kx * kx + ky * ky) * 0.5);
  }
  const live = DH_C.filter(c => !c.castle), srt = live.map(c => F[c.id]).sort((a, b) => a - b);
  for (const c of live) { let lo = 0, hi = srt.length; const f = F[c.id]; while (lo < hi) { const m = (lo + hi) >> 1; if (srt[m] < f) lo = m + 1; else hi = m; } c.rank = lo / srt.length; c.max = DH_HP0 * Math.pow(10, DH_E * Math.pow(c.rank, 1.1)); }
  for (const c of DH_C) dhChunkLook(c);
}
// colores y caras de cada trozo (bloque de hielo biselado visto desde arriba)
function dhChunkLook(c) {
  const t = c.rank, top = t < 0.5 ? dhMix([232, 247, 255], [160, 212, 242], t * 2) : dhMix([160, 212, 242], [58, 118, 186], (t - 0.5) * 2), v = (srnd(c.seed, 1) - 0.5) * 14;
  const T = [top[0] + v, top[1] + v, top[2] + v * 0.5], side = dhMix(T, [30, 80, 140], 0.32), n = c.poly.length, ins = Math.max(0.5, 1 - 6.5 / Math.max(8, c.rin));
  c.h = 3 + t * 7; c.top = dhCol(T); c.inner = c.poly.map(([px, py]) => [c.x + (px - c.x) * ins, c.y + (py - c.y) * ins]); c.bev = []; c.lit = []; c.fcol = [];
  for (let k = 0; k < n; k++) { const [x1, y1] = c.poly[k], [x2, y2] = c.poly[(k + 1) % n], L = Math.hypot(x2 - x1, y2 - y1) || 1; let nx = (y2 - y1) / L, ny = -(x2 - x1) / L;
    if (((x1 + x2) / 2 - c.x) * nx + ((y1 + y2) / 2 - c.y) * ny < 0) { nx = -nx; ny = -ny; }   // la normal mira hacia fuera
    const li = nx * DH_L[0] + ny * DH_L[1]; c.lit.push(li);
    c.bev.push(dhCol(li > 0 ? dhMix(side, [255, 255, 255], li * 0.6) : dhMix(side, [14, 40, 80], -li * 0.55)));
    c.fcol.push(dhCol(li > 0 ? dhMix(T, [255, 255, 255], li * 0.45) : dhMix(T, [40, 90, 150], -li * 0.4))); }
  c.gl = srnd(c.seed, 2) < 0.45; c.bub = t > 0.55 ? 1 + (srnd(c.seed, 3) * 3 | 0) : 0;
  // grietas (se ven al dañarlo): tres líneas quebradas desde un punto cerca del centro
  const rn = dhRng(c.seed + 13), px = c.x + (rn() - 0.5) * c.rin * 0.6, py = c.y + (rn() - 0.5) * c.rin * 0.6; c.cr = [];
  for (let q = 0; q < 4; q++) { let a = q * TAU / 4 + rn() * 1.2, x = px, y = py; const pts = [x, y], L = c.r * (0.7 + rn() * 0.5); for (let s = 0; s < 3; s++) { a += rn() * 0.9 - 0.45; x += Math.cos(a) * L / 3; y += Math.sin(a) * L / 3; pts.push(x, y); } c.cr.push(pts); }
}
function dhChunkReset() {   // vida de todos los trozos según la partida guardada
  DH_TOT = 0; DH_LEFT = 0;
  for (const c of DH_C) { c.st = 0; c.e = null; if (c.castle) { c.alive = false; continue; } c.alive = true; c.hp = c.max; DH_TOT++; }
  if (DHS.grid) dhGridDec(DHS.grid);
  else for (const c of DH_C) if (!c.castle && Math.hypot(c.x - DH_START.x, (c.y - DH_START.y) * 1.25) < 150) { c.alive = false; c.hp = 0; }
  for (const c of DH_C) if (!c.castle) { if (c.alive) { DH_LEFT++; c.st = dhStage(c); } }
  for (const T of DH_TILES) T.dirty = true;
  // las manchas de humedad de lo que ya está roto
  const g = DH_MEADOW.getContext('2d'); for (const c of DH_C) if (!c.alive && !c.castle) dhWetStain(g, c);
}
function dhStage(c) { const f = c.hp / c.max; return f > 0.8 ? 0 : f > 0.55 ? 1 : f > 0.3 ? 2 : 3; }
function dhGridEnc() {   // 16 niveles por trozo, comprimido por tramos
  const out = []; let q0 = -1, n = 0;
  for (const c of DH_C) { const q = c.castle || !c.alive ? 0 : Math.max(1, Math.min(15, Math.ceil(c.hp / c.max * 15))); if (q === q0) n++; else { if (n) out.push(q0.toString(16) + n.toString(36)); q0 = q; n = 1; } }
  out.push(q0.toString(16) + n.toString(36)); return out.join(',');
}
function dhGridDec(str) {
  let o = 0; const N = DH_C.length;
  for (const s of str.split(',')) { const q = parseInt(s[0], 16), n = parseInt(s.slice(1), 36); if (isNaN(q) || isNaN(n)) break; for (let k = 0; k < n && o < N; k++, o++) { const c = DH_C[o]; if (c.castle) continue; if (q) c.hp = c.max * q / 15; else { c.hp = 0; c.alive = false; } } }
}
function dhWetStain(g, c) { g.fillStyle = 'rgba(16,40,26,.26)'; g.beginPath(); c.poly.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
// secretos repartidos por el glaciar (siempre en el mismo sitio)
function dhBuildSecrets() {
  const rn = dhRng(424242), pool = DH_C.filter(c => !c.castle && Math.hypot(c.x - DH_START.x, c.y - DH_START.y) > 200 && c.x > 50 && c.y > 50 && c.x < DHW - 50 && c.y < DHH - 50); DH_SEC = [];
  const put = (type, rk, o) => { for (let tries = 0; tries < 400; tries++) { const c = pool[rn() * pool.length | 0], tol = 0.03 + tries * 0.002;
    if (Math.abs(c.rank - rk) > tol || DH_SEC.some(s => Math.hypot(s.x - c.x, s.y - c.y) < 150)) continue; DH_SEC.push(Object.assign({ type, x: c.x, y: c.y, c: c.id, rank: c.rank, a: rn() * TAU }, o || {})); return; } };
  for (let k = 0; k < 16; k++) put('mob', 0.06 + k * 0.055, { ty: DH_MOBT[k % DH_MOBT.length] });
  for (let k = 0; k < 12; k++) put('chest', 0.04 + k * 0.078);
  for (let k = 0; k < 8; k++) put('peng', 0.08 + k * 0.11);
  for (let k = 0; k < 5; k++) put('gem', 0.3 + k * 0.15, { g: k });
  put('hero', 0.42, { id: 'aventurero' }); put('hero', 0.62, { id: 'perrito' });
  for (let k = 0; k < 6; k++) put('page', 0.12 + k * 0.15, { p: k });
}
function dhCastleDraw(g, cx, cy) {   // castillo de hielo visto desde arriba (torres con tejado cónico y carámbanos)
  g.save(); g.translate(cx, cy);
  const tower = (x, y, r) => { g.fillStyle = 'rgba(20,60,110,.35)'; g.beginPath(); g.arc(x + 6, y + 8, r, 0, TAU); g.fill();
    const gr = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#bfe6fb'); gr.addColorStop(1, '#6fb6e4'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    for (let k = 0; k < 10; k++) { const a0 = k * TAU / 10, a1 = (k + 1) * TAU / 10, lit = Math.cos((a0 + a1) / 2 + 2.4); g.fillStyle = lit > 0 ? `rgba(255,255,255,${0.25 + lit * 0.55})` : `rgba(30,80,140,${-lit * 0.45})`; g.beginPath(); g.moveTo(x - r * 0.08, y - r * 0.08); g.arc(x, y, r * 0.97, a0, a1); g.closePath(); g.fill(); }
    g.strokeStyle = '#2b5f93'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.fillStyle = '#e9f7ff'; g.beginPath(); g.moveTo(x + Math.cos(a - 0.12) * r, y + Math.sin(a - 0.12) * r); g.lineTo(x + Math.cos(a) * r * 1.28, y + Math.sin(a) * r * 1.28); g.lineTo(x + Math.cos(a + 0.12) * r, y + Math.sin(a + 0.12) * r); g.fill(); g.strokeStyle = '#2b5f93'; g.lineWidth = 1.2; g.stroke(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.08, y - r * 0.08, r * 0.1, 0, TAU); g.fill(); };
  g.fillStyle = 'rgba(20,60,110,.3)'; g.beginPath(); g.roundRect(-118, -58, 252, 140, 18); g.fill();
  const wall = g.createLinearGradient(0, -70, 0, 70); wall.addColorStop(0, '#e9f7ff'); wall.addColorStop(1, '#8cc8ec'); g.fillStyle = wall; g.beginPath(); g.roundRect(-125, -68, 250, 136, 16); g.fill(); g.strokeStyle = '#2b5f93'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(43,95,147,.35)'; g.lineWidth = 1.5; for (let y = -50; y < 60; y += 18) { g.beginPath(); g.moveTo(-115, y); g.lineTo(115, y); g.stroke(); }
  for (let x = -110; x <= 110; x += 22) for (const yy of [-68, 68]) { g.fillStyle = '#f5fbff'; g.beginPath(); g.moveTo(x - 7, yy); g.lineTo(x, yy + (yy < 0 ? -13 : 13)); g.lineTo(x + 7, yy); g.fill(); g.strokeStyle = '#2b5f93'; g.lineWidth = 1.2; g.stroke(); }
  g.fillStyle = '#d4efff'; g.beginPath(); g.roundRect(-70, -40, 140, 80, 10); g.fill(); g.strokeStyle = '#2b5f93'; g.lineWidth = 2.5; g.stroke();
  tower(-125, -68, 30); tower(125, -68, 30); tower(-125, 68, 28); tower(125, 68, 28); tower(0, -6, 40);
  g.fillStyle = '#1f4c7a'; g.beginPath(); g.roundRect(-20, 64, 40, 14, 5); g.fill();
  g.restore();
}
// dibuja una baldosa del hielo (sombras primero y luego los bloques)
function dhTileDraw(T) {
  const g = T.g; T.dirty = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, DH_TS, DH_TS); g.translate(-T.x, -T.y); g.lineJoin = 'round';
  const path = (pts, ox, oy) => { g.beginPath(); for (let k = 0; k < pts.length; k++) { const p = pts[k]; k ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy); } g.closePath(); };
  g.fillStyle = 'rgba(6,22,40,.42)'; for (const id of T.ids) { const c = DH_C[id]; if (!c.alive) continue; path(c.poly, c.h * 0.55, c.h); g.fill(); }
  for (const id of T.ids) { const c = DH_C[id]; if (!c.alive) continue; const n = c.poly.length;
    for (let k = 0; k < n; k++) { const a = c.poly[k], b = c.poly[(k + 1) % n], ia = c.inner[k], ib = c.inner[(k + 1) % n]; g.fillStyle = c.bev[k]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(ib[0], ib[1]); g.lineTo(ia[0], ia[1]); g.closePath(); g.fill(); }
    g.fillStyle = c.top; path(c.inner, 0, 0); g.fill();
    if (c.gl) { g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.ellipse(c.x - c.rin * 0.25, c.y - c.rin * 0.32, c.rin * 0.42, c.rin * 0.13, -0.6, 0, TAU); g.fill(); }
    for (let q = 0; q < c.bub; q++) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(c.x + (srnd(c.seed, 10 + q) - 0.5) * c.rin, c.y + (srnd(c.seed, 20 + q) - 0.5) * c.rin, 1.2 + q * 0.4, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k < n; k++) if (c.lit[k] > 0.25) { const ia = c.inner[k], ib = c.inner[(k + 1) % n]; g.moveTo(ia[0], ia[1]); g.lineTo(ib[0], ib[1]); } g.stroke();
    g.strokeStyle = 'rgba(18,58,108,.8)'; g.lineWidth = 1.2; path(c.poly, 0, 0); g.stroke();
    if (c.st) for (let q = 0; q < Math.min(4, c.st + (c.st === 3 ? 1 : 0)); q++) { const P2 = c.cr[q], L = P2.length;
      for (const [w, col, o] of [[2.6, 'rgba(14,44,84,.7)', 0.8], [1.3, 'rgba(255,255,255,.92)', 0]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let s = 0; s < L; s += 2) s ? g.lineTo(P2[s] + o, P2[s + 1] + o) : g.moveTo(P2[s] + o, P2[s + 1] + o); g.stroke(); } }
  }
}
function dhDirty(c) { for (const ti of c.tiles) if (!DH_TILES[ti].dirty) { DH_TILES[ti].dirty = true; DHX.tdirty++; } }

// ---------------------------------------------------------------- buscar trozos y chocar con el hielo
function dhChunkAt(x, y) {   // el trozo que hay en ese punto (el sitio más cercano), o null
  if (x < 0 || y < 0 || x >= DHW || y >= DHH) return null;
  const i0 = (x / DH_S) | 0, j0 = (y / DH_S) | 0; let best = null, bd = 1e9;
  for (let j = Math.max(0, j0 - 1); j <= Math.min(DH_GH - 1, j0 + 1); j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(DH_GW - 1, i0 + 1); i++) { const c = DH_C[j * DH_GW + i], d = (c.sx - x) ** 2 + (c.sy - y) ** 2; if (d < bd) { bd = d; best = c; } }
  return best;
}
function dhIceAt(x, y) { const c = dhChunkAt(x, y); return !!(c && c.alive); }
function dhSolid(x, y) { return x < 6 || y < 6 || x > DHW - 6 || y > DHH - 6 || (!DHS.done && dhInCastle(x, y) && Math.abs(x - DH_CASTLE.x) < 140 && Math.abs(y - DH_CASTLE.y) < 82) || dhIceAt(x, y); }
function dhFree(x, y, r) { if (dhSolid(x, y)) return false; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; if (dhSolid(x + Math.cos(a) * r, y + Math.sin(a) * r)) return false; } return true; }
function dhMove(o, dx, dy, r) {   // se mueve resbalando por el borde del hielo
  if (!dx && !dy) return; const st = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
  for (let s = 0; s < st; s++) { const nx = o.x + dx / st, ny = o.y + dy / st; if (dhFree(nx, o.y, r)) o.x = nx; if (dhFree(o.x, ny, r)) o.y = ny; }
}
function dhNearFree(x, y, r) {   // el sitio libre más cercano (si te teletransportas dentro del hielo)
  if (dhFree(x, y, r)) return [x, y];
  for (let d = 8; d < 400; d += 8) for (let k = 0; k < 16; k++) { const a = k * TAU / 16, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (dhFree(px, py, r)) return [px, py]; }
  return [DH_START.x, DH_START.y - 30];
}
function dhEach(x, y, r, fn) {   // los trozos vivos que toca un círculo
  const i0 = Math.max(0, Math.floor((x - r) / DH_S) - 1), i1 = Math.min(DH_GW - 1, Math.floor((x + r) / DH_S) + 1), j0 = Math.max(0, Math.floor((y - r) / DH_S) - 1), j1 = Math.min(DH_GH - 1, Math.floor((y + r) / DH_S) + 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = DH_C[j * DH_GW + i]; if (c.alive && (c.x - x) ** 2 + (c.y - y) ** 2 < (r + c.rin * 0.7) ** 2) fn(c); }
}
// el mejor trozo para romper: cerca y que no tarde demasiado (segundos de camino + segundos de golpes)
function dhBestIce(x, y, R, pw, spd, skip) {
  let best = null, bs = 1e18; const i0 = Math.max(0, Math.floor((x - R) / DH_S)), i1 = Math.min(DH_GW - 1, Math.floor((x + R) / DH_S)), j0 = Math.max(0, Math.floor((y - R) / DH_S)), j1 = Math.min(DH_GH - 1, Math.floor((y + R) / DH_S));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = DH_C[j * DH_GW + i]; if (!c.alive || (skip && skip(c))) continue; const sc = Math.hypot(c.x - x, c.y - y) / spd + c.hp / pw; if (sc < bs) { bs = sc; best = c; } }
  return best;
}
function dhNearIce(x, y, rmax, skip) {   // el trozo vivo más cercano (en anillos); null si no hay
  for (let r = 0; r <= rmax; r += DH_S) { let best = null, bd = 1e12; dhEach(x, y, r + DH_S, c => { if (skip && skip(c)) return; const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; } }); if (best) return best; }
  return null;
}

// ---------------------------------------------------------------- efectos propios (en coordenadas del mundo)
function dhP(x, y, vx, vy, life, r, r1, col, add, o) { if (DHX.parts.length > (dhFew() ? 260 : 800)) return; DHX.parts.push(Object.assign({ x, y, vx, vy, l: life, L: life, r, r1, c: col, add, drag: 1.5 }, o || {})); }
function dhText(x, y, s, col, size, life) { if (DHX.texts.length > 40) DHX.texts.shift(); DHX.texts.push({ x, y, s, c: col || '#e0f2fe', z: size || 15, l: life || 1.1, L: life || 1.1 }); }
function dhRing(x, y, r0, r1, life, col, w) { if (DHX.rings.length < 120) DHX.rings.push({ x, y, r0, r1, l: life, L: life, c: col, w: w || 3 }); }
function dhSteam(x, y, n) { for (let i = 0; i < n; i++) dhP(x + rand(-14, 14), y + rand(-8, 8), rand(-18, 18), rand(-50, -20), rand(0.8, 1.5), rand(8, 14), rand(22, 34), 'steam', false, { drag: 1 }); }
function dhFire(x, y, n, spd, rgb, size) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(0.3, 1) * spd; dhP(x, y, Math.cos(a) * s, Math.sin(a) * s - 20, rand(0.3, 0.6), (size || 10) * rand(0.6, 1.2), (size || 10) * 0.3, rgb || '255,150,40', true, { drag: 3 }); } }
function dhChips(x, y, n, a, spd, col) {   // esquirlas pequeñas (rebotan en el suelo)
  for (let k = 0; k < n; k++) { if (DHX.shards.length > (dhFew() ? 160 : 520)) return; const b = a === undefined ? rand(0, TAU) : a + rand(-0.9, 0.9), s = rand(0.35, 1) * (spd || 160), sz = rand(2, 4.5);
    DHX.shards.push({ x, y, z: rand(2, 10), vx: Math.cos(b) * s, vy: Math.sin(b) * s, vz: rand(80, 220), rot: rand(0, 6), vr: rand(-14, 14), pts: [[-sz, -sz * 0.6], [sz, -sz * 0.3], [sz * 0.2, sz * 0.8]], col: col || (Math.random() < 0.5 ? '#f0f9ff' : '#a5d8f5'), hl: null, l: rand(0.5, 0.9), L: 0.9, b: 0 }); }
}
function dhSnd(kind, n) {
  const a = audio(); if (!a) return; const now = a.currentTime;
  try {
    if (kind === 'tink') { if (now - DHX.tinkT < 0.045) return; DHX.tinkT = now; const f = rand(1700, 2600) * (n || 1); tone(a, 'triangle', f, f * 0.72, 0.07, 0.016); noiseBurst(a, 0.04, 0.025, 'highpass', 4200); }
    else if (kind === 'break') {   // cristal que revienta: la nota sube con el combo
      if (now - DHX.sndT < 0.04) return; DHX.sndT = now; const sc = [0, 2, 4, 7, 9], c = Math.max(0, (DHX.combo || 1) - 1), f = 660 * Math.pow(2, (sc[c % 5] + 12 * Math.min(2, Math.floor(c / 5) % 3)) / 12);
      noiseBurst(a, 0.16, 0.055, 'highpass', 2600); noiseBurst(a, 0.09, 0.035, 'bandpass', 5200, 0.012); tone(a, 'triangle', f * 2, f * 1.6, 0.16, 0.03); tone(a, 'sine', f * 3, f * 3.02, 0.22, 0.014, 0.02); tone(a, 'sine', f, f * 0.98, 0.12, 0.02);
      if (n > 1) tone(a, 'triangle', 220, 90, 0.18, 0.045); }
    else if (kind === 'avalanche') { noiseBurst(a, 0.55, 0.08, 'lowpass', 900); noiseBurst(a, 0.4, 0.05, 'highpass', 3000, 0.05); tone(a, 'sine', 140, 50, 0.45, 0.06); for (let k = 0; k < 4; k++) tone(a, 'triangle', 1800 + k * 420, 1200, 0.12, 0.012, 0.04 + k * 0.05); }
    else if (kind === 'drop') { if (now - DHX.dropT < 0.06) return; DHX.dropT = now; const f = rand(900, 1300); tone(a, 'sine', f, f * 1.6, 0.06, 0.012); }
    else if (kind === 'buy') { tone(a, 'sine', 660, 990, 0.12, 0.05); tone(a, 'triangle', 990, 1320, 0.14, 0.03, 0.08); }
    else if (kind === 'hire') { [523, 659, 784].forEach((f, i) => tone(a, 'triangle', f, f, 0.18, 0.045, i * 0.07)); noiseBurst(a, 0.2, 0.04, 'highpass', 4000, 0.15); }
    else if (kind === 'secret') { [784, 988, 1175, 1568].forEach((f, i) => { tone(a, 'triangle', f, f, 0.22, 0.04, i * 0.08); tone(a, 'sine', f * 2, f * 2, 0.16, 0.012, i * 0.08 + 0.02); }); noiseBurst(a, 0.4, 0.04, 'highpass', 5000, 0.1); }
    else if (kind === 'free') { noiseBurst(a, 0.25, 0.08, 'highpass', 4500); tone(a, 'sine', 2600, 900, 0.25, 0.03); tone(a, 'triangle', 300, 520, 0.2, 0.04, 0.12); }
    else if (kind === 'boom') { noiseBurst(a, 0.35, 0.05, 'lowpass', 600); }
    else if (kind === 'beam') { tone(a, 'sawtooth', 140, 420, 0.5, 0.025, 0, 1400); noiseBurst(a, 0.6, 0.03, 'bandpass', 1200); }
    else if (kind === 'zap') { noiseBurst(a, 0.18, 0.06, 'highpass', 2000); tone(a, 'square', 1400, 200, 0.14, 0.02); }
    else if (kind === 'thud') { if (now - DHX.sndT < 0.06) return; DHX.sndT = now; tone(a, 'sine', 110, 45, 0.2, 0.06); noiseBurst(a, 0.12, 0.04, 'lowpass', 500); }
    else if (kind === 'pick') { if (now - DHX.tinkT < 0.05) return; DHX.tinkT = now; tone(a, 'square', 520, 300, 0.05, 0.015); noiseBurst(a, 0.05, 0.03, 'bandpass', 2400); }
    else if (kind === 'freeze') { noiseBurst(a, 0.4, 0.06, 'highpass', 3500); tone(a, 'sine', 1800, 600, 0.35, 0.03); }
    else if (kind === 'crack') { noiseBurst(a, 0.12, 0.06, 'highpass', 2500); tone(a, 'triangle', 900, 400, 0.1, 0.03); }
  } catch (e) { }
}
DHX.dropT = 0;
function dhToast(t, sub, col) { DHX.toasts.push({ t, sub, c: col || '#e0f2fe', l: 3.2, L: 3.2 }); if (DHX.toasts.length > 4) DHX.toasts.shift(); }

// ---------------------------------------------------------------- golpear y romper trozos
// gancho de damageEnemy (10-enemigos.js): el motor ya ha calculado el daño d con todos los extras de tu personaje
function dhIceDamage(e, d, crit) {
  if (e.dhBoss) return dhBossHit(d, crit);
  const c = DH_C[e.dhc]; if (!c || !c.alive || !DHX.on) return;
  dhChunkHit(c, dhBudget(d * dhK(P.c) * dhStr()), P.x, P.y, crit, false);
}
// los kits que golpean muchísimos trozos a la vez (orbes que atraviesan, áreas enormes) rinden como mucho ~3,5 veces lo normal de forma
// sostenida: hay una reserva de 20 s de daño normal que se gasta y se rellena sola; sin reserva, cada golpe hace el 10 %
function dhBudget(dm) { const E = 117 * dhStr(), cost = dm / E; if (DHX.bud > 0) { DHX.bud -= cost; return dm; } return dm * 0.1; }
// gancho de killEnemy: algo lo «mata» de golpe (ejecutar, tragar, chasquido…): cuenta como un golpe muy fuerte, no lo borra sin más
function dhIceKill(e) {
  if (e.dhBoss) return dhBossHit(250, false);
  const c = DH_C[e.dhc]; if (!c || !c.alive) return;
  dhChunkHit(c, 250 * dhK(P.c) * dhStr(), P.x, P.y, false, false);
}
function dhChunkHit(c, dm, sx, sy, crit, byH) {
  if (!c.alive || DHS.done) return;
  c.hp -= dm; DHX.hits.add(c); c.hitT = 0.16; c.hitA = Math.atan2(c.y - sy, c.x - sx);
  if (c.hp <= 0) { dhBreak(c, sx, sy, byH); return; }
  const st = dhStage(c); if (st !== c.st) { c.st = st; dhDirty(c); dhChips(c.x, c.y, dhFew() ? 2 : 5, c.hitA + Math.PI, 150); dhSnd('crack'); }
  if (!byH) { dhChips(c.x - Math.cos(c.hitA) * c.rin * 0.6, c.y - Math.sin(c.hitA) * c.rin * 0.6, dhFew() ? 1 : 2, c.hitA + Math.PI, 120); dhSnd('tink', 1.2 - c.rank * 0.5);
    if (crit) dhSpark(c.x, c.y, 1.2);
    if (DHX.t - (DHX.hardT || -9) > 6 && dm < c.max * 0.02) { DHX.hardT = DHX.t; dhText(c.x, c.y - 30, 'Hielo muy duro: mejora tu Fuerza', '#fca5a5', 13, 1.8); } }
  if (dhIsFire(P.c) && !byH && Math.random() < 0.35) { dhSteam(c.x, c.y, 1); }
}
function dhSpark(x, y, s) { DHX.parts.push({ x, y, vx: 0, vy: 0, l: 0.35, L: 0.35, r: 22 * (s || 1), r1: 4, c: 'star', add: true, drag: 0, rot: rand(0, 1) }); }
// el trozo revienta: pedazos que saltan y rebotan, destello, brillos, vaho, gotas que vuelan al marcador y sonido de cristal
function dhBreak(c, sx, sy, byH) {
  c.alive = false; c.hp = 0; DH_LEFT--; DHS.hits++; dhDirty(c); DHX.hits.delete(c); dhMiniCell(c);
  if (c.e) { c.e.dead = true; c.e._dhOff = 1; DHX.act.delete(c.id); c.e = null; }
  dhWetStain(DH_MEADOW.getContext('2d'), c);
  const few = dhFew() || DHX.brkF > 14, n = c.poly.length, ha = Math.atan2(c.y - sy, c.x - sx), pw = Math.min(1.6, 0.8 + c.rank);
  DHX.brkF++;
  // pedazos: el bloque se parte en triángulos desde el centro
  if (DHX.shards.length < (dhFew() ? 160 : 520)) for (let k = 0; k < n; k += few ? 2 : 1) { const a = c.poly[k], b = c.poly[(k + 1) % n], gx = (c.x + a[0] + b[0]) / 3, gy = (c.y + a[1] + b[1]) / 3, oa = Math.atan2(gy - c.y, gx - c.x);
    const sp = rand(90, 220) * pw, dir = oa * 0.65 + ha * 0.35 + (Math.abs(oa - ha) > Math.PI ? Math.PI * 0.35 : 0);
    DHX.shards.push({ x: gx, y: gy, z: c.h, vx: Math.cos(dir) * sp + Math.cos(ha) * 60, vy: Math.sin(dir) * sp + Math.sin(ha) * 60, vz: rand(140, 320) * pw, rot: 0, vr: rand(-9, 9), pts: [[c.x - gx, c.y - gy], [a[0] - gx, a[1] - gy], [b[0] - gx, b[1] - gy]], col: c.fcol[k], hl: c.lit[k] > 0.2, l: rand(0.85, 1.25), L: 1.25, b: 0 }); }
  dhChips(c.x, c.y, few ? 2 : 6, ha, 220 * pw);
  DHX.flashes.push({ c, t: 0, T: 0.13 });
  if (!few) { dhSpark(c.x + rand(-8, 8), c.y + rand(-8, 8), 1 + c.rank * 0.6); if (Math.random() < 0.5) dhP(c.x, c.y, rand(-15, 15), rand(-30, -10), rand(0.6, 1), 10, 26, 'mist', false, { drag: 1.2 }); }
  if (!few || Math.random() < 0.3) dhRing(c.x, c.y, c.r * 0.4, c.r * 1.5, 0.22, 'rgba(240,250,255,.9)', 2.5);
  // gotas: lo que valía el trozo (más con el combo y los pingüinos)
  const player = !byH; if (player) { DHX.combo = DHX.t - DHX.comboT < 1.5 ? DHX.combo + 1 : 1; DHX.comboT = DHX.t; if (DHX.combo > DHX.comboBest) DHX.comboBest = DHX.combo; if (DHX.combo > (DHS.best || 0)) DHS.best = DHX.combo; dhComboMile(); }
  const got = c.max * dhGotMul() * (player ? 1 + Math.min(1, DHX.combo / 100) : 1); DHS.gotas += got; DHS.total += got; DHX.acc += got; if (byH) DHX.hacc += got;
  if (DHX.drops.length < 36 && (player || Math.random() < 0.3)) { const [qx, qy] = [c.x - cam.x, c.y - cam.y]; if (qx > -40 && qy > -40 && qx < VW + 40 && qy < VH + 40) DHX.drops.push({ x0: qx, y0: qy, t: 0, T: rand(0.55, 0.8), bx: rand(-60, 60), by: rand(-90, -30) }); }
  // la ulti se carga rompiendo hielo (no mientras dura la ulti)
  if (player && P && !ultLocked(P)) { P.ult = Math.min(1, P.ult + 0.7 / (ULT_KILLS * (1 + 0.35 * P.ults)) * P.ultMult); if (P.ult >= 1 && !P.ultReadyShown) { P.ultReadyShown = true; addText(P.x, P.y - 56, '¡Ulti lista! Pulsa Q', P.c.color, 19, true, 1.6); sfx('ready'); } }
  game.shake = Math.min(7, (game.shake || 0) + (byH ? 0.3 : 0.9 + c.rank));
  if (DHX.brkF === 1) dhSnd('break', 1); else if (DHX.brkF === 6) dhSnd('break', 2); else if (DHX.brkF === 16) dhSnd('avalanche');
  if (dhIsFire(P.c) && player) dhSteam(c.x, c.y, few ? 1 : 2);
  // la grieta salta a los trozos de al lado (más finos que él se rompen en cadena)
  if (!DHX.chain) { DHX.chain = 1; dhEach(c.x, c.y, c.r * 1.1, n => { if (n !== c && n.alive) dhChunkHit(n, c.max * 0.18, c.x, c.y, false, true); }); DHX.chain = 0; }
  // ¿había algo debajo?
  for (let k = 0; k < DH_SEC.length; k++) if (DH_SEC[k].c === c.id && !dhFound(k)) dhReveal(k);
}
const DH_CMB = [[10, '¡Bien!', '#e0f2fe'], [25, '¡Rompehielos!', '#7dd3fc'], [50, '¡Glaciar destrozado!', '#a78bfa'], [100, '¡AVALANCHA!', '#f472b6'], [200, '¡DESHIELO TOTAL!', '#fde047'], [400, '¡IMPARABLE!', '#fb923c']];
function dhComboMile() {
  const m = DH_CMB.find(q => q[0] === DHX.combo); if (!m) return;
  DHX.cmbPop = { s: m[1], c: m[2], t: 0, n: m[0] }; game.shake = Math.max(game.shake || 0, 5); dhSnd('secret');
  if (P) { dhRing(P.x, P.y, 20, 120, 0.5, m[2], 4); for (let k = 0; k < 10; k++) dhSpark(P.x + rand(-60, 60), P.y + rand(-60, 60), 0.8); }
}

// ---------------------------------------------------------------- los trozos cercanos son «enemigos» para el motor
function dhProxy(c) {
  const e = { type: 'hielo', t: DH_ET, x: c.x, y: c.y, r: c.r, hp: 1e9, maxHp: 1e9, speed: 0, dmg: 0, dmgScale: 0, flash: 0, slow: 0, stun: 0, dot: null, dead: false, wob: 0,
    shootT: 99, strafe: 1, auraT: 0, touchT: 0, lungeT: 99, lunge: 0, seed: 0, dhc: c.id, id: ++enemyIdSeq, xp: 0, coin: 0 };
  c.e = e; enemies.push(e); DHX.act.add(c.id);
}
function dhSync() {
  const m = 150, x0 = cam.x - m, y0 = cam.y - m, x1 = cam.x + VW + m, y1 = cam.y + VH + m;
  for (const id of DHX.act) { const c = DH_C[id]; if (!c.alive || c.x < x0 || c.x > x1 || c.y < y0 || c.y > y1) { if (c.e) { c.e.dead = true; c.e._dhOff = 1; c.e = null; } DHX.act.delete(id); } }
  const i0 = Math.max(0, Math.floor(x0 / DH_S)), i1 = Math.min(DH_GW - 1, Math.floor(x1 / DH_S)), j0 = Math.max(0, Math.floor(y0 / DH_S)), j1 = Math.min(DH_GH - 1, Math.floor(y1 / DH_S));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = DH_C[j * DH_GW + i]; if (c.alive && !c.e) dhProxy(c); }
}
function dhProxyTick() {   // quietos en su sitio y sin estados; si el motor los ha quitado (tragados, absorbidos…), cuenta como golpe
  for (const id of DHX.act) { const c = DH_C[id], e = c.e; if (!e) continue;
    if (e.dead && !e._dhOff) { c.e = null; DHX.act.delete(id); if (me) asP(me, () => dhChunkHit(c, 250 * dhK(me.c) * dhStr(), me.x, me.y, false, false)); continue; }
    e.x = c.x; e.y = c.y; e.stun = 0; e.slow = 0; e.dot = null; e.frozen = 0; e.charm = 0; e._fz = null; e.hp = 1e9; e.flash = 0; }
  const B = DHX.boss, E = DHX.bossE; if (E) { if (B && B.hp > 0 && B.intro <= 0) { if (E.dead || !enemies.includes(E)) { E.dead = false; E._dhOff = 0; if (!enemies.includes(E)) enemies.push(E); } E.x = B.x; E.y = B.y - 30; E.stun = 0; E.slow = 0; E.dot = null; E.hp = 1e9; } else if (!E.dead) { E.dead = true; E._dhOff = 1; } }
}

// ---------------------------------------------------------------- tu personaje dentro del motor
// antes de mover al jugador (11-bucle.js): congelado no hace nada
function dhPrePlayer(Q, dt) {
  Q._dhox = Q.x; Q._dhoy = Q.y;
  if (DHX.frz > 0) { DHX.frz -= dt; mouse.down = false; if (DHX.frz <= 0) { dhIceBreakFx(Q.x, Q.y); dhText(Q.x, Q.y - 40, '¡Libre!', '#e0f2fe', 15); } updateCam(dt); return true; }
  return false;
}
// después: el hielo es sólido (los que vuelan o van bajo tierra pasan por encima y salen fuera al aterrizar)
function dhPostPlayer(Q) {
  if (Q.flight || Q.burrow || Q.copter > 0 || Q.sgFly > 0 || Q.jump) return;
  const r = Math.min(Q.r, 18); if (dhFree(Q.x, Q.y, r)) return;
  const ox = Q._dhox, oy = Q._dhoy;
  if (dhFree(Q.x, oy, r)) Q.y = oy; else if (dhFree(ox, Q.y, r)) Q.x = ox; else if (dhFree(ox, oy, r)) { Q.x = ox; Q.y = oy; } else { const [fx, fy] = dhNearFree(Q.x, Q.y, r); Q.x = fx; Q.y = fy; }
  if (Q.dash) Q.dash = null;
}

// ---------------------------------------------------------------- ayudantes en el mapa
// cada ataque reparte «frac» segundos de lo que rompe el ayudante entre los trozos que toca
function dhHelperHit(h, x, y, r, frac, a, half) {
  const pw = h.fr ? dhFriendPow() : dhHelpPow(h.i), list = [];
  dhEach(x, y, r, c => { if (half && Math.abs(dhAng(Math.atan2(c.y - y, c.x - x) - a)) > half) return; list.push(c); });
  const nExp = Math.max(1, Math.PI * r * r * (half ? half / Math.PI : 1) / 1500), dm = pw * frac / nExp;
  for (const c of list) dhChunkHit(c, dm, h.x, h.y, false, true);
  if (list.length) { h.gacc = (h.gacc || 0) + 1; }
  const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0 && Math.hypot(B.x - x, B.y - 30 - y) < r + 46) { B.hp -= pw * frac * 0.8; B.fl = 0.1; DHS.bossHp = Math.max(0, B.hp); if (B.hp <= 0) dhBossWin(); }
  return list.length;
}
function dhAng(d) { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
function dhHelpDef(h) { return h.fr ? DH_FRIEND[h.fr] : DH_HELP[h.i]; }
function dhSyncHelpers(init) {
  const pl = me, add = (o) => { let x = pl.x, y = pl.y; for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + DHX.hs.length, px = pl.x + Math.cos(a) * 46, py = pl.y + Math.sin(a) * 46; if (dhFree(px, py, 14)) { x = px; y = py; break; } }
    DHX.hs.push(Object.assign({ x, y, a: -Math.PI / 2, tx: x, ty: y - 80, look: 0, cd: rand(0.2, 1), act: 0, ice: 0, cube: 0, walk: 0, pop: init ? 0 : 1, tick: 0, hasT: 0, tg: null }, o)); };
  for (let i = 0; i < DH_HELP.length; i++) if (dhLv(i) > 0 && !DHX.hs.some(h => h.i === i)) add({ i });
  DH_SEC.forEach((s, k) => { if (s.type === 'hero' && dhFound(k) && !DHX.hs.some(h => h.fr === s.id)) add({ fr: s.id, i: -1 }); });
}
function dhFindIce(h) {
  const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0) { h.tx = B.x + rand(-30, 30); h.ty = B.y - 20; h.tg = null; h.hasT = 1; return; }
  const others = DHX.hs.filter(q => q !== h && q.hasT && q.tg);
  const pw = Math.max(1, h.fr ? dhFriendPow() : dhHelpPow(h.i)), sk = q => others.some(o => Math.hypot(o.tg.x - q.x, o.tg.y - q.y) < 110);
  const c = dhBestIce(h.x, h.y, 700, pw, 95, sk) || dhBestIce(h.x, h.y, 700, pw, 95) || dhNearIce(h.x, h.y, 2600);
  if (c) { h.tg = c; h.tx = c.x; h.ty = c.y; h.hasT = 1; } else { h.tg = null; h.hasT = 0; }
}
function dhHelperTick(h, dt) {
  const H = dhHelpDef(h), fx = H.fx, few = dhFew(); h.pop = Math.max(0, h.pop - dt * 2);
  if (h.ice > 0) { h.ice -= dt; if (h.ice <= 0) { h.cube = 0; dhIceBreakFx(h.x, h.y); } return; }
  if (DHS.done) {   // todo derretido: pasean por la pradera y celebran
    h.look -= dt; if (h.look <= 0) { h.look = rand(2, 4); h.tx = clamp(h.x + rand(-160, 160), 40, DHW - 40); h.ty = clamp(h.y + rand(-120, 120), 40, DHH - 40); if (Math.random() < 0.4) dhText(h.x, h.y - 34, ['¡Bien!', '♪', '¡Primavera!', '¡Hecho!'][Math.random() * 4 | 0], '#fde68a', 14, 1.2); }
    const ex = h.tx - h.x, ey = h.ty - h.y, ed = Math.hypot(ex, ey); h.walk = 0; if (ed > 8) { const ox = h.x, oy = h.y; dhMove(h, ex / ed * 50 * dt, ey / ed * 50 * dt, 14); h.walk = 1; h.a = Math.atan2(ey, ex); if (Math.hypot(h.x - ox, h.y - oy) < 0.1) h.look = 0; } h.act = 0; return; }
  h.look -= dt; if (h.look <= 0 || (h.hasT && h.tg && !h.tg.alive)) { h.look = 1.2; dhFindIce(h); }
  if (!h.hasT) { h.walk = 0; return; }
  const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy), want = fx === 'spin' || fx === 'drill' ? 22 : fx === 'cone' || fx === 'pick' || fx === 'smash' || fx === 'slash' ? 46 : fx === 'beam' || fx === 'atomic' ? 210 : fx === 'stretch' ? 150 : 140;
  h.walk = 0; if (d > want && !(h.act > 0 && fx !== 'spin' && fx !== 'drill')) { const sp = (fx === 'spin' && h.act > 0 ? 160 : 95) * dt, ox = h.x, oy = h.y; dhMove(h, dx / d * sp, dy / d * sp, 13); h.walk = Math.hypot(h.x - ox, h.y - oy) > 0.2 ? 1 : 0;
    // atascado contra hielo que corta el paso: rompe primero ese
    if (!h.walk && d > want + 60) { h.blk = (h.blk || 0) + dt; if (h.blk > 0.6) { h.blk = 0; const c = dhNearIce(h.x, h.y, 160, q => ((q.x - h.x) * dx + (q.y - h.y) * dy) < 0) || dhNearIce(h.x, h.y, 160); if (c) { h.tg = c; h.tx = c.x; h.ty = c.y; h.look = 2.5; } } } else h.blk = 0; }
  const ta = Math.atan2(dy, dx); h.a += dhAng(ta - h.a) * Math.min(1, dt * 7);
  const hx = h.x + Math.cos(h.a) * 22, hy = h.y + Math.sin(h.a) * 22, tx = h.tx, ty = h.ty, inR = d < want + 110;
  h.cd -= dt; if (h.act > 0) h.act -= dt;
  if (fx === 'cone' && inR) { for (let k = 0; k < (few ? 1 : 2); k++) { const a = h.a + rand(-0.32, 0.32), sp = rand(240, 330); dhP(hx, hy, Math.cos(a) * sp, Math.sin(a) * sp, Math.min(0.32, 90 / sp), rand(6, 9), rand(18, 26), Math.random() < 0.3 ? '255,240,170' : '255,140,40', true, { drag: 0.6 }); }
    h.tick -= dt; if (h.tick <= 0) { h.tick = 0.25; dhHelperHit(h, h.x, h.y, 90, 0.25, h.a, 0.45); } if (Math.random() < dt * 4) dhSteam(tx, ty, 1); }
  if (fx === 'spin' && h.act > 0) { h.tick -= dt; if (h.tick <= 0) { h.tick = 0.2; dhHelperHit(h, h.x + Math.cos(h.a) * 14, h.y + Math.sin(h.a) * 14, 46, 0.4); } }
  if (fx === 'drill' && inR) { h.tick -= dt; h.act = 0.3; if (h.tick <= 0) { h.tick = 0.15; const n = dhHelperHit(h, hx + Math.cos(h.a) * 8, hy + Math.sin(h.a) * 8, 30, 0.15); if (n && !few) { for (let k = 0; k < 3; k++) { const a = h.a + Math.PI + rand(-0.9, 0.9), sp = rand(120, 260); dhP(hx + Math.cos(h.a) * 14, hy + Math.sin(h.a) * 14, Math.cos(a) * sp, Math.sin(a) * sp, 0.25, 3, 1, Math.random() < 0.5 ? '134,239,172' : '255,255,255', true, { drag: 2 }); } dhSnd('pick'); } } }
  if (h.cd > 0 || !inR) return;
  if (fx === 'pick') { h.cd = 0.55; h.act = 0.22; later(0.1, () => { const n = dhHelperHit(h, hx, hy, 34, 0.55); if (n) { for (let k = 0; k < (few ? 2 : 6); k++) { const a = rand(0, TAU), s = rand(60, 180); DHX.shards.push({ x: hx, y: hy, z: 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: rand(90, 200), rot: 0, vr: 0, pts: [[-2.5, -2.5], [2.5, -2.5], [2.5, 2.5], [-2.5, 2.5]], col: k % 2 ? '#e0f2fe' : '#7dd3fc', hl: false, l: 0.7, L: 0.9, b: 0 }); } dhSnd('pick'); } }); }
  else if (fx === 'bolt') { h.cd = 1.2; h.act = 0.3; const x = tx + rand(-14, 14), y = ty + rand(-14, 14); DHX.bolts.push({ x, y, t: 0, T: 0.32, seed: Math.random() * 1e5 | 0 }); dhHelperHit(h, x, y, 48, 1.2); dhRing(x, y, 8, 70, 0.3, '#bfdbfe', 3); dhP(x, y, 0, 0, 0.2, 20, 70, '191,219,254', true, { drag: 0 }); game.shake = Math.max(game.shake || 0, 2); dhSnd('zap'); }
  else if (fx === 'smash') { h.cd = 0.9; h.act = 0.25; later(0.12, () => { dhHelperHit(h, hx + Math.cos(h.a) * 10, hy + Math.sin(h.a) * 10, 52, 0.9); dhRing(hx, hy, 6, 64, 0.35, '#86efac', 4); dhRing(hx, hy, 4, 40, 0.25, '#ffffff', 2); for (let k = 0; k < (few ? 2 : 6); k++) dhP(hx + rand(-16, 16), hy + rand(-16, 16), rand(-50, 50), rand(-50, 50), rand(0.5, 0.9), 8, 22, 'dust', false, { drag: 2 }); game.shake = Math.max(game.shake || 0, 3); dhSnd('thud'); }); }
  else if (fx === 'spin') { h.cd = 2.8; h.act = 1.4; h.tick = 0; }
  else if (fx === 'slash') { h.cd = 0.6; h.act = 0.2; DHX.shots.push({ kind: 'slash', x: h.x, y: h.y, a: h.a, t: 0, T: 0.22, dir: (h.sw = -(h.sw || 1)) }); dhHelperHit(h, h.x, h.y, 64, 0.6, h.a, 0.9); dhSnd('tink', 0.8); }
  else if (fx === 'stretch') { h.cd = 1; h.act = 0.45; DHX.shots.push({ kind: 'arm', h, x1: tx, y1: ty, t: 0, T: 0.45 }); later(0.2, () => { dhHelperHit(h, tx, ty, 42, 1); dhRing(tx, ty, 6, 50, 0.3, '#fcd34d', 3); dhSnd('thud'); }); }
  else if (fx === 'beam') { h.cd = 3.6; h.act = 1.9; DHX.beams.push({ h, t: 0, T: 1.9, ch: 0.6, kind: 'flash', tick: 0, L: 320, w: 22 }); }
  else if (fx === 'atomic') { h.cd = 4.6; h.act = 2.3; DHX.beams.push({ h, t: 0, T: 2.3, ch: 0.8, kind: 'atomic', tick: 0, L: 400, w: 30 }); }
  else if (fx !== 'cone' && fx !== 'drill') h.cd = 1;
}
function dhIceBreakFx(x, y) { dhChips(x, y, dhFew() ? 6 : 14, undefined, 200); dhRing(x, y, 10, 50, 0.35, '#e0f2fe', 3); dhSnd('crack'); }

// ---------------------------------------------------------------- secretos bajo el hielo
const DH_SECN = { mob: 'Mobs congelados', chest: 'Cofres', peng: 'Pingüinos de Gunter', gem: 'Gemas', hero: 'Héroes congelados', page: 'Páginas del diario' };
function dhSetFound(k) { const s = DHS.sec.padEnd(DH_SEC.length, '0').split(''); s[k] = '1'; DHS.sec = s.join(''); }
function dhFakeMob(ty, x, y) { const t = ETYPES[ty] || ETYPES.zombi; return { type: ty, t, x, y, r: t.r, hp: 1, maxHp: 1, flash: 0, slow: 0, stun: 0, dot: null, dead: false, wob: Math.random() * 6, seed: Math.random() * 3, shootT: 9, strafe: 1, auraT: 0, touchT: 0, lungeT: 9, lunge: 0, ang: 0 }; }
function dhReward(c, k) { return Math.max(400, c.max * k, DHX.rate * 40); }
function dhGive(n, x, y, many) {   // gotas de regalo con fuente de gotas que vuelan al marcador
  DHS.gotas += n; DHS.total += n;   // los regalos no cuentan para el ritmo (si no, cada cofre multiplicaría al siguiente)
  dhText(x, y - 46, `+${dhFmt(n)} gotas`, '#7dd3fc', 18, 1.6);
  const qx = x - cam.x, qy = y - cam.y; for (let k = 0; k < (many || 12); k++) if (DHX.drops.length < 60) DHX.drops.push({ x0: qx + rand(-10, 10), y0: qy + rand(-10, 10), t: -k * 0.04, T: rand(0.6, 0.95), bx: rand(-110, 110), by: rand(-160, -60) });
}
function dhReveal(k) {
  const s = DH_SEC[k], c = DH_C[s.c]; dhSetFound(k); dhSnd('secret'); game.shake = Math.max(game.shake || 0, 4);
  dhRing(s.x, s.y, 10, 90, 0.6, '#fef9c3', 4); dhRing(s.x, s.y, 6, 60, 0.45, '#ffffff', 2); for (let q = 0; q < (dhFew() ? 3 : 8); q++) dhSpark(s.x + rand(-26, 26), s.y + rand(-26, 26), rand(0.6, 1.1));
  DHX.revs.push({ k, s, t: 0 });
  const left = DH_SEC.filter((q, i) => q.type === s.type && !dhFound(i)).length, tot = DH_SEC.filter(q => q.type === s.type).length, got = tot - left;
  if (s.type === 'mob') { const e = dhFakeMob(s.ty, s.x, s.y); DHX.mobs.push({ e, t: 0, a: s.a, sp: rand(150, 200) }); dhGive(dhReward(c, 25), s.x, s.y, 10); dhToast(`¡Un ${(ETYPES[s.ty] || {}).name || 'mob'} congelado!`, `Sale corriendo · ${DH_SECN.mob} ${got}/${tot}`, '#fca5a5'); }
  else if (s.type === 'chest') { dhGive(dhReward(c, 60), s.x, s.y, 22); dhToast('¡Cofre del tesoro!', `Lleno de gotas · ${DH_SECN.chest} ${got}/${tot}`, '#fde68a'); }
  else if (s.type === 'peng') { DHX.peng.push({ x: s.x, y: s.y, a: 0, hop: Math.random() * 6, k }); const n = dhSecN('peng');
    dhToast(n >= 8 ? '¡Los 8 pingüinos de Gunter!' : `¡Un pingüino de Gunter! (${n}/8)`, n >= 8 ? 'Gotas +130 % · ¡WENK!' : `Te sigue · gotas +${n * 10} %`, '#e9d5ff'); dhText(s.x, s.y - 30, '¡Wenk!', '#ffffff', 16, 1.2); }
  else if (s.type === 'gem') { const G = DH_GEMS[s.g]; dhToast(`¡${G[2]}!`, `Fuerza ×1,25 para siempre · ${DH_SECN.gem} ${got}/${tot}`, G[0]); }
  else if (s.type === 'hero') { const h = charById(s.id); dhToast(`¡Has liberado a ${h.name}!`, `Rompe hielo contigo gratis · ${DH_FRIEND[s.id].how}`, '#4ade80'); dhText(s.x, s.y - 40, '¡Gracias!', '#bbf7d0', 17, 1.4); later(0.5, () => dhSyncHelpers(false)); dhSnd('hire'); }
  else if (s.type === 'page') { dhToast(`Página del diario ${s.p + 1}/6`, 'Del Rey Hielo · toca para leer', '#e2e8f0'); DHX.pageQ = s.p; }
  dhShopUpdate();
}
// el secreto dentro del hielo (se ve borroso) o ya fuera
function dhSecIcon(s, x, y, t, al) {
  const c = ctx; c.save(); c.globalAlpha = al; c.translate(x, y);
  if (s.type === 'chest') { c.rotate(s.a * 0.2 - 0.3); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-13, -7, 30, 20);
    c.fillStyle = '#7c4a1e'; c.beginPath(); c.roundRect(-15, -10, 30, 20, 3); c.fill(); c.fillStyle = '#9a5b25'; c.fillRect(-15, -10, 30, 7); c.strokeStyle = '#3b2210'; c.lineWidth = 1.5; c.strokeRect(-15, -10, 30, 20);
    c.fillStyle = '#facc15'; for (const xx of [-10, 7]) c.fillRect(xx, -10, 3, 20); c.fillRect(-3, -3, 6, 6); c.strokeStyle = '#854d0e'; c.lineWidth = 1; c.strokeRect(-3, -3, 6, 6); }
  else if (s.type === 'gem') { const G = DH_GEMS[s.g], r = 10; c.rotate(t * 0.6);
    c.fillStyle = G[0]; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(-2.1) * r, Math.sin(-2.1) * r); c.lineTo(Math.cos(-1.05) * r, Math.sin(-1.05) * r); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(1.05) * r, Math.sin(1.05) * r); c.lineTo(Math.cos(2.1) * r, Math.sin(2.1) * r); c.closePath(); c.fill(); }
  else if (s.type === 'page') { c.rotate(s.a * 0.3); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-9, -11, 21, 26); c.fillStyle = '#f5e6c8'; c.fillRect(-11, -13, 21, 26); c.strokeStyle = '#a16207'; c.lineWidth = 1; c.strokeRect(-11, -13, 21, 26);
    c.strokeStyle = 'rgba(30,58,138,.55)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-8, -8 + k * 4.5); c.lineTo(7 - (k === 4 ? 6 : 0), -8 + k * 4.5); c.stroke(); } }
  c.restore();
}
function dhSecFrozenDraw(cx, cy, t) {   // lo que se intuye bajo el hielo, con un destello de vez en cuando
  const few = dhFew();
  for (let k = 0; k < DH_SEC.length; k++) { const s = DH_SEC[k]; if (dhFound(k)) continue; const c = DH_C[s.c]; if (!c.alive) continue;
    const x = s.x - cx, y = s.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue;
    const near = me ? clamp(1 - (Math.hypot(me.x - s.x, me.y - s.y) - 60) / 220, 0, 1) : 0, al = (0.2 + 0.35 * (1 - c.rank * 0.6)) * (0.75 + near * 0.6);
    if (s.type === 'mob') { const e = s._e || (s._e = dhFakeMob(s.ty, s.x, s.y)); e.x = s.x; e.y = s.y; e.ang = s.a; ctx.save(); ctx.globalAlpha = al; drawEnemyRaw(e, cx, cy); ctx.restore(); }
    else if (s.type === 'peng' || s.type === 'hero') { ctx.save(); ctx.globalAlpha = al; drawAvatar(charById(s.type === 'peng' ? 'gunter' : s.id), x, y, s.a, { t: 0, scale: s.type === 'peng' ? 0.62 : 0.85, noShadow: true }); ctx.restore(); }
    else dhSecIcon(s, x, y, 0, al);
    // capa de hielo encima (para que parezca que está dentro)
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = c.top; ctx.beginPath(); ctx.arc(x, y, 17, 0, TAU); ctx.fill(); ctx.restore();
    if (near > 0 && !few) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = near * (0.25 + 0.15 * Math.sin(t * 5 + k)); ctx.drawImage(dhGlow('254,249,195'), x - 34, y - 34, 68, 68); ctx.restore(); }
    const gl = (t * 0.45 + k * 0.37) % 1; if (gl < 0.12) { const f = gl / 0.12, sz = 26 * Math.sin(f * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9; ctx.translate(x + 8, y - 8); ctx.rotate(f * 1.5); ctx.drawImage(dhStar(), -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
  }
  // los cofres ya abiertos se quedan en el suelo
  for (let k = 0; k < DH_SEC.length; k++) { const s = DH_SEC[k]; if (s.type !== 'chest' || !dhFound(k) || DHX.revs.some(r => r.k === k)) continue; const x = s.x - cx, y = s.y - cy; if (x < -30 || y < -30 || x > VW + 30 || y > VH + 30) continue; dhChestOpen(x, y, s, 1); }
}
function dhChestOpen(x, y, s, f) {   // cofre abierto: la tapa levantada y oro dentro
  const c = ctx; c.save(); c.translate(x, y); c.rotate(s.a * 0.2 - 0.3);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-13, -7, 30, 20); c.fillStyle = '#5b3414'; c.beginPath(); c.roundRect(-15, -10, 30, 20, 3); c.fill(); c.fillStyle = '#1c1206'; c.fillRect(-12, -7, 24, 14);
  c.fillStyle = f < 1 ? '#7dd3fc' : '#38bdf8'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(-8 + (k % 3) * 8, -2 + (k / 3 | 0) * 5, 2.6, 0, TAU); c.fill(); }
  c.strokeStyle = '#3b2210'; c.lineWidth = 1.5; c.strokeRect(-15, -10, 30, 20); c.fillStyle = '#facc15'; for (const xx of [-10, 7]) c.fillRect(xx, -10, 3, 20);
  const lid = Math.min(1, f * 3); c.fillStyle = '#9a5b25'; c.fillRect(-15, -10 - 12 * lid, 30, 4 + 8 * lid); c.strokeRect(-15, -10 - 12 * lid, 30, 4 + 8 * lid); c.restore();
}
// animaciones al descubrirlos
function dhRevTick(dt) {
  for (const R of DHX.revs) { R.t += dt; const s = R.s;
    if (s.type === 'chest' && R.t < 1.2 && Math.random() < dt * 30) dhP(s.x + rand(-8, 8), s.y - 4, rand(-60, 60), rand(-160, -60), rand(0.5, 0.8), 5, 2, '125,211,252', true, { drag: 1 });
    if (s.type === 'gem' && me) { const f = clamp((R.t - 0.6) / 0.5, 0, 1); R.x = s.x + (me.x - s.x) * f * f; R.y = s.y - 30 * Math.sin(Math.min(1, R.t / 0.6) * Math.PI / 2) + (me.y - s.y + 30) * f * f; if (f >= 1 && !R.hit) { R.hit = 1; dhRing(me.x, me.y, 12, 110, 0.55, DH_GEMS[s.g][0], 5); for (let q = 0; q < 14; q++) dhSpark(me.x + rand(-40, 40), me.y + rand(-40, 40), 0.7); dhSnd('hire'); game.flash = 0.12; } } }
  DHX.revs = DHX.revs.filter(R => R.t < (R.s.type === 'chest' ? 1.6 : R.s.type === 'gem' ? 1.3 : 1));
  // mobs que salen corriendo (primero se sacuden el hielo)
  for (const M of DHX.mobs) { M.t += dt; const e = M.e; e.wob += dt * 8;
    if (M.t < 0.6) { e.x += Math.sin(M.t * 70) * 1.2; if (Math.random() < dt * 20) dhChips(e.x, e.y, 1, undefined, 90); continue; }
    if (me && M.t < 0.8) M.a = Math.atan2(e.y - me.y, e.x - me.x) + rand(-0.4, 0.4);
    const ox = e.x, oy = e.y; dhMove(e, Math.cos(M.a) * M.sp * dt, Math.sin(M.a) * M.sp * dt, 10); if (Math.hypot(e.x - ox, e.y - oy) < 0.3) M.a += rand(1, 2.5); e.ang = M.a;
    if (Math.random() < dt * 6) dhP(e.x, e.y + 6, rand(-10, 10), rand(-10, 0), 0.4, 4, 9, 'steam', false, {}); }
  DHX.mobs = DHX.mobs.filter(M => M.t < 4.5);
  // pingüinos en fila detrás de ti
  let lx = me ? me.x : 0, ly = me ? me.y : 0;
  for (let k = 0; k < DHX.peng.length; k++) { const p = DHX.peng[k], dx = lx - p.x, dy = ly - p.y, d = Math.hypot(dx, dy), want = k ? 22 : 34;
    p.mv = 0; if (d > want) { const sp = Math.min(d - want, Math.max(90, d * 3) * dt); p.x += dx / d * sp; p.y += dy / d * sp; p.a = Math.atan2(dy, dx); p.mv = 1; p.hop += dt * 16; } lx = p.x; ly = p.y; }
}
function dhRevDraw(cx, cy, t) {
  for (const M of DHX.mobs) { const e = M.e, al = Math.min(1, (4.5 - M.t) / 0.6); ctx.save(); ctx.globalAlpha = al; drawEnemyRaw(e, cx, cy); ctx.restore();
    if (M.t > 0.6 && M.t < 2.2) { ctx.save(); ctx.font = '800 15px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0b1220'; ctx.lineWidth = 3; ctx.strokeText('!', e.x - cx, e.y - cy - e.r - 10); ctx.fillText('!', e.x - cx, e.y - cy - e.r - 10); ctx.restore(); } }
  for (const R of DHX.revs) { const s = R.s, f = R.t;
    if (s.type === 'chest') dhChestOpen(s.x - cx, s.y - cy, s, f);
    else if (s.type === 'gem' && !R.hit) { const x = (R.x || s.x) - cx, y = (R.y || s.y) - cy; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; ctx.drawImage(dhGlow(DH_GEMS[s.g][1]), x - 30, y - 30, 60, 60); ctx.restore(); dhSecIcon(s, x, y, t * 6, 1); }
    else if (s.type === 'page') { const y = s.y - cy - f * 40; dhSecIcon(s, s.x - cx, y, 0, 1 - f); } }
  for (const p of DHX.peng) { const x = p.x - cx, y = p.y - cy; if (x < -30 || y < -30 || x > VW + 30 || y > VH + 30) continue;
    drawAvatar(charById('gunter'), x, y - (p.mv ? Math.abs(Math.sin(p.hop)) * 3 : 0), p.a, { t, scale: 0.62, moving: !!p.mv }); }
}

// ---------------------------------------------------------------- el Rey Hielo (jefe final)
function dhBossHpFor() { let hs = 0; DHX.hs.forEach(h => { hs += h.fr ? dhFriendPow() : dhHelpPow(h.i); }); return Math.max(4000, (90 * dhStr() * 1.3 + hs) * 25); }
function dhBossStart(resume) {
  if (DHX.boss || DHS.done) return;
  if (!resume || !DHS.bossMax) { DHS.boss = 1; DHS.bossMax = DHS.bossHp = dhBossHpFor(); }
  DHX.boss = { x: DH_CASTLE.x, y: DH_CASTLE.y + 10, hp: DHS.bossHp, max: DHS.bossMax, intro: resume ? 0.6 : 3.2, t: 0, fl: 0, atkT: 2.5, frzT: 7, mvA: Math.PI / 2, a: Math.PI / 2, ph: 0, say: 0 };
  DHX.bossE = { type: 'hielo', t: DH_ET, x: DH_CASTLE.x, y: DH_CASTLE.y, r: 40, hp: 1e9, maxHp: 1e9, speed: 0, dmg: 0, dmgScale: 0, flash: 0, slow: 0, stun: 0, dot: null, dead: true, _dhOff: 1, wob: 0, shootT: 99, strafe: 1, auraT: 0, touchT: 0, lungeT: 99, lunge: 0, seed: 0, dhBoss: 1, id: ++enemyIdSeq, xp: 0, coin: 0 };
  if (!resume) { dhToast('¡El Rey Hielo sale de su castillo!', '«¿¡Quién está derritiendo MI reino!?»', '#7dd3fc'); game.shake = 10; dhSnd('freeze'); }
}
function dhBossHit(d, crit) {
  const B = DHX.boss; if (!B || B.intro > 0 || B.hp <= 0) return;
  const dm = dhBudget(d * dhK(P.c) * dhStr()); B.hp -= dm; B.fl = 0.1; DHS.bossHp = Math.max(0, B.hp);
  if (Math.random() < 0.3) dhChips(B.x + rand(-20, 20), B.y - 30, 2, undefined, 140);
  if (!((B.numT || 0) > DHX.t)) { B.numT = DHX.t + 0.12; dhText(B.x + rand(-26, 26), B.y - 76, dhFmt(dm) + (crit ? '!' : ''), crit ? '#fde047' : '#e0f2fe', crit ? 18 : 14, 0.8); }
  dhSnd('tink', 0.7);
  const ph = B.hp / B.max < 0.33 ? 2 : B.hp / B.max < 0.66 ? 1 : 0; if (ph > B.ph) { B.ph = ph; dhToast(ph === 1 ? '¡El Rey Hielo se enfada!' : '¡Furia helada!', ph === 1 ? 'Lanza más carámbanos' : '«¡GUNTEEEER!»', '#93c5fd'); dhRing(B.x, B.y - 30, 20, 220, 0.7, '#e0f2fe', 6); game.shake = 9; dhSnd('freeze'); }
  if (B.hp <= 0) dhBossWin();
}
function dhFreezeMe(x, y) {
  if (DHX.frz > 0 || !me || me.dead) return; DHX.frz = 1.6; dhSnd('freeze'); game.flash = 0.12; game.shake = Math.max(game.shake || 0, 6);
  dhRing(me.x, me.y, 8, 70, 0.4, '#e0f2fe', 4); dhChips(me.x, me.y, 10, undefined, 160); dhText(me.x, me.y - 44, '¡Congelado! Pulsa para romperlo', '#bae6fd', 14, 1.4);
}
function dhBossTick(dt) {
  const B = DHX.boss; if (!B) return; B.t += dt; B.fl = Math.max(0, B.fl - dt);
  if (B.intro > 0) { B.intro -= dt; B.y = DH_CASTLE.y + 10 + (1 - Math.max(0, B.intro) / 3.2) * 150; if (Math.random() < dt * 30) dhChips(DH_CASTLE.x + rand(-130, 130), DH_CASTLE.y + rand(-70, 70), 1, undefined, 160); game.shake = Math.max(game.shake || 0, 3); return; }
  if (B.hp <= 0) { if (!DHX.win) dhBossWin(); return; }
  const pl = me; if (!pl) return;
  // flota entre el castillo y tú
  B.mvA += dt * (0.5 + B.ph * 0.2); const tx = clamp(DH_CASTLE.x + (pl.x - DH_CASTLE.x) * 0.45 + Math.cos(B.mvA) * 120, 120, DHW - 120), ty = clamp(DH_CASTLE.y + 170 + (pl.y - DH_CASTLE.y) * 0.3 + Math.sin(B.mvA * 1.3) * 60, 120, DHH - 120);
  B.x += (tx - B.x) * Math.min(1, dt * 1.2); B.y += (ty - B.y) * Math.min(1, dt * 1.2); B.a = Math.atan2(pl.y - B.y, pl.x - B.x);
  if (Math.random() < dt * 8) dhP(B.x + rand(-30, 30), B.y + rand(-10, 20), rand(-10, 10), rand(10, 30), rand(0.6, 1), 10, 24, 'steam', false, { drag: 1 });
  B.atkT -= dt;
  if (B.atkT <= 0) { const k = (B.t * 7 | 0) % 2;
    if (k === 0) {   // abanico de carámbanos
      B.atkT = 2.6 - B.ph * 0.5; const n = 5 + B.ph * 2, a0 = Math.atan2(pl.y - B.y + 30, pl.x - B.x);
      for (let q = 0; q < n; q++) { const a = a0 + (q - (n - 1) / 2) * 0.16; DHX.ishards.push({ x: B.x + Math.cos(a) * 30, y: B.y - 30 + Math.sin(a) * 30, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, a, l: 2.4 }); }
      dhSnd('crack'); dhRing(B.x, B.y - 30, 10, 60, 0.3, '#bae6fd', 3);
    } else {   // púas del suelo bajo tus pies (con aviso)
      B.atkT = 3 - B.ph * 0.5; const n = 1 + B.ph;
      for (let q = 0; q < n + 2; q++) { const a = rand(0, TAU), d = q ? rand(50, 130) : 0; DHX.spk.push({ x: pl.x + Math.cos(a) * d + (pl.vx || 0) * 0.3, y: pl.y + Math.sin(a) * d + (pl.vy || 0) * 0.3, t: 0, T: 0.95, r: 46, done: 0 }); }
      dhSnd('freeze');
    }
  }
  B.frzT -= dt; if (B.frzT <= 0) { B.frzT = 9 - B.ph * 2; const free = DHX.hs.filter(h => h.ice <= 0); if (free.length) { const h = free[Math.random() * free.length | 0]; h.ice = 8; h.cube = 1; DHX.bolts.push({ x: h.x, y: h.y, x0: B.x, y0: B.y - 40, t: 0, T: 0.35, ice: 1, seed: Math.random() * 1e5 | 0 }); dhSnd('freeze'); dhText(h.x, h.y - 40, '¡Congelado! Acércate para soltarlo', '#bae6fd', 13, 1.6); } }
  if (DHX.t > B.say) { B.say = DHX.t + rand(6, 10); dhText(B.x, B.y - 96, ['«¡Fuera de mi reino!»', '«¡Mi glaciar no!»', '«¡Gunter, ayúdame!»', '«¡Os congelaré a todos!»', '«¡Que alguien me quiera!»'][Math.random() * 5 | 0], '#e0f2fe', 14, 2); }
}
function dhHazTick(dt) {   // carámbanos y púas
  const pl = me;
  for (const s of DHX.ishards) { s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; if (pl && !pl.dead && Math.hypot(s.x - pl.x, s.y - pl.y) < pl.r + 8) { s.l = 0; dhFreezeMe(s.x, s.y); }
    if (Math.random() < dt * 20) dhP(s.x, s.y, 0, 0, 0.3, 5, 2, '186,230,253', true, { drag: 0 }); }
  DHX.ishards = DHX.ishards.filter(s => s.l > 0 && s.x > 0 && s.y > 0 && s.x < DHW && s.y < DHH);
  for (const k of DHX.spk) { k.t += dt; if (!k.done && k.t >= k.T) { k.done = 1; dhChips(k.x, k.y, dhFew() ? 4 : 10, undefined, 200); dhRing(k.x, k.y, 6, k.r, 0.3, '#e0f2fe', 4); dhSnd('crack'); game.shake = Math.max(game.shake || 0, 3); if (pl && !pl.dead && Math.hypot(pl.x - k.x, pl.y - k.y) < k.r) dhFreezeMe(k.x, k.y); } }
  DHX.spk = DHX.spk.filter(k => k.t < k.T + 0.7);
  // los ayudantes congelados se sueltan si te acercas
  if (pl) for (const h of DHX.hs) if (h.ice > 0 && Math.hypot(h.x - pl.x, h.y - pl.y) < 46) { h.ice = 0; h.cube = 0; dhIceBreakFx(h.x, h.y); dhText(h.x, h.y - 34, '¡Gracias!', '#bbf7d0', 14, 1); }
}
function dhBossWin() {
  const B = DHX.boss; if (DHX.win) return; B.hp = 0; DHS.bossHp = 0; DHX.win = { t: 0, x: B.x, y: B.y, r: 0 };
  DHX.ishards.length = 0; DHX.spk.length = 0; DHX.toasts.length = 0; DHX.frz = 0; for (const h of DHX.hs) { h.ice = 0; h.cube = 0; }
  dhChips(B.x, B.y - 30, dhFew() ? 20 : 60, undefined, 380); dhRing(B.x, B.y - 30, 20, 320, 0.9, '#ffffff', 8); dhRing(B.x, B.y - 30, 10, 200, 0.6, '#7dd3fc', 5);
  game.flash = 0.4; game.shake = 16; dhSnd('avalanche'); dhSnd('boom'); dhToast('¡Has vencido al Rey Hielo!', '«¡Esto no quedará así! ¡Gunter, nos vamos!»', '#fde68a');
}
function dhWinTick(dt) {
  const W = DHX.win; if (!W) return; W.t += dt;
  // el deshielo final: una ola que derrite todo lo que queda, desde el castillo
  if (W.t > 1.2) { W.r += dt * 520; let n = 0; for (const c of DH_C) if (c.alive && Math.hypot(c.x - DH_CASTLE.x, c.y - DH_CASTLE.y) < W.r && n < 40) { n++; asP(me, () => dhBreak(c, DH_CASTLE.x, DH_CASTLE.y, true)); } }
  if (W.t > 1.4 && !W.castle) { W.castle = 1; for (let q = 0; q < (dhFew() ? 30 : 90); q++) DHX.shards.length < 700 && dhChips(DH_CASTLE.x + rand(-140, 140), DH_CASTLE.y + rand(-80, 80), 1, undefined, 260, q % 2 ? '#e9f7ff' : '#8cc8ec'); dhSnd('avalanche'); game.shake = 14; }
  if (W.t > 6.5 && !DHS.done) { DHS.done = 1; DHS.boss = 2; DHX.boss = null; if (DHX.bossE) { DHX.bossE.dead = true; DHX.bossE._dhOff = 1; } dhSave(); dhShopUpdate(); dhEndCard(); }
}

// ---------------------------------------------------------------- bucle del modo (al final de update)
function dhBeamHit(B, frac) {   // rayo de un ayudante: reparte su golpe entre los trozos de la línea
  const h = B.h, pw = dhHelpPow(h.i), set = new Set(), x0 = h.x + Math.cos(h.a) * 20, y0 = h.y + Math.sin(h.a) * 20;
  for (let d = 0; d <= B.L; d += 26) dhEach(x0 + Math.cos(h.a) * d, y0 + Math.sin(h.a) * d, B.w, c => set.add(c));
  const nExp = Math.max(1, B.L * B.w * 2 / 1500), dm = pw * frac / nExp; for (const c of set) dhChunkHit(c, dm, h.x, h.y, false, true);
  const Bo = DHX.boss; if (Bo && Bo.intro <= 0 && Bo.hp > 0) { const dx = Bo.x - x0, dy = Bo.y - 30 - y0, t2 = dx * Math.cos(h.a) + dy * Math.sin(h.a), off = Math.abs(-dx * Math.sin(h.a) + dy * Math.cos(h.a)); if (t2 > 0 && t2 < B.L && off < B.w + 40) { Bo.hp -= pw * frac * 0.8; Bo.fl = 0.1; DHS.bossHp = Math.max(0, Bo.hp); if (Bo.hp <= 0) dhBossWin(); } }
}
function dhTick(dt) {
  if (!dhOn()) return; const few = dhFew();
  if (DHX.bot) dhBotTick(dt);
  DHX.bud = Math.min(20, (DHX.bud === undefined ? 20 : DHX.bud) + dt * 3.5);
  if (document.body.classList.contains('dh-mob') !== !!MOBILE) { document.body.classList.toggle('dh-mob', !!MOBILE); resize(); }
  DHX.t += dt; DHS.play += dt; if (DHX.intro > 0 && (DHX.t > 14 || (DHX.t > 3 && DHX.combo >= 6))) DHX.intro = Math.max(0, Math.min(DHX.intro, 1) - dt * 2.5);   // la ayuda se va sola o en cuanto rompes en serie
  dhProxyTick(); DHX.syncT -= dt; if (DHX.syncT <= 0) { DHX.syncT = 0.12; dhSync(); }
  // efectos
  for (const p of DHX.parts) { p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.l -= dt; if (p.rot !== undefined) p.rot += dt * 3; }
  DHX.parts = DHX.parts.filter(p => p.l > 0);
  for (const s of DHX.shards) { s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.vz -= 900 * dt; s.rot += s.vr * dt; s.l -= dt;
    if (s.z <= 0) { s.z = 0; if (s.vz < -60 && s.b < 2) { s.vz = -s.vz * 0.38; s.vx *= 0.55; s.vy *= 0.55; s.vr *= 0.5; s.b++; } else { s.vz = 0; s.vx *= Math.max(0, 1 - 7 * dt); s.vy *= Math.max(0, 1 - 7 * dt); s.vr *= Math.max(0, 1 - 6 * dt); } } }
  DHX.shards = DHX.shards.filter(s => s.l > 0);
  for (const F of DHX.flashes) F.t += dt; DHX.flashes = DHX.flashes.filter(F => F.t < F.T);
  for (const c of DHX.hits) { c.hitT -= dt; if (c.hitT <= 0 || !c.alive) DHX.hits.delete(c); }
  for (const D of DHX.drops) D.t += dt; DHX.drops = DHX.drops.filter(D => { if (D.t >= D.T) { DHX.gotPulse = 1; dhSnd('drop'); return false; } return true; });
  for (const T of DHX.texts) { T.l -= dt; T.y -= 26 * dt; } DHX.texts = DHX.texts.filter(T => T.l > 0);
  for (const R of DHX.rings) R.l -= dt; DHX.rings = DHX.rings.filter(R => R.l > 0);
  for (const T of DHX.toasts) T.l -= dt; DHX.toasts = DHX.toasts.filter(T => T.l > 0);
  for (const b of DHX.bolts) b.t += dt; DHX.bolts = DHX.bolts.filter(b => b.t < b.T);
  for (const S of DHX.shots) S.t += dt; DHX.shots = DHX.shots.filter(S => S.t < S.T);
  for (const B of DHX.beams) { B.t += dt; const h = B.h;
    if (B.t < B.ch) { if (!few && Math.random() < dt * 40) { const a = rand(0, TAU), r = rand(30, 50), hx = h.x + Math.cos(h.a) * 24, hy = h.y + Math.sin(h.a) * 24; dhP(hx + Math.cos(a) * r, hy + Math.sin(a) * r, -Math.cos(a) * r * 3, -Math.sin(a) * r * 3, 0.3, 4, 2, B.kind === 'atomic' ? '96,165,250' : '253,224,71', true, { drag: 0 }); } }
    else { if (!B.snd) { B.snd = 1; dhSnd('beam'); game.shake = Math.max(game.shake || 0, 4); } B.tick -= dt; if (B.tick <= 0) { B.tick = 0.1; dhBeamHit(B, (B.kind === 'atomic' ? 4.6 : 3.6) / ((B.T - B.ch) / 0.1)); }
      if (!few && Math.random() < dt * 30) { const d = rand(0, B.L), x = h.x + Math.cos(h.a) * d, y = h.y + Math.sin(h.a) * d; dhSteam(x, y, 1); } } }
  DHX.beams = DHX.beams.filter(B => B.t < B.T && DHX.hs.includes(B.h) && B.h.ice <= 0);
  if (DHX.cmbPop) { DHX.cmbPop.t += dt; if (DHX.cmbPop.t > 1.6) DHX.cmbPop = null; }
  DHX.gotPulse = Math.max(0, DHX.gotPulse - dt * 3);
  // ayudantes, secretos, jefe
  for (const h of DHX.hs) dhHelperTick(h, dt);
  dhRevTick(dt); dhHazTick(dt); dhBossTick(dt); dhWinTick(dt);
  if (DHX.pageQ !== undefined && DHX.pageQ !== null && !DHX.revs.some(r => r.s.type === 'page')) { const p = DHX.pageQ; DHX.pageQ = null; dhCard(`📜 Diario del Rey Hielo · página ${p + 1}`, `<i class="dh-page">${DH_PAGES[p]}</i>`, [['Seguir', dhCardClose, 'primary']], 'dh-paper'); }
  // combo
  if (DHX.combo && DHX.t - DHX.comboT > 1.5) { if (DHX.combo >= 10 && me) dhText(me.x, me.y - 60, `Combo ×${DHX.combo}`, '#fde68a', 16, 1.2); DHX.combo = 0; }
  // gotas por segundo (para el marcador y lo que se gana sin jugar)
  DHX.accT += dt; if (DHX.accT >= 2) { const r = DHX.acc / DHX.accT, hr = DHX.hacc / DHX.accT; DHX.rate = DHX.rate ? DHX.rate * 0.6 + r * 0.4 : r; DHS.hrate = DHS.hrate ? DHS.hrate * 0.7 + hr * 0.3 : hr; DHX.acc = 0; DHX.hacc = 0; DHX.accT = 0; }
  DHX.shopT -= dt; if (DHX.shopT <= 0) { DHX.shopT = 0.25; dhShopUpdate(); }
  DHX.saveT -= dt; if (DHX.saveT <= 0) { DHX.saveT = 10; dhSave(); }
  DHX.arrT -= dt; if (DHX.arrT <= 0 && me) { DHX.arrT = 1; const c = !DHX.boss && !DHS.done ? dhNearIce(me.x, me.y, 2600) : null; DHX.arrow = c && Math.hypot(c.x - me.x, c.y - me.y) > 360 ? [c.x, c.y] : null; }
  if (!DHS.done && !DHX.boss && dhProg() >= DH_END) dhBossStart(false);
  DHX.brkF = 0;
}

// ---------------------------------------------------------------- dibujo: suelo y hielo (en vez del suelo del mapa)
function dhFloor(cx, cy) {
  const c = ctx, t = DHX.t, x0 = Math.max(0, Math.floor(cx)), y0 = Math.max(0, Math.floor(cy)), w = Math.min(DHW - x0, Math.ceil(VW) + 2), h = Math.min(DHH - y0, Math.ceil(VH) + 2);
  c.fillStyle = '#0b1220'; c.fillRect(0, 0, VW, VH);
  if (w > 0 && h > 0) c.drawImage(DH_MEADOW, x0, y0, w, h, x0 - cx, y0 - cy, w, h);
  if (DHS.done) dhSpring(cx, cy, t);
  // el castillo (se derrumba al ganar)
  const W = DHX.win, B = DHX.boss;
  if (!DHS.done && !(W && W.t > 2.6)) { const sh = B && B.intro > 0 ? rand(-3, 3) : 0, al = W ? clamp(1 - (W.t - 1.4) / 1.2, 0, 1) : 1; c.save(); c.globalAlpha = al; c.drawImage(DH_CASTLE_SPR, DH_CASTLE.x - 170 - cx + sh, DH_CASTLE.y - 120 - cy); c.restore(); }
  // baldosas del hielo: las que han cambiado se rehacen (primero las que se ven; como mucho unas pocas por fotograma)
  let budget = dhFew() ? 3 : 6;
  for (const T of DH_TILES) { const vis = T.x < cx + VW && T.x + DH_TS > cx && T.y < cy + VH && T.y + DH_TS > cy; if (!vis) continue; if (T.dirty && budget > 0) { dhTileDraw(T); budget--; } c.drawImage(T.cv, T.x - cx, T.y - cy); }
  if (budget > 0) for (const T of DH_TILES) { if (T.dirty && budget-- > 0) dhTileDraw(T); }
  DHX.tdirty = 0;
  dhSecFrozenDraw(cx, cy, t);
  // trozos golpeados: brillan y tiemblan un instante
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const ch of DHX.hits) { const f = ch.hitT / 0.16; c.globalAlpha = f * 0.55; c.fillStyle = '#e0f2fe'; dhPoly(c, ch.inner, -cx + Math.cos(ch.hitA) * f * 1.5, -cy + Math.sin(ch.hitA) * f * 1.5); c.fill(); }
  for (const F of DHX.flashes) { const f = F.t / F.T, ch = F.c, s = 1 + f * 0.35; c.globalAlpha = (1 - f) * 0.95; c.fillStyle = '#ffffff'; c.beginPath(); ch.poly.forEach(([x, y], k) => { const px = ch.x + (x - ch.x) * s - cx, py = ch.y + (y - ch.y) * s - cy; k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); c.fill(); }
  c.restore();
  // avisos de las púas del Rey Hielo
  for (const k of DHX.spk) { const x = k.x - cx, y = k.y - cy, f = Math.min(1, k.t / k.T);
    if (!k.done) { c.save(); c.globalAlpha = 0.3 + 0.4 * f; c.strokeStyle = '#e0f2fe'; c.lineWidth = 2.5; c.setLineDash([8, 6]); c.lineDashOffset = -t * 40; c.beginPath(); c.arc(x, y, k.r, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 0.16 + 0.2 * f; c.fillStyle = '#7dd3fc'; c.beginPath(); c.arc(x, y, k.r * f, 0, TAU); c.fill(); c.restore(); }
    else { const g = Math.min(1, (k.t - k.T) / 0.1), out = Math.max(0, (k.t - k.T - 0.45) / 0.25); c.save(); c.globalAlpha = 1 - out;
      for (let q = 0; q < 9; q++) { const a = q * TAU / 9 + srnd(q, k.x) * 0.5, d = q ? k.r * (0.35 + srnd(q, k.y) * 0.45) : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, hh = (14 + srnd(q, 3) * 10) * g;
        c.fillStyle = 'rgba(10,30,60,.35)'; c.beginPath(); c.moveTo(px - 6, py); c.lineTo(px + hh * 0.5, py + hh * 0.35); c.lineTo(px + 6, py); c.fill();
        c.fillStyle = '#bfe6fb'; c.strokeStyle = '#2b5f93'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(px - 6, py + 2); c.lineTo(px, py - hh); c.lineTo(px + 6, py + 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(px - 4, py + 1); c.lineTo(px, py - hh); c.lineTo(px - 0.5, py + 1); c.fill(); }
      c.restore(); } }
}
function dhPoly(c, pts, ox, oy) { c.beginPath(); for (let k = 0; k < pts.length; k++) { const p = pts[k]; k ? c.lineTo(p[0] + ox, p[1] + oy) : c.moveTo(p[0] + ox, p[1] + oy); } c.closePath(); }
function dhSpring(cx, cy, t) {   // reino derretido: flores que se mecen y mariposas
  const c = ctx; c.save();
  for (let k = 0; k < 40; k++) { const x = (srnd(k, 1) * DHW) - cx, y = (srnd(k, 2) * DHH) - cy; if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue; const a = t * 2 + k, bx = x + Math.sin(a) * 30, by = y + Math.cos(a * 0.7) * 20, fl = Math.abs(Math.sin(t * 12 + k));
    c.fillStyle = ['#fbcfe8', '#fde68a', '#bfdbfe', '#ddd6fe'][k % 4]; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(bx + s * 4 * fl, by, 4 * fl + 1, 5, 0, 0, TAU); c.fill(); } c.fillStyle = '#1f2937'; c.fillRect(bx - 0.8, by - 4, 1.6, 8); }
  c.restore();
}
// dibujo: ayudantes, pedazos, mobs liberados (después de los enemigos, antes de los jugadores)
function dhWorld(cx, cy) {
  const c = ctx, t = DHX.t;
  dhRevDraw(cx, cy, t);
  // sombras del jefe
  const B = DHX.boss; if (B && B.hp > 0) { c.save(); c.globalAlpha = 0.35; c.fillStyle = '#0b1e33'; c.beginPath(); c.ellipse(B.x - cx, B.y - cy + 8, 42, 16, 0, 0, TAU); c.fill(); c.restore(); }
  for (const h of DHX.hs) dhHelperDraw(h, cx, cy, t);
  // pedazos de hielo: sombra en el suelo y el pedazo a su altura
  for (const s of DHX.shards) { const x = s.x - cx, y = s.y - cy; if (x < -30 || y < -40 || x > VW + 30 || y > VH + 30) continue; const fa = Math.min(1, s.l / 0.35);
    c.save(); c.translate(x, y); c.rotate(s.rot); c.globalAlpha = 0.3 * fa; c.fillStyle = '#0b1e33'; c.beginPath(); s.pts.forEach(([px, py], k) => k ? c.lineTo(px * 0.9 + 2, py * 0.9 + 2) : c.moveTo(px * 0.9 + 2, py * 0.9 + 2)); c.closePath(); c.fill(); c.restore();
    c.save(); c.translate(x, y - s.z); c.rotate(s.rot); c.globalAlpha = fa; c.fillStyle = s.col; c.beginPath(); s.pts.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.fill();
    if (s.hl !== null) { c.strokeStyle = s.hl ? 'rgba(255,255,255,.85)' : 'rgba(20,60,110,.65)'; c.lineWidth = 1; c.stroke(); }
    c.restore(); }
}
function dhCube(c, x, y, r, f) {   // cubo de hielo encima de alguien congelado
  c.save(); c.globalAlpha = 0.72 * f; c.fillStyle = '#bfe6fb'; c.strokeStyle = '#2b5f93'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, 5); c.fill(); c.stroke();
  c.globalAlpha = 0.85 * f; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r + 4, y - r + 10); c.lineTo(x - r + 4, y - r + 4); c.lineTo(x - r + 12, y - r + 4); c.stroke();
  c.strokeStyle = 'rgba(30,80,140,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + r * 0.2, y - r); c.lineTo(x, y - r * 0.2); c.lineTo(x + r * 0.4, y + r * 0.3); c.stroke(); c.restore();
}
function dhHelperDraw(h, cx, cy, t) {
  const H = dhHelpDef(h), ch = charById(h.fr || H.id), x = h.x - cx, y = h.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) return;
  const c = ctx, fx = H.fx, lunge = h.act > 0 && (fx === 'pick' || fx === 'smash' || fx === 'slash') ? Math.sin(Math.min(1, h.act / 0.25) * Math.PI) * 5 : 0, sc = (ch.id === 'kaiju' ? 0.5 : 0.9) * (1 + h.pop * 0.35);
  if (fx === 'spin' && h.act > 0) {   // tornado de fuego de Kai
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.8; c.drawImage(dhGlow('251,146,60'), x - 40, y - 40, 80, 80);
    for (let k = 0; k < 3; k++) { c.strokeStyle = k ? 'rgba(253,186,116,.8)' : 'rgba(254,240,138,.95)'; c.lineWidth = 4 - k; c.beginPath(); c.arc(x, y, 22 + k * 6, t * 14 + k * 2, t * 14 + k * 2 + 3.6); c.stroke(); }
    c.restore(); if (Math.random() < 0.5) dhP(h.x + rand(-24, 24), h.y + rand(-24, 24), rand(-30, 30), rand(-60, -20), 0.35, 9, 3, '251,146,60', true, { drag: 2 }); }
  drawAvatar(ch, x + Math.cos(h.a) * lunge, y + Math.sin(h.a) * lunge, h.a, { t: t + (h.i + 2) * 1.7, scale: sc, moving: !!h.walk });
  if (fx === 'drill' && h.act > 0) {   // taladro que gira delante
    c.save(); c.translate(x + Math.cos(h.a) * 22, y + Math.sin(h.a) * 22); c.rotate(h.a);
    const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#e5e7eb'); g.addColorStop(0.5, '#9ca3af'); g.addColorStop(1, '#4b5563'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -9); c.lineTo(26, 0); c.lineTo(0, 9); c.closePath(); c.fill(); c.strokeStyle = '#1f2937'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(74,222,128,.85)'; c.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const u = ((t * 6 + k / 4) % 1) * 24; c.beginPath(); c.moveTo(u, -9 * (1 - u / 26)); c.lineTo(u + 4, 9 * (1 - (u + 4) / 26)); c.stroke(); }
    c.restore(); }
  if (h.cube) dhCube(c, x, y, 20, Math.min(1, h.ice > 0 ? 1 : 0));
  if (me && Math.hypot(me.x - h.x, me.y - h.y) < 110 && !h.fr) { const n = dhLv(h.i); c.save(); c.font = '700 11px Segoe UI'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect(x - 20, y + 22, 40, 15, 7); c.fill(); c.fillStyle = '#bbf7d0'; c.fillText(`Nv. ${n}`, x, y + 33); c.restore(); }
}
// dibujo: por encima de todo (partículas, rayos, carámbanos, el jefe, textos)
function dhAir(cx, cy) {
  const c = ctx, t = DHX.t;
  for (const S of DHX.shots) { const f = S.t / S.T;
    if (S.kind === 'slash') { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - f; c.strokeStyle = '#fde68a'; c.lineWidth = 6 * (1 - f) + 2; const a0 = S.a - 0.9 * S.dir, a1 = S.a + (f * 1.8 - 0.9) * S.dir; c.beginPath(); c.arc(S.x - cx, S.y - cy, 42 + f * 12, Math.min(a0, a1), Math.max(a0, a1)); c.stroke(); c.restore(); }
    else if (S.kind === 'arm') { const h = S.h, ext = Math.sin(Math.min(1, f) * Math.PI), x1 = h.x + (S.x1 - h.x) * ext, y1 = h.y + (S.y1 - h.y) * ext; c.save(); c.lineCap = 'round'; c.strokeStyle = '#92400e'; c.lineWidth = 9; c.beginPath(); c.moveTo(h.x - cx, h.y - cy); c.lineTo(x1 - cx, y1 - cy); c.stroke(); c.strokeStyle = '#f59e0b'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#f59e0b'; c.strokeStyle = '#92400e'; c.lineWidth = 2; c.beginPath(); c.arc(x1 - cx, y1 - cy, 9 + ext * 4, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
  for (const B of DHX.beams) { const h = B.h, x0 = h.x + Math.cos(h.a) * 22 - cx, y0 = h.y + Math.sin(h.a) * 22 - cy, at = B.kind === 'atomic', col = at ? '96,165,250' : '253,224,71';
    if (B.t < B.ch) { const f = B.t / B.ch; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + f * 0.5; const r = 10 + f * 22; c.drawImage(dhGlow(col), x0 - r, y0 - r, r * 2, r * 2); c.restore(); continue; }
    const f = (B.t - B.ch) / (B.T - B.ch), wq = B.w * (f < 0.1 ? f / 0.1 : f > 0.85 ? (1 - f) / 0.15 : 1) * (1 + Math.sin(t * 50) * 0.06);
    c.save(); c.translate(x0, y0); c.rotate(h.a); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.45; c.fillStyle = `rgb(${col})`; c.beginPath(); c.roundRect(0, -wq * 1.4, B.L, wq * 2.8, wq); c.fill();
    c.globalAlpha = 0.9; c.fillStyle = at ? '#bfdbfe' : '#fef9c3'; c.beginPath(); c.roundRect(0, -wq * 0.7, B.L, wq * 1.4, wq * 0.7); c.fill();
    c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(0, -wq * 0.3, B.L, wq * 0.6, wq * 0.3); c.fill();
    c.drawImage(dhGlow(col), -wq * 2, -wq * 2, wq * 4, wq * 4); c.drawImage(dhGlow(col), B.L - wq * 2.5, -wq * 2.5, wq * 5, wq * 5);
    c.restore(); }
  for (const b of DHX.bolts) { const f = b.t / b.T, x = b.x - cx, y = b.y - cy, x0 = b.x0 !== undefined ? b.x0 - cx : x + 30, y0 = b.y0 !== undefined ? b.y0 - cy : y - 320, rn = dhRng(b.seed + (b.t * 30 | 0));
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - f; c.lineJoin = 'round';
    for (const [w, col] of [[7, b.ice ? 'rgba(125,211,252,.5)' : 'rgba(147,197,253,.5)'], [2.5, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); for (let s = 1; s < 8; s++) { const k = s / 8; c.lineTo(x0 + (x - x0) * k + (rn() - 0.5) * 34, y0 + (y - y0) * k + (rn() - 0.5) * 14); } c.lineTo(x, y); c.stroke(); }
    c.drawImage(dhGlow('191,219,254'), x - 40, y - 40, 80, 80); c.restore(); }
  // partículas
  for (const p of DHX.parts) { const x = p.x - cx, y = p.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) continue; const k = p.l / p.L, r = p.r1 + (p.r - p.r1) * k;
    if (p.c === 'star') { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k * 1.5); c.translate(x, y); c.rotate(p.rot || 0); const s = (p.r * (0.4 + 0.6 * Math.sin(k * Math.PI))) * 2; c.drawImage(dhStar(), -s / 2, -s / 2, s, s); c.restore(); continue; }
    if (p.c === 'steam' || p.c === 'mist') { c.globalAlpha = k * (p.c === 'mist' ? 0.5 : 0.38); c.drawImage(dhGlow('235,245,255'), x - r, y - r, r * 2, r * 2); continue; }
    if (p.c === 'dust') { c.globalAlpha = k * 0.45; c.drawImage(dhGlow('160,150,130'), x - r, y - r, r * 2, r * 2); continue; }
    if (p.add) c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k * 1.6); c.drawImage(dhGlow(p.c), x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  for (const R of DHX.rings) { const k = 1 - R.l / R.L, r = R.r0 + (R.r1 - R.r0) * (1 - (1 - k) * (1 - k)); c.globalAlpha = (1 - k) * 0.9; c.strokeStyle = R.c; c.lineWidth = R.w * (1 - k * 0.5); c.beginPath(); c.arc(R.x - cx, R.y - cy, r, 0, TAU); c.stroke(); }
  c.globalAlpha = 1;
  // carámbanos del Rey Hielo
  for (const s of DHX.ishards) { c.save(); c.translate(s.x - cx, s.y - cy); c.rotate(s.a); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; c.drawImage(dhGlow('125,211,252'), -18, -12, 36, 24); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = '#e0f2fe'; c.strokeStyle = '#1e5a8e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -5); c.lineTo(-6, 0); c.lineTo(-10, 5); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  // el Rey Hielo
  const B = DHX.boss; if (B && (B.hp > 0 || (DHX.win && DHX.win.t < 0.15))) { const fly = B.intro > 0 ? 0 : Math.sin(t * 2.4) * 6, x = B.x - cx, y = B.y - cy - 30 + fly;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4); c.drawImage(dhGlow('147,197,253'), x - 70, y - 70, 140, 140); c.restore();
    c.save(); if (B.intro > 0) c.globalAlpha = clamp(1 - (B.intro - 1.8) / 1.4, 0, 1); drawAvatar(charById('reyhielo'), x, y, B.a, { t, scale: 1.9 }); c.restore();
    if (B.fl > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = B.fl * 5; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill(); c.restore(); } }
  if (DHX.win && DHX.win.t < 4 && me) { const W = DHX.win, f = W.t / 4, x = W.x - cx + Math.sin(W.t * 9) * 8, y = W.y - cy - 30 - f * f * 900; c.save(); c.globalAlpha = 1 - f; drawAvatar(charById('reyhielo'), x, y, -Math.PI / 2, { t, scale: 1.5 }); c.restore(); }
  // tú congelado
  if (DHX.frz > 0 && me) dhCube(c, me.x - cx, me.y - cy, 24, Math.min(1, DHX.frz * 3));
  // flecha hacia el hielo que queda
  if (DHX.arrow && me) { const a = Math.atan2(DHX.arrow[1] - me.y, DHX.arrow[0] - me.x), r = 54 + Math.sin(t * 6) * 4; c.save(); c.translate(me.x - cx + Math.cos(a) * r, me.y - cy + Math.sin(a) * r); c.rotate(a); c.fillStyle = '#e0f2fe'; c.strokeStyle = '#0c2236'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.lineTo(-6, -9); c.lineTo(-2, 0); c.lineTo(-6, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  // textos que flotan
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const T of DHX.texts) { const k = T.l / T.L, sc = k > 0.85 ? 1 + (k - 0.85) * 3 : 1; c.globalAlpha = Math.min(1, k * 2.5); c.font = `800 ${Math.round(T.z * sc)}px Segoe UI, sans-serif`; c.strokeStyle = 'rgba(6,16,30,.9)'; c.lineWidth = 4; c.strokeText(T.s, T.x - cx, T.y - cy); c.fillStyle = T.c; c.fillText(T.s, T.x - cx, T.y - cy); }
  c.restore();
}

// ---------------------------------------------------------------- marcador (HUD)
let DH_MINI = null;
function dhMiniCell(c) { if (!DH_MINI) return; const g = DH_MINI.getContext('2d'), i = c.id % DH_GW, j = (c.id / DH_GW) | 0; g.fillStyle = c.castle ? '#e0f2fe' : c.alive ? dhCol(dhMix([200, 235, 252], [70, 130, 200], c.rank)) : '#3f7d34'; g.fillRect(i * 2, j * 2, 2, 2); }
function dhMiniAll() { DH_MINI = DH_MINI || dhCv(DH_GW * 2, DH_GH * 2); for (const c of DH_C) dhMiniCell(c); }
function dhDropIcon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(6, -2, 8, 3, 0, 8); c.bezierCurveTo(-8, 3, -6, -2, 0, -10); c.closePath();
  const g = c.createLinearGradient(-6, -8, 6, 8); g.addColorStop(0, '#e0f6ff'); g.addColorStop(1, '#3b9ee0'); c.fillStyle = g; c.fill(); c.strokeStyle = '#1b4f80'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-2.5, -1, 1.5, 3, 0.4, 0, TAU); c.fill(); c.restore();
}
function dhHudTop() {   // panel de las gotas (arriba a la izquierda); devuelve dónde siguen las barras del personaje
  const c = ctx, hx = 16, hy = 18, pu = DHX.gotPulse;
  panel(hx - 6, hy - 6, 252, 60);
  dhDropIcon(c, hx + 14, hy + 16, 1.25 + pu * 0.35);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = pu > 0 ? `rgb(${224 + pu * 31 | 0},${242 + pu * 13 | 0},255)` : '#e0f2fe'; c.font = `800 ${Math.round(22 + pu * 3)}px Segoe UI, sans-serif`; c.fillText(dhFmt(DHS.gotas), hx + 34, hy + 23);
  c.font = '12.5px Segoe UI, sans-serif'; c.fillStyle = '#94a3b8'; c.fillText(`gotas · +${dhFmt(DHX.rate)}/s`, hx + 34, hy + 43);
  const n = DHS.sec.split('').filter(q => q === '1').length; c.textAlign = 'right'; c.fillStyle = '#fde68a'; c.font = 'bold 12.5px Segoe UI, sans-serif'; c.fillText(`🔎 ${n}/${DH_SEC.length}`, hx + 238, hy + 43);
  c.fillStyle = dhIsFire(P.c) ? '#fdba74' : '#cbd5e1'; c.fillText(`${P.c.name}${dhIsFire(P.c) ? ' 🔥' : ''}`, hx + 238, hy + 20); c.textAlign = 'left';
  return hy + 64;
}
function dhHud() {   // centro y derecha
  const c = ctx, t = DHX.t, cxm = VW / 2;
  c.save(); c.textBaseline = 'alphabetic';
  // progreso o vida del Rey Hielo
  const B = DHX.boss, w = Math.min(440, VW - 620 > 200 ? VW - 620 : Math.max(200, VW - 300)), x = cxm - w / 2, y = 20;
  panel(x - 6, y - 6, w + 12, 44);
  if (B && !DHS.done) { const f = B.intro > 0 ? 1 - B.intro / 3.2 : Math.max(0, B.hp / B.max); bar(x, y + 16, w, 14, f, B.ph === 2 ? '#38bdf8' : B.ph === 1 ? '#7dd3fc' : '#bae6fd'); c.fillStyle = 'rgba(255,255,255,.7)'; for (const m of [0.33, 0.66]) c.fillRect(x + w * m - 1, y + 16, 2, 14);
    c.textAlign = 'center'; c.fillStyle = '#e0f2fe'; c.font = 'bold 13px Segoe UI, sans-serif'; c.fillText(DHX.win ? '¡Derrotado!' : `Rey Hielo · ${dhFmt(Math.max(0, B.hp))}`, cxm, y + 11); }
  else { const p = DHS.done ? 1 : dhProg(); bar(x, y + 16, w, 14, p, '#4ade80'); c.textAlign = 'center'; c.fillStyle = '#e2e8f0'; c.font = 'bold 13px Segoe UI, sans-serif'; c.fillText(DHS.done ? '🌷 ¡Reino derretido!' : `Reino derretido · ${dhPct(p)}`, cxm, y + 11);
    if (!DHS.done) { c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(x + w * DH_END - 1, y + 14, 2, 18); } }
  // combo
  if (DHX.combo >= 3) { const k = clamp(1 - (DHX.t - DHX.comboT) / 1.5, 0, 1), sz = 20 + Math.min(16, DHX.combo / 12); c.textAlign = 'center'; c.globalAlpha = 0.45 + 0.55 * k; c.font = `900 ${Math.round(sz)}px Segoe UI, sans-serif`; c.lineJoin = 'round'; c.strokeStyle = 'rgba(6,16,30,.9)'; c.lineWidth = 5;
    const tx = `×${DHX.combo}`; c.strokeText(tx, cxm, y + 70); c.fillStyle = DHX.combo >= 100 ? '#f472b6' : DHX.combo >= 50 ? '#a78bfa' : DHX.combo >= 25 ? '#7dd3fc' : '#e0f2fe'; c.fillText(tx, cxm, y + 70);
    c.fillStyle = 'rgba(6,14,26,.6)'; c.beginPath(); c.roundRect(cxm - 70, y + 76, 140, 20, 8); c.fill(); c.font = 'bold 11px Segoe UI, sans-serif'; c.fillStyle = '#e2e8f0'; c.fillText(`COMBO · gotas +${Math.round(Math.min(1, DHX.combo / 100) * 100)} %`, cxm, y + 86); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(cxm - 40, y + 90, 80 * k, 3); c.globalAlpha = 1; }
  if (DHX.cmbPop) { const P2 = DHX.cmbPop, f = P2.t / 1.6, s = f < 0.15 ? 0.6 + f / 0.15 * 0.6 : f < 0.25 ? 1.2 - (f - 0.15) * 2 : 1; c.save(); c.globalAlpha = f > 0.75 ? (1 - f) / 0.25 : 1; c.translate(cxm, VH * 0.3); c.scale(s, s); c.rotate(-0.05); c.textAlign = 'center'; c.font = '900 38px Segoe UI, sans-serif'; c.lineJoin = 'round'; c.strokeStyle = '#0b1220'; c.lineWidth = 8; c.strokeText(P2.s, 0, 0); c.fillStyle = P2.c; c.fillText(P2.s, 0, 0); c.font = '800 15px Segoe UI'; c.lineWidth = 4; c.strokeText(`Combo de ${P2.n}`, 0, 24); c.fillStyle = '#fff'; c.fillText(`Combo de ${P2.n}`, 0, 24); c.restore(); }
  // avisos
  DHX.toasts.forEach((T, i) => { const k = T.l / T.L, a = k > 0.9 ? (1 - k) / 0.1 : k < 0.15 ? k / 0.15 : 1, yy = y + 112 + i * 50 - (1 - Math.min(1, (1 - k) / 0.1)) * 10; c.globalAlpha = a; c.font = 'bold 16px Segoe UI, sans-serif'; const tw = Math.max(c.measureText(T.t).width, (c.font = '12.5px Segoe UI, sans-serif', c.measureText(T.sub || '').width)) + 34;
    panel(cxm - tw / 2, yy - 16, tw, 44); c.fillStyle = T.c; c.fillRect(cxm - tw / 2, yy - 16, 4, 44); c.textAlign = 'center'; c.font = 'bold 16px Segoe UI, sans-serif'; c.fillText(T.t, cxm, yy + 3); c.font = '12.5px Segoe UI, sans-serif'; c.fillStyle = '#cbd5e1'; c.fillText(T.sub || '', cxm, yy + 21); c.globalAlpha = 1; });
  // minimapa
  if (DH_MINI) { const mw = MOBILE ? 116 : 160, mh = mw * DHH / DHW, mx = MOBILE ? cxm + w / 2 + 20 : VW - mw - 14, my = 14; panel(mx - 4, my - 4, mw + 8, mh + 8); c.imageSmoothingEnabled = false; c.drawImage(DH_MINI, mx, my, mw, mh); c.imageSmoothingEnabled = true; const sx = mw / DHW, sy = mh / DHH;
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.strokeRect(mx + cam.x * sx, my + cam.y * sy, VW * sx, VH * sy);
    for (const h of DHX.hs) { c.fillStyle = '#4ade80'; c.fillRect(mx + h.x * sx - 1.5, my + h.y * sy - 1.5, 3, 3); }
    for (const p of DHX.peng) { c.fillStyle = '#e9d5ff'; c.fillRect(mx + p.x * sx - 1, my + p.y * sy - 1, 2, 2); }
    if (B && B.hp > 0) { c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(mx + B.x * sx, my + B.y * sy, 4, 0, TAU); c.fill(); }
    c.fillStyle = '#fde047'; c.strokeStyle = '#000'; c.beginPath(); c.arc(mx + me.x * sx, my + me.y * sy, 3.5, 0, TAU); c.fill(); c.stroke(); }
  // controles al empezar (abajo, entre los recuadros de habilidad y munición)
  if (DHX.intro > 0) { const a = Math.min(DHX.intro, clamp(DHX.t / 0.6, 0, 1)), l1 = MOBILE ? 'Joystick: moverte · ⚔ (mantén): atacar' : 'WASD: moverte · Clic: atacar · Clic dcho.: habilidad', l2 = MOBILE ? 'Botones: habilidad, C y ulti · 🛒 tienda' : 'C: 2.ª habilidad · Q: ulti · Esc: pausa';
    c.globalAlpha = a; c.font = 'bold 14px Segoe UI, sans-serif'; const tw = Math.max(c.measureText(l1).width, c.measureText(l2).width) + 36, yy = MOBILE ? 104 : VH - 82; panel(cxm - tw / 2, yy, tw, 62); c.textAlign = 'center'; c.fillStyle = '#e0f2fe'; c.fillText(l1, cxm, yy + 22); c.fillText(l2, cxm, yy + 42); c.font = '11.5px Segoe UI, sans-serif'; c.fillStyle = '#94a3b8'; c.fillText('Rompe el hielo y busca lo que esconde', cxm, yy + 57); c.globalAlpha = 1; }
  if (DHX.frz > 0) { c.textAlign = 'center'; c.font = '900 22px Segoe UI, sans-serif'; c.lineWidth = 5; c.strokeStyle = '#0b1220'; c.lineJoin = 'round'; const s = 1 + Math.sin(t * 18) * 0.04; c.save(); c.translate(cxm, VH * 0.62); c.scale(s, s); c.strokeText('¡Pulsa para romper el hielo!', 0, 0); c.fillStyle = '#bae6fd'; c.fillText('¡Pulsa para romper el hielo!', 0, 0); c.restore(); }
  // gotas que vuelan al marcador
  const gx = 30, gy = 34;
  for (const D of DHX.drops) { if (D.t < 0) continue; const f = D.t / D.T, e = f * f * (3 - 2 * f), mx2 = (D.x0 + gx) / 2 + D.bx, my2 = Math.min(D.y0, gy) + D.by, px = (1 - e) * (1 - e) * D.x0 + 2 * (1 - e) * e * mx2 + e * e * gx, py = (1 - e) * (1 - e) * D.y0 + 2 * (1 - e) * e * my2 + e * e * gy;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6; c.drawImage(dhGlow('125,211,252'), px - 12, py - 12, 24, 24); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; dhDropIcon(c, px, py, 0.7 + (1 - f) * 0.3); }
  c.restore(); c.textAlign = 'left';
}

// ---------------------------------------------------------------- entrar, jugar y salir
function dhPanelW() { return DHX.on && !MOBILE && $('dhShop') && $('dhShop').classList.contains('show') ? $('dhShop').offsetWidth || 330 : 0; }
function dhApplyUps(Q) { Q.rateMult *= 1 + 0.07 * dhUp('rapidez'); const L = dhUp('recarga'); Q.cdMult *= Math.pow(0.94, L); Q.ultMult *= 1 + 0.06 * L; Q.evoSec = true; Q.secCd = 0; }
function dhClearFx() { for (const k of ['parts', 'shards', 'flashes', 'drops', 'texts', 'rings', 'toasts', 'bolts', 'beams', 'shots', 'mobs', 'revs', 'ishards', 'spk']) DHX[k].length = 0; DHX.hits.clear(); DHX.act.clear(); }
function dhRun() {   // partida del motor dentro del Reino Helado (como newGame, pero sin tocar tu personaje de la base)
  const ch = dhChar(); DHS.char = ch.id;
  lobbyPanel = null; lobbyAnim = null; curBiome = 'helado'; curEra = 'oficina'; setWorldSize();
  for (const c of DH_C) c.e = null; DHX.act.clear();
  let [px, py] = dhNearFree(DHS.px || DH_START.x, DHS.py || DH_START.y - 30, 18);
  P = me = makePlayer(ch, px, py); P.autoAim = autoAimOn; initPlayerExtras(P); players = [P];
  enemies = []; bullets = new OA(); ebullets = []; gems = []; items = []; particles = []; texts = []; bolts = []; rings = []; hazards = [];
  slashes = new OA(); timers = new OA(); zones = new OA(); walls = new OA(); markers = new OA(); allies = new OA(); decals = []; minions = new OA(); motes = []; ghosts = new OA(); genProps();
  stats = { kills: 0, damage: 0, crits: 0, bolts: 0, items: 0, shots: 0, maxHit: 0, reloads: 0, bosses: 0, abilities: 0, ults: 0, perfects: 0 };
  game = { t: 0, wave: 1, phase: 'hielo', phaseT: 1e9, spawnT: 1e9, itemT: 1e9, banner: 0, bannerText: '', bannerSub: '', shake: 0, flash: 0, deathT: 0, arena: null, bossCount: 0, boss: null,
           stamp: performance.now(), beatFlash: 0, lobby: false, inspect: false, mode: 'hielo', eventT: 1e9 };
  asP(P, () => dhApplyUps(P));
  keys.clear(); tappedKeys.clear(); mouse.down = false; mouse.tap = 0; mouse.strumTap = false;
  if (DHX.bossE) { DHX.bossE.dead = true; DHX.bossE._dhOff = 1; }
  updateCam(); showOverlay(null); state = 'playing'; DHX.syncT = 0;
  for (const p of DHX.peng) { p.x = px + rand(-20, 20); p.y = py + 30; }
}
function dhOpen() {
  if (net.role) { addText(me.x, me.y - 40, 'El Reino Helado solo se juega sin conexión', '#94a3b8', 14, true, 1.4); return; }
  dhLoad(); dhBuild(); dhChunkReset(); dhMiniAll(); dhClearFx();
  DHX.on = true; DHX.t = 0; DHX.frz = 0; DHX.atk = false; DHX.combo = 0; DHX.rate = 0; DHX.acc = 0; DHX.hacc = 0; DHX.accT = 0; DHX.boss = null; DHX.bossE = null; DHX.win = null; DHX.pageQ = null; DHX.cmbPop = null;
  DHX.intro = DHS.total < 2000 ? 1 : 0; DHX.hs = []; DHX.peng = [];
  DH_SEC.forEach((s, k) => { if (s.type === 'peng' && dhFound(k)) DHX.peng.push({ x: 0, y: 0, a: 0, hop: Math.random() * 6, k }); });
  document.body.classList.add('dh-on'); $('dhShop').classList.add('show'); resize();
  dhRun(); dhShopBuild(); dhSyncHelpers(true);
  // lo que han juntado los ayudantes mientras no estabas (como mucho 8 h, a medio ritmo)
  const away = (Date.now() - (DHS.last || Date.now())) / 1000;
  if (!DHS.done && !DHS.boss && away > 60 && DHS.hrate > 0) { const s = Math.min(away, 8 * 3600), got = DHS.hrate * s * 0.5; DHS.gotas += got; DHS.total += got;
    dhCard('❄ Mientras no estabas…', `Tus ayudantes han seguido rompiendo hielo durante ${dhTime(s)}.<br><b class="dh-big">+${dhFmt(got)}</b> gotas`, [['¡Bien!', dhCardClose, 'primary']]); }
  if (DHS.boss === 1 && !DHS.done) dhBossStart(true);
  if (DHS.done) dhEndCard();
  sfx('pickup');
}
function dhLeave() {
  dhSave(); dhCardClose(); DHX.on = false; DHX.atk = false; for (const c of DH_C) c.e = null; DHX.act.clear(); DHX.hs = []; dhClearFx();
  document.body.classList.remove('dh-on', 'dh-drawer', 'dh-mob'); $('dhShop').classList.remove('show'); resize(); cv.style.cursor = '';
  goMenu();
}
function dhReset() {
  const ch = DHS.char; DHS = dhNew(); DHS.char = ch; store('asedio_hielo', JSON.stringify(DHS)); dhCardClose();
  DHX.built = false; DH_TILES = []; DHX.hs = []; DHX.peng = []; DHX.boss = null; DHX.bossE = null; DHX.win = null; dhClearFx();
  dhBuild(); dhChunkReset(); dhMiniAll(); DHX.intro = 1; DHX.t = 0; dhRun(); dhShopBuild(); dhSave(); dhSnd('freeze');
}
function dhCard(title, html, btns, cls) {
  const c = $('dhCard'); c.innerHTML = `<div class="dh-cardin${cls ? ' ' + cls : ''}"><h3>${title}</h3><div class="dh-p">${html}</div><div class="dh-btns"></div></div>`; const b = c.querySelector('.dh-btns');
  for (const [txt, fn, cl] of btns) { const e = document.createElement('button'); e.className = 'btn' + (cl ? ' ' + cl : ''); e.textContent = txt; e.addEventListener('click', fn); b.appendChild(e); }
  c.classList.add('show'); mouse.down = false; keys.clear(); DHX.atk = false; if (state === 'playing') state = 'dhpause';
}
function dhCardClose() { const c = $('dhCard'); if (c) c.classList.remove('show'); if (DHX.on && state === 'dhpause') { state = 'playing'; keys.clear(); mouse.down = false; } }
function dhCardOpen() { const c = $('dhCard'); return !!(c && c.classList.contains('show')); }
function dhPause() {
  const n = DHS.sec.split('').filter(q => q === '1').length;
  const list = Object.keys(DH_SECN).map(k => { const tot = DH_SEC.filter(s => s.type === k).length, got = DH_SEC.filter((s, i) => s.type === k && dhFound(i)).length; return `<span class="dh-sec${got === tot ? ' all' : ''}">${DH_SECN[k]} <b>${got}/${tot}</b></span>`; }).join('');
  dhCard('❄ Reino Helado · pausa', `Derretido: <b>${dhPct(DHS.done ? 1 : dhProg())}</b> · Jugado: <b>${dhTime(DHS.play)}</b> · Mejor combo: <b>×${DHS.best || 0}</b><div class="dh-secs">🔎 Secretos ${n}/${DH_SEC.length}${list}</div>`,
    [['Seguir', dhCardClose, 'primary'], ['Cambiar de personaje', dhCharPick], ['Volver a la base', dhLeave]]);
}
function dhEndCard() {
  dhCard('🌷 ¡Has derretido el Reino Helado!', `Del glaciar no queda ni un cubito y el Rey Hielo ha vuelto corriendo a su montaña.<br>Tiempo: <b>${dhTime(DHS.play)}</b> · Golpes: <b>${DHS.hits.toLocaleString('es-ES')}</b> · Gotas: <b>${dhFmt(DHS.total)}</b> · Secretos: <b>${DHS.sec.split('').filter(q => q === '1').length}/${DH_SEC.length}</b>`,
    [['Seguir paseando', dhCardClose], ['Volver a la base', dhLeave, 'primary'], ['Empezar de nuevo', () => dhCard('¿Volver a congelarlo todo?', 'Se borra el progreso de este modo (no toca tus monedas ni tus personajes).', [['No', dhEndCard], ['Sí, otra vez', dhReset, 'primary']])]]);
}

// ---------------------------------------------------------------- tienda (HTML)
const DH_DROP_SVG = '<svg class="dh-drop" viewBox="-9 -11 18 21"><defs><linearGradient id="dhdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f6ff"/><stop offset="1" stop-color="#3b9ee0"/></linearGradient></defs><path d="M0 -10 C6 -2 8 3 0 8 C-8 3 -6 -2 0 -10Z" fill="url(#dhdg)" stroke="#1b4f80" stroke-width="1.5"/></svg>';
function dhSet(el, k, v) { if (el['_' + k] !== v) { el['_' + k] = v; el[k] = v; } }
function dhItem(parent, onClick) {
  const b = document.createElement('button'); dhSet(b, 'className', 'dh-it');
  b.innerHTML = `<canvas width="88" height="88"></canvas><div class="dh-tx"><b></b><small></small></div><div class="dh-pr"><span class="dh-lv"></span><span class="dh-c"></span></div>`;
  b.addEventListener('click', onClick); parent.appendChild(b); const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); return [b, g];
}
function dhAvatarIcon(g, c, x, y, s) { withCtx(g, () => drawAvatar(c, x, y, 0.6, { t: 1.3, scale: (c.id === 'kaiju' ? 0.42 : 0.82) * (s || 1), noShadow: true })); }
function dhUpIcon(g, id, x, y) {   // iconos de las mejoras
  g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#bfe6fb'; g.beginPath(); g.moveTo(-13, -4); g.lineTo(-3, -13); g.lineTo(12, -8); g.lineTo(13, 8); g.lineTo(2, 14); g.lineTo(-12, 9); g.closePath(); g.fill(); g.strokeStyle = '#2b6aa0'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-13, -4); g.lineTo(-3, -13); g.lineTo(0, -4); g.closePath(); g.fill();
  if (id === 'fuerza') { g.strokeStyle = '#1e3a5f'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-2, -12); g.lineTo(1, -3); g.lineTo(-4, 3); g.lineTo(0, 13); g.moveTo(1, -3); g.lineTo(9, 1); g.stroke();
    g.rotate(-0.7); g.fillStyle = '#7c4a1e'; g.fillRect(-2, -2, 4, 18); g.fillStyle = '#94a3b8'; g.beginPath(); g.roundRect(-9, -9, 18, 9, 2); g.fill(); g.strokeStyle = '#334155'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-7, -8, 14, 2.5); }
  else if (id === 'rapidez') { g.fillStyle = '#fde047'; g.strokeStyle = '#92400e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(3, -15); g.lineTo(-7, 2); g.lineTo(0, 2); g.lineTo(-4, 15); g.lineTo(8, -3); g.lineTo(1, -3); g.closePath(); g.fill(); g.stroke(); }
  else { g.strokeStyle = '#1e3a5f'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 9, -1.2, 3.6); g.stroke(); g.strokeStyle = '#a78bfa'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#a78bfa'; g.strokeStyle = '#1e3a5f'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(3, -12); g.lineTo(9, -7); g.lineTo(1, -5); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function dhShopBuild() {
  const C = $('dhChar'), U = $('dhUps'), H = $('dhHelpers'); C.innerHTML = ''; U.innerHTML = ''; H.innerHTML = '';
  { const [b, g] = dhItem(C, dhCharPick); b.classList.add('dh-me'); dhAvatarIcon(g, dhChar(), 22, 23); }
  DH_UPS.forEach((u, i) => { const [b, g] = dhItem(U, () => dhBuyUp(i)); b.dataset.i = i; dhUpIcon(g, u.id, 22, 22); });
  DH_HELP.forEach((h, i) => { const [b, g] = dhItem(H, () => dhHire(i)); b.dataset.i = i; dhAvatarIcon(g, charById(h.id), 22, 23); });
  for (const q of document.querySelectorAll('#dhQty button')) q.classList.toggle('on', String(DHX.qty) === q.dataset.q);
  dhShopUpdate();
}
function dhUpText(u) {
  const L = dhUp(u.id);
  if (u.id === 'fuerza') return `Rompes ×1,5 · ahora ×${dhFmt(dhStr())}`;
  if (u.id === 'rapidez') return `Atacas más rápido · +${L * 7} %`;
  return `Habilidades y ulti antes · −${Math.round((1 - Math.pow(0.94, L)) * 100)} %`;
}
function dhShopUpdate() {
  if (!DHS || !$('dhChar').firstChild) return; const G = DHS.gotas, c = dhChar(), fire = dhIsFire(c);
  dhSet($('dhGotas'), 'innerHTML', `${DH_DROP_SVG} <b>${dhFmt(G)}</b>`);
  { const b = $('dhChar').firstChild; dhSet(b.querySelector('b'), 'innerHTML', `${c.name}${fire ? ' <span class="dh-fire">🔥 ×2</span>' : ''}`); dhSet(b.querySelector('small'), 'textContent', 'Todo su kit: ataque, habilidad, C y ulti'); dhSet(b.querySelector('.dh-c'), 'innerHTML', '<i class="dh-chg">Cambiar</i>'); }
  for (const b of $('dhUps').children) { const i = +b.dataset.i, u = DH_UPS[i], L = dhUp(u.id), mx = L >= u.max, cost = dhUpCost(u), can = !mx && G >= cost;
    dhSet(b, 'className', 'dh-it' + (L ? ' own' : '') + (can ? ' can' : '') + (mx ? ' old' : ''));
    dhSet(b.querySelector('b'), 'textContent', u.name); dhSet(b.querySelector('small'), 'textContent', dhUpText(u));
    dhSet(b.querySelector('.dh-lv'), 'textContent', L ? `Nv. ${L}` : ''); dhSet(b.querySelector('.dh-c'), 'innerHTML', mx ? 'Máx.' : `${DH_DROP_SVG}${dhFmt(cost)}`); }
  for (const b of $('dhHelpers').children) { const i = +b.dataset.i, h = DH_HELP[i], hc = charById(h.id), have = isUnlocked(h.id), n = dhLv(i);
    const seen = n > 0 || DHS.total >= h.c * 0.25 || i === 0, q = DHX.qty === 'max' ? Math.max(1, dhMaxBuy(i)) : DHX.qty, cost = dhHelpCost(i, q), can = have && seen && G >= cost;
    const prevSeen = i === 0 || dhLv(i - 1) > 0 || DHS.total >= DH_HELP[i - 1].c * 0.25; dhSet(b.style, 'display', !seen && !prevSeen ? 'none' : '');
    dhSet(b, 'className', 'dh-it' + (!seen ? ' lock' : '') + (seen && !have ? ' nochar' : '') + (n ? ' own' : '') + (can ? ' can' : ''));
    dhSet(b.querySelector('b'), 'textContent', seen ? hc.name : '???');
    const nx = DH_MILES.find(m => m > n);
    dhSet(b.querySelector('small'), 'textContent', !seen ? 'Sigue derritiendo para descubrirlo' : !have ? 'Consíguelo en el gachapón' : n ? `${h.how} · ${dhFmt(dhHelpPow(i))}/s${nx ? ` · ×2 al nivel ${nx}` : ''}` : `${h.how} · rompe hielo solo`);
    dhSet(b.querySelector('.dh-lv'), 'textContent', n ? `Nv. ${n}` : '');
    dhSet(b.querySelector('.dh-c'), 'innerHTML', seen && have ? `${q > 1 ? `<i>×${q}</i> ` : ''}${DH_DROP_SVG}${dhFmt(cost)}` : seen ? '🔒' : ''); }
  $('dhDone').style.display = DHS.done ? '' : 'none';
}
function dhBuyUp(i) {
  if (DHS.done) return; const u = DH_UPS[i], L0 = dhUp(u.id); if (L0 >= u.max) return; const c = dhUpCost(u); if (DHS.gotas < c) return dhNoMoney();
  DHS.gotas -= c; DHS.up[u.id] = L0 + 1; dhSnd('buy');
  if (me) { if (u.id === 'rapidez') me.rateMult *= (1 + 0.07 * (L0 + 1)) / (1 + 0.07 * L0); if (u.id === 'recarga') { me.cdMult *= 0.94; me.ultMult *= (1 + 0.06 * (L0 + 1)) / (1 + 0.06 * L0); }
    const col = u.id === 'fuerza' ? '#fca5a5' : u.id === 'rapidez' ? '#fde68a' : '#c4b5fd'; dhRing(me.x, me.y, 14, 80, 0.5, col, 4); dhText(me.x, me.y - 48, `${u.name} ${dhUp(u.id)}`, col, 17, 1.2); for (let k = 0; k < 6; k++) dhSpark(me.x + rand(-30, 30), me.y + rand(-30, 30), 0.6); }
  dhShopUpdate(); dhSave();
}
function dhHire(i) {
  if (DHS.done) return; const h = DH_HELP[i];
  if (!isUnlocked(h.id)) { dhToast('Todavía no tienes a ' + charById(h.id).name, 'Sale en el gachapón de la base', '#f472b6'); return; }
  const q = DHX.qty === 'max' ? dhMaxBuy(i) : DHX.qty; if (q < 1) return dhNoMoney(); const c = dhHelpCost(i, q); if (DHS.gotas < c) return dhNoMoney();
  const n0 = dhLv(i); DHS.gotas -= c; DHS.lv[h.id] = n0 + q;
  if (!n0) { dhToast(`¡${charById(h.id).name} se une!`, h.how, '#4ade80'); dhSnd('hire'); } else dhSnd('buy');
  const m = DH_MILES.find(k => n0 < k && n0 + q >= k); if (m) dhToast(`${charById(h.id).name} · nivel ${m}`, '¡Rompe el doble!', '#fde68a');
  dhSyncHelpers(false); const H = DHX.hs.find(q2 => q2.i === i); if (H) { H.pop = 1; dhRing(H.x, H.y, 10, 60, 0.5, '#4ade80', 3); }
  dhShopUpdate(); dhSave();
}
function dhCharPick() {   // elegir personaje: los que tienes
  const own = CHARS.filter(c => isUnlocked(c.id)), cur = dhChar().id;
  dhCard('¿Con quién rompes el hielo?', `<div class="dh-pick-l">Juegas con todo su kit: ataque, habilidad (clic derecho), C y ulti (Q). 🔥 Los de fuego rompen el doble.</div><div class="dh-grid"></div>`, [['Cerrar', dhCardClose]], 'dh-wide');
  const G = $('dhCard').querySelector('.dh-grid');
  for (const c of own) { const b = document.createElement('button'); b.className = 'dh-pk' + (c.id === cur ? ' on' : ''); b.title = c.name;
    b.innerHTML = `<canvas width="96" height="96"></canvas><span>${c.name}</span><i>${dhIsFire(c) ? '🔥' : ''}</i>`;
    b.addEventListener('click', () => { DHS.char = c.id; dhCardClose(); if (me) { DHS.px = me.x; DHS.py = me.y; } dhRun(); dhShopBuild(); dhSave(); dhRing(me.x, me.y, 10, 90, 0.6, c.color, 5); dhSteam(me.x, me.y, 4);
      dhToast(`¡Ahora juegas con ${c.name}!`, dhIsFire(c) ? '🔥 Fuego: rompe el doble' : 'Prueba todas sus habilidades contra el hielo', dhIsFire(c) ? '#fdba74' : '#7dd3fc'); dhSnd('hire'); });
    G.appendChild(b); const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); dhAvatarIcon(g, c, 24, 25, 1.05); }
}
function dhNoMoney() { dhSnd('crack'); const e = $('dhGotas'); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); }
{ const q = $('dhQty'); if (q) q.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; DHX.qty = b.dataset.q === 'max' ? 'max' : +b.dataset.q; for (const x of q.children) x.classList.toggle('on', x === b); dhShopUpdate(); }); }
{ const b = $('dhBack'); if (b) b.addEventListener('click', dhLeave); }
function dhStationDraw(x, y, t) {
  if (!DH_CASTLE_SPR) { DH_CASTLE_SPR = dhCv(340, 240); dhCastleDraw(DH_CASTLE_SPR.getContext('2d'), 170, 120); }
  const c = ctx; c.save();
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(x - 66, y - 40, 140, 96, 16); c.fill();
  const g = c.createLinearGradient(x - 70, y - 50, x + 70, y + 50); g.addColorStop(0, '#e9f7ff'); g.addColorStop(0.5, '#a7dcf6'); g.addColorStop(1, '#5fa8d8'); c.fillStyle = g; c.beginPath(); c.roundRect(x - 72, y - 48, 144, 96, 16); c.fill(); c.strokeStyle = '#2b5f93'; c.lineWidth = 3; c.stroke();
  c.globalAlpha = 0.55; c.drawImage(DH_CASTLE_SPR, x - 62, y - 44, 124, 88); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 62, y - 30); c.lineTo(x - 50, y - 40); c.stroke();
  c.strokeStyle = 'rgba(40,100,160,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 30, y + 48); c.lineTo(x + 22, y + 26); c.lineTo(x + 34, y + 12); c.stroke();
  if (DH_STP === null) { try { const s = JSON.parse(store('asedio_hielo') || 'null'); DH_STP = s && s.v === 3 ? (s.done ? 1 : s.pct || 0) : 0; } catch (e) { DH_STP = 0; } }
  const p = DHS ? (DHS.done ? 1 : DHS.pct || 0) : DH_STP;
  // un martillo que pica el bloque una y otra vez, con trocitos de hielo
  const sw = Math.max(0, Math.sin(t * 3.2)), hit = Math.sin(t * 3.2) < 0 ? 0 : 1;
  c.save(); c.translate(x + 40, y - 30); c.rotate(-0.35 - sw * 0.7); c.translate(0, -22);
  c.fillStyle = '#6b3f1d'; c.beginPath(); c.roundRect(-2.5, -4, 5, 30, 2); c.fill(); c.strokeStyle = '#3b2210'; c.lineWidth = 1.5; c.stroke();
  const hg = c.createLinearGradient(-14, -14, 14, -2); hg.addColorStop(0, '#e2e8f0'); hg.addColorStop(1, '#64748b'); c.fillStyle = hg; c.beginPath(); c.roundRect(-14, -14, 28, 12, 3); c.fill(); c.strokeStyle = '#1e293b'; c.lineWidth = 2; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-11, -12, 22, 3); c.restore();
  if (sw < 0.08 && hit) for (let k = 0; k < 4; k++) { const a = -1.6 + k * 0.5 + Math.sin(t * 7 + k) * 0.2, f = (t * 3.2 / Math.PI) % 1; c.fillStyle = k % 2 ? '#f0f9ff' : '#9fd3f2'; c.fillRect(x + 22 + Math.cos(a) * 14 * (1 + f), y - 28 + Math.sin(a) * 14 * (1 + f), 4, 3); }
  c.restore();
  return p;
}


// ---------------------------------------------------------------- teclas propias del modo (antes que las del juego)
function dhMash() { if (DHX.frz <= 0 || !me) return; DHX.frz -= 0.3; dhChips(me.x, me.y, 3, undefined, 120); dhSnd('tink', 0.9); game.shake = Math.max(game.shake || 0, 2); if (DHX.frz <= 0) { DHX.frz = 0; dhIceBreakFx(me.x, me.y); } }
window.addEventListener('keydown', e => {
  if (!DHX.on) return;
  if (e.code === 'DhAtk') { DHX.atk = true; dhMash(); e.stopImmediatePropagation(); return; }
  if (e.code === 'DhShop') { document.body.classList.toggle('dh-drawer'); e.stopImmediatePropagation(); return; }
  if (e.code === 'DhMenu' || e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (dhCardOpen()) { if (!DHS.done || DHX.win) dhCardClose(); } else if (document.body.classList.contains('dh-drawer')) document.body.classList.remove('dh-drawer'); else dhPause(); return; }
  if (dhCardOpen()) { e.stopImmediatePropagation(); return; }
  if (e.code === 'KeyE' || e.code === 'KeyV' || e.code === 'KeyG' || e.code === 'Tab') { e.stopImmediatePropagation(); e.preventDefault(); return; }   // sin base, mejoras de nivel ni fusión
  if (DHX.frz > 0 && !e.repeat) dhMash();
}, true);
window.addEventListener('keyup', e => { if (!DHX.on) return; if (e.code === 'DhAtk') { DHX.atk = false; e.stopImmediatePropagation(); } else if (e.code === 'DhShop' || e.code === 'DhMenu') e.stopImmediatePropagation(); }, true);
window.addEventListener('mousedown', e => { if (DHX.on && DHX.frz > 0 && e.target === cv) dhMash(); }, true);
window.addEventListener('pagehide', () => { if (DHX.on) dhSave(); });
document.addEventListener('visibilitychange', () => { if (DHX.on && document.hidden) dhSave(); });

// bot de prueba (__asedio.dh.X.bot = 1): va al hielo más cercano, ataca, usa habilidades y compra lo más barato
function dhBotTick(dt) {
  const Q = me; if (!Q) return; if (dhCardOpen()) dhCardClose(); keys.clear(); DHX.frz = 0;
  const B = DHX.boss; let tx, ty;
  if (B && B.hp > 0 && B.intro <= 0) { tx = B.x; ty = B.y - 30; } else { DHX.botLook = (DHX.botLook || 0) - dt; let c = DHX.botC; if (!c || !c.alive || DHX.botLook <= 0) { DHX.botLook = 1.5; c = DHX.botC = dhBestIce(Q.x, Q.y, 900, 117 * dhStr() * 1.5, 150) || dhNearIce(Q.x, Q.y, 2600); } if (!c) { mouse.down = false; return; } tx = c.x; ty = c.y; }
  const d = Math.hypot(tx - Q.x, ty - Q.y), reach = dhMelee(Q.c) ? 30 : 160;
  // si no avanza, el hielo de delante le corta el paso: a por ese
  if (!(B && B.hp > 0) && d > reach) { const mv = Math.hypot(Q.x - (DHX.botX || 0), Q.y - (DHX.botY || 0)); DHX.botS = mv < 1 ? (DHX.botS || 0) + dt : 0; if (DHX.botS > 0.8) { DHX.botS = 0; const c = dhNearIce(Q.x, Q.y, 160, q => ((q.x - Q.x) * (tx - Q.x) + (q.y - Q.y) * (ty - Q.y)) < 0) || dhNearIce(Q.x, Q.y, 160); if (c) { DHX.botC = c; DHX.botLook = 4; } } }
  DHX.botX = Q.x; DHX.botY = Q.y;
  mouse.x = mouse.rx = tx - cam.x; mouse.y = mouse.ry = ty - cam.y; mouse.down = d < reach + 160;
  if (d > reach) { if (tx < Q.x - 6) keys.add('KeyA'); if (tx > Q.x + 6) keys.add('KeyD'); if (ty < Q.y - 6) keys.add('KeyW'); if (ty > Q.y + 6) keys.add('KeyS'); }
  DHX.botT = (DHX.botT || 0) - dt;
  if (DHX.botT <= 0) { DHX.botT = 1;
    if (d < 260) for (const code of ['Space', 'KeyC']) { window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); }
    if (Q.ult >= 1 && d < 300) { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyQ', key: 'q' })); }
    for (let k = 0; k < 40; k++) { const opts = [];
      DH_UPS.forEach((u, i) => { if (dhUp(u.id) < u.max) opts.push([dhUpCost(u) * (u.id === 'fuerza' ? 1 : 1.5), () => dhBuyUp(i)]); });
      DH_HELP.forEach((h, i) => { if (isUnlocked(h.id) && (dhLv(i) > 0 || DHS.total >= h.c * 0.25 || i === 0)) opts.push([dhHelpCost(i, 1), () => { const q0 = DHX.qty; DHX.qty = 1; dhHire(i); DHX.qty = q0; }]); });
      opts.sort((a, b) => a[0] - b[0]); if (!opts.length || opts[0][0] > DHS.gotas) break; opts[0][1](); }
  }
}
