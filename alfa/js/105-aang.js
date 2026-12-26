'use strict';
// =============================================================== Aang (Avatar: la leyenda de Aang): los cuatro elementos
// Monje del aire calvo con la flecha azul tatuada en la cabeza, ropa naranja y amarilla y su bastón planeador.
// Básico: dispara el elemento que tiene activo (aire que empuja, agua que frena y cura, roca que aturde, fuego que quema).
// Habilidad: cambia al siguiente elemento y suelta una onda de ese elemento (el agua cura al equipo).
// C: patinete de aire (va sobre una bola de aire, más rápido, apartando a los mobs).
// Ulti: Estado Avatar: brillan el tatuaje y los ojos, flota dentro de una esfera de aire con un anillo de agua, rocas
// y un aro de fuego girando a su alrededor que golpean, y dispara los cuatro elementos seguidos.
// Campos sincronizados: aaEl (elemento), aaSw (contador de cambios), aaScoot (patinete), avatar (ulti). `_aa` es local.
// Prefijo `aa`.
const AA_EL = [
  { n: 'Aire', c: '226,240,255', d: '#e2f0ff', s: 'aaair' },
  { n: 'Agua', c: '56,189,248', d: '#38bdf8', s: 'aawater' },
  { n: 'Tierra', c: '132,204,22', d: '#84cc16', s: 'aaearth' },
  { n: 'Fuego', c: '249,115,22', d: '#f97316', s: 'aafire' },
];
const AA_TAT = '#4aa8e0';
function aaElOf(Q) { return (((Q || P).aaEl | 0) % 4 + 4) % 4; }
function aaAv(Q) { const a = (Q || P).avatar; return !!(a && a.t > 0); }
function aaHash(i, s) { const h = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return h - Math.floor(h); }
function aaRockPath(g, x, y, s, seed, rot) {   // roca irregular de 7 lados
  g.beginPath();
  for (let i = 0; i < 7; i++) { const a = rot + i / 7 * TAU, rr = s * (0.72 + 0.4 * aaHash(i, seed)); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}
function aaRock(g, x, y, s, seed, rot, al) {   // roca con volumen: sombra, cara y brillo arriba a la izquierda
  if (efPiedra(g, x, y, s, seed, rot, al)) return;
  g.globalAlpha = 0.35 * al; g.fillStyle = '#000'; aaRockPath(g, x + s * 0.35, y + s * 0.45, s, seed, rot); g.fill();
  g.globalAlpha = al; g.fillStyle = '#8a6a43'; aaRockPath(g, x, y, s, seed, rot); g.fill(); g.strokeStyle = '#3b2a17'; g.lineWidth = 1.3; g.stroke();
  g.fillStyle = '#b08a5a'; aaRockPath(g, x - s * 0.18, y - s * 0.2, s * 0.6, seed + 3, rot); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - s * 0.32, y - s * 0.34, s * 0.16, 0, TAU); g.fill();
}
function aaFlame(g, x, y, s, a, k) {   // lengua de fuego apuntando hacia a (k = parpadeo 0..1)
  const ux = Math.cos(a), uy = Math.sin(a), L = s * (2.2 + k * 0.8);
  g.beginPath(); g.moveTo(x - uy * s, y + ux * s); g.quadraticCurveTo(x + ux * L * 0.4 - uy * s * 0.9, y + uy * L * 0.4 + ux * s * 0.9, x + ux * L, y + uy * L);
  g.quadraticCurveTo(x + ux * L * 0.4 + uy * s * 0.9, y + uy * L * 0.4 - ux * s * 0.9, x + uy * s, y - ux * s); g.arc(x, y, s, a + Math.PI / 2, a - Math.PI / 2); g.closePath();
}
// símbolos de las cuatro naciones (para el indicador y el cartel al cambiar)
function aaSymbol(g, el, x, y, s) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (el === 0) { g.lineWidth = s * 0.22; for (let i = 0; i < 3; i++) { const a = i * TAU / 3; efCurvo(g, x + Math.cos(a) * s * 0.32, y + Math.sin(a) * s * 0.32, s * 0.42, a + 0.6, a + 2.9); } }
  else if (el === 1) { g.lineWidth = s * 0.2; efCirc(g, x, y, s * 0.8); g.beginPath(); g.moveTo(x - s * 0.55, y + s * 0.1); g.bezierCurveTo(x - s * 0.2, y - s * 0.45, x + s * 0.2, y + s * 0.45, x + s * 0.55, y - s * 0.1); g.stroke(); }
  else if (el === 2) { g.lineWidth = s * 0.2; g.strokeRect(x - s * 0.75, y - s * 0.75, s * 1.5, s * 1.5); g.strokeRect(x - s * 0.32, y - s * 0.32, s * 0.64, s * 0.64); }
  else { g.beginPath(); g.moveTo(x, y - s * 0.95); g.quadraticCurveTo(x + s * 0.85, y - s * 0.1, x + s * 0.5, y + s * 0.6); g.quadraticCurveTo(x, y + s * 0.95, x - s * 0.5, y + s * 0.6); g.quadraticCurveTo(x - s * 0.85, y - s * 0.1, x, y - s * 0.95); g.fill(); }
}

