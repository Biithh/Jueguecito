'use strict';
// =============================================================== Batman (id `sombra`): rediseño + skin Batman Beyond
// Rediseño pedido el 11-12-2026: ficha que se parezca más a Batman y habilidades más suyas.
//  · Ficha: capucha negra con las orejas en punta, ojos blancos, barbilla al aire, traje gris oscuro, guanteletes con
//    las tres aletas y una capa grande con el borde en alas de murciélago que ondea al andar.
//  · Disparo: el batarang de siempre (33-sombra.js), que va y vuelve.
//  · Habilidad «Combate fluido»: el combate de los Arkham: salta de un mob a otro dando puñetazos con el contador de
//    combo y remata al último con un derribo.
//  · C «Humo y batgancho» (evolución): suelta la bomba de humo donde está y se va con el gancho (se vuelve invisible).
//  · Ulti «Noche cerrada»: la noche con la batseñal (33-sombra.js) y además el Batwing pasa dos veces lanzando misiles.
// Skin «Batman Beyond» (Terry McGinnis): traje negro con el murciélago rojo, alas que se despliegan, batarangs láser,
// Camuflaje óptico y «Ataque aéreo» desde el cielo de Neo-Gotham.
// Campos sincronizados: bmFF (combate), bmWing/bmWA/bmWX/bmWY (Batwing), bbWing (alas de Beyond), bbAir (ulti de Beyond).
// Prefijos `bm` (Batman) y `bb` (Beyond).
const BM_BL = '165,180,252', BM_Y = '253,224,71', BM_W = '255,255,255', BB_R = '239,68,68', BB_RL = '254,202,202';

// ---------------------------------------------------------------- piezas comunes
function bmCowl(r, col, eyes, earCol) {   // capucha con volumen: orejas altas de dos caras, ceño marcado, ojos rasgados y la mandíbula al aire (cara hacia +x)
  const [lx, ly] = fqLuz({ a: FN_ANG }), cl = gzMix(col, '#93a0d8', 0.42), me = gzMix(col, '#93a0d8', 0.2), li = '#000000';
  ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.5); ctx.quadraticCurveTo(r * 1.12, -r * 0.34, r * 1.02, 0); ctx.quadraticCurveTo(r * 1.12, r * 0.34, r * 0.5, r * 0.5); ctx.closePath(); ctx.fillStyle = '#e2ab88'; ctx.fill(); ctx.strokeStyle = '#3a1c10'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.93, -r * 0.13); ctx.lineTo(r * 0.93, r * 0.13); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.arc(-r * 0.05, 0, r * 0.95, 0.62, TAU - 0.62); ctx.lineTo(r * 0.66, -r * 0.3); ctx.lineTo(r * 0.86, 0); ctx.lineTo(r * 0.66, r * 0.3); ctx.closePath();
  const G = ctx.createRadialGradient(r * (lx * 0.45 - 0.05), r * ly * 0.45, r * 0.08, 0, 0, r * 1.05); G.addColorStop(0, cl); G.addColorStop(0.4, me); G.addColorStop(0.8, col); G.addColorStop(1, '#050507'); ctx.fillStyle = G; ctx.fill(); ctx.strokeStyle = li; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-r * 0.92, 0); ctx.lineTo(r * 0.6, 0); for (const s of [-1, 1]) { ctx.moveTo(r * 0.7, s * r * 0.06); ctx.quadraticCurveTo(r * 0.4, s * r * 0.14, r * 0.26, s * r * 0.56); } ctx.stroke();   // costura y ceño
  for (const s of [-1, 1]) {   // orejas: la cara que mira a la luz, clara
    const A = [r * 0.34, s * r * 0.34], B = [-r * 0.1, s * r * 0.84], C = [0, s * r * 0.5], Q = [-r * 0.66, s * r * 1.2], d = -0.8 * lx - s * 0.6 * ly > 0;
    hpoly([A, Q, B], earCol || col, li, 1.8); hpoly([A, Q, C], d ? cl : gzMix(col, '#000000', 0.35)); hpoly([C, Q, B], d ? me : me);
  }
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.7, s * r * 0.08); ctx.quadraticCurveTo(r * 0.74, s * r * 0.38, r * 0.38, s * r * 0.58); ctx.quadraticCurveTo(r * 0.36, s * r * 0.26, r * 0.7, s * r * 0.08); ctx.closePath(); ctx.fillStyle = eyes; ctx.fill(); ctx.strokeStyle = li; ctx.lineWidth = 1; ctx.stroke(); }
}
function bmGauntlet(x, y, s, col) {   // guantelete con las tres aletas
  ctx.fillStyle = col; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 4 - k * 2.4, y + s * 2.5); ctx.lineTo(x - 2 - k * 2.4, y + s * 5.6); ctx.lineTo(x - k * 2.4, y + s * 2.5); ctx.closePath(); ctx.fill(); }
  hhand(x, y, col, '#000', 4.2);
}
function bmCapePath(r, sw) {   // capa con el borde en alas de murciélago (tres festones)
  const L = r * 2.25;
  ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 1.05);
  ctx.quadraticCurveTo(-r * 0.9, -r * 1.5 - sw * 4, -L * 0.85, -r * 1.35 + sw * 6);
  const pts = [[-L * 0.85, -r * 1.35], [-L, -r * 0.45], [-L * 0.95, r * 0.45], [-L * 0.85, r * 1.35]];
  for (let i = 0; i < 3; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; ctx.quadraticCurveTo((x0 + x1) / 2 + r * 0.45, (y0 + y1) / 2 + sw * 5, x1, y1 + sw * (i === 2 ? 6 : 3)); }
  ctx.quadraticCurveTo(-r * 0.9, r * 1.5 - sw * 4, r * 0.1, r * 1.05); ctx.closePath();
}

