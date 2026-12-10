'use strict';
// =============================================================== Kaiju: Space Godzilla (6.º estilo, se elige en el vestuario)
// El de «Godzilla vs. SpaceGodzilla» (1994): azul marino, dos grandes racimos de cristal en los hombros, colmillos y
// cresta de cristal. Saca su fuerza de las torres de cristal que planta en la Tierra.
//  · Pasiva «Torres de cristal»: al andar va sembrando cristales (6 como mucho). Cada cristal que tiene cerca le da
//    +10 % de daño y le manda energía a los hombros por un hilo de luz.
//  · Clic: zarpazos con esquirlas de cristal; el 3.º hace brotar cristales debajo de los enemigos.
//  · Habilidad: Rayo corona, un rayo dorado trenzado con una hebra de energía de cristal.
//  · C: Vuelo de cristal: se encierra en un capullo de cristal, vuela hasta el cursor sin que le toquen y al caer
//    revienta el suelo y planta dos cristales.
//  · Ulti: Campo de cristales: ocho torres enormes brotan en corro, lanzan rayos a los mobs y también cuentan para la
//    pasiva; al acabar estallan.
// Cristales y torres son zonas 'evoz' (fx 'sgcrys' / 'sgtower'), así llegan al invitado. Campos sincronizados del
// jugador: sgN (cristales enlazados), sgFly (segundos de vuelo que quedan), sgFx/sgFy y sgTx/sgTy. Prefijo `sg`.
const SG_V = '196,181,253', SG_PK = '240,171,252', SG_G = '255,190,80', SG_W = '255,255,255', SG_FLY_T = 0.75;
GZ_STYLES.push(['sg', 'Space Godzilla', 'Del espacio: va sembrando cristales al andar y cada cristal cercano le da +10 % de daño. Rayo corona trenzado, vuelo encerrado en cristal y un campo de torres de cristal que lanzan rayos.']);
GZ_LOOK.sg = { body: '#24375e', dark: '#0b1226', plate: '#c7cdf7', pline: '#2a2566', glow: '#fff3c4', gc: SG_G, eye: '#fbbf24', lglow: '#fff7d6', lgc: SG_G };
GZ_SH.sg = { tw: 13, tl: 14.5, tail: 11.5, tk: 1.1, leg: [7.5, 6, 9.5], arm: 5.5, claw: 4.5, ps: 0.95, head: 'sg' };
GZ_CH.sg = SG_G;

// ================================================================ cristales del suelo (pasiva)
const sgMax = Q => Q.sgLeg ? 9 : 6;
const sgRange = Q => 300 * (Q.sgRangeK || 1);
const sgIsCrys = z => z.type === 'evoz' && (z.fx === 'sgcrys' || z.fx === 'sgtower');
function sgPlant(x, y, quiet) {   // brota un cristal del suelo; si ya hay demasiados, se rompe el más viejo
  if (obstacleAt(x, y)) return;
  const mine = zones.filter(z => z.o === P && z.fx === 'sgcrys' && z.t < z.life - 0.5).sort((a, b) => b.t - a.t);
  while (mine.length >= sgMax(P)) { const z = mine.shift(); z.life = z.t + 0.45; }
  zones.push({ type: 'evoz', fx: 'sgcrys', x, y, r: 24, t: 0, life: 30 + (P.sgLong || 0), tick: 0, dps: 0, slow: 0, col: '#c4b5fd', seed: Math.floor(Math.random() * 1000) });
  kfx({ k: 'sgcrack', x, y, r: 46, life: 6, seed: Math.random() * 100 });
  rkGlow(x, y, 60, 0.3, SG_V);
  if (!quiet) { for (let i = 0; i < 6; i++) rkChunk(x, y, Math.random() * TAU, rand(80, 180), i % 2 ? '#a5b4fc' : '#3b3a6e'); kjDust(x, y, 26, 0.7); sfx('gqcrys'); }
}
function sgLinked(Q) {   // cristales y torres de Q que le dan fuerza
  const R2 = sgRange(Q) ** 2, out = [];
  for (const z of zones) if (sgIsCrys(z) && z.o === Q && z.t > 0.3 && z.t < z.life - 0.45 && d2(z.x, z.y, Q.x, Q.y) < R2) out.push(z);
  return out;
}
function sgShoulder(Q, sd) { const K = gzK(Q), a = Q.angle, ca = Math.cos(a), sa = Math.sin(a); return { x: Q.x + ca * 3 * K - sa * sd * 12 * K, y: Q.y + sa * 3 * K + ca * sd * 12 * K }; }

// ================================================================ clic: zarpazos con esquirlas de cristal
function sgMelee(R, base) {
  if (P.sgFly > 0) return true;
  const c = P.c, big = (P.gzCombo = (P.gzCombo + 1) % 3) === 0;
  const hits = coneHit(R * (big ? 1.1 : 1), c.arc, base * 0.8 * (big ? 1.3 : 1) * (P.sgClaw || 1), c.knock * (big ? 1.4 : 1), false);
  rfx({ k: 'sgclaw', x: P.x, y: P.y, o: P, a: P.angle, R, life: big ? 0.3 : 0.22, big: big ? 1 : 0, fl: P.swing || 1 });
  const ca = Math.cos(P.angle), sa = Math.sin(P.angle);
  if (OPT.fx !== 'bajo') for (let i = 0; i < (big ? 7 : 4); i++) { const a = P.angle + rand(-0.9, 0.9), v = rand(160, 320); rfx({ k: 'sgshard', x: P.x + ca * R * 0.5, y: P.y + sa * R * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.05, life: rand(0.35, 0.6), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(3, 5.5) }); }
  for (const e of hits) skImpact(e.x, e.y, big ? 0.85 : 0.55, SG_V, 0);
  if (big) {   // el 3.º golpe hace brotar cristales debajo de los que ha tocado
    game.shake = Math.max(game.shake, 5);
    for (const e of hits.slice(0, 4)) { const ex = e.x, ey = e.y; rfx({ k: 'sgspike', x: ex, y: ey, life: 0.7, s: rand(14, 18), seed: Math.random() * 100 }); kfx({ k: 'sgcrack', x: ex, y: ey, r: 30, life: 2.5, seed: Math.random() * 100 }); if (!e.dead) stun(e, 0.4); }
    if (hits.length) sfx('gqcrys');
  }
  sfx('claw'); return true;
}

