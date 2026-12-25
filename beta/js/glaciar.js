'use strict';
// =============================================================== «Rompe el glaciar»: modo incremental por capas (25-12-2026; prefijo dh)
// Rompes la capa de hielo con todo el kit de tu personaje; al llegar al derrumbe el suelo cede y caes a la siguiente, más dura. Cada 10 capas,
// el castillo y el jefe de un reino. Las gotas compran mejoras en un árbol (glaciar-panel.js); la Era glacial lo reinicia a cambio de copos eternos.
//   · glaciar-datos.js: precios, vida y cuentas (Glaciar) · glaciar-reinos.js: los cinco reinos · glaciar-vista.js: dibujo · glaciar-panel.js: árbol y tarjetas
//   · Los trozos cercanos son «enemigos» quietos (e.dhc = número del trozo; e.dhBoss = el jefe) para que valgan todas las técnicas. Ganchos en
//     10-enemigos (dhIceDamage, dhIceKill), 11-bucle (dhPrePlayer, dhPostPlayer, dhTick), 14-aspecto (dhFloor, dhWorld, dhAir, dhHudTop, dhHud) y 05-base.
//   · DHS = partida guardada (asedio_hielo, v: 4) · DHX = lo que pasa ahora mismo · DH_C = trozos de la capa · DH_SEC = lo que hay escondido
const DH_S = 40, DH_GW = 41, DH_GH = 29, DH_CX = 820, DH_CY = 580;   // rejilla de los trozos y centro de la capa
const DH_ET = { name: 'Hielo', color: '#bae6fd', dark: '#0ea5e9', r: 18, hp: 1, speed: 0, dmg: 0, xp: 0, w: 0 };
let DHS = null, DH_C = [], DH_SEC = [], DH_SPC = [], DH_LEFT = 0, DH_TOT = 1, DH_B = [0, 0, 1640, 1160];
const DHX = { on: false, t: 0, act: new Set(), syncT: 0, parts: [], shards: [], flashes: [], hits: new Set(), gts: [], texts: [], ondas: [], toasts: [], beams: [], shots: [], mobs: [], hs: [], peng: [], revs: [], ishards: [], spk: [],
  booms: [], bolas: [], drones: [], mets: [], boss: null, bossE: null, win: null, frz: 0, atk: false, combo: 0, comboT: -9, brkF: 0, sndT: 0, tinkT: 0, dropT: 0, gotPulse: 0, rate: 0, acc: 0, accT: 0, hacc: 0, saveT: 10, arrT: 0, arrow: null,
  cae: null, pop: null, chain: 0, boomP: 0, bud: 20, tit: 0, titN: 0, titT: 0, picA: 0, picT: 0, lenT: 9, len: null, torT: 0, metT: 9, capT: 0, bot: null, era: 0 };