// ---------------------------------------------------------------- ficha de Batman
HEROES.sombra = { head: '#18181b', suit: '#3f3f46', line: '#000000', fist: '#18181b',
  back(g) {
    const r = g.r, sw = Math.sin(g.t * (g.o.moving ? 9 : 2.2)) * (g.o.moving ? 1 : 0.35);
    ctx.save(); if (g.o.moving) ctx.scale(1.08, 1);
    bmCapePath(r, sw); ctx.fillStyle = '#17181f'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.save(); ctx.clip();
    const L = r * 2.25, [lx, ly] = fqLuz(g), V = [[-0.78, -1.5], [-0.85, -1.35], [-0.86, -0.9], [-1, -0.45], [-0.8, 0], [-0.95, 0.45], [-0.82, 0.9], [-0.85, 1.35], [-0.78, 1.5]];   // paños entre varilla y varilla: uno a la luz y otro en sombra
    for (let i = 0; i < 8; i++) { const [a0, b0] = V[i], [a1, b1] = V[i + 1], d = (i % 2 ? 1 : -1) * ly - lx * 0.2; ctx.fillStyle = d > 0 ? '#343a55' : '#0c0d12'; ctx.beginPath(); ctx.moveTo(-r * 0.1, b0 * r * 0.4); ctx.lineTo(a0 * L * 1.1, b0 * r * 1.05 + sw * 4); ctx.lineTo(a1 * L * 1.1, b1 * r * 1.05 + sw * 4); ctx.lineTo(-r * 0.1, b1 * r * 0.4); ctx.fill(); }
    ctx.lineCap = 'round'; for (const [q, c, w] of [[0, '#050507', 2.6], [-0.8, 'rgba(150,164,226,.5)', 0.9]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const i of [1, 3, 5, 7]) { ctx.moveTo(-r * 0.2, V[i][1] * r * 0.42 + q); ctx.lineTo(V[i][0] * L, V[i][1] * r + sw * 5 + q); } ctx.stroke(); } ctx.lineCap = 'butt';
    const S = ctx.createLinearGradient(-L, 0, 0, 0); S.addColorStop(0, 'rgba(0,0,0,0)'); S.addColorStop(0.5, 'rgba(0,0,0,0)'); S.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = S; ctx.fillRect(-L * 1.2, -r * 2, L * 1.3, r * 4); ctx.restore();
    ctx.restore();
  },
  weapon(g) {
    const r = g.r, Q = g.o.pl;
    if (!g.o.thrown && !(Q && Q.bmFF > 0)) { ctx.save(); ctx.translate(10, r * 0.82); drawBoomerangShape(0, 0, 8, 0.4); ctx.restore(); }
    const p = Q && Q.bmFF > 0 ? Math.abs(Math.sin(game.t * 30)) * 7 : 0;
    bmGauntlet(10 + p, r * 0.82, 1, '#18181b'); bmGauntlet(9 + (7 - p) * (p ? 1 : 0), -r * 0.7, -1, '#18181b');
  },
  top(g) { bmCowl(g.r, '#18181b', '#f8fafc'); },
  face: false };

