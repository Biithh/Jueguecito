'use strict';
// =============================================================== Frieren (Frieren: más allá del final del viaje)
// Elfa maga de pelo blanco con dos coletas, orejas puntiagudas, pendientes rojos, capa blanca con ribete dorado y su
// bastón con la gema roja. Básico: Zoltraak (rayitos blancos que salen de un circulito mágico y atraviesan).
// Habilidad: magia defensiva (cúpula de hexágonos que protege al equipo, para las balas y aparta a los mobs).
// C: Zoltraak concentrado (círculo mágico grande y un rayo gordo en línea). Ulti: Campo de flores (la magia favorita
// de Frieren, la de las flores azules de Himmel): cura al equipo y círculos mágicos disparan Zoltraak desde el borde.
// Campos sincronizados: frDome, frField (objetos planos). `_fr` es local. Prefijo `fr`.
const FR_W = '241,245,255', FR_C = '125,211,252', FR_G = '250,204,21', FR_F = '147,197,253';
function frHash(i, s) { const h = Math.sin(i * 91.7 + s * 47.3) * 43758.5453; return h - Math.floor(h); }
function frCircle(g, x, y, R, rot, al, col, noStar) {   // círculo mágico: dos aros, marcas de runas y una estrella de 6 puntas
  efMandala(g, x, y, R, rot, al, !col || col === FR_W ? FR_C : col, noStar ? 'corona' : 'estrella');
}
function frFlower(g, x, y, s, rot) {   // flor azul de cinco pétalos (vista desde arriba)
  g.fillStyle = '#1e3a8a'; g.beginPath(); g.arc(x + s * 0.12, y + s * 0.15, s * 1.05, 0, TAU); g.globalAlpha *= 0.35; g.fill(); g.globalAlpha /= 0.35;   // sombra
  g.fillStyle = '#5b9bf8'; for (let i = 0; i < 5; i++) { const a = rot + i / 5 * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6, s * 0.55, s * 0.36, a, 0, TAU); g.fill(); }
  g.fillStyle = '#a5c8ff'; for (let i = 0; i < 5; i++) { const a = rot + i / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.5 - s * 0.08, y + Math.sin(a) * s * 0.5 - s * 0.1, s * 0.15, 0, TAU); g.fill(); }
  g.fillStyle = '#fde047'; g.beginPath(); g.arc(x, y, s * 0.26, 0, TAU); g.fill();
}

