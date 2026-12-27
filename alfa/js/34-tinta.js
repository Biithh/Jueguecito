'use strict';
// =============================================================== Tinta (Cuphead): disparos de dedo, cambiar disparo, parry y los 3 «Super Arts»
// Estética de dibujo animado de los años 30: tinta negra con contorno blanco, gotas que salpican, estrellitas,
// carta que gira al cambiar de arma, parry rosa y, en la ulti, película antigua (sepia, grano y rayas).
// Solo visual (motor RFX y marcas KFX).

const TN_PINK = '244,114,182', TN_GOLD = '250,204,21';
const tnHex = h => (h && h[0] === '#' && h.length === 7) ? rkHex(h) : '17,17,17';

// ---------------------------------------------------------------- 1) DISPAROS
function drawInkShot(b, x, y, a) {
  const g = ctx, col = b.color && b.color !== '#111111' ? b.color : '#0a0a0a', rgb = tnHex(col), r = (b.r || 5) * 1.5, T = efHoja('fx-tinta', col === '#0a0a0a' ? '#2a2836' : shade(col, 0.18), 512, 256);
  if (T) {   // gota modelada: contorno de plumilla (la misma silueta en negro, algo mayor), cuerpo lustroso y cola que se retuerce
    const N = efHoja('fx-tinta', '#0a0a0a', 512, 256), k = 128 * (Math.floor(game.t * 16 + (b._tnf || (b._tnf = 1 + Math.random() * 4))) & 3), s = r * 3.1; if (!b._tn) { b._tn = true; rkGlow(b.x, b.y, 18, 0.1, '255,255,255'); }
    g.globalAlpha = 0.5; g.drawImage(cdSoft(rgb), x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8); g.globalAlpha = 1; g.save(); g.translate(x, y); g.rotate(b.boomer ? (b.rot || 0) * 3 : a); g.drawImage(N, k, 128, 128, 128, -s * 1.32, -s * 1.16, s * 2.26, s * 2.32); g.drawImage(T, k, 128, 128, 128, -s * 1.2, -s, s * 2, s * 2); g.restore(); return;
  }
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
  const g = ctx, n = INK_SHOTS.length, x = Q.x - cx, y = Q.y - cy - 8, ab = 1 - (1 - Math.min(1, dt / 0.24)) ** 3, al = Math.min(1, (1 - dt) / 0.22), flip = Math.cos(Math.min(1, Math.max(0, dt - 0.08) / 0.34) * Math.PI * 2);
  const pon = (k, e) => {   // la mano entera se abre en abanico y la elegida sube, crece y da una vuelta
    const a = (k - (n - 1) / 2) * 0.36 * ab, d = 62 + (e ? 16 * ab : 0), w = e ? 34 : 24, h = w * 1.4, px = x + Math.sin(a) * d, py = y - Math.cos(a) * d, im = tnCarta(e && flip < 0 ? -1 : k);
    g.save(); g.globalAlpha = al * 0.4; g.drawImage(cdSoft('0,0,0'), px - w * 0.75 + 5, py - h * 0.62 + 9, w * 1.5, h * 1.25); g.translate(px, py); g.rotate(a); if (e) g.scale(Math.max(0.08, Math.abs(flip)), 1); g.globalAlpha = al * (e ? 1 : 0.82); g.drawImage(im, -w / 2, -h / 2, w, h);
    if (e) { const q = clamp((dt - 0.4) / 0.35, 0, 1); if (q > 0 && q < 1) { g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * al; g.rotate(0.5); g.drawImage(cdSoft('255,255,255'), -w * 1.5 + q * w * 3 - 7, -h, 14, h * 2); } }   // brillo que cruza el barniz
    g.restore();
  };
  for (let k = 0; k < n; k++) if (k !== Q.shotIdx) pon(k, false); pon(Q.shotIdx, true); g.globalAlpha = 1;
}
const tnCartas = new Map();
function tnCarta(k) {   // naipe de tinta de cada disparo (k -1: el dorso): papel envejecido, doble filete y el dibujo de lo que hace
  let c = tnCartas.get(k); if (c) return c; const W = 100, H = 140, s = INK_SHOTS[k]; c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); tnCartas.set(k, c);
  const caja = (m, r) => { g.beginPath(); if (g.roundRect) g.roundRect(m, m, W - m * 2, H - m * 2, r); else g.rect(m, m, W - m * 2, H - m * 2); };
  caja(2, 13); const f = g.createLinearGradient(0, 0, W, H); if (s) { f.addColorStop(0, '#fff8e2'); f.addColorStop(0.6, '#f4e2b8'); f.addColorStop(1, '#d9bd86'); } else { f.addColorStop(0, '#a3242c'); f.addColorStop(1, '#4c0c14'); } g.fillStyle = f; g.fill(); g.strokeStyle = '#1b120c'; g.lineWidth = 4; g.stroke();
  caja(10, 8); g.lineWidth = 2; g.strokeStyle = s ? s.color : '#e9c878'; g.stroke(); caja(14, 6); g.lineWidth = 1; g.strokeStyle = s ? 'rgba(60,36,16,.55)' : 'rgba(233,200,120,.6)'; g.stroke();
  g.translate(W / 2, H / 2); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 3.5; g.strokeStyle = '#1b120c';
  if (!s) { g.strokeStyle = '#e9c878'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(13, -20, 0, -36); g.quadraticCurveTo(-13, -20, 0, 0); g.stroke(); g.restore(); } return c; }
  const R = g.createRadialGradient(-9, -12, 2, 0, 0, 34); R.addColorStop(0, '#ffffff'); R.addColorStop(0.3, shade(s.color, 0.25)); R.addColorStop(1, shade(s.color, -0.35)); g.fillStyle = R;
  const gota = (x, y, r) => { g.beginPath(); g.moveTo(x, y - r * 1.7); g.bezierCurveTo(x + r * 0.5, y - r * 0.8, x + r, y - r * 0.4, x + r, y + r * 0.15); g.arc(x, y + r * 0.15, r, 0, Math.PI); g.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.5, y - r * 0.8, x, y - r * 1.7); g.fill(); g.stroke(); };
  if (k === 0) gota(0, 6, 20);
  else if (k === 1) for (const [x, y, r] of [[0, 22, 11], [-20, 4, 8], [20, 4, 8], [-9, -16, 7], [11, -18, 7]]) gota(x, y, r);
  else if (k === 2) { g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke(); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); g.beginPath(); g.moveTo(0, -31); g.lineTo(0, -18); g.stroke(); g.restore(); } gota(0, 4, 10); }
  else if (k === 3) { g.beginPath(); g.moveTo(-30, 22); g.quadraticCurveTo(-26, -28, 26, -28); g.quadraticCurveTo(32, -20, 24, -15); g.quadraticCurveTo(-10, -12, -16, 24); g.quadraticCurveTo(-24, 32, -30, 22); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(0, -42); g.lineTo(13, -12); g.lineTo(5, -14); g.lineTo(5, 38); g.lineTo(-5, 38); g.lineTo(-5, -14); g.lineTo(-13, -12); g.closePath(); g.fill(); g.stroke(); }
  return c;
}

