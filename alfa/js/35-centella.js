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
    const X0 = st.px === undefined || (Q.x - st.px) ** 2 + (Q.y - st.py) ** 2 > 14400 ? Q.x - Math.cos(a) * 8 : st.px, Y0 = X0 === st.px ? st.py : Q.y - Math.sin(a) * 8; st.px = Q.x; st.py = Q.y;
    rfx({ k: 'ctghost', x: Q.x, y: Q.y, x0: X0, y0: Y0, life: ball ? 0.42 : 0.3, a, r: Q.r, ball });
    if (Math.random() < 0.6) rfx({ k: 'ctline', x: Q.x + rand(-14, 14), y: Q.y + rand(-14, 14), life: 0.2, a });
    if (ball) kfx({ k: 'melt', x1: X0, y1: Y0, x2: Q.x, y2: Q.y, w: 14, rgb: CT_SKY, life: 0.9 });
    for (const e of enemies) {   // golpe: destello azul, chispas y anillos dorados que saltan
      if (e.dead || st.hit.has(e)) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 > (Q.r + e.r + 10) ** 2) continue;
      st.hit.add(e); rkGlow(e.x, e.y, 44, 0.18, CT_SKY); rkRing(e.x, e.y, e.r * 0.5, e.r + 24, 0.25, 4, '255,255,255', 0); rkSparks(e.x, e.y, 5, 300, CT_SKY, a, 0.8); ctRings(e.x, e.y, 2);
    }
  }
  if (!fast) { st.hit.clear(); st.px = undefined; }
}

// ---------------------------------------------------------------- embestida cargada: revoluciones y explosión sónica
function ctChargeFx(Q, cx, cy) {
  const st = Q._ct || (Q._ct = { last: 0, hit: new Set() }), C = Q.spinCharge, g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (C) {
    const p = Math.min(1, C.t / 2), rev = Math.floor(C.t / 0.3);
    if (st.rev !== rev) { st.rev = rev; rkRing(Q.x, Q.y, 12, 40 + p * 40, 0.3, 3 + p * 4, CT_SKY, 0); for (let i = 0; i < 3; i++) kjDust(Q.x - Math.cos(Q.angle) * 36, Q.y - Math.sin(Q.angle) * 36, 14, 0.5, -Math.cos(Q.angle + rand(-0.6, 0.6)) * 160, -Math.sin(Q.angle + rand(-0.6, 0.6)) * 160); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + p * 0.5; g.drawImage(rkGlowSpr(CT_BLUE), x - 30 - p * 20, y - 30 - p * 20, 60 + p * 40, 60 + p * 40);
    g.strokeStyle = `rgb(${CT_SKY})`; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = game.t * 30 + i * TAU / 3; g.globalAlpha = 0.9; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, Q.r + 5, a, a + 1.2); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (p > 0.7 && Math.random() < 0.3) { const a = Math.random() * TAU; rkBolt(Q.x + Math.cos(a) * 14, Q.y + Math.sin(a) * 14, Q.x + Math.cos(a) * 34, Q.y + Math.sin(a) * 34, 0.1, CT_SKY); }
    st.charging = true;
  } else if (st.charging) {   // ¡suelta!: explosión sónica en cono hacia delante
    st.charging = false; const a = Q.angle;
    rkGlow(Q.x, Q.y, 90, 0.25, '255,255,255'); rfx({ k: 'ctboom', x: Q.x, y: Q.y, life: 0.4, a });
    for (let i = 0; i < 8; i++) kjDust(Q.x - Math.cos(a) * 34 + rand(-10, 10), Q.y - Math.sin(a) * 34 + rand(-10, 10), 18, 0.6, -Math.cos(a + rand(-0.8, 0.8)) * 200, -Math.sin(a + rand(-0.8, 0.8)) * 200);
    game.shake = Math.max(game.shake, 5);
  }
}

