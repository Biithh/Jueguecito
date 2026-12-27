'use strict';
// =============================================================== MrBeast — personaje nuevo, id `mrbeast`
// El youtuber de los retos y los regalos enormes.
//  · Ficha: pelo castaño corto peinado hacia delante, barba corta, sonrisa grande y sudadera azul con la capucha
//    a la espalda (cordones rosas); un fajo de billetes en la mano.
//  · Disparo: lanza fajos de billetes que giran; al chocar revientan en billetes sueltos y un «$».
//  · Habilidad «Último en salir del círculo»: pinta un círculo rojo en el suelo donde apuntas; los enemigos de dentro van
//    lentos y pierden vida, hay una cuenta atrás y al llegar a 0 el círculo estalla en confeti.
//  · C «Feastables» (evolución): reparte tabletas de chocolate que te curan a ti y a los compañeros cercanos.
//  · Ulti «Regalo de un millón»: cae un cheque gigante de 1 000 000 $ y llueve dinero sobre los enemigos cercanos;
//    al final, explosión de confeti.
// Campos sincronizados: mbCirc/mbCX/mbCY (círculo), mbUlt/mbUX/mbUY (ulti). Prefijo `mb`.
const MB_B = '37,99,235', MB_P = '236,72,153', MB_GR = '34,197,94', MB_ULT = 4, MB_UR = 320, MB_CT = 4, MB_CR = 165;
const MB_CONF = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7', '#facc15'];
function mbHash(n) { const s = Math.sin(n * 91.345) * 47453.5453; return s - Math.floor(s); }

// ---------------------------------------------------------------- billete pre-dibujado
let MB_BILL = null;
function mbBillSpr() {
  if (MB_BILL) return MB_BILL;
  const c = document.createElement('canvas'); c.width = 48; c.height = 24; const g = c.getContext('2d');
  g.fillStyle = '#15803d'; g.fillRect(1, 1, 46, 22); g.strokeStyle = '#052e16'; g.lineWidth = 2; g.strokeRect(1, 1, 46, 22);
  g.fillStyle = '#86efac'; g.fillRect(4, 4, 40, 16); g.fillStyle = '#16a34a'; g.fillRect(6, 6, 36, 12);
  g.fillStyle = '#bbf7d0'; g.beginPath(); g.ellipse(24, 12, 7, 6, 0, 0, TAU); g.fill();
  g.fillStyle = '#14532d'; g.font = 'bold 11px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 24, 12.5);
  for (const x of [9, 39]) { g.fillStyle = '#bbf7d0'; g.beginPath(); g.arc(x, 12, 2.5, 0, TAU); g.fill(); }
  MB_BILL = c; return c;
}
function mbBill(g, x, y, s, rot, flip) {
  const im = artGet('fx-billete'); if (im) { const i = flip == null ? 0 : Math.round(Math.acos(clamp(flip, -1, 1)) / TAU * 8) + (Math.abs(Math.floor(rot * 3)) % 2 && Math.abs(flip) < 0.7 ? 4 : 0), w = im.naturalWidth / 4, h = im.naturalHeight / 2; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * 1.12, s * 1.12); g.drawImage(im, (i % 4) * w, ((i >> 2) % 2) * h, w, h, -26.8, -15.5, 53.7, 31); g.restore(); return; }   // papel combado que da la vuelta (arte/enseres.py billete)
  const c = mbBillSpr(); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s * (flip == null ? 1 : flip)); g.drawImage(c, -24, -12); g.restore(); }

