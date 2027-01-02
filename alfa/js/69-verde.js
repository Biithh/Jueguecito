'use strict';
// =============================================================== Bestia verde (Hulk): ficha nueva, enfado, puñetazos, Gran salto, roca y Aplauso de trueno
// Fuerza bruta vista desde arriba: todo lo que golpea revienta el suelo. Cráteres con grietas en relieve, cascotes con
// altura y sombra, polvo que rueda, ondas en capas y temblor. El enfado se ve: aura verde que crece, vapor por la
// cabeza, ojos que brillan y grietas al pisar. Técnicas de NOTAS-REY-HIELO.md (capas, altura falsa, anticipación,
// ciclo de vida, huellas en el suelo). Solo visual: el daño y los tiempos no cambian.

const HK_G = '74,222,128', HK_GL = '187,247,208', HK_DUST = '168,154,130', HK_W = '255,255,255';

// ---------------------------------------------------------------- sprites
function hkDustSpr() { return rkSpr('hkdust', 96, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(176,160,134,.8)'); gr.addColorStop(0.55, 'rgba(140,126,104,.38)'); gr.addColorStop(1, 'rgba(120,108,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
function hkCraterSpr(v) {   // cráter con grietas en relieve (4 variantes)
  return rkSpr('hkcr' + v, 256, (g, S) => {
    const c = S / 2, R = S * 0.46; let s = v * 97 + 13; const rn = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    let gr = g.createRadialGradient(c, c, 0, c, c, R * 0.55); gr.addColorStop(0, 'rgba(10,8,6,.75)'); gr.addColorStop(0.7, 'rgba(25,20,16,.45)'); gr.addColorStop(1, 'rgba(25,20,16,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S);   // hundimiento
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {   // grietas radiales con ramas: línea oscura y otra clara al lado (relieve)
      let a = i / 11 * TAU + rn() * 0.4, x = c + Math.cos(a) * R * 0.12, y = c + Math.sin(a) * R * 0.12; const pts = [[x, y]], L = R * (0.6 + rn() * 0.4);
      for (let k = 0; k < 6; k++) { a += (rn() - 0.5) * 0.6; x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; pts.push([x, y]); }
      for (const [col, w, ox] of [['rgba(255,240,210,.35)', 2.2, 1.2], ['rgba(8,6,4,.85)', 3.2 * (1 - i % 3 * 0.2), 0]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(p[0] + ox, p[1] + ox) : g.moveTo(p[0] + ox, p[1] + ox)); g.stroke(); }
      if (rn() < 0.7) { const p = pts[3], b = a + (rn() < 0.5 ? 0.8 : -0.8); g.strokeStyle = 'rgba(8,6,4,.7)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + Math.cos(b) * L * 0.3, p[1] + Math.sin(b) * L * 0.3); g.stroke(); }
    }
    for (let i = 0; i < 18; i++) { const a = rn() * TAU, d = R * (0.3 + rn() * 0.4), w = 3 + rn() * 7; g.fillStyle = rn() < 0.5 ? 'rgba(87,83,78,.9)' : 'rgba(120,113,108,.9)'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 5; k++) { const b = k / 5 * TAU, rr = w * (0.6 + rn() * 0.5); g.lineTo(c + Math.cos(a) * d + Math.cos(b) * rr, c + Math.sin(a) * d + Math.sin(b) * rr); } g.closePath(); g.fill(); g.stroke(); }   // cascotes sueltos
    g.strokeStyle = 'rgba(255,235,200,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(c - 2, c - 2, R * 0.33, Math.PI * 0.9, Math.PI * 1.7); g.stroke();   // borde iluminado
  });
}
function hkConeSpr() {   // suelo arrancado por el aplauso (cono hacia +x)
  return rkSpr('hkcone', 512, (g, S) => {
    let s = 7; const rn = () => ((s = (s * 9301 + 49297) % 233280) / 233280), c = S / 2; g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const b = (rn() - 0.5) * 1.35, d = S * (0.03 + rn() * 0.36), q = S * (0.03 + rn() * 0.05), x = c + Math.cos(b) * d, y = c + Math.sin(b) * d, gr = g.createRadialGradient(x, y, 0, x, y, q * 1.6); gr.addColorStop(0, 'rgba(38,26,16,.34)'); gr.addColorStop(1, 'rgba(38,26,16,0)'); g.fillStyle = gr; g.fillRect(x - q * 2, y - q * 2, q * 4, q * 4); }   // tierra removida, sin borde
    for (let i = 0; i < 6; i++) {
      const a1 = (i / 5 - 0.5) * 1.15; let a = a1 + (rn() - 0.5) * 0.12, x = c + Math.cos(a) * 20, y = c + Math.sin(a) * 20; const pts = [[x, y]], L = S * (0.19 + rn() * 0.2);
      for (let k = 0; k < 8; k++) { a += (rn() - 0.5) * 0.5 - (a - a1) * 0.45; x += Math.cos(a) * L / 8; y += Math.sin(a) * L / 8; pts.push([x, y]); }
      efFisura(g, pts, 11 - (i % 3) * 2, 0.97, i * 17);
    }
  });
}

// ---------------------------------------------------------------- partículas propias: cascotes con altura, polvo, estrella, onda, texto
function hkRocks(x, y, n, sp, a0, spread, big) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = sp * rand(0.4, 1.1); rfx({ k: 'hkrock', x, y, z: 4, vz: rand(150, big ? 420 : 300), g: 950, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.35, life: rand(0.9, 1.4), rot: Math.random() * TAU, vr: rand(-12, 12), s: rand(3, big ? 9 : 6), c: Math.random() < 0.5 ? '#57534e' : '#78716c', seed: Math.random() * 9 }); } }
function hkDust(x, y, n, R, sp, life) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.3, 0.3), d = rand(0.3, 1) * R; rfx({ k: 'hkdust', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: Math.cos(a) * sp * rand(0.5, 1), vy: Math.sin(a) * sp * rand(0.5, 1), drag: 0.12, life: (life || 1) * rand(0.8, 1.3), s: rand(26, 44) }); } }
function hkStar(x, y, s, a) { rfx({ k: 'hkstar', x, y, s, a: a || 0, life: 0.22 }); }
function hkText(x, y, txt, s, col, line) { rfx({ k: 'hktxt', x, y, txt, s, col, line, life: 0.9 }); }
function hkCrater(x, y, r, life) { kfx({ k: 'hkcrater', pj: P && P.c ? P.c.id : '', x, y, r, life: life || 4, v: Math.floor(Math.random() * 4), rot: Math.random() * TAU }); }

