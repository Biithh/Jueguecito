'use strict';
// =============================================================== Paladín (Reinhardt): martillo cohete, escudo de barrera, Carga y Golpe sísmico
// Armadura pesada y fuego: el martillo deja una estela de metal caliente con chispas, la barrera es un muro de paneles
// hexagonales que se despliega desde el pecho, brilla donde recibe golpes, se agrieta y estalla en cristales; la Carga
// arrastra el suelo con fuego de los propulsores y el Golpe sísmico abre grietas de magma que corren hacia delante,
// levantan losas y tumban a los mobs. Técnicas de NOTAS-REY-HIELO.md. Solo visual: daño y tiempos no cambian.

const PL_GOLD = '251,191,36', PL_FIRE = '249,115,22', PL_BLUE = '125,211,252', PL_W = '255,255,255';

// ---------------------------------------------------------------- martillo (básico)
function plSwing(hits) {
  const a = P.angle, sw = P.swing || 1; rfx({ k: 'plswing', x: P.x, y: P.y, o: P, a, sw, life: 0.26, R: 105 * (P.reachMult || 1) });
  for (const e of hits) { const hx = e.x - Math.cos(a) * e.r * 0.6, hy = e.y - Math.sin(a) * e.r * 0.6; hkStar(hx, hy, 1.3, a); rkGlow(hx, hy, 60, 0.16, PL_GOLD); rkSparks(hx, hy, 6, 320, PL_GOLD, a + sw * 1.2, 0.8); hkRocks(e.x, e.y, 2, 140, a, 0.8); }
  if (hits.length) { game.shake = Math.max(game.shake, 6); rfx({ k: 'pldent', x: P.x + Math.cos(a) * 80, y: P.y + Math.sin(a) * 80, life: 0.1 }); }
}

