'use strict';
// =============================================================== Peacemaker: pistola, Sonic Boom del casco y Eagly
// Estética: «pacificador» de traje blanco, rojo y azul con un casco cromado. Fogonazos dorados, ondas sónicas que
// deforman el aire con el aviso «ACTIVATE SONIC BOOM» del casco, y su águila calva Eagly vista desde arriba, que vuela en círculos
// y cae en picado con las garras por delante. Todo se dibuja a partir de lo sincronizado (balas, zona 'eagly', P.breath);
// las chispas sueltas (RFX) son solo adorno.

const PM_RED = '220,38,38', PM_BLUE = '37,99,235', PM_GOLD = '253,224,71', PM_CHROME = '226,232,240';

// ---------------------------------------------------------------- pistola: fogonazo, casquillo y trazadora dorada
function drawPmTracer(b, x, y, a) {
  const g = ctx;
  const c = Math.cos(a), s = Math.sin(a), L = 26;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.35; g.strokeStyle = `rgb(${PM_GOLD})`; g.lineWidth = 6; g.beginPath(); g.moveTo(x - c * L, y - s * L); g.lineTo(x, y); g.stroke();
  g.globalAlpha = 0.9; g.strokeStyle = '#fff7cc'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - c * L * 0.7, y - s * L * 0.7); g.lineTo(x, y); g.stroke();
  g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(PM_GOLD), x - 9, y - 9, 18, 18);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineCap = 'butt';
}
function pmMuzzle(Q) {   // fogonazo, humo y casquillo: se detecta con P.lastShotT, que también llega a los invitados
  if (Q._pmShot === Q.lastShotT) return; const first = Q._pmShot === undefined; Q._pmShot = Q.lastShotT; if (first || game.t - Q.lastShotT > 0.1) return;
  const ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), gx = Q.x + ca * 26, gy = Q.y + sa * 26;
  rfx({ k: 'pmflash', x: gx, y: gy, a: Q.angle, life: 0.08 }); rkGlow(gx, gy, 26, 0.07, PM_GOLD);
  rfx({ k: 'pmsmoke', x: gx, y: gy, vx: ca * 40, vy: sa * 40, drag: 0.2, life: 0.5, s: rand(5, 8) });
  const ea = Q.angle + Math.PI / 2 + rand(-0.3, 0.3); rfx({ k: 'pmcase', x: Q.x + ca * 12, y: Q.y + sa * 12, z: 10, vz: rand(90, 150), g: 700, vx: Math.cos(ea) * rand(70, 120), vy: Math.sin(ea) * rand(70, 120), drag: 0.3, life: 0.9, rot: Math.random() * TAU, vr: rand(-20, 20) });
}
function pmBulletHit(b, e) {
  const a = Math.atan2(b.vy, b.vx);
  rfx({ k: 'pmspark', x: b.x, y: b.y, life: 0.14, s: 9, a });
  for (let i = 0; i < 4; i++) { const aa = a + Math.PI + rand(-0.9, 0.9), v = rand(120, 260); rfx({ k: 'pmbit', x: b.x, y: b.y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.08, life: rand(0.15, 0.3) }); }
  rkGlow(b.x, b.y, 22, 0.1, PM_GOLD);
}

