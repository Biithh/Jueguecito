'use strict';
// =============================================================== Meta AI: anillos, «me gusta», gafas inteligentes y el Metaverso
// Estética de la marca: el anillo con degradado azul → morado → rosa del logo y el mundo de Meta: las reacciones de las
// redes (corazones y «me gusta»), las gafas con cámara y las gafas de realidad virtual. Básico: anillitos que giran.
// Habilidad: lluvia de reacciones que persiguen a los mobs y curan al equipo. C: foto con flash de las gafas. Ulti: el
// suelo se convierte en el metaverso (rejilla de neón) y los mobs de dentro llevan gafas de RV y van lentos.
// La ulti sale de un campo sincronizado (Q.meta). Prefijo `mt`.
const MT_B = '0,129,251', MT_V = '139,92,246', MT_P = '236,72,153', MT_W = '245,243,255';
function mtGrad(g, x, y, R) { const gr = g.createLinearGradient(x - R, y, x + R, y); gr.addColorStop(0, `rgb(${MT_B})`); gr.addColorStop(0.5, `rgb(${MT_V})`); gr.addColorStop(1, `rgb(${MT_P})`); return gr; }
function mtHeart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); g.closePath(); }

// ---------------------------------------------------------------- ficha: moneda oscura con el anillo del logo y gafas de RV delante
HEROES.metaai = { head: '#0f0a1e', suit: '#0f0a1e', line: '#8b5cf6', fist: '#0081fb',
  weapon(g) { hhand(9, -g.r * 0.7, '#0081fb', '#1e3a8a'); hhand(9, g.r * 0.7, '#ec4899', '#831843'); },
  top(g) {
    const r = g.r; hcirc(0, 0, r * 0.92, '#0f0a1e', '#8b5cf6', 1.5); hell(-r * 0.3, -r * 0.34, r * 0.42, r * 0.22, -0.6, 'rgba(255,255,255,.1)');
    ctx.save(); ctx.rotate(g.t * 0.8); ctx.lineWidth = r * 0.24; ctx.strokeStyle = mtGrad(ctx, 0, 0, r * 0.5); efCirc(ctx, -r * 0.05, 0, r * 0.42); ctx.restore();   // anillo
    ctx.fillStyle = '#111827'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(r * 0.5, -r * 0.62, r * 0.42, r * 1.24, 4); else ctx.rect(r * 0.5, -r * 0.62, r * 0.42, r * 1.24); ctx.fill(); ctx.stroke();   // gafas de RV
    ctx.fillStyle = 'rgba(96,165,250,.85)'; ctx.fillRect(r * 0.84, -r * 0.5, 2, r * 1.0);
  },
  face() { } };

// ---------------------------------------------------------------- básico: anillitos que giran
AIB.maring = {
  draw(b, x, y, a) {
    const g = ctx, s = (b.r || 5) * 1.2, rot = game.t * 10 + (b._mt || (b._mt = Math.random() * 6));
    g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(MT_V), -s * 5, -s * 1.4, s * 5.6, s * 2.8); g.restore();
    g.save(); g.translate(x, y); g.rotate(rot); g.lineWidth = s * 0.55;
    g.strokeStyle = `rgb(${MT_B})`; g.beginPath(); g.arc(0, 0, s, 0, Math.PI * 0.7); g.stroke(); g.strokeStyle = `rgb(${MT_V})`; g.beginPath(); g.arc(0, 0, s, Math.PI * 0.7, Math.PI * 1.35); g.stroke(); g.strokeStyle = `rgb(${MT_P})`; g.beginPath(); g.arc(0, 0, s, Math.PI * 1.35, TAU); g.stroke();
    g.restore();
  },
  hit(b, e) { rkGlow(e.x, e.y, 28, 0.1, MT_V); rkRing(e.x, e.y, 3, e.r + 12, 0.2, 3, MT_V, 0); rkSparks(e.x, e.y, 2, 200, MT_B, Math.atan2(b.vy, b.vx), 1); rkSparks(e.x, e.y, 2, 200, MT_P, Math.atan2(b.vy, b.vx), 1); },
};

