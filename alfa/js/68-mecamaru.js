'use strict';
// =============================================================== Mechamaru (Jujutsu Kaisen): Cañón ultra, robots que caen del cielo y Modo absoluto
// Energía maldita azul: pulsos alargados del cañón del brazo, robots que bajan con los propulsores encendidos y aterrizan
// levantando polvo, y el robot gigante del Modo absoluto con propulsores a la espalda y estela. Solo visual.

const MM_BLUE = '125,211,252', MM_CORE = '224,242,254', MM_RED = '239,68,68';

// ---------------------------------------------------------------- Cañón ultra (básico)
function drawMmShot(b, x, y) {
  const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, L = 26;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const [w, a, c] of [[14, 0.25, MM_BLUE], [7, 0.6, MM_BLUE], [3, 1, MM_CORE]]) { g.globalAlpha = a; g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * L, y - uy * L); g.stroke(); }
  g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(MM_BLUE), x - 14, y - 14, 28, 28); g.restore();
}
function mmShotHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkGlow(e.x, e.y, 34, 0.14, MM_BLUE); rkRing(e.x, e.y, 4, 28, 0.2, 3, MM_BLUE, 0); rkSparks(e.x, e.y, 4, 240, MM_CORE, a, 0.8); }
function mmMuzzle() { const a = P.angle, x = P.x + Math.cos(a) * 26 + Math.cos(a + Math.PI / 2) * P.r * 0.55, y = P.y + Math.sin(a) * 26 + Math.sin(a + Math.PI / 2) * P.r * 0.55; rkRing(x, y, 2, 16, 0.14, 2.5, MM_BLUE, 0); rkGlow(x, y, 22, 0.08, MM_BLUE); }

// ---------------------------------------------------------------- robots que caen del cielo (habilidad)
function mmDrop(x, y) { rfx({ k: 'mmdrop', x, y, life: 0.8 }); }
function mmLand(x, y) { rkGlow(x, y, 120, 0.3, MM_BLUE); rkRing(x, y, 10, 130, 0.45, 6, '203,213,225', 0); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + rand(0, 0.6); rkSmoke(x + Math.cos(a) * 52, y + Math.sin(a) * 52, rand(16, 24), rand(0.5, 0.8), 26); }; for (let i = 0; i < 6; i++) rkChunk(x, y, Math.random() * TAU, rand(120, 240), '#64748b'); rkSparks(x, y, 10, 300, MM_CORE); }
function drawMmRobotFx(z, cx, cy) {   // propulsores y ojo que escanea sobre el robot ya en el suelo
  const g = ctx, x = z.x - cx, y = z.y - cy, a = z.ang || 0, k = Math.min(1, z.t * 4, (z.life - z.t) * 2);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k;
  for (const s of [-1, 1]) { const px = x - Math.cos(a) * 14 - Math.sin(a) * s * 9, py = y - Math.sin(a) * 14 + Math.cos(a) * s * 9, fl = 8 + Math.sin(game.t * 40 + s) * 3; g.drawImage(rkGlowSpr(MM_BLUE), px - fl, py - fl, fl * 2, fl * 2); }
  const ex = x + Math.cos(a) * 4, ey = y + Math.sin(a) * 4, sc = Math.sin(game.t * 3 + z.x) * 0.5; g.globalAlpha = 0.13 * k; g.fillStyle = `rgb(${MM_RED})`; g.beginPath(); g.moveTo(ex, ey); g.arc(ex, ey, 120, a + sc - 0.12, a + sc + 0.12); g.closePath(); g.fill();   // haz del sensor
  g.restore();
  if (z._cd !== undefined && z.cd > z._cd + 0.05) { for (const s of [-1, 1]) { const mx = z.x + Math.cos(a) * 24 - Math.sin(a) * s * 14, my = z.y + Math.sin(a) * 24 + Math.cos(a) * s * 14; rkRing(mx, my, 2, 14, 0.12, 2, MM_BLUE, 0); } }
  z._cd = z.cd;
}

