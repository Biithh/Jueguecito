'use strict';
// =============================================================== Rey de las Bestias · id `reybestias` (prefijo `rb`)
// Guerrero mono de la leyenda china («Viaje al Oeste»), con diseño propio: bastón de hierro a la espalda, diadema con dos plumas y faldón de tigre.
//  · Básico: dos barridos de vara (117) y un tercero en el que el bastón crece (177). El combo se corta a los 0,94 s.
//  · Habilidad «Setenta y dos formas»: salto dirigido que cambia de forma: tigre, gorila, águila, dragón y vuelta a empezar (6 s cada una).
//  · C «Mil pelos»: dos dobles que pegan 6 s. Q «Quilin celestial»: 10 s de rayos que saltan a tres enemigos más.
// Campos que viajan: rbF (forma), rbT (lo que le queda), rbN (la siguiente, 1-4), rbC (golpe del combo), rbA/rbAk/rbAs (ataque en marcha: inicio,
// tipo y brazo), rbJt/rbJd/rbJa (salto), rbQ (Quilin), rbFu/rbSo (aliento: cuándo y si ya sopla). Los dobles son zonas `evoz` con `fx: 'rbdob'`.
const RB_FORMA = ['', 'tigre', 'gorila', 'águila', 'dragón'], RB_COL = ['#f3c04b', '#ff9a3c', '#8fd18a', '#8fc8ff', '#ff6a3a'], RB_DUR = 6, RB_ENLAZA = 0.94, RB_CADENA = 118, RB_TOCA = 0.075;
const RB_R = { v1: 117, v3: 177, tigre: 80, gorila: 118, pluma: 480, fuego: 185, quilin: 330 };

function rbGolpe(k, s) { P.rbA = game.t; P.rbAk = k; P.rbAs = s || 1; P.fireCd = umPrisa(); stats.shots++; return true; }   // k: 1-3 vara, 4 zarpa, 5 puños, 6 plumas, 7 fuego, 8 rayo
function rbAtaca() {
  if (P.fireCd > 0 || P.rbJt > 0) return false; const F = P.rbQ > 0 ? 5 : P.rbT > 0 ? P.rbF : 0, d = P.c.dmg * P.wDmg, m = P.reachMult, Q = P, vj = P._vj;
  if (F === 5) return rbRayo();
  if (F === 1) {   // tigre: zarpazos muy rápidos y cortos; remata al que va mal de vida
    P.rbAs = P.rbAs === 1 ? -1 : 1; rbGolpe(4, P.rbAs); P.fireCd *= 0.62; rfx({ k: 'rbzarpa', x: P.x, y: P.y, q: P, a: P.angle, s: P.rbAs, r: Math.min(RB_R.tigre * m, rayClip(P.x, P.y, P.angle, RB_R.tigre * m)), life: 0.26 }); sfx('rbzarpa');
    later(0.045, () => { if (Q.dead || Q._vj !== vj || Q.rbF !== 1) return; for (const [e, ux, uy] of rbCono(RB_R.tigre * m, 1.5, 2)) { onHit(e, d * (e.hp < e.maxHp * 0.4 ? 1.25 : 0.85), ux, uy, 3); rfx({ k: 'rbtoque', x: e.x + ux * 3, y: e.y + uy * 3, a: P.angle, life: 0.2, z: 1 }); } });   // cuando las uñas pasan por delante
    return true;
  }
  if (F === 2) {   // gorila: sube los puños, cae sobre los nudillos y el suelo empuja a su alrededor
    rbGolpe(5); P.fireCd *= 2.8; sfx('rbgrune'); const R = RB_R.gorila * m;
    later(0.24, () => { if (Q.dead || Q._vj !== vj) return; const x = P.x + Math.cos(P.angle) * 14, y = P.y + Math.sin(P.angle) * 14; kfx({ k: 'rbsismo', x, y, r: R, life: 1.3, s: Math.floor(Math.random() * 99) }); rkDebrisSafe(x, y); game.shake = Math.max(game.shake, 6); sfx('rbsismo');
      for (const e of enemies.slice()) { if (!umVale(e)) continue; const dx = e.x - P.x, dy = e.y - P.y, q = Math.hypot(dx, dy) || 1; if (q - e.r > R || losBlocked(P.x, P.y, e.x - dx / q * e.r * 0.8, e.y - dy / q * e.r * 0.8)) continue; onHit(e, d * 2.7, dx / q, dy / q, 26); if (!e.dead) stun(e, 0.35); } });
    return true;
  }
  if (F === 3) {   // águila: tres plumas en abanico estrecho, desde lejos
    P.rbAs = P.rbAs === 1 ? -1 : 1; rbGolpe(6, P.rbAs); P.fireCd *= 1.3; for (const k of [-1, 0, 1]) bulletOut(P.x + Math.cos(P.angle + k * 0.5) * 24, P.y + Math.sin(P.angle + k * 0.5) * 24, P.angle + k * 0.1, 900, d * 0.68, { life: RB_R.pluma * m / 900, r: 5, color: '#ffe2a0', knock: 5, style: 'rbpluma', hitsLeft: 1, side: k });
    sfx('rbpluma'); return true;
  }
  if (F === 4) {   // dragón: inhala y luego sopla; el fuego se para en lo que tapa
    if (!(P.rbFu > game.t - 0.45)) { P.rbFu = game.t; P.rbSo = 0; rbGolpe(7); P.fireCd = 0.2; sfx('rbinhala'); return true; }
    rbGolpe(7); P.rbFu = P.rbA; P.rbSo = 1; P.fireCd *= 0.55; const L = rbCono(RB_R.fuego * m, 0.86, 99); for (const [e, ux, uy] of L) { onHit(e, d * 0.6, ux, uy, 2); if (!e.dead) applyDot(e, 9 * P.wDmg, 2, '#ff7a2a'); } if (!((P._rbS || 0) > game.t)) { P._rbS = game.t + 0.3; sfx('rbfuego'); } return true;
  }
  const n = P.rbC = game.t - (P.rbA || -9) < RB_ENLAZA && P.rbAk < 3 && P.rbAk > 0 ? P.rbAk + 1 : 1; rbGolpe(n, n === 2 ? -1 : 1);
  if (n < 3) { sfx('rbvara'); later(RB_TOCA, () => {   // pega cuando la vara cruza por delante, no al pulsar
    if (Q.dead || Q._vj !== vj || Q.rbJt > 0 || Q.rbQ > 0) return; for (const [e, ux, uy] of rbCono(RB_R.v1 * m, 2.1, 99)) { onHit(e, d, ux, uy, P.c.knock); rfx({ k: 'rbtoque', x: e.x - ux * e.r * 0.6, y: e.y - uy * e.r * 0.6, a: P.angle, life: 0.2 }); } }); return true; }
  P.fireCd *= 1.25; sfx('rbcrece'); later(0.08, () => {   // el bastón llega a su largo y entonces pega; si cae o viaja antes, no pega
    if (Q.dead || Q._vj !== vj || Q.rbJt > 0) return; const R = RB_R.v3 * m * (P.rbLargo || 1), a = P.angle; for (const e of enemies.slice()) { if (!umVale(e)) continue; const dx = e.x - P.x, dy = e.y - P.y, f = dx * Math.cos(a) + dy * Math.sin(a), l = Math.abs(dy * Math.cos(a) - dx * Math.sin(a)); if (f < -4 || f - e.r > R || l > e.r + 20) continue; const q = Math.hypot(dx, dy) || 1; if (losBlocked(P.x, P.y, e.x - dx / q * e.r * 0.8, e.y - dy / q * e.r * 0.8)) continue; onHit(e, d * 1.8, Math.cos(a), Math.sin(a), P.c.knock * 2.6); rfx({ k: 'rbtoque', x: e.x, y: e.y, a, life: 0.26, g: 1 }); }
    game.shake = Math.max(game.shake, 4); });
  return true;
}
function rbCono(R, arco, n) {   // rivales del cono a los que se llega sin nada en medio, del más cercano al más lejano
  const L = []; for (const e of enemies) { if (!umVale(e)) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d - e.r > R || Math.abs(angDiff(Math.atan2(dy, dx), P.angle)) > arco / 2 + Math.atan2(e.r, d) || losBlocked(P.x, P.y, e.x - dx / d * e.r * 0.8, e.y - dy / d * e.r * 0.8)) continue; L.push([e, dx / d, dy / d, d]); }
  return L.sort((a, b) => a[3] - b[3]).slice(0, n);
}
function rkDebrisSafe(x, y) { for (let i = 0; i < (OPT.fx === 'bajo' ? 3 : 8); i++) { const a = Math.random() * TAU; rkChunk(x + Math.cos(a) * 46, y + Math.sin(a) * 46, a, rand(90, 210), '#6b5a44'); }; }
function rbRayo() {
  if (game.t - (P.rbQt || -9) < 0.3) return false;   // hasta que se ve al quilin no dispara
  rbGolpe(8); P.fireCd *= 1.5; const h = rbBoca(P, 34), a = P.angle, L = rbCono(RB_R.quilin * P.reachMult, 1.1, 99); L.sort((p, q) => (p[3] + 160 * Math.abs(angDiff(Math.atan2(p[2], p[1]), a))) - (q[3] + 160 * Math.abs(angDiff(Math.atan2(q[2], q[1]), a))));
  const pts = [h.x, h.y], visto = new Set(); let e = L[0] && L[0][0], x = P.x, y = P.y, d = P.c.dmg * 2.6 * P.wDmg;
  if (!e) { const l = rayClip(P.x, P.y, a, 170); pts.push(P.x + Math.cos(a) * l, P.y + Math.sin(a) * l); }
  for (let i = 0; e && i < 4 + (P.evoUlt ? 1 : 0); i++) {   // cada tramo tiene que verse desde el anterior y nunca vuelve a uno ya tocado
    visto.add(e); const q = Math.hypot(e.x - x, e.y - y) || 1, ux = (e.x - x) / q, uy = (e.y - y) / q; pts.push(e.x, e.y); x = e.x; y = e.y; const X = x, Y = y; onHit(e, d, ux, uy, 4); d *= 0.72; e = null; let m = RB_CADENA; for (const o of enemies) { if (!umVale(o) || visto.has(o)) continue; const l = Math.hypot(o.x - X, o.y - Y); if (l < m && !losBlocked(X, Y, o.x, o.y)) { m = l; e = o; } }
  }
  rfx({ k: 'rbrayo', q: P, x: pts[0], y: pts[1], p: pts, life: 0.3, s: Math.floor(Math.random() * 999) }); sfx('rbrayo'); return true;
}
const rbBoca = (Q, d) => ({ x: Q.x + Math.cos(Q.angle) * d, y: Q.y + Math.sin(Q.angle) * d });
function rbSalta() {
  const quilin = P.rbQ > 0, F = quilin ? 0 : P.rbN || 1, auto = P.autoAim || P.apunta, a0 = auto && P.moving && P._mdx !== undefined ? Math.atan2(P._mdy, P._mdx) : P.angle, L = F === 3 ? 155 : 89;
  let t = null, a = a0; for (const g of [0, 0.7, -0.7, 1.4, -1.4]) { const q = umBarre(P, P.x + Math.cos(a0 + g) * L, P.y + Math.sin(a0 + g) * L); if (q.d > 26) { t = q; a = Math.atan2(q.y - P.y, q.x - P.x); break; } }   // si de frente está cerrado, sale por el lado que tenga hueco
  if (!t) { P.abCd = 0.25; addText(P.x, P.y - 46, 'No hay sitio para saltar', '#ffe2a0', 14, true, 0.8); return; }
  P.rbJd = P.rbJt = F === 3 ? 0.36 : 0.24; P.rbJa = a; P.rbJv = t.d / P.rbJd; P.rbAk = 0; P.rbA = -9;
  if (!quilin) { P.rbF = F; P.rbT = RB_DUR + (P.rbMas || 0); P.rbN = F % 4 + 1; P.rbFt = game.t; rfx({ k: 'rbmuda', x: P.x, y: P.y, q: P, n: F, life: 0.72 }); sfx('rbforma' + F); if (P.rbInm) { heal(P.maxHp * 0.04); P.bDmg = Math.max(P.bDmg || 0, 2); } } else sfx('rbtrote');
  kfx({ k: 'rbpisa', x: P.x, y: P.y, r: 26, life: 0.5, s: 1 });
}
function rbCae() {
  for (const q of players) if (q !== P && !q.dead) { const dx = P.x - q.x, dy = P.y - q.y, d = Math.hypot(dx, dy), m = (P.r + q.r) * 1.15 - d; if (m > 0) { const a = d > 1 ? Math.atan2(dy, dx) : P.rbJa || 0; mueveCuerpo(P, Math.cos(a) * m, Math.sin(a) * m); } }   // si cae encima de un compañero, se aparta lo justo
  kfx({ k: 'rbpisa', x: P.x, y: P.y, r: P.rbF === 2 ? 44 : 32, life: 0.6, s: 2 }); P.fireCd = Math.min(P.fireCd, 0); sfx('rbcae');
  if (P.evoAb) for (const e of enemies.slice()) { if (!umVale(e)) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d - e.r < 64 && !losBlocked(P.x, P.y, e.x, e.y)) onHit(e, 28 * P.wDmg, dx / d, dy / d, 12); } }
