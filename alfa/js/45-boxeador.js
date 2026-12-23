'use strict';
// =============================================================== Boxeador (Itadori, Jujutsu Kaisen): puño divergente, Destello oscuro y forma maldita
// Estética: energía maldita azul que llega con retraso tras cada puñetazo; el Destello oscuro distorsiona el espacio
// con chispas negras de borde rojo; en la forma maldita aparecen las marcas de Sukuna y cortes rojos.
// Solo visual (motor RFX y marcas KFX).

const BX_BLUE = '96,165,250', BX_RED = '239,68,68';
function bxBlackBolt(x, y, a, L) {   // rayo negro con borde rojo
  const pts = [[x, y]]; let px = x, py = y; for (let i = 0; i < 6; i++) { px += Math.cos(a + rand(-0.8, 0.8)) * L / 6; py += Math.sin(a + rand(-0.8, 0.8)) * L / 6; pts.push([px, py]); }
  rfx({ k: 'bxbolt', pts, life: rand(0.22, 0.35) });
}
// puñetazo normal: golpe y, un instante después, la energía maldita que llega tarde (puño divergente)
function bxPunchFx(s) {
  if (s._bx) return; s._bx = true; const R = s.range + 12;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    rkGlow(e.x, e.y, 30, 0.1, '255,255,255'); rkSparks(e.x, e.y, 3, 240, '226,232,240', s.ang, 0.6);
    const ex = e.x, ey = e.y; later(0.12, () => { rkGlow(ex, ey, 40, 0.18, BX_BLUE); rkRing(ex, ey, 6, 36, 0.22, 4, BX_BLUE, 2); });
    break;
  }
}
// Destello oscuro: distorsión, chispas negras, onda roja, «黒閃» y un instante de pantalla oscura
function bxBlackFlashFx(hit) {
  const f = hit[0]; if (!f) return; const x = f.x, y = f.y, a = Math.atan2(y - P.y, x - P.x);
  for (let i = 0; i < 9; i++) bxBlackBolt(x, y, a + rand(-1.4, 1.4), rand(40, 90));
  rkGlow(x, y, 90, 0.2, BX_RED); rkRing(x, y, 10, 110, 0.35, 10, BX_RED, 6); rkRing(x, y, 6, 60, 0.2, 4, '255,255,255', 0);
  rfx({ k: 'bxwarp', x, y, life: 0.35 }); rfx({ k: 'bxkanji', x, y: y - 46, life: 0.9 }); rfx({ k: 'bxdark', life: 0.18 });
  for (let i = 0; i < 6; i++) rkChunk(x, y, a + rand(-0.8, 0.8), rand(150, 300), '#1c1917');
  later(0.1, () => kjCracks(x, y, 10, 70, 7, 1.2, BX_RED));
}
// puño divergente (C): golpe y explosión de energía maldita azul con retraso
function bxDivergentFx(t) {
  rkGlow(t.x, t.y, 40, 0.15, '255,255,255'); jkPow(t.x, t.y, 22, 0.18);
  later(0.18, () => { rkGlow(t.x, t.y, 110, 0.3, BX_BLUE); rkRing(t.x, t.y, 10, 100, 0.4, 9, BX_BLUE, 6); rkRing(t.x, t.y, 6, 70, 0.3, 4, '255,255,255', 0); for (let i = 0; i < 10; i++) rfx({ k: 'bxflame', x: t.x + rand(-30, 30), y: t.y + rand(-30, 30), z: 0, vz: rand(40, 110), life: rand(0.4, 0.7), s: rand(8, 14) }); game.shake = Math.max(game.shake, 6); });
}
// forma maldita: marcas de Sukuna, aura roja con llamas negras y cortes que marcan el suelo
function bxCurseFx(Q, cx, cy, lay) {
  const st = Q._bx || (Q._bx = {}), on = Q.curse > 0, g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (on && !st.cur) { st.cur = { t0: t }; rkGlow(Q.x, Q.y, 180, 0.4, BX_RED); rkRing(Q.x, Q.y, 20, 260, 0.6, 10, BX_RED, 6); for (let i = 0; i < 10; i++) bxBlackBolt(Q.x, Q.y, i / 10 * TAU, 90); game.shake = Math.max(game.shake, 10); kfx({ k: 'hkcrater', x: Q.x, y: Q.y, r: 120, life: 6, v: 1, rot: 0.6 }); kjDust(Q.x, Q.y, 80, 0.8); }
  if (!on && st.cur) { st.cur = null; }
  if (!on) return;
  const k = Math.min(1, (t - st.cur.t0) / 0.4);
  if (lay === 0) {
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.3 + 0.1 * Math.sin(t * 7)) * k; g.drawImage(rkGlowSpr(BX_RED), x - 60, y - 60, 120, 120); g.globalCompositeOperation = 'source-over';
    { const n = OPT.fx === 'bajo' ? 5 : 9; let ok = true; for (let i = 0; i < n && ok; i++) { const a = i / n * TAU + t * 0.35, r = Q.r * 0.75; ok = efLengua(g, 'maldito', x + Math.cos(a) * r, y + Math.sin(a) * r, 54 + 16 * Math.sin(t * 6 + i * 2.3), a + 0.25 * Math.sin(t * 4 + i), t * 0.9 + i * 0.37, 0.85 * k, i % 2); } }   // llamas malditas: negras con el filo rojo
    g.globalAlpha = 1;
  } else {   // marcas bajo los ojos (líneas negras), por encima de la ficha
    const a = Q.angle; g.strokeStyle = '#0b0b0f'; g.lineWidth = 1.6; g.globalAlpha = k;
    for (const s of [-1, 1]) { const ex = x + Math.cos(a) * Q.r * 0.35 - Math.sin(a) * s * Q.r * 0.38, ey = y + Math.sin(a) * Q.r * 0.35 + Math.cos(a) * s * Q.r * 0.38; g.beginPath(); g.moveTo(ex - Math.cos(a) * 4, ey - Math.sin(a) * 4); g.lineTo(ex + Math.cos(a) * 3, ey + Math.sin(a) * 3); g.stroke(); }
    g.globalAlpha = 1;
  }
}
function bxCutHit(b, e) { kfx({ k: 'scar', x: b.x - Math.cos(b.rot || 0) * 30, y: b.y - Math.sin(b.rot || 0) * 30, ang: b.rot || 0, arc: 0.9, R: 40, life: 1.4, rgb: BX_RED }); rkSparks(e.x, e.y, 4, 260, BX_RED); }

