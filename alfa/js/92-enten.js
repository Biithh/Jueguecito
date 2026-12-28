'use strict';
// =============================================================== Enten: katana de tinta y peces dorados
// Inspirado en Chihiro y su katana encantada Enten (Kagurabachi): los tajos son pinceladas de tinta negra con filo de oro,
// los tajos de energía llevan un pez dorado dentro, «Pez dorado» (金魚) saca un banco de peces que nadan a su alrededor y
// le protegen, y «Espejo carmesí» (鏡) levanta un anillo de espejos rojos que devuelven cada golpe con un tajo carmesí.
// Lo persistente sale de lo sincronizado (tajos, balas, zonas «mirrorfx», Q.entenBoost, Q.mirror). Prefijo `et`.

const ET_GOLD = '251,191,36', ET_FISH = '255,112,8', ET_RED = '239,68,68', ET_RFISH = '220,38,38', ET_W = '255,247,237';
const etRgb = Q => Q && Q.mirror > 0 ? ET_RED : ET_GOLD;

// pez dorado visto desde arriba: cuerpo con brillo, aletas y cola de velo que ondea
function etFish(g, x, y, a, s, t, body, al) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.globalAlpha = al;
  const T = efHoja('fx-peces', `rgb(${body})`, 600, 280), I = T && artGet('fx-peces'); if (T) {   // carpa de cola de velo modelada (arte/peces.py), seis posturas de nado
    const k = Math.floor(t * 9 % 6 + 6) % 6, sx = (k % 3) * 200, sy = (k > 2) * 140, N = efHoja('fx-peces', '#2a0d04', 600, 280), q = I.naturalWidth / 600; g.imageSmoothingQuality = 'high';
    g.globalAlpha = al * 0.8; g.drawImage(N, sx, sy, 200, 140, -23.3, -14.6, 41.6, 29.2); g.globalAlpha = al; g.drawImage(T, sx, sy, 200, 140, -22, -13.7, 39, 27.4);
    if (body !== ET_RFISH) { const V = efEstHoja('pecesblanco', 600, (c, H) => { c.translate(-H, -H); c.drawImage(I, 0, 0, 600, 280); c.globalCompositeOperation = 'destination-in'; const M = c.createPattern((() => { const m = document.createElement('canvas'); m.width = 200; m.height = 140; const d = m.getContext('2d'), G = d.createLinearGradient(0, 0, 200, 0); G.addColorStop(0, 'rgba(0,0,0,.95)'); G.addColorStop(0.2, 'rgba(0,0,0,.6)'); G.addColorStop(0.38, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = G; d.fillRect(0, 0, 200, 140); return m; })(), 'repeat'); c.fillStyle = M; c.fillRect(0, 0, 600, 600); }); g.drawImage(V, sx, sy, 200, 140, -22, -13.7, 39, 27.4); }   // velo blanco hacia la punta
    g.globalAlpha = al * 0.22; g.globalCompositeOperation = 'lighter'; g.drawImage(I, sx * q, sy * q, 200 * q, 140 * q, -22, -13.7, 39, 27.4); g.restore(); return;
  }
  const w = Math.sin(t * 10) * 0.5;
  g.fillStyle = `rgba(${body},.5)`;
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-11, sd * 5 + w * 4, -18, sd * 7 + w * 7); g.quadraticCurveTo(-14, sd * 2 + w * 4, -11, w * 2.5); g.closePath(); g.fill(); }
  g.fillStyle = `rgba(${body},.75)`;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(1, sd * 4, 3, 1.3, sd * (0.7 + w * 0.3), 0, TAU); g.fill(); }
  g.fillStyle = `rgb(${body})`; g.strokeStyle = 'rgba(28,10,4,.9)'; g.lineWidth = 1.1;
  g.beginPath(); g.moveTo(8, 0); g.bezierCurveTo(7, -4, -2, -4.2, -6, -1.2); g.lineTo(-6, 1.2); g.bezierCurveTo(-2, 4.2, 7, 4, 8, 0); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,240,200,.7)'; g.beginPath(); g.ellipse(2, -1.3, 3.4, 1, 0, 0, TAU); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(5, -2.2, 0.9, 0, TAU); g.arc(5, 2.2, 0.9, 0, TAU); g.fill();
  g.restore();
}

