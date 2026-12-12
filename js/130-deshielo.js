'use strict';
// =============================================================== modo incremental «Derretir el Reino Helado» (prefijo dh)
// El Rey Hielo ha congelado todo su reino: un glaciar cubre el mapa y se empieza con una cerilla. Cada clic derrite un poco
// y da gotas; con las gotas se compran herramientas (más gotas por clic) y se contratan ayudantes (personajes que tengas del
// gachapón) que derriten solos. Al llegar al 100 % sale el Rey Hielo de su castillo como jefe final.
// Escena aparte: mientras está abierta, frame() solo llama a dhFrame. Se guarda en asedio_hielo.
const DHW = 1400, DHH = 1000;          // tamaño del mundo del modo
const DH_MW = 700, DH_MH = 500;        // rejilla de la máscara del hielo (1 celda = 2 px del mundo)
const DH_TOTAL = 4e10;                 // gotas que hay que derretir para llegar al 100 %
const DH_CASTLE = { x: 700, y: 430 };
const DH_TOOLS = [
  { id: 'cerilla', name: 'Cerilla', p: 1, c: 0, sub: 'Una cerilla contra un glaciar' },
  { id: 'mechero', name: 'Mechero', p: 5, c: 60, sub: 'Llama que no se apaga' },
  { id: 'secador', name: 'Secador de pelo', p: 30, c: 1500, sub: 'Aire caliente a tope' },
  { id: 'soplete', name: 'Soplete', p: 200, c: 4e4, sub: 'Llama azul de taller' },
  { id: 'lanzallamas', name: 'Lanzallamas', p: 1500, c: 1.2e6, sub: 'Esto ya es otra cosa' },
  { id: 'lava', name: 'Cubo de lava', p: 12000, c: 1.5e7, sub: 'Recién sacada de un volcán' },
  { id: 'sol', name: 'Sol de bolsillo', p: 1e5, c: 2.5e8, sub: 'No lo mires directamente' },
];
// ayudantes: solo se contratan si tienes el personaje (gachapón). Cada nivel suma su producción; a los niveles 10, 25, 50… la duplica
const DH_HELP = [
  { id: 'escopetera', g: 0.5, c: 15, how: 'Aliento de dragón', fx: 'cone', home: [330, 770] },
  { id: 'mago', g: 4, c: 110, how: 'Bolas de fuego', fx: 'ball', home: [1090, 790] },
  { id: 'kai', g: 25, c: 1200, how: 'Spinjitzu de fuego', fx: 'spin', home: [230, 330] },
  { id: 'demonio', g: 150, c: 13000, how: 'Círculo infernal', fx: 'rune', home: [1190, 320] },
  { id: 'bakugo', g: 900, c: 1.5e5, how: 'Explosiones', fx: 'boom', home: [700, 870] },
  { id: 'lich', g: 6000, c: 1.2e6, how: 'Fuego verde', fx: 'green', home: [470, 590] },
  { id: 'vegeta', g: 4e4, c: 1e7, how: 'Final Flash', fx: 'beam', home: [940, 600] },
  { id: 'kaiju', g: 3e5, c: 9e7, how: 'Rayo atómico', fx: 'atomic', home: [700, 120] },
];
const DH_DELAY = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35];   // cuándo empieza a derretirse la zona de cada uno
const DH_MILES = [10, 25, 50, 100, 150, 200];
const DH_MOBS = [['zombi', 140, 560, 0.4], ['tanque', 560, 760, -0.3], ['corredor', 990, 690, 1.2], ['babosa', 380, 420, -0.8], ['escupidor', 1250, 560, 0.2],
  ['golem', 160, 150, 0.9], ['blindado', 880, 860, 2.2], ['zombi', 1260, 860, -2.5], ['saltador', 470, 120, 1.7], ['arquero', 1030, 150, -1.2],
  ['nigromante', 1290, 120, 0.5], ['corredor', 60, 900, 2.6], ['chaman', 820, 260, -0.4], ['tanque', 1100, 440, 3.0], ['kamikaze', 300, 940, 0.8], ['zombi', 580, 300, 1.1]];

let DHS = null;   // partida guardada
const DHX = { on: false, built: false, t: 0, k: 1, ax: 0, ay: 0, aw: 0, ah: 0, ox: 0, oy: 0, mx: -1, my: -1, over: false, hold: 0, holdT: 0,
  parts: [], texts: [], rings: [], beams: [], shots: [], runes: [], holes: [], toasts: [], mobs: [], hs: [], dl: [], tv: -1, maskT: 0, saveT: 0,
  shake: 0, flash: 0, qty: 1, boss: null, win: null, intro: 1, sndT: 0, shopT: 0 };