// ---------------------------------------------------------------- Combate fluido (clic derecho)
function bmFlow() {
  const Q = P, n = P.evoAb ? 8 : 5, dmg = 28 * P.wDmg * (P.evoAb ? 1.2 : 1), used = new Set(), seq = [];
  let cx = P.x, cy = P.y;
  for (let i = 0; i < n; i++) {   // ruta: siempre al más cercano del último golpeado
    let best = null, bd = 330 * 330;
    for (const e of enemies) { if (e.dead || used.has(e)) continue; const d = d2(e.x, e.y, cx, cy); if (d < bd) { bd = d; best = e; } }
    if (!best) break; used.add(best); seq.push(best); cx = best.x; cy = best.y;
  }
  if (!seq.length) { addText(P.x, P.y - 40, 'Nadie cerca', '#a5b4fc', 13, true, 0.6); P.abCd = 0.5; return; }
  const vj = P._vj; P.bmFF = seq.length * 0.15 + 0.35; P.hurtCd = Math.max(P.hurtCd || 0, P.bmFF + 0.2);
  seq.forEach((e, i) => later(i * 0.15, () => withPlayer(Q, () => {
    if (e.dead || P._vj !== vj) return;
    const sx = P.x, sy = P.y, d = Math.hypot(e.x - sx, e.y - sy) || 1, ux = (e.x - sx) / d, uy = (e.y - sy) / d;
    rfx({ k: 'bmghost', o: P, x: sx, y: sy, a: Math.atan2(uy, ux), life: 0.4 });
    P.x = e.x - ux * (e.r + P.r + 2); P.y = e.y - uy * (e.r + P.r + 2); pushOutWalls(P); P.angle = Math.atan2(uy, ux);
    const last = i === seq.length - 1;
    onHit(e, last ? dmg * 2 : dmg, ux, uy, last ? 80 : 35); stun(e, last ? 1.5 : 0.8);
    rkSparks(e.x, e.y, last ? 10 : 6, 320, '226,232,240', Math.atan2(uy, ux), 0.8); rkGlow(e.x, e.y, last ? 54 : 34, 0.12, BM_W);
    rfx({ k: 'bmpow', x: e.x - ux * e.r, y: e.y - uy * e.r, rot: rand(-0.4, 0.4), life: 0.3, big: last ? 1 : 0 });
    rfx({ k: 'bmcombo', x: P.x, y: P.y - 46, n: i + 1, life: 0.6, last });
    if (last) { rkRing(e.x, e.y, 6, 70, 0.35, 5, BM_BL, 0); kjDust(e.x, e.y, 14, 0.5); rfx({ k: 'bmword', x: e.x, y: e.y - e.r - 46, w: '¡DERRIBO!', life: 0.8 }); game.shake = Math.max(game.shake, 9); sfx('boom'); }
    else game.shake = Math.max(game.shake, 4);
    sfx('punch');
  })));
}

// ---------------------------------------------------------------- Humo y batgancho (C)
function bmSmokeHook() {
  zones.push({ type: 'smoke', x: P.x, y: P.y, r: 150 * P.smokeMult, t: 0, life: 3.5 + P.smokeMult, tick: 0, o: P });
  sfx('smoke');
  const sx = P.x, sy = P.y; H.dash(320, 35, '#a5b4fc'); P.sbHook = { t: game.t, sx, sy, ex: P.x, ey: P.y };
  P.stealth = Math.max(P.stealth || 0, 2.5);
}

