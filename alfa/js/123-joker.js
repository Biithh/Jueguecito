'use strict';
// =============================================================== Joker (Persona 5) — personaje nuevo, id `joker`
// El líder de los Ladrones Fantasma: cuchillo, pistola y su Persona, Arsène.
//  · Ficha: pelo negro rizado, antifaz blanco, gabardina negra de cuello alto con los faldones partidos, guantes rojos y
//    el cuchillo en la mano.
//  · Disparo: combo de cuchillo (dos tajos) y un tiro de pistola de remate.
//  · Habilidad «¡Persona!: Eiha»: se arranca el antifaz entre llamas azules, Arsène aparece detrás con las alas abiertas y
//    lanza Eiha: una maldición oscura que estalla en el enemigo apuntado.
//  · C «Emboscada» (evolución): lanza el gancho al enemigo apuntado, vuela hasta él y le clava el cuchillo (crítico).
//  · Ulti «¡Ataque total!»: la pantalla se tiñe de rojo con el rótulo de letras recortadas, una nube de pelea con
//    siluetas y tajos se traga a los enemigos y acaba con la tarjeta final de los Ladrones Fantasma.
// Campos sincronizados: pzArs (Arsène), pzAoa (ataque total), pzHook (gancho), pzCombo. Prefijo `pz`.
const PZ_R = '230,0,18', PZ_B = '56,189,248', PZ_BL = '186,230,253', PZ_K = '0,0,0', PZ_W = '255,255,255', PZ_AOA = 2.4;

// ---------------------------------------------------------------- letras recortadas al estilo de Persona 5
function pzRansom(g, text, x, y, size, seed) {
  g.save(); g.translate(x, y); g.textAlign = 'center'; g.textBaseline = 'middle';
  let w = 0; const ws = [];
  for (let i = 0; i < text.length; i++) { const s = size * (0.85 + 0.3 * (((i * 7 + seed) % 5) / 4)); ws.push(s); w += text[i] === ' ' ? s * 0.4 : s * 0.78; }
  let px = -w / 2;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], s = ws[i]; if (ch === ' ') { px += s * 0.4; continue; }
    const k = (i * 13 + seed * 7) % 3, rot = (((i * 31 + seed) % 7) - 3) * 0.06;
    const bg = k === 0 ? '#fff' : k === 1 ? '#000' : `rgb(${PZ_R})`, fg = k === 0 ? '#000' : k === 1 ? '#fff' : '#fff';
    g.save(); g.translate(px + s * 0.39, (((i * 17 + seed) % 5) - 2) * size * 0.04); g.rotate(rot);
    g.fillStyle = bg; g.fillRect(-s * 0.4, -s * 0.5, s * 0.8, s); g.strokeStyle = k === 1 ? '#fff' : '#000'; g.lineWidth = 1.5; g.strokeRect(-s * 0.4, -s * 0.5, s * 0.8, s);
    g.font = `900 ${Math.round(s * 0.8)}px Georgia, serif`; g.fillStyle = fg; g.fillText(ch, 0, s * 0.04);
    g.restore(); px += s * 0.78;
  }
  g.restore();
}

