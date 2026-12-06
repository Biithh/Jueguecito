'use strict';
// =============================================================== Vegeta: ráfagas de ki, Big Bang Attack, Galick Ho y Final Flash
// Estética: el príncipe de los saiyans. Aura de llamas vista desde arriba (lenguas de fuego que salen del cuerpo hacia fuera,
// con chispas eléctricas), ki dorado que sale alternando las manos, una esfera azul con electricidad que estalla en una
// cúpula de luz, el Galick Ho morado y el Final Flash dorado con el pelo en súper saiyan mientras carga y dispara.
// Lo persistente se dibuja desde lo sincronizado (balas, P.breath, marcas 'vgBoom'); las chispas sueltas (RFX) son adorno.

const VG_GOLD = '253,224,71', VG_BLUE = '96,165,250', VG_PURP = '192,132,252', VG_WHITE = '255,255,255';
const vgH = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };   // azar repetible

// ---------------------------------------------------------------- aura saiyan (vista desde arriba: lenguas hacia fuera)
function vgAura(g, x, y, r, rgb, k, seed) {
  if (k <= 0.01) return; const t = game.t, N = 12;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.45 * k; g.drawImage(rkGlowSpr(rgb), x - r * 3, y - r * 3, r * 6, r * 6);
  for (let layer = 0; layer < 2; layer++) {
    const L0 = layer ? 1.35 : 2.1, al = layer ? 0.6 : 0.55;
    g.fillStyle = layer ? 'rgba(255,255,240,1)' : `rgb(${rgb})`; g.globalAlpha = al * k; g.beginPath();
    for (let i = 0; i < N; i++) {
      const a = i * TAU / N + t * 0.6 + (seed || 0), fl = 0.75 + 0.35 * Math.sin(t * 17 + i * 2.3) + 0.15 * Math.sin(t * 31 + i * 5.1), L = r * (0.9 + (L0 - 0.9) * fl * (0.6 + 0.4 * k));
      const w = 0.24, bx0 = x + Math.cos(a - w) * r * 0.85, by0 = y + Math.sin(a - w) * r * 0.85, bx1 = x + Math.cos(a + w) * r * 0.85, by1 = y + Math.sin(a + w) * r * 0.85;
      const tx = x + Math.cos(a + 0.18) * L, ty = y + Math.sin(a + 0.18) * L;   // la punta se curva un poco (llama que gira)
      g.moveTo(bx0, by0); g.quadraticCurveTo(x + Math.cos(a - 0.05) * L * 0.75, y + Math.sin(a - 0.05) * L * 0.75, tx, ty); g.quadraticCurveTo(x + Math.cos(a + 0.3) * L * 0.6, y + Math.sin(a + 0.3) * L * 0.6, bx1, by1); g.closePath();
    }
    g.fill();
  }
  g.globalAlpha = 0.35 * k; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * (1.05 + 0.05 * Math.sin(t * 20)), 0, TAU); g.stroke();
  g.restore(); g.globalAlpha = 1;
}
function vgAuraSparks(Q, rgb, k, bolts) {   // chispas que suben y chispazos eléctricos (solo adorno)
  if (Math.random() < 0.5 * k) { const a = Math.random() * TAU, d = Q.r * rand(1, 1.8); rfx({ k: 'vgmote', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 50, drag: 0.3, life: rand(0.3, 0.6), rgb }); }
  if (bolts && Math.random() < 0.12 * k) { const a = Math.random() * TAU, a2 = a + rand(0.6, 1.4), r1 = Q.r * rand(1.1, 1.6), r2 = Q.r * rand(1.4, 2.2); rkBolt(Q.x + Math.cos(a) * r1, Q.y + Math.sin(a) * r1, Q.x + Math.cos(a2) * r2, Q.y + Math.sin(a2) * r2, 0.09, bolts); }
}

