'use strict';
// =============================================================== Josuke Higashikata y Crazy Diamond (JoJo, parte 4): personaje nuevo
// Josuke no pega: pega su stand, Crazy Diamond (cuerpo rosa lila con armadura azul oscuro, corazones en los hombros y
// casco con tubos). Aparece a su lado al atacar y se desvanece al rato. Básico: puñetazo del stand con chispas de
// diamante. Habilidad: «¡DORARARA!», ráfaga de puños con muchas imágenes y remate que lanza lejos. C: Bala restaurada,
// trozos de cristal que vuelven a unirse buscando al enemigo. Ulti: «Restaurar»: los cascotes vuelan hacia los enemigos
// y los encajan en roca; los compañeros se curan con destellos rosas. Pasiva: Crazy Diamond cura al compañero herido
// más cercano cada 5 s (a Josuke no puede curarlo, como en la serie).

const JS_P = '236,72,153', JS_L = '244,171,252', JS_C = '125,211,252', JS_W = '255,255,255';

// ---------------------------------------------------------------- mecánicas
function jsPunch() {   // meleeSwing ya ha puesto la espera
  const c = P.c, range = c.reach * P.reachMult, hits = coneHit(range, c.arc, c.dmg * P.wDmg, c.knock, false);
  P.swing = -P.swing; P.jsOut = game.t; P.jsPunchT = game.t;
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range, t: 0, life: 0.18, style: 'punch', fx: 'jsfist', flip: P.swing, follow: true });
  jsHitFx(hits, P.angle, false); stats.shots++; P.recoil = 0.4; sfx('punch');
  return true;
}
function jsRushStart() { P.dora = 1 * (P.doraLong || 1); P.doraT = 0; P.jsOut = game.t; rfx({ k: 'jstxt', x: P.x, y: P.y - 60, txt: '¡DORARARARA!', s: 1.1, life: 1.1 }); sfx('dash'); }
function jsTick(dt) {
  if (P.dora > 0) {
    P.dora -= dt; P.doraT -= dt; P.jsOut = game.t;
    if (P.doraT <= 0) { P.doraT = 0.06; jsHitFx(coneHit(95 * P.reachMult, 1.1, 7 * P.wDmg, 4, false), P.angle, false, true); if (Math.random() < 0.35) sfx('punch'); }
    if (P.dora <= 0) {   // remate
      P.dora = 0; const hits = coneHit(115 * P.reachMult, 1.2, 40 * P.wDmg, 160, false); if (P.doraStun) hits.forEach(e => stun(e, 1));
      jsHitFx(hits, P.angle, true); rfx({ k: 'jstxt', x: P.x + Math.cos(P.angle) * 60, y: P.y + Math.sin(P.angle) * 60 - 30, txt: '¡DORA!', s: 1.5, life: 0.9 });
      rkRing(P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, 10, 90, 0.35, 6, JS_P, 0); game.shake = Math.max(game.shake, 9); sfx('boom');
    }
  }
  P.fixT = (P.fixT === undefined ? 5 : P.fixT) - dt;   // pasiva: arregla al compañero herido más cercano
  if (P.fixT <= 0) {
    P.fixT = 5; let best = null, bd = 260 * 260;
    for (const Q of players) if (Q !== P && !Q.dead && Q.hp < Q.maxHp) { const d = d2(Q.x, Q.y, P.x, P.y); if (d < bd) { bd = d; best = Q; } }
    if (best) { const Q = best, v = 0.08 * (P.fixPow || 1); asP(Q, () => heal(Q.maxHp * v)); P.jsOut = game.t; jsFixFx(P, Q); }
  }
}
function jsRestore() {   // ulti
  const R = 260, k = P.fixPow || 1;
  for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < R * R) { const v = Q === P ? 0.15 : 0.5 * k; asP(Q, () => heal(Q.maxHp * v)); if (Q !== P) jsFixFx(P, Q); }
  for (const a of allies) if (a.hp > 0 && a.maxHp && d2(a.x, a.y, P.x, P.y) < R * R) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.5 * k);
  const rocked = [];
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { stun(e, 2.5); damageEnemy(e, 60 * P.wDmg); rocked.push(e); }
  for (let i = 1; i <= 5; i++) later(i * 0.5, () => { for (const e of rocked) if (!e.dead) damageEnemy(e, 20 * P.wDmg); });
  P.jsOut = game.t; P.jsUlt = game.t; jsRestoreFx(P, rocked, R);
  game.shake = Math.max(game.shake, 10); sfx('magic');
}
function jsShards() {   // C: Bala restaurada
  jsGlassBurst(P.x + Math.cos(P.angle) * 24, P.y + Math.sin(P.angle) * 24, P.angle);
  H.volley(5, 30, '#bae6fd', 'jsglass', 0.7, 820, { hitsLeft: 3, homing: 4, r: 7, life: 1.2 }); P.jsOut = game.t;
}

