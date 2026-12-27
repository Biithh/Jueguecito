'use strict';
// =============================================================== Huesitos (Sans, Undertale): huesos, Gaster Blasters y el ojo que brilla
// Estética del juego: huesos blancos con contorno, huesos «azules» que frenan en seco, la calavera de dragón (Gaster
// Blaster) que entra girando, abre la boca, carga y suelta un rayo blanco que vibra; el ojo izquierdo que se enciende
// en azul y amarillo; el «FALLO» al esquivar y los bocadillos en minúsculas (Sans habla en Comic Sans).
// Solo visual: todo sale de las zonas ('bones', 'blaster', 'snblast'), de las balas 'bone' y de la posición de Sans.
// Prefijo `sn`.
const SN_W = '248,250,252', SN_C = '56,189,248', SN_Y = '250,204,21', SN_K = '217,70,239';
const SN_FONT = '"Comic Sans MS", "Comic Neue", "Chalkboard SE", sans-serif';

// ---------------------------------------------------------------- utilidades
// hueso de perro: barra con dos bolitas en cada punta; contorno por fuera (se pinta el trazo grueso y luego el relleno)
function snBonePath(x0, y0, len, th, knobs) {
  const g = ctx, kr = th * 0.7;
  g.beginPath(); g.rect(x0, y0 - th / 2, len, th);
  for (const ex of (knobs || [x0, x0 + len])) for (const s of [-1, 1]) { g.moveTo(ex + kr, y0 + s * th * 0.5); g.arc(ex, y0 + s * th * 0.5, kr, 0, TAU); }
}
function snBone(x0, y0, len, th, fill, line, knobs) {
  const g = ctx, im = artGet('fx-huesos'); if (im && len > 0) {   // hueso modelado (arte/huesos.py): cabezas enteras y la caña estirada
    const k = im.naturalWidth / 520, e = th / 17, hw = 46 * e, hh = 90 * e, ks = knobs || [x0, x0 + len], a = ks.includes(x0), b = ks.includes(x0 + len) || ks.length === 1, X0 = x0 + (a ? hw * 0.62 : 0), X1 = x0 + len - (b ? hw * 0.62 : 0), y = y0 - hh / 2;
    const pon = (I, q, d) => { g.drawImage(I, 64 * q, 0, 132 * q, 90 * q, X0 - 0.4, y - d, Math.max(0.5, X1 - X0 + 0.8), hh + d * 2); if (a) g.drawImage(I, 18 * q, 0, 46 * q, 90 * q, X0 - hw - d, y - d, hw + d, hh + d * 2); if (b) g.drawImage(I, 196 * q, 0, 46 * q, 90 * q, X1, y - d, hw + d, hh + d * 2); };
    if (line) { const N = efHoja('fx-huesos', '#0b1424', 520, 180), z = g.globalAlpha; if (N) { g.globalAlpha = z * 0.85; pon(N, 1, Math.max(0.9, th * 0.16)); g.globalAlpha = z; } } g.imageSmoothingQuality = 'high'; pon(im, k, 0); return;
  }
  snBonePath(x0, y0, len, th, knobs);
  if (line) { g.strokeStyle = line; g.lineWidth = Math.max(1.2, th * 0.55); g.lineJoin = 'round'; g.stroke(); }
  g.fillStyle = fill; g.fill();
  g.fillStyle = 'rgba(100,116,139,.32)'; g.fillRect(x0, y0 + th * 0.05, len, th * 0.45);   // sombra de abajo: volumen
  g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x0 + th * 0.3, y0 - th * 0.38, Math.max(0, len - th * 0.6), th * 0.2);   // brillo de arriba
}
function snT() { return game ? game.t : performance.now() / 1000; }
function snUltOn(Q) { if (!game) return false; for (const z of zones) if (z.type === 'blaster' && z.t < z.life && d2(z.x, z.y, Q.x, Q.y) < 420 * 420) return true; return false; }
function snEyeOn(Q) { return !!Q && (Q.badTime || snT() - (Q._snEye || -9) < 1.3 || snUltOn(Q)); }

