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
  const q = OPT.fx === 'bajo' ? 1 : 1.6, L = Math.ceil(d.r * 5.6), N = Math.ceil(L * q), hoja = fn => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.scale(q, q); fn(g); return c; }, e = Object.assign({}, d.e, { x: 0, y: 0, dead: false, flash: 0, look: d.look, st: '', wst: 'up', air: 0, appear: 0, lz: null, breath: 0, dot: null, _foto: true, hp: d.e.maxHp * (d.fin ? 0.3 : 0.9) });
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
  ctx.save(); if (u < 0.75) efGordo(ctx, { col: d.hex, R: d.r * 2.5, k: 0.31 }, x, y, u / 0.75); ctx.restore();
  jdTrozos(d, x, y, u, false);
  ctx.save(); if (u < 0.8) efOnda(ctx, x, y, d.r * 4.4 * easeOut(u / 0.8), u / 0.8, d.hex, 0.9, low); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'suma'; if (u < 0.5) { const k = 1 - u / 0.5, R = d.r * (2 + 1.6 * easeOut(1 - k)); ctx.globalAlpha = 0.8 * k * k; ctx.drawImage(cdSoft('255,248,230'), x - R, y - R, R * 2, R * 2); ctx.translate(x, y); ctx.globalAlpha = 1; efHaces(ctx, R * 1.5, low ? 7 : 13, d.rgb, '255,250,235', 1.3 * k, 0.4 + u); }
  ctx.restore();
  if (u < 2.6) { const c = cdSoft(d.rgb), w = cdSoft('255,250,235'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < (low ? 9 : 24); i++) { const T = 1.1 + 1.5 * srnd(i, d.sd + 31), f = u / T; if (f >= 1) continue; const a = srnd(i, d.sd + 32) * TAU, m = d.r * (0.5 + 1.9 * srnd(i, d.sd + 33)) * (1 - Math.pow(1 - f, 3)), X = x + Math.cos(a) * m + Math.sin(u * 2 + i) * 6, Y = y + Math.sin(a) * m - f * f * d.r * 1.1, s = (3 + 4 * srnd(i, d.sd + 34)) * (1 - f * 0.6); ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, f + 0.15)) * 0.95; ctx.drawImage(c, X - s * 2.2, Y - s * 2.2, s * 4.4, s * 4.4); ctx.drawImage(w, X - s * 0.8, Y - s * 0.8, s * 1.6, s * 1.6); } ctx.restore(); }   // pavesas de su energía
  ctx.globalAlpha = 1;
}
// ---------------------------------------------------------------- las bajas normales: salen despedidas por el golpe, ruedan y se deshacen (0,6 s)
const JD_B = { l: [], v: [], g: null, n: 0 }, JD_ROTOS = new Set(['golem', 'esqueleto', 'blindado']), JD_BLANDOS = new Set(['babosa', 'babosita']), JD_VUELAN = new Set(['fantasma', 'murcielago']);
function jdBajas(cx, cy) {   // debajo de los enemigos vivos. Se entera sola de quién falta desde el fotograma anterior (así vale para el invitado)
  if (JD_B.g !== game || JD_B.m !== curBiome) { JD_B.g = game; JD_B.m = curBiome; JD_B.l.length = JD_B.v.length = 0; } const n = ++JD_B.n, low = OPT.fx === 'bajo' || autoFew, tope = low ? 12 : 34, t = game.t, g = ctx;
  for (const e of enemies) e._jd = n;
  for (const e of JD_B.v) { if (e._jd === n || e._jd3 || e.boomed || e.frozen > 0 || e._sinCuerpo || e.vuela > t) continue; const Q = nearestPlayer(e.x, e.y) || me; if (!Q || JD_B.l.length >= tope) break; if ((Q.c.id === 'gloton' || Q.c.id === 'come') && d2(e.x, e.y, Q.x, Q.y) < (Q.r + e.r + 18) ** 2) continue; const k = foKey(e), sd = Math.round(e.x * 7 + e.y * 3), a = Math.atan2(e.y - Q.y, e.x - Q.x) + (srnd(sd, 71) - 0.5) * 0.7, m = clamp(17 / e.r, 0.35, 1.15);
    JD_B.l.push({ e, k, sd, a, t0: t, x: e.x, y: e.y, r: e.r, ang: e._fa || 0, d: (34 + 34 * srnd(sd, 72)) * m, h: (12 + 12 * srnd(sd, 73)) * m, w: (srnd(sd, 74) < 0.5 ? -1 : 1) * (0.7 + 1.3 * srnd(sd, 75)) * m, col: (e.t && e.t.color) || '#cbd5e1' }); }
  JD_B.v.length = 0; if (!game.lobby) for (const e of enemies) if (!e.dead && e.type !== 'jefe' && !e.dummy && e.dhc === undefined && !e.dhBoss) { const x = e.x - cx, y = e.y - cy; if (x > -40 && y > -40 && x < VW + 40 && y < VH + 40) JD_B.v.push(e); }
  if (!JD_B.l.length) return; const vivos = [];
  for (const b of JD_B.l) { const s = t - b.t0; if (s > 0.62 || s < 0) continue; vivos.push(b); const e = b.e, x = b.x - cx, y = b.y - cy, u = clamp(s / 0.3, 0, 1), o = 1 - (1 - u) * (1 - u), f = clamp((s - 0.28) / 0.34, 0, 1), fl = e.flash, st = e.stun, ch = e.scared; e.flash = s < 0.07 ? 1 : 0; e.stun = 1; e.scared = 0; g.save();
    if (JD_BLANDOS.has(b.k)) { const q = 1 + 0.85 * easeOut(clamp(s / 0.4, 0, 1)); g.globalAlpha = Math.pow(1 - s / 0.62, 1.3); g.translate(x, y); g.scale(q, q * 0.9); foeDraw(e, 0, 0, b.ang); }   // las babosas se desparraman
    else if (b.k === 'fantasma') { g.globalAlpha = 0.85 * Math.pow(1 - s / 0.62, 1.2); g.translate(x + Math.sin(s * 14) * 5, y - 58 * easeOut(s / 0.62)); g.scale(1 - 0.45 * s / 0.62, 1 + 0.5 * s / 0.62); foeDraw(e, 0, 0, b.ang); }   // el fantasma se escurre hacia arriba
    else if (JD_ROTOS.has(b.k)) { const N = low ? 4 : 6, R = b.r * 2.4; for (let i = 0; i < N; i++) { const a0 = i * TAU / N + srnd(b.sd, 76), a1 = a0 + TAU / N, am = (a0 + a1) / 2, d = b.r * (0.35 + 1.1 * srnd(b.sd + i, 77)) * o + b.r * 0.1, z = Math.sin(Math.PI * u) * b.h * (0.5 + srnd(b.sd + i, 78)); g.save(); g.globalAlpha = 1 - f; g.translate(x + Math.cos(b.a) * b.d * 0.35 * o + Math.cos(am) * d, y + Math.sin(b.a) * b.d * 0.35 * o + Math.sin(am) * d - z); g.rotate(b.w * o * (i % 2 ? 0.7 : -0.7)); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a0) * R, Math.sin(a0) * R); g.lineTo(Math.cos(am) * R, Math.sin(am) * R); g.lineTo(Math.cos(a1) * R, Math.sin(a1) * R); g.closePath(); g.clip(); foeDraw(e, 0, 0, b.ang); g.restore(); } }   // piedra, hueso y chapa: se desmontan
    else { const z = Math.sin(Math.PI * u) * b.h, X = x + Math.cos(b.a) * b.d * o, Y = y + Math.sin(b.a) * b.d * o, q = b.r * (1.15 - 0.3 * z / b.h); g.globalAlpha = 0.38 * (1 - f); g.drawImage(cdSoft('8,6,14'), X - q + z * 0.3, Y - q * 0.7 + 5 + z * 0.35, q * 2, q * 1.6); g.globalAlpha = 1 - f; g.translate(X, Y - z); g.rotate(b.w * o); const w = 1 + 0.12 * z / b.h - 0.12 * f; g.scale(w, w * (1 - 0.14 * f)); foeDraw(e, 0, 0, b.ang); }
    g.restore(); e.flash = fl; e.stun = st; e.scared = ch;
    if (!low && s > 0.26 && !JD_VUELAN.has(b.k)) { const p = clamp((s - 0.26) / 0.36, 0, 1); g.save(); for (let i = 0; i < 2; i++) efBocanada(g, x + Math.cos(b.a) * b.d + (i ? 1 : -1) * b.r * (0.4 + 0.5 * p), y + Math.sin(b.a) * b.d + b.r * 0.3, 46 * clamp(b.r / 17, 0.7, 1.5), 0.25 + 0.75 * p, b.col, 0.42 * (1 - p), b.sd + i); g.restore(); }   // al caer se va en humo de su color
  }
  JD_B.l = vivos; g.globalAlpha = 1;
}
// ---------------------------------------------------------------- recoger del suelo: el objeto salta hacia quien lo coge; el cofre bota, echa luz y escupe monedas
const JD_I = { l: [], v: [], g: null };
function jdRecoge(cx, cy) {   // por encima de los personajes; también se entera sola (vale para el invitado)
  if (JD_I.g !== game || JD_I.m !== curBiome) { JD_I.g = game; JD_I.m = curBiome; JD_I.l.length = JD_I.v.length = 0; } const t = game.t, g = ctx, low = OPT.fx === 'bajo', im = artGet('fx-botin'), hay = new Set(items);
  for (const it of JD_I.v) { if (hay.has(it) || it.t > it.life - 0.15 || !ITEMS[it.key]) continue; const Q = nearestPlayer(it.x, it.y); if (!Q || d2(Q.x, Q.y, it.x, it.y) > 110 * 110 || JD_I.l.length > 14) continue; JD_I.l.push({ k: it.key, x: it.x, y: it.y, Q, t0: t, sd: Math.round(it.x * 5 + it.y), col: ITEMS[it.key].color }); }
  JD_I.v = items.slice(); if (!JD_I.l.length || !im) return; const K = im.naturalHeight || im.height;
  JD_I.l = JD_I.l.filter(b => t - b.t0 < (b.k === 'cofre' ? 1.5 : 0.5) && t >= b.t0);
  for (const b of JD_I.l) { const s = t - b.t0, n = EF_BOTIN.indexOf(b.k), rgb = efRGB(b.col), x = b.x - cx, y = b.y - cy; if (n < 0) continue; g.save(); g.imageSmoothingQuality = 'high';
    if (b.k !== 'cofre') { const u = s / 0.5, X = x + (b.Q.x - b.x) * easeOut(u), Y = y + (b.Q.y - b.y) * easeOut(u) - 12 - Math.sin(Math.PI * Math.min(1, u * 1.15)) * 15, z = 21 * (u < 0.3 ? 1 + 0.35 * Math.sin(Math.PI * u / 0.6) : 1.35 * (1 - (u - 0.3) / 0.7)), R = 20 + 46 * easeOut(u);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * (1 - u); g.drawImage(cdSoft(rgb), X - z * 2, Y - z * 2, z * 4, z * 4); for (let i = 0; i < (low ? 4 : 9); i++) { const a = i * 2.4 + b.sd, q = 3.4 * (1 - u) + 0.8, px = b.Q.x - cx + Math.cos(a) * R, py = b.Q.y - cy + Math.sin(a) * R * 0.8 - 22 * u; g.globalAlpha = Math.sin(Math.PI * Math.min(1, u * 1.1)) * 0.95; g.drawImage(cdSoft(rgb), px - q * 2, py - q * 2, q * 4, q * 4); g.drawImage(cdSoft('255,255,245'), px - q * 0.8, py - q * 0.8, q * 1.6, q * 1.6); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, (1 - u) * 4); g.translate(X, Y); g.rotate(Math.sin(u * 9) * 0.25); g.drawImage(im, n * K, 0, K, K, -z, -z, z * 2, z * 2); g.restore(); continue; }
    const p = clamp(s / 0.22, 0, 1), sal = Math.sin(Math.PI * p), v = clamp((s - 0.2) / 1.3, 0, 1), fin = 1 - clamp((s - 1.1) / 0.4, 0, 1), z = 27, ap = p < 1 ? 1 - 0.18 * Math.sin(Math.PI * p * 2) : 1 + 0.1 * Math.exp(-(s - 0.22) * 9) * Math.sin((s - 0.22) * 34);
    g.globalAlpha = 0.5 * fin; g.drawImage(cdSoft('6,8,18'), x - z * 1.1, y - z * 0.5, z * 2.2, z * 1.6);
    if (v > 0) { g.save(); g.globalCompositeOperation = 'suma'; const L = z * (3.2 + 1.4 * easeOut(v)), al = Math.min(1, v * 9) * fin; g.globalAlpha = 0.75 * al; g.drawImage(cdSoft('255,190,70'), x - L, y - 10 - L, L * 2, L * 2); g.translate(x, y - 10); efHaces(g, L * 1.35, low ? 6 : 11, '255,200,80', '255,250,220', 1.25 * al, s * 0.8); g.restore(); }
    g.save(); g.globalAlpha = fin; g.translate(x, y - 7 - sal * 16); g.scale(2 - ap, ap); g.drawImage(im, n * K, 0, K, K, -z, -z, z * 2, z * 2); g.restore();
    if (v > 0) for (let i = 0; i < (low ? 7 : 16); i++) { const T = 0.62 + 0.4 * srnd(i, b.sd), q = (s - 0.2 - 0.02 * i) / T; if (q <= 0 || q >= 1.25) continue; const w = Math.min(1, q), a = srnd(i, b.sd + 1) * TAU, d = (34 + 62 * srnd(i, b.sd + 2)) * w, h = (46 + 44 * srnd(i, b.sd + 3)) * 4 * w * (1 - w); efMoneda(g, x + Math.cos(a) * d, y - 8 * (1 - w) + Math.sin(a) * d * 0.7 - h, 7.5, t * (7 + 6 * srnd(i, b.sd + 4)) + i, q > 1 ? 1 - (q - 1) / 0.25 : 1); }   // monedas de adorno
    g.restore(); }
  g.globalAlpha = 1;
}
// ---------------------------------------------------------------- subir de nivel: sello dorado en el suelo, luz que sube y el número
const jdNv = new WeakMap();
function jdNivel(cx, cy, suelo) {   // suelo: lo que va debajo del personaje; después, lo de encima. Se entera solo mirando Q.level
  const t = game.t, g = ctx, low = OPT.fx === 'bajo';
  for (const Q of players) { let d = jdNv.get(Q); if (!d || d.g !== game) { jdNv.set(Q, d = { g: game, n: Q.level, t0: -9 }); } if (Q.level > d.n && t - d.t0 > 0.3) { d.t0 = t; if (Q === me && !game.lobby) sfx('level'); } d.n = Q.level;
    const s = t - d.t0; if (s < 0 || s > 1.15 || Q.dead || game.lobby) continue; const x = Q.x - cx, y = Q.y - cy, u = s / 1.15, nace = easeOut(clamp(s / 0.28, 0, 1)), al = Math.min(1, (1 - u) * 2.6); g.save();
    if (suelo) { const R = 58 * nace + 8 * u; g.globalAlpha = 0.5 * al; g.drawImage(cdSoft('60,34,4'), x - R * 1.15, y - R * 1.05, R * 2.3, R * 2.1); if (!t3Mio(Q) && !(Q.c && !Q.c.skin && T3_HE[Q.c.id] && t3HeOk(Q.c))) efMandala(g, x, y + 3, R, t * 1.2, al, '255,196,70', 'estrella'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * al * (1 - 0.5 * u); g.drawImage(cdSoft('255,190,70'), x - R, y - R, R * 2, R * 2); g.restore(); if (s < 0.5) { g.save(); efOnda(g, x, y, 24 + 96 * easeOut(s / 0.5), s / 0.5, '#ffd45e', 0.8, low); g.restore(); } continue; }
    g.globalCompositeOperation = 'lighter'; const c = cdSoft('255,205,90'), w = cdSoft('255,252,232'); for (let i = 0; i < (low ? 8 : 20); i++) { const q = (s * (1.1 + 0.8 * srnd(i, 801)) + srnd(i, 802) * 0.45 - 0.05) % 1.25; if (q <= 0 || q > 1) continue; const a = srnd(i, 803) * TAU, D = 20 + 24 * srnd(i, 804), X = x + Math.cos(a) * D, Y = y + Math.sin(a) * D * 0.8 - q * 62, L = (13 + 20 * srnd(i, 805)) * (1 - q * 0.5), h = 2 + 1.8 * srnd(i, 806); g.globalAlpha = Math.sin(Math.PI * q) * al; g.drawImage(c, X - h * 1.6, Y - L, h * 3.2, L * 2); g.drawImage(w, X - h * 0.6, Y - L * 0.6, h * 1.2, L * 1.2); }   // hebras de luz que suben
    if (s < 0.3) { const k = 1 - s / 0.3, R = 46; g.globalAlpha = 0.75 * k; g.drawImage(w, x - R, y - R, R * 2, R * 2); } g.restore();
    if (Q === me) { const p = s < 0.22 ? 0.5 + 0.5 * rkBack(s / 0.22) : 1, Y = y - Math.max(VH < 420 ? 50 : 66, Q._t3h && T3.on && !T3.no && t3HeOk(Q.c) ? Q._t3h.alto * T3_C + 20 : 0) - (VH < 420 ? 10 : 18) * easeOut(u); g.save(); g.globalAlpha = al; g.translate(x, Y); g.scale(p, p); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = '900 italic 21px "Segoe UI", system-ui, sans-serif'; g.lineWidth = 6; g.strokeStyle = '#3a1c02'; const T = `¡Nivel ${Q.level}!`; g.strokeText(T, 0, 0); const G = g.createLinearGradient(0, -16, 0, 4); G.addColorStop(0, '#fffbe0'); G.addColorStop(0.5, '#ffd84a'); G.addColorStop(1, '#ff9d1f'); g.fillStyle = G; g.fillText(T, 0, 0); g.restore(); }
  }
  g.globalAlpha = 1;
}
