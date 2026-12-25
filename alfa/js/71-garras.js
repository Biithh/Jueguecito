'use strict';
// =============================================================== Garras (Lobezno): ficha nueva, zarpazos de 3 garras, embestida, lanzamiento y Frenesí
// Adamantium y furia: cada zarpazo deja 3 rayas paralelas de metal brillante en el aire y sobre el mob, con chispas
// plateadas; la embestida corta en X a todo lo que cruza y deja siluetas; el Frenesí (berserker) tiñe todo de rojo:
// rugido, aura roja que late, bordes de la pantalla rojos, ojos encendidos y zarpazos rojos el doble de grandes.
// El factor curativo se ve como heridas que se cierran con chispitas. Solo visual: daño y tiempos no cambian.

const GW_STEEL = '226,232,240', GW_RED = '239,68,68', GW_GOLD = '250,204,21';

// ---------------------------------------------------------------- marcas de 3 garras
function gwMark(x, y, a, len, red, life) { rfx({ k: 'gwmark', x, y, a, len, red: red ? 1 : 0, life: life || 0.4 }); }
function drawGwMark(o, x, y, f) {
  const g = ctx, draw = Math.min(1, f * 5), al = f < 0.6 ? 1 : 1 - (f - 0.6) / 0.4, rgb = o.red ? GW_RED : GW_STEEL, ca = Math.cos(o.a), sa = Math.sin(o.a), px = -sa, py = ca, L = o.len;
  g.save();   // tres surcos que se afilan en las dos puntas: borde oscuro, metal y un hilo de luz; al irse queda la marca
  for (let k = -1; k <= 1; k++) {
    const l2 = L * (k ? 0.82 : 1), ox = px * k * L * 0.2 - ca * k * L * 0.05, oy = py * k * L * 0.2 - sa * k * L * 0.05, pt = u => { const v = (u * draw - 0.5) * l2, h = L * 0.13 * (1 - (u * 2 - 1) ** 2); return [x + ox + ca * v + px * h, y + oy + sa * v + py * h]; };
    const huso = (w, d) => { g.beginPath(); for (let i = 0; i <= 10; i++) { const [X, Y] = pt(i / 10), q = w * Math.sin(Math.PI * Math.pow(i / 10, 0.7)); g[i ? 'lineTo' : 'moveTo'](X + px * (q + d), Y + py * (q + d)); } for (let i = 10; i >= 0; i--) { const [X, Y] = pt(i / 10), q = w * Math.sin(Math.PI * Math.pow(i / 10, 0.7)); g.lineTo(X - px * (q - d), Y - py * (q - d)); } g.closePath(); g.fill(); };
    g.globalAlpha = al * 0.85; g.fillStyle = o.red ? '#4a0610' : '#3a0d12'; huso(4.4, 0.6); g.globalAlpha = al * (1 - f * 0.7); g.fillStyle = `rgb(${rgb})`; huso(2.5, -0.4); g.globalAlpha = al * Math.max(0, 1 - f * 2.2); g.fillStyle = '#fff'; huso(1.3, -0.6);
  }
  g.restore();
}

// ---------------------------------------------------------------- zarpazo (básico)
function gwSwipe(hits) {
  const Q = P, ber = Q.berserkW > 0, a = Q.angle, sw = Q.swing || 1, R = Q.c.reach * (Q.reachMult || 1);
  rfx({ k: 'gwarc', x: Q.x, y: Q.y, o: Q, a, sw, R, red: ber ? 1 : 0, life: 0.16 });
  for (const e of hits) { const b = a + sw * 0.9 + rand(-0.2, 0.2); gwMark(e.x, e.y, b, e.r * 2.3, ber, 0.4); rkSparks(e.x, e.y, ber ? 5 : 3, 280, ber ? GW_RED : GW_STEEL, a, 0.9); rkGlow(e.x, e.y, ber ? 50 : 30, 0.12, ber ? GW_RED : GW_STEEL); if (ber) for (let i = 0; i < 2; i++) rfx({ k: 'gwdrop', x: e.x, y: e.y, vx: rand(-90, 90), vy: rand(-90, 90), drag: 0.1, life: 0.4 }); }
  if (hits.length) game.shake = Math.max(game.shake, ber ? 4 : 2);
}

