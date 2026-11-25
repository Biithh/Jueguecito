'use strict';
// =============================================================== Capitán Estrella (Capitán América): escudo, puños, bloqueo, grito y ¡Vengadores, unidos!
// El escudo es el protagonista: metal con brillo que barre los anillos rojo-blanco-azul y la estrella, estela tricolor
// al volar, «¡CLANG!» y chispas al chocar, destello al bloquear y al recogerlo. La ulti estampa una gran estrella de
// luz en el suelo, aturde con onda azul y deja un aura con estrellitas en los aliados mientras dura. Solo visual.

const EST_BLUE = '96,165,250', EST_RED = '239,68,68', EST_W = '255,255,255';
function cqShieldSpr() {
  return rkSpr('cqshield', 96, (g, S) => {
    const c = S / 2, R = S * 0.46; g.translate(c, c);
    const ring = (rr, col) => { const gr = g.createRadialGradient(-rr * 0.3, -rr * 0.3, rr * 0.1, 0, 0, rr); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.fill(); };
    ring(R, ['#f87171', '#991b1b']); ring(R * 0.76, ['#ffffff', '#cbd5e1']); ring(R * 0.53, ['#f87171', '#991b1b']); ring(R * 0.34, ['#60a5fa', '#1e3a8a']);
    g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.13 : R * 0.31; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.5; for (const rr of [R, R * 0.76, R * 0.53, R * 0.34]) { g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-R * 0.35, -R * 0.45, R * 0.35, R * 0.12, -0.6, 0, TAU); g.fill();
  });
}
function cqShieldDraw(x, y, R, rot, shine) {
  const g = ctx; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(cqShieldSpr(), -R, -R, R * 2, R * 2); g.restore();
  if (shine) { g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; const sw = (((game ? game.t : performance.now() / 1000) * 1.4) % 2) - 1; g.translate(x + sw * R * 1.6, y); g.rotate(0.7); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-2, -R * 2, 4, R * 4); g.restore(); }   // brillo metálico que barre
}
function cqStarPath(g, x, y, R, r, rot) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }

