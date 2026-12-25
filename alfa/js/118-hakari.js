'use strict';
// =============================================================== Hakari (Jujutsu Kaisen) — id `tahur`
// Su técnica es «Idle Death Gamble» (坐殺博徒): un pachinko. Por eso la tragaperras del antiguo Tahúr se queda (mismos
// premios y probabilidades), pero todo pasa a su estilo:
//  · Ficha: pelo rubio dorado peinado hacia atrás en mechones, barba de pocos días, abrigo oscuro con capucha y camiseta
//    blanca; en la mano, una bola de pachinko.
//  · Disparo: bolas de pachinko de acero con energía maldita (las «de oro» son las que antes eran ases: triple y estallan).
//  · Habilidad «Pachinko»: la máquina de encima de la cabeza es un panel de pachinko con bombillas de neón.
//  · Ulti «Expansión de dominio: Idle Death Gamble»: el suelo se convierte en el tablero del pachinko (clavos, bombillas
//    que corren por el borde y el rótulo 坐殺博徒) mientras giran las 3 tiradas seguras.
//  · Jackpot: su técnica inversa se activa sola: el cuerpo echa vapor y brilla en dorado durante el minuto inmortal.
// Todo sale de campos sincronizados (P.jackpot, la zona 'evoz' con fx 'hqdom'), así que el invitado ve lo mismo. Prefijo `hq`.
const HQ_G = '250,204,21', HQ_PK = '244,114,182', HQ_CY = '103,232,249', HQ_S = '226,232,240';

// ---------------------------------------------------------------- ficha
HEROES.hakari = { head: SKIN.claro, suit: '#1c1917', line: '#0c0a09', fist: SKIN.claro,
  back(g) {
    const r = g.r, Q = g.o && g.o.pl;
    if (Q && Q.jackpot > 0) hqJackpotAura(Q, r, g.t);
    hell(-r * 0.75, 0, r * 0.62, r * 0.82, 0, '#292524', '#0c0a09', 1.4);   // capucha del abrigo caída a la espalda
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-r * 0.75, 0, r * 0.45, r * 0.62, 0, 0, TAU); ctx.stroke();
    hpoly([[r * 0.35, -r * 0.35], [r * 0.85, 0], [r * 0.35, r * 0.35]], '#f5f5f4');   // camiseta blanca asomando por el abrigo abierto
  },
  weapon(g) {   // la mano adelantada con una bola de pachinko que brilla con energía maldita
    const b = g.rc * 3, x = 12 - b, y = g.r * 0.62;
    hhand(x - 2, y, SKIN.claro);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(rkGlowSpr(HQ_G), x + 1, y - 7, 14, 14); ctx.restore();
    hcirc(x + 4, y, 3.4, '#cbd5e1', '#334155', 1); ctx.fillStyle = '#fff'; circle(x + 3, y - 1.2, 1.1); ctx.fill();
    hhand(4, -g.r * 0.72, SKIN.claro);
  },
  top(g) {   // pelo rubio dorado peinado hacia atrás: base, líneas del peinado y puntas cortas en la nuca
    const r = g.r;
    for (const v of [-0.5, -0.17, 0.17, 0.5]) hpoly([[-r * 0.7, v * r - r * 0.16], [-r * 1.22, v * r * 1.15], [-r * 0.7, v * r + r * 0.16]], '#ca8a04', '#854d0e', 0.8);   // puntas de la nuca
    hair(r, '#eab308', 0.95, '#854d0e');
    ctx.strokeStyle = 'rgba(133,77,14,.75)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
    for (const v of [-0.62, -0.3, 0, 0.3, 0.62]) { ctx.beginPath(); ctx.moveTo(r * 0.22, v * r * 0.55); ctx.quadraticCurveTo(-r * 0.3, v * r * 0.95, -r * 0.82, v * r * 1.05); ctx.stroke(); }
    ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.38, r * 0.38, r * 0.12, -0.25, 0, TAU); ctx.fill();   // brillo
  },
  face(g) {   // ojos con mirada chulesca y barba de pocos días
    const r = g.r;
    ctx.fillStyle = 'rgba(68,64,60,.35)'; ctx.beginPath(); ctx.ellipse(r * 0.62, 0, r * 0.3, r * 0.52, 0, -1.4, 1.4); ctx.fill();
    for (const s of [-1, 1]) { hell(r * 0.48, s * r * 0.3, r * 0.13, r * 0.17, 0, '#1c1917'); ctx.fillStyle = '#fff'; circle(r * 0.52, s * r * 0.27, r * 0.05); ctx.fill(); }
    ctx.strokeStyle = '#854d0e'; ctx.lineWidth = 1.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.36, s * r * 0.48); ctx.lineTo(r * 0.6, s * r * 0.2); ctx.stroke(); }
  } };
