'use strict';
// =============================================================== Chef: cuchillos de cocina, sartenazo, platos, tarta voladora y Gran banquete
// Estética de cocina: acero que brilla, sartén negra con «¡CLANG!», vapor y olor a comida (ondas que suben), platos con
// campana que vuelan en arco, nata que salpica y, en la ulti, una mesa con mantel de cuadros, fuentes humeantes y comida
// que flota hacia los aliados. Solo visual (motor RFX y KFX).

const CF_GOLD = '251,191,36', CF_STEAM = '241,245,249', CF_HEAL = '134,239,172';
function cfSteam(x, y, n, big) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) rfx({ k: 'cfsteam', x: x + rand(-10, 10), y: y + rand(-6, 6), life: rand(0.8, 1.3), ph: Math.random() * TAU, s: big ? rand(10, 16) : rand(6, 10) }); }
function cfFood(g, n, s) {   // iconos de comida vistos desde arriba
  if (n === 0) { hell(0, 0, s, s * 0.75, 0, '#b45309', '#451a03', 1.2); hrect(s * 0.6, -s * 0.15, s * 0.8, s * 0.3, '#fef3c7', '#78350f', 1, 1); hcirc(s * 1.35, 0, s * 0.22, '#fef3c7', '#78350f', 1); }   // muslo
  else if (n === 1) { hcirc(0, 0, s, '#fef3c7', '#a16207', 1.2); hcirc(0, 0, s * 0.72, '#f59e0b'); hcirc(-s * 0.2, -s * 0.2, s * 0.2, '#dc2626'); hcirc(s * 0.25, s * 0.15, s * 0.2, '#dc2626'); hcirc(0, s * 0.35, s * 0.15, '#16a34a'); }   // pizza
  else { hcirc(0, 0, s, '#f8fafc', '#94a3b8', 1.2); hcirc(0, 0, s * 0.7, '#fbbf24'); hcirc(0, 0, s * 0.3, '#f97316'); }   // huevo frito
}

// ---------------------------------------------------------------- cuchillos (básico)
function drawCfKnife(b, x, y) {
  const g = ctx, r = b.rot || 0; if (artGet('fx-p-chef')) { efRastro(g, b, x, y, 64, 6.5, '255,232,190', '52,26,18'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; g.drawImage(rkGlowSpr('226,232,240'), x - 14, y - 14, 28, 28); g.restore(); efLanzado(g, 'cuchillo', x, y, 46, r, () => acPieza('fx-p-chef', 4, 6, 0, 0, 30)); return; }
  g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(rkGlowSpr('226,232,240'), -14, -14, 28, 28); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.rotate(r); g.fillStyle = '#1f2937'; dyRR(g, -12, -2.6, 8, 5.2, 2); g.fill(); g.fillStyle = '#d1d5db'; g.fillRect(-10, -0.6, 1.4, 1.2); g.fillRect(-7, -0.6, 1.4, 1.2);   // mango con remaches
  g.fillStyle = '#e5e7eb'; g.strokeStyle = '#475569'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4, -3.4); g.lineTo(11, -1.2); g.quadraticCurveTo(13, 0, 11, 1.8); g.lineTo(-4, 3); g.closePath(); g.fill(); g.stroke();   // hoja ancha
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -2.2); g.lineTo(10, -0.6); g.stroke(); g.restore();
}
function cfKnifeHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkSparks(e.x, e.y, 3, 220, '226,232,240', a, 0.7); rfx({ k: 'cfslice', x: e.x, y: e.y, a: a + Math.PI / 2, life: 0.22 }); }