// ---------------------------------------------------------------- escudo lanzado
function drawEsShield(b, x, y) {
  const g = ctx, sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp, R = 15;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  [[EST_RED, 6], [EST_W, 0], [EST_BLUE, -6]].forEach(([c, o]) => { g.globalAlpha = 0.45; g.strokeStyle = `rgb(${c})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x - uy * o, y + ux * o); g.lineTo(x - ux * 46 - uy * o, y - uy * 46 + ux * o); g.stroke(); });   // estela tricolor
  g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(EST_BLUE), x - 30, y - 30, 60, 60); g.restore();
  cqShieldDraw(x, y, R, game.t * 18, true);
}
function cqShieldHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkSparks(e.x, e.y, 7, 320, '226,232,240', a + Math.PI, 1.2); rkGlow(e.x, e.y, 46, 0.14, EST_W); rkRing(e.x, e.y, 6, 40, 0.25, 3, EST_BLUE, 0); if (Math.random() < 0.5) rfx({ k: 'cqtxt', x: e.x, y: e.y - 26, txt: '¡CLANG!', life: 0.5 }); game.shake = Math.max(game.shake, 3); }
function cqCatch(Q) { const x = Q.x + Math.cos(Q.angle) * 10, y = Q.y + Math.sin(Q.angle) * 10; rkGlow(x, y, 36, 0.15, EST_W); rkRing(x, y, 6, 30, 0.2, 3, EST_BLUE, 0); }
function cqBlock(Q, b) { const x = Q.x + Math.cos(Q.angle) * 18, y = Q.y + Math.sin(Q.angle) * 18; rkGlow(x, y, 40, 0.16, EST_BLUE); rkSparks(x, y, 5, 260, '226,232,240', Math.atan2(b.y - Q.y, b.x - Q.x), 0.8); rfx({ k: 'cqflash', x, y, o: Q, life: 0.2 }); }

// ---------------------------------------------------------------- puños
function cqPunch(hits) { const a = P.angle; if (P.swing === 1 && !bullets.some(b => b.boomer && b.o === P)) { rfx({ k: 'cqbash', x: P.x, y: P.y, o: P, a, life: 0.22 }); for (const e of hits) { rkSparks(e.x, e.y, 6, 320, '226,232,240', a, 1); rfx({ k: 'cqtxt', x: e.x, y: e.y - 24, txt: '¡CLANG!', life: 0.45 }); } } for (const e of hits) { const hx = e.x - Math.cos(a) * e.r * 0.6, hy = e.y - Math.sin(a) * e.r * 0.6; rfx({ k: 'cqstar', x: hx, y: hy, a, life: 0.2, s: 1 }); rkGlow(hx, hy, 32, 0.1, EST_BLUE); rkSparks(hx, hy, 3, 200, EST_W, a, 0.8); } if (hits.length) game.shake = Math.max(game.shake, 2.5); }

// ---------------------------------------------------------------- grito (C) y ¡Vengadores, unidos! (ulti)
function cqShout(Q, R, big) {
  rkGlow(Q.x, Q.y, big ? 220 : 120, 0.35, EST_BLUE); for (let k = 0; k < 3; k++) later(k * 0.08, () => rkRing(Q.x, Q.y, 10, (big ? R : R * 0.7) * (1 - k * 0.15), 0.5, 6 - k, k === 1 ? EST_W : EST_BLUE, 0));
  for (const T of players) if (!T.dead && d2(T.x, T.y, Q.x, Q.y) < 500 * 500) { rkRing(T.x, T.y, 4, 46, 0.4, 4, EST_BLUE, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; rfx({ k: 'cqstar', x: T.x + Math.cos(a) * 10, y: T.y + Math.sin(a) * 10, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80 - 40, drag: 0.1, a: 0, life: 0.7, s: 0.5 }); } }
  if (big) { kfx({ k: 'cqemblem', x: Q.x, y: Q.y, life: 8 + (Q.capLong || 0), R: R * 0.8 }); rfx({ k: 'cqraise', x: Q.x, y: Q.y, o: Q, life: 1.2 }); for (const e of enemies) if (!e.dead && d2(e.x, e.y, Q.x, Q.y) < (R + e.r) ** 2) rfx({ k: 'hkstun', x: e.x, y: e.y, e, life: 1.5 }); game.shake = Math.max(game.shake, 10); game.flash = Math.max(game.flash || 0, 0.2); }
}

// ---------------------------------------------------------------- capas
function drawEstrellaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) if (o.k === 'cqemblem') {   // gran estrella de luz estampada en el suelo
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy, grow = rkBack(Math.min(1, o.t / 0.4)), al = Math.min(1, (o.life - o.t) / 1) * (o.t < 0.5 ? 1 : 0.55 + 0.1 * Math.sin(o.t * 4)), R = o.R * grow;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * al; g.drawImage(rkGlowSpr(EST_BLUE), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4);
    g.globalAlpha = 0.5 * al; g.strokeStyle = `rgb(${EST_BLUE})`; g.lineWidth = 4; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(x, y, R * 0.88, 0, TAU); g.stroke();
    g.globalAlpha = 0.2 * al; g.fillStyle = `rgb(${EST_W})`; cqStarPath(g, x, y, R * 0.8, R * 0.32, o.t * 0.1); g.fill(); g.globalAlpha = 0.7 * al; g.strokeStyle = `rgb(${EST_W})`; g.lineWidth = 3; g.stroke();
    g.restore();
  }
  for (const Q of players) if (!Q.dead && (Q.bDmg || 0) > 0 && players.some(C => C.c.id === 'estrella' && C.capUlt > 0)) {   // aura de los aliados mientras dura el grito
    const x = Q.x - cx, y = Q.y - cy; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(rkGlowSpr(EST_BLUE), x - Q.r * 2.2, y - Q.r * 2.2, Q.r * 4.4, Q.r * 4.4);
    for (let i = 0; i < 3; i++) { const a = game.t * 2.5 + i * TAU / 3; g.globalAlpha = 0.9; g.fillStyle = '#fff'; cqStarPath(g, x + Math.cos(a) * (Q.r + 9), y + Math.sin(a) * (Q.r + 9) * 0.6, 4, 1.7, game.t); g.fill(); } g.restore();
  }
}
function drawEstrellaAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 99 || o.k.charCodeAt(1) !== 113) continue;   // solo las 'cq…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'cqstar') { const sc = o.s * (0.6 + rkOut(f) * 0.8); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = `rgb(${EST_BLUE})`; cqStarPath(g, x, y, 16 * sc, 6 * sc, o.a); g.fill(); g.fillStyle = '#fff'; cqStarPath(g, x, y, 9 * sc, 3.5 * sc, o.a); g.fill(); g.restore(); }
    else if (o.k === 'cqtxt') { const sc = f < 0.15 ? rkBack(f / 0.15) : 1; g.save(); g.translate(x, y - f * 12); g.scale(sc, sc); g.globalAlpha = f > 0.6 ? 1 - (f - 0.6) / 0.4 : 1; g.font = '900 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3.5; g.strokeStyle = '#1e3a8a'; g.strokeText(o.txt, 0, 0); g.fillStyle = '#e0f2fe'; g.fillText(o.txt, 0, 0); g.restore(); }
    else if (o.k === 'cqbash') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, R = 40 + rkOut(f) * 26; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${EST_BLUE})`; g.lineWidth = 10 * (1 - f) + 2; g.beginPath(); g.arc(qx, qy, R, o.a - 0.7, o.a + 0.7); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(qx, qy, R + 4, o.a - 0.5, o.a + 0.5); g.stroke(); g.restore(); }   // golpe con el escudo
    else if (o.k === 'cqflash') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 12 + f * 10, 0, TAU); g.stroke(); g.restore(); }
    else if (o.k === 'cqraise') {   // el escudo en alto sobre la cabeza, brillando
      const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy - 34 - Math.sin(Math.min(1, f * 3) * Math.PI / 2) * 10, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      g.save(); g.globalAlpha = al; g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(EST_W), qx - 40, qy - 40, 80, 80); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + f * 2; g.globalAlpha = al * 0.5; g.strokeStyle = `rgb(${EST_BLUE})`; g.lineWidth = 2; g.beginPath(); g.moveTo(qx + Math.cos(a) * 20, qy + Math.sin(a) * 20); g.lineTo(qx + Math.cos(a) * 44, qy + Math.sin(a) * 44); g.stroke(); } g.restore();
      g.save(); g.globalAlpha = al; cqShieldDraw(qx, qy, 15, 0, true); g.restore();
    }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha: escudo nuevo en el brazo (con brillo)
