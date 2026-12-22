'use strict';
// =============================================================== Explorador: skins de Link (Breath of the Wild y Tears of the Kingdom)
//  · Link (BotW): túnica azul de Campeón, Espada Maestra y escudo hyliano, arco a la espalda. Bomba remota (runa
//    sheikah), C = Paralización (el mob se congela en amarillo, acumula los golpes y sale disparado) y ulti
//    «Furia de Urbosa» (rayos de la Campeona gerudo sobre todos los mobs de alrededor).
//  · Link (TotK): ropa de cuero verde azulado, brazo derecho de Rauru que brilla en verde, arma fusionada (rama con
//    una roca) y escudo con un cohete zonai. Ultramano (agarra a un mob, lo levanta y lo lanza contra los demás),
//    C = Cañón zonai (se monta con Autoconstrucción y dispara solo) y ulti «Los Sabios» (Tulin, Riju, Yunobo y Sidon).
// Mismo daño por segundo que el Explorador. Las cosas que se ven y duran son zonas 'evoz' (llegan al invitado).
// Prefijo `lk`.
const LKC = { sh: '56,189,248', pk: '244,114,182', gd: '253,224,71', gr: '74,222,128', w: '255,255,255', y: '250,204,21', or: '251,146,60', wa: '96,165,250' };
const lkEase = f => 1 - (1 - f) * (1 - f);

// ================================================================ dibujo de las fichas
function lkMasterSword(x0, L) {   // Espada Maestra a lo largo de +x desde la empuñadura
  hrect(x0 - 6, -1.6, 7, 3.2, '#1e3a8a', '#0f172a', 0.8, 1);   // puño azul
  hpoly([[x0 + 1, -1.8], [x0 + 3, -6.5], [x0 + 5.5, -5.5], [x0 + 4.5, -1.5], [x0 + 4.5, 1.5], [x0 + 5.5, 5.5], [x0 + 3, 6.5], [x0 + 1, 1.8]], '#4338ca', '#1e1b4b', 0.8);   // guarda con alas violeta
  hcirc(x0 + 3, 0, 1.3, '#facc15');
  hpoly([[x0 + 4.5, -2], [x0 + L - 4, -1.5], [x0 + L, 0], [x0 + L - 4, 1.5], [x0 + 4.5, 2]], '#e2e8f0', '#475569', 0.9);   // hoja
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x0 + 6, -0.9, L - 12, 0.9);
}
function lkHylian(s) {   // escudo hyliano (cometa azul con borde plateado, pájaro rojo y triforce)
  hpoly([[-6 * s, -5 * s], [6 * s, -5 * s], [7 * s, 2 * s], [0, 9 * s], [-7 * s, 2 * s]], '#1d4ed8', '#cbd5e1', 1.6);
  hpoly([[-4 * s, 0], [0, -2.5 * s], [4 * s, 0], [0, 5 * s]], '#dc2626');
  hpoly([[0, -4.5 * s], [1.6 * s, -2 * s], [-1.6 * s, -2 * s]], '#facc15');
}
function lkClub(x0, L, glow) {   // arma fusionada: rama con una roca pegada con pegamento zonai
  ctx.strokeStyle = '#3f2410'; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0 - 5, 0); ctx.lineTo(x0 + L - 6, 0.6); ctx.stroke();
  ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 2.8; ctx.stroke(); ctx.lineCap = 'butt';
  hcirc(x0 + L * 0.4, -1.1, 0.9, '#5c3a1a');   // nudo
  const rx = x0 + L, r = 6.5;
  hpoly([[rx - r, -r * 0.5], [rx - r * 0.4, -r], [rx + r * 0.6, -r * 0.85], [rx + r, -r * 0.1], [rx + r * 0.7, r * 0.8], [rx - r * 0.2, r], [rx - r * 0.95, r * 0.45]], '#78716c', '#292524', 1.2);   // la roca
  hpoly([[rx - r * 0.7, -r * 0.45], [rx - r * 0.3, -r * 0.85], [rx + r * 0.5, -r * 0.7], [rx + r * 0.1, -r * 0.1], [rx - r * 0.5, 0]], '#a8a29e');   // cara iluminada
  hpoly([[rx + r * 0.2, r * 0.2], [rx + r * 0.75, r * 0.05], [rx + r * 0.6, r * 0.75], [rx - r * 0.1, r * 0.9]], '#57534e');   // cara en sombra
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + 0.25 * (glow || 0); ctx.strokeStyle = '#86efac'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(rx - r * 0.95, 0, 1.6, 3.4, 0, 0, TAU); ctx.stroke(); ctx.restore();   // pegamento zonai
}
function lkEars(r) { for (const s of [-1, 1]) hpoly([[0, s * r * 0.82], [-2.5, s * (r + 6)], [3, s * r * 0.9]], SKIN.claro, 'rgba(0,0,0,.35)', 0.8); }
function lkPony(r, col, line, len) { hell(-r * (0.98 + len * 0.1), 0, r * (0.28 + len * 0.1), r * 0.2, 0, col, line, 1); hcirc(-r * 0.8, 0, 1.6, '#1e3a8a'); }
HEROES.lkbotw = { head: SKIN.claro, suit: '#2563eb', line: '#1e3a8a', fist: SKIN.claro,   // túnica azul de Campeón
  back(g) { const r = g.r;   // arco de viajero en diagonal y carcaj con plumas rojas
    ctx.save(); ctx.translate(-r * 0.75, 0); ctx.rotate(0.5); ctx.strokeStyle = '#3f2410'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 1.05, -1.2, 1.2); ctx.stroke(); ctx.strokeStyle = '#a16207'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.strokeStyle = 'rgba(241,245,249,.8)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(Math.cos(-1.2) * r * 1.05, Math.sin(-1.2) * r * 1.05); ctx.lineTo(Math.cos(1.2) * r * 1.05, Math.sin(1.2) * r * 1.05); ctx.stroke(); ctx.restore();
    hrect(-r * 1.25, r * 0.15, r * 0.5, r * 0.42, '#78350f', '#3f2410', 1, 2); for (let k = 0; k < 3; k++) hpoly([[-r * 1.25 - 3, r * 0.2 + k * 2.2], [-r * 1.25, r * 0.25 + k * 2.2], [-r * 1.25 - 3, r * 0.32 + k * 2.2]], '#dc2626'); },
  weapon(g) { const r = g.r;
    ctx.save(); ctx.rotate(0.5); lkMasterSword(9, 24); ctx.restore(); hhand(10, r * 0.55, SKIN.claro);
    ctx.save(); ctx.translate(7, -r * 0.98); ctx.rotate(-0.35); lkHylian(0.62); ctx.restore(); hhand(6, -r * 0.8, SKIN.claro); },
  top(g) { const r = g.r; lkPony(r, '#e9be3e', '#a16207', 0.6); hair(r, '#f2c94c', 1.25, '#a16207');
    ctx.fillStyle = '#f7d87a'; for (const s of [-1, 1]) hpoly([[r * 0.25, s * r * 0.15], [r * 0.85, s * r * 0.5], [r * 0.4, s * r * 0.62]], '#f7d87a');   // flequillo partido
    ctx.strokeStyle = 'rgba(161,98,7,.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(r * 0.5, 0); ctx.lineTo(-r * 0.6, 0); ctx.stroke(); },
  face(g) { heyes(g.r, g.o, '#2563eb', 2.2, 0.55, 0.3); lkEars(g.r); } };
