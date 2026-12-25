'use strict';
// =============================================================== Bakugo (My Hero Academia) — personaje nuevo, id `bakugo`
// Katsuki Bakugo: su sudor es nitroglicerina y la hace estallar con las palmas.
//  · Ficha: pelo rubio ceniza de pinchos, antifaz negro con borde naranja, ojos rojos y cejas de enfado, traje negro con
//    la X naranja en la espalda y los guanteletes-granada en los brazos (el derecho con la anilla).
//  · Disparo: explosiones de las palmas (mano alterna): bola de fuego corta que revienta con humo.
//  · Habilidad «AP Shot»: junta las manos y dispara un rayo explosivo concentrado en línea, que atraviesa.
//  · C «Granada aturdidora» (evolución): fogonazo blanco que ciega y aturde a los de alrededor.
//  · Ulti «Howitzer Impact»: sale disparado girando dentro de un tornado de explosiones hacia donde apuntas y cae
//    con una explosión enorme.
// Campos sincronizados: bkHand (mano), bkUlt/bkSX/bkSY/bkTX/bkTY (ulti), bkAp (AP Shot, para el dibujo). Prefijo `bk`.
const BK_O = '249,115,22', BK_Y = '253,224,71', BK_W = '255,247,237', BK_ULT = 1.0;

// ---------------------------------------------------------------- explosión de Bakugo (fuego + humo + chispas)
function bkBoom(x, y, R, big) {
  rkGlow(x, y, R * 1.3, big ? 0.3 : 0.16, BK_O); rkGlow(x, y, R * 0.6, 0.1, BK_W);
  rkRing(x, y, R * 0.2, R, big ? 0.4 : 0.25, big ? 7 : 3, BK_Y, big ? 4 : 0);
  const n = OPT.fx === 'bajo' ? (big ? 6 : 2) : (big ? 12 : 4);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.random() * R * 0.5; rfx({ k: 'bkfire', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * R * 1.6, vy: Math.sin(a) * R * 1.6, s: R * rand(0.35, 0.6), life: rand(0.3, 0.5) * (big ? 1.4 : 1) }); }
  rkSparks(x, y, big ? 16 : 5, big ? 520 : 300, BK_Y);
  for (let i = 0; i < (big ? 6 : 2); i++) kjDust(x + rand(-R, R) * 0.4, y + rand(-R, R) * 0.4, R * (big ? 0.5 : 0.4), big ? 1.1 : 0.7);
  if (big) kfx({ k: 'bkscorch', x, y, life: 3, s: R / 40 });
}