Object.assign(HEROES.estrella, { weapon(g) { const r = g.r; if (!g.o.thrown) cqShieldDraw(7, r * 0.9, 12, 0, true); hhand(10, -r * 0.8, '#dc2626', '#7f1d1d'); } });

// ---------------------------------------------------------------- ficha nueva (25-11-2026): casco con alas y la A, escudo grande en el brazo, puño con guante
HEROES.estrella = { head: SKIN.claro, suit: '#1e3a8a', line: '#0b1533', fist: '#b91c1c',
  back(g) {   // espalda azul con las franjas rojas y blancas del cinturón
    const r = g.r; hell(-r * 0.55, 0, r * 0.55, r * 1.0, 0, '#1e40af', '#0b1533', 1.5);
    for (let k = 0; k < 3; k++) hrect(-r * 1.0 + k * 3.2, -r * 0.55, 2.2, r * 1.1, k % 2 ? '#f8fafc' : '#dc2626');
  },
  weapon(g) {   // escudo en el brazo izquierdo (se adelanta en el golpe con escudo) y puño derecho con guante rojo
    const r = g.r, sw = g.swing || 1, b = Math.min(1, g.rc) * r * 0.9, th = g.o.thrown;
    const sx = r * 0.55 + (sw === 1 ? b : 0), sy = r * 0.95 - (sw === 1 ? b * 0.45 : 0);
    if (!th) { ctx.save(); ctx.translate(sx + 2, sy + 2); ctx.globalAlpha *= 0.35; hcirc(0, 0, r * 0.85, '#000'); ctx.restore(); cqShieldDraw(sx, sy, r * 0.85, 0, true); }
    else hhand(r * 0.45, r * 0.8, '#b91c1c', '#450a0a', 5);
    const fx = r * 0.55 + (sw === -1 ? b * 1.2 : 0), fy = -r * 0.82 + (sw === -1 ? b * 0.35 : 0);
    hcirc(fx, fy, r * 0.3, '#b91c1c', '#450a0a', 1.5); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(fx - r * 0.08, fy - r * 0.1, r * 0.1, 0, TAU); ctx.fill();
  },
  top(g) {   // casco azul con volumen, alas blancas en las sienes y la A blanca en la frente
    const r = g.r;
    const gr = ctx.createRadialGradient(-r * 0.4, -r * 0.35, r * 0.1, -r * 0.1, 0, r * 0.95); gr.addColorStop(0, '#60a5fa'); gr.addColorStop(0.55, '#1d4ed8'); gr.addColorStop(1, '#172554');
    ctx.beginPath(); ctx.arc(-r * 0.12, 0, r * 0.9, Math.PI * 0.32, Math.PI * 1.68); ctx.quadraticCurveTo(r * 0.75, 0, Math.cos(Math.PI * 0.32) * r * 0.9 - r * 0.12, Math.sin(Math.PI * 0.32) * r * 0.9); ctx.closePath(); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = '#0b1533'; ctx.lineWidth = 1.5; ctx.stroke();
    for (const s of [-1, 1]) { hpoly([[r * 0.0, s * r * 0.62], [-r * 0.85, s * r * 1.05], [-r * 0.55, s * r * 0.78], [-r * 0.75, s * r * 0.72], [-r * 0.35, s * r * 0.55]], '#f8fafc', '#64748b', 1); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-r * 0.15, s * r * 0.62); ctx.lineTo(-r * 0.6, s * r * 0.8); ctx.stroke(); }   // alas
    ctx.save(); ctx.translate(r * 0.18, 0); ctx.rotate(Math.PI / 2); ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#0b1533'; ctx.lineWidth = 0.8; ctx.font = `900 ${Math.round(r * 0.7)}px Segoe UI, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeText('A', 0, 0); ctx.fillText('A', 0, 0); ctx.textBaseline = 'alphabetic'; ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.3, r * 0.28, r * 0.1, -0.5, 0, TAU); ctx.fill();
  },
  face(g) { const r = g.r; for (const s of [-1, 1]) { hell(r * 0.55, s * r * 0.3, 2.6, 1.8, 0, '#f8fafc', '#0b1533', 0.8); hcirc(r * 0.6, s * r * 0.3, 1, '#1e3a8a'); } ctx.strokeStyle = 'rgba(60,30,20,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r * 0.82, -r * 0.14); ctx.lineTo(r * 0.82, r * 0.14); ctx.stroke(); }   // ojos por la máscara y boca firme
};
