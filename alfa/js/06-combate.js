'use strict';
// =============================================================== ataques principales
function startReload() {
  if (!P || P.c.kind !== 'gun' || !(P.c.mag > 0) || P.reloading || P.ammo >= magSize()) return;
  P.reloading = true;
  P.reloadTotal = P.reloadT = reloadTime();
  stats.reloads++;
  sfx('reload');
}

function fireCharged() {
  Fulgor.cast(P,3);
  const c = P.c, t = P.chargeT;
  P.chargeT = 0;
  const n = 1 + P.extraProj;
  for (let i = 0; i < n; i++) {
    const a = P.angle + (n > 1 ? (i - (n - 1) / 2) * 0.18 : 0);
    bulletOut(P.x + Math.cos(a) * 20, P.y + Math.sin(a) * 20, a, 560 + t * 200, c.dmg * (0.6 + t * 3) * P.wDmg, {
      life: 1.4, hitsLeft: 1 + Math.round(t * 4), r: 6 + t * 12, color: c.bullet, knock: 4 + t * 16, style: 'rune', homing: c.homing,
      boom: P.runeBoom ? { r: 50 + t * 50, k: 0.6 } : null });
  }
  stats.shots++; P.recoil = 1; sfx('magic');
}
function shootInk() {
  const s = INK_SHOTS[P.shotIdx];
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (s.rate * P.rateMult * (P.fury > 0 ? 1.3 : 1));
  const n = s.n + P.extraProj;
  const fan = n > 1 ? Math.max(s.spread * 2, 0.13 * (n - 1)) : 0;
  for (let i = 0; i < n; i++) {
    const a = P.angle + (n > 1 ? -fan / 2 + fan * i / (n - 1) : 0) + rand(-0.03, 0.03);
    const o = { life: s.range / s.speed, hitsLeft: 1 + (s.pierce || 0) + (P.inkPierce ? 2 : 0), r: s.size || 5, color: s.color, knock: 3, style: 'ink', slow: P.inkSlow ? 1 : 0 };
    if (s.homing) Object.assign(o, { homing: s.homing, life: 2.5 });
    if (s.boomer) Object.assign(o, { boomer: true, range: s.range, dist: 0, hitsLeft: 999, life: 4 });
    bulletOut(P.x + Math.cos(a) * 24, P.y + Math.sin(a) * 24, a, s.speed, s.dmg * P.wDmg, o);
  }
  stats.shots++; P.recoil = 1; sfx('ink');
  return true;
}

function shootGun() {
  const c = P.c, dragon = ultBuff('dragon') || P.permDragon;
  const skd = skOf(P); if (skd && skd.shoot) return skd.shoot();   // skins (108-skins.js)
  if (c.id === 'tinta') return shootInk();
  if (c.id === 'pilota') return shootMech();
  if (c.id === 'demonio') return shootFlame();
  if (c.id === 'glacial') return shootIce();
  if (c.id === 'voltio') return busterTap();
  if (c.id === 'aang') return aaShoot();   // 105-aang.js
  if (c.id === 'frieren') return frShoot();   // 106-frieren.js
  if (c.id === 'visor' && P.visorBeam) return visorBeam();
  if (c.id === 'cazadora' && P.ball > 0) return false;
  if (c.id === 'gloton') return glotonShot();
  if (c.id === 'cazaespectros') return protonBeam();
  if (c.id === 'miku') return mikuBeam();
  if (c.id === 'gunter' && P.orga > 0) { if (P.fireCd > 0) return false; P.fireCd = 1 / (2.4 * P.rateMult); for (const k of [-1, 0, 1]) bulletOut(P.x + Math.cos(P.angle) * 22, P.y + Math.sin(P.angle) * 22, P.angle + k * 0.18, 620, 34 * P.wDmg, { life: 1.3, r: 9, color: k ? '#facc15' : '#c084fc', knock: 10, style: 'ki', homing: 3, hitsLeft: 2 }); P.recoil = 1; stats.shots++; sfx('zap'); return true; }
  if (c.id === 'tron' && P.cycle > 0) return false;   // en la moto no se dispara
  if (c.id === 'gema') return shieldThrow();
  if (c.id === 'sonrisa' && P.trueForm > 0) return monsterSwipe();
  if (c.id === 'isaac') return isaacShot();
  if (c.id === 'tusk') return tuskShot();
  if (c.id === 'verdugo' && P.berserk > 0) return berserkPunch();
  if (P.fireCd > 0) return false;
  if (c.id === 'mancha' && !P.paintStorm) {   // gasta pintura del tanque
    if (P.paint < 2.2) { if (!P.emptyT || game.t > P.emptyT) { P.emptyT = game.t + 1; addText(P.x, P.y - 34, '¡Sin pintura! Bucea para recargar', '#67e8f9', 13, true, 0.9); } return false; }
    P.paint -= 2.2; P.paintIdle = 0.6;
  }
  if (c.id === 'mono' && ultBuff('spikes')) {          // ulti: 3 bolas de pinchos que rebotan
    P.fireCd = 1 / (1.6 * P.rateMult);
    for (let k = -1; k <= 1; k++) {
      bulletOut(P.x, P.y, P.angle + k * 0.3, 560, c.dmg * 2.2 * P.wDmg * P.spikeMult, {
        life: 3.2, hitsLeft: 6, r: 11 * (1 + (P.spikeMult - 1) * 0.5), color: '#a16207', knock: 10, style: 'dmspike', bounce: true, rot: 0 });   // dibujo en 107-mono.js
    }
    stats.shots++; P.recoil = 1; sfx('throw');
    return true;
  }
  const infinite = !(c.mag > 0) || dragon || P.minigun;
  if (!infinite) {
    if (P.reloading) return false;
    if (P.ammo <= 0) { startReload(); return false; }
    P.ammo--;
  } else if (P.reloading && dragon) { P.reloading = false; P.ammo = magSize(); }
  const boosted = P.lastBullets && !infinite && P.ammo < 6;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * (dragon ? 2 : 1) * (P.minigun ? 2.8 : 1) * rateBonus() * (P.chaosOn > 0 ? 1.5 : 1));
  const pellets = c.pellets + P.extraPellets;
  const n = pellets + P.extraProj + (P.tripleT > 0 ? 2 : 0) + (ultBuff('full') ? 2 : 0) + (P.valk > 0 ? 2 : 0) + (P.think > 0 ? 2 : 0);
  if (c.id === 'balatro') drawCard();
  P.lastShotT = game.t;
  const multiPellet = pellets > 1;
  const fan = n > 1 ? (multiPellet ? c.spread * 2 * (n / pellets) : 0.13 * (n - 1)) : 0;
  const jitter = multiPellet ? 0.05 : c.spread;
  const gx = P.x + Math.cos(P.angle) * 26, gy = P.y + Math.sin(P.angle) * 26;
  for (let i = 0; i < n; i++) {
    const a = P.angle + (n > 1 ? -fan / 2 + fan * i / (n - 1) : 0) + rand(-jitter, jitter);
    const sp = c.bulletSpeed * (multiPellet ? rand(0.85, 1.1) : 1);
    const sprout = c.id === 'jardinero';
    if (sprout) { sproutBullet(gx, gy, a, sp, c.dmg * P.wDmg, { life: c.range / c.bulletSpeed }); continue; }
    const ace = c.id === 'tahur' && Math.random() < 0.08 + (P.aceChance || 0);
    bulletOut(gx, gy, a, sp, c.dmg * P.wDmg * (boosted ? 1.6 : 1) * (ace ? 3 : 1), {
      paint: c.id === 'mancha', ace, carrotBoom: c.id === 'conejo' && P.carrotBoom, saltStun: c.id === 'embaucador', suit: c.id === 'tahur' ? Math.floor(Math.random() * 4) : 0,
      boom: ace ? { r: 65, k: 0.7 } : c.id === 'furia' ? { r: 70, k: 0.8, col: '#9a5cff' } : c.id === 'esponja' ? { r: 34 * (P.bubBig || 1), k: 0.5, col: EF_JABON } : c.id === 'conejo' && P.carrotBoom ? { r: 60, k: 0.6 } : c.id === 'guerrero' ? { r: 55, k: 0.6, col: '#8fd0ff' } : P.knifeBoom || (c.id === 'hechicero' && P.runeBoom) ? { r: 55, k: 0.6 } : null, homing: c.homing || 0, iceStun: (c.id === 'escarcha' && P.iceStun) || (c.id === 'esponja' && P.bubbleTrap),
      life: c.range * P.rangeMult / c.bulletSpeed, hitsLeft: 1 + (c.pierce || 0) + P.pierce, r: c.bulletSize * (P.transform > 0 ? 1.5 : 1),
      color: ace ? '#facc15' : dragon ? '#f97316' : boosted ? '#f87171' : sprout ? ['#ef4444', '#facc15', '#3b82f6'][i % 3] : P.transform > 0 ? '#fde047' : c.bullet,
      knock: c.knock, pb: P.pointBlank > 0, style: dragon ? 'fire' : c.bstyle, bounce: c.id === 'rayo', mk: c.id === 'mechakaiju' ? 1 : 0,
      burn: dragon ? 18 : c.id === 'huesos' ? 4 * (P.karma || 1) * P.wDmg : P.burnKnives ? 10 : sprout ? 7 * P.wDmg : 0, dotT: sprout ? 5 : 3, dotCol: sprout ? '#4ade80' : c.id === 'huesos' ? '#d946ef' : null, slow: P.inkSlow || c.id === 'escarcha' || c.id === 'aracnido' ? (c.id === 'aracnido' ? 1.5 : 1.2) : 0, frost: c.id === 'escarcha' });
  }
  stats.shots++;
  P.recoil = 1;
  const sd = salidaDe(P); if (c.bstyle === 'tracer' || dragon) for (let i = 0; i < 3; i++) {   // chispas en la boca del arma que se ve
    const a = P.angle + rand(-0.4, 0.4), s = rand(80, 220);
    particles.push({ x: sd ? sd.x : gx, y: sd ? sd.y : gy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.12, color: dragon ? '#f97316' : '#fff7c2', size: 3 });
  }
  sfx(c.sound); if (dragon) sfx('dragon1'); if (c.id === 'visor') vsShotFx(P); if (c.id === 'angel') agMuzzle(); if (c.id === 'ingeniero') enMuzzle(); if (c.id === 'mecamaru') mmMuzzle(); if (c.id === 'bola') wbMuzzle();
  if (!infinite && P.ammo <= 0) startReload();
  return true;
}