// ---------------------------------------------------------------- ficha
function aaHeroBack(g) {   // túnica: capa naranja que cae por la espalda con el borde amarillo
  const r = g.r, sw = g.o && g.o.moving ? Math.sin(g.t * 13) * 0.06 : 0;
  ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 1.05); ctx.quadraticCurveTo(-r * 1.2, -r * 1.15 - sw * r * 4, -r * 1.45, sw * r * 6); ctx.quadraticCurveTo(-r * 1.2, r * 1.15 + sw * r * 4, r * 0.2, r * 1.05); ctx.closePath();
  ctx.fillStyle = '#e56b14'; ctx.fill(); ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 1.12); ctx.quadraticCurveTo(-r * 1.05, -r * 0.6, -r * 1.3, sw * r * 6); ctx.stroke();   // faja amarilla cruzada
}
function aaHeroWeapon(g) {   // bastón planeador de madera con las alas rojas plegadas en la punta
  const r = g.r, b = g.rc * 3, Q = g.o && g.o.pl;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3f2a14'; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.95); ctx.lineTo(r * 2.05 + b, r * 0.55); ctx.stroke();
  ctx.strokeStyle = '#a0703c'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.88); ctx.lineTo(r * 2.0 + b, r * 0.48); ctx.stroke();
  hpoly([[r * 1.35 + b, r * 0.5], [r * 2.15 + b, r * 0.3], [r * 2.3 + b, r * 0.62], [r * 1.4 + b, r * 0.78]], '#b91c1c', '#450a0a', 1.2);   // alas plegadas
  ctx.fillStyle = '#facc15'; ctx.fillRect(r * 1.62 + b, r * 0.42, 2, r * 0.4);
  hhand(8 + b, r * 0.62, '#f1c39a', '#9a6a45', 4); hhand(2, -r * 0.78, '#f1c39a', '#9a6a45', 4);
  const el = Q ? aaElOf(Q) : 0;   // el elemento activo late en la mano libre
  if (Q) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(g.t * 8); ctx.drawImage(rkGlowSpr(AA_EL[el].c), 2 - 9, -r * 0.78 - 9, 18, 18); ctx.restore(); }
}
function aaHeroTop(g) {   // cabeza rapada con la flecha azul que baja de la nuca a la frente
  const r = g.r, Q = g.o && g.o.pl, av = Q && aaAv(Q);
  const col = av ? '#e0f7ff' : AA_TAT;
  if (av) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + 0.08 * Math.sin(g.t * 10); ctx.drawImage(rkGlowSpr('125,211,252'), -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); ctx.restore(); }
  ctx.fillStyle = col; ctx.strokeStyle = av ? '#7dd3fc' : '#1e5f8a'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(-r * 0.98, -r * 0.13); ctx.lineTo(r * 0.28, -r * 0.13); ctx.lineTo(r * 0.28, -r * 0.36); ctx.lineTo(r * 0.78, 0); ctx.lineTo(r * 0.28, r * 0.36); ctx.lineTo(r * 0.28, r * 0.13); ctx.lineTo(-r * 0.98, r * 0.13); ctx.closePath(); ctx.fill(); ctx.stroke();
  hell(-r * 0.32, -r * 0.42, r * 0.36, r * 0.17, -0.5, 'rgba(255,255,255,.42)');   // brillo de la calva
}
function aaHeroFace(g) {
  const r = g.r, Q = g.o && g.o.pl, av = Q && aaAv(Q);
  for (const s of [-1, 1]) {
    if (av) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(rkGlowSpr('186,230,253'), r * 0.6 - 7, s * r * 0.36 - 7, 14, 14); ctx.restore(); hell(r * 0.6, s * r * 0.36, r * 0.15, r * 0.2, 0, '#ffffff'); }
    else { hell(r * 0.6, s * r * 0.36, r * 0.12, r * 0.17, 0, '#2b2420'); hcirc(r * 0.56, s * r * 0.33, r * 0.05, '#fff'); }
  }
  ctx.fillStyle = 'rgba(214,140,110,.55)'; ctx.beginPath(); ctx.arc(r * 0.72, 0, r * 0.12, -1.2, 1.2); ctx.fill();   // nariz
}
HEROES.aang = { head: '#f1c39a', suit: '#f5a524', line: '#5b3410', fist: '#f1c39a', back: aaHeroBack, weapon: aaHeroWeapon, top: aaHeroTop, face: aaHeroFace };

