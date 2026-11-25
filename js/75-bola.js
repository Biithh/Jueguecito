'use strict';
// =============================================================== Bola Demoledora (Hammond): cañones, Rodar, Garfio magnético y Campo de minas
// Un hámster en una bola de metal: los cuatro cañones escupen fogonazos alternos y casquillos; al rodar la bola de
// placas gira según la marcha, deja surcos y chispas en el suelo, atropella con «¡BONK!» y cae con un golpe sísmico;
// el garfio lanza una garra con cable; las minas salen volando en arco, se clavan, parpadean con su aro de aviso y
// revientan en bola de fuego. Solo visual: daño y tiempos no cambian.

const WB_ORANGE = '251,146,60', WB_STEEL = '203,213,225', WB_RED = '239,68,68';

// ---------------------------------------------------------------- cañones (básico)
function wbMuzzle() { P._wbB = ((P._wbB || 0) + 1) % 4; const a = P.angle, s = P._wbB < 2 ? -1 : 1, o = P._wbB % 2 ? 0.55 : 1, x = P.x + Math.cos(a) * 30 - Math.sin(a) * s * P.r * 0.85 * o, y = P.y + Math.sin(a) * 30 + Math.cos(a) * s * P.r * 0.85 * o; rfx({ k: 'enflash', x, y, a, life: 0.05, s: 0.8 }); if (Math.random() < 0.4) rfx({ k: 'enshell', x: P.x, y: P.y, z: 8, vz: 110, g: 600, vx: -Math.sin(a) * s * 100, vy: Math.cos(a) * s * 100, drag: 0.3, life: 0.6, rot: 0, vr: 18 }); }

// ---------------------------------------------------------------- bola rodando
function drawWbBall(Q, x, y) {
  const g = ctx, R = Q.r * 1.25, st = Q._wb || (Q._wb = { roll: 0, px: Q.x, py: Q.y, dir: 0 }), dx = Q.x - st.px, dy = Q.y - st.py, d = Math.hypot(dx, dy);
  if (d > 0.1) { st.dir = Math.atan2(dy, dx); st.roll += d / R; } st.px = Q.x; st.py = Q.y;
  g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 4, y + R * 0.7, R * 1.05, R * 0.5, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  if (d > 2) { g.save(); g.globalAlpha = 0.25; g.strokeStyle = '#e2e8f0'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { const ox = -Math.sin(st.dir) * i * R * 0.6, oy = Math.cos(st.dir) * i * R * 0.6; g.beginPath(); g.moveTo(x - Math.cos(st.dir) * R + ox, y - Math.sin(st.dir) * R + oy); g.lineTo(x - Math.cos(st.dir) * (R + 26) + ox, y - Math.sin(st.dir) * (R + 26) + oy); g.stroke(); } g.restore(); }   // líneas de velocidad
  const gr = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); gr.addColorStop(0, '#e2e8f0'); gr.addColorStop(0.5, '#94a3b8'); gr.addColorStop(1, '#334155');
  g.fillStyle = gr; g.strokeStyle = '#0f172a'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.translate(x, y); g.rotate(st.dir);   // placas que ruedan en la dirección de la marcha
  const ph = (st.roll % (Math.PI / 2)) / (Math.PI / 2); g.strokeStyle = 'rgba(15,23,42,.65)'; g.lineWidth = 2;
  for (let k = -2; k <= 2; k++) { const u = (k + ph) / 2.2, xx = Math.sin(u * Math.PI / 2) * R; if (Math.abs(u) > 1) continue; g.beginPath(); g.ellipse(xx, 0, R * 0.12 * Math.cos(u * Math.PI / 2) + 0.5, R, 0, 0, TAU); g.stroke(); }
  g.beginPath(); g.moveTo(-R, 0); g.lineTo(R, 0); g.stroke();
  for (let k = -1; k <= 1; k += 2) { const u = (k * 0.5 + ph * 0.5), xx = Math.sin(u * Math.PI / 2) * R * 0.7; if (Math.abs(u) <= 1) { g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(xx, -R * 0.45, 2.5, 0, TAU); g.arc(xx, R * 0.45, 2.5, 0, TAU); g.fill(); } }   // luces amarillas
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x - R * 0.35, y - R * 0.45, R * 0.4, R * 0.15, -0.6, 0, TAU); g.fill();
  if (d > 1.5 && Math.random() < 0.6) { const b = st.dir + Math.PI + rand(-0.5, 0.5); rkSparks(Q.x - Math.cos(st.dir) * R * 0.8, Q.y - Math.sin(st.dir) * R * 0.8 + R * 0.4, 1, 220, WB_ORANGE, b, 0.2); }
  if (d > 1.5) { st.n = (st.n || 0) + 1; if (st.n % 3 === 0) kfx({ k: 'wbskid', x: Q.x, y: Q.y + R * 0.3, a: st.dir, life: 2.2 }); }   // surcos en el suelo
}
function wbRollTick(Q) {
  if (!(Q.hball > 0)) { if (Q._wbR) { Q._wbR = 0; wbSlam(Q); } return; }
  if (!Q._wbR) { Q._wbR = 1; Q._wbHit = new Set(); rkRing(Q.x, Q.y, 6, 70, 0.3, 4, WB_STEEL, 0); rfx({ k: 'wbtxt', x: Q.x, y: Q.y - 40, txt: '¡A rodar!', life: 0.8 }); }
  for (const e of enemies) if (!e.dead && (e.rollCd || 0) > game.t && !Q._wbHit.has(e.rollCd)) { Q._wbHit.add(e.rollCd); rkGlow(e.x, e.y, 40, 0.14, '255,255,255'); hkStar(e.x, e.y, 1.3, Math.random() * TAU); hkDust(e.x, e.y, 2, 6, 80, 0.6); if (Math.random() < 0.5) rfx({ k: 'wbtxt', x: e.x, y: e.y - 24, txt: '¡BONK!', life: 0.5 }); game.shake = Math.max(game.shake, 4); }
}
function wbSlam(Q) { hkCrater(Q.x, Q.y, 100, 3.5); hkStar(Q.x, Q.y, 2.4, 0); rkRing(Q.x, Q.y, 10, 160, 0.3, 6, '255,255,255', 0); rkRing(Q.x, Q.y, 14, 180, 0.55, 9, WB_ORANGE, 0); hkRocks(Q.x, Q.y, 14, 260, undefined, 0, true); hkDust(Q.x, Q.y, 10, 30, 180, 1.1); }