HEROES.lktotk = { head: SKIN.claro, suit: '#1f5f73', line: '#0c2f3a', fist: SKIN.claro,   // ropa de cuero verde azulado y brazo de Rauru
  back(g) { const r = g.r;   // escudo de madera con un cohete zonai pegado
    hcirc(-r * 0.85, 0, r * 0.62, '#92400e', '#451a03', 1.4); ctx.strokeStyle = 'rgba(69,26,3,.6)'; ctx.lineWidth = 0.8; for (const v of [-0.25, 0.25]) { ctx.beginPath(); ctx.moveTo(-r * 0.85 - r * 0.55, v * r); ctx.lineTo(-r * 0.85 + r * 0.55, v * r); ctx.stroke(); }
    ctx.save(); ctx.translate(-r * 1.05, 0); hrect(-r * 0.9, -2.6, r * 1.2, 5.2, '#f5f5f4', '#57534e', 1, 2); hrect(-r * 0.6, -2.6, 2.5, 5.2, '#f97316'); hrect(-r * 0.2, -2.6, 2.5, 5.2, '#f97316');
    hpoly([[-r * 0.9, -2.6], [-r * 0.9 - 4, -3.6], [-r * 0.9 - 4, 3.6], [-r * 0.9, 2.6]], '#57534e'); hcirc(r * 0.3, 0, 2, '#4ade80'); ctx.restore(); },
  weapon(g) { const r = g.r, Q = g.o && g.o.pl, T = game ? game.t : 0, on = Q && (Q._lkGlow || 0) > T ? 1 : 0;   // sin partida (vestuario) game es null
    ctx.save(); ctx.rotate(0.5); lkClub(9, 20, on); ctx.restore();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#163024'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1, r * 0.8); ctx.lineTo(10, r * 0.55); ctx.stroke();   // brazo de Rauru
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = on ? '#bbf7d0' : '#4ade80'; ctx.lineWidth = on ? 1.6 : 1; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(T * 4) + on * 0.3; ctx.beginPath(); ctx.moveTo(2, r * 0.8); ctx.lineTo(5, r * 0.66); ctx.lineTo(7, r * 0.7); ctx.lineTo(9.5, r * 0.56); ctx.stroke(); ctx.restore(); ctx.lineCap = 'butt';
    hhand(10, r * 0.55, '#163024', '#4ade80'); hhand(6, -r * 0.8, SKIN.claro); },
  top(g) { const r = g.r; lkPony(r, '#c9a53c', '#8a6a16', 0.3); hair(r, '#d9b54a', 1.2, '#8a6a16');
    for (const [u, v] of [[0.75, 0.42], [0.65, -0.38], [0.8, 0.05]]) hpoly([[r * 0.2, v * r * 0.5], [r * u, v * r], [r * 0.3, v * r * 1.2]], '#e4c463');   // flequillo despeinado
    hrect(-r * 0.3, -r * 0.08, r * 0.5, r * 0.16, '#8a6a16'); },
  face(g) { heyes(g.r, g.o, '#2563eb', 2.2, 0.55, 0.3); lkEars(g.r); } };

// ================================================================ ataque normal (el arma de la mano es la que golpea)
function lkSwing(tc, onHit) {
  const c = P.c, range = c.reach * P.reachMult, arc = Math.min(3.6, c.arc * (1 + (P.reachMult - 1) * 0.6));
  const hits = coneHit(range, arc, c.dmg * P.wDmg, c.knock, false);
  P.swing = -P.swing;
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: 0.18, style: 'blade', flip: P.swing, follow: true, tc });
  onHit(hits, range); stats.shots++; return true;
}
function lkBotwMelee() {
  return lkSwing('#bae6fd', (hits) => {
    for (const e of hits) skImpact(e.x, e.y, 0.55, LKC.sh, 0);
    if (hits.length) rfx({ k: 'lkglint', x: hits[0].x, y: hits[0].y, life: 0.22, a: P.angle + P.swing * 0.9 });
    if (P.lkLeg && P.hp >= P.maxHp * 0.9) bulletOut(P.x, P.y, P.angle, 720, P.c.dmg * 0.8 * P.wDmg, { life: 0.6, hitsLeft: 999, r: 12, color: '#7dd3fc', knock: 6, style: 'swordbeam' });   // con la vida llena, la espada lanza su haz
    sfx('sword');
  });
}
function lkTotkMelee() {
  return lkSwing('#e7e5e4', (hits) => {
    for (const e of hits) { skImpact(e.x, e.y, 0.7, '231,229,228', 0); if (OPT.fx !== 'bajo') for (let i = 0; i < 2; i++) rkChunk(e.x, e.y, Math.random() * TAU, rand(80, 170), i ? '#78716c' : '#a8a29e'); }
    if (hits.length) { game.shake = Math.max(game.shake, 3); kjDust(hits[0].x, hits[0].y, 18, 0.5); sfx('punch'); }
    sfx('sword');
  });
}

// ================================================================ BotW: Bomba remota
function lkBomb() {
  const t = H.aim(320), big = (P.evoAb ? 1.4 : 1) * (P.lkBombR || 1);
  zones.push({ type: 'evoz', fx: 'lkbomb', x: t.x, y: t.y, sx: P.x, sy: P.y, r: 12, t: 0, life: 1, tick: 0, dps: 0, slow: 0 });
  later(0.97, () => lkBombBoom(t.x, t.y, 125 * big, P.c.dmg * 1.6 * P.wDmg * (P.evoAb ? 1.4 : 1)));
  sfx('dart');
}
function lkBombBoom(x, y, R, dmg) {
  for (const e of enemies) { if (e.dead || d2(e.x, e.y, x, y) > (R + e.r) ** 2) continue; damageEnemy(e, dmg); if (e.type !== 'jefe') { const d = Math.hypot(e.x - x, e.y - y) || 1; e.x += (e.x - x) / d * 30; e.y += (e.y - y) / d * 30; } }
  rfx({ k: 'lkboom', x, y, R, life: 0.6 }); rkGlow(x, y, R * 1.1, 0.3, LKC.sh); rkGlow(x, y, R * 0.4, 0.18, LKC.w);
  rkSparks(x, y, 10, 360, LKC.sh); rkSparks(x, y, 6, 280, LKC.pk);
  for (let i = 0; i < 5; i++) rkSmoke(x + rand(-R * 0.3, R * 0.3), y + rand(-R * 0.3, R * 0.3), R * 0.35, 1.1, 30);
  kfx({ k: 'lkscorch', x, y, r: R * 0.6, life: 4, blue: 1 });
  game.shake = Math.max(game.shake, 7); sfx('boom');
}
SKZ.lkbomb = function lkBombDraw(z, x, y) {   // la bomba sheikah: vuela en arco, bota, se queda pitando y parpadea cada vez más rápido
  const g = ctx, t = z.t, sx = x + (z.sx - z.x), sy = y + (z.sy - z.y);
  let bx = x, by = y, h = 0;
  if (t < 0.38) { const f = t / 0.38; bx = sx + (x - sx) * f; by = sy + (y - sy) * f; h = Math.sin(f * Math.PI) * 55; }
  else if (t < 0.52) h = Math.sin((t - 0.38) / 0.14 * Math.PI) * 9;
  g.save();
  g.globalAlpha = 0.35; g.fillStyle = '#020617'; g.beginPath(); g.ellipse(bx + 2, by + 3, 7, 4.5, 0, 0, TAU); g.fill();   // sombra
  const cy2 = by - h, blink = t > 0.45 ? Math.sin(t * (14 + t * 40)) > 0 : false;
  if (blink) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(LKC.sh), bx - 18, cy2 - 18, 36, 36); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = 1; hcirc(bx, cy2, 7, '#1e3a8a', '#0b1023', 1.4); shadeBall(bx, cy2, 7);
  g.strokeStyle = blink ? '#e0f2fe' : '#38bdf8'; g.lineWidth = 1.1; g.beginPath(); g.arc(bx, cy2, 4.6, 0, TAU); g.stroke();   // anillo sheikah
  g.beginPath(); g.moveTo(bx - 3, cy2); g.quadraticCurveTo(bx, cy2 - 2.6, bx + 3, cy2); g.quadraticCurveTo(bx, cy2 + 2.6, bx - 3, cy2); g.stroke(); hcirc(bx, cy2, 1, blink ? '#fff' : '#7dd3fc');   // el ojo
  g.beginPath(); g.moveTo(bx, cy2 + 2.6); g.lineTo(bx, cy2 + 4.4); g.stroke();   // la lágrima del ojo sheikah
  g.restore();
};

