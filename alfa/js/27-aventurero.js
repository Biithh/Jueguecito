'use strict';
// =============================================================== Aventurero (Finn): espadazo dorado, salto heroico, mochila y espada de hierba
// Estética de Hora de Aventuras: dorado brillante con estrellitas de dibujo animado, verde hierba con hojas y lianas.
// Solo visual (motor RFX de 24-rockera.js y lista KFX de 25-kaiju.js para la hierba del suelo).

const AV_GOLD = '253,224,71', AV_GOLD2 = '250,204,21', AV_GREEN = '74,222,128', AV_LEAF = ['#22c55e', '#4ade80', '#15803d', '#86efac'];

function avStar(g, x, y, r, rot) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function avLeafShape(g, s) { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.6, s, 0); g.quadraticCurveTo(0, s * 0.6, -s, 0); g.closePath(); }
function avLeaves(x, y, n, sp, a0, spread) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = sp * rand(0.5, 1.2); rfx({ k: 'avleaf', x, y, z: rand(4, 16), vz: rand(40, 140), g: 260, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.35, life: rand(0.7, 1.2), rot: Math.random() * TAU, vr: rand(-9, 9), col: AV_LEAF[i % 4], s: rand(3.5, 6) }); } }
function avStars(x, y, n, sp) { for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.3, 0.3), v = sp * rand(0.6, 1.1); rfx({ k: 'avstar', x, y, z: 8, vz: rand(120, 220), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.4, life: rand(0.6, 0.9), rot: Math.random() * TAU, vr: rand(-6, 6), s: rand(4, 7) }); } }

// ---------------------------------------------------------------- 1) ESPADAZO DORADO (capa extra bajo el dibujo normal del tajo)
function avTono(Q) { return Q && Q.demonSword ? '#ef3b3b' : Q && Q.grass > 0 ? '#3fd45c' : '#ffcf33'; }
function avOnda(b, x, y, a) {   // onda verde de la espada de hierba: luna de savia con briznas que nacen del filo, hojas que arrastra y un surco de hierba bajo ella
  if (!artGet('fx-halo')) return false; const g = ctx, t = game.t, r = b.r * 2.5, c = Math.cos(a), s = Math.sin(a), X = x - c * r * 0.55, Y = y - s * r * 0.55, low = OPT.fx === 'bajo';
  efLuna(g, X, Y, a, r, '#35c957', 1, 1); g.save(); g.translate(X, Y); g.rotate(a); g.lineJoin = 'round';
  for (let i = 0; i < (low ? 7 : 13); i++) { const u = i / (low ? 6 : 12) * 2 - 1, q = u * 1.08, m = 1 - Math.abs(u) * 0.55, L = r * (0.34 + 0.2 * srnd(i, 2701)) * m, w = 3.1 * m, k = 0.35 * Math.sin(t * 17 + i * 1.9) - u * 0.55, px = Math.cos(q) * r * 0.97, py = Math.sin(q) * r * 0.97; g.save(); g.translate(px, py); g.rotate(q + k); g.fillStyle = i % 3 ? '#2fae4a' : '#8df07a'; g.strokeStyle = '#0f4a22'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-2, -w); g.quadraticCurveTo(L * 0.55, -w * 0.9, L, w * 0.8); g.quadraticCurveTo(L * 0.4, w * 0.7, -2, w); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  if (!low) for (let i = 0; i < 6; i++) { const f = (t * (2.4 + srnd(i, 2702)) + srnd(i, 2703)) % 1; g.save(); g.translate(-r * (0.1 + 1.5 * f), (srnd(i, 2704) - 0.5) * r * 1.7 + Math.sin(t * 11 + i) * 4); g.rotate(t * 9 + i); g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = AV_LEAF[i % 4]; avLeafShape(g, 6); g.fill(); g.restore(); }
  g.restore(); return true;
}
function avSlashFx(s, x, y, f) {
  const g = ctx, own = s.o || P, grass = own && own.grass > 0, demon = own && own.demonSword, rgb = demon ? '239,68,68' : grass ? AV_GREEN : AV_GOLD;
  if (!s._av) {
    s._av = true; let n = 0;
    for (const e of enemies) {
      if (e.dead || n > 8) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r) ** 2) continue;
      let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue;
      n++; const a = Math.atan2(dy, dx); rkGlow(e.x, e.y, 40, 0.18, rgb); rkSparks(e.x, e.y, 4, 260, rgb, a, 0.7);
      if (grass) avLeaves(e.x, e.y, 3, 120, a, 0.8); else if (Math.random() < 0.5) avStars(e.x, e.y, 1, 90);
    }
    if (grass) avLeaves(s.x + Math.cos(s.ang) * s.range * 0.7, s.y + Math.sin(s.ang) * s.range * 0.7, 4, 140, s.ang, 0.8);
  }
  // media luna brillante que barre y se desvanece (más gruesa en el centro)
  const p = rkOut(Math.min(1, f * 2.4)), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2, fl = s.flip > 0, cur = fl ? a0 + (a1 - a0) * p : a1 - (a1 - a0) * p, from = fl ? a0 : a1;
  const R = s.range * 0.92, al = 1 - Math.max(0, (f - 0.35) / 0.65);
  g.globalCompositeOperation = 'lighter';
  if (f < 0.4) { const tx = x + Math.cos(cur) * R, ty = y + Math.sin(cur) * R, gl = 1 - f / 0.4; g.globalAlpha = gl; g.drawImage(rkGlowSpr(rgb), tx - 18, ty - 18, 36, 36); g.fillStyle = '#fff'; avStar(g, tx, ty, 6 * gl + 2, game.t * 8); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 2) SALTO HEROICO
