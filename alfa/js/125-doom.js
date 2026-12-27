'use strict';
// =============================================================== Doctor Doom (Marvel) — personaje nuevo, id `doom`
// Victor von Doom, monarca de Latveria: armadura de acero, capucha y capa verdes, y ciencia y hechicería a la vez.
//  · Ficha: máscara de acero con rendijas en los ojos y rejilla en la boca, capucha verde, capa verde con pliegues,
//    hombros y guanteletes de acero con remaches; las manos brillan en verde al disparar.
//  · Disparo: rayos místicos verdes (rayo en zigzag con núcleo blanco) que salen de los guanteletes, mano alterna.
//  · Habilidad «Campo de fuerza»: esfera verde con dos anillos de runas que para las balas; al acabar estalla hacia fuera.
//  · C «Misiles de la armadura» (evolución): la armadura suelta 6 minimisiles desde los hombros que buscan a los enemigos.
//  · Ulti «Hechicero supremo»: dibuja un círculo mágico enorme en el suelo; caen rayos místicos sobre los enemigos de
//    dentro y al final todo el círculo estalla en una columna de llamas verdes.
// Campos sincronizados: ddFld (campo de fuerza), ddUlt/ddUX/ddUY (ulti), ddHand (mano que dispara). Prefijo `dd`.
const DD_G = '34,197,94', DD_GL = '134,239,172', DD_W = '240,253,244', DD_ULT = 3.6, DD_UR = 300, DD_FLD = 2.5;

function ddHash(n) { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
// rayo místico entre dos puntos (cambia de forma 22 veces por segundo)
function ddBolt(g, x0, y0, x1, y1, sd, amp, w, al) { efRelamp(g, x0, y0, x1, y1, DD_G, sd * 7.1 + Math.floor(game.t * 22) * 0.71, al, w * 1.6, amp * 1.4, w > 2 ? 4 : 1); }

// ---------------------------------------------------------------- ficha
function ddRivets(x, y, rr, n, a0, a1) { for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / (n - 1); hcirc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 0.9, '#d1d5db'); } }
HEROES.doom = { head: '#9ca3af', suit: '#6b7280', line: '#111827', fist: '#6b7280',
  back(g) {   // capa verde larga con pliegues
    const r = g.r, t = g.t, mv = g.o.moving ? 1 : 0, L = r * 2.5, W = r * 1.4, pts = [[-2, -r * 1.12]];
    for (let i = 0; i <= 6; i++) { const v = -1 + i / 3, wave = Math.sin(t * (3 + mv * 5) - i * 1.2) * r * (0.08 + mv * 0.1); pts.push([-L + wave - (1 - v * v) * r * 0.22, v * W]); }
    pts.push([-2, r * 1.12]);
    hpoly(pts, '#14532d', '#052e16', 1.6);
    ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.clip();
    for (let k = -2; k <= 2; k++) { const yy = k * W * 0.38, ph = Math.sin(t * (3 + mv * 4) - k) * r * 0.1; ctx.strokeStyle = k % 2 ? 'rgba(5,46,22,.6)' : 'rgba(74,222,128,.18)'; ctx.lineWidth = k % 2 ? 3 : 2; ctx.beginPath(); ctx.moveTo(-r * 0.5, yy * 0.7); ctx.quadraticCurveTo(-L * 0.6, yy + ph, -L - 2, yy * 1.05 + ph * 1.5); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-r * 0.9, -W - 2, r * 0.45, W * 2 + 4);
    ctx.restore();
    // cinturón dorado con hebillas (se ve entre la capa y los hombros)
    for (const s of [-1, 1]) hcirc(-r * 0.75, s * r * 0.95, 2.2, '#ca8a04', '#422006', 0.8);
  },
  weapon(g) {   // guanteletes de acero con brillo verde en la mano que dispara
    const r = g.r, Q = g.o.pl, hand = Q ? (Q.ddHand || 1) : 1, b = g.rc * 5, ult = Q && Q.ddUlt > 0;
    for (const s of [-1, 1]) {
      const kick = s === hand ? b : 0, x = 11 - kick, y = s * r * 0.68;
      hrect(0, y - 3.5, x, 7, '#14532d', '#052e16', 1);                 // manga verde
      hrect(x - 6, y - 4, 6, 8, '#9ca3af', '#1f2937', 1, 1.5);           // puño del guantelete
      hhand(x, y, '#6b7280', '#111827', 5);
      if (s === hand && g.rc > 0.05 || ult) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ult ? 0.6 + 0.3 * Math.sin(game.t * 12 + s) : g.rc; ctx.drawImage(rkGlowSpr(DD_G), x - 10, y - 10, 20, 20); ctx.restore(); }
    }
  },
  top(g) {   // capucha verde por detrás y por los lados; delante queda la máscara de acero
    const r = g.r;
    ctx.save(); ctx.beginPath(); ctx.arc(-r * 0.15, 0, r * 1.04, 1.4, TAU - 1.4); ctx.closePath(); ctx.fillStyle = '#166534'; ctx.fill(); ctx.strokeStyle = '#052e16'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.clip(); ctx.strokeStyle = 'rgba(5,46,22,.55)'; ctx.lineWidth = 1.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.3, s * r * 0.75); ctx.quadraticCurveTo(-r * 0.4, s * r * 0.45, -r * 1.1, s * r * 0.2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(134,239,172,.16)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.45, r * 0.45, r * 0.18, -0.4, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-r * 0.15, 0, r * 0.96, 1.42, 1.8); ctx.stroke(); ctx.beginPath(); ctx.arc(-r * 0.15, 0, r * 0.96, TAU - 1.8, TAU - 1.42); ctx.stroke();   // borde de la capucha
  },
  face(g) {   // máscara: frente, rendijas de los ojos, nariz y rejilla de la boca, con remaches
    const r = g.r, Q = g.o.pl, glow = Q && (Q.ddUlt > 0 || Q.ddFld > 0);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(r * 0.45, -r * 0.2, r * 0.22, r * 0.1, -0.3, 0, TAU); ctx.fill();
    hrect(r * 0.3, -r * 0.62, 3, r * 1.24, '#6b7280'); for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.5, s * r * 0.32); ctx.rotate(s * 0.25); hrect(-1.8, -r * 0.22, 3.6, r * 0.44, '#0b0f0d'); ctx.restore(); }
    if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr(DD_G), r * 0.56 - 5, s * r * 0.3 - 5, 10, 10); ctx.restore(); }
    ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r * 0.42, 0); ctx.lineTo(r * 0.82, 0); ctx.stroke();   // nariz
    hrect(r * 0.82, -r * 0.28, 2.6, r * 0.56, '#1f2937'); for (let k = -1; k <= 1; k++) hrect(r * 0.82, k * r * 0.16 - 0.5, 2.6, 1, '#6b7280');   // rejilla de la boca
    ddRivets(-r * 0.15, 0, r * 0.86, 5, -1.25, 1.25);
  } };