function castOrbs() {
  const c = P.c;
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1));
  const n = P.orbCount;
  for (let i = 0; i < n; i++) {
    const a = P.angle + (n > 1 ? (i - (n - 1) / 2) * 0.5 : 0);
    bulletOut(P.x + Math.cos(a) * 24, P.y + Math.sin(a) * 24, a, c.orbSpeed * P.orbSpeed, c.dmg * P.wDmg, {
      life: c.orbLife, hitsLeft: Math.min(8, P.orbHits), r: c.bulletSize * P.orbSize, color: c.bullet, knock: c.knock,
      homing: 3.2 + (P.orbSpeed - 1) * 3, style: 'orb', boom: P.orbBoom ? { r: 60, k: 0.8 } : null });
  }
  stats.shots++;
  P.recoil = 1;
  sfx('magic');
  return true;
}

function throwBoomer() {
  const c = P.c;
  if (P.fireCd > 0) return false;
  if (c.id === 'tronador' && bullets.some(b => b.boomer && b.o === P)) return false;   // un solo martillo
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1));
  const n = c.id === 'tronador' ? 1 : P.boomerCount;
  if (c.id === 'shangchi') P.swing = -(P.swing || 1);   // Shang-Chi lanza con un brazo y luego con el otro
  for (let i = 0; i < n; i++) {
    const a = P.angle + (n > 1 ? (i - (n - 1) / 2) * 0.32 : 0);
    bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, c.projSpeed, c.dmg * P.wDmg, {
      life: 4, hitsLeft: 999, r: c.bulletSize, color: c.color, knock: c.knock, boomer: true, range: c.range, dist: 0,
      style: c.bstyle, poison: P.poison, spinHit: c.id === 'gyro' ? 1 : 0, bounces: c.id === 'tron' && P.discBounce ? 3 : 0 });
  }
  stats.shots++;
  P.recoil = 1;
  sfx('boomer');
  return true;
}

function spinDash() {
  const c = P.c;
  if (P.fireCd > 0 || P.dash) return false;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1));
  const m = mouseWorld();
  let target = null, bd = (c.seek * P.dashRange) ** 2;
  for (const e of enemies) {
    if (e.dead) continue;
    const dp = d2(e.x, e.y, P.x, P.y);
    if (dp > bd) continue;
    const score = d2(e.x, e.y, m.x, m.y);
    if (!target || score < target.s) target = { e, s: score };
  }
  let a = P.angle;
  if (target) a = Math.atan2(target.e.y - P.y, target.e.x - P.x);
  const sp = c.dashSpeed;
  P.dash = { t: c.dashTime * P.dashRange, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, hit: [], dmg: c.dmg * P.wDmg, knock: c.knock,
             attack: true, kills0: stats.kills };
  stats.shots++;
  sfx('spin');
  return true;
}

// golpe en cono delante del jugador (zarpazo, tajo, rasgueo, sartenazo)
// Destello oscuro del Boxeador: golpe enorme con rayos negros y rojos
function blackFlash(hit, dmg) {
  for (const e of hit) { damageEnemy(e, dmg); if (!e.dead && e.type !== 'jefe') { const a = Math.atan2(e.y - P.y, e.x - P.x); e.x += Math.cos(a) * 40; e.y += Math.sin(a) * 40; } }
  const f = hit[0], x = f.x, y = f.y;
  for (let k = 0; k < 4; k++) {
    const pts = []; let px = x, py = y; const a0 = Math.random() * TAU;
    for (let i = 0; i < 6; i++) { pts.push({ x: px, y: py }); px += Math.cos(a0 + rand(-0.7, 0.7)) * 18; py += Math.sin(a0 + rand(-0.7, 0.7)) * 18; }
    bolts.push({ pts, t: 0, life: 0.3, dark: true });
  }
  bxBlackFlashFx(hit);
  if (!(P.c.id === 'hermano' && P.bestFriend)) addText(P.x, P.y - 40, '¡DESTELLO OSCURO!', '#ef4444', 18, true, 0.8);   // en «Mejor amigo» basta el 黒閃
  game.shake = Math.max(game.shake, 9);
  if (P.flashRush) P.rushBuff = 2;
  sfx('boom');
  return hit;
}

// los cuerpos en 3D se ven de pie: el pecho y la cabeza quedan por encima del punto del suelo con el que chocan. Lo que cruza el cuerpo que se ve, acierta
function eAlza(e) {
  if (e.dhc !== undefined || e.dummy || typeof T3_EN === 'undefined' || !T3.on || T3.no) return 0; const k = foKey(e), D = T3_EN[k]; if (!D || !t3EnOk(k)) return 0;
  return e.r * clamp((D[1] + (D[4] || 0)) * 0.78 - 2.2, 0, 2.2);
}
// compensación del retraso: para un invitado, el enemigo está donde él lo veía en su pantalla (un poco en el pasado)
function ePast(e) {
  const lc = P && P.lagComp;
  if (!lc || !e.hist || !e.hist.length) return e;
  const T = game.t - lc, h = e.hist;
  if (T >= h[h.length - 1][0]) return e;
  for (let i = h.length - 1; i > 0; i--) if (h[i - 1][0] <= T) { const a = h[i - 1], b = h[i], f = (T - a[0]) / Math.max(0.0001, b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f }; }
  return { x: h[0][1], y: h[0][2] };
}
let coneYa = null, coneHasta = 1;   // golpe que viaja (la onda de la Rockera): a quién ha dado ya y hasta qué parte del alcance ha llegado
function coneHit(range, arc, base, knock, full, angle, extra) {
  const hitList = [];
  const ang = angle === undefined ? P.angle : angle;
  if (blockList.length) for (const z of blockList) {   // romper bloques del mundo a golpes
    if (!z.world) continue;
    const dx = z.x - P.x, dy = z.y - P.y, d = Math.hypot(dx, dy);
    if (d - 20 > range || (!full && Math.abs(angDiff(Math.atan2(dy, dx), ang)) > arc / 2 + 0.3)) continue;
    z.hp -= base * (P.c.id === 'minero' ? 3 : 1);
    if (P.c.id === 'minero' && z.hp <= 0 && !z.mined) { z.mined = true; P.blocks = Math.min(P.blockMax || 64, (P.blocks || 0) + (synHas(P, 'map:cubos') ? 2 : 1)); }
  }
  for (const e of enemies) {
    if (e.dead || e.charm > 0) continue;
    const ep = ePast(e), dx = ep.x - P.x, dy = ep.y - P.y, d = Math.hypot(dx, dy) || 1;
    const al = eAlza(e), dm = al ? Math.min(d, Math.hypot(dx, clamp(0, dy - al, dy))) || 1 : d;
    if (dm - e.r > range || (coneYa && (coneYa.has(e) || dm - e.r > range * coneHasta))) continue;
    if (!full) { const g0 = angDiff(Math.atan2(dy, dx), ang), g1 = al ? angDiff(Math.atan2(dy - al, dx), ang) : g0; if (!(g0 * g1 < 0 && Math.abs(g0 - g1) < 2) && Math.min(Math.abs(g0), Math.abs(g1)) > arc / 2 + Math.atan2(e.r, dm)) continue; }
    if (losBlocked(P.x, P.y, ep.x - dx / d * e.r * 0.8, ep.y - dy / d * e.r * 0.8)) continue;   // no se pega a través de paredes ni árboles
    hitList.push(e); if (coneYa) coneYa.add(e);
    onHit(e, base, dx / d, dy / d, knock, extra);
  }
  return hitList;
}