// ---------------------------------------------------------------- efectos
function jsHitFx(hits, a, big, rush) {
  for (const e of hits) {
    rfx({ k: 'jsimp', x: e.x - Math.cos(a) * e.r * 0.4 + (rush ? rand(-8, 8) : 0), y: e.y - Math.sin(a) * e.r * 0.4 + (rush ? rand(-8, 8) : 0), a, s: e.r * (big ? 1.8 : rush ? 0.8 : 1.1), life: big ? 0.35 : 0.22 });
    const n = big ? 6 : rush ? 1 : 3; for (let i = 0; i < n; i++) { const t = a + rand(-0.9, 0.9), v = rand(120, big ? 380 : 260); rfx({ k: 'jsgem', x: e.x, y: e.y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, drag: 0.04, life: rand(0.3, 0.5), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(2.5, big ? 5 : 3.5) }); }
    if (!rush) rkGlow(e.x, e.y, big ? 60 : 30, 0.12, JS_P);
  }
  if (hits.length && !rush) game.shake = Math.max(game.shake, big ? 8 : 2.5);
}
function jsFixFx(P0, Q) { rfx({ k: 'jsfix', o: P0, q: Q, x: Q.x, y: Q.y, life: 0.7 }); for (let i = 0; i < 8; i++) rfx({ k: 'jsgem', x: Q.x + rand(-18, 18), y: Q.y + rand(-18, 18), vx: rand(-20, 20), vy: -rand(30, 70), drag: 0.3, life: rand(0.5, 0.8), rot: Math.random() * TAU, vr: rand(-6, 6), s: rand(2.5, 4), heal: 1 }); }
function jsGlassBurst(x, y, a) { for (let i = 0; i < 8; i++) { const t = a + rand(-0.7, 0.7), v = rand(150, 320); rfx({ k: 'jsgem', x, y, vx: Math.cos(t) * v, vy: Math.sin(t) * v, drag: 0.02, life: 0.3, rot: Math.random() * TAU, vr: rand(-20, 20), s: rand(2, 3.5), glass: 1 }); } rkGlow(x, y, 30, 0.12, JS_C); }
function jsRestoreFx(Q, rocked, R) {
  rfx({ k: 'jswave', x: Q.x, y: Q.y, R, life: 0.7 }); rkGlow(Q.x, Q.y, 160, 0.4, JS_P);
  rfx({ k: 'jstxt', x: Q.x, y: Q.y - 80, txt: '¡CRAZY DIAMOND!', s: 1.25, life: 1.4 });
  for (const e of rocked) {
    for (let i = 0; i < 7; i++) { const t = Math.random() * TAU, d = rand(60, 120); const o = rfx({ k: 'jsdeb', x: e.x + Math.cos(t) * d, y: e.y + Math.sin(t) * d, tx: e.x, ty: e.y, x0: e.x + Math.cos(t) * d, y0: e.y + Math.sin(t) * d, life: 0.45, rot: Math.random() * TAU, s: rand(3, 6), e }); o.t = -rand(0, 0.2); }   // los cascotes vuelven a su sitio... encima del mob
    const o = rfx({ k: 'jsrock', e, x: e.x, y: e.y, life: 2.6, seed: Math.random() * 9, r: e.r }); o.t = -0.35;
  }
}

