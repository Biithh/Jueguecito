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
// --- Dulce Reino: castillo de tartas en una explanada redonda, anillo rojo con piruletas, arcoíris y camino naranja
function lmCandyCastle(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h, pk = '#f472b6', pkD = '#9d174d', cream = '#f6e7c1', creamD = '#b98b4a';
  // explanada, camino y anillo
  ctx.fillStyle = '#e9e27a'; ctx.beginPath(); ctx.ellipse(cx, B - 40, 340, 200, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#a3a24a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 10, B + 150); ctx.bezierCurveTo(cx + 60, B + 220, cx - 80, B + 280, cx - 20, B + 360); ctx.stroke(); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 12; ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { ctx.strokeStyle = ['rgba(239,68,68,.35)', 'rgba(249,115,22,.35)', 'rgba(250,204,21,.35)', 'rgba(74,222,128,.35)', 'rgba(59,130,246,.35)', 'rgba(168,85,247,.35)'][k]; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx + 40, B - 240, 300 - k * 9, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); } ctx.restore();   // arcoíris
  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(cx, B - 40, 300, 172, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 4; ctx.setLineDash([14, 14]); ctx.stroke(); ctx.setLineDash([]);
  const pop = (a) => { const px = cx + Math.cos(a) * 300, py = B - 40 + Math.sin(a) * 172; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 44); ctx.stroke(); hcirc(px, py - 50, 11, '#f9a8d4', pkD, 2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py - 50, 6, 0, 4.5); ctx.stroke(); };
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + 0.26; if (Math.sin(a) < 0) pop(a); }   // piruletas de atrás
  // el castillo: pisos de tarta con glaseado rosa
  const tier = (ty, tw, th, n) => { const tx = cx - tw / 2, g = ctx.createLinearGradient(tx, 0, tx + tw, 0); g.addColorStop(0, '#fff6dc'); g.addColorStop(0.6, cream); g.addColorStop(1, '#d9b77a'); hrect(tx, ty, tw, th, g, creamD, 2.5, 4);
    lmDrips(tx, tx + tw, ty + 4, pk, ty | 0); for (let k = 0; k < n; k++) lmArchWin(tx + 16 + k * (tw - 32) / Math.max(1, n - 1) - 7, ty + th * 0.45, 14, th * 0.4, '#7c2d12', creamD);
    for (let k = 0; k < Math.floor(tw / 26); k++) hcirc(tx + 13 + k * 26, ty - 4, 6, ['#22d3ee', '#facc15', '#a3e635', '#fb7185'][k % 4], 'rgba(0,0,0,.3)', 1); };
  const turret = (tx, by, R, H, roof) => { lmCyl(tx, by, R, H, cream, creamD); lmDrips(tx - R, tx + R, by - H + 4, pk, tx | 0); lmCone(tx, by - H + 2, R + 6, roof, '#f59e0b', '#fde047', '#92400e', 3); hcirc(tx, by - H - roof, 4, '#ef4444'); lmFlag(tx, by - H - roof - 2, '#ef4444', t); };
  turret(cx - 150, B - 150, 18, 70, 46); turret(cx + 150, B - 150, 18, 70, 46);
  tier(B - 250, 150, 70, 3); tier(B - 185, 250, 72, 4);
  // torre central con la nube de algodón de azúcar
  lmCyl(cx, B - 240, 36, 150, cream, creamD); lmDrips(cx - 36, cx + 36, B - 386, pk, 3); lmArchWin(cx - 8, B - 360, 16, 26, '#7c2d12', creamD); lmArchWin(cx - 8, B - 310, 16, 26, '#7c2d12', creamD);
  hpoly([[cx - 40, B - 390], [cx - 30, B - 420], [cx - 12, B - 406], [cx, B - 432], [cx + 12, B - 406], [cx + 30, B - 420], [cx + 40, B - 390]], '#dc2626', '#7f1d1d', 2);   // corona roja
  for (const [ox, oy, r] of [[-44, -452, 30], [0, -470, 38], [44, -452, 30], [-24, -440, 26], [26, -440, 26], [0, -500, 26]]) { const g = ctx.createRadialGradient(cx + ox - r * 0.3, B + oy - r * 0.3, 2, cx + ox, B + oy, r); g.addColorStop(0, '#fff1f7'); g.addColorStop(1, '#f9a8d4'); hcirc(cx + ox, B + oy, r, g, '#be185d', 2); }
  for (const s of [-1, 1]) { ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + s * 60, B - 250); ctx.lineTo(cx + s * 90, B - 330); ctx.stroke(); lmFlag(cx + s * 90, B - 300, '#ef4444', t + s); }
  tier(B - 118, 360, 82, 6);
  for (const [tx, R, H] of [[-120, 20, 54], [120, 20, 54], [-60, 16, 40], [60, 16, 40]]) turret(cx + tx, B - 118 - 72 + 30, R, H, 40);
  // puerta y escaleras
  ctx.beginPath(); ctx.moveTo(cx - 26, B - 36); ctx.lineTo(cx - 26, B - 70); ctx.arc(cx, B - 70, 26, Math.PI, 0); ctx.lineTo(cx + 26, B - 36); ctx.closePath(); ctx.fillStyle = '#f472b6'; ctx.fill(); ctx.strokeStyle = pkD; ctx.lineWidth = 2.5; ctx.stroke();
  for (let k = 0; k < 3; k++) hrect(cx - 40 + k * 4, B - 36 + k * 7, 80 - k * 8, 7, k % 2 ? '#fde68a' : '#fef3c7', creamD, 1, 1);
  for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + 0.26; if (Math.sin(a) >= 0) pop(a); }   // piruletas de delante
}
// --- Reino Helado: la montaña del Rey Hielo (con cara), en lo alto, rodeada de picos y nubes. No se puede llegar.
function lmIceCastle(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 6; k++) { ctx.strokeStyle = `rgba(56,189,248,${0.12 + k * 0.03})`; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, B - 230, 260 + k * 16 + Math.sin(t + k) * 3, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); } ctx.restore();   // remolino azul detrás
  const peak = (px, by, wd, ht, face, sd) => { const ax = px + wd * 0.04, ay = by - ht, R = lmRnd(sd);
    hpoly([[px - wd / 2, by], [ax, ay], [px + wd / 2, by]], '#60a5fa', '#1e3a8a', 2.5);
    hpoly([[px - wd / 2, by], [ax, ay], [px - wd * 0.05, by]], '#93c5fd'); hpoly([[ax, ay], [px + wd * 0.15, by], [px + wd / 2, by]], '#3b82f6');
    ctx.strokeStyle = 'rgba(219,234,254,.7)'; ctx.lineWidth = 1.4; for (let k = 0; k < 4; k++) { const f = 0.3 + R() * 0.6; ctx.beginPath(); ctx.moveTo(px - wd / 2 * f + R() * 10, by - ht * (1 - f) * 0.9); ctx.lineTo(px + (R() - 0.5) * wd * 0.6, by - ht * R() * 0.5); ctx.stroke(); }
    const sh = ht * 0.2; ctx.beginPath(); ctx.moveTo(ax - wd * 0.11, ay + sh); ctx.lineTo(ax, ay); ctx.lineTo(ax + wd * 0.11, ay + sh); for (let k = 0; k < 4; k++) ctx.quadraticCurveTo(ax + wd * 0.11 - (k + 0.5) * wd * 0.055, ay + sh + 8, ax + wd * 0.11 - (k + 1) * wd * 0.055, ay + sh); ctx.closePath(); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke();
    if (face) { const fy = ay + ht * face; ctx.fillStyle = '#0b1220'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ax + s * ht * 0.025, fy, ht * 0.01, ht * 0.018, 0, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.moveTo(ax - ht * 0.03, fy + ht * 0.04); ctx.lineTo(ax + ht * 0.03, fy + ht * 0.04); ctx.lineTo(ax, fy + ht * 0.1); ctx.closePath(); ctx.fill(); } };
  const cloud = (px, py, s) => { for (const [ox, oy, r] of [[0, 0, 22], [24, -6, 18], [-24, -4, 16], [44, 2, 14], [-42, 4, 12]]) hcirc(px + ox * s, py + oy * s, r * s, '#f8fafc', '#93c5fd', 1.5); };
  for (const [ox, oy, wd, ht] of [[-420, -40, 110, 150], [-310, -90, 90, 130], [320, -70, 100, 150], [430, -30, 110, 120], [-230, -170, 70, 100], [240, -180, 70, 110]]) peak(cx + ox, B + oy, wd, ht, 0.35, ox | 0);   // picos de atrás
  peak(cx, B - 10, 330, 310, 0.26, 7);   // la gran montaña con cara
  cloud(cx - 150, B - 150, 1.3); cloud(cx + 160, B - 110, 1.2);
  for (const [ox, oy, wd, ht] of [[-360, 20, 120, 160], [-250, 55, 80, 110], [260, 50, 90, 120], [370, 30, 120, 150]]) peak(cx + ox, B + oy, wd, ht, 0.35, ox + 99 | 0);   // picos de delante
  for (let k = 0; k < 14; k++) cloud(cx - 470 + k * 72, B + 60 + Math.sin(k * 1.7) * 12, 1.2 + (k % 3) * 0.2);   // mar de nubes: está en lo alto
}
// --- Reino de Fuego: montaña oscura llena de chimeneas, anillo, camino gris, lago de lava y faroles
function lmVolcano(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h;
  const lg = ctx.createRadialGradient(cx, B - 60, 60, cx, B - 60, 360); lg.addColorStop(0, '#ff6a2a'); lg.addColorStop(1, '#e8411a'); ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(cx, B - 60, 360, 190, 0, 0, TAU); ctx.fill();   // lago de lava
  ctx.strokeStyle = 'rgba(254,215,170,.6)'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = k * 0.8 + t * 0.1; ctx.beginPath(); ctx.ellipse(cx, B - 60, 300 - (k % 3) * 18, 160 - (k % 3) * 10, 0, a, a + 0.5); ctx.stroke(); }
  ctx.fillStyle = '#2a0f0c'; ctx.beginPath(); ctx.ellipse(cx - 10, B - 30, 260, 120, -0.05, 0, TAU); ctx.fill(); ctx.strokeStyle = '#120605'; ctx.lineWidth = 3; ctx.stroke();   // isla de roca
  for (const [px, py, r] of [[-170, -10, 16], [120, 40, 12], [-60, 60, 10], [190, -40, 9]]) { ctx.save(); ctx.shadowColor = '#f97316'; ctx.shadowBlur = 10; hell(cx + px, B + py, r, r * 0.5, 0, '#fb923c', '#7c2d12', 1.5); ctx.restore(); }
  const stump = (sx, by, r, h) => { hrect(sx - r, by - h, r * 2, h, '#3a1512', '#140605', 2, 0); hell(sx, by, r, r * 0.35, 0, '#3a1512'); hell(sx, by - h, r, r * 0.35, 0, '#5a1c14', '#140605', 2); hell(sx, by - h, r * 0.7, r * 0.22, 0, '#ff6a2a'); ctx.fillStyle = 'rgba(34,197,94,.25)'; ctx.fillRect(sx - r * 0.6, by - h * 0.8, 2, h * 0.6); };
  for (const [ox, oy, r, h] of [[-220, 10, 12, 40], [-190, 40, 9, 28], [200, 30, 11, 34], [230, -10, 8, 26], [-120, 75, 8, 22], [140, 70, 9, 26]]) stump(cx + ox, B + oy, r, h);
  // camino gris que sale del anillo
  ctx.strokeStyle = '#4b4b52'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + 20, B - 70); ctx.bezierCurveTo(cx + 60, B, cx - 10, B + 60, cx + 90, B + 220); ctx.stroke(); ctx.strokeStyle = '#6b6b73'; ctx.lineWidth = 18; ctx.stroke();
  // la montaña con chimeneas y ventanas de fuego
  ctx.strokeStyle = '#6b6b73'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(cx, B - 80, 175, 56, 0, 0, TAU); ctx.stroke();
  const mg = ctx.createLinearGradient(cx - 160, 0, cx + 160, 0); mg.addColorStop(0, '#5a1f1a'); mg.addColorStop(1, '#2a0d0b'); ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(cx - 165, B - 80); ctx.quadraticCurveTo(cx - 110, B - 260, cx - 20, B - 350); ctx.lineTo(cx + 20, B - 350); ctx.quadraticCurveTo(cx + 110, B - 260, cx + 165, B - 80); ctx.ellipse(cx, B - 80, 165, 52, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#140605'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.shadowColor = '#ff4d1a'; ctx.shadowBlur = 12; ctx.fillStyle = '#ff5a1f'; for (const [ox, oy, s] of [[-60, -150, 14], [40, -190, 12], [-20, -240, 10], [80, -120, 16], [-100, -110, 12], [10, -110, 22], [60, -280, 8]]) { ctx.beginPath(); ctx.moveTo(cx + ox - s * 0.6, B + oy + s); ctx.lineTo(cx + ox, B + oy - s); ctx.lineTo(cx + ox + s * 0.6, B + oy + s); ctx.closePath(); ctx.fill(); } ctx.restore();
  const R = lmRnd(31); for (let k = 0; k < 16; k++) { const f = R(), hh = 80 + f * 230, sp = 150 * (1 - (hh - 80) / 300) + 20, sx = cx + (R() - 0.5) * 2 * sp; stump(sx, B - hh, 7 + R() * 7, 18 + R() * 22); }
  // faroles de fuego sobre patas en la lava
  for (const [ox, oy, s] of [[-300, -150, 1], [290, -190, 1.3]]) { const fx = cx + ox, fy = B + oy; ctx.strokeStyle = '#ff7a3a'; ctx.lineWidth = 3 * s; for (const d of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(fx + d * s, fy); ctx.lineTo(fx + d * s * 0.5, fy - 70 * s); ctx.stroke(); }
    ctx.save(); ctx.shadowColor = '#ff6a2a'; ctx.shadowBlur = 20; hell(fx, fy - 90 * s, 26 * s, 24 * s, 0, '#ff7a3a', '#7f1d1d', 2.5); ctx.restore(); ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2; for (const d of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(fx, fy - 90 * s, 26 * s * Math.abs(Math.cos(d * 2)), 24 * s, 0, 0, TAU); ctx.stroke(); }
    for (const d of [-10, 0, 10]) hpoly([[fx + d * s - 4, fy - 112 * s], [fx + d * s, fy - 124 * s], [fx + d * s + 4, fy - 112 * s]], '#7f1d1d'); }
  for (let k = 0; k < 6; k++) { const ph = (t * 0.12 + k / 6) % 1; ctx.fillStyle = `rgba(20,8,8,${0.75 * (1 - ph)})`; for (const [ox, oy, r] of [[0, 0, 30], [26, 8, 24], [-24, 10, 22]]) { circle(cx - 180 + k * 70 + ox + ph * 30, B - 360 - ph * 120 + oy, (r + ph * 20)); ctx.fill(); } }   // humo negro
}
// --- La casa de Marceline: casita lila de varios pisos, canasta, porche sobre el agua, valla y escaleras rojas
function lmMarceline(w, x, y, t) {
  const cx = x + w.w / 2, B = y + w.h;
  // porche de tablones sobre el agua (a la izquierda) con pilotes
  ctx.fillStyle = '#9b93ae'; ctx.beginPath(); ctx.moveTo(x - 170, B - 40); ctx.lineTo(x + 10, B - 60); ctx.lineTo(x + 30, B + 10); ctx.lineTo(x - 150, B + 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3b2a4a'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(59,42,74,.4)'; ctx.lineWidth = 1.5; for (let k = 1; k < 8; k++) { const f = k / 8; ctx.beginPath(); ctx.moveTo(x - 170 + f * 20, B - 40 + f * 70); ctx.lineTo(x + 10 + f * 20, B - 60 + f * 70); ctx.stroke(); }
  for (const px of [x - 145, x - 60, x + 20]) hrect(px - 2, B + 10, 4, 22, '#3b2a4a');
  // la casa
  const wallG = ctx.createLinearGradient(x, 0, x + w.w, 0); wallG.addColorStop(0, '#cfc3e0'); wallG.addColorStop(1, '#a596bf');
  hrect(x, B - 120, w.w, 120, wallG, '#3b2a4a', 2.5, 0); ctx.strokeStyle = 'rgba(59,42,74,.35)'; ctx.lineWidth = 1.2; for (let k = 1; k < 10; k++) { ctx.beginPath(); ctx.moveTo(x, B - 120 + k * 12); ctx.lineTo(x + w.w, B - 120 + k * 12); ctx.stroke(); }
  const roof = (rx, ry, rw, rh) => { hpoly([[rx - 12, ry + rh], [rx + rw * 0.5, ry], [rx + rw + 12, ry + rh]], '#3b2a4a', '#1a1022', 2.5); ctx.save(); ctx.beginPath(); ctx.moveTo(rx - 12, ry + rh); ctx.lineTo(rx + rw * 0.5, ry); ctx.lineTo(rx + rw + 12, ry + rh); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(120,100,150,.35)'; for (let j = 0; j < rh / 7; j++) for (let k = 0; k < rw / 8 + 3; k++) { ctx.beginPath(); ctx.arc(rx - 12 + k * 8 + (j % 2) * 4, ry + j * 7, 3.5, 0, Math.PI); ctx.fill(); } ctx.restore(); };
  roof(x, B - 172, w.w, 52);
  hrect(cx - 60, B - 230, 120, 60, wallG, '#3b2a4a', 2.5, 0); roof(cx - 60, B - 262, 120, 32);   // segundo piso
  hrect(cx - 18, B - 290, 36, 30, wallG, '#3b2a4a', 2, 0); roof(cx - 18, B - 308, 36, 18);   // torrecita
  hrect(cx - 30, B - 222, 60, 44, '#f8fafc', '#3b2a4a', 2, 1); hrect(cx - 10, B - 210, 20, 16, null, '#dc2626', 2, 0);   // tablero de la canasta
  ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cx, B - 175, 11, 4, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 4, B - 174); ctx.lineTo(cx + k * 2.5, B - 162); ctx.stroke(); }
  const glow = 0.8 + 0.2 * Math.sin(t * 2.2);
  for (const [wx, ww] of [[x + 20, 30], [cx - 26, 52], [x + w.w - 56, 30]]) { hrect(wx, B - 96, ww, 40, `rgba(76,61,120,${glow})`, '#3b2a4a', 2.5, 2); hpoly([[wx - 4, B - 100], [wx + ww + 4, B - 100], [wx + ww, B - 108], [wx, B - 108]], '#7c3aed', '#3b2a4a', 1.2); }
  hrect(x + w.w - 40, B - 62, 26, 50, '#f5d0e6', '#3b2a4a', 2, 2); hcirc(x + w.w - 20, B - 36, 2, '#facc15');   // puerta
  for (let k = 0; k < 3; k++) hrect(x + w.w - 46 + k * 2, B - 12 + k * 7, 36, 7, '#b91c1c', '#450a0a', 1, 1);   // escaleras rojas
  hrect(x + 6, B - 40, 18, 22, '#3b2a4a', null, 0, 1);   // gatera
  // césped, valla blanca y setas a la derecha
  ctx.fillStyle = '#4c9a3a'; ctx.beginPath(); ctx.moveTo(x + w.w, B - 10); ctx.lineTo(x + w.w + 100, B - 30); ctx.lineTo(x + w.w + 120, B + 50); ctx.lineTo(x + w.w - 10, B + 40); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 8; k++) { const fx = x + w.w + 14 + k * 13, fy = B + 36 - k * 2; hrect(fx - 2, fy - 18, 4, 18, '#f8fafc', '#64748b', 1, 1); }
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w.w + 12, B + 24); ctx.lineTo(x + w.w + 112, B + 10); ctx.stroke();
  for (const [mx, my] of [[x + w.w + 40, B + 44], [x + w.w + 80, B + 40], [x + w.w + 100, B + 20]]) { hrect(mx - 1.5, my - 6, 3, 7, '#fef3c7'); hell(mx, my - 7, 6, 4, 0, '#facc15', '#a16207', 1); }
}
// --- la cueva de Marceline: paredes de roca con estalactitas, suelo húmedo y un lago verde
const OOO_CAVE = { x: 2150, y: 2050, w: 900, h: 490, door: [2220, 2360] };
function drawCaveFloor(cx, cy) {
  const C = OOO_CAVE; if (C.x - cx > VW || C.y - cy > VH || C.x + C.w - cx < 0 || C.y + C.h - cy < 0) return;
  const x = C.x, y = C.y;   // aquí el lienzo ya está desplazado a coordenadas del mundo
  const g = ctx.createLinearGradient(0, y, 0, y + C.h); g.addColorStop(0, '#1f2b22'); g.addColorStop(1, '#2c3a2a'); ctx.fillStyle = g; ctx.fillRect(x, y, C.w, C.h);
  const R = lmRnd(77); ctx.fillStyle = 'rgba(70,90,60,.35)'; for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.ellipse(x + 80 + R() * (C.w - 160), y + 80 + R() * (C.h - 160), 10 + R() * 30, 5 + R() * 10, 0, 0, TAU); ctx.fill(); }
  const px = x + 250, py = y + 270; ctx.fillStyle = '#123b31'; ctx.beginPath(); ctx.ellipse(px, py, 170, 130, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#0b2620'; ctx.lineWidth = 4; ctx.stroke();   // lago verde oscuro
  ctx.strokeStyle = 'rgba(167,243,208,.18)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(px - 20, py - 10, 60 + k * 26, 30 + k * 18, 0, 3.6 + Math.sin(game.t + k) * 0.2, 4.6); ctx.stroke(); }
  for (const [lx, ly, r] of [[-90, 70, 22], [-50, 90, 18], [-120, 30, 16], [20, 100, 20]]) { ctx.fillStyle = '#2f6b3a'; ctx.beginPath(); ctx.ellipse(px + lx, py + ly, r, r * 0.55, 0, 0.3, TAU - 0.1); ctx.lineTo(px + lx, py + ly); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1a3d22'; ctx.lineWidth = 1.5; ctx.stroke(); }
  for (const [sx, sy, s] of [[120, 120, 1], [70, 380, 0.8], [520, 420, 1.1], [820, 140, 0.9], [760, 400, 1]]) { hpoly([[x + sx - 12 * s, y + sy + 8], [x + sx, y + sy - 34 * s], [x + sx + 12 * s, y + sy + 8]], '#5f6b4e', '#2a3322', 2); hpoly([[x + sx - 4 * s, y + sy - 14 * s], [x + sx, y + sy - 34 * s], [x + sx + 2, y + sy - 10 * s]], '#8a9672'); }   // estalagmitas
}
function drawCaveWall(w, x, y) {   // roca musgosa con forma irregular y estalactitas hacia dentro
  const R = lmRnd((w.x * 7 + w.y * 13) | 0), hz = w.w > w.h, L = hz ? w.w : w.h, T = hz ? w.h : w.w;
  ctx.fillStyle = '#2f3a2a'; ctx.fillRect(x, y, w.w, w.h);
  for (let k = 0; k < L / 26; k++) { const along = k * 26 + R() * 10, across = R() * T, r = 24 + R() * 22, bx = hz ? x + along : x + across, by = hz ? y + across : y + along;
    const g = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.4, 2, bx, by, r); g.addColorStop(0, '#7d8a63'); g.addColorStop(0.6, '#56623f'); g.addColorStop(1, '#2f3a24'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(bx, by, r, r * 0.8, R() * 3, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1c2416'; ctx.lineWidth = 2; ctx.stroke(); }
  if (w.inner) for (let k = 0; k < L / 34; k++) { const along = k * 34 + R() * 14, len = 16 + R() * 26, s = w.inner; const bx = hz ? x + along : (s > 0 ? x + w.w : x), by = hz ? (s > 0 ? y + w.h : y) : y + along;
    if (hz) hpoly([[bx - 6, by], [bx, by + s * len], [bx + 6, by]], '#6b775a', '#2a3322', 1.2); else hpoly([[bx, by - 6], [bx + s * len, by], [bx, by + 6]], '#6b775a', '#2a3322', 1.2); }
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
  else if (w.lm === 'house' || w.lm === 'marceline') lmMarceline(w, x, y, t);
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
  const B = curBiome; if (!DECOR_B.has(B) || (OPT.fx === 'bajo' && sueloParte !== 1)) return; const fijo = sueloParte === 1;   // lo que se mueve lo pinta Suelo.vivo
  const C = 130, i0 = Math.floor(cx / C) - 1, j0 = Math.floor(cy / C) - 1, i1 = Math.ceil((cx + VW) / C) + 1, j1 = Math.ceil((cy + VH) / C) + 1, t = game.t;
  ctx.save(); ctx.translate(-cx, -cy); ctx.lineCap = 'round';
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const x = i * C + ooH(i, j, 1) * C, y = j * C + ooH(i, j, 2) * C, r = ooH(i, j, 3), r2 = ooH(i, j, 4), r3 = ooH(i, j, 5);
    if (B === 'bosque') {
      if (r < 0.3) { ctx.fillStyle = 'rgba(132,204,22,.10)'; ctx.beginPath(); ctx.ellipse(x, y, 50 + r2 * 40, 24 + r3 * 14, r * 3, 0, TAU); ctx.fill(); }   // claros de musgo
      if (!fijo) for (let k = 0; k < 3; k++) { const gx = x + ooH(i, j, 10 + k) * 90 - 45, gy = y + ooH(i, j, 20 + k) * 90 - 45; ctx.strokeStyle = k % 2 ? '#2f6b2a' : '#3f8a35'; ctx.lineWidth = 2; ctx.beginPath(); for (const d of [-0.6, 0, 0.6]) { ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + d * 4, gy - 6, gx + d * 9 + Math.sin(t * 1.5 + gx) * 1.2, gy - 11); } ctx.stroke(); }
      if (r2 < 0.25) for (let k = 0; k < 5; k++) { const fx = x + Math.cos(k * 1.3) * 12, fy = y + Math.sin(k * 2.1) * 9; ctx.fillStyle = r3 < 0.5 ? '#f8fafc' : '#fde047'; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.arc(fx + Math.cos(q * 1.26) * 2.4, fy + Math.sin(q * 1.26) * 2.4, 1.7, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(fx, fy, 1.3, 0, TAU); ctx.fill(); }   // florecillas
      else if (r2 < 0.45) for (let k = 0; k < 4; k++) { ctx.fillStyle = ['#b45309', '#ca8a04', '#9a3412', '#a16207'][k]; ctx.save(); ctx.translate(x + k * 9 - 14, y + Math.sin(k * 3) * 8); ctx.rotate(k + r * 5); ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, TAU); ctx.fill(); ctx.restore(); }   // hojas caídas
      else if (r2 > 0.95) { hrect(x - 2, y - 2, 4, 9, '#f5f5f4', '#a8a29e', 1, 2); ctx.beginPath(); ctx.ellipse(x, y - 3, 8, 5, 0, Math.PI, 0); ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.fillStyle = '#fff'; circle(x - 3, y - 5, 1.2); ctx.fill(); circle(x + 2, y - 6, 1.2); ctx.fill(); }   // seta
    } else if (B === 'pantano') {
      if (r < 0.28) { ctx.fillStyle = 'rgba(15,60,55,.45)'; ctx.beginPath(); ctx.ellipse(x, y, 46 + r2 * 30, 22 + r3 * 12, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(167,243,208,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x - 4, y - 3, 34 + r2 * 22, 14 + r3 * 8, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();   // charco
        if (r3 < 0.6) { ctx.fillStyle = '#3f8f3a'; ctx.beginPath(); ctx.moveTo(x + 10, y); ctx.arc(x + 10, y, 9, 0.4, TAU - 0.1); ctx.closePath(); ctx.fill(); if (r3 < 0.25) { ctx.fillStyle = '#f9a8d4'; circle(x + 12, y - 2, 3); ctx.fill(); } } }
      else if (r < 0.5 && fijo); else if (r < 0.5) { ctx.strokeStyle = '#4d6b2f'; ctx.lineWidth = 2.2; for (let k = 0; k < 6; k++) { const bx = x + k * 4 - 10; ctx.beginPath(); ctx.moveTo(bx, y + 8); ctx.quadraticCurveTo(bx + Math.sin(t + k) * 2, y - 8, bx + (k - 2.5) * 2, y - 18 - (k % 3) * 5); ctx.stroke(); } ctx.fillStyle = '#6b3f1d'; hrect(x + 4, y - 22, 4, 9, '#6b3f1d', null, 0, 2); }   // juncos con espadaña
      else if (r < 0.62) { ctx.strokeStyle = 'rgba(30,20,10,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 4, y - 6); ctx.lineTo(x + 12, y + 2); ctx.moveTo(x - 4, y - 6); ctx.lineTo(x, y - 18); ctx.stroke(); }
    } else if (B === 'cristal') {
      if (r < 0.3) { const h = 14 + r2 * 22, col = r3 < 0.5 ? '#c084fc' : '#67e8f9'; glowDot(x, y - h * 0.4, h * 1.2, col, 0.25);
        for (let k = 0; k < 3; k++) { const ox = (k - 1) * 8, hh = h * (k === 1 ? 1 : 0.65); hpoly([[x + ox - 4, y], [x + ox - 4, y - hh * 0.75], [x + ox, y - hh], [x + ox + 4, y - hh * 0.75], [x + ox + 4, y]], k === 1 ? col : shadeColor(col, -0.25), shadeColor(col, -0.5), 1); hpoly([[x + ox - 4, y - hh * 0.75], [x + ox, y - hh], [x + ox, y]], 'rgba(255,255,255,.35)'); } }   // racimos de cristal que brillan
      else if (r < 0.7 && fijo); else if (r < 0.5) { ctx.strokeStyle = `rgba(192,132,252,${0.25 + 0.15 * Math.sin(t * 2 + i)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x - 12, y - 8); ctx.lineTo(x + 10, y + 6); ctx.lineTo(x + 40, y - 4); ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 18, y + 26); ctx.stroke(); }   // grietas con luz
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
      if (r3 > 0.85 && !fijo) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,255,255,${Math.max(0, Math.sin(t * 2 + i * 3 + j))})`; circle(x - 20, y + 10, 1.6); ctx.fill(); ctx.restore(); }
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
