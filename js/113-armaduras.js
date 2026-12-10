'use strict';
// =============================================================== Armadura (Iron Man) → 2 skins: War Machine y Hulkbuster
//  · War Machine: armadura gris metal con la cara plateada y la ametralladora rotativa en el hombro. Ráfagas de la
//    ametralladora (cañones que giran, casquillos y trazadoras), Andanada de misiles, C = misil «Ex-Wife» (pesado, se
//    para y revienta) y ulti Fuego a discreción (ametralladora al doble y el lanzamisiles del hombro solo).
//  · Hulkbuster: la armadura gigante roja y dorada. Cuerpo a cuerpo con puños de martillo neumático; Martillo neumático
//    (ráfaga de puñetazos), C = Recambio de Verónica (le cae una pieza del cielo y se repara) y ulti Verónica: el satélite
//    deja caer su cápsula en llamas, que encierra a los mobs en una jaula hexagonal.
// Mismo daño por segundo que la Armadura. Campos sincronizados: wsFull, wsHam (cuentas atrás). Prefijo `ws`.
const WS_TR = '255,214,120', WS_FIRE = '255,140,60', WS_HEX = '255,190,80', WS_W = '255,255,255';
function wsPl(g) { return g.o && g.o.pl; }
function wsShoulder(Q) { const a = Q.angle, px = -Math.sin(a), py = Math.cos(a); return { x: Q.x + Math.cos(a) * 14 + px * Q.r * 0.95, y: Q.y + Math.sin(a) * 14 + py * Q.r * 0.95, a }; }

// ================================================================ fichas
HEROES.wswm = { head: '#4b5563', suit: '#374151', line: '#111827', fist: '#4b5563',
  weapon(g) {   // guanteletes grises con repulsores y la ametralladora rotativa sobre el hombro derecho
    const r = g.r, b = g.rc * 3, pl = wsPl(g), spin = (pl ? (pl._wsSpin || 0) : 0) + g.t * (g.rc > 0.1 ? 40 : 2);
    hhand(12, -r * 0.65, '#4b5563', '#9ca3af', 4.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(rkGlowSpr('125,211,252'), 12 - 5, -r * 0.65 - 5, 10, 10); ctx.restore();
    const sy = r * 0.95; hrect(-6, sy - 5, 14, 10, '#1f2937', '#000', 1.2, 2);   // soporte del hombro
    hrect(4 - b, sy - 3.8, r * 1.5, 7.6, '#374151', '#000', 1, 2);   // cuerpo de la ametralladora
    for (let i = 0; i < 3; i++) { const o = Math.sin(spin + i * 2.09) * 2.4; hrect(4 - b + r * 1.4, sy + o - 0.9, 8, 1.8, '#9ca3af', '#111', 0.5); }   // cañones que giran
    hcirc(4 - b + r * 1.45, sy, 3, null, '#111', 1.2);
    hell(-2, -r * 0.9, r * 0.42, r * 0.3, 0, '#6b7280', '#111', 1);   // hombrera izquierda
  },
  top(g) { const r = g.r; hell(r * 0.35, 0, r * 0.58, r * 0.72, 0, '#d1d5db', '#4b5563', 1.2); hell(r * 0.2, -r * 0.3, r * 0.25, r * 0.12, -0.5, 'rgba(255,255,255,.55)'); ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(-r * 0.1, 0); ctx.stroke(); },
  face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hrect(r * 0.58, s * r * 0.3 - 1.1, 4, 2.2, '#f8fafc'); ctx.restore(); hrect(r * 0.78, -0.8, 3, 1.6, '#374151'); } };