// ---------------------------------------------------------------- puñetazos (básico)
function hkPunch(hits) {
  const a = P.angle, sw = P.swing || 1, fx = P.x + Math.cos(a) * (P.r + 30) - Math.sin(a) * sw * 8, fy = P.y + Math.sin(a) * (P.r + 30) + Math.cos(a) * sw * 8;
  rfx({ k: 'hkwhoosh', x: P.x, y: P.y, a, sw, life: 0.16 });
  if (!hits.length) return;
  const ira = (P.ira || 0) / 100;
  for (const e of hits) {
    const ex = e.x - Math.cos(a) * e.r * 0.7, ey = e.y - Math.sin(a) * e.r * 0.7;
    hkStar(ex, ey, 1 + ira * 0.5, a); rkGlow(ex, ey, 50, 0.14, HK_GL); rfx({ k: 'hkarc', x: ex, y: ey, a, life: 0.28, s: 1 + ira * 0.4 });
    hkRocks(e.x, e.y, 3, 160, a, 0.7); hkDust(e.x, e.y, 2, 10, 70, 0.6);
  }
  game.shake = Math.max(game.shake, 4 + ira * 4);
}

// ---------------------------------------------------------------- Gran salto (habilidad): despegue, vuelo y aterrizaje
function hkTakeoff(Q) { hkCrater(Q.x, Q.y, 46, 2.5); hkDust(Q.x, Q.y, 8, 20, 140, 0.8); hkRocks(Q.x, Q.y, 8, 140); rkRing(Q.x, Q.y, 10, 70, 0.3, 4, HK_DUST, 0); game.shake = Math.max(game.shake, 6); }
function hkLand(Q) {
  const x = Q.x, y = Q.y, R = 215;
  hkCrater(x, y, 125, 4.5);
  rkGlow(x, y, 160, 0.25, HK_W); rkGlow(x, y, 240, 0.45, HK_G); hkStar(x, y, 3.2, Q.angle);
  rkRing(x, y, 20, R, 0.22, 6, HK_W, 0); rkRing(x, y, 14, R * 1.05, 0.42, 12, HK_G, 0); rkRing(x, y, 30, R * 1.25, 0.9, 5, HK_DUST, 0);
  hkRocks(x, y, 26, 320, undefined, 0, true); hkDust(x, y, 16, R * 0.5, 220, 1.3);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) { hkDust(e.x, e.y, 1, 4, 40, 0.6); rfx({ k: 'hkstun', x: e.x, y: e.y, e, life: 1.3 }); }
  later(0.12, () => hkText(x, y - 128, '¡APLASTAR!', 1.3)); game.flash = Math.max(game.flash || 0, 0.18);
}
function hkJumpDraw(Q, x, y, c, a) {   // en el aire: sube alto, crece, su sombra se queda en el suelo; anticipación de la caída
  const f = 1 - Q.jump.t / Q.jump.total, h = Math.sin(f * Math.PI) * 170, sc = 1 + h / 230, g = ctx;
  g.save(); g.globalAlpha = 0.25 + 0.3 * f; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 6, 22 + f * 12 - h * 0.04, 11 + f * 6 - h * 0.02, 0, 0, TAU); g.fill();
  if (f > 0.55) { g.globalAlpha = (f - 0.55) * 1.6; g.strokeStyle = `rgba(${HK_G},.9)`; g.lineWidth = 2;  efAlcance(g, x, y, 215 * (1.2 - f * 0.2)); }   // aviso: dónde va a caer
  g.restore();
  if (f < 0.5) for (let k = 0; k < 3; k++) { const ox = rand(-14, 14); g.globalAlpha = 0.35; g.strokeStyle = '#e5e7eb'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + ox, y - h + 20); g.lineTo(x + ox, y - h + 40 + rand(0, 20)); g.stroke(); g.globalAlpha = 1; }   // líneas de velocidad al subir
  drawAvatar(c, x, y - h, a, { pl: Q, t: game.t, recoil: Q.recoil, scale: sc * (1 + (Q.ira || 0) / 500), noShadow: true, swing: Q.swing });
}