// ---------------------------------------------------------------- SONIC BOOM: el casco avisa «ACTIVATE SONIC BOOM» y suelta el estampido
// Lo que lo dispara está sincronizado: el gesto del clic derecho (Q.anim), la carga de la C (Q.pmCallT) y el estampido
// (Q.pmBoomT, pmBoomA, pmBoomR, pmBoomArc). Cada pantalla lanza sus propias partículas al ver el cambio.
const PM_CALL = 'ACTIVATE SONIC BOOM';
function pmBoom(Q, range, arc) { Q.pmBoomT = game.t; Q.pmBoomA = Q.angle; Q.pmBoomR = range; Q.pmBoomArc = arc; game.shake = Math.max(game.shake, arc > 3 ? 12 : 8); }
function pmSonicC() {   // C: Sonic Boom a toda potencia, en todas direcciones (sustituye al láser del casco)
  const Q = P, k = P.helmetPow || 1; Q.pmCallT = game.t; sfx('charge');
  later(0.45, () => { if (Q.dead || state !== 'playing') return; withPlayer(Q, () => { for (const e of coneHit(280 * k, TAU, 110 * P.wDmg, 240, false)) if (k > 1) stun(e, 1); pmBoom(P, 280 * k, TAU); sfx('boom'); }); });
}
function pmWatch(Q) {
  const an = Q.anim && Q.anim.k === 'roar' ? Q.anim.s : undefined;
  if (Q._pmW === undefined) { Q._pmW = 1; Q._pmAn = an; Q._pmCall = Q.pmCallT; Q._pmBoom = Q.pmBoomT; return; }
  if (an !== undefined && an !== Q._pmAn && game.t - an < 0.3) rfx({ k: 'pmcall', x: Q.x, y: Q.y, Q, life: 1.25, full: 0 });
  Q._pmAn = an;
  if (Q.pmCallT !== Q._pmCall) { Q._pmCall = Q.pmCallT; if (game.t - Q.pmCallT < 0.3) rfx({ k: 'pmcall', x: Q.x, y: Q.y, Q, life: 1.5, full: 1 }); }
  if (Q.pmBoomT !== Q._pmBoom) { Q._pmBoom = Q.pmBoomT; if (game.t - Q.pmBoomT < 0.3) pmSonicFx(Q, Q.pmBoomR, Q.pmBoomArc, Q.pmBoomA); }
}
function pmOndaSpr(arc, sombra) {   // sector de onda hacia +x (512 px, radio 240); con sombra, la misma forma en azul oscuro para que se lea sobre la nieve
  const todo = arc > 6; return rkSpr('pmonda' + Math.round(arc * 10) + sombra, 512, (g, S) => {
    const h = arc / 2, cae = u => todo ? 1 : Math.max(0, 1 - Math.abs(u) ** 3.2); g.translate(S / 2, S / 2); g.lineCap = 'round';
    const hebra = (r, a0, a1, w, col, al) => { const n = Math.max(4, Math.ceil((a1 - a0) * 26)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, a = a0 + (a1 - a0) * u, q = al * Math.sin(Math.PI * u) ** 0.6 * cae(a / h); if (q < 0.01) continue; g.globalAlpha = q; g.strokeStyle = col; g.lineWidth = w * (0.4 + 0.6 * Math.sin(Math.PI * u)); g.beginPath(); g.arc(0, 0, r + 1.6 * Math.sin(a * 23 + r), a, a + (a1 - a0) / n * 1.15); g.stroke(); } };
    const V = g.createRadialGradient(0, 0, 150, 0, 0, 244), c = sombra ? '20,52,92' : '150,212,255'; V.addColorStop(0, `rgba(${c},0)`); V.addColorStop(0.75, `rgba(${c},.2)`); V.addColorStop(0.96, `rgba(${c},.5)`); V.addColorStop(1, `rgba(${c},0)`);
    const m = Math.ceil(arc * 14); for (let k = 0; k < m; k++) { const a = -h + arc * (k + 0.5) / m; g.globalAlpha = cae(a / h); g.fillStyle = V; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 246, a - arc / m / 2 - 0.002, a + arc / m / 2 + 0.002); g.fill(); }
    for (let i = 0; i < 46 * Math.max(1, arc / 2); i++) { const z = srnd(i, 8711) ** 2.2, r = 236 - z * 92, L = (0.16 + 0.5 * srnd(i, 8712)) * (1 - z * 0.5), a = -h + srnd(i, 8713) * (arc - (todo ? 0 : L)); hebra(r, a, a + L, 1 + 2.4 * srnd(i, 8714) * (1 - z), sombra ? '#173a63' : i % 3 ? '#ffffff' : '#9fdcff', (0.75 - z * 0.5)); }
    if (todo) { g.globalAlpha = 1; g.strokeStyle = sombra ? '#17395c' : '#fff'; g.lineWidth = 3.2; g.beginPath(); g.arc(0, 0, 238, 0, TAU); g.stroke(); } else hebra(238, -h, h, 4.6, sombra ? '#17395c' : '#ffffff', 1);
  });
}
function pmSonicFx(Q, range, arc, a) {
  const full = arc > 3, hx = Q.x + Math.cos(a) * 10, hy = Q.y + Math.sin(a) * 10, nW = OPT.fx === 'bajo' ? 2 : 4;
  game.flash = Math.max(game.flash || 0, full ? 0.1 : 0.05);
  rkGlow(Q.x, Q.y, full ? 90 : 56, 0.22, '255,255,255'); rkGlow(Q.x, Q.y, full ? 150 : 90, 0.3, '125,211,252'); rfx({ k: 'pmglint', x: Q.x, y: Q.y, life: 0.35 });
  for (let i = 0; i < nW; i++) rfx({ k: 'pmwave', x: hx, y: hy, a, arc, range, i, d: i * 0.1, life: 0.62 + i * 0.09 });
  // nube de vapor del estampido (la del avión al romper la barrera del sonido): corona blanca pegada al casco
  const nV = full ? 10 : 5;
  for (let i = 0; i < nV; i++) { const aa = a + (full ? i / nV * TAU : (i / (nV - 1) - 0.5) * arc * 0.9), r = Q.r + 18 + rand(-3, 3); rfx({ k: 'pmvap', x: Q.x + Math.cos(aa) * r, y: Q.y + Math.sin(aa) * r, vx: Math.cos(aa) * rand(150, 420), vy: Math.sin(aa) * rand(150, 420), drag: 0.05, life: rand(0.7, 1.05), s: rand(12, 21) }); }
  // rayas de velocidad que salen disparadas por el cono
  const nS = full ? 22 : 12;
  for (let i = 0; i < nS; i++) rfx({ k: 'pmstreak', x: Q.x, y: Q.y, a: a + (full ? Math.random() * TAU : rand(-arc / 2, arc / 2)), range, d: rand(0, 0.08), life: rand(0.26, 0.36), L: rand(30, 60) });
  for (let i = 0; i < (full ? 22 : 14); i++) { const aa = a + (full ? Math.random() * TAU : rand(-arc / 2, arc / 2)), d = rand(60, range), px = Q.x + Math.cos(aa) * d, py = Q.y + Math.sin(aa) * d; later(d / 1200, () => kjDust(px, py, rand(14, 24), 0.6, Math.cos(aa) * rand(120, 240), Math.sin(aa) * rand(120, 240))); }
  for (const e of enemies) { if (e.dead) continue; const d = Math.hypot(e.x - Q.x, e.y - Q.y), ea = Math.atan2(e.y - Q.y, e.x - Q.x), da = Math.atan2(Math.sin(ea - a), Math.cos(ea - a)); if (d > range + e.r || (!full && Math.abs(da) > arc / 2)) continue;
    later(d / 1100, () => { rkRing(e.x, e.y, e.r * 0.6, e.r + 16, 0.25, 3, '224,242,254'); rfx({ k: 'pmspark', x: e.x, y: e.y, life: 0.16, s: e.r + 8, a: ea + Math.PI }); }); }
  rfx(full ? { k: 'emlente', x: Q.x, y: Q.y, R: range * 1.05, life: 0.6, w: 60 } : { k: 'emlente', x: hx, y: hy, R: range, a, arc, life: 0.5 });   // el aire se dobla al paso de la onda
  if (full) rfx({ k: 'pmword', x: Q.x, y: Q.y - 104, life: 0.8, w: '¡BOOOOM!', big: 1 });
  else rfx({ k: 'pmword', x: Q.x + Math.cos(a) * range * 0.45, y: Q.y + Math.sin(a) * range * 0.45 - 20, life: 0.7, w: '¡BOOM!', big: 1 });
}