// ---------------------------------------------------------------- guardado y cuentas
function dhNew() { return { v: 1, gotas: 0, total: 0, tool: 0, tl: 1, lv: {}, freed: 0, clicks: 0, play: 0, last: Date.now(), boss: 0, bossHp: 0, bossMax: 0, done: 0 }; }
function dhLoad() { try { const s = JSON.parse(store('asedio_hielo') || 'null'); DHS = s && s.v === 1 ? Object.assign(dhNew(), s) : dhNew(); } catch (e) { DHS = dhNew(); } }
function dhSave() { if (!DHS) return; DHS.last = Date.now(); store('asedio_hielo', JSON.stringify(DHS)); }
function dhMult(n) { let m = 1; for (const k of DH_MILES) if (n >= k) m *= 2; return m; }
function dhLv(i) { return DHS.lv[DH_HELP[i].id] || 0; }
function dhHelpGps(i) { const n = dhLv(i); return DH_HELP[i].g * n * dhMult(n); }
function dhGps(onlyActive) { let s = 0; for (let i = 0; i < DH_HELP.length; i++) { if (onlyActive) { const h = DHX.hs.find(q => q.i === i); if (h && h.ice > 0) continue; } s += dhHelpGps(i); } return s; }
function dhClickP() { const T = DH_TOOLS[DHS.tool]; return T.p * (1 + 0.5 * (DHS.tl - 1)); }
function dhToolLvCost() { return Math.max(15, DH_TOOLS[DHS.tool].c) * 0.5 * Math.pow(1.55, DHS.tl - 1); }
function dhHelpCost(i, n) { const r = 1.15, c0 = DH_HELP[i].c * Math.pow(r, dhLv(i)); return c0 * (Math.pow(r, n) - 1) / (r - 1); }
function dhMaxBuy(i) { let n = 0; while (n < 500 && dhHelpCost(i, n + 1) <= DHS.gotas) n++; return n; }
function dhProg() { return Math.min(1, DHS.total / DH_TOTAL); }
function dhFmt(n) {
  if (!isFinite(n)) n = 0;
  if (n < 1000) return (n < 10 && n % 1 > 0.05 ? n.toFixed(1) : Math.floor(n).toString()).replace('.', ',');
  for (const [v, s] of [[1e12, ' B'], [1e9, ' mil M'], [1e6, ' M'], [1e3, ' K']]) if (n >= v) { const x = n / v; return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + s; }
}
function dhPct(p) {
  const v = p * 100; if (v >= 100) return '100 %';
  if (v >= 99.999) return '99,999 %';
  if (v >= 1) return v.toFixed(3).replace('.', ',') + ' %';
  const d = v <= 0 ? 8 : Math.min(10, Math.max(3, 2 - Math.floor(Math.log10(v))));
  return v.toFixed(d).replace('.', ',') + ' %';
}
function dhTime(s) { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`; }
function dhFew() { return OPT.fx === 'bajo' || (typeof autoFew !== 'undefined' && autoFew); }

// ---------------------------------------------------------------- texturas (se hacen una vez al entrar)
let DH_MEADOW = null, DH_ICE = null, DH_CUT = null, DH_MASK = null, DH_WET = null, DH_SILB = null, DH_SILW = null, DH_CASTLE_SPR = null;
let DH_F = null, DH_SORT = null, DH_K = 1, DH_BAND = 0.01, DH_ID = null, DH_IDW = null, DH_CHUNKS = [];
const DH_SPR = {};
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
  // --- campo de deshielo: qué zonas se derriten antes (cada ayudante tiene su zona; el castillo, lo último)
  const n1 = dhNoise(21), n2 = dhNoise(37); DH_F = new Float32Array(DH_MW * DH_MH);
  for (let j = 0; j < DH_MH; j++) for (let i = 0; i < DH_MW; i++) {
    const x = i * 2 + 1, y = j * 2 + 1; let f = 9;
    for (let k = 0; k < DH_HELP.length; k++) { const h = DH_HELP[k].home, d = Math.hypot(x - h[0], y - h[1]) / 1000 + DH_DELAY[k]; if (d < f) f = d; }
    const nz = n1(x / 110, y / 110) * 0.6 + n1(x / 45 + 7, y / 45) * 0.3 + n2(x / 16, y / 16) * 0.1;
    const cdx = (x - DH_CASTLE.x) / 190, cdy = (y - DH_CASTLE.y) / 140;
    DH_F[j * DH_MW + i] = f + nz * 0.16 + 0.55 * Math.exp(-(cdx * cdx + cdy * cdy) * 0.5);
  }
  DH_SORT = Float32Array.from(DH_F).sort();
  let gs = 0, gn = 0; for (let j = 1; j < DH_MH - 1; j += 3) for (let i = 1; i < DH_MW - 1; i += 3) { const o = j * DH_MW + i; gs += Math.abs(DH_F[o + 1] - DH_F[o - 1]) + Math.abs(DH_F[o + DH_MW] - DH_F[o - DH_MW]); gn += 4; }
  const grad = gs / gn; DH_K = 1 / (grad * 1.4); DH_BAND = grad * 22;
  DH_MASK = dhCv(DH_MW, DH_MH); DH_WET = dhCv(DH_MW, DH_MH); DH_SILB = dhCv(DH_MW, DH_MH); DH_SILW = dhCv(DH_MW, DH_MH); DH_CUT = dhCv(DHW, DHH);
  DH_ID = DH_MASK.getContext('2d').createImageData(DH_MW, DH_MH); DH_IDW = DH_WET.getContext('2d').createImageData(DH_MW, DH_MH);
  // trozos de hielo sueltos que flotan junto al borde
  { const rn = dhRng(77); DH_CHUNKS = []; for (let i = 0; i < 260; i++) { const x = 20 + rn() * (DHW - 40), y = 20 + rn() * (DHH - 40); DH_CHUNKS.push({ x, y, s: 3 + rn() * 8, a: rn() * 6, f: dhFAt(x, y) }); } }
}
function dhFAt(x, y) { const i = clamp(Math.round((x - 1) / 2), 0, DH_MW - 1), j = clamp(Math.round((y - 1) / 2), 0, DH_MH - 1); return DH_F[j * DH_MW + i]; }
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
// rehace la máscara del hielo para el progreso actual (como mucho unas 8 veces por segundo)
function dhVisT() { const p = dhProg(); if (p <= 0) return DH_SORT[0] - 1; if (p >= 1) return DH_SORT[DH_SORT.length - 1] + 1; const pv = Math.pow(p, 0.55); return DH_SORT[Math.min(DH_SORT.length - 1, Math.floor(pv * DH_SORT.length))]; }
function dhRemask(force) {
  const t = dhVisT(); if (!force && (t === DHX.tv || DHX.t - DHX.maskT < 0.12)) return; DHX.tv = t; DHX.maskT = DHX.t;
  const A = DH_ID.data, W = DH_IDW.data, K = DH_K, F = DH_F, wb = DH_BAND * 0.55;
  for (let o = 0, n = F.length; o < n; o++) { const f = F[o], a = (f - t) * K; A[o * 4 + 3] = a <= 0 ? 0 : a >= 1 ? 255 : a * 255; const w = (f - t + wb) * K; W[o * 4 + 3] = w <= 0 ? 0 : w >= 1 ? 255 : w * 255; }
  DH_MASK.getContext('2d').putImageData(DH_ID, 0, 0); DH_WET.getContext('2d').putImageData(DH_IDW, 0, 0);
  const tint = (c, col) => { const g = c.getContext('2d'); g.clearRect(0, 0, DH_MW, DH_MH); g.globalCompositeOperation = 'source-over'; g.drawImage(DH_MASK, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, DH_MW, DH_MH); g.globalCompositeOperation = 'source-over'; };
  tint(DH_SILB, '#0c2236'); tint(DH_SILW, '#ffffff');
  { const g = DH_WET.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1d3b2c'; g.fillRect(0, 0, DH_MW, DH_MH); g.globalCompositeOperation = 'source-over'; }
  const g = DH_CUT.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, DHW, DHH); g.drawImage(DH_ICE, 0, 0); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(DH_MASK, 0, 0, DHW, DHH); g.globalCompositeOperation = 'source-over';
}
function dhIceAt(x, y) { return DHX.tv !== -1 && dhFAt(x, y) > DHX.tv; }

// ---------------------------------------------------------------- efectos
function dhP(x, y, vx, vy, life, r, r1, col, add, o) { if (DHX.parts.length > (dhFew() ? 280 : 900)) return; DHX.parts.push(Object.assign({ x, y, vx, vy, l: life, L: life, r, r1, c: col, add, drag: 1.5, up: 0 }, o || {})); }
function dhText(x, y, s, col, size, life) { if (DHX.texts.length > 40) DHX.texts.shift(); DHX.texts.push({ x, y, s, c: col || '#e0f2fe', z: size || 15, l: life || 1.1, L: life || 1.1 }); }
function dhRing(x, y, r0, r1, life, col, w) { DHX.rings.push({ x, y, r0, r1, l: life, L: life, c: col, w: w || 3 }); }
function dhSteam(x, y, n) { for (let i = 0; i < n; i++) dhP(x + rand(-14, 14), y + rand(-8, 8), rand(-18, 18), rand(-50, -20), rand(0.8, 1.5), rand(8, 14), rand(22, 34), 'steam', false, { drag: 1 }); }
function dhFire(x, y, n, spd, rgb, size) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(0.3, 1) * spd; dhP(x, y, Math.cos(a) * s, Math.sin(a) * s - 20, rand(0.3, 0.6), (size || 10) * rand(0.6, 1.2), (size || 10) * 0.3, rgb || '255,150,40', true, { drag: 3 }); } }
function dhSnd(kind, big) {
  const a = audio(); if (!a) return;
  try {
    if (kind === 'click') { if (a.currentTime - DHX.sndT < 0.06) return; DHX.sndT = a.currentTime; noiseBurst(a, 0.09 + big * 0.03, 0.035 + big * 0.008, 'highpass', 3200 - big * 300); tone(a, 'sine', 420 - big * 30, 150, 0.08, 0.02); }
    else if (kind === 'buy') { tone(a, 'sine', 660, 990, 0.12, 0.05); tone(a, 'triangle', 990, 1320, 0.14, 0.03, 0.08); }
    else if (kind === 'hire') { [523, 659, 784].forEach((f, i) => tone(a, 'triangle', f, f, 0.18, 0.045, i * 0.07)); noiseBurst(a, 0.2, 0.04, 'highpass', 4000, 0.15); }
    else if (kind === 'free') { noiseBurst(a, 0.25, 0.08, 'highpass', 4500); tone(a, 'sine', 2600, 900, 0.25, 0.03); tone(a, 'triangle', 300, 520, 0.2, 0.04, 0.12); }
    else if (kind === 'boom') { noiseBurst(a, 0.35, 0.05, 'lowpass', 600); }
    else if (kind === 'beam') { tone(a, 'sawtooth', 140, 420, 0.5, 0.025, 0, 1400); noiseBurst(a, 0.6, 0.03, 'bandpass', 1200); }
    else if (kind === 'freeze') { noiseBurst(a, 0.4, 0.06, 'highpass', 3500); tone(a, 'sine', 1800, 600, 0.35, 0.03); }
    else if (kind === 'crack') { noiseBurst(a, 0.12, 0.06, 'highpass', 2500); tone(a, 'triangle', 900, 400, 0.1, 0.03); }
  } catch (e) { }
}
// golpe de la herramienta en un punto
function dhToolFx(x, y, onIce) {
  const ti = DHS.tool, few = dhFew();
  const rgb = ti === 3 ? '110,170,255' : ti === 5 ? '255,90,30' : ti === 6 ? '255,240,170' : '255,150,40';
  if (ti === 2) { for (let k = 0; k < 3; k++) DHX.rings.push({ x: x - 30, y: y + 22, r0: 10 + k * 12, r1: 70 + k * 18, l: 0.35 + k * 0.08, L: 0.35 + k * 0.08, c: 'rgba(255,190,120,.7)', w: 3, arc: [-1.25, -0.25] }); }
  dhFire(x, y, few ? 3 : 4 + ti * 2, 60 + ti * 30, rgb, 8 + ti * 3);
  if (ti === 5) for (let k = 0; k < 5; k++) { const a = rand(0, TAU); dhP(x, y, Math.cos(a) * rand(40, 120), Math.sin(a) * rand(40, 120) - 60, 0.6, 5, 3, '255,80,20', false, { solid: '#f97316', grav: 300 }); }
  if (ti >= 3) dhRing(x, y, 6, 26 + ti * 8, 0.3, ti === 3 ? '#93c5fd' : '#fde68a', 2.5);
  if (ti === 6) { DHX.flash = Math.max(DHX.flash, 0.15); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; dhP(x, y, Math.cos(a) * 260, Math.sin(a) * 260, 0.25, 6, 2, '255,250,200', true, { drag: 4 }); } }
  if (onIce) { dhSteam(x, y - 6, few ? 1 : 2 + (ti > 2)); if (DHX.holes.length > 26) DHX.holes.shift(); DHX.holes.push({ x, y, r: 13 + ti * 5 + rand(-1, 2), s: Math.random() * 1e6 | 0, l: 5, L: 5 }); }
}

// ---------------------------------------------------------------- abrir y cerrar
function dhOpen() {
  if (net.role) { addText(me.x, me.y - 40, 'El Reino Helado solo se juega sin conexión', '#94a3b8', 14, true, 1.4); return; }
  dhLoad(); dhBuild();
  DHX.on = true; DHX.t = 0; DHX.tv = -1; lobbyPanel = 'deshielo'; keys.clear(); tappedKeys.clear(); mouse.down = false;
  for (const k of ['parts', 'texts', 'rings', 'beams', 'shots', 'runes', 'holes', 'toasts', 'mobs', 'dl']) DHX[k].length = 0;
  DHX.hs = []; DHX.boss = null; DHX.win = null; DHX.flash = 0; DHX.shake = 0; DHX.hold = 0;
  DHX.intro = DHS.clicks < 12 && DHS.total < 50 ? 1 : 0;
  document.body.classList.add('dh-on'); $('dhShop').classList.add('show'); dhShopBuild();
  dhRemask(true); dhSyncHelpers(true);
  // lo que han derretido los ayudantes mientras no estabas (como mucho 8 h)
  const away = (Date.now() - (DHS.last || Date.now())) / 1000, gps = dhGps(false);
  if (!DHS.done && !DHS.boss && away > 30 && gps > 0) { const s = Math.min(away, 8 * 3600), got = Math.min(gps * s, Math.max(0, DH_TOTAL - DHS.total)); DHS.gotas += got; DHS.total += got;
    dhCard('❄ Mientras no estabas…', `Tus ayudantes han seguido derritiendo durante ${dhTime(s)}.<br><b class="dh-big">+${dhFmt(got)}</b> gotas`, [['¡Bien!', dhCardClose]]); dhRemask(true); }
  if (DHS.boss === 1) dhBossStart(true);
  if (DHS.done) dhEndCard();
  sfx('pickup');
}
function dhClose() {
  dhSave(); DHX.on = false; lobbyPanel = null; keys.clear(); tappedKeys.clear(); mouse.down = false; cv.style.cursor = '';
  document.body.classList.remove('dh-on'); $('dhShop').classList.remove('show'); dhCardClose();
}
function dhCard(title, html, btns) {
  const c = $('dhCard'); c.innerHTML = `<div class="dh-cardin"><h3>${title}</h3><p>${html}</p><div class="dh-btns"></div></div>`; const b = c.querySelector('.dh-btns');
  for (const [txt, fn, cls] of btns) { const e = document.createElement('button'); e.className = 'btn' + (cls ? ' ' + cls : ''); e.textContent = txt; e.addEventListener('click', fn); b.appendChild(e); }
  c.classList.add('show');
}
function dhCardClose() { const c = $('dhCard'); if (c) c.classList.remove('show'); }
function dhEndCard() {
  dhCard('🌷 ¡Has derretido el Reino Helado!', `Del glaciar no queda ni un cubito, y el Rey Hielo ha vuelto corriendo a su montaña.<br>Tiempo: <b>${dhTime(DHS.play)}</b> · Clics: <b>${DHS.clicks.toLocaleString('es-ES')}</b> · Gotas: <b>${dhFmt(DHS.total + (DHS.bossMax || 0))}</b>`,
    [['Seguir mirando', dhCardClose], ['Volver a la base', dhClose, 'primary'], ['Empezar de nuevo', () => dhCard('¿Volver a congelarlo todo?', 'Se borra el progreso de este modo (no toca tus monedas ni tus personajes).', [['No', dhEndCard], ['Sí, otra vez', dhReset, 'primary']])]]);
}
function dhReset() { DHS = dhNew(); dhSave(); dhCardClose(); DHX.hs = []; DHX.boss = null; DHX.win = null; DHX.mobs.length = 0; DHX.intro = 1; DHX.tv = -1; dhRemask(true); dhShopBuild(); dhSnd('freeze'); }

// ---------------------------------------------------------------- tienda (HTML)
const DH_DROP_SVG = '<svg class="dh-drop" viewBox="-9 -11 18 21"><defs><linearGradient id="dhdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f6ff"/><stop offset="1" stop-color="#3b9ee0"/></linearGradient></defs><path d="M0 -10 C6 -2 8 3 0 8 C-8 3 -6 -2 0 -10Z" fill="url(#dhdg)" stroke="#1b4f80" stroke-width="1.5"/></svg>';
function dhShopBuild() {
  const T = $('dhTools'), H = $('dhHelpers'); T.innerHTML = ''; H.innerHTML = '';
  DH_TOOLS.forEach((tl, i) => { const b = document.createElement('button'); dhSet(b, 'className', 'dh-it'); b.dataset.i = i;
    b.innerHTML = `<canvas width="88" height="88"></canvas><div class="dh-tx"><b></b><small></small></div><div class="dh-pr"><span class="dh-lv"></span><span class="dh-c"></span></div>`;
    b.addEventListener('click', () => dhBuyTool(i)); T.appendChild(b);
    const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); dhToolIcon(g, tl.id, 22, 24, 1, 0); });
  DH_HELP.forEach((h, i) => { const b = document.createElement('button'); dhSet(b, 'className', 'dh-it'); b.dataset.i = i;
    b.innerHTML = `<canvas width="88" height="88"></canvas><div class="dh-tx"><b></b><small></small></div><div class="dh-pr"><span class="dh-lv"></span><span class="dh-c"></span></div>`;
    b.addEventListener('click', () => dhHire(i)); H.appendChild(b);
    const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); withCtx(g, () => drawAvatar(charById(h.id), 22, 23, 0.6, { t: 1.3, scale: h.id === 'kaiju' ? 0.42 : 0.82, noShadow: true })); });
  for (const q of document.querySelectorAll('#dhQty button')) q.classList.toggle('on', String(DHX.qty) === q.dataset.q);
  dhShopUpdate();
}
function dhSet(el, k, v) { if (el['_' + k] !== v) { el['_' + k] = v; el[k] = v; } }
function dhShopUpdate() {
  if (!DHS) return; const G = DHS.gotas;
  dhSet($('dhGotas'), 'innerHTML', `${DH_DROP_SVG} <b>${dhFmt(G)}</b>`);
  for (const b of $('dhTools').children) { const i = +b.dataset.i, tl = DH_TOOLS[i], own = i <= DHS.tool, cur = i === DHS.tool, next = i === DHS.tool + 1, lock = i > DHS.tool + 1;
    const cost = cur ? dhToolLvCost() : tl.c, can = !lock && !(own && !cur) && G >= cost; dhSet(b.style, 'display', (own && !cur) || i > DHS.tool + 3 ? 'none' : '');
    dhSet(b, 'className', 'dh-it' + (lock ? ' lock' : '') + (own && !cur ? ' old' : '') + (cur ? ' own' : '') + (can ? ' can' : ''));
    dhSet(b.querySelector('b'), 'textContent', lock ? '???' : tl.name);
    dhSet(b.querySelector('small'), 'textContent', lock ? 'Sigue derritiendo para descubrirla' : cur ? `${dhFmt(dhClickP())} gotas por clic · mejorar: +50 %` : own ? 'Ya tienes algo mejor' : `${dhFmt(tl.p)} gotas por clic`);
    dhSet(b.querySelector('.dh-lv'), 'textContent', cur ? `Nv. ${DHS.tl}` : '');
    dhSet(b.querySelector('.dh-c'), 'innerHTML', lock || (own && !cur) ? '' : `${DH_DROP_SVG}${dhFmt(cost)}`); }
  for (const b of $('dhHelpers').children) { const i = +b.dataset.i, h = DH_HELP[i], c = charById(h.id), have = isUnlocked(h.id), n = dhLv(i);
    const seen = n > 0 || DHS.total >= h.c * 0.3 || i === 0, q = DHX.qty === 'max' ? Math.max(1, dhMaxBuy(i)) : DHX.qty, cost = dhHelpCost(i, q), can = have && seen && G >= cost;
    const prevSeen = i === 0 || dhLv(i - 1) > 0 || DHS.total >= DH_HELP[i - 1].c * 0.3; dhSet(b.style, 'display', !seen && !prevSeen ? 'none' : '');
    dhSet(b, 'className', 'dh-it' + (!seen ? ' lock' : '') + (seen && !have ? ' nochar' : '') + (n ? ' own' : '') + (can ? ' can' : ''));
    dhSet(b.querySelector('b'), 'textContent', seen ? c.name : '???');
    const nx = DH_MILES.find(m => m > n);
    dhSet(b.querySelector('small'), 'textContent', !seen ? 'Sigue derritiendo para descubrirlo' : !have ? 'Consíguelo en el gachapón' : n ? `${h.how} · ${dhFmt(dhHelpGps(i))}/s${nx ? ` · ×2 al nivel ${nx}` : ''}` : `${h.how} · ${dhFmt(h.g)} gotas/s`);
    dhSet(b.querySelector('.dh-lv'), 'textContent', n ? `Nv. ${n}` : '');
    dhSet(b.querySelector('.dh-c'), 'innerHTML', seen && have ? `${q > 1 ? `<i>×${q}</i> ` : ''}${DH_DROP_SVG}${dhFmt(cost)}` : seen ? '🔒' : ''); }
  $('dhDone').style.display = DHS.done ? '' : 'none';
}
function dhBuyTool(i) {
  if (DHS.done) return;
  if (i === DHS.tool) { const c = dhToolLvCost(); if (DHS.gotas < c) return dhNoMoney(); DHS.gotas -= c; DHS.tl++; dhSnd('buy'); dhToast(`${DH_TOOLS[i].name} · nivel ${DHS.tl}`, `${dhFmt(dhClickP())} gotas por clic`, '#7dd3fc'); }
  else if (i === DHS.tool + 1) { const c = DH_TOOLS[i].c; if (DHS.gotas < c) return dhNoMoney(); DHS.gotas -= c; DHS.tool = i; DHS.tl = 1; dhSnd('hire'); dhToast(`¡Nueva herramienta: ${DH_TOOLS[i].name}!`, DH_TOOLS[i].sub, '#fde68a'); DHX.flash = 0.25; }
  else return;
  dhShopUpdate(); dhSave();
}
function dhHire(i) {
  if (DHS.done) return; const h = DH_HELP[i];
  if (!isUnlocked(h.id)) { dhToast('Todavía no tienes a ' + charById(h.id).name, 'Sale en el gachapón de la base', '#f472b6'); return; }
  const q = DHX.qty === 'max' ? dhMaxBuy(i) : DHX.qty; if (q < 1) return dhNoMoney(); const c = dhHelpCost(i, q); if (DHS.gotas < c) return dhNoMoney();
  const n0 = dhLv(i); DHS.gotas -= c; DHS.lv[h.id] = n0 + q;
  if (!n0) { dhToast(`¡${charById(h.id).name} se une!`, h.how, '#4ade80'); dhSnd('hire'); } else dhSnd('buy');
  const m = DH_MILES.find(k => n0 < k && n0 + q >= k); if (m) dhToast(`${charById(h.id).name} · nivel ${m}`, '¡Derrite el doble!', '#fde68a');
  dhSyncHelpers(false); const H = DHX.hs.find(q2 => q2.i === i); if (H) { H.pop = 1; dhRing(H.x, H.y, 10, 60, 0.5, '#4ade80', 3); }
  dhShopUpdate(); dhSave();
}
function dhNoMoney() { dhSnd('crack'); const e = $('dhGotas'); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); }
function dhToast(t, sub, col) { DHX.toasts.push({ t, sub, c: col || '#e0f2fe', l: 3.2, L: 3.2 }); if (DHX.toasts.length > 4) DHX.toasts.shift(); }
{ const q = $('dhQty'); if (q) q.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; DHX.qty = b.dataset.q === 'max' ? 'max' : +b.dataset.q; for (const x of q.children) x.classList.toggle('on', x === b); dhShopUpdate(); }); }
{ const b = $('dhBack'); if (b) b.addEventListener('click', dhClose); }

// ---------------------------------------------------------------- ayudantes en el mapa
function dhSyncHelpers(init) {
  for (let i = 0; i < DH_HELP.length; i++) if (dhLv(i) > 0 && !DHX.hs.some(h => h.i === i)) {
    const [x, y] = DH_HELP[i].home; DHX.hs.push({ i, x, y, a: -Math.PI / 2, tx: x, ty: y - 80, look: 0, cd: rand(0.2, 1), act: 0, txT: rand(0, 1.2), ice: 0, cube: 0, walk: 0, pop: init ? 0 : 1 });
  }
}
function dhFindIce(h) {   // el punto de hielo más cercano (anillos de muestras)
  if (DHX.boss && DHX.boss.hp > 0) { h.tx = DHX.boss.x; h.ty = DHX.boss.y; return; }
  for (let r = 50; r <= 700; r += 30) { const n = 10 + (r / 18 | 0), a0 = h.i * 0.7; for (let k = 0; k < n; k++) { const a = a0 + k * TAU / n, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (x < 10 || y < 10 || x > DHW - 10 || y > DHH - 10) continue; if (dhIceAt(x, y)) { h.tx = x; h.ty = y; return; } } }
  h.tx = DH_CASTLE.x + rand(-80, 80); h.ty = DH_CASTLE.y + rand(-50, 50);
}
function dhHelperTick(h, dt) {
  const H = DH_HELP[h.i], few = dhFew(); h.pop = Math.max(0, h.pop - dt * 2);
  if (h.ice > 0) { h.ice -= dt; if (h.ice <= 0) { h.cube = 0; dhIceBreak(h.x, h.y); } return; }
  if (DHS.done) {   // todo derretido: pasean por la pradera y celebran
    h.look -= dt; if (h.look <= 0) { h.look = rand(2, 4); h.tx = clamp(h.x + rand(-160, 160), 40, DHW - 40); h.ty = clamp(h.y + rand(-120, 120), 40, DHH - 40); if (Math.random() < 0.4) dhText(h.x, h.y - 34, ['¡Bien!', '♪', '¡Primavera!', '¡Hecho!'][Math.random() * 4 | 0], '#fde68a', 14, 1.2); }
    const ex = h.tx - h.x, ey = h.ty - h.y, ed = Math.hypot(ex, ey); h.walk = 0; if (ed > 8) { h.x += ex / ed * 40 * dt; h.y += ey / ed * 40 * dt; h.walk = 1; h.a = Math.atan2(ey, ex); } h.act = 0; return; }
  h.look -= dt; if (h.look <= 0) { h.look = 1.2; dhFindIce(h); }
  const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy), want = H.fx === 'spin' ? 40 : H.fx === 'beam' || H.fx === 'atomic' ? 260 : 150;
  h.walk = 0; if (d > want + 50 && !h.act) { const sp = 70 * dt; h.x += dx / d * sp; h.y += dy / d * sp; h.walk = 1; }
  if (Math.hypot(h.x - DH_CASTLE.x, (h.y - DH_CASTLE.y) * 1.6) < 170 && !(DHX.boss && DHX.boss.hp > 0)) { const a = Math.atan2((h.y - DH_CASTLE.y) * 1.6, h.x - DH_CASTLE.x); h.x = DH_CASTLE.x + Math.cos(a) * 170; h.y = DH_CASTLE.y + Math.sin(a) * 170 / 1.6; }
  h.x = clamp(h.x, 30, DHW - 30); h.y = clamp(h.y, 30, DHH - 30);
  const ta = Math.atan2(dy, dx); let da = ta - h.a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; h.a += da * Math.min(1, dt * 6);
  // ataque de cada uno
  const hx = h.x + Math.cos(h.a) * 22, hy = h.y + Math.sin(h.a) * 22, tx = h.tx, ty = h.ty, inR = d < want + 120;
  h.cd -= dt; if (h.act > 0) h.act -= dt;
  if (H.fx === 'cone' && inR) { for (let k = 0; k < (few ? 1 : 2); k++) { const a = h.a + rand(-0.22, 0.22), sp = rand(240, 330); dhP(hx, hy, Math.cos(a) * sp, Math.sin(a) * sp, Math.min(0.8, d / sp), rand(6, 9), rand(18, 26), Math.random() < 0.3 ? '255,240,170' : '255,140,40', true, { drag: 0.6 }); } if (Math.random() < dt * 4) dhSteam(tx, ty, 1); }
  if (h.cd > 0 || !inR) return;
  if (H.fx === 'ball') { h.cd = 1.1; DHX.shots.push({ x0: hx, y0: hy, x1: tx + rand(-25, 25), y1: ty + rand(-25, 25), t: 0, T: 0.55, kind: 'fire' }); }
  else if (H.fx === 'spin') { h.cd = 2.8; h.act = 1.4; }
  else if (H.fx === 'rune') { h.cd = 2.2; DHX.runes.push({ x: tx + rand(-20, 20), y: ty + rand(-20, 20), t: 0, T: 1.6 }); }
  else if (H.fx === 'boom') { h.cd = 0.85; const x = tx + rand(-35, 35), y = ty + rand(-35, 35); dhBoom(x, y, 1); }
  else if (H.fx === 'green') { h.cd = 1.5; for (let k = 0; k < 3; k++) DHX.dl.push({ t: k * 0.12, x: tx + rand(-40, 40), y: ty + rand(-30, 30) }); }
  else if (H.fx === 'beam') { h.cd = 3.6; h.act = 1.9; DHX.beams.push({ h, t: 0, T: 1.9, ch: 0.6, kind: 'flash' }); }
  else if (H.fx === 'atomic') { h.cd = 4.6; h.act = 2.3; DHX.beams.push({ h, t: 0, T: 2.3, ch: 0.8, kind: 'atomic' }); }
  else h.cd = 1;
}
function dhBoom(x, y, s) {
  const few = dhFew(); dhP(x, y, 0, 0, 0.25, 10 * s, 60 * s, '255,250,220', true, { drag: 0 });
  dhFire(x, y, few ? 5 : 12, 160 * s, '255,140,40', 14 * s); for (let k = 0; k < (few ? 2 : 5); k++) dhP(x + rand(-10, 10), y + rand(-10, 10), rand(-30, 30), rand(-40, -10), rand(0.8, 1.3), 10 * s, 26 * s, 'smoke', false, { drag: 1 });
  dhRing(x, y, 8, 55 * s, 0.35, '#fde68a', 3); dhSteam(x, y, 2); DHX.shake = Math.max(DHX.shake, 2 * s); if (Math.random() < 0.5) dhSnd('boom');
}
function dhPillar(x, y) { for (let k = 0; k < (dhFew() ? 4 : 10); k++) dhP(x + rand(-8, 8), y + rand(-4, 4), rand(-10, 10), rand(-120, -60), rand(0.4, 0.8), rand(7, 11), 3, Math.random() < 0.4 ? '210,255,190' : '90,255,110', true, { drag: 1 }); dhRing(x, y, 4, 26, 0.4, '#4ade80', 2); dhSteam(x, y, 1); }
function dhIceBreak(x, y) { for (let k = 0; k < (dhFew() ? 6 : 14); k++) { const a = rand(0, TAU), s = rand(60, 200); dhP(x, y, Math.cos(a) * s, Math.sin(a) * s, rand(0.4, 0.8), rand(3, 6), 2, 'ice', false, { solid: '#e0f2fe', grav: 0, drag: 3, rot: rand(0, 6) }); } dhRing(x, y, 10, 50, 0.35, '#e0f2fe', 3); dhSnd('crack'); }

// ---------------------------------------------------------------- jefe final: el Rey Hielo
function dhBossStart(resume) {
  if (!resume) { DHS.boss = 1; DHS.bossMax = DHS.bossHp = Math.max(2000, dhGps(false) * 80 + dhClickP() * 300); dhSave(); }
  DHX.boss = { x: DH_CASTLE.x, y: DH_CASTLE.y - 10, hp: DHS.bossHp, max: DHS.bossMax, intro: resume ? 0 : 3.2, atk: 5, fl: 0, z: 0 };
  if (!resume) { DHX.shake = 10; sfx('ult', 'reyhielo'); }
}
function dhBossTick(B, dt) {
  B.fl = Math.max(0, B.fl - dt * 5);
  if (B.intro > 0) { B.intro -= dt; if (Math.random() < dt * 30) { const a = rand(0, TAU); dhP(DH_CASTLE.x + Math.cos(a) * 140, DH_CASTLE.y + Math.sin(a) * 80, -Math.cos(a) * 60, -Math.sin(a) * 60, 0.7, 4, 2, 'ice', false, { solid: '#e0f2fe', drag: 1 }); } DHX.shake = Math.max(DHX.shake, 3); return; }
  const t = DHX.t; B.x = DH_CASTLE.x + Math.sin(t * 0.55) * 200; B.y = DH_CASTLE.y - 20 + Math.sin(t * 1.1) * 80;
  // daño de los ayudantes que no están congelados
  const dps = dhGps(true); if (B.hp > 0) { B.hp -= dps * dt; B.hpT = (B.hpT || 0) + dt; if (B.hpT > 0.7 && dps > 0) { B.hpT = 0; dhText(B.x + rand(-40, 40), B.y - 70, '-' + dhFmt(dps * 0.7), '#bae6fd', 16); B.fl = 0.6; } }
  // cada poco lanza hielo a uno o dos ayudantes y los congela
  B.atk -= dt; if (B.atk <= 0 && B.hp > 0) { B.atk = 6; const live = DHX.hs.filter(h => !(h.ice > 0)); for (let k = 0; k < Math.min(2, live.length); k++) { const h = live.splice(Math.random() * live.length | 0, 1)[0]; DHX.shots.push({ x0: B.x, y0: B.y, x1: h.x, y1: h.y, t: 0, T: 0.7, kind: 'ice', h }); } dhSnd('freeze'); }
  if (B.hp <= 0 && !DHX.win) dhWin();
  DHS.bossHp = Math.max(0, B.hp);
}
function dhWin() { DHX.win = { t: 0, shatter: false }; DHS.boss = 2; DHS.bossHp = 0; for (const h of DHX.hs) if (h.ice > 0) { h.ice = 0; h.cube = 0; dhIceBreak(h.x, h.y); } dhSnd('free'); }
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
function dhLayout() {
  const sh = $('dhShop'), r = sh.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, port = r.top > H * 0.3;
  DHX.ax = 0; DHX.ay = 0; DHX.aw = (port ? W : r.left) / ZOOM; DHX.ah = (port ? r.top : H) / ZOOM;
  const kmin = Math.min(DHX.aw / DHW, DHX.ah / DHH), kmax = Math.max(DHX.aw / DHW, DHX.ah / DHH); DHX.k = Math.min(kmax, kmin * 1.18);
  DHX.ox = (DHX.aw - DHW * DHX.k) / 2; DHX.oy = (DHX.ah - DHH * DHX.k) / 2;
}
function dhToWorld(sx, sy) { return [(sx - DHX.ax - DHX.ox) / DHX.k, (sy - DHX.ay - DHX.oy) / DHX.k]; }
function dhFrame(dt) {
  DHX.t += dt; if (!DHS) return; dhLayout();
  if (!DHS.done) DHS.play += dt;
  // producción de los ayudantes
  const gps = dhGps(true);
  if (!DHS.boss && !DHS.done) { const got = Math.min(gps * dt, DH_TOTAL - DHS.total); DHS.gotas += got; DHS.total += got; if (DHS.total >= DH_TOTAL) { DHS.total = DH_TOTAL; dhBossStart(false); dhToast('¡El reino está derretido!', 'Pero algo se mueve en el castillo…', '#93c5fd'); } }
  else if (DHS.boss === 1) DHS.gotas += gps * dt;
  // pulsar y mantener: clics seguidos
  if (DHX.hold) { DHX.holdT -= dt; if (DHX.holdT <= 0) { DHX.holdT = 0.22; dhClickAt(DHX.mx, DHX.my, true); } }
  dhRemask(false);
  // mobs que quedan libres al derretirse su trozo
  { const fr = []; for (let k = 0; k < DH_MOBS.length; k++) { if (DHS.freed & (1 << k)) continue; const [ty, x, y, a] = DH_MOBS[k]; if (!dhIceAt(x, y) && DHX.tv !== -1) fr.push(dhFreeMob(k, ty, x, y, a)); }
    if (fr.length === 1) dhToast(`¡Un ${ETYPES[fr[0][0]].name.toLowerCase()} ha despertado!`, `+${dhFmt(fr[0][1])} gotas`, '#fde68a');
    else if (fr.length > 1) dhToast(`¡${fr.length} mobs han despertado!`, `+${dhFmt(fr.reduce((a, q) => a + q[1], 0))} gotas`, '#fde68a'); }
  for (const h of DHX.hs) { dhHelperTick(h, dt); if (!(h.ice > 0) && !DHS.done) { h.txT -= dt; if (h.txT <= 0) { h.txT = 1.3; const v = dhHelpGps(h.i) * 1.3; if (v > 0 && !DHX.boss) dhText(h.tx + rand(-20, 20), h.ty - 20, '+' + dhFmt(v), '#e0f2fe', 13, 1); } } }
  if (DHX.boss) dhBossTick(DHX.boss, dt);
  if (DHX.win) dhWinTick(dt);
  dhFxTick(dt);
  DHX.shopT -= dt; if (DHX.shopT <= 0) { DHX.shopT = 0.2; dhShopUpdate(); }
  DHX.saveT -= dt; if (DHX.saveT <= 0) { DHX.saveT = 5; dhSave(); }
  dhRender();
}
function dhFreeMob(k, ty, x, y, a) {
  DHS.freed |= 1 << k; const bonus = Math.max(25, dhGps(false) * 20 + dhClickP() * 30); DHS.gotas += bonus;
  DHX.mobs.push({ ty, x, y, a, t: 0, vx: 0, vy: 0, r: ETYPES[ty].r * 1.25 });
  dhIceBreak(x, y); dhSteam(x, y, 3); dhRing(x, y, 14, 70, 0.6, '#ffffff', 3); dhSnd('free');
  dhText(x, y - 40, '+' + dhFmt(bonus), '#fde68a', 20, 1.6); return [ty, bonus];
}
function dhFxTick(dt) {
  for (const D of DHX.dl) { D.t -= dt; if (D.t <= 0) dhPillar(D.x, D.y); } DHX.dl = DHX.dl.filter(D => D.t > 0);
  DHX.shake = Math.max(0, DHX.shake - dt * 30); DHX.flash = Math.max(0, DHX.flash - dt * 2.2);
  for (const p of DHX.parts) { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr; if (p.grav) p.vy += p.grav * dt; if (p.rot !== undefined) p.rot += dt * 6; }
  DHX.parts = DHX.parts.filter(p => p.l > 0);
  for (const T of DHX.texts) { T.l -= dt; T.y -= dt * 34; } DHX.texts = DHX.texts.filter(T => T.l > 0);
  for (const R of DHX.rings) R.l -= dt; DHX.rings = DHX.rings.filter(R => R.l > 0);
  for (const R of DHX.runes) { R.t += dt; if (R.t > 0.5 && R.t < 1.3 && Math.random() < dt * 30) { const a = rand(0, TAU); dhP(R.x + Math.cos(a) * 46, R.y + Math.sin(a) * 30, 0, rand(-90, -40), 0.5, 8, 2, Math.random() < 0.5 ? '255,70,40' : '255,170,60', true, { drag: 1 }); } if (R.t > 0.5 && !R.st) { R.st = 1; dhSteam(R.x, R.y, 3); } }
  DHX.runes = DHX.runes.filter(R => R.t < R.T);
  for (const H of DHX.holes) H.l -= dt; DHX.holes = DHX.holes.filter(H => H.l > 0);
  for (const T of DHX.toasts) T.l -= dt; DHX.toasts = DHX.toasts.filter(T => T.l > 0);
  for (const S of DHX.shots) { S.t += dt; const k = Math.min(1, S.t / S.T), x = S.x0 + (S.x1 - S.x0) * k, y = S.y0 + (S.y1 - S.y0) * k - Math.sin(k * Math.PI) * 60;
    if (S.kind === 'fire') dhP(x, y, rand(-10, 10), rand(-10, 10), 0.3, 7, 2, '255,150,40', true, { drag: 2 }); else dhP(x, y, 0, 0, 0.3, 6, 1, '180,230,255', true);
    if (k >= 1) { S.done = 1; if (S.kind === 'fire') { dhFire(S.x1, S.y1, dhFew() ? 4 : 9, 120, '255,150,40', 11); dhRing(S.x1, S.y1, 6, 40, 0.3, '#fdba74', 3); dhSteam(S.x1, S.y1, 2); }
      else if (S.h) { S.h.ice = 12; S.h.cube = 4; dhRing(S.x1, S.y1, 8, 60, 0.4, '#bae6fd', 4); dhText(S.x1, S.y1 - 40, '¡Congelado!', '#bae6fd', 15, 1.2); } } }
  DHX.shots = DHX.shots.filter(S => !S.done);
  for (const B of DHX.beams) { B.t += dt; const h = B.h; if (B.t > B.ch && B.t < B.T) { const k = Math.random(); dhP(h.tx + rand(-20, 20), h.ty + rand(-20, 20), rand(-60, 60), rand(-60, 60), 0.35, 10, 3, B.kind === 'atomic' ? '120,200,255' : '255,240,140', true, { drag: 3 }); if (k < dt * 8) dhSteam(h.tx, h.ty, 2); DHX.shake = Math.max(DHX.shake, B.kind === 'atomic' ? 3 : 2); if (!B.snd) { B.snd = 1; dhSnd('beam'); } } }
  DHX.beams = DHX.beams.filter(B => B.t < B.T && DHX.hs.includes(B.h) && !(B.h.ice > 0));
  for (const M of DHX.mobs) { M.t += dt; if (M.t > 1.1) { if (!M.vx) { const cx = M.x < DHW / 2 ? -1 : 1, cy = M.y < DHH / 2 ? -1 : 1, a = Math.abs(M.x - DHW / 2) / DHW > Math.abs(M.y - DHH / 2) / DHH ? Math.atan2(rand(-0.3, 0.3), cx) : Math.atan2(cy, rand(-0.3, 0.3)); M.vx = Math.cos(a) * 150; M.vy = Math.sin(a) * 150; M.a = a; } M.x += M.vx * dt; M.y += M.vy * dt; } }
  DHX.mobs = DHX.mobs.filter(M => M.x > -60 && M.y > -60 && M.x < DHW + 60 && M.y < DHH + 60 && M.t < 12);
}
function dhClickAt(sx, sy, held) {
  if (!DHS || $('dhCard').classList.contains('show')) return;
  const [x, y] = dhToWorld(sx, sy); if (x < 0 || y < 0 || x > DHW || y > DHH) return;
  const B = DHX.boss;
  // romper el hielo de un ayudante congelado
  for (const h of DHX.hs) if (h.ice > 0 && Math.hypot(x - h.x, y - h.y) < 40) { h.cube--; dhFire(x, y, 4, 80, '255,150,40', 8); dhSnd('crack'); if (h.cube <= 0) { h.ice = 0; dhIceBreak(h.x, h.y); } return; }
  if (DHS.done) { for (let k = 0; k < 5; k++) { const a = k * TAU / 5; dhP(x, y, Math.cos(a) * 40, Math.sin(a) * 40, 0.8, 4, 1, '255,200,230', true, { drag: 3 }); } return; }
  const cp = dhClickP();
  if (B) { if (B.intro > 0 || B.hp <= 0) return; if (Math.hypot(x - B.x, y - (B.y - 30)) < 75) { const dmg = Math.max(cp, dhGps(false) * 0.02); B.hp -= dmg; B.fl = 1; DHS.clicks++; dhToolFx(x, y, false); dhText(x, y - 30, '-' + dhFmt(dmg), '#ffffff', 17); sfx('hit'); } return; }
  const got = Math.min(cp, DH_TOTAL - DHS.total); DHS.gotas += got; DHS.total += got; DHS.clicks++;
  if (DHX.intro && DHS.clicks >= 12) DHX.intro = 0;
  dhToolFx(x, y, dhIceAt(x, y)); dhText(x + 10, y - 26, '+' + dhFmt(got), '#e0f2fe', held ? 14 : 16); dhSnd('click', DHS.tool);
  if (DHS.total >= DH_TOTAL && !DHS.boss) { DHS.total = DH_TOTAL; dhBossStart(false); }
}

// ---------------------------------------------------------------- dibujo
function dhToolIcon(g, id, x, y, s, t) {   // la herramienta (en la tienda y en el cursor)
  g.save(); g.translate(x, y); g.scale(s, s);
  const flame = (fx, fy, r, rgb) => { g.save(); g.globalCompositeOperation = 'lighter'; const f = 1 + Math.sin(t * 22) * 0.12; g.drawImage(dhGlow(rgb), fx - r * 1.6 * f, fy - r * 1.6 * f, r * 3.2 * f, r * 3.2 * f); g.drawImage(dhGlow('255,250,220'), fx - r * 0.6, fy - r * 0.6, r * 1.2, r * 1.2); g.restore(); };
  if (id === 'cerilla') { g.rotate(-0.7); g.fillStyle = '#e8c48a'; g.fillRect(-2, -8, 4, 22); g.strokeStyle = '#7c5a2a'; g.lineWidth = 1; g.strokeRect(-2, -8, 4, 22); g.fillStyle = '#b91c1c'; g.beginPath(); g.ellipse(0, -9, 3.5, 4.5, 0, 0, TAU); g.fill(); flame(0, -13, 6, '255,150,40'); }
  else if (id === 'mechero') { g.fillStyle = '#2563eb'; g.beginPath(); g.roundRect(-7, -4, 14, 18, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-5, -2, 3, 14); g.fillStyle = '#cbd5e1'; g.fillRect(-7, -10, 14, 6); g.fillStyle = '#64748b'; g.beginPath(); g.arc(3, -7, 2.5, 0, TAU); g.fill(); flame(-2, -14, 6, '255,150,40'); }
  else if (id === 'secador') { g.rotate(-0.5); g.fillStyle = '#f472b6'; g.beginPath(); g.roundRect(-3, 0, 7, 15, 3); g.fill(); g.beginPath(); g.arc(0, -2, 8, 0, TAU); g.fill(); g.fillStyle = '#be185d'; g.beginPath(); g.arc(0, -2, 4, 0, TAU); g.fill(); g.fillStyle = '#9d174d'; g.fillRect(-4, -18, 8, 10); g.strokeStyle = 'rgba(255,190,120,.8)'; g.lineWidth = 1.6; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, -20, 5 + k * 4 + (t * 20 % 4), -2.4, -0.7); g.stroke(); } }
  else if (id === 'soplete') { g.rotate(-0.6); g.fillStyle = '#dc2626'; g.beginPath(); g.roundRect(-5, -2, 10, 16, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-3, 0, 2, 12); g.fillStyle = '#94a3b8'; g.fillRect(-2, -12, 4, 10); g.fillStyle = '#475569'; g.fillRect(-4, -6, 8, 3); flame(0, -17, 6, '110,170,255'); }
  else if (id === 'lanzallamas') { g.rotate(-0.6); g.fillStyle = '#4d7c0f'; g.beginPath(); g.roundRect(-6, 2, 12, 12, 3); g.fill(); g.fillStyle = '#334155'; g.fillRect(-2.5, -16, 5, 18); g.fillStyle = '#facc15'; g.fillRect(-3.5, -4, 7, 3); flame(0, -19, 7, '255,130,30'); }
  else if (id === 'lava') { g.fillStyle = '#475569'; g.beginPath(); g.moveTo(-10, -6); g.lineTo(10, -6); g.lineTo(7, 12); g.lineTo(-7, 12); g.closePath(); g.fill(); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -6, 11, Math.PI, 0); g.stroke(); const lg = g.createLinearGradient(-9, -8, 9, -4); lg.addColorStop(0, '#fde047'); lg.addColorStop(1, '#ef4444'); g.fillStyle = lg; g.beginPath(); g.ellipse(0, -6, 10, 3.5, 0, 0, TAU); g.fill(); flame(0, -8, 6, '255,80,20'); }
  else if (id === 'sol') { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(dhGlow('255,200,60'), -22, -22, 44, 44); g.restore(); g.strokeStyle = '#fde047'; g.lineWidth = 2.2; for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + t * 1.5; g.beginPath(); g.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); g.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); g.stroke(); } const sg = g.createRadialGradient(-3, -3, 1, 0, 0, 9); sg.addColorStop(0, '#fffbeb'); sg.addColorStop(1, '#f59e0b'); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); }
  g.restore();
}
function dhRender() {
  const c = mainCtx; c.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, 0, 0); ctx = c;
  const k = DHX.k, sh = OPT.shake ? DHX.shake : 0, t = DHX.t;
  c.fillStyle = '#0b1220'; c.fillRect(0, 0, VW, VH);
  c.save(); c.beginPath(); c.rect(DHX.ax, DHX.ay, DHX.aw, DHX.ah); c.clip();
  c.translate(DHX.ax + DHX.ox + (sh ? rand(-sh, sh) : 0), DHX.ay + DHX.oy + (sh ? rand(-sh, sh) : 0)); c.scale(k, k);
  // suelo, borde mojado, sombra y labio del hielo, y el hielo
  c.drawImage(DH_MEADOW, 0, 0);
  c.globalAlpha = 0.45; c.drawImage(DH_WET, 0, 0, DHW, DHH); c.globalAlpha = 1;
  if (DHS.done) dhSpring(c, t);
  for (const M of DHX.mobs) dhMobDraw(c, M, t);
  c.globalAlpha = 0.38; c.drawImage(DH_SILB, 5, 9, DHW, DHH); c.globalAlpha = 0.9; c.drawImage(DH_SILW, -1.5, -2.5, DHW, DHH); c.globalAlpha = 1;
  c.drawImage(DH_CUT, 0, 0);
  // trozos de hielo sueltos junto al borde
  if (DHX.tv !== -1) for (const ch of DH_CHUNKS) { const d = DHX.tv - ch.f; if (d <= 0 || d > DH_BAND) continue; const s = ch.s * (1 - d / DH_BAND * 0.6);
    c.fillStyle = 'rgba(20,50,80,.3)'; c.beginPath(); for (let q = 0; q < 5; q++) { const b = q * TAU / 5 + ch.a; c.lineTo(ch.x + 2 + Math.cos(b) * s, ch.y + 3 + Math.sin(b) * s * 0.8); } c.fill();
    c.fillStyle = '#e8f8ff'; c.beginPath(); for (let q = 0; q < 5; q++) { const b = q * TAU / 5 + ch.a; c.lineTo(ch.x + Math.cos(b) * s, ch.y + Math.sin(b) * s * 0.8); } c.closePath(); c.fill(); c.strokeStyle = '#5aa0d0'; c.lineWidth = 1; c.stroke(); }
  // agujeros de los clics (se vuelven a helar)
  for (const H of DHX.holes) { const k2 = H.l / H.L, r = H.r * Math.min(1, (1 - k2) * 12) * (k2 < 0.3 ? k2 / 0.3 : 1); if (r < 1) continue; const rn = dhRng(H.s + 1);
    c.save(); dhBlob(c, H.x, H.y, r, rn, 14); c.clip(); c.drawImage(DH_MEADOW, H.x - r - 2, H.y - r - 2, r * 2 + 4, r * 2 + 4, H.x - r - 2, H.y - r - 2, r * 2 + 4, r * 2 + 4); c.fillStyle = 'rgba(90,170,225,.55)'; c.fill(); c.restore();
    c.strokeStyle = 'rgba(20,60,100,.45)'; c.lineWidth = 2.5; dhBlob(c, H.x + 1, H.y + 1.5, r, dhRng(H.s + 1), 14); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; dhBlob(c, H.x - 0.5, H.y - 1, r + 1, dhRng(H.s + 1), 14); c.stroke(); }
  // castillo (y el Rey Hielo)
  if (!DHS.done) { const B = DHX.boss, shk = B && B.intro > 0 ? rand(-3, 3) : 0; c.drawImage(DH_CASTLE_SPR, DH_CASTLE.x - 170 + shk, DH_CASTLE.y - 120); if (DHX.win && !DHX.win.shatter) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, DHX.win.t / 1.4) * 0.8; c.drawImage(dhGlow('190,230,255'), DH_CASTLE.x - 220, DH_CASTLE.y - 160, 440, 320); c.restore(); } }
  // runas del Demonio (en el suelo)
  for (const R of DHX.runes) dhRuneDraw(c, R);
  // ayudantes
  for (const h of DHX.hs) dhHelperDraw(c, h, t);
  for (const B of DHX.beams) dhBeamDraw(c, B, t);
  if (DHX.boss) dhBossDraw(c, DHX.boss, t);
  // partículas
  for (const p of DHX.parts) { const k2 = p.l / p.L, r = p.r1 + (p.r - p.r1) * k2;
    if (p.solid) { c.globalAlpha = Math.min(1, k2 * 2); c.fillStyle = p.solid; c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0); c.fillRect(-r / 2, -r / 2, r, r * 0.7); c.restore(); continue; }
    if (p.c === 'steam') { c.globalAlpha = k2 * 0.42; c.drawImage(dhGlow('240,248,255'), p.x - r, p.y - r, r * 2, r * 2); continue; }
    if (p.c === 'smoke') { c.globalAlpha = k2 * 0.5; c.drawImage(dhGlow('70,60,60'), p.x - r, p.y - r, r * 2, r * 2); continue; }
    if (p.add) c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k2 * 1.6); c.drawImage(dhGlow(p.c), p.x - r, p.y - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; }
  c.globalAlpha = 1;
  for (const R of DHX.rings) { const k2 = 1 - R.l / R.L, r = R.r0 + (R.r1 - R.r0) * (1 - (1 - k2) * (1 - k2)); c.globalAlpha = (1 - k2) * 0.9; c.strokeStyle = R.c; c.lineWidth = R.w * (1 - k2 * 0.5); c.beginPath(); if (R.arc) c.arc(R.x, R.y, r, R.arc[0], R.arc[1]); else c.arc(R.x, R.y, r, 0, TAU); c.stroke(); }
  c.globalAlpha = 1;
  // números que flotan
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const T of DHX.texts) { const k2 = T.l / T.L; c.globalAlpha = Math.min(1, k2 * 2.5); c.font = `800 ${T.z / Math.max(0.6, k)}px Segoe UI, sans-serif`; c.lineWidth = 4 / Math.max(0.6, k); c.strokeStyle = 'rgba(8,20,35,.8)'; c.strokeText(T.s, T.x, T.y); c.fillStyle = T.c; c.fillText(T.s, T.x, T.y); }
  c.globalAlpha = 1;
  // herramienta en el cursor
  if (DHX.over && !MOBILE && !DHS.done && !(DHX.boss && DHX.boss.intro > 0)) { const [wx, wy] = dhToWorld(DHX.mx, DHX.my); dhToolIcon(c, DH_TOOLS[DHS.tool].id, wx + 6 / k, wy + 4 / k, 1.5 / k, t); }
  c.restore();
  if (DHX.flash > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(0.8, DHX.flash)})`; c.fillRect(DHX.ax, DHX.ay, DHX.aw, DHX.ah); }
  dhHud(c);
  cv.style.cursor = DHX.over && !MOBILE && !DHS.done ? 'none' : '';
}
function dhSpring(c, t) {   // al acabar: flores que se mecen y mariposas
  const rn = dhRng(91); c.save();
  for (let i = 0; i < 70; i++) { const x = rn() * DHW, y = rn() * DHH, col = ['#f9a8d4', '#fde047', '#ffffff', '#c4b5fd', '#fb7185'][i % 5], s = 0.8 + rn() * 0.6 + Math.sin(t * 2 + i) * 0.08; if (Math.hypot(x - DH_CASTLE.x, (y - DH_CASTLE.y) * 1.2) < 170) continue;
    c.fillStyle = col; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(x + Math.cos(q * 1.26) * 3.5 * s, y + Math.sin(q * 1.26) * 3.5 * s, 2.6 * s, 0, TAU); c.fill(); } c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(x, y, 1.8 * s, 0, TAU); c.fill(); }
  for (let i = 0; i < 6; i++) { const x = (rn() * DHW + t * 30 * (i % 2 ? 1 : -1) + 2 * DHW) % DHW, y = rn() * DHH + Math.sin(t * 1.5 + i) * 30, f = Math.abs(Math.sin(t * 12 + i)); c.fillStyle = ['#fde047', '#f0abfc', '#93c5fd'][i % 3]; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * 4 * f, y, 4 * f + 1, 5, sg * 0.4, 0, TAU); c.fill(); } c.fillStyle = '#1f2937'; c.fillRect(x - 0.8, y - 4, 1.6, 8); }
  c.restore();
}
function dhMobDraw(c, M, t) {   // mob recién descongelado: tirita y sale corriendo
  const sp = enemySprite(M.ty, M.r, false), shiver = M.t < 1.1 ? Math.sin(t * 60) * 1.6 : 0, bob = M.t >= 1.1 ? Math.sin(t * 16) * 0.06 : 0;
  c.drawImage(SHADOW, M.x - M.r * 0.75, M.y + M.r * 0.35, M.r * 2.2, M.r);
  c.save(); c.translate(M.x + shiver, M.y); c.rotate(M.a); c.scale(1 + bob, 1 - bob); c.drawImage(sp.cv, -sp.S / 2, -sp.S / 2, sp.S, sp.S); c.restore();
  if (M.t < 1.1) { c.save(); c.globalAlpha = 1 - M.t / 1.1; c.fillStyle = 'rgba(190,230,255,.5)'; c.beginPath(); c.arc(M.x, M.y, M.r * 1.3, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#bae6fd'; c.font = '800 14px Segoe UI, sans-serif'; c.textAlign = 'center'; c.fillText('brrr…', M.x, M.y - M.r - 12); }
  else { c.fillStyle = '#fde68a'; c.font = '800 16px Segoe UI, sans-serif'; c.textAlign = 'center'; if (M.t < 2.4) c.fillText('¡!', M.x, M.y - M.r - 10); }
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
    c.restore(); c.fillStyle = '#e0f2fe'; c.font = '800 12px Segoe UI, sans-serif'; c.textAlign = 'center'; c.fillText(MOBILE ? '¡Tócalo!' : '¡Haz clic!', h.x, h.y - r - 8); }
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
  const cx = DHX.aw / 2, few = MOBILE && DHX.aw < 560, sc = few ? 0.8 : 1; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const panel = (x, y, w, h, r) => { c.fillStyle = 'rgba(10,16,28,.86)'; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.strokeStyle = 'rgba(148,197,235,.35)'; c.lineWidth = 1.5; c.stroke(); };
  const txt = (s, x, y, size, col, a, w) => { c.font = `${w || 800} ${size}px Segoe UI, sans-serif`; c.textAlign = a || 'left'; c.fillStyle = col; c.fillText(s, x, y); };
  c.save(); c.scale(sc, sc); const W = DHX.aw / sc, X = W / 2;
  // gotas
  const gx = 12, gy = 12, gps = dhGps(true); c.font = '800 24px Segoe UI, sans-serif'; const gw0 = c.measureText(dhFmt(DHS.gotas)).width; c.font = '600 12.5px Segoe UI, sans-serif'; const gw = Math.max(150, gw0, c.measureText(`+${dhFmt(gps)} por segundo`).width) + 66;
  panel(gx, gy, gw, 62, 14); dhDropDraw(c, gx + 26, gy + 31, 1.5); txt(dhFmt(DHS.gotas), gx + 48, gy + 24, 24, '#e0f2fe'); txt(`+${dhFmt(gps)} por segundo`, gx + 48, gy + 47, 12.5, '#7dd3fc', 'left', 600);
  // progreso o vida del Rey Hielo
  const bw = Math.min(520, W - gw - 60), bx = Math.max(gx + gw + 14 + 16, X - bw / 2);
  if (DHX.boss && DHX.boss.intro <= 0) { const B = DHX.boss, f = Math.max(0, B.hp / B.max); panel(bx - 16, 12, bw + 32, 70, 16); txt('EL REY HIELO', bx + bw / 2, 30, 13, '#bae6fd', 'center'); txt(`${dhFmt(Math.max(0, B.hp))} / ${dhFmt(B.max)}`, bx + bw / 2, 51, 18, '#fff', 'center');
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(bx, 66, bw, 9, 4); c.fill(); const gr = c.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#60a5fa'); gr.addColorStop(1, '#e0f2fe'); c.fillStyle = gr; c.beginPath(); c.roundRect(bx, 66, Math.max(4, bw * f), 9, 4); c.fill(); }
  else { const p = DHS.done ? 1 : dhProg(); panel(bx - 16, 12, bw + 32, 70, 16); txt('REINO HELADO DERRETIDO', bx + bw / 2, 30, 13, '#93c5fd', 'center'); txt(dhPct(p), bx + bw / 2, 53, 24, '#ffffff', 'center');
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(bx, 68, bw, 8, 4); c.fill(); const gr = c.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#38bdf8'); gr.addColorStop(1, '#22c55e'); c.fillStyle = gr; c.beginPath(); c.roundRect(bx, 68, Math.max(4, bw * p), 8, 4); c.fill(); }
  // avisos
  let ty = 104; if (!(DHX.boss && DHX.boss.intro > 0)) for (const T of DHX.toasts) { const k = T.l / T.L, a = Math.min(1, (1 - k) * 8, k * 4); c.globalAlpha = a; c.font = '800 15px Segoe UI, sans-serif'; const w = Math.max(c.measureText(T.t).width, (c.font = '600 12.5px Segoe UI, sans-serif', c.measureText(T.sub || '').width)) + 34, yy = ty - (1 - Math.min(1, (1 - k) * 8)) * 12;
    panel(X - w / 2, yy, w, T.sub ? 50 : 32, 12); c.strokeStyle = T.c; c.lineWidth = 2; c.stroke(); txt(T.t, X, yy + 17, 15, T.c, 'center'); if (T.sub) txt(T.sub, X, yy + 36, 12.5, '#cbd5e1', 'center', 600); ty += (T.sub ? 58 : 40); }
  c.globalAlpha = 1;
  // al empezar
  if (DHX.intro && !DHS.done) { const w = Math.min(520, W - 30); panel(X - w / 2, DHX.ah / sc - 96, w, 74, 14); txt('El Rey Hielo ha congelado todo su reino.', X, DHX.ah / sc - 72, 16, '#f1f5f9', 'center'); txt(`Derrítelo entero. ${MOBILE ? 'Toca' : 'Haz clic en'} el hielo: empiezas con una cerilla.`, X, DHX.ah / sc - 46, 13.5, '#93c5fd', 'center', 600); }
  // presentación del jefe
  if (DHX.boss && DHX.boss.intro > 0) { const it = 1 - DHX.boss.intro / 3.2, a = Math.min(1, it * 4, DHX.boss.intro * 2); c.globalAlpha = a; const my = DHX.ah / sc * 0.76; c.fillStyle = 'rgba(8,20,40,.55)'; c.fillRect(0, my - 70, W, 140);
    c.font = `900 ${Math.min(64, W / 9)}px Segoe UI, sans-serif`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#0c2236'; c.strokeText('EL REY HIELO', X, my - 12); const g2 = c.createLinearGradient(0, my - 50, 0, my + 20); g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, '#7dd3fc'); c.fillStyle = g2; c.fillText('EL REY HIELO', X, my - 12);
    txt('¡Ha salido de su castillo! Derrítelo a él también', X, my + 40, 16, '#bae6fd', 'center', 700); c.globalAlpha = 1; }
  c.restore();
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
  const p = (() => { try { const s = JSON.parse(store('asedio_hielo') || 'null'); return s ? (s.done ? 1 : Math.min(1, s.total / DH_TOTAL)) : 0; } catch (e) { return 0; } })();
  // la cerilla clavada en el bloque, con su llamita y vapor
  dhToolIcon(c, 'cerilla', x + 46, y - 40, 2.2, t);
  for (let k = 0; k < 3; k++) { const f = (t * 0.6 + k / 3) % 1; c.globalAlpha = (1 - f) * 0.5; c.drawImage(dhGlow('240,248,255'), x + 40 - 12 - f * 10, y - 70 - f * 50 - 12, 24 + f * 20, 24 + f * 20); } c.globalAlpha = 1;
  c.restore();
  return p;
}

// entrada mientras la escena está abierta: el juego no recibe nada
function dhPt(e) { const t = e.touches ? e.touches[0] || e.changedTouches[0] : e; return [t.clientX / ZOOM, t.clientY / ZOOM]; }
window.addEventListener('pointerdown', e => { if (!DHX.on || e.target !== cv) return; e.stopPropagation(); if (e.button === 2) return; const [x, y] = dhPt(e); DHX.mx = x; DHX.my = y; DHX.over = e.pointerType === 'mouse'; dhClickAt(x, y, false); DHX.hold = 1; DHX.holdT = 0.35; }, true);
window.addEventListener('pointermove', e => { if (!DHX.on) return; const [x, y] = dhPt(e); DHX.mx = x; DHX.my = y; DHX.over = e.target === cv && e.pointerType === 'mouse'; }, true);
for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, () => { DHX.hold = 0; }, true);
for (const ev of ['mousedown', 'touchstart', 'touchmove', 'touchend', 'contextmenu']) window.addEventListener(ev, e => { if (DHX.on && e.target === cv) { e.stopPropagation(); if (e.cancelable && ev !== 'mousedown') e.preventDefault(); } }, { capture: true, passive: false });
window.addEventListener('keydown', e => {
  if (!DHX.on) return; e.stopPropagation(); if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.code === 'Escape') { if ($('dhCard').classList.contains('show') && !DHS.done) dhCardClose(); else dhClose(); }
  if (e.code === 'KeyM') { SFX.muted = !SFX.muted; store('asedio_mute', SFX.muted ? '1' : '0'); }
}, true);
window.addEventListener('pagehide', () => { if (DHX.on) dhSave(); });
document.addEventListener('visibilitychange', () => { if (DHX.on && document.hidden) dhSave(); });
