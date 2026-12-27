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
  g.save(); g.globalAlpha = 0.5; g.drawImage(cdSoft('0,0,0'), x - R * 1.15, y - R * 0.75, R * 2.9, R * 2.6);
  if (d > 1) { g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { const w = i * R * 0.38, r0 = R * 0.7, L = R * (0.9 + 0.7 * srnd(i + 2 + Math.floor(game.t * 18) * 5, 7511)), ax = x - Math.sin(st.dir) * w, ay = y + Math.cos(st.dir) * w, ca = Math.cos(st.dir), sa = Math.sin(st.dir); g.globalAlpha = 0.55; g.strokeStyle = i % 2 ? '#ffd9a0' : '#f4f8ff'; g.lineWidth = 4; efPua(g, ax - ca * r0, ay - sa * r0, ax - ca * (r0 + L), ay - sa * (r0 + L)); } } g.restore();   // el aire que deja atrás
  const im = artGet('fx-esfera'); if (im) {   // bola modelada (arte/esfera.py): doce fases de giro que se repiten cada 120°, mirando al rumbo
    const q = im.naturalWidth / 960, P3 = TAU / 3, n = Math.floor(((st.roll % P3 + P3) % P3) / P3 * 12) % 12, S = R * 1.07; g.save(); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.translate(x, y); g.rotate(st.dir); g.drawImage(im, (n % 6) * 160 * q, (n > 5) * 160 * q, 160 * q, 160 * q, -S, -S, S * 2, S * 2); g.restore();
    g.save(); g.beginPath(); g.arc(x, y, R * 0.97, 0, TAU); g.clip(); const G = g.createRadialGradient(x - R * 0.42, y - R * 0.5, R * 0.05, x - R * 0.15, y - R * 0.2, R * 1.3); G.addColorStop(0, 'rgba(255,255,255,.62)'); G.addColorStop(0.22, 'rgba(255,255,255,.12)'); G.addColorStop(0.5, 'rgba(12,20,44,0)'); G.addColorStop(1, 'rgba(12,16,40,.72)'); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore();
  } else {
    const gr = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); gr.addColorStop(0, '#e2e8f0'); gr.addColorStop(0.5, '#94a3b8'); gr.addColorStop(1, '#334155');
    g.fillStyle = gr; g.strokeStyle = '#0f172a'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.translate(x, y); g.rotate(st.dir);   // placas que ruedan en la dirección de la marcha
    const ph = (st.roll % (Math.PI / 2)) / (Math.PI / 2); g.strokeStyle = 'rgba(15,23,42,.65)'; g.lineWidth = 2;
    for (let k = -2; k <= 2; k++) { const u = (k + ph) / 2.2, xx = Math.sin(u * Math.PI / 2) * R; if (Math.abs(u) > 1) continue; g.beginPath(); g.ellipse(xx, 0, R * 0.12 * Math.cos(u * Math.PI / 2) + 0.5, R, 0, 0, TAU); g.stroke(); }
    g.beginPath(); g.moveTo(-R, 0); g.lineTo(R, 0); g.stroke();
    for (let k = -1; k <= 1; k += 2) { const u = (k * 0.5 + ph * 0.5), xx = Math.sin(u * Math.PI / 2) * R * 0.7; if (Math.abs(u) <= 1) { g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(xx, -R * 0.45, 2.5, 0, TAU); g.arc(xx, R * 0.45, 2.5, 0, TAU); g.fill(); } }   // luces amarillas
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x - R * 0.35, y - R * 0.45, R * 0.4, R * 0.15, -0.6, 0, TAU); g.fill();
  }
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
function wbCampo(g, x, y, R, u) {   // líneas de campo: arcos que se curvan hacia la garra y se cierran, con chispas corriendo por ellas
  const low = OPT.fx === 'bajo', n = low ? 10 : 18, al = Math.min(1, u * 8) * Math.min(1, (1 - u) * 3); g.save(); g.globalAlpha = 0.5 * al; g.drawImage(cdSoft('20,34,56'), x - R, y - R, R * 2, R * 2); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r1 = srnd(i, 7501), a = i * TAU / n + r1 * 0.2, gi = i % 2 ? 0.75 : -0.75, L = R * (0.82 + 0.2 * r1), pt = q => { const b = a + gi * (1 - q) * q * 1.7, d = 20 + (L - 20) * q; return [x + Math.cos(b) * d, y + Math.sin(b) * d]; };
    const trazo = (q0, q1) => { g.beginPath(); for (let k = 0; k <= 9; k++) { const c = pt(q0 + (q1 - q0) * k / 9); k ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1]); } };
    g.globalAlpha = 0.28 * al; trazo(0, 0.8); g.strokeStyle = '#a9c8f2'; g.lineWidth = 1.2; g.stroke();
    for (let m = 0; m < (low ? 1 : 2); m++) { const c = 1 - ((u * 2.4 + srnd(i, 7502) + m * 0.5) % 1), w = Math.min(1, c * 5) * Math.min(1, (1 - c) * 5), col = i % 3 ? '#6fb0ff' : '#ff9a3c'; const N = 7, B = []; for (let k = 0; k <= N; k++) B.push(pt(Math.min(1, c + k * 0.034)));   // cometa de luz: cabeza hacia la garra y cola que se afila
      const cinta = (W, co, al2) => { const A = [], D = []; for (let k = 0; k <= N; k++) { const p = B[Math.max(0, k - 1)], q = B[Math.min(N, k + 1)], h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w2 = W * (k ? (1 - k / N) ** 0.8 : 0.72), nx = -(q[1] - p[1]) / h * w2, ny = (q[0] - p[0]) / h * w2; A.push([B[k][0] + nx, B[k][1] + ny]); D.push([B[k][0] - nx, B[k][1] - ny]); } g.globalAlpha = al * w * al2; g.fillStyle = co; g.beginPath(); for (const p of A) g.lineTo(p[0], p[1]); for (const p of D.reverse()) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); g.beginPath(); g.arc(B[0][0], B[0][1], W * 0.74, 0, TAU); g.fill(); };
      cinta(4.4, col, 0.28); cinta(2.5, col, 0.95); cinta(1.2, '#ffffff', 1); }
  } g.restore();
}
function wbCable(g, x0, y0, x1, y1, t, fl) {   // cable de acero trenzado; al salir va suelto y luego se tensa
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 6) return; const n = Math.max(6, Math.ceil(L / 9)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, on = q => Math.sin(q * 11 - t * 60) * fl * 15 * Math.sin(Math.PI * q) + Math.sin(q * 3 + t * 90) * (1 - fl) * 0.8, via = () => { g.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n, o = on(q); g.lineTo(x0 + (x1 - x0) * q + nx * o, y0 + (y1 - y0) * q + ny * o); } };
  g.save(); g.lineCap = 'butt'; g.lineJoin = 'round'; g.translate(3, 6); g.globalAlpha = 0.3; via(); g.strokeStyle = '#000'; g.lineWidth = 6; g.stroke(); g.translate(-3, -6); g.globalAlpha = 1; via(); g.strokeStyle = '#141c28'; g.lineWidth = 7.5; g.stroke(); g.strokeStyle = '#66758c'; g.lineWidth = 5; g.stroke(); g.setLineDash([5, 4]); g.strokeStyle = '#c3cfdf'; g.lineWidth = 3; g.stroke(); g.restore();
}
function wbGarra(g, x, y, a, abre, luz) {   // electroimán con bobina de cobre y tres uñas de acero
  g.save(); g.translate(x, y); g.save(); g.globalAlpha = 0.4; g.drawImage(cdSoft('0,0,0'), -30, -22, 68, 60); g.restore(); g.rotate(a); const z = 1.15; g.scale(z, z); g.lineJoin = 'round';
  for (const s of [-1, 0, 1]) { g.save(); g.rotate(s * (0.42 + 0.5 * abre)); g.beginPath(); g.moveTo(8, -5); g.quadraticCurveTo(26, -9, 34, -1 - s * 7); g.lineTo(37, 1 - s * 9); g.quadraticCurveTo(28, 7, 8, 5); g.closePath(); g.strokeStyle = '#141c28'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#8494ab'; g.fill(); g.beginPath(); g.moveTo(10, -3.4); g.quadraticCurveTo(24, -6.4, 32, -1 - s * 6.4); g.strokeStyle = '#e6eef8'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffa23c'; g.beginPath(); g.arc(14, 0, 2.6, 0, TAU); g.fill(); g.restore(); }
  g.fillStyle = '#3a475b'; g.strokeStyle = '#141c28'; g.lineWidth = 3; g.beginPath(); g.roundRect(-19, -7, 14, 14, 3); g.stroke(); g.fill();
  for (const [r, c] of [[16, '#141c28'], [14, '#93a3ba'], [12.4, '#5c6b82'], [10.4, '#8a4a1c'], [9, '#e0863a'], [6.4, '#2a3444']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }
  g.strokeStyle = '#8a4a1c'; g.lineWidth = 1; for (let i = 0; i < 14; i++) { const b = i * TAU / 14; g.beginPath(); g.moveTo(Math.cos(b) * 6.6, Math.sin(b) * 6.6); g.lineTo(Math.cos(b + 0.2) * 10, Math.sin(b + 0.2) * 10); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, 13, 3.6 - a, 4.9 - a); g.stroke(); g.fillStyle = '#eaf6ff'; g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; const r = 15 + 5 * luz; g.globalAlpha = luz; g.drawImage(cdSoft('120,190,255'), -r, -r, r * 2, r * 2); g.restore();
}
function wbGrapple(tx, ty) { rfx({ k: 'wbhook', x: P.x, y: P.y, tx, ty, o: P, life: 0.95 }); for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, tx, ty) < 160 * 160) rfx({ k: 'wbpull', x: e.x, y: e.y, tx, ty, life: 0.35 }); later(0.12, () => { rkRing(tx, ty, 160, 20, 0.35, 4, WB_STEEL, 0); rkSparks(tx, ty, 8, 220, WB_ORANGE); hkDust(tx, ty, 5, 20, -60, 0.8); }); }