function drawJosukeGround(cx, cy) {
  const g = ctx;
  for (const o of RFX) {   // ondas por el suelo y rocas (debajo de los personajes, encima de los mobs no: las rocas van en el aire)
    if (o.t < 0 || o.k !== 'jswave') continue;
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy, R = o.R * rkOut(f);
    g.save(); g.globalCompositeOperation = 'lighter'; if (!efOnda(g, x, y, R, Math.min(0.94, f), '#ff8fce', (1 - f) * 0.95, OPT.fx === 'bajo')) { g.globalAlpha = (1 - f) * 0.9; g.strokeStyle = `rgb(${JS_L})`; g.lineWidth = 3; efCirc(g, x, y, R); }
    g.fillStyle = `rgb(${JS_W})`; for (let i = 0; i < 16; i++) { const t = i * TAU / 16 + f; g.globalAlpha = (1 - f); jsDiamond(g, x + Math.cos(t) * R, y + Math.sin(t) * R, 3.5, t); }
    g.restore();
  }
}
function jsDiamond(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0); g.beginPath(); g.moveTo(0, -s * 1.3); g.lineTo(s * 0.8, 0); g.lineTo(0, s * 1.3); g.lineTo(-s * 0.8, 0); g.closePath(); g.fill(); g.restore(); }
function jsHeart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.3, y, x - s * 0.7, y - s * 1.1, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.3, y, x, y + s * 0.9); g.fill(); }
// Crazy Diamond visto desde arriba (mira a +x tras girar): cabeza con casco y tubos, hombreras con corazones, brazos con guanteletes
function drawCrazyDiamond(x, y, a, al, sc, sw, rush, punch, ult) {
  const g = ctx, r = 15, t = game.t;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.45; g.drawImage(rkGlowSpr(JS_P), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2); g.globalCompositeOperation = 'source-over';
  g.globalAlpha = al * 0.88;
  if (rush) {   // muchísimos puños a la vez (imágenes que se repiten)
    const n = OPT.fx === 'bajo' ? 8 : 15;   // cada puño sale disparado, deja su estela y estalla en la punta
    for (let i = 0; i < n; i++) {
      const v = t * 6.4 + i / n * 3.7, c = Math.floor(v), q = v - c, k = c * 17 + i * 5, s2 = (srnd(k, 3101) - 0.5) * 2, far = 44 + srnd(k, 3102) * 40, e = rkOut(Math.min(1, q * 1.6)), d = 10 + (far - 10) * e, a2 = s2 * 0.62, hx = Math.cos(a2) * d, hy = Math.sin(a2) * d + s2 * 4, o = q < 0.62 ? Math.min(1, q * 7) : 1 - (q - 0.62) / 0.38;
      g.globalAlpha = al * o * 0.42; g.fillStyle = i % 2 ? '#e6a8f0' : '#a9b8ff'; g.beginPath(); g.moveTo(4, s2 * 7); g.quadraticCurveTo(hx * 0.5 - hy * 0.1, hy * 0.5 - 5 - 2 * o, hx, hy - 6.5); g.lineTo(hx, hy + 6.5); g.quadraticCurveTo(hx * 0.5 + hy * 0.1, hy * 0.5 + 5 + 2 * o, 4, s2 * 7); g.fill();
      g.globalAlpha = al * o; g.save(); g.translate(hx, hy); g.rotate(a2 * 0.7); g.scale(1.22, 1.22); jsFist(g, 0, 0); g.restore();
      if (q > 0.42 && q < 0.85) { const w = (q - 0.42) / 0.43, X = hx + Math.cos(a2) * 15, Y = hy + Math.sin(a2) * 15, z = 9 + 15 * w; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (1 - w); g.drawImage(rkGlowSpr(JS_P), X - z * 1.3, Y - z * 1.3, z * 2.6, z * 2.6); g.fillStyle = '#fff'; g.beginPath(); for (let m = 0; m < 10; m++) { const b = m * TAU / 10 + k, R = m % 2 ? z * 0.25 : z * (0.7 + 0.4 * srnd(k + m, 3103)); g.lineTo(X + Math.cos(b) * R, Y + Math.sin(b) * R); } g.closePath(); g.fill(); g.restore(); }
    }
    g.globalAlpha = al * 0.88;
  } else {
    for (const s of [-1, 1]) { const ext = s === sw ? punch * 22 : 0, hx = 9 + ext, hy = s * r * (0.8 - punch * 0.3 * (s === sw)); g.strokeStyle = '#2b3a67'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-2, s * r * 0.95); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = '#d58ae0'; g.lineWidth = 4.5; g.stroke(); jsFist(g, hx + 3, hy); }
    if (ult) for (const s of [-1, 1]) jsFist(g, 4, s * r * 1.7);
  }
  ayCrazy(r);   // cuerpo, casco y hombreras (143-aliados.js)
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; for (const s of [-1, 1]) { g.drawImage(rkGlowSpr(JS_C), r * 0.6 - 5, s * r * 0.3 - 5, 10, 10); }
  g.restore();
}
function jsFist(g, x, y) { const T = efHoja('fx-puno', '#5a78d8', 208, 208); if (T) { const s = 9.5; g.save(); g.translate(x, y); g.fillStyle = 'rgba(10,14,34,.35)'; g.beginPath(); g.arc(-0.6, 1.6, s * 0.72, 0, TAU); g.fill(); g.drawImage(T, -s, -s, s * 2, s * 2); g.fillStyle = '#f9a8d4'; jsHeart(g, -1.5, 0, 2); g.restore(); return; }
  g.beginPath(); g.arc(x, y, 4.6, 0, TAU); g.fillStyle = '#2b3a67'; g.fill(); g.strokeStyle = '#0f172a'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#f9a8d4'; jsHeart(g, x + 0.5, y, 1.8); }
function jsFistSlash(s, x, y, f, R, fl) {   // estela del puñetazo del stand: línea de velocidad rosa y destello en la punta
  const g = ctx, L = R * 0.95, p = rkOut(Math.min(1, f * 4));
  g.translate(x, y); g.rotate(s.ang); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const x1 = 16 + (L - 16) * p, y1 = 2 * fl, W = 7 * (1 - f) + 1.5;   // aire que empuja el puño: huso que nace fino y revienta en la punta
  for (const [w, a2, c] of [[2.1, 0.3, JS_P], [1, 0.75, JS_L], [0.4, 1, JS_W]]) { g.globalAlpha = (1 - f) * a2; g.fillStyle = `rgb(${c})`; const x0 = 14 + (x1 - 14) * f * 0.85; g.beginPath(); g.moveTo(x0, 6 * fl); g.quadraticCurveTo((x0 + x1) / 2, y1 - W * w * 0.7, x1, y1 - W * w); g.quadraticCurveTo(x1 + W * w * 1.5, y1, x1, y1 + W * w); g.quadraticCurveTo((x0 + x1) / 2, y1 + W * w * 0.7, x0, 6 * fl); g.fill(); }
  if (f > 0.2) { const q = (f - 0.2) / 0.8; g.globalAlpha = 1 - q; g.fillStyle = '#fff'; gmTwinkle(g, L, 2 * fl, 4 + (1 - q) * 6); }
  return true;
}
let jsVid = 0; function jsVidrio(v) {   // tres trozos distintos de vidrio grueso: canto oscuro, facetas y un destello
  return efEstHoja('jsvidrio' + v, 128, (q, H) => {
    const F = [[[0.92, 0.02], [0.1, 0.52], [-0.62, 0.34], [-0.78, -0.2], [-0.12, -0.5]], [[0.86, -0.12], [0.34, 0.5], [-0.5, 0.56], [-0.84, 0.04], [-0.2, -0.56]], [[0.94, 0.08], [-0.06, 0.4], [-0.86, 0.22], [-0.44, -0.46], [0.36, -0.42]]][v], P = F.map(([x, y]) => [x * H * 0.86, y * H * 0.86]), n = P.length, C = [-H * 0.06, -H * 0.03];
    const T = (L, c) => { q.fillStyle = c; q.beginPath(); for (const p of L) q.lineTo(p[0], p[1]); q.closePath(); q.fill(); }; q.lineJoin = 'round'; q.shadowColor = 'rgba(244,114,182,.9)'; q.shadowBlur = H * 0.16; T(P, '#0e4a78'); q.shadowBlur = 0; q.strokeStyle = '#0b2f55'; q.lineWidth = H * 0.11; q.stroke();
    const K = ['#7fd0ff', '#d9f4ff', '#a8e2ff', '#4fa9ea', '#f7c6e6']; for (let k = 0; k < n; k++) T([P[k], P[(k + 1) % n], C], K[(k + v) % 5]); const I = P.map(p => [C[0] + (p[0] - C[0]) * 0.52, C[1] + (p[1] - C[1]) * 0.52]); q.globalAlpha = 0.85; T(I, '#eafaff'); q.globalAlpha = 1; T([I[0], I[1], C], '#bfeaff'); T([I[3], I[4], C], '#ffffff');
    q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = H * 0.035; q.beginPath(); for (let k = 0; k < n; k++) { q.moveTo(P[k][0], P[k][1]); q.lineTo(I[k][0], I[k][1]); } q.stroke(); q.beginPath(); q.moveTo(P[4][0], P[4][1]); q.lineTo(P[0][0], P[0][1]); q.stroke(); });
}
function drawJsGlass(b, x, y, a) {   // trozo de cristal que vuelve a su sitio: esquirlas que lo persiguen y encajan en él, unidas por la luz rosa de Crazy Diamond
  const g = ctx, s = b.r * 1.9, t = game.t, low = OPT.fx === 'bajo', v = b._jv === undefined ? (b._jv = jsVid++ % 3) : b._jv, ca = Math.cos(a), sa = Math.sin(a), ab = Math.min(1, (b.t || 0.2) * 9), L = 62 * ab;
  g.save(); g.lineCap = 'round'; g.globalAlpha = 0.75; g.fillStyle = `rgb(${JS_P})`; efPuaR(g, x - ca * L, y - sa * L, x, y, s * 0.62); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.fillStyle = `rgb(${JS_L})`; efPuaR(g, x - ca * L * 0.7, y - sa * L * 0.7, x, y, s * 0.28); g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(JS_C), x - s * 2, y - s * 2, s * 4, s * 4); g.globalCompositeOperation = 'source-over';
  for (let i = 0, n = low ? 2 : 5; i < n; i++) { const u = (t * 2.6 + i / n + v * 0.17) % 1, d = L * (1 - u) + 4, w = (i % 2 ? 1 : -1) * 15 * (1 - u) * (0.6 + 0.4 * srnd(i, 3321 + v)), z = s * (0.26 + 0.16 * srnd(i, 3322 + v)), px = x - ca * d - sa * w, py = y - sa * d + ca * w; g.save(); g.globalAlpha = Math.min(1, u * 4) * ab; g.translate(px, py); g.rotate(t * (5 + i) + i * 2); g.drawImage(jsVidrio((v + i) % 3), -z * 1.25, -z * 1.25, z * 2.5, z * 2.5); g.restore(); }
  g.globalAlpha = 1; g.translate(x, y); g.rotate(a + Math.sin(t * 9 + v * 2) * 0.35); g.drawImage(jsVidrio(v), -s * 1.16, -s * 1.16, s * 2.32, s * 2.32);
  const b1 = Math.max(0, Math.sin(t * 8 + v * 2.1)); if (b1 > 0.5) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (b1 - 0.5) * 2; g.fillStyle = '#fff'; gmTwinkle(g, s * 0.5, -s * 0.2, s * 0.7); } g.restore();
}
function drawJosukeAir(cx, cy) {
  const g = ctx;
  for (const Q of players) {   // Crazy Diamond, encima de los personajes y a un lado de Josuke
    if (Q.c.id !== 'josuke' || Q.dead) continue;
    const since = game.t - (Q.jsOut || -9), want = Q.dora > 0 ? 1 : clamp(1 - (since - 0.7) / 0.35, 0, 1), al = Q._jsA = (Q._jsA || 0) * 0.7 + want * 0.3;   // aparece y se va con suavidad
    if (al <= 0.01) continue;
    const ult = game.t - (Q.jsUlt || -9) < 1.2, rush = Q.dora > 0, pp = game.t - (Q.jsPunchT || -9), fw = rush ? 18 : pp < 0.2 ? 14 * Math.sin(pp / 0.2 * Math.PI) : 0;
    const a = Q.angle, sx = Q.x - cx + Math.cos(a) * (rush ? 10 : 2) + Math.cos(a + Math.PI / 2) * (rush || ult ? 0 : 22) + Math.cos(a) * fw, sy = Q.y - cy + Math.sin(a) * (rush ? 10 : 2) + Math.sin(a + Math.PI / 2) * (rush || ult ? 0 : 22) + Math.sin(a) * fw;
    drawCrazyDiamond(sx, sy, a, al * (ult ? 1 : 0.92), ult ? 1.45 : 1.2, Q.swing || 1, rush, pp < 0.18 ? 1 - pp / 0.18 : 0, ult);
  }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 106 || o.k.charCodeAt(1) !== 115 || o.k === 'jswave') continue;   // solo las 'js…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'jsimp') {   // golpe: estrella rosa con rayos
      const al = 1 - f, R = o.s * (0.6 + rkOut(f) * 0.8); g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al * 0.7; g.drawImage(rkGlowSpr(JS_P), -R * 1.4, -R * 1.4, R * 2.8, R * 2.8);
      g.globalAlpha = al; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const t = i * TAU / 8, rr = i % 2 ? R * 0.35 : R; g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } g.closePath(); g.fill();
      g.restore();
    } else if (o.k === 'jsgem') {   // chispas de diamante (rosas; azules si son cristal; con brillo verde si curan)
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f); g.fillStyle = o.glass ? `rgb(${JS_C})` : o.heal ? 'rgb(187,247,208)' : `rgb(${JS_L})`; jsDiamond(g, x, y, o.s * (1 - f * 0.4), o.rot); g.fillStyle = '#fff'; jsDiamond(g, x, y, o.s * 0.4, o.rot); g.restore();
    } else if (o.k === 'jsfix') {   // Crazy Diamond arregla a un compañero: hilo de luz y corazón
      const P0 = o.o, Q = o.q; if (!P0 || !Q) continue; const px = P0.x - cx, py = P0.y - cy, qx = Q.x - cx, qy = Q.y - cy, al = Math.sin(f * Math.PI);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.6; g.strokeStyle = `rgb(${JS_L})`; g.lineWidth = 3; efHilo(g, px, py, qx, qy, 4);
      g.globalAlpha = al; g.drawImage(rkGlowSpr(JS_P), qx - 30, qy - 30, 60, 60); g.fillStyle = '#fbcfe8'; jsHeart(g, qx, qy - 30 - f * 12, 6 + al * 3); g.restore();
    } else if (o.k === 'jsdeb') {   // cascote que vuela de vuelta y se pega al mob
      const p = rkOut(f), e = o.e, tx = e && !e.dead ? e.x : o.tx, ty = e && !e.dead ? e.y : o.ty, px = o.x0 + (tx - o.x0) * p - cx, py = o.y0 + (ty - o.y0) * p - cy;
      { const q = o.s * 2.4; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(cdSoft(JS_L), px - q, py - q, q * 2, q * 2); g.restore(); } if (efPiedra(g, px, py, o.s * 1.3, o.s * 5 + o.rot, o.rot + f * 6, 1)) continue;
      g.save(); g.translate(px, py); g.rotate(o.rot + f * 6); g.fillStyle = '#78716c'; g.strokeStyle = '#3f3f46'; g.lineWidth = 1; g.beginPath(); g.moveTo(-o.s, -o.s * 0.6); g.lineTo(o.s, -o.s * 0.8); g.lineTo(o.s * 0.7, o.s * 0.8); g.lineTo(-o.s * 0.8, o.s * 0.5); g.closePath(); g.fill(); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.strokeStyle = `rgb(${JS_L})`; g.stroke(); g.restore();
    } else if (o.k === 'jsrock') {   // el mob encajado en roca: se forma, aguanta y se desmorona
      const e = o.e; if (!e) continue; const ex = (e.dead ? o.x : e.x) - cx, ey = (e.dead ? o.y : e.y) - cy; if (!e.dead) { o.x = e.x; o.y = e.y; }
      const R = o.r * 1.45, form = Math.min(1, f / 0.06), crumble = f > 0.88 ? (f - 0.88) / 0.12 : 0;
      g.save(); g.translate(ex, ey); g.globalAlpha = (1 - crumble); g.scale(0.6 + form * 0.4, 0.6 + form * 0.4);
      if (artGet('fx-trozos')) {   // caparazón de cantos: siete alrededor y uno grande encima; al romperse se abren
        const sd = Math.round(o.seed * 40), op = crumble * R * 0.7 + (1 - form) * R * 1.4; for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + o.seed, d = R * 0.62 + op; efPiedra(g, Math.cos(a) * d, Math.sin(a) * d, R * (0.42 + 0.12 * srnd(sd + i, 3041)), sd + i, a * 2, 1 - crumble); }
        efPiedra(g, op * 0.4, -op * 0.5, R * 0.66, sd + 8, o.seed, 1 - crumble); if (f < 0.14) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f / 0.14; const q = R * 1.7; g.drawImage(cdSoft(JS_L), -q, -q, q * 2, q * 2); }
        g.restore(); if (crumble > 0 && !o.cr) { o.cr = 1; if (typeof hkRocks === 'function') hkRocks(o.x, o.y, 6, 140); } continue;
      }
      g.beginPath(); for (let i = 0; i < 9; i++) { const t = i * TAU / 9, rr = R * (0.82 + 0.18 * Math.sin(o.seed * 3 + i * 2.7)); g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } g.closePath();
      const gr = g.createLinearGradient(-R, -R, R, R); gr.addColorStop(0, '#a8a29e'); gr.addColorStop(1, '#57534e'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#292524'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(41,37,36,.8)'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const t = o.seed + i * 2.1; g.beginPath(); g.moveTo(Math.cos(t) * R * 0.2, Math.sin(t) * R * 0.2); g.lineTo(Math.cos(t + 0.3) * R * 0.6, Math.sin(t + 0.3) * R * 0.6); g.lineTo(Math.cos(t) * R * 0.85, Math.sin(t) * R * 0.85); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * R * 0.25, -R * 0.1, 2, 0, TAU); g.fill(); }   // la cara del mob asomando en la piedra
      if (form < 1 || f < 0.12) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f / 0.12; g.strokeStyle = `rgb(${JS_L})`; g.lineWidth = 3; g.stroke(); }
      g.restore();
      if (crumble > 0 && !o.cr) { o.cr = 1; if (typeof hkRocks === 'function') hkRocks(o.x, o.y, 6, 140); }
    } else if (o.k === 'jstxt') {
      const sc = (f < 0.15 ? rkBack(f / 0.15) : 1) * o.s, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      g.save(); g.translate(x, y - f * 12); g.scale(sc, sc); g.rotate(-0.08); g.globalAlpha = al; g.font = 'italic 900 16px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 6; g.strokeStyle = '#1e1b4b'; g.strokeText(o.txt, 0, 0); g.lineWidth = 2; g.strokeStyle = '#f472b6'; g.strokeText(o.txt, 0, 0); g.fillStyle = '#fdf2f8'; g.fillText(o.txt, 0, 0); g.restore();
    }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha: tupé enorme, uniforme azul oscuro con chapas de corazón y paz
