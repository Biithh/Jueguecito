'use strict';
// =============================================================== Mono dardero → 4 skins con kit propio (como las torres de Bloons TD 6)
//  · Mono ninja: traje y cinta rojos con las puntas al viento. Shurikens que giran y persiguen un poco; Bomba cegadora
//    (aturde), C = Sabotaje (frena a todos con humo morado) y ulti Gran maestro ninja (8 shurikens por lanzamiento).
//  · Mono francotirador: casco de camuflaje y rifle largo. Disparos instantáneos que atraviesan (trazadora, fogonazo y
//    casquillo); Tiro incapacitante (aturde y rebota), C = Metralla y ulti Francotirador de élite + caja de suministros.
//  · Mono bumerán: bumeranes de madera que vuelven; Turbo (bumeranes al rojo), C = Rebote de gujas de mob en mob y ulti
//    Señor de las gujas (gujas que giran a su alrededor).
//  · Súper mono: traje azul, capa roja y antifaz. Ráfagas láser muy rápidas; Plasma, C = Aniquilación (Terror tecnológico)
//    y ulti Avatar del sol (rayos de sol a los mobs más cercanos).
// Todas revientan a los mobs con el «¡POP!» del mono dardero. Mismo daño por segundo que el Mono. Prefijo `mq`.
const MQ_GOLD = '253,224,71', MQ_RED = '239,68,68', MQ_W = '255,255,255', MQ_SUN = '255,200,60', MQ_PLAS = '192,132,252', MQ_LAS = '255,90,120';
function mqPl(g) { return g.o && g.o.pl; }
function mqFire(rate) {   // espera común (mismas reglas que shootGun)
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (rate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * rateBonus()); stats.shots++; P.recoil = 1; P.lastShotT = game.t; return true;
}
function mqPopHit(b, e, small) {   // al reventar: el «¡POP!» del mono; si no, chispita
  if (e.dead) dmPop(e.x, e.y, e.r, (e.t && e.t.color) || '#ef4444', true);
  else if (!(e._mqT > game.t)) { e._mqT = game.t + 0.08; rfx({ k: 'dmpop', x: b.x, y: b.y, life: 0.14, s: small || 8, a: rand(0, TAU) }); }
}
function mqNear(x, y, R, skip) { let best = null, bd = R * R; for (const e of enemies) { if (e.dead || (skip && skip.includes(e))) continue; const d = d2(e.x, e.y, x, y); if (d < bd) { bd = d; best = e; } } return best; }

// ================================================================ fichas
function mqTailBack(g) { dmHeroBack(g); }
function mqShuriken(c, x, y, s, rot, col) {   // estrella ninja de 4 puntas con agujero
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? s * 0.42 : s; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(r, 0); } c.closePath();
  c.fillStyle = col || '#cbd5e1'; c.fill(); c.strokeStyle = '#1f2937'; c.lineWidth = Math.max(0.8, s * 0.12); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.lineTo(s * 0.23, -s * 0.23); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.lineTo(-s * 0.23, -s * 0.23); c.closePath(); c.fill();
  c.fillStyle = '#1f2937'; c.beginPath(); c.arc(0, 0, s * 0.16, 0, TAU); c.fill();
  c.restore();
}
// -- ninja
function mqNinTop(g) {
  dmHeroTop(g); const r = g.r, t = g.t;
  ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0.7, TAU - 0.7, false); ctx.stroke();   // cinta roja alrededor de la cabeza (la cara queda delante)
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 2.4, 3.6); ctx.stroke();
  for (const s of [-1, 1]) {   // puntas del nudo al viento
    const w = Math.sin(t * 9 + s) * 3; ctx.lineCap = 'round';
    ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(-r * 0.74, s * 1.5); ctx.quadraticCurveTo(-r * 1.3, s * 4 + w, -r * 1.75, s * 6 - w); ctx.stroke();
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.2; ctx.stroke();
  }
  hcirc(-r * 0.74, 0, 2.6, '#dc2626', '#7f1d1d', 1);   // nudo
}
function mqNinWeapon(g) {
  const r = g.r, rc = g.rc, pl = mqPl(g), gm = pl && pl.mqGM > 0, tx = 4 + rc * 13, ty = r * 0.75 - rc * 4;
  if (rc < 0.5) { if (gm) for (const k of [-0.6, 0, 0.6]) mqShuriken(ctx, tx + 4 + Math.cos(k) * 4, ty + Math.sin(k) * 6, 3.4, g.t * 6 + k, '#e5e7eb'); else mqShuriken(ctx, tx + 3, ty, 4, g.t * 2, '#cbd5e1'); }
  hhand(tx, ty, DM_FACE, DM_LINE, 3.6); hhand(8, -r * 0.7, DM_FACE, DM_LINE, 3.4);
}
HEROES.mqnin = { head: DM_FUR, suit: '#991b1b', line: DM_LINE, fist: DM_FACE, back: mqTailBack, weapon: mqNinWeapon, top: mqNinTop, face: dmHeroFace };
// -- francotirador
function mqSniTop(g) {
  dmHeroTop(g); const r = g.r;
  hell(-r * 0.2, 0, r * 0.82, r * 0.98, 0, '#4d5a2a', '#1f2610', 1.6);   // casco de camuflaje
  ctx.save(); ctx.beginPath(); ctx.ellipse(-r * 0.2, 0, r * 0.8, r * 0.96, 0, 0, TAU); ctx.clip();
  for (let i = 0; i < 6; i++) hell(-r * 0.2 + (skHash(i, 1) - 0.5) * r * 1.3, (skHash(i, 2) - 0.5) * r * 1.6, r * 0.25, r * 0.16, skHash(i, 3) * 3, i % 2 ? '#2f3a17' : '#7a6a3a');
  ctx.restore();
  ctx.strokeStyle = '#1f2610'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * 0.98, -0.9, 0.9); ctx.stroke();   // ala del casco
  hell(-r * 0.45, -r * 0.4, r * 0.28, r * 0.12, -0.6, 'rgba(255,255,255,.25)');
}
function mqSniWeapon(g) {   // rifle largo con mira, sujeto con las dos manos
  const r = g.r, rc = g.rc, back = rc * 5, y = r * 0.42, x0 = -2 - back;
  hrect(x0, y - 2.6, 12, 5.2, '#5b3a1e', '#1f1208', 1, 1.5);   // culata
  hrect(x0 + 10, y - 1.8, r * 2.5, 3.6, '#2d3436', '#0b0d0e', 1, 1);   // cañón
  hrect(x0 + 14, y - 4.6, 11, 3, '#111827', '#000', 0.8, 1); hcirc(x0 + 25, y - 3.1, 1.4, '#60a5fa');   // mira con lente
  hrect(x0 + 10 + r * 2.5 - 3, y - 2.4, 4, 4.8, '#111827');   // bocacha
  hhand(x0 + 8, y + 2, DM_FACE, DM_LINE, 3.4); hhand(x0 + 22, y + 1.5, DM_FACE, DM_LINE, 3.4);
}
HEROES.mqsni = { head: DM_FUR, suit: '#4d5a2a', line: DM_LINE, fist: DM_FACE, back: mqTailBack, weapon: mqSniWeapon, top: mqSniTop, face: dmHeroFace };
// -- bumerán
function mqRang(c, x, y, s, rot, hot) {   // bumerán de madera en V con franja roja
  c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#2a1607'; c.lineWidth = s * 0.62; c.beginPath(); c.moveTo(-s, s * 0.55); c.quadraticCurveTo(0, -s * 0.55, s, s * 0.55); c.stroke();
  c.strokeStyle = hot ? '#fb923c' : '#b7792f'; c.lineWidth = s * 0.42; c.stroke();
  c.strokeStyle = hot ? '#fff7ed' : '#dc2626'; c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(-s * 0.55, s * 0.2); c.quadraticCurveTo(0, -s * 0.28, s * 0.55, s * 0.2); c.stroke();
  c.restore();
}
function mqBumTop(g) {
  dmHeroTop(g); const r = g.r;
  ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-r * 0.9, -r * 0.7); ctx.lineTo(-r * 0.1, r * 0.95); ctx.stroke();   // correa de la bolsa de bumeranes
  mqRang(ctx, -r * 0.85, -r * 0.55, 5, 1.2, false);   // bumerán de recambio a la espalda
}
function mqBumWeapon(g) {
  const r = g.r, rc = g.rc, pl = mqPl(g), tx = 4 + rc * 13, ty = r * 0.75 - rc * 4, hot = pl && pl.mqTurbo > 0;
  if (rc < 0.4) mqRang(ctx, tx + 5, ty, 5.5, 0.6, hot);
  hhand(tx, ty, DM_FACE, DM_LINE, 3.6); hhand(8, -r * 0.7, DM_FACE, DM_LINE, 3.4);
}
HEROES.mqbum = { head: DM_FUR, suit: '#a16207', line: DM_LINE, fist: DM_FACE, back: mqTailBack, weapon: mqBumWeapon, top: mqBumTop, face: dmHeroFace };
// -- súper mono
function mqSupBack(g) {   // capa roja que ondea por detrás (y la cola debajo)
  dmHeroBack(g); const r = g.r, t = g.t, pl = mqPl(g), sun = pl && pl.mqSun > 0, w1 = Math.sin(t * 7) * 2.5, w2 = Math.sin(t * 7 + 1.4) * 2.5;
  ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.95); ctx.quadraticCurveTo(-r * 1.4, -r * 1.2 + w1, -r * 2.0, -r * 0.6 + w2); ctx.quadraticCurveTo(-r * 2.2, 0 + w1, -r * 2.0, r * 0.6 - w2); ctx.quadraticCurveTo(-r * 1.4, r * 1.2 - w1, -r * 0.1, r * 0.95); ctx.closePath();
  ctx.fillStyle = sun ? '#f59e0b' : '#dc2626'; ctx.fill(); ctx.strokeStyle = sun ? '#7c2d12' : '#450a0a'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (const k of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(-r * 0.4, k * r); ctx.lineTo(-r * 1.9, k * r * 1.3 + w1 * 0.5); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.8); ctx.quadraticCurveTo(-r * 1.3, -r * 1.05 + w1, -r * 1.85, -r * 0.55 + w2); ctx.stroke();
}
function mqSupFace(g) {
  dmHeroFace(g); const r = g.r, pl = mqPl(g), sun = pl && pl.mqSun > 0;
  ctx.fillStyle = sun ? '#b45309' : '#1d4ed8'; ctx.beginPath(); ctx.ellipse(r * 0.6, 0, r * 0.2, r * 0.5, 0, 0, TAU); ctx.fill();   // antifaz
  for (const s of [-1, 1]) { hell(r * 0.64, s * r * 0.24, r * 0.11, r * 0.12, 0, '#fff'); hcirc(r * 0.67, s * r * 0.22, r * 0.05, '#111'); }
}
function mqSupWeapon(g) {   // puños que brillan al disparar
  const r = g.r, rc = g.rc, pl = mqPl(g), hand = pl ? (pl.mqHand | 0) : 0, col = pl && pl.mqSun > 0 ? MQ_SUN : pl && pl.mqPlasma > 0 ? MQ_PLAS : MQ_LAS;
  for (const s of [-1, 1]) {
    const on = (s > 0) === !!hand, ext = on ? rc * 6 : 0, x = 10 + ext, y = s * r * 0.7;
    hhand(x, y, '#2563eb', '#172554', 3.8);
    if (on && rc > 0.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = rc; ctx.drawImage(rkGlowSpr(col), x - 9, y - 9, 18, 18); ctx.restore(); }
  }
}
function mqSupTop(g) { dmHeroTop(g); }
HEROES.mqsup = { head: DM_FUR, suit: '#2563eb', line: '#172554', fist: '#2563eb', back: mqSupBack, weapon: mqSupWeapon, top: mqSupTop, face: mqSupFace };