// ---------------------------------------------------------------- ficha
function bkGauntlet(x, y, s, pin, glow) {   // guantelete-granada visto desde arriba
  ctx.save(); ctx.translate(x, y);
  hell(0, 0, 8.5, 6.2, 0, '#3f3f46', '#0c0a09', 1.4);
  for (const k of [-3.5, 3.5]) hrect(k - 1, -6, 2, 12, `rgb(${BK_O})`);
  hrect(-8, -1.2, 16, 2.4, '#18181b');
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-2, -3, 4, 1.4, -0.2, 0, TAU); ctx.fill();
  if (pin) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6; efCirc(ctx, -9, s * 5.5, 3.4); hrect(-7, s * 3.6 - 1, 3, 2, '#a16207'); }
  ctx.restore();
  hhand(x + 9, y, SKIN.claro, '#c08457', 4.3);
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow; ctx.drawImage(rkGlowSpr(BK_O), x + 9 - 12, y - 12, 24, 24); ctx.restore(); }
}
HEROES.bakugo = { head: SKIN.claro, suit: '#1c1917', line: '#0c0a09', fist: SKIN.claro,
  back(g) {   // la X naranja del traje en la espalda
    const r = g.r;
    ctx.strokeStyle = `rgb(${BK_O})`; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.15, s * r * 1.05); ctx.lineTo(-r * 1.05, -s * r * 0.55); ctx.stroke(); }
    ctx.lineCap = 'butt';
  },
  weapon(g) {
    const r = g.r, Q = g.o.pl, hand = Q ? (Q.bkHand || 1) : 1, b = g.rc * 5, ap = Q && Q.bkAp > 0, ult = Q && Q.bkUlt > 0;
    if (ap) { bkGauntlet(12, -4, -1, false, 0.9); bkGauntlet(12, 4, 1, true, 0.9); return; }   // manos juntas para el AP Shot
    for (const s of [-1, 1]) bkGauntlet(9 - (s === hand ? b : 0), s * r * 0.95, s, s > 0, ult ? 0.8 : s === hand ? g.rc : 0);
  },
  top(g) {   // pelo rubio ceniza de pinchos
    const r = g.r;
    spikyHair(r * 0.92, '#e8dfa8', 10, 0.3, 1.25, '#8d8460', 1.2);
    ctx.save(); ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.86, 1.25, TAU - 1.25); ctx.closePath(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,240,.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.4, r * 0.45, r * 0.18, -0.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(141,132,96,.7)'; ctx.lineWidth = 1; for (let k = 0; k < 7; k++) { const a = 1.3 + k * 0.6; ctx.beginPath(); ctx.moveTo(-r * 0.1, 0); ctx.lineTo(-r * 0.1 + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); ctx.stroke(); }
    ctx.restore();
    for (let k = -1; k <= 1; k++) hpoly([[r * 0.3, k * r * 0.2 - 3], [r * 0.5, k * r * 0.24], [r * 0.3, k * r * 0.2 + 3]], '#e8dfa8', '#8d8460', 0.8);   // flequillo de pinchos
  },
  face(g) {   // antifaz negro con borde naranja, ojos rojos y cejas de enfado
    const r = g.r;
    hpoly([[r * 0.48, -r * 0.62], [r * 0.78, -r * 0.42], [r * 0.82, 0], [r * 0.78, r * 0.42], [r * 0.48, r * 0.62], [r * 0.55, 0]], '#0c0a09', `rgb(${BK_O})`, 1.3);
    for (const s of [-1, 1]) { hcirc(r * 0.68, s * r * 0.3, 1.9, '#dc2626'); hcirc(r * 0.69, s * r * 0.3, 0.7, '#fff'); }
    ctx.strokeStyle = '#8d8460'; ctx.lineWidth = 1.6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.6, s * r * 0.5); ctx.lineTo(r * 0.76, s * r * 0.14); ctx.stroke(); }
  } };

// ---------------------------------------------------------------- disparo: explosiones de las palmas
AIB.bkblast = {
  draw(b, x, y) {
    const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, fl = 0.85 + 0.15 * Math.sin(game.t * 50 + b.sd);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 3; k >= 0; k--) { const s = (18 - k * 3) * fl; g.globalAlpha = 0.5 - k * 0.1; g.drawImage(rkGlowSpr(k ? BK_O : BK_Y), x - ux * k * 7 - s, y - uy * k * 7 - s, s * 2, s * 2); }
    g.globalAlpha = 1; g.drawImage(rkGlowSpr(BK_W), x - 5, y - 5, 10, 10);
    g.restore();
  },
  hit(b, e) { bkBoom(e.x, e.y, 36, false); },
};
function bkShoot() {
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (P.c.fireRate * P.rateMult);
  P.bkHand = -(P.bkHand || 1);
  const a = P.angle, hx = P.x + Math.cos(a) * 20 - Math.sin(a) * P.bkHand * 11, hy = P.y + Math.sin(a) * 20 + Math.cos(a) * P.bkHand * 11;
  bulletOut(hx, hy, a + rand(-0.04, 0.04), 760, P.c.dmg * P.wDmg, { life: 0.42, r: 8, color: '#f97316', knock: 9, style: 'bkblast', sd: Math.random() * 9 });
  bkBoom(hx + Math.cos(a) * 6, hy + Math.sin(a) * 6, 16, false);   // fogonazo en la palma
  P.recoil = 1; sfx('boom'); stats.shots++;
  return true;
}