// ---------------------------------------------------------------- ráfagas de ki: bola dorada con cola de llama
function drawVgKi(b, x, y, a) {
  const g = ctx, r = b.r, c = Math.cos(a), s = Math.sin(a), t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 1; k <= 4; k++) { g.globalAlpha = 0.32 - k * 0.06; g.drawImage(rkGlowSpr(VG_GOLD), x - c * k * r * 1.3 - r * (2.4 - k * 0.3), y - s * k * r * 1.3 - r * (2.4 - k * 0.3), r * (4.8 - k * 0.6), r * (4.8 - k * 0.6)); }
  g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(VG_GOLD), x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  g.fillStyle = '#fef08a'; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, r * 1.05, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x + c * r * 0.2, y + s * r * 0.2, r * 0.6, 0, TAU); g.fill();
  g.strokeStyle = '#fffbeb'; g.lineWidth = 1.2; g.globalAlpha = 0.8; for (let k = 0; k < 2; k++) { const aa = t * 24 + k * Math.PI; g.beginPath(); g.arc(x, y, r * 1.5, aa, aa + 1.2); g.stroke(); }
  g.restore();
}
function vgKiHit(b, e) {
  const a = Math.atan2(b.vy, b.vx); rkGlow(b.x, b.y, 30, 0.14, VG_GOLD); rfx({ k: 'vgpop', x: b.x, y: b.y, life: 0.18, r: 16, rgb: VG_GOLD });
  for (let i = 0; i < 5; i++) { const aa = a + Math.PI + rand(-1.1, 1.1), v = rand(120, 280); rfx({ k: 'vgmote', x: b.x, y: b.y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.05, life: rand(0.15, 0.3), rgb: VG_GOLD }); }
  if (Math.random() < 0.4) rfx({ k: 'vgsmoke', x: b.x, y: b.y, vx: rand(-15, 15), vy: rand(-25, -5), drag: 0.4, life: 0.6, s: rand(6, 10) });
}
function vgMuzzle(Q) {   // cada disparo sale de una mano distinta (detectado con lastShotT, que llega también al invitado)
  if (Q._vgShot === Q.lastShotT) return; const first = Q._vgShot === undefined; Q._vgShot = Q.lastShotT; if (first || game.t - Q.lastShotT > 0.1) return;
  Q._vgHand = -(Q._vgHand || 1); const ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), sd = Q._vgHand * Q.r * 0.65, hx = Q.x + ca * 20 - sa * sd, hy = Q.y + sa * 20 + ca * sd;
  rfx({ k: 'vgpop', x: hx, y: hy, life: 0.1, r: 12, rgb: VG_GOLD }); rkGlow(hx, hy, 22, 0.08, VG_GOLD);
  rfx({ k: 'vgpalm', x: hx, y: hy, a: Q.angle, life: 0.12 });
}

