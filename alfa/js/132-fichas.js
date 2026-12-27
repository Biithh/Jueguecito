'use strict';
// =============================================================== Fichas rehechas: pelo por mechones, capas con pliegues y caras con expresión
// Solo aspecto (HEROES). Se carga al final para sustituir a las fichas planas de 14-aspecto.js. Unidades: r = radio del personaje.
// El pelo se dibuja como UNA silueta (contorno común) con dos tonos y brillos; los mechones de atrás se mueven con V.cl (131-vida.js).
// Prefijo: fn

const FN_P = {};   // caminos ya calculados (Path2D) de cada peinado
const fnPt = (deg, rad) => [Math.cos(deg * Math.PI / 180) * rad, Math.sin(deg * Math.PI / 180) * rad];
// mechón: [ángulo base, radio base, ángulo punta, radio punta, ancho, curva]
function fnLock(p, k) {
  const [a0, r0, a1, r1, w, cv] = k, b = fnPt(a0, r0), t = fnPt(a1, r1), dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, h = w / 2, c = (cv || 0) * L, mx = (b[0] + t[0]) / 2 + nx * c, my = (b[1] + t[1]) / 2 + ny * c;
  p.moveTo(b[0] + nx * h, b[1] + ny * h); p.quadraticCurveTo(mx + nx * h * 0.85, my + ny * h * 0.85, t[0], t[1]); p.quadraticCurveTo(mx - nx * h * 0.85, my - ny * h * 0.85, b[0] - nx * h, b[1] - ny * h); p.closePath();
  return [b, [mx, my], t];
}
function fnHairBuild(key, S) {
  if (FN_P[key]) return FN_P[key];
  const o = { back: new Path2D(), front: new Path2D(), seamB: new Path2D(), seamF: new Path2D(), in: new Path2D(), hi: new Path2D(), cb: [], cf: [], me: [] };
  const seam = (p, q, f0, f1, off) => { const at = f => { const u = 1 - f; return [u * u * q[0][0] + 2 * u * f * q[1][0] + f * f * q[2][0], u * u * q[0][1] + 2 * u * f * q[1][1] + f * f * q[2][1]]; }, a = at(f0), m = at((f0 + f1) / 2), b = at(f1); p.moveTo(a[0], a[1] + off); p.quadraticCurveTo(m[0] + off, m[1] + off, b[0], b[1]); };
  for (const k of S.back || []) o.cb.push(fnCaras(k)), seam(o.seamB, fnLock(o.back, k), 0.15, 0.8, 0.03);
  if (S.cap !== 0) { const c = S.cap || [-0.1, 0.94, 58]; const a = c[2] * Math.PI / 180; o.front.arc(c[0], 0, c[1], a, TAU - a); o.front.closePath(); }
  for (const k of S.front || []) o.cf.push(fnCaras(k)), seam(o.seamF, fnLock(o.front, k), 0.1, 0.75, 0.02);
  const wedge = (p, a0, r0, a1, r1, w) => { const a = fnPt(a0, r0), b = fnPt(a1, r1), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w, m = fnPt((a0 + a1) / 2 - 7, (r0 + r1) / 2); p.moveTo(a[0], a[1]); p.quadraticCurveTo(m[0] + nx, m[1] + ny, b[0], b[1]); p.quadraticCurveTo(m[0] - nx, m[1] - ny, a[0], a[1]); p.closePath(); };
  if (S.back && S.cap !== 0) for (let i = 0; i < S.back.length - 1; i++) { const a = (S.back[i][0] + S.back[i + 1][0]) / 2; wedge(o.in, a - 8 * (i % 2 ? 1 : -1), i % 2 ? 0.34 : 0.48, a, 0.98, 0.055); }   // surcos entre mechones
  for (const [a0, r0, a1, r1] of S.hi || [[200, 0.36, 208, 0.92], [224, 0.3, 230, 0.95], [178, 0.5, 183, 0.88]]) wedge(o.hi, a0, r0, a1, r1, 0.07);
  if (S.cap !== 0) {   // mechas finas: salen del remolino de la coronilla y se peinan hacia fuera, cada una con su curva
    let z = 0; for (const h of key) z = (z * 31 + h.charCodeAt(0)) % 997; const c = S.cap || [-0.1, 0.94, 58], ox = c[0] - 0.12 - 0.2 * srnd(z, 823), oy = (srnd(z, 825) - 0.5) * 0.5, N = 19 + z % 7, gi = z % 2 ? 1 : -1;
    for (let i = 0; i < N; i++) { const a = (i + 0.7 * (srnd(i + z, 811) - 0.5)) / N * TAU, r0 = 0.05 + 0.34 * srnd(i + z, 813), L = (0.42 + 0.3 * srnd(i + z, 815)) * (Math.cos(a) > 0 ? 1.25 : 1), cv = gi * (0.18 + 0.2 * srnd(i + z, 817)), b = [ox + Math.cos(a) * r0, oy + Math.sin(a) * r0], q = a + cv, t = [ox + Math.cos(q) * (r0 + L), oy + Math.sin(q) * (r0 + L)], m = [ox + Math.cos(a + cv * 0.2) * (r0 + L * 0.55), oy + Math.sin(a + cv * 0.2) * (r0 + L * 0.55)], w = 0.045 + 0.05 * srnd(i + z, 819), nx = -Math.sin(a) * w, ny = Math.cos(a) * w, p = new Path2D(); p.moveTo(b[0], b[1]); p.quadraticCurveTo(m[0] + nx, m[1] + ny, t[0], t[1]); p.quadraticCurveTo(m[0] - nx, m[1] - ny, b[0], b[1]); p.closePath(); o.me.push([p, Math.cos(a), Math.sin(a), srnd(i, 821)]); }
  }
  return FN_P[key] = o;
}
// las dos caras de un mechón (a un lado y a otro de su raya) y hacia dónde mira cada una
function fnCaras(k) {
  const [a0, r0, a1, r1, w, cv] = k, b = fnPt(a0, r0), t = fnPt(a1, r1), dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, h = w / 2, c = (cv || 0) * L, mx = (b[0] + t[0]) / 2 + nx * c, my = (b[1] + t[1]) / 2 + ny * c, r = [nx, ny];
  for (const s of [1, -1]) { const p = new Path2D(); p.moveTo(b[0] + nx * h * s, b[1] + ny * h * s); p.quadraticCurveTo(mx + nx * h * 0.85 * s, my + ny * h * 0.85 * s, t[0], t[1]); p.quadraticCurveTo(mx + nx * h * 0.12, my + ny * h * 0.12, b[0] + nx * h * 0.1, b[1] + ny * h * 0.1); p.closePath(); r.push(p); }
  return r;
}
// peinado liso de las fichas sencillas (`hair`, 14-aspecto.js): las mismas mechas, sobre su casquete
let FN_ANG = 0;   // hacia dónde mira la ficha que se está pintando (drawHero)
function fnPeina(r, col, open) {
  if (OPT.fx === 'bajo' || col[0] !== '#' || col.length !== 7) return;
  const o = fnHairBuild('h' + col + open, { cap: [-0.1, 0.98, open * 180 / Math.PI] }), [lx, ly] = fqLuz({ a: FN_ANG }), k = 'h' + col; let T = FN_TONO.get(k);
  if (!T) FN_TONO.set(k, T = [gzMix(col, '#000000', 0.5), gzMix(col, '#000000', 0.26), col, gzMix(col, '#dfe6ff', 0.1), gzMix(col, '#dfe6ff', 0.22), gzMix(col, '#dfe6ff', 0.38)]);
  ctx.save(); ctx.scale(r, r); ctx.clip(o.front); for (const [p, c, s, q] of o.me) { const li = c * lx + s * ly + (q - 0.5) * 0.9; ctx.fillStyle = T[li > 0.62 ? 5 : li > 0.15 ? 4 : li > -0.3 ? 3 : li > -0.7 ? 1 : 0]; ctx.fill(p); } ctx.restore();
}
const FN_TONO = new Map();   // seis tonos por peinado, de la sombra al brillo
function fnTonos(C) { const k = C[0] + C[1] + C[2]; let T = FN_TONO.get(k); if (!T) { if (FN_TONO.size > 200) FN_TONO.clear(); const ok = C.every(c => c.length === 7 && c[0] === '#'); FN_TONO.set(k, T = ok ? [gzMix(C[0], C[1], 0.85), gzMix(C[0], C[1], 0.45), C[0], gzMix(C[0], C[2], 0.2), gzMix(C[0], C[2], 0.42), gzMix(C[0], C[2], 0.7)] : [C[1], C[1], C[0], C[0], C[2], C[2]]); } return T; }
// C = [color, sombra, brillo, contorno]. Todo el pelo es una sola masa: primero el contorno, luego los rellenos y al final los mechones por dentro
function fnHair(g, key, S, C) {
  const r = g.r, V = g.V || VD_0, o = fnHairBuild(key, S), rot = (V.cl || 0) * 0.32 + Math.sin(g.t * 2.1) * 0.018 + Math.sin(V.ph || 0) * 0.03 * (V.m || 0), st = 1 + 0.05 * (V.run || 0), [lx, ly] = fqLuz(g), T = fnTonos(C), fino = OPT.fx !== 'bajo';
  const caras = L => { for (const [nx, ny, A, B] of L) { const d = nx * lx + ny * ly; ctx.fillStyle = T[d > 0 ? 4 : 1]; ctx.fill(A); ctx.fillStyle = T[d > 0 ? 1 : 4]; ctx.fill(B); } };   // cada mechón, con la cara que da a la luz clara y la otra en sombra
  ctx.save(); ctx.scale(r, r); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = C[3]; ctx.lineWidth = 0.17;
  if (S.back) { ctx.save(); ctx.rotate(rot); ctx.scale(st, st); ctx.stroke(o.back); ctx.restore(); }
  ctx.stroke(o.front);
  if (S.back) { ctx.save(); ctx.rotate(rot); ctx.scale(st, st); ctx.fillStyle = C[0]; ctx.fill(o.back); caras(o.cb); ctx.save(); ctx.clip(o.back); ctx.strokeStyle = C[1]; ctx.lineWidth = 0.09; ctx.stroke(o.back); ctx.restore(); ctx.restore(); }
  ctx.fillStyle = C[0]; ctx.fill(o.front);
  ctx.save(); ctx.clip(o.front);
  { const G = ctx.createRadialGradient(lx * 0.5 - 0.15, ly * 0.5, 0.05, -0.1, 0, 1.15); G.addColorStop(0, T[3]); G.addColorStop(0.45, C[0]); G.addColorStop(1, T[0]); ctx.fillStyle = G; ctx.fillRect(-1.4, -1.4, 2.8, 2.8); }
  if (fino) for (const [p, c, s, k] of o.me) { const li = c * lx + s * ly + (k - 0.5) * 0.9; ctx.fillStyle = T[li > 0.62 ? 5 : li > 0.15 ? 4 : li > -0.3 ? 3 : li > -0.7 ? 1 : 0]; ctx.fill(p); }
  else { ctx.fillStyle = C[1]; ctx.fill(o.in); ctx.fillStyle = C[2]; ctx.fill(o.hi); }
  ctx.restore();
  if (S.cap === 0) { ctx.fillStyle = C[1]; ctx.fill(o.in); ctx.fillStyle = C[2]; ctx.fill(o.hi); }
  caras(o.cf); ctx.strokeStyle = C[1]; ctx.lineWidth = 0.035; ctx.stroke(o.front); ctx.lineCap = 'butt';
  ctx.restore();
}
// ojos: blanco, iris de color, pupila, brillo y ceja. La cara mira a +x: hacia -x está la frente.
function fnEyes(g, E) {
  const r = g.r, bl = vdBlink(g.o), fx = (E.fwd || 0.62) * r, gp = (E.gap || 0.32) * r, sz = (E.size || 1) * r;
  for (const s of [-1, 1]) {
    const y = s * gp;
    if (bl > 0.45) {
      hell(fx, y, sz * 0.19 * bl, sz * 0.15, s * (E.tilt || 0), E.white || '#ffffff', E.line || '#1c1410', 0.8);
      hell(fx + sz * 0.045, y - s * sz * 0.02, sz * 0.135 * bl, sz * 0.095, 0, E.col || '#3f2a1a'); hcirc(fx + sz * 0.05, y - s * sz * 0.02, sz * 0.05, E.pupil || '#0b0d10'); hcirc(fx - sz * 0.03, y - sz * 0.05, sz * 0.04, '#fff');
    } else { ctx.strokeStyle = E.line || '#1c1410'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(fx + sz * 0.06, y - sz * 0.14); ctx.lineTo(fx + sz * 0.06, y + sz * 0.14); ctx.stroke(); }
    if (E.brow !== null) { const b = E.angry == null ? 0.05 : E.angry; ctx.strokeStyle = E.brow || '#1c1410'; ctx.lineWidth = E.bw || 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx - sz * 0.27 + b * sz, y - s * sz * 0.15); ctx.lineTo(fx - sz * 0.27 - b * sz, y + s * sz * 0.17); ctx.stroke(); ctx.lineCap = 'butt'; }
  }
}
function fnMouth(g, w, curve, col) { const r = g.r; ctx.strokeStyle = col || '#7c2d12'; ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.89, -w * r); ctx.quadraticCurveTo(r * (0.89 + curve), 0, r * 0.89, w * r); ctx.stroke(); ctx.lineCap = 'butt'; }
// ¿qué manos está dibujando ya el gesto (16-animaciones.js) o el rayo? Esas no se repiten en la ficha
const FN_BUSY = { clap: 2, cast: 2, castp: 2, summon: 2, call: 2, charge: 2, force: 1, throw: 1, punch: 1, snap: 1, plant: 1, slam: 1, slash: -1 };
function fnBusy(pl) {
  if (!pl || !pl.c) return 0;
  if (BEAM_HANDS[pl.c.id] && (pl.breath || pl.kiCharge || (pl.windup && pl.windup.kind === 'sphere'))) return 2;
  if (pl.windup && pl.windup.kind === 'prodigio' && pl.c.id === 'elastico') return 1;   // el brazo que se infla
  if (pl.anim && FN_BUSY[pl.anim.k]) return FN_BUSY[pl.anim.k];
  if (pl.c.kind === 'melee') for (let i = slashes.length - 1; i >= 0; i--) { const s = slashes[i]; if ((s.style === 'punch' || s.style === 'stretch') && s.o === pl) return s.flip < 0 ? -1 : 1; }   // el puño que está fuera
  return 0;
}
// brazos con manga y mano; el puño del lado que pega sale disparado con el golpe
let FN_HS = null;   // tajo en curso: el arma y las manos van giradas y adelantadas, pero el brazo sigue naciendo del hombro
function fnHombro(x, y) { const h = FN_HS; if (!h) return [x, y]; const c = Math.cos(h.rot), s = Math.sin(h.rot); return [(x * c + y * s - h.av) / h.sc, (y * c - x * s) / h.sc]; }
function fnArms(g, A) {
  const r = g.r, V = g.V || VD_0, sw = V.pl ? V.tw : g.swing || 1, k = V.pl ? V.k : 0;
  for (const s of A.only ? [A.only] : [-1, 1]) {
    if (HAND_BUSY === 2 || HAND_BUSY === s) continue;
    const q = HH_V ? (s === HH_V.tm ? HH_V.mk * 0.8 : 0) : A.punch && s === sw ? k : 0, x = r * ((A.x || 0.78) + q * 1.15) - (A.gun ? g.rc * 4 : 0), y = s * r * ((A.y || 0.72) - q * 0.42), [x0, y0] = fnHombro(-r * 0.05, s * r * 0.85), mx = x0 + (x - x0) * 0.55, my = y0 + (y - y0) * 0.55;
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = r * 0.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = A.skin; ctx.lineWidth = r * 0.36; ctx.stroke(); ctx.strokeStyle = A.sleeve; ctx.lineWidth = r * 0.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.stroke();
    if (A.cuff) { ctx.strokeStyle = A.cuff; ctx.lineWidth = r * 0.42; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x0 + (x - x0) * 0.68, y0 + (y - y0) * 0.68); ctx.lineTo(x0 + (x - x0) * 0.86, y0 + (y - y0) * 0.86); ctx.stroke(); }
    ctx.lineCap = 'butt'; const R = r * (0.3 + q * 0.12); hcirc(x, y, R, A.hand || A.skin, 'rgba(0,0,0,.6)', 1.3); hcirc(x - R * 0.3, y - R * 0.35, R * 0.35, 'rgba(255,255,255,.35)');
    if (q > 0.15) { ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (const j of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(x + R * 0.35, y + j * R); ctx.lineTo(x + R * 0.8, y + j * R); ctx.stroke(); } }
  }
}
// Cinta de tela (bandanas, capuchas anudadas): sale de (x0, y0) hacia atrás, ondea, se retuerce enseñando el revés y acaba en dos puntas
function fnCinta(g, x0, y0, a, L, w, C, sd = 0) {   // C = [color, sombra, contorno]
  const low = OPT.fx === 'bajo', N = low ? 5 : 9, t = g.t * 5.2 + sd * 2.3, A = [], D = [], M = [], F = [], ca = Math.cos(a), sa = Math.sin(a);
  for (let k = 0; k <= N; k++) { const q = k / N, o = Math.sin(t - q * 4.6) * L * 0.15 * q ** 0.8 + Math.sin(t * 0.53 - q * 2.4 + 1) * L * 0.07 * q, d = L * (q - 0.05 * q * Math.sin(t * 0.5)); M.push([x0 + ca * d - sa * o, y0 + sa * d + ca * o]); F.push(Math.cos(t - q * 4.6)); }
  for (let k = 0; k <= N; k++) { const p = M[Math.max(0, k - 1)], n = M[Math.min(N, k + 1)], h = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, W = w * (0.36 + 0.2 * (k / N) + 0.1 * F[k]), nx = -(n[1] - p[1]) / h * W, ny = (n[0] - p[0]) / h * W; A.push([M[k][0] + nx, M[k][1] + ny]); D.push([M[k][0] - nx, M[k][1] - ny]); }
  const e = M[N], b = M[N - 1], muesca = [e[0] - (e[0] - b[0]) * 0.75, e[1] - (e[1] - b[1]) * 0.75], via = () => { ctx.beginPath(); for (const p of A) ctx.lineTo(p[0], p[1]); ctx.lineTo(muesca[0], muesca[1]); for (let k = N; k >= 0; k--) ctx.lineTo(D[k][0], D[k][1]); ctx.closePath(); };
  ctx.save(); ctx.lineJoin = 'round'; via(); ctx.fillStyle = C[0]; ctx.strokeStyle = C[2]; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fill();
  if (!low) { ctx.clip(); const cl = efTonos(C[0])[0]; for (let k = 0; k < N; k++) { const f = (F[k] + F[k + 1]) / 2; if (Math.abs(f) < 0.18) continue; ctx.globalAlpha = Math.min(0.85, Math.abs(f) * (f > 0 ? 0.55 : 0.9)); ctx.fillStyle = f > 0 ? cl : C[1]; ctx.beginPath(); ctx.moveTo(A[k][0], A[k][1]); ctx.lineTo(A[k + 1][0], A[k + 1][1]); ctx.lineTo(D[k + 1][0], D[k + 1][1]); ctx.lineTo(D[k][0], D[k][1]); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 0.5; ctx.strokeStyle = C[1]; ctx.lineWidth = 0.9; ctx.beginPath(); for (let k = 0; k <= N; k++) ctx.lineTo(M[k][0] * 0.62 + D[k][0] * 0.38, M[k][1] * 0.62 + D[k][1] * 0.38); ctx.stroke(); }
  ctx.restore();
}
// Coleta larga: nace en (x0, y0), se curva por (x1, y1) y acaba en punta en (x2, y2); mechas de dos caras, brillo y puntas sueltas. C = [color, sombra, brillo, contorno]
function fnCola(g, x0, y0, x1, y1, x2, y2, w, C, sd = 0) {
  const low = OPT.fx === 'bajo', N = low ? 6 : 10, mv = g.o && g.o.moving ? 1 : 0.4, L = Math.hypot(x2 - x0, y2 - y0), M = [], n = [], T = fnTonos(C), [lx, ly] = fqLuz(g);
  for (let k = 0; k <= N; k++) { const q = k / N, p = 1 - q, o = Math.sin(g.t * (2.2 + 4 * mv) + sd * 1.7 - q * 2.8) * L * 0.07 * mv * q ** 1.4; M.push([p * p * x0 + 2 * p * q * x1 + q * q * x2, p * p * y0 + 2 * p * q * y1 + q * q * y2 + o]); }
  for (let k = 0; k <= N; k++) { const a = M[Math.max(0, k - 1)], b = M[Math.min(N, k + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; n.push([-(b[1] - a[1]) / h, (b[0] - a[0]) / h]); }
  const an = q => w * (0.3 + 0.26 * Math.sin(Math.PI * Math.min(1, q * 1.3) ** 0.75)) * (1 - q ** 2.6), pt = (k, v) => [M[k][0] + n[k][0] * v * an(k / N), M[k][1] + n[k][1] * v * an(k / N)], banda = (v0, v1, fin) => { ctx.beginPath(); for (let k = 0; k <= fin; k++) ctx.lineTo(...pt(k, v0)); for (let k = fin; k >= 0; k--) ctx.lineTo(...pt(k, v1 * (1 - 0.5 * (k / fin) ** 3) + v0 * 0.5 * (k / fin) ** 3)); ctx.closePath(); };
  ctx.save(); ctx.lineJoin = 'round'; const e = M[N], s0 = n[N], pun = v => { const a = pt(N - 4, v * 0.95), b = pt(N - 2, v), k = v > 0 ? 0.3 : 0.12, q = [e[0] - (e[0] - M[N - 2][0]) * k + s0[0] * v * w * 0.2, e[1] - (e[1] - M[N - 2][1]) * k + s0[1] * v * w * 0.2]; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0] + s0[0] * v * w * 0.05, b[1] + s0[1] * v * w * 0.05, q[0], q[1]); ctx.quadraticCurveTo(...pt(N - 2, v * 0.7), ...pt(N - 3, v * 0.4)); ctx.closePath(); };   // mechón suelto a cada lado de la punta
  ctx.strokeStyle = C[3]; ctx.lineWidth = 2.6; for (const v of [-1, 1]) { pun(v); ctx.stroke(); } banda(-1, 1, N); ctx.stroke();   // contorno común, por debajo
  ctx.fillStyle = C[0]; for (const v of [-1, 1]) { pun(v); ctx.fill(); } banda(-1, 1, N); ctx.fill();
  const luz = n[3][0] * lx + n[3][1] * ly > 0 ? 1 : -1, B = low ? 3 : 6;
  for (let i = 0; i < B; i++) { const v0 = -1 + 2 * i / B, v1 = v0 + 2 / B, k = (v0 + v1) / 2 * luz; ctx.globalAlpha = 0.85; ctx.fillStyle = T[clamp(Math.round(2.4 + k * 2.4 + (i % 2 ? 0.6 : -0.6)), 0, 5)]; banda(v0, v1, N - (i % 2)); ctx.fill(); }
  if (!low) { ctx.lineCap = 'round'; ctx.globalAlpha = 0.45; ctx.strokeStyle = C[1]; ctx.lineWidth = 0.8; for (const v of [-0.62, -0.2, 0.28, 0.68]) { ctx.beginPath(); for (let k = 1; k <= N - 1; k++) ctx.lineTo(...pt(k, v * (1 - 0.35 * k / N))); ctx.stroke(); } ctx.globalAlpha = 0.8; ctx.strokeStyle = C[2]; ctx.lineWidth = 1.3; ctx.beginPath(); for (let k = 2; k <= 5; k++) ctx.lineTo(...pt(k, 0.5 * luz)); ctx.stroke(); }
  ctx.restore();
}
// capa con pliegues y borde que ondea. K = { len, w, col, dark, light, line, tip: 'liso' | 'roto', paint(L, W) }
function fnCape(g, K) {
  const r = g.r, V = g.V || VD_0, t = g.t, L = r * K.len * (1 + 0.1 * (V.run || 0)), W = r * K.w, N = 10, amp = r * (0.05 + 0.09 * (V.run || 0)), pts = [];
  for (let i = 0; i <= N; i++) { const v = -1 + 2 * i / N, wv = Math.sin(t * (2.2 + 5 * (V.run || 0)) - i * 0.95) * amp, tear = K.tip === 'roto' ? (i % 2 ? r * 0.32 : -r * 0.05) * (0.7 + 0.5 * Math.sin(i * 5.3)) : 0; pts.push([-L + wv + v * v * v * v * L * 0.34 + (v * v) * L * 0.1 + tear, v * W * 1.08 + Math.sin(t * 1.9 + i) * amp * 0.4]); }
  const path = () => { ctx.beginPath(); ctx.moveTo(r * 0.15, -r * 0.98); ctx.quadraticCurveTo(-L * 0.28, -W * 1.22, pts[0][0], pts[0][1]); for (let i = 1; i <= N; i++) { if (K.tip === 'roto') ctx.lineTo(pts[i][0], pts[i][1]); else { const a = pts[i - 1], b = pts[i]; ctx.quadraticCurveTo(a[0] - (i % 2 ? r * 0.12 : 0), (a[1] + b[1]) / 2, b[0], b[1]); } } ctx.quadraticCurveTo(-L * 0.28, W * 1.22, r * 0.15, r * 0.98); ctx.closePath(); };
  path(); ctx.lineJoin = 'round'; ctx.fillStyle = K.col; ctx.fill();
  ctx.save(); ctx.clip();
  for (let j = 0; j < 6; j++) { const v = -0.83 + j * 0.333, ph = Math.sin(t * 2.4 - j * 1.3) * r * 0.06; ctx.strokeStyle = j % 2 ? K.dark : K.light; ctx.globalAlpha = j % 2 ? 0.75 : 0.5; ctx.lineWidth = r * (j % 2 ? 0.2 : 0.12); ctx.beginPath(); ctx.moveTo(0, v * r * 0.6); ctx.quadraticCurveTo(-L * 0.55, v * W * 0.85 + ph, -L * 1.1, v * W * 1.02 + ph * 2); ctx.stroke(); }
  ctx.globalAlpha = 1; if (K.paint) K.paint(L, W);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, 0, r * 0.95, r * 1.2, 0, 0, TAU); ctx.fill();   // sombra de la cabeza sobre la tela
  ctx.restore(); path(); ctx.strokeStyle = K.line; ctx.lineWidth = 1.7; ctx.stroke();
}
function fnKatana(L, C) { const k = L / 44, T = 50 * k; ctx.drawImage(alKatana(C.id, C), -T - 3.2 * k, -T, T * 2, T * 2); }   // desde el mango, apuntando a +x: L es hasta la punta (162-alardes.js)
const FN_BLACK = ['#1c2030', '#0b0d15', '#5b6788', '#05060a'], FN_BROWN = ['#6b3f1d', '#432510', '#b07a45', '#24130a'], FN_GOLD = ['#fde047', '#d99a0b', '#fffbd1', '#7c4a03'], FN_BLOND = ['#f6cf3c', '#c78a12', '#fff3ad', '#6b4205'];

