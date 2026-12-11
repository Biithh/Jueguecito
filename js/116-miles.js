'use strict';
// =============================================================== Arácnido → skin Miles Morales
//  · Ficha: traje negro con la telaraña roja en la máscara, ojos blancos grandes y la araña roja en la espalda.
//  · Clic: telarañas (mismo daño, cadencia y frenado que el Arácnido).
//  · Clic derecho: Puñetazo veneno: se lanza hacia donde apuntas y suelta una descarga bioeléctrica que aturde.
//  · C: Camuflaje: se vuelve invisible 3 s (los mobs le pierden) y la primera telaraña que lanza es un golpe
//    camuflado que hace el triple y lo descubre.
//  · Ulti: Megaexplosión veneno: flota cargando electricidad y estalla en un anillo enorme (mismo daño y radio
//    que la Red gigante) con estética de cómic: trama de puntos, desfase rojo/cian y rótulo «¡BZZZT!».
// Campos sincronizados: mrCam (camuflaje), mrUT (ulti), mrPT (puñetazo). Prefijo `mr`.
const MR_V = '253,224,71', MR_R = '239,68,68', MR_C = '34,211,238', MR_W = '255,255,255';

// ================================================================ ficha
function mrSpider(x, y, s, col) {   // la araña roja del traje
  hell(x, y, 2.2 * s, 1.5 * s, 0, col); hcirc(x + 2.2 * s, y, 1.1 * s, col);
  ctx.strokeStyle = col; ctx.lineWidth = 0.9 * s; ctx.lineCap = 'round';
  for (const sy of [-1, 1]) for (let k = 0; k < 4; k++) { const ax = x + (k - 1.5) * 1.1 * s; ctx.beginPath(); ctx.moveTo(ax, y + sy * 1.2 * s); ctx.lineTo(ax + (k < 2 ? -1.2 : 1.2) * s, y + sy * 3 * s); ctx.lineTo(ax + (k < 2 ? -2 : 2) * s, y + sy * 3.8 * s); ctx.stroke(); }
}
HEROES.mrmiles = { head: '#141414', suit: '#161616', line: '#000', fist: '#1c1c1c',
  back(g) { const r = g.r; mrSpider(-r * 0.95, 0, 1.6, '#dc2626'); },
  weapon(g) {   // manos negras con la telaraña roja; la de disparar adelantada, con los dedos de lanzar telaraña
    const b = g.rc * 3;
    for (const s2 of [-1, 1]) { const x = s2 > 0 ? 11 - b : 8, y = s2 * g.r * 0.68; hhand(x, y, '#1c1c1c', '#000', 3.8); ctx.strokeStyle = 'rgba(220,38,38,.8)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); ctx.stroke(); }
  },
  top(g) {   // telaraña roja fina sobre la máscara negra, con brillo arriba a la izquierda
    const r = g.r; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 0.5, 0, TAU); ctx.clip();
    ctx.strokeStyle = 'rgba(220,38,38,.85)'; ctx.lineWidth = 0.8;
    for (let k = 0; k < 10; k++) { const aa = k * TAU / 10; ctx.beginPath(); ctx.moveTo(r * 0.3, 0); ctx.lineTo(r * 0.3 + Math.cos(aa) * r * 1.4, Math.sin(aa) * r * 1.4); ctx.stroke(); }
    for (const rr of [0.42, 0.75, 1.05]) { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const aa = k * TAU / 10, mid = (k + 0.5) * TAU / 10; const px = r * 0.3 + Math.cos(aa) * r * rr, py = Math.sin(aa) * r * rr; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); if (k < 10) ctx.quadraticCurveTo(r * 0.3 + Math.cos(mid) * r * rr * 0.86, Math.sin(mid) * r * rr * 0.86, r * 0.3 + Math.cos(aa + TAU / 10) * r * rr, Math.sin(aa + TAU / 10) * r * rr); } ctx.stroke(); }
    ctx.restore();
    ctx.globalAlpha = 0.18; hell(-r * 0.3, -r * 0.35, r * 0.5, r * 0.3, -0.5, '#fff'); ctx.globalAlpha = 1;
  },
  face(g) {   // ojos blancos grandes y angulosos, con el borde negro grueso
    const r = g.r;
    for (const s2 of [-1, 1]) hpoly([[r * 0.32, s2 * r * 0.12], [r * 0.88, s2 * r * 0.2], [r * 0.7, s2 * r * 0.66], [r * 0.38, s2 * r * 0.5]], '#f8fafc', '#000', 1.8);
  } };