// ---------------------------------------------------------------- disparo: rayos místicos
AIB.ddbolt = {
  draw(b, x, y) {
    const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, L = 48;
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(DD_G), x - 20, y - 20, 40, 40);
    ddBolt(g, x - ux * L, y - uy * L, x, y, b.sd || 1, 6, 2.3, 1);
    ddBolt(g, x - ux * L * 0.7, y - uy * L * 0.7, x, y, (b.sd || 1) + 9, 8, 1, 0.6);
    g.restore(); efProy(g, b, x, y, Math.atan2(uy, ux), 8.5, '#22c55e', 0.9);   // la descarga la guía una bola de magia verde
  },
  hit(b, e) {
    rkSparks(e.x, e.y, 5, 260, DD_GL, Math.atan2(b.vy, b.vx), 1.2); rkGlow(e.x, e.y, 34, 0.14, DD_G);
    rfx({ k: 'ddarc', x: e.x, y: e.y, life: 0.22, sd: Math.random() * 99, r: e.r + 8 });
  },
};
function ddShoot() {
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (P.c.fireRate * P.rateMult);
  P.ddHand = -(P.ddHand || 1);
  const a = P.angle, hx = P.x + Math.cos(a) * 16 - Math.sin(a) * P.ddHand * 10, hy = P.y + Math.sin(a) * 16 + Math.cos(a) * P.ddHand * 10;
  const dr = bulletOut(hx, hy, a, 980, P.c.dmg * P.wDmg, { life: 0.7, r: 6, color: '#4ade80', knock: 5, style: 'ddbolt', sd: Math.random() * 99, hitsLeft: P.ddLeg ? 2 : 1 });
  rfx({ k: 'ddray', x: hx, y: hy, b: dr, life: 0.2, sd: Math.random() * 99 });
  rkGlow(hx, hy, 30, 0.1, DD_G); rkSparks(hx, hy, 3, 180, DD_GL, a, 0.6); P.recoil = 1; sfx('zap'); stats.shots++;
  return true;
}