// ---------------------------------------------------------------- Goku
const FN_GOKU = { cap: [-0.12, 0.92, 62],
  back: [[95, 0.6, 104, 1.62, 0.8, 0.12], [122, 0.6, 132, 1.5, 0.75, -0.1], [150, 0.5, 158, 1.78, 0.8, 0.1], [182, 0.5, 187, 1.6, 0.8, -0.1], [208, 0.5, 214, 1.82, 0.8, 0.1], [236, 0.6, 243, 1.55, 0.75, -0.08], [262, 0.6, 261, 1.45, 0.7, 0.14]],
  front: [[62, 0.7, 52, 1.12, 0.5, -0.15], [30, 0.35, 36, 0.92, 0.46, 0.12], [2, 0.3, 12, 0.82, 0.42, 0.18], [-28, 0.35, -18, 0.86, 0.46, -0.1], [-62, 0.7, -50, 1.12, 0.5, 0.15]] };
HEROES.guerrero = { head: SKIN.claro, suit: '#f97316', line: '#6b2a07', fist: SKIN.claro, gold: true,
  back(g) { const r = g.r, sw = Math.sin(g.t * 3) * r * 0.08; for (const s of [-1, 1]) hpoly([[-r * 0.8, s * r * 0.08], [-r * 1.55, s * r * 0.3 + sw], [-r * 1.45, s * r * 0.55 + sw], [-r * 0.8, s * r * 0.3]], '#1e40af', '#0b1a4d', 1.2); },   // nudo del cinturón azul
  pad(g, s) { hell(g.r * 0.1, s * g.r * 0.9, g.r * 0.22, g.r * 0.14, 0, 'rgba(255,255,255,.22)'); },
  weapon(g) { fnArms(g, { skin: SKIN.claro, sleeve: '#f97316', cuff: '#1e40af', gun: true }); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75; const R = g.r * (0.5 + 0.08 * Math.sin(g.t * 10)); ctx.drawImage(rkGlowSpr('56,189,248'), g.r * 1.12 - R, -R, R * 2, R * 2); ctx.restore(); },
  top(g) { const gold = g.o.transform || g.o.superForm; if (gold) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55; ctx.drawImage(rkGlowSpr('250,204,21'), -g.r * 2.2, -g.r * 2.1, g.r * 4.2, g.r * 4.2); ctx.restore(); }
    fnHair(g, 'goku', FN_GOKU, gold ? FN_GOLD : FN_BLACK); },
  face(g) { const gold = g.o.transform || g.o.superForm; fnEyes(g, { col: gold ? '#0ea5a5' : '#1c1410', angry: gold ? 0.09 : 0.06, brow: gold ? '#a16207' : '#0b0d15' }); fnMouth(g, 0.16, 0.05); } };

