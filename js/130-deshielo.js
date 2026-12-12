'use strict';
// =============================================================== modo incremental «Derretir el Reino Helado» (prefijo dh)
// El Rey Hielo ha congelado todo su reino: un glaciar cubre el mapa. Juegas con TU personaje (eliges entre los que tienes):
// los de cuerpo a cuerpo rompen el hielo a golpes, los de distancia a disparos y los de fuego rompen el doble. Cada trozo
// roto da gotas; con ellas mejoras Fuerza, Área y Rapidez y contratas ayudantes (personajes del gachapón) que rompen solos.
// El hielo es más gordo cuanto más lejos del principio y alrededor del castillo. Al derretirlo casi todo sale el Rey Hielo.
// Escena aparte: mientras está abierta, frame() solo llama a dhFrame. Se guarda en asedio_hielo (con la rejilla del hielo).
const DHW = 1400, DHH = 1000;          // tamaño del mundo del modo
const DH_MW = 700, DH_MH = 500;        // rejilla del hielo (1 celda = 2×2 px del mundo)
const DH_CASTLE = { x: 700, y: 430 }, DH_START = { x: 700, y: 925 };
const DH_E = 6;                        // el hielo más gordo aguanta 10^DH_E golpes de fuerza 1 (el del principio, 1)
const DH_END = 0.995;                  // con este tanto derretido sale el Rey Hielo (lo poco que queda se deshace solo)
// personajes de fuego: rompen el doble
const DH_FIRE = new Set(['escopetera', 'mago', 'cadena', 'demonio', 'saltarin', 'kai', 'lich', 'bakugo', 'kaiju', 'furia', 'aura', 'paragon']);
const DH_UPS = [
  { id: 'fuerza', name: 'Fuerza', c0: 11000, r: 1.58, max: 80 },
  { id: 'area', name: 'Área', c0: 28000, r: 3.2, max: 12 },
  { id: 'rapidez', name: 'Rapidez', c0: 34000, r: 3.2, max: 12 },
];
// ayudantes: solo se contratan si tienes el personaje (gachapón). Cada nivel suma su golpe (g); a los niveles 10, 25, 50… lo duplica
const DH_HELP = [
  { id: 'escopetera', c: 3000, how: 'Aliento de dragón', fx: 'cone' },
  { id: 'mago', c: 3e4, how: 'Bolas de fuego', fx: 'ball' },
  { id: 'kai', c: 2.4e5, how: 'Spinjitzu de fuego', fx: 'spin' },
  { id: 'demonio', c: 1.6e6, how: 'Círculo infernal', fx: 'rune' },
  { id: 'bakugo', c: 1e7, how: 'Explosiones', fx: 'boom' },
  { id: 'lich', c: 6e7, how: 'Fuego verde', fx: 'green' },
  { id: 'vegeta', c: 3.2e8, how: 'Final Flash', fx: 'beam' },
  { id: 'kaiju', c: 1.6e9, how: 'Rayo atómico', fx: 'atomic' },
];
for (const h of DH_HELP) h.g = h.c / 34000;   // cada nivel se paga en unos 35 s de lo que rompe
// px² de hielo que barre cada efecto por segundo (para que todos rindan lo que dice su nivel)
const DH_FXA = { cone: 10240, ball: 3300, spin: 12566, rune: 3570, boom: 4790, green: 4247, beam: 28900, atomic: 46000 };
const DH_MILES = [10, 25, 50, 100, 150, 200];
const DH_MOBS = [['zombi', 140, 560, 0.4], ['tanque', 560, 760, -0.3], ['corredor', 990, 690, 1.2], ['babosa', 380, 420, -0.8], ['escupidor', 1250, 560, 0.2],
  ['golem', 160, 150, 0.9], ['blindado', 880, 820, 2.2], ['zombi', 1260, 860, -2.5], ['saltador', 470, 120, 1.7], ['arquero', 1030, 150, -1.2],
  ['nigromante', 1290, 120, 0.5], ['corredor', 60, 900, 2.6], ['chaman', 820, 260, -0.4], ['tanque', 1100, 440, 3.0], ['kamikaze', 300, 940, 0.8], ['zombi', 580, 300, 1.1]];

let DHS = null;   // partida guardada
const DHX = { on: false, built: false, t: 0, k: 1, ax: 0, ay: 0, aw: 0, ah: 0, cx: 0, cy: 0, mx: -1, my: -1, over: false, mdown: false, keys: new Set(), joy: null,
  parts: [], texts: [], rings: [], cracks: [], beams: [], shots: [], runes: [], toasts: [], mobs: [], hs: [], dl: [], bul: [], sl: [], shards: [], spk: [],
  pl: null, dirty: null, maskT: 0, saveT: 0, shake: 0, flash: 0, qty: 1, boss: null, win: null, intro: 1, sndT: 0, shotT: 0, shopT: 0,
  acc: 0, accT: 0, rate: 0, gotT: 0, gotA: 0, gotX: 0, gotY: 0, hardT: 0, arrT: 0, arrow: null, aimT: 0, aimP: null, bot: null };

// ---------------------------------------------------------------- guardado y cuentas
function dhNew() { return { v: 2, gotas: 0, total: 0, char: '', up: {}, lv: {}, freed: 0, hits: 0, play: 0, last: Date.now(), boss: 0, bossHp: 0, bossMax: 0, done: 0, pct: 0, hrate: 0, grid: '', px: DH_START.x, py: DH_START.y - 20 }; }
function dhLoad() { try { const s = JSON.parse(store('asedio_hielo') || 'null'); DHS = s && s.v === 2 ? Object.assign(dhNew(), s) : dhNew(); } catch (e) { DHS = dhNew(); } }
function dhSave() {
  if (!DHS) return; DHS.last = Date.now(); if (DH_HP) DHS.grid = dhGridEnc(); if (DHX.pl) { DHS.px = Math.round(DHX.pl.x); DHS.py = Math.round(DHX.pl.y); }
  DHS.pct = DHS.done ? 1 : dhProg(); store('asedio_hielo', JSON.stringify(DHS));
}
function dhMult(n) { let m = 1; for (const k of DH_MILES) if (n >= k) m *= 2; return m; }
function dhLv(i) { return DHS.lv[DH_HELP[i].id] || 0; }
function dhUp(id) { return DHS.up[id] || 0; }
function dhChar() { const id = DHS.char && isUnlocked(DHS.char) ? DHS.char : (me && me.c && isUnlocked(me.c.id) ? me.c.id : 'recluta'); return charById(id); }
function dhMelee(c) { return c.kind === 'melee' || c.kind === 'spin' || c.kind === 'strum'; }
function dhIsFire(c) { return DH_FIRE.has(c.id); }
function dhStrBase() { return Math.pow(1.5, dhUp('fuerza')); }
function dhStr() { return dhStrBase() * (dhIsFire(dhChar()) ? 2 : 1); }
function dhArea() { return 1 + 0.09 * dhUp('area'); }
function dhRate() { return 1 + 0.08 * dhUp('rapidez'); }
function dhUpCost(u) { return u.c0 * Math.pow(u.r, dhUp(u.id)); }
function dhHelpPow(i) { const n = dhLv(i); return DH_HELP[i].g * n * dhMult(n); }
function dhHelpCost(i, n) { const r = 1.15, c0 = DH_HELP[i].c * Math.pow(r, dhLv(i)); return c0 * (Math.pow(r, n) - 1) / (r - 1); }
function dhMaxBuy(i) { let n = 0; while (n < 500 && dhHelpCost(i, n + 1) <= DHS.gotas) n++; return n; }
let DH_LEFT = 0, DH_TOT = 1;
function dhProg() { return DH_HP ? 1 - DH_LEFT / DH_TOT : DHS.pct || 0; }
function dhFmt(n) {
  if (!isFinite(n)) n = 0;
  if (n < 1000) return (n < 10 && n % 1 > 0.05 ? n.toFixed(1) : Math.floor(n).toString()).replace('.', ',');
  for (const [v, s] of [[1e15, ' mil B'], [1e12, ' B'], [1e9, ' mil M'], [1e6, ' M'], [1e3, ' K']]) if (n >= v) { const x = n / v; return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + s; }
}
function dhPct(p) { const v = p * 100; return v >= 100 ? '100 %' : (Math.min(99.9, Math.floor(v * 10) / 10)).toFixed(1).replace('.', ',') + ' %'; }
function dhTime(s) { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`; }
function dhFew() { return OPT.fx === 'bajo' || (typeof autoFew !== 'undefined' && autoFew); }
function dhRgb(hex) { const h = (hex || '#ffffff').replace('#', ''), f = h.length === 3 ? h.split('').map(q => q + q).join('') : h.slice(0, 6), n = parseInt(f, 16); return isNaN(n) ? '255,255,255' : `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; }

// ---------------------------------------------------------------- texturas (se hacen una vez al entrar)
let DH_MEADOW = null, DH_ICE = null, DH_CUT = null, DH_MASK = null, DH_WET = null, DH_SILB = null, DH_SILW = null, DH_CASTLE_SPR = null;
let DH_F = null, DH_HP = null, DH_HM = null, DH_ID = null;
const DH_SPR = {};
let DH_STP = null;   // lo derretido, para el cartel de la base (se lee una vez)
function dhCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function dhGlow(rgb) {   // luz redonda pre-dibujada (para no crear degradados por partícula)
  if (DH_SPR[rgb]) return DH_SPR[rgb];
  const c = dhCv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return DH_SPR[rgb] = c;
}
function dhRng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function dhBlob(g, x, y, r, rn, n) {   // mancha irregular (trazo, sin rellenar)
  n = n || 22; const ph = [rn() * 6, rn() * 6, rn() * 6]; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + 0.13 * Math.sin(a * 3 + ph[0]) + 0.08 * Math.sin(a * 5 + ph[1]) + 0.05 * Math.sin(a * 9 + ph[2]); const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}