function rbPelos() { for (const z of acMios('rbdob')) z.life = z.t; for (const s of [-1, 1]) { const a = P.angle + s * 1.2, D = Math.max(26, Math.min(88, rayClip(P.x, P.y, a, 110) - 22)), X = P.x + Math.cos(a) * D, Y = P.y + Math.sin(a) * D; acPon('rbdob', X, Y, 6, { sd: s }); rfx({ k: 'gppelo', x: P.x + Math.cos(P.angle) * 21, y: P.y + Math.sin(P.angle) * 21, x1: X, y1: Y, s, life: 0.36 }); later(0.12, () => rfx({ k: 'gppuf', x: X, y: Y, s: s + 2, life: 0.36 })); } sfx('rbsopla'); }
// la tormenta del quilin: pisotón al aparecer, rayos del cielo mientras dura y un trueno final. Todo pega justo donde se ve
const RB_TR = { pisa: 110, rp: 230, rayo: 30, rr: 58, cada: 0.8, n: 3, lejos: 340, fin: 90, rf: 200 };
function rbTrueno(x, y, r, d, k, st) { for (const e of enemies.slice()) { if (!umVale(e)) continue; const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; if (l - e.r >= r) continue; onHit(e, d * P.wDmg, dx / l, dy / l, k); if (st) stun(e, st); } }
function rbTormenta(dt) {
  const n = game.t - (P.rbQt || 0), m = P.evoUlt ? 1.2 : 1; if (n >= 0.85 && !P.rbQa) { P.rbQa = 1; P.rbTr = 0.5; kfx({ k: 'rbestampa', x: P.x, y: P.y, r: RB_TR.rp, life: 1.4 }); rbTrueno(P.x, P.y, RB_TR.rp, RB_TR.pisa * m, 16, 0.7); game.shake = Math.max(game.shake, 15); sfx('rbpisoton'); }
  if (!P.rbQa) return; P.rbTr -= dt; if (P.rbTr > 0) return; P.rbTr = RB_TR.cada; const L = enemies.filter(e => umVale(e) && d2(e.x, e.y, P.x, P.y) < (RB_TR.lejos + e.r) ** 2).sort(() => Math.random() - 0.5), ya = []; for (const e of L) { if (ya.length >= RB_TR.n) break; if (ya.some(q => d2(q.x, q.y, e.x, e.y) < 50 * 50)) continue; ya.push(e); }
  ya.forEach((e, i) => { const x = e.x, y = e.y; kfx({ k: 'rbcentella', x, y, r: RB_TR.rr, life: 0.75, s: Math.floor(Math.random() * 99) }); rbTrueno(x, y, RB_TR.rr, RB_TR.rayo * m, 5, 0.25); if (!i) { game.shake = Math.max(game.shake, 4); sfx('rbcielo'); } });
}
function rbQuilin() { P.rbQ = 10; P.rbQa = 0; P.rbQt = game.t; P.rbT = 0; P.rbF = 0; P.rbA = -9; P.rbAk = 0; kfx({ k: 'rbclava', x: P.x, y: P.y, r: 120, life: 2.4 }); rfx({ k: 'rbluz', x: P.x, y: P.y, q: P, life: 0.62 }); game.shake = Math.max(game.shake, 10); sfx('rbquilin'); }
function rbFin(Q, todo) { Q.rbJt = 0; Q.rbA = -9; Q.rbAk = 0; Q.rbFu = -9; for (const z of zones) if (z.fx === 'rbdob' && z.o === Q) z.life = z.t; if (todo) { Q.rbF = Q.rbT = Q.rbQ = 0; } }
function rbTick(dt) {
  if (P.rbN === undefined) P.rbN = 1;
  if (P.rbJt > 0) { const d = Math.min(dt, P.rbJt); mueveCuerpo(P, Math.cos(P.rbJa) * P.rbJv * d, Math.sin(P.rbJa) * P.rbJv * d); P.rbJt = Math.max(0, P.rbJt - dt); if (P.rbJt <= 0) rbCae(); }
  if (P.rbQ > 0) { rbTormenta(dt); P.rbQ = Math.max(0, P.rbQ - dt); if (P.rbQ <= 0) { kfx({ k: 'rbcentella', x: P.x, y: P.y, r: RB_TR.rf, life: 1.1, s: 5 }); rbTrueno(P.x, P.y, RB_TR.rf, RB_TR.fin * (P.evoUlt ? 1.2 : 1), 14, 0.5); game.shake = Math.max(game.shake, 12); sfx('rbpisoton'); P.rbF = 0; P.rbT = 0; P.rbFt = game.t; rfx({ k: 'rbmuda', x: P.x, y: P.y, q: P, n: 0, life: 0.72 }); sfx('rbvuelve'); } }
  else if (P.rbT > 0) { P.rbT = Math.max(0, P.rbT - dt); if (P.rbT <= 0) { P.rbF = 0; P.rbFt = game.t; P.rbA = -9; P.rbAk = 0; rfx({ k: 'rbmuda', x: P.x, y: P.y, q: P, n: 0, life: 0.72 }); sfx('rbvuelve'); } }
  const L = acMios('rbdob'); if (L.length) acMueve(L, dt, { ve: 300, al: 74, cd: 0.7, dmg: 13 * (P.rbPel || 1), lejos: 340, n: 2, sep: 72, son: 'rbpalo', nace: 0.28 });
}
AIX.reybestias = { shoot: rbAtaca, ab: rbSalta, sec: rbPelos, ult: rbQuilin, tick: rbTick, corta: rbFin,
  bar() { const n = RB_FORMA[P.rbN || 1]; if (P.rbQ > 0) return [P.rbQ / 10, '#7ff0c8', `Quilin ${Math.ceil(P.rbQ)} s · luego ${n}`]; if (P.rbT > 0) return [P.rbT / (RB_DUR + (P.rbMas || 0)), RB_COL[P.rbF], `${RB_FORMA[P.rbF][0].toUpperCase() + RB_FORMA[P.rbF].slice(1)} ${Math.ceil(P.rbT)} s · luego ${n}`]; return [game.t - (P.rbA || -9) < RB_ENLAZA ? (P.rbC || 0) / 3 : 0, RB_COL[0], `Salto: ${n}`]; } };

