'use strict';
// =============================================================== Mapache (Rigby): golpes, puñetazo de la muerte, combo y nube de pelea
// Estética de Historias Corrientes: pelea de dibujo animado. Marrón y naranja, polvo, puños, estrellas y palabras de
// cómic. El puñetazo de la muerte se carga con el brazo dando vueltas como un molinillo. Solo visual (RFX y KFX).

const MP_OR = '251,146,60', MP_RED = '239,68,68';
const MP_WORDS = ['¡PUM!', '¡ZAS!', '¡PAF!', '¡TOMA!', '¡CATAPLÁN!'];
function mpWord(x, y) { rfx({ k: 'mpword', x, y, life: 0.6, w: MP_WORDS[Math.floor(Math.random() * MP_WORDS.length)], rot: rand(-0.3, 0.3) }); }

// ---------------------------------------------------------------- 1) GOLPES
function mpPunchFx(s) {
  if (s._mp) return; s._mp = true; const R = s.range + 12;
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    jkPow(e.x - Math.cos(s.ang) * e.r * 0.4, e.y - Math.sin(s.ang) * e.r * 0.4, 13, 0.14); rkGlow(e.x, e.y, 30, 0.12, MP_OR); rkSparks(e.x, e.y, 3, 200, MP_OR, s.ang, 0.7); if (Math.random() < 0.5) kjDust(e.x, e.y, 10, 0.35, Math.cos(s.ang) * 60, Math.sin(s.ang) * 60); break; }
}

// ---------------------------------------------------------------- 2) PUÑETAZO DE LA MUERTE
function mpDeathFx(Q, cx, cy) {
  const st = Q._mp || (Q._mp = {}), W = Q.windup && Q.windup.kind === 'punch' ? Q.windup : null, g = ctx, x = Q.x - cx, y = Q.y - cy;
  if (W) {   // carga: brazo en molinillo, energía roja que crece, polvo que se junta y temblor
    if (!st.w) st.w = { a: Q.angle, R: W.range, arc: W.arc };
    st.w.a = Q.angle; const p = 1 - W.t / W.total, sp = game.t * (14 + p * 20);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + p * 0.6; g.drawImage(rkGlowSpr(MP_RED), x - 30 - p * 30, y - 30 - p * 30, 60 + p * 60, 60 + p * 60);
    g.strokeStyle = `rgb(${MP_OR})`; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = sp + i * TAU / 3; g.globalAlpha = 0.8 - i * 0.2; g.lineWidth = 4 - i; g.beginPath(); g.arc(x, y, 20 + p * 6, a, a + 1.4); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (Math.random() < 0.4) { const a = Math.random() * TAU, d = 60; rfx({ k: 'kjdust', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, r: 10, life: 0.35, vx: -Math.cos(a) * 160, vy: -Math.sin(a) * 160, drag: 0.1 }); }
    game.shake = Math.max(game.shake, p * 3);
  } else if (st.w) {   // ¡suelta!: puño gigante proyectado, ondas, grietas, escombros, ¡PUM! y temblor
    const a = st.w.a, R = st.w.R; st.w = null; st.d = { t0: game.t, a, R };
    const ex = Q.x + Math.cos(a) * R * 0.6, ey = Q.y + Math.sin(a) * R * 0.6;
    rkGlow(ex, ey, 110, 0.3, MP_OR); rkGlow(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 60, 0.2, '255,255,255');
    for (let i = 0; i < 3; i++) rkRing(Q.x, Q.y, 20 + i * 10, R * (1 + i * 0.2), 0.35 + i * 0.1, 7 - i * 2, i ? MP_OR : '255,255,255', 0);
    kfx({ k: 'scar', x: Q.x, y: Q.y, ang: a, arc: 0.9, R: R * 1.1, life: 1.6, rgb: MP_OR }); kjCracks(ex, ey, 10, 80, 7, 1.4, MP_OR);
    for (let i = 0; i < 8; i++) rkChunk(ex, ey, a + rand(-0.7, 0.7), rand(160, 320), '#78716c');
    for (let i = 0; i < 6; i++) kjDust(ex + rand(-30, 30), ey + rand(-30, 30), 24, 0.8, Math.cos(a) * 160, Math.sin(a) * 160);
    jkPow(ex, ey, 46, 0.3); rfx({ k: 'mpword', x: ex, y: ey - 30, life: 0.8, w: '¡PUÑETAZO!', rot: rand(-0.2, 0.2), big: true }); game.shake = Math.max(game.shake, 9);
  }
  if (st.d) {   // el puño gigante translúcido que sale disparado y se desvanece
    const dt = game.t - st.d.t0; if (dt > 0.4) { st.d = null; return; }
    const p = rkOut(dt / 0.25), a = st.d.a, d = 20 + st.d.R * 0.75 * p, fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d, al = 1 - dt / 0.4, sz = 24 + 30 * p;
    g.globalAlpha = al * 0.9; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(fx - Math.cos(a) * 60 - Math.sin(a) * k * sz * 0.6, fy - Math.sin(a) * 60 + Math.cos(a) * k * sz * 0.6); g.lineTo(fx - Math.cos(a) * sz - Math.sin(a) * k * sz * 0.6, fy - Math.sin(a) * sz + Math.cos(a) * k * sz * 0.6); g.stroke(); }
    drawFist(fx, fy, a, sz, '#a16207'); g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- 3) COMBO: puños de aire
