'use strict';
// =============================================================== Broly (Dragon Ball Super: Broly): furia, embestida, rayo de la boca y súper saiyan legendario
// Estética: aura de ki verde que crece con la furia, golpes que agrietan el suelo, rocas que se levantan, rayos
// verdes y, en la ulti, el súper saiyan legendario: aura verde enorme con llamas, rayos y suelo que se rompe solo.
// Solo visual (motor RFX y marcas KFX).

const BL_G = '74,222,128', BL_L = '187,247,208', BL_GOLD = '250,204,21';
function blRage(Q) { return Math.min(1, (Q.rage || 0) / (Q.rageMax || 100)); }
function blAura(g, x, y, R, k, t, big) {   // aura de llama: lenguas verdes que suben (vista desde arriba: anillo que ondula hacia arriba)
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.35 * k; g.drawImage(rkGlowSpr(BL_G), x - R * 1.6, y - R * 1.6, R * 3.2, R * 3.2);
  const N = big ? 14 : 9;
  for (let i = 0; i < N; i++) { const a = i / N * TAU + Math.sin(t * 3 + i) * 0.2, h = (0.6 + 0.4 * Math.sin(t * 9 + i * 2.3)) * R * (big ? 1.1 : 0.8), bx = x + Math.cos(a) * R * 0.7, by = y + Math.sin(a) * R * 0.7; g.globalAlpha = 0.55 * k; g.drawImage(rkGlowSpr(i % 3 ? BL_G : BL_L), bx - R * 0.35, by - h - R * 0.1, R * 0.7, h + R * 0.2); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha: Broly de Dragon Ball Super (2018) visto desde arriba
// Sin las joyas doradas del Broly de Z: hombros enormes con volumen, collar de control con luces verdes, brazales oscuros, melena negra larga hacia atrás
// (verde amarillenta y erizada en el súper saiyan legendario) y ojos blancos sin pupila al transformarse.
function blLs(g) { return !!(g.o.pl && g.o.pl.lssj > 0); }
function blHair(r, col, line, len, t, wild, strand, V) {   // melena: puntas cortas delante, larguísimas detrás
  ctx.beginPath(); const n = 13, open = 0.75;
  for (let i = 0; i <= n * 2; i++) { const a = open + (TAU - 2 * open) * i / (n * 2), back = (1 - Math.cos(a)) / 2, w = wild ? Math.sin(t * 22 + i * 1.9) * r * 0.06 : 0;
    const rr = i % 2 ? r * (0.8 + back * 0.15) : r * (0.9 + len * (0.1 + back * back * 1.3)) + w; ctx.lineTo(-r * 0.08 + Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.lineJoin = 'round'; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 1.7; ctx.stroke();
  if (V) {   // cada mechón con dos caras (V = [luz x, luz y, claro, oscuro]) y otra corona de puntas más cortas encima
    const pt = (i, k, q) => { const a = open + (TAU - 2 * open) * i / (n * 2), back = (1 - Math.cos(a)) / 2, w = wild ? Math.sin(t * 22 + i * 1.9) * r * 0.06 : 0, rr = (Math.abs(i % 2) === 1 ? r * (0.8 + back * 0.15) : r * (0.9 + len * (0.1 + back * back * 1.3)) + w) * k; return [-r * 0.08 + Math.cos(a) * rr, Math.sin(a) * rr]; };
    for (const [k, o] of [[0.97, 0], [0.66, 1]]) for (let i = 2 - o; i <= n * 2 - 2; i += 2) {
      const T = o ? [pt(i - 1, k), pt(i + 1, k)].reduce((A, B) => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]) : pt(i, k), a = open + (TAU - 2 * open) * i / (n * 2), L = pt(i - 1, k * (o ? 0.62 : 0.98)), R = pt(i + 1, k * (o ? 0.62 : 0.98)), B = [-r * 0.08 + Math.cos(a) * r * (o ? 0.12 : 0.42), Math.sin(a) * r * (o ? 0.12 : 0.42)], li = Math.sin(a) * V[0] - Math.cos(a) * V[1];
      if (o) { T[0] *= 1.12; T[1] *= 1.12; } hpoly([B, L, T], li > 0 ? V[2] : V[3]); hpoly([B, R, T], li > 0 ? V[3] : V[2]);
    }
    return;
  }
  if (strand) { ctx.strokeStyle = strand; ctx.lineWidth = 1.7; ctx.lineCap = 'round';   // mechones: líneas claras hacia las puntas de atrás
    for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * 0.32, L = r * (0.5 + len * (0.5 + 0.4 * Math.cos((i - 3) * 0.5))); ctx.beginPath(); ctx.moveTo(-r * 0.1 + Math.cos(a) * r * 0.15, Math.sin(a) * r * 0.15); ctx.quadraticCurveTo(-r * 0.1 + Math.cos(a + 0.2) * L * 0.6, Math.sin(a + 0.2) * L * 0.6, -r * 0.1 + Math.cos(a) * L, Math.sin(a) * L); ctx.stroke(); } }
}
function blHeroBack(g) {   // trapecios y espalda ancha (debajo de los hombros)
  const r = g.r; hell(-r * 0.4, 0, r * 0.8, r * 1.45, 0, '#b07a4c', '#5c3414', 1.2);
}
function blHeroWeapon(g) {
  const r = g.r, ls = blLs(g), t = g.t, p = g.o.swinging ? 9 : 0;
  for (const s of [-1, 1]) {   // deltoides enormes con brillo arriba a la izquierda y sombra abajo
    hell(r * 0.05, s * r * 1.12, r * 0.62, r * 0.55, 0, '#d39a68', '#5c3414', 1.3);
    hell(-r * 0.08, s * r * 1.12 - r * 0.18, r * 0.3, r * 0.2, 0, 'rgba(255,236,210,.5)');
    hell(r * 0.15, s * r * 1.12 + r * 0.22, r * 0.36, r * 0.16, 0, 'rgba(92,52,20,.35)');
    hhand(12 + (s > 0 ? p : 0), s * r * 0.95, '#d39a68', '#5c3414', 6.5); hrect(4 + (s > 0 ? p : 0), s * r * 0.95 - 4, 6, 8, '#374151', '#030712', 0.8, 1.5); hrect(5.5 + (s > 0 ? p : 0), s * r * 0.95 - 0.6, 3, 1.2, `rgb(${BL_G})`);   // puño y brazal oscuro con luz verde, como el collar
  }
  hcirc(0, 0, r * 1.02, '#1f2937', '#030712', 1.5);   // collar de control (se ve como un aro alrededor del cuello)
  const blink = 0.5 + 0.5 * Math.sin(t * 6);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; hcirc(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, 1.6, ls ? `rgba(${BL_L},.95)` : `rgba(${BL_G},${0.4 + blink * 0.5})`); }
  ctx.restore();
}
function blHeroTop(g) {
  const r = g.r, ls = blLs(g), rg = g.o.pl ? blRage(g.o.pl) : 0;
  if (ls) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(rkGlowSpr(BL_G), -r * 2.2, -r * 1.7, r * 3.6, r * 3.4); ctx.restore();
    const LZ = fqLuz(g); blHair(r, '#bef264', '#3b6109', 0.85, g.t, true, null, [LZ[0], LZ[1], '#ecfccb', '#94cf2a']);
  } else {
    const LZ = fqLuz(g); blHair(r, '#1a2030', '#020306', 0.55 + rg * 0.2, g.t, rg > 0.7, null, [LZ[0], LZ[1], '#3f4a63', '#141926']);
  }
}
function blHeroFace(g) {
  const r = g.r, ls = blLs(g), rg = g.o.pl ? blRage(g.o.pl) : 0;
  hell(r * 0.55, 0, r * 0.32, r * 0.5, 0, '#d39a68');   // la cara asoma entre el pelo
  for (const s of [-1, 1]) {
    ctx.strokeStyle = '#1c0f05'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.52, s * r * 0.1); ctx.lineTo(r * 0.68, s * r * 0.42); ctx.stroke();   // cejas fruncidas
    if (ls) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(r * 0.66, s * r * 0.26, 3.2, `rgba(${BL_L},.7)`); ctx.restore(); hell(r * 0.66, s * r * 0.26, 1.6, 2.4, 0, '#fff'); }
    else hcirc(r * 0.66, s * r * 0.26, 1.7, rg > 0.7 ? '#dc2626' : '#111');
  }
}