// ---------------------------------------------------------------- ficha: piezas de arte/reybestias.py (7 por fila)
const RP = (i, x, y, r, a, sx, sy) => acPieza('fx-reybestias', 7, i, x, y, r, a, sx, sy), RC = (i, pts, w0, w1, b) => acCinta('fx-reybestias', 7, i, pts, w0, w1, b);
const rbForma = o => { const Q = o.preview ? null : o.pl; return !Q ? o.rbF || 0 : Q.rbQ > 0 ? 5 : Q.rbT > 0 ? Q.rbF || 0 : 0; };
const rbU = o => { const Q = o.preview ? null : o.pl; return Q && Q.rbA !== undefined ? game.t - Q.rbA : 9; };   // tiempo desde el último golpe
function rbCurva(x, y, a, L, dobla, onda, t, n = 9) {   // curva que nace en (x, y) hacia a: colas y plumas
  const p = [[x, y]]; let b = a; for (let i = 1; i <= n; i++) { const f = i / n; b = a + dobla * f + onda * Math.sin(t - f * 3.4) * f; x += Math.cos(b) * L / n; y += Math.sin(b) * L / n; p.push([x, y]); } return p;
}
function rbVara(x0, x1, R) {   // bastón de x0 a x1 sobre el eje x: el tramo de hierro se estira y los remates no
  const im = AC_HOJA || artGet('fx-reybestias'); if (!im) return; const q = (im.naturalWidth || im.width) / 7, h = R * 0.8, b = q * 0.2, c = R * 1.62; ctx.imageSmoothingQuality = 'high';
  if (x1 - x0 > c * 2) ctx.drawImage(im, 6 * q, q * 0.4, q, b, x0 + c - 1, -h / 2, x1 - x0 - c * 2 + 2, h);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s > 0 ? x1 : x0, 0); ctx.scale(s, 1); ctx.drawImage(im, q * 0.48, q + q * 0.4, q * 0.42, b, -c, -h / 2, c * 1.02, h); ctx.restore(); }
}
// postura del bastón: { a ángulo, x, y centro, s0, s1 extremos, m0, m1 dónde agarran las manos, e 0 = a la espalda y 1 = en guardia }
function rbTope(Q, o, G, r) {   // la vara se para en la pared que tenga delante, igual que el golpe
  if (Q.x === undefined || o.preview || o.tend) return G.s1; const es = (o.scale || 1) * r, A = (Q.angle || 0) + G.a, C = Q._rbK && Q._rbK.t === game.t && Math.abs(Q._rbK.a - A) < 1e-4 ? Q._rbK : (Q._rbK = { t: game.t, a: A, d: rayClip(Q.x, Q.y, A, 330) });
  return Math.max(0.9, Math.min(G.s1, (C.d + 3) / es - G.x));
}
const RB_ESP = { a: 1.12, x: -0.66, y: 0, s0: -2.35, s1: 2.35 };
function rbPose(o, r) {   // la postura que toca, enlazada con la que se veía al empezar el golpe: la vara nunca salta de sitio
  const R = rbPosa(o, r), Q = o.preview || o.tend ? null : o.pl; if (!Q) return R; if (Q._rbPA !== Q.rbA) { Q._rbPA = Q.rbA; Q._rbP0 = Q._rbP; } const A = Q._rbP0;
  if (A && R.k && R.u < 0.045) { const f = acSuave(R.u, 0, 0.045); R.a = A.a + angDiff(R.a, A.a) * f; for (const n of ['x', 'y', 's0', 's1']) R[n] = A[n] + (R[n] - A[n]) * f; } Q._rbP = { a: R.a, x: R.x, y: R.y, s0: R.s0, s1: R.s1 }; return R;
}
function rbPosa(o, r) {
  const Q = o.preview ? null : o.pl, u = rbU(o), k = Q ? Q.rbAk || 0 : 0, t = o.t || 0, es = o.scale || 1, mez = (A, B, f) => ({ a: A.a + (B.a - A.a) * f, x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f, s0: A.s0 + (B.s0 - A.s0) * f, s1: A.s1 + (B.s1 - A.s1) * f, e: f });
  const cl = acGesto(o, 'clava'); if (cl >= 0) {   // lo levanta con las dos manos y lo clava: visto desde arriba se acorta hasta quedar de punta
    const al = acSuave(cl, 0.02, 0.3), ca = acSuave(cl, 0.36, 0.5), P0 = { a: 0.2, x: 0.95, y: 0, s0: -1.1 + 0.5 * al, s1: 1.7 - 0.9 * al - 0.55 * ca }; return Object.assign(mez(RB_ESP, P0, Math.min(1, al * 1.6)), { cl: 1, al: al * (1 - ca) }); }
  if (k > 0 && k < 4 && u < 0.8) {
    const m = (Q.reachMult || 1) * r / (r * es), tip = (k === 3 ? RB_R.v3 * (Q.rbLargo || 1) : RB_R.v1) * m / r * 0.97, v = acSuave(u, k === 3 ? 0.34 : 0.4, k === 3 ? 0.6 : 0.68); let G;
    if (k === 3) { const at = acSuave(u, 0, 0.05), ex = 1 - (1 - clamp((u - 0.045) / 0.055, 0, 1)) ** 3, re = acSuave(u, 0.2, 0.34); G = { a: 0, x: 0.2 - 0.5 * at * (1 - ex), y: 0.12, s0: -1.25, s1: 2.4 + (tip - 2.4) * ex * (1 - re) }; }
    else { const s = k === 2 ? -1 : 1, ar = acSuave(u, 0, 0.035), b = acSuave(u, 0.03, 0.12), si = acSuave(u, 0.12, 0.36); G = { a: s * (-1.0 - 0.35 * ar + 2.5 * b + 0.3 * si), x: 0.1 - 0.22 * ar * (1 - b) + 0.1 * b, y: 0, s0: -1.3, s1: 2.5 + (tip - 2.5) * acSuave(u, 0.025, 0.065) * (1 - 0.5 * si) }; }   // carga atrás, barrido y arrastre: a los 0,075 s cruza por delante
    G.s1 = rbTope(Q, o, G, r);
    const R = mez(G, { a: k === 2 ? 1.12 - Math.PI : 1.12, x: RB_ESP.x, y: 0, s0: RB_ESP.s0, s1: RB_ESP.s1 }, v); R.e = 1 - v; R.k = k; R.u = u; return R;
  }
  const quieto = o.preview ? (t % 9) : Q ? Q._rbI || 0 : 0; if (o.preview || quieto > 5) {   // rato parado (y al elegirlo): lo hace girar sobre la cabeza y lo devuelve a la espalda
    const z = o.preview ? quieto : (quieto - 5) % 11; if (z < 1.7) { const f = acSuave(z, 0, 0.25) * (1 - acSuave(z, 1.45, 1.7)), gi = 1.12 + acSuave(z, 0.1, 1.6) * TAU * 2; return Object.assign(mez(RB_ESP, { a: RB_ESP.a, x: 0.75, y: 0.1, s0: -2.35, s1: 2.35 }, f), { a: gi, e: f, gira: f }); }
    if (!o.preview && z > 5.4 && z < 8.6) { const f = acSuave(z, 5.4, 5.8) * (1 - acSuave(z, 8.2, 8.6)); return Object.assign(mez(RB_ESP, { a: 0.5, x: 0.62, y: 0.95, s0: -0.55, s1: 0.75 }, f), { apoya: f, e: f }); } }
  return Object.assign({ e: 0 }, RB_ESP);
}
function rbPintaVara(P0, r) { ctx.save(); ctx.translate(P0.x * r, P0.y * r); ctx.rotate(P0.a); rbVara(P0.s0 * r, P0.s1 * r, r * (1 + 0.25 * (P0.al || 0))); ctx.restore(); }
function rbBrazo(i, hx, hy, tx, ty, r, s, g = 0.84) { const d = Math.hypot(tx - hx, ty - hy), a = Math.atan2(ty - hy, tx - hx), k = clamp(d / (1.5 * r), 0.5, 1.25); RP(i, hx + Math.cos(a) * 1.45 * r * k, hy + Math.sin(a) * 1.45 * r * k, r, a, k, s * g); }
function rbBase(g, V) {
  const o = g.o, r = g.r, t = g.t, P0 = rbPose(o, r), u = rbU(o), so = acGesto(o, 'sopla'), s = V.S ? vdOnda(V) : Math.sin(V.ph), gol = P0.k ? Math.sin(Math.PI * clamp(P0.u / 0.3, 0, 1)) : 0, gi = V.sh + (P0.k ? (P0.k === 3 ? 0.12 : clamp(P0.a, -0.9, 0.9) * 0.42) * P0.e : 0) + s * 0.06 * V.m, em = (P0.k === 3 ? 0.3 : 0.2) * gol - (P0.k ? 0.16 * Math.sin(Math.PI * clamp(P0.u / 0.07, 0, 1)) : 0);   // recoge el cuerpo y se echa encima
  const Q = o.preview ? null : o.pl; if (Q) { const d = clamp(game.t - (Q._rbIt || game.t), 0, 0.1); Q._rbIt = game.t; Q._rbI = V.m > 0.05 || u < 1 || Q.anim || Q.hurtFlash > 0 ? 0 : (Q._rbI || 0) + d; }
  RC(26, rbCurva(-r * 0.95, 0, Math.PI + V.cl * 0.8 - gi * 0.6, r * 2.3, 0.9 * Math.sin(t * 0.9) - V.cl * 1.4 + (gol ? -gi * 1.5 : 0), 0.5 + V.run * 0.4, t * (2.2 + V.run * 4)), r * 0.6, r * 0.13);   // cola
  const vara = !o.tend && (!o.big || !(P0.k && P0.e > 0.5)), encima = P0.gira > 0.25, atras = P0.e < 0.5 && !P0.k && !encima;   // a la espalda se cruza por encima del tronco; en guardia va bajo el cuerpo
  if (vara && !atras && !encima) rbPintaVara(P0, r);
  const ft = Math.atan2(V.fy, V.fx), bk = Math.abs(ft) > 1.75 ? ft + Math.PI : ft; for (const e of [-1, 1]) RP(4, V.fx * s * e * r * 0.75 * V.m + r * (gol ? e * 0.42 * gol : 0.05), e * r * 0.42 + V.fy * s * e * r * 0.75 * V.m, r * 0.94, bk * V.m, 1, e);
  ctx.save(); ctx.translate(r * em, 0); ctx.rotate(gi * 0.4 + V.cl * 0.18); RP(3, -r * 0.18, 0, r * 0.86, 0, 1 + V.run * 0.1, 1); ctx.restore();
  ctx.save(); ctx.translate(r * em, 0); ctx.rotate(gi); const br = 1 + 0.018 * Math.sin(t * 2.4) * (1 - V.m); RP(0, -r * 0.06, 0, r * 1.06, 0, 1, br); ctx.restore(); if (vara && atras) rbPintaVara(P0, r);
  let soplo = null;
  if (!o.tend) for (const e of [-1, 1]) {   // manos: una lleva el bastón a la espalda y la otra va suelta; al golpear, las dos en el hierro
    const cg = Math.cos(gi), sg = Math.sin(gi), hx = r * em + (-0.06 * cg - e * 0.84 * sg) * r, hy = (-0.06 * sg + e * 0.84 * cg) * r, G = z => [(P0.x + Math.cos(P0.a) * z) * r, (P0.y + Math.sin(P0.a) * z) * r]; let tx = r * (0.5 + s * -e * 0.42 * V.m), ty = e * r * (1.02 - 0.1 * V.m);
    if (P0.gira) { const f = P0.gira, [gx, gy] = [r * 0.95, r * (0.12 + e * 0.14)]; tx += (gx - tx) * f; ty += (gy - ty) * f; if (e > 0 && f < 0.5) [tx, ty] = G(1.6); }
    else if (P0.apoya) { const f = P0.apoya, m = e > 0 ? G(0.5) : [r * (0.35 + 0.1 * Math.sin(t * 13)), -r * 0.42]; tx += (m[0] - tx) * f; ty += (m[1] - ty) * f; if (e > 0 && f < 0.4) [tx, ty] = G(1.6); }   // apoyado: con la otra mano se rasca la cabeza
    else if (P0.cl) { const m = G(e > 0 ? 0.25 : -0.3), f = P0.e; tx += (m[0] - tx) * f; ty += (m[1] - ty) * f; }
    else if (P0.e > 0.02) { const z = P0.k === 3 ? (e > 0 ? 0.55 : 1.35) : e * (P0.k === 2 ? -1 : 1) > 0 ? 0.62 : 1.4, m = G(z), f = Math.min(1, P0.e * 1.6), q = e > 0 ? G(1.65) : [tx, ty]; tx = q[0] + (m[0] - q[0]) * f; ty = q[1] + (m[1] - q[1]) * f; }
    else if (e > 0) [tx, ty] = G(1.65);
    if (so >= 0 && e < 0) { const a = acSuave(so, 0, 0.2), b = acSuave(so, 0.26, 0.44), f = 1 - acSuave(so, 0.72, 1); tx += ((0.1 + 1.12 * b) * r - tx) * a * f; ty += ((-0.42 + 0.3 * b) * r - ty) * a * f; soplo = [hx, hy, tx, ty]; continue; }   // se arranca un mechón de la coronilla y se lo lleva a la boca: va por encima de la cabeza
    rbBrazo(2, hx, hy, tx, ty, r, e);
  }
  const cx = r * (0.36 + em * 0.8 + (so >= 0 ? 0.1 * acSuave(so, 0.3, 0.5) * (1 - acSuave(so, 0.6, 0.9)) : 0)), ca = -gi * 0.45 + V.cl * 0.1 + (o.preview ? 0.12 * Math.sin(t * 0.9) : V.m ? 0 : 0.07 * Math.sin(t * 0.8)); ctx.save(); ctx.translate(cx, 0); ctx.rotate(ca); RP(1, 0, 0, r * 0.84);
  for (const e of [-1, 1]) RC(5, rbCurva(-r * 0.2, e * r * 0.32, Math.PI - e * (0.62 - 0.4 * V.run), r * (2.15 + 0.3 * V.run), e * 0.85 * (1 - 0.8 * V.run) - V.cl * 1.5 + gi * 0.8, 0.18 + 0.12 * V.run, t * (1.8 + V.run * 5) + e, 12), r * 0.2, r * 0.17, 0.1); for (const e of [-1, 1]) hcirc(-r * 0.18, e * r * 0.32, r * 0.075, '#4fe0ae', '#0c5a40', 0.8); ctx.restore();
  if (vara && encima) rbPintaVara(P0, r);   // la hace girar por encima de la cabeza
  if (soplo) { const [hx, hy, tx, ty] = soplo; rbBrazo(2, hx, hy, tx, ty, r, -1); if (so > 0.18 && so < 0.55) { ctx.save(); ctx.lineWidth = 2.2; for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.3; ctx.strokeStyle = i % 2 ? '#ffd873' : '#fff4cf'; efPua(ctx, tx, ty, tx + Math.cos(a) * r * 0.62, ty + Math.sin(a) * r * 0.62); } ctx.restore(); } }
}
function rbTigre(g, V) {
  const r = g.r * 1.12, t = g.t, o = g.o, u = rbU(o), Q = o.pl, As = Q && Q.rbAs || 1, k = u < 0.3 && Q.rbAk === 4 ? 1 - acSuave(u, 0.1, 0.3) : 0, b = clamp(u / 0.09, 0, 1), sa = Q && Q.rbJt > 0 ? 1 : 0, ph = V.ph;
  RC(27, rbCurva(-r * 1.42, 0, Math.PI + V.cl, r * 1.9, 1.0 * Math.sin(t * 1.6) - V.cl * 1.6, 0.5, t * (3 + V.run * 4)), r * 0.58, r * 0.36);
  for (const e of [-1, 1]) for (const d of [-1, 1]) {   // patas: galope bajo, con las de delante y las de detrás a contratiempo
    const f = Math.sin(ph + (d > 0 ? 0 : 2.2) + (e > 0 ? 0.55 : 0)), hx = d > 0 ? r * 0.45 : -r * 0.95, hy = e * r * (d > 0 ? 0.42 : 0.36); let tx = hx + r * (d > 0 ? 0.78 : 0.42) + r * 0.6 * f * V.m + sa * d * r * 0.7, ty = hy + e * r * (0.26 - 0.08 * V.m); if (d > 0 && e === As && k > 0) { const a = As * (0.95 - 1.75 * b), L = r * (1.0 + 0.62 * k); tx = hx + Math.cos(a) * L * k + (tx - hx) * (1 - k); ty = hy + Math.sin(a) * L * k + (ty - hy) * (1 - k); }
    const dd = Math.hypot(tx - hx, ty - hy), a = Math.atan2(ty - hy, tx - hx), q = clamp(dd / (1.3 * r), 0.45, 1.2); RP(10, hx + Math.cos(a) * 1.3 * r * q, hy + Math.sin(a) * 1.3 * r * q, r, a, q, e); }
  ctx.save(); ctx.rotate(V.sh - As * k * 0.16); const es = 1 + 0.05 * Math.sin(ph + 1) * V.m + 0.1 * sa; RP(8, 0, 0, r, 0, es, 1); ctx.restore(); ctx.save(); ctx.translate(r * (1.02 + 0.12 * k + 0.05 * Math.sin(ph) * V.m), 0); ctx.rotate(-V.sh * 0.4 + V.cl * 0.12 + As * k * 0.12); RP(9, 0, 0, r * 0.95); ctx.restore();
}
function rbGorila(g, V) {
  const r = g.r * 1.22, t = g.t, o = g.o, u = rbU(o), Q = o.pl, on = Q && Q.rbAk === 5 && u < 0.62, al = on ? acSuave(u, 0, 0.19) * (1 - acSuave(u, 0.2, 0.245)) : 0, ca = on ? acSuave(u, 0.2, 0.245) * (1 - acSuave(u, 0.36, 0.62)) : 0, s = Math.sin(V.ph * 0.5);
  ctx.save(); ctx.translate(r * (-0.14 * al + 0.22 * ca), 0); ctx.rotate(V.sh + s * 0.1 * V.m); const z = 1 + 0.1 * al - 0.05 * ca; ctx.scale(z, z);
  const brazos = () => { for (const e of [-1, 1]) { const f = s * e, hx = r * 0.1, hy = e * r * 0.92; let tx = r * (0.86 + 0.42 * f * V.m), ty = e * r * 1.14; tx += (r * 0.52 - tx) * al; ty += (e * r * 0.5 - ty) * al; tx += (r * 1.42 - tx) * ca; ty += (e * r * 0.52 - ty) * ca; const d = Math.hypot(tx - hx, ty - hy), a = Math.atan2(ty - hy, tx - hx), q = clamp(d / (1.5 * r), 0.42, 1), G = 1 + 0.32 * al; RP(13, hx + Math.cos(a) * 1.5 * r * q, hy + Math.sin(a) * 1.5 * r * q, r, a, q * (1 + 0.1 * al), e * G); } };
  if (al < 0.3) brazos(); RP(11, -r * 0.06, 0, r, 0, 1 + 0.02 * Math.sin(t * 2), 1 + 0.02 * Math.sin(t * 2)); ctx.save(); ctx.translate(r * (0.74 + 0.1 * ca - 0.1 * al), 0); ctx.rotate(-V.sh * 0.5 + (V.m ? 0 : 0.08 * Math.sin(t * 0.9))); RP(12, 0, 0, r * 1.02); ctx.restore(); if (al >= 0.3) brazos(); ctx.restore();   // con los puños en alto van por encima de la cabeza
}
function rbAguila(g, V) {
  const r = g.r * 1.06, t = g.t, o = g.o, u = rbU(o), Q = o.pl, As = Q && Q.rbAs || 1, k = Q && Q.rbAk === 6 && u < 0.34 ? 1 - acSuave(u, 0.08, 0.34) : 0, sa = Q && Q.rbJt > 0 ? 1 : 0, w = sa ? 0 : Math.sin(t * (V.m > 0.1 ? 11 : 4.2)), ab = sa ? 1.05 : 0.84 + (0.12 + 0.05 * V.m) * w;
  for (const e of [-1, 1]) { const m = e === As ? k : k * 0.3; ctx.save(); ctx.translate(r * 0.1, e * r * 0.2); ctx.scale(1, e); ctx.rotate(Math.PI / 2 + 0.24 - 0.62 * m + (sa ? 0.5 : 0.14 * V.run) - V.cl * e * 0.2); RP(16, r * 1.62 * ab, r * 0.5, r, 0, ab, 1); ctx.restore(); }
  ctx.save(); ctx.rotate(V.cl * 0.35); RP(14, 0, 0, r, 0, 1 + 0.04 * w, 1); ctx.restore(); ctx.save(); ctx.translate(r * (0.62 + 0.08 * k), 0); ctx.rotate(-V.sh * 0.3 + (V.m ? 0 : 0.18 * Math.sin(t * 0.7))); RP(15, 0, 0, r); ctx.restore();
}
function rbDragon(g, V) {
  const r = g.r * 1.0, t = g.t, o = g.o, u = rbU(o), Q = o.pl, on = Q && Q.rbAk === 7, sop = on && game.t - (Q.rbFu || -9) < 0.5 ? 1 : 0, v = 2.2 + V.run * 5, sa = Q && Q.rbJt > 0 ? 1 : 0, N = 6, p = [];
  let x = r * 0.5, y = 0, a = Math.PI; for (let i = 0; i < N; i++) { const f = i / (N - 1); a = Math.PI + (Math.sin(t * v - i * 1.05) * (0.62 - 0.3 * sa) * (0.35 + f)) + V.cl * 1.5 * f; p.push([x, y, a]); x += Math.cos(a) * r * 0.7; y += Math.sin(a) * r * 0.7; }
  const [qx, qy] = p[N - 1]; RC(25, rbCurva(qx + Math.cos(a) * r * 0.22, qy + Math.sin(a) * r * 0.22, a, r * 1.6, -V.cl, 0.4, t * v).reverse(), r * 0.46, r * 0.4, 0.13);
  for (const i of [4, 1]) for (const e of [-1, 1]) { const [px, py, pa] = p[i], f = Math.sin(V.ph + i + (e > 0 ? 2.6 : 0)), b = pa + Math.PI + e * (1.05 - 0.35 * f * V.m) - e * sa * 0.5; RP(21, px + Math.cos(b) * r * 0.95, py + Math.sin(b) * r * 0.95, r * 0.86, b - e * 0.45, 0.82, e); }
  for (let i = N - 1; i >= 0; i--) { const [px, py, pa] = p[i], z = 1.08 - 0.085 * i; RP(20, px, py, r * z, pa + Math.PI); }
  const ab = Q && Q.rbFu > game.t - 0.5 ? (Q._rbB = Math.min(1, (Q._rbB || 0) + 0.16)) : Q ? (Q._rbB = Math.max(0, (Q._rbB || 0) - 0.1)) : 0; ctx.save(); ctx.translate(r * (1.02 + 0.1 * ab), 0); ctx.rotate(-V.sh * 0.4 + V.cl * 0.14 + (V.m ? 0 : 0.08 * Math.sin(t))); if (ab > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= ab; ctx.drawImage(rkGlowSpr('255,150,50'), r * 0.3, -r * 0.8, r * 1.6, r * 1.6); ctx.restore(); }
  RP(19, r * (0.42 + 0.5 * ab), 0, r * 1.02); RP(18, -r * 0.1 * ab, 0, r * 1.02); ctx.restore();
}
function rbQuil(g, V) {
  const r = g.r * 1.16, t = g.t, o = g.o, u = rbU(o), Q = o.pl, k = Q && Q.rbAk === 8 && u < 0.3 ? 1 - acSuave(u, 0.05, 0.3) : 0, sa = Q && Q.rbJt > 0 ? 1 : 0, ph = V.ph;
  RC(25, rbCurva(-r * 1.25, 0, Math.PI + V.cl, r * 1.7, 0.6 * Math.sin(t * 1.3) - V.cl * 1.4, 0.5, t * (2.6 + V.run * 4)).reverse(), r * 0.6, r * 0.5, 0.17);
  for (const e of [-1, 1]) for (const d of [-1, 1]) { const f = Math.sin(ph + (d * e > 0 ? 0 : Math.PI)), hx = d > 0 ? r * 0.45 : -r * 0.95, hy = e * r * 0.4, tx = hx + r * 0.42 + r * 0.55 * f * V.m + sa * d * r * 0.7, ty = hy + e * r * 0.32, dd = Math.hypot(tx - hx, ty - hy), a = Math.atan2(ty - hy, tx - hx), q = clamp(dd / (1.2 * r), 0.45, 1.15); RP(24, hx + Math.cos(a) * 1.2 * r * q, hy + Math.sin(a) * 1.2 * r * q, r, a, q, e); }
  ctx.save(); ctx.rotate(V.sh); RP(22, 0, 0, r, 0, 1 + 0.03 * Math.sin(ph) * V.m, 1); ctx.restore(); ctx.save(); ctx.translate(r * (1.02 + 0.14 * k), 0); ctx.rotate(-V.sh * 0.4 + V.cl * 0.12 + (V.m ? 0 : 0.07 * Math.sin(t))); RP(23, 0, 0, r * 0.98); ctx.globalCompositeOperation = 'lighter'; const a0 = ctx.globalAlpha, l = r * (0.42 + 0.5 * k); ctx.globalAlpha = a0 * (0.4 + 0.12 * Math.sin(t * 7) + 0.5 * k); for (const e of [-1, 1]) ctx.drawImage(rkGlowSpr('120,255,215'), r * 0.2 - l, e * r * 1.05 - l, l * 2, l * 2); ctx.globalAlpha = a0; ctx.restore();
}
const RB_PINTA = [rbBase, rbTigre, rbGorila, rbAguila, rbDragon, rbQuil];
HEROES.reybestias = { suelta(g) { rbVara(-1.9 * g.r, 1.9 * g.r, g.r); },   // caído: el bastón, suelto a un lado
  sinBola: true, head: '#a87340', suit: '#a8241c', line: '#2a1710', fist: '#a87340',
  cuerpo(g, V) {
    const o = g.o, r = g.r, Q = o.preview ? null : o.pl, F = rbForma(o); let D = F, z = 1, w = 0, col = '#fff1cf';
    if (Q && !o.tend) {   // cambia dentro de la nube: la forma de antes se enciende y encoge, y la nueva sale de esa misma luz
      if (Q._rbM === undefined || game.t < Q._rbMt) { Q._rbM = Q._rbMa = F; Q._rbMt = -9; } if (Q._rbM !== F) { Q._rbMa = Q._rbM; Q._rbM = F; Q._rbMt = game.t; } const u = game.t - Q._rbMt, qi = F === 5, a = qi ? 0.14 : 0.09, b = qi ? 0.5 : 0.28;
      if (u < b) { if (qi) col = '#c9fff0'; if (u < a) { D = Q._rbMa; w = qi ? 0.6 + 0.4 * acSuave(u, 0, a * 0.6) : acSuave(u, 0, a * 0.8); z = 1 - 0.22 * w; } else { const v = (u - a) / (b - a); w = 1 - acSuave(v, 0.15, 1); z = 0.74 + 0.26 * easeOut(clamp(v * 1.5, 0, 1)) + 0.1 * Math.sin(Math.PI * v); } }
      else { const le = F === 5 ? Q.rbQ : F ? Q.rbT : 9; if (le < 0.9) w = 0.42 * Math.max(0, Math.sin(le * 22)) ** 2; const cl = acGesto(o, 'clava'); if (cl > 0) { w = 0.6 * acSuave(cl, 0.16, 0.5); col = '#c9fff0'; } }   // avisa de que la forma se le va, y se carga de luz antes de ser quilin
    }
    if (!artGet('fx-reybestias')) { hcirc(0, 0, r, '#cfa565', '#3a2410', 2); heyes(r, o); return; } if (z !== 1) ctx.scale(z, z); acDano(o, r); RB_PINTA[D](g, V); if (w > 0.01 && VO.on) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha *= w; ctx.fillStyle = col; ctx.fillRect(-r * 6, -r * 6, r * 12, r * 12); ctx.restore(); }
    if (o.hurtFlash > 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha *= 0.75 * clamp(o.hurtFlash / 0.25, 0, 1) ** 2; ctx.fillStyle = '#fff'; if (VO.on) ctx.fillRect(-r * 6, -r * 6, r * 12, r * 12); ctx.globalCompositeOperation = 'source-over'; }
  },
  alto(Q) { return Q.rbJt > 0 && Q.rbJd > 0 ? Math.sin(Math.PI * (1 - Q.rbJt / Q.rbJd)) * (Q.rbF === 3 ? 30 : 17) : Q.rbT > 0 && Q.rbF === 3 && !(Q.rbQ > 0) ? 7 + 2 * Math.sin(game.t * 4) : 0; },
  bajo(r, a, o, alto) {   // el bastón va aparte: extendido no cabe en el recuadro que se esculpe
    if (!o.big || o.tend || rbForma(o) || !artGet('fx-reybestias')) return; const P0 = rbPose(o, r), s = P0.k ? 9 : 5;
    ctx.save(); ctx.translate(s * 0.7, s + alto * 0.5); ctx.rotate(a); ctx.translate(P0.x * r, P0.y * r); ctx.rotate(P0.a); ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.34; ctx.beginPath(); ctx.moveTo(P0.s0 * r + 3, 0); ctx.lineTo(P0.s1 * r - 3, 0); ctx.stroke(); ctx.restore(); if (!P0.k || P0.e <= 0.5) return;
    ctx.save(); ctx.rotate(a); if (P0.k && P0.k < 3 && P0.u > 0.045 && P0.u < 0.24) { const s2 = P0.k === 2 ? -1 : 1, f = clamp((P0.u - 0.045) / 0.195, 0, 1), R = P0.s1 * r * 0.93; ctx.save(); efZarpa(ctx, P0.x * r, 0, R, P0.a - s2 * Math.min(1.5 * (1 - f * 0.6), Math.max(0.05, s2 * P0.a + 1.3)), P0.a, r * 0.62 * (1 - f), '#e8b53a', 0.62 * (1 - f)); ctx.restore(); }
    rbPintaVara(P0, r); if (P0.k === 3 && P0.u > 0.05 && P0.u < 0.24) { const f = (P0.u - 0.05) / 0.19, X = P0.s1 * r + 2; ctx.globalAlpha = 1 - f; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(rkGlowSpr('255,214,120'), X - 26, -24, 48, 48); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = '#fff3c8'; ctx.lineWidth = 3; for (const e of [-1, 1]) efPua(ctx, X - 10, e * 9, X - 62 - 30 * f, e * (13 + 6 * f)); } ctx.restore();
  } };