// aura del jackpot: vapor de la técnica inversa (se regenera sin parar) y brillo dorado que late
function hqJackpotAura(Q, r, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const beat = 0.6 + 0.4 * Math.sin(t * 9);
  ctx.globalAlpha = 0.45 * beat; ctx.drawImage(rkGlowSpr(HQ_G), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2);
  ctx.globalAlpha = 0.35; ctx.drawImage(rkGlowSpr(HQ_S), -r * 1.8, -r * 1.8, r * 3.6, r * 3.6);
  ctx.restore();
  // bocanadas de vapor que suben y se abren (deterministas con el tiempo: el invitado ve lo mismo)
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const ph = (t * 0.9 + i / 7) % 1, a = i * 2.4 + Math.floor(t * 0.9 + i / 7) * 1.7, d = r * (0.7 + ph * 1.5), s = r * (0.35 + ph * 0.6);
    efBocanada(ctx, Math.cos(a) * d, Math.sin(a) * d, s * 1.5, ph, '#f1f5f9', 0.55, i);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- bola de pachinko (disparo)
AIB.hqball = {
  draw(b, x, y, a) {
    const g = ctx, r = b.ace ? 6 : 4.6;
    g.save(); g.globalCompositeOperation = 'lighter';
    const sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
    g.globalAlpha = b.ace ? 0.6 : 0.35; g.strokeStyle = `rgb(${b.ace ? HQ_G : HQ_S})`; g.lineWidth = r * 1.4; g.lineCap = 'round';   // estela
    g.beginPath(); g.moveTo(x - ux * 18, y - uy * 18); g.lineTo(x, y); g.stroke();
    if (b.ace) { g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(HQ_G), x - 16, y - 16, 32, 32); }
    g.restore();
    hcirc(x, y, r, b.ace ? '#facc15' : '#cbd5e1', b.ace ? '#854d0e' : '#334155', 1.1);   // bola de acero (o de oro)
    g.fillStyle = 'rgba(15,23,42,.35)'; g.beginPath(); g.arc(x + r * 0.25, y + r * 0.25, r * 0.65, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.32, 0, TAU); g.fill();
  },
  hit(b, e) {
    rkSparks(b.x, b.y, b.ace ? 10 : 4, b.ace ? 320 : 220, b.ace ? HQ_G : HQ_S);
    if (b.ace) { rkRing(b.x, b.y, 4, 46, 0.25, 3, HQ_G, 0); if (!RFX.some(o => o.k === 'hqword' && o.t < 0.45 && Math.abs(o.x - b.x) < 110 && Math.abs(o.y - b.y) < 60)) rfx({ k: 'hqword', x: b.x, y: b.y - 26, w: '¡REACH!', life: 0.6, rot: rand(-0.2, 0.2) }); }
  },
};