// ---------------------------------------------------------------- habilidad: lluvia de «me gusta»
function mtAbility() {
  const n = 10 + (P.mtMore || 0); for (let k = 0; k < n; k++) { const a = P.angle + k * TAU / n; bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, 420, 25 * P.wDmg, { style: 'mtheart', r: 7, life: 1.4, hitsLeft: 1, homing: 4, color: k % 2 ? '#ec4899' : '#0081fb', knock: 6, kind: k % 2 }); }
  healAround(P.x, P.y, 300, 0, '#ec4899', 0.12 + (P.mtHeal || 0)); if (P.mtShare) for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 300 * 300) Q.shield = Math.max(Q.shield || 0, 1);
  rfx({ k: 'mtburst', x: P.x, y: P.y, life: 0.6 }); for (let i = 0; i < 6; i++) rfx({ k: 'mtrise', x: P.x + rand(-30, 30), y: P.y + rand(-10, 10), life: rand(0.8, 1.2), kind: i % 2, drift: rand(-25, 25) }); sfx('magic');
}
AIB.mtheart = {
  draw(b, x, y, a) {
    const g = ctx, s = 7 + Math.sin(game.t * 14 + (b._mt || (b._mt = Math.random() * 6))) * 0.8, col = b.kind ? MT_P : MT_B;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(col), x - 20, y - 20, 40, 40); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (b.kind) { mtHeart(g, x, y, s); g.fillStyle = '#f43f5e'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x - s * 0.45, y - s * 0.35, s * 0.25, 0, TAU); g.fill(); }
    else { g.fillStyle = '#0866ff'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); mtHeart(g, x, y + 0.5, s * 0.5); g.fillStyle = '#fff'; g.fill(); }
  },
  hit(b, e) { rfx({ k: 'mtpop', x: e.x, y: e.y, life: 0.4, kind: b.kind }); rkSparks(e.x, e.y, 3, 200, b.kind ? MT_P : MT_B); },
};

// ---------------------------------------------------------------- C: Gafas inteligentes (foto con flash)
function mtPhoto() {
  const hit = coneHit(320, 1.2, 20 * P.wDmg, 20, false); for (const e of hit) stun(e, 1.5);
  rfx({ k: 'mtflash', x: P.x, y: P.y, a: P.angle, life: 1.7 }); game.flash = Math.max(game.flash || 0, 0.12); game.shake = Math.max(game.shake, 3); sfx('zap');
}