VD_DE.reybestias = Object.assign({}, VD_ST.ninja || VD_ST.paso);

// ---------------------------------------------------------------- dobles de pelo: su misma ficha, en oro translúcido
const RB_ORO = { im: null, k: null };
function rbOro() { const im = artGet('fx-reybestias'); if (!im) return null; if (RB_ORO.im !== im) { const c = document.createElement('canvas'); const q = c.getContext('2d'), W = c.width = im.naturalWidth || im.width, H = c.height = im.naturalHeight || im.height; q.drawImage(im, 0, 0); for (const [m, k, al] of [['color', '#e0a030', 0.8], ['screen', '#8a5a10', 0.55], ['overlay', '#ffc040', 0.5]]) { q.globalCompositeOperation = m; q.globalAlpha = al; q.fillStyle = k; q.fillRect(0, 0, W, H); } q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0); RB_ORO.im = im; RB_ORO.k = c; } return RB_ORO.k; }
function rbDoble(g, z, cx, cy) {
  const s = acLee(z), x = s.x - cx, y = s.y - cy, na = acSuave(z.t, 0.2, 0.36), fi = acSuave(z.life - z.t, 0, 0.4), al = na * fi, u = z.t - s.at; if (al < 0.02) return; const h = rbOro(); if (!h) return;
  const c = z._c || (z._c = Object.assign(document.createElement('canvas'), { width: 300, height: 300 })), q = c.getContext('2d'), sp = Math.min(1, Math.hypot(s.vx, s.vy) / 2.2), a = Math.atan2(s.vy, s.vx) - s.a, F = z._f || (z._f = { m: 0, ph: 0, cl: 0 }); F.m += (sp - F.m) * 0.2; F.ph += 0.22 * F.m; const V = { pie: 1, br: 1, h: 0, oc: 0, m: F.m, ph: F.ph, fx: Math.cos(a), fy: Math.sin(a), cl: 0.05 * Math.sin(game.t * 2), sh: 0, tw: 1, k: 0, run: F.m * 0.6 };
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 300, 300); q.setTransform(2.25, 0, 0, 2.25, 150, 150); AC_HOJA = h; try { withCtx(q, () => { const pl = { rbA: game.t - u, rbAk: u < 0.7 ? 2 - (Math.floor((z.hp || 0) / 1000) % 2) : 0, reachMult: 0.62 }, o = { pl, t: game.t + (z.sd || 0), scale: 1.2 }; ctx.save(); ctx.rotate(s.a); rbBase({ c: P.c, r: 14.5, t: o.t, o }, V); ctx.restore(); }); } finally { AC_HOJA = null; }
  g.save(); g.globalAlpha = 0.3 * al; g.drawImage(cdSoft('20,12,0'), x - 22, y - 8, 46, 34); const zz = 150 * (0.45 + 0.55 * na), N = z._n || (z._n = Object.assign(document.createElement('canvas'), { width: 300, height: 300 })), nq = N.getContext('2d'); nq.globalCompositeOperation = 'copy'; nq.drawImage(c, 0, 0); nq.globalCompositeOperation = 'source-in'; nq.fillStyle = '#4a2204'; nq.fillRect(0, 0, 300, 300);   // canto oscuro: en la arena eran del color del suelo
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34 * al; g.drawImage(rkGlowSpr('255,200,90'), x - 34, y - 34, 68, 68); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5 * al; for (let i = 0; i < 6; i++) g.drawImage(N, x - zz / 2 + Math.cos(i * TAU / 6) * 1.9, y - zz / 2 + Math.sin(i * TAU / 6) * 1.9, zz, zz); g.globalAlpha = al; g.drawImage(c, x - zz / 2, y - zz / 2, zz, zz); g.restore();
}

