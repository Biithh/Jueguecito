'use strict';
// =============================================================== Peacemaker: pistola, casco sónico, láser del casco y Eagly
// Estética: «pacificador» de traje blanco, rojo y azul con un casco cromado. Fogonazos dorados, ondas sónicas que
// deforman el aire, láser rojo con destello en el casco y su águila calva Eagly vista desde arriba, que vuela en círculos
// y cae en picado con las garras por delante. Todo se dibuja a partir de lo sincronizado (balas, zona 'eagly', P.breath);
// las chispas sueltas (RFX) son solo adorno.

const PM_RED = '220,38,38', PM_BLUE = '37,99,235', PM_GOLD = '253,224,71', PM_CHROME = '226,232,240';

// ---------------------------------------------------------------- pistola: fogonazo, casquillo y trazadora dorada
function drawPmTracer(b, x, y, a) {
  const g = ctx;
  const c = Math.cos(a), s = Math.sin(a), L = 26;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = 0.35; g.strokeStyle = `rgb(${PM_GOLD})`; g.lineWidth = 6; g.beginPath(); g.moveTo(x - c * L, y - s * L); g.lineTo(x, y); g.stroke();
  g.globalAlpha = 0.9; g.strokeStyle = '#fff7cc'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - c * L * 0.7, y - s * L * 0.7); g.lineTo(x, y); g.stroke();
  g.globalAlpha = 0.7; g.drawImage(rkGlowSpr(PM_GOLD), x - 9, y - 9, 18, 18);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineCap = 'butt';
}
function pmMuzzle(Q) {   // fogonazo, humo y casquillo: se detecta con P.lastShotT, que también llega a los invitados
  if (Q._pmShot === Q.lastShotT) return; const first = Q._pmShot === undefined; Q._pmShot = Q.lastShotT; if (first || game.t - Q.lastShotT > 0.1) return;
  const ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), gx = Q.x + ca * 26, gy = Q.y + sa * 26;
  rfx({ k: 'pmflash', x: gx, y: gy, a: Q.angle, life: 0.08 }); rkGlow(gx, gy, 26, 0.07, PM_GOLD);
  rfx({ k: 'pmsmoke', x: gx, y: gy, vx: ca * 40, vy: sa * 40, drag: 0.2, life: 0.5, s: rand(5, 8) });
  const ea = Q.angle + Math.PI / 2 + rand(-0.3, 0.3); rfx({ k: 'pmcase', x: Q.x + ca * 12, y: Q.y + sa * 12, z: 10, vz: rand(90, 150), g: 700, vx: Math.cos(ea) * rand(70, 120), vy: Math.sin(ea) * rand(70, 120), drag: 0.3, life: 0.9, rot: Math.random() * TAU, vr: rand(-20, 20) });
}
function pmBulletHit(b, e) {
  const a = Math.atan2(b.vy, b.vx);
  rfx({ k: 'pmspark', x: b.x, y: b.y, life: 0.14, s: 9, a });
  for (let i = 0; i < 4; i++) { const aa = a + Math.PI + rand(-0.9, 0.9), v = rand(120, 260); rfx({ k: 'pmbit', x: b.x, y: b.y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.08, life: rand(0.15, 0.3) }); }
  rkGlow(b.x, b.y, 22, 0.1, PM_GOLD);
}

