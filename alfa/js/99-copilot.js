'use strict';
// =============================================================== Copilot (Microsoft): cintas de colores, autocompletar, Clippy y el piloto automático
// Estética de la marca: el logo de dos cintas entrelazadas con degradado (azul, turquesa, rosa y amarillo) y su lado de
// asistente de programación: el texto fantasma gris que se acepta con «Tab». El nombre da el chiste: es el copiloto,
// así que lleva auriculares de piloto y su ulti es un avión que cruza la pantalla bombardeando mientras cura al equipo.
// La C trae de vuelta a Clippy, el clip ayudante de Office. Ulti y Clippy salen de campos sincronizados
// (Q.autopilot, Q.clippy). Prefijo `cp`.
const CP_B = '37,99,235', CP_T = '45,212,191', CP_P = '236,72,153', CP_Y = '250,204,21', CP_W = '241,245,249';
const CP_CLIPPY = ['Parece que estás luchando. ¿Te ayudo?', '¡Te cubro!', '¿Quieres guardar la partida?', 'Sugerencia: no te mueras', '¡Clip, clip!'];
const CP_GHOST = ['atacar(enemigos);', 'curar(equipo);', 'ganar();', 'esquivar();', 'for (mob of mobs) …'];
function cpLogo(g, x, y, R, rot) {   // dos cintas redondeadas que se cruzan, cada una con su degradado
  g.save(); g.translate(x, y); g.rotate(rot || 0); g.lineCap = 'round';
  const a = g.createLinearGradient(-R, -R, R, R); a.addColorStop(0, `rgb(${CP_B})`); a.addColorStop(1, `rgb(${CP_T})`);
  const b = g.createLinearGradient(R, -R, -R, R); b.addColorStop(0, `rgb(${CP_P})`); b.addColorStop(1, `rgb(${CP_Y})`);
  g.lineWidth = R * 0.42; g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.moveTo(-R * 0.62, R * 0.42); g.quadraticCurveTo(0, -R * 0.95, R * 0.62, R * 0.42); g.stroke();
  g.lineWidth = R * 0.32; g.strokeStyle = a; g.stroke();
  g.lineWidth = R * 0.42; g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.moveTo(-R * 0.62, -R * 0.42); g.quadraticCurveTo(0, R * 0.95, R * 0.62, -R * 0.42); g.stroke();
  g.lineWidth = R * 0.32; g.strokeStyle = b; g.stroke(); g.restore();
}

// ---------------------------------------------------------------- ficha: logo sobre moneda oscura con auriculares de piloto
HEROES.copilot = { head: '#111827', suit: '#111827', line: '#2dd4bf', fist: '#e2e8f0',
  weapon(g) { hhand(9, -g.r * 0.7, '#2563eb', '#1e3a8a'); hhand(9, g.r * 0.7, '#ec4899', '#831843'); },
  top(g) {
    const r = g.r; hcirc(0, 0, r * 0.92, '#111827', '#2dd4bf', 1.5); hell(-r * 0.3, -r * 0.34, r * 0.42, r * 0.22, -0.6, 'rgba(255,255,255,.1)');
    cpLogo(ctx, r * 0.05, 0, r * 0.62, Math.PI / 2);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, r * 0.98, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke();   // diadema
    for (const s of [-1, 1]) hell(-r * 0.05, s * r * 0.95, r * 0.26, r * 0.3, 0, '#1f2937', '#000', 1);   // cascos
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-r * 0.05, r * 0.95); ctx.quadraticCurveTo(r * 0.55, r * 0.95, r * 0.7, r * 0.45); ctx.stroke(); hcirc(r * 0.72, r * 0.42, 2.2, '#94a3b8');   // micrófono
  },
  face() { } };

