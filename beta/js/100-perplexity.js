'use strict';
// =============================================================== Perplexity: citas [1], búsqueda de fuentes e «Investigación a fondo»
// Estética de la marca: turquesa (#20808d) sobre casi negro, crema, el logo geométrico (un libro abierto hecho de líneas)
// y su seña de identidad: cada respuesta lleva citas numeradas [1] [2] [3] que enlazan a sus fuentes. Básico: burbujas de
// cita numeradas. Habilidad: busca fuentes, tira enlaces a los mobs y los «cita». Ulti: tarjetas de fuentes que giran
// alrededor disparando enlaces y al final cae el informe entero encima de los mobs. La ulti sale de un campo
// sincronizado (Q.deepRes). Prefijo `px`.
const PX_T = '32,128,141', PX_L = '94,214,224', PX_C = '251,250,244', PX_D = '9,23,23';
let pxN = 0;
function pxLogo(g, x, y, R, col, w) {   // el logo: eje vertical, «libro» abierto con diagonales y caja central
  g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
  g.moveTo(0, -R); g.lineTo(0, R);
  g.moveTo(-R * 0.7, -R * 0.7); g.lineTo(0, -R * 0.15); g.lineTo(R * 0.7, -R * 0.7); g.lineTo(R * 0.7, -R * 0.15);
  g.moveTo(-R * 0.7, -R * 0.7); g.lineTo(-R * 0.7, -R * 0.15);
  g.rect(-R * 0.7, -R * 0.15, R * 1.4, R * 0.6); g.moveTo(-R * 0.7, R * 0.45); g.lineTo(-R * 0.7, R * 0.85); g.lineTo(0, R * 0.3); g.lineTo(R * 0.7, R * 0.85); g.lineTo(R * 0.7, R * 0.45);
  g.stroke(); g.restore();
}
function pxTag(g, x, y, n, s, al) {   // la cita [n] como en la app: pastilla turquesa con el número
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = al; g.font = '800 10px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = String(n), w = g.measureText(txt).width + 10; g.fillStyle = 'rgba(0,0,0,.4)'; aiRR(g, -w / 2 + 1, -7, w, 15, 5); g.fill();
  g.fillStyle = `rgb(${PX_T})`; aiRR(g, -w / 2, -8, w, 15, 5); g.fill(); g.strokeStyle = `rgb(${PX_L})`; g.lineWidth = 1; g.stroke(); g.fillStyle = `rgb(${PX_C})`; g.fillText(txt, 0, 0); g.textBaseline = 'alphabetic'; g.restore();
}

// ---------------------------------------------------------------- ficha
HEROES.perplexity = { head: '#091717', suit: '#091717', line: '#20808d', fist: '#fbfaf4',
  weapon(g) { for (const s of [-1, 1]) hhand(9, s * g.r * 0.7, '#fbfaf4', '#20808d'); },
  top(g) {
    const r = g.r; hcirc(0, 0, r * 0.92, '#091717', '#20808d', 1.6); hell(-r * 0.3, -r * 0.34, r * 0.42, r * 0.22, -0.6, 'rgba(255,255,255,.1)');
    ctx.save(); ctx.rotate(Math.PI / 2); pxLogo(ctx, 0, 0, r * 0.58, '#5ed6e0', 1.7); ctx.restore();
  },
  face() { } };