// ---------------------------------------------------------------- Big Bang Attack: esfera azul con electricidad
function drawVgBigBang(b, x, y, a) {
  const g = ctx, r = b.r, t = game.t, blue = r > 25, c = Math.cos(a), s = Math.sin(a), rgb = VG_BLUE, sd = Math.floor(t * 24);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 1; k <= 5; k++) { g.globalAlpha = 0.28 - k * 0.045; const R = r * (2.2 - k * 0.22); g.drawImage(rkGlowSpr(rgb), x - c * k * r * 0.75 - R, y - s * k * r * 0.75 - R, R * 2, R * 2); }   // estela
  g.globalAlpha = 0.85; g.drawImage(rkGlowSpr(rgb), x - r * 3, y - r * 3, r * 6, r * 6);
  g.fillStyle = 'rgba(147,197,253,.4)'; g.globalAlpha = 1; g.beginPath(); for (let i = 0; i < 18; i++) { const aa = i * TAU / 18 + t * 3, rr = r * (1.25 + 0.22 * vgH(i, sd)); g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.closePath(); g.fill();   // corona que hierve
  g.fillStyle = '#bfdbfe'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.globalAlpha = 0.95; g.drawImage(rkGlowSpr(VG_WHITE), x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + c * r * 0.15, y + s * r * 0.15, r * 0.55, 0, TAU); g.fill();
  g.strokeStyle = '#e0f2fe'; g.lineWidth = 1.6; g.globalAlpha = 0.9; g.beginPath();   // chispazos alrededor de la esfera
  for (let k = 0; k < 3; k++) { const a0 = vgH(k, sd) * TAU, n = 5; for (let i = 0; i <= n; i++) { const aa = a0 + i * 0.28, rr = r * (1.05 + 0.5 * vgH(k * 7 + i, sd + 1)); i ? g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : g.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } }
  g.stroke(); g.restore();
  if (Math.random() < 0.5) rfx({ k: 'vgmote', x: b.x + rand(-r, r), y: b.y + rand(-r, r), vx: -b.vx * 0.15 + rand(-30, 30), vy: -b.vy * 0.15 + rand(-30, 30), drag: 0.2, life: rand(0.2, 0.4), rgb: blue ? '56,189,248' : VG_BLUE });
}
function vgBigBangCast(Q) {   // la palma se abre: destello azul y onda en la mano
  const ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), hx = Q.x + ca * 22, hy = Q.y + sa * 22;
  rkGlow(hx, hy, 60, 0.2, VG_BLUE); rkRing(hx, hy, 6, 46, 0.25, 3, '191,219,254');
  for (let i = 0; i < 8; i++) { const aa = Q.angle + rand(-0.9, 0.9), v = rand(150, 320); rfx({ k: 'vgmote', x: hx, y: hy, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.05, life: rand(0.15, 0.3), rgb: VG_BLUE }); }
  game.shake = Math.max(game.shake, 4);
}
function vgBigBangBoom(x, y, R, blue) {   // explosión (marca sincronizada + adornos en el anfitrión)
  markers.push({ x, y, t: 0, life: 1.4, r: R, color: '#93c5fd', vgBoom: true, blue: blue ? 1 : 0, seed: Math.floor(Math.random() * 1000) });
  const n = OPT.fx === 'bajo' ? 7 : 14;
  for (let i = 0; i < n; i++) { const a = i * TAU / n + rand(-0.2, 0.2); rkChunk(x + Math.cos(a) * R * 0.2, y + Math.sin(a) * R * 0.2, a, rand(180, 360), ['#57534e', '#78716c', '#44403c'][i % 3]); }
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU; kjDust(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7, rand(22, 36), rand(0.9, 1.4), Math.cos(a) * rand(60, 140), Math.sin(a) * rand(60, 140)); }
  game.shake = Math.max(game.shake, 12); game.flash = Math.max(game.flash || 0, 0.12);
}
function vgBoomGround(m, cx, cy) {   // cráter: suelo quemado con grietas brillantes que se apagan
  const g = ctx, f = m.t / m.life, x = m.x - cx, y = m.y - cy, R = m.r, al = f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4;
  g.save(); g.globalAlpha = 0.55 * al; g.fillStyle = '#0b0a10'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, rr = R * 0.5 * (0.85 + 0.3 * vgH(i, m.seed)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill();
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = m.blue ? '#38bdf8' : '#93c5fd'; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = vgH(i, m.seed + 3) * TAU, L = R * (0.4 + 0.45 * vgH(i, m.seed + 4)); g.globalAlpha = al * (1 - f) * 0.9; g.lineWidth = 3 * (1 - f) + 1; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.15, y + Math.sin(a) * R * 0.15); g.lineTo(x + Math.cos(a + 0.15) * L * 0.55, y + Math.sin(a + 0.15) * L * 0.55); g.lineTo(x + Math.cos(a - 0.05) * L, y + Math.sin(a - 0.05) * L); g.stroke(); }
  g.globalAlpha = 0.6 * Math.max(0, 1 - f * 2.5); g.drawImage(rkGlowSpr(VG_BLUE), x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6);
  g.restore(); g.globalAlpha = 1;
}
function vgBoomAir(m, cx, cy) {   // cúpula de luz que crece y se deshace en humo, con onda de choque
  const g = ctx, f = m.t / m.life, x = m.x - cx, y = m.y - cy, R = m.r, grow = rkOut(Math.min(1, f * 5)), rgb = m.blue ? '56,189,248' : VG_BLUE;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (f < 0.12) { g.globalAlpha = 1 - f / 0.12; g.drawImage(rkGlowSpr(VG_WHITE), x - R * 0.9, y - R * 0.9, R * 1.8, R * 1.8); }   // destello inicial
  const dome = Math.max(0, 1 - f / 0.55), Rd = R * (0.35 + 0.75 * grow);
  if (dome > 0) {
    g.globalAlpha = 0.9 * dome; g.drawImage(rkGlowSpr(rgb), x - Rd * 1.35, y - Rd * 1.35, Rd * 2.7, Rd * 2.7);
    g.globalAlpha = 0.75 * dome * dome; g.drawImage(rkGlowSpr(VG_WHITE), x - Rd * 0.7, y - Rd * 0.7, Rd * 1.4, Rd * 1.4);
    g.globalAlpha = 0.8 * dome; g.strokeStyle = '#e0f2fe'; g.lineWidth = 4 * dome + 1; g.beginPath(); g.arc(x, y, Rd * 0.92, 0, TAU); g.stroke();   // borde de la cúpula
    g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2; g.globalAlpha = 0.7 * dome; g.beginPath();   // chispazos sobre la cúpula
    const sd = Math.floor(m.t * 20) + m.seed; for (let k = 0; k < 4; k++) { const a0 = vgH(k, sd) * TAU; for (let i = 0; i <= 5; i++) { const aa = a0 + i * 0.16, rr = Rd * (0.55 + 0.45 * vgH(k * 9 + i, sd)); i ? g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : g.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } } g.stroke();
  }
  const sw = rkOut(Math.min(1, f * 2.2)); g.globalAlpha = 0.7 * (1 - sw); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * (0.4 + 1.0 * sw), 0, TAU); g.stroke();   // onda de choque
  g.globalCompositeOperation = 'source-over';
  if (f > 0.25) { const p = (f - 0.25) / 0.75, n = 12; for (let i = 0; i < n; i++) { const a = i * TAU / n + vgH(i, m.seed) * 0.4, rr = R * (0.55 + 0.4 * p), s = R * (0.28 + 0.2 * p); g.globalAlpha = 0.5 * (1 - p); g.drawImage(rkSmokeSpr(), x + Math.cos(a) * rr - s, y + Math.sin(a) * rr - s - p * 20, s * 2, s * 2); } }   // anillo de humo
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- rayos: Galick Ho (morado) y Final Flash (dorado / azul)
function vgBeamRgb(b) { return b.pal === 'purple' ? VG_PURP : b.pal === 'blue' ? '56,189,248' : VG_GOLD; }
function vgBeamFx(Q, b, cx, cy, w, fade) {
  const g = ctx, a = b.ang, ca = Math.cos(a), sa = Math.sin(a), L = b.len || 0, eye = b.eye || 14, x = Q.x - cx + ca * eye, y = Q.y - cy + sa * eye, t = game.t, rgb = vgBeamRgb(b), big = b.pal !== 'purple';
  const taper = d => Math.min(1, d / (b.taper || 110));
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  // dos hebras de energía que giran en espiral alrededor del rayo
  for (let sIdx = 0; sIdx < 2; sIdx++) {
    g.strokeStyle = sIdx ? '#fff' : `rgb(${rgb})`; g.lineWidth = big ? 4 : 2.5; g.globalAlpha = (sIdx ? 0.55 : 0.8) * fade; g.beginPath();
    for (let k = 0; k <= 48; k++) { const d = L * k / 48, o = Math.sin(d * 0.022 - t * 28 + sIdx * Math.PI) * w * 0.62 * taper(d); k ? g.lineTo(x + ca * d - sa * o, y + sa * d + ca * o) : g.moveTo(x, y); }
    g.stroke();
  }
  // anillos de energía que corren hacia delante
  for (let i = 0; i < 5; i++) { const d = (t * 1500 + i * 260) % 1300; if (d > L || d < 30) continue; const R = w * 0.75 * taper(d); g.globalAlpha = 0.6 * fade; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x + ca * d, y + sa * d, R * 0.32, R, a, 0, TAU); g.stroke(); }
  // en las manos: bola de luz y onda que late
  const pulse = 0.85 + 0.15 * Math.sin(t * 40);
  g.globalAlpha = 0.7 * fade; g.drawImage(rkGlowSpr(rgb), x - w * 0.8 * pulse, y - w * 0.8 * pulse, w * 1.6 * pulse, w * 1.6 * pulse);
  const ph = (t * 3) % 1; g.globalAlpha = (1 - ph) * 0.6 * fade; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, w * (0.4 + ph) * 0.5, w * (0.6 + ph * 1.8), a, 0, TAU); g.stroke();
  // punta: donde el rayo choca, estalla en luz
  if (L < (b.maxLen || 1200) - 5 && L > 40) { const ex = x + ca * L, ey = y + sa * L; g.globalAlpha = 0.9 * fade; g.drawImage(rkGlowSpr(rgb), ex - w * 2, ey - w * 2, w * 4, w * 4); g.drawImage(rkGlowSpr(VG_WHITE), ex - w * 0.8, ey - w * 0.8, w * 1.6, w * 1.6); }
  g.restore(); g.globalAlpha = 1;
  // mobs dentro del rayo: se deshacen en motas que vuelan con él
  if (Math.random() < 0.8) for (const e of enemies) { if (e.dead) continue; const dx = e.x - (Q.x + ca * eye), dy = e.y - (Q.y + sa * eye), along = dx * ca + dy * sa, side = Math.abs(-dx * sa + dy * ca); if (along < 0 || along > L || side > e.r + w * 0.6) continue;
    if (Math.random() < 0.5) rfx({ k: 'vgmote', x: e.x + rand(-e.r, e.r), y: e.y + rand(-e.r, e.r), vx: ca * rand(200, 420) + rand(-40, 40), vy: sa * rand(200, 420) + rand(-40, 40), drag: 0.2, life: rand(0.25, 0.5), rgb: Math.random() < 0.5 ? rgb : VG_WHITE }); }
}