// ---------------------------------------------------------------- aura del legendario: llamas que se levantan, núcleo blanco y rayos
function blFlames(g, x, y, R, k, t) {
  g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.45 * k; g.drawImage(rkGlowSpr(BL_G), -R * 1.9, -R * 1.9, R * 3.8, R * 3.8);
  const N = OPT.fx === 'bajo' ? 7 : 12;
  for (let L = 0; L < 2; L++) for (let i = 0; i < N; i++) {   // lenguas de fuego: hacia fuera y hacia arriba (vista cenital con un poco de altura)
    const a = (i + L * 0.5) / N * TAU + Math.sin(t * 2 + i) * 0.15, ph = t * (7 + L * 3) + i * 2.7, h = R * (L ? 0.55 : 0.95) * (0.7 + 0.3 * Math.sin(ph)), w = R * (L ? 0.16 : 0.24);
    const bx = Math.cos(a) * R * (L ? 0.55 : 0.75), by = Math.sin(a) * R * (L ? 0.55 : 0.75), tx = bx + Math.cos(a) * h * 0.6, ty = by + Math.sin(a) * h * 0.6 - h * 0.7;
    if (OPT.fx !== 'bajo') { const da = Math.atan2(ty - by, tx - bx); g.globalCompositeOperation = 'source-over'; const ok = efLengua(g, 'broly', bx, by, h * (L ? 1.7 : 1.9), da, t * 1.1 + i * 0.37 + L, (L ? 0.8 : 0.62) * k, i % 2); g.globalCompositeOperation = 'lighter'; if (ok) continue; }
    g.globalAlpha = (L ? 0.55 : 0.4) * k; g.fillStyle = L ? `rgb(${BL_L})` : `rgb(${BL_G})`;
    g.beginPath(); g.moveTo(bx - Math.sin(a) * w, by + Math.cos(a) * w); g.quadraticCurveTo(bx + Math.cos(a) * h * 0.2, by + Math.sin(a) * h * 0.2 - h * 0.2, tx, ty); g.quadraticCurveTo(bx + Math.cos(a) * h * 0.2, by + Math.sin(a) * h * 0.2 - h * 0.2, bx + Math.sin(a) * w, by - Math.cos(a) * w); g.closePath(); g.fill();
  }
  g.globalAlpha = 0.5 * k; g.drawImage(rkGlowSpr('255,255,255'), -R * 0.8, -R * 0.8, R * 1.6, R * 1.6);
  g.restore();
}

