'use strict';
// =============================================================== Mecha-Kaiju → Mechagodzilla en 2 skins
//  · Mechagodzilla (1974, la normal): plateado con remaches, hocico redondeado, ojos amarillos y aletas dorsales. Dispara
//    los misiles de los dedos (tres por mano, alternando), la cabeza gira a toda velocidad y levanta la barrera azul,
//    C = Rayo espacial de los ojos (dos haces arcoíris) y la ulti «Ataque total»: Rayo espacial + láser del pecho a la vez
//    y una lluvia de misiles de dedos y rodillas.
//  · Mechagodzilla (MonsterVerse): metal oscuro con luces rojas, propulsores en la espalda y una cola larga con una sierra
//    de cuchillas giratorias en la punta. Pega puñetazos, embiste con los propulsores, C = barrido con la cola sierra y la
//    ulti es el Grito de protones: un láser rojo finísimo y brutal por la boca.
// Mismo daño por segundo y tiempos que el Mecha-Kaiju de siempre. Prefijo `mz`.
const MZ_RED = '255,46,46', MZ_HOT = '255,150,60', MZ_AMB = '253,224,71', MZ_BLU = '96,165,250', MZ_W = '255,255,255';
function mzPl(g) { return g.o && g.o.pl; }
function mzShield(Q) { return !!Q && zones.some(z => z.type === 'bubble' && z.hex && z.o === Q && z.t < z.life); }
const MZ_RAINBOW = ['#ff4d4d', '#ffa94d', '#ffe14d', '#6bff6b', '#4dd2ff', '#9d7bff'];

// ================================================================ MECHAGODZILLA 1974 (la normal)
function mzBack74(g) {   // cola de segmentos plateados que se balancea y aletas dorsales en forma de hoja
  const r = g.r, t = g.t, c = ctx;
  for (let i = 5; i >= 0; i--) {
    const k = i / 5, x = -r * (0.75 + k * 1.45), y = Math.sin(t * 2.2 - i * 0.55) * i * 1.3, s = r * (0.34 - k * 0.2);
    c.save(); c.translate(x, y); c.rotate(Math.cos(t * 2.2 - i * 0.55) * 0.15 * i);
    hrect(-s * 0.9, -s, s * 1.8, s * 2, i % 2 ? '#9aa4b1' : '#c3cad4', '#1b2430', 1.3, s * 0.5);
    hrect(-s * 0.9, -s * 0.15, s * 1.8, s * 0.3, 'rgba(27,36,48,.45)');   // junta
    hell(-s * 0.3, -s * 0.5, s * 0.5, s * 0.18, 0, 'rgba(255,255,255,.4)');
    c.restore();
  }
  for (let k = 0; k < 4; k++) {   // aletas dorsales: dos filas de hojas plateadas que asoman por detrás de la cabeza
    const x = -r * (0.7 + k * 0.3), s = r * (0.62 - k * 0.1), sw = Math.sin(t * 2.2 - k * 0.55) * k * 0.8;
    for (const sd of [-1, 1]) { skPoly(c, [[x + s * 0.45, sw + sd * 2], [x - s * 0.55, sw + sd * (s * 0.95 + 2)], [x - s * 0.2, sw + sd * (s * 0.3 + 2)], [x - s * 0.5, sw + sd * 2]], sd < 0 ? '#eef2f7' : '#a7b0bc', '#2b3542', 1.2);
      c.strokeStyle = 'rgba(43,53,66,.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + s * 0.1, sw + sd * 3); c.lineTo(x - s * 0.4, sw + sd * (s * 0.7 + 2)); c.stroke(); }
  }
}
function mzWeapon74(g) {   // antebrazos plateados; los dedos son bocas de misil que se encienden al disparar
  const r = g.r, pl = mzPl(g), rc = g.rc, hand = pl ? (pl.mzHand | 0) : 0;
  for (const s of [-1, 1]) {
    const fire = (s < 0) === (hand === 1), b = fire ? rc * 4 : 0, y = s * r * 0.78, hx = r * 1.02 - b;
    hrect(r * 0.2 - b, y - 4.5, hx - r * 0.2, 9, '#b7bfca', '#1b2430', 1.2, 3); hrect(r * 0.25 - b, y - 3.8, hx - r * 0.3, 2.2, 'rgba(255,255,255,.5)');
    for (let k = 0; k < 3; k++) hcirc(r * 0.35 + k * 5 - b, y + 2, 0.9, '#5b6573');   // remaches del antebrazo
    hcirc(hx, y, 6.2, '#cfd6df', '#1b2430', 1.4); hell(hx - 1.5, y - 2, 2.6, 1.3, 0, 'rgba(255,255,255,.6)');
    for (let k = -1; k <= 1; k++) {
      const fx = hx + 6.5, fy = y + k * 3; hrect(hx + 2, fy - 1.3, 5, 2.6, '#aeb7c3', '#1b2430', 0.8, 1); hcirc(fx, fy, 1.3, '#2b3340');
      if (fire && rc > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = rc; ctx.drawImage(rkGlowSpr(MZ_HOT), fx - 6, fy - 6, 12, 12); ctx.restore(); }
    }
  }
}
function mzSpinOf(pl) { return pl && mzShield(pl) ? game.t * 26 : 0; }
function mzTop74(g) {   // cabeza: hocico redondeado, cresta, cejas de placa y remaches (gira entera con la barrera)
  const r = g.r, c = ctx, sp = mzSpinOf(mzPl(g));
  c.save(); c.rotate(sp);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.2; hcirc(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, 1.1, '#6b7480'); }   // remaches del cuello
  c.strokeStyle = 'rgba(27,36,48,.5)'; c.lineWidth = 1; efCirc(c, 0, 0, r * 0.66);
  skPoly(c, [[-r * 0.85, 0], [-r * 0.15, -r * 0.16], [r * 0.25, 0], [-r * 0.15, r * 0.16]], '#eef2f7', '#4b5563', 1);   // cresta central
  hell(r * 0.5, 0, r * 0.48, r * 0.4, 0, '#dfe5ec', '#1b2430', 1.6);   // hocico
  hell(r * 0.4, -r * 0.14, r * 0.22, r * 0.08, -0.2, 'rgba(255,255,255,.55)');
  c.strokeStyle = '#1b2430'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(r * 0.92, -r * 0.2); c.lineTo(r * 0.92, r * 0.2); c.stroke();   // boca
  for (const s of [-1, 1]) skPoly(c, [[r * 0.05, s * r * 0.5], [r * 0.5, s * r * 0.48], [r * 0.32, s * r * 0.28], [0, s * r * 0.32]], '#aeb7c3', '#1b2430', 1.1);   // cejas de placa
  c.restore();
}
function mzFace74(g) {   // ojos amarillos que se encienden con la carga
  const r = g.r, c = ctx, pl = mzPl(g), sp = mzSpinOf(pl), b = pl && pl.breath, hot = b ? (b.phase === 'charge' ? 1 - b.t / b.total : 1) : 0;
  c.save(); c.rotate(sp); c.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) {
    const x = r * 0.42, y = s * r * 0.3; c.globalAlpha = 0.55 + hot * 0.45; c.drawImage(rkGlowSpr(MZ_AMB), x - 6 - hot * 6, y - 6 - hot * 6, 12 + hot * 12, 12 + hot * 12);
    c.globalAlpha = 1; hell(x, y, 3.4, 1.5, s * 0.35, '#fef9c3');
  }
  c.restore();
}
HEROES.mz74 = { head: '#d5dbe3', suit: '#a3acb8', line: '#1b2430', fist: '#cfd6df', back: mzBack74, weapon: mzWeapon74, top: mzTop74, face: mzFace74 };

