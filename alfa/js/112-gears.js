'use strict';
// =============================================================== Elástico (Luffy) → 4 skins: Gear 2, Gear 3, Gear 4 y Gear 5
//  · Gear 2: piel rosada y vapor que le sale del cuerpo. Jet Pistol (puñetazos rapidísimos), Jet Gatling (lluvia de puños),
//    C = Jet Bazooka (dos palmas) y ulti Red Hawk (puño en llamas que deja una línea de fuego).
//  · Gear 3: infla los huesos. Puños gigantes y lentos; Elephant Gun (puño gigante negro de haki), C = Gigant Axe (pierna
//    gigante desde arriba) y ulti Elephant Gatling (lluvia de puños gigantes negros).
//  · Gear 4 (Boundman): cuerpo inflado, brazos negros de haki con llamas rojas, vapor y botes sin parar. Kong Gun, Culverin
//    (puño que persigue), C = Leo Bazooka y ulti King Kong Gun (un puño descomunal).
//  · Gear 5: pelo y ropa blancos, nubes alrededor del cuello y estilo de dibujos animados (tambores de la liberación).
//    Puñetazos de cómic, Suelo de goma, C = Agarrar el rayo y ulti Bajrang Gun (un puño gigante que cae del cielo).
// Mismo daño por segundo que el Elástico. Campos sincronizados: lfGat, lfG4 (cuentas atrás). Prefijo `lf`.
const LF_G2 = '#f4a3a8', LF_HAKI = '#1c1917', LF_FIRE = '255,120,40', LF_W = '255,255,255', LF_PINK = '255,170,180';
function lfPl(g) { return g.o && g.o.pl; }
function lfPuff() { return skSpr('lfpuff', 64, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(0.55, 'rgba(240,240,245,.4)'); gr.addColorStop(1, 'rgba(230,230,240,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
function lfHat(r) {   // sombrero de paja visto desde arriba (el de siempre)
  hcirc(-1, 0, r + 3, '#fde68a', '#a16207', 1.5); hcirc(-1, 0, r * 0.75, '#facc15');
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3; efCirc(ctx, -1, 0, r * 0.78);
  ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 0.8; for (let k = 0; k < 10; k++) { const aa = k * TAU / 10; ctx.beginPath(); ctx.moveTo(-1 + Math.cos(aa) * r * 0.85, Math.sin(aa) * r * 0.85); ctx.lineTo(-1 + Math.cos(aa) * (r + 2), Math.sin(aa) * (r + 2)); ctx.stroke(); }
  hell(-r * 0.4, -r * 0.4, r * 0.35, r * 0.15, -0.6, 'rgba(255,255,255,.3)');
}
function lfArms(g, skin, line, fat) {   // brazos en guardia (el que pega se estira con el golpe)
  const b = g.rc * 10, sw = g.swing || 1, f = fat || 1;
  for (const s of [-1, 1]) { const ext = s === sw ? b : 0; hrect(4, s * g.r * 0.9 - 2 * f, 12 + ext, 4 * f, skin); hhand(17 + ext, s * g.r * 0.85, skin, line, 4.5 * f); }
}
// --------------------------------------------------------------- fichas
HEROES.lfg2 = { head: LF_G2, suit: '#dc2626', line: '#7f1d1d', fist: LF_G2, face: false,
  weapon(g) { lfArms(g, LF_G2, '#9f1239'); },
  top(g) { const r = g.r; hair(r, '#111827', 1.0); lfHat(r); } };
HEROES.lfg3 = { head: SKIN.claro, suit: '#dc2626', line: '#7f1d1d', fist: SKIN.claro, face: false,
  weapon(g) {   // el brazo del golpe sale inflado
    const r = g.r, b = g.rc * 8, sw = g.swing || 1;
    for (const s of [-1, 1]) { const big = s === sw && g.rc > 0.05, ext = big ? b : 0; hrect(4, s * r * 0.9 - (big ? 4 : 2), 12 + ext, big ? 8 : 4, SKIN.claro); hhand(17 + ext, s * r * 0.85, SKIN.claro, '#9a3412', big ? 8 : 4.5); }
  },
  top(g) { const r = g.r; hair(r, '#111827', 1.0); lfHat(r); } };
HEROES.lfg4 = { head: SKIN.claro, suit: '#b91c1c', line: '#450a0a', fist: LF_HAKI, face: false,
  back(g) {   // hombros enormes y el sombrero colgado a la espalda
    const r = g.r; for (const s of [-1, 1]) hell(-2, s * r * 0.95, r * 0.6, r * 0.45, 0, '#e8b88a', '#7c2d12', 1.4);
    ctx.save(); ctx.translate(-r * 1.05, 0); ctx.scale(0.8, 0.8); lfHat(r); ctx.restore();
  },
  weapon(g) {   // brazos negros de haki con llamas rojas
    const r = g.r, b = g.rc * 10, sw = g.swing || 1;
    for (const s of [-1, 1]) {
      const ext = s === sw ? b : 0; hrect(4, s * r * 0.95 - 3.5, 13 + ext, 7, LF_HAKI, '#000', 1, 3);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(6, s * r * 0.95 - 2); ctx.quadraticCurveTo(10 + ext * 0.5, s * r * 0.95 + 1, 14 + ext, s * r * 0.95 - 2.5); ctx.stroke();
      hhand(18 + ext, s * r * 0.9, LF_HAKI, '#000', 6);
    }
  },
  top(g) { const r = g.r; hair(r * 0.92, '#111827', 0.9); ctx.strokeStyle = '#111827'; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.2, s * r * 0.6); ctx.lineTo(r * 0.6, s * r * 0.85); ctx.stroke(); } } };
HEROES.lfg5 = { head: SKIN.claro, suit: '#f8fafc', line: '#94a3b8', fist: SKIN.claro, face: false,
  back(g) {   // nube blanca alrededor del cuello que se mueve sola
    const r = g.r, t = g.t; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.8, rr = r * (1.05 + 0.08 * Math.sin(t * 4 + i * 2)); hcirc(Math.cos(a) * rr, Math.sin(a) * rr, r * (0.28 + 0.06 * Math.sin(t * 3 + i)), '#ffffff', 'rgba(148,163,184,.6)', 0.8); }
    ctx.save(); ctx.translate(-r * 1.1, 0); ctx.scale(0.75, 0.75); lfHat(r); ctx.restore();
  },
  weapon(g) { lfArms(g, SKIN.claro, '#9a3412'); },
  top(g) {   // pelo blanco ondulado como llamas
    const r = g.r, t = g.t;
    ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = 0.8 + i / 14 * (TAU - 1.6), rr = r * (1.02 + 0.16 * Math.sin(i * 1.7 + t * 6)); i ? ctx.lineTo(-r * 0.1 + Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(-r * 0.1 + Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
    ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(148,163,184,.7)'; ctx.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = 1.6 + i * 0.9; ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * 0.6, a, a + 0.5); ctx.stroke(); }
    hell(-r * 0.4, -r * 0.4, r * 0.3, r * 0.12, -0.6, 'rgba(255,255,255,.8)');
  } };

// --------------------------------------------------------------- golpe común: brazo de goma estirado + efectos de cada Gear
function lfPunch(range, arc, dmg, knock, big, life) {
  const hits = coneHit(range, arc, dmg, knock, false);
  P.swing = -(P.swing || 1); stats.shots++; P.recoil = 1;
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: life || 0.26, style: 'stretch', flip: P.swing, follow: true, big });
  return hits;
}
function lfTip(d) { return { x: P.x + Math.cos(P.angle) * d, y: P.y + Math.sin(P.angle) * d }; }