function drawRigbyFist(b, x, y) {
  const g = ctx, a = Math.atan2(b.vy, b.vx);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(x - Math.cos(a) * 26 - Math.sin(a) * k * 6, y - Math.sin(a) * 26 + Math.cos(a) * k * 6); g.lineTo(x - Math.cos(a) * 10 - Math.sin(a) * k * 6, y - Math.sin(a) * 10 + Math.cos(a) * k * 6); g.stroke(); }
  g.globalAlpha = 0.25; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + 8, 7, 3, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  drawFist(x, y, a, 10, '#a16207');
}
function mpFistHit(b, e) { rkGlow(b.x, b.y, 24, 0.12, MP_OR); kjDust(b.x, b.y, 10, 0.35); if (Math.random() < 0.35) mpWord(e.x, e.y - 20); }

// ---------------------------------------------------------------- 4) NUBE DE PELEA
function mpBrawlFx(Q, cx, cy) {
  const st = Q._mp || (Q._mp = {}), on = Q.brawl > 0;
  if (on && !st.brawl) { st.brawl = { last: 0 }; jkCloud(Q.x, Q.y, 45, 0.4); mpWord(Q.x, Q.y - 40); game.shake = Math.max(game.shake, 4); }
  if (!on && st.brawl) { st.brawl = null; jkCloud(Q.x, Q.y, 40, 0.4); avStars(Q.x, Q.y, 5, 140); }
  if (!on) return;
  if (game.t - st.brawl.last > 0.12) {   // al ritmo del daño (cada 0,12 s): polvo que da vueltas, estrellas y palabras de cómic
    st.brawl.last = game.t; const a = Math.random() * TAU;
    for (let j = 0; j < 2; j++) rfx({ k: 'kjdust', x: Q.x + Math.cos(a + j * 3) * 44, y: Q.y + Math.sin(a + j * 3) * 44, r: 24, life: 0.55, vx: Math.cos(a + 1.6) * 140, vy: Math.sin(a + 1.6) * 140, drag: 0.3 });
    if (Math.random() < 0.35) avStars(Q.x + Math.cos(a) * 30, Q.y + Math.sin(a) * 30, 1, 160);
    if (Math.random() < 0.25) mpWord(Q.x + rand(-40, 40), Q.y - 30 + rand(-20, 10));
    for (const e of enemies) { if (e.dead) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < (62 + e.r) ** 2 && Math.random() < 0.35) { rkGlow(e.x, e.y, 22, 0.1, MP_OR); rkSparks(e.x, e.y, 2, 160, MP_OR); } }
  }
}

// ---------------------------------------------------------------- capas
function drawMapacheGround(cx, cy) { for (const Q of players) { if (Q.dead || Q.c.id !== 'mapache') continue; mpDeathFx(Q, cx, cy); mpBrawlFx(Q, cx, cy); } }
function drawMapacheAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k !== 'mpword') continue; const f = o.t / o.life, s = rkBack(Math.min(1, f * 4)), x = o.x - cx, y = o.y - cy - f * 14;
    g.save(); g.translate(x, y); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4);
    g.font = `900 ${o.big ? 26 : 16}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = o.big ? 7 : 5; g.strokeStyle = '#7c2d12'; g.strokeText(o.w, 0, 0); g.fillStyle = o.big ? '#fde047' : '#fed7aa'; g.fillText(o.w, 0, 0); g.restore();
  }
  g.globalAlpha = 1;
}