// ---------------------------------------------------------------- Campo de fuerza (clic derecho)
function ddField() {
  P.ddFld = DD_FLD + (P.ddEvoAb ? 1 : 0); P.ddFldT = P.ddFld;
  rkRing(P.x, P.y, 10, 70, 0.3, 4, DD_G, 3); rkGlow(P.x, P.y, 80, 0.2, DD_G);
  rfx({ k: 'ddword', x: P.x, y: P.y - 58, w: 'Campo de fuerza', life: 0.9 });
  sfx('magic');
}
function ddFieldBurst() {   // al acabar, el campo estalla hacia fuera
  const R = 150 * (P.ddEvoAb ? 1.25 : 1);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < R * R) { const d = Math.hypot(e.x - P.x, e.y - P.y) || 1; onHit(e, 60 * P.wDmg, (e.x - P.x) / d, (e.y - P.y) / d, 90); }
  rkRing(P.x, P.y, 50, R, 0.4, 7, DD_G, 4); rkRing(P.x, P.y, 40, R * 0.8, 0.3, 3, DD_W, 0); rkGlow(P.x, P.y, R, 0.22, DD_G);
  rkSparks(P.x, P.y, 18, 420, DD_GL); for (let i = 0; i < 6; i++) rfx({ k: 'ddarc', x: P.x + Math.cos(i) * 60, y: P.y + Math.sin(i) * 60, life: 0.25, sd: i * 13, r: 30 });
  game.shake = Math.max(game.shake, 7); sfx('boom');
}

// ---------------------------------------------------------------- Misiles de la armadura (C)
function ddMissiles() {
  const Q = P, n = 6, list = enemies.filter(o => !o.dead && d2(o.x, o.y, P.x, P.y) < 520 * 520).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y));
  for (let i = 0; i < n; i++) later(i * 0.07, () => withPlayer(Q, () => {
    const e = list.length ? list[i % list.length] : null, s = i % 2 ? 1 : -1, a = P.angle;
    const tx = e && !e.dead ? e.x : P.x + Math.cos(a) * 260 + rand(-60, 60), ty = e && !e.dead ? e.y : P.y + Math.sin(a) * 260 + rand(-60, 60);
    const sx = P.x - Math.sin(a) * s * 14, sy = P.y + Math.cos(a) * s * 14;   // salen de los hombros
    const cx = sx - Math.cos(a) * 60 - Math.sin(a) * s * 90, cy = sy - Math.sin(a) * 60 + Math.cos(a) * s * 90;
    rfx({ k: 'ddmis', x: sx, y: sy, cx, cy, x1: tx, y1: ty, life: 0.55 });
    rkGlow(sx, sy, 18, 0.1, '255,255,255'); sfx('dart');
    later(0.55, () => withPlayer(Q, () => {
      explosionAt(tx, ty, 40 * P.wDmg, 62, '#22c55e', true);
      rkRing(tx, ty, 6, 62, 0.3, 4, DD_G, 2); rkGlow(tx, ty, 60, 0.16, '255,220,150'); rkSparks(tx, ty, 8, 280, '253,224,71'); kjDust(tx, ty, 14, 0.6);
      kfx({ k: 'ddscorch', x: tx, y: ty, life: 2.5, s: 0.7 });
      game.shake = Math.max(game.shake, 3);
    }));
  }));
}