// ---------------------------------------------------------------- ulti: Metaverso
function mtUlt() { const L = 8 + (P.mtLeg ? 4 : 0); P.meta = { t: L, L, R: Math.round(360 * (P.mtLeg ? 1.3 : 1)), tick: 0, id: Math.round(game.t * 1000) % 100000, mixed: P.mtMixed ? 1 : 0 }; game.shake = Math.max(game.shake, 6); }
function mtTick(dt) {
  const m = P.meta; if (!m || m.t <= -0.6) return; m.t -= dt; if (m.t <= 0) return;
  m.tick -= dt; if (m.tick > 0) return; m.tick = 0.5;
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (m.R + e.r) ** 2) { damageEnemy(e, 12 * P.wDmg); e.slow = Math.max(e.slow || 0, 0.6); }
  for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < m.R * m.R) { Q.bDmg = Math.max(Q.bDmg || 0, 0.6); if (m.mixed) asP(Q, () => heal(2)); }
}
function mtGround(Q, cx, cy) {   // el suelo del metaverso: rejilla de neón que late, recortada en círculo
  const m = Q.meta; if (!m || m.t <= -0.6) return;
  const g = ctx, t = game.t, age = m.L - m.t, inn = rkOut(Math.min(1, age / 0.6)), out = m.t > 0 ? 1 : Math.max(0, (m.t + 0.6) / 0.6), R = m.R * inn * (0.6 + 0.4 * out), x = Q.x - cx, y = Q.y - cy, al = out;
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip();
  g.globalAlpha = 0.55 * al; g.fillStyle = '#0b0620'; g.fillRect(x - R, y - R, R * 2, R * 2);
  const S = 40, ox = ((Q.x % S) + S) % S, oy = ((Q.y % S) + S) % S;   // la rejilla está pegada al mundo
  g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.5;
  g.globalAlpha = 0.3 * al; g.strokeStyle = `rgb(${MT_V})`; g.beginPath(); for (let i = -R - S; i <= R + S; i += S) { const gx = x + i - ox; g.moveTo(gx, y - R); g.lineTo(gx, y + R); } g.stroke();
  g.strokeStyle = `rgb(${MT_B})`; g.beginPath(); for (let i = -R - S; i <= R + S; i += S) { const gy = y + i - oy; g.moveTo(x - R, gy); g.lineTo(x + R, gy); } g.stroke();
  const pr = (t * 0.6) % 1; g.globalAlpha = 0.5 * al * (1 - pr); g.strokeStyle = `rgb(${MT_P})`; g.lineWidth = 3; efCirc(g, x, y, R * pr);   // pulso del tick
  for (let i = 0; i < 14; i++) {   // cubitos de píxel que flotan
    const h = Math.sin(i * 77.7 + m.id) * 43758.5, v = h - Math.floor(h), a = v * TAU + t * 0.2, d = (0.25 + ((i * 0.37) % 0.7)) * R, s = 3 + (i % 3) * 2, bob = Math.sin(t * 2 + i) * 6;
    g.globalAlpha = 0.6 * al; g.fillStyle = `rgb(${[MT_B, MT_V, MT_P][i % 3]})`; g.fillRect(x + Math.cos(a) * d - s / 2, y + Math.sin(a) * d - s / 2 + bob, s, s);
  }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9 * al; g.lineWidth = 6; g.strokeStyle = mtGrad(g, x, y, R); efCirc(g, x, y, R);   // borde con el degradado del logo
  g.globalAlpha = 0.3 * al; g.lineWidth = 18; g.stroke(); g.restore();
}
function mtAir(Q, cx, cy) {
  const m = Q.meta, st = Q._mt || (Q._mt = {}); if (!m || m.t <= -0.6) return;
  const g = ctx, t = game.t;
  if (st.id !== m.id) { st.id = m.id; st.end = 0; rkRing(Q.x, Q.y, 10, m.R, 0.6, 10, MT_V, 0); rkRing(Q.x, Q.y, 10, m.R * 0.7, 0.45, 5, MT_P, 0); rkGlow(Q.x, Q.y, 220, 0.4, MT_V); rfx({ k: 'mtwelcome', x: Q.x, y: Q.y, o: Q, life: 2 }); }
  if (!st.end && m.t <= 0) { st.end = 1; rkRing(Q.x, Q.y, m.R, 20, 0.5, 6, MT_V, 0); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; rfx({ k: 'mtpix', x: Q.x + Math.cos(a) * m.R * 0.8, y: Q.y + Math.sin(a) * m.R * 0.8, vx: -Math.cos(a) * 200, vy: -Math.sin(a) * 200, drag: 0.2, life: 0.6, c: i % 3 }); } }
  if (m.t <= 0) return;
  const act = players.filter(o => !o.dead && o.c && o.c.id === 'metaai' && o.meta && o.meta.t > 0); if (Q !== act[0]) return;   // con dos Meta AI, las gafas se dibujan una sola vez
  const blink = 0.6 + 0.3 * Math.sin(t * 6); g.lineWidth = 1.4;
  for (const e of enemies) {   // gafas de RV sobre cada mob que esté dentro de algún metaverso
    if (e.dead || !act.some(o => d2(e.x, e.y, o.x, o.y) < o.meta.R * o.meta.R)) continue; const x = e.x - cx, y = e.y - cy, r = e.r;
    g.fillStyle = '#111827'; g.fillRect(x - r * 0.85, y - r * 0.55, r * 1.7, r * 0.62);
    g.fillStyle = `rgba(${MT_B},${blink})`; g.fillRect(x - r * 0.7, y - r * 0.42, r * 1.4, r * 0.14);
    g.strokeStyle = '#334155'; g.beginPath(); g.arc(x, y - r * 0.2, r * 0.95, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  }
}

