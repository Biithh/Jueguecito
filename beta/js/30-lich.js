'use strict';
// =============================================================== El Lich: fuego verde, pozo de poder, mirada y «Caed»
// Estética: fuego verde fantasmal, oscuridad, calaveras y almas que suben. Solo visual (motor RFX y marcas KFX).

const LC_G = '74,222,128', LC_G2 = '34,197,94', LC_PALE = '187,247,208';

function lcFlames(x, y, n, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) rfx({ k: 'lcflame', x: x + rand(-8, 8), y: y + rand(-8, 8), z: 0, vz: rand(40, 110) * (sp || 1), vx: rand(-20, 20), vy: rand(-20, 20), drag: 0.4, life: rand(0.4, 0.8), s: rand(7, 13) }); }
function lcSoul(x, y, tx, ty, life) { rfx({ k: 'lcsoul', x, y, sx: x, sy: y, tx, ty, life: life || rand(0.8, 1.2), ph: Math.random() * TAU }); }

// ---------------------------------------------------------------- 1) FUEGO VERDE: impacto
function lcFireHit(b, e) {
  const a = Math.atan2(b.vy, b.vx); rkGlow(b.x, b.y, 54, 0.22, LC_G); rkGlow(b.x, b.y, 22, 0.12, '255,255,255'); rkRing(b.x, b.y, 6, 40, 0.28, 3, LC_PALE, 4); lcFlames(b.x, b.y, 5); rkSparks(b.x, b.y, 5, 240, LC_G, a, 1);
  for (let i = 0; i < 3; i++) rfx({ k: 'lctongue', x: e.x + rand(-e.r, e.r) * 0.7, y: e.y + rand(-e.r, e.r) * 0.5, life: rand(0.45, 0.7), s: rand(8, 12), ph: Math.random() * 9 });
  kfx({ k: 'lcscorch', x: e.x + Math.cos(a) * e.r * 0.5, y: e.y + Math.sin(a) * e.r * 0.5, r: rand(10, 15), life: 2.5, seed: Math.random() * 9 });
  if (!(e._lcB > game.t)) { e._lcB = game.t + 3; rfx({ k: 'lcburn', x: e.x, y: e.y, e, life: 3, ph: Math.random() * 9 }); }   // el fuego verde se queda prendido (lo que dura la quemadura)
  if (Math.random() < 0.35) lcSoul(e.x, e.y, e.x + rand(-20, 20), e.y - 60, 0.8);
}
function lcTongue(g, x, y, s, t, ph, al) {   // lengua de fuego verde fantasmal que sube (altura falsa)
  const w = 1 + 0.25 * Math.sin(t * 17 + ph), h = s * (1.6 + 0.5 * Math.sin(t * 11 + ph * 2));
  g.globalAlpha = al; g.drawImage(rkGlowSpr(LC_G2), x - s * w, y - h * 1.15, s * 2 * w, h * 1.7);
  g.globalAlpha = al * 0.9; g.drawImage(rkGlowSpr(LC_PALE), x - s * 0.45, y - h * 0.65, s * 0.9, h * 0.8);
}
function lcHarvest(e) {   // pasiva: el alma de cada mob que muere cerca vuela hacia el Lich
  for (const Q of players) if (!Q.dead && Q.c.id === 'lich' && d2(Q.x, Q.y, e.x, e.y) < 350 * 350) { rfx({ k: 'lcharvest', x: e.x, y: e.y, o: Q, life: rand(0.7, 1), ph: Math.random() * TAU }); rkGlow(e.x, e.y, 30, 0.2, LC_G); }
}