// ---------------------------------------------------------------- ficha
HEROES.joker = { head: '#f5d0b0', suit: '#111111', line: '#000000', fist: '#b91c1c',
  back(g) {
    const r = g.r, fl = Math.sin(g.t * (g.o.moving ? 13 : 2.5)) * (g.o.moving ? 0.22 : 0.05);
    for (const s of [-1, 1]) {   // faldones partidos de la gabardina
      ctx.save(); ctx.rotate(s * (0.18 + fl * s));
      hpoly([[-r * 0.3, s * r * 0.1], [-r * 1.9, s * r * 0.55], [-r * 2.05, s * r * 0.05], [-r * 0.3, -s * r * 0.75]], '#151515', '#000', 1.4);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(-r * 1.1, s * r * 0.15, r * 0.55, r * 0.1, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgb(${PZ_R})`; ctx.fillRect(-r * 1.95, s * r * 0.2 - 1, r * 0.25, 2);   // forro rojo que asoma
      ctx.restore();
    }
    hell(-r * 0.4, 0, r * 0.55, r * 1.0, 0, '#1c1c1c', '#000', 1.2);   // cuello alto
  },
  weapon(g) {
    const Q = g.o.pl, r = g.r, sw = Q && Q.pzSw > 0 ? 1 - Q.pzSw / 0.18 : 1, side = Q && Q.pzSide ? Q.pzSide : 1, gun = Q && Q.pzGun > 0;
    if (gun) { if (!hArma('revolver', 17, r * 0.42, 27)) { hrect(8, r * 0.3, 16, 5, '#1f2937', '#000', 1, 1.5); hrect(9, r * 0.3 + 4, 4, 5, '#111'); } hhand(10, r * 0.5, `rgb(${PZ_R})`, '#000', 4); hhand(4, -r * 0.6, `rgb(${PZ_R})`, '#000', 4); return; }
    ctx.save(); ctx.translate(11, r * 0.55); ctx.rotate(side * (-0.9 + 1.8 * rkOut(sw)) * (Q && Q.pzSw > 0 ? 1 : 0.2));
    hrect(-3, -1.5, 6, 3, '#111827'); hpoly([[3, -2.2], [17, -0.6], [19, 0.4], [3, 2.2]], '#e5e7eb', '#1f2937', 0.8);   // cuchillo
    ctx.restore();
    hhand(11, r * 0.55, `rgb(${PZ_R})`, '#000', 4); hhand(5, -r * 0.62, `rgb(${PZ_R})`, '#000', 4);
  },
  top(g) {   // pelo negro rizado, alborotado
    const r = g.r;
    ctx.fillStyle = '#0a0a0a'; ctx.beginPath(); ctx.arc(-r * 0.12, 0, r * 0.98, 0.8, TAU - 0.8); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 11; k++) { const a = 0.75 + k * (TAU - 1.5) / 10; hcirc(-r * 0.12 + Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, r * 0.28, '#0a0a0a'); }
    ctx.strokeStyle = 'rgba(120,120,140,.45)'; ctx.lineWidth = 1;
    for (let k = 0; k < 6; k++) { const a = 1.3 + k * 0.7; ctx.beginPath(); ctx.arc(-r * 0.25 + Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, r * 0.18, a, a + 2.4); ctx.stroke(); }
    for (const s of [-1, 1]) hpoly([[r * 0.25, s * r * 0.15], [r * 0.7, s * r * 0.35], [r * 0.3, s * r * 0.6]], '#0a0a0a');   // flequillo
  },
  face(g) {   // antifaz blanco con las puntas y los ojos negros
    const r = g.r;
    ctx.beginPath(); ctx.moveTo(r * 0.42, 0); ctx.lineTo(r * 0.62, -r * 0.2); ctx.lineTo(r * 0.52, -r * 0.72); ctx.lineTo(r * 0.78, -r * 0.42); ctx.lineTo(r * 0.82, 0); ctx.lineTo(r * 0.78, r * 0.42); ctx.lineTo(r * 0.52, r * 0.72); ctx.lineTo(r * 0.62, r * 0.2); ctx.closePath();
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();
    for (const s of [-1, 1]) hell(r * 0.66, s * r * 0.3, r * 0.08, r * 0.13, 0, '#000');
  } };

// ---------------------------------------------------------------- Arsène (dibujo grande, detrás de Joker)
function pzArsene(g, x, y, ang, k, t) {
  g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = k;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * k; g.drawImage(rkGlowSpr(PZ_B), -95, -95, 190, 190); g.restore();
  const fl = Math.sin(t * 5) * 0.08;
  const vu = 0.5 + 0.5 * Math.sin(t * 5), al1 = efAla(g, -2, 8, 1, 0.62, 0.35 + 0.65 * vu, '#34323f', k, '#e01232'); if (al1) efAla(g, -2, -8, -1, 0.62, 0.35 + 0.65 * vu, '#34323f', k, '#e01232');
  if (!al1) for (const s of [-1, 1]) {   // alas negras con las plumas rojas por dentro
    g.save(); g.scale(1, s); g.rotate(-0.15 + fl);
    g.beginPath(); g.moveTo(-6, 10); g.quadraticCurveTo(-10, 55, -40, 92); g.lineTo(-22, 80); g.lineTo(-30, 70); g.lineTo(-10, 64); g.lineTo(-18, 52); g.lineTo(4, 46); g.lineTo(-2, 34); g.lineTo(14, 30); g.closePath();
    g.fillStyle = '#0b0b0b'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = `rgb(${PZ_R})`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-4, 18); g.quadraticCurveTo(-8, 50, -30, 80); g.moveTo(2, 24); g.lineTo(-14, 58); g.stroke();
    g.restore();
  }
  // cuerpo rojo y negro con las cadenas
  g.beginPath(); g.ellipse(-4, 0, 20, 24, 0, 0, TAU); g.fillStyle = '#7f1d1d'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#0b0b0b'; g.beginPath(); g.ellipse(-8, 0, 12, 20, 0, 0, TAU); g.fill();
  g.strokeStyle = '#9ca3af'; g.lineWidth = 1.5; g.setLineDash([3, 2]); g.beginPath(); g.arc(-4, 0, 22, -1, 1); g.stroke(); g.setLineDash([]);
  // chistera vista desde arriba: ala ancha, copa y cinta roja
  hcirc(10, 0, 17, '#0a0a0a', '#000', 2); g.strokeStyle = `rgb(${PZ_R})`; g.lineWidth = 3; efCirc(g, 10, 0, 11); hcirc(10, 0, 9, '#151515');
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(5, -6, 6, 2, -0.5, 0, TAU); g.fill();
  // ojos amarillos que brillan bajo el ala
  g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) g.drawImage(rkGlowSpr('250,204,21'), 24 - 6, s * 6 - 6, 12, 12); g.restore();
  for (const s of [-1, 1]) hcirc(26, s * 6, 2, '#fde047');
  g.restore();
}

// ---------------------------------------------------------------- disparo: tajo, tajo, tiro
function pzShoot() {
  if (P.fireCd > 0) return false;
  const c = P.c; P.pzCombo = ((P.pzCombo || 0) + 1) % 3;
  P.fireCd = 1 / (c.fireRate * P.rateMult);
  if (P.pzCombo === 0) {   // remate con la pistola
    P.pzGun = 0.25; P.recoil = 1;
    bulletOut(P.x + Math.cos(P.angle) * 22, P.y + Math.sin(P.angle) * 22, P.angle, 1300, 34 * P.wDmg, { life: 0.5, r: 4, color: '#fca5a5', knock: 8, style: 'pzshot', hitsLeft: 1 });
    rkGlow(P.x + Math.cos(P.angle) * 26, P.y + Math.sin(P.angle) * 26, 22, 0.08, '255,200,120');
    sfx('rifle'); stats.shots++; return true;
  }
  P.pzSide = P.pzCombo === 1 ? 1 : -1; P.pzSw = 0.18;
  const hits = coneHit(82, 1.9, c.dmg * P.wDmg, 12);
  rfx({ k: 'pzcut', x: P.x, y: P.y, a: P.angle, s: P.pzSide, life: 0.18 });
  for (const e of hits) { rkSparks(e.x, e.y, 4, 260, PZ_R); }
  sfx('knife'); stats.shots++; return true;
}
AIB.pzshot = {
  draw(b, x, y) { const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = `rgb(${PZ_R})`; g.lineWidth = 4; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(x - ux * 30, y - uy * 30); g.lineTo(x, y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.globalAlpha = 1; g.beginPath(); g.moveTo(x - ux * 14, y - uy * 14); g.lineTo(x, y); g.stroke(); g.restore(); },
  hit(b, e) { rkSparks(e.x, e.y, 5, 300, PZ_W, Math.atan2(b.vy, b.vx), 0.6); rfx({ k: 'pzpow', x: e.x, y: e.y - 20, life: 0.4, rot: rand(-0.3, 0.3) }); },
};

// ---------------------------------------------------------------- ¡Persona!: Eiha (clic derecho)
function pzPersona() {
  const Q = P; P.pzArs = 1.5; P.pzArsA = P.angle;
  for (let i = 0; i < 14; i++) rfx({ k: 'pzflame', x: P.x + rand(-16, 16), y: P.y + rand(-14, 14), vx: rand(-30, 30), vy: rand(-90, -40), life: rand(0.4, 0.8), s: rand(8, 16) });
  rkRing(P.x, P.y, 8, 70, 0.3, 4, PZ_B, 3); rkGlow(P.x, P.y, 80, 0.25, PZ_B);
  rfx({ k: 'pzword', x: P.x + Math.cos(P.angle) * 104, y: P.y + Math.sin(P.angle) * 104 - 46, w: '¡PERSONA!', life: 0.9, seed: 3 });
  sfx('magic');
  later(0.45, () => withPlayer(Q, () => {   // Eiha: maldición en el enemigo apuntado
    const R = 85 * (P.pzEvo ? 1.35 : 1), dmg = 70 * P.wDmg * (P.pzEvo ? 1.3 : 1);
    const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 420 * 420 && Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), P.angle)) < 0.6).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y));
    const t = list[0], tx = t ? t.x : P.x + Math.cos(P.angle) * 240, ty = t ? t.y : P.y + Math.sin(P.angle) * 240;
    rfx({ k: 'pzbeam', x: P.x, y: P.y, x1: tx, y1: ty, life: 0.25 });
    later(0.15, () => withPlayer(Q, () => {
      for (const o of enemies) if (!o.dead && d2(o.x, o.y, tx, ty) < (R + o.r) ** 2) { damageEnemy(o, dmg); stun(o, 0.5); if (P.pzEvo) applyDot(o, 12 * P.wDmg, 4, '#7f1d1d'); }
      kfx({ k: 'pzsig', x: tx, y: ty, R, life: 1.4, rot: Math.random() * TAU });
      rfx({ k: 'pzeiha', x: tx, y: ty, R, life: 0.75, seed: Math.random() * 100 });
      rkGlow(tx, ty, R * 1.3, 0.25, '127,29,29'); rkRing(tx, ty, 10, R * 1.1, 0.4, 6, PZ_R, 6);
      for (let i = 0; i < 8; i++) rkChunk(tx, ty, Math.random() * TAU, rand(100, 220), '#1f0a0a');
      rfx({ k: 'pzword', x: tx, y: ty - 44, w: 'EIHA', life: 0.8, seed: 9 });
      game.shake = Math.max(game.shake, 8); sfx('boom');
    }));
  }));
}

// ---------------------------------------------------------------- Emboscada (C)
function pzAmbush() {
  const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 380 * 380 && Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), P.angle)) < 0.7).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y));
  const e = list[0]; if (!e) { addText(P.x, P.y - 40, 'Sin objetivo', '#fca5a5', 13, true, 0.6); P.secCd = 0.5; return; }
  const Q = P, sx = P.x, sy = P.y; P.pzHook = 0.3; P.pzHX = e.x; P.pzHY = e.y; P.hurtCd = Math.max(P.hurtCd || 0, 0.6);
  sfx('throw');
  later(0.2, () => withPlayer(Q, () => {
    const d = Math.hypot(e.x - sx, e.y - sy) || 1, ux = (e.x - sx) / d, uy = (e.y - sy) / d;
    P.x = e.x - ux * (e.r + P.r + 4); P.y = e.y - uy * (e.r + P.r + 4); pushOutWalls(P); P.angle = Math.atan2(uy, ux);
    if (!e.dead) { onHit(e, 95 * P.wDmg, ux, uy, 30); stun(e, 1); }
    rkSparks(e.x, e.y, 10, 340, PZ_R); rkGlow(e.x, e.y, 50, 0.18, PZ_R);
    rfx({ k: 'pzword', x: e.x, y: e.y + e.r + 34, w: '¡CRÍTICO!', life: 0.8, seed: 5 });
    rfx({ k: 'pzcut', x: P.x, y: P.y, a: P.angle, s: 1, life: 0.22, big: 1 });
    game.shake = Math.max(game.shake, 7); sfx('knife'); sfx('hit');
  }));
}

// ---------------------------------------------------------------- ¡Ataque total! (ulti)
function pzUlt() {
  const Q = P, R = 520 * (P.pzUltEvo ? 1.2 : 1);
  P.pzAoa = PZ_AOA; game.shake = Math.max(game.shake, 6); sfx('ult');
  const targets = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < R * R);
  for (let i = 0; i < 8; i++) later(0.45 + i * 0.13, () => withPlayer(Q, () => {   // la nube de pelea: golpes que caen sin parar
    for (const e of targets) if (!e.dead) { damageEnemy(e, 14 * P.wDmg); e.stun = Math.max(e.stun || 0, 0.3); }
    sfx(i % 2 ? 'knife' : 'punch'); game.shake = Math.max(game.shake, 4);
  }));
  later(1.65, () => withPlayer(Q, () => {   // remate
    for (const e of targets) if (!e.dead) { const d = Math.hypot(e.x - P.x, e.y - P.y) || 1; onHit(e, 130 * P.wDmg * (P.pzUltEvo ? 1.3 : 1), (e.x - P.x) / d, (e.y - P.y) / d, 90); rkSparks(e.x, e.y, 5, 300, PZ_R); }
    game.shake = Math.max(game.shake, 14); game.flash = Math.max(game.flash || 0, 0.3); sfx('boom');
  }));
}

function pzTick(dt) {
  for (const k of ['pzArs', 'pzAoa', 'pzHook', 'pzSw', 'pzGun']) if (P[k] > 0) P[k] = Math.max(0, P[k] - dt);
}

// ---------------------------------------------------------------- dibujo
function pzGround(Q, cx, cy) {
  if (Q.pzArs > 0) {   // sombra de Arsène en el suelo
    const g = ctx, k0 = Math.min(1, (1.5 - Q.pzArs) / 0.25, Q.pzArs / 0.3), a = Q.pzArsA;
    g.save(); g.globalAlpha = 0.35 * k0; g.fillStyle = '#000'; g.beginPath(); g.ellipse(Q.x - cx - Math.cos(a) * 30 + 10, Q.y - cy - Math.sin(a) * 30 + 16, 70, 34, a, 0, TAU); g.fill(); g.restore();
  }
}
function pzAir(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (Q.pzArs > 0) {
    const el = 1.5 - Q.pzArs, k0 = Math.min(1, el / 0.25, Q.pzArs / 0.3), a = Q.pzArsA, up = rkBack(Math.min(1, el / 0.35));
    g.save(); g.globalCompositeOperation = 'lighter';   // llamas azules alrededor de Joker
    for (let i = 0; i < 9; i++) { const aa = i * TAU / 9 + game.t * 2, rr = 22 + 6 * Math.sin(game.t * 9 + i), h = 12 + 8 * Math.sin(game.t * 13 + i * 2); g.globalAlpha = 0.55 * k0; g.drawImage(rkGlowSpr(PZ_B), x + Math.cos(aa) * rr - 9, y + Math.sin(aa) * rr - h - 9, 18, 18 + h); }
    g.restore();
    pzArsene(g, x - Math.cos(a) * 34, y - Math.sin(a) * 34 - 18 * up, a, k0 * 0.97, game.t);
  }
  if (Q.pzHook > 0 && Q.pzHX !== undefined) {   // cable del gancho
    const f = Math.min(1, (1 - Q.pzHook / 0.3) * 2); efCable(g, x, y, x + (Q.pzHX - Q.x) * f, y + (Q.pzHY - Q.y) * f, game.t, 1);
  }
  if (Q.pzAoa > 0 && Q === me) { const el = PZ_AOA - Q.pzAoa; pzAoaWorld(g, el, Q, cx, cy); efPantalla(g => pzAoaScreen(g, el)); }
  else if (Q.pzAoa > 0) pzAoaWorld(g, PZ_AOA - Q.pzAoa, Q, cx, cy);
}
function pzAoaWorld(g, el, Q, cx, cy) {   // la nube de pelea sobre los enemigos (la ven todos)
  if (el < 0.35 || el > 1.85) return;
  const k = Math.min(1, (el - 0.35) / 0.15, (1.85 - el) / 0.15);
  for (const e of enemies) {
    if (e.dead || d2(e.x, e.y, Q.x, Q.y) > 520 * 520) continue;
    const x = e.x - cx, y = e.y - cy, sd = (e.pzSd || (e.pzSd = Math.random() * 50));
    g.save(); g.globalAlpha = k * 0.92;
    const R = Math.max(21, e.r * 1.35) * (1.02 + 0.07 * Math.sin(game.t * 21 + sd)), t = game.t, low = OPT.fx === 'bajo', paso = Math.floor(t * 12 + sd);
    g.fillStyle = '#0d0508'; g.globalAlpha = k * 0.4; g.drawImage(cdSoft('0,0,0'), x - R * 2 + 4, y - R * 1.7 + 8, R * 4, R * 3.6); g.globalAlpha = k;
    g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * TAU / 20 + (paso % 3) * 0.17 + sd, q = i % 2 ? 1.25 : 1.75 + 0.55 * srnd(i + paso, 5307); g.lineTo(x + Math.cos(a) * R * q, y + Math.sin(a) * R * q); } g.fill();   // estallido negro de cartel, que salta a golpes
    g.fillStyle = `rgb(${PZ_R})`; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * TAU / 20 + (paso % 3) * 0.17 + sd, q = i % 2 ? 1.12 : 1.5 + 0.4 * srnd(i + paso, 5307); g.lineTo(x + Math.cos(a) * R * q, y + Math.sin(a) * R * q); } g.fill();
    for (const [q, giro, m, c0, c1] of [[1.18, 1, 11, '#cdb9b2', '#8f7674'], [0.86, -1.3, 9, '#fffaf0', '#dccbc0']]) {   // la polvareda: dos nubes de cómic, una sobre otra, con contorno de tinta y rizos por dentro
      const rot = giro * (t * 1.6 + sd), B = i => q * R * (0.92 + 0.13 * Math.sin(t * 11 + i * 2.3 + sd)); g.beginPath(); for (let i = 0; i < m; i++) { const a0 = rot + i * TAU / m, a1 = rot + (i + 1) * TAU / m, am = (a0 + a1) / 2, r0 = B(i) * 0.86, r1 = B(i + 1) * 0.86, rm = (r0 + r1) * 0.5 * 1.52; if (!i) g.moveTo(x + Math.cos(a0) * r0, y + Math.sin(a0) * r0 * 0.92); g.bezierCurveTo(x + Math.cos(a0 + (am - a0) * 0.1) * rm, y + Math.sin(a0 + (am - a0) * 0.1) * rm * 0.92, x + Math.cos(a1 - (a1 - am) * 0.1) * rm, y + Math.sin(a1 - (a1 - am) * 0.1) * rm * 0.92, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1 * 0.92); } g.closePath();
      const G = g.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * q * 1.25); G.addColorStop(0, c0); G.addColorStop(0.6, c0); G.addColorStop(1, c1); g.fillStyle = G; g.lineJoin = 'round'; g.fill(); g.strokeStyle = '#0d0508'; g.lineWidth = 2.6; g.stroke();
      if (!low) { g.lineCap = 'round'; for (let i = 0; i < m; i += 2) { const a = rot + (i + 0.5) * TAU / m, d = B(i) * 0.74, z = R * 0.2, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.92; g.lineWidth = 1.7; g.beginPath(); g.arc(X, Y, z, a - 0.5, a + 2.6); g.arc(X + Math.cos(a + 2.6) * z * 0.45, Y + Math.sin(a + 2.6) * z * 0.45, z * 0.5, a + 2.6, a + 4.7); g.stroke(); } } }
    for (let i = 0; i < (low ? 2 : 4); i++) { const n = paso + i * 5, a = n * 2.3 + i * 1.57, l = R * (1.6 + 0.5 * srnd(n, 5311)), X = x + Math.cos(a) * l * 0.8, Y = y + Math.sin(a) * l * 0.8; g.save(); g.translate(X, Y); g.rotate(a); g.strokeStyle = '#0d0508'; g.lineWidth = 2; g.fillStyle = '#f7f1ea';   // puños enguantados que asoman un instante
      g.beginPath(); g.moveTo(-R * 0.9, -R * 0.17); g.lineTo(0, -R * 0.2); g.lineTo(0, R * 0.2); g.lineTo(-R * 0.9, R * 0.17); g.closePath(); g.fillStyle = '#16090c'; g.fill(); g.fillStyle = `rgb(${PZ_R})`; rrect(-R * 0.1, -R * 0.32, R * 0.6, R * 0.64, R * 0.2); g.fill(); g.stroke(); g.beginPath(); for (const q of [-0.14, 0.02, 0.18]) { g.moveTo(R * 0.3, R * q - R * 0.02); g.lineTo(R * 0.5, R * q - R * 0.02); } g.lineWidth = 1.3; g.stroke(); g.restore(); }
    { const n = Math.floor(t * 9 + sd), a = srnd(n, 5303) * TAU; efZarpa(g, x - Math.cos(a + 1.57) * R * 1.1, y - Math.sin(a + 1.57) * R * 1.1, R * 1.2, a + 0.55, a + 2.6, R * 0.2, '#e60012', k * (1 - (t * 9 + sd) % 1 * 0.7), '#ffffff'); }   // el tajo que cruza la nube
    if (!low) for (let i = 0; i < 2; i++) { const u = (t * 1.9 + i * 0.5 + sd) % 1, n = Math.floor(t * 1.9 + i * 0.5 + sd), a = srnd(n + i * 9, 5305) * TAU, d = R * (0.8 + 1.4 * u), z = R * 0.34 * Math.sin(Math.PI * u); g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d - 14 * u); g.rotate(u * 6 + i); g.beginPath(); for (let q = 0; q < 10; q++) { const b = q * TAU / 10, r = q % 2 ? z * 0.45 : z; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#0d0508'; g.lineWidth = 3.4; g.stroke(); g.fillStyle = i ? '#ffd23c' : '#ffffff'; g.fill(); g.restore(); }
    g.restore();
  }
}
function pzAoaScreen(g, el) {
  // 1) barrido rojo con el rótulo
  if (el < 0.55) {
    const f = el / 0.55, k = f < 0.2 ? f / 0.2 : f > 0.8 ? (1 - f) / 0.2 : 1;
    g.save(); g.globalAlpha = 0.55 * k; g.fillStyle = `rgb(${PZ_R})`; g.beginPath(); g.moveTo(0, VH * 0.3); g.lineTo(VW, VH * 0.18); g.lineTo(VW, VH * 0.62); g.lineTo(0, VH * 0.74); g.closePath(); g.fill();
    g.globalAlpha = 0.9 * k; g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, VH * 0.37); g.lineTo(VW, VH * 0.27); g.lineTo(VW, VH * 0.52); g.lineTo(0, VH * 0.64); g.closePath(); g.fill();
    g.globalAlpha = k; pzRansom(g, '¡ATAQUE TOTAL!', VW / 2 + (1 - rkOut(f * 3)) * 300, VH * 0.46, Math.min(56, VW / 12), 4);
    g.restore();
  }
  // 2) tarjeta final: abanico rojo y negro con la silueta y la frase
  if (el > 1.6) {
    const f = (el - 1.6) / (PZ_AOA - 1.6), k = f < 0.15 ? f / 0.15 : f > 0.8 ? (1 - f) / 0.2 : 1;
    g.save(); g.globalAlpha = k;
    const cxs = VW * 0.5, cys = VH * 0.55, RR = Math.hypot(VW, VH);   // rayos rojos y negros desde el centro
    const tono = (a, b) => { const G = g.createRadialGradient(cxs, cys, 0, cxs, cys, RR); G.addColorStop(0, a); G.addColorStop(1, b); return G; }, negro = tono('rgba(34,6,10,.96)', 'rgba(2,2,4,.96)'), rojo = tono('rgba(255,46,52,.96)', 'rgba(150,0,14,.96)');
    for (let i = 0; i < 18; i++) { const a0 = i * TAU / 18 + f * 0.4; g.fillStyle = i % 2 ? negro : rojo; g.beginPath(); g.moveTo(cxs, cys); g.arc(cxs, cys, RR, a0, a0 + TAU / 18); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.13)'; const pt = Math.max(12, RR / 70); for (let i = 0; i * pt < VW + pt; i++) for (let q = 0; q * pt < VH + pt; q++) { const px = (i + (q % 2) * 0.5) * pt, py = q * pt, rr = pt * 0.42 * clamp(Math.hypot(px - cxs, py - cys) / RR * 1.5 - 0.25, 0, 1); if (rr > 0.6) { g.beginPath(); g.arc(px, py, rr, 0, TAU); g.fill(); } }   // trama de imprenta que crece hacia los bordes
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(0, VH * 0.08); g.lineTo(VW, VH * 0.02); g.lineTo(VW, VH * 0.3); g.lineTo(0, VH * 0.36); g.closePath(); g.fill();   // franja blanca del rótulo
    const S = Math.min(VW, VH) * (0.27 + 0.03 * Math.sin(f * 26) * (1 - f)) * rkBack(Math.min(1, f * 6)), hc = artGet('fx-corazon');   // el botín: un corazón con antifaz y la daga clavada, que late
    g.save(); g.translate(cxs, cys + VH * 0.09); g.rotate(-0.1 + 0.03 * Math.sin(f * 9));
    if (hc) { g.save(); g.globalAlpha = k * 0.55; g.drawImage(cdSoft('0,0,0'), -S * 1.1 + 14, -S * 1.05 + 22, S * 2.2, S * 2.2); g.restore(); g.drawImage(hc, -S, -S, S * 2, S * 2); }
    g.restore();
    pzRansom(g, 'TE ROBAREMOS', VW / 2, VH * 0.13, Math.min(40, VW / 16), 2);
    pzRansom(g, 'EL CORAZÓN', VW / 2, VH * 0.13 + Math.min(46, VW / 14), Math.min(40, VW / 16), 7);
    g.restore();
  }
}
aiReg('pz', {
  air(o, f, x, y, g) {
    if (o.k === 'pzcut') {   // tajo de cuchillo rojo
      const R = o.big ? 70 : 62, a0 = o.s * -0.9, a1 = a0 + o.s * 1.8 * rkOut(Math.min(1, f * 1.4)); if (efTajo(g, x, y, R + 6, o.a + a1, Math.abs(a1 - a0), o.s, f, '#ff1f3d', Math.min(1, (1 - f) * 1.8))) return;
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1 - f; g.lineCap = 'round';
      g.strokeStyle = `rgb(${PZ_R})`; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, R * 0.8, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke();
      g.restore();
    } else if (o.k === 'pzword') {
      g.save(); const s = rkBack(Math.min(1, f * 5)), al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; g.globalAlpha = al; g.translate(x, y - f * 10); g.scale(s, s); pzRansom(g, o.w, 0, 0, 16, o.seed || 1); g.restore();
    } else if (o.k === 'pzpow') {   // estrella de impacto del disparo
      g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = 1 - f; const s = 6 + 10 * rkOut(f);
      g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, rr = i % 2 ? s * 0.45 : s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore();
    } else if (o.k === 'pzflame') {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.9; const s = o.s * (1 - f * 0.5); g.drawImage(rkGlowSpr(f < 0.3 ? PZ_BL : PZ_B), x - s, y - s * 1.4, s * 2, s * 2.6); g.restore();
    } else if (o.k === 'pzbeam') {   // la maldición vuela de Arsène al blanco
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), p = rkOut(f);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${PZ_R})`; g.lineWidth = 6; g.globalAlpha = 0.7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + (x1 - x) * Math.max(0, p - 0.4), y + (y1 - y) * Math.max(0, p - 0.4)); g.lineTo(x + (x1 - x) * p, y + (y1 - y) * p); g.stroke(); g.restore();
    } else if (o.k === 'pzeiha') {   // Eiha: remolino negro y rojo con púas de oscuridad
      g.save(); g.translate(x, y); const R = o.R, k = f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85;
      g.globalAlpha = 0.85 * k; g.fillStyle = '#0a0204'; g.beginPath(); g.arc(0, 0, R * (0.5 + 0.4 * rkOut(f * 2)), 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { g.strokeStyle = i === 1 ? 'rgb(168,85,247)' : `rgb(${PZ_R})`; g.lineWidth = 4 - i; g.globalAlpha = k * 0.9; g.beginPath(); for (let j = 0; j <= 40; j++) { const q = j / 40, a = q * 6 + i * 2.1 + f * 9, rr = R * q * 0.95; j ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(0, 0); } g.stroke(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = k;
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + o.seed, L = R * (0.7 + 0.4 * ((i * 7) % 3) / 2) * rkBack(Math.min(1, f * 4)); g.fillStyle = '#000'; g.beginPath(); g.moveTo(Math.cos(a - 0.12) * R * 0.3, Math.sin(a - 0.12) * R * 0.3); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + 0.12) * R * 0.3, Math.sin(a + 0.12) * R * 0.3); g.fill(); g.strokeStyle = `rgba(${PZ_R},.9)`; g.lineWidth = 1; g.stroke(); }
      g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'pzsig') {   // sello de la maldición en el suelo
      g.save(); g.translate(x, y); g.rotate(o.rot + f * 0.6); const al = f < 0.1 ? f / 0.1 : 1 - (f - 0.1) / 0.9;
      efSello(g, 0, 0, o.R, 0, 0.9 * al, PZ_R, Math.min(1, f * 6), o.rot * 10);
      g.restore();
    }
  },
});

AIX.joker = {
  shoot: pzShoot, ab: pzPersona, sec: pzAmbush, ult: pzUlt, tick: pzTick, air: pzAir, ground: pzGround,
  abEvo() { P.pzEvo = true; }, ultEvo() { P.pzUltEvo = true; },
  bar() { return P.pzAoa > 0 ? [P.pzAoa / PZ_AOA, '#e60012', '¡Ataque total!'] : [((P.pzCombo || 0) + 1) / 3, '#ef4444', P.pzCombo === 2 ? 'Siguiente: ¡disparo!' : 'Combo de cuchillo']; },
};