// ---------------------------------------------------------------- carga de los rayos, inicio del disparo y orgullo saiyan
function vgPlayerFx(Q, cx, cy, layer) {
  const B = Q.breath, x = Q.x - cx, y = Q.y - cy, g = ctx;
  const ph = B ? B.phase : null;
  if (layer === 1) {   // detectar inicio y final del disparo
    if (ph === 'fire' && Q._vgPh !== 'fire') { const rgb = vgBeamRgb(B), hx = Q.x + Math.cos(B.ang) * 30, hy = Q.y + Math.sin(B.ang) * 30, big = B.pal !== 'purple';
      rkGlow(hx, hy, big ? 160 : 80, 0.3, VG_WHITE); rkRing(hx, hy, 10, big ? 170 : 90, 0.4, big ? 8 : 4, rgb); rkRing(Q.x, Q.y, 10, big ? 220 : 110, 0.55, 3, VG_WHITE);
      if (big) { game.flash = Math.max(game.flash || 0, 0.25); for (let i = 0; i < 12; i++) { const a = Math.random() * TAU; kjDust(Q.x + Math.cos(a) * 40, Q.y + Math.sin(a) * 40, rand(20, 34), 1, Math.cos(a) * rand(150, 300), Math.sin(a) * rand(150, 300)); } } }
    if (ph !== 'fire' && Q._vgPh === 'fire' && Q._vgLast) { const L = Q._vgLast; for (let i = 0; i < 14; i++) { const d = rand(40, L.len); rfx({ k: 'vgmote', x: L.x + Math.cos(L.a) * d, y: L.y + Math.sin(L.a) * d, vx: rand(-40, 40), vy: rand(-60, -20), drag: 0.4, life: rand(0.4, 0.9), rgb: L.rgb }); } }
    if (ph === 'fire') Q._vgLast = { x: Q.x, y: Q.y, a: B.ang, len: B.len || 0, rgb: vgBeamRgb(B) };
    Q._vgPh = ph;
  }
  let rgb = null, k = 0, bolts = null;
  if (B && (B.pal === 'gold' || B.pal === 'blue')) { rgb = vgBeamRgb(B); k = ph === 'charge' ? 0.5 + 0.5 * (1 - B.t / B.total) : 1; bolts = '254,249,195'; }
  else if (B && B.pal === 'purple') { rgb = VG_PURP; k = ph === 'charge' ? 0.4 + 0.5 * (1 - B.t / B.total) : 0.7; bolts = '233,213,255'; }
  else if (Q.ssjBlue) { rgb = '56,189,248'; k = 0.55; }
  else if (Q.hp < Q.maxHp * 0.4) { rgb = '251,191,36'; k = 0.3 + 0.12 * Math.sin(game.t * 9); bolts = '254,202,202'; }   // orgullo herido: aura que tiembla
  if (!rgb) return;
  if (layer === 0) vgAura(g, x, y, Q.r * 1.35, rgb, Math.min(1, k), Q.idx || 0);
  else {
    vgAuraSparks(Q, rgb, k, bolts);
    if (ph === 'charge') {   // la energía se junta en las manos y el suelo se levanta
      const rr = Q.r * 4.2; if (Math.random() < 0.8) { const a = Math.random() * TAU; rfx({ k: 'vgin', x: Q.x + Math.cos(a) * rr, y: Q.y + Math.sin(a) * rr, tx: Q.x + Math.cos(B.ang) * 24, ty: Q.y + Math.sin(B.ang) * 24, life: rand(0.25, 0.4), rgb }); }
      if (B.pal !== 'purple' && Math.random() < 0.25) { const a = Math.random() * TAU, d = rand(50, 110); rkChunk(Q.x + Math.cos(a) * d, Q.y + Math.sin(a) * d, a, rand(10, 30), ['#57534e', '#78716c'][Math.random() * 2 | 0]); }
      game.shake = Math.max(game.shake, B.pal === 'purple' ? 1.5 : 3);
    }
  }
}