// ---------------------------------------------------------------- ficha
HEROES.mrbeast = { head: SKIN.claro, suit: '#2563eb', line: '#172554', fist: SKIN.claro,
  back(g) {   // capucha caída a la espalda con los cordones rosas
    const r = g.r;
    hell(-r * 0.95, 0, r * 0.62, r * 0.85, 0, '#1d4ed8', '#172554', 1.5);
    hell(-r * 0.85, 0, r * 0.38, r * 0.55, 0, '#1e3a8a');
    for (const s of [-1, 1]) { ctx.strokeStyle = `rgb(${MB_P})`; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.2, s * r * 0.55); ctx.quadraticCurveTo(r * 0.5, s * r * 0.75, r * 0.35 + Math.sin(g.t * 3 + s) * 1.5, s * r * 1.05); ctx.stroke(); ctx.lineCap = 'butt'; }
  },
  weapon(g) {   // fajo de billetes en la derecha
    const r = g.r, b = g.rc * 5;
    ctx.save(); ctx.translate(14 - b, r * 0.62);
    for (let k = -2; k <= 2; k++) mbBill(ctx, 3, 0, 0.32, k * 0.18 + Math.sin(g.t * 2) * 0.03);
    ctx.restore();
    hhand(12 - b, r * 0.62, SKIN.claro, '#c08457', 4.5); hhand(7, -r * 0.66, SKIN.claro, '#c08457', 4.5);
    for (const s of [-1, 1]) hrect(2, s * r * 0.66 - 3.5, 5, 7, '#1d4ed8', '#172554', 1);   // puños de la sudadera
  },
  top(g) {   // pelo castaño corto hacia delante
    const r = g.r;
    hair(r, '#7a4a2a', 1.05);
    ctx.save(); ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.98, 1.05, TAU - 1.05); ctx.closePath(); ctx.clip();
    ctx.fillStyle = 'rgba(214,160,110,.35)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.5, r * 0.2, -0.35, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,18,.45)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
    for (const k of [-0.3, 0.25]) { ctx.beginPath(); ctx.moveTo(-r * 0.7, k * r * 1.2); ctx.quadraticCurveTo(-r * 0.1, k * r, r * 0.35, k * r * 0.7); ctx.stroke(); }
    ctx.restore();
    for (let k = -2; k <= 2; k++) hpoly([[r * 0.42, k * r * 0.16 - 2.5], [r * 0.62, k * r * 0.17], [r * 0.42, k * r * 0.16 + 2.5]], '#6b4226');   // flequillo
  },
  face(g) {   // barba corta, ojos y sonrisa grande
    const r = g.r;
    ctx.strokeStyle = '#5b3a22'; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.arc(-r * 0.05, 0, r * 0.86, -0.95, 0.95); ctx.stroke();
    heyes(r, g.o, '#3b2414', 2, 0.55, 0.3);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(r * 0.62, 0, r * 0.22, -1.3, 1.3); ctx.closePath(); ctx.fill(); ctx.stroke();
  } };

// ---------------------------------------------------------------- disparo: fajos de billetes
AIB.mbcash = {
  draw(b, x, y) {
    const g = ctx, t = game.t * 14 + (b.sd || 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(MB_GR), x - 14, y - 14, 28, 28); g.restore();
    for (let k = 0; k < 3; k++) mbBill(g, x - b.vx * 0.006 * k, y - b.vy * 0.006 * k, 0.5 - k * 0.06, t + k * 0.5, Math.cos(t * 0.7 + k));
  },
  hit(b, e) {
    for (let i = 0; i < 4; i++) rfx({ k: 'mbbill', x: e.x, y: e.y, vx: rand(-160, 160), vy: rand(-200, 40), life: rand(0.6, 0.9), rot: rand(0, TAU), sp: rand(-8, 8) });
    rfx({ k: 'mbdollar', x: e.x + rand(-6, 6), y: e.y - 16, life: 0.55 });
    rkSparks(e.x, e.y, 4, 200, '250,204,21');
  },
};
function mbShoot() {
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (P.c.fireRate * P.rateMult);
  const a = P.angle + rand(-0.03, 0.03);
  bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, 820, P.c.dmg * P.wDmg, { life: 0.75, r: 7, color: '#22c55e', knock: 7, style: 'mbcash', sd: Math.random() * 9, hitsLeft: P.mbLeg ? 2 : 1 });
  P.recoil = 1; sfx('coin'); stats.shots++;
  return true;
}