// ================================================================ GEAR 2
function lfG2Melee() {
  if (P.lfLock > 0) return false;
  const c = P.c, R = c.reach * P.reachMult, hits = lfPunch(R, c.arc, c.dmg * P.wDmg, c.knock, 1, 0.16), p = lfTip(R * 0.9);
  rfx({ k: 'lfjet', x: P.x, y: P.y, a: P.angle, L: R, life: 0.16 });
  for (const e of hits) { skImpact(e.x, e.y, 0.6, LF_PINK, 0); rfx({ k: 'lfsteam', x: e.x, y: e.y, vx: rand(-30, 30), vy: rand(-30, 30), drag: 0.1, life: 0.5, s: 8 }); }
  if (hits.length) game.shake = Math.max(game.shake, 2);
  sfx('lfjet'); return true;
}
function lfG2Ab() { P.lfGat = 2.5 + (P.lfGatX || 0) + (P.evoAb ? 1.5 : 0); P._lfGt = 0; addText(P.x, P.y - 40, '¡JET GATLING!', '#fb7185', 18, true, 0.9); rkRing(P.x, P.y, 12, 80, 0.3, 3, LF_PINK, 0); }
function lfGatTick(dt, col, big) {   // lluvia de puños en cono (Jet Gatling / Elephant Gatling usa otra)
  P.lfGat = Math.max(0, P.lfGat - dt); P._lfGt = (P._lfGt || 0) - dt;
  if (P._lfGt <= 0) {
    P._lfGt = 0.08; const R = P.c.reach * P.reachMult * 1.05;
    const hits = coneHit(R, 0.75, 15 * P.wDmg * (big ? 1.2 : 1), 6, false);
    for (let i = 0; i < 2; i++) { const a = P.angle + rand(-0.32, 0.32), d = rand(R * 0.45, R); rfx({ k: 'lffist', x: P.x, y: P.y, a, d, life: 0.12, col, s: big ? 13 : 9 }); }
    for (const e of hits) if (Math.random() < 0.4) rfx({ k: 'dmpop', x: e.x + rand(-6, 6), y: e.y + rand(-6, 6), life: 0.12, s: 9, a: rand(0, TAU) });
    if (hits.length) game.shake = Math.max(game.shake, 2); if (Math.random() < 0.5) sfx('lfjet');
  }
}
function lfJetBazooka() {   // C: dos palmas a la vez
  const hits = coneHit(200, 0.9, 90 * P.wDmg, 70, false), p = lfTip(120);
  rfx({ k: 'lfpalm', x: P.x, y: P.y, a: P.angle, life: 0.3, col: LF_G2 }); rkRing(p.x, p.y, 10, 90, 0.3, 4, LF_PINK, 0); rkGlow(p.x, p.y, 50, 0.15, LF_PINK);
  for (const e of hits) skImpact(e.x, e.y, 0.8, LF_PINK, 0); game.shake = Math.max(game.shake, 8); addText(p.x, p.y - 30, '¡JET BAZOOKA!', '#fb7185', 16, true, 0.8); sfx('punch'); sfx('lfjet');
}
function lfG2Ult() {   // Red Hawk: el brazo se prende y suelta un puñetazo de fuego
  const Q = P; P.lfLock = 0.45; rfx({ k: 'lfcharge', x: P.x, y: P.y, o: P, life: 0.45, col: LF_FIRE }); sfx('charge', 0.45); sfx('flame');
  later(0.45, () => withPlayer(Q, () => {
    const R = 470, a = P.angle;
    coneHit(R, 0.7, 650 * P.wDmg, 120, false);
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2 && Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), a)) < 0.4) applyDot(e, 30 * P.wDmg, 3, '#f97316');
    slashes.push({ x: P.x, y: P.y, ang: a, arc: 0.6, range: R, t: 0, life: 0.6, style: 'stretch', flip: 1, follow: true, big: 3.2 });
    rfx({ k: 'lfhawk', x: P.x, y: P.y, a, L: R, life: 0.9 });
    for (let i = 1; i <= 9; i++) { const d = i * R / 9, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; later(i * 0.03, () => { rkGlow(x, y, 46, 0.25, LF_FIRE); kfx({ k: 'lfburn', x, y, life: 3, r: 34 }); for (let k = 0; k < 2; k++) rfx({ k: 'gzember', x: x + rand(-14, 14), y: y + rand(-14, 14), vx: rand(-30, 30), vy: rand(-80, -20), drag: 0.4, life: rand(0.5, 0.9) }); }); }
    game.shake = Math.max(game.shake, 20); game.flash = Math.max(game.flash, 0.15); cutin('¡RED HAWK!', ''); sfx('punch'); sfx('boom');
  }));
}
function lfG2Tick(dt) { if (P.lfGat > 0) lfGatTick(dt, LF_G2, false); }
function lfG2Air(Q) { if (Math.random() < (Q.lfGat > 0 ? 0.5 : 0.18)) rfx({ k: 'lfsteam', x: Q.x + rand(-Q.r, Q.r), y: Q.y + rand(-Q.r, Q.r), vx: rand(-15, 15), vy: rand(-35, -10), drag: 0.3, life: rand(0.6, 1), s: rand(5, 9) }); }