function mtInstantanea(g, x, y) {   // lo que había delante en el momento del flash, copiado de la propia pantalla
  const m = g.getTransform(), k = Math.hypot(m.a, m.b), c = document.createElement('canvas'), w = 180, h = 132; c.width = w; c.height = h; const q = c.getContext('2d'); q.fillStyle = '#1a2033'; q.fillRect(0, 0, w, h);
  try { q.drawImage(g.canvas, m.a * x + m.c * y + m.e - w / 2 * k, m.b * x + m.d * y + m.f - h / 2 * k, w * k, h * k, 0, 0, w, h); } catch (err) { return null; } return c;
}
function mtRevelado(g, o, x, y) {   // la copia en papel: sale de golpe, se revela, se balancea y se va flotando
  if (!o._foto || o.t < 0.16) return; const t = o.t - 0.16, u = clamp(t / 0.24, 0, 1), s = 0.86 * (1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2), al = clamp((o.life - o.t) * 3.5, 0, 1), w = 118, h = 87, Y = y - 58 - 22 * (1 - (1 - Math.min(1, t / 1.4)) ** 2);
  g.save(); g.globalCompositeOperation = 'source-over'; g.translate(x, Y); g.rotate(-0.13 + 0.05 * Math.sin(t * 3.2)); g.scale(s, s); g.globalAlpha = 0.5 * al; g.drawImage(cdSoft('4,6,16'), -w * 0.78 + 8, -h * 0.85 + 16, w * 1.56, h * 1.8); g.globalAlpha = al;
  const p = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2 + 20); p.addColorStop(0, '#ffffff'); p.addColorStop(0.6, '#f1f1ee'); p.addColorStop(1, '#d9dade'); g.fillStyle = p; aiRR(g, -w / 2 - 7, -h / 2 - 7, w + 14, h + 32, 3); g.fill(); g.drawImage(o._foto, -w / 2, -h / 2, w, h);
  const v = clamp(t / 0.7, 0, 1); g.globalAlpha = al * (1 - v) ** 1.4; g.fillStyle = '#fdf6e6'; g.fillRect(-w / 2, -h / 2, w, h); g.globalAlpha = al * 0.5; g.strokeStyle = '#20263a'; g.lineWidth = 1; g.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
  g.globalAlpha = al * 0.28; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(-w / 2 + 46, -h / 2); g.lineTo(-w / 2 + 8, h / 2); g.lineTo(-w / 2, h / 2); g.fill();   // brillo del papel
  g.globalAlpha = al; g.translate(0, h / 2 + 13); mtHeart(g, -w / 2 + 10, 0, 6 * (1 + 0.25 * Math.max(0, Math.sin(t * 9)))); g.fillStyle = '#f43f5e'; g.fill(); g.fillStyle = '#c3c7d2'; g.fillRect(-w / 2 + 24, -3, 50, 2.6); g.fillRect(-w / 2 + 24, 2.4, 30, 2.6); g.restore();
}