// ---------------------------------------------------------------- básico: el elemento activo
function aaShoot() {
  if (P.fireCd > 0) return false;
  const c = P.c; P.fireCd = 1 / (c.fireRate * P.rateMult);
  let el = aaElOf(); if (aaAv()) { P._aaCyc = ((P._aaCyc | 0) + 1) % 4; el = P._aaCyc; }
  aaFire(el, P.angle); P.recoil = 1; stats.shots++; return true;
}
function aaFire(el, a) {
  const c = P.c, x = P.x + Math.cos(a) * 16, y = P.y + Math.sin(a) * 16, d = c.dmg * P.wDmg;
  if (el === 0) { bulletOut(x, y, a, 760, d, { style: 'aaair', r: 7, life: 0.75, knock: 18 * (P.aaAir || 1), hitsLeft: 2 + (P.aaPierce || 0), color: '#e2f0ff' }); sfx('aawind'); }
  else if (el === 1) { bulletOut(x, y, a, 640, d * 0.9, { style: 'aawater', r: 6, life: 0.85, knock: 5, color: '#38bdf8', heal: 0.01 + (P.aaHeal || 0) * 0.1 }); sfx('aawater'); }
  else if (el === 2) { bulletOut(x, y, a, 500, d * 1.6, { style: 'aaearth', r: 9, life: 1.0, knock: 14, color: '#8a6a43', seed: Math.floor(Math.random() * 99) }); sfx('aarock'); }
  else { for (const k of [-1, 0, 1]) bulletOut(x, y, a + k * 0.11, 660, d * 0.45, { style: 'aafire', r: 5, life: 0.5, knock: 2, color: '#f97316' }); sfx('aafire'); }
}
AIB.aaair = {
  draw(b, x, y, a) {
    const g = ctx, ph = b._aa || (b._aa = Math.random() * 6), rot = game.t * 18 + ph; if (efBolaAire(g, x, y, a, b.r * 2.1, game.t + ph)) return;
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(rkGlowSpr('226,240,255'), -16, -16, 32, 32);
    g.globalAlpha = 0.5; g.strokeStyle = '#e0f2fe'; g.lineWidth = 1.4; g.lineCap = 'round';   // estelas de viento detrás
    for (const s of [-1, 1]) { efPua(g, -Math.cos(a) * 6 + s * -Math.sin(a) * 4, -Math.sin(a) * 6 + s * Math.cos(a) * 4, -Math.cos(a) * 24 + s * -Math.sin(a) * 6, -Math.sin(a) * 24 + s * Math.cos(a) * 6); }
    g.rotate(rot); g.globalAlpha = 0.95; g.strokeStyle = '#ffffff'; g.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) { efCurvo(g, 0, 0, 7.5 - i * 2, i * 2.1, i * 2.1 + 2.4); }   // remolino
    g.restore();
  },
  hit(b, e) {
    const a = Math.atan2(b.vy, b.vx); rkRing(e.x, e.y, 4, e.r + 16, 0.22, 3, '226,240,255', 0); rkSparks(e.x, e.y, 3, 220, '226,240,255', a, 0.8);
    rfx({ k: 'aagust', x: e.x, y: e.y, a, life: 0.35 });
  },
};
AIB.aawater = {
  draw(b, x, y, a) {
    const g = ctx, ux = Math.cos(a), uy = Math.sin(a), w = Math.sin(game.t * 20 + (b._aa || (b._aa = Math.random() * 6))) * 0.8;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4; g.drawImage(rkGlowSpr('56,189,248'), x - 16, y - 16, 32, 32); g.restore();
    for (let i = 3; i >= 1; i--) { g.globalAlpha = 0.5 - i * 0.1; g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(x - ux * i * 7 + uy * w * i, y - uy * i * 7 - ux * w * i, 3.6 - i * 0.7, 0, TAU); g.fill(); }   // gotas detrás
    g.globalAlpha = 1; g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = '#0ea5e9'; g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(4, -6, -4, -5); g.quadraticCurveTo(-11, 0, -4, 5); g.quadraticCurveTo(4, 6, 8, 0); g.fill();
    g.fillStyle = '#7dd3fc'; g.beginPath(); g.ellipse(1, -1.3, 4.5, 2.3, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(2.5, -2.2, 1.8, 1, 0, 0, TAU); g.fill();
    g.restore();
  },
  hit(b, e) {
    e.slow = Math.max(e.slow || 0, 1.2); if (b.heal) healAround(e.x, e.y, 170, 0, null, b.heal);
    for (let i = 0; i < 7; i++) { const a = Math.atan2(b.vy, b.vx) + rand(-1.3, 1.3), v = rand(80, 220); rfx({ k: 'aadrop', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.25, z: 0, vz: rand(60, 160), g: 600, life: rand(0.35, 0.55), s: rand(1.8, 3.2) }); }
    rkRing(e.x, e.y, 4, e.r + 12, 0.25, 2.5, '56,189,248', 0);
  },
};
AIB.aaearth = {
  draw(b, x, y, a) {
    const g = ctx; g.save(); g.globalAlpha = 0.25; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 4, y + 7, 8, 4, 0, 0, TAU); g.fill(); g.restore();   // sombra: la roca va levantada
    aaRock(g, x, y, 8.5, b.seed || 1, game.t * 6 + (b.seed || 0), 1); g.globalAlpha = 1;
  },
  hit(b, e) {
    stun(e, 0.3); game.shake = Math.max(game.shake, 2);
    for (let i = 0; i < 6; i++) { const a = rand(0, TAU), v = rand(90, 230); rfx({ k: 'aachip', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.25, z: 0, vz: rand(80, 200), g: 700, life: rand(0.4, 0.6), s: rand(2.5, 4.5), seed: i, rot: rand(0, 6) }); }
    for (let i = 0; i < 4; i++) kjDust(e.x + rand(-8, 8), e.y + rand(-8, 8), 12, 0.5, rand(-60, 60), rand(-60, 60));
  },
};
AIB.aafire = {
  draw(b, x, y, a) {
    const g = ctx, k = 0.5 + 0.5 * Math.sin(game.t * 40 + (b._aa || (b._aa = Math.random() * 6)));
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(rkGlowSpr('249,115,22'), x - 14, y - 14, 28, 28);
    g.globalCompositeOperation = 'source-over'; if (efLengua(g, 'fuego', x + Math.cos(a) * 9, y + Math.sin(a) * 9, 34, a + Math.PI, game.t + b._aa, 1)) { g.restore(); return; } g.globalCompositeOperation = 'lighter';
    g.fillStyle = '#f97316'; aaFlame(g, x, y, 4.2, a + Math.PI, k); g.fill(); g.fillStyle = '#fde047'; aaFlame(g, x, y, 2.4, a + Math.PI, k); g.fill(); g.restore();
  },
  hit(b, e) { applyDot(e, b.dmg * 0.8, 2, '#f97316'); rkSparks(e.x, e.y, 3, 180, '249,115,22'); rfx({ k: 'aapuff', x: e.x, y: e.y, life: 0.4 }); },
};

