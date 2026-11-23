'use strict';
// =============================================================== Doraemon: cañón de aire, Puerta mágica, Gorrocóptero y Bolsillo mágico
// Estética del anime: azul Doraemon, blanco, rojo del collar y amarillo del cascabel. Los inventos salen del bolsillo
// con el gesto clásico: el invento en alto, destello de rayos y su nombre. La Puerta mágica es rosa, se abre con luz
// blanca y Doraemon sale por la otra. Lógica de las habilidades + dibujo (motor RFX).

const DR_B = '14,165,233', DR_W = '240,249,255', DR_R = '239,68,68', DR_Y = '250,204,21', DR_P = '244,114,182';

// ---------------------------------------------------------------- cañón de aire (básico): un anillo de aire que avanza
function drawDrAir(b, x, y, a) {
  const g = ctx, ph = (game.t * 14 + (b._dr || (b._dr = Math.random() * 6))) % 1;
  if (!b._mz) { b._mz = 1; rkRing(b.x, b.y, 2, 18, 0.15, 2.5, DR_W, 0); }   // fogonazo de aire al salir del cañón
  g.save(); g.translate(x, y); g.rotate(a);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(DR_W), -b.r * 3.5, -b.r * 1.6, b.r * 4, b.r * 3.2); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) { const q = (ph + i / 3) % 1, rx = b.r * (0.35 + q * 0.5), ry = b.r * (0.9 + q * 0.7); g.globalAlpha = 0.85 * (1 - q); g.strokeStyle = i % 2 ? '#e0f2fe' : '#7dd3fc'; g.lineWidth = 2.5 * (1 - q) + 0.8; g.beginPath(); g.ellipse(-q * b.r * 2.2, 0, rx, ry, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }
  g.restore(); g.globalAlpha = 1;
}
function drAirHit(b, e) {   // ¡pum! onda de aire, polvo y rayitas de viento
  const a = Math.atan2(b.vy, b.vx); rkRing(e.x, e.y, 4, e.r + 26, 0.25, 4, DR_W, 0); rkGlow(e.x, e.y, 36, 0.12, DR_B);
  for (let i = 0; i < 4; i++) rfx({ k: 'drwind', x: e.x, y: e.y, a: a + rand(-0.6, 0.6), life: 0.3, L: rand(14, 24) }); kjDust(e.x, e.y, 14, 0.4, Math.cos(a) * 80, Math.sin(a) * 80);
}