const FR_FSPR = [];
function frFlowerSpr(v) {   // flor pre-dibujada (3 giros) para no rehacer 12 trazados por flor y fotograma
  if (FR_FSPR[v]) return FR_FSPR[v];
  const c = document.createElement('canvas'); c.width = c.height = 52; const g = c.getContext('2d'); frFlower(g, 26, 26, 10, v * 0.42); return (FR_FSPR[v] = c);
}
// ---------------------------------------------------------------- ficha
function frHeroBack(g) {
  const r = g.r;
  for (const s of [-1, 1]) {   // dos coletas blancas atadas a los lados que se mecen por detrás
    fnCola(g, -r * 0.35, s * r * 0.68, -r * 1.2, s * r * 0.72, -r * 2.15, s * r * 1.2, r * 0.92, ['#eef1f8', '#a9b3cb', '#ffffff', '#4b5163'], s);
    ctx.save(); ctx.translate(-r * 0.5, s * r * 0.7); ctx.rotate(s * -0.06); hrect(-r * 0.09, -r * 0.3, r * 0.18, r * 0.6, '#3f2a1e', '#1c100a', 1, 2); hrect(-r * 0.05, -r * 0.24, r * 0.05, r * 0.4, '#7a5640'); ctx.restore();   // lazo oscuro
  }
  ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 1.05); ctx.quadraticCurveTo(-r * 1.15, -r * 1.25, -r * 1.25, 0); ctx.quadraticCurveTo(-r * 1.15, r * 1.25, r * 0.3, r * 1.05); ctx.closePath();   // capa blanca
  ctx.fillStyle = '#f1f3f8'; ctx.fill(); ctx.strokeStyle = '#7b8194'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(r * 0.15, -r * 0.98); ctx.quadraticCurveTo(-r * 1.05, -r * 1.12, -r * 1.12, 0); ctx.quadraticCurveTo(-r * 1.05, r * 1.12, r * 0.15, r * 0.98); ctx.stroke();   // ribete dorado
}
function frHeroWeapon(g) {   // bastón claro con la media luna dorada y la gema roja
  const r = g.r, k = g.rc * (2 - g.rc), b = k * 8; ctx.save(); ctx.rotate(-0.2 * k);   // estocada corta del bastón: la gema se enciende
  ctx.lineCap = 'round'; ctx.strokeStyle = '#4b3a2a'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.85); ctx.lineTo(r * 1.95 + b, r * 0.6); ctx.stroke();
  ctx.strokeStyle = '#e7dcc6'; ctx.lineWidth = 2.8; ctx.stroke();
  const hx = r * 2.15 + b, hy = r * 0.58;
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(hx, hy, r * 0.42, -2.3, 2.3); ctx.stroke(); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1; ctx.stroke();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.4 * k; { const z = 9 + 9 * k; ctx.drawImage(rkGlowSpr(k > 0.05 ? '255,190,170' : '239,68,68'), hx - z, hy - z, z * 2, z * 2); } ctx.restore();
  hcirc(hx, hy, r * 0.2, '#dc2626', '#450a0a', 1); hcirc(hx - 1, hy - 1, r * 0.07, '#fecaca');
  hhand(8 + b, r * 0.66, '#f6dcc8', '#a07a64', 3.8); ctx.restore(); hhand(2, -r * 0.78, '#f6dcc8', '#a07a64', 3.8);
}
function frHeroTop(g) {   // pelo blanco con raya, orejas de elfa y pendientes rojos
  const r = g.r;
  for (const s of [-1, 1]) {
    hpoly([[-r * 0.05, s * r * 0.78], [-r * 0.25, s * r * 1.75], [r * 0.38, s * r * 0.8]], '#f6dcc8', '#a07a64', 1.1); hpoly([[r * 0.02, s * r * 0.9], [-r * 0.15, s * r * 1.5], [r * 0.25, s * r * 0.9]], '#e8b9a0');   // oreja puntiaguda
    hcirc(r * 0.1, s * r * 1.08, 2.1, '#dc2626', '#450a0a', 0.8);   // pendiente
  }
  ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.97, 0.9, TAU - 0.9); ctx.quadraticCurveTo(r * 0.5, -r * 0.2, r * 0.62, 0); ctx.quadraticCurveTo(r * 0.5, r * 0.2, Math.cos(0.9) * r * 0.97 - r * 0.1, Math.sin(0.9) * r * 0.97); ctx.closePath();
  ctx.fillStyle = '#eceff6'; ctx.fill(); ctx.strokeStyle = '#7d859a'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = 'rgba(120,130,160,.28)'; ctx.beginPath(); ctx.arc(-r * 0.1, 0, r * 0.97, 0.9, TAU - 0.9); ctx.arc(-r * 0.25, r * 0.08, r * 0.8, TAU - 1.1, 1.1, true); ctx.fill();   // sombra abajo
  ctx.strokeStyle = 'rgba(125,133,154,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r * 0.5, 0); ctx.lineTo(-r * 0.35, 0); ctx.stroke();   // raya en medio
  ctx.strokeStyle = 'rgba(125,133,154,.5)'; ctx.lineWidth = 0.9;
  ctx.strokeStyle = 'rgba(125,133,154,.35)'; for (const s of [-1, 1]) for (const k of [0.05, -0.4]) { ctx.beginPath(); ctx.moveTo(r * k, s * r * 0.08); ctx.quadraticCurveTo(r * (k - 0.05), s * r * 0.55, r * (k - 0.3), s * r * 0.85); ctx.stroke(); }   // mechones hacia los lados
  for (const s of [-1, 1]) hpoly([[r * 0.42, s * r * 0.05], [r * 0.78, s * r * 0.2], [r * 0.5, s * r * 0.42]], '#eceff6', 'rgba(125,133,154,.6)', 0.8);   // flequillo
  hell(-r * 0.35, -r * 0.4, r * 0.3, r * 0.13, -0.5, 'rgba(255,255,255,.95)');
}
function frHeroFace(g) {
  const r = g.r;
  for (const s of [-1, 1]) { hell(r * 0.66, s * r * 0.33, r * 0.1, r * 0.15, 0, '#15803d'); hcirc(r * 0.63, s * r * 0.3, r * 0.04, '#fff'); }
}
HEROES.frieren = { head: '#f6dcc8', suit: '#f1f3f8', line: '#4b5163', fist: '#f6dcc8', back: frHeroBack, weapon: frHeroWeapon, top: frHeroTop, face: frHeroFace };

