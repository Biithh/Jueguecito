'use strict';
// =============================================================== Espina (Hornet, Silksong): aguja, trampa de seda, hilo de seda y lluvia de agujas
// Estética: capa roja y seda blanca. Hilos tensos que brillan, telarañas, agujas clavadas en el suelo y capullos de
// seda. Solo visual (motor RFX y marcas KFX).

const ES_RED = '239,68,68', ES_SILK = '248,250,252';
function esNeedle(g, s) { g.fillStyle = '#e2e8f0'; g.strokeStyle = '#334155'; g.lineWidth = 1; g.beginPath(); g.moveTo(14 * s, 0); g.lineTo(-6 * s, -2.2 * s); g.lineTo(-10 * s, 0); g.lineTo(-6 * s, 2.2 * s); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = `rgba(${ES_RED},.9)`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-10 * s, 0); g.lineTo(-18 * s, 1.5 * s); g.stroke(); }
function esFibers(x, y, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rand(60, 160); rfx({ k: 'esfiber', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.4, 0.7), a: Math.random() * TAU, L: rand(6, 12) }); } }

// ---------------------------------------------------------------- 1) AGUJA: impacto
function esHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkGlow(e.x, e.y, 34, 0.14, ES_SILK); rkSparks(e.x, e.y, 3, 260, ES_RED, a, 0.6); esFibers(e.x, e.y, 4); }

