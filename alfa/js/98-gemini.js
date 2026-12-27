'use strict';
// =============================================================== Gemini (Google): chispas gemelas, destellos, Nano Banana y la Constelación de Géminis
// Estética de la marca: el destello de cuatro puntas con lados cóncavos y el degradado azul → morado → rosa. «Géminis»
// son los gemelos, así que todo va de dos en dos: el disparo son dos chispas (azul y rosa) que se trenzan, el destello
// deja una gemela y la ulti dibuja la constelación sobre los mobs y la hace estallar por sus líneas. La C es la «Nano
// Banana» (el apodo de su modelo de imágenes): un plátano que estalla en píxeles. La ulti sale de un campo sincronizado
// (Q.gnConst, con las estrellas en campos planos) para que los invitados la vean. Prefijo `gn`.
const GN_B = '66,133,244', GN_V = '155,114,203', GN_P = '217,101,112', GN_W = '238,242,255';
function gnStar(g, x, y, R, rot) {   // destello de 4 puntas con los lados cóncavos (el logo)
  const c = R * 0.13; g.save(); g.translate(x, y); g.rotate(rot || 0); g.beginPath(); g.moveTo(0, -R);
  g.quadraticCurveTo(c, -c, R, 0); g.quadraticCurveTo(c, c, 0, R); g.quadraticCurveTo(-c, c, -R, 0); g.quadraticCurveTo(-c, -c, 0, -R); g.closePath(); g.restore();
}
function gnGrad(g, x, y, R) { const gr = g.createLinearGradient(x - R, y + R, x + R, y - R); gr.addColorStop(0, `rgb(${GN_B})`); gr.addColorStop(0.55, `rgb(${GN_V})`); gr.addColorStop(1, `rgb(${GN_P})`); return gr; }

// ---------------------------------------------------------------- ficha: moneda azul noche con el destello en degradado
HEROES.gemini = { head: '#0b1020', suit: '#0b1020', line: '#9b72cb', fist: '#4285f4',
  weapon(g) { hhand(9, -g.r * 0.7, '#4285f4', '#1e3a8a'); hhand(9, g.r * 0.7, '#d96570', '#7f1d1d'); },
  top(g) {
    const r = g.r; hcirc(0, 0, r * 0.92, '#0b1020', '#9b72cb', 1.5); hell(-r * 0.3, -r * 0.34, r * 0.42, r * 0.22, -0.6, 'rgba(255,255,255,.1)');
    const R = r * 0.74 * (1 + 0.05 * Math.sin(g.t * 3)); gnStar(ctx, 0, 0, R, 0); ctx.fillStyle = gnGrad(ctx, 0, 0, R); ctx.fill();
    gnStar(ctx, -R * 0.12, -R * 0.12, R * 0.32, 0); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();   // brillo
  },
  face() { } };

// ---------------------------------------------------------------- básico: dos chispas que se trenzan
AIB.gemtw = {
  draw(b, x, y, a) {
    const g = ctx, s = (b.r || 6), ph = game.t * 22 + (b._gn || (b._gn = Math.random() * 6)), nx = -Math.sin(a), ny = Math.cos(a), o = Math.sin(ph) * s * 1.5;
    g.globalCompositeOperation = 'lighter';
    for (let i = 1; i <= 3; i++) { const d = i * s * 1.7, o2 = Math.sin(ph - i * 0.9) * s * 1.5; g.globalAlpha = 0.4 - i * 0.1;
      g.drawImage(rkGlowSpr(GN_B), x - Math.cos(a) * d + nx * o2 - s * 1.4, y - Math.sin(a) * d + ny * o2 - s * 1.4, s * 2.8, s * 2.8);
      g.drawImage(rkGlowSpr(GN_P), x - Math.cos(a) * d - nx * o2 - s * 1.4, y - Math.sin(a) * d - ny * o2 - s * 1.4, s * 2.8, s * 2.8); }
    g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(GN_V), x - s * 3, y - s * 3, s * 6, s * 6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (const [sg, col] of [[1, '#6ea8ff'], [-1, '#f19aa5']]) { gnStar(g, x + nx * o * sg, y + ny * o * sg, s * 1.5, ph * 0.2); g.fillStyle = col; g.fill(); gnStar(g, x + nx * o * sg, y + ny * o * sg, s * 0.6, ph * 0.2); g.fillStyle = '#fff'; g.fill(); }
  },
  hit(b, e) {
    rfx({ k: 'gnspark', x: e.x, y: e.y, life: 0.32, R: e.r + 14, rot: Math.random() }); rkGlow(e.x, e.y, 32, 0.12, GN_V);
    const a = Math.atan2(b.vy, b.vx); rkSparks(e.x, e.y, 2, 220, GN_B, a, 1); rkSparks(e.x, e.y, 2, 220, GN_P, a, 1);
  },
};