// ---------------------------------------------------------------- dominio: Idle Death Gamble
function hqDomain(life) {
  zones.push({ type: 'evoz', x: P.x, y: P.y, r: 330, t: 0, life, tick: 0, dps: 0, col: '#facc15', follow: true, fx: 'hqdom', seed: Math.random() * 100 });
  game.flash = Math.max(game.flash || 0, 0.12); game.shake = Math.max(game.shake, 8);
  rkRing(P.x, P.y, P.r, 330, 0.5, 6, HQ_G, 0); rkRing(P.x, P.y, P.r, 300, 0.4, 3, HQ_PK, 0);
  cutin('Expansión de dominio', '坐殺博徒 · Idle Death Gamble');
}
function hqPalo(g, k, x, y, s) {   // palos de la baraja: 0 pica, 1 corazón, 2 trébol, 3 diamante
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath();
  if (k === 3) { g.moveTo(0, -1); g.quadraticCurveTo(0.2, -0.3, 0.74, 0); g.quadraticCurveTo(0.2, 0.3, 0, 1); g.quadraticCurveTo(-0.2, 0.3, -0.74, 0); g.quadraticCurveTo(-0.2, -0.3, 0, -1); }
  else if (k === 1) { g.moveTo(0, 0.95); g.bezierCurveTo(-1.4, -0.1, -0.85, -1.1, 0, -0.42); g.bezierCurveTo(0.85, -1.1, 1.4, -0.1, 0, 0.95); }
  else { if (k === 0) { g.moveTo(0, -1); g.bezierCurveTo(1.35, 0, 0.8, 0.95, 0.1, 0.42); g.lineTo(-0.1, 0.42); g.bezierCurveTo(-0.8, 0.95, -1.35, 0, 0, -1); } else for (const [a, b] of [[0, -0.5], [-0.48, 0.14], [0.48, 0.14]]) { g.moveTo(a + 0.44, b); g.arc(a, b, 0.44, 0, TAU); } g.moveTo(-0.09, 0.1); g.lineTo(0.09, 0.1); g.quadraticCurveTo(0.12, 0.7, 0.42, 0.98); g.lineTo(-0.42, 0.98); g.quadraticCurveTo(-0.12, 0.7, -0.09, 0.1); }
  g.fill(); g.restore();
}
function hqSuelo() {   // moqueta de casino: escamas de abanico en verdes de tapete con filo dorado, y una rosa central con los cuatro palos
  return skSpr('hqsuelo', 900, (g, S) => {
    const m = S / 2, G = g.createRadialGradient(m, m, 20, m, m, m); G.addColorStop(0, '#1c7a5c'); G.addColorStop(0.6, '#0f5148'); G.addColorStop(1, '#0a2430'); g.fillStyle = G; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(m, m, m * 0.795, 0, TAU); g.clip();
    const w = 74; for (let r = 26; r >= -1; r--) for (let c = -1; c < 14; c++) { const x = c * w + (r & 1 ? w / 2 : 0), y = r * w / 2; g.globalAlpha = 1; g.fillStyle = (r + 60) % 4 < 2 ? 'rgba(20,104,78,.94)' : 'rgba(12,68,66,.94)'; g.beginPath(); g.arc(x, y, w / 2, 0, TAU); g.fill(); g.lineWidth = 1.8; g.strokeStyle = 'rgba(240,190,90,.62)'; g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(240,190,90,.3)'; for (const k of [0.72, 0.46]) { g.beginPath(); g.arc(x, y, w / 2 * k, 0, TAU); g.stroke(); } g.fillStyle = 'rgba(250,205,110,.5)'; g.beginPath(); g.arc(x, y - w * 0.1, 3, 0, TAU); g.fill(); }
    g.restore(); const V = g.createRadialGradient(m, m, m * 0.3, m, m, m * 0.8); V.addColorStop(0, 'rgba(20,2,20,0)'); V.addColorStop(1, 'rgba(2,14,20,.55)'); g.fillStyle = V; g.beginPath(); g.arc(m, m, m * 0.8, 0, TAU); g.fill();
    const R = m * 0.44; g.fillStyle = '#3a0c22'; g.strokeStyle = '#e8b64a'; g.lineWidth = 5; g.beginPath(); g.arc(m, m, R, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(m, m, R * 0.93, 0, TAU); g.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, l = i % 2 ? 0.62 : 0.9, b = TAU / 32; for (const [s, c] of [[-1, i % 2 ? '#a8651f' : '#f2c65c'], [1, i % 2 ? '#7a4414' : '#c08a2c']]) { g.fillStyle = c; g.beginPath(); g.moveTo(m, m); g.lineTo(m + Math.cos(a + s * b) * R * 0.36, m + Math.sin(a + s * b) * R * 0.36); g.lineTo(m + Math.cos(a) * R * l, m + Math.sin(a) * R * l); g.closePath(); g.fill(); } }
    for (let i = 0; i < 4; i++) { const a = -Math.PI / 4 + i * Math.PI / 2, x = m + Math.cos(a) * R * 0.66, y = m + Math.sin(a) * R * 0.66; g.fillStyle = '#fbf0d6'; g.strokeStyle = '#e8b64a'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 25, 0, TAU); g.fill(); g.stroke(); g.fillStyle = i % 2 ? '#c81e3c' : '#1c1420'; hqPalo(g, i, x, y, 15); }
  });
}
function hqRuleta() {   // corona de ruleta: 36 casillas rojas y negras y una verde, con tabiques de latón y número
  return skSpr('hqruleta', 900, (g, S) => {
    const m = S / 2, N = 37, r0 = m * 0.805, r1 = m * 0.965; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 25px system-ui, sans-serif';
    for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, q = g.createRadialGradient(m, m, r0, m, m, r1), C = i ? (i % 2 ? ['#6d0c1e', '#d42a44'] : ['#0c0a12', '#33303e']) : ['#0c5a34', '#26b069']; q.addColorStop(0, C[0]); q.addColorStop(1, C[1]); g.fillStyle = q; g.beginPath(); g.arc(m, m, r1, a, b); g.arc(m, m, r0, b, a, true); g.closePath(); g.fill();
      g.save(); g.translate(m + Math.cos((a + b) / 2) * m * 0.905, m + Math.sin((a + b) / 2) * m * 0.905); g.rotate((a + b) / 2 + Math.PI / 2); g.fillStyle = '#fff4dc'; g.fillText(String(i * 23 % 37), 0, 0); g.restore(); }
    for (let i = 0; i < N; i++) { const a = i / N * TAU; for (const [o, c, w] of [[0.004, 'rgba(40,16,4,.8)', 5], [0, '#f0c25a', 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(m + Math.cos(a + o) * r0, m + Math.sin(a + o) * r0); g.lineTo(m + Math.cos(a + o) * r1, m + Math.sin(a + o) * r1); g.stroke(); } }
    for (const [r, w] of [[r0, 9], [r1, 13], [m * 0.853, 3]]) { const q = g.createLinearGradient(0, 0, S, S); q.addColorStop(0, '#ffe9a8'); q.addColorStop(0.35, '#c8892c'); q.addColorStop(0.6, '#f6d27a'); q.addColorStop(1, '#7a4a14'); g.strokeStyle = 'rgba(30,8,8,.7)'; g.lineWidth = w + 4; g.beginPath(); g.arc(m, m, r, 0, TAU); g.stroke(); g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.arc(m, m, r, 0, TAU); g.stroke(); }
  });
}
SKZ.hqdom = function (z, x, y, fade) {
  const g = ctx, R = z.r * Math.min(1, z.t / 0.35), t = z.t, al = fade * Math.min(1, (z.life - z.t) / 0.4, 1);
  if (R < 4) return;
  g.save();
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
  g.globalAlpha = 0.94 * al; g.drawImage(hqSuelo(), x - R, y - R, R * 2, R * 2);
  g.save(); g.translate(x, y); g.rotate(t * 0.22); g.globalAlpha = al; g.drawImage(hqRuleta(), -R, -R, R * 2, R * 2); g.restore();
  for (let i = 0; i < (OPT.fx === 'bajo' ? 2 : 4); i++) {   // bolas de marfil que corren por la ruleta a contramano y botan entre tabiques
    const h = skHash(i, z.seed), v = -(2.1 - 0.3 * i), a = h * TAU + v * t, d = R * (0.845 - 0.018 * Math.abs(Math.sin(t * 7 + i * 2))), bo = Math.abs(Math.sin(t * 7 + i * 2)) * 5;
    for (let k = 6; k > 0; k--) { const b = a - v * k * 0.035, q = 11 - k; g.globalAlpha = 0.16 * al * (1 - k / 7); g.drawImage(cdSoft('255,244,220'), x + Math.cos(b) * d - q, y + Math.sin(b) * d - q, q * 2, q * 2); }
    const bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d; g.globalAlpha = 0.5 * al; g.fillStyle = '#1a0610'; g.beginPath(); g.arc(bx + 3 + bo * 0.5, by + 4 + bo, 6, 0, TAU); g.fill(); g.globalAlpha = al; hcirc(bx, by - bo * 0.4, 6.4, '#fff8e8', '#8a7458', 1); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(bx - 2, by - 2.2 - bo * 0.4, 1.9, 0, TAU); g.fill();
  }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  // marco de neón con bombillas que corren
  g.globalAlpha = 0.9 * al; g.strokeStyle = `rgb(${HQ_PK})`; g.lineWidth = 3; efCirc(g, x, y, R);
  g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${HQ_CY})`; g.lineWidth = 1.5; efCirc(g, x, y, R - 8);
  const n = 48, run = Math.floor(t * 18);
  for (let i = 0; i < n; i++) {
    const aa = i / n * TAU, on = (i + run) % 4 === 0, col = i % 2 ? HQ_G : HQ_PK;
    g.globalAlpha = al * (on ? 1 : 0.35); g.drawImage(rkGlowSpr(col), x + Math.cos(aa) * (R - 4) - 7, y + Math.sin(aa) * (R - 4) - 7, 14, 14);
  }
  g.restore();
  // rótulo del dominio arriba del tablero
  g.save(); g.globalAlpha = al; g.font = '900 22px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 5; g.strokeStyle = '#3b0764'; g.strokeText('坐殺博徒', x, y - R + 26);
  g.fillStyle = (Math.floor(t * 6) % 2) ? '#fde047' : '#f9a8d4'; g.fillText('坐殺博徒', x, y - R + 26);
  g.restore();
};

// ---------------------------------------------------------------- rótulos
aiReg('hq', {
  air(o, f, x, y, g) {
    if (o.k !== 'hqword') return;
    g.save();
    const s = rkBack(Math.min(1, f * 6)), al = f > 0.65 ? 1 - (f - 0.65) / 0.35 : 1;
    g.translate(x, y - f * 12); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = al;
    g.font = '900 15px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 4; g.strokeStyle = '#7c2d12'; g.strokeText(o.w, 0, 0); g.fillStyle = '#fde047'; g.fillText(o.w, 0, 0);
    g.restore();
  },
});