// ---------------------------------------------------------------- capas
function drawVgGround(cx, cy) {
  for (const m of markers) if (m.vgBoom) vgBoomGround(m, cx, cy);
  for (const Q of players) if (!Q.dead && Q.c && Q.c.id === 'vegeta') vgPlayerFx(Q, cx, cy, 0);
}
function drawVgAir(cx, cy) {
  const g = ctx;
  for (const m of markers) if (m.vgBoom) vgBoomAir(m, cx, cy);
  for (const Q of players) if (Q.c && Q.c.id === 'vegeta') { if (Q.lastShotT !== undefined) vgMuzzle(Q); if (!Q.dead) vgPlayerFx(Q, cx, cy, 1); }
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 118 || o.k.charCodeAt(1) !== 103) continue;   // solo las «vg…»
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    g.globalCompositeOperation = 'lighter';
    if (o.k === 'vgmote') { g.globalAlpha = 1 - f; const s = 3.5 * (1 - f * 0.5); g.drawImage(rkGlowSpr(o.rgb), x - s * 2, y - s * 2, s * 4, s * 4); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); }
    else if (o.k === 'vgpop') { const r = o.r * (0.4 + rkOut(f)); g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 2.5 * (1 - f) + 0.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.globalAlpha = (1 - f) * 0.8; g.beginPath(); g.arc(x, y, r * 0.35 * (1 - f), 0, TAU); g.fill(); }
    else if (o.k === 'vgpalm') { g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = 1 - f; g.fillStyle = '#fffbeb'; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, L = i % 2 ? 8 : 14; g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.2) * 3, Math.sin(a - 0.2) * 3); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + 0.2) * 3, Math.sin(a + 0.2) * 3); } g.fill(); g.restore(); }
    else if (o.k === 'vgin') { const p = rkOut(f), px = o.x + (o.tx - o.x) * p - cx, py = o.y + (o.ty - o.y) * p - cy, qx = o.x + (o.tx - o.x) * Math.max(0, p - 0.25) - cx, qy = o.y + (o.ty - o.y) * Math.max(0, p - 0.25) - cy; g.globalAlpha = 0.8 * (1 - f * 0.5); g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(qx, qy); g.lineTo(px, py); g.stroke(); g.fillStyle = '#fff'; g.fillRect(px - 1, py - 1, 2, 2); }
    else if (o.k === 'vgsmoke') { g.globalCompositeOperation = 'source-over'; const r = o.s * (0.6 + f); g.globalAlpha = 0.45 * (1 - f); g.drawImage(rkSmokeSpr(), x - r, y - r, r * 2, r * 2); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
