'use strict';
// =============================================================== Kaiju (Godzilla): zarpazo, rayo atómico, coletazo y «Explosión atómica»
// Solo visual. Usa el motor de partículas RFX (24-rockera.js: rfx, rkGlow, rkRing, rkSparks, rkSmoke, rkChunk, rkBolt)
// para chispas, humo y escombros, y su propia lista KFX para lo que se queda en el suelo (surcos, suelo fundido, cráter)
// y para la bola de fuego y el hongo nuclear.

const KJ_BLUE = '96,165,250', KJ_ICE = '191,219,254', KJ_RED = '248,113,113', KJ_PINK = '244,114,182', KJ_RAD = '163,230,53';
const kjPalRGB = pal => pal === 'red' ? [KJ_RED, '254,202,202'] : pal === 'pink' ? [KJ_PINK, '252,231,243'] : pal === 'purple' ? ['192,132,252', '243,232,255'] : [KJ_BLUE, KJ_ICE];
const KFX = []; let kfxLast = -1;
function kfx(o) { if (o.k === 'melt') { netFx(Object.assign({}, o), 1); const L = Math.hypot(o.x2 - o.x1, o.y2 - o.y1), A = Math.atan2(o.y2 - o.y1, o.x2 - o.x1); if (L > 90 && kfxBarre(o, L, A)) return o; if (L > 90) for (let i = KFX.length - 1, n = 0; i >= 0 && n < 12; i--, n++) { const M = KFX[i]; if (M.k === 'melt' && !M.fin && !M.al && M.w === o.w && M.rgb === o.rgb && Math.hypot(M.x1 - o.x1, M.y1 - o.y1) < 26 && Math.abs(Math.sin((M.A - A) / 2)) < 0.05) { M.t = 0; M.x2 = o.x2; M.y2 = o.y2; return M; } } o.A = A; o.sd = Math.abs(Math.round(o.x1 * 3 + o.y1 * 7 + A * 90)) & 4095; }   // un rayo quieto deja una sola quemadura que se renueva: antes se amontonaban veinte rayas iguales
  if (KFX.length >= (OPT.fx === 'bajo' ? 90 : 200)) KFX.shift(); o.t = 0; KFX.push(o); if (o.k !== 'melt') netFx(o, 1); return o; }
