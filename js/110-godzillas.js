'use strict';
// =============================================================== Kaiju: dos estilos más de Godzilla (se eligen en el vestuario con los otros 3)
//  · Godzilla Última (Singular Point): rojo carmesí con líneas que brillan como brasas. Sus zarpazos sueltan Polvo rojo
//    (corroe), el Rayo carmesí lleva anillos que viajan por él, la C hace brotar cristales de Archetype en línea y la
//    ulti «Catástrofe roja» es una ola de polvo rojo que barre la pantalla y cristaliza el suelo.
//  · Godzilla Earth (la trilogía de anime): gigantesco, de corteza vegetal y placas enormes. Lento y durísimo; pisotones
//    pesados, Rayo calorífico finísimo de largo alcance que revienta al final, C = Escudo asimétrico (campo
//    electromagnético que para las balas) y ulti «Pulso electromagnético», que aturde a todos y le deja sobrecalentado.
// Se apuntan en GZ_X (84-godzilla.js). Campos sincronizados: gqHeat, gqShield (segundos que quedan). Prefijo `gq`.
const GQ_RED = '255,70,45', GQ_CRYS = '255,60,100', GQ_CYAN = '125,211,252', GQ_HOT = '255,150,60', GQ_W = '255,255,255';
GZ_STYLES.push(
  ['ult', 'Godzilla Última', 'Singular Point: rojo carmesí y Polvo rojo que corroe. Rayo carmesí con anillos, cristales de Archetype y la Catástrofe roja.'],
  ['earth', 'Godzilla Earth', 'El de la trilogía de anime: enorme y lento pero durísimo. Rayo calorífico de largo alcance, escudo electromagnético y un pulso que aturde a todos.'],
);
GZ_LOOK.ult = { body: '#5b2219', dark: '#200a07', plate: '#d9573b', pline: '#4a140c', glow: '#ffd0b0', gc: GQ_RED, eye: '#fde047', lglow: '#f0f8ff', lgc: '210,235,255' };   // al cargar, aletas con luz blanca azulada
GZ_LOOK.earth = { body: '#3a3d33', dark: '#14150f', plate: '#7d8a8f', pline: '#1d2326', glow: '#e0f7ff', gc: GQ_CYAN, eye: '#fb923c' };