// ---------------------------------------------------------------- Último en salir del círculo (clic derecho)
function mbAro() {   // círculo pintado a brocha: pelos marcados, zonas donde se acababa la pintura, goterones y salpicaduras
  return rkSpr('mbaro', 520, (g, N) => {
    const c = N / 2, R = c / 1.2; g.fillStyle = 'rgba(239,68,68,.13)'; g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill(); g.lineCap = 'round';
    for (let h = 0; h < 26; h++) { const f = h / 25 * 2 - 1, r0 = R + f * 10; g.strokeStyle = ['#ef4444', '#dc2626', '#f05252', '#c81e1e'][h % 4]; g.lineWidth = 1.5; let on = false; g.beginPath(); for (let i = 0; i <= 150; i++) { const a = -Math.PI / 2 + i / 150 * (TAU + 0.12), r = r0 + Math.sin(a * 3 + h * 0.2) * 1.6 + Math.sin(a * 11 + h) * 0.7, seco = srnd(h * 3 + (i >> 3), 421) < 0.05 + Math.abs(f) ** 3 * 0.45 + (i > 118 ? (i - 118) / 60 : 0); if (seco) { on = false; continue; } on ? g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r) : g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); on = true; } g.stroke(); }
    g.fillStyle = '#dc2626'; for (let i = 0; i < 46; i++) { const a = srnd(i, 422) * TAU, d = R + (srnd(i, 423) - 0.5) * 62, s = 0.8 + srnd(i, 424) ** 3 * 5; g.beginPath(); g.ellipse(c + Math.cos(a) * d, c + Math.sin(a) * d, s * 1.3, s, a, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,190,190,.5)'; g.lineWidth = 1; for (let i = 0; i < 22; i++) { const a = srnd(i, 425) * TAU, r = R - 7 + srnd(i, 426) * 12; g.beginPath(); g.arc(c, c, r, a, a + 0.1 + srnd(i, 427) * 0.25); g.stroke(); }
  });
}
function mbCircle() {
  const a = P.angle, d = Math.max(60, Math.min(280, P.aimX != null ? Math.hypot(P.aimX - P.x, P.aimY - P.y) : 200));
  let tx = P.x + Math.cos(a) * d, ty = P.y + Math.sin(a) * d;
  const e = nearestEnemy(tx, ty, 160); if (e) { tx = e.x; ty = e.y; }
  P.mbCirc = MB_CT; P.mbCX = clamp(tx, 40, WORLD.w - 40); P.mbCY = clamp(ty, 40, WORLD.h - 40); P.mbTick = 0;
  rkRing(P.mbCX, P.mbCY, 10, MB_CR, 0.35, 5, '239,68,68', 3); kjDust(P.mbCX, P.mbCY, 14, 0.5);
  rfx({ k: 'mbword', x: P.mbCX, y: P.mbCY - MB_CR + 42, w: '¡Último en salir del círculo!', life: 1.4 });
  sfx('whistle');
}
function mbCircleEnd() {   // el último que quede dentro... se lleva el confeti
  const x = P.mbCX, y = P.mbCY, R = MB_CR * (P.mbEvoAb ? 1.2 : 1);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) { const d = Math.hypot(e.x - x, e.y - y) || 1; onHit(e, 55 * P.wDmg * (P.mbEvoAb ? 1.3 : 1), (e.x - x) / d, (e.y - y) / d, 70); }
  mbConfetti(x, y, 46, 420); rkRing(x, y, 20, R * 1.1, 0.4, 6, '239,68,68', 4); rkGlow(x, y, R, 0.25, '250,204,21');
  rfx({ k: 'mbword', x, y: y - 30, w: '¡FIN DEL RETO!', life: 1.1, big: 1 });
  game.shake = Math.max(game.shake, 8); sfx('boom'); sfx('coin');
}
function mbConfetti(x, y, n, sp) {
  if (OPT.fx === 'bajo') n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * rand(0.3, 1); rfx({ k: 'mbconf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rand(0.8, 1.4), c: MB_CONF[i % MB_CONF.length], rot: rand(0, TAU), sp: rand(-12, 12), w: rand(3, 6) }); }
}

// ---------------------------------------------------------------- Feastables (C)
function mbFeast() {
  const heal30 = 30 * (P.mbLeg ? 1.3 : 1);
  for (const Q of players) {
    if (Q.dead || d2(Q.x, Q.y, P.x, P.y) > 240 * 240) continue;
    withPlayer(Q, () => heal(heal30));
    if (Q !== P) rfx({ k: 'mbbar', x: P.x, y: P.y, x1: Q.x, y1: Q.y, life: 0.45, rot: rand(0, TAU) });
  }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rfx({ k: 'mbbar', x: P.x, y: P.y, x1: P.x + Math.cos(a) * 70, y1: P.y + Math.sin(a) * 70, life: 0.6, rot: a, pop: 1 }); rkSparks(P.x + Math.cos(a) * 70, P.y + Math.sin(a) * 70, 2, 120, '134,239,172'); }
  rkRing(P.x, P.y, 8, 240, 0.45, 4, '180,83,9', 3); rkGlow(P.x, P.y, 90, 0.2, '251,191,36');
  sfx('bite'); sfx('pickup');
}

// ---------------------------------------------------------------- Regalo de un millón (ulti)
function mbUlt() {
  P.mbUlt = MB_ULT; P.mbUX = P.x; P.mbUY = P.y; P.mbTick = 0;
  cutin('¡REGALAMOS UN MILLÓN!', 'Regalo de un millón');
  rkRing(P.x, P.y, 10, MB_UR, 0.6, 6, '250,204,21', 5); rkGlow(P.x, P.y, 180, 0.3, '250,204,21');
  game.shake = Math.max(game.shake, 7); sfx('coin'); sfx('ult');
}
function mbUltEnd() {
  const x = P.mbUX, y = P.mbUY, R = MB_UR * (P.mbEvoUlt ? 1.2 : 1);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < R * R) { const d = Math.hypot(e.x - x, e.y - y) || 1; onHit(e, 80 * P.wDmg, (e.x - x) / d, (e.y - y) / d, 110); }
  mbConfetti(x, y, 80, 620); rkRing(x, y, 30, R, 0.6, 8, '250,204,21', 5); rkGlow(x, y, R * 0.8, 0.35, '250,204,21');
  for (let i = 0; i < 14; i++) rfx({ k: 'mbbill', x: x + rand(-40, 40), y: y + rand(-40, 40), vx: rand(-420, 420), vy: rand(-420, 300), life: rand(0.8, 1.3), rot: rand(0, TAU), sp: rand(-10, 10) });
  game.shake = Math.max(game.shake, 14); game.flash = Math.max(game.flash || 0, 0.15); sfx('boom'); sfx('coin');
}