// ---------------------------------------------------------------- Lanzar roca (C)
function hkRip() { const a = P.angle, x = P.x + Math.cos(a) * 30, y = P.y + Math.sin(a) * 30; hkCrater(x, y, 40, 3); hkRocks(x, y, 8, 160); hkDust(x, y, 5, 14, 90, 0.8); game.shake = Math.max(game.shake, 5); }
function drawHkBoulder(b, x, y) {   // trozo de suelo arrancado: alto en el aire, con sombra en el suelo y tierra que cae
  const g = ctx, f = b._l0 ? 1 - b.life / b._l0 : (b._l0 = b.life, 0), h = 10 + Math.sin(Math.min(1, f * 1.6) * Math.PI) * 40, R = b.r * 1.5;
  if (artGet('fx-lanza')) { g.save(); g.globalAlpha = 0.5 - h * 0.004; g.drawImage(cdSoft('0,0,0'), x - R * 1.35 + h * 0.3, y - R * 1.1 + h * 0.5, R * 2.7, R * 2.4); g.restore(); const q = b.o || P; if (q && q.c && q.c.id === 'golem' && !q.c.skin && artGet('fx-p-golem')) acPieza('fx-p-golem', 4, 6, x, y - h * 0.5, R * 0.8 * (1 + h / 150), game.t * 5); else efPieza(g, 9, x, y - h * 0.5, R * 2.5 * (1 + h / 150), game.t * 5 + (b.seed || 0), 1, 0); if (Math.random() < 0.5) rfx({ k: 'hkrock', x: b.x + rand(-R, R) * 0.5, y: b.y, z: h, vz: 0, g: 600, vx: rand(-30, 30), vy: rand(-30, 30), drag: 0.5, life: 0.6, rot: 0, vr: 6, s: rand(2, 4), c: '#57534e', seed: 1 }); return; }
  g.globalAlpha = 0.35; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y + 4, R * 0.9, R * 0.45, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.save(); g.translate(x, y - h); g.rotate(game.t * 5 + (b.seed || 0));
  g.fillStyle = '#57534e'; g.strokeStyle = '#1c1917'; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, rr = R * (0.75 + 0.25 * Math.sin(k * 2.7 + 1)); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#78716c'; g.beginPath(); g.ellipse(-R * 0.2, -R * 0.25, R * 0.5, R * 0.32, -0.5, 0, TAU); g.fill();
  g.fillStyle = '#3f6212'; g.beginPath(); g.ellipse(R * 0.25, R * 0.2, R * 0.35, R * 0.2, 0.4, 0, TAU); g.fill();   // trozo de hierba/asfalto pegado
  g.strokeStyle = 'rgba(28,25,23,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-R * 0.5, R * 0.1); g.lineTo(0, -R * 0.05); g.lineTo(R * 0.3, -R * 0.45); g.stroke();
  g.restore();
  if (Math.random() < 0.5) rfx({ k: 'hkrock', x: b.x + rand(-R, R) * 0.5, y: b.y, z: h, vz: 0, g: 600, vx: rand(-30, 30), vy: rand(-30, 30), drag: 0.5, life: 0.6, rot: 0, vr: 6, s: rand(2, 4), c: '#57534e', seed: 1 });
}
function hkRockHit(b, e) { if (b._hk) return; b._hk = 1; if (t3Mio(b.o || P)) { rfx({ k: 'hkstar', x: e.x, y: e.y, s: 1.1, a: Math.atan2(b.vy, b.vx), life: 0.24 }); game.shake = Math.max(game.shake, 5); return; } hkCrater(e.x, e.y, 70, 3); hkRocks(e.x, e.y, 14, 260, undefined, 0, true); hkDust(e.x, e.y, 8, 30, 150, 1); rkGlow(e.x, e.y, 90, 0.2, HK_W); game.shake = Math.max(game.shake, 9); }