// ---------------------------------------------------------------- habilidad: cambiar de elemento (y onda del nuevo)
function aaRadius(Q) { return 150 * ((Q || P).aaBig ? 1.5 : 1); }
function aaSwitch() {
  const el = (aaElOf() + 1) % 4, R = aaRadius(); P.aaEl = el; P.aaSw = ((P.aaSw | 0) + 1) % 1000;
  if (el === 0) coneHit(R, TAU, 20 * P.wDmg, 90, true);
  else if (el === 1) { healAround(P.x, P.y, R * 1.5, 0, null, 0.12 + (P.aaHeal || 0)); for (const e of coneHit(R, TAU, 10 * P.wDmg, 10, true)) e.slow = Math.max(e.slow || 0, 2); }
  else if (el === 2) for (const e of coneHit(R, TAU, 30 * P.wDmg, 20, true)) stun(e, 1);
  else for (const e of coneHit(R, TAU, 25 * P.wDmg, 25, true)) applyDot(e, 10 * P.wDmg, 3, '#f97316');
  sfx(['aawind', 'aawater', 'aarock', 'aafire'][el]);
}
function aaSwitchFx(Q) {   // efectos del cambio (en cada cliente, al ver cambiar aaSw)
  const el = aaElOf(Q), R = aaRadius(Q), x = Q.x, y = Q.y, C = AA_EL[el].c;
  rfx({ k: 'aaicon', x, y, o: Q, el, life: 0.9 }); rkGlow(x, y, 70, 0.18, C);
  if (el === 0) {   // onda de aire: remolinos que salen girando y polvo
    rfx({ k: 'aaswirl', x, y, R, life: 0.55 }); rkRing(x, y, 10, R, 0.4, 4, C, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 16, 0.6, Math.cos(a) * 240, Math.sin(a) * 240); }
    game.shake = Math.max(game.shake, 3);
  } else if (el === 1) {   // ola de agua con espuma y gotas que saltan; brillos de curación
    rfx({ k: 'aawave', x, y, R, life: 0.6 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, v = rand(120, 240); rfx({ k: 'aadrop', x: x + Math.cos(a) * 20, y: y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.25, z: 0, vz: rand(100, 220), g: 600, life: rand(0.5, 0.75), s: rand(2, 3.5) }); }
    for (const P2 of players) if (!P2.dead && d2(P2.x, P2.y, x, y) < (R * 1.5) ** 2) for (let i = 0; i < 5; i++) rfx({ k: 'aaheal', x: P2.x + rand(-14, 14), y: P2.y + rand(-6, 10), life: rand(0.7, 1), d: i * 0.06 });
  } else if (el === 2) {   // anillo de columnas de roca que salen del suelo y se hunden
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rand(-0.1, 0.1); kfx({ k: 'aapillar', x: x + Math.cos(a) * R * 0.72, y: y + Math.sin(a) * R * 0.72, life: 1.1, s: rand(13, 18), seed: i + 1, d: i * 0.025 }); }
    kjCracks(x, y, 12, R * 0.9, 8, 1.2); kfx({ k: 'aacrack', x, y, life: 1.2, R: R * 0.55 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7, 18, 0.7, Math.cos(a) * 60, Math.sin(a) * 60); }
    game.shake = Math.max(game.shake, 6);
  } else {   // aro de fuego que se abre
    rfx({ k: 'aafring', x, y, R, life: 0.6 });
    for (let i = 0; i < 16; i++) { const a = rand(0, TAU), v = rand(150, 320); rfx({ k: 'aaember', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.3, life: rand(0.4, 0.7), s: rand(1.5, 3) }); }
    game.shake = Math.max(game.shake, 4);
  }
}

// ---------------------------------------------------------------- C: patinete de aire
function aaScooter() { P.aaScoot = 3; P._aaPush = 0; game.shake = Math.max(game.shake, 2); sfx('aawind'); }

// ---------------------------------------------------------------- ulti: Estado Avatar
function aaUltR(Q) { return 175 * ((Q || P).aaLeg ? 1.3 : 1); }
function aaUlt() {
  const L = 8 + (P.aaUltEvo ? 3 : 0); P.avatar = { t: L, L, id: Math.round(game.t * 1000) % 100000, k: 0, tick: 0.4 };
  coneHit(230, TAU, 60 * P.wDmg, 90, true); game.shake = Math.max(game.shake, 10); sfx('aaavatar');
}
function aaTick(dt) {
  if (P.aaScoot > 0) {
    P.aaScoot -= dt; P._aaPush = (P._aaPush || 0) - dt;
    if (P._aaPush <= 0) { P._aaPush = 0.15; coneHit(P.r + 30, TAU, 10 * P.wDmg, 45, true); }
  }
  const m = P.avatar; if (!m || m.t <= -0.8) return; m.t -= dt; if (m.t <= 0) return;
  m.tick -= dt; if (m.tick > 0) return; m.tick = 0.4; m.k = (m.k + 1) % 4;
  const hl = coneHit(aaUltR(), TAU, 16 * P.wDmg, m.k === 0 ? 40 : 8, true);
  for (const e of hl) { if (m.k === 1) e.slow = Math.max(e.slow || 0, 1); else if (m.k === 2) stun(e, 0.3); else if (m.k === 3) applyDot(e, 8 * P.wDmg, 2, '#f97316'); e.flash = Math.min(e.flash || 0, 0.04); }
  healAround(P.x, P.y, 280, 0, null, 0.008 * (P.aaUltEvo ? 2 : 1));
}