// ---------------------------------------------------------------- 3) PARRY (rosa)
function tnRosa(g, Q, x, y, dt) {   // mientras el parry pega más fuerte: naipes rosas que dan vueltas a su alrededor volteándose, con su sombra
  const t = game.t, n = OPT.fx === 'bajo' ? 3 : 5, sale = rkBack(Math.min(1, dt / 0.35)), va = Math.min(1, (4 - dt) / 0.35), al = va * (dt > 3.1 ? 0.65 + 0.35 * Math.sin(t * 20) : 1);
  const cara = (n0, d) => efEstHoja(n0, 96, (q, H) => { q.lineJoin = 'round'; q.beginPath(); q.roundRect(-H * 0.56, -H * 0.82, H * 1.12, H * 1.64, H * 0.2); const G = q.createLinearGradient(-H, -H, H, H); G.addColorStop(0, '#ffc4e2'); G.addColorStop(0.5, '#ff6fb5'); G.addColorStop(1, '#d42c80'); q.fillStyle = G; q.fill(); q.strokeStyle = '#1a0d14'; q.lineWidth = H * 0.13; q.stroke(); q.strokeStyle = '#fff0f8'; q.lineWidth = H * 0.05; q.beginPath(); q.roundRect(-H * 0.42, -H * 0.68, H * 0.84, H * 1.36, H * 0.12); q.stroke(); q.fillStyle = '#fff6fb'; q.beginPath(); d(q, H); q.closePath(); q.fill(); });
  const A = cara('tnA', (q, H) => { q.moveTo(0, H * 0.4); q.bezierCurveTo(-H * 0.62, -H * 0.06, -H * 0.28, -H * 0.52, 0, -H * 0.16); q.bezierCurveTo(H * 0.28, -H * 0.52, H * 0.62, -H * 0.06, 0, H * 0.4); }), B = cara('tnB', (q, H) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](Math.sin(a) * H * 0.3, -Math.cos(a) * H * 0.46); } });
  g.save(); g.globalAlpha = 0.45 * al; const r = 50; g.drawImage(cdSoft('255,90,170'), x - r, y - r, r * 2, r * 2);
  for (let i = 0; i < n; i++) { const c = t * 2.6 + i * TAU / n, d = 43 * sale + 3 * Math.sin(t * 4 + i * 2), v = Math.cos(t * 5 + i * 1.3), X = x + Math.cos(c) * d, Y = y + Math.sin(c) * d, k = 13 * sale; g.globalAlpha = 0.4 * al; g.drawImage(cdSoft('0,0,0'), X - 11 + 3, Y - 9 + 6, 22, 20); g.globalAlpha = al; g.save(); g.translate(X, Y); g.rotate(c + Math.PI / 2 + 0.2 * Math.sin(t * 3 + i)); g.scale(Math.max(0.12, Math.abs(v)), 1); g.drawImage(v > 0 ? A : B, -k, -k, k * 2, k * 2); g.restore(); }
  g.restore(); g.globalAlpha = 1;
}
function tnParryFx(Q, cx, cy) {
  const st = Q._tn || (Q._tn = {}), dt = game.t - Q.tnParry; if (dt >= 0 && dt < 4 && Q.bDmg > 0) tnRosa(ctx, Q, Q.x - cx, Q.y - cy, dt); if (!(dt >= 0 && dt < 1)) return;
  if (st.parry !== Q.tnParry) { st.parry = Q.tnParry; rkGlow(Q.x, Q.y, 90, 0.25, TN_PINK); rkGlow(Q.x, Q.y, 40, 0.12, '255,255,255'); rkRing(Q.x, Q.y, 10, 90, 0.35, 8, TN_PINK, 0); for (let i = 0; i < 8; i++) rfx({ k: 'avstar', x: Q.x, y: Q.y, z: 10, vz: rand(140, 220), g: 500, vx: Math.cos(i / 8 * TAU) * 150, vy: Math.sin(i / 8 * TAU) * 150, drag: 0.4, life: 0.8, rot: 0, vr: 6, s: 6 }); game.shake = Math.max(game.shake, 4); }
  const g = ctx, x = Q.x - cx, y = Q.y - cy, k = 1 - dt;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * k; g.drawImage(rkGlowSpr(TN_PINK), x - 34, y - 34, 68, 68); g.globalCompositeOperation = 'source-over';
  g.globalAlpha = k; g.strokeStyle = `rgb(${TN_PINK})`; g.lineWidth = 3; efAlcance(g, x, y, Q.r + 10); g.globalAlpha = 1;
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
      efAura(g, x, y, Q.r + 12 + Math.sin(game.t * 12) * 2, `rgb(${TN_GOLD})`, 0.75 * f, game.t); g.globalAlpha = 1;
      if (Math.random() < 0.25) rfx({ k: 'avstar', x: Q.x + rand(-16, 16), y: Q.y + rand(-16, 16), z: 4, vz: 120, g: 0, vx: 0, vy: 0, drag: 1, life: 0.7, rot: 0, vr: 5, s: 4 });
    }
    if (S.k === 1 && Q.ghost) {   // fantasma: aureola, estela de tinta y destellos
      const gh = Q.ghost, gx = gh.x - cx, gy = gh.y - cy + Math.sin(game.t * 5) * 4;
      if (!artGet('fx-tinta')) { g.globalAlpha = 0.9; g.strokeStyle = `rgb(${TN_GOLD})`; g.lineWidth = 3; g.beginPath(); g.ellipse(gx, gy - 34, 14, 5, 0, 0, TAU); g.stroke(); }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr('224,231,255'), gx - 40, gy - 40, 80, 80); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (Math.random() < 0.5) rfx({ k: 'tndrop', x: gh.x + rand(-14, 14), y: gh.y + 20, z: 2, vz: 0, g: 0, vx: 0, vy: 20, drag: 1, life: 0.6, col: '#f5f5f4' });
    }
  } else {   // película antigua por encima: sepia suave, viñeta, grano y rayas (entra y sale)
    const fd = S.k === 0 ? dur : 2.5; if (dt > fd) return; const k = Math.min(1, dt / 0.3, (fd - dt) / 0.6) * 0.9;   // en el fantasma y la invencibilidad, solo al principio (para no apagar a los mobs 10 s)
    g.globalCompositeOperation = 'color'; g.globalAlpha = 0.75 * k; g.fillStyle = '#8a6a3c'; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.3 * k; g.fillStyle = '#f2d8a7'; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'source-over'; if (k > 0.3) efResalta(cx, cy, 0, 0, 0, '255,238,200', 0.7);   // película en sepia, pero los enemigos conservan su color
    const vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.7); vg.addColorStop(0, 'rgba(30,20,10,0)'); vg.addColorStop(1, `rgba(30,20,10,${0.55 * k})`); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
    const fr = Math.floor(game.t * 24); g.fillStyle = `rgba(20,14,8,${0.35 * k})`; for (let i = 0; i < 90; i++) { const px = srnd(fr, i) * VW, py = srnd(fr, i + 50) * VH, s2 = 1 + srnd(fr, i + 99) * 2; g.fillRect(px, py, s2, s2); }
    g.globalAlpha = 0.35 * k; g.fillStyle = '#1a120a'; for (let i = 0; i < 3; i++) { const lx = srnd(fr >> 2, i) * VW; g.fillRect(lx, 0, 1.6, VH); } g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- capas
function drawTintaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'tnsplat') { const f = o.t / o.life, x = o.x - cx, y = o.y - cy, r = o.r * 1.35 * rkOut(Math.min(1, o.t / 0.12)), W = efHoja('fx-mancha', o.col === '#0a0a0a' ? '#1b1923' : shade(o.col, -0.12), 384, 384); if (!W) continue; const q = Math.floor(o.seed * 7) % 4; g.save(); g.translate(x, y); g.rotate(o.seed * 5); g.globalAlpha = 0.85 * Math.min(1, (1 - f) * 2.2); g.drawImage(W, (q % 2) * 192, (q >> 1) * 192, 192, 192, -r, -r, r * 2, r * 2); g.restore(); }
  g.globalAlpha = 1;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'tinta') continue; tnSuperFx(Q, cx, cy, 0); if (Q.tnParry !== undefined) tnParryFx(Q, cx, cy); }
}
function drawTintaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) if (o.k === 'tndrop') { const f = o.t / o.life, x = o.x - cx, y = o.y - cy - (o.z || 0); g.globalAlpha = Math.min(1, (1 - f) * 3); g.save(); g.translate(x, y); g.rotate(Math.atan2((o.vy || 0) - (o.vz || 0), o.vx || 0.01) + Math.PI / 2 + Math.PI); efGoton(g, 0, 0, 4.4, o.col === '#0a0a0a' ? '#2a2836' : o.col); g.restore(); }
  g.globalAlpha = 1;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'tinta') continue; tnCardFx(Q, cx, cy); tnBeamBubbles(Q, cx, cy); }
}
function tnBeamBubbles(Q, cx, cy) {
  const S = Q.tnSuper, g = ctx; if (!S || S.k !== 0) return;
  if (Q.inkBeam) {   // chorro: salpicaduras en la punta (el caudal lo dibuja efTintero)
      const b = Q.inkBeam, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), ox = Q.x + ux * 16, oy = Q.y + uy * 16;
      if (Math.random() < 0.5) { const ex = ox + ux * L, ey = oy + uy * L; for (let i = 0; i < 2; i++) rfx({ k: 'tndrop', x: ex, y: ey, z: 6, vz: rand(100, 200), g: 600, vx: rand(-140, 140), vy: rand(-140, 140), drag: 0.3, life: 0.5, col: i ? '#0a0a0a' : '#f5f5f4' }); }
    }
}
function drawTintaFilm(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'tinta') tnSuperFx(Q, cx, cy, 1); }
