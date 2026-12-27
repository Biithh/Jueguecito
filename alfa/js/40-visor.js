'use strict';
// =============================================================== Visor (Cíclope, X-Men): rayos ópticos de fuerza conmocionadora
// Estética: rojo rubí. El visor destella en horizontal, los rayos golpean con fuerza (no queman): ondas de choque,
// polvo empujado, escombros; los rebotes se calculan con líneas geométricas. Solo visual (motor RFX y marcas KFX).

const VS_RED = '239,68,68', VS_PINK = '254,202,202';
function vsVisorFlash(Q, k) { rfx({ k: 'vsflash', x: Q.x, y: Q.y, life: 0.12 + k * 0.1, a: Q.angle, s: 1 + k, Q }); }
function vsImpact(x, y, a, big) {   // golpe de fuerza: onda, polvo empujado en la dirección del rayo, chispas y escombros
  rkGlow(x, y, big ? 70 : 40, 0.15, VS_RED); rfx({ k: 'vsgolpe', x, y, life: big ? 0.34 : 0.24, a, R: big ? 74 : 44 });
  for (let i = 0; i < (big ? 4 : 2); i++) kjDust(x, y, big ? 20 : 12, 0.5, Math.cos(a + rand(-0.6, 0.6)) * 160, Math.sin(a + rand(-0.6, 0.6)) * 160);
  rkSparks(x, y, big ? 6 : 3, 280, VS_RED, a, 0.7); if (big) rkChunk(x, y, a + rand(-0.5, 0.5), 200, '#57534e');
}
function vsHit(b, e) { const a = Math.atan2(b.vy, b.vx); vsImpact(e.x, e.y, a, false); }
function vsShotFx(Q) { vsVisorFlash(Q, 0); }

// ---------------------------------------------------------------- rebote óptico: cada rebote con su destello y el ángulo calculado
function vsBounceFx(pts) {
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], q = pts[i - 1], a = Math.atan2(p.y - q.y, p.x - q.x);
    later(i * 0.025, () => { vsImpact(p.x, p.y, a, true); rfx({ k: 'vsangle', x: p.x, y: p.y, life: 0.6, a0: a + Math.PI, a1: i + 1 < pts.length ? Math.atan2(pts[i + 1].y - p.y, pts[i + 1].x - p.x) : a }); });
  }
  rfx({ k: 'vspath', life: 0.45, pts: pts.map(p => [p.x, p.y]) });
  game.shake = Math.max(game.shake, 4);
}