// ---------------------------------------------------------------- Eraser Cannon (bolas verdes de la ulti)
function blEraserDraw(b, x, y, a) {
  const g = ctx, R = b.r, t = game.t;
  g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  for (let k = 1; k <= 4; k++) { g.globalAlpha = 0.28 - k * 0.05; g.drawImage(rkGlowSpr(BL_G), -Math.cos(a) * k * R * 0.8 - R * 1.4, -Math.sin(a) * k * R * 0.8 - R * 1.4, R * 2.8, R * 2.8); }   // estela
  g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(BL_G), -R * 2.4, -R * 2.4, R * 4.8, R * 4.8);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = '#15803d'; g.beginPath(); g.arc(0, 0, R * 1.05, 0, TAU); g.fill();
  g.fillStyle = '#4ade80'; g.beginPath(); g.arc(0, 0, R * 0.9, 0, TAU); g.fill();
  g.fillStyle = '#d9f99d'; g.beginPath(); g.arc(R * 0.1, -R * 0.1, R * 0.55, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(R * 0.18, -R * 0.18, R * 0.28, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(236,252,203,.9)'; g.lineWidth = 1.5;   // chispazos alrededor de la bola
  for (let i = 0; i < 3; i++) { const a0 = t * 9 + i * 2.1; g.beginPath(); for (let j = 0; j <= 4; j++) { const aa = a0 + j * 0.35, rr = R * (1.1 + ((i * 7 + j * 3 + Math.floor(t * 20)) % 5) * 0.08); g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.stroke(); }
  g.restore();
}
function blEraserBoom(x, y, r) {   // explosión de la bola: cúpula verde, onda, grietas y rocas
  rkGlow(x, y, r * 1.2, 0.35, BL_G); rkGlow(x, y, r * 0.5, 0.2, '255,255,255'); rkRing(x, y, 10, r * 1.1, 0.45, 8, BL_L, 6);
  kjCracks(x, y, 8, r * 0.8, 7, 1.2, BL_G); for (let i = 0; i < 4; i++) rkChunk(x, y, Math.random() * TAU, rand(140, 260), '#57534e');
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; kjDust(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, rand(20, 30), rand(0.6, 0.9), Math.cos(a) * 120, Math.sin(a) * 120); }
}

// ---------------------------------------------------------------- puñetazos: el suelo se agrieta, más cuanto más furioso
function blPunchFx(s) {
  if (s._bl) return; s._bl = true; const own = s.o || P, r = own ? blRage(own) : 0, R = s.range + 14; let hit = false;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    hit = true; rkGlow(e.x, e.y, 40 + r * 30, 0.15, BL_G); rkRing(e.x, e.y, e.r * 0.5, e.r + 24 + r * 20, 0.25, 5, BL_L, 0); rkSparks(e.x, e.y, 4 + Math.round(r * 4), 300, BL_G, s.ang, 0.8); rkChunk(e.x, e.y, s.ang + rand(-0.6, 0.6), 200, '#57534e');
  }
  if (hit) { const fx = s.x + Math.cos(s.ang) * s.range * 0.7, fy = s.y + Math.sin(s.ang) * s.range * 0.7; kjCracks(fx, fy, 8, 40 + r * 40, 6, 1, r > 0.5 ? BL_G : undefined); game.shake = Math.max(game.shake, 3 + r * 4); }
}