// ---------------------------------------------------------------- embestida (habilidad) y lanzamiento (C)
function gwRushTick(Q) {
  const r = Q.rush; if (!r) { Q._gwR = null; return; }
  if (!Q._gwR) { Q._gwR = { seen: new Set() }; rfx({ k: 'gwsnikt', x: Q.x, y: Q.y - 34, life: 0.6 }); rkSparks(Q.x + Math.cos(Q.angle) * 18, Q.y + Math.sin(Q.angle) * 18, 6, 220, GW_STEEL, Q.angle, 0.6); }
  Q._gwG = (Q._gwG || 0) + 1; if (Q._gwG % 3 === 0) rfx({ k: 'gwghost', o: Q, x: Q.x, y: Q.y, a: Q.angle, life: 0.3 }); rfx({ k: 'gwstreak', x: Q.x, y: Q.y, a: Q.angle, life: 0.2 });
  if (r.hitT) for (const e of r.hitT.keys()) if (!Q._gwR.seen.has(e)) { Q._gwR.seen.add(e); const ber = Q.berserkW > 0; gwMark(e.x, e.y, Q.angle + 0.7, e.r * 2.4, ber, 0.5); if (!ber) gwMark(e.x, e.y, Q.angle - 0.7, e.r * 2.4, ber, 0.5); rkSparks(e.x, e.y, 6, 320, ber ? GW_RED : GW_STEEL); rkGlow(e.x, e.y, 50, 0.15, GW_STEEL); game.shake = Math.max(game.shake, 4); }
}
function gwDashTick(Q) {   // lanzamiento rápido (C): bala humana con estela
  const d = Q.dash; if (!d || !d.charge) { if (Q._gwD) { Q._gwD = 0; Q._gwP = null; for (const o of RFX) if (o.k === 'gwbala' && o.o === Q) o.fin = 1; const x = Q.x, y = Q.y; for (const s of [-1, 1]) gwMark(x + Math.cos(Q.angle) * 30, y + Math.sin(Q.angle) * 30, Q.angle + s * 0.8, 60, Q.berserkW > 0, 0.6); rkRing(x, y, 8, 110, 0.35, 5, GW_STEEL, 0); hkRocks(x, y, 8, 200); hkDust(x, y, 4, 12, 120); game.shake = Math.max(game.shake, 7); } return; }
  if (!Q._gwD) { Q._gwD = 1; rkRing(Q.x, Q.y, 10, 80, 0.3, 6, GW_GOLD, 0); hkDust(Q.x, Q.y, 5, 10, 120); }
  const a = Math.atan2(d.vy, d.vx); const G = Q._gwP || [-1e9, 0]; if (Math.hypot(Q.x - G[0], Q.y - G[1]) > 74) { Q._gwP = [Q.x, Q.y]; rfx({ k: 'gwghost', o: Q, x: Q.x - Math.cos(a) * 34, y: Q.y - Math.sin(a) * 34, a, life: 0.2 }); hkDust(Q.x - Math.cos(a) * 20, Q.y - Math.sin(a) * 20, 1, 9, 60, 0.7); }
  gwEstela(Q, a);
}

function gwEstela(Q, a) {   // una sola estela por lanzamiento: guarda de dónde sale y se estira con él
  let e = null; for (const o of RFX) if (o.k === 'gwbala' && o.o === Q && !o.fin) e = o; if (!e) rfx(e = { k: 'gwbala', o: Q, x: Q.x, y: Q.y, a, life: 0.5 }); e.x2 = Q.x; e.y2 = Q.y; e.t = 0; e.red = Q.berserkW > 0 ? 1 : 0;
}
function gwBala(g, o, x, y, f) {   // aire partido por seis cuchillas: surcos de acero largos y afilados, un cono de aire delante y el rastro del traje
  const X = x + o.x2 - o.x, Y = y + o.y2 - o.y, L = Math.hypot(X - x, Y - y), al = 1 - f, C = Math.cos(o.a), Z = Math.sin(o.a), low = OPT.fx === 'bajo', len = Math.min(L, 260) * (1 - 0.6 * f); if (L < 6) return; g.save();
  g.translate(X, Y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al; g.drawImage(cdSoft(o.red ? '255,60,40' : '240,196,60'), -len, -26, len * 1.12, 52); g.globalCompositeOperation = 'source-over';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const v = s * (9 + i * 5.5), k = 0.72 + 0.28 * srnd(i + (s > 0 ? 3 : 0), 7101), w = Math.sin(game.t * 26 + i * 2) * 1.2; g.globalAlpha = al * 0.55; g.strokeStyle = o.red ? '#5a0d0d' : '#2c3646'; g.lineWidth = 5.4 * al; efPua(g, 18, v, -len * k, v * 0.5 + w); g.globalAlpha = al; g.strokeStyle = o.red ? '#ffb4a4' : '#f4f8ff'; g.lineWidth = 3 * al; efPua(g, 18, v, -len * k * 0.94, v * 0.5 + w); }
  if (!o.fin && f < 0.1) { g.globalAlpha = 0.85; g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (const [r, c] of low ? [[40, 0.7]] : [[40, 0.75], [54, 0.5]]) efCurvo(g, 2, 0, r + 2 * Math.sin(game.t * 40), -c, c); }   // el aire se comprime delante de las garras
  g.restore();
}

