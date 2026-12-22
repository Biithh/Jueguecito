'use strict';
// =============================================================== La base: caminos con luces, plataformas vivas, centro con runas y ambiente
// Solo visual. Mantiene la disposición (LOBBY en 05-base.js): los caminos siguen sin cruzarse.
// lbRoads y lbPad se dibujan en coordenadas de mundo (dentro de drawLobbyFloor); lbAir en pantalla. El suelo y las estaciones: 134-ciudadela.js

const LB_KEYS = ['start', 'chars', 'syn', 'maps', 'ach', 'opts', 'gacha', 'net', 'hielo'];
const lbRGB = h => rkHex(h);
function lbNear(k) { const s = LOBBY[k]; return me && !game.inspect ? Math.max(0, 1 - Math.hypot(me.x - s.x, me.y - s.y) / 260) : 0; }

// capas fijas pre-dibujadas una vez a media resolución (luz bajo las estaciones, caminos y bordes de luz)
const LB_BAKE = {};
function lbRoadList() { return LB_KEYS.map(k => [LOBBY[k].x, LOBBY[k].y, LOBBY[k].col, k]).concat([[ARENA.x + 40, 800, '#4ade80', 'train']]); }
function lbRoads() {
  const g = ctx, cx = cam.x, cy = cam.y;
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
  g.globalAlpha = 0.55 + n * 0.4; g.lineWidth = 4 + n * 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6, rr = R - 9; g.moveTo(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr); g.arc(s.x, s.y, rr, a, a + 0.62); } g.stroke();
  g.globalAlpha = 0.35 + n * 0.3; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 24; i++) { const a = -rot * 0.6 + i * TAU / 24, r0 = R - 20; g.moveTo(s.x + Math.cos(a) * r0, s.y + Math.sin(a) * r0); g.lineTo(s.x + Math.cos(a) * (r0 + (i % 6 ? 4 : 9)), s.y + Math.sin(a) * (r0 + (i % 6 ? 4 : 9))); } g.stroke();
  const ph = ((t * 0.6 + s.x * 0.001) % 1); g.globalAlpha = (1 - ph) * (0.35 + n * 0.4); g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, R * (0.3 + 0.75 * ph), 0, TAU); g.stroke();
  for (let i = 0; i < 8; i++) { const p2 = (t * 0.25 + srnd(s.x, i)) % 1, a = srnd(s.y, i) * TAU, d = R * (0.3 + 0.6 * srnd(s.x + 1, i)), mx = s.x + Math.cos(a) * d, my = s.y + Math.sin(a) * d - p2 * 60; g.globalAlpha = Math.sin(Math.PI * p2) * (0.6 + n * 0.4); g.drawImage(rkGlowSpr(rgb), mx - 6, my - 6, 12, 12); }
  if (n > 0.6) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * 0.5, r = R + 46 + Math.sin(t * 6) * 5; g.save(); g.translate(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); g.rotate(a + Math.PI); g.globalAlpha = (n - 0.6) * 2.2; g.fillStyle = `rgb(${rgb})`; g.beginPath(); g.moveTo(10, 0); g.lineTo(-6, -8); g.lineTo(-2, 0); g.lineTo(-6, 8); g.closePath(); g.fill(); g.restore(); } }   // flechas que señalan la estación al acercarte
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