// ================================================================ telarañas
function mrShoot() {
  if (P.fireCd > 0) return false; const c = P.c;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * rateBonus()); stats.shots++; P.recoil = 1; P.lastShotT = game.t;
  const amb = P.stealth > 0 && P.mrCam > 0, n = 1 + P.extraProj, hx = P.x + Math.cos(P.angle) * 22, hy = P.y + Math.sin(P.angle) * 22;
  for (let i = 0; i < n; i++) {
    const a = P.angle + (i - (n - 1) / 2) * 0.12 + rand(-c.spread, c.spread);
    bulletOut(hx, hy, a, c.bulletSpeed, c.dmg * P.wDmg * (amb ? 3 : 1), { life: c.range * P.rangeMult / c.bulletSpeed, hitsLeft: 1 + P.pierce + (P.mrLeg ? 1 : 0), r: amb ? 9 : 6, color: '#f8fafc', knock: amb ? 14 : c.knock, slow: 1.5, style: 'skmrweb', mrAmb: amb ? 1 : 0, mrZap: P.mrLeg && (P._mrN = (P._mrN || 0) + 1) % 5 === 0 ? 1 : 0 });
  }
  rfx({ k: 'mrflick', x: hx, y: hy, a: P.angle, life: 0.09 });
  if (amb) {   // el golpe camuflado lo descubre
    P.stealth = 0; P.mrCam = 0; mrGlitch(P.x, P.y, 0.35); addText(P.x, P.y - 44, '¡Golpe camuflado!', '#fde047', 15, true, 0.8); sfx('zap');
  } else sfx('dart');
  return true;
}
AIB.skmrweb = {
  draw(b, x, y) {   // bola de telaraña: radios y anillo, con el resplandor bioeléctrico si es un golpe camuflado
    const a = Math.atan2(b.vy, b.vx), r = b.r, g = ctx;
    g.save(); g.translate(x, y); g.rotate(a);
    if (b.mrAmb || b.mrZap) { g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(MR_V), -r * 3, -r * 3, r * 6, r * 6); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 0.45; g.strokeStyle = '#e2e8f0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-r * 3.2, 0); g.lineTo(-r, 0); g.stroke();   // hilo
    g.globalAlpha = 1; g.strokeStyle = '#f8fafc'; g.lineWidth = 1.3;
    for (let k = 0; k < 6; k++) { const aa = k * TAU / 6 + 0.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); g.stroke(); }
    g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.stroke(); hcirc(0, 0, r * 0.3, '#fff');
    if (b.mrAmb || b.mrZap) { g.strokeStyle = `rgb(${MR_V})`; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 5; k++) { const aa = k * 1.3 + game.t * 30; g.lineTo(Math.cos(aa) * r * 1.3, Math.sin(aa) * r * 1.3); } g.stroke(); }
    g.restore();
  },
  hit(b, e) {
    rfx({ k: 'mrsplat', x: e.x, y: e.y, r: e.r, life: 0.5, a: Math.random() * TAU });
    if (b.mrAmb) {   // golpe camuflado: descarga dorada y viñeta de cómic
      rkGlow(e.x, e.y, 70, 0.2, MR_V); rkRing(e.x, e.y, 6, 70, 0.3, 4, MR_V, 0); rkSparks(e.x, e.y, 10, 300, MR_V); mrPow(e.x, e.y - e.r - 14, '¡ZAS!', 0.8); game.shake = Math.max(game.shake, 6);
    } else if (b.mrZap) mrChain(e, 2, 0.4 * b.dmg, 160);
  },
};
function mrChain(e0, n, dmg, R) {   // la electricidad salta de mob en mob
  let from = e0; const hit = new Set([e0]);
  for (let i = 0; i < n; i++) {
    let best = null, bd = R * R; for (const o of enemies) { if (o.dead || hit.has(o)) continue; const d = d2(o.x, o.y, from.x, from.y); if (d < bd) { bd = d; best = o; } }
    if (!best) break; hit.add(best); rkBolt(from.x, from.y, best.x, best.y, 0.22, MR_V); damageEnemy(best, dmg); rkSparks(best.x, best.y, 4, 200, MR_V); from = best;
  }
}