// ---------------------------------------------------------------- Noche cerrada + Batwing (ulti)
const BM_WING_T = 2.9;
function bmWingPos(Q, el) {   // dos pasadas: ida por donde apuntaba y vuelta un poco desplazada
  const a = Q.bmWA, L = 900, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
  if (el < 1.4) { const q = el / 1.4, s = -L + 2 * L * q; return [Q.bmWX + ux * s - px * 40, Q.bmWY + uy * s - py * 40, a]; }
  const q = (el - 1.5) / 1.4, s = L - 2 * L * Math.max(0, q); return [Q.bmWX + ux * s + px * 150, Q.bmWY + uy * s + py * 150, a + Math.PI];
}
function bmUlt() {
  const Q = P;
  P.ultBuff = { id: 'night', t: 6 };
  for (const e of enemies) if (!e.dead && onScreen(e, 80)) stun(e, 2.5);
  P.bmWing = BM_WING_T; P.bmWA = P.angle; P.bmWX = P.x; P.bmWY = P.y;
  cutin('NOCHE CERRADA', '¡El Batwing!');
  const N = 14;
  for (let i = 0; i < N; i++) later(0.2 + i * (2.5 / N), () => withPlayer(Q, () => {
    const el = BM_WING_T - Math.max(0, P.bmWing), [wx, wy] = bmWingPos(P, Math.min(2.85, 0.2 + i * (2.5 / N)));
    const list = enemies.filter(e => !e.dead && onScreen(e, 40)).sort((a, b) => b.hp - a.hp);
    const e = list[i % Math.max(1, list.length)]; if (!e) return;
    const tx = e.x, ty = e.y; rfx({ k: 'bmmis', x: wx, y: wy, x1: tx, y1: ty, life: 0.32 }); void el;
    later(0.32, () => withPlayer(Q, () => { explosionAt(tx, ty, 48 * P.wDmg, 75, '#fde047', true); kjDust(tx, ty, 10, 0.4); game.shake = Math.max(game.shake, 5); }));
  }));
  sfx('dash');
}

function bmTick(dt) {
  if (skOf(P)) return;
  if (P.bmFF > 0) P.bmFF = Math.max(0, P.bmFF - dt);
  if (P.bmWing > 0) P.bmWing = Math.max(0, P.bmWing - dt);
}
function bmBatwing(g, x, y, a, s) {   // el Batwing visto desde arriba
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.beginPath(); g.moveTo(62, 0); g.lineTo(30, -9); g.lineTo(8, -16);
  g.lineTo(-6, -70); g.quadraticCurveTo(-16, -52, -26, -54); g.quadraticCurveTo(-30, -36, -40, -36); g.quadraticCurveTo(-42, -20, -52, -16); g.lineTo(-44, -6); g.lineTo(-58, -10); g.lineTo(-50, 0);
  g.lineTo(-58, 10); g.lineTo(-44, 6); g.lineTo(-52, 16); g.quadraticCurveTo(-42, 20, -40, 36); g.quadraticCurveTo(-30, 36, -26, 54); g.quadraticCurveTo(-16, 52, -6, 70); g.lineTo(8, 16); g.lineTo(30, 9); g.closePath();
  g.fillStyle = '#121216'; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = 'rgba(165,180,252,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(40, 0); g.lineTo(-40, 0); g.moveTo(4, -14); g.lineTo(-8, -58); g.moveTo(4, 14); g.lineTo(-8, 58); g.stroke();
  g.fillStyle = 'rgba(253,224,71,.85)'; g.beginPath(); g.ellipse(22, 0, 9, 4, 0, 0, TAU); g.fill();   // cabina
  g.globalCompositeOperation = 'lighter'; for (const s2 of [-1, 1]) g.drawImage(rkGlowSpr('96,165,250'), -66, s2 * 8 - 8, 22, 16);   // motores
  g.restore();
}
function bmGround(Q, cx, cy) {
  if (skOf(Q)) return;
  if (Q.bmWing > 0 && Q.bmWA !== undefined) { const [wx, wy, a] = bmWingPos(Q, BM_WING_T - Q.bmWing); const g = ctx; g.save(); g.globalAlpha = 0.35; g.translate(wx - cx + 50, wy - cy + 70); g.rotate(a); g.scale(1, 0.9); g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, 60, 62, 0, 0, TAU); g.fill(); g.restore(); }
}
function bmAir(Q, cx, cy) {
  if (skOf(Q)) return;
  if (Q.bmWing > 0 && Q.bmWA !== undefined) { const el = BM_WING_T - Q.bmWing; if (el < 1.4 || el > 1.5) { const [wx, wy, a] = bmWingPos(Q, el); bmBatwing(ctx, wx - cx, wy - cy, a, 1.1); } }
}