// ---------------------------------------------------------------- básico: Zoltraak
function frShoot() {
  if (P.fireCd > 0) return false;
  const c = P.c; P.fireCd = 1 / (c.fireRate * P.rateMult);
  const a = P.angle + rand(-c.spread, c.spread), ca = Math.cos(P.angle), sa = Math.sin(P.angle), x = P.x + ca * 36 - sa * 9, y = P.y + sa * 36 + ca * 9;
  bulletOut(x, y, a, c.bulletSpeed, c.dmg * P.wDmg, { style: 'frzolt', r: 5, life: c.range / c.bulletSpeed, hitsLeft: 2 + (P.frPierce || 0), knock: c.knock, color: '#f1f5ff' });
  rfx({ k: 'frmuzzle', x, y, a: P.angle, life: 0.22 }); P.recoil = 1; stats.shots++; sfx('frzolt'); return true;
}
AIB.frzolt = {
  draw(b, x, y, a) {
    const g = ctx, t = game.t, S = efEstHoja('frzolt', 256, (q, H) => {   // lanza de maná: punta afilada, cuerpo blanco y filo violeta que se deshilacha en la cola
      q.scale(H / 60, H / 60); const F = (w, x0, x1) => { q.beginPath(); q.moveTo(x1, 0); q.bezierCurveTo(x1 - 16, -w, x1 - 34, -w * 0.95, x0, -w * 0.12); q.lineTo(x0, w * 0.12); q.bezierCurveTo(x1 - 34, w * 0.95, x1 - 16, w, x1, 0); q.closePath(); q.fill(); };
      q.fillStyle = 'rgba(92,72,190,.55)'; F(9.5, -52, 27); q.fillStyle = '#b9b2ff'; F(7, -46, 25); q.fillStyle = '#ffffff'; F(4.4, -34, 23);
    });
    g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(FR_C), -46, -13, 70, 26); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(S, -40, -24 - 1.5 * Math.sin(t * 40), 72, 48 + 3 * Math.sin(t * 40));
    g.lineCap = 'round'; g.strokeStyle = '#efeaff'; g.lineWidth = 1.3; g.globalAlpha = 0.8; for (const s of [-1, 1]) { g.beginPath(); for (let k = 0; k <= 10; k++) { const X = 8 - k * 5; g.lineTo(X, s * Math.sin(X * 0.13 + t * 26) * (3 + k * 0.45)); } g.stroke(); }   // dos hilos de maná que la trenzan
    g.restore(); g.globalAlpha = 1;
  },
  hit(b, e) { const a = Math.atan2(b.vy, b.vx); rkSparks(e.x, e.y, 3, 240, FR_W, a, 0.6); rkRing(e.x, e.y, 3, e.r + 10, 0.18, 2, FR_C, 0); rfx({ k: 'frstar', x: e.x, y: e.y, life: 0.2, s: 10 }); },
};

// ---------------------------------------------------------------- habilidad: magia defensiva
function frDomeR(Q) { return 125 * ((Q || P).frBig ? 1.3 : 1); }
function frShield() {
  const L = 3 + (P.frLong ? 2 : 0); P.frDome = { t: L, L, id: Math.round(game.t * 1000) % 100000 };
  const R = frDomeR();
  for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < R * R) Q.shield = Math.max(Q.shield || 0, 1);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { const a = Math.atan2(e.y - P.y, e.x - P.x); e.x = P.x + Math.cos(a) * (R + e.r + 2); e.y = P.y + Math.sin(a) * (R + e.r + 2); stun(e, 0.4); }
  sfx('frdome');
}
function frTick(dt) {
  const d = P.frDome;
  if (d && d.t > -0.5) {
    d.t -= dt;
    if (d.t > 0) {
      const R = frDomeR();
      for (const b of ebullets) if (!b.dead && d2(b.x, b.y, P.x, P.y) < R * R) { b.dead = true; P.frBlk = ((P.frBlk | 0) + 1) % 1000; P.frBx = Math.round(b.x); P.frBy = Math.round(b.y); }
      for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { const a = Math.atan2(e.y - P.y, e.x - P.x); e.x = P.x + Math.cos(a) * (R + e.r); e.y = P.y + Math.sin(a) * (R + e.r); }
    }
  }
  const f = P.frField; if (!f || f.t <= -1) return; f.t -= dt; if (f.t <= 0) return;
  f.tick -= dt; if (f.tick > 0) return; f.tick = 0.5;
  healAround(f.x, f.y, f.R, 0, null, 0.015 * (P.frUltEvo ? 2 : 1));
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, f.x, f.y) < (f.R + e.r) ** 2) e.slow = Math.max(e.slow || 0, 0.6);
  const tg = enemies.filter(e => !e.dead && d2(e.x, e.y, f.x, f.y) < (f.R + 60) ** 2).sort(() => Math.random() - 0.5).slice(0, 3);
  f.n = ((f.n | 0) + 1) % 1000;
  for (let i = 0; i < 3; i++) { const e = tg[i]; if (e) { damageEnemy(e, 22 * P.wDmg); e.flash = 0.06; f['x' + i] = Math.round(e.x); f['y' + i] = Math.round(e.y); } else { f['x' + i] = 0; f['y' + i] = 0; } }
}