// ================================================================ Puñetazo veneno (clic derecho)
function mrPunch() {
  const a = P.angle, D = 150, steps = 6, Q = P; P.mrPT = 0.32; P._mrA = a;
  rfx({ k: 'mrcharge', x: P.x, y: P.y, life: 0.15 }); sfx('dash');
  for (let i = 1; i <= steps; i++) later(i * 0.022, () => withPlayer(Q, () => {
    const nx = P.x + Math.cos(a) * D / steps, ny = P.y + Math.sin(a) * D / steps; if (obstacleAt(nx, ny)) return;
    rfx({ k: 'mrghost', x: P.x, y: P.y, a, life: 0.28, i });
    P.x = nx; P.y = ny; pushOutWalls(P);
  }));
  later(steps * 0.022 + 0.02, () => withPlayer(Q, () => {
    const x = P.x + Math.cos(a) * 18, y = P.y + Math.sin(a) * 18, R = 90 * (P.mrPunchR || 1), dmg = 60 * P.wDmg * (P.evoAb ? 1.2 : 1);
    for (const e of enemies) { if (e.dead || d2(e.x, e.y, x, y) > (R + e.r) ** 2) continue; const d = Math.hypot(e.x - x, e.y - y) || 1; onHit(e, dmg, (e.x - x) / d, (e.y - y) / d, 26); stun(e, 1.2); rkBolt(x, y, e.x, e.y, 0.2, MR_V); }
    if (P.evoAb) { const t = nearestEnemy(x, y, R + 40); if (t) mrChain(t, 5, 30 * P.wDmg, 200); }
    if (P.mrCam > 0) { P.stealth = 0; P.mrCam = 0; mrGlitch(P.x, P.y, 0.35); }   // pegar te descubre
    rkGlow(x, y, R * 1.2, 0.25, MR_V); rkRing(x, y, 8, R, 0.3, 5, MR_V, 0); rkRing(x, y, 4, R * 0.7, 0.22, 3, MR_R, 0);
    rfx({ k: 'mrshock', x, y, R, life: 0.4 }); rkSparks(x, y, 12, 340, MR_V);
    mrPow(x + Math.cos(a) * 10, y - 30, '¡ZAP!', 1); game.shake = Math.max(game.shake, 8); sfx('zap'); sfx('punch');
  }));
}

// ================================================================ Camuflaje (C)
function mrCamo() {
  P.mrCam = 3 + (P.mrCamLong || 0); P.stealth = Math.max(P.stealth || 0, P.mrCam);
  mrGlitch(P.x, P.y, 0.4); rkRing(P.x, P.y, P.r + 30, P.r, 0.3, 3, MR_C, 0);
  sfx('magic');
}
function mrGlitch(x, y, life) { rfx({ k: 'mrglitch', x, y, life, s: Math.random() * 1000 }); }

// ================================================================ Megaexplosión veneno (ulti)
function mrUlt() { P.mrUT = 1.5; P._mrBoom = 0; sfx('magic'); game.shake = Math.max(game.shake, 4); }
function mrBlast(R, dmg, st, big) {
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, dmg); stun(e, st); const d = Math.hypot(e.x - P.x, e.y - P.y) || 1; if (e.type !== 'jefe' && !e.dummy) { e.x += (e.x - P.x) / d * 30; e.y += (e.y - P.y) / d * 30; } }
  rfx({ k: 'mrblast', x: P.x, y: P.y, R, life: big ? 1.1 : 0.8, s: Math.random() * 100 });
  rkGlow(P.x, P.y, R * 0.32, 0.3, MR_V); rkSparks(P.x, P.y, big ? 16 : 10, 520, MR_V);
  for (let i = 0; i < (big ? 10 : 6); i++) { const a = i * TAU / (big ? 10 : 6) + rand(-0.2, 0.2), L = R * rand(0.6, 0.95); rkBolt(P.x, P.y, P.x + Math.cos(a) * L, P.y + Math.sin(a) * L, 0.35, MR_V); }
  if (big) { mrPow(P.x, P.y - 70, '¡BZZZT!', 1.6); game.flash = Math.max(game.flash || 0, 0.07); }
  game.shake = Math.max(game.shake, big ? 16 : 9); sfx('boom'); sfx('zap');
}

// ================================================================ rótulos de cómic
function mrPow(x, y, txt, s) { rfx({ k: 'mrpow', x, y, txt, s, life: 0.75, rot: rand(-0.25, 0.25) }); }
function mrDots() {   // trama de puntos de cómic (sprite pre-dibujado)
  return skSpr('mrdots', 128, (g, S) => { g.fillStyle = '#fff'; for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) { const d = Math.hypot(x - S / 2, y - S / 2) / (S / 2); if (d > 1) continue; g.beginPath(); g.arc(x, y, 2.6 * (1 - d * 0.75), 0, TAU); g.fill(); } });
}
function mrBurstPath(g, R, n, s) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? R * (0.55 + 0.15 * skHash(i, s)) : R; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); } g.closePath(); }