// media luna de pincel: gruesa en el centro y afilada en las puntas (de a0 a a1, radio R, grosor máximo w)
function etCrescent(g, x, y, R, a0, a1, w) {
  const n = 14; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); }
  for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, r = R - w * Math.pow(Math.sin(Math.PI * u), 0.8); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.closePath();
}

// gotas de tinta con borde de color, que salen disparadas
function etInk(x, y, a, n, sp, rgb) {
  if (OPT.fx === 'bajo') n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) { const aa = a + rand(-0.6, 0.6), v = sp * rand(0.4, 1.1); rfx({ k: 'etink', x, y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.04, life: rand(0.35, 0.6), s: rand(1.5, 3.6), rgb }); }
}

// ------------------------------------------------------------------ tajo de la katana (sustituye a la estela genérica)
function etHex(c) { return '#' + c.split(',').map(v => (+v).toString(16).padStart(2, '0')).join(''); }
function etSlashFx(s, x, y, f) {
  const own = s.o || P, rgb = etRgb(own), cur = swingCur(s), a0 = s.ang - s.arc / 2, a1 = s.ang + s.arc / 2;
  const from = s.flip > 0 ? a0 : cur, to = s.flip > 0 ? cur : a1, R1 = s.range * 0.95, fade = Math.min(1, (1 - f) * 1.6), g = ctx;
  if (!s._et) {   // al empezar: tinta y cortes en lo que pilla el barrido
    s._et = 1; let m = 0;
    for (const e of enemies) {
      if (e.dead || m >= 6) continue; const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy); if (d > s.range + e.r) continue;
      let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > s.arc / 2 + 0.2) continue;
      m++; rfx({ k: 'etcut', x: e.x, y: e.y, a: s.ang + Math.PI / 2 * (s.flip > 0 ? 0.6 : -0.6), L: e.r * 2.4 + 16, life: 0.32, d: 0.05, rgb });
      etInk(e.x, e.y, s.ang, 4, 260, rgb);
    }
    if (Math.random() < 0.35) { const ta = s.ang + (s.flip > 0 ? 0.5 : -0.5); rfx({ k: 'etleap', x: s.x + Math.cos(ta) * R1 * 0.8, y: s.y + Math.sin(ta) * R1 * 0.8, a: ta + (s.flip > 0 ? 1.2 : -1.2), life: 0.55, d: 0.08, sp: 110, rgb: own && own.mirror > 0 ? ET_RFISH : ET_FISH }); }
  }
  if (to - from < 0.02) return true;
  if (artGet('fx-tajo')) {   // pincelada: cuerpo de tinta que se deshace, filo de oro encima y gotas
    const d = s.flip > 0 ? 1 : -1, w = to - from, T = efHoja('fx-tajo', '#1c1320', 512, 896); let i = 0; while (i < 6 && EF_ARCO[i] < w * 0.88) i++; const j = f < 0.42 ? 0 : Math.min(3, 1 + Math.floor((f - 0.42) / 0.2)), q = (R1 + 5) / 0.955;
    if (T) { g.save(); g.translate(x, y); g.rotate(cur); g.scale(1, d); g.globalAlpha = fade * 0.85; g.drawImage(T, j * 128, i * 128, 128, 128, -q, -q, q * 2, q * 2); g.drawImage(T, j * 128, i * 128, 128, 128, -q * 0.9, -q * 0.9, q * 1.8, q * 1.8); g.restore(); }
    efTajo(g, x, y, R1, cur, w, d, f, etHex(rgb), fade * 0.8); return true;
  }
  g.save(); g.globalAlpha = fade * 0.7; g.fillStyle = 'rgba(6,4,10,1)';
  etCrescent(g, x, y, R1 + 4, from, to, s.range * 0.42); g.fill();   // pincelada de tinta
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade * 0.55;
  g.fillStyle = `rgb(${rgb})`; etCrescent(g, x, y, R1, from, to, s.range * 0.26); g.fill();   // filo de oro
  g.globalAlpha = fade; g.strokeStyle = `rgb(${ET_W})`; g.lineWidth = 2.2; g.lineCap = 'round';
  efCurvo(g, x, y, R1, Math.max(from, to - 0.8), to);
  if (f < 0.55) { const tx = x + Math.cos(cur) * R1, ty = y + Math.sin(cur) * R1; g.globalAlpha = 1 - f * 1.8; g.drawImage(rkGlowSpr(rgb), tx - 16, ty - 16, 32, 32); }
  g.restore();
  return true;
}