// ---------------------------------------------------------------- barrera
function plBarrierState(Q) { return Q._plB || (Q._plB = { on: 0, t0: 0, hp: 0, hits: [], crack: 0 }); }
function drawPlBarrier(Q, cx, cy) {
  const st = plBarrierState(Q), on = Q.barrier > 0 && !Q.dead, max = 500 + (Q.barrierExtra || 0), frac = clamp((Q.barrierHp || 0) / max, 0, 1), x = Q.x - cx, y = Q.y - cy, a = Q.angle, g = ctx;
  if (on && !st.on) { st.on = 1; st.t0 = game.t; st.hp = Q.barrierHp; rkGlow(Q.x + Math.cos(a) * 60, Q.y + Math.sin(a) * 60, 80, 0.25, PL_BLUE); }
  if (!on && st.on) { st.on = 0; st.off = game.t; const broke = (Q.barrierHp || 0) <= 1;
    for (let i = 0; i < (broke ? 22 : 8); i++) { const b = a + rand(-1, 1), d = rand(55, 80); rfx({ k: 'plhex', x: Q.x + Math.cos(b) * d, y: Q.y + Math.sin(b) * d, z: 10, vz: rand(60, broke ? 260 : 80), g: 500, vx: Math.cos(b) * rand(40, broke ? 260 : 60), vy: Math.sin(b) * rand(40, broke ? 260 : 60), drag: 0.3, life: rand(0.5, 0.9), rot: Math.random() * TAU, vr: rand(-10, 10), s: rand(5, 9) }); }
    if (broke) { rkGlow(Q.x + Math.cos(a) * 66, Q.y + Math.sin(a) * 66, 130, 0.35, PL_BLUE); rkRing(Q.x, Q.y, 40, 120, 0.4, 5, PL_BLUE, 0); game.shake = Math.max(game.shake, 8); } }
  const open = on ? rkBack(Math.min(1, (game.t - st.t0) / 0.28)) : st.off ? 1 - Math.min(1, (game.t - st.off) / 0.18) : 0;
  if (open <= 0.01) return;
  if (on && Q.barrierHp < st.hp - 0.5) { st.hits.push({ t: game.t, b: rand(-0.7, 0.7) }); if (st.hits.length > 6) st.hits.shift(); rkSparks(Q.x + Math.cos(a) * 66, Q.y + Math.sin(a) * 66, 2, 160, PL_BLUE); }
  st.hp = Q.barrierHp;
  const half = 1.0 * open, R0 = 46, R1 = 84, col = frac > 0.35 ? PL_BLUE : '251,146,60';
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.22 + 0.06 * Math.sin(game.t * 5); g.fillStyle = `rgb(${col})`; g.beginPath(); g.arc(x, y, R1, a - half, a + half); g.arc(x, y, R0, a + half, a - half, true); g.closePath(); g.fill();   // cuerpo de energía
  g.strokeStyle = `rgb(${col})`; g.lineWidth = 1.4;   // panal de hexágonos (2 filas) con barrido de brillo
  for (let row = 0; row < 2; row++) { const rr = R0 + 11 + row * 18, n = 7 - row; for (let k = 0; k < n; k++) { const q = (k + (row ? 0.5 : 0)) / (n - 0.5 + (row ? 0 : 0)) - 0.5, b = a + q * 2 * half * 0.92; if (Math.abs(q) > 0.5) continue;
    const hx = x + Math.cos(b) * rr, hy = y + Math.sin(b) * rr, sweep = Math.max(0, 1 - Math.abs(((game.t * 0.9) % 1.6) - 0.8 - q) * 4);
    g.globalAlpha = 0.35 + sweep * 0.5; g.beginPath(); for (let s = 0; s < 6; s++) { const qa = b + s * Math.PI / 3; g.lineTo(hx + Math.cos(qa) * 9.5, hy + Math.sin(qa) * 9.5); } g.closePath(); g.stroke(); } }
  for (const h of st.hits) { const f = (game.t - h.t) / 0.35; if (f > 1) continue; const b = a + h.b * half, hx = x + Math.cos(b) * (R0 + 20), hy = y + Math.sin(b) * (R0 + 20); g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(col), hx - 26, hy - 26, 52, 52); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, 6 + f * 18, 0, TAU); g.stroke(); }   // destello donde golpean
  g.globalAlpha = 0.95; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R1, a - half, a + half); g.stroke(); g.strokeStyle = `rgb(${col})`; g.lineWidth = 6; g.globalAlpha = 0.5; g.stroke();
  g.globalAlpha = 0.6; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); for (const s of [-1, 1]) { g.moveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.lineTo(x + Math.cos(a + s * half * 0.9) * R0, y + Math.sin(a + s * half * 0.9) * R0); } g.stroke();   // haces desde el proyector del pecho
  g.restore();
  if (frac < 0.5) { g.save(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; const n = Math.ceil((0.5 - frac) * 14); for (let i = 0; i < n; i++) { const b = a + (srnd ? (srnd(7, i) - 0.5) : Math.sin(i * 3.1) * 0.5) * 2 * half * 0.9, r0 = R0 + 8 + (i % 3) * 10; g.beginPath(); g.moveTo(x + Math.cos(b) * r0, y + Math.sin(b) * r0); g.lineTo(x + Math.cos(b + 0.08) * (r0 + 12), y + Math.sin(b + 0.08) * (r0 + 12)); g.lineTo(x + Math.cos(b - 0.02) * (r0 + 22), y + Math.sin(b - 0.02) * (r0 + 22)); g.stroke(); } g.restore(); }   // grietas cuando le queda poco
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - 25, y + Q.r + 12, 50, 5); g.fillStyle = `rgb(${col})`; g.fillRect(x - 25, y + Q.r + 12, 50 * frac, 5);
}

// ---------------------------------------------------------------- Carga (C)
function plChargeTick(Q) {   // mientras carga: fuego de los propulsores, polvo y chispas de las botas
  if (!Q.dash || !Q.dash.charge || Q.c.id !== 'paladin') return;
  const a = Math.atan2(Q.dash.vy, Q.dash.vx), bx = Q.x - Math.cos(a) * Q.r * 1.2, by = Q.y - Math.sin(a) * Q.r * 1.2;
  if (!Q._plC) { Q._plC = 1; rkRing(Q.x, Q.y, 8, 70, 0.3, 5, PL_FIRE, 0); hkCrater(Q.x, Q.y, 40, 2); }
  for (const s of [-1, 1]) rfx({ k: 'plflame', x: bx - Math.sin(a) * s * 8, y: by + Math.cos(a) * s * 8, vx: -Math.cos(a) * 260 + rand(-30, 30), vy: -Math.sin(a) * 260 + rand(-30, 30), drag: 0.05, life: rand(0.18, 0.3), s: rand(8, 12) });
  if (Math.random() < 0.5) hkDust(Q.x, Q.y, 1, 6, 30, 0.7);
  if (Math.random() < 0.6) rkSparks(Q.x + rand(-6, 6), Q.y + rand(-6, 6), 1, 200, PL_GOLD, a + Math.PI, 0.4);
  if (Math.random() < 0.3) kfx({ k: 'hkstep', x: Q.x, y: Q.y, life: 1.4, v: Math.floor(Math.random() * 4), rot: Math.random() * TAU });
}
function plChargeEnd(Q) { if (!Q._plC) return; Q._plC = 0; const x = Q.x + Math.cos(Q.angle) * 30, y = Q.y + Math.sin(Q.angle) * 30; hkCrater(x, y, 80, 3); hkStar(x, y, 2.2, Q.angle); rkRing(x, y, 10, 140, 0.4, 6, PL_GOLD, 0); hkRocks(x, y, 12, 260, undefined, 0, true); hkDust(x, y, 6, 20, 140); game.shake = Math.max(game.shake, 10); }