HEROES.wshb = { head: '#b91c1c', suit: '#991b1b', line: '#450a0a', fist: '#b91c1c',
  back(g) {   // espalda enorme con hombreras gigantes y propulsores
    const r = g.r, k = 1.35;
    hell(-r * 0.35, 0, r * 0.95 * k, r * 1.15 * k, 0, '#991b1b', '#450a0a', 2);
    for (const s of [-1, 1]) { hell(-r * 0.15, s * r * 1.15, r * 0.62, r * 0.55, 0, '#b91c1c', '#450a0a', 1.8); hell(-r * 0.25, s * r * 1.2, r * 0.38, r * 0.3, 0, '#facc15', '#a16207', 1); hell(-r * 0.35, s * r * 1.05, r * 0.2, r * 0.08, -0.4, 'rgba(255,255,255,.4)'); }
    for (const s of [-1, 1]) { hrect(-r * 1.55, s * r * 0.45 - 3, 6, 6, '#374151', '#111', 1, 1); }   // toberas
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(g.t * 5); ctx.drawImage(rkGlowSpr('125,211,252'), r * 0.2 - 8, -8, 16, 16); ctx.restore();   // reactor del pecho
  },
  weapon(g) {   // puños gigantes con pistones
    const r = g.r, sw = g.swing || 1, pl = wsPl(g), ham = pl && pl.wsHam > 0;
    for (const s of [-1, 1]) {
      const ext = s === sw ? g.rc * 12 : ham ? Math.abs(Math.sin(g.t * 40 + s)) * 6 : 0, x = 13 + ext, y = s * r * 1.05;
      hrect(2, y - 4.5, 12 + ext, 9, '#7f1d1d', '#450a0a', 1.2, 2);   // antebrazo
      hrect(4, y - 1.5, 8 + ext, 3, '#9ca3af', '#111', 0.6);   // pistón
      ctx.save(); ctx.translate(x, y); hrect(-2, -7.5, 13, 15, '#b91c1c', '#450a0a', 1.6, 3); for (let i = -1; i <= 1; i++) hrect(8, i * 4.5 - 2, 4.5, 4, '#facc15', '#a16207', 0.8, 1); hell(1, -4, 3, 1.5, 0, 'rgba(255,255,255,.4)'); ctx.restore();
    }
  },
  top(g) { const r = g.r; hcirc(r * 0.15, 0, r * 0.62, '#b91c1c', '#450a0a', 1.4); hell(r * 0.42, 0, r * 0.36, r * 0.46, 0, '#facc15', '#a16207', 1); hell(r * 0.3, -r * 0.2, r * 0.16, r * 0.08, -0.5, 'rgba(255,255,255,.5)'); },
  face(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) hrect(r * 0.58, s * r * 0.2 - 1, 3.5, 2, '#a5f3fc'); ctx.restore(); } };