function avJumpFx(Q, cx, cy) {
  const st = Q._av || (Q._av = {});
  if (Q.jump && !st.jump) {   // despegue
    st.jump = { sx: Q.x, sy: Q.y, t0: game.t }; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; kjDust(Q.x + Math.cos(a) * 10, Q.y + Math.sin(a) * 10, 18, 0.5, Math.cos(a) * 80, Math.sin(a) * 80); } rkRing(Q.x, Q.y, 8, 50, 0.3, 4, '255,255,255', 0);
  }
  if (!Q.jump && st.jump) {   // aterrizaje: grietas, onda dorada, polvo, piedras y estrellitas
    st.jump = null; const x = Q.x, y = Q.y;
    kjCracks(x, y, 14, 95, 8, 1.3, AV_GOLD); rkRing(x, y, 10, 120, 0.4, 9, AV_GOLD, 3); rkRing(x, y, 5, 70, 0.25, 4, '255,255,255', 0); rkGlow(x, y, 90, 0.25, AV_GOLD);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 24, 0.7, Math.cos(a) * 140, Math.sin(a) * 140); }
    for (let i = 0; i < 6; i++) rkChunk(x, y, Math.random() * TAU, rand(100, 200), '#78716c');
    avStars(x, y, 6, 150); game.shake = Math.max(game.shake, 6);
  }
  if (Q.jump) {   // en el aire: líneas de velocidad y estela de la espada levantada
    const j = Q.jump, p = 1 - j.t / j.total, g = ctx, a = Math.atan2(j.ty - j.sy, j.tx - j.sx);
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const off = (i - 1.5) * 7, bx = Q.x - cx - Math.cos(a) * (20 + i * 6) - Math.sin(a) * off, by = Q.y - cy - Math.sin(a) * (20 + i * 6) + Math.cos(a) * off - Math.sin(Math.PI * p) * 30; g.globalAlpha = 0.5 * Math.sin(Math.PI * p); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - Math.cos(a) * 26, by - Math.sin(a) * 26); g.stroke(); }
    g.globalAlpha = 0.6 * Math.sin(Math.PI * p); g.drawImage(rkGlowSpr(AV_GOLD), Q.x - cx - 26, Q.y - cy - 26 - Math.sin(Math.PI * p) * 30, 52, 52);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- 3) MOCHILA: tortitas con beicon y poción que caen sobre él