// ---------------------------------------------------------------- misiles de los dedos
function mzFinger() {
  if (P.fireCd > 0) return false;
  const c = P.c; P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * rateBonus());
  P.mzHand = (P.mzHand | 0) ^ 1;
  const s = P.mzHand ? -1 : 1, a0 = P.angle, px = -Math.sin(a0), py = Math.cos(a0), n = 3 + P.extraProj;
  const hx = P.x + Math.cos(a0) * 24 + px * s * P.r * 0.72, hy = P.y + Math.sin(a0) * 24 + py * s * P.r * 0.72;
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2, a = a0 + k * 0.07 + rand(-0.03, 0.03);
    bulletOut(hx + px * k * 3, hy + py * k * 3, a, c.bulletSpeed * rand(0.92, 1.08), c.dmg * P.wDmg / 3, { life: c.range * P.rangeMult / c.bulletSpeed, hitsLeft: 1 + P.pierce, r: 4, color: '#fca5a5', knock: c.knock / 2, style: 'skfinger', mk: 1 });
  }
  rfx({ k: 'mzfin', x: hx, y: hy, a: a0, life: 0.12 }); rkSmoke(hx, hy, 8, 0.4, 14);
  stats.shots++; P.recoil = 1; P.lastShotT = game.t; sfx('mzfire');
  return true;
}
AIB.skfinger = {
  draw(b, x, y, a) {
    const g = ctx, big = b.big ? 1.6 : 1;
    if (!b._mz) b._mz = game.t; else if (game.t - b._mz > 0.05) { b._mz = game.t; rfx({ k: 'mzpuff', x: b.x - Math.cos(a) * 8, y: b.y - Math.sin(a) * 8, life: 0.35, s: 4 * big }); }
    g.save(); g.translate(x, y); g.rotate(a); g.scale(big, big);
    g.globalCompositeOperation = 'lighter'; const fl = 0.8 + 0.4 * Math.sin(game.t * 70 + x);
    g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(MZ_HOT), -16 * fl - 5, -5, 16 * fl, 10); g.globalAlpha = 1; g.drawImage(rkGlowSpr(MZ_W), -8, -3, 6, 6);
    g.globalCompositeOperation = 'source-over';
    hrect(-6, -1.8, 10, 3.6, '#d4dae2', '#1b2430', 0.9, 1.5); hrect(-5, -1.6, 8, 1.1, '#ffffff');
    g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(4, -1.8); g.lineTo(7.5, 0); g.lineTo(4, 1.8); g.closePath(); g.fill();   // punta roja
    g.restore();
  },
  hit(b, e) {
    rkGlow(b.x, b.y, b.big ? 40 : 18, 0.12, MZ_HOT); if (OPT.fx !== 'bajo') rkSparks(b.x, b.y, b.big ? 8 : 3, 200, '255,200,120');
    rfx({ k: 'mzpop', x: b.x, y: b.y, life: 0.22, s: b.big ? 30 : 13 });
  },
};

// ---------------------------------------------------------------- barrera giratoria (cabeza que gira) y rayo espacial (C)
function mz74Barrier() {
  const hp = (400 + P.level * 25) * (P.hexPow || 1);
  zones.push({ type: 'bubble', shell: true, hex: true, follow: true, x: P.x, y: P.y, r: 95, t: 0, life: 4 + ((P.hexPow || 1) - 1) * 2, tick: 0, hp, maxHp: hp, seed: Math.random() * 6, mz: 1 });
  rkRing(P.x, P.y, 20, 110, 0.4, 5, MZ_BLU, 0); rkGlow(P.x, P.y, 70, 0.2, MZ_BLU); game.shake = Math.max(game.shake, 4); sfx('magic'); sfx('mzspin');
}
function mzSpaceBeam(Q, dmg, L, life) {   // dos haces arcoíris de los ojos (daña en línea)
  const a = Q.angle, ex = Q.x + Math.cos(a) * Q.r * 0.6, ey = Q.y + Math.sin(a) * Q.r * 0.6;
  const res = asP(Q, () => skHitLine(ex, ey, a, L, 18, dmg, 99, 10));
  rfx({ k: 'mzeye', x: ex, y: ey, a, L: res.L, life, o: Q });
  rkGlow(ex + Math.cos(a) * res.L, ey + Math.sin(a) * res.L, 50, 0.25, MZ_AMB);
  for (const e of res.hits) { rkSparks(e.x, e.y, 4, 220, '255,255,255'); rkGlow(e.x, e.y, 24, 0.12, '157,123,255'); }
  sfx('zap'); game.shake = Math.max(game.shake, 5);
}

