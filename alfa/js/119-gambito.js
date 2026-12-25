'use strict';
// =============================================================== Gambito (Marvel, X-Men) — personaje nuevo, id `gambito`
// Remy LeBeau carga de energía cinética todo lo que toca: sus cartas brillan en magenta y estallan al chocar.
//  · Ficha: gabardina marrón con los faldones al viento, capucha magenta con la banda negra, melena castaña que asoma por
//    detrás, ojos negros con el iris rojo y un abanico de cartas cargadas en la mano.
//  · Disparo: 3 cartas cinéticas en abanico; cada una estalla al chocar y salpica a los de alrededor.
//  · Habilidad «Bastón cinético»: gira su bastón extensible a su alrededor, golpea, empuja y aturde.
//  · C «Baraja cargada» (evolución): lanza la baraja entera en círculo.
//  · Ulti «Royal Flush»: cinco cartas gigantes (10, J, Q, K y A de corazones) aparecen en abanico sobre él, se cargan y
//    salen una tras otra hacia los enemigos más fuertes, donde revientan.
// Campos sincronizados: rlSpin (giro del bastón), rlFlush (abanico de la ulti). Prefijo `rl`.
const RL_P = '236,72,153', RL_PL = '251,207,232', RL_V = '192,38,211', RL_W = '255,255,255';
const RL_FLUSH = ['10', 'J', 'Q', 'K', 'A'];