// ------------------------------------------------------------------ tajo de energía: media luna de tinta con un pez dentro
function etBeamDraw(b, x, y, a) {
  const own = b.o || P, rgb = b.color === '#ef4444' ? ET_RED : ET_GOLD, fishC = rgb === ET_RED ? ET_RFISH : ET_FISH, R = b.r, g = ctx;
  if (artGet('fx-halo')) {   // media luna afilada: cola de tinta en hebras, filo de oro y el pez dentro
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#120c16'; const t = game.t * 5 + (b._id || 0);
    for (let k = 0; k < 9; k++) { const u = (k - 4) / 4.2, L = R * (1.5 + 1.1 * srnd(k, 6301)) * (1 - 0.45 * Math.abs(u)), w = R * (0.035 + 0.05 * srnd(k, 6302)), px = R * (0.98 * Math.cos(u * 1.05) - 0.5), py = R * 0.96 * Math.sin(u * 1.05), v = Math.sin(t + k * 1.7) * R * 0.14, ey = py * 0.7 + v; g.globalAlpha = k % 3 === 1 ? 0.8 : 0.5; g.fillStyle = k % 3 === 1 ? `rgb(${rgb})` : '#120c16';   // hebras de pincel: nacen anchas en el filo y mueren en punta, ondeando
      g.beginPath(); g.moveTo(px, py - w); g.bezierCurveTo(px - L * 0.3, py - w * 1.3, px - L * 0.6, ey - v * 1.6 - w * 0.6, px - L, ey); g.bezierCurveTo(px - L * 0.6, ey - v * 1.6 + w * 0.6, px - L * 0.3, py + w * 1.3, px, py + w); g.closePath(); g.fill(); }
    g.restore(); efLuna(g, x - Math.cos(a) * R * 0.5, y - Math.sin(a) * R * 0.5, a, R * 1.06, etHex(rgb), 0.42, 0.96); etFish(g, x - Math.cos(a) * R * 0.1, y - Math.sin(a) * R * 0.1, a, Math.max(0.6, R / 26), game.t + (b._id || 0), fishC, 0.95);
  } else {
  g.save(); g.translate(x, y); g.rotate(a);
  g.globalCompositeOperation = 'lighter';
  for (let k = 2; k >= 1; k--) { g.globalAlpha = 0.16 / k; g.fillStyle = `rgb(${rgb})`; etCrescent(g, -R * 0.55 - k * 10, 0, R, -1.15, 1.15, R * 0.5); g.fill(); }   // estela
  g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(rgb), -R * 1.5, -R * 1.5, R * 3, R * 3);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8; g.fillStyle = 'rgba(8,5,12,1)';
  etCrescent(g, -R * 0.62, 0, R + 3, -1.2, 1.2, R * 0.6); g.fill();   // tinta
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.95; g.fillStyle = `rgb(${rgb})`;
  etCrescent(g, -R * 0.55, 0, R, -1.12, 1.12, R * 0.4); g.fill();   // oro
  g.strokeStyle = `rgb(${ET_W})`; g.lineWidth = 2; g.lineCap = 'round'; efCurvo(g, -R * 0.55, 0, R, -0.8, 0.8);
  g.globalCompositeOperation = 'source-over';
  etFish(g, -R * 0.25, 0, 0, Math.max(0.6, R / 26), game.t + (b._id || 0), fishC, 0.95);   // el pez que nada dentro del tajo
  g.restore(); }
  if (Math.random() < 0.25) { const sd = Math.random() < 0.5 ? -1 : 1, px = b.x + Math.cos(a + sd * 1.1) * R * 0.5 - Math.cos(a) * R * 0.4, py = b.y + Math.sin(a + sd * 1.1) * R * 0.5 - Math.sin(a) * R * 0.4; rfx({ k: 'etink', x: px, y: py, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 60, drag: 0.1, life: 0.35, s: rand(1.2, 2.4), rgb }); }
}
function etBeamHit(b, e) {
  const rgb = b.color === '#ef4444' ? ET_RED : ET_GOLD, a = Math.atan2(b.vy, b.vx);
  rfx({ k: 'etcut', x: e.x, y: e.y, a: a + Math.PI / 2 + rand(-0.4, 0.4), L: e.r * 2.6 + 18, life: 0.34, rgb });
  rkGlow(e.x, e.y, e.r + 18, 0.16, rgb); etInk(e.x, e.y, a, 5, 280, rgb);
}