const dhOn = () => !!(game && game.mode === 'hielo' && DHX.on), dhFew = () => OPT.fx === 'bajo' || (typeof autoFew !== 'undefined' && !!autoFew), dhFmt = n => Glaciar.fmt(n), dhPanelW = () => 0;
const dhTime = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`; }, dhAng = d => { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };

// ---------------------------------------------------------------- guardado
function dhLoad() {
  let s = null; try { s = JSON.parse(store('asedio_hielo') || 'null'); } catch (e) { }
  if (s && s.v === 4) DHS = Object.assign(Glaciar.nueva(), s);
  else { DHS = Glaciar.nueva(); if (s && s.v === 3 && (s.total > 0 || s.world)) { DHS.char = s.char || ''; DHS.c = DHS.ct = DHS.viejo = Math.round(5 + 15 * (s.world || 0) + (s.done ? 15 : 10 * (s.pct || 0))); } }   // lo jugado en el modo anterior se cambia por copos
}
function dhSave() { if (!DHS) return; DHS.last = Date.now(); store('asedio_hielo', JSON.stringify(DHS)); }
function dhChar() { const id = DHS.char && isUnlocked(DHS.char) ? DHS.char : me && me.c && isUnlocked(me.c.id) ? me.c.id : 'recluta'; return charById(id) || charById('recluta'); }
const dhMelee = c => c.kind === 'melee' || c.kind === 'spin' || c.kind === 'strum', dhIsFire = c => DHV.weak.has(c.de || c.id);   // los que rompen más en este reino
const DH_AJ = { hechicero: 2.4, lobo: 1.3, garras: 1.3, estrella: 1.35, subaru: 2.4, zane: 1.45, zenitsu: 1.4, omniman: 1.3, freddy: 1.4, stitch: 1.45, gumball: 1.7, spy: 2.4, titan: 2.4, guerrero: 2.1, mercenario: 1.7, saltarin: 2.05, conejo: 1.75, ritmo: 1.55, enten: 1.45, gemini: 1.5, duo: 1.8, kai: 1.35, reyhielo: 1.4, frieren: 1.9, kakashi: 1.3, rengoku: 1.85, yor: 2.1, buzz: 1.85, wick: 2.35, ghostface: 2.05, rimuru: 1.3, morty: 1.4, prodigio: 1.35, velocista: 1.65, gloton: 2.15, angel: 1.8, escudera: 1.5, claude: 1.65, madeline: 1.85, ichigo: 1.4, genos: 1.55, kiriko: 1.85, lucario: 1.4, jett: 2.3, zagreus: 1.6, tinta: 1.3, cazador: 1.45, boxeador: 1.4, armadura: 1.4, cibernetico: 1.4, karateka: 1.45, come: 1.55, tusk: 1.8, impostor: 2.3, medico: 2.05, perplexity: 1.6, atlas_4: 1.5, levi: 1.65, hanzo: 1.6, raiden: 1.65, harry: 1.8, heavy: 1.7 };   // los que en seis segundos rompían muy poco (medido con todos) pegan algo más al hielo
const dhK = c => (DH_AJ[c.id] || 1) * clamp(90 / ((c.dmg || 15) * (c.fireRate || 2) * Math.max(1, c.pellets || 1)), .3, 4) * (dhMelee(c) ? 1 : 1.3);   // los que pegan poco por segundo rompen más por golpe
const dhStr = () => Glaciar.fuerza(DHS) * (dhIsFire(dhChar()) ? 1.5 : 1), dhE = () => Glaciar.BASE * dhStr();   // dhE: lo que rompes en un segundo normal
const dhProg = () => 1 - DH_LEFT / DH_TOT, dhMeta = () => Glaciar.derrumbe(DHS), dhVida = () => Glaciar.vida(DHS.d), dhPct = p => { const v = p * 100; return v >= 100 ? '100 %' : Math.floor(v) + ' %'; };
let DH_STP = null;
function dhStationTxt() {   // la placa de la estación de la base
  if (!DH_STP || DHX.on) { let s = DHS; if (!s) { try { s = JSON.parse(store('asedio_hielo') || 'null'); } catch (e) { } } DH_STP = s && s.v === 4 && s.mej > 1 ? `Capa ${s.mej} · ${s.ct ? s.ct + ' copos' : DH_WORLDS[Glaciar.reino(s.mej)].name}` : 'Rompe, mejora y cae más hondo'; } return DH_STP;
}

// ---------------------------------------------------------------- la capa: forma, trozos y lo que esconde
const dhJefe = () => Glaciar.esJefe(DHS.d), dhInCastle = (x, y) => dhJefe() && ((x - DH_CASTLE.x) / 172) ** 2 + ((y - DH_CASTLE.y) / 108) ** 2 < 1;
function dhLayer() {
  const S = DHS, d = S.d, G = Glaciar, rn = dhRng(d * 7919 + S.era * 131 + 17), N = DH_GW * DH_GH, sx = new Float32Array(N), sy = new Float32Array(N), quiero = G.trozos(d), jefe = dhJefe();
  DHV = DH_WORLDS[G.reino(d)]; for (let k = 0; k < 5; k++) rn();
  for (let j = 0; j < DH_GH; j++) for (let i = 0; i < DH_GW; i++) { const o = j * DH_GW + i; sx[o] = clamp((i + .5 + (rn() - .5) * .8) * DH_S, 2, DHW - 2); sy[o] = clamp((j + .5 + (rn() - .5) * .8) * DH_S, 2, DHH - 2); }
  // cueva de borde irregular: los más cercanos al centro con una distancia deformada
  const p = [rn() * 6, rn() * 6, rn() * 6], fx = 1.28 + rn() * .34, dist = o => { const X = (sx[o] - DH_CX) / fx, Y = sy[o] - DH_CY - (jefe ? 0 : 0), a = Math.atan2(Y, X); return Math.hypot(X, Y) / (1 + .13 * Math.sin(a * 2 + p[0]) + .1 * Math.sin(a * 3 + p[1]) + .06 * Math.sin(a * 5 + p[2])); };
  const D = Array.from({ length: N }, (_, o) => [dist(o), o]).filter(q => { const i = q[1] % DH_GW, j = (q[1] / DH_GW) | 0; return i > 1 && j > 1 && i < DH_GW - 2 && j < DH_GH - 2; }).sort((a, b) => a[0] - b[0]);
  const claro = q => Math.hypot(sx[q] - DH_START.x, sy[q] - DH_START.y) < 62, dentro = new Uint8Array(N); let n = 0; for (const [, o] of D) { if (n >= quiero) break; dentro[o] = 1; if (!claro(o) && !dhInCastle(sx[o], sy[o])) n++; }
  const n1 = dhNoise(d * 13 + 5), n2 = dhNoise(d * 29 + 11), F = new Float32Array(N); DH_C = []; DH_B = [1e9, 1e9, 0, 0];
  for (let j = 0; j < DH_GH; j++) for (let i = 0; i < DH_GW; i++) {
    const o = j * DH_GW + i, x = sx[o], y = sy[o], S2 = 2 * DH_S; let poly = [[Math.max(0, x - S2), Math.max(0, y - S2)], [Math.min(DHW, x + S2), Math.max(0, y - S2)], [Math.min(DHW, x + S2), Math.min(DHH, y + S2)], [Math.max(0, x - S2), Math.min(DHH, y + S2)]];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { if (!a && !b) continue; const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= DH_GW || jj >= DH_GH) continue; const q = jj * DH_GW + ii; poly = dhClip(poly, (x + sx[q]) / 2, (y + sy[q]) / 2, sx[q] - x, sy[q] - y); }
    let A = 0, cx = 0, cy = 0; for (let k = 0; k < poly.length; k++) { const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length], cr = x1 * y2 - x2 * y1; A += cr; cx += (x1 + x2) * cr; cy += (y1 + y2) * cr; } A /= 2; cx /= 6 * A; cy /= 6 * A;
    let rin = 99; for (let k = 0; k < poly.length; k++) { const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length], L = Math.hypot(x2 - x1, y2 - y1) || 1; rin = Math.min(rin, Math.abs((x2 - x1) * (y1 - cy) - (x1 - cx) * (y2 - y1)) / L); }
    const c = { id: o, sx: x, sy: y, x: cx, y: cy, poly, rin, r: Math.sqrt(Math.abs(A) / Math.PI) * .95, tiles: [], alive: false, wall: !dentro[o], hp: 0, max: 0, rank: 0, st: 0, sp: 0, e: null, seed: rn() * 1e6 | 0 }; DH_C.push(c);
    if (c.wall) continue; DH_B = [Math.min(DH_B[0], x), Math.min(DH_B[1], y), Math.max(DH_B[2], x), Math.max(DH_B[3], y)];
    if (claro(o) || dhInCastle(x, y)) { c.hueco = 1; continue; } c.alive = true; F[o] = n1(cx / 150, cy / 150) * .55 + n1(cx / 60 + 7, cy / 60) * .25 + n2(cx / 24, cy / 24) * .2 + Math.hypot(cx - DH_START.x, cy - DH_START.y) / 2600;
  }
  const viv = DH_C.filter(c => c.alive), ord = viv.map(c => F[c.id]).sort((a, b) => a - b), v = G.vida(d), pn = G.pNuc(S), po = G.pOro(S); DH_SPC = [];
  for (const c of viv) { let lo = 0, hi = ord.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ord[m] < F[c.id]) lo = m + 1; else hi = m; } c.rank = lo / ord.length; c.max = c.hp = v * (.55 + 2.2 * Math.pow(c.rank, 1.4)); const r = rn(); if (r < pn) c.sp = 1; else if (r < pn + po) c.sp = 2; if (c.sp) DH_SPC.push(c.id); }
  DH_TOT = DH_LEFT = viv.length; dhEsconde(viv, rn); for (const c of DH_C) if (!c.wall) dhChunkLook(c); dhVistaCapa();
}
// colección (para siempre): 13 cosas por reino, siempre en las mismas capas; lo ya encontrado sale como cofre
const DH_COL = { 1: [['page', 0]], 2: [['gem', 0]], 3: [['hero', 0], ['page', 1]], 4: [['page', 2], ['peng', 0]], 5: [['gem', 1]], 6: [['page', 3]], 7: [['hero', 1], ['page', 4]], 8: [['gem', 2]], 9: [['page', 5], ['peng', 1]] };
const DH_COLN = { gem: ['Gemas', 15], page: ['Páginas de diario', 30], hero: ['Héroes congelados', 10], peng: ['Pingüinos', 10], tro: ['Trofeos', 5] };
const dhClave = (t, w, k) => t + w + '_' + k, dhTiene = q => !!DHS.vis[q];
function dhCuenta() { const c = { gem: 0, page: 0, hero: 0, peng: 0, tro: 0 }; for (const k in DHS.vis) { const t = k.match(/^[a-z]+/)[0]; if (t in c) c[t]++; } DHS.col = c; }
function dhEsconde(viv, rn) {
  DH_SEC = []; const S = DHS, w = Glaciar.reino(S.d), l = (S.d - 1) % 10 + 1, put = (type, o) => { for (let k = 0; k < 300; k++) { const c = viv[rn() * viv.length | 0]; if (c.sp || c.rin < 13 || DH_SEC.some(s => Math.hypot(s.x - c.x, s.y - c.y) < 90 - k * .3) || Math.hypot(c.x - DH_START.x, c.y - DH_START.y) < 110) continue; DH_SEC.push(Object.assign({ type, x: c.x, y: c.y, c: c.id, a: rn() * TAU, vis: 0 }, o)); return; } };
  if (S.d <= 50) for (const [t, k] of DH_COL[l] || []) if (!dhTiene(dhClave(t, w, k))) put(t, { k, w, ty: t === 'hero' ? DHV.heroes[k][0] : '' }); else put('chest');
  for (let k = 0; k < 1 + Glaciar.lv(S, 'cofres') + (S.d > 50 ? 1 : 0); k++) put('chest'); for (let k = 0; k < 2; k++) put('mob', { ty: DHV.mobs[rn() * DHV.mobs.length | 0] });
}

// ---------------------------------------------------------------- buscar trozos y chocar
function dhChunkAt(x, y) {
  if (x < 0 || y < 0 || x >= DHW || y >= DHH) return null; const i0 = (x / DH_S) | 0, j0 = (y / DH_S) | 0; let best = null, bd = 1e9;
  for (let j = Math.max(0, j0 - 1); j <= Math.min(DH_GH - 1, j0 + 1); j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(DH_GW - 1, i0 + 1); i++) { const c = DH_C[j * DH_GW + i], d = (c.sx - x) ** 2 + (c.sy - y) ** 2; if (d < bd) { bd = d; best = c; } } return best;
}
function dhSolid(x, y) { const c = dhChunkAt(x, y); return !c || c.wall || c.alive || (!(DHX.win && DHX.win.cas) && dhJefe() && Math.abs(x - DH_CASTLE.x) < 142 && Math.abs(y - DH_CASTLE.y) < 84); }
function dhFree(x, y, r) { if (dhSolid(x, y)) return false; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; if (dhSolid(x + Math.cos(a) * r, y + Math.sin(a) * r)) return false; } return true; }
function dhMove(o, dx, dy, r) { if (!dx && !dy) return; const st = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4)); for (let s = 0; s < st; s++) { const nx = o.x + dx / st, ny = o.y + dy / st; if (dhFree(nx, o.y, r)) o.x = nx; if (dhFree(o.x, ny, r)) o.y = ny; } }
function dhNearFree(x, y, r) { if (dhFree(x, y, r)) return [x, y]; for (let d = 6; d < 500; d += 6) for (let k = 0; k < 16; k++) { const a = k * TAU / 16, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (dhFree(px, py, r)) return [px, py]; } return [DH_START.x, DH_START.y]; }
function dhEach(x, y, r, fn) {
  const i0 = Math.max(0, Math.floor((x - r) / DH_S) - 1), i1 = Math.min(DH_GW - 1, Math.floor((x + r) / DH_S) + 1), j0 = Math.max(0, Math.floor((y - r) / DH_S) - 1), j1 = Math.min(DH_GH - 1, Math.floor((y + r) / DH_S) + 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = DH_C[j * DH_GW + i]; if (c.alive && (c.x - x) ** 2 + (c.y - y) ** 2 < (r + c.rin * .7) ** 2) fn(c); }
}
function dhBestIce(x, y, R, pw, spd, skip) { let best = null, bs = 1e300; dhEach(x, y, R, c => { if (skip && skip(c)) return; const s = Math.hypot(c.x - x, c.y - y) / spd + c.hp / pw; if (s < bs) { bs = s; best = c; } }); return best; }
function dhNearIce(x, y, rmax, skip) { for (let r = 0; r <= rmax; r += DH_S) { let best = null, bd = 1e12; dhEach(x, y, r + DH_S, c => { if (skip && skip(c)) return; const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; } }); if (best) return best; } return null; }
const dhVivo = () => { for (let k = 0; k < 40; k++) { const c = DH_C[Math.random() * DH_C.length | 0]; if (c.alive) return c; } return DH_C.find(c => c.alive) || null; };

// ---------------------------------------------------------------- golpear y romper. quien: 0 tú · 1 ingenio · 2 ayudante · 3 explosión
function dhIceDamage(e, d, crit) {   // gancho de damageEnemy: el motor ya ha contado las mejoras del personaje
  if (!DHX.on || DHX.cae) return; const S = DHS, lv = Glaciar.lv, c = e.dhBoss ? null : DH_C[e.dhc]; if (!e.dhBoss && (!c || !c.alive)) return;
  let dm = dhBudget(d * dhK(P.c) * dhStr() * (P.dash || P._tecT > game.t ? 1 + .4 * (S.e.furor | 0) : 1)); if (S.n.furia) dm *= 1 + .005 * S.n.furia * Math.min(100, DHX.combo);
  if (S.n.critico && Math.random() < .03 * S.n.critico) { dm *= 3 + .75 * lv(S, 'dcrit'); crit = true; }
  if (S.n.titan) { DHX.tit += dm; if (++DHX.titN >= 12 && DHX.t > DHX.titT) { const x = c ? c.x : e.x, y = c ? c.y : e.y, w = Math.min(DHX.tit / DHX.titN, dhE() * .35) * (4 + S.n.titan); DHX.tit = DHX.titN = 0; DHX.titT = DHX.t + 1.5; dhTitan(x, y, w); } }
  if (e.dhBoss) return dhBossHit(dm * 3, crit);   // al jefe solo le da un golpe cada vez: pesa como tres trozos
  dhChunkHit(c, dm, P.x, P.y, crit, 0);
  if (S.n.onda && !DHX.chain && DHX.ondN < 14) { DHX.chain = 1; dhEach(c.x, c.y, c.r * 1.2, n => { if (n !== c) { DHX.ondN++; dhChunkHit(n, dm * .08 * S.n.onda, c.x, c.y, false, 1); } }); DHX.chain = 0; }
}
// los kits que tocan cientos de trozos a la vez rinden como mucho el doble de lo normal de forma sostenida: una reserva de 12 s que se rellena sola
function dhBudget(dm) { const c = dm / dhE(); if (DHX.bud > 0) { DHX.bud -= c; return dm; } return dm * .1; }
function dhIceKill(e) { if (!DHX.on || DHX.cae) return; const dm = dhBudget(250 * dhK(P.c) * dhStr()); if (e.dhBoss) return dhBossHit(dm, false); const c = DH_C[e.dhc]; if (c && c.alive) dhChunkHit(c, dm, P.x, P.y, false, 0); }   // lo que «mata» de golpe cuenta como un golpe muy fuerte
const dhStage = c => { const f = c.hp / c.max; return f > .8 ? 0 : f > .55 ? 1 : f > .3 ? 2 : 3; };
function dhChunkHit(c, dm, sx, sy, crit, q) {
  if (!c.alive || DHX.cae) return; c.hp -= dm; c.hitT = .16; c.hitA = Math.atan2(c.y - sy, c.x - sx); DHX.hits.add(c);
  if (c.hp <= 0 || c.hp < c.max * .05 * (DHS.n.remate | 0)) { dhBreak(c, sx, sy, q); return; }
  const st = dhStage(c); if (st !== c.st) { c.st = st; dhDirty(c); if (DHX.brkF < 14) dhChips(c.x, c.y, dhFew() ? 2 : 5, c.hitA + Math.PI, 150); dhSnd('crack'); }
  if (!q && !DHX.boomP) { dhChips(c.x - Math.cos(c.hitA) * c.rin * .6, c.y - Math.sin(c.hitA) * c.rin * .6, dhFew() ? 1 : 2, c.hitA + Math.PI, 120); dhSnd('tink', 1.2 - c.rank * .5); if (crit) dhVeta(c, dm); if (DHX.t - (DHX.hardT || -9) > 8 && dm < c.max * .02 && dhE() < c.max) { DHX.hardT = DHX.t; dhText(c.x, c.y - 30, DHV.hard + ': mejora tu Fuerza', '#fca5a5', 14, 1.8); } }
}
function dhVeta(c, dm) { if (DHX.brkF > 6) return; dhSpark(c.x, c.y, 1.3); dhChips(c.x, c.y, dhFew() ? 2 : 5, c.hitA + Math.PI, 260, '#fde047'); if (!((DHX.vtT || 0) > DHX.t)) { DHX.vtT = DHX.t + .1; dhText(c.x + rand(-10, 10), c.y - 22, dhFmt(dm), '#fde047', 17, .7); } }
function dhTitan(x, y, w) {   // golpe titánico
  DHX.chain = 1; dhEach(x, y, 92, n => dhChunkHit(n, w * (1 - .5 * Math.hypot(n.x - x, n.y - y) / 100), x, y, false, 1)); DHX.chain = 0; if (DHX.boss) { const B = DHX.boss; if (Math.hypot(B.x - x, B.y - 30 - y) < 130) dhBossHit(w, true); }
  dhOnda(x, y, 105, .34, '#fb7185', 16); dhGrieta(x, y, 96); dhChips(x, y, dhFew() ? 5 : 14, undefined, 330); game.shake = Math.max(game.shake || 0, 6); sfx('maza');
}
function dhBreak(c, sx, sy, q) {
  const S = DHS, few = dhFew() || DHX.brkF > 14, n = c.poly.length, ha = Math.atan2(c.y - sy, c.x - sx), pw = Math.min(1.6, .8 + c.rank);
  c.alive = false; c.hp = 0; DH_LEFT--; S.hit++; dhDirty(c); DHX.hits.delete(c); if (c.e) { c.e.dead = true; c.e._dhOff = 1; DHX.act.delete(c.id); c.e = null; } DHX.brkF++;
  if (DHX.shards.length < (dhFew() ? 160 : 480)) for (let k = 0; k < n; k += few ? 2 : 1) { const a = c.poly[k], b = c.poly[(k + 1) % n], gx = (c.x + a[0] + b[0]) / 3, gy = (c.y + a[1] + b[1]) / 3, oa = Math.atan2(gy - c.y, gx - c.x), sp = rand(90, 220) * pw, dir = oa * .65 + ha * .35 + (Math.abs(oa - ha) > Math.PI ? Math.PI * .35 : 0);
    DHX.shards.push({ x: gx, y: gy, z: c.h, vx: Math.cos(dir) * sp + Math.cos(ha) * 60, vy: Math.sin(dir) * sp + Math.sin(ha) * 60, vz: rand(140, 320) * pw, rot: 0, vr: rand(-9, 9), pts: [[c.x - gx, c.y - gy], [a[0] - gx, a[1] - gy], [b[0] - gx, b[1] - gy]], col: c.fcol[k], hl: c.lit[k] > .2, l: rand(.85, 1.25), b: 0 }); }
  dhChips(c.x, c.y, few ? 2 : 6, ha, 220 * pw); DHX.flashes.push({ c, t: 0, T: .14 }); if (!few) { dhSpark(c.x + rand(-8, 8), c.y + rand(-8, 8), 1 + c.rank * .6); if (Math.random() < .5) dhP(c.x, c.y, rand(-15, 15), rand(-30, -10), rand(.6, 1), 10, 26, 'mist', false, { drag: 1.2 }); }
  if (q !== 2) { const T = 1.5 + .3 * (S.n.combo | 0); DHX.combo = DHX.t - DHX.comboT < T ? DHX.combo + 1 : Math.max(1, 10 * (S.e.racha | 0)); DHX.comboT = DHX.t; if (DHX.combo > S.best) S.best = DHX.combo; dhComboMile(); }
  const oro = c.sp === 2, v = c.max / 10 * Glaciar.gotas(S) * dhComboX() * (oro ? Glaciar.oro(S) : 1); dhSuelta(c.x, c.y, v, q === 2, oro ? 9 : few ? 1 : 1 + (Math.random() * 2.4 | 0), oro);
  if (P && !ultLocked(P)) { P.ult = Math.min(1, P.ult + (q === 2 ? .15 : .7) / (ULT_KILLS * (1 + .15 * P.ults)) * P.ultMult); if (P.ult >= 1 && !P.ultReadyShown) { P.ultReadyShown = true; addText(P.x, P.y - 56, MOBILE ? '¡Ulti lista!' : '¡Ulti lista! Pulsa Q', P.c.color, 19, true, 1.6); sfx('ready'); } }
  game.shake = Math.min(7, (game.shake || 0) + (q === 2 ? .2 : .8 + c.rank)); if (DHX.brkF === 1) dhSnd('break', 1); else if (DHX.brkF === 6) dhSnd('break', 2); else if (DHX.brkF === 16) dhSnd('avalanche');
  if (!DHX.chain) { DHX.chain = 1; dhEach(c.x, c.y, c.r * 1.1, m => { if (m !== c) dhChunkHit(m, c.max * .12, c.x, c.y, false, q || 1); }); DHX.chain = 0; }   // la grieta salta a los de al lado
  if (c.sp === 1) DHX.booms.push({ x: c.x, y: c.y, t: .08, pw: Math.max(Glaciar.vida(S.d) * .9, dhE() * 1.1) * Glaciar.polvora(S) * (dhE() * 9 < Glaciar.vida(S.d) ? .6 : 1), R: 85 * (1 + .05 * (S.n.radio | 0)), met: DHX.boomP ? 0 : S.n.metralla | 0 });
  if (oro) { S.oro = (S.oro || 0) + 1; dhSnd('gold'); dhChips(c.x, c.y, dhFew() ? 4 : 12, undefined, 240, '#fbbf24'); dhText(c.x, c.y - 34, '¡Oro!', '#fde047', 19, 1.1); }
  if (c.sec) dhReveal(c.sec); c.sp = 0;
}
const dhComboX = () => 1 + (1 + .3 * (DHS.n.combote | 0)) * Math.min(1, DHX.combo / 60);
const DH_CMB = [[10, '¡Bien!', '#e0f2fe'], [25, '¡Rompehielos!', '#7dd3fc'], [50, '¡Destrozo total!', '#c4b5fd'], [100, '¡AVALANCHA!', '#f9a8d4'], [200, '¡DESHIELO!', '#fde047'], [400, '¡IMPARABLE!', '#fdba74'], [800, '¡LEYENDA!', '#fca5a5']];
function dhComboMile() { const m = DH_CMB.find(q => q[0] === DHX.combo); if (!m || DHX.cae || DHX.win || (DHX.pop && DHX.pop.t < DHX.pop.T)) return; DHX.cmbPop = { s: m[1], c: m[2], t: 0, n: m[0] }; if (m[0] > 25) dhSnd('secret'); if (me) for (let k = 0; k < 8; k++) dhSpark(me.x + rand(-50, 50), me.y + rand(-50, 50), .8); }
// gotas de verdad: saltan, botan y se van contigo
function dhSuelta(x, y, v, ay, n, oro) {
  DHX.acc += v; if (ay) DHX.hacc += v; const G = DHX.gts, tope = dhFew() ? 60 : 170; if (G.length >= tope) { const o = G[Math.random() * G.length | 0]; o.v += v; return; } n = Math.min(n, tope - G.length);
  for (let k = 0; k < n; k++) { const a = rand(0, TAU), s = rand(30, oro ? 190 : 110); G.push({ x, y, z: 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: rand(130, 260), v: v / n, oro, t: -rand(0, .16), s: rand(.8, 1.15), b: 0 }); }
}
function dhCobra(v) { DHS.g += v; DHS.tot += v; DHX.gotPulse = 1; }
function dhGotasTick(dt) {
  const m = me; for (const g of DHX.gts) { g.t += dt; g.z += g.vz * dt; g.vz -= 760 * dt; if (g.z <= 0) { g.z = 0; if (g.b < 2) { g.vz = -g.vz * .45; g.vx *= .6; g.vy *= .6; g.b++; } else g.vz = 0; }
    if (g.t > .42 && m) { const dx = m.x - g.x, dy = m.y - g.y, d = Math.hypot(dx, dy) || 1, s = Math.min(1100, 160 + (g.t - .42) * 1500); g.vx += (dx / d * s - g.vx) * Math.min(1, dt * 9); g.vy += (dy / d * s - g.vy) * Math.min(1, dt * 9); if (d < 20 || d < s * dt * 1.5) { g.fin = 1; dhCobra(g.v); dhSnd(g.oro ? 'moneda' : 'drop'); } }
    g.x += g.vx * dt; g.y += g.vy * dt; }
  if (DHX.gts.some(g => g.fin)) DHX.gts = DHX.gts.filter(g => !g.fin);
}
function dhRecogeTodo() { for (const g of DHX.gts) dhCobra(g.v); DHX.gts = []; }
function dhBoomGo(B) {   // núcleo explosivo, meteorito y metralla
  const few = dhFew(), hit = []; dhEach(B.x, B.y, B.R, n => hit.push(n)); DHX.boomP = 1; for (const n of hit) dhChunkHit(n, B.pw * (1 - .45 * Math.hypot(n.x - B.x, n.y - B.y) / B.R), B.x, B.y, false, 3); DHX.boomP = 0; DHS.bum = (DHS.bum || 0) + 1;
  const Bo = DHX.boss; if (Bo && Math.hypot(Bo.x - B.x, Bo.y - 30 - B.y) < B.R + 40) dhBossHit(B.pw * 2, false);
  if (DHX.boomF++ < 4) { rings.push({ x: B.x, y: B.y, r: 0, max: B.R, t: 0, life: .4, color: DHV.i === 1 ? '#f472b6' : DHV.i === 3 ? '#a78bfa' : '#fb923c', boom: 1 + (B.mat | 0) }); dhQuema(B.x, B.y, B.R * .8); }
  dhChips(B.x, B.y, few ? 6 : 18, undefined, 340); game.shake = Math.max(game.shake || 0, B.gordo ? 14 : 8); sfx('boom', 'fuego');
  for (let k = 0; k < B.met; k++) { const c = dhVivo(); if (c) DHX.mets.push({ x0: B.x, y0: B.y, x: c.x, y: c.y, t: -k * .04, T: .5, alto: 110, pw: B.pw * .5, R: 30, chico: 1 }); }
}

// ---------------------------------------------------------------- los trozos son «enemigos» para el motor
function dhProxy(c) {
  const e = { type: 'hielo', t: DH_ET, x: c.x, y: c.y, r: c.r, hp: 1e9, maxHp: 1e9, speed: 0, dmg: 0, dmgScale: 0, flash: 0, slow: 0, stun: 0, dot: null, dead: false, wob: 0, shootT: 99, strafe: 1, auraT: 0, touchT: 0, lungeT: 99, lunge: 0, seed: 0, dhc: c.id, id: ++enemyIdSeq, xp: 0, coin: 0 };
  c.e = e; enemies.push(e); DHX.act.add(c.id);
}
function dhSync() {
  const m = 90, x0 = cam.x - m, y0 = cam.y - m, x1 = cam.x + VW + m, y1 = cam.y + VH + m; for (const id of DHX.act) { const c = DH_C[id]; if (!c.alive || c.x < x0 || c.x > x1 || c.y < y0 || c.y > y1) { if (c.e) { c.e.dead = true; c.e._dhOff = 1; c.e = null; } DHX.act.delete(id); } }
  for (const c of DH_C) if (c.alive && !c.e && c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1) dhProxy(c);
}
function dhProxyTick() {
  for (const id of DHX.act) { const c = DH_C[id], e = c && c.e; if (!e) continue; if (e.dead && !e._dhOff) { c.e = null; DHX.act.delete(id); if (me) asP(me, () => dhChunkHit(c, dhBudget(250 * dhK(me.c) * dhStr()), me.x, me.y, false, 0)); continue; } e.x = c.x; e.y = c.y; e.stun = e.slow = e.frozen = e.charm = e.flash = 0; e.dot = e._fz = null; e.hp = 1e9; }
  const B = DHX.boss, E = DHX.bossE; if (E) { if (B && B.hp > 0 && B.intro <= 0 && !DHX.cae) { if (E.dead || !enemies.includes(E)) { E.dead = false; E._dhOff = 0; if (!enemies.includes(E)) enemies.push(E); } E.x = B.x; E.y = B.y - 30; E.stun = E.slow = 0; E.dot = null; E.hp = 1e9; } else if (!E.dead) { E.dead = true; E._dhOff = 1; } }
}
function dhQuita() { for (const id of DHX.act) { const c = DH_C[id]; if (c && c.e) { c.e.dead = true; c.e._dhOff = 1; c.e = null; } } DHX.act.clear(); if (DHX.bossE) { DHX.bossE.dead = true; DHX.bossE._dhOff = 1; } }

// ---------------------------------------------------------------- tu personaje dentro del motor
function dhPrePlayer(Q, dt) {
  Q._dhox = Q.x; Q._dhoy = Q.y; if (DHX.cae && DHX.cae.f > 0) { mouse.down = false; updateCam(dt); return true; }
  if (DHX.frz > 0) { DHX.frz -= dt; mouse.down = false; if (DHX.frz <= 0) { dhIceBreakFx(Q.x, Q.y); dhText(Q.x, Q.y - 40, '¡Libre!', '#e0f2fe', 15); } updateCam(dt); return true; } return false;
}
const dhVuela = Q => Q.flight || Q.burrow || Q.copter > 0 || Q.sgFly > 0 || Q.jump;
function dhPostPlayer(Q) {   // el hielo y las paredes son sólidos (quien vuela o va bajo tierra pasa por encima del hielo)
  if (DHX.cae && DHX.cae.f > 0) { Q.x = DHX.cae.x; Q.y = DHX.cae.y; return; } const r = Math.min(Q.r, 17); if (dhVuela(Q)) { const c = dhChunkAt(Q.x, Q.y); if (c && !c.wall) return; Q.x = Q._dhox; Q.y = Q._dhoy; return; } if (dhFree(Q.x, Q.y, r)) return;
  const ox = Q._dhox, oy = Q._dhoy; if (dhFree(Q.x, oy, r)) Q.y = oy; else if (dhFree(ox, Q.y, r)) Q.x = ox; else if (dhFree(ox, oy, r)) { Q.x = ox; Q.y = oy; } else { const [fx, fy] = dhNearFree(Q.x, Q.y, r); Q.x = fx; Q.y = fy; } if (Q.dash) Q.dash = null;
}
function dhMash() { if (DHX.frz <= 0 || !me) return; DHX.frz -= .3; dhChips(me.x, me.y, 3, undefined, 120); dhSnd('tink', .9); game.shake = Math.max(game.shake || 0, 2); if (DHX.frz <= 0) { DHX.frz = 0; dhIceBreakFx(me.x, me.y); } }
function dhIceBreakFx(x, y) { dhChips(x, y, dhFew() ? 6 : 14, undefined, 200); dhSpark(x, y, 1.6); dhSnd('crack'); }

// ---------------------------------------------------------------- derrumbe y caída
function dhDerrumba(era) { if (DHX.cae || !me) return; DHX.cae = { f: 0, t: 0, x: me.x, y: me.y, era: era || 0, t0: DHX.t - DHX.capT }; game.shake = 6; dhSnd('avalanche'); if (!era) dhPop('¡El suelo cede!', '', '#e0f2fe', 1.1); DHX.frz = 0; }
function dhCaeTick(dt) {
  const K = DHX.cae; if (!K) return; K.t += dt;
  if (K.f === 0) {   // tiembla y se raja; lo que queda de hielo se viene abajo y da sus gotas
    K.x = me.x; K.y = me.y; game.shake = Math.max(game.shake || 0, 3 + K.t * 7); const R = K.t * 900; let n = 0; if (!K.era) for (const c of DH_C) if (c.alive && n < 26 && Math.hypot(c.x - K.x, c.y - K.y) < R) { n++; const K0 = DHX.cae; DHX.cae = null; DHX.chain = 1; dhBreak(c, K.x, K.y, 1); DHX.chain = 0; DHX.cae = K0; }
    if (Math.random() < dt * 14) dhP(rand(cam.x, cam.x + VW), rand(cam.y, cam.y + VH), rand(-20, 20), rand(-20, 20), .8, 14, 40, 'dust', false, {}); if (K.t > .95) { K.f = 1; K.t = 0; K.foto = 1; DHX.booms = []; dhQuita(); sfx('crujido'); }
  } else if (K.f === 1) { if (K.foto === 2) { K.foto = 0; dhSiguiente(K); } if (!K.foto && K.t > 1.15) { K.f = 2; K.t = 0; DHX.cae = null; dhAterriza(K); } }
}
function dhSiguiente(K) {   // ya hay foto de la capa vieja: se prepara la nueva debajo
  const S = DHS, G = Glaciar; dhRecogeTodo(); if (K.era) dhEraYa(); else { S.g *= 1 + .02 * (S.n.ahorro | 0); let salto = 1; const w = Glaciar.reino(S.d);
    if (dhJefe()) { const q = dhClave('tro', w, 0); if (S.d <= 50 && !S.vis[q]) { S.vis[q] = 1; K.tro = w; dhCuenta(); } if (S.d === 50 && !S.fin) { S.fin = 1; K.fin = 1; } }
    else if (S.n.vertigo && K.t0 < 16) while (salto <= S.n.vertigo && !G.esJefe(S.d + salto) && S.d + salto < S.mej) { dhCobra(G.vida(S.d + salto) * 1.45 * G.trozos(S.d + salto) / 10 * G.gotas(S)); salto++; }
    K.salto = salto; S.d += salto; S.max = Math.max(S.max, S.d); if (S.d > S.mej) { S.mej = S.d; K.rec = 1; } }
  dhClearFx(); DHX.boss = DHX.bossE = DHX.win = null; const w0 = DHV; dhLayer(); K.nuevo = w0 !== DHV; me.x = K.x = DH_START.x; me.y = K.y = DH_START.y; me.vx = me.vy = 0; me.dash = null; for (const h of [...DHX.hs, ...DHX.peng, ...DHX.bolas, ...DHX.drones]) { h.x = me.x + rand(-40, 40); h.y = me.y + rand(-40, 40); h.tg = null; h.look = 0; h.ice = 0; h.cube = 0; h.pop = 1; }
  bullets.length = 0; zones.length = 0; walls = new OA(); markers = new OA(); decals = []; updateCam(9); cam.x = clamp(me.x - VW / 2, Math.min(0, (DHW - VW) / 2), Math.max(0, DHW - VW)); cam.y = clamp(me.y - VH / 2, Math.min(0, (DHH - VH) / 2), Math.max(0, DHH - VH)); DHX.capT = DHX.t; dhSave();
}
function dhAterriza(K) {
  const S = DHS, L = S.n.impacto | 0, R = L ? 45 + 9 * L : 0; dhSync(); game.shake = 13; sfx('maza'); dhSnd('kaboom'); dhOnda(me.x, me.y, Math.max(120, R * 1.2), .42, '#ffffff', 20); dhGrieta(me.x, me.y, 110 + R * .4); dhChips(me.x, me.y, dhFew() ? 8 : 24, undefined, 300);
  for (let k = 0; k < (dhFew() ? 6 : 16); k++) { const a = k * TAU / 16; dhP(me.x + Math.cos(a) * 24, me.y + Math.sin(a) * 24, Math.cos(a) * rand(120, 220), Math.sin(a) * rand(120, 220), rand(.5, .9), 13, 36, 'dust', false, { drag: 3.2 }); }
  if (R) { const m = dhE() * 12 * L; dhEach(me.x, me.y, R, c => dhChunkHit(c, m, me.x, me.y, false, 1)); }
  const j = dhJefe(), l = (S.d - 1) % 10 + 1; if (K.era) dhPop('Era glacial ' + (S.era + 1), 'Todo vuelve a helarse… pero tú eres más fuerte', '#c4b5fd', 3.2);
  else if (K.nuevo) dhPop(DHV.name, `Capa ${S.d} · ${DHV.intro[1]}`, DH_WT[DHV.i], 3.4); else if (j) dhPop(DHV.boss.name, `Capa ${S.d} · su castillo está enterrado aquí`, `rgb(${DHV.boss.glow})`, 3); else dhPop('Capa ' + S.d, K.salto > 1 ? `¡Caes ${K.salto} capas de golpe!` : K.rec && S.era ? '¡Más hondo que nunca!' : '', DH_WT[DHV.i], 1.9);
  if (K.tro !== undefined) dhToast(`${DH_WORLDS[K.tro].trophy[1]}`, 'Trofeo de jefe · rompes un 30 % más para siempre', '#fde68a'); if (K.fin) dhFinCard(); if (!K.era && !K.fin) dhConsejo(); dhPanelNuevo();
}
function dhVuelveA(d) { DHS.d = d; }
// ---------------------------------------------------------------- Era glacial (reinicio a cambio de copos)
const dhGana = () => Glaciar.copos(DHS), dhInicio = S => { const k = 1 + 3 * Glaciar.le(S, 'ascensor'); return Math.max(1, Math.min(k, S.mej - 4)); };
function dhEraYa() {
  const S = DHS, c = dhGana(); S.c += c; S.ct += c; S.era++; S.g = 0; S.tt += S.t; S.t = 0; S.n = {}; const m = 3 * Glaciar.le(S, 'mochila'); if (m) { S.n.fuerza = m; S.n.rapidez = Math.min(12, m); S.n.caudal = m; }
  S.d = S.max = dhInicio(S); DHX.combo = 0; DHX.rate = 0; S.hr = 0; DHX.hs = []; DHX.bolas = []; DHX.drones = []; dhRehaz(); dhSyncHelpers();
}
function dhRehaz() { if (!me) return; const b = me._dhB || (me._dhB = [me.rateMult, me.cdMult, me.ultMult, me.spdMult === undefined ? null : me.spdMult]); me.rateMult = b[0] * (1 + .06 * (DHS.n.rapidez | 0)); me.cdMult = b[1] * Math.pow(.94, DHS.n.recarga | 0); me.ultMult = b[2] * (1 + .15 * (DHS.n.ulti | 0)); me.dhSpd = 1 + .05 * (DHS.n.botas | 0); }

// ---------------------------------------------------------------- ingenios
function dhHit1(x, y, r, dm, q) { let n = 0; dhEach(x, y, r, c => { n++; dhChunkHit(c, dm, x, y, false, q || 1); }); const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0 && Math.hypot(B.x - x, B.y - 30 - y) < r + 40) { dhBossHit(dm, false); n++; } return n; }
const dhPicoPos = k => { const n = DHS.n.picos | 0, a = DHX.picA + k * TAU / n, r = 66 + (n > 3 && k % 2 ? 26 : 0); return [me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, a]; };
function dhIngenios(dt) {
  const S = DHS, G = Glaciar, E = dhE() * G.ingenio(S), n = S.n.picos | 0; if (!me) return;
  if (n) { DHX.picA += dt * 2.7; DHX.picT -= dt; if (DHX.picT <= 0) { DHX.picT = .16; for (let k = 0; k < n; k++) { const [x, y] = dhPicoPos(k), c = dhChunkAt(x, y); if (c && c.alive) { dhChunkHit(c, E * G.pico(S) * .32, me.x, me.y, false, 1); dhChips(x, y, 1, undefined, 140); dhSnd('pick'); } else if (DHX.boss && Math.hypot(DHX.boss.x - x, DHX.boss.y - 30 - y) < 50) dhBossHit(E * G.pico(S) * .32, false); } } }
  while (DHX.bolas.length < (S.n.bola | 0)) { const a = rand(0, TAU); DHX.bolas.push({ x: me.x, y: me.y, vx: Math.cos(a) * 270, vy: Math.sin(a) * 270, r: 15, rot: 0, h: 0, pop: 1 }); }
  for (const b of DHX.bolas) { b.h += dt; b.pop = Math.max(0, b.pop - dt * 2); b.rot += dt * 9; const golpea = (nx, ny) => { const c = dhChunkAt(nx, ny); if (c && c.alive) { const w = E * G.pBola * clamp(b.h, .1, 1.4) * 1.4; b.h = 0; dhChunkHit(c, w, b.x, b.y, false, 1); dhChips(nx, ny, 2, undefined, 170); dhSnd('thud'); return c.alive || c.rank > .5; } return dhSolid(nx, ny); };
    let nx = b.x + b.vx * dt, sx = Math.sign(b.vx) * b.r, ny = b.y + b.vy * dt, sy = Math.sign(b.vy) * b.r; if (golpea(nx + sx, b.y)) { b.vx *= -1; nx = b.x; } if (golpea(b.x, ny + sy)) { b.vy *= -1; ny = b.y; } b.x = nx; b.y = ny; if (dhSolid(b.x, b.y)) { [b.x, b.y] = dhNearFree(b.x, b.y, 14); const c = dhNearIce(b.x, b.y, 900), a = c ? Math.atan2(c.y - b.y, c.x - b.x) + rand(-.4, .4) : rand(0, TAU); b.vx = Math.cos(a) * 270; b.vy = Math.sin(a) * 270; }
    if ((b.g = (b.g || 0) - dt) <= 0) { b.g = 2.2; const c = dhBestIce(b.x, b.y, 600, 1e300, 1), a = c ? Math.atan2(c.y - b.y, c.x - b.x) + rand(-.3, .3) : rand(0, TAU); if (!c || Math.hypot(c.x - b.x, c.y - b.y) > 90) { b.vx = Math.cos(a) * 270; b.vy = Math.sin(a) * 270; } } if (DHX.boss && Math.hypot(DHX.boss.x - b.x, DHX.boss.y - 30 - b.y) < 55 && b.h > .5) { dhBossHit(E * G.pBola * b.h, false); b.h = 0; b.vx *= -1; b.vy *= -1; } }
  while (DHX.drones.length < (S.n.dron | 0)) DHX.drones.push({ x: me.x, y: me.y, a: 0, z: 40, tg: null, tk: 0, pop: 1, i: DHX.drones.length });
  for (const b of DHX.drones) { b.pop = Math.max(0, b.pop - dt * 2); if (!b.tg || !b.tg.alive) { b.tg = dhBestIce(b.x, b.y, 420, E * G.pDron, 170, c => DHX.drones.some(o => o !== b && o.tg === c)) || dhNearIce(b.x, b.y, 1400); b.on = 0; } const bo = DHX.boss && DHX.boss.intro <= 0 ? DHX.boss : null, tx = bo ? bo.x + Math.cos(b.i * 2) * 30 : b.tg ? b.tg.x : me.x + Math.cos(b.i * 2) * 50, ty = bo ? bo.y - 30 : b.tg ? b.tg.y : me.y - 40, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy), s = Math.min(d, 210 * dt); if (d > 1) { b.x += dx / d * s; b.y += dy / d * s; b.a += dhAng(Math.atan2(dy, dx) - b.a) * Math.min(1, dt * 5); } b.on = d < 12 && (b.tg || bo);
    if (b.on && (b.tk -= dt) <= 0) { b.tk = .15; if (bo) dhBossHit(E * G.pDron * .15, false); else { dhChunkHit(b.tg, E * G.pDron * .15, b.x, b.y - 10, false, 1); dhChips(b.x, b.y, 1, undefined, 160); } } }
  if (S.n.lente && !DHX.cae) { if ((DHX.lenT -= dt) <= 0) { DHX.lenT = 9; const c = dhVivo(), a = c ? Math.atan2(c.y - me.y, c.x - me.x) : rand(0, TAU), L = 420; DHX.len = { t: 0, T: 1.9, x0: clamp(me.x - Math.cos(a) * 90, DH_B[0], DH_B[2]), y0: clamp(me.y - Math.sin(a) * 90, DH_B[1], DH_B[3]), x1: clamp(me.x + Math.cos(a) * L, DH_B[0], DH_B[2]), y1: clamp(me.y + Math.sin(a) * L, DH_B[1], DH_B[3]), R: 74, ya: new Set() }; sfx('aafire'); }
    const Q = DHX.len; if (Q) { Q.t += dt; const f = clamp((Q.t - .35) / 1.3, 0, 1); Q.x = Q.x0 + (Q.x1 - Q.x0) * f; Q.y = Q.y0 + (Q.y1 - Q.y0) * f; if (Q.t > .35 && Q.t < 1.65) { dhEach(Q.x, Q.y, Q.R, c => { if (!Q.ya.has(c)) { Q.ya.add(c); dhChunkHit(c, E * G.pLente(S) * .15, Q.x, Q.y, false, 3); } }); if (DHX.boss && !Q.jef && Math.hypot(DHX.boss.x - Q.x, DHX.boss.y - 30 - Q.y) < Q.R + 30) { Q.jef = 1; dhBossHit(E * G.pLente(S) * 2, false); } if (Math.random() < dt * 30) dhP(Q.x + rand(-60, 60), Q.y + rand(-60, 60), 0, -40, .7, 12, 34, 'steam', false, {}); } if (Q.t > Q.T) DHX.len = null; } }
  if (S.n.tormenta && !DHX.cae && (DHX.torT -= dt) <= 0) { DHX.torT = 1.1; let c = dhNearIce(me.x + rand(-160, 160), me.y + rand(-160, 160), 700), n2 = 3 + 2 * S.n.tormenta, pts = [{ x: me.x, y: me.y - 20 }], ya = new Set(); const w = E * G.pTor(S) * 1.1; while (c && n2-- > 0) { ya.add(c); for (let k = 1; k <= 3; k++) { const p = pts[pts.length - 1]; pts.push(k === 3 ? { x: c.x, y: c.y } : { x: p.x + (c.x - p.x) / (4 - k) + rand(-12, 12), y: p.y + (c.y - p.y) / (4 - k) + rand(-12, 12) }); } dhChunkHit(c, w, pts[0].x, pts[0].y, false, 1); const p = c; c = null; let bd = 1e9; dhEach(p.x, p.y, 130, q => { const d = Math.abs(Math.hypot(q.x - p.x, q.y - p.y) - 75) + (ya.has(q) ? 1e4 : 0) + rand(0, 40); if (d < bd && d < 5e3) { bd = d; c = q; } }); } if (pts.length > 1) { bolts.push({ pts, t: 0, life: .34, w: 'zeus' }); dhSnd('zap'); } if (DHX.boss) dhBossHit(w * 3, false); }
  if (S.n.meteoro && !DHX.cae && (DHX.metT -= dt) <= 0) { DHX.metT = 16 - .7 * S.n.meteoro; const c = dhVivo(); if (c) DHX.mets.push({ x0: c.x - 260, y0: c.y - 620, x: c.x, y: c.y, t: 0, T: 1.05, alto: 0, pw: dhE() * G.pMet(S), R: 95 * (1 + .05 * (S.n.radio | 0)), gordo: 1 }); }
  for (const m of DHX.mets) { m.t += dt; if (m.t >= m.T) { m.fin = 1; dhBoomGo({ x: m.x, y: m.y, pw: m.pw, R: m.R, met: 0, gordo: m.gordo }); } } if (DHX.mets.some(m => m.fin)) DHX.mets = DHX.mets.filter(m => !m.fin);
}

// ---------------------------------------------------------------- equipo: los ocho contratados y los héroes liberados
const dhHelpDef = h => h.fr ? DH_FRIEND[h.fr] : { fx: Glaciar.AYU[h.i][1], how: Glaciar.AYU[h.i][0], id: Glaciar.N['h' + h.i][2] }, dhHelpPow = h => h.fr ? Glaciar.amigo(DHS) : Glaciar.ayuda(DHS, h.i);
function dhSyncHelpers(init) {
  const add = o => { const a = DHX.hs.length * 2.4, [x, y] = dhNearFree(me.x + Math.cos(a) * 46, me.y + Math.sin(a) * 46, 13); DHX.hs.push(Object.assign({ x, y, a: -1.57, tx: x, ty: y - 80, look: 0, cd: rand(.2, 1), act: 0, ice: 0, cube: 0, walk: 0, pop: init ? 0 : 1, tick: 0, hasT: 0, tg: null }, o)); };
  for (let i = 0; i < 8; i++) if (DHS.n['h' + i] && !DHX.hs.some(h => h.i === i)) add({ i }); for (const k in DHS.vis) if (k.startsWith('hero')) { const [w, q] = k.slice(4).split('_'), id = DH_WORLDS[w].heroes[q][0]; if (!DHX.hs.some(h => h.fr === id)) add({ fr: id, i: 8 + DHX.hs.length }); }
}
function dhHelperHit(h, x, y, r, frac, a, half) {
  const pw = dhHelpPow(h), L = []; dhEach(x, y, r, c => { if (!half || Math.abs(dhAng(Math.atan2(c.y - y, c.x - x) - a)) <= half) L.push(c); }); const dm = pw * frac / Math.max(1, L.length * .7); for (const c of L) dhChunkHit(c, dm, h.x, h.y, false, 2);
  const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0 && Math.hypot(B.x - x, B.y - 30 - y) < r + 46) dhBossHit(pw * frac * .8, false, 1); return L.length;
}
function dhFindIce(h) {
  const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0) { h.tx = B.x + rand(-30, 30); h.ty = B.y - 20; h.tg = null; h.hasT = 1; return; } const pw = Math.max(1, dhHelpPow(h)), otros = DHX.hs.filter(q => q !== h && q.tg), sk = q => otros.some(o => Math.hypot(o.tg.x - q.x, o.tg.y - q.y) < 90);
  const c = dhBestIce(h.x, h.y, 600, pw, 95, sk) || dhBestIce(h.x, h.y, 600, pw, 95) || dhNearIce(h.x, h.y, 2000); if (c) { h.tg = c; h.tx = c.x; h.ty = c.y; h.hasT = 1; } else { h.tg = null; h.hasT = 0; }
}
function dhHelperTick(h, dt) {
  const fx = dhHelpDef(h).fx, few = dhFew(); h.pop = Math.max(0, h.pop - dt * 2); if (h.ice > 0) { h.ice -= dt; if (h.ice <= 0) { h.cube = 0; dhIceBreakFx(h.x, h.y); } return; } if (DHX.cae) { h.act = 0; return; }
  if (dhSolid(h.x, h.y)) [h.x, h.y] = dhNearFree(h.x, h.y, 13); h.look -= dt; if (h.look <= 0 || (h.hasT && h.tg && !h.tg.alive)) { h.look = 1.2; dhFindIce(h); } if (!h.hasT) { h.walk = 0; return; }
  const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy) || 1, want = fx === 'spin' || fx === 'drill' ? 22 : 'cone pick smash slash'.includes(fx) ? 46 : fx === 'beam' || fx === 'atomic' ? 200 : fx === 'stretch' ? 150 : 140;
  h.walk = 0; if (d > want && !(h.act > 0 && fx !== 'spin' && fx !== 'drill')) { const sp = (fx === 'spin' && h.act > 0 ? 170 : 115) * dt, ox = h.x, oy = h.y; dhMove(h, dx / d * sp, dy / d * sp, 12); h.walk = Math.hypot(h.x - ox, h.y - oy) > .2 ? 1 : 0; if (!h.walk && d > want + 50) { h.blk = (h.blk || 0) + dt; if (h.blk > .5) { h.blk = 0; const c = dhNearIce(h.x, h.y, 160); if (c) { h.tg = c; h.tx = c.x; h.ty = c.y; h.look = 2.5; } } } else h.blk = 0; }
  h.a += dhAng(Math.atan2(dy, dx) - h.a) * Math.min(1, dt * 7); const C = Math.cos(h.a), Z = Math.sin(h.a), hx = h.x + C * 22, hy = h.y + Z * 22, tx = h.tx, ty = h.ty, inR = d < want + 90; h.cd -= dt; if (h.act > 0) h.act -= dt;
  if (fx === 'cone') { h.soplo = inR; if (inR && (h.tick -= dt) <= 0) { h.tick = .25; dhHelperHit(h, h.x, h.y, 92, .25, h.a, .45); } }
  if (fx === 'spin' && h.act > 0 && (h.tick -= dt) <= 0) { h.tick = .2; dhHelperHit(h, h.x + C * 14, h.y + Z * 14, 46, .4); }
  if (fx === 'drill' && inR) { h.act = .3; if ((h.tick -= dt) <= 0) { h.tick = .15; if (dhHelperHit(h, hx + C * 8, hy + Z * 8, 30, .15)) dhSnd('pick'); } }
  if (h.cd > 0 || !inR) return; const da = f => later(f, () => { if (DHX.on && !DHX.cae) golpe(); }); let golpe = () => { };
  if (fx === 'pick') { h.cd = .55; h.act = .22; golpe = () => { if (dhHelperHit(h, hx, hy, 34, .55)) { dhChips(hx, hy, few ? 2 : 5, undefined, 170); dhSnd('pick'); } }; da(.1); }
  else if (fx === 'bolt') { h.cd = 1.2; h.act = .3; const x = tx + rand(-14, 14), y = ty + rand(-14, 14), pts = []; for (let k = 0; k <= 8; k++) pts.push({ x: x + 40 * (1 - k / 8) + (k && k < 8 ? rand(-18, 18) : 0), y: y - 330 * (1 - k / 8) }); bolts.push({ pts, t: 0, life: .34, w: h.fr ? 'kakashi' : 'tronador' }); dhHelperHit(h, x, y, 48, 1.2); dhChips(x, y, few ? 2 : 6, undefined, 200); dhSnd('zap'); }
  else if (fx === 'smash') { h.cd = .9; h.act = .25; golpe = () => { dhHelperHit(h, hx + C * 10, hy + Z * 10, 52, .9); dhOnda(hx, hy, 60, .3, h.fr ? DH_FRIEND[h.fr].col : '#86efac', 9); dhGrieta(hx, hy, 40); game.shake = Math.max(game.shake || 0, 2); dhSnd('thud'); }; da(.12); }
  else if (fx === 'spin') { h.cd = 2.8; h.act = 1.4; h.tick = 0; }
  else if (fx === 'slash') { h.cd = .6; h.act = .2; h.sw = -(h.sw || 1); DHX.shots.push({ kind: 'slash', x: h.x, y: h.y, a: h.a, t: 0, T: .24, dir: h.sw, col: DH_FRIEND[h.fr].col }); dhHelperHit(h, h.x, h.y, 64, .6, h.a, .9); dhSnd('tink', .8); }
  else if (fx === 'stretch') { h.cd = 1; h.act = .45; DHX.shots.push({ kind: 'arm', h, x1: tx, y1: ty, t: 0, T: .45, col: DH_FRIEND[h.fr].col }); golpe = () => { dhHelperHit(h, tx, ty, 42, 1); dhChips(tx, ty, 5, undefined, 190); dhSnd('thud'); }; da(.2); }
  else if (fx === 'beam' || fx === 'atomic') { const T = fx === 'beam' ? 1.9 : 2.3; h.cd = T * 1.9; h.act = T; DHX.beams.push({ h, t: 0, T, ch: .6, kind: fx, tick: 0, L: fx === 'beam' ? 320 : 380, w: fx === 'beam' ? 20 : 26 }); }
  else if (fx !== 'cone' && fx !== 'drill') h.cd = 1;
}
function dhBeamsTick(dt) {
  for (const B of DHX.beams) { B.t += dt; const h = B.h; if (B.t < B.ch) continue; if (!B.snd) { B.snd = 1; dhSnd('beam'); game.shake = Math.max(game.shake || 0, 4); } if ((B.tick -= dt) > 0) continue; B.tick = .1; const set = new Set(), C = Math.cos(h.a), Z = Math.sin(h.a), x0 = h.x + C * 20, y0 = h.y + Z * 20, pw = dhHelpPow(h) * (B.kind === 'atomic' ? 4.3 : 3.6) / ((B.T - B.ch) / .1);
    for (let d = 0; d <= B.L; d += 26) dhEach(x0 + C * d, y0 + Z * d, B.w, c => set.add(c)); const dm = pw / Math.max(1, set.size * .6); for (const c of set) dhChunkHit(c, dm, h.x, h.y, false, 2); const o = DHX.boss; if (o && o.intro <= 0 && o.hp > 0) { const dx = o.x - x0, dy = o.y - 30 - y0, u = dx * C + dy * Z; if (u > 0 && u < B.L && Math.abs(-dx * Z + dy * C) < B.w + 40) dhBossHit(pw * .8, false, 1); } }
  DHX.beams = DHX.beams.filter(B => B.t < B.T && DHX.hs.includes(B.h) && B.h.ice <= 0 && !DHX.cae);
}

// ---------------------------------------------------------------- lo que había dentro del hielo
function dhPremio(k) { const v = dhVida() / 10 * Glaciar.gotas(DHS) * 1.45 * k; return v; }
function dhReveal(s) {
  if (s.vis) return; s.vis = 1; s.t = 0; const S = DHS, col = s.type; DHX.revs.push({ s, t: 0 }); dhSnd('secret'); game.shake = Math.max(game.shake || 0, 4); for (let q = 0; q < (dhFew() ? 3 : 8); q++) dhSpark(s.x + rand(-26, 26), s.y + rand(-26, 26), rand(.6, 1.1));
  if (col === 'chest') { S.cof = (S.cof || 0) + 1; const v = dhPremio(28); dhSuelta(s.x, s.y, v, false, dhFew() ? 8 : 22, true); dhText(s.x, s.y - 40, `¡Cofre! +${dhFmt(v)}`, '#fde68a', 19, 1.6); dhSnd('gold'); return; }
  if (col === 'mob') { DHX.mobs.push({ e: dhFakeMob(s.ty, s.x, s.y), t: 0, a: s.a, sp: rand(130, 165) }); dhText(s.x, s.y - 34, '¡Atrápalo!', '#fca5a5', 16, 1.4); return; }
  S.vis[dhClave(col, s.w, s.k)] = 1; dhCuenta(); const n = S.col[col], tot = DH_COLN[col][1];
  if (col === 'gem') dhToast(`¡${DH_GEMS[(s.w * 3 + s.k) % DH_GEMS.length][2]}!`, `Rompes un 12 % más para siempre · ${n}/${tot}`, DH_GEMS[(s.w * 3 + s.k) % DH_GEMS.length][0]);
  else if (col === 'peng') { DHX.peng.push({ x: s.x, y: s.y, a: 0, hop: 0 }); dhToast('¡Un pingüino de Gunter!', `Te sigue: gotas +8 % para siempre · ${n}/${tot}`, '#e9d5ff'); dhText(s.x, s.y - 30, '¡Wenk!', '#ffffff', 16, 1.2); }
  else if (col === 'hero') { dhToast(`¡Has liberado a ${charById(s.ty).name}!`, `Rompe hielo contigo para siempre · ${DH_FRIEND[s.ty].how}`, '#4ade80'); dhText(s.x, s.y - 40, '¡Gracias!', '#bbf7d0', 17, 1.4); later(.5, () => { if (DHX.on) dhSyncHelpers(); }); dhSnd('hire'); }
  else if (col === 'page') { dhToast(`${DHV.diary}: página ${s.k + 1}`, `Gotas +4 % para siempre · ${n}/${tot}`, '#f5e6c8'); }
  dhPanelNuevo(); dhSave();
}
function dhFakeMob(ty, x, y) { const t = ETYPES[ty] || ETYPES.zombi; return { type: ty, t, x, y, r: t.r, hp: 1, maxHp: 1, flash: 0, slow: 0, stun: 0, dot: null, dead: false, wob: Math.random() * 6, seed: Math.random() * 3, shootT: 9, strafe: 1, auraT: 0, touchT: 0, lungeT: 9, lunge: 0, ang: 0 }; }
function dhRevTick(dt) {
  for (const R of DHX.revs) R.t += dt; DHX.revs = DHX.revs.filter(R => R.t < 1.7); const m = me;
  for (const M of DHX.mobs) { M.t += dt; const e = M.e; e.wob += dt * 8; if (M.t < .6) { e.x += Math.sin(M.t * 70) * 1.2; continue; } if (m && M.t < .8) M.a = Math.atan2(e.y - m.y, e.x - m.x) + rand(-.4, .4); const ox = e.x, oy = e.y; dhMove(e, Math.cos(M.a) * M.sp * dt, Math.sin(M.a) * M.sp * dt, 10); if (Math.hypot(e.x - ox, e.y - oy) < .3) M.a += rand(1, 2.5); e.ang = M.a; if (m && Math.hypot(e.x - m.x, e.y - m.y) < e.r + 30) { M.t = 99; const v = dhPremio(16); dhSuelta(e.x, e.y, v, false, 10, true); dhText(e.x, e.y - 30, `¡Pillado! +${dhFmt(v)}`, '#fde68a', 18, 1.5); dhChips(e.x, e.y, 10, undefined, 220); dhSnd('gold'); } }
  DHX.mobs = DHX.mobs.filter(M => M.t < 7); let lx = m ? m.x : 0, ly = m ? m.y : 0; for (let k = 0; k < DHX.peng.length; k++) { const p = DHX.peng[k], dx = lx - p.x, dy = ly - p.y, d = Math.hypot(dx, dy), want = k ? 22 : 34; p.mv = 0; if (d > want) { const sp = Math.min(d - want, Math.max(90, d * 3) * dt); p.x += dx / d * sp; p.y += dy / d * sp; p.a = Math.atan2(dy, dx); p.mv = 1; p.hop += dt * 16; } lx = p.x; ly = p.y; }
}

// ---------------------------------------------------------------- jefe del reino (cada 10 capas)
function dhBossStart() {
  if (DHX.boss || DHX.cae) return; DHX.boss = { x: DH_CASTLE.x, y: DH_CASTLE.y + 10, hp: 0, max: 0, intro: 2.6, t: 0, fl: 0, atkT: 2.4, frzT: 7, mvA: 1.57, a: 1.57, ph: 0, say: 0, n: 0 }; DHX.boss.hp = DHX.boss.max = Glaciar.vidaJefe(DHS.d);
  DHX.bossE = { type: 'hielo', t: DH_ET, x: DH_CASTLE.x, y: DH_CASTLE.y, r: 40, hp: 1e9, maxHp: 1e9, speed: 0, dmg: 0, dmgScale: 0, flash: 0, slow: 0, stun: 0, dot: null, dead: true, _dhOff: 1, wob: 0, shootT: 99, strafe: 1, auraT: 0, touchT: 0, lungeT: 99, lunge: 0, seed: 0, dhBoss: 1, id: ++enemyIdSeq, xp: 0, coin: 0 };
  const B = DHV.boss; dhPop(B.name, B.intro[1], `rgb(${B.glow})`, 2.8); game.shake = 10; dhSnd('avalanche');
}
function dhBossHit(dm, crit, ay) {
  const B = DHX.boss; if (!B || B.intro > 0 || B.hp <= 0) return; dm *= 1 + clamp((B.t - 22) / 14, 0, 9);   // a partir de los veinte segundos se va derritiendo: con quien pega poco a uno solo, la pelea no se eterniza
  B.hp -= dm; B.fl = .1; B.sum = (B.sum || 0) + dm; if (!ay && Math.random() < .3) dhChips(B.x + rand(-20, 20), B.y - 30, 2, undefined, 140);
  if (!((B.numT || 0) > DHX.t)) { B.numT = DHX.t + .22; dhText(B.x + rand(-30, 30), B.y - 76, dhFmt(B.sum), crit ? '#fde047' : DHV.ice.hit, crit ? 20 : 16, .8); B.sum = 0; } dhSnd('tink', .7);
  const ph = B.hp / B.max < .33 ? 2 : B.hp / B.max < .66 ? 1 : 0; if (ph > B.ph) { B.ph = ph; const T = ph === 1 ? DHV.boss.ph1 : DHV.boss.ph2; dhToast(T[0], T[1], `rgb(${DHV.boss.glow})`); dhOnda(B.x, B.y - 30, 230, .6, `rgb(${DHV.boss.glow})`, 22); game.shake = 9; dhSnd('freeze'); dhSuelta(B.x, B.y, dhPremio(12), false, 12, true); } if (B.hp <= 0) dhBossWin();
}
function dhFreezeMe() { if (DHX.frz > 0 || !me || me.dead || DHX.cae || DHX.win) return; DHX.frz = 1.6; dhSnd('freeze'); game.flash = .1; game.shake = Math.max(game.shake || 0, 6); DHX.combo = Math.floor(DHX.combo / 2); dhChips(me.x, me.y, 10, undefined, 160, DHV.boss.cube[0]); dhText(me.x, me.y - 44, DHV.boss.trap, DHV.boss.cube[0], 16, 1.4); }
function dhBossTick(dt) {
  const B = DHX.boss, W = DHX.win, pl = me; if (!B || !pl) return; B.t += dt; B.fl = Math.max(0, B.fl - dt);
  if (W) { W.t += dt; if (W.t > .9 && !W.cas) { W.cas = 1; for (let q = 0; q < (dhFew() ? 24 : 70); q++) dhChips(DH_CASTLE.x + rand(-140, 140), DH_CASTLE.y + rand(-80, 80), 1, undefined, 280, q % 2 ? DHV.cas.w0 : DHV.cas.w1); dhOnda(DH_CASTLE.x, DH_CASTLE.y, 260, .6, DHV.cas.w1, 24); dhSnd('kaboom'); game.shake = 14; } if (W.t > 2.3 && !DHX.cae) dhDerrumba(); return; }
  if (B.intro > 0) { B.intro -= dt; B.y = DH_CASTLE.y + 10 + (1 - Math.max(0, B.intro) / 2.6) * 120; if (Math.random() < dt * 30) dhChips(DH_CASTLE.x + rand(-130, 130), DH_CASTLE.y + rand(-70, 70), 1, undefined, 160); game.shake = Math.max(game.shake || 0, 3); return; }
  B.mvA += dt * (.5 + B.ph * .25); const tx = clamp(DH_CX + (pl.x - DH_CX) * .4 + Math.cos(B.mvA) * 170, DH_B[0] + 50, DH_B[2] - 50), ty = clamp(DH_CY - 40 + (pl.y - DH_CY) * .4 + Math.sin(B.mvA * 1.3) * 90, DH_B[1] + 50, DH_B[3] - 30); B.x += (tx - B.x) * Math.min(1, dt * 1.3); B.y += (ty - B.y) * Math.min(1, dt * 1.3); B.a = Math.atan2(pl.y - B.y + 30, pl.x - B.x);
  if ((B.atkT -= dt) <= 0) { const k = B.n++ % (B.ph ? 3 : 2), dir = (x, y, a, v) => DHX.ishards.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, l: 3 }); B.gesto = .5;
    if (k === 0) { B.atkT = 2.6 - B.ph * .5; const n = 5 + B.ph * 2; for (let q = 0; q < n; q++) { const a = B.a + (q - (n - 1) / 2) * .17; dir(B.x + Math.cos(a) * 30, B.y - 30 + Math.sin(a) * 30, a, 330); } dhSnd(DHV.boss.shot === 'orb' ? 'zap' : 'crack'); }
    else if (k === 1) { B.atkT = 3 - B.ph * .5; for (let q = 0; q < 3 + B.ph * 2; q++) { const a = rand(0, TAU), d = q ? rand(60, 150) : 0; DHX.spk.push({ x: pl.x + Math.cos(a) * d + (pl.vx || 0) * .3, y: pl.y + Math.sin(a) * d + (pl.vy || 0) * .3, t: 0, T: .95, r: 46, done: 0 }); } dhSnd('freeze'); }
    else { B.atkT = 3.2; const n = 14 + B.ph * 4, a0 = rand(0, 1); for (let q = 0; q < n; q++) dir(B.x, B.y - 30, a0 + q * TAU / n, 210); dhSnd('crack'); } }
  if (B.gesto > 0) B.gesto -= dt; if ((B.frzT -= dt) <= 0) { B.frzT = 9 - B.ph * 2; const L = DHX.hs.filter(h => h.ice <= 0); if (L.length) { const h = L[Math.random() * L.length | 0]; h.ice = 8; h.cube = 1; dhSnd('freeze'); dhText(h.x, h.y - 40, '¡Acércate para soltarlo!', DHV.boss.cube[0], 13, 1.6); } }
  if (DHX.t > B.say) { B.say = DHX.t + rand(6, 10); const L = DHV.boss.say; dhText(B.x, B.y - 100, L[Math.random() * L.length | 0], '#f1f5f9', 15, 2.2); }
}
function dhHazTick(dt) {
  const pl = me; for (const s of DHX.ishards) { s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; if (pl && Math.hypot(s.x - pl.x, s.y - pl.y) < pl.r + 8) { s.l = 0; if (!dhVuela(pl) && !pl.dash) dhFreezeMe(); } } DHX.ishards = DHX.ishards.filter(s => s.l > 0 && s.x > 0 && s.y > 0 && s.x < DHW && s.y < DHH);
  for (const k of DHX.spk) { k.t += dt; if (!k.done && k.t >= k.T) { k.done = 1; dhChips(k.x, k.y, dhFew() ? 4 : 10, undefined, 200); dhSnd('crack'); if (pl && !dhVuela(pl) && Math.hypot(pl.x - k.x, pl.y - k.y) < k.r) dhFreezeMe(); } } DHX.spk = DHX.spk.filter(k => k.t < k.T + .7);
  if (pl) for (const h of DHX.hs) if (h.ice > 0 && Math.hypot(h.x - pl.x, h.y - pl.y) < 46) { h.ice = 0; h.cube = 0; dhIceBreakFx(h.x, h.y); dhText(h.x, h.y - 34, '¡Gracias!', '#bbf7d0', 14, 1); }
}
function dhBossWin() { const B = DHX.boss; if (DHX.win) return; B.hp = 0; DHX.win = { t: 0, x: B.x, y: B.y, cas: 0 }; DHX.ishards.length = DHX.spk.length = DHX.toasts.length = 0; DHX.frz = 0; DHS.jef = (DHS.jef || 0) + 1; for (const h of DHX.hs) { h.ice = 0; h.cube = 0; } dhChips(B.x, B.y - 30, dhFew() ? 16 : 46, undefined, 380); dhOnda(B.x, B.y - 30, 300, .7, `rgb(${DHV.boss.glow})`, 26); dhSuelta(B.x, B.y, dhPremio(90), false, 40, true); game.flash = .3; game.shake = 14; dhSnd('avalanche'); dhSnd('kaboom'); dhPop(DHV.boss.win[0], DHV.boss.win[1], '#fde68a', 2.4); }

// ---------------------------------------------------------------- bucle del modo (al final de update)
function dhTick(dt) {
  if (!dhOn() || !me) return; const S = DHS; if (DHX.bot) dhBotTick(dt); DHX.t += dt; S.t += dt; S.bo = (S.bo || 0); DHX.bud = Math.min(12, DHX.bud + dt * 1.5); DHX.brkF = 0; DHX.boomF = 0; DHX.ondN = 0;
  if (document.body.classList.contains('dh-mob') !== !!MOBILE) document.body.classList.toggle('dh-mob', !!MOBILE);
  dhProxyTick(); if ((DHX.syncT -= dt) <= 0 && !DHX.cae) { DHX.syncT = .12; dhSync(); }
  dhFxTick(dt); dhGotasTick(dt); if (DHX.booms.length) { const go = []; for (const B of DHX.booms) { B.t -= dt; if (B.t <= 0) go.push(B); } DHX.booms = DHX.booms.filter(B => B.t > 0); go.forEach(dhBoomGo); }
  asP(me, () => dhIngenios(dt)); for (const h of DHX.hs) dhHelperTick(h, dt); dhBeamsTick(dt); dhRevTick(dt); dhHazTick(dt); dhBossTick(dt); dhCaeTick(dt);
  if (DHX.combo && DHX.t - DHX.comboT > 1.5 + .3 * (S.n.combo | 0) && !DHX.cae && !(DHX.t - DHX.capT < 3 && S.e.racha)) DHX.combo = 0;
  if ((DHX.accT += dt) >= 1.5) { const r = DHX.acc / DHX.accT; DHX.rate = DHX.rate ? DHX.rate * .6 + r * .4 : r; S.hr = (S.hr || 0) * .8 + DHX.hacc / DHX.accT * .2; DHX.acc = DHX.hacc = DHX.accT = 0; }
  if ((DHX.saveT -= dt) <= 0) { DHX.saveT = 8; dhSave(); } if ((DHX.arrT -= dt) <= 0) { DHX.arrT = .6; const c = DHX.boss ? null : dhNearIce(me.x, me.y, 1600); DHX.arrow = c && Math.hypot(c.x - me.x, c.y - me.y) > 260 ? [c.x, c.y] : null; }
  if (!DHX.cae && !DHX.win) { if (dhJefe()) { if (!DHX.boss && dhProg() >= dhMeta() * .55) dhBossStart(); } else if (dhProg() >= dhMeta()) dhDerrumba(); } dhPanelTick(dt);
}

// ---------------------------------------------------------------- entrar y salir
function dhClearFx() { for (const k of ['parts', 'shards', 'flashes', 'gts', 'texts', 'ondas', 'beams', 'shots', 'mobs', 'revs', 'ishards', 'spk', 'booms', 'mets']) DHX[k].length = 0; DHX.hits.clear(); DHX.marcas = []; DHX.act.clear(); DHX.len = null; }
function dhRun() {   // partida del motor (como newGame, pero sin tocar tu personaje de la base)
  const ch = dhChar(); DHS.char = ch.id; lobbyPanel = null; lobbyAnim = null; curBiome = 'helado'; curEra = 'oficina'; setWorldSize(); for (const c of DH_C) c.e = null; DHX.act.clear(); const [px, py] = me && DHX.on && game && game.mode === 'hielo' ? dhNearFree(me.x, me.y, 17) : [DH_START.x, DH_START.y];
  P = me = makePlayer(ch, px, py); P.autoAim = autoAimOn; initPlayerExtras(P); players = [P]; enemies = []; bullets = new OA(); ebullets = []; gems = []; items = []; particles = []; texts = []; bolts = []; rings = []; hazards = [];
  slashes = new OA(); timers = new OA(); zones = new OA(); walls = new OA(); markers = new OA(); allies = new OA(); decals = []; minions = new OA(); motes = []; ghosts = new OA(); genProps(); stats = { kills: 0, damage: 0, crits: 0, bolts: 0, items: 0, shots: 0, maxHit: 0, reloads: 0, bosses: 0, abilities: 0, ults: 0, perfects: 0 };
  game = { t: 0, wave: 1, phase: 'hielo', phaseT: 1e9, spawnT: 1e9, itemT: 1e9, banner: 0, bannerText: '', bannerSub: '', shake: 0, flash: 0, deathT: 0, arena: null, bossCount: 0, boss: null, stamp: performance.now(), beatFlash: 0, lobby: false, inspect: false, mode: 'hielo', eventT: 1e9 };
  P.evoSec = true; P.secCd = 0; dhRehaz(); keys.clear(); tappedKeys.clear(); mouse.down = false; mouse.tap = 0; mouse.strumTap = false; if (DHX.bossE) { DHX.bossE.dead = true; DHX.bossE._dhOff = 1; } updateCam(); showOverlay(null); state = 'playing'; DHX.syncT = 0;
}
function dhOpen() {
  if (net.role) { addText(me.x, me.y - 40, 'El glaciar solo se juega sin conexión', '#94a3b8', 14, true, 1.4); return; } dhLoad(); dhCuenta(); dhClearFx(); DHX.toasts.length = 0;
  Object.assign(DHX, { t: 0, frz: 0, atk: false, combo: 0, rate: 0, acc: 0, hacc: 0, accT: 0, boss: null, bossE: null, win: null, cae: null, pop: null, cmbPop: null, hs: [], peng: [], bolas: [], drones: [], bud: 12, capT: 0, lenT: 5, metT: 6 }); dhLayer(); dhRun(); DHX.on = true; document.body.classList.add('dh-on'); resize(); updateCam(9);
  for (let k = 0; k < DHS.col.peng; k++) DHX.peng.push({ x: me.x, y: me.y + 30, a: 0, hop: k }); dhSyncHelpers(true); dhPanelAbre(); dhPop(DHV.name, `Capa ${DHS.d}${dhJefe() ? ' · ' + DHV.boss.name : ' · ' + DHV.intro[1]}`, DH_WT[DHV.i], 3);
  const away = (Date.now() - (DHS.last || Date.now())) / 1000, su = Glaciar.le(DHS, 'sueno'); if (away > 90 && DHS.hr > 0) { const s = Math.min(away, (8 + 4 * su) * 3600), got = DHS.hr * s * (.5 + .125 * su); DHS.g += got; DHS.tot += got; dhCard('Mientras no estabas…', `Tu equipo ha seguido picando ${dhTime(s)}.<br><b class="dh-big">+${dhFmt(got)}</b> gotas`, [['¡Bien!', dhCardClose, 'primary']]); }
  else if (DHS.viejo) { dhCard('El glaciar es nuevo', `Ahora se rompe por capas: cuando rompes bastante hielo, el suelo cede y caes más hondo.<br>Por lo que llevabas en el modo de antes te llevas<br><b class="dh-big dh-co">+${DHS.viejo}</b> copos eternos`, [['¡Vamos!', dhCardClose, 'primary']]); delete DHS.viejo; } else dhConsejo(); sfx('pickup');
}
function dhLeave() { dhRecogeTodo(); dhSave(); dhCardClose(); dhPanelCierra(); DHX.on = false; DHX.atk = false; DHX.cae = null; for (const c of DH_C) c.e = null; DHX.act.clear(); DHX.hs = []; dhClearFx(); dhVistaSuelta(); document.body.classList.remove('dh-on', 'dh-mob', 'gl-ab'); resize(); cv.style.cursor = ''; goMenu(); }
// ---------------------------------------------------------------- teclas propias (antes que las del juego)
window.addEventListener('keydown', e => {
  if (!DHX.on) return; const para = () => { e.stopImmediatePropagation(); e.preventDefault(); };
  if (e.code === 'DhAtk') { DHX.atk = true; dhMash(); return para(); } if (e.code === 'DhShop' || e.code === 'KeyE' || e.code === 'Tab') { if (!e.repeat && !dhCardOpen()) dhArbol(); return para(); }
  if (e.code === 'DhMenu' || e.code === 'Escape') { if (dhCardOpen()) dhCardClose(); else if (dhArbolOn()) dhArbol(false); else dhPause(); return para(); } if (DHX.frz > 0 && !e.repeat) dhMash(); if (e.code === 'KeyV' || e.code === 'KeyG') para();
}, true);
window.addEventListener('keyup', e => { if (DHX.on && e.code === 'DhAtk') { DHX.atk = false; e.stopImmediatePropagation(); } }, true);
window.addEventListener('mousedown', () => { if (DHX.on && DHX.frz > 0) dhMash(); }, true); window.addEventListener('beforeunload', () => { if (DHX.on) { dhRecogeTodo(); dhSave(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && DHX.on) dhSave(); });

// ---------------------------------------------------------------- jugador automático (solo pruebas: DHX.bot = 1)
function dhBotTick(dt) {
  const Q = me; if (!Q || DHX.cae) { mouse.down = false; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) keys.delete(k); return; } let c = DHX.botC; if (!c || !c.alive || (DHX.botG = (DHX.botG || 0) + dt) > 2.5) { c = DHX.botC = dhBestIce(Q.x, Q.y, 700, dhE(), 150) || dhNearIce(Q.x, Q.y, 2000); DHX.botG = 0; } const B = DHX.boss && DHX.boss.intro <= 0 && !DHX.win ? DHX.boss : null; if (!c && !B) return; const tx = B ? B.x : c.x, ty = B ? B.y - 30 : c.y, d = Math.hypot(tx - Q.x, ty - Q.y), reach = dhMelee(Q.c) ? 52 : 130;
  for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) keys.delete(k); mouse.x = mouse.rx = tx - cam.x; mouse.y = mouse.ry = ty - cam.y; mouse.down = d < reach + 160; if (d > reach) { if (tx < Q.x - 6) keys.add('KeyA'); if (tx > Q.x + 6) keys.add('KeyD'); if (ty < Q.y - 6) keys.add('KeyW'); if (ty > Q.y + 6) keys.add('KeyS'); }
  if (DHX.frz > 0) dhMash(); if ((DHX.botT = (DHX.botT || 0) - dt) <= 0) { DHX.botT = .7; const tec = (code, key) => { window.dispatchEvent(new KeyboardEvent('keydown', { code, key })); window.dispatchEvent(new KeyboardEvent('keyup', { code, key })); }; if (d < 260) { tec('Space', ' '); tec('KeyC', 'c'); } if (Q.ult >= 1 && d < 300) tec('KeyQ', 'q'); if (DHX.bot !== 2) for (let k = 0; k < 60 && dhAuto(); k++); }
}
