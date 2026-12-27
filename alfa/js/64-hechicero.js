'use strict';
// =============================================================== Hechicero (Doctor Strange): runas, portal de chispas, látigo y Tiempo detenido
// Magia de las artes místicas: mandalas naranjas de dos anillos que giran en sentidos opuestos, chispas que caen como
// las del anillo de los hechiceros y, en la ulti, el Ojo de Agamotto verde con bandas de reloj alrededor de los mobs
// parados. Solo visual: sale de las balas 'rune', las zonas 'portal' y P.timeStop.

const HC_OR = '251,146,60', HC_GOLD = '253,224,71', HC_GREEN = '74,222,128';
function hcMandala(x, y, R, t, rgb, al) {
  const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (al === undefined ? 1 : al) * 0.5; g.drawImage(rkGlowSpr(rgb), x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6);
  g.globalAlpha = al === undefined ? 1 : al; g.translate(x, y); efMandala(g, 0, 0, R, t * 2.2, al === undefined ? 1 : al, rgb, 'corona'); efMandala(g, 0, 0, R, -t * 3, al === undefined ? 1 : al, rgb, 'nucleo'); g.restore();
}
function hcSpark(x, y, vx, vy, rgb) { rfx({ k: 'hcspark', x, y, vx, vy, drag: 0.15, life: rand(0.25, 0.5), rgb: rgb || HC_OR }); }

// ---------------------------------------------------------------- runa (básico) y látigo (C)
function drawHcRune(b, x, y) {
  const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
  if (b.color === '#fb923c') {   // látigo eldritch: cinta de energía ondulante que restalla
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const [w, col, al] of [[9, HC_OR, 0.35], [3.5, HC_GOLD, 0.95], [1.5, '255,255,255', 1]]) { g.strokeStyle = `rgba(${col},${al})`; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14, d = q * 90, wv = Math.sin(q * 9 - game.t * 30) * 9 * q; g.lineTo(x - ux * d - uy * wv, y - uy * d + ux * wv); } g.stroke(); }
    g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(HC_OR), x - 20, y - 20, 40, 40); g.restore();
    if (Math.random() < 0.5) hcSpark(x, y, rand(-60, 60), rand(-60, 60), HC_GOLD); return;
  }
  const R = b.r * 1.5 + 4; hcMandala(x, y, R, game.t + (b.x + b.y) * 0.002, HC_OR);
  if (Math.random() < 0.45) hcSpark(x - ux * R * 0.6 + rand(-R, R) * 0.4, y - uy * R * 0.6 + rand(-R, R) * 0.4, -ux * 60 + rand(-40, 40), -uy * 60 + rand(-40, 40));
}
function hcHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkGlow(e.x, e.y, 30 + b.r * 2, 0.16, HC_OR); rkRing(e.x, e.y, 4, 26 + b.r * 2, 0.25, 2.5, HC_GOLD, 0); for (let i = 0; i < 5; i++) { const aa = a + rand(-1.2, 1.2), v = rand(120, 260); hcSpark(e.x, e.y, Math.cos(aa) * v, Math.sin(aa) * v); } }