// ================================================================ BotW: Paralización (C)
function lkTarget(maxAim, rad) { const t = H.aim(maxAim); let best = null, bd = rad * rad; for (const e of enemies) { if (e.dead) continue; const d = d2(e.x, e.y, t.x, t.y); if (d < bd) { bd = d; best = e; } } return best || nearestEnemy(P.x, P.y, 260); }
function lkStasis() {
  const e = lkTarget(420, 160), T = 3 + (P.lkStLong || 0);
  if (!e) { addText(P.x, P.y - 44, 'Nada que paralizar', '#fde68a', 13, true, 0.7); return; }
  const z = { type: 'evoz', fx: 'lkstasis', x: e.x, y: e.y, r: e.r + 7, t: 0, life: T, tick: 0, dps: 0, slow: 0, acc: 0, ax: 1, ay: 0 };
  z._e = e; z._hp0 = e.hp; zones.push(z); stun(e, T);
  rfx({ k: 'lkbeam', x: P.x, y: P.y, x1: e.x, y1: e.y, life: 0.3, col: LKC.y });
  rkRing(e.x, e.y, e.r + 30, e.r + 4, 0.25, 4, LKC.y, 0); sfx('magic');
}
function lkStasisTick(z) {
  const e = z._e; if (!e || z._done) return;
  if (e.dead) { z._done = 1; z.life = z.t + 0.25; rkSparks(z.x, z.y, 8, 220, LKC.y); return; }
  stun(e, 0.2); z.x = e.x; z.y = e.y; z.acc = Math.max(0, Math.round(z._hp0 - e.hp));
  const d = Math.hypot(e.x - P.x, e.y - P.y) || 1; z.ax = (e.x - P.x) / d; z.ay = (e.y - P.y) / d;
  if (z.t < z.life - 0.06) return;
  z._done = 1;   // se acaba: el mob sale disparado con todo lo que ha acumulado
  const dmg = 40 * P.wDmg + z.acc * 0.5; damageEnemy(e, dmg);
  rkGlow(e.x, e.y, 60, 0.25, LKC.y); rkRing(e.x, e.y, 6, 70, 0.3, 4, LKC.or, 0); game.shake = Math.max(game.shake, 6); sfx('punch');
  if (e.type === 'jefe' || e.dead) return;
  const ux = z.ax, uy = z.ay, D = 120 + Math.min(200, z.acc * 0.8), hit = new Set([e]);
  for (let i = 1; i <= 10; i++) later(i * 0.025, () => {
    if (e.dead) return; const nx = e.x + ux * D / 10, ny = e.y + uy * D / 10; if (obstacleAt(nx, ny)) return; e.x = nx; e.y = ny; stun(e, 0.3);
    rfx({ k: 'lkstreak', x: e.x, y: e.y, life: 0.3, a: Math.atan2(uy, ux), r: e.r });
    for (const o of enemies) if (!o.dead && !hit.has(o) && d2(o.x, o.y, e.x, e.y) < (o.r + e.r + 6) ** 2) { hit.add(o); damageEnemy(o, 30 * P.wDmg); skImpact(o.x, o.y, 0.6, LKC.y, 0); }
  });
}
SKZ.lkstasis = function lkStasisGround(z, x, y) {   // en el suelo, bajo el mob: charco de luz amarilla
  const g = ctx, k = Math.min(1, z.t * 6, (z.life - z.t) * 4);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * 0.7; g.drawImage(rkGlowSpr(LKC.y), x - z.r * 1.8, y - z.r * 1.8, z.r * 3.6, z.r * 3.6); g.restore();
};
function lkStasisFx(z, x, y) {   // encima del mob: teñido de amarillo, con las marcas del reloj, la aguja y la flecha que crece con cada golpe
  const g = ctx, end = z.life - z.t, k = Math.min(1, z.t * 6, end * 4), r = z.r, t = game.t, fast = end < 0.8, blink = fast && Math.sin(t * 40) > 0;
  g.save();
  g.globalAlpha = k * (blink ? 0.62 : 0.46); g.fillStyle = blink ? '#fff7c2' : '#facc15'; g.beginPath(); g.arc(x, y, r - 5, 0, TAU); g.fill();   // el mob, teñido
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = k * 0.35; g.fillStyle = `rgb(${LKC.y})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.globalAlpha = k * 0.8; g.strokeStyle = '#fef9c3'; g.lineWidth = 1.2;   // vetas de luz que recorren al mob congelado
  for (let i = 0; i < 3; i++) { const a0 = i * 2.1 + Math.floor(t * 8) * 0.9; g.beginPath(); g.moveTo(x + Math.cos(a0) * r * 0.85, y + Math.sin(a0) * r * 0.85); g.lineTo(x + Math.cos(a0 + 1.3) * r * 0.25, y + Math.sin(a0 + 1.3) * r * 0.25); g.lineTo(x + Math.cos(a0 + 2.4) * r * 0.7, y + Math.sin(a0 + 2.4) * r * 0.7); g.stroke(); }
  g.globalAlpha = k * 0.9; g.strokeStyle = '#fef08a'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, on = i < Math.ceil(end / z.life * 12); g.globalAlpha = k * (on ? 0.95 : 0.25); g.beginPath(); g.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)); g.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)); g.stroke(); }   // marcas de reloj que se van apagando
  const ha = -Math.PI / 2 + (1 - end / z.life) * TAU; g.globalAlpha = k; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ha) * r * 0.7, y + Math.sin(ha) * r * 0.7); g.stroke();
  if (z.acc > 0) {   // la flecha de la energía acumulada
    const L = r + 10 + Math.min(80, z.acc * 0.5), a = Math.atan2(z.ay, z.ax), cl = z.acc > 120 ? '#ef4444' : z.acc > 50 ? '#f97316' : '#facc15';
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; g.save(); g.translate(x, y); g.rotate(a);
    hpoly([[r * 0.5, -3.5], [L, -3.5], [L, -8], [L + 13, 0], [L, 8], [L, 3.5], [r * 0.5, 3.5]], cl, '#451a03', 1.5); g.restore();
  }
  g.restore();
}

// ================================================================ BotW: Furia de Urbosa (ulti)
function lkStrike(x, y, big) {   // rayo de la Campeona: cae del cielo con ramas y deja el suelo quemado
  rfx({ k: 'lkbolt', x, y, life: 0.4, seed: Math.random() * 100, big: big ? 1 : 0 });
  kfx({ k: 'lkscorch', x, y, r: big ? 34 : 24, life: 3.5 }); rkGlow(x, y, big ? 80 : 55, 0.25, LKC.gd); rkSparks(x, y, big ? 8 : 4, 260, '254,240,138');
}
function lkUrbosa() {
  const R = 320 * (P.lkUrbR || 1), x0 = P.x, y0 = P.y, Q = P;
  rfx({ k: 'lkdome', x: x0, y: y0, R, life: 1.4, o: P }); rkGlow(x0, y0, 120, 0.4, LKC.gd); game.flash = Math.max(game.flash, 0.25); game.shake = Math.max(game.shake, 8); sfx('zap'); sfx('charge', 0.4);
  const wave = (k, delay) => {
    const tg = enemies.filter(e => !e.dead && d2(e.x, e.y, x0, y0) < (R + e.r) ** 2).sort((a, b) => d2(a.x, a.y, x0, y0) - d2(b.x, b.y, x0, y0));
    tg.forEach((e, i) => later(delay + Math.min(0.6, i * 0.03), () => { if (e.dead) return; damageEnemy(e, 140 * P.wDmg * k); stun(e, 1.5 * k); lkStrike(e.x, e.y, true); }));
    for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, d = rand(60, R); later(delay + rand(0, 0.6), () => lkStrike(x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, false)); }
    later(delay, () => { game.flash = Math.max(game.flash, 0.3); game.shake = Math.max(game.shake, 14); sfx('nuke'); });
  };
  wave(1, 0.4);
  if (P.evoUlt) { wave(0.6, 1.6); later(1.4, () => rfx({ k: 'lkdome', x: x0, y: y0, R, life: 1, o: Q })); }
}

// ================================================================ TotK: Ultramano
function lkHand() {
  const e = lkTarget(420, 170);
  P._lkGlow = game.t + 1.1;
  if (!e) { addText(P.x, P.y - 44, 'Nada que agarrar', '#86efac', 13, true, 0.7); return; }
  rfx({ k: 'lkbeam', x: P.x, y: P.y, x1: e.x, y1: e.y, life: 0.25, col: LKC.gr });
  if (e.type === 'jefe') { damageEnemy(e, P.c.dmg * 1.6 * P.wDmg); stun(e, 0.6); skImpact(e.x, e.y, 0.8, LKC.gr, 0); addText(e.x, e.y - e.r - 16, '¡Pesa demasiado!', '#86efac', 13, true, 0.8); return; }
  const grab = [e]; if (P.evoAb) for (const o of enemies) { if (grab.length >= 3) break; if (!o.dead && o !== e && o.type !== 'jefe' && d2(o.x, o.y, e.x, e.y) < 95 * 95) grab.push(o); }
  const z = { type: 'evoz', fx: 'lkhand', x: e.x, y: e.y, r: e.r + 8, t: 0, life: 1.05, tick: 0, dps: 0, slow: 0, ph: 0, n: grab.length, a: P.angle };
  z._g = grab.map(o => ({ e: o, ox: (o.x - e.x) * 0.55, oy: (o.y - e.y) * 0.55 })); z._sx = e.x; z._sy = e.y; z._hit = new Set(grab);
  zones.push(z); for (const o of grab) stun(o, 1.2);
  if (grab.length > 1) addText(e.x, e.y - e.r - 16, '¡Pegados!', '#86efac', 13, true, 0.7);
  sfx('magic');
}
function lkHandTick(z) {
  if (z._done || !z._g) return;
  const t = z.t, ca = Math.cos(P.angle), sa = Math.sin(P.angle), hx = P.x + ca * 82, hy = P.y + sa * 82;
  let px, py;
  if (t < 0.32) { const f = lkEase(t / 0.32); px = z._sx + (hx - z._sx) * f; py = z._sy + (hy - z._sy) * f; z.ph = 0; }
  else if (t < 0.5) { px = hx; py = hy; z.a = P.angle; z._tx = hx; z._ty = hy; z.ph = 1; }
  else {
    const f = Math.min(1, (t - 0.5) / 0.32), D = 360 * (P.lkHandK || 1), ux = Math.cos(z.a), uy = Math.sin(z.a); z.ph = 2;
    px = z._tx + ux * D * lkEase(f); py = z._ty + uy * D * lkEase(f);
    if (f > 0 && obstacleAt(px, py)) z._stop = 1;
    for (const o of enemies) if (!o.dead && !z._hit.has(o) && d2(o.x, o.y, px, py) < (o.r + z.r + 8) ** 2) { z._hit.add(o); damageEnemy(o, P.c.dmg * 1.6 * P.wDmg * (P.lkHandK || 1)); skImpact(o.x, o.y, 0.7, '231,229,228', 0); if (o.type !== 'jefe') { o.x += -uy * 26 * Math.sign((o.x - px) * -uy + (o.y - py) * ux || 1); o.y += ux * 26 * Math.sign((o.x - px) * -uy + (o.y - py) * ux || 1); } }
    if (f >= 1 || z._stop) {   // ¡pum! contra el suelo
      z._done = 1; z.life = z.t + 0.15;
      const dmg = 45 * P.wDmg * (P.lkHandK || 1); for (const o of enemies) if (!o.dead && d2(o.x, o.y, px, py) < (80 + o.r) ** 2) damageEnemy(o, dmg);
      for (const g2 of z._g) if (!g2.e.dead) damageEnemy(g2.e, dmg);
      rkRing(px, py, 8, 90, 0.35, 6, '214,211,209', 0); kjDust(px, py, 50, 1); for (let i = 0; i < 6; i++) { rkChunk(px, py, Math.random() * TAU, rand(100, 220), i % 2 ? '#78716c' : '#44403c'); kjDust(px + rand(-30, 30), py + rand(-30, 30), 30, 0.9, rand(-100, 100), rand(-100, 100)); }
      kfx({ k: 'lkcrack', x: px, y: py, r: 60, life: 4, seed: Math.random() * 100 }); game.shake = Math.max(game.shake, 8); sfx('boom');
    }
  }
  z.x = px; z.y = py;
  for (const g2 of z._g) if (!g2.e.dead) { g2.e.x = px + g2.ox; g2.e.y = py + g2.oy; stun(g2.e, 0.3); }
}
SKZ.lkhand = function lkHandDraw(z, x, y) {   // el mob agarrado: halo verde, sombra en el suelo (está en el aire) y pegamento zonai
  const g = ctx, k = Math.min(1, z.t * 8, (z.life - z.t) * 8), lift = z.ph === 2 ? 10 : 16;
  g.save(); g.globalAlpha = 0.4 * k; g.fillStyle = '#020617'; g.beginPath(); g.ellipse(x + lift * 0.5, y + lift, z.r * 0.9, z.r * 0.55, 0, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * (0.55 + 0.2 * Math.sin(game.t * 20)); g.drawImage(rkGlowSpr(LKC.gr), x - z.r * 1.7, y - z.r * 1.7, z.r * 3.4, z.r * 3.4);
  g.globalAlpha = k; g.strokeStyle = '#bbf7d0'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, z.r, 0, TAU); g.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + game.t * 3, rr = z.r + 6; g.fillStyle = '#86efac'; g.fillRect(x + Math.cos(a) * rr - 1.5, y + Math.sin(a) * rr - 1.5, 3, 3); }   // motas zonai que giran
  g.restore();
};

// ================================================================ TotK: Cañón zonai (C)
function lkCannon() {
  const t = { x: P.x + Math.cos(P.angle + 0.9) * 44, y: P.y + Math.sin(P.angle + 0.9) * 44 };   // se monta a tu lado, un poco por delante (si no, quedaría tapado bajo el mob)
  if (obstacleAt(t.x, t.y)) { t.x = P.x + Math.cos(P.angle - 0.9) * 44; t.y = P.y + Math.sin(P.angle - 0.9) * 44; }
  zones.push({ type: 'evoz', fx: 'lkcannon', x: t.x, y: t.y, r: 16, t: 0, life: 4.6, tick: 0, dps: 0, slow: 0, a: P.angle, cd: 0.55, kick: 0, shots: 5 + (P.lkCanExtra || 0) });
  P._lkGlow = game.t + 0.6; rfx({ k: 'lkbeam', x: P.x, y: P.y, x1: t.x, y1: t.y, life: 0.35, col: LKC.gr }); sfx('magic');
}
function lkCannonTick(z, dt) {
  z.kick = Math.max(0, z.kick - dt * 5); if (z.t < 0.45 || z.t > z.life - 0.5) return;
  const e = nearestEnemy(z.x, z.y, 430); if (!e) return;
  const want = Math.atan2(e.y - z.y, e.x - z.x); z.a += clamp(angDiff(want, z.a), -9 * dt, 9 * dt);
  z.cd -= dt; if (z.cd > 0 || z.shots <= 0 || Math.abs(angDiff(want, z.a)) > 0.3) return;
  z.cd = 0.68; z.shots--; z.kick = 1;
  const mx = z.x + Math.cos(z.a) * 34, my = z.y + Math.sin(z.a) * 34;
  bulletOut(mx, my, z.a, 600, 30 * P.wDmg, { life: 0.85, hitsLeft: 1, r: 8, color: '#292524', knock: 12, style: 'sklkball' });
  rkGlow(mx, my, 40, 0.15, LKC.or); rkSparks(mx, my, 4, 220, LKC.or, z.a, 0.5); rkSmoke(mx, my, 14, 0.7, 20); sfx('boom');
  if (z.shots <= 0) z.life = Math.min(z.life, z.t + 0.9);
}
AIB.sklkball = {
  draw(b, x, y) { hcirc(x, y, 6.5, '#292524', '#0c0a09', 1.2); shadeBall(x, y, 6.5); hcirc(x - 2, y - 2, 1.6, 'rgba(255,255,255,.5)'); },
  hit(b, e) { const x = b.x, y = b.y; for (const o of enemies) if (!o.dead && o !== e && d2(o.x, o.y, x, y) < (70 + o.r) ** 2) damageEnemy(o, 25 * P.wDmg); rfx({ k: 'lkfire', x, y, R: 70, life: 0.45 }); rkGlow(x, y, 70, 0.2, LKC.or); rkSmoke(x, y, 26, 1, 30); kjDust(x, y, 24, 0.6); game.shake = Math.max(game.shake, 4); },
};
SKZ.lkcannon = function lkCannonDraw(z, x, y) {   // en el suelo: el holograma de Autoconstrucción mientras se monta y luego la sombra (el cañón va encima de los mobs, en lkAir)
  const g = ctx, t = z.t, build = Math.min(1, t / 0.45), al = Math.min(1, (z.life - z.t) / 0.5);
  g.save();
  if (build < 1) {   // holograma: cubo de alambre verde que se rellena de abajo arriba
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; g.strokeStyle = '#86efac'; g.lineWidth = 1.4;
    g.strokeRect(x - 17, y - 17, 34, 34); g.beginPath(); g.moveTo(x - 17, y - 17); g.lineTo(x - 9, y - 25); g.lineTo(x + 25, y - 25); g.lineTo(x + 17, y - 17); g.moveTo(x + 25, y - 25); g.lineTo(x + 25, y + 9); g.lineTo(x + 17, y + 17); g.stroke();
    g.globalAlpha = 0.25; g.fillStyle = '#4ade80'; g.fillRect(x - 17, y + 17 - 34 * build, 34, 34 * build);
    g.globalAlpha = 0.9; g.fillStyle = '#dcfce7'; g.fillRect(x - 19, y + 17 - 34 * build - 1, 38, 2);   // línea que escanea
  } else { g.globalAlpha = al * 0.45; g.fillStyle = '#020617'; g.beginPath(); g.ellipse(x + 4, y + 6, 22, 17, 0, 0, TAU); g.fill(); }
  g.restore();
};
function lkCannonFx(z, x, y) {   // cañón zonai: base cuadrada de piedra blanca con ribete turquesa y cañón con anillos que brillan; retrocede al disparar
  if (z.t < 0.45) return;
  const g = ctx, end = z.life - z.t, al = end < 0.5 ? end / 0.5 : 1, pop = Math.min(1, (z.t - 0.45) / 0.12), a = z.a, kb = z.kick * 5, pulse = 0.5 + 0.5 * Math.sin(game.t * 5);
  g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
  g.save(); g.rotate(a * 0.25);   // la base gira poco: solo la torreta sigue al mob
  hrect(-16, -16, 32, 32, '#e7e5e4', '#44403c', 1.8, 6); hrect(-16, 6, 32, 10, '#c4bfb8', null, 0, 4);   // piedra con volumen
  hrect(-12, -12, 24, 24, null, '#14b8a6', 1.6, 4);   // ribete zonai
  for (const [cx2, cy2] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) hcirc(cx2, cy2, 2.3, '#a8a29e', '#57534e', 0.6);
  g.restore();
  g.save(); g.rotate(a); g.translate(-kb, 0);
  hrect(-6, -8, 34, 16, '#d6d3d1', '#292524', 1.6, 4); hrect(-6, 2, 34, 6, '#a8a29e', null, 0, 3);   // cañón
  for (const bx of [6, 17]) hrect(bx, -9, 4, 18, '#0f766e', '#134e4a', 0.8, 1);   // anillos
  hrect(26, -10, 7, 20, '#57534e', '#1c1917', 1.2, 2); hell(33, 0, 2.4, 6.5, 0, '#0c0a09');   // boca
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.45 + 0.4 * pulse); for (const bx of [8, 19]) g.drawImage(rkGlowSpr(LKC.gr), bx - 7, -12, 14, 24);
  g.restore();
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
  hcirc(0, 0, 6.5, '#0f766e', '#134e4a', 1.2); hcirc(-1.5, -1.5, 2, '#5eead4');   // el núcleo zonai de la torreta
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.5 + 0.35 * pulse); g.drawImage(rkGlowSpr(LKC.gr), -12, -12, 24, 24);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
  for (let i = 0; i < z.shots; i++) hrect(-14 + i * 5 - (z.shots - 5) * 2.5, 21, 3.5, 3.5, '#4ade80', '#14532d', 0.6, 1);   // balas que le quedan
  g.restore();
}

// ================================================================ TotK: Los Sabios (ulti)
const LK_SAGES = [
  { n: 'Tulin', rgb: '187,247,208', at: 0.3 }, { n: 'Riju', rgb: LKC.gd, at: 1.0 }, { n: 'Yunobo', rgb: LKC.or, at: 1.7 }, { n: 'Sidon', rgb: LKC.wa, at: 2.4 } ];
function lkSages() {
  const life = 3.4 + (P.evoUlt ? 2.8 : 0);
  for (let k = 0; k < 4; k++) zones.push({ type: 'evoz', fx: 'lksage', x: P.x, y: P.y, r: 30, t: 0, life, tick: 0, dps: 0, slow: 0, k, follow: true });
  rkRing(P.x, P.y, 20, 120, 0.5, 6, LKC.gr, 0); rkGlow(P.x, P.y, 100, 0.35, LKC.gr);
  const reps = P.evoUlt ? [0, 2.8] : [0];
  for (const o of reps) { later(o + 0.3, lkTulin); later(o + 1.0, lkRiju); later(o + 1.7, lkYunobo); later(o + 2.4, lkSidon); }
}
function lkSagePos(Q, k, t) { const a = k * TAU / 4 + Math.PI / 4 + t * 0.6, r = 52 + 4 * Math.sin(t * 3 + k); return { x: Q.x + Math.cos(a) * r, y: Q.y + Math.sin(a) * r }; }
function lkTulin() {   // ráfaga de viento en cono: empuja y corta
  const a = P.angle, R = 300;
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d > R + e.r || Math.abs(angDiff(Math.atan2(dy, dx), a)) > 0.65) continue; damageEnemy(e, 40 * P.wDmg); if (e.type !== 'jefe') { e.x += Math.cos(a) * 110; e.y += Math.sin(a) * 110; } }
  rfx({ k: 'lkgust', x: P.x, y: P.y, a, R, life: 0.6 }); for (let i = 0; i < 8; i++) { const aa = a + rand(-0.6, 0.6), v = rand(250, 420); rfx({ k: 'lkfeather', x: P.x, y: P.y, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.2, life: rand(0.6, 1), rot: Math.random() * TAU, vr: rand(-6, 6) }); }
  sfx('dash');
}
function lkRiju() {   // rayo de Riju sobre el grupo de mobs más cercano a donde apuntas
  const e = lkTarget(400, 200), t = e || H.aim(300), R = 140;
  for (const o of enemies) if (!o.dead && d2(o.x, o.y, t.x, t.y) < (R + o.r) ** 2) { damageEnemy(o, 120 * P.wDmg); stun(o, 1); }
  lkStrike(t.x, t.y, true); rfx({ k: 'lkbolt', x: t.x + 20, y: t.y - 10, life: 0.35, seed: 7, big: 1 }); rkRing(t.x, t.y, 10, R, 0.4, 6, LKC.gd, 0); game.shake = Math.max(game.shake, 10); game.flash = Math.max(game.flash, 0.2); sfx('zap');
}
function lkYunobo() {   // Yunobo sale rodando envuelto en fuego
  const a = P.angle, L = 430, x0 = P.x, y0 = P.y, ux = Math.cos(a), uy = Math.sin(a);
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - x0, dy = e.y - y0, al = dx * ux + dy * uy; if (al < 0 || al > L) continue; if (Math.abs(dx * -uy + dy * ux) < 36 + e.r) { later(al / L * 0.55, () => { if (e.dead) return; damageEnemy(e, 90 * P.wDmg); applyDot(e, 8 * P.wDmg, 2, '#f97316'); }); } }
  rfx({ k: 'lkroll', x: x0, y: y0, vx: ux * L / 0.55, vy: uy * L / 0.55, life: 0.6, a }); for (let i = 0; i < 8; i++) later(i * 0.07, () => kfx({ k: 'lkscorch', x: x0 + ux * L * i / 8, y: y0 + uy * L * i / 8, r: 26, life: 3, fire: 1 }));
  game.shake = Math.max(game.shake, 6); sfx('flame');
}
function lkSidon() {   // escudo de agua de Sidon y una ola alrededor
  H.shield(2); const R = 200;
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, 50 * P.wDmg); e.slow = Math.max(e.slow || 0, 2); }
  rfx({ k: 'lkwave', x: P.x, y: P.y, R, life: 0.7 }); rfx({ k: 'lkbubble', x: P.x, y: P.y, o: P, life: 2 }); for (let i = 0; i < 12; i++) { const aa = i / 12 * TAU; rfx({ k: 'lkdrop', x: P.x + Math.cos(aa) * 40, y: P.y + Math.sin(aa) * 40, z: 4, vz: rand(80, 160), g: 500, vx: Math.cos(aa) * rand(120, 200), vy: Math.sin(aa) * rand(120, 200), drag: 0.3, life: 0.8 }); }
  sfx('aawater');
}
function lkSageChip(g, x, y, k, al, act, a) {   // los espíritus de los sabios: fichitas translúcidas con su aura
  const S = LK_SAGES[k];
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.45 + act * 0.5); g.drawImage(rkGlowSpr(S.rgb), x - 22 - act * 10, y - 22 - act * 10, 44 + act * 20, 44 + act * 20);
  g.globalAlpha = al * 0.6; g.strokeStyle = `rgb(${S.rgb})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y + 9, 12, 5, 0, 0, TAU); g.stroke(); g.restore();   // el voto del sabio en el suelo
  g.save(); g.globalAlpha = al * 0.88; g.translate(x, y - 3 + Math.sin(game.t * 4 + k) * 2); g.rotate(a);
  if (k === 0) { for (const s of [-1, 1]) hpoly([[-2, s * 5], [-9, s * 13], [-3, s * 11], [2, s * 6]], '#cbd5e1', '#64748b', 0.8); hcirc(0, 0, 6.5, '#f1f5f9', '#64748b', 1); hpoly([[5, -1.8], [10, 0], [5, 1.8]], '#f59e0b'); hrect(-3, -6.5, 2.5, 13, '#4ade80'); for (const s of [-1, 1]) hcirc(3, s * 2.5, 1, '#0f172a'); }   // Tulin: rito con alas y pañuelo verde
  else if (k === 1) { hcirc(0, 0, 6.5, '#c08457', '#7c2d12', 1); hcirc(-3, 0, 4, '#dc2626', '#7f1d1d', 0.8); hcirc(-6, 0, 2.5, '#dc2626'); hrect(1, -4, 2, 8, '#facc15'); for (const s of [-1, 1]) hcirc(3.5, s * 2.4, 1, '#16a34a'); }   // Riju: gerudo, moño rojo y diadema de oro
  else if (k === 2) { hcirc(0, 0, 8.5, '#a16207', '#451a03', 1.2); for (let i = 0; i < 5; i++) hcirc(Math.cos(i * 1.3) * 5, Math.sin(i * 1.3) * 5, 1.6, '#ca8a04'); hell(-2, 0, 3, 5, 0, '#f5f5f4'); for (const s of [-1, 1]) hcirc(4, s * 3, 1.1, '#0f172a'); }   // Yunobo: goron redondo con pelo blanco
  else { hpoly([[-12, 0], [-3, -4], [-3, 4]], '#dc2626', '#7f1d1d', 0.8); hcirc(0, 0, 6.5, '#ef4444', '#7f1d1d', 1); hell(2.5, 0, 3.5, 4.5, 0, '#f8fafc'); for (const s of [-1, 1]) hcirc(3.5, s * 2.6, 1, '#facc15'); }   // Sidon: zora rojo y blanco con la aleta hacia atrás
  g.restore();
}
SKZ.lksage = function lkSageDraw(z, x, y) {
  const Q = z.o; if (!Q) return; const k = z.k, S = LK_SAGES[k], t = z.t, al = Math.min(1, t * 4, (z.life - t) * 3), p = lkSagePos(Q, k, game.t), sx = x + (p.x - z.x), sy = y + (p.y - z.y);
  let act = 0; for (const o of [0, 2.8]) { const d = t - (S.at + o); if (d > -0.15 && d < 0.35) act = Math.max(act, 1 - Math.abs(d - 0.05) / 0.3); }
  lkSageChip(ctx, sx, sy, k, al, Math.max(0, act), Q.angle);
};

