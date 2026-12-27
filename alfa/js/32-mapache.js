'use strict';
// =============================================================== Mapache (Rigby): golpes, puñetazo de la muerte, combo y El Poder (teclado mágico)
// Estética de Historias Corrientes: pelea de dibujo animado. Marrón y naranja, polvo, puños, estrellas y palabras de
// cómic. El puñetazo de la muerte se carga con el brazo dando vueltas como un molinillo. Solo visual (RFX y KFX).

const MP_OR = '251,146,60', MP_RED = '239,68,68';
const MP_WORDS = ['¡PUM!', '¡ZAS!', '¡PAF!', '¡TOMA!', '¡CATAPLÁN!'];
function mpWord(x, y) { if (RFX.some(o => o.k === 'mpword' && o.t < 0.45 && d2(o.x, o.y, x, y) < 95 * 95)) return; rfx({ k: 'mpword', x, y, life: 0.6, w: MP_WORDS[Math.floor(Math.random() * MP_WORDS.length)], rot: rand(-0.3, 0.3) }); }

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
    kjCracks(ex, ey, 10, 80, 7, 1.4, MP_OR);
    for (let i = 0; i < 8; i++) rkChunk(ex, ey, a + rand(-0.7, 0.7), rand(160, 320), '#78716c');
    for (let i = 0; i < 4; i++) kjDust(ex + rand(-46, 46), ey + (i % 2 ? 1 : -1) * rand(48, 70), 20, 0.8, Math.cos(a) * 160, Math.sin(a) * 160);
    jkPow(ex, ey, 46, 0.3); rfx({ k: 'mpword', x: ex, y: ey - 116, life: 0.8, w: '¡PUÑETAZO!', rot: rand(-0.2, 0.2), big: true }); game.shake = Math.max(game.shake, 9);
  }
  if (st.d) {   // el puño gigante translúcido que sale disparado y se desvanece
    const dt = game.t - st.d.t0, V = 0.62; if (dt > V) { st.d = null; return; }
    const p = rkOut(Math.min(1, dt / 0.2)), a = st.d.a, d = 20 + st.d.R * 0.72 * p, ca = Math.cos(a), sa = Math.sin(a), fx = x + ca * d, fy = y + sa * d, al = clamp((V - dt) / 0.24, 0, 1), golpe = dt > 0.16 ? Math.exp(-(dt - 0.16) * 9) : 0, sz = (30 + 32 * p) * (1 + 0.16 * golpe), low = OPT.fx === 'bajo', na = [-sa, ca];
    g.lineCap = 'round'; for (const [w, c, o] of [[1, '#fb923c', 0.42], [0.62, '#ffd9a0', 0.55], [0.26, '#ffffff', 0.7]]) { g.globalAlpha = al * al * o; g.fillStyle = c; efPuaR(g, x + ca * 12, y + sa * 12, fx - ca * sz * 0.5, fy - sa * sz * 0.5, sz * 0.86 * w); }   // la estela del brazo
    for (let i = 0, n = low ? 3 : 7; i < n; i++) { const u = (i + 0.5) / n, w = (srnd(i, 3341) - 0.5) * sz * 1.5 * u; efBocanada(g, x + ca * d * u * 0.92 + na[0] * w, y + sa * d * u * 0.92 + na[1] * w, (12 + 20 * u) * (0.7 + dt), clamp(dt / V + 0.1, 0, 0.98), null, 0.6 * al, i); }
    if (golpe > 0.05) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = golpe * al; g.fillStyle = '#ffe7b8'; for (let i = 0; i < (low ? 5 : 9); i++) { const b = a + (i / (low ? 4 : 8) - 0.5) * 2.5, L = sz * (1.7 + 0.9 * srnd(i, 3342)) * (1.4 - golpe * 0.4); efPuaR(g, fx + Math.cos(b) * L, fy + Math.sin(b) * L, fx + Math.cos(b) * sz * 0.8, fy + Math.sin(b) * sz * 0.8, 5); } g.restore(); }   // astillas de luz al chocar
    g.globalAlpha = al; drawFist(fx, fy, a, sz, '#a16207'); g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- 3) COMBO: puños de aire
function drawRigbyFist(b, x, y) {
  const g = ctx, a = Math.atan2(b.vy, b.vx);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.lineCap = 'round'; for (const k of [-1, 1]) { efPua(g, x - Math.cos(a) * 26 - Math.sin(a) * k * 6, y - Math.sin(a) * 26 + Math.cos(a) * k * 6, x - Math.cos(a) * 10 - Math.sin(a) * k * 6, y - Math.sin(a) * 10 + Math.cos(a) * k * 6); }
  g.globalAlpha = 0.25; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + 8, 7, 3, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  drawFist(x, y, a, 10, '#a16207');
}
function mpFistHit(b, e) { rkGlow(b.x, b.y, 24, 0.12, MP_OR); kjDust(b.x, b.y, 10, 0.35); if (Math.random() < 0.35) mpWord(e.x, e.y - 20); }