// ================================================================ NINJA
function mqNinShoot() {
  const c = P.c; if (!mqFire(c.fireRate)) return false;
  const gm = P.mqGM > 0, n = (gm ? 8 : 1) + P.extraProj, sp = gm ? 0.2 : 0.1, life = c.range * P.rangeMult / c.bulletSpeed;
  for (let i = 0; i < n; i++) {
    const a = P.angle + (i - (n - 1) / 2) * sp + rand(-0.02, 0.02);
    bulletOut(P.x + Math.cos(a) * 16, P.y + Math.sin(a) * 16, a, c.bulletSpeed, c.dmg * P.wDmg * (gm ? 0.45 : 1), { life, hitsLeft: 2 + P.pierce + (P.mqSharp || 0), r: 6, color: '#e5e7eb', knock: c.knock, style: 'skshur', homing: gm && P.evoUlt ? 6 : 1.5 + (P.mqSeek || 0) });
  }
  if (gm) rkRing(P.x + Math.cos(P.angle) * 18, P.y + Math.sin(P.angle) * 18, 6, 40, 0.18, 2, MQ_RED, 0);
  sfx('mqswish'); return true;
}
function mqNinAb() {   // Bomba cegadora: vuela, estalla en blanco y aturde
  const tg = H.aim(260), x0 = P.x, y0 = P.y, Q = P, R = 130 * (P.mqBomb || 1);
  rfx({ k: 'mqbomb', x: x0, y: y0, tx: tg.x, ty: tg.y, life: 0.32 }); sfx('throw');
  later(0.32, () => withPlayer(Q, () => {
    rfx({ k: 'mqflash', x: tg.x, y: tg.y, R, life: 0.5 }); rkGlow(tg.x, tg.y, R * 1.2, 0.25, MQ_W); rkRing(tg.x, tg.y, 10, R, 0.3, 4, MQ_W, 0);
    for (let i = 0; i < 8; i++) rkSmoke(tg.x + rand(-R, R) * 0.5, tg.y + rand(-R, R) * 0.5, rand(14, 24), rand(0.6, 1), 20);
    game.flash = Math.max(game.flash, 0.12); game.shake = Math.max(game.shake, 5);
    let strong = null;
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, tg.x, tg.y) < (R + e.r) ** 2) { onHit(e, 40 * P.wDmg, 0, 0, 0); stun(e, 1.5); rfx({ k: 'mqstar', x: e.x, y: e.y - e.r - 6, life: 1.5, o: e }); if (!strong || e.hp > strong.hp) strong = e; }
    if (P.evoAb && strong) { const e = strong; rfx({ k: 'mqsticky', x: e.x, y: e.y, o: e, life: 1.5 }); later(1.5, () => withPlayer(Q, () => { if (e.dead) return; explosionAt(e.x, e.y, 200 * P.wDmg, 90, '#f97316', true); })); }
    addText(tg.x, tg.y - 30, '¡FLASH!', '#ffffff', 18, true, 0.7); sfx('mqflash');
  }));
}
function mqSabotage() {   // C: humo morado sobre todos los mobs cercanos; van a la mitad de velocidad
  rkRing(P.x, P.y, 20, 520, 0.6, 4, '168,85,247', 0); rkGlow(P.x, P.y, 80, 0.25, '168,85,247');
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 520 * 520) { e.slow = Math.max(e.slow || 0, 4); rfx({ k: 'mqsab', x: e.x, y: e.y, o: e, life: 4, seed: Math.random() * 9 }); }
  addText(P.x, P.y - 40, '¡SABOTAJE!', '#c084fc', 18, true, 0.9); sfx('magic');
}
function mqNinUlt() {
  P.mqGM = 8 + (P.evoUlt ? 3 : 0); P.fireCd = 0;
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; rkSmoke(P.x + Math.cos(a) * 26, P.y + Math.sin(a) * 26, rand(16, 24), 0.8, 22); }
  rkRing(P.x, P.y, 14, 150, 0.45, 5, MQ_RED, 0); rkGlow(P.x, P.y, 70, 0.2, MQ_RED);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rfx({ k: 'mqshfx', x: P.x, y: P.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, drag: 0.03, life: 0.4 }); }
  banner('¡GRAN MAESTRO NINJA!', ''); game.shake = Math.max(game.shake, 6); sfx('mqswish'); sfx('magic');
}
function mqNinAir(Q, cx, cy, dt) {   // en la ulti, 8 shurikens giran a su alrededor
  if (!(Q.mqGM > 0)) return; const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, k = Math.min(1, Q.mqGM * 2);
  g.save(); g.globalAlpha = 0.85 * k;
  for (let i = 0; i < 8; i++) { const a = t * 3 + i / 8 * TAU; mqShuriken(g, x + Math.cos(a) * 30, y + Math.sin(a) * 30, 4, t * 18 + i, '#e5e7eb'); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * k; g.strokeStyle = `rgb(${MQ_RED})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 30, t * 3, t * 3 + 4.5); g.stroke();
  g.restore();
}
function mqNinTick(dt) { if (P.mqGM > 0) P.mqGM = Math.max(0, P.mqGM - dt); }
AIB.skshur = {
  draw(b, x, y, a) {
    const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, rot = game.t * 26 + (b.x + b.y) * 0.01;
    g.save(); g.globalAlpha = 0.25; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - ux * 26, y - uy * 26); g.lineTo(x - ux * 6, y - uy * 6); g.stroke();
    for (let k = 2; k >= 1; k--) { g.globalAlpha = 0.18 * (3 - k); mqShuriken(g, x - ux * 9 * k, y - uy * 9 * k, 8, rot - k * 0.6, '#94a3b8'); }
    g.globalAlpha = 0.3; g.fillStyle = '#e2e8f0'; g.beginPath(); g.arc(x, y, 8.5, 0, TAU); g.fill(); g.globalAlpha = 1; mqShuriken(g, x, y, 8.5, rot, '#f1f5f9'); g.restore();
  },
  hit(b, e) { mqPopHit(b, e); if (OPT.fx !== 'bajo') rfx({ k: 'mqcut', x: e.x, y: e.y, a: Math.atan2(b.vy, b.vx) + rand(-0.6, 0.6), life: 0.18, s: e.r + 8 }); },
};

// ================================================================ FRANCOTIRADOR
function mqSniMuzzle() { const a = P.angle; return { x: P.x + Math.cos(a) * (P.r * 2.6) - Math.sin(a) * P.r * 0.42, y: P.y + Math.sin(a) * (P.r * 2.6) + Math.cos(a) * P.r * 0.42 }; }
function mqSniFire(dmg, n, w, big, col) {   // disparo instantáneo: trazadora, fogonazo, casquillo e impacto
  const m = mqSniMuzzle(), a = P.angle, r = skHitLine(m.x, m.y, a, (P.c.range || 1200) * P.rangeMult, w, dmg, n, P.c.knock), ex = m.x + Math.cos(a) * r.L, ey = m.y + Math.sin(a) * r.L;
  rfx({ k: 'mqtrace', x: m.x, y: m.y, tx: ex, ty: ey, life: big ? 0.35 : 0.2, w: big ? 4 : 2.2, col: col || '255,236,150' });
  rfx({ k: 'mqmuz', x: m.x, y: m.y, a, life: 0.09, s: big ? 1.6 : 1 }); rkSmoke(m.x, m.y, 8, 0.5, 14);
  { const pa = a + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1) * 0.9; rfx({ k: 'mqcase', x: P.x + Math.cos(a) * 10, y: P.y + Math.sin(a) * 10, vx: Math.cos(pa) * 120 - Math.cos(a) * 30, vy: Math.sin(pa) * 120 - Math.sin(a) * 30, drag: 0.05, life: 0.6, rot: 0, vr: 25 }); }
  rkSparks(ex, ey, big ? 8 : 4, 240, '255,220,150', a + Math.PI, 0.9); kjDust(ex, ey, big ? 26 : 12, 0.4);
  for (const e of r.hits) { skImpact(e.x, e.y, big ? 0.9 : 0.5, '255,220,150', 0); if (e.dead) dmPop(e.x, e.y, e.r, (e.t && e.t.color) || '#ef4444', true); }
  game.shake = Math.max(game.shake, big ? 6 : 2);
  return r;
}
function mqSniBounce(from, dmg, left, skip, Q) {   // la bala rebota al mob más cercano
  if (left <= 0 || !from) return; const nx = mqNear(from.x, from.y, 260, skip); if (!nx) return;
  skip.push(nx); const fx = from.x, fy = from.y;
  later(0.05, () => withPlayer(Q, () => { if (nx.dead) return; onHit(nx, dmg, nx.x - fx, nx.y - fy, 4); rfx({ k: 'mqtrace', x: fx, y: fy, tx: nx.x, ty: nx.y, life: 0.2, w: 2, col: '255,236,150' }); rkSparks(nx.x, nx.y, 4, 200, '255,220,150'); if (nx.dead) dmPop(nx.x, nx.y, nx.r, (nx.t && nx.t.color) || '#ef4444', true); mqSniBounce(nx, dmg, left - 1, skip, Q); }));
}
function mqSniShoot() {
  const c = P.c, el = P.mqElite > 0; if (!mqFire(c.fireRate * (el ? 2.5 : 1))) return false;
  const r = mqSniFire(c.dmg * P.wDmg, 2 + P.pierce, 4, false);
  if ((el || P.mqLeg) && r.hits.length) mqSniBounce(r.hits[r.hits.length - 1], c.dmg * P.wDmg * 0.6, 1, r.hits.slice(), P);
  sfx('mqsnipe'); return true;
}
function mqSniAb() {   // Tiro incapacitante: retícula roja, disparo enorme que aturde y rebota
  const r = mqSniFire(120 * P.wDmg, 1, 7, true, '255,120,120');
  const f = r.hits[0]; if (f) { stun(f, P.evoAb ? 3 : 2); rfx({ k: 'mqcross', x: f.x, y: f.y, o: f, life: 0.7 }); addText(f.x, f.y - f.r - 14, '¡INCAPACITADO!', '#f87171', 14, true, 0.9); mqSniBounce(f, 60 * P.wDmg, P.evoAb ? 5 : 3, [f], P); }
  game.shake = Math.max(game.shake, 8); sfx('mqsnipe'); sfx('boom');
}
function mqShrapnel() {   // C: al impactar, la bala revienta en metralla hacia delante
  const r = mqSniFire(40 * P.wDmg, 1, 5, true), a = P.angle, m = mqSniMuzzle(), ex = m.x + Math.cos(a) * r.L, ey = m.y + Math.sin(a) * r.L;
  for (let i = 0; i < 8; i++) { const aa = a + rand(-0.5, 0.5); bulletOut(ex, ey, aa, rand(500, 700), 12 * P.wDmg, { life: 0.4, hitsLeft: 1, r: 3, color: '#fde68a', knock: 3, style: 'skshrap' }); }
  rkGlow(ex, ey, 40, 0.15, '255,180,80'); rkSparks(ex, ey, 10, 340, '255,200,120', a, 0.6); sfx('boom');
}
function mqSniUlt() {
  P.mqElite = 8 + (P.evoUlt ? 2 : 0); P.fireCd = 0;
  const Q = P, drops = P.evoUlt ? 2 : 1;
  for (let i = 0; i < drops; i++) { const a = P.angle + Math.PI + (i - (drops - 1) / 2) * 1.2, x = P.x + Math.cos(a) * 70, y = P.y + Math.sin(a) * 70; rfx({ k: 'mqcrate', x, y, life: 1.4 }); later(1.4, () => withPlayer(Q, () => { kjDust(x, y, 40, 0.7); rkRing(x, y, 8, 60, 0.3, 3, '134,239,172', 0); H.heal(0.25); addText(x, y - 24, '¡SUMINISTROS!', '#86efac', 15, true, 0.9); kfx({ k: 'mqbox', x, y, life: 4 }); })); }
  rkRing(P.x, P.y, 14, 130, 0.4, 4, MQ_GOLD, 0); banner('¡FRANCOTIRADOR DE ÉLITE!', ''); sfx('magic');
}
function mqSniTick(dt) { if (P.mqElite > 0) P.mqElite = Math.max(0, P.mqElite - dt); }
function mqSniAir(Q, cx, cy) {   // en la ulti, láser de la mira hacia donde apunta
  if (!(Q.mqElite > 0)) return; const g = ctx, a = Q.angle, x = Q.x - cx + Math.cos(a) * Q.r * 2.6 - Math.sin(a) * Q.r * 0.42, y = Q.y - cy + Math.sin(a) * Q.r * 2.6 + Math.cos(a) * Q.r * 0.42;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.strokeStyle = '#ef4444'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 500, y + Math.sin(a) * 500); g.stroke(); g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(MQ_RED), x + Math.cos(a) * 500 - 6, y + Math.sin(a) * 500 - 6, 12, 12); g.restore();
}
AIB.skshrap = {
  draw(b, x, y, a) { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,200,120,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(0, 0); g.stroke(); g.fillStyle = '#fef3c7'; g.fillRect(-2, -1.2, 4, 2.4); g.restore(); },
  hit(b, e) { mqPopHit(b, e, 6); },
};

// ================================================================ BUMERÁN
function mqBumShoot() {
  const c = P.c, tb = P.mqTurbo > 0; if (!mqFire(c.fireRate * (tb ? 2.2 : 1))) return false;
  const n = 1 + (P.mqRangN || 0);
  for (let i = 0; i < n; i++) {
    const a = P.angle + (n > 1 ? (i - (n - 1) / 2) * 0.3 : 0);
    bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, c.projSpeed, c.dmg * P.wDmg * (P.mqGlaive || 1), { life: 4, hitsLeft: 999, r: 9, color: '#b7792f', knock: c.knock, boomer: true, range: c.range, dist: 0, style: 'skrang', hot: tb ? 1 : 0, curve: P.swing || 1 });
  }
  P.swing = -(P.swing || 1); sfx('boomer'); return true;
}
function mqBumAb() { P.mqTurbo = 5 + (P.mqTurboX || 0) + (P.evoAb ? 3 : 0); P.fireCd = 0; rkRing(P.x, P.y, 12, 110, 0.4, 4, '251,146,60', 0); rkGlow(P.x, P.y, 50, 0.2, '251,146,60'); for (let i = 0; i < 10; i++) rkSparks(P.x, P.y, 1, 300, '253,186,116'); addText(P.x, P.y - 40, '¡TURBO!', '#fb923c', 18, true, 0.9); sfx('charge', 0.4); }
function mqGlaiveChain() {   // C: una guja que rebota de mob en mob
  const Q = P, a = P.angle; let x = P.x + Math.cos(a) * 18, y = P.y + Math.sin(a) * 18;
  let first = null, bd = 1e9; for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d > 420) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); const s = d + Math.abs(da) * 300; if (Math.abs(da) < 0.9 && s < bd) { bd = s; first = e; } }
  if (!first) { rfx({ k: 'mqglhop', x, y, tx: x + Math.cos(a) * 300, ty: y + Math.sin(a) * 300, life: 0.25 }); sfx('boomer'); return; }
  const hit = []; let cur = first, i = 0;
  const hop = () => withPlayer(Q, () => {
    if (!cur || i >= 7) return; const e = cur, tx = e.x, ty = e.y;
    rfx({ k: 'mqglhop', x, y, tx, ty, life: 0.09 });
    later(0.09, () => withPlayer(Q, () => { if (!e.dead) onHit(e, 30 * P.wDmg * (P.mqGlaive || 1), tx - x, ty - y, 6); rkSparks(tx, ty, 5, 260, '254,240,138'); rkRing(tx, ty, 4, 26, 0.18, 2, MQ_GOLD, 0); if (e.dead) dmPop(tx, ty, e.r, (e.t && e.t.color) || '#ef4444', true); sfx('hit'); hit.push(e); x = tx; y = ty; i++; cur = mqNear(tx, ty, 240, hit); hop(); }));
  });
  hop(); sfx('boomer');
}
function mqBumUlt() { P.mqLord = 8 + (P.evoUlt ? 3 : 0); rkRing(P.x, P.y, 14, 140, 0.45, 5, MQ_GOLD, 0); rkGlow(P.x, P.y, 70, 0.22, MQ_GOLD); banner('¡SEÑOR DE LAS GUJAS!', ''); game.shake = Math.max(game.shake, 6); sfx('mqspin'); }
function mqLordPos(Q, i, n) { const a = game.t * 4.5 + i / n * TAU, R = 72 + Math.sin(game.t * 2 + i) * 8; return { x: Q.x + Math.cos(a) * R, y: Q.y + Math.sin(a) * R, a }; }
function mqBumTick(dt) {
  if (P.mqTurbo > 0) P.mqTurbo = Math.max(0, P.mqTurbo - dt);
  if (P.mqLord > 0) {
    P.mqLord = Math.max(0, P.mqLord - dt); const n = P.evoUlt ? 6 : 4;
    for (let i = 0; i < n; i++) { const p = mqLordPos(P, i, n); for (const e of enemies) if (!e.dead && !(e._mqL > game.t) && d2(e.x, e.y, p.x, p.y) < (24 + e.r) ** 2) { e._mqL = game.t + 0.25; onHit(e, 12 * P.wDmg * (P.mqGlaive || 1), e.x - P.x, e.y - P.y, 5); rkSparks(e.x, e.y, 3, 220, '254,240,138'); if (e.dead) dmPop(e.x, e.y, e.r, (e.t && e.t.color) || '#ef4444', true); } }
  }
}
function mqGlaive(c, x, y, s, rot) {   // guja: disco con dientes, dorado con filo rojo
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, a2 = a + 0.26; c.lineTo(Math.cos(a) * s, Math.sin(a) * s); c.lineTo(Math.cos(a2) * s * 0.72, Math.sin(a2) * s * 0.72); } c.closePath();
  c.fillStyle = '#fcd34d'; c.fill(); c.strokeStyle = '#7c2d12'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = '#dc2626'; c.beginPath(); c.arc(0, 0, s * 0.5, 0, TAU); c.fill(); c.fillStyle = '#fef3c7'; c.beginPath(); c.arc(0, 0, s * 0.2, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-s * 0.25, -s * 0.25, s * 0.18, 0, TAU); c.fill();
  c.restore();
}
function mqBumAir(Q, cx, cy) {
  if (!(Q.mqLord > 0)) return; const g = ctx, n = Q.evoUlt ? 6 : 4, k = Math.min(1, Q.mqLord * 2);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * k; g.strokeStyle = `rgb(${MQ_GOLD})`; g.lineWidth = 10; g.beginPath(); g.arc(Q.x - cx, Q.y - cy, 72, 0, TAU); g.stroke(); g.restore();
  for (let i = 0; i < n; i++) {
    const p = mqLordPos(Q, i, n), x = p.x - cx, y = p.y - cy;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k; g.strokeStyle = `rgb(${MQ_GOLD})`; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(Q.x - cx, Q.y - cy, Math.hypot(p.x - Q.x, p.y - Q.y), p.a - 0.6, p.a); g.stroke(); g.drawImage(rkGlowSpr(MQ_GOLD), x - 20, y - 20, 40, 40); g.restore();
    g.globalAlpha = k; mqGlaive(g, x, y, 14, game.t * 20 + i); g.globalAlpha = 1;
  }
}
AIB.skrang = {
  draw(b, x, y, a) {
    const g = ctx, rot = game.t * 22 * (b.curve || 1) + b.x * 0.01, hot = b.hot;
    g.save();
    if (hot) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(rkGlowSpr('251,146,60'), x - 20, y - 20, 40, 40); g.globalCompositeOperation = 'source-over'; }
    for (let k = 3; k >= 1; k--) { g.globalAlpha = 0.12 * (4 - k); mqRang(g, x - b.vx * 0.012 * k, y - b.vy * 0.012 * k, 9, rot - k * 0.5, hot); }
    g.globalAlpha = 1; mqRang(g, x, y, 9, rot, hot); g.restore();
    if (hot && Math.random() < 0.4) rfx({ k: 'gzember', x: b.x, y: b.y, vx: rand(-20, 20), vy: rand(-40, 0), drag: 0.5, life: 0.4 });
  },
  hit(b, e) { mqPopHit(b, e); if (b.hot && !e.dead) applyDot(e, 6 * P.wDmg, 2, '#f97316'); },
};

// ================================================================ SÚPER MONO
function mqSupShoot() {
  const c = P.c; if (!mqFire(c.fireRate)) return false;
  P.mqHand = (P.mqHand | 0) ^ 1; const pl = P.mqPlasma > 0, s = P.mqHand ? 1 : -1, a = P.angle + rand(-0.04, 0.04), px = -Math.sin(P.angle), py = Math.cos(P.angle), n = 1 + P.extraProj;
  for (let i = 0; i < n; i++) {
    const aa = a + (i - (n - 1) / 2) * 0.08;
    bulletOut(P.x + Math.cos(aa) * 14 + px * s * 10, P.y + Math.sin(aa) * 14 + py * s * 10, aa, c.bulletSpeed, c.dmg * P.wDmg * (pl ? 1.6 : 1), { life: c.range * P.rangeMult / c.bulletSpeed, hitsLeft: 1 + P.pierce + (pl ? 2 : 0) + (P.mqLeg ? 2 : 0), r: pl ? 7 : 4, color: pl ? '#c084fc' : '#fb7185', knock: c.knock, style: pl ? 'skplasma' : 'sklaser' });
  }
  if (Math.random() < 0.5) sfx('mqlaser'); return true;
}
function mqSupAb() { P.mqPlasma = 5 + (P.evoAb ? 3 : 0) + (P.mqPlasX || 0); rkRing(P.x, P.y, 12, 110, 0.4, 4, MQ_PLAS, 0); rkGlow(P.x, P.y, 60, 0.2, MQ_PLAS); rkBolt(P.x - 20, P.y, P.x + 20, P.y, 0.15, MQ_PLAS); addText(P.x, P.y - 40, '¡PLASMA!', '#c084fc', 18, true, 0.9); sfx('zap'); }
function mqAnnihilate() {   // C: Terror tecnológico — anillos que se cierran y una aniquilación en círculo
  const Q = P, R = 280 * (P.mqAnniR || 1);
  rfx({ k: 'mqtech', x: P.x, y: P.y, o: P, R, life: 0.5 }); sfx('charge', 0.5);
  later(0.5, () => withPlayer(Q, () => {
    rfx({ k: 'mqanni', x: P.x, y: P.y, R, life: 0.8 }); rkGlow(P.x, P.y, R, 0.35, MQ_W); rkRing(P.x, P.y, 20, R, 0.35, 8, MQ_LAS, 0);
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { onHit(e, 120 * P.wDmg, e.x - P.x, e.y - P.y, 14); if (e.dead) dmPop(e.x, e.y, e.r, (e.t && e.t.color) || '#ef4444', true); }
    game.flash = Math.max(game.flash, 0.25); game.shake = Math.max(game.shake, 14); addText(P.x, P.y - 50, '¡ANIQUILACIÓN!', '#fb7185', 20, true, 1); sfx('nuke');
  }));
}
function mqSupUlt() { P.mqSun = 8 + (P.evoUlt ? 3 : 0); P._mqRay = 0; rfx({ k: 'mqsunup', x: P.x, y: P.y, life: 0.8 }); rkGlow(P.x, P.y, 160, 0.4, MQ_SUN); rkRing(P.x, P.y, 14, 220, 0.5, 6, MQ_SUN, 0); game.flash = Math.max(game.flash, 0.25); game.shake = Math.max(game.shake, 10); banner('¡AVATAR DEL SOL!', ''); sfx('magic'); sfx('beam', 0.6); }
function mqSupTick(dt) {
  if (P.mqPlasma > 0) P.mqPlasma = Math.max(0, P.mqPlasma - dt);
  if (P.mqSun > 0) {
    P.mqSun = Math.max(0, P.mqSun - dt); P._mqRay = (P._mqRay || 0) - dt;
    if (P._mqRay <= 0) {
      P._mqRay = 0.2; const n = P.evoUlt ? 5 : 3, tg = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 540 * 540).sort((p, q) => d2(p.x, p.y, P.x, P.y) - d2(q.x, q.y, P.x, P.y)).slice(0, n);
      for (const e of tg) { const a = Math.atan2(e.y - P.y, e.x - P.x), r = skHitLine(P.x, P.y, a, 560, 6, 7 * P.wDmg, 2, 3); rfx({ k: 'mqsunray', x: P.x, y: P.y, tx: P.x + Math.cos(a) * r.L, ty: P.y + Math.sin(a) * r.L, life: 0.18 }); for (const h of r.hits) { rkGlow(h.x, h.y, 18, 0.1, MQ_SUN); if (h.dead) dmPop(h.x, h.y, h.r, (h.t && h.t.color) || '#ef4444', true); } }
      if (tg.length && Math.random() < 0.5) sfx('mqlaser');
    }
  }
}
function mqSupAir(Q, cx, cy) {
  if (!(Q.mqSun > 0)) return; const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, k = Math.min(1, Q.mqSun * 2);
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.5 * k; g.drawImage(rkGlowSpr(MQ_SUN), x - 60, y - 60, 120, 120);
  g.globalAlpha = 0.55 * k; g.fillStyle = '#fde68a';   // corona de rayos del sol que gira
  for (let i = 0; i < 12; i++) { const a = t * 1.2 + i / 12 * TAU, L = 40 + (i % 2) * 12 + Math.sin(t * 6 + i) * 3; g.beginPath(); g.moveTo(x + Math.cos(a - 0.09) * 24, y + Math.sin(a - 0.09) * 24); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.lineTo(x + Math.cos(a + 0.09) * 24, y + Math.sin(a + 0.09) * 24); g.closePath(); g.fill(); }
  g.globalAlpha = 0.8 * k; g.strokeStyle = '#fff7ed'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.stroke();
  g.restore();
}
AIB.sklaser = {
  draw(b, x, y, a) { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = `rgba(${MQ_LAS},.5)`; g.lineWidth = 6; g.beginPath(); g.moveTo(-22, 0); g.lineTo(4, 0); g.stroke(); g.strokeStyle = '#fff1f2'; g.lineWidth = 2; g.stroke(); g.restore(); },
  hit(b, e) { mqPopHit(b, e, 6); if (OPT.fx !== 'bajo') rkSparks(b.x, b.y, 2, 160, MQ_LAS); },
};
AIB.skplasma = {
  draw(b, x, y, a) { const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(MQ_PLAS), x - 16, y - 16, 32, 32); g.translate(x, y); g.rotate(a); g.strokeStyle = `rgba(${MQ_PLAS},.6)`; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 0); g.lineTo(0, 0); g.stroke(); g.fillStyle = '#faf5ff'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); g.restore(); },
  hit(b, e) { mqPopHit(b, e, 9); rkSparks(b.x, b.y, 3, 200, MQ_PLAS); },
};

// ================================================================ partículas propias (prefijo mq)
aiReg('mq', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'mqbomb') {   // bomba cegadora en vuelo (en arco)
      const p = f, bx = x + (o.tx - o.x) * p, by = y + (o.ty - o.y) * p - Math.sin(p * Math.PI) * 40;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + (o.tx - o.x) * p, y + (o.ty - o.y) * p, 6, 3, 0, 0, TAU); g.fill();
      hcirc(bx, by, 6, '#1f2937', '#000', 1.2); hcirc(bx - 2, by - 2, 2, 'rgba(255,255,255,.5)'); g.strokeStyle = '#a16207'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx + 3, by - 4); g.lineTo(bx + 6, by - 8); g.stroke();
      g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr('255,200,80'), bx + 2, by - 12, 8, 8); g.restore();
    }
    else if (k === 'mqflash') {   // destello blanco en estrella
      const R = o.R * rkOut(Math.min(1, f * 2.5)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f);
      g.drawImage(rkGlowSpr(MQ_W), x - R, y - R, R * 2, R * 2); g.fillStyle = '#ffffff';
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, L = R * (i % 2 ? 0.6 : 1.05); g.beginPath(); g.moveTo(x + Math.cos(a - 0.08) * R * 0.15, y + Math.sin(a - 0.08) * R * 0.15); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.lineTo(x + Math.cos(a + 0.08) * R * 0.15, y + Math.sin(a + 0.08) * R * 0.15); g.closePath(); g.fill(); }
      g.restore();
    }
    else if (k === 'mqstar') { const e = o.o, ex = e ? e.x - o.x + x : x, ey = e ? e.y - e.r - 8 - o.y + y : y; if (e && e.dead) return; g.save(); g.globalAlpha = Math.min(1, (1 - f) * 3); for (let i = 0; i < 3; i++) { const a = game.t * 5 + i / 3 * TAU; g.fillStyle = '#fef08a'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('★', ex + Math.cos(a) * 9, ey + Math.sin(a) * 3); } g.restore(); }
    else if (k === 'mqsticky') { const e = o.o; if (!e || e.dead) return; const ex = e.x - o.x + x, ey = e.y - o.y + y; hcirc(ex + e.r * 0.5, ey - e.r * 0.4, 5, '#1f2937', '#000', 1); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.5 * Math.sin(f * 40); g.drawImage(rkGlowSpr(MQ_RED), ex + e.r * 0.5 - 6, ey - e.r * 0.4 - 6, 12, 12); g.restore(); }
    else if (k === 'mqsab') {   // humo morado pegado al mob mientras va lento
      const e = o.o; if (!e || e.dead) return; const ex = e.x - o.x + x, ey = e.y - o.y + y, al = Math.min(1, f * 8, (1 - f) * 4) * 0.55;
      g.save(); g.globalAlpha = al; g.fillStyle = '#7e22ce'; for (let i = 0; i < 3; i++) { const a = game.t * 2 + i * 2.1 + o.seed; g.beginPath(); g.arc(ex + Math.cos(a) * e.r * 0.6, ey + Math.sin(a) * e.r * 0.6 + 2, e.r * 0.55, 0, TAU); g.fill(); } g.restore();
    }
    else if (k === 'mqshfx') mqShuriken(g, x, y, 6, f * 30, '#e5e7eb');
    else if (k === 'mqcut') { g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#ffffff'; g.lineWidth = 2 * (1 - f) + 0.5; g.beginPath(); g.moveTo(-o.s, 0); g.lineTo(o.s, 0); g.stroke(); g.strokeStyle = `rgba(${MQ_RED},.6)`; g.lineWidth = 5 * (1 - f); g.stroke(); g.restore(); }
    else if (k === 'mqtrace') {   // trazadora: línea brillante que se encoge desde el cañón
      const ex = x + (o.tx - o.x), ey = y + (o.ty - o.y), s = Math.min(1, f * 1.6);
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      g.globalAlpha = 1 - f; g.strokeStyle = `rgba(${o.col},.5)`; g.lineWidth = o.w * 3; g.beginPath(); g.moveTo(x + (ex - x) * s, y + (ey - y) * s); g.lineTo(ex, ey); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = o.w; g.stroke(); g.restore();
    }
    else if (k === 'mqmuz') { g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#fde68a'; const s = o.s * 10; g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(s * 2.2, 0); g.lineTo(0, s * 0.5); g.closePath(); g.fill(); g.drawImage(rkGlowSpr('255,200,100'), -s, -s, s * 2, s * 2); g.restore(); }
    else if (k === 'mqcase') { g.save(); g.translate(x, y); g.rotate(o.rot); g.fillStyle = '#eab308'; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
    else if (k === 'mqcross') {   // retícula roja que se cierra sobre el mob
      const e = o.o, ex = e && !e.dead ? e.x - o.x + x : x, ey = e && !e.dead ? e.y - o.y + y : y, R = 26 - rkOut(Math.min(1, f * 3)) * 12;
      g.save(); g.globalAlpha = 1 - f; g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.beginPath(); g.arc(ex, ey, R, 0, TAU); g.stroke();
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; g.beginPath(); g.moveTo(ex + Math.cos(a) * (R - 6), ey + Math.sin(a) * (R - 6)); g.lineTo(ex + Math.cos(a) * (R + 7), ey + Math.sin(a) * (R + 7)); g.stroke(); } g.restore();
    }
    else if (k === 'mqcrate') {   // caja de suministros que cae del cielo con paracaídas
      const h = 1 - f, s = 1 + h * 1.6;
      g.fillStyle = `rgba(0,0,0,${0.15 + f * 0.25})`; g.beginPath(); g.ellipse(x, y + 3, 11 * (0.6 + f * 0.4), 7 * (0.6 + f * 0.4), 0, 0, TAU); g.fill();
      const cy = y - h * 70; g.save(); g.translate(x, cy); g.scale(s, s);
      g.strokeStyle = '#e5e7eb'; g.lineWidth = 0.6; for (const sx of [-6, 6]) { g.beginPath(); g.moveTo(sx, -2); g.lineTo(sx * 2, -14); g.stroke(); }
      g.fillStyle = '#16a34a'; g.beginPath(); g.ellipse(0, -16, 15, 7, 0, Math.PI, 0); g.fill(); g.fillStyle = '#f8fafc'; g.beginPath(); g.ellipse(0, -16, 5, 7, 0, Math.PI, 0); g.fill();   // paracaídas
      hrect(-7, -6, 14, 12, '#a16207', '#422006', 1.2, 1); g.strokeStyle = '#422006'; g.beginPath(); g.moveTo(-7, -6); g.lineTo(7, 6); g.moveTo(7, -6); g.lineTo(-7, 6); g.stroke();
      g.fillStyle = '#ef4444'; g.fillRect(-2, -3, 4, 6); g.fillRect(-3, -1, 6, 2);
      g.restore();
    }
    else if (k === 'mqglhop') {   // guja que vuela de un mob a otro
      const p = rkOut(f), gx = x + (o.tx - o.x) * p, gy = y + (o.ty - o.y) * p;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.strokeStyle = `rgb(${MQ_GOLD})`; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + (o.tx - o.x) * Math.max(0, p - 0.5), y + (o.ty - o.y) * Math.max(0, p - 0.5)); g.lineTo(gx, gy); g.stroke(); g.restore();
      mqGlaive(g, gx, gy, 10, game.t * 30);
    }
    else if (k === 'mqtech') {   // anillos tecnológicos que se cierran sobre el súper mono
      const Q = o.o, qx = Q ? Q.x - o.x + x : x, qy = Q ? Q.y - o.y + y : y, R = o.R * (1 - rkOut(f));
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const rr = R * (1 - i * 0.18); if (rr < 4) continue; g.globalAlpha = 0.7 * f; g.strokeStyle = i ? `rgb(${MQ_LAS})` : '#ffffff'; g.lineWidth = 2; g.setLineDash([14, 8]); g.lineDashOffset = game.t * (i % 2 ? 60 : -60); g.beginPath(); g.arc(qx, qy, rr, 0, TAU); g.stroke(); }
      g.setLineDash([]); g.globalAlpha = f; g.drawImage(rkGlowSpr(MQ_LAS), qx - 30, qy - 30, 60, 60); g.restore();
    }
    else if (k === 'mqanni') {   // aniquilación: disco blanco, anillo hexagonal y rayos
      const R = o.R * rkOut(Math.min(1, f * 2)), al = 1 - f;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * al; g.fillStyle = `rgb(${MQ_LAS})`; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
      g.globalAlpha = al; g.strokeStyle = '#fff1f2'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + f; i ? g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R) : g.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.stroke();
      g.strokeStyle = `rgb(${MQ_LAS})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, R * 0.9, 0, TAU); g.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.globalAlpha = al * 0.7; g.lineWidth = 2; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.2, y + Math.sin(a) * R * 0.2); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke(); }
      g.restore();
    }
    else if (k === 'mqsunray') {   // rayo de sol: dorado con núcleo blanco
      const ex = x + (o.tx - o.x), ey = y + (o.ty - o.y);
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 1 - f;
      g.strokeStyle = `rgba(${MQ_SUN},.45)`; g.lineWidth = 12 * (1 - f * 0.5); g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
      g.strokeStyle = '#fff7ed'; g.lineWidth = 3; g.stroke(); g.drawImage(rkGlowSpr(MQ_SUN), ex - 14, ey - 14, 28, 28); g.restore();
    }
    else if (k === 'mqsunup') {   // al transformarse: columna de luz dorada y destello
      const R = 30 + rkOut(f) * 120; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(MQ_SUN), x - R, y - R, R * 2, R * 2); g.drawImage(rkGlowSpr(MQ_W), x - R * 0.4, y - R * 0.4, R * 0.8, R * 0.8); g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'mqbox') { g.save(); g.globalAlpha = Math.min(1, (1 - f) * 4); hrect(x - 7, y - 6, 14, 12, '#a16207', '#422006', 1.2, 1); g.strokeStyle = '#422006'; g.beginPath(); g.moveTo(x - 7, y - 6); g.lineTo(x + 7, y + 6); g.moveTo(x + 7, y - 6); g.lineTo(x - 7, y + 6); g.stroke(); g.restore(); }
  },
});

