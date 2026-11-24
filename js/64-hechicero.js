'use strict';
// =============================================================== Hechicero (Doctor Strange): runas, portal de chispas, látigo y Tiempo detenido
// Magia de las artes místicas: mandalas naranjas de dos anillos que giran en sentidos opuestos, chispas que caen como
// las del anillo de los hechiceros y, en la ulti, el Ojo de Agamotto verde con bandas de reloj alrededor de los mobs
// parados. Solo visual: sale de las balas 'rune', las zonas 'portal' y P.timeStop.

const HC_OR = '251,146,60', HC_GOLD = '253,224,71', HC_GREEN = '74,222,128';
function hcRingSpr(rgb) {   // anillo exterior con runas
  return rkSpr('hcA' + rgb, 128, (g, S) => {
    const c = S / 2; g.translate(c, c); g.strokeStyle = `rgb(${rgb})`; g.fillStyle = `rgb(${rgb})`; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 6;
    g.lineWidth = 3; g.beginPath(); g.arc(0, 0, S * 0.44, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, S * 0.37, 0, TAU); g.stroke();
    for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * TAU / 16); g.translate(0, -S * 0.405); if (i % 2) g.fillRect(-1, -3, 2, 6); else { g.beginPath(); g.moveTo(-3, 3); g.lineTo(0, -3); g.lineTo(3, 3); g.stroke(); } g.restore(); }
  });
}
function hcCoreSpr(rgb) {   // dos cuadrados cruzados y círculo interior
  return rkSpr('hcB' + rgb, 128, (g, S) => {
    const c = S / 2, q = S * 0.26; g.translate(c, c); g.strokeStyle = `rgb(${rgb})`; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 6; g.lineWidth = 2.5;
    g.strokeRect(-q, -q, q * 2, q * 2); g.rotate(Math.PI / 4); g.strokeRect(-q, -q, q * 2, q * 2); g.rotate(-Math.PI / 4);
    g.lineWidth = 2; g.beginPath(); g.arc(0, 0, S * 0.17, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, S * 0.06, 0, TAU); g.stroke();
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
function drawHcPortal(z, x, y) {
  const g = ctx, op = rkBack(Math.min(1, z.t / 0.3)), cl = Math.min(1, (z.life - z.t) / 0.4), R = (z.r + 6) * op * (0.3 + 0.7 * cl), t = z.t;
  if (R < 1) return;
  g.save(); g.globalAlpha = 0.55 * cl; g.fillStyle = '#0b0614'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();   // dentro, el otro lado
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.35 * cl; g.strokeStyle = `rgb(${HC_OR})`; g.lineWidth = 10; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();   // halo del borde
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU - t * 4, rr = R + 6 + Math.sin(t * 17 + i * 3) * 2; g.globalAlpha = cl * 0.6; g.strokeStyle = `rgb(${HC_GOLD})`; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, rr, a, a + 0.18); g.stroke(); }   // segundo aro que gira al revés
  for (let i = 0; i < 26; i++) {   // aro de chispas que gira
    const a = i / 26 * TAU + t * 7 + Math.sin(i * 3.1) * 0.2, len = 0.25 + 0.15 * Math.sin(t * 20 + i * 2.3), rr = R + Math.sin(t * 30 + i * 5) * 1.5;
    g.globalAlpha = cl * (0.6 + 0.4 * Math.sin(t * 25 + i)); g.strokeStyle = i % 3 ? `rgb(${HC_OR})` : `rgb(${HC_GOLD})`; g.lineWidth = i % 3 ? 3.5 : 2; g.beginPath(); g.arc(x, y, rr, a, a + len); g.stroke();
  }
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
  for (const Q of players) if (Q.c.id === 'hechicero' && Q.chargeT > 0 && !Q.dead) { const hx = Q.x + Math.cos(Q.angle) * 22 - cx, hy = Q.y + Math.sin(Q.angle) * 22 - cy, ch = Math.min(1, Q.chargeT); hcMandala(hx, hy, 8 + ch * 16, game.t * 2, ch >= 1 ? HC_GOLD : HC_OR, 0.6 + ch * 0.4); if (Math.random() < 0.3 + ch * 0.4) hcSpark(Q.x + Math.cos(Q.angle) * 22, Q.y + Math.sin(Q.angle) * 22, rand(-50, 50), rand(20, 80)); }
  for (const o of RFX) {
    if (o.t < 0 || o.k !== 'hcspark') continue;
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - o.vx * 0.03, y - o.vy * 0.03); g.stroke();
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
