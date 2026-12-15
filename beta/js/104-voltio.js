'use strict';
// =============================================================== Voltio (inspirado en Mega Man). Prefijo `vl`
// · Ficha: casco azul con franja celeste y discos en las orejas, cara delante y el brazo derecho convertido en cañón.
// · Disparo: «limones» amarillos con estela; al mantener el clic el cañón carga en 2 fases (celeste y verde-amarillo)
//   y al máximo todo el cuerpo parpadea de colores. El cañonazo cargado es una bola de plasma con colas en media luna.
// · Impactos: chispa «tink» con los pequeños y estallido con anillos con los cargados; los mobs que mueren por un
//   cañonazo cargado revientan en el anillo de esferas de la saga, los demás en la explosión pequeña de 4 destellos.
// · Hoja metálica: sierras de acero que giran con estela; al lanzarlas el traje cambia a los colores del arma.
// · C (Perro cohete): el perro robot rojo baja en un rayo de teletransporte, te subes y vuela con propulsores.
// · Ulti (Megacarga): absorbe energía como al ganar un arma, la barra de 28 muescas se llena pitando y se vacía en
//   el suelo mientras dispara cañonazos cargados; al acabar, las muescas salen volando.
// No cambia daños ni tiempos: todo es aspecto, sonido y efectos.
const VL_Y = '253,224,71', VL_C = '103,232,249', VL_G = '190,242,100', VL_W = '255,255,255', VL_R = '248,113,113', VL_O = '253,186,116';
const VL_PAL = {
  base:  { dark: '#1d5bd8', light: '#5fc6f6', line: '#0b1f55' },
  flash: { dark: '#60a5fa', light: '#ecfeff', line: '#1e3a8a' },
  green: { dark: '#15803d', light: '#a7f3d0', line: '#052e16' },
  gold:  { dark: '#ca8a04', light: '#fef08a', line: '#422006' },
  metal: { dark: '#7c4a1e', light: '#f3d58a', line: '#2a1606' },   // colores de la Hoja metálica
};
function vlT() { return game ? game.t : performance.now() / 1000; }
// paleta del momento: arma copiada > megacarga > carga al máximo > carga media > normal
function vlPal(Q) {
  if (!Q || !game) return VL_PAL.base;
  const t = vlT();
  if (Q.vlSw > 0) return Q.vlSw > 0.9 && Math.floor(t * 24) % 2 ? VL_PAL.flash : VL_PAL.metal;
  if (Q.megaT > 0) { const k = Math.floor(t * 12) % 4; return k === 1 ? VL_PAL.flash : k === 3 ? VL_PAL.gold : VL_PAL.base; }
  const ch = Q.vcharge || 0;
  if (ch >= 1) { const k = Math.floor(t * 16) % 3; return k === 1 ? VL_PAL.flash : VL_PAL.base; }
  if (ch > 0.35 && Math.floor(t * 9) % 3 === 0) return VL_PAL.flash;
  return VL_PAL.base;
}
// punta del cañón en el mundo (coincide con el dibujo de la ficha)
function vlMuzzle(Q, fwd) {
  const s = VIS_SCALE, a = Q.angle || 0, lx = (fwd === undefined ? 27 - (Q.recoil || 0) * 4 : fwd) * s, ly = 7.5 * s;
  return [Q.x + Math.cos(a) * lx - Math.sin(a) * ly, Q.y + Math.sin(a) * lx + Math.cos(a) * ly];
}
// de dónde salen las balas: a la altura del cañón (antes salían del centro del pecho)
function vlSpawn() { const a = P.angle, ly = 7.5 * VIS_SCALE; return [P.x + Math.cos(a) * 22 - Math.sin(a) * ly, P.y + Math.sin(a) * 22 + Math.cos(a) * ly]; }