// ---------------------------------------------------------------- portal del anillo de los hechiceros
let HC_AROS = null; function hcAro() {   // aro de virutas incandescentes, dibujado una sola vez
  if (HC_AROS) return HC_AROS; const c = HC_AROS = document.createElement('canvas'), N = c.width = c.height = 256, g = c.getContext('2d'), R = N / 3.2; g.translate(N / 2, N / 2); g.lineCap = 'round';
  g.lineWidth = 15; g.strokeStyle = `rgba(${HC_OR},.18)`; efCirc(g, 0, 0, R); g.lineWidth = 7; g.strokeStyle = `rgba(${HC_OR},.35)`; efCirc(g, 0, 0, R);
  for (let i = 0; i < 230; i++) { const a = srnd(i, 646) * TAU, b = srnd(i, 647), r = R + (b * b * 26 - 5) * (srnd(i, 648) < 0.22 ? -0.4 : 1), l = 0.05 + 0.2 * srnd(i, 649) * (1 - b * 0.6), o = 0.05 + b * 0.1, hot = 1 - b; g.strokeStyle = hot > 0.72 ? `rgba(255,248,214,${0.75 + 0.25 * hot})` : hot > 0.4 ? `rgba(${HC_GOLD},.85)` : `rgba(${HC_OR},${0.35 + hot})`; g.lineWidth = 0.8 + 2.4 * hot * srnd(i, 650); g.beginPath(); g.arc(Math.cos(a) * o * 10, Math.sin(a) * o * 10, r, a, a + l); g.stroke(); }
  return c;
}
function hcVentana(g, x, y, R, wx, wy) {   // trozo de la foto del mapa alrededor de (wx, wy)
  if (!ftOn(curBiome)) return; const im = artGet(ftNom(curBiome)) || artGet(ftNom(curBiome) + '-m'); if (!im) return; const C = FT_DATA[curBiome].caja || [0, 0, WORLD.w, WORLD.h], K = im.naturalWidth / (C[2] - C[0]), r = R * 1.25; g.imageSmoothingQuality = 'high'; g.drawImage(im, (wx - r - C[0]) * K, (wy - r - C[1]) * K, r * 2 * K, r * 2 * K, x - R, y - R, R * 2, R * 2);
}
function drawHcPortal(z, x, y) {
  const g = ctx, op = rkBack(Math.min(1, z.t / 0.3)), cl = Math.min(1, (z.life - z.t) / 0.4), R = (z.r + 6) * op * (0.3 + 0.7 * cl), t = z.t;
  if (R < 1) return;
  const low = OPT.fx === 'bajo', dp = Math.min(1, z.t / 0.35), W = z.to && !low ? z.to : null;
  g.save(); g.globalAlpha = 0.5 * cl; g.drawImage(cdSoft('6,3,12'), x - R * 1.25 + 3, y - R * 1.25 + 6, R * 2.5, R * 2.5);   // sombra
  g.globalAlpha = cl; g.save(); g.beginPath(); g.arc(x, y, R - 1, 0, TAU); g.clip(); g.fillStyle = '#120a1c'; g.fillRect(x - R, y - R, R * 2, R * 2);
  if (W) hcVentana(g, x, y, R, W.x, W.y);   // dentro se ve el suelo del otro portal
  if (W) { g.globalAlpha = cl; g.strokeStyle = 'rgba(14,5,4,.78)'; g.lineWidth = R * 0.24; g.beginPath(); g.arc(x + R * 0.06, y + R * 0.1, R * 1.04, 0, TAU); g.stroke(); g.fillStyle = 'rgba(16,10,52,.56)'; g.fillRect(x - R, y - R, R * 2, R * 2); g.save(); g.globalCompositeOperation = 'suma'; efMandala(g, x, y, R * 0.86, t * 0.9, 0.5 * cl, '255,150,60', 'estrella'); g.restore(); }   // canto del agujero en sombra: se mira a través, al otro lado
  const G = g.createRadialGradient(x, y, R * 0.12, x, y, R); G.addColorStop(0, W ? 'rgba(16,6,34,0)' : 'rgba(16,6,34,.78)'); G.addColorStop(0.5, W ? 'rgba(16,6,32,0)' : 'rgba(16,6,32,.66)'); G.addColorStop(0.82, W ? 'rgba(60,20,6,.2)' : 'rgba(18,5,14,.74)'); G.addColorStop(1, 'rgba(150,56,8,.9)'); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2);   // se hunde hacia el borde: es un hueco, no una bola del color del suelo
  g.globalCompositeOperation = 'suma'; g.lineCap = 'round'; for (let i = 0; i < (W ? 0 : low ? 5 : 11); i++) { const f = (t * 0.7 + srnd(i, 647)) % 1, d = R * (1 - f * 0.86), a = srnd(i, 648) * TAU + t * 2.6 + f * 3.4; g.globalAlpha = 0.5 * cl * Math.sin(f * Math.PI); g.strokeStyle = i % 3 ? 'rgb(255,150,60)' : 'rgb(255,226,160)'; g.lineWidth = 0.8 + 2.2 * (1 - f); g.beginPath(); for (let k = 0; k <= 6; k++) { const q = a - k * 0.13, r = d + k * R * 0.016; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(q) * r, y + Math.sin(q) * r); } g.stroke(); } g.restore();   // virutas que caen en espiral hacia dentro
  // el aro: tres vueltas de virutas al rojo que giran a distinto paso, y chispas que salen por la tangente
  const A = hcAro(); g.translate(x, y); g.save(); if (dp < 1) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 2, t * 7, t * 7 + dp * TAU); g.closePath(); g.clip(); }
  for (const [w, s, al, m] of low ? [[7, 1, 1, 'source-over']] : [[5, 1.04, 1, 'source-over'], [-3.4, 1.1, 0.4, 'suma'], [9, 0.98, 0.45, 'suma']]) { const D = R * 1.6 * s; g.save(); g.globalCompositeOperation = m; g.globalAlpha = al * cl; g.rotate(t * w); g.drawImage(A, -D, -D, D * 2, D * 2); g.restore(); }
  g.restore(); g.globalCompositeOperation = 'suma'; g.lineCap = 'round';
  for (let i = 0; i < (low ? 8 : 26); i++) { const v = 0.32 + 0.3 * srnd(i, 641), f = (t + srnd(i, 642) * v) % v / v, n = Math.floor((t + srnd(i, 642) * v) / v), a = srnd(i * 13 + n, 643) * TAU, d = R * (0.35 + 0.75 * srnd(i + n, 644)) * f, c = Math.cos(a), q = Math.sin(a), px = c * R - q * d, py = q * R + c * d + f * f * 7, l = (3 + 7 * srnd(i, 645)) * (1 - f); g.globalAlpha = cl * (1 - f) * dp; g.strokeStyle = i % 3 ? `rgb(${HC_OR})` : '#fff3c4'; g.lineWidth = i % 3 ? 1.7 : 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + q * l, py - c * l); g.stroke(); }
  g.translate(-x, -y);
  if (dp < 1) { const ha = dp * TAU + t * 7; g.globalAlpha = 1; g.drawImage(rkGlowSpr(HC_GOLD), x + Math.cos(ha) * R - 9, y + Math.sin(ha) * R - 9, 18, 18); if (Math.random() < 0.8) hcSpark(z.x + Math.cos(ha) * R, z.y + Math.sin(ha) * R, rand(-80, 80), rand(-40, 120), HC_GOLD); }
  g.globalAlpha = 0.3 * cl; g.drawImage(rkGlowSpr(HC_OR), x - R * 1.8, y - R * 1.8, R * 3.6, R * 3.6); g.restore();
  if (z.t < 0.1 && !z._hc) { z._hc = 1; rkRing(z.x, z.y, 4, 70, 0.35, 4, HC_GOLD, 0); for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, v = rand(150, 300); hcSpark(z.x, z.y, Math.cos(a) * v, Math.sin(a) * v); } }
  if (Math.random() < 0.9 * cl) { const a = Math.random() * TAU, v = rand(90, 200), tg = a + Math.PI / 2; hcSpark(z.x + Math.cos(a) * R, z.y + Math.sin(a) * R, Math.cos(tg) * v, Math.sin(tg) * v + 30); }   // chispas que salen despedidas
}

