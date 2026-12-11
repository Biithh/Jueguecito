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
    ctx.globalAlpha = 0.32 * Math.sin(ph * Math.PI); ctx.fillStyle = '#f1f5f9';
    ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU); ctx.fill();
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
    if (b.ace) { rkRing(b.x, b.y, 4, 46, 0.25, 3, HQ_G, 0); rfx({ k: 'hqword', x: b.x, y: b.y - 26, w: '¡REACH!', life: 0.6, rot: rand(-0.2, 0.2) }); }
  },
};

// ---------------------------------------------------------------- dominio: Idle Death Gamble
function hqDomain(life) {
  zones.push({ type: 'evoz', x: P.x, y: P.y, r: 330, t: 0, life, tick: 0, dps: 0, col: '#facc15', follow: true, fx: 'hqdom', seed: Math.random() * 100 });
  game.flash = Math.max(game.flash || 0, 0.12); game.shake = Math.max(game.shake, 8);
  rkRing(P.x, P.y, P.r, 330, 0.5, 6, HQ_G, 0); rkRing(P.x, P.y, P.r, 300, 0.4, 3, HQ_PK, 0);
  banner('Expansión de dominio', '坐殺博徒 · Idle Death Gamble');
}
function hqPins() {   // clavos del tablero de pachinko (sprite pre-dibujado)
  return skSpr('hqpins', 160, (g, S) => {
    for (let row = 0; row < 10; row++) for (let col = 0; col < 10; col++) {
      const x = col * 16 + (row % 2 ? 8 : 0) + 4, y = row * 16 + 4;
      g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x + 1, y + 1, 2.2, 0, TAU); g.fill();
      g.fillStyle = '#cbd5e1'; g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 0.6, y - 0.6, 0.8, 0, TAU); g.fill();
    }
  });
}
SKZ.hqdom = function (z, x, y, fade) {
  const g = ctx, R = z.r * Math.min(1, z.t / 0.35), t = z.t, al = fade * Math.min(1, (z.life - z.t) / 0.4, 1);
  if (R < 4) return;
  g.save();
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
  g.globalAlpha = 0.72 * al; g.fillStyle = '#0b0f1a'; g.fillRect(x - R, y - R, R * 2, R * 2);   // tablero oscuro
  g.globalAlpha = 0.55 * al; const S = hqPins(); for (let xx = x - R; xx < x + R; xx += 160) for (let yy = y - R; yy < y + R; yy += 160) g.drawImage(S, xx, yy);   // clavos
  // bolas que caen por el tablero rebotando entre los clavos (posiciones deterministas)
  for (let i = 0; i < 18; i++) {
    const ph = (t * 0.55 + i / 18 + skHash(i, z.seed) * 0.3) % 1, bx = x + (skHash(i, z.seed + 1) - 0.5) * R * 1.6 + Math.sin(ph * 30 + i) * 6, by = y - R + ph * R * 2;
    g.globalAlpha = al * Math.min(1, ph * 6, (1 - ph) * 6); hcirc(bx, by, 3.2, '#cbd5e1', '#334155', 0.8); g.fillStyle = '#fff'; g.fillRect(bx - 1.5, by - 1.5, 1.2, 1.2);
  }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  // marco de neón con bombillas que corren
  g.globalAlpha = 0.9 * al; g.strokeStyle = `rgb(${HQ_PK})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
  g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${HQ_CY})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, R - 8, 0, TAU); g.stroke();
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
