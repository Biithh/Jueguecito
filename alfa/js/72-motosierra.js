'use strict';
// =============================================================== Motosierra (estilo hombre motosierra): ficha nueva, sierra, Peonza, sierra lanzada y Frenesí
// Metal que chirría: la cadena corre de verdad por la espada, el motor escupe humo, la punta se pone al rojo y cada
// corte lanza un chorro de chispas en la dirección de la cadena. La Peonza es un disco borroso de acero con anillo de
// chispas; en el Frenesí tira del cordón del motor («¡BRRRUM!»), las sierras se encienden al rojo y echa humo negro.
// Solo visual: daño y tiempos no cambian.

const MS_SPARK = '254,215,170', MS_HOT = '249,115,22', MS_STEEL = '203,213,225';

// ---------------------------------------------------------------- espada de motosierra (dibujo reutilizable, mira hacia +x)
function msBar(x0, L, w, run, hot) {
  if (efEspadin(ctx, x0, L, w * 1.25, run)) { if (hot > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = hot * 0.6; ctx.drawImage(rkGlowSpr(MS_HOT), x0 + L - 18, -18, 36, 36); ctx.restore(); } return; }
  hrect(x0, -w / 2, L, w, '#9ca3af', '#374151', 1.2, w / 2);   // espada
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x0 + 2, -w / 2 + 1.2, L - 6, 1.4);   // brillo
  const off = run % 6; ctx.fillStyle = '#1f2937';
  for (let k = x0 + off; k < x0 + L - 2; k += 6) { ctx.fillRect(k, -w / 2 - 2.2, 3.2, 2.4); ctx.fillRect(k, w / 2 - 0.2, 3.2, 2.4); }   // dientes de la cadena
  ctx.fillStyle = '#e5e7eb'; for (let k = x0 + off; k < x0 + L - 2; k += 6) { ctx.fillRect(k + 0.6, -w / 2 - 1.8, 1.4, 1.2); ctx.fillRect(k + 0.6, w / 2 + 0.6, 1.4, 1.2); }
  hcirc(x0 + L - 1, 0, w / 2 + 1.5, '#9ca3af', '#374151', 1.2);   // punta redonda
  if (hot > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = hot; ctx.drawImage(rkGlowSpr(MS_HOT), x0 + L - 16, -16, 32, 32); ctx.fillStyle = `rgba(${MS_HOT},${0.5 * hot})`; ctx.fillRect(x0 + L * 0.5, -w / 2, L * 0.5, w); ctx.restore(); }
}

// ---------------------------------------------------------------- golpes (básico): chispas en la dirección de la cadena
function msCut(hits) {
  const Q = P, a = Q.angle, tip = 30 + (Q.sawLen || 0) * 9 + 18, tx = Q.x + Math.cos(a) * tip, ty = Q.y + Math.sin(a) * tip, fr = ultBuff('frenzy2');
  if (Math.random() < 0.35) rfx({ k: 'msexh', x: Q.x - Math.cos(a) * 10 - Math.sin(a) * 9, y: Q.y - Math.sin(a) * 10 + Math.cos(a) * 9, vx: -Math.cos(a) * 30 + rand(-10, 10), vy: -Math.sin(a) * 30 - 20, life: 0.6, s: rand(7, 11), dark: fr ? 1 : 0 });
  for (const e of hits) { const hx = e.x - Math.cos(a) * e.r * 0.8, hy = e.y - Math.sin(a) * e.r * 0.8, b = a + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1);
    for (let i = 0; i < (OPT.fx === 'bajo' ? 3 : 6); i++) { const c = b + rand(-0.5, 0.5), v = rand(220, 460); rfx({ k: 'msspark', x: hx, y: hy, vx: Math.cos(c) * v, vy: Math.sin(c) * v, drag: 0.02, life: rand(0.15, 0.3), hot: fr ? 1 : 0 }); }
    if (Math.random() < 0.3) rkGlow(hx, hy, 26, 0.08, fr ? MS_HOT : MS_SPARK);
    if (Math.random() < 0.25) rfx({ k: 'msdrop', x: hx, y: hy, vx: rand(-80, 80), vy: rand(-80, 80), drag: 0.1, life: 0.35 });
    rfx({ k: 'msgash', x: e.x, y: e.y, e, a, life: fr ? 0.5 : 0.18, hot: fr ? 1 : 0 });
  }
  if (hits.length) game.shake = Math.max(game.shake, 1.5);
}