// ---------------------------------------------------------------- ficha: sudadera azul con la capucha de pelo blanco caída, calavera sonriente
function snHeroBack(g) {
  const r = g.r;
  hell(-r * 0.72, 0, r * 0.55, r * 0.98, 0, '#1d4ed8', '#172554', 1.2);   // capucha caída
  hell(-r * 0.8, -r * 0.2, r * 0.3, r * 0.4, 0, 'rgba(96,165,250,.35)');
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.9;
  for (let i = 0; i < 9; i++) {   // borde de pelo blanco de la capucha
    const a = Math.PI * 0.6 + i * (Math.PI * 0.8) / 8, x = -r * 0.15 + Math.cos(a) * r * 1.02, y = Math.sin(a) * r * 1.02;
    ctx.fillStyle = i % 2 ? '#e5e7eb' : '#f8fafc'; ctx.beginPath(); ctx.arc(x, y, r * 0.21, 0, TAU); ctx.fill(); ctx.stroke();
  }
  for (const s of [-1, 1]) { ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r * 0.55, s * r * 0.45); ctx.lineTo(r * 1.05, s * r * 0.3); ctx.stroke(); }   // cordones
}
function snHeroWeapon(g) {
  const r = g.r, k = Math.min(1, g.rc || 0);
  hell(2, -r * 0.8, 4.2, 3.4, 0, '#1e3a8a', '#172554', 1);   // la otra mano, metida en el bolsillo
  ctx.save(); ctx.translate(6 + k * 5, r * 0.6); ctx.rotate(-0.35 + k * 0.3);   // hueso en la mano huesuda
  snBone(0, 0, 15, 2.6, '#f8fafc', '#334155', [15]); ctx.restore();
  hhand(5 + k * 5, r * 0.64, '#f1f5f9', '#475569', 3.4);
}
function snHeroTop(g) {
  const r = g.r;
  hell(-r * 0.3, r * 0.12, r * 0.55, r * 0.72, 0, 'rgba(100,116,139,.28)');   // sombra de la nuca
  hell(-r * 0.05, -r * 0.32, r * 0.32, r * 0.2, -0.3, 'rgba(255,255,255,.75)');   // brillo de la calavera
}
function snHeroFace(g) {
  const r = g.r, Q = g.o, eye = snEyeOn(Q);
  for (const s of [-1, 1]) hell(r * 0.44, s * r * 0.33, r * 0.19, r * 0.22, 0, '#0b0d10');   // cuencas
  hcirc(r * 0.48, r * 0.33, 1.4, '#f8fafc');
  if (!eye) hcirc(r * 0.48, -r * 0.33, 1.4, '#f8fafc');
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';   // la sonrisa de siempre, de lado a lado
  ctx.beginPath(); ctx.arc(r * 0.12, 0, r * 0.74, -0.7, 0.7); ctx.stroke();
  ctx.lineWidth = 0.8; for (let i = -2; i <= 2; i++) { const a = i * 0.25; ctx.beginPath(); ctx.moveTo(r * 0.12 + Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64); ctx.lineTo(r * 0.12 + Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84); ctx.stroke(); }
  if (eye) {   // el ojo izquierdo se enciende: azul con el centro amarillo y una llama que se queda atrás
    const ex = r * 0.48, ey = -r * 0.33, fl = 0.85 + 0.15 * Math.sin(snT() * 31);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1; ctx.drawImage(rkGlowSpr(SN_C), ex - 13 * fl, ey - 13 * fl, 26 * fl, 26 * fl);
    ctx.lineCap = 'round';
    for (const [w, c, k] of [[3.6, `rgba(${SN_C},.8)`, 1], [1.6, `rgba(${SN_Y},.85)`, 0.7]]) {   // la llama sale del ojo hacia fuera de la cabeza
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ex, ey);
      ctx.quadraticCurveTo(ex - r * 0.2, ey - r * 0.75 * k + Math.sin(snT() * 17) * 1.5, ex - r * 0.95 * k, ey - r * 1.05 * k + Math.sin(snT() * 23) * 2.5); ctx.stroke();
    }
    hcirc(ex, ey, 2.4, '#bae6fd'); hcirc(ex, ey, 1.2, '#fde047'); ctx.restore();
  }
}