function mbTick(dt) {
  if (P.mbCirc > 0) {
    P.mbCirc = Math.max(0, P.mbCirc - dt); const R = MB_CR * (P.mbEvoAb ? 1.2 : 1);
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.mbCX, P.mbCY) < (R + e.r) ** 2) { e.slow = Math.max(e.slow || 0, 0.3); damageEnemy(e, 18 * dt * P.wDmg); }
    const sec = Math.ceil(P.mbCirc); if (sec !== P.mbSec) { P.mbSec = sec; if (sec > 0) sfx('slot'); }
    if (P.mbCirc <= 0) mbCircleEnd();
  }
  if (P.mbUlt > 0) {
    P.mbUlt = Math.max(0, P.mbUlt - dt); P.mbTick = (P.mbTick || 0) + dt;
    const R = MB_UR * (P.mbEvoUlt ? 1.2 : 1);
    if (MB_ULT - P.mbUlt > 0.9 && P.mbTick > 0.25) {   // lluvia de dinero: golpes de billetes cada 0,25 s
      P.mbTick = 0;
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.mbUX, P.mbUY) < R * R) { damageEnemy(e, 14 * P.wDmg); if (Math.random() < 0.3) rfx({ k: 'mbdollar', x: e.x, y: e.y - 14, life: 0.5 }); }
      if (Math.random() < 0.5) sfx('coin');
    }
    if (P.mbUlt <= 0) mbUltEnd();
  }
}