// ================================================================ habilidad: Rayo corona
function sgAb(base) {
  if (P.sgFly > 0) { P.abCd = 0.2; return; }
  P.breath = Object.assign(base, { t: 1.1, total: 1.1, pal: 'gold', wide: 0.85, fireT: 2.4, sg: 1, eye: 19 * gzK(P), taper: 110 }); sfx('charge', 1.1);
}
function sgBeam(Q, b, cx, cy, w, fade) {   // rayo dorado con dos hebras trenzadas (oro y cristal) que giran a lo largo
  const g = ctx, e = b.eye || 14, a = b.ang, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, ox = Q.x + ux * e - cx, oy = Q.y + uy * e - cy, L = b.len || 0, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.globalAlpha = fade * 0.28; g.strokeStyle = `rgb(${SG_G})`; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + ux * L, oy + uy * L); g.stroke();   // halo
  g.globalAlpha = fade * 0.85; g.strokeStyle = '#ffd27a'; g.lineWidth = w * 0.55; g.stroke();
  g.globalAlpha = fade; g.strokeStyle = '#fffbe8'; g.lineWidth = w * 0.22; g.stroke();   // núcleo
  const step = OPT.fx === 'bajo' ? 18 : 10;
  for (let s = 0; s < 2; s++) {   // las dos hebras: una dorada y otra de energía de cristal
    for (const [lw, col, al] of [[5, s ? `rgb(${SG_V})` : '#f59e0b', 0.45], [2, s ? '#f5f3ff' : '#fff1c2', 1]]) {
      g.globalAlpha = fade * al; g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (let d = 0; d <= L; d += step) { const amp = w * 0.62 * Math.min(1, d / 50), off = Math.sin(d * 0.05 - t * 24 + s * Math.PI) * amp, X = ox + ux * d + px * off, Y = oy + uy * d + py * off; d ? g.lineTo(X, Y) : g.moveTo(X, Y); }
      g.stroke();
    }
  }
  const pul = 1 + 0.22 * Math.sin(t * 36), ex = ox + ux * L, ey = oy + uy * L;   // punta
  g.globalAlpha = fade; g.drawImage(rkGlowSpr(SG_G), ex - w * 2.4 * pul, ey - w * 2.4 * pul, w * 4.8 * pul, w * 4.8 * pul); g.drawImage(rkGlowSpr(SG_W), ex - w * 0.7, ey - w * 0.7, w * 1.4, w * 1.4);
  g.globalAlpha = fade * 0.7; g.drawImage(rkGlowSpr(SG_G), ox - w * 1.6, oy - w * 1.6, w * 3.2, w * 3.2);   // boca
  g.restore();
  if (Math.random() < 0.5) rkSparks(Q.x + ux * (e + L), Q.y + uy * (e + L), 2, 220, Math.random() < 0.5 ? SG_G : SG_V);
  if (Math.random() < 0.25) kfx({ k: 'sgscorch', x: Q.x + ux * (e + L), y: Q.y + uy * (e + L), life: 3, r: w * 0.9 });
}

// ================================================================ C: Vuelo de cristal
function sgFlyStart() {
  const a = P.angle, tg = H.aim(420); let tx = tg.x, ty = tg.y; const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1;
  for (let k = 0; k < 30 && obstacleAt(tx, ty); k++) { tx -= dx / d * 14; ty -= dy / d * 14; }
  P.sgFly = SG_FLY_T; P.sgFx = P.x; P.sgFy = P.y; P.sgTx = tx; P.sgTy = ty; P.breath = null;
  rfx({ k: 'sgcocoon', x: P.x, y: P.y, life: 0.35, open: 0 });   // el cristal le envuelve
  rkGlow(P.x, P.y, 60, 0.25, SG_V); for (let i = 0; i < 8; i++) rkChunk(P.x, P.y, a + Math.PI + rand(-1.2, 1.2), rand(60, 160), i % 2 ? '#c7d2fe' : '#6d5bd0');
  kjDust(P.x, P.y, 40, 0.8); sfx('gqcrys'); sfx('dash');
}
function sgFlyTick(dt) {
  P.sgFly = Math.max(0, P.sgFly - dt);
  const f = 1 - P.sgFly / SG_FLY_T, k = f * f * (3 - 2 * f);
  P.x = P.sgFx + (P.sgTx - P.sgFx) * k; P.y = P.sgFy + (P.sgTy - P.sgFy) * k;
  if (OPT.fx !== 'bajo' && Math.random() < 0.8) { const a = Math.atan2(P.sgFy - P.sgTy, P.sgFx - P.sgTx) + rand(-0.5, 0.5), v = rand(60, 160); rfx({ k: 'sgshard', x: P.x + rand(-20, 20), y: P.y + rand(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.1, life: rand(0.3, 0.55), rot: Math.random() * TAU, vr: rand(-10, 10), s: rand(2.5, 4.5) }); }   // estela de esquirlas
  if (P.sgFly <= 0) sgLand();
}
function sgLand() {
  const x = P.x, y = P.y, R = 120;
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) { damageEnemy(e, 70 * P.wDmg * (P.sgFlyDmg || 1)); stun(e, 0.8); if (e.type !== 'jefe') { const d = Math.hypot(e.x - x, e.y - y) || 1; e.x += (e.x - x) / d * 40; e.y += (e.y - y) / d * 40; } }
  rfx({ k: 'sgcocoon', x, y, life: 0.5, open: 1 });   // el capullo revienta
  rkRing(x, y, 20, R + 30, 0.45, 8, SG_V, 0); rkGlow(x, y, 90, 0.3, SG_V);
  for (let i = 0; i < 14; i++) rfx({ k: 'sgshard', x, y, vx: Math.cos(i / 14 * TAU) * rand(200, 380), vy: Math.sin(i / 14 * TAU) * rand(200, 380), drag: 0.05, life: rand(0.45, 0.8), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(4, 7) });
  for (let i = 0; i < 3; i++) rfx({ k: 'sgspike', x: x + Math.cos(i * 2.1) * 55, y: y + Math.sin(i * 2.1) * 55, life: 0.8, s: rand(15, 20), seed: Math.random() * 100 });
  kfx({ k: 'sgcrack', x, y, r: 110, life: 6, seed: Math.random() * 100 });
  for (let i = 0; i < 8; i++) kjDust(x + rand(-40, 40), y + rand(-40, 40), 40, 1.1, rand(-120, 120), rand(-120, 120));
  const a = Math.random() * TAU; sgPlant(x + Math.cos(a) * 70, y + Math.sin(a) * 70, true); sgPlant(x - Math.cos(a) * 70, y - Math.sin(a) * 70, true);
  game.shake = Math.max(game.shake, 12); sfx('gqcrys'); sfx('punch');
}