function avDrawItem(g, kind, s) {
  if (kind === 0) {   // tortitas con beicon
    for (let i = 2; i >= 0; i--) { g.fillStyle = '#b45309'; g.beginPath(); g.ellipse(0, i * -2.6 * s, 7 * s, 3.4 * s, 0, 0, TAU); g.fill(); g.fillStyle = '#f59e0b'; g.beginPath(); g.ellipse(0, i * -2.6 * s - 0.8 * s, 6.4 * s, 2.8 * s, 0, 0, TAU); g.fill(); }
    g.strokeStyle = '#dc2626'; g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(-5 * s, -7 * s); g.quadraticCurveTo(0, -10 * s, 5 * s, -7 * s); g.stroke(); g.strokeStyle = '#fecaca'; g.lineWidth = 0.8 * s; g.stroke();
  } else if (kind === 1) {   // poción
    g.fillStyle = '#e2e8f0'; g.fillRect(-1.6 * s, -9 * s, 3.2 * s, 3 * s); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(0, -1 * s, 5 * s, 0, TAU); g.fill(); g.strokeStyle = '#1f2937'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-1.8 * s, -2.6 * s, 1.4 * s, 0, TAU); g.fill();
  } else { g.fillStyle = '#ef4444'; g.beginPath(); g.arc(0, 0, 5 * s, 0, TAU); g.fill(); g.fillStyle = '#16a34a'; avLeafShape(g, 2.5 * s); g.fill(); }   // manzana
}
function avBagFx(Q, cx, cy) {
  const dt = game.t - Q.avBag; if (!(dt >= 0 && dt < 1.4)) return;
  const st = Q._av || (Q._av = {});
  if (st.bag !== Q.avBag) {   // se abre la mochila: los objetos salen disparados hacia arriba
    st.bag = Q.avBag; rkGlow(Q.x, Q.y, 60, 0.3, AV_GREEN);
    for (let i = 0; i < 3; i++) { const a = Q.angle + Math.PI + (i - 1) * 0.8; rfx({ k: 'avitem', x: Q.x + Math.cos(a) * 14, y: Q.y + Math.sin(a) * 14, z: 10, vz: rand(260, 320), g: 700, vx: -Math.cos(a) * 30, vy: -Math.sin(a) * 30, drag: 0.2, life: 1.0, rot: rand(-0.4, 0.4), vr: rand(-6, 6), item: i, s: 2.4, ox: Q }); }
  }
  const g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (dt > 0.6 && dt < 1.4) {   // curación: cruces verdes que suben y halo dorado de invencibilidad
    const k = Math.sin(Math.PI * (dt - 0.6) / 0.8);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * k; g.drawImage(rkGlowSpr(AV_GREEN), x - 50, y - 50, 100, 100); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 6; i++) { const ph = (dt * 1.4 + i / 6) % 1, a = i * 2.4, px = x + Math.cos(a) * 20, py = y + Math.sin(a) * 12 - ph * 40; g.globalAlpha = Math.sin(Math.PI * ph) * k; g.fillStyle = '#4ade80'; g.fillRect(px - 1.5, py - 5, 3, 10); g.fillRect(px - 5, py - 1.5, 10, 3); }
    g.globalAlpha = 0.8 * k; g.strokeStyle = `rgb(${AV_GOLD})`; g.lineWidth = 2.5; efCirc(g, x, y, Q.r + 10 + Math.sin(game.t * 12) * 2);
    g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- 4) ESPADA DE HIERBA (ulti)
