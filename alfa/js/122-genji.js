'use strict';
// =============================================================== Genji (Overwatch) — personaje nuevo, id `genji`
// Ninja cibernético del clan Shimada: shurikens, katana y el espíritu del dragón verde.
//  · Ficha: armadura plateada con placas, casco con visera negra y luces verdes a los lados, katana (la Hoja de dragón)
//    y wakizashi cruzadas a la espalda; shurikens entre los dedos.
//  · Disparo: ráfaga de 3 shurikens en línea (como su disparo principal).
//  · Habilidad «Desviar»: gira la katana delante 2 s; devuelve las balas enemigas como shurikens verdes y no le hacen daño.
//  · C «Golpe veloz» (evolución): atraviesa a los enemigos en línea recta; si mata a alguno, se recarga al momento.
//  · Ulti «Hoja de dragón»: «¡Ryūjin no ken wo kurae!»: desenvaina la katana con el espíritu del dragón enroscado y
//    durante 6 s su ataque son tajos enormes de energía verde.
// Campos sincronizados: geDef (desviar), geUlt (hoja de dragón), geDash (golpe veloz), geSw (tajo). Prefijo `ge`.
const GE_G = '74,222,128', GE_GL = '187,247,208', GE_W = '240,253,244', GE_ULT = 6;

// ---------------------------------------------------------------- piezas de dibujo
function geShuriken(g, R, rot, glow) {
  g.save(); g.rotate(rot);
  if (glow) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow; g.drawImage(rkGlowSpr(GE_G), -R * 2, -R * 2, R * 4, R * 4); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? R * 0.32 : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
  g.fillStyle = '#e2e8f0'; g.fill(); g.strokeStyle = '#0f172a'; g.lineWidth = 1; g.stroke();
  g.fillStyle = `rgb(${GE_G})`; g.beginPath(); g.arc(0, 0, R * 0.22, 0, TAU); g.fill();
  g.restore();
}
function geKatana(g, L, glow) {   // katana vista desde arriba, la punta hacia +x
  if (glow > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow; g.strokeStyle = `rgb(${GE_G})`; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 0); g.lineTo(L, 0); g.stroke(); g.globalAlpha = glow * 0.8; g.lineWidth = 4; g.strokeStyle = `rgb(${GE_GL})`; g.stroke(); g.restore(); }
  g.fillStyle = '#111827'; g.fillRect(-7, -1.6, 8, 3.2);                                   // empuñadura
  g.fillStyle = `rgb(${GE_G})`; g.fillRect(-5, -0.6, 4, 1.2);
  g.fillStyle = '#1f2937'; g.fillRect(1, -3, 2, 6);                                         // tsuba
  g.beginPath(); g.moveTo(3, -1.8); g.lineTo(L - 4, -1.4); g.lineTo(L, 0.6); g.lineTo(3, 1.8); g.closePath();
  g.fillStyle = glow > 0 ? '#ecfdf5' : '#e5e7eb'; g.fill(); g.strokeStyle = '#334155'; g.lineWidth = 0.8; g.stroke();
}

