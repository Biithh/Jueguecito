'use strict';
// =============================================================== Centella (Sonic): ataque teledirigido, embestida cargada, spin dash y tornado
// Estética: velocidad azul. Imágenes residuales con púas, líneas de velocidad, anillos dorados que saltan de los
// enemigos, revoluciones al cargar, explosión sónica y un ciclón azul. Solo visual (motor RFX y marcas KFX).

const CT_BLUE = '59,130,246', CT_SKY = '147,197,253', CT_GOLD = '250,204,21';
function ctRings(x, y, n) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(80, 170); rfx({ k: 'ctring', x, y, z: 8, vz: rand(180, 300), g: 700, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.5, life: rand(0.8, 1.1), ph: Math.random() * TAU }); } }

function ctMoveFx(Q) {   // al ir a toda velocidad (ataque, carga soltada, spin dash): imágenes residuales y líneas
  const st = Q._ct || (Q._ct = { last: 0, hit: new Set() }), fast = !!(Q.dash || Q.rush);
  if (fast && game.t - st.last > 0.028) {
    st.last = game.t; const a = Q.angle, ball = !!(Q.rush && Q.rush.ball);
    rfx({ k: 'ctghost', x: Q.x, y: Q.y, life: 0.3, a, r: Q.r, ball });
    if (Math.random() < 0.6) rfx({ k: 'ctline', x: Q.x + rand(-14, 14), y: Q.y + rand(-14, 14), life: 0.2, a });
    if (ball) kfx({ k: 'melt', x1: Q.x - Math.cos(a) * 8, y1: Q.y - Math.sin(a) * 8, x2: Q.x, y2: Q.y, w: 14, rgb: CT_SKY, life: 0.9 });
    for (const e of enemies) {   // golpe: destello azul, chispas y anillos dorados que saltan
      if (e.dead || st.hit.has(e)) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 > (Q.r + e.r + 10) ** 2) continue;
      st.hit.add(e); rkGlow(e.x, e.y, 44, 0.18, CT_SKY); rkRing(e.x, e.y, e.r * 0.5, e.r + 24, 0.25, 4, '255,255,255', 0); rkSparks(e.x, e.y, 5, 300, CT_SKY, a, 0.8); ctRings(e.x, e.y, 2);
    }
  }
  if (!fast) st.hit.clear();
}

// ---------------------------------------------------------------- embestida cargada: revoluciones y explosión sónica
function ctChargeFx(Q, cx, cy) {
  const st = Q._ct || (Q._ct = { last: 0, hit: new Set() }), C = Q.spinCharge, g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (C) {
    const p = Math.min(1, C.t / 2), rev = Math.floor(C.t / 0.3);
    if (st.rev !== rev) { st.rev = rev; rkRing(Q.x, Q.y, 12, 40 + p * 40, 0.3, 3 + p * 4, CT_SKY, 0); for (let i = 0; i < 3; i++) kjDust(Q.x - Math.cos(Q.angle) * 18, Q.y - Math.sin(Q.angle) * 18, 14, 0.5, -Math.cos(Q.angle + rand(-0.6, 0.6)) * 160, -Math.sin(Q.angle + rand(-0.6, 0.6)) * 160); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + p * 0.5; g.drawImage(rkGlowSpr(CT_BLUE), x - 30 - p * 20, y - 30 - p * 20, 60 + p * 40, 60 + p * 40);
    g.strokeStyle = `rgb(${CT_SKY})`; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = game.t * 30 + i * TAU / 3; g.globalAlpha = 0.9; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, Q.r + 5, a, a + 1.2); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (p > 0.7 && Math.random() < 0.3) { const a = Math.random() * TAU; rkBolt(Q.x + Math.cos(a) * 14, Q.y + Math.sin(a) * 14, Q.x + Math.cos(a) * 34, Q.y + Math.sin(a) * 34, 0.1, CT_SKY); }
    st.charging = true;
  } else if (st.charging) {   // ¡suelta!: explosión sónica en cono hacia delante
    st.charging = false; const a = Q.angle;
    rkGlow(Q.x, Q.y, 90, 0.25, '255,255,255'); rfx({ k: 'ctboom', x: Q.x, y: Q.y, life: 0.4, a });
    for (let i = 0; i < 8; i++) kjDust(Q.x - Math.cos(a) * 10 + rand(-10, 10), Q.y - Math.sin(a) * 10 + rand(-10, 10), 18, 0.6, -Math.cos(a + rand(-0.8, 0.8)) * 200, -Math.sin(a + rand(-0.8, 0.8)) * 200);
    game.shake = Math.max(game.shake, 5);
  }
}