function drawOrgalorg(x, y, t, Q) {   // ORGALORG: cuerpo dorado de escamas en forma de piña, cabeza blanca de tres ojos, cuernos y brazos larguísimos, flotando en un aura cósmica
  if (orgaPinta(ctx, x, y, t, Q)) return;   // piezas modeladas vistas desde arriba (29-gunter.js); lo de abajo solo mientras cargan
  const S = 1.25, fy = Math.sin(t * 1.6) * 4; y += fy;
  const tent = Q.tent && Q.tent.t > 0 ? 1 - Q.tent.t / 0.3 : 0, reach = 1 + Math.sin(tent * Math.PI) * 0.6;
  ctx.save();
  // aura cósmica con estrellas
  ctx.globalCompositeOperation = 'lighter';
  const au = ctx.createRadialGradient(x, y - 30, 20, x, y - 30, 170); au.addColorStop(0, 'rgba(250,204,21,.22)'); au.addColorStop(0.5, 'rgba(52,211,153,.12)'); au.addColorStop(1, 'rgba(91,33,182,0)'); ctx.fillStyle = au; circle(x, y - 30, 170); ctx.fill();
  for (let k = 0; k < 14; k++) { const a = t * 0.5 + k * TAU / 14, rr = 105 + (k % 3) * 22 + Math.sin(t * 2 + k) * 6, tw = 0.5 + 0.5 * Math.sin(t * 5 + k * 2); ctx.fillStyle = k % 2 ? `rgba(167,243,208,${tw})` : `rgba(253,230,138,${tw})`; circle(x + Math.cos(a) * rr, y - 30 + Math.sin(a) * rr * 0.75, 1.5 + tw * 1.5); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, y + 66 - fy, 60 - fy, 15, 0, 0, TAU); ctx.fill();   // sombra (se separa al flotar)
  const gold = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#fde047'); g.addColorStop(0.45, '#eab308'); g.addColorStop(1, '#713f12'); return g; };
  // brazos: hombro, codo y mano de tres garras, más gruesos cerca del cuerpo
  const arm = (s2, ph) => {
    const sw = Math.sin(t * 2.2 + ph) * 8, sx = x + s2 * 20 * S, sy = y - 30 * S, ex = sx + s2 * 52 * S * reach, ey = sy + 6 * S + sw, hx = ex + s2 * 8 * S, hy = ey + 60 * S * (0.9 + 0.1 * reach);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#2a1a04'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = gold(sx, sy - 6, sx, sy + 6); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = gold(ex - 5, ey, ex + 5, ey); ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,251,235,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy - 3); ctx.lineTo(ex, ey - 3); ctx.stroke();   // brillo
    hcirc(ex, ey, 6.5, '#ca8a04', '#2a1a04', 2);   // codo
    hcirc(hx, hy, 6, '#eab308', '#2a1a04', 2);
    for (const d of [-0.55, 0, 0.55]) { const cx2 = hx + Math.sin(d) * 13, cy2 = hy + Math.cos(d) * 14; ctx.strokeStyle = '#2a1a04'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + Math.sin(d) * 9, hy + 8, cx2, cy2); ctx.stroke(); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2.2; ctx.stroke(); }
  };
  arm(-1, 0); arm(1, 1.7);
  // cuerpo en forma de piña con volumen
  const bw = 46 * S, bh = 78 * S, top = y - 18 * S;
  const body = () => { ctx.beginPath(); ctx.moveTo(x - 10 * S, top); ctx.bezierCurveTo(x - bw * 0.8, top + bh * 0.3, x - bw * 1.08, top + bh * 0.85, x - bw * 0.68, top + bh); ctx.quadraticCurveTo(x, top + bh * 1.08, x + bw * 0.68, top + bh); ctx.bezierCurveTo(x + bw * 1.08, top + bh * 0.85, x + bw * 0.8, top + bh * 0.3, x + 10 * S, top); ctx.closePath(); };
  body(); ctx.fillStyle = gold(x - bw, top, x + bw, top + bh); ctx.fill();
  ctx.save(); body(); ctx.clip();
  for (let row = 0; row < 8; row++) { const yy = top + 6 + row * bh / 7.5, n = 3 + row; for (let k = 0; k < n; k++) { const xx = x - (n - 1) * 6.4 * S + k * 12.8 * S + (row % 2 ? 6 : 0); ctx.fillStyle = 'rgba(113,63,18,.45)'; ctx.beginPath(); ctx.moveTo(xx - 7 * S, yy + 4); ctx.quadraticCurveTo(xx, yy + 16, xx + 7 * S, yy + 4); ctx.quadraticCurveTo(xx, yy + 9, xx - 7 * S, yy + 4); ctx.fill(); ctx.strokeStyle = 'rgba(254,240,138,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(xx - 6 * S, yy + 3); ctx.quadraticCurveTo(xx, yy - 2, xx + 6 * S, yy + 3); ctx.stroke(); } }
  const vg = ctx.createRadialGradient(x - bw * 0.35, top + bh * 0.35, 4, x, top + bh * 0.6, bw * 1.2); vg.addColorStop(0, 'rgba(255,255,255,.35)'); vg.addColorStop(0.4, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(40,20,0,.55)'); ctx.fillStyle = vg; ctx.fillRect(x - bw * 1.2, top, bw * 2.4, bh * 1.2);   // luz y sombra
  ctx.restore();
  body(); ctx.strokeStyle = '#2a1a04'; ctx.lineWidth = 3; ctx.stroke();
  // collar de placas bajo la cabeza
  for (let k = -3; k <= 3; k++) hpoly([[x + k * 6 * S - 5, y - 24 * S], [x + k * 6 * S, y - 12 * S + Math.abs(k) * -1.5], [x + k * 6 * S + 5, y - 24 * S]], k % 2 ? '#a16207' : '#ca8a04', '#2a1a04', 1.5);
  // cuernos ramificados
  for (const s2 of [-1, 1]) {
    const bx = x + s2 * 12 * S, by = y - 64 * S, tx = x + s2 * 34 * S, ty = y - 108 * S + Math.sin(t * 3 + s2) * 3;
    const horn = (w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(x + s2 * 42 * S, y - 76 * S, tx, ty); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + s2 * 32 * S, y - 84 * S); ctx.lineTo(x + s2 * 48 * S, y - 94 * S); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + s2 * 34 * S, y - 96 * S); ctx.lineTo(x + s2 * 24 * S, y - 106 * S); ctx.stroke(); };
    ctx.lineCap = 'round'; ctx.strokeStyle = '#2a1a04'; horn(9); ctx.strokeStyle = gold(bx, by, tx, ty); horn(5.5);
  }
  // cabeza blanca con volumen y tres ojos
  const hy0 = y - 52 * S, hg = ctx.createRadialGradient(x - 8 * S, hy0 - 8 * S, 3, x, hy0, 26 * S); hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.6, '#f5f5f4'); hg.addColorStop(1, '#a8a29e');
  ctx.fillStyle = hg; ctx.strokeStyle = '#2a1a04'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 22 * S, hy0 - 6 * S); ctx.quadraticCurveTo(x - 24 * S, hy0 + 12 * S, x, hy0 + 20 * S); ctx.quadraticCurveTo(x + 24 * S, hy0 + 12 * S, x + 22 * S, hy0 - 6 * S); ctx.quadraticCurveTo(x, hy0 - 26 * S, x - 22 * S, hy0 - 6 * S); ctx.fill(); ctx.stroke();
  hpoly([[x - 3, hy0 - 18 * S], [x, hy0 - 30 * S], [x + 3, hy0 - 18 * S]], '#fafaf9', '#2a1a04', 1.5);
  const glow = 0.5 + 0.5 * Math.sin(t * 4);
  for (const [dx, dy, rx, ry] of [[-10, -3, 6.5, 8], [10, -3, 6.5, 8], [0, 9, 5, 6.5]]) {
    ctx.fillStyle = '#050505'; ctx.beginPath(); ctx.ellipse(x + dx * S, hy0 + dy * S, rx * S, ry * S, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(52,211,153,${0.35 + 0.4 * glow})`; circle(x + dx * S, hy0 + dy * S + 1, rx * S * 0.45); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#fff'; circle(x + dx * S - 2, hy0 + dy * S - 3, 1.6); ctx.fill();
  }
  ctx.restore();
}
function titanPunch() {   // puñetazo de titán: lento, enorme y hace temblar el suelo
  P.fireCd = 1 / (0.85 * P.rateMult); const R = 200 * P.reachMult;
  const hits = coneHit(R, 1.5, 130 * P.wDmg, 90, false); for (const e of hits) stun(e, 0.5);
  P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.5, range: R, t: 0, life: 0.3, style: 'punch', big: true, flip: P.swing, follow: true });
  const ix = P.x + Math.cos(P.angle) * R * 0.75, iy = P.y + Math.sin(P.angle) * R * 0.75; rings.push({ x: ix, y: iy, r: 0, max: 110, t: 0, life: 0.35, color: '#fde68a' }); burst(ix, iy, '#a8a29e', 14, 240, 5);
  zones.push({ type: 'cracks', x: ix, y: iy, r: 110, t: 0, life: 2.5, ang: P.angle, seed: Math.random() * 100 }); game.shake = Math.max(game.shake, 9); P.recoil = 1; stats.shots++; sfx('punch');
  return true;
}
function titanGrab() {   // agarra al enemigo más cercano delante y lo lanza contra los demás
  let best = null, bd = 1e9; for (const e of enemies) { if (e.dead) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < 230 && d < bd) { bd = d; best = e; } }
  if (!best) { H.nova(220, 60, '#fde047', 1); return; }
  const t = H.aim(520), sx = best.x, sy = best.y, boss = best.type === 'jefe';
  if (!boss) { best.x = t.x; best.y = t.y; stun(best, 1.5); }
  zones.push({ type: 'tthrow', x: sx, y: sy, sx, sy, tx: t.x, ty: t.y, r: best.r, mt: best.type, t: 0, life: 0.45 }); if (!boss) best.vuela = game.t + 0.45;
  later(0.45, () => { explosionAt(t.x, t.y, 160 * P.wDmg, 160, '#8a6a48'); zones.push({ type: 'cracks', x: t.x, y: t.y, r: 160, t: 0, life: 4, ang: 0, seed: 7 }); if (!best.dead) damageEnemy(best, (boss ? 120 : 220) * P.wDmg); game.shake = Math.max(game.shake, 16); });
  addText(P.x, P.y - 60, '¡Agarrar y lanzar!', '#fde047', 16, true, 0.9); sfx('dash');
}
function meleeSwing() {
  const c = P.c;
  if (P.fireCd > 0 || P.breath || (c.id === 'paladin' && P.barrier > 0)) return false;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * (P.rushBuff > 0 ? 2 : 1) * (P.gatling > 0 ? 4 : 1)
    * (ultBuff('frenzy2') || P.sawFrenzy ? 2 : 1) * (c.id === 'mercenario' ? 0.75 : 1) * (P.moon > 0 ? 1.5 : 1) * (P.bRate > 0 ? 1.5 : 1));
  if (c.id === 'topo' && P.burrow) { P.fireCd = 0; if (!(P._sal > game.t)) { P._sal = game.t + 1.8; addText(P.x, P.y - 44, 'Sal a la superficie para atacar', '#e8c9a0', 13, true, 1); kjDust(P.x, P.y, 26, 0.6); } return false; }
  if (c.id === 'tirano' && bullets.some(b => b.o === P && b.style === 'saberthrow')) { P.fireCd = 0.05; return false; }   // la espada está volando
  if (c.id === 'lobo') return wolfAttack();
  if (c.id === 'triplet') return batSwing();
  if (c.id === 'giro') return yoyoThrow();
  if (c.id === 'topo') return moleAttack();
  if (c.id === 'minero') return pickSwing();
  if (c.id === 'taladro') return drillAttack();
  if (c.id === 'espartano') return spartanAttack();
  if (c.id === 'come') return chompAttack();
  if (c.id === 'hermano') return brotherPunch();
  if (c.id === 'coloso' && P.war > 0) return warLaser();
  if (c.id === 'omni') return omniAttack();
  if (c.id === 'aura') return hoofHit();
  const skd = skOf(P); if (skd && skd.melee) return skd.melee();   // skins (108-skins.js)
  if (c.id === 'kaiju') return gzMelee();   // Godzilla según el estilo (84-godzilla.js)
  if (c.id === 'josuke') return jsPunch();
  if (c.id === 'blaster') return blasterHit();
  if (c.id === 'proyector') return projHit();
  if (c.id === 'impostor') return impostorStab();
  if (c.id === 'thanos') return thanosPunch();
  if (c.id === 'garras') return clawSwipe();
  if (c.id === 'rayo') { P.drive = 0.15; P.fireCd = 0; return true; }   // acelerar hacia el ratón
  if (c.id === 'remolino') return spinAttack();
  if (c.id === 'capitan' && (P.web || Math.hypot(P.svx || 0, P.svy || 0) > 300)) return swingDash();
  if (c.id === 'boxeador' && P.curse > 0) {    // forma maldita: lanza cortes hacia delante
    P.swing = -P.swing;
    bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle + P.swing * 0.06, 820, c.dmg * 1.4 * P.wDmg, {
      life: 0.55, hitsLeft: 3, r: 14, color: '#ef4444', knock: 10, style: 'cut', rot: P.angle + P.swing * 0.35 });
    stats.shots++; sfx('sword');
    return true;
  }
  if (c.id === 'capitan' && P.titan > 0) return titanPunch();
  const cursed = false, big = (c.id === 'perrito' && P.giant > 0 ? 2 : 1) * (c.id === 'aventurero' && P.grass > 0 ? 2 : 1);
  const range = c.reach * P.reachMult * big * (cursed ? 1.7 : 1), arc = Math.min(3.6, c.arc * (1 + (P.reachMult - 1) * 0.6) * (cursed ? 1.4 : 1));
  const merc = c.id === 'mercenario';
  const go = c.id === 'golem', hits = go ? [] : coneHit(range, arc, c.dmg * P.wDmg * (cursed ? 1.2 : 1) * (merc ? 2.6 : 1) * (big > 1 ? (c.id === 'perrito' ? 2.5 : 1.6) : 1), c.knock, false, undefined,
    P.poison ? { poison: true } : c.id === 'cadena' ? { burn: 10 * P.burnMult, dotT: 3 } : null);
  if (c.id === 'motosierra' && hits.length) {   // cada golpe cura un poco
    P.sawAcc += hits.length * P.sawHeal * (ultBuff('frenzy2') || P.sawFrenzy ? 2 : 1) * 0.5;
    if (P.sawAcc >= 1) { const h = Math.floor(P.sawAcc); P.sawAcc -= h; P.hp = Math.min(P.maxHp, P.hp + h); }
  }
  if (P.swordBeam) bulletOut(P.x, P.y, P.angle, 720, c.dmg * 0.8 * P.wDmg, { life: 0.6, hitsLeft: 999, r: 12, color: c.color, knock: 6,
    style: c.id === 'espadachin' ? 'starwave' : c.id === 'paladin' || c.id === 'tirano' ? 'fire' : 'swordbeam' });
  // el Destello oscuro solo sale si el golpe ha acertado a alguien
  if (c.id === 'boxeador' && !cursed && hits.length && Math.random() < P.flashChance * (synHas(P, 'maestro') ? 2 : 1)) blackFlash(hits, c.dmg * P.wDmg * 1.5);
  if (c.id === 'caballerito' || c.id === 'tirano') {    // el tajo devuelve los disparos enemigos
    for (const b of ebullets) {
      if (b.dead) continue;
      const dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy);
      if (d > range + 20 || Math.abs(angDiff(Math.atan2(dy, dx), P.angle)) > arc / 2 + 0.3) continue;
      b.dead = true;
      bulletOut(b.x, b.y, P.angle + rand(-0.15, 0.15), 650, 25 * P.wDmg, { life: 1.2, r: b.r, color: '#e0e7ff', knock: 8, style: 'plasma', hitsLeft: 2 });
      if (c.id === 'caballerito') chParry(b.x, b.y); else burst(b.x, b.y, '#e0e7ff', 5, 140, 2);
    }
  }
  if (P.slashSoul) bulletOut(P.x, P.y, P.angle, 650, 20 * P.wDmg, { life: 0.6, hitsLeft: 999, r: 9, color: '#e0e7ff', knock: 6, style: c.id === 'caballerito' ? 'chsoul' : 'soul' });
  P.swing = -P.swing;
  if (c.id === 'motosierra') { P.sawOn = 0.2; sfx('saw'); }
  else slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: c.style === 'stretch' ? 0.26 : c.style === 'sword' || cursed ? 0.14 : 0.18, style: cursed ? 'cursed' : P.titan > 0 ? 'punch' : c.style, flip: P.swing, follow: true });
  if (c.id === 'respiro') waterSlash(range, arc);
  if (c.id === 'kai' && P.kaiWave) bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle, 640, c.dmg * P.wDmg, { life: 0.6, hitsLeft: 999, r: 20, color: '#f97316', knock: 10, style: 'water', burn: 12 });
  if (c.id === 'enten') { const n = 1 + (P.entenExtra || 0), big = P.entenWake ? 2 : 1; for (let k = 0; k < n; k++) bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle + (k - (n - 1) / 2) * 0.2, 720, c.dmg * 0.8 * P.wDmg, { life: 0.55 * (P.entenRange || 1), hitsLeft: P.entenWake ? 999 : 3, r: 24 * big, color: P.mirror > 0 ? '#ef4444' : '#fbbf24', knock: 8, style: 'swordbeam' }); }
  if (c.id === 'verde' && hits.length) P.ira = Math.min(100, (P.ira || 0) + 4 * (P.iraFast || 1));
  if (c.id === 'verde') hkPunch(hits);   // 69-verde.js
  if (c.id === 'paladin') plSwing(hits);   // 70-paladin.js
  if (c.id === 'motosierra') msCut(hits);   // 72-motosierra.js
  if (go) { const Q = P, vj = P._vj; later(0.05, () => { if (!Q.dead && Q._vj === vj && Q.c === c) goPunch(coneHit(range, arc, c.dmg * P.wDmg, c.knock, false, undefined, P.poison ? { poison: true } : null)); }); }   // pega cuando el puño está estirado, no al pulsar (73-golem.js)
  if (c.id === 'estrella') cqPunch(hits);   // 74-estrella.js
  if (c.id === 'aventurero' && (P.grass > 0 || P.demonSword)) bulletOut(P.x, P.y, P.angle, 680, c.dmg * 1.2 * P.wDmg, { life: 0.5, hitsLeft: 999, r: 14, color: P.demonSword ? '#ef4444' : '#4ade80', knock: 10, style: 'water', burn: P.demonSword ? 10 : 0 });
  stats.shots++;
  sfx(c.sound);
  return true;
}

function strum(quality) {
  if (quality !== 'miss') Fulgor.cast(P,3);
  if (P.autoPerfect) quality = 'perfect';
  const c = P.c;
  P.strumCd = beatLen() * 0.55; P.rkQ = quality === 'perfect' ? 3 : quality === 'good' ? 2 : quality === 'miss' ? 0 : 1;   // cómo ha salido: lo lee la postura (169-piezas.js), también en el invitado
  let mult = 1, label = '', col = '#fff';
  if (quality === 'perfect') {
    P.combo++; mult = 1.5; label = '¡Perfecto!'; col = '#facc15'; stats.perfects++;
    game.beatFlash = 0.25; game.shake = Math.max(game.shake, 4);
  }
  else if (quality === 'good') { mult = 1.15; label = 'Bien'; col = '#a3e635'; }
  else if (quality === 'miss') { P.combo = 0; mult = 0.85; label = 'Fuera de ritmo'; col = '#94a3b8'; }
  else { P.combo = 0; }
  P.bestCombo = Math.max(P.bestCombo, P.combo);
  const bonus = 1 + Math.min(P.comboCap, P.combo * 0.05);
  const range = c.reach * P.reachMult;
  { const Q = P, vj = P._vj, an = P.angle, ya = new Set(), dm = c.dmg * mult * bonus, da = q => { if (Q.dead || Q._vj !== vj || Q.c !== c) return; coneYa = ya; coneHasta = q; try { coneHit(range, c.arc, dm, c.knock, Q.strumFull, an); } finally { coneYa = null; } };
    da(0.3); later(0.05, () => da(0.5)); later(0.1, () => da(0.75)); later(0.16, () => da(1)); }   // cada uno recibe el golpe cuando le llega la onda
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: P.strumFull ? TAU : c.arc, range, t: 0, life: 0.35, style: 'strum', perfect: quality === 'perfect', fallo: quality === 'miss' });
  if (label) addText(P.x, P.y - 34, label + (quality === 'perfect' && P.combo > 1 ? ` x${P.combo}` : ''), col, quality === 'perfect' ? 17 : 13, true, 0.6);
  stats.shots++;
  P.recoil = 1;
  sfx('strum', quality);
}
function timingQuality(t) {
  const bl = beatLen();
  const ph = ((t % bl) + bl) % bl;
  const d = Math.min(ph, bl - ph);
  if (d <= P.perfectWin) return 'perfect';
  if (d <= P.perfectWin * 2) return 'good';
  return 'miss';
}

// =============================================================== habilidades (clic derecho / Espacio)
function moveDir() {
  let mx = 0, my = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  if (!mx && !my) { mx = Math.cos(P.angle); my = Math.sin(P.angle); }
  const l = Math.hypot(mx, my);
  return { x: mx / l, y: my / l };
}
function useAbility() {
  evoAbilityHook();
  if (P && P.c.id === 'mercenario' && state === 'playing') { Fulgor.cast(P,0); P.mode = P.mode === 'pistolas' ? 'katanas' : 'pistolas'; P.fireCd = 0.1; rfx({ k: 'gesto', g: P.mode, x: P.x, y: P.y, q: P, life: 0.42 }); addText(P.x, P.y - 40, P.mode === 'katanas' ? 'Katanas' : 'Pistolas', P.c.color, 16, true, 0.7); sfx('reload'); return; }
  if (P && P.c.id === 'forjadora' && state === 'playing') { if (!P.forgeHold) P.forgeHold = { t: 0 }; return; }   // toque = crear, mantener 2 s = menú
  if (P && P.c.id === 'mancha' && state === 'playing') { P.diveHold = true; rzSeco(P); return; }   // mantener para bucear en la pintura
  if (P && ((P.c.id === 'aracnido' && !skOf(P)) || P.c.id === 'capitan') && state === 'playing' && !P.zip) { Fulgor.cast(P,0); webAttach(); return; }   // mantener para balancearse
  if (P && P.c.id === 'gloton' && state === 'playing') { Fulgor.cast(P,0); P.inhale = true; return; }   // mantener para aspirar
  if (P && P.c.id === 'minero' && state === 'playing') { Fulgor.cast(P,0); P.building = true; P.buildT = 0; return; }   // mantener para construir
  if (P && P.c.id === 'tahur' && P.slotSpin) return;
  if (P && P.c.id === 'topo' && state === 'playing' && !(P.abCd > 0)) { P.abCd = abilityCd(); Fulgor.cast(P,0); if (P.burrow) moleEmerge(false); else moleDig(); return; }
  if (state !== 'playing' || !P || P.abCd > 0 || P.dash || P.breath || P.solo || P.rush || P.windup) return;
  const id = P.c.id;
  if (id === 'centella') { if (P.instantCharge) { P.spinCharge = { t: 6 }; releaseAbility(); return; } if (!P.spinCharge) P.spinCharge = { t: 0 }; return; }   // se carga mientras mantienes
  P.abCd = abilityCd();
  stats.abilities++;
  if (id !== 'karateka') voiceFor('a');   // el karateka solo dice «¡Hadouken!» cuando lanza la bola
  withAnim(0, abilityBody);   // el gesto y, en el momento del golpe, el efecto
}
function abilityBody() {
  if(P.c.id!=='guerrero') Fulgor.cast(P,0);
  const id = P.c.id;
  if (P.abRevive) { heal(P.maxHp * 0.06 * P.abRevive); P.shield = Math.max(P.shield || 0, 0.5); }
  const m = mouseWorld();
  const skd = skOf(P); if (skd && skd.ab) { skd.ab(); return; }   // skins (108-skins.js)
  if (id === 'reyhielo') { const t = H.aim(380), R = 150; for (const e of enemies) if (!e.dead && d2(e.x, e.y, t.x, t.y) < (R + e.r) ** 2) { const T = (e.type === 'jefe' ? 1.2 : 3) * (P.prisonLong || 1); e.frozen = T; stun(e, T); damageEnemy(e, 25 * P.wDmg); if (P.freezeHeal) heal(P.maxHp * 0.02); } rings.push({ x: t.x, y: t.y, r: 0, max: R, t: 0, life: 0.4, color: '#bae6fd' }); for (let k = 0; k < 6; k++) zones.push({ type: 'icespike', x: t.x + rand(-R, R) * 0.7, y: t.y + rand(-R, R) * 0.7, r: 40, t: 0, life: 1 }); sfx('frost'); }
  else if (id === 'gunter') {
    if (P.orga > 0) { for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < 500 * 500) { e.x += (P.x - e.x) * 0.75; e.y += (P.y - e.y) * 0.75; } later(0.25, () => H.nova(240, 120, '#facc15', 1.2)); rings.push({ x: P.x, y: P.y, r: 500, max: 0, t: 0, life: 0.3, color: '#facc15' }); H.say('Gravedad cósmica', '#fde047'); }
    else { const x = P.x + Math.cos(P.angle) * 30, y = P.y + Math.sin(P.angle) * 30; zones.push({ type: 'egg', x, y, r: 12, t: 0, life: 0.7 }); later(0.7, () => { for (let k = 0; k < (P.kittens || 1); k++) spawnKitten(x + k * 18, y); burst(x, y, '#fef3c7', 10, 140, 3); sfx('pickup'); }); }
  }
  else if (id === 'lich') { const k = P.wellPow || 1; zones.push({ type: 'evoz', x: H.aim(380).x, y: H.aim(380).y, r: 140 * k, t: 0, life: 6 + (k - 1) * 10, tick: 0, dps: 45 * P.wDmg, col: '#22c55e', slow: 0.6, follow: false, fx: 'greenfire' }); sfx('magic'); }
  else if (id === 'tron') { const sx = P.x, sy = P.y; H.dash(260, 50, '#22d3ee'); tzSalto(sx, sy); }
  else if (id === 'dio') { diKnivesFx(P); H.volley(7 + (P.knivesMore || 0), 22, '#e5e7eb', 'knife', 0.9, 900, { hitsLeft: 3, za: P.tstop > 0 }); }
  else if (id === 'capitan' && P.titan > 0) titanGrab();   // en forma de titán: agarra a un enemigo y lo lanza
  else if (id === 'doraemon') drDoor();
  else if (id === 'josuke') jsRushStart();
  else if (AIX[id]) AIX[id].ab();   // IA nuevas (96-ias.js y sus módulos)
  else if (id === 'claude') { const k = P.toolI || 0; P.toolI = (k + 1) % 4; claudeTool(k); }
  else if (id === 'chatgpt') { H.clones(P.moreHallu ? 4 : 2, 6 + (P.halluLong || 0)); for (const a of allies) if (a.clone && a.c === P.c) a.hallu = true; gtHalluFx(P); addText(P.x, P.y - 50, 'Alucinando…', '#6ee7b7', 15, true, 0.9); }
  else if (id === 'duo') { const R = 300 * (P.yellPow || 1); for (const e of coneHit(R, 1.3, 20 * P.wDmg, 30, false)) { stun(e, 2 + ((P.yellPow || 1) - 1) * 2); } slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.3, range: R, t: 0, life: 0.35, style: 'shock', color: '#58cc02' }); sfx('whistle'); }   // las notificaciones y campanas las dibuja 51-duo.js
  else if (id === 'vegeta') { const big = P.ssjBlue ? 1.6 : 1; bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle, 520, 90 * P.wDmg, { life: 1.4, r: 20 * big, color: P.ssjBlue ? '#38bdf8' : '#93c5fd', knock: 20, style: 'hadou', boom: { r: 150 * big, k: 1.5 } }); vgBigBangCast(P); sfx('zap'); }
  else if (id === 'mecamaru') { const t = H.aim(450); mmDrop(t.x, t.y); later(0.8, () => { explosionAt(t.x, t.y, 80 * P.wDmg, 120, '#8b7355'); game.shake = Math.max(game.shake, 8);
      const mine = zones.filter(z => z.o === P && z.type === 'eng' && z.robot).sort((a, b) => b.t - a.t); if (mine.length >= (P.robotMax || 2)) mine[0].life = mine[0].t;
      zones.push({ type: 'eng', kind: 'sentry', robot: true, lvl: 2, x: t.x, y: t.y, r: 18, t: 0, life: 12 * (P.robotLong || 1), cd: 0, ang: P.angle, rk: 0, mini: true }); }); }
  else if (id === 'broly') { H.charge(340 * (P.chargePow || 1), 70, '#4ade80', { onEnd: () => { H.nova(140, 40, '#4ade80', 1 + ((P.chargePow || 1) - 1) * 2.5); if (P.brolyBeam) brolyBeam(); } }); }
  else if (id === 'balatro') playHand(false);
  else if (id === 'madeline') { const sx = P.x, sy = P.y; H.dash(220 * (P.dashPow || 1), 30 * (P.dashPow || 1), '#f9a8d4'); if (P.dashBoom) explosionAt(P.x, P.y, 40 * P.wDmg, 90, '#f9a8d4', true); mlDash(P, sx, sy);   // siluetas, destello y polvo (86-madeline.js)
      if (P.dash2 && !P.dashSpare) { P.dashSpare = true; P.abCd = 0.15; } else P.dashSpare = false; }
  else if (id === 'miku') { const k = P.leekPow || 1; coneHit(160 * k, TAU, 45 * k * P.wDmg, 60, true).forEach(e => stun(e, 0.6));   // como H.nova, sin los aros genéricos: el puerro lo dibuja 57-miku.js
    zones.push({ type: 'leekspin', x: P.x, y: P.y, r: 160 * k, t: 0, life: 0.5, follow: true }); }
  else if (id === 'peacemaker') { const k = P.helmetPow || 1; for (const e of coneHit(300 * k, 1.1, 40 * P.wDmg, 160, false)) if (k > 1) stun(e, 1); pmBoom(P, 300 * k, 1.1); sfx('boom'); }
  else if (id === 'kai') { const sx = P.x, sy = P.y; kaDashFx(P); H.dash(260 * (P.trailPow || 1), 50, '#f97316'); for (let k = 0; k <= 6; k++) { const f = k / 6; zones.push({ type: 'trail', x: sx + (P.x - sx) * f, y: sy + (P.y - sy) * f, r: 30, t: 0, life: 3, tick: 0, dps: 40 * P.wDmg }); } }
  else if (id === 'cole') { const R = 190 * (P.quakePow || 1); for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, 55 * P.wDmg); stun(e, 1.2); } cnQuakeFx(P, R); zones.push({ type: 'cracks', x: P.x, y: P.y, r: R, t: 0, life: 4, ang: Math.random() * TAU, seed: Math.random() * 100 }); game.shake = Math.max(game.shake, 14); sfx('boom'); }
  else if (id === 'jay') jyChain(5 + (P.jayMore || 0), 45);   // mismo daño que H.bolts; rayo en cadena (56-ninjago.js)
  else if (id === 'zane') { znRainFx(P); for (let k = 0; k < 10; k++) { const a = P.angle + k * TAU / 10; bulletOut(P.x, P.y, a, 620, 22 * P.wDmg, { life: 0.8, hitsLeft: 2, r: 7, color: '#bae6fd', knock: 4, style: 'ice', chill: 25 }); } sfx('frost'); }
  else if (id === 'subaru') {   // ventana para regresar de la muerte
    P.parryT = 1 + (P.parryLong || 0); rings.push({ x: P.x, y: P.y, r: 0, max: 50, t: 0, life: 0.4, color: '#a855f7' }); sfx('ready');
  } else if (id === 'enten') {
    P.entenBoost = 5 + (P.entenLong || 0); sfx('magic');   // los peces los dibuja 92-enten.js
  } else if (id === 'glacial') {   // clon de hielo y salto atrás
    zones.push({ type: 'iceclone', x: P.x, y: P.y, r: 22, t: 0, life: 5, ang: P.angle, got: [] });
    const a = P.angle + Math.PI; const { x: tx, y: ty } = chqRecula(P, P.x + Math.cos(a) * 200, P.y + Math.sin(a) * 200);
    for (let k = 0; k < 10; k++) { const f = k / 10; particles.push({ x: P.x + (tx - P.x) * f, y: P.y + (ty - P.y) * f, vx: 0, vy: 0, t: 0, life: 0.4, color: '#bae6fd', size: 5 }); }
    P.x = clamp(tx, P.r, WORLD.w - P.r); P.y = clamp(ty, P.r, WORLD.h - P.r); P.heat = 0; P.overheat = false; sfx('frost');
  } else if (id === 'ingeniero') {   // construir el siguiente edificio
    const k = P.engNext || 0; P.engNext = (k + 1) % 3; engBuild(k, m);
  } else if (id === 'ritmo') {
    P.song = P.song === 1 ? 0 : 1; luSwitchFx(P); addText(P.x, P.y - 44, P.song ? '♪ Velocidad' : '♪ Curación', P.song ? '#facc15' : '#4ade80', 16, true, 0.8); rings.push({ x: P.x, y: P.y, r: 0, max: 80, t: 0, life: 0.35, color: P.song ? '#facc15' : '#4ade80' }); sfx('pickup');
  } else if (id === 'escudera') {   // golpe de escudo
    H.shield(1); H.charge(260, 45, '#f97316', { stun: P.bashStun || 1.2, onEnd: () => { H.stun(90, P.bashStun || 1.2, '#f97316'); if (P.bashHeal) heal(P.maxHp * 0.15); if (P.bashHealAll) { healAround(P.x, P.y, 300, 15 + P.maxHp * 0.08, '#fbbf24'); zones.push({ type: 'healpulse', x: P.x, y: P.y, r: 300, t: 0, life: 0.55, follow: true }); } } }); game.shake = Math.max(game.shake, 6);
  } else if (id === 'bola') {
    P.hball = 6 + (P.rollLong || 0); H.shield(1); rings.push({ x: P.x, y: P.y, r: 0, max: 60, t: 0, life: 0.3, color: '#94a3b8' }); sfx('dash');
  } else if (id === 'estrella') {
    bulletOut(P.x, P.y, P.angle, 780, 45 * (P.shieldPow || 1) * P.wDmg, { life: 3, hitsLeft: 999, r: 15, color: '#3b82f6', knock: 25, style: 'cshield', homing: P.shieldSeek ? 6 : 0, boomer: true, dist: 0, range: 420 * (P.shieldPow > 1 ? 1.2 : 1), bounces: 4 }); sfx('dash');
    if (P.capUlt > 0) P.abCd = 0.4;
  } else if (id === 'golem') {
    const R = 170 * (P.stompR || 1); for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, 60 * P.wDmg); stun(e, 1); }
    zones.push({ type: 'cracks', x: P.x, y: P.y, r: R, t: 0, life: 4, ang: Math.random() * TAU, seed: Math.random() * 100 }); goStomp(P, R); game.shake = Math.max(game.shake, 14); sfx('boom');   // pilares de piedra (73-golem.js)
  } else if (id === 'mechakaiju') {
    const hp = (400 + P.level * 25) * (P.hexPow || 1); zones.push({ type: 'bubble', shell: true, hex: true, follow: true, x: P.x, y: P.y, r: 95, t: 0, life: 4 + ((P.hexPow || 1) - 1) * 2, tick: 0, hp, maxHp: hp, seed: Math.random() * 6 }); sfx('magic');
  } else if (id === 'angel') {   // ángel de la guarda
    const T = beamTarget(P), sx = P.x, sy = P.y; let tx, ty;
    if (T && T !== P) { const dx = T.x - sx, dy = T.y - sy, d = Math.hypot(dx, dy) || 1, k = Math.max(0, d - 40) / d; tx = sx + dx * k; ty = sy + dy * k; }
    else { const t = H.aim(330); const q = chqRecula(P, t.x, t.y); tx = q.x; ty = q.y; }
    P.x = clamp(tx, P.r, WORLD.w - P.r); P.y = clamp(ty, P.r, WORLD.h - P.r); P.hurtCd = Math.max(P.hurtCd || 0, 0.4); if (P.gaShield) H.shield(1);
    agFly(sx, sy, P.x, P.y); sfx('dash');   // estela dorada con plumas (65-angel.js)
  } else if (id === 'medico') {   // sierra de huesos
    const hit = coneHit(95 * P.reachMult, 1.6, 70 * P.wDmg, 25, false);
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.6, range: 95, t: 0.05, life: 0.27, style: 'blade', flip: 1, follow: true });
    if (hit.length) { heal(6 * hit.length); if (!ultLocked(P)) P.ult = Math.min(1, P.ult + 0.04 * hit.length * P.ultMult); }
    mdSaw(P, hit); sfx('saw');
  } else if (id === 'recluta') {
    const a = P.angle, len = 150 * P.wallLen;
    const cx = P.x + Math.cos(a) * 75, cy = P.y + Math.sin(a) * 75, px = -Math.sin(a), py = Math.cos(a);
    walls.push({ x1: cx - px * len / 2, y1: cy - py * len / 2, x2: cx + px * len / 2, y2: cy + py * len / 2, t: 0, life: 7 + P.wallLife });
    burst(cx, cy, '#a16207', 12, 160, 4);
    sfx('wall');
  } else if (id === 'escopetera') {
    const d = moveDir();
    P.dash = { t: 0.42, vx: d.x * 650, vy: d.y * 650, hit: [], dmg: 25 * P.wDmg, knock: 60, charge: true, col: '#fb923c', stun: 0.6, carry: [] }; P.hurtCd = Math.max(P.hurtCd || 0, 0.5);
    gpArranca(d); sfx('dash');
  } else if (id === 'mago') {
    const n = 8 + P.stormExtra;
    const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 700 * 700).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y));
    for (let i = 0; i < n; i++) {
      const e = list[i % Math.max(1, list.length)];
      const fx = e ? e.x : P.x + rand(-250, 250), fy = e ? e.y : P.y + rand(-250, 250);
      later(i * 0.08, () => { const tx = e && !e.dead ? e.x : fx, ty = e && !e.dead ? e.y : fy; lightningAt(tx, ty, 30); });
    }
    rings.push({ x: P.x, y: P.y, r: 0, max: 120, t: 0, life: 0.4, color: '#c4b5fd' });
  } else if (id === 'kaiju') {
    gzAbility();   // aliento atómico (o sangre de Shin) según el estilo (84-godzilla.js)
  } else if (id === 'rockera') {
    P.solo = { t: 5 + P.soloExtra, noteT: 0, ang: P.angle, i: 0 };
    addText(P.x, P.y - 44, '¡SOLO!', '#f472b6', 22, true, 1);
  } else if (id === 'mono') {
    rfx({ k: 'gesto', g: 'dardos', x: P.x, y: P.y, q: P, life: 0.7 });
    P.tripleT = 5 + P.tripleExtra;
    addText(P.x, P.y - 40, '¡Triple dardo!', P.c.color, 17, true);
    sfx('dart');
  } else if (id === 'sombra') {
    zones.push({ type: 'smoke', x: P.x, y: P.y, r: 170 * P.smokeMult, t: 0, life: 4 + P.smokeMult * 1.5, tick: 0 });
    sfx('smoke');
  } else if (id === 'tinta') {
    stats.abilities--;
    P.shotIdx = (P.shotIdx + 1) % INK_SHOTS.length;
    P.fireCd = Math.min(P.fireCd, 0.1);
    const s = INK_SHOTS[P.shotIdx];
    addText(P.x, P.y - 40, s.name, s.color, 17, true, 0.7);
    sfx('reload');
  } else if (id === 'caballerito') {
    bulletOut(P.x, P.y, P.angle, 720, 45 * P.soulMult * P.wDmg, { life: 1.0, hitsLeft: 999, r: 15 * (1 + (P.soulMult - 1) * 0.5), color: '#e0e7ff', knock: 18, style: 'chsoul' });
    if (P.soulShield) P.shield = Math.max(P.shield, 1.5);
    sfx('magic');
  } else if (id === 'espina') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k = Math.min(d, 450) / d;
    zones.push({ type: 'spikes', x: P.x + dx * k, y: P.y + dy * k, r: 110 * P.trapMult, t: 0, life: 6, tick: 0, dps: 40 * P.trapMult });
    sfx('wall');
  } else if (id === 'chef') {
    const hit = coneHit(115 * P.reachMult, 2.1, 40 * P.panMult * P.wDmg, 40, false);
    for (const e of hit) stun(e, P.panStun); cfGolpes(hit);
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 2.1, range: 115 * P.reachMult, t: 0, life: 0.25, style: 'pan', follow: true });
    healAround(P.x, P.y, 260, 12 + P.level * 1.5 + P.maxHp * 0.05, '#fbbf24');
    sfx('pan');
  } else if (id === 'forjadora_old') {
    P.constructIdx = (P.constructIdx + 1) % 2;
    if (P.constructIdx === 1) { P.saw = { t: 5, x: P.x + Math.cos(P.angle) * 60, y: P.y + Math.sin(P.angle) * 60, tick: 0, rot: 0 }; addText(P.x, P.y - 40, 'Sierra gigante', '#4ade80', 16, true); }
    else {
      for (let k = 0; k < 4; k++) bulletOut(P.x, P.y, P.angle + (k - 1.5) * 0.35, 520, 40 * P.wDmg, { life: 2.5, r: 7, color: '#4ade80', knock: 10, style: 'missile', homing: 5, boom: { r: 75, k: 1 } });
      addText(P.x, P.y - 40, 'Misiles', '#4ade80', 16, true);
    }
    sfx('magic');
  } else if (id === 'titan') {
    P.dash = { t: 0.35, vx: Math.cos(P.angle) * 1100, vy: Math.sin(P.angle) * 1100, hit: [], dmg: 45 * P.wDmg, knock: 80 };
    sfx('dash');
  } else if (id === 'jardinero') {
    const n = 8 + P.fanExtra;
    for (let i = 0; i < n; i++) sproutBullet(P.x, P.y, P.angle - 0.7 + 1.4 * i / (n - 1), 480, 7 * P.wDmg, { life: 3, boomer: true, range: 300, dist: 0, hitsLeft: 999 });
    sfx('whistle'); jdWhistle(P);
  } else if (id === 'cazador') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k = Math.min(d, 450) / d;
    const nx = P.x + dx * k, ny = P.y + dy * k;
    zones.push({ type: 'net', x: nx, y: ny, r: 120, t: 0, life: 4, tick: 0, ox: P.x, oy: P.y });
    later(0.16, () => ytNetLand(nx, ny, 120));
    sfx('throw');
  } else if (id === 'acechador') {
    P.stealth = 5 + P.stealthExtra + (synHas(P, 'map:nave') ? 5 : 0);
    burst(P.x, P.y, '#c084fc', 16, 160, 3);
  } else if (id === 'guerrero') {
    P.abCd = 0; stats.abilities--;
    if (!P.kiCharge) { P.kiCharge = { t: 0 }; if (P === me) kiChargeSound(true); voiceFor('k'); }   // «kaaame… haaame…»
  } else if (id === 'prodigio') {
    coneHit(240 * P.rangeMult, 1.3, 110 * P.wDmg, 70, false);
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.3, range: 240 * P.rangeMult, t: 0, life: 0.35, style: 'deku' });
    if (!P.noSelfDmg) P.hp = Math.max(1, P.hp - 8);
    game.shake = Math.max(game.shake, 10);
    sfx('boom');
  } else if (id === 'explorador') {
    coneHit(130 * P.reachMult, TAU, P.c.dmg * 1.6 * P.wDmg, 30, true);
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU * 0.98, range: 130 * P.reachMult, t: 0, life: 0.35, style: 'blade', flip: 1, follow: true });
    sfx('sword');
  } else if (id === 'shinobi') {
    const n = 3 + P.cloneExtra;
    for (let k = 0; k < n; k++) {
      const a = k * TAU / n, x = clamp(P.x + Math.cos(a) * 60, 20, WORLD.w - 20), y = clamp(P.y + Math.sin(a) * 60, 20, WORLD.h - 20);
      allies.push({ c: P.c, x, y, r: P.c.r, hp: 40, maxHp: 40, t: P.cloneLong ? 14 : 8, angle: P.angle, fireCd: 0.2, hurtCd: 0, swing: 1, recoil: 0, clone: true });
      zcPuf(x, y);
    }
    sfx('smoke');
  } else if (id === 'tronador') {
    P.thorBeam = 2.5; P.thorT = 0; sfx('zap');
  } else if (id === 'armadura') {
    for (let k = 0; k < 6 + P.missileExtra; k++) bulletOut(P.x, P.y, P.angle + (k - 2.5) * 0.3, 520, 30 * P.wDmg, { life: 2.5, r: 6, color: '#ef4444', knock: 8, style: 'missile', homing: 5, boom: { r: 60, k: 0.8 } });
    sfx('throw');
  } else if (id === 'elastico') {
    P.gatling = Math.max(P.gatling, 2.5);
  } else if (id === 'motosierra') {
    P.spinSaw = { t: 2.5, tick: 0, rot: 0 };
    sfx('saw');
  } else if (id === 'cadena') {
    bulletOut(P.x, P.y, P.angle, 900, 25 * P.wDmg, { life: 0.55, hitsLeft: 1, r: 8, color: '#fca5a5', knock: 0, style: 'chain', pull: true, ox: P.x, oy: P.y });
    sfx('throw');
  } else if (id === 'escarcha') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k = Math.min(d, 450) / d;
    zones.push({ type: 'ice', x: P.x + dx * k, y: P.y + dy * k, r: 120, t: 0, life: 5, tick: 0 });
    sfx('zap');
  } else if (id === 'hechicero') {
    const ox = P.x, oy = P.y;
    rings.push({ x: ox, y: oy, r: 0, max: 60, t: 0, life: 0.4, color: '#f0abfc' });
    P.x = clamp(m.x, P.r, WORLD.w - P.r); P.y = clamp(m.y, P.r, WORLD.h - P.r);
    if (game.arena) keepInArena(P, game.arena);
    pushOutSolids(P);
    rings.push({ x: P.x, y: P.y, r: 0, max: 60, t: 0, life: 0.4, color: '#e879f9' });
    const pa = { type: 'portal', x: ox, y: oy, r: 30, t: 0, life: 8, tick: 0 }, pb = { type: 'portal', x: P.x, y: P.y, r: 30, t: 0, life: 8, tick: 0 };
    pa.to = pb; pb.to = pa; zones.push(pa, pb);
    P.portalCd = 1;
    if (P.portalBoom) explosionAt(P.x, P.y, 50 * P.wDmg, 110, '#e879f9');
    sfx('magic');
  } else if (id === 'espadachin') {
    bulletOut(P.x, P.y, P.angle, 600, 45 * P.fireMult * P.wDmg, { life: 1, r: 11, color: '#f97316', knock: 10, style: 'fire', boom: { r: 80 * (1 + (P.fireMult - 1) * 0.5), k: 1 }, burn: 10 });
    sfx('throw');
  } else if (id === 'velocista') {
    const d = moveDir(), x0 = P.x, y0 = P.y;
    P.x = clamp(P.x + d.x * 230, P.r, WORLD.w - P.r); P.y = clamp(P.y + d.y * 230, P.r, WORLD.h - P.r);
    if (game.arena) keepInArena(P, game.arena);
    pushOutSolids(P);
    for (let k = 0; k < 5; k++) { const f = k / 5; ghosts.push({ x: x0 + (P.x - x0) * f, y: y0 + (P.y - y0) * f, a: P.angle, t: 0, life: 0.35 + f * 0.15 }); }
    ghosts.push({ line: true, o: P, x: x0, y: y0, x2: P.x, y2: P.y, t: 0, life: 0.4 });
    P.hurtCd = Math.max(P.hurtCd, 0.2);
    if (P.blinkBomb) later(0.4, () => explosionAt(x0, y0, 60 * P.wDmg, 110, '#84cc16'));
    sfx('dash');
  } else if (id === 'paladin') {
    if (P.barrier > 0) P.barrier = 0;
    else if (P.barrierHp > (500 + P.barrierExtra) * 0.25) P.barrier = 1e9;
    else addText(P.x, P.y - 40, 'Escudo recargándose…', '#7dd3fc', 13, true, 0.7);
    sfx('wall');
  } else if (id === 'tahur') {
    startSlot(1, false);
  } else if (id === 'giro') {
    P.orbitYo = { t: 5, ang: 0, tick: 0 }; sfx('boomer');
  } else if (id === 'infinito') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 380) / d;
    zones.push({ type: 'blue', x: P.x + dx * k2, y: P.y + dy * k2, r: 60, t: 0, life: 2.5, tick: 0 });
    sfx('charge', 0.8);
  } else if (id === 'taladro') {
    P.rush = { t: 0.55, total: 0.55, hitT: new Map(), dmg: 55, color: '#ef4444', speed: 950, drill: true };
    sfx('saw'); sfx('dash');
  } else if (id === 'caos') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 420) / d, x0 = P.x, y0 = P.y;
    P.x = clamp(P.x + dx * k2, P.r, WORLD.w - P.r); P.y = clamp(P.y + dy * k2, P.r, WORLD.h - P.r); pushOutSolids(P);
    ghosts.push({ line: true, o: P, x: x0, y: y0, x2: P.x, y2: P.y, t: 0, life: 0.3 });
    rings.push({ x: x0, y: y0, r: 0, max: 70, t: 0, life: 0.35, color: '#fde047' }); rings.push({ x: P.x, y: P.y, r: 0, max: 70, t: 0, life: 0.35, color: '#facc15' });
    P.chaosSlow = 2 + (P.chaosLong || 0); P.hurtCd = Math.max(P.hurtCd, 0.4);
    addText(P.x, P.y - 44, '¡Control del caos!', '#fde047', 16, true, 0.8); sfx('magic');
  } else if (id === 'come') {
    P.rush = { t: 0.35, total: 0.35, hitT: new Map(), dmg: 40, color: '#facc15', speed: 950 };
    kfx({ k: 'nmpuntos', x: P.x, y: P.y, a: P.angle, life: 0.75, q: P }); sfx('bite');
  } else if (id === 'remolino') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 350) / d;
    zones.push({ type: 'tnt', x: P.x + dx * k2, y: P.y + dy * k2, sx: P.x + Math.cos(P.angle) * 22, sy: P.y + Math.sin(P.angle) * 22, r: 18, t: 0, life: 3, tick: 0, pow: P.tntPow || 1, count: true });
    sfx('throw');
  } else if (id === 'espartano') {
    axeAbility();
  } else if (id === 'hermano') {
    clapSwap(m.x, m.y);
    if (synHas(P, 'amigos')) { const o = synPartners(P, ['boxeador'])[0]; if (o) { const tx = P.x, ty = P.y; P.x = o.x; P.y = o.y; o.x = tx; o.y = ty; addText(P.x, P.y - 50, '¡Boogie woogie!', '#fde68a', 16, true, 0.9); } }
  } else if (id === 'omni') {
    omniTransform();
  } else if (id === 'garras') {
    P.rush = { t: 0.4, total: 0.4, hitT: new Map(), dmg: 55, color: '#e5e7eb', speed: 1000 }; sfx('claw'); sfx('dash');
  } else if (id === 'rayo') {
    P.rush = { t: 1, total: 1, hitT: new Map(), dmg: 60, color: '#ef4444', speed: 950, fire: true }; sfx('dash');
  } else if (id === 'esponja') {
    P.rush = { t: 0.35, total: 0.35, hitT: new Map(), dmg: 55, color: '#fde047', speed: 900, karate: true }; addText(P.x, P.y - 44, '¡Hi-yah!', '#fde047', 18, true, 0.7); sfx('punch');
  } else if (id === 'verde') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 430) / d;
    P.jump = { t: 0.7, total: 0.7, sx: P.x, sy: P.y, tx: clamp(P.x + dx * k2, P.r, WORLD.w - P.r), ty: clamp(P.y + dy * k2, P.r, WORLD.h - P.r) }; sfx('whistle');
  } else if (id === 'impostor') {
    impostorVent();
  } else if (id === 'isaac') {
    zones.push({ type: 'ibomb', x: P.x, y: P.y, r: 14, t: 0, life: 1.2, tick: 0 }); sfx('throw');
  } else if (id === 'thanos') {
    thanosBeam();
  } else if (id === 'blaster') {
    blasterBlitz();
  } else if (id === 'proyector') {
    projDash();
  } else if (id === 'tusk') {
    tuskAbility();
  } else if (id === 'gyro') {
    gyroAbility();
  } else if (id === 'sonrisa') {
    const n = 3 + (P.subExtra || 0);
    for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.7, x = P.x + Math.cos(a) * 60, y = P.y + Math.sin(a) * 60; later(k * 0.12, () => spawnSubdito(x, y)); }
    addText(P.x, P.y - 50, '¡A mí, humanos!', '#fde047', 16, true, 0.9); sfx('magic');
  } else if (id === 'aura') {
    auraPose();
  } else if (id === 'furia') {
    P.flyF = 3 * (P.flyLongF || 1) * (synHas(P, 'map:barco') ? 2 : 1); sfx('dash'); sfx('whistle');
  } else if (id === 'coloso') {
    if (P.war > 0) { const a = P.angle; zones.push({ type: 'pball', x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 30, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, r: 16, t: 0, life: 2.5, tick: 0 }); P.abCd = 1.2; sfx('charge', 0.4); }
    else { const R = 170 * (P.stompBig || 1); coneHit(R, TAU, 60 * P.wDmg, 50, true).forEach(e => stun(e, 1)); coStompFx(P); rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.45, color: '#94a3b8' }); burst(P.x, P.y, '#a8a29e', 20, 260, 5); game.shake = Math.max(game.shake, 12); sfx('boom'); }
  } else if (id === 'conejo') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 420) / d;
    P.tunnel = { t: 0.5, tx: clamp(P.x + dx * k2, P.r, WORLD.w - P.r), ty: clamp(P.y + dy * k2, P.r, WORLD.h - P.r) };
    moleHole(false); sfx('dig');
  } else if (id === 'aventurero') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 300) / d;
    P.jump = { t: 0.5, total: 0.5, sx: P.x, sy: P.y, tx: clamp(P.x + dx * k2, P.r, WORLD.w - P.r), ty: clamp(P.y + dy * k2, P.r, WORLD.h - P.r) };
    addText(P.x, P.y - 44, '¡A la aventura!', '#38bdf8', 15, true, 0.7); sfx('whistle');
  } else if (id === 'perrito') {
    bulletOut(P.x, P.y, P.angle, 950, 30 * P.wDmg, { life: 0.5, hitsLeft: 1, r: 10, color: '#f59e0b', knock: 0, style: 'arm', pull: true, ox: P.x, oy: P.y });
    sfx('throw');
  } else if (id === 'gema') {
    P.pbub = 3 + (P.bubLong || 0); sfx('magic');
  } else if (id === 'arrendajo') {
    const T = 1.3 * (P.cartLong || 1); P.rush = { t: T, total: T, hitT: new Map(), dmg: 50, color: '#f8fafc', speed: 760, cart: true }; sfx('dash');
  } else if (id === 'mapache') {
    P.windup = { t: P.fastDeath ? 0.05 : 0.5, total: 0.5, kind: 'punch', range: 210, arc: 0.9, dmg: 230 * (P.deathPow || 1) };
    addText(P.x, P.y - 44, '¡Puñetazo de la muerte!', '#fbbf24', 15, true, 0.8);
  } else if (id === 'cazaespectros') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 320) / d;
    zones.push({ type: 'gtrap', x: P.x + dx * k2, y: P.y + dy * k2, r: 140 * (P.trapBig || 1), t: 0, life: 3.2 + (P.trapBig > 1 ? 1 : 0), tick: 0 });
    sfx('throw');
  } else if (id === 'respiro') {
    P.rush = { t: 0.45, total: 0.45, hitT: new Map(), dmg: 45, color: '#38bdf8', speed: 980, water: true };
    sfx('dash'); sfx('whistle');
  } else if (id === 'capitan') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 430) / d;
    zipTo(P.x + dx * k2, P.y + dy * k2);
  } else if (id === 'verdugo') {
    chainsaw();
  } else if (id === 'huesos') {
    boneRow(P.angle);
  } else if (id === 'karateka') {
    karateMove();
  } else if (id === 'anima') {
    P.barrage = { t: 2.5 + (P.rushExtra || 0), acc: 0 };
    addText(P.x, P.y - 46, '¡¡RÁFAGA!!', '#e9d5ff', 20, true, 0.8);
  } else if (id === 'saltarin') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 320) / d;
    P.jump = { t: 0.55, total: 0.55, sx: P.x, sy: P.y, tx: clamp(P.x + dx * k2, P.r, WORLD.w - P.r), ty: clamp(P.y + dy * k2, P.r, WORLD.h - P.r) };
    sfx('whistle');
  } else if (id === 'cazadora') {
    P.ball = 4 * (P.ballLong || 1); P.r = 9; P.bombT = 0; sfx('dash');
  } else if (id === 'segador') {
    const R = 160 * P.reachMult;
    const hits = coneHit(R, TAU, P.c.dmg * 2 * P.wDmg, 20, true);
    P.hp = Math.min(P.maxHp, P.hp + hits.length * 3 * (P.reapHeal || 1));
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU * 0.98, range: R, t: 0, life: 0.4, style: 'blade', flip: 1, follow: true });
    sfx('sword'); sfx('whistle');
  } else if (id === 'paragon') {
    P.breath = { phase: 'fire', t: 2 * (P.eyeLong || 1), total: 2 * (P.eyeLong || 1), ang: P.angle, tick: 0, len: 0, mult: 0.75 * (P.eyeDmg || 1), wide: 0.45, pal: 'red', twin: true, eye: P.r * 0.55, maxLen: 1100 };
    sfx('beam', P.breath.total);
  } else if (id === 'psiquico') {
    const R = 280 * (P.tkBig || 1);
    for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < R * R) { e.carry = { t: 0.55, vx: Math.cos(P.angle) * 750, vy: Math.sin(P.angle) * 750 }; damageEnemy(e, 30 * P.wDmg * (P.tkBig || 1)); burst(e.x, e.y, '#c084fc', 5, 120, 3); }
    rfx({ k: 'pkteleq', x: P.x, y: P.y, a: P.angle, R, life: 1.05, q: P }); kfx({ k: 'pkaura', x: P.x, y: P.y, life: 0.95, q: P });
    addEmo(10); sfx('magic');
  } else if (id === 'embaucador') {
    const R = 300, dur = 4 * (P.confuseLong || 1);
    let n = 0; for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < R * R) { e.confuse = dur; n++; }
    rgTalkFx(P, ['¡Confiad en mí!', '¡Esto es un caso clarísimo!', '¡Tengo un plan!', '¡Soy un profesional!'][Math.floor(Math.random() * 4)]);
    sfx('whistle');
  } else if (id === 'cibernetico') {
    P.sande = (4 + (P.sandeExtra || 0)) * (P.sandeLong || 1); sfx('zap'); sfx('dash');
  } else if (id === 'visor') {
    opticBounce(); sfx('zap');
  } else if (id === 'triplet') {
    for (let k = 0; k < 3; k++) later(k * 0.35, () => {
      const R = 220 * (P.drumBig || 1);
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, 35 * P.wDmg); stun(e, 0.6); }
      tbGolpe(k, R);   // 162-alardes.js: el suelo hace de tambor
      game.shake = Math.max(game.shake, 5 + k * 1.5); sfx('kick'); sfx('punch');
    });
  } else if (id === 'cientifico') {
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k = Math.min(d, 420) / d;
    zones.push({ type: 'rift', x: P.x + dx * k, y: P.y + dy * k, r: 80 * (P.portalBig || 1), t: 0, life: 3 * (P.portalBig || 1), tick: 0 });
    sfx('magic');
  } else if (id === 'voltio') {
    vlBlades();   // Hoja metálica (104-voltio.js)
  } else if (id === 'demonio') {   // círculo infernal: salen diablillos que luchan contigo
    let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k = Math.min(d, 320) / d;
    const x = clamp(P.x + dx * k, 40, WORLD.w - 40), y = clamp(P.y + dy * k, 40, WORLD.h - 40);
    zones.push({ type: 'hellgate', x, y, r: 75, t: 0, life: 4.4, tick: 0, spawnT: 0.6, left: 5 + (P.impExtra || 0) });
    P.heat = 0; P.overheat = false;
    rings.push({ x, y, r: 0, max: 110, t: 0, life: 0.5, color: '#ef4444' });
    sfx('flame'); sfx('charge', 0.6);
  } else if (id === 'tirano') {   // lanza la espada girando: va y vuelve
    const n = P.saberCount || 1;
    for (let k = 0; k < n; k++) bulletOut(P.x, P.y, P.angle + (n > 1 ? (k - 0.5) * 0.35 : 0), 760, P.c.dmg * 1.5 * P.wDmg, { life: 4, hitsLeft: 999, r: 18, color: '#ef4444', knock: 12, boomer: true, range: 430 * P.reachMult, dist: 0, style: 'saberthrow' });
    sfx('saber'); sfx('throw');
  } else if (id === 'lobo') {     // aullido: hechiza a los enemigos cercanos
    const max = (P.packKing ? 24 : 12) + (P.charmExtra || 0), dur = 6 + (P.packKing ? 4 : 0);
    const list = enemies.filter(e => !e.dead && e.type !== 'jefe' && !(e.charm > 0) && d2(e.x, e.y, P.x, P.y) < 340 * 340).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y)).slice(0, max);
    for (const e of list) { e.charm = dur; e.charmO = P; e.charmTick = 0; burst(e.x, e.y, '#c084fc', 6, 120, 3); }
    rfx({ k: 'lbmanada', x: P.x, y: P.y, a: P.angle, life: 1.5 });
    addText(P.x, P.y - 44, list.length ? `¡${list.length} hechizados!` : '¡Auuu!', '#c4b5fd', 17, true);
    sfx('howl');
  } else if (id === 'pilota') {
    const d = P.mechOn ? { x: Math.cos(P.angle), y: Math.sin(P.angle) } : moveDir();
    if (P.mechOn) { P.dash = { t: 0.42, vx: d.x * 1050, vy: d.y * 1050, hit: [], dmg: 35 * P.wDmg, knock: 70 }; dvBoostFx(); sfx('dash'); sfx('mech'); }
    else { P.dash = { t: 0.22, vx: d.x * 900, vy: d.y * 900, hit: [], dmg: 0 }; P.abCd *= 0.5; sfx('dash'); }
  } else if (id === 'boxeador') {
    if (P.curse > 0) {   // forma maldita: flecha de fuego
      P.windup = { t: 1.1, total: 1.1, kind: 'arrow' };   // tarda en prepararla y no te puedes mover
      sfx('charge', 1.1);
    } else {
      const hits = coneHit(P.c.reach * P.reachMult * 1.2, P.c.arc, P.c.dmg * P.wDmg * 2, 30, false);
      if (hits.length) blackFlash(hits, P.c.dmg * P.wDmg * 8);
      slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.2, range: 100, t: 0, life: 0.22, style: 'punch', flip: 1, follow: true });
    }
  }
}

// Centella: al soltar, se lanza hacia el ratón; cuanto más cargó, más dura
function releaseAbility() {
  if (P && state !== 'playing' && (P.kiCharge || P.spinCharge || P.forgeHold)) P._suelta = true;   // se suelta con la partida parada (pausa, mejoras): sale en cuanto sigue
  if (P && P.projPlan) projRelease();
  if (P && P.diveHold) P.diveHold = false;
  if (P && P.web) { P.web = null; sfx('dash'); }
  if (P && P.inhale) P.inhale = false;
  if (P && P.building) P.building = false;
  if (P && P.forgeHold && state === 'playing') {     // Forjadora: al soltar rápido, crea el objeto elegido
    P.forgeHold = null;
    if (P.abCd > 0 || P.dash || P.windup) { addText(P.x, P.y - 40, 'Recargando…', '#94a3b8', 13, true, 0.6); return; }
    forgeCreate(P.forgeSel);
    return;
  }
  if (P && P.kiCharge && state === 'playing') {      // Guerrero: suelta la onda cargada
    const t = Math.min(3, P.kiCharge.t);
    P.kiCharge = null; if (P === me) kiChargeSound(false);
    voiceFor('kf');   // ¡HA!
    if (t < 0.2) return; Fulgor.cast(P,0);
    P.breath = { phase: 'fire', t: 1.6 + P.beamExtra, total: 1.6 + P.beamExtra, ang: P.angle, fixed: true, mult: 0.5 + t * 0.7, tick: 0, len: 0 };
    P.abCd = abilityCd(); stats.abilities++;
    sfx('beam', P.breath.total); game.shake = 8;
    return;
  }
  if (!P || !P.spinCharge || state !== 'playing') return;
  const t = Math.min(6, P.spinCharge.t);
  P.spinCharge = null;
  if (t < 0.15) return;
  Fulgor.cast(P,0); P.rush = { t: 0.5 + t * 0.4, total: 0.5 + t * 0.4, hitT: new Map() };
  P.abCd = abilityCd();
  stats.abilities++;
  rings.push({ x: P.x, y: P.y, r: 0, max: 80 + t * 15, t: 0, life: 0.3, color: '#facc15' });
  sfx('spin');
}

