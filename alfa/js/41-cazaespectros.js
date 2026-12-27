'use strict';
// =============================================================== Cazaespectros (Cazafantasmas): rayo de protones, trampa y «Cruzar los rayos»
// Estética de los Cazafantasmas: rayo de protones naranja y azul que se retuerce, mochila con luces, ectoplasma
// verde que salpica, trampa con tapas que se abren, luz que absorbe y humo al cerrarse. Solo visual (RFX y KFX).

const GB_OR = '251,146,60', GB_BLUE = '96,165,250', GB_SLIME = '132,204,22';
function gbSlime(x, y, n, a0) { for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-1, 1), v = rand(60, 170); rfx({ k: 'gbslime', x, y, z: 5, vz: rand(60, 170), g: 600, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.3, life: rand(0.5, 0.8), s: rand(2.5, 4.5) }); } }

// ---------------------------------------------------------------- rayo de protones: punta que chisporrotea, ectoplasma y arcos
function gbBeamFx(Q, cx, cy) {
  if (!(Q.pbeamT > 0)) { Q._gbOn = false; return; }
  const cross = Q.crossT > 0, a = Q.angle, ox = Q.x + Math.cos(a) * 16, oy = Q.y + Math.sin(a) * 16;
  const ex = Q.pLocked && Q.pEx !== undefined ? Q.pEx : ox + Math.cos(a) * protonLen(), ey = Q.pLocked && Q.pEy !== undefined ? Q.pEy : oy + Math.sin(a) * protonLen();
  const g = ctx, t = game.t;
  if (!Q._gbOn) { Q._gbOn = true; rkGlow(ox, oy, 50, 0.2, GB_OR); }
  g.globalCompositeOperation = 'lighter';
  const r0 = (cross ? 34 : 18) + Math.sin(t * 50) * 4, r1 = (cross ? 60 : 30) + Math.sin(t * 37) * 6; g.globalAlpha = 0.45; g.drawImage(rkGlowSpr(GB_OR), ox - cx - r0, oy - cy - r0, r0 * 2, r0 * 2); g.drawImage(rkGlowSpr(GB_OR), ex - cx - r1, ey - cy - r1, r1 * 2, r1 * 2); g.globalAlpha = 0.4; g.drawImage(rkGlowSpr(GB_BLUE), ex - cx - r1 * 0.7, ey - cy - r1 * 0.7, r1 * 1.4, r1 * 1.4);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < (cross ? 0.9 : 0.45)) { const b = Math.random() * TAU, L = rand(20, cross ? 70 : 40); rkBolt(ex, ey, ex + Math.cos(b) * L, ey + Math.sin(b) * L, 0.08, Math.random() < 0.5 ? GB_BLUE : GB_OR); }
  if (Math.random() < 0.35) gbSlime(ex, ey, cross ? 3 : 1, a + Math.PI);
  if (Math.random() < 0.3) rkSparks(ex, ey, 2, 260, GB_OR, a + Math.PI, 1);
  if (cross && Math.random() < 0.12) { rkGlow(ex, ey, 110, 0.25, '255,255,255'); rkRing(ex, ey, 10, 110, 0.35, 6, GB_OR, 4); game.shake = Math.max(game.shake, 4); }
}
function gbPackFx(Q, cx, cy) {   // mochila de protones: luces que suben como un medidor (más deprisa disparando)
  const g = ctx, a = Q.angle + Math.PI, bx = Q.x - cx + Math.cos(a) * (Q.r + 2), by = Q.y - cy + Math.sin(a) * (Q.r + 2), on = Q.pbeamT > 0, n = Math.floor((game.t * (on ? 14 : 3)) % 5);
  g.save(); g.translate(bx, by); g.rotate(a + Math.PI / 2);
  for (let i = 0; i < 5; i++) { g.fillStyle = i <= n ? (Q.crossT > 0 ? '#ef4444' : '#fbbf24') : '#3f3f46'; g.fillRect(-8 + i * 3.4, -2, 2.4, 4); }
  if (on) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(Q.crossT > 0 ? '239,68,68' : GB_OR), -12, -10, 24, 20); }
  g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- trampa: humo al lanzarla, absorción y cierre