// ---------------------------------------------------------------- sartenazo (habilidad)
function drawCfPan(s, x, y, f) {   // la sartén barre el arco (mango de madera, fondo negro con brillo) y suelta «¡CLANG!»
  const g = ctx, p = 1 - (1 - Math.min(1, f * 2)) ** 1.8, a = s.ang - s.arc / 2 + s.arc * p, r = s.range * 0.72, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
  if (artGet('fx-mazos')) { const FPc = (s.o || P).c.id === 'chef' && !(s.o || P).c.skin && fpHay('fx-p-chef'); efTajo(g, x, y, r + (FPc ? 2 : 20), a, s.arc * p, 1, Math.min(0.95, f), '#6b2f0c', 0.75 * (1 - f)); efTajo(g, x, y, r + (FPc ? 0 : 18), a, s.arc * p, 1, Math.min(0.95, f), '#ffc65a', 0.95 * (1 - f)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, (1 - f) * 3); if (!FPc) { g.save(); g.translate(x, y); g.rotate(a); efMazo(g, 1, r, 44); g.restore(); } }
  else { g.globalAlpha = 0.45 * (1 - f); g.strokeStyle = '#e5e7eb'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, s.ang - s.arc / 2, a); g.stroke();   // estela del golpe
  g.globalAlpha = Math.min(1, (1 - f) * 3); g.strokeStyle = '#78350f'; g.lineWidth = 6; efPua(g, x + Math.cos(a) * 12, y + Math.sin(a) * 12, x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16));
  hcirc(px, py, 18, '#1f2937', '#030712', 2); hcirc(px, py, 13, '#374151'); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(px - 5, py - 6, 6, 3, -0.6, 0, TAU); g.fill(); }
  g.globalAlpha = 1; cfSarten(s);
}
function cfSarten(s) {   // lo que suelta el sartenazo, una sola vez: el aire que empuja, el vapor y el olor que cura
  if (s._cf) return; s._cf = true; const own = s.o || P;
  if (own) gpSarten(own, s);
  if (own) { if (!t3Mio(own)) cfSteam(own.x, own.y, 6, true); rfx({ k: 'cfsmell', x: own.x, y: own.y, o: own, life: 1.05, R: 260 }); for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, own.x, own.y) < 260 * 260) rfx({ k: 'cffood', x: own.x, y: own.y, ...cfHacia(Q), ...(Q === own && t3Mio(own) ? { x: own.x + Math.cos(own.angle) * 58, y: own.y + Math.sin(own.angle) * 46 - 22, tx: own.x + Math.cos(own.angle) * 15, ty: own.y - 22 } : null), n: Math.floor(Math.random() * 3), life: Q === own && t3Mio(own) ? 0.46 : 0.7, rot: Math.random() * TAU }); }   // la suya salta de la sartén a la boca
}

function cfGolpes(L) {   // a quién le ha dado la sartén: sale del golpe, no del dibujo (ya empujados, algunos quedaban fuera del arco y no se veía el impacto)
  L.forEach((e, i) => { const a = Math.atan2(e.y - P.y, e.x - P.x); rfx({ k: 'gpabolla', x: e.x, y: e.y, e, a, r: 26 + e.r * 0.6, life: 0.42, s: i + 1, m: L.length > 4 && i % 3 ? 1 : 0 }); rkSparks(e.x, e.y, 3, 260, CF_GOLD, a, 0.9); rfx({ k: 'cfstars', x: e.x, y: e.y, e, life: 1.2 }); });
  if (L.length) { const R = 115 * P.reachMult; rfx({ k: 'gpclang', x: L[0].x + Math.cos(P.angle) * 26, y: L[0].y - L[0].r - 84, life: 0.5 }); game.shake = Math.max(game.shake, 7); }
}