function dhNoise(seed) {   // ruido de valor suave
  const S = 64, v = new Float32Array(S * S), rn = dhRng(seed); for (let i = 0; i < v.length; i++) v[i] = rn();
  const at = (x, y) => v[((y & (S - 1)) * S) + (x & (S - 1))], sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi); const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
}
function dhBuild() {
  if (DHX.built) return; DHX.built = true;
  // --- pradera de debajo, con charcos
  DH_MEADOW = dhCv(DHW, DHH); { const g = DH_MEADOW.getContext('2d'), rn = dhRng(11), rr = (a, b) => a + rn() * (b - a);
    g.fillStyle = '#3f7d34'; g.fillRect(0, 0, DHW, DHH);
    for (let i = 0; i < 320; i++) { g.fillStyle = `rgba(${rn() < 0.5 ? '86,150,64' : '45,98,40'},${rr(0.25, 0.6)})`; g.beginPath(); g.ellipse(rr(0, DHW), rr(0, DHH), rr(10, 44), rr(6, 24), rr(0, 3), 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(120,190,90,.55)'; g.lineWidth = 1.5; g.lineCap = 'round';
    for (let i = 0; i < 2200; i++) { const x = rr(0, DHW), y = rr(0, DHH); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y - rr(3, 7)); g.stroke(); }
    for (let i = 0; i < 90; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(3, 8); g.fillStyle = 'rgba(60,50,40,.35)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = '#9ca3af'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.4, r * 0.25, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 240; i++) { const x = rr(0, DHW), y = rr(0, DHH), col = ['#fef08a', '#fbcfe8', '#ffffff', '#c4b5fd'][i % 4];
      for (let k = 0; k < 5; k++) { g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 2.4, y + Math.sin(k * 1.26) * 2.4, 1.8, 0, TAU); g.fill(); } g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = rr(40, DHW - 40), y = rr(40, DHH - 40), r = rr(12, 30); if (Math.hypot(x - DH_CASTLE.x, y - DH_CASTLE.y) < 200) continue;   // charcos del deshielo
      g.fillStyle = 'rgba(30,60,30,.45)'; dhBlob(g, x + 2, y + 3, r + 4, rn, 16); g.fill();
      const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#5fa9d6'); gr.addColorStop(1, '#1f5f8f'); g.fillStyle = gr; dhBlob(g, x, y, r, rn, 18); g.fill(); g.strokeStyle = 'rgba(20,50,30,.55)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.3, r * 0.45, r * 0.18, -0.4, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.2); g.lineTo(x - r * 0.1, y - r * 0.45); g.stroke(); }
    // donde estaba el castillo queda un lago (se ve al acabar)
    g.fillStyle = 'rgba(30,60,30,.5)'; dhBlob(g, DH_CASTLE.x + 4, DH_CASTLE.y + 8, 150, dhRng(5), 30); g.fill();
    const lg = g.createRadialGradient(DH_CASTLE.x - 40, DH_CASTLE.y - 40, 10, DH_CASTLE.x, DH_CASTLE.y, 160); lg.addColorStop(0, '#a5ddf7'); lg.addColorStop(1, '#2f7db5'); g.fillStyle = lg; dhBlob(g, DH_CASTLE.x, DH_CASTLE.y, 142, dhRng(5), 30); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { const x = DH_CASTLE.x + rr(-90, 90), y = DH_CASTLE.y + rr(-70, 70); g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.stroke(); } }
  // --- castillo de hielo
  DH_CASTLE_SPR = dhCv(340, 240); dhCastleDraw(DH_CASTLE_SPR.getContext('2d'), 170, 120);
  // --- el glaciar, con grietas y mobs congelados dentro
  DH_ICE = dhCv(DHW, DHH); { const g = DH_ICE.getContext('2d'), rn = dhRng(3), rr = (a, b) => a + rn() * (b - a);
    const base = g.createLinearGradient(0, 0, DHW, DHH); base.addColorStop(0, '#d9f3ff'); base.addColorStop(0.5, '#b6e3f8'); base.addColorStop(1, '#93cbea'); g.fillStyle = base; g.fillRect(0, 0, DHW, DHH);
    for (let i = 0; i < 90; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(40, 170), c0 = rn() < 0.5 ? '255,255,255' : '96,165,220'; g.globalAlpha = rr(0.15, 0.35); g.drawImage(dhGlow(c0), x - r, y - r, r * 2, r * 2); } g.globalAlpha = 1;
    const crack = (x, y, a, len, w, depth) => { let px = x, py = y; g.beginPath(); g.moveTo(px, py);
      for (let i = 0; i < len; i++) { a += rr(-0.45, 0.45); px += Math.cos(a) * 9; py += Math.sin(a) * 9; g.lineTo(px, py); if (depth < 2 && rn() < 0.08) crack(px, py, a + rr(-1.2, 1.2), len * 0.4 | 0, w * 0.6, depth + 1); }
      g.strokeStyle = 'rgba(40,100,160,.55)'; g.lineWidth = w; g.stroke(); g.save(); g.translate(-1, -1); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = w * 0.5; g.stroke(); g.restore(); };
    for (let i = 0; i < 34; i++) crack(rr(0, DHW), rr(0, DHH), rr(0, 6.3), 12 + rn() * 20 | 0, rr(1, 2.2), 0);
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 5; i++) { let x = rr(50, DHW - 50), y = rr(80, DHH - 40), a = rr(-0.4, 0.4); if (Math.hypot(x - DH_CASTLE.x, y - DH_CASTLE.y) < 260) continue; const pts = []; for (let k = 0; k < 14; k++) { a += rr(-0.3, 0.3); x += Math.cos(a) * 16; y += Math.sin(a) * 8; pts.push([x, y]); }
      g.beginPath(); pts.forEach(([x2, y2], k) => k ? g.lineTo(x2, y2) : g.moveTo(x2, y2)); g.strokeStyle = '#2b6aa0'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#163f66'; g.lineWidth = 4; g.stroke();
      g.save(); g.translate(-2, -3); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.stroke(); g.restore(); }
    for (let i = 0; i < 55; i++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(rr(0, DHW), rr(0, DHH), rr(14, 46), rr(5, 12), rr(-0.3, 0.3), 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = rr(0, DHW), y = rr(0, DHH), l = rr(10, 40); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.6); g.stroke(); }
    // mobs congelados dentro del hielo: borrosos y teñidos de azul
    for (const [ty, x, y, a] of DH_MOBS) { const r = ETYPES[ty].r * 1.25, sp = enemySprite(ty, r, false), S = Math.ceil(sp.S), tc = dhCv(S, S), q = tc.getContext('2d'), R = r * 1.55;
      q.translate(S / 2, S / 2); q.rotate(a); q.drawImage(sp.cv, -sp.S / 2, -sp.S / 2, sp.S, sp.S); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(110,180,235,.55)'; q.fillRect(0, 0, S, S);
      // bloque de hielo tallado alrededor del mob (hexágono irregular con caras claras y oscuras)
      const pts = []; for (let k = 0; k < 6; k++) { const b = k * TAU / 6 + a * 0.3 + 0.2, rr2 = R * (0.9 + srnd(x, k) * 0.2); pts.push([x + Math.cos(b) * rr2, y + Math.sin(b) * rr2 * 0.92]); }
      g.fillStyle = 'rgba(20,70,120,.28)'; g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px + 4, py + 6) : g.moveTo(px + 4, py + 6)); g.fill();
      g.fillStyle = 'rgba(205,236,252,.9)'; g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill();
      g.globalAlpha = 0.85; g.drawImage(tc, x - S / 2, y - S / 2); g.globalAlpha = 1;
      for (let k = 0; k < 6; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % 6], lit = Math.cos(k * TAU / 6 + a * 0.3 + 0.2 + 0.5 + 2.4); g.fillStyle = lit > 0 ? `rgba(255,255,255,${0.15 + lit * 0.3})` : `rgba(30,90,150,${-lit * 0.25})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); g.closePath(); g.fill(); }
      g.strokeStyle = '#4f93c7'; g.lineWidth = 2; g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(pts[3][0] + 4, pts[3][1] + 2); g.lineTo(pts[4][0] + 2, pts[4][1] + 4); g.stroke(); } }
  // --- campo del hielo: lo de cerca del principio es fino; lo de lejos y lo de alrededor del castillo, muy gordo
  const n1 = dhNoise(21), n2 = dhNoise(37); DH_F = new Float32Array(DH_MW * DH_MH);
  for (let j = 0; j < DH_MH; j++) for (let i = 0; i < DH_MW; i++) {
    const x = i * 2 + 1, y = j * 2 + 1, f = Math.hypot(x - DH_START.x, (y - DH_START.y) * 1.15) / 1000;
    const nz = n1(x / 110, y / 110) * 0.6 + n1(x / 45 + 7, y / 45) * 0.3 + n2(x / 16, y / 16) * 0.1;
    const cdx = (x - DH_CASTLE.x) / 210, cdy = (y - DH_CASTLE.y) / 160;
    DH_F[j * DH_MW + i] = f + nz * 0.2 + 0.6 * Math.exp(-(cdx * cdx + cdy * cdy) * 0.5);
  }
  // rango de cada celda (0 = la más fina, 1 = la más gorda) y vida máxima
  const S = Float32Array.from(DH_F).sort(), N = S.length; DH_HM = new Float32Array(N); DH_HP = new Float32Array(N);
  const tint = dhCv(DH_MW, DH_MH), tg = tint.getContext('2d'), td = tg.createImageData(DH_MW, DH_MH);
  for (let o = 0; o < N; o++) { const f = DH_F[o]; let lo = 0, hi = N; while (lo < hi) { const m = (lo + hi) >> 1; if (S[m] < f) lo = m + 1; else hi = m; } const rp = lo / N;
    const x = (o % DH_MW) * 2 + 1, y = ((o / DH_MW) | 0) * 2 + 1; DH_HM[o] = dhInCastle(x, y) ? 0 : Math.pow(10, DH_E * Math.pow(rp, 1.1));
    td.data[o * 4] = 14; td.data[o * 4 + 1] = 52; td.data[o * 4 + 2] = 120; td.data[o * 4 + 3] = Math.pow(rp, 1.5) * 165; }
  tg.putImageData(td, 0, 0);
  { const g = DH_ICE.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.imageSmoothingEnabled = true; g.drawImage(tint, 0, 0, DHW, DHH); g.globalCompositeOperation = 'source-over'; }
  DH_MASK = dhCv(DH_MW, DH_MH); DH_WET = dhCv(DH_MW, DH_MH); DH_SILB = dhCv(DH_MW, DH_MH); DH_SILW = dhCv(DH_MW, DH_MH); DH_CUT = dhCv(DHW, DHH);
  DH_ID = DH_MASK.getContext('2d').createImageData(DH_MW, DH_MH);
}
function dhInCastle(x, y) { return Math.abs(x - DH_CASTLE.x) < 150 && Math.abs(y - DH_CASTLE.y) < 96; }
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

// ---------------------------------------------------------------- la rejilla del hielo
function dhAlpha(o) { const h = DH_HP[o]; return h <= 0 ? 0 : 95 + 160 * Math.sqrt(h / DH_HM[o]); }
function dhGridInit(str) {
  const N = DH_HP.length; DH_HP.set(DH_HM);
  if (str) dhGridDec(str);
  else for (let j = 0; j < DH_MH; j++) for (let i = 0; i < DH_MW; i++) { const x = i * 2 + 1, y = j * 2 + 1; if (Math.hypot(x - DH_START.x, (y - DH_START.y) * 1.2) < 85) DH_HP[j * DH_MW + i] = 0; }
  DH_TOT = 0; DH_LEFT = 0; const A = DH_ID.data;
  for (let o = 0; o < N; o++) { if (DH_HM[o] > 0) { DH_TOT++; if (DH_HP[o] > 0) DH_LEFT++; } A[o * 4] = A[o * 4 + 1] = A[o * 4 + 2] = 255; A[o * 4 + 3] = dhAlpha(o); }
  DHX.dirty = [0, 0, DH_MW - 1, DH_MH - 1]; dhRemask(true);
}
// se guarda en 16 niveles (lo que le queda a cada celda), comprimido por tramos
function dhGridEnc() {
  const out = []; let q0 = -1, n = 0;
  for (let o = 0, N = DH_HP.length; o < N; o++) { const h = DH_HP[o], q = h <= 0 ? 0 : Math.max(1, Math.min(15, Math.ceil(h / DH_HM[o] * 15))); if (q === q0) n++; else { if (n) out.push(q0.toString(16) + n.toString(36)); q0 = q; n = 1; } }
  out.push(q0.toString(16) + n.toString(36)); return out.join(',');
}
function dhGridDec(str) {
  let o = 0; const N = DH_HP.length;
  for (const s of str.split(',')) { const q = parseInt(s[0], 16), n = parseInt(s.slice(1), 36); if (isNaN(q) || isNaN(n)) break; for (let k = 0; k < n && o < N; k++, o++) DH_HP[o] = q ? DH_HM[o] * q / 15 : 0; }
}
function dhCell(x, y) { const i = (x / 2) | 0, j = (y / 2) | 0; return i < 0 || j < 0 || i >= DH_MW || j >= DH_MH ? -1 : j * DH_MW + i; }
function dhIceAt(x, y) { const o = dhCell(x, y); return o >= 0 && DH_HP[o] > 0; }
function dhSolid(x, y) { return x < 4 || y < 4 || x > DHW - 4 || y > DHH - 4 || (!DHS.done && dhInCastle(x, y)) || dhIceAt(x, y); }
function dhFree(x, y, r) { if (dhSolid(x, y)) return false; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; if (dhSolid(x + Math.cos(a) * r, y + Math.sin(a) * r)) return false; } return true; }
function dhMove(o, dx, dy, r) {   // se mueve resbalando por el borde del hielo
  if (!dx && !dy) return; const st = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
  for (let s = 0; s < st; s++) { const nx = o.x + dx / st, ny = o.y + dy / st; if (dhFree(nx, o.y, r)) o.x = nx; if (dhFree(o.x, ny, r)) o.y = ny; }
}
// golpe en un círculo (o en un abanico, si se da half): quita dmg a cada celda. Devuelve las gotas
function dhHitCells(x, y, r, dmg, a, half) {
  const i0 = Math.max(0, Math.floor((x - r) / 2)), i1 = Math.min(DH_MW - 1, Math.ceil((x + r) / 2)), j0 = Math.max(0, Math.floor((y - r) / 2)), j1 = Math.min(DH_MH - 1, Math.ceil((y + r) / 2));
  if (i0 > i1 || j0 > j1) return 0;
  const r2 = r * r, ux = Math.cos(a || 0), uy = Math.sin(a || 0), ch = half ? Math.cos(half) : -2, A = DH_ID.data; let got = 0, mel = 0, any = 0;
  const p1 = Math.random() * 6.3, p2 = Math.random() * 6.3, p3 = Math.random() * 6.3;   // borde irregular (cada golpe distinto)
  for (let j = j0; j <= j1; j++) { const dy = j * 2 + 1 - y; for (let i = i0; i <= i1; i++) { const dx = i * 2 + 1 - x, d2 = dx * dx + dy * dy; if (d2 > r2) continue;
    if (d2 > r2 * 0.55) { const th = Math.atan2(dy, dx), q = 0.84 + 0.1 * Math.sin(th * 3 + p1) + 0.06 * Math.sin(th * 7 + p2) + 0.04 * Math.sin(th * 13 + p3); if (d2 > r2 * q * q) continue; }
    if (half && d2 > 64 && dx * ux + dy * uy < ch * Math.sqrt(d2)) continue;
    const o = j * DH_MW + i; let h = DH_HP[o]; if (h <= 0) continue; any++; h -= dmg; got += dmg;
    if (h <= 0) { h = 0; mel++; DH_LEFT--; } DH_HP[o] = h; A[o * 4 + 3] = h ? 95 + 160 * Math.sqrt(h / DH_HM[o]) : 0; } }
  // las motas sueltas (con 0 o 1 vecina de hielo) se deshacen solas: no quedan puntitos imposibles de acertar
  if (mel) for (let j = Math.max(1, j0 - 1); j <= Math.min(DH_MH - 2, j1 + 1); j++) for (let i = Math.max(1, i0 - 1); i <= Math.min(DH_MW - 2, i1 + 1); i++) { const o = j * DH_MW + i; if (DH_HP[o] <= 0) continue;
    const nb = (DH_HP[o - 1] > 0) + (DH_HP[o + 1] > 0) + (DH_HP[o - DH_MW] > 0) + (DH_HP[o + DH_MW] > 0); if (nb <= 1) { DH_HP[o] = 0; A[o * 4 + 3] = 0; DH_LEFT--; mel++; } }
  if (any) { const D = DHX.dirty; if (D) { D[0] = Math.min(D[0], i0); D[1] = Math.min(D[1], j0); D[2] = Math.max(D[2], i1); D[3] = Math.max(D[3], j1); } else DHX.dirty = [i0, j0, i1, j1]; }
  if (mel) for (let k = 0; k < DH_MOBS.length; k++) { if (DHS.freed & (1 << k)) continue; const M = DH_MOBS[k]; if (Math.abs(M[1] - x) > r + 4 || Math.abs(M[2] - y) > r + 4) continue; const o = dhCell(M[1], M[2]); if (o >= 0 && DH_HP[o] <= 0) dhFreeMob(k, M[0], M[1], M[2], M[3]); }
  DHX.hitAny = any; DHX.hitMel = mel;
  if (got) { DHS.gotas += got; DHS.total += got; DHX.acc += got; }
  return got;
}
// rehace la máscara del hielo en la parte que ha cambiado (como mucho ~12 veces por segundo)
function dhRemask(force) {
  const D = DHX.dirty; if (!D || (!force && DHX.t - DHX.maskT < 0.08)) return; DHX.dirty = null; DHX.maskT = DHX.t;
  const p = 6, i0 = Math.max(0, D[0] - p), j0 = Math.max(0, D[1] - p), i1 = Math.min(DH_MW - 1, D[2] + p), j1 = Math.min(DH_MH - 1, D[3] + p), w = i1 - i0 + 1, h = j1 - j0 + 1;
  DH_MASK.getContext('2d').putImageData(DH_ID, 0, 0, i0, j0, w, h);
  const clip = (g, s) => { g.save(); g.beginPath(); g.rect(i0 * s, j0 * s, w * s, h * s); g.clip(); g.clearRect(i0 * s, j0 * s, w * s, h * s); };
  const tint = (cv0, col) => { const g = cv0.getContext('2d'); clip(g, 1); g.drawImage(DH_MASK, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(i0, j0, w, h); g.restore(); };
  tint(DH_SILB, '#0c2236'); tint(DH_SILW, '#ffffff');
  { const g = DH_WET.getContext('2d'); clip(g, 1); g.globalAlpha = 0.5; for (const [ox, oy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, 3], [3, -3], [-3, 3]]) g.drawImage(DH_MASK, ox, oy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1d3b2c'; g.fillRect(i0, j0, w, h); g.restore(); }
  { const g = DH_CUT.getContext('2d'); clip(g, 2); g.drawImage(DH_ICE, 0, 0); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(DH_MASK, 0, 0, DHW, DHH); g.restore(); }
}
// el hielo más cercano a un punto (anillos de muestras); null si no hay
function dhNearIce(x, y, rmax, a0, skip) {
  for (let r = 14; r <= rmax; r += r < 120 ? 10 : 22) { const n = 8 + (r / 9 | 0); for (let k = 0; k < n; k++) { const a = (a0 || 0) + k * TAU / n, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (dhIceAt(px, py) && !(skip && skip(px, py))) return [px, py, r]; } }
  return null;
}

// ---------------------------------------------------------------- efectos
function dhP(x, y, vx, vy, life, r, r1, col, add, o) { if (DHX.parts.length > (dhFew() ? 280 : 900)) return; DHX.parts.push(Object.assign({ x, y, vx, vy, l: life, L: life, r, r1, c: col, add, drag: 1.5, up: 0 }, o || {})); }
function dhText(x, y, s, col, size, life) { if (DHX.texts.length > 40) DHX.texts.shift(); DHX.texts.push({ x, y, s, c: col || '#e0f2fe', z: size || 15, l: life || 1.1, L: life || 1.1 }); }
function dhRing(x, y, r0, r1, life, col, w) { DHX.rings.push({ x, y, r0, r1, l: life, L: life, c: col, w: w || 3 }); }
function dhSteam(x, y, n) { for (let i = 0; i < n; i++) dhP(x + rand(-14, 14), y + rand(-8, 8), rand(-18, 18), rand(-50, -20), rand(0.8, 1.5), rand(8, 14), rand(22, 34), 'steam', false, { drag: 1 }); }
function dhFire(x, y, n, spd, rgb, size) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(0.3, 1) * spd; dhP(x, y, Math.cos(a) * s, Math.sin(a) * s - 20, rand(0.3, 0.6), (size || 10) * rand(0.6, 1.2), (size || 10) * 0.3, rgb || '255,150,40', true, { drag: 3 }); } }
function dhSnd(kind, big) {
  const a = audio(); if (!a) return;
  try {
    if (kind === 'swing') { if (a.currentTime - DHX.sndT < 0.07) return; DHX.sndT = a.currentTime; noiseBurst(a, 0.12, 0.045, 'bandpass', 1400 + (big || 0) * 400); }
    else if (kind === 'shot') { if (a.currentTime - DHX.shotT < 0.07) return; DHX.shotT = a.currentTime; noiseBurst(a, 0.06, 0.03, 'highpass', 2200); tone(a, 'square', 520 + (big || 0) * 60, 260, 0.05, 0.012); }
    else if (kind === 'chip') { if (a.currentTime - DHX.sndT < 0.05) return; DHX.sndT = a.currentTime; noiseBurst(a, 0.09, 0.05, 'highpass', 3000); tone(a, 'triangle', 1500 + Math.random() * 500, 700, 0.07, 0.018); }
    else if (kind === 'hard') { tone(a, 'triangle', 300, 200, 0.12, 0.04); noiseBurst(a, 0.06, 0.03, 'highpass', 1800); }
    else if (kind === 'sizzle') { if (a.currentTime - DHX.sndT < 0.1) return; DHX.sndT = a.currentTime; noiseBurst(a, 0.25, 0.03, 'highpass', 5000); }
    else if (kind === 'buy') { tone(a, 'sine', 660, 990, 0.12, 0.05); tone(a, 'triangle', 990, 1320, 0.14, 0.03, 0.08); }
    else if (kind === 'hire') { [523, 659, 784].forEach((f, i) => tone(a, 'triangle', f, f, 0.18, 0.045, i * 0.07)); noiseBurst(a, 0.2, 0.04, 'highpass', 4000, 0.15); }
    else if (kind === 'free') { noiseBurst(a, 0.25, 0.08, 'highpass', 4500); tone(a, 'sine', 2600, 900, 0.25, 0.03); tone(a, 'triangle', 300, 520, 0.2, 0.04, 0.12); }
    else if (kind === 'boom') { noiseBurst(a, 0.35, 0.05, 'lowpass', 600); }
    else if (kind === 'beam') { tone(a, 'sawtooth', 140, 420, 0.5, 0.025, 0, 1400); noiseBurst(a, 0.6, 0.03, 'bandpass', 1200); }
    else if (kind === 'freeze') { noiseBurst(a, 0.4, 0.06, 'highpass', 3500); tone(a, 'sine', 1800, 600, 0.35, 0.03); }
    else if (kind === 'crack') { noiseBurst(a, 0.12, 0.06, 'highpass', 2500); tone(a, 'triangle', 900, 400, 0.1, 0.03); }
  } catch (e) { }
}
// trozos de hielo que saltan al romper
function dhChips(x, y, n, a, spd, col) { for (let k = 0; k < n; k++) { const b = (a === undefined ? rand(0, TAU) : a + rand(-0.9, 0.9)), s = rand(0.35, 1) * (spd || 180); dhP(x, y, Math.cos(b) * s, Math.sin(b) * s, rand(0.35, 0.7), rand(2.5, 5.5), 1.5, 'ice', false, { solid: col || (Math.random() < 0.5 ? '#f0f9ff' : '#9fd3f2'), drag: 4, rot: rand(0, 6) }); } }

// ---------------------------------------------------------------- abrir y cerrar
function dhOpen() {
  if (net.role) { addText(me.x, me.y - 40, 'El Reino Helado solo se juega sin conexión', '#94a3b8', 14, true, 1.4); return; }
  dhLoad(); dhBuild(); dhGridInit(DHS.grid);
  DHX.on = true; DHX.t = 0; lobbyPanel = 'deshielo'; keys.clear(); tappedKeys.clear(); mouse.down = false; DHX.keys.clear(); DHX.mdown = false; DHX.joy = null;
  for (const k of ['parts', 'texts', 'rings', 'cracks', 'beams', 'shots', 'runes', 'toasts', 'mobs', 'dl', 'bul', 'sl', 'shards', 'spk']) DHX[k].length = 0;
  DHX.hs = []; DHX.boss = null; DHX.win = null; DHX.flash = 0; DHX.shake = 0; DHX.rate = 0; DHX.acc = 0;
  const px = dhFree(DHS.px, DHS.py, 18) ? DHS.px : DH_START.x, py = dhFree(DHS.px, DHS.py, 18) ? DHS.py : DH_START.y - 20;
  DHX.pl = { x: px, y: py, a: -Math.PI / 2, cd: 0, walk: 0, frz: 0, sw: 0, swA: 0, rec: 0, step: 0 }; DHX.cx = -1;
  DHX.intro = DHS.total < 40 ? 1 : 0;
  document.body.classList.add('dh-on'); $('dhShop').classList.add('show'); dhShopBuild();
  dhSyncHelpers(true);
  // lo que han juntado los ayudantes mientras no estabas (como mucho 8 h, a medio ritmo)
  const away = (Date.now() - (DHS.last || Date.now())) / 1000;
  if (!DHS.done && !DHS.boss && away > 60 && DHS.hrate > 0) { const s = Math.min(away, 8 * 3600), got = DHS.hrate * s * 0.5; DHS.gotas += got;
    dhCard('❄ Mientras no estabas…', `Tus ayudantes han seguido rompiendo hielo durante ${dhTime(s)}.<br><b class="dh-big">+${dhFmt(got)}</b> gotas`, [['¡Bien!', dhCardClose]]); }
  if (DHS.boss === 1) dhBossStart(true);
  if (DHS.done) dhEndCard();
  sfx('pickup');
}
function dhClose() {
  dhSave(); DHX.on = false; lobbyPanel = null; keys.clear(); tappedKeys.clear(); mouse.down = false; cv.style.cursor = '';
  document.body.classList.remove('dh-on'); $('dhShop').classList.remove('show'); dhCardClose();
}
function dhCard(title, html, btns, cls) {
  const c = $('dhCard'); c.innerHTML = `<div class="dh-cardin${cls ? ' ' + cls : ''}"><h3>${title}</h3><div class="dh-p">${html}</div><div class="dh-btns"></div></div>`; const b = c.querySelector('.dh-btns');
  for (const [txt, fn, cl] of btns) { const e = document.createElement('button'); e.className = 'btn' + (cl ? ' ' + cl : ''); e.textContent = txt; e.addEventListener('click', fn); b.appendChild(e); }
  c.classList.add('show'); DHX.mdown = false; DHX.keys.clear();
}
function dhCardClose() { const c = $('dhCard'); if (c) c.classList.remove('show'); }
function dhCardOpen() { const c = $('dhCard'); return !!(c && c.classList.contains('show')); }
function dhEndCard() {
  dhCard('🌷 ¡Has derretido el Reino Helado!', `Del glaciar no queda ni un cubito, y el Rey Hielo ha vuelto corriendo a su montaña.<br>Tiempo: <b>${dhTime(DHS.play)}</b> · Golpes: <b>${DHS.hits.toLocaleString('es-ES')}</b> · Gotas: <b>${dhFmt(DHS.total)}</b>`,
    [['Seguir paseando', dhCardClose], ['Volver a la base', dhClose, 'primary'], ['Empezar de nuevo', () => dhCard('¿Volver a congelarlo todo?', 'Se borra el progreso de este modo (no toca tus monedas ni tus personajes).', [['No', dhEndCard], ['Sí, otra vez', dhReset, 'primary']])]]);
}
function dhReset() {
  const ch = DHS.char; DHS = dhNew(); DHS.char = ch; dhCardClose(); DHX.hs = []; DHX.boss = null; DHX.win = null; DHX.mobs.length = 0; DHX.intro = 1;
  dhGridInit(''); DHX.pl.x = DH_START.x; DHX.pl.y = DH_START.y - 20; DHX.pl.frz = 0; dhSave(); dhShopBuild(); dhSnd('freeze');
}

// ---------------------------------------------------------------- tienda (HTML)
const DH_DROP_SVG = '<svg class="dh-drop" viewBox="-9 -11 18 21"><defs><linearGradient id="dhdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f6ff"/><stop offset="1" stop-color="#3b9ee0"/></linearGradient></defs><path d="M0 -10 C6 -2 8 3 0 8 C-8 3 -6 -2 0 -10Z" fill="url(#dhdg)" stroke="#1b4f80" stroke-width="1.5"/></svg>';
function dhItem(parent, onClick) {
  const b = document.createElement('button'); dhSet(b, 'className', 'dh-it');
  b.innerHTML = `<canvas width="88" height="88"></canvas><div class="dh-tx"><b></b><small></small></div><div class="dh-pr"><span class="dh-lv"></span><span class="dh-c"></span></div>`;
  b.addEventListener('click', onClick); parent.appendChild(b); const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); return [b, g];
}
function dhAvatarIcon(g, c, x, y, s) { withCtx(g, () => drawAvatar(c, x, y, 0.6, { t: 1.3, scale: (c.id === 'kaiju' ? 0.42 : 0.82) * (s || 1), noShadow: true })); }
function dhShopBuild() {
  const C = $('dhChar'), U = $('dhUps'), H = $('dhHelpers'); C.innerHTML = ''; U.innerHTML = ''; H.innerHTML = '';
  { const [b, g] = dhItem(C, dhCharPick); b.classList.add('dh-me'); dhAvatarIcon(g, dhChar(), 22, 23); }
  DH_UPS.forEach((u, i) => { const [b, g] = dhItem(U, () => dhBuyUp(i)); b.dataset.i = i; dhUpIcon(g, u.id, 22, 22); });
  DH_HELP.forEach((h, i) => { const [b, g] = dhItem(H, () => dhHire(i)); b.dataset.i = i; dhAvatarIcon(g, charById(h.id), 22, 23); });
  for (const q of document.querySelectorAll('#dhQty button')) q.classList.toggle('on', String(DHX.qty) === q.dataset.q);
  dhShopUpdate();
}
function dhSet(el, k, v) { if (el['_' + k] !== v) { el['_' + k] = v; el[k] = v; } }
function dhUpText(u) {
  const c = dhChar(), m = dhMelee(c), L = dhUp(u.id);
  if (u.id === 'fuerza') return `${m ? 'Golpes' : 'Disparos'} ×1,5 · ahora ${dhFmt(dhStr())}`;
  if (u.id === 'area') return `${m ? 'Golpes más anchos' : 'Impactos más grandes'} · +${L * 9} %`;
  return `Atacas más rápido · +${L * 8} %`;
}
function dhShopUpdate() {
  if (!DHS) return; const G = DHS.gotas, c = dhChar(), fire = dhIsFire(c);
  dhSet($('dhGotas'), 'innerHTML', `${DH_DROP_SVG} <b>${dhFmt(G)}</b>`);
  { const b = $('dhChar').firstChild; if (b) { dhSet(b.querySelector('b'), 'innerHTML', `${c.name}${fire ? ' <span class="dh-fire">🔥 ×2</span>' : ''}`); dhSet(b.querySelector('small'), 'textContent', dhMelee(c) ? 'Cuerpo a cuerpo: rompe a golpes' : 'A distancia: rompe a disparos'); dhSet(b.querySelector('.dh-c'), 'innerHTML', '<i class="dh-chg">Cambiar</i>'); } }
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
    dhSet(b.querySelector('small'), 'textContent', !seen ? 'Sigue derritiendo para descubrirlo' : !have ? 'Consíguelo en el gachapón' : n ? `${h.how} · golpea ${dhFmt(dhHelpPow(i))}${nx ? ` · ×2 al nivel ${nx}` : ''}` : `${h.how} · rompe hielo solo`);
    dhSet(b.querySelector('.dh-lv'), 'textContent', n ? `Nv. ${n}` : '');
    dhSet(b.querySelector('.dh-c'), 'innerHTML', seen && have ? `${q > 1 ? `<i>×${q}</i> ` : ''}${DH_DROP_SVG}${dhFmt(cost)}` : seen ? '🔒' : ''); }
  $('dhDone').style.display = DHS.done ? '' : 'none';
}
function dhBuyUp(i) {
  if (DHS.done) return; const u = DH_UPS[i]; if (dhUp(u.id) >= u.max) return; const c = dhUpCost(u); if (DHS.gotas < c) return dhNoMoney();
  DHS.gotas -= c; DHS.up[u.id] = dhUp(u.id) + 1; dhSnd('buy'); const P0 = DHX.pl; if (P0) { dhRing(P0.x, P0.y, 14, 70, 0.5, u.id === 'fuerza' ? '#fca5a5' : u.id === 'area' ? '#7dd3fc' : '#fde68a', 3); dhText(P0.x, P0.y - 44, `${u.name} ${dhUp(u.id)}`, '#fde68a', 16, 1.2); }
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
// elegir personaje: los que tienes (los de fuego primero)
function dhCharPick() {
  const own = CHARS.filter(c => isUnlocked(c.id)).sort((a, b) => dhIsFire(b) - dhIsFire(a)), cur = dhChar().id;
  dhCard('¿Con quién rompes el hielo?', `<div class="dh-pick-l">⚔️ Cuerpo a cuerpo: a golpes, de cerca y en abanico · 🎯 A distancia: a disparos, desde lejos · 🔥 Fuego: rompe el doble</div><div class="dh-grid"></div>`, [['Cerrar', dhCardClose]], 'dh-wide');
  const G = $('dhCard').querySelector('.dh-grid');
  for (const c of own) { const b = document.createElement('button'); b.className = 'dh-pk' + (c.id === cur ? ' on' : ''); b.title = c.name;
    b.innerHTML = `<canvas width="96" height="96"></canvas><span>${c.name}</span><i>${dhMelee(c) ? '⚔️' : '🎯'}${dhIsFire(c) ? '🔥' : ''}</i>`;
    b.addEventListener('click', () => { DHS.char = c.id; dhCardClose(); dhShopBuild(); dhSave(); const P0 = DHX.pl; if (P0) { dhRing(P0.x, P0.y, 10, 80, 0.6, c.color, 4); dhSteam(P0.x, P0.y, 4); }
      dhToast(`¡Ahora juegas con ${c.name}!`, (dhMelee(c) ? 'Rompe el hielo a golpes' : 'Rompe el hielo a disparos') + (dhIsFire(c) ? ' · 🔥 fuego: el doble' : ''), dhIsFire(c) ? '#fdba74' : '#7dd3fc'); dhSnd('hire'); });
    G.appendChild(b); const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); dhAvatarIcon(g, c, 24, 25, 1.05); }
}
function dhNoMoney() { dhSnd('crack'); const e = $('dhGotas'); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); }
function dhToast(t, sub, col) { DHX.toasts.push({ t, sub, c: col || '#e0f2fe', l: 3.2, L: 3.2 }); if (DHX.toasts.length > 4) DHX.toasts.shift(); }
{ const q = $('dhQty'); if (q) q.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; DHX.qty = b.dataset.q === 'max' ? 'max' : +b.dataset.q; for (const x of q.children) x.classList.toggle('on', x === b); dhShopUpdate(); }); }
{ const b = $('dhBack'); if (b) b.addEventListener('click', dhClose); }

// ---------------------------------------------------------------- tu personaje
function dhReach(c) { return dhMelee(c) ? 62 * dhArea() : 420; }
// a dónde apunta (ratón en ordenador; en el móvil, al hielo, al jefe o al cubo más cercano)
function dhAutoAim(pl, c) {
  if (DHX.t - DHX.aimT < 0.15 && DHX.aimP !== undefined) return DHX.aimP; DHX.aimT = DHX.t; const R = dhReach(c) + 20;
  let best = null, bd = 1e9; const B = DHX.boss;
  if (B && B.intro <= 0 && B.hp > 0) { const d = Math.hypot(B.x - pl.x, B.y - 30 - pl.y); if (d < R + 50) { best = [B.x, B.y - 30]; bd = d; } }
  for (const h of DHX.hs) if (h.ice > 0) { const d = Math.hypot(h.x - pl.x, h.y - pl.y); if (d < R + 20 && d < bd) { best = [h.x, h.y]; bd = d; } }
  if (!best) { const q = dhNearIce(pl.x, pl.y, Math.min(R, 300), pl.a); if (q) best = [q[0], q[1]]; }
  return DHX.aimP = best;
}
function dhInput(pl, c) {
  if (DHX.bot) return DHX.bot(pl, c);
  let mx = 0, my = 0; const K = DHX.keys;
  if (K.has('KeyW') || K.has('ArrowUp')) my -= 1; if (K.has('KeyS') || K.has('ArrowDown')) my += 1; if (K.has('KeyA') || K.has('ArrowLeft')) mx -= 1; if (K.has('KeyD') || K.has('ArrowRight')) mx += 1;
  const J = DHX.joy; if (J) { const dx = J.x - J.x0, dy = J.y - J.y0, d = Math.hypot(dx, dy); if (d > 6) { mx = dx / Math.max(d, 46); my = dy / Math.max(d, 46); } }
  const d = Math.hypot(mx, my); if (d > 1) { mx /= d; my /= d; }
  let aim = null, atk = false;
  if (DHX.over && !MOBILE) { const [wx, wy] = dhToWorld(DHX.mx, DHX.my); aim = [wx, wy]; atk = DHX.mdown || K.has('Space'); }
  else { aim = dhAutoAim(pl, c); atk = !!aim || K.has('Space'); if (!aim && (mx || my)) aim = [pl.x + mx * 50, pl.y + my * 50]; }
  if (K.has('Space') && !atk) atk = true;
  return { mx, my, aim, atk };
}
function dhPlayerTick(dt) {
  const pl = DHX.pl, c = dhChar(); pl.cd -= dt; pl.sw = Math.max(0, pl.sw - dt); pl.rec = Math.max(0, pl.rec - dt * 6);
  if (pl.frz > 0) { pl.frz -= dt; if (pl.frz <= 0) { dhIceBreak(pl.x, pl.y); dhText(pl.x, pl.y - 40, '¡Libre!', '#e0f2fe', 15); } return; }
  const I = dhInput(pl, c), sp = Math.min(300, (c.speed || 220) * 0.95) * (1 + 0.03 * dhUp('rapidez'));
  const ox = pl.x, oy = pl.y; dhMove(pl, I.mx * sp * dt, I.my * sp * dt, 17); pl.walk = Math.hypot(pl.x - ox, pl.y - oy) > 0.3 ? 1 : 0;
  if (pl.walk) { pl.step += dt; if (pl.step > 0.12 && !dhFew()) { pl.step = 0; dhP(pl.x + rand(-6, 6), pl.y + 10, rand(-10, 10), rand(-20, -6), 0.4, 3, 6, 'steam', false, { drag: 1 }); } }
  if (I.aim) { const ta = Math.atan2(I.aim[1] - pl.y, I.aim[0] - pl.x); let da = ta - pl.a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; pl.a += da * Math.min(1, dt * 18); }
  else if (I.mx || I.my) pl.a = Math.atan2(I.my, I.mx);
  if (I.atk && pl.cd <= 0 && !DHS.done) dhAttack(pl, c, I.aim);
  if (DHX.intro && DHS.total > 40) DHX.intro = 0;
}
function dhAttack(pl, c, aim) {
  const str = dhStr(), ar = dhArea(), rt = dhRate(), fire = dhIsFire(c), a = aim ? Math.atan2(aim[1] - pl.y, aim[0] - pl.x) : pl.a; pl.a = a; DHS.hits++;
  if (dhMelee(c)) {
    pl.cd = 1 / (2.4 * rt); const R = 62 * ar, half = 0.95, hx = pl.x + Math.cos(a) * 4, hy = pl.y + Math.sin(a) * 4;
    pl.sw = 0.2; pl.swA = a; DHX.sl.push({ x: pl.x, y: pl.y, a, r: R, half, t: 0, T: 0.22, col: c.color, fire, dir: DHS.hits % 2 ? 1 : -1 });
    dhStrike(hx, hy, R, str, a, half, fire, 45);
    dhSnd('swing', fire ? 1 : 0);
  } else {
    const base = clamp(c.fireRate || 3, 1.2, 9), n = clamp(Math.round(c.pellets || 1), 1, 5), r0 = 20 * Math.sqrt(7 / (base * n)), spr = n > 1 ? clamp(c.spread || 0.25, 0.12, 0.35) : 0.03;
    pl.cd = 1 / (base * rt); pl.rec = 1; const dmg = str * 1.3 * 8765 / (base * n * Math.PI * r0 * r0), col = c.bullet || c.color, sz = clamp(c.bulletSize || 5, 3.5, 8);
    for (let k = 0; k < n; k++) { const b = a + (n > 1 ? (k / (n - 1) - 0.5) * spr * 2 : rand(-spr, spr)), sp = 760;
      DHX.bul.push({ x: pl.x + Math.cos(a) * 20, y: pl.y + Math.sin(a) * 20, vx: Math.cos(b) * sp, vy: Math.sin(b) * sp, d: 0, R: 430, dmg, r: r0 * ar, col, rgb: dhRgb(col), sz, fire }); }
    DHX.rings.push({ x: pl.x + Math.cos(a) * 24, y: pl.y + Math.sin(a) * 24, r0: 3, r1: 14, l: 0.12, L: 0.12, c: col, w: 2 });
    dhSnd('shot', n > 1 ? -3 : 0);
  }
}
// un golpe (cuerpo a cuerpo o impacto de bala): hielo, cubos de los ayudantes y el Rey Hielo
function dhStrike(x, y, r, dmg, a, half, fire, bossK, byH) {
  const B = DHX.boss; let hitSomething = false;
  if (!byH) for (const h of DHX.hs) if (h.ice > 0 && Math.hypot(h.x - x, h.y - y) < r + 22 && (!half || Math.abs(dhAng(Math.atan2(h.y - y, h.x - x) - a)) < half + 0.4)) { h.cube--; dhChips(h.x, h.y, 6); dhSnd('crack'); hitSomething = true; if (h.cube <= 0) { h.ice = 0; dhIceBreak(h.x, h.y); dhText(h.x, h.y - 36, '¡Gracias!', '#4ade80', 14); } }
  if (B && B.intro <= 0 && B.hp > 0) { const bx = B.x, by = B.y - 30, d = Math.hypot(bx - x, by - y);
    if (d < r + 46 && (!half || d < 30 || Math.abs(dhAng(Math.atan2(by - y, bx - x) - a)) < half + 0.35)) { const dm = dmg * bossK * (r / 62) * (r / 62) * (half ? 1 : 2.1); B.hp -= dm; B.fl = 1; hitSomething = true; dhChips(bx + rand(-20, 20), by + rand(-20, 20), 4); dhNum(bx, by - 50, dm, '#ffffff'); if (fire) dhFire(bx, by, 4, 90, '255,150,40', 9); } }
  const got = dhHitCells(x, y, r, dmg, a, half), any = DHX.hitAny, mel = DHX.hitMel;
  if (any) {
    const few = dhFew();
    // trozos y polvo de hielo donde ha dado (puntos del borde del golpe que tenían hielo)
    const pts = half ? [-0.7, -0.35, 0, 0.35, 0.7].map(q => [x + Math.cos(a + q * half) * r * 0.8, y + Math.sin(a + q * half) * r * 0.8]) : [[x, y]];
    for (const [px, py] of pts) { dhChips(px, py, few ? 1 : (mel ? 3 : 2), half ? a : undefined, mel ? 200 : 120); if (!few && Math.random() < 0.5) dhP(px, py, rand(-20, 20), rand(-20, 20), 0.5, 5, 16, '220,240,255', false, { drag: 3 }); }
    if (!half) dhRing(x, y, r * 0.3, r * 1.1, 0.22, mel ? '#ffffff' : '#bae6fd', 2.5);
    if (any > mel + 8 && !byH) { const cx = x + Math.cos(a) * r * (half ? 0.7 : 0.2), cy = y + Math.sin(a) * r * (half ? 0.7 : 0.2); if (DHX.cracks.length > 30) DHX.cracks.shift(); DHX.cracks.push({ x: cx, y: cy, r: r * (half ? 0.55 : 0.9), s: Math.random() * 1e6 | 0, l: 6, L: 6 }); }
    if (fire) { dhFire(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, few ? 2 : 5, 70, '255,140,40', 9); dhSteam(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, few ? 1 : 2); dhSnd('sizzle'); }
    if (byH) return got;
    if (mel > 30) DHX.shake = Math.max(DHX.shake, 1.2); dhSnd('chip');
    // gotas que se ven (juntas, para no llenar la pantalla de números)
    DHX.gotA += got; DHX.gotX = x + Math.cos(a) * r * 0.5; DHX.gotY = y + Math.sin(a) * r * 0.5;
    // hielo demasiado duro: aviso
    if (!mel && DHX.t - DHX.hardT > 5) { const o = dhCell(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); if (o >= 0 && DH_HP[o] > dmg * 25) { DHX.hardT = DHX.t; dhText(x, y - 30, 'Hielo muy duro: mejora tu Fuerza', '#fca5a5', 13, 1.8); dhSnd('hard'); } }
  } else if (hitSomething) DHX.shake = Math.max(DHX.shake, 1.5);
  return got;
}
function dhAng(d) { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
function dhNum(x, y, v, col) { dhText(x + rand(-14, 14), y, '-' + dhFmt(v), col, 16, 0.9); }
function dhBulTick(dt) {
  const B = DHX.boss;
  for (const b of DHX.bul) { const st = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 4));
    for (let s = 0; s < st && !b.done; s++) { b.x += b.vx * dt / st; b.y += b.vy * dt / st; b.d += Math.hypot(b.vx, b.vy) * dt / st;
      const sp = Math.hypot(b.vx, b.vy), qx = -b.vy / sp * 6, qy = b.vx / sp * 6;
      let hit = dhIceAt(b.x, b.y) || dhIceAt(b.x + qx, b.y + qy) || dhIceAt(b.x - qx, b.y - qy) || b.d > b.R || b.x < 0 || b.y < 0 || b.x > DHW || b.y > DHH;
      if (!hit && !DHS.done && dhInCastle(b.x, b.y) && !(B && B.intro <= 0)) hit = true;
      if (!hit && B && B.intro <= 0 && B.hp > 0 && Math.hypot(B.x - b.x, B.y - 30 - b.y) < 46) hit = true;
      if (!hit) for (const h of DHX.hs) if (h.ice > 0 && Math.hypot(h.x - b.x, h.y - b.y) < 24) { hit = true; break; }
      if (hit) { b.done = 1; const a = Math.atan2(b.vy, b.vx), f = DHX.boss && DHX.boss.intro <= 0 ? 4 : b.r * 0.8; dhStrike(b.x + Math.cos(a) * f, b.y + Math.sin(a) * f, b.r, b.dmg, a, 0, b.fire, 45);
        dhP(b.x, b.y, 0, 0, 0.16, b.r * 0.9, b.r * 0.2, b.rgb, true, { drag: 0 }); if (b.fire) dhFire(b.x, b.y, 3, 60, '255,150,40', 8); } }
    if (!b.done && b.fire && Math.random() < 0.5) dhP(b.x, b.y, rand(-15, 15), rand(-15, 15), 0.25, b.sz * 1.4, 2, '255,140,40', true, { drag: 2 }); }
  DHX.bul = DHX.bul.filter(b => !b.done);
}

// ---------------------------------------------------------------- ayudantes en el mapa
function dhSyncHelpers(init) {
  const pl = DHX.pl;
  for (let i = 0; i < DH_HELP.length; i++) if (dhLv(i) > 0 && !DHX.hs.some(h => h.i === i)) {
    let x = pl.x, y = pl.y; for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + i, px = pl.x + Math.cos(a) * 40, py = pl.y + Math.sin(a) * 40; if (dhFree(px, py, 16)) { x = px; y = py; break; } }
    DHX.hs.push({ i, x, y, a: -Math.PI / 2, tx: x, ty: y - 80, look: 0, cd: rand(0.2, 1), act: 0, ice: 0, cube: 0, walk: 0, pop: init ? 0 : 1, tick: 0 });
  }
}
function dhFindIce(h) {
  const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0) { h.tx = B.x + rand(-30, 30); h.ty = B.y - 20; h.hasT = 1; return; }
  const others = DHX.hs.filter(q => q !== h && q.hasT);
  const q = dhNearIce(h.x, h.y, 1400, h.i * 0.7, (px, py) => others.some(o => Math.hypot(o.tx - px, o.ty - py) < 110));
  const q2 = q || dhNearIce(h.x, h.y, 1400, h.i * 0.7);
  if (q2) { h.tx = q2[0]; h.ty = q2[1]; h.hasT = 1; } else h.hasT = 0;
}
function dhHelperTick(h, dt) {
  const H = DH_HELP[h.i], few = dhFew(); h.pop = Math.max(0, h.pop - dt * 2);
  if (h.ice > 0) { h.ice -= dt; if (h.ice <= 0) { h.cube = 0; dhIceBreak(h.x, h.y); } return; }
  if (DHS.done) {   // todo derretido: pasean por la pradera y celebran
    h.look -= dt; if (h.look <= 0) { h.look = rand(2, 4); h.tx = clamp(h.x + rand(-160, 160), 40, DHW - 40); h.ty = clamp(h.y + rand(-120, 120), 40, DHH - 40); if (Math.random() < 0.4) dhText(h.x, h.y - 34, ['¡Bien!', '♪', '¡Primavera!', '¡Hecho!'][Math.random() * 4 | 0], '#fde68a', 14, 1.2); }
    const ex = h.tx - h.x, ey = h.ty - h.y, ed = Math.hypot(ex, ey); h.walk = 0; if (ed > 8) { const ox = h.x, oy = h.y; dhMove(h, ex / ed * 40 * dt, ey / ed * 40 * dt, 14); h.walk = 1; h.a = Math.atan2(ey, ex); if (Math.hypot(h.x - ox, h.y - oy) < 0.1) h.look = 0; } h.act = 0; return; }
  h.look -= dt; if (h.look <= 0 || (h.hasT && !dhIceAt(h.tx, h.ty) && !(DHX.boss && DHX.boss.intro <= 0))) { h.look = 1; dhFindIce(h); }
  if (!h.hasT) { h.walk = 0; return; }
  const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy), want = H.fx === 'spin' ? 30 : H.fx === 'cone' ? 60 : H.fx === 'beam' || H.fx === 'atomic' ? 200 : 130;
  h.walk = 0; if (d > want && !(h.act > 0 && H.fx !== 'spin')) { const sp = (H.fx === 'spin' && h.act > 0 ? 150 : 80) * dt, ox = h.x, oy = h.y; dhMove(h, dx / d * sp, dy / d * sp, 14); h.walk = Math.hypot(h.x - ox, h.y - oy) > 0.2 ? 1 : 0; }
  const ta = Math.atan2(dy, dx); h.a += dhAng(ta - h.a) * Math.min(1, dt * 6);
  // ataque de cada uno: golpea el hielo de verdad con tu Fuerza × su nivel
  const pw = dhHelpPow(h.i), dm = pw * 4000 / DH_FXA[H.fx], hx = h.x + Math.cos(h.a) * 22, hy = h.y + Math.sin(h.a) * 22, tx = h.tx, ty = h.ty, inR = d < want + 120;
  h.cd -= dt; if (h.act > 0) h.act -= dt;
  if (H.fx === 'cone' && inR) { for (let k = 0; k < (few ? 1 : 2); k++) { const a = h.a + rand(-0.3, 0.3), sp = rand(240, 330); dhP(hx, hy, Math.cos(a) * sp, Math.sin(a) * sp, Math.min(0.35, 80 / sp), rand(6, 9), rand(18, 26), Math.random() < 0.3 ? '255,240,170' : '255,140,40', true, { drag: 0.6 }); }
    h.tick -= dt; if (h.tick <= 0) { h.tick = 0.25; dhHelperHit(h, h.x, h.y, 80, dm, h.a, 0.4); } if (Math.random() < dt * 4) dhSteam(tx, ty, 1); }
  if (H.fx === 'spin' && h.act > 0) { h.tick -= dt; if (h.tick <= 0) { h.tick = 0.2; dhHelperHit(h, h.x + Math.cos(h.a) * 14, h.y + Math.sin(h.a) * 14, 40, dm); } }
  if (h.cd > 0 || !inR) return;
  if (H.fx === 'ball') { h.cd = 1.1; DHX.shots.push({ x0: hx, y0: hy, x1: tx + rand(-15, 15), y1: ty + rand(-15, 15), t: 0, T: 0.5, kind: 'fire', h, dm, r: 34 }); }
  else if (H.fx === 'spin') { h.cd = 2.8; h.act = 1.4; h.tick = 0; }
  else if (H.fx === 'rune') { h.cd = 2.2; DHX.runes.push({ x: tx + rand(-15, 15), y: ty + rand(-15, 15), t: 0, T: 1.6, h, dm }); }
  else if (H.fx === 'boom') { h.cd = 0.85; const x = tx + rand(-20, 20), y = ty + rand(-20, 20); dhBoom(x, y, 0.8); dhHelperHit(h, x, y, 36, dm); }
  else if (H.fx === 'green') { h.cd = 1.5; for (let k = 0; k < 3; k++) DHX.dl.push({ t: k * 0.12, x: tx + rand(-30, 30), y: ty + rand(-25, 25), h, dm }); }
  else if (H.fx === 'beam') { h.cd = 3.6; h.act = 1.9; DHX.beams.push({ h, t: 0, T: 1.9, ch: 0.6, kind: 'flash', tick: 0, dm, L: 300, w: 20 }); }
  else if (H.fx === 'atomic') { h.cd = 4.6; h.act = 2.3; DHX.beams.push({ h, t: 0, T: 2.3, ch: 0.8, kind: 'atomic', tick: 0, dm, L: 380, w: 28 }); }
  else if (H.fx !== 'cone') h.cd = 1;
}
function dhHelperHit(h, x, y, r, dm, a, half) {
  const got = dhStrike(x, y, r, dm, a || 0, half || 0, true, 45 * 0.6, true); DHX.hacc += got; h.gacc = (h.gacc || 0) + got;
  if (h.gacc > 0 && DHX.t - (h.txT || 0) > 1.1) { h.txT = DHX.t; dhText(x + rand(-12, 12), y - 18, '+' + dhFmt(h.gacc), '#e0f2fe', 12, 0.9); h.gacc = 0; }
}
function dhBoom(x, y, s) {
  const few = dhFew(); dhP(x, y, 0, 0, 0.25, 10 * s, 60 * s, '255,250,220', true, { drag: 0 });
  dhFire(x, y, few ? 5 : 12, 160 * s, '255,140,40', 14 * s); for (let k = 0; k < (few ? 2 : 5); k++) dhP(x + rand(-10, 10), y + rand(-10, 10), rand(-30, 30), rand(-40, -10), rand(0.8, 1.3), 10 * s, 26 * s, 'smoke', false, { drag: 1 });
  dhRing(x, y, 8, 55 * s, 0.35, '#fde68a', 3); dhSteam(x, y, 2); DHX.shake = Math.max(DHX.shake, 1.5 * s); if (Math.random() < 0.4) dhSnd('boom');
}
function dhPillar(x, y) { for (let k = 0; k < (dhFew() ? 4 : 10); k++) dhP(x + rand(-8, 8), y + rand(-4, 4), rand(-10, 10), rand(-120, -60), rand(0.4, 0.8), rand(7, 11), 3, Math.random() < 0.4 ? '210,255,190' : '90,255,110', true, { drag: 1 }); dhRing(x, y, 4, 26, 0.4, '#4ade80', 2); dhSteam(x, y, 1); }
function dhIceBreak(x, y) { for (let k = 0; k < (dhFew() ? 6 : 14); k++) { const a = rand(0, TAU), s = rand(60, 200); dhP(x, y, Math.cos(a) * s, Math.sin(a) * s, rand(0.4, 0.8), rand(3, 6), 2, 'ice', false, { solid: '#e0f2fe', grav: 0, drag: 3, rot: rand(0, 6) }); } dhRing(x, y, 10, 50, 0.35, '#e0f2fe', 3); dhSnd('crack'); }

// ---------------------------------------------------------------- jefe final: el Rey Hielo
function dhPowEst() {   // daño por segundo al jefe (tú + ayudantes)
  const c = dhChar(); let s = dhStr() * 45 * 2.4 * dhRate() * dhArea() * dhArea(); for (let i = 0; i < DH_HELP.length; i++) s += dhHelpPow(i) * 27 * 1.4; return s;
}
function dhBossStart(resume) {
  if (!resume) { DHS.boss = 1; DHS.bossMax = DHS.bossHp = Math.max(3000, dhPowEst() * 24); dhMeltRest(); dhSave(); }
  DHX.boss = { x: DH_CASTLE.x, y: DH_CASTLE.y - 10, hp: DHS.bossHp, max: DHS.bossMax, intro: resume ? 0 : 3.2, atk: 3, spk: 5, frz: 6, fl: 0, z: 0 };
  if (!resume) { DHX.shake = 10; sfx('ult', 'reyhielo'); }
}
function dhMeltRest() {   // lo poco que queda se deshace solo
  const A = DH_ID.data, pts = [];
  for (let o = 0, N = DH_HP.length; o < N; o++) if (DH_HP[o] > 0) { if (pts.length < 60 && Math.random() < 0.02) pts.push([(o % DH_MW) * 2 + 1, ((o / DH_MW) | 0) * 2 + 1]); DHS.total += DH_HP[o]; DH_HP[o] = 0; A[o * 4 + 3] = 0; }
  DH_LEFT = 0; DHX.dirty = [0, 0, DH_MW - 1, DH_MH - 1]; dhRemask(true); for (const [x, y] of pts) { dhSteam(x, y, 2); dhChips(x, y, 3); }
  for (let k = 0; k < DH_MOBS.length; k++) if (!(DHS.freed & (1 << k))) dhFreeMob(k, ...DH_MOBS[k]);
}
function dhBossTick(B, dt) {
  B.fl = Math.max(0, B.fl - dt * 5);
  if (B.intro > 0) { B.intro -= dt; if (Math.random() < dt * 30) { const a = rand(0, TAU); dhP(DH_CASTLE.x + Math.cos(a) * 140, DH_CASTLE.y + Math.sin(a) * 80, -Math.cos(a) * 60, -Math.sin(a) * 60, 0.7, 4, 2, 'ice', false, { solid: '#e0f2fe', drag: 1 }); } DHX.shake = Math.max(DHX.shake, 3); return; }
  const t = DHX.t, pl = DHX.pl; B.x = DH_CASTLE.x + Math.sin(t * 0.45) * 260; B.y = DH_CASTLE.y + 20 + Math.sin(t * 0.9) * 150;
  if (B.hp > 0) {
    // abanico de carámbanos hacia ti
    B.atk -= dt; if (B.atk <= 0) { B.atk = 2.4; const a = Math.atan2(pl.y - (B.y - 30), pl.x - B.x); for (let k = -2; k <= 2; k++) { const b = a + k * 0.22; DHX.shards.push({ x: B.x, y: B.y - 30, vx: Math.cos(b) * 280, vy: Math.sin(b) * 280, a: b, l: 3 }); } dhSnd('freeze'); }
    // púas de hielo que salen del suelo donde estás (avisan antes)
    B.spk -= dt; if (B.spk <= 0) { B.spk = 5.5; for (let k = 0; k < 3; k++) DHX.spk.push({ x: pl.x + (k ? rand(-70, 70) : 0), y: pl.y + (k ? rand(-70, 70) : 0), t: 0, T: 0.95, r: 38 }); }
    // congela a un ayudante
    B.frz -= dt; if (B.frz <= 0) { B.frz = 7; const live = DHX.hs.filter(h => !(h.ice > 0)); if (live.length) { const h = live[Math.random() * live.length | 0]; DHX.shots.push({ x0: B.x, y0: B.y, x1: h.x, y1: h.y, t: 0, T: 0.7, kind: 'ice', h }); } }
  }
  for (const S of DHX.shards) { S.x += S.vx * dt; S.y += S.vy * dt; S.l -= dt; if (Math.random() < 0.5) dhP(S.x, S.y, 0, 0, 0.25, 5, 1, '190,235,255', true, { drag: 0 });
    if (pl.frz <= 0 && Math.hypot(S.x - pl.x, S.y - pl.y) < 20) { S.l = 0; dhFreezePl(1.1); } else if (dhSolid(S.x, S.y) && !dhInCastle(S.x, S.y)) { S.l = 0; dhChips(S.x, S.y, 4); } }
  DHX.shards = DHX.shards.filter(S => S.l > 0);
  for (const K of DHX.spk) { K.t += dt; if (K.t >= K.T && !K.done) { K.done = 1; dhChips(K.x, K.y, dhFew() ? 6 : 14, undefined, 240); dhRing(K.x, K.y, 8, K.r * 1.3, 0.35, '#e0f2fe', 4); DHX.shake = Math.max(DHX.shake, 3); dhSnd('crack');
    if (pl.frz <= 0 && Math.hypot(K.x - pl.x, K.y - pl.y) < K.r + 8) dhFreezePl(1.3); } }
  DHX.spk = DHX.spk.filter(K => K.t < K.T + 0.6);
  // daño por segundo de nada: el daño se lo hacéis con los golpes
  if (B.hp <= 0 && !DHX.win) dhWin();
  DHS.bossHp = Math.max(0, B.hp);
}
function dhFreezePl(s) { const pl = DHX.pl; pl.frz = s; dhRing(pl.x, pl.y, 8, 50, 0.4, '#bae6fd', 4); dhText(pl.x, pl.y - 40, '¡Congelado!', '#bae6fd', 15, 1.1); dhSnd('freeze'); DHX.shake = Math.max(DHX.shake, 4); }
function dhWin() { DHX.win = { t: 0, shatter: false }; DHS.boss = 2; DHS.bossHp = 0; DHX.shards.length = 0; DHX.spk.length = 0; DHX.pl.frz = 0; for (const h of DHX.hs) if (h.ice > 0) { h.ice = 0; h.cube = 0; dhIceBreak(h.x, h.y); } dhSnd('free'); }
function dhWinTick(dt) {
  const W = DHX.win, B = DHX.boss; W.t += dt;
  if (B) { B.z = Math.min(1, W.t / 1.4); }
  if (W.t > 1.4 && !W.shatter) { W.shatter = true; DHX.flash = 1; DHX.shake = 16; sfx('jackpot'); DHX.boss = null;
    for (let k = 0; k < (dhFew() ? 40 : 140); k++) { const a = rand(0, TAU), s = rand(80, 520); dhP(DH_CASTLE.x + rand(-110, 110), DH_CASTLE.y + rand(-60, 60), Math.cos(a) * s, Math.sin(a) * s, rand(0.8, 1.8), rand(4, 11), 2, 'ice', false, { solid: Math.random() < 0.5 ? '#e0f2fe' : '#93c5fd', drag: 2.2, rot: rand(0, 6) }); }
    for (let k = 0; k < 3; k++) dhRing(DH_CASTLE.x, DH_CASTLE.y, 30, 380 + k * 140, 0.8 + k * 0.25, k ? '#bae6fd' : '#ffffff', 6 - k);
    DHS.done = 1; dhSave(); dhShopUpdate(); }
  if (W.shatter && W.t < 4.5 && Math.random() < dt * 40) { const x = rand(40, DHW - 40), y = rand(40, DHH - 40); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; dhP(x, y, Math.cos(a) * 30, Math.sin(a) * 30, 0.9, 4, 1, ['255,200,230', '255,250,170', '255,255,255', '200,180,255'][k % 4], true, { drag: 3 }); } }
  if (W.t > 4.5 && !W.card) { W.card = true; dhEndCard(); }
}

// ---------------------------------------------------------------- bucle de la escena
function dhLayout(dt) {
  const sh = $('dhShop'), r = sh.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, port = r.top > H * 0.3;
  DHX.ax = 0; DHX.ay = 0; DHX.aw = (port ? W : r.left) / ZOOM; DHX.ah = (port ? r.top : H) / ZOOM;
  DHX.k = clamp(Math.max(DHX.aw / 860, DHX.ah / 640), 0.62, 1.5);
  const vw = DHX.aw / DHX.k, vh = DHX.ah / DHX.k, pl = DHX.pl;
  const tx = vw >= DHW ? (DHW - vw) / 2 : clamp(pl.x - vw / 2, 0, DHW - vw), ty = vh >= DHH ? (DHH - vh) / 2 : clamp(pl.y - vh / 2, 0, DHH - vh);
  if (DHX.cx < 0 || !dt) { DHX.cx = tx; DHX.cy = ty; } else { const f = Math.min(1, dt * 7); DHX.cx += (tx - DHX.cx) * f; DHX.cy += (ty - DHX.cy) * f; }
}
function dhToWorld(sx, sy) { return [(sx - DHX.ax) / DHX.k + DHX.cx, (sy - DHX.ay) / DHX.k + DHX.cy]; }
function dhFrame(dt) {
  if (!DHS) return; dt = Math.min(dt, 0.05);
  if (dhCardOpen()) DHX.t += dt; else dhStep(dt);
  dhLayout(dt); dhRender();
}
function dhStep(dt) {
  DHX.t += dt; if (!DHS.done) DHS.play += dt;
  DHX.hacc = 0; dhPlayerTick(dt); dhBulTick(dt);
  for (const h of DHX.hs) dhHelperTick(h, dt);
  if (!DHS.boss && !DHS.done && dhProg() >= DH_END) { dhBossStart(false); dhToast('¡El reino está derretido!', 'Pero algo se mueve en el castillo…', '#93c5fd'); }
  if (DHX.boss) dhBossTick(DHX.boss, dt);
  if (DHX.win) dhWinTick(dt);
  dhFxTick(dt);
  // ritmo de gotas (para el marcador y para lo que se gana sin jugar)
  DHX.accT += dt; DHX.hrA = (DHX.hrA || 0) + DHX.hacc; if (DHX.accT >= 1) { DHX.rate = DHX.rate * 0.6 + DHX.acc / DHX.accT * 0.4; DHS.hrate = DHS.hrate * 0.9 + DHX.hrA / DHX.accT * 0.1; DHX.acc = 0; DHX.hrA = 0; DHX.accT = 0; }
  DHX.gotT -= dt; if (DHX.gotT <= 0 && DHX.gotA > 0) { DHX.gotT = 0.3; dhText(DHX.gotX + rand(-8, 8), DHX.gotY - 18, '+' + dhFmt(DHX.gotA), '#e0f2fe', 15, 0.9); DHX.gotA = 0; }
  DHX.shopT -= dt; if (DHX.shopT <= 0 && !DHX.bot) { DHX.shopT = 0.2; dhShopUpdate(); }
  DHX.saveT -= dt; if (DHX.saveT <= 0 && !DHX.bot) { DHX.saveT = 10; dhSave(); }
  DHX.arrT -= dt; if (DHX.arrT <= 0) { DHX.arrT = 0.5; const pl = DHX.pl; DHX.arrow = null;
    if (!DHS.boss && !DHS.done && dhProg() > 0.6 && !dhNearIce(pl.x, pl.y, 260)) { let bd = 1e9; for (let j = 2; j < DH_MH; j += 6) for (let i = 2; i < DH_MW; i += 6) if (DH_HP[j * DH_MW + i] > 0) { const x = i * 2 + 1, y = j * 2 + 1, d = (x - pl.x) ** 2 + (y - pl.y) ** 2; if (d < bd) { bd = d; DHX.arrow = [x, y]; } } } }
  dhRemask(false);
}
function dhFreeMob(k, ty, x, y, a) {
  DHS.freed |= 1 << k; const bonus = Math.max(50, DHX.rate * 12); DHS.gotas += bonus;
  DHX.mobs.push({ ty, x, y, a, t: 0, vx: 0, vy: 0, r: ETYPES[ty].r * 1.25 });
  dhIceBreak(x, y); dhSteam(x, y, 3); dhRing(x, y, 14, 70, 0.6, '#ffffff', 3); dhSnd('free');
  dhText(x, y - 40, '+' + dhFmt(bonus), '#fde68a', 20, 1.6); dhToast(`¡Un ${ETYPES[ty].name.toLowerCase()} ha despertado!`, `+${dhFmt(bonus)} gotas`, '#fde68a');
}
function dhFxTick(dt) {
  for (const D of DHX.dl) { D.t -= dt; if (D.t <= 0) { dhPillar(D.x, D.y); if (D.h) dhHelperHit(D.h, D.x, D.y, 26, D.dm); } } DHX.dl = DHX.dl.filter(D => D.t > 0);
  DHX.shake = Math.max(0, DHX.shake - dt * 30); DHX.flash = Math.max(0, DHX.flash - dt * 2.2);
  for (const p of DHX.parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr; if (p.grav) p.vy += p.grav * dt; if (p.rot !== undefined) p.rot += dt * 6; }
  DHX.parts = DHX.parts.filter(p => p.l > 0);
  for (const T of DHX.texts) { T.l -= dt; T.y -= dt * 34; } DHX.texts = DHX.texts.filter(T => T.l > 0);
  for (const R of DHX.rings) R.l -= dt; DHX.rings = DHX.rings.filter(R => R.l > 0);
  for (const S of DHX.sl) S.t += dt; DHX.sl = DHX.sl.filter(S => S.t < S.T);
  for (const R of DHX.runes) { R.t += dt; if (R.t > 0.5 && R.t < 1.3 && Math.random() < dt * 30) { const a = rand(0, TAU); dhP(R.x + Math.cos(a) * 46, R.y + Math.sin(a) * 30, 0, rand(-90, -40), 0.5, 8, 2, Math.random() < 0.5 ? '255,70,40' : '255,170,60', true, { drag: 1 }); } if (R.t > 0.5 && !R.st) { R.st = 1; dhSteam(R.x, R.y, 3); if (R.h) dhHelperHit(R.h, R.x, R.y, 50, R.dm); } }
  DHX.runes = DHX.runes.filter(R => R.t < R.T);
  for (const T of DHX.toasts) T.l -= dt; DHX.toasts = DHX.toasts.filter(T => T.l > 0);
  for (const C of DHX.cracks) C.l -= dt; DHX.cracks = DHX.cracks.filter(C => C.l > 0 && dhIceAt(C.x, C.y));
  for (const S of DHX.shots) { S.t += dt; const k = Math.min(1, S.t / S.T), x = S.x0 + (S.x1 - S.x0) * k, y = S.y0 + (S.y1 - S.y0) * k - Math.sin(k * Math.PI) * 60;
    if (S.kind === 'fire') dhP(x, y, rand(-10, 10), rand(-10, 10), 0.3, 7, 2, '255,150,40', true, { drag: 2 }); else dhP(x, y, 0, 0, 0.3, 6, 1, '180,230,255', true);
    if (k >= 1) { S.done = 1; if (S.kind === 'fire') { dhFire(S.x1, S.y1, dhFew() ? 4 : 9, 120, '255,150,40', 11); dhRing(S.x1, S.y1, 6, 40, 0.3, '#fdba74', 3); dhSteam(S.x1, S.y1, 2); if (S.h) dhHelperHit(S.h, S.x1, S.y1, S.r, S.dm); }
      else if (S.h) { S.h.ice = 12; S.h.cube = 4; dhRing(S.x1, S.y1, 8, 60, 0.4, '#bae6fd', 4); dhText(S.x1, S.y1 - 40, '¡Congelado!', '#bae6fd', 15, 1.2); } } }
  DHX.shots = DHX.shots.filter(S => !S.done);
  for (const B of DHX.beams) { B.t += dt; const h = B.h; if (B.t > B.ch && B.t < B.T) { const k = Math.random(); dhP(h.tx + rand(-20, 20), h.ty + rand(-20, 20), rand(-60, 60), rand(-60, 60), 0.35, 10, 3, B.kind === 'atomic' ? '120,200,255' : '255,240,140', true, { drag: 3 }); if (k < dt * 8) dhSteam(h.tx, h.ty, 2); DHX.shake = Math.max(DHX.shake, B.kind === 'atomic' ? 2 : 1.2); if (!B.snd) { B.snd = 1; dhSnd('beam'); }
      B.tick -= dt; if (B.tick <= 0) { B.tick = 0.15; const ux = Math.cos(h.a), uy = Math.sin(h.a); for (let s = 30; s <= B.L; s += B.w) dhHelperHit(h, h.x + ux * s, h.y + uy * s, B.w, B.dm); } } }
  DHX.beams = DHX.beams.filter(B => B.t < B.T && DHX.hs.includes(B.h) && !(B.h.ice > 0));
  for (const M of DHX.mobs) { M.t += dt; if (M.t > 1.1) { if (!M.vx) { const a = rand(0, TAU); M.vx = Math.cos(a) * 150; M.vy = Math.sin(a) * 150; M.a = a; } const ox = M.x, oy = M.y; dhMove(M, M.vx * dt, M.vy * dt, M.r * 0.6); if (Math.hypot(M.x - ox, M.y - oy) < 0.5) { const a = M.a + rand(1.5, 4.7); M.vx = Math.cos(a) * 150; M.vy = Math.sin(a) * 150; M.a = a; } } }
  DHX.mobs = DHX.mobs.filter(M => M.t < 8);
}

// ---------------------------------------------------------------- dibujo
function dhUpIcon(g, id, x, y) {   // iconos de las mejoras
  g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineCap = 'round';
  // bloque de hielo de fondo
  g.fillStyle = '#bfe6fb'; g.beginPath(); g.moveTo(-13, -4); g.lineTo(-3, -13); g.lineTo(12, -8); g.lineTo(13, 8); g.lineTo(2, 14); g.lineTo(-12, 9); g.closePath(); g.fill(); g.strokeStyle = '#2b6aa0'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-13, -4); g.lineTo(-3, -13); g.lineTo(0, -4); g.closePath(); g.fill();
  if (id === 'fuerza') { g.strokeStyle = '#1e3a5f'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-2, -12); g.lineTo(1, -3); g.lineTo(-4, 3); g.lineTo(0, 13); g.moveTo(1, -3); g.lineTo(9, 1); g.stroke();
    g.rotate(-0.7); g.fillStyle = '#7c4a1e'; g.fillRect(-2, -2, 4, 18); g.fillStyle = '#94a3b8'; g.beginPath(); g.roundRect(-9, -9, 18, 9, 2); g.fill(); g.strokeStyle = '#334155'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-7, -8, 14, 2.5); }
  else if (id === 'area') { for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(255,255,255,${0.95 - k * 0.25})`; g.lineWidth = 2.2 - k * 0.4; g.beginPath(); g.arc(0, 0, 4 + k * 5, 0, TAU); g.stroke(); } for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3; g.fillStyle = '#e0f2fe'; g.save(); g.translate(Math.cos(a) * 16, Math.sin(a) * 16); g.rotate(a); g.fillRect(-2, -1.5, 4, 3); g.restore(); } }
  else { g.fillStyle = '#fde047'; g.strokeStyle = '#92400e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(3, -15); g.lineTo(-7, 2); g.lineTo(0, 2); g.lineTo(-4, 15); g.lineTo(8, -3); g.lineTo(1, -3); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function dhRender() {
  const c = mainCtx; c.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, 0, 0); ctx = c;
  const k = DHX.k, sh = OPT.shake ? DHX.shake : 0, t = DHX.t, pl = DHX.pl;
  c.fillStyle = '#0b1220'; c.fillRect(0, 0, VW, VH);
  c.save(); c.beginPath(); c.rect(DHX.ax, DHX.ay, DHX.aw, DHX.ah); c.clip();
  c.translate(DHX.ax - DHX.cx * k + (sh ? rand(-sh, sh) : 0), DHX.ay - DHX.cy * k + (sh ? rand(-sh, sh) : 0)); c.scale(k, k);
  // solo la parte que se ve
  const vx = Math.max(0, Math.floor(DHX.cx)), vy = Math.max(0, Math.floor(DHX.cy)), vw = Math.min(DHW - vx, Math.ceil(DHX.aw / k) + 2), vh = Math.min(DHH - vy, Math.ceil(DHX.ah / k) + 2);
  const big = (img) => c.drawImage(img, vx, vy, vw, vh, vx, vy, vw, vh), half = (img, ox, oy) => c.drawImage(img, vx / 2, vy / 2, vw / 2, vh / 2, vx + ox, vy + oy, vw, vh);
  big(DH_MEADOW);
  c.globalAlpha = 0.5; half(DH_WET, 0, 0); c.globalAlpha = 1;
  if (DHS.done) dhSpring(c, t);
  for (const M of DHX.mobs) dhMobDraw(c, M, t);
  c.globalAlpha = 0.38; half(DH_SILB, 5, 9); c.globalAlpha = 0.9; half(DH_SILW, -1.5, -2.5); c.globalAlpha = 1;
  big(DH_CUT);
  for (const C of DHX.cracks) dhCrackDraw(c, C);
  // castillo (y el Rey Hielo)
  if (!DHS.done) { const B = DHX.boss, shk = B && B.intro > 0 ? rand(-3, 3) : 0; c.drawImage(DH_CASTLE_SPR, DH_CASTLE.x - 170 + shk, DH_CASTLE.y - 120); if (DHX.win && !DHX.win.shatter) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, DHX.win.t / 1.4) * 0.8; c.drawImage(dhGlow('190,230,255'), DH_CASTLE.x - 220, DH_CASTLE.y - 160, 440, 320); c.restore(); } }
  // en el suelo: runas del Demonio y avisos de las púas del Rey Hielo
  for (const R of DHX.runes) dhRuneDraw(c, R);
  for (const K of DHX.spk) dhSpikeDraw(c, K, t);
  // ayudantes y tú
  for (const h of DHX.hs) dhHelperDraw(c, h, t);
  dhPlayerDraw(c, pl, t);
  for (const S of DHX.sl) dhSlashDraw(c, S);
  for (const b of DHX.bul) dhBulletDraw(c, b);
  for (const B of DHX.beams) dhBeamDraw(c, B, t);
  for (const S of DHX.shards) dhShardDraw(c, S);
  if (DHX.boss) dhBossDraw(c, DHX.boss, t);
  // partículas
  for (const p of DHX.parts) { const k2 = p.l / p.L, r = p.r1 + (p.r - p.r1) * k2;
    if (p.x < vx - 40 || p.y < vy - 40 || p.x > vx + vw + 40 || p.y > vy + vh + 40) continue;
    if (p.solid) { c.globalAlpha = Math.min(1, k2 * 2); c.fillStyle = p.solid; c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0); c.fillRect(-r / 2, -r / 2, r, r * 0.7); c.restore(); continue; }
    if (p.c === 'steam') { c.globalAlpha = k2 * 0.42; c.drawImage(dhGlow('240,248,255'), p.x - r, p.y - r, r * 2, r * 2); continue; }
    if (p.c === 'smoke') { c.globalAlpha = k2 * 0.5; c.drawImage(dhGlow('70,60,60'), p.x - r, p.y - r, r * 2, r * 2); continue; }
    if (p.add) c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k2 * 1.6); c.drawImage(dhGlow(p.c), p.x - r, p.y - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; }
  c.globalAlpha = 1;
  for (const R of DHX.rings) { const k2 = 1 - R.l / R.L, r = R.r0 + (R.r1 - R.r0) * (1 - (1 - k2) * (1 - k2)); c.globalAlpha = (1 - k2) * 0.9; c.strokeStyle = R.c; c.lineWidth = R.w * (1 - k2 * 0.5); c.beginPath(); c.arc(R.x, R.y, r, 0, TAU); c.stroke(); }
  c.globalAlpha = 1;
  // flecha hacia el hielo que queda
  if (DHX.arrow && !DHS.boss) { const a = Math.atan2(DHX.arrow[1] - pl.y, DHX.arrow[0] - pl.x), r = 46 + Math.sin(t * 6) * 4; c.save(); c.translate(pl.x + Math.cos(a) * r, pl.y + Math.sin(a) * r); c.rotate(a); c.fillStyle = '#e0f2fe'; c.strokeStyle = '#0c2236'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.lineTo(-6, -9); c.lineTo(-2, 0); c.lineTo(-6, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  // números que flotan
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const T of DHX.texts) { const k2 = T.l / T.L; c.globalAlpha = Math.min(1, k2 * 2.5); c.font = `800 ${T.z / Math.max(0.6, k)}px Segoe UI, sans-serif`; c.lineWidth = 4 / Math.max(0.6, k); c.strokeStyle = 'rgba(8,20,35,.8)'; c.strokeText(T.s, T.x, T.y); c.fillStyle = T.c; c.fillText(T.s, T.x, T.y); }
  c.globalAlpha = 1;
  // mira en el ratón
  if (DHX.over && !MOBILE && !(DHX.boss && DHX.boss.intro > 0)) { const [wx, wy] = dhToWorld(DHX.mx, DHX.my), ch = dhChar(); c.strokeStyle = DHX.mdown ? '#ffffff' : 'rgba(224,242,254,.8)'; c.lineWidth = 2 / k; c.beginPath(); c.arc(wx, wy, 8 / k, 0, TAU); c.stroke(); c.beginPath(); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; c.moveTo(wx + Math.cos(a) * 11 / k, wy + Math.sin(a) * 11 / k); c.lineTo(wx + Math.cos(a) * 16 / k, wy + Math.sin(a) * 16 / k); } c.stroke();
    if (dhMelee(ch)) { c.globalAlpha = 0.16; c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(pl.x, pl.y); c.arc(pl.x, pl.y, 62 * dhArea(), pl.a - 0.95, pl.a + 0.95); c.closePath(); c.fill(); c.globalAlpha = 1; } }
  c.restore();
  if (DHX.flash > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(0.8, DHX.flash)})`; c.fillRect(DHX.ax, DHX.ay, DHX.aw, DHX.ah); }
  dhHud(c);
  cv.style.cursor = DHX.over && !MOBILE ? 'none' : '';
}
function dhPlayerDraw(c, pl, t) {
  const ch = dhChar(), kj = ch.id === 'kaiju', m = dhMelee(ch), sw = pl.sw > 0 ? 1 - pl.sw / 0.2 : 0;
  const a = m && pl.sw > 0 ? pl.swA + (sw - 0.5) * 1.1 * (DHS.hits % 2 ? 1 : -1) : pl.a, lx = m && pl.sw > 0 ? Math.cos(pl.swA) * Math.sin(sw * Math.PI) * 5 : -Math.cos(pl.a) * pl.rec * 3, ly = m && pl.sw > 0 ? Math.sin(pl.swA) * Math.sin(sw * Math.PI) * 5 : -Math.sin(pl.a) * pl.rec * 3;
  if (dhIsFire(ch) && !dhFew() && Math.random() < 0.25) dhP(pl.x + rand(-12, 12), pl.y + rand(-12, 12), 0, rand(-40, -20), 0.4, 5, 2, '255,150,40', true, { drag: 1 });
  drawAvatar(ch, pl.x + lx, pl.y + ly, a, { t, scale: kj ? 0.62 : 1, big: !kj, moving: !!pl.walk });
  if (pl.frz > 0) { const r = 28; c.save(); c.globalAlpha = 0.85; const g2 = c.createLinearGradient(pl.x - r, pl.y - r, pl.x + r, pl.y + r); g2.addColorStop(0, 'rgba(240,250,255,.85)'); g2.addColorStop(1, 'rgba(120,190,240,.7)'); c.fillStyle = g2; c.beginPath(); c.roundRect(pl.x - r, pl.y - r, r * 2, r * 2, 6); c.fill(); c.strokeStyle = '#2b6aa0'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(pl.x - r + 6, pl.y - r + 14); c.lineTo(pl.x - r + 14, pl.y - r + 6); c.stroke(); c.restore(); }
}
function dhCrackDraw(c, C) {   // grietas blancas en el hielo que ha aguantado el golpe
  const rn = dhRng(C.s + 7), k = C.l / C.L, gr = Math.min(1, (1 - k) * 10); c.save(); c.globalAlpha = Math.min(1, k * 4); c.lineJoin = 'round'; c.lineCap = 'round';
  for (let q = 0; q < 6; q++) { let a = q * TAU / 6 + rn() * 0.8, x = C.x, y = C.y; const pts = [[x, y]], L = C.r * (0.5 + rn() * 0.5) * gr; for (let s = 0; s < 4; s++) { a += rn() * 0.9 - 0.45; x += Math.cos(a) * L / 4; y += Math.sin(a) * L / 4; pts.push([x, y]); }
    for (const [w, col, o] of [[4.5, 'rgba(20,60,110,.6)', 1.2], [2.4, 'rgba(255,255,255,.95)', 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px + o, py + o) : c.moveTo(px + o, py + o)); c.stroke(); } }
  c.restore();
}
function dhSlashDraw(c, S) {   // tajo en abanico: barre de un lado a otro y se apaga
  const k = S.t / S.T, e = 1 - (1 - k) * (1 - k), s1 = -S.half + e * S.half * 2.2, s0 = Math.max(-S.half, s1 - 1.3), a0 = S.dir > 0 ? s0 : -s1, a1 = S.dir > 0 ? Math.min(S.half, s1) : -s0, al = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, rgb = S.fire ? '255,150,40' : dhRgb(S.col);
  if (a1 <= a0) return; c.save(); c.translate(S.x, S.y); c.rotate(S.a); c.globalCompositeOperation = 'lighter';
  for (const [r0, r1, col, aa] of [[S.r * 0.35, S.r * 1.02, `rgba(${rgb},.35)`, 1], [S.r * 0.62, S.r * 0.98, `rgba(${rgb},.75)`, 1], [S.r * 0.82, S.r * 0.95, 'rgba(255,255,255,.9)', 1]]) {
    c.globalAlpha = al * aa; c.fillStyle = col; c.beginPath(); c.arc(0, 0, r1, a0, a1); c.arc(0, 0, r0, a1, a0, true); c.closePath(); c.fill(); }
  c.restore();
  if (S.fire && k < 0.5 && Math.random() < 0.7) { const b = S.a + (S.dir > 0 ? s1 : -s1); dhP(S.x + Math.cos(b) * S.r * 0.85, S.y + Math.sin(b) * S.r * 0.85, Math.cos(b) * 40, Math.sin(b) * 40 - 20, 0.35, 9, 3, Math.random() < 0.3 ? '255,240,170' : '255,120,30', true, { drag: 2 }); }
}
function dhBulletDraw(c, b) {
  const a = Math.atan2(b.vy, b.vx), L = Math.min(b.d, 34); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  c.strokeStyle = `rgba(${b.rgb},.45)`; c.lineWidth = b.sz * 1.6; c.beginPath(); c.moveTo(b.x - Math.cos(a) * L, b.y - Math.sin(a) * L); c.lineTo(b.x, b.y); c.stroke();
  c.drawImage(dhGlow(b.fire ? '255,150,40' : b.rgb), b.x - b.sz * 2.6, b.y - b.sz * 2.6, b.sz * 5.2, b.sz * 5.2);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.sz * 0.55, 0, TAU); c.fill(); c.restore();
}
function dhShardDraw(c, S) {
  c.save(); c.translate(S.x, S.y); c.rotate(S.a); c.drawImage(dhGlow('150,210,255'), -18, -18, 36, 36);
  c.fillStyle = '#e0f6ff'; c.strokeStyle = '#2b6aa0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(13, 0); c.lineTo(-8, -5); c.lineTo(-12, 0); c.lineTo(-8, 5); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(11, -0.5); c.lineTo(-6, -3); c.lineTo(-6, -0.5); c.fill(); c.restore();
}
function dhSpikeDraw(c, K, t) {
  const k = Math.min(1, K.t / K.T);
  if (!K.done) { c.save(); c.globalAlpha = 0.3 + k * 0.5; c.fillStyle = 'rgba(147,197,253,.25)'; c.beginPath(); c.arc(K.x, K.y, K.r, 0, TAU); c.fill(); c.strokeStyle = '#e0f2fe'; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(K.x, K.y, K.r, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(224,242,254,.5)'; c.beginPath(); c.arc(K.x, K.y, K.r * k, 0, TAU); c.fill(); c.restore(); return; }
  const e = Math.min(1, (K.t - K.T) / 0.08), f = Math.max(0, 1 - (K.t - K.T - 0.3) / 0.3); c.save(); c.globalAlpha = f;
  for (let q = 0; q < 7; q++) { const a = q * TAU / 7 + K.x, r = (q % 2 ? 0.45 : 0.75) * K.r, px = K.x + Math.cos(a) * r * 0.5, py = K.y + Math.sin(a) * r * 0.5, L = (14 + (q % 3) * 6) * e;
    c.fillStyle = 'rgba(20,60,110,.35)'; c.beginPath(); c.moveTo(px - 5, py + 3); c.lineTo(px + Math.cos(a) * L + 4, py + Math.sin(a) * L + 6); c.lineTo(px + 5, py + 3); c.fill();
    c.fillStyle = '#e0f6ff'; c.strokeStyle = '#2b6aa0'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px - 5, py); c.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L - L * 0.6); c.lineTo(px + 5, py); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
function dhSpring(c, t) {   // al acabar: flores que se mecen y mariposas
  const rn = dhRng(91); c.save();
  for (let i = 0; i < 70; i++) { const x = rn() * DHW, y = rn() * DHH, col = ['#f9a8d4', '#fde047', '#ffffff', '#c4b5fd', '#fb7185'][i % 5], s = 0.8 + rn() * 0.6 + Math.sin(t * 2 + i) * 0.08; if (Math.hypot(x - DH_CASTLE.x, (y - DH_CASTLE.y) * 1.2) < 170) continue;
    c.fillStyle = col; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(x + Math.cos(q * 1.26) * 3.5 * s, y + Math.sin(q * 1.26) * 3.5 * s, 2.6 * s, 0, TAU); c.fill(); } c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(x, y, 1.8 * s, 0, TAU); c.fill(); }
  for (let i = 0; i < 6; i++) { const x = (rn() * DHW + t * 30 * (i % 2 ? 1 : -1) + 2 * DHW) % DHW, y = rn() * DHH + Math.sin(t * 1.5 + i) * 30, f = Math.abs(Math.sin(t * 12 + i)); c.fillStyle = ['#fde047', '#f0abfc', '#93c5fd'][i % 3]; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * 4 * f, y, 4 * f + 1, 5, sg * 0.4, 0, TAU); c.fill(); } c.fillStyle = '#1f2937'; c.fillRect(x - 0.8, y - 4, 1.6, 8); }
  c.restore();
}
function dhMobDraw(c, M, t) {   // mob recién descongelado: tirita y sale corriendo
  c.save(); c.globalAlpha = clamp(8 - M.t, 0, 1);
  const sp = enemySprite(M.ty, M.r, false), shiver = M.t < 1.1 ? Math.sin(t * 60) * 1.6 : 0, bob = M.t >= 1.1 ? Math.sin(t * 16) * 0.06 : 0;
  c.drawImage(SHADOW, M.x - M.r * 0.75, M.y + M.r * 0.35, M.r * 2.2, M.r);
  c.save(); c.translate(M.x + shiver, M.y); c.rotate(M.a); c.scale(1 + bob, 1 - bob); c.drawImage(sp.cv, -sp.S / 2, -sp.S / 2, sp.S, sp.S); c.restore();
  if (M.t < 1.1) { c.save(); c.globalAlpha = 1 - M.t / 1.1; c.fillStyle = 'rgba(190,230,255,.5)'; c.beginPath(); c.arc(M.x, M.y, M.r * 1.3, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#bae6fd'; c.font = '800 14px Segoe UI, sans-serif'; c.textAlign = 'center'; c.fillText('brrr…', M.x, M.y - M.r - 12); }
  else { c.fillStyle = '#fde68a'; c.font = '800 16px Segoe UI, sans-serif'; c.textAlign = 'center'; if (M.t < 2.4) c.fillText('¡!', M.x, M.y - M.r - 10); }
  c.restore();
}
function dhHelperDraw(c, h, t) {
  const H = DH_HELP[h.i], ch = charById(H.id), kj = H.id === 'kaiju', sc = kj ? 0.62 : 1.15, spin = H.fx === 'spin' && h.act > 0;
  const pop = h.pop > 0 ? 1 + Math.sin(h.pop * Math.PI) * 0.35 : 1;
  if (spin) { c.save(); c.globalCompositeOperation = 'lighter'; for (let q = 0; q < 3; q++) { const a0 = t * 14 + q * 2.1; c.strokeStyle = q === 1 ? 'rgba(255,240,170,.85)' : 'rgba(255,120,30,.75)'; c.lineWidth = 6 - q; c.beginPath(); c.arc(h.x, h.y, 30 + q * 7, a0, a0 + 2.2); c.stroke(); } c.drawImage(dhGlow('255,140,40'), h.x - 60, h.y - 60, 120, 120); c.restore(); if (Math.random() < 0.5) { const a = rand(0, TAU); dhP(h.x + Math.cos(a) * 34, h.y + Math.sin(a) * 34, -Math.sin(a) * 160, Math.cos(a) * 160, 0.35, 7, 2, '255,150,40', true, { drag: 3 }); } if (Math.random() < 0.1) dhSteam(h.tx, h.ty, 1); }
  if (H.fx === 'atomic' && h.act > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6 + Math.sin(t * 20) * 0.2; c.drawImage(dhGlow('90,180,255'), h.x - 90, h.y - 90, 180, 180); c.restore(); }
  if (H.fx === 'beam' && h.act > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + Math.sin(t * 25) * 0.2; c.drawImage(dhGlow('255,230,90'), h.x - 60, h.y - 60, 120, 120); c.restore(); }
  c.save(); c.translate(h.x, h.y); c.scale(pop, pop); c.translate(-h.x, -h.y);
  drawAvatar(ch, h.x, h.y, spin ? t * 16 : h.a, { t, scale: sc, moving: !!h.walk });
  c.restore();
  if (H.fx === 'boom' && Math.random() < 0.15) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6; for (const sg of [-1, 1]) { const a = h.a + sg * 0.6; c.drawImage(dhGlow('255,170,60'), h.x + Math.cos(a) * 18 - 10, h.y + Math.sin(a) * 18 - 10, 20, 20); } c.restore(); }
  if (h.ice > 0) {   // cubo de hielo del Rey Hielo
    const r = kj ? 46 : 26; c.save(); c.globalAlpha = 0.85; const g2 = c.createLinearGradient(h.x - r, h.y - r, h.x + r, h.y + r); g2.addColorStop(0, 'rgba(240,250,255,.85)'); g2.addColorStop(1, 'rgba(120,190,240,.7)'); c.fillStyle = g2; c.beginPath(); c.roundRect(h.x - r, h.y - r, r * 2, r * 2, 6); c.fill(); c.strokeStyle = '#2b6aa0'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(h.x - r + 6, h.y - r + 14); c.lineTo(h.x - r + 14, h.y - r + 6); c.stroke();
    c.strokeStyle = 'rgba(30,80,130,.7)'; c.lineWidth = 1.5; for (let q = 0; q < 4 - h.cube; q++) { c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(h.x + Math.cos(q * 1.7 + 0.4) * r, h.y + Math.sin(q * 1.7 + 0.4) * r); c.stroke(); }
    c.restore(); c.fillStyle = '#e0f2fe'; c.font = '800 12px Segoe UI, sans-serif'; c.textAlign = 'center'; c.fillText('¡Rómpelo!', h.x, h.y - r - 8); }
}
function dhBeamDraw(c, B, t) {
  const h = B.h, at = B.kind === 'atomic', mx = h.x + Math.cos(h.a) * (at ? 30 : 20), my = h.y + Math.sin(h.a) * (at ? 30 : 20), rgb = at ? '120,200,255' : '255,235,120';
  c.save(); c.globalCompositeOperation = 'lighter';
  if (B.t < B.ch) { const k = B.t / B.ch; c.globalAlpha = k; c.drawImage(dhGlow(rgb), mx - 26 * k - 8, my - 26 * k - 8, 52 * k + 16, 52 * k + 16); if (Math.random() < 0.6) { const a = rand(0, TAU); dhP(mx + Math.cos(a) * 40, my + Math.sin(a) * 40, -Math.cos(a) * 90, -Math.sin(a) * 90, 0.4, 4, 2, rgb, true, { drag: 0 }); } c.restore(); return; }
  const k = Math.min(1, (B.t - B.ch) / 0.15) * Math.min(1, (B.T - B.t) / 0.3), ex = h.tx + Math.cos(h.a) * 90, ey = h.ty + Math.sin(h.a) * 90, w = (at ? 26 : 22) * k * (1 + Math.sin(t * 40) * 0.08);
  c.lineCap = 'round'; for (const [ww, col] of [[w * 2.2, `rgba(${rgb},.25)`], [w, `rgba(${rgb},.75)`], [w * 0.42, 'rgba(255,255,255,.95)']]) { c.strokeStyle = col; c.lineWidth = ww; c.beginPath(); c.moveTo(mx, my); c.lineTo(ex, ey); c.stroke(); }
  if (at) { c.strokeStyle = 'rgba(200,240,255,.8)'; c.lineWidth = 2; c.beginPath(); const L = Math.hypot(ex - mx, ey - my), nx = -(ey - my) / L, ny = (ex - mx) / L; for (let s = 0; s <= L; s += 8) { const o = Math.sin(s * 0.06 - t * 30) * w * 0.6, x = mx + (ex - mx) * s / L + nx * o, y = my + (ey - my) * s / L + ny * o; s ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.drawImage(dhGlow(rgb), mx - w * 1.5, my - w * 1.5, w * 3, w * 3); c.drawImage(dhGlow(rgb), h.tx - w * 3, h.ty - w * 3, w * 6, w * 6); c.drawImage(dhGlow('255,255,255'), h.tx - w, h.ty - w, w * 2, w * 2);
  c.restore();
}
function dhRuneDraw(c, R) {
  const k = R.t / R.T, a = Math.min(1, R.t / 0.3) * Math.min(1, (R.T - R.t) / 0.4), r = 50 * Math.min(1, R.t / 0.3);
  c.save(); c.translate(R.x, R.y); c.scale(1, 0.62); c.globalAlpha = a;
  c.globalCompositeOperation = 'lighter'; c.drawImage(dhGlow('255,50,30'), -r * 1.5, -r * 1.5, r * 3, r * 3);
  c.strokeStyle = '#f87171'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.stroke();
  c.rotate(R.t * 2); c.beginPath(); for (let q = 0; q <= 5; q++) { const b = q * TAU * 2 / 5 - Math.PI / 2; q ? c.lineTo(Math.cos(b) * r * 0.78, Math.sin(b) * r * 0.78) : c.moveTo(Math.cos(b) * r * 0.78, Math.sin(b) * r * 0.78); } c.stroke();
  c.restore(); void k;
}
function dhBossDraw(c, B, t) {
  const rh = charById('reyhielo'), it = B.intro > 0 ? 1 - B.intro / 3.2 : 1, z = B.z || 0, sc = 2.3 * (0.4 + 0.6 * Math.min(1, it * 1.5)) * (1 - z * 0.7), fl = 22 + Math.sin(t * 2) * 6;
  const x = B.intro > 0 ? DH_CASTLE.x : B.x, y = (B.intro > 0 ? DH_CASTLE.y - 10 - it * 60 : B.y) + z * 40;
  c.save(); c.globalAlpha = 0.35 * (1 - z); c.fillStyle = '#0c2236'; c.beginPath(); c.ellipse(x + 10, y + fl + 30, 46 * sc / 2.3, 18 * sc / 2.3, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55 + B.fl * 0.4; c.drawImage(dhGlow('150,210,255'), x - 110 * sc / 2.3, y - fl - 110 * sc / 2.3, 220 * sc / 2.3, 220 * sc / 2.3);
  for (let q = 0; q < 6; q++) { const a = t * 1.6 + q * TAU / 6, r2 = 70 * sc / 2.3; c.drawImage(dhGlow('200,240,255'), x + Math.cos(a) * r2 - 8, y - fl + Math.sin(a) * r2 * 0.6 - 8, 16, 16); } c.restore();
  if (Math.random() < 0.3) dhP(x + rand(-40, 40), y - fl + rand(-30, 30), 0, 30, 0.8, 3, 1, '220,245,255', true, { drag: 0 });
  c.save(); if (B.fl > 0.3) c.filter = 'brightness(1.8)'; c.translate(x, y - fl); c.rotate(z * 8); c.translate(-x, -(y - fl)); drawAvatar(rh, x, y - fl, Math.PI / 2 + Math.sin(t) * 0.4, { t, scale: sc, noShadow: true }); c.restore();
}
function dhHud(c) {
  const sm = DHX.aw < 560, sc = sm ? 0.8 : 1; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const panel = (x, y, w, h, r) => { c.fillStyle = 'rgba(10,16,28,.86)'; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.strokeStyle = 'rgba(148,197,235,.35)'; c.lineWidth = 1.5; c.stroke(); };
  const txt = (s, x, y, size, col, a, w) => { c.font = `${w || 800} ${size}px Segoe UI, sans-serif`; c.textAlign = a || 'left'; c.fillStyle = col; c.fillText(s, x, y); };
  c.save(); c.scale(sc, sc); const W = DHX.aw / sc, Hh = DHX.ah / sc, X = W / 2;
  // gotas
  const gx = 12, gy = 12; c.font = '800 24px Segoe UI, sans-serif'; const gw0 = c.measureText(dhFmt(DHS.gotas)).width; c.font = '600 12.5px Segoe UI, sans-serif'; const gw = Math.max(130, gw0, c.measureText(`+${dhFmt(DHX.rate)} por segundo`).width) + 66;
  panel(gx, gy, gw, 62, 14); dhDropDraw(c, gx + 26, gy + 31, 1.5); txt(dhFmt(DHS.gotas), gx + 48, gy + 24, 24, '#e0f2fe'); txt(`+${dhFmt(DHX.rate)} por segundo`, gx + 48, gy + 47, 12.5, '#7dd3fc', 'left', 600);
  // progreso o vida del Rey Hielo
  const bw = Math.min(460, W - gw - 60), bx = Math.max(gx + gw + 30, X - bw / 2);
  if (DHX.boss && DHX.boss.intro <= 0) { const B = DHX.boss, f = Math.max(0, B.hp / B.max); panel(bx - 16, 12, bw + 32, 62, 16); txt('EL REY HIELO', bx + bw / 2, 28, 13, '#bae6fd', 'center'); txt(`${dhFmt(Math.max(0, B.hp))} / ${dhFmt(B.max)}`, bx + bw / 2, 46, 16, '#fff', 'center');
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(bx, 59, bw, 8, 4); c.fill(); const gr = c.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#60a5fa'); gr.addColorStop(1, '#e0f2fe'); c.fillStyle = gr; c.beginPath(); c.roundRect(bx, 59, Math.max(4, bw * f), 8, 4); c.fill(); }
  else { const p = DHS.done ? 1 : dhProg(); panel(bx - 16, 12, bw + 32, 62, 16); txt('REINO HELADO DERRETIDO', bx + bw / 2, 28, 13, '#93c5fd', 'center'); txt(dhPct(p), bx + bw / 2, 47, 22, '#ffffff', 'center');
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(bx, 61, bw, 7, 4); c.fill(); const gr = c.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#38bdf8'); gr.addColorStop(1, '#22c55e'); c.fillStyle = gr; c.beginPath(); c.roundRect(bx, 61, Math.max(4, bw * Math.min(1, p / DH_END)), 7, 4); c.fill(); }
  // avisos
  let ty = 92; if (!(DHX.boss && DHX.boss.intro > 0)) for (const T of DHX.toasts) { const k = T.l / T.L, a = Math.min(1, (1 - k) * 8, k * 4); c.globalAlpha = a; c.font = '800 15px Segoe UI, sans-serif'; const w = Math.max(c.measureText(T.t).width, (c.font = '600 12.5px Segoe UI, sans-serif', c.measureText(T.sub || '').width)) + 34, yy = ty - (1 - Math.min(1, (1 - k) * 8)) * 12;
    panel(X - w / 2, yy, w, T.sub ? 50 : 32, 12); c.strokeStyle = T.c; c.lineWidth = 2; c.stroke(); txt(T.t, X, yy + 17, 15, T.c, 'center'); if (T.sub) txt(T.sub, X, yy + 36, 12.5, '#cbd5e1', 'center', 600); ty += (T.sub ? 58 : 40); }
  c.globalAlpha = 1;
  // minimapa
  if (!DHS.done) { const mw = sm ? 112 : 150, mh = mw * DHH / DHW, mx = 12, my = Hh - mh - 12; panel(mx - 5, my - 5, mw + 10, mh + 10, 9);
    c.save(); c.beginPath(); c.roundRect(mx, my, mw, mh, 5); c.clip(); c.fillStyle = '#2f6a2a'; c.fillRect(mx, my, mw, mh); c.globalAlpha = 0.95; c.drawImage(DH_SILW, mx, my, mw, mh); c.globalAlpha = 1;
    c.fillStyle = '#7dd3fc'; c.fillRect(mx + (DH_CASTLE.x - 150) / DHW * mw, my + (DH_CASTLE.y - 96) / DHH * mh, 300 / DHW * mw, 192 / DHH * mh);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.strokeRect(mx + DHX.cx / DHW * mw, my + DHX.cy / DHH * mh, DHX.aw / DHX.k / DHW * mw, DHX.ah / DHX.k / DHH * mh);
    for (const h of DHX.hs) { c.fillStyle = '#4ade80'; c.beginPath(); c.arc(mx + h.x / DHW * mw, my + h.y / DHH * mh, 2.2, 0, TAU); c.fill(); }
    if (DHX.boss) { c.fillStyle = '#bae6fd'; c.beginPath(); c.arc(mx + DHX.boss.x / DHW * mw, my + DHX.boss.y / DHH * mh, 3.5, 0, TAU); c.fill(); }
    const pl = DHX.pl; c.fillStyle = '#fde047'; c.strokeStyle = '#0c2236'; c.lineWidth = 1.5; c.beginPath(); c.arc(mx + pl.x / DHW * mw, my + pl.y / DHH * mh, 3.5, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  // al empezar
  if (DHX.intro && !DHS.done) { const w = Math.min(560, W - 30), ch = dhChar(); panel(X - w / 2, Hh - 96, w, 74, 14); txt('El Rey Hielo ha congelado todo su reino. ¡Rómpelo!', X, Hh - 72, 16, '#f1f5f9', 'center');
    txt(MOBILE ? 'Muévete con el dedo: tu personaje ataca solo al hielo cercano' : `WASD para moverte · ${dhMelee(ch) ? 'clic para golpear' : 'clic para disparar'} (o Espacio)`, X, Hh - 46, 13.5, '#93c5fd', 'center', 600); }
  // presentación del jefe
  if (DHX.boss && DHX.boss.intro > 0) { const it = 1 - DHX.boss.intro / 3.2, a = Math.min(1, it * 4, DHX.boss.intro * 2); c.globalAlpha = a; const my = Hh * 0.76; c.fillStyle = 'rgba(8,20,40,.55)'; c.fillRect(0, my - 70, W, 140);
    c.font = `900 ${Math.min(64, W / 9)}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#0c2236'; c.strokeText('EL REY HIELO', X, my - 12); const g2 = c.createLinearGradient(0, my - 50, 0, my + 20); g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, '#7dd3fc'); c.fillStyle = g2; c.fillText('EL REY HIELO', X, my - 12);
    txt('¡Ha salido de su castillo! Esquiva su hielo y dale fuerte', X, my + 40, 16, '#bae6fd', 'center', 700); c.globalAlpha = 1; }
  c.restore();
  // joystick del móvil
  const J = DHX.joy; if (J) { c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#e0f2fe'; c.lineWidth = 3; c.beginPath(); c.arc(J.x0, J.y0, 46, 0, TAU); c.stroke(); const dx = J.x - J.x0, dy = J.y - J.y0, d = Math.hypot(dx, dy), m = Math.min(d, 46); c.fillStyle = '#e0f2fe'; c.globalAlpha = 0.6; c.beginPath(); c.arc(J.x0 + (d ? dx / d * m : 0), J.y0 + (d ? dy / d * m : 0), 20, 0, TAU); c.fill(); c.restore(); }
}
function dhDropDraw(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); const gr = c.createLinearGradient(-6, -10, 6, 8); gr.addColorStop(0, '#e0f6ff'); gr.addColorStop(1, '#3b9ee0'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(6, -2, 8, 3, 0, 8); c.bezierCurveTo(-8, 3, -6, -2, 0, -10); c.fill(); c.strokeStyle = '#1b4f80'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-2.5, 0, 1.6, 3, 0.3, 0, TAU); c.fill(); c.restore(); }