// ---------------------------------------------------------------- embestida: cometa de ki y onda al final
function blChargeFx(Q, cx, cy) {
  const st = Q._bl || (Q._bl = {}), on = !!(Q.dash && Q.dash.charge);
  if (on) {
    const a = Math.atan2(Q.dash.vy, Q.dash.vx); if (!st.ch) { st.ch = true; rkGlow(Q.x, Q.y, 80, 0.25, BL_G); for (let i = 0; i < 6; i++) kjDust(Q.x, Q.y, 20, 0.6, -Math.cos(a + rand(-0.6, 0.6)) * 200, -Math.sin(a + rand(-0.6, 0.6)) * 200); }
    rfx({ k: 'blstreak', x: Q.x, y: Q.y, life: 0.3, a, r: Q.r });
    if (Math.random() < 0.5) kfx({ k: 'melt', x1: Q.x - Math.cos(a) * 20, y1: Q.y - Math.sin(a) * 20, x2: Q.x, y2: Q.y, w: 16, rgb: BL_G, life: 1 });
  } else if (st.ch) { st.ch = false; rkGlow(Q.x, Q.y, 120, 0.3, BL_G); rkRing(Q.x, Q.y, 10, 150, 0.4, 9, BL_L, 5); kjCracks(Q.x, Q.y, 14, 120, 10, 1.5, BL_G); for (let i = 0; i < 8; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(150, 280), '#57534e'); game.shake = Math.max(game.shake, 7); }
}

// ---------------------------------------------------------------- rayo de la boca (C)
function blBeamFx(Q, b, cx, cy, w, fade) {
  const e = b.eye || 14, ox = Q.x + Math.cos(b.ang) * e, oy = Q.y + Math.sin(b.ang) * e, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), t = game.t, g = ctx;
  const st = Q._blB && Q._blB.b === b ? Q._blB : (Q._blB = { b, last: 0 });
  g.globalCompositeOperation = 'lighter'; const ir = w * 2.4 + Math.sin(t * 35) * 6; g.globalAlpha = fade; g.drawImage(rkGlowSpr(BL_G), ox + ux * L - cx - ir, oy + uy * L - cy - ir, ir * 2, ir * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (t - st.last > 0.08) { st.last = t; const ex = ox + ux * L, ey = oy + uy * L; rkRing(ex, ey, 8, 70, 0.3, 5, BL_L, 0); for (let i = 0; i < 2; i++) rkChunk(ex, ey, Math.random() * TAU, rand(150, 260), '#57534e'); kjDust(ex, ey, 22, 0.7); kfx({ k: 'melt', x1: ox + ux * 30, y1: oy + uy * 30, x2: ex, y2: ey, w: w * 1.1, rgb: BL_G, life: 1.4 }); game.shake = Math.max(game.shake, 4); }
}