// ---------------------------------------------------------------- huesos lanzados (balas 'bone'): giran con estela y se rompen al pegar
function snBoneDraw(b, x, y) {
  const g = ctx, sp = Math.hypot(b.vx || 0, b.vy || 0) || 1, ux = (b.vx || 0) / sp, uy = (b.vy || 0) / sp, R = Math.max(4, b.r), rot = game.t * 16 + (b.rot || 0) * 3;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(SN_C), x - R * 3, y - R * 3, R * 6, R * 6);
  g.strokeStyle = `rgba(${SN_W},.3)`; g.lineWidth = R * 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - ux * R, y - uy * R); g.lineTo(x - ux * R * 8, y - uy * R * 8); g.stroke();
  g.restore(); if (EF_CLAROS.has(curBiome === 'agencia' ? curEra : curBiome)) { g.save(); g.globalAlpha = 0.5; const q = R * 3.4; g.drawImage(cdSoft('14,40,86'), x - q, y - q, q * 2, q * 2); g.restore(); }   // sobre la nieve, un hueso blanco pide sombra detrás
  for (let k = 2; k >= 0; k--) {   // dos copias fantasma detrás que giran con retraso
    g.save(); g.translate(x - ux * k * R * 1.9, y - uy * k * R * 1.9); g.rotate(rot - k * 0.55); g.globalAlpha = k ? 0.3 / k : 1;
    snBone(-R * 2.1, 0, R * 4.2, R * 0.95, '#f8fafc', '#1e3a6a'); g.restore();
  }
}
function snBoneHit(b, e) {
  if (OPT.fx === 'bajo' && Math.random() < 0.5) return;
  const a = Math.atan2(b.vy || 0, b.vx || 1), x = e.x - Math.cos(a) * e.r * 0.5, y = e.y - Math.sin(a) * e.r * 0.5;
  rkGlow(x, y, 34, 0.12, SN_W); rkRing(x, y, 4, e.r + 16, 0.2, 2.5, SN_W, 0);
  for (let i = 0; i < 4; i++) { const aa = a + Math.PI + rand(-1.1, 1.1), v = rand(120, 260); rfx({ k: 'snfrag', x, y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.03, life: rand(0.3, 0.5), r: rand(3, 5.5), a: rand(0, TAU), w: rand(-14, 14) }); }
  rfx({ k: 'snkr', x: e.x + rand(-6, 6), y: e.y - e.r - 6, life: 0.6 });   // «KR»: el karma que sigue haciendo daño
}

AIB.bone = { hit: snBoneHit };
HAND_OV.huesos = '#f1f5f9';   // las manos de las animaciones son de hueso, no de piel   // impacto de los huesos lanzados (gancho de 11-bucle.js)

// ---------------------------------------------------------------- Huesos del suelo: abanico de huesos que revientan el suelo (vista desde arriba)
function snBonesDraw(z, x, y) {   // valla de huesos de través, como los muros de huesos de Undertale vistos desde arriba
  const g = ctx, t = z.t, up = rkOut(Math.min(1, t / 0.1)), down = Math.min(1, (z.life - t) / 0.2), h = up * Math.max(0, down);
  const a0 = (z.ang || 0) + Math.PI / 2, sd = z.seed || 1;
  g.save(); g.translate(x, y); g.rotate(a0);
  g.fillStyle = 'rgba(2,6,23,.65)'; g.beginPath(); g.ellipse(0, 0, 25 * up, 9 + 3 * up, 0, 0, TAU); g.fill();   // raja en el suelo
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * h; g.drawImage(rkGlowSpr(SN_C), -44, -30, 88, 60);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const bones = [];
  for (let j = -1; j <= 1; j++) { const L = (j ? 30 : 42) * (0.9 + 0.2 * Math.abs(Math.sin(sd * 7 + j * 3))) * h; if (L > 3) bones.push([j * 8.5 + Math.sin(sd * 5 + j) * 1.5, L, j ? 4 : 4.6]); }
  const sx = 5 * h, sy = 6 * h, rc = Math.cos(-a0), rs = Math.sin(-a0);   // sombra hacia abajo a la derecha (en el mundo)
  for (const [off, L, th] of bones) { g.save(); g.translate(sx * rc - sy * rs, sx * rs + sy * rc); g.globalAlpha = 0.38; snBonePath(-L / 2, off, L, th); g.fillStyle = '#020617'; g.fill(); g.restore(); }
  g.globalAlpha = 1;
  for (const [off, L, th] of bones) snBone(-L / 2, off, L, th, '#f8fafc', '#075985');
  if (t < 0.12) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - t / 0.12; g.drawImage(rkGlowSpr(SN_W), -34, -24, 68, 48); }   // destello al salir
  g.restore();
}