// ---------------------------------------------------------------- Puerta mágica (habilidad)
function drDoor() {
  const t = H.aim(380), x0 = P.x, y0 = P.y, Q = P;
  zones.push({ type: 'drdoor', x: x0, y: y0, r: 30, t: 0, life: 0.8, a: P.angle, out: false });
  zones.push({ type: 'drdoor', x: t.x, y: t.y, r: 30, t: 0, life: 1.0, a: P.angle, out: true });
  sfx('magic');
  later(0.25, () => {   // cruza: aparece en la otra puerta y los mobs de alrededor salen despedidos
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
  g.fillStyle = '#ca8a04'; g.fillRect(-1.5, -4, 3, 6);   // palito
  g.globalAlpha = 0.55 * k; g.fillStyle = '#fde047'; g.beginPath(); g.ellipse(0, -4, 17, 17 * 0.35, 0, 0, TAU); g.fill();   // hélice girando (mancha borrosa)
  g.globalAlpha = k; g.strokeStyle = '#facc15'; g.lineWidth = 3; g.lineCap = 'round'; const a = t * 40; g.beginPath(); g.moveTo(Math.cos(a) * 17, -4 + Math.sin(a) * 6); g.lineTo(-Math.cos(a) * 17, -4 - Math.sin(a) * 6); g.stroke();
  hcirc(0, -4, 2.5, '#eab308', '#713f12', 1); g.restore(); g.globalAlpha = 1;
}

// ---------------------------------------------------------------- Bolsillo mágico (ulti): saca inventos seguidos
const DR_GADGETS = ['Linterna reductora', 'Cañón de aire gigante', '¡Dorayakis!'];
function drPocketTick(dt) {
  if (!(P.pocket > 0)) return; P.pocket -= dt; P.pocketT = (P.pocketT || 0) - dt;
  if (P.pocketT > 0) return; P.pocketT = 1.2 / (P.pocketFast || 1); const k = (P.pocketN = ((P.pocketN || 0) + 1)) % 3, a = P.angle;
  rfx({ k: 'drgadget', x: P.x, y: P.y, o: P, life: 1.1, n: k }); rkGlow(P.x, P.y, 80, 0.25, DR_Y); sfx('magic');
  if (k === 0) {   // linterna reductora: cono de luz que encoge y deja aturdidos
    for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d > 300 + e.r) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.5) continue; damageEnemy(e, 45 * P.wDmg); stun(e, 1); rfx({ k: 'drshrink', x: e.x, y: e.y, e, life: 1, r: e.r }); }
    rfx({ k: 'drlight', x: P.x, y: P.y, a, o: P, life: 0.6 });
  } else if (k === 1) {   // cañón de aire gigante: onda en abanico que lo lanza todo hacia atrás
    for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d > 320 + e.r) continue; let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.6) continue; damageEnemy(e, 60 * P.wDmg); if (e.type !== 'jefe') { e.x += dx / d * 120; e.y += dy / d * 120; } }
    for (let w = 0; w < 3; w++) { const o = rfx({ k: 'drblast', x: P.x, y: P.y, a, life: 0.45 }); o.t = -w * 0.07; } game.shake = Math.max(game.shake, 8);
  } else {   // dorayakis: curan al equipo cercano
    healAround(P.x, P.y, 300, 0, null, 0.12 * (P.dorayakiPow || 1));
    for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 300 * 300) for (let i = 0; i < 3; i++) rfx({ k: 'drcake', x: P.x, y: P.y, tx: Q.x + rand(-10, 10), ty: Q.y + rand(-10, 10), life: rand(0.5, 0.8), rot: Math.random() * TAU });
    rkRing(P.x, P.y, 10, 300, 0.5, 5, DR_Y, 0);
  }
}
function drPocketGround(Q, cx, cy) {   // mientras dura: el bolsillo brilla y suelta estrellitas
  if (!(Q.pocket > 0)) return; const g = ctx, x = Q.x - cx + Math.cos(Q.angle) * Q.r * 0.45, y = Q.y - cy + Math.sin(Q.angle) * Q.r * 0.45, k = Math.min(1, Q.pocket / 0.4);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.5 + 0.2 * Math.sin(game.t * 9)) * k; g.drawImage(rkGlowSpr(DR_Y), x - 26, y - 26, 52, 52); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (Math.random() < 0.3) rfx({ k: 'drspark', x: Q.x + rand(-20, 20), y: Q.y + rand(-20, 20), life: 0.6, vy: -40 });
}
function drIcon(g, n, s) {   // dibujo pequeño de cada invento
  if (n === 0) { hrect(-s * 0.9, -s * 0.3, s * 1.2, s * 0.6, '#64748b', '#1e293b', 1.2, 2); hrect(s * 0.3, -s * 0.5, s * 0.6, s, '#94a3b8', '#1e293b', 1.2, 2); hcirc(s * 0.9, 0, s * 0.35, '#fde047'); }
  else if (n === 1) { hrect(-s, -s * 0.45, s * 1.8, s * 0.9, '#475569', '#0f172a', 1.5, s * 0.4); hcirc(s * 0.8, 0, s * 0.42, '#1e293b', '#94a3b8', 1.2); }
  else { hell(0, 0, s, s * 0.7, 0, '#b45309', '#451a03', 1.5); g.fillStyle = '#7c2d12'; g.fillRect(-s, -s * 0.1, s * 2, s * 0.2); hell(-s * 0.3, -s * 0.3, s * 0.3, s * 0.15, 0, 'rgba(255,255,255,.3)'); }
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
    if (o.k === 'drwind') { const L = o.L * (1 - f * 0.4), d = 10 + f * 30; g.globalAlpha = 0.8 * (1 - f); g.strokeStyle = '#e0f2fe'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(o.a) * d, y + Math.sin(o.a) * d); g.lineTo(x + Math.cos(o.a) * (d + L), y + Math.sin(o.a) * (d + L)); g.stroke(); }
    else if (o.k === 'drspark') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(DR_Y), x - 4, y + (o.vy || 0) * o.t - 4, 8, 8); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'drgadget') {   // el gesto del anime: el invento en alto con rayos y su nombre
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy - 46 - Math.min(1, f * 5) * 14, sc = rkBack(Math.min(1, f * 5)), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
      g.save(); g.translate(qx, qy); g.globalAlpha = al * 0.6; g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${DR_Y})`; for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + o.t * 1.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.12) * 34 * sc, Math.sin(a - 0.12) * 34 * sc); g.lineTo(Math.cos(a + 0.12) * 34 * sc, Math.sin(a + 0.12) * 34 * sc); g.closePath(); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; g.scale(sc, sc); drIcon(g, o.n, 11); g.restore();
      g.globalAlpha = al; g.font = '900 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#0c4a6e'; const tx = DR_GADGETS[o.n]; g.strokeText(tx, qx, qy - 22); g.fillStyle = '#fff'; g.fillText(tx, qx, qy - 22);
    }
    else if (o.k === 'drlight') {   // cono de luz amarilla de la linterna
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, al = Math.sin(Math.min(1, f) * Math.PI); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * al; g.fillStyle = 'rgb(254,240,138)'; g.beginPath(); g.moveTo(qx, qy); g.arc(qx, qy, 300, o.a - 0.5, o.a + 0.5); g.closePath(); g.fill(); g.globalAlpha = 0.8 * al; g.strokeStyle = '#fef9c3'; g.lineWidth = 2; g.stroke(); g.globalCompositeOperation = 'source-over';
    }
    else if (o.k === 'drshrink') { const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } const ex = e.x - cx, ey = e.y - cy, al = 1 - f; g.globalAlpha = al; g.strokeStyle = '#fde047'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, r0 = e.r + 12 - f * 6; g.beginPath(); g.moveTo(ex + Math.cos(a) * (r0 + 6), ey + Math.sin(a) * (r0 + 6)); g.lineTo(ex + Math.cos(a) * r0, ey + Math.sin(a) * r0); g.stroke(); } }   // flechitas hacia dentro: ¡se encoge!
    else if (o.k === 'drblast') { const R = 320 * rkOut(f); g.globalAlpha = 0.7 * (1 - f); g.strokeStyle = '#e0f2fe'; g.lineWidth = 10 * (1 - f) + 2; g.beginPath(); g.arc(x, y, R, o.a - 0.6, o.a + 0.6); g.stroke(); g.strokeStyle = `rgb(${DR_B})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * 0.92, o.a - 0.55, o.a + 0.55); g.stroke(); }
    else if (o.k === 'drcake') { const p = rkOut(f), px = o.x + (o.tx - o.x) * p - cx, py = o.y + (o.ty - o.y) * p - cy - Math.sin(p * Math.PI) * 40; g.save(); g.translate(px, py); g.rotate(o.rot + f * 6); g.globalAlpha = 1 - Math.max(0, f - 0.8) * 5; drIcon(g, 2, 5); g.restore(); }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'doraemon') drCopterAir(Q, cx, cy);
}
