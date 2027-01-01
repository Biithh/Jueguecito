'use strict';
// =============================================================== IA nuevas (Grok, Gemini, Copilot, Perplexity, Meta AI): registro común
// Cada IA vive en su módulo (97-grok … 101-metaai) y se apunta aquí. Así el núcleo solo tiene un gancho por sistema:
//  · AIX[id]  → { ab(), ult(), sec(), abEvo(), tick(dt), bar() → [fracción, color, texto], ground(Q,cx,cy), air(Q,cx,cy,dt) }
//  · AIB[estilo de bala] → { draw(b, x, y, a), hit(b, e) }
//  · AIK[prefijo RFX/KFX de 2 letras] → { air(o, f, x, y, g), ground(o, f, x, y, g) }
// Solo hay un recorrido de RFX y otro de KFX para las cinco.
const AIX = {}, AIB = {}, AIK = {};
function aiKey(k) { return k.charCodeAt(0) * 256 + k.charCodeAt(1); }
function aiReg(pre, o) { AIK[aiKey(pre)] = o; }
function aiTick(dt) { const a = AIX[P.c.id]; if (a && a.tick) a.tick(dt); }
function drawAiGround(cx, cy) {
  const g = ctx, t3 = T3.on && !T3.no; gpSuelo(cx, cy);
  for (const o of KFX) { if (t3 && o._f3 === T3.f) continue; const h = AIK[aiKey(o.k)]; if (h && h.ground) { h.ground(o, o.t / o.life, o.x - cx, o.y - cy, g); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
  if (t3) t3FxPinta(0, cx, cy);
  for (const Q of players) { if (Q.dead || !Q.c) continue; const a = AIX[Q.c.id]; if (a && a.ground) a.ground(Q, cx, cy); }
  for (const Q of players) if (Q.moon > 0 && !Q.dead) efPlenilunio(g, Q.x - cx, Q.y - cy, 12 - Q.moon, Q.moon);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function drawAiAir(cx, cy) {
  const g = ctx, dt = Math.min(0.05, Math.max(0, game.t - (drawAiAir.t || game.t))); drawAiAir.t = game.t;
  if (T3.on && !T3.no) t3FxPinta(1, cx, cy);
  for (const o of RFX) { if (o.t < 0 || (o._f3 && o._f3 === T3.f)) continue; const h = AIK[aiKey(o.k)]; if (h && h.air) { h.air(o, o.t / o.life, o.x - cx, o.y - cy, g); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
  for (const z of zones) if (z.type === 'anvil' && z.t > 0) efYunque(g, z, z.x - cx, z.y - cy);
  for (const Q of players) { if (Q.dead || !Q.c) continue; const a = AIX[Q.c.id]; if (a && a.air) a.air(Q, cx, cy, dt); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
}
// enemigos vivos más cercanos a un punto (para rayos, saltos y marcas)
function aiNearest(x, y, n, R, skip) {
  return enemies.filter(e => !e.dead && !(skip && skip.has(e)) && d2(e.x, e.y, x, y) < R * R).sort((a, b) => d2(a.x, a.y, x, y) - d2(b.x, b.y, x, y)).slice(0, n);
}
// rectángulo redondeado (sin depender del orden de carga de 51-duo)
function aiRR(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
