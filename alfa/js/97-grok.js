'use strict';
// =============================================================== Grok (xAI): equis sin filtro, publicaciones virales y el superordenador Colossus
// Estética de la marca: negro y blanco puros, el logo del anillo roto cruzado por una barra, la «X» de la red social y
// un humor descarado. Básico: equis blancas que giran y atraviesan. Habilidad: una publicación que salta de mob en mob
// y cada salto suma «me gusta». C: respuesta sarcástica que deja a los de delante aturdidos con bocadillos. Ulti:
// caen del cielo las torres de servidores de Colossus, enchufadas a Grok con cables, y disparan rayos a los mobs.
// La ulti sale de un campo sincronizado (Q.colossus), así que los invitados ven las torres. Prefijo `gk`.
const GK_W = '248,250,252', GK_B = '96,165,250', GK_G = '148,163,184';
const GK_QUIPS = ['¿En serio?', 'Vale, campeón', 'Ratio', 'Skill issue', 'Fuente: confía', 'Jajaja, no', 'Tremendo', 'Te leo… y no', 'Cuenta de bot'];
const GK_LIKES = ['12', '87', '640', '4,8 K', '36 K', '270 K', '2 M', '15 M', '99 M', '∞'];

// ---------------------------------------------------------------- ficha: moneda negra con el logo (anillo roto y barra)
HEROES.grok = { head: '#0a0a0a', suit: '#0a0a0a', line: '#e5e7eb', fist: '#f8fafc',
  weapon(g) { for (const s of [-1, 1]) hhand(9, s * g.r * 0.7, '#f8fafc', '#475569'); },
  top(g) {
    const r = g.r; hcirc(0, 0, r * 0.92, '#0a0a0a', '#e5e7eb', 1.5);
    hell(-r * 0.3, -r * 0.34, r * 0.42, r * 0.22, -0.6, 'rgba(255,255,255,.13)');   // brillo arriba a la izquierda
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.5, -2.2, 0.75); ctx.stroke();   // anillo roto
    ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(-r * 0.62, r * 0.62); ctx.lineTo(r * 0.7, -r * 0.7); ctx.stroke();   // la barra que lo cruza
    ctx.restore();
  },
  face() { } };