// ---------------------------------------------------------------- efectos sueltos (los dos Batman)
aiReg('bm', {
  air(o, f, x, y, g) {
    if (o.k === 'bmghost') {   // silueta oscura que deja al saltar de un mob a otro
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = 0.55 * (1 - f);
      ctx.save(); bmCapePath(16, 0); g.fillStyle = '#0b0b10'; g.fill(); g.strokeStyle = `rgba(${BM_BL},.7)`; g.lineWidth = 1.5; g.stroke(); ctx.restore();
      g.restore(); lgSilueta(g, o, x, y, o.a, 0.75 * (1 - f) ** 1.6, '26,28,50', 'sombra');
    } else if (o.k === 'bmpow') {   // estallido del puñetazo
      g.save(); g.translate(x, y); g.rotate(o.rot); const s = (o.big ? 20 : 12) * rkBack(Math.min(1, f * 4)); g.globalAlpha = 1 - f;
      g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, rr = i % 2 ? s * 0.45 : s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
      g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(BM_BL), -s * 1.4, -s * 1.4, s * 2.8, s * 2.8); g.restore();
    } else if (o.k === 'bmcombo') {   // contador de combo de los Arkham
      g.save(); const s = rkBack(Math.min(1, f * 6)) * (o.last ? 1.3 : 1); g.globalAlpha = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1; g.translate(x, y - f * 8); g.scale(s, s);
      g.font = 'italic 900 20px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#000';
      const t = '×' + o.n; g.strokeText(t, 0, 0); g.fillStyle = o.last ? `rgb(${BM_Y})` : '#e0e7ff'; g.fillText(t, 0, 0); g.restore();
    } else if (o.k === 'bmword') {
      g.save(); const s = rkBack(Math.min(1, f * 6)); g.globalAlpha = f > 0.65 ? 1 - (f - 0.65) / 0.35 : 1; g.translate(x, y - f * 12); g.scale(s, s);
      g.font = '900 18px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#000'; g.strokeText(o.w, 0, 0); g.fillStyle = o.col || '#fef08a'; g.fillText(o.w, 0, 0); g.restore();
    } else if (o.k === 'bmmis') {   // misil del Batwing con estela de humo
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), p = f * f, px = x + (x1 - x) * p, py = y + (y1 - y) * p, a = Math.atan2(y1 - y, x1 - x);
      g.save(); g.strokeStyle = 'rgba(203,213,225,.55)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + (x1 - x) * Math.max(0, p - 0.3), y + (y1 - y) * Math.max(0, p - 0.3)); g.lineTo(px, py); g.stroke();
      g.translate(px, py); g.rotate(a); hrect(-7, -2, 12, 4, '#334155', '#000', 1, 2); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr('251,146,60'), -16, -6, 12, 12); g.restore();
    }
  },
});

// ---------------------------------------------------------------- registro de Batman en AIX (el batarang lo dispara el juego como siempre)
AIX.sombra = {
  ab: bmFlow, sec: bmSmokeHook, ult: bmUlt, tick: bmTick, air: bmAir, ground: bmGround,
  bar() { return P.bmFF > 0 ? [P.bmFF / 1.1, '#e0e7ff', 'Combate fluido'] : P.ultBuff && P.ultBuff.id === 'night' ? [P.ultBuff.t / 6, '#fde047', 'Noche cerrada'] : [1, '#a5b4fc', 'Batarang']; },
};
Object.assign(EVO.sombra, {
  sec: ['Humo y batgancho', 6, 'Sueltas una bomba de humo donde estás y te vas con el gancho hacia donde apuntas, invisible 2,5 s.', () => AIX.sombra.sec()],
  ab: ['Maestro del combate', 'El Combate fluido llega a 8 enemigos y pega un 20 % más.', () => {}],
});

