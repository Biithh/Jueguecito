'use strict';
// =============================================================== Forjadora (Linterna Verde): construcciones de luz verde
// Estética: todo lo que crea el anillo es luz verde sólida: primero se dibuja el contorno (como un plano), luego se
// rellena y brilla; al romperse se deshace en cuadraditos de luz. El símbolo del farol aparece en los momentos clave.
// Solo visual (motor RFX y marcas KFX).

const GL_G = '74,222,128', GL_L = '187,247,208';
function glSymbol(g, x, y, r, al) {   // símbolo del farol: círculo con barras arriba y abajo
  g.save(); g.translate(x, y); g.globalAlpha = al; g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = r * 0.22;
  g.beginPath(); g.arc(0, 0, r * 0.55, 0, TAU); g.stroke();
  g.fillStyle = `rgb(${GL_G})`; g.fillRect(-r, -r * 0.95, r * 2, r * 0.22); g.fillRect(-r, r * 0.73, r * 2, r * 0.22);
  g.restore(); g.globalAlpha = 1;
}
function glBits(x, y, n, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (sp || 160) * rand(0.4, 1.1); rfx({ k: 'glbit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.15, life: rand(0.35, 0.7), s: rand(2, 4.5) }); } }
function glRingFlash(Q) { const a = Q.angle, hx = Q.x + Math.cos(a) * (Q.r + 4), hy = Q.y + Math.sin(a) * (Q.r + 4); rkGlow(hx, hy, 40, 0.2, GL_G); rkGlow(hx, hy, 14, 0.12, '255,255,255'); }

// ---------------------------------------------------------------- puños de luz
function drawGlFist(b, x, y) {
  const g = ctx, a = Math.atan2(b.vy, b.vx), s = (b.r || 8) / 8;
  if (!b._gl) { b._gl = true; glRingFlash(P); }
  g.globalCompositeOperation = 'lighter';
  for (let i = 3; i >= 1; i--) { g.globalAlpha = 0.12 * (4 - i); g.drawImage(rkGlowSpr(GL_G), x - Math.cos(a) * i * 9 - 14 * s, y - Math.sin(a) * i * 9 - 14 * s, 28 * s, 28 * s); }
  g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(GL_G), x - 22 * s, y - 22 * s, 44 * s, 44 * s); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);   // puño de luz: relleno translúcido, contorno brillante y nudillos
  g.fillStyle = 'rgba(74,222,128,.45)'; g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 1.8;
  g.beginPath(); if (g.roundRect) g.roundRect(-7, -8, 15, 16, 5); else g.rect(-7, -8, 15, 16); g.fill(); g.stroke();
  g.beginPath(); for (let i = -1.5; i <= 1.5; i++) { g.moveTo(8, i * 4); g.lineTo(4, i * 4); } g.stroke();
  g.beginPath(); g.ellipse(-2, -9, 4, 2.4, -0.3, 0, TAU); g.fill(); g.stroke();
  g.fillRect(-14, -4, 7, 8); g.restore();
}
function glFistHit(b, e) { rkGlow(e.x, e.y, 44, 0.16, GL_G); glBits(b.x, b.y, 6, 180); rkRing(e.x, e.y, e.r * 0.5, e.r + 20, 0.25, 3, GL_L, 0); }

// ---------------------------------------------------------------- crear un objeto: plano que se dibuja y se rellena
function glConstructFx(Q) {
  const a = Q.angle, tx = Q.x + Math.cos(a) * 60, ty = Q.y + Math.sin(a) * 60;
  glRingFlash(Q); rfx({ k: 'glbeam', x: Q.x + Math.cos(a) * (Q.r + 4), y: Q.y + Math.sin(a) * (Q.r + 4), tx, ty, life: 0.35 });
  rfx({ k: 'glplan', x: tx, y: ty, life: 0.55, a }); glBits(tx, ty, 10, 140); rfx({ k: 'glsym', x: Q.x, y: Q.y - Q.r - 22, life: 0.7 });
}

// ---------------------------------------------------------------- jaula de energía (C)
function glCageFx(Q, cx, cy) {
  const c = Q.glCage, dt = game.t - c.t; if (!(dt >= 0 && dt < 2.3)) return;
  const g = ctx, x = c.x - cx, y = c.y - cy, R = 200, n = 22, build = Math.min(1, dt / 0.3), end = dt > 2 ? 1 - (dt - 2) / 0.3 : 1;
  if (!c.done && dt > 2) { c.done = true; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; glBits(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, 4, 120); } }
  if (!c.start) { c.start = true; rkRing(c.x, c.y, 20, R, 0.35, 6, GL_G, 0); glSymbol(g, x, y, 30, 0); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.2 * end; g.drawImage(rkGlowSpr(GL_G), x - R, y - R, R * 2, R * 2);
  g.strokeStyle = `rgb(${GL_G})`; g.lineWidth = 3;
  g.globalAlpha = 0.85 * end; g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * build); g.stroke(); g.beginPath(); g.arc(x, y, R - 12, -Math.PI / 2, -Math.PI / 2 + TAU * build); g.stroke();
  for (let i = 0; i < n * build; i++) { const a = i / n * TAU - Math.PI / 2; g.fillStyle = `rgb(${GL_L})`; g.beginPath(); g.arc(x + Math.cos(a) * (R - 6), y + Math.sin(a) * (R - 6), 4, 0, TAU); g.fill(); }   // barrotes vistos desde arriba
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (dt < 0.7) glSymbol(g, x, y, 34, 0.7 * (1 - dt / 0.7));
}