// ---------------------------------------------------------------- Gaster Blaster: el rayo (capa de zonas, por debajo de los mobs)
function snBlastScale(z) { return z.type === 'snblast' ? 0.72 : 0.95; }
function snMouth(z) {   // boca de la calavera (posición final + retroceso al disparar)
  const sc = snBlastScale(z), c = Math.cos(z.ang), s = Math.sin(z.ang), ft = z.t - z.charge, rec = ft > 0 ? 10 * Math.exp(-ft * 9) + 3 : 0;
  return [z.x + c * (30 * sc - rec), z.y + s * (30 * sc - rec), rec];
}
function snBeamDraw(z, x, y) {
  if (z.type === 'blaster' && zones.find(q => q.type === 'blaster') === z) {   // se apaga el mundo: solo quedan los rayos (antes de pintar el primero, para no ensuciarlos)
    let ult = 0; for (const q of zones) if (q.type === 'blaster') ult = Math.max(ult, Math.min(1, q.t / 0.3, (q.life - q.t) / 0.4)); if (ult > 0) { ctx.save(); ctx.globalAlpha = 0.5 * ult; ctx.fillStyle = '#02040c'; ctx.fillRect(0, 0, VW, VH); ctx.restore(); }
  }
  const g = ctx, ft = z.t - z.charge, small = z.type === 'snblast', [mx, my] = snMouth(z), sx = mx - z.x + x, sy = my - z.y + y;
  g.save(); g.translate(sx, sy); g.rotate(z.ang);
  if (ft < 0) {   // aviso: línea fina por donde va a pasar el rayo
    const p = z.t / z.charge; g.restore(); efPunteria(g, sx, sy, z.ang, small ? 800 : 1000, small ? 16 : 34, p, '120,214,255', 0.95); return;
  }
  const W0 = small ? 32 : 64, grow = Math.min(1, ft * 10), shrink = Math.max(0, Math.min(1, (z.life - z.t) / 0.3));
  const w = W0 * grow * (0.35 + 0.65 * shrink) * (1 + 0.09 * Math.sin(game.t * 47 + z.x)), len = small ? Math.min(800, ft * 1600) : 1000, al = Math.min(1, shrink * 1.5);
  if (typeof efChorro === 'function') { g.restore(); if (efChorro(g, sx, sy, z.ang, len, w * 0.62, al, '#58d6ff', w * 1.1)) return; g.save(); g.translate(sx, sy); g.rotate(z.ang); }   // plasma de 150-efectos.js
  g.globalCompositeOperation = 'lighter';
  for (const [k, c] of [[1.7, `rgba(${SN_C},.09)`], [1.25, `rgba(${SN_C},.28)`], [0.95, 'rgba(224,242,254,.7)'], [0.55, 'rgba(255,255,255,1)']]) {
    const lw = w * k; g.globalAlpha = al; g.fillStyle = c; g.fillRect(0, -lw / 2, len, lw);
    g.beginPath(); g.arc(len, 0, lw / 2, -Math.PI / 2, Math.PI / 2); g.fill();
  }
  g.globalAlpha = al * 0.55; g.fillStyle = '#fff';   // vetas que corren por el rayo
  for (let k = 0; k < 5; k++) { const off = ((game.t * 2200 + k * 211 + z.x) % len); g.fillRect(off, -w * 0.4 + ((k * 37) % 9) / 9 * w * 0.8, 90 + k * 12, 1.6); }
  g.globalAlpha = al; g.drawImage(rkGlowSpr(SN_W), -w * 1.6, -w * 1.6, w * 3.2, w * 3.2);   // fogonazo en la boca
  g.restore();
}

