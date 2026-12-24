'use strict';
// =============================================================== La derrota del jefe: se queda clavado, se agrieta con la luz de su color y revienta en trozos de su propio dibujo
// Solo es dibujo: el jefe ya está muerto para el juego. Se dispara solo al ver que ya no está en `enemies` (sirve igual para el invitado en línea). Prefijo: jd
const JD = { v: null, d: null, g: null }, JD_ROMPE = 0.95, JD_FIN = 5;
const jdT = () => JD.d ? game.t - JD.d.t0 : 99;
const jdAgoniza = () => jdT() < JD_ROMPE;   // el cartel de victoria espera al estallido
function jdMira() {   // cada fotograma: apunta al jefe vivo y, cuando falta, empieza la escena
  if (JD.g !== game) { JD.g = game; JD.v = JD.d = null; }
  let e = null; for (const q of enemies) if (q.type === 'jefe' && !q.dead) { e = q; break; }
  if (e) { JD.v = { e, x: e.x, y: e.y, r: e.r, k: e.kind || 'guardian', look: e.look || 0, fin: e.hp < e.maxHp * 0.5 }; return; }
  const v = JD.v; if (v) { JD.v = null; if (!game.lobby && state !== 'menu') { JD.d = Object.assign(v, { t0: game.t, sd: Math.round(v.x * 3 + v.y), rgb: BO_AURA[v.k] || '167,139,250' }); v.hex = '#' + v.rgb.split(',').map(n => (+n).toString(16).padStart(2, '0')).join(''); jdHojas(v); } }
  if (JD.d && jdT() > JD_FIN) JD.d = null;
}
const jdCharco = e => '#' + (BO_AURA[e.kind || 'guardian'] || '167,139,250').split(',').map(n => Math.round(+n * 0.42).toString(16).padStart(2, '0')).join('');   // el charco que deja cada jefe, en su color
function jdHojas(d) {   // el jefe en una hoja, su silueta blanca, las grietas de luz recortadas a su forma y los trozos
  const q = OPT.fx === 'bajo' ? 1 : 1.6, L = Math.ceil(d.r * 5.6), N = Math.ceil(L * q), hoja = fn => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.scale(q, q); fn(g); return c; }, e = Object.assign({}, d.e, { x: 0, y: 0, dead: false, flash: 0, look: d.look, st: '', wst: 'up', air: 0, appear: 0, lz: null, dot: null, _foto: true, hp: d.e.maxHp * (d.fin ? 0.3 : 0.9) });
  d.L = L; d.N = N; d.q = q; d.c = hoja(g => withCtx(g, () => { ctx.save(); try { if (!boDraw(e, L / 2, L / 2)) drawBoss(e, L / 2, L / 2, d.e.t.color); } catch (err) { } ctx.restore(); }));
  d.b = hoja(g => { g.drawImage(d.c, 0, 0, L, L); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, L, L); });
  const grieta = (n, s) => hoja(g => { g.translate(L / 2, L / 2); g.lineCap = g.lineJoin = 'round'; const vias = []; for (let i = 0; i < n; i++) { let a = (i + srnd(i, d.sd + s) * 0.7) * TAU / n, x = 0, y = 0; const v = [[0, 0]]; for (let j = 0; j < 6; j++) { a += (srnd(i * 7 + j, d.sd + s + 1) - 0.5) * 1.3; const p = d.r * (0.2 + 0.14 * srnd(i * 7 + j, d.sd + s + 2)); x += Math.cos(a) * p; y += Math.sin(a) * p; v.push([x, y]); if (j === 2 && i % 2) vias.push([[x, y], [x + Math.cos(a + 0.9) * p, y + Math.sin(a + 0.9) * p], [x + Math.cos(a + 0.6) * p * 2, y + Math.sin(a + 0.6) * p * 2]]); } vias.push(v); }
    for (const [w, c] of [[0.17, `rgba(${d.rgb},.35)`], [0.1, `rgba(${d.rgb},.9)`], [0.042, '#fffdf4']]) for (const v of vias) for (let j = 1; j < v.length; j++) { g.strokeStyle = c; g.lineWidth = d.r * w * (1.15 - j / v.length * 0.8); g.beginPath(); g.moveTo(v[j - 1][0], v[j - 1][1]); g.lineTo(v[j][0], v[j][1]); g.stroke(); }
    g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(d.c, 0, 0, L, L); });
  d.g1 = grieta(5, 11); d.g2 = grieta(9, 47);
  // trozos: celdas de Voronoi alrededor del centro
  const S = [[0, 0]]; for (let i = 0; i < 6; i++) { const a = (i + 0.6 * srnd(i, d.sd)) * TAU / 6; S.push([Math.cos(a) * d.r * 0.62, Math.sin(a) * d.r * 0.62]); } for (let i = 0; i < 9; i++) { const a = (i + 0.6 * srnd(i, d.sd + 3)) * TAU / 9; S.push([Math.cos(a) * d.r * 1.25, Math.sin(a) * d.r * 1.25]); }
  d.tr = S.map((s, i) => { const H = L / 2; let P0 = [[-H, -H], [H, -H], [H, H], [-H, H]]; for (const o of S) { if (o === s) continue; const nx = o[0] - s[0], ny = o[1] - s[1], m = (nx * (o[0] + s[0]) + ny * (o[1] + s[1])) / 2, f = p => m - nx * p[0] - ny * p[1], R = []; for (let j = 0; j < P0.length; j++) { const a = P0[j], b = P0[(j + 1) % P0.length], fa = f(a), fb = f(b); if (fa >= 0) R.push(a); if (fa * fb < 0) { const u = fa / (fa - fb); R.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } P0 = R; if (!P0.length) break; }
    if (P0.length < 3) return null; const M = Math.ceil(d.r * 2.1), c = document.createElement('canvas'); c.width = c.height = Math.ceil(M * q); const g = c.getContext('2d'); g.scale(q, q); g.translate(M / 2 - s[0], M / 2 - s[1]); g.beginPath(); P0.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.save(); g.clip(); g.drawImage(d.c, -L / 2, -L / 2, L, L); g.globalCompositeOperation = 'source-atop'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(12,6,20,.75)'; g.lineWidth = d.r * 0.13; g.stroke(); g.translate(d.r * 0.02, d.r * 0.03); g.strokeStyle = `rgba(${d.rgb},.8)`; g.lineWidth = d.r * 0.04; g.stroke(); g.restore();
    return { c, M, x: s[0], y: s[1], a: i ? Math.atan2(s[1], s[0]) : srnd(1, d.sd) * TAU, v: d.r * (1.1 + 1.7 * srnd(i, d.sd + 5)) * (i ? 1 : 0.6), h: d.r * (0.7 + 0.9 * srnd(i, d.sd + 6)), w: (srnd(i, d.sd + 7) - 0.5) * 7, T: 0.62 + 0.3 * srnd(i, d.sd + 8) }; }).filter(Boolean);
}
function jdSuelo(cx, cy) {   // la quemadura que deja y los trozos ya caídos
  const d = JD.d; if (!d) return; const t = jdT() - JD_ROMPE; if (t < 0) return; const x = d.x - cx, y = d.y - cy; efMarca(ctx, x, y, d.r * 1.7, clamp(t / (JD_FIN - JD_ROMPE), 0, 1), d.rgb, d.sd % 7, 1); jdTrozos(d, x, y, t, true);
}
function jdTrozos(d, x, y, t, suelo) {
  for (const p of d.tr) { const u = Math.min(1, t / p.T); if (u >= 1 !== suelo) continue; const o = 1 - Math.pow(1 - u, 1.7), X = x + p.x + Math.cos(p.a) * p.v * o, Y = y + p.y + Math.sin(p.a) * p.v * o, b = suelo ? clamp((t - p.T) / 0.22, 0, 1) : 0, z = suelo ? Math.sin(Math.PI * b) * p.h * 0.12 : Math.sin(Math.PI * u) * p.h, al = clamp((2.9 + srnd(p.v, 9) * 0.6 - t) / 0.7, 0, 1), s = (0.92 + 0.3 * z / p.h) * (0.75 + 0.25 * al); if (al <= 0) continue;
    ctx.save(); const m = d.r * 0.42 * s; ctx.globalAlpha = 0.5 * al * (1 - 0.5 * z / p.h); ctx.drawImage(cdSoft('8,4,14'), X - m + z * 0.25, Y - m * 0.7 + z * 0.35 + 4, m * 2, m * 1.6); ctx.globalAlpha = al; ctx.translate(X, Y - z); ctx.rotate(p.w * (o + b * 0.05)); ctx.scale(s, s); ctx.drawImage(p.c, -p.M / 2, -p.M / 2, p.M, p.M); ctx.restore(); }
}
function jdCuerpo(cx, cy) {   // encima de gemas y enemigos
  jdMira(); const d = JD.d; if (!d) return; const t = jdT(), x = d.x - cx, y = d.y - cy, L = d.L, low = OPT.fx === 'bajo'; if (x < -500 || y < -500 || x > VW + 500 || y > VH + 500) return;
  if (t < JD_ROMPE) {
    const k = clamp((t - 0.12) / (JD_ROMPE - 0.12), 0, 1), gp = Math.max(0, 1 - t / 0.16), am = d.r * (0.02 + 0.07 * k * k), X = x + Math.sin(t * 83) * am, Y = y + Math.cos(t * 97) * am, s = 1 + 0.13 * gp * gp + 0.1 * k * k * k, z = L * s;
    ctx.save(); const S = d.r * 1.35; ctx.globalAlpha = 0.45; ctx.drawImage(cdSoft('8,4,14'), x - S + 6, y - S * 0.8 + 12, S * 2, S * 1.7); const A = d.r * (1.7 + 1.1 * k); ctx.globalAlpha = 0.35 + 0.5 * k; ctx.drawImage(cdSoft(d.rgb), x - A, y - A, A * 2, A * 2);
    ctx.translate(X, Y); ctx.save(); ctx.globalCompositeOperation = 'suma'; if (k > 0.05) efHaces(ctx, d.r * (1.5 + 2.1 * k), low ? 6 : 11, d.rgb, '255,250,235', 1.5 * k, t * 0.7); ctx.restore(); ctx.globalAlpha = 1; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(d.c, -z / 2, -z / 2, z, z);
    ctx.globalAlpha = clamp(k * 3, 0, 1); ctx.drawImage(d.g1, -z / 2, -z / 2, z, z); ctx.globalAlpha = clamp(k * 2.4 - 0.9, 0, 1); ctx.drawImage(d.g2, -z / 2, -z / 2, z, z); ctx.globalAlpha = Math.max(gp * 0.95, 0.85 * Math.pow(k, 5)); ctx.drawImage(d.b, -z / 2, -z / 2, z, z); ctx.restore();
    for (let i = 0; i < (low ? 3 : 6); i++) { const f = (t - 0.16 - i * 0.12) / 0.3; if (f <= 0 || f >= 1) continue; const a = srnd(i, d.sd + 21) * TAU, m = d.r * (0.25 + 0.6 * srnd(i, d.sd + 22)); efImpacto(ctx, x + Math.cos(a) * m, y + Math.sin(a) * m, a, d.hex, f, d.r * 0.55, i, false); }   // chasquidos por el cuerpo
    ctx.globalAlpha = 1; return;
  }
  const u = t - JD_ROMPE; if (!d.pum) { d.pum = 1; game.shake = Math.max(game.shake || 0, 18); sfx('boom'); }
  ctx.save(); if (u < 0.75) efNova(ctx, { col: d.hex, R: d.r * 2.5, k: 0.31 }, x, y, u / 0.75); ctx.restore();
  jdTrozos(d, x, y, u, false);
  ctx.save(); if (u < 0.8) efOnda(ctx, x, y, d.r * 4.4 * easeOut(u / 0.8), u / 0.8, d.hex, 0.9, low); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'suma'; if (u < 0.5) { const k = 1 - u / 0.5, R = d.r * (2 + 1.6 * easeOut(1 - k)); ctx.globalAlpha = 0.8 * k * k; ctx.drawImage(cdSoft('255,248,230'), x - R, y - R, R * 2, R * 2); ctx.translate(x, y); ctx.globalAlpha = 1; efHaces(ctx, R * 1.5, low ? 7 : 13, d.rgb, '255,250,235', 1.3 * k, 0.4 + u); }
  ctx.restore();
  if (u < 2.6) { const c = cdSoft(d.rgb), w = cdSoft('255,250,235'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < (low ? 9 : 24); i++) { const T = 1.1 + 1.5 * srnd(i, d.sd + 31), f = u / T; if (f >= 1) continue; const a = srnd(i, d.sd + 32) * TAU, m = d.r * (0.5 + 1.9 * srnd(i, d.sd + 33)) * (1 - Math.pow(1 - f, 3)), X = x + Math.cos(a) * m + Math.sin(u * 2 + i) * 6, Y = y + Math.sin(a) * m - f * f * d.r * 1.1, s = (3 + 4 * srnd(i, d.sd + 34)) * (1 - f * 0.6); ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, f + 0.15)) * 0.95; ctx.drawImage(c, X - s * 2.2, Y - s * 2.2, s * 4.4, s * 4.4); ctx.drawImage(w, X - s * 0.8, Y - s * 0.8, s * 1.6, s * 1.6); } ctx.restore(); }   // pavesas de su energía
  ctx.globalAlpha = 1;
}