// ---------------------------------------------------------------- Ataque total (ulti)
function mz74Ult() {
  P.breath = { phase: 'charge', t: 0.8, total: 0.8, ang: P.angle, tick: 0, len: 0, pal: 'red', wide: 1.2, eye: P.r + 4, sk: 1, mz: 74 };
  const n = 10 + (P.evoUlt ? 10 : 0);
  for (let k = 0; k < n; k++) later(0.25 + k * 0.08, () => {
    const knee = k >= 10, s = k % 2 ? -1 : 1, a0 = P.angle + (knee ? Math.PI * 0.5 * s : 0), px = -Math.sin(P.angle), py = Math.cos(P.angle);
    const x = P.x + px * s * P.r * (knee ? 0.5 : 0.8), y = P.y + py * s * P.r * (knee ? 0.5 : 0.8);
    bulletOut(x, y, a0 + rand(-1.0, 1.0), 520, 35 * P.wDmg, { life: 2.5, r: 7, color: '#ef4444', knock: 10, style: 'skfinger', big: 1, homing: 5, boom: { r: 75, k: 1 }, mk: 1 });
    rfx({ k: 'mzfin', x, y, a: a0, life: 0.14 });
  });
  game.flash = Math.max(game.flash, 0.15);
}
function mzArco(g, at, L, seg, w, al, [x0, y0, x1, y1], s) {   // haz arcoíris continuo: los colores se funden y corren hacia delante, con halo, cuerpo y alma blanca
  if (!(L > 2)) return; const R = [[255, 70, 84], [255, 158, 44], [255, 232, 74], [84, 240, 128], [70, 178, 255], [172, 104, 255]], N = Math.min(40, Math.max(4, Math.ceil(L / 26))), q = g.createLinearGradient(x0, y0, x1, y1);
  for (let i = 0; i <= N; i++) { const v = (((i / N * L / 34 - game.t * 9 + s) % 6) + 6) % 6, a = R[Math.floor(v)], b = R[(Math.floor(v) + 1) % 6], k = v % 1; q.addColorStop(i / N, `rgb(${a.map((c, n) => Math.round(c + (b[n] - c) * k)).join(',')})`); }
  const low = OPT.fx === 'bajo', paso = low ? 16 : 8, C = [], T = game.t; for (let d = 0; ; d = Math.min(L, d + paso)) { C.push([...at(d), d]); if (d >= L) break; }
  // la cinta tiene cuerpo: se afina al salir del ojo, engorda y adelgaza con el giro y lleva nervios de luz que corren
  const cinta = (k, fino, fase) => { const A = [], B = []; for (let n = 0; n < C.length; n++) { const p = C[Math.max(0, n - 1)], u = C[Math.min(C.length - 1, n + 1)], h = Math.atan2(u[1] - p[1], u[0] - p[0]), d = C[n][2], v = Math.min(1, 0.25 + d / 90) * (fino ? 0.35 + 0.65 * Math.abs(Math.sin(d * 0.021 - T * 11 + fase)) : 0.78 + 0.22 * Math.sin(d * 0.03 - T * 14 + s) + 0.08 * Math.sin(d * 0.13 - T * 37)), r = w * k * v / 2, nx = -Math.sin(h), ny = Math.cos(h); A.push([C[n][0] + nx * r, C[n][1] + ny * r]); B.push([C[n][0] - nx * r, C[n][1] - ny * r]); } g.beginPath(); A.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); for (let n = B.length - 1; n >= 0; n--) g.lineTo(B[n][0], B[n][1]); g.closePath(); g.fill(); };
  g.save(); g.lineJoin = 'round'; g.fillStyle = q; g.globalCompositeOperation = 'lighter'; for (const [k, o] of low ? [[2.2, 0.22]] : [[4.2, 0.1], [3, 0.14], [2, 0.24]]) { g.globalAlpha = al * o; cinta(k, false, 0); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = al * 0.9; cinta(1.05, false, 0); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff'; g.globalAlpha = al * 0.35; cinta(0.62, true, s); g.globalAlpha = al * 0.95; cinta(0.3, true, s);
  if (!low) for (let n = 0; n < Math.min(16, L / 40); n++) { const v = T * (1.1 + srnd(n, 6101)) + srnd(n, 6102), f = v % 1, z = Math.floor(v) * 17 + n, c = C[Math.min(C.length - 1, Math.floor(C.length * Math.min(1, srnd(z, 6103) + f * 0.12)))], r = 2 + 3 * (1 - f), o = (srnd(z, 6104) - 0.5) * w * (1 + 3 * f), h = Math.atan2(y1 - y0, x1 - x0); g.globalAlpha = al * Math.sin(Math.PI * f); g.drawImage(cdSoft('255,255,255'), c[0] - Math.sin(h) * o - r, c[1] + Math.cos(h) * o - r, r * 2, r * 2); }
  g.restore();
}
function mzBeam74(Q, b, cx, cy, w, fade) {   // láser naranja del pecho + dos haces arcoíris de los ojos que se cruzan al final
  const g = ctx, a = b.ang, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, L = b.len || 0, t = game.t;
  const ox = Q.x - cx + ux * Q.r * 0.3, oy = Q.y - cy + uy * Q.r * 0.3, ex = ox + ux * L, ey = oy + uy * L;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  // láser del pecho
  g.globalCompositeOperation = 'source-over'; efChorro(g, ox, oy, a, L, w * 0.62, fade, '#ff6a1a', 60); g.globalCompositeOperation = 'lighter';
  // haces arcoíris de los ojos: bandas de colores que corren hacia delante
  for (const s of [-1, 1]) {
    const sx = Q.x - cx + ux * Q.r * 0.75 + px * s * Q.r * 0.3, sy = Q.y - cy + uy * Q.r * 0.75 + py * s * Q.r * 0.3, seg = 18, n = Math.max(1, Math.ceil(L / seg));
    const at = d => { const off = (1 - Math.min(1, d / 120)) * s * Q.r * 0.3 + Math.sin(d * 0.03 - t * 14) * w * 0.75 * s * Math.min(1, d / 120); return [ox + ux * d + px * off, oy + uy * d + py * off]; };
    mzArco(g, at, L, seg, w * 0.44, fade, [ox, oy, ex, ey], s);   // se trenzan alrededor del láser del pecho
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = fade; g.drawImage(rkGlowSpr(MZ_AMB), sx - 12, sy - 12, 24, 24);
  }
  // fogonazos: pecho y punto de impacto
  g.globalAlpha = fade; g.drawImage(rkGlowSpr(MZ_HOT), ox - w, oy - w, w * 2, w * 2);
  const pul = 1 + 0.25 * Math.sin(t * 40); g.drawImage(rkGlowSpr(MZ_HOT), ex - w * 2.2 * pul, ey - w * 2.2 * pul, w * 4.4 * pul, w * 4.4 * pul); g.drawImage(rkGlowSpr(MZ_W), ex - w * 0.8, ey - w * 0.8, w * 1.6, w * 1.6);
  g.restore();
  if (Math.random() < 0.5) { rkSparks(ex + cx, ey + cy, 2, 320, Math.random() < 0.5 ? MZ_HOT : '157,123,255'); }
  if (Math.random() < 0.25) kfx({ k: 'mzburn', x: ex + cx, y: ey + cy, life: 2.5, r: w * 0.9, a });
}