// ================================================================ ÚLTIMA
function gqClaw(Q, a, R, big) { rfx({ k: 'gqclaw', x: Q.x, y: Q.y, o: Q, a, R, life: big ? 0.32 : 0.22, big: big ? 1 : 0, fl: Q.swing || 1 }); }
function gqDustHit(e, k) { applyDot(e, 7 * P.wDmg * (P.gqDust || 1) * (k || 1), 2.5, '#ff4d2e'); if (OPT.fx !== 'bajo') for (let i = 0; i < 3; i++) rfx({ k: 'gqmote', x: e.x + rand(-8, 8), y: e.y + rand(-8, 8), vx: rand(-40, 40), vy: rand(-60, -10), drag: 0.3, life: rand(0.6, 1.1), s: rand(1.5, 3) }); }
function gqUltMelee(R, base) {
  const c = P.c, big = (P.gzCombo = (P.gzCombo + 1) % 3) === 0;
  const hits = coneHit(R * (big ? 1.15 : 1), c.arc, base * 0.92 * (big ? 1.35 : 1) * (P.gqClaw || 1), c.knock * (big ? 1.5 : 1), false);
  for (const e of hits) { gqDustHit(e); if (P.gqSpread) for (const o of enemies) if (o !== e && !o.dead && d2(o.x, o.y, e.x, e.y) < 70 * 70) gqDustHit(o, 0.5); }
  gqClaw(P, P.angle, R, big);
  if (big) { game.shake = Math.max(game.shake, 5); rkGlow(P.x + Math.cos(P.angle) * R * 0.6, P.y + Math.sin(P.angle) * R * 0.6, 50, 0.16, GQ_RED); for (let i = 0; i < 10; i++) { const a = P.angle + rand(-0.8, 0.8), v = rand(120, 260); rfx({ k: 'gqmote', x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.08, life: rand(0.5, 0.9), s: rand(2, 3.5) }); } }
  for (const e of hits) skImpact(e.x, e.y, big ? 0.9 : 0.6, GQ_RED, 0);
  sfx('claw'); return true;
}
function gqUltAb(base) { P.breath = Object.assign(base, { t: 1.3, total: 1.3, pal: 'red', wide: 1.0, fireT: 2.6, gq: 1, eye: 20 * gzK(P), taper: 150 }); sfx('charge', 1.3); }   // sale fino de la boca y se abre al cruzar los anillos (gzChargeAir)
function gqUltBeam(Q, b, cx, cy, w, fade) {   // núcleo blanco caliente y polvo rojo que se desprende (los 7 anillos los dibuja gzChargeAir)
  const g = ctx, e = b.eye || 14, a = b.ang, ux = Math.cos(a), uy = Math.sin(a), ox = Q.x + ux * e - cx, oy = Q.y + uy * e - cy, L = b.len || 0, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = fade * 0.8; g.strokeStyle = '#ffd6c2'; g.lineWidth = w * 0.22; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + ux * L, oy + uy * L); g.stroke();   // núcleo blanco caliente
  const pul = 1 + 0.25 * Math.sin(t * 38); g.globalAlpha = fade; g.drawImage(rkGlowSpr(GQ_RED), ox + ux * L - w * 2.6 * pul, oy + uy * L - w * 2.6 * pul, w * 5.2 * pul, w * 5.2 * pul); g.drawImage(rkGlowSpr(GQ_W), ox + ux * L - w * 0.8, oy + uy * L - w * 0.8, w * 1.6, w * 1.6);
  g.restore();
  if (Math.random() < 0.7) { const d = Math.random() * L; rfx({ k: 'gqmote', x: Q.x + ux * (e + d), y: Q.y + uy * (e + d), vx: -uy * rand(-80, 80), vy: ux * rand(-80, 80), drag: 0.2, life: rand(0.5, 0.9), s: rand(1.5, 3) }); }
  if (Math.random() < 0.3) kfx({ k: 'gqscorch', x: Q.x + ux * (e + L), y: Q.y + uy * (e + L), life: 3, r: w * 0.9 });
}
function gqCrystal(x, y, dmg, st, delay, s) {   // un grupo de cristales de Archetype que brota del suelo
  later(delay, () => {
    if (obstacleAt(x, y)) return;
    rfx({ k: 'gqcrys', x, y, life: 1.7, s: s || rand(15, 22), seed: Math.random() * 100 });
    kfx({ k: 'gqcrack', x, y, life: 2.6, r: (s || 18) * 2.2, seed: Math.random() * 100 });
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (60 + e.r) ** 2) { damageEnemy(e, dmg); stun(e, st); }
    rkGlow(x, y, 40, 0.18, GQ_CRYS); if (OPT.fx !== 'bajo') rkSparks(x, y, 4, 220, '255,180,200');
  });
}
function gqCrystalLine() {   // C: cristales en línea hacia donde apuntas
  const a = P.angle, k = P.gqCrysDmg || 1; let x = P.x, y = P.y;
  for (let i = 0; i < 8; i++) { x += Math.cos(a) * 48; y += Math.sin(a) * 48; if (obstacleAt(x, y)) break; gqCrystal(x + rand(-10, 10), y + rand(-10, 10), 45 * P.wDmg * k, 0.8, i * 0.06, 19 + i * 1.5); }
  game.shake = Math.max(game.shake, 6); sfx('gqcrys');
}
function gqUltUlt() {   // Catástrofe roja: ola de polvo rojo + cristales de Archetype por todas partes
  const R = 560 * (P.gqBig || 1), x0 = P.x, y0 = P.y, k = P.gqCrysDmg || 1;
  rfx({ k: 'gqwave', x: x0, y: y0, R, life: 2.3 });
  rkRing(x0, y0, P.r, 220, 0.5, 10, GQ_RED, 0); rkGlow(x0, y0, 220, 0.5, GQ_RED); game.flash = Math.max(game.flash, 0.3); game.shake = Math.max(game.shake, 18);
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - x0, dy = e.y - y0, d = Math.hypot(dx, dy) || 1; if (d > R + e.r) continue;
    later(d / R * 1.5, () => { if (e.dead) return; damageEnemy(e, 160 * P.wDmg); applyDot(e, 20 * P.wDmg * (P.gqDust || 1), 4, '#ff4d2e'); e.slow = Math.max(e.slow || 0, 3); if (e.type !== 'jefe') { e.x += dx / d * 50; e.y += dy / d * 50; } });
  }
  const tg = enemies.filter(e => !e.dead && d2(e.x, e.y, x0, y0) < R * R).sort(() => Math.random() - 0.5).slice(0, 10);
  for (let i = 0; i < 16; i++) { const e = tg[i], a = Math.random() * TAU, d = rand(90, R * 0.85), px = e ? e.x : x0 + Math.cos(a) * d, py = e ? e.y : y0 + Math.sin(a) * d; gqCrystal(px, py, 90 * P.wDmg * k, 1.5, 0.3 + Math.hypot(px - x0, py - y0) / R * 1.5, rand(26, 34)); }
  later(1.2, () => H.zone({ x: x0, y: y0 }, R * 0.55, 15, 6, '#ef4444', 0.4));
  if (P.evoUlt) { H.heal(0.25); H.shield(2); }
  banner('¡CATÁSTROFE ROJA!', ''); sfx('nuke');
}
function gqUltTick(dt) {
  const b = P.breath;
  if (P.evoAb && b && b.gq && b.phase === 'fire') { P._gqDz = (P._gqDz || 0) - dt; if (P._gqDz <= 0) { P._gqDz = 0.4; const e = b.eye || 14; H.zone({ x: P.x + Math.cos(b.ang) * (e + b.len), y: P.y + Math.sin(b.ang) * (e + b.len) }, 70, 20, 3, '#ef4444', 0.3); } }
}
function gqUltBody(x, y, a, t, Q, L, o) {   // vetas al rojo por todo el cuerpo y polvo rojo que se le escapa
  if (Q && !o.preview && OPT.fx !== 'bajo' && Math.random() < 0.12) rfx({ k: 'gqmote', x: Q.x + rand(-Q.r, Q.r), y: Q.y + rand(-Q.r, Q.r), vx: rand(-15, 15), vy: rand(-40, -15), drag: 0.5, life: rand(0.8, 1.3), s: rand(1.2, 2.4) });
}