// ---------------------------------------------------------------- básico: cintas de colores
AIB.cpribbon = {
  draw(b, x, y, a) {
    const g = ctx, s = (b.r || 5), ph = game.t * 18 + (b._cp || (b._cp = Math.random() * 6)), ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(CP_T), x - s * 3, y - s * 3, s * 6, s * 6); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.lineCap = 'round';
    for (const [k, col, w] of [[0, `rgb(${CP_B})`, 3.4], [Math.PI, `rgb(${CP_P})`, 3.4]]) {   // dos cintas que ondean detrás
      g.strokeStyle = col; g.lineWidth = w; g.beginPath();
      for (let i = 0; i <= 8; i++) { const d = i * s * 0.9, o = Math.sin(ph - i * 0.7 + k) * s * 0.9 * (i / 8 + 0.2); const px = x - ca * d + nx * o, py = y - sa * d + ny * o; i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.globalAlpha = 0.9; g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(x, y, s * 0.75, 0, TAU); g.fill(); g.strokeStyle = `rgb(${CP_T})`; g.lineWidth = 1.5; g.stroke();
  },
  hit(b, e) {
    const a = Math.atan2(b.vy, b.vx); rkGlow(e.x, e.y, 28, 0.1, CP_T); rkRing(e.x, e.y, 3, e.r + 10, 0.18, 2.5, CP_T, 0);
    rkSparks(e.x, e.y, 1, 220, CP_B, a, 1); rkSparks(e.x, e.y, 1, 220, CP_P, a, 1); rkSparks(e.x, e.y, 1, 220, CP_Y, a, 1);
  },
};

// ---------------------------------------------------------------- habilidad: Autocompletar (línea fantasma que se acepta)
function cpLine(a) {
  const Q = P, L = 420 * (P.cpLong || 1), x0 = P.x + Math.cos(a) * 20, y0 = P.y + Math.sin(a) * 20, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
  rfx({ k: 'cpline', x: x0, y: y0, tx: x1, ty: y1, life: 0.95, s: CP_GHOST[(Math.random() * CP_GHOST.length) | 0] });
  later(0.45, () => withPlayer(Q, () => {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy;
    for (const e of enemies) { if (e.dead) continue; const f = clamp(((e.x - x0) * dx + (e.y - y0) * dy) / L2, 0, 1); if (d2(e.x, e.y, x0 + dx * f, y0 + dy * f) < (36 + e.r) ** 2) { damageEnemy(e, 60 * Q.wDmg); rkSparks(e.x, e.y, 3, 200, CP_T); } }
    for (let i = 0; i <= 6; i++) rkGlow(x0 + dx * i / 6, y0 + dy * i / 6, 40, 0.15, CP_T);
    game.shake = Math.max(game.shake, 4);
  }));
}
function cpAbility() {
  const Q = P; cpLine(P.angle); rfx({ k: 'cptab', x: P.x, y: P.y, o: P, life: 0.8 }); sfx('card');
  later(0.45, () => withPlayer(Q, () => healAround(Q.x, Q.y, 260, 0, '#2dd4bf', 0.08 + (Q.cpHeal || 0))));
}
function cpMulti() { cpLine(P.angle - 0.35); cpLine(P.angle + 0.35); }   // evolución «Sugerencias múltiples»

// ---------------------------------------------------------------- C: Clippy
function cpClippyStart(L) { P.clippy = { t: L, L, id: Math.round(game.t * 1000) % 100000, fire: 0.4, heal: 0.5, say: 0 }; sfx('magic'); }
function cpClippyPos(Q, t) { const a = Q.angle + 2.3, b = Math.sin(t * 3) * 4; return { x: Q.x + Math.cos(a) * 48, y: Q.y + Math.sin(a) * 48 + b }; }
function cpTick(dt) {
  const c = P.clippy;
  if (c && c.t > 0) {
    c.t -= dt; c.fire -= dt; c.heal -= dt; const p = cpClippyPos(P, game.t);
    if (c.heal <= 0) { c.heal = 0.5; healAround(P.x, P.y, 250, 3, null); }
    if (c.fire <= 0) { const e = aiNearest(p.x, p.y, 1, 450)[0]; c.fire = 0.7; if (e) { const a = Math.atan2(e.y - p.y, e.x - p.x); bulletOut(p.x, p.y, a, 620, 20 * P.wDmg, { style: 'cpclip', r: 6, life: 1, hitsLeft: 1, homing: 4, color: '#cbd5e1', knock: 6 }); } }
  }
  const ap = P.autopilot; if (!ap || ap.t > ap.L) return; ap.t += dt;
  for (let i = 0; i < ap.nb; i++) {   // cada bomba explota 0,35 s después de que el avión pase por encima
    const k = 'b' + i; if (ap[k]) continue; const p = cpBomb(ap, i); if (ap.t < p.tt + 0.35) continue; ap[k] = 1;
    explosionAt(p.x, p.y, 90 * P.wDmg, 110, '#2dd4bf', true); game.shake = Math.max(game.shake, 7);
  }
}
AIB.cpclip = {
  draw(b, x, y, a) {   // clip lanzado por Clippy, girando
    const g = ctx; g.save(); g.translate(x, y); g.rotate(game.t * 16); g.strokeStyle = '#0f172a'; g.lineWidth = 4; cpClipPath(g, 9); g.stroke(); g.strokeStyle = '#e2e8f0'; g.lineWidth = 2; g.stroke(); g.restore();
  },
  hit(b, e) { rkSparks(e.x, e.y, 3, 200, CP_W); rkRing(e.x, e.y, 3, e.r + 8, 0.16, 2, CP_W, 0); },
};
function cpClipPath(g, L) {   // un clip de alambre: tres lazos, uno dentro de otro, de pie sobre el eje vertical (L = media altura)
  const p = (x, y) => [x * L * 1.6, y * L * 1.6], a = (x, y, r, u, v, c) => g.arc(x * L * 1.6, y * L * 1.6, r * L * 1.6, u, v, c); g.beginPath(); g.moveTo(...p(-0.12, -0.2)); g.lineTo(...p(-0.12, 0.24)); a(0.04, 0.24, 0.16, Math.PI, 0, true); g.lineTo(...p(0.2, -0.36)); a(-0.02, -0.36, 0.22, 0, Math.PI, true); g.lineTo(...p(-0.24, 0.32)); a(0.04, 0.32, 0.28, Math.PI, 0, true); g.lineTo(...p(0.32, -0.16));
}
function cpClippyHoja() {   // el clip posado en su hoja de libreta amarilla: papel con renglones y esquina levantada, alambre con volumen
  return efEstHoja('cpclippy', 300, (q, H) => {
    const k = H / 40; q.save(); q.rotate(-0.12); q.fillStyle = 'rgba(8,10,24,.35)'; q.fillRect(-19 * k + 2.5 * k, -20 * k + 4 * k, 38 * k, 46 * k);
    const G = q.createLinearGradient(-19 * k, -20 * k, 19 * k, 26 * k); G.addColorStop(0, '#fff6b8'); G.addColorStop(0.6, '#ffe781'); G.addColorStop(1, '#efc54c'); q.fillStyle = G; q.strokeStyle = '#8a5f10'; q.lineWidth = 1.5 * k; q.lineJoin = 'round'; q.beginPath(); q.moveTo(-19 * k, -20 * k); q.lineTo(19 * k, -20 * k); q.lineTo(19 * k, 17 * k); q.lineTo(10 * k, 26 * k); q.lineTo(-19 * k, 26 * k); q.closePath(); q.fill(); q.stroke();
    q.strokeStyle = 'rgba(70,120,190,.5)'; q.lineWidth = 0.9 * k; for (let i = 0; i < 8; i++) { q.beginPath(); q.moveTo(-18 * k, (-14 + i * 5) * k); q.lineTo((i > 6 ? 11 : 18) * k, (-14 + i * 5) * k); q.stroke(); } q.strokeStyle = 'rgba(214,60,60,.6)'; q.beginPath(); q.moveTo(-13 * k, -19 * k); q.lineTo(-13 * k, 25 * k); q.stroke();
    q.fillStyle = '#c99a2c'; q.strokeStyle = '#8a5f10'; q.lineWidth = 1.1 * k; q.beginPath(); q.moveTo(19 * k, 17 * k); q.lineTo(10.5 * k, 17.5 * k); q.lineTo(10 * k, 26 * k); q.closePath(); q.fill(); q.stroke(); q.restore();
    q.lineCap = q.lineJoin = 'round'; q.translate(2 * k, 3 * k); q.strokeStyle = 'rgba(40,22,4,.4)'; q.lineWidth = 5 * k; cpClipPath(q, 22 * k); q.stroke(); q.translate(-2 * k, -3 * k);
    for (const [w, c, d] of [[5.4, '#172033', 0], [3.5, '#6b7c9c', 0], [2.5, '#b9c8e0', -0.3], [0.9, '#ffffff', -0.7]]) { q.save(); q.translate(d * k, d * k); q.strokeStyle = c; q.lineWidth = w * k; cpClipPath(q, 22 * k); q.stroke(); q.restore(); }
  });
}
function cpClippyDraw(Q, cx, cy) {
  const c = Q.clippy; if (!c || c.t <= -0.4) return;
  const g = ctx, t = game.t, p = cpClippyPos(Q, t), x = p.x - cx, y = p.y - cy, in0 = Math.min(1, (c.L - c.t) / 0.3), out = c.t > 0 ? 1 : Math.max(0, (c.t + 0.4) / 0.4), s = rkBack(in0) * out;
  if (s <= 0.01) return;
  const tira = c.fire !== undefined && c.fire > 0 ? Math.max(0, 1 - Math.abs(c.fire - 0.08) * 9) : 0, mira = Q.angle, z = 40 + 1.6 * Math.sin(t * 3); g.save(); g.translate(x, y); g.scale(s, s);
  g.globalAlpha = 0.4; g.drawImage(cdSoft('0,0,0'), -30, -22, 68, 60); g.globalAlpha = 1; g.rotate(0.1 * Math.sin(t * 2.2) - 0.22 * tira); g.scale(1 + 0.06 * Math.sin(t * 6) + 0.1 * tira, 1 - 0.06 * Math.sin(t * 6)); g.drawImage(cpClippyHoja(), -z, -z, z * 2, z * 2);
  for (const e of [-7.4, 6.6]) { const cierra = (t * 0.37 + 0.2) % 1 < 0.04 ? 0.15 : 1; g.fillStyle = '#ffffff'; g.strokeStyle = '#172033'; g.lineWidth = 1.7; g.beginPath(); g.ellipse(e, -11, 6.2, 7.2 * cierra, 0, 0, TAU); g.fill(); g.stroke(); if (cierra === 1) { const u = e + Math.cos(mira) * 2.4, v = -11 + Math.sin(mira) * 2.8; g.fillStyle = '#0d1326'; g.beginPath(); g.arc(u, v, 3, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(u - 1, v - 1.1, 1, 0, TAU); g.fill(); } }   // ojazos que miran adonde apuntas y parpadean
  const sube = 2.5 * Math.max(0, Math.sin(t * 5)); g.strokeStyle = '#172033'; g.lineCap = 'round'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-13, -20.5 - sube); g.quadraticCurveTo(-8, -24 - sube, -3, -20.5); g.moveTo(2.5, -20.5); g.quadraticCurveTo(7.5, -24 - sube, 12.5, -20.5 - sube); g.stroke();   // cejas que suben
  g.restore();
  const k = Math.floor((c.L - c.t) / 2.5) % CP_CLIPPY.length, ph = ((c.L - c.t) % 2.5) / 2.5;   // bocadillo amarillo de Office
  if (c.t > 0 && ph < 0.85) {
    const txt = CP_CLIPPY[k], al = Math.min(1, ph * 8, (0.85 - ph) * 8); g.save(); g.globalAlpha = al; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const w = Math.min(190, g.measureText(txt).width + 14), bx = x - w * 0.5, by = y + 52; g.fillStyle = '#fef9c3'; aiRR(g, bx, by - 11, w, 22, 6); g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.moveTo(x - 5, by - 10.5); g.lineTo(x, by - 20); g.lineTo(x + 6, by - 10.5); g.fill(); g.stroke(); g.fillStyle = '#1c1917'; g.fillText(txt, bx + 7, by + 0.5, w - 12); g.restore();
  }
}

// ---------------------------------------------------------------- ulti: Piloto automático
function cpPlane(ap, t, k) {   // posición del avión k en el instante t (cruza de -800 a +800 en 1,6 s)
  const u = clamp(t / 1.6, 0, 1), d = -800 + u * 1600, off = k ? 170 : 0, ca = Math.cos(ap.a), sa = Math.sin(ap.a);
  return { x: ap.x + ca * d - sa * off, y: ap.y + sa * d + ca * off, u };
}
function cpBomb(ap, i) {   // la bomba i: dónde cae y cuándo pasa el avión por encima
  const k = i % (ap.two ? 2 : 1), j = ap.two ? Math.floor(i / 2) : i, d = -260 + j * 110, ca = Math.cos(ap.a), sa = Math.sin(ap.a), off = k ? 170 : 0;
  return { x: ap.x + ca * d - sa * off, y: ap.y + sa * d + ca * off, tt: (d + 800) / 1600 * 1.6 };
}
function cpUlt() {
  const two = P.cpLeg ? 1 : 0;
  P.autopilot = { t: 0, L: 2.4, x: P.x, y: P.y, a: P.angle, two, nb: two ? 14 : 7, id: Math.round(game.t * 1000) % 100000 };
  for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 600 * 600) { asP(Q, () => heal(Q.maxHp * 0.25)); Q.bDmg = Math.max(Q.bDmg || 0, 6); }
  if (P.cpAgent) cpClippyStart(6 + (P.cpClipLong || 0));
}
function cpPlaneDraw(g, x, y, a, sc, shadow) {   // avión visto desde arriba: alas en flecha, motores y la franja de colores
  if (shadow ? efVehSombra(g, 0, x, y, 82 * sc, a, 0.34) : efVehiculo(g, 0, x, y, 82 * sc, a)) return;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc);
  const body = shadow ? 'rgba(0,0,0,.35)' : '#e5e7eb', wing = shadow ? 'rgba(0,0,0,.35)' : '#cbd5e1', line = shadow ? 'transparent' : '#475569';
  g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = line;
  g.fillStyle = wing; g.beginPath(); g.moveTo(10, 0); g.lineTo(-18, -70); g.lineTo(-32, -70); g.lineTo(-14, 0); g.lineTo(-32, 70); g.lineTo(-18, 70); g.closePath(); g.fill(); g.stroke();   // alas
  g.beginPath(); g.moveTo(-50, 0); g.lineTo(-64, -24); g.lineTo(-72, -24); g.lineTo(-62, 0); g.lineTo(-72, 24); g.lineTo(-64, 24); g.closePath(); g.fill(); g.stroke();   // cola
  g.fillStyle = body; g.beginPath(); g.ellipse(-12, 0, 62, 9, 0, 0, TAU); g.fill(); g.stroke();   // fuselaje
  if (!shadow) {
    for (const s of [-1, 1]) { g.fillStyle = '#64748b'; aiRR(g, -10, s * 30 - 5, 18, 10, 4); g.fill(); g.fillStyle = 'rgba(253,224,71,.9)'; g.fillRect(-12, s * 30 - 3, 3, 6); }   // motores
    const gr = g.createLinearGradient(-60, 0, 40, 0); gr.addColorStop(0, `rgb(${CP_B})`); gr.addColorStop(0.35, `rgb(${CP_T})`); gr.addColorStop(0.7, `rgb(${CP_P})`); gr.addColorStop(1, `rgb(${CP_Y})`);
    g.fillStyle = gr; g.fillRect(-60, -2.5, 100, 5);   // franja de colores
    g.fillStyle = '#0f172a'; g.beginPath(); g.ellipse(42, 0, 8, 5, 0, -1.3, 1.3); g.fill();   // cabina
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-12, -3, 50, 2.5, 0, 0, TAU); g.fill();   // brillo
    cpLogo(g, -55, 0, 9, 0);
  }
  g.restore();
}
function cpAir(Q, cx, cy) {
  cpClippyDraw(Q, cx, cy);
  const ap = Q.autopilot, st = Q._cp || (Q._cp = {}); if (!ap || ap.t > ap.L) return;
  const g = ctx;
  if (st.id !== ap.id) { st.id = ap.id; st.b = {}; rfx({ k: 'cpcall', x: Q.x, y: Q.y, o: Q, life: 1.8 }); healFxRing(Q); }
  for (let i = 0; i < ap.nb; i++) {   // bombas cayendo y su estallido (en todos los clientes)
    const p = cpBomb(ap, i), dt = ap.t - p.tt; if (dt < 0) continue;
    if (dt < 0.35) { const q = dt / 0.35, s = 1.6 - q * 0.8; g.save(); g.translate(p.x - cx, p.y - cy - (1 - q) * 60); g.rotate(ap.a); g.scale(s, s); if (!efVehiculo(g, 2, 0, 0, 24, 0)) { g.fillStyle = '#334155'; aiRR(g, -8, -4, 16, 8, 4); g.fill(); g.fillStyle = `rgb(${CP_T})`; g.fillRect(-9, -5, 3, 10); } g.restore();
      g.globalAlpha = 0.4 * q; g.fillStyle = '#000'; g.beginPath(); g.ellipse(p.x - cx, p.y - cy, 10 * q, 6 * q, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
    else if (!st.b[i]) { st.b[i] = 1; rkGlow(p.x, p.y, 130, 0.3, CP_Y); rkRing(p.x, p.y, 10, 120, 0.4, 5, CP_T, 0); rkSparks(p.x, p.y, 8, 320, i % 2 ? CP_P : CP_B); { const q = srnd(i + ap.id % 50, 9901), v = srnd(i + ap.id % 50, 9902), X = p.x + (v - 0.5) * 34, Y = p.y + (q - 0.5) * 34; kjCracks(X, Y, 14, 48 + 46 * q, 4 + Math.round(3 * v), 2.5); kjDust(X, Y, 40 + 22 * q, 0.9, 0, 0); kfx({ k: 'crater', x: X, y: Y, r: 26 + 22 * q, life: 2.4 + 1.2 * v }); } }
  }
  for (let k = 0; k <= ap.two; k++) {
    if (ap.t > 1.7) continue; const p = cpPlane(ap, ap.t, k), lift = 120;
    cpPlaneDraw(g, p.x - cx + 50, p.y - cy + 80, ap.a, 1.25, true);   // sombra en el suelo, desplazada por la altura
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';   // estelas de los motores
    for (const s of [-1, 1]) { const ex = p.x - cx - Math.sin(ap.a) * s * 38 * 1.7, ey = p.y - cy - lift + Math.cos(ap.a) * s * 38 * 1.7, bx = ex - Math.cos(ap.a) * 380, by = ey - Math.sin(ap.a) * 380;
      const gr = g.createLinearGradient(ex, ey, bx, by); gr.addColorStop(0, 'rgba(241,245,249,.7)'); gr.addColorStop(1, 'rgba(241,245,249,0)'); g.strokeStyle = gr; g.lineWidth = 7; g.beginPath(); g.moveTo(ex, ey); g.lineTo(bx, by); g.stroke(); }
    g.restore();
    cpPlaneDraw(g, p.x - cx, p.y - cy - lift, ap.a, 1.7, false);
  }
}
function healFxRing(Q) { rkRing(Q.x, Q.y, 10, 300, 0.6, 6, CP_T, 0); rkGlow(Q.x, Q.y, 160, 0.3, CP_T); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; rfx({ k: 'cpplus', x: Q.x + Math.cos(a) * rand(40, 200), y: Q.y + Math.sin(a) * rand(40, 200), life: 1 }); } }

// ---------------------------------------------------------------- efectos sueltos (RFX)
aiReg('cp', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'cpline') {   // la sugerencia: primero texto fantasma gris, al aceptarla se llena de color
      const tx = o.tx - o.x + x, ty = o.ty - o.y + y, a = Math.atan2(ty - y, tx - x), on = f >= 0.47, q = on ? (f - 0.47) / 0.53 : 0;
      g.save(); g.lineCap = 'round';
      if (!on) {
        const p = Math.min(1, f / 0.3); g.globalAlpha = 0.6; g.strokeStyle = '#94a3b8'; g.lineWidth = 3; efHilo(g, x, y, x + (tx - x) * p, y + (ty - y) * p, 4);
        g.translate(x, y); g.rotate(a); if (Math.abs(a) > Math.PI / 2) { g.scale(-1, -1); g.translate(-Math.hypot(tx - x, ty - y), 0); }
        g.font = 'italic 600 11px Consolas, monospace'; g.textAlign = 'left'; g.fillStyle = 'rgba(148,163,184,.85)'; g.fillText(o.s.slice(0, Math.ceil(p * o.s.length)), 40, -10);
      } else {
        g.globalCompositeOperation = 'lighter'; const al = 1 - q;
        g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${CP_T})`; g.lineWidth = 26 * (1 - q * 0.5); g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
        g.globalAlpha = 0.8 * al; g.strokeStyle = `rgb(${CP_B})`; g.lineWidth = 10 * (1 - q * 0.5); g.stroke();
        g.globalAlpha = al; g.strokeStyle = `rgb(${CP_W})`; g.lineWidth = 3; g.stroke();
        for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; g.globalAlpha = 0.8 * al; g.drawImage(rkGlowSpr(i % 2 ? CP_P : CP_Y), x + (tx - x) * u - 9, y + (ty - y) * u - 9, 18, 18); }
      }
      g.restore();
    } else if (k === 'cptab') {   // tecla «Tab» que se pulsa sobre Copilot
      const Q = o.o, px = (Q ? Q.x - o.x : 0) + x, py = (Q ? Q.y - o.y : 0) + y - 44, sc = rkBack(Math.min(1, f * 5)), press = f > 0.5 && f < 0.62 ? 2 : 0, al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1;
      g.save(); g.translate(px, py + press); g.scale(sc, sc); g.globalAlpha = al; g.fillStyle = '#0f172a'; aiRR(g, -20, -9 + 3 - press, 40, 18, 4); g.fill();
      g.fillStyle = f > 0.5 ? `rgb(${CP_T})` : '#e2e8f0'; aiRR(g, -20, -11, 40, 18, 4); g.fill(); g.strokeStyle = '#334155'; g.lineWidth = 1; g.stroke();
      g.font = '800 10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0f172a'; g.fillText('Tab ⇥', 0, -1.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'cpcall') {   // aviso de cabina sobre Copilot
      const Q = o.o, px = (Q ? Q.x - o.x : 0) + x, py = (Q ? Q.y - o.y : 0) + y + 58, sc = rkBack(Math.min(1, f * 6)), al = f > 0.8 ? 1 - (f - 0.8) / 0.2 : 1, txt = '✈ Les habla su copiloto: ¡agárrense!';
      g.save(); g.translate(px, py); g.scale(sc, sc); g.globalAlpha = al; g.font = '700 11px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width + 18;
      g.fillStyle = '#0f172a'; aiRR(g, -w / 2, -11, w, 22, 11); g.fill(); g.strokeStyle = `rgb(${CP_T})`; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#f1f5f9'; g.fillText(txt, 0, 0.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'cpplus') { g.globalAlpha = Math.min(1, (1 - f) * 2); g.font = '900 16px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#134e4a'; g.strokeText('+', x, y - f * 30); g.fillStyle = '#5eead4'; g.fillText('+', x, y - f * 30); }
  },
});

AIX.copilot = {
  ab: cpAbility, sec() { cpClippyStart(10 + (P.cpClipLong || 0) * (P.cpLeg ? 2 : 1) + (P.cpLeg ? 10 : 0)); }, abEvo: cpMulti, ultEvo() { P.cpAgent = true; }, ult: cpUlt, tick: cpTick, air: cpAir,
  bar() { const c = P.clippy; return c && c.t > 0 ? [c.t / c.L, '#facc15', `Clippy te ayuda ${c.t.toFixed(1)} s`] : [1, '#2dd4bf', 'Siguiente sugerencia: pulsa Tab']; },
};