// ================================================================ MECHAGODZILLA (MONSTERVERSE)
// «Godzilla vs. Kong» (2021): plata metálica (gunmetal) con algo de negro, luz roja que asoma entre las placas y partes
// rojas en brazos, pecho, tobillos y aletas dorsales. La cola acaba en un taladro de varias púas que giran a toda velocidad.
const MZV_S = '#c3cad3', MZV_M = '#959eab', MZV_D = '#555d69', MZV_K = '#262b33', MZV_L = '#12161b';
const MZV_DRILL_T = 0.85;   // lo que dura la estocada del taladro (C)
function mzDrillP(pl) { return pl && pl.mzSaw > game.t ? clamp(1 - (pl.mzSaw - game.t) / MZV_DRILL_T, 0, 1) : -1; }   // progreso de la estocada (-1: no está)
function mzDrillE(p) { return p < 0 ? 0 : p < 0.22 ? rkOut(p / 0.22) : p < 0.72 ? 1 : 1 - mzIn((p - 0.72) / 0.28); }   // cuánto ha llegado la cola a su sitio
function mzIn(x) { return x * x; }
function mzDrill(x, y, ang, len, w, rot, fast) {   // punta de taladro: tres púas retorcidas alrededor de un núcleo rojo, que giran
  const c = ctx; c.save(); c.translate(x, y); c.rotate(ang);
  if (fast) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55; c.drawImage(rkGlowSpr(MZ_RED), -w * 0.6, -w * 1.4, len * 1.5, w * 2.8); c.restore(); }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.9; c.fillStyle = `rgb(${MZ_RED})`; c.beginPath(); c.moveTo(0, -w * 0.28); c.lineTo(len * 0.95, 0); c.lineTo(0, w * 0.28); c.closePath(); c.fill(); c.restore();   // núcleo
  const bl = [0, 1, 2].map(k => { const ph = rot + k * TAU / 3; return { ph, z: Math.cos(ph) }; }).sort((A, B) => A.z - B.z);   // de detrás hacia delante
  for (const { ph, z } of bl) {
    const o0 = Math.sin(ph) * w * 0.62, o1 = Math.sin(ph + 0.9) * w * 0.42, o2 = Math.sin(ph + 1.7) * w * 0.2, lit = z > 0;
    skPoly(c, [[-w * 0.15, o0 - w * 0.2], [len * 0.45, o1 - w * 0.13], [len, o2 * 0.3], [len * 0.45, o1 + w * 0.13], [-w * 0.15, o0 + w * 0.2]], lit ? (z > 0.6 ? '#eef2f6' : MZV_S) : MZV_D, MZV_L, 0.9);
    if (lit) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, o0 - w * 0.08); c.lineTo(len * 0.45, o1 - w * 0.05); c.lineTo(len * 0.95, o2 * 0.3); c.stroke(); }   // filo con brillo
  }
  hell(-w * 0.1, 0, w * 0.32, w * 0.62, 0, MZV_K, MZV_L, 1.2);   // collar
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.8; hell(-w * 0.1, 0, w * 0.12, w * 0.42, 0, `rgb(${MZ_RED})`); c.restore();
  if (fast) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { const yy = (k - 1) * w * 0.4; c.beginPath(); c.moveTo(len * 0.1, yy); c.lineTo(len * 0.7, yy * 0.4); c.stroke(); } }   // borrón del giro
  c.restore();
}
function mzTailPts(r, t, e, side) {   // cola de segmentos: normal (detrás, con vaivén) o, con la estocada, arqueada por encima del cuerpo hacia delante
  const n = 11, pts = [];
  if (e <= 0) { let x = -r * 0.6, y = 0, ang = Math.PI; for (let i = 0; i < n; i++) { ang = Math.PI + Math.sin(t * 2 - i * 0.45) * 0.24 * (i / (n - 1)); x += Math.cos(ang) * r * 0.3; y += Math.sin(ang) * r * 0.3; pts.push([x, y, 1]); } return pts; }
  const x0 = -r * 0.6, xe = -r * 3.9 * (1 - e) + r * 5.9 * e;   // la punta pasa de detrás a delante
  for (let i = 0; i < n; i++) { const u = (i + 1) / n, h = Math.sin(Math.PI * u) * e; pts.push([x0 + (xe - x0) * u - h * r * 0.4, side * h * r * 0.9 + Math.sin(t * 30 + i) * (e >= 1 ? 0.6 : 0), 1 + h * 0.55]); }   // h: altura (más cerca de la cámara, más grande)
  return pts;
}
function mzTailDraw(r, t, pts, drill) {
  for (let i = pts.length - 1; i >= 0; i--) {
    const [px, py, k] = pts[i], s = r * (0.34 - i * 0.017) * k, nx = i ? pts[i - 1][0] : -r * 0.6, ny = i ? pts[i - 1][1] : 0, ang = Math.atan2(py - ny, px - nx);
    ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
    hrect(-s * 0.9, -s, s * 1.8, s * 2, i % 2 ? MZV_M : MZV_S, MZV_L, 1.1, s * 0.5);   // placa
    hrect(-s * 0.6, -s * 0.18, s * 1.2, s * 0.36, MZV_K);   // canal oscuro
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 6 + i); hrect(-s * 0.5, -s * 0.08, s, s * 0.16, `rgb(${MZ_RED})`); ctx.restore();   // luz roja de dentro
    hrect(-s * 0.7, -s * 0.85, s * 1.1, s * 0.3, 'rgba(255,255,255,.3)');
    ctx.restore();
  }
  const [tx, ty, tk] = pts[pts.length - 1], [qx, qy] = pts[pts.length - 2];
  mzDrill(tx, ty, Math.atan2(ty - qy, tx - qx), r * 1.45 * tk, r * 0.58 * tk, t * (drill ? 46 : 5), drill);
}
function mzBackMV(g) {   // cola con taladro, aletas dorsales afiladas con luz roja y dos propulsores
  const r = g.r, t = g.t, c = ctx, pl = mzPl(g), boost = pl && pl.dash ? 1 : 0, dp = mzDrillP(pl), e = mzDrillE(dp);
  if (e > 0) {   // la cola se ha ido por encima: aquí solo su sombra en el suelo
    const pts = mzTailPts(r, t, e, 1); c.save(); c.globalAlpha = 0.28; c.fillStyle = '#000';
    for (const [px, py, k] of pts) { c.beginPath(); c.ellipse(px + 4 + (k - 1) * 14, py + 5 + (k - 1) * 14, r * 0.3, r * 0.26, 0, 0, TAU); c.fill(); }
    c.restore();
  } else mzTailDraw(r, t, mzTailPts(r, t, 0, 1), false);
  for (const sd of [-1, 1]) {   // propulsores de la espalda
    const nx = -r * 0.62, ny = sd * r * 0.5;
    if (boost || (pl && pl.breath)) { c.save(); c.globalCompositeOperation = 'lighter'; const L = boost ? r * (1.6 + Math.random() * 0.5) : r * 0.5; c.globalAlpha = 0.9; c.drawImage(rkGlowSpr(MZ_HOT), nx - L * 1.2, ny - r * 0.32, L * 1.2, r * 0.64); c.drawImage(rkGlowSpr(MZ_W), nx - L * 0.45, ny - r * 0.16, L * 0.45, r * 0.32); c.restore(); }
    hrect(nx - 4, ny - r * 0.22, 9, r * 0.44, MZV_D, MZV_L, 1.2, 2); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.75; hrect(nx - 4, ny - r * 0.13, 2.5, r * 0.26, `rgb(${MZ_HOT})`); c.restore();
  }
}
function mzFinsMV(g) {   // aletas dorsales: dos filas de hojas afiladas plateadas con el borde rojo encendido (encima de la cabeza-cuerpo)
  const r = g.r, c = ctx, pl = mzPl(g), b = pl && pl.breath, hot = b && b.sk ? (b.phase === 'charge' ? 1 - b.t / b.total : 1) : 0;
  for (let k = 0; k < 4; k++) {
    const xx = -r * (0.22 + k * 0.27), s = r * (0.44 - k * 0.05);
    for (const sd of [-1, 1]) {
      const pts = [[xx + s * 0.35, sd * r * 0.12], [xx - s * 1.05, sd * (r * 0.12 + s * 0.85)], [xx - s * 0.55, sd * (r * 0.12 + s * 0.3)], [xx - s * 0.45, sd * r * 0.1]];
      skPoly(c, pts, k % 2 ? MZV_M : MZV_S, MZV_L, 1);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55 + hot * 0.45; c.strokeStyle = `rgb(${MZ_RED})`; c.lineWidth = 1.3; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[2][0], pts[2][1]); c.stroke(); c.restore();   // borde rojo
    }
  }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + hot * 0.5; hrect(-r * 1.0, -r * 0.06, r * 1.05, r * 0.12, `rgb(${MZ_RED})`); c.restore();   // luz roja por la columna
}
function mzWeaponMV(g) {   // antebrazos plateados con placas rojas y puños macizos; el que pega sale disparado hacia delante
  const r = g.r, rc = g.rc, sw = g.swing || 1, c = ctx;
  for (const s of [-1, 1]) {
    const ext = s === sw ? rc * 16 : 0, y = s * r * 0.75;
    hrect(-2, y - 5, 16 + ext, 10, MZV_M, MZV_L, 1.3, 3);   // antebrazo
    hrect(1, y - 3.6, 9 + ext * 0.6, 7.2, '#b91c1c', MZV_L, 0.8, 2);   // placa roja del brazo
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6; hrect(2, y - 0.8, 7 + ext * 0.6, 1.6, `rgb(${MZ_RED})`); c.restore();
    hrect(14 + ext, y - 6.5, 10, 13, MZV_S, MZV_L, 1.5, 3);   // puño
    for (let k = -1; k <= 1; k++) hrect(22 + ext, y + k * 3.8 - 1.4, 3, 2.8, MZV_D, MZV_L, 0.7, 1);   // nudillos
    hrect(15 + ext, y - 5.5, 7, 2, 'rgba(255,255,255,.45)');
  }
}
function mzTopMV(g) {   // aletas, pecho rojo y cabeza alargada y afilada; con la estocada, la cola pasa por encima
  const r = g.r, c = ctx, pl = mzPl(g), b = pl && pl.breath, hot = b && b.sk ? (b.phase === 'charge' ? 1 - b.t / b.total : 1) : 0;
  mzFinsMV(g);
  skPoly(c, [[r * 0.5, -r * 0.3], [r * 0.15, -r * 0.08], [r * 0.15, r * 0.08], [r * 0.5, r * 0.3], [r * 0.3, 0]], '#991b1b', MZV_L, 0.8);   // pecho rojo
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45 + hot * 0.55; c.drawImage(rkGlowSpr(MZ_RED), r * 0.1, -r * 0.35, r * 0.6, r * 0.7); c.restore();
  skPoly(c, [[r * 1.2, 0], [r * 0.45, -r * 0.42], [-r * 0.15, -r * 0.5], [-r * 0.35, 0], [-r * 0.15, r * 0.5], [r * 0.45, r * 0.42]], MZV_S, MZV_L, 1.5);   // cabeza
  skPoly(c, [[r * 1.05, 0], [r * 0.45, -r * 0.24], [r * 0.05, -r * 0.08], [r * 0.05, r * 0.08], [r * 0.45, r * 0.24]], MZV_M, MZV_L, 0.9);   // hocico
  for (const s of [-1, 1]) skPoly(c, [[r * 0.05, s * r * 0.42], [-r * 0.6, s * r * 0.7], [-r * 0.2, s * r * 0.3]], MZV_D, MZV_L, 1);   // placas hacia atrás
  hell(r * 0.25, -r * 0.3, r * 0.32, r * 0.07, -0.2, 'rgba(255,255,255,.45)');
  c.save(); c.globalCompositeOperation = 'lighter';   // boca: ranura roja que se abre
  c.globalAlpha = 0.55 + hot * 0.45; hrect(r * 0.6, -r * 0.06 - hot * 2, r * 0.5, r * 0.12 + hot * 4, `rgb(${MZ_RED})`);
  if (hot) { c.globalAlpha = hot; c.drawImage(rkGlowSpr(MZ_RED), r * 1.1 - 10 - hot * 12, -10 - hot * 12, 20 + hot * 24, 20 + hot * 24); }
  c.restore();
  const dp = mzDrillP(pl), e = mzDrillE(dp);
  if (e > 0) {   // la cola arqueada por encima, con el taladro girando delante
    mzTailDraw(r, g.t, mzTailPts(r, g.t, e, 1), dp > 0.15 && dp < 0.8);
    if (pl && dp > 0.2 && dp < 0.72 && Math.random() < 0.7) { const pts = mzTailPts(r, g.t, e, 1), [tx, ty] = pts[pts.length - 1], a = pl.angle, d = tx + r * 1.4, wx = pl.x + Math.cos(a) * d - Math.sin(a) * ty, wy = pl.y + Math.sin(a) * d + Math.cos(a) * ty; rkSparks(wx, wy, 2, 320, Math.random() < 0.5 ? '255,220,180' : MZ_RED); if (Math.random() < 0.3) kjDust(wx, wy, 18, 0.5); }   // chispas al taladrar
  }
}
function mzFaceMV(g) {   // ojos rojos en ranura, en ángulo
  const r = g.r, c = ctx; c.save(); c.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) { const x = r * 0.55, y = s * r * 0.26; c.globalAlpha = 0.85; c.drawImage(rkGlowSpr(MZ_RED), x - 7, y - 7, 14, 14); c.globalAlpha = 1; skPoly(c, [[x + 4.5, y - s * 0.5], [x - 4, y + s * 1.6], [x - 3, y - s * 0.6]], '#ffe0e0'); }
  c.restore();
}
HEROES.mzmv = { head: MZV_M, suit: MZV_D, line: MZV_L, fist: MZV_S, back: mzBackMV, weapon: mzWeaponMV, top: mzTopMV, face: mzFaceMV };

