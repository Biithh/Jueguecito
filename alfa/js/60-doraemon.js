'use strict';
// =============================================================== Doraemon: cañón de aire, Puerta mágica, Gorrocóptero y Bolsillo mágico
// Estética del anime: azul Doraemon, blanco, rojo del collar y amarillo del cascabel. Los inventos salen del bolsillo
// con el gesto clásico: el invento en alto, destello de rayos y su nombre. La Puerta mágica es rosa, se abre con luz
// blanca y Doraemon sale por la otra. Lógica de las habilidades + dibujo (motor RFX).

const DR_B = '14,165,233', DR_W = '240,249,255', DR_R = '239,68,68', DR_Y = '250,204,21', DR_P = '244,114,182';

// ---------------------------------------------------------------- cañón de aire (básico): un anillo de aire que avanza
function drawDrAir(b, x, y, a) {
  const g = ctx, ph = (game.t * 14 + (b._dr || (b._dr = Math.random() * 6))) % 1;
  const R = b.r, S = efEstHoja('draire', 128, (q, H) => {   // rosco de aire: anillo grueso visto de canto, blanco por delante y azul por detrás
    q.scale(H / 20, H / 20); q.lineCap = 'round'; for (const [w, col] of [[7.4, 'rgba(38,120,190,.55)'], [5.4, '#8fd3f7'], [3, '#e6f7ff'], [1.2, '#ffffff']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.ellipse(0, 0, 6.2, 14, 0, 0, TAU); q.stroke(); }
    q.strokeStyle = 'rgba(38,120,190,.5)'; q.lineWidth = 1; for (let i = 0; i < 9; i++) { const b2 = i * TAU / 9; q.beginPath(); q.moveTo(Math.cos(b2) * 4, Math.sin(b2) * 11.6); q.quadraticCurveTo(Math.cos(b2 + 0.2) * 7, Math.sin(b2 + 0.2) * 14, Math.cos(b2 + 0.32) * 8.2, Math.sin(b2 + 0.32) * 16); q.stroke(); }
  }), cr = b._dn === undefined ? (b._dn = game.t, 0) : Math.min(1, (game.t - b._dn) / 0.12), z = R * (0.9 + 1.0 * cr);
  g.save(); g.translate(x, y); g.rotate(a);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.4; g.drawImage(rkGlowSpr(DR_W), -R * 3.5, -R * 1.6, R * 4, R * 3.2); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) { const q = (ph + i / 3) % 1, y2 = (i - 1) * R * 0.75; g.globalAlpha = 0.7 * (1 - q); g.strokeStyle = i % 2 ? '#ffffff' : '#9ddcfb'; g.lineWidth = 2.2 * (1 - q) + 0.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-R * (0.8 + q * 1.4), y2); g.quadraticCurveTo(-R * (1.5 + q * 1.6), y2 + R * 0.35 * Math.sin(q * 6 + i), -R * (2.3 + q * 1.8), y2 * 0.5); g.stroke(); }   // vetas de aire que arrastra
  g.globalAlpha = 0.95; const pu = 1 + 0.08 * Math.sin(ph * TAU); g.drawImage(S, -z, -z * pu, z * 2, z * 2 * pu);
  g.restore(); g.globalAlpha = 1;
}
function drAirHit(b, e) {   // ¡pum! onda de aire, polvo y rayitas de viento
  const a = Math.atan2(b.vy, b.vx); rkRing(e.x, e.y, 4, e.r + 26, 0.25, 4, DR_W, 0); rkGlow(e.x, e.y, 36, 0.12, DR_B);
  for (let i = 0; i < 4; i++) rfx({ k: 'drwind', x: e.x, y: e.y, a: a + rand(-0.6, 0.6), life: 0.3, L: rand(14, 24) }); kjDust(e.x, e.y, 14, 0.4, Math.cos(a) * 80, Math.sin(a) * 80);
}