// ---------------------------------------------------------------- dibujo
function mbCheque(g, x, y, s, al, som) {   // cheque gigante visto desde arriba
  const im = artGet('fx-cheque'); if (im) { const so = efHoja('fx-cheque', '#000000', 256, 124), W = 214 * s, H = W * 248 / 512; g.save(); if (so) { const z = som || 0, q = Math.min(1, z / 34), X = x + 7 + z * 0.3, Y = y + 11 + z; if (q < 1) { g.globalAlpha = al * 0.34 * (1 - q); g.drawImage(so, X - W / 2, Y - H / 2, W, H); } if (q > 0) { const n = cdSoft('0,0,0'); g.globalAlpha = al * 0.34 * q; for (const o of [-0.24, 0, 0.24]) g.drawImage(n, X + o * W - W * 0.42, Y - H * 0.85, W * 0.84, H * 1.7); }   // cerca del suelo la sombra es nítida; en lo alto se difumina
    } g.globalAlpha = al;
    // papel grande: se comba y ondea al caer, y al posarse solo respira por las esquinas
    const N = OPT.fx === 'bajo' ? 22 : 54, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, amp = (4 + Math.min(1, (som || 0) / 90) * 15) * s, wt = game.t * 7;
    const F = u => Math.sin(u * 5.2 - wt) * amp * (0.35 + Math.abs(u - 0.5) * 1.3);
    for (let i = 0; i < N; i++) { const u = i / N, w1 = W / N, y0 = F(u), sx = x - W / 2 + i * w1; g.save(); g.transform(1, (F(u + 1 / N) - y0) / w1, 0, 1, sx, y - H / 2 + y0); const m = i < N - 1 ? 0.35 : 0; g.drawImage(im, u * iw, 0, iw / N * (1 + m), ih, 0, 0, w1 * (1 + m), H); g.restore(); }
    { const X = x - W / 2, Y = y - H / 2, L = g.createLinearGradient(X, 0, X + W, 0); for (let i = 0; i <= 16; i++) { const l = Math.cos(i / 16 * 5.2 - wt); L.addColorStop(i / 16, l > 0 ? `rgba(255,255,255,${0.2 * l})` : `rgba(20,40,30,${-0.24 * l})`); } g.fillStyle = L; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(X + W * i / 24, Y + F(i / 24)); for (let i = 24; i >= 0; i--) g.lineTo(X + W * i / 24, Y + H + F(i / 24)); g.fill(); }   // la sombra de la ola, seguida
    g.restore(); return; }
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = al;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-92, -36, 196, 84);
  g.fillStyle = '#f8fafc'; g.strokeStyle = '#1e3a8a'; g.lineWidth = 3; g.fillRect(-98, -44, 196, 84); g.strokeRect(-98, -44, 196, 84);
  g.fillStyle = `rgb(${MB_B})`; g.fillRect(-98, -44, 196, 16);
  g.fillStyle = '#fff'; g.font = 'bold 11px Arial'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('BEAST BANK', -90, -36);
  g.fillStyle = '#334155'; g.font = '9px Arial'; g.fillText('PÁGUESE A:', -90, -16); g.fillText('LA CANTIDAD DE:', -90, 6);
  g.fillStyle = '#0f172a'; g.font = 'bold 12px Georgia, serif'; g.fillText('Todos los de aquí', -30, -16);
  g.fillStyle = '#15803d'; g.font = 'bold 20px Arial'; g.fillText('$1.000.000', -6, 8);
  g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.beginPath(); g.moveTo(-32, -10); g.lineTo(88, -10); g.moveTo(20, 32); g.lineTo(88, 32); g.stroke();
  g.strokeStyle = '#1e3a8a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(24, 30); g.bezierCurveTo(34, 18, 40, 36, 48, 24); g.bezierCurveTo(54, 18, 60, 34, 70, 26); g.lineTo(84, 28); g.stroke();   // firma
  g.restore();
}
aiReg('mb', {
  air(o, f, x, y, g) {
    if (o.k === 'mbbill') {   // billete suelto que revolotea y cae
      const t = o.t, px = x + o.vx * t * (1 - t * 0.4), py = y + o.vy * t + 220 * t * t;
      g.save(); g.globalAlpha = f > 0.7 ? (1 - f) / 0.3 : 1; mbBill(g, px, py, 0.42, o.rot + o.sp * t, Math.cos(t * 12 + o.rot)); g.restore();
    } else if (o.k === 'mbconf') {   // confeti
      const t = o.t, px = x + o.vx * t * (1 - t * 0.5), py = y + o.vy * t * (1 - t * 0.5) + 160 * t * t;
      g.save(); g.globalAlpha = f > 0.75 ? (1 - f) / 0.25 : 1; g.translate(px, py); g.rotate(o.rot + o.sp * t); g.scale(1, Math.cos(t * 14 + o.rot)); g.fillStyle = o.c; g.fillRect(-o.w / 2, -o.w * 0.3, o.w, o.w * 0.6); g.restore();
    } else if (o.k === 'mbdollar') {
      const s = f < 0.2 ? rkBack(f / 0.2) : 1;
      g.save(); g.globalAlpha = f > 0.6 ? (1 - f) / 0.4 : 1; g.translate(x, y - f * 26); g.scale(s, s); g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#14532d'; g.strokeText('$', 0, 0); g.fillStyle = '#4ade80'; g.fillText('$', 0, 0); g.restore();
    } else if (o.k === 'mbbar') {   // tableta de chocolate Feastables
      const e = rkOut(f), px = x + (o.x1 - o.x) * e, py = y + (o.y1 - o.y) * e - Math.sin(f * Math.PI) * 30;
      g.save(); g.globalAlpha = o.pop && f > 0.7 ? (1 - f) / 0.3 : 1; g.translate(px, py); g.rotate(o.rot + f * 6); g.scale(1.5, 1.5);
      if (efPieza(g, 10, 0, 0, 26, 0, 1, 0.6)) { g.restore(); return; }
      hrect(-9, -5, 18, 10, '#78350f', '#451a03', 1, 1.5); for (let k = -1; k <= 1; k++) hrect(k * 6 - 2, -4, 4, 8, '#92400e'); hrect(-9, -5, 7, 10, `rgb(${MB_B})`, null, 0, 1.5);
      g.restore();
    } else if (o.k === 'mbword') {
      const al = f < 0.12 ? f / 0.12 : f > 0.75 ? (1 - f) / 0.25 : 1, s = f < 0.12 ? rkBack(f / 0.12) : 1;
      g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(s, s); g.font = `italic 900 ${o.big ? 28 : 21}px Segoe UI, sans-serif`; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = o.big ? '#3a1c02' : '#4a0a0e'; g.strokeText(o.w, 0, 0); g.fillStyle = o.big ? '#facc15' : '#fff'; g.fillText(o.w, 0, 0); g.restore();
    }
  },
});
function mbGround(Q, cx, cy) {
  const g = ctx;
  if (Q.mbCirc > 0) {   // círculo rojo pintado en el suelo, con la cuenta atrás
    const x = Q.mbCX - cx, y = Q.mbCY - cy, R = MB_CR * (Q.mbEvoAb ? 1.2 : 1), el = MB_CT - Q.mbCirc, p = Math.min(1, el / 0.35), fade = Math.min(1, Q.mbCirc / 0.15 + 0.2);
    const T = mbAro(), S = R * 1.2, tm = Q.mbCirc / MB_CT, a0 = -Math.PI / 2; g.save(); if (el < 0.7) { const v = Math.min(1, el * 12) * (1 - Math.max(0, el - 0.35) / 0.35); g.globalAlpha = 0.5 * v; g.drawImage(cdSoft('255,40,40'), x - R * 1.25, y - R * 1.25, R * 2.5, R * 2.5); g.globalAlpha = 0.4 * v; g.drawImage(T, x - S, y - S, S * 2, S * 2); }   // desde el primer instante se ve hasta dónde llega
    g.globalAlpha = 0.95 * fade; g.save(); if (p < 1) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, S * 1.5, a0, a0 + TAU * p); g.closePath(); g.clip(); } g.drawImage(T, x - S, y - S, S * 2, S * 2); g.restore();   // pintura a brocha
    g.lineCap = 'butt'; for (const [w, c, d] of [[7, '#3a2412', []], [4.5, '#caa05a', []], [4.5, '#8a6230', [3, 4]]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d); g.beginPath(); g.arc(x, y, R + 13, a0, a0 + TAU * tm); g.stroke(); } g.setLineDash([]);   // mecha: lo que queda es el tiempo
    { const a = a0 + TAU * tm, X = x + Math.cos(a) * (R + 13), Y = y + Math.sin(a) * (R + 13), k = game.t; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9 * fade; g.drawImage(cdSoft('255,150,40'), X - 26, Y - 26, 52, 52); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const n = Math.floor(k * 22) + i * 5, b = srnd(n, 411) * TAU, L = 6 + srnd(n, 412) * 15; g.strokeStyle = i % 3 ? '#ffd25a' : '#ffffff'; g.lineWidth = 1.6; efPua(g, X + Math.cos(b) * 3, Y + Math.sin(b) * 3, X + Math.cos(b) * L, Y + Math.sin(b) * L); } g.drawImage(cdSoft('255,255,230'), X - 9, Y - 9, 18, 18); }
    g.restore();
  }
}
function mbAir(Q, cx, cy) {
  const g = ctx;
  if (Q.mbCirc > 0) {   // cuenta atrás gigante sobre el círculo
    const x = Q.mbCX - cx, y = Q.mbCY - cy, sec = Math.ceil(Q.mbCirc), fr = sec - Q.mbCirc, s = 1 + 0.5 * Math.max(0, 1 - fr / 0.2);
const R = MB_CR * (Q.mbEvoAb ? 1.2 : 1) + 13; g.save(); g.translate(x, y - R); g.scale(s * 0.9, s * 0.9); g.drawImage(cdSoft('10,2,4'), -46, -42, 92, 92);   // en el borde de arriba: en el centro la tapan los enemigos y las cifras de daño
    g.fillStyle = '#3a0709'; g.beginPath(); g.arc(0, 0, 31, 0, TAU); g.fill(); { const G = g.createRadialGradient(-8, -11, 3, 0, 0, 29); G.addColorStop(0, '#ff7a6b'); G.addColorStop(0.5, '#e11d2e'); G.addColorStop(1, '#94101c'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 27.5, 0, TAU); g.fill(); } g.lineWidth = 2; g.strokeStyle = 'rgba(255,214,190,.75)'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke();
    g.font = '900 40px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#4a0a0e'; g.strokeText(sec, 0, 2); g.fillStyle = '#fff'; g.fillText(sec, 0, 2); g.restore();
  }
  if (Q.mbUlt > 0) {
    const x = Q.mbUX - cx, y = Q.mbUY - cy, el = MB_ULT - Q.mbUlt, R = MB_UR * (Q.mbEvoUlt ? 1.2 : 1);
    if (el < 1.5) {   // el cheque gigante cae del cielo, rebota y se va
      const fall = Math.min(1, el / 0.35), s = 2 - 0.7 * rkBack(fall), al = el > 1.2 ? (1.5 - el) / 0.3 : 1;
      mbCheque(g, x, y - 10 - (1 - fall) * 160, s, al, (1 - fall) * 160);
      if (el > 0.35 && el < 0.6) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.6 - el) / 0.25; g.drawImage(rkGlowSpr('250,204,21'), x - 160, y - 200, 320, 260); g.restore(); }
    }
    if (el > 0.7) {   // lluvia de billetes dentro del radio (determinista: igual en todas las pantallas)
      const n = OPT.fx === 'bajo' ? 28 : 56, al = Math.min(1, (el - 0.7) / 0.3, Q.mbUlt / 0.4);
      g.save(); g.globalAlpha = al;
      for (let i = 0; i < n; i++) {
        const per = 0.9 + mbHash(i) * 0.6, ph = ((el + mbHash(i + 50) * per) % per) / per, a = mbHash(i + 3) * TAU, d = Math.sqrt(mbHash(i + 9)) * R * 0.95;
        const px = x + Math.cos(a) * d + Math.sin(el * 3 + i) * 12, py = y + Math.sin(a) * d * 0.9 - (1 - ph) * 140;
        g.globalAlpha = al * (ph < 0.1 ? ph / 0.1 : ph > 0.85 ? (1 - ph) / 0.15 : 1); mbBill(g, px, py, 0.72, i + el * (2 + mbHash(i + 20) * 3), Math.cos(el * 9 + i));
      }
      g.restore();
    }
  }
}
function mbGroundAll(Q, cx, cy) {
  mbGround(Q, cx, cy);
  if (Q.mbUlt > 0) {   // montones de billetes en el suelo y aro dorado del radio
    const g = ctx, x = Q.mbUX - cx, y = Q.mbUY - cy, el = MB_ULT - Q.mbUlt, R = MB_UR * (Q.mbEvoUlt ? 1.2 : 1), fade = Math.min(1, Q.mbUlt / 0.3, el / 0.4);
    g.save(); g.globalAlpha = 0.55 * fade; g.strokeStyle = '#facc15'; g.lineWidth = 3; efAlcance(g, x, y, R, -0.5);
    const n = Math.min(40, Math.floor(Math.max(0, el - 0.8) * 12));
    for (let i = 0; i < n; i++) { const a = mbHash(i + 77) * TAU, d = Math.sqrt(mbHash(i + 33)) * R * 0.9; g.globalAlpha = 0.85 * fade; mbBill(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.45, mbHash(i + 5) * TAU, 1); }
    g.restore();
  }
}

AIX.mrbeast = {
  shoot: mbShoot, ab: mbCircle, sec: mbFeast, ult: mbUlt, tick: mbTick, air: mbAir, ground: mbGroundAll,
  abEvo() { P.mbEvoAb = true; }, ultEvo() { P.mbEvoUlt = true; },
  bar() { return P.mbUlt > 0 ? [P.mbUlt / MB_ULT, '#facc15', 'Regalo de un millón'] : P.mbCirc > 0 ? [P.mbCirc / MB_CT, '#ef4444', 'Último en salir del círculo'] : [1, '#22c55e', 'Fajos de billetes']; },
};
