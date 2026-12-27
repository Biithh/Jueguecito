'use strict';
// =============================================================== Thanos: puño del guantelete, poderes de cada gema y el chasquido
// Cada gema tiene su color y su forma de actuar, siempre con el guantelete dorado como origen: Poder = explosión morada
// con cráter, Espacio = desgarros azules en el espacio al salir y al llegar, Realidad = ondas rojas y burbujas,
// Mente = hilos amarillos hasta cada mob controlado, Tiempo = esfera verde con reloj, Alma = almas naranjas que
// vuelan a él. El chasquido: destello dorado, onda y los mobs se deshacen en ceniza que el viento se lleva, como en la
// película. Solo visual: daño y tiempos no cambian.

const TH_GOLD = '250,204,21', TH_PURPLE = '168,85,247';
const thRgb = h => rkHex(h);

// ---------------------------------------------------------------- puño del guantelete
function thPunch(hits) {
  const k = activeStone(), rgb = k ? thRgb(STONES[k].col) : TH_PURPLE, a = P.angle;
  for (const e of hits) { const hx = e.x - Math.cos(a) * e.r * 0.6, hy = e.y - Math.sin(a) * e.r * 0.6; hkStar(hx, hy, 1.5, a); rkGlow(hx, hy, 60, 0.16, rgb); rkSparks(hx, hy, 5, 280, TH_GOLD, a, 0.9); hkRocks(hx, hy, 2, 140, a, 0.8); }
  if (hits.length) game.shake = Math.max(game.shake, 5);
}

// ---------------------------------------------------------------- poder de cada gema
function thStoneFx(k, m) {
  const rgb = thRgb(STONES[k].col), gx = P.x + Math.cos(P.angle) * 26, gy = P.y + Math.sin(P.angle) * 26;
  rkGlow(gx, gy, 60, 0.25, rgb); rkRing(gx, gy, 4, 50, 0.3, 4, rgb, 0);   // el guantelete se enciende
  if (k === 'poder') { rkGlow(m.x, m.y, 200, 0.4, rgb); hkCrater(m.x, m.y, 120, 4); rkRing(m.x, m.y, 10, 170, 0.45, 10, rgb, 0); rkRing(m.x, m.y, 10, 120, 0.3, 4, '255,255,255', 0); hkRocks(m.x, m.y, 16, 300, undefined, 0, true); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; rfx({ k: 'thbolt', x: m.x, y: m.y, a, L: rand(100, 170), life: 0.3, rgb }); } }
  else if (k === 'espacio') { rfx({ k: 'thtear', x: P.x, y: P.y, a: P.angle, life: 0.7, rgb }); later(0.02, () => rfx({ k: 'thtear', x: P.x, y: P.y, a: P.angle + 1.2, life: 0.7, rgb })); }
  else if (k === 'realidad') { for (let i = 0; i < 4; i++) later(i * 0.08, () => rkRing(m.x, m.y, 10, 170, 0.5, 5 - i, rgb, 3)); for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, d = rand(0, 160); rfx({ k: 'thbubble', x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d, vy: rand(-50, -20), vx: rand(-15, 15), life: rand(0.8, 1.3), s: rand(4, 9) }); } }
  else if (k === 'mente') { for (const e of enemies) if (e.charm > 0 && e.charmO === P) rfx({ k: 'thmind', x: P.x, y: P.y, e, o: P, life: 1.2, rgb }); }
  else if (k === 'tiempo') rfx({ k: 'thtime', x: P.x, y: P.y, life: 1.2, rgb, R: 650 });
  else if (k === 'alma') for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 260 * 260) rfx({ k: 'thsoul', x: e.x, y: e.y, o: P, life: 0.8, ph: Math.random() * TAU });
}