// ---------------------------------------------------------------- garfio (C)
function wbGrapple(tx, ty) { rfx({ k: 'wbhook', x: P.x, y: P.y, tx, ty, o: P, life: 0.55 }); for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, tx, ty) < 160 * 160) rfx({ k: 'wbpull', x: e.x, y: e.y, tx, ty, life: 0.35 }); later(0.12, () => { rkRing(tx, ty, 160, 20, 0.35, 4, WB_STEEL, 0); rkSparks(tx, ty, 8, 220, WB_ORANGE); hkDust(tx, ty, 5, 20, -60, 0.8); }); }

// ---------------------------------------------------------------- minas (ulti)
function drawWbMine(z, cx, cy) {
  const g = ctx, f = Math.min(1, z.t / 0.5), sx = z.o ? z.o.x : z.tx, x0 = z.x - cx, y0 = z.y - cy, h = z.armed ? 0 : Math.sin(f * Math.PI) * 60;
  if (!z.armed && !z._wbS) { z._wbS = 1; }
  g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x0, y0 + 4, 11 * (1 - h / 150), 5 * (1 - h / 150), 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  const x = x0, y = y0 - h;
  if (z.armed && !z._wbA) { z._wbA = 1; hkDust(z.x, z.y, 2, 6, 50, 0.6); rkRing(z.x, z.y, 4, 30, 0.25, 2, WB_STEEL, 0); }
  if (z.armed) { const bl = Math.sin(z.t * 8) > 0; g.save(); g.globalAlpha = bl ? 0.35 : 0.15; g.strokeStyle = `rgb(${WB_RED})`; g.lineWidth = 1.5; g.setLineDash([4, 5]); g.beginPath(); g.arc(x, y, 30, z.t, z.t + TAU); g.stroke(); g.setLineDash([]); g.restore(); }   // aro de aviso
  g.save(); g.translate(x, y); g.rotate(z.armed ? 0 : z.t * 12);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.beginPath(); g.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); g.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); g.stroke(); hcirc(Math.cos(a) * 14, Math.sin(a) * 14, 2, '#6b7280'); }   // púas
  const gr = g.createRadialGradient(-3, -3, 1, 0, 0, 11); gr.addColorStop(0, '#9ca3af'); gr.addColorStop(1, '#1f2937'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.strokeStyle = '#030712'; g.lineWidth = 1.5; g.stroke();
  g.restore();
  const on = z.armed && Math.sin(z.t * 8) > 0; hcirc(x, y, 3.5, on ? '#fca5a5' : '#7f1d1d'); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(WB_RED), x - 12, y - 12, 24, 24); g.restore(); }
}
function wbMineBoom(z) { const x = z.x, y = z.y; rkGlow(x, y, 120, 0.3, WB_ORANGE); rkGlow(x, y, 60, 0.15, '255,255,255'); hkCrater(x, y, 60, 3); hkRocks(x, y, 8, 220, undefined, 0, false); for (let i = 0; i < 8; i++) { const a = Math.random() * TAU; rfx({ k: 'plflame', x, y, vx: Math.cos(a) * rand(80, 200), vy: Math.sin(a) * rand(80, 200), drag: 0.1, life: rand(0.3, 0.5), s: rand(14, 22) }); } for (let i = 0; i < 3; i++) rkSmoke(x + rand(-10, 10), y + rand(-10, 10), rand(18, 26), 1, 25); }
function wbUltFx(Q) { rfx({ k: 'wbtxt', x: Q.x, y: Q.y - 44, txt: '¡Minas fuera!', life: 0.9 }); rkRing(Q.x, Q.y, 6, 80, 0.3, 4, WB_ORANGE, 0); }