// ---------------------------------------------------------------- puñetazos
function mzPunch() {
  const c = P.c, R = c.reach * P.reachMult, base = c.dmg * P.wDmg;
  P.swing = -P.swing; P.recoil = 1; stats.shots++;
  const hits = coneHit(R, c.arc, base, c.knock, false);
  const px = -Math.sin(P.angle) * P.swing * P.r * 0.75, py = Math.cos(P.angle) * P.swing * P.r * 0.75;
  rfx({ k: 'mzjab', x: P.x + px, y: P.y + py, a: P.angle, life: 0.2, R });
  for (const e of hits) { const ix = (e.x + P.x) / 2 + (e.x - P.x) * 0.3, iy = (e.y + P.y) / 2 + (e.y - P.y) * 0.3; skImpact(ix, iy, 0.9, MZ_RED, 3); rfx({ k: 'mzclank', x: ix, y: iy, life: 0.25, a: P.angle }); }
  sfx(hits.length ? 'mzpunch' : 'punch');
  return true;
}
// ---------------------------------------------------------------- propulsores (habilidad) y cola sierra (C)
function mzBoost() {
  H.charge(340, 60, '#ef4444', { sp: 760, stun: 0.6 });
  P.mzBoost = game.t;
  for (let i = 0; i < 6; i++) later(i * 0.07, () => { if (!P.dash) return; rfx({ k: 'mzghost', x: P.x, y: P.y, a: P.angle, life: 0.35 }); rfx({ k: 'mzpuff', x: P.x - Math.cos(P.angle) * 26, y: P.y - Math.sin(P.angle) * 26, life: 0.6, s: 14 }); });
  rkRing(P.x, P.y, 10, 80, 0.3, 4, MZ_HOT, 0); rkGlow(P.x - Math.cos(P.angle) * 20, P.y - Math.sin(P.angle) * 20, 40, 0.18, MZ_HOT); sfx('mzthrust');
  if (P.evoAb) for (let i = 0; i < 7; i++) later(i * 0.06, () => H.zone({ x: P.x, y: P.y }, 45, 35, 3, '#f97316'));
}
function mzTailDrill() {   // C: la cola pasa por encima y clava el taladro delante; lo hunde un momento y lo saca
  P.mzSaw = game.t + MZV_DRILL_T;
  const Q = P, a = P.angle, D = P.r + 130 * (P.mzSawR || 1), k = P.mzSawDmg || 1, tx = P.x + Math.cos(a) * D, ty = P.y + Math.sin(a) * D, R = 62 * (P.mzSawR || 1);
  later(0.19, () => {   // impacto
    withPlayer(Q, () => { for (const e of enemies) if (!e.dead && d2(e.x, e.y, tx, ty) < (R + e.r) ** 2) { damageEnemy(e, 40 * P.wDmg * k); applyDot(e, 12 * P.wDmg, 3, '#ef4444'); stun(e, 0.5); skImpact(e.x, e.y, 0.9, MZ_RED, 0); } });
    rkGlow(tx, ty, 70, 0.22, MZ_RED); rkRing(tx, ty, 10, R * 1.4, 0.35, 5, '255,200,190', 0); kfx({ k: 'mzhole', x: tx, y: ty, life: 3, r: R * 0.7, a }); for (let i = 0; i < 6; i++) rkChunk(tx, ty, rand(0, TAU), rand(90, 220), i % 2 ? '#57534e' : '#292524');
    game.shake = Math.max(game.shake, 9); sfx('mzpunch');
  });
  for (let i = 0; i < 4; i++) later(0.3 + i * 0.1, () => withPlayer(Q, () => { for (const e of enemies) if (!e.dead && d2(e.x, e.y, tx, ty) < (R + e.r) ** 2) { damageEnemy(e, 12 * P.wDmg * k); rkSparks(e.x, e.y, 2, 260, '255,220,180'); } }));   // lo hunde y sigue girando
  sfx('saw');
}
// ---------------------------------------------------------------- Grito de protones (ulti)
function mzMVUlt() {
  P.breath = { phase: 'charge', t: 0.9, total: 0.9, ang: P.angle, tick: 0, len: 0, pal: 'red', wide: P.evoUlt ? 1.3 : 1.0, eye: P.r + 6, sk: 1, mz: 1, maxLen: 1400 };
  if (P.evoUlt) H.shield(1.5);
}
function mzBeamMV(Q, b, cx, cy, w, fade) {   // láser rojo finísimo con hebras en espiral y pulsos que corren por él
  const g = ctx, a = b.ang, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, L = b.len || 0, t = game.t;
  const ox = Q.x - cx + ux * (b.eye || 20), oy = Q.y - cy + uy * (b.eye || 20), ex = ox + ux * L, ey = oy + uy * L;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = fade * 0.22; g.strokeStyle = `rgb(${MZ_RED})`; g.lineWidth = w * 1.8; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ex, ey); g.stroke();
  g.globalAlpha = fade * 0.9; g.strokeStyle = '#ff2e2e'; g.lineWidth = w * 0.55 * (0.85 + 0.15 * Math.sin(t * 60)); g.stroke();
  g.globalAlpha = fade; g.strokeStyle = '#ffe4e4'; g.lineWidth = w * 0.16; g.stroke();
  for (const s of [-1, 1]) {   // dos hebras que se enroscan
    g.strokeStyle = '#ff8080'; g.lineWidth = 1.6; g.globalAlpha = fade * 0.8; g.beginPath();
    for (let d = 0; d <= L; d += 12) { const o = Math.sin(d * 0.06 - t * 30) * w * 0.55 * s, xx = ox + ux * d + px * o, yy = oy + uy * d + py * o; d ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
    g.stroke();
  }
  for (let k = 0; k < 5; k++) { const d = ((t * 1500 + k * L / 5) % Math.max(L, 1)); g.globalAlpha = fade; g.drawImage(rkGlowSpr(MZ_W), ox + ux * d - w * 0.4, oy + uy * d - w * 0.4, w * 0.8, w * 0.8); }   // pulsos
  const pr = (t * 3) % 1; g.globalAlpha = fade * (1 - pr); g.strokeStyle = '#ff6b6b'; g.lineWidth = 2; g.beginPath(); g.ellipse(ox + ux * pr * 50, oy + uy * pr * 50, w * (0.4 + pr), w * (0.9 + pr * 1.6), a, 0, TAU); g.stroke();   // ondas en la boca
  g.globalAlpha = fade; g.drawImage(rkGlowSpr(MZ_RED), ox - w * 1.2, oy - w * 1.2, w * 2.4, w * 2.4);
  const pul = 1 + 0.3 * Math.sin(t * 45); g.drawImage(rkGlowSpr(MZ_RED), ex - w * 2.4 * pul, ey - w * 2.4 * pul, w * 4.8 * pul, w * 4.8 * pul); g.drawImage(rkGlowSpr(MZ_W), ex - w * 0.7, ey - w * 0.7, w * 1.4, w * 1.4);
  g.restore();
  if (Math.random() < 0.6) rkSparks(ex + cx, ey + cy, 2, 360, MZ_RED);
  if (Math.random() < 0.35) kfx({ k: 'mzburn', x: ex + cx, y: ey + cy, life: 3, r: w * 0.8, a });
}

