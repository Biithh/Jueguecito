'use strict';
// =============================================================== Gólem: ficha nueva, puños de roca, Pisotón con pilares, peñasco y Muerte del gólem
// Piedra viva con un núcleo turquesa: las grietas del cuerpo laten de luz, cada golpe suelta lascas de roca y chispas
// turquesas, el pisotón levanta un anillo de pilares de piedra que salen del suelo y se hunden, y en la ulti la luz se
// escapa por todas las grietas antes de reventar en una lluvia de rocas con altura y sombra; de los cascotes se forman
// los golemitas. Usa los cascotes, polvo y cráteres de 69-verde.js. Solo visual: daño y tiempos no cambian.

const GO_CORE = '45,212,191', GO_CORE2 = '153,246,228';

// ---------------------------------------------------------------- puños (básico)
function goPunch(hits) {
  const a = P.angle; rfx({ k: 'gowhoosh', x: P.x, y: P.y, a, sw: -(P.swing || 1), life: 0.5 });
  if (t3Mio(P)) for (const e of hits.slice(0, 5)) rfx({ k: 'gohit', x: e.x - Math.cos(a) * e.r * 0.55, y: e.y - Math.sin(a) * e.r * 0.55, a, r: 30 + e.r * 0.6, life: 0.46 });   // 178-tresd-golpes.js
  else for (const e of hits) { const hx = e.x - Math.cos(a) * e.r * 0.7, hy = e.y - Math.sin(a) * e.r * 0.7; hkStar(hx, hy, 1.4, a); rkGlow(hx, hy, 50, 0.15, GO_CORE); rkSparks(hx, hy, 4, 240, GO_CORE2, a, 0.8); hkRocks(hx, hy, 4, 180, a, 0.9); hkDust(e.x, e.y, 2, 8, 70, 0.7); }
  if (hits.length) game.shake = Math.max(game.shake, 6);
}

// ---------------------------------------------------------------- Pisotón (habilidad): anillo de pilares de piedra
function goStomp(Q, R) {
  const c = Math.cos(Q.angle), s = Math.sin(Q.angle), z = Q.c.r * VIS_SCALE, px = Q.x + (c * 0.92 - s * 0.76) * z, py = Q.y + (s * 0.92 + c * 0.76) * z;   // donde se ve caer el pie
  if (t3Mio(Q)) { rfx({ k: 't3pisa', x: Q.x, y: Q.y, r: R, life: 1.5 }); for (const e of enemies) if (!e.dead && d2(e.x, e.y, Q.x, Q.y) < (R + e.r) ** 2) rfx({ k: 'hkstun', x: e.x, y: e.y, e, life: 1 }); return; }   // 178-tresd-golpes.js
  hkCrater(Q.x, Q.y, R * 0.6, 4); rkGlow(px, py, 70, 0.2, GO_CORE); hkStar(px + c * 10, py + s * 10, 1.5, Q.angle);
  rkRing(Q.x, Q.y, 14, R, 0.25, 6, '255,255,255', 0); rkRing(Q.x, Q.y, 20, R * 1.1, 0.55, 10, GO_CORE, 0); rkRing(Q.x, Q.y, 30, R * 1.3, 0.9, 5, HK_DUST, 0);
  hkDust(px, py, 12, R * 0.4, 200, 1.2); hkRocks(px + c * 14, py + s * 14, 14, 280, undefined, 0, true);
  const n = OPT.fx === 'bajo' ? 8 : 14; for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.1, 0.1), d = R * rand(0.75, 0.95); later(0.04 + d / 1400, () => { rfx({ k: 'gopillar', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, a, life: 1.1, s: rand(20, 28), seed: Math.random() * 9 }); hkDust(Q.x + Math.cos(a) * d, Q.y + Math.sin(a) * d, 1, 6, 60, 0.8); }); }
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, Q.x, Q.y) < (R + e.r) ** 2) rfx({ k: 'hkstun', x: e.x, y: e.y, e, life: 1 });
}