// ---------------------------------------------------------------- casco sónico: ondas en cono que deforman el aire
function pmSonicFx(Q, range, arc) {
  const a = Q.angle, hx = Q.x + Math.cos(a) * 10, hy = Q.y + Math.sin(a) * 10;
  rkGlow(Q.x, Q.y, 46, 0.18, '255,255,255'); rfx({ k: 'pmglint', x: Q.x, y: Q.y, life: 0.3 });
  for (let i = 0; i < 5; i++) rfx({ k: 'pmwave', x: hx, y: hy, a, arc, range, d: i * 0.05, life: 0.42 + i * 0.05 });
  for (let i = 0; i < 14; i++) { const aa = a + rand(-arc / 2, arc / 2), d = rand(60, range), px = Q.x + Math.cos(aa) * d, py = Q.y + Math.sin(aa) * d; later(d / 1200, () => kjDust(px, py, rand(14, 24), 0.6, Math.cos(aa) * rand(120, 240), Math.sin(aa) * rand(120, 240))); }
  for (const e of enemies) { if (e.dead) continue; const d = Math.hypot(e.x - Q.x, e.y - Q.y), da = Math.atan2(Math.sin(Math.atan2(e.y - Q.y, e.x - Q.x) - a), Math.cos(Math.atan2(e.y - Q.y, e.x - Q.x) - a)); if (d > range + e.r || Math.abs(da) > arc / 2) continue;
    later(d / 1100, () => { rkRing(e.x, e.y, e.r * 0.6, e.r + 16, 0.25, 3, '224,242,254'); rfx({ k: 'pmspark', x: e.x, y: e.y, life: 0.16, s: e.r + 8, a: a + Math.PI }); }); }
  rfx({ k: 'pmword', x: Q.x + Math.cos(a) * range * 0.45, y: Q.y + Math.sin(a) * range * 0.45 - 20, life: 0.6, w: '¡BWOOM!' });
}

// ---------------------------------------------------------------- láser del casco (C): destello rojo en el casco y chispas al final
function pmBeamFx(Q, b, cx, cy, w, fade) {
  const g = ctx, a = b.ang, ca = Math.cos(a), sa = Math.sin(a), L = b.len || 0, x = Q.x - cx + ca * (Q.r + 4), y = Q.y - cy + sa * (Q.r + 4), t = game.t, fl = 0.85 + 0.15 * Math.sin(t * 55);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  // pulsos que corren por el rayo y bordes que tiemblan
  for (let i = 0; i < 4; i++) { const d = ((t * 1700 + i * 300) % 1200); if (d > L) continue; const px = x + ca * d, py = y + sa * d; g.globalAlpha = 0.8 * fade; g.drawImage(rkGlowSpr(PM_RED), px - 18, py - 18, 36, 36); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(px - ca * 26, py - sa * 26); g.lineTo(px + ca * 8, py + sa * 8); g.stroke(); }
  for (const sd of [-1, 1]) { g.globalAlpha = 0.45 * fade; g.strokeStyle = `rgb(${PM_RED})`; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k <= 24; k++) { const d = L * k / 24, o = sd * (w * 0.45 + Math.sin(k * 1.7 + t * 40) * 2.5) * Math.min(1, d / 110); k ? g.lineTo(x + ca * d - sa * o, y + sa * d + ca * o) : g.moveTo(x, y); } g.stroke(); }
  // destello del visor: halo rojo, núcleo blanco y raya anamórfica de lente
  g.globalAlpha = fade * fl; g.drawImage(rkGlowSpr(PM_RED), x - 46, y - 46, 92, 92); g.drawImage(rkGlowSpr('255,255,255'), x - 14, y - 14, 28, 28);
  g.strokeStyle = '#ffe4e6'; g.lineWidth = 2; g.globalAlpha = 0.9 * fade; g.beginPath(); g.moveTo(x + sa * 60 * fl, y - ca * 60 * fl); g.lineTo(x - sa * 60 * fl, y + ca * 60 * fl); g.stroke();
  g.strokeStyle = `rgb(${PM_RED})`; g.lineWidth = 5; g.globalAlpha = 0.35 * fade; g.stroke();
  g.restore();
  // donde quema: chispas y marcas en cada mob que toca el rayo
  if (Math.random() < 0.7) for (const e of enemies) { if (e.dead) continue; const dx = e.x - (Q.x + ca * (Q.r + 4)), dy = e.y - (Q.y + sa * (Q.r + 4)), along = dx * ca + dy * sa, side = Math.abs(-dx * sa + dy * ca); if (along < 0 || along > L || side > e.r + w * 0.5) continue;
    const hx = e.x - ca * e.r * 0.6, hy = e.y - sa * e.r * 0.6; rfx({ k: 'pmbit', x: hx, y: hy, vx: -ca * rand(60, 160) + rand(-140, 140), vy: -sa * rand(60, 160) + rand(-140, 140), drag: 0.1, life: rand(0.15, 0.35), red: 1 });
    if (Math.random() < 0.25) rfx({ k: 'pmsmoke', x: hx, y: hy, vx: rand(-20, 20), vy: rand(-30, -10), drag: 0.4, life: 0.6, s: rand(5, 8) }); }
}