// ================================================================ carga de los rayos (sobre el personaje)
function mzChargeFx(Q, cx, cy) {
  const b = Q.breath, p = 1 - b.t / b.total, g = ctx, a = Q.angle, x = Q.x - cx, y = Q.y - cy;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (b.mz === 74) {   // el pecho se abre (luz naranja) y los ojos sueltan chispas de colores
    g.globalAlpha = p; g.drawImage(rkGlowSpr(MZ_HOT), x + Math.cos(a) * Q.r * 0.3 - 20 * p, y + Math.sin(a) * Q.r * 0.3 - 20 * p, 40 * p, 40 * p);
    if (Math.random() < 0.6) { const aa = a + rand(-1.2, 1.2), d = rand(40, 80); rfx({ k: 'mzmote', x: Q.x + Math.cos(aa) * d, y: Q.y + Math.sin(aa) * d, tx: Q.x + Math.cos(a) * Q.r * 0.7, ty: Q.y + Math.sin(a) * Q.r * 0.7, life: 0.3, c: MZ_RAINBOW[Math.floor(Math.random() * 6)] }); }
  } else {   // Grito de protones: la luz roja de entre las placas se enciende y la boca se llena de luz; chispazos rojos por la cabeza
    const mx = x + Math.cos(a) * (Q.r + 8), my = y + Math.sin(a) * (Q.r + 8), r = (6 + p * 18) * (1 + 0.12 * Math.sin(game.t * 45));
    g.globalAlpha = 0.25 + p * 0.35; g.drawImage(rkGlowSpr(MZ_RED), x - 50 - p * 30, y - 50 - p * 30, 100 + p * 60, 100 + p * 60);
    g.globalAlpha = p; g.drawImage(rkGlowSpr(MZ_RED), mx - r * 2, my - r * 2, r * 4, r * 4); g.drawImage(rkGlowSpr(MZ_W), mx - r * 0.5, my - r * 0.5, r, r);
    if (Math.random() < 0.25 + p * 0.5) { const aa = a + rand(-1.2, 1.2), d = rand(8, 22); rkBolt(Q.x + Math.cos(aa) * d, Q.y + Math.sin(aa) * d, Q.x + Math.cos(aa + rand(-0.5, 0.5)) * (d + 16), Q.y + Math.sin(aa + rand(-0.5, 0.5)) * (d + 16), 0.08, MZ_RED); }
    if (Math.random() < 0.4) { const aa = a + rand(-1.2, 1.2), d = rand(50, 90); rfx({ k: 'mzmote', x: Q.x + Math.cos(aa) * d, y: Q.y + Math.sin(aa) * d, tx: Q.x + Math.cos(a) * (Q.r + 6), ty: Q.y + Math.sin(a) * (Q.r + 6), life: 0.3, c: '#ff5050' }); }
  }
  g.restore();
}