// ---------------------------------------------------------------- C: Zoltraak concentrado
function frBeam() {
  const a = P.angle, L = 560, x0 = P.x + Math.cos(a) * 20, y0 = P.y + Math.sin(a) * 20, ux = Math.cos(a), uy = Math.sin(a);
  for (const e of enemies) {
    if (e.dead) continue; const px = e.x - x0, py = e.y - y0, t = px * ux + py * uy; if (t < -e.r || t > L + e.r) continue;
    if (Math.abs(px * uy - py * ux) < e.r + 16) { onHit(e, 90 * P.wDmg, ux, uy, 30); }
  }
  P.frZb = ((P.frZb | 0) + 1) % 1000; game.shake = Math.max(game.shake, 6); sfx('frbeam');
}

// ---------------------------------------------------------------- ulti: Campo de flores
function frUlt() {
  const L = 8; P.frField = { t: L, L, x: Math.round(P.x), y: Math.round(P.y), R: Math.round(320 * (P.frLeg ? 1.3 : 1)), id: Math.round(game.t * 1000) % 100000, tick: 0.2, n: 0 };
  healAround(P.x, P.y, 320, 0, null, 0.1); game.shake = Math.max(game.shake, 4); sfx('frfield');
}

// ---------------------------------------------------------------- dibujo bajo los mobs
function frGround(Q, cx, cy) {
  const st = Q._fr || (Q._fr = {}), g = ctx, t = game.t;
  if (st.zb === undefined) { st.zb = Q.frZb | 0; st.blk = Q.frBlk | 0; }
  if ((Q.frZb | 0) !== st.zb) { st.zb = Q.frZb | 0; frBeamFx(Q); }
  if ((Q.frBlk | 0) !== st.blk) { st.blk = Q.frBlk | 0; rfx({ k: 'frhex', x: Q.frBx, y: Q.frBy, life: 0.35 }); rkSparks(Q.frBx, Q.frBy, 3, 160, FR_C); }
  const f = Q.frField; if (!f || f.t <= -1) return;
  if (st.fid !== f.id) { st.fid = f.id; st.fend = 0; rkGlow(f.x, f.y, 80, 0.3, FR_F); rkRing(f.x, f.y, 10, f.R, 0.7, 4, FR_C, 0); rkRing(f.x, f.y, 10, f.R * 0.8, 0.9, 2, FR_W, 0); for (let i = 0; i < 24; i++) frPetal(f.x + rand(-60, 60), f.y + rand(-60, 60), rand(-120, 120), rand(-120, 120)); }
  if (!st.fend && f.t <= 0) { st.fend = 1; for (let i = 0; i < 30; i++) { const a = rand(0, TAU), d = rand(0, f.R); frPetal(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, rand(-40, 40), rand(-40, 40)); } }
  const age = f.L - f.t, out = f.t > 0 ? 1 : Math.max(0, (f.t + 1) / 1), x = f.x - cx, y = f.y - cy, R = f.R, grow = Math.min(1, age / 1.2);
  g.save();
  g.globalAlpha = 0.28 * out * grow; g.fillStyle = '#14532d'; efVelo(g, x, y, R * grow);   // hierba
  g.globalAlpha = 0.12 * out * grow; g.fillStyle = '#86efac'; efVelo(g, x, y, R * grow * 0.7);
  const PR = artGet('fx-prado'), low = OPT.fx === 'bajo';
  if (PR) { const M = low ? 34 : 76, n = PR.naturalWidth / 4;   // prado azul modelado (arte/prado.py): las matas brotan del centro hacia fuera, se mecen y al final se recogen
    for (let i = 0; i < M; i++) { const d = Math.sqrt((i + 0.6) / M) * R * 0.95, a = i * 2.39996 + (frHash(i + 500, f.id) - 0.5) * 0.7, born = d / R * 1.1, k = clamp((age - born) / 0.45, 0, 1) * out; if (k <= 0) continue; const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, s = (low ? 62 : 47) * (0.8 + 0.45 * frHash(i + 900, f.id)) * rkBack(k); if (X < -s || X > VW + s || Y < -s || Y > VH + s) continue;
      const v = Math.floor(frHash(i + 77, f.id) * 7.99); g.save(); g.translate(X, Y); g.globalAlpha = 0.4 * k; g.drawImage(cdSoft('6,18,30'), -s * 1.05, -s * 0.95, s * 2.2, s * 2.2); g.globalAlpha = Math.min(1, k * 2); g.rotate(frHash(i + 31, f.id) * TAU + Math.sin(t * 1.7 + X * 0.02 + Y * 0.013) * 0.05); g.drawImage(PR, (v % 4) * n, (v >> 2) * n, n, n, -s, -s, s * 2, s * 2); g.restore(); } }
  const N = PR ? 0 : low ? 80 : 170;
  for (let i = 0; i < N; i++) {   // las flores brotan desde el centro hacia fuera y se mecen
    const d = Math.sqrt(frHash(i, f.id)) * R * 0.97, a = frHash(i + 500, f.id) * TAU, born = d / R * 1.2, k = Math.max(0, Math.min(1, (age - born) / 0.35));
    if (k <= 0) continue; const s = (5 + frHash(i + 900, f.id) * 4) * rkBack(k) * out, sw = Math.sin(t * 2 + i) * 0.25;
    g.globalAlpha = 1; const sp = frFlowerSpr(i % 3), w = s * 4.6; g.drawImage(sp, x + Math.cos(a) * d - w / 2 + sw * 2, y + Math.sin(a) * d - w / 2, w, w);
  }
  g.restore();
  frCircle(g, x, y, R * grow, t * 0.15, 0.4 * out, FR_C, true);
  if (age < 1.4) { const k = age / 1.4; frCircle(g, x, y, 40 + R * 0.55 * rkOut(k), -age * 1.5, 0.9 * (1 - k)); frCircle(g, x, y, 24 + R * 0.3 * rkOut(k), age * 2.2, 0.8 * (1 - k), FR_W, true); }   // círculo de lanzamiento que se abre bajo Frieren   // círculo mágico del borde (sin estrella para no tapar)
  g.save(); g.translate(x, y); g.rotate(-t * 0.1); g.globalAlpha = 0.4 * out * grow; g.fillStyle = `rgb(${FR_C})`; g.font = '10px serif'; g.textAlign = 'center';
  for (let i = 0; i < 36; i++) { g.save(); g.rotate(i / 36 * TAU); g.fillText('ᚠᚱᛁᛖᚾᛟᛗᛚᚨᛞ'[i % 10], 0, -R * grow * 0.89); g.restore(); }   // runas entre los dos aros
  g.restore();
  g.globalAlpha = 1;
}
function frPetal(x, y, vx, vy) { rfx({ k: 'frpetal', x, y, vx, vy, drag: 0.4, z: 0, vz: rand(20, 60), g: 30, life: rand(1, 1.8), rot: rand(0, 6), vr: rand(-6, 6), s: rand(2.5, 4) }); }
function frBeamFx(Q) {
  const a = Q.angle || 0; const bx = Q.x + Math.cos(a) * 30, by = Q.y + Math.sin(a) * 30, ux = Math.cos(a), uy = Math.sin(a);
  rfx({ k: 'frbeam', x: bx, y: by, a, L: 560, life: 0.6 }); kfx({ k: 'frscar', x: bx, y: by, a, L: 560, life: 1.4 });
  for (const e of enemies) { if (e.dead) continue; const px = e.x - bx, py = e.y - by, tt = px * ux + py * uy; if (tt < 0 || tt > 560 || Math.abs(px * uy - py * ux) > e.r + 16) continue; later(tt / 560 * 0.09, () => { rfx({ k: 'frstar', x: e.x, y: e.y, life: 0.28, s: 15 }); rkRing(e.x, e.y, 4, e.r + 18, 0.25, 3, FR_C, 0); rkSparks(e.x, e.y, 5, 300, FR_W, a, 0.7); }); }
  rkGlow(bx, by, 60, 0.25, FR_W);
  for (let i = 0; i < 10; i++) { const d = rand(20, 540), px = bx + ux * d, py = by + uy * d; rkSparks(px, py, 1, 200, FR_W, a + rand(-1.6, 1.6), 0.2); }
}