// ---------------------------------------------------------------- Naruto: rubio, bandana de la Hoja, chándal naranja y negro
const FN_NARU = { cap: [-0.14, 0.92, 72],
  back: [[92, 0.6, 96, 1.42, 0.62, 0.1], [116, 0.6, 122, 1.52, 0.62, -0.08], [142, 0.6, 148, 1.55, 0.62, 0.08], [170, 0.6, 172, 1.58, 0.64, 0], [196, 0.6, 200, 1.55, 0.62, -0.08], [222, 0.6, 226, 1.55, 0.62, 0.08], [246, 0.6, 252, 1.5, 0.62, -0.1], [270, 0.6, 268, 1.38, 0.6, 0.1]] };
HEROES.shinobi = { head: SKIN.claro, suit: '#f97316', line: '#2a1306', fist: SKIN.claro,
  back(g) { const r = g.r; for (const s of [-1, 1]) fnCinta(g, -r * 0.8, s * r * 0.16, Math.PI - s * 0.17, r * 1.35, r * 0.27, ['#2b3b66', '#141d38', '#080c18'], s); },
  pad(g, s) { const r = g.r; hell(-r * 0.12, s * r * 1.02, r * 0.34, r * 0.17, 0, '#14161f'); },   // hombros negros
  weapon(g) { const r = g.r, b = g.rc * 4; fnArms(g, { skin: SKIN.claro, sleeve: '#f97316', cuff: '#14161f', gun: true }); for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.95 - b, s * r * 0.72); hpoly([[2, -1], [6, -3.4], [15, 0], [6, 3.4], [2, 1]], '#cbd5e1', '#1f2937', 1); hpoly([[6, -3.4], [15, 0], [6, 0]], '#f8fafc'); hcirc(-5, 0, 2.2, null, '#475569', 1.3); hrect(-3, -1, 6, 2, '#334155'); ctx.restore(); } },
  top(g) { const r = g.r; fnHair(g, 'naruto', FN_NARU, FN_BLOND);
    ctx.lineCap = 'butt'; ctx.strokeStyle = '#080c18'; ctx.lineWidth = r * 0.36; ctx.beginPath(); ctx.arc(-r * 0.52, 0, r * 0.98, -0.98, 0.98); ctx.stroke(); ctx.strokeStyle = '#1e2a4a'; ctx.lineWidth = r * 0.28; ctx.stroke();   // bandana
    ctx.strokeStyle = '#334155'; ctx.lineWidth = r * 0.27; ctx.beginPath(); ctx.arc(-r * 0.52, 0, r * 0.98, -0.52, 0.52); ctx.stroke(); ctx.strokeStyle = '#dbe3ee'; ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.arc(-r * 0.52, 0, r * 0.98, -0.49, 0.49); ctx.stroke();   // placa
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 0.9; ctx.beginPath(); for (let k = 0; k < 12; k++) { const a = k * 0.62, q = k * r * 0.011; ctx.lineTo(r * 0.46 + Math.cos(a) * q, Math.sin(a) * q); } ctx.lineTo(r * 0.52, r * 0.16); ctx.stroke(); },
  face(g) { const r = g.r; fnEyes(g, { col: '#38a3f0', fwd: 0.74, size: 0.92, brow: null }); ctx.strokeStyle = 'rgba(90,45,20,.8)'; ctx.lineWidth = 0.9; for (const s of [-1, 1]) for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(r * (0.66 + k * 0.1), s * r * (0.68 - k * 0.1)); ctx.lineTo(r * (0.7 + k * 0.1), s * r * (0.5 - k * 0.05)); ctx.stroke(); } fnMouth(g, 0.12, 0.05); } };

// ---------------------------------------------------------------- Jotaro: gorra rota que se funde con el pelo, gabardina con cadena dorada
const FN_JOTA = { cap: 0, back: [[100, 0.6, 112, 1.22, 0.6, 0.1], [126, 0.6, 138, 1.36, 0.6, -0.1], [152, 0.6, 162, 1.3, 0.62, 0.1], [180, 0.6, 184, 1.42, 0.64, 0], [208, 0.6, 206, 1.28, 0.62, -0.1], [234, 0.6, 230, 1.36, 0.6, 0.1], [260, 0.6, 252, 1.2, 0.6, -0.1]] };
HEROES.anima = { head: SKIN.claro, suit: '#2f3b7a', line: '#0b0e22', fist: SKIN.claro,
  back(g) { const r = g.r; fnCape(g, { len: 1.82, w: 1.18, col: '#2f3b7a', dark: '#1a2150', light: '#6f7fce', line: '#0b0e22' }); },
  pad(g, s) { const r = g.r; hell(-r * 0.1, s * r * 0.98, r * 0.3, r * 0.15, 0, 'rgba(148,163,230,.25)'); },
  weapon(g) { const r = g.r; fnArms(g, { skin: SKIN.claro, sleeve: '#2f3b7a', cuff: '#d6a21a', punch: true }); ctx.strokeStyle = '#5c3b06'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-r * 0.1, r * 1.0); ctx.quadraticCurveTo(r * 0.95, r * 1.05, r * 0.95, r * 0.25); ctx.stroke(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.setLineDash([3, 1.6]); ctx.stroke(); ctx.setLineDash([]); },   // cadena del cuello
  top(g) { const r = g.r; fnHair(g, 'jota', FN_JOTA, FN_BLACK);
    hcirc(-r * 0.12, 0, r * 0.84, '#35428a', '#0b0e22', 1.4);   // copa de la gorra
    ctx.strokeStyle = '#0e1228'; ctx.lineWidth = 1.1; for (const v of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(-r * 0.12, 0); ctx.quadraticCurveTo(-r * 0.5, v * r * 0.9, -r * 0.88, v * r * 1.1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(148,163,230,.4)'; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.4, r * 0.3, r * 0.13, -0.7, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.38, -r * 0.84); ctx.quadraticCurveTo(r * 1.02, -r * 0.5, r * 1.0, 0); ctx.quadraticCurveTo(r * 1.02, r * 0.5, r * 0.38, r * 0.84); ctx.quadraticCurveTo(r * 0.62, 0, r * 0.38, -r * 0.84); ctx.fillStyle = '#222b5e'; ctx.fill(); ctx.strokeStyle = '#0b0e22'; ctx.lineWidth = 1.2; ctx.stroke();   // visera
    hrect(r * 0.3, -r * 0.24, r * 0.24, r * 0.48, '#facc15', '#6b4205', 1, 2); hcirc(r * 0.42, 0, r * 0.09, '#fff3ad', '#a16207', 0.8); hcirc(r * 0.3, -r * 0.52, r * 0.12, '#facc15', '#6b4205', 1); },
  face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr('94,234,212'), r * 0.88 - 4, s * r * 0.3 - 4, 8, 8); ctx.restore(); for (const s of [-1, 1]) { hell(r * 0.9, s * r * 0.3, r * 0.07, r * 0.13, 0, '#ccfbf1', '#0f3d3a', 0.7); } } };   // la mirada bajo la visera

// ---------------------------------------------------------------- Eren: capa verde con las Alas de la Libertad, melena castaña y equipo de maniobras
const FN_EREN = { cap: [-0.1, 0.94, 60], back: [[96, 0.6, 108, 1.2, 0.6, -0.12], [126, 0.6, 142, 1.28, 0.62, 0.12], [156, 0.6, 166, 1.34, 0.64, -0.1], [186, 0.6, 190, 1.3, 0.64, 0.1], [214, 0.6, 214, 1.32, 0.62, -0.1], [244, 0.6, 236, 1.24, 0.6, 0.12]],
  front: [[64, 0.72, 40, 1.08, 0.42, -0.2], [34, 0.3, 22, 0.78, 0.34, 0.2], [-34, 0.3, -16, 0.8, 0.36, -0.2], [-64, 0.72, -40, 1.08, 0.42, 0.2]] };
function fnWings(L) {   // emblema: dos alas cruzadas, azul y blanca
  ctx.save(); ctx.translate(-L * 0.66, 0); const s0 = L * 0.02;
  for (const [s, col] of [[-1, '#f1f5f9'], [1, '#3b5fa8']]) for (let k = 0; k < 4; k++) { const a = Math.PI * (0.98 - 0) + s * (0.25 + k * 0.32); ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(s0 * 5.5 + k * s0 * 0.4, 0, s0 * 5.8, s0 * 1.75, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(15,30,20,.65)'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
HEROES.capitan = { head: SKIN.claro, suit: '#8a5a2b', line: '#2a1a0c', fist: SKIN.claro,
  back(g) { const r = g.r; for (const s of [-1, 1]) { hrect(-r * 0.95, s * r * 1.12 - r * 0.2, r * 1.15, r * 0.4, '#8f9bab', '#1f2937', 1.2, 2); hrect(-r * 0.95, s * r * 1.12 - r * 0.2, r * 1.15, r * 0.12, '#dbe3ee'); for (const k of [0.25, 0.6]) hrect(-r * 0.95 + k * r * 1.15, s * r * 1.12 - r * 0.2, r * 0.07, r * 0.4, '#475569'); }
    fnCape(g, { len: 1.87, w: 1.12, col: '#2f6b46', dark: '#1a4029', light: '#5da178', line: '#0d2416', paint: fnWings }); },
  weapon(g) { const r = g.r; for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.75, s * r * 0.75); ctx.rotate(s * 0.28 - (g.o.swinging ? s * 0.8 : 0)); ctx.scale(1, s); ctx.drawImage(alCuter(), -36, -42, 84, 84); ctx.restore(); } fnArms(g, { skin: SKIN.claro, sleeve: '#8a5a2b', cuff: '#f1f5f9', x: 0.74, y: 0.78 }); for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.75, s * r * 0.75); ctx.rotate(s * 0.28 - (g.o.swinging ? s * 0.8 : 0)); ctx.scale(1, s); ctx.beginPath(); ctx.rect(4, -12, 14, 24); ctx.clip(); ctx.drawImage(alCuter(), -36, -42, 84, 84); ctx.restore(); } },
  top(g) { fnHair(g, 'eren', FN_EREN, ['#4a2f1c', '#2a190d', '#9a6b42', '#160c05']); },
  face(g) { fnEyes(g, { col: '#2f9e78', angry: 0.11, brow: '#2a190d', bw: 1.9 }); fnMouth(g, 0.14, -0.04); } };