// ================================================================ partículas propias (prefijo mz)
aiReg('mz', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'mzfin') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(MZ_HOT), x - 14, y - 14, 28, 28); g.drawImage(rkGlowSpr(MZ_W), x - 6, y - 6, 12, 12); }
    else if (k === 'mzpuff') { const s = o.s * (1 + f * 2.2); efBocanada(g, x, y, s * 0.85, f, '#9a95a2', 0.55, o._bs === undefined ? (o._bs = Math.random() * 6) : o._bs); }
    else if (k === 'mzpop') { g.globalCompositeOperation = 'lighter'; const s = o.s * (0.5 + f); g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(MZ_HOT), x - s, y - s, s * 2, s * 2); g.strokeStyle = '#fff1d6'; g.lineWidth = 2 * (1 - f); efCirc(g, x, y, s * 0.8); }
    else if (k === 'mzeye') {   // dos haces arcoíris que se estrechan
      const Q = o.o, a = o.a, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, L = o.L * Math.min(1, f * 6), w = 12 * (f < 0.15 ? 1.3 : 1 - (f - 0.15) * 0.9);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const s of [-1, 1]) {
        const sx = x + px * s * 6, sy = y + py * s * 6, n = Math.max(1, Math.ceil(L / 20));
        mzArco(g, d => { const q = Math.sin(d * 0.05 - game.t * 30 + s) * 1.6; return [sx + ux * d + px * q, sy + uy * d + py * q]; }, L, 20, w * 1.1, 1 - f, [sx, sy, sx + ux * L, sy + uy * L], s);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.9; g.drawImage(rkGlowSpr(MZ_W), sx + ux * L - 22, sy + uy * L - 22, 44, 44);
        g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(MZ_AMB), sx - 12, sy - 12, 24, 24);
      }
    }
    else if (k === 'mzmote') { const p = f, xx = x + (o.tx - o.x) * p * p, yy = y + (o.ty - o.y) * p * p; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.fillStyle = o.c; g.beginPath(); g.arc(xx, yy, 2.4 * (1 - f * 0.5), 0, TAU); g.fill(); }
    else if (k === 'mzjab') {   // estela del puñetazo: cuña roja que sale disparada y onda de choque
      const a = o.a, d = o.R * (0.25 + 0.75 * rkOut(f * 1.6)); g.save(); g.translate(x, y); g.rotate(a);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.8; g.fillStyle = `rgba(${MZ_RED},.6)`; g.beginPath(); g.moveTo(0, -7); g.lineTo(d, -2); g.lineTo(d + 8, 0); g.lineTo(d, 2); g.lineTo(0, 7); g.closePath(); g.fill();
      g.strokeStyle = '#ffd5d5'; g.lineWidth = 2; g.globalAlpha = (1 - f); g.beginPath(); g.ellipse(d, 0, 4 + f * 10, 10 + f * 22, 0, -1.2, 1.2); g.stroke(); g.restore();
    }
    else if (k === 'mzclank') { g.save(); g.translate(x, y - 10 - f * 14); g.rotate(-0.15); g.globalAlpha = 1 - f * f; g.font = 'bold 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0b0d11'; g.strokeText('¡CLANK!', 0, 0); g.fillStyle = '#ffd0d0'; g.fillText('¡CLANK!', 0, 0); g.restore(); }
    else if (k === 'mzghost') {   // silueta roja que se queda atrás al embestir, con la estela de los propulsores
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * (1 - f); g.fillStyle = `rgb(${MZ_RED})`;
      g.beginPath(); g.ellipse(0, 0, 24, 20, 0, 0, TAU); g.fill(); g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr(MZ_HOT), -70, -14, 50, 28); g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'mzhole') { const al = f < 0.8 ? 1 : (1 - f) / 0.2; g.globalAlpha = 0.75 * al; g.drawImage(lvDarkSpr(), x - o.r * 1.5, y - o.r * 1.5, o.r * 3, o.r * 3); g.strokeStyle = 'rgba(15,10,8,.8)'; g.lineWidth = 1.6; for (let k = 0; k < 7; k++) { const aa = k * 0.9 + o.a, l = o.r * (1 + (k % 3) * 0.35); g.beginPath(); g.moveTo(x + Math.cos(aa) * o.r * 0.3, y + Math.sin(aa) * o.r * 0.3); g.lineTo(x + Math.cos(aa + 0.2) * l * 0.6, y + Math.sin(aa + 0.2) * l * 0.6); g.lineTo(x + Math.cos(aa) * l, y + Math.sin(aa) * l); g.stroke(); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.8 - f * 2) * al; g.drawImage(rkGlowSpr(MZ_HOT), x - o.r * 0.7, y - o.r * 0.7, o.r * 1.4, o.r * 1.4); g.globalCompositeOperation = 'source-over'; return; }   // agujero del taladro con grietas
    if (o.k === 'mzburn') { g.globalAlpha = 0.5 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.4, y - o.r * 1.4, o.r * 2.8, o.r * 2.8); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.7 - f * 1.4); g.drawImage(rkGlowSpr(MZ_HOT), x - o.r, y - o.r, o.r * 2, o.r * 2); }
  },
});

// ================================================================ capas de dibujo por jugador
function mzAir(Q, cx, cy) {
  if (Q.breath && Q.breath.phase === 'charge' && Q.breath.sk) mzChargeFx(Q, cx, cy);
  if (mzShield(Q) && skOf(Q) === SKD.mz74) {   // arcos azules que giran con la cabeza alrededor de la barrera
    const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t; g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { g.globalAlpha = 0.5; g.strokeStyle = k ? `rgb(${MZ_BLU})` : '#dbeafe'; g.lineWidth = 4 - k; g.beginPath(); g.arc(x, y, 60 + k * 12, t * 9 + k * 2.1, t * 9 + k * 2.1 + 1.3); g.stroke(); }
    g.restore();
  }
}

