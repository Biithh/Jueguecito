'use strict';
// =============================================================== Dio (JoJo): El Mundo, ¡MUDA MUDA!, cuchillos, ¡WRYYY!, ¡ZA WARUDO! y la apisonadora
// Estética de JoJo: el espíritu dorado (El Mundo) que sale delante de Dio y pega una ráfaga de puños con imágenes
// residuales, onomatopeyas en katakana (無駄 «MUDA», ゴゴゴ amenazante), cuchillos plateados con destello, el tiempo
// parado en gris con Dio y El Mundo en color, un reloj que se detiene y, al volver el tiempo, una apisonadora amarilla
// que cae del cielo. Solo visual (motor RFX y marcas KFX).

const DI_G = '250,204,21', DI_GR = '34,197,94', DI_W = '255,251,235', DI_P = '168,85,247';
function diStand(g, x, y, ang, s, al, t) {   // El Mundo visto desde arriba: hombros dorados, cabeza con casco y detalles verdes
  g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = al;
  g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(DI_G), -s * 2, -s * 2, s * 4, s * 4); g.globalCompositeOperation = 'source-over';
  hell(-s * 0.1, 0, s * 0.55, s * 1.15, 0, '#eab308', '#713f12', 1.5);   // hombros
  for (const k of [-1, 1]) { hcirc(-s * 0.05, k * s * 0.95, s * 0.32, '#facc15', '#713f12', 1.2); hcirc(-s * 0.05, k * s * 0.95, s * 0.12, `rgb(${DI_GR})`); }   // hombreras con corazón verde
  hcirc(s * 0.15, 0, s * 0.5, '#fde047', '#713f12', 1.5); hrect(s * 0.2, -s * 0.12, s * 0.42, s * 0.24, '#16a34a', '#14532d', 1, 2);   // cabeza y máscara
  for (const k of [-1, 1]) { g.fillStyle = '#713f12'; g.beginPath(); g.moveTo(-s * 0.2, k * s * 0.3); g.lineTo(-s * 0.55, k * s * 0.55); g.lineTo(-s * 0.1, k * s * 0.45); g.closePath(); g.fill(); }   // alas del casco
  g.restore(); g.globalAlpha = 1;
}
function diFist(g, x, y, a, s, al) { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; hell(0, 0, s, s * 0.8, 0, '#facc15', '#713f12', 1.2); hrect(-s * 1.6, -s * 0.45, s * 1.2, s * 0.9, '#eab308', '#713f12', 1, 2); g.fillStyle = `rgb(${DI_GR})`; g.fillRect(-s * 0.9, -s * 0.3, s * 0.3, s * 0.6); g.restore(); g.globalAlpha = 1; }
function diKana(x, y, s, txt, col, life, vy) { rfx({ k: 'dikana', x, y, s, txt, col, life, vy: vy || -30, rot: rand(-0.3, 0.3) }); }

// ---------------------------------------------------------------- ¡MUDA MUDA MUDA! (básico)
function diPunchFx(s) {
  if (s._di) return; s._di = true; const Q = s.o || P; if (!Q) return; const st = Q._di || (Q._di = {}); st.punch = game.t; st.n = (st.n || 0) + 1;
  for (let i = 0; i < 3; i++) rfx({ k: 'difist', o: Q, a: s.ang + rand(-0.55, 0.55), d: s.range * rand(0.6, 1.05), life: 0.14, s: rand(6.5, 9) });
  let hit = false;
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (s.range + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.25) continue; hit = true;
    rfx({ k: 'dipow', x: e.x + rand(-e.r, e.r) * 0.6, y: e.y + rand(-e.r, e.r) * 0.6, life: 0.16, a: Math.random() * TAU }); if (Math.random() < 0.4) rkSparks(e.x, e.y, 2, 200, DI_G, s.ang, 0.8);
    if (Math.random() < 0.25) rfx({ k: 'diblood', x: e.x, y: e.y, o: Q, life: 0.5 }); }   // la vida que roba vuela hacia él
  if (hit && st.n % 3 === 0) diKana(s.x + Math.cos(s.ang) * s.range + rand(-18, 18), s.y + Math.sin(s.ang) * s.range - 16 + rand(-10, 10), rand(14, 19), '無駄', '#fde047', 0.6);
  if (hit) game.shake = Math.max(game.shake, 1.5);
}
function diStandAir(Q, cx, cy) {   // El Mundo sale delante mientras pega, con brazos que no paran
  const st = Q._di || {}, dt = game.t - (st.punch || -9), za = Q.za > 0; if (dt > 0.35 && !za) return;
  const k = za && dt > 0.35 ? 0.55 : Math.min(1, (0.35 - dt) / 0.15 + 0.2), a = Q.angle || 0, side = a + Math.PI / 2, sx = Q.x - cx + Math.cos(a) * 14 + Math.cos(side) * 16, sy = Q.y - cy + Math.sin(a) * 14 + Math.sin(side) * 16;   // al lado y un poco delante, sin tapar a Dio
  diStand(ctx, sx, sy, a, Q.r * 1.15, 0.72 * k, game.t);
}