// ---------------------------------------------------------------- AP Shot (clic derecho)
function bkApShot() {
  const a = P.angle, L = 420 * (P.bkEvoAb ? 1.25 : 1), sx = P.x + Math.cos(a) * 22, sy = P.y + Math.sin(a) * 22;
  let ex = sx + Math.cos(a) * L, ey = sy + Math.sin(a) * L;
  for (let k = 0; k < 40 && losBlocked(sx, sy, ex, ey); k++) { ex -= Math.cos(a) * 10; ey -= Math.sin(a) * 10; }
  const dx = ex - sx, dy = ey - sy, d = Math.hypot(dx, dy) || 1;
  for (const e of enemies) {
    if (e.dead) continue; const f = clamp(((e.x - sx) * dx + (e.y - sy) * dy) / (d * d), 0, 1);
    if (d2(e.x, e.y, sx + dx * f, sy + dy * f) > (22 + e.r) ** 2) continue;
    onHit(e, 75 * P.wDmg * (P.bkEvoAb ? 1.3 : 1), dx / d, dy / d, 30); bkBoom(e.x, e.y, 30, false); if (P.bkLeg && !e.dead) applyDot(e, 18 * P.wDmg, 3, '#f97316');
  }
  P.bkAp = 0.35;
  rfx({ k: 'bkap', x: sx, y: sy, x1: ex, y1: ey, life: 0.4, a });
  bkBoom(ex, ey, 50, false); rkGlow(sx, sy, 40, 0.15, BK_Y);
  P.recoil = 2; game.shake = Math.max(game.shake, 6); sfx('beam'); sfx('boom');
}

// ---------------------------------------------------------------- Granada aturdidora (C)
function bkStun() {
  const R = 175;
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { stun(e, 1.3); damageEnemy(e, 30 * P.wDmg); }
  rfx({ k: 'bkflash', x: P.x, y: P.y, life: 0.85, R });
  rkRing(P.x, P.y, 20, R, 0.35, 6, '255,255,255', 0); rkGlow(P.x, P.y, R * 0.7, 0.18, '255,255,255'); rkSparks(P.x, P.y, 14, 420, BK_Y);
  game.flash = Math.max(game.flash || 0, 0.12); game.shake = Math.max(game.shake, 5); sfx('boom'); sfx('zap');
}

// ---------------------------------------------------------------- Howitzer Impact (ulti)
function bkUlt() {
  const a = P.angle, d = Math.max(140, Math.min(400, P.aimX != null ? Math.hypot(P.aimX - P.x, P.aimY - P.y) : 300));
  let tx = P.x + Math.cos(a) * d, ty = P.y + Math.sin(a) * d;
  for (let k = 0; k < 40 && (obstacleAt(tx, ty) || losBlocked(P.x, P.y, tx, ty)); k++) { tx -= Math.cos(a) * 10; ty -= Math.sin(a) * 10; }
  P.bkUlt = BK_ULT; P.bkSX = P.x; P.bkSY = P.y; P.bkTX = clamp(tx, P.r, WORLD.w - P.r); P.bkTY = clamp(ty, P.r, WORLD.h - P.r); P.bkHit = 0; P.bkTr = 0;
  P.hurtCd = Math.max(P.hurtCd || 0, BK_ULT + 0.3);
  cutin('¡MUEREEEE!', 'Howitzer Impact');
  bkBoom(P.x, P.y, 46, false); kjDust(P.x, P.y, 26, 0.8); game.shake = Math.max(game.shake, 6); sfx('dash'); sfx('boom');
}
function bkUltImpact() {
  const x = P.x, y = P.y, R = 230 * (P.bkEvoUlt ? 1.2 : 1);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) { const d = Math.hypot(e.x - x, e.y - y) || 1; onHit(e, 180 * P.wDmg * (P.bkEvoUlt ? 1.25 : 1), (e.x - x) / d, (e.y - y) / d, 140); }
  bkBoom(x, y, R * 0.55, true);
  rfx({ k: 'bkmush', x, y, life: 1.2, R });
  rkRing(x, y, 30, R * 1.15, 0.55, 10, BK_O, 6); rkRing(x, y, 20, R * 0.9, 0.4, 4, BK_W, 0);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; kjDust(x + Math.cos(a) * 40, y + Math.sin(a) * 40, 26, 1.1, Math.cos(a) * 300, Math.sin(a) * 300); }
  game.shake = Math.max(game.shake, 20); game.flash = Math.max(game.flash || 0, 0.25); sfx('nuke');
}
function bkTick(dt) {
  for (const b of bullets) if (b.style === 'bkblast' && !b.dead && !b.bkE && b.life <= dt * 1.5) { b.bkE = 1; bkBoom(b.x, b.y, 26, false); }   // la bola revienta al final de su recorrido
  if (P.bkAp > 0) P.bkAp = Math.max(0, P.bkAp - dt);
  if (P.bkUlt > 0) {
    P.bkUlt = Math.max(0, P.bkUlt - dt); const el = BK_ULT - P.bkUlt;
    if (el > 0.2 && el < 0.78) {   // vuela girando hacia el blanco
      const q = rkOut(Math.min(1, (el - 0.2) / 0.55)); P.x = P.bkSX + (P.bkTX - P.bkSX) * q; P.y = P.bkSY + (P.bkTY - P.bkSY) * q;
      P.bkTr = (P.bkTr || 0) + dt; if (P.bkTr > 0.06) { P.bkTr = 0; const a = Math.random() * TAU; bkBoom(P.x + Math.cos(a) * 26, P.y + Math.sin(a) * 26, 22, false); }
    }
    if (el >= 0.78 && !P.bkHit) { P.bkHit = 1; P.x = P.bkTX; P.y = P.bkTY; pushOutWalls(P); bkUltImpact(); }
  }
}