// =============================================================== skin Batman Beyond
HEROES.bbeyond = { head: '#0a0a0c', suit: '#141418', line: '#000000', fist: '#0a0a0c',
  back(g) {
    const r = g.r, Q = g.o.pl, w = Q && (Q.bbWing > 0 || Q.bbAir > 0) ? 1 : 0;
    if (w) {   // alas desplegadas (membrana negra con varillas rojas)
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(-r * 0.2, s * r * 0.6); ctx.lineTo(-r * 0.6, s * r * 2.6); ctx.quadraticCurveTo(-r * 1.1, s * r * 2.2, -r * 1.4, s * r * 2.3); ctx.quadraticCurveTo(-r * 1.4, s * r * 1.6, -r * 1.9, s * r * 1.5); ctx.quadraticCurveTo(-r * 1.6, s * r * 0.9, -r * 1.2, s * r * 0.5); ctx.closePath();
        ctx.fillStyle = '#0d0d10'; ctx.fill(); ctx.strokeStyle = `rgb(${BB_R})`; ctx.lineWidth = 1.2; ctx.stroke();
      }
    } else for (const s of [-1, 1]) hpoly([[-r * 0.2, s * r * 0.5], [-r * 1.25, s * r * 0.75], [-r * 1.0, s * r * 0.2]], '#111', `rgb(${BB_R})`, 1);   // alas plegadas
    hell(-r * 0.5, 0, r * 0.6, r * 0.9, 0, '#141418', '#000', 1.2);
    ctx.save(); ctx.translate(-r * 0.55, 0); ctx.rotate(Math.PI / 2); ctx.fillStyle = `rgb(${BB_R})`; sbBatPath(ctx, r * 0.75, 0); ctx.fill(); ctx.restore();   // el murciélago rojo
  },
  weapon(g) { const r = g.r, b = g.rc * 3; for (const s of [-1, 1]) { hrect(4 - (s === 1 ? b : 0), s * r * 0.72 - 2.5, 10, 5, '#111', `rgb(${BB_R})`, 1, 2); hhand(13 - (s === 1 ? b : 0), s * r * 0.72, '#0a0a0c', '#000', 4); } },
  top(g) { bmCowl(g.r * 0.96, '#0a0a0c', '#fecaca'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr(BB_R), g.r * 0.5 - 5, s * g.r * 0.27 - 5, 10, 10); ctx.restore(); },
  face: false };