// ---------------------------------------------------------------- Puerta mágica (habilidad)
function drDoor() {
  const t = H.aim(380), x0 = P.x, y0 = P.y, Q = P, vj = P._vj;
  zones.push({ type: 'drdoor', x: x0, y: y0, r: 30, t: 0, life: 0.8, a: P.angle, out: false });
  zones.push({ type: 'drdoor', x: t.x, y: t.y, r: 30, t: 0, life: 1.0, a: P.angle, out: true });
  sfx('magic');
  later(0.25, () => {   // cruza: aparece en la otra puerta y los mobs de alrededor salen despedidos
    if (P._vj !== vj) return;
    P.x = clamp(t.x, P.r, WORLD.w - P.r); P.y = clamp(t.y, P.r, WORLD.h - P.r); if (game.arena) keepInArena(P, game.arena); pushOutSolids(P);
    for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d > 130 + e.r) continue; damageEnemy(e, 35 * P.wDmg); if (e.type !== 'jefe') { e.x += dx / d * 90; e.y += dy / d * 90; } stun(e, 0.4); }
    rkRing(P.x, P.y, 10, 140, 0.35, 6, DR_W, 0); rkGlow(P.x, P.y, 110, 0.3, DR_P); game.shake = Math.max(game.shake, 5);
    if (P.doorHeal) H.heal(0.1);
    void x0; void y0; void Q;
  });
}
function drawDrDoor(z, cx, cy) {   // puerta rosa de pie: se abre (la hoja gira) con luz blanca dentro y se cierra
  const g = ctx, x = z.x - cx, y = z.y - cy, f = z.t / z.life, W = 30, H = 52;
  const appear = rkBack(Math.min(1, z.t / 0.15)), vanish = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1, open = Math.sin(Math.min(1, z.t / (z.life * 0.7)) * Math.PI);
  if (!z._dr) { z._dr = 1; rkGlow(z.x, z.y, 70, 0.3, DR_P); for (let i = 0; i < 8; i++) rfx({ k: 'drspark', x: z.x + rand(-20, 20), y: z.y - rand(10, 50), life: rand(0.4, 0.8), vy: -rand(20, 50) }); }
  g.save(); g.translate(x, y); g.scale(appear * vanish, appear * vanish);
  g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(4, 4, W * 0.7, 9, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  const im = artGet('fx-puerta'); if (im) {   // puerta modelada (arte/puerta.py): cinco aperturas, y la luz que se derrama por el suelo
    const k = Math.min(4, Math.round(open * 4.4)), q = im.naturalWidth / 500; g.globalAlpha = 0.3; g.drawImage(cdSoft('0,0,0'), -34, -22, 76, 38); g.globalAlpha = 1; g.drawImage(im, k * 100 * q, 0, 100 * q, 150 * q, -27.5, -76, 55, 82.5);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * open; g.drawImage(cdSoft('200,236,255'), -30, -80, 74, 92); g.globalAlpha = 0.42 * open; g.beginPath(); g.moveTo(-10, 0); g.lineTo(15, 0); g.lineTo(30, 30); g.lineTo(-18, 30); g.closePath(); g.save(); g.clip(); g.drawImage(cdSoft('220,244,255'), -34, -30, 80, 60); g.restore(); g.restore(); return;
  }
  hrect(-W / 2 - 3, -H, W + 6, H + 3, '#be185d', '#500724', 2, 3);   // marco
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = open; g.drawImage(rkGlowSpr(DR_W), -W * 0.9, -H - 10, W * 1.8, H * 1.3); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.fillStyle = `rgba(255,255,255,${0.9 * open})`; g.fillRect(-W / 2, -H + 3, W, H - 3);   // luz del otro lado
  const leaf = W * (1 - open * 0.85); hrect(-W / 2, -H + 3, leaf, H - 3, '#f472b6', '#9d174d', 1.5, 2);   // la hoja
  if (leaf > 8) hcirc(-W / 2 + leaf - 5, -H / 2, 2.6, '#facc15', '#854d0e', 1);   // pomo
  g.restore();
}

// ---------------------------------------------------------------- Gorrocóptero (C): vuela por encima de los mobs
function drCopter() { P.copter = 2 + (P.copterLong || 0); rkRing(P.x, P.y, 6, 60, 0.3, 4, DR_W, 0); for (let i = 0; i < 6; i++) kjDust(P.x, P.y, 16, 0.5, Math.cos(i) * 90, Math.sin(i) * 90); sfx('dash'); }
function drCopterAir(Q, cx, cy) {
  if (!(Q.copter > 0)) return; const g = ctx, x = Q.x - cx, y = Q.y - cy - 10, t = game.t, k = Math.min(1, Q.copter / 0.3);
  if (Math.random() < 0.4) rfx({ k: 'drwind', x: Q.x + rand(-12, 12), y: Q.y + 8, a: Math.PI / 2 + rand(-0.6, 0.6), life: 0.25, L: 10 });
  g.globalAlpha = 0.35 * k; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 10, y + 26, Q.r * 0.9, Q.r * 0.45, 0, 0, TAU); g.fill();   // sombra lejos de la ficha: va volando
  g.save(); g.translate(x, y - Q.r * 0.2); g.globalAlpha = k; g.scale(1.35, 1.35);
  if (artGet('fx-inventos')) {   // hélice modelada: tres copias que se desvanecen hacen el giro, y el disco de aire alrededor
    g.globalAlpha = 0.3 * k; g.drawImage(cdSoft('255,236,150'), -25, -25, 50, 50); for (let i = 5; i >= 0; i--) { g.save(); g.rotate(t * 34 - i * 0.17); g.globalAlpha = k * (i ? 0.5 - i * 0.07 : 0.85); drIcon(g, 7, 19); g.restore(); } g.restore(); g.globalAlpha = 1; return; }
  g.fillStyle = '#ca8a04'; g.fillRect(-1.5, -4, 3, 6);   // palito
  g.globalAlpha = 0.55 * k; g.fillStyle = '#fde047'; g.beginPath(); g.ellipse(0, -4, 17, 17 * 0.35, 0, 0, TAU); g.fill();   // hélice girando (mancha borrosa)
  g.globalAlpha = k; g.strokeStyle = '#facc15'; g.lineWidth = 3; g.lineCap = 'round'; const a = t * 40; g.beginPath(); g.moveTo(Math.cos(a) * 17, -4 + Math.sin(a) * 6); g.lineTo(-Math.cos(a) * 17, -4 - Math.sin(a) * 6); g.stroke();
  hcirc(0, -4, 2.5, '#eab308', '#713f12', 1); g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- Bolsillo mágico (ulti): saca inventos seguidos
// Cada invento: nombre, dibujo pequeño (para el gesto de sacarlo) y qué hace. La ulti los saca al azar sin repetir el
// anterior y acaba vaciando el bolsillo; la C saca uno al azar (incluido el gorrocóptero).
function drCone(a, R, half, fn) { for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d > R + e.r) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > half) continue; fn(e, dx / d, dy / d); } }
const DR_GADGETS = [
  { n: 'Linterna reductora', go() { const a = P.angle; drCone(a, 300, 0.5, e => { damageEnemy(e, 45 * P.wDmg); stun(e, 1.2); rfx({ k: 'drshrink', x: e.x, y: e.y, e, life: 1.2, r: e.r }); }); rfx({ k: 'drlight', x: P.x, y: P.y, a, o: P, life: 0.7, col: '254,240,138' }); } },
  { n: 'Cañón de aire gigante', go() { const a = P.angle; drCone(a, 330, 0.6, (e, ux, uy) => { damageEnemy(e, 60 * P.wDmg); if (e.type !== 'jefe') { e.x += ux * 120; e.y += uy * 120; } kjDust(e.x, e.y, 18, 0.5, ux * 100, uy * 100); }); rfx({ k: 'drblast', x: P.x, y: P.y, a, life: 0.6 }); game.shake = Math.max(game.shake, 9); } },
  { n: '¡Dorayakis!', go() { healAround(P.x, P.y, 300, 0, null, 0.12 * (P.dorayakiPow || 1)); for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 300 * 300) for (let i = 0; i < 4; i++) rfx({ k: 'drcake', x: P.x, y: P.y, tx: Q.x + rand(-12, 12), ty: Q.y + rand(-12, 12), life: rand(0.5, 0.85), rot: Math.random() * TAU }); rkRing(P.x, P.y, 10, 300, 0.5, 5, DR_Y, 0); } },
  { n: 'Abanico del viento', go() { const a = P.angle; drCone(a, 360, 0.75, (e, ux, uy) => { damageEnemy(e, 30 * P.wDmg); if (e.type !== 'jefe') { e.x += ux * 170; e.y += uy * 170; } stun(e, 0.5); }); for (let i = 0; i < 14; i++) rfx({ k: 'drgust', x: P.x, y: P.y, a: a + rand(-0.7, 0.7), d0: rand(20, 60), sp: rand(380, 560), life: rand(0.5, 0.8), leaf: i % 3 === 0, rot: Math.random() * TAU }); rfx({ k: 'drfan', x: P.x, y: P.y, a, o: P, life: 0.45 }); game.shake = Math.max(game.shake, 6); } },
  { n: 'Linterna amplificadora', go() { H.buff('Dmg', 4); rfx({ k: 'drbig', x: P.x, y: P.y, o: P, life: 4 }); rfx({ k: 'drlight', x: P.x, y: P.y, a: -Math.PI / 2, o: P, life: 0.5, col: '125,211,252', self: true }); rkGlow(P.x, P.y, 120, 0.4, DR_B); } },
  { n: 'Pañuelo del tiempo', go() { const t = H.near(360) || H.aim(260); rfx({ k: 'drcloth', x: t.x, y: t.y, life: 1.4, rot: Math.random() * TAU }); later(0.45, () => { for (const e of enemies) if (!e.dead && d2(e.x, e.y, t.x, t.y) < (130 + e.r) ** 2) { damageEnemy(e, 70 * P.wDmg); e.slow = Math.max(e.slow || 0, 0.6); stun(e, 0.8); rfx({ k: 'drclock', x: e.x, y: e.y, e, life: 1 }); } rkRing(t.x, t.y, 10, 130, 0.4, 5, '168,85,247', 6); }); } },
  { n: '¡¡UN RATÓN!!', go() { rfx({ k: 'drmouse', x: P.x + Math.cos(P.angle) * 26, y: P.y + Math.sin(P.angle) * 26, a: P.angle, life: 1.2 }); rfx({ k: 'drpanic', x: P.x, y: P.y, o: P, life: 1.2 }); for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (250 + e.r) ** 2) { stun(e, 1.5); damageEnemy(e, 25 * P.wDmg); } for (let w = 0; w < 3; w++) { const o = rfx({ k: 'drscream', x: P.x, y: P.y, life: 0.5, R: 250 }); o.t = -w * 0.1; } game.shake = Math.max(game.shake, 7); } },
  { n: 'Gorrocóptero', go() { drCopter(); } },
];
function drPull(i) {   // el gesto de sacar el invento: sale del bolsillo, en alto con rayos y su nombre
  rfx({ k: 'drgadget', x: P.x, y: P.y, o: P, life: 1.2, n: i }); rkGlow(P.x, P.y, 90, 0.3, DR_Y); for (let j = 0; j < 6; j++) rfx({ k: 'drspark', x: P.x + rand(-14, 14), y: P.y - rand(20, 50), life: rand(0.5, 0.9), vy: -rand(20, 60) }); sfx('magic');
  DR_GADGETS[i].go();
}
function drRandomGadget() { let i; do i = Math.floor(Math.random() * DR_GADGETS.length); while (i === P.lastGadget && DR_GADGETS.length > 1); P.lastGadget = i; drPull(i); }
function drPocketTick(dt) {
  if (!(P.pocket > 0)) return; P.pocket -= dt; P.pocketT = (P.pocketT || 0) - dt;
  if (P.pocket <= 0) { P.pocket = 0; drPocketFinale(); return; }
  if (P.pocketT > 0) return; P.pocketT = 0.9 / (P.pocketFast || 1);
  let i; do i = Math.floor(Math.random() * (DR_GADGETS.length - 1)); while (i === P.lastGadget); P.lastGadget = i; drPull(i);   // en la ulti no sale el gorrocóptero
}
function drPocketFinale() {   // ¡bolsillo vaciado!: todos los inventos salen volando y una onda de aire gigante
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (320 + e.r) ** 2) { damageEnemy(e, 80 * P.wDmg); const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (e.type !== 'jefe') { e.x += dx / d * 100; e.y += dy / d * 100; } }
  rkGlow(P.x, P.y, 300, 0.5, DR_W); rkGlow(P.x, P.y, 160, 0.4, DR_Y); for (let w = 0; w < 3; w++) { const o = rfx({ k: 'drscream', x: P.x, y: P.y, life: 0.6, R: 320, air: true }); o.t = -w * 0.08; }
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; rfx({ k: 'drfly', x: P.x, y: P.y, vx: Math.cos(a) * rand(200, 340), vy: Math.sin(a) * rand(200, 340), z: 10, vz: rand(150, 300), g: 500, life: rand(1, 1.4), n: i % 7, rot: Math.random() * TAU, vr: rand(-8, 8) }); }
  addText(P.x, P.y - 60, '¡Bolsillo vaciado!', '#38bdf8', 20, true, 1.3); game.shake = Math.max(game.shake, 16); game.flash = Math.max(game.flash || 0, 0.25); sfx('ult', 'doraemon');
}
function drPocketGround(Q, cx, cy) {   // mientras dura: el bolsillo brilla y suelta estrellitas
  if (!(Q.pocket > 0)) return; const g = ctx, x = Q.x - cx + Math.cos(Q.angle) * Q.r * 0.45, y = Q.y - cy + Math.sin(Q.angle) * Q.r * 0.45, k = Math.min(1, Q.pocket / 0.4);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.55 + 0.2 * Math.sin(game.t * 9)) * k; g.drawImage(rkGlowSpr(DR_Y), x - 34, y - 34, 68, 68); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.globalAlpha = 0.35 * k; g.strokeStyle = `rgb(${DR_Y})`; g.lineWidth = 2; efAlcance(g, Q.x - cx, Q.y - cy, 46); g.globalAlpha = 1;
  if (Math.random() < 0.35) rfx({ k: 'drspark', x: Q.x + rand(-24, 24), y: Q.y + rand(-24, 24), life: 0.6, vy: -40 });
}
function drIcon(g, n, s) {   // cada invento: pieza modelada (arte/inventos.py) con su sombra; debajo, el dibujo de respaldo mientras carga la foto
  const im = artGet('fx-inventos'), so = im && efHoja('fx-inventos', '#000000', 800, 100);
  if (im) { const N = im.naturalHeight, q = s * (n === 7 ? 1.25 : 1.42); g.save(); if (n === 3) g.rotate(-Math.PI / 2); if (so) { const a = g.globalAlpha; g.globalAlpha = a * 0.35; g.drawImage(so, n * 100, 0, 100, 100, -q + s * 0.08, -q + s * 0.16, q * 2, q * 2); g.globalAlpha = a; } g.drawImage(im, n * N, 0, N, N, -q, -q, q * 2, q * 2); g.restore(); return; }
  if (n === 0) { hrect(-s * 0.9, -s * 0.3, s * 1.2, s * 0.6, '#64748b', '#1e293b', 1.2, 2); hrect(s * 0.3, -s * 0.5, s * 0.6, s, '#94a3b8', '#1e293b', 1.2, 2); hcirc(s * 0.9, 0, s * 0.35, '#fde047'); }
  else if (n === 1) { hrect(-s, -s * 0.45, s * 1.8, s * 0.9, '#475569', '#0f172a', 1.5, s * 0.4); hcirc(s * 0.8, 0, s * 0.42, '#1e293b', '#94a3b8', 1.2); }
  else if (n === 2) { hell(0, 0, s, s * 0.7, 0, '#b45309', '#451a03', 1.5); g.fillStyle = '#7c2d12'; g.fillRect(-s, -s * 0.1, s * 2, s * 0.2); hell(-s * 0.3, -s * 0.3, s * 0.3, s * 0.15, 0, 'rgba(255,255,255,.3)'); }
  else if (n === 3) { g.fillStyle = '#16a34a'; g.strokeStyle = '#14532d'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, s * 0.2); g.quadraticCurveTo(-s * 1.1, -s * 0.6, 0, -s * 1.1); g.quadraticCurveTo(s * 1.1, -s * 0.6, 0, s * 0.2); g.fill(); g.stroke(); hrect(-s * 0.1, 0, s * 0.2, s * 0.9, '#a16207', '#422006', 1, 1); }
  else if (n === 4) { hrect(-s * 0.9, -s * 0.35, s * 1.3, s * 0.7, '#0ea5e9', '#0c4a6e', 1.2, 2); hrect(s * 0.3, -s * 0.55, s * 0.6, s * 1.1, '#38bdf8', '#0c4a6e', 1.2, 2); hcirc(s * 0.95, 0, s * 0.35, '#e0f2fe'); }
  else if (n === 5) { g.save(); g.rotate(0.2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#dc2626' : '#2563eb'; g.fillRect(-s + i * s / 2, -s + j * s / 2, s / 2, s / 2); } g.strokeStyle = '#111'; g.lineWidth = 1; g.strokeRect(-s, -s, s * 2, s * 2); g.restore(); }
  else if (n === 6) { hell(0, 0, s * 0.8, s * 0.5, 0, '#9ca3af', '#374151', 1.2); hcirc(s * 0.7, -s * 0.35, s * 0.25, '#d1d5db', '#374151', 1); hcirc(s * 0.75, s * 0.35, s * 0.25, '#d1d5db', '#374151', 1); g.strokeStyle = '#374151'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-s * 0.8, 0); g.quadraticCurveTo(-s * 1.3, s * 0.5, -s * 1.1, s); g.stroke(); }
  else { hcirc(0, s * 0.2, s * 0.3, '#ca8a04'); g.strokeStyle = '#facc15'; g.lineWidth = 3; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); }
}