// ---------------------------------------------------------------- ficha
function vlHeroWeapon(g) {
  const r = g.r, Q = g.o.pl, pal = vlPal(Q), b = g.rc * 4, ch = g.o.charge || 0;
  if (pal !== VL_PAL.base) for (const s of [-1, 1]) hell(-3 + (g.o.moving ? Math.sin(g.t * 13) * s * 1.5 : 0), s * r * 0.9, r * 0.48, r * 0.4, 0, pal.light, pal.line, 2);   // hombros del color del arma
  hhand(9, -r * 0.78, pal.dark, pal.line, 4.3);   // guante izquierdo
  hrect(1 - b, 1.5, 8, 12, pal.light, pal.line, 1.4, 3);   // antebrazo que entra en el cañón
  hrect(4 - b, 2, 23, 11, pal.dark, pal.line, 1.6, 4.5);   // el cañón
  hrect(6 - b, 3.2, 18, 2.4, 'rgba(255,255,255,.35)', null, 0, 1.2);   // brillo de arriba
  hrect(6 - b, 10.6, 18, 1.6, 'rgba(0,0,0,.28)', null, 0, 1);   // sombra de abajo
  hrect(19 - b, 2, 2.2, 11, pal.light, null, 0, 0.8);   // aro de la boca
  hell(27 - b, 7.5, 2.3, 4.6, 0, '#020617', pal.light, 1.3);   // boca del cañón vista de canto
  if (ch > 0.12 || (Q && Q.megaT > 0)) {   // la boca se enciende con la carga
    const f = Q && Q.megaT > 0 ? 1 : ch, full = f >= 1, fl = 0.75 + 0.25 * Math.sin(vlT() * 40);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    hell(27 - b, 7.5, 1.6 + f * 1.4, 3.6 * fl, 0, full ? 'rgba(254,249,195,.95)' : 'rgba(165,243,252,.9)');
    ctx.restore();
  }
}
function vlHeroTop(g) {
  const r = g.r, Q = g.o.pl, pal = vlPal(Q);
  if (pal !== VL_PAL.base) {   // casco del color del arma (con su sombra y su brillo)
    hcirc(0, 0, r, pal.dark);
    ctx.lineWidth = 2.5; ctx.strokeStyle = pal.line; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  }
  const m = ctx.getTransform(), ang = Math.atan2(m.b, m.a);   // luz siempre de arriba a la izquierda del mundo
  ctx.save(); ctx.rotate(-ang);
  hell(r * 0.28, r * 0.32, r * 0.72, r * 0.6, 0.6, 'rgba(0,0,0,.16)');
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1.2, 0, TAU); ctx.clip();
  hrect(-r * 1.05, -r * 0.24, r * 1.32, r * 0.48, pal.light, null, 0, r * 0.22);   // franja celeste de la nuca a la frente
  hrect(-r * 0.9, -r * 0.17, r * 1.0, r * 0.1, 'rgba(255,255,255,.5)', null, 0, 1);
  hrect(-r * 1.05, -r * 0.24, r * 1.32, r * 0.48, null, 'rgba(11,31,85,.35)', 1, r * 0.22);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 1.2, 0, TAU); ctx.clip();
  hell(r * 0.84, 0, r * 0.36, r * 0.56, 0, SKIN.claro, 'rgba(120,53,15,.5)', 1);   // la cara asoma por delante del casco
  ctx.restore();
  ctx.strokeStyle = pal.dark; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(r * 0.3, 0, r * 0.32, -1.35, 1.35); ctx.stroke();   // borde del casco sobre la frente
  for (const s of [-1, 1]) {   // discos de las orejas
    hell(r * 0.1, s * r * 0.84, 3.4, 4.4, 0, pal.light, pal.line, 1.3);
    hell(r * 0.1, s * r * 0.84, 1.5, 2.3, 0, pal.dark);
  }
  ctx.save(); ctx.rotate(-ang); hell(-r * 0.38, -r * 0.42, r * 0.34, r * 0.16, -0.6, 'rgba(255,255,255,.32)'); ctx.restore();
}
function vlHeroFace(g) {
  const r = g.r, Q = g.o.pl;
  for (const s of [-1, 1]) {
    hell(r * 0.74, s * r * 0.22, 1.6, 2.4, 0, '#ffffff', '#0b1f55', 0.7);
    hcirc(r * 0.79, s * r * 0.21, 1.05, '#1e40af');
  }
  if ((Q && Q.megaT > 0) || g.rc > 0.6 && (g.o.charge || 0) > 0.3) hell(r * 0.95, 0, 0.9, 1.8, 0, '#7f1d1d');   // grita al soltar el cañonazo
}