// ---------------------------------------------------------------- ficha
HEROES.genji = { head: '#cbd5e1', suit: '#cbd5e1', line: '#0f172a', fist: '#475569',
  back(g) {
    const r = g.r, Q = g.o.pl, ult = Q && Q.geUlt > 0;
    ctx.save(); ctx.rotate(-0.7);   // vainas cruzadas a la espalda
    hrect(-r * 1.65, -2.2, r * 1.9, 4.4, '#111827', '#000', 1, 2); hrect(-r * 1.6, -0.7, r * 1.75, 1.4, ult ? '#86efac' : `rgb(${GE_G})`);
    ctx.restore();
    ctx.save(); ctx.rotate(0.55); hrect(-r * 1.35, -1.8, r * 1.4, 3.6, '#1f2937', '#000', 1, 2); ctx.restore();
    // placas de la espalda con las ranuras verdes
    hell(-r * 0.5, 0, r * 0.7, r * 0.95, 0, '#94a3b8', '#0f172a', 1.3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${GE_G},${0.6 + 0.3 * Math.sin(g.t * 4)})`; ctx.lineWidth = 1.4;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.2, s * r * 0.35); ctx.lineTo(-r * 0.85, s * r * 0.55); ctx.stroke(); }
    ctx.restore();
  },
  weapon(g) {
    const Q = g.o.pl, r = g.r;
    if (Q && (Q.geUlt > 0 || Q.geDef > 0)) {   // katana en la mano (la Hoja de dragón o para desviar)
      const ult = Q.geUlt > 0, sw = Q.geSw > 0 ? (1 - Q.geSw / 0.22) : 1, side = Q.geSide || 1;
      ctx.save(); ctx.translate(10, r * 0.5);
      if (Q.geDef > 0) ctx.rotate(game.t * 28); else ctx.rotate(side * (-1.3 + 2.4 * rkOut(sw)));
      if (ult) geKatana(ctx, ult ? 40 : 30, ult ? 0.55 + 0.25 * Math.sin(game.t * 9) : 0.2);
      ctx.restore();
      hhand(10, r * 0.5, '#475569', '#0f172a', 4); hhand(4, -r * 0.6, '#475569', '#0f172a', 4);
      return;
    }
    const b = g.rc * 4;   // tres shurikens entre los dedos
    ctx.save(); ctx.translate(16 - b, r * 0.5); for (let k = -1; k <= 1; k++) { ctx.save(); ctx.translate(Math.cos(k * 0.5) * 4, Math.sin(k * 0.5) * 4); geShuriken(ctx, 3.6, k + g.t * 0.5, 0); ctx.restore(); } ctx.restore();
    hhand(13 - b, r * 0.5, '#475569', '#0f172a', 4); hhand(5, -r * 0.65, '#475569', '#0f172a', 4);
  },
  top(g) {   // casco: cresta, visera negra delante y luces verdes a los lados
    const r = g.r;
    const [lx, ly] = fqLuz(g); hcirc(-r * 0.05, 0, r * 0.93, dvBola(-r * 0.05, 0, r * 0.93, lx, ly, ['#ffffff', '#e8eef7', '#aab8cd', '#64738f']), '#1c2638', 1.3);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-r * 0.86, s * r * 0.3); ctx.quadraticCurveTo(-r * 0.3, s * r * 0.46, r * 0.18, s * r * 0.4); ctx.moveTo(-r * 0.52, s * r * 0.42); ctx.lineTo(-r * 0.36, s * r * 0.84); ctx.strokeStyle = 'rgba(60,76,104,.75)'; ctx.lineWidth = 1; ctx.stroke(); hpoly([[-r * 0.3, s * r * 0.52], [r * 0.06, s * r * 0.5], [r * 0.0, s * r * 0.7], [-r * 0.24, s * r * 0.76]], '#2a3448', '#0c1220', 0.8); }   // placas y toma de aire
    hpoly([[-r * 0.98, -r * 0.05], [-r * 0.2, -r * 0.13], [r * 0.5, 0], [-r * 0.2, r * 0.13], [-r * 0.98, r * 0.05]], '#c9d3e2', '#1c2638', 1); hpoly([[-r * 0.98, 0], [-r * 0.2, ly < 0 ? r * 0.13 : -r * 0.13], [r * 0.5, 0]], '#7f8fa9');   // cresta con dos caras
    ctx.beginPath(); ctx.arc(0, 0, r * 0.96, -1.25, 1.25); ctx.quadraticCurveTo(r * 0.15, 0, Math.cos(-1.25) * r * 0.96, Math.sin(-1.25) * r * 0.96); ctx.closePath(); ctx.fillStyle = '#0b0f19'; ctx.fill(); ctx.strokeStyle = '#475569'; ctx.lineWidth = 1; ctx.stroke();   // visera negra delante
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${GE_G},.9)`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, -0.6, 0.6); ctx.stroke();   // brillo de la visera
    for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr(GE_G), r * 0.05 - 6, s * r * 0.82 - 6, 12, 12);
    ctx.restore();
    for (const s of [-1, 1]) hrect(-r * 0.05, s * r * 0.82 - 2, r * 0.3, 4, `rgb(${GE_G})`, '#14532d', 0.8, 2);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.42, r * 0.3, r * 0.1, -0.5, 0, TAU); ctx.fill();
  },
  face: false };