// ---------------------------------------------------------------- Tanjiro: haori a cuadros, pendientes hanafuda, cicatriz y katana negra
const FN_TANJ = { cap: [-0.16, 0.9, 68], back: [[96, 0.6, 106, 1.36, 0.6, 0.12], [122, 0.6, 130, 1.42, 0.6, -0.1], [148, 0.6, 156, 1.5, 0.62, 0.1], [178, 0.6, 180, 1.42, 0.64, 0], [206, 0.6, 208, 1.52, 0.62, -0.1], [234, 0.6, 234, 1.4, 0.6, 0.1], [262, 0.6, 256, 1.34, 0.6, -0.1]],
  front: [[70, 0.72, 58, 1.1, 0.4, -0.15], [40, 0.42, 44, 0.78, 0.32, 0.2], [-40, 0.42, -40, 0.8, 0.34, -0.2], [-70, 0.72, -56, 1.1, 0.4, 0.15]] };
HEROES.respiro = { head: SKIN.claro, suit: '#1f7a52', line: '#06170f', fist: SKIN.claro,
  back(g) { const r = g.r; fnCape(g, { len: 1.61, w: 1.25, col: '#2a9d6b', dark: '#1a6c49', light: '#5fd0a0', line: '#06170f', paint(L, W) { ctx.fillStyle = '#0c1a15'; const q = r * 0.42; for (let i = 0; i < 6; i++) for (let j = -3; j < 3; j++) if ((i + j) & 1) ctx.fillRect(-L - r * 0.2 + i * q, j * q, q, q); } }); },
  pad(g, s) { const r = g.r; for (const k of [0, 1]) hrect(-r * 0.36 + k * r * 0.3, s * r * 0.98 - r * 0.1 + (k ? r * 0.08 * s : -r * 0.08 * s), r * 0.24, r * 0.17, '#0c1a15'); },
  weapon(g) { const r = g.r; if (!g.o.swinging) { ctx.save(); ctx.translate(r * 0.85, r * 0.55); ctx.rotate(0.42); fnKatana(39, { id: 'tan', lomo: '#05080d', medio: '#141c28', filo: '#26364a', temple: '#4fc4f7', borde: '#04060a', guarda: '#1f2937', brillo: '#7f93ad', mango: '#5c1518', trenza: '#c9b9a0' }); ctx.restore(); } fnArms(g, { skin: SKIN.claro, sleeve: '#1f7a52', cuff: '#0c1a15' }); },
  top(g) { const r = g.r; for (const s of [-1, 1]) { const w = Math.sin(g.t * 4 + s) * 0.18 + (g.V ? g.V.cl * 0.4 : 0); ctx.save(); ctx.translate(r * 0.28, s * r * 0.98); ctx.rotate(w); hrect(-r * 0.12, s > 0 ? 0 : -r * 0.44, r * 0.26, r * 0.44, '#f8fafc', '#1c1410', 1, 1.5); hcirc(0, s * r * 0.17, r * 0.085, '#dc2626'); ctx.restore(); }   // pendientes
    fnHair(g, 'tanj', FN_TANJ, ['#6e1c26', '#3f0c14', '#c9596a', '#1d0408']); },
  face(g) { const r = g.r; fnEyes(g, { col: '#a2293a', brow: '#3f0c14', angry: 0.05 }); ctx.strokeStyle = '#a3262f'; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.42); ctx.quadraticCurveTo(r * 0.44, -r * 0.3, r * 0.36, -r * 0.16); ctx.moveTo(r * 0.3, -r * 0.3); ctx.lineTo(r * 0.5, -r * 0.34); ctx.stroke(); ctx.lineCap = 'butt'; fnMouth(g, 0.12, 0.04); } };

// ---------------------------------------------------------------- Vegeta: pelo en llama hacia atrás, pico de viuda y armadura saiyan
const FN_VEGE = { cap: 0, back: [[112, 0.45, 116, 1.45, 0.72, 0.06], [138, 0.4, 142, 1.8, 0.74, 0.05], [162, 0.35, 164, 2.05, 0.76, 0.03], [186, 0.35, 185, 2.15, 0.78, 0], [210, 0.35, 207, 2.02, 0.76, -0.03], [234, 0.45, 229, 1.74, 0.74, -0.05], [252, 0.5, 250, 1.4, 0.7, -0.06]],
  front: [[180, 0.75, 0, 0.44, 0.95, 0], [120, 0.72, 62, 0.86, 0.6, 0.1], [240, 0.72, -62, 0.86, 0.6, -0.1]], hi: [[200, 0.4, 194, 1.5], [222, 0.45, 214, 1.4], [172, 0.5, 172, 1.4]] };
HEROES.vegeta = { head: SKIN.claro, suit: '#1f3fa8', line: '#0a1540', fist: '#f8fafc',
  back(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 1.05); ctx.quadraticCurveTo(-r * 1.25, -r * 1.0, -r * 1.3, 0); ctx.quadraticCurveTo(-r * 1.25, r * 1.0, r * 0.1, r * 1.05); ctx.closePath(); ctx.fillStyle = '#eef2f7'; ctx.fill(); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.strokeStyle = '#d6a21a'; ctx.lineWidth = r * 0.13; for (const q of [0.62, 0.9]) { ctx.beginPath(); ctx.moveTo(-r * 1.12 * q, -r * 0.62); ctx.quadraticCurveTo(-r * 1.32 * q, 0, -r * 1.12 * q, r * 0.62); ctx.stroke(); } },
  pad(g, s) { const r = g.r; hell(-r * 0.12, s * r * 1.04, r * 0.52, r * 0.24, -s * 0.12, '#f5c93a', '#6b4205', 1.4); hell(-r * 0.2, s * r * 1.0, r * 0.28, r * 0.08, -s * 0.12, 'rgba(255,255,255,.55)'); },
  weapon(g) { fnArms(g, { skin: '#1f3fa8', sleeve: '#1f3fa8', cuff: '#f8fafc', hand: '#f8fafc', gun: true }); },
  top(g) { const pl = g.o.pl, ss = pl && pl.breath && pl.breath.pal === 'gold', blue = (pl && pl.ssjBlue) || (pl && pl.breath && pl.breath.pal === 'blue'); fnHair(g, 'vege', FN_VEGE, blue ? ['#38bdf8', '#0369a1', '#e0f7ff', '#0a2f4d'] : ss ? FN_GOLD : FN_BLACK); },
  face(g) { const r = g.r, pl = g.o.pl, up = pl && (pl.ssjBlue || pl.breath); fnEyes(g, { col: up ? '#0ea5e9' : '#1c1410', fwd: 0.68, angry: 0.13, bw: 2, size: 0.92 }); fnMouth(g, 0.13, -0.05); } };

// ---------------------------------------------------------------- Subaru: pelo corto peinado hacia atrás y chándal blanco, negro y naranja
const FN_SUBA = { cap: [-0.12, 0.9, 58], back: [[92, 0.7, 98, 1.16, 0.4, 0.1], [112, 0.7, 118, 1.24, 0.42, 0.1], [134, 0.7, 138, 1.3, 0.42, 0.08], [156, 0.7, 160, 1.32, 0.42, 0.05], [180, 0.7, 182, 1.35, 0.42, 0], [204, 0.7, 202, 1.32, 0.42, -0.05], [226, 0.7, 222, 1.3, 0.42, -0.08], [248, 0.7, 243, 1.24, 0.42, -0.1], [268, 0.7, 262, 1.16, 0.4, -0.1]],
  front: [[50, 0.55, 40, 0.8, 0.3, 0.2], [20, 0.42, 14, 0.64, 0.3, 0.2], [-14, 0.42, -8, 0.62, 0.3, -0.2], [-48, 0.55, -36, 0.8, 0.3, -0.2]] };
HEROES.subaru = { head: SKIN.claro, suit: '#30343f', line: '#e8701a', fist: SKIN.claro,
  back(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.85); ctx.quadraticCurveTo(-r * 1.4, -r * 0.75, -r * 1.32, 0); ctx.quadraticCurveTo(-r * 1.4, r * 0.75, -r * 0.2, r * 0.85); ctx.closePath(); ctx.fillStyle = '#e8ebf0'; ctx.fill(); ctx.strokeStyle = '#07080b'; ctx.lineWidth = 1.4; ctx.stroke(); hrect(-r * 1.3, -r * 0.1, r * 0.5, r * 0.2, '#f97316'); },   // cuello del chándal
  pad(g, s) { const r = g.r; ctx.strokeStyle = '#f97316'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(-r * 0.46, s * r * 1.0); ctx.lineTo(r * 0.24, s * r * 1.02); ctx.stroke(); ctx.strokeStyle = '#e8ebf0'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(-r * 0.4, s * r * 1.14); ctx.lineTo(r * 0.18, s * r * 1.15); ctx.stroke(); },
  weapon(g) { fnArms(g, { skin: SKIN.claro, sleeve: '#3a3f4c', cuff: '#f97316', punch: true }); },
  top(g) { fnHair(g, 'suba', FN_SUBA, ['#2b3040', '#141722', '#7d8aac', '#07080b']); },
  face(g) { fnEyes(g, { col: '#5b4630', size: 0.95, angry: 0.12, bw: 1.8 }); fnMouth(g, 0.18, 0.05); } };

// ---------------------------------------------------------------- Chihiro (Kagurabachi): abrigo negro, cicatriz y Enten
const FN_CHIH = { cap: [-0.1, 0.95, 54], back: [[98, 0.6, 112, 1.18, 0.56, -0.12], [126, 0.6, 140, 1.26, 0.58, 0.1], [156, 0.6, 164, 1.32, 0.6, -0.08], [186, 0.6, 188, 1.28, 0.6, 0.08], [216, 0.6, 212, 1.3, 0.58, -0.1], [246, 0.6, 236, 1.2, 0.56, 0.12]],
  front: [[56, 0.66, 38, 1.0, 0.4, -0.2], [26, 0.3, 24, 0.86, 0.32, 0.15], [0, 0.25, 6, 0.74, 0.34, 0.2], [-28, 0.3, -14, 0.84, 0.34, -0.2], [-56, 0.66, -40, 1.0, 0.4, 0.2]] };