// ---------------------------------------------------------------- martillo gigante (ulti): rayo del anillo al punto y golpe con el símbolo
function glHammerCast(Q, mx, my) { rfx({ k: 'glbeam', x: Q.x, y: Q.y, tx: mx, ty: my, life: 0.9, thick: true }); glRingFlash(Q); rfx({ k: 'glsym', x: Q.x, y: Q.y - Q.r - 26, life: 1 }); }
function glHammerImpact(x, y) {
  rkGlow(x, y, 240, 0.4, GL_G); rkGlow(x, y, 100, 0.25, '255,255,255'); rkRing(x, y, 20, 300, 0.6, 12, GL_G, 6); rkRing(x, y, 10, 200, 0.4, 5, GL_L, 0);
  kjCracks(x, y, 40, 220, 12, 2, GL_G); glBits(x, y, 40, 320); rfx({ k: 'glstamp', x, y, life: 1.6 });
  for (let i = 0; i < 10; i++) kjDust(x + rand(-60, 60), y + rand(-60, 60), 28, 0.9, rand(-160, 160), rand(-160, 160));
}

// ---------------------------------------------------------------- capas
function drawGlGround(cx, cy) {
  const g = ctx;
  for (const o of RFX) if (o.k === 'glstamp') { const f = o.t / o.life; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; glSymbol(g, o.x - cx, o.y - cy, 90 * (0.8 + 0.2 * rkOut(Math.min(1, f * 5))), 0.6 * (1 - f)); g.globalCompositeOperation = 'source-over'; }
  for (const Q of players) if (!Q.dead && Q.c.id === 'forjadora' && Q.glCage) glCageFx(Q, cx, cy);
}
function drawGlAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'glbit') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = `rgb(${f < 0.4 ? GL_L : GL_G})`; g.fillRect(o.x - cx - o.s / 2, o.y - cy - o.s / 2, o.s, o.s); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'glbeam') { const p = Math.min(1, f * 3), ex = o.x + (o.tx - o.x) * p, ey = o.y + (o.ty - o.y) * p; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, c, al] of [[o.thick ? 16 : 8, GL_G, 0.3], [o.thick ? 5 : 2.5, GL_L, 0.9]]) { g.globalAlpha = al * (1 - Math.max(0, (f - 0.6) / 0.4)); g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.moveTo(o.x - cx, o.y - cy); g.lineTo(ex - cx, ey - cy); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'glplan') {   // «plano» de la construcción: cuadrícula que se dibuja y se llena de luz
      const x = o.x - cx, y = o.y - cy, s = 30, draw = Math.min(1, f * 2.5), fill = Math.max(0, (f - 0.35) / 0.65);
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = 1 - Math.max(0, (f - 0.7) / 0.3); g.strokeStyle = `rgb(${GL_L})`; g.lineWidth = 1.2; g.setLineDash([4, 3]);
      g.strokeRect(-s, -s, s * 2 * draw, s * 2); g.beginPath(); for (let i = 1; i < 4; i++) { g.moveTo(-s + i * s / 2, -s); g.lineTo(-s + i * s / 2, -s + s * 2 * draw); g.moveTo(-s, -s + i * s / 2); g.lineTo(-s + s * 2 * draw, -s + i * s / 2); } g.stroke(); g.setLineDash([]);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * fill * (1 - f); g.fillStyle = `rgb(${GL_G})`; g.fillRect(-s, -s, s * 2, s * 2); g.restore(); g.globalCompositeOperation = 'source-over';
    } else if (o.k === 'glsym') { g.globalCompositeOperation = 'lighter'; glSymbol(g, o.x - cx, o.y - cy - f * 10, 9 * rkBack(Math.min(1, f * 4)), 1 - Math.max(0, (f - 0.6) / 0.4)); g.globalCompositeOperation = 'source-over'; }
  }
  g.globalAlpha = 1;
}
