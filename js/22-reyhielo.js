'use strict';
// =============================================================== Rey Hielo: pasiva «Frío acumulado» y ulti «Tormenta de Rabia Helada»
// Todo está pensado para la cámara cenital: manchas, sombras, destellos y cristales que se leen bien desde arriba.

// ---------- pasiva: cargas de frío en los mobs
const FC_MAX = 8, FC_SLOW = 0.075, FC_WAIT = 1.5, FC_STEP = 0.5;   // máximo de cargas, freno por carga, espera antes de perderlas y ritmo al perderlas
function addFrost(e, n, O) {   // suma cargas; al llegar al máximo, cubo de hielo
  if (!e || e.dead || e.frozen > 0) return;
  O = O || P;
  e.fcold = Math.min(FC_MAX, (e.fcold || 0) + n * (O.chillMult || 1) * (e.type === 'jefe' ? 0.5 : 1)); e.fcoldT = 0;
  if (e.fcold >= FC_MAX - 0.001) { e.fcold = 0; freezeEnemy(e, e.type === 'jefe' ? 1.2 : 2.5, O); }
}
function freezeEnemy(e, T, O) {   // mete al mob en el cubo de hielo
  if (!e || e.dead) return;
  e.fcold = 0; e.frozen = Math.max(e.frozen || 0, T); e.frozenMax = e.frozen; stun(e, T);
  addText(e.x, e.y - e.r - 16, '¡Congelado!', '#a5f3fc', 13, true);
  for (let k = 0; k < 6 && particles.length < 500; k++) { const a = Math.random() * TAU; particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, t: 0, life: 0.4, color: '#e0f2fe', size: 3 }); }
  if (O && O.freezeHeal) asP(O, () => heal(O.maxHp * 0.02));
}
function iceShatter(e) {   // el cubo se rompe en trozos y el mob queda libre, sin cargas
  e.fcold = 0; e.frozenMax = 0;
  if (OPT.fx !== 'bajo') for (let k = 0; k < 12 && particles.length < 520; k++) { const a = k * TAU / 12 + Math.random() * 0.4, s = rand(90, 220); particles.push({ x: e.x + Math.cos(a) * e.r * 0.6, y: e.y + Math.sin(a) * e.r * 0.6, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(0.35, 0.6), color: k % 3 ? '#bae6fd' : '#f0f9ff', size: rand(2.5, 4.5), shard: true }); }
  rings.push({ x: e.x, y: e.y, r: e.r, max: e.r + 22, t: 0, life: 0.25, color: '#e0f2fe' });
}
function fcoldTick(e, dt) {   // si deja de recibir golpes, pierde cargas poco a poco; de vez en cuando suelta un copito
  e.fcoldT = (e.fcoldT || 0) + dt;
  if (e.fcoldT > FC_WAIT) { e.fcold = Math.max(0, e.fcold - dt / FC_STEP); }
  if (OPT.fx !== 'bajo' && particles.length < 380 && Math.random() < dt * e.fcold * 0.35) particles.push({ x: e.x + rand(-e.r, e.r), y: e.y - e.r * 0.5, vx: rand(-12, 12), vy: rand(18, 40), t: 0, life: 0.9, color: '#f8fafc', size: 2.2 });
}
function fcoldSpeed(e) { return e.fcold > 0 ? 1 - Math.min(FC_MAX, e.fcold) * FC_SLOW : 1; }
// cómo se ve un mob con cargas: azul, corona de escarcha y puntitos encima
function drawFcold(e, x, y, r) {
  const n = Math.ceil(e.fcold - 0.001); if (n <= 0 || e.frozen > 0) return;
  const k = Math.min(1, e.fcold / FC_MAX);
  ctx.save();
  ctx.globalAlpha = 0.18 + 0.47 * k; ctx.fillStyle = '#60a5fa'; circle(x, y, r + 1); ctx.fill();   // se pone azul
  ctx.globalAlpha = 0.5 + 0.4 * k; ctx.fillStyle = '#f0f9ff';   // escarcha: picos blancos que crecen por el borde
  const sp = Math.round(4 + 8 * k);
  for (let i = 0; i < sp; i++) { const a = i * TAU / sp + (e.seed || 0), L = (3 + 4 * k) * (0.7 + 0.3 * Math.sin(i * 2.7)); ctx.beginPath(); ctx.moveTo(x + Math.cos(a - 0.18) * r, y + Math.sin(a - 0.18) * r); ctx.lineTo(x + Math.cos(a) * (r + L), y + Math.sin(a) * (r + L)); ctx.lineTo(x + Math.cos(a + 0.18) * r, y + Math.sin(a + 0.18) * r); ctx.fill(); }
  ctx.globalAlpha = 0.35 * k; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2; circle(x, y, r * 0.6); ctx.stroke();
  // indicador: 8 puntitos en arco encima del mob
  ctx.globalAlpha = 1; const top = y - r - 9;
  for (let i = 0; i < FC_MAX; i++) { const px = x + (i - (FC_MAX - 1) / 2) * 5.2; ctx.fillStyle = i < n ? '#38bdf8' : 'rgba(15,23,42,.65)'; circle(px, top, 2.2); ctx.fill(); if (i < n) { ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 0.8; ctx.stroke(); } }
  ctx.restore();
}
// el cubo de hielo (pasiva, ulti, prisión de hielo y cualquier congelación)
function drawIceCube(x, y, r, e) {
  const s = r + 7, left = e.frozenMax ? e.frozen : 1, crack = left < 0.45 ? 1 - left / 0.45 : 0, jx = crack ? Math.sin(game.t * 60) * crack * 1.5 : 0;
  ctx.save(); ctx.translate(x + jx, y);
  ctx.fillStyle = 'rgba(8,47,73,.35)'; ctx.beginPath(); ctx.ellipse(4, s * 0.85, s * 1.05, s * 0.35, 0, 0, TAU); ctx.fill();   // sombra del bloque
  const g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, 'rgba(240,249,255,.75)'); g.addColorStop(0.45, 'rgba(125,211,252,.5)'); g.addColorStop(1, 'rgba(14,116,144,.6)');
  ctx.fillStyle = g; rrect(-s, -s, s * 2, s * 2, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(-s + 3, -s + 3); ctx.lineTo(s - 3, -s + 3); ctx.lineTo(s - 9, -s + 9); ctx.lineTo(-s + 9, -s + 9); ctx.closePath(); ctx.fill();   // cara de arriba con brillo
  ctx.fillStyle = 'rgba(12,74,110,.25)'; ctx.beginPath(); ctx.moveTo(s - 3, -s + 3); ctx.lineTo(s - 3, s - 3); ctx.lineTo(s - 9, s - 9); ctx.lineTo(s - 9, -s + 9); ctx.closePath(); ctx.fill();   // lado en sombra
  ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2; rrect(-s, -s, s * 2, s * 2, 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s + 5, -s * 0.2); ctx.lineTo(-s * 0.2, -s + 5); ctx.stroke();
  if (crack) {   // se agrieta justo antes de romperse
    ctx.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * crack})`; ctx.lineWidth = 1.4; ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s); ctx.lineTo(s * 0.1, -s * 0.3); ctx.lineTo(-s * 0.2, s * 0.2); ctx.lineTo(s * 0.15, s);
    ctx.moveTo(s * 0.1, -s * 0.3); ctx.lineTo(s, -s * 0.1); ctx.moveTo(-s * 0.2, s * 0.2); ctx.lineTo(-s, s * 0.35); ctx.stroke();
  }
  ctx.restore();
}

// ---------- ulti: Tormenta de Rabia Helada
const RS = { R: 290, rage: 0.75, rise: 1.25, bolt0: 1.45, gap: 0.27, hailDur: 2.2, nHail: 110, endDur: 1.3 };
function rsTimes(z) {   // tiempos de cada fase según cuántos rayos haya (la mejora «Tormenta larga» añade rayos)
  const b1 = RS.bolt0 + z.nb * RS.gap, h0 = b1 + 0.25, h1 = h0 + RS.hailDur;
  return { b1, h0, h1, end: h1 + 0.3, life: h1 + 0.3 + RS.endDur };
}
function srnd(seed, i) { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }   // aleatorio repetible (igual en todos los ordenadores)
function rsPoint(z, i, salt) { const a = srnd(z.seed + salt, i) * TAU, d = Math.sqrt(srnd(z.seed + salt + 7, i)) * z.r * 0.95; return { x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d }; }
function rsHail(z, i, T) {   // granizo i: cuándo empieza a caer, cuándo toca el suelo y dónde
  const t0 = T.h0 + (i / RS.nHail) * (RS.hailDur - 0.5) + srnd(z.seed + 3, i) * 0.12, dur = 0.42 + srnd(z.seed + 5, i) * 0.18;
  return { t0, t1: t0 + dur, p: rsPoint(z, i, 11) };
}
function castIceRage() {   // lo llama la ulti
  const nb = 14 + Math.round((P.stormLong || 0) * 1.4);
  const z = { type: 'ragestorm', x: P.x, y: P.y, r: RS.R, t: 0, life: 0, nb, fired: 0, hailDone: 0, seed: Math.floor(Math.random() * 9999) + 1, cr: [] };
  z.life = rsTimes(z).life; zones.push(z);
  P.iceRageT = 0; P.iceRageL = z.life;
  addText(P.x, P.y - 58, '¡¿Y MI INVITACIÓN?!', '#fca5a5', 18, true, 1.4);
  game.shake = Math.max(game.shake, 6); sfx('ult', 'reyhielo');
}
function iceRageTick(dt) {   // el enfado, la subida y la bajada del personaje
  if (P.iceRageT === undefined || P.iceRageT < 0) return;
  P.iceRageT += dt; if (P.iceRageT >= (P.iceRageL || 8)) P.iceRageT = -1;
}
function iceRageLook(Q) {   // tamaño, elevación, temblor y brillo de la ficha
  const t = Q.iceRageT, L = Q.iceRageL || 8; if (t === undefined || t < 0) return null;
  const up = clamp((t - RS.rage) / (RS.rise - RS.rage), 0, 1) * clamp((L - 0.2 - t) / 0.9, 0, 1), sm = up * up * (3 - 2 * up);
  const angry = t < RS.rage + 0.2 ? 1 - Math.max(0, t - RS.rage) / 0.2 : 0;
  return { scale: 1 + 0.38 * sm, lift: sm * 26, shadow: sm, shake: angry > 0 ? Math.sin(t * 70) * 3 * angry : 0, angry };
}
function drawIceKingRageUnder(Q, x, y, L) {   // sombra separada en el suelo y brillo de enfado (antes de la ficha)
  if (L.shadow > 0) { ctx.save(); ctx.globalAlpha = 0.35 * L.shadow; ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.ellipse(x + 10 * L.shadow, y + 12, Q.c.r * (1.1 - 0.15 * L.shadow), Q.c.r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (L.angry > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pul = 0.6 + 0.4 * Math.sin(game.t * 22), g = ctx.createRadialGradient(x, y, 4, x, y, 58); g.addColorStop(0, `rgba(244,63,94,${0.9 * L.angry * pul})`); g.addColorStop(0.55, `rgba(168,85,247,${0.6 * L.angry * pul})`); g.addColorStop(1, 'rgba(168,85,247,0)'); ctx.fillStyle = g; circle(x, y, 58); ctx.fill(); ctx.restore(); }
}
function drawIceKingRageOver(Q, x, y, L) {   // la ficha se pone roja un momento y sale el símbolo de enfado
  if (L.angry <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.45 * L.angry * (0.6 + 0.4 * Math.sin(game.t * 22)); ctx.fillStyle = '#ef4444'; circle(x + L.shake, y, Q.c.r * L.scale * 1.15); ctx.fill(); ctx.restore();
  const s = 1 + 0.15 * Math.sin(game.t * 18); ctx.save(); ctx.translate(x + 16, y - Q.c.r * L.scale - 20); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, L.angry * 1.5);
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.moveTo(sx * 3, sy * 9); ctx.quadraticCurveTo(sx * 3, sy * 3, sx * 9, sy * 3); ctx.stroke(); }   // la venita 💢
  ctx.restore();
}
function rageStormUpdate(z, dt) {   // lógica (solo en quien manda la partida)
  const O = z.o || P, T = rsTimes(z);
  // rayos: uno detrás de otro, sobre mobs de la zona (o al azar si no hay)
  while (z.fired < z.nb && z.t >= RS.bolt0 + z.fired * RS.gap) {
    const inside = enemies.filter(e => !e.dead && !(e.frozen > 0) && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2);
    const e = inside.length ? inside[Math.floor(Math.random() * inside.length)] : null, p = e ? { x: e.x, y: e.y } : rsPoint(z, z.fired, 21);
    z.cr.push({ x: p.x, y: p.y, t0: z.t, k: z.fired }); z.fired++;
    asP(O, () => {
      for (const o of enemies) if (!o.dead && d2(o.x, o.y, p.x, p.y) < (o.r + 34) ** 2) { damageEnemy(o, 55 * O.wDmg); if (!o.dead) { if (o === e || d2(o.x, o.y, p.x, p.y) < (o.r + 14) ** 2) freezeEnemy(o, o.type === 'jefe' ? 1.2 : 3, O); else addFrost(o, 3, O); } }
    });
    game.shake = Math.max(game.shake, 5); sfx('frost');
  }
  // granizo: cada trozo que toca el suelo daña un poco y suma una carga
  while (z.hailDone < RS.nHail) {
    const h = rsHail(z, z.hailDone, T); if (z.t < h.t1) break; z.hailDone++;
    asP(O, () => { for (const o of enemies) if (!o.dead && d2(o.x, o.y, h.p.x, h.p.y) < (o.r + 12) ** 2) { damageEnemy(o, 5 * O.wDmg); addFrost(o, 1, O); } });
  }
}
// suelo: tinte frío, escarcha, cristales de los rayos y sombras del granizo (por debajo de los personajes)
function drawRageGround(z, x, y) {
  const T = rsTimes(z), t = z.t, cx = z.x - x, cy = z.y - y;   // cx, cy: desplazamiento mundo → pantalla
  const ain = clamp((t - RS.rage) / 0.55, 0, 1), aout = clamp((z.life - t) / RS.endDur, 0, 1), a = ain * aout;
  ctx.save();
  if (a > 0) {
    const g = ctx.createRadialGradient(x, y, z.r * 0.1, x, y, z.r); g.addColorStop(0, `rgba(8,20,48,${0.5 * a})`); g.addColorStop(0.8, `rgba(23,56,110,${0.42 * a})`); g.addColorStop(1, 'rgba(23,56,110,0)'); ctx.fillStyle = g; circle(x, y, z.r); ctx.fill();
    ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -t * 20; circle(x, y, z.r * 0.97); ctx.stroke(); ctx.setLineDash([]);
  }
  // escarcha que va cubriendo el suelo mientras cae el granizo
  const fr = clamp((t - T.h0) / RS.hailDur, 0, 1) * aout;
  if (fr > 0) for (let i = 0; i < 26; i++) { const p = rsPoint(z, i, 31), s = 14 + srnd(z.seed + 9, i) * 22; ctx.globalAlpha = 0.32 * fr; ctx.fillStyle = '#f0f9ff'; for (let j = 0; j < 3; j++) { circle(p.x - cx + Math.cos(i + j * 2.1) * s * 0.5, p.y - cy + Math.sin(i * 1.3 + j * 2.1) * s * 0.4, s * (0.55 + 0.15 * j)); ctx.fill(); } }
  // cristales de hielo de los rayos: clavados un momento y luego se rompen en trocitos
  const crs = z.cr && z.cr.length ? z.cr : rsGuestCrystals(z);
  for (const c of crs) {
    const age = t - c.t0; if (age < 0 || age > 1.45) continue;
    const px = c.x - cx, py = c.y - cy, grow = Math.min(1, age / 0.08);
    if (age < 1.1) {
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(8,47,73,.35)'; ctx.beginPath(); ctx.ellipse(px + 3, py + 4, 18 * grow, 7 * grow, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); const n = 7;
      for (let i = 0; i < n * 2; i++) { const an = i * Math.PI / n + c.k, L = (i % 2 ? 5 : 12 + srnd(z.seed, c.k * 13 + i) * 14) * grow; ctx.lineTo(px + Math.cos(an) * L, py + Math.sin(an) * L); }
      ctx.closePath(); const g = ctx.createRadialGradient(px, py, 1, px, py, 24); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#bae6fd'); g.addColorStop(1, '#38bdf8'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 1.5; ctx.stroke();
    } else {   // se rompe
      const f = (age - 1.1) / 0.35; ctx.globalAlpha = 1 - f; ctx.fillStyle = '#e0f2fe';
      for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + c.k, d = 6 + f * 30; ctx.save(); ctx.translate(px + Math.cos(an) * d, py + Math.sin(an) * d); ctx.rotate(an + f * 4); ctx.fillRect(-3, -1.5, 6, 3); ctx.restore(); }
    }
  }
  // sombras del granizo: pequeñas al principio, más pequeñas y oscuras justo antes de tocar el suelo; y el chasquido al romperse
  if (t > T.h0 - 0.1 && t < T.h1 + 0.8) for (let i = 0; i < RS.nHail; i++) {
    const h = rsHail(z, i, T); if (t < h.t0 || t > h.t1 + 0.22) continue;
    const px = h.p.x - cx, py = h.p.y - cy;
    if (t < h.t1) { const p = (t - h.t0) / (h.t1 - h.t0); ctx.globalAlpha = 0.15 + 0.45 * p; ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.ellipse(px, py, 7 - 4 * p, 3.5 - 2 * p, 0, 0, TAU); ctx.fill(); }
    else { const f = (t - h.t1) / 0.22; ctx.globalAlpha = 1 - f; ctx.fillStyle = '#f0f9ff'; for (let j = 0; j < 4; j++) { const an = j * TAU / 4 + i; circle(px + Math.cos(an) * (2 + f * 9), py + Math.sin(an) * (2 + f * 9), 1.6); ctx.fill(); } }
  }
  ctx.restore();
}
function rsGuestCrystals(z) {   // en los invitados: los rayos caen en puntos repetibles de la zona
  const out = []; for (let k = 0; k < z.nb; k++) { const t0 = RS.bolt0 + k * RS.gap; if (z.t >= t0) { const p = rsPoint(z, k, 21); out.push({ x: p.x, y: p.y, t0, k }); } } return out;
}
// cielo: la nube, los rayos, el granizo cayendo y los copos del final (por encima de los personajes)
function drawRageSky(z, cxw, cyw) {
  const T = rsTimes(z), t = z.t, x = z.x - cxw, y = z.y - cyw;
  const ain = clamp((t - RS.rage) / 0.5, 0, 1), dis = clamp((t - T.end) / RS.endDur, 0, 1), a = ain * (1 - dis);
  ctx.save();
  if (a > 0) {   // nube vista desde arriba: muchas bolas grises azuladas semitransparentes que se mueven despacio
    for (let i = 0; i < 16; i++) {
      const p = rsPoint(z, i, 41), dx = Math.sin(t * 0.6 + i) * 8, rr = (46 + srnd(z.seed + 2, i) * 46) * (0.6 + 0.4 * ain) * (1 - dis * 0.5), px = p.x - cxw + dx, py = p.y - cyw + Math.cos(t * 0.5 + i) * 6;
      const g = ctx.createRadialGradient(px - rr * 0.25, py - rr * 0.3, rr * 0.1, px, py, rr); g.addColorStop(0, `rgba(203,213,225,${0.42 * a})`); g.addColorStop(0.55, `rgba(100,116,139,${0.36 * a})`); g.addColorStop(1, 'rgba(51,65,85,0)'); ctx.fillStyle = g; circle(px, py, rr); ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';   // destellos cian dentro de la nube
    for (let i = 0; i < 5; i++) { const fl = Math.max(0, Math.sin(t * (5 + i) + i * 3)); if (fl < 0.7) continue; const p = rsPoint(z, i + 20, 51), g = ctx.createRadialGradient(p.x - cxw, p.y - cyw, 2, p.x - cxw, p.y - cyw, 40); g.addColorStop(0, `rgba(165,243,252,${(fl - 0.7) * 2 * a})`); g.addColorStop(1, 'rgba(34,211,238,0)'); ctx.fillStyle = g; circle(p.x - cxw, p.y - cyw, 40); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
  }
  // rayos: zigzag corto desde la nube hasta el suelo y un destello blanco y azul
  const crs = z.cr && z.cr.length ? z.cr : rsGuestCrystals(z);
  for (const c of crs) {
    const age = t - c.t0; if (age < 0 || age > 0.24) continue;
    const f = 1 - age / 0.24, px = c.x - cxw, py = c.y - cyw, sx = px + 26, sy = py - 120;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(px, py, 2, px, py, 70); g.addColorStop(0, `rgba(255,255,255,${0.9 * f})`); g.addColorStop(0.35, `rgba(125,211,252,${0.55 * f})`); g.addColorStop(1, 'rgba(56,189,248,0)'); ctx.fillStyle = g; circle(px, py, 70); ctx.fill();
    for (const [w, col] of [[10, `rgba(125,211,252,${0.5 * f})`], [3.5, `rgba(255,255,255,${f})`]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); for (let i = 1; i < 5; i++) ctx.lineTo(sx + (px - sx) * i / 5 + (srnd(z.seed, c.k * 7 + i) - 0.5) * 22, sy + (py - sy) * i / 5); ctx.lineTo(px, py); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over';
  }
  // granizo cayendo: trocitos que bajan desde la nube hacia su sombra
  if (t > T.h0 - 0.1 && t < T.h1 + 0.6) { ctx.fillStyle = '#f0f9ff'; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1;
    for (let i = 0; i < RS.nHail; i++) { const h = rsHail(z, i, T); if (t < h.t0 || t >= h.t1) continue; const p = (t - h.t0) / (h.t1 - h.t0), hx = h.p.x - cxw + (1 - p) * 22, hy = h.p.y - cyw - (1 - p) * 95, s = 4.2;
      ctx.beginPath(); ctx.moveTo(hx, hy - s); ctx.lineTo(hx + s * 0.8, hy); ctx.lineTo(hx, hy + s); ctx.lineTo(hx - s * 0.8, hy); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  // final: la nube se deshace en copos de nieve
  if (dis > 0) { ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 70; i++) { const p = rsPoint(z, i, 61), d = dis * (40 + srnd(z.seed, i) * 50); ctx.globalAlpha = Math.min(1, dis * 4) * (1 - dis); circle(p.x - cxw + Math.sin(t * 3 + i) * 10, p.y - cyw + d, 1.6 + srnd(z.seed + 1, i) * 1.4); ctx.fill(); } }
  ctx.restore();
}