HEROES.josuke = { head: '#e8b48f', suit: '#2c3d82', line: '#0f1533', fist: '#e8b48f',
  back(g) { const r = g.r; hell(-r * 0.4, 0, r * 0.55, r * 1.0, 0, '#18224b', '#0f1533', 1.5); },   // espalda del uniforme
  weapon(g) {
    const r = g.r, b = g.rc * 3;
    for (const s of [-1, 1]) hhand(8 + (s === (g.swing || 1) ? b : 0), s * r * 0.8, '#e8b48f', '#8a5a3c', 4.2);
    ctx.beginPath(); ctx.arc(0, 0, r * 1.05, -0.9, 0.9); ctx.strokeStyle = '#0f1533'; ctx.lineWidth = 4; ctx.stroke();   // cuello alto del uniforme
    ctx.fillStyle = '#facc15'; jsHeart(ctx, r * 0.55, -r * 0.92, 2.6);   // chapa de corazón
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r * 0.55, r * 0.92, 2.6, 0, TAU); ctx.moveTo(r * 0.55, r * 0.92 - 2.6); ctx.lineTo(r * 0.55, r * 0.92 + 2.6); ctx.moveTo(r * 0.55, r * 0.92); ctx.lineTo(r * 0.55 - 1.8, r * 0.92 + 1.8); ctx.moveTo(r * 0.55, r * 0.92); ctx.lineTo(r * 0.55 + 1.8, r * 0.92 + 1.8); ctx.stroke();   // chapa de la paz
  },
  top(g) {   // tupé: pelo oscuro por detrás y un tupé enorme que sobresale por delante
    const r = g.r;
    hair(r, '#1c1410', 0.75, '#000');
    ctx.save(); ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.75); ctx.bezierCurveTo(r * 0.7, -r * 0.95, r * 1.65, -r * 0.55, r * 1.6, 0); ctx.bezierCurveTo(r * 1.65, r * 0.55, r * 0.7, r * 0.95, -r * 0.2, r * 0.75); ctx.closePath();
    const gr = ctx.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#3b2a20'); gr.addColorStop(0.5, '#1c1410'); gr.addColorStop(1, '#0a0705'); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.1; for (const k of [-0.45, -0.15, 0.15, 0.45]) { ctx.beginPath(); ctx.moveTo(0, k * r * 1.3); ctx.quadraticCurveTo(r * 0.9, k * r * 1.1, r * 1.45, k * r * 0.5); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(r * 0.7, -r * 0.4, r * 0.5, r * 0.14, -0.15, 0, TAU); ctx.fill(); ctx.restore();
  },
  face() {} };   // la cara queda debajo del tupé