HEROES.enten = { head: '#f4dcc6', suit: '#2a2f40', line: '#d0862a', fist: '#f4dcc6',
  back(g) { const r = g.r; fnCape(g, { len: 1.66, w: 1.10, col: '#2a2f40', dark: '#141722', light: '#66708f', line: '#c0392b', paint(L) {   // pez dorado bordado
    ctx.save(); ctx.translate(-L * 0.72, 0); ctx.rotate(Math.sin(g.t * 2) * 0.12); ctx.fillStyle = '#e5512f'; ctx.beginPath(); ctx.ellipse(r * 0.08, 0, r * 0.26, r * 0.13, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * 0.14, 0); ctx.quadraticCurveTo(-r * 0.36, -r * 0.3, -r * 0.5, -r * 0.16); ctx.lineTo(-r * 0.34, 0); ctx.lineTo(-r * 0.5, r * 0.16); ctx.quadraticCurveTo(-r * 0.36, r * 0.3, -r * 0.14, 0); ctx.fill(); ctx.fillStyle = '#fbbf24'; ctx.fillRect(r * 0.05, -r * 0.05, r * 0.14, r * 0.05); ctx.restore(); } }); },
  weapon(g) { const r = g.r; if (!g.o.swinging) { ctx.save(); ctx.translate(r * 0.85, r * 0.55); ctx.rotate(0.4); fnKatana(39, { ...AL_ACERO, id: 'chi', guarda: '#d6a21a', brillo: '#fff1b8', mango: '#14161d', trenza: '#e5512f' }); ctx.restore(); } fnArms(g, { skin: '#f4dcc6', sleeve: '#2a2f40', cuff: '#c0392b' }); },
  top(g) { fnHair(g, 'chih', FN_CHIH, ['#262b3d', '#10131d', '#7483ad', '#05060b']); },
  face(g) { const r = g.r; fnEyes(g, { col: '#c2342b', angry: 0.09, brow: '#080a10' }); ctx.strokeStyle = 'rgba(150,60,50,.9)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.62); ctx.lineTo(r * 0.92, -r * 0.2); ctx.stroke(); } };

// ---------------------------------------------------------------- Dio: melena dorada, diadema con corazón, chaqueta amarilla y El Mundo detrás
const FN_DIO = { cap: [-0.12, 0.93, 60], back: [[94, 0.6, 104, 1.3, 0.62, 0.14], [120, 0.6, 132, 1.42, 0.62, -0.12], [148, 0.6, 158, 1.5, 0.64, 0.12], [178, 0.6, 182, 1.44, 0.66, 0.06], [206, 0.6, 208, 1.52, 0.64, -0.12], [234, 0.6, 232, 1.4, 0.62, 0.12], [262, 0.6, 256, 1.28, 0.62, -0.14]], front: [[66, 0.72, 48, 1.1, 0.44, -0.2], [-66, 0.72, -48, 1.1, 0.44, 0.2]] };
function fnWorld(g, al) {   // El Mundo: busto dorado que asoma por detrás, con su casco de corazones y los tanques
  const r = g.r, y0 = Math.sin(g.t * 2.2) * r * 0.06; ctx.save(); ctx.translate(-r * 1.25, y0); ctx.globalAlpha *= al;
  ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(rkGlowSpr('250,204,21'), -r * 1.7, -r * 1.7, r * 3.4, r * 3.4); ctx.globalCompositeOperation = 'source-over';
  for (const s of [-1, 1]) { hell(-r * 0.05, s * r * 0.95, r * 0.5, r * 0.42, 0, '#e0a514', '#5c3b06', 1.5); hell(-r * 0.15, s * r * 0.88, r * 0.2, r * 0.13, 0, '#fff3ad'); hrect(-r * 0.95, s * r * 0.34 - r * 0.17, r * 0.6, r * 0.34, '#94a3b8', '#1f2937', 1.2, 3); hrect(-r * 0.95, s * r * 0.34 - r * 0.15, r * 0.6, r * 0.09, '#e2e8f0'); }
  hcirc(0, 0, r * 0.74, '#f6cf3c', '#5c3b06', 1.6); shadeBall(0, 0, r * 0.74); hcirc(-r * 0.12, 0, r * 0.4, '#e0a514', '#8a5a08', 1);
  hpoly([[r * 0.38, 0], [r * 0.22, -r * 0.2], [r * 0.08, -r * 0.1], [r * 0.12, 0], [r * 0.08, r * 0.1], [r * 0.22, r * 0.2]], '#22a559', '#0b4a25', 1);
  for (const s of [-1, 1]) hell(r * 0.52, s * r * 0.27, r * 0.07, r * 0.13, 0, '#fff7d6', '#5c3b06', 0.8);
  ctx.restore();
}
HEROES.dio = { head: SKIN.claro, suit: '#eab308', line: '#5c3b06', fist: '#facc15',
  back(g) { fnWorld(g, g.o.pl && g.o.pl.za > 0 ? 1 : 0.72); },
  pad(g, s) { const r = g.r; hell(-r * 0.15, s * r * 0.98, r * 0.26, r * 0.12, 0, 'rgba(255,251,209,.6)'); },
  weapon(g) { fnArms(g, { skin: SKIN.claro, sleeve: '#eab308', cuff: '#22a559', punch: true }); },
  top(g) { const r = g.r; fnHair(g, 'dio', FN_DIO, FN_BLOND);
    ctx.strokeStyle = '#0b4a25'; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.arc(-r * 0.6, 0, r * 0.98, -1.02, 1.02); ctx.stroke(); ctx.strokeStyle = '#22c55e'; ctx.lineWidth = r * 0.13; ctx.stroke();
    ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#0b4a25'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(r * 0.62, 0); ctx.bezierCurveTo(r * 0.46, -r * 0.34, r * 0.16, -r * 0.24, r * 0.3, 0); ctx.bezierCurveTo(r * 0.16, r * 0.24, r * 0.46, r * 0.34, r * 0.62, 0); ctx.fill(); ctx.stroke(); hcirc(r * 0.35, -r * 0.1, r * 0.05, '#d9ffe6'); },
  face(g) { fnEyes(g, { col: '#c21d1d', fwd: 0.74, size: 0.92, angry: 0.1, brow: '#a16207' }); fnMouth(g, 0.16, 0.07, '#5a1010'); } };

// ---------------------------------------------------------------- Thor: casco alado, barba rubia, discos en el pecho y Mjolnir
const FN_THOR = { cap: 0, back: [[104, 0.6, 118, 1.26, 0.6, -0.12], [134, 0.6, 148, 1.36, 0.62, 0.1], [166, 0.6, 172, 1.44, 0.64, -0.08], [196, 0.6, 194, 1.42, 0.64, 0.08], [226, 0.6, 218, 1.36, 0.62, -0.1], [256, 0.6, 244, 1.26, 0.6, 0.12]] };
HEROES.tronador = { head: SKIN.claro, suit: '#33415c', line: '#0c1424', fist: SKIN.claro,
  back(g) { fnCape(g, { len: 2.24, w: 1.32, col: '#b91c1c', dark: '#7a1010', light: '#ef5a4a', line: '#3b0606' }); },
  pad(g, s) { const r = g.r; hcirc(r * 0.02, s * r * 0.98, r * 0.24, '#cbd5e1', '#1f2937', 1.2); hcirc(r * 0.02, s * r * 0.98, r * 0.11, '#7b8aa0'); hcirc(-r * 0.06, s * r * 0.98 - r * 0.08, r * 0.06, '#fff'); },
  weapon(g) { const r = g.r; if (!g.o.thrown) { ctx.save(); ctx.translate(r * 0.8, r * 0.72); hrect(-2, -2, 15, 4, '#6b3f1d', '#24130a', 1, 1); ctx.strokeStyle = '#c99a5b'; ctx.lineWidth = 0.9; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(1 + k * 3, -2); ctx.lineTo(3 + k * 3, 2); ctx.stroke(); } hpoly([[11, -9], [13, -11], [23, -11], [25, -9], [25, 9], [23, 11], [13, 11], [11, 9]], '#8d9aad', '#1b2433', 1.5); hrect(12.5, -9.5, 4, 19, '#c6d0de'); hrect(21, -9.5, 2.5, 19, '#5d6b80'); ctx.strokeStyle = '#3f4b5e'; ctx.lineWidth = 0.9; ctx.strokeRect(14.5, -6, 7, 12);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.25 * Math.sin(g.t * 9); ctx.drawImage(rkGlowSpr('125,211,252'), 4, -14, 28, 28); ctx.restore(); } fnArms(g, { skin: SKIN.claro, sleeve: '#33415c', cuff: '#94a3b8' }); },
  top(g) { const r = g.r; fnHair(g, 'thor', FN_THOR, FN_BLOND);
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(-r * 0.05, s * r * 0.82); ctx.rotate(s * (-0.12) + Math.sin(g.t * 2.4) * 0.03); for (let k = 0; k < 4; k++) { const L = r * (1.15 - k * 0.22); ctx.beginPath(); ctx.moveTo(r * 0.18, s * k * r * 0.02); ctx.quadraticCurveTo(-L * 0.4, s * (r * 0.42 - k * r * 0.05), -L, s * (r * 0.42 - k * r * 0.13)); ctx.quadraticCurveTo(-L * 0.4, s * (r * 0.12 - k * r * 0.03), r * 0.18, -s * r * 0.08); ctx.closePath(); ctx.fillStyle = k % 2 ? '#d5dde8' : '#ffffff'; ctx.fill(); ctx.strokeStyle = '#5d6b80'; ctx.lineWidth = 1; ctx.stroke(); } hcirc(r * 0.12, 0, r * 0.14, '#d6a21a', '#5c3b06', 1); ctx.restore(); }   // alas del casco
    ctx.beginPath(); ctx.arc(-r * 0.12, 0, r * 0.86, 0.85, TAU - 0.85); ctx.quadraticCurveTo(r * 0.7, 0, -r * 0.12 + Math.cos(0.85) * r * 0.86, Math.sin(0.85) * r * 0.86); ctx.closePath(); ctx.fillStyle = '#aab7c9'; ctx.fill(); ctx.strokeStyle = '#1b2433'; ctx.lineWidth = 1.5; ctx.stroke();
    hpoly([[r * 0.56, -r * 0.09], [-r * 0.95, -r * 0.15], [-r * 0.95, r * 0.15], [r * 0.56, r * 0.09]], '#d6a21a', '#5c3b06', 1); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.45, r * 0.3, r * 0.12, -0.6, 0, TAU); ctx.fill(); },
  face(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(r * 0.66, -r * 0.66); ctx.quadraticCurveTo(r * 1.22, -r * 0.5, r * 1.3, 0); ctx.quadraticCurveTo(r * 1.22, r * 0.5, r * 0.66, r * 0.66); ctx.quadraticCurveTo(r * 0.92, 0, r * 0.66, -r * 0.66); ctx.fillStyle = '#e0b030'; ctx.fill(); ctx.strokeStyle = '#6b4205'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.strokeStyle = 'rgba(107,66,5,.6)'; ctx.lineWidth = 0.9; for (const v of [-0.3, 0, 0.3]) { ctx.beginPath(); ctx.moveTo(r * 0.92, v * r); ctx.lineTo(r * 1.18, v * r * 0.7); ctx.stroke(); }
    fnEyes(g, { col: '#2f8fe0', fwd: 0.66, size: 0.88, angry: 0.09, brow: '#8a5a08' }); } };

// ---------------------------------------------------------------- Reaper: capucha, máscara de lechuza y capa hecha jirones que se deshace en humo
HEROES.segador = { head: '#17141f', suit: '#23202e', line: '#05040a', fist: '#b9c2d0',
  back(g) { const r = g.r, t = g.t; for (let k = 0; k < 5; k++) { const f = (t * 0.45 + k / 5) % 1, v = Math.sin(k * 2.6); ctx.globalAlpha = 0.42 * Math.sin(Math.PI * f); ctx.drawImage(rkGlowSpr('46,16,101'), -r * (1.7 + f * 1.3) - r * 0.6, v * r * (0.8 + f * 0.4) - r * 0.6, r * 1.2, r * 1.2); } ctx.globalAlpha = 1;
    fnCape(g, { len: 2.29, w: 1.37, col: '#17141f', dark: '#07060c', light: '#443c5c', line: '#05040a', tip: 'roto' }); },
  pad(g, s) { const r = g.r; for (const k of [-0.3, 0, 0.3]) hpoly([[k * r - r * 0.16, s * r * 1.14], [k * r - r * 0.05, s * r * 1.42], [k * r + r * 0.08, s * r * 1.12]], '#8a93a3', '#14161d', 1); },
  weapon(g) { const r = g.r; if (!g.o.swinging && !(g.o.pl && bullets.some(b => b.style === 'swordbeam' && b.r >= 30 && (b.o || P) === g.o.pl))) { ctx.save(); ctx.rotate(0.6); hrect(4, -2, 42, 4, '#4a3520', '#1c1208', 1, 1); for (const k of [12, 22, 32]) hrect(k, -2, 2, 4, '#8a93a3'); ctx.beginPath(); ctx.moveTo(44, 3); ctx.quadraticCurveTo(58, -20, 26, -36); ctx.quadraticCurveTo(44, -20, 38, -2); ctx.closePath(); const q = ctx.createLinearGradient(38, -8, 54, -14); q.addColorStop(0, '#64748b'); q.addColorStop(0.55, '#cbd5e1'); q.addColorStop(1, '#ffffff'); ctx.fillStyle = q; ctx.fill(); ctx.strokeStyle = '#1b2433'; ctx.lineWidth = 1.2; ctx.stroke(); hcirc(42, 0, 3.4, '#374151', '#05040a', 1); ctx.restore(); } fnArms(g, { skin: '#23202e', sleeve: '#23202e', cuff: '#8a93a3', hand: '#b9c2d0' }); },
  top(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(r * 0.72, -r * 0.8); ctx.quadraticCurveTo(-r * 0.3, -r * 1.25, -r * 1.42, 0); ctx.quadraticCurveTo(-r * 0.3, r * 1.25, r * 0.72, r * 0.8); ctx.quadraticCurveTo(r * 0.2, 0, r * 0.72, -r * 0.8); ctx.closePath(); ctx.fillStyle = '#23202e'; ctx.fill(); ctx.strokeStyle = '#05040a'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = '#0c0a12'; ctx.lineWidth = 1.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.42, s * r * 0.45); ctx.quadraticCurveTo(-r * 0.4, s * r * 0.62, -r * 1.2, s * r * 0.06); ctx.stroke(); } ctx.strokeStyle = '#5b5278'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r * 0.36, -r * 0.72); ctx.quadraticCurveTo(-r * 0.4, -r * 0.92, -r * 1.05, -r * 0.24); ctx.stroke(); },
  face(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(r * 0.3, 0); ctx.quadraticCurveTo(r * 0.28, -r * 0.6, r * 0.66, -r * 0.58); ctx.quadraticCurveTo(r * 0.98, -r * 0.4, r * 1.1, 0); ctx.quadraticCurveTo(r * 0.98, r * 0.4, r * 0.66, r * 0.58); ctx.quadraticCurveTo(r * 0.28, r * 0.6, r * 0.3, 0); ctx.closePath(); ctx.fillStyle = '#eceff4'; ctx.fill(); ctx.strokeStyle = '#14161d'; ctx.lineWidth = 1.3; ctx.stroke();   // máscara
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.48, s * r * 0.12); ctx.quadraticCurveTo(r * 0.42, s * r * 0.44, r * 0.62, s * r * 0.48); ctx.quadraticCurveTo(r * 0.8, s * r * 0.34, r * 0.72, s * r * 0.12); ctx.closePath(); ctx.fillStyle = '#0b0a10'; ctx.fill(); }
    hpoly([[r * 0.62, 0], [r * 0.9, -r * 0.08], [r * 1.1, 0], [r * 0.9, r * 0.08]], '#aab2c0', '#4b5563', 0.8); const glow = Math.min(1, 0.45 + (g.o.souls || 0) / 400); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow; for (const s of [-1, 1]) { ctx.drawImage(rkGlowSpr('239,68,68'), r * 0.62 - 5, s * r * 0.29 - 5, 10, 10); } ctx.restore(); for (const s of [-1, 1]) hcirc(r * 0.62, s * r * 0.29, 1.1, '#fecaca'); } };

