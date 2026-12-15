'use strict';
// =============================================================== La base: caminos con luces, plataformas vivas, centro con runas y ambiente
// Solo visual. Mantiene la disposición (LOBBY en 05-base.js): los caminos siguen sin cruzarse.
// lbUnder, lbRoads, lbPad y lbHub se dibujan en coordenadas de mundo (dentro de drawLobbyFloor); lbAir en pantalla.

const LB_KEYS = ['start', 'chars', 'syn', 'maps', 'ach', 'opts', 'gacha', 'net', 'hielo'];
const lbRGB = h => rkHex(h);
function lbNear(k) { const s = LOBBY[k]; return me && !game.inspect ? Math.max(0, 1 - Math.hypot(me.x - s.x, me.y - s.y) / 260) : 0; }

// capas fijas pre-dibujadas una vez a media resolución (luz bajo las estaciones, caminos y bordes de luz)
const LB_BAKE = {};
function lbRoadList() { return LB_KEYS.map(k => [LOBBY[k].x, LOBBY[k].y, LOBBY[k].col, k]).concat([[ARENA.x + 40, 800, '#4ade80', 'train']]); }
function lbBake(key, paint) {
  if (LB_BAKE[key]) return LB_BAKE[key];
  const c = document.createElement('canvas'); c.width = 1300; c.height = 900; const g = c.getContext('2d'); g.scale(0.5, 0.5); paint(g); return LB_BAKE[key] = c;
}
function lbBlit(img, cx, cy) {   // pinta solo el trozo visible de una capa (coordenadas de mundo, ya trasladadas por drawLobbyFloor)
  const sx = Math.max(0, cx * 0.5), sy = Math.max(0, cy * 0.5), sw = Math.min(img.width - sx, VW * 0.5 + 2), sh = Math.min(img.height - sy, VH * 0.5 + 2);
  if (sw > 0 && sh > 0) ctx.drawImage(img, sx, sy, sw, sh, sx * 2, sy * 2, sw * 2, sh * 2);
}
function lbUnder() {}   // (ya va dentro de lbRoads, pre-dibujado)
function lbRoads(roads) {
  const g = ctx, cx = cam.x, cy = cam.y;
  if (false) {
  const glow = lbBake('glow', q => { q.globalCompositeOperation = 'lighter'; for (const k of LB_KEYS) { const s = LOBBY[k], R = 240; q.globalAlpha = 0.17; q.drawImage(rkGlowSpr(lbRGB(s.col)), s.x - R, s.y - R, R * 2, R * 2); } q.globalAlpha = 0.18; q.drawImage(rkGlowSpr('250,204,21'), 540, 600, 520, 400); });
  const road = lbBake('road', q => { const R = () => { q.lineCap = 'round'; for (const [tx, ty] of lbRoadList()) { q.beginPath(); q.moveTo(800, 800); q.lineTo(tx, ty); q.stroke(); } };
    q.strokeStyle = '#0b0e14'; q.lineWidth = 96; R(); q.strokeStyle = '#3a4152'; q.lineWidth = 80; R(); q.strokeStyle = '#4b5468'; q.lineWidth = 66; R();
    q.strokeStyle = 'rgba(255,255,255,.07)'; q.lineWidth = 2; q.setLineDash([3, 26]); for (const w of [-20, 0, 20]) { q.save(); q.translate(w * 0.3, w); R(); q.restore(); } q.setLineDash([]); });
  const edge = lbBake('edge', q => { q.globalCompositeOperation = 'lighter'; for (const [tx, ty, col] of lbRoadList()) { const dx = tx - 800, dy = ty - 800, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux; q.strokeStyle = `rgb(${lbRGB(col)})`;
    for (const s of [-1, 1]) { q.beginPath(); q.moveTo(800 + px * 34 * s + ux * 120, 800 + py * 34 * s + uy * 120); q.lineTo(tx + px * 34 * s - ux * 110, ty + py * 34 * s - uy * 110); q.globalAlpha = 0.14; q.lineWidth = 9; q.stroke(); q.globalAlpha = 0.4; q.lineWidth = 2.5; q.stroke(); } } });
  }
  g.globalCompositeOperation = 'lighter';
  for (const k of LB_KEYS) { const n = lbNear(k); if (n <= 0) continue; const s = LOBBY[k], R = 260; g.globalAlpha = 0.15 * n; g.drawImage(rkGlowSpr(lbRGB(s.col)), s.x - R, s.y - R, R * 2, R * 2); }   // la estación cercana se ilumina
  for (const [tx, ty, col] of lbRoadList()) {   // pulsos de energía (solo los visibles)
    const dx = tx - 800, dy = ty - 800, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, rgb = lbRGB(col);
    for (let i = 0; i < 4; i++) { const f = (game.t * 0.32 + i / 4 + tx * 0.001) % 1, d = 120 + (L - 230) * f, x = 800 + ux * d, y = 800 + uy * d; if (x < cx - 30 || y < cy - 30 || x > cx + VW + 30 || y > cy + VH + 30) continue; g.globalAlpha = 0.7 * Math.sin(Math.PI * f); g.drawImage(rkGlowSpr(rgb), x - 18, y - 18, 36, 36); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function lbPad(s, R, k) {   // plataforma viva: aro segmentado que gira, marcas, onda que late y motas que suben
  if (s.x - cam.x < -R - 80 || s.y - cam.y < -R - 80 || s.x - cam.x > VW + R + 80 || s.y - cam.y > VH + R + 80) return;   // fuera de pantalla
  const g = ctx, t = game.t, n = lbNear(k), rgb = lbRGB(s.col), rot = t * (0.25 + n * 0.8) * (k.length % 2 ? 1 : -1);
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgb(${rgb})`; g.lineCap = 'round';
  g.globalAlpha = 0.55 + n * 0.4; g.lineWidth = 4 + n * 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6, rr = R + 16 + n * 6; g.moveTo(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr); g.arc(s.x, s.y, rr, a, a + 0.62); } g.stroke();
  g.globalAlpha = 0.35 + n * 0.3; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 24; i++) { const a = -rot * 0.6 + i * TAU / 24, r0 = R + 26 + n * 6; g.moveTo(s.x + Math.cos(a) * r0, s.y + Math.sin(a) * r0); g.lineTo(s.x + Math.cos(a) * (r0 + (i % 6 ? 4 : 9)), s.y + Math.sin(a) * (r0 + (i % 6 ? 4 : 9))); } g.stroke();
  const ph = ((t * 0.6 + s.x * 0.001) % 1); g.globalAlpha = (1 - ph) * (0.35 + n * 0.4); g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, R * (0.3 + 0.75 * ph), 0, TAU); g.stroke();
  for (let i = 0; i < 8; i++) { const p2 = (t * 0.25 + srnd(s.x, i)) % 1, a = srnd(s.y, i) * TAU, d = R * (0.3 + 0.6 * srnd(s.x + 1, i)), mx = s.x + Math.cos(a) * d, my = s.y + Math.sin(a) * d - p2 * 60; g.globalAlpha = Math.sin(Math.PI * p2) * (0.6 + n * 0.4); g.drawImage(rkGlowSpr(rgb), mx - 6, my - 6, 12, 12); }
  if (n > 0.6) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * 0.5, r = R + 46 + Math.sin(t * 6) * 5; g.save(); g.translate(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); g.rotate(a + Math.PI); g.globalAlpha = (n - 0.6) * 2.2; g.fillStyle = `rgb(${rgb})`; g.beginPath(); g.moveTo(10, 0); g.lineTo(-6, -8); g.lineTo(-2, 0); g.lineTo(-6, 8); g.closePath(); g.fill(); g.restore(); } }   // flechas que señalan la estación al acercarte
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function lbHub() {   // centro: anillos de runas que giran y destellos
  const g = ctx, t = game.t;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const sx = 1 + i * 0.12, rot = t * (i % 2 ? -0.3 : 0.22); g.save(); g.translate(800, 800); g.scale(1, 0.7); g.rotate(rot); g.strokeStyle = i === 1 ? 'rgb(192,132,252)' : 'rgb(250,204,21)'; g.globalAlpha = 0.5 - i * 0.1; g.lineWidth = 2; g.setLineDash([22 + i * 8, 10, 4, 10]); g.beginPath(); g.arc(0, 0, 200 * sx, 0, TAU); g.stroke(); g.restore(); }
  g.setLineDash([]);
  for (let i = 0; i < 8; i++) { const a = t * 0.22 + i * TAU / 8, x = 800 + Math.cos(a) * 200, y = 800 + Math.sin(a) * 140, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); g.globalAlpha = 0.8 * tw; g.drawImage(rkGlowSpr('250,204,21'), x - 12, y - 12, 24, 24); g.fillStyle = '#fef9c3'; avStar(g, x, y, 4, t); g.fill(); }
  g.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2); g.drawImage(rkGlowSpr('168,85,247'), 800 - 170, 800 - 120, 340, 240);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function lbAir(cx, cy) {   // luciérnagas que flotan por la base y viñeta suave
  const g = ctx, t = game.t, N = OPT.fx === 'bajo' ? 12 : 26;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) {
    const bx = srnd(i, 1) * 2400, by = srnd(i, 2) * 1600, x = bx + Math.sin(t * (0.3 + srnd(i, 3) * 0.4) + i) * 60 - cx, y = by + Math.cos(t * (0.25 + srnd(i, 4) * 0.3) + i) * 40 - cy;
    if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue; const tw = 0.5 + 0.5 * Math.sin(t * (2 + srnd(i, 5) * 3) + i * 2);
    g.globalAlpha = 0.6 * tw; g.drawImage(rkGlowSpr(i % 3 ? '253,230,138' : '167,243,208'), x - 7, y - 7, 14, 14);
  }
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}
function lbFloor(cx, cy) {   // todo el suelo fijo de la base (losas, luz de las estaciones, caminos y bordes de luz) pre-dibujado a 0,75
  const K = 0.75;
  if (!LB_BAKE.all) {
    const W = Math.ceil(WORLD.w * K), H = Math.ceil(WORLD.h * K), c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.scale(K, K);
    const T = lbTile(); for (let y = 0; y < WORLD.h; y += 256) for (let x = 0; x < WORLD.w; x += 256) q.drawImage(T, x, y);
    q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const wx = srnd(i, 7) * WORLD.w, wy = srnd(i, 8) * WORLD.h, a = srnd(i, 9) * TAU, L = 120 + srnd(i, 10) * 160; q.globalAlpha = 0.09; q.strokeStyle = i % 2 ? 'rgb(168,85,247)' : 'rgb(56,189,248)'; q.lineWidth = 2; q.beginPath(); q.moveTo(wx, wy); for (let k = 1; k <= 5; k++) q.lineTo(wx + Math.cos(a) * L * k / 5 + Math.sin(k * 2.3 + i) * 14, wy + Math.sin(a) * L * k / 5 + Math.cos(k * 1.7 + i) * 14); q.stroke(); }
    for (const k of LB_KEYS) { const s = LOBBY[k], R = 240; q.globalAlpha = 0.17; q.drawImage(rkGlowSpr(lbRGB(s.col)), s.x - R, s.y - R, R * 2, R * 2); } q.globalAlpha = 0.18; q.drawImage(rkGlowSpr('250,204,21'), 540, 600, 520, 400);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
    const R = () => { q.lineCap = 'round'; for (const [tx, ty] of lbRoadList()) { q.beginPath(); q.moveTo(800, 800); q.lineTo(tx, ty); q.stroke(); } };
    q.strokeStyle = '#0b0e14'; q.lineWidth = 96; R(); q.strokeStyle = '#3a4152'; q.lineWidth = 80; R(); q.strokeStyle = '#4b5468'; q.lineWidth = 66; R();
    q.strokeStyle = 'rgba(255,255,255,.07)'; q.lineWidth = 2; q.setLineDash([3, 26]); for (const w of [-20, 0, 20]) { q.save(); q.translate(w * 0.3, w); R(); q.restore(); } q.setLineDash([]);
    q.globalCompositeOperation = 'lighter'; for (const [tx, ty, col] of lbRoadList()) { const dx = tx - 800, dy = ty - 800, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux; q.strokeStyle = `rgb(${lbRGB(col)})`;
      for (const s2 of [-1, 1]) { q.beginPath(); q.moveTo(800 + px * 34 * s2 + ux * 120, 800 + py * 34 * s2 + uy * 120); q.lineTo(tx + px * 34 * s2 - ux * 110, ty + py * 34 * s2 - uy * 110); q.globalAlpha = 0.14; q.lineWidth = 9; q.stroke(); q.globalAlpha = 0.4; q.lineWidth = 2.5; q.stroke(); } }
    LB_BAKE.all = c;
  }
  const img = LB_BAKE.all, sx = Math.max(0, cx * K), sy = Math.max(0, cy * K), sw = Math.min(img.width - sx, VW * K + 2), sh = Math.min(img.height - sy, VH * K + 2);
  if (sw > 0 && sh > 0) ctx.drawImage(img, sx, sy, sw, sh, sx / K - cx, sy / K - cy, sw / K, sh / K);
}
function lbTile() {
  return rkSpr('lbtile', 256, (g, S) => {    g.fillStyle = '#141824'; g.fillRect(0, 0, S, S);
    let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {   // losas de tamaño irregular con bisel
      const px = x * 64 + (y % 2) * 32, py = y * 64, sh = 18 + rn() * 10;
      g.fillStyle = `rgb(${sh + 6},${sh + 10},${sh + 22})`; g.fillRect(px % S + 2, py + 2, 60, 60); if (px % S + 64 > S) g.fillRect(px % S + 2 - S, py + 2, 60, 60);
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(px % S + 2, py + 2, 60, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px % S + 2, py + 59, 60, 3);
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = rn() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.12)'; g.fillRect(rn() * S, rn() * S, 2, 2); }   // grano
  });
}