// ================================================================ EARTH
function gqEarthMelee(R, base) {
  const c = P.c; P.fireCd *= 1.35;   // pisotones lentos y pesados (mismo daño por segundo)
  const hits = coneHit(R * 1.3, Math.min(TAU, c.arc * 1.25), base * 1.35 * (P.gqStomp || 1), c.knock * 1.8, false);
  const a = P.angle, d = R * 0.75, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
  rfx({ k: 'gqrake', x: P.x, y: P.y, a, R: R * 1.3, life: 0.3, fl: P.swing || 1 });
  kfx({ k: 'gqcrack', x, y, life: 2, r: 34, seed: Math.random() * 100, earth: 1 });
  kjDust(x, y, 40, 0.8); for (let i = 0; i < 5; i++) rkChunk(x, y, a + rand(-1, 1), rand(90, 200), i % 2 ? '#4b4a40' : '#2a2a22');
  for (const e of hits) skImpact(e.x, e.y, 0.9, '200,220,230', 0);
  game.shake = Math.max(game.shake, hits.length ? 6 : 3); sfx('punch'); return true;
}
function gqEarthAb(base) { P.breath = Object.assign(base, { t: 1.8, total: 1.8, pal: 'blue', wide: 0.45 * (P.gqWide || 1), fireT: 3, maxLen: 2400, gqe: 1, eye: 26 * gzK(P), taper: 0 }); P._gqBoom = 0.3; sfx('charge', 1.8); }   // el rayo nace delante de la boca
function gqEarthBeam(Q, b, cx, cy, w, fade) {   // núcleo finísimo, ondas de choque a cámara lenta alrededor y deformación por el calor
  const g = ctx, e = b.eye || 14, a = b.ang, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, ox = Q.x + ux * e - cx, oy = Q.y + uy * e - cy, L = b.len || 0, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = fade; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, w * 0.25); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + ux * L, oy + uy * L); g.stroke();
  for (let k = 0; k < 5; k++) {   // ondas de choque que se abren despacio a lo largo del rayo
    const p = (t * 0.7 + k / 5) % 1, d = (k + 0.5) / 5 * L, R = w * (1 + p * 4);
    g.globalAlpha = fade * (1 - p) * 0.6; g.strokeStyle = `rgb(${GQ_CYAN})`; g.lineWidth = 2; g.beginPath(); g.ellipse(ox + ux * d, oy + uy * d, R * 0.35, R, a, 0, TAU); g.stroke();
  }
  for (const s of [-1, 1]) {   // líneas de calor que tiemblan a los lados
    g.globalAlpha = fade * 0.35; g.strokeStyle = '#e0f7ff'; g.lineWidth = 1; g.beginPath();
    for (let d = 0; d <= L; d += 20) { const o = s * (w * 1.3 + Math.sin(d * 0.08 + t * 25) * 3); d ? g.lineTo(ox + ux * d + px * o, oy + uy * d + py * o) : g.moveTo(ox + px * o, oy + py * o); }
    g.stroke();
  }
  g.globalAlpha = fade; g.drawImage(rkGlowSpr(GQ_CYAN), ox - w * 2, oy - w * 2, w * 4, w * 4);
  g.restore();
}
function gqEarthTick(dt) {
  const b = P.breath;
  if (b && b.gqe && b.phase === 'fire') {   // al final del rayo, todo revienta
    P._gqBoom = (P._gqBoom || 0) - dt;
    if (P._gqBoom <= 0) { P._gqBoom = 0.45; const e = b.eye || 14, x = P.x + Math.cos(b.ang) * (e + b.len), y = P.y + Math.sin(b.ang) * (e + b.len), big = P.evoAb ? 1.4 : 1; explosionAt(x, y, 40 * P.wDmg * big, 80 * big, '#7dd3fc', true); rfx({ k: 'gqblast', x, y, life: 0.55, R: 80 * big }); kfx({ k: 'gqscorch', x, y, life: 3.5, r: 40 * big, blue: 1 }); }
  }
  if (P.gqShield > 0) {
    P.gqShield = Math.max(0, P.gqShield - dt);
    for (const q of ebullets) if (!q.dead && d2(q.x, q.y, P.x, P.y) < 95 * 95) { q.dead = true; rkSparks(q.x, q.y, 4, 200, GQ_CYAN); rfx({ k: 'gqzap', x: q.x, y: q.y, life: 0.25, ox: P.x, oy: P.y }); }
  }
  if (P.gqHeat > 0) {
    P.gqHeat = Math.max(0, P.gqHeat - dt); P._gqAura = (P._gqAura || 0) - dt;
    if (P._gqAura <= 0) { P._gqAura = 0.5; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (120 + e.r) ** 2) applyDot(e, 25 * P.wDmg, 1.5, '#f97316'); }
  }
}
function gqEarthShield() { P.gqShield = 4 + (P.gqShieldLong || 0); rkRing(P.x, P.y, 20, 100, 0.4, 5, GQ_CYAN, 0); rkGlow(P.x, P.y, 70, 0.2, GQ_CYAN); sfx('zap'); sfx('magic'); }
function gqEarthUlt() {   // Pulso electromagnético: las placas se cargan y suelta una onda eléctrica; después, sobrecalentado
  banner('¡PULSO ELECTROMAGNÉTICO!', ''); P.gqEmp = 0.7; game.shake = Math.max(game.shake, 6); rkRing(P.x, P.y, 160, 20, 0.7, 4, GQ_CYAN, 0); sfx('charge', 0.7);
  later(0.7, () => {
    const R = 620; rfx({ k: 'gqemp', x: P.x, y: P.y, R, life: 1.7 }); rkGlow(P.x, P.y, 180, 0.45, GQ_CYAN); game.flash = Math.max(game.flash, 0.35); game.shake = Math.max(game.shake, 20);
    for (const e of enemies) { if (e.dead) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > R + e.r) continue; const ex = e.x, ey = e.y; later(d / R * 1.2, () => { if (e.dead) return; damageEnemy(e, 120 * P.wDmg); stun(e, 2); rkBolt(ex, ey - 20, ex + rand(-10, 10), ey + 10, 0.2, GQ_CYAN); }); }
    P.gqHeat = 10 + (P.gqHeatLong || 0) + (P.evoUlt ? 4 : 0); H.buff('Dmg', P.gqHeat); sfx('nuke'); sfx('zap');
  });
}
function gqEarthBody(x, y, a, t, Q, L, o) {   // corteza: surcos oscuros y musgo (fijos)
  const g = ctx, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
  g.save(); g.strokeStyle = 'rgba(10,10,6,.55)'; g.lineWidth = 1;
  for (let k = 0; k < 7; k++) { const u = (skHash(k, 3) - 0.5) * 18, v = (skHash(k, 7) - 0.5) * 16, l = 4 + skHash(k, 9) * 5; g.beginPath(); g.moveTo(x + ca * u + px * v, y + sa * u + py * v); g.lineTo(x + ca * (u - l) + px * (v + 1.5), y + sa * (u - l) + py * (v + 1.5)); g.stroke(); }
  g.fillStyle = 'rgba(101,128,58,.55)'; for (let k = 0; k < 5; k++) { const u = (skHash(k, 13) - 0.5) * 16, v = (skHash(k, 17) - 0.5) * 18; g.beginPath(); g.arc(x + ca * u + px * v, y + sa * u + py * v, 1.2 + skHash(k, 19), 0, TAU); g.fill(); }
  g.restore();
  if (Q && Q.gqHeat > 0 && !o.preview && Math.random() < 0.4) rfx({ k: 'gzember', x: Q.x + rand(-Q.r, Q.r), y: Q.y + rand(-Q.r, Q.r), vx: rand(-20, 20), vy: rand(-60, -20), drag: 0.6, life: rand(0.5, 0.9) });
}