// ---------------------------------------------------------------- Darth Vader: casco acampanado con brillos, respirador y sable
HEROES.tirano = { head: '#0d0f14', suit: '#1a1d25', line: '#030407', fist: '#14161d',
  back(g) { fnCape(g, { len: 2.34, w: 1.40, col: '#12141b', dark: '#05060a', light: '#3b4252', line: '#030407' }); },
  pad(g, s) { const r = g.r; ctx.strokeStyle = '#6b7688'; ctx.lineWidth = 1.1; for (const k of [0.86, 1.0, 1.14]) { ctx.beginPath(); ctx.moveTo(-r * 0.34, s * r * k); ctx.lineTo(r * 0.24, s * r * k); ctx.stroke(); } },
  weapon(g) { const r = g.r; if (!g.o.thrown) { ctx.save(); ctx.translate(r * 0.82, r * 0.66); ctx.rotate(-0.42 * (g.swing || 1)); hrect(-6, -2.2, 12, 4.4, '#aab2c0', '#14161d', 1, 1); hrect(-3, -2.2, 2, 4.4, '#14161d'); hcirc(3, -1, 0.9, '#ef4444'); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; const fl = 1 + Math.sin(g.t * 47) * 0.06; for (const [w, col] of [[11 * fl, 'rgba(220,38,38,.3)'], [6 * fl, 'rgba(239,68,68,.75)'], [2.4, '#fff1f1']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(40, 0); ctx.stroke(); } ctx.restore(); } fnArms(g, { skin: '#14161d', sleeve: '#1a1d25', cuff: '#3b4252', hand: '#14161d' }); },
  top(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.78); ctx.quadraticCurveTo(-r * 0.2, -r * 1.12, -r * 0.9, -r * 0.98); ctx.quadraticCurveTo(-r * 1.36, -r * 0.6, -r * 1.34, 0); ctx.quadraticCurveTo(-r * 1.36, r * 0.6, -r * 0.9, r * 0.98); ctx.quadraticCurveTo(-r * 0.2, r * 1.12, r * 0.5, r * 0.78); ctx.quadraticCurveTo(r * 0.62, 0, r * 0.5, -r * 0.78); ctx.closePath(); const q = ctx.createRadialGradient(-r * 0.5, -r * 0.4, r * 0.05, -r * 0.3, 0, r * 1.2); q.addColorStop(0, '#5b6577'); q.addColorStop(0.35, '#23272f'); q.addColorStop(1, '#0a0b0f'); ctx.fillStyle = q; ctx.fill(); ctx.strokeStyle = '#030407'; ctx.lineWidth = 1.7; ctx.stroke();   // vuelo del casco
    hell(-r * 0.12, 0, r * 0.7, r * 0.66, 0, null, '#4b5566', 1.1); hpoly([[r * 0.56, -r * 0.07], [-r * 0.92, -r * 0.1], [-r * 0.92, r * 0.1], [r * 0.56, r * 0.07]], '#0a0b0f', '#4b5566', 0.9);
    ctx.strokeStyle = 'rgba(226,232,240,.85)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-r * 0.12, 0, r * 0.52, 3.6, 4.6); ctx.stroke(); ctx.strokeStyle = 'rgba(226,232,240,.35)'; ctx.beginPath(); ctx.arc(-r * 0.3, 0, r * 0.88, 2.0, 2.6); ctx.stroke(); ctx.lineCap = 'butt'; },
  face(g) { const r = g.r; hpoly([[r * 0.48, -r * 0.62], [r * 0.92, -r * 0.42], [r * 1.12, 0], [r * 0.92, r * 0.42], [r * 0.48, r * 0.62]], '#15181f', '#030407', 1.3); for (const s of [-1, 1]) { hell(r * 0.62, s * r * 0.31, r * 0.13, r * 0.2, -s * 0.35, '#3a0c0c', '#5b6577', 1.1); hell(r * 0.59, s * r * 0.33, r * 0.05, r * 0.08, 0, 'rgba(248,113,113,.9)'); }
    hpoly([[r * 0.76, 0], [r * 1.1, -r * 0.2], [r * 1.1, r * 0.2]], '#aab2c0', '#030407', 1); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 0.9; for (const v of [-0.1, 0, 0.1]) { ctx.beginPath(); ctx.moveTo(r * 0.94, v * r); ctx.lineTo(r * 1.08, v * r * 1.3); ctx.stroke(); } } };

// ---------------------------------------------------------------- Tracer: pelo despeinado, gafas naranjas y acelerador cronal
const FN_TRAC = { cap: [-0.12, 0.92, 56], back: [[94, 0.6, 112, 1.28, 0.56, 0.16], [118, 0.6, 134, 1.42, 0.56, 0.14], [142, 0.6, 156, 1.52, 0.58, 0.1], [168, 0.6, 178, 1.62, 0.6, 0.08], [194, 0.6, 200, 1.5, 0.58, 0.08], [220, 0.6, 224, 1.44, 0.56, 0.06], [246, 0.6, 248, 1.3, 0.54, 0.05]],
  front: [[60, 0.68, 62, 1.1, 0.4, 0.2], [26, 0.32, 34, 0.7, 0.34, 0.2], [-6, 0.3, 4, 0.6, 0.34, 0.2], [-36, 0.4, -24, 0.7, 0.36, 0.2], [-64, 0.7, -54, 1.08, 0.4, 0.2]] };
HEROES.velocista = { head: SKIN.claro, suit: '#7a4a20', line: '#24130a', fist: SKIN.claro,
  back(g) { const r = g.r, p = 0.6 + 0.4 * Math.sin(g.t * 6); hcirc(-r * 0.95, 0, r * 0.52, '#e2e8f0', '#1f2937', 1.4); hcirc(-r * 1.0, 0, r * 0.33, '#0ea5e9', '#0c4a6e', 1.2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = p; ctx.drawImage(rkGlowSpr('56,189,248'), -r * 1.9, -r * 0.9, r * 1.8, r * 1.8); ctx.restore(); ctx.strokeStyle = '#e0f7ff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-r * 1.0, 0, r * 0.22, g.t * 5, g.t * 5 + 4); ctx.stroke(); },   // acelerador cronal
  pad(g, s) { const r = g.r; hell(-r * 0.12, s * r * 1.04, r * 0.36, r * 0.14, 0, '#f1f5f9'); hrect(-r * 0.3, s * r * 0.98 - r * 0.05, r * 0.4, r * 0.1, '#f97316'); },
  weapon(g) { const r = g.r, b = g.rc * 3; for (const s of [-1, 1]) { hrect(r * 0.85 - b, s * r * 0.6 - 3.2, 14, 6.4, '#eef2f7', '#1f2937', 1.2, 2); hrect(r * 0.85 + 9 - b, s * r * 0.6 - 2, 7, 4, '#475569', '#0b0d10', 0.8, 1); hrect(r * 0.85 + 2 - b, s * r * 0.6 - 1, 7, 2, '#38bdf8'); } fnArms(g, { skin: SKIN.claro, sleeve: '#7a4a20', cuff: '#24130a', y: 0.6, gun: true }); },
  top(g) { fnHair(g, 'trac', FN_TRAC, FN_BROWN); },
  face(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(r * 0.44, -r * 0.7); ctx.quadraticCurveTo(r * 0.68, -r * 0.3, r * 0.66, 0); ctx.quadraticCurveTo(r * 0.68, r * 0.3, r * 0.44, r * 0.7); ctx.lineTo(r * 0.66, r * 0.72); ctx.quadraticCurveTo(r * 0.96, r * 0.4, r * 0.88, 0); ctx.quadraticCurveTo(r * 0.96, -r * 0.4, r * 0.66, -r * 0.72); ctx.closePath(); ctx.fillStyle = '#fb923c'; ctx.fill(); ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#5a2a07'; ctx.lineWidth = 0.9; ctx.stroke();   // gafas
    ctx.strokeStyle = 'rgba(255,247,214,.95)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r * 0.62, -r * 0.54); ctx.lineTo(r * 0.78, -r * 0.3); ctx.stroke(); for (const s of [-1, 1]) hcirc(r * 0.76, s * r * 0.3, r * 0.08, '#5a2a07'); fnMouth(g, 0.12, 0.06); } };

// ---------------------------------------------------------------- Deku: rizos verdes, capucha con orejas y bufanda amarilla
const FN_DEKU = { cap: [-0.12, 0.92, 58], back: [[90, 0.65, 100, 1.24, 0.56, 0.2], [114, 0.65, 120, 1.34, 0.56, -0.2], [138, 0.65, 144, 1.28, 0.56, 0.2], [162, 0.65, 166, 1.4, 0.58, -0.18], [188, 0.65, 190, 1.32, 0.58, 0.18], [212, 0.65, 212, 1.4, 0.56, -0.2], [238, 0.65, 236, 1.28, 0.56, 0.2], [264, 0.65, 258, 1.24, 0.56, -0.2]],
  front: [[56, 0.6, 46, 1.02, 0.42, 0.25], [28, 0.34, 28, 0.78, 0.4, -0.25], [0, 0.3, 4, 0.7, 0.4, 0.25], [-28, 0.34, -20, 0.8, 0.4, -0.25], [-56, 0.6, -46, 1.02, 0.42, 0.25]], hi: [[200, 0.3, 214, 0.7], [240, 0.35, 252, 0.8], [170, 0.45, 186, 0.8], [120, 0.4, 136, 0.7]] };
HEROES.prodigio = { head: SKIN.claro, suit: '#127568', line: '#04231f', fist: '#f0fdfa',
  back(g) { const r = g.r, w = Math.sin(g.t * 5) * r * 0.12;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.7, s * r * 0.12); ctx.quadraticCurveTo(-r * 1.3, s * r * 0.75 + w, -r * 2.0, s * r * 0.72 + w); ctx.quadraticCurveTo(-r * 1.5, s * r * 0.2 + w * 0.5, -r * 0.8, -s * r * 0.05); ctx.closePath(); ctx.fillStyle = '#14877a'; ctx.fill(); ctx.strokeStyle = '#04231f'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.strokeStyle = '#7ff0dd'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 0.95, s * r * 0.26); ctx.quadraticCurveTo(-r * 1.35, s * r * 0.58 + w, -r * 1.75, s * r * 0.64 + w); ctx.stroke(); }   // orejas de la capucha
    ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.55); ctx.quadraticCurveTo(-r * 1.2, r * 0.9 - w, -r * 1.75, r * 1.25 - w * 1.6); ctx.lineTo(-r * 1.45, r * 1.42 - w * 1.4); ctx.quadraticCurveTo(-r * 0.95, r * 1.05, -r * 0.4, r * 0.85); ctx.closePath(); ctx.fillStyle = '#facc15'; ctx.fill(); ctx.strokeStyle = '#6b4205'; ctx.lineWidth = 1.2; ctx.stroke(); },
  pad(g, s) { const r = g.r; hrect(-r * 0.42, s * r * 1.0 - r * 0.05, r * 0.62, r * 0.09, '#0b0d10'); hrect(-r * 0.36, s * r * 0.9 - r * 0.04, r * 0.46, r * 0.08, '#f0fdfa'); },
  weapon(g) { fnArms(g, { skin: '#127568', sleeve: '#127568', cuff: '#dc2626', hand: '#f8fafc', gun: true }); },
  top(g) { fnHair(g, 'deku', FN_DEKU, ['#1f7a45', '#0d3f23', '#6bd193', '#052012']); },
  face(g) { const r = g.r; fnEyes(g, { col: '#1f9a55', size: 1.08, brow: '#0d3f23', angry: 0.06 }); for (const s of [-1, 1]) for (const [a, b] of [[0.82, 0.46], [0.88, 0.36], [0.76, 0.52]]) hcirc(r * a, s * r * b, 0.7, '#b56b3f'); fnMouth(g, 0.13, 0.04); } };

// ---------------------------------------------------------------- Gojo: pelo blanco alborotado, venda negra (se la quita en el dominio) y cuello alto
const FN_GOJO = { cap: [-0.12, 0.93, 64], back: [[92, 0.6, 96, 1.4, 0.58, 0.12], [114, 0.6, 122, 1.52, 0.58, -0.1], [138, 0.6, 144, 1.62, 0.6, 0.1], [162, 0.6, 166, 1.55, 0.6, -0.08], [186, 0.6, 188, 1.66, 0.62, 0.05], [210, 0.6, 212, 1.55, 0.6, 0.1], [234, 0.6, 236, 1.58, 0.58, -0.1], [258, 0.6, 258, 1.42, 0.58, 0.1]],
  front: [[70, 0.72, 58, 1.16, 0.44, -0.12], [42, 0.4, 44, 0.72, 0.36, 0.12], [-42, 0.4, -38, 0.72, 0.36, -0.12], [-70, 0.72, -58, 1.16, 0.44, 0.12]] };
HEROES.infinito = { head: SKIN.claro, suit: '#1b2140', line: '#05070f', fist: SKIN.claro,
  back(g) { const r = g.r; ctx.beginPath(); ctx.ellipse(-r * 0.35, 0, r * 0.92, r * 1.02, 0, 0, TAU); ctx.fillStyle = '#141831'; ctx.fill(); ctx.strokeStyle = '#05070f'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = '#3d4a86'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(-r * 0.35, 0, r * 0.8, r * 0.9, 0, 2.0, 4.3); ctx.stroke(); },   // cuello alto
  weapon(g) { const r = g.r; fnArms(g, { skin: SKIN.claro, sleeve: '#1b2140', gun: true }); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [s, col] of [[-1, '239,68,68'], [1, '59,130,246']]) { const R = r * (0.42 + 0.07 * Math.sin(g.t * 8 + s)); ctx.globalAlpha = 0.9; ctx.drawImage(rkGlowSpr(col), r * 1.12 - R, s * r * 0.72 - R, R * 2, R * 2); ctx.globalAlpha = 1; hcirc(r * 1.12, s * r * 0.72, r * 0.07, '#fff'); } ctx.restore(); },
  top(g) { fnHair(g, 'gojo', FN_GOJO, ['#f4f7fc', '#b9c6dc', '#ffffff', '#46536e']); },
  face(g) { const r = g.r, Q = g.o.pl, open = Q && (Q.domCast > 0 || (Q.anim && Q.anim.k === 'cast') || ultBuffSafe(Q));
    if (!open) { ctx.beginPath(); ctx.moveTo(r * 0.34, -r * 0.88); ctx.quadraticCurveTo(r * 0.62, 0, r * 0.34, r * 0.88); ctx.lineTo(r * 0.66, r * 0.74); ctx.quadraticCurveTo(r * 0.94, 0, r * 0.66, -r * 0.74); ctx.closePath(); ctx.fillStyle = '#0d0f18'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke(); ctx.strokeStyle = 'rgba(120,135,190,.6)'; ctx.lineWidth = 1; for (const q of [0.5, 0.64]) { ctx.beginPath(); ctx.moveTo(r * q, -r * 0.7); ctx.quadraticCurveTo(r * (q + 0.2), 0, r * q, r * 0.7); ctx.stroke(); } }
    else { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr('56,189,248'), r * 0.64 - 8, s * r * 0.32 - 8, 16, 16); ctx.restore(); fnEyes(g, { col: '#38bdf8', pupil: '#e0f7ff', brow: '#b9c6dc' }); }
    fnMouth(g, 0.13, 0.05); } };