// ---------------------------------------------------------------- furia (pasiva) y súper saiyan legendario (ulti)
function blFuryFx(Q, cx, cy) {
  const st = Q._bl || (Q._bl = {}), g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, r = blRage(Q), on = Q.lssj > 0;
  if (on && !st.ss) {   // ¡transformación!: columna de luz, cráter, onda de polvo, rocas, rayos y el rugido
    st.ss = { t0: t, px: Q.x, py: Q.y, step: 0 };
    rfx({ k: 'blpillar', x: Q.x, y: Q.y, life: 1.3 }); for (let i = 0; i < 3; i++) later(0.05 + i * 0.26, () => rfx({ k: 'emlente', x: Q.x, y: Q.y, R: 330, life: 0.7, w: 54 })); rfx({ k: 'blscream', x: Q.x, y: Q.y - 70, life: 1.6, w: '¡GRAAAAAAH!' });
    rkGlow(Q.x, Q.y, 300, 0.6, BL_G); rkGlow(Q.x, Q.y, 140, 0.35, '255,255,255');
    for (let k = 0; k < 3; k++) rkRing(Q.x, Q.y, 20, 260 + k * 110, 0.6 + k * 0.15, 14 - k * 4, k === 1 ? BL_GOLD : k ? BL_G : BL_L, 10);
    kjCracks(Q.x, Q.y, 30, 260, 18, 4, BL_G); kfx({ k: 'crater', x: Q.x, y: Q.y, r: 110, life: 5 });
    for (let i = 0; i < 22; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(200, 460), i % 3 ? '#57534e' : '#a8a29e');
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; kjDust(Q.x + Math.cos(a) * 50, Q.y + Math.sin(a) * 50, rand(28, 42), rand(0.9, 1.4), Math.cos(a) * rand(260, 380), Math.sin(a) * rand(260, 380)); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rand(-0.2, 0.2); rkBolt(Q.x + Math.cos(a) * 20, Q.y + Math.sin(a) * 20, Q.x + Math.cos(a) * rand(140, 220), Q.y + Math.sin(a) * rand(140, 220), 0.45, i % 3 ? BL_L : BL_GOLD); }
    for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, d = rand(60, 160); rfx({ k: 'blrock', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, z: 0, vz: rand(60, 120), life: rand(1.4, 2.2), rot: Math.random() * TAU, vr: rand(-3, 3), s: rand(6, 12) }); }
    game.shake = Math.max(game.shake, 20); game.flash = Math.max(game.flash || 0, 0.25);
  }
  if (!on && st.ss) {   // vuelve a la normalidad: el aura se apaga en una nube de vapor
    st.ss = null; rkRing(Q.x, Q.y, Q.r, 110, 0.5, 6, BL_G, 4); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; kjDust(Q.x, Q.y, rand(20, 30), rand(0.7, 1), Math.cos(a) * 140, Math.sin(a) * 140); }
  }
  if (on) {
    const k = Math.min(1, (t - st.ss.t0) / 0.4) * Math.min(1, Q.lssj / 0.6);
    blFlames(g, x, y, Q.r * 2.3, k, t);
    const ss = st.ss, mv = Math.hypot(Q.x - ss.px, Q.y - ss.py); if (mv > 46) { ss.px = Q.x; ss.py = Q.y; ss.step++; kjCracks(Q.x, Q.y, 6, 46, 6, 1.6, BL_G); kjDust(Q.x, Q.y, 24, 0.6); if (ss.step % 2 === 0) game.shake = Math.max(game.shake, 3); }   // cada paso agrieta el suelo
    const pulse = Math.floor((t - ss.t0) / 1.6); if (pulse > (ss.pl || 0)) { ss.pl = pulse; rkRing(Q.x, Q.y, Q.r, 150, 0.55, 6, BL_G, 6); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; kjDust(Q.x, Q.y, rand(18, 26), rand(0.5, 0.8), Math.cos(a) * 200, Math.sin(a) * 200); } }   // pulso de poder
    if (Math.random() < 0.5) { const a = Math.random() * TAU, d = Q.r + rand(4, 26); rkBolt(Q.x + Math.cos(a) * d * 0.6, Q.y + Math.sin(a) * d * 0.6, Q.x + Math.cos(a + rand(-0.5, 0.5)) * (d + 24), Q.y + Math.sin(a + rand(-0.5, 0.5)) * (d + 24), 0.1, Math.random() < 0.3 ? BL_GOLD : BL_L); }
    if (Math.random() < 0.12) { const a = Math.random() * TAU, d = rand(50, 120); rfx({ k: 'blrock', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, z: 0, vz: rand(40, 90), life: rand(1, 1.6), rot: Math.random() * TAU, vr: rand(-3, 3), s: rand(4, 8) }); }   // rocas que se levantan solas
    if (Math.random() < 0.05) { kjCracks(Q.x + rand(-40, 40), Q.y + rand(-40, 40), 6, 60, 5, 1.2, BL_G); game.shake = Math.max(game.shake, 3); }
  } else if (r > 0.05) blAura(g, x, y, Q.r * (1.1 + r * 0.7), r * 0.8, t, false);   // la furia se ve como un aura que crece
}