// ---------------------------------------------------------------- Frenesí (ulti)
function gwFrenzyStart(Q) {
  rfx({ k: 'gwroar', x: Q.x, y: Q.y, o: Q, life: 0.9 }); rkGlow(Q.x, Q.y, 200, 0.4, GW_RED); rkRing(Q.x, Q.y, 10, 260, 0.6, 8, GW_RED, 0); rkRing(Q.x, Q.y, 6, 170, 0.4, 3, '255,255,255', 0); game.shake = Math.max(game.shake, 10);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, Q.x, Q.y) < 230 * 230) { const b = Math.random() * TAU; gwMark(e.x, e.y, b, e.r * 2, true, 0.45); }
  hkText(Q.x, Q.y - 60, '¡BERSERKER!', 1.1, '#fecaca', '#450a0a');
}

// ---------------------------------------------------------------- capas
function drawGarrasGround(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.c.id !== 'garras' || Q.dead) continue;
    gwRushTick(Q); gwDashTick(Q);
    const on = Q.berserkW > 0;
    if (on && !Q._gwB) { Q._gwB = game.t; gwFrenzyStart(Q); }
    if (!on && Q._gwB) { Q._gwB = 0; rkRing(Q.x, Q.y, 40, 10, 0.4, 4, GW_RED, 0); }
    if (on) efPoder(g, Q.x - cx, Q.y - cy, Q.r + 10, 'sangre', Math.min(1, Q.berserkW * 1.5), game.t);
    if (Q.hp < Q.maxHp && Math.random() < (on ? 0.35 : 0.08)) rfx({ k: 'gwheal', x: Q.x + rand(-Q.r, Q.r), y: Q.y + rand(-Q.r, Q.r), life: 0.5 });   // factor curativo
  }
}
function gwRageOverlay() {   // bordes de la pantalla rojos durante el Frenesí del jugador local
  if (!me || !(me.berserkW > 0) || me.c.id !== 'garras' || me.dead) return;
  const k = Math.min(1, (game.t - (me._gwB || game.t)) * 3, me.berserkW * 1.5) * (0.85 + 0.15 * Math.sin(game.t * 9)), g = ctx;
  if (!gwRageOverlay.spr || gwRageOverlay.w !== VW || gwRageOverlay.h !== VH) { const c = document.createElement('canvas'); c.width = Math.ceil(VW / 4); c.height = Math.ceil(VH / 4); const q = c.getContext('2d'), gr = q.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.35, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.7); gr.addColorStop(0, 'rgba(127,29,29,0)'); gr.addColorStop(1, 'rgba(127,29,29,.75)'); q.fillStyle = gr; q.fillRect(0, 0, c.width, c.height); gwRageOverlay.spr = c; gwRageOverlay.w = VW; gwRageOverlay.h = VH; }
  g.save(); g.globalAlpha = k; g.drawImage(gwRageOverlay.spr, 0, 0, VW, VH); g.restore();
}
function drawGarrasAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 103 || o.k.charCodeAt(1) !== 119) continue;   // solo las 'gw…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'gwmark') drawGwMark(o, x, y, f);
    else if (o.k === 'gwarc') {   // barrido: abanico de 3 líneas finas siguiendo la mano
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, p = rkOut(Math.min(1, f * 2)), a0 = o.a - o.sw * 0.8, a1 = a0 + o.sw * 1.6 * p, rgb = o.red ? GW_RED : GW_STEEL;
      g.save();   // tinta debajo y acero encima: se lee igual en la hierba que en la nieve
      for (let k = 0; k < 3; k++) { const R = o.R * (0.66 + k * 0.17), b0 = a0 + (a1 - a0) * f * 0.6 + k * 0.05 * o.sw, b1 = a1 - k * 0.04 * o.sw, al = Math.min(1, (1 - f) * 1.7); efZarpa(g, qx + 1.5, qy + 2.5, R, b0, b1, 7, o.red ? '#4a0610' : '#1b2740', al * 0.7, 'rgba(0,0,0,0)', 0.4); efZarpa(g, qx, qy, R, b0, b1, 5.4 - k * 0.5, `rgb(${o.red ? rgb : '150,172,204'})`, al); }
      g.restore();
    }
    else if (o.k === 'gwghost') lgSilueta(g, o, x, y, o.a, 0.5 * (1 - f), GW_GOLD, 'garras');
    else if (o.k === 'gwbala') gwBala(g, o, x, y, f);
    else if (o.k === 'gwstreak') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.strokeStyle = `rgb(${GW_GOLD})`; g.lineWidth = 10 * (1 - f); g.lineCap = 'round'; efPua(g, x, y, x - Math.cos(o.a) * 40, y - Math.sin(o.a) * 40); g.restore(); }
    else if (o.k === 'gwdrop') { g.globalAlpha = 1 - f; g.fillStyle = '#991b1b'; g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); }
    else if (o.k === 'gwheal') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI) * 0.8; g.fillStyle = '#bbf7d0'; gmTwinkle(g, x, y - f * 10, 3); g.restore(); }
    else if (o.k === 'gwsnikt') { const sc = f < 0.15 ? rkBack(f / 0.15) : 1, al = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1; g.save(); g.translate(x, y - f * 10); g.scale(sc, sc); g.globalAlpha = al; g.font = 'italic 900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1e293b'; g.strokeText('¡SNIKT!', 0, 0); g.fillStyle = '#e2e8f0'; g.fillText('¡SNIKT!', 0, 0); g.restore(); }
    else if (o.k === 'gwroar') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy; g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const p = (f * 1.5 + k * 0.2) % 1; g.globalAlpha = (1 - p) * (1 - f) * 0.8; g.strokeStyle = `rgb(${GW_RED})`; g.lineWidth = 4; efCirc(g, qx, qy, 20 + p * 120); } g.restore(); }   // rugido: ondas rojas seguidas
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha nueva: máscara amarilla con aletas negras, hombros azules y 3 garras por mano
HEROES.garras = { head: '#facc15', suit: '#1d4ed8', line: '#111827', fist: '#1d4ed8',
  back(g) { const r = g.r; hell(-r * 0.5, 0, r * 0.5, r * 1.05, 0, '#1e40af', '#111827', 1.5); },   // espalda azul
  weapon(g) {
    const r = g.r, b = g.rc * 5, sw = g.swing || 1, ber = g.o.pl && g.o.pl.berserkW > 0;
    for (const s of [-1, 1]) { const ext = s === sw ? b : 0, hx = r * 0.55 + ext, hy = s * r * 0.78;
      hcirc(hx, hy, r * 0.32, '#facc15', '#111827', 1.5);   // guante amarillo
      for (let k = -1; k <= 1; k++) { const y0 = hy + k * r * 0.17, L = r * 1.05; ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx + r * 0.2, y0); ctx.lineTo(hx + r * 0.2 + L, y0 + s * k * 1.5); ctx.stroke(); ctx.strokeStyle = ber ? '#fecaca' : '#e5e7eb'; ctx.lineWidth = 1.8; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(hx + r * 0.3, y0 - 0.6); ctx.lineTo(hx + r * 0.2 + L * 0.8, y0 - 0.6); ctx.stroke(); }   // garras de metal con brillo
    }
  },
  top(g) {   // máscara amarilla: dos aletas negras que salen de los ojos hacia atrás y una franja negra en el centro
    const r = g.r;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(r * 0.55, s * r * 0.12); ctx.quadraticCurveTo(r * 0.1, s * r * 0.75, -r * 0.55, s * r * 1.05); ctx.lineTo(-r * 0.15, s * r * 0.5); ctx.quadraticCurveTo(r * 0.1, s * r * 0.3, r * 0.3, s * r * 0.08); ctx.closePath(); ctx.fillStyle = '#111827'; ctx.fill(); }
    hpoly([[r * 0.2, 0], [-r * 0.95, -r * 0.18], [-r * 0.95, r * 0.18]], '#111827');
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.42, r * 0.28, r * 0.11, -0.3, 0, TAU); ctx.fill();
  },
  face(g) {
    const r = g.r, ber = g.o.pl && g.o.pl.berserkW > 0;
    for (const s of [-1, 1]) { hpoly([[r * 0.35, s * r * 0.12], [r * 0.78, s * r * 0.32], [r * 0.42, s * r * 0.44]], '#111827'); hpoly([[r * 0.45, s * r * 0.22], [r * 0.7, s * r * 0.3], [r * 0.48, s * r * 0.36]], ber ? '#fca5a5' : '#f8fafc'); if (ber) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(rkGlowSpr(GW_RED), r * 0.58 - 7, s * r * 0.29 - 7, 14, 14); ctx.restore(); } }
    ctx.fillStyle = SKIN.claro; ctx.beginPath(); ctx.ellipse(r * 0.82, 0, r * 0.18, r * 0.32, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r * 0.88, -r * 0.15); ctx.lineTo(r * 0.88, r * 0.15); ctx.stroke();   // boca y mandíbula apretada
  } };