// ---------------------------------------------------------------- Eagly: águila calva vista desde arriba
// flap: 0 alas plegadas (picado) … 1 extendidas; bat: aleteo -1..1
function pmEagle(g, x, y, a, s, flap, bat, al, som) {
  const im = som ? efHoja('fx-aguila', '#000000', 520, 260) : artGet('fx-aguila');
  if (im) {   // rapaz modelada pluma a pluma (arte/enseres.py aguila): siete posturas de aleteo y una de picado
    const i = flap < 0.5 ? 7 : Math.round(Math.acos(clamp(bat, -1, 1)) / TAU * 7), c = (im.naturalWidth || im.width) / 4, w = 116 * s; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.drawImage(im, (i % 4) * c, (i >> 2) * c, c, c, -w * 0.52, -w / 2, w, w); g.restore(); g.globalAlpha = 1; return;
  }
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.globalAlpha = al;
  const span = 12 + 30 * flap * (0.85 + 0.15 * bat), sweep = (1 - flap) * 10 + bat * 3;
  for (const sd of [-1, 1]) {   // alas: cobertoras marrones, plumas primarias como dedos
    g.fillStyle = '#4a2c14'; g.strokeStyle = '#1c1008'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(6, sd * 4); g.quadraticCurveTo(4 - sweep * 0.3, sd * span * 0.6, -2 - sweep, sd * span);
    for (let k = 0; k < 5; k++) { const fx = -2 - sweep - k * 3.2, fy = sd * (span - k * 1.5); g.lineTo(fx - 2.5, fy + sd * 4); g.lineTo(fx - 3.2, fy); }
    g.quadraticCurveTo(-12, sd * span * 0.45, -8, sd * 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7c4a22'; g.beginPath(); g.moveTo(4, sd * 4); g.quadraticCurveTo(2 - sweep * 0.3, sd * span * 0.5, -4 - sweep * 0.6, sd * span * 0.62); g.quadraticCurveTo(-8, sd * span * 0.35, -6, sd * 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(28,16,8,.7)'; g.lineWidth = 0.9; g.beginPath();   // hileras de plumas
    for (let k = 1; k <= 3; k++) { const f = k / 4, wx = 4 - sweep * 0.3 * f - 6 * f, wy = sd * span * 0.62 * f; g.moveTo(wx + 2, wy); g.quadraticCurveTo(wx - 4, wy + sd * 1, wx - 8 - k, wy - sd * 1); }
    for (let k = 0; k < 5; k++) { const fx = -2 - sweep - k * 3.2, fy = sd * (span - k * 1.5); g.moveTo(fx - 2, fy); g.lineTo(fx + 3 - k * 0.6, fy - sd * (5 + k)); }
    g.stroke();
    g.strokeStyle = 'rgba(255,226,190,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(6, sd * 4); g.quadraticCurveTo(4 - sweep * 0.3, sd * span * 0.6, -2 - sweep, sd * span); g.stroke();   // borde de ataque con luz
  }
  g.fillStyle = '#f8fafc'; g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-22, -6); g.lineTo(-24, 0); g.lineTo(-22, 6); g.closePath(); g.fill(); g.stroke();   // cola blanca en abanico
  g.fillStyle = '#5b3a1e'; g.strokeStyle = '#1c1008'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(-2, 0, 13, 6.5, 0, 0, TAU); g.fill(); g.stroke();   // cuerpo
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-1, -2, 8, 2.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.strokeStyle = '#94a3b8'; g.beginPath(); g.ellipse(11, 0, 6.2, 5.4, 0, 0, TAU); g.fill(); g.stroke();   // cabeza blanca
  g.fillStyle = '#facc15'; g.strokeStyle = '#a16207'; g.beginPath(); g.moveTo(15.5, -2.2); g.quadraticCurveTo(21, -1, 20, 1.8); g.lineTo(15.5, 2.2); g.closePath(); g.fill(); g.stroke();   // pico
  g.fillStyle = '#111'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(13, sd * 3, 1.1, 0, TAU); g.fill(); }
  g.restore(); g.globalAlpha = 1;
}
function pmEaglyState(z) {   // se llama una vez por fotograma (capa de suelo): detecta picados y calcula dónde se dibuja Eagly
  const t = game.t, el = z.t, left = z.life - z.t, st = z._pm || (z._pm = { px: z.x, py: z.y, a: -Math.PI / 2, tx: z.tx, ty: z.ty, dv: -9, hit: true, seen: -1 });
  if (st.seen === t) return st; st.seen = t;
  if (z.tx !== st.tx || z.ty !== st.ty) { st.tx = z.tx; st.ty = z.ty; if (enemies.some(e => !e.dead && d2(e.x, e.y, z.tx, z.ty) < 40 * 40)) { st.dv = t; st.hit = false; st.sx = z.x; st.sy = z.y; } }
  const dvT = t - st.dv; st.diving = dvT < 0.32; st.dvT = dvT;
  if (!st.hit && (dvT > 0.2 || d2(z.x, z.y, z.tx, z.ty) < 18 * 18)) {   // garras: arañazo, plumas, destello y a veces un chillido
    st.hit = true; const ha = Math.atan2(z.ty - st.sy, z.tx - st.sx);
    rfx({ k: 'pmclaw', x: z.tx, y: z.ty, life: 0.6, a: ha }); rfx({ k: 'pmgolpe', x: z.tx, y: z.ty, life: 0.45, a: ha }); if (OPT.fx !== 'bajo') for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + rand(-0.3, 0.3); kjDust(z.tx + Math.cos(a) * 16, z.ty + Math.sin(a) * 16, rand(9, 15), rand(0.4, 0.65), Math.cos(a) * 90, Math.sin(a) * 90); } rkGlow(z.tx, z.ty, 44, 0.16, '255,255,255');
    rfx({ k: 'pmimp', x: z.tx, y: z.ty, life: 0.3, a: ha });
    const nf = OPT.fx === 'bajo' ? 3 : 9; for (let i = 0; i < nf; i++) rfx({ k: 'pmfeather', x: z.tx, y: z.ty, z: 10, vz: rand(20, 60), g: 60, vx: rand(-110, 110), vy: rand(-110, 110), drag: 0.15, life: rand(0.8, 1.3), rot: Math.random() * TAU, vr: rand(-6, 6), w: Math.random() < 0.4 });
    if (Math.random() < 0.3) rfx({ k: 'pmword', x: z.tx, y: z.ty - 74, life: 0.7, w: ['¡CRAAA!', '¡SKRIII!', '¡KIII!'][(Math.random() * 3) | 0] });
    game.shake = Math.max(game.shake, 2);
  }
  // posición: en reposo da vueltas sobre el jugador; en picado baja hasta el mob y vuelve a subir
  const intro = clamp(el / 0.6, 0, 1), outro = clamp((0.7 - left) / 0.7, 0, 1);
  let x = z.x, y = z.y, alt;
  const orb = clamp((dvT - 0.32) / 0.6, 0, 1);
  if (!st.diving) { x += Math.cos(t * 2.1) * 58 * orb; y += Math.sin(t * 2.1) * 38 * orb; alt = 16 + 40 * rkOut(orb); }
  else alt = 56 * (1 - rkOut(Math.min(1, dvT / 0.2))) + 4;
  if (el < 0.75) { const p = rkOut(el / 0.75); x = z.x - 300 * (1 - p) + (x - z.x) * p; y = z.y - 220 * (1 - p) + (y - z.y) * p; alt += (1 - p) * 130; }   // llega en picado desde fuera de la pantalla
  if (outro > 0) { x += Math.cos(st.a) * outro * outro * 380; y += Math.sin(st.a) * outro * outro * 380; alt += outro * 180; }   // y se va volando
  const vx = x - st.px, vy = y - st.py;
  if (vx * vx + vy * vy > 0.3) { let da = Math.atan2(vy, vx) - st.a; da = Math.atan2(Math.sin(da), Math.cos(da)); st.a += da * (st.diving ? 0.6 : 0.25); }
  { const q = (st.env = (st.env === undefined ? 1 : st.env) + ((st.diving ? 0.3 : 1) - (st.env === undefined ? 1 : st.env)) * 0.3) * (1.3 + alt / 170) * 15, c = Math.cos(st.a), s = Math.sin(st.a), yy = y - alt * 0.3, T = st.tr || (st.tr = []); T.push([t, x + s * q - c * 26, yy - c * q - s * 26, x - s * q - c * 26, yy + c * q - s * 26, x - c * 32, yy - s * 32]); while (T.length && (t - T[0][0] > 0.62 || T[0][0] > t || T.length > 60)) T.shift(); }
  st.px = x; st.py = y; st.x = x; st.y = y; st.alt = alt; st.al = Math.min(1, el / 0.1) * (1 - outro * outro);
  return st;
}
function pmEaglyShadow(z, cx, cy) {
  const g = ctx, st = pmEaglyState(z), sx = st.x - cx, sy = st.y - cy, k = 1 / (1 + st.alt / 120), flap = st.diving ? 0.2 : 1;
  if (artGet('fx-aguila')) { pmEagle(g, sx + 10 + st.alt * 0.25, sy + 14 + st.alt * 0.45, st.a, 1.25 + st.alt / 200, flap, st.diving ? 0 : Math.sin(game.t * 13), 0.34 * st.al * (0.4 + 0.6 * k), true); return; }
  g.save(); g.globalAlpha = 0.32 * st.al * (0.4 + 0.6 * k); g.translate(sx + st.alt * 0.25, sy + st.alt * 0.45); g.rotate(st.a); g.scale(1.1 + st.alt / 200, 1.1 + st.alt / 200); g.fillStyle = '#000';
  g.beginPath(); g.ellipse(-1, 0, 13, 5.5, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(5, 0); g.lineTo(-4, -(12 + 30 * flap)); g.lineTo(-12, -(8 + 26 * flap)); g.lineTo(-6, 0); g.lineTo(-12, 8 + 26 * flap); g.lineTo(-4, 12 + 30 * flap); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1;
}
// humo de exhibición: roja una punta, azul la otra y blanco en medio; se ensancha y se deshace detrás del águila
const PM_HUMO = [[1, '#ef4444', 7], [3, '#3b82f6', 7], [5, '#ffffff', 6]];
function pmHumo(g, st, cx, cy) {
  const S = st.tr, n = S ? S.length : 0; if (n < 3) return; const t = game.t, T = S.map((p, i) => { const o = [p[0]], m = Math.min(4, i, n - 1 - i); for (let c = 1; c < 7; c++) { let v = 0; for (let d = -m; d <= m; d++) v += S[i + d][c]; o.push(v / (2 * m + 1)); } return o; }); g.save();   // la curva se suaviza con sus vecinos
  for (const [j, col, w] of PM_HUMO) for (const [k, al] of OPT.fx === 'bajo' ? [[1.1, 0.42]] : [[2, 0.2], [1.25, 0.3], [0.55, 0.5]]) {
    const A = [], B = []; for (let i = 0; i < n; i++) { const p = T[i], a = T[Math.max(0, i - 1)], b = T[Math.min(n - 1, i + 1)], dx = b[j] - a[j], dy = b[j + 1] - a[j + 1], L = Math.hypot(dx, dy) || 1, v = 1 - (t - p[0]) / 0.62, h = w * k * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.02)) ** 0.7 * Math.min(1, L / 5) * Math.min(1, (p[0] - T[0][0]) / 0.17) ** 0.8 * (1 + 0.22 * Math.sin(p[0] * 40 + j)); A.push([p[j] - cx - dy / L * h, p[j + 1] - cy + dx / L * h]); B.push([p[j] - cx + dy / L * h, p[j + 1] - cy - dx / L * h]); }
    g.globalAlpha = al * st.al; g.fillStyle = col; g.beginPath(); for (const q of A) g.lineTo(q[0], q[1]); for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.fill();
  }
  g.restore();
}
function pmEaglyDraw(z, cx, cy) {
  const g = ctx, st = pmEaglyState(z), t = game.t, sx = st.x - cx, sy = st.y - cy - st.alt * 0.3, sc = 1.3 + st.alt / 170;
  pmHumo(g, st, cx, cy);
  if (st.diving) {   // estela del picado: tres líneas de aire y plumillas
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#fff'; g.lineCap = 'round'; const fd = 1 - st.dvT / 0.32;
    for (let k = -1; k <= 1; k++) { g.globalAlpha = 0.55 * fd * (k ? 0.6 : 1); g.lineWidth = k ? 1.5 : 2.5; const ox = -Math.sin(st.a) * k * 10, oy = Math.cos(st.a) * k * 10, L = 70 - Math.abs(k) * 20; efPua(g, sx + ox - Math.cos(st.a) * 8, sy + oy - Math.sin(st.a) * 8, sx + ox - Math.cos(st.a) * L, sy + oy - Math.sin(st.a) * L); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineCap = 'butt';
  }
  if (!st.diving) pmEagle(g, sx, sy, st.a, sc, 1, Math.sin(t * 13 - 0.9), st.al * 0.22);   // estela del aleteo
  pmEagle(g, sx, sy, st.a, sc, st.diving ? 0.18 : 1, st.diving ? 0 : Math.sin(t * 13), st.al);
}

// ---------------------------------------------------------------- capas
function drawPmGround(cx, cy) { for (const z of zones) if (z.type === 'eagly') pmEaglyShadow(z, cx, cy); }
function drawPmAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c && Q.c.id === 'peacemaker') { if (Q.lastShotT !== undefined) pmMuzzle(Q); pmWatch(Q); }
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 112 || o.k.charCodeAt(1) !== 109) continue;   // solo las «pm…»
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'pmflash') {   // fogonazo de la pistola: estrella con 4 rayos
      const s = 1 - f * 0.5; g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f;
      g.drawImage(rkGlowSpr(PM_GOLD), -16 * s, -16 * s, 32 * s, 32 * s); g.fillStyle = '#fff7cc'; g.beginPath(); g.moveTo(0, -3); g.lineTo(22 * s, 0); g.lineTo(0, 3); g.lineTo(-4, 0); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(2, 0); g.lineTo(8 * s, -9 * s); g.lineTo(5, 0); g.lineTo(8 * s, 9 * s); g.closePath(); g.fill(); g.restore();
    } else if (o.k === 'pmsmoke') { const r = o.s * (0.6 + f); efBocanada(g, x, y, r * 0.8, f, '#c9c5cf', 0.5, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs); }
    else if (o.k === 'pmcase') { g.save(); g.translate(x, y - o.z); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 4); g.fillStyle = '#eab308'; g.fillRect(-2.5, -1.2, 5, 2.4); g.fillStyle = '#fef08a'; g.fillRect(-2.5, -1.2, 5, 0.9); g.restore(); }
    else if (o.k === 'pmspark') { const s = o.s * (0.5 + f); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#fff7cc'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 3; i++) { const a = o.a + Math.PI + (i - 1) * 0.6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.stroke(); }
    else if (o.k === 'pmbit') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = o.red ? (f < 0.4 ? '#fff' : `rgb(${PM_RED})`) : (f < 0.4 ? '#fff' : `rgb(${PM_GOLD})`); g.fillRect(x - 1.5, y - 1.5, 3, 3); }
    else if (o.k === 'pmglint') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 2; const s = 10 + 16 * rkOut(f); g.beginPath(); g.moveTo(x - 5 - s, y - 5); g.lineTo(x - 5 + s, y - 5); g.moveTo(x - 5, y - 5 - s); g.lineTo(x - 5, y - 5 + s); g.stroke(); }
    else if (o.k === 'pmwave') {   // frente de aire comprimido: hebras finas que se aprietan contra el canto y se deshilachan hacia atrás y por las puntas
      if (o.t < o.d) continue; const ff = (o.t - o.d) / (o.life - o.d), p = rkOut(ff), r = 20 + (o.range - 20) * p, al = Math.min(1, ff * 12) * Math.min(1, (1 - ff) * 1.9) * (o.i ? 0.7 : 1), S = r * 2 * 512 / 480;
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = al * 0.5; g.drawImage(pmOndaSpr(o.arc, 1), -S / 2 + 3, -S / 2 + 5, S, S); g.globalAlpha = al; g.drawImage(pmOndaSpr(o.arc, 0), -S / 2, -S / 2, S, S); g.restore();
    } else if (o.k === 'pmclaw') {   // tres arañazos de garra
      const p = Math.min(1, f * 6), al = 1 - Math.max(0, (f - 0.3) / 0.7) ** 1.5; g.save(); g.translate(x, y); g.rotate(o.a); g.scale(1.55, 1.55);
      for (let i = -1; i <= 1; i++) { const L = (i ? 21 : 27) * p, w = (i ? 3 : 4) * (1 - f * 0.5), y0 = i * 9; for (const [k, c, a] of [[1.7, '#3b0a0f', 0.85], [1, '#fff4e6', 1]]) { g.globalAlpha = al * a; g.fillStyle = c; g.beginPath(); g.moveTo(-27 - k, y0 + i * 2); g.quadraticCurveTo(L * 0.25, y0 + i * 6 - w * k, L + k * 2, y0 + i * 1.5); g.quadraticCurveTo(L * 0.25, y0 + i * 6 + w * k, -27 - k, y0 + i * 2); g.fill(); } }
      g.restore();
    } else if (o.k === 'pmfeather') { g.save(); g.translate(x, y - o.z); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = o.w ? '#f8fafc' : '#5b3a1e'; g.beginPath(); g.ellipse(0, 0, 6, 2, 0, 0, TAU); g.fill(); g.strokeStyle = o.w ? '#94a3b8' : '#1c1008'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke(); g.restore(); }
    else if (o.k === 'pmgolpe') { g.save(); efImpacto(g, x, y, o.a, '#ffd9a8', f, 62, (o.x * 7 + o.y) & 63, true); g.restore(); }
    else if (o.k === 'pmimp') { const p = rkOut(f); g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, r = 10 + 22 * p; g.beginPath(); g.moveTo(Math.cos(a - 0.12) * 6, Math.sin(a - 0.12) * 6); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + 0.12) * 6, Math.sin(a + 0.12) * 6); g.fill(); } g.restore(); }
    else if (o.k === 'pmstar') { g.save(); g.translate(x, y); g.rotate(f * 6); const s = 6 * (1 - f * 0.5); g.globalAlpha = 1 - f * f; g.fillStyle = `rgb(${o.col})`; g.strokeStyle = 'rgba(15,23,42,.8)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.42 : s, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
    else if (o.k === 'pmword') { const s = rkBack(Math.min(1, f * 4)) * (o.big ? 1.6 : 1); g.save(); g.translate(x, y - f * 14); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1e3a8a'; g.strokeText(o.w, 0, 0); g.fillStyle = '#fff'; g.fillText(o.w, 0, 0); g.restore(); }
    else if (o.k === 'pmvap') {   // nube de vapor del estampido: blanca, se abre y se deshace
      efBocanada(g, x, y, Math.max(45, o.s * (2.1 + f * 2.3)), 0.15 + f * 0.85, '#ffffff', 0.4 * Math.min(1, o.t * 12) * (1 - f) ** 0.7, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs);
    }
    else if (o.k === 'pmstreak') {   // raya de velocidad que sale disparada
      if (o.t < o.d) continue; const p = rkOut((o.t - o.d) / (o.life - o.d)), d1 = 26 + (o.range - 26) * p, d0 = Math.max(20, d1 - o.L), ca = Math.cos(o.a), sa = Math.sin(o.a);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 0.85 * (1 - p); g.strokeStyle = '#f0f9ff'; g.lineWidth = 2;
      efPua(g, x + ca * d0, y + sa * d0, x + ca * d1, y + sa * d1);
    }
    else if (o.k === 'pmcall') {   // pantalla del casco: «ACTIVATE SONIC BOOM» escrito letra a letra
      const Q = o.Q, px = Q.x - cx, py = Q.y - cy + Q.r + 26, el = o.t, n = Math.min(PM_CALL.length, Math.floor(el / 0.007)), s = rkBack(Math.min(1, el / 0.14)), al = Math.min(1, (o.life - el) / 0.25);
      const chg = o.full ? Math.min(1, el / 0.45) : Math.min(1, el / 0.15), on = o.full ? el < 0.5 : el < 0.2;
      if (on) {   // el casco se carga: brillo que crece hasta el estampido
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 + 0.5 * chg; const r = 14 + 26 * chg * (o.full ? 1.6 : 1);
        g.drawImage(rkGlowSpr('125,211,252'), Q.x - cx - r, Q.y - cy - r, r * 2, r * 2);
        if (o.full) { g.strokeStyle = '#e0f2fe'; g.lineWidth = 2; g.globalAlpha = 0.7 * chg; efCirc(g, Q.x - cx, Q.y - cy, 70 * (1 - chg) + Q.r + 4); }
        g.globalCompositeOperation = 'source-over';
      }
      g.save(); g.translate(px, py); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 15px "Courier New", monospace'; const tw = g.measureText(PM_CALL).width, bw = tw + 34, bh = 24;
      g.fillStyle = 'rgba(8,15,30,.92)'; g.strokeStyle = o.full ? '#f87171' : '#e2e8f0'; g.lineWidth = 1.6;
      g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 5); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-7, -bh / 2); g.lineTo(0, -bh / 2 - 8); g.lineTo(7, -bh / 2); g.closePath(); g.fill(); g.stroke();   // pico hacia el casco
      const blink = Math.floor(el * 10) % 2;   // luces del casco: roja y azul
      g.fillStyle = blink ? `rgb(${PM_RED})` : '#450a0a'; g.beginPath(); g.arc(-bw / 2 + 9, 0, 3.5, 0, TAU); g.fill();
      g.fillStyle = blink ? '#1e3a8a' : `rgb(${PM_BLUE})`; g.beginPath(); g.arc(bw / 2 - 9, 0, 3.5, 0, TAU); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'middle'; const txt = PM_CALL.slice(0, n);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(56,189,248,.45)'; g.fillText(txt, -tw / 2 + 0.8, 1.2);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = '#e0f2fe'; g.fillText(txt, -tw / 2, 1);
      if (n < PM_CALL.length || blink) { const cxr = -tw / 2 + g.measureText(txt).width + 1; g.fillStyle = '#7dd3fc'; g.fillRect(cxr, -6, 7, 12); }
      if (o.full) { g.font = '900 10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fecaca'; g.strokeStyle = '#7f1d1d'; g.lineWidth = 3; g.strokeText('MÁX.', 0, bh / 2 + 9); g.fillText('MÁX.', 0, bh / 2 + 9); }
      g.restore();
    }
    g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = 1;
  for (const z of zones) if (z.type === 'eagly') pmEaglyDraw(z, cx, cy);   // el águila pasa por encima de los arañazos
}
// al empezar la ulti: Eagly llega chillando entre estrellas rojas, blancas y azules
function pmEaglyCast(Q) {
  for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, v = rand(80, 240); rfx({ k: 'pmstar', x: Q.x, y: Q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.1, life: rand(0.6, 1), col: [PM_RED, '255,255,255', PM_BLUE][i % 3] }); }
  for (let i = 0; i < 10; i++) rfx({ k: 'pmfeather', x: Q.x + rand(-30, 30), y: Q.y + rand(-30, 30), z: 60, vz: rand(-10, 20), g: 40, vx: rand(-80, 80), vy: rand(-80, 80), drag: 0.2, life: rand(1, 1.6), rot: Math.random() * TAU, vr: rand(-5, 5), w: Math.random() < 0.4 });
}