// ---------------------------------------------------------------- Aplauso de trueno (ulti)
function hkClap(Q) {
  const a = Q.angle, hx = Q.x + Math.cos(a) * 30, hy = Q.y + Math.sin(a) * 30, R = 430;
  rkGlow(hx, hy, 220, 0.35, HK_W); rkGlow(hx, hy, 340, 0.6, HK_G); hkStar(hx, hy, 4.5, a); hkText(hx, hy - 60, '¡¡CLAP!!', 1.8);
  rfx({ k: 'hkwave', x: hx, y: hy, a, R, life: 0.6 }); rfx({ k: 'hkwave', x: hx, y: hy, a, R: R * 0.8, life: 0.8, slow: 1 });
  kfx({ k: 'hkcone', x: hx, y: hy, a, R, life: 4 }); rfx({ k: 'emlente', x: hx, y: hy, a, arc: 1.5, R: R * 1.05, life: 0.5, w: 60 });
  rkRing(hx, hy, 10, 120, 0.25, 8, HK_W, 0);
  for (let i = 1; i <= 7; i++) { const d = i / 7 * R; later(d / 1200, () => { for (let k = -2; k <= 2; k++) { const aa = a + k * 0.18 + rand(-0.06, 0.06), px = hx + Math.cos(aa) * d, py = hy + Math.sin(aa) * d; hkRocks(px, py, 2, 180, aa, 0.5, i > 3); if (k % 2 === 0) hkDust(px, py, 1, 6, 120, 1.1); } }); }   // el suelo salta conforme pasa la onda
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - Q.x, dy = e.y - Q.y; if (dx * dx + dy * dy > (R + e.r) ** 2 || Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a))) > 0.95) continue; rfx({ k: 'hktrail', x: e.x, y: e.y, e, life: 0.7 }); rfx({ k: 'hkstun', x: e.x, y: e.y, e, life: 2 }); }   // los mobs salen volando dejando polvo
  for (let i = 0; i < (OPT.fx === 'bajo' ? 12 : 26); i++) { const aa = a + rand(-0.8, 0.8), v = rand(500, 820); rfx({ k: 'hkdust', x: hx + Math.cos(aa) * 30, y: hy + Math.sin(aa) * 30, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, drag: 0.12, life: rand(0.9, 1.4), s: rand(40, 64) }); }   // pared de polvo que avanza con la onda
  game.flash = Math.max(game.flash || 0, 0.35);
}
function hkClapCharge(Q, cx, cy) {   // antes de la palmada: energía verde que se junta entre las manos abiertas y polvo que se aspira
  const A = Q.anim; if (!A || A.k !== 'clap') return; const el = game.t - A.s, pre = el / (A.d * A.h); if (pre >= 1 || pre < 0) return;
  const r = Q.r * 1.2, k = pre < 0.85 ? rkOut(pre / 0.85) : 1, hy = r * (1.0 + 1.9 * k), hx = r * (0.9 - 0.7 * k), ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), g = ctx;
  const P1 = [Q.x + ca * hx - sa * hy - cx, Q.y + sa * hx + ca * hy - cy], P2 = [Q.x + ca * hx + sa * hy - cx, Q.y + sa * hx - ca * hy - cy];
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const p of [P1, P2]) { const R = 14 + pre * 26; g.globalAlpha = 0.4 + pre * 0.5; g.drawImage(rkGlowSpr(HK_G), p[0] - R, p[1] - R, R * 2, R * 2); }
  if (pre > 0.3) { g.globalAlpha = (pre - 0.3) * 1.2; g.strokeStyle = `rgb(${HK_GL})`; g.lineWidth = 2; g.beginPath(); g.moveTo(P1[0], P1[1]); for (let i = 1; i < 8; i++) { const q = i / 8; g.lineTo(P1[0] + (P2[0] - P1[0]) * q + rand(-8, 8), P1[1] + (P2[1] - P1[1]) * q + rand(-8, 8)); } g.lineTo(P2[0], P2[1]); g.stroke(); }   // chispazo entre las manos
  g.restore();
  if (Math.random() < 0.6) { const a = Math.random() * TAU, d = rand(120, 200); rfx({ k: 'hkdust', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: -Math.cos(a) * d * 1.6, vy: -Math.sin(a) * d * 1.6, drag: 0.5, life: 0.5, s: rand(18, 28) }); }
  game.shake = Math.max(game.shake, pre * 4);
}