// ================================================================ GEAR 3
function lfG3Melee() {   // Gigant Pistol: un puño enorme y lento
  if (P.lfLock > 0) return false;
  const c = P.c, R = c.reach * P.reachMult, hits = lfPunch(R, c.arc, c.dmg * P.wDmg, c.knock, 2.4, 0.34), p = lfTip(R * 0.85);
  later(0.1, () => { rkRing(p.x, p.y, 10, 70, 0.3, 4, '255,230,200', 0); kjDust(p.x, p.y, 40, 0.6); });
  for (const e of hits) skImpact(e.x, e.y, 0.9, '255,230,200', 0);
  game.shake = Math.max(game.shake, hits.length ? 7 : 3); sfx('punch'); return true;
}
function lfInflate(Q, col, big, t) { rfx({ k: 'lfinf', x: Q.x, y: Q.y, o: Q, life: t, col, big }); sfx('lfinf'); }
function lfAplasta(Q, range) {   // el puño gigante de Luffy al llegar a tope: cráter, losas que saltan y la presión que sigue adelante; solo dibujo
  const a = Q.angle; later(0.27, () => asP(Q, () => {
    const c = Math.cos(a), s = Math.sin(a), x = Q.x + c * range * 0.97, y = Q.y + s * range * 0.97;
    hkCrater(x, y, 118, 6); hkDust(x, y, 16, 90, 190, 1.2); hkRocks(x, y, 14, 420, a, 1.1, true); rkGlow(x, y, 190, 0.22, '255,214,190'); rkRing(x, y, 30, 270, 0.5, 12, '255,232,214', 0);
    for (let i = 1; i < 4; i++) later(i * 0.05, () => kjDust(x + c * i * 62, y + s * i * 62, 74 - i * 10, 0.9));
    game.shake = Math.max(game.shake, 20); sfx('boom');
  }));
}
function lfG3Ab() {   // Elephant Gun: infla el brazo, lo cubre de haki y suelta el puño gigante
  const Q = P, t = 0.35; P.lfLock = t; lfInflate(P, LF_HAKI, 1, t);
  later(t, () => withPlayer(Q, () => {
    const R = 280, a = P.angle, hits = coneHit(R, 0.8, 360 * P.wDmg * (P.lfBig || 1), 70, false);
    rfx({ k: 'lfgiant', x: P.x, y: P.y, a, L: R * 0.85, life: 0.5, s: 34, col: LF_HAKI });
    const p = lfTip(R * 0.8); later(0.12, () => { kfx({ k: 'lfcrater', x: p.x, y: p.y, life: 4, r: 60 }); kjDust(p.x, p.y, 90, 0.9); rkRing(p.x, p.y, 20, 140, 0.4, 6, '220,220,220', 0); for (let i = 0; i < 8; i++) rkChunk(p.x, p.y, a + rand(-1.2, 1.2), rand(120, 260), '#57534e'); });
    for (const e of hits) skImpact(e.x, e.y, 1.1, LF_W, 0);
    game.shake = Math.max(game.shake, 14); addText(p.x, p.y - 40, '¡ELEPHANT GUN!', '#e5e7eb', 18, true, 0.9); sfx('boom'); sfx('punch');
  }));
}
function lfGigantAxe() {   // C: pierna gigante que cae desde arriba
  const Q = P, tg = H.aim(200), R = 130;
  rfx({ k: 'lfaxe', x: tg.x, y: tg.y, a: P.angle, life: 0.45, R });
  later(0.4, () => withPlayer(Q, () => {
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, tg.x, tg.y) < (R + e.r) ** 2) { onHit(e, 120 * P.wDmg, e.x - tg.x, e.y - tg.y, 20); stun(e, 0.8); }
    kfx({ k: 'lfcrater', x: tg.x, y: tg.y, life: 4, r: R * 0.7 }); kjDust(tg.x, tg.y, R, 1); rkRing(tg.x, tg.y, 20, R * 1.3, 0.45, 7, '220,220,220', 0);
    for (let i = 0; i < 10; i++) rkChunk(tg.x, tg.y, rand(0, TAU), rand(120, 280), '#57534e');
    game.shake = Math.max(game.shake, 16); addText(tg.x, tg.y - 50, '¡GIGANT AXE!', '#fef3c7', 18, true, 0.9); sfx('boom');
  }));
}
function lfG3Ult() {   // Elephant Gatling: lluvia de puños gigantes negros
  const Q = P, t = 0.4; P.lfLock = t; lfInflate(P, LF_HAKI, 1.3, t); cutin('¡ELEPHANT GATLING!', '');
  for (let i = 0; i < 12; i++) later(t + i * 0.13, () => withPlayer(Q, () => {
    const a = P.angle + rand(-0.4, 0.4), d = rand(140, 380), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
    rfx({ k: 'lfgiant', x: P.x, y: P.y, a, L: d, life: 0.32, s: 26, col: LF_HAKI });
    later(0.08, () => withPlayer(Q, () => { for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (70 + e.r) ** 2) onHit(e, 55 * P.wDmg, e.x - P.x, e.y - P.y, 30); kjDust(x, y, 50, 0.6); rkRing(x, y, 8, 70, 0.25, 4, '230,230,230', 0); kfx({ k: 'lfcrater', x, y, life: 3, r: 30 }); game.shake = Math.max(game.shake, 9); sfx('punch'); }));
  }));
}