const KFX_B = {};
function kfxBarre(o, L, A) {   // rayo que se barre: el suelo queda chamuscado a manchas por donde pasa; dejando una raya por paso salía un abanico de palos
  const c = o.w + o.rgb, n = game.t, B = KFX_B[c]; if (!B || n - B.t > 0.3 || n < B.t) { KFX_B[c] = { A, t: n, mv: -9, d: 0, k: 0 }; return false; }
  const d = Math.atan2(Math.sin(A - B.A), Math.cos(A - B.A)); B.t = n; if (Math.abs(d) > 0.02) { B.mv = n; B.A = A; B.d = d; for (const M of KFX) if (M.k === 'melt' && M.w === o.w && M.rgb === o.rgb && !M.al && M.t < 0.6 && !M.fin) { M.fin = 1; M.t = Math.max(M.t, M.life * 0.6); } } if (n - B.mv > 0.2) return false;
  const R = Math.min(L, 620); for (let i = 0; i < 3; i++) { const r = 50 + (R - 50) * (i + srnd(B.k, 5307)) / 3, l = clamp(Math.abs(B.d) * r, o.w * 2, 82), q = A - B.d * srnd(B.k++, 5308), x = o.x1 + Math.cos(q) * r, y = o.y1 + Math.sin(q) * r, s = B.d < 0 ? -1 : 1; kfx({ k: 'melt', x1: x + Math.sin(q) * l * s / 2, y1: y - Math.cos(q) * l * s / 2, x2: x - Math.sin(q) * l * s / 2, y2: y + Math.cos(q) * l * s / 2, w: Math.max(18, o.w * 2.2), rgb: o.rgb, life: o.life, al: 0.5 }); }
  return true;
}
function kfxTick() {
  const now = game.t; if (kfxLast < 0 || now < kfxLast - 0.5) { kfxLast = now; if (now < 0.1) KFX.length = 0; return; }
  const dt = Math.min(0.05, now - kfxLast); kfxLast = now; if (dt <= 0) return;
  for (let i = KFX.length - 1; i >= 0; i--) { const o = KFX[i]; o.t += dt; if (o.t >= o.life) { KFX[i] = KFX[KFX.length - 1]; KFX.pop(); } }
}
function kjDustSpr() { return rkSpr('kjdust', 96, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(120,113,108,.8)'); gr.addColorStop(0.6, 'rgba(87,83,78,.35)'); gr.addColorStop(1, 'rgba(68,64,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
function kjDust(x, y, r, life, vx, vy, col) { return rfx({ col, k: 'kjdust', x, y, r, life, vx: vx || rand(-20, 20), vy: vy || rand(-20, 20), drag: 0.12 }); }

// ---------------------------------------------------------------- dibujo de lo que queda en el suelo y del hongo
function drawKfx(cx, cy, layer) {
  const g = ctx;
  for (const o of KFX) {
    const f = o.t / o.life;
    if (layer === 0 && o.k === 'scar') {   // surcos de las garras en el asfalto
      const x = o.x - cx, y = o.y - cy; g.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const r = o.R * (0.55 + k * 0.17), q = o.arc * (0.4 - 0.05 * Math.abs(k - 1)), a0 = o.ang - q, a1 = o.ang + q, w = Math.min(17, o.R * 0.12) * (k === 1 ? 1.15 : 0.9), al = Math.min(1, (1 - f) * 1.7), sd = 5200 + k * 7;
        g.globalAlpha = 0.5 * al; g.fillStyle = '#e9d3a8'; efSurco(g, x - 1.5, y - 2, r, a0, a1, w * 1.25, sd + 3);   // tierra levantada en el canto
        g.globalAlpha = 0.85 * al; g.fillStyle = '#1a120c'; efSurco(g, x + 1, y + 1.5, r, a0, a1, w, sd);
        if (f < 0.5) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9 * (1 - f * 2); g.fillStyle = `rgb(${o.rgb || KJ_BLUE})`; efSurco(g, x, y, r, a0, a1, w * 0.45, sd + 1); g.globalCompositeOperation = 'source-over'; }
      }
    } else if (layer === 0 && o.k === 'melt') {   // suelo fundido por el rayo: brilla, se enfría y queda quemado
      const x1 = o.x1 - cx, y1 = o.y1 - cy, L = Math.hypot(o.x2 - o.x1, o.y2 - o.y1), a = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), al = Math.min(1, (1 - f) * 2.4), hot = Math.max(0, 1 - f * 2);
      g.save(); g.translate(x1, y1); g.rotate(a); const n = Math.max(1, Math.ceil(L / (o.w * 1.5)));
      for (let i = 0; i < n; i++) { const u = (i + 0.5) * L / n, s = o.w * (0.8 + 0.5 * srnd(o.sd + i, 5301)), oy = (srnd(o.sd + i, 5302) - 0.5) * o.w * 0.3; if (x1 + Math.cos(a) * u < -90 || x1 + Math.cos(a) * u > VW + 90 || y1 + Math.sin(a) * u < -90 || y1 + Math.sin(a) * u > VH + 90) continue; g.globalAlpha = (o.al || 0.85) * al; g.drawImage(cdSoft('16,9,6'), u - s * 1.3, oy - s * 0.72, s * 2.6, s * 1.44); if (hot > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * hot; g.drawImage(cdSoft(o.rgb), u - s, oy - s * 0.36, s * 2, s * 0.72); g.globalCompositeOperation = 'source-over'; } }   // tierra chamuscada a manchas, con el resplandor del rayo que se apaga
      if (L < 90) { g.restore(); continue; } const P = []; for (let i = 0; i <= 9; i++) P.push([L * i / 9, (srnd(o.sd + i, 5303) - 0.5) * o.w * 0.6]); efFisura(g, P, clamp(o.w * 0.16, 3, 9), al * 0.9, o.sd, '255,150,70', hot); g.restore();
    } else if (layer === 0 && o.k === 'crack') {   // grietas radiales (coletazo y explosión)
      const x = o.x - cx, y = o.y - cy, grow = rkOut(Math.min(1, o.t / 0.2));
      const gr = !(o.r0 > o.r1 * 0.3) && !zones.some(z => z.type === 'cracks' && Math.abs(z.x - o.x) + Math.abs(z.y - o.y) < 40) && efGrieta(g, x, y, Math.min(o.r1, 190), Math.min(1, (1 - f) * 2.2), o.c[0][0], Math.min(1, o.t / 0.2));   // losas levantadas en el centro
      if (!gr || o.hot) o.c.forEach((c, i) => { if (gr && o.c.length > 10 && i % 2) return; const P = [[x + Math.cos(c[0]) * o.r0, y + Math.sin(c[0]) * o.r0]]; for (const s of c[1]) { const d = o.r0 + (o.r1 - o.r0) * s[0] * grow; P.push([x + Math.cos(c[0] + s[1]) * d, y + Math.sin(c[0] + s[1]) * d]); }
        const sd = i * 7 + Math.round(c[0] * 50); efFisura(g, efQuiebra(P, sd), clamp((o.r1 - o.r0) * 0.05, 3, 8), Math.min(1, (1 - f) * 1.8) * (gr ? 0.6 : 0.9), sd, o.hot, Math.max(0, 1 - f * 1.6)); });
    } else if (layer === 0 && o.k === 'crater') {   // cráter quemado de la explosión
      const x = o.x - cx, y = o.y - cy, a = Math.min(1, o.t / 0.3) * (1 - Math.max(0, (f - 0.6) / 0.4));
      g.globalAlpha = 0.75 * a; g.drawImage(rkSpr('kjcrater', 256, (q, S) => { const gr = q.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(8,5,4,.95)'); gr.addColorStop(0.45, 'rgba(28,18,12,.75)'); gr.addColorStop(0.8, 'rgba(40,30,22,.3)'); gr.addColorStop(1, 'rgba(40,30,22,0)'); q.fillStyle = gr; q.fillRect(0, 0, S, S); }), x - o.r, y - o.r, o.r * 2, o.r * 2);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * Math.max(0, 1 - f * 1.4); g.drawImage(rkGlowSpr('255,120,40'), x - o.r * 0.55, y - o.r * 0.55, o.r * 1.1, o.r * 1.1); g.globalCompositeOperation = 'source-over';
    } else if (layer === 1 && o.k === 'nuke') drawNuke(o, cx, cy);
  }
  g.globalAlpha = 1;
}
function kjCracks(x, y, r0, r1, n, life, hot) {
  const c = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.25, 0.25), segs = []; let off = 0; for (let j = 1; j <= 4; j++) { off += rand(-0.12, 0.12); segs.push([j / 4 * rand(0.7, 1), off]); } c.push([a, segs]); }
  kfx({ k: 'crack', x, y, r0, r1, c, life, hot });
}
// bola de fuego + anillo de humo del hongo + columna que sube (visto desde arriba, con altura falsa)
function drawNuke(o, cx, cy) {
  Fulgor.corona(o.x-cx,o.y-cy,50+210*rkOut(Math.min(1,o.t/1.6)),o.t,Math.min(1,o.t*6,Math.max(0,1.65-o.t)),o.blue);
  const g = ctx, x = o.x - cx, y = o.y - cy, t = o.t, f = t / o.life;
  g.globalCompositeOperation = 'lighter';
  if (t < 0.35) { const p = t / 0.35, r = 50 + 130 * rkOut(p); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, 1.5 * (1 - p)); g.drawImage(rkCuerpo(o.blue ? '30,96,235' : '244,96,12'), x - r * 1.35, y - r * 1.35, r * 2.7, r * 2.7); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * (1 - p); g.drawImage(rkGlowSpr(o.blue ? '120,200,255' : '255,196,70'), x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4); }
  const B = o.blue, fb = Math.max(0, 1 - t / 2.2);   // bola de fuego: blanca → naranja → roja oscura (en azul para Godzilla −1.0)
  if (fb > 0) { const r = 90 + 90 * rkOut(Math.min(1, t / 0.4)); g.globalAlpha = fb*(Fulgor.enabled()?.46:1); g.drawImage(rkGlowSpr(B ? (t < 0.5 ? '224,242,254' : '96,165,250') : t < 0.5 ? '255,220,140' : '255,110,40'), x - r, y - r, r * 2, r * 2); g.globalAlpha = fb * (Fulgor.enabled()?.42:.8); g.drawImage(rkGlowSpr(B ? '37,99,235' : '220,38,38'), x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8); }
  g.globalCompositeOperation = 'source-over';
  // anillo de humo que rueda hacia fuera, iluminado por dentro
  const ringR = 50 + 210 * rkOut(Math.min(1, t / 1.6)), al = Math.min(1, t / 0.2) * (1 - Math.max(0, (f - 0.55) / 0.45)), N = OPT.fx === 'bajo' ? 14 : 22;
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU + t * 0.35 + Math.sin(i * 2.7) * 0.15, rr = ringR * (0.92 + 0.12 * Math.sin(i * 1.9)), s = 34 + 14 * Math.sin(i * 3.1) + ringR * 0.1;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    g.globalAlpha = 0.42 * al; efVol(g, B ? '#4a5a78' : '#5c4640', px - s, py - s, s * 2, s * 2);
    if (t < 1.4) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al * (1 - t / 1.4); g.drawImage(rkGlowSpr(B ? '147,197,253' : '255,120,40'), px - s * 0.6 - Math.cos(a) * 10, py - s * 0.6 - Math.sin(a) * 10, s * 1.2, s * 1.2); g.globalCompositeOperation = 'source-over'; }
  }
  // columna y sombrero del hongo: sube (y - z) y deja su sombra en el centro
  const z = 30 + 130 * rkOut(Math.min(1, t / 1.8)), capR = 55 + 85 * rkOut(Math.min(1, t / 1.4)), ca = Math.min(1, t / 0.4) * (1 - Math.max(0, (f - 0.5) / 0.5));
  g.globalAlpha = 0.5 * ca; g.drawImage(cdSoft('5,3,10'), x + 10 - capR * 1.3, y + 6 - capR * 0.95, capR * 2.6, capR * 1.9);
  for (let i = 0; i < 5; i++) { const q = i / 5, s = 18 + q * 6; g.globalAlpha = 0.6 * ca; efVol(g, B ? '#5a6a88' : '#6a4c42', x - s + Math.sin(t * 2 + i) * 3, y - z * q - s, s * 2, s * 2); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.6, s = capR * 0.55; g.globalAlpha = 0.72 * ca; efVol(g, i % 3 ? (B ? '#6a7c9c' : '#7a564a') : (B ? '#8fa6c8' : '#a8745a'), x + Math.cos(a) * capR * 0.55 - s, y - z + Math.sin(a) * capR * 0.4 - s, s * 2, s * 2); }
  if (t < 2.4) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95 * (1 - t / 2.4) * ca; g.drawImage(rkGlowSpr(B ? '191,219,254' : '255,140,60'), x - capR, y - z - capR * 0.8, capR * 2, capR * 1.6); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 1) ZARPAZO (lo llama drawWeapFx al dibujar el golpe)