// ---------------------------------------------------------------- Eagly: águila calva vista desde arriba
// flap: 0 alas plegadas (picado) … 1 extendidas; bat: aleteo -1..1
function pmEagle(g, x, y, a, s, flap, bat, al) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.globalAlpha = al;
  const span = 12 + 30 * flap * (0.85 + 0.15 * bat), sweep = (1 - flap) * 10 + bat * 3;
  for (const sd of [-1, 1]) {   // alas: cobertoras marrones, plumas primarias como dedos
    g.fillStyle = '#4a2c14'; g.strokeStyle = '#1c1008'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(6, sd * 4); g.quadraticCurveTo(4 - sweep * 0.3, sd * span * 0.6, -2 - sweep, sd * span);
    for (let k = 0; k < 5; k++) { const fx = -2 - sweep - k * 3.2, fy = sd * (span - k * 1.5); g.lineTo(fx - 2.5, fy + sd * 4); g.lineTo(fx - 3.2, fy); }
    g.quadraticCurveTo(-12, sd * span * 0.45, -8, sd * 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7c4a22'; g.beginPath(); g.moveTo(4, sd * 4); g.quadraticCurveTo(2 - sweep * 0.3, sd * span * 0.5, -4 - sweep * 0.6, sd * span * 0.62); g.quadraticCurveTo(-8, sd * span * 0.35, -6, sd * 4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(28,16,8,.7)'; g.lineWidth = 0.9; g.beginPath();   // hileras de plumas
    for (let k = 1; k <= 3; k++) { const f = k / 4, wx = 4 - sweep * 0.3 * f - 6 * f, wy = sd * span * 0.62 * f; g.moveTo(wx + 2, wy); g.quadraticCurveTo(wx - 4, wy + sd * 1, wx - 8 - k, wy - sd * 1); }
    for (let k = 0; k < 5; k++) { const fx = -2 - sweep - k * 3.2, fy = sd * (span - k * 1.5); g.moveTo(fx - 2, fy); g.lineTo(fx + 3 - k * 0.6, fy - sd * (5 + k)); }
    g.stroke();
    g.strokeStyle = 'rgba(255,226,190,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(6, sd * 4); g.quadraticCurveTo(4 - sweep * 0.3, sd * span * 0.6, -2 - sweep, sd * span); g.stroke();   // borde de ataque con luz
  }
  g.fillStyle = '#f8fafc'; g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-22, -6); g.lineTo(-24, 0); g.lineTo(-22, 6); g.closePath(); g.fill(); g.stroke();   // cola blanca en abanico
  g.fillStyle = '#5b3a1e'; g.strokeStyle = '#1c1008'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(-2, 0, 13, 6.5, 0, 0, TAU); g.fill(); g.stroke();   // cuerpo
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-1, -2, 8, 2.5, 0, 0, TAU); g.fill();
  g.fillStyle = '#ffffff'; g.strokeStyle = '#94a3b8'; g.beginPath(); g.ellipse(11, 0, 6.2, 5.4, 0, 0, TAU); g.fill(); g.stroke();   // cabeza blanca
  g.fillStyle = '#facc15'; g.strokeStyle = '#a16207'; g.beginPath(); g.moveTo(15.5, -2.2); g.quadraticCurveTo(21, -1, 20, 1.8); g.lineTo(15.5, 2.2); g.closePath(); g.fill(); g.stroke();   // pico
  g.fillStyle = '#111'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(13, sd * 3, 1.1, 0, TAU); g.fill(); }
  g.restore(); g.globalAlpha = 1;
}
function pmEaglyState(z) {   // se llama una vez por fotograma (capa de suelo): detecta picados y calcula dónde se dibuja Eagly
  const t = game.t, el = z.t, left = z.life - z.t, st = z._pm || (z._pm = { px: z.x, py: z.y, a: -Math.PI / 2, tx: z.tx, ty: z.ty, dv: -9, hit: true, seen: -1 });
  if (st.seen === t) return st; st.seen = t;
  if (z.tx !== st.tx || z.ty !== st.ty) { st.tx = z.tx; st.ty = z.ty; if (enemies.some(e => !e.dead && d2(e.x, e.y, z.tx, z.ty) < 40 * 40)) { st.dv = t; st.hit = false; st.sx = z.x; st.sy = z.y; } }
  const dvT = t - st.dv; st.diving = dvT < 0.32; st.dvT = dvT;
  if (!st.hit && (dvT > 0.2 || d2(z.x, z.y, z.tx, z.ty) < 18 * 18)) {   // garras: arañazo, plumas, destello y a veces un chillido
    st.hit = true; const ha = Math.atan2(z.ty - st.sy, z.tx - st.sx);
    rfx({ k: 'pmclaw', x: z.tx, y: z.ty, life: 0.5, a: ha }); rkGlow(z.tx, z.ty, 44, 0.16, '255,255,255');
    rfx({ k: 'pmimp', x: z.tx, y: z.ty, life: 0.3, a: ha });
    const nf = OPT.fx === 'bajo' ? 3 : 7; for (let i = 0; i < nf; i++) rfx({ k: 'pmfeather', x: z.tx, y: z.ty, z: 10, vz: rand(20, 60), g: 60, vx: rand(-110, 110), vy: rand(-110, 110), drag: 0.15, life: rand(0.8, 1.3), rot: Math.random() * TAU, vr: rand(-6, 6), w: Math.random() < 0.4 });
    if (Math.random() < 0.3) rfx({ k: 'pmword', x: z.tx, y: z.ty - 30, life: 0.7, w: ['¡CRAAA!', '¡SKRIII!', '¡KIII!'][(Math.random() * 3) | 0] });
    game.shake = Math.max(game.shake, 2);
  }
  // posición: en reposo da vueltas sobre el jugador; en picado baja hasta el mob y vuelve a subir
  const intro = clamp(el / 0.6, 0, 1), outro = clamp((0.7 - left) / 0.7, 0, 1);
  let x = z.x, y = z.y, alt;
  const orb = clamp((dvT - 0.32) / 0.6, 0, 1);
  if (!st.diving) { x += Math.cos(t * 2.1) * 58 * orb; y += Math.sin(t * 2.1) * 38 * orb; alt = 16 + 40 * rkOut(orb); }
  else alt = 56 * (1 - rkOut(Math.min(1, dvT / 0.2))) + 4;
  if (el < 0.75) { const p = rkOut(el / 0.75); x = z.x - 300 * (1 - p) + (x - z.x) * p; y = z.y - 220 * (1 - p) + (y - z.y) * p; alt += (1 - p) * 130; }   // llega en picado desde fuera de la pantalla
  if (outro > 0) { x += Math.cos(st.a) * outro * outro * 380; y += Math.sin(st.a) * outro * outro * 380; alt += outro * 180; }   // y se va volando
  const vx = x - st.px, vy = y - st.py;
  if (vx * vx + vy * vy > 0.3) { let da = Math.atan2(vy, vx) - st.a; da = Math.atan2(Math.sin(da), Math.cos(da)); st.a += da * (st.diving ? 0.6 : 0.25); }
  st.px = x; st.py = y; st.x = x; st.y = y; st.alt = alt; st.al = Math.min(1, el / 0.1) * (1 - outro * outro);
  return st;
}
function pmEaglyShadow(z, cx, cy) {
  const g = ctx, st = pmEaglyState(z), sx = st.x - cx, sy = st.y - cy, k = 1 / (1 + st.alt / 120), flap = st.diving ? 0.2 : 1;
  g.save(); g.globalAlpha = 0.32 * st.al * (0.4 + 0.6 * k); g.translate(sx + st.alt * 0.25, sy + st.alt * 0.45); g.rotate(st.a); g.scale(1.1 + st.alt / 200, 1.1 + st.alt / 200); g.fillStyle = '#000';
  g.beginPath(); g.ellipse(-1, 0, 13, 5.5, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(5, 0); g.lineTo(-4, -(12 + 30 * flap)); g.lineTo(-12, -(8 + 26 * flap)); g.lineTo(-6, 0); g.lineTo(-12, 8 + 26 * flap); g.lineTo(-4, 12 + 30 * flap); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1;
}
function pmEaglyDraw(z, cx, cy) {
  const g = ctx, st = pmEaglyState(z), t = game.t, sx = st.x - cx, sy = st.y - cy - st.alt * 0.3, sc = 1.3 + st.alt / 170;
  if (st.diving) {   // estela del picado: tres líneas de aire y plumillas
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#fff'; g.lineCap = 'round'; const fd = 1 - st.dvT / 0.32;
    for (let k = -1; k <= 1; k++) { g.globalAlpha = 0.55 * fd * (k ? 0.6 : 1); g.lineWidth = k ? 1.5 : 2.5; const ox = -Math.sin(st.a) * k * 10, oy = Math.cos(st.a) * k * 10, L = 70 - Math.abs(k) * 20; g.beginPath(); g.moveTo(sx + ox - Math.cos(st.a) * 8, sy + oy - Math.sin(st.a) * 8); g.lineTo(sx + ox - Math.cos(st.a) * L, sy + oy - Math.sin(st.a) * L); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineCap = 'butt';
  }
  if (!st.diving) pmEagle(g, sx, sy, st.a, sc, 1, Math.sin(t * 13 - 0.9), st.al * 0.22);   // estela del aleteo
  pmEagle(g, sx, sy, st.a, sc, st.diving ? 0.18 : 1, st.diving ? 0 : Math.sin(t * 13), st.al);
}

// ---------------------------------------------------------------- capas
function drawPmGround(cx, cy) { for (const z of zones) if (z.type === 'eagly') pmEaglyShadow(z, cx, cy); }
function drawPmAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c && Q.c.id === 'peacemaker' && Q.lastShotT !== undefined) pmMuzzle(Q);
  for (const z of zones) if (z.type === 'eagly') pmEaglyDraw(z, cx, cy);
  for (const o of RFX) {
    if (o.k.charCodeAt(0) !== 112 || o.k.charCodeAt(1) !== 109) continue;   // solo las «pm…»
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'pmflash') {   // fogonazo de la pistola: estrella con 4 rayos
      const s = 1 - f * 0.5; g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f;
      g.drawImage(rkGlowSpr(PM_GOLD), -16 * s, -16 * s, 32 * s, 32 * s); g.fillStyle = '#fff7cc'; g.beginPath(); g.moveTo(0, -3); g.lineTo(22 * s, 0); g.lineTo(0, 3); g.lineTo(-4, 0); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(2, 0); g.lineTo(8 * s, -9 * s); g.lineTo(5, 0); g.lineTo(8 * s, 9 * s); g.closePath(); g.fill(); g.restore();
    } else if (o.k === 'pmsmoke') { const r = o.s * (0.6 + f); g.globalAlpha = 0.4 * (1 - f); g.drawImage(rkSmokeSpr(), x - r, y - r, r * 2, r * 2); }
    else if (o.k === 'pmcase') { g.save(); g.translate(x, y - o.z); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 4); g.fillStyle = '#eab308'; g.fillRect(-2.5, -1.2, 5, 2.4); g.fillStyle = '#fef08a'; g.fillRect(-2.5, -1.2, 5, 0.9); g.restore(); }
    else if (o.k === 'pmspark') { const s = o.s * (0.5 + f); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#fff7cc'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 3; i++) { const a = o.a + Math.PI + (i - 1) * 0.6; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.stroke(); }
    else if (o.k === 'pmbit') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = o.red ? (f < 0.4 ? '#fff' : `rgb(${PM_RED})`) : (f < 0.4 ? '#fff' : `rgb(${PM_GOLD})`); g.fillRect(x - 1.5, y - 1.5, 3, 3); }
    else if (o.k === 'pmglint') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 2; const s = 10 + 16 * rkOut(f); g.beginPath(); g.moveTo(x - 5 - s, y - 5); g.lineTo(x - 5 + s, y - 5); g.moveTo(x - 5, y - 5 - s); g.lineTo(x - 5, y - 5 + s); g.stroke(); }
    else if (o.k === 'pmwave') {   // arco de onda sónica: frente blanco, borde azul y aire deformado detrás
      if (o.t < o.d) continue; const p = rkOut((o.t - o.d) / (o.life - o.d)), r = 20 + (o.range - 20) * p, al = (1 - p) * 0.9, a0 = o.a - o.arc / 2, a1 = o.a + o.arc / 2;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al * 0.16; g.fillStyle = '#e0f2fe'; g.beginPath(); g.arc(x, y, r, a0, a1); g.arc(x, y, Math.max(4, r - 26 - 30 * (1 - p)), a1, a0, true); g.closePath(); g.fill();   // frente de presión
      g.globalAlpha = al * 0.35; g.strokeStyle = `rgb(${PM_BLUE})`; g.lineWidth = 16 * (1 - p) + 4; g.beginPath(); g.arc(x, y, r - 6, a0, a1); g.stroke();
      g.globalAlpha = al; g.strokeStyle = '#f8fafc'; g.lineWidth = 3.5 * (1 - p) + 1; g.beginPath(); for (let i = 0; i <= 14; i++) { const aa = a0 + (a1 - a0) * i / 14, rr = r + Math.sin(i * 1.9 + o.t * 40) * 3; i ? g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : g.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } g.stroke();
      g.globalAlpha = al * 0.5; g.strokeStyle = `rgb(${PM_CHROME})`; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r - 14, a0 + 0.1, a1 - 0.1); g.stroke();
    } else if (o.k === 'pmclaw') {   // tres arañazos de garra
      const p = Math.min(1, f * 5), al = 1 - Math.max(0, (f - 0.4) / 0.6); g.save(); g.translate(x, y); g.rotate(o.a + Math.PI / 2); g.globalAlpha = al; g.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { g.strokeStyle = '#7f1d1d'; g.lineWidth = 5; g.beginPath(); g.moveTo(i * 8 - 10, -16); g.lineTo(i * 8 - 10 + 20 * p, -16 + 32 * p); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
      g.restore();
    } else if (o.k === 'pmfeather') { g.save(); g.translate(x, y - o.z); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = o.w ? '#f8fafc' : '#5b3a1e'; g.beginPath(); g.ellipse(0, 0, 6, 2, 0, 0, TAU); g.fill(); g.strokeStyle = o.w ? '#94a3b8' : '#1c1008'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke(); g.restore(); }
    else if (o.k === 'pmimp') { const p = rkOut(f); g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, r = 10 + 22 * p; g.beginPath(); g.moveTo(Math.cos(a - 0.12) * 6, Math.sin(a - 0.12) * 6); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + 0.12) * 6, Math.sin(a + 0.12) * 6); g.fill(); } g.restore(); }
    else if (o.k === 'pmstar') { g.save(); g.translate(x, y); g.rotate(f * 6); const s = 6 * (1 - f * 0.5); g.globalAlpha = 1 - f * f; g.fillStyle = `rgb(${o.col})`; g.strokeStyle = 'rgba(15,23,42,.8)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.42 : s, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
    else if (o.k === 'pmword') { const s = rkBack(Math.min(1, f * 4)); g.save(); g.translate(x, y - f * 14); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4); g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1e3a8a'; g.strokeText(o.w, 0, 0); g.fillStyle = '#fff'; g.fillText(o.w, 0, 0); g.restore(); }
    g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = 1;
}
// al empezar la ulti: Eagly llega chillando entre estrellas rojas, blancas y azules
function pmEaglyCast(Q) {
  for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, v = rand(80, 240); rfx({ k: 'pmstar', x: Q.x, y: Q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.1, life: rand(0.6, 1), col: [PM_RED, '255,255,255', PM_BLUE][i % 3] }); }
  for (let i = 0; i < 10; i++) rfx({ k: 'pmfeather', x: Q.x + rand(-30, 30), y: Q.y + rand(-30, 30), z: 60, vz: rand(-10, 20), g: 40, vx: rand(-80, 80), vy: rand(-80, 80), drag: 0.2, life: rand(1, 1.6), rot: Math.random() * TAU, vr: rand(-5, 5), w: Math.random() < 0.4 });
}