// ---------------------------------------------------------------- cuchillos
function drawDiKnife(b, x, y) {
  const g = ctx, a = b.za ? Math.atan2(b.vy, b.vx) : b.rot || 0, frozen = b.za && players.some(q => q.tstop > 0 && !q.dead);
  if (!frozen) { g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(rkGlowSpr('226,232,240'), -26, -5, 30, 10); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  g.save(); g.translate(x, y); g.rotate(frozen ? Math.atan2(b.vy, b.vx) : a); g.scale(1.45, 1.45);
  g.fillStyle = '#7c2d12'; g.fillRect(-12, -2.2, 7, 4.4); g.fillStyle = '#facc15'; g.fillRect(-5.5, -4, 2, 8);   // mango y guarda dorada
  g.fillStyle = '#e5e7eb'; g.strokeStyle = '#475569'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-3.5, -3); g.lineTo(13, -0.3); g.lineTo(-3.5, 3); g.closePath(); g.fill(); g.stroke();
  const gl = (game.t * 3 + (b.x + b.y) * 0.01) % 1; if (gl < 0.25) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - gl * 4; g.drawImage(rkGlowSpr(DI_W), 4 - 6, -6, 12, 12); g.globalCompositeOperation = 'source-over'; }   // destello del filo
  g.restore(); g.globalAlpha = 1;
}
function diKnifeHit(b, e) { rkSparks(e.x, e.y, 3, 220, '226,232,240', Math.atan2(b.vy, b.vx), 0.6); rfx({ k: 'dipow', x: e.x, y: e.y, life: 0.14, a: Math.random() * TAU }); }
function diKnivesFx(Q) { rkGlow(Q.x, Q.y, 60, 0.18, '226,232,240'); for (let i = 0; i < 5; i++) rkSparks(Q.x + Math.cos(Q.angle) * 20, Q.y + Math.sin(Q.angle) * 20, 1, 200, DI_W, Q.angle + (i - 2) * 0.25, 0.05); }

// ---------------------------------------------------------------- ¡WRYYY! (C)
function diWryFx(Q) {
  rkGlow(Q.x, Q.y, 200, 0.35, '239,68,68'); rkRing(Q.x, Q.y, 10, 200, 0.45, 9, DI_G, 8); rkRing(Q.x, Q.y, 10, 150, 0.35, 4, '239,68,68', 12); kjCracks(Q.x, Q.y, 14, 120, 9, 2, DI_G);
  rfx({ k: 'diwry', x: Q.x, y: Q.y, o: Q, life: 0.9 }); for (let i = 0; i < 4; i++) diKana(Q.x + (i % 2 ? 1 : -1) * rand(84, 130), Q.y + (i < 2 ? rand(-44, -10) : rand(30, 80)), rand(24, 32), 'ゴ', '#d8b4fe', 1.1, -20);
  game.shake = Math.max(game.shake, 9);
}