// ---------------------------------------------------------------- 2) POZO DE PODER: se abre, suelta almas y se apaga
function lcWellFx(z, cx, cy) {
  const st = z._lc || (z._lc = { open: false, last: 0, end: false });
  if (!st.open) { st.open = true; rkRing(z.x, z.y, 10, z.r * 1.1, 0.5, 8, LC_G, 5); rkGlow(z.x, z.y, z.r, 0.35, LC_G); lcFlames(z.x, z.y, 14, 2); game.shake = Math.max(game.shake, 4); }
  if (z.life - z.t < 0.5 && !st.end) { st.end = true; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(z.x + Math.cos(a) * z.r * 0.6, z.y + Math.sin(a) * z.r * 0.6, 26, 0.9, 0, -20); } }
  const g = ctx, x = z.x - cx, y = z.y - cy, k = Math.min(1, z.t / 0.3, (z.life - z.t) / 0.5), t = game.t, R = z.r * (0.6 + 0.4 * rkOut(Math.min(1, z.t / 0.35))) * (z.life - z.t < 0.5 ? 0.3 + 0.7 * (z.life - z.t) / 0.5 : 1);   // se abre con rebote y se cierra al final
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = (0.45 + 0.12 * Math.sin(t * 7)) * k; g.drawImage(rkGlowSpr(LC_G2), x - R * 0.7, y - R * 0.7, R * 1.4, R * 1.4);
  // suelo en llamas verdes: lenguas repartidas por dentro (posiciones fijas por zona) y un muro de llamas en el borde
  for (let i = 0; i < (OPT.fx === 'bajo' ? 6 : 12); i++) { const a = i * 2.39996 + z.x * 0.01, d = Math.sqrt((i + 0.5) / 12) * R * 0.75; lcTongue(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 8 + 3 * Math.sin(i * 1.7), t, i * 2.3, 0.7 * k); }
  const N = OPT.fx === 'bajo' ? 10 : 18; for (let i = 0; i < N; i++) { const a = i / N * TAU + t * 0.2, s2 = 9 + 3 * Math.sin(i * 2.7); lcTongue(g, x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92, s2, t, i * 1.9, 0.75 * k); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 3) MIRADA DEL LICH (rayos verdes de los ojos)
function lcBeamFx(Q, b, cx, cy, w, fade) {
  const g = ctx, e = b.eye || 14, px = -Math.sin(b.ang), py = Math.cos(b.ang), off = Q.r * 0.32, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), t = game.t;
  g.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) { const ox = Q.x + ux * e + px * off * s - cx, oy = Q.y + uy * e + py * off * s - cy, r = 16 + Math.sin(t * 40 + s) * 3; g.globalAlpha = fade; g.drawImage(rkGlowSpr(LC_G), ox - r, oy - r, r * 2, r * 2); g.drawImage(rkGlowSpr('255,255,255'), ox - 5, oy - 5, 10, 10); }
  const ex = Q.x + ux * (e + L), ey = Q.y + uy * (e + L), ir = 30 + Math.sin(t * 30) * 5; g.globalAlpha = fade; g.drawImage(rkGlowSpr(LC_G), ex - cx - ir, ey - cy - ir, ir * 2, ir * 2);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const st = Q._lcB && Q._lcB.b === b ? Q._lcB : (Q._lcB = { b, last: 0 });
  if (t - st.last > 0.06) { st.last = t; kfx({ k: 'melt', x1: Q.x + ux * 30, y1: Q.y + uy * 30, x2: ex, y2: ey, w: 10, rgb: LC_G, life: 1.4 }); lcFlames(ex, ey, 2); }
}