function kjClawFx(s, x, y, f, R) {
  if (s._kj) return; s._kj = true;
  kfx({ k: 'scar', x: s.x, y: s.y, ang: s.ang, arc: s.arc, R, life: 0.6 });
  const mx = s.x + Math.cos(s.ang) * R * 0.72, my = s.y + Math.sin(s.ang) * R * 0.72;
  rkGlow(mx, my, 70, 0.2, KJ_BLUE); for (let k = 0; k < 3; k++) { const a = s.ang + (k - 1) * s.arc * 0.3; rkSparks(s.x + Math.cos(a) * R * 0.8, s.y + Math.sin(a) * R * 0.8, 3, 260, KJ_ICE, a, 0.4); }
  let n = 0;
  for (const e of enemies) {
    if (e.dead || n > 8) continue; const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy); if (d > R + e.r) continue;
    let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue;
    n++; const a = Math.atan2(dy, dx);
    rkGlow(e.x - Math.cos(a) * e.r * 0.5, e.y - Math.sin(a) * e.r * 0.5, 62, 0.24, KJ_ICE); rkGlow(e.x, e.y, 26, 0.12, '255,255,255');
    rkRing(e.x, e.y, e.r * 0.5, e.r + 22, 0.3, 5, KJ_BLUE, 0); rkSparks(e.x, e.y, 7, 320, KJ_ICE, a, 0.7);
    for (let i = 0; i < 3; i++) rkChunk(e.x, e.y, a + rand(-0.6, 0.6), rand(110, 200), i ? '#57534e' : '#93c5fd');
  }
  for (let i = 0; i < 2; i++) kjDust(s.x + Math.cos(s.ang + (i - 0.5) * 0.6) * R * 0.75, s.y + Math.sin(s.ang + (i - 0.5) * 0.6) * R * 0.75, 30, 0.7, Math.cos(s.ang) * 70, Math.sin(s.ang) * 70);
  if (n) game.shake = Math.max(game.shake, 3);
}