// ================================================================ GEAR 4
function lfG4Melee() {   // Kong Gun: puño negro con onda de choque
  if (P.lfLock > 0) return false;
  const c = P.c, R = c.reach * P.reachMult, hits = lfPunch(R, c.arc, c.dmg * P.wDmg, c.knock, 1.8, 0.28), p = lfTip(R * 0.85);
  later(0.08, () => { rkRing(p.x, p.y, 8, 60, 0.25, 4, '255,90,90', 0); rfx({ k: 'lfsteam', x: p.x, y: p.y, vx: 0, vy: -20, drag: 0.2, life: 0.6, s: 12 }); });
  for (const e of hits) skImpact(e.x, e.y, 0.9, '255,120,120', 0);
  game.shake = Math.max(game.shake, hits.length ? 6 : 2); sfx('punch'); return true;
}
function lfG4Ab() {   // Culverin: dos puños que persiguen a los mobs
  const Q = P; for (let i = 0; i < 2; i++) later(i * 0.18, () => withPlayer(Q, () => { const a = P.angle + (i ? 0.35 : -0.35); bulletOut(P.x + Math.cos(a) * 16, P.y + Math.sin(a) * 16, a, 640, 120 * P.wDmg, { life: 1.6, hitsLeft: 3 + (P.lfLeg ? 2 : 0), r: 13, color: '#1c1917', knock: 30, style: 'skculv', homing: 7 }); P.swing = -(P.swing || 1); P.recoil = 1; sfx('lfjet'); }));
  addText(P.x, P.y - 40, '¡CULVERIN!', '#fca5a5', 17, true, 0.8);
}
function lfLeoBazooka() {   // C: dos palmas de haki con onda
  const hits = coneHit(230, 1.0, 120 * P.wDmg, 80, false), p = lfTip(130);
  rfx({ k: 'lfpalm', x: P.x, y: P.y, a: P.angle, life: 0.32, col: LF_HAKI }); rkRing(p.x, p.y, 10, 120, 0.35, 6, '255,90,90', 0); rkGlow(p.x, p.y, 60, 0.18, '255,90,90'); kjDust(p.x, p.y, 70, 0.6);
  for (const e of hits) skImpact(e.x, e.y, 1, '255,120,120', 0); game.shake = Math.max(game.shake, 10); addText(p.x, p.y - 30, '¡LEO BAZOOKA!', '#fca5a5', 16, true, 0.8); sfx('punch'); sfx('boom');
}
function lfG4Ult() {   // King Kong Gun: el brazo se hincha hasta ser enorme y suelta un puñetazo descomunal
  const Q = P, t = 0.7; P.lfLock = t; lfInflate(P, LF_HAKI, 2.2, t); sfx('charge', 0.7);
  later(t, () => withPlayer(Q, () => {
    const R = 470, a = P.angle, hits = coneHit(R, 0.9, 650 * P.wDmg, 160, false);
    rfx({ k: 'lfgiant', x: P.x, y: P.y, a, L: R * 0.8, life: 0.7, s: 70, col: LF_HAKI, kong: 1 });
    const p = lfTip(R * 0.8);
    later(0.15, () => { rkRing(p.x, p.y, 30, 260, 0.6, 10, '255,90,90', 0); rkRing(P.x, P.y, 20, 200, 0.5, 6, LF_W, 0); kjDust(p.x, p.y, 160, 1.2); kfx({ k: 'lfcrater', x: p.x, y: p.y, life: 5, r: 110 }); for (let i = 0; i < 14; i++) rkChunk(p.x, p.y, rand(0, TAU), rand(160, 340), '#44403c'); });
    for (const e of hits) skImpact(e.x, e.y, 1.3, '255,120,120', 0);
    game.shake = Math.max(game.shake, 24); game.flash = Math.max(game.flash, 0.2); cutin('¡KING KONG GUN!', ''); sfx('punch'); sfx('nuke');
  }));
}
function lfG4Ground(Q, cx, cy) {   // bota sin parar: la sombra se estira y encoge y suelta polvo al tocar el suelo
  const g = ctx, x = Q.x - cx, y = Q.y - cy, h = Math.abs(Math.sin(game.t * 7)), s = 1 - h * 0.25;
  g.save(); g.globalAlpha = 0.35 - h * 0.15; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + 5, Q.r * 1.3 * s, Q.r * 0.9 * s, 0, 0, TAU); g.fill(); g.restore();
  if (h < 0.08 && !(Q._lfB > game.t)) { Q._lfB = game.t + 0.2; kjDust(Q.x, Q.y, 26, 0.35); }
}
function lfG4Air(Q) { if (Math.random() < 0.3) { const a = Math.random() * TAU; rfx({ k: 'lfsteam', x: Q.x + Math.cos(a) * Q.r, y: Q.y + Math.sin(a) * Q.r, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20 - 20, drag: 0.3, life: rand(0.6, 1), s: rand(6, 10), red: 1 }); } }

// ================================================================ GEAR 5
const LF_TOON = ['¡BOING!', '¡POW!', '¡BAM!', '¡PLOF!'];
function lfG5Melee() {   // puñetazo de dibujos animados: el puño se hace enorme al llegar y los mobs se aplastan
  if (P.lfLock > 0) return false;
  const c = P.c, R = c.reach * P.reachMult, hits = lfPunch(R, c.arc, c.dmg * P.wDmg, c.knock, 1.5, 0.3);
  for (const e of hits) { rfx({ k: 'lftoon', x: e.x, y: e.y, life: 0.3, s: e.r + 14, a: rand(0, TAU) }); rfx({ k: 'lfsquash', x: e.x, y: e.y, o: e, life: 0.35 }); }
  if (hits.length && Math.random() < 0.35) { const e = hits[0]; rfx({ k: 'lfword', x: e.x, y: e.y - e.r - 10, vy: -40, drag: 0.1, life: 0.6, w: LF_TOON[(Math.random() * 4) | 0], rot: rand(-0.3, 0.3) }); }
  sfx('lfboing'); return true;
}
function lfRubberFloor() {   // habilidad: el suelo se vuelve de goma y los mobs rebotan
  const tg = H.aim(220), R = 170;
  rfx({ k: 'lfrub', x: tg.x, y: tg.y, R, life: 1.1 });
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, tg.x, tg.y) < (R + e.r) ** 2) { onHit(e, 120 * P.wDmg, 0, 0, 0); stun(e, 1.2); rfx({ k: 'lfhop', x: e.x, y: e.y, o: e, life: 1.1 }); }
  game.shake = Math.max(game.shake, 6); addText(tg.x, tg.y - 40, '¡BOING BOING!', '#f8fafc', 18, true, 0.9); sfx('lfboing'); sfx('lfdrum');
}
function lfGrabBolt() {   // C: agarra un rayo y lo lanza en línea
  const a = P.angle, r = skHitLine(P.x, P.y, a, 400, 22, 100 * P.wDmg, 99, 10);
  for (const e of r.hits) stun(e, 0.6);
  rfx({ k: 'lfbolt', x: P.x, y: P.y, a, L: r.L, life: 0.45, seed: Math.random() * 99 });
  rkGlow(P.x + Math.cos(a) * r.L, P.y + Math.sin(a) * r.L, 50, 0.2, '253,250,200'); rkSparks(P.x + Math.cos(a) * r.L, P.y + Math.sin(a) * r.L, 10, 300, '253,250,200');
  game.flash = Math.max(game.flash, 0.1); game.shake = Math.max(game.shake, 8); sfx('zap');
}
function lfG5Ult() {   // Bajrang Gun: un puño descomunal baja del cielo
  const Q = P, tg = H.aim(260), R = 230, t = 1.0;
  rfx({ k: 'lfbajrang', x: tg.x, y: tg.y, R, life: t + 0.5, t0: t, a: P.angle }); cutin('¡BAJRANG GUN!', ''); sfx('lfdrum');
  later(t, () => withPlayer(Q, () => {
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, tg.x, tg.y) < (R + e.r) ** 2) { onHit(e, 650 * P.wDmg, e.x - tg.x, e.y - tg.y, 60); if (!e.dead) rfx({ k: 'lfsquash', x: e.x, y: e.y, o: e, life: 0.6 }); }
    kfx({ k: 'lfcrater', x: tg.x, y: tg.y, life: 6, r: R * 0.75 }); kjDust(tg.x, tg.y, R * 1.2, 1.3); rkRing(tg.x, tg.y, 30, R * 1.5, 0.6, 10, LF_W, 0); rkGlow(tg.x, tg.y, R, 0.3, LF_W);
    for (let i = 0; i < 16; i++) rkChunk(tg.x, tg.y, rand(0, TAU), rand(160, 360), '#57534e');
    rfx({ k: 'lfword', x: tg.x, y: tg.y - 60, vy: -30, drag: 0.1, life: 1, w: '¡BOOOM!', rot: -0.15, big: 1 });
    game.shake = Math.max(game.shake, 26); game.flash = Math.max(game.flash, 0.25); sfx('nuke'); sfx('punch');
  }));
}
function lfG5Air(Q) {   // tambores de la liberación: aros blancos que laten al ritmo
  const b = (game.t * 2.2) % 1; if (b < 0.05 && !(Q._lfD > game.t)) { Q._lfD = game.t + 0.2; rfx({ k: 'lfbeat', x: Q.x, y: Q.y, o: Q, life: 0.5 }); }
}