// ---------------------------------------------------------------- dibujo sobre los mobs
function frAir(Q, cx, cy) {
  const g = ctx, t = game.t, st = Q._fr || (Q._fr = {});
  const d = Q.frDome;
  if (d && d.t > -0.5) {   // cúpula de hexágonos
    if (st.did !== d.id) { st.did = d.id; st.dend = 0; rkRing(Q.x, Q.y, 20, frDomeR(Q), 0.3, 4, FR_C, 0); rkGlow(Q.x, Q.y, 60, 0.18, FR_C); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R0 = frDomeR(Q); rfx({ k: 'frhex', x: Q.x + Math.cos(a) * R0 * 1.25, y: Q.y + Math.sin(a) * R0 * 1.25, vx: -Math.cos(a) * R0 * 1.6, vy: -Math.sin(a) * R0 * 1.6, drag: 0.02, life: 0.22, s: 7 }); } }
    if (!st.dend && d.t <= 0) { st.dend = 1; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, R0 = frDomeR(Q); rfx({ k: 'frhex', x: Q.x + Math.cos(a) * R0 * rand(0.5, 1), y: Q.y + Math.sin(a) * R0 * rand(0.5, 1), life: 0.4, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, s: 8 }); } }
    const age = d.L - d.t, inn = rkOut(Math.min(1, age / 0.25)), out = d.t > 0 ? 1 : Math.max(0, (d.t + 0.5) / 0.5), R = frDomeR(Q) * inn, x = Q.x - cx, y = Q.y - cy;
    frCircle(g, x, y, R * 0.55, age * 0.6, 0.3 * out, FR_C);   // círculo mágico en el suelo, bajo Frieren
    g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
    const gr = g.createRadialGradient(x, y, R * 0.5, x, y, R); gr.addColorStop(0, `rgba(${FR_C},0.03)`); gr.addColorStop(1, `rgba(${FR_C},0.22)`); g.globalAlpha = out; g.fillStyle = gr; g.fill();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${FR_C})`; g.lineWidth = 1.3;
    const S = 16, hh = S * Math.sqrt(3);
    for (let row = -Math.ceil(R / hh) - 1; row <= Math.ceil(R / hh) + 1; row++) for (let col = -Math.ceil(R / (S * 1.5)) - 1; col <= Math.ceil(R / (S * 1.5)) + 1; col++) {
      const hx = col * S * 1.5, hy = row * hh + (col & 1 ? hh / 2 : 0), dd = Math.hypot(hx, hy); if (dd > R + S) continue;
      const q = Math.min(1, dd / R), fl = (0.06 + 0.55 * q * q * q) * (0.8 + 0.2 * Math.sin(t * 3 + col * 1.3 + row * 0.7)) + 0.4 * Math.max(0, 1 - Math.abs(dd - R * ((age * 0.9) % 1)) / 16);   // más denso en el borde (cúpula vista desde arriba) y un brillo que la recorre
      g.globalAlpha = fl * out; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, px = x + hx + Math.cos(a) * S * 0.95, py = y + hy + Math.sin(a) * S * 0.95; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.stroke();
    }
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * out; g.strokeStyle = '#e0f2fe'; g.lineWidth = 2.5; efCirc(g, x, y, R);
    g.globalAlpha = 0.25 * out; g.lineWidth = 10; g.strokeStyle = `rgb(${FR_C})`; g.stroke();
    g.globalAlpha = 0.5 * out; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * 0.93, -2.6, -1.7); g.stroke();   // reflejo arriba a la izquierda
    g.restore();
  }
  const f = Q.frField;
  if (f && f.t > -1) {   // círculos mágicos que flotan en el borde y lanzan Zoltraak
    const age = f.L - f.t, out = f.t > 0 ? 1 : Math.max(0, (f.t + 1) / 1), k = Math.min(1, age / 0.8) * out, x = f.x - cx, y = f.y - cy, n = 6;
    const cs = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.25; cs.push([f.x + Math.cos(a) * f.R * 0.9, f.y + Math.sin(a) * f.R * 0.9]); }
    for (const [px, py] of cs) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 * k; g.drawImage(rkGlowSpr(FR_C), px - cx - 34, py - cy - 34, 68, 68); g.restore(); frCircle(g, px - cx, py - cy, 24 * k, t * 1.5, 0.95 * k); frCircle(g, px - cx, py - cy, 13 * k, -t * 2.5, 0.8 * k, FR_C, true); }
    if (st.fn !== f.n) {
      st.fn = f.n;
      if (f.t > 0) for (let i = 0; i < 3; i++) { const tx = f['x' + i], ty = f['y' + i]; if (!tx && !ty) continue; let best = cs[0], bd = 1e12; for (const c of cs) { const dd = d2(c[0], c[1], tx, ty); if (dd < bd) { bd = dd; best = c; } } rfx({ k: 'frzray', x: best[0], y: best[1], tx, ty, life: 0.32 }); rkGlow(best[0], best[1], 34, 0.18, FR_W); rkSparks(tx, ty, 3, 200, FR_W); rfx({ k: 'frstar', x: tx, y: ty, life: 0.25, s: 14 }); }
    }
    if (f.t > 0 && OPT.fx !== 'bajo' && Math.random() < 0.35) { const a = rand(0, TAU), dd = rand(0, f.R); rfx({ k: 'frmote', x: f.x + Math.cos(a) * dd, y: f.y + Math.sin(a) * dd, vy: -25, life: rand(0.8, 1.4) }); }
    if (f.t > 0 && Math.random() < 0.3) { const a = rand(0, TAU), dd = rand(0, f.R); frPetal(f.x + Math.cos(a) * dd, f.y + Math.sin(a) * dd, rand(-30, 30), rand(-30, 30)); }
    g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- partículas
aiReg('fr', {
  ground(o, f, x, y, g) {
    if (o.k !== 'frscar') return; const ux = Math.cos(o.a), uy = Math.sin(o.a), al = 1 - f;
    g.lineCap = 'round'; g.globalAlpha = 0.35 * al; g.strokeStyle = '#0c1a2a'; g.lineWidth = 20; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ux * o.L, y + uy * o.L); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * al * al; g.strokeStyle = `rgb(${FR_C})`; g.lineWidth = 4; g.stroke();
  },
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'frmuzzle') { frCircle(g, x, y, 9 * rkBack(Math.min(1, f * 4)), o.a + f * 3, 1 - f); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr(FR_W), x - 12, y - 12, 24, 24); }
    else if (k === 'frstar') { const s = o.s * (0.5 + rkOut(f)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? s * 0.25 : s; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
    else if (k === 'frhex') { const s = (o.s || 12) * (0.6 + rkOut(f) * 0.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#e0f2fe'; g.lineWidth = 2; g.fillStyle = `rgba(${FR_C},.35)`; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; i ? g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s) : g.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.closePath(); g.fill(); g.stroke(); }
    else if (k === 'frmote') { const al = Math.sin(f * Math.PI); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * al; g.drawImage(rkGlowSpr(FR_F), x - 7, y - 7, 14, 14); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); }
    else if (k === 'frpetal') { const z = Math.max(0, o.z || 0); g.globalAlpha = Math.min(1, (1 - f) * 3); g.fillStyle = '#93c5fd'; g.beginPath(); g.ellipse(x, y - z, o.s, o.s * 0.5, o.rot || 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x, y - z, o.s * 0.5, o.s * 0.2, o.rot || 0, 0, TAU); g.fill(); }
    else if (k === 'frzray') {   // Zoltraak de un círculo del campo
      const tx = x + (o.tx - o.x), ty = y + (o.ty - o.y), p = Math.min(1, f * 4), ex = x + (tx - x) * p, ey = y + (ty - y) * p;
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 0.3 * (1 - f); g.strokeStyle = `rgb(${FR_C})`; g.lineWidth = 14; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
      g.globalAlpha = 0.7 * (1 - f); g.lineWidth = 6; g.stroke(); g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 2.8; g.stroke();
      if (p >= 1) { g.globalAlpha = 0.8 * (1 - f); g.drawImage(rkGlowSpr(FR_W), ex - 16, ey - 16, 32, 32); }
    } else if (k === 'frbeam') {   // Zoltraak concentrado: círculo grande y rayo gordo
      const ux = Math.cos(o.a), uy = Math.sin(o.a), p = rkOut(Math.min(1, f * 5)), L = o.L * p, w = f < 0.2 ? 22 : 22 * (1 - (f - 0.2) / 0.8);
      g.save(); g.translate(x, y); g.rotate(o.a); g.scale(0.35, 1); frCircle(g, 0, 0, 40 * rkBack(Math.min(1, f * 6)), f * 4, 1 - f * 0.7); frCircle(g, -14, 0, 26 * rkBack(Math.min(1, f * 6)), -f * 5, 0.8 * (1 - f), FR_C, true); g.restore();
      g.save(); g.translate(x, y); g.rotate(o.a); const al = 1 - f, T = game.t, low = OPT.fx === 'bajo', pun = Math.min(L * 0.4, 120), N = low ? 14 : 36;   // la misma lanza de maná del disparo básico, en grande: filo violeta que tiembla, corazón blanco y dos hilos que la trenzan
      const F = (k, sd) => { g.beginPath(); const h = u => { const X = L * u; return w * k * Math.min(1, 0.45 + X / 46) * (X > L - pun ? Math.pow((L - X) / pun, 0.62) : 1) * (1 + 0.13 * Math.sin(X * 0.045 - T * 46 + sd) + 0.07 * Math.sin(X * 0.11 - T * 71)); }; for (let i = 0; i <= N; i++) g.lineTo(L * i / N, -h(i / N)); for (let i = N; i >= 0; i--) g.lineTo(L * i / N, h(i / N)); g.closePath(); g.fill(); };
      if (L > 8) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.16 * al; g.fillStyle = '#5c48be'; F(1.35, 2); g.globalAlpha = 0.62 * al; F(0.82, 0); g.globalAlpha = al; g.fillStyle = '#b9b2ff'; F(0.6, 1); g.fillStyle = '#ffffff'; F(0.36, 3);
        g.lineCap = 'round'; for (const q of [-1, 1]) for (const [c, z, A] of [['#5c48be', 3.4, 0.7], ['#efeaff', 1.6, 1]]) { g.globalAlpha = A * al; g.strokeStyle = c; g.lineWidth = z; g.beginPath(); for (let i = 0; i <= N; i++) { const X = L * 0.97 * i / N; g.lineTo(X, q * Math.sin(X * 0.042 - T * 24) * w * Math.min(1, X / 60) * (X > L - pun ? (L - X) / pun : 1)); } g.stroke(); } }
      g.restore();
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; Fulgor.beam(x,y,o.a,L,w,(1-f)*0.45,'#a99cff','frieren');
      if (L>0)       for (let i = 0; i < 4; i++) { const d = ((game.t * 900 + i * 140) % L); efZarpa(g, x + ux * d, y + uy * d, w * 1.1, o.a - 1.35, o.a + 1.35, 3 + w * 0.12, '#8d7dea', 0.8 * (1 - f)); }   // anillos que corren por el rayo
    }
  },
});

SFX_EXTRA.frzolt = (a) => { tone(a, 'sine', 1400, 700, 0.09, 0.03); noiseBurst(a, 0.05, 0.02, 'highpass', 5000); };
SFX_EXTRA.frdome = (a) => { [880, 1175, 1568].forEach((f, i) => tone(a, 'triangle', f, f, 0.35, 0.035, i * 0.05)); };
SFX_EXTRA.frbeam = (a) => { tone(a, 'sawtooth', 300, 1200, 0.15, 0.04); tone(a, 'sine', 1600, 400, 0.6, 0.05, 0.12); noiseBurst(a, 0.5, 0.05, 'bandpass', 2500, 0.12); };
SFX_EXTRA.frfield = (a) => { [523, 659, 784, 988, 1175].forEach((f, i) => tone(a, 'sine', f, f, 0.9, 0.03, i * 0.11)); };

AIX.frieren = {
  ab: frShield, sec: frBeam, abEvo() { P.frLong = true; }, ultEvo() { P.frUltEvo = true; }, ult: frUlt, tick: frTick, ground: frGround, air: frAir,
  bar() {
    const f = P.frField, d = P.frDome;
    if (f && f.t > 0) return [f.t / f.L, '#93c5fd', `Campo de flores ${f.t.toFixed(1)} s`];
    if (d && d.t > 0) return [d.t / d.L, '#7dd3fc', `Magia defensiva ${d.t.toFixed(1)} s`];
    return [1, '#e0f2fe', 'Zoltraak'];
  },
};