// ---------------------------------------------------------------- chasquido (ulti)
function thSnapFx(n) {
  const x = P.x, y = P.y;
  if (n < 6) {   // sin las seis gemas no hay chasquido: descarga el puño del guantelete contra el suelo
    const R = 220 + 60 * n; hkCrater(x, y, 150 + 14 * n, 3.4); kjCracks(x, y, 34, R * 0.86, 9, 2.6); hkRocks(x, y, 18 + 2 * n, 330, undefined, 0, true); hkDust(x, y, 14, 90, 260, 1);
    for (let i = 0; i < 7; i++) { const a = (i + 0.6 * Math.random()) / 7 * TAU, d = R * rand(0.55, 0.95); later(0.03 * i, () => rkBolt(x, y, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.3, i & 1 ? TH_GOLD : '168,85,247')); }
    rkGlow(x, y, 190, 0.3, '196,150,255'); }
  else rkGlow(x, y, 330, 0.7, '124,58,237');
  rkGlow(x, y, 230, 0.45, TH_GOLD); rkRing(x, y, 10, Math.max(VW, VH), 1.2, 12, TH_GOLD, 0);
  const order = ['poder', 'espacio', 'realidad', 'alma', 'tiempo', 'mente'];
  for (let i = 0; i < 6; i++) if (n > i) rkRing(x, y, 20 + i * 10, 260 + i * 40, 0.7 + i * 0.08, 3, thRgb(STONES[order[i]].col), 0);
  rfx({ k: 'thcorona', x, y, o: P, st: (P.stones || []).slice(), life: 2.2 });
  game.shake = Math.max(game.shake, n >= 6 ? 14 : 8);
}
function thDust(e) {   // el mob se deshace en ceniza que se lleva el viento
  rfx({ k: 'thfade', x: e.x, y: e.y, r: e.r, life: 1.4 });
  const n = OPT.fx === 'bajo' ? 14 : 30; for (let i = 0; i < n; i++) rfx({ k: 'thash', x: e.x + rand(-e.r, e.r), y: e.y + rand(-e.r, e.r), vx: rand(40, 110), vy: rand(-60, -10), drag: 0.6, life: rand(1.4, 2.6), dl: Math.random() * 1, s: rand(2.5, 5.5), c: ['#57534e', '#78716c', '#44403c', '#a8a29e'][i % 4], rot: Math.random() * TAU });
}