// ---------------------------------------------------------------- ulti: ciclón azul (zona 'tornado' con fx 'sonic')
function drawSonicTornado(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, k = Math.min(1, t / 0.4, (z.life - t) / 0.6);
  if (!z._ct) { z._ct = true; rkRing(z.x, z.y, 20, R * 1.3, 0.5, 10, CT_SKY, 6); rkGlow(z.x, z.y, R, 0.3, CT_BLUE); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(z.x + Math.cos(a) * R * 0.8, z.y + Math.sin(a) * R * 0.8, 26, 0.9, Math.cos(a + 1.5) * 180, Math.sin(a + 1.5) * 180); } }
  efCiclon(g, x, y, R, t, k, CT_BLUE, CT_SKY);
  for (let i = 0; i < 10; i++) { const a = srnd(i, 1) * TAU - t * (6 + i), r = R * (0.3 + 0.6 * srnd(i, 2)); g.globalAlpha = k; efPiedra(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 4 + 3 * srnd(i, 3), i, a * 2); }   // escombros que giran
  for (const e of enemies) { if (e.dead || (e.x - z.x) ** 2 + (e.y - z.y) ** 2 > R * R) continue; const ex = e.x - cx, ey = e.y - cy; g.save(); g.translate(ex, ey); g.rotate(-t * 12); g.globalAlpha = 0.75 * k; g.drawImage(efOjo(CT_SKY, 5), -e.r - 16, -e.r - 16, e.r * 2 + 32, e.r * 2 + 32); g.restore(); }
  if (Math.random() < 0.3) kjDust(z.x + rand(-R, R) * 0.8, z.y + rand(-R, R) * 0.8, 16, 0.5);
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawCentellaGround(cx, cy) { for (const Q of players) { if (Q.dead || Q.c.id !== 'centella') continue; ctMoveFx(Q); ctChargeFx(Q, cx, cy); } }
function ctCinta(g, L, cx, cy) {   // la estela de la bola: una sola cinta azul que se afila y se apaga hacia la cola
  const P = [[L[0].x0 - cx, L[0].y0 - cy, Math.max(0, 1 - L[0].t / L[0].life - 0.07), L[0].r]]; for (const o of L) P.push([o.x - cx, o.y - cy, 1 - o.t / o.life, o.r]);
  const A = P[0], Z = P[P.length - 1]; if (Math.abs(A[0] - Z[0]) + Math.abs(A[1] - Z[1]) < 2) return; const cl = efClaro(); g.globalCompositeOperation = cl ? 'source-over' : 'lighter'; g.globalAlpha = 1;   // en nieve y arena la luz sumada desaparece: ahí la cinta va pintada
  for (const [k, c, al] of cl ? [[1.25, '29,78,216', 0.5], [0.8, '59,130,246', 0.95], [0.26, '236,246,255', 1]] : [[1.25, CT_BLUE, 0.42], [0.72, '96,165,250', 0.6], [0.26, '236,246,255', 0.8]]) {
    const G = g.createLinearGradient(A[0], A[1], Z[0], Z[1]); G.addColorStop(0, `rgba(${c},0)`); G.addColorStop(0.5, `rgba(${c},${al * 0.4 * Z[2]})`); G.addColorStop(1, `rgba(${c},${al * Z[2]})`); g.fillStyle = G; g.beginPath(); const at = (i, q) => { const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = p[3] * 0.92 * p[2] * k * q; g.lineTo(p[0] - (b[1] - a[1]) / d * w, p[1] + (b[0] - a[0]) / d * w); };
    for (let i = 0; i < P.length; i++) at(i, 1); for (let i = P.length - 1; i >= 0; i--) at(i, -1); g.closePath(); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}
function drawCentellaAir(cx, cy) {
  const g = ctx, tiras = [], bolas = [], sil = [];
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'ctghost') {   // silueta con púas hacia atrás
      if (o.ball) { bolas.push(o); continue; }
      sil.push(o);
    } else if (o.k === 'ctline') { const x = o.x - cx, y = o.y - cy, c = Math.cos(o.a), s = Math.sin(o.a), L = 26 + 34 * f, w = 1.7 * (1 - f); g.globalAlpha = 0.8 * (1 - f); g.fillStyle = '#eaf4ff'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - c * 9 - s * w, y - s * 9 + c * w); g.lineTo(x - c * L, y - s * L); g.lineTo(x - c * 9 + s * w, y - s * 9 - c * w); g.fill(); }
    else if (o.k === 'ctring') {   // anillo dorado que gira (se ve de canto) y parpadea al final
      if (f > 0.7 && Math.sin(o.t * 40) < 0) continue; const x = o.x - cx, y = o.y - cy - o.z, w = Math.abs(Math.cos(o.t * 10 + o.ph)) * 6 + 1.5;
      g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(o.x - cx, o.y - cy, 5, 2, 0, 0, TAU); g.fill();
      g.globalAlpha = 1; g.strokeStyle = '#a16207'; g.lineWidth = 4.2; g.beginPath(); g.ellipse(x, y, w * 1.3, 8.5, 0, 0, TAU); g.stroke(); g.strokeStyle = '#fde047'; g.lineWidth = 2.6; g.stroke(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(CT_GOLD), x - 12, y - 12, 24, 24); g.globalCompositeOperation = 'source-over';
    } else if (o.k === 'ctboom') {   // cono sónico: anillos blancos que se abren hacia delante
      for (let i = 0; i < 3; i++) { const p = Math.min(1, Math.max(0, f * 1.5 - i * 0.16)); if (p > 0 && p < 1) efArco(g, o.x - cx - Math.cos(o.a) * 20, o.y - cy - Math.sin(o.a) * 20, 175 - i * 26, 0.15 + 0.8 * p, i ? '#7cc4ff' : '#ffffff', 0.95 * (1 - p * 0.5), o.a, 1.15); }
    }
  }
  if (sil.length) {   // carrera: una cinta azul une las posiciones y encima quedan un par de copias de luz del propio corredor
    sil.sort((p, q) => q.t - p.t); const c = [[]]; for (const o of sil) { const L = c[c.length - 1], q = L[L.length - 1]; if (q && (q.x !== o.x0 || q.y !== o.y0)) c.push([o]); else L.push(o); }
    for (const L of c) if (L.length > 1) ctCinta(g, L, cx, cy);
    sil.forEach((o, i) => { if (i % 2) bzGhost(g, o.x - cx, o.y - cy, o.a, 1, 0.42 * (1 - o.t / o.life), CT_BLUE, 'centella'); });
  }
  bolas.sort((p, q) => q.t - p.t); for (const o of bolas) { const u = tiras.find(L => { const q = L[L.length - 1]; return q.x === o.x0 && q.y === o.y0; }); if (u) u.push(o); else tiras.push([o]); }
  for (const L of tiras) ctCinta(g, L, cx, cy);
  g.globalAlpha = 1;
}