// ---------------------------------------------------------------- Hechicero supremo (ulti)
function ddUlt() {
  P.ddUlt = DD_ULT; P.ddUX = P.x; P.ddUY = P.y; P.hurtCd = Math.max(P.hurtCd || 0, 0.8);
  cutin('¡ARRODILLAOS ANTE DOOM!', 'Hechicero supremo');
  rkRing(P.x, P.y, 10, DD_UR, 0.6, 6, DD_G, 6); rkGlow(P.x, P.y, 200, 0.35, DD_G); rkSparks(P.x, P.y, 20, 420, DD_GL);
  game.shake = Math.max(game.shake, 9); game.flash = Math.max(game.flash || 0, 0.2); sfx('magic'); sfx('charge');
  const Q = P, n = Math.round((DD_ULT - 0.6) / 0.16);
  for (let i = 0; i < n; i++) later(0.45 + i * 0.16, () => withPlayer(Q, () => {
    if (!(P.ddUlt > 0)) return;
    const R = DD_UR * (P.ddEvoUlt ? 1.2 : 1), list = enemies.filter(o => !o.dead && d2(o.x, o.y, P.ddUX, P.ddUY) < R * R);
    const e = list.length ? list[(Math.random() * list.length) | 0] : null, ang = Math.random() * TAU, rr = Math.sqrt(Math.random()) * R * 0.85;
    const tx = e ? e.x : P.ddUX + Math.cos(ang) * rr, ty = e ? e.y : P.ddUY + Math.sin(ang) * rr;
    rfx({ k: 'ddzap', x: tx, y: ty, life: 0.32, sd: Math.random() * 99 });
    kfx({ k: 'ddscorch', x: tx, y: ty, life: 2.2, s: 0.55 });
    rkGlow(tx, ty, 50, 0.14, DD_G); rkSparks(tx, ty, 6, 260, DD_GL);
    for (const o of enemies) if (!o.dead && d2(o.x, o.y, tx, ty) < 55 * 55) { damageEnemy(o, 40 * P.wDmg); stun(o, 0.4); }
    if (i % 3 === 0) sfx('zap');
  }));
}
function ddUltEnd() {   // todo el círculo estalla en llamas verdes
  const R = DD_UR * (P.ddEvoUlt ? 1.2 : 1), x = P.ddUX, y = P.ddUY;
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < R * R) { const d = Math.hypot(e.x - x, e.y - y) || 1; onHit(e, 120 * P.wDmg * (P.ddEvoUlt ? 1.3 : 1), (e.x - x) / d, (e.y - y) / d, 120); }
  rfx({ k: 'ddpillar', x, y, life: 0.9, R });
  rkRing(x, y, 30, R * 1.1, 0.6, 10, DD_G, 6); rkRing(x, y, 20, R * 0.8, 0.45, 4, DD_GL, 0); rkGlow(x, y, R * 0.8, 0.35, DD_G);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; kjDust(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5, 22, 0.9, Math.cos(a) * 220, Math.sin(a) * 220); }
  rkSparks(x, y, 30, 600, DD_GL); kfx({ k: 'ddscorch', x, y, life: 3.5, s: 2.6 });
  game.shake = Math.max(game.shake, 16); game.flash = Math.max(game.flash || 0, 0.15); sfx('nuke');
}

function ddTick(dt) {
  if (P.ddFld > 0) {
    P.ddFld = Math.max(0, P.ddFld - dt); P.hurtCd = Math.max(P.hurtCd || 0, 0.08);
    for (const b of ebullets) { if (b.dead || d2(b.x, b.y, P.x, P.y) > 62 * 62) continue; b.dead = true; b.life = 0; rkSparks(b.x, b.y, 4, 200, DD_GL); rkGlow(b.x, b.y, 22, 0.1, DD_G); }
    if (P.ddFld <= 0) ddFieldBurst();
  }
  if (P.ddUlt > 0) { P.ddUlt = Math.max(0, P.ddUlt - dt); P.hurtCd = Math.max(P.hurtCd || 0, 0.08); if (P.ddUlt <= 0) ddUltEnd(); }
}