function gbTrapFx(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, endT = z.life - t;
  if (!z._gb) { z._gb = 1; kjDust(z.x, z.y, 18, 0.5); rkRing(z.x, z.y, 6, 40, 0.25, 3, '226,232,240', 0); }
  if (t > 0.4 && z._gb === 1) { z._gb = 2; rkGlow(z.x, z.y, 44, 0.25, '165,243,252'); rkRing(z.x, z.y, 10, z.r, 0.4, 5, '165,243,252', 0); }
  if (endT < 0.3 && z._gb === 2) { z._gb = 3; rkGlow(z.x, z.y, 90, 0.3, '255,255,255'); for (let i = 0; i < 6; i++) rkSmoke(z.x + rand(-10, 10), z.y + rand(-10, 10), 16, 0.8, 40); rkSparks(z.x, z.y, 8, 200, '165,243,252'); game.shake = Math.max(game.shake, 3); }
  if (t > 0.5 && endT > 0.3 && Math.random() < 0.5) {   // remolino: espectros/luces que caen dentro de la trampa
    const a = Math.random() * TAU, d = z.r * rand(0.6, 1); rfx({ k: 'gbwisp', x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, sx: z.x + Math.cos(a) * d, sy: z.y + Math.sin(a) * d, tx: z.x, ty: z.y, life: 0.5, ph: Math.random() * TAU });
  }
  if (t > 0.5 && endT > 0.3) for (const e of enemies) { if (e.dead || (e.x - z.x) ** 2 + (e.y - z.y) ** 2 > z.r * z.r) continue; efRayito(g, e.x - cx, e.y - cy, x, y, '165,243,252', game.t); }
  g.globalAlpha = 1;
}
// trampa extra (C): misma trampa, dibujada aquí (zona evoz con fx 'gbtrap')
function drawGbTrap2(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, open = Math.min(1, z.t / 0.25), fade = Math.min(1, (z.life - z.t) * 3);
  if (open > 0.4) { g.save(); g.globalAlpha = fade; efSorbo(g, x, y, z.r, z.t, 0, TAU, '255,196,80'); g.restore(); const R = z.r * 0.95, m = OPT.fx === 'bajo' ? 3 : 7; for (let i = 0; i < m; i++) { const a = i * TAU / m + z.t * 0.9, b = a + TAU / m * 0.96; efRelamp(g, x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(b) * R, y + Math.sin(b) * R, i % 2 ? GB_BLUE : GB_OR, i * 7 + Math.floor(z.t * 16) * 0.7, fade * open * 0.9, 3.4, 20, 1); } }
  efAura(g, x, y, z.r, '#ffb02f', fade * 0.5, z.t, z.seed || 1); efCono(g, x, y - 4, 135 * open, 13, 56, '255,214,90', fade, z.t);
  if (efEnser(g, open > 0.4 ? 'trampaAb' : 'trampa', x, y, 56)) { g.globalAlpha = 1; gbTrapFx(z, cx, cy); return; }
  g.globalAlpha = fade; g.fillStyle = '#27272a'; g.fillRect(x - 16, y - 6, 32, 14); g.strokeStyle = '#a1a1aa'; g.lineWidth = 1.5; g.strokeRect(x - 16, y - 6, 32, 14); g.fillStyle = '#fbbf24'; g.fillRect(x - 3, y + 2, 6, 3);
  g.fillStyle = '#52525b'; g.fillRect(x - 16 - open * 6, y - 8, 15, 4); g.fillRect(x + 1 + open * 6, y - 8, 15, 4);   // tapas abiertas
  gbTrapFx(z, cx, cy);
}

// ---------------------------------------------------------------- «Cruzar los rayos»: aviso, aura inestable y medidor al rojo
function gbCrossFx(Q, cx, cy) {
  const st = Q._gb || (Q._gb = {}), on = Q.crossT > 0, g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (on && !st.cross) { st.cross = true; rkGlow(Q.x, Q.y, 160, 0.4, GB_OR); rkRing(Q.x, Q.y, 20, 240, 0.6, 10, GB_OR, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * 110, Q.y + Math.sin(a) * 110, 0.3, i % 2 ? GB_BLUE : GB_OR); } addText(Q.x, Q.y - 62, '¡NO CRUCÉIS LOS RAYOS!', '#fca5a5', 15, true, 1.2); game.shake = Math.max(game.shake, 8); }
  if (!on && st.cross) { st.cross = false; for (let i = 0; i < 6; i++) rkSmoke(Q.x + rand(-14, 14), Q.y + rand(-14, 14), 18, 0.9, 40); }
  if (!on) return;
  const ent = Math.min(1, (4 - Q.crossT) * 3, Q.crossT * 2), low = OPT.fx === 'bajo'; efAura(g, x, y, 118, '#ff9a2e', ent * 0.8, game.t, 5);
  for (let k = 0; k < (low ? 2 : 4); k++) {   // haces de protones de verdad, dos en cada sentido: se retuercen a su alrededor y se cruzan
    const d = k % 2 ? -1 : 1, a = game.t * d * 1.9 + k * 1.57, R = (k % 2 ? 112 : 84) + 12 * Math.sin(game.t * 3 + k * 2), b = a + d * 1.9, m = a + d * 0.95, C = R * 1.72, p = (q, r) => [x + Math.cos(q) * r, y + Math.sin(q) * r];
    efProton(g, ...p(a, R * 0.9), ...p(m, C), ...p(b, R), (k % 2 ? 11 : 14) * ent, game.t + k * 0.37);
  }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 + 0.15 * Math.sin(game.t * 20); g.drawImage(rkGlowSpr(GB_OR), x - 70, y - 70, 140, 140); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.5) { const a = Math.random() * TAU; rkBolt(Q.x + Math.cos(a) * 14, Q.y + Math.sin(a) * 14, Q.x + Math.cos(a) * rand(40, 70), Q.y + Math.sin(a) * rand(40, 70), 0.08, Math.random() < 0.5 ? GB_BLUE : GB_OR); }
}

// ---------------------------------------------------------------- capas
function drawGbGround(cx, cy) {
  for (const z of zones) if (z.type === 'gtrap' && players.some(q => q.c.id === 'cazaespectros')) gbTrapFx(z, cx, cy);
  for (const Q of players) if (!Q.dead && Q.c.id === 'cazaespectros') gbCrossFx(Q, cx, cy);
}
function drawGbAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'gbslime') { g.globalAlpha = Math.min(1, (1 - f) * 3); lgGota(g, o.x - cx, o.y - cy - o.z, o.s, o.vx, (o.vy || 0) - (o.vz || 0), '#84cc16', 1); }
    else if (o.k === 'gbwisp') { const p = rkOut(f), x = o.sx + (o.tx - o.sx) * p - cx + Math.sin(o.t * 15 + o.ph) * 6 * (1 - p), y = o.sy + (o.ty - o.sy) * p - cy; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * f); g.drawImage(rkGlowSpr('165,243,252'), x - 9, y - 9, 18, 18); g.globalCompositeOperation = 'source-over'; }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'cazaespectros') { gbBeamFx(Q, cx, cy); gbPackFx(Q, cx, cy); }
}
