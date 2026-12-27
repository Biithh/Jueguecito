'use strict';
// =============================================================== Sombra (Batman): batarang, bomba de humo, batgancho y «Noche cerrada»
// Estética: noche, negro y gris azulado, murciélagos, la batseñal amarilla y el humo denso que lo esconde todo.
// Solo visual (motor RFX y marcas KFX).

const SB_BLUE = '165,180,252', SB_YEL = '253,224,71';
function sbBatPath(g, s, flap) {   // silueta de murciélago (alas que baten con flap de -1 a 1)
  const w = s, h = s * (0.45 + 0.15 * flap);
  g.beginPath(); g.moveTo(0, -h * 0.35); g.lineTo(w * 0.12, -h * 0.75); g.lineTo(w * 0.2, -h * 0.3);
  g.quadraticCurveTo(w * 0.6, -h * 0.9 - flap * h * 0.5, w, -h * 0.4 - flap * h * 0.4); g.quadraticCurveTo(w * 0.8, -h * 0.05, w * 0.72, h * 0.2); g.quadraticCurveTo(w * 0.55, 0, w * 0.45, h * 0.3); g.quadraticCurveTo(w * 0.3, h * 0.05, w * 0.15, h * 0.4); g.lineTo(0, h * 0.25);
  g.lineTo(-w * 0.15, h * 0.4); g.quadraticCurveTo(-w * 0.3, h * 0.05, -w * 0.45, h * 0.3); g.quadraticCurveTo(-w * 0.55, 0, -w * 0.72, h * 0.2); g.quadraticCurveTo(-w * 0.8, -h * 0.05, -w, -h * 0.4 - flap * h * 0.4); g.quadraticCurveTo(-w * 0.6, -h * 0.9 - flap * h * 0.5, -w * 0.2, -h * 0.3); g.lineTo(-w * 0.12, -h * 0.75); g.closePath();
}
function sbBats(x, y, n, sp, life) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (sp || 200) * rand(0.6, 1.2); rfx({ k: 'sbbat', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.85, life: (life || 1.2) * rand(0.7, 1.1), s: rand(7, 12), ph: Math.random() * TAU, wob: rand(-1, 1) }); } }
function sbSmokeSpr() { return rkSpr('sbsmoke', 128, (g, S) => { const gr = g.createRadialGradient(S * 0.45, S * 0.42, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(118,126,142,.9)'); gr.addColorStop(0.5, 'rgba(84,90,108,.72)'); gr.addColorStop(0.8, 'rgba(52,58,74,.32)'); gr.addColorStop(1, 'rgba(30,34,46,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }

// ---------------------------------------------------------------- 1) BATARANG
function drawBatarang(b, x, y) {
  const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, rot = game.t * 22 + (b.rot || 0), s = Math.max(16, (b.r || 8) * 2);
  for (let i = 3; i >= 1; i--) { g.save(); g.translate(x - ux * i * 10, y - uy * i * 10); g.rotate(rot - i * 0.5); g.globalAlpha = 0.14 * (4 - i); g.fillStyle = `rgb(${SB_BLUE})`; sbBatPath(g, s, 0); g.fill(); g.restore(); }
  g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + 8, s * 0.7, s * 0.25, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#111827'; g.strokeStyle = `rgb(${SB_BLUE})`; g.lineWidth = 1.4; sbBatPath(g, s, 0); g.fill(); g.stroke(); g.restore();
}
function sbHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkGlow(b.x, b.y, 28, 0.12, SB_BLUE); rkSparks(b.x, b.y, 5, 260, '226,232,240', a, 1.2); }

// ---------------------------------------------------------------- 2) BOMBA DE HUMO (zona 'smoke')
function drawBatSmoke(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, R = z.r, endT = z.life - z.t;
  if (!z._sb) { z._sb = true; rkGlow(z.x, z.y, 90, 0.2, '255,255,255'); rkRing(z.x, z.y, 10, R * 1.1, 0.35, 6, SB_BLUE, 0); sbBats(z.x, z.y, 14, 260, 1.3); game.shake = Math.max(game.shake, 3); }
  const grow = rkOut(Math.min(1, t / 0.4)), fade = Math.min(1, endT / 0.8), spread = 1 + (1 - fade) * 0.35, N = OPT.fx === 'bajo' ? 10 : 16;
  const HA = efHoja('fx-humo', '#4a5676', 512, 256), HB = efHoja('fx-humo', '#8b98b8', 512, 256);
  if (HA && HB) {   // humo con volumen: base oscura azulada y crestas claras; al irse sube y se abre
    const n = OPT.fx === 'bajo' ? 7 : 16; g.globalAlpha = 0.45 * fade * grow; g.drawImage(cdSoft('6,9,18'), x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2);
    for (let i = 0; i < n; i++) { const j = (i * 7) % n, c = 0.74 * Math.sqrt((j + 0.3) / n), a = j * 2.4 + t * 0.22 + 0.25 * Math.sin(t * 0.9 + i), d = R * c * grow * spread, s = R * (0.66 - 0.2 * c) * (0.55 + 0.45 * grow) * spread * (1 + 0.05 * Math.sin(t * 1.7 + i)), ab = i < n * 0.6;
      g.globalAlpha = (ab ? 1 : 0.8) * fade; efCuadro(g, ab ? HA : HB, 128, i % 3, x + Math.cos(a) * d, y + Math.sin(a) * d - (1 - fade) * 20, s, i * 1.3 + t * 0.14, i % 2 ? 1 : -1); }
  } else for (let i = 0; i < N; i++) {   // bocanadas que se arremolinan despacio (capa de abajo más oscura, arriba más clara)
    const a = srnd(i, 1) * TAU + t * (0.25 + srnd(i, 2) * 0.3) * (i % 2 ? 1 : -1), d = R * (0.15 + 0.6 * srnd(i, 3)) * grow * spread, s = R * (0.4 + 0.25 * srnd(i, 4)) * (0.6 + 0.4 * grow);
    g.globalAlpha = (0.8 + 0.2 * Math.sin(t * 0.8 + i)) * fade; g.drawImage(sbSmokeSpr(), x + Math.cos(a) * d - s, y + Math.sin(a) * d - s - (1 - fade) * 20, s * 2, s * 2);
  }
  for (const e of enemies) {   // los que están dentro, desorientados: «?»
    if (e.dead || (e.x - z.x) ** 2 + (e.y - z.y) ** 2 > R * R) continue;
    const ex = e.x - cx, ey = e.y - cy - e.r - 12 + Math.sin(game.t * 4 + e.x) * 2; g.globalAlpha = fade; g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b1120'; g.strokeText('?', ex, ey); g.fillStyle = '#e0e7ff'; g.fillText('?', ex, ey);
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 3) BATGANCHO
function sbHookFx(Q, cx, cy) {
  const h = Q.sbHook, dt = game.t - h.t; if (!(dt >= 0 && dt < 0.5)) return;
  const st = Q._sb || (Q._sb = {}), g = ctx;
  if (st.hook !== h.t) { st.hook = h.t; rkRing(h.ex, h.ey, 8, 60, 0.3, 4, SB_BLUE, 0); kjDust(h.ex, h.ey, 18, 0.5); sbBats(h.sx, h.sy, 4, 120, 0.8); for (let i = 0; i < 6; i++) { const f = i / 6; rfx({ k: 'sbcape', x: h.sx + (h.ex - h.sx) * f, y: h.sy + (h.ey - h.sy) * f, life: 0.35 + f * 0.1, a: Math.atan2(h.ey - h.sy, h.ex - h.sx) }); } }
  const a = Math.atan2(h.ey - h.sy, h.ex - h.sx), ret = dt < 0.15 ? 1 : 1 - (dt - 0.15) / 0.35, hx = h.ex + Math.cos(a) * 40, hy = h.ey + Math.sin(a) * 40, tx = Q.x + (hx - Q.x) * ret, ty = Q.y + (hy - Q.y) * ret;
  g.globalAlpha = Math.min(1, ret * 2); g.strokeStyle = '#111827'; g.lineWidth = 3; g.beginPath(); g.moveTo(Q.x - cx, Q.y - cy); g.lineTo(tx - cx, ty - cy); g.stroke(); g.strokeStyle = `rgb(${SB_BLUE})`; g.lineWidth = 1; g.stroke();
  g.save(); g.translate(tx - cx, ty - cy); g.rotate(a); g.fillStyle = '#1f2937'; g.strokeStyle = `rgb(${SB_BLUE})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(8, 0); g.lineTo(-4, -7); g.lineTo(-1, 0); g.lineTo(-4, 7); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 4) NOCHE CERRADA (ultBuff 'night')
function sbNightFx(Q, cx, cy, lay) {
  const st = Q._sb || (Q._sb = {}), on = Q.ultBuff && Q.ultBuff.id === 'night';
  if (lay === 0) {
    if (on && !st.night) { st.night = { t0: game.t }; sbBats(Q.x, Q.y, 34, 380, 1.6); rkRing(Q.x, Q.y, 20, Math.max(VW, VH) * 0.7, 0.8, 10, SB_BLUE, 0); game.shake = Math.max(game.shake, 6);
      st.night.marks = enemies.filter(e => !e.dead && onScreen(e, 0)).slice(0, 30); }
    if (!on && st.night) { st.night = null; sbBats(Q.x, Q.y, 10, 200, 1); }
    if (!on) return;
    // la batseñal: un círculo de luz amarilla con la silueta del murciélago, que recorre despacio el suelo
    const t = game.t - st.night.t0, k = Math.min(1, t / 0.6) * Math.min(1, Q.ultBuff.t / 0.6), g = ctx;
    const sx = Q.x - cx + Math.sin(t * 0.7) * 180, sy = Q.y - cy - 140 + Math.cos(t * 0.5) * 60, R = 88;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * k; g.drawImage(rkGlowSpr(SB_YEL), sx - R * 1.4, sy - R, R * 2.8, R * 2); g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(sx, sy); g.scale(1, 0.72); g.globalAlpha = 0.85 * k; g.fillStyle = '#0b0b10'; sbBatPath(g, R * 0.75, 0); g.fill(); g.restore();
    g.globalAlpha = 0.55 * k; g.strokeStyle = `rgb(${SB_YEL})`; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy, R, R * 0.72, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
  } else if (on && st.night) {
    const g = ctx, t = game.t;
    for (const e of st.night.marks) { if (e.dead || game.t - st.night.t0 > 2.5) continue; for (let i = 0; i < 2; i++) { const a = t * 5 + i * Math.PI + e.x, bx = e.x - cx + Math.cos(a) * (e.r + 8), by = e.y - cy - e.r * 0.5 + Math.sin(a) * 5; g.save(); g.translate(bx, by); g.fillStyle = '#0b0b10'; g.strokeStyle = `rgba(${SB_BLUE},.8)`; g.lineWidth = 0.8; sbBatPath(g, 7, Math.sin(t * 25 + i)); g.fill(); g.stroke(); g.restore(); } }
    if (Math.random() < 0.08) { const side = Math.random() < 0.5 ? -1 : 1; rfx({ k: 'sbbat', x: Q.x + side * VW * 0.6, y: Q.y + rand(-VH * 0.4, VH * 0.4), vx: -side * rand(260, 360), vy: rand(-40, 40), drag: 1, life: 3, s: rand(8, 12), ph: Math.random() * TAU, wob: rand(-1, 1) }); }
    // los ojos blancos de la máscara brillan en la oscuridad
    const x = Q.x - cx, y = Q.y - cy, a = Q.angle; g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) { const ex = x + Math.cos(a) * 6 - Math.sin(a) * s * 4, ey = y + Math.sin(a) * 6 + Math.cos(a) * s * 4; g.globalAlpha = 0.9; g.drawImage(rkGlowSpr('255,255,255'), ex - 6, ey - 6, 12, 12); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- capas
function drawSombraGround(cx, cy) { for (const Q of players) { if (Q.dead || Q.c.id !== 'sombra') continue; sbNightFx(Q, cx, cy, 0); if (Q.sbHook) sbHookFx(Q, cx, cy); } }
function drawSombraAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k === 'sbbat') { const f = o.t / o.life, x = o.x - cx + Math.sin(o.t * 6 + o.ph) * 10 * o.wob, y = o.y - cy - o.t * 20; g.save(); g.translate(x, y); g.rotate(Math.atan2(o.vy, o.vx) * 0.2); g.globalAlpha = Math.min(1, (1 - f) * 3, o.t * 8); g.fillStyle = '#0b0b10'; g.strokeStyle = `rgba(${SB_BLUE},.7)`; g.lineWidth = 0.8; sbBatPath(g, o.s, Math.sin(o.t * 28 + o.ph)); g.fill(); g.stroke(); g.restore(); }
    else if (o.k === 'sbcape') { const f = o.t / o.life; g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a + Math.PI / 2); g.globalAlpha = 0.45 * (1 - f); g.fillStyle = '#111827'; sbBatPath(g, 22, 0.3); g.fill(); g.restore(); }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'sombra') sbNightFx(Q, cx, cy, 1);
}