// ---------------------------------------------------------------- minas (ulti)
function drawWbMine(z, cx, cy) {
  const g = ctx, f = Math.min(1, z.t / 0.5), sx = z.o ? z.o.x : z.tx, x0 = z.x - cx, y0 = z.y - cy, h = z.armed ? 0 : Math.sin(f * Math.PI) * 60;
  if (!z.armed && !z._wbS) { z._wbS = 1; }
  g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x0, y0 + 4, 11 * (1 - h / 150), 5 * (1 - h / 150), 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  const x = x0, y = y0 - h;
  if (z.armed && !z._wbA) { z._wbA = 1; hkDust(z.x, z.y, 2, 6, 50, 0.6); rkRing(z.x, z.y, 4, 30, 0.25, 2, WB_STEEL, 0); }
  if (z.armed) { const bl = Math.sin(z.t * 8) > 0; g.save(); g.globalAlpha = bl ? 0.35 : 0.15; g.strokeStyle = `rgb(${WB_RED})`; g.lineWidth = 1.5;  efAlcance(g, x, y, 30); g.restore(); }   // aro de aviso
  if (efEnser(g, 'mina', x, y, 34, z.armed ? 0 : z.t * 12, 0)) { if (z.armed && Math.sin(z.t * 8) > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('255,60,50'), x - 13, y - 13, 26, 26); g.restore(); } return; }
  g.save(); g.translate(x, y); g.rotate(z.armed ? 0 : z.t * 12);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.strokeStyle = '#1f2937'; g.lineWidth = 3; efPua(g, Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 14, Math.sin(a) * 14); hcirc(Math.cos(a) * 14, Math.sin(a) * 14, 2, '#6b7280'); }   // púas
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
    else if (o.k === 'wbhook') {   // garra-imán con cable trenzado: sale, tira de todos con su campo y se recoge
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, tx = o.tx - cx, ty = o.ty - cy, p = o.t < 0.13 ? rkOut(o.t / 0.13) : o.t < 0.62 ? 1 : 1 - rkOut((o.t - 0.62) / 0.33), a = Math.atan2(ty - qy, tx - qx), hx = qx + (tx - qx) * p, hy = qy + (ty - qy) * p;
      if (o.t > 0.1 && o.t < 0.7) wbCampo(g, tx, ty, 160, (o.t - 0.1) / 0.6);
      { const L = Math.hypot(hx - qx, hy - qy), b = Math.min(L, (Q ? Q.r : 15) * 1.02); if (L > b + 6) { const bx = qx + Math.cos(a) * b, by = qy + Math.sin(a) * b; wbCable(g, bx, by, hx, hy, o.t, o.t < 0.13 ? 1 - p : 0); g.save(); g.translate(bx, by); g.rotate(a); g.fillStyle = '#141c28'; g.fillRect(-4, -7, 9, 14); g.fillStyle = '#8494ab'; g.fillRect(-2.4, -5.4, 5.8, 10.8); g.fillStyle = '#dfe8f4'; g.fillRect(-2.4, -5.4, 5.8, 2.4); g.restore(); } } wbGarra(g, hx, hy, a, clamp((o.t - 0.1) / 0.2, 0, 1), o.t > 0.1 && o.t < 0.66 ? 1 : 0.25);
    }
    else if (o.k === 'wbpull') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = `rgb(${WB_STEEL})`; g.lineWidth = 2; efHilo(g, x, y, o.tx - cx, o.ty - cy, 3); g.restore(); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- disparos propios: balas de energía naranja con estela