// ---------------------------------------------------------------- capas
function drawVerdeGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) {
    if (o.k !== 'hkcrater' && o.k !== 'hkcone' && o.k !== 'hkstep') continue;
    const f = o.t / o.life, al = Math.min(1, o.t / 0.06) * (f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1), x = o.x - cx, y = o.y - cy;
    if (o.k === 'hkcrater') { if (artGet('fx-grieta')) { if (!zones.some(z => z.type === 'cracks' && Math.abs(z.x - o.x) + Math.abs(z.y - o.y) < 40)) efGrietaDe({ c: { id: o.pj } }, g, x, y, o.r * 1.1, al, o.rot, Math.min(1, o.t / 0.14)); continue; } const s = o.r * 2 * (o.t < 0.12 ? 0.7 + rkBack(o.t / 0.12) * 0.3 : 1); g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(o.rot); g.drawImage(hkCraterSpr(o.v), -s / 2, -s / 2, s, s); g.restore(); }
    else if (o.k === 'hkcone') { const grow = rkOut(Math.min(1, o.t / 0.35)), S = o.R * 2.1; g.save(); efSinMuros(g, x, y, o.R * 1.1); g.globalAlpha = al; g.translate(x, y); g.rotate(o.a); g.beginPath(); g.arc(0, 0, o.R * grow * 1.05, 0, TAU); g.clip(); g.drawImage(hkConeSpr(), -S / 2, -S / 2, S, S); const lw = OPT.fx === 'bajo' ? 8 : 20; for (let i = 0; i < lw; i++) { const b = (srnd(i, 3031) - 0.5) * 1.5, d = o.R * (0.12 + 0.86 * Math.sqrt(srnd(i, 3032))) * grow; efPiedra(g, Math.cos(b) * d, Math.sin(b) * d, 5 + 12 * srnd(i, 3033) * (1 - d / o.R * 0.5), i, i * 1.7 + grow * 4, 1); } g.restore(); }
    else if (o.k === 'hkstep') { g.save(); g.globalAlpha = al * 0.8; g.translate(x, y); g.rotate(o.rot); g.drawImage(hkCraterSpr(o.v), -14, -14, 28, 28); g.restore(); }
  }
  for (const Q of players) {
    if (Q.c.id !== 'verde' || Q.dead) continue;
    const ira = (Q.ira || 0) / 100, x = Q.x - cx, y = Q.y - cy;
    if (Q.jump && !Q._hkJ) { Q._hkJ = 1; hkTakeoff(Q); }
    if (!Q.jump && Q._hkJ) { Q._hkJ = 0; hkLand(Q); }
    if (ira > 0.25) { g.save(); g.globalCompositeOperation = 'lighter'; const R = Q.r * (2.2 + ira * 1.6) * (1 + 0.06 * Math.sin(game.t * (6 + ira * 10))); g.globalAlpha = 0.16 + ira * 0.3; g.drawImage(rkGlowSpr(HK_G), x - R, y - R, R * 2, R * 2); g.restore(); }   // aura del enfado
    if (ira > 0.8 && Q.moving) { Q._hkS = (Q._hkS || 0) + 1; if (Q._hkS % 14 === 0) { kfx({ k: 'hkstep', x: Q.x + rand(-8, 8), y: Q.y + rand(-8, 8), life: 1.6, v: Q._hkS % 4, rot: Math.random() * TAU }); hkDust(Q.x, Q.y, 1, 6, 40, 0.6); } }   // el suelo cede al pisar
  }
  g.globalAlpha = 1;
}
function drawVerdeAir(cx, cy) {
  const g = ctx;
  for (const Q of players) {
    if (Q.c.id !== 'verde' || Q.dead) continue;
    hkClapCharge(Q, cx, cy);
    const ira = (Q.ira || 0) / 100;
    if (ira > 0.5 && Math.random() < (ira - 0.4) * 0.5) rfx({ k: 'hksteam', x: Q.x + rand(-8, 8), y: Q.y - Q.r * 0.6, vx: rand(-15, 15), vy: rand(-55, -35), life: rand(0.6, 0.9), s: rand(8, 13) });   // vapor del enfado
    if (ira > 0.3 && Math.random() < ira * 0.35) { const a = Math.random() * TAU, d = Q.r * rand(1.2, 1.9); rfx({ k: 'hkember', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: 0, vy: rand(-60, -30), life: rand(0.4, 0.7) }); }
  }
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 104 || o.k.charCodeAt(1) !== 107) continue;   // solo las 'hk…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'hkrock') {
      if (o.z > 2) { const s = Math.max(0.3, 1 - o.z / 260); g.globalAlpha = 0.3 * s; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, o.s * s, o.s * 0.5 * s, 0, 0, TAU); g.fill(); }
      if (efPiedra(g, x, y - o.z, o.s * 1.25, o.seed * 7, o.rot, Math.min(1, (1 - f) * 4))) continue;
      g.save(); g.globalAlpha = Math.min(1, (1 - f) * 4); g.translate(x, y - o.z); g.rotate(o.rot); g.fillStyle = o.c; g.strokeStyle = '#1c1917'; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k < 5; k++) { const b = k / 5 * TAU, rr = o.s * (0.65 + 0.35 * Math.sin(k * 2.1 + o.seed)); g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); } g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,245,230,.25)'; g.beginPath(); g.arc(-o.s * 0.25, -o.s * 0.25, o.s * 0.35, 0, TAU); g.fill(); g.restore();
    }
    else if (o.k === 'hkdust') { const s = o.s * (0.6 + f * 0.9); g.globalAlpha = 0.55 * (1 - f) * Math.min(1, f * 8); efVol(g, null, x - s, y - s, s * 2, s * 2); }
    else if (o.k === 'hksteam') { const s = o.s * (0.6 + f); g.globalAlpha = 0.35 * Math.sin(f * Math.PI); g.drawImage(rkGlowSpr('226,232,240'), x - s, y - s, s * 2, s * 2); }
    else if (o.k === 'hkember') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI); g.drawImage(rkGlowSpr(HK_G), x - 5, y - 5, 10, 10); g.restore(); }
    else if (o.k === 'hkstar') {   // estrella de impacto: pinchos blancos con corona verde
      const sc = o.s * (0.6 + rkOut(f) * 0.8), al = 1 - f; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(o.a);
      for (const [col, k] of [[HK_G, 1.5], [HK_W, 1]]) { g.globalAlpha = al * (k > 1 ? 0.6 : 1); g.fillStyle = `rgb(${col})`; g.beginPath(); for (let i = 0; i < 16; i++) { const b = i / 16 * TAU, rr = (i % 2 ? 4 : i % 4 ? 13 : 22) * sc * k; g.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); } g.closePath(); g.fill(); }
      g.restore();
    }
    else if (o.k === 'hkarc') { const R = 14 + rkOut(f) * 30 * o.s; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${HK_GL})`; g.lineWidth = 4 * (1 - f) + 1; g.beginPath(); g.arc(x, y, R, o.a - 0.9, o.a + 0.9); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, R * 0.8, o.a - 0.6, o.a + 0.6); g.stroke(); g.restore(); }
    else if (o.k === 'hkwhoosh') { const Q = P, p = rkOut(f), a0 = o.a - o.sw * 0.9 + o.sw * 1.6 * p, R = 62; g.save(); g.globalAlpha = 0.45 * (1 - f); g.strokeStyle = '#e5e7eb'; g.lineWidth = 10 * (1 - f) + 2; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, R, Math.min(o.a - o.sw * 0.9, a0), Math.max(o.a - o.sw * 0.9, a0)); g.stroke(); g.restore(); }
    else if (o.k === 'hktrail') { const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } if (Math.random() < 0.8) rfx({ k: 'hkdust', x: e.x + rand(-4, 4), y: e.y + rand(-4, 4), vx: 0, vy: 0, life: 0.5, s: rand(14, 22) }); if (Math.random() < 0.3) hkRocks(e.x, e.y, 1, 60); }
    else if (o.k === 'hkstun') { const e = o.e; if (!e || e.dead) { o.t = o.life; continue; } if (!(e.stun > 0)) efAturde(g, e.x - cx, e.y - cy - e.r + 3); g.globalAlpha = 1; }
    else if (o.k === 'hkwave') {   // frentes de onda del aplauso, en cono
      const g2 = g, p = rkOut(f), al = 1 - f; g2.save(); g2.lineCap = 'round';
      for (let k = 0; k < (o.slow ? 2 : 4); k++) { const R = o.R * clamp(p * 1.1 - k * 0.1, 0, 1); if (R < 10) continue; const sp = 0.85 - k * 0.05;
        g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 0.18 * al; g2.strokeStyle = '#000'; g2.lineWidth = 26 - k * 4; g2.beginPath(); g2.arc(x, y, Math.max(0, R - 12), o.a - sp, o.a + sp); g2.stroke();   // banda oscura detrás (presión)
        g2.globalCompositeOperation = 'lighter'; g2.globalAlpha = (o.slow ? 0.35 : 0.8) * al * (1 - k * 0.18); g2.strokeStyle = `rgb(${HK_G})`; g2.lineWidth = 18 - k * 3; g2.beginPath(); g2.arc(x, y, R, o.a - sp, o.a + sp); g2.stroke();
        g2.strokeStyle = '#fff'; g2.lineWidth = 5 - k; g2.beginPath(); g2.arc(x, y, R + 3, o.a - sp * 0.9, o.a + sp * 0.9); g2.stroke(); }
      if (!o.slow) { g2.globalAlpha = 0.5 * al; g2.strokeStyle = `rgb(${HK_GL})`; g2.lineWidth = 2; for (let i = 0; i < 14; i++) { const b = o.a + (i / 13 - 0.5) * 1.6, r0 = o.R * p * 0.4, r1 = o.R * p * 0.95; g2.beginPath(); g2.moveTo(x + Math.cos(b) * r0, y + Math.sin(b) * r0); g2.lineTo(x + Math.cos(b) * r1, y + Math.sin(b) * r1); g2.stroke(); } }   // líneas de velocidad
      g2.restore();
    }
    else if (o.k === 'hktxt') { const sc = (f < 0.15 ? rkBack(f / 0.15) : 1) * o.s, al = f > 0.65 ? 1 - (f - 0.65) / 0.35 : 1; g.save(); g.translate(x + (f < 0.3 ? rand(-2, 2) : 0), y - f * 14); g.scale(sc, sc); g.rotate(-0.08); g.globalAlpha = al; g.font = '900 24px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = o.line || '#052e16'; g.strokeText(o.txt, 0, 0); g.fillStyle = o.col || '#bbf7d0'; g.fillText(o.txt, 0, 0); g.textBaseline = 'alphabetic'; g.restore(); }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- ficha nueva: espalda y hombros enormes, cabeza pequeña delante
function hkPelo(g) {   // melena corta y revuelta: tres vueltas de mechones que salen de la coronilla, cada uno con su cara a la luz
  const r = g.r, [lx, ly] = fqLuz(g), ox = -r * 0.22, run = g.V ? g.V.run || 0 : 0;
  ctx.save(); ctx.lineJoin = 'round'; hell(-r * 0.24, 0, r * 0.66, r * 0.82, 0, '#0d0e13');
  for (const [n, R0, L, W, sal] of [[17, 0.5, 0.64, 0.3, 0], [12, 0.24, 0.6, 0.3, 40], [7, 0.02, 0.46, 0.27, 80]]) for (let i = 0; i < n; i++) {
    const a = (i + 0.5 * (sal ? 1 : 0)) / n * TAU + (srnd(i, sal + 3) - 0.5) * 0.3, de = Math.cos(a) > 0.2, l = r * L * (0.82 + 0.36 * srnd(i, sal + 5)) * (de ? 0.72 : 1 + run * 0.08), c = Math.cos(a), q = Math.sin(a), cv = (srnd(i, sal + 7) > 0.5 ? 1 : -1) * 0.3, X = ox + c * r * R0, Y = q * r * R0 * 1.16, TX = X + Math.cos(a + cv * 0.5) * l, TY = Y + Math.sin(a + cv * 0.5) * l, w = r * W * 0.62, nx = -q * w, ny = c * w, mx = (X + TX) / 2 - q * cv * l * -0.35, my = (Y + TY) / 2 + c * cv * l * -0.35, li = clamp(0.42 + 0.5 * (c * lx + q * ly) + (srnd(i, sal + 9) - 0.5) * 0.24, 0, 1);
    ctx.beginPath(); ctx.moveTo(X + nx, Y + ny); ctx.quadraticCurveTo(mx + nx, my + ny, TX, TY); ctx.quadraticCurveTo(mx - nx, my - ny, X - nx, Y - ny); ctx.closePath(); ctx.fillStyle = gzMix('#14161d', '#454b5e', li); ctx.fill(); ctx.strokeStyle = '#040507'; ctx.lineWidth = sal ? 0.9 : 1.5; ctx.stroke();
    const e = -q * lx + c * ly > 0 ? 0.42 : -0.42; ctx.strokeStyle = `rgba(150,162,196,${0.12 + 0.5 * li})`; ctx.lineWidth = r * 0.045; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X + nx * e + c * l * 0.15, Y + ny * e + q * l * 0.15); ctx.quadraticCurveTo(mx + nx * e, my + ny * e, X + (TX - X) * 0.78, Y + (TY - Y) * 0.78); ctx.stroke();
  }
  ctx.restore();
}
HEROES.verde = { head: '#22c55e', suit: '#16a34a', line: '#052e16', fist: '#22c55e',
  back(g) {   // espalda ancha que asoma por detrás de los hombros
    const r = g.r, [lx, ly] = fqLuz(g); hell(-r * 0.55, 0, r * 0.75, r * 1.3, 0, dvBola(-r * 0.5, 0, r * 1.3, lx, ly, ['#52cf7a', '#1c9147', '#0f6530', '#063a1a']), '#052e16', 2); ctx.strokeStyle = 'rgba(4,46,22,.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-r * 1.25, 0); ctx.lineTo(-r * 0.7, 0); for (const s of [-1, 1]) { ctx.moveTo(-r * 1.16, s * r * 0.42); ctx.quadraticCurveTo(-r * 0.9, s * r * 0.62, -r * 0.62, s * r * 0.56); } ctx.stroke();   // surco y omóplatos
  },
  weapon(g) {   // antebrazos gruesos y puños enormes a los lados; el del golpe sale disparado hacia delante
    const r = g.r, pun = Math.min(1, g.rc) * r * 1.1, sw = g.swing || 1, [lx, ly] = fqLuz(g);
    for (const s of [-1, 1]) { if (HAND_BUSY === 2 || HAND_BUSY === s) continue; const ext = s === sw ? pun : 0, fx = r * 0.7 + ext, fy = s * r * (1.08 - ext / r * 0.55);
      ctx.lineCap = 'round'; ctx.strokeStyle = '#052e16'; ctx.lineWidth = r * 0.66; ctx.beginPath(); ctx.moveTo(-r * 0.05, s * r * 0.95); ctx.lineTo(fx - r * 0.15, fy); ctx.stroke();
      ctx.strokeStyle = '#16a34a'; ctx.lineWidth = r * 0.52; ctx.stroke();
      hell(fx, fy, r * 0.5, r * 0.44, 0, dvBola(fx, fy, r * 0.5, lx, ly, ['#8ff0ac', '#2fcf68', '#17964a', '#0a5a2a']), '#052e16', 2);
      for (let k = 0; k < 4; k++) hcirc(fx + r * 0.34, fy + (k - 1.5) * r * 0.2, r * 0.11, '#4ade80', '#052e16', 1);   // nudillos
      ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(fx - r * 0.12, fy - r * 0.16, r * 0.2, r * 0.1, -0.5, 0, TAU); ctx.fill(); }
  },
  top(g) { hkPelo(g); },   // melena negra revuelta, a mechones
  face(g) {
    const r = g.r, ira = (g.o.pl ? g.o.pl.ira : g.o.ira) || 0, mad = ira > 50;
    if (mad) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.45 + ira / 300; for (const s of [-1, 1]) ctx.drawImage(rkGlowSpr(HK_G), r * 0.68 - 8, s * r * 0.3 - 8, 16, 16); ctx.restore(); }
    fnEyes(g, { col: mad ? '#d9f99d' : '#5b8f1c', fwd: 0.7, size: 0.86, angry: mad ? 0.62 : 0.4, bw: 3, brow: '#0d0e13' }); ctx.strokeStyle = 'rgba(5,46,22,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(r * 0.56, -r * 0.07); ctx.lineTo(r * 0.7, -r * 0.05); ctx.moveTo(r * 0.56, r * 0.07); ctx.lineTo(r * 0.7, r * 0.05); ctx.stroke();   // ceño
    if (ira > 70) hrect(r * 0.84, -r * 0.22, 2.6, r * 0.44, '#f8fafc', '#052e16', 0.8, 1);   // dientes apretados
  } };