// ================================================================ capas y partículas propias (prefijo lk)
function lkAir(Q, cx, cy) {   // el rayo verde de la Ultramano y el teñido de la Paralización (encima de los mobs)
  for (const z of zones) {
    if (z.fx === 'lkstasis' && z.o === Q) { lkStasisFx(z, z.x - cx, z.y - cy); continue; }
    if (z.fx === 'lkcannon' && z.o === Q) { lkCannonFx(z, z.x - cx, z.y - cy); continue; }
    if (z.fx !== 'lkhand' || z.o !== Q) continue;
    const g = ctx, ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), hx = Q.x + ca * 10 - sa * Q.r * 0.55 - cx, hy = Q.y + sa * 10 + ca * Q.r * 0.55 - cy, x1 = z.x - cx, y1 = z.y - cy, k = Math.min(1, z.t * 8, (z.life - z.t) * 8), t = game.t;
    if (z.ph === 2) continue;   // al lanzarlo ya lo ha soltado
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.globalAlpha = 0.35 * k; g.strokeStyle = `rgb(${LKC.gr})`; g.lineWidth = 9; g.beginPath(); g.moveTo(hx, hy); g.lineTo(x1, y1); g.stroke();
    g.globalAlpha = 0.9 * k; g.strokeStyle = '#dcfce7'; g.lineWidth = 2; g.setLineDash([6, 5]); g.lineDashOffset = -t * 60; g.stroke(); g.setLineDash([]);
    const L = Math.hypot(x1 - hx, y1 - hy); for (let m = 0; m < 4; m++) { const u = (t * 2 + m / 4) % 1, X = hx + (x1 - hx) * u, Y = hy + (y1 - hy) * u; g.globalAlpha = k; g.drawImage(rkGlowSpr(LKC.gr), X - 5, Y - 5, 10, 10); }
    g.globalAlpha = k; g.drawImage(rkGlowSpr(LKC.gr), hx - 12, hy - 12, 24, 24);
    g.restore();
  }
}
aiReg('lk', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'lkglint') { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(o.a); g.globalAlpha = 1 - f; const L = 26 * (0.6 + f); g.fillStyle = '#e0f2fe'; g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -2.5); g.lineTo(L, 0); g.lineTo(0, 2.5); g.closePath(); g.fill(); g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(-L * 0.45, 0); g.lineTo(0, -2); g.lineTo(L * 0.45, 0); g.lineTo(0, 2); g.closePath(); g.fill(); g.restore(); }
    else if (k === 'lkboom') {   // explosión sheikah: cúpula azul con centro rosado y anillo de runas
      const R = o.R * (0.35 + 0.65 * rkOut(Math.min(1, f * 2.2))), al = f < 0.45 ? 1 : 1 - (f - 0.45) / 0.55;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al * 0.7; g.drawImage(rkGlowSpr(LKC.sh), x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6);
      g.globalAlpha = al * 0.8; g.drawImage(rkGlowSpr(LKC.pk), x - R * 0.5, y - R * 0.5, R, R); g.drawImage(rkGlowSpr(LKC.w), x - R * 0.25, y - R * 0.25, R * 0.5, R * 0.5);
      g.globalAlpha = al; g.strokeStyle = '#bae6fd'; g.lineWidth = 3 * (1 - f) + 1; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
      g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + f * 2; g.beginPath(); g.arc(x, y, R * 0.8, a, a + 0.3); g.stroke(); }   // trazos de runa
      g.restore();
    }
    else if (k === 'lkbeam') { const x1 = o.x1 - o.x + x, y1 = o.y1 - o.y + y; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = (1 - f) * 0.5; g.strokeStyle = `rgb(${o.col})`; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.drawImage(rkGlowSpr(o.col), x1 - 16, y1 - 16, 32, 32); g.restore(); }
    else if (k === 'lkstreak') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.7; g.translate(x, y); g.rotate(o.a); g.fillStyle = `rgb(${LKC.y})`; g.beginPath(); g.ellipse(-o.r * 0.6, 0, o.r * 1.4, o.r * 0.7, 0, 0, TAU); g.fill(); g.restore(); }
    else if (k === 'lkbolt') {   // rayo que baja del cielo (desde arriba a la izquierda) con ramas y fogonazo
      const al = f < 0.25 ? 1 : 1 - (f - 0.25) / 0.75, s = o.seed, x0 = x - 40, y0 = y - (o.big ? 200 : 150);
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      const pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9, j = i && i < 9 ? (skHash(i, s) - 0.5) * 30 : 0; pts.push([x0 + (x - x0) * u + j, y0 + (y - y0) * u + j * 0.4]); }
      for (const [lw, col, aa] of [[o.big ? 14 : 9, `rgb(${LKC.gd})`, 0.35], [o.big ? 4 : 2.5, '#fffbeb', 1]]) { g.globalAlpha = al * aa; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.stroke(); }
      g.lineWidth = 1.5; g.strokeStyle = '#fef9c3'; g.globalAlpha = al * 0.8; for (const i of [3, 6]) { const [bx, by] = pts[i]; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (skHash(i, s + 3) - 0.3) * 40, by + 18); g.lineTo(bx + (skHash(i, s + 5) - 0.3) * 50, by + 34); g.stroke(); }
      g.globalAlpha = al; const r = o.big ? 34 : 22; g.drawImage(rkGlowSpr(LKC.gd), x - r, y - r, r * 2, r * 2); g.drawImage(rkGlowSpr(LKC.w), x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8);
      g.restore();
    }
    else if (k === 'lkdome') {   // la Furia de Urbosa: cúpula de electricidad dorada que se expande
      const Q = o.o, ox = Q ? Q.x - o.x + x : x, oy = Q ? Q.y - o.y + y : y, q = Math.min(1, f / 0.35), R = o.R * rkOut(q), al = f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.globalAlpha = al * 0.16; g.fillStyle = `rgb(${LKC.gd})`; g.beginPath(); g.arc(ox, oy, R, 0, TAU); g.fill();
      for (const [lw, c, aa] of [[10, LKC.gd, 0.35], [2.5, '255,251,235', 0.95]]) { g.globalAlpha = al * aa; g.strokeStyle = `rgb(${c})`; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = R + (Math.random() - 0.5) * 10; i ? g.lineTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r) : g.moveTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r); } g.stroke(); }
      g.globalAlpha = al * 0.8; g.strokeStyle = '#fef08a'; g.lineWidth = 1.3; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + game.t * 0.8, r1 = R * (0.35 + Math.random() * 0.2); g.beginPath(); g.moveTo(ox + Math.cos(a) * r1, oy + Math.sin(a) * r1); for (let s = 1; s <= 4; s++) { const rr = r1 + (R - r1) * s / 4, ja = a + (Math.random() - 0.5) * 0.15; g.lineTo(ox + Math.cos(ja) * rr, oy + Math.sin(ja) * rr); } g.stroke(); }   // rayos que corren hacia el borde
      g.restore();
    }
    else if (k === 'lkfire') { const R = o.R * rkOut(Math.min(1, f * 2.5)), al = 1 - f; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.8; g.drawImage(rkGlowSpr(LKC.or), x - R, y - R, R * 2, R * 2); g.drawImage(rkGlowSpr('254,240,138'), x - R * 0.4, y - R * 0.4, R * 0.8, R * 0.8); g.strokeStyle = '#fed7aa'; g.lineWidth = 2.5 * al; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.restore(); }
    else if (k === 'lkgust') {   // ráfaga de Tulin: trazos de viento curvos que avanzan en abanico
      const al = 1 - f, D = o.R * (0.2 + 0.8 * rkOut(f));
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = o.a + (i - 4) * 0.14, r0 = D * (0.55 + skHash(i, 3) * 0.3); g.globalAlpha = al * 0.8; g.strokeStyle = i % 2 ? '#f0fdf4' : '#bbf7d0'; g.lineWidth = 2.5; g.beginPath(); g.arc(x + Math.cos(a) * r0 * 0.2, y + Math.sin(a) * r0 * 0.2, r0, a - 0.18, a + 0.18); g.stroke(); g.beginPath(); g.arc(x + Math.cos(a) * r0, y + Math.sin(a) * r0, 6, a, a + 4); g.stroke(); }
      g.restore();
    }
    else if (k === 'lkfeather') { g.save(); g.translate(x, y); g.rotate(o.rot); g.globalAlpha = 1 - f; hell(0, 0, 6, 2.2, 0, '#e2e8f0', '#64748b', 0.6); g.restore(); }
    else if (k === 'lkroll') {   // Yunobo hecho una bola de fuego
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f * 0.5; g.drawImage(rkGlowSpr(LKC.or), x - 40, y - 40, 80, 80); g.globalCompositeOperation = 'source-over';
      g.translate(x, y); g.rotate(game.t * 18); hcirc(0, 0, 16, '#a16207', '#451a03', 2); for (let i = 0; i < 5; i++) hcirc(Math.cos(i * 1.26) * 9, Math.sin(i * 1.26) * 9, 3, '#ca8a04'); g.restore();
      if (OPT.fx !== 'bajo' && Math.random() < 0.8) rfx({ k: 'gzember', x: o.x + rand(-12, 12), y: o.y + rand(-12, 12), vx: rand(-30, 30), vy: rand(-60, -20), drag: 0.5, life: rand(0.4, 0.7) });
    }
    else if (k === 'lkwave') { const R = o.R * rkOut(f), al = 1 - f; g.save(); g.globalAlpha = al * 0.25; g.fillStyle = `rgb(${LKC.wa})`; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.strokeStyle = '#dbeafe'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = R + Math.sin(a * 9 + f * 12) * 5; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); g.restore(); }
    else if (k === 'lkbubble') { const Q = o.o, ox = Q ? Q.x - o.x + x : x, oy = Q ? Q.y - o.y + y : y, al = Math.min(1, (1 - f) * 4), r = 30 + Math.sin(game.t * 8) * 1.5; g.save(); g.globalAlpha = al * 0.22; g.fillStyle = '#60a5fa'; g.beginPath(); g.arc(ox, oy, r, 0, TAU); g.fill(); g.globalAlpha = al * 0.9; g.strokeStyle = '#bfdbfe'; g.lineWidth = 2; g.stroke(); g.globalAlpha = al * 0.8; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ox - r * 0.4, oy - r * 0.45, 6, 3, -0.6, 0, TAU); g.fill(); g.restore(); }
    else if (k === 'lkdrop') { g.globalAlpha = 1 - f; hcirc(x, y - (o.z || 0), 2.2, '#93c5fd', '#1d4ed8', 0.6); }
  },
  ground(o, f, x, y, g) {
    if (o.k === 'lkscorch') { g.save(); g.globalAlpha = 0.5 * (1 - f); g.drawImage(lvDarkSpr(), x - o.r * 1.4, y - o.r * 1.4, o.r * 2.8, o.r * 2.8); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.6 - f * 1.6); g.drawImage(rkGlowSpr(o.blue ? LKC.sh : o.fire ? LKC.or : LKC.gd), x - o.r, y - o.r, o.r * 2, o.r * 2); g.restore(); }
    else if (o.k === 'lkcrack') { g.save(); g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = '#1c1917'; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + skHash(i, o.seed), L = o.r * (0.5 + skHash(i + 1, o.seed) * 0.6); g.beginPath(); g.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * L * 0.55 + Math.sin(a) * 3, y + Math.sin(a) * L * 0.55 - Math.cos(a) * 3); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } g.restore(); }
  },
});