// ---------------------------------------------------------------- habilidad: Destello (teletransporte que estalla en los dos extremos)
function gnBlast(x, y, R, dmg) { for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) damageEnemy(e, dmg); rfx({ k: 'gnflash', x, y, life: 0.62, R }); }
function gnAbility() {
  const sx = P.x, sy = P.y, R = 110 * (P.gnBig || 1), dmg = 45 * P.wDmg;
  gnBlast(sx, sy, R, dmg); H.tele(300, '#9b72cb');
  rfx({ k: 'gntrail', x: sx, y: sy, tx: P.x, ty: P.y, life: 0.8 }); gnBlast(P.x, P.y, R, dmg); game.shake = Math.max(game.shake, 4);
}
function gnTwin() {   // evolución «Gemelos»: deja una gemela que estalla al segundo
  const x = P.x, y = P.y, Q = P, R = 120 * (P.gnBig || 1); rfx({ k: 'gnmine', x, y, life: 1 });
  later(1, () => withPlayer(Q, () => { gnBlast(x, y, R, 70 * Q.wDmg); game.shake = Math.max(game.shake, 5); }));
}

// ---------------------------------------------------------------- C: Nano Banana
function gnBanana() {
  const a = P.angle; bulletOut(P.x + Math.cos(a) * 20, P.y + Math.sin(a) * 20, a, 520, 80 * P.wDmg, { style: 'gnbanana', r: 10, life: 0.8, hitsLeft: 1, color: '#facc15', knock: 20, boom: { r: 140, k: 1, col: EF_PIXEL } });
  rfx({ k: 'gnprompt', x: P.x, y: P.y, o: P, life: 0.9 }); sfx('throw');
}
function gnPlatano(g, o, x, y) {   // la imagen del plátano se agranda, se pixela y salta en baldosas hasta el borde de la explosión (140)
  const low = OPT.fx === 'bajo', N = low ? 10 : 15, PL = artGet('fx-platano'); if (!PL) return; const M = efEstHoja('gnpx' + N, N, (q, H) => { q.imageSmoothingQuality = 'high'; const h = PL.height; q.drawImage(PL, h * 1.06, h * 0.06, h * 0.88, h * 0.88, -H, -H, H * 2, H * 2); });
  const f = o.t / o.life, sube = Math.min(1, o.t / 0.1), v = clamp((o.t - 0.26) / (o.life - 0.26), 0, 1), D = 176 * rkBack(sube), w = D / N, e = 1 - (1 - v) ** 3; g.save(); g.translate(x, y);
  if (f < 0.4) { g.globalCompositeOperation = 'lighter'; const s = 60 + 190 * rkOut(f / 0.4); g.globalAlpha = 0.3 * (1 - f / 0.4); g.drawImage(cdSoft('255,214,70'), -s, -s, s * 2, s * 2); g.globalCompositeOperation = 'source-over'; }
  g.rotate(o.rot || 0); g.imageSmoothingEnabled = false;
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {   // primero las sombras, luego las baldosas
    const X = (i + 0.5) / N - 0.5, Y = (j + 0.5) / N - 0.5, d = Math.hypot(X, Y); if (d > 0.56) continue; const r1 = srnd(i * 31 + j, 9811), r2 = srnd(i * 17 + j, 9812), al = Math.min(1, (1 - v) * (1.6 + 2 * r2)), a = Math.atan2(Y, X) + (r1 - 0.5) * 0.9, k = (30 + 96 * r2) * e, z = w * (1 + 0.55 * Math.sin(Math.PI * Math.min(1, v * 1.1)) * r1) * (1 - 0.45 * v), px = X * D + Math.cos(a) * k, py = Y * D + Math.sin(a) * k;
    g.save(); g.translate(px, py); if (v > 0) g.rotate((r1 - 0.5) * 7 * e); if (!c) { if (low) { g.restore(); continue; } g.globalAlpha = 0.3 * al; g.globalCompositeOperation = 'source-over'; g.drawImage(efHojaNegra(M, N), i, j, 1, 1, -z / 2 + 3, -z / 2 + 6 + 10 * Math.sin(Math.PI * v), z, z); } else { g.globalAlpha = al; g.drawImage(M, i, j, 1, 1, -z * 0.47, -z * 0.47, z * 0.94, z * 0.94); } g.restore();
  }
  if (v > 0) for (let i = 0; i < (low ? 10 : 26); i++) { const a = i * 2.399 + (o.s || 0) * 6, k = (24 + 118 * srnd(i, 9813)) * e, z = (6 + 8 * srnd(i, 9814)) * (1 - v * 0.6); g.save(); g.translate(Math.cos(a) * k, Math.sin(a) * k); g.rotate(e * 5 * (srnd(i, 9815) - 0.5)); g.globalAlpha = Math.min(1, (1 - v) * 2.4); g.fillStyle = 'rgba(20,16,34,.55)'; g.fillRect(-z / 2 - 1, -z / 2 - 1, z + 2, z + 2); g.fillStyle = ['#4b8df8', '#ef5a5a', '#8f6cf0', '#3fbf74'][i % 4]; g.fillRect(-z / 2, -z / 2, z, z); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-z / 2, -z / 2, z, z * 0.28); g.restore(); }   // píxeles de los colores de la chispa
  g.restore();
}
function efHojaNegra(M, N) {   // la misma hoja en negro, para la sombra
  return efEstHoja('gnpxn' + N, N, (q, H) => { q.drawImage(M, -H, -H, H * 2, H * 2); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1a1208'; q.fillRect(-H, -H, H * 2, H * 2); });
}
AIB.gnbanana = {
  draw(b, x, y, a) {
    const g = ctx; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(rkGlowSpr('250,204,21'), x - 24, y - 24, 48, 48); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const PL = artGet('fx-platano'); if (PL) { const h = PL.height; g.save(); g.translate(x, y); g.globalAlpha = 0.3; g.drawImage(cdSoft('20,14,4'), -18, 2, 44, 36); g.globalAlpha = 1; g.rotate(game.t * 12); g.imageSmoothingQuality = 'high'; g.drawImage(PL, h, 0, h, h, -30, -30, 60, 60); g.restore(); if (Math.random() < 0.5) rfx({ k: 'gntw', x: b.x + rand(-6, 6), y: b.y + rand(-6, 6), life: 0.4, s: rand(3, 5) }); return; }
    const B = efEstHoja('gnbanana', 128, (q, H) => {   // plátano con sus aristas: cuerpo curvo que se afila, cara de luz, cara de sombra y rabito
      const m = 26, R0 = H * 0.62, cy = H * 0.42, W = u => H * 0.3 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * u)), 0.62), A = u => -2.75 + u * 2.36, tira = (k0, k1, col, e = 0) => { q.fillStyle = col; q.beginPath(); for (let i = 0; i <= m; i++) { const u = i / m, r = R0 + (W(u) + e) * k0; q.lineTo(Math.cos(A(u)) * r, cy + Math.sin(A(u)) * r); } for (let i = m; i >= 0; i--) { const u = i / m, r = R0 + (W(u) + e) * k1; q.lineTo(Math.cos(A(u)) * r, cy + Math.sin(A(u)) * r); } q.closePath(); q.fill(); };
      tira(1, -1, '#6b430c', H * 0.05); tira(1, -1, '#f2b91c'); tira(1, 0.42, '#ffe26a'); tira(0.42, -0.2, '#ffd035'); tira(-0.55, -1, '#c98a10'); tira(0.86, 0.66, 'rgba(255,255,235,.75)');
      for (const u of [0, 1]) { const x0 = Math.cos(A(u)) * R0, y0 = cy + Math.sin(A(u)) * R0; q.save(); q.translate(x0, y0); q.rotate(A(u) + (u ? 1.571 : -1.571)); q.fillStyle = u ? '#7a5a1a' : '#4a3110'; q.beginPath(); q.roundRect(-H * 0.05, -H * 0.075, H * (u ? 0.2 : 0.1), H * 0.15, H * 0.04); q.fill(); q.restore(); }
      q.fillStyle = 'rgba(110,66,14,.55)'; for (const [u, k, r] of [[0.3, 0.1, 2.4], [0.55, -0.35, 1.7], [0.7, 0.3, 1.9], [0.42, 0.45, 1.3]]) { const d = R0 + W(u) * k; q.beginPath(); q.ellipse(Math.cos(A(u)) * d, cy + Math.sin(A(u)) * d, r * 1.6, r, A(u) + 1.57, 0, TAU); q.fill(); }
    });
    g.save(); g.translate(x, y); g.rotate(game.t * 12); g.drawImage(B, -21, -21, 42, 42); g.restore();
    if (Math.random() < 0.5) rfx({ k: 'gntw', x: b.x + rand(-6, 6), y: b.y + rand(-6, 6), life: 0.4, s: rand(3, 5) });
  },
  hit(b, e) {   // la imagen «generada» estalla en píxeles de colores
rfx({ k: 'gnplat', x: b.x, y: b.y, rot: Math.atan2(b.vy, b.vx) + 0.6, life: 1.15, s: srnd(Math.round(b.x + b.y), 9801) });
    rfx({ k: 'gnspark', x: e.x, y: e.y, life: 0.3, R: 70, rot: 0 }); game.shake = Math.max(game.shake, 7);
  },
};