// ---------------------------------------------------------------- 2) RAYO ATÓMICO
function kjChargeFx(Q, cx, cy) {   // mientras carga: chispas en las placas, partículas que van a la boca y suelo que brilla
  const b = Q.breath, prog = 1 - b.t / b.total, x = Q.x - cx, y = Q.y - cy, [c1] = kjPalRGB(b.pal || (Q.pinkMode ? 'pink' : Q.redMode > 0 ? 'red' : 'blue'));
  const g = ctx; g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.25 + prog * 0.5; const r = 50 + prog * 60; g.drawImage(rkGlowSpr(c1), x - r, y - r, r * 2, r * 2);
  const mx = x + Math.cos(b.ang) * (b.eye || 30), my = y + Math.sin(b.ang) * (b.eye || 30);
  g.strokeStyle = `rgb(${c1})`; g.lineWidth = 1.5; g.lineCap = 'round';
  for (let i = 0; i < 10; i++) {   // hilos de energía que se meten en la boca
    const ph = (game.t * 2.2 + i * 0.137) % 1, a = i * 2.39, d = (1 - ph) * (70 + 30 * Math.sin(i)), px = mx + Math.cos(a) * d, py = my + Math.sin(a) * d;
    g.globalAlpha = ph * prog; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (mx - px) * 0.25, py + (my - py) * 0.25); g.stroke();
  }
  g.globalAlpha = prog; const mr = 10 + prog * 16 + Math.sin(game.t * 40) * 2; g.drawImage(rkGlowSpr('255,255,255'), mx - mr, my - mr, mr * 2, mr * 2);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.25 + prog * 0.5) { const a = b.ang + Math.PI + rand(-0.9, 0.9), d = rand(16, 40); rkBolt(Q.x + Math.cos(a) * d, Q.y + Math.sin(a) * d, Q.x + Math.cos(a) * (d + rand(14, 26)), Q.y + Math.sin(a) * (d + rand(14, 26)), 0.1, c1); }
  if (prog > 0.6) game.shake = Math.max(game.shake, prog * 2.5);
}
function kjBeamFx(Q, b, cx, cy, w, fade, pal) {   // encima del rayo: espiral, destello de la boca, suelo fundido e impacto
  const g = ctx, [c1, c2] = kjPalRGB(pal), e = b.eye || 14, ox = Q.x + Math.cos(b.ang) * e, oy = Q.y + Math.sin(b.ang) * e, L = b.len || 0;
  const ex = ox + Math.cos(b.ang) * L, ey = oy + Math.sin(b.ang) * L, ux = Math.cos(b.ang), uy = Math.sin(b.ang), px = -uy, py = ux, t = game.t;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const s of [1, -1]) {   // dos hebras en espiral que envuelven el rayo
    g.globalAlpha = 0.75 * fade; g.strokeStyle = s > 0 ? `rgb(${c2})` : `rgb(${c1})`; g.lineWidth = 2.6; g.beginPath();
    for (let d = 0; d <= Math.min(L, 1400); d += 10) { const o = Math.sin(d * 0.05 - t * 28 + (s > 0 ? 0 : Math.PI)) * w * 0.62, X = ox + ux * d + px * o - cx, Y = oy + uy * d + py * o - cy; d ? g.lineTo(X, Y) : g.moveTo(X, Y); }
    g.stroke();
  }
  const mr = w * 1.6 + Math.sin(t * 50) * 4; g.globalAlpha = fade; g.drawImage(rkGlowSpr(c1), ox - cx - mr, oy - cy - mr, mr * 2, mr * 2);
  const ir = w * 2.4 + Math.sin(t * 37) * 6; g.globalAlpha = fade; g.drawImage(rkGlowSpr(c1), ex - cx - ir, ey - cy - ir, ir * 2, ir * 2); g.drawImage(rkGlowSpr('255,255,255'), ex - cx - ir * 0.4, ey - cy - ir * 0.4, ir * 0.8, ir * 0.8);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  // sucesos por tiempo: suelo fundido y explosiones en la punta
  if (!Q._kjB || Q._kjB.b !== b) Q._kjB = { b, melt: 0, boom: 0 };
  const st = Q._kjB;
  if (t - st.melt > 0.05) { st.melt = t; kfx({ k: 'melt', x1: ox + ux * 20, y1: oy + uy * 20, x2: ex, y2: ey, w: w * 1.3, rgb: c1, life: 1.9 }); }
  if (t - st.hit > 0.1 || !st.hit) { st.hit = t; let m = 0; for (const en of enemies) { if (en.dead || m > 8) continue; const dx = en.x - ox, dy = en.y - oy, along = dx * ux + dy * uy, side = Math.abs(dx * px + dy * py); if (along < 0 || along > L || side > w * 0.6 + en.r) continue; m++; rkGlow(en.x, en.y, 44, 0.16, c2); rkSparks(en.x, en.y, 3, 240, c1, b.ang + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1), 0.5); } }
  if (t - st.boom > 0.11 && L > 100) { st.boom = t; rkGlow(ex, ey, 60, 0.25, c1); rkRing(ex, ey, 10, 70, 0.3, 5, c2, 0); rkSparks(ex, ey, 5, 320, c2); if (Math.random() < 0.6) rkChunk(ex, ey, Math.random() * TAU, rand(120, 240), '#44403c'); if (Math.random() < 0.5) kjDust(ex, ey, 26, 0.8); game.shake = Math.max(game.shake, 3); }
}

