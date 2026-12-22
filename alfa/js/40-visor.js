'use strict';
// =============================================================== Visor (Cíclope, X-Men): rayos ópticos de fuerza conmocionadora
// Estética: rojo rubí. El visor destella en horizontal, los rayos golpean con fuerza (no queman): ondas de choque,
// polvo empujado, escombros; los rebotes se calculan con líneas geométricas. Solo visual (motor RFX y marcas KFX).

const VS_RED = '239,68,68', VS_PINK = '254,202,202';
function vsVisorFlash(Q, k) { rfx({ k: 'vsflash', x: Q.x, y: Q.y, life: 0.12 + k * 0.1, a: Q.angle, s: 1 + k, Q }); }
function vsImpact(x, y, a, big) {   // golpe de fuerza: onda, polvo empujado en la dirección del rayo, chispas y escombros
  rkGlow(x, y, big ? 70 : 40, 0.15, VS_RED); rkRing(x, y, 6, big ? 70 : 40, 0.25, big ? 6 : 4, VS_PINK, 0);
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
  for (let i = 0; i < 6; i++) {   // ondas de choque que avanzan por el rayo (anillos aplastados)
    const p = (t * 1.8 + i / 6) % 1, d = p * Math.min(L, 1100), x = ox + ux * d - cx, y = oy + uy * d - cy;
    g.save(); g.translate(x, y); g.rotate(b.ang); g.globalAlpha = fade * (1 - p) * 0.7; g.strokeStyle = `rgb(${VS_PINK})`; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, w * 0.1, w * (0.55 + p * 0.25), 0, 0, TAU); g.stroke(); g.restore();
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
    else if (o.k === 'vspath') { g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = `rgb(${VS_PINK})`; g.lineWidth = 1; g.setLineDash([6, 5]); g.beginPath(); o.pts.forEach((p, i) => i ? g.lineTo(p[0] - cx, p[1] - cy) : g.moveTo(p[0] - cx, p[1] - cy)); g.stroke(); g.setLineDash([]); }
    else if (o.k === 'vsangle') { const x = o.x - cx, y = o.y - cy; let d = o.a1 - o.a0; d = Math.atan2(Math.sin(d), Math.cos(d)); g.globalAlpha = 0.85 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 18, o.a0, o.a0 + d * Math.min(1, f * 4), d < 0); g.stroke(); g.font = '700 9px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillStyle = `rgb(${VS_PINK})`; g.fillText(Math.round(Math.abs(d) * 180 / Math.PI) + '°', x + Math.cos(o.a0 + d / 2) * 28, y + Math.sin(o.a0 + d / 2) * 28 + 3); }
  }
  g.globalAlpha = 1;
}