// ---------------------------------------------------------------- 4) EL PODER: el teclado mágico del primer episodio
// Rigby toca el teclado; con cada nota (P.kbdN, sincronizado) los enemigos más cercanos desaparecen. Cada objetivo deja
// una zona «mpvanish» (sincronizada): rayo de sintetizador desde el teclado y el mob que se encoge en espiral y hace ¡PUF!.
const MP_NEON = ['236,72,153', '34,211,238', '250,204,21', '168,85,247'];
function mpPowerNote() {   // lógica (anfitrión): los 3 enemigos más cercanos a 320 px desaparecen (a los jefes, 150 de daño)
  const R = 320, pool = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < R * R).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y)).slice(0, 3);
  sfx('note');
  for (const e of pool) { const ex = e.x, ey = e.y, er = e.r; if (e.type === 'jefe' || e === game.boss) damageEnemy(e, 150 * P.wDmg); else { e._sinCuerpo = 1; killEnemy(e); } zones.push({ type: 'mpvanish', x: ex, y: ey, r: er, t: 0, life: e.dead ? 0.7 : 0.45, kill: e.dead ? 1 : 0, sx: P.x, sy: P.y, n: P.kbdN || 0 }); }
}
function mpKeyboard(g, Q, x, y) {   // teclado visto desde arriba, cruzado delante de Rigby, con la tecla de la nota iluminada
  const lit = (Q.kbdN || 0) % 9, since = game.t - (Q._mpNT || -9), press = Math.max(0, 1 - since / 0.2), st = Q._mp || {}, intro = rkBack(Math.min(1, (game.t - (st.kbdT0 || 0)) / 0.3));
  g.save(); g.translate(x, y); g.rotate(Q.angle); g.translate(Q.r + 9, 0); g.scale(intro, intro);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-5, -25, 16, 54);
  g.fillStyle = '#1f2937'; g.strokeStyle = '#0b0f19'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(-7, -27, 16, 54, 3); g.fill(); g.stroke();
  g.fillStyle = '#b91c1c'; g.fillRect(-7, -27, 4, 54);   // franja roja de los 80
  for (let i = 0; i < 9; i++) { const ky = -24 + i * 5.4; g.fillStyle = i === lit && press > 0 ? `rgb(${MP_NEON[i % 4]})` : '#f8fafc'; g.fillRect(-1, ky, 9 - (i === lit ? press * 2 : 0), 4.6); }
  g.fillStyle = '#111'; for (let i = 0; i < 8; i++) if (i % 7 !== 2) g.fillRect(4, -21 + i * 5.4, 4, 2.6);   // teclas negras
  for (let i = 0; i < 3; i++) { g.fillStyle = i === lit % 3 && press > 0 ? '#fde047' : '#475569'; g.beginPath(); g.arc(-4.5 + 0, -20 + i * 6, 1.4, 0, TAU); g.fill(); }   // lucecitas
  if (press > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = press; g.drawImage(rkGlowSpr(MP_NEON[lit % 4]), -10, -24 + lit * 5.4 - 10, 24, 24); }
  g.restore();
}
function mpPowerWatch(Q) {
  const st = Q._mp || (Q._mp = {}), on = Q.kbd > 0;
  if (on && !st.kbd) {   // saca el teclado: «¡EL PODER!»
    st.kbd = 1; st.kbdT0 = game.t; st.kn = Q.kbdN || 0; jkCloud(Q.x, Q.y, 34, 0.35); rkGlow(Q.x, Q.y, 90, 0.35, MP_NEON[0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rfx({ k: 'mpnote', x: Q.x, y: Q.y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, drag: 0.2, life: 1, s: i % 2 ? '♪' : '♫', rgb: MP_NEON[i % 4] }); }
    rkRing(Q.x, Q.y, 20, 150, 0.5, 5, MP_NEON[1], 8); game.shake = Math.max(game.shake, 4);
  }
  if (!on && st.kbd) { st.kbd = 0; jkCloud(Q.x + Math.cos(Q.angle) * 24, Q.y + Math.sin(Q.angle) * 24, 30, 0.4); avStars(Q.x, Q.y, 4, 120); }
  if (on && (Q.kbdN || 0) !== st.kn) {   // cada nota: pulso de sintetizador y notas de neón
    st.kn = Q.kbdN || 0; Q._mpNT = game.t; const kx = Q.x + Math.cos(Q.angle) * (Q.r + 9), ky = Q.y + Math.sin(Q.angle) * (Q.r + 9), c = MP_NEON[st.kn % 4];
    rkRing(kx, ky, 8, 70, 0.35, 4, c, 6); rkGlow(kx, ky, 40, 0.18, c);
    for (let i = 0; i < 3; i++) { const a = Q.angle + rand(-1.2, 1.2); rfx({ k: 'mpnote', x: kx, y: ky, vx: Math.cos(a) * rand(70, 130), vy: Math.sin(a) * rand(70, 130) - 30, drag: 0.3, life: 0.9, s: Math.random() < 0.5 ? '♪' : '♫', rgb: MP_NEON[(st.kn + i) % 4] }); }
  }
}
function mpVanishDraw(z, x, y) {   // zona sincronizada de cada objetivo
  const g = ctx, f = z.t / z.life, c = MP_NEON[(z.n || 0) % 4], sx = z.sx - (z.x - x), sy = z.sy - (z.y - y);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (z.t < 0.28) {   // rayo de sintetizador en onda desde el teclado
    const al = 1 - z.t / 0.28, dx = x - sx, dy = y - sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    for (const [w, col, a2] of [[7, `rgb(${c})`, 0.35], [2.2, '#fff', 0.9]]) { g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = a2 * al; g.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24, o = Math.sin(u * 14 - z.t * 40) * 7 * Math.sin(Math.PI * u); g.lineTo(sx + dx * u + nx * o, sy + dy * u + ny * o); } g.stroke(); }
  }
  if (z.kill) {   // el mob se encoge en espiral y desaparece con ¡PUF!
    const p = Math.min(1, f / 0.55), sr = z.r * (1 - rkOut(p));
    g.globalCompositeOperation = 'source-over';
    if (sr > 0.5) { g.globalAlpha = 0.85; g.fillStyle = '#1c1917'; g.beginPath(); g.arc(x, y, sr, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${c})`; g.lineWidth = 2; g.globalAlpha = 1 - p * 0.5; g.beginPath();
    for (let i = 0; i <= 30; i++) { const u = i / 30, a = u * TAU * 2 + p * 10, r = (z.r + 10) * (1 - u) * (1 - p * 0.7); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke();
    if (f > 0.55) {   // ¡PUF!
      const q = (f - 0.55) / 0.45; g.globalAlpha = 1 - q; g.drawImage(rkGlowSpr(c), x - 26, y - 26, 52, 52);
      g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4, d = 8 + q * 22, s = 4 * (1 - q) + 1; g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d - s); g.lineTo(x + Math.cos(a) * d + s * 0.3, y + Math.sin(a) * d); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d + s); g.lineTo(x + Math.cos(a) * d - s * 0.3, y + Math.sin(a) * d); g.closePath(); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.font = '900 15px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#3b0764'; g.strokeText('¡PUF!', x, y - 16 - q * 12); g.fillStyle = '#f5d0fe'; g.fillText('¡PUF!', x, y - 16 - q * 12);
    }
  } else {   // a los duros solo les tiembla el aire alrededor
    g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${c})`; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = z.r + 6 + f * 12 + Math.sin(a * 6 + f * 20) * 3; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke();
  }
  g.restore();
}

// ---------------------------------------------------------------- capas
function drawMapacheGround(cx, cy) { for (const Q of players) { if (Q.dead || Q.c.id !== 'mapache') continue; mpDeathFx(Q, cx, cy); } }
function mpWordPon(g, o, x, y0) {   // la pinta efTextos (150-efectos.js), por encima de las copas; la grande, blanca con doble borde: en amarillo se perdía sobre la arena
  const f = o.t / o.life, s = rkBack(Math.min(1, f * 4)), y = y0 - f * 14; g.save(); g.translate(x, y); g.rotate(o.rot); g.scale(s, s); g.globalAlpha = 1 - Math.max(0, (f - 0.6) / 0.4);
  g.font = `900 ${o.big ? 27 : 16}px Segoe UI, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.big) { g.lineWidth = 12; g.strokeStyle = '#2a0710'; g.strokeText(o.w, 0, 1.5); }
  g.lineWidth = o.big ? 6 : 5; g.strokeStyle = o.neon ? '#3b0764' : o.big ? '#e0312c' : '#7c2d12'; g.strokeText(o.w, 0, 0); g.fillStyle = o.neon ? '#f0abfc' : o.big ? '#fff8e4' : '#fed7aa'; g.fillText(o.w, 0, 0); g.restore();
}
function drawMapacheAir(cx, cy) {
  const g = ctx;
  for (const Q of players) { if (!Q.c || Q.c.id !== 'mapache') continue; mpPowerWatch(Q); if (!Q.dead && Q.kbd > 0) mpKeyboard(g, Q, Q.x - cx, Q.y - cy); }
  for (const o of RFX) {
    if (o.k === 'mpnote') { const f = o.t / o.life; g.save(); g.globalAlpha = Math.min(1, f * 6, (1 - f) * 2.5); efNota(g, o.x - cx, o.y - cy - 5, 9.5 * Math.min(1, f * 8), `rgb(${o.rgb})`, o.s === '♫', Math.sin(o.t * 6 + o.rgb.length) * 0.35); g.restore(); continue; }
  }
  g.globalAlpha = 1;
}
