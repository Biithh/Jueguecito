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
  if (!mech) { dvDrawPilot(x, y, a, recoil, hurt, o.blink); return; }
  const cs = Math.cos(a), sn = Math.sin(a), px = -sn, py = cs, step = Math.sin(t * 9) * (o.moving ? 5 : 0);
  // sombra en el suelo
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 6, 27, 21, 0, 0, TAU); ctx.fill();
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
    hcirc(-21, sg * 10, 7.5, '#334155', '#0f172a', 2); hcirc(-21, sg * 10, 4.5, '#0b1220');
    ctx.strokeStyle = 'rgba(148,163,184,.8)'; ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { const aa = k * TAU / 6 + t * (boost ? 30 : 6); ctx.beginPath(); ctx.moveTo(-21, sg * 10); ctx.lineTo(-21 + Math.cos(aa) * 4.3, sg * 10 + Math.sin(aa) * 4.3); ctx.stroke(); }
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
  // cañones de fusión (los brazos): blanco con franja rosa y boca negra de tres cañones; retroceden por turnos
  for (const sg of [-1, 1]) {
    const back = recoil * (o.swing === sg ? 6 : 2), yy = sg * 16;
    hrect(2 - back, yy - 6, 30, 12, hurt ? '#fecaca' : '#f1f5f9', '#1e293b', 1.6, 5);
    hrect(9 - back, yy - 6, 4, 12, `rgb(${DV_P})`); hrect(22 - back, yy - 6, 2.5, 12, `rgb(${DV_P})`);
    hrect(31 - back, yy - 5, 6, 10, '#1f2937', '#0f172a', 1, 2);
    ctx.fillStyle = '#0b0f19'; for (const k of [-2.8, 0, 2.8]) { ctx.beginPath(); ctx.arc(37 - back, yy + k, 1.2, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(4 - back, yy - 4.5, 24, 2);   // brillo de arriba
  }
  // caparazón: forma redondeada blanca con los paneles rosas a los lados
  ctx.beginPath(); ctx.moveTo(18, -12); ctx.quadraticCurveTo(22, 0, 18, 12); ctx.quadraticCurveTo(10, 20, -6, 19); ctx.quadraticCurveTo(-21, 17, -21, 0); ctx.quadraticCurveTo(-21, -17, -6, -19); ctx.quadraticCurveTo(10, -20, 18, -12); ctx.closePath();
  ctx.fillStyle = hurt ? '#fecaca' : '#f8fafc'; ctx.fill(); ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = `rgb(${DV_P})`; ctx.fillRect(-22, -20, 40, 6); ctx.fillRect(-22, 14, 40, 6);   // franjas rosas laterales
  ctx.fillStyle = 'rgba(15,23,42,.18)'; ctx.beginPath(); ctx.ellipse(-4, 8, 22, 14, 0, 0, TAU); ctx.fill();   // sombra abajo a la derecha
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-6, -9, 12, 5, -0.2, 0, TAU); ctx.fill();   // brillo arriba a la izquierda
  ctx.restore();
  // placa frontal con el conejito
  hpoly([[11, -9], [20, -6], [21, 6], [11, 9]], `rgb(${DV_P})`, '#831843', 1.2);
  dvBunny(16, 0, 1.25, '#fdf2f8', Math.PI / 2);
  // cabina abierta por arriba: hueco oscuro con D.Va sentada (melena castaña y orejeras rosas), con el reborde rosa
  hrect(-14, -9, 19, 18, '#1e293b', `rgb(${DV_P})`, 1.8, 6);
  hell(-7, 0, 5.5, 4.6, 0, '#4a2f22'); hcirc(-4.5, 0, 4.3, '#5b3a29', '#2b1a12', 0.8);   // la melena cae hacia atrás
  hcirc(-4.5, -4.4, 1.5, `rgb(${DV_P})`); hcirc(-4.5, 4.4, 1.5, `rgb(${DV_P})`);   // auriculares
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-12, -7.5, 15, 2);   // reflejo del reborde
  ctx.restore();
  if (Q && Q.dvMx > 0) dvDrawMatrix(Q, x, y, a, t);
  if (o.blink) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; circle(x, y, 24); ctx.fill(); ctx.globalAlpha = 1; }
}
function dvDrawPilot(x, y, a, recoil, hurt, blink) {
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 4, 14, 11, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = blink ? 0.55 : 1;
  // pistola de luz rosa y blanca en la mano
  hrect(8 - recoil * 3, 3, 13, 5, '#f8fafc', '#1e293b', 1, 2); hrect(17 - recoil * 3, 3.5, 4, 4, `rgb(${DV_P})`);
  hcirc(9, 5.5, 2.8, '#f2c9a8', '#7c4a32', 0.8);
  // hombros con el traje azul y los ribetes rosa
  hell(-1, 0, 9, 13, 0, hurt ? '#fca5a5' : '#2563eb', '#0f172a', 2);
  ctx.strokeStyle = `rgb(${DV_PL})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(-1, 0, 7.5, 11.5, 0, -1.2, 1.2); ctx.stroke();
  // cabeza: melena castaña larga (cae hacia atrás) con brillo
  hell(-4, 0, 9, 8, 0, '#4a2f22'); hcirc(0, 0, 8, '#5b3a29', '#2b1a12', 1.4);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-1, -3, 4, 2, -0.4, 0, TAU); ctx.fill();
  // auriculares: diadema blanca y orejeras rosas
  ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 7.6, -1.75, 1.75, true); ctx.stroke();
  hell(0, -8.3, 2.6, 2, 0, `rgb(${DV_P})`, '#831843', 0.8); hell(0, 8.3, 2.6, 2, 0, `rgb(${DV_P})`, '#831843', 0.8);
  ctx.restore(); ctx.globalAlpha = 1;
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
    }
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
function dvBoomFx(x, y, R) {
  rkGlow(x, y, R * 0.9, 0.5, DV_P); rkGlow(x, y, R * 0.4, 0.3, DV_W);
  rkRing(x, y, 20, R * 1.2, 0.7, 8, DV_P, 0); rkRing(x, y, 10, R * 0.8, 0.5, 4, DV_PL, 0); rkRing(x, y, 10, R * 1.4, 0.9, 2, DV_W, 0);
  rkSparks(x, y, 30, 700, DV_PL);
  for (let i = 0; i < 10; i++) { const aa = Math.random() * TAU; rkChunk(x, y, aa, rand(200, 420), i % 2 ? '#f8fafc' : '#ec4899'); }
}
function dvBoostFx() {   // estela azul de las turbinas
  const a = P.angle, px = -Math.sin(a), py = Math.cos(a);
  for (const sg of [-1, 1]) rfx({ k: 'glow', x: P.x - Math.cos(a) * 30 + px * sg * 10, y: P.y - Math.sin(a) * 30 + py * sg * 10, r: 16, life: 0.25, rgb: DV_B });
}