// ---------------------------------------------------------------- ulti: Constelación de Géminis
function gnUlt() {
  const n = P.gnLeg ? 12 : 7, tg = aiNearest(P.x, P.y, n, 650), pts = tg.map(e => ({ x: e.x, y: e.y }));
  while (pts.length < n) { const a = Math.random() * TAU, d = rand(120, 380); pts.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d }); }
  const cx = pts.reduce((s, p) => s + p.x, 0) / n, cy = pts.reduce((s, p) => s + p.y, 0) / n;
  pts.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));   // en corro para que las líneas no se crucen
  const c = { t: 0, L: P.gnDeep ? 3.8 : 3.2, n, cx, cy, id: Math.round(game.t * 1000) % 100000, done: 0, deep: P.gnDeep ? 1 : 0 };
  pts.forEach((p, i) => { c['x' + i] = Math.round(p.x); c['y' + i] = Math.round(p.y); });
  P.gnConst = c; game.shake = Math.max(game.shake, 4);
}
function gnDetonate(c, mult) {
  const dmg = 120 * P.wDmg * (P.gnLeg ? 1.5 : 1) * mult, hit = new Set();
  for (let i = 0; i < c.n; i++) {
    const ax = c['x' + i], ay = c['y' + i], j = (i + 1) % c.n, bx = c['x' + j], by = c['y' + j], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (const e of enemies) { if (e.dead || hit.has(e)) continue; const f = clamp(((e.x - ax) * dx + (e.y - ay) * dy) / L2, 0, 1); if (d2(e.x, e.y, ax + dx * f, ay + dy * f) < (34 + e.r) ** 2) { hit.add(e); damageEnemy(e, dmg); } }
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, ax, ay) < (90 + e.r) ** 2) damageEnemy(e, 60 * P.wDmg * mult);
  }
  game.shake = Math.max(game.shake, 12);
}
function gnTick(dt) {
  const c = P.gnConst; if (!c || c.t > c.L) return; c.t += dt;
  if (!c.done && c.t >= 1.8) { c.done = 1; gnDetonate(c, 1); }
  if (c.deep && c.done === 1 && c.t >= 2.6) { c.done = 2; gnDetonate(c, 0.6); }
}
function gnStarsDraw(c, cx, cy, g, t) {   // estrellas y líneas de la constelación
  const T = c.t, fade = T > c.L - 0.6 ? Math.max(0, (c.L - T) / 0.6) : 1, det = T >= 1.8 ? Math.max(0, 1 - (T - 1.8) / 0.5) : 0, det2 = c.deep && T >= 2.6 ? Math.max(0, 1 - (T - 2.6) / 0.5) : 0, boom = Math.max(det, det2);
  g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < c.n; i++) {   // líneas que se van dibujando de estrella en estrella
    const p = clamp((T - 0.8 - i * (0.8 / c.n)) / (0.8 / c.n), 0, 1); if (p <= 0) continue;
    const ax = c['x' + i] - cx, ay = c['y' + i] - cy, j = (i + 1) % c.n, bx = ax + (c['x' + j] - cx - ax) * p, by = ay + (c['y' + j] - cy - ay) * p;
    const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, hilo = (w, col, al) => { g.globalAlpha = al * fade; g.fillStyle = `rgb(${col})`; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 + nx * w, (ay + by) / 2 + ny * w, bx, by); g.quadraticCurveTo((ax + bx) / 2 - nx * w, (ay + by) / 2 - ny * w, ax, ay); g.fill(); }, C = i % 2 ? GN_P : GN_B;   // hebra de luz: gorda en medio y afilada en cada estrella
    for (const k of OPT.fx === 'bajo' ? [0.6] : [1, 0.8, 0.62, 0.46, 0.33]) hilo((13 + boom * 48) * k, C, 0.13 + boom * 0.05); hilo(3.6 + boom * 14, C, 0.4); hilo(2.6 + boom * 9, GN_W, 0.9);
    if (p >= 1 && T < 1.8) { const u = ((t * 1.6 + i * 0.3) % 1); g.globalAlpha = 0.9 * fade; g.drawImage(rkGlowSpr(GN_W), ax + (bx - ax) * u - 6, ay + (by - ay) * u - 6, 12, 12); }   // la energía corre por la línea
  }
  for (let i = 0; i < c.n; i++) {   // estrellas que aparecen una a una
    const a0 = 0.15 + i * 0.08; if (T < a0) continue; const q = Math.min(1, (T - a0) / 0.25), x = c['x' + i] - cx, y = c['y' + i] - cy, tw = 0.85 + 0.15 * Math.sin(t * 9 + i * 2), R = (14 + boom * 20) * rkBack(q) * tw;
    g.globalAlpha = 0.7 * fade; g.drawImage(rkGlowSpr(i % 2 ? GN_P : GN_B), x - R * 2.4, y - R * 2.4, R * 4.8, R * 4.8);
    g.globalAlpha = fade; gnStar(g, x, y, R, 0); g.fillStyle = `rgb(${GN_W})`; g.fill(); gnStar(g, x, y, R * 0.55, 0.785); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill();
  }
  g.restore();
}
function gnGround(Q, cx, cy) {   // cielo nocturno sobre la zona: velo oscuro con estrellas de fondo que titilan
  const c = Q.gnConst; if (!c || c.t > c.L) return;
  const g = ctx, t = game.t, T = c.t, fin = T > c.L - 0.6 ? Math.max(0, (c.L - T) / 0.6) : 1, al = Math.min(1, T / 0.2) * Math.min(1, fin * 3.2), low = OPT.fx === 'bajo', X = c.cx - cx, Y = c.cy - cy;
  let R = 0; for (let i = 0; i < c.n; i++) R = Math.max(R, Math.hypot(c['x' + i] - c.cx, c['y' + i] - c.cy)); R = clamp(R + 150, 330, 640) * (0.2 + 0.8 * rkOut(Math.min(1, T / 0.55))) * (1 - (1 - fin) ** 2.2);   // al irse, la noche se recoge sobre sí misma: si solo se apaga, en la nieve queda un disco gris
  g.save(); g.translate(X, Y); g.save(); g.rotate(c.id + t * 0.035); g.globalAlpha = 0.93 * al; g.drawImage(gnCielo(), -R, -R, R * 2, R * 2); g.restore();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (low ? 10 : 26); i++) {   // las que titilan, con su cruz de luz
    const a = srnd(i, 6901) * TAU, d = Math.sqrt(srnd(i, 6902)) * R * 0.8, w = 0.5 + 0.5 * Math.sin(t * (1.6 + 3 * srnd(i, 6903)) + i * 2), z = (3 + 6 * srnd(i, 6904)) * (0.5 + 0.7 * w); g.globalAlpha = al * (0.25 + 0.7 * w); g.fillStyle = `rgb(${i % 3 ? GN_W : i % 2 ? GN_P : GN_B})`; gnStar(g, Math.cos(a) * d, Math.sin(a) * d, z, 0); g.fill();
  }
  if (!low) for (let i = 0; i < 2; i++) { const u = (T * 0.62 + i * 0.5) % 1, a = -0.6 + i * 0.5 + c.id, y0 = (srnd(i, 6911) - 0.5) * R * 0.9, x0 = -R * 0.62 + u * R * 1.15, L = R * 0.26 * Math.sin(Math.PI * u); g.save(); g.rotate(a); g.globalAlpha = al * 0.85 * Math.sin(Math.PI * u); g.fillStyle = `rgb(${GN_W})`; g.beginPath(); g.moveTo(x0, y0 - 1.7); g.quadraticCurveTo(x0 + 3, y0, x0, y0 + 1.7); g.lineTo(x0 - L, y0); g.fill(); g.restore(); }   // estrellas fugaces
  g.restore();
}
let gnNoche = null;
function gnCielo() {   // un trozo de noche: añil hondo, vía láctea en los colores de Gemini, polvo de estrellas y el borde en jirones
  if (gnNoche) return gnNoche; const S = 1024, H = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const q = cv.getContext('2d'); q.translate(H, H);
  const G = q.createRadialGradient(0, 0, 0, 0, 0, H); G.addColorStop(0, 'rgba(24,22,74,.93)'); G.addColorStop(0.55, 'rgba(13,14,50,.95)'); G.addColorStop(0.74, 'rgba(7,8,32,.95)'); G.addColorStop(0.9, 'rgba(7,8,32,.5)'); G.addColorStop(1, 'rgba(7,8,32,0)');
  efBordeRoto(q, H * 0.97, G, 41, '7,8,32'); q.save(); q.globalCompositeOperation = 'source-atop'; const via = x => Math.sin(x * 2.3 + 0.4) * 0.13 * H;
  const pon = (x, y, rx, ry, a, rgb, al) => { q.save(); q.translate(x, y); q.rotate(a); q.globalAlpha = al; q.drawImage(cdSoft(rgb), -rx, -ry, rx * 2, ry * 2); q.restore(); };
  for (let i = 0; i < 150; i++) { const u = srnd(i, 6921) * 2 - 1, v = (srnd(i, 6922) + srnd(i, 6923) - 1), x = u * H * 0.92, y = via(u) + v * H * 0.34, z = H * (0.07 + 0.15 * srnd(i, 6924)); pon(x, y, z * 1.7, z, srnd(i, 6925) * 0.9 - 0.45, u < -0.2 ? GN_B : u < 0.35 ? GN_V : GN_P, 0.13 * (1 - Math.abs(v) * 0.7)); }
  for (let i = 0; i < 46; i++) { const u = srnd(i, 6931) * 2 - 1, x = u * H * 0.86, y = via(u) + (srnd(i, 6932) - 0.5) * H * 0.1, z = H * (0.03 + 0.06 * srnd(i, 6933)); pon(x, y, z * 2, z * 0.8, srnd(i, 6934) - 0.5, '255,240,250', 0.12); }
  for (let i = 0; i < 40; i++) { const u = srnd(i, 6941) * 2 - 1, x = u * H * 0.88, y = via(u) + (srnd(i, 6942) - 0.5) * H * 0.2, z = H * (0.02 + 0.05 * srnd(i, 6943)); pon(x, y, z * 2.6, z * 0.7, srnd(i, 6944) * 1.2 - 0.5, '6,6,28', 0.3); }   // vetas de polvo oscuro
  for (let i = 0; i < 900; i++) { const b = i % 2, u = srnd(i, 6951) * 2 - 1, y = b ? via(u) + (srnd(i, 6952) + srnd(i, 6953) - 1) * H * 0.36 : (srnd(i, 6954) * 2 - 1) * H, z = 0.5 + 1.7 * srnd(i, 6955) ** 5; q.globalAlpha = 0.35 + 0.65 * srnd(i, 6956); q.fillStyle = ['#ffffff', '#cfe0ff', '#ffe3ee'][i % 3]; q.beginPath(); q.arc(u * H, y, z, 0, TAU); q.fill(); }
  q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { const a = i * 2.39996 + srnd(i, 6961), d = H * (0.93 + 0.1 * srnd(i, 6962)), z = H * (0.06 + 0.13 * srnd(i, 6963)); pon(Math.cos(a) * d, Math.sin(a) * d, z * 1.7, z, a + 1.2, '0,0,0', 0.75); }
  q.restore(); return (gnNoche = cv);
}
function gnAir(Q, cx, cy) {
  const c = Q.gnConst, st = Q._gn || (Q._gn = {}); if (!c || c.t > c.L) return;
  const g = ctx; gnStarsDraw(c, cx, cy, g, game.t);
  if (st.id !== c.id) { st.id = c.id; st.det = 0; rkGlow(Q.x, Q.y, 140, 0.4, GN_V); rfx({ k: 'gnspark', x: Q.x, y: Q.y, life: 0.6, R: 160, rot: 0 }); }
  const fire = n => {   // estallido de la constelación (en todos los clientes)
    for (let i = 0; i < c.n; i++) { const x = c['x' + i], y = c['y' + i]; rfx({ k: 'gnspark', x, y, life: 0.55, R: 90, rot: i }); rkRing(x, y, 10, 90, 0.4, 4, i % 2 ? GN_P : GN_B, 0); rkSparks(x, y, 5, 300, GN_W); }
    rfx({ k: 'gnbig', x: c.cx, y: c.cy, life: 1.1 }); rkGlow(c.cx, c.cy, 320, 0.45 * n, GN_V);
  };
  if (st.det < 1 && c.t >= 1.8) { st.det = 1; fire(1); }
  if (c.deep && st.det < 2 && c.t >= 2.6) { st.det = 2; fire(0.6); }
}