// ---------------------------------------------------------------- Golpe sísmico (ulti)
function plQuake(Q) {
  const a = Q.angle, x = Q.x + Math.cos(a) * 30, y = Q.y + Math.sin(a) * 30, R = 280 * (Q.reachMult || 1);
  rkGlow(x, y, 160, 0.3, PL_W); rkGlow(x, y, 260, 0.6, PL_FIRE); hkStar(x, y, 3.5, a); hkCrater(x, y, 90, 6);
  rkRing(x, y, 10, 120, 0.25, 8, PL_W, 0); rkRing(x, y, 20, R * 0.6, 0.5, 6, PL_GOLD, 0);
  const seed = Math.random() * 100; kfx({ k: 'plfissure', x, y, a, R, life: 6, seed });
  for (let i = 0; i < 7; i++) { const b = a + (i / 6 - 0.5) * 2.0; for (let j = 1; j <= 5; j++) { const d = j / 5 * R; later(d / 900, () => { const px = x + Math.cos(b) * d, py = y + Math.sin(b) * d; rfx({ k: 'plslab', x: px, y: py, a: b, life: 0.7, s: rand(10, 18) * (1.2 - j * 0.1) }); hkRocks(px, py, 2, 160, b, 0.6); if (j % 2) hkDust(px, py, 1, 6, 80, 1); rkGlow(px, py, 30, 0.2, PL_FIRE); }); } }   // losas que saltan conforme corre la grieta
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - Q.x, dy = e.y - Q.y, d = Math.hypot(dx, dy); if (d > R + e.r) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 1.15) continue; later(d / 900, () => { if (!e.dead) { rfx({ k: 'plknock', x: e.x, y: e.y, e, life: 2, a: Math.atan2(dy, dx) }); hkRocks(e.x, e.y, 3, 120); } }); }   // tumbados
  game.flash = Math.max(game.flash || 0, 0.25);
}