// ================================================================ ulti: Campo de cristales
function sgUlt() {
  const R = 230, x0 = P.x, y0 = P.y, life = 10 + (P.evoUlt ? 4 : 0) + (P.sgUltLong || 0);
  banner('¡CAMPO DE CRISTALES!', ''); game.shake = Math.max(game.shake, 10); game.flash = Math.max(game.flash, 0.2);
  rkRing(x0, y0, 30, R + 60, 0.7, 10, SG_V, 0); rkGlow(x0, y0, 130, 0.35, SG_V); sfx('ult', 'kaiju');
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + 0.2, tx = x0 + Math.cos(a) * R, ty = y0 + Math.sin(a) * R;
    later(0.15 + i * 0.09, () => {
      if (obstacleAt(tx, ty)) return;
      zones.push({ type: 'evoz', fx: 'sgtower', x: tx, y: ty, r: 34, t: 0, life, tick: 0, dps: 0, slow: 0, col: '#c4b5fd', seed: i * 37 + 11, zap: 0.4 + i * 0.07 });
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, tx, ty) < (75 + e.r) ** 2) { damageEnemy(e, 90 * P.wDmg); stun(e, 1); }
      kfx({ k: 'sgcrack', x: tx, y: ty, r: 80, life: life + 2, seed: i * 13 });
      rkGlow(tx, ty, 90, 0.35, SG_V); rkRing(tx, ty, 10, 90, 0.4, 6, SG_V, 0);
      for (let k = 0; k < 8; k++) rkChunk(tx, ty, Math.random() * TAU, rand(120, 240), k % 2 ? '#c7d2fe' : '#4c3a9e');
      kjDust(tx, ty, 44, 1); game.shake = Math.max(game.shake, 7); sfx('gqcrys');
    });
  }
  if (P.evoUlt) H.heal(0.2);
}
function sgTowerTick(z, dt) {   // cada torre lanza un rayo al mob más cercano
  z.zap -= dt; if (z.zap > 0 || z.t > z.life - 0.5) return;
  z.zap = 0.6; const e = nearestEnemy(z.x, z.y, 280); if (!e) return;
  damageEnemy(e, 25 * P.wDmg); e.slow = Math.max(e.slow || 0, 0.6);
  const tx = z.x - 3, ty = z.y - 30;   // sale de la punta de la torre
  rfx({ k: 'sgzap', x: tx, y: ty, x1: e.x, y1: e.y, life: 0.22, seed: Math.random() * 100 }); rkSparks(e.x, e.y, 3, 200, SG_V); skImpact(e.x, e.y, 0.4, SG_V, 0);
  if (Math.random() < 0.3) sfx('zap');
}
function sgTowerBreak(z) {   // al acabar, la torre estalla
  if (z._br) return; z._br = 1;
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (95 + e.r) ** 2) damageEnemy(e, 80 * P.wDmg);
  rkGlow(z.x, z.y, 110, 0.4, SG_V); rkRing(z.x, z.y, 10, 110, 0.45, 6, SG_V, 0);
  for (let k = 0; k < 12; k++) rfx({ k: 'sgshard', x: z.x, y: z.y - 10, vx: Math.cos(k / 12 * TAU) * rand(180, 340), vy: Math.sin(k / 12 * TAU) * rand(180, 340), drag: 0.05, life: rand(0.5, 0.9), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(5, 8) });
  game.shake = Math.max(game.shake, 6); sfx('gqcrys');
}

// ================================================================ tick (anfitrión)
function sgTick(dt) {
  if (P.sgFly > 0) sgFlyTick(dt);
  // la pasiva: siembra cristales al andar
  if (P._sgLX === undefined) { P._sgLX = P.x; P._sgLY = P.y; P._sgD = 120; }
  const mv = Math.hypot(P.x - P._sgLX, P.y - P._sgLY); P._sgLX = P.x; P._sgLY = P.y;
  if (!(P.sgFly > 0) && mv < 60) { P._sgD += mv; if (P._sgD > 240 * (P.sgEvery || 1)) { P._sgD = 0; const a = P.angle + Math.PI + rand(-0.6, 0.6), d = 34 * gzK(P); sgPlant(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d); } }
  // cuántos le dan fuerza
  const L = sgLinked(P), n = Math.min(P.sgLeg ? 12 : 10, L.length), prev = P.sgN || 0;
  P.sgN = n; P.sgPow = n * (0.1 + (P.sgRes || 0));
  if (n > prev && n >= 2) addText(P.x, P.y - 58, `Cristales ×${n}  +${Math.round(P.sgPow * 100)} %`, '#ddd6fe', 13, true, 0.8);
  // torres de la ulti; los cristales enlazados disparan con el Rayo corona (evolución)
  for (const z of zones) if (z.o === P && z.fx === 'sgtower') { if (z.t < z.life - 0.45) sgTowerTick(z, dt); else sgTowerBreak(z); }
  const b = P.breath;
  if (P.evoAb && b && b.sg && b.phase === 'fire') {
    P._sgRes = (P._sgRes || 0) - dt;
    if (P._sgRes <= 0) { P._sgRes = 0.3; for (const z of L) { if (z.fx !== 'sgcrys') continue; const e = nearestEnemy(z.x, z.y, 350); if (!e) continue; damageEnemy(e, 14 * P.wDmg); rfx({ k: 'sgzap', x: z.x - 2, y: z.y - 16, x1: e.x, y1: e.y, life: 0.18, seed: Math.random() * 100, gold: 1 }); } }
  }
}