// ---------------------------------------------------------------- 3) COLETAZO: la cola barre 360° alrededor
function drawTailSweep(Q, cx, cy) {
  const dt = game.t - Q.kjTail; if (!(dt >= 0 && dt < 0.55)) return;
  const g = ctx, x = Q.x - cx, y = Q.y - cy, R = 150, p = rkOut(Math.min(1, dt / 0.38)), a0 = (Q._kjTailA !== undefined ? Q._kjTailA : Q.angle + Math.PI), cur = a0 + p * TAU, fade = dt < 0.38 ? 1 : 1 - (dt - 0.38) / 0.17;
  if (!Q._kjTailDone || Q._kjTailDone !== Q.kjTail) {   // inicio: grietas, polvo y golpes
    Q._kjTailDone = Q.kjTail; Q._kjTailA = Q.angle + Math.PI;
    kjCracks(Q.x, Q.y, 30, R, 9, 1.6, KJ_BLUE); rkRing(Q.x, Q.y, 30, R + 20, 0.45, 9, KJ_ICE, 0);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; kjDust(Q.x + Math.cos(a) * R * 0.85, Q.y + Math.sin(a) * R * 0.85, 26, 0.9, Math.cos(a + 1.2) * 90, Math.sin(a + 1.2) * 90); }
    for (const e of enemies) { if (e.dead || (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 > (R + e.r) ** 2) continue; const a = Math.atan2(e.y - Q.y, e.x - Q.x) + 1.2; rkGlow(e.x, e.y, 38, 0.22, KJ_ICE); rkSparks(e.x, e.y, 5, 260, KJ_BLUE, a, 0.6); rkChunk(e.x, e.y, a, rand(120, 220), '#57534e'); }
    game.shake = Math.max(game.shake, 7);
  }
  // estela del barrido (abanico) y la cola gigante
  g.globalCompositeOperation = 'lighter';
  const tr = 1.9 * fade; g.globalAlpha = 0.75 * fade;
  const gr = g.createRadialGradient(x, y, 20, x, y, R); gr.addColorStop(0, `rgba(${KJ_BLUE},0)`); gr.addColorStop(0.7, `rgba(${KJ_BLUE},.25)`); gr.addColorStop(1, `rgba(${KJ_ICE},.55)`);
  g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, cur - tr, cur); g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-over';
  if (dt < 0.5) {
    const body = Q.c.body || '#475569'; g.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const q0 = i / 10, q1 = (i + 1) / 10, b0 = cur - 0.25 * q0, b1 = cur - 0.25 * q1, r0 = 18 + (R - 18) * q0, r1 = 18 + (R - 18) * q1;
      g.globalAlpha = fade; g.strokeStyle = '#0b0b0f'; g.lineWidth = 28 - q0 * 21 + 4; efPua(g, x + Math.cos(b0) * r0, y + Math.sin(b0) * r0, x + Math.cos(b1) * r1, y + Math.sin(b1) * r1);
      g.strokeStyle = body; g.lineWidth = 28 - q0 * 21; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = (28 - q0 * 21) * 0.35; g.stroke(); }
    for (let i = 1; i < 8; i++) { const q = i / 9, b = cur - 0.25 * q, r = 18 + (R - 18) * q, s = 9 - q * 6; g.save(); g.translate(x + Math.cos(b) * r, y + Math.sin(b) * r); g.rotate(b + Math.PI / 2); g.fillStyle = '#94a3b8'; g.strokeStyle = '#0b0b0f'; g.lineWidth = 1; g.beginPath(); g.moveTo(s * 1.3, 0); g.lineTo(0, -s); g.lineTo(-s * 0.9, 0); g.lineTo(0, s); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 4) EXPLOSIÓN ATÓMICA (zona 'rad' con fx 'kaiju') y aura radiactiva