// ---------------------------------------------------------------- círculo mágico pre-dibujado (una vez)
let DD_CIRC = null;
function ddCircleSpr() {
  if (DD_CIRC) return DD_CIRC;
  const S = 640, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S / 2, R = S / 2 - 6;
  g.translate(m, m); g.strokeStyle = `rgb(${DD_GL})`; g.fillStyle = `rgb(${DD_GL})`; g.lineCap = 'round';
  g.lineWidth = 5; efCirc(g, 0, 0, R);
  g.lineWidth = 2; efCirc(g, 0, 0, R - 62);
  for (let i = 0; i < 24; i++) {   // runas entre los dos aros de fuera
    const a = i / 24 * TAU; g.save(); g.rotate(a); g.translate(R - 34, 0); g.rotate(Math.PI / 2); g.lineWidth = 2.2; const h = ddHash(i + 3);
    g.beginPath(); g.moveTo(-6, 8); g.lineTo(-6, -8); if (h < 0.33) { g.moveTo(-6, -8); g.lineTo(6, 0); g.lineTo(-6, 0); } else if (h < 0.66) { g.moveTo(-6, -2); g.lineTo(6, -8); g.moveTo(-6, 4); g.lineTo(6, 8); } else { g.moveTo(-6, 0); g.lineTo(6, -6); g.lineTo(6, 8); }
    g.stroke(); g.restore();
  }
  for (const rot of [0, Math.PI / 4]) {   // dos cuadrados girados que llegan hasta la banda de runas: estrella de ocho puntas
    g.save(); g.rotate(rot); for (const [q, w] of [[R - 62, 3.4], [R - 84, 1.4]]) { g.lineWidth = w; g.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.stroke(); } g.restore();
  }
  g.lineWidth = 2; efCirc(g, 0, 0, R * 0.3);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Math.PI / 8, q = R * 0.7; g.save(); g.translate(Math.cos(a) * q, Math.sin(a) * q); g.rotate(a); g.beginPath(); g.moveTo(-15, 0); g.lineTo(0, -7); g.lineTo(15, 0); g.lineTo(0, 7); g.closePath(); g.fill(); g.restore(); }   // rombos en las puntas interiores
  // la máscara de Doom en el centro
  g.lineWidth = 3; g.beginPath(); g.moveTo(-34, -40); g.lineTo(34, -40); g.lineTo(38, 10); g.lineTo(20, 42); g.lineTo(-20, 42); g.lineTo(-38, 10); g.closePath(); g.stroke();
  g.fillRect(-26, -16, 18, 6); g.fillRect(8, -16, 18, 6); g.fillRect(-2, -12, 4, 26); g.fillRect(-16, 24, 32, 4);
  DD_CIRC = efEncendido(c, '#2fe07a'); return DD_CIRC;
}