// ---------------------------------------------------------------- efectos sueltos (RFX)
aiReg('mt', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'mtburst') { const R = 30 + rkOut(f) * 120; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8 * (1 - f); const lo = OPT.fx === 'bajo'; if (!efOnda(g, x, y, R, f, '#4f8bff', 1 - f, lo)) { g.lineWidth = 8 * (1 - f) + 2; g.strokeStyle = mtGrad(g, x, y, R); efCirc(g, x, y, R); } else if (!lo) { efOnda(g, x, y, R * 0.82, f, '#b06bff', (1 - f) * 0.8, lo); efOnda(g, x, y, R * 0.64, f, '#ff6fb5', (1 - f) * 0.7, lo); } }
    else if (k === 'mtrise') { const yy = y - rkOut(f) * 60, xx = x + o.drift * o.t, s = 8 * (f < 0.2 ? rkBack(f / 0.2) : 1); g.globalAlpha = Math.min(1, (1 - f) * 2.5); if (o.kind) { mtHeart(g, xx, yy, s); g.fillStyle = '#f43f5e'; g.fill(); } else { g.fillStyle = '#0866ff'; g.beginPath(); g.arc(xx, yy, s, 0, TAU); g.fill(); mtHeart(g, xx, yy + 0.5, s * 0.5); g.fillStyle = '#fff'; g.fill(); } }
    else if (k === 'mtpop') { const s = 9 * (1 + rkOut(f) * 0.8); g.globalAlpha = 1 - f; if (o.kind) { mtHeart(g, x, y - f * 20, s); g.strokeStyle = '#fb7185'; g.lineWidth = 2.5; g.stroke(); } else { g.strokeStyle = '#3b82f6'; g.lineWidth = 2.5; efCirc(g, x, y - f * 20, s); } }
    else if (k === 'mtflash') {   // foto: abanico de flash blanco y el visor de la cámara con «REC»
      if (o._foto === undefined) o._foto = mtInstantanea(g, x + Math.cos(o.a) * 190, y + Math.sin(o.a) * 190); mtRevelado(g, o, x + Math.cos(o.a) * 190, y + Math.sin(o.a) * 190); f = o.t / 0.55; if (f >= 1) return; g.save(); g.translate(x, y); g.rotate(o.a); const al = 1 - f, R = 320;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = (f < 0.12 ? 0.9 : 0.9 * Math.pow(1 - (f - 0.12) / 0.88, 2)); { const q = g.globalAlpha, L = R * rkOut(Math.min(1, f * 4)); for (let k2 = 0; k2 < 2; k2++) efFoco(g, 10, 0, L, 0, 175, '226,236,255', q); efFoco(g, 10, 0, L * 0.9, 0, 90, '196,181,253', q); g.globalAlpha = q; g.drawImage(cdSoft('255,255,255'), -44, -70, 140, 140); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, al * 1.8); const cx = R * 0.6, w = 80, h = 60; g.lineCap = 'round';
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(cx + sx * w, sy * h + -sy * 18); g.lineTo(cx + sx * w, sy * h); g.lineTo(cx + sx * w - sx * 18, sy * h); g.strokeStyle = 'rgba(16,24,48,.85)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3.2; g.stroke(); }
      g.rotate(-o.a); const tx = Math.cos(o.a) * cx, ty = Math.sin(o.a) * cx; g.font = '800 11px Segoe UI, sans-serif'; g.textAlign = 'left'; g.fillStyle = 'rgba(16,24,48,.85)'; g.beginPath(); g.roundRect(tx - 43, ty - 55, 46, 18, 9); g.fill(); g.fillStyle = '#ff4646'; g.beginPath(); g.arc(tx - 34, ty - 46, 4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillText('REC', tx - 27, ty - 42);
      g.restore();
    } else if (k === 'mtwelcome') {   // cartel de bienvenida al metaverso
      const Q = o.o, px = (Q ? Q.x - o.x : 0) + x, py = (Q ? Q.y - o.y : 0) + y - 58, sc = rkBack(Math.min(1, f * 6)), al = f > 0.8 ? 1 - (f - 0.8) / 0.2 : 1, txt = 'Bienvenido al metaverso';
      g.save(); g.translate(px, py); g.scale(sc, sc); g.globalAlpha = al; g.font = '800 12px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width + 24;
      g.fillStyle = '#0b0620'; aiRR(g, -w / 2, -12, w, 24, 12); g.fill(); g.lineWidth = 2; g.strokeStyle = mtGrad(g, 0, 0, w / 2); g.stroke(); g.fillStyle = '#f5f3ff'; g.fillText(txt, 0, 0.5); g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'mtpix') { g.globalAlpha = 1 - f; g.fillStyle = `rgb(${[MT_B, MT_V, MT_P][o.c]})`; g.fillRect(x - 3, y - 3, 6, 6); }
  },
});

AIX.metaai = {
  ab: mtAbility, sec: mtPhoto, abEvo() { P.mtShare = true; }, ultEvo() { P.mtMixed = true; }, ult: mtUlt, tick: mtTick, ground: mtGround, air: mtAir,
  bar() { const m = P.meta; return m && m.t > 0 ? [m.t / m.L, '#8b5cf6', `Metaverso ${m.t.toFixed(1)} s`] : [1, '#0081fb', 'Reacciones listas']; },
};