// ---------------------------------------------------------------- balas
function vlLemon(x, y, a, r, col) {   // disparo pequeño: limón con núcleo blanco
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.55; ctx.drawImage(rkGlowSpr(VL_Y), -r * 3, -r * 3, r * 6, r * 6);
  ctx.globalAlpha = 0.35; hell(-r * 1.9, 0, r * 1.2, r * 0.6, 0, col);
  ctx.globalAlpha = 0.18; hell(-r * 3.4, 0, r * 1.1, r * 0.4, 0, col);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  hell(0, 0, r * 1.45, r * 1.05, 0, col, 'rgba(146,64,14,.65)', 1);
  hell(r * 0.25, -r * 0.1, r * 0.75, r * 0.45, 0, '#fffbeb');
  ctx.restore();
}
function vlPlasma(b, x, y, a) {   // cañonazo cargado: bola de plasma con colas en media luna
  const f = b.big || (b.r >= 14 ? 1 : 0.6), r = b.r, full = f >= 1, t = vlT(), fl = Math.floor(t * 30) % 2;
  const rgb = full ? VL_Y : VL_G;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.42; ctx.drawImage(rkGlowSpr(rgb), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2);
  for (let i = 2; i >= 0; i--) {   // colas: medias lunas que se quedan atrás
    const cx = -r * (0.75 + i * 0.62), R = r * (1.02 - i * 0.2), w = 0.22 + i * 0.05;
    ctx.globalAlpha = (0.75 - i * 0.2) * (0.85 + 0.15 * Math.sin(t * 50 + i));
    ctx.fillStyle = i === 0 ? (full ? 'rgba(254,240,138,1)' : 'rgba(217,249,157,1)') : full ? 'rgba(250,204,21,1)' : 'rgba(132,204,22,1)';
    ctx.beginPath(); ctx.arc(cx, 0, R, -1.25, 1.25); ctx.arc(cx - R * w, 0, R * 0.86, 1.18, -1.18, true); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  hell(0, 0, r * 1.08, r * 0.95, 0, full ? (fl ? '#fde047' : '#fef08a') : '#bef264', full ? 'rgba(161,98,7,.7)' : 'rgba(63,98,18,.7)', 1.4);
  ctx.globalCompositeOperation = 'lighter';
  hell(r * 0.12, 0, r * 0.68, r * 0.6, 0, fl ? 'rgba(255,255,255,.95)' : 'rgba(254,249,195,.95)');
  ctx.strokeStyle = `rgba(${VL_W},.7)`; ctx.lineWidth = 1.4;   // chispazo que corre por el borde
  const ph = t * 22; ctx.beginPath(); ctx.arc(0, 0, r * 1.15, ph, ph + 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 1.15, ph + Math.PI, ph + Math.PI + 0.7); ctx.stroke();
  ctx.restore();
}
function vlShotDraw(b, x, y, a) {
  if (b.big || b.r >= 14) vlPlasma(b, x, y, a); else vlLemon(x, y, a, b.r, b.color || '#fde047');
}
let vlSndT = 0;
function vlShotHit(b, e) {
  const big = b.big || (b.r >= 14 ? 1 : 0), x = e.x, y = e.y, a = Math.atan2(b.vy, b.vx);
  if (big) {
    const first = !b._vls; b._vls = 1;
    if (first) rkGlow(x, y, 36 + 34 * big, 0.16, big >= 1 ? VL_Y : VL_G);
    if (first) { rkRing(x, y, 6, 36 + 34 * big, 0.28, 4, big >= 1 ? VL_Y : VL_G, 0); kfx({ k: 'vlscorch', x, y, r: 16 + 12 * big, life: 3 }); }
    rkSparks(x, y, first ? Math.round(5 + 5 * big) : 3, 420, big >= 1 ? VL_Y : VL_G, a, 1.1);
    if (first) rfx({ k: 'vlpop', x, y, s: 16 + 12 * big, life: 0.16, rgb: VL_W });
    if (e.dead) { if (e.r >= 20 || e.elite || e.type === 'jefe' || e.type === 'tanque') vlOrbRing(x, y, 8, 1); else vlBoom(x, y, e.r); }
  } else {
    rfx({ k: 'vlpop', x: x - Math.cos(a) * e.r * 0.6, y: y - Math.sin(a) * e.r * 0.6, s: 9, life: 0.12, rgb: VL_Y });
    rkSparks(x - Math.cos(a) * e.r * 0.6, y - Math.sin(a) * e.r * 0.6, 3, 240, VL_Y, a + Math.PI, 1.2);
    if (e.dead) vlBoom(x, y, e.r);
  }
}
// explosión pequeña de los robots de la saga: 4 destellos en cruz que se abren
function vlBoom(x, y, r) {
  rfx({ k: 'vlboom', x, y, s: 10 + r * 0.6, life: 0.32 });
  rkGlow(x, y, 18 + r * 0.6, 0.12, VL_Y);
  if (game.t - vlSndT > 0.06) { vlSndT = game.t; sfx('hit'); }
}
// el anillo de esferas que se abren (como cuando cae un robot jefe)
function vlOrbRing(x, y, n, waves) {
  for (let w = 0; w < waves + 1; w++) for (let i = 0; i < n; i++) {
    const a = i * TAU / n + w * Math.PI / n, sp = w ? 110 : 190;
    rfx({ k: 'vlorb', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.6, life: 0.85, s: w ? 5 : 7, ph: i });
  }
  rkGlow(x, y, 46, 0.16, VL_C); rkRing(x, y, 8, 60, 0.3, 3, VL_C, 0);
  sfx('kill');
}
// Hoja metálica: sierra de acero pre-dibujada
function vlBladeSpr() {
  return rkSpr('vlblade', 72, (g, S) => {
    const c = S / 2, R = S * 0.46, Ri = S * 0.33, n = 8;
    g.translate(c, c);
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a0 = i * TAU / n; g.lineTo(Math.cos(a0) * Ri, Math.sin(a0) * Ri);
      g.lineTo(Math.cos(a0 + TAU / n * 0.62) * R, Math.sin(a0 + TAU / n * 0.62) * R);
      g.lineTo(Math.cos(a0 + TAU / n * 0.82) * Ri * 1.02, Math.sin(a0 + TAU / n * 0.82) * Ri * 1.02);
    }
    g.closePath();
    const gr = g.createLinearGradient(-R, -R, R, R); gr.addColorStop(0, '#f8fafc'); gr.addColorStop(0.45, '#cbd5e1'); gr.addColorStop(1, '#64748b');
    g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = '#1e293b'; g.stroke();
    g.beginPath(); g.arc(0, 0, Ri * 0.9, 0, TAU); g.fillStyle = '#94a3b8'; g.fill();
    g.beginPath(); g.arc(0, 0, Ri * 0.58, 0, TAU); g.fillStyle = '#334155'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#0f172a'; g.stroke();
    g.beginPath(); g.arc(0, 0, Ri * 0.24, 0, TAU); g.fillStyle = '#b91c1c'; g.fill();   // tornillo rojo del centro
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; g.beginPath(); g.arc(Math.cos(a) * Ri * 0.74, Math.sin(a) * Ri * 0.74, 2, 0, TAU); g.fillStyle = '#1e293b'; g.fill(); }
    g.beginPath(); g.arc(0, 0, R * 0.98, Math.PI * 1.05, Math.PI * 1.5); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke();
  });
}
function vlBladeDraw(b, x, y, a) {
  const r = b.r * 1.25, spr = vlBladeSpr(), sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, rot = vlT() * 30 + (b.x + b.y) * 0.01;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';   // estela de giro: dos copias atrás y un aro de luz
  for (let i = 2; i >= 1; i--) { ctx.globalAlpha = 0.22 / i; ctx.save(); ctx.translate(x - ux * i * 9, y - uy * i * 9); ctx.rotate(rot - i * 0.5); ctx.drawImage(spr, -r, -r, r * 2, r * 2); ctx.restore(); }
  ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgba(226,232,240,1)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r * 1.05, rot * 1.3, rot * 1.3 + 1.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 1.05, rot * 1.3 + Math.PI, rot * 1.3 + Math.PI + 1.2); ctx.stroke();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 6, r * 0.9, r * 0.45, 0, 0, TAU); ctx.fill();   // sombra en el suelo
  ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(spr, -r, -r, r * 2, r * 2);
  ctx.restore();
  if (OPT.fx !== 'bajo' && Math.random() < 0.25) rfx({ k: 'spark', x: b.x - ux * r, y: b.y - uy * r, vx: -ux * 80 + rand(-60, 60), vy: -uy * 80 + rand(-60, 60), drag: 0.05, life: 0.22, rgb: VL_O, len: 5 });
}
function vlBladeHit(b, e) {
  const a = Math.atan2(b.vy, b.vx);
  rkSparks(e.x, e.y, 6, 360, VL_O, a, 1.3);
  rfx({ k: 'vlpop', x: e.x, y: e.y, s: 12, life: 0.12, rgb: VL_W });
  rfx({ k: 'vlgash', x: e.x, y: e.y, a: a + Math.PI / 2 + rand(-0.4, 0.4), s: e.r * 1.5, life: 0.28, e });
  if (game.t - vlSndT > 0.05) { vlSndT = game.t; sfx('knife'); }
  if (e.dead) vlBoom(e.x, e.y, e.r);
}