// ---------------------------------------------------------------- Tiempo detenido (ulti): Ojo de Agamotto
function hcEye(x, y, R, t, al) {   // ojo de Agamotto: mandala verde con el ojo en el centro que se abre
  hcMandala(x, y, R, t * 0.35, HC_GREEN, al);
  const g = ctx, op = Math.min(1, t * 2); g.save(); g.globalAlpha = al; g.globalCompositeOperation = 'lighter';
  g.strokeStyle = `rgb(${HC_GREEN})`; g.lineWidth = 3; const ew = R * 0.32, eh = R * 0.16 * op;
  g.beginPath(); g.moveTo(x - ew, y); g.quadraticCurveTo(x, y - eh * 2, x + ew, y); g.quadraticCurveTo(x, y + eh * 2, x - ew, y); g.stroke();
  g.fillStyle = '#dcfce7'; g.beginPath(); g.arc(x, y, Math.max(1, eh * 0.8), 0, TAU); g.fill();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2; g.globalAlpha = al * (i === Math.floor(t * 1.5) % 12 ? 1 : 0.35); g.fillStyle = `rgb(${HC_GREEN})`; g.beginPath(); g.arc(x + Math.cos(a) * R * 1.12, y + Math.sin(a) * R * 1.12, 4, 0, TAU); g.fill(); }   // marcas de reloj (una se enciende cada tic)
  g.restore();
}
function drawHechiceroGround(cx, cy) {
  for (const Q of players) {
    if (Q.c.id !== 'hechicero' && !(Q.timeStop > 0)) continue;
    const on = Q.timeStop > 0 && !Q.dead;
    if (on && !Q._hcT) { Q._hcT = game.t; rkGlow(Q.x, Q.y, 300, 0.5, HC_GREEN); game.shake = Math.max(game.shake, 8); }
    if (!on && Q._hcT) { Q._hcT = 0; rkRing(Q.x, Q.y, Math.max(VW, VH) * 0.6, 20, 0.6, 6, HC_GREEN, 0); rkGlow(Q.x, Q.y, 160, 0.3, HC_GREEN); }
    if (on) { const age = game.t - Q._hcT, k = Math.min(1, age * 3, Q.timeStop * 1.5); hcEye(Q.x - cx, Q.y - cy, 150 * rkBack(Math.min(1, age / 0.5)), age, 0.55 * k); }
  }
}
function hcTimeOverlay(cx, cy) {   // viñeteado verde, bandas de reloj en los mobs parados
  const Q = players.find(q => q.timeStop > 0 && !q.dead); if (!Q) return;
  const g = ctx, age = Q._hcT ? game.t - Q._hcT : 0, k = Math.min(1, age * 3, Q.timeStop * 1.5);
  g.save(); const gr = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.3, VW / 2, VH / 2, Math.max(VW, VH) * 0.75); gr.addColorStop(0, 'rgba(20,83,45,0)'); gr.addColorStop(1, `rgba(20,83,45,${0.55 * k})`); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const e of enemies) { if (e.dead) continue; const x = e.x - cx, y = e.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue; const R = e.r + 7, ph = (e.x + e.y) * 0.05;
    g.globalAlpha = 0.7 * k; g.strokeStyle = `rgb(${HC_GREEN})`; g.lineWidth = 2; efCurvo(g, x, y, R, ph + age * 0.6, ph + age * 0.6 + 2.2); efCurvo(g, x, y, R + 4, ph - age * 0.4 + 3, ph - age * 0.4 + 4.6);
    g.globalAlpha = 0.9 * k; g.strokeStyle = '#dcfce7'; g.lineWidth = 1.5; const ha = ph + age * 0.3; g.beginPath(); g.moveTo(x, y - e.r - 12); g.lineTo(x + Math.cos(ha) * 5, y - e.r - 12 + Math.sin(ha) * 5); g.stroke(); }   // agujita de reloj casi parada
  g.restore();
}