// ---------------------------------------------------------------- dibujo de una carta (con la carga cinética)
function rlCard(g, w, h, rank, charge, red) {
  if (charge > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, charge); g.drawImage(rkGlowSpr(RL_P), -w * 1.6, -h * 1.3, w * 3.2, h * 2.6); g.restore(); }
  if (artGet('fx-naipes') && h > 11) { const i = RL_FLUSH.indexOf(rank); efNaipe(g, i < 0 ? 5 : i, 0, 0, h * 1.12, 0); if (charge > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, charge) * (0.15 + 0.07 * Math.sin(game.t * 22)); g.drawImage(rkGlowSpr(RL_P), -w, -h * 0.8, w * 2, h * 1.6); g.restore(); } return; }   // naipe modelado con la carga por encima
  g.fillStyle = '#fdf4ff'; g.strokeStyle = charge > 0.5 ? `rgb(${RL_P})` : '#4a044e'; g.lineWidth = Math.max(1, w * 0.12);
  aiRR(g, -w / 2, -h / 2, w, h, w * 0.18); g.fill(); g.stroke();
  g.fillStyle = red === false ? '#111827' : '#dc2626';
  if (rank) { g.font = `900 ${Math.round(h * 0.42)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(rank, 0, -h * 0.08); }
  const s = h * 0.12, cy = rank ? h * 0.26 : 0;   // corazón
  g.beginPath(); g.moveTo(0, cy + s); g.bezierCurveTo(-s * 1.6, cy - s * 0.2, -s * 0.7, cy - s * 1.4, 0, cy - s * 0.5); g.bezierCurveTo(s * 0.7, cy - s * 1.4, s * 1.6, cy - s * 0.2, 0, cy + s); g.fill();
}

// ---------------------------------------------------------------- ficha
HEROES.gambito = { head: SKIN.claro, suit: '#6b4423', line: '#2a1a0e', fist: '#1c1917',
  back(g) {
    const r = g.r, fl = Math.sin(g.t * (g.o.moving ? 14 : 3)) * (g.o.moving ? 0.18 : 0.06);
    // faldones de la gabardina al viento
    ctx.save(); ctx.rotate(fl);
    hpoly([[-r * 0.3, -r * 0.95], [-r * 1.75, -r * 0.75], [-r * 1.95, 0], [-r * 1.75, r * 0.75], [-r * 0.3, r * 0.95]], '#7c4f2a', '#2a1a0e', 1.6);
    ctx.strokeStyle = 'rgba(42,26,14,.65)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * 0.5, 0); ctx.lineTo(-r * 1.9, 0); ctx.stroke();   // abertura de atrás
    ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.ellipse(-r * 1.1, -r * 0.45, r * 0.5, r * 0.16, 0.1, 0, TAU); ctx.fill();
    ctx.restore();
    // melena castaña que asoma por detrás de la capucha
    const sw = Math.sin(g.t * (g.o.moving ? 12 : 2.5)) * r * 0.08;
    for (const v of [-0.42, -0.14, 0.14, 0.42]) hpoly([[-r * 0.6, v * r - r * 0.26], [-r * 1.55, v * r * 1.45 + sw], [-r * 0.6, v * r + r * 0.26]], '#a0662f', '#3b2410', 1);
    ctx.strokeStyle = 'rgba(253,230,138,.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (const v of [-0.3, 0.05, 0.3]) { ctx.moveTo(-r * 0.75, v * r); ctx.lineTo(-r * 1.3, v * r * 1.35 + sw); } ctx.stroke();
    // bastón plegado a la espalda (si no lo está usando)
    const Q = g.o.pl; if (!(Q && Q.rlSpin > 0)) { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-r * 1.3, -r * 0.9); ctx.lineTo(-r * 0.1, r * 1.05); ctx.stroke(); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 0.8; ctx.stroke(); }
  },
  weapon(g) {   // abanico de cartas cargadas en la mano derecha; la izquierda, con el guante negro
    const b = g.rc * 3, x = 13 - b, y = g.r * 0.6, ch = 0.55 + 0.35 * Math.sin(g.t * 12);
    for (let k = -1; k <= 1; k++) { ctx.save(); ctx.translate(x + 3, y); ctx.rotate(k * 0.38); ctx.translate(5, 0); ctx.rotate(Math.PI / 2); rlCard(ctx, 6, 9, '', ch * 0.6, k !== 0); ctx.restore(); }
    hhand(x, y, '#1c1917'); hhand(5, -g.r * 0.72, '#1c1917');
  },
  top(g) {   // capucha magenta con la banda negra
    const r = g.r;
    const op = 1.05, ex = Math.cos(op) * r * 0.98, ey = Math.sin(op) * r * 0.98;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.98, op, TAU - op); ctx.quadraticCurveTo(-r * 0.05, 0, ex, ey); ctx.closePath();   // abertura de la cara cóncava
    ctx.fillStyle = '#be185d'; ctx.fill(); ctx.strokeStyle = '#500724'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';   // ribete negro alrededor de la cara
    ctx.beginPath(); ctx.moveTo(ex, -ey); ctx.quadraticCurveTo(-r * 0.05, 0, ex, ey); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.45, r * 0.32, r * 0.11, -0.5, 0, TAU); ctx.fill();
  },
  face(g) {   // ojos negros con el iris rojo (su rasgo más reconocible)
    const r = g.r;
    for (const s of [-1, 1]) { hell(r * 0.5, s * r * 0.3, r * 0.15, r * 0.19, 0, '#0a0a0a'); ctx.fillStyle = '#ef4444'; circle(r * 0.55, s * r * 0.3, r * 0.08); ctx.fill(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45; for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr('239,68,68'), r * 0.55 - 4, s * r * 0.3 - 4, 8, 8); ctx.restore();
  } };

// ---------------------------------------------------------------- cartas cinéticas (disparo y C)
AIB.rlcard = {
  draw(b, x, y) {
    const g = ctx, a = Math.atan2(b.vy, b.vx), low = OPT.fx === 'bajo', H = b.big ? 34 : 25, lat = 0.8 + 0.2 * Math.sin(game.t * 34 + b.x * 0.05); g.save(); g.translate(x, y);
    g.save(); g.rotate(a); g.globalCompositeOperation = 'lighter'; const L = low ? 34 : 58;   // estela cinética que se afila hacia atrás
    for (const [w, c, al, l] of [[H * 0.5, RL_P, 0.4, 1], [H * 0.24, RL_PL, 0.75, 0.74], [H * 0.08, '255,255,255', 0.9, 0.5]]) { g.globalAlpha = al * lat; g.fillStyle = `rgb(${c})`; g.beginPath(); g.moveTo(4, -w); g.quadraticCurveTo(-L * l * 0.4, -w * 0.5, -L * l, 0); g.quadraticCurveTo(-L * l * 0.4, w * 0.5, 4, w); g.closePath(); g.fill(); }
    g.globalAlpha = 0.6 * lat; g.drawImage(rkGlowSpr(RL_P), -H, -H, H * 2, H * 2); g.restore();
    g.rotate(game.t * 15 + b.rot); rlCard(g, H * 0.68, H, '', 0.7 + 0.3 * lat, b.suit !== 1);
    if (!low) { g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; const s = Math.floor(game.t * 24);   // chispazos de la carga: saltan del canto en zigzag
      for (let k = 0; k < 3; k++) { const q = srnd(s + k * 7, 8101) * TAU, u = Math.cos(q), v = Math.sin(q), n = 0.5 - srnd(s + k, 8102); g.beginPath(); g.moveTo(u * H * 0.3, v * H * 0.3); g.lineTo(u * H * 0.52 - v * n * 11, v * H * 0.52 + u * n * 11); g.lineTo(u * H * 0.62 + v * n * 9, v * H * 0.62 - u * n * 9); g.lineTo(u * H * 0.92, v * H * 0.92); g.globalAlpha = 0.8; g.strokeStyle = `rgb(${RL_P})`; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; g.stroke(); } }
    g.restore();
  },
  hit(b, e) {   // la carga cinética estalla: salpica a los de alrededor
    const R = 44 * (P.rlBoom || 1) * (b.big ? 1.5 : 1);
    for (const o of enemies) if (!o.dead && o !== e && d2(o.x, o.y, b.x, b.y) < (R + o.r) ** 2) damageEnemy(o, b.dmg * 0.5);
    rlBurst(b.x, b.y, R, b.big ? 1.2 : 0.8);
  },
};
function rlBurst(x, y, R, s) {   // estallido cinético: destello magenta, anillo, chispas y trocitos de carta
  rkGlow(x, y, R * 1.1, 0.18, RL_P); rkGlow(x, y, R * 0.45, 0.12, RL_W);
  rkRing(x, y, 4, R, 0.22, 3 * s, RL_P, 0);
  rkSparks(x, y, Math.round(6 * s), 260 * s, RL_PL);
  for (let i = 0; i < Math.round(3 * s); i++) { const a = Math.random() * TAU, v = rand(110, 240); rfx({ k: 'rltroz', x, y, z: 6, vz: rand(120, 260), g: 520, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.25, life: rand(0.6, 0.95), rot: a, vr: rand(-9, 9), s: rand(5, 8.5) }); }
}
function rlDeck() {   // C: la baraja entera en círculo
  const n = 12;
  for (let k = 0; k < n; k++) { const a = P.angle + k * TAU / n; bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, 700, 24 * P.wDmg, { life: 0.55, hitsLeft: 1, r: 7, color: '#f9a8d4', knock: 10, style: 'rlcard', rot: a, suit: k % 2 }); }
  rkRing(P.x, P.y, P.r, 90, 0.3, 3, RL_P, 0); rkGlow(P.x, P.y, 70, 0.2, RL_P);
  rfx({ k: 'rlword', x: P.x, y: P.y + 74, w: '¡Barájalas!', life: 0.8, rot: rand(-0.15, 0.15) });
  sfx('card'); P.recoil = 1;
}

// ---------------------------------------------------------------- Bastón cinético (clic derecho)
function rlStaff() {
  const R = 100 * (P.rlStaffR || 1) * (P.rlStaffEvo ? 1.3 : 1), dmg = 45 * P.wDmg * (P.rlStaffEvo ? 1.4 : 1);
  P.rlSpin = 0.32; P._rlA = P.angle;
  for (const e of enemies) {
    if (e.dead || d2(e.x, e.y, P.x, P.y) > (R + e.r) ** 2) continue;
    const d = Math.hypot(e.x - P.x, e.y - P.y) || 1; onHit(e, dmg, (e.x - P.x) / d, (e.y - P.y) / d, 60); stun(e, P.rlStaffEvo ? 1 : 0.5);
    rkSparks(e.x, e.y, 4, 220, RL_PL);
  }
  if (P.rlStaffEvo) { rlBurst(P.x, P.y, R, 1.6); game.shake = Math.max(game.shake, 9); }
  rkRing(P.x, P.y, P.r, R, 0.3, 4, RL_P, 0);
  game.shake = Math.max(game.shake, 5); sfx('swing'); sfx('punch');
}

// ---------------------------------------------------------------- Royal Flush (ulti)
function rlUlt() {
  const n = P.rlDouble ? 10 : 5, Q = P;
  P.rlFlush = 1.6 + n * 0.14;   // tiempo que dura el abanico (se ve en todos los clientes)
  cutin('¡ROYAL FLUSH!', '10 · J · Q · K · A de corazones');
  game.shake = Math.max(game.shake, 6); sfx('magic');
  for (let i = 0; i < n; i++) later(0.75 + i * 0.14, () => withPlayer(Q, () => {
    const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 700 * 700).sort((a, b) => b.hp - a.hp);
    const e = list[i % Math.max(1, list.length)], k = i % 5, slot = rlSlot(P, k);
    const tx = e ? e.x : P.x + Math.cos(P.angle + (k - 2) * 0.4) * 260, ty = e ? e.y : P.y + Math.sin(P.angle + (k - 2) * 0.4) * 260;
    rfx({ k: 'rlfly', x: slot.x, y: slot.y, x1: tx, y1: ty, rank: RL_FLUSH[k], life: 0.26 });
    later(0.26, () => withPlayer(Q, () => {
      const R = 115;
      for (const o of enemies) if (!o.dead && d2(o.x, o.y, tx, ty) < (R + o.r) ** 2) { damageEnemy(o, 160 * P.wDmg); stun(o, 0.6); }
      rlBurst(tx, ty, R, 2); rkRing(tx, ty, 10, R * 1.25, 0.45, 6, RL_V, 0); game.shake = Math.max(game.shake, 10); sfx('boom');
      rfx({ k: 'rlword', x: tx, y: ty - 40, w: RL_FLUSH[k] + '♥', life: 0.7, rot: rand(-0.2, 0.2) });
    }));
  }));
}
function rlSlot(Q, k) {   // sitio de cada carta del abanico, sobre Gambito
  const a = Q.angle + (k - 2) * 0.42, d = 58;
  return { x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, a };
}
function rlTick(dt) {
  if (P.rlSpin > 0) P.rlSpin = Math.max(0, P.rlSpin - dt);
  if (P.rlFlush > 0) P.rlFlush = Math.max(0, P.rlFlush - dt);
}
function rlAir(Q, cx, cy) {
  const g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (Q.rlSpin > 0) {   // el bastón gira una vuelta entera con la estela magenta
    const p = 1 - Q.rlSpin / 0.32, a0 = (Q._rlA !== undefined ? Q._rlA : Q.angle), a = a0 + p * TAU * 1.05, L = 62 * (Q.rlStaffR || 1);
    const v = Math.min(1, p * 9) * (p > 0.75 ? (1 - p) / 0.25 : 1), hx = '#' + RL_P.split(',').map(q => (+q).toString(16).padStart(2, '0')).join(''), c = Math.cos(a), s = Math.sin(a);
    g.save(); g.globalAlpha = 0.55 * v; g.drawImage(cdSoft(RL_P), x - L * 1.4, y - L * 1.4, L * 2.8, L * 2.8); g.restore();
    efTajo(g, x, y, L * 1.12, a, Math.min(3.4, p * TAU + 0.3), 1, 0.12, hx, v); efTajo(g, x, y, L * 0.8, a - 0.1, Math.min(2.6, p * TAU), 1, 0.2, '#ffd6f2', 0.8 * v);
    g.save(); g.globalAlpha = 0.35; g.translate(5, 9); g.lineCap = 'round'; g.strokeStyle = '#000'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - c * 22, y - s * 22); g.lineTo(x + c * L, y + s * L); g.stroke(); g.restore();
    g.save(); g.translate(x, y); g.rotate(a); for (const [w, q] of [[7.5, '#140d1c'], [5, '#7d8ba3'], [2, '#eef4fb']]) { g.strokeStyle = q; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, w < 3 ? -0.9 : 0); g.lineTo(L, w < 3 ? -0.9 : 0); g.stroke(); }   // bastón de acero con empuñadura y casquillos cargados
    for (const X of [-23, L - 9]) { g.fillStyle = '#140d1c'; g.fillRect(X - 1, -5, 12, 10); g.fillStyle = hx; g.fillRect(X, -3.8, 10, 7.6); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(X, -3, 10, 1.8); } g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(RL_P), L - 26, -26, 52, 52); g.drawImage(cdSoft('255,235,250'), L - 12, -12, 24, 24); g.restore();
  }
  if (Q.rlFlush > 0) {   // abanico de cartas gigantes que se cargan y se van yendo
    const total = 1.6 + (Q.rlDouble ? 10 : 5) * 0.14, el = total - Q.rlFlush;
    for (let k = 0; k < 5; k++) {
      const gone = el > 0.75 + k * 0.14, appear = Math.min(1, Math.max(0, (el - k * 0.08) / 0.2)); if (gone || appear <= 0) continue;
      const s = rlSlot(Q, k), ch = Math.min(1, el / 0.7);
      g.save(); g.translate(s.x - cx, s.y - cy - 8 * Math.sin(el * 6 + k)); g.rotate(s.a + Math.PI / 2); g.scale(rkBack(appear), rkBack(appear));
      rlCard(g, 34, 52, RL_FLUSH[k], ch, true);
      g.restore();
    }
  }
}
aiReg('rl', {
  air(o, f, x, y, g) {
    if (o.k === 'rlfly') {   // carta gigante volando hacia su blanco, con estela
      const x1 = o.x1 - (o.x - x), y1 = o.y1 - (o.y - y), p = rkOut(f), px = x + (x1 - x) * p, py = y + (y1 - y) * p, a = Math.atan2(y1 - y, x1 - x);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${RL_P})`; g.lineCap = 'round';
      g.globalAlpha = 0.6; g.lineWidth = 10; g.beginPath(); g.moveTo(x + (x1 - x) * Math.max(0, p - 0.35), y + (y1 - y) * Math.max(0, p - 0.35)); g.lineTo(px, py); g.stroke(); g.restore();
      g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2 + f * 6); rlCard(g, 32, 48, o.rank, 1, true); g.restore();
    } else if (o.k === 'rltroz') {   // pedazo de naipe chamuscado: revolotea y se apaga
      const h = Math.max(0, o.z || 0), k = Math.cos(o.t * 11 + o.rot), s = o.s; g.save(); g.globalAlpha = Math.min(1, (1 - f) * 2.4) * 0.35; g.drawImage(cdSoft('0,0,0'), x - s, y - s * 0.6 + 3, s * 2, s * 1.4); g.globalAlpha = Math.min(1, (1 - f) * 2.4); g.translate(x, y - h); g.rotate(o.rot + (o.vr || 0) * o.t); g.scale(1, 0.25 + 0.75 * Math.abs(k));
      g.fillStyle = f < 0.35 ? '#ff5cc8' : '#7a1650'; g.beginPath(); g.moveTo(-s, -s * 0.62); g.lineTo(s * 0.5, -s * 0.75); g.lineTo(s * 0.95, s * 0.1); g.lineTo(s * 0.2, s * 0.28); g.lineTo(-s * 0.1, s * 0.8); g.lineTo(-s * 0.95, s * 0.5); g.closePath(); g.fill(); g.scale(0.78, 0.72); g.fillStyle = k > 0 ? '#fff3fa' : '#c92a86'; g.fill();
      if (f < 0.5) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.5 - f) * 1.4; g.drawImage(rkGlowSpr(RL_P), -s * 1.8, -s * 1.8, s * 3.6, s * 3.6); } g.restore();
    } else if (o.k === 'rlword') {
      g.save(); const s = rkBack(Math.min(1, f * 6)), al = f > 0.65 ? 1 - (f - 0.65) / 0.35 : 1;
      g.translate(x, y - f * 14); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 17px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 5; g.strokeStyle = '#4a044e'; g.strokeText(o.w, 0, 0); g.fillStyle = '#fbcfe8'; g.fillText(o.w, 0, 0);
      g.restore();
    }
  },
});

AIX.gambito = {
  ab: rlStaff, sec: rlDeck, ult: rlUlt, tick: rlTick, air: rlAir,
  abEvo() { P.rlStaffEvo = true; }, ultEvo() { P.rlDouble = true; },
  bar() { return P.rlFlush > 0 ? [P.rlFlush / (1.6 + (P.rlDouble ? 10 : 5) * 0.14), '#f472b6', '¡Royal Flush!'] : [1, '#f9a8d4', 'Cartas cinéticas']; },
};