// ---------------------------------------------------------------- ¡ZA WARUDO!
function drawZaWave(z, x, y, f) {   // la esfera que para el tiempo: crece invirtiendo los colores y vuelve a cerrarse
  const g = ctx, big = Math.max(VW, VH) * 1.25, R = f < 0.6 ? big * rkOut(f / 0.6) : big * (1 - (f - 0.6) / 0.4) * 0.3 + big * 0.7 * (1 - (f - 0.6) / 0.4);
  if (!z._di) { z._di = 1; rkGlow(z.x, z.y, 200, 0.5, DI_W); game.shake = Math.max(game.shake, 10); }
  g.globalCompositeOperation = 'difference'; g.fillStyle = `rgba(255,255,255,${0.85 * (1 - f)})`; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5 * (1 - f); g.fillStyle = `rgb(${DI_P})`; g.beginPath(); g.arc(x, y, R, 0, TAU); g.arc(x, y, Math.max(1, R * 0.93), 0, TAU, true); g.fill();
  g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${DI_G})`; g.lineWidth = 7; efCirc(g, x, y, R); g.globalAlpha = 1;
}
function diClock(g, x, y, R, frac, al, t) {   // reloj que se para (la aguja tiembla y se queda quieta)
  efMandala(g, x, y, R * 1.1, 0, al, DI_G, 'esfera'); efAguja(g, x, y, R * 0.5, R * 0.075, -Math.PI / 3, DI_G, al); efAguja(g, x, y, R * 0.78, R * 0.055, -Math.PI / 2 + frac * TAU, DI_W, al);
}
function diTimeTop(cx, cy) {   // se llama después del filtro gris: Dio, El Mundo y lo suyo siguen en color
  const t = game.t;
  for (const Q of players) {
    if (Q.dead || Q.c.id !== 'dio' || !(Q.za > 0)) continue; const st = Q._di || (Q._di = {}); if (!st.za) st.za = t;
    const x = Q.x - cx, y = Q.y - cy, L = 5 + (Q.zaLong || 0), el = L - Q.za, k = Math.min(1, el / 0.4) * Math.min(1, Q.za / 0.4);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * k; ctx.drawImage(rkGlowSpr(DI_G), x - 50, y - 50, 100, 100); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    drawAvatar(Q.c, x, y, Q.angle, { pl: Q, big: true, t });   // Dio en color
    diStandAir(Q, cx, cy);
    const sec = Math.min(Math.floor(el), 9), tick = el < 0.6 ? el / 0.6 * 0.25 : 0.25 + Math.min(sec, 4) * 0.0; diClock(ctx, x, y - 64, 24, tick + Math.sin(el * 40) * (el < 0.6 ? 0.01 : 0), 0.85 * k, t);
    ctx.font = '900 16px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#1c1917'; const lab = Q.za > 1 ? `${Math.ceil(el)} s` : 'Toki wa ugokidasu…'; ctx.globalAlpha = k; ctx.strokeText(lab, x, y - 30); ctx.fillStyle = '#fde047'; ctx.fillText(lab, x, y - 30); ctx.globalAlpha = 1;
    if (Math.random() < 0.06) diKana(Q.x + rand(-150, 150), Q.y + rand(-120, 80), rand(24, 32), 'ゴ', '#d8b4fe', 1.3, -15);
  }
  for (const Q of players) {   // quien para el tiempo sin ser Dio (Jotaro) también conserva su color, con su espíritu y la cuenta atrás en morado
    if (Q.dead || Q.c.id === 'dio' || !(Q.tstop > 0) || Q.za > 0) continue; const x = Q.x - cx, y = Q.y - cy, L = 4 * (Q.stopLong || 1), el = Math.max(0, L - Q.tstop), k = Math.min(1, el / 0.3) * Math.min(1, Q.tstop / 0.3);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * k; ctx.drawImage(rkGlowSpr('168,85,247'), x - 62, y - 62, 124, 124); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    for (const s of slashes) if ((s.o || P) === Q) asP(Q, () => drawSlash(s, cx, cy)); drawAvatar(Q.c, x, y, Q.angle, { pl: Q, big: true, t }); if (Q.c.id === 'anima') ayStar(Q, cx, cy);
    efMandala(ctx, x, y - 66, 27, 0, 0.9 * k, '196,150,255', 'esfera'); efAguja(ctx, x, y - 66, 13, 2, -Math.PI / 3, '196,150,255', 0.9 * k); efAguja(ctx, x, y - 66, 19, 1.6, -Math.PI / 2 + clamp(el / L, 0, 1) * TAU, '255,255,255', 0.9 * k);
    ctx.font = '900 16px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1a1030'; const lab = Q.tstop > 0.7 ? `${Math.ceil(Q.tstop)} s` : 'El tiempo vuelve a moverse'; ctx.globalAlpha = k; ctx.strokeText(lab, x, y - 30); ctx.fillStyle = '#e2ccff'; ctx.fillText(lab, x, y - 30); ctx.globalAlpha = 1;
  }
  for (const Q of players) { const st = Q._di; if (st && st.za && !(Q.za > 0)) { st.za = 0; rfx({ k: 'diresume', x: Q.x, y: Q.y, life: 0.5 }); } }   // el tiempo vuelve
}

// ---------------------------------------------------------------- ¡LA APISONADORA!
function drawRoadRoller(z, cx, cy) {   // cae del cielo (sombra que crece) y aplasta; se queda un momento clavada y se va
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, fall = Math.min(1, t / 0.5), land = t - 0.5, W = 150, H = 90, sc = 1 + (1 - fall) * 1.4, al = z.life - t < 0.4 ? (z.life - t) / 0.4 : 1;
  g.globalAlpha = 0.25 + 0.4 * fall; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 8, W * 0.55 * (0.4 + 0.6 * fall), H * 0.5 * (0.4 + 0.6 * fall), 0, 0, TAU); g.fill();
  if (fall < 1) { g.globalAlpha = 0.6 * fall; g.strokeStyle = `rgb(${DI_G})`; g.lineWidth = 3; efAlcance(g, x, y, z.r); }   // dónde va a caer (alcance real)
  const yy = y - (1 - fall) * 260;
  g.save(); g.translate(x, yy); g.scale(sc, sc); g.globalAlpha = al;
  hrect(-W / 2, -H / 2, W * 0.62, H, '#facc15', '#713f12', 3, 6);   // carrocería
  g.fillStyle = '#ca8a04'; g.fillRect(-W / 2 + 6, -H / 2 + 6, W * 0.62 - 12, 10); g.fillRect(-W / 2 + 6, H / 2 - 16, W * 0.62 - 12, 10);
  hrect(-W / 2 + 18, -H / 4, W * 0.28, H / 2, '#1f2937', '#0f172a', 2, 4); g.fillStyle = 'rgba(148,163,184,.5)'; g.fillRect(-W / 2 + 22, -H / 4 + 4, W * 0.1, H / 2 - 8);   // cabina
  hrect(W * 0.14, -H / 2 - 4, W * 0.36, H + 8, '#57534e', '#1c1917', 3, 10);   // el rodillo
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(W * 0.14 + i * W * 0.072, -H / 2 - 2); g.lineTo(W * 0.14 + i * W * 0.072, H / 2 + 2); g.stroke(); }
  g.fillStyle = '#111'; g.font = '900 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ROAD ROLLER', -W * 0.19, H / 2 - 10.5); g.textBaseline = 'alphabetic';
  g.restore(); g.globalAlpha = 1;
  if (land >= 0 && !z._hit) { z._hit = 1; rkGlow(z.x, z.y, 260, 0.45, DI_W); rkRing(z.x, z.y, 20, z.r * 1.3, 0.6, 14, DI_G, 10); rkRing(z.x, z.y, 20, z.r, 0.45, 6, '255,255,255', 0); for (let i = 0; i < 18; i++) rkChunk(z.x, z.y, Math.random() * TAU, rand(200, 420), i % 2 ? '#78716c' : '#ca8a04'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(z.x + Math.cos(a) * 80, z.y + Math.sin(a) * 80, 40, 1, Math.cos(a) * 140, Math.sin(a) * 140); } diKana(z.x, z.y - z.r * 0.7, 34, 'ドォン', '#fde047', 1.3, -12); }
  if (land > 0 && land < 0.8 && Math.random() < 0.3) diKana(z.x + rand(-90, 90), z.y + rand(-70, 30), rand(18, 26), '無駄', '#fde047', 0.5);   // Dio la remata a puñetazos
}

// ---------------------------------------------------------------- capas
function drawDioAir(cx, cy) {
  const g = ctx;
  for (const z of zones) if (z.type === 'roadroller') drawRoadRoller(z, cx, cy);
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 100 || o.k.charCodeAt(1) !== 105) continue;   // solo las 'di…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'difist') { const Q = o.o; if (!Q) continue; const p = Math.sin(Math.min(1, f) * Math.PI), d = o.d * (0.4 + 0.6 * p); diFist(g, Q.x - cx + Math.cos(o.a) * d, Q.y - cy + Math.sin(o.a) * d, o.a, o.s, 0.85 * (1 - f * 0.5)); }
    else if (o.k === 'dipow') { g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = `rgb(${DI_W})`; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4 : 11 * (1 + f * 0.5); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'dikana') {   // onomatopeya de manga: entra grande, tiembla y sube
      const sc = f < 0.12 ? rkBack(f / 0.12) : 1, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, j = Math.sin(o.t * 50) * 1.2;
      g.save(); g.translate(x + j, y + o.vy * o.t); g.rotate(o.rot); g.scale(sc, sc); g.globalAlpha = al; g.font = `900 ${Math.round(o.s)}px "Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#1c1917'; g.strokeText(o.txt, 0, 0); g.fillStyle = o.col; g.fillText(o.txt, 0, 0); g.restore();
    }
    else if (o.k === 'diblood') { const Q = o.o; if (!Q) continue; const p = f * f, px = o.x + (Q.x - o.x) * p - cx, py = o.y + (Q.y - o.y) * p - cy - Math.sin(p * Math.PI) * 18; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f * 0.5; g.drawImage(rkGlowSpr('220,38,38'), px - 5, py - 5, 10, 10); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'diwry') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, sc = f < 0.15 ? rkBack(f / 0.15) : 1, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; g.save(); g.translate(qx + Math.sin(o.t * 60) * 2, qy - 74); g.scale(sc, sc); g.globalAlpha = al; g.font = '900 26px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#450a0a'; g.strokeText('¡WRYYYY!', 0, 0); g.fillStyle = '#fde047'; g.fillText('¡WRYYYY!', 0, 0); g.restore(); }
    else if (o.k === 'diresume') { g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = `rgb(${DI_G})`; g.lineWidth = 8 * (1 - f) + 1; efCirc(g, x, y, Math.max(VW, VH) * (1 - f)); }   // el color vuelve en una onda que se cierra
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'dio' && !(Q.za > 0)) diStandAir(Q, cx, cy);
}