// ---------------------------------------------------------------- carga en las manos y partículas
function drawHechiceroAir(cx, cy) {
  const g = ctx;
  hcCastFx(null, cx, cy); for (const Q of players) if (Q.c.id === 'hechicero') hcCastFx2(Q, cx, cy);
  for (const Q of players) if (Q.c.id === 'hechicero' && Q.chargeT > 0 && !Q.dead) { const hx = Q.x + Math.cos(Q.angle) * 22 - cx, hy = Q.y + Math.sin(Q.angle) * 22 - cy, ch = Math.min(1, Q.chargeT); hcMandala(hx, hy, 8 + ch * 16, game.t * 2, ch >= 1 ? HC_GOLD : HC_OR, 0.6 + ch * 0.4); if (Math.random() < 0.3 + ch * 0.4) hcSpark(Q.x + Math.cos(Q.angle) * 22, Q.y + Math.sin(Q.angle) * 22, rand(-50, 50), rand(20, 80)); }
  for (const o of RFX) {
    if (o.t < 0 || o.k !== 'hcspark') continue;
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 1.6; efPua(g, x, y, x - o.vx * 0.03, y - o.vy * 0.03);
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha de Doctor Strange (rehecha el 11-12-2026)
// Capa de Levitación roja con el cuello alto, túnica azul oscuro, Ojo de Agamotto al cuello, pelo negro hacia atrás
// con las sienes canosas, perilla y un círculo mágico naranja en cada mano (verde mientras el tiempo está detenido).
function hcCloak(g) {
  const r = g.r, t = g.t, mv = g.o.moving ? 1 : 0, L = r * 2.4, W = r * 1.4, pts = [[0, -r * 1.12]];
  for (let i = 0; i <= 8; i++) {   // la capa tiene vida propia: el borde ondea aunque esté quieto
    const v = -1 + i / 4, wave = Math.sin(t * (3.2 + mv * 3) - i * 1.25) * r * (0.12 + mv * 0.08);
    pts.push([-L + wave - (1 - v * v) * r * 0.3 + (i % 2) * r * 0.12, v * W]);
  }
  pts.push([0, r * 1.12]);
  hpoly(pts, '#b91c1c', '#450a0a', 1.6);
  ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.clip();
  for (let k = -3; k <= 3; k++) { const yy = k * W * 0.3, ph = Math.sin(t * 3 - k) * r * 0.1; ctx.strokeStyle = k % 2 ? 'rgba(69,10,10,.55)' : 'rgba(252,165,165,.22)'; ctx.lineWidth = k % 2 ? 3 : 2; ctx.beginPath(); ctx.moveTo(-r * 0.4, yy * 0.6); ctx.quadraticCurveTo(-L * 0.55, yy + ph, -L - 4, yy * 1.08 + ph * 1.4); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(250,204,21,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * 0.3, 0); ctx.lineTo(-L * 0.85, 0); ctx.stroke();   // costura dorada del centro
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-r * 0.9, -W - 4, r * 0.5, W * 2 + 8);
  ctx.restore();
}
HEROES.hechicero = { head: SKIN.claro, suit: '#1e3a8a', line: '#0f172a', fist: SKIN.claro,
  back(g) { hcCloak(g); },
  weapon(g) {
    const r = g.r, Q = g.o.pl, ts = Q && Q.timeStop > 0, b = g.rc * 4;
    for (const s of [-1, 1]) {
      const x = 12 - (s > 0 ? b : 0), y = s * r * 0.72;
      hrect(0, y - 3.5, x - 2, 7, '#1e3a8a', '#0f172a', 1);   // manga azul
      hrect(x - 5, y - 3.8, 3, 7.6, '#a16207');                // puño dorado
      if (!(Q && Q.chargeT > 0 && s > 0)) { ctx.save(); ctx.translate(x + 2, y); hcMandala(0, 0, 8.5, g.t * (s > 0 ? 1 : -1), ts ? HC_GREEN : HC_OR, ts ? 0.9 : 0.55); ctx.restore(); }
      hhand(x, y, SKIN.claro, '#c08457', 4.3);
      if (s < 0) hcirc(x + 2.5, y + 1.5, 1.4, null, '#facc15', 1.1);   // el anillo de hechicero
    }
  },
  top(g) {
    const r = g.r;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 1.32, Math.PI * 0.55, Math.PI * 1.45); ctx.arc(0, 0, r * 0.98, Math.PI * 1.45, Math.PI * 0.55, true); ctx.closePath();   // cuello alto de la capa
    ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 1.06, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke();   // forro oscuro
    for (const s of [-1, 1]) hcirc(Math.cos(Math.PI * 0.55) * r * 1.15, s * Math.sin(Math.PI * 0.55) * r * 1.15, 2.2, '#facc15', '#713f12', 0.8);   // broches dorados
    hair(r, '#111827', 1.0);   // pelo negro peinado hacia atrás
    ctx.save(); ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.98, 1.0, TAU - 1.0); ctx.closePath(); ctx.clip();
    const [lx, ly] = fqLuz(g); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const y = s * r * (0.64 + k * 0.08), w = r * 0.045, x0 = r * (0.42 - k * 0.05), L = r * (0.95 - k * 0.12); ctx.fillStyle = (k + (s * ly > 0 ? 0 : 1)) % 2 ? '#8b95a6' : '#dfe5ee'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(x0 - L * 0.5, y + s * r * 0.09 - w, x0 - L, y - s * r * 0.02); ctx.quadraticCurveTo(x0 - L * 0.5, y + s * r * 0.09 + w, x0, y); ctx.fill(); }   // sienes canosas: mechas finas peinadas hacia atrás
    ctx.restore();
  },
  face(g) {
    const r = g.r;
    heyes(r, g.o, '#0b0d10', 2.1, 0.58, 0.28);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.5, s * r * 0.45); ctx.lineTo(r * 0.68, s * r * 0.15); ctx.stroke(); }   // cejas
    hpoly([[r * 0.78, -r * 0.2], [r * 0.98, -r * 0.1], [r * 1.02, 0], [r * 0.98, r * 0.1], [r * 0.78, r * 0.2], [r * 0.86, 0]], '#1f2937');   // perilla y bigote
    ctx.save(); ctx.translate(r * 1.18, 0);   // el Ojo de Agamotto colgado al cuello
    hcirc(0, 0, 3.6, '#ca8a04', '#422006', 0.9); hell(0, 0, 2.2, 1.3, Math.PI / 2, '#16a34a'); hcirc(0, 0, 0.8, '#dcfce7');
    ctx.restore();
  } };