// ---------------------------------------------------------------- Muerte del gólem (ulti)
function goBurst(Q) {
  const x = Q.x, y = Q.y, R = 260;
  rfx({ k: 'gocore', x, y, o: Q, life: t3Mio(Q) ? 1.5 : 1.2 }); if (t3Mio(Q)) { game.flash = Math.max(game.flash || 0, 0.2); game.shake = Math.max(game.shake, 16); return; }
  rkGlow(x, y, 200, 0.4, GO_CORE); rkGlow(x, y, 360, 0.7, '20,140,130'); hkStar(x, y, 5, 0); hkCrater(x, y, 170, 6);
  rkRing(x, y, 20, R * 1.1, 0.6, 14, GO_CORE, 0); rkRing(x, y, 40, R * 1.4, 1.1, 6, HK_DUST, 0);
  for (let i = 0; i < (OPT.fx === 'bajo' ? 14 : 30); i++) { const a = Math.random() * TAU, v = rand(250, 620); rfx({ k: 'gochunk', x, y, z: 10, vz: rand(300, 600), g: 900, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.4, life: rand(1.2, 1.8), rot: Math.random() * TAU, vr: rand(-10, 10), s: rand(7, 14), seed: Math.random() * 9 }); }   // la roca del cuerpo sale volando
  hkDust(x, y, 10, 60, 340, 1.1);
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; rfx({ k: 'gobeam', x, y, a: a + rand(-0.1, 0.1), life: 0.45, L: rand(160, 280) }); }   // rayos de luz turquesa que salen por las grietas
  game.flash = Math.max(game.flash || 0, 0.35);
}
function goAssemble(al) { rfx({ k: 'goasm', x: al.x, y: al.y, o: al, life: 0.6 }); for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, d = rand(40, 70); rfx({ k: 'gofly', x: al.x + Math.cos(a) * d, y: al.y + Math.sin(a) * d, tx: al.x, ty: al.y, life: rand(0.35, 0.5), s: rand(4, 7), seed: Math.random() * 9 }); } }