// ---------------------------------------------------------------- 4) «CAED» (ulti)
function lcCaedFx(Q, cx, cy) {
  const dt = game.t - Q.lcCaed; if (!(dt >= 0 && dt < 2.6)) return;
  const st = Q._lc || (Q._lc = {});
  if (st.caed !== Q.lcCaed) {   // el golpe: columnas de fuego bajo cada mob, almas hacia el Lich, onda y temblor
    st.caed = Q.lcCaed; st.marks = [];
    const CR = Q.lcCaedR || Math.max(VW, VH) * 0.85; rkRing(Q.x, Q.y, 30, CR, 0.9, 16, LC_G, 10); rkGlow(Q.x, Q.y, 200, 0.5, LC_G); game.shake = Math.max(game.shake, 12);
    let n = 0; for (const e of enemies) { if (e.dead) continue; const ex = e.x - cx, ey = e.y - cy; if (ex < -30 || ey < -30 || ex > VW + 30 || ey > VH + 30 || n > 40 || (Q.lcCaedR && (e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 > (CR + e.r) ** 2)) continue; n++;
      rfx({ k: 'jet', x: e.x, y: e.y, life: 0.6, h: rand(70, 110), lc: true }); lcFlames(e.x, e.y, 3, 1.5); if (n % 2) lcSoul(e.x, e.y, Q.x, Q.y - 20, rand(0.9, 1.4)); st.marks.push(e); }
  }
  const g = ctx, x = Q.x - cx, y = Q.y - cy, k = Math.min(1, dt / 0.25) * Math.min(1, (2.6 - dt) / 0.8);
  // oscuridad verde con el centro despejado
  const vg = g.createRadialGradient(x, y, 80, x, y, Math.max(VW, VH) * 0.8); vg.addColorStop(0, 'rgba(2,20,10,0)'); vg.addColorStop(1, `rgba(2,20,10,${0.6 * k})`); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
  const face = HEROES.lich, sk = Math.min(1, dt / 0.45) * Math.min(1, (2.3 - dt) / 0.7);   // la cara del Lich (imagen) se alza detrás de él
  if (face && sk > 0) { const S = 150 * (0.85 + 0.15 * rkBack(Math.min(1, dt / 0.45))), fy = y - 150 - dt * 10 + Math.sin(game.t * 2) * 3;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * sk; g.drawImage(rkGlowSpr(LC_G2), x - S, fy - S * 0.9, S * 2, S * 1.8); g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.95 * sk; g.save(); g.translate(x,fy);g.rotate(-Math.PI/2);g.scale(S/52,S/52);
    face.top({r:16});face.face({r:16});g.restore(); }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- 5) «CAED» como C: los de alrededor caen de rodillas
function lichCaed(R) {
  P.lcCaed = game.t; P.lcCaedR = R; let n = 0;
  for (const e of enemies) { if (e.dead || d2(e.x, e.y, P.x, P.y) > (R + e.r) ** 2) continue; damageEnemy(e, 60 * P.wDmg, true); stun(e, 1.5); n++; }
  heal(Math.min(P.maxHp * 0.2, n * 2)); game.shake = Math.max(game.shake, 10); 'CAED'.split('').forEach((ch, i) => { const o = rfx({ k: 'lcletter', x: P.x + (i - 1.5) * 26, y: P.y - 64, ch, life: 1.4 - i * 0.08 }); o.t = -i * 0.08; }); sfx('ult', 'lich');
}

// ---------------------------------------------------------------- 6) LA BOMBA DEL CHAMPIÑÓN (ulti): la bomba que creó al Lich
// Cae del cielo donde apuntas, destello blanco, onda y un hongo verde de caras que gritan. El daño es el del antiguo
// «Caed» (un tercio de la vida, la mitad con la legendaria, 8 % a los jefes, 2 s aturdidos) dentro del radio.
const LC_BOMB_R = 420, LC_BOMB_FALL = 1.0;
function lichBomb() {
  const t = H.aim(420); zones.push({ type: 'lcbomb', x: t.x, y: t.y, r: LC_BOMB_R, t: 0, life: 5.2, seed: Math.floor(Math.random() * 1000) });
  H.say('La Bomba del Champiñón', '#4ade80'); sfx('charge', 0.5);
  later(LC_BOMB_FALL, () => {
    let n = 0; for (const e of enemies) { if (e.dead || d2(e.x, e.y, t.x, t.y) > (LC_BOMB_R + e.r) ** 2) continue; damageEnemy(e, e.maxHp * (e.type === 'jefe' ? 0.08 : P.fallHalf ? 0.5 : 0.34), true); stun(e, 2); n++; }
    heal(Math.min(P.maxHp * 0.5, n * 3)); game.flash = 0.6; game.shake = 26; sfx('nuke');
  });
}
function drawLichBomb(z, cx, cy) { const g = ctx; g.save(); g.translate(z.x - cx, z.y - cy); g.lineCap = g.lineJoin = 'round'; try { Nuevas.F.bomba(z, LC_BOMB_FALL); } finally { g.restore(); } }   // nuevas-8.js

// ---------------------------------------------------------------- capas
function drawLichGround(cx, cy) {
  for (const z of zones) if (z.type === 'evoz' && z.fx === 'greenfire') lcWellFx(z, cx, cy);
  for (const o of KFX.en(7)) if (o.k === 'lcscorch') { const f = o.t / o.life, k = Math.min(1, o.t / 0.1) * (1 - f * f); ctx.globalAlpha = 0.45 * k; ctx.fillStyle = '#04140a'; ctx.beginPath(); ctx.arc(o.x - cx, o.y - cy, o.r, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * k * (0.6 + 0.4 * Math.sin(game.t * 6 + o.seed)); ctx.drawImage(rkGlowSpr(LC_G2), o.x - cx - o.r, o.y - cy - o.r, o.r * 2, o.r * 2); ctx.globalCompositeOperation = 'source-over'; }
  for (const o of KFX.en(8)) if (o.k === 'lccrater') { const f = o.t / o.life, k = Math.min(1, o.t / 0.2) * (1 - f * f); if (!Crater.en(o.x - cx, o.y - cy, o.r, f, o.r, `rgb(${LC_G2})`)) { ctx.globalAlpha = 0.55 * k; ctx.fillStyle = '#052e16'; ctx.beginPath(); ctx.arc(o.x - cx, o.y - cy, o.r, 0, TAU); ctx.fill(); } ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * k; ctx.drawImage(rkGlowSpr(LC_G2), o.x - cx - o.r, o.y - cy - o.r, o.r * 2, o.r * 2); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = 1;
}
function drawLichAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0) continue;
    if (o.k === 'lcflame') { const f = o.t / o.life, s = o.s * (1 - f * 0.6), x = o.x - cx, y = o.y - cy - o.z; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * Math.min(1, f * 1.3)) * 0.9; g.drawImage(rkGlowSpr(f < 0.3 ? LC_PALE : LC_G), x - s, y - s * 1.3, s * 2, s * 2.6); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'lctongue') { const f = o.t / o.life; g.globalCompositeOperation = 'lighter'; lcTongue(g, o.x - cx, o.y - cy, o.s * (f < 0.2 ? f / 0.2 : 1 - (f - 0.2) * 0.5), game.t, o.ph, (1 - f) * 0.9); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'lcburn') { const e = o.e, f = o.t / o.life; if (!e || e.dead) { o.t = o.life; continue; } g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 2; i++) lcTongue(g, e.x - cx + (i ? 0.5 : -0.5) * e.r, e.y - cy + e.r * 0.2, 6 + i * 2, game.t, o.ph + i * 3, 0.7 * Math.min(1, (1 - f) * 4)); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'lcharvest') {   // alma que sale del mob muerto y entra en el Lich
      const f = o.t / o.life, Q = o.o, p = f * f, tx = Q ? Q.x : o.x, ty = Q ? Q.y : o.y, x = o.x + (tx - o.x) * p - cx + Math.sin(o.t * 9 + o.ph) * 10 * (1 - p), y = o.y + (ty - o.y) * p - cy - Math.sin(Math.PI * p) * 50;
      g.globalCompositeOperation = 'lighter'; for (let i = 3; i >= 0; i--) { g.globalAlpha = (0.3 + 0.18 * (3 - i)) * (1 - Math.max(0, f - 0.85) * 6); const r = 8 - i * 1.4; g.drawImage(rkGlowSpr(i ? LC_G : LC_PALE), x - r, y - r + i * 5, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
      if (f > 0.95 && !o.done && Q) { o.done = 1; rkGlow(Q.x, Q.y, 40, 0.2, LC_G); }
    }
    else if (o.k === 'lcletter') {   // «C A E D»: cada letra cae desde arriba y golpea
      const f = o.t / o.life, drop = Math.min(1, f / 0.18), y = o.y - cy - (1 - drop) * 60, al = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1, sc = drop < 1 ? 1.4 - drop * 0.4 : 1 + Math.max(0, 0.15 - (f - 0.18)) * 1.5;
      if (drop >= 1 && !o.done) { o.done = 1; game.shake = Math.max(game.shake, 4); rkGlow(o.x, o.y, 40, 0.15, LC_G); }
      g.save(); g.translate(o.x - cx, y); g.scale(sc, sc); g.globalAlpha = al; g.font = '900 30px Georgia, serif'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#021a0c'; g.strokeText(o.ch, 0, 0); g.fillStyle = '#bbf7d0'; g.fillText(o.ch, 0, 0);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * al; g.fillStyle = `rgb(${LC_G})`; g.fillText(o.ch, 0, 0); g.restore(); g.globalCompositeOperation = 'source-over';
    }
    else if (o.k === 'lcash') { const f = o.t / o.life, x = o.x - cx, y = o.y - cy; if (o.hot) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(LC_G), x - o.s * 2, y - o.s * 2, o.s * 4, o.s * 4); g.globalCompositeOperation = 'source-over'; } else { g.globalAlpha = 0.7 * (1 - f); g.fillStyle = '#1c2a22'; g.fillRect(x, y, o.s, o.s); } }
    else if (o.k === 'lcsoul') {   // alma: voluta pálida con cola que ondula hacia su destino
      const f = o.t / o.life, p = rkOut(f), x = o.sx + (o.tx - o.sx) * p - cx + Math.sin(o.t * 8 + o.ph) * 8 * (1 - p), y = o.sy + (o.ty - o.sy) * p - cy - Math.sin(Math.PI * p) * 40, a = Math.sin(Math.PI * f);
      g.globalCompositeOperation = 'lighter'; for (let i = 3; i >= 0; i--) { g.globalAlpha = a * (0.25 + 0.2 * (3 - i)); const r = 9 - i * 1.5; g.drawImage(rkGlowSpr(LC_PALE), x - r - (o.tx - o.sx) * 0.02 * i, y - r + i * 4, r * 2, r * 2); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = '#052e16'; g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 1, y - 2, 2, 2);
    }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'lich' && Q.lcCaed !== undefined) lcCaedFx(Q, cx, cy);
  for (const z of zones) if (z.type === 'lcbomb') drawLichBomb(z, cx, cy);
}