// ---------------------------------------------------------------- 2) TRAMPA: telaraña de seda con agujas clavadas (zona 'spikes')
function drawSilkTrap(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, R = z.r, t = z.t, endT = z.life - t, seed = z.seed || (z.seed = Math.random() * 9);
  if (!z._es) { z._es = true; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, d = R * (0.4 + 0.5 * srnd(seed, i)); rfx({ k: 'esdrop', x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 180 + i * 18, vz: -900, g: 0, life: 0.35, a: Math.PI / 2 + rand(-0.3, 0.3) }); } rkRing(z.x, z.y, 10, R, 0.4, 5, ES_SILK, 0); }
  if (endT < 0.4 && !z._esEnd) { z._esEnd = true; esFibers(z.x, z.y, 14); rkRing(z.x, z.y, R * 0.5, R * 1.1, 0.35, 3, ES_SILK, 0); }
  const weave = rkOut(Math.min(1, t / 0.5)), fade = Math.min(1, endT / 0.4), N = 9;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 * fade; g.drawImage(rkGlowSpr(ES_SILK), x - R, y - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const seda = artGet('fx-seda'); if (seda) {   // tela modelada: se teje de dentro afuera, tiembla cuando alguien cae y la luz la recorre
    const D = R * 2.12, W = Math.max(0.02, weave), q = 1 + (enemies.some(e => !e.dead && (e.x - z.x) ** 2 + (e.y - z.y) ** 2 < R * R) ? Math.sin(t * 34) * 0.006 : 0); g.save(); g.translate(x, y); g.rotate(seed); g.scale(q, q);
    g.beginPath(); g.arc(0, 0, D * 0.53 * W, 0, TAU); g.clip(); g.globalAlpha = 0.4 * fade; g.drawImage(efHoja('fx-seda', '#0a1424', 512, 512), -D / 2 + 3, -D / 2 + 5, D, D); g.globalAlpha = fade; g.drawImage(seda, -D / 2, -D / 2, D, D); g.restore();
    g.globalAlpha = 1; } else {
  g.strokeStyle = 'rgba(15,23,42,.55)'; g.lineWidth = 3.2; for (let i = 0; i < N; i++) { const a = i / N * TAU + 0.2; g.beginPath(); g.moveTo(x + 1.5, y + 2); g.lineTo(x + 1.5 + Math.cos(a) * R * weave, y + 2 + Math.sin(a) * R * weave); g.stroke(); }   // sombra de los hilos
  g.strokeStyle = `rgba(${ES_SILK},${0.95 * fade})`; g.lineWidth = 1.7;
  for (let i = 0; i < N; i++) { const a = i / N * TAU + 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R * weave, y + Math.sin(a) * R * weave); g.stroke(); }   // radios
  for (let r = 0.25; r <= 1.0; r += 0.18) { if (r > weave) break; g.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * TAU + 0.2, rr = R * r * (0.92 + 0.08 * Math.sin(i * 3 + t * 2)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.stroke(); }   // espiral
  g.globalCompositeOperation = 'lighter'; const sh = (t * 0.8) % 1; g.globalAlpha = 0.6 * fade; g.strokeStyle = `rgb(${ES_SILK})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * sh * weave, 0, TAU); g.stroke(); g.globalCompositeOperation = 'source-over';   // brillo que recorre la tela
  }
  for (let i = 0; i < N; i++) { if (t < 0.35) break; const a = i / N * TAU + 0.2, d = R * (0.4 + 0.5 * srnd(seed, i)), nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; g.globalAlpha = 0.35 * fade; g.fillStyle = '#000'; g.beginPath(); g.ellipse(nx + 2, ny + 3, 4, 1.5, 0, 0, TAU); g.fill(); g.globalAlpha = fade; g.save(); g.translate(nx, ny); g.rotate(-Math.PI / 2 + (srnd(seed, i + 9) - 0.5) * 0.6); esNeedle(g, 1.2); g.restore(); }   // agujas clavadas
  for (const e of enemies) { if (e.dead || (e.x - z.x) ** 2 + (e.y - z.y) ** 2 > R * R) continue; const ex = e.x - cx, ey = e.y - cy; g.globalAlpha = 0.8 * fade; g.strokeStyle = `rgb(${ES_SILK})`; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(ex, ey, e.r + 2, e.r * 0.45, k * 1.05 + t, 0, TAU); g.stroke(); } }   // enredados
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 3) HILO DE SEDA: hilos a los mobs y capullos
function esPullFx(Q, cx, cy) {
  const p = Q.esPull, dt = game.t - p.t; if (!(dt >= 0 && dt < 1.2)) return;
  const st = Q._es || (Q._es = {}), g = ctx;
  if (st.pull !== p.t) { st.pull = p.t; st.list = enemies.filter(e => !e.dead && (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < 300 * 300).slice(0, 14); rkRing(Q.x, Q.y, 10, 80, 0.3, 4, ES_SILK, 0); rkGlow(Q.x, Q.y, 60, 0.2, ES_RED); }
  const k = dt < 0.15 ? dt / 0.15 : 1 - Math.max(0, (dt - 0.9) / 0.3);
  for (const e of st.list) {
    if (e.dead) continue; const x0 = Q.x - cx, y0 = Q.y - cy, x1 = e.x - cx, y1 = e.y - cy, tx = x0 + (x1 - x0) * Math.min(1, dt / 0.12);
    if (dt < 0.5) { g.globalAlpha = k; g.strokeStyle = `rgb(${ES_SILK})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(tx, y0 + (y1 - y0) * Math.min(1, dt / 0.12)); g.stroke(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * k; g.lineWidth = 4; g.stroke(); g.globalCompositeOperation = 'source-over'; }
    if (dt > 0.12) { const c = Math.min(1, (dt - 0.12) / 0.2); g.globalAlpha = 0.9 * k; g.strokeStyle = '#f1f5f9'; g.lineWidth = 1.5; for (let i = 0; i < Math.ceil(c * 5); i++) { g.beginPath(); g.ellipse(x1, y1, e.r + 3, e.r * 0.5, i * 0.63 + 0.3, 0, TAU); g.stroke(); } }   // capullo
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 4) LLUVIA DE AGUJAS
function esNeedleDrop(x, y) {
  rfx({ k: 'esdrop', x, y, z: 160, vz: -1800, g: 0, life: 0.09, a: Math.PI / 2 + rand(-0.25, 0.25), hit: true });
  later(0.09, () => { rkGlow(x, y, 26, 0.12, ES_SILK); rkRing(x, y, 4, 26, 0.2, 2.5, ES_SILK, 0); kjDust(x, y, 10, 0.4); kfx({ k: 'esstuck', x, y, a: Math.PI / 2 + rand(-0.4, 0.4), life: 1.6 }); });
}
function esStormFx(Q, cx, cy) {   // remolino de seda alrededor de ella mientras dura la lluvia
  const dt = game.t - Q.esRain; if (!(dt >= 0 && dt < 3)) return;
  const g = ctx, x = Q.x - cx, y = Q.y - cy, k = Math.min(1, dt / 0.3, (3 - dt) / 0.4);
  g.strokeStyle = `rgba(${ES_SILK},.85)`; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const a = game.t * 9 + i * TAU / 5, r = 24 + i * 5; g.globalAlpha = 0.7 * k; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r, a, a + 1.6); g.stroke(); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * k; g.drawImage(rkGlowSpr(ES_RED), x - 40, y - 40, 80, 80); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawEspinaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'esstuck') { const f = o.t / o.life; g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); esNeedle(g, 0.9); g.restore(); }
  g.globalAlpha = 1;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'espina') continue; if (Q.esPull) esPullFx(Q, cx, cy); if (Q.esRain !== undefined) esStormFx(Q, cx, cy); }
}
function drawEspinaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'esdrop') { const z = o.z; g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(o.x - cx, o.y - cy, 4, 1.6, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.save(); g.translate(o.x - cx, o.y - cy - z); g.rotate(o.a); esNeedle(g, 1.1); g.restore(); g.strokeStyle = 'rgba(248,250,252,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x - cx, o.y - cy - z); g.lineTo(o.x - cx, o.y - cy - z - 40); g.stroke(); }
    else if (o.k === 'esfiber') { g.globalAlpha = 1 - f; g.strokeStyle = f < 0.5 ? `rgb(${ES_SILK})` : `rgb(${ES_RED})`; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x - cx, o.y - cy); g.lineTo(o.x - cx + Math.cos(o.a + o.t * 6) * o.L, o.y - cy + Math.sin(o.a + o.t * 6) * o.L); g.stroke(); }
  }
  g.globalAlpha = 1;
}