// ================================================================ dibujo de la ficha
function sgShardPlate(x, y, ang, s, fill, line, glow, gc, up) {   // placa dorsal de cristal: prisma alargado, translúcido, con arista y punta rosa
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (up) ctx.scale(1 + up * 0.5, 1 + up * 0.5);
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow; ctx.drawImage(rkGlowSpr(gc), -s * 2.4, -s * 2.4, s * 4.8, s * 4.8); ctx.restore(); }
  const w = s * 0.62;
  ctx.beginPath(); ctx.moveTo(s * 1.7, 0); ctx.lineTo(s * 0.5, -w); ctx.lineTo(-s * 0.9, -w * 0.75); ctx.lineTo(-s * 1.1, 0); ctx.lineTo(-s * 0.9, w * 0.75); ctx.lineTo(s * 0.5, w); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 1.7, 0); ctx.lineTo(s * 0.5, -w); ctx.lineTo(-s * 0.9, -w * 0.75); ctx.lineTo(-s * 1.1, 0); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();   // cara iluminada
  ctx.beginPath(); ctx.moveTo(s * 1.7, 0); ctx.lineTo(s * 0.5, w); ctx.lineTo(-s * 0.9, w * 0.75); ctx.lineTo(-s * 1.1, 0); ctx.closePath(); ctx.fillStyle = 'rgba(40,30,110,.35)'; ctx.fill();   // cara en sombra
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-s * 1.1, 0); ctx.lineTo(s * 1.7, 0); ctx.stroke();   // arista
  ctx.fillStyle = '#f5d0fe'; ctx.beginPath(); ctx.moveTo(s * 1.7, 0); ctx.lineTo(s * 1.1, -w * 0.45); ctx.lineTo(s * 1.1, w * 0.45); ctx.closePath(); ctx.fill();   // punta rosada
  ctx.restore();
}
function sgPrism(g, bx, by, a, L, w, al, lit) {   // un prisma de cristal visto desde arriba (para los hombros): cara clara, cara oscura y núcleo
  const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, b0 = L * 0.1;
  g.globalAlpha = al;
  g.fillStyle = '#5b4bb8'; g.beginPath(); g.moveTo(bx + px * w, by + py * w); g.lineTo(bx + ca * L * 0.75 + px * w * 0.85, by + sa * L * 0.75 + py * w * 0.85); g.lineTo(bx + ca * L, by + sa * L); g.lineTo(bx + ca * b0, by + sa * b0); g.closePath(); g.fill();
  g.fillStyle = lit ? '#f3f0ff' : '#c9c3fb'; g.beginPath(); g.moveTo(bx - px * w, by - py * w); g.lineTo(bx + ca * L * 0.75 - px * w * 0.85, by + sa * L * 0.75 - py * w * 0.85); g.lineTo(bx + ca * L, by + sa * L); g.lineTo(bx + ca * b0, by + sa * b0); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(20,14,60,.9)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(bx + px * w, by + py * w); g.lineTo(bx + ca * L * 0.75 + px * w * 0.85, by + sa * L * 0.75 + py * w * 0.85); g.lineTo(bx + ca * L, by + sa * L); g.lineTo(bx + ca * L * 0.75 - px * w * 0.85, by + sa * L * 0.75 - py * w * 0.85); g.lineTo(bx - px * w, by - py * w); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(bx + ca * b0, by + sa * b0); g.lineTo(bx + ca * L, by + sa * L); g.stroke();
  g.fillStyle = '#f0abfc'; g.beginPath(); g.arc(bx + ca * L * 0.92, by + sa * L * 0.92, w * 0.32, 0, TAU); g.fill();   // punta rosada
}
// los dos racimos de los hombros: miran hacia fuera y un poco hacia atrás; brillan más cuantos más cristales tenga enlazados
const SG_SH = [[0.0, 14.5, 3.6], [-0.55, 12, 3], [0.5, 10, 2.7], [-1.0, 8.5, 2.4], [0.95, 8, 2.2]];
function sgShoulders(x, y, a, t, Q, o) {
  const g = ctx, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, n = Q ? Q.sgN || 0 : 3, chg = Q && Q.breath ? 1 : 0;
  for (const sd of [-1, 1]) {
    const bx = x + ca * 2 + px * sd * 11.5, by = y + sa * 2 + py * sd * 11.5, base = a + sd * Math.PI / 2 - sd * 0.35;
    g.save(); g.globalCompositeOperation = 'lighter'; const gl = 0.18 + Math.min(1, n / 6) * 0.35 + chg * 0.35 + 0.06 * Math.sin(t * 4 + sd); g.globalAlpha = gl; g.drawImage(rkGlowSpr(chg ? SG_G : SG_V), bx - 22, by - 22, 44, 44); g.restore();
    g.save();
    const order = SG_SH.slice().sort((p, q) => q[1] - p[1]);   // los grandes debajo
    for (const [da, L, w] of order) sgPrism(g, bx, by, base + da * sd, L, w, 1, da * sd < 0);
    g.restore();
    if (n > 0 || chg) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 + 0.3 * Math.sin(t * 9 + sd * 2); g.drawImage(rkGlowSpr(SG_W), bx - 4, by - 4, 8, 8); g.restore(); }
  }
}
function sgHead(hx, hy, a, L, fill, t) {   // cabeza ancha con dos colmillos curvos hacia delante y cresta de cristal
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-4, -6.4); ctx.quadraticCurveTo(5, -6.6, 8.6, -2.6); ctx.quadraticCurveTo(9.6, 0, 8.6, 2.6); ctx.quadraticCurveTo(5, 6.6, -4, 6.4); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = L.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(5.5, 0, 3.6, 4, 0, 0, TAU); ctx.fill();   // hocico
  for (const sd of [-1, 1]) {   // colmillos de marfil
    ctx.beginPath(); ctx.moveTo(4.5, sd * 4.6); ctx.quadraticCurveTo(10, sd * 7.4, 12.5, sd * 4.2); ctx.quadraticCurveTo(9.5, sd * 5.2, 6.2, sd * 3.4); ctx.closePath();
    ctx.fillStyle = '#efe7d2'; ctx.fill(); ctx.strokeStyle = '#3b3326'; ctx.lineWidth = 0.7; ctx.stroke();
  }
  for (const [u, v, l, w] of [[-2.5, 0, 7, 2.2], [-1, -2.4, 5, 1.6], [-1, 2.4, 5, 1.6]]) sgPrism(ctx, u, v, Math.PI + v * 0.14, l, w, 1, v <= 0);   // cresta de cristal hacia atrás
  ctx.restore();
}
function sgBody(x, y, a, t, Q, L, o) {   // pecho con escamas cristalinas claras
  const g = ctx, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
  g.save(); g.fillStyle = 'rgba(165,180,252,.22)'; g.strokeStyle = 'rgba(199,210,254,.35)'; g.lineWidth = 0.7;
  for (let r2 = -1; r2 <= 1; r2++) for (let k = 0; k < 3; k++) { const u = 3 + k * 3.4, v = r2 * 4.2 + (k % 2) * 1.2, X = x + ca * u + px * v, Y = y + sa * u + py * v; g.beginPath(); for (let i = 0; i < 6; i++) { const aa = a + i * TAU / 6; i ? g.lineTo(X + Math.cos(aa) * 1.9, Y + Math.sin(aa) * 1.9) : g.moveTo(X + Math.cos(aa) * 1.9, Y + Math.sin(aa) * 1.9); } g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function sgHeadHook(hx, hy, a, t, Q, L, o) { const ca = Math.cos(a), sa = Math.sin(a); sgShoulders(hx - ca * 13, hy - sa * 13, a, t, Q, o); }

// ================================================================ suelo y aire por jugador
function sgGround(Q, cx, cy) {
  const g = ctx;
  if (Q.sgFly > 0) {   // la sombra se queda en el suelo mientras vuela
    const f = 1 - Q.sgFly / SG_FLY_T, h = Math.sin(f * Math.PI), x = Q.x - cx + h * 18, y = Q.y - cy + h * 26;
    g.save(); g.globalAlpha = 0.45 - h * 0.15; g.fillStyle = '#05050f'; g.beginPath(); g.ellipse(x, y, 44 * (1 - h * 0.25), 30 * (1 - h * 0.25), Q.angle, 0, TAU); g.fill(); g.restore();
  }
  if (Q.breath && Q.breath.phase === 'charge' && Math.random() < 0.5) { const s = sgShoulder(Q, Math.random() < 0.5 ? -1 : 1); rkSparks(s.x, s.y, 1, 90, SG_G); }
}
function sgAir(Q, cx, cy) {   // hilos de energía de cada cristal a los hombros; el capullo de cristal en vuelo
  const g = ctx, t = game.t, chg = Q.breath && Q.breath.phase === 'charge', lo = OPT.fx === 'bajo';
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const z of sgLinked(Q)) {
    if (z.fx === 'sgtower') continue;
    const tw = false, sd = ((z.x - Q.x) * -Math.sin(Q.angle) + (z.y - Q.y) * Math.cos(Q.angle)) < 0 ? -1 : 1, s = sgShoulder(Q, sd);
    const x0 = z.x - cx - 3, y0 = z.y - cy - (tw ? 30 : 16), x1 = s.x - cx, y1 = s.y - cy, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const k = Math.min(1, (z.t - 0.3) * 3), col = chg ? SG_G : SG_V, wob = (u) => Math.sin(u * 9 - t * 7 + z.seed) * 6 * Math.sin(u * Math.PI);
    g.globalAlpha = k * (chg ? 0.5 : 0.22); g.strokeStyle = `rgb(${col})`; g.lineWidth = chg ? 4 : 2.5; g.beginPath();
    for (let i = 0; i <= 10; i++) { const u = i / 10, w = wob(u), X = x0 + dx * u + nx * w, Y = y0 + dy * u + ny * w; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke();
    g.globalAlpha = k * (chg ? 0.8 : 0.45); g.strokeStyle = chg ? '#fff4cc' : '#ede9fe'; g.lineWidth = 1; g.stroke();
    const nm = lo ? 1 : chg ? 4 : 2;   // motas de energía que viajan hacia los hombros
    for (let m = 0; m < nm; m++) { const u = ((t * (chg ? 1.6 : 0.7) + m / nm + z.seed * 0.013) % 1), w = wob(u), X = x0 + dx * u + nx * w, Y = y0 + dy * u + ny * w, r = (chg ? 7 : 5) * (0.6 + 0.4 * Math.sin(u * Math.PI)); g.globalAlpha = k * 0.9; g.drawImage(rkGlowSpr(col), X - r, Y - r, r * 2, r * 2); g.drawImage(rkGlowSpr(SG_W), X - r * 0.3, Y - r * 0.3, r * 0.6, r * 0.6); }
  }
  g.restore();
  if (Q.breath && Q.breath.phase === 'charge') {   // la boca junta energía dorada en espiral
    const b = Q.breath, prog = 1 - b.t / b.total, K = gzK(Q), mx = Q.x + Math.cos(Q.angle) * 21 * K - cx, my = Q.y + Math.sin(Q.angle) * 21 * K - cy, r = (5 + prog * 14) * (1 + 0.12 * Math.sin(t * 40));
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 + prog * 0.6; g.drawImage(rkGlowSpr(SG_G), mx - r * 2, my - r * 2, r * 4, r * 4); g.drawImage(rkGlowSpr(SG_W), mx - r * 0.5, my - r * 0.5, r, r);
    g.strokeStyle = '#ffe9a8'; g.lineWidth = 1.4; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16, aa = t * 10 + k * Math.PI + u * 5, rr = r * 2.4 * (1 - u); i ? g.lineTo(mx + Math.cos(aa) * rr, my + Math.sin(aa) * rr) : g.moveTo(mx + Math.cos(aa) * rr, my + Math.sin(aa) * rr); } g.stroke(); }
    g.restore();
  }
  if (Q.sgFly > 0) sgCocoon(g, Q.x - cx, Q.y - cy, Q.angle, 1, t, 1 - Q.sgFly / SG_FLY_T);
}
function sgCocoon(g, x, y, a, al, t, f) {   // capullo de cristal (prisma hexagonal alargado) alrededor del kaiju
  const K = 1.857, Lh = 34 * K * 0.62, Wh = 22 * K * 0.62, ca = Math.cos(a), sa = Math.sin(a);
  g.save(); g.translate(x, y); g.rotate(a);
  const pts = [[Lh, 0], [Lh * 0.45, -Wh], [-Lh * 0.45, -Wh], [-Lh, 0], [-Lh * 0.45, Wh], [Lh * 0.45, Wh]];
  g.globalAlpha = 0.18 * al; g.fillStyle = '#c7d2fe'; g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath(); g.fill();
  for (let i = 0; i < 6; i++) { const [u0, v0] = pts[i], [u1, v1] = pts[(i + 1) % 6], nAng = Math.atan2((v0 + v1) / 2, (u0 + u1) / 2) + a, lit = 0.5 + 0.5 * Math.cos(nAng + 2.36); g.globalAlpha = (0.08 + lit * 0.22) * al; g.fillStyle = lit > 0.5 ? '#f5f3ff' : '#4338ca'; g.beginPath(); g.moveTo(0, 0); g.lineTo(u0, v0); g.lineTo(u1, v1); g.closePath(); g.fill(); }
  g.globalAlpha = 0.9 * al; g.strokeStyle = '#ede9fe'; g.lineWidth = 1.6; g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath(); g.stroke();
  g.lineWidth = 0.8; g.strokeStyle = 'rgba(237,233,254,.6)'; for (const [u, v] of pts) { g.beginPath(); g.moveTo(0, 0); g.lineTo(u, v); g.stroke(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.18 + 0.08 * Math.sin(t * 20)) * al; g.drawImage(rkGlowSpr(SG_V), -Lh * 1.2, -Lh * 1.2, Lh * 2.4, Lh * 2.4);
  const sx = (f * 3 % 1) * Lh * 2 - Lh; g.globalAlpha = 0.6 * al; g.drawImage(rkGlowSpr(SG_W), sx - 8, -Wh, 16, Wh * 2);   // reflejo que recorre el cristal
  g.restore();
}

// ================================================================ zonas: cristal y torre (dibujo determinista)
function sgSpire(g, x, y, s, rot, al, glow, seed, tower) {   // prisma hexagonal de cristal visto desde arriba y un poco de lado: base, laterales, tapa en punta y sombra larga
  const h = tower ? 1.15 : 0.85, ox = -0.42 * s * h, oy = -0.75 * s * h, tr = 0.6, light = -2.36, B = [], T = [];
  for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; B.push([x + Math.cos(a) * s, y + Math.sin(a) * s]); T.push([x + ox + Math.cos(a) * s * tr, y + oy + Math.sin(a) * s * tr]); }
  const AX = x + ox * 1.55, AY = y + oy * 1.55;
  g.globalAlpha = 0.45 * al; g.fillStyle = '#05050f'; g.beginPath(); g.moveTo(B[1][0], B[1][1]); g.lineTo(x + s * 1.2 * h + s * 0.6, y + s * 2 * h); g.lineTo(B[4][0], B[4][1]); g.closePath(); g.fill(); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();   // sombra larga hacia abajo a la derecha
  const sides = []; for (let i = 0; i < 6; i++) { const mid = rot + (i + 0.5) * TAU / 6; sides.push({ i, j: (i + 1) % 6, mid, d: Math.sin(mid) + Math.cos(mid) * 0.55 }); }
  sides.sort((p, q) => p.d - q.d);
  g.lineJoin = 'round';
  for (const sd of sides) {   // laterales del prisma
    const lit = 0.5 + 0.5 * Math.cos(sd.mid - light), [b0, b1, t0, t1] = [B[sd.i], B[sd.j], T[sd.i], T[sd.j]];
    g.globalAlpha = al; g.fillStyle = gzMix('#23195e', '#d9d3ff', Math.pow(lit, 1.3) * 0.9);
    g.beginPath(); g.moveTo(b0[0], b0[1]); g.lineTo(b1[0], b1[1]); g.lineTo(t1[0], t1[1]); g.lineTo(t0[0], t0[1]); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(16,10,48,.8)'; g.lineWidth = 1; g.stroke();
    g.globalAlpha = al * 0.35; g.strokeStyle = '#ede9fe'; g.lineWidth = 0.8; g.beginPath(); g.moveTo((b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2); g.lineTo((t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2); g.stroke();   // veta
  }
  for (let i = 0; i < 6; i++) {   // tapa en punta, más clara
    const j = (i + 1) % 6, mid = rot + (i + 0.5) * TAU / 6, lit = 0.5 + 0.5 * Math.cos(mid - light);
    g.globalAlpha = al; g.fillStyle = gzMix('#5b4bc4', '#ffffff', Math.pow(lit, 1.2) * 0.9);
    g.beginPath(); g.moveTo(AX, AY); g.lineTo(T[i][0], T[i][1]); g.lineTo(T[j][0], T[j][1]); g.closePath(); g.fill(); g.strokeStyle = 'rgba(16,10,48,.7)'; g.lineWidth = 0.9; g.stroke();
  }
  const vi = Math.round((light - rot) / (TAU / 6)) % 6, k = (vi + 6) % 6;   // arista que mira a la luz, de la base a la punta
  g.globalAlpha = al; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(B[k][0], B[k][1]); g.lineTo(T[k][0], T[k][1]); g.lineTo(AX, AY); g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = al * glow * 0.8; g.drawImage(rkGlowSpr(SG_V), x + ox * 0.5 - s * 1.5, y + oy * 0.5 - s * 1.5, s * 3, s * 3);
  g.globalAlpha = al * Math.min(1, glow * 1.5); g.drawImage(rkGlowSpr(SG_PK), AX - s * 0.4, AY - s * 0.4, s * 0.8, s * 0.8); g.drawImage(rkGlowSpr(SG_W), AX - s * 0.16, AY - s * 0.16, s * 0.32, s * 0.32);
  g.restore();
}
function sgCluster(g, x, y, s, seed, al, glow, tower) {   // la grande y 3-4 pequeñas alrededor
  const n = 3, sats = [];
  for (let i = 0; i < n; i++) { const a = seed * 0.7 + i * TAU / n + skHash(i, seed) * 0.8, d = s * (0.85 + skHash(i + 4, seed) * 0.35); sats.push([x + Math.cos(a) * d * 0.9, y + Math.sin(a) * d * 0.9, s * (0.32 + skHash(i + 9, seed) * 0.16), seed + i]); }
  sats.sort((p, q) => p[1] - q[1]);
  for (const [sx, sy, ss, sd] of sats) if (sy < y) sgSpire(g, sx, sy, ss, sd, al, glow * 0.6, sd, tower);
  sgSpire(g, x, y, s, seed, al, glow, seed, tower);
  for (const [sx, sy, ss, sd] of sats) if (sy >= y) sgSpire(g, sx, sy, ss, sd, al, glow * 0.6, sd, tower);
}
SKZ.sgcrys = function sgCrysDraw(z, x, y) {
  const g = ctx, end = z.life - z.t, grow = z.t < 0.4 ? rkBack(z.t / 0.4) : end < 0.45 ? 1 + (0.45 - end) * 0.5 : 1, al = end < 0.45 ? Math.max(0, end / 0.45) : 1;
  if (end < 0.45 && !z._sh) { z._sh = 1; for (let i = 0; i < 8; i++) rfx({ k: 'sgshard', x: z.x, y: z.y - 8, vx: Math.cos(i / 8 * TAU) * rand(120, 240), vy: Math.sin(i / 8 * TAU) * rand(120, 240), drag: 0.05, life: rand(0.4, 0.7), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(3, 6) }); rkGlow(z.x, z.y, 40, 0.2, SG_V); }
  const Q = z.o, on = Q && !Q.dead && d2(z.x, z.y, Q.x, Q.y) < sgRange(Q) ** 2 ? 1 : 0, glow = 0.25 + on * 0.3 + 0.12 * Math.sin(game.t * 3 + z.seed);
  g.save(); sgCluster(g, x, y, 18 * grow, z.seed || 1, al, glow, false); g.restore();
};
SKZ.sgtower = function sgTowerDraw(z, x, y) {
  const g = ctx, end = z.life - z.t, grow = z.t < 0.35 ? rkBack(z.t / 0.35) : end < 0.45 ? 1 + (0.45 - end) * 0.8 : 1, al = end < 0.45 ? Math.max(0, end / 0.45) : 1;
  g.save();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.18 + 0.06 * Math.sin(game.t * 4 + z.seed)); g.drawImage(rkGlowSpr(SG_V), x - 90, y - 90, 180, 180); g.globalCompositeOperation = 'source-over';   // luz en el suelo
  sgCluster(g, x, y, 32 * grow, z.seed || 1, al, 0.55 + 0.15 * Math.sin(game.t * 6 + z.seed), true);
  g.globalCompositeOperation = 'lighter'; const k = 0.5 + 0.5 * Math.sin(game.t * 5 + z.seed);   // anillo de energía que sube y baja
  g.globalAlpha = al * 0.5 * k; g.strokeStyle = `rgb(${SG_V})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x - 3, y - 6 - k * 14, 26 * (1 - k * 0.4), 14 * (1 - k * 0.4), 0, 0, TAU); g.stroke();
  g.restore();
};

// ================================================================ partículas propias (prefijo sg)
aiReg('sg', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'sgshard') { if (!o.s) return; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.globalAlpha = 1 - f; g.fillStyle = '#ddd6fe'; g.beginPath(); g.moveTo(o.s, 0); g.lineTo(-o.s * 0.5, -o.s * 0.45); g.lineTo(-o.s * 0.5, o.s * 0.45); g.closePath(); g.fill(); g.fillStyle = '#6d5bd0'; g.beginPath(); g.moveTo(o.s, 0); g.lineTo(-o.s * 0.5, o.s * 0.45); g.lineTo(-o.s * 0.2, 0); g.closePath(); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.5; g.drawImage(rkGlowSpr(SG_V), -o.s * 1.5, -o.s * 1.5, o.s * 3, o.s * 3); g.restore(); }
    else if (k === 'sgclaw') {   // tres zarpazos de luz violeta con borde blanco
      const a = o.a, R = o.R, Q = o.o, ox = Q ? Q.x - o.x + x : x, oy = Q ? Q.y - o.y + y : y, sw = rkOut(Math.min(1, f * 3)), fl = o.fl;
      g.save(); g.translate(ox, oy); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        const rr = R * (0.72 + i * 0.12), a0 = -fl * 0.65 + i * 0.1, a1 = a0 + fl * 1.3 * sw;
        g.globalAlpha = (1 - f) * 0.45; g.strokeStyle = `rgb(${SG_V})`; g.lineWidth = o.big ? 12 : 8; g.beginPath(); g.arc(0, 0, rr, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
        g.globalAlpha = 1 - f; g.strokeStyle = '#f5f3ff'; g.lineWidth = o.big ? 3 : 2; g.stroke();
      }
      g.restore();
    }
    else if (k === 'sgspike') {   // cristal que brota debajo de un mob y se rompe
      const grow = f < 0.2 ? rkBack(f / 0.2) : 1, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      if (f > 0.7 && !o._sh) { o._sh = 1; for (let i = 0; i < 5; i++) rfx({ k: 'sgshard', x: o.x, y: o.y, vx: Math.cos(i * 1.26) * rand(100, 200), vy: Math.sin(i * 1.26) * rand(100, 200), drag: 0.05, life: rand(0.3, 0.5), rot: Math.random() * TAU, vr: rand(-14, 14), s: rand(3, 5) }); }
      g.save(); sgCluster(g, x, y, o.s * grow, o.seed, al, 0.5, false); g.restore();
    }
    else if (k === 'sgzap') {   // rayo de una torre (o de un cristal) al mob
      const x1 = o.x1 - o.x + x, y1 = o.y1 - o.y + y, dx = x1 - x, dy = y1 - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, al = 1 - f, col = o.gold ? SG_G : SG_V;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8, j = i && i < 8 ? (skHash(i, o.seed) - 0.5) * 22 : 0; pts.push([x + dx * u + nx * j, y + dy * u + ny * j]); }
      for (const [lw, c, aa] of [[7, `rgb(${col})`, 0.35], [2.2, '#faf5ff', 1]]) { g.globalAlpha = al * aa; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.stroke(); }
      g.globalAlpha = al; g.drawImage(rkGlowSpr(col), x1 - 14, y1 - 14, 28, 28); g.drawImage(rkGlowSpr(col), x - 10, y - 10, 20, 20);
      g.restore();
    }
    else if (k === 'sgcocoon') {   // el capullo se forma (open 0) o revienta (open 1)
      g.save(); g.globalCompositeOperation = 'lighter';
      if (!o.open) { const r = 80 * (1 - rkOut(f)) + 30; g.globalAlpha = (1 - f) * 0.8; g.strokeStyle = '#ede9fe'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
      else { const r = 30 + rkOut(f) * 90; g.globalAlpha = (1 - f) * 0.5; g.drawImage(rkGlowSpr(SG_V), x - r, y - r, r * 2, r * 2); g.strokeStyle = '#faf5ff'; g.lineWidth = 3 * (1 - f); g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + 0.5; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
      g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'sgcrack') {   // grietas en estrella con luz violeta en el fondo
      g.save(); g.globalAlpha = 0.6 * (f > 0.8 ? (1 - f) / 0.2 : 1); g.strokeStyle = '#0d0a1f'; g.lineWidth = 2; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + skHash(i, o.seed), L = o.r * (0.6 + skHash(i + 1, o.seed) * 0.6); g.beginPath(); g.moveTo(x + Math.cos(a) * o.r * 0.32, y + Math.sin(a) * o.r * 0.32); g.lineTo(x + Math.cos(a) * L * 0.62 + Math.sin(a) * 3, y + Math.sin(a) * L * 0.5 - Math.cos(a) * 3); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.45 - f * 0.8); g.drawImage(rkGlowSpr(SG_V), x - o.r * 0.7, y - o.r * 0.7, o.r * 1.4, o.r * 1.4);
      g.restore();
    }
    else if (o.k === 'sgscorch') { g.save(); g.globalAlpha = 0.5 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.4, y - o.r * 1.4, o.r * 2.8, o.r * 2.8); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.6 - f * 1.5); g.drawImage(rkGlowSpr(SG_G), x - o.r, y - o.r, o.r * 2, o.r * 2); g.restore(); }
  },
});

// ================================================================ registro en GZ_X y GZ_KIT
GZ_X.sg = { speed: () => 1.1, armor: () => 1, melee: sgMelee, ab: sgAb, ult: sgUlt, tick: sgTick, beam: sgBeam, body: sgBody, head: sgHeadHook, headShape: sgHead, plateFn: sgShardPlate, ground: sgGround, air: sgAir, gc: SG_G, plate: 1 };
GZ_KIT.sg = { perks: [
    { id: 'sg_dura', name: 'Cristales duraderos', max: 3, desc: 'Los cristales duran 10 s más.', apply: () => { P.sgLong = (P.sgLong || 0) + 10; } },
    { id: 'sg_reso', name: 'Resonancia', max: 3, desc: 'Cada cristal enlazado da un 3 % más de daño.', apply: () => { P.sgRes = (P.sgRes || 0) + 0.03; } },
    { id: 'aliento', name: 'Rayo corona prolongado', max: 3, desc: 'El Rayo corona dura 1 s más.', apply: () => { P.beamExtra += 1; } },
    { id: 'sg_red', name: 'Red de cristal', max: 2, desc: 'Los cristales te dan fuerza desde un 25 % más lejos.', apply: () => { P.sgRangeK = (P.sgRangeK || 1) + 0.25; } },
    { id: 'sg_garra', name: 'Garras de cristal', max: 3, desc: '+20 % de daño de los zarpazos.', apply: () => { P.sgClaw = (P.sgClaw || 1) + 0.2; } },
    { id: 'sg_siembra', name: 'Siembra rápida', max: 2, desc: 'Plantas cristales un 25 % antes al andar.', apply: () => { P.sgEvery = (P.sgEvery || 1) * 0.75; } } ],
  leg: { id: 'leg', name: 'Rey del espacio', desc: 'Puedes tener 9 cristales a la vez y la fuerza que dan llega hasta +120 %.', apply: () => { P.sgLeg = true; } },
  sec: ['Vuelo de cristal', 9, 'Te encierras en cristal y vuelas hasta el cursor sin que te toquen. Al caer revientas el suelo y plantas dos cristales.', () => sgFlyStart()],
  ab: ['Cristales resonantes', 'Mientras disparas el Rayo corona, cada cristal enlazado lanza rayos al mob más cercano.', () => {}],
  ult: ['Fortaleza de cristal', 'Las torres del Campo de cristales duran 4 s más y te curan un 20 % al aparecer.', () => {}] };