function drawWbShot(b, x, y) { const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, a, c] of [[8, 0.3, WB_ORANGE], [3.5, 0.8, '253,224,71'], [1.5, 1, '255,255,255']]) { g.globalAlpha = a; g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * 18, y - uy * 18); g.stroke(); } g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(WB_ORANGE), x - 9, y - 9, 18, 18); g.restore(); }
function wbShotHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkSparks(e.x, e.y, 3, 220, WB_ORANGE, a + Math.PI, 0.9); if (Math.random() < 0.4) rkGlow(e.x, e.y, 22, 0.08, WB_ORANGE); }

// ---------------------------------------------------------------- ficha nueva (25-11-2026): mecha de placas con franja amarilla, cúpula con el hámster y 2 cañones por brazo
HEROES.bola = { head: '#94a3b8', suit: '#64748b', line: '#0f172a', fist: '#94a3b8',
  back(g) { const r = g.r; if (g.o.pl && g.o.pl.hball > 0) return;
    hrect(-r * 1.2, -r * 0.6, r * 0.55, r * 1.2, '#475569', '#0f172a', 1.5, 3);   // propulsor trasero
    ctx.save(); ctx.beginPath(); ctx.rect(-r * 1.2, -r * 0.6, r * 0.55, r * 1.2); ctx.clip(); for (let k = -4; k < 6; k++) { ctx.fillStyle = k % 2 ? '#111827' : '#facc15'; ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 0.6 + k * 5); ctx.lineTo(-r * 0.65, -r * 0.6 + k * 5 + 5); ctx.lineTo(-r * 0.65, -r * 0.6 + k * 5 + 10); ctx.lineTo(-r * 1.2, -r * 0.6 + k * 5 + 5); ctx.fill(); } ctx.restore();   // franjas de peligro
    for (const s of [-1, 1]) hcirc(-r * 1.25, s * r * 0.3, r * 0.14, '#1f2937', '#0f172a', 1);
  },
  weapon(g) { if (g.o.pl && g.o.pl.hball > 0) return; const r = g.r, b = g.rc * 4;
    for (const s of [-1, 1]) { hrect(r * 0.1, s * r * 0.95 - r * 0.32, r * 0.7, r * 0.64, '#64748b', '#0f172a', 1.5, 3);   // brazo
      for (const o of [-1, 1]) { const y = s * r * 0.95 + o * r * 0.16; hrect(r * 0.6 - b * (o === s ? 1 : 0.4), y - 2.2, r * 0.95, 4.4, '#1f2937', '#030712', 1, 1); hcirc(r * 1.55 - b * (o === s ? 1 : 0.4), y, 2.4, '#030712'); }   // dos cañones por brazo
      hrect(r * 0.15, s * r * 0.95 - 1.5, r * 0.4, 3, '#facc15'); }
  },
  top(g) { const r = g.r; if (g.o.pl && g.o.pl.hball > 0) return;
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.95, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();   // franja amarilla del casco
    const cx0 = r * 0.12, R = r * 0.62;   // cúpula de cristal
    const gr = ctx.createRadialGradient(cx0 - R * 0.3, -R * 0.35, R * 0.1, cx0, 0, R); gr.addColorStop(0, 'rgba(224,242,254,.55)'); gr.addColorStop(1, 'rgba(56,189,248,.28)');
    hcirc(cx0, 0, R, null, '#cbd5e1', 2.5);
    // el hámster visto desde arriba: cuerpo marrón, orejas, cara crema, ojos y nariz rosa
    for (const s of [-1, 1]) hcirc(cx0 - R * 0.05, s * R * 0.48, R * 0.2, '#b45309', '#451a03', 0.8);
    hell(cx0 - R * 0.05, 0, R * 0.72, R * 0.62, 0, '#d97706', '#451a03', 1);
    hell(cx0 + R * 0.3, 0, R * 0.38, R * 0.42, 0, '#fef3c7');
    for (const s of [-1, 1]) hcirc(cx0 + R * 0.3, s * R * 0.24, R * 0.09, '#111');
    hcirc(cx0 + R * 0.62, 0, R * 0.08, '#f472b6');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx0, 0, R, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(cx0 - R * 0.35, -R * 0.45, R * 0.35, R * 0.12, -0.6, 0, TAU); ctx.fill();   // reflejo del cristal
  },
  face(g) { } };