function kjNukeStart(z) {
  z._kj = true; const x = z.x, y = z.y, big = Math.max(VW, VH);
  kfx({ k: 'crater', x, y, r: 230, life: 6 });
  kfx({ k: 'nuke', x, y, life: 3.2 });
  kjCracks(x, y, 60, 300, 14, 4, '255,140,60');
  rkRing(x, y, 40, big * 0.9, 0.9, 20, '255,176,84', 12); rkRing(x, y, 30, big * 0.6, 1.1, 12, '255,120,60', 6);
  const nd = OPT.fx === 'bajo' ? 16 : 30;
  for (let i = 0; i < nd; i++) { const a = i / nd * TAU + rand(-0.1, 0.1), v = rand(380, 520); kjDust(x + Math.cos(a) * 60, y + Math.sin(a) * 60, rand(30, 46), rand(1.1, 1.6), Math.cos(a) * v, Math.sin(a) * v, i % 3 ? '#8a5236' : '#5c4038'); }
  for (let i = 0; i < 22; i++) rkChunk(x, y, Math.random() * TAU, rand(200, 420), i % 3 ? '#44403c' : '#f97316');
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, L = rand(120, 220); rkBolt(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, rand(0.3, 0.5), KJ_ICE); }
  rkSparks(x, y, 26, 600, '255,220,140');
}
function drawRadZone(z, cx, cy) {   // aura radiactiva que le sigue: brillo verde, motas que suben y borde que respira
  if (!z._kj) kjNukeStart(z);
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, fade = Math.min(1, z.t / 0.8, (z.life - z.t) * 1.5), t = z.t;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = (0.32 + 0.08 * Math.sin(t * 5)) * fade; g.drawImage(rkGlowSpr(KJ_RAD), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3);
  const N = OPT.fx === 'bajo' ? 14 : 28;
  for (let i = 0; i < N; i++) {   // motas radiactivas que suben y se apagan (repetibles: iguales en todos los ordenadores)
    const ph = (t * (0.5 + srnd(i, 1) * 0.5) + srnd(i, 2)) % 1, a = srnd(i, 3) * TAU, d = Math.sqrt(srnd(i, 4)) * R * 0.95;
    const mx = x + Math.cos(a) * d, my = y + Math.sin(a) * d - ph * 40, s = 8 + 8 * srnd(i, 5);
    g.globalAlpha = Math.sin(ph * Math.PI) * 0.9 * fade; g.drawImage(rkGlowSpr(i % 3 ? KJ_RAD : '103,232,249'), mx - s, my - s, s * 2, s * 2);
  }
  efAura(g, x, y, R, '#a3e635', 0.9 * fade, t);   // borde encendido que respira, sin línea dibujada
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 0.1 * fade; g.fillStyle = '#ecfccb';   // trébol de radiación muy suave
  for (let i = 0; i < 3; i++) { const a = t * 0.5 + i * TAU / 3; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R * 0.42, a, a + 0.75); g.closePath(); g.fill(); }
  g.globalAlpha = 1;
}
function drawRedHeat(Q, cx, cy) {   // modo rojo (tras la explosión): calor bajo él y ascuas que suben de las placas
  const g = ctx, x = Q.x - cx, y = Q.y - cy, k = Math.min(1, Q.redMode);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.35 + 0.15 * Math.sin(game.t * 8)) * k; g.drawImage(rkGlowSpr(gzOf(Q) === 'mv' ? GZ_FIRE : '239,68,68'), x - 70, y - 70, 140, 140); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.3) { const a = Q.angle + Math.PI + rand(-0.6, 0.6), d = rand(14, 36); rfx({ k: 'spark', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: rand(-15, 15), vy: rand(-70, -40), drag: 0.3, life: rand(0.5, 0.8), rgb: Math.random() < 0.5 ? '254,202,202' : '251,146,60', len: 4 }); }
}

// ---------------------------------------------------------------- capas
function drawKaijuGround(cx, cy) {
  kfxTick(); drawKfx(cx, cy, 0);
  for (const Q of players) {
    if (Q.dead || Q.c.id !== 'kaiju') continue;
    if (Q.redMode > 0) drawRedHeat(Q, cx, cy);
    if (Q.kjTail !== undefined) drawTailSweep(Q, cx, cy);
  }
}
function drawKaijuAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) if (o.k === 'kjdust') { const f = o.t / o.life, r = o.r * (0.6 + f * 1.1); efBocanada(g, o.x - cx, o.y - cy, r * 0.85, f, o.col || null, 0.72, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs); }
  g.globalAlpha = 1;
  drawKfx(cx, cy, 1);
}