// ---------------------------------------------------------------- ulti: se abre el visor (carga) y rayo de fuerza total
function vsChargeFx(Q, cx, cy) {
  const b = Q.breath, p = 1 - b.t / b.total, g = ctx, x = Q.x - cx, y = Q.y - cy, a = b.ang, ex = x + Math.cos(a) * Q.r * 0.6, ey = y + Math.sin(a) * Q.r * 0.6;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.3 + p * 0.6; g.drawImage(rkGlowSpr(VS_RED), ex - 30 - p * 40, ey - 30 - p * 40, 60 + p * 80, 60 + p * 80);
  g.save(); g.translate(ex, ey); g.rotate(a + Math.PI / 2); g.globalAlpha = 0.5 + p * 0.5; g.fillStyle = `rgb(${VS_PINK})`; g.fillRect(-60 * p - 10, -1.5, 120 * p + 20, 3); g.globalAlpha = 0.3 * p; g.fillRect(-120 * p, -4, 240 * p, 8); g.restore();   // destello horizontal del visor
  for (let i = 0; i < 4; i++) { const s = (i % 2 ? 1 : -1), off = (6 + i * 3) * s, ux = Math.cos(a), uy = Math.sin(a); g.globalAlpha = 0.4 * p; g.strokeStyle = `rgb(${VS_RED})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ex - uy * off, ey + ux * off); g.lineTo(ex - uy * off + ux * (30 + p * 70) * Math.random(), ey + ux * off + uy * (30 + p * 70) * Math.random()); g.stroke(); }   // la luz se escapa por los bordes
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (p > 0.5) game.shake = Math.max(game.shake, p * 3);
}
function vsBeamFx(Q, b, cx, cy, w, fade) {
  const t = game.t, e = b.eye || 14, ox = Q.x + Math.cos(b.ang) * e, oy = Q.y + Math.sin(b.ang) * e, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), g = ctx;
  if (!Q._vsB || Q._vsB.b !== b) { Q._vsB = { b, last: 0, wave: 0 }; rkGlow(ox, oy, 120, 0.3, '255,255,255'); game.shake = Math.max(game.shake, 10); }
  const st = Q._vsB;
  g.globalCompositeOperation = 'lighter';
  const lb = Math.min(L, 1300); if (OPT.fx !== 'bajo' && lb > 60) for (let i = 0; i < 9; i++) {   // hebras de fuerza que se escapan del chorro y vuelven a él, y pulsos de luz que lo recorren
    const v = t * 2.1 + i / 9, p = v % 1, k = Math.floor(v) * 17 + i, q = srnd(k, 1221) < 0.5 ? 1 : -1, d0 = 50 + p * (lb - 50), l = 90 + 120 * srnd(k, 1222), h = w * (0.52 + 0.2 * srnd(k, 1223)) * Math.min(1, d0 / 170), X = d => ox + ux * d - cx, Y = d => oy + uy * d - cy;
    g.globalAlpha = fade * Math.sin(Math.PI * p) * 0.9; g.strokeStyle = i % 3 ? '#ff5a6e' : '#ffb3b8'; g.lineCap = 'round'; g.lineWidth = i % 3 ? 3.4 : 1.8; g.beginPath(); g.moveTo(X(d0) - uy * q * h * 0.7, Y(d0) + ux * q * h * 0.7); g.quadraticCurveTo(X(d0 + l * 0.5) - uy * q * h * 1.02, Y(d0 + l * 0.5) + ux * q * h * 1.02, X(d0 + l) - uy * q * h * 0.75, Y(d0 + l) + ux * q * h * 0.75); g.stroke();
  }
  const ir = w * 2.5 + Math.sin(t * 40) * 6; g.globalAlpha = fade; g.drawImage(rkGlowSpr(VS_RED), ox + ux * L - cx - ir, oy + uy * L - cy - ir, ir * 2, ir * 2);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (t - st.last > 0.07) {
    st.last = t; const ex = ox + ux * L, ey = oy + uy * L; vsImpact(ex, ey, b.ang, true); kfx({ k: 'scar', x: Q.x, y: Q.y, ang: b.ang, arc: 0.06, R: Math.min(L, 900), life: 1.2, rgb: VS_RED });
    for (let i = 0; i < 2; i++) { const d = rand(40, Math.min(L, 900)), s = Math.random() < 0.5 ? 1 : -1; kjDust(ox + ux * d - uy * s * w * 0.6, oy + uy * d + ux * s * w * 0.6, 16, 0.6, -uy * s * 160, ux * s * 160); }   // polvo apartado a los lados
  }
}

// ---------------------------------------------------------------- capas
function drawVisorGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'visor' && Q.breath && Q.breath.phase === 'charge') vsChargeFx(Q, cx, cy); }
function drawVisorAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'vsflash' && o.Q) { const Q = o.Q, ex = Q.x - cx + Math.cos(Q.angle) * Q.r * 0.6, ey = Q.y - cy + Math.sin(Q.angle) * Q.r * 0.6; g.save(); g.translate(ex, ey); g.rotate(Q.angle + Math.PI / 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = `rgb(${VS_PINK})`; g.fillRect(-18 * o.s, -1.5, 36 * o.s, 3); g.drawImage(rkGlowSpr(VS_RED), -16, -16, 32, 32); g.restore(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'vsgolpe') {   // el rayo golpea: abanico de esquirlas de luz lanzado hacia donde iba, nada de aros
      const x = o.x - cx, y = o.y - cy, n = OPT.fx === 'bajo' ? 5 : 11, v = 1 - (1 - f) ** 2.6, cl = efClaro(), k = Math.round(o.x * 3 + o.y); g.save(); g.translate(x, y); g.rotate(o.a); if (!cl) g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) { const q = srnd(i + k, 4411), b = (i / (n - 1) - 0.5) * 2, A = b * 1.15 + (i % 4 === 3 ? Math.PI : 0), m = 1 - Math.abs(b) * 0.5, d = o.R * (0.12 + 0.7 * v * m * (0.6 + 0.4 * q)), l = o.R * (0.2 + 0.55 * q) * m * (1 - f * 0.7), w = o.R * 0.05 * (0.5 + q) * (1 - f); for (const [c, z, al] of [[cl ? '#c81e2c' : `rgb(${VS_RED})`, 1.6, 0.85], ['#fff1f2', 0.6, 1]]) { g.globalAlpha = al * (1 - f * f); g.fillStyle = c; g.save(); g.rotate(A); g.beginPath(); g.moveTo(d, 0); g.quadraticCurveTo(d + l * 0.72, -w * z, d + l, 0); g.quadraticCurveTo(d + l * 0.72, w * z, d, 0); g.fill(); g.restore(); } }
      g.restore(); g.globalAlpha = 1; }
    else if (o.k === 'vspath') {   // el rayo rebotando: tramo a tramo, con alma blanca y canto rojo que se afina
      const cl = efClaro(), N = o.pts.length - 1, u = o.t / (N * 0.025 + 0.02); g.save(); g.lineCap = g.lineJoin = 'round'; if (!cl) g.globalCompositeOperation = 'lighter'; for (const [c, w, al] of [[cl ? '#c81e2c' : `rgb(${VS_RED})`, 11, 0.4], [cl ? '#ef3340' : `rgb(${VS_RED})`, 6, 0.8], ['#ffe0e0', 2.2, 1]]) { g.globalAlpha = al * (1 - f * f); g.strokeStyle = c; g.lineWidth = Math.max(0.6, w * (1 - f)); g.beginPath(); g.moveTo(o.pts[0][0] - cx, o.pts[0][1] - cy); for (let i = 1; i <= N; i++) { const z = Math.min(1, u * N - i + 1); if (z <= 0) break; const p = o.pts[i - 1], q = o.pts[i]; g.lineTo(p[0] + (q[0] - p[0]) * z - cx, p[1] + (q[1] - p[1]) * z - cy); } g.stroke(); } g.restore(); }
    else if (o.k === 'vsangle') { const x = o.x - cx, y = o.y - cy; let d = o.a1 - o.a0; d = Math.atan2(Math.sin(d), Math.cos(d)); g.globalAlpha = 0.85 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 18, o.a0, o.a0 + d * Math.min(1, f * 4), d < 0); g.stroke(); g.font = '700 9px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillStyle = `rgb(${VS_PINK})`; g.fillText(Math.round(Math.abs(d) * 180 / Math.PI) + '°', x + Math.cos(o.a0 + d / 2) * 28, y + Math.sin(o.a0 + d / 2) * 28 + 3); }
  }
  g.globalAlpha = 1;
}