function avGrassFx(Q, cx, cy) {
  const st = Q._av || (Q._av = {}), on = Q.grass > 0, g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (on && !st.grass) {   // al despertar la espada: lianas que salen del brazo y estallido de hojas
    st.grass = { t0: t, tuft: 0 }; avLeaves(Q.x, Q.y, 24, 220); rkRing(Q.x, Q.y, 10, 140, 0.5, 7, AV_GREEN, 5); rkGlow(Q.x, Q.y, 110, 0.35, AV_GREEN);
    game.shake = Math.max(game.shake, 4);
  }
  if (!on && st.grass) { avLeaves(Q.x, Q.y, 12, 120); st.grass = null; }
  if (!on) return;
  const k = Math.min(1, (t - st.grass.t0) / 0.3) * Math.min(1, Q.grass / 0.5);
  if (t - st.grass.t0 < 0.7) {   // 7 lianas que se estiran y vuelven
    const p = (t - st.grass.t0) / 0.7, ext = Math.sin(Math.PI * p) * 110; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; g.strokeStyle = i % 2 ? '#15803d' : '#22c55e'; g.lineWidth = 5 - p * 3; g.beginPath(); g.moveTo(x, y); for (let j = 1; j <= 8; j++) { const d = ext * j / 8, w = Math.sin(j * 1.3 + t * 10 + i) * 8 * (j / 8); g.lineTo(x + Math.cos(a) * d - Math.sin(a) * w, y + Math.sin(a) * d + Math.cos(a) * w); } g.stroke(); }
  }
  // aura de hojas que giran alrededor
  for (let i = 0; i < 7; i++) { const a = t * 2.2 + i * TAU / 7, r = 36 + 5 * Math.sin(t * 3 + i), lx = x + Math.cos(a) * r, ly = y + Math.sin(a) * r * 0.85 - 6; g.save(); g.translate(lx, ly); g.rotate(a + Math.PI / 2); g.globalAlpha = 0.9 * k; g.fillStyle = AV_LEAF[i % 4]; avLeafShape(g, 7.5); g.fill(); g.strokeStyle = '#14532d'; g.lineWidth = 1; g.stroke(); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 * k; g.drawImage(rkGlowSpr(AV_GREEN), x - 45, y - 45, 90, 90); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  // hierba que brota por donde pisa
  if (t - st.grass.tuft > 0.08) { st.grass.tuft = t; kfx({ k: 'avtuft', x: Q.x + rand(-12, 12), y: Q.y + rand(-12, 12), life: 2.6, s: rand(1.4, 1.9), seed: Math.random() * 9 }); }
}
function drawAvTufts(cx, cy) {
  const g = ctx;
  for (const o of KFX) {
    if (o.k !== 'avtuft') continue; const f = o.t / o.life, grow = rkBack(Math.min(1, o.t / 0.25)), wilt = 1 - Math.max(0, (f - 0.7) / 0.3), x = o.x - cx, y = o.y - cy;
    g.globalAlpha = wilt; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.35 + Math.sin(game.t * 3 + o.seed + i) * 0.08, L = (7 + (i % 3) * 3) * o.s * grow; g.strokeStyle = AV_LEAF[i % 4]; g.lineWidth = 3.2; g.beginPath(); g.moveTo(x + (i - 2) * 1.5, y); g.lineTo(x + (i - 2) * 1.5 + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawAventGround(cx, cy) {
  drawAvTufts(cx, cy);
  for (const Q of players) { if (Q.dead || Q.c.id !== 'aventurero') continue; avJumpFx(Q, cx, cy); if (Q.avBag !== undefined) avBagFx(Q, cx, cy); avGrassFx(Q, cx, cy); }
}
function drawAventAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k !== 'avleaf' && o.k !== 'avstar' && o.k !== 'avitem') continue;
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy - o.z, a = Math.min(1, (1 - f) * 4);
    if (o.k === 'avitem' && o.ox) { const Q = o.ox, p = Math.min(1, o.t / o.life); o.x += (Q.x - o.x) * p * 0.15; o.y += (Q.y - o.y) * p * 0.15; }
    g.globalAlpha = 0.25 * a; g.fillStyle = '#05030a'; g.beginPath(); g.ellipse(o.x - cx, o.y - cy, 4, 2, 0, 0, TAU); g.fill();
    g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = a;
    if (o.k === 'avleaf') { g.fillStyle = o.col; avLeafShape(g, o.s); g.fill(); g.strokeStyle = '#14532d'; g.lineWidth = 0.7; g.stroke(); }
    else if (o.k === 'avstar') { g.fillStyle = '#fde047'; avStar(g, 0, 0, o.s, 0); g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 1; g.stroke(); }
    else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * a; g.drawImage(rkGlowSpr('255,255,255'), -18, -18, 36, 36); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; avDrawItem(g, o.item, o.s); }
    g.restore();
  }
  g.globalAlpha = 1;
}