// ================================================================ WAR MACHINE
function wsWMShoot() {
  if (P.fireCd > 0) return false; const c = P.c, full = P.wsFull > 0;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (full ? 2 : 1) * (P.fury > 0 ? 1.3 : 1) * rateBonus()); stats.shots++; P.recoil = 1; P.lastShotT = game.t;
  P._wsSpin = (P._wsSpin || 0) + 1.2;
  const m = wsShoulder(P), n = 1 + P.extraProj, mx = m.x + Math.cos(m.a) * P.r * 1.6, my = m.y + Math.sin(m.a) * P.r * 1.6;
  for (let i = 0; i < n; i++) { const a = m.a + (i - (n - 1) / 2) * 0.06 + rand(-0.05, 0.05); bulletOut(mx, my, a, c.bulletSpeed, c.dmg * P.wDmg, { life: c.range * P.rangeMult / c.bulletSpeed, hitsLeft: 1 + P.pierce, r: 3, color: '#fde68a', knock: c.knock, style: 'skwsmg' }); }
  rfx({ k: 'wsmuz', x: mx, y: my, a: m.a, life: 0.06 });
  if (OPT.fx !== 'bajo' && Math.random() < 0.6) { const pa = m.a + Math.PI / 2; rfx({ k: 'wscase', x: m.x, y: m.y, vx: Math.cos(pa) * rand(90, 150) - Math.cos(m.a) * 30, vy: Math.sin(pa) * rand(90, 150) - Math.sin(m.a) * 30, drag: 0.05, life: 0.5, rot: rand(0, 6), vr: 25 }); }
  if (Math.random() < 0.5) sfx('wsmg'); return true;
}
function wsSalvo(n, dmg) {   // andanada de misiles desde el hombro y la espalda
  const Q = P;
  for (let k = 0; k < n; k++) later(k * 0.05, () => withPlayer(Q, () => { const a = P.angle + (k - (n - 1) / 2) * 0.22, px = -Math.sin(P.angle), s = k % 2 ? 1 : -1; bulletOut(P.x - Math.cos(P.angle) * 6 + px * s * 12, P.y - Math.sin(P.angle) * 6 + Math.cos(P.angle) * s * 12, a, 520, dmg, { life: 2.5, r: 6, color: '#ef4444', knock: 8, style: 'skwsmis', homing: 5, boom: { r: 60, k: 0.8 } }); rfx({ k: 'irsmoke', x: P.x, y: P.y, life: 0.6, s: 9 }); sfx('wsmis'); }));
}
function wsWMAb() { wsSalvo(8 + (P.missileExtra || 0), 22 * P.wDmg); addText(P.x, P.y - 40, '¡ANDANADA!', '#fca5a5', 16, true, 0.8); }
function wsExWife() {   // C: misil enorme y lento que se para, parpadea… y revienta
  const a = P.angle, tg = H.aim(340), Q = P;
  rfx({ k: 'wsexw', x: P.x, y: P.y, tx: tg.x, ty: tg.y, a, life: 1.2 }); sfx('wsmis');
  later(1.2, () => withPlayer(Q, () => { explosionAt(tg.x, tg.y, 160 * P.wDmg, 150, '#f97316', true); rkGlow(tg.x, tg.y, 160, 0.35, WS_FIRE); rkRing(tg.x, tg.y, 20, 170, 0.45, 8, WS_FIRE, 0); kfx({ k: 'wsburn', x: tg.x, y: tg.y, life: 4, r: 70 }); for (let i = 0; i < 10; i++) rfx({ k: 'irsmoke', x: tg.x + rand(-40, 40), y: tg.y + rand(-40, 40), life: rand(0.8, 1.4), s: rand(14, 24), dark: 1 }); game.shake = Math.max(game.shake, 16); addText(tg.x, tg.y - 60, '¡EX-WIFE!', '#fdba74', 20, true, 1); sfx('nuke'); }));
}
function wsWMUlt() { P.wsFull = 5 + (P.evoUlt ? 2 : 0); P._wsMt = 0; P.fireCd = 0; rkRing(P.x, P.y, 14, 140, 0.4, 5, WS_TR, 0); banner('¡FUEGO A DISCRECIÓN!', ''); game.shake = Math.max(game.shake, 8); sfx('charge', 0.4); }
function wsWMTick(dt) {
  if (P.wsFull > 0) {
    P.wsFull = Math.max(0, P.wsFull - dt); P._wsMt = (P._wsMt || 0) - dt;
    if (P._wsMt <= 0) { P._wsMt = 0.45; const e = nearestEnemy(P.x, P.y, 600); if (e) { const a = Math.atan2(e.y - P.y, e.x - P.x); for (const s of [-1, 1]) bulletOut(P.x - Math.cos(P.angle) * 6, P.y - Math.sin(P.angle) * 6, a + s * 0.25, 540, 30 * P.wDmg, { life: 2.2, r: 6, color: '#ef4444', knock: 8, style: 'skwsmis', homing: 6, boom: { r: 60, k: 0.8 } }); sfx('wsmis'); } }
  }
}
function wsWMAir(Q, cx, cy) {   // en la ulti: cañones al rojo y humo del hombro
  if (!(Q.wsFull > 0)) return; const m = wsShoulder(Q), x = m.x - cx + Math.cos(m.a) * Q.r * 1.5, y = m.y - cy + Math.sin(m.a) * Q.r * 1.5;
  const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(WS_FIRE), x - 10, y - 10, 20, 20); g.restore();
  if (Math.random() < 0.3) rfx({ k: 'irsmoke', x: m.x, y: m.y, life: 0.6, s: 6 });
}
AIB.skwsmg = {   // bala trazadora de la ametralladora
  draw(b, x, y, a) { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = `rgba(${WS_TR},.45)`; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, 0); g.lineTo(2, 0); g.stroke(); g.strokeStyle = '#fff7ed'; g.lineWidth = 1.5; g.stroke(); g.restore(); },
  hit(b, e) { if (OPT.fx !== 'bajo') rkSparks(b.x, b.y, 2, 180, WS_TR, Math.atan2(b.vy, b.vx) + Math.PI, 0.8); },
};
AIB.skwsmis = {   // misil gris con franja roja y estela de humo
  draw(b, x, y, a) {
    const g = ctx; g.save(); g.translate(x, y); g.rotate(a);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(WS_FIRE), -18, -7, 14, 14); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    hrect(-7, -2.6, 13, 5.2, '#9ca3af', '#111', 1, 2); hrect(-2, -2.6, 2, 5.2, '#dc2626'); g.fillStyle = '#4b5563'; g.beginPath(); g.moveTo(6, -2.6); g.lineTo(10, 0); g.lineTo(6, 2.6); g.closePath(); g.fill();
    g.fillStyle = '#374151'; g.beginPath(); g.moveTo(-7, -2.6); g.lineTo(-10, -5); g.lineTo(-4, -2.6); g.moveTo(-7, 2.6); g.lineTo(-10, 5); g.lineTo(-4, 2.6); g.fill();
    g.restore();
    if (Math.random() < 0.8) rfx({ k: 'irsmoke', x: b.x - b.vx * 0.015, y: b.y - b.vy * 0.015, life: rand(0.5, 0.8), s: rand(5, 8) });
  },
  hit(b, e) { },
};