// ---------------------------------------------------------------- suelo, aire y efectos
function rbAliento(Q, cx, cy, encima) { if (t3HeDe(Q)) return;   // la masa del fuego va por debajo de los rivales; por encima, solo unas lenguas sueltas: así se ve a quién quema
  const x = Q.x - cx, y = Q.y - cy, t = game.t, g = ctx; if (rbForma({ pl: Q }) === 4 && Q.rbAk === 7 && t - (Q.rbFu || -9) < 0.34 && Q.rbA >= Q.rbFu && Q.rbSo) {   // aliento: nace en la boca y se corta donde choca
    const R = RB_R.fuego * (Q.reachMult || 1), W = Q._rbW && t - Q._rbW.t < 0.05 && t >= Q._rbW.t ? Q._rbW : (Q._rbW = { t, l: [-0.36, -0.18, 0, 0.18, 0.36].map(d => rayClip(Q.x, Q.y, Q.angle + d, R)) }), low = OPT.fx === 'bajo', n = low ? 12 : 26, bx = 32, v = 1 - acSuave(t - Q.rbFu, 0.16, 0.34); g.save(); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < n; i++) { if ((i % 4 === 0) !== !!encima) continue; const p = (t * 2.3 + i / n) % 1, i5 = i % 5, d = -0.36 + i5 * 0.18 + 0.12 * (srnd(i, 61) - 0.5), l = W.l[i5], q = bx + (l - bx - 12) * p; if (l < bx + 14) continue; const a = Q.angle + d * (0.35 + 0.65 * p), s = 21 + 34 * p; if (!low && !encima && i % 3 === 0) efBocanada(g, x + Math.cos(a) * q, y + Math.sin(a) * q, s * 0.62, p, '#3a2420', 0.34 * p * v, i); const im = artGet('fx-fuego'); if (im && !encima && i % 2) { const N = im.naturalWidth / 4, k = 2 + Math.floor(p * 8); g.globalAlpha = v * Math.min(1, 0.55 + p * 5) * Math.min(1, (1 - p) * 2.4) * 0.9; efCuadro(g, im, N, k, x + Math.cos(a) * q, y + Math.sin(a) * q, s * 0.95, i * 2.4 + t, 1); } else efLengua(g, i % 8 ? 'fuego' : 'oro', x + Math.cos(a) * (q - s * 0.4), y + Math.sin(a) * (q - s * 0.4), s * 1.15, a + 0.2 * Math.sin(t * 13 + i), t + i * 0.13, v * (encima ? 0.6 : 0.95) * (1 - p * 0.8), i & 1); }
    if (!encima) { g.globalAlpha = 1; for (let i = 0, m = low ? 3 : 7; i < m; i++) { const d = (i / (m - 1) - 0.5) * 0.3, L = Math.min(W.l[2] - bx, 74 + 16 * Math.sin(t * 21 + i * 2.1)); if (L > 16) efLengua(g, i % 3 === 1 ? 'oro' : 'fuego', x + Math.cos(Q.angle + d * 0.2) * (bx - 7), y + Math.sin(Q.angle + d * 0.2) * (bx - 7), L * (i % 3 === 1 ? 0.7 : 1), Q.angle + d + 0.06 * Math.sin(t * 17 + i), t * 1.7 + i * 0.21, v * 0.95, i & 1); }   // chorro que sale de la boca: donde ya quema tiene que verse
      g.restore(); return; } g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * v; const hx = x + Math.cos(Q.angle) * 34, hy = y + Math.sin(Q.angle) * 34; g.drawImage(rkGlowSpr('255,190,90'), hx - 24, hy - 24, 48, 48); g.restore(); }
}
AIX.reybestias.ground = function (Q, cx, cy) {
  rbAliento(Q, cx, cy, 0);
  if (Q !== me || Q.abCd > 0.15 || Q.rbJt > 0 || Q.anim) return; const L = !(Q.rbQ > 0) && (Q.rbN || 1) === 3 ? 155 : 89, auto = Q.autoAim || Q.apunta, a = auto && Q.moving && Q._mdx !== undefined ? Math.atan2(Q._mdy, Q._mdx) : Q.angle, t = game.t;
  const D = Q._rbD && t - Q._rbD.t < 0.05 && t >= Q._rbD.t ? Q._rbD : (Q._rbD = Object.assign({ t }, umBarre(Q, Q.x + Math.cos(a) * L, Q.y + Math.sin(a) * L))); if (D.d < 26) return; const g = ctx; g.save(); g.translate(D.x - cx, D.y - cy); g.rotate(a); g.globalAlpha = 0.42; g.strokeStyle = RB_COL[Q.rbQ > 0 ? 0 : Q.rbN || 1]; g.lineWidth = 3; for (const e of [-1, 1]) efCurvo(g, 0, 0, 15, e * 0.25, e * 1.35, e < 0); g.restore();
};
AIX.reybestias.air = function (Q, cx, cy) {
  const x = Q.x - cx, y = Q.y - cy, t = game.t, g = ctx;
  rbAliento(Q, cx, cy, 1);
  const cl = !(Q.rbQ > 0) && Q.anim && Q.anim.k === 'clava' ? clamp((t - Q.anim.s) / Q.anim.d, 0, 1) : 0; if (cl > 0.04) {   // junta la luz del jade en la vara antes de clavarla
    const v = acSuave(cl, 0.04, 0.45), n = OPT.fx === 'bajo' ? 6 : 12, hx = x + Math.cos(Q.angle) * 17, hy = y + Math.sin(Q.angle) * 17; g.save(); g.strokeStyle = '#a8ffe2'; for (let i = 0; i < n; i++) { const p = (t * 2.4 + srnd(i, 85)) % 1, a = i / n * TAU + p * 1.3 + srnd(i, 86), d = 14 + 64 * (1 - p) ** 1.4; g.globalAlpha = v * Math.sin(Math.PI * p); g.lineWidth = 3; efPua(g, hx + Math.cos(a) * d, hy + Math.sin(a) * d, hx + Math.cos(a - 0.22) * (d + 18 * (1 - p) + 5), hy + Math.sin(a - 0.22) * (d + 18 * (1 - p) + 5)); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * v; const z = 12 + 20 * v; g.drawImage(rkGlowSpr('130,255,215'), hx - z, hy - z, z * 2, z * 2); g.restore(); }
  if (Q.rbQ > 0 && OPT.fx !== 'bajo' && !(Q._t3h && T3.on && !T3.no)) { const n = Math.floor(t * 9), k = (t * 9) % 1; if (srnd(n, 81) > 0.45) { const a = Q.angle + (srnd(n, 82) > 0.5 ? 1 : -1) * 0.78, b = srnd(n, 83) * TAU; efRelamp(g, x + Math.cos(a) * 30, y + Math.sin(a) * 30, x + Math.cos(a) * 30 + Math.cos(b) * 26, y + Math.sin(a) * 30 + Math.sin(b) * 26, '130,255,215', n, 0.8 * (1 - k), 1.6, 6, 0); } }
};
AIB.rbpluma = { draw(b, x, y, a) { const u = b.t === undefined ? 0 : b.t, Q = b.o || P; ctx.save(); { const d = Math.hypot(b.x - Q.x, b.y - Q.y), q = 1 - acSuave(d, 30, 190), s = (b.side || 0) * 46 * q, z = 74 * q + (b.side ? 0 : 6 * q); x -= Math.sin(a) * s; y += Math.cos(a) * s - z; } for (const [w, l, c, h] of [[14, 66, b.side ? '#ff8a1e' : '#2f86ff', 0.75], [7, 48, '#fff3cf', 0.95]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.globalAlpha = h; efPua(ctx, x - Math.cos(a) * 4, y - Math.sin(a) * 4, x - Math.cos(a) * l, y - Math.sin(a) * l); } ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 5, y + 10, 12, 3, a, 0, TAU); ctx.fill(); { const H = efEstHoja('rbpluma' + (b.side ? 1 : 0), 192, (g, M) => {   // pluma remera: dos mitades (luz y sombra), barbas cortadas, punta blanca, cañón y contorno
      const hoja = (k, s) => { g.beginPath(); g.moveTo(-78 * k, 0); for (const [X, Y] of [[-56, 15], [-60, 22], [-30, 27], [-33, 33], [0, 33], [-2, 37], [34, 30], [33, 35], [62, 20], [86, 2]]) g.lineTo(X * k, Y * s * k); g.lineTo(86 * k, 0); g.closePath(); }, C = b.side ? ['#ffb43a', '#e8641a', '#5a1c08'] : ['#5ab8ff', '#1d62dc', '#0a1f5c'];
      g.lineJoin = 'round'; g.strokeStyle = C[2]; g.lineWidth = 11; for (const s of [1, -1]) { hoja(1, s); g.stroke(); } for (const s of [1, -1]) { hoja(1, s); g.fillStyle = C[s > 0 ? 1 : 0]; g.fill(); g.save(); g.clip(); g.fillStyle = s > 0 ? '#ffe3b0' : '#fffaf0'; g.fillRect(44, -60, 60, 120); g.strokeStyle = C[2]; g.globalAlpha = 0.35; g.lineWidth = 3; for (let i = -60; i < 60; i += 17) { g.beginPath(); g.moveTo(i + 18, 0); g.lineTo(i - 6, 40 * s); g.stroke(); } g.restore(); }
      g.strokeStyle = '#fffdf2'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-90, 0); g.lineTo(66, 0); g.stroke(); }), vu = 0.72 + 0.28 * Math.cos(game.t * 22 + (b.side || 0) * 2); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(H, -33, -33 * vu, 66, 66 * vu); } ctx.restore(); },
  hit(b, e) { rfx({ k: 'rbplum', x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), life: 0.4, s: Math.floor(Math.random() * 99) }); } };