// ---------------------------------------------------------------- habilidad, C y ulti (anfitrión)
function vlBlades() {   // Hoja metálica (mismo daño, número y velocidad de antes): ahora salen del cañón
  const n = 3 + (P.bladeExtra || 0), [x, y] = vlSpawn();
  for (let i = 0; i < n; i++) bulletOut(x, y, P.angle + (i - (n - 1) / 2) * 0.25, 640, 22 * P.wDmg, { life: 1.1, hitsLeft: 6, r: 10, color: '#cbd5e1', knock: 6, style: 'vlblade' });
  P.vlSw = 1.2; P.recoil = 1;
  sfx('throw'); sfx('knife');
}
function vlRush() { H.buff('Spd', 4); H.shield(1); P.vlRush = 4; }   // Perro cohete: lo mismo de antes, con el perro
function vlTick(dt) {
  if (P.vlSw > 0) P.vlSw = Math.max(0, P.vlSw - dt);
  if (P.vlRush > 0) P.vlRush = Math.max(0, P.vlRush - dt);
}

// ---------------------------------------------------------------- sonidos propios (solo para quien juega)
function vlTone(type, f0, f1, dur, vol, when) { const a = audio(); if (!a) return; try { tone(a, type, f0, f1, dur, vol, when || 0); } catch (err) { /* sin audio */ } }

