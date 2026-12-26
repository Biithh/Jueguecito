'use strict';
// =============================================================== Grok (xAI): equis sin filtro, publicaciones virales y el superordenador Colossus
// Estética de la marca: negro y blanco puros, el logo del anillo roto cruzado por una barra, la «X» de la red social y
// un humor descarado. Básico: equis blancas que giran y atraviesan. Habilidad: una publicación que salta de mob en mob
// y cada salto suma «me gusta». C: respuesta sarcástica que deja a los de delante aturdidos con bocadillos. Ulti:
// caen del cielo las torres de servidores de Colossus, enchufadas a Grok con cables; cada una abre el techo, saca un cañón, marca a un enemigo y le dispara.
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
  rfx({ k: 'gkcone', x: P.x, y: P.y, a: P.angle, life: 0.45 }); rkGlow(P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, 90, 0.2, GK_W);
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
    damageEnemy(e, 18 * P.wDmg); const h = Math.atan2(e.y - p.y, e.x - p.x); rfx({ k: 'gkbeam', i: k, x: p.x + Math.cos(h) * 46, y: p.y + Math.sin(h) * 46, tx: e.x, ty: e.y, life: 0.24 }); rkSparks(e.x, e.y, 2, 160, GK_B);
  }
}
// Cada torre es un armario de servidores que se abre por el techo y saca un cañón: el ordenador calcula a quién dar y el cañón lo sigue.
const GK_GIRO = new Map();
function gkMira(Q, c, k, p) {   // hacia dónde mira el cañón (lo calcula cada pantalla): persigue al más cercano con inercia de motor y, si no hay nadie, rastrea
  const id = players.indexOf(Q) * 10 + k, t = game.t; let m = GK_GIRO.get(id); if (!m || m.c !== c.id || t < m.t) GK_GIRO.set(id, m = { c: c.id, a: k * TAU / c.n + 0.785, t, e: null });
  const e = aiNearest(p.x, p.y, 1, 440)[0], q = e ? Math.atan2(e.y - p.y, e.x - p.x) : k * TAU / c.n + 0.785 + Math.sin(t * 1.3 + k) * 0.7;
  m.a += angDiff(q, m.a) * (1 - Math.exp(-13 * Math.min(0.1, t - m.t))); m.t = t; m.e = e || null; return m;
}
const gkSprs = {};
function gkSpr(n, w, h, fn) { let c = gkSprs[n]; if (!c) { c = gkSprs[n] = document.createElement('canvas'); c.width = w * 3; c.height = h * 3; const g = c.getContext('2d'); g.scale(3, 3); g.translate(w / 2, h / 2); g.lineJoin = g.lineCap = 'round'; fn(g); } return c; }
function gkArmario() {   // armario visto desde arriba: chapa, bandejas de servidores a los lados y pozo redondo del cañón en medio
  return gkSpr('armario', 84, 72, g => {
    const O = '#0b1220'; g.lineWidth = 2; g.strokeStyle = O;
    g.fillStyle = '#94a3b8'; for (const [x, y] of [[-32, -26], [32, -26], [-32, 26], [32, 26]]) { g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#475569'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); g.fillStyle = '#94a3b8'; }   // patas ancladas al suelo
    g.fillStyle = '#1e293b'; aiRR(g, -34, -28, 68, 56, 6); g.fill(); g.stroke();
    g.fillStyle = '#334155'; aiRR(g, -34, -28, 68, 9, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-29, -26.5, 58, 1.8);
    g.fillStyle = '#0f172a'; g.fillRect(-34, 21, 68, 5);
    for (const l of [-1, 1]) for (let r = 0; r < 4; r++) { g.fillStyle = r & 1 ? '#0b1220' : '#111c30'; g.fillRect(l < 0 ? -31 : 19, -16 + r * 9, 12, 7.5); }   // bandejas
    g.fillStyle = '#e2e8f0'; for (let i = 0; i < 6; i++) { g.save(); g.beginPath(); g.rect(-17, 23, 34, 3); g.clip(); g.translate(-15 + i * 6, 24.5); g.rotate(.7); g.fillRect(-1.3, -4, 2.6, 8); g.restore(); }   // franja de aviso
    g.fillStyle = '#020617'; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.fill(); g.strokeStyle = '#64748b'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = O; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.stroke();
    g.fillStyle = '#94a3b8'; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .39; g.beginPath(); g.arc(Math.cos(a) * 19, Math.sin(a) * 19, 1.3, 0, TAU); g.fill(); }
  });
}
function gkCanon() {   // base giratoria del cañón, mirando a la derecha
  return gkSpr('canon', 60, 50, g => {
    const O = '#0b1220'; g.strokeStyle = O; g.lineWidth = 2;
    g.fillStyle = '#475569'; aiRR(g, -21, -11, 13, 22, 4); g.fill(); g.stroke(); g.fillStyle = '#1e293b'; for (let i = -1; i < 2; i++) g.fillRect(-19, i * 6 - 1.2, 9, 2.4);   // radiador de atrás
    g.fillStyle = '#e2e8f0'; g.beginPath(); g.moveTo(-12, -13); g.lineTo(4, -13); g.lineTo(14, -7); g.lineTo(14, 7); g.lineTo(4, 13); g.lineTo(-12, 13); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#94a3b8'; g.beginPath(); g.moveTo(-12, 13); g.lineTo(4, 13); g.lineTo(14, 7); g.lineTo(14, 2); g.lineTo(3, 7); g.lineTo(-12, 7); g.closePath(); g.fill();
    g.fillStyle = '#020617'; g.beginPath(); g.arc(-2, 0, 7.5, 0, TAU); g.fill(); g.strokeStyle = '#f8fafc'; g.lineWidth = 1.7; g.beginPath(); g.arc(-2, 0, 4, -2.2, .75); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(-6.6, 4.6); g.lineTo(3, -5); g.stroke();   // el logo
  });
}
function gkTubo() {   // dos raíles con bobinas: el tubo que retrocede
  return gkSpr('tubo', 56, 28, g => {
    const O = '#0b1220'; g.strokeStyle = O; g.lineWidth = 2;
    for (const l of [-1, 1]) { g.fillStyle = l < 0 ? '#cbd5e1' : '#64748b'; aiRR(g, -24, l * 6 - 2.8, 48, 5.6, 2); g.fill(); g.stroke(); }
    g.fillStyle = '#334155'; for (const x of [-14, -3, 8]) { aiRR(g, x, -10, 6, 20, 2); g.fill(); g.stroke(); }
  });
}
function gkRackDraw(g, x, y, t, k, al, sc, abre = 0, m = null, tiro = 0, carga = 0) {   // abre: 0 cerrado → 1 cañón fuera · tiro: 1 recién disparado → 0 · carga: 0 → 1 antes del disparo
  g.save(); g.translate(x, y); g.scale(sc, sc);
  g.globalAlpha = 0.42 * al; g.drawImage(cdSoft('2,6,23'), -46, -34, 104, 88); g.globalAlpha = al; g.drawImage(gkArmario(), -42, -36, 84, 72);
  for (const l of [-1, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) {   // pilotos: trabajan más deprisa mientras apunta
    const h = Math.sin((i * 7 + r * 13 + k * 31 + l) * 12.9898 + Math.floor(t * (6 + 8 * carga) + i * 0.7 + r) * 3.1) * 43758.5, v = h - Math.floor(h);
    g.fillStyle = v > 0.7 ? '#f8fafc' : v > 0.35 ? '#60a5fa' : v > 0.18 ? '#4ade80' : '#1e3a8a'; g.fillRect((l < 0 ? -29.5 : 20.5) + i * 3.6, -13.6 + r * 9, 2.4, 2.4);
  }
  if (abre < 1) {   // las dos tapas del techo se abren hacia los lados
    g.save(); g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.clip(); for (const l of [-1, 1]) { g.fillStyle = l < 0 ? '#475569' : '#334155'; g.fillRect(l < 0 ? -18 - abre * 18 : abre * 18, -18, 18, 36); g.fillStyle = '#e2e8f0'; g.fillRect(l < 0 ? -2 - abre * 18 : abre * 18, -18, 2, 36); } g.restore();
  }
  const u = clamp((abre - 0.35) / 0.65, 0, 1);
  if (u > 0) {
    const z = 0.55 + 0.45 * rkBack(u), a = m ? m.a : k * TAU / 4 + 0.785, re = tiro * tiro * 11; g.save(); g.scale(z, z);
    g.globalAlpha = 0.35 * al * u; g.save(); g.translate(4, 6); g.rotate(a); g.fillStyle = '#020617'; aiRR(g, -20, -11, 58 - re, 22, 6); g.fill(); g.restore();   // sombra del cañón sobre el armario
    g.rotate(a); g.globalAlpha = al * u; g.drawImage(gkTubo(), -6 - re, -14, 56, 28);
    const q = Math.max(carga, tiro); g.fillStyle = q > 0.05 ? `rgba(${q > .75 ? GK_W : GK_B},${.35 + .65 * q})` : '#1e3a8a'; g.fillRect(-2 - re, -2.2, 46 * (tiro > 0 ? 1 : 0.2 + 0.8 * carga), 4.4);   // la carga avanza por los raíles
    g.drawImage(gkCanon(), -30 - re * 0.25, -25, 60, 50); g.restore();
  }
  g.restore();
}
function gkBlanco(g, e, cx, cy, t, al) {   // marca del enemigo que ha elegido el ordenador: cuatro esquinas
  const r = e.r + 9 + Math.sin(t * 9) * 1.5, x = e.x - cx, y = e.y - cy, L = r * 0.45; g.save(); g.globalAlpha = 0.85 * al; g.lineCap = 'round';
  for (const [w, c] of [[4.5, '#0b1220'], [2.2, '#93c5fd']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); for (const i of [-1, 1]) for (const j of [-1, 1]) { g.moveTo(x + i * r, y + j * (r - L)); g.lineTo(x + i * r, y + j * r); g.lineTo(x + i * (r - L), y + j * r); } g.stroke(); } g.restore();
}
function gkGround(Q, cx, cy) {
  const c = Q.colossus; if (!c || c.t <= -0.6) return;
  const g = ctx, t = game.t, al = c.t > 0 ? Math.min(1, c.age / 0.4) : Math.max(0, (c.t + 0.6) / 0.6), X = c.x - cx, Y = c.y - cy, R = c.n > 4 ? 200 : 180;
  // suelo del centro de datos: placa con rejilla tenue
  g.globalAlpha = 0.22 * al; g.fillStyle = '#020617'; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill();
  g.globalAlpha = 0.18 * al; g.strokeStyle = `rgb(${GK_B})`; g.lineWidth = 1;
  g.save(); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.clip(); g.beginPath(); for (let i = -R; i <= R; i += 24) { g.moveTo(X + i, Y - R); g.lineTo(X + i, Y + R); g.moveTo(X - R, Y + i); g.lineTo(X + R, Y + i); } g.stroke(); g.restore();
  { // el logo de Grok gigante en el suelo, girando despacio y latiendo
    const lr = R * 0.62, pul = 0.5 + 0.5 * Math.sin(t * 3); g.save(); g.translate(X, Y); g.rotate(t * 0.25); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    g.globalAlpha = (0.16 + 0.08 * pul) * al; g.strokeStyle = `rgb(${GK_W})`; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, lr * 0.55, -2.2, 0.75); g.stroke();
    g.lineWidth = 11; g.beginPath(); g.moveTo(-lr * 0.75, lr * 0.75); g.lineTo(lr * 0.82, -lr * 0.82); g.stroke(); g.restore();
  }
  g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${GK_B})`; g.setLineDash([10, 8]); g.lineDashOffset = -t * 30; aro(g, X, Y, R); g.setLineDash([]);
  for (let k = 0; k < c.n; k++) {
    const p = gkRack(c, k), x = p.x - cx, y = p.y - cy, qx = Q.x - cx, qy = Q.y - cy, land = c.age > 0.45;
    if (land) {   // cable grueso de la torre a Grok, con paquetes de datos que corren
      const mx = (x + qx) / 2 + (y - qy) * 0.18, my = (y + qy) / 2 - (x - qx) * 0.18;
      g.globalAlpha = al; g.strokeStyle = '#020617'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, qx, qy); g.stroke();
      g.strokeStyle = '#334155'; g.lineWidth = 2; g.stroke();
      g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 2; j++) { const u = (t * 1.4 + j * 0.5 + k * 0.23) % 1, ix = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * mx + u * u * qx, iy = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * my + u * u * qy; g.globalAlpha = 0.9 * al; g.drawImage(rkGlowSpr(GK_B), ix - 7, iy - 7, 14, 14); }
      g.globalCompositeOperation = 'source-over';
      const m = gkMira(Q, c, k, p), per = 0.45 * (Q.gkGpu || 1) * (c.fast ? 0.5 : 1); let tiro = 0; for (const o of RFX) if (o.k === 'gkbeam' && o.i === k && Math.abs(o.x - p.x) < 60 && Math.abs(o.y - p.y) < 60 && !(tiro > 1 - o.t / o.life)) { tiro = 1 - o.t / o.life; if (m.u !== o) { m.u = o; m.d = t; } }
      gkRackDraw(g, x, y, t, k, al, 1.15, clamp((c.age - 0.45) / 0.35, 0, 1) * (c.t > 0 ? 1 : clamp((c.t + 0.6) / 0.35, 0, 1)), m, tiro, m.e && c.t > 0 ? clamp((t - (m.d || t - per)) / per, 0, 1) : 0);
      if (m.e && c.t > 0 && c.age > 0.7) gkBlanco(g, m.e, cx, cy, t, al);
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
    for (let k = 0; k < c.n; k++) { const p = gkRack(c, k); rkRing(p.x, p.y, 8, 70, 0.4, 4, GK_W, 0); kjDust(p.x, p.y, 40, 0.8, 0, 0); kjCracks(p.x, p.y, 16, 60, 6, 2.5); rkSparks(p.x, p.y, 6, 260, GK_B); rkGlow(p.x, p.y, 60, 0.2, GK_B); }
  }
  if (!st.end && c.t <= 0) { st.end = 1; for (let k = 0; k < c.n; k++) { const p = gkRack(c, k); rkSparks(p.x, p.y, 8, 200, GK_W); rkSmoke(p.x, p.y, 22, 1.2, 30); } }
  if (c.age < 0.45) {   // las torres caen del cielo
    const q = c.age / 0.45, sc = 3 - q * 1.7, lift = (1 - q) * (1 - q) * 160;
    for (let k = 0; k < c.n; k++) { const p = gkRack(c, k); gkRackDraw(ctx, p.x - cx, p.y - cy - lift, game.t, k, Math.min(1, q * 2), sc); }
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
      const al = Math.min(1, (1 - f) * 3), yy = y - rkOut(f) * 26, s = f < 0.15 ? rkBack(f / 0.15) : 1;
      g.save(); g.translate(x, yy); g.scale(s, s); g.globalAlpha = al; g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText('♥', -10, 0); g.fillStyle = '#f472b6'; g.fillText('♥', -10, 0);
      g.font = '800 10px Segoe UI, sans-serif'; g.strokeText(GK_LIKES[Math.min(o.n, GK_LIKES.length - 1)], 10, 0.5); g.fillStyle = '#f8fafc'; g.fillText(GK_LIKES[Math.min(o.n, GK_LIKES.length - 1)], 10, 0.5); g.restore();
    } else if (k === 'gkend') {   // «¡VIRAL!» al acabar los saltos
      const s = f < 0.2 ? rkBack(f / 0.2) * 1.1 : 1.1, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1; g.save(); g.translate(x, y - 30 - f * 14); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 16px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#000'; const txt = o.n >= 4 ? '¡VIRAL!' : 'Publicado'; g.strokeText(txt, 0, 0); g.fillStyle = '#f8fafc'; g.fillText(txt, 0, 0); g.restore();
    } else if (k === 'gkcone') {   // la respuesta sale como un abanico de líneas de texto blancas
      g.save(); g.translate(x, y); g.rotate(o.a); const R = 300 * rkOut(Math.min(1, f * 1.6)), al = 1 - f;
      g.globalAlpha = 0.16 * al; g.fillStyle = `rgb(${GK_W})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -0.7, 0.7); g.closePath(); g.fill();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${GK_W})`; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = -0.6 + i * 0.2, L0 = R * 0.35, L1 = R * (0.6 + ((i * 37) % 10) / 30); g.globalAlpha = 0.7 * al; g.lineWidth = 2.5; g.beginPath(); g.moveTo(Math.cos(a) * L0, Math.sin(a) * L0); g.lineTo(Math.cos(a) * L1, Math.sin(a) * L1); g.stroke(); }
      g.globalAlpha = al; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, -0.7, 0.7); g.stroke(); g.restore();
    } else if (k === 'gkquip') {   // bocadillo sarcástico encima del mob aturdido
      const e = o.o, bx = (e && !e.dead ? e.x - o.x : 0) + x, by = (e && !e.dead ? e.y - o.y : 0) + y - (e ? e.r : 14) - 37, s = f < 0.12 ? rkBack(f / 0.12) : 1, al = f > 0.78 ? 1 - (f - 0.78) / 0.22 : 1;
      g.save(); g.translate(bx, by); g.scale(s, s); g.globalAlpha = al; g.font = '800 10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(o.s).width + 14;
      g.fillStyle = '#000'; aiRR(g, -w / 2, -9, w, 18, 9); g.fill(); g.strokeStyle = '#f8fafc'; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.moveTo(-4, 8.5); g.lineTo(0, 15); g.lineTo(4, 8.5); g.fill(); g.stroke();   // por encima de la cifra de daño
      g.fillStyle = '#f8fafc'; g.fillText(o.s, 0, 0.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'gkbeam') {   // disparo del cañón: sale de la boca, se afina y se deshace desde atrás
      const tx = o.tx - o.x + x, ty = o.ty - o.y + y, L = Math.hypot(tx - x, ty - y), al = 1 - f, a = Math.atan2(ty - y, tx - x), z = L * Math.max(0, f - 0.35) / 0.65, w = 7 * al + 1;
      g.save(); g.translate(x, y); g.rotate(a);
      for (const [q, c] of [[1.75, '#1d4ed8'], [1.1, `rgb(${GK_B})`], [0.45, '#f8fafc']]) { g.globalAlpha = Math.min(1, al * 1.6); g.fillStyle = c; g.beginPath(); g.moveTo(z, 0); g.quadraticCurveTo(z + (L - z) * 0.25, -w * q, L, -w * q * 0.55); g.quadraticCurveTo(L + 8, 0, L, w * q * 0.55); g.quadraticCurveTo(z + (L - z) * 0.25, w * q, z, 0); g.fill(); }
      if (f < 0.5) { const b = 1 - f * 2; for (const [q, c] of [[1, `rgb(${GK_B})`], [0.55, '#f8fafc']]) { g.globalAlpha = b; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 5; i++) { const v = (i - 2) * 0.55, l = (i === 2 ? 30 : i & 1 ? 21 : 13) * q * (0.6 + b * 0.5); g.lineTo(Math.cos(v - 0.2) * 5, Math.sin(v - 0.2) * 7 * q); g.lineTo(Math.cos(v) * l, Math.sin(v) * l); } g.lineTo(2, 7 * q); g.closePath(); g.fill(); } }   // fogonazo en la boca
      g.restore();
    } else if (k === 'gkboot') {   // arranque del superordenador: texto de consola sobre la zona
      const al = f < 0.1 ? f / 0.1 : f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, n = Math.min(3, Math.floor(f * 8));
      g.save(); g.globalAlpha = al; g.font = '700 11px Consolas, monospace'; g.textAlign = 'center'; const L = ['> colossus --boot', '> 200.000 GPU en línea', '> cañones: armados'];
      for (let i = 0; i < n; i++) { g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(L[i], x, y - 120 + i * 14); g.fillStyle = i === n - 1 ? '#f8fafc' : '#93c5fd'; g.fillText(L[i], x, y - 120 + i * 14); }
      g.restore();
    }
  },
});

AIX.grok = {
  ab: gkAbility, sec: gkSarcasm, abEvo: gkThread, ultEvo() { P.gkFast = true; }, ult: gkUlt, tick: gkTick, ground: gkGround, air: gkAir,
  bar() { const c = P.colossus; return c && c.t > 0 ? [c.t / c.L, '#60a5fa', `Colossus ${c.t.toFixed(1)} s · ${c.n} torres`] : [1, '#e5e7eb', 'Respuestas sin filtro']; },
};