// ---------------------------------------------------------------- capas
function drawBolaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'wbskid') { const f = o.t / o.life; g.save(); g.globalAlpha = 0.35 * (1 - f); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); g.fillStyle = '#0c0a09'; g.fillRect(-7, -9, 14, 3); g.fillRect(-7, 6, 14, 3); g.restore(); }
  for (const Q of players) if (Q.c.id === 'bola' && !Q.dead) wbRollTick(Q);
}
function drawBolaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 119 || o.k.charCodeAt(1) !== 98) continue;   // solo las 'wb…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'wbtxt') { const sc = f < 0.15 ? rkBack(f / 0.15) : 1; g.save(); g.translate(x, y - f * 14); g.scale(sc, sc); g.rotate(-0.08); g.globalAlpha = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1; g.font = '900 14px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1e293b'; g.strokeText(o.txt, 0, 0); g.fillStyle = '#fde68a'; g.fillText(o.txt, 0, 0); g.restore(); }
    else if (o.k === 'wbhook') {   // garra con cable: sale, se clava y se recoge
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, p = f < 0.3 ? rkOut(f / 0.3) : 1 - rkOut((f - 0.3) / 0.7), hx = qx + (o.tx - cx - qx) * p, hy = qy + (o.ty - cy - qy) * p, a = Math.atan2(o.ty - cy - qy, o.tx - cx - qx);
      g.save(); g.strokeStyle = '#334155'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(qx, qy); for (let i = 1; i <= 8; i++) { const q = i / 8; g.lineTo(qx + (hx - qx) * q + Math.sin(q * 12 + o.t * 30) * (1 - p) * 4, qy + (hy - qy) * q); } g.stroke(); g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.stroke();
      g.translate(hx, hy); g.rotate(a); for (const s of [-1, 1]) { g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, s * 8, 14, s * 3); g.stroke(); } hcirc(0, 0, 5, '#64748b', '#0f172a', 1.5); g.restore();
    }
    else if (o.k === 'wbpull') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = `rgb(${WB_STEEL})`; g.lineWidth = 2; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(x, y); g.lineTo(o.tx - cx, o.ty - cy); g.stroke(); g.restore(); }
  }
  g.globalAlpha = 1;
}