// ---------------------------------------------------------------- dibujo
aiReg('dd', {
  air(o, f, x, y, g) {
    if (o.k === 'ddray') {   // descarga que une el guante con el rayo en vuelo
      const ox = x, oy = y, bx = o.b.x - (o.x - x), by = o.b.y - (o.y - y), q = 1 - f, D = Math.hypot(bx - ox, by - oy); if (D < 12) return; const n = Math.floor(game.t * 26);
      g.save(); g.globalCompositeOperation = 'lighter'; ddBolt(g, ox, oy, bx, by, o.sd + n, Math.min(15, D * 0.08), 4.6 * q + 0.8, Math.min(1, q * 1.5)); ddBolt(g, ox, oy, ox + (bx - ox) * 0.8, oy + (by - oy) * 0.8, o.sd + n + 31, Math.min(24, D * 0.14), 1.3, q * 0.8);
      g.globalAlpha = q; g.drawImage(rkGlowSpr(DD_G), ox - 26, oy - 26, 52, 52); g.drawImage(rkGlowSpr(DD_W), ox - 9, oy - 9, 18, 18); g.restore();
    } else if (o.k === 'ddarc') {   // chispazo que rodea al mob alcanzado
      g.save(); g.globalCompositeOperation = 'lighter'; const al = 1 - f;
      for (let k = 0; k < 2; k++) { const a0 = ddHash(o.sd + k) * TAU, a1 = a0 + 1.6; ddBolt(g, x + Math.cos(a0) * o.r, y + Math.sin(a0) * o.r, x + Math.cos(a1) * o.r, y + Math.sin(a1) * o.r, o.sd + k * 5, 4, 1.2, al); }
      g.restore();
    } else if (o.k === 'ddmis') {   // minimisil con estela de humo
      const e = rkOut(f), bz = (q) => { const u = 1 - q; return [u * u * o.x + 2 * u * q * o.cx + q * q * o.x1, u * u * o.y + 2 * u * q * o.cy + q * q * o.y1]; };
      const ox = o.x - x, oy = o.y - y, [px, py] = bz(e), [qx, qy] = bz(Math.max(0, e - 0.06));
      g.save();
      for (let k = 1; k <= 5; k++) { const [sx, sy] = bz(Math.max(0, e - k * 0.05)); const q = 9 + k * 3; g.globalAlpha = 0.75 * (1 - k / 6); g.drawImage(cdSoft('229,231,235'), sx - ox - q, sy - oy - q, q * 2, q * 2); }
      const a = Math.atan2(py - qy, px - qx); g.globalAlpha = 1; const co = Math.cos(a), si = Math.sin(a), mx = px - ox, my = py - oy, hl = 15 + 4 * Math.sin(o.t * 90 + (o.sd || 0) * 9);
      g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr('90,240,140'), mx - co * 13 - 11, my - si * 13 - 11, 22, 22); g.globalCompositeOperation = 'source-over'; if (OPT.fx !== 'bajo') efLengua(g, 'verde', mx - co * 13, my - si * 13, hl, a + Math.PI, o.t + (o.sd || 0), 0.95, 0);   // llama verde de la armadura
      const im = artGet('fx-armas'); if (im) { g.save(); g.translate(mx + 7, my + 12); g.rotate(a); g.globalAlpha = 0.34; g.scale(1, 0.45); g.drawImage(cdSoft('0,0,0'), -16, -16, 32, 32); g.restore(); g.translate(mx, my); g.rotate(a); g.imageSmoothingQuality = 'high'; g.drawImage(efEstHoja('ddmisil', 128, (q, H) => { q.filter = 'hue-rotate(140deg) saturate(.9)'; const n = im.naturalWidth / 8; q.drawImage(im, 5 * n, 0, n, n, -H, -H, H * 2, H * 2); }), -21, -21, 42, 42); }   // el misil modelado, con las franjas en el verde de Doom
      else { g.translate(mx, my); g.rotate(a); g.scale(1.6, 1.6); g.fillStyle = '#9ca3af'; g.strokeStyle = '#1f2937'; g.lineWidth = 1; g.beginPath(); g.moveTo(7, 0); g.lineTo(2, -2.4); g.lineTo(-6, -2.4); g.lineTo(-6, 2.4); g.lineTo(2, 2.4); g.closePath(); g.fill(); g.stroke(); }
      g.restore();
    } else if (o.k === 'ddzap') {   // rayo místico que cae del cielo
      g.save(); g.globalCompositeOperation = 'lighter'; const al = f < 0.15 ? 1 : 1 - (f - 0.15) / 0.85;
      ddBolt(g, x + 40, y - 300, x, y, o.sd, 22, 3.2, al);
      ddBolt(g, x + 20 + ddHash(o.sd) * 30, y - 150, x + (ddHash(o.sd + 1) - 0.5) * 60, y - 40, o.sd + 3, 10, 1.2, al * 0.7);
      g.globalAlpha = al; g.drawImage(rkGlowSpr(DD_G), x - 34, y - 34, 68, 68); g.drawImage(rkGlowSpr(DD_W), x - 10, y - 10, 20, 20);
      g.restore();
    } else if (o.k === 'ddpillar') {   // columna de llamas verdes del final
      const R = o.R, al = f < 0.1 ? f / 0.1 : 1 - (f - 0.1) / 0.9;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al * 0.55; g.drawImage(rkGlowSpr(DD_G), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4);
      for (let i = 0; i < 26; i++) {   // lenguas de fuego que suben (deterministas)
        const a = ddHash(i + 1) * TAU, d = Math.sqrt(ddHash(i + 7)) * R * 0.9, h = 30 + ddHash(i + 11) * 70, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.9 - f * h;
        const s = (18 + ddHash(i + 3) * 26) * (1 - f * 0.5); g.globalAlpha = al * 0.8; g.drawImage(rkGlowSpr(i % 3 ? DD_G : DD_GL), px - s, py - s * 1.4, s * 2, s * 2.8);
      }
      g.globalAlpha = al * 0.6; g.drawImage(rkGlowSpr(DD_GL), x - R * 0.3, y - R * 0.3, R * 0.6, R * 0.6);
      g.restore();
    } else if (o.k === 'ddword') {
      const al = f < 0.15 ? f / 0.15 : f > 0.7 ? (1 - f) / 0.3 : 1;
      g.save(); g.globalAlpha = al; g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#052e16'; g.strokeText(o.w, x, y - f * 14); g.fillStyle = `rgb(${DD_GL})`; g.fillText(o.w, x, y - f * 14); g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'ddscorch') efMarca(g, x, y, 32 * (o.s || 1), f, DD_G, (o.x * 7 + o.y) % 6);
  },
});
function ddAir(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (Q.ddFld > 0) {   // esfera de fuerza con dos aros de runas que giran al revés
    const T = Q.ddFldT || DD_FLD, k0 = Math.min(1, (T - Q.ddFld) / 0.15, Q.ddFld / 0.2 + 0.3), R = 54 * (0.7 + 0.3 * k0);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.3 * k0; g.drawImage(rkGlowSpr(DD_G), x - R * 1.4, y - R * 1.4, R * 2.8, R * 2.8);
    g.globalAlpha = 0.12 * k0; g.fillStyle = `rgb(${DD_G})`; efVelo(g, x, y, R);
    efBurbuja(g, x, y, R, '#2fe07a', 0.8 * k0, game.t); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${DD_GL})`;
    for (const [rr, sp, n] of [[R * 0.86, 1.6, 12], [R * 0.7, -2.3, 8]]) {
      g.globalAlpha = 0.7 * k0; g.lineWidth = 1.4; efCirc(g, x, y, rr);
      for (let i = 0; i < n; i++) { const a = game.t * sp + i / n * TAU; g.save(); g.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr); g.rotate(a); g.strokeRect(-2.5, -2.5, 5, 5); g.restore(); }
    }
    for (let k = 0; k < 3; k++) { const a0 = game.t * 2.2 + k * 2.1, a1 = a0 + 0.9 + 0.3 * Math.sin(game.t * 5 + k); ddBolt(g, x + Math.cos(a0) * R, y + Math.sin(a0) * R, x + Math.cos(a1) * R, y + Math.sin(a1) * R, k * 7 + 1, 6, 1, 0.8 * k0); }
    g.restore();
  }
  if (Q.ddUlt > 0) {   // Doom flota con un aura de llamas verdes
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + game.t * 1.5, rr = 20 + 5 * Math.sin(game.t * 7 + i), s = 10 + 4 * Math.sin(game.t * 9 + i * 2); g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(DD_G), x + Math.cos(a) * rr - s, y + Math.sin(a) * rr - s * 1.6 - 4, s * 2, s * 2.6); }
    g.restore();
  }
}
function ddGround(Q, cx, cy) {
  if (!(Q.ddUlt > 0)) return;
  const g = ctx, x = Q.ddUX - cx, y = Q.ddUY - cy, el = DD_ULT - Q.ddUlt, R = DD_UR * (Q.ddEvoUlt ? 1.2 : 1);
  const p = Math.min(1, el / 0.45), fade = Math.min(1, Q.ddUlt / 0.25), spr = ddCircleSpr();
  g.save();
  g.globalAlpha = 0.35 * fade; g.fillStyle = '#021a0c'; efVelo(g, x, y, R * p);   // el suelo se oscurece dentro del círculo
  g.globalCompositeOperation = 'lighter';
  g.translate(x, y); g.rotate(el * 0.35); const s = R * (0.6 + 0.4 * rkOut(p)) / (spr.width / 2 - 6);
  g.globalAlpha = (0.5 + 0.2 * Math.sin(game.t * 6)) * fade * p; g.drawImage(spr, -spr.width / 2 * s, -spr.height / 2 * s, spr.width * s, spr.height * s);
  g.rotate(-el * 0.9); g.globalAlpha = 0.25 * fade * p; g.drawImage(spr, -spr.width / 2 * s * 0.55, -spr.height / 2 * s * 0.55, spr.width * s * 0.55, spr.height * s * 0.55);
  g.restore();
}

AIX.doom = {
  shoot: ddShoot, ab: ddField, sec: ddMissiles, ult: ddUlt, tick: ddTick, air: ddAir, ground: ddGround,
  abEvo() { P.ddEvoAb = true; }, ultEvo() { P.ddEvoUlt = true; },
  bar() { return P.ddUlt > 0 ? [P.ddUlt / DD_ULT, '#22c55e', 'Hechicero supremo'] : P.ddFld > 0 ? [P.ddFld / (P.ddFldT || DD_FLD), '#86efac', 'Campo de fuerza'] : [1, '#4ade80', 'Rayos místicos']; },
};