// ---------------------------------------------------------------- círculo de lanzamiento, Escudos de Seraphim
function hcCastFx(Q, cx, cy) {
  for (const b of bullets) {   // cada runa nueva sale de un círculo mágico que se abre en la mano
    if (b.style !== 'rune' || b._hcC) continue; b._hcC = 1;
    if (b.color === '#fb923c') { rfx({ k: 'hclash', x: b.x, y: b.y, x0: b.x, y0: b.y, ex: b.x, ey: b.y, b, life: 0.5, sd: Math.random() * 9 }); continue; }   // látigo: cinta que sale de la mano
    rfx({ k: 'hccast', x: b.x, y: b.y, life: 0.32, a: Math.atan2(b.vy, b.vx), R: 10 + b.r * 1.4 });
  }
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0) continue;
    if (o.k === 'hclash') {   // el látigo eldritch: una cinta naranja de la mano a la punta que ondula y se apaga
      if (o.b && bullets.includes(o.b)) { o.ex = o.b.x; o.ey = o.b.y; } else o.b = null;
      const f = o.t / o.life, dx = o.ex - o.x0, dy = o.ey - o.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, amp = Math.min(16, L * 0.06) * (1 - f * 0.5);
      const low = OPT.fx === 'bajo', N = low ? 16 : 34, al = 1 - f * f, P = q => { const wv = Math.sin(q * 11 - o.t * 26 + o.sd) * amp * Math.sin(q * Math.PI) + Math.sin(q * 27 - o.t * 40) * amp * 0.25 * q; return [o.x0 + dx * q + nx * wv - cx, o.y0 + dy * q + ny * wv - cy]; };
      const W = q => (7.5 - 5.6 * q) * (1 - f * 0.55), tira = k => { g.beginPath(); for (let i = 0; i <= N; i++) { const q = i / N, p = P(q), w = W(q) * k; g.lineTo(p[0] + nx * w, p[1] + ny * w); } for (let i = N; i >= 0; i--) { const q = i / N, p = P(q), w = W(q) * k; g.lineTo(p[0] - nx * w, p[1] - ny * w); } g.closePath(); g.fill(); };
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';   // correa que se afila hacia la punta, trenzada con dos hilos de oro y con sellos ensartados
      g.fillStyle = '#7c2d12'; g.globalAlpha = 0.2 * al; tira(2.3); g.globalAlpha = 0.8 * al; tira(1.28); g.globalAlpha = al; g.fillStyle = '#f97316'; tira(0.92); g.fillStyle = '#fde68a'; tira(0.3);
      const vu = L / 26; for (const s of [0, Math.PI]) { g.strokeStyle = s ? '#fff3c4' : '#fbbf24'; g.lineWidth = 1.5; g.globalAlpha = 0.95 * al; g.beginPath(); const M = Math.min(90, Math.ceil(vu * 6)); for (let i = 0; i <= M; i++) { const q = i / M, p = P(q), w = Math.sin(q * vu * TAU * 0.5 - o.t * 18 + s) * W(q) * 1.15; g.lineTo(p[0] + nx * w, p[1] + ny * w); } g.stroke(); }
      if (!low && L > 80) for (const q of [0.28, 0.6]) { const p = P(q); g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(dy, dx)); g.scale(0.42, 1); hcMandala(0, 0, (15 - 6 * q) * Math.min(1, o.t * 9), o.t * 9 + q * 5, HC_OR, al); g.restore(); }
      g.globalCompositeOperation = 'lighter'; const Z = P(1); g.globalAlpha = 0.8 * al; g.drawImage(rkGlowSpr(HC_OR), Z[0] - 16, Z[1] - 16, 32, 32);
      g.restore(); continue;
    }
    if (o.k !== 'hccast') continue;
    const f = o.t / o.life, R = o.R * (0.5 + rkOut(f) * 0.8), x = o.x - cx, y = o.y - cy;
    g.save(); g.translate(x, y); g.rotate(o.a); g.scale(0.4, 1);   // disco de pie delante de la mano, visto casi de canto
    hcMandala(0, 0, R, game.t * 3, HC_OR, 1 - f); g.restore();
  }
}
function hcCastFx2(Q, cx, cy) {
  const g = ctx;
  if (Q.shield > 0 && !Q.dead) {   // Escudos de Seraphim: mandala delante y aro alrededor
    const x = Q.x - cx, y = Q.y - cy, a = Q.angle;
    g.save(); g.translate(x + Math.cos(a) * 24, y + Math.sin(a) * 24); g.rotate(a); g.scale(0.45, 1); hcMandala(0, 0, 26, game.t * 2, HC_GOLD, 0.9); g.restore();
    hcMandala(x, y, 34, -game.t, HC_OR, 0.35);
  }
}