// ------------------------------------------------------------------ Enten: Ola (C): ondas en abanico y peces que saltan
function etOlaFx(Q) {
  const a = Q.angle, rgb = etRgb(Q);
  for (let k = 0; k < 3; k++) rfx({ k: 'etwave', x: Q.x, y: Q.y, a, life: 0.5, d: k * 0.07, rgb });
  for (let k = 0; k < 4; k++) rfx({ k: 'etleap', x: Q.x + Math.cos(a) * 30, y: Q.y + Math.sin(a) * 30, a: a + rand(-0.6, 0.6), life: 0.6, d: k * 0.05, sp: rand(260, 380), rgb: Q.mirror > 0 ? ET_RFISH : ET_FISH });
  etInk(Q.x + Math.cos(a) * 26, Q.y + Math.sin(a) * 26, a, 8, 340, rgb);
  rfx({ k: 'etkanji', x: Q.x, y: Q.y - 46, ch: '波', life: 0.8, rgb });
}

// ------------------------------------------------------------------ inicio y fin de Pez dorado y Espejo carmesí
function etWatch(Q) {
  const b = Q.entenBoost > 0, m = Q.mirror > 0;
  if (Q._etB === undefined) { Q._etB = b; Q._etM = m; Q._etHp = Q.hp; return; }
  if (b && !Q._etB) {   // salen los peces de la katana
    Q._etBT = game.t; const a = Q.angle, tx = Q.x + Math.cos(a) * 34, ty = Q.y + Math.sin(a) * 34;
    rkGlow(tx, ty, 70, 0.3, ET_GOLD); rkRing(Q.x, Q.y, Q.r, 90, 0.5, 4, ET_GOLD, 3); rkRing(Q.x, Q.y, Q.r, 60, 0.4, 2, ET_W, 0);
    for (let k = 0; k < 6; k++) rfx({ k: 'etleap', x: tx, y: ty, a: a + (k - 2.5) * 0.45, life: 0.5, sp: rand(150, 240), rgb: ET_FISH });
    etInk(tx, ty, a, 10, 300, ET_GOLD); rfx({ k: 'etkanji', x: Q.x, y: Q.y - 50, ch: '金魚', life: 1, rgb: ET_GOLD });
  }
  if (!b && Q._etB) {   // el banco se deshace en gotas doradas
    for (let k = 0; k < 5; k++) { const aa = game.t * 2.4 + k * TAU / 5, r = Q.r + 18; etInk(Q.x + Math.cos(aa) * r, Q.y + Math.sin(aa) * r, aa, 3, 120, ET_GOLD); }
    rkGlow(Q.x, Q.y, 40, 0.2, ET_GOLD);
  }
  if (m && !Q._etM) {   // se levanta el anillo de espejos
    Q._etMT = game.t; game.flash = Math.max(game.flash || 0, 0.12); game.shake = Math.max(game.shake, 7);
    rkGlow(Q.x, Q.y, 160, 0.4, ET_RED); rkRing(Q.x, Q.y, Q.r, 150, 0.55, 6, ET_RED, 4); rkRing(Q.x, Q.y, 20, 110, 0.4, 2, ET_W, 0);
    etInk(Q.x, Q.y, 0, 6, 320, ET_RED); etInk(Q.x, Q.y, Math.PI, 6, 320, ET_RED);
    rfx({ k: 'etkanji', x: Q.x, y: Q.y - 56, ch: '鏡', life: 1.2, rgb: ET_RED, big: 1 });
  }
  if (!m && Q._etM) {   // los espejos se rompen
    for (let k = 0; k < 6; k++) { const aa = (Q._etMT !== undefined ? (game.t - Q._etMT) : 0) * 1.6 + k * TAU / 6; for (let j = 0; j < 3; j++) rfx({ k: 'etshard', x: Q.x + Math.cos(aa) * (Q.r + 24), y: Q.y + Math.sin(aa) * (Q.r + 24), vx: Math.cos(aa + rand(-0.5, 0.5)) * rand(140, 260), vy: Math.sin(aa + rand(-0.5, 0.5)) * rand(140, 260), drag: 0.05, rot: rand(0, TAU), vr: rand(-14, 14), life: rand(0.5, 0.8), s: rand(3, 6) }); }
    rkGlow(Q.x, Q.y, 70, 0.25, ET_RED); sfx('frost');
  }
  if (b && Q.hp < Q._etHp - 0.5) rfx({ k: 'etscale', x: Q.x, y: Q.y, life: 0.3, r: Q.r + 18 });   // los peces paran el golpe
  Q._etB = b; Q._etM = m; Q._etHp = Q.hp;
}