// ================================================================ tick, capas y partículas
function mrTick(dt) {
  if (P.mrCam > 0) { P.mrCam -= dt; if (P.mrCam <= 0 || !(P.stealth > 0)) { mrGlitch(P.x, P.y, 0.3); P.mrCam = 0; } }
  if (P.mrPT > 0) P.mrPT -= dt;
  if (P.mrUT > 0) {
    P.mrUT -= dt; const el = 1.5 - P.mrUT;
    if (el < 0.7) { if (Math.random() < dt * 20) { const a = Math.random() * TAU, L = rand(90, 200); rkBolt(P.x + Math.cos(a) * L, P.y + Math.sin(a) * L, P.x, P.y, 0.12, MR_V); } }
    else if (!P._mrBoom) { P._mrBoom = 1; mrBlast(430, 90 * P.wDmg, 3, true); }
    else if (P.evoUlt && P._mrBoom === 1 && el > 1.25) { P._mrBoom = 2; mrBlast(300, 45 * P.wDmg, 1.5, false); }
    if (P.mrUT <= 0) P.mrUT = 0;
  }
}
function mrGround(Q, cx, cy) {   // flotando en la ulti: su sombra se separa
  if (!(Q.mrUT > 0)) return; const el = 1.5 - Q.mrUT, h = Math.min(1, el / 0.6) * (Q.mrUT < 0.3 ? Q.mrUT / 0.3 : 1);
  const g = ctx; g.save(); g.globalAlpha = 0.35 * h; g.fillStyle = '#020617'; g.beginPath(); g.ellipse(Q.x - cx + 10 * h, Q.y - cy + 14 * h, Q.r * (1 - 0.25 * h), Q.r * 0.75, 0, 0, TAU); g.fill(); g.restore();
}
function mrAir(Q, cx, cy) {
  const x = Q.x - cx, y = Q.y - cy, g = ctx, t = game.t;
  if (Q.mrCam > 0) {   // camuflado: solo se adivina el contorno, con el desfase rojo/cian que parpadea
    const fr = Math.floor(t * 14), j = (skHash(fr, 3) - 0.5) * 5;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.4;
    g.globalAlpha = 0.5; g.strokeStyle = `rgb(${MR_R})`; g.beginPath(); g.arc(x - 2.5 + j, y, Q.r + 1, 0, TAU); g.stroke();
    g.strokeStyle = `rgb(${MR_C})`; g.beginPath(); g.arc(x + 2.5 - j, y, Q.r + 1, 0, TAU); g.stroke();
    if (skHash(fr, 7) < 0.35) { g.globalAlpha = 0.4; g.fillStyle = `rgb(${MR_C})`; const yy = y - Q.r + skHash(fr, 9) * Q.r * 2; g.fillRect(x - Q.r - 4, yy, Q.r * 2 + 8, 2); }
    g.restore();
  }
  if (Q.mrPT > 0) {   // el puño cargado de veneno
    const a = Q._mrA !== undefined ? Q._mrA : Q.angle, fx = x + Math.cos(a) * 20 + Math.cos(a + Math.PI / 2) * Q.r * 0.6, fy = y + Math.sin(a) * 20 + Math.sin(a + Math.PI / 2) * Q.r * 0.6, k = Math.min(1, Q.mrPT / 0.1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.drawImage(rkGlowSpr(MR_V), fx - 22, fy - 22, 44, 44);
    g.strokeStyle = `rgb(${MR_V})`; g.lineWidth = 1.2; for (let m = 0; m < 3; m++) { g.beginPath(); g.moveTo(fx, fy); for (let s = 1; s <= 3; s++) { const aa = m * 2.1 + Math.floor(t * 30) * 0.7 + s; g.lineTo(fx + Math.cos(aa) * s * 5, fy + Math.sin(aa) * s * 5); } g.stroke(); }
    g.restore();
  }
  if (Q.mrUT > 0) {   // carga de la ulti: esfera eléctrica que crece, arcos y el desfase de color sobre Miles
    const el = 1.5 - Q.mrUT, ch = Math.min(1, el / 0.7);
    g.save(); g.globalCompositeOperation = 'lighter';
    if (el < 0.75) {
      const R = 20 + ch * 26; g.globalAlpha = 0.5 + 0.4 * ch; g.drawImage(rkGlowSpr(MR_V), x - R * 1.6, y - R * 1.6, R * 3.2, R * 3.2);
      g.strokeStyle = `rgb(${MR_V})`; g.lineWidth = 1.5; g.globalAlpha = 0.9;
      for (let m = 0; m < 5; m++) { g.beginPath(); const a0 = m * 1.26 + Math.floor(t * 24) * 0.9; for (let s = 0; s <= 4; s++) { const aa = a0 + s * 0.35, rr = R * (0.7 + 0.35 * skHash(m * 9 + s, Math.floor(t * 24))); s ? g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : g.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.stroke(); }
    }
    const off = 3 + 3 * ch; g.globalAlpha = 0.8; g.lineWidth = 2; g.strokeStyle = `rgb(${MR_R})`; g.beginPath(); g.arc(x - off, y, Q.r + 1, 0, TAU); g.stroke(); g.strokeStyle = `rgb(${MR_C})`; g.beginPath(); g.arc(x + off, y, Q.r + 1, 0, TAU); g.stroke();
    g.restore();
  }
}
aiReg('mr', {
  air(o, f, x, y, g) {
    if (o.k === 'mrflick') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(MR_W), x - 8, y - 8, 16, 16); }
    else if (o.k === 'mrsplat') {   // la telaraña que se queda pegada al mob
      g.globalAlpha = (1 - f) * 0.9; g.strokeStyle = '#f1f5f9'; g.lineWidth = 1.1; const r = o.r * (0.8 + 0.3 * Math.min(1, f * 6));
      g.save(); g.translate(x, y); g.rotate(o.a);
      for (let k = 0; k < 7; k++) { const aa = k * TAU / 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); g.stroke(); }
      for (const rr of [0.45, 0.85]) { g.beginPath(); for (let k = 0; k <= 7; k++) { const aa = k * TAU / 7; k ? g.lineTo(Math.cos(aa) * r * rr, Math.sin(aa) * r * rr) : g.moveTo(Math.cos(aa) * r * rr, Math.sin(aa) * r * rr); } g.stroke(); }
      g.restore();
    } else if (o.k === 'mrcharge') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(MR_V), x - 30, y - 30, 60, 60); }
    else if (o.k === 'mrghost') {   // siluetas del impulso, en rojo y cian como un fotograma desfasado
      g.globalCompositeOperation = 'lighter'; const k = (1 - f) * 0.5;
      g.globalAlpha = k; g.fillStyle = `rgb(${o.i % 2 ? MR_R : MR_C})`; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill();
      g.globalAlpha = k * 0.8; g.fillStyle = '#0a0a0a'; g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill();
    } else if (o.k === 'mrshock') {   // descarga: anillo dentado con trama de puntos
      const R = o.R * (0.4 + 0.6 * Math.min(1, f * 3)); g.save(); g.translate(x, y);
      g.globalAlpha = (1 - f) * 0.55; g.drawImage(mrDots(), -R, -R * 0.8, R * 2, R * 1.6);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${MR_V})`; g.lineWidth = 3; mrBurstPath(g, R, 12, 3); g.stroke(); g.restore();
    } else if (o.k === 'mrglitch') {   // fallo de imagen: franjas horizontales desplazadas en rojo y cian
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) { const h = skHash(i, o.s + Math.floor(o.t * 30)), yy = y - 26 + i * 9 + h * 4, w = 30 + 30 * h, dx = (h - 0.5) * 24; g.globalAlpha = (1 - f) * 0.65; g.fillStyle = `rgb(${i % 2 ? MR_R : MR_C})`; g.fillRect(x - w / 2 + dx, yy, w, 3 + 3 * h); }
    } else if (o.k === 'mrpow') {   // rótulo de cómic: estallido amarillo con borde rojo y trama de puntos
      const pop = f < 0.12 ? f / 0.12 * 1.2 : f < 0.2 ? 1.2 - (f - 0.12) / 0.08 * 0.2 : 1, k = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, s = o.s * pop;
      g.save(); g.translate(x, y - f * 14); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = k;
      mrBurstPath(g, 34, 10, 1); g.fillStyle = '#facc15'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#b91c1c'; g.stroke();
      g.globalAlpha = k * 0.35; g.globalCompositeOperation = 'multiply'; g.drawImage(mrDots(), -30, -24, 60, 48); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k;
      g.font = '900 15px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#111'; g.strokeText(o.txt, 0, 1); g.fillStyle = '#fff'; g.fillText(o.txt, 0, 1);
      g.restore();
    } else if (o.k === 'mrblast') {   // la gran descarga: aro dentado que se expande, trama de puntos, desfase rojo/cian y rayos
      const u = Math.min(1, f * 2.2), R = o.R * (1 - Math.pow(1 - u, 3)), k = 1 - f;
      g.save(); g.translate(x, y);
      g.globalAlpha = k * 0.4; g.drawImage(mrDots(), -R, -R, R * 2, R * 2);
      g.globalCompositeOperation = 'lighter';
      for (const [dx, col] of [[-5, MR_R], [5, MR_C]]) { g.globalAlpha = k * 0.55; g.strokeStyle = `rgb(${col})`; g.lineWidth = 5; g.save(); g.translate(dx, 0); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.restore(); }
      g.globalAlpha = k; g.strokeStyle = `rgb(${MR_V})`; g.lineWidth = 4; g.save(); g.scale(1, 1.25); mrBurstPath(g, R * 0.98, 18, o.s); g.restore(); g.stroke();
      g.globalAlpha = k * 0.9; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R * 0.96, 0, TAU); g.stroke();
      if (f < 0.2) { g.globalAlpha = (0.2 - f) * 2.5; g.drawImage(rkGlowSpr(MR_V), -R * 0.35, -R * 0.35, R * 0.7, R * 0.7); }
      g.restore();
    }
  },
});

// ================================================================ registro
skBase('aracnido', 'Peter Parker', 'El Spider-Man de siempre: telarañas que frenan y balanceo con el clic derecho.');
skAdd('aracnido', {
  id: 'mrmiles', name: 'Miles Morales', anims: ['lunge', 'power', 'cast'],
  desc: 'Miles Morales: traje negro con la araña roja. Puñetazo veneno, Camuflaje y la Megaexplosión veneno.',
  c: { name: 'Miles Morales', weapon: 'Telarañas y veneno', hero: 'mrmiles', color: '#ef4444', body: '#161616',
    desc: 'El otro Spider-Man de Brooklyn. Lanza telarañas que frenan, carga los puños de electricidad bioeléctrica y se vuelve invisible.',
    ability: { name: 'Puñetazo veneno', cd: 6, desc: 'Te lanzas hacia donde apuntas y sueltas una descarga bioeléctrica que golpea y aturde a los de alrededor.' },
    ult: { name: 'Megaexplosión veneno', desc: 'Flotas cargando electricidad y estallas en un anillo enorme que daña y aturde a todos los mobs de alrededor.' } },
  shoot: mrShoot, ab: mrPunch, ult: mrUlt, tick: mrTick, ground: mrGround, air: mrAir,
  bar: () => P.mrCam > 0 ? [P.mrCam / (3 + (P.mrCamLong || 0)), '#a5f3fc', 'Camuflado · tu próxima telaraña hace el triple'] : [0, '#a5f3fc', 'Visible'],
  perks: [
    { id: 'mr_web', name: 'Lanzatelarañas rápido', max: 3, desc: '+15 % de cadencia.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'mr_punch', name: 'Veneno ampliado', max: 2, desc: 'La descarga del Puñetazo veneno llega un 25 % más lejos.', apply: () => { P.mrPunchR = (P.mrPunchR || 1) + 0.25; } },
    { id: 'mr_cam', name: 'Camuflaje largo', max: 2, desc: 'El Camuflaje dura 1 s más.', apply: () => { P.mrCamLong = (P.mrCamLong || 0) + 1; } },
    { id: 'mr_hp', name: 'Traje reforzado', max: 3, desc: '+15 de vida máxima.', apply: () => { P.maxHp += 15; heal(15); } } ],
  evo: { sec: ['Camuflaje', 10, 'Te vuelves invisible 3 s: los mobs te pierden y tu próxima telaraña hace el triple de daño.', () => mrCamo()],
    ab: ['Veneno en cadena', 'El Puñetazo veneno hace un 20 % más y la descarga salta a 5 mobs más.', () => {}],
    ult: ['Doble descarga', 'Después de la Megaexplosión suelta una segunda descarga más pequeña.', () => {}] },
  leg: { id: 'leg', name: 'Spider-Verse', desc: '+20 % de daño, las telarañas atraviesan a 1 mob más y cada 5.ª lleva veneno que salta a 2 mobs.', apply: () => { P.wDmg += 0.2; P.mrLeg = true; } },
});
skHookEvo('aracnido');