// ---------------------------------------------------------------- Modo absoluto (ulti)
function drawMecamaruGround(cx, cy) {
  for (const Q of players) {
    if (Q.c.id !== 'mecamaru') continue;
    const on = Q.megaMech > 0 && !Q.dead;
    if (on && !Q._mmA) { Q._mmA = game.t; rkGlow(Q.x, Q.y, 260, 0.5, MM_BLUE); rkRing(Q.x, Q.y, 10, 300, 0.6, 8, MM_BLUE, 0); for (let i = 0; i < 10; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(160, 320), i % 2 ? '#facc15' : '#334155'); rkSparks(Q.x, Q.y, 16, 360, MM_CORE); }
    if (!on && Q._mmA) { Q._mmA = 0; for (let i = 0; i < 8; i++) rkSmoke(Q.x + rand(-20, 20), Q.y + rand(-20, 20), 24, 0.9, 30); }
    if (!on) continue;
    const g = ctx, x = Q.x - cx, y = Q.y - cy, R = Q.r * 1.8; g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 6, y + 10, R * 1.2, R * 0.7, 0, 0, TAU); g.fill(); g.globalAlpha = 1;   // sombra grande
  }
}
function drawMecamaruAir(cx, cy) {
  const g = ctx;
  for (const z of zones) if (z.type === 'eng' && z.robot && z.t > 0) drawMmRobotFx(z, cx, cy);
  for (const Q of players) if (Q.c.id === 'mecamaru' && Q.megaMech > 0 && !Q.dead) {   // propulsores a la espalda
    const a = Q.angle, R = Q.r * 1.8, mv = Q.moving ? 1 : 0.55; g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) { const px = Q.x - cx - Math.cos(a) * R * 0.95 - Math.sin(a) * s * R * 0.55, py = Q.y - cy - Math.sin(a) * R * 0.95 + Math.cos(a) * s * R * 0.55, L = (22 + Math.sin(game.t * 35 + s) * 6) * mv;
      g.globalAlpha = 0.5; g.strokeStyle = `rgb(${MM_BLUE})`; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(px - Math.cos(a) * L, py - Math.sin(a) * L); g.stroke(); g.globalAlpha = 0.95; g.strokeStyle = `rgb(${MM_CORE})`; g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); g.lineTo(px - Math.cos(a) * L * 0.6, py - Math.sin(a) * L * 0.6); g.stroke();
      g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(MM_BLUE), px - 14, py - 14, 28, 28);
      if (Math.random() < 0.5 * mv) rfx({ k: 'mmexh', x: px + cx - Math.cos(a) * L, y: py + cy - Math.sin(a) * L, vx: -Math.cos(a) * 120 + rand(-30, 30), vy: -Math.sin(a) * 120 + rand(-30, 30), drag: 0.1, life: rand(0.25, 0.45), s: rand(3, 6) }); }
    g.restore();
  }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 109) continue;   // solo las 'mm…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'mmexh') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(MM_BLUE), x - o.s * 2, y - o.s * 2, o.s * 4, o.s * 4); g.restore(); }
    else if (o.k === 'mmdrop') {   // el robot baja con los propulsores y su sombra crece
      if (artGet('fx-enseres') && mmBaja(g, x, y, f, o.t)) { if (f > 0.96 && !o.done) { o.done = 1; mmLand(o.x, o.y); } continue; }
      const h = (1 - f * f) * 380, sc = 0.6 + 0.4 * f; g.globalAlpha = 0.15 + 0.35 * f; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, 26 * sc, 14 * sc, 0, 0, TAU); g.fill();
      g.save(); g.globalCompositeOperation = 'source-over'; efPonAviso(g, x, y, 110 * (1 - f * 0.3), f, MM_BLUE, o.t * 2); g.restore();   // zona de aterrizaje
      const ry = y - h; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; for (const s of [-1, 1]) { const fx = x + s * 9, fy = ry + 16, L = 26 + Math.sin(o.t * 50 + s) * 6; const gr = g.createLinearGradient(fx, fy, fx, fy + L); gr.addColorStop(0, `rgba(${MM_CORE},1)`); gr.addColorStop(1, `rgba(${MM_BLUE},0)`); g.fillStyle = gr; g.fillRect(fx - 4, fy, 8, L); } g.restore();   // llamas hacia abajo
      g.globalAlpha = 1; if (!efEnser(g, 'robot', x, ry, 62 * (1.5 - 0.5 * f), -1.57 + (1 - f) * 2.4)) { g.save(); g.translate(x, ry); hrect(-12, -14, 24, 28, '#64748b', '#1e293b', 2, 4); hcirc(0, -4, 8, '#94a3b8', '#1e293b', 1.5); hrect(-5, -6, 10, 3, `rgb(${MM_RED})`); for (const s of [-1, 1]) hrect(s * 14 - 3, -8, 6, 18, '#475569', '#1e293b', 1, 2); g.restore(); }
      if (f > 0.96 && !o.done) { o.done = 1; mmLand(o.x, o.y); }
    }
  }
  g.globalAlpha = 1;
}