// ---------------------------------------------------------------- efectos sueltos (RFX)
let gnGemaCv = null;
function gnGema(g, x, y, R, rot, al) {   // la estrella de cuatro puntas tallada como un cristal: facetas de luz y sombra, corazón encendido y puntas que se deshacen
  if (!gnGemaCv) { const S = 256, H = S / 2, c = gnGemaCv = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'); q.save(); q.translate(H, H); gnStar(q, 0, 0, H - 6, 0); q.clip(); q.translate(-H, -H); q.fillStyle = gnGrad(q, H, H, H); q.fillRect(0, 0, S, S); q.translate(H, H);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 8, claro = [0.42, 0, 0.12, 0, 0.3, 0.08, 0.5, 0.16][i]; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * H * 1.5, Math.sin(a) * H * 1.5); q.lineTo(Math.cos(b) * H * 1.5, Math.sin(b) * H * 1.5); q.closePath(); q.fillStyle = claro ? `rgba(255,255,255,${claro})` : 'rgba(28,16,90,.38)'; q.fill(); }
    let G = q.createRadialGradient(0, 0, 0, 0, 0, H * 0.5); G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(0.35, 'rgba(236,230,255,.7)'); G.addColorStop(1, 'rgba(210,200,255,0)'); q.fillStyle = G; q.fillRect(-H, -H, S, S); q.restore();
    q.globalCompositeOperation = 'destination-in'; G = q.createRadialGradient(H, H, H * 0.35, H, H, H); G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(1, 'rgba(0,0,0,.12)'); q.fillStyle = G; q.fillRect(0, 0, S, S); }
  if (al <= 0) return; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.drawImage(gnGemaCv, -R, -R, R * 2, R * 2); g.restore();
}
aiReg('gn', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'gnspark') {   // destello de 4 puntas que se abre y gira
      const R = o.R * rkOut(f); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr(GN_V), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4);
      gnGema(g, x, y, R, o.rot + f * 0.8, 0.85 * (1 - f)); gnGema(g, x, y, R * 0.4, o.rot + 0.785 - f * 0.8, 1 - f);
    } else if (k === 'gnflash') {   // el destello: la estrella de cuatro puntas se abre hasta el borde del golpe y suelta una corona de esquirlas que apuntan hacia fuera
      const R = o.R, a1 = rkOut(Math.min(1, f * 2.6)), v = clamp((f - 0.16) / 0.62, 0, 1), low = OPT.fx === 'bajo', n = low ? 10 : 20; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f) ** 2; g.drawImage(rkGlowSpr(GN_V), x - R * 0.8, y - R * 0.8, R * 1.6, R * 1.6);
      for (let i = 0; i < n; i++) { const a = (i + 0.5 * srnd(i, 5103)) * TAU / n, d = R * (0.3 + (0.62 + 0.1 * srnd(i, 5101)) * rkOut(f)), L = R * (0.2 + 0.3 * srnd(i, 5102)) * (1 - f) ** 1.3; efAguja(g, x + Math.cos(a) * d, y + Math.sin(a) * d, L, 2.2 + 2.6 * srnd(i, 5104), a, [GN_B, GN_V, GN_P][i % 3], (1 - f) ** 1.2); if (!low && i % 2) gnGema(g, x + Math.cos(a) * (d + L * 0.4), y + Math.sin(a) * (d + L * 0.4), R * (0.05 + 0.05 * srnd(i, 5105)), a, 1 - f); }
      gnGema(g, x, y, R * (0.35 + 0.65 * a1) * (1 - v * 0.8), v * 0.5, 1 - v * v); gnGema(g, x, y, R * 0.46 * a1 * (1 - v * 0.7), 0.785, 0.9 * (1 - v) ** 1.2);
      if (f < 0.35) { const w = 1 - f / 0.35; g.globalCompositeOperation = 'lighter'; g.globalAlpha = w; g.drawImage(rkGlowSpr(GN_W), x - 34 * w - 10, y - 34 * w - 10, 68 * w + 20, 68 * w + 20); }
    } else if (k === 'gntrail') {   // dos hilos de luz, azul y rosa, se trenzan como las chispas gemelas entre la salida y la llegada; en cada cruce prende una estrella
      const X = o.tx - o.x, Y = o.ty - o.y, D = Math.hypot(X, Y); if (D < 8) return; const vueltas = Math.max(2, Math.round(D / 90)), u1 = rkOut(Math.min(1, o.t / 0.16)), u0 = Math.max(0, (f - 0.3) / 0.7) ** 1.6, N = OPT.fx === 'bajo' ? 18 : 36, q = Math.min(1, (1 - f) * 2); g.save(); g.translate(x, y); g.rotate(Math.atan2(Y, X)); g.globalCompositeOperation = 'lighter';
      const amp = 19 * (1 - 0.45 * f), P_ = (u, s) => [u * D, Math.sin(u * vueltas * Math.PI) * amp * s];
      for (const s of [1, -1]) for (const [w, col, al] of [[9, s > 0 ? GN_B : GN_P, 0.45], [4.2, s > 0 ? '110,168,255' : '244,150,170', 0.9], [1.5, '255,255,255', 1]]) {
        const A = [], B = []; for (let i = 0; i <= N; i++) { const u = u0 + (u1 - u0) * i / N, [px, py] = P_(u, s), [qx, qy] = P_(u + 0.004, s), l = Math.hypot(qx - px, qy - py) || 1, z = w * (0.12 + 0.88 * Math.sin(Math.PI * i / N) ** 0.7) * (0.75 + 0.25 * Math.cos(u * vueltas * Math.PI) * s), nx = -(qy - py) / l * z / 2, ny = (qx - px) / l * z / 2; A.push([px + nx, py + ny]); B.push([px - nx, py - ny]); }
        g.globalAlpha = al * q; g.fillStyle = `rgb(${col})`; g.beginPath(); for (const p of A) g.lineTo(p[0], p[1]); for (const p of B.reverse()) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); }
      for (let i = 1; i < vueltas; i++) { const u = i / vueltas; if (u > u1 || u < u0) continue; const w = Math.min(1, (o.t - 0.1 * u) / 0.16), R = (13 + 5 * Math.sin(o.t * 14 + i * 2)) * rkBack(Math.max(0, w)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * q; g.drawImage(rkGlowSpr(GN_V), u * D - R * 2, -R * 2, R * 4, R * 4); gnGema(g, u * D, 0, R * 1.5, -Math.atan2(Y, X), q); }
      g.restore();
    } else if (k === 'gnmine') {   // la gemela que espera y estalla
      const R = 14 + 6 * Math.sin(f * 30) * f; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(rkGlowSpr(GN_P), x - R * 2.5, y - R * 2.5, R * 5, R * 5);
      g.globalAlpha = 1; gnStar(g, x, y, R, f * 6); g.fillStyle = gnGrad(g, x, y, R); g.fill();
      g.strokeStyle = `rgba(${GN_P},${0.6 * f})`; g.lineWidth = 2; efCirc(g, x, y, 120 * (1 - f) + 20);
    } else if (k === 'gntw') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; gnStar(g, x, y, o.s * (1 - f * 0.5), f * 3); g.fillStyle = '#fef08a'; g.fill(); }
    else if (k === 'gnplat') gnPlatano(g, o, x, y);
    else if (k === 'gnpix') {   // píxeles de la imagen generada
      g.save(); g.translate(x, y); g.rotate(o.vr * o.t); g.globalAlpha = 1 - f; const s = 11 * (1 - f * 0.4); efTesela(g, s, ['#facc15', `rgb(${GN_B})`, `rgb(${GN_V})`, `rgb(${GN_P})`][o.c]); g.restore();
    } else if (k === 'gnprompt') {   // cajita de «prompt» sobre Gemini
      const Q = o.o, px = (Q ? Q.x - o.x : 0) + x, py = (Q ? Q.y - o.y : 0) + y + 46, sc = rkBack(Math.min(1, f * 5)), al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, txt = 'Un plátano que explota'.slice(0, Math.ceil(f * 40));
      g.save(); g.translate(px, py); g.scale(sc, sc); g.globalAlpha = al; g.font = '700 10px Segoe UI, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#0b1020'; aiRR(g, -72, -11, 144, 22, 11); g.fill(); g.strokeStyle = gnGrad(g, 0, 0, 72); g.lineWidth = 1.6; g.stroke();
      gnStar(g, -60, 0, 5, 0); g.fillStyle = gnGrad(g, -60, 0, 5); g.fill(); g.fillStyle = '#e2e8f0'; g.fillText(txt, -51, 0.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'gnbig') {   // el destello gigante en el centro de la constelación
      const R = 60 + rkOut(f) * 180; for (let i = 0; i < 4; i++) { gnStar(g, x, y, R * (1 - i * 0.17), f * 0.5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (i ? 0.45 : 1) * (1 - f) ** 1.5; g.strokeStyle = ['#8fb4ff', '#b79bff', '#f0a3c8', '#ffffff'][i]; g.lineWidth = (7 - i * 1.5) * (1 - f) + 0.6; g.stroke(); } if (f < 0.5) gnGema(g, x, y, R * 0.42 * (1 - f), f * 1.4, 1 - f * 2);
    }
  },
});

AIX.gemini = {
  ab: gnAbility, sec: gnBanana, abEvo: gnTwin, ultEvo() { P.gnDeep = true; }, ult: gnUlt, tick: gnTick, ground: gnGround, air: gnAir,
  bar() { const c = P.gnConst; return c && c.t <= c.L ? [1 - c.t / c.L, '#9b72cb', c.t < 1.8 ? 'Dibujando la constelación…' : '¡Constelación de Géminis!'] : [1, '#4285f4', 'Gemelos: chispas azul y rosa']; },
};