// ---------------------------------------------------------------- vigilar cambios (cada cliente lanza sus efectos)
function vlWatch(Q, dt) {
  const s = Q._vl || (Q._vl = { rc: 0, ch: 0, mg: 0, ru: 0, sw: 0, dead: !!Q.dead, hx: Q.x, hy: Q.y, ha: Q.angle || 0, px: Q.x, py: Q.y, beep: 0, cm: 0 });
  const local = Q === me;
  if (Q.dead && !s.dead) { vlOrbRing(Q.x, Q.y, 8, 1); rkGlow(Q.x, Q.y, 120, 0.4, VL_C); if (local) for (let i = 0; i < 6; i++) vlTone('square', 880 - i * 110, 440 - i * 55, 0.09, 0.02, i * 0.07); }
  s.dead = !!Q.dead; if (Q.dead) { s.ch = 0; s.mg = 0; return; }
  const ch = Q.vcharge || 0, rc = Q.recoil || 0;
  // disparo (el retroceso salta a 1)
  if (rc > s.rc + 0.4) {
    const big = Q.megaT > 0 || s.ch > 0.35, f = Q.megaT > 0 ? 1 : s.ch;
    const [mx, my] = vlMuzzle(Q, 28), a = Q.angle || 0;
    if (Q.vlSw > 1.1) { rfx({ k: 'vlflash', x: mx, y: my, a, s: 12, life: 0.1, rgb: VL_W }); }
    else if (big) {
      const full = f >= 1, ult = Q.megaT > 0;
      rfx({ k: 'vlflash', x: mx, y: my, a, s: full ? 32 : 24, life: full ? 0.15 : 0.12, rgb: full ? VL_Y : VL_G });
      rkRing(mx, my, 6, ult ? 34 : full ? 46 : 32, 0.22, 3, full ? VL_Y : VL_G, 0);
      rkGlow(mx, my, ult ? 44 : full ? 64 : 48, 0.12, full ? VL_Y : VL_G);
      rkSparks(mx, my, full ? 6 : 4, 300, full ? VL_Y : VL_G, a + Math.PI, 0.9);   // chispas que salen hacia atrás
      if (full) kfx({ k: 'vlring', x: mx, y: my, r: 30, life: 0.4 });
      if (local) { vlTone('sawtooth', 300, 1500, 0.08, 0.03); vlTone('square', 1600, 200, 0.2, 0.02, 0.03); }
    } else {
      rfx({ k: 'vlflash', x: mx, y: my, a, s: 13, life: 0.08, rgb: VL_Y });
      if (local) vlTone('square', 1250, 620, 0.06, 0.016);
    }
  }
  s.rc = rc;
  // carga: motas que entran, rayitos y sonido que sube; al máximo, pitido en bucle
  if (ch > 0.12 && !(Q.megaT > 0)) {
    const [mx, my] = vlMuzzle(Q);
    s.cm -= dt; const rate = ch >= 1 ? 0.025 : ch > 0.35 ? 0.04 : 0.08;
    while (s.cm <= 0 && OPT.fx !== 'bajo') { s.cm += rate; const a = rand(0, TAU), d = rand(26, 46) * (ch >= 1 ? 1.4 : 1); rfx({ k: 'vlchg', x: mx + Math.cos(a) * d, y: my + Math.sin(a) * d, tx: mx, ty: my, life: rand(0.18, 0.28), rgb: ch >= 1 ? (Math.random() < 0.5 ? VL_Y : VL_G) : ch > 0.35 ? VL_G : VL_C }); }
    if (local) {
      if (s.ch < 0.35 && ch >= 0.35) vlTone('sawtooth', 220, 880, Math.max(0.25, 0.65 / (0.9 * (Q.busterFast || 1))), 0.012);
      if (s.ch < 1 && ch >= 1) { vlTone('square', 988, 988, 0.06, 0.02); vlTone('square', 1319, 1319, 0.08, 0.02, 0.07); rkRing(Q.x, Q.y, 10, 44, 0.3, 3, VL_Y, 0); }
      if (ch >= 1) { s.beep -= dt; if (s.beep <= 0) { s.beep = 0.22; vlTone('triangle', 1100, 1500, 0.07, 0.008); } }
    } else if (s.ch < 1 && ch >= 1) rkRing(Q.x, Q.y, 10, 44, 0.3, 3, VL_Y, 0);
  } else s.beep = 0;
  s.ch = Q.megaT > 0 ? 0 : ch;
  // arma copiada: destello al cambiar de colores
  if ((Q.vlSw || 0) > s.sw + 0.5) { rkRing(Q.x, Q.y, 14, 46, 0.25, 3, '243,213,138', 0); rkGlow(Q.x, Q.y, 40, 0.1, '243,213,138'); if (local) { vlTone('square', 523, 1046, 0.07, 0.015); vlTone('square', 784, 1568, 0.07, 0.015, 0.06); } }
  s.sw = Q.vlSw || 0;
  // perro cohete
  if ((Q.vlRush || 0) > s.ru + 1) { vlBeam(Q.x, Q.y, true); s.ha = Q.angle || 0; if (local) for (let i = 0; i < 5; i++) vlTone('square', 400 + i * 220, 500 + i * 260, 0.05, 0.014, i * 0.04); }
  if (s.ru > 0 && !(Q.vlRush > 0)) { vlBeam(Q.x, Q.y, false); if (local) for (let i = 0; i < 5; i++) vlTone('square', 1300 - i * 200, 1100 - i * 180, 0.05, 0.012, i * 0.04); }
  s.ru = Q.vlRush || 0;
  const mvx = Q.x - s.px, mvy = Q.y - s.py; s.px = Q.x; s.py = Q.y;
  if (mvx * mvx + mvy * mvy > 0.5) { const ta = Math.atan2(mvy, mvx); let d = ta - s.ha; d = Math.atan2(Math.sin(d), Math.cos(d)); s.ha += d * Math.min(1, dt * 10); }
  if (Q.vlRush > 0 && OPT.fx !== 'bajo') {   // fuego de los propulsores
    s.jt = (s.jt || 0) - dt;
    if (s.jt <= 0) { s.jt = 0.03; const ba = s.ha + Math.PI, sc = VIS_SCALE * 1.15; for (const side of [-1, 1]) { const bx = Q.x + Math.cos(ba) * 26 * sc + Math.cos(s.ha + Math.PI / 2) * side * 6 * sc, by = Q.y + Math.sin(ba) * 26 * sc + Math.sin(s.ha + Math.PI / 2) * side * 6 * sc; rfx({ k: 'vljet', x: bx, y: by, vx: Math.cos(ba) * 160 + rand(-30, 30), vy: Math.sin(ba) * 160 + rand(-30, 30), drag: 0.1, life: rand(0.18, 0.3), s: rand(4, 7) }); } }
  }
  // megacarga
  if (Q.megaT > 0 && !(s.mg > 0)) vlUltStart(Q, local);
  if (s.mg > 0 && !(Q.megaT > 0)) vlUltEnd(Q, local);
  if (Q.megaT > 0) {
    const n = Math.ceil(28 * Q.megaT / 6), n0 = Math.ceil(28 * s.mg / 6);
    if (n < n0 && local && s.fillT <= 0) vlTone('square', 700, 520, 0.03, 0.006);
    s.fillT = (s.fillT || 0) - dt;
    if (OPT.fx !== 'bajo' && Math.random() < 0.6) { const a = rand(0, TAU), d = rand(50, 90); rfx({ k: 'vlchg', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, tx: Q.x, ty: Q.y, life: rand(0.25, 0.4), rgb: Math.random() < 0.5 ? VL_Y : VL_C }); }
  }
  s.mg = Q.megaT || 0;
}
// rayo de teletransporte visto desde arriba: el aro de luz se cierra (llega) o se abre hacia el cielo (se va)
function vlBeam(x, y, arrive) {
  rfx({ k: 'vlbeam', x, y, life: arrive ? 0.42 : 0.38, arrive });
  if (arrive) { later(0.3, () => { rkRing(x, y, 14, 52, 0.25, 3, VL_R, 0); rkSparks(x, y, 8, 260, VL_R); }); }
  else rkRing(x, y, 14, 60, 0.3, 3, VL_R, 0);
}
function vlUltStart(Q, local) {
  const s = Q._vl; s.fillT = 0.55; s.ust = vlT();
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + rand(-0.1, 0.1), d = rand(200, 260); rfx({ k: 'vlsuck', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, tx: Q.x, ty: Q.y, life: 0.45 + i * 0.008, rgb: i % 2 ? VL_Y : VL_C, Q }); }
  later(0.45, () => { rkRing(Q.x, Q.y, 10, 140, 0.45, 6, VL_Y, 0); rkRing(Q.x, Q.y, 10, 90, 0.35, 3, VL_W, 0); rkGlow(Q.x, Q.y, 150, 0.3, VL_Y); if (game) game.shake = Math.max(game.shake, 7); });
  if (local) { vlTone('sawtooth', 120, 900, 0.45, 0.025); for (let i = 0; i < 14; i++) vlTone('square', 600 + i * 25, 600 + i * 25, 0.025, 0.012, 0.3 + i * 0.032); }   // la barra se llena pitando
}
function vlUltEnd(Q, local) {
  for (let i = 0; i < 28; i++) { const a = i * TAU / 28 + (vlT() * 0.6), sp = rand(140, 260); rfx({ k: 'vlseg', x: Q.x + Math.cos(a) * 44, y: Q.y + Math.sin(a) * 44, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.15, life: rand(0.5, 0.8), a, w: rand(-8, 8) }); }
  rkRing(Q.x, Q.y, 30, 120, 0.4, 4, VL_C, 0); rkGlow(Q.x, Q.y, 100, 0.25, VL_C);
  if (local) vlTone('triangle', 900, 180, 0.35, 0.02);
}