AIB.skbbrang = {   // batarang láser rojo
  draw(b, x, y) {
    const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${BB_R})`; g.lineWidth = 3; g.globalAlpha = 0.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - ux * 24, y - uy * 24); g.lineTo(x, y); g.stroke(); g.restore();
    g.save(); g.translate(x, y); g.rotate(game.t * 26 + (b.rot || 0)); g.fillStyle = '#18181b'; g.strokeStyle = `rgb(${BB_R})`; g.lineWidth = 1.3; sbBatPath(g, 13, 0); g.fill(); g.stroke(); g.restore();
  },
  hit(b, e) { rkSparks(e.x, e.y, 4, 260, BB_RL, Math.atan2(b.vy, b.vx), 0.8); rkGlow(e.x, e.y, 24, 0.1, BB_R); },
};
function bbShoot() {
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (P.c.fireRate * P.rateMult);
  const n = P.bbLeg ? 3 : 1;
  for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.14; bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, 900, P.c.dmg * P.wDmg, { life: 0.65, r: 7, color: '#fca5a5', knock: 5, style: 'skbbrang', hitsLeft: 2, rot: k }); }
  P.recoil = 1; stats.shots++; sfx('boomer'); return true;
}
function bbWings() {   // Vuelo con alas: planea con los propulsores hacia donde apuntas golpeando a los que atraviesa
  const sx = P.x, sy = P.y; H.dash(300 * (P.evoAb ? 1.3 : 1), 40 * (P.evoAb ? 1.4 : 1), '#ef4444');
  P.bbWing = 0.5; P.bbWX = sx; P.bbWY = sy;
  rkRing(sx, sy, 6, 50, 0.25, 3, BB_R, 0); kfx({ k: 'bbtrail', x: sx, y: sy, x1: P.x, y1: P.y, life: 0.8 });
}
function bbCloak() { P.stealth = Math.max(P.stealth || 0, 3.5); P.bbCloak = 3.5; P.bbSpd = 3.5; rkRing(P.x, P.y, 6, 60, 0.3, 3, BB_RL, 4); sfx('smoke'); }
const BB_AIR_T = 4.5;
function bbUlt() {   // Ataque aéreo: sube al cielo de Neo-Gotham y suelta bat-bombas; al final cae en picado
  const Q = P; P.bbAir = BB_AIR_T + (P.evoUlt ? 1 : 0); P.hurtCd = Math.max(P.hurtCd || 0, P.bbAir);
  cutin('¡ATAQUE AÉREO!', 'Neo-Gotham, 2039');
  rkRing(P.x, P.y, 8, 120, 0.4, 5, BB_R, 0); kjDust(P.x, P.y, 16, 0.6); game.shake = Math.max(game.shake, 6); sfx('dash');
  const n = Math.round(P.bbAir / 0.28);
  for (let i = 1; i < n; i++) later(i * 0.28, () => withPlayer(Q, () => {
    if (!(P.bbAir > 0.35)) return;
    const near = enemies.filter(o => !o.dead && d2(o.x, o.y, P.x, P.y) < 420 * 420).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y)).slice(0, 8);
    const e = near.length ? near[(Math.random() * near.length) | 0] : null; const tx = e ? e.x : P.x + rand(-120, 120), ty = e ? e.y : P.y + rand(-120, 120);
    rfx({ k: 'bbbomb', x: P.x, y: P.y, x1: tx, y1: ty, life: 0.3 });
    later(0.3, () => withPlayer(Q, () => { explosionAt(tx, ty, 36 * P.wDmg, 70, '#ef4444', true); rkRing(tx, ty, 6, 60, 0.3, 4, BB_R, 0); rkGlow(tx, ty, 70, 0.2, BB_R); rkSparks(tx, ty, 10, 260, BB_R); kfx({ k: 'bbscorch', x: tx, y: ty, life: 2.2, a: Math.random() * TAU }); }));
  }));
  later(P.bbAir - 0.05, () => withPlayer(Q, () => {   // picado final
    for (const o of enemies) if (!o.dead && d2(o.x, o.y, P.x, P.y) < 180 * 180) { const d = Math.hypot(o.x - P.x, o.y - P.y) || 1; onHit(o, 90 * P.wDmg, (o.x - P.x) / d, (o.y - P.y) / d, 100); stun(o, 1); }
    rkRing(P.x, P.y, 10, 180, 0.45, 8, BB_R, 5); rkGlow(P.x, P.y, 160, 0.3, BB_R); kjDust(P.x, P.y, 24, 0.7); game.shake = Math.max(game.shake, 13); sfx('boom');
  }));
}
function bbTick(dt) { for (const k of ['bbWing', 'bbAir', 'bbCloak', 'bbSpd']) if (P[k] > 0) P[k] = Math.max(0, P[k] - dt); }
function bbAirDraw(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (Q.bbAir > 0) {   // sombra en el suelo, silueta con alas por encima de los mobs y propulsores: se ve que está en el aire
    const a0 = Q.angle, fl = Math.sin(game.t * 9) * 0.5, up = Math.min(1, (BB_AIR_T - Q.bbAir) / 0.3, Q.bbAir / 0.3);
    g.save(); g.globalAlpha = 0.35 * up; g.fillStyle = '#000'; g.translate(x + 30 * up, y + 46 * up); g.rotate(a0 + Math.PI / 2); sbBatPath(g, 34, fl); g.fill(); g.restore();
    g.save(); g.translate(x, y - 8 * up); g.rotate(a0 + Math.PI / 2); g.scale(1 + 0.15 * up, 1 + 0.15 * up);
    g.shadowColor = `rgba(${BB_R},0.8)`; g.shadowBlur = 10; g.fillStyle = '#0b0b0e'; sbBatPath(g, 34, fl); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = `rgb(${BB_R})`; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#18181b'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = `rgb(${BB_R})`; g.save(); g.translate(0, 2); sbBatPath(g, 7, 0); g.fill(); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-3, -5, 2.2, 1.2, -0.3, 0, TAU); g.ellipse(3, -5, 2.2, 1.2, 0.3, 0, TAU); g.fill(); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; const a = Q.angle; for (const s of [-1, 1]) { const fx = x - Math.cos(a) * 18 - Math.sin(a) * s * 7, fy = y - Math.sin(a) * 18 + Math.cos(a) * s * 7, L = 14 + 6 * Math.sin(game.t * 40 + s); g.drawImage(rkGlowSpr(BB_R), fx - Math.cos(a) * L - 8, fy - Math.sin(a) * L - 8, 16, 16); } g.restore();
  }
  if (Q.bbCloak > 0) {   // contorno rojo que parpadea al camuflarse
    g.save(); g.globalAlpha = 0.35 + 0.25 * Math.sin(game.t * 18); g.strokeStyle = `rgb(${BB_RL})`; g.lineWidth = 1.5; efAlcance(g, x, y, 22); g.restore();
  }
}
aiReg('bb', {
  air(o, f, x, y, g) {
    if (o.k === 'bbbomb') {   // bat-bomba que cae
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), p = f * f, px = x + (x1 - x) * p, py = y + (y1 - y) * p;
      g.save(); g.translate(px, py); g.rotate(f * 8); g.fillStyle = '#18181b'; g.strokeStyle = `rgb(${BB_R})`; g.lineWidth = 1.2; sbBatPath(g, 12, 0); g.fill(); g.stroke(); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(BB_R), -8, -8, 16, 16); g.restore();
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'bbscorch') { efMarca(g, x, y, 34, f, BB_R, o.a, 0); g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = 0.55 * (1 - f * f); g.fillStyle = '#0a0a0a'; sbBatPath(g, 30, 0); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f) * (1 - f); g.strokeStyle = `rgb(${BB_R})`; g.lineWidth = 1.5; g.stroke(); g.restore(); }
    if (o.k === 'bbtrail') { const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = `rgb(${BB_R})`; g.lineWidth = 10 * (1 - f); g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); g.restore(); }
  },
});
skBase('sombra', 'Batman', 'El Caballero Oscuro: batarang, Combate fluido, humo y batgancho, y la Noche cerrada con el Batwing.');
skAdd('sombra', {
  id: 'skbbeyond', name: 'Batman Beyond', anims: [null, 'power', null],
  desc: 'Terry McGinnis en el Neo-Gotham de 2039: traje negro con el murciélago rojo, alas, camuflaje y batarangs láser.',
  c: { name: 'Batman Beyond', weapon: 'Batarangs láser', hero: 'bbeyond', kind: 'gun', color: '#ef4444', body: '#141418', bstyle: 'skbbrang', fireRate: 2.6, dmg: 14,
    desc: 'El Batman del futuro. Lanza batarangs láser desde las muñecas, planea con las alas y se vuelve invisible con el camuflaje óptico.',
    ability: { name: 'Vuelo con alas', cd: 6, desc: 'Despliegas las alas y planeas con los propulsores hacia donde apuntas, golpeando a los que atraviesas.' },
    ult: { name: 'Ataque aéreo', desc: 'Subes al cielo de Neo-Gotham 4,5 s sin que te toquen, sueltas bat-bombas sobre los enemigos de debajo y caes en picado con una onda.' } },
  shoot: bbShoot, ab: bbWings, ult: bbUlt, tick: bbTick, air: bbAirDraw,
  bar: () => P.bbAir > 0 ? [P.bbAir / BB_AIR_T, '#ef4444', 'Ataque aéreo'] : P.bbCloak > 0 ? [P.bbCloak / 3.5, '#fecaca', 'Camuflaje óptico'] : [1, '#ef4444', 'Batarangs láser'],
  perks: [
    { id: 'bb_dmg', name: 'Traje mejorado', max: 3, desc: '+20 % de daño.', apply: () => { P.wDmg += 0.2; } },
    { id: 'bb_rate', name: 'Lanzadores de muñeca', max: 2, desc: '+15 % de cadencia.', apply: () => { P.rateMult *= 1.15; } },
    { id: 'bb_cd', name: 'Propulsores', max: 2, desc: 'El Vuelo con alas se recarga un 15 % antes.', apply: () => { P.abCdMult *= 0.85; } },
    { id: 'bb_hp', name: 'Blindaje', max: 3, desc: '+15 de vida máxima.', apply: () => { P.maxHp += 15; heal(15); } } ],
  evo: { sec: ['Camuflaje óptico', 10, 'Te vuelves invisible 3,5 s: los mobs te pierden.', () => bbCloak()],
    ab: ['Alas de combate', 'El vuelo llega un 30 % más lejos y golpea un 40 % más fuerte.', () => {}],
    ult: ['Bruce al habla', 'El Ataque aéreo dura 1 s más.', () => {}] },
  leg: { id: 'leg', name: 'El Batman del futuro', desc: '+20 % de daño y lanzas 3 batarangs láser en abanico.', apply: () => { P.wDmg += 0.2; P.bbLeg = true; } },
});
skHookEvo('sombra');