// ---------------------------------------------------------------- básico: burbujas de cita numeradas
AIB.pxcite = {
  draw(b, x, y, a) {
    const g = ctx; if (!b._px) b._px = 1 + (pxN++ % 9); const s = b.big ? 1.6 : 1;
    g.save(); g.translate(x, y); g.rotate(a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(rkGlowSpr(PX_L), -34 * s, -9 * s, 40 * s, 18 * s); g.restore();
    pxTag(g, x, y, b._px, s * 1.15, 1);
  },
  hit(b, e) {
    rkGlow(e.x, e.y, 28, 0.1, PX_L); rkRing(e.x, e.y, 3, e.r + 12, 0.2, 2.5, PX_L, 0); rkSparks(e.x, e.y, 3, 200, PX_L, Math.atan2(b.vy, b.vx), 1);
    rfx({ k: 'pxpop', x: e.x + rand(-8, 8), y: e.y - e.r - 4, life: 0.55, n: b._px || 1 });
  },
};

// ---------------------------------------------------------------- habilidad: Buscar fuentes
function pxAbility() {
  const Q = P, n = 5 + (P.pxMoreNow ? 3 : 0); P.pxMoreNow = false;
  const tg = aiNearest(P.x, P.y, n, 520); rfx({ k: 'pxsearch', x: P.x, y: P.y, o: P, life: 1.1 }); sfx('magic');
  tg.forEach((e, i) => {
    rfx({ k: 'pxlink', x: P.x, y: P.y, o: P, e, tx: e.x, ty: e.y, life: 0.7, d: i * 0.05 }).t = -i * 0.05;
    later(0.3 + i * 0.05, () => { if (e.dead) return; withPlayer(Q, () => damageEnemy(e, 55 * Q.wDmg)); rfx({ k: 'pxpop', x: e.x, y: e.y - e.r - 6, life: 0.9, n: i + 1, big: 1 }); rkGlow(e.x, e.y, 40, 0.15, PX_L); rkRing(e.x, e.y, 4, e.r + 18, 0.25, 3, PX_C, 0); });
  });
}
function pxFollow() {   // C: Pregunta de seguimiento — 3 citas grandes que rebotan
  for (let k = -1; k <= 1; k++) { const a = P.angle + k * 0.3; bulletOut(P.x + Math.cos(a) * 20, P.y + Math.sin(a) * 20, a, 560, 35 * P.wDmg, { style: 'pxcite', big: true, r: 10, bounce: true, hitsLeft: 4, life: 1.6, color: '#5ed6e0', knock: 10 }); }
  rfx({ k: 'pxsearch', x: P.x, y: P.y, o: P, life: 0.9, s: 1 }); sfx('throw');
}

// ---------------------------------------------------------------- ulti: Investigación a fondo
function pxUlt() { P.deepRes = { t: 0, L: 6, n: P.pxLeg ? 9 : 6, id: Math.round(game.t * 1000) % 100000, fire: 0.6, rx: P.x, ry: P.y, done: 0, labs: P.pxLabs ? 1 : 0 }; }
function pxCard(Q, c, k, t) { const a = t * 1.3 + k * TAU / c.n, R = c.n > 6 ? 108 : 92; return { x: Q.x + Math.cos(a) * R, y: Q.y + Math.sin(a) * R * 0.8, a }; }
function pxTick(dt) {
  const c = P.deepRes; if (!c || c.t > c.L + 0.8) return; c.t += dt;
  if (c.t < c.L - 0.5) {
    c.fire -= dt; if (c.fire <= 0) { c.fire = 0.5; for (let k = 0; k < c.n; k++) { const p = pxCard(P, c, k, game.t), l = aiNearest(p.x, p.y, 3, 480), e = l[(Math.random() * l.length) | 0]; if (!e) continue; damageEnemy(e, 20 * P.wDmg); rfx({ k: 'pxbeam', i: k, x: p.x, y: p.y, tx: e.x, ty: e.y, life: 0.42 }); rfx({ k: 'pxpop', x: e.x, y: e.y - e.r - 4, life: 0.5, n: k + 1 }); } }
  } else if (!c.aim) { c.aim = 1; const l = aiNearest(P.x, P.y, 1, 600)[0], p = l || H.aim(200); c.rx = Math.round(p.x); c.ry = Math.round(p.y); }
  if (!c.done && c.t >= c.L) {
    c.done = 1; const R = 200 * (P.pxLeg ? 1.5 : 1), dmg = 250 * P.wDmg * (c.labs ? 1.5 : 1);
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, c.rx, c.ry) < (R + e.r) ** 2) { damageEnemy(e, dmg); stun(e, c.labs ? 2.5 : 1); }
    game.shake = Math.max(game.shake, 14);
  }
}
function pxPage(g, x, y, w, h, rot, al, title) {   // hoja del informe: papel crema con título, líneas y citas
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-w / 2 + 4, -h / 2 + 5, w, h);
  g.fillStyle = `rgb(${PX_C})`; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.strokeRect(-w / 2, -h / 2, w, h);
  g.fillStyle = `rgb(${PX_T})`; g.fillRect(-w / 2, -h / 2, w, h * 0.1);
  if (title) { g.font = `800 ${Math.round(h * 0.09)}px Segoe UI, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = `rgb(${PX_D})`; g.fillText(title, -w / 2 + w * 0.08, -h / 2 + h * 0.2); g.textBaseline = 'alphabetic'; }
  g.fillStyle = '#9ca3af'; for (let i = 0; i < 7; i++) { const yy = -h / 2 + h * (0.32 + i * 0.09), ww = w * (0.84 - ((i * 37) % 5) * 0.08); g.fillRect(-w / 2 + w * 0.08, yy, ww, Math.max(1.5, h * 0.025)); if (i % 2 === 0) { g.fillStyle = `rgb(${PX_T})`; g.fillRect(-w / 2 + w * 0.08 + ww + 3, yy - 1, w * 0.07, Math.max(2.5, h * 0.04)); g.fillStyle = '#9ca3af'; } }
  g.restore();
}
function pxGround(Q, cx, cy) {   // marca de impacto del informe en el suelo mientras cae
  const c = Q.deepRes; if (!c || !c.aim || c.t > c.L) return;
  const g = ctx, q = clamp((c.t - (c.L - 0.5)) / 0.5, 0, 1), R = 200 * (Q.pxLeg ? 1.5 : 1), x = c.rx - cx, y = c.ry - cy;
  g.globalAlpha = 0.25 + 0.35 * q; g.strokeStyle = `rgb(${PX_L})`; g.lineWidth = 3; g.setLineDash([12, 8]); g.lineDashOffset = -game.t * 60; aro(g, x, y, R); g.setLineDash([]);
  g.globalAlpha = 0.18 * q; g.fillStyle = '#000'; g.fillRect(x - R * 0.7 * q, y - R * 0.9 * q, R * 1.4 * q, R * 1.8 * q); g.globalAlpha = 1;   // sombra de la hoja que baja
}
let pxLenteS = null;
function pxLente() {   // la lupa, con el mango hacia la izquierda y el centro del cristal en el centro
  if (pxLenteS) return pxLenteS; const c = pxLenteS = document.createElement('canvas'); c.width = 240; c.height = 120; const g = c.getContext('2d'); g.scale(3, 3); g.translate(56, 20); g.lineCap = 'round';
  g.strokeStyle = '#06262b'; g.lineWidth = 9; g.beginPath(); g.moveTo(-32, 0); g.lineTo(-16, 0); g.stroke(); g.strokeStyle = `rgb(${PX_C})`; g.lineWidth = 5; g.stroke(); g.strokeStyle = `rgb(${PX_T})`; g.lineWidth = 5; g.beginPath(); g.moveTo(-32, 0); g.lineTo(-27, 0); g.stroke();
  g.fillStyle = 'rgba(190,244,248,.45)'; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill(); g.strokeStyle = '#06262b'; g.lineWidth = 6.5; g.stroke(); g.strokeStyle = `rgb(${PX_L})`; g.lineWidth = 3.2; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 8.5, -2.7, -1.7); g.stroke(); return c;
}
function pxLupa(g, Q, st, k, x, y, cx, cy, s, al, t) {   // cada fuente saca su lupa, apunta a un enemigo y junta la luz hasta quemarlo
  const M = st.lu || (st.lu = []), m = M[k] || (M[k] = { a: k, q: k, t }); let o = null;
  for (const q of RFX) if (q.k === 'pxbeam' && q.i === k && q.t >= 0 && Math.hypot(q.x - cx - x, q.y - cy - y) < 90) o = q;
  if (o) m.q = Math.atan2(o.ty - cy - y, o.tx - cx - x); m.a += angDiff(m.q, m.a) * (1 - Math.exp(-26 * Math.max(0, Math.min(0.1, t - m.t)))); m.t = t;
  const lx = x + Math.cos(m.a) * 40 * s, ly = y + Math.sin(m.a) * 40 * s;
  if (o) {   // el haz entra ancho por el cristal y acaba en un punto
    const f = o.t / o.life, z = Math.sin(Math.min(1, f * 1.15) * Math.PI), tx = o.tx - cx, ty = o.ty - cy, h = Math.atan2(ty - ly, tx - lx), nx = -Math.sin(h), ny = Math.cos(h);
    g.save(); for (const [w, c, a] of [[12, `rgb(${PX_L})`, 0.45], [7, '#fef3c7', 0.75], [2.6, '#ffffff', 1]]) { g.globalAlpha = al * a * z; g.fillStyle = c; g.beginPath(); g.moveTo(lx + nx * w, ly + ny * w); g.lineTo(tx + nx * 1.4, ty + ny * 1.4); g.lineTo(tx - nx * 1.4, ty - ny * 1.4); g.lineTo(lx - nx * w, ly - ny * w); g.closePath(); g.fill(); }
    g.globalAlpha = al * z; for (const [r, c] of [[9, '#f97316'], [6, '#fde047'], [3, '#ffffff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * 3 + k, q = r * (i & 1 ? 0.62 : 1.1 + 0.25 * Math.sin(t * 40 + i * 2)); g.lineTo(tx + Math.cos(a) * q, ty + Math.sin(a) * q); } g.closePath(); g.fill(); } g.restore();
  }
  g.save(); g.globalAlpha = al; g.translate(lx, ly); g.rotate(m.a); g.scale(s * 0.9, s * 0.9); g.drawImage(pxLente(), -56, -20, 80, 40); g.restore();
}
function pxAir(Q, cx, cy) {
  const c = Q.deepRes, st = Q._px || (Q._px = {}); if (!c || c.t > c.L + 0.8) return;
  const g = ctx, t = game.t, T = c.t;
  if (st.id !== c.id) { st.id = c.id; st.boom = 0; rkGlow(Q.x, Q.y, 140, 0.35, PX_L); rkRing(Q.x, Q.y, 10, 160, 0.5, 4, PX_L, 0); }
  if (T < c.L - 0.4) {   // tarjetas de fuentes girando alrededor
    const al = Math.min(1, T / 0.4) * Math.min(1, (c.L - 0.4 - T) / 0.3);
    for (let k = 0; k < c.n; k++) {
      const p = pxCard(Q, c, k, t), x = p.x - cx, y = p.y - cy, s = rkBack(clamp((T - k * 0.08) / 0.3, 0, 1));
      g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = al; g.fillStyle = 'rgba(0,0,0,.35)'; aiRR(g, -20, -11, 44, 26, 5); g.fill();
      g.fillStyle = `rgb(${PX_D})`; aiRR(g, -22, -13, 44, 26, 5); g.fill(); g.strokeStyle = `rgb(${PX_T})`; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'][k % 6]; aiRR(g, -18, -9, 8, 8, 2); g.fill();   // favicon
      g.fillStyle = '#94a3b8'; g.fillRect(-7, -8, 24, 2.5); g.fillRect(-18, 1, 36, 2); g.fillRect(-18, 6, 26, 2); g.restore();
      pxTag(g, x + 20, y - 12, k + 1, 0.8 * s, al);
      pxLupa(g, Q, st, k, x, y, cx, cy, s, al, t);
    }
    const nf = Math.floor(T * 11) + 3; g.save(); g.globalAlpha = al; g.font = '700 11px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';   // contador de fuentes
    const txt = `Investigando… ${nf} fuentes`, w = g.measureText(txt).width + 30, x = Q.x - cx, y = Q.y - cy - Q.r - 52 - (c.n > 6 ? 18 : 0);
    g.fillStyle = `rgba(${PX_D},.92)`; aiRR(g, x - w / 2, y - 11, w, 22, 11); g.fill(); g.strokeStyle = `rgb(${PX_T})`; g.lineWidth = 1.4; g.stroke();
    pxLogo(g, x - w / 2 + 12, y, 5, `rgb(${PX_L})`, 1.2); g.fillStyle = `rgb(${PX_C})`; g.fillText(txt, x + 6, y + 0.5); g.textBaseline = 'alphabetic'; g.restore();
  }
  if (c.aim && T < c.L) {   // el informe cae del cielo
    const q = clamp((T - (c.L - 0.5)) / 0.5, 0, 1), R = 200 * (Q.pxLeg ? 1.5 : 1), sc = 3 - 2 * q * q;
    pxPage(g, c.rx - cx, c.ry - cy - (1 - q) * 120, R * 1.2 * sc / 1.6, R * 1.55 * sc / 1.6, (1 - q) * 0.5, 0.35 + 0.65 * q, 'Informe');
  }
  if (!st.boom && c.done) {   // impacto: hojas volando, onda, polvo
    st.boom = 1; const R = 200 * (Q.pxLeg ? 1.5 : 1);
    rkGlow(c.rx, c.ry, R * 1.2, 0.4, PX_C); rkRing(c.rx, c.ry, 20, R * 1.1, 0.5, 8, PX_L, 0); rkRing(c.rx, c.ry, 10, R * 0.8, 0.4, 4, PX_C, 0);
    kjDust(c.rx, c.ry, R * 0.6, 1, 0, 0); kjCracks(c.rx, c.ry, 30, R, 12, 3); kfx({ k: 'crater', x: c.rx, y: c.ry, r: R * 0.4, life: 4 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + rand(-0.2, 0.2), v = rand(200, 420); rfx({ k: 'pxsheet', x: c.rx, y: c.ry, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.08, life: rand(0.8, 1.3), rot: rand(0, TAU), vr: rand(-6, 6) }); }
    rfx({ k: 'pxstamp', x: c.rx, y: c.ry, life: 1.2 });
  }
}

// ---------------------------------------------------------------- efectos sueltos (RFX)
aiReg('px', {
  air(o, f, x, y, g) {
    const k = o.k;
    if (k === 'pxpop') { const s = (o.big ? 1.4 : 1) * (f < 0.2 ? rkBack(f / 0.2) : 1); pxTag(g, x, y - rkOut(f) * 18, o.n, s, Math.min(1, (1 - f) * 3)); }
    else if (k === 'pxlink') {   // enlace de Perplexity al mob: línea que se tiende y brilla
      const Q = o.o, e = o.e, sx = (Q ? Q.x - o.x : 0) + x, sy = (Q ? Q.y - o.y : 0) + y, tx = (e && !e.dead ? e.x : o.tx) - o.x + x, ty = (e && !e.dead ? e.y : o.ty) - o.y + y, p = Math.min(1, f / 0.4), al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const ex = sx + (tx - sx) * p, ey = sy + (ty - sy) * p;
      g.globalAlpha = 0.45 * al; g.strokeStyle = `rgb(${PX_T})`; g.lineWidth = 7; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
      g.globalAlpha = al; g.strokeStyle = `rgb(${PX_L})`; g.lineWidth = 1.8; g.setLineDash([6, 4]); g.lineDashOffset = -game.t * 80; g.stroke(); g.setLineDash([]);
      g.drawImage(rkGlowSpr(PX_L), ex - 10, ey - 10, 20, 20); g.restore();
    } else if (k === 'pxsearch') {   // barra de búsqueda que se escribe sobre Perplexity
      const Q = o.o, px = (Q ? Q.x - o.x : 0) + x, py = (Q ? Q.y - o.y : 0) + y - 48, sc = rkBack(Math.min(1, f * 6)), al = f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1, full = o.s ? '¿Y qué más?' : '¿Dónde están los enemigos?', txt = full.slice(0, Math.ceil(Math.min(1, f * 2.2) * full.length));
      g.save(); g.translate(px, py); g.scale(sc, sc); g.globalAlpha = al; g.font = '600 10px Segoe UI, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      const w = 150; g.fillStyle = `rgb(${PX_C})`; aiRR(g, -w / 2, -11, w, 22, 11); g.fill(); g.strokeStyle = `rgb(${PX_T})`; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#1f2937'; g.fillText(txt, -w / 2 + 10, 0.5); g.fillStyle = `rgb(${PX_T})`; g.beginPath(); g.arc(w / 2 - 11, 0, 7, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2 - 14, 0); g.lineTo(w / 2 - 8, 0); g.moveTo(w / 2 - 10.5, -2.5); g.lineTo(w / 2 - 8, 0); g.lineTo(w / 2 - 10.5, 2.5); g.stroke();
      g.textBaseline = 'alphabetic'; g.restore();
    } else if (k === 'pxbeam') {   // lo dibuja la lupa de su tarjeta (pxLupa)
    } else if (k === 'pxsheet') { g.save(); g.translate(x, y); g.rotate(o.rot + o.vr * o.t); g.globalAlpha = Math.min(1, (1 - f) * 2); g.fillStyle = `rgb(${PX_C})`; g.fillRect(-7, -9, 14, 18); g.fillStyle = '#9ca3af'; g.fillRect(-5, -5, 10, 1.5); g.fillRect(-5, -1, 8, 1.5); g.fillRect(-5, 3, 9, 1.5); g.strokeStyle = '#64748b'; g.lineWidth = 0.8; g.strokeRect(-7, -9, 14, 18); g.restore(); }
    else if (k === 'pxstamp') {   // sello «FUENTES: 47» sobre el impacto
      const s = f < 0.15 ? 1.8 - rkOut(f / 0.15) * 0.8 : 1, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : Math.min(1, f * 8); g.save(); g.translate(x, y - 30); g.rotate(-0.15); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 22px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = `rgb(${PX_D})`; g.strokeText('INFORME LISTO', 0, 0); g.fillStyle = `rgb(${PX_L})`; g.fillText('INFORME LISTO', 0, 0);
      g.font = '700 11px Segoe UI, sans-serif'; g.lineWidth = 4; g.strokeText('69 fuentes citadas', 0, 20); g.fillStyle = `rgb(${PX_C})`; g.fillText('69 fuentes citadas', 0, 20); g.textBaseline = 'alphabetic'; g.restore();
    }
  },
});

AIX.perplexity = {
  ab: pxAbility, sec: pxFollow, abEvo() { P.pxMoreNow = true; }, ultEvo() { P.pxLabs = true; }, ult: pxUlt, tick: pxTick, ground: pxGround, air: pxAir,
  bar() { const c = P.deepRes; return c && c.t < c.L ? [1 - c.t / c.L, '#5ed6e0', `Investigación a fondo ${(c.L - c.t).toFixed(1)} s`] : [1, '#20808d', 'Pregunta lo que quieras']; },
};