// ================================================================ HULKBUSTER
function wsHBMelee() {   // puñetazo con martillo neumático: golpe y tres sacudidas rápidas
  const c = P.c, R = c.reach * P.reachMult; P.swing = -(P.swing || 1); stats.shots++; P.recoil = 1;
  const hits = coneHit(R, c.arc, c.dmg * P.wDmg, c.knock, false), p = { x: P.x + Math.cos(P.angle) * R * 0.75, y: P.y + Math.sin(P.angle) * R * 0.75 };
  rfx({ k: 'wspunch', x: P.x, y: P.y, o: P, a: P.angle, R, side: P.swing, life: 0.3 });
  for (let i = 0; i < 3; i++) later(0.05 + i * 0.05, () => { rkRing(p.x, p.y, 6, 34 + i * 8, 0.16, 2.5, '255,220,180', 0); if (hits.length) game.shake = Math.max(game.shake, 3); });
  for (const e of hits) { skImpact(e.x, e.y, 0.9, '255,200,150', 0); kjDust(e.x, e.y, 20, 0.4); }
  if (hits.length) { game.shake = Math.max(game.shake, 6); sfx('wspunch'); } else sfx('punch');
  return true;
}
function wsHBAb() { P.wsHam = 0.7; P._wsHt = 0; addText(P.x, P.y - 46, '¡TA-TA-TA-TA!', '#fca5a5', 16, true, 0.7); }
function wsHBTick(dt) {
  if (P.wsHam > 0) {
    P.wsHam = Math.max(0, P.wsHam - dt); P._wsHt = (P._wsHt || 0) - dt;
    if (P._wsHt <= 0) { P._wsHt = 0.1; P.swing = -(P.swing || 1); P.recoil = 1; const R = P.c.reach * P.reachMult * 1.1, hits = coneHit(R, 1.2, 30 * P.wDmg * (P.wsHamK || 1), 14, false); rfx({ k: 'wspunch', x: P.x, y: P.y, o: P, a: P.angle + rand(-0.3, 0.3), R, side: P.swing, life: 0.18 }); for (const e of hits) skImpact(e.x, e.y, 0.7, '255,200,150', 0); game.shake = Math.max(game.shake, 4); sfx('wspunch'); }
  }
  if (P.wsRage > 0) P.wsRage = Math.max(0, P.wsRage - dt);
}
function wsPod(x, y, t, big) { rfx({ k: 'wspod', x, y, life: t + 0.4, t0: t, big: big ? 1 : 0, seed: Math.random() * 9 }); }
function wsSpare() {   // C: Verónica manda una pieza de recambio que cae del cielo
  const Q = P, a = P.angle + Math.PI, x = P.x + Math.cos(a) * 50, y = P.y + Math.sin(a) * 50;
  wsPod(x, y, 0.8, false); sfx('wsfall');
  later(0.8, () => withPlayer(Q, () => { kjDust(x, y, 40, 0.6); rkRing(x, y, 6, 60, 0.3, 3, '125,211,252', 0); H.heal(0.3); H.shield(2); rkSparks(P.x, P.y, 10, 240, '125,211,252'); addText(P.x, P.y - 44, '¡REPARADO!', '#7dd3fc', 16, true, 0.9); sfx('magic'); }));
}
function wsVeronica() {   // ulti: la cápsula de Verónica cae en llamas y encierra a los mobs en una jaula hexagonal
  const Q = P, tg = H.aim(240), R = 180, t = 1.1;
  wsPod(tg.x, tg.y, t, true); banner('¡VERÓNICA!', ''); sfx('wsfall');
  later(t, () => withPlayer(Q, () => {
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, tg.x, tg.y) < (R + e.r) ** 2) { onHit(e, 300 * P.wDmg, e.x - tg.x, e.y - tg.y, 10); stun(e, 3 + (P.evoUlt ? 1 : 0)); }
    H.zone(tg, R, 0, 3 + (P.evoUlt ? 1 : 0), '#facc15', 0); zones[zones.length - 1].fx = 'wscage';
    kfx({ k: 'wsburn', x: tg.x, y: tg.y, life: 5, r: 90 }); kjDust(tg.x, tg.y, 160, 1.2); rkGlow(tg.x, tg.y, 200, 0.35, WS_FIRE); rkRing(tg.x, tg.y, 20, R * 1.4, 0.5, 9, WS_FIRE, 0);
    for (let i = 0; i < 14; i++) rkChunk(tg.x, tg.y, rand(0, TAU), rand(160, 340), '#44403c');
    P.wsRage = 6; H.buff('Dmg', 6);
    game.shake = Math.max(game.shake, 24); game.flash = Math.max(game.flash, 0.2); sfx('nuke');
  }));
}
function wsHBGround(Q, cx, cy) {   // sombra grande (es enorme) y pisadas
  const g = ctx; g.save(); g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(Q.x - cx + 3, Q.y - cy + 5, Q.r * 1.7, Q.r * 1.5, 0, 0, TAU); g.fill(); g.restore();
  if (Q.moving && !(Q._wsStep > game.t)) { Q._wsStep = game.t + 0.32; kjDust(Q.x, Q.y, 18, 0.3); }
}
function wsHBAir(Q, cx, cy) { if (Q.wsRage > 0 && Math.random() < 0.3) rfx({ k: 'gzember', x: Q.x + rand(-20, 20), y: Q.y + rand(-20, 20), vx: rand(-20, 20), vy: rand(-50, -20), drag: 0.5, life: 0.5 }); }
// dibujo de la jaula hexagonal (zona 'evoz' con fx 'wscage', se dibuja desde drawZone vía SKZ)
SKZ.wscage = function wsCageDraw(z, x, y) {
  const g = ctx, f = z.t / z.life, k = Math.min(1, z.t * 5, (1 - f) * 6);
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.15 * k; g.fillStyle = `rgb(${WS_HEX})`; g.beginPath(); g.arc(x, y, z.r, 0, TAU); g.fill();
  g.globalAlpha = 0.7 * k; g.strokeStyle = `rgb(${WS_HEX})`; g.lineWidth = 1.2;
  const s = 22; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const hx = x + (i + (j % 2 ? 0.5 : 0)) * s * 1.5, hy = y + j * s * 0.87; if ((hx - x) ** 2 + (hy - y) ** 2 > (z.r - 10) ** 2) continue; g.beginPath(); for (let q = 0; q <= 6; q++) { const a = q / 6 * TAU; q ? g.lineTo(hx + Math.cos(a) * s * 0.5, hy + Math.sin(a) * s * 0.5) : g.moveTo(hx + Math.cos(a) * s * 0.5, hy + Math.sin(a) * s * 0.5); } g.stroke(); }
  g.lineWidth = 4; g.globalAlpha = (0.8 + 0.2 * Math.sin(game.t * 12)) * k; g.beginPath(); g.arc(x, y, z.r, 0, TAU); g.stroke();
  g.restore();
};