// ---------------------------------------------------------------- piedra: dibujo de una lasca irregular
function goPilar(g, x, y, s, seed, a, luz) { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 1; if (!efPiedra(g, 0, 0, s, seed, 0, 1)) goRock(g, s, seed, '#a8a29e'); if (luz < 1) { g.globalAlpha = (1 - luz) * 0.9; g.drawImage(cdSoft('14,10,8'), -s, -s, s * 2, s * 2); } g.restore(); }
function goRock(g, s, seed, col) { if (efPiedra(g, 0, 0, s * 1.05, seed, seed * 1.7, g.globalAlpha)) return; g.fillStyle = col || '#78716c'; g.strokeStyle = '#1c1917'; g.lineWidth = 1.3; g.beginPath(); for (let k = 0; k < 6; k++) { const b = k / 6 * TAU, rr = s * (0.65 + 0.35 * Math.sin(k * 2.3 + seed)); g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,245,230,.22)'; g.beginPath(); g.arc(-s * 0.25, -s * 0.25, s * 0.35, 0, TAU); g.fill(); }

// ---------------------------------------------------------------- capas
function drawGolemGround(cx, cy) {
  const g = ctx;
  for (const al of allies) if (al.golemita && !al._go) { al._go = 1; goAssemble(al); }
  for (const o of RFX) if (o.k === 'gopillar' && o.t >= 0 && !(o._f3 && o._f3 === T3.f)) {   // pilares de piedra que salen del suelo (vista desde arriba: crecen, se ven sus caras y su sombra) y se hunden
    const f = o.t / o.life, up = f < 0.15 ? rkBack(f / 0.15) : f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, x = o.x - cx, y = o.y - cy, s = o.s * up, h = s * 1.1;
    if (s < 0.5) continue;
    g.save(); g.globalAlpha = 0.5; g.drawImage(cdSoft('10,8,6'), x - s * 1.2, y - s * 0.9, s * 3.4, s * 2.8); g.restore();
    for (let k = 0; k < 4; k++) { const q = k / 3; goPilar(g, x, y - h * (0.15 + 0.85 * q), s * (1.12 - 0.3 * q), o.seed + k * 0.6, o.a + k * 0.35, 0.55 + 0.45 * q); }   // tambores de roca apilados: los de abajo, en sombra
    if (f < 0.2) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f * 5; g.drawImage(rkGlowSpr(GO_CORE), x - 20, y - 20, 40, 40); g.restore(); }
  }
}
function drawGolemAir(cx, cy) {
  const g = ctx;
  for (const Q of players) if (Q.c.id === 'golem' && !Q.dead && Q.anim && Q.anim.k === 'estalla') {   // anticipación de la ulti: la luz se escapa por las grietas
    const pre = (game.t - Q.anim.s) / (Q.anim.d * Q.anim.h); if (pre < 0 || pre > 1) continue; const x = Q.x - cx, y = Q.y - cy, R = Q.r * 1.2;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4 + pre * 0.6; g.drawImage(rkGlowSpr(GO_CORE), x - R * (1.5 + pre * 2), y - R * (1.5 + pre * 2), R * (3 + pre * 4), R * (3 + pre * 4));
    g.strokeStyle = `rgb(${GO_CORE2})`; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3, L = R * (0.9 + pre * 1.6); g.globalAlpha = pre; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L * 0.5 + rand(-2, 2), y + Math.sin(a) * L * 0.5 + rand(-2, 2)); g.lineTo(x + Math.cos(a + 0.15) * L, y + Math.sin(a + 0.15) * L); g.stroke(); }
    g.restore(); game.shake = Math.max(game.shake, pre * 5);
    if (Math.random() < pre) hkRocks(Q.x, Q.y, 1, 80);
  }
  for (const o of RFX) { if (o._f3 && o._f3 === T3.f) continue;
    if (o.t < 0 || o.k.charCodeAt(0) !== 103 || o.k.charCodeAt(1) !== 111) continue;   // solo las 'go…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'gochunk') {
      if (o.z > 2) { const s = Math.max(0.3, 1 - o.z / 400); g.globalAlpha = 0.35 * s; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, o.s * s, o.s * 0.5 * s, 0, 0, TAU); g.fill(); }
      g.save(); g.globalAlpha = Math.min(1, (1 - f) * 4); g.translate(x, y - o.z); g.rotate(o.rot); goRock(g, o.s, o.seed); if (o.z > 20) { g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.6; g.strokeStyle = `rgb(${GO_CORE2})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-o.s * 0.4, 0); g.lineTo(o.s * 0.3, o.s * 0.2); g.stroke(); } g.restore();   // cada roca lleva un trozo de grieta encendida
    }
    else if (o.k === 'gobeam') { const L = o.L * rkOut(Math.min(1, f * 3)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.7; const gr = g.createLinearGradient(x, y, x + Math.cos(o.a) * L, y + Math.sin(o.a) * L); gr.addColorStop(0, `rgba(${GO_CORE2},1)`); gr.addColorStop(1, `rgba(${GO_CORE},0)`); g.strokeStyle = gr; g.lineWidth = 10 * (1 - f) + 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(o.a) * L, y + Math.sin(o.a) * L); g.stroke(); g.restore(); }
    else if (o.k === 'gocore') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, R = 30 + f * 20; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - f) * 0.9; g.drawImage(rkGlowSpr(GO_CORE), qx - R * 2, qy - R * 2, R * 4, R * 4); g.restore(); }
    else if (o.k === 'gofly') { const p = rkOut(f), px = o.x + (o.tx - o.x) * p - cx, py = o.y + (o.ty - o.y) * p - cy - Math.sin(p * Math.PI) * 20; g.save(); g.translate(px, py); g.rotate(f * 6 + o.seed); goRock(g, o.s, o.seed); g.restore(); }
    else if (o.k === 'goasm') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy; if (f > 0.6) { const k = (f - 0.6) / 0.4; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; g.drawImage(rkGlowSpr(GO_CORE), qx - 40, qy - 40, 80, 80); g.strokeStyle = '#fff'; g.lineWidth = 3; efCirc(g, qx, qy, 14 + k * 30); g.restore(); } }
    else if (o.k === 'gowhoosh') { if (o.t > 0.22) continue; const Q = P, f = o.t / 0.22, p = rkOut(f), R = 66, a1 = o.a + o.sw * 0.12, a0 = a1 + o.sw * (0.35 + 0.75 * p); g.save(); g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = '#e7e2da'; g.lineWidth = 15 * (1 - f) + 2; efCurvo(g, x, y, R, Math.min(a0, a1), Math.max(a0, a1)); g.restore(); }   // el aire que deja detrás el puño, por el lado del que viene
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha nueva: bloque de roca con musgo y grietas que laten de luz turquesa
function goPieza(i, x, y, r, s = 1) {   // hoja fx-golem (arte/coloso.py): 0 cuerpo, 1 cabeza, 2 puño
  const im = artGet('fx-golem'); if (!im) return false; const n = im.naturalHeight; ctx.save(); ctx.translate(x, y); if (s < 0) ctx.scale(1, -1); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, i * n, 0, n, n, -r * 2, -r * 2, r * 4, r * 4); ctx.restore(); return true;
}
function goLatido(x, y, R, t) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.16 + 0.12 * Math.sin(t * 2.5); ctx.drawImage(rkGlowSpr(GO_CORE), x - R, y - R, R * 2, R * 2); ctx.restore(); }   // la luz de dentro sube y baja
function goMusgo(g, x, y, R, sd) {   // cojín de musgo: mechones apretados, más claros por arriba a la izquierda
  const c = efEstHoja('musgo' + sd, 72, (q, H) => { for (let i = 0; i < 46; i++) { const a = srnd(i, sd) * TAU, d = Math.sqrt(srnd(i, sd + 1)) * H * 0.62 * (0.8 + 0.3 * Math.sin(a * 3 + sd)), X = Math.cos(a) * d, Y = Math.sin(a) * d, r = H * (0.13 + 0.1 * srnd(i, sd + 2)) * (1.15 - d / H * 0.6), l = clamp(0.5 - (X + Y) / H * 0.55 + (srnd(i, sd + 3) - 0.5) * 0.4, 0, 1); q.fillStyle = 'rgba(16,26,8,.5)'; q.beginPath(); q.arc(X + 1.5, Y + 2, r, 0, TAU); q.fill(); q.fillStyle = `rgb(${62 + 70 * l | 0},${92 + 78 * l | 0},${28 + 26 * l | 0})`; q.beginPath(); q.arc(X, Y, r, 0, TAU); q.fill(); } });
  g.drawImage(c, x - R * 1.35, y - R * 1.35, R * 2.7, R * 2.7);
}
HEROES.golem = { sinBola: true, head: '#78716c', suit: '#57534e', line: '#1c1917', fist: '#78716d',
  back(g) { const r = g.r; if (goPieza(0, 0, 0, r)) return; ctx.save(); ctx.translate(-r * 0.7, 0); goRock(ctx, r * 0.75, 2.2, '#57534e'); ctx.restore(); for (const s of [-1, 1]) { ctx.save(); ctx.translate(-r * 0.55, s * r * 0.75); goRock(ctx, r * 0.4, 1 + s, '#6b6560'); ctx.restore(); } },   // espalda de rocas
  pad(g, s) { const r = g.r; if (artGet('fx-golem')) return; ctx.save(); ctx.translate(-r * 0.12, s * r * 0.92); goRock(ctx, r * 0.52, 6.2 + s, '#6b6560'); ctx.restore(); },   // hombros de peñasco
  weapon(g) {   // puños de roca enormes con nudillos de piedra y una grieta encendida
    const r = g.r, b = g.rc * 10, sw = g.swing || 1;
    if (goPieza(0, 0, 0, r)) { goLatido(0, 0, r * 1.1, g.t); for (const s of [-1, 1]) if (HAND_BUSY !== 2 && HAND_BUSY * s <= 0) goPieza(2, r * 0.62 + (s === sw ? b : 0), s * r * 1.06, r * 0.95, s); return; }
    for (const s of [-1, 1]) { const fx = r * 0.55 + (s === sw ? b : 0), fy = s * r * 1.02; ctx.save(); ctx.translate(fx, fy); goRock(ctx, r * 0.46, 3 + s, '#78716c'); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${GO_CORE},${0.5 + 0.3 * Math.sin(g.t * 3 + s)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.05); ctx.lineTo(r * 0.05, r * 0.1); ctx.lineTo(r * 0.2, -r * 0.1); ctx.stroke(); ctx.restore(); }
  },
  top(g) {   // cabeza de un solo peñasco con lascas encima, cojines de musgo y grietas que laten
    const r = g.r, pulse = 0.55 + 0.35 * Math.sin(g.t * 2.5); if (artGet('fx-golem')) { ctx.save(); ctx.globalAlpha *= 0.55; ctx.drawImage(cdSoft('0,0,0'), -r * 1.35, -r * 1.25, r * 2.7, r * 2.7); ctx.restore(); }
    if (goPieza(1, r * 0.06, 0, r * 1.12)) { goLatido(-r * 0.2, 0, r * 0.7, g.t); return; } ctx.save(); goRock(ctx, r * 1.04, 0.7, '#8a847e'); for (const [x, y, s, sd] of [[-0.42, 0.42, 0.44, 5.3], [-0.38, -0.46, 0.4, 8.1], [0.24, 0, 0.5, 2.9]]) { ctx.save(); ctx.translate(r * x, r * y); goRock(ctx, r * s, sd, '#8a847e'); ctx.restore(); } ctx.restore();
    for (const [x, y, s, sd] of [[-0.62, -0.42, 0.34, 11], [-0.66, 0.4, 0.25, 23], [-0.12, 0.66, 0.17, 37]]) goMusgo(ctx, r * x, r * y, r * s, sd);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = ctx.lineJoin = 'round';
    for (const [w, a] of [[4, 0.35], [1.6, 1]]) { ctx.strokeStyle = `rgba(${w > 2 ? GO_CORE : GO_CORE2},${a * pulse})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-r * 0.82, -r * 0.08); ctx.lineTo(-r * 0.5, -r * 0.02); ctx.lineTo(-r * 0.3, -r * 0.16); ctx.lineTo(-r * 0.02, r * 0.02); ctx.lineTo(r * 0.2, -r * 0.1); ctx.moveTo(-r * 0.02, r * 0.02); ctx.lineTo(-r * 0.06, r * 0.28); ctx.lineTo(-r * 0.2, r * 0.5); ctx.moveTo(-r * 0.3, -r * 0.16); ctx.lineTo(-r * 0.2, -r * 0.42); ctx.lineTo(-r * 0.28, -r * 0.66); ctx.stroke(); } ctx.restore();
  },
  face(g) {   // ceño de piedra tallada y ojos turquesa hundidos
    const r = g.r; if (artGet('fx-golem')) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.5 + 0.2 * Math.sin(g.t * 2.5); for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr(GO_CORE), r * 0.86 - 11, s * r * 0.25 - 11, 22, 22); ctx.restore(); return; } ctx.save(); ctx.fillStyle = '#14110f'; ctx.beginPath(); ctx.moveTo(r * 0.44, -r * 0.62); ctx.quadraticCurveTo(r * 0.8, -r * 0.62, r * 0.84, -r * 0.36); ctx.quadraticCurveTo(r * 0.72, -r * 0.08, r * 0.7, 0); ctx.quadraticCurveTo(r * 0.72, r * 0.08, r * 0.84, r * 0.36); ctx.quadraticCurveTo(r * 0.8, r * 0.62, r * 0.44, r * 0.62); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) { ctx.globalAlpha = 0.8; ctx.drawImage(rkGlowSpr(GO_CORE), r * 0.74 - 9, s * r * 0.31 - 9, 18, 18); ctx.globalAlpha = 1; ctx.fillStyle = '#ccfbf1'; ctx.beginPath(); ctx.ellipse(r * 0.74, s * r * 0.31, r * 0.075, r * 0.15, s * 0.22, 0, TAU); ctx.fill(); } ctx.globalCompositeOperation = 'source-over';
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.42, s * r * 0.33); ctx.scale(0.5, 1); goRock(ctx, r * 0.38, 4.4 + s, '#8a847e'); ctx.restore(); } ctx.restore();
  }
};