function rbNube(g, X, Y, f, c) {   // la nube que lo tapa mientras cambia de forma
  const n = OPT.fx === 'bajo' ? 7 : 14, q = 1 - (1 - f) ** 2.6; for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.5, d = 3 + 10 * q; efBocanada(g, X + Math.cos(a) * d, Y + Math.sin(a) * d, 45, 0.02 + f * 0.8, '#efe0bd', 0.8 * (1 - acSuave(f, 0.14, 0.62)), i); }   // la nube lo tapa mientras cambia
      for (let i = 0; i < n; i++) { const a = i / n * TAU + srnd(i, 91), d = 12 + 34 * q * (0.6 + 0.5 * srnd(i, 92)); if (i % 2) efBocanada(g, X + Math.cos(a) * d * 0.8, Y + Math.sin(a) * d * 0.8, 9 + 10 * q, 0.15 + f * 0.75, '#f6e3b4', 0.75 * (1 - f), i); else { g.globalAlpha = 1 - f; g.strokeStyle = i % 4 ? '#ffe08a' : c; g.lineWidth = 2.6; efPua(g, X + Math.cos(a) * d, Y + Math.sin(a) * d, X + Math.cos(a + 0.25) * (d + 14 + 8 * q), Y + Math.sin(a + 0.25) * (d + 14 + 8 * q)); } }
}
aiReg('rb', {
  ground(o, f, x, y, g) {
    if (o.k === 'rbsismo') { efGrietaDe({ c: { id: 'reybestias' } }, g, x, y, o.r * 0.7, 0.85 * (1 - acSuave(f, 0.5, 1)), o.s, Math.min(1, f * 9)); if (f < 0.5) { const n = OPT.fx === 'bajo' ? 6 : 10, q = 1 - (1 - f * 2) ** 2.6; for (let i = 0; i < n; i++) { const a = i / n * TAU + o.s, d = o.r * (0.28 + 0.72 * q) * (0.9 + 0.14 * srnd(i, o.s)); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 46 + 8 * q, 0.3 + f * 1.4, EF_FIRME[curBiome] && EF_FIRME[curBiome] !== 'tierra' || curBiome === 'bosque' ? '#b9b4a6' : null, 0.3 * (1 - f * 2) * acSuave(q, 0.05, 0.35), i + o.s); } } }
    else if (o.k === 'rbpisa') { const n = o.s === 2 ? 8 : 5, q = 1 - (1 - f) ** 2.4; for (let i = 0; i < n; i++) { const a = i / n * TAU + o.x * 0.1; efBocanada(g, x + Math.cos(a) * o.r * q * 0.9, y + Math.sin(a) * o.r * q * 0.7 + 4, 7 + 9 * q, f * 0.9, null, 0.62 * (1 - f), i); } }
    else if (o.k === 'rbclava') { efGrietaDe({ c: { id: 'reybestias' } }, g, x, y, 78 * (0.22 + 0.78 * (1 - (1 - Math.min(1, f * 5)) ** 2.4)), Math.min(1, f * 14 + 0.15) * (1 - acSuave(f, 0.5, 1)), 1.3); }
  },
  air(o, f, x, y, g) {
    if (o.k === 'rbzarpa') {   // un solo zarpazo, abierto desde las uñas y hasta donde llega: va con él aunque corra
      const Q = o.q, X = Q ? Q.x - o.x + x : x, Y = Q ? Q.y - o.y + y : y, b = clamp(o.t / 0.09, 0, 1), al = 1 - acSuave(f, 0.38, 1), s = o.s || 1, a0 = o.a + s * 0.95, a1 = o.a + s * (0.95 - 1.75 * b); for (let i = 0; i < 3; i++) { const R = o.r - 5 - i * 10; if (R > 26) efZarpa(g, X, Y, R, Math.min(a0, a1), Math.max(a0, a1), 6 - Math.abs(i - 1) * 1.6, '#ff8a2a', al * (1 - i * 0.12)); } }
    else if (o.k === 'rbtoque') efImpacto(g, x, y, o.a, o.z ? '#ff8a2a' : '#ffc648', f, o.g ? 40 : 25, x * 0.1, o.g);
    else if (o.k === 'rbestampa') efOnda(g, x, y, o.r, f, '#7ff0c8', 1 - f);
    else if (o.k === 'rbcentella') { efOnda(g, x, y, o.r, f, '#7ff0c8', 1 - f); if (f < 0.4) efRelamp(g, x + 20, y - 320, x, y, '110,250,205', o.s + Math.floor(o.t * 20), 1 - f / 0.4, 6); }
    else if (o.k === 'rbmuda') { const Q = o.q; rbNube(g, Q ? Q.x - o.x + x : x, Q ? Q.y - o.y + y : y, f, RB_COL[o.n] || RB_COL[0]); }
    else if (o.k === 'rbluz') { const Q = o.q, X = Q ? Q.x - o.x + x : x, Y = Q ? Q.y - o.y + y : y, q = 1 - (1 - f) ** 2.4; g.save(); efOnda(g, X, Y, 120, f, '#7ff0c8', 0.9 * (1 - f)); g.globalCompositeOperation = 'lighter'; const v = 1 - acSuave(f, 0.1, 0.9), R = 46 + 60 * q; g.globalAlpha = 0.9 * v; g.drawImage(rkGlowSpr('150,255,220'), X - R, Y - R, R * 2, R * 2); g.translate(X, Y); efHaces(g, 60 + 80 * q, 11, '120,255,210', '235,255,248', 0.9 * v, f * 0.6); g.restore(); }
    else if (o.k === 'rbplum') { for (let i = 0; i < 4; i++) { const a = o.a + Math.PI + (srnd(i, o.s) - 0.5) * 2.4, d = 6 + 22 * (1 - (1 - f) ** 2) * (0.5 + srnd(i, o.s + 1)); g.globalAlpha = 1 - f; RP(17, x + Math.cos(a) * d, y + Math.sin(a) * d + f * 6, 4.6, a + f * 5 * (i % 2 ? 1 : -1), 1, Math.cos(f * 9 + i)); } }
    else if (o.k === 'rbrayo') { const p = o.p, al = 1 - f; for (let i = 2, n = 0; i < p.length; i += 2, n++) { if (f < n * 0.09) break; efRelamp(g, x + p[i - 2] - o.x, y + p[i - 1] - o.y, x + p[i] - o.x, y + p[i + 1] - o.y, '110,250,205', o.s + n * 3 + Math.floor(o.t * 22), al * (1 - n * 0.1), 4.6 - n * 0.6, undefined, n ? 1 : 2); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.9; const z = 27 - n * 3; g.drawImage(rkGlowSpr('150,255,220'), x + p[i] - o.x - z, y + p[i + 1] - o.y - z, z * 2, z * 2); g.restore(); } }
  }
});
