'use strict';
// =============================================================== D.Va (Overwatch) — id `pilota`
//  · Ficha: el MEKA rosa y blanco visto desde arriba (caparazón redondeado, conejito rosa en el frontal, cabina con
//    D.Va dentro, dos cañones de fusión y dos turbinas en la espalda que se encienden en azul). A pie: D.Va con su
//    melena castaña, los auriculares blancos con las orejeras rosas, el traje azul y la pistola de luz rosa.
//  · Propulsores (clic derecho): las turbinas sueltan llama azul y estelas.
//  · Matriz de defensa (C): cono rosa con rejilla de hexágonos delante del mecha que se come las balas enemigas.
//  · Autodestrucción (ulti): el conejito parpadea, «¡NERF THIS!» y explosión rosa con anillos.
// Campos sincronizados: mechOn, dvMx (matriz). Prefijo `dv`.
const DV_P = '236,72,153', DV_PL = '249,168,212', DV_B = '96,165,250', DV_BW = '191,219,254', DV_W = '255,255,255';
const DV_MX_T = 2, DV_MX_R = 250, DV_MX_ARC = 0.55;   // matriz: duración (la misma que el escudo de antes), alcance y medio ángulo

// ---------------------------------------------------------------- conejito del logo (visto de frente, en el frontal del MEKA)
function dvBunny(x, y, s, col, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, 0.6 * s, 2.6 * s, 2.2 * s, 0, 0, TAU); ctx.fill();   // cabeza
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * 1.3 * s, -2.4 * s, 0.85 * s, 2.3 * s, sg * 0.22, 0, TAU); ctx.fill(); }   // orejas
  ctx.fillStyle = '#fff'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * 1 * s, 0.4 * s, 0.45 * s, 0, TAU); ctx.fill(); }   // ojos
  ctx.restore();
}