// ================================================================ tick de las skins (anfitrión)
function lkTick(dt) { for (const z of zones) { if (z.o !== P || z.type !== 'evoz') continue; if (z.fx === 'lkstasis') lkStasisTick(z); else if (z.fx === 'lkhand') lkHandTick(z); else if (z.fx === 'lkcannon') lkCannonTick(z, dt); } }

// ================================================================ registro
skBase('explorador', 'Link (clásico)', 'El de siempre: espada, Giro de espada y Golpe de la Trifuerza.');
skAdd('explorador', {
  id: 'lkbotw', name: 'Link (BotW)', anims: ['throw', 'call', 'cast'],
  desc: 'Breath of the Wild: túnica azul de Campeón, Espada Maestra y escudo hyliano. Bomba remota, Paralización y la Furia de Urbosa.',
  c: { name: 'Link (BotW)', weapon: 'Espada Maestra', hero: 'lkbotw', color: '#38bdf8', body: '#1d4ed8',
    desc: 'El héroe de Hyrule despierto tras cien años. Espada Maestra en una mano, escudo hyliano en la otra y la tableta sheikah para las runas.',
    ability: { name: 'Bomba remota', desc: 'Lanzas una bomba sheikah donde apuntas: bota, pita y estalla en una explosión azul que empuja.' },
    ult: { name: 'Furia de Urbosa', desc: 'La Campeona gerudo te presta su poder: una cúpula de electricidad y un rayo sobre cada mob de alrededor que lo deja aturdido.' } },
  melee: lkBotwMelee, ab: lkBomb, ult: lkUrbosa, tick: lkTick, air: lkAir,
  perks: [
    { id: 'hoja', name: 'Espada Maestra templada', max: 3, desc: '+25 % de daño de la espada.', apply: () => { P.wDmg += 0.25; } },
    { id: 'lkb_bomba', name: 'Bomba remota mayor', max: 2, desc: 'La explosión de la bomba es un 20 % más grande.', apply: () => { P.lkBombR = (P.lkBombR || 1) + 0.2; } },
    { id: 'lkb_stasis', name: 'Paralización prolongada', max: 2, desc: 'La Paralización dura 1 s más (acumula más golpes).', apply: () => { P.lkStLong = (P.lkStLong || 0) + 1; } },
    { id: 'lkb_urbosa', name: 'Furia ampliada', max: 2, desc: 'La Furia de Urbosa llega un 20 % más lejos.', apply: () => { P.lkUrbR = (P.lkUrbR || 1) + 0.2; } },
    { id: 'lkb_corazon', name: 'Contenedor de corazón', max: 3, desc: '+15 de vida máxima.', apply: () => { P.maxHp += 15; heal(15); } } ],
  evo: { sec: ['Paralización', 8, 'Congelas en el tiempo al mob al que apuntas 3 s: acumula los golpes que le des y al acabar sale disparado en una flecha de energía, arrollando a los demás.', () => lkStasis()],
    ab: ['Bomba remota +', 'La bomba hace un 40 % más de daño y su explosión es un 40 % más grande.', () => {}],
    ult: ['Furia recargada', 'La Furia de Urbosa vuelve a caer 1,2 s después con un 60 % de fuerza.', () => {}] },
  leg: { id: 'leg', name: 'Espada destructora del mal', desc: '+20 % de daño y, con la vida casi llena, cada tajo lanza un haz de luz.', apply: () => { P.wDmg += 0.2; P.lkLeg = true; } },
});
skAdd('explorador', {
  id: 'lktotk', name: 'Link (TotK)', anims: ['cast', 'call', 'cast'],
  desc: 'Tears of the Kingdom: brazo de Rauru, arma fusionada (rama con roca) y escudo con cohete. Ultramano, Cañón zonai y Los Sabios.',
  c: { name: 'Link (TotK)', weapon: 'Arma fusionada', hero: 'lktotk', color: '#4ade80', body: '#1f5f73',
    desc: 'Link con el brazo de Rauru: todo lo pega, todo lo levanta y todo lo convierte en un arma. Golpea con una rama con una roca fusionada.',
    ability: { name: 'Ultramano', desc: 'Agarras al mob al que apuntas con la Ultramano, lo levantas y lo lanzas contra los demás. A los jefes solo les das un golpe.' },
    ult: { name: 'Los Sabios', desc: 'Aparecen los espíritus de Tulin (ráfaga de viento), Riju (rayo), Yunobo (rueda de fuego) y Sidon (escudo y ola de agua).' } },
  melee: lkTotkMelee, ab: lkHand, ult: lkSages, tick: lkTick, air: lkAir,
  perks: [
    { id: 'hoja', name: 'Fusión potente', max: 3, desc: '+25 % de daño del arma fusionada.', apply: () => { P.wDmg += 0.25; } },
    { id: 'lkt_mano', name: 'Ultramano fuerte', max: 2, desc: 'Lo que lanzas con la Ultramano llega más lejos y hace un 30 % más de daño.', apply: () => { P.lkHandK = (P.lkHandK || 1) + 0.3; } },
    { id: 'lkt_canon', name: 'Batería zonai', max: 2, desc: 'El Cañón zonai dispara 2 veces más.', apply: () => { P.lkCanExtra = (P.lkCanExtra || 0) + 2; } },
    { id: 'lkt_corazon', name: 'Contenedor de corazón', max: 3, desc: '+15 de vida máxima.', apply: () => { P.maxHp += 15; heal(15); } } ],
  evo: { sec: ['Cañón zonai', 9, 'Montas un cañón zonai con Autoconstrucción a tu lado: apunta solo y dispara 5 balas que estallan.', () => lkCannon()],
    ab: ['Pegamento zonai', 'La Ultramano agarra hasta 3 mobs pegados entre sí y los lanza juntos.', () => {}],
    ult: ['Voto de los Sabios', 'Los Sabios se quedan más y repiten sus ataques una vez.', () => {}] },
  leg: { id: 'leg', name: 'Mano de Rauru', desc: '+30 % de daño y la Ultramano se recarga un 25 % antes.', apply: () => { P.wDmg += 0.3; P.abCdMult *= 0.75; } },
});
skHookEvo('explorador');