// ================================================================ partículas propias (prefijo ws)
aiReg('ws', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'wsmuz') { g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(0, -4); g.lineTo(14, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.drawImage(rkGlowSpr(WS_TR), -9, -9, 18, 18); g.restore(); }
    else if (k === 'wscase') { g.save(); g.translate(x, y); g.rotate(o.rot); g.fillStyle = '#ca8a04'; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
    else if (k === 'wsexw') {   // misil pesado «EX-WIFE»: vuela, cae, se para y parpadea
      const fl = Math.min(1, f / 0.5), mx = x + (o.tx - o.x) * rkOut(fl), my = y + (o.ty - o.y) * rkOut(fl), h = fl < 1 ? Math.sin(fl * Math.PI) * 30 : 0;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(mx, my + 4, 16, 6, o.a, 0, TAU); g.fill();
      g.save(); g.translate(mx, my - h); g.rotate(o.a + (fl >= 1 ? 0.25 : 0)); hrect(-16, -5.5, 30, 11, '#6b7280', '#111', 1.4, 4); hrect(-6, -5.5, 4, 11, '#dc2626'); g.fillStyle = '#374151'; g.beginPath(); g.moveTo(14, -5.5); g.lineTo(22, 0); g.lineTo(14, 5.5); g.closePath(); g.fill();
      g.fillStyle = '#f8fafc'; g.font = 'bold 5px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EX-WIFE', 5, 0.5); g.restore();
      if (fl >= 1 && Math.sin(f * 60) > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr('255,60,60'), mx - 10, my - 10, 20, 20); g.restore(); }   // luz de aviso que parpadea
      if (fl < 1 && Math.random() < 0.8) rfx({ k: 'irsmoke', x: mx + o.x - x, y: my - h + o.y - y, life: 0.7, s: 9 });
    }
    else if (k === 'wspunch') {   // brazo del Hulkbuster que sale con el pistón y la onda del golpe
      const Q = o.o, qx = Q ? Q.x - o.x + x : x, qy = Q ? Q.y - o.y + y : y, p = f < 0.3 ? rkOut(f / 0.3) : 1 - (f - 0.3) / 0.7, d = o.R * 0.7 * p, px = qx + Math.cos(o.a) * d + Math.cos(o.a + 1.57) * o.side * 14, py = qy + Math.sin(o.a) * d + Math.sin(o.a + 1.57) * o.side * 14;
      g.save(); g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(px - Math.cos(o.a) * 30 + Math.cos(o.a + 1.57) * s * 8, py - Math.sin(o.a) * 30 + Math.sin(o.a + 1.57) * s * 8); g.lineTo(px - Math.cos(o.a) * 12 + Math.cos(o.a + 1.57) * s * 8, py - Math.sin(o.a) * 12 + Math.sin(o.a + 1.57) * s * 8); g.stroke(); } g.restore();
      drawFist(px, py, o.a, 11, '#b91c1c');
      if (f > 0.25 && f < 0.5) impactStar(px + Math.cos(o.a) * 12, py + Math.sin(o.a) * 12, 16, 1 - (f - 0.25) / 0.25);
    }
    else if (k === 'wspod') {   // cápsula de Verónica que cae del cielo envuelta en llamas
      const t = f * o.life, p = Math.min(1, t / o.t0), sz = o.big ? 34 : 12, h = (1 - p) * (o.big ? 320 : 180), al = t > o.t0 ? 1 - (t - o.t0) / (o.life - o.t0) : 1;
      g.save(); g.globalAlpha = 0.4 * p * al; g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, sz * (0.5 + p * 0.7), 0, TAU); g.fill();
      if (o.big) { g.globalAlpha = 0.6 * al; g.strokeStyle = `rgb(${WS_HEX})`; g.lineWidth = 2; g.setLineDash([8, 6]); g.lineDashOffset = -game.t * 40; g.beginPath(); g.arc(x, y, 180, 0, TAU); g.stroke(); g.setLineDash([]); }
      if (t < o.t0) {
        const py = y - h, s = 1 + (1 - p) * 0.6; g.globalAlpha = 1;
        g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(WS_FIRE), x - sz * 1.6 * s, py - sz * 1.2 * s - sz * 0.8, sz * 3.2 * s, sz * 3.2 * s); g.globalCompositeOperation = 'source-over';   // reentrada en llamas
        g.save(); g.translate(x, py); g.scale(s, s); g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; i ? g.lineTo(Math.cos(a) * sz, Math.sin(a) * sz) : g.moveTo(Math.cos(a) * sz, Math.sin(a) * sz); } g.closePath();
        g.fillStyle = o.big ? '#374151' : '#6b7280'; g.fill(); g.strokeStyle = '#111'; g.lineWidth = 2; g.stroke(); hcirc(0, 0, sz * 0.4, '#b91c1c', '#450a0a', 1.5); hcirc(0, 0, sz * 0.15, '#facc15'); hell(-sz * 0.4, -sz * 0.4, sz * 0.3, sz * 0.12, -0.6, 'rgba(255,255,255,.35)');
        g.restore();
        if (Math.random() < 0.7) rfx({ k: 'irsmoke', x: x + o.x - x + rand(-6, 6), y: py + o.y - y - sz, life: 0.6, s: sz * 0.5, dark: 1 });
      }
      g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'wsburn') { g.save(); g.globalAlpha = 0.55 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.4, y - o.r * 1.4, o.r * 2.8, o.r * 2.8); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.6 - f * 1.2); g.drawImage(rkGlowSpr(WS_FIRE), x - o.r, y - o.r, o.r * 2, o.r * 2); g.restore(); }
  },
});

