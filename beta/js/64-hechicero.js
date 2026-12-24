'use strict';
// =============================================================== Hechicero (Doctor Strange): runas, portal de chispas, látigo y Tiempo detenido
// Magia de las artes místicas: mandalas naranjas de dos anillos que giran en sentidos opuestos, chispas que caen como
// las del anillo de los hechiceros y, en la ulti, el Ojo de Agamotto verde con bandas de reloj alrededor de los mobs
// parados. Solo visual: sale de las balas 'rune', las zonas 'portal' y P.timeStop.

const HC_OR = '251,146,60', HC_GOLD = '253,224,71', HC_GREEN = '74,222,128';
function hcRingSpr(rgb) {   // anillo exterior con runas
  return rkSpr('hcA' + rgb, 128, (g, S) => {
    const c = S / 2; g.translate(c, c); g.strokeStyle = `rgb(${rgb})`; g.fillStyle = `rgb(${rgb})`; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 6;
    g.lineWidth = 3; aro(g, 0, 0, S * 0.44); g.lineWidth = 1.5; aro(g, 0, 0, S * 0.37);
    for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * TAU / 16); g.translate(0, -S * 0.405); if (i % 2) g.fillRect(-1, -3, 2, 6); else { g.beginPath(); g.moveTo(-3, 3); g.lineTo(0, -3); g.lineTo(3, 3); g.stroke(); } g.restore(); }
  });
}
function hcCoreSpr(rgb) {   // dos cuadrados cruzados y círculo interior
  return rkSpr('hcB' + rgb, 128, (g, S) => {
    const c = S / 2, q = S * 0.26; g.translate(c, c); g.strokeStyle = `rgb(${rgb})`; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 6; g.lineWidth = 2.5;
    g.strokeRect(-q, -q, q * 2, q * 2); g.rotate(Math.PI / 4); g.strokeRect(-q, -q, q * 2, q * 2); g.rotate(-Math.PI / 4);
    g.lineWidth = 2; aro(g, 0, 0, S * 0.17); aro(g, 0, 0, S * 0.06);
  });
}
function hcMandala(x, y, R, t, rgb, al) {
  const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (al === undefined ? 1 : al) * 0.5; g.drawImage(rkGlowSpr(rgb), x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6);
  g.globalAlpha = al === undefined ? 1 : al; g.translate(x, y); g.save(); g.rotate(t * 2.2); g.drawImage(hcRingSpr(rgb), -R, -R, R * 2, R * 2); g.restore(); g.rotate(-t * 3); g.drawImage(hcCoreSpr(rgb), -R, -R, R * 2, R * 2); g.restore();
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
// El otro lado: por el hueco se ve el sitio al que lleva (z.qx, z.qy), con su suelo y con quien ande por allí. Se mueve un poco al andar, como una ventana.
function hcVentana(z, x, y, R, al) {
  const g = ctx, E = 0.66, W = 108, s = g.getTransform().a, q = ftOn() ? ftNitida() : 0;
  if (!z._v || z._vq !== q) { z._v = Suelo.trozo(z.qx - W, z.qy - W, W * 2, Math.min(2, s) * E); z._vq = q; }   // una foto del suelo por portal; se repite si llega la foto grande del mapa
  const px = clamp((z.x - me.x) * -0.045, -16, 16), py = clamp((z.y - me.y) * -0.045, -16, 16);
  g.save(); g.globalAlpha = al; g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.fillStyle = '#0b0614'; g.fillRect(x - R, y - R, R * 2, R * 2); g.translate(x + px, y + py); g.scale(E, E);
  g.drawImage(z._v, -W, -W, W * 2, W * 2); g.translate(-300, -300);
  const ve = u => !u.dead && Math.abs(u.x - z.qx) < W + u.r && Math.abs(u.y - z.qy) < W + u.r;
  if (OPT.fx !== 'bajo') { let n = 0; for (const e of enemies) if (e.type !== 'jefe' && ve(e) && n++ < 6) { g.save(); drawEnemy(e, z.qx - 300, z.qy - 300); g.restore(); } }
  for (const Q of players) if (ve(Q) && !Q.jump && !Q.tunnel && !(Q.duoB > 0)) drawAvatar(Q.c, Q.x - z.qx + 300, Q.y - z.qy + 300, Q.angle, { t: game.t, scale: 1 });
  g.restore();
  g.save(); g.globalAlpha = al; const S = rkSpr('hcfondo', 128, (h, L) => { const G = h.createRadialGradient(L / 2, L / 2, L * 0.24, L / 2, L / 2, L / 2); G.addColorStop(0, 'rgba(20,8,30,0)'); G.addColorStop(0.62, 'rgba(30,10,20,.22)'); G.addColorStop(0.88, 'rgba(120,45,5,.62)'); G.addColorStop(1, 'rgba(255,140,40,.95)'); h.fillStyle = G; h.beginPath(); h.arc(L / 2, L / 2, L / 2, 0, TAU); h.fill(); }); g.drawImage(S, x - R, y - R, R * 2, R * 2);   // el borde da profundidad
  g.lineCap = 'round'; for (const [c, w] of [['#7a2604', 8], ['#ff7a12', 4.6], ['#ffdf9a', 1.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); }
  const n = OPT.fx === 'bajo' ? 8 : 22, t = z.t; for (let j = 0; j < n; j++) { const f = (t * 2.2 + srnd(j, 5)) % 1, a = t * 7 + j * TAU / n, l = 7 + 17 * srnd(j, 9), c = Math.cos(a), b = Math.sin(a), X = x + c * (R + f * 20), Y = y + b * (R + f * 20); g.globalAlpha = al * (1 - f); g.strokeStyle = j % 3 ? '#ff9a2a' : '#ffe9a8'; g.lineWidth = 2.6 * (1 - f) + 0.6; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - b * l + c * l * 0.5, Y + c * l + b * l * 0.5); g.stroke(); }
  g.restore();
}
function drawHcPortal(z, x, y) {
  const g = ctx, op = rkBack(Math.min(1, z.t / 0.3)), cl = Math.min(1, (z.life - z.t) / 0.4), R = (z.r + (z.qx === undefined ? 6 : 12)) * op * (0.3 + 0.7 * cl), t = z.t;
  if (R < 1) return;
  if (z.qx !== undefined && Math.abs(z.x - cam.x - VW / 2) < VW / 2 + 80 && Math.abs(z.y - cam.y - VH / 2) < VH / 2 + 80) hcVentana(z, x, y, R, cl);
  g.save(); if (z.qx === undefined) { g.globalAlpha = 0.55 * cl; g.fillStyle = '#0b0614'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); }   // dentro, el otro lado
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.35 * cl; g.strokeStyle = `rgb(${HC_OR})`; g.lineWidth = 10; aro(g, x, y, R);   // halo del borde
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU - t * 4, rr = R + 6 + Math.sin(t * 17 + i * 3) * 2; g.globalAlpha = cl * 0.6; g.strokeStyle = `rgb(${HC_GOLD})`; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, rr, a, a + 0.18); g.stroke(); }   // segundo aro que gira al revés
  const dp = Math.min(1, z.t / 0.35);   // el anillo se traza con el anillo de hechicero, como en las películas
  for (let i = 0; i < 26; i++) {   // aro de chispas que gira
    if (i / 26 > dp) continue;
    const a = i / 26 * TAU + t * 7 + Math.sin(i * 3.1) * 0.2, len = 0.25 + 0.15 * Math.sin(t * 20 + i * 2.3), rr = R + Math.sin(t * 30 + i * 5) * 1.5;
    g.globalAlpha = cl * (0.6 + 0.4 * Math.sin(t * 25 + i)); g.strokeStyle = i % 3 ? `rgb(${HC_OR})` : `rgb(${HC_GOLD})`; g.lineWidth = i % 3 ? 3.5 : 2; g.beginPath(); g.arc(x, y, rr, a, a + len); g.stroke();
  }
  if (dp < 1) { const ha = dp * TAU + t * 7; g.globalAlpha = 1; g.drawImage(rkGlowSpr(HC_GOLD), x + Math.cos(ha) * R - 9, y + Math.sin(ha) * R - 9, 18, 18); if (Math.random() < 0.8) hcSpark(z.x + Math.cos(ha) * R, z.y + Math.sin(ha) * R, rand(-80, 80), rand(-40, 120), HC_GOLD); }
  g.globalAlpha = (z.qx === undefined ? 0.3 : 0.12) * cl; g.drawImage(rkGlowSpr(HC_OR), x - R * 1.8, y - R * 1.8, R * 3.6, R * 3.6); g.restore();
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
    if (on && !Q._hcT) { Q._hcT = game.t; rkRing(Q.x, Q.y, 20, Math.max(VW, VH), 1.1, 10, HC_GREEN, 0); rkGlow(Q.x, Q.y, 300, 0.5, HC_GREEN); game.shake = Math.max(game.shake, 8); }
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
    g.globalAlpha = 0.7 * k; g.strokeStyle = `rgb(${HC_GREEN})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R, ph + age * 0.6, ph + age * 0.6 + 2.2); g.stroke(); g.beginPath(); g.arc(x, y, R + 4, ph - age * 0.4 + 3, ph - age * 0.4 + 4.6); g.stroke();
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
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - o.vx * 0.03, y - o.vy * 0.03); g.stroke();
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
    ctx.strokeStyle = 'rgba(148,163,184,.25)'; ctx.lineWidth = 1.2; for (const k of [-0.35, 0, 0.35]) { ctx.beginPath(); ctx.moveTo(r * 0.45, k * r); ctx.quadraticCurveTo(-r * 0.2, k * r * 1.3, -r * 0.95, k * r * 1.1); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(203,213,225,.85)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; for (const s of [-1, 1]) for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.42, s * r * (0.72 + k * 0.1)); ctx.quadraticCurveTo(r * 0.05, s * r * (0.82 + k * 0.08), -r * 0.35, s * r * (0.78 + k * 0.1)); ctx.stroke(); } ctx.lineCap = 'butt';   // sienes canosas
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
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [w, col, al] of [[11, HC_OR, 0.25], [4, HC_OR, 0.8], [1.6, HC_GOLD, 1]]) {
        g.strokeStyle = `rgba(${col},${al * (1 - f)})`; g.lineWidth = w * (1 - f * 0.6); g.beginPath();
        for (let i = 0; i <= 24; i++) { const q = i / 24, wv = Math.sin(q * 11 - o.t * 26 + o.sd) * amp * Math.sin(q * Math.PI); g.lineTo(o.x0 + dx * q + nx * wv - cx, o.y0 + dy * q + ny * wv - cy); }
        g.stroke();
      }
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