function ultBuffSafe(Q) { return zones.some(z => z.type === 'domain' && z.o === Q); }

// ---------------------------------------------------------------- Mob: tazón negro brillante, uniforme con botones dorados y poder psíquico
const FN_MOB = { cap: [-0.08, 0.99, 47], front: [[47, 0.95, 26, 0.86, 0.3, 0], [-47, 0.95, -26, 0.86, 0.3, 0], [20, 0.4, 13, 0.72, 0.6, 0], [-20, 0.4, -13, 0.72, 0.6, 0]], hi: [[150, 0.62, 260, 0.66], [160, 0.5, 236, 0.52]] };
const FN_MOB2 = { cap: [-0.1, 0.94, 60], back: [[92, 0.6, 92, 1.5, 0.5, 0.1], [116, 0.6, 118, 1.7, 0.5, -0.1], [140, 0.6, 142, 1.62, 0.5, 0.1], [164, 0.6, 166, 1.85, 0.52, -0.1], [190, 0.6, 190, 1.75, 0.52, 0.1], [214, 0.6, 214, 1.85, 0.52, -0.1], [238, 0.6, 238, 1.62, 0.5, 0.1], [264, 0.6, 264, 1.5, 0.5, -0.1]], front: [[40, 0.4, 44, 0.82, 0.4, 0.2], [0, 0.3, 4, 0.66, 0.4, 0.2], [-40, 0.4, -36, 0.82, 0.4, -0.2]] };
HEROES.psiquico = { head: SKIN.claro, suit: '#363c58', line: '#7c86b8', fist: SKIN.claro,
  back(g) { const r = g.r; hell(-r * 0.4, 0, r * 0.82, r * 0.98, 0, '#2b3048', '#0a0c16', 1.5); ctx.strokeStyle = '#7c86b8'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * 0.6, 0); ctx.lineTo(-r * 1.18, 0); ctx.stroke(); },
  pad(g, s) { hcirc(g.r * 0.22, s * g.r * 0.92, g.r * 0.08, '#facc15', '#6b4205', 0.8); },
  weapon(g) { const r = g.r; fnArms(g, { skin: SKIN.claro, sleeve: '#363c58', cuff: '#7c86b8', gun: true }); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const a = g.t * 2.4 + k * TAU / 3, R = r * 0.26; ctx.globalAlpha = 0.85; ctx.drawImage(rkGlowSpr(['192,132,252', '56,189,248', '244,114,182'][k]), r * 1.25 + Math.cos(a) * r * 0.26 - R, Math.sin(a) * r * 0.34 - R, R * 2, R * 2); } ctx.restore(); },
  top(g) { const on = g.o.pl && g.o.pl.r100 > 0; fnHair(g, on ? 'mob2' : 'mob', on ? FN_MOB2 : FN_MOB, on ? ['#2a2140', '#120c20', '#f0abfc', '#06040c'] : ['#23273a', '#10131d', '#9aa6cc', '#05060b']); },
  face(g) { const on = g.o.pl && g.o.pl.r100 > 0; fnEyes(g, { col: on ? '#f0abfc' : '#14161d', pupil: on ? '#ffffff' : '#0b0d10', fwd: 0.74, size: 0.88, angry: on ? 0.12 : 0, brow: on ? '#120c20' : null }); fnMouth(g, 0.09, 0); } };

// ---------------------------------------------------------------- Steven: melena de rizos y camiseta rosa con la estrella amarilla
HEROES.gema = Object.assign({}, HEROES.gema, { suit: '#ef5a6f', line: '#5c1220',
  back(g) { const r = g.r; hell(-r * 0.42, 0, r * 0.84, r * 0.96, 0, '#ef5a6f', '#5c1220', 1.5); },
  top(g) { const r = g.r, V = g.V || VD_0, sw = Math.sin(g.t * 2.3) * 0.02 + (V.cl || 0) * 0.12; ctx.save(); ctx.rotate(sw);
    const curls = []; for (let k = 0; k < 11; k++) { const a = 1.02 + k * (TAU - 2.04) / 10; curls.push([Math.cos(a) * r * 0.84 - r * 0.08, Math.sin(a) * r * 0.84, r * (0.33 + 0.04 * Math.sin(k * 2.7))]); } for (let k = 0; k < 7; k++) { const a = 1.5 + k * 0.55; curls.push([Math.cos(a) * r * 0.5 - r * 0.14, Math.sin(a) * r * 0.5, r * 0.36]); } curls.push([-r * 0.1, 0, r * 0.42], [r * 0.2, -r * 0.34, r * 0.24], [r * 0.24, r * 0.3, r * 0.24], [r * 0.26, -r * 0.02, r * 0.22]);
    for (const c of curls) hcirc(c[0], c[1], c[2] + 1.3, '#0b0708'); for (const c of curls) hcirc(c[0], c[1], c[2], '#3a2420'); ctx.lineCap = 'round'; for (const [i, c] of curls.entries()) { ctx.strokeStyle = '#1d100e'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(c[0], c[1], c[2] * 0.62, 0.3 + i, 2.6 + i); ctx.stroke(); ctx.strokeStyle = 'rgba(214,160,140,.6)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(c[0], c[1], c[2] * 0.6, 3.5, 4.7); ctx.stroke(); } ctx.lineCap = 'butt'; ctx.restore(); },
  face(g) { const r = g.r; fnEyes(g, { col: '#241610', size: 1.02, fwd: 0.66, brow: '#1d100e', bw: 2 }); for (const s of [-1, 1]) hell(r * 0.82, s * r * 0.46, r * 0.08, r * 0.12, 0, 'rgba(244,114,114,.5)'); fnMouth(g, 0.2, 0.09); } });

// ---------------------------------------------------------------- Itadori: pelo rosa de punta con la nuca oscura, capucha roja y uniforme
const FN_ITAD = { cap: [-0.12, 0.9, 58], back: [[96, 0.65, 100, 1.26, 0.46, 0.12], [118, 0.65, 122, 1.36, 0.46, -0.1], [140, 0.65, 144, 1.32, 0.46, 0.1], [162, 0.65, 164, 1.42, 0.48, -0.08], [184, 0.65, 186, 1.34, 0.48, 0.08], [206, 0.65, 206, 1.42, 0.46, 0.1], [228, 0.65, 226, 1.32, 0.46, -0.1], [250, 0.65, 246, 1.32, 0.46, 0.1], [268, 0.65, 262, 1.22, 0.44, -0.12]],
  front: [[56, 0.55, 48, 0.94, 0.36, -0.12], [30, 0.34, 32, 0.72, 0.36, 0.15], [4, 0.3, 8, 0.62, 0.36, 0.15], [-22, 0.32, -16, 0.7, 0.36, -0.15], [-54, 0.55, -46, 0.94, 0.36, 0.12]] };
HEROES.boxeador = { head: SKIN.claro, suit: '#1d2338', line: '#06080f', fist: SKIN.claro,
  back(g) { const r = g.r; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.9); ctx.quadraticCurveTo(-r * 1.5, -r * 0.95, -r * 1.55, 0); ctx.quadraticCurveTo(-r * 1.5, r * 0.95, -r * 0.2, r * 0.9); ctx.closePath(); ctx.fillStyle = '#c0262e'; ctx.fill(); ctx.strokeStyle = '#3f0a0e'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.strokeStyle = '#7f151c'; ctx.lineWidth = 1.6; for (const q of [0.55, 0.9]) { ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * q * 0.8); ctx.quadraticCurveTo(-r * 1.45, 0, -r * 0.8, r * q * 0.8); ctx.stroke(); } ctx.strokeStyle = 'rgba(255,170,170,.5)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.84); ctx.quadraticCurveTo(-r * 1.36, -r * 0.76, -r * 1.42, -r * 0.2); ctx.stroke(); },   // capucha
  weapon(g) { const cu = g.o.curse; fnArms(g, { skin: SKIN.claro, sleeve: '#1d2338', cuff: cu ? '#0b0d10' : null, punch: true }); if (cu) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(g.t * 9); for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr('59,130,246'), g.r * 0.78 - g.r * 0.6, s * g.r * 0.72 - g.r * 0.6, g.r * 1.2, g.r * 1.2); ctx.restore(); },
  top(g) { fnHair(g, 'itad', FN_ITAD, g.o.curse ? ['#c9405c', '#14060a', '#ff9db0', '#ff2d3c'] : ['#f29bb0', '#a8485f', '#ffe3ea', '#4a1522']); },
  face(g) { const r = g.r, cu = g.o.curse; fnEyes(g, { col: cu ? '#dc2626' : '#8a5a2b', angry: cu ? 0.12 : 0.07, brow: cu ? '#3a1118' : '#a8485f', size: 0.98 });
    if (cu) { ctx.strokeStyle = '#0b0d10'; ctx.lineWidth = 1.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.8, s * r * 0.2); ctx.quadraticCurveTo(r * 0.86, s * r * 0.4, r * 0.72, s * r * 0.58); ctx.moveTo(r * 0.36, s * r * 0.12); ctx.lineTo(r * 0.46, s * r * 0.02); ctx.stroke(); hell(r * 0.8, s * r * 0.44, r * 0.045, r * 0.08, 0, '#dc2626', '#0b0d10', 0.7); } fnMouth(g, 0.2, 0.09, '#3f0a0e'); } else fnMouth(g, 0.14, 0.06); } };