// ---------------------------------------------------------------- dibujo en el suelo (debajo de los personajes)
function drawVlGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) {
    if (o.k !== 'vlscorch' && o.k !== 'vlring') continue;
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'vlscorch') {   // quemadura del plasma
      g.globalAlpha = 0.5 * (1 - f) * Math.min(1, o.t * 10); g.fillStyle = '#0b0f14'; g.beginPath(); g.arc(x, y, o.r, 0, TAU); g.fill();
      if (f < 0.35) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f / 0.35); g.drawImage(rkGlowSpr(VL_O), x - o.r, y - o.r, o.r * 2, o.r * 2); g.globalCompositeOperation = 'source-over'; }
    } else {   // onda en el suelo al soltar un cañonazo
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * (1 - f); g.strokeStyle = `rgb(${VL_Y})`; g.lineWidth = 3 * (1 - f) + 1;
      g.beginPath(); g.ellipse(x, y, o.r * (0.4 + f * 1.6), o.r * (0.4 + f * 1.6), 0, 0, TAU); g.stroke(); g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1;
  }
  for (const Q of players) {
    if (!Q.c || Q.c.id !== 'voltio' || Q.dead) continue;
    const x = Q.x - cx, y = Q.y - cy; if (x < -150 || y < -150 || x > VW + 150 || y > VH + 150) continue;
    const ch = Q.vcharge || 0;
    if (ch >= 1 || Q.megaT > 0) {   // luz en el suelo al tenerlo cargado
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28 + 0.1 * Math.sin(vlT() * 20); g.drawImage(rkGlowSpr(Q.megaT > 0 ? VL_Y : VL_G), x - 60, y - 60, 120, 120); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    if (Q.megaT > 0) vlGauge(Q, x, y);
    if (Q.vlRush > 0) vlRushDraw(Q, x, y);
  }
}
// barra de energía de 28 muescas, en corro alrededor de los pies
function vlGauge(Q, x, y) {
  const g = ctx, s = Q._vl || {}, t = vlT(), fillP = s.ust !== undefined ? clamp((t - s.ust - 0.3) / 0.45, 0, 1) : 0, appear = s.ust !== undefined ? clamp((t - s.ust) / 0.3, 0, 1) : 0;
  const n = Math.min(Math.ceil(28 * Q.megaT / 6), Math.floor(28 * fillP)), R = 44, rot = t * 0.6;
  if (appear <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(0.6 + 0.4 * rkOut(appear), 0.6 + 0.4 * rkOut(appear));
  g.globalAlpha = 0.55 * appear; g.strokeStyle = '#020617'; g.lineWidth = 11; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  for (let i = 0; i < 28; i++) {
    const a = i * TAU / 28; g.save(); g.rotate(a); g.translate(R, 0);
    const on = i < n, last = on && i === n - 1;
    g.globalAlpha = (on ? 1 : 0.5) * appear; g.fillStyle = on ? (last && Math.floor(t * 10) % 2 ? '#ffffff' : '#fef08a') : '#1e293b';
    g.fillRect(-4, -3.2, 8, 6.4);
    if (on) { g.fillStyle = '#f59e0b'; g.fillRect(-4, 1.6, 8, 1.6); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-4, -3.2, 8, 1.3); }
    g.restore();
  }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.strokeStyle = `rgb(${VL_Y})`; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, R + 8, 0, TAU * n / 28); g.stroke();
  g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// el perro cohete visto desde arriba: tabla roja con cabeza, orejas y dos propulsores