// ================================================================ tick y bloqueo
function lfTick(dt) { if (P.lfLock > 0) P.lfLock = Math.max(0, P.lfLock - dt); if (P.lfGat > 0) lfGatTick(dt, P.c.hero === 'lfg2' ? LF_G2 : LF_HAKI, P.c.hero !== 'lfg2'); }

// ================================================================ partículas propias (prefijo lf)
aiReg('lf', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'lfsteam') { const s = o.s * (1 + f * 1.4); g.save(); g.globalAlpha = (1 - f) * 0.45; g.drawImage(lfPuff(), x - s, y - s, s * 2, s * 2); if (o.red) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.25; g.drawImage(rkGlowSpr('255,90,90'), x - s, y - s, s * 2, s * 2); } g.restore(); }
    else if (k === 'lfjet') {   // líneas de velocidad del Jet Pistol
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = 1 - f; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { const yy = i * 5, x0 = 20 + Math.abs(i) * 8, x1 = o.L * (0.6 + 0.3 * (1 - f)); g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
      g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(LF_PINK), o.L * 0.85 - 16, -16, 32, 32); g.restore();
    }
    else if (k === 'lffist') {   // puño de la ráfaga (sale y vuelve)
      const p = Math.sin(f * Math.PI), d = o.d * p, px = x + Math.cos(o.a) * d, py = y + Math.sin(o.a) * d;
      g.save(); g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px - Math.cos(o.a) * 26, py - Math.sin(o.a) * 26); g.lineTo(px - Math.cos(o.a) * 8, py - Math.sin(o.a) * 8); g.stroke(); g.globalAlpha = 1; drawFist(px, py, o.a, o.s, o.col); g.restore();
    }
    else if (k === 'lfpalm') {   // dos palmas abiertas que empujan
      const p = rkOut(Math.min(1, f * 3)), d = 30 + p * 90;
      g.save(); g.globalAlpha = Math.min(1, (1 - f) * 2.5);
      for (const s of [-1, 1]) { const px = x + Math.cos(o.a) * d + Math.cos(o.a + Math.PI / 2) * s * 12, py = y + Math.sin(o.a) * d + Math.sin(o.a + Math.PI / 2) * s * 12; g.save(); g.translate(px, py); g.rotate(o.a); hell(0, 0, 9, 12, 0, o.col, '#000', 1.4); for (let i = -1.5; i <= 1.5; i++) hell(9, i * 5, 5, 2.2, 0, o.col, '#000', 1); g.restore(); }
      g.restore();
    }
    else if (k === 'lfcharge') {   // el puño se prende (Red Hawk)
      const Q = o.o, qx = Q ? Q.x - o.x + x : x, qy = Q ? Q.y - o.y + y : y, a = Q ? Q.angle : 0, hx = qx - Math.cos(a) * 14 + Math.cos(a + 1.57) * 12, hy = qy - Math.sin(a) * 14 + Math.sin(a + 1.57) * 12;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.4 * f; const R = 14 + f * 16; g.drawImage(rkGlowSpr(o.col), hx - R, hy - R, R * 2, R * 2); g.restore();
      drawFist(hx, hy, a, 8 + f * 3, '#f97316');
      if (Math.random() < 0.6) rfx({ k: 'gzember', x: hx + o.x - x, y: hy + o.y - y, vx: rand(-20, 20), vy: rand(-60, -20), drag: 0.4, life: 0.5 });
    }
    else if (k === 'lfhawk') {   // estela de fuego del Red Hawk
      const L = o.L * rkOut(Math.min(1, f * 4)), al = 1 - f;
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      g.globalAlpha = al * 0.5; g.strokeStyle = `rgb(${LF_FIRE})`; g.lineWidth = 46 * (1 - f * 0.5); g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke();
      g.globalAlpha = al * 0.8; g.strokeStyle = '#fde68a'; g.lineWidth = 14 * (1 - f * 0.5); g.stroke();
      for (let i = 0; i < 6; i++) { const d = ((f * 2 + i / 6) % 1) * L; g.globalAlpha = al * 0.7; g.drawImage(rkGlowSpr(LF_FIRE), d - 30, -30 + Math.sin(i * 3) * 10, 60, 60); }
      g.restore();
    }
    else if (k === 'lfinf') {   // el brazo se infla detrás de él (Gear 3 / Gear 4)
      const Q = o.o, qx = Q ? Q.x - o.x + x : x, qy = Q ? Q.y - o.y + y : y, a = Q ? Q.angle : 0, sz = (10 + rkBack(Math.min(1, f * 1.3)) * 18) * o.big;
      const hx = qx - Math.cos(a) * (14 + sz * 0.6) + Math.cos(a + 1.57) * 14, hy = qy - Math.sin(a) * (14 + sz * 0.6) + Math.sin(a + 1.57) * 14;
      g.save(); g.strokeStyle = o.col; g.lineWidth = 7 + sz * 0.25; g.lineCap = 'round'; g.beginPath(); g.moveTo(qx + Math.cos(a + 1.57) * 10, qy + Math.sin(a + 1.57) * 10); g.lineTo(hx, hy); g.stroke(); g.restore();
      drawFist(hx, hy, a, sz, f > 0.4 ? o.col : SKIN.claro);
      if (Math.random() < 0.5) rfx({ k: 'lfsteam', x: hx - x + o.x, y: hy - y + o.y, vx: rand(-20, 20), vy: rand(-30, 0), drag: 0.2, life: 0.6, s: 8 });
    }
    else if (k === 'lfgiant') {   // puño gigante que sale disparado y vuelve
      const p = f < 0.35 ? rkOut(f / 0.35) : 1 - (f - 0.35) / 0.65 * 0.6, d = o.L * p, px = x + Math.cos(o.a) * d, py = y + Math.sin(o.a) * d, s = o.s * (f < 0.35 ? 0.7 + 0.3 * p : 1);
      g.save(); g.globalAlpha = Math.min(1, (1 - f) * 3); g.strokeStyle = o.col; g.lineWidth = s * 0.55; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(px - Math.cos(o.a) * s * 0.6, py - Math.sin(o.a) * s * 0.6); g.stroke();
      if (o.col === LF_HAKI) { g.strokeStyle = '#dc2626'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(o.a) * 10, y + Math.sin(o.a) * 10); g.lineTo(px - Math.cos(o.a) * s, py - Math.sin(o.a) * s); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; for (const k2 of [-1, 1]) { const ox = Math.cos(o.a + 1.57) * k2 * s * 0.8, oy = Math.sin(o.a + 1.57) * k2 * s * 0.8; g.beginPath(); g.moveTo(px - Math.cos(o.a) * s * 3 + ox, py - Math.sin(o.a) * s * 3 + oy); g.lineTo(px - Math.cos(o.a) * s * 1.2 + ox, py - Math.sin(o.a) * s * 1.2 + oy); g.stroke(); }
      drawFist(px, py, o.a, s, o.col);
      if (o.kong && f < 0.6) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f); g.drawImage(rkGlowSpr('255,90,90'), px - s * 2, py - s * 2, s * 4, s * 4); }
      g.restore();
    }
    else if (k === 'lfaxe') {   // pierna gigante: sombra que crece y la planta del pie que baja
      const p = Math.min(1, f / 0.85), R = o.R, al = f > 0.85 ? 1 - (f - 0.85) / 0.15 : 1;
      g.save(); g.globalAlpha = 0.4 * p * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, R * 0.6 * (0.5 + p * 0.5), R * 0.8 * (0.5 + p * 0.5), o.a, 0, TAU); g.fill();
      const s = 1 + (1 - p) * 1.2; g.globalAlpha = al * Math.min(1, p * 2); g.translate(x, y - (1 - p) * 60); g.rotate(o.a); g.scale(s, s);
      hell(0, 0, R * 0.45, R * 0.62, 0, '#e8b88a', '#7c2d12', 2); for (let i = -2; i <= 2; i++) hcirc(R * 0.42, i * R * 0.13, R * 0.08, '#e8b88a', '#7c2d12', 1);   // planta del pie con dedos
      hell(-R * 0.1, -R * 0.2, R * 0.2, R * 0.1, 0, 'rgba(255,255,255,.3)');
      g.restore();
    }
    else if (k === 'lftoon') {   // estrella de cómic blanca y amarilla con contorno negro
      const R = o.s * (0.7 + rkOut(Math.min(1, f * 4)) * 0.5); g.save(); g.globalAlpha = 1 - f; g.translate(x, y); g.rotate(o.a);
      g.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? R * 0.55 : R; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#fef08a'; g.fill(); g.strokeStyle = '#111'; g.lineWidth = 2; g.stroke();
      g.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = (i % 2 ? R * 0.55 : R) * 0.55; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.restore();
    }
    else if (k === 'lfsquash') {   // el mob se aplasta como en los dibujos animados (contorno que se estira)
      const e = o.o; if (!e || e.dead) return; const ex = e.x - o.x + x, ey = e.y - o.y + y, s = Math.sin(f * Math.PI * 3) * (1 - f);
      g.save(); g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(ex, ey, e.r * (1 + s * 0.5), e.r * (1 - s * 0.4), 0, 0, TAU); g.stroke(); g.restore();
    }
    else if (k === 'lfword') { g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); const sz = (o.big ? 34 : 18) * (1 + 0.3 * rkOut(Math.min(1, f * 5))); g.font = `900 ${sz}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = sz * 0.22; g.strokeStyle = '#111'; g.strokeText(o.w, 0, 0); g.fillStyle = '#fef08a'; g.fillText(o.w, 0, 0); g.restore(); }
    else if (k === 'lfrub') {   // suelo de goma: ondas que se estiran y rebotan
      const al = 1 - f; g.save(); g.strokeStyle = '#f8fafc'; g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const p = (f * 2 + i / 4) % 1, R = o.R * p, w = Math.sin(f * 20 + i) * 6; g.globalAlpha = al * (1 - p) * 0.9; g.lineWidth = 4 * (1 - p) + 1; g.beginPath(); for (let j = 0; j <= 36; j++) { const a = j / 36 * TAU, r = R + Math.sin(a * 6 + f * 30) * w; j ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
      g.globalAlpha = al * 0.15; g.fillStyle = '#f8fafc'; efVelo(g, x, y, o.R); g.restore();
    }
    else if (k === 'lfhop') {   // el mob bota: sombra en el suelo que se separa
      const e = o.o; if (!e || e.dead) return; const ex = e.x - o.x + x, ey = e.y - o.y + y, h = Math.abs(Math.sin(f * Math.PI * 3)) * (1 - f) * 18;
      g.save(); g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(ex, ey + e.r * 0.6, e.r * (1 - h / 40), e.r * 0.35, 0, 0, TAU); g.stroke();
      if (h > 10) efNota(g, ex + e.r, ey - e.r - h - 3, 6, '#fef08a'); g.restore();
    }
    else if (k === 'lfbolt') {   // rayo agarrado: zigzag blanco y amarillo
      const al = 1 - f; g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      for (const [lw, c, aa] of [[12, '253,224,71', 0.35], [4, '255,255,255', 1]]) { g.globalAlpha = al * aa; g.strokeStyle = `rgb(${c})`; g.lineWidth = lw; g.beginPath(); g.moveTo(14, 0); for (let i = 1; i <= 12; i++) g.lineTo(14 + (o.L - 14) * i / 12, (skHash(i, o.seed + ((f * 12) | 0)) - 0.5) * 30 * (i < 12 ? 1 : 0)); g.stroke(); }
      g.globalAlpha = al; g.drawImage(rkGlowSpr('253,250,200'), -10, -20, 40, 40); g.restore();
    }
    else if (k === 'lfbajrang') {   // Bajrang Gun: sombra que crece y un puño gigante que baja del cielo
      const t = f * o.life, p = Math.min(1, t / o.t0), R = o.R, al = t > o.t0 ? 1 - (t - o.t0) / (o.life - o.t0) : 1;
      g.save(); g.globalAlpha = 0.75 * p * al; { const q = R * (0.4 + p * 0.85); g.drawImage(cdSoft('0,0,0'), x - q, y - q, q * 2, q * 2); }
      g.globalAlpha = 0.6 * al; g.strokeStyle = '#f8fafc'; g.lineWidth = 2; efAlcance(g, x, y, R);
      if (t < o.t0 + 0.08) { const s = R * 0.42 * (1 + (1 - p) * 0.7); g.globalAlpha = Math.min(1, p * 1.5) * 0.95; drawFist(x - (1 - p) * 20, y - (1 - p) * 140, o.a + Math.PI / 2, s, SKIN.claro); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + game.t * 3; g.globalAlpha = 0.7 * p; hcirc(x - (1 - p) * 20 + Math.cos(a) * s * 1.1, y - (1 - p) * 140 + Math.sin(a) * s * 1.1, s * 0.22, '#ffffff', 'rgba(148,163,184,.7)', 1); } }   // puño rodeado de nubes
      g.restore();
    }
    else if (k === 'lfbeat') { const Q = o.o, qx = Q ? Q.x - o.x + x : x, qy = Q ? Q.y - o.y + y : y; g.save(); g.globalAlpha = (1 - f) * 0.6; g.strokeStyle = '#ffffff'; g.lineWidth = 2; efCirc(g, qx, qy, 20 + f * 30); g.restore(); }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'lfburn') { g.save(); g.globalAlpha = 0.5 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.3, y - o.r * 1.3, o.r * 2.6, o.r * 2.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.7 - f * 1.2) * (0.8 + 0.2 * Math.sin(game.t * 20 + x)); g.drawImage(rkGlowSpr(LF_FIRE), x - o.r, y - o.r, o.r * 2, o.r * 2); g.restore(); }
    else if (o.k === 'lfcrater') {
      if (!efGrietaDe({ c: { id: 'elastico' } }, g, x, y, o.r * 1.35, Math.min(1, (1 - f) * 2.5), o.r * 0.7 + Math.floor(o.x) % 6, Math.min(1, o.t / 0.12))) { g.save(); g.globalAlpha = 0.6 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.3, y - o.r * 1.3, o.r * 2.6, o.r * 2.6);
      g.strokeStyle = '#1c1917'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + skHash(i, o.r), L = o.r * (0.9 + skHash(i + 2, o.r) * 0.6); g.beginPath(); g.moveTo(x + Math.cos(a) * o.r * 0.4, y + Math.sin(a) * o.r * 0.4); g.lineTo(x + Math.cos(a + 0.1) * L * 0.7, y + Math.sin(a + 0.1) * L * 0.7); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      g.restore(); }
    }
  },
});
AIB.skculv = {   // Culverin: puño negro de haki con brazo que se curva detrás
  draw(b, x, y, a) {
    const g = ctx; g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#1c1917'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - b.vx * 0.06, y - b.vy * 0.06); g.lineTo(x, y); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(rkGlowSpr('255,90,90'), x - 20, y - 20, 40, 40); g.restore(); drawFist(x, y, a, 12, LF_HAKI);
    if (Math.random() < 0.3) rfx({ k: 'lfsteam', x: b.x, y: b.y, vx: 0, vy: -10, drag: 0.2, life: 0.5, s: 6, red: 1 });
  },
  hit(b, e) { skImpact(e.x, e.y, 0.9, '255,120,120', 3); },
};

// ================================================================ registro
skBase('elastico', 'Luffy', 'El de siempre: brazos de goma, Ráfaga elástica y Puño gigante.');
const LF_PERK_CORE = [
  { id: 'brazos', name: 'Brazos largos', max: 2, desc: '+30 % de alcance.', apply: () => { P.reachMult += 0.3; } },
  { id: 'hierro', name: 'Puño de hierro', max: 3, desc: '+30 % de daño.', apply: () => { P.wDmg += 0.3; } } ];
skAdd('elastico', {
  id: 'lfg2', name: 'Gear 2', anims: [null, null, null],
  desc: 'Piel rosada y vapor. Jet Pistol rapidísimos, Jet Gatling, Jet Bazooka y Red Hawk en llamas.',
  c: { name: 'Luffy Gear 2', weapon: 'Jet Pistol', hero: 'lfg2', color: '#fb7185', body: '#dc2626', dmg: 15, fireRate: 3.2, reach: 175, arc: 0.55, knock: 16,
    desc: 'Bombea la sangre a toda velocidad: va envuelto en vapor y sus puñetazos son tan rápidos que casi no se ven.',
    ability: { name: 'Jet Gatling', desc: 'Durante 2,5 s una lluvia de puñetazos rapidísimos hacia delante.' },
    ult: { name: 'Red Hawk', desc: 'Prende el brazo y suelta un puñetazo de fuego enorme que deja una línea en llamas.' } },
  melee: lfG2Melee, ab: lfG2Ab, ult: lfG2Ult, tick: lfTick, air: (Q) => lfG2Air(Q),
  bar: () => [P.lfGat > 0 ? P.lfGat / 2.5 : 0, '#fb7185', 'Gatling'],
  perks: [...LF_PERK_CORE, { id: 'lf2_gat', name: 'Gatling largo', max: 2, desc: 'El Jet Gatling dura 1 s más.', apply: () => { P.lfGatX = (P.lfGatX || 0) + 1; } },
    { id: 'rapida', name: 'Sangre a presión', max: 3, desc: '+15 % de velocidad de golpe.', apply: () => { P.rateMult += 0.15; } } ],
  evo: { sec: ['Jet Bazooka', 6, 'Dos palmas a la vez que mandan volando a los de delante.', () => lfJetBazooka()],
    ab: ['Jet Gatling máximo', 'El Jet Gatling dura 1,5 s más.', () => {}],
    ult: ['Segunda marcha al límite', 'Antes del Red Hawk te aceleras: 6 s más rápido y pegando más.', () => { H.buff('Spd', 6); H.buff('Dmg', 6); }] },
  leg: { id: 'leg', name: 'Haki de armadura', desc: '+40 % de daño y los puñetazos llegan un 20 % más lejos.', apply: () => { P.wDmg += 0.4; P.reachMult += 0.2; } },
});
skAdd('elastico', {
  id: 'lfg3', name: 'Gear 3', anims: [null, null, null],
  desc: 'Huesos inflados: puños gigantes y lentos, Elephant Gun de haki, Gigant Axe y Elephant Gatling.',
  c: { name: 'Luffy Gear 3', weapon: 'Gigant Pistol', hero: 'lfg3', color: '#fde68a', body: '#dc2626', dmg: 40, fireRate: 1.2, reach: 210, arc: 0.9, knock: 34,
    desc: 'Infla los huesos con aire: cada puñetazo es gigante y lento, y con el haki se vuelve negro como el acero.',
    ability: { name: 'Elephant Gun', desc: 'Infla el brazo, lo cubre de haki y suelta un puño gigante que lo aplasta todo delante.' },
    ult: { name: 'Elephant Gatling', desc: 'Una lluvia de 12 puños gigantes de haki sobre la zona de delante.' } },
  melee: lfG3Melee, ab: lfG3Ab, ult: lfG3Ult, tick: lfTick,
  perks: [...LF_PERK_CORE, { id: 'lf3_big', name: 'Huesos de gigante', max: 2, desc: 'El Elephant Gun hace un 30 % más de daño.', apply: () => { P.lfBig = (P.lfBig || 1) + 0.3; } },
    { id: 'lf3_temb', name: 'Puños sísmicos', max: 2, desc: '+15 % de daño.', apply: () => { P.wDmg += 0.15; } } ],
  evo: { sec: ['Gigant Axe', 7, 'Una pierna gigante cae desde arriba donde apuntas y aturde a todos.', () => lfGigantAxe()],
    ab: ['Grizzly Magnum', 'Después del Elephant Gun suelta también una ráfaga de puños durante 1,5 s.', () => { const Q = P; later(0.5, () => { Q.lfGat = 1.5; }); }],
    ult: ['Gigant Rifle', 'Antes de la lluvia te aceleras: 6 s más rápido y pegando más.', () => { H.buff('Spd', 6); H.buff('Dmg', 6); }] },
  leg: { id: 'leg', name: 'Haki del rey', desc: '+40 % de daño y el Elephant Gun se recarga un 25 % antes.', apply: () => { P.wDmg += 0.4; P.abCdMult *= 0.75; } },
});
skAdd('elastico', {
  id: 'lfg4', name: 'Gear 4', anims: [null, null, null],
  desc: 'Boundman: brazos negros de haki, vapor y botes sin parar. Kong Gun, Culverin, Leo Bazooka y King Kong Gun.',
  c: { name: 'Luffy Gear 4', weapon: 'Kong Gun', hero: 'lfg4', color: '#f87171', body: '#b91c1c', dmg: 30, fireRate: 1.6, reach: 200, arc: 0.75, knock: 30,
    desc: 'Boundman: el cuerpo de goma inflado de haki. Bota sin parar, echa vapor y sus puños negros pegan como cañonazos.',
    ability: { name: 'Culverin', desc: 'Dos puños de haki que se curvan y persiguen a los mobs.' },
    ult: { name: 'King Kong Gun', desc: 'Infla el brazo hasta hacerlo descomunal y suelta un puñetazo que arrasa todo lo de delante.' } },
  melee: lfG4Melee, ab: lfG4Ab, ult: lfG4Ult, tick: lfTick, ground: lfG4Ground, air: (Q) => lfG4Air(Q),
  perks: [...LF_PERK_CORE, { id: 'lf4_bote', name: 'Rebote', max: 2, desc: '+10 % de velocidad de golpe.', apply: () => { P.rateMult += 0.1; } },
    { id: 'lf4_haki', name: 'Haki endurecido', max: 2, desc: 'Recibes 3 de daño menos por golpe.', apply: () => { P.armor += 3; } } ],
  evo: { sec: ['Leo Bazooka', 6, 'Dos palmas de haki comprimidas que lanzan por los aires a los de delante.', () => lfLeoBazooka()],
    ab: ['Rhino Schneider', 'Antes de los Culverin embistes hacia delante.', () => { H.dash(140); }],
    ult: ['Snakeman', 'Antes del King Kong Gun te aceleras: 6 s más rápido y pegando más.', () => { H.buff('Spd', 6); H.buff('Dmg', 6); }] },
  leg: { id: 'leg', name: 'Haki de observación', desc: '+40 % de daño y los Culverin atraviesan a 2 mobs más.', apply: () => { P.wDmg += 0.4; P.lfLeg = true; } },
});
skAdd('elastico', {
  id: 'lfg5', name: 'Gear 5', anims: [null, null, null],
  desc: 'Pelo y ropa blancos, nubes al cuello y estilo de dibujos animados. Suelo de goma, Agarrar el rayo y Bajrang Gun.',
  c: { name: 'Luffy Gear 5', weapon: 'Puños de dibujos animados', hero: 'lfg5', color: '#f8fafc', body: '#e2e8f0', reach: 200, arc: 0.7,
    desc: 'El despertar de su fruta: todo se vuelve de goma, pelea como en los dibujos animados y suenan los tambores de la liberación.',
    ability: { name: 'Suelo de goma', desc: 'Convierte el suelo en goma donde apuntas: los mobs botan, se quedan aturdidos y reciben daño.' },
    ult: { name: 'Bajrang Gun', desc: 'Un puño descomunal baja del cielo donde apuntas y lo aplasta todo.' } },
  melee: lfG5Melee, ab: lfRubberFloor, ult: lfG5Ult, tick: lfTick, air: (Q) => lfG5Air(Q),
  perks: [...LF_PERK_CORE, { id: 'rapida', name: 'Ritmo de tambor', max: 3, desc: '+15 % de velocidad de golpe.', apply: () => { P.rateMult += 0.15; } },
    { id: 'lf5_goma', name: 'Goma total', max: 2, desc: '+20 % de daño y alcance.', apply: () => { P.wDmg += 0.2; P.reachMult += 0.2; } } ],
  evo: { sec: ['Agarrar el rayo', 6, 'Agarra un rayo con la mano y lo lanza en línea: atraviesa y aturde.', () => lfGrabBolt()],
    ab: ['Dawn Whip', 'El Suelo de goma también lanza una ola de goma que empuja.', () => { H.nova(220, 40, '#f8fafc', 0.3); }],
    ult: ['Dios del sol Nika', 'Antes del Bajrang Gun te aceleras: 6 s más rápido y pegando más.', () => { H.buff('Spd', 6); H.buff('Dmg', 6); }] },
  leg: { id: 'leg', name: 'Liberación', desc: '+40 % de daño y el Suelo de goma se recarga un 25 % antes.', apply: () => { P.wDmg += 0.4; P.abCdMult *= 0.75; } },
});
skHookEvo('elastico');
SFX_EXTRA.lfjet = (a) => { noiseBurst(a, 0.06, 0.05, 'bandpass', 2800); tone(a, 'sine', 900, 2200, 0.05, 0.012); };
SFX_EXTRA.lfinf = (a) => { tone(a, 'sine', 120, 380, 0.35, 0.04); noiseBurst(a, 0.3, 0.03, 'lowpass', 800); };
SFX_EXTRA.lfboing = (a) => { tone(a, 'sine', 220, 640, 0.1, 0.04); tone(a, 'sine', 640, 300, 0.12, 0.03, 0.09); };
SFX_EXTRA.lfdrum = (a) => { for (let i = 0; i < 4; i++) { tone(a, 'sine', 110, 55, 0.18, 0.08, i * 0.22); noiseBurst(a, 0.06, 0.04, 'lowpass', 300); } };