// ---------------------------------------------------------------- capas
function drawBrolyGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'broly') { blFuryFx(Q, cx, cy); blChargeFx(Q, cx, cy); } }
function blGrito(g, o, x, y) {   // «¡GRAAAAAAH!»: entra enorme, tiembla y se desvanece. Lo pinta efTextos (150-efectos.js), por encima de rocas y llamas
  const f = o.t / o.life, s = f < 0.1 ? 2 - rkOut(f / 0.1) : 1 + f * 0.1, sh = (1 - f) * 4, n = Math.floor(o.t * 30);
  g.save(); g.translate(x + (srnd(n, 5011) - 0.5) * 2 * sh, y + (srnd(n, 5012) - 0.5) * 2 * sh); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - f) * 3);
  g.font = 'italic 900 30px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 10; g.strokeStyle = '#052e16'; g.strokeText(o.w, 0, 0); g.lineWidth = 4; g.strokeStyle = `rgb(${BL_G})`; g.strokeText(o.w, 0, 0); g.fillStyle = '#ecfccb'; g.fillText(o.w, 0, 0);
  g.restore();
}
function drawBrolyAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'blscream' && f < 0.8) { const m = g.getTransform(), k = m.a || 1, X = m.a * (o.x - cx) + m.e, Y = m.d * (o.y - cy) + m.f; TXC.push([X - 118 * k, Y - 22 * k, X + 118 * k, Y + 22 * k]); }   // las cifras le dejan el sitio
    if (o.k === 'blstreak') { g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr(BL_G), -o.r * 2.5, -o.r * 1.2, o.r * 3, o.r * 2.4); g.restore(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'blpillar') {   // columna de luz vista desde arriba: disco cegador con rayos que giran
      const x = o.x - cx, y = o.y - cy, al = f < 0.1 ? f / 0.1 : 1 - (f - 0.1) / 0.9, R = 90 + rkOut(Math.min(1, f * 2)) * 110;
      g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.75; g.drawImage(rkGlowSpr(BL_G), -R * 1.6, -R * 1.6, R * 3.2, R * 3.2); g.globalAlpha = al * 0.7; g.drawImage(rkGlowSpr('255,255,255'), -R * 0.4, -R * 0.4, R * 0.8, R * 0.8);
      efHaces(g, R * 2.3, 13, BL_L, BL_GOLD, al, f * 1.5);
      g.restore(); g.globalCompositeOperation = 'source-over';
    }
    else if (o.k === 'blrock') { const z = o.vz * o.t, x = o.x - cx, y = o.y - cy; g.globalAlpha = 0.3 * (1 - f); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, o.s, o.s * 0.4, 0, 0, TAU); g.fill(); { const q = o.s * 2.6; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * Math.min(1, (1 - f) * 3); g.drawImage(cdSoft(BL_G), x - q, y - z - q, q * 2, q * 2); g.restore(); } if (efPiedra(g, x, y - z, o.s * 1.2, o.s * 7, o.rot, Math.min(1, (1 - f) * 3))) continue; g.save(); g.translate(x, y - z); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#78716c'; g.strokeStyle = `rgb(${BL_G})`; g.lineWidth = 1; g.beginPath(); g.moveTo(o.s, 0); g.lineTo(0, -o.s * 0.8); g.lineTo(-o.s, -o.s * 0.2); g.lineTo(-o.s * 0.5, o.s * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  }
  g.globalAlpha = 1;
}