// ---------------------------------------------------------------- disparo: 3 shurikens en línea
AIB.geshur = {
  draw(b, x, y) {
    const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
    const S = b.refl ? 11 : 8.5, L = OPT.fx === 'bajo' ? 34 : 62; g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux));   // corte verde que deja en el aire
    for (const [w, c, l, k] of [[0.8, '18,120,60', 0.8, 0.5], [0.5, GE_G, 1, 0.8], [0.16, '240,255,246', 0.7, 0.95]]) { const G = g.createLinearGradient(-L * l, 0, 0, 0); G.addColorStop(0, `rgba(${c},0)`); G.addColorStop(1, `rgba(${c},${k})`); g.fillStyle = G; g.beginPath(); g.moveTo(-L * l, 0); g.lineTo(0, -S * w); g.lineTo(0, S * w); g.closePath(); g.fill(); }
    g.globalAlpha = 0.32; g.drawImage(cdSoft('0,0,0'), -S * 1.4 + 3, -S + 8, S * 2.8, S * 2.2); g.restore();
    g.save(); g.translate(x, y); geShuriken(g, S, game.t * 30 + b.rot, b.refl ? 0.95 : 0.7); g.restore();
  },
  hit(b, e) { rkSparks(e.x, e.y, 3, 240, GE_GL, Math.atan2(b.vy, b.vx), 0.7); if (b.refl) { rkRing(e.x, e.y, 4, 34, 0.2, 3, GE_G, 0); rkGlow(e.x, e.y, 30, 0.12, GE_G); } },
};
function geShoot() {
  if (P.fireCd > 0) return false;
  if (P.geUlt > 0) return geSlash();
  P.fireCd = 1 / (P.c.fireRate * P.rateMult);
  const Q = P, n = P.geLeg ? 5 : 3;
  for (let k = 0; k < 3; k++) later(k * 0.06, () => withPlayer(Q, () => {
    const a = P.angle + (k - 1) * 0.02;
    bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, 1150, P.c.dmg * P.wDmg, { life: 0.6, r: 5, color: '#86efac', knock: 3, style: 'geshur', rot: k });
    if (n === 5 && k === 1) for (const s of [-1, 1]) bulletOut(P.x, P.y, a + s * 0.18, 1150, P.c.dmg * P.wDmg, { life: 0.6, r: 5, color: '#86efac', knock: 3, style: 'geshur', rot: s });
    P.recoil = 1; sfx('card');
  }));
  stats.shots++;
  return true;
}

// ---------------------------------------------------------------- Hoja de dragón: tajos
function geSlash() {
  P.fireCd = 0.5 / P.rateMult;
  const R = 150 * (P.geUltEvo ? 1.2 : 1), hits = coneHit(R, 2.1, 72 * P.wDmg, 45);
  P.geSide = -(P.geSide || 1); P.geSw = 0.22;
  kfx({ k: 'gecut', x: P.x, y: P.y, a: P.angle, s: P.geSide, R, life: 0.9 });
  rfx({ k: 'gearc', x: P.x, y: P.y, a: P.angle, s: P.geSide, R, life: 0.24 });
  for (const e of hits) { rkSparks(e.x, e.y, 6, 320, GE_GL); rkGlow(e.x, e.y, 40, 0.14, GE_G); }
  game.shake = Math.max(game.shake, hits.length ? 6 : 3); sfx('spin'); if (hits.length) sfx('sword');
  return true;
}

// ---------------------------------------------------------------- Desviar (clic derecho)
function geDeflect() {
  P.geDef = 2 + (P.geDefEvo ? 1 : 0);
  rkRing(P.x, P.y, 6, 60, 0.25, 3, GE_G, 0);
  rfx({ k: 'geword', x: P.x, y: P.y - 46, w: '¡Desviar!', life: 0.8, rot: rand(-0.1, 0.1) });
  sfx('spin');
}

// ---------------------------------------------------------------- Golpe veloz (C)
function geDash() {
  const sx = P.x, sy = P.y, a = P.angle, L = 270;
  let tx = sx + Math.cos(a) * L, ty = sy + Math.sin(a) * L;
  for (let k = 0; k < 30 && (obstacleAt(tx, ty) || losBlocked(sx, sy, tx, ty)); k++) { tx -= Math.cos(a) * 10; ty -= Math.sin(a) * 10; }
  const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1; let killed = false;
  for (const e of enemies) {
    if (e.dead) continue; const f = clamp(((e.x - sx) * dx + (e.y - sy) * dy) / (d * d), 0, 1);
    if (d2(e.x, e.y, sx + dx * f, sy + dy * f) > (34 + e.r) ** 2) continue;
    onHit(e, 55 * P.wDmg, dx / d, dy / d, 25); rkSparks(e.x, e.y, 6, 300, GE_GL); rkGlow(e.x, e.y, 36, 0.14, GE_G);
    if (e.dead || e.hp <= 0) killed = true;
  }
  P.x = clamp(tx, P.r, WORLD.w - P.r); P.y = clamp(ty, P.r, WORLD.h - P.r); pushOutWalls(P); P.hurtCd = Math.max(P.hurtCd || 0, 0.35);
  P.geDash = 0.45; P.geDX = sx; P.geDY = sy;
  kfx({ k: 'geline', x: sx, y: sy, x1: P.x, y1: P.y, life: 0.9 });
  game.shake = Math.max(game.shake, 5); sfx('dash'); sfx('sword');
  if (killed) { P.secCd = 0; rfx({ k: 'geword', x: P.x, y: P.y - 46, w: '¡Otra vez!', life: 0.8, rot: 0 }); }
}