// ---------------------------------------------------------------- básico: equis blancas que giran
AIB.grokx = {
  draw(b, x, y, a) {
    const g = ctx, s = (b.r || 6) * 1.45, rot = game.t * 14 + (b._gk || (b._gk = Math.random() * 6));
    g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(GK_W), -s * 4.4, -s * 1.3, s * 5, s * 2.6);
    g.globalAlpha = 0.4; g.strokeStyle = `rgb(${GK_W})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-s * 4.5, 0); g.lineTo(-s, 0); g.stroke(); g.restore();
    g.save(); g.translate(x, y); g.rotate(rot); g.lineCap = 'round'; g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.moveTo(s, -s); g.lineTo(-s, s);
    g.strokeStyle = '#000'; g.lineWidth = 5.5; g.stroke(); g.strokeStyle = '#f8fafc'; g.lineWidth = 2.8; g.stroke(); g.restore();
  },
  hit(b, e) {
    const a = Math.atan2(b.vy, b.vx); rfx({ k: 'gkx', x: e.x, y: e.y, a: a + 0.785, life: 0.28, r: e.r + 10 }); rkGlow(e.x, e.y, 30, 0.1, GK_W);
    rkSparks(e.x, e.y, 3, 220, GK_W, a, 0.9); rkRing(e.x, e.y, 3, e.r + 10, 0.16, 2, GK_W, 0);
  },
};

// ---------------------------------------------------------------- habilidad: publicación viral que salta de mob en mob
function gkPost(fx, fy, first) {
  const Q = P, hops = 6 + (P.gkHops || 0), dmg = 40 * P.wDmg, seen = new Set();
  const hop = (x, y, e, k) => {
    if (!e || k >= hops) { rfx({ k: 'gkend', x, y, life: 0.8, n: k }); return; }
    seen.add(e); rfx({ k: 'gkpost', x, y, tx: e.x, ty: e.y, life: 0.14, n: k });
    later(0.14, () => {
      if (!e.dead) withPlayer(Q, () => damageEnemy(e, dmg));
      rfx({ k: 'gklike', x: e.x, y: e.y - e.r - 6, life: 0.85, n: k }); rkGlow(e.x, e.y, 34, 0.12, GK_W); rkRing(e.x, e.y, 4, e.r + 14, 0.2, 2, GK_W, 0);
      hop(e.x, e.y, aiNearest(e.x, e.y, 1, 300, seen)[0], k + 1);
    });
  };
  hop(fx, fy, first, 0);
}
function gkAbility() {
  const t = H.aim(420), e = aiNearest(t.x, t.y, 1, 320)[0] || aiNearest(P.x, P.y, 1, 520)[0];
  rfx({ k: 'gkcompose', x: P.x, y: P.y, o: P, life: 0.6 }); rkGlow(P.x, P.y, 60, 0.18, GK_W); sfx('card');
  if (e) gkPost(P.x, P.y, e); else rfx({ k: 'gkend', x: t.x, y: t.y, life: 0.8, n: 0 });
}
function gkThread() {   // evolución «Hilo»: otra publicación sale hacia atrás
  const bx = P.x - Math.cos(P.angle) * 260, by = P.y - Math.sin(P.angle) * 260, e = aiNearest(bx, by, 1, 360)[0];
  if (e) later(0.2, () => gkPost(P.x, P.y, e));
}

// ---------------------------------------------------------------- C: respuesta sarcástica
function gkSarcasm() {
  const hit = coneHit(300, 1.4, 25 * P.wDmg, 40, false); for (const e of hit) stun(e, 1.5);
  hit.slice(0, 5).forEach((e, i) => rfx({ k: 'gkquip', x: e.x, y: e.y, o: e, life: 1.4, s: GK_QUIPS[(Math.random() * GK_QUIPS.length) | 0] }));
  rfx({ k: 'gkcone', x: P.x, y: P.y, a: P.angle, life: 0.8 }); rkGlow(P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, 90, 0.2, GK_W);
  game.shake = Math.max(game.shake, 5); sfx('zap');
}

// ---------------------------------------------------------------- ulti: Colossus
function gkRack(c, k) { const a = k * TAU / c.n + 0.785, d = c.n > 4 ? 160 : 140; return { x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d }; }
function gkUlt() {
  const n = P.gkLeg ? 6 : 4, L = 8 + (P.gkLeg ? 4 : 0);
  P.colossus = { t: L, L, x: P.x, y: P.y, n, fire: 0.5, age: 0, fast: P.gkFast ? 1 : 0, id: Math.round(game.t * 1000) % 100000 };
  game.shake = Math.max(game.shake, 6);
}
function gkTick(dt) {
  const c = P.colossus; if (!c || c.t <= -0.6) return;
  c.t -= dt; c.age += dt; if (c.t <= 0 || c.age < 0.5) return;
  c.fire -= dt; if (c.fire > 0) return;
  c.fire = 0.45 * (P.gkGpu || 1) * (c.fast ? 0.5 : 1);
  for (let k = 0; k < c.n; k++) {
    const p = gkRack(c, k), e = aiNearest(p.x, p.y, 1, 440)[0]; if (!e) continue;
    damageEnemy(e, 18 * P.wDmg); { const h = Math.atan2(e.y - p.y, e.x - p.x); rfx({ k: 'gkbeam', i: k, x: p.x + Math.cos(h) * 32, y: p.y + Math.sin(h) * 32, tx: e.x, ty: e.y, life: 0.24 }); } rkSparks(e.x, e.y, 2, 160, GK_B);
  }
}
const GK_GIRO = new Map();
function gkMira(Q, c, k, p) {   // hacia dónde apunta cada torreta (cada pantalla lo calcula): sigue al enemigo más cercano con un giro de motor, y barre despacio si no hay nadie
  const id = players.indexOf(Q) * 10 + k, t = game.t, m = GK_GIRO.get(id), e = aiNearest(p.x, p.y, 1, 440)[0], q = e ? Math.atan2(e.y - p.y, e.x - p.x) : (m ? m.a : k * TAU / c.n + 0.785) + 0.012; if (!m || m.c !== c.id || t < m.t || t - m.t > 0.6) { const n = { a: k * TAU / c.n + 0.785, t, c: c.id }; GK_GIRO.set(id, n); return n.a; }
  m.a += angDiff(q, m.a) * (1 - Math.exp(-11 * (t - m.t))); m.t = t; return m.a;
}
function gkRackDraw(g, x, y, t, k, al, sc, an = 0, tiro = 0) {   // torre de servidores vista desde arriba: chapa, rejillas y filas de luces
  if (efTorre(g, x, y, t, k, al, sc, an, tiro)) return;
  g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = al;
  g.fillStyle = 'rgba(0,0,0,.45)'; aiRR(g, -20, -12, 46, 32, 4); g.fill();   // sombra abajo a la derecha
  g.fillStyle = '#0f141c'; aiRR(g, -23, -16, 46, 32, 4); g.fill(); g.strokeStyle = '#64748b'; g.lineWidth = 2; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-21, -14, 42, 3);   // brillo del borde de arriba
  g.fillStyle = '#05070b'; g.fillRect(-19, -9, 38, 20);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {   // luces que parpadean
    const h = Math.sin((i * 7 + r * 13 + k * 31) * 12.9898 + Math.floor(t * 9 + i * 0.7) * 3.1) * 43758.5; const v = h - Math.floor(h);
    g.fillStyle = v > 0.72 ? '#f8fafc' : v > 0.38 ? '#60a5fa' : v > 0.2 ? '#1e3a8a' : '#4ade80'; g.fillRect(-17 + i * 4.1, -7 + r * 6.4, 2.6, 2.6);
  }
  g.strokeStyle = 'rgba(148,163,184,.5)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-18 + i * 12, 13); g.lineTo(-12 + i * 12, 13); g.stroke(); }   // rejilla
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.25 + 0.15 * Math.sin(t * 6 + k)); g.drawImage(rkGlowSpr(GK_B), -30, -24, 60, 48); g.restore();
}
function gkGround(Q, cx, cy) {
  const c = Q.colossus; if (!c || c.t <= -0.6) return;
  const g = ctx, t = game.t, al = c.t > 0 ? Math.min(1, c.age / 0.4) : Math.max(0, (c.t + 0.6) / 0.6), X = c.x - cx, Y = c.y - cy, R = c.n > 4 ? 200 : 180;
  // suelo del centro de datos: placa con rejilla tenue
  g.globalAlpha = 0.5 * al; g.drawImage(cdSoft('2,6,23'), X - R * 1.25, Y - R * 1.25, R * 2.5, R * 2.5);
  g.globalAlpha = 0.18 * al; g.strokeStyle = `rgb(${GK_B})`; g.lineWidth = 1;
  g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.beginPath(); for (let i = -R; i <= R; i += 24) { g.moveTo(X + i, Y - R); g.lineTo(X + i, Y + R); g.moveTo(X - R, Y + i); g.lineTo(X + R, Y + i); } g.stroke(); g.restore();
  { // el logo de Grok gigante en el suelo, girando despacio y latiendo
    const lr = R * 0.62, pul = 0.5 + 0.5 * Math.sin(t * 3); g.save(); g.translate(X, Y); g.rotate(t * 0.25); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.globalAlpha = (0.16 + 0.08 * pul) * al; g.strokeStyle = `rgb(${GK_W})`; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, lr * 0.55, -2.2, 0.75); g.stroke();
    g.lineWidth = 11; g.beginPath(); g.moveTo(-lr * 0.75, lr * 0.75); g.lineTo(lr * 0.82, -lr * 0.82); g.stroke(); g.restore();
  }
  g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${GK_B})`; efAlcance(g, X, Y, R);
  for (let k = 0; k < c.n; k++) {
    const p = gkRack(c, k), x = p.x - cx, y = p.y - cy, qx = Q.x - cx, qy = Q.y - cy, land = c.age > 0.45;
    if (land) {   // cable grueso de la torre a Grok, con paquetes de datos que corren
      const mx = (x + qx) / 2 + (y - qy) * 0.18, my = (y + qy) / 2 - (x - qx) * 0.18;
      g.globalAlpha = al; g.strokeStyle = '#020617'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, qx, qy); g.stroke();
      g.strokeStyle = '#334155'; g.lineWidth = 2; g.stroke();
      g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 2; j++) { const u = (t * 1.4 + j * 0.5 + k * 0.23) % 1, ix = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * mx + u * u * qx, iy = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * my + u * u * qy; g.globalAlpha = 0.9 * al; g.drawImage(rkGlowSpr(GK_B), ix - 7, iy - 7, 14, 14); }
      g.globalCompositeOperation = 'source-over';
      let f = 0; for (const o of RFX) if (o.k === 'gkbeam' && o.i === k && Math.abs(o.x - p.x) < 50 && Math.abs(o.y - p.y) < 50) f = Math.max(f, 1 - o.t / o.life); gkRackDraw(g, x, y, t, k, al * Math.min(1, 0.55 + (c.age - 0.45) * 1.5), 1.3, gkMira(Q, c, k, p), f);
    } else {   // sombra que crece mientras cae
      const q = c.age / 0.45; g.globalAlpha = 0.5 * q; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + 4, 26 * q, 18 * q, 0, 0, TAU); g.fill();
    }
  }
  g.globalAlpha = 1;
}
function gkAir(Q, cx, cy) {
  const c = Q.colossus, st = Q._gk || (Q._gk = {});
  if (!c || c.t <= -0.6) return;
  if (st.id !== c.id) { st.id = c.id; st.land = 0; st.end = 0; rkGlow(c.x, c.y, 160, 0.35, GK_B); rfx({ k: 'gkboot', x: c.x, y: c.y, life: 1.6 }); }
  if (!st.land && c.age > 0.45) {   // aterrizaje de las torres: polvo, grietas y temblor
    st.land = 1; game.shake = Math.max(game.shake, 10);
    for (let k = 0; k < c.n; k++) { const p = gkRack(c, k); rkRing(p.x, p.y, 8, 70, 0.4, 4, GK_W, 0); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + k; kjDust(p.x + Math.cos(a) * 50, p.y + Math.sin(a) * 46, 20, 0.7, Math.cos(a) * 70, Math.sin(a) * 70); } kjCracks(p.x, p.y, 16, 60, 6, 2.5); rkSparks(p.x, p.y, 6, 260, GK_B); rkGlow(p.x, p.y, 60, 0.2, GK_B); }
  }
  if (!st.end && c.t <= 0) { st.end = 1; for (let k = 0; k < c.n; k++) { const p = gkRack(c, k); rkSparks(p.x, p.y, 8, 200, GK_W); rkSmoke(p.x, p.y, 22, 1.2, 30); } }
  if (c.age < 0.45) {   // las torres caen del cielo
    const q = c.age / 0.45, sc = 3 - q * 1.7, lift = (1 - q) * (1 - q) * 160;
    for (let k = 0; k < c.n; k++) { const p = gkRack(c, k); gkRackDraw(ctx, p.x - cx, p.y - cy - lift, game.t, k, Math.min(1, q * 2), sc, k * TAU / c.n + 0.785); }
  }
}

