'use strict';
// =============================================================== Forjadora (Linterna Verde): construcciones de luz sólida
// Estética: todo lo que crea el anillo es «luz sólida» verde: primero se dibuja el contorno (como un plano), luego se
// rellena, flota con su sombra en el suelo, tiene un reflejo que lo recorre y, al acabar, se rompe en cuadraditos y
// esquirlas de luz. Las construcciones grandes siguen unidas al anillo por un hilo de luz. El símbolo del farol aparece
// en los momentos clave y la ulti va con el juramento.
// Todo lo que dura se dibuja a partir del estado que ya se sincroniza (balas, P.saw, P.turret, P.boost, muros, zonas,
// tajos 'glc' y marcas), así que los invitados del online lo ven igual. Las partículas sueltas (RFX) son solo adorno.

const GL_G = '74,222,128', GL_L = '187,247,208', GL_D = '20,83,45', GL_W = '240,253,244';
const glH = (i, s) => { const v = Math.sin(i * 12.9898 + (s || 0) * 78.233) * 43758.5453; return v - Math.floor(v); };   // azar repetible
function glSymbol(g, x, y, r, al) {   // símbolo del farol: círculo con barras arriba y abajo
  g.save(); g.translate(x, y); g.globalAlpha = al; g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = r * 0.22;
  efCirc(g, 0, 0, r * 0.55);
  g.fillStyle = `rgb(${GL_G})`; g.fillRect(-r, -r * 0.95, r * 2, r * 0.22); g.fillRect(-r, r * 0.73, r * 2, r * 0.22);
  g.restore(); g.globalAlpha = 1;
}
function glBits(x, y, n, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (sp || 160) * rand(0.4, 1.1); rfx({ k: 'glbit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.15, life: rand(0.35, 0.7), s: rand(2, 4.5) }); } }
function glRingPos(Q) { const a = Q.angle; return { x: Q.x + Math.cos(a) * 14 - Math.sin(a) * 6, y: Q.y + Math.sin(a) * 14 + Math.cos(a) * 6 }; }   // el anillo, en la mano
function glRingFlash(Q) { const p = glRingPos(Q); rkGlow(p.x, p.y, 44, 0.22, GL_G); rkGlow(p.x, p.y, 16, 0.12, '255,255,255'); }
function glShatter(x, y, R, n) {   // la construcción se rompe en esquirlas y cuadraditos
  if (OPT.fx === 'bajo') n = Math.ceil(n / 2);
  rkGlow(x, y, R * 1.5, 0.25, GL_G);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.random() * R, v = rand(70, 230); rfx({ k: 'glshard', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.06, life: rand(0.4, 0.8), s: rand(3, 8), rot: Math.random() * TAU, vr: rand(-12, 12) }); }
  glBits(x, y, Math.ceil(n / 2), 150);
}
function glBoom(x, y, R) {   // explosión de luz sólida (misiles, bala de cañón)
  rkGlow(x, y, R * 1.5, 0.3, GL_G); rkGlow(x, y, R * 0.6, 0.15, '255,255,255');
  rkRing(x, y, R * 0.2, R * 1.05, 0.4, 5, GL_L, 0); rkRing(x, y, R * 0.1, R * 0.7, 0.3, 3, GL_G, 0);
  glShatter(x, y, R * 0.4, Math.round(R / 6)); glBits(x, y, Math.round(R / 8), R * 2.4);
}
function glShards(g, x, y, R, p, n, seed, sz) {   // esquirlas repetibles (se ven igual en el online): salen de un punto y se apagan
  if (p <= 0 || p >= 1) return; if (OPT.fx === 'bajo') n = Math.ceil(n / 2);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = glH(i, seed) * TAU, d0 = glH(i + 50, seed) * R, v = (60 + glH(i + 90, seed) * 150) * (sz || 1), d = d0 + v * rkOut(p) * 0.7, s = (3 + glH(i + 7, seed) * 5) * (sz || 1) * (1 - p * 0.5), r = glH(i + 3, seed) * 6 + p * 8;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    g.globalAlpha = (1 - p) * 0.9; g.fillStyle = `rgb(${p < 0.3 ? GL_W : GL_L})`;
    g.save(); g.translate(px, py); g.rotate(r); g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -s * 0.6); g.lineTo(s, 0); g.lineTo(0, s * 0.6); g.closePath(); g.fill(); g.restore();
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- motor de «luz sólida»
function glRR(g, x, y, w, h, r) { if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
function glEl(g, x, y, rx, ry, rot, ccw) { g.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx); g.ellipse(x, y, rx, ry, rot, 0, TAU, !!ccw); }
// Dibuja una forma de luz sólida ya trasladada, girada y escalada (s = escala, para que los trazos no engorden).
// o: al (opacidad), b (construcción 0..1: contorno y luego relleno), R (radio, para el brillo), L (perímetro aprox.), lines (detalles)
function glHL(g, path, o) {
  const al = o.al === undefined ? 1 : o.al, b = o.b === undefined ? 1 : o.b, s = o.s || 1, fa = al * clamp((b - 0.3) / 0.5, 0, 1), R = o.R || 20;
  if (al <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.3 * al * Math.max(0.35, fa); g.drawImage(rkGlowSpr(GL_G), -R * 1.6, -R * 1.6, R * 3.2, R * 3.2);
  const im = path.art && artGet('fx-luzdura');
  if (im) {   // construcción modelada: primero la traza el anillo y luego se llena de luz
    const n = im.naturalWidth / 4;
    if (b < 1) { path(g); const L = o.L || R * 7; g.setLineDash([L * clamp(b / 0.55, 0, 1), L]); g.lineJoin = 'round'; g.globalAlpha = al * 0.5 * (1 - fa); g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 6 / s; g.stroke(); g.globalAlpha = al * Math.min(1, (1 - b) * 2); g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2 / s; g.stroke(); g.setLineDash([]); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = fa * 0.95; for (const [k, X, Y, w, h] of path.art) g.drawImage(im, (k % 4) * n, (k >> 2) * n, n, n, X - w / 2, Y - h / 2, w, h);
    if (o.nucleo && fa > 0.1) {   // construcciones enormes: luz de arriba, sombra al otro lado y energía que circula por dentro
      const t = o.t === undefined ? game.t : o.t, ro = -(o.rot || 0), c = Math.cos(ro - 2.36) * R, d = Math.sin(ro - 2.36) * R; g.save(); path(g); g.clip();
      const L = g.createLinearGradient(c, d, -c, -d); L.addColorStop(0, 'rgba(210,255,228,.42)'); L.addColorStop(0.42, 'rgba(120,255,180,0)'); L.addColorStop(1, 'rgba(0,28,14,.62)'); g.globalAlpha = fa; g.fillStyle = L; g.fillRect(-190, -90, 260, 180);
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const f = (t * (0.7 + i * 0.07) + i / 6) % 1, X = -175 + 200 * f, w = 26 + 14 * (i % 3); g.globalAlpha = fa * 0.7 * Math.sin(f * Math.PI); g.drawImage(cdSoft('150,255,200'), X - w, (i % 2 ? 1 : -1) * 4 * (1 - f) - 13, w * 2, 26); }   // del mango al corazón
      const pu = 0.5 + 0.5 * Math.sin(t * 9); g.globalAlpha = fa * (0.5 + 0.4 * pu); g.drawImage(cdSoft('190,255,220'), -46 - 8 * pu, -46 - 8 * pu, 92 + 16 * pu, 92 + 16 * pu); for (const q of [-1, 1]) { g.globalAlpha = fa * 0.55 * (1 - pu * 0.6); g.drawImage(cdSoft('110,255,170'), -52, q * 62 - 24, 104, 48); } g.restore();
    }
    if (fa > 0.2 && path.art.length && OPT.fx !== 'bajo') {   // reflejo que la recorre
      const ph = (((o.t === undefined ? game.t : o.t) * 0.8 + (o.ph || 0)) % 1.7) - 0.35; g.save(); path(g); g.clip(); g.rotate(-(o.rot || 0) - 0.75); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fa * 0.28; g.fillStyle = '#d8ffe8'; g.fillRect(-R * 1.4 + ph * R * 2.2, -R * 2, R * 0.26, R * 4); g.fillRect(-R * 1.4 + ph * R * 2.2 + R * 0.36, -R * 2, R * 0.08, R * 4); g.restore();
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; return;
  }
  if (fa > 0) {
    g.globalCompositeOperation = 'source-over'; path(g);
    g.globalAlpha = fa * 0.6; g.fillStyle = `rgb(${GL_D})`; g.fill();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = fa * 0.55; g.fillStyle = `rgb(${GL_G})`; g.fill();
    g.save(); g.clip();   // volumen: brillo arriba a la izquierda (en pantalla) y reflejo que recorre la forma
    g.rotate(-(o.rot || 0)); g.globalAlpha = fa * 0.3; g.drawImage(rkGlowSpr(GL_W), -R * 1.5, -R * 1.5, R * 1.8, R * 1.8);
    const ph = (((o.t === undefined ? game.t : o.t) * 0.8 + (o.ph || 0)) % 1.7) - 0.35;
    g.rotate(-0.75); g.globalAlpha = fa * 0.32; g.fillStyle = '#fff'; g.fillRect(-R * 1.4 + ph * R * 2.2, -R * 2, R * 0.28, R * 4); g.fillRect(-R * 1.4 + ph * R * 2.2 + R * 0.38, -R * 2, R * 0.08, R * 4);
    g.restore();
  }
  path(g);
  if (b < 1) { const L = o.L || R * 7; g.setLineDash([L * clamp(b / 0.55, 0, 1), L]); }
  g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  g.globalAlpha = al * 0.45; g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 5 / s; g.stroke();
  g.globalAlpha = al; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 1.7 / s; g.stroke();
  g.setLineDash([]);
  if (o.lines && fa > 0) { g.beginPath(); o.lines(g); g.globalAlpha = fa * 0.75; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 1.2 / s; g.stroke(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
// forma completa en el mundo: sombra en el suelo (según la altura h) + luz sólida
function glShape(g, x, y, a, s, path, o) {
  const h = o.h === undefined ? 8 : o.h, al = o.al === undefined ? 1 : o.al;
  if (h > 0 && al > 0.05) { g.save(); g.translate(x + h * 0.55, y + h); g.rotate(a); g.scale(s, s); path(g); g.globalAlpha = 0.3 * al * clamp(((o.b === undefined ? 1 : o.b) - 0.3) / 0.5, 0, 1); g.fillStyle = '#020617'; g.fill(); g.restore(); g.globalAlpha = 1; }
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); o.s = s; o.rot = a; glHL(g, path, o); g.restore();
}
// hilo de luz del anillo a la construcción
function glTether(g, x1, y1, x2, y2, al, w) {
  if (al <= 0.02) return; w = w || 1;
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, wob = Math.sin(game.t * 23) * Math.min(8, L * 0.04);
  const mx = (x1 + x2) / 2 + nx * wob, my = (y1 + y2) / 2 + ny * wob;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const [lw, c, a2] of [[9 * w, GL_G, 0.22], [3.5 * w, GL_G, 0.6], [1.4 * w, GL_W, 0.95]]) { g.globalAlpha = a2 * al; g.strokeStyle = `rgb(${c})`; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke(); }
  g.fillStyle = `rgb(${GL_W})`;   // pulsos de energía que viajan del anillo a la construcción
  for (let k = 0; k < 3; k++) { const f = (game.t * 2.2 + k / 3) % 1, u = 1 - f, px = u * u * x1 + 2 * u * f * mx + f * f * x2, py = u * u * y1 + 2 * u * f * my + f * f * y2; g.globalAlpha = al * 0.9; g.fillRect(px - 2 * w, py - 2 * w, 4 * w, 4 * w); }
  g.globalAlpha = al * 0.5; g.drawImage(rkGlowSpr(GL_G), x1 - 12 * w, y1 - 12 * w, 24 * w, 24 * w);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- formas (vistas desde arriba, +x hacia delante)
const GLP = {
  fist(g) { g.beginPath(); glRR(g, -8, -9, 15, 18, 5); for (const k of [-6.4, -2.1, 2.1, 6.4]) glEl(g, 7, k, 2.6, 2.3, 0); glEl(g, -1, -9.6, 5, 2.7, -0.25); g.rect(-15, -5, 7, 10); },
  fistL(g) { for (const k of [-4.3, 0, 4.3]) { g.moveTo(1, k); g.lineTo(7.5, k); } g.moveTo(-8, -5); g.lineTo(-8, 5); },
  glove(g) { g.beginPath(); glEl(g, 3, 0, 15, 13, 0); glEl(g, -1, -12, 8, 4.2, -0.3); glRR(g, -21, -9, 11, 18, 3); },
  gloveL(g) { g.moveTo(-14, -9); g.lineTo(-14, 9); g.moveTo(-17, -9); g.lineTo(-17, 9); g.moveTo(14, -7); g.quadraticCurveTo(18, 0, 14, 7); g.moveTo(-6, -6); g.quadraticCurveTo(-2, 0, -6, 6); },
  saw(g) {
    g.beginPath(); const n = 20; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 0.75) / n * TAU; if (!i) g.moveTo(Math.cos(a0) * 36, Math.sin(a0) * 36); else g.lineTo(Math.cos(a0) * 36, Math.sin(a0) * 36); g.lineTo(Math.cos(a1) * 47, Math.sin(a1) * 47); g.lineTo(Math.cos(a1 + 0.02) * 36, Math.sin(a1 + 0.02) * 36); }
    g.closePath(); g.moveTo(10, 0); g.arc(0, 0, 10, 0, TAU, true); for (let k = 0; k < 3; k++) { const a = k * TAU / 3, x = Math.cos(a) * 23, y = Math.sin(a) * 23; g.moveTo(x + 6, y); g.arc(x, y, 6, 0, TAU, true); }
  },
  sawL(g) { g.moveTo(31, 0); g.arc(0, 0, 31, 0, TAU); g.moveTo(15, 0); g.arc(0, 0, 15, 0, TAU); },
  missile(g) { g.beginPath(); glRR(g, -10, -3.6, 18, 7.2, 3.5); g.moveTo(7, -3.6); g.quadraticCurveTo(16, 0, 7, 3.6); g.closePath(); for (const s of [-1, 1]) { g.moveTo(-5, s * 3.6); g.lineTo(-12, s * 8.5); g.lineTo(-10, s * 3.6); g.closePath(); } },
  missileL(g) { g.moveTo(2, -3.6); g.lineTo(2, 3.6); g.moveTo(-10, 0); g.lineTo(6, 0); },
  tripod(g) { g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.52, c = Math.cos(a), s = Math.sin(a), px = -s, py = c; g.moveTo(c * 8 + px * 3, s * 8 + py * 3); g.lineTo(c * 22 + px * 2.5, s * 22 + py * 2.5); g.lineTo(c * 22 - px * 2.5, s * 22 - py * 2.5); g.lineTo(c * 8 - px * 3, s * 8 - py * 3); g.closePath(); } g.moveTo(12, 0); g.arc(0, 0, 12, 0, TAU); },
  tripodL(g) { g.moveTo(7, 0); g.arc(0, 0, 7, 0, TAU); },
  head(g) { g.beginPath(); g.moveTo(9, 0); g.arc(0, 0, 9, 0, TAU); glRR(g, 3, -6.5, 21, 4.4, 1.5); glRR(g, 3, 2.1, 21, 4.4, 1.5); g.rect(21, -8, 4, 16); },
  headL(g) { g.moveTo(-5, -4); g.lineTo(5, -4); g.moveTo(-5, 4); g.lineTo(5, 4); },
  car(g) { g.beginPath(); g.moveTo(-31, -12); g.quadraticCurveTo(-31, -16, -26, -16); g.lineTo(22, -16); g.quadraticCurveTo(33, -15, 33, -6); g.lineTo(33, 6); g.quadraticCurveTo(33, 15, 22, 16); g.lineTo(-26, 16); g.quadraticCurveTo(-31, 16, -31, 12); g.closePath(); for (const sy of [-1, 1]) { g.moveTo(2, sy * 16); g.lineTo(5, sy * 20); g.lineTo(9, sy * 16); } },
  carL(g) { g.moveTo(14, -13); g.lineTo(14, 13); g.moveTo(5, -13); g.lineTo(13, -11); g.lineTo(13, 11); g.lineTo(5, 13); g.closePath(); glRR(g, -16, -12, 20, 24, 4); g.moveTo(-17, -12); g.lineTo(-23, -11); g.lineTo(-23, 11); g.lineTo(-17, 12); g.moveTo(-31, -8); g.lineTo(-27, -8); g.moveTo(-31, 8); g.lineTo(-27, 8); },
  wheels(g) { g.beginPath(); for (const [wx, wy] of [[-19, -18], [19, -18], [-19, 18], [19, 18]]) glRR(g, wx - 7, wy - 3.5, 14, 7, 2.5); },
  cannon(g) { g.beginPath(); g.moveTo(-8, -9.5); g.lineTo(28, -6.5); g.lineTo(28, 6.5); g.lineTo(-8, 9.5); g.closePath(); glRR(g, 27, -8.5, 7, 17, 2.5); g.moveTo(1, 0); g.arc(-9, 0, 10, 0, TAU); g.moveTo(-17, 0); g.arc(-21, 0, 4, 0, TAU); glRR(g, -16, -19, 18, 7, 3); glRR(g, -16, 12, 18, 7, 3); },
  cannonL(g) { for (const x of [8, 20]) { g.moveTo(x, -8.5 + x * 0.08); g.lineTo(x, 8.5 - x * 0.08); } g.moveTo(-14, -15.5); g.lineTo(0, -15.5); g.moveTo(-14, 15.5); g.lineTo(0, 15.5); },
  magnet(g) { g.beginPath(); g.moveTo(17, -18); g.lineTo(0, -18); g.arc(0, 0, 18, -Math.PI / 2, Math.PI / 2, true); g.lineTo(17, 18); g.lineTo(17, 8.5); g.lineTo(0, 8.5); g.arc(0, 0, 8.5, Math.PI / 2, -Math.PI / 2, false); g.lineTo(17, -8.5); g.closePath(); },
  magnetL(g) { g.moveTo(10, -18); g.lineTo(10, -8.5); g.moveTo(10, 8.5); g.lineTo(10, 18); },
  cross(g) { g.beginPath(); g.moveTo(-5, -16); g.lineTo(5, -16); g.lineTo(5, -5); g.lineTo(16, -5); g.lineTo(16, 5); g.lineTo(5, 5); g.lineTo(5, 16); g.lineTo(-5, 16); g.lineTo(-5, 5); g.lineTo(-16, 5); g.lineTo(-16, -5); g.lineTo(-5, -5); g.closePath(); },
  crossL(g) { g.moveTo(-10, 0); g.lineTo(10, 0); g.moveTo(0, -10); g.lineTo(0, 10); },
};
// hoja fx-luzdura (arte/luzdura.py): [celda, centro x, centro y, ancho, alto] en las unidades de cada forma
for (const [k, i, s, x] of [['fist', 2, 4.6, -2.5], ['glove', 3, 2.8, -2], ['saw', 4, 1.2, 0], ['missile', 5, 3.7, 1.6], ['tripod', 6, 2.4, 0], ['head', 7, 3, 8], ['car', 8, 1.62, 1], ['cannon', 9, 1.85, 4], ['magnet', 10, 2.9, 0], ['cross', 11, 3.2, 0]]) GLP[k].art = [[i, x, 0, 120 / s, 120 / s]];
GLP.wheels.art = [];   // las ruedas ya van con el coche
const glConArte = (p, art) => { p.art = art; return p; };
const glHammerP = L => glConArte(g => { g.beginPath(); glRR(g, 0, -4.5, L - 16, 9, 4); glRR(g, L - 19, -30, 38, 60, 7); g.moveTo(-1, 0); g.arc(-5, 0, 5, 0, TAU); }, [[1, (L - 19) / 2, 0, (L - 19) / 0.907, 78], [0, L, 0, 66, 66]]);
const glHammerL = L => g => { g.moveTo(L - 8, -29); g.lineTo(L - 8, 29); g.moveTo(L + 8, -29); g.lineTo(L + 8, 29); g.moveTo(L - 19, -18); g.lineTo(L + 19, -18); g.moveTo(L - 19, 18); g.lineTo(L + 19, 18); for (let x = 10; x < L - 30; x += 14) { g.moveTo(x, -4.5); g.lineTo(x + 3, 4.5); } };
const glSwordP = L => glConArte(g => { g.beginPath(); glRR(g, 0, -3, 23, 6, 2); g.moveTo(1, 0); g.arc(-3, 0, 4.5, 0, TAU); glRR(g, 22, -15, 7, 30, 3); g.moveTo(29, -10); g.lineTo(L - 30, -10); g.lineTo(L, 0); g.lineTo(L - 30, 10); g.lineTo(29, 10); g.closePath(); }, [[13, (L + 29) / 2, 0, (L - 29) * 1.09, 116], [12, 11, 0, 41.4, 41.4]]);
const glSwordL = L => g => { g.moveTo(33, 0); g.lineTo(L - 28, 0); for (let x = 4; x < 22; x += 5) { g.moveTo(x, -3); g.lineTo(x + 2, 3); } };
const glLanternP = g => { g.beginPath(); g.moveTo(17, 0); g.arc(0, 0, 17, 0, TAU); glRR(g, -21, -6, 6, 12, 2); glRR(g, 15, -6, 6, 12, 2); };
glLanternP.art = [[14, 0, 0, 50, 50]];
const glLanternL = g => { g.moveTo(10, 0); g.arc(0, 0, 10, 0, TAU); g.moveTo(-17, 0); g.lineTo(-10, 0); g.moveTo(10, 0); g.lineTo(17, 0); g.moveTo(0, -17); g.lineTo(0, -10); g.moveTo(0, 10); g.lineTo(0, 17); };
const glBigHammerP = g => { g.beginPath(); glRR(g, -48, -78, 96, 156, 14); glRR(g, -175, -10, 130, 20, 8); g.moveTo(-170, 0); g.arc(-180, 0, 10, 0, TAU); };
glBigHammerP.art = [[1, -110, 0, 143, 170], [0, 0, 0, 171, 171]];
const glBigHammerL = g => { g.moveTo(-26, -76); g.lineTo(-26, 76); g.moveTo(26, -76); g.lineTo(26, 76); g.moveTo(-48, -60); g.lineTo(48, -60); g.moveTo(-48, 60); g.lineTo(48, 60); g.moveTo(-140, -10); g.lineTo(-140, 10); g.moveTo(-110, -10); g.lineTo(-110, 10); };

// ---------------------------------------------------------------- puños de luz (ataque) y puño gigante (guante)
function drawGlFist(b, x, y) {
  const g = ctx, a = Math.atan2(b.vy, b.vx), big = (b.r || 8) >= 20;
  if (!b._gl) { b._gl = true; if (P) glRingFlash(P); }
  if (big) {   // guante de boxeo gigante unido al anillo
    const s = (b.r || 26) / 13;
    if (P && !P.dead) { const rp = glRingPos(P), cx = glCam.x, cy = glCam.y, bx = x - Math.cos(a) * 20 * s, by = y - Math.sin(a) * 20 * s; glTether(g, rp.x - cx, rp.y - cy, bx, by, Math.min(1, (b.life || 1) * 3), 1.3); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.16 / i; g.drawImage(rkGlowSpr(GL_G), x - Math.cos(a) * i * 22 - 30 * s, y - Math.sin(a) * i * 22 - 30 * s, 60 * s, 60 * s); }
    g.globalCompositeOperation = 'source-over';
    glShape(g, x, y, a, s, GLP.glove, { R: 18, L: 150, lines: GLP.gloveL, h: 14, t: game.t * 1.4 });
    return;
  }
  const s = (b.r || 8) / 7.5 * 1.35, k = (b.x * 0.37 + b.y * 0.11) % 1;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(GL_G), x - 26 * s, y - 26 * s, 52 * s, 52 * s);
  for (let i = 1; i <= 3; i++) {   // estela: cuadraditos de luz que se quedan atrás
    const d = (i + k) * 8 * s, sd = Math.sin(i * 2.3 + b.x * 0.05) * 4, px = x - Math.cos(a) * d - Math.sin(a) * sd, py = y - Math.sin(a) * d + Math.cos(a) * sd, q = (3.2 - i * 0.7) * s;
    g.globalAlpha = 0.75 - i * 0.18; g.fillStyle = `rgb(${i === 1 ? GL_W : GL_L})`; g.fillRect(px - q / 2, py - q / 2, q, q);
  }
  g.globalCompositeOperation = 'source-over';
  glShape(g, x, y, a, s, GLP.fist, { R: 11, L: 90, lines: GLP.fistL, h: 6, t: game.t * 1.5, ph: k });
}
function glFistHit(b, e) {
  const big = (b.r || 8) >= 20, a = Math.atan2(b.vy, b.vx), hx = e.x - Math.cos(a) * e.r * 0.6, hy = e.y - Math.sin(a) * e.r * 0.6;
  rkGlow(hx, hy, big ? 90 : 46, 0.16, GL_G); rkGlow(hx, hy, big ? 30 : 16, 0.08, '255,255,255');
  rkRing(hx, hy, e.r * 0.4, e.r + (big ? 46 : 22), 0.22, big ? 5 : 3, GL_L, 0);
  for (let i = 0; i < (big ? 9 : 5); i++) { const aa = a + Math.PI + rand(-1.1, 1.1), v = rand(120, big ? 320 : 220); rfx({ k: 'glbit', x: hx, y: hy, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.12, life: rand(0.25, 0.5), s: rand(2, big ? 6 : 4) }); }
  if (big) { glBits(e.x, e.y, 6, 200); game.shake = Math.max(game.shake, 4); }
}

// ---------------------------------------------------------------- misiles, bala de cañón y disparos de la torreta
function drawGlMissile(b, x, y) {
  const g = ctx, a = Math.atan2(b.vy, b.vx), k = (game.t * 9 + b.x * 0.01) % 1;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const d = 12 + (i + k) * 7, w = Math.sin(i * 1.7 + game.t * 20) * 2, q = 4.5 - i * 0.6; g.globalAlpha = 0.8 - i * 0.12; g.fillStyle = `rgb(${i < 2 ? GL_W : GL_L})`; g.fillRect(x - Math.cos(a) * d - Math.sin(a) * w - q / 2, y - Math.sin(a) * d + Math.cos(a) * w - q / 2, q, q); }
  g.globalAlpha = 0.4; g.drawImage(rkGlowSpr(GL_G), x - 22, y - 22, 44, 44);
  g.globalCompositeOperation = 'source-over';
  glShape(g, x, y, a, 1.15, GLP.missile, { R: 13, L: 80, lines: GLP.missileL, h: 10, t: game.t * 2 });
}
function drawGlBall(b, x, y) {   // bala de cañón de luz
  const g = ctx, a = Math.atan2(b.vy, b.vx), R = (b.r || 14) * 1.05;
  g.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.22 / i * 2; g.drawImage(rkGlowSpr(GL_G), x - Math.cos(a) * i * 13 - R * 1.6, y - Math.sin(a) * i * 13 - R * 1.6, R * 3.2, R * 3.2); }
  g.globalCompositeOperation = 'source-over';
  glShape(g, x, y, game.t * 6, 1, g2 => { g2.beginPath(); g2.moveTo(R, 0); g2.arc(0, 0, R, 0, TAU); }, { R, L: R * 7, h: 16, lines: g2 => { g2.moveTo(R * 0.6, 0); g2.arc(0, 0, R * 0.6, 0, TAU); } });
}
function drawGlBolt(b, x, y) {   // disparo de la torreta: rayita de luz
  const g = ctx, a = Math.atan2(b.vy, b.vx), c = Math.cos(a), s = Math.sin(a);
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.4; g.drawImage(rkGlowSpr(GL_G), x - 14, y - 14, 28, 28);
  for (const [w, col, al] of [[6, GL_G, 0.5], [2.4, GL_W, 1]]) { g.globalAlpha = al; g.strokeStyle = `rgb(${col})`; g.lineWidth = w; g.beginPath(); g.moveTo(x - c * 16, y - s * 16); g.lineTo(x + c * 4, y + s * 4); g.stroke(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function glMissileHit(b, e) { glBoom(b.x, b.y, (b.boom && b.boom.r) || 75); }
function glBallHit(b, e) { glBoom(b.x, b.y, 130); kjCracks(b.x, b.y, 20, 130, 9, 1.4, GL_G); rfx({ k: 'glstamp', x: b.x, y: b.y, life: 1, r: 40 }); game.shake = Math.max(game.shake, 9); }
function glBoltHit(b, e) { rkGlow(b.x, b.y, 26, 0.12, GL_G); glBits(b.x, b.y, 3, 140); }

// ---------------------------------------------------------------- sierra (unida al anillo), torreta y coche
function glSawDraw(Q, cx, cy) {
  const sw = Q.saw, g = ctx, x = sw.x - cx, y = sw.y - cy, el = (sw.t0 || 5) - sw.t, b = clamp(el / 0.3, 0, 1), sc = 0.55 + 0.45 * rkBack(Math.min(1, el / 0.3));
  const end = sw.t < 0.3 ? sw.t / 0.3 : 1, al = end * (sw.t < 0.3 ? (Math.floor(sw.t * 30) % 2 ? 0.6 : 1) : 1);
  if (!Q.dead) { const rp = glRingPos(Q), d = Math.hypot(sw.x - rp.x, sw.y - rp.y) || 1; glTether(g, rp.x - cx, rp.y - cy, x - (sw.x - rp.x) / d * 14, y - (sw.y - rp.y) / d * 14, al * b, 1); }
  g.globalCompositeOperation = 'lighter';   // estela de giro: dos sierras fantasma
  for (let i = 1; i <= 2; i++) { g.save(); g.translate(x, y); g.rotate(sw.rot - i * 0.12); g.scale(sc, sc); GLP.saw(g); g.globalAlpha = 0.16 / i * al * b; g.fillStyle = `rgb(${GL_L})`; g.fill(); g.restore(); }
  g.globalCompositeOperation = 'source-over';
  glShape(g, x, y, sw.rot, sc, GLP.saw, { R: 46, L: 520, b, al, lines: GLP.sawL, h: 12, t: game.t * 0.8 });
  glSymbol(g, x, y, 7 * sc, 0.8 * al * b); g.globalAlpha = 1;
  if (b >= 1 && al > 0.5) for (const e of enemies) {   // chispas donde tritura
    if (e.dead || d2(e.x, e.y, sw.x, sw.y) > (48 + e.r) ** 2 || Math.random() < 0.55) continue;
    const a = Math.atan2(e.y - sw.y, e.x - sw.x), px = sw.x + Math.cos(a) * 44, py = sw.y + Math.sin(a) * 44, ta = a + Math.PI / 2 + rand(-0.5, 0.5), v = rand(160, 320);
    rfx({ k: 'glbit', x: px, y: py, vx: Math.cos(ta) * v, vy: Math.sin(ta) * v, drag: 0.1, life: rand(0.15, 0.35), s: rand(1.5, 3.5) });
    if (Math.random() < 0.15) rkGlow(px, py, 26, 0.08, GL_L);
  }
}
function glTurretDraw(Q, cx, cy) {
  const tr = Q.turret, g = ctx, el = (tr.t0 || 8) - tr.t, land = clamp(el / 0.28, 0, 1), z = (1 - land * land) * 70, x = tr.x - cx, y = tr.y - cy;
  const end = tr.t < 0.3 ? tr.t / 0.3 : 1, al = end * (tr.t < 0.3 ? (Math.floor(tr.t * 30) % 2 ? 0.6 : 1) : 1), b = clamp(el / 0.25, 0, 1), sc = 1 + z / 120;
  if (land >= 1 && el < 0.7) {   // aterriza: anillo de polvo de luz
    const p = (el - 0.28) / 0.42; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - p) * 0.7; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 3 * (1 - p) + 1; efCirc(g, x, y, 14 + 40 * rkOut(p)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  glShape(g, x, y - z, 0.3, sc * 1.45, GLP.tripod, { R: 22, L: 200, b, al, lines: GLP.tripodL, h: 6 + z, t: game.t * 0.7 });
  const fired = tr.cd > 0.27, rec = fired ? (tr.cd - 0.27) / 0.08 * 3 : 0, ha = tr.ang;
  glShape(g, x - Math.cos(ha) * rec, y - z - Math.sin(ha) * rec, ha, sc * 1.5, GLP.head, { R: 18, L: 150, b, al, lines: GLP.headL, h: 10 + z, t: game.t * 1.1 });
  g.globalCompositeOperation = 'lighter';
  const sp = 0.5 + 0.5 * Math.sin(game.t * 7); g.globalAlpha = al * (0.4 + 0.5 * sp); g.fillStyle = `rgb(${GL_W})`; g.beginPath(); g.arc(x, y - z, 2.5, 0, TAU); g.fill();   // sensor
  if (fired && al > 0.3) {   // fogonazo en los dos cañones
    const p = (tr.cd - 0.27) / 0.08;
    for (const s of [-1, 1]) { const mx = x + Math.cos(ha) * 39 - Math.sin(ha) * s * 6.4, my = y - z + Math.sin(ha) * 39 + Math.cos(ha) * s * 6.4; g.globalAlpha = p; g.drawImage(rkGlowSpr(GL_G), mx - 13, my - 13, 26, 26); g.globalAlpha = p * 0.9; g.drawImage(rkGlowSpr('255,255,255'), mx - 5, my - 5, 10, 10); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function glCarDraw(Q, x, y) {
  const g = ctx, a = Q.carAng, el = (Q.carMax || 5) - Q.boost, b = clamp(el / 0.25, 0, 1), end = Q.boost < 0.3 ? Q.boost / 0.3 : 1, al = end * (Q.boost < 0.3 ? (Math.floor(Q.boost * 30) % 2 ? 0.6 : 1) : 1);
  const c = Math.cos(a), s = Math.sin(a);
  g.globalCompositeOperation = 'lighter';   // faros: dos conos de luz delante
  for (const sy of [-1, 1]) { const hx = x + c * 41 - s * sy * 12, hy = y + s * 41 + c * sy * 12; g.globalAlpha = 0.13 * al * b; g.fillStyle = `rgb(${GL_L})`; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a - 0.28) * 110, hy + Math.sin(a - 0.28) * 110); g.lineTo(hx + Math.cos(a + 0.28) * 110, hy + Math.sin(a + 0.28) * 110); g.closePath(); g.fill(); g.globalAlpha = 0.8 * al * b; g.drawImage(rkGlowSpr(GL_W), hx - 7, hy - 7, 14, 14); }
  for (let i = 0; i < 4; i++) { const sy = (i - 1.5) * 8, L = 30 + (i % 2) * 18, ox = x - c * (38 + ((game.t * 300 + i * 23) % 26)), oy = y - s * (38 + ((game.t * 300 + i * 23) % 26)); g.globalAlpha = 0.5 * al * b; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2; g.beginPath(); g.moveTo(ox - s * sy, oy + c * sy); g.lineTo(ox - s * sy - c * L, oy + c * sy - s * L); g.stroke(); }   // rayas de velocidad
  g.globalCompositeOperation = 'source-over';
  const wl = g2 => { const off = (game.t * 40) % 5; for (const [wx, wy] of [[-19, -18], [19, -18], [-19, 18], [19, 18]]) for (let k = -1; k <= 1; k++) { g2.moveTo(wx - 5 + off + k * 5, wy - 3); g2.lineTo(wx - 5 + off + k * 5, wy + 3); } };
  glShape(g, x, y, a, 1.25, GLP.wheels, { R: 26, L: 180, b, al: al * 0.9, lines: wl, h: 3, t: game.t });
  glShape(g, x, y, a, 1.25, GLP.car, { R: 34, L: 260, b, al, lines: GLP.carL, h: 9, t: game.t * 1.3 });
  if (al > 0.5 && Math.random() < 0.6) { const ex = Q.x - c * 36 + rand(-8, 8) * s, ey = Q.y - s * 36 - rand(-8, 8) * c; rfx({ k: 'glbit', x: ex, y: ey, vx: -c * rand(40, 120) + rand(-30, 30), vy: -s * rand(40, 120) + rand(-30, 30), drag: 0.2, life: rand(0.3, 0.6), s: rand(2, 4) }); }
}
function glCarHit(e) { rkGlow(e.x, e.y, 50, 0.14, GL_G); glBits(e.x, e.y, 7, 220); rkRing(e.x, e.y, e.r * 0.5, e.r + 26, 0.22, 3, GL_L, 0); }

// ---------------------------------------------------------------- muro de luz y burbuja
function glWallDraw(w, cx, cy) {
  const g = ctx, x1 = w.x1 - cx, y1 = w.y1 - cy, x2 = w.x2 - cx, y2 = w.y2 - cy, L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
  const n = Math.max(3, Math.round(L / 26)), sl = L / n, left = w.life - w.t, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, T = 18;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5, k = Math.abs(u) * 2, rise = clamp((w.t - k * 0.25) / 0.2, 0, 1), gone = clamp((0.35 - left - (1 - k) * 0.2) / 0.15, 0, 1);
    if (rise <= 0 || gone >= 1) continue;
    const px = mx + Math.cos(a) * u * L, py = my + Math.sin(a) * u * L, hh = 9 * rkBack(rise) * (1 - gone);
    const seg = g2 => { g2.beginPath(); glRR(g2, -sl / 2 + 1.2, -T / 2, sl - 2.4, T, 2.5); }; seg.art = [[15, 0, 0, (sl - 1.4) * 30 / 26, T * 30 / 18]];
    glShape(g, px, py - hh, a, 1, seg, { R: sl * 0.7, L: sl * 2.6, b: Math.min(1, rise * 1.6), al: 1 - gone, h: hh + 3, t: game.t * 0.6 + i * 0.13, lines: g2 => { g2.moveTo(-sl / 2 + 3, 0); g2.lineTo(sl / 2 - 3, 0); const o = i % 2 ? -sl * 0.25 : sl * 0.25; g2.moveTo(o, -T / 2 + 2); g2.lineTo(o, -1); g2.moveTo(-o, 1); g2.lineTo(-o, T / 2 - 2); } });
    if (hh > 2) { g.globalAlpha = 0.5 * (1 - gone); g.fillStyle = `rgba(${GL_D},1)`; g.save(); g.translate(px, py); g.rotate(a); g.fillRect(-sl / 2 + 1.2, T / 2 - 2, sl - 2.4, Math.min(hh, 9)); g.restore(); g.globalAlpha = 1; }   // cara del muro (volumen)
    if (gone > 0) glShards(g, px, py - hh, 6, gone, 3, i + w.x1 * 0.01, 0.6);
  }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * Math.min(1, w.t * 3) * Math.min(1, left * 2);   // banda de energía por encima
  const f = (game.t * 0.7) % 1, bx = mx + Math.cos(a) * (f - 0.5) * L, by = my + Math.sin(a) * (f - 0.5) * L - 9;
  g.drawImage(rkGlowSpr(GL_W), bx - 18, by - 18, 36, 36); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function glBubbleDraw(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, el = z.t, left = z.life - z.t, grow = rkBack(Math.min(1, el / 0.35)), R = z.r * grow, dmg = 1 - clamp((z.hp || 0) / (z.maxHp || 1), 0, 1);
  const gone = clamp((0.3 - left) / 0.3, 0, 1), al = 1 - gone;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.22 * al; g.drawImage(rkGlowSpr(GL_G), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3);
  g.globalAlpha = 0.16 * al; g.fillStyle = `rgb(${GL_G})`; efVelo(g, x, y, R);
  for (let i = 1; i <= 3; i++) { const rr = R * (1 - i * 0.2), oy = -i * R * 0.05; g.globalAlpha = 0.18 * al; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x - i * R * 0.04, y + oy, rr, rr * 0.96, 0, 0, TAU); g.stroke(); }   // curvas de la cúpula
  const band = (game.t * 0.6) % 1; g.globalAlpha = 0.28 * al * Math.sin(band * Math.PI); g.lineWidth = 6; g.strokeStyle = `rgb(${GL_W})`; efCirc(g, x, y, R * band);   // pulso que recorre la cúpula
  const ph = Math.min(1, el / 0.3); g.lineWidth = 7; g.globalAlpha = 0.4 * al; g.strokeStyle = `rgb(${GL_G})`; g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * ph); g.stroke();
  g.lineWidth = 2.2; g.globalAlpha = 0.95 * al; g.strokeStyle = `rgb(${GL_L})`; g.stroke();
  g.globalAlpha = 0.45 * al; g.fillStyle = `rgb(${GL_W})`; g.beginPath(); g.ellipse(x - R * 0.42, y - R * 0.5, R * 0.24, R * 0.08, -0.65, 0, TAU); g.fill();   // reflejo
  g.globalAlpha = 0.25 * al; g.beginPath(); g.ellipse(x + R * 0.5, y + R * 0.48, R * 0.1, R * 0.04, -0.65, 0, TAU); g.fill();
  if (dmg > 0.05) {   // grietas según el daño que lleva
    const nc = Math.ceil(dmg * 9); g.strokeStyle = `rgb(${GL_W})`; g.lineWidth = 1.6; g.globalAlpha = 0.8 * al;
    for (let i = 0; i < nc; i++) { const a0 = glH(i, z.seed) * TAU, r0 = R * (0.95 + 0.05 * glH(i + 3, z.seed)); let px = x + Math.cos(a0) * r0, py = y + Math.sin(a0) * r0; g.beginPath(); g.moveTo(px, py); for (let j = 1; j <= 3; j++) { const aa = a0 + Math.PI + (glH(i * 7 + j, z.seed) - 0.5) * 1.3, l = R * 0.12 * (0.6 + glH(i + j * 11, z.seed)); px += Math.cos(aa) * l; py += Math.sin(aa) * l; g.lineTo(px, py); } g.stroke(); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  glSymbol(g, x, y - R * 0.78, 10, 0.55 * al);
  if (gone > 0) glShards(g, x, y, R, gone, 22, z.seed, 1.2);
}

// ---------------------------------------------------------------- tajos 'glc': martillo, espada, curación, cañón, cadenas, imán
function glSlashFx(s, x, y, f) {
  const g = ctx, t = s.t, k = s.k, Q = P;
  if (k === 'hammer' || k === 'sword') {
    const sword = k === 'sword', sw = sword ? 0.13 : 0.12, p = rkOut(Math.min(1, t / sw)), a0 = s.ang - s.arc / 2, ang = a0 + s.arc * p, L = s.range - (sword ? 0 : 16);
    const gone = clamp((t - (sword ? 0.24 : 0.3)) / 0.14, 0, 1), al = 1 - gone, path = sword ? glSwordP(L) : glHammerP(L), lines = sword ? glSwordL(L) : glHammerL(L);
    g.globalCompositeOperation = 'lighter';   // estela del golpe: media luna de luz
    const tr = Math.max(0, 1 - Math.max(0, t - sw) / 0.25), ri = sword ? L * 0.35 : L - 28, ro = sword ? L + 4 : L + 24;
    if (tr > 0 && ang > a0 + 0.1) { g.globalCompositeOperation = 'source-over'; efTajo(g, x, y, ro, ang, ang - a0, 1, (1 - tr) * 0.7, `rgb(${GL_G})`, 0.8 * tr); g.globalCompositeOperation = 'lighter'; }
    for (let i = 1; i <= 3; i++) { const aa = ang - i * 0.16 * (1 - p * 0.3); if (aa < a0) break; g.save(); g.translate(x, y); g.rotate(aa); path(g); g.globalAlpha = 0.14 / i * al; g.fillStyle = `rgb(${GL_L})`; g.fill(); g.restore(); }
    g.globalCompositeOperation = 'source-over';
    if (al > 0.02) glShape(g, x, y, ang, 1, path, { R: L * 0.45, L: L * 2.6, b: Math.min(1, t / 0.06 + 0.4), al: al * (gone > 0 ? (Math.floor(t * 40) % 2 ? 0.55 : 1) : 1), lines, h: 10, t: t * 3 });
    if (p >= 1 && !sword) {   // golpe: destello y grietas de luz donde pega la cabeza
      const hx = x + Math.cos(ang) * L, hy = y + Math.sin(ang) * L, q = clamp((t - sw) / 0.3, 0, 1);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * 0.8; g.drawImage(rkGlowSpr(GL_G), hx - 50, hy - 50, 100, 100);
      g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2; g.globalAlpha = (1 - q) * 0.9;
      for (let i = 0; i < 7; i++) { const aa = glH(i, s.ang) * TAU, l = 20 + 26 * glH(i + 5, s.ang); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(aa) * l * 0.55 + Math.sin(aa) * 5, hy + Math.sin(aa) * l * 0.55 - Math.cos(aa) * 5); g.lineTo(hx + Math.cos(aa) * l, hy + Math.sin(aa) * l); g.stroke(); }
      g.lineWidth = 3; g.globalAlpha = (1 - q) * 0.7; efCirc(g, hx, hy, 14 + 46 * rkOut(q));
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    if (gone > 0) { const hx = x + Math.cos(ang) * L * (sword ? 0.65 : 1), hy = y + Math.sin(ang) * L * (sword ? 0.65 : 1); glShards(g, hx, hy, sword ? L * 0.3 : 22, gone, sword ? 18 : 14, s.ang * 3); }
  } else if (k === 'heal') {
    const up = rkBack(Math.min(1, t / 0.18)), dive = clamp((t - 0.45) / 0.18, 0, 1), sc = up * (1 - dive * 0.7) * 1.6, oy = -54 * (1 - rkOut(dive)), q = clamp((t - 0.6) / 0.3, 0, 1);
    if (dive < 1) glShape(g, x, y + oy, Math.sin(t * 6) * 0.15, sc, GLP.cross, { R: 18, L: 130, b: Math.min(1, t / 0.15), al: 1, lines: GLP.crossL, h: 14 - dive * 12, t: t * 3 });
    g.globalCompositeOperation = 'lighter';
    if (dive >= 1) {   // se mete en ella: anillo que se abre y cuadraditos que suben girando
      g.globalAlpha = (1 - q) * 0.8; g.drawImage(rkGlowSpr(GL_G), x - 46, y - 46, 92, 92);
      g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 3 * (1 - q) + 1; efCirc(g, x, y, 12 + 50 * rkOut(q));
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + q * 3, r = 16 + 22 * q + (i % 3) * 5, sz = 4 * (1 - q) + 1; g.globalAlpha = (1 - q) * 0.95; g.fillStyle = `rgb(${i % 2 ? GL_W : GL_L})`; g.fillRect(x + Math.cos(a) * r - sz / 2, y + Math.sin(a) * r - sz / 2 - q * 26, sz, sz); }
    } else { g.globalAlpha = 0.4 * up; g.drawImage(rkGlowSpr(GL_G), x - 30, y + oy - 30, 60, 60); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  } else if (k === 'cannon') {
    const a = s.ang, rec = t < 0.03 ? 0 : 9 * Math.exp(-(t - 0.03) * 12) * Math.min(1, (t - 0.03) * 40), gone = clamp((t - 0.5) / 0.2, 0, 1), cx2 = x + Math.cos(a) * (22 - rec), cy2 = y + Math.sin(a) * (22 - rec);
    if (gone < 1) glShape(g, cx2, cy2, a, 1.25, GLP.cannon, { R: 30, L: 260, b: Math.min(1, t / 0.05 + 0.5), al: (1 - gone) * (gone > 0 ? (Math.floor(t * 40) % 2 ? 0.55 : 1) : 1), lines: GLP.cannonL, h: 8, t: t * 2 });
    if (gone > 0) glShards(g, cx2, cy2, 22, gone, 14, a * 5);
    const mf = clamp(1 - (t - 0.03) / 0.14, 0, 1), mx = x + Math.cos(a) * (66 - rec), my = y + Math.sin(a) * (66 - rec);
    if (t > 0.03 && mf > 0) {   // fogonazo y aro de humo de luz en la boca
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = mf; g.drawImage(rkGlowSpr(GL_G), mx - 40, my - 40, 80, 80); g.globalAlpha = mf * 0.9; g.drawImage(rkGlowSpr('255,255,255'), mx - 14, my - 14, 28, 28);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    const sq = clamp((t - 0.03) / 0.5, 0, 1);
    if (sq > 0 && sq < 1) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const aa = a + (glH(i, a) - 0.5) * 2.2, d = 8 + 46 * rkOut(sq) * (0.5 + glH(i + 4, a)), sz = 5 * (1 - sq) + 1; g.globalAlpha = (1 - sq) * 0.8; g.fillStyle = `rgb(${GL_L})`; g.fillRect(mx + Math.cos(aa) * d - sz / 2, my + Math.sin(aa) * d - sz / 2, sz, sz); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  } else if (k === 'chain') {
    const rp = glRingPos(Q), list = [], R = s.range || 220, max = OPT.fx === 'bajo' ? 7 : 12;
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, s.x, s.y) < (R + e.r) ** 2) list.push(e);
    list.sort((p1, p2) => d2(p1.x, p1.y, s.x, s.y) - d2(p2.x, p2.y, s.x, s.y));
    const gone = clamp((t - (s.life - 0.3)) / 0.3, 0, 1);
    if (t < 0.25) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - t / 0.25) * 0.6; g.drawImage(rkGlowSpr(GL_G), rp.x - cx0() - 40, rp.y - cy0() - 40, 80, 80); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    for (let i = 0; i < Math.min(max, list.length); i++) {
      const e = list[i], lp = rkOut(clamp((t - i * 0.025) / 0.16, 0, 1)); if (lp <= 0) continue;
      const x1 = rp.x - cx0(), y1 = rp.y - cy0(), ex = e.x - cx0(), ey = e.y - cy0(), dx = ex - x1, dy = ey - y1, D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
      const L = Math.max(0, D - e.r - 4) * lp, nl = Math.max(2, Math.floor(L / 9)), al = 1 - gone, sag = Math.sin(t * 9 + i) * 2;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.18 * al; g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 8; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + Math.cos(a) * L, y1 + Math.sin(a) * L); g.stroke();
      for (let j = 0; j < nl; j++) {   // eslabones: alternan de frente y de canto
        const u = (j + 0.5) * 9, px = x1 + Math.cos(a) * u - Math.sin(a) * sag * Math.sin(u / Math.max(L, 1) * Math.PI), py = y1 + Math.sin(a) * u + Math.cos(a) * sag * Math.sin(u / Math.max(L, 1) * Math.PI);
        g.globalAlpha = al * (gone > 0 && glH(j, i) < gone ? 0 : 0.95); g.strokeStyle = `rgb(${j % 2 ? GL_L : GL_W})`; g.lineWidth = j % 2 ? 1.6 : 2.2; g.beginPath();
        if (j % 2) { g.moveTo(px - Math.cos(a) * 4.5, py - Math.sin(a) * 4.5); g.lineTo(px + Math.cos(a) * 4.5, py + Math.sin(a) * 4.5); } else g.ellipse(px, py, 5.5, 3, a, 0, TAU);
        g.stroke();
      }
      if (lp >= 1) {   // grillete alrededor del mob
        const sp = rkBack(clamp((t - i * 0.025 - 0.16) / 0.15, 0, 1)), rr = (e.r + 5) * (1.5 - 0.5 * sp), nk = 10;
        g.globalAlpha = al; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2;
        for (let j = 0; j < nk; j++) { const aa = j / nk * TAU + t * 0.8, px = ex + Math.cos(aa) * rr, py = ey + Math.sin(aa) * rr * 0.8; g.beginPath(); g.ellipse(px, py, 4, 2.4, aa + Math.PI / 2, 0, TAU); g.stroke(); }
        g.globalAlpha = 0.35 * al * sp; g.drawImage(rkGlowSpr(GL_G), ex - rr * 1.3, ey - rr * 1.3, rr * 2.6, rr * 2.6);
        if (gone > 0) { g.globalCompositeOperation = 'source-over'; glShards(g, ex, ey, rr, gone, 6, i * 3.1, 0.7); }
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
  } else if (k === 'magnet') {
    const a = Q.angle, up = rkBack(Math.min(1, t / 0.18)), gone = clamp((t - (s.life - 0.25)) / 0.25, 0, 1), mx = x + Math.cos(a) * 34, my = y + Math.sin(a) * 34;
    g.globalCompositeOperation = 'lighter';   // líneas de campo que salen de los polos
    for (let i = 1; i <= 3; i++) { const ph = (t * 1.5 + i / 3) % 1, rr = 14 + i * 13 + ph * 10; g.globalAlpha = 0.5 * (1 - ph) * (1 - gone) * up; g.strokeStyle = `rgb(${GL_L})`; g.lineCap = 'round'; for (const [w, o, q] of [[7, 0.25, 1.05], [3.4, 0.6, 1.2], [1.5, 1, 1.35]]) { g.lineWidth = w; g.globalAlpha = 0.6 * o * (1 - ph) * (1 - gone) * up; efCurvo(g, mx + Math.cos(a) * 18, my + Math.sin(a) * 18, rr, a - q, a + q); } }
    let n = 0;
    for (const gm of gems) {   // la experiencia vuela hacia ella dejando una estela
      if (!gm.pull || n > 40) continue; const gx = gm.x - cx0(), gy = gm.y - cy0(); if (gx < -20 || gy < -20 || gx > VW + 20 || gy > VH + 20) continue; n++;
      const dx = mx - gx, dy = my - gy, D = Math.hypot(dx, dy) || 1; g.globalAlpha = 0.45 * (1 - gone); g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + dx / D * Math.min(D, 40), gy + dy / D * Math.min(D, 40)); g.stroke();
      g.globalAlpha = 0.6 * (1 - gone); g.drawImage(rkGlowSpr(GL_G), gx - 9, gy - 9, 18, 18);
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (gone < 1) glShape(g, mx, my, a + Math.PI, 1.35 * up, GLP.magnet, { R: 24, L: 170, b: Math.min(1, t / 0.15), al: (1 - gone) * (gone > 0 ? (Math.floor(t * 40) % 2 ? 0.55 : 1) : 1), lines: GLP.magnetL, h: 12, t: t * 2 });
    if (gone > 0) glShards(g, mx, my, 18, gone, 10, 7.7);
  }
}
const cx0 = () => glCam.x, cy0 = () => glCam.y; const glCam = { x: 0, y: 0 };   // cámara del fotograma (la fija drawGlGround)

// ---------------------------------------------------------------- crear un objeto: destello del anillo, plano y símbolo
function glConstructFx(Q) {
  const rp = glRingPos(Q), a = Q.angle;
  glRingFlash(Q); rkRing(rp.x, rp.y, 4, 30, 0.25, 2.5, GL_L, 0);
  for (let i = 0; i < 6; i++) { const aa = a + rand(-0.7, 0.7), v = rand(120, 260); rfx({ k: 'glbit', x: rp.x, y: rp.y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.1, life: rand(0.25, 0.45), s: rand(2, 3.5) }); }
  rfx({ k: 'glsym', x: Q.x, y: Q.y - Q.r - 22, life: 0.7 });
}

// ---------------------------------------------------------------- jaula de energía (C): jaula de pájaro vista desde arriba
function glCageFx(Q, cx, cy, air) {
  const c = Q.glCage, dt = game.t - c.t; if (!(dt >= 0 && dt < 2.35)) return;
  const g = ctx, x = c.x - cx, y = c.y - cy, R = 200, n = OPT.fx === 'bajo' ? 14 : 22, gone = clamp((dt - 2.05) / 0.3, 0, 1), al = 1 - gone;
  if (!c.start && dt < 0.2) { c.start = true; rkRing(c.x, c.y, 20, R, 0.35, 6, GL_G, 0); }
  if (!air) {   // en el suelo: aro de la base y luz dentro
    const bp = Math.min(1, dt / 0.25);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.14 * al; g.drawImage(rkGlowSpr(GL_G), x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2);
    if (artGet('fx-jaula')) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.3 * al * Math.min(1, dt / 0.3); g.drawImage(cdSoft('4,26,16'), x - R * 1.16, y - R * 1.12, R * 2.44, R * 2.44); g.globalAlpha = 1; return; }
    g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 12; g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * bp); g.stroke();
    g.globalAlpha = 0.95 * al; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2.5; g.stroke();
    g.lineWidth = 1.5; g.globalAlpha = 0.6 * al; g.beginPath(); g.arc(x, y, R - 9, -Math.PI / 2, -Math.PI / 2 + TAU * bp); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (dt < 0.8) glSymbol(g, x, y, 38, 0.6 * (1 - dt / 0.8));
    return;
  }
  const J = efHoja('fx-jaula', '#39e58a', 880, 880);
  if (J) {   // la jaula modelada cae desde arriba, encaja en el suelo con un fogonazo y al final se rompe en esquirlas
    const u = clamp((dt - 0.05) / 0.26, 0, 1), s = 440 * (1 + 0.55 * (1 - rkOut(u))) * (1 + (u >= 1 ? 0.03 * Math.exp(-(dt - 0.31) * 9) * Math.cos((dt - 0.31) * 34) : 0)), v = Math.min(1, u * 2.2) * (gone > 0 ? Math.max(0, 1 - gone * 2.2) : 1);
    // energía, no plástico: la cúpula se transparenta hacia el centro (se ve a quien está dentro) y una luz sube por los barrotes desde el suelo
    const E = efEstHoja('jaulaEnergia', 880, (q, H) => { q.drawImage(J, -H, -H); q.globalCompositeOperation = 'source-atop'; const G = q.createRadialGradient(0, 0, 0, 0, 0, H); G.addColorStop(0, 'rgba(190,255,220,.5)'); G.addColorStop(0.6, 'rgba(10,120,70,.25)'); G.addColorStop(1, 'rgba(2,70,42,.55)'); q.fillStyle = G; q.fillRect(-H, -H, H * 2, H * 2); q.globalCompositeOperation = 'destination-in'; const M = q.createRadialGradient(0, -H * 0.12, 0, 0, 0, H); for (const [p, a] of [[0, 0.5], [0.16, 0.4], [0.4, 0.34], [0.68, 0.62], [0.84, 1], [1, 1]]) M.addColorStop(p, `rgba(0,0,0,${a})`); q.fillStyle = M; q.fillRect(-H, -H, H * 2, H * 2); });
    g.save(); g.translate(x, y); g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.95 * v; g.drawImage(E, -s / 2, -s / 2, s, s); g.globalCompositeOperation = 'lighter'; const enc = Math.max(0, 1 - Math.abs(dt - 0.31) * 5); g.globalAlpha = v * (0.22 + 0.08 * Math.sin(game.t * 5) + 0.7 * enc); g.drawImage(enc > 0.05 ? J : E, -s / 2, -s / 2, s, s);
    if (u >= 1) for (let k = 0; k < (OPT.fx === 'bajo' ? 1 : 2); k++) { const w = ((dt - 0.31) / 0.95 + k * 0.5) % 1, r1 = s * 0.5 * (1 - w * 0.95), rm = r1 - s * 0.06; for (const d of OPT.fx === 'bajo' ? [0.05] : [0.075, 0.055, 0.037, 0.02]) { g.save(); g.beginPath(); g.arc(0, 0, Math.max(0, rm + s * d), 0, TAU); g.arc(0, 0, Math.max(0, rm - s * d * 1.3), 0, TAU, true); g.clip(); g.globalAlpha = (OPT.fx === 'bajo' ? 0.6 : 0.24) * v * (1 - w) * Math.min(1, w * 8); g.drawImage(J, -s / 2, -s / 2, s, s); g.restore(); } }
    g.restore();
    if (u >= 1 && dt < 0.95) glSymbol(g, x, y, 15 + (dt - 0.31) * 26, 0.9 * (1 - (dt - 0.31) / 0.64)); g.globalAlpha = 1; if (gone > 0) for (let i = 0; i < n; i++) { const a = i / n * TAU, d = R * (i % 3 ? 1 : 0.55); glShards(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 34, gone, 4, i, 0.9); } return;
  }
  // cúpula de barrotes con algo de perspectiva: cada barrote sube desde el aro del suelo y se curva hasta el aro de arriba
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  const H = 130, K = 0.34, PM = 1.4, pt = (a, ph) => [x + Math.cos(a) * R * Math.cos(ph), y + Math.sin(a) * R * Math.cos(ph) - H * Math.sin(ph) * K];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU - Math.PI / 2, bp = rkOut(clamp((dt - 0.04 - i * 0.012) / 0.18, 0, 1)); if (bp <= 0) continue;
    if (gone > 0 && glH(i, 3) < gone * 1.4) continue;
    const far = Math.sin(a) < 0 ? 0.75 : 1;   // los de detrás, un poco más apagados
    for (const [lw, col, a2] of [[7, GL_G, 0.26], [2.4, GL_L, 0.95]]) {
      g.globalAlpha = a2 * al * far * (gone > 0 ? 0.7 : 1); g.strokeStyle = `rgb(${col})`; g.lineWidth = lw; g.beginPath();
      for (let j = 0; j <= 7; j++) { const q = pt(a, PM * bp * j / 7); if (!j) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); }
      g.stroke();
    }
    if (bp < 1) { const q = pt(a, PM * bp); g.globalAlpha = al; g.drawImage(rkGlowSpr(GL_W), q[0] - 10, q[1] - 10, 20, 20); }
  }
  const rp2 = clamp((dt - 0.3) / 0.2, 0, 1);
  if (rp2 > 0) {   // aros de la cúpula, aro de arriba con el gancho y el símbolo
    for (const ph of [0.45, 0.95]) { const r = R * Math.cos(ph), cy2 = y - H * Math.sin(ph) * K; g.globalAlpha = 0.75 * al * rp2; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, cy2, r, r * 0.97, 0, 0, TAU); g.stroke(); g.globalAlpha = 0.2 * al * rp2; g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 7; g.stroke(); }
    const tr = R * Math.cos(PM), tx = x, ty = y - H * Math.sin(PM) * K;
    g.globalAlpha = 0.9 * al * rp2; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 3.5; efCirc(g, tx, ty, tr);
    g.globalAlpha = 0.3 * al * rp2; g.fillStyle = `rgb(${GL_G})`; g.fill();
    g.globalAlpha = 0.9 * al * rp2; g.lineWidth = 4; g.beginPath(); g.arc(tx, ty - tr - 9, 9, Math.PI * 0.85, Math.PI * 2.15); g.stroke();   // gancho
    g.globalAlpha = 0.5 * al * rp2; g.drawImage(rkGlowSpr(GL_G), tx - 55, ty - 55, 110, 110);
    g.globalCompositeOperation = 'source-over'; glSymbol(g, tx, ty, 15 * rkBack(rp2), al); g.globalCompositeOperation = 'lighter';
    if (dt < 0.7) { const p = (dt - 0.3) / 0.4; g.globalAlpha = (1 - p) * 0.8; g.strokeStyle = `rgb(${GL_W})`; g.lineWidth = 3; efCirc(g, tx, ty, tr + 60 * rkOut(p)); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (gone > 0) for (let i = 0; i < n; i += 2) { const q = pt(i / n * TAU - Math.PI / 2, 0.7); glShards(g, q[0], q[1], 30, gone, 4, i, 0.8); }
}

// ---------------------------------------------------------------- ulti: juramento + martillo gigante que se construye en el aire y cae
const GL_OATH = '¡Temed mi luz!';
function glHammerCast(Q, mx, my) {
  glRingFlash(Q); const rp = glRingPos(Q); rkRing(rp.x, rp.y, 6, 60, 0.4, 4, GL_L, 0); glBits(rp.x, rp.y, 12, 200);
  game.flash = Math.max(game.flash || 0, 0.08);
}
function glHammerImpact(x, y) {
  rkGlow(x, y, 260, 0.45, GL_G); rkGlow(x, y, 110, 0.25, '255,255,255');
  kjCracks(x, y, 40, 240, 14, 2.2, GL_G); glBits(x, y, 46, 360);
  for (let i = 0; i < 12; i++) kjDust(x + rand(-80, 80), y + rand(-80, 80), 30, 1, rand(-200, 200), rand(-200, 200));
  game.flash = Math.max(game.flash || 0, 0.18);
}
function glOwnerAt(x, y) { let best = null, bd = 1e18; for (const Q of players) if (Q.c.id === 'forjadora') { const d = d2(Q.x, Q.y, x, y); if (d < bd) { bd = d; best = Q; } } return best; }
function glUltZ(T) { return T < 0.45 ? rkOut(T / 0.45) : T < 0.7 ? 1 + 0.12 * Math.sin((T - 0.45) / 0.25 * Math.PI / 2) : Math.max(0, 1.12 * (1 - Math.pow((T - 0.7) / 0.2, 2))); }
function glUltGround(m, x, y) {   // en el suelo: zona marcada, símbolo y sombra del martillo
  const g = ctx;
  if (m.glHam) {
    const T = m.t, p = Math.min(1, T / 0.35), z = glUltZ(T), R = m.r;
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.12 + 0.18 * (T / 0.9); g.drawImage(rkGlowSpr(GL_G), x - R, y - R, R * 2, R * 2);
    g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2.5; g.globalAlpha = 0.95 * p; efAlcance(g, x, y, R * rkOut(p), 2); g.beginPath(); g.arc(x, y, R * rkOut(p), 0, TAU);
    g.lineWidth = 8; g.globalAlpha = 0.25; g.strokeStyle = `rgb(${GL_G})`; g.stroke();
    g.globalCompositeOperation = 'source-over';
    glSymbol(g, x, y, 60 * rkOut(p), 0.25 + 0.25 * (T / 0.9));
    const sr = 1.2 * (1 - Math.min(1, z) * 0.35);   // la sombra crece y se oscurece al bajar
    g.save(); g.translate(x + 10 * z, y + 14 * z); g.rotate(m.ha || 0); g.scale(sr, sr); glBigHammerP(g); g.globalAlpha = 0.18 + 0.3 * (1 - Math.min(1, z)); g.fillStyle = '#020617'; g.fill(); g.restore(); g.globalAlpha = 1;
  } else if (m.glHam2) {
    const T = m.t, q = Math.min(1, T / 0.6);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) { const qq = clamp((T - i * 0.12) / 0.55, 0, 1); if (qq <= 0 || qq >= 1) continue; if (efOnda(g, x, y, 40 + 300 * rkOut(qq), 0.1 + qq * 0.85, i ? '#22e07a' : '#a8ffd0', Math.min(1, (1 - qq) * 1.6), true)) continue; g.globalAlpha = (1 - qq) * 0.85; g.strokeStyle = `rgb(${i ? GL_G : GL_W})`; g.lineWidth = 10 * (1 - qq) + 2; efCirc(g, x, y, 40 + 300 * rkOut(qq)); }
    g.globalAlpha = 0.35 * (1 - T / m.life); g.drawImage(rkGlowSpr(GL_G), x - 230, y - 230, 460, 460);
    const sa = Math.pow(1 - T / m.life, 2); g.globalAlpha = 0.5 * sa; g.drawImage(rkGlowSpr(GL_G), x - 120, y - 120, 240, 240); glSymbol(g, x, y, 70 * (0.85 + 0.15 * rkOut(q)), 0.45 * sa);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}
function glUltAir(m, cx, cy) {
  const g = ctx, x = m.x - cx, y = m.y - cy, Q = glOwnerAt(m.ox, m.oy), a = m.ha || 0;
  if (m.glHam) {
    const T = m.t, z = glUltZ(T), b = clamp(T / 0.42, 0, 1), sc = 1.2 + 0.4 * z, hy = y - 95 * z, hx = x;
    if (Q && !Q.dead) { const rp = glRingPos(Q), ex = hx - Math.cos(a) * 180 * sc, ey = hy - Math.sin(a) * 180 * sc; glTether(g, rp.x - cx, rp.y - cy, ex, ey, Math.min(1, T * 6), 1.6); }
    if (Q && !Q.dead) {   // el farol de energía aparece a su lado y recarga el anillo mientras dice el juramento
      const lx = Q.x - cx - Math.cos(a) * 46 + Math.sin(a) * 26, ly = Q.y - cy - Math.sin(a) * 46 - Math.cos(a) * 26, lb = clamp(T / 0.18, 0, 1), rp = glRingPos(Q), pulse = 0.5 + 0.5 * Math.sin(T * 30);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.25 + 0.25 * pulse; g.drawImage(rkGlowSpr(GL_G), lx - 50, ly - 50, 100, 100);
      g.globalAlpha = 0.35 * (T / 0.9); g.drawImage(rkGlowSpr(GL_G), Q.x - cx - 40, Q.y - cy - 40, 80, 80);   // aura de ella
      for (let i = 0; i < 6; i++) { const f = (T * 2.5 + i / 6) % 1, u = 1 - f, sw = Math.sin(f * Math.PI) * 14 * (i % 2 ? 1 : -1), px = lx * u + (rp.x - cx) * f, py = ly * u + (rp.y - cy) * f, nx = -(rp.y - cy - ly), ny = rp.x - cx - lx, nl = Math.hypot(nx, ny) || 1; g.globalAlpha = 0.9 * lb; g.fillStyle = `rgb(${f < 0.5 ? GL_W : GL_L})`; g.fillRect(px + nx / nl * sw - 2.5, py + ny / nl * sw - 2.5, 5, 5); }
      g.globalCompositeOperation = 'source-over';
      glTether(g, lx, ly, rp.x - cx, rp.y - cy, lb * (0.6 + 0.4 * pulse), 0.9);
      glShape(g, lx, ly, 0, 1.3 * rkBack(lb), glLanternP, { R: 22, L: 160, b: lb, lines: glLanternL, h: 10, t: T * 2 });
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = lb * (0.7 + 0.3 * pulse); g.drawImage(rkGlowSpr(GL_W), lx - 9, ly - 9, 18, 18); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    if (b < 1) {   // plano de la construcción
      g.save(); g.translate(hx, hy); g.rotate(a); g.scale(sc, sc); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * (1 - b); g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 1 / sc; g.setLineDash([6 / sc, 5 / sc]);
      g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(-200, i * 40); g.lineTo(70, i * 40); } for (let i = -4; i <= 1; i++) { g.moveTo(i * 45 + 20, -100); g.lineTo(i * 45 + 20, 100); } g.stroke(); g.setLineDash([]); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    if (T > 0.7) {   // rayas de caída hacia el suelo
      const p = (T - 0.7) / 0.2; g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const aa = i / 12 * TAU + 0.2, r1 = 170 + 50 * glH(i, 2), r0 = r1 + 60 + 40 * p; g.globalAlpha = 0.55 * p; efPua(g, x + Math.cos(aa) * r0, y + Math.sin(aa) * r0, x + Math.cos(aa) * r1, y + Math.sin(aa) * r1); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    glShape(g, hx, hy, a, sc, glBigHammerP, { R: 110, L: 1300, nucleo: 1, b, lines: glBigHammerL, h: 0, t: T * 1.5 });
    if (b > 0.6) { g.save(); g.translate(hx, hy); g.rotate(a + Math.PI / 2); g.globalCompositeOperation = 'lighter'; glSymbol(g, 0, 0, 30 * sc, 0.9 * clamp((b - 0.6) / 0.4, 0, 1)); g.restore(); g.globalCompositeOperation = 'source-over'; }
  } else if (m.glHam2) {
    if (m.t < 0.4) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.2 * (1 - m.t / 0.4); g.fillStyle = `rgb(${GL_G})`; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (Q && !Q.dead && m.t < 0.6) { const lx = Q.x - cx - Math.cos(a) * 46 + Math.sin(a) * 26, ly = Q.y - cy - Math.sin(a) * 46 - Math.cos(a) * 26; glShards(g, lx, ly, 16, m.t / 0.6, 12, 21, 0.9); }
    const T = m.t, sq = 1.2 + 0.09 * Math.exp(-T * 14), gone = clamp((T - 0.32) / 0.12, 0, 1);
    if (gone < 1) {
      glShape(g, x, y, a, sq, glBigHammerP, { R: 110, L: 1300, nucleo: 1, al: (1 - gone) * (T > 0.22 ? (Math.floor(T * 36) % 2 ? 0.55 : 1) : 1), lines: glBigHammerL, h: 0, t: T * 1.5 });
      g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.globalCompositeOperation = 'lighter'; glSymbol(g, 0, 0, 36, 0.9 * (1 - gone)); g.restore(); g.globalCompositeOperation = 'source-over';
    }
    const p = clamp((T - 0.34) / 0.75, 0, 1);
    if (p > 0) { glShards(g, x, y, 95, p, 34, 11, 2.4); glShards(g, x - Math.cos(a) * 130, y - Math.sin(a) * 130, 34, p, 12, 5, 1.3); }
  }
}
function glOathDraw(m, cx, cy) {   // el final del juramento, en el lado contrario al golpe para que la explosión no lo tape
  const Q = glOwnerAt(m.ox, m.oy); if (!Q) return;
  const g = ctx, T = m.glHam ? m.t : 0.9 + m.t, x = clamp(Q.x - cx - clamp((m.x - Q.x) * 0.6, -70, 70), 110, VW - 110), y = Q.y - cy + (m.y > Q.y ? -1 : 1) * (Q.r + 50), fade = m.glHam2 ? clamp(1 - (m.t - 0.55) / 0.35, 0, 1) : 1, p = clamp(T / 0.28, 0, 1);
  if (fade <= 0) return;
  const s = GL_OATH.slice(0, Math.ceil(GL_OATH.length * p)); g.save(); g.globalAlpha = 0.75 * fade * p; g.drawImage(cdSoft('2,26,14'), x - 130, y - 28, 260, 56);   // velo oscuro: se lee también en la nieve
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 900 ${Math.round(21 * rkBack(p))}px Inter, Segoe UI, sans-serif`; g.lineJoin = 'round'; g.globalAlpha = fade; g.lineWidth = 5; g.strokeStyle = 'rgba(2,20,10,.92)'; g.strokeText(s, x, y); g.fillStyle = '#d9ffe9'; g.fillText(s, x, y);
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- mantener para abrir el menú de objetos
function glHoldFx(Q, x, y) {
  const f = Math.min(1, Q.forgeHold.t / 0.6), g = ctx, R = Q.r + 15;
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.35 * f; g.drawImage(rkGlowSpr(GL_G), x - R * 1.6, y - R * 1.6, R * 3.2, R * 3.2);
  g.globalAlpha = 0.5; g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 7; g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.stroke();
  g.globalAlpha = 1; g.strokeStyle = `rgb(${GL_W})`; g.lineWidth = 2.2; g.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + game.t * 3, r = R + 10 - f * 10; g.globalAlpha = f; g.fillStyle = `rgb(${GL_L})`; g.fillRect(x + Math.cos(a) * r - 1.5, y + Math.sin(a) * r - 1.5, 3, 3); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- iconos de las cartas del menú de objetos
function glForgeIcon(i) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 64; c.className = 'gl-icon';
  withCtx(c.getContext('2d'), () => {
    const g = ctx, X = 48, Y = 32;
    const sh = (path, a, s, o) => glShape(g, X, Y, a, s, path, Object.assign({ h: 4, t: 0.35 }, o));
    if (i === 0) sh(GLP.saw, 0, 0.55, { R: 46, lines: GLP.sawL });
    else if (i === 1) for (let k = 0; k < 3; k++) glShape(g, 30 + k * 16, 18 + k * 14, -0.5, 1.15, GLP.missile, { R: 13, lines: GLP.missileL, h: 3, t: 0.3 });
    else if (i === 2) { glShape(g, X, Y + 4, 0.3, 1.1, GLP.tripod, { R: 22, lines: GLP.tripodL, h: 3, t: 0.3 }); glShape(g, X, Y + 4, -0.3, 1.15, GLP.head, { R: 18, lines: GLP.headL, h: 4, t: 0.3 }); }
    else if (i === 3) glShape(g, 20, 50, -0.62, 0.85, glHammerP(60), { R: 26, lines: glHammerL(60), h: 4, t: 0.35 });
    else if (i === 4) for (let k = 0; k < 4; k++) glShape(g, 18 + k * 20, Y, 0, 1, g2 => { g2.beginPath(); glRR(g2, -9, -6, 18, 12, 2.5); }, { R: 14, h: 4, t: 0.3 + k * 0.1 });
    else if (i === 5) glBubbleDraw({ x: X, y: Y, r: 26, t: 2, life: 9, hp: 1, maxHp: 1, seed: 1 }, 0, 0);
    else if (i === 6) sh(GLP.cross, 0, 1.2, { R: 18, lines: GLP.crossL });
    else if (i === 7) { sh(GLP.wheels, 0, 1, { R: 26 }); sh(GLP.car, 0, 1, { R: 34, lines: GLP.carL }); }
    else if (i === 8) glShape(g, 14, 50, -0.5, 1, glSwordP(80), { R: 30, lines: glSwordL(80), h: 4, t: 0.3 });
    else if (i === 9) sh(GLP.glove, 0, 1.4, { R: 18, lines: GLP.gloveL });
    else if (i === 10) sh(GLP.cannon, -0.2, 1.1, { R: 30, lines: GLP.cannonL });
    else if (i === 11) { g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 9; j++) { const px = 12 + j * 9, py = 32 + Math.sin(j * 0.8) * 8; g.strokeStyle = `rgb(${j % 2 ? GL_L : GL_W})`; g.lineWidth = 2.2; g.beginPath(); if (j % 2) { g.moveTo(px - 4.5, py); g.lineTo(px + 4.5, py); } else g.ellipse(px, py, 5.5, 3.2, 0, 0, TAU); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
    else if (i === 12) sh(GLP.magnet, Math.PI, 1.3, { R: 24, lines: GLP.magnetL });
  }); return c;
}

// ---------------------------------------------------------------- capas
function drawGlGround(cx, cy) {
  glCam.x = cx; glCam.y = cy;
  const g = ctx;
  for (const o of RFX) if (o.k === 'glstamp') { const f = o.t / o.life; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; glSymbol(g, o.x - cx, o.y - cy, (o.r || 90) * (0.8 + 0.2 * rkOut(Math.min(1, f * 5))), 0.6 * (1 - f)); g.globalCompositeOperation = 'source-over'; }
  for (const Q of players) if (!Q.dead && Q.c.id === 'forjadora' && Q.glCage) glCageFx(Q, cx, cy, false);
  for (const m of markers) if (m.glHam || m.glHam2) glUltGround(m, m.x - cx, m.y - cy);
}
function drawGlAir(cx, cy) {
  const g = ctx; glCam.x = cx; glCam.y = cy;
  for (const Q of players) {
    if (Q.c.id !== 'forjadora') continue;
    if (!Q.dead && Q.glCage) glCageFx(Q, cx, cy, true);
    // cuando una construcción desaparece, se rompe en esquirlas
    if (Q.saw) Q._glSaw = { x: Q.saw.x, y: Q.saw.y }; else if (Q._glSaw) { glShatter(Q._glSaw.x, Q._glSaw.y, 40, 22); Q._glSaw = null; }
    if (Q.turret) Q._glTur = { x: Q.turret.x, y: Q.turret.y }; else if (Q._glTur) { glShatter(Q._glTur.x, Q._glTur.y, 22, 14); Q._glTur = null; }
    if (Q.boost > 0) Q._glCar = true; else if (Q._glCar) { glShatter(Q.x, Q.y, 34, 22); Q._glCar = false; }
  }
  for (const m of markers) if (m.glHam || m.glHam2) { glUltAir(m, cx, cy); glOathDraw(m, cx, cy); }
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'glbit') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = `rgb(${f < 0.4 ? GL_L : GL_G})`; g.fillRect(o.x - cx - o.s / 2, o.y - cy - o.s / 2, o.s, o.s); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'glshard') { const s = o.s * (1 - f * 0.5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.95; g.fillStyle = `rgb(${f < 0.3 ? GL_W : GL_L})`; g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.rot); g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -s * 0.55); g.lineTo(s, 0); g.lineTo(0, s * 0.55); g.closePath(); g.fill(); g.restore(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'glsym') { g.globalCompositeOperation = 'lighter'; glSymbol(g, o.x - cx, o.y - cy - f * 10, 9 * rkBack(Math.min(1, f * 4)), 1 - Math.max(0, (f - 0.6) / 0.4)); g.globalCompositeOperation = 'source-over'; }
  }
  g.globalAlpha = 1;
}