// ---------------------------------------------------------------- ulti: ciclón azul (zona 'tornado' con fx 'sonic')
function drawSonicTornado(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, k = Math.min(1, t / 0.4, (z.life - t) / 0.6);
  if (!z._ct) { z._ct = true; rkRing(z.x, z.y, 20, R * 1.3, 0.5, 10, CT_SKY, 6); rkGlow(z.x, z.y, R, 0.3, CT_BLUE); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(z.x + Math.cos(a) * R * 0.8, z.y + Math.sin(a) * R * 0.8, 26, 0.9, Math.cos(a + 1.5) * 180, Math.sin(a + 1.5) * 180); } }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * k; g.drawImage(rkGlowSpr(CT_BLUE), x - R, y - R, R * 2, R * 2);
  g.globalCompositeOperation = 'source-over'; g.save(); g.translate(x, y); g.globalAlpha = 1; const hecho = Cerco.remolino(R * 1.04, -t * 9, '#1d6fe0', '#e6f6ff', k); g.restore(); g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  if (!hecho) for (let arm = 0; arm < 5; arm++) {   // brazos en espiral que giran muy rápido
    g.beginPath(); for (let i = 0; i <= 24; i++) { const s = i / 24, a = arm * TAU / 5 + s * 3.2 - t * 9, r = R * (0.12 + 0.88 * s); i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    g.globalAlpha = 0.35 * k; g.strokeStyle = `rgb(${CT_BLUE})`; g.lineWidth = 10; g.stroke(); g.globalAlpha = 0.85 * k; g.strokeStyle = `rgb(${CT_SKY})`; g.lineWidth = 3; g.stroke(); g.globalAlpha = 0.9 * k; g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 10; i++) { const a = srnd(i, 1) * TAU - t * (6 + i), r = R * (0.3 + 0.6 * srnd(i, 2)); g.globalAlpha = 0.7 * k; g.fillStyle = i % 3 ? '#78716c' : '#a8a29e'; g.fillRect(x + Math.cos(a) * r - 2, y + Math.sin(a) * r - 2, 4, 4); }   // escombros que giran
  for (const e of enemies) { if (e.dead || (e.x - z.x) ** 2 + (e.y - z.y) ** 2 > R * R) continue; const ex = e.x - cx, ey = e.y - cy; g.globalAlpha = 0.8 * k; g.strokeStyle = `rgb(${CT_SKY})`; g.lineWidth = 2; g.beginPath(); g.arc(ex, ey, e.r + 6, -t * 12, -t * 12 + 3.5); g.stroke(); }
  if (Math.random() < 0.3) kjDust(z.x + rand(-R, R) * 0.8, z.y + rand(-R, R) * 0.8, 16, 0.5);
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawCentellaGround(cx, cy) { for (const Q of players) { if (Q.dead || Q.c.id !== 'centella') continue; ctMoveFx(Q); ctChargeFx(Q, cx, cy); } }
function drawCentellaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'ctghost') {   // silueta con púas hacia atrás
      g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); g.globalAlpha = 0.45 * (1 - f); g.fillStyle = `rgb(${CT_BLUE})`;
      g.beginPath(); g.arc(0, 0, o.r, 0, TAU); g.fill(); if (!o.ball) for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(-o.r * 0.3, s * o.r * 0.6 - 4); g.lineTo(-o.r * 1.6, s * o.r * 0.9); g.lineTo(-o.r * 0.3, s * o.r * 0.6 + 4); g.fill(); }
      g.restore();
    } else if (o.k === 'ctline') { g.globalAlpha = 0.7 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(o.x - cx, o.y - cy); g.lineTo(o.x - cx - Math.cos(o.a) * 36, o.y - cy - Math.sin(o.a) * 36); g.stroke(); }
    else if (o.k === 'ctring') {   // anillo dorado que gira (se ve de canto) y parpadea al final
      if (f > 0.7 && Math.sin(o.t * 40) < 0) continue; const x = o.x - cx, y = o.y - cy - o.z, w = Math.abs(Math.cos(o.t * 10 + o.ph)) * 6 + 1.5;
      g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(o.x - cx, o.y - cy, 5, 2, 0, 0, TAU); g.fill();
      g.globalAlpha = 1; g.strokeStyle = '#a16207'; g.lineWidth = 4.2; g.beginPath(); g.ellipse(x, y, w * 1.3, 8.5, 0, 0, TAU); g.stroke(); g.strokeStyle = '#fde047'; g.lineWidth = 2.6; g.stroke(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(CT_GOLD), x - 12, y - 12, 24, 24); g.globalCompositeOperation = 'source-over';
    } else if (o.k === 'ctboom') {   // cono sónico: anillos blancos que se abren hacia delante
      const x = o.x - cx, y = o.y - cy; for (let i = 0; i < 3; i++) { const p = rkOut(Math.min(1, f * 1.6 - i * 0.15)); if (p <= 0) continue; const d = 20 + p * 110, w = 20 + p * 40; g.save(); g.translate(x + Math.cos(o.a) * d, y + Math.sin(o.a) * d); g.rotate(o.a); g.globalAlpha = (1 - p) * 0.9; g.strokeStyle = i ? `rgb(${CT_SKY})` : '#fff'; g.lineWidth = 4 - i; g.beginPath(); g.ellipse(0, 0, w * 0.3, w, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); g.restore(); }
    }
  }
  g.globalAlpha = 1;
}