// ---------------------------------------------------------------- estación de la base
function dhStationDraw(x, y, t) {
  if (!DH_CASTLE_SPR) { DH_CASTLE_SPR = dhCv(340, 240); dhCastleDraw(DH_CASTLE_SPR.getContext('2d'), 170, 120); }
  const c = ctx; c.save();
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(x - 66, y - 40, 140, 96, 16); c.fill();
  const g = c.createLinearGradient(x - 70, y - 50, x + 70, y + 50); g.addColorStop(0, '#e9f7ff'); g.addColorStop(0.5, '#a7dcf6'); g.addColorStop(1, '#5fa8d8'); c.fillStyle = g; c.beginPath(); c.roundRect(x - 72, y - 48, 144, 96, 16); c.fill(); c.strokeStyle = '#2b5f93'; c.lineWidth = 3; c.stroke();
  c.globalAlpha = 0.55; c.drawImage(DH_CASTLE_SPR, x - 62, y - 44, 124, 88); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 62, y - 30); c.lineTo(x - 50, y - 40); c.stroke();
  c.strokeStyle = 'rgba(40,100,160,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 30, y + 48); c.lineTo(x + 22, y + 26); c.lineTo(x + 34, y + 12); c.stroke();
  if (DH_STP === null) { try { const s = JSON.parse(store('asedio_hielo') || 'null'); DH_STP = s && s.v === 2 ? (s.done ? 1 : s.pct || 0) : 0; } catch (e) { DH_STP = 0; } }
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