// ================================================================ capas por jugador
function gqUltGround(Q, cx, cy) {}
function gqEarthGround(Q, cx, cy) {
  { const g = ctx, K = gzK(Q), x = Q.x - cx, y = Q.y - cy, ca = Math.cos(Q.angle), sa = Math.sin(Q.angle); g.save(); g.globalAlpha = 0.55; g.drawImage(lvDarkSpr(), x - ca * 14 * K - 30 * K, y - sa * 14 * K - 30 * K, 60 * K, 60 * K); g.restore();   // sombra enorme
    if (Q.moving && game.t - (Q._gqStepT || 0) > 0.45) {   // cada paso: polvo, huella agrietada y un temblor pequeño
      Q._gqStepT = game.t; Q._gqFoot = -(Q._gqFoot || 1); const px = -sa, py = ca, fx = Q.x - ca * 6 * K + px * Q._gqFoot * 9 * K, fy = Q.y - sa * 6 * K + py * Q._gqFoot * 9 * K;
      for (let i = 0; i < 3; i++) kjDust(fx + rand(-8, 8), fy + rand(-8, 8), 26, 0.8); kfx({ k: 'gqcrack', x: fx, y: fy, life: 1.6, r: 20, seed: Math.random() * 100, earth: 1 });
      if (Q === me) game.shake = Math.max(game.shake, 2.5);
    } }
  if (Q.gqHeat > 0) { const g = ctx, x = Q.x - cx, y = Q.y - cy, k = Math.min(1, Q.gqHeat); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * k * (0.8 + 0.2 * Math.sin(game.t * 8)); g.drawImage(rkGlowSpr(GQ_HOT), x - 130, y - 130, 260, 260); g.globalAlpha = 0.5 * k; g.strokeStyle = `rgb(${GQ_HOT})`; g.lineWidth = 2; g.setLineDash([10, 8]); g.lineDashOffset = -game.t * 30; g.beginPath(); g.arc(x, y, 120, 0, TAU); g.stroke(); g.restore(); }
}
function gqEarthAir(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (Q.gqShield > 0) {   // campo electromagnético: anillo que tiembla, arcos que giran y chispazos
    const k = Math.min(1, Q.gqShield * 2, (4.2 - Q.gqShield) * 4); g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.18 * k; g.fillStyle = `rgb(${GQ_CYAN})`; g.beginPath(); g.arc(x, y, 92, 0, TAU); g.fill();
    g.globalAlpha = 0.8 * k; g.strokeStyle = '#e0f7ff'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 92 + Math.sin(a * 7 + t * 9) * 2.5 + Math.sin(a * 13 - t * 14) * 1.5; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke();
    for (let i = 0; i < 3; i++) { g.globalAlpha = 0.6 * k; g.strokeStyle = `rgb(${GQ_CYAN})`; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 84, t * 3 + i * 2.1, t * 3 + i * 2.1 + 0.8); g.stroke(); }
    g.restore();
    if (Math.random() < 0.35) { const a = Math.random() * TAU, b2 = a + rand(0.3, 0.7); rkBolt(Q.x + Math.cos(a) * 92, Q.y + Math.sin(a) * 92, Q.x + Math.cos(b2) * 92, Q.y + Math.sin(b2) * 92, 0.12, GQ_CYAN); }
  }
  if (Q.gqEmp > 0) { Q.gqEmp -= 1 / 60; if (Math.random() < 0.6) { const a = Q.angle + Math.PI + rand(-0.8, 0.8); rkBolt(Q.x + Math.cos(a) * 14, Q.y + Math.sin(a) * 14, Q.x + Math.cos(a) * rand(40, 70), Q.y + Math.sin(a) * rand(40, 70), 0.12, GQ_CYAN); } }   // las placas chisporrotean
}

