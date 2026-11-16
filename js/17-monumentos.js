'use strict';
// =============================================================== monumentos de los mapas (vista cenital con algo de perspectiva: lo alto sube hacia arriba)
const lmRnd = s => { let v = s; return () => { v = (v * 16807) % 2147483647; return (v & 0xffff) / 0xffff; }; };
function lmShadowEll(x, y, rx, ry, a) { ctx.fillStyle = `rgba(0,0,0,${a || 0.3})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); }
// cilindro con volumen (cuerpo de una torre): luz a la izquierda, sombra a la derecha
function lmCyl(cx, baseY, R, H, col, line) {
  const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, shadeColor(col, 0.25)); g.addColorStop(0.35, col); g.addColorStop(1, shadeColor(col, -0.35));
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - R, baseY - H); ctx.lineTo(cx - R, baseY); ctx.ellipse(cx, baseY, R, R * 0.35, 0, Math.PI, 0, true); ctx.lineTo(cx + R, baseY - H); ctx.closePath(); ctx.fill();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2.5; ctx.stroke(); }
  hell(cx, baseY - H, R, R * 0.35, 0, shadeColor(col, 0.15), line, 2);
}
// tejado cónico a rayas (como un cucurucho)
function lmCone(cx, baseY, R, H, c1, c2, line, n) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx, baseY - H); ctx.lineTo(cx - R, baseY); ctx.ellipse(cx, baseY, R, R * 0.35, 0, Math.PI, 0, true); ctx.closePath(); ctx.clip();
  ctx.fillStyle = c1; ctx.fillRect(cx - R - 2, baseY - H - 2, R * 2 + 4, H + R);
  if (c2) { ctx.fillStyle = c2; n = n || 4; for (let k = -n; k <= n; k++) { const x0 = cx + k * R * 0.5; ctx.beginPath(); ctx.moveTo(x0 - R * 0.12, baseY + R * 0.4); ctx.lineTo(x0 + R * 0.12, baseY + R * 0.4); ctx.lineTo(cx + k * R * 0.1 + R * 0.35, baseY - H); ctx.lineTo(cx + k * R * 0.1 + R * 0.2, baseY - H); ctx.closePath(); ctx.fill(); } }
  const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(cx - R - 2, baseY - H - 2, R * 2 + 4, H + R);
  ctx.restore();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - R, baseY); ctx.lineTo(cx, baseY - H); ctx.lineTo(cx + R, baseY); ctx.stroke(); }
}
function lmArchWin(x, y, w, h, glass, frame) {   // ventana con arco
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fillStyle = glass; ctx.fill(); ctx.strokeStyle = frame; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x + w * 0.2, y + w * 0.35, w * 0.18, h * 0.35);
}
function lmFlag(x, y, col, t) { ctx.strokeStyle = '#3f3f46'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 30); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.quadraticCurveTo(x + 10, y - 30 + Math.sin(t * 5) * 3, x + 20, y - 25 + Math.sin(t * 5 + 1) * 3); ctx.lineTo(x, y - 19); ctx.closePath(); ctx.fill(); }
function lmDrips(x0, x1, y, col, seed) {   // glaseado que gotea por el borde de un muro
  const R = lmRnd(seed || 7); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y - 4);
  for (let x = x0; x <= x1; x += 12) { const d = 5 + R() * 14; ctx.lineTo(x, y + 2); ctx.quadraticCurveTo(x + 3, y + d, x + 6, y + d); ctx.quadraticCurveTo(x + 9, y + d, x + 10, y + 2); }
  ctx.lineTo(x1, y - 4); ctx.closePath(); ctx.fill();
}
// --- Dulce Reino: castillo de caramelo con torres de cucurucho, glaseado y gominolas
function lmCandyCastle(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h, pink = '#f9a8d4', pinkD = '#be185d', cream = '#fdf2f8';
  lmShadowEll(cx + 16, B - 10, w.w * 0.62, 56, 0.28);
  const tower = (tx, by, R, H, roofH, body) => { lmCyl(tx, by, R, H, body || pink, pinkD); lmDrips(tx - R, tx + R, by - H + 4, '#fff', tx | 0); for (let k = 0; k < 2; k++) lmArchWin(tx - 7, by - H * (0.35 + k * 0.32), 14, 22, '#fde68a', pinkD);
    lmCone(tx, by - H + 2, R + 8, roofH, '#ec4899', '#fff', pinkD, 5); hcirc(tx, by - H + 2 - roofH, 7, '#facc15', '#a16207', 1.5); lmFlag(tx, by - H - roofH - 4, '#22d3ee', t); };
  // torres de atrás y muro del fondo
  tower(x + 50, y + 70, 30, 120, 90); tower(x + w.w - 50, y + 70, 30, 120, 90);
  hrect(x + 60, y + 0, w.w - 120, 70, shadeColor(pink, -0.08), pinkD, 2.5, 0);
  // torreón central
  const kx = cx - 95, kw = 190, kTop = y - 40, kB = B - 80;
  const gk = ctx.createLinearGradient(kx, 0, kx + kw, 0); gk.addColorStop(0, '#fbcfe8'); gk.addColorStop(1, '#f472b6'); hrect(kx, kTop, kw, kB - kTop, gk, pinkD, 3, 0);
  lmDrips(kx, kx + kw, kTop + 4, '#fff', 11); for (let k = 0; k < 3; k++) lmArchWin(kx + 26 + k * 56, kTop + 50, 24, 40, '#fde68a', pinkD);
  for (let k = 0; k < 6; k++) { const gx = kx + 14 + k * (kw - 28) / 5; hell(gx, kTop - 2, 12, 10, 0, ['#f43f5e', '#22d3ee', '#a855f7', '#4ade80', '#facc15', '#fb923c'][k], 'rgba(0,0,0,.35)', 1.5); hcirc(gx - 4, kTop - 6, 3, 'rgba(255,255,255,.6)'); }   // gominolas en las almenas
  lmCyl(cx, kTop + 10, 46, 110, '#fbcfe8', pinkD); lmDrips(cx - 46, cx + 46, kTop - 96, '#fff', 3); lmArchWin(cx - 10, kTop - 70, 20, 34, '#fde68a', pinkD);
  lmCone(cx, kTop - 98, 56, 140, '#f472b6', '#fff', pinkD, 6); hcirc(cx, kTop - 240, 10, '#facc15', '#a16207', 2); lmFlag(cx, kTop - 248, '#facc15', t);
  // muralla delantera con puerta de galleta y torres delanteras
  const fy = B - 90; const gw = ctx.createLinearGradient(0, fy, 0, B); gw.addColorStop(0, '#fbcfe8'); gw.addColorStop(1, '#f472b6');
  hrect(x + 30, fy, w.w - 60, 90, gw, pinkD, 3, 0); hrect(x + 30, fy - 14, w.w - 60, 16, cream, pinkD, 2, 0); lmDrips(x + 30, x + w.w - 30, fy + 2, '#fff', 5);
  for (let k = 0; k < 9; k++) { const mx = x + 44 + k * (w.w - 88) / 8; hell(mx, fy - 16, 9, 8, 0, k % 2 ? '#f43f5e' : '#22d3ee', 'rgba(0,0,0,.3)', 1.2); }
  ctx.strokeStyle = 'rgba(190,24,93,.25)'; ctx.lineWidth = 1.5; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + 30, fy + k * 30); ctx.lineTo(x + w.w - 30, fy + k * 30); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(cx - 34, B); ctx.lineTo(cx - 34, fy + 30); ctx.arc(cx, fy + 30, 34, Math.PI, 0); ctx.lineTo(cx + 34, B); ctx.closePath(); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3; ctx.stroke();   // puerta de galleta
  ctx.fillStyle = '#78350f'; for (let k = 0; k < 6; k++) circle(cx - 18 + (k % 3) * 18, fy + 30 + Math.floor(k / 3) * 26, 3); ctx.fill();
  tower(x + 34, B - 4, 36, 130, 100); tower(x + w.w - 34, B - 4, 36, 130, 100);
  for (const s of [-1, 1]) { const px = cx + s * 64; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, B + 6); ctx.lineTo(px, B - 50); ctx.stroke(); ctx.strokeStyle = '#ef4444'; ctx.setLineDash([7, 7]); ctx.stroke(); ctx.setLineDash([]); hcirc(px, B - 56, 13, '#f472b6', '#be185d', 2); }   // piruletas en la entrada
}
// --- Casa del árbol: árbol enorme con raíces, copa frondosa y la casa de tablones encajada en el tronco
function lmTreeFort(w, x, y, t) {   // la casa del árbol de Finn y Jake: copas colgantes, cápsulas con ventanas, puentes, barca y cabaña
  const cx = x + w.w / 2, B = y + w.h - 6, R = lmRnd(42);
  const OUT = '#1d4d1a', G1 = '#57c93f', G2 = '#3d9e2f', G3 = '#8be26a';
  // colina, camino de piedras, estanque y pozo
  ctx.fillStyle = '#7fd35a'; ctx.beginPath(); ctx.ellipse(cx + 10, B + 6, 260, 70, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.ellipse(cx - 40, B - 10, 180, 40, 0, 0, TAU); ctx.fill();
  for (let k = 0; k < 11; k++) { const f = k / 10, px = cx + 40 + Math.sin(f * 3) * 70 - f * 20, py = B + 14 + f * 70; hell(px, py, 11 - f * 2, 6 - f, 0.3, '#d6c7a1', '#8a7a55', 1.2); }
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx + 130, B + 30, 62, 22, 0, 0, TAU); ctx.fillStyle = '#5b8fd6'; ctx.fill(); ctx.strokeStyle = '#2d4f86'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(cx + 80, B + 18, 50, 4); ctx.restore();
  for (const [lx, ly] of [[cx + 110, B + 26], [cx + 145, B + 36], [cx + 160, B + 22]]) { ctx.fillStyle = '#3f9e3a'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, 6, 0.5, TAU - 0.2); ctx.closePath(); ctx.fill(); }
  hrect(cx + 95, B - 2, 26, 5, '#a0622d', '#5b3a1e', 1.2, 2); hrect(cx + 98, B + 3, 3, 6, '#5b3a1e'); hrect(cx + 115, B + 3, 3, 6, '#5b3a1e');   // banco
  { const wx = cx - 205, wy = B + 18; hrect(wx - 16, wy - 14, 32, 22, '#a8a29e', '#57534e', 2, 3); for (let k = 0; k < 3; k++) hrect(wx - 16 + k * 11, wy - 14, 10, 7, '#d6d3d1', '#78716c', 1, 1); hrect(wx - 14, wy - 42, 4, 28, '#78350f'); hrect(wx + 10, wy - 42, 4, 28, '#78350f'); hpoly([[wx - 22, wy - 40], [wx, wy - 54], [wx + 22, wy - 40]], '#6b7280', '#374151', 2); hcirc(wx, wy - 50, 5, '#f8fafc', '#94a3b8', 1); }   // pozo con calavera
  // ramas y tronco (por detrás de las copas)
  const bark = (pts, wd) => { ctx.lineCap = 'round'; ctx.strokeStyle = '#4a3216'; ctx.lineWidth = wd + 5; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); ctx.stroke(); ctx.strokeStyle = '#9b7a3e'; ctx.lineWidth = wd; ctx.stroke(); ctx.strokeStyle = 'rgba(255,240,200,.25)'; ctx.lineWidth = wd * 0.3; ctx.stroke(); };
  bark([[cx - 30, B - 120], [cx - 80, B - 200], [cx - 130, B - 260], [cx - 165, B - 420]], 14);   // rama de la barca
  bark([[cx - 20, B - 120], [cx - 90, B - 140], [cx - 140, B - 170], [cx - 175, B - 210]], 18);   // rama izquierda
  bark([[cx + 40, B - 130], [cx + 110, B - 150], [cx + 150, B - 200], [cx + 175, B - 250]], 17);   // rama derecha
  ctx.fillStyle = '#9b7a3e'; ctx.strokeStyle = '#4a3216'; ctx.lineWidth = 3;   // tronco ancho que se abre en varios
  ctx.beginPath(); ctx.moveTo(cx - 95, B - 10); ctx.bezierCurveTo(cx - 60, B - 60, cx - 75, B - 140, cx - 55, B - 230); ctx.lineTo(cx + 55, B - 230); ctx.bezierCurveTo(cx + 70, B - 140, cx + 70, B - 60, cx + 110, B - 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(74,50,22,.55)'; ctx.lineWidth = 2.5; for (let k = 0; k < 5; k++) { const bx = cx - 45 + k * 22; ctx.beginPath(); ctx.moveTo(bx, B - 20); ctx.bezierCurveTo(bx - 8, B - 90, bx + 10, B - 150, bx - 2, B - 225); ctx.stroke(); }
  for (const [hx, hy] of [[cx - 22, B - 170], [cx + 26, B - 150]]) { hell(hx, hy, 9, 16, 0, '#3a2810', '#2a1d0b', 2); }   // huecos del tronco
  // copa colgante (como un sauce): cúpula y mechones que cuelgan
  const drape = (dcx, top, wd, bot, seed) => {
    const r2 = lmRnd(seed), hw = wd / 2, n = Math.max(6, Math.floor(wd / 16));
    ctx.save(); ctx.beginPath(); ctx.moveTo(dcx - hw, bot - 20); ctx.bezierCurveTo(dcx - hw - 4, top + wd * 0.6, dcx - hw * 0.8, top, dcx, top); ctx.bezierCurveTo(dcx + hw * 0.8, top, dcx + hw + 4, top + wd * 0.6, dcx + hw, bot - 20);
    for (let k = n; k >= 0; k--) { const fx = dcx - hw + wd * k / n, d = bot + (r2() - 0.3) * 30; ctx.quadraticCurveTo(fx + wd / n * 0.5, d + 10, fx, d - 6 - r2() * 8); }
    ctx.closePath(); ctx.fillStyle = G1; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
    for (let k = 0; k < n + 2; k++) { const fx = dcx - hw + wd * (k + r2() * 0.6) / n, len = (bot - top) * (0.5 + r2() * 0.5); ctx.fillStyle = k % 2 ? G2 : 'rgba(61,158,47,.6)'; ctx.beginPath(); ctx.moveTo(fx - 4, bot + 30); ctx.quadraticCurveTo(fx - 7, bot - len * 0.5, fx, bot - len); ctx.quadraticCurveTo(fx + 7, bot - len * 0.5, fx + 6, bot + 30); ctx.closePath(); ctx.fill(); }   // pliegues oscuros
    ctx.fillStyle = G3; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(dcx - hw * 0.35, top + (bot - top) * 0.25, hw * 0.25, (bot - top) * 0.2, -0.3, 0, TAU); ctx.fill(); ctx.restore();   // brillo
  };
  const win = (wx, wy, tall) => { hrect(wx - 6, wy - 3, 12, tall || 16, '#3b6fb6', '#4a2e12', 2, 1); hpoly([[wx - 9, wy - 3], [wx, wy - 10], [wx + 9, wy - 3]], '#6b7280', '#374151', 1.2); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(wx - 4, wy, 2, (tall || 16) - 6); };
  const door = (wx, wy) => { hrect(wx - 7, wy - 4, 14, 22, '#7c3a1a', '#3a1a08', 2, 2); hpoly([[wx - 10, wy - 4], [wx, wy - 12], [wx + 10, wy - 4]], '#6b7280', '#374151', 1.2); hcirc(wx + 3, wy + 8, 1.5, '#fbbf24'); };
  const bridge = (x0, y0, x1, y1) => { const sag = 18, n = 9; ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2; for (const o of [-8, 0]) { ctx.beginPath(); ctx.moveTo(x0, y0 + o); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag + o, x1, y1 + o); ctx.stroke(); }
    for (let k = 0; k <= n; k++) { const f = k / n, px = x0 + (x1 - x0) * f, py = y0 + (y1 - y0) * f + sag * 4 * f * (1 - f); hrect(px - 2.5, py - 1, 5, 6, '#c8873f', '#6b4423', 1, 1); ctx.strokeStyle = '#8a5a2b'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 8); ctx.stroke(); } };
  // cápsulas de detrás (izquierda y derecha alta) y la copa grande
  drape(cx - 178, B - 395, 98, B - 175, 5); win(cx - 200, B - 330); door(cx - 160, B - 340);
  drape(cx + 182, B - 435, 88, B - 215, 9); win(cx + 182, B - 380);
  ctx.strokeStyle = '#78716c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + 182, B - 435); ctx.lineTo(cx + 182, B - 478); ctx.stroke(); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(cx + 182, B - 478); ctx.quadraticCurveTo(cx + 200, B - 478 + Math.sin(t * 5) * 3, cx + 214, B - 472); ctx.lineTo(cx + 204, B - 466); ctx.lineTo(cx + 212, B - 460); ctx.quadraticCurveTo(cx + 196, B - 462, cx + 182, B - 464); ctx.closePath(); ctx.fill();   // bandera roja
  { ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2810'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx + 60, B - 560); ctx.quadraticCurveTo(cx + 75, B - 600, cx + 105, B - 600); ctx.lineTo(cx + 105, B - 640); ctx.stroke(); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 5; ctx.stroke(); hell(cx + 105, B - 644, 8, 5, 0, '#8b5a2b', '#3a2810', 2);   // tubería con humo
    for (let k = 0; k < 3; k++) { const ph = (t * 0.3 + k / 3) % 1; ctx.fillStyle = `rgba(226,232,240,${0.6 * (1 - ph)})`; circle(cx + 105 + ph * 40, B - 655 - ph * 50, 8 + ph * 14); ctx.fill(); } }
  drape(cx, B - 600, 210, B - 245, 2); win(cx + 55, B - 520, 26); win(cx - 70, B - 420);
  bridge(cx - 140, B - 300, cx - 92, B - 290); bridge(cx + 92, B - 340, cx + 145, B - 345);
  // la barca con sombrilla y telescopio en lo alto de la rama
  { const bx = cx - 175, by = B - 430; ctx.beginPath(); ctx.moveTo(bx - 42, by - 10); ctx.lineTo(bx + 42, by - 14); ctx.quadraticCurveTo(bx + 36, by + 10, bx + 20, by + 12); ctx.lineTo(bx - 30, by + 12); ctx.quadraticCurveTo(bx - 40, by + 4, bx - 42, by - 10); ctx.closePath(); ctx.fillStyle = '#f5f0e6'; ctx.fill(); ctx.strokeStyle = '#3a2810'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(bx - 34, by + 3, 64, 5);
    ctx.strokeStyle = '#78716c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + 6, by - 12); ctx.lineTo(bx + 4, by - 62); ctx.stroke();
    for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#facc15' : '#f97316'; ctx.beginPath(); ctx.moveTo(bx + 4, by - 66); ctx.lineTo(bx - 34 + k * 13, by - 50 + Math.abs(k - 2.5) * 1.5); ctx.lineTo(bx - 21 + k * 13, by - 50 + Math.abs(k - 1.5) * 1.5); ctx.closePath(); ctx.fill(); } hcirc(bx + 4, by - 66, 3, '#78716c');
    ctx.save(); ctx.translate(bx - 18, by - 22); ctx.rotate(-0.4); hrect(-2, -3, 18, 6, '#1f2937', '#000', 1, 2); ctx.restore(); ctx.strokeStyle = '#1f2937'; ctx.beginPath(); ctx.moveTo(bx - 14, by - 18); ctx.lineTo(bx - 18, by - 10); ctx.lineTo(bx - 10, by - 10); ctx.stroke(); }
  // cápsula pequeña de delante y la calabaza naranja colgando
  drape(cx + 95, B - 365, 82, B - 175, 13); win(cx + 82, B - 300, 22); win(cx + 112, B - 290); hpoly([[cx + 88, B - 368], [cx + 95, B - 384], [cx + 102, B - 368]], '#f8fafc', '#94a3b8', 1);
  { const gx = cx + 185, gy = B - 135 + Math.sin(t * 1.5) * 2; ctx.strokeStyle = '#3a2810'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + 175, B - 215); ctx.lineTo(gx, gy - 24); ctx.stroke(); hell(gx, gy, 14, 18, 0, '#f59e0b', '#7c2d12', 2); hcirc(gx, gy + 2, 6, '#7c2d12'); hrect(gx - 3, gy - 26, 6, 8, '#7c2d12'); }
  // plataforma con barandilla alrededor del tronco
  hrect(cx - 110, B - 200, 175, 12, '#c8873f', '#6b4423', 2, 2); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 108, B - 222); ctx.lineTo(cx + 62, B - 222); ctx.stroke(); for (let k = 0; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(cx - 108 + k * 21, B - 200); ctx.lineTo(cx - 108 + k * 21, B - 222); ctx.stroke(); }
  for (const [mx, my] of [[cx - 70, B - 175], [cx - 58, B - 168], [cx - 80, B - 165]]) { hrect(mx - 1.5, my, 3, 8, '#fef3c7'); hell(mx, my, 7, 4, 0, '#facc15', '#a16207', 1); }   // setas en el tronco
  // la cabaña de la base: paredes de tablones y tejados grises de tejas
  const hx = cx - 95, hy = B - 95, hw = 190, hh = 90;
  const gw = ctx.createLinearGradient(hx, 0, hx + hw, 0); gw.addColorStop(0, '#a8643a'); gw.addColorStop(1, '#7a4423'); hrect(hx, hy, hw, hh, gw, '#3a1e0c', 3, 0);
  ctx.strokeStyle = 'rgba(58,30,12,.6)'; ctx.lineWidth = 1.5; for (let k = 1; k < 9; k++) { ctx.beginPath(); ctx.moveTo(hx + k * hw / 9, hy); ctx.lineTo(hx + k * hw / 9, hy + hh); ctx.stroke(); }
  for (const [rx, ry, rw, rh] of [[hx - 14, hy + 8, 100, 62], [hx + 70, hy - 6, 120, 72], [hx + 40, hy - 30, 70, 50]]) {
    hpoly([[rx, ry + rh * 0.55], [rx + rw / 2, ry - rh * 0.45], [rx + rw, ry + rh * 0.55]], '#5f6b7a', '#1f2937', 2.5);
    ctx.save(); ctx.beginPath(); ctx.moveTo(rx, ry + rh * 0.55); ctx.lineTo(rx + rw / 2, ry - rh * 0.45); ctx.lineTo(rx + rw, ry + rh * 0.55); ctx.closePath(); ctx.clip(); ctx.strokeStyle = 'rgba(15,23,42,.45)'; ctx.lineWidth = 1.5; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(rx - 10, ry - rh * 0.4 + k * 9); ctx.lineTo(rx + rw + 10, ry - rh * 0.4 + k * 9); ctx.stroke(); } ctx.restore(); }
  hrect(cx + 30, hy + 40, 24, hh - 40, '#5b2e12', '#2a1408', 2.5, 2); hcirc(cx + 48, hy + 66, 2, '#fbbf24');
  const glow = 0.85 + 0.15 * Math.sin(t * 2); hrect(cx - 50, hy + 40, 26, 22, `rgba(125,211,252,${glow})`, '#3a1e0c', 2.5, 1); ctx.beginPath(); ctx.moveTo(cx - 37, hy + 40); ctx.lineTo(cx - 37, hy + 62); ctx.stroke();
  for (let k = 0; k < 9; k++) hell(hx + 6 + k * 22, B + 2, 10, 5, 0, '#a8a29e', '#57534e', 1);   // piedras de la base
  for (const [px, py, s] of [[cx - 130, B - 8, 1], [cx - 150, B - 20, 0.8], [cx + 105, B - 30, 0.9]]) for (let k = 0; k < 4; k++) { ctx.fillStyle = '#2f7d32'; ctx.beginPath(); ctx.ellipse(px + (k - 1.5) * 7 * s, py - 10 * s, 4 * s, 14 * s, (k - 1.5) * 0.25, 0, TAU); ctx.fill(); }   // matorrales
}
// --- Reino Helado: montaña de hielo con el castillo tallado (torres de hielo, puerta con carámbanos)
function lmIceCastle(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h;
  lmShadowEll(cx + 20, B - 8, w.w * 0.6, 50, 0.3);
  const peak = [cx + 10, y - 150], L = [x - 10, B], Rr = [x + w.w + 10, B];
  const facets = [[L, [x + 60, y + 60], [cx - 70, y - 40], [cx - 20, B - 40]], [[cx - 70, y - 40], peak, [cx - 20, B - 40]], [peak, [cx + 90, y - 10], [cx + 60, B - 30], [cx - 20, B - 40]], [[cx + 90, y - 10], [x + w.w - 40, y + 70], Rr, [cx + 60, B - 30]], [L, [cx - 20, B - 40], [cx + 60, B - 30], Rr]];
  const cols = ['#93c5fd', '#bfdbfe', '#3b82f6', '#2563eb', '#60a5fa'];
  facets.forEach((f, i) => hpoly(f, cols[i], '#1e3a8a', 2.5));
  hpoly([[cx - 70, y - 40], peak, [cx + 90, y - 10], [cx + 40, y - 40], [cx + 10, y - 70], [cx - 30, y - 30]], '#f8fafc', '#94a3b8', 1.5);   // nieve en la cumbre
  hpoly([[x + 60, y + 60], [x + 90, y + 40], [x + 110, y + 70], [x + 80, y + 80]], '#f1f5f9');
  // torres de hielo
  for (const [tx, tb, R, H] of [[x + 92, y + 120, 24, 120], [x + w.w - 92, y + 130, 24, 110], [cx + 10, y + 40, 30, 150]]) {
    lmCyl(tx, tb, R, H, '#bae6fd', '#0c4a6e'); lmArchWin(tx - 7, tb - H * 0.6, 14, 24, '#1e3a8a', '#0c4a6e'); lmCone(tx, tb - H + 2, R + 6, 70, '#e0f2fe', '#7dd3fc', '#0c4a6e', 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 3 + tx)})`; ctx.beginPath(); const sx = tx - R * 0.5, sy = tb - H * 0.8; ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 2, sy - 2); ctx.lineTo(sx + 7, sy); ctx.lineTo(sx + 2, sy + 2); ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 2, sy + 2); ctx.lineTo(sx - 7, sy); ctx.lineTo(sx - 2, sy - 2); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // puerta en arco con carámbanos
  const dx = cx - 40, dy = B - 120; ctx.beginPath(); ctx.moveTo(dx, B - 20); ctx.lineTo(dx, dy + 40); ctx.arc(cx, dy + 40, 40, Math.PI, 0); ctx.lineTo(dx + 80, B - 20); ctx.closePath(); ctx.fillStyle = '#0f1e46'; ctx.fill(); ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#e0f2fe'; for (let k = 0; k < 8; k++) { const ix = dx + 4 + k * 10; ctx.beginPath(); ctx.moveTo(ix - 4, dy + 30 - Math.sin((k + 0.5) / 8 * Math.PI) * 30); ctx.lineTo(ix + 4, dy + 30 - Math.sin((k + 0.5) / 8 * Math.PI) * 30); ctx.lineTo(ix, dy + 46 + (k % 3) * 8 - Math.sin((k + 0.5) / 8 * Math.PI) * 30); ctx.closePath(); ctx.fill(); }
  hpoly([[cx - 22, dy - 26], [cx - 14, dy - 46], [cx - 6, dy - 32], [cx, dy - 52], [cx + 6, dy - 32], [cx + 14, dy - 46], [cx + 22, dy - 26]], '#facc15', '#a16207', 2); hcirc(cx, dy - 34, 4, '#ef4444');   // corona sobre la puerta
  for (let k = 0; k < 4; k++) hpoly([[cx - 60 + k * 40, B - 6], [cx - 50 + k * 40, B - 26 - (k % 2) * 10], [cx - 42 + k * 40, B - 6]], '#e0f2fe', '#7dd3fc', 1.2);
}
// --- Casa de Marceline: casita de madera en la boca de una cueva
function lmMarceline(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h;
  lmShadowEll(cx + 14, B - 6, w.w * 0.6, 40, 0.3);
  ctx.fillStyle = '#292524'; ctx.beginPath(); ctx.moveTo(x - 40, B); ctx.quadraticCurveTo(x - 50, y - 120, cx, y - 140); ctx.quadraticCurveTo(x + w.w + 50, y - 120, x + w.w + 40, B); ctx.closePath(); ctx.fill();   // boca de la cueva
  const R = lmRnd(9); for (let k = 0; k < 16; k++) { const a = Math.PI + k / 15 * Math.PI, rx = cx + Math.cos(a) * (w.w / 2 + 40), ry = B - 20 + Math.sin(a) * (w.h / 2 + 150); hell(rx, ry, 30 + R() * 20, 24 + R() * 12, R(), ['#57534e', '#78716c', '#44403c'][k % 3], '#1c1917', 2); }
  for (let k = 0; k < 6; k++) hpoly([[cx - 120 + k * 48, y - 110 + Math.abs(k - 2.5) * 16], [cx - 112 + k * 48, y - 70 + Math.abs(k - 2.5) * 16], [cx - 104 + k * 48, y - 110 + Math.abs(k - 2.5) * 16]], '#57534e');   // estalactitas
  const hx = x + 20, hy = y + 10, hw = w.w - 40, hh = w.h - 40;
  const gw = ctx.createLinearGradient(hx, 0, hx + hw, 0); gw.addColorStop(0, '#a78bfa'); gw.addColorStop(1, '#6d28d9'); hrect(hx, hy, hw, hh, gw, '#2e1065', 3, 0);
  ctx.strokeStyle = 'rgba(46,16,101,.4)'; ctx.lineWidth = 1.5; for (let k = 1; k < hh / 14; k++) { ctx.beginPath(); ctx.moveTo(hx, hy + k * 14); ctx.lineTo(hx + hw, hy + k * 14); ctx.stroke(); }
  hpoly([[hx - 22, hy + 10], [cx, hy - 80], [hx + hw + 22, hy + 10]], '#4c1d95', '#1e0b47', 3); ctx.strokeStyle = 'rgba(0,0,0,.3)'; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(hx - 22 + k * 15, hy + 10 - k * 15); ctx.lineTo(hx + hw + 22 - k * 15, hy + 10 - k * 15); ctx.stroke(); }
  hrect(hx + hw - 50, hy - 70, 22, 50, '#78716c', '#292524', 2, 0); for (let k = 0; k < 3; k++) { const ph = (t * 0.4 + k / 3) % 1; ctx.fillStyle = `rgba(214,211,209,${0.5 * (1 - ph)})`; circle(hx + hw - 39 + Math.sin(t + k) * 6, hy - 80 - ph * 60, 8 + ph * 12); ctx.fill(); }
  const glow = 0.8 + 0.2 * Math.sin(t * 2.3); for (const wx of [hx + 22, hx + hw - 66]) { hrect(wx, hy + 30, 44, 40, `rgba(254,243,199,${glow})`, '#2e1065', 3, 3); ctx.strokeStyle = '#2e1065'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(wx + 22, hy + 30); ctx.lineTo(wx + 22, hy + 70); ctx.moveTo(wx, hy + 50); ctx.lineTo(wx + 44, hy + 50); ctx.stroke(); hrect(wx - 6, hy + 72, 56, 8, '#ef4444', '#7f1d1d', 1.5, 2); }
  hrect(cx - 20, B - 86, 40, 56, '#3b0764', '#1e0b47', 3, 4); hcirc(cx + 11, B - 58, 3, '#facc15');
  hrect(cx - 50, B - 32, 100, 10, '#78350f', '#451a03', 2, 2); hrect(cx - 40, B - 22, 80, 10, '#92400e', '#451a03', 2, 2);   // escalones
  ctx.save(); ctx.translate(hx + hw + 10, B - 50); ctx.rotate(-0.4); hrect(-5, -60, 10, 60, '#7f1d1d', '#450a0a', 2, 2); hpoly([[-16, -70], [0, -96], [16, -70], [8, -56], [-8, -56]], '#dc2626', '#450a0a', 2); ctx.restore();   // el hacha-bajo apoyado
}
// --- Reino de Fuego: volcán con cráter de lava, coladas, humo y brasas
function lmVolcano(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h, top = y - 90, cw = 70;
  lmShadowEll(cx + 20, B - 10, w.w * 0.65, 50, 0.35);
  const g = ctx.createLinearGradient(x, 0, x + w.w, 0); g.addColorStop(0, '#9a3412'); g.addColorStop(0.4, '#7c2d12'); g.addColorStop(1, '#3b0a05');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 20, B); ctx.quadraticCurveTo(x + 40, B - 60, cx - cw, top + 10); ctx.lineTo(cx + cw, top + 10); ctx.quadraticCurveTo(x + w.w - 40, B - 60, x + w.w + 20, B); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a0a05'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 3; for (let k = 0; k < 9; k++) { const f = (k + 0.5) / 9; ctx.beginPath(); ctx.moveTo(cx - cw + f * cw * 2, top + 16); ctx.quadraticCurveTo(cx - cw * 1.6 + f * cw * 3.2, B - 80, x - 10 + f * (w.w + 20), B - 4); ctx.stroke(); }   // surcos de la ladera
  ctx.strokeStyle = 'rgba(253,186,116,.12)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - cw + k * 12, top + 20); ctx.quadraticCurveTo(x + 40 + k * 20, B - 80, x + k * 30, B - 6); ctx.stroke(); }
  // cráter
  hell(cx, top + 10, cw + 6, 22, 0, '#2a0a05'); const lg = ctx.createRadialGradient(cx, top + 10, 4, cx, top + 10, cw); lg.addColorStop(0, '#fef9c3'); lg.addColorStop(0.35, '#fde047'); lg.addColorStop(0.7, '#f97316'); lg.addColorStop(1, '#b91c1c'); hell(cx, top + 12, cw - 4, 16, 0, lg);
  for (let k = 0; k < 4; k++) { const bx = cx - 40 + k * 26, ph = (t * 1.3 + k * 0.37) % 1; hcirc(bx, top + 12 - ph * 8, 5 * (1 - ph) + 1, `rgba(254,240,138,${1 - ph})`); }
  // coladas de lava que bajan brillando
  for (const [sx, ex, w0] of [[-30, -150, 14], [20, 70, 11], [45, 150, 9]]) { ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = '#f97316'; ctx.shadowBlur = 14; const gl = ctx.createLinearGradient(0, top, 0, B); gl.addColorStop(0, '#fde047'); gl.addColorStop(0.5, '#f97316'); gl.addColorStop(1, '#b91c1c');
    ctx.strokeStyle = gl; ctx.lineWidth = w0; ctx.beginPath(); ctx.moveTo(cx + sx, top + 20); ctx.bezierCurveTo(cx + sx * 1.6, top + 80, cx + ex * 0.6, B - 90, cx + ex, B - 4); ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(254,249,195,.7)'; ctx.lineWidth = w0 * 0.3; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -t * 30; ctx.stroke(); ctx.restore(); }
  // humo y brasas
  for (let k = 0; k < 6; k++) { const ph = (t * 0.25 + k / 6) % 1; ctx.fillStyle = `rgba(68,64,60,${0.55 * (1 - ph)})`; circle(cx + Math.sin(t * 0.7 + k * 2) * 20 + ph * 40, top - 10 - ph * 170, 20 + ph * 36); ctx.fill(); }
  for (let k = 0; k < 10; k++) { const ph = (t * 0.6 + k * 0.1) % 1; ctx.fillStyle = `rgba(251,146,60,${1 - ph})`; circle(cx - 50 + ((k * 37) % 100) + Math.sin(t * 3 + k) * 8, top - ph * 150, 2.5); ctx.fill(); }
  for (const [rx, ry, rr] of [[x + 20, B - 14, 16], [x + w.w - 30, B - 10, 20], [x + 70, B - 4, 11]]) { hell(rx, ry, rr, rr * 0.7, 0, '#44403c', '#1c1917', 2); hell(rx - rr * 0.3, ry - rr * 0.3, rr * 0.4, rr * 0.25, 0, '#78716c'); }
}
// --- Sanctum: palacio de piedra clara con pórtico de columnas, cúpula dorada y estandartes
function lmPalace(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h;
  lmShadowEll(cx + 14, B - 6, w.w * 0.75, 36, 0.3);
  lmCyl(cx, y + 30, 60, 50, '#e2e8f0', '#64748b'); ctx.beginPath(); ctx.ellipse(cx, y - 20, 62, 62, 0, Math.PI, 0); ctx.closePath(); const gd = ctx.createRadialGradient(cx - 20, y - 60, 4, cx, y - 20, 64); gd.addColorStop(0, '#fef3c7'); gd.addColorStop(0.5, '#eab308'); gd.addColorStop(1, '#854d0e'); ctx.fillStyle = gd; ctx.fill(); ctx.strokeStyle = '#713f12'; ctx.lineWidth = 2.5; ctx.stroke();
  hcirc(cx, y - 86, 6, '#fde047', '#713f12', 1.5);
  const gw = ctx.createLinearGradient(x, 0, x + w.w, 0); gw.addColorStop(0, '#f8fafc'); gw.addColorStop(1, '#cbd5e1'); hrect(x - 10, y + 20, w.w + 20, w.h - 30, gw, '#64748b', 3, 0);
  for (let k = 0; k < 6; k++) lmArchWin(x + 2 + k * (w.w - 4) / 6 + 6, y + 36, 16, 30, '#bae6fd', '#64748b');
  hpoly([[x - 20, y + 84], [cx, y + 40], [x + w.w + 20, y + 84]], '#f1f5f9', '#64748b', 3); hcirc(cx, y + 70, 12, '#fb7185', '#9f1239', 2); hcirc(cx, y + 70, 5, '#fde68a');   // frontón con el símbolo
  hrect(x - 20, y + 84, w.w + 40, 10, '#e2e8f0', '#64748b', 2, 0);
  for (let k = 0; k < 6; k++) { const px = x - 6 + k * (w.w + 12) / 5; const gc = ctx.createLinearGradient(px - 7, 0, px + 7, 0); gc.addColorStop(0, '#fff'); gc.addColorStop(1, '#94a3b8'); hrect(px - 7, y + 94, 14, B - y - 110, gc, '#64748b', 1.5, 0); hrect(px - 10, B - 18, 20, 6, '#e2e8f0', '#64748b', 1.2, 0); }
  for (const s of [-1, 1]) { const bx = cx + s * 46; hrect(bx - 10, y + 100, 20, 54, '#b91c1c', '#7f1d1d', 1.5, 0); hpoly([[bx - 10, y + 154], [bx, y + 146], [bx + 10, y + 154], [bx + 10, y + 162], [bx - 10, y + 162]], '#b91c1c'); hcirc(bx, y + 120, 5, '#fde68a'); }
  for (let k = 0; k < 3; k++) hrect(x - 30 + k * 10, B - 12 + k * 6, w.w + 60 - k * 20, 7, k % 2 ? '#e2e8f0' : '#cbd5e1', '#64748b', 1.2, 0);   // escalinata
}
function drawLandmark(w, x, y) {
  const t = game.t;
  if (w.lm === 'castle') lmCandyCastle(w, x, y, t);
  else if (w.lm === 'ice') lmIceCastle(w, x, y, t);
  else if (w.lm === 'fort') lmTreeFort(w, x, y, t);
  else if (w.lm === 'house') lmMarceline(w, x, y, t);
  else if (w.lm === 'fire') lmVolcano(w, x, y, t);
  else if (w.lm === 'palace') lmPalace(w, x, y, t);
}
// =============================================================== fusiones: sprites con el mismo estilo que los personajes
Object.assign(HEROES, {
  f_gogeta: { head: SKIN.claro, suit: '#111827', line: '#facc15', fist: SKIN.claro,   // chaleco negro con ribete dorado, fajín azul y pelo dorado
    back(g) { const r = g.r, w = Math.sin(g.t * 9) * 3; hell(-r * 0.5, 0, r * 1.05, r * 1.08, 0, '#111827', '#facc15', 1.5); hell(-r * 0.75, 0, r * 0.55, r * 1.0, 0, '#2563eb', '#1e3a8a', 1.5);
      hpoly([[-r * 0.9, -4], [-r * 1.6, -6 + w], [-r * 1.75, w * 1.5], [-r * 1.55, 6 + w], [-r * 0.9, 5]], '#2563eb', '#1e3a8a', 1.2); },
    weapon(g) { const b = g.rc * 4; for (const s of [-1, 1]) { hrect(6 - b, s * g.r * 0.68 - 3.5, 7, 7, '#111827', '#facc15', 1); hhand(13 - b, s * g.r * 0.6, SKIN.claro); } },
    top(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(-3, 0, r + 7, 'rgba(250,204,21,.22)'); ctx.restore(); spikyHair(r, '#facc15', 7, 0.42, 1.25, '#a16207', 1.5); hpoly([[r * 0.55, r * 0.1], [r * 0.15, -r * 0.15], [r * 0.25, r * 0.3]], '#fde047', '#a16207', 1); },
    face(g) { heyes(g.r, g.o, '#0d9488', 2.4, 0.52, 0.3); ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(g.r * 0.42, s * g.r * 0.18); ctx.lineTo(g.r * 0.5, s * g.r * 0.42); ctx.stroke(); } } },
  f_vegito: { head: SKIN.claro, suit: '#1d4ed8', line: '#0b1f5c', fist: '#f8fafc',   // traje azul, fajín naranja, guantes blancos, pendientes Potara
    back(g) { const r = g.r, w = Math.sin(g.t * 9) * 3; hell(-r * 0.5, 0, r * 1.05, r * 1.08, 0, '#1d4ed8', '#0b1f5c', 1.5); hell(-r * 0.75, 0, r * 0.55, r * 1.0, 0, '#f97316', '#9a3412', 1.5); hpoly([[-r * 0.9, -4], [-r * 1.6, -6 + w], [-r * 1.75, w * 1.5], [-r * 1.55, 6 + w], [-r * 0.9, 5]], '#f97316', '#9a3412', 1.2); },
    weapon(g) { const b = g.rc * 4; for (const s of [-1, 1]) hhand(12 - b, s * g.r * 0.62, '#f8fafc', '#94a3b8', 4.5); },
    top(g) { const r = g.r; ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(-3, 0, r + 7, 'rgba(250,204,21,.22)'); ctx.restore(); spikyHair(r, '#facc15', 5, 0.5, 1.15, '#a16207', 1.5); hpoly([[r * 0.7, -r * 0.05], [r * 0.2, -r * 0.3], [r * 0.3, r * 0.05]], '#fde047', '#a16207', 1);
      for (const s of [-1, 1]) { hcirc(r * 0.05, s * r * 1.02, 3.2, '#facc15', '#a16207', 1); hcirc(r * 0.05, s * r * 1.02, 1.3, '#f97316'); } },
    face(g) { heyes(g.r, g.o, '#0d9488', 2.4, 0.52, 0.3); } },
  f_jakefinn: { head: '#f5b324', suit: '#f5b324', line: '#a16207', fist: '#f5b324',   // Jake estirado como una armadura gigante y Finn dentro, asomando el gorro
    back(g) { const r = g.r, w = Math.sin(g.t * 7) * 0.4; ctx.strokeStyle = '#d4930f'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.quadraticCurveTo(-r * 1.6, r * w, -r * 2.1, r * 0.4 * w); ctx.stroke();
      for (const s of [-1, 1]) hell(-r * 0.1, s * r * 0.95, r * 0.7, r * 0.5, 0, '#f5b324', '#a16207', 2); },
    weapon(g) { const b = g.rc * 5, fz = g.o.pl && g.o.pl.fusFrenzy > 0, sz = g.r * (fz ? 0.62 : 0.5); for (const s of [-1, 1]) { const px = g.r * 0.85 - b + (fz ? Math.sin(g.t * 30 + s) * 4 : 0); ctx.strokeStyle = '#a16207'; ctx.lineWidth = g.r * 0.42; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, s * g.r * 0.95); ctx.lineTo(px, s * g.r * 0.9); ctx.stroke(); ctx.strokeStyle = '#f5b324'; ctx.lineWidth = g.r * 0.34; ctx.stroke(); drawFist(px + sz * 0.5, s * g.r * 0.9, 0, sz, '#f5b324'); } },
    top(g) { const r = g.r; for (const s of [-1, 1]) hell(-r * 0.35, s * r * 0.85, r * 0.45, r * 0.25, s * 0.5, '#d97706', '#92400e', 1.2);
      hcirc(-r * 0.12, 0, r * 0.46, '#f8fafc', '#94a3b8', 1.5); for (const s of [-1, 1]) hcirc(-r * 0.3, s * r * 0.36, r * 0.13, '#f8fafc', '#94a3b8', 1.2);   // gorro de oso de Finn
      hell(r * 0.08, 0, r * 0.18, r * 0.26, 0, SKIN.claro); for (const s of [-1, 1]) hcirc(r * 0.14, s * r * 0.1, 1.3, '#111'); },
    face(g) { const r = g.r; hell(r * 0.78, 0, r * 0.26, r * 0.42, 0, '#fcd34d', '#a16207', 1); for (const s of [-1, 1]) { hcirc(r * 0.52, s * r * 0.42, r * 0.17, '#fff', '#111', 1.2); hcirc(r * 0.57, s * r * 0.42, r * 0.08, '#111'); } hell(r * 0.98, 0, 2.6, 3.4, 0, '#111'); } },
  f_claudegpt: { head: '#f5f0e8', suit: '#d97757', line: '#1f2937', fist: '#f8fafc',   // mitad Claude (naranja, chispa) y mitad ChatGPT (negro, nudo verde)
    back(g) { const r = g.r; ctx.save(); ctx.beginPath(); ctx.rect(-r * 2, 0, r * 4, r * 2); ctx.clip(); hell(-r * 0.15, 0, r * 1.05, r * 1.0, 0, '#0f172a', '#10a37f', 2); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(-r * 2, -r * 2, r * 4, r * 2); ctx.clip(); hell(-r * 0.15, 0, r * 1.05, r * 1.0, 0, '#d97757', '#7c2d12', 2); ctx.restore(); },
    weapon(g) { hhand(12, -g.r * 0.62, '#d97757', '#7c2d12', 4.5); hhand(12, g.r * 0.62, '#10a37f', '#064e3b', 4.5); },
    top(g) { const r = g.r, t = g.t; ctx.save(); ctx.beginPath(); ctx.rect(-r, 0, r * 2, r); ctx.clip(); hcirc(0, 0, r, '#0f172a'); ctx.strokeStyle = '#10a37f'; ctx.lineWidth = 2.2; for (let k = 0; k < 6; k++) { const aa = k * Math.PI / 3 - t * 0.5; ctx.beginPath(); ctx.ellipse(-r * 0.25 + Math.cos(aa) * r * 0.2, r * 0.3 + Math.sin(aa) * r * 0.2, r * 0.36, r * 0.15, aa + 0.6, 0, TAU); ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(-r, -r, r * 2, r); ctx.clip(); ctx.strokeStyle = '#d97757'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let k = 0; k < 8; k++) { const aa = k * Math.PI / 4 + t * 0.6; ctx.beginPath(); ctx.moveTo(-r * 0.25, -r * 0.3); ctx.lineTo(-r * 0.25 + Math.cos(aa) * r * 0.4, -r * 0.3 + Math.sin(aa) * r * 0.4); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r * 0.3, 0); ctx.stroke(); },
    face(g) { const r = g.r; hcirc(r * 0.6, -r * 0.3, 2.6, '#7c2d12'); hrect(r * 0.5, r * 0.22, 6, 3, '#10a37f'); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(r * 0.72, 0, 3, -1.1, 1.1); ctx.stroke(); } },
});
const FUS_C = { gogeta: { id: 'f_gogeta', r: 17, color: '#a78bfa', kind: 'melee' }, vegito: { id: 'f_vegito', r: 17, color: '#38bdf8', kind: 'melee' }, jakefinn: { id: 'f_jakefinn', r: 22, color: '#facc15', kind: 'melee' }, claudegpt: { id: 'f_claudegpt', r: 17, color: '#d97757', kind: 'gun' } };
// =============================================================== detalles del suelo para los mapas que se veían vacíos
const DECOR_B = new Set(['bosque', 'pantano', 'cristal', 'cementerio', 'nieve', 'desierto']);
function drawBiomeDecor(cx, cy) {
  const B = curBiome; if (!DECOR_B.has(B) || OPT.fx === 'bajo') return;
  const C = 130, i0 = Math.floor(cx / C) - 1, j0 = Math.floor(cy / C) - 1, i1 = Math.ceil((cx + VW) / C) + 1, j1 = Math.ceil((cy + VH) / C) + 1, t = game.t;
  ctx.save(); ctx.translate(-cx, -cy); ctx.lineCap = 'round';
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const x = i * C + ooH(i, j, 1) * C, y = j * C + ooH(i, j, 2) * C, r = ooH(i, j, 3), r2 = ooH(i, j, 4), r3 = ooH(i, j, 5);
    if (B === 'bosque') {
      if (r < 0.3) { ctx.fillStyle = 'rgba(132,204,22,.10)'; ctx.beginPath(); ctx.ellipse(x, y, 50 + r2 * 40, 24 + r3 * 14, r * 3, 0, TAU); ctx.fill(); }   // claros de musgo
      for (let k = 0; k < 3; k++) { const gx = x + ooH(i, j, 10 + k) * 90 - 45, gy = y + ooH(i, j, 20 + k) * 90 - 45; ctx.strokeStyle = k % 2 ? '#2f6b2a' : '#3f8a35'; ctx.lineWidth = 2; ctx.beginPath(); for (const d of [-0.6, 0, 0.6]) { ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + d * 4, gy - 6, gx + d * 9 + Math.sin(t * 1.5 + gx) * 1.2, gy - 11); } ctx.stroke(); }
      if (r2 < 0.25) for (let k = 0; k < 5; k++) { const fx = x + Math.cos(k * 1.3) * 12, fy = y + Math.sin(k * 2.1) * 9; ctx.fillStyle = r3 < 0.5 ? '#f8fafc' : '#fde047'; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.arc(fx + Math.cos(q * 1.26) * 2.4, fy + Math.sin(q * 1.26) * 2.4, 1.7, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(fx, fy, 1.3, 0, TAU); ctx.fill(); }   // florecillas
      else if (r2 < 0.45) for (let k = 0; k < 4; k++) { ctx.fillStyle = ['#b45309', '#ca8a04', '#9a3412', '#a16207'][k]; ctx.save(); ctx.translate(x + k * 9 - 14, y + Math.sin(k * 3) * 8); ctx.rotate(k + r * 5); ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, TAU); ctx.fill(); ctx.restore(); }   // hojas caídas
      else if (r2 > 0.95) { hrect(x - 2, y - 2, 4, 9, '#f5f5f4', '#a8a29e', 1, 2); ctx.beginPath(); ctx.ellipse(x, y - 3, 8, 5, 0, Math.PI, 0); ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.fillStyle = '#fff'; circle(x - 3, y - 5, 1.2); ctx.fill(); circle(x + 2, y - 6, 1.2); ctx.fill(); }   // seta
    } else if (B === 'pantano') {
      if (r < 0.28) { ctx.fillStyle = 'rgba(15,60,55,.45)'; ctx.beginPath(); ctx.ellipse(x, y, 46 + r2 * 30, 22 + r3 * 12, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(167,243,208,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x - 4, y - 3, 34 + r2 * 22, 14 + r3 * 8, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();   // charco
        if (r3 < 0.6) { ctx.fillStyle = '#3f8f3a'; ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.arc(x + 10, y, 9, 0.4, TAU - 0.1); ctx.closePath(); ctx.fill(); if (r3 < 0.25) { ctx.fillStyle = '#f9a8d4'; circle(x + 12, y - 2, 3); ctx.fill(); } } }
      else if (r < 0.5) { ctx.strokeStyle = '#4d6b2f'; ctx.lineWidth = 2.2; for (let k = 0; k < 6; k++) { const bx = x + k * 4 - 10; ctx.beginPath(); ctx.moveTo(bx, y + 8); ctx.quadraticCurveTo(bx + Math.sin(t + k) * 2, y - 8, bx + (k - 2.5) * 2, y - 18 - (k % 3) * 5); ctx.stroke(); } ctx.fillStyle = '#6b3f1d'; hrect(x + 4, y - 22, 4, 9, '#6b3f1d', null, 0, 2); }   // juncos con espadaña
      else if (r < 0.62) { ctx.strokeStyle = 'rgba(30,20,10,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 4, y - 6); ctx.lineTo(x + 12, y + 2); ctx.moveTo(x - 4, y - 6); ctx.lineTo(x, y - 18); ctx.stroke(); }
    } else if (B === 'cristal') {
      if (r < 0.3) { const h = 14 + r2 * 22, col = r3 < 0.5 ? '#c084fc' : '#67e8f9'; glowDot(x, y - h * 0.4, h * 1.2, col, 0.25);
        for (let k = 0; k < 3; k++) { const ox = (k - 1) * 8, hh = h * (k === 1 ? 1 : 0.65); hpoly([[x + ox - 4, y], [x + ox - 4, y - hh * 0.75], [x + ox, y - hh], [x + ox + 4, y - hh * 0.75], [x + ox + 4, y]], k === 1 ? col : shadeColor(col, -0.25), shadeColor(col, -0.5), 1); hpoly([[x + ox - 4, y - hh * 0.75], [x + ox, y - hh], [x + ox, y]], 'rgba(255,255,255,.35)'); } }   // racimos de cristal que brillan
      else if (r < 0.5) { ctx.strokeStyle = `rgba(192,132,252,${0.25 + 0.15 * Math.sin(t * 2 + i)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x - 12, y - 8); ctx.lineTo(x + 10, y + 6); ctx.lineTo(x + 40, y - 4); ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 18, y + 26); ctx.stroke(); }   // grietas con luz
      else if (r < 0.7) { ctx.fillStyle = `rgba(165,243,252,${0.4 + 0.4 * Math.sin(t * 3 + j * 2)})`; circle(x, y, 1.8); ctx.fill(); circle(x + 14, y + 6, 1.2); ctx.fill(); }
    } else if (B === 'cementerio') {
      if (r < 0.3) { ctx.strokeStyle = '#4b3b5c'; ctx.lineWidth = 1.8; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x + k * 3 - 6, y); ctx.lineTo(x + k * 3 - 6 + (k - 2) * 2.5, y - 10 - (k % 2) * 4); ctx.stroke(); } }   // hierba seca
      else if (r < 0.4) { ctx.fillStyle = '#e7e5e4'; hrect(x - 9, y - 1.5, 18, 3, '#e7e5e4', '#78716c', 0.8, 1.5); circle(x - 9, y - 2, 2.4); ctx.fill(); circle(x - 9, y + 2, 2.4); ctx.fill(); circle(x + 9, y - 2, 2.4); ctx.fill(); circle(x + 9, y + 2, 2.4); ctx.fill(); }   // hueso
      else if (r < 0.55) { hell(x, y, 10 + r2 * 8, 6 + r2 * 4, r, '#57534e', '#292524', 1.2); hell(x - 3, y - 2, 4, 2, 0, 'rgba(255,255,255,.18)'); }
      else if (r < 0.65) { ctx.fillStyle = 'rgba(88,28,135,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 30, 12, 0, 0, TAU); ctx.fill(); }
      if (r3 > 0.97) { hcirc(x + 20, y, 7, '#e7e5e4', '#78716c', 1); hcirc(x + 18, y - 1, 1.6, '#1c1917'); hcirc(x + 22, y - 1, 1.6, '#1c1917'); }   // calavera
    } else if (B === 'nieve') {
      if (r < 0.3) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x, y, 36 + r2 * 30, 13 + r3 * 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(148,163,184,.25)'; ctx.beginPath(); ctx.ellipse(x + 5, y + 6, 30 + r2 * 24, 5, 0, 0, TAU); ctx.fill(); }   // montones de nieve
      else if (r < 0.42) { ctx.fillStyle = 'rgba(100,116,139,.3)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(x + k * 16, y + (k % 2) * 10, 3.5, 5.5, 0.3, 0, TAU); ctx.fill(); } }   // huellas
      else if (r < 0.52) { ctx.fillStyle = 'rgba(186,230,253,.45)'; ctx.beginPath(); ctx.ellipse(x, y, 34, 16, r * 2, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.lineTo(x + 8, y - 8); ctx.stroke(); }   // hielo
      if (r3 > 0.85) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${Math.max(0, Math.sin(t * 2 + i * 3 + j))})`; circle(x - 20, y + 10, 1.6); ctx.fill(); ctx.restore(); }
    } else if (B === 'desierto') {
      if (r < 0.35) { ctx.strokeStyle = 'rgba(255,237,190,.35)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 50, y + k * 9); ctx.quadraticCurveTo(x, y - 10 + k * 9, x + 50, y + k * 9); ctx.stroke(); } ctx.strokeStyle = 'rgba(146,64,14,.18)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 48, y + 3 + k * 9); ctx.quadraticCurveTo(x, y - 7 + k * 9, x + 48, y + 3 + k * 9); ctx.stroke(); } }   // ondas de duna
      else if (r < 0.5) for (let k = 0; k < 4; k++) hell(x + k * 9 - 12, y + Math.sin(k * 2) * 6, 3 + (k % 2) * 2, 2.5, 0, ['#a16207', '#92400e', '#78716c', '#b45309'][k], 'rgba(0,0,0,.3)', 0.8);   // piedrecitas
      else if (r < 0.62) { ctx.strokeStyle = 'rgba(120,53,15,.3)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x - 6, y - 4); ctx.lineTo(x + 6, y + 6); ctx.lineTo(x + 26, y + 2); ctx.moveTo(x - 6, y - 4); ctx.lineTo(x - 2, y - 18); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + 2, y + 18); ctx.stroke(); }   // tierra cuarteada
    }
  }
  ctx.restore();
}
// =============================================================== armas que faltaban en la mano (Kai: espada de fuego; Jay: nunchakus del rayo)
Object.assign(HEROES.kai, { weapon(g) { const r = g.r; ctx.save(); ctx.translate(10, r * 0.62); ctx.rotate(0.35);
  hrect(-4, -2, 10, 4, '#78350f', '#111', 1, 1); hrect(5, -5, 3, 10, '#facc15', '#a16207', 0.8, 1);   // empuñadura y guarda
  ctx.beginPath(); ctx.moveTo(8, -2.6); ctx.lineTo(34, -1.6); ctx.lineTo(39, 0); ctx.lineTo(34, 1.6); ctx.lineTo(8, 2.6); ctx.closePath(); ctx.fillStyle = '#fde68a'; ctx.fill(); ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1; ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(249,115,22,${0.45 + 0.2 * Math.sin(g.t * 12)})`; for (let k = 0; k < 4; k++) circle(14 + k * 7, Math.sin(g.t * 15 + k) * 2, 3.5 - k * 0.4), ctx.fill(); ctx.restore();
  hhand(0, 0, '#dc2626', '#111'); ctx.restore(); hhand(8, -r * 0.8, '#dc2626', '#111'); } });
Object.assign(HEROES.jay, { weapon(g) { const r = g.r; for (const s of [-1, 1]) { ctx.save(); ctx.translate(10, s * r * 0.65); ctx.rotate(s * 0.4);
  hrect(-2, -2.2, 12, 4.4, '#1e3a8a', '#111', 1, 2); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(10, 0); ctx.quadraticCurveTo(14, s * 4, 17, s * 2); ctx.stroke();   // un palo y la cadena
  ctx.save(); ctx.translate(17, s * 2); ctx.rotate(s * (0.8 + Math.sin(g.t * 8) * 0.3)); hrect(0, -2.2, 12, 4.4, '#1e3a8a', '#111', 1, 2); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(253,224,71,${0.5 + 0.5 * Math.sin(g.t * 30 + s)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(5, -2); ctx.lineTo(8, 1); ctx.lineTo(11, -1); ctx.stroke(); ctx.restore();
  hhand(0, 0, '#2563eb', '#111'); ctx.restore(); } } });
