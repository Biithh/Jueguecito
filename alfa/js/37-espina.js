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
  g.globalCompositeOperation = 'lighter'; const sh = (t * 0.8) % 1; g.globalAlpha = 0.6 * fade; g.strokeStyle = `rgb(${ES_SILK})`; g.lineWidth = 2; efCirc(g, x, y, R * sh * weave); g.globalCompositeOperation = 'source-over';   // brillo que recorre la tela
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
  if (!st.ori || st.oriT !== p.t) { st.oriT = p.t; st.ori = st.list.map(e => [Math.atan2(e.y - Q.y, e.x - Q.x), Math.min(280, Math.hypot(e.x - Q.x, e.y - Q.y) * 4)]); }
  const x0 = Q.x - cx, y0 = Q.y - cy, n = clamp(dt / 0.14, 0, 1), sol = clamp((dt - 0.16) / 0.3, 0, 1), al = 1 - clamp((dt - 0.85) / 0.35, 0, 1), low = OPT.fx === 'bajo'; g.save(); g.lineCap = 'round';
  { const N = low ? 9 : 13, R = 118 * easeOut(clamp((dt - 0.05) / 0.25, 0, 1)); if (R > 4) { g.globalAlpha = 0.34 * al; g.drawImage(cdSoft('70,14,30'), x0 - R * 1.2, y0 - R * 1.2, R * 2.4, R * 2.4); g.strokeStyle = `rgb(${ES_SILK})`; g.lineWidth = 1.5; g.globalAlpha = 0.85 * al;   // la red que queda tejida bajo sus pies, con los hilos combados entre radios
    const q = (i, r) => { const a = i / N * TAU + 0.21 + 0.1 * (srnd(i, 4341) - 0.5); return [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r]; }; g.beginPath(); for (let i = 0; i < N; i++) { const a = q(i, R * (0.9 + 0.2 * srnd(i, 4342))); g.moveTo(x0, y0); g.lineTo(a[0], a[1]); } for (let r = 1; r <= (low ? 3 : 5); r++) for (let i = 0; i < N; i++) { const d = R * r / (low ? 3.3 : 5.4), a = q(i, d), b = q(i + 1, d), m = q(i + 0.5, d * 0.86); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); } g.stroke(); } }
  for (const [a, D] of p.hilo ? [] : st.ori) {   // los hilos salen tensos hasta donde estaba cada uno; al tirar se sueltan y ondean de vuelta
    const L = D * n * (1 - easeOut(sol) * 0.72), w = 16 * Math.sin(Math.PI * sol), c = Math.cos(a), s = Math.sin(a); if (sol >= 1) continue; g.globalAlpha = 1 - sol * sol;
    for (const [lw, col] of low ? [[2.2, `rgb(${ES_SILK})`]] : [[6, 'rgba(230,70,100,.28)'], [2.4, `rgb(${ES_SILK})`]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= 10; i++) { const u = i / 10, o = Math.sin(u * 9 - dt * 30) * w * u; g.lineTo(x0 + c * L * u - s * o, y0 + s * L * u + c * o); } g.stroke(); }
    if (n < 1 || sol < 0.5) { g.save(); g.translate(x0 + c * L, y0 + s * L); g.rotate(a); esNeedle(g, 1.1); g.restore(); }
  }
  g.restore();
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
function esCapullos(Q, cx, cy) {   // capullos: van por encima de los atados, con vueltas de seda que se cruzan, volumen y brillo; al final revientan en hebras
  const p = Q.esPull, st = Q._es, dt = p ? game.t - p.t : -1; if (!st || !st.list || st.pull !== p.t || dt < 0.12 || dt > 1.2) return; const g = ctx, c = clamp((dt - 0.12) / 0.24, 0, 1), f = clamp((dt - 0.84) / 0.36, 0, 1), low = OPT.fx === 'bajo'; g.save(); g.lineCap = 'round';
  for (const [j, e] of st.list.entries()) { if (e.dead) continue; const x = e.x - cx, y = e.y - cy, R = e.r * 1.28 + 3, a0 = srnd(j, 4351) * TAU;
    if (f < 1) { g.globalAlpha = 0.5 * c * (1 - f); const q = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.65, 'rgba(226,232,244,.75)'); q.addColorStop(1, 'rgba(150,120,150,.5)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, R, R * 0.9, a0, 0, TAU); g.fill(); }
    const N = low ? 4 : 7; for (let i = 0; i < N * c; i++) { const b = a0 + i * 2.4, h = R * (0.15 + 0.62 * srnd(i + j * 9, 4352)) * (i % 2 ? 1 : -1), s = 1 + f * (0.9 + 0.6 * srnd(i, 4353)); g.globalAlpha = 1 - f; for (const [lw, col, d] of [[3.2, 'rgba(96,40,70,.55)', 1.2], [1.9, '#fbfcff', 0]]) { g.strokeStyle = col; g.lineWidth = lw; g.save(); g.translate(x, y + d); g.rotate(b); g.beginPath(); g.moveTo(-R * s, h * s * 0.3); g.quadraticCurveTo(0, h * 1.5 * s, R * s, h * s * 0.3); g.stroke(); g.restore(); } }
  }
  g.restore();
}
function drawEspinaAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (!Q.dead && Q.c.id === 'espina' && Q.esPull) esCapullos(Q, cx, cy);
  for (const o of RFX) {
    const f = o.t / o.life;
    if (o.k === 'esdrop') { const z = o.z; g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(o.x - cx, o.y - cy, 4, 1.6, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.save(); g.translate(o.x - cx, o.y - cy - z); g.rotate(o.a); esNeedle(g, 1.1); g.restore(); g.strokeStyle = 'rgba(248,250,252,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x - cx, o.y - cy - z); g.lineTo(o.x - cx, o.y - cy - z - 40); g.stroke(); }
    else if (o.k === 'esfiber') { g.globalAlpha = 1 - f; g.strokeStyle = f < 0.5 ? `rgb(${ES_SILK})` : `rgb(${ES_RED})`; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x - cx, o.y - cy); g.lineTo(o.x - cx + Math.cos(o.a + o.t * 6) * o.L, o.y - cy + Math.sin(o.a + o.t * 6) * o.L); g.stroke(); }
  }
  g.globalAlpha = 1;
}