// ---------------------------------------------------------------- capas
function drawThanosAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 116 || o.k.charCodeAt(1) !== 104) continue;   // solo las 'th…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'thcorona') {   // las seis piedras salen del guantelete y giran sobre él; las que faltan son huecos apagados
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, ab = rkBack(Math.min(1, o.t / 0.35)), cae = clamp((f - 0.78) / 0.22, 0, 1), R = 86 * ab * (1 - cae * cae), al = 1 - cae * 0.6, ord = ['poder', 'espacio', 'realidad', 'alma', 'tiempo', 'mente'], P6 = [];
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * TAU / 6 + o.t * 1.5 + cae * 3, v = o.st.includes(ord[i]), px = qx + Math.cos(a) * R, py = qy + Math.sin(a) * R * 0.94 - 8; P6.push([px, py, v]); if (v) { const c = thRgb(STONES[ord[i]].col), s = 34 + 6 * Math.sin(o.t * 9 + i); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * al; g.drawImage(rkGlowSpr(c), px - s, py - s, s * 2, s * 2); if (OPT.fx !== 'bajo') { g.globalAlpha = 0.65 * al; efRelamp(g, qx, qy, px, py, c, i * 7 + Math.floor(o.t * 14), 0.65 * al, 2.4); } g.restore(); } else { g.save(); g.globalAlpha = 0.35 * al; g.drawImage(cdSoft('0,0,0'), px - 16, py - 12, 34, 34); g.restore(); } efGema(g, ord[i], px, py, v ? 32 : 24, v ? al : 0.34 * al, a * 0.5); }
      g.globalAlpha = 1; continue;
    }
    if (o.k === 'thash') { if (o.t < o.dl) continue; const ff = (o.t - o.dl) / (o.life - o.dl); g.save(); g.globalAlpha = Math.min(1, (1 - ff) * 2); g.fillStyle = o.c; g.translate(x + (o.t - o.dl) * 25, y); g.rotate(o.rot + o.t * 3); g.fillRect(-o.s / 2, -o.s * 0.35, o.s, o.s * 0.7); g.restore(); }
    else if (o.k === 'thfade') { g.save(); g.globalAlpha = 0.85 * (1 - f); g.fillStyle = '#44403c'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = o.r * 0.5 * (1 + f); g.beginPath(); g.arc(x + Math.cos(a) * d * 0.6 + f * 20, y + Math.sin(a) * d * 0.6, o.r * 0.5 * (1 - f), 0, TAU); g.fill(); } g.restore(); }   // la silueta se desmorona
    else if (o.k === 'thbolt') { const L = o.L * rkOut(f * 2); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 5; i++) { const q = i / 5; g.lineTo(x + Math.cos(o.a) * L * q + rand(-6, 6), y + Math.sin(o.a) * L * q + rand(-6, 6)); } g.stroke(); g.restore(); }
    else if (o.k === 'thtear') {   // desgarro en el espacio: grieta azul brillante que se abre y se cierra
      const op = Math.sin(f * Math.PI), L = 40 * op; g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.6 * op; g.drawImage(rkGlowSpr(o.rgb), -50, -50, 100, 100); g.fillStyle = '#000'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8 * op; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * 0.35, L, 0); g.quadraticCurveTo(0, L * 0.35, -L, 0); g.fill();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = op; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); g.restore();
    }
    else if (o.k === 'thbubble') { const yy = y + o.vy * o.t; g.save(); g.globalAlpha = Math.sin(f * Math.PI); g.strokeStyle = '#fecaca'; g.lineWidth = 1.5; efCirc(g, x + o.vx * o.t, yy, o.s); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x + o.vx * o.t - o.s * 0.3, yy - o.s * 0.3, o.s * 0.25, 0, TAU); g.fill(); g.restore(); }
    else if (o.k === 'thmind') { const e = o.e, Q = o.o; if (!e || e.dead || !Q) continue; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * (1 - f); g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(Q.x - cx, Q.y - cy); g.quadraticCurveTo((Q.x + e.x) / 2 - cx, (Q.y + e.y) / 2 - cy - 30, e.x - cx, e.y - cy); g.stroke(); g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(o.rgb), e.x - cx - 12, e.y - cy - e.r - 20, 24, 24); g.restore(); }
    else if (o.k === 'thtime') { const R = o.R * rkOut(Math.min(1, f * 2)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * (1 - f); g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 4; efCirc(g, x, y, R); g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke(); } g.globalAlpha = 0.7 * (1 - f); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(-f * 6) * R * 0.25, y + Math.sin(-f * 6) * R * 0.25); g.stroke(); g.restore(); }
    else if (o.k === 'thsoul') { const Q = o.o, p = rkOut(f), px = o.x + ((Q ? Q.x : o.x) - o.x) * p - cx + Math.sin(o.t * 8 + o.ph) * 10 * (1 - p), py = o.y + ((Q ? Q.y : o.y) - o.y) * p - cy - Math.sin(p * Math.PI) * 30; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f * 0.5; g.drawImage(rkGlowSpr('251,146,60'), px - 10, py - 10, 20, 20); g.fillStyle = '#ffedd5'; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill(); g.restore(); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- conseguir una gema desde las mejoras (para poder probar el personaje)
function thanosGive(k) {
  if (!P.stones) P.stones = []; if (P.stones.includes(k)) return;
  P.stones.push(k); P.stoneIdx = P.stones.length - 1; const S2 = STONES[k], rgb = thRgb(S2.col);
  for (let i = 0; i < 3; i++) rkRing(P.x, P.y, 6, 150 - i * 35, 0.6 + i * 0.1, 5 - i, rgb, 0); rkGlow(P.x, P.y, 140, 0.4, rgb);
  if (P.stones.length === 6) addText(P.x, P.y - 70, '¡Las 6 gemas! La ulti es el chasquido', '#fde68a', 18, true, 2);
}

// ---------------------------------------------------------------- ficha nueva (25-11-2026): cabeza morada con la barbilla de surcos, hombreras de oro y el guantelete
HEROES.thanos = { head: '#7e5aa6', suit: '#1e3a8a', line: '#2e1d47', fist: '#7e5aa6',
  back(g) { const r = g.r; for (const s of [-1, 1]) { hell(-r * 0.15, s * r * 1.0, r * 0.6, r * 0.42, 0, '#ca8a04', '#422006', 1.8); hell(-r * 0.25, s * r * 1.02, r * 0.36, r * 0.22, 0, '#fde047'); for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(66,32,6,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-r * 0.15, s * r * 1.0, r * (0.25 + k * 0.12), s > 0 ? -2.6 : 0.5, s > 0 ? -0.5 : 2.6); ctx.stroke(); } } },   // hombreras de oro con relieve
  weapon(g) {
    const r = g.r, b = g.rc * 8, sw = g.swing || 1, st = (g.o.pl ? g.o.pl.stones : g.o.stones) || [];
    hcirc(r * 0.7 + (sw === -1 ? b : 0), -r * 0.82, r * 0.34, '#7e5aa6', '#2e1d47', 1.5);   // mano derecha
    const gx = r * 0.8 + (sw === 1 ? b * 1.2 : 0), gy = r * 0.85;
    ctx.save(); ctx.translate(gx, gy);
    if (st.length) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(g.t * 4) + st.length * 0.05; const k0 = g.o.pl ? (g.o.pl.stones[((g.o.pl.stoneIdx || 0) % st.length + st.length) % st.length]) : st[0]; ctx.drawImage(rkGlowSpr(thRgb(STONES[k0].col)), -r, -r, r * 2, r * 2); ctx.restore(); }
    const gr = ctx.createRadialGradient(-r * 0.15, -r * 0.15, 1, 0, 0, r * 0.5); gr.addColorStop(0, '#fef08a'); gr.addColorStop(0.5, '#eab308'); gr.addColorStop(1, '#854d0e');
    ctx.fillStyle = gr; ctx.strokeStyle = '#422006'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0, TAU); ctx.fill(); ctx.stroke();   // guantelete
    for (let k = 0; k < 4; k++) { const y = (k - 1.5) * r * 0.2; hrect(r * 0.25, y - r * 0.08, r * 0.3, r * 0.16, '#ca8a04', '#422006', 0.8, 1.5); }   // nudillos
    const order = ['poder', 'espacio', 'realidad', 'alma', 'tiempo', 'mente'];
    order.forEach((k, i) => { const p = i < 4 ? [r * 0.38, (i - 1.5) * r * 0.2] : i === 4 ? [-r * 0.05, -r * 0.42] : [0, 0], has = st.includes(k), R = i === 5 ? r * 0.13 : r * 0.08;
      hcirc(p[0], p[1], R, has ? STONES[k].col : '#5b3a0a', '#422006', 0.7); if (has) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(rkGlowSpr(thRgb(STONES[k].col)), p[0] - R * 3, p[1] - R * 3, R * 6, R * 6); ctx.restore(); } });   // gemas: 4 en los nudillos, una en el pulgar y la grande en el dorso
    ctx.restore();
  },
  top(g) {   // cabeza calva morada: frente con arrugas y la barbilla de surcos verticales
    const r = g.r; ctx.strokeStyle = 'rgba(46,29,71,.7)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(r * 0.92, k * r * 0.15); ctx.lineTo(r * 0.6, k * r * 0.2); ctx.stroke(); }
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * (0.35 + k * 0.15), -0.6, 0.6); ctx.stroke(); }   // arrugas de la frente
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.35, r * 0.3, r * 0.12, -0.5, 0, TAU); ctx.fill();
  },
  face(g) { const r = g.r; ctx.strokeStyle = '#2e1d47'; ctx.lineWidth = 2.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.38, s * r * 0.1); ctx.lineTo(r * 0.52, s * r * 0.45); ctx.stroke(); hcirc(r * 0.58, s * r * 0.3, 2, '#e9d5ff'); hcirc(r * 0.61, s * r * 0.3, 1, '#1e1b4b'); } }   // ceño y ojos claros
};