// ---------------------------------------------------------------- efectos sueltos (RFX)
aiReg('gk', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'gkx') {   // marca en X que se abre sobre el mob
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${GK_W})`; g.lineCap = 'round'; g.lineWidth = 3.5 * (1 - f) + 0.8;
      const s = o.r * (0.5 + rkOut(f) * 0.6); g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); g.restore();
    } else if (k === 'gkpost' || k === 'gkcompose') {   // la tarjeta de la publicación volando (o apareciendo sobre Grok)
      let px = x, py = y, sc = 1, al = 1;
      if (k === 'gkpost') { const p = f; px = x + (o.tx - o.x) * p; py = y + (o.ty - o.y) * p - Math.sin(p * Math.PI) * 18; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4; g.drawImage(rkGlowSpr(GK_W), px - 26, py - 18, 52, 36); g.globalCompositeOperation = 'source-over'; }
      else { const Q = o.o; px = (Q ? Q.x - o.x : 0) + x; py = (Q ? Q.y - o.y : 0) + y - 46; sc = rkBack(Math.min(1, f * 5)); al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; }
      g.save(); g.translate(px, py); g.scale(sc, sc); g.globalAlpha = al; g.fillStyle = '#000'; aiRR(g, -22, -14, 44, 28, 5); g.fill(); g.strokeStyle = '#475569'; g.lineWidth = 1.2; g.stroke();
      g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(-14, -6, 4.5, 0, TAU); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-16, -8); g.lineTo(-12, -4); g.moveTo(-12, -8); g.lineTo(-16, -4); g.stroke();
      g.fillStyle = '#64748b'; g.fillRect(-7, -9, 22, 2.5); g.fillRect(-7, -4, 16, 2.5); g.fillStyle = '#334155'; g.fillRect(-18, 1, 36, 2);
      g.font = '800 7px Segoe UI, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#f472b6'; g.fillText('♥', -18, 8.5); g.fillStyle = '#e2e8f0'; g.fillText(k === 'gkpost' ? GK_LIKES[Math.min(o.n, GK_LIKES.length - 1)] : '0', -11, 8.5);
      g.fillStyle = '#94a3b8'; g.fillText('⟲', 6, 8.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'gklike') {   // corazón y «me gusta» que suben
      const al = Math.min(1, (1 - f) * 3), yy = y + 58 + rkOut(f) * 8, s = f < 0.15 ? rkBack(f / 0.15) : 1;
      g.save(); g.translate(x, yy); g.scale(s, s); g.globalAlpha = al; g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText('♥', -10, 0); g.fillStyle = '#f472b6'; g.fillText('♥', -10, 0);
      g.font = '800 10px Segoe UI, sans-serif'; g.strokeText(GK_LIKES[Math.min(o.n, GK_LIKES.length - 1)], 10, 0.5); g.fillStyle = '#f8fafc'; g.fillText(GK_LIKES[Math.min(o.n, GK_LIKES.length - 1)], 10, 0.5); g.restore();
    } else if (k === 'gkend') {   // «¡VIRAL!» al acabar los saltos
      const s = f < 0.2 ? rkBack(f / 0.2) * 1.1 : 1.1, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; g.save(); g.translate(x, y - 56 - f * 14); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 16px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#000'; const txt = o.n >= 4 ? '¡VIRAL!' : 'Publicado'; g.strokeText(txt, 0, 0); g.fillStyle = '#f8fafc'; g.fillText(txt, 0, 0); g.restore();
    } else if (k === 'gkcone') {   // la respuesta sale como un abanico de líneas de texto blancas
      for (let i = 0; i < (OPT.fx === 'bajo' ? 2 : 3); i++) { const u = clamp((o.t - i * 0.09) / 0.5, 0, 1); if (u > 0 && u < 1) efArco(g, x, y, 24 + 276 * rkOut(u), u, ['#ffffff', '#9fb4d8', '#e6ecf8'][i], (1 - u) * 0.95, o.a, 0.7); }
      g.save(); g.font = 'italic 900 20px "Trebuchet MS", "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (let i = 0; i < 9; i++) {   // la carcajada: «JA» que salen rodando y crecen con la distancia
        const u = clamp((o.t - i * 0.035) / 0.6, 0, 1); if (u <= 0 || u >= 1) continue; const v = o.a - 0.58 + (i % 5) * 0.29 + (srnd(i, 971) - 0.5) * 0.16, d = 36 + (190 + 80 * srnd(i, 972)) * rkOut(u), z = 0.5 + 0.75 * rkOut(u); g.save(); g.translate(x + Math.cos(v) * d, y + Math.sin(v) * d - Math.abs(Math.sin(u * 9 + i)) * 12); g.rotate((srnd(i, 973) - 0.5) * 0.9 + 0.25 * Math.sin(u * 10 + i)); g.scale(z, z); g.globalAlpha = Math.min(1, (1 - u) * 3);
        g.lineWidth = 6; g.strokeStyle = '#05070c'; g.strokeText('JA', 0, 0); const q = g.createLinearGradient(0, -10, 0, 10); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#a9b8d6'); g.fillStyle = q; g.fillText('JA', 0, 0); g.restore(); } g.restore();
    } else if (k === 'gkquip') {   // bocadillo sarcástico encima del mob aturdido
      const e = o.o, bx = (e && !e.dead ? e.x - o.x : 0) + x, by = (e && !e.dead ? e.y - o.y : 0) + y - (e ? e.r : 14) - 18, s = f < 0.12 ? rkBack(f / 0.12) : 1, al = f > 0.78 ? 1 - (f - 0.78) / 0.22 : 1;
      g.save(); g.translate(bx, by); g.scale(s, s); g.globalAlpha = al; g.font = '800 10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(o.s).width + 14;
      g.fillStyle = '#000'; aiRR(g, -w / 2, -9, w, 18, 9); g.fill(); g.strokeStyle = '#f8fafc'; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.moveTo(-4, 8.5); g.lineTo(0, 14); g.lineTo(4, 8.5); g.fill(); g.stroke();
      g.fillStyle = '#f8fafc'; g.fillText(o.s, 0, 0.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'gkbeam') {   // rayo de la torre al mob
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const tx = o.tx - o.x + x, ty = o.ty - o.y + y, al = 1 - f;
      const L = Math.hypot(tx - x, ty - y), w = 5.5 * al * al + 0.6; g.save(); g.translate(x, y); g.rotate(Math.atan2(ty - y, tx - x)); g.globalAlpha = 0.9 * al; g.drawImage(cdSoft('70,140,255'), -L * 0.12, -20 * al - 5, L * 1.24, 40 * al + 10);   // haz: halo azul, filo blanco que se afina y un par de anillos que lo recorren
      for (const [c, m] of [['#4f9dff', 1], ['#eaf3ff', 0.45]]) { g.fillStyle = c; g.globalAlpha = al; g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(L * 0.1, -w * m, L * 0.5, -w * m); g.quadraticCurveTo(L * 0.92, -w * m, L, 0); g.quadraticCurveTo(L * 0.92, w * m, L * 0.5, w * m); g.quadraticCurveTo(L * 0.1, w * m, -4, 0); g.fill(); }
      g.strokeStyle = '#bcd8ff'; g.lineWidth = 1.6; for (const q of [0.25, 0.6]) { const X = L * Math.min(1, q * 0.4 + f * 1.1); g.globalAlpha = al * 0.8; g.beginPath(); g.ellipse(X, 0, 2.6, 9 * (0.5 + f), 0, 0, TAU); g.stroke(); } g.restore();
      g.globalAlpha = 0.7 * al; g.drawImage(rkGlowSpr(GK_B), tx - 10, ty - 10, 20, 20); g.drawImage(rkGlowSpr(GK_W), x - 12, y - 12, 24, 24); g.restore();
    } else if (k === 'gkboot') {   // arranque del superordenador: texto de consola sobre la zona
      const al = f < 0.1 ? f / 0.1 : f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, n = Math.min(3, Math.floor(f * 8));
      g.save(); g.globalAlpha = al; g.font = '700 16px Consolas, monospace'; g.textAlign = 'center'; const L = ['> colossus --boot', '> 200 000 GPU en línea', '> objetivo: todos'];
      for (let i = 0; i < n; i++) { g.lineWidth = 4.5; g.lineJoin = 'round'; g.strokeStyle = '#050a16'; g.strokeText(L[i], x, y - 142 + i * 20); g.fillStyle = i === n - 1 ? '#f8fafc' : '#93c5fd'; g.fillText(L[i], x, y - 142 + i * 20); }
      g.restore();
    }
  },
});

AIX.grok = {
  ab: gkAbility, sec: gkSarcasm, abEvo: gkThread, ultEvo() { P.gkFast = true; }, ult: gkUlt, tick: gkTick, ground: gkGround, air: gkAir,
  bar() { const c = P.colossus; return c && c.t > 0 ? [c.t / c.L, '#60a5fa', `Colossus ${c.t.toFixed(1)} s · ${c.n} torres`] : [1, '#e5e7eb', 'Respuestas sin filtro']; },
};
