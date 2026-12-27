'use strict';
// =============================================================== Perro mágico (Jake): puñetazo elástico, brazo largo, brazo martillo y perro gigante
// Estética de dibujo animado: amarillo Jake, estrellas de cómic con pinchos, líneas de velocidad, nubes de
// transformación y efecto goma (estirar y encoger con rebote). Solo visual (motor RFX y marcas KFX).

const JK_Y = '#fbb83c', JK_D = '#a35c10', JK_RGB = '251,191,36';

function jkBurst(g, x, y, r, n, rot) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, rr = i % 2 ? r * 0.5 : r * (0.85 + 0.15 * Math.sin(i * 7.3)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function jkPow(x, y, r, life, a) { rfx({ k: 'jkpow', x, y, r, life, a, rot: Math.random() * TAU }); }   // estrella de cómic amarilla con borde
function jkCloud(x, y, R, life) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rfx({ k: 'jkcloud', x: x + Math.cos(a) * R * 0.5, y: y + Math.sin(a) * R * 0.5, r: R * rand(0.35, 0.5), life: life * rand(0.8, 1.1), vx: Math.cos(a) * R * 0.8, vy: Math.sin(a) * R * 0.8, drag: 0.05 }); } }

// ---------------------------------------------------------------- 1) PUÑETAZO ELÁSTICO (se llama desde el dibujo del tajo 'stretch')
function jkPunchFx(s, px, py, f, sz) {
  if (f < 0.3 || s._jk) return; s._jk = true;
  const tx = s.x + Math.cos(s.ang) * s.range, ty = s.y + Math.sin(s.ang) * s.range; let hit = false;
  for (const e of enemies) { if (e.dead) continue; if ((e.x - s.x) ** 2 + (e.y - s.y) ** 2 > (s.range + e.r + 10) ** 2) continue; let da = Math.atan2(e.y - s.y, e.x - s.x) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.45) continue; hit = true; jkPow(e.x, e.y, 26 + sz * 0.6, 0.27, s.ang); rkSparks(e.x, e.y, 4, 240, JK_RGB, s.ang, 0.8); kjDust(e.x, e.y, 16, 0.5, Math.cos(s.ang) * 80, Math.sin(s.ang) * 80); }
  if (!hit) kjDust(tx, ty, 12, 0.4);
}