// ---------------------------------------------------------------- capas
function drawDoraGround(cx, cy) {
  for (const z of zones) if (z.type === 'drdoor') drawDrDoor(z, cx, cy);
  for (const Q of players) if (!Q.dead && Q.c.id === 'doraemon') drPocketGround(Q, cx, cy);
}
function drawDoraAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 100 || o.k.charCodeAt(1) !== 114) continue;   // solo las 'dr…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'drwind') { const L = o.L * (1 - f * 0.4), d = 10 + f * 30; g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#e0f2fe'; g.lineWidth = 2; g.lineCap = 'round'; efPua(g, x + Math.cos(o.a) * d, y + Math.sin(o.a) * d, x + Math.cos(o.a) * (d + L), y + Math.sin(o.a) * (d + L)); }
    else if (o.k === 'drspark') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(DR_Y), x - 4, y + (o.vy || 0) * o.t - 4, 8, 8); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'drgadget') {   // el gesto del anime: el invento en alto con rayos y su nombre
      const nuevo = RFX.some(q => q !== o && q.k === 'drgadget' && q.o === o.o && q.t < o.t && q.t >= 0); if (nuevo) { o.t = Math.max(o.t, o.life * 0.92); }   // si ya saca otro invento, el anterior se retira y los nombres no se pisan
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy - 46 - Math.min(1, f * 5) * 14, sc = rkBack(Math.min(1, f * 5)), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
      g.save(); g.translate(qx, qy); g.globalAlpha = al * 0.6; g.globalCompositeOperation = 'lighter'; const HZ = g.createRadialGradient(0, 0, 4, 0, 0, 78); HZ.addColorStop(0, `rgba(${DR_Y},.95)`); HZ.addColorStop(0.45, `rgba(${DR_Y},.45)`); HZ.addColorStop(1, `rgba(${DR_Y},0)`); g.fillStyle = HZ; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + o.t * (i % 2 ? 1.1 : -0.7), w = 0.07 + 0.07 * srnd(i, 3051), l = (54 + 24 * srnd(i, 3052)) * sc; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); g.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); g.closePath(); g.fill(); } g.drawImage(rkGlowSpr(DR_W), -26 * sc, -26 * sc, 52 * sc, 52 * sc);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; g.scale(sc, sc); drIcon(g, o.n, 20); g.restore();
      if (!nuevo) { g.globalAlpha = al; g.font = '900 16px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#0c4a6e'; const tx = DR_GADGETS[o.n].n; g.strokeText(tx, qx, qy - 31); g.fillStyle = '#fff'; g.fillText(tx, qx, qy - 31); }
    }
    else if (o.k === 'drlight') {   // cono de luz de la linterna (amarilla reduce, azul agranda)
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, al = Math.sin(Math.min(1, f) * Math.PI), L = o.self ? 70 : 300, h = o.self ? 1.2 : 0.5;
      efHazLuz(g, qx, qy, L, o.a, h, o.col, al, game.t + o.x); if (!o.self) for (let i = 0; i < 3; i++) { const u = (o.t * 1.5 + i / 3) % 1, R = L * (1 - u * 0.86); g.globalAlpha = 1; efArco(g, qx, qy, R, 0.35, '#ffe27a', al * 0.5 * Math.sin(Math.PI * u), o.a, h * 1.7); }   // lo que toca encoge: ondas que vuelven hacia la linterna
      g.globalCompositeOperation = 'source-over';
    }
    else if (o.k === 'drgust') { const d = o.d0 + o.sp * o.t * (1 - f * 0.5), x2 = o.x + Math.cos(o.a) * d - cx, y2 = o.y + Math.sin(o.a) * d - cy; g.globalAlpha = 1 - f;
      if (o.leaf) { g.globalAlpha = 1; efHojilla(g, x2, y2, 17, Math.floor(o.rot * 10), 0, '#6fd35c', game.t, 1 - f); }
      else { const L = 34 * (1 - f * 0.5), w = 2.4 * (1 - f) + 0.6; g.save(); g.translate(x2, y2); g.rotate(o.a + Math.sin(o.rot) * 0.2); g.fillStyle = '#f0f9ff'; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * 0.2, -w - 5 * Math.sin(o.rot), L * 0.3, 0); g.quadraticCurveTo(-L * 0.2, w - 5 * Math.sin(o.rot), -L, 0); g.fill(); g.restore(); } }
    else if (o.k === 'drfan') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, sw = o.a - 1 + rkOut(f) * 2; g.save(); g.translate(qx + Math.cos(sw) * 30, qy + Math.sin(sw) * 30); g.rotate(sw + Math.PI / 2); g.scale(1.8, 1.8); g.globalAlpha = 1 - Math.max(0, f - 0.7) * 3; drIcon(g, 3, 12); g.restore(); g.globalAlpha = 1; efTajo(g, qx, qy, 78, sw, sw - o.a + 1.05, 1, f, '#bfe9ff', 0.8 * (1 - f)); if (f < 0.98) efCanonazo(g, qx, qy, o.a, 300, 1.5, f, '#a9def8', '#ffffff', false); }   // el abanico barre el aire
    else if (o.k === 'drbig') {   // linterna amplificadora: un Doraemon gigante y translúcido detrás de él
      const Q = o.o; if (!Q || Q.dead) { o.t = o.life; continue; } const k = Math.min(1, o.t / 0.3, (o.life - o.t) / 0.4), sc = 1 + 1.2 * rkBack(Math.min(1, o.t / 0.35));
      g.globalAlpha = 0.32 * k; drawAvatar(Q.c, Q.x - cx, Q.y - cy, Q.angle, { scale: sc, t: game.t }); g.globalAlpha = 1;
      if (Math.random() < 0.2) rfx({ k: 'drspark', x: Q.x + rand(-40, 40), y: Q.y + rand(-40, 40), life: 0.5, vy: -30 });
    }
    else if (o.k === 'drcloth') {   // pañuelo del tiempo: baja ondeando, cubre la zona y se va
      const down = Math.min(1, f / 0.32), S = 105 * (0.4 + 0.6 * rkOut(down)), z = (1 - down) * 120, al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1; g.save(); g.translate(x, y - z); g.rotate(o.rot + Math.sin(o.t * 6) * 0.1 * (1 - down)); { const im = artGet('fx-panuelo'); if (im) {   // tela modelada (arte/enseres.py panuelo): ondea al bajar y se posa con pliegues
        const so = efHoja('fx-panuelo', '#000000', 520, 260), w = im.naturalWidth / 2, q = S * 1.24, m = clamp((down - 0.7) / 0.3, 0, 1), P = (k, a2) => { if (a2 > 0.01) { g.globalAlpha = a2; g.drawImage(im, k * w, 0, w, im.naturalHeight, -q, -q, q * 2, q * 2); } }; if (so) { g.save(); g.rotate(-o.rot); g.translate(4 + z * 0.35, 7 + z * 1.05); g.rotate(o.rot); g.globalAlpha = al * 0.34; g.drawImage(so, 0, 0, 260, 260, -q, -q, q * 2, q * 2); g.restore(); }
        const fl = 1 + 0.05 * Math.sin(o.t * 17) * (1 - m); g.scale(fl, 2 - fl); P(0, al * (1 - m)); P(1, al * (m > 0 ? Math.max(m, 0.001) : 0)); g.restore(); g.globalAlpha = 1; if (down >= 1 && !o.done) { o.done = 1; rkGlow(o.x, o.y, 140, 0.3, '168,85,247'); kjDust(o.x, o.y, 50, 0.7); } continue;
      } }
      g.globalAlpha = al * 0.55;
      const n = 6, c = S * 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#dc2626' : '#2563eb'; const w = Math.sin(o.t * 8 + i + j) * 3 * (1 - down * 0.7); g.fillRect(-S + i * c, -S + j * c + w, c + 0.5, c + 0.5); } g.strokeStyle = '#111827'; g.lineWidth = 2; g.strokeRect(-S, -S, S * 2, S * 2); g.restore(); g.globalAlpha = 1;
      if (down >= 1 && !o.done) { o.done = 1; rkGlow(o.x, o.y, 140, 0.3, '168,85,247'); kjDust(o.x, o.y, 50, 0.7); }
    }
    else if (o.k === 'drclock') { const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } const ex = e.x - cx, ey = e.y - cy - e.r - 12; g.globalAlpha = 1 - f; hcirc(ex, ey, 7, '#f5f3ff', '#6d28d9', 1.5); g.strokeStyle = '#6d28d9'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.cos(o.t * 14) * 5, ey + Math.sin(o.t * 14) * 5); g.moveTo(ex, ey); g.lineTo(ex, ey - 4); g.stroke(); }
    else if (o.k === 'drmouse') { const run = o.t * 140, mx = x + Math.cos(o.a) * run, my = y + Math.sin(o.a) * run + Math.sin(o.t * 30) * 2; g.save(); g.translate(mx, my); g.rotate(o.a); g.globalAlpha = 1 - Math.max(0, f - 0.8) * 5; drIcon(g, 6, 7); g.restore(); g.globalAlpha = 1; }
    else if (o.k === 'drpanic') {   // Doraemon se asusta: gotas de sudor, «!!» y tiembla
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx + Math.sin(o.t * 70) * 2, qy = (Q ? Q.y : o.y) - cy, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; g.globalAlpha = al; g.font = '900 22px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#7f1d1d'; g.strokeText('!!', qx + 18, qy - 26); g.fillStyle = '#fde047'; g.fillText('!!', qx + 18, qy - 26);
      for (let i = 0; i < 3; i++) { const p = (o.t * 2 + i / 3) % 1; g.globalAlpha = al * (1 - p); lgGota(g, qx + (i - 1) * 14, qy - 18 + p * 30, 3, 0, 60, '#7dd3fc', 1); } }
    else if (o.k === 'drscream') { if (f < 0) continue; const R = o.R * rkOut(f), c = o.air ? '#dff3ff' : '#ffe9a0', n = 26; g.save(); if (!efOnda(g, x, y, R, f, c, 0.55 * (1 - f))) { g.globalAlpha = 0.4 * (1 - f); g.strokeStyle = c; g.lineWidth = 3; efCirc(g, x, y, R); }
      g.globalCompositeOperation = 'lighter'; g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * TAU + srnd(i, 3310) * 0.2 + (o.x % 1), r0 = R * (0.72 + 0.2 * srnd(i, 3311)), l = (16 + 30 * srnd(i, 3312)) * (1 - f * 0.6); g.globalAlpha = 0.8 * (1 - f) * (0.4 + 0.6 * srnd(i, 3313)); g.fill(efTrazo([[x + Math.cos(a) * (r0 + l), y + Math.sin(a) * (r0 + l)], [x + Math.cos(a) * (r0 + l * 0.5), y + Math.sin(a) * (r0 + l * 0.5)], [x + Math.cos(a) * r0, y + Math.sin(a) * r0]], 4, i)); } g.restore(); }   // chillido: el aire vibra y salen rayas de susto
    else if (o.k === 'drfly') { const yy = y - o.z; g.globalAlpha = 0.25 * (1 - f); g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, 8, 4, 0, 0, TAU); g.fill(); g.save(); g.translate(x, yy); g.rotate(o.rot); g.globalAlpha = Math.min(1, (1 - f) * 3); drIcon(g, o.n, 8); g.restore(); g.globalAlpha = 1; }
    else if (o.k === 'drshrink') { const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } const ex = e.x - cx, ey = e.y - cy, al = 1 - f; g.globalAlpha = al; g.strokeStyle = '#fde047'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, r0 = e.r + 12 - f * 6; efPua(g, ex + Math.cos(a) * (r0 + 6), ey + Math.sin(a) * (r0 + 6), ex + Math.cos(a) * r0, ey + Math.sin(a) * r0); } }   // flechitas hacia dentro: ¡se encoge!
    else if (o.k === 'drblast') { efCanonazo(g, x, y, o.a, 330, 1.2, f, '#7cc8f5', '#ffffff', true); g.globalAlpha = 1; }
    else if (o.k === 'drcake') { const p = rkOut(f), px = o.x + (o.tx - o.x) * p - cx, py = o.y + (o.ty - o.y) * p - cy - Math.sin(p * Math.PI) * 40; g.save(); g.translate(px, py); g.rotate(o.rot + f * 6); g.globalAlpha = 1 - Math.max(0, f - 0.8) * 5; drIcon(g, 2, 5); g.restore(); }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'doraemon') drCopterAir(Q, cx, cy);
}