// ---------------------------------------------------------------- dibujo
aiReg('bk', {
  air(o, f, x, y, g) {
    if (o.k === 'bkfire') {   // bola de fuego que se abre y se vuelve humo
      const t = o.t, px = x + o.vx * t * (1 - f * 0.6) * 0.35, py = y + o.vy * t * (1 - f * 0.6) * 0.35, s = o.s * (0.6 + f * 0.9);
      if (o._sd === undefined) o._sd = Math.random() * 7;
      if (!efFuego(g, px, py, s * 1.05, 0.06 + f * 0.8, o._sd)) { g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(BK_O), px - s, py - s, s * 2, s * 2); g.globalAlpha = 1; }
    } else if (o.k === 'bkap') {   // AP Shot: rayo concentrado con espiral
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), al = f < 0.1 ? f / 0.1 : 1 - (f - 0.1) / 0.9, w = 1 - f * 0.6, L = Math.hypot(x1 - x, y1 - y), ux = (x1 - x) / (L || 1), uy = (y1 - y) / (L || 1), nx = -uy, ny = ux;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      g.globalAlpha = al * 0.55; g.strokeStyle = `rgb(${BK_O})`; g.lineWidth = 26 * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
      g.globalAlpha = al; g.strokeStyle = `rgb(${BK_Y})`; g.lineWidth = 11 * w; g.stroke(); g.strokeStyle = `rgb(${BK_W})`; g.lineWidth = 4 * w; g.stroke();
      g.globalAlpha = al * 0.8; g.strokeStyle = `rgb(${BK_Y})`; g.lineWidth = 2; g.beginPath();   // espiral alrededor del rayo
      for (let s = 0; s <= L; s += 6) { const o2 = Math.sin(s * 0.09 - o.t * 60) * 15 * w; g.lineTo(x + ux * s + nx * o2, y + uy * s + ny * o2); } g.stroke();
      g.drawImage(rkGlowSpr(BK_Y), x - 26, y - 26, 52, 52);
      g.restore();
    } else if (o.k === 'bkflash') {   // granada aturdidora: magnesio que arde en blanco. Reventones cortos de fuego, corona de humo claro que la onda empuja y abre por el centro, agujas de luz y pavesas que chisporrotean al caer
      const R = o.R, low = OPT.fx === 'bajo', u = rkOut(Math.min(1, f * 2.3)), h = (i, s) => srnd(i, s + 1270); g.save(); g.translate(x, y);
      for (let i = 0, n = low ? 9 : 17; i < n; i++) { const a = i * TAU / n + h(i, 1) * 0.5, d = R * (0.3 + 0.56 * u) * (0.9 + 0.22 * h(i, 2)), v = clamp(f * 1.15 - 0.1 * h(i, 3), 0, 1), X = Math.cos(a) * d, Y = Math.sin(a) * d, w = R * (0.27 + 0.1 * h(i, 4)), q = 0.86 * (1 - v * v); if (v > 0.02) { g.globalAlpha = q * 0.62; g.drawImage(cdSoft('196,178,150'), X - w * 1.6, Y - w * 1.6, w * 3.2, w * 3.2); efBocanada(g, X, Y, w, 0.3 + v * 0.7, i % 3 ? '#f3e9d6' : '#d9b992', q * 0.8, i * 1.7); } }
      for (let i = 0, n = low ? 5 : 9; i < n; i++) { const a = i * TAU / n + 0.4 + h(i, 5) * 0.4, d = R * 0.56 * u, v = f * 2.1 - 0.16 * h(i, 6); if (v > 0 && v < 1) efFuego(g, Math.cos(a) * d, Math.sin(a) * d, R * (0.26 + 0.1 * h(i, 7)), v, i * 0.83, 0.95); }
      g.globalCompositeOperation = 'lighter'; const c = Math.max(0, 1 - f * 2.6), s1 = R * (0.7 + 0.75 * u); if (c > 0) { g.globalAlpha = c; g.drawImage(cdSoft('255,196,92'), -s1, -s1, s1 * 2, s1 * 2); g.globalAlpha = Math.min(1, c * 1.5); g.drawImage(cdSoft('255,255,255'), -s1 * 0.74, -s1 * 0.74, s1 * 1.48, s1 * 1.48); }
      const q = Math.min(1, f * 2); g.lineCap = 'round'; if (q < 1) for (let i = 0, n = low ? 14 : 34; i < n; i++) { const a = i * TAU / n + (h(i, 8) - 0.5) * 0.3, L = R * (0.62 + 0.6 * h(i, 9)), d1 = L * (0.35 + 0.75 * rkOut(q)), d0 = d1 - L * 0.5 * (1 - q), C = Math.cos(a), Z = Math.sin(a); g.globalAlpha = 1 - q * q; g.strokeStyle = i % 3 ? '#ffffff' : '#ffd070'; g.lineWidth = (3 + 4.5 * h(i, 10)) * (1 - q * 0.7); efPua(g, C * d0, Z * d0, C * d1, Z * d1); }
      if (f > 0.12) for (let i = 0, n = low ? 9 : 24; i < n; i++) { const w = clamp((f - 0.12) / 0.88 * (0.9 + 0.4 * h(i, 11)), 0, 1); if (w >= 1) continue; const a = i * 2.39996, d = R * (0.45 + 0.66 * h(i, 12)) * (0.6 + 0.4 * rkOut(w)), t = 0.55 + 0.45 * Math.sin(o.R + i * 2.7 + f * (38 + 20 * h(i, 13))), z = (5 + 8 * h(i, 14)) * (1 - w * 0.6) * t, X = Math.cos(a) * d, Y = Math.sin(a) * d; g.globalAlpha = (1 - w) * 0.9; g.drawImage(cdSoft('255,190,96'), X - z * 1.5, Y - z * 1.5, z * 3, z * 3); g.fillStyle = '#fffdf2'; g.beginPath(); for (let k = 0; k < 8; k++) { const b = k * TAU / 8 + i, r = k % 2 ? z * 0.2 : z; k ? g.lineTo(X + Math.cos(b) * r, Y + Math.sin(b) * r) : g.moveTo(X + r * Math.cos(b), Y + r * Math.sin(b)); } g.fill(); }
      g.restore();
    } else if (o.k === 'bkmush') {   // hongo de humo y fuego del Howitzer Impact (determinista)
      const R = o.R, sp = rkOut(Math.min(1, f * 1.8)), low = OPT.fx === 'bajo'; g.save();
      const c = Math.min(1, f / 0.05) * Math.max(0, 1 - f * 1.5); g.globalAlpha = 0.8 * c; g.drawImage(rkCuerpo('238,88,12'), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3);
      for (let i = 0; i < (low ? 6 : 13); i++) { const a = i * 2.39996 + 0.4, d = R * (0.2 + 0.62 * srnd(i, 4101)) * (0.45 + 0.55 * sp), v = f * 1.35 - 0.3 * srnd(i, 4102); if (v > 0) { if (v > 0.45) efBocanada(g, x + Math.cos(a) * d * 1.12, y + Math.sin(a) * d * 1.12 - 14 * v, R * (0.2 + 0.2 * v), v, i % 2 ? '#4b3a34' : '#6b5147', 0.62 * (1 - v), i * 1.3); efFuego(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.34 + 0.2 * srnd(i, 4103)), v, i * 0.77); } }
      efFuego(g, x, y, R * 0.8, f * 1.1, 3.3);
      g.globalCompositeOperation = 'lighter'; if (f < 0.22) { const q = 1 - f / 0.22; g.globalAlpha = q * 0.9; g.drawImage(rkGlowSpr('255,206,96'), x - R * 0.5, y - R * 0.5, R, R); }
      g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'bkscorch') { const s = o.s || 1; g.save(); g.globalAlpha = 0.6 * (1 - f * f); g.drawImage(rkGlowSpr('0,0,0'), x - 44 * s, y - 44 * s, 88 * s, 88 * s); g.globalAlpha = 1; efGrieta(g, x, y, 44 * s, Math.min(1, 2.2 * (1 - f)), (o.x * 7 + o.y) % 6, Math.min(1, f * 14)); g.restore(); }
  },
});
function bkAir(Q, cx, cy) {
  if (!(Q.bkUlt > 0)) return;
  const g = ctx, x = Q.x - cx, y = Q.y - cy, el = BK_ULT - Q.bkUlt;
  if (el > 0.78) return;
  const k0 = Math.min(1, el / 0.2), sp = el * 30;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.35 * k0; g.drawImage(rkGlowSpr(BK_O), x - 70, y - 70, 140, 140);
  for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 10; i++) {   // tornado de explosiones: dos brazos en espiral
    const q = i / 10, a = sp + arm * Math.PI + q * 2.4, rr = 12 + q * 40, s = (16 - q * 9) * k0;
    g.globalAlpha = (0.9 - q * 0.6) * k0; g.drawImage(rkGlowSpr(q < 0.3 ? BK_Y : BK_O), x + Math.cos(a) * rr - s, y + Math.sin(a) * rr - s, s * 2, s * 2);
  }
  g.restore();
  if (el > 0.2) {   // sombra lejos: va por el aire
    g.save(); g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 18, y + 30, 14, 7, 0, 0, TAU); g.fill(); g.restore();
  }
}
function bkGround(Q, cx, cy) {   // marca del objetivo de la ulti
  if (!(Q.bkUlt > 0) || BK_ULT - Q.bkUlt > 0.78) return;
  const g = ctx, x = Q.bkTX - cx, y = Q.bkTY - cy, p = (BK_ULT - Q.bkUlt) / 0.78;
  g.save(); g.globalAlpha = 0.7; g.strokeStyle = `rgb(${BK_O})`; g.lineWidth = 3; efAlcance(g, x, y, 230 * (1.1 - p * 0.3), 1.6);
  g.globalAlpha = 0.12 * p; g.fillStyle = `rgb(${BK_O})`; g.beginPath(); g.arc(x, y, 230 * (1.1 - p * 0.3), 0, TAU); g.fill();
  g.globalAlpha = 0.85; g.lineWidth = 2.5; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + game.t * 2; efPua(g, x + Math.cos(a) * 14, y + Math.sin(a) * 14, x + Math.cos(a) * 34, y + Math.sin(a) * 34); }
  g.restore();
}

AIX.bakugo = {
  shoot: bkShoot, ab: bkApShot, sec: bkStun, ult: bkUlt, tick: bkTick, air: bkAir, ground: bkGround,
  abEvo() { P.bkEvoAb = true; }, ultEvo() { P.bkEvoUlt = true; },
  bar() { return P.bkUlt > 0 ? [P.bkUlt / BK_ULT, '#f97316', 'Howitzer Impact'] : [1, '#fb923c', 'Explosiones']; },
};