// ---------------------------------------------------------------- capas
function drawPaladinGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) {
    if (o.k !== 'plfissure') continue;
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy, grow = rkOut(Math.min(1, o.t / 0.35)), heat = Math.max(0, 1 - o.t / 3), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 7; i++) {   // grietas que corren hacia delante con ramas; dentro, magma que se enfría
      const pts = []; let b = o.a + (i / 6 - 0.5) * 2.0, px = x, py = y; const L = o.R * (0.75 + srnd(o.seed, i) * 0.3) * grow;
      for (let k = 0; k <= 10; k++) { pts.push([px, py]); b += (srnd(o.seed, i * 20 + k) - 0.5) * 0.28; px += Math.cos(b) * L / 10; py += Math.sin(b) * L / 10; }
      const seg = (w, col, ox) => { g.strokeStyle = col; for (let k = 0; k < pts.length - 1; k++) { g.lineWidth = Math.max(0.6, w * (1 - k / pts.length * 0.8)); g.beginPath(); g.moveTo(pts[k][0] + ox, pts[k][1] + ox); g.lineTo(pts[k + 1][0] + ox, pts[k + 1][1] + ox); g.stroke(); } };   // se estrecha al alejarse
      g.globalAlpha = al * 0.4; seg(2, 'rgba(255,235,200,.7)', 3);   // borde iluminado (relieve)
      g.globalAlpha = al * 0.9; seg(12 - (i % 3) * 2, '#0c0a09', 0);
      if (heat > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * heat; seg(6, `rgb(${PL_FIRE})`, 0); seg(2.2, '#fde68a', 0); g.globalCompositeOperation = 'source-over'; }
    }
    if (heat > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * heat * al; g.drawImage(rkGlowSpr(PL_FIRE), x - 70, y - 70, 140, 140); }
    g.restore();
  }
  for (const Q of players) if (Q.c.id === 'paladin' && !Q.dead) { plChargeTick(Q); if (!Q.dash && Q._plC) plChargeEnd(Q); }
}
function drawPaladinAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'paladin') drawPlBarrier(Q, cx, cy);
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 112 || o.k.charCodeAt(1) !== 108) continue;   // solo las 'pl…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'plswing') {   // estela del martillo: metal caliente con varias copias de la cabeza
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, p = rkOut(Math.min(1, f * 1.8)), a0 = o.a - o.sw * 1.3, a1 = a0 + o.sw * 2.6 * p, R = o.R * 0.82;
      g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
      for (const [w, al, c] of [[30, 0.18, PL_FIRE], [14, 0.4, PL_GOLD], [4, 0.9, PL_W]]) { g.globalAlpha = al * (1 - f); g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.arc(qx, qy, R, Math.min(a0, a1), Math.max(a0, a1)); g.stroke(); }
      g.globalCompositeOperation = 'source-over';
      for (let k = 3; k >= 1; k--) { const b = a1 - o.sw * k * 0.22, hx = qx + Math.cos(b) * R, hy = qy + Math.sin(b) * R; g.globalAlpha = (0.35 - k * 0.08) * (1 - f); g.save(); g.translate(hx, hy); g.rotate(b); hrect(-10, -13, 20, 26, '#9ca3af', '#374151', 1.5, 3); g.restore(); }   // copias de la cabeza del martillo
      g.restore();
    }
    else if (o.k === 'plflame') { const s = o.s * (1 - f * 0.5); if (efLengua(g, 'fuego', x, y, s * 2.6, Math.atan2(o.vy || -1, o.vx || 0), o.t + o.s, 1 - f, o.s % 1 > 0.5)) continue; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(f < 0.4 ? '253,224,71' : PL_FIRE), x - s, y - s, s * 2, s * 2); g.restore(); }
    else if (o.k === 'plhex') { const yy = y - o.z; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, (1 - f) * 2); g.translate(x, yy); g.rotate(o.rot); g.strokeStyle = `rgb(${PL_BLUE})`; g.lineWidth = 1.5; g.beginPath(); for (let s = 0; s < 6; s++) { const qa = s * Math.PI / 3; g.lineTo(Math.cos(qa) * o.s, Math.sin(qa) * o.s); } g.closePath(); g.stroke(); g.globalAlpha *= 0.35; g.fillStyle = `rgb(${PL_BLUE})`; g.fill(); g.restore(); }
    else if (o.k === 'plslab') {   // losa de suelo que salta y cae
      const h = Math.sin(f * Math.PI) * 26, s = o.s; g.globalAlpha = 0.35 * (1 - f); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 2, s, s * 0.5, 0, 0, TAU); g.fill();
      g.save(); g.globalAlpha = f > 0.8 ? (1 - f) * 5 : 1; g.translate(x, y - h); g.rotate(o.a + f * 1.5); hrect(-s, -s * 0.6, s * 2, s * 1.2, '#57534e', '#1c1917', 1.5, 2); hrect(-s * 0.8, -s * 0.5, s * 1.2, s * 0.35, '#78716c'); g.restore();
    }
    else if (o.k === 'plknock') {   // mob tumbado: sombra alargada, polvo y estrellas
      const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } const ex = e.x - cx, ey = e.y - cy, al = Math.min(1, (o.life - o.t) * 3);
      g.globalAlpha = 0.35 * al; g.fillStyle = '#000'; g.beginPath(); g.ellipse(ex + Math.cos(o.a) * 6, ey + Math.sin(o.a) * 6, e.r * 1.4, e.r * 0.7, o.a, 0, TAU); g.fill();
      for (let i = 0; i < 3; i++) { const b = o.t * 6 + i * TAU / 3; g.globalAlpha = al; g.fillStyle = '#fde047'; g.font = '900 11px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText('★', ex + Math.cos(b) * 12, ey - e.r - 6 + Math.sin(b) * 4); }
    }
  }
  g.globalAlpha = 1;
}