// ================================================================ registro
skBase('mono', 'Mono dardero', 'El de siempre: dardos a mano, Triple dardo y bolas de pinchos.');
skAdd('mono', {
  id: 'mqnin', name: 'Mono ninja', anims: ['throw', null, null],
  desc: 'Traje y cinta rojos. Shurikens que persiguen, Bomba cegadora, Sabotaje y el Gran maestro ninja.',
  c: { name: 'Mono ninja', weapon: 'Shurikens', hero: 'mqnin', color: '#ef4444', body: '#991b1b', bstyle: 'skshur', fireRate: 3.0, dmg: 9.5, bulletSpeed: 720, range: 560,
    desc: 'Mono ninja de traje rojo. Lanza shurikens que giran y buscan a los mobs, ciega con bombas de destello y en la ulti se convierte en Gran maestro.',
    ability: { name: 'Bomba cegadora', desc: 'Tira una bomba que estalla en un destello blanco: daña y aturde 1,5 s a todos los de la zona.' },
    ult: { name: 'Gran maestro ninja', desc: 'Durante 8 s lanzas 8 shurikens a la vez en abanico.' } },
  shoot: mqNinShoot, ab: mqNinAb, ult: mqNinUlt, tick: mqNinTick, air: mqNinAir,
  bar: () => [P.mqGM > 0 ? P.mqGM / (8 + (P.evoUlt ? 3 : 0)) : 0, '#ef4444', P.mqGM > 0 ? 'Gran maestro' : 'Shurikens'],
  perks: [
    { id: 'mqn_afil', name: 'Shurikens afilados', max: 2, desc: 'Los shurikens atraviesan a 1 mob más.', apply: () => { P.mqSharp = (P.mqSharp || 0) + 1; } },
    { id: 'rapida', name: 'Disciplina ninja', max: 3, desc: '+15 % de velocidad de lanzamiento.', apply: () => { P.rateMult += 0.15; } },
    { id: 'mqn_busca', name: 'Shurikens buscadores', max: 2, desc: 'Los shurikens persiguen más a los mobs.', apply: () => { P.mqSeek = (P.mqSeek || 0) + 1.5; } },
    { id: 'mqn_bomba', name: 'Bomba más grande', max: 2, desc: 'La Bomba cegadora llega un 25 % más lejos.', apply: () => { P.mqBomb = (P.mqBomb || 1) + 0.25; } },
    { id: 'punteria', name: 'Puntería simia', max: 2, desc: '+6 % de prob. de crítico y +20 % de daño crítico.', apply: () => { P.critChance += 0.06; P.critDmg += 0.2; } } ],
  evo: { sec: ['Sabotaje', 12, 'Humo morado sobre todos los mobs cercanos: van a la mitad de velocidad 4 s.', () => mqSabotage()],
    ab: ['Bomba pegajosa', 'La Bomba cegadora también pega una bomba al mob más fuerte, que explota 1,5 s después.', () => {}],
    ult: ['Maestro de las sombras', 'En el Gran maestro los shurikens persiguen mucho más y dura 3 s más.', () => {}] },
  leg: { id: 'leg', name: 'Gran saboteador', desc: '+30 % de daño y los shurikens atraviesan a 2 mobs más.', apply: () => { P.wDmg += 0.3; P.mqSharp = (P.mqSharp || 0) + 2; } },
});
skAdd('mono', {
  id: 'mqsni', name: 'Mono francotirador', anims: [null, null, null],
  desc: 'Casco de camuflaje y rifle. Disparos instantáneos que atraviesan, Tiro incapacitante, Metralla y Francotirador de élite.',
  c: { name: 'Mono francotirador', weapon: 'Rifle de francotirador', hero: 'mqsni', color: '#a3b18a', body: '#4d5a2a', fireRate: 1.1, dmg: 25, range: 1300, knock: 8,
    desc: 'Mono con casco de camuflaje y rifle largo. Sus balas llegan al instante, atraviesan y llegan lejísimos.',
    ability: { name: 'Tiro incapacitante', desc: 'Un disparo enorme que aturde 2 s al primero y rebota a 3 mobs más.' },
    ult: { name: 'Francotirador de élite', desc: 'Durante 8 s disparas 2,5 veces más rápido con balas que rebotan, y cae del cielo una caja de suministros que te cura.' } },
  shoot: mqSniShoot, ab: mqSniAb, ult: mqSniUlt, tick: mqSniTick, air: mqSniAir,
  bar: () => [P.mqElite > 0 ? P.mqElite / (8 + (P.evoUlt ? 2 : 0)) : 0, '#a3e635', P.mqElite > 0 ? 'Élite' : 'Rifle'],
  perks: [
    { id: 'mqs_cal', name: 'Gran calibre', max: 3, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'mqs_blind', name: 'Bala blindada', max: 2, desc: 'Las balas atraviesan a 1 mob más.', apply: () => { P.pierce += 1; } },
    { id: 'rapida', name: 'Precisión mortal', max: 3, desc: '+15 % de velocidad de disparo.', apply: () => { P.rateMult += 0.15; } },
    { id: 'punteria', name: 'Visión nocturna', max: 2, desc: '+8 % de prob. de crítico y +25 % de daño crítico.', apply: () => { P.critChance += 0.08; P.critDmg += 0.25; } } ],
  evo: { sec: ['Metralla', 6, 'Un disparo que al impactar revienta en metralla hacia delante.', () => mqShrapnel()],
    ab: ['Paralizar MOAB', 'El Tiro incapacitante aturde 3 s y rebota a 5 mobs.', () => {}],
    ult: ['Defensor de élite', 'Caen 2 cajas de suministros y la élite dura 2 s más.', () => {}] },
  leg: { id: 'leg', name: 'Bala rebotadora', desc: 'Todas tus balas rebotan a otro mob y haces un 20 % más de daño.', apply: () => { P.mqLeg = true; P.wDmg += 0.2; } },
});
skAdd('mono', {
  id: 'mqbum', name: 'Mono bumerán', anims: [null, null, 'throw'],
  desc: 'Bumeranes de madera que vuelven a la mano. Turbo al rojo, Rebote de gujas y el Señor de las gujas.',
  c: { name: 'Mono bumerán', weapon: 'Bumeranes', hero: 'mqbum', color: '#f59e0b', body: '#a16207', bstyle: 'skrang', fireRate: 1.8, dmg: 8, projSpeed: 620, range: 360, sound: 'boomer',
    desc: 'Mono lanzador de bumeranes: golpean a la ida y a la vuelta. Con el Turbo los lanza al rojo vivo.',
    ability: { name: 'Turbo', desc: 'Durante 5 s lanzas el doble de rápido y los bumeranes van al rojo vivo y queman.' },
    ult: { name: 'Señor de las gujas', desc: 'Durante 8 s cuatro gujas doradas giran a tu alrededor y cortan a todo lo que tocan.' } },
  shoot: mqBumShoot, ab: mqBumAb, ult: mqBumUlt, tick: mqBumTick, air: mqBumAir,
  bar: () => P.mqLord > 0 ? [P.mqLord / (8 + (P.evoUlt ? 3 : 0)), '#fcd34d', 'Gujas'] : [P.mqTurbo > 0 ? P.mqTurbo / 5 : 0, '#fb923c', 'Turbo'],
  perks: [
    { id: 'mqb_mas', name: 'Bumerán doble', max: 2, desc: 'Lanzas 1 bumerán más cada vez.', apply: () => { P.mqRangN = (P.mqRangN || 0) + 1; } },
    { id: 'rapida', name: 'Brazo fuerte', max: 3, desc: '+20 % de velocidad de lanzamiento.', apply: () => { P.rateMult += 0.2; } },
    { id: 'mqb_guja', name: 'Gujas', max: 3, desc: 'Bumeranes y gujas hacen un 25 % más de daño.', apply: () => { P.mqGlaive = (P.mqGlaive || 1) + 0.25; } },
    { id: 'mqb_turbo', name: 'Carga permanente', max: 2, desc: 'El Turbo dura 2 s más.', apply: () => { P.mqTurboX = (P.mqTurboX || 0) + 2; } } ],
  evo: { sec: ['Rebote de gujas', 6, 'Lanzas una guja que rebota de mob en mob hasta 7 veces.', () => mqGlaiveChain()],
    ab: ['Bumeranes al rojo', 'El Turbo dura 3 s más.', () => {}],
    ult: ['Señor supremo', 'Seis gujas en vez de cuatro y la ulti dura 3 s más.', () => {}] },
  leg: { id: 'leg', name: 'Dominación', desc: '+30 % de daño y lanzas 1 bumerán más.', apply: () => { P.wDmg += 0.3; P.mqRangN = (P.mqRangN || 0) + 1; } },
});
skAdd('mono', {
  id: 'mqsup', name: 'Súper mono', anims: [null, null, null],
  desc: 'Traje azul, capa roja y antifaz. Ráfagas láser, Plasma, Aniquilación y el Avatar del sol.',
  c: { name: 'Súper mono', weapon: 'Ráfagas láser', hero: 'mqsup', color: '#60a5fa', body: '#2563eb', bstyle: 'sklaser', fireRate: 8, dmg: 3.5, bulletSpeed: 1100, range: 560,
    desc: 'El superhéroe de los monos: dispara ráfagas láser a una velocidad de locos y en la ulti se convierte en el Avatar del sol.',
    ability: { name: 'Ráfagas de plasma', desc: 'Durante 5 s tus disparos son de plasma: hacen un 60 % más de daño y atraviesan a 2 mobs más.' },
    ult: { name: 'Avatar del sol', desc: 'Durante 8 s te conviertes en el Avatar del sol y lanzas rayos de sol a los 3 mobs más cercanos sin parar.' } },
  shoot: mqSupShoot, ab: mqSupAb, ult: mqSupUlt, tick: mqSupTick, air: mqSupAir,
  bar: () => P.mqSun > 0 ? [P.mqSun / (8 + (P.evoUlt ? 3 : 0)), '#fbbf24', 'Sol'] : [P.mqPlasma > 0 ? P.mqPlasma / 5 : 0, '#c084fc', 'Plasma'],
  perks: [
    { id: 'rapida', name: 'Rayos más rápidos', max: 3, desc: '+15 % de velocidad de disparo.', apply: () => { P.rateMult += 0.15; } },
    { id: 'mqp_las', name: 'Láser concentrado', max: 3, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'mqp_plas', name: 'Plasma estable', max: 2, desc: 'El plasma dura 2 s más.', apply: () => { P.mqPlasX = (P.mqPlasX || 0) + 2; } },
    { id: 'mqp_ani', name: 'Terror tecnológico', max: 2, desc: 'La Aniquilación llega un 20 % más lejos.', apply: () => { P.mqAnniR = (P.mqAnniR || 1) + 0.2; } } ],
  evo: { sec: ['Aniquilación', 14, 'Anillos tecnológicos se cierran sobre ti y estalla una aniquilación enorme alrededor.', () => mqAnnihilate()],
    ab: ['Plasma sostenido', 'Las Ráfagas de plasma duran 3 s más.', () => {}],
    ult: ['Templo del sol', 'El Avatar lanza rayos a 5 mobs y dura 3 s más.', () => {}] },
  leg: { id: 'leg', name: 'El Antibloon', desc: '+30 % de daño y los láseres atraviesan a 2 mobs más.', apply: () => { P.wDmg += 0.3; P.mqLeg = true; } },
});
skHookEvo('mono');
SFX_EXTRA.mqswish = (a) => { noiseBurst(a, 0.09, 0.04, 'bandpass', 3200); tone(a, 'sine', 1400, 2600, 0.08, 0.012); };
SFX_EXTRA.mqflash = (a) => { noiseBurst(a, 0.3, 0.1, 'highpass', 1500); tone(a, 'sine', 3000, 2000, 0.4, 0.02); };
SFX_EXTRA.mqsnipe = (a) => { noiseBurst(a, 0.18, 0.12, 'lowpass', 2500); tone(a, 'square', 220, 60, 0.15, 0.04); tone(a, 'triangle', 2400, 800, 0.08, 0.015, 0.02); };
SFX_EXTRA.mqspin = (a) => { tone(a, 'sawtooth', 300, 900, 0.4, 0.02); tone(a, 'sine', 600, 1800, 0.4, 0.02, 0.1); };
SFX_EXTRA.mqlaser = (a) => { tone(a, 'square', 1800, 600, 0.06, 0.012); };