// ---------------------------------------------------------------- Hoja de dragón (ulti)
function geUlt() {
  P.geUlt = GE_ULT + (P.geUltEvo ? 2 : 0); P.fireCd = 0;
  cutin('¡RYŪJIN NO KEN WO KURAE!', '¡Que el dragón me ayude a matar!');
  rkRing(P.x, P.y, 8, 140, 0.5, 6, GE_G, 5); rkGlow(P.x, P.y, 150, 0.35, GE_G); rkSparks(P.x, P.y, 16, 380, GE_GL);
  game.shake = Math.max(game.shake, 8); sfx('magic'); sfx('sword');
}

function geTick(dt) {
  if (P.geUlt > 0) P.geUlt = Math.max(0, P.geUlt - dt);
  if (P.geSw > 0) P.geSw = Math.max(0, P.geSw - dt);
  if (P.geDash > 0) P.geDash = Math.max(0, P.geDash - dt);
  if (P.geDef > 0) {
    P.geDef = Math.max(0, P.geDef - dt); P.hurtCd = Math.max(P.hurtCd || 0, 0.08);
    for (const b of ebullets) {   // las balas que llegan por delante vuelven como shurikens verdes
      if (b.dead || d2(b.x, b.y, P.x, P.y) > 80 * 80) continue;
      if (Math.abs(angDiff(Math.atan2(b.y - P.y, b.x - P.x), P.angle)) > 1.9) continue;
      b.dead = true; b.life = 0;
      const t = nearestEnemy(b.x, b.y, 700), a = t ? Math.atan2(t.y - b.y, t.x - b.x) : P.angle;
      bulletOut(b.x, b.y, a, 1000, Math.max(30, (b.dmg || 10) * 3) * P.wDmg * (P.geDefEvo ? 1.5 : 1), { life: 0.9, r: 7, color: '#bbf7d0', knock: 10, style: 'geshur', refl: 1, hitsLeft: 2, rot: 0 });
      rkSparks(b.x, b.y, 5, 260, GE_GL); rkGlow(b.x, b.y, 26, 0.12, GE_G);
      rfx({ k: 'geword', x: b.x, y: b.y - 18, w: '¡TING!', life: 0.45, rot: rand(-0.3, 0.3), small: 1 });
      sfx('geting');
    }
  }
}

