'use strict';
// =============================================================== Tinta (Cuphead): disparos de dedo, cambiar disparo, parry y los 3 «Super Arts»
// Estética de dibujo animado de los años 30: tinta negra con contorno blanco, gotas que salpican, estrellitas,
// carta que gira al cambiar de arma, parry rosa y, en la ulti, película antigua (sepia, grano y rayas).
// Solo visual (motor RFX y marcas KFX).

const TN_PINK = '244,114,182', TN_GOLD = '250,204,21';
const tnHex = h => (h && h[0] === '#' && h.length === 7) ? rkHex(h) : '17,17,17';

// ---------------------------------------------------------------- 1) DISPAROS
function drawInkShot(b, x, y, a) {
  const g = ctx, col = b.color && b.color !== '#111111' ? b.color : '#0a0a0a', rgb = tnHex(col), r = (b.r || 5) * 1.5;
  if (!b._tn) { b._tn = true; rkGlow(b.x, b.y, 18, 0.1, '255,255,255'); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(rgb), x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const sp = Math.hypot(b.vx, b.vy) || 1; for (let i = 3; i >= 1; i--) { g.globalAlpha = 0.18 * (4 - i); g.fillStyle = col; g.beginPath(); g.arc(x - b.vx / sp * i * 7, y - b.vy / sp * i * 7, r * (1 - i * 0.2), 0, TAU); g.fill(); } g.globalAlpha = 1;
  g.save(); g.translate(x, y); g.rotate(b.boomer ? (b.rot || 0) * 3 : a); g.fillStyle = col; g.strokeStyle = '#0a0a0a'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(r * 1.4, 0); g.quadraticCurveTo(0, -r * 1.15, -r * 1.6, 0); g.quadraticCurveTo(0, r * 1.15, r * 1.4, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(r * 0.2, -r * 0.35, r * 0.45, r * 0.22, 0, 0, TAU); g.fill(); g.restore();
}
function tnHit(b, e) {
  const col = b.color && b.color !== '#111111' ? b.color : '#0a0a0a', rgb = tnHex(col), a = Math.atan2(b.vy, b.vx);
  rkGlow(b.x, b.y, 30, 0.12, rgb); avStars(b.x, b.y, 1, 120);
  for (let i = 0; i < 5; i++) { const aa = a + Math.PI + rand(-1.2, 1.2), v = rand(70, 170); rfx({ k: 'tndrop', x: b.x, y: b.y, z: 6, vz: rand(60, 160), g: 600, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.3, life: rand(0.4, 0.6), col }); }
  kfx({ k: 'tnsplat', x: b.x + Math.cos(a) * 6, y: b.y + Math.sin(a) * 6, r: rand(12, 18), life: 1.8, col, seed: Math.random() * 9 });
}

// ---------------------------------------------------------------- 2) CAMBIAR DISPARO: carta que gira sobre la cabeza
function tnCardFx(Q, cx, cy) {
  const st = Q._tn || (Q._tn = {});
  if (st.idx === undefined) st.idx = Q.shotIdx;
  if (Q.shotIdx !== st.idx) { st.idx = Q.shotIdx; st.card = game.t; const s = INK_SHOTS[Q.shotIdx]; rkGlow(Q.x, Q.y - 40, 40, 0.25, tnHex(s.color)); avStars(Q.x, Q.y - 40, 4, 120); }
  const dt = game.t - (st.card || -9); if (dt > 1) return;
  const g = ctx, s = INK_SHOTS[Q.shotIdx], x = Q.x - cx, y = Q.y - cy - 52 - rkOut(Math.min(1, dt / 0.2)) * 10, flip = Math.cos(Math.min(1, dt / 0.3) * Math.PI * 2), al = Math.min(1, (1 - dt) / 0.25);
  g.save(); g.translate(x, y); g.scale((Math.abs(flip) * 0.9 + 0.1) * 1.5, 1.5); g.globalAlpha = al;
  g.fillStyle = flip > 0 ? '#fef3c7' : '#7f1d1d'; g.strokeStyle = '#0a0a0a'; g.lineWidth = 2; g.beginPath(); if (g.roundRect) g.roundRect(-12, -16, 24, 32, 4); else g.rect(-12, -16, 24, 32); g.fill(); g.stroke();
  if (flip > 0) { g.fillStyle = s.color; g.strokeStyle = '#0a0a0a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(0, -7, -8, 0); g.quadraticCurveTo(0, 7, 8, 0); g.fill(); g.stroke(); }
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 3) PARRY (rosa)
function tnParryFx(Q, cx, cy) {
  const st = Q._tn || (Q._tn = {}), dt = game.t - Q.tnParry; if (!(dt >= 0 && dt < 1)) return;
  if (st.parry !== Q.tnParry) { st.parry = Q.tnParry; rkGlow(Q.x, Q.y, 90, 0.25, TN_PINK); rkGlow(Q.x, Q.y, 40, 0.12, '255,255,255'); rkRing(Q.x, Q.y, 10, 90, 0.35, 8, TN_PINK, 0); for (let i = 0; i < 8; i++) rfx({ k: 'avstar', x: Q.x, y: Q.y, z: 10, vz: rand(140, 220), g: 500, vx: Math.cos(i / 8 * TAU) * 150, vy: Math.sin(i / 8 * TAU) * 150, drag: 0.4, life: 0.8, rot: 0, vr: 6, s: 6 }); game.shake = Math.max(game.shake, 4); }
  const g = ctx, x = Q.x - cx, y = Q.y - cy, k = 1 - dt;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * k; g.drawImage(rkGlowSpr(TN_PINK), x - 34, y - 34, 68, 68); g.globalCompositeOperation = 'source-over';
  g.globalAlpha = k; g.strokeStyle = `rgb(${TN_PINK})`; g.lineWidth = 3; g.setLineDash([6, 6]); g.lineDashOffset = -game.t * 40; g.beginPath(); g.arc(x, y, Q.r + 10, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 4) «SUPER ARTS» (ulti): película antigua + cada variante
function tnSuperFx(Q, cx, cy, lay) {
  const S = Q.tnSuper; if (!S) return; const dt = game.t - S.t, g = ctx, x = Q.x - cx, y = Q.y - cy;
  const dur = S.k === 0 ? 3.2 : 10.5; if (dt > dur) return;
  const st = Q._tn || (Q._tn = {});
  if (st.sup !== S.t) { st.sup = S.t; rkGlow(Q.x, Q.y, 140, 0.35, S.k === 2 ? TN_GOLD : '255,255,255'); rkRing(Q.x, Q.y, 20, 220, 0.5, 9, S.k === 2 ? TN_GOLD : '245,245,244', 6); avStars(Q.x, Q.y, 8, 200); game.shake = Math.max(game.shake, 6); }
  if (lay === 0) {
    if (S.k === 2 && Q.shield > 0) {   // invencibilidad: aura dorada que parpadea y estrellitas que suben
      const f = Math.sin(game.t * 30) > 0 ? 1 : 0.55; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * f; g.drawImage(rkGlowSpr(TN_GOLD), x - 44, y - 44, 88, 88); g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 0.9; g.strokeStyle = `rgb(${TN_GOLD})`; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, Q.r + 7 + Math.sin(game.t * 12) * 2, 0, TAU); g.stroke(); g.globalAlpha = 1;
      if (Math.random() < 0.25) rfx({ k: 'avstar', x: Q.x + rand(-16, 16), y: Q.y + rand(-16, 16), z: 4, vz: 120, g: 0, vx: 0, vy: 0, drag: 1, life: 0.7, rot: 0, vr: 5, s: 4 });
    }
    if (S.k === 1 && Q.ghost) {   // fantasma: aureola, estela de tinta y destellos
      const gh = Q.ghost, gx = gh.x - cx, gy = gh.y - cy + Math.sin(game.t * 5) * 4;
      g.globalAlpha = 0.9; g.strokeStyle = `rgb(${TN_GOLD})`; g.lineWidth = 3; g.beginPath(); g.ellipse(gx, gy - 34, 14, 5, 0, 0, TAU); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr('224,231,255'), gx - 40, gy - 40, 80, 80); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (Math.random() < 0.5) rfx({ k: 'tndrop', x: gh.x + rand(-14, 14), y: gh.y + 20, z: 2, vz: 0, g: 0, vx: 0, vy: 20, drag: 1, life: 0.6, col: '#f5f5f4' });
    }
  } else {   // película antigua por encima: sepia suave, viñeta, grano y rayas (entra y sale)
    const fd = S.k === 0 ? dur : 2.5; if (dt > fd) return; const k = Math.min(1, dt / 0.3, (fd - dt) / 0.6) * 0.9;   // en el fantasma y la invencibilidad, solo al principio (para no apagar a los mobs 10 s)
    g.globalCompositeOperation = 'color'; g.globalAlpha = 0.75 * k; g.fillStyle = '#8a6a3c'; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.3 * k; g.fillStyle = '#f2d8a7'; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'source-over';
    const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.7); vg.addColorStop(0, 'rgba(30,20,10,0)'); vg.addColorStop(1, `rgba(30,20,10,${0.55 * k})`); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
    const fr = Math.floor(game.t * 24); g.fillStyle = `rgba(20,14,8,${0.35 * k})`; for (let i = 0; i < 90; i++) { const px = srnd(fr, i) * VW, py = srnd(fr, i + 50) * VH, s2 = 1 + srnd(fr, i + 99) * 2; g.fillRect(px, py, s2, s2); }
    g.globalAlpha = 0.35 * k; g.fillStyle = '#1a120a'; for (let i = 0; i < 3; i++) { const lx = srnd(fr >> 2, i) * VW; g.fillRect(lx, 0, 1.6, VH); } g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- capas
function drawTintaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'tnsplat') { const f = o.t / o.life, x = o.x - cx, y = o.y - cy, r = o.r * rkOut(Math.min(1, o.t / 0.12)); g.globalAlpha = 0.7 * (1 - f); g.fillStyle = o.col; g.beginPath(); for (let i = 0; i <= 9; i++) { const a = i / 9 * TAU, rr = r * (0.65 + 0.35 * Math.abs(Math.sin(a * 2.5 + o.seed))); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); } g.closePath(); g.fill(); }
  g.globalAlpha = 1;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'tinta') continue; tnSuperFx(Q, cx, cy, 0); if (Q.tnParry !== undefined) tnParryFx(Q, cx, cy); }
}
function drawTintaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) if (o.k === 'tndrop') { const f = o.t / o.life; g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = o.col; g.strokeStyle = '#0a0a0a'; g.lineWidth = 1; g.beginPath(); g.arc(o.x - cx, o.y - cy - (o.z || 0), 2.6, 0, TAU); g.fill(); g.stroke(); }
  g.globalAlpha = 1;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'tinta') continue; tnCardFx(Q, cx, cy); tnBeamBubbles(Q, cx, cy); }
}
function tnBeamBubbles(Q, cx, cy) {
  const S = Q.tnSuper, g = ctx; if (!S || S.k !== 0) return;
  if (Q.inkBeam) {   // chorro: borde de burbujas que giran y salpicaduras en la punta
      const b = Q.inkBeam, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), ox = Q.x + ux * 16, oy = Q.y + uy * 16;
      for (let i = 0; i < 26; i++) { const d = (i * 37 + game.t * 600) % Math.min(L, 950), s = i % 2 ? 1 : -1, bx = ox + ux * d - uy * s * 22, by = oy + uy * d + ux * s * 22, r = 4 + (i % 3) * 2; g.fillStyle = '#f5f5f4'; g.strokeStyle = '#0a0a0a'; g.lineWidth = 1.5; g.beginPath(); g.arc(bx - cx, by - cy, r, 0, TAU); g.fill(); g.stroke(); }
      if (Math.random() < 0.5) { const ex = ox + ux * L, ey = oy + uy * L; for (let i = 0; i < 2; i++) rfx({ k: 'tndrop', x: ex, y: ey, z: 6, vz: rand(100, 200), g: 600, vx: rand(-140, 140), vy: rand(-140, 140), drag: 0.3, life: 0.5, col: i ? '#0a0a0a' : '#f5f5f4' }); }
    }
}
function drawTintaFilm(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'tinta') tnSuperFx(Q, cx, cy, 1); }