// ---------------------------------------------------------------- Peonza (habilidad)
function drawMsSpin(Q, cx, cy) {
  const sp = Q.spinSaw, x = Q.x - cx, y = Q.y - cy, SL = 60 * (Q.reachMult || 1), R = Q.r + SL, g = ctx, k = Math.min(1, (2.5 - sp.t) * 6, sp.t * 4);
  g.save(); g.globalAlpha = 0.5 * k; g.drawImage(cdSoft('20,24,34'), x - R * 1.1 + 4, y - R * 1.1 + 8, R * 2.2, R * 2.2); g.restore();   // sombra del molinete
  for (const s of [0, Math.PI]) if (!efTajo(g, x, y, R + 5, sp.rot + s, 2.3, 1, 0.2, '#b9c7da', 0.8 * k)) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${MS_STEEL})`; g.globalAlpha = 0.4 * k; g.lineWidth = 9; g.beginPath(); g.arc(x, y, R - 6, sp.rot + s - 0.8, sp.rot + s); g.stroke(); g.restore(); }   // estela de acero de cada espada
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * k; for (let i = 1; i < 5; i++) for (const s of [0, Math.PI]) { const b = sp.rot + s - i * 0.11; g.globalAlpha = 0.16 * k * (1 - i / 5); g.save(); g.translate(x, y); g.rotate(b); msBar(Q.r - 2, SL, 9, game.t * 120, 0); g.restore(); } g.restore();   // filos fantasma
  for (const s of [0, Math.PI]) { g.save(); g.translate(x, y); g.rotate(sp.rot + s); msBar(Q.r - 2, SL, 9, game.t * 120, 0.4); g.restore(); }
  for (let i = 0; i < 2; i++) { const b = sp.rot + i * Math.PI, px = Q.x + Math.cos(b) * R, py = Q.y + Math.sin(b) * R, tg = b + Math.PI / 2; if (Math.random() < 0.8) rfx({ k: 'msspark', x: px, y: py, vx: Math.cos(tg) * rand(250, 420), vy: Math.sin(tg) * rand(250, 420), drag: 0.02, life: rand(0.15, 0.3) }); }   // chispas tangentes
  if (Math.random() < 0.3) rfx({ k: 'msexh', x: Q.x + rand(-8, 8), y: Q.y + rand(-8, 8), vx: rand(-30, 30), vy: -30, life: 0.7, s: rand(10, 14) });
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, Q.x, Q.y) < (R + e.r) ** 2 && Math.random() < 0.15) { rkSparks(e.x, e.y, 3, 260, MS_SPARK); rfx({ k: 'msgash', x: e.x, y: e.y, e, a: Math.atan2(e.y - Q.y, e.x - Q.x) + Math.PI / 2, life: 0.18 }); }
}

// ---------------------------------------------------------------- sierra lanzada (C)
function drawMsBlade(b, x, y) {
  const g = ctx, R = b.r * 1.15, rot = game.t * 30; if (efArma(g, 'sierra', x, y, R * 2.3, rot)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(MS_SPARK), x - R * 1.3, y - R * 1.3, R * 2.6, R * 2.6); g.restore(); if (Math.random() < 0.6) { const a = Math.random() * TAU; rfx({ k: 'msspark', x: b.x + Math.cos(a) * R, y: b.y + Math.sin(a) * R, vx: Math.cos(a + 1.57) * 300, vy: Math.sin(a + 1.57) * 300, drag: 0.02, life: 0.2 }); } return; }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25; g.fillStyle = `rgb(${MS_STEEL})`; g.beginPath(); g.arc(x, y, R * 1.25, 0, TAU); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#cbd5e1'; g.strokeStyle = '#334155'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr = i % 2 ? R * 0.82 : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#94a3b8'; g.beginPath(); g.arc(0, 0, R * 0.62, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-R * 0.2, -R * 0.2, R * 0.3, Math.PI, Math.PI * 1.6); g.lineTo(0, 0); g.fill();
  for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); g.fillStyle = '#475569'; g.fillRect(R * 0.15, -1.5, R * 0.35, 3); } g.fillStyle = '#f97316'; g.beginPath(); g.arc(0, 0, R * 0.2, 0, TAU); g.fill(); g.restore();
  if (Math.random() < 0.6) { const a = Math.random() * TAU; rfx({ k: 'msspark', x: b.x + Math.cos(a) * R, y: b.y + Math.sin(a) * R, vx: Math.cos(a + 1.57) * 300, vy: Math.sin(a + 1.57) * 300, drag: 0.02, life: 0.2 }); }
}
function msBladeHit(b, e) { rkSparks(e.x, e.y, 5, 300, MS_SPARK); rkGlow(e.x, e.y, 30, 0.1, MS_SPARK); rfx({ k: 'msgash', x: e.x, y: e.y, e, a: Math.atan2(b.vy, b.vx) + 1.57, life: 0.2 }); }

// ---------------------------------------------------------------- Frenesí (ulti): tira del cordón
function msRev(Q) {
  rfx({ k: 'msrev', x: Q.x, y: Q.y - 50, life: 0.9 }); rkGlow(Q.x, Q.y, 180, 0.35, MS_HOT); rkRing(Q.x, Q.y, 10, 200, 0.5, 8, MS_HOT, 0); rkRing(Q.x, Q.y, 6, 130, 0.35, 3, '255,255,255', 0);
  for (let i = 0; i < 10; i++) rfx({ k: 'msexh', x: Q.x + rand(-10, 10), y: Q.y + rand(-10, 10), vx: rand(-90, 90), vy: rand(-90, 40), life: rand(0.9, 1.3), s: rand(14, 22), dark: 1 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; rfx({ k: 'msspark', x: Q.x, y: Q.y, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420, drag: 0.03, life: 0.35, hot: 1 }); }
  game.shake = Math.max(game.shake, 12);
}

// ---------------------------------------------------------------- capas
function drawMotosierraGround(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.c.id !== 'motosierra' || Q.dead) continue;
    const fr = Q.ultBuff && Q.ultBuff.id === 'frenzy2';
    if (fr && !Q._msF) { Q._msF = 1; msRev(Q); }
    if (!fr && Q._msF) Q._msF = 0;
    if (fr) {
      Q._msP = (Q._msP || 0) - (game.t - (Q._msL || game.t)); Q._msL = game.t;
      if (Q._msP <= 0) { Q._msP = 1.2; rkRing(Q.x, Q.y, 10, 120, 0.35, 6, MS_HOT, 0); for (let i = 0; i < 4; i++) rfx({ k: 'msexh', x: Q.x - Math.cos(Q.angle) * 14, y: Q.y - Math.sin(Q.angle) * 14, vx: rand(-60, 60), vy: rand(-80, -20), life: 1, s: rand(14, 20), dark: 1 }); game.shake = Math.max(game.shake, 5); }   // tirón del motor
      const L = 30 + (Q.sawLen || 0) * 9 + Q.r * 0.6 + Q.r * 1.2, tx = Q.x + Math.cos(Q.angle) * L, ty = Q.y + Math.sin(Q.angle) * L;
      for (let i = 0; i < 2; i++) { const c = Q.angle + Math.PI + rand(-0.6, 0.6), v = rand(150, 320); rfx({ k: 'msspark', x: tx, y: ty, vx: Math.cos(c) * v, vy: Math.sin(c) * v, drag: 0.03, life: rand(0.15, 0.3), hot: 1 }); }   // chorro de chispas de la punta al rojo
      const x = Q.x - cx, y = Q.y - cy, R = Q.r * (3 + 0.4 * Math.sin(game.t * 30)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4; g.drawImage(rkGlowSpr(MS_HOT), x - R, y - R, R * 2, R * 2); g.restore(); if (Math.random() < 0.5) rfx({ k: 'msexh', x: Q.x - Math.cos(Q.angle) * 12, y: Q.y - Math.sin(Q.angle) * 12, vx: rand(-20, 20), vy: -40, life: 0.8, s: rand(10, 15), dark: 1 }); }
  }
}
function drawMotosierraAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'motosierra' && Q.spinSaw && !Q.dead) drawMsSpin(Q, cx, cy);
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 109 || o.k.charCodeAt(1) !== 115) continue;   // solo las 'ms…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'msspark') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = o.hot ? `rgb(${MS_HOT})` : f < 0.3 ? '#fff' : `rgb(${MS_SPARK})`; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - o.vx * 0.035, y - o.vy * 0.035); g.stroke(); g.restore(); }
    else if (o.k === 'msexh') { const s = o.s * (0.6 + f); g.globalAlpha = (o.dark ? 0.55 : 0.35) * Math.sin(f * Math.PI); g.drawImage(o.dark ? rkSmokeSpr() : rkGlowSpr('203,213,225'), x - s, y - s, s * 2, s * 2); }
    else if (o.k === 'msdrop') { g.globalAlpha = 1 - f; g.fillStyle = '#7f1d1d'; g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); }
    else if (o.k === 'msgash') { const e = o.e; if (!e || e.dead) continue; const ex = e.x - cx, ey = e.y - cy, L = e.r * 1.5; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = o.hot ? `rgb(${MS_HOT})` : '#fff'; g.lineWidth = (o.hot ? 4 : 2.5) * (1 - f) + 0.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - Math.cos(o.a + 1.57) * L, ey - Math.sin(o.a + 1.57) * L); g.lineTo(ex + Math.cos(o.a + 1.57) * L, ey + Math.sin(o.a + 1.57) * L); g.stroke(); g.restore(); }   // corte blanco sobre el mob
    else if (o.k === 'msrev') { const sc = f < 0.12 ? rkBack(f / 0.12) : 1, al = f > 0.65 ? 1 - (f - 0.65) / 0.35 : 1; g.save(); g.translate(x + (f < 0.5 ? rand(-3, 3) : 0), y - f * 12); g.scale(sc, sc); g.rotate(-0.08); g.globalAlpha = al; g.font = '900 26px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#431407'; g.strokeText('¡BRRRUM!', 0, 0); g.fillStyle = '#fdba74'; g.fillText('¡BRRRUM!', 0, 0); g.textBaseline = 'alphabetic'; g.restore(); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha nueva: cabeza de perro-motosierra con la sierra en la frente, sierras en los antebrazos
HEROES.motosierra = { head: '#f97316', suit: '#f8fafc', line: '#7c2d12', fist: '#f97316',
  back(g) { const r = g.r; hrect(-r * 1.15, -r * 0.45, r * 0.55, r * 0.9, '#57534e', '#1c1917', 1.2, 2); hcirc(-r * 1.0, r * 0.25, r * 0.15, '#1c1917'); hrect(-r * 1.3, -r * 0.15, r * 0.2, r * 0.3, '#292524'); },   // motor a la espalda con el tubo de escape
  weapon(g) {   // manos con una cuchilla corta saliendo de cada antebrazo
    const r = g.r, on = g.o.sawOn > 0, run = on ? g.t * 140 : 0;
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(0, s * r * 0.78); ctx.rotate(s * 0.25); msBar(r * 0.2, r * 0.75, 6, run, 0); ctx.restore(); hhand(r * 0.25, s * r * 0.72, '#f8fafc', '#7c2d12'); }
  },
  top(g) {   // la gran sierra sale de la frente hacia delante; orejitas de perro y la anilla del cordón detrás
    const r = g.r, o = g.o, L = 30 + (o.sawLen || 0) * 9 + r * 0.6, fr = o.pl && o.pl.ultBuff && o.pl.ultBuff.id === 'frenzy2', on = o.sawOn > 0 || fr, hot = fr ? 0.6 + 0.3 * Math.sin(g.t * 20) : 0;
    for (const s of [-1, 1]) hpoly([[-r * 0.4, s * r * 0.55], [-r * 0.85, s * r * 0.95], [-r * 0.65, s * r * 0.35]], '#ea580c', '#7c2d12', 1.2);
    hcirc(-r * 0.75, 0, 3, null, '#1f2937', 1.8);
    const jit = on ? (Math.random() - 0.5) * 1.2 : 0; ctx.save(); ctx.translate(r * 0.05, jit); msBar(0, L, 10, on ? g.t * 140 : 0, hot); ctx.restore();
  },
  face(g) {
    const r = g.r;
    for (const s of [-1, 1]) { hcirc(r * 0.5, s * r * 0.58, 2.4, '#fef9c3', '#1c1917', 1); hcirc(r * 0.55, s * r * 0.58, 1, '#1c1917'); }
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 0.6; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const yy = s * (r * 0.42 + k * 2.4); ctx.beginPath(); ctx.moveTo(r * 0.74, yy - 1.2); ctx.lineTo(r * 0.96, yy); ctx.lineTo(r * 0.74, yy + 1.2); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // dientes a los lados de la sierra
  } };