// ---------------------------------------------------------------- plato para el compañero (pasiva) y tarta (C)
const cfHacia = Q => { const a = Math.random() * TAU; return { tx: Q.x + Math.cos(a) * 32, ty: Q.y + 8 + Math.abs(Math.sin(a)) * 20 }; };   // la comida llega a la mano, no encima de la cabeza
function drawCfPlate(z, cx, cy) {   // plato con campana que vuela en arco hasta el compañero
  const g = ctx, f = z.t / z.life, p = rkOut(f), x = z.sx + (z.tx - z.sx) * p - cx, y = z.sy + (z.ty - z.sy) * p - cy, h = Math.sin(f * Math.PI) * 60;
  g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 4, 12, 6, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.save(); g.translate(x, y - h); g.rotate(f * TAU); hcirc(0, 0, 11, '#f8fafc', '#94a3b8', 1.5); g.restore();
  hcirc(x, y - h - 2, 7.5, '#d1d5db', '#64748b', 1.2); hcirc(x, y - h - 4, 1.8, '#64748b'); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - 2.5, y - h - 5, 2.5, 1.2, -0.5, 0, TAU); g.fill();   // campana
  if (f > 0.95 && !z._cf) { z._cf = 1; cfSteam(z.tx, z.ty, 6, true); rkRing(z.tx, z.ty, 6, 40, 0.3, 3, CF_HEAL, 0); rfx({ k: 'cffood', x: z.tx, y: z.ty - 20, tx: z.tx, ty: z.ty - 50, n: Math.floor(Math.random() * 3), life: 0.9, rot: 0 }); }
}
function cfPieFx(t) { const S = salidaDe(P) || P; rfx({ k: 'cfpie', x: S.x, y: S.y, tx: t.x, ty: t.y, life: 0.32 }); }
function cfPieSplat(x, y) { const low = OPT.fx === 'bajo', n = low ? 14 : 24; for (let i = 0; i < n; i++) { const a = i * 2.39996 + rand(-0.3, 0.3), p = i < 5 ? 3 + i % 2 : i < 10 ? 5 : i < 12 ? 2 : i % 2, v = p === 2 ? rand(20, 60) : p > 2 ? rand(90, 210) : rand(80, 330); rfx({ k: 'cfcream', x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, z: 6, vz: p > 2 ? rand(170, 290) : rand(70, 230), g: 620, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.25, life: p > 1 ? rand(1.1, 1.5) : rand(0.5, 0.95), s: p === 2 ? rand(11, 14) : p > 2 ? rand(8, 11) : rand(6, 13), p, r: rand(0, TAU) }); } kfx({ k: 'cfsplat', x, y, r: 100, life: 4, seed: Math.random() * 50 }); rkGlow(x, y, 90, 0.2, '255,251,235'); game.shake = Math.max(game.shake, 5); }