// ---------------------------------------------------------------- 2) BRAZO LARGO (bala 'arm' que atrapa y tira)
function drawJakeArm(b, x, y) {
  const own = P; if (!own) return; const A = own._jkA && game.t - own._jkA.t < 0.1 && game.t >= own._jkA.t ? own._jkA : (own._jkA = { ag: 0 }); A.x = b.x; A.y = b.y; A.t = game.t;   // se apunta dónde va la mano para dibujar luego la vuelta
  jkBrazo(ctx, own.x - (b.x - x), own.y - (b.y - y), x, y, own.giant > 0 ? 2.2 : 1, 0, 5, 1);
}
function jkBrazo(g, ox, oy, x, y, th, puno, onda, ve) {   // brazo de goma con volumen que se adelgaza al estirarse; `puno`: mano cerrada; `ve`: rayas de velocidad
  const dx = x - ox, dy = y - oy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, t = game.t, N = 16, G = 6.4 * th * clamp(1.25 - L / 620, 0.72, 1.2), pts = [], bajo = OPT.fx === 'bajo';
  for (let i = 0; i <= N; i++) { const q = i / N, w = Math.sin(q * Math.PI) * Math.sin(t * 40 + q * 9) * onda * th; pts.push([ox + dx * q - uy * w, oy + dy * q + ux * w, G * (1.15 - 0.5 * Math.sin(q * Math.PI))]); }   // más fino por el centro, como la goma tensa
  const tira = (k, off, col) => { const A = [], B = []; for (let i = 0; i <= N; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], c = pts[Math.min(N, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, ny = (c[0] - a[0]) / l, r = p[2] * k; A.push([p[0] + nx * (r + off * p[2]), p[1] + ny * (r + off * p[2])]); B.push([p[0] - nx * (r - off * p[2]), p[1] - ny * (r - off * p[2])]); } g.fillStyle = col; g.beginPath(); A.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let i = N; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill(); };
  g.save(); g.translate(4, 8); g.globalAlpha *= 0.24; tira(1.05, 0, '#1a1206'); g.restore();
  const s = uy * 0.5 < ux ? -1 : 1;   // la luz viene de arriba
  tira(1.28, 0, '#6d3f08'); tira(1, 0, '#d9921a'); tira(0.74, s * 0.2, '#fbbf38'); if (!bajo) tira(0.2, s * 0.42, 'rgba(255,247,214,.9)');
  if (ve) { g.fillStyle = 'rgba(255,255,255,.6)'; for (const k of [-1, 1]) efPuaR(g, x - ux * 62 - uy * k * 14 * th, y - uy * 62 + ux * k * 14 * th, x - ux * 10 - uy * k * 14 * th, y - uy * 10 + ux * k * 14 * th, 3); }
  g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux)); g.scale(th * 1.15, th * 1.15); g.strokeStyle = '#6d3f08'; g.lineWidth = 2.2; g.lineJoin = 'round';
  const lz = g.createRadialGradient(-3, -4, 1, 0, 0, 13); lz.addColorStop(0, '#ffe08a'); lz.addColorStop(0.5, '#fbbf38'); lz.addColorStop(1, '#d08a14'); g.fillStyle = lz;
  if (puno) { g.beginPath(); g.roundRect(-8, -9.5, 18, 19, 7.5); g.fill(); g.stroke(); g.lineWidth = 1.5; for (const k of [-4.6, 0, 4.6]) { g.beginPath(); g.moveTo(3, k); g.quadraticCurveTo(7, k + 0.6, 9.4, k); g.stroke(); } g.lineWidth = 2; g.beginPath(); g.ellipse(1, -8.4, 5.4, 2.9, 0.35, 0, TAU); g.fill(); g.stroke(); }
  else { for (let i = -1.5; i <= 1.5; i++) { g.beginPath(); g.ellipse(9, i * 4.6, 6.4, 2.7, i * 0.2, 0, TAU); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(1, -8.6, 4.8, 2.5, -0.9, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.stroke(); }
  g.restore();
}
function jkVuelve(Q, cx, cy) {   // la vuelta: la goma se recoge de golpe hasta el hombro y rebota
  const A = Q._jkA, dt = A ? game.t - A.t : -1, V = 0.3; if (!(dt > 0.012)) return; if (dt > V + 0.02) { Q._jkA = null; return; }
  const u = clamp((dt - 0.012) / V, 0, 1), k = 1 - Math.pow(u, 2.1), hx = Q.x + Math.cos(Q.angle) * Q.r * 0.7, hy = Q.y + Math.sin(Q.angle) * Q.r * 0.7, pr = A.ag && A.e && !A.e.dead ? tiraPos(A.e) : null;   // con presa, la mano va pegada a ella
  const mx = pr ? pr.x : hx + (A.x - hx) * k, my = pr ? pr.y : hy + (A.y - hy) * k, bx = mx - Q.x, by = my - Q.y, l = Math.hypot(bx, by) || 1, e = Math.min(l * 0.8, Q.r * 0.95); if (l < Q.r * 1.1) return;
  jkBrazo(ctx, Q.x + bx / l * e - cx, Q.y + by / l * e - cy, mx - cx, my - cy, Q.giant > 0 ? 2.2 : 1, A.ag, 11 * (1 - u), 0);
}
function jkGrab(b, e) {   // atrapa: la mano se cierra con un ¡PAF!, anillo de goma y polvo
  jkPow(e.x, e.y, 30, 0.3); rkRing(e.x, e.y, e.r, e.r + 30, 0.3, 5, JK_RGB, 3); rkSparks(e.x, e.y, 5, 220, JK_RGB); kjDust(e.x, e.y, 18, 0.5);
  if (P._jkA) P._jkA.ag = 1;
}

// ---------------------------------------------------------------- 3) BRAZO MARTILLO: el brazo se convierte en un martillo gigante
function drawJakeHammer(Q, cx, cy) {
  const dt = game.t - Q.jkHam; if (!(dt >= 0 && dt < 0.95)) return;
  const st = Q._jk || (Q._jk = {}), hx = Q.jkHx, hy = Q.jkHy;
  if (dt >= 0.07 && st.ham !== Q.jkHam) {   // golpe: estrella enorme, grietas, polvo, piedras y temblor
    st.ham = Q.jkHam; jkPow(hx, hy, 70, 0.35); rkRing(hx, hy, 20, 130, 0.4, 9, JK_RGB, 4); rkRing(hx, hy, 10, 90, 0.25, 4, '255,255,255', 0);
    kjCracks(hx, hy, 24, 120, 9, 1.5); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(hx + Math.cos(a) * 40, hy + Math.sin(a) * 40, 26, 0.8, Math.cos(a) * 160, Math.sin(a) * 160); }
    for (let i = 0; i < 7; i++) rkChunk(hx, hy, Math.random() * TAU, rand(120, 240), '#78716c'); game.shake = Math.max(game.shake, 8);
  }
  const g = ctx, x = Q.x - cx, y = Q.y - cy, tx = hx - cx, ty = hy - cy;
  // altura del martillo: cae (0–0,07 s), se aplasta, rebota un poco, se queda clavado y vuelve encogiéndose
  const z = dt < 0.07 ? (1 - dt / 0.07) * 90 : dt < 0.35 ? Math.abs(Math.sin((dt - 0.07) * 18)) * 12 * (1 - (dt - 0.07) / 0.28) : 0;
  const back = dt > 0.6 ? rkOut((dt - 0.6) / 0.35) : 0, hxs = tx + (x - tx) * back, hys = ty + (y - ty) * back - z, sq = dt >= 0.07 && dt < 0.22 ? 1 + 0.3 * (1 - (dt - 0.07) / 0.15) : 1, sc = (1 - back * 0.72) * (1 + z / 260);
  if (dt > 0.07) efGrieta(g, tx, ty, 118, Math.min(1, (0.95 - dt) * 4), 0.7, Math.min(1, (dt - 0.07) / 0.12));
  const an = Math.atan2(ty - y, tx - x), mx = (x + hxs) / 2, my = (y + hys) / 2 - 26 * (1 - back), brazo = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, hxs, hys); g.stroke(); };
  g.globalAlpha = 0.38 * (1 - z / 130); g.fillStyle = '#1a1206'; g.beginPath(); g.ellipse(tx + (x - tx) * back + 6, ty + (y - ty) * back + 10, 62 * sc, 40 * sc, an + Math.PI / 2, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.lineCap = 'round'; brazo(21, '#5c3a08'); brazo(16, '#c98a16'); g.save(); g.translate(0, -1.6); brazo(11, '#f6bd32'); g.translate(0, -2.4); brazo(3, 'rgba(255,240,190,.75)'); g.restore();
  g.save(); g.translate(hxs, hys); g.rotate(an); g.scale(sc / sq * 1.12, sc * sq * 1.12);   // mazo tumbado, atravesado al brazo: cilindro de goma con dos topes
  const caja = (x0, y0, w, h, r) => { g.beginPath(); g.roundRect(x0, y0, w, h, r); }, lz = g.createLinearGradient(-30, 0, 30, 0); for (const [q, c] of [[0, '#a86a0c'], [0.2, '#e09a1c'], [0.46, '#ffd24a'], [0.62, '#ffeeb0'], [0.74, '#fbc53c'], [1, '#b8780f']]) lz.addColorStop(q, c);
  g.lineJoin = 'round'; g.strokeStyle = '#5c3a08'; g.lineWidth = 5; caja(-27, -46, 54, 92, 12); g.stroke(); g.fillStyle = lz; g.fill();
  for (const k of [-1, 1]) { g.lineWidth = 5; caja(-32, k > 0 ? 36 : -56, 64, 20, 9); g.stroke(); g.fillStyle = lz; g.fill(); g.strokeStyle = 'rgba(92,58,8,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-31, k * 36); g.lineTo(31, k * 36); g.stroke(); g.strokeStyle = '#5c3a08'; }
  g.fillStyle = '#c98a16'; g.beginPath(); g.ellipse(-24, 0, 9, 14, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(92,58,8,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(-26, 0, 15, -1.2, 1.2); g.stroke();   // donde el brazo se hace mazo
  g.strokeStyle = 'rgba(255,250,225,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(8, -26); g.lineTo(8, -2); g.moveTo(8, 8); g.lineTo(8, 12); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- 4) PERRO GIGANTE (ulti)
function jkGiantFx(Q, cx, cy) {
  const st = Q._jk || (Q._jk = {}), on = Q.giant > 0;
  if (on && !st.giant) { st.giant = { step: 0 }; jkCloud(Q.x, Q.y, 55, 0.5); jkPow(Q.x, Q.y, 80, 0.3); rkRing(Q.x, Q.y, 20, 200, 0.5, 10, JK_RGB, 5); avStars(Q.x, Q.y, 8, 200); game.shake = Math.max(game.shake, 8); }
  if (!on && st.giant) { st.giant = null; jkCloud(Q.x, Q.y, 45, 0.45); avStars(Q.x, Q.y, 5, 140); }
  if (!on) return;
  const g = ctx, x = Q.x - cx, y = Q.y - cy, R = Q.r * 2.2;
  g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 8, y + 12, R * 1.15, R * 0.75, 0, 0, TAU); g.fill(); g.globalAlpha = 1;   // sombra de gigante
  if (game.t - st.giant.step > 0.3) {   // pisotón: polvo, grietas pequeñas y temblor (coincide con el daño de cada 0,3 s)
    st.giant.step = game.t; const a = Q.angle + (st.giant.side = -(st.giant.side || 1)) * 1.3, fx = Q.x + Math.cos(a) * R * 0.7, fy = Q.y + Math.sin(a) * R * 0.7;
    for (let i = 0; i < 4; i++) { const b = i / 4 * TAU; kjDust(fx + Math.cos(b) * 10, fy + Math.sin(b) * 10, 18, 0.6, Math.cos(b) * 70, Math.sin(b) * 70); }
    kjCracks(fx, fy, 6, 34, 5, 0.9); rkRing(Q.x, Q.y, R, R * 1.8, 0.3, 4, JK_RGB, 2); game.shake = Math.max(game.shake, 3);
  }
}

// ---------------------------------------------------------------- capas
function drawJakeGround(cx, cy) {
  for (const Q of players) { if (Q.dead || Q.c.id !== 'perrito') continue; jkGiantFx(Q, cx, cy); if (Q.jkHam !== undefined) drawJakeHammer(Q, cx, cy); }
}
function drawJakeAir(cx, cy) {
  const g = ctx; for (const Q of players) if (!Q.dead && Q._jkA) jkVuelve(Q, cx, cy);
  for (const o of RFX) {
    if (o.k === 'jkpow') {
      const f = o.t / o.life, s = rkBack(Math.min(1, f * 3)), x = o.x - cx, y = o.y - cy; g.globalAlpha = 1 - Math.max(0, (f - 0.5) / 0.5);
      if (f < 0.85) { const u = f / 0.85; g.globalAlpha = 1; efImpacto(g, x, y, o.a === undefined ? o.rot : o.a, '#ffcf3a', u, o.r * 1.1, Math.floor(o.rot * 1000), o.r > 60); g.save(); if (o.a === undefined) efOnda(g, x, y, o.r * 1.3, u, '#ffe08a', 0.8 * (1 - u)); else for (const q of [0, 0.22]) { const w = (u - q) / (1 - q); if (w > 0) efArco(g, x - Math.cos(o.a) * o.r * 0.5, y - Math.sin(o.a) * o.r * 0.5, o.r * (0.9 + 1.2 * easeOut(w)), 0.2 + w * 0.7, '#ffe08a', 0.85 * (1 - w), o.a, 1.5); } g.restore(); g.globalAlpha = 1; }   // golpe de goma: estallido de lenguas doradas y onda, sin tapar el puño
    } else if (o.k === 'jkcloud') {
      const f = o.t / o.life, r = o.r * (0.7 + 0.7 * rkOut(f)); g.globalAlpha = 0.8 * (1 - f) * Math.min(1, o.t / 0.06);
      g.drawImage(rkSpr('jkcloud', 96, (q, S) => { const gr = q.createRadialGradient(S * 0.42, S * 0.4, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,251,235,.95)'); gr.addColorStop(0.55, 'rgba(254,243,199,.7)'); gr.addColorStop(0.85, 'rgba(253,230,138,.25)'); gr.addColorStop(1, 'rgba(253,230,138,0)'); q.fillStyle = gr; q.fillRect(0, 0, S, S); }), o.x - cx - r, o.y - cy - r, r * 2, r * 2);
    }
  }
  g.globalAlpha = 1;
}