// banco de peces que nada alrededor (5 peces a distinta distancia, con estela)
function etSchool(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, since = Q._etBT !== undefined ? t - Q._etBT : 1, grow = rkBack(Math.min(1, since / 0.45));
  const left = Q.entenBoost, end = Math.min(1, left / 0.35);
  for (let k = 0; k < 5; k++) {
    const sp = 1.9 + (k % 2) * 0.4, th = t * sp + k * TAU / 5, r = (Q.r + 16 + 7 * Math.sin(t * 2.6 + k * 1.7)) * grow, fx = x + Math.cos(th) * r, fy = y + Math.sin(th) * r * 0.92;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * end; g.strokeStyle = `rgb(${ET_GOLD})`; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); for (let j = 0; j <= 6; j++) { const tt = th - j * 0.11, rr = (Q.r + 16 + 7 * Math.sin((t - j * 0.11 / sp) * 2.6 + k * 1.7)) * grow; g.lineTo(x + Math.cos(tt) * rr, y + Math.sin(tt) * rr * 0.92); } g.stroke();
    g.globalAlpha = 0.5 * end; g.drawImage(rkGlowSpr(ET_GOLD), fx - 14, fy - 14, 28, 28); g.restore();
    etFish(g, fx, fy, th + Math.PI / 2, 1.2 + 0.15 * (k % 2), t + k, ET_FISH, end);
  }
  if (Math.random() < 0.15) rfx({ k: 'etmote', x: Q.x + rand(-28, 28), y: Q.y + rand(-28, 28), vx: 0, vy: -20, life: 0.6 });
}