// ---------------------------------------------------------------- ficha (sustituye al dibujo antiguo de la Pilota)
function dvDraw(c, x, y, a, o) {
  const t = o.t || 0, recoil = o.recoil || 0, mech = o.mech !== false, Q = o.pl, hurt = o.hurtFlash > 0;
  if (!mech) { drawHero(DVA_PIE, x, y, a, o); return; }   // a pie: ficha propia (133-fichas2.js)
  const cs = Math.cos(a), sn = Math.sin(a), px = -sn, py = cs, step = Math.sin(t * 9) * (o.moving ? 5 : 0);
  // sombra en el suelo
  ctx.save(); ctx.globalAlpha *= 0.6; ctx.drawImage(cdSoft('0,0,0'), x - 34, y - 24, 76, 64); ctx.restore();
  const lx = -(cs * 0.55 + sn * 0.83), ly = sn * 0.55 - cs * 0.83, T = hurt ? ['#fff1f1', '#fecaca', '#d97a7a', '#8f3b3b'] : ['#ffffff', '#e9eef7', '#a9b4cb', '#5f6b86'];   // la luz viene siempre de arriba a la izquierda, gire hacia donde gire
  // patas (las garras del MEKA asoman por debajo)
  for (const sg of [-1, 1]) {
    const fx = x + px * sg * 14 + cs * step * sg, fy = y + py * sg * 14 + sn * step * sg;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(a);
    hell(2, 0, 10, 6.5, 0, '#475569', '#0f172a', 1.5); hell(7, 0, 3.5, 5, 0, `rgb(${DV_P})`);
    ctx.restore();
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  // turbinas de la espalda (con llama azul al moverse o en los propulsores)
  const boost = Q && Q.dash ? 1 : o.dash ? 1 : 0;
  for (const sg of [-1, 1]) {
    const yy = sg * 10; hcirc(-21, yy, 8.2, dvBola(-21, yy, 8.2, lx, ly, ['#b9c4d8', '#5d6a84', '#2b3448', '#121826']), '#0c111d', 1.6); hcirc(-21, yy, 5.7, '#070b14', '#8793ab', 0.9);
    ctx.save(); ctx.translate(-21, yy); ctx.rotate(t * (boost ? 30 : 6) * sg); for (let k = 0; k < 7; k++) { ctx.rotate(TAU / 7); ctx.fillStyle = k % 2 ? '#9fb0cc' : '#6d7c98'; ctx.beginPath(); ctx.moveTo(1, -0.5); ctx.quadraticCurveTo(3.6, -2.2, 5.2, -0.4); ctx.quadraticCurveTo(3.4, 0.4, 1, 0.8); ctx.fill(); } ctx.restore();
    hcirc(-21, yy, 1.8, `rgb(${DV_P})`, '#5b1238', 0.5); ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1; const la = Math.atan2(ly, lx); ctx.beginPath(); ctx.arc(-21, yy, 7, la - 0.7, la + 0.7); ctx.stroke();
  }
  if (o.moving || boost) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const sg of [-1, 1]) {
      const L = boost ? 26 + Math.sin(t * 50 + sg) * 4 : 9 + Math.sin(t * 30 + sg) * 2, yy = sg * 10;
      ctx.globalAlpha = boost ? 0.9 : 0.55; ctx.drawImage(rkGlowSpr(DV_B), -30 - L * 0.5, yy - 10, L + 14, 20);
      ctx.fillStyle = `rgb(${DV_B})`; ctx.beginPath(); ctx.moveTo(-26, yy - 4.5); ctx.quadraticCurveTo(-26 - L * 0.6, yy - 3, -26 - L, yy); ctx.quadraticCurveTo(-26 - L * 0.6, yy + 3, -26, yy + 4.5); ctx.fill();
      ctx.fillStyle = `rgb(${DV_BW})`; ctx.beginPath(); ctx.moveTo(-26, yy - 2.2); ctx.quadraticCurveTo(-26 - L * 0.4, yy - 1.4, -26 - L * 0.55, yy); ctx.quadraticCurveTo(-26 - L * 0.4, yy + 1.4, -26, yy + 2.2); ctx.fill();
    }
    ctx.restore();
  }
  // cañones de fusión (los brazos): tubos blancos con anillos rosas y boca de tres cañones; retroceden por turnos
  for (const sg of [-1, 1]) {
    const back = recoil * (o.swing === sg ? 6 : 2), yy = sg * 16, tubo = (y0, h, C) => { const G = ctx.createLinearGradient(0, y0, 0, y0 + h), u = clamp(0.5 + ly * 0.34, 0.14, 0.86); G.addColorStop(0, C[2]); G.addColorStop(u * 0.55, C[1]); G.addColorStop(u, C[0]); G.addColorStop(u + (1 - u) * 0.45, C[1]); G.addColorStop(1, C[3]); return G; };
    ctx.save(); ctx.globalAlpha *= 0.35; ctx.drawImage(cdSoft('0,0,0'), -2, yy - 7, 46, 22); ctx.restore();
    hrect(2 - back, yy - 6.4, 30, 12.8, tubo(yy - 6.4, 12.8, T), '#161d2e', 1.7, 5.5);
    for (const [u, w] of [[8.5, 4.6], [22, 2.8]]) hrect(u - back, yy - 6.9, w, 13.8, tubo(yy - 6.9, 13.8, ['#ffc3e0', `rgb(${DV_P})`, '#b32a72', '#6d1346']), '#4d0f33', 0.7, 1);
    ctx.strokeStyle = 'rgba(40,52,78,.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); for (const u of [15.5, 18]) { ctx.moveTo(u - back, yy - 3.2); ctx.lineTo(u - back, yy + 3.2); } ctx.stroke();
    hrect(30.5 - back, yy - 5.4, 6.5, 10.8, tubo(yy - 5.4, 10.8, ['#8d9ab4', '#46526b', '#1f2738', '#0b0f1a']), '#0b0f1a', 1.1, 2);
    for (const k of [-3.2, 0, 3.2]) hrect(36.6 - back, yy + k - 1.35, 3.4, 2.7, tubo(yy + k - 1.35, 2.7, ['#a9b5cc', '#4b5670', '#232b3d', '#0b0f1a']), '#0b0f1a', 0.6, 1);
    if (recoil > 0.35) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = recoil * 0.8; ctx.drawImage(cdSoft('255,130,200'), 30 - back, yy - 10, 22, 20); ctx.restore(); }
  }
  // caparazón: chapa blanca abombada, con las cachas rosas, juntas y tornillos
  const cas = k => { ctx.beginPath(); ctx.moveTo(18 * k, -12 * k); ctx.quadraticCurveTo(22 * k, 0, 18 * k, 12 * k); ctx.quadraticCurveTo(10 * k, 20 * k, -6 * k, 19 * k); ctx.quadraticCurveTo(-21 * k, 17 * k, -21 * k, 0); ctx.quadraticCurveTo(-21 * k, -17 * k, -6 * k, -19 * k); ctx.quadraticCurveTo(10 * k, -20 * k, 18 * k, -12 * k); ctx.closePath(); };
  cas(1); ctx.fillStyle = dvBola(0, 0, 23, lx, ly, T); ctx.fill(); ctx.strokeStyle = '#161d2e'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.save(); ctx.clip();
  for (const sg of [-1, 1]) { const G = ctx.createLinearGradient(0, sg * 12, 0, sg * 20), claro = -ly * -sg > 0.15; G.addColorStop(0, claro ? '#ffa3d0' : `rgb(${DV_P})`); G.addColorStop(0.5, claro ? `rgb(${DV_P})` : '#c23580'); G.addColorStop(1, claro ? '#b32a72' : '#6d1346'); ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(-24, sg * 12.6); ctx.quadraticCurveTo(-4, sg * 17, 19, sg * 13); ctx.lineTo(20, sg * 24); ctx.lineTo(-24, sg * 24); ctx.fill(); ctx.strokeStyle = 'rgba(70,14,46,.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-24, sg * 12.6); ctx.quadraticCurveTo(-4, sg * 17, 19, sg * 13); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(52,64,92,.42)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(8.5, -13.5); ctx.quadraticCurveTo(10.6, 0, 8.5, 13.5); ctx.moveTo(-16.5, -12); ctx.quadraticCurveTo(-18.2, 0, -16.5, 12); ctx.stroke();
  ctx.fillStyle = '#5a6682'; for (const [u, v] of [[6.4, -10.6], [6.4, 10.6], [-14.6, -10.2], [-14.6, 10.2]]) { circleEn(ctx, u, v, 0.75); ctx.fill(); }
  cas(0.93); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.1; ctx.save(); const la0 = Math.atan2(ly, lx); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 40, la0 - 0.75, la0 + 0.75); ctx.clip(); cas(0.93); ctx.stroke(); ctx.restore();
  ctx.restore();
  // placa frontal con el conejito
  { const G = ctx.createLinearGradient(11, 0, 21, 0); G.addColorStop(0, '#ff8cc4'); G.addColorStop(0.5, `rgb(${DV_P})`); G.addColorStop(1, '#a62467'); hpoly([[10.6, -9], [19.4, -6.4], [20.8, 0], [19.4, 6.4], [10.6, 9]], G, '#5b1238', 1.2); ctx.strokeStyle = 'rgba(255,220,238,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(11.8, -7.6); ctx.lineTo(11.8, 7.6); ctx.stroke(); }
  dvBunny(16, 0, 1.25, '#fff5fa', Math.PI / 2);
  // cabina abierta por arriba: reborde rosa acolchado, tablero encendido y D.Va sentada (melena castaña y orejeras rosas)
  hrect(-15.4, -10.2, 22, 20.4, dvBola(-4.5, 0, 15, lx, ly, ['#ffc8e2', `rgb(${DV_P})`, '#b32a72', '#7a1a50']), '#4d0f33', 1.3, 7.5);
  hrect(-12.8, -7.8, 16.8, 15.6, '#0d1322', '#3a0c28', 1, 5.4); { const G = ctx.createLinearGradient(-12, 0, 4, 0); G.addColorStop(0, '#26304a'); G.addColorStop(1, '#0a0f1c'); hrect(-11.8, -6.8, 14.8, 13.6, G, null, 0, 4.6); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.12 * Math.sin(t * 4); ctx.drawImage(cdSoft('110,220,255'), -3, -8, 12, 16); ctx.restore(); hrect(1.2, -4.8, 1.8, 9.6, '#8fe9ff', null, 0, 0.8);
  hell(-7.6, 0, 5.2, 4.9, 0, '#3a2318'); hcirc(-4.8, 0, 4.5, dvBola(-4.8, 0, 4.5, lx, ly, ['#a9735a', '#6b4431', '#432818', '#24140b']), '#1d0f08', 0.9);
  ctx.strokeStyle = 'rgba(255,214,190,.35)'; ctx.lineWidth = 0.6; for (const v of [-2, 0, 2]) { ctx.beginPath(); ctx.moveTo(-1.6, v * 0.7); ctx.quadraticCurveTo(-5, v * 1.1, -9.6, v * 1.3); ctx.stroke(); }
  ctx.strokeStyle = '#f4f7fd'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-4.4, -4.4); ctx.quadraticCurveTo(-3.4, 0, -4.4, 4.4); ctx.stroke(); for (const sg of [-1, 1]) hcirc(-4.5, sg * 4.7, 1.8, dvBola(-4.5, sg * 4.7, 1.8, lx, ly, ['#ffd0e6', `rgb(${DV_P})`, '#a62467', '#6d1346']), '#4d0f33', 0.5);
  ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-10.4, -6.2); ctx.quadraticCurveTo(-4, -7.4, 1.6, -6.2); ctx.stroke(); ctx.globalAlpha *= 0.4; ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(-3, 6.4); ctx.stroke(); ctx.restore();   // reflejo del cristal
  ctx.restore();
  if (Q && Q.dvMx > 0) dvDrawMatrix(Q, x, y, a, t);
  if (o.blink) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; circle(x, y, 24); ctx.fill(); ctx.globalAlpha = 1; }
}
function dvBola(x, y, R, lx, ly, C) {   // degradado de volumen: claro donde da la luz (lx, ly) y oscuro por el canto contrario
  const G = ctx.createRadialGradient(x + lx * R * 0.5, y + ly * R * 0.5, R * 0.05, x, y, R * 1.12); G.addColorStop(0, C[0]); G.addColorStop(0.45, C[1]); G.addColorStop(0.82, C[2]); G.addColorStop(1, C[3]); return G;
}
// ---------------------------------------------------------------- Matriz de defensa (C)
function dvMatrix() {
  P.shield = Math.max(P.shield || 0, DV_MX_T);   // igual que antes: 2 s sin recibir daño
  P.dvMx = DV_MX_T; sfx('shield');
  if (P.mechOn) rkGlow(P.x + Math.cos(P.angle) * 24, P.y + Math.sin(P.angle) * 24, 40, 0.2, DV_P);
}
function dvTick(dt) {
  if (!(P.dvMx > 0)) return;
  P.dvMx = Math.max(0, P.dvMx - dt);
  // se come las balas enemigas que entran en el cono
  const ox = P.x + Math.cos(P.angle) * 20, oy = P.y + Math.sin(P.angle) * 20, R = P.mechOn ? DV_MX_R : DV_MX_R * 0.6;
  for (const b of ebullets) {
    if (b.dead) continue; const dx = b.x - ox, dy = b.y - oy, d = Math.hypot(dx, dy); if (d > R) continue;
    let da = Math.atan2(dy, dx) - P.angle; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > DV_MX_ARC) continue;
    b.dead = true; b.life = 0;
    rfx({ k: 'dvhex', x: b.x, y: b.y, life: 0.3, a: Math.random() * TAU });
  }
}
function dvPanal(n) {   // la pared de luz: placas hexagonales en abanico. n = -1, todas; 0-2, un tercio de ellas encendidas (se turnan)
  return skSpr('dvpanal' + n, 290, (g, S) => {
    const r = 12.5, w = r * Math.sqrt(3), oy = S / 2; g.lineJoin = 'round';
    const hex = (cx, cy, q) => { g.beginPath(); for (let k = 0; k < 6; k++) { const aa = Math.PI / 6 + k * TAU / 6; g.lineTo(cx + Math.cos(aa) * q, cy + Math.sin(aa) * q); } g.closePath(); };
    for (let row = -7; row <= 7; row++) for (let col = 0; col < 13; col++) {
      const x = col * w + (row & 1 ? w / 2 : 0) + 8, y = row * r * 1.5, d = Math.hypot(x, y), a = Math.abs(Math.atan2(y, x)), id = col * 17 + row * 31 + 400; if (d < 20 || d > DV_MX_R - 6 || a > DV_MX_ARC + 0.02) continue;
      const lejos = clamp((d - 20) / (DV_MX_R - 60), 0, 1), borde = d > DV_MX_R - 32 ? 1 : 0, s = srnd(id, 1171), X = 10 + x, Y = oy + y;
      if (n >= 0) { if (Math.floor(srnd(id, 1172) * 3) !== n) continue; hex(X, Y, r - 2.4); g.fillStyle = `rgba(255,190,226,${(0.1 + 0.3 * lejos).toFixed(3)})`; g.fill(); continue; }
      const al = 0.1 + 0.3 * lejos + 0.1 * s + borde * 0.16, q = g.createLinearGradient(X - r, Y - r, X + r, Y + r); q.addColorStop(0, `rgba(255,150,208,${al.toFixed(3)})`); q.addColorStop(0.5, `rgba(226,58,142,${al.toFixed(3)})`); q.addColorStop(1, `rgba(150,28,112,${al.toFixed(3)})`);
      hex(X, Y, r - 1.3); g.fillStyle = q; g.fill(); g.strokeStyle = `rgba(255,206,234,${(0.18 + 0.5 * lejos + borde * 0.25).toFixed(3)})`; g.lineWidth = borde ? 2 : 1.1; g.stroke();
      g.strokeStyle = `rgba(255,255,255,${(0.1 + 0.4 * lejos).toFixed(3)})`; g.lineWidth = 1.2; g.beginPath(); for (let k = 3; k <= 5; k++) { const aa = Math.PI / 6 + k * TAU / 6 - TAU / 6; g.lineTo(X + Math.cos(aa) * (r - 3.2), Y + Math.sin(aa) * (r - 3.2)); } g.stroke();   // canto que da a la luz
    }
  });
}
function dvDrawMatrix(Q, x, y, a, t) {
  const left = Q.dvMx, k = Math.min(1, (DV_MX_T - left) / 0.12, left / 0.2), R = (Q.mechOn ? DV_MX_R : DV_MX_R * 0.6) * (0.4 + 0.6 * Math.min(1, (DV_MX_T - left) / 0.15)), e = R / DV_MX_R, low = OPT.fx === 'bajo';
  const pon = (n, al) => { const q = dvPanal(n); ctx.globalAlpha = al * k; ctx.drawImage(q, -10 * e, -145 * e, 290 * e, 290 * e); };
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.translate(20, 0); pon(-1, 1);
  ctx.globalCompositeOperation = 'lighter'; if (!low) for (let n = 0; n < 3; n++) pon(n, 0.12 + 0.55 * Math.pow(Math.max(0, Math.sin(t * 5.2 + n * TAU / 3)), 3));
  for (let i = 0; i < (low ? 1 : 2); i++) {   // el barrido: una franja de placas que se enciende al pasar hacia fuera
    const u = (t * 0.95 + i / 2) % 1, r1 = 24 + u * (R - 24), r0 = Math.max(0, r1 - 40 * e); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r1, -0.7, 0.7); ctx.arc(0, 0, r0, 0.7, -0.7, true); ctx.closePath(); ctx.clip(); pon(-1, 0.75 * Math.sin(u * Math.PI)); ctx.restore();
  }
  for (const s of [-1, 1]) {   // los dos haces que tensan la pared, desde los emisores del mecha
    const c = Math.cos(DV_MX_ARC) * R, d = Math.sin(DV_MX_ARC) * R * s, q = ctx.createLinearGradient(0, 0, c, d); q.addColorStop(0, `rgba(${DV_PL},.95)`); q.addColorStop(0.5, `rgba(${DV_P},.4)`); q.addColorStop(1, `rgba(${DV_PL},.75)`); ctx.globalAlpha = k; ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(-2, 5 * s); ctx.lineTo(c, d - 1.6 * s); ctx.lineTo(c + 1, d + 1.2 * s); ctx.lineTo(-2, 8.5 * s); ctx.fill();
    ctx.drawImage(rkGlowSpr(DV_P), -13, 6 * s - 13, 26, 26); ctx.globalAlpha = 0.8 * k; ctx.drawImage(rkGlowSpr(DV_P), c - 11, d - 11, 22, 22);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- partículas propias
aiReg('dv', {
  ground(o, f, x, y, g) { if (o.k === 'dvres') dvResto(o, x, y, g); },
  air(o, f, x, y, g) {
    if (o.k !== 'dvhex' && o.k !== 'dvnerf' && o.k !== 'dvwarn') return;
    g.save(); dvAir(o, f, x, y, g); g.restore();   // cada efecto deja el lienzo como estaba
  },
});
function dvAir(o, f, x, y, g) {
    if (o.k === 'dvhex') {   // bala absorbida: hexágono que se ilumina y se deshace
      g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f;
      g.drawImage(rkGlowSpr(DV_P), -14, -14, 28, 28);
      const r = 5 + f * 8; g.strokeStyle = `rgb(${DV_PL})`; g.lineWidth = 2 * (1 - f) + 0.5; g.beginPath();
      for (let k = 0; k < 6; k++) { const aa = k * TAU / 6; g.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } g.closePath(); g.stroke();
    } else if (o.k === 'dvnerf') {   // «¡NERF THIS!» que salta sobre el mecha
      const s = rkBack(Math.min(1, f * 6)), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
      g.translate(x, y - f * 10); g.rotate(-0.08); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 24px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 6; g.strokeStyle = '#500724'; g.strokeText('¡NERF THIS!', 0, 0); g.fillStyle = '#fdf2f8'; g.fillText('¡NERF THIS!', 0, 0);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.5; g.fillStyle = `rgb(${DV_P})`; g.fillText('¡NERF THIS!', 0, 0);
      dvBunnyG(g, -96, 0, 2.2);
    } else if (o.k === 'dvwarn') {   // el MEKA a punto de estallar: anillo rojo que se cierra y conejito que late
      const R = o.R * (1 - f) + 30 * f, beat = 0.5 + 0.5 * Math.sin(o.t * (10 + f * 30));
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.35 + 0.35 * beat; g.strokeStyle = '#f43f5e'; g.lineWidth = 3; efAlcance(g, x, y, R, 1.4);
      g.globalAlpha = 0.12 + 0.18 * beat; g.drawImage(rkGlowSpr(DV_P), x - o.R * 0.5, y - o.R * 0.5, o.R, o.R);
      g.globalAlpha = 0.6 + 0.4 * beat; dvBunnyG(g, x, y - 40, 2 + beat * 0.6);
      const u = clamp((o.t - 0.7) / 1.5, 0, 1), low = OPT.fx === 'bajo'; if (u > 0) {   // el núcleo se sobrecarga: traga luz del suelo, revienta por las juntas y salta en chispazos
        g.save(); g.translate(x, y); const N = 34 + 80 * u * u; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8 * u; g.drawImage(cdSoft(DV_P), -N * 1.3, -N * 1.3, N * 2.6, N * 2.6); g.globalAlpha = u * u; g.drawImage(cdSoft('255,236,247'), -N * 0.7, -N * 0.7, N * 1.4, N * 1.4); efHaces(g, 70 + 170 * u * u, low ? 5 : 11, '255,176,222', DV_W, 0.6 + 1.5 * u, o.t * 0.7);
        g.fillStyle = '#ffe1f1'; for (let i = 0; i < (low ? 8 : 22); i++) { const q = (srnd(i, 1181) + o.t * (0.9 + 0.8 * srnd(i, 1182))) % 1, a = srnd(i, 1183) * TAU + q * 0.5, d = 30 + (1 - q) * (90 + 110 * srnd(i, 1184)), L = 8 + 26 * q; g.save(); g.rotate(a); g.globalAlpha = u * Math.sin(q * Math.PI) * 0.9; g.beginPath(); g.moveTo(d, -1.7); g.lineTo(d + L, 0); g.lineTo(d, 1.7); g.quadraticCurveTo(d - 3, 0, d, -1.7); g.fill(); g.restore(); }
        g.restore(); const n = Math.floor(o.t * 15); for (let i = 0; i < (low ? 1 : 1 + Math.floor(u * 3)); i++) { const a = srnd(n + i * 9, 1185) * TAU, b = a + (srnd(n + i * 9, 1186) - 0.5) * 1.6, r1 = 34 + 46 * u * srnd(n + i, 1187); efRelamp(g, x + Math.cos(a) * 17, y + Math.sin(a) * 17, x + Math.cos(b) * r1, y + Math.sin(b) * r1, DV_PL, n + i * 5, 0.9 * u, 2.6); }
      }
    }
}
const DV_TROZOS = [[0, 0.95, 0, 20], [1.0, 2.1, 0, 19], [2.15, 3.3, 0, 21], [3.35, 4.7, 0, 20], [4.75, 6.25, 0, 19], [-0.45, 0.4, 19, 52], [0.45, 1.25, 20, 50], [1.3, 2.3, 18, 48], [2.35, 3.1, 20, 50], [3.15, 3.95, 20, 50], [4.0, 5.0, 18, 48], [5.05, 5.8, 20, 50]];   // cómo se parte el MEKA: [ángulo, ángulo, radio, radio]
function dvTrozo(i) {   // un pedazo del propio MEKA, con el corte mellado, chamuscado y el metal a la vista
  return skSpr('dvtrozo' + i, 120, (g, S) => {
    const M = skSpr('dvmeka', 240, (h, W) => { h.setTransform(1.6, 0, 0, 1.6, W / 2, W / 2); withCtx(h, () => dvDraw(CHARS.find(q => q.id === 'pilota'), 0, 0, 0, { t: 0, mech: true })); });
    const [a0, a1, r0, r1] = DV_TROZOS[i], am = (a0 + a1) / 2, rm = (r0 * 0.4 + r1 * 0.6) * 0.86, cx = Math.cos(am) * rm * 1.6, cy = Math.sin(am) * rm * 1.6, P2 = [], pt = (a, r) => P2.push([Math.cos(a) * r * 1.6 - cx + S / 2, Math.sin(a) * r * 1.6 - cy + S / 2]);
    for (let k = 0; k <= 6; k++) pt(a0 + (a1 - a0) * k / 6, r1); for (let k = 5; k > 0; k--) pt(a1 + (srnd(i * 9 + k, 1191) - 0.5) * 0.22, r0 + (r1 - r0) * k / 6); for (let k = 0; k <= 3; k++) pt(a1 + (a0 - a1) * k / 3, r0 + srnd(i * 9 + k, 1192) * 5); for (let k = 1; k < 6; k++) pt(a0 + (srnd(i * 9 + k, 1193) - 0.5) * 0.22, r0 + (r1 - r0) * k / 6);
    const c = document.createElement('canvas'); c.width = c.height = S; const h = c.getContext('2d'); h.beginPath(); P2.forEach(q => h.lineTo(q[0], q[1])); h.closePath(); h.save(); h.clip(); h.drawImage(M, S / 2 - cx - 120, S / 2 - cy - 120); h.restore();
    h.globalCompositeOperation = 'source-atop'; h.lineJoin = 'round'; h.beginPath(); P2.slice(7).forEach(q => h.lineTo(q[0], q[1])); h.strokeStyle = 'rgba(24,14,20,.7)'; h.lineWidth = 6; h.stroke(); h.strokeStyle = '#aab4c6'; h.lineWidth = 1.8; h.stroke(); for (let k = 0; k < 5; k++) { const X = S * (0.25 + 0.5 * srnd(i * 5 + k, 1194)), Y = S * (0.25 + 0.5 * srnd(i * 5 + k, 1195)), q = 7 + 9 * srnd(i * 5 + k, 1196); h.globalAlpha = 0.4; h.drawImage(cdSoft('20,12,16'), X - q, Y - q, q * 2, q * 2); h.globalAlpha = 1; }
    for (const [X, Y] of [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]]) g.drawImage(c, X, Y); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1c1218'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0);
  });
}
function dvResto(o, x, y, g) {   // los pedazos salen volando, botan, y se quedan un rato humeando en el suelo
  const t = o.t, T = 0.55 + 0.25 * srnd(o.i, 1201), u = Math.min(1, t / T), D = o.R * (0.3 + 0.5 * srnd(o.i, 1202)), a = o.a + (DV_TROZOS[o.i][0] + DV_TROZOS[o.i][1]) / 2 + (srnd(o.i, 1203) - 0.5) * 0.5, b = clamp((t - T) / 0.3, 0, 1), d = 14 + D * easeOut(u) * 0.94 + D * 0.06 * b, h = u < 1 ? 80 * Math.sin(u * Math.PI) : b < 1 ? 11 * Math.sin(b * Math.PI) : 0;
  const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, rot = o.a + (1 - Math.pow(1 - (u * 0.85 + b * 0.15), 2)) * (srnd(o.i, 1204) - 0.5) * 11, al = Math.min(1, (o.life - t) / 1.2), S = 128 * (1 + h * 0.004), q = 27 + h * 0.12;
  if (!cdSee(o.x + X - x, o.y + Y - y, 60)) return;
  g.globalAlpha = 0.55 * al * (1 - h * 0.006); g.drawImage(cdSoft('0,0,0'), X - q + h * 0.35, Y - q * 0.8 + h * 0.4, q * 2, q * 1.7); g.save(); g.translate(X, Y - h); g.rotate(rot); g.globalAlpha = al; g.drawImage(dvTrozo(o.i), -S / 2, -S / 2, S, S);
  const cal = Math.max(0, 1 - t / 2.6); if (cal > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * cal * al; g.drawImage(rkGlowSpr('255,120,60'), -17, -17, 34, 34); } g.restore();
  if (OPT.fx !== 'bajo' && o.i % 3 === 0 && u >= 1) { g.globalAlpha = al; ftSmoke(g, X, Y - 4, game.t, '58,50,58', 0.42, o.i * 0.13); }
}
function dvBunnyG(g, x, y, s) {   // conejito brillante (para los rótulos)
  g.save(); g.translate(x, y); g.fillStyle = `rgb(${DV_P})`;
  g.beginPath(); g.ellipse(0, 0.6 * s, 2.6 * s, 2.2 * s, 0, 0, TAU); g.fill();
  for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * 1.3 * s, -2.4 * s, 0.85 * s, 2.3 * s, sg * 0.22, 0, TAU); g.fill(); }
  g.fillStyle = '#fff'; for (const sg of [-1, 1]) { g.beginPath(); g.arc(sg * s, 0.4 * s, 0.45 * s, 0, TAU); g.fill(); }
  g.restore();
}
// efectos de la autodestrucción y de los propulsores (los llama 08-personajes2.js)
function dvSelfDestructFx(x, y, R) {
  rfx({ k: 'dvnerf', x, y: y - 60, life: 1.6 }); rfx({ k: 'dvwarn', x, y, R, life: 2.2 });
}
function dvBoomFx(x, y, R, ang = 0) {
  rkGlow(x, y, R * 0.9, 0.5, DV_P); rkGlow(x, y, R * 0.4, 0.3, DV_W);
  rkRing(x, y, 20, R * 1.2, 0.7, 8, DV_P, 0); rkRing(x, y, 10, R * 0.8, 0.5, 4, DV_PL, 0); rkRing(x, y, 10, R * 1.4, 0.9, 2, DV_W, 0);
  rkSparks(x, y, 30, 700, DV_PL);
  for (let i = 0; i < 10; i++) { const aa = Math.random() * TAU; rkChunk(x, y, aa, rand(200, 420), i % 2 ? '#f8fafc' : '#ec4899'); }
  if (R > 200) for (let i = 0; i < DV_TROZOS.length; i++) kfx({ k: 'dvres', x, y, i, R, a: ang, life: 6.5 });   // autodestrucción: lo que queda del MEKA
}
function dvBoostFx() {   // estela azul de las turbinas
  const a = P.angle, px = -Math.sin(a), py = Math.cos(a);
  for (const sg of [-1, 1]) rfx({ k: 'glow', x: P.x - Math.cos(a) * 30 + px * sg * 10, y: P.y - Math.sin(a) * 30 + py * sg * 10, r: 16, life: 0.25, rgb: DV_B });
}