// ================================================================ registro
skBase('armadura', 'Iron Man', 'El de siempre: repulsores, micromisiles y el Unirrayo del pecho.');
skAdd('armadura', {
  id: 'wswm', name: 'War Machine', anims: [null, null, null],
  desc: 'Gris metal con la ametralladora rotativa al hombro. Andanada de misiles, misil Ex-Wife y Fuego a discreción.',
  c: { name: 'War Machine', weapon: 'Ametralladora de hombro', hero: 'wswm', color: '#9ca3af', body: '#374151', fireRate: 10, dmg: 6, bulletSpeed: 1050, range: 680, knock: 3,
    desc: 'La armadura de guerra: más blindaje, más armas. Barre con la ametralladora rotativa del hombro y lo remata todo con misiles.',
    ability: { name: 'Andanada de misiles', desc: 'Suelta 8 misiles del hombro y la espalda que persiguen a los mobs.' },
    ult: { name: 'Fuego a discreción', desc: 'Durante 5 s la ametralladora dispara el doble de rápido y el lanzamisiles del hombro dispara solo a los mobs cercanos.' } },
  shoot: wsWMShoot, ab: wsWMAb, ult: wsWMUlt, tick: wsWMTick, air: wsWMAir,
  bar: () => [P.wsFull > 0 ? P.wsFull / (5 + (P.evoUlt ? 2 : 0)) : 0, '#fde68a', 'A discreción'],
  perks: [
    { id: 'wsw_cad', name: 'Cadencia', max: 3, desc: '+15 % de velocidad de disparo.', apply: () => { P.rateMult += 0.15; } },
    { id: 'wsw_cal', name: 'Munición perforante', max: 2, desc: 'Las balas atraviesan a 1 mob más.', apply: () => { P.pierce += 1; } },
    { id: 'misiles', name: 'Más misiles', max: 2, desc: 'La andanada lanza 2 misiles más.', apply: () => { P.missileExtra += 2; } },
    { id: 'wsw_blin', name: 'Blindaje de guerra', max: 2, desc: 'Recibes 3 de daño menos por golpe.', apply: () => { P.armor += 3; } } ],
  evo: { sec: ['Misil Ex-Wife', 8, 'Un misil enorme que vuela, se queda parado un momento… y revienta en una explosión gigante.', () => wsExWife()],
    ab: ['Andanada doble', 'La andanada suelta una segunda tanda 0,5 s después.', () => { const Q = P; later(0.5, () => withPlayer(Q, () => wsSalvo(6, 22 * P.wDmg))); }],
    ult: ['Arsenal completo', 'Fuego a discreción dura 2 s más.', () => {}] },
  leg: { id: 'leg', name: 'Máquina de guerra', desc: '+2 balas por disparo y +20 % de daño.', apply: () => { P.extraProj += 2; P.wDmg += 0.2; } },
});
skAdd('armadura', {
  id: 'wshb', name: 'Hulkbuster', anims: [null, null, null],
  desc: 'La armadura gigante roja y dorada: puñetazos de martillo neumático, recambios de Verónica y la cápsula que cae del cielo.',
  c: { name: 'Hulkbuster', weapon: 'Puños neumáticos', hero: 'wshb', kind: 'melee', style: 'punch', color: '#fbbf24', body: '#991b1b', sound: 'claw', reach: 92, arc: 1.3, dmg: 30, fireRate: 2, knock: 26,
    desc: 'La armadura de Verónica, hecha para pararle los pies a Hulk. Enorme y lenta, pega con puños de martillo neumático.',
    ability: { name: 'Martillo neumático', desc: 'Una ráfaga de puñetazos neumáticos hacia delante durante 0,7 s.' },
    ult: { name: 'Verónica', desc: 'La cápsula del satélite Verónica cae del cielo donde apuntas, encierra 3 s a los mobs en una jaula hexagonal y te deja más fuerte 6 s.' } },
  melee: wsHBMelee, ab: wsHBAb, ult: wsVeronica, tick: wsHBTick, ground: wsHBGround, air: wsHBAir,
  perks: [
    { id: 'wsh_pis', name: 'Pistones reforzados', max: 3, desc: '+20 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.2; } },
    { id: 'wsh_ham', name: 'Martillo largo', max: 2, desc: 'El Martillo neumático pega un 30 % más.', apply: () => { P.wsHamK = (P.wsHamK || 1) + 0.3; } },
    { id: 'wsh_blin', name: 'Placas de Verónica', max: 3, desc: 'Recibes 3 de daño menos por golpe.', apply: () => { P.armor += 3; } },
    { id: 'wsh_alc', name: 'Brazos extensibles', max: 2, desc: '+20 % de alcance.', apply: () => { P.reachMult += 0.2; } } ],
  evo: { sec: ['Recambio de Verónica', 12, 'Verónica manda una pieza de recambio desde el cielo: te cura un 30 % y te protege 2 s.', () => wsSpare()],
    ab: ['Agarre', 'El Martillo neumático empieza con un empujón que acerca a los mobs.', () => H.nova(150, 20, '#fbbf24', 0.2)],
    ult: ['Jaula reforzada', 'La jaula de Verónica dura 1 s más.', () => {}] },
  leg: { id: 'leg', name: 'Protocolo Verónica', desc: '+40 % de daño y la ulti se carga un 30 % más rápido.', apply: () => { P.wDmg += 0.4; P.ultMult *= 1.3; } },
});
skHookEvo('armadura');
SFX_EXTRA.wsmg = (a) => { noiseBurst(a, 0.05, 0.05, 'bandpass', 1800); tone(a, 'square', 160, 90, 0.04, 0.015); };
SFX_EXTRA.wsmis = (a) => { noiseBurst(a, 0.3, 0.05, 'lowpass', 1200); tone(a, 'sawtooth', 300, 900, 0.25, 0.012); };
SFX_EXTRA.wspunch = (a) => { noiseBurst(a, 0.1, 0.1, 'lowpass', 800); tone(a, 'square', 140, 50, 0.1, 0.05); for (let i = 1; i < 3; i++) tone(a, 'square', 220, 120, 0.03, 0.02, i * 0.05); };
SFX_EXTRA.wsfall = (a) => { tone(a, 'sawtooth', 1600, 200, 1.0, 0.025); noiseBurst(a, 1.0, 0.04, 'bandpass', 900); };