// ================================================================ partículas propias (prefijo gq)
function gqCrysDraw(g, x, y, s, seed, grow, al) {   // racimo de cristales de Archetype visto desde arriba: prismas carmesí con cara clara y cara oscura
  g.save(); g.translate(x, y);
  g.globalAlpha = 0.5 * al; g.drawImage(lvDarkSpr(), -s * 1.5, -s * 1.5, s * 3, s * 3);   // sombra en el suelo
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al; g.drawImage(rkGlowSpr(GQ_CRYS), -s * 2.4, -s * 2.4, s * 4.8, s * 4.8); g.globalCompositeOperation = 'source-over';
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = seed + i * TAU / n + (skHash(i, seed) - 0.5) * 0.7, L = s * (0.6 + skHash(i + 3, seed) * 1.2) * grow, wd = s * (0.2 + skHash(i + 5, seed) * 0.14);
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, b0 = L * 0.12;
    g.globalAlpha = al;
    g.fillStyle = '#7a0a22'; g.beginPath(); g.moveTo(ca * b0 + px * wd, sa * b0 + py * wd); g.lineTo(ca * L * 0.78 + px * wd * 0.8, sa * L * 0.78 + py * wd * 0.8); g.lineTo(ca * L, sa * L); g.lineTo(ca * b0, sa * b0); g.closePath(); g.fill();   // cara en sombra
    g.fillStyle = i % 2 ? '#ff2d55' : '#ff5c7a'; g.beginPath(); g.moveTo(ca * b0 - px * wd, sa * b0 - py * wd); g.lineTo(ca * L * 0.78 - px * wd * 0.8, sa * L * 0.78 - py * wd * 0.8); g.lineTo(ca * L, sa * L); g.lineTo(ca * b0, sa * b0); g.closePath(); g.fill();   // cara iluminada
    g.strokeStyle = 'rgba(255,230,238,.85)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ca * b0, sa * b0); g.lineTo(ca * L, sa * L); g.stroke();   // arista brillante
    g.strokeStyle = 'rgba(40,0,10,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ca * b0 + px * wd, sa * b0 + py * wd); g.lineTo(ca * L * 0.78 + px * wd * 0.8, sa * L * 0.78 + py * wd * 0.8); g.lineTo(ca * L, sa * L); g.lineTo(ca * L * 0.78 - px * wd * 0.8, sa * L * 0.78 - py * wd * 0.8); g.lineTo(ca * b0 - px * wd, sa * b0 - py * wd); g.stroke();
  }
  g.fillStyle = '#ff8fa8'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = seed + i * TAU / 6; i ? g.lineTo(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3) : g.moveTo(Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,0,10,.8)'; g.stroke();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.6 + 0.4 * Math.sin(game.t * 9 + seed)); g.drawImage(rkGlowSpr(GQ_W), -s * 0.35, -s * 0.35, s * 0.7, s * 0.7);
  g.restore();
}
aiReg('gq', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'gqmote') { g.globalAlpha = (1 - f) * 0.9; g.fillStyle = f < 0.4 ? '#ff6b4a' : '#c2321e'; g.fillRect(x - o.s / 2, y - o.s / 2, o.s, o.s); }
    else if (k === 'gqclaw') {   // tres zarpazos carmesí con borde de brasa
      const a = o.a, R = o.R, Q = o.o, ox = Q ? Q.x - o.x + x : x, oy = Q ? Q.y - o.y + y : y, sw = rkOut(Math.min(1, f * 3)), fl = o.fl;
      g.save(); g.translate(ox, oy); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        const rr = R * (0.7 + i * 0.13), a0 = -fl * 0.6 + i * 0.08, a1 = a0 + fl * 1.2 * sw;
        g.globalAlpha = (1 - f) * 0.5; g.strokeStyle = `rgb(${GQ_RED})`; g.lineWidth = (o.big ? 11 : 7); g.beginPath(); g.arc(0, 0, rr, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
        g.globalAlpha = 1 - f; g.strokeStyle = '#ffe0cc'; g.lineWidth = o.big ? 3 : 2; g.stroke();
      }
      g.restore();
    }
    else if (k === 'gqcrys') {
      const grow = f < 0.15 ? rkBack(f / 0.15) : f > 0.78 ? 1 + (f - 0.78) * 0.6 : 1, al = f > 0.78 ? 1 - (f - 0.78) / 0.22 : 1;
      if (f > 0.78 && !o._sh) { o._sh = 1; for (let i = 0; i < 6; i++) rkChunk(o.x, o.y, Math.random() * TAU, rand(100, 220), i % 2 ? '#ff3b5c' : '#ffd1dc'); rkSparks(o.x, o.y, 6, 260, '255,180,200'); }
      gqCrysDraw(g, x, y, o.s, o.seed, grow, al);
    }
    else if (k === 'gqwave') {   // ola de polvo rojo: frente denso de motas y neblina detrás
      const q = Math.min(1, f / 0.65), R = o.R * (q * 0.75 + rkOut(q) * 0.25), al = f < 0.65 ? 1 : 1 - (f - 0.65) / 0.35;
      g.save(); g.globalAlpha = 0.22 * al; g.fillStyle = '#7f1d1d'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${GQ_RED})`; g.lineWidth = 26; g.beginPath(); g.arc(x, y, Math.max(1, R - 10), 0, TAU); g.stroke();
      g.globalAlpha = 0.9 * al; g.strokeStyle = '#ffb38a'; g.lineWidth = 3; g.stroke();
      g.globalCompositeOperation = 'source-over'; const n = OPT.fx === 'bajo' ? 50 : 110;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + skHash(i, 5) * 0.1, r = R - skHash(i, 2) * 50 + Math.sin(game.t * 9 + i) * 4; g.globalAlpha = al * (0.5 + skHash(i, 8) * 0.5); g.fillStyle = i % 3 ? '#d6331f' : '#ff7a55'; const s = 2 + skHash(i, 4) * 3; g.fillRect(x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r - s / 2, s, s); }
      g.restore();
    }
    else if (k === 'gqrake') {   // pisotón de Earth: zarpazo ancho y gris azulado con polvo
      const a = o.a, sw = rkOut(Math.min(1, f * 3)), fl = o.fl;
      g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { const rr = o.R * (0.7 + i * 0.13), a0 = -fl * 1.1, a1 = a0 + fl * 2.2 * sw; g.globalAlpha = (1 - f) * 0.45; g.strokeStyle = '#64748b'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, rr, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); g.globalAlpha = 1 - f; g.strokeStyle = '#e2e8f0'; g.lineWidth = 2.5; g.stroke(); }
      g.restore();
    }
    else if (k === 'gqblast') {   // reventón al final del Rayo calorífico: cúpula blanca y azul que se hincha
      const R = o.R * rkOut(f); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.9; g.drawImage(rkGlowSpr(GQ_CYAN), x - R * 1.4, y - R * 1.4, R * 2.8, R * 2.8); g.drawImage(rkGlowSpr(GQ_W), x - R * 0.6, y - R * 0.6, R * 1.2, R * 1.2); g.strokeStyle = '#e0f7ff'; g.lineWidth = 3 * (1 - f); g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.restore();
    }
    else if (k === 'gqzap') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#e0f7ff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6 + f * 14, 0, TAU); g.stroke(); g.restore(); }
    else if (k === 'gqemp') {   // pulso electromagnético: anillo dentado eléctrico que avanza y neblina azul
      const q = Math.min(1, f / 0.72), R = o.R * (q * 0.7 + rkOut(q) * 0.3), al = f < 0.72 ? 1 : 1 - (f - 0.72) / 0.28;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * al; g.fillStyle = `rgb(${GQ_CYAN})`; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
      for (const [lw, c, aa] of [[16, GQ_CYAN, 0.35], [4, '224,247,255', 0.9]]) { g.globalAlpha = aa * al; g.strokeStyle = `rgb(${c})`; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = R + (Math.random() - 0.5) * 14; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
      g.lineWidth = 1.5; g.strokeStyle = '#e0f7ff'; g.globalAlpha = al;
      for (let i = 0; i < 10; i++) { const aa = i / 10 * TAU + game.t * 0.7 + skHash(i, 2), r0 = R, r1 = R - 40 - Math.random() * 50; g.beginPath(); g.moveTo(x + Math.cos(aa) * r0, y + Math.sin(aa) * r0); for (let k = 1; k <= 4; k++) { const rr = r0 + (r1 - r0) * k / 4, ja = aa + (Math.random() - 0.5) * 0.08; g.lineTo(x + Math.cos(ja) * rr, y + Math.sin(ja) * rr); } g.stroke(); }
      g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'gqcrack') {   // grietas en estrella donde brota un cristal (o donde pisa Earth)
      g.save(); g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = o.earth ? '#141410' : '#2a0606'; g.lineWidth = 2; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + skHash(i, o.seed), L = o.r * (0.5 + skHash(i + 1, o.seed) * 0.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L * 0.5 + Math.sin(a) * 3, y + Math.sin(a) * L * 0.5 - Math.cos(a) * 3); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      if (!o.earth) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * (1 - f); g.drawImage(rkGlowSpr(GQ_RED), x - o.r * 0.6, y - o.r * 0.6, o.r * 1.2, o.r * 1.2); }
      g.restore();
    }
    else if (o.k === 'gqscorch') { g.save(); g.globalAlpha = 0.55 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.4, y - o.r * 1.4, o.r * 2.8, o.r * 2.8); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.6 - f * 1.5); g.drawImage(rkGlowSpr(o.blue ? GQ_CYAN : GQ_RED), x - o.r, y - o.r, o.r * 2, o.r * 2); g.restore(); }
  },
});

// ================================================================ registro en GZ_X y GZ_KIT
GZ_X.ult = { speed: () => 1.15, armor: () => 1, melee: gqUltMelee, ab: gqUltAb, ult: gqUltUlt, tick: gqUltTick, beam: gqUltBeam, body: gqUltBody, ground: gqUltGround, gc: GQ_RED, plate: 1.1,
  crack: (Q, t) => Q && Q.breath ? '#ffb38a' : '#ff4d2e' };
GZ_X.earth = { speed: () => 0.85, armor: Q => (Q.gqShield > 0 ? 0.25 : 0.8) * (Q.gqLeg ? 0.85 : 1) * (Q.gqBark || 1), melee: gqEarthMelee, ab: gqEarthAb, ult: gqEarthUlt, tick: gqEarthTick, beam: gqEarthBeam, body: gqEarthBody, ground: gqEarthGround, air: gqEarthAir, gc: GQ_CYAN, plate: 1.4,
  crack: Q => Q && Q.gqHeat > 0 ? '#ff9a3c' : null, scale: 1.7, hit: 1.4 };   // el Godzilla más grande de todos: se dibuja 1,7 veces más grande y su cuerpo ocupa un 40 % más
GZ_KIT.ult = { perks: [
    { id: 'gqu_polvo', name: 'Polvo rojo denso', max: 3, desc: 'El Polvo rojo corroe un 40 % más.', apply: () => { P.gqDust = (P.gqDust || 1) + 0.4; } },
    { id: 'gqu_garras', name: 'Garras de Última', max: 3, desc: '+20 % de daño de los zarpazos.', apply: () => { P.gqClaw = (P.gqClaw || 1) + 0.2; } },
    { id: 'aliento', name: 'Rayo carmesí prolongado', max: 3, desc: 'El Rayo carmesí dura 1 s más.', apply: () => { P.beamExtra += 1; } },
    { id: 'gqu_crist', name: 'Cristales afilados', max: 2, desc: 'Los cristales de Archetype hacen un 30 % más de daño.', apply: () => { P.gqCrysDmg = (P.gqCrysDmg || 1) + 0.3; } },
    { id: 'gqu_cat', name: 'Catástrofe mayor', max: 2, desc: 'La Catástrofe roja llega un 20 % más lejos.', apply: () => { P.gqBig = (P.gqBig || 1) + 0.2; } } ],
  leg: { id: 'leg', name: 'Singularidad', desc: '+30 % de daño y el Polvo rojo de tus zarpazos salta a los enemigos de al lado.', apply: () => { P.wDmg += 0.3; P.gqSpread = true; } },
  sec: ['Cristales de Archetype', 6, 'Una fila de cristales carmesí brota del suelo hacia donde apuntas y aturde a los que pilla.', () => gqCrystalLine()],
  ab: ['Polvo persistente', 'El Rayo carmesí deja Polvo rojo en el suelo por donde pasa.', () => {}],
  ult: ['Renacer carmesí', 'La Catástrofe roja también te cura un 25 % y te deja 2 s invencible.', () => {}] };
GZ_KIT.earth = { perks: [
    { id: 'gqe_corteza', name: 'Corteza vegetal', max: 3, desc: 'Recibes un 10 % menos de daño.', apply: () => { P.gqBark = (P.gqBark || 1) * 0.9; } },
    { id: 'gqe_pisa', name: 'Pisotón tectónico', max: 3, desc: '+20 % de daño de los pisotones.', apply: () => { P.gqStomp = (P.gqStomp || 1) + 0.2; } },
    { id: 'nucleo', name: 'Placas conductoras', max: 3, desc: '−20 % de tiempo de espera del Rayo calorífico.', apply: () => { P.abCdMult *= 0.8; } },
    { id: 'gqe_escudo', name: 'Campo reforzado', max: 2, desc: 'El Escudo asimétrico dura 1,5 s más.', apply: () => { P.gqShieldLong = (P.gqShieldLong || 0) + 1.5; } },
    { id: 'gqe_calor', name: 'Sobrecalentamiento', max: 2, desc: 'Después del pulso estás sobrecalentado 3 s más.', apply: () => { P.gqHeatLong = (P.gqHeatLong || 0) + 3; } } ],
  leg: { id: 'leg', name: 'Señor del planeta', desc: 'Recibes un 15 % menos de daño siempre y el Rayo calorífico es un 50 % más ancho.', apply: () => { P.gqLeg = true; P.gqWide = 1.5; } },
  sec: ['Escudo asimétrico', 8, 'Un campo electromagnético te rodea 4 s: deshace las balas enemigas y casi no te hacen daño.', () => gqEarthShield()],
  ab: ['Disparo de largo alcance', 'Las explosiones al final del Rayo calorífico son un 40 % más grandes y fuertes.', () => {}],
  ult: ['Núcleo térmico', 'Después del pulso estás sobrecalentado 4 s más.', () => {}] };
SFX_EXTRA.gqcrys = (a) => { [1800, 2400, 3100].forEach((f, i) => tone(a, 'triangle', f, f * 0.7, 0.25, 0.02, i * 0.04)); noiseBurst(a, 0.15, 0.05, 'highpass', 3000); };