// ---------------------------------------------------------------- Gaster Blaster: la calavera (capa aérea, por encima de los mobs)
function snSkullDraw(z, cx, cy) {
  const g = ctx, sc = snBlastScale(z), ft = z.t - z.charge, ent = rkOut(Math.min(1, z.t / 0.3)), spin = (1 - ent) * Math.PI * 1.3 * (z.x % 2 < 1 ? 1 : -1);
  const back = (1 - ent) * 170, c = Math.cos(z.ang), s = Math.sin(z.ang), [, , rec] = snMouth(z);
  const px = z.x - c * (back + rec) - cx, py = z.y - s * (back + rec) - cy;
  const end = Math.max(0, Math.min(1, (z.life - z.t) / 0.28)), open = ft < 0 ? 0.12 + 0.25 * (z.t / z.charge) : 0.75 * (0.4 + 0.6 * end);
  g.save(); g.globalAlpha = Math.min(1, z.t / 0.1) * (0.25 + 0.75 * end);
  g.fillStyle = 'rgba(2,6,23,.35)'; g.beginPath(); g.ellipse(px + 10, py + 16, 34 * sc, 22 * sc, z.ang, 0, TAU); g.fill();   // flota: sombra en el suelo
  g.translate(px, py); g.rotate(z.ang + spin); g.scale(sc, sc);
  if (ft > -0.15) {   // luz que se acumula dentro de la boca
    g.save(); g.globalCompositeOperation = 'lighter'; const p = ft < 0 ? 1 + ft / 0.15 : 1;
    g.globalAlpha *= 0.9 * p; g.drawImage(rkGlowSpr(SN_C), 6, -22, 44, 44); g.drawImage(rkGlowSpr(SN_W), 14, -12, 26, 24); g.restore();
  }
  for (const sd of [-1, 1]) {   // las dos mandíbulas del morro: se separan desde la bisagra para abrir la boca
    g.save(); g.translate(-2, 0); g.rotate(sd * open * 0.36);
    g.beginPath(); g.moveTo(0, sd * 1.5); g.lineTo(0, sd * 19); g.quadraticCurveTo(22, sd * 16, 36, sd * 6); g.quadraticCurveTo(40, sd * 2, 37, sd * 1.5); g.closePath();
    g.lineWidth = 3; g.strokeStyle = '#1e293b'; g.lineJoin = 'round'; g.stroke(); g.fillStyle = sd < 0 ? '#f1f5f9' : '#dfe5ec'; g.fill();
    g.fillStyle = '#f8fafc'; g.strokeStyle = '#1e293b'; g.lineWidth = 1;   // dientes en el borde de dentro
    for (let i = 0; i < 4; i++) { const tx = 6 + i * 7.5; g.beginPath(); g.moveTo(tx, sd * 1.5); g.lineTo(tx + 3.2, -sd * 3.2); g.lineTo(tx + 6.4, sd * 1.5); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#0b0d10'; g.beginPath(); g.ellipse(26, sd * 7, 3, 1.3, sd * 0.4, 0, TAU); g.fill();   // orificio de la nariz
    g.restore();
  }
  for (const sd of [-1, 1]) {   // cuernos de la nuca
    g.beginPath(); g.moveTo(-26, sd * 12); g.quadraticCurveTo(-40, sd * 18, -50, sd * 30); g.quadraticCurveTo(-38, sd * 15, -32, sd * 5); g.closePath();
    g.lineWidth = 2.4; g.strokeStyle = '#1e293b'; g.stroke(); g.fillStyle = '#e2e8f0'; g.fill();
  }
  g.beginPath(); g.moveTo(6, -18); g.quadraticCurveTo(-14, -26, -30, -17); g.quadraticCurveTo(-42, 0, -30, 17); g.quadraticCurveTo(-14, 26, 6, 18); g.quadraticCurveTo(12, 0, 6, -18); g.closePath();   // cráneo
  g.lineWidth = 3; g.strokeStyle = '#1e293b'; g.stroke(); g.fillStyle = '#f8fafc'; g.fill();
  g.fillStyle = 'rgba(100,116,139,.28)'; g.beginPath(); g.moveTo(4, 8); g.quadraticCurveTo(-14, 24, -32, 12); g.quadraticCurveTo(-36, 4, -34, -2); g.quadraticCurveTo(-16, 14, 4, 2); g.fill();   // sombra
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-16, -9, 9, 3.5, -0.3, 0, TAU); g.fill();   // brillo
  g.strokeStyle = 'rgba(30,41,59,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-20, 0); g.stroke();   // sutura
  for (const sd of [-1, 1]) {
    g.fillStyle = '#0b0d10'; g.beginPath(); g.ellipse(-4, sd * 10, 7.5, 5.5, sd * 0.45, 0, TAU); g.fill();   // cuencas
    const glow = sd < 0 && ft > -0.25;   // un ojo se enciende antes de disparar
    if (glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(SN_C), -17, sd * 10 - 13, 26, 26); g.restore(); hcirc(-4, sd * 10, 3, '#e0f2fe'); }
    else hcirc(-3, sd * 10, 1.8, '#f8fafc');
  }
  g.restore();
}