// anillo de espejos carmesí que gira (y el que mira al agresor brilla al devolver)
function etMirrors(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, since = Q._etMT !== undefined ? t - Q._etMT : 1, grow = rkBack(Math.min(1, since / 0.5)), R = Q.r + 30;
  const end = Math.min(1, Q.mirror / 0.3);
  for (let k = 0; k < 6; k++) {
    const aa = since * 1.6 + k * TAU / 6, px = x + Math.cos(aa) * R, py = y + Math.sin(aa) * R, sw = (t * 0.8 + k / 6) % 1;
    g.save(); g.translate(px, py); g.rotate(aa); g.scale(grow, grow); g.globalAlpha = end;
    g.fillStyle = 'rgba(255,228,232,.32)'; g.strokeStyle = `rgb(${ET_RED})`; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(0, -17); g.lineTo(5.5, 0); g.lineTo(0, 17); g.lineTo(-5.5, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 12); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${ET_W},${0.8 * Math.max(0, 1 - Math.abs(sw - 0.5) * 5)})`;   // reflejo que recorre el cristal
    g.fillRect(-2.5, -17 + sw * 34 - 3, 5, 6);
    g.globalAlpha = 0.55 * end; g.drawImage(rkGlowSpr(ET_RED), -16, -22, 32, 44);
    g.restore();
  }
  for (let k = 0; k < 2; k++) {   // dos peces carmesí rondan por fuera
    const th = -t * 1.7 + k * Math.PI, r = R + 20, fx = x + Math.cos(th) * r, fy = y + Math.sin(th) * r;
    etFish(g, fx, fy, th - Math.PI / 2, 0.9, t + k * 3, ET_RFISH, end * grow);
  }
}

// golpe devuelto (zona «mirrorfx» sincronizada): destello en el espejo, tajo carmesí hasta el agresor y corte en cruz
function etReflect(z, x, y, fade) {
  const g = ctx, f = z.t / z.life, tx = z.tx - (z.x - x), ty = z.ty - (z.y - y), a = Math.atan2(ty - y, tx - x), Q = z.o || P, R = (Q && Q.r || 15) + 30;
  const mx = x + Math.cos(a) * R, my = y + Math.sin(a) * R, p = rkOut(Math.min(1, f * 3)), ex = mx + (tx - mx) * p, ey = my + (ty - my) * p;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = (1 - f); g.drawImage(rkGlowSpr(ET_RED), mx - 30, my - 30, 60, 60);
  g.lineCap = 'round'; g.strokeStyle = `rgb(${ET_RED})`; g.lineWidth = 9 * (1 - f) + 1; g.globalAlpha = 0.8 * (1 - f); efPua(g, mx, my, ex, ey);
  g.strokeStyle = `rgb(${ET_W})`; g.lineWidth = 3; g.globalAlpha = 1 - f; efPua(g, mx + (ex - mx) * 0.4, my + (ey - my) * 0.4, ex, ey);
  if (p >= 1) {   // corte en cruz sobre el agresor
    const q = Math.min(1, (f - 0.33) * 4), L = 34 * q; g.globalAlpha = 1 - f;
    g.drawImage(rkGlowSpr('255,255,255'), tx - 22, ty - 22, 44, 44);
    for (const s of [-1, 1]) { const ca = a + s * 0.8; g.strokeStyle = `rgb(${ET_RED})`; for (const [c, w] of [[`rgb(${ET_RED})`, 9], ['#fff', 3.4]]) { g.strokeStyle = c; g.lineWidth = w; efPua(g, tx - Math.cos(ca) * L, ty - Math.sin(ca) * L, tx + Math.cos(ca) * L, ty + Math.sin(ca) * L); } }
    g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr(ET_RED), tx - 26, ty - 26, 52, 52);
  }
  g.restore();
}

// ------------------------------------------------------------------ capas
function drawEtGround(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.dead || !Q.c || Q.c.id !== 'enten') continue; const x = Q.x - cx, y = Q.y - cy, t = game.t;
    if (Q.entenBoost > 0) {   // ondas de agua bajo los pies
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 2;
      for (let k = 0; k < 2; k++) { const ph = (t * 0.9 + k / 2) % 1; g.strokeStyle = `rgba(${ET_GOLD},${0.28 * (1 - ph)})`; g.beginPath(); g.ellipse(x, y, Q.r + 6 + ph * 40, (Q.r + 6 + ph * 40) * 0.9, 0, 0, TAU); g.stroke(); }
      g.restore();
    }
    if (Q.mirror > 0) {   // el espejo: un estanque de laca carmesí cerrado por un trazo de pincel, con dos peces grandes por debajo
      const since = Q._etMT !== undefined ? t - Q._etMT : 1, e = rkOut(Math.min(1, since / 0.55)), al = Math.min(1, Q.mirror / 0.5), R = ET_POZA * (0.25 + 0.75 * e), left = Math.min(1, Q.mirror / 8), low = OPT.fx === 'bajo';
      g.save(); g.globalAlpha = al * Math.min(1, since * 6); g.drawImage(etLaca(), x - R, y - R, R * 2, R * 2);
      g.save(); g.beginPath(); g.arc(x, y, R * 0.8, 0, TAU); g.clip();
      for (let k = 0; k < 2; k++) {   // nadan en corro, uno detrás de otro, con su sombra en el fondo
        const th = -t * 0.95 + k * Math.PI, r = R * (0.56 + 0.05 * Math.sin(t * 1.7 + k * 2)), fx = x + Math.cos(th) * r, fy = y + Math.sin(th) * r, a = th - Math.PI / 2 + 0.12 * Math.sin(t * 3 + k);
        g.globalAlpha = al * 0.45 * e; g.drawImage(cdSoft('20,0,6'), fx - 34, fy - 18, 74, 60); etFish(g, fx, fy, a, 2.5 * e, t * 0.7 + k * 3, k ? '244,236,226' : '255,190,84', 0.92 * al);
      }
      const N = low ? 1 : 3; for (let k = 0; k < N; k++) { const u = (t * 0.42 + k / N) % 1, r = R * (0.16 + 0.62 * u); g.globalAlpha = al * 0.55 * Math.sin(Math.PI * u); g.lineWidth = 2.6 * (1 - u) + 0.6; g.strokeStyle = '#ffb9b0'; g.beginPath(); for (let i = 0; i <= 5; i++) { const a0 = i * TAU / 6 + k * 0.9 + t * 0.2; g.moveTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r); g.arc(x, y, r, a0, a0 + 0.45 + 0.4 * srnd(i + k * 7, 6801)); } g.stroke(); }   // ondas de quien lo pisa
      if (!low) { const d = ((t * 0.16) % 1) * 3.2 - 1.6; g.globalAlpha = al * 0.16; g.translate(x, y); g.rotate(-0.7); g.fillStyle = '#ffe9e2'; g.fillRect(-R, d * R, R * 2, R * 0.13); g.fillRect(-R, d * R + R * 0.19, R * 2, R * 0.04); }   // brillo que recorre la laca
      g.restore();
      g.globalAlpha = al; g.drawImage(etEnso(), x - R * 1.12, y - R * 1.12, R * 2.24, R * 2.24);
      let nE = 0; for (const m of enemies) { if (m.dead || nE > 14) continue; const dx = m.x - Q.x, dy = m.y - Q.y; if (dx * dx + dy * dy > (R * 0.98) ** 2) continue; nE++; const r = m.r * 1.9, X = m.x - cx, Y = m.y - cy; g.globalAlpha = al; for (let k = 0; k < 2; k++) g.drawImage(cdSoft('255,222,176'), X - r, Y - r, r * 2, r * 2); }   // quien pisa la laca la enciende: así un enemigo rojo se separa del fondo
      g.globalAlpha = al;
      g.strokeStyle = `rgba(${ET_RED},.9)`; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, R * 0.83, -Math.PI / 2, -Math.PI / 2 + TAU * left); g.stroke();   // tiempo que queda
      g.restore();
    }
  }
}
const ET_POZA = 118;
function etLaca() {   // laca roja muy honda: casi negra en medio, encendida hacia el borde
  return rkSpr('etlaca', 384, (k, S) => {
    const H = S / 2, G = k.createRadialGradient(H, H * 1.1, 0, H, H, H); G.addColorStop(0, 'rgba(16,1,6,.95)'); G.addColorStop(0.55, 'rgba(44,3,11,.94)'); G.addColorStop(0.78, 'rgba(112,10,20,.92)'); G.addColorStop(0.86, 'rgba(176,22,32,.9)'); G.addColorStop(0.92, 'rgba(90,6,14,.86)'); G.addColorStop(1, 'rgba(60,2,8,0)'); k.fillStyle = G; k.fillRect(0, 0, S, S);
    k.globalCompositeOperation = 'source-atop'; const L = k.createLinearGradient(0, 0, S, S); L.addColorStop(0.12, 'rgba(255,196,184,.2)'); L.addColorStop(0.34, 'rgba(255,190,180,.04)'); L.addColorStop(0.7, 'rgba(0,0,0,0)'); L.addColorStop(1, 'rgba(10,0,4,.4)'); k.fillStyle = L; k.fillRect(0, 0, S, S);
  });
}
function etEnso() {   // círculo de tinta de una sola pincelada: entra cargada, se seca y deja ver las cerdas
  return rkSpr('etenso', 512, (k, S) => {
    const H = S / 2, R0 = S * 0.41; k.lineCap = 'round'; k.strokeStyle = '#0b070d';
    for (let b = 0; b < 46; b++) { const v = b / 45 - 0.5, seca = 0.45 + 0.55 * srnd(b, 6811), fin = TAU * (0.93 - 0.13 * srnd(b, 6812)), ini = -0.06 * srnd(b, 6813); let pinta = true; k.beginPath(); for (let i = 0; i <= 150; i++) { const f = i / 150, a = -2.2 + ini + f * fin, ancho = S * 0.082 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, f * 1.35 + 0.12)) ** 0.6) * (1 - 0.35 * f), r = R0 + v * ancho + 1.6 * Math.sin(f * 9 + b), hueco = f > seca && Math.sin(f * 60 * (0.6 + srnd(b, 6814)) + b * 3) > 0.9 - f; if (hueco) { pinta = true; continue; } if (pinta) { k.moveTo(H + Math.cos(a) * r, H + Math.sin(a) * r); pinta = false; } else k.lineTo(H + Math.cos(a) * r, H + Math.sin(a) * r); } k.lineWidth = 1.6 + 2.2 * srnd(b, 6815); k.globalAlpha = 0.9; k.stroke(); }
    k.fillStyle = '#0b070d'; for (let i = 0; i < 26; i++) { const a = -2.2 + TAU * (0.8 + 0.25 * srnd(i, 6821)), r = R0 * (0.86 + 0.34 * srnd(i, 6822)), z = 1 + 4 * srnd(i, 6823) ** 3; k.beginPath(); k.ellipse(H + Math.cos(a) * r, H + Math.sin(a) * r, z * 1.7, z, a + 1.57, 0, TAU); k.fill(); }
  });
}
function drawEtAir(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (!Q.c || Q.c.id !== 'enten') continue; etWatch(Q); if (Q.dead) continue;
    if (Q.entenBoost > 0) etSchool(Q, cx, cy);
    if (Q.mirror > 0) etMirrors(Q, cx, cy);
  }
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 101 || o.k.charCodeAt(1) !== 116) continue;   // solo las «et…»
    if (o.d && o.t < o.d) continue;
    const f = (o.t - (o.d || 0)) / (o.life - (o.d || 0)), x = o.x - cx, y = o.y - cy;
    g.save();
    if (o.k === 'etink') { g.globalAlpha = 1 - f * f; g.fillStyle = 'rgb(10,6,12)'; const q = Math.atan2(o.vy || 0, o.vx || 1), l = o.s * (1.6 + 2.2 * (1 - f)), c = Math.cos(q), s = Math.sin(q), w = o.s * (1 - f * 0.5); g.beginPath(); g.moveTo(x + c * w, y + s * w); g.quadraticCurveTo(x - s * w * 1.5, y + c * w * 1.5, x - c * l, y - s * l); g.quadraticCurveTo(x + s * w * 1.5, y - c * w * 1.5, x + c * w, y + s * w); g.fill(); }
    else if (o.k === 'etcut') {   // corte fino que se abre y se apaga
      const p = rkOut(Math.min(1, f * 3)), L = o.L * p / 2, ca = Math.cos(o.a), sa = Math.sin(o.a);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 1 - f;
      g.strokeStyle = `rgb(${o.rgb})`; g.lineWidth = 6 * (1 - f) + 1; g.beginPath(); g.moveTo(x - ca * L, y - sa * L); g.lineTo(x + ca * L, y + sa * L); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke();
    }
    else if (o.k === 'etleap') {   // pez que salta y vuelve a la tinta
      const d = o.sp * rkOut(f) * 0.6, px = x + Math.cos(o.a) * d, py = y + Math.sin(o.a) * d, s = 0.8 + Math.sin(Math.PI * f) * 0.5;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f); g.drawImage(rkGlowSpr(ET_GOLD), px - 12, py - 12, 24, 24); g.globalCompositeOperation = 'source-over';
      etFish(g, px, py, o.a + Math.sin(f * 8) * 0.3, s, game.t * 1.5, o.rgb, Math.min(1, (1 - f) * 2.5));
    }
    else if (o.k === 'etwave') {   // onda en abanico de Enten: Ola
      const p = rkOut(f), R = 30 + 190 * p; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.8;
      g.fillStyle = `rgb(${o.rgb})`; etCrescent(g, x, y, R, o.a - 0.75, o.a + 0.75, 14 * (1 - f) + 3); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 1.5; efCurvo(g, x, y, R, o.a - 0.45, o.a + 0.45);
    }
    else if (o.k === 'etkanji') {   // nombre de la técnica a pincel
      const s = rkBack(Math.min(1, f * 5)), al = Math.min(1, (1 - f) * 3), sz = o.big ? 40 : 28;
      g.translate(x, y - f * 10); g.scale(s, s); g.globalAlpha = al; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `900 ${sz}px "Noto Serif CJK JP", "Noto Sans CJK JP", serif`;
      g.lineWidth = 6; g.strokeStyle = 'rgba(8,4,10,.9)'; g.strokeText(o.ch, 0, 0);
      g.fillStyle = `rgb(${o.rgb})`; g.fillText(o.ch, 0, 0);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.35; g.drawImage(rkGlowSpr(o.rgb), -sz, -sz, sz * 2, sz * 2);
    }
    else if (o.k === 'etshard') {   // trozo de espejo roto
      g.translate(x, y); g.rotate(o.rot); g.globalAlpha = 1 - f; g.fillStyle = 'rgba(120,10,20,.85)'; g.strokeStyle = `rgb(${ET_RED})`; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, -o.s); g.lineTo(o.s * 0.5, o.s * 0.4); g.lineTo(-o.s * 0.4, o.s * 0.6); g.closePath(); g.fill(); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff'; g.fillRect(-1, -o.s * 0.5, 1.6, 1.6);
    }
    else if (o.k === 'etscale') {   // escamas doradas que paran el golpe
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.7; g.strokeStyle = `rgb(${ET_GOLD})`; g.lineWidth = 2;
      const r = o.r * (0.9 + 0.2 * f); for (let k = 0; k < 10; k++) { const aa = k * TAU / 10; efCurvo(g, x + Math.cos(aa) * r, y + Math.sin(aa) * r, 6, aa - 1.2, aa + 1.2); }
    }
    else if (o.k === 'etmote') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(ET_GOLD), x - 4, y - 4, 8, 8); }
    g.restore();
  }
}