function vlRushDraw(Q, x, y) {
  const g = ctx, s = Q._vl || { ha: Q.angle || 0 }, a = s.ha, sc = VIS_SCALE, t = vlT();
  const life = Q.vlRush, inA = clamp((4 - life) / 0.25, 0, 1), outA = clamp(life / 0.2, 0, 1), al = Math.min(inA, outA);
  const flick = inA < 1 ? (Math.floor(t * 30) % 2 ? 1 : 0.35) : 1;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(sc * 1.15, sc * 1.15); g.globalAlpha = al * flick;
  const bob = Math.sin(t * 9) * 1.2;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(4, 10, 30, 12, 0, 0, TAU); g.fill();   // sombra: flota un poco
  g.translate(2, bob);
  g.globalCompositeOperation = 'lighter';   // llamas de los propulsores
  for (const sd of [-1, 1]) {
    const L = 16 + Math.sin(t * 60 + sd) * 4;
    g.globalAlpha = 0.85 * al; g.fillStyle = 'rgba(253,186,116,1)'; g.beginPath(); g.moveTo(-24, sd * 6 - 3.5); g.lineTo(-24 - L, sd * 6); g.lineTo(-24, sd * 6 + 3.5); g.fill();
    g.fillStyle = 'rgba(254,249,195,1)'; g.beginPath(); g.moveTo(-24, sd * 6 - 2); g.lineTo(-24 - L * 0.55, sd * 6); g.lineTo(-24, sd * 6 + 2); g.fill();
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = al * flick;
  for (const sd of [-1, 1]) hrect(-27, sd * 6 - 4, 8, 8, '#64748b', '#1e293b', 1.2, 2);   // propulsores
  hrect(-23, -11, 38, 22, '#dc2626', '#450a0a', 2, 9);   // lomo
  hrect(-19, -8.5, 28, 4, 'rgba(255,255,255,.28)', null, 0, 2);
  hrect(-4, -11, 4, 22, '#fde047', '#713f12', 1, 1);   // banda amarilla
  hcirc(18, 0, 9, '#dc2626', '#450a0a', 2);   // cabeza
  for (const sd of [-1, 1]) hpoly([[14, sd * 5], [6, sd * 14], [18, sd * 8]], '#b91c1c', '#450a0a', 1.2);   // orejas
  hell(26, 0, 4.5, 4, 0, '#f1f5f9', '#450a0a', 1);   // hocico
  hcirc(29.5, 0, 1.8, '#0f172a');
  for (const sd of [-1, 1]) { hcirc(21, sd * 3.6, 1.9, '#ffffff'); hcirc(21.7, sd * 3.6, 1.1, '#0f172a'); }
  hrect(-30, -1.5, 6, 3, '#dc2626', '#450a0a', 1, 1.5);   // cola
  g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- dibujo en el aire (encima de los personajes)
function drawVlAir(cx, cy) {
  const g = ctx, dt = Math.min(0.05, Math.max(0, game.t - (drawVlAir.t || game.t))); drawVlAir.t = game.t;
  for (const Q of players) if (Q.c && Q.c.id === 'voltio') vlWatch(Q, dt);
  for (const Q of players) {   // carga en la boca del cañón y aura de la megacarga
    if (!Q.c || Q.c.id !== 'voltio' || Q.dead) continue;
    const ch = Q.megaT > 0 ? 1 : Q.vcharge || 0; if (ch <= 0.12) continue;
    const [mx0, my0] = vlMuzzle(Q), mx = mx0 - cx, my = my0 - cy, t = vlT(), full = ch >= 1;
    const rgb = full ? VL_Y : ch > 0.35 ? VL_G : VL_C;
    g.save(); g.globalCompositeOperation = 'lighter';
    const R = 6 + ch * 14 + (full ? Math.sin(t * 30) * 3 : 0);
    g.globalAlpha = 0.85; g.drawImage(rkGlowSpr(rgb), mx - R * 1.6, my - R * 1.6, R * 3.2, R * 3.2);
    g.globalAlpha = 1; g.fillStyle = full ? (Math.floor(t * 30) % 2 ? '#ffffff' : '#fef9c3') : '#ecfeff'; g.beginPath(); g.arc(mx, my, 2 + ch * 4, 0, TAU); g.fill();
    if (ch > 0.35) {   // arcos que giran alrededor de la boca
      g.strokeStyle = `rgba(${rgb},.9)`; g.lineWidth = 2; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const ph = t * (full ? 16 : 10) + i * TAU / 3, rr = 8 + ch * 7; g.beginPath(); g.arc(mx, my, rr, ph, ph + 1.1); g.stroke(); }
    }
    if (full) {   // al máximo: medias lunas que giran alrededor de todo el cuerpo y rayitos
      const px = Q.x - cx, py = Q.y - cy;
      for (let i = 0; i < 3; i++) {
        const ph = -t * 9 + i * TAU / 3, rr = 27 + Math.sin(t * 12 + i) * 2;
        g.strokeStyle = i % 2 ? `rgba(${VL_G},.75)` : `rgba(${VL_Y},.8)`; g.lineWidth = 3;
        g.beginPath(); g.arc(px, py, rr, ph, ph + 1.3); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(px, py, rr, ph + 0.9, ph + 1.3); g.stroke();
      }
      if (Math.floor(t * 20) % 3 === 0) {
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath();
        const a0 = rand(0, TAU); let lx = mx + Math.cos(a0) * 6, ly = my + Math.sin(a0) * 6; g.moveTo(lx, ly);
        for (let k = 0; k < 3; k++) { lx += Math.cos(a0 + rand(-0.8, 0.8)) * 6; ly += Math.sin(a0 + rand(-0.8, 0.8)) * 6; g.lineTo(lx, ly); }
        g.stroke();
      }
    }
    g.restore();
  }
  for (const o of RFX) {
    const k = o.k; if (k.charCodeAt(0) !== 118 || k.charCodeAt(1) !== 108) continue;   // 'vl'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (x < -120 || y < -120 || x > VW + 120 || y > VH + 120) continue;
    if (k === 'vlflash') {   // fogonazo en estrella de 4 puntas, alargado hacia delante
      const s = o.s * (0.7 + 0.5 * rkOut(f * 2)), al = 1 - f;
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al * 0.8; g.drawImage(rkGlowSpr(o.rgb), -s * 1.2, -s * 1.2, s * 2.4, s * 2.4);
      g.globalAlpha = al; g.fillStyle = '#ffffff';
      g.beginPath(); g.moveTo(s * 1.3, 0); g.lineTo(s * 0.12, s * 0.16); g.lineTo(0, s * 0.55); g.lineTo(-s * 0.12, s * 0.16); g.lineTo(-s * 0.45, 0); g.lineTo(-s * 0.12, -s * 0.16); g.lineTo(0, -s * 0.55); g.lineTo(s * 0.12, -s * 0.16); g.closePath(); g.fill();
      g.restore();
    } else if (k === 'vlpop') {   // chispa «tink» en cruz
      const s = o.s * (0.6 + 0.6 * f), al = 1 - f;
      g.save(); g.translate(x, y); g.rotate(0.785); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al;
      g.fillStyle = `rgb(${o.rgb})`;
      g.beginPath(); g.moveTo(s, 0); g.lineTo(s * 0.15, s * 0.15); g.lineTo(0, s); g.lineTo(-s * 0.15, s * 0.15); g.lineTo(-s, 0); g.lineTo(-s * 0.15, -s * 0.15); g.lineTo(0, -s); g.lineTo(s * 0.15, -s * 0.15); g.closePath(); g.fill();
      g.restore();
    } else if (k === 'vlboom') {   // 4 destellos que se abren en cruz y un núcleo que parpadea
      const d = o.s * rkOut(f) * 1.4, al = 1 - f * f;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al;
      g.globalAlpha = al * 0.5; g.drawImage(rkGlowSpr(VL_Y), x - o.s * 1.2, y - o.s * 1.2, o.s * 2.4, o.s * 2.4); g.globalAlpha = al;
      for (let i = 0; i < 4; i++) {
        const a = 0.785 + i * Math.PI / 2, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, ss = o.s * 0.5 * (1 - f * 0.6);
        g.fillStyle = f < 0.5 ? '#ffffff' : `rgb(${VL_Y})`;
        g.beginPath(); g.moveTo(px + ss, py); g.lineTo(px + ss * 0.2, py + ss * 0.2); g.lineTo(px, py + ss); g.lineTo(px - ss * 0.2, py + ss * 0.2); g.lineTo(px - ss, py); g.lineTo(px - ss * 0.2, py - ss * 0.2); g.lineTo(px, py - ss); g.lineTo(px + ss * 0.2, py - ss * 0.2); g.closePath(); g.fill();
      }
      if (Math.floor(o.t * 30) % 2 === 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, o.s * 0.35 * (1 - f), 0, TAU); g.fill(); }
      g.restore();
    } else if (k === 'vlorb') {   // esferas del anillo: núcleo blanco y borde celeste que laten
      const pul = Math.floor(o.t * 16 + o.ph) % 2, s = o.s * (pul ? 1 : 0.8), al = f > 0.75 ? (1 - f) / 0.25 : 1;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.45; g.drawImage(rkGlowSpr(VL_C), x - s * 2, y - s * 2, s * 4, s * 4);
      g.globalAlpha = al; g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - s * 0.15, y - s * 0.15, s * 0.55, 0, TAU); g.fill();
      g.restore();
    } else if (k === 'vlchg') {   // motas que entran en el cañón
      const p = rkOut(f), px = x + (o.tx - o.x) * p, py = y + (o.ty - o.y) * p;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95 * Math.min(1, f * 4);
      g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 1.8; g.lineCap = 'round';
      const bx = x + (o.tx - o.x) * Math.max(0, p - 0.25), by = y + (o.ty - o.y) * Math.max(0, p - 0.25);
      g.beginPath(); g.moveTo(bx, by); g.lineTo(px, py); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py, 1.4, 0, TAU); g.fill(); g.restore();
    } else if (k === 'vlsuck') {   // rayos de energía que se meten en él al empezar la megacarga
      const Q = o.Q, tx = (Q ? Q.x : o.tx) - cx, ty = (Q ? Q.y : o.ty) - cy, p = f * f, hx = x + (tx - x) * p, hy = y + (ty - y) * p, tl = x + (tx - x) * Math.max(0, p - 0.35), tly = y + (ty - y) * Math.max(0, p - 0.35);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, f * 5);
      g.strokeStyle = `rgba(${o.rgb},.85)`; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(tl, tly); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(tl, tly); g.lineTo(hx, hy); g.stroke();
      g.drawImage(rkGlowSpr(o.rgb), hx - 9, hy - 9, 18, 18); g.restore();
    } else if (k === 'vlseg') {   // muescas de la barra que salen volando al acabar
      g.save(); g.translate(x, y); g.rotate(o.a + o.w * o.t); g.globalAlpha = Math.min(1, (1 - f) * 2);
      g.fillStyle = f < 0.3 ? '#ffffff' : '#fef08a'; g.fillRect(-4, -3, 8, 6); g.fillStyle = '#f59e0b'; g.fillRect(-4, 1.5, 8, 1.5); g.restore();
    } else if (k === 'vlgash') {   // tajo blanco de la sierra sobre el mob
      const e = o.e, gx = (e && !e.dead ? e.x : o.x) - cx, gy = (e && !e.dead ? e.y : o.y) - cy, L = o.s * (0.6 + 0.4 * rkOut(f * 3));
      g.save(); g.translate(gx, gy); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f;
      g.strokeStyle = `rgba(${VL_O},.9)`; g.lineWidth = 4 * (1 - f) + 1; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-L * 0.8, 0); g.lineTo(L * 0.8, 0); g.stroke(); g.restore();
    } else if (k === 'vljet') {   // fuego de los propulsores del perro
      const s = o.s * (1 - f * 0.5);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * (1 - f);
      g.drawImage(rkGlowSpr(f < 0.35 ? VL_Y : VL_O), x - s * 2, y - s * 2, s * 4, s * 4); g.restore();
    } else if (k === 'vlbeam') {   // teletransporte: aro de luz roja que se cierra (llega) o se abre (se va), con rayitas
      const p = o.arrive ? 1 - rkOut(f) : rkOut(f), R = 8 + p * 46, al = o.arrive ? Math.min(1, (1 - f) * 3) : 1 - f;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.28;
      g.drawImage(rkGlowSpr(VL_R), x - 22, y - 22, 44, 44); g.globalAlpha = al;
      g.strokeStyle = `rgba(${VL_R},.95)`; g.lineWidth = 5 * (1 - f) + 2; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * 0.92, 0, TAU); g.stroke();
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + o.t * 3, r0 = R * 0.75, r1 = R * 1.2; g.strokeStyle = `rgba(${VL_R},.55)`; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke(); }
      g.restore();
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------- registro
AIB.buster = { hit: vlShotHit, draw: vlShotDraw };
AIB.vlblade = { hit: vlBladeHit, draw: vlBladeDraw };
Object.assign(HEROES.voltio, { head: VL_PAL.base.dark, suit: VL_PAL.base.light, line: VL_PAL.base.line, fist: VL_PAL.base.dark, weapon: vlHeroWeapon, top: vlHeroTop, face: vlHeroFace });