// ---------------------------------------------------------------- Cañón calavera (C): una Gaster Blaster que entra, carga y dispara
function snCannon() {
  const a = P.angle, pa = a - Math.PI / 2, x = P.x - Math.cos(a) * 18 + Math.cos(pa) * 38, y = P.y - Math.sin(a) * 18 + Math.sin(pa) * 38;
  const m = H.aim(520), dm = Math.max(130, Math.hypot(m.x - P.x, m.y - P.y)), ang = Math.atan2(P.y + Math.sin(a) * dm - y, P.x + Math.cos(a) * dm - x);   // sale de un lado, pero el rayo cruza justo por el punto de mira
  const z = { type: 'snblast', x, y, ang, r: 30, t: 0, life: 0.9, charge: 0.28 }; zones.push(z);
  P._snEye = game.t; sfx('charge', 0.3);
  later(0.28, () => {
    const [mx, my] = snMouth(Object.assign({}, z, { t: z.charge + 0.001 }));
    bulletOut(mx, my, z.ang, 1600, 150 * P.wDmg, { life: 0.5, hitsLeft: 999, r: 16, color: '#f8fafc', knock: 8, style: 'snbeam', rot: z.ang });
    P.recoil = 1; game.shake = Math.max(game.shake, 5); sfx('beam', 0.5);
  });
}

// ---------------------------------------------------------------- vigilancia: esquiva, aparición de zonas y bocadillo de la ulti
function snWatch(Q, dt) {
  const st = Q._sn || (Q._sn = {});
  if (st.px !== undefined && dt > 0 && dt < 0.1 && !Q.dash) {   // esquiva: salta de golpe ~34 px de lado
    const d = Math.hypot(Q.x - st.px, Q.y - st.py);
    if (d > 24 && d < 46) {
      Q._snEye = game.t;
      rfx({ k: 'snghost', o: Q, x: st.px, y: st.py, a: Q.angle, life: 0.4, r: Q.r });
      rfx({ k: 'snzip', x: st.px, y: st.py, x2: Q.x, y2: Q.y, life: 0.22 });
      rkGlow(Q.x, Q.y, 28, 0.12, SN_C);
    }
  }
  st.px = Q.x; st.py = Q.y;
  const on = snUltOn(Q);
  if (on && !st.ult) { rfx({ k: 'snsay', x: Q.x, y: Q.y, o: Q, life: 2.6, txt: '* vas a pasarlo muy mal.' }); game.flash = Math.max(game.flash || 0, 0.15); }
  st.ult = on;
}
function snZoneWatch(z) {
  if (z._sn) return; z._sn = 1;
  if (z.type === 'bones') {   // revienta el suelo: cascotes, polvo y grietas que se quedan un rato
    kfx({ k: 'sncrack', x: z.x, y: z.y, a: z.ang || 0, seed: z.seed || 1, life: 1.6 });
    if (OPT.fx !== 'bajo') for (let i = 0; i < 4; i++) { const a = rand(0, TAU), v = rand(80, 200); rfx({ k: 'sndeb', x: z.x, y: z.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.02, life: rand(0.3, 0.5), r: rand(2, 3.5), a: rand(0, TAU), w: rand(-10, 10) }); }
    if (Math.random() < 0.5) kjDust(z.x, z.y, rand(14, 20), rand(0.35, 0.55));
  }
}