// ---------------------------------------------------------------- aire: espíritu del dragón, abanico de desviar, rastro del golpe veloz
function geDragon(g, x, y, k, o) {   // o: { R, a } = dragón de fuego de radio R con la cabeza en el ángulo a (Ryu)
  // dragón de energía enroscado: cuerpo escamado que serpentea, se afina hacia la cola, con garras, melena y ascuas verdes (hoja fx-dragon, arte/dragon.py)
  const t = game.t, low = OPT.fx === 'bajo', im0 = artGet('fx-dragon'), im = im0 && o ? efDragonRojo(im0) : im0, P0 = i => { if (o) { const a = o.a - i * 1.18 / o.R; return [x + Math.cos(a) * o.R * (1 - i * 0.0011), y + Math.sin(a) * o.R * (1 - i * 0.0011)]; } const a = t * 2.5 - i * 0.021, r = 56 + 8 * Math.sin(i * 0.05 + t * 2.2); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.94 - 4]; };   // i: distancia a la cabeza, en píxeles
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.42 * k; g.drawImage(cdSoft(o ? '255,110,30' : '50,210,110'), x - 118, y - 118, 236, 236); g.globalCompositeOperation = 'source-over';
  if (im) {
    const c = im0.naturalHeight, N = 13, paso = 17, K = Math.max(0.05, k), sh = efHoja('fx-dragon', o ? '#2a0a02' : '#03160b', 1540, 385), pon = (I, q, p, a, s, al, w) => { g.save(); g.globalAlpha = al; g.translate(p[0], p[1]); g.rotate(a); g.scale(1, w); g.drawImage(I, q * c, 0, c, c, -s, -s, s * 2, s * 2); g.restore(); };
    for (let v = sh && !low ? 0 : 1; v < 2; v++) for (let i = N; i >= 0; i--) {
      const d = (12 + i * paso) * K, p = P0(d), p1 = P0(d - 5), a = Math.atan2(p1[1] - p[1], p1[0] - p[0]), u = i / N, w = (1 - 0.62 * u * u) * (0.94 + 0.06 * Math.sin(t * 9 - i)), q = i === N ? 3 : i === 3 || i === 8 ? 2 : 1, s = 38; if (!v) { p[0] += 5; p[1] += 10; }
      pon(v ? im : sh, q, p, a, q === 3 ? s * 0.92 : s, (v ? 0.94 : 0.4) * k, q === 3 ? 0.8 : w);
    }
    const h = P0(-6), h1 = P0(-16), ha = Math.atan2(h1[1] - h[1], h1[0] - h[0]) + 0.08 * Math.sin(t * 7), cc = Math.cos(ha), ss = Math.sin(ha); if (sh && !low) pon(sh, 0, [h[0] + 5, h[1] + 10], ha, 50, 0.4 * k, 1);
    for (const s of [1, -1]) { g.lineCap = 'round'; for (const [col, w] of (o ? [['#5a1604', 3.6], ['#ffd884', 1.9]] : [['#06331a', 3.6], ['#b9ffcb', 1.9]])) { g.globalAlpha = 0.95 * k; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); const L = (f, o) => [h[0] + cc * f - ss * o * s, h[1] + ss * f + cc * o * s], A = L(26, 5), B = L(30, 22 + 3 * Math.sin(t * 8)), C = L(8, 30 + 4 * Math.sin(t * 8 - 1)), D = L(-16, 34 + 7 * Math.sin(t * 8 - 2)); g.moveTo(A[0], A[1]); g.bezierCurveTo(B[0], B[1], C[0], C[1], D[0], D[1]); g.stroke(); } }   // bigotes
    pon(im, 0, h, ha, 50, k, 1); g.globalCompositeOperation = 'lighter'; for (const s of [1, -1]) { g.globalAlpha = (0.75 + 0.25 * Math.sin(t * 13)) * k; const ex = h[0] + cc * 13 - ss * 7.6 * s, ey = h[1] + ss * 13 + cc * 7.6 * s; g.drawImage(cdSoft(o ? '255,250,190' : '210,255,170'), ex - 7, ey - 7, 14, 14); }
  }
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (low ? 5 : 14); i++) { const f = (t * (0.7 + 0.5 * srnd(i, 7301)) + srnd(i, 7302)) % 1, p = P0(srnd(i, 7303) * 230 + 40 * f), r = (4.5 - 3 * f) * (0.7 + srnd(i, 7304)), b = srnd(i, 7305) * TAU; g.globalAlpha = Math.sin(Math.PI * f) * k; g.drawImage(cdSoft(o ? '255,190,80' : '130,255,170'), p[0] + Math.cos(b) * 22 * f - r, p[1] + Math.sin(b) * 22 * f - 14 * f - r, r * 2, r * 2); }
  g.restore();
}
function geAir(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (Q.geUlt > 0) {   // el dragón verde enroscado alrededor
    const k0 = Math.min(1, (GE_ULT - Q.geUlt) / 0.4, Q.geUlt / 0.4);
    geDragon(g, x, y, k0);
  }
  if (Q.geDef > 0) {   // abanico de la katana girando delante
    g.save(); g.translate(x, y); g.rotate(Q.angle); g.globalCompositeOperation = 'lighter';
    const fl = 0.75 + 0.25 * Math.sin(game.t * 40);
    const al = Math.min(1, Q.geDef * 5), w = game.t * 21; g.globalCompositeOperation = 'source-over';
    if (efTajo(g, 0, 0, 52, w, 2.6, 1, 0.1, '#5fe08c', 0.75 * al)) {   // la hoja gira tan deprisa que deja un disco: dos estelas, tres reflejos y el muro de delante
      efTajo(g, 0, 0, 44, w * 0.86 + 3.1, 2.2, 1, 0.12, '#c9ffd9', 0.6 * al); for (let k = 2; k >= 0; k--) { g.save(); g.rotate(w - k * 0.34); g.translate(9, 0); g.globalAlpha = al * [1, 0.45, 0.2][k]; geKatana(g, 42, k ? 0 : 0.35); g.restore(); }
      g.globalAlpha = 0.55 * al * fl; efArco(g, 0, 0, 58, 0.42 + 0.05 * Math.sin(game.t * 9), '#7dffa8', 0.6 * al, 0, 2.3);
    } else { g.globalAlpha = 0.18 * fl; g.fillStyle = `rgb(${GE_G})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 46, -1.2, 1.2); g.closePath(); g.fill(); }
    g.restore();
  }
  if (Q.geDash > 0 && Q.geDX !== undefined) {   // siluetas del golpe veloz
    const f = 1 - Q.geDash / 0.45;
    g.save(); g.globalCompositeOperation = 'lighter';
    const A = Math.atan2(Q.y - Q.geDY, Q.x - Q.geDX), C = Math.cos(A), Z = Math.sin(A), D = Math.hypot(Q.x - Q.geDX, Q.y - Q.geDY); g.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 3; k++) { const d = D - 58 * (k + 1); if (d > -10) lgSilueta(g, null, Q.geDX + C * d - cx, Q.geDY + Z * d - cy, A, (1 - f) * (0.75 - k * 0.2), GE_G, Q.c); }
    alFilo(g, Q.geDX - cx - C * 10, Q.geDY - cy - Z * 10, x - C * 12, y - Z * 12, 9, '#5cf08a', f, 8300);   // el tajo cruza de lado a lado
    g.restore();
  }
}
aiReg('ge', {
  air(o, f, x, y, g) {
    if (o.k === 'gearc') {   // media luna verde del tajo de la Hoja de dragón
      const sw = rkOut(f), R = o.R * 0.86; g.save();
      efTajo(g, x, y, R, o.a - o.s * 1.15 + o.s * 2.3 * sw, 2.1, o.s, f, '#2fd06e', 0.95 * (1 - f * f)); efTajo(g, x, y, R * 0.8, o.a - o.s * 1.15 + o.s * 2.2 * sw, 1.7, o.s, f, '#eafff0', 0.8 * (1 - f));
      const D = artGet('fx-dragon'); if (D) { const c = D.naturalHeight, h = o.a + o.s * (-1.15 + 2.3 * sw), s = o.R * 0.3; g.translate(x + Math.cos(h) * R * 0.9, y + Math.sin(h) * R * 0.9); g.rotate(h + o.s * Math.PI / 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * Math.min(1, f * 1.15)) * 0.9; g.drawImage(D, 0, 0, c, c, -s, -s, s * 2, s * 2); }   // la cabeza del dragón va en la punta del corte
      g.restore();
    } else if (o.k === 'geword') {
      g.save(); const s = rkBack(Math.min(1, f * 6)), al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1;
      g.translate(x, y - f * 12); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = al;
      g.font = `900 ${o.small ? 12 : 17}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 4; g.strokeStyle = '#052e16'; g.strokeText(o.w, 0, 0); g.fillStyle = `rgb(${GE_GL})`; g.fillText(o.w, 0, 0);
      g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'gecut') {   // corte en el suelo que se apaga
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * (1 - f);
      g.strokeStyle = `rgb(${GE_G})`; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, o.R * 0.85, -1.1, 1.1); g.stroke(); g.restore();
    } else if (o.k === 'geline') {   // tajo recto del golpe veloz
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), al = 1 - f;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${GE_G})`; g.lineWidth = 14 * (1 - f * 0.7); g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
      g.globalAlpha = al; g.strokeStyle = `rgb(${GE_W})`; g.lineWidth = 3 * (1 - f); g.stroke();
      g.restore();
    }
  },
});

AIX.genji = {
  shoot: geShoot, ab: geDeflect, sec: geDash, ult: geUlt, tick: geTick, air: geAir,
  abEvo() { P.geDefEvo = true; }, ultEvo() { P.geUltEvo = true; },
  bar() { return P.geUlt > 0 ? [P.geUlt / GE_ULT, '#4ade80', 'Hoja de dragón'] : P.geDef > 0 ? [P.geDef / 2, '#86efac', 'Desviar'] : [1, '#86efac', 'Shurikens']; },
};
SFX_EXTRA.geting = (a) => { tone(a, 'triangle', 2600, 2300, 0.14, 0.03); tone(a, 'sine', 3900, 3700, 0.08, 0.015); };