// entrada mientras la escena está abierta: el juego no recibe nada
function dhPt(e) { const t = e.touches ? e.touches[0] || e.changedTouches[0] : e; return [t.clientX / ZOOM, t.clientY / ZOOM]; }
window.addEventListener('pointerdown', e => {
  if (!DHX.on || e.target !== cv) return; e.stopPropagation(); if (e.button === 2) return; const [x, y] = dhPt(e); DHX.mx = x; DHX.my = y;
  if (e.pointerType === 'mouse' && !MOBILE) { DHX.over = true; DHX.mdown = true; }
  else if (!DHX.joy) DHX.joy = { id: e.pointerId, x0: x, y0: y, x, y };
}, true);
window.addEventListener('pointermove', e => {
  if (!DHX.on) return; const [x, y] = dhPt(e);
  if (DHX.joy && e.pointerId === DHX.joy.id) { DHX.joy.x = x; DHX.joy.y = y; return; }
  if (e.pointerType === 'mouse') { DHX.mx = x; DHX.my = y; DHX.over = e.target === cv && !MOBILE; }
}, true);
for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, e => { if (DHX.joy && e.pointerId === DHX.joy.id) DHX.joy = null; if (e.pointerType === 'mouse') DHX.mdown = false; }, true);
window.addEventListener('blur', () => { DHX.mdown = false; DHX.joy = null; DHX.keys.clear(); });
for (const ev of ['mousedown', 'touchstart', 'touchmove', 'touchend', 'contextmenu']) window.addEventListener(ev, e => { if (DHX.on && e.target === cv) { e.stopPropagation(); if (e.cancelable && ev !== 'mousedown') e.preventDefault(); } }, { capture: true, passive: false });
window.addEventListener('keydown', e => {
  if (!DHX.on) return; e.stopPropagation(); if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.code === 'Escape') { if (dhCardOpen() && !DHS.done) dhCardClose(); else dhClose(); return; }
  if (e.code === 'KeyM') { SFX.muted = !SFX.muted; store('asedio_mute', SFX.muted ? '1' : '0'); }
  if (!dhCardOpen()) DHX.keys.add(e.code);
}, true);
window.addEventListener('keyup', e => { if (!DHX.on) return; e.stopPropagation(); DHX.keys.delete(e.code); }, true);
window.addEventListener('pagehide', () => { if (DHX.on) dhSave(); });
document.addEventListener('visibilitychange', () => { if (DHX.on && document.hidden) dhSave(); });