function aaBola(g, x, y, R, t, k) {   // la bola de aire: polvo que barre del suelo, una esfera transparente con el canto brillante y corrientes que la rodean en varios planos
  const low = OPT.fx === 'bajo'; g.globalAlpha = 0.5 * k; g.drawImage(cdSoft('30,60,90'), x - R * 1.15, y - R * 0.95, R * 2.5, R * 2.5); efCiclon(g, x, y, R * 1.35, t * 1.5, 0.55 * k, '150,205,240', '244,251,255');
  const im = efEstHoja('aaBola', 256, (q, H) => { const G = q.createRadialGradient(-H * 0.18, -H * 0.22, 0, 0, 0, H * 0.98); for (const [p, c] of [[0, 'rgba(255,255,255,.55)'], [0.3, 'rgba(206,234,250,.3)'], [0.7, 'rgba(128,190,230,.42)'], [0.9, 'rgba(222,243,255,.85)'], [0.97, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]) G.addColorStop(p, c); q.fillStyle = G; q.beginPath(); q.arc(0, 0, H * 0.98, 0, TAU); q.fill(); });
  const b = 1 + 0.035 * Math.sin(t * 13); g.globalAlpha = 0.9 * k; g.drawImage(im, x - R * b, y - R * b, R * b * 2, R * b * 2);
  for (let i = 0; i < (low ? 2 : 5); i++) { g.save(); g.translate(x, y); g.rotate(i * 1.26 + t * 0.9); g.scale(1, 0.32 + 0.16 * (i % 3)); alCola(g, 0, 0, R * 0.95, t * (8.5 + i) + i * 1.7, 3.6, R * 0.1, i % 2 ? '#bfe4fa' : '#ffffff', 0.95 * k); g.restore(); }
  if (!low) for (let i = 0; i < 8; i++) { const u = (t * (1.2 + srnd(i, 9571)) + srnd(i, 9572)) % 1, a = i * 0.8 + t * 5, d = R * (0.95 + 0.55 * u); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.2 + 0.3 * u), u, null, 0.5 * k * (1 - u), i); }
}

// ---------------------------------------------------------------- dibujo bajo los mobs
function aaGround(Q, cx, cy) {
  const st = Q._aa || (Q._aa = {}), g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (st.sw === undefined) st.sw = Q.aaSw | 0;
  if ((Q.aaSw | 0) !== st.sw) { st.sw = Q.aaSw | 0; aaSwitchFx(Q); }
  if (Q.aaScoot > 0) {   // bola de aire bajo los pies
    if (!st.sc) { st.sc = 1; rkRing(Q.x, Q.y, 6, 46, 0.3, 3, '226,240,255', 0); }
    const k = Math.min(1, Q.aaScoot / 0.25), R = 30 * k;
    g.save(); g.globalAlpha = 0.25 * k; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + 11, R * 1.05, R * 0.5, 0, 0, TAU); g.fill();
    if (artGet('fx-humo')) { aaBola(g, x, y, R * 1.55, t, k); } else {
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * k; g.drawImage(rkGlowSpr('226,240,255'), x - R * 1.8, y - R * 1.8, R * 3.6, R * 3.6);
    g.globalAlpha = 0.9 * k; g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a = t * 16 + i * TAU / 4; g.lineWidth = 2.4 - i * 0.3; efCurvo(g, x, y, R * (0.55 + i * 0.13), a, a + 2.2); } }
    g.restore();
    if (Math.random() < 0.5) { const mv = Math.hypot(Q.x - (st.lx ?? Q.x), Q.y - (st.ly ?? Q.y)) > 0.5, ba = (mv ? Math.atan2(Q.y - st.ly, Q.x - st.lx) : (Q.angle || 0)) + Math.PI + rand(-0.6, 0.6); rfx({ k: 'aagust', x: Q.x + Math.cos(ba) * 30, y: Q.y + Math.sin(ba) * 30, a: ba, life: 0.3, sm: 1 }); }
    st.lx = Q.x; st.ly = Q.y;
  } else if (st.sc) { st.sc = 0; rkRing(Q.x, Q.y, 10, 40, 0.3, 2, '226,240,255', 0); }
  const m = Q.avatar; if (!m || m.t <= -0.8) { st.av = 0; return; }
  if (st.av !== m.id) { st.av = m.id; st.end = 0; aaAvStart(Q); }
  if (!st.end && m.t <= 0) { st.end = 1; aaAvEnd(Q); }
  if (m.t > 0 && st.k !== m.k) {   // cada golpe del Estado Avatar suelta una onda del elemento que toca
    st.k = m.k; const R0 = aaUltR(Q), C = AA_EL[m.k].c;
    if (m.k === 0) { rfx({ k: 'aaswirl', x: Q.x, y: Q.y, R: R0, life: 0.4, lo: 1 }); }
    else if (m.k === 1) rfx({ k: 'aawave', x: Q.x, y: Q.y, R: R0, life: 0.45, lo: 1 });
    else if (m.k === 2) { for (let i = 0; i < 5; i++) { const a = game.t * 1.7 + i * TAU / 5; kfx({ k: 'aapillar', x: Q.x + Math.cos(a) * R0 * 0.92, y: Q.y + Math.sin(a) * R0 * 0.92, life: 0.6, s: 12, seed: i + 3 }); } game.shake = Math.max(game.shake, 2); }
    else rfx({ k: 'aafring', x: Q.x, y: Q.y, R: R0, life: 0.4, lo: 1 });
    rkRing(Q.x, Q.y, R0 * 0.3, R0, 0.35, 2, C, 0);
  }
  const age = m.L - m.t, inn = rkOut(Math.min(1, age / 0.5)), out = m.t > 0 ? 1 : Math.max(0, (m.t + 0.8) / 0.8), k = inn * out, R = aaUltR(Q);
  g.save();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22 * k; g.drawImage(rkGlowSpr('125,211,252'), x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.2);   // luz del Avatar en el suelo
  g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
  for (let i = 0; i < 10; i++) {   // remolino de polvo en el suelo, hacia fuera
    const u = (t * 0.6 + i * 0.1) % 1, rr = R * (0.35 + 0.85 * u), a0 = i * 0.63 - t * 2.5 + u * 1.5;
    g.globalAlpha = 0.28 * k * Math.sin(Math.PI * u); g.strokeStyle = '#d6c7a1'; g.lineWidth = 5 * (1 - u) + 1.5; efCurvo(g, x, y, rr, a0, a0 + 0.6);
  }
  g.globalAlpha = 0.5 * k; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5; efAlcance(g, x, y, R, -0.5);   // hasta dónde llega
  g.restore();
}
function aaAvStart(Q) {
  rkGlow(Q.x, Q.y, 200, 0.4, '186,230,253'); rfx({ k: 'aaburst', x: Q.x, y: Q.y, life: 0.9 });
  for (let i = 0; i < 4; i++) rkRing(Q.x, Q.y, 20, 240 - i * 25, 0.45 + i * 0.12, 6 - i, AA_EL[i].c, 0);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; kjDust(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 22, 0.8, Math.cos(a) * 260, Math.sin(a) * 260); }
  kjCracks(Q.x, Q.y, 14, 150, 9, 1.4); game.flash = Math.max(game.flash || 0, 0.12);
}
function aaAvEnd(Q) {
  const R = aaUltR(Q);
  rkRing(Q.x, Q.y, R, 30, 0.4, 4, '186,230,253', 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rfx({ k: 'aachip', x: Q.x + Math.cos(a) * R * 0.72, y: Q.y + Math.sin(a) * R * 0.72, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, drag: 0.25, z: 0, vz: 40, g: 500, life: 0.6, s: 7, seed: i, rot: a }); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; rfx({ k: 'aadrop', x: Q.x + Math.cos(a) * R * 0.5, y: Q.y + Math.sin(a) * R * 0.5, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, drag: 0.25, z: 0, vz: rand(60, 140), g: 600, life: 0.6, s: 3 }); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rfx({ k: 'aaember', x: Q.x + Math.cos(a) * R, y: Q.y + Math.sin(a) * R, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, drag: 0.25, life: 0.6, s: 2.5 }); }
}