// ---------------------------------------------------------------- capas
function drawSnGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) {   // marca del rayo en el suelo: se va apagando
    if (o.k !== 'snburn') continue; const f = o.t / o.life;
    g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(o.a); g.globalCompositeOperation = 'lighter';
const q = efHoja('fx-halo', '#58d6ff', 64, 64), im = artGet('fx-quemado');   // hierba y suelo escarchados por el rayo: brillo que se retira hacia el eje y quemazón
    if (q) { for (const [k, al] of [[1.5, 0.5], [0.55, 0.6]]) { const h = o.w * k * (1 - f * 0.6); g.globalAlpha = al * (1 - f) * (1 - f); g.drawImage(q, 32, 0, 1, 64, 0, -h, o.len, h * 2); g.drawImage(q, 32, 0, 32, 64, o.len, -h, h, h * 2); g.drawImage(q, 0, 0, 32, 64, -h, -h, h, h * 2); } }
    if (im) { g.globalCompositeOperation = 'source-over'; for (let d = 40, i = 0; d < o.len; d += 78, i++) { const s = o.w * (0.55 + 0.35 * srnd(i + Math.round(o.x), 2991)); g.globalAlpha = 0.5 * Math.min(1, f * 5) * (1 - f); g.drawImage(im, d - s, (srnd(i, 2992) - 0.5) * 12 - s * 0.6, s * 2, s * 1.2); } } g.restore();
  }
  for (const o of KFX) {
    if (o.k !== 'sncrack') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (artGet('fx-grieta')) { efGrieta(g, x, y, 40, Math.min(1, (1 - f) * 2.2), o.seed * 1.7 + o.a, Math.min(1, o.t * 9)); continue; }
    if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) continue;
    g.save(); g.translate(x, y); g.globalAlpha = 0.6 * Math.min(1, (1 - f) * 2); g.strokeStyle = '#0b1120'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = o.a + i * TAU / 6 + Math.sin(o.seed * 9 + i) * 0.4, l = 22 + 10 * Math.abs(Math.sin(o.seed * 5 + i * 3)); g.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); g.lineTo(Math.cos(a + 0.25) * l * 0.55, Math.sin(a + 0.25) * l * 0.55); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); }
    g.stroke(); g.restore();
  }
}
function drawSnAir(cx, cy) {
  const g = ctx, dt = Math.min(0.05, Math.max(0, game.t - (drawSnAir.t || game.t))); drawSnAir.t = game.t;
  for (const Q of players) if (Q.c && Q.c.id === 'huesos' && !Q.dead) snWatch(Q, dt);
  for (const z of zones) {
    if (z.type === 'bones') snZoneWatch(z);
    else if ((z.type === 'blaster' || z.type === 'snblast') && z.t < z.life) {
      const x = z.x - cx, y = z.y - cy; if (x < -200 || y < -200 || x > VW + 200 || y > VH + 200) continue;
      if (!z._snf && z.t >= z.charge) { z._snf = 1; const [mx, my] = snMouth(z); rkRing(mx, my, 8, z.type === 'snblast' ? 60 : 110, 0.3, 4, SN_W, 0); rkGlow(mx, my, 90, 0.2, SN_W); }
      if (z.t < z.charge && OPT.fx !== 'bajo' && Math.random() < 0.5) { const [mx, my] = snMouth(z), a = rand(0, TAU), d = rand(40, 80); rfx({ k: 'snchg', x: mx + Math.cos(a) * d, y: my + Math.sin(a) * d, tx: mx, ty: my, life: 0.22 }); }
      if (!z._sne && z.life - z.t < 0.2) { z._sne = 1; { const [mx, my] = snMouth(z), sm = z.type === 'snblast'; kfx({ k: 'snburn', x: mx, y: my, a: z.ang, len: sm ? 800 : 1000, w: sm ? 16 : 30, life: 1.3 }); } if (OPT.fx !== 'bajo') for (let i = 0; i < 10; i++) { const a = rand(0, TAU), v = rand(30, 110); rfx({ k: 'sndust', x: z.x + rand(-20, 20), y: z.y + rand(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, drag: 0.1, life: rand(0.5, 0.9), r: rand(2, 4) }); } }   // se deshace en polvo
      snSkullDraw(z, cx, cy);
    }
  }
  for (const o of RFX) {
    const k = o.k; if (k.charCodeAt(0) !== 115 || k.charCodeAt(1) !== 110) continue;   // 'sn'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (k === 'snfrag' || k === 'sndeb') {
      g.save(); g.translate(x, y); g.rotate(o.a + o.w * o.t); g.globalAlpha = Math.min(1, (1 - f) * 2.5);
      if (k === 'snfrag') snBone(-o.r, 0, o.r * 2, o.r * 0.5, '#f8fafc', '#334155', [o.r]); else efPiedra(g, 0, 0, o.r * 1.4, o.r * 9, 0, g.globalAlpha);
      g.restore();
    } else if (k === 'sndust') { g.globalAlpha = 0.8 * (1 - f); g.fillStyle = f < 0.4 ? '#f1f5f9' : '#94a3b8'; g.fillRect(x - o.r / 2, y - o.r / 2, o.r, o.r); g.globalAlpha = 1;
    } else if (k === 'snkr') {
      g.globalAlpha = Math.min(1, (1 - f) * 2); g.fillStyle = `rgb(${SN_K})`; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText('KR', x, y - f * 14); g.globalAlpha = 1;
    } else if (k === 'snchg') {   // motas que entran en la boca mientras carga
      const p = rkOut(f), px = x + (o.tx - o.x) * p, py = y + (o.ty - o.y) * p;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.fillStyle = f < 0.6 ? '#e0f2fe' : '#fff'; g.beginPath(); g.arc(px, py, 2.2 * (1 - f * 0.5), 0, TAU); g.fill(); g.restore();
    } else if (k === 'snghost') {   // la silueta azul que se queda donde estaba al esquivar
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * (1 - f); g.drawImage(rkGlowSpr(SN_C), x - o.r * 1.8, y - o.r * 1.8, o.r * 3.6, o.r * 3.6);
      lgSilueta(g, o, x, y, o.a, 0.8 * (1 - f), SN_C, 'huesos'); g.restore();
    } else if (k === 'snzip') {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgba(${SN_C},.8)`; g.lineCap = 'round';
      for (const [w, off] of [[6, 0], [2, 5], [2, -5]]) { g.lineWidth = w * (1 - f); g.beginPath(); const nx = -(o.y2 - o.y), ny = o.x2 - o.x, nl = Math.hypot(nx, ny) || 1; g.moveTo(x + nx / nl * off, y + ny / nl * off); g.lineTo(o.x2 - cx + nx / nl * off, o.y2 - cy + ny / nl * off); g.stroke(); }
      g.restore();
    } else if (k === 'snsay') {   // bocadillo de Undertale: caja blanca con borde negro y texto que se escribe
      const Q = o.o; if (!Q || Q.dead) continue;
      const n = Math.min(o.txt.length, Math.floor(o.t * 26)), al = Math.min(1, (o.life - o.t) * 4, o.t * 10), by = Q.y - cy - 62;
      g.save(); g.font = `bold 13px ${SN_FONT}`; const W = g.measureText(o.txt).width + 18, izq = o.izq === undefined ? (o.izq = Math.cos(Q.angle || 0) > -0.1) : o.izq, bx = izq ? Q.x - cx - 22 - W : Q.x - cx + 22, px = izq ? bx + W - 28 : bx; g.globalAlpha = al * (hayDebajo(Q.x + (izq ? -22 - W / 2 : 22 + W / 2), Q.y - 49, W, 26) ? 0.78 : 1);   // a la espalda de donde apunta, y si hay alguien debajo se transparenta
      g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2.5; g.beginPath(); g.roundRect ? g.roundRect(bx, by, W, 26, 4) : g.rect(bx, by, W, 26); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(px + 8, by + 26); g.lineTo(izq ? px + 32 : px - 4, by + 38); g.lineTo(px + 20, by + 26); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(px + 9, by + 23, 10, 4);
      g.fillStyle = '#000'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(o.txt.slice(0, n), bx + 9, by + 13.5); g.restore();
    }
  }
}