// ---------------------------------------------------------------- Luffy: sombrero de paja trenzado, sonrisa enorme y cicatriz
const FN_LUFF = { cap: [-0.05, 0.94, 56], front: [[62, 0.7, 50, 1.1, 0.46, -0.2], [36, 0.5, 34, 0.86, 0.4, 0.2], [-36, 0.5, -30, 0.88, 0.4, -0.2], [-62, 0.7, -50, 1.1, 0.46, 0.2]], back: [[104, 0.7, 112, 1.2, 0.46, 0.1], [256, 0.7, 248, 1.2, 0.46, -0.1]] };
HEROES.elastico = Object.assign({}, HEROES.elastico, { suit: '#dc2626', line: '#4a0808',
  weapon(g) { const r = g.r, b = g.rc * 10, sw = g.swing || 1; for (const s of [-1, 1]) { if (HAND_BUSY === 2 || HAND_BUSY === s) continue; const ext = s === sw ? b : 0, x = r * 1.0 + ext, y = s * r * 0.8; ctx.lineCap = 'round'; ctx.strokeStyle = '#5a2a12'; ctx.lineWidth = r * 0.46; ctx.beginPath(); ctx.moveTo(0, s * r * 0.86); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = SKIN.claro; ctx.lineWidth = r * 0.32; ctx.stroke(); ctx.lineCap = 'butt'; hcirc(x, y, r * 0.32, SKIN.claro, '#5a2a12', 1.3); hcirc(x - 1.2, y - 1.4, 1.5, 'rgba(255,255,255,.5)'); } },
  top(g) { const r = g.r; fnHair(g, 'luff', FN_LUFF, FN_BLACK); const cx = -r * 0.34; ctx.save(); ctx.translate(cx, 0); ctx.rotate((g.V ? g.V.cl : 0) * 0.12);
    hcirc(0, 0, r * 1.06, '#efc860', '#5c3b06', 1.6);   // ala
    ctx.strokeStyle = 'rgba(133,86,14,.55)'; ctx.lineWidth = 0.9; for (const q of [0.96, 0.86, 0.76]) { ctx.beginPath(); ctx.arc(0, 0, r * q, 0, TAU); ctx.stroke(); } ctx.beginPath(); for (let k = 0; k < 28; k++) { const a = k * TAU / 28, a2 = a + 0.16; ctx.moveTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); ctx.lineTo(Math.cos(a2) * r * 1.02, Math.sin(a2) * r * 1.02); } ctx.stroke();
    hcirc(r * 0.03, r * 0.05, r * 0.7, 'rgba(60,30,5,.35)'); hcirc(0, 0, r * 0.66, '#c5202a', '#4a0808', 1.2);   // cinta roja
    const q = ctx.createRadialGradient(-r * 0.18, -r * 0.2, r * 0.04, 0, 0, r * 0.56); q.addColorStop(0, '#fff0b8'); q.addColorStop(0.6, '#f0c552'); q.addColorStop(1, '#c08a24'); hcirc(0, 0, r * 0.54, q, '#8a5a08', 1); ctx.strokeStyle = 'rgba(133,86,14,.6)'; ctx.lineWidth = 0.9; for (const k of [0.4, 0.27, 0.13]) { ctx.beginPath(); ctx.arc(0, 0, r * k, 0, TAU); ctx.stroke(); } ctx.restore(); },
  face(g) { const r = g.r; for (const s of [-1, 1]) { const bl = vdBlink(g.o); hell(r * 0.8, s * r * 0.28, r * 0.12 * bl, r * 0.1, 0, '#fff', '#1c1410', 0.8); hcirc(r * 0.82, s * r * 0.28, r * 0.05 * bl, '#0b0d10'); } ctx.strokeStyle = '#a3463a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r * 0.92, -r * 0.4); ctx.lineTo(r * 0.94, -r * 0.2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(r * 0.93, -r * 0.24); ctx.quadraticCurveTo(r * 1.1, 0, r * 0.93, r * 0.24); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#3f1a10'; ctx.stroke(); }
});

// ---------------------------------------------------------------- Ryu: cinta roja que ondea, gi blanco roto y guantes
const FN_RYU = { cap: [-0.1, 0.93, 60], back: [[96, 0.65, 104, 1.16, 0.5, 0.1], [122, 0.65, 130, 1.24, 0.5, -0.1], [150, 0.65, 156, 1.26, 0.52, 0.1], [178, 0.65, 180, 1.3, 0.54, 0], [206, 0.65, 204, 1.26, 0.52, -0.1], [234, 0.65, 230, 1.24, 0.5, 0.1], [262, 0.65, 256, 1.16, 0.5, -0.1]], front: [[52, 0.5, 42, 0.76, 0.34, 0.15], [16, 0.35, 14, 0.56, 0.36, 0.1], [-16, 0.35, -14, 0.56, 0.36, -0.1], [-52, 0.5, -42, 0.76, 0.34, -0.15]] };
HEROES.karateka = { head: SKIN.medio, suit: '#f1f3f7', line: '#4b5563', fist: '#b91c1c',
  back(g) { const r = g.r; for (const s of [-1, 1]) fnCinta(g, -r * 0.85, s * r * 0.14, Math.PI - s * 0.2, r * 1.42, r * 0.3, ['#dc2626', '#8f1414', '#4a0808'], s); hell(-r * 0.45, 0, r * 0.78, r * 0.96, 0, '#f1f3f7', '#4b5563', 1.4); hrect(-r * 1.2, -r * 0.1, r * 0.4, r * 0.2, '#14161d'); },
  pad(g, s) { const r = g.r; ctx.strokeStyle = '#aab2c0'; ctx.lineWidth = 1; for (const k of [-0.3, -0.05, 0.2]) { ctx.beginPath(); ctx.moveTo(k * r, s * r * 1.02); ctx.lineTo(k * r - 1.5, s * r * 1.24); ctx.stroke(); } },
  weapon(g) { fnArms(g, { skin: SKIN.medio, sleeve: '#f1f3f7', hand: '#b91c1c', cuff: '#b91c1c', punch: true }); },
  top(g) { const r = g.r; fnHair(g, 'ryu', FN_RYU, ['#4a2d18', '#28160a', '#96683f', '#140a04']); ctx.strokeStyle = '#4a0808'; ctx.lineWidth = r * 0.27; ctx.beginPath(); ctx.arc(-r * 0.62, 0, r * 1.1, -0.95, 0.95); ctx.stroke(); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = r * 0.19; ctx.stroke(); ctx.strokeStyle = 'rgba(255,190,190,.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(-r * 0.62, 0, r * 1.07, -0.7, -0.1); ctx.stroke(); },
  face(g) { fnEyes(g, { col: '#3f2a1a', fwd: 0.74, size: 0.86, angry: 0.13, bw: 2.4, brow: '#28160a' }); fnMouth(g, 0.13, -0.03); } };

// ---------------------------------------------------------------- Shadow: púas negras con franjas rojas, orejas y hocico claro
HEROES.caos = { head: '#1b1e27', suit: '#1b1e27', line: '#05060a', fist: '#f8fafc',
  back(g) { const r = g.r, V = g.V || VD_0; for (let k = 0; k < 5; k++) { const v = [-2, 2, -1, 1, 0][k], a = Math.PI + v * 0.46 + Math.sin(g.t * 2.4 + k) * 0.03, L = r * (2.05 - Math.abs(v) * 0.18) * (1 + 0.08 * (V.run || 0)), up = v * 0.12; ctx.save(); ctx.rotate(a); const p = (w, l) => { ctx.beginPath(); ctx.moveTo(r * 0.3, -w); ctx.quadraticCurveTo(l * 0.62, -w * 1.05, l, up * r * 2); ctx.quadraticCurveTo(l * 0.55, w * 0.9, r * 0.3, w); ctx.closePath(); }; p(r * 0.4, L); ctx.fillStyle = '#1b1e27'; ctx.fill(); ctx.strokeStyle = '#05060a'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(r * 0.75, -r * 0.13); ctx.quadraticCurveTo(L * 0.62, -r * 0.14, L * 0.86, up * r * 1.7); ctx.quadraticCurveTo(L * 0.6, r * 0.12, r * 0.75, r * 0.13); ctx.closePath(); ctx.fillStyle = '#e02b34'; ctx.fill(); ctx.strokeStyle = 'rgba(148,163,184,.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(r * 0.6, -r * 0.3); ctx.quadraticCurveTo(L * 0.5, -r * 0.32, L * 0.8, up * r * 1.2 - r * 0.08); ctx.stroke(); ctx.restore(); } },
  weapon(g) { fnArms(g, { skin: '#1b1e27', sleeve: '#1b1e27', cuff: '#facc15', hand: '#f8fafc', gun: true }); },
  top(g) { const r = g.r; for (const s of [-1, 1]) { hpoly([[r * 0.2, s * r * 0.5], [-r * 0.1, s * r * 1.18], [-r * 0.42, s * r * 0.62]], '#1b1e27', '#05060a', 1.4); hpoly([[r * 0.08, s * r * 0.62], [-r * 0.09, s * r * 1.0], [-r * 0.26, s * r * 0.68]], '#e7b894'); }
    hpoly([[r * 0.42, 0], [-r * 0.2, -r * 0.16], [-r * 0.95, 0], [-r * 0.2, r * 0.16]], '#e02b34'); ctx.beginPath(); ctx.ellipse(r * 0.82, 0, r * 0.26, r * 0.42, 0, 0, TAU); ctx.fillStyle = '#f0c9a4'; ctx.fill(); ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 1; ctx.stroke(); },
  face(g) { const r = g.r, bl = vdBlink(g.o); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(r * 0.56, s * r * 0.3, r * 0.23 * bl, r * 0.25, s * 0.35, 0, TAU); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = '#05060a'; ctx.lineWidth = 1; ctx.stroke(); hell(r * 0.63, s * r * 0.24, r * 0.13 * bl, r * 0.1, 0, '#dc2626'); hcirc(r * 0.64, s * r * 0.24, r * 0.055 * bl, '#0b0d10'); hcirc(r * 0.58, s * r * 0.22 - 1, r * 0.04, '#fff'); ctx.strokeStyle = '#e02b34'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r * 0.42, s * r * 0.08); ctx.quadraticCurveTo(r * 0.3, s * r * 0.4, r * 0.42, s * r * 0.62); ctx.stroke(); } hell(r * 1.03, 0, r * 0.08, r * 0.1, 0, '#0b0d10'); } };

// ---------------------------------------------------------------- Cíclope: visor dorado con cristal de rubí
const FN_CYCL = { cap: [-0.1, 0.94, 60], back: [[98, 0.65, 108, 1.12, 0.54, -0.12], [128, 0.65, 138, 1.18, 0.56, 0.1], [160, 0.65, 166, 1.22, 0.58, -0.08], [190, 0.65, 194, 1.22, 0.58, 0.08], [222, 0.65, 220, 1.18, 0.56, -0.1], [254, 0.65, 246, 1.12, 0.54, 0.12]], front: [[48, 0.5, 30, 0.72, 0.42, 0.25], [10, 0.4, -14, 0.6, 0.46, 0.25], [-40, 0.5, -44, 0.76, 0.4, 0.15]] };
HEROES.visor = { head: SKIN.claro, suit: '#1f3fa8', line: '#0a1540', fist: '#facc15',
  back(g) { const r = g.r; hell(-r * 0.42, 0, r * 0.8, r * 0.98, 0, '#1f3fa8', '#0a1540', 1.5); ctx.strokeStyle = '#facc15'; ctx.lineWidth = r * 0.13; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.1, s * r * 0.85); ctx.lineTo(-r * 1.05, s * r * 0.12); ctx.stroke(); } hcirc(-r * 1.0, 0, r * 0.16, '#dc2626', '#4a0808', 1); },
  pad(g, s) { hell(-g.r * 0.14, s * g.r * 1.06, g.r * 0.4, g.r * 0.14, 0, '#facc15', '#6b4205', 0.9); },
  weapon(g) { fnArms(g, { skin: '#1f3fa8', sleeve: '#1f3fa8', cuff: '#facc15', hand: '#facc15', gun: true }); },
  top(g) { fnHair(g, 'cycl', FN_CYCL, FN_BROWN); },
  face(g) { const r = g.r, p = 0.7 + 0.3 * Math.sin(g.t * 7); ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 0.94); ctx.quadraticCurveTo(r * 0.66, -r * 0.5, r * 0.62, 0); ctx.quadraticCurveTo(r * 0.66, r * 0.5, r * 0.3, r * 0.94); ctx.lineTo(r * 0.56, r * 0.86); ctx.quadraticCurveTo(r * 1.02, r * 0.45, r * 0.96, 0); ctx.quadraticCurveTo(r * 1.02, -r * 0.45, r * 0.56, -r * 0.86); ctx.closePath(); ctx.fillStyle = '#d6a21a'; ctx.fill(); ctx.strokeStyle = '#5c3b06'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#5a0a0a'; ctx.lineWidth = r * 0.24; ctx.beginPath(); ctx.moveTo(r * 0.66, -r * 0.56); ctx.quadraticCurveTo(r * 0.86, 0, r * 0.66, r * 0.56); ctx.stroke(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = r * 0.15; ctx.stroke(); ctx.strokeStyle = '#ffd5d5'; ctx.lineWidth = r * 0.05; ctx.stroke(); ctx.lineCap = 'butt';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * p; ctx.drawImage(rkGlowSpr('239,68,68'), r * 0.05, -r * 0.85, r * 1.7, r * 1.7); ctx.restore(); } };

// ---------------------------------------------------------------- Cazafantasmas: solo pelo y cara (la mochila y el rayo ya estaban bien)
Object.assign(HEROES.cazaespectros, { top(g) { fnHair(g, 'ghos', FN_CYCL, ['#5b3a1e', '#38210f', '#a9794b', '#1c0f06']); }, face(g) { fnEyes(g, { col: '#5b3a1e', brow: '#38210f' }); fnMouth(g, 0.15, 0.05); },
  pad(g, s) { hrect(-g.r * 0.3, s * g.r * 1.02 - 1.5, g.r * 0.4, 3, '#b91c1c', '#4a0808', 0.7, 1); } });

// Las fichas humanas llevan la cabeza algo más pequeña: se ven los hombros y los colores del traje
for (const id of ['guerrero', 'shinobi', 'anima', 'capitan', 'respiro', 'vegeta', 'subaru', 'enten', 'dio', 'tronador', 'velocista', 'prodigio', 'infinito', 'psiquico', 'gema', 'boxeador', 'elastico', 'karateka', 'caos', 'visor', 'cazaespectros']) HEROES[id].hs = 0.88;