// ---------------------------------------------------------------- dibujo sobre los mobs
function aaAir(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t, m = Q.avatar;
  if (!(m && m.t > -0.8)) {   // indicador: orbe del elemento activo que gira alrededor
    const el = aaElOf(Q), a = t * 3, ox = x + Math.cos(a) * 25, oy = y + Math.sin(a) * 25 - 4;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.65; g.drawImage(rkGlowSpr(AA_EL[el].c), ox - 9, oy - 9, 18, 18); g.restore();
    if (el === 0) { g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.arc(ox, oy, 3.4, t * 12, t * 12 + 4); g.stroke(); }
    else if (el === 1) { g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(ox, oy, 3.2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ox - 1, oy - 1, 1, 0, TAU); g.fill(); }
    else if (el === 2) { aaRock(g, ox, oy, 3.6, 5, t * 3, 1); g.globalAlpha = 1; }
    else { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#f97316'; aaFlame(g, ox, oy, 2.4, -Math.PI / 2, 0.5 + 0.5 * Math.sin(t * 30)); g.fill(); g.restore(); }
    return;
  }
  const age = m.L - m.t, inn = rkOut(Math.min(1, age / 0.5)), out = m.t > 0 ? 1 : Math.max(0, (m.t + 0.8) / 0.8), k = inn * out, R = aaUltR(Q);
  g.save(); g.lineCap = 'round';
  // aro de fuego en el borde (donde golpea)
  const aro = efAro(g, x, y, R * inn, k, t); g.globalCompositeOperation = 'lighter';
  if (!aro) for (let i = 0; i < 34; i++) {
    const a = i / 34 * TAU + t * 1.6, fx = x + Math.cos(a) * R * inn, fy = y + Math.sin(a) * R * inn, fl = 0.5 + 0.5 * Math.sin(t * 25 + i * 1.7);
    g.globalCompositeOperation = 'source-over'; const ok = efLengua(g, 'fuego', fx, fy, 74 + 16 * fl * (1 + i % 3 * 0.3), a - 1.05 + 0.3 * (i % 2), t + i * 0.37, 0.9 * k, i % 2); g.globalCompositeOperation = 'lighter'; if (ok) continue;
    g.globalAlpha = 0.75 * k; g.fillStyle = '#ea580c'; aaFlame(g, fx, fy, 7, a + 0.6, fl); g.fill();
    g.globalAlpha = 0.85 * k; g.fillStyle = '#fde047'; aaFlame(g, fx, fy, 3.4, a + 0.6, fl); g.fill();
  }
  // rocas que orbitan al revés
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 6; i++) { const a = -t * 1.3 + i * TAU / 6, rr = R * 0.74 * inn; aaRock(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr - 6, 9 + (i % 3) * 2, i + 11, -t * 2 + i, k); }
  g.globalAlpha = 1;
  // anillo de agua que ondula, con espuma
  g.globalCompositeOperation = 'lighter';
  const WR = R * 0.5 * inn; g.globalCompositeOperation = 'source-over'; const agua = efAgua(g, x, y, WR, 0.95 * k, t); g.globalCompositeOperation = 'lighter';
  if (!agua) for (let pass = 0; pass < 2; pass++) {
    g.beginPath();
    for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, rr = WR + Math.sin(a * 6 + t * 7) * 2.2 + Math.sin(a * 2 - t * 3) * 1.5; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.globalAlpha = (pass ? 0.9 : 0.5) * k; g.strokeStyle = pass ? '#7dd3fc' : '#0369a1'; g.lineWidth = pass ? 3 : 14; g.stroke();
  }
  g.globalAlpha = 0.9 * k; g.fillStyle = '#ffffff';
  if (!agua) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 2.2; g.beginPath(); g.arc(x + Math.cos(a) * WR, y + Math.sin(a) * WR, 1.8, 0, TAU); g.fill(); }
  // esfera de aire alrededor de Aang
  g.globalAlpha = 0.16 * k; g.drawImage(rkGlowSpr('226,240,255'), x - 46, y - 46, 92, 92);
  g.strokeStyle = '#ffffff';
  for (let i = 0; i < 5; i++) { const a = t * (9 + i) + i * 1.3, rr = 26 + i * 3.2; g.globalAlpha = (0.75 - i * 0.1) * k; g.lineWidth = 2.2 - i * 0.25; efCurvo(g, x, y, rr, a, a + 1.9); }
  g.restore();
}