// ================================================================ registro de las dos skins
const MZ_PERKS74 = [
  { id: 'misiles', name: 'Misiles explosivos', max: 2, desc: '+20 % de probabilidad de que los misiles de los dedos exploten.', apply: () => { P.explode += 0.2; } },
  { id: 'hex', name: 'Barrera reforzada', max: 2, desc: 'La barrera dura 2 s más y aguanta el doble.', apply: () => { P.hexPow = (P.hexPow || 1) + 1; } },
  { id: 'plasma', name: 'Ataque total ampliado', max: 1, desc: 'Los rayos del Ataque total son más anchos y duran 1,5 s más.', apply: () => { P.beamWidth += 0.4; P.beamExtra += 1.5; } },
];
skAdd('mechakaiju', {
  id: 'mz74', name: 'Mechagodzilla (1974)', anims: [null, null, null],
  desc: 'El original: plateado, con remaches y ojos amarillos. Misiles de los dedos, barrera giratoria y el Ataque total con el Rayo espacial arcoíris.',
  c: { name: 'Mechagodzilla', weapon: 'Misiles de los dedos', hero: 'mz74', color: '#cbd5e1', body: '#64748b',
    desc: 'El Mechagodzilla original de 1974. Dispara ráfagas de misiles desde los dedos, gira la cabeza para levantar una barrera azul y lo suelta todo a la vez en el Ataque total.',
    ability: { name: 'Barrera giratoria', desc: 'La cabeza gira a toda velocidad y levanta un campo de fuerza azul durante 4 s: bloquea los disparos y los enemigos no pueden entrar.' },
    ult: { name: 'Ataque total', desc: 'Dispara a la vez el Rayo espacial de los ojos y el láser del pecho durante 3 s (lo giras con el ratón) y suelta 10 misiles de los dedos que persiguen.' } },
  shoot: mzFinger, ab: mz74Barrier, ult: mz74Ult, beam: mzBeam74, air: mzAir, perks: MZ_PERKS74,
  evo: { sec: ['Rayo espacial', 6, 'Dos haces arcoíris salen de los ojos y atraviesan todo lo que hay delante.', () => mzSpaceBeam(P, 80 * P.wDmg, 700, 0.75)],
    ab: ['Onda de la barrera', 'Al levantar la barrera sueltas una onda que aturde.', () => H.nova(130, 40, '#60a5fa', 0.5)],
    ult: ['Misiles de rodilla', 'El Ataque total suelta 10 misiles más desde las rodillas y los pies.', () => {}] },
  leg: { id: 'leg', name: 'Modo Kiryu', desc: 'Todos tus misiles explotan, la ulti se carga un 60 % más rápido y el Ataque total dura 2 s más.', apply: () => { P.explode = 1; P.ultMult *= 1.6; P.beamExtra += 2; } },
});
skAdd('mechakaiju', {
  id: 'mzmv', name: 'Mechagodzilla (MonsterVerse)', anims: [null, null, null],
  desc: 'Plata metálica con luz roja entre las placas: puñetazos, propulsores para embestir, la cola con taladro y el Grito de protones, un láser rojo brutal.',
  c: { name: 'Mechagodzilla', weapon: 'Puños de metal', hero: 'mzmv', kind: 'melee', style: 'claw', color: '#f87171', body: '#959eab', sound: 'claw', reach: 96, arc: 1.5, dmg: 22, fireRate: 1.8, knock: 14,
    desc: 'El Mechagodzilla de «Godzilla vs. Kong». Pega puñetazos de metal, embiste con los propulsores de la espalda, clava el taladro de la cola y dispara el Grito de protones.',
    ability: { name: 'Propulsores', desc: 'Enciende los propulsores y embiste hacia delante arrollando y aturdiendo a todos los que pilla.' },
    ult: { name: 'Grito de protones', desc: 'Abre la boca y dispara un láser rojo durante 3 s que lo atraviesa todo (lo giras con el ratón).' } },
  melee: mzPunch, ab: mzBoost, ult: mzMVUlt, beam: mzBeamMV, air: mzAir,
  perks: [
    { id: 'mzv_punos', name: 'Puños hidráulicos', max: 3, desc: '+20 % de daño de los puñetazos.', apply: () => { P.wDmg += 0.2; } },
    { id: 'mzv_prop', name: 'Propulsores mejorados', max: 2, desc: 'Los propulsores se recargan un 20 % antes.', apply: () => { P.abCdMult *= 0.8; } },
    { id: 'mzv_cola', name: 'Taladro reforzado', max: 2, desc: 'El taladro de la cola llega un 20 % más lejos y hace un 30 % más de daño.', apply: () => { P.mzSawR = (P.mzSawR || 1) + 0.2; P.mzSawDmg = (P.mzSawDmg || 1) + 0.3; } },
    { id: 'mzv_grito', name: 'Grito prolongado', max: 2, desc: 'El Grito de protones dura 1 s más.', apply: () => { P.beamExtra += 1; } },
    { id: 'misiles', name: 'Núcleo inestable', max: 2, desc: '+20 % de probabilidad de que los golpes exploten.', apply: () => { P.explode += 0.2; } } ],
  evo: { sec: ['Cola taladro', 6, 'La cola pasa por encima y clava el taladro delante: aturde, lo hunde girando y deja sangrando a todos los que pilla.', () => mzTailDrill()],
    ab: ['Estela de fuego', 'Los propulsores dejan el suelo ardiendo por donde pasas.', () => {}],
    ult: ['Mente de Ghidorah', 'El Grito de protones te protege 1,5 s al empezar y es un 30 % más ancho.', () => {}] },
  leg: { id: 'leg', name: 'Sobrecarga de Apex', desc: 'La ulti se carga un 60 % más rápido, el Grito dura 2 s más y los puñetazos explotan siempre.', apply: () => { P.ultMult *= 1.6; P.beamExtra += 2; P.explode = 1; } },
});
skHookEvo('mechakaiju');
SFX_EXTRA.mzfire = (a) => { noiseBurst(a, 0.08, 0.04, 'bandpass', 2400); tone(a, 'square', 900, 300, 0.07, 0.015); };
SFX_EXTRA.mzspin = (a) => { tone(a, 'sawtooth', 200, 1400, 0.5, 0.025); tone(a, 'sine', 400, 2200, 0.5, 0.02, 0.05); };
SFX_EXTRA.mzpunch = (a) => { noiseBurst(a, 0.12, 0.1, 'lowpass', 900); tone(a, 'square', 180, 60, 0.12, 0.05); tone(a, 'triangle', 1600, 900, 0.1, 0.02); };
SFX_EXTRA.mzthrust = (a) => { noiseBurst(a, 0.6, 0.09, 'lowpass', 600); tone(a, 'sawtooth', 70, 140, 0.5, 0.03); };