// ---------------------------------------------------------------- capas
function drawBoxGround(cx, cy) { for (const Q of players) if (!Q.dead && Q.c.id === 'boxeador') bxCurseFx(Q, cx, cy, 0); }
function drawBoxAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'bxbolt') { g.lineCap = 'round'; g.lineJoin = 'round'; const al = (1 - f) * (Math.sin(o.t * 60) > -0.4 ? 1 : 0.4); { const P = efQuiebra(efQuiebra(o.pts.map(p => [p[0] - cx, p[1] - cy]), 3, 0.3), 9, 0.3), sd = Math.floor(o.t * 24); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${BX_RED})`; g.globalAlpha = al * 0.35; g.fill(efTrazo(P, 22, sd)); g.globalAlpha = al; g.fill(efTrazo(P, 12, sd)); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0b0b0f'; g.fill(efTrazo(P, 6.5, sd)); g.restore(); } }
    else if (o.k === 'bxwarp') { const r = 20 + f * 60; g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = '#0b0b0f'; g.lineWidth = 6 * (1 - f) + 1; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr = r + Math.sin(a * 5 + o.t * 30) * 6; i ? g.lineTo(o.x - cx + Math.cos(a) * rr, o.y - cy + Math.sin(a) * rr) : g.moveTo(o.x - cx + Math.cos(a) * rr, o.y - cy + Math.sin(a) * rr); } g.closePath(); g.stroke(); }
    else if (o.k === 'bxkanji') { const s = rkBack(Math.min(1, f * 5)); g.save(); g.translate(o.x - cx, o.y - cy - f * 10); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.font = '900 28px serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#7f1d1d'; g.strokeText('黒閃', 0, 0); g.fillStyle = '#0b0b0f'; g.fillText('黒閃', 0, 0); g.restore(); }
    else if (o.k === 'bxdark') { g.globalAlpha = 0.35 * (1 - f); g.fillStyle = '#1a0505'; g.fillRect(0, 0, VW, VH); }
    else if (o.k === 'bxflame') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * f) * 0.9; const s = o.s * (1 - f * 0.5); g.drawImage(rkGlowSpr(BX_BLUE), o.x - cx - s, o.y - cy - o.z - s * 1.3, s * 2, s * 2.6); g.globalCompositeOperation = 'source-over'; }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'boxeador') bxCurseFx(Q, cx, cy, 1);
}