// ---------------------------------------------------------------- partículas y marcas
aiReg('aa', {
  air(o, f, x, y, g) {
    const k = o.k, LO = o.lo ? 0.45 : 1;
    if (k === 'aagust') {   // ráfaga: arcos de viento que se abren
      const L = (o.sm ? 10 : 22) * (0.5 + rkOut(f)), a = o.a; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#f0f9ff'; g.lineWidth = o.sm ? 1.2 : 2; g.lineCap = 'round';
      for (const s of [-1, 0, 1]) { const ox = x - Math.sin(a) * s * 7, oy = y + Math.cos(a) * s * 7; efCurvo(g, ox - Math.cos(a) * L, oy - Math.sin(a) * L, L, a - 0.5, a + 0.5); }
    } else if (k === 'aadrop') {   // gota de agua (sube y cae)
      const z = Math.max(0, o.z || 0); g.globalAlpha = 0.25 * (1 - f); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 1, y + 2, o.s, o.s * 0.5, 0, 0, TAU); g.fill();
      g.globalAlpha = 1 - f * f; lgGota(g, x, y - z, o.s, o.vx, (o.vy || 0) - (o.vz || 0), '#38bdf8', 1);
    } else if (k === 'aachip') {   // trozo de roca que salta
      const z = Math.max(0, o.z || 0); aaRock(g, x, y - z, o.s, o.seed || 1, (o.rot || 0) + f * 6, 1 - f * f);
    } else if (k === 'aapuff') { const R = 6 + rkOut(f) * 14; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr('249,115,22'), x - R, y - R, R * 2, R * 2); }
    else if (k === 'aaember') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = f < 0.4 ? '#fde047' : '#f97316'; g.beginPath(); g.arc(x, y, o.s * (1 - f * 0.5), 0, TAU); g.fill(); }
    else if (k === 'aaswirl') {   // onda de aire: 8 remolinos que salen girando
      const p = rkOut(f), R = o.R * p; g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffffff'; g.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + f * 2.5; g.globalAlpha = 0.85 * (1 - f) * LO; g.lineWidth = 6 * (1 - f) + 1.5; efCurvo(g, x + Math.cos(a) * R * 0.85, y + Math.sin(a) * R * 0.85, R * 0.22, a + 1, a + 3.6); }
      g.globalAlpha = 0.25 * (1 - f) * LO; g.lineWidth = 16 * (1 - f); efCirc(g, x, y, R);
    } else if (k === 'aawave') {   // ola de agua: anillo grueso con cresta blanca
      const p = rkOut(f), R = o.R * p; g.lineCap = 'round'; if (R < 4 || efAgua(g, x, y, R, Math.min(1, (1 - f) * 1.8) * LO, game.t, 1.4)) return;
      g.globalAlpha = 0.55 * (1 - f) * LO; g.strokeStyle = '#0369a1'; g.lineWidth = 18 * (1 - f) + 4; efCirc(g, x, y, R);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * (1 - f) * LO; g.strokeStyle = '#38bdf8'; g.lineWidth = 8 * (1 - f) + 2; g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = R + 6 + Math.sin(a * 9 + f * 10) * 3; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    } else if (k === 'aafring') {   // aro de fuego que se abre
      const p = rkOut(f), R = o.R * p; if (R < 4 || efAro(g, x, y, R, Math.min(1, (1 - f) * 1.8) * LO, game.t)) return; g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + f, fl = 0.5 + 0.5 * Math.sin(game.t * 30 + i); g.globalCompositeOperation = 'source-over'; const ok = efLengua(g, 'fuego', x + Math.cos(a) * R, y + Math.sin(a) * R, 54 * (1 - f * 0.4), a, game.t + i * 0.37, (1 - f) * LO, i % 2); g.globalCompositeOperation = 'lighter'; if (ok) continue; g.globalAlpha = 0.85 * (1 - f) * LO; g.fillStyle = '#ea580c'; aaFlame(g, x + Math.cos(a) * R, y + Math.sin(a) * R, 7 * (1 - f * 0.5), a, fl); g.fill(); g.fillStyle = '#fde047'; aaFlame(g, x + Math.cos(a) * R, y + Math.sin(a) * R, 3.4 * (1 - f * 0.5), a, fl); g.fill(); }
    } else if (k === 'aaheal') {   // cruz de curación que sube
      if (o.t < (o.d || 0)) return; const ff = Math.min(1, (o.t - (o.d || 0)) / o.life * 1.2), yy = y - rkOut(ff) * 26;
      g.globalAlpha = 1 - ff; g.fillStyle = '#7dd3fc'; g.fillRect(x - 1.5, yy - 5, 3, 10); g.fillRect(x - 5, yy - 1.5, 10, 3);
    } else if (k === 'aaicon') {   // símbolo de la nación del nuevo elemento sobre la cabeza
      const Q = o.o, px = (Q ? Q.x - o.x : 0) + x, py = (Q ? Q.y - o.y : 0) + y - 40, sc = rkBack(Math.min(1, f * 5)) * (1 - Math.max(0, f - 0.75) * 2), E = AA_EL[o.el];
      g.save(); g.translate(px, py - f * 8); g.scale(sc, sc);
      g.fillStyle = 'rgba(15,23,42,.8)'; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = E.d; g.stroke();
      g.strokeStyle = E.d; g.fillStyle = E.d; aaSymbol(g, o.el, 0, 0, 8); g.restore();
    } else if (k === 'aaburst') {   // Estado Avatar: destello blanco azulado y rayos de luz
      g.globalCompositeOperation = 'lighter'; const R = 40 + rkOut(f) * 160;
      g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr('186,230,253'), x - R, y - R, R * 2, R * 2);
      g.strokeStyle = '#e0f2fe'; g.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2; g.globalAlpha = 0.8 * (1 - f); g.lineWidth = 3 * (1 - f) + 0.5; efPua(g, x + Math.cos(a) * R * 0.3, y + Math.sin(a) * R * 0.3, x + Math.cos(a) * R, y + Math.sin(a) * R); }
    }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'aapillar') {   // pico de roca que sale del suelo (visto desde arriba): sale, aguanta y se hunde
      const d = o.d || 0; if (o.t < d) return; const ff = (o.t - d) / (o.life - d);
      const up = ff < 0.15 ? rkBack(ff / 0.15) : ff > 0.75 ? 1 - (ff - 0.75) / 0.25 : 1, s = o.s * up;
      if (s <= 0.3) return;
      g.globalAlpha = 0.5 * up; g.fillStyle = '#2a1d10'; g.beginPath(); g.arc(x, y, s * 1.45, 0, TAU); g.fill();   // tierra removida alrededor
      g.globalAlpha = 0.4; g.fillStyle = '#000'; aaRockPath(g, x + s * 0.5, y + s * 0.6, s * 1.05, o.seed, o.seed); g.fill();   // sombra larga: está levantado
      aaRock(g, x, y - s * 0.25, s, o.seed, o.seed, 1);
      g.strokeStyle = 'rgba(59,42,23,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.8); g.lineTo(x + s * 0.05, y - s * 0.25); g.lineTo(x - s * 0.15, y + s * 0.3); g.stroke();
    } else if (o.k === 'aacrack') {   // suelo levantado bajo Aang
      g.globalAlpha = 0.4 * (1 - f); g.fillStyle = '#3b2a17'; g.beginPath(); g.arc(x, y, o.R * (0.6 + 0.4 * rkOut(Math.min(1, f * 4))), 0, TAU); g.fill();
    }
  },
});