// ---------------------------------------------------------------- Gran banquete (ulti): la mesa servida
function drawCfBanquet(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, R = z.r, k = Math.min(1, t / 0.35) * Math.min(1, (z.life - t) / 0.6), open = rkBack(Math.min(1, t / 0.4));
  if (!z._cf) { z._cf = 1; if (!t3Mio(z.o || P)) { rkGlow(z.x, z.y, 260, 0.4, CF_GOLD); rkRing(z.x, z.y, 10, 520, 0.8, 8, CF_GOLD, 0); } cfSteam(z.x, z.y, 14, true); game.shake = Math.max(game.shake, 7); }
  // mantel de cuadros rojos y blancos (redondo)
  const MT = (t3Mio(z.o || P) && artGet('fx-mantel-solo')) || artGet('fx-mantel'), vapor = () => { if (Math.random() < 0.4 * k) cfSteam(z.x + rand(-R * 0.6, R * 0.6), z.y + rand(-R * 0.6, R * 0.6), 1, false);
    if (Math.random() < 0.15 * k) for (const Q of players) if (!Q.dead && !(Q === (z.o || P) && t3Mio(Q)) && d2(Q.x, Q.y, z.x, z.y) < R * R) rfx({ k: 'cffood', x: z.x + Math.cos(z.t * 9) * 80, y: z.y + Math.sin(z.t * 9) * 80, ...cfHacia(Q), n: Math.floor(Math.random() * 3), life: 0.7, rot: Math.random() * TAU }); g.globalAlpha = 1; };
  if (MT) { const re = acSuave(z.life - t, 0, 0.45), s = R * 1.09 * Math.max(0.02, open) * re, k = Math.min(1, t / 0.07) * Math.min(1, re * 3); g.save(); g.globalAlpha = 0.45 * k; g.drawImage(cdSoft('0,0,0'), x - s * 1.12 + 5, y - s * 1.1 + 9, s * 2.24, s * 2.24); g.globalAlpha = k; g.translate(x, y); g.rotate((1 - Math.min(1, open)) * -1.8 + (1 - re) * 1.2); g.drawImage(MT, -s, -s, s * 2, s * 2); g.restore(); vapor(); return; }   // mesa modelada (arte/enseres.py)
  g.save(); g.globalAlpha = 0.55 * k; g.translate(x, y); g.scale(open, open); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
  const c = 26; for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) { g.fillStyle = (i + j) & 1 ? '#fef2f2' : '#dc2626'; g.fillRect(i * c, j * c, c, c); }
  g.restore(); g.globalAlpha = 0.9 * k; g.strokeStyle = '#7f1d1d'; g.lineWidth = 3; efCirc(g, x, y, R * open);
  // fuentes con comida que humean, repartidas por el mantel
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, d = R * 0.55 * open; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; g.globalAlpha = k; hcirc(px, py, 16, '#f8fafc', '#94a3b8', 1.5); g.save(); g.translate(px, py); cfFood(g, i % 3, 9); g.restore(); }
  g.globalAlpha = k; hcirc(x, y, 22 * open, '#f8fafc', '#94a3b8', 2); g.save(); g.translate(x, y); g.scale(1.3, 1.3); cfFood(g, 0, 9); g.restore();   // el plato fuerte en el centro
  vapor();
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawChefGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'cfsplat' && !(o._f3 && o._f3 === T3.f)) { const f = o.t / o.life, k = Math.min(1, o.t / 0.1) * (1 - f * f), x = o.x - cx, y = o.y - cy, N = artGet('fx-nata'); if (N) { const u = Math.min(1, o.t / 0.16), s = o.r * 2 * (0.35 + 0.65 * rkOut(u)) * (1 + (u >= 1 ? 0.04 * Math.exp(-(o.t - 0.16) * 8) * Math.cos((o.t - 0.16) * 30) : 0)); g.save(); g.translate(x, y); g.globalAlpha = 0.3 * Math.min(1, k * 2); g.drawImage(cdSoft('24,14,4'), -s * 0.46 + 5, -s * 0.46 + 8, s, s); g.rotate(o.seed); g.globalAlpha = Math.min(1, k * 2.2); g.imageSmoothingQuality = 'high'; g.drawImage(N, -s / 2, -s / 2, s, s); g.restore(); continue; } g.globalAlpha = 0.75 * k; g.fillStyle = '#fef3c7'; ckBlob(g, x, y, o.r * 0.7, o.seed, 18, 0.18); g.fill(); g.fillStyle = '#fffbeb'; ckBlob(g, x - 6, y - 6, o.r * 0.4, o.seed + 3, 12, 0.2); g.fill(); g.fillStyle = '#dc2626'; g.beginPath(); g.arc(x + 4, y - 2, 6, 0, TAU); g.fill(); }   // nata con la guinda
  g.globalAlpha = 1;
  for (const z of zones) if (z.type === 'banquet') drawCfBanquet(z, cx, cy);
}
function drawChefAir(cx, cy) {
  const g = ctx;
  for (const z of zones) if (z.type === 'plate') drawCfPlate(z, cx, cy);
  for (const o of RFX) { if (o._f3 && o._f3 === T3.f) continue;
    if (o.t < 0 || o.k.charCodeAt(0) !== 99 || o.k.charCodeAt(1) !== 102) continue;   // solo las 'cf…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'cfsteam') { const yy = y - o.t * 40, al = Math.sin(Math.min(1, f) * Math.PI) * 0.45; g.globalAlpha = al; const L = []; for (let i = 6; i >= 0; i--) { const q = i / 6; L.push([x + Math.sin(q * 6 + o.t * 5 + o.ph) * 4, yy - q * o.s * 2]); } g.fillStyle = `rgb(${CF_STEAM})`; g.fill(efTrazo(L, 5, 3)); }
    else if (o.k === 'cfslice') { g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 2.5 * (1 - f) + 0.5; const L = 14 + f * 6; efPua(g, x - Math.cos(o.a) * L, y - Math.sin(o.a) * L, x + Math.cos(o.a) * L, y + Math.sin(o.a) * L); }
    else if (o.k === 'cfstars') { const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } if (!(e.stun > 0)) efAturde(g, e.x - cx, e.y - cy - e.r + 3); g.globalAlpha = 1; }
    else if (o.k === 'cfsmell') { const Q = o.o; gpAromas(g, o, (Q ? Q.x : o.x) - cx, (Q ? Q.y : o.y) - cy, f); }   // el olor llega hasta donde cura
    else if (o.k === 'cffood') { const q3 = T3.on && !T3.no, p = q3 ? f ** 1.5 : rkOut(f), px = o.x + (o.tx - o.x) * p - cx + (q3 ? Math.sin(p * Math.PI) * (Math.abs(o.x - o.tx) < 30 ? 58 : 0) : 0), py = o.y + (o.ty - o.y) * p - cy - Math.sin(p * Math.PI) * (q3 && o.y > o.ty - 30 ? 44 : 30);   // llega en curva por un lado: encima de la cara no se veía a quién curaba
      g.save(); g.translate(px, py); g.rotate(o.rot + f * 4); const co = acSuave(f, Math.abs(o.x - o.tx) < 50 ? 0.46 : 0.68, Math.abs(o.x - o.tx) < 50 ? 0.72 : 0.98); g.globalAlpha = q3 ? 1 : 1 - Math.max(0, f - 0.8) * 5; cfFood(g, o.n, q3 ? 14 * (0.5 + 0.5 * acSuave(f, 0, 0.2)) * (1 - co) + 0.1 : 8.5); g.restore(); if (f > 0.9 && !o.done) { o.done = 1; rkGlow(o.tx, o.ty, 26, 0.18, CF_HEAL); } }
    else if (o.k === 'cfpie') { const p = f, px = o.x + (o.tx - o.x) * p - cx, py = o.y + (o.ty - o.y) * p - cy - Math.sin(p * Math.PI) * 50; g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(o.x + (o.tx - o.x) * p - cx, o.y + (o.ty - o.y) * p - cy, 10, 5, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.save(); g.translate(px, py); const mod = t3Cosa('tarta', g, 0, 0, f * 6, 30 * (1 + 0.3 * Math.sin(p * Math.PI))); g.rotate(f * 8); if (mod) { } else if (artGet('fx-p-chef')) acPieza('fx-p-chef', 4, 11, 0, 0, 10.5 * (1 + 0.35 * Math.sin(p * Math.PI)), 0); else { const N = artGet('fx-nata'), e = 1 + 0.35 * Math.sin(p * Math.PI); g.scale(e, e); hcirc(0, 0, 17, '#c26a1c', '#6b3410', 1.5); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; hcirc(Math.cos(a) * 16, Math.sin(a) * 16, 3.1, '#dd8a30', '#7a3f12', 0.8); } if (N) { const w = N.width; g.save(); g.beginPath(); g.arc(0, 0, 14.5, 0, TAU); g.clip(); g.drawImage(N, w * 0.3, w * 0.3, w * 0.42, w * 0.42, -16, -16, 32, 32); g.restore(); } else { hcirc(0, 0, 8.5, '#fef3c7'); hcirc(0, 0, 3, '#dc2626'); } } g.restore(); }
    else if (o.k === 'cfcream') { const yy = y - o.z; { const N = artGet('fx-natap'); if (N && o.p !== undefined) { const w = N.width / 6, h = Math.max(0, o.z || 0), e = o.s * 2 * (1 + h * 0.006); g.globalAlpha = 0.28 * Math.min(1, (1 - f) * 3); g.fillStyle = '#1c0f04'; g.beginPath(); g.ellipse(x + 2 + h * 0.25, y + 3 + h * 0.3, o.s * 0.8, o.s * 0.55, 0, 0, TAU); g.fill(); g.globalAlpha = Math.min(1, (1 - f) * 5); g.save(); g.translate(x, yy); g.rotate(o.p < 2 ? Math.atan2(o.vy || 0, o.vx || 1) : o.r + (h > 0 ? f * 9 : 0)); g.drawImage(N, o.p * w, 0, w, N.height, -e, -e, e * 2, e * 2); g.restore(); g.globalAlpha = 1; continue; } } g.globalAlpha = Math.min(1, (1 - f) * 3); const va = Math.atan2(o.vy || 0, o.vx || 1); g.fillStyle = '#bfa77c'; g.beginPath(); g.ellipse(x + 0.8, yy + 1.2, o.s * 1.45, o.s, va, 0, TAU); g.fill(); g.fillStyle = '#fbf3df'; g.beginPath(); g.ellipse(x, yy, o.s * 1.4, o.s * 0.92, va, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - o.s * 0.35, yy - o.s * 0.35, o.s * 0.3, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;
}