// ---------------------------------------------------------------- sonidos (sintetizados)
SFX_EXTRA.aawind = (a) => { noiseBurst(a, 0.28, 0.05, 'bandpass', 1400); tone(a, 'sine', 520, 260, 0.2, 0.02); };
SFX_EXTRA.aawater = (a) => { noiseBurst(a, 0.2, 0.05, 'lowpass', 1200); tone(a, 'sine', 900, 400, 0.12, 0.03); };
SFX_EXTRA.aarock = (a) => { noiseBurst(a, 0.22, 0.09, 'lowpass', 380); tone(a, 'triangle', 110, 60, 0.18, 0.06); };
SFX_EXTRA.aafire = (a) => { noiseBurst(a, 0.3, 0.06, 'bandpass', 700); tone(a, 'sawtooth', 160, 90, 0.2, 0.015); };
SFX_EXTRA.aaavatar = (a) => { noiseBurst(a, 1.0, 0.08, 'lowpass', 900); [220, 330, 440, 660].forEach((f, i) => tone(a, 'sine', f, f * 1.01, 1.1, 0.04, i * 0.05)); tone(a, 'triangle', 55, 40, 1.2, 0.08); };

AIX.aang = {
  ab: aaSwitch, sec: aaScooter, abEvo() { P.aaBig = true; }, ultEvo() { P.aaUltEvo = true; }, ult: aaUlt, tick: aaTick, ground: aaGround, air: aaAir,
  bar() {
    const m = P.avatar; if (m && m.t > 0) return [m.t / m.L, '#7dd3fc', `Estado Avatar ${m.t.toFixed(1)} s`];
    if (P.aaScoot > 0) return [P.aaScoot / 3, '#e2f0ff', 'Patinete de aire'];
    const E = AA_EL[aaElOf()]; return [1, E.d, `Elemento: ${E.n}`];
  },
};
