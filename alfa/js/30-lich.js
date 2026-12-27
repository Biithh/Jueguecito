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
  { const co = g.globalCompositeOperation; g.globalAlpha = al * 0.35; g.drawImage(rkGlowSpr(LC_G2), x - s * 1.5, y - s * 2, s * 3, s * 3); g.globalCompositeOperation = 'source-over'; const ok = efLengua(g, 'verde', x, y + s * 0.4, s * 3.1, -Math.PI / 2 + 0.12 * Math.sin(t * 5 + ph), t + ph, al, ph % 2 > 1); g.globalCompositeOperation = co; if (ok) return; }
  const w = 1 + 0.25 * Math.sin(t * 17 + ph), h = s * (1.6 + 0.5 * Math.sin(t * 11 + ph * 2));
  g.globalAlpha = al; g.drawImage(rkGlowSpr(LC_G2), x - s * w, y - h * 1.15, s * 2 * w, h * 1.7);
  g.globalAlpha = al * 0.9; g.drawImage(rkGlowSpr(LC_PALE), x - s * 0.45, y - h * 0.65, s * 0.9, h * 0.8);
}
function lcHarvest(e) {   // pasiva: el alma de cada mob que muere cerca vuela hacia el Lich
  for (const Q of players) if (!Q.dead && Q.c.id === 'lich' && d2(Q.x, Q.y, e.x, e.y) < 350 * 350) { rfx({ k: 'lcharvest', x: e.x, y: e.y, o: Q, life: rand(0.7, 1), ph: Math.random() * TAU }); rkGlow(e.x, e.y, 30, 0.2, LC_G); }
}

// ---------------------------------------------------------------- 2) POZO DE PODER: se abre, suelta almas y se apaga
// suelo que arde de verdad: tierra quemada con brasas verdes, hogueras de varias lenguas juntas (de atrás hacia delante) y un seto de llamas en el borde
function lcHogueras(g, x, y, R, t, k, sd) {
  if (!artGet('fx-llama')) return false; const low = OPT.fx === 'bajo', L = [], q = artGet('fx-quemado'), S = R * 0.0078;
  if (q) { g.globalAlpha = 0.75 * k; g.drawImage(q, x - R * 1.16, y - R * 1.16, R * 2.32, R * 2.32); }
  g.globalAlpha = (0.34 + 0.06 * Math.sin(t * 6)) * k; g.drawImage(cdSoft('40,170,80'), x - R * 1.2, y - R * 1.2, R * 2.4, R * 2.4);
  const mete = (bx, by, s, i, n) => { for (let j = 0; j < n; j++) { const w = j - (n - 1) / 2; L.push([bx + w * s * 0.24, by + (Math.abs(w) < 0.6 ? 0 : s * 0.1), s * (1 - 0.3 * Math.abs(w + 0.35 * Math.sin(i * 1.9))) * (0.88 + 0.16 * Math.sin(t * 5.2 + i * 1.7 + j * 2.3)), -Math.PI / 2 + w * 0.34 + 0.3 * Math.sin(i * 2.7 + sd) + 0.22 * clamp((bx - x) / R, -1, 1) + 0.16 * Math.sin(t * 2.1 + i * 1.3 + j * 2.2), i * 1.37 + j * 0.41]); } };
  const n1 = low ? 4 : 7; for (let i = 0; i < n1; i++) { const a = i * 2.39996 + sd * 0.01, d = Math.sqrt((i + 0.35) / n1) * R * 0.68; mete(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.94 + 10 * S, (44 + 18 * srnd(i, 3391)) * S, i, low ? 2 : 3); }
  const n2 = low ? 12 : 26; for (let i = 0; i < n2; i++) { const a = i / n2 * TAU + srnd(i, 3392) * 0.12; mete(x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95 + 5 * S, (20 + 13 * srnd(i, 3393)) * S, i + 9, i % 3 ? 1 : 2); }
  L.sort((p, r) => p[1] - r[1]); for (const [lx, ly, s, a, ph] of L) { g.globalAlpha = 0.3 * k; g.drawImage(cdSoft('70,240,130'), lx - s * 0.55, ly - s * 0.75, s * 1.1, s * 1.1); efLengua(g, 'verde', lx, ly, s, a, t + ph, 0.92 * k, ph % 2 > 1); }
  if (!low) for (let i = 0; i < 14; i++) { const u = (t * (0.5 + 0.3 * srnd(i, 3394)) + srnd(i, 3395)) % 1, a = srnd(i, 3396) * TAU, d = Math.sqrt(srnd(i, 3397)) * R * 0.9, s = 1.8 * (1 - u) + 0.5; g.globalAlpha = k * Math.sin(Math.PI * u); g.fillStyle = '#c9ffd6'; g.beginPath(); g.arc(x + Math.cos(a) * d + Math.sin(t * 2 + i) * 6, y + Math.sin(a) * d - u * 60 * S, s, 0, TAU); g.fill(); }
  g.globalAlpha = 1; return true;
}
function lcWellFx(z, cx, cy) {
  const st = z._lc || (z._lc = { open: false, last: 0, end: false });
  if (!st.open) { st.open = true; rkRing(z.x, z.y, 10, z.r * 1.1, 0.5, 8, LC_G, 5); rkGlow(z.x, z.y, z.r, 0.35, LC_G); lcFlames(z.x, z.y, 14, 2); game.shake = Math.max(game.shake, 4); }
  if (z.life - z.t < 0.5 && !st.end) { st.end = true; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(z.x + Math.cos(a) * z.r * 0.6, z.y + Math.sin(a) * z.r * 0.6, 26, 0.9, 0, -20); } }
  const g = ctx, x = z.x - cx, y = z.y - cy, k = Math.min(1, z.t / 0.3, (z.life - z.t) / 0.5), t = game.t, R = z.r * (0.6 + 0.4 * rkOut(Math.min(1, z.t / 0.35))) * (z.life - z.t < 0.5 ? 0.3 + 0.7 * (z.life - z.t) / 0.5 : 1);   // se abre con rebote y se cierra al final
  if (lcHogueras(g, x, y, R, t, k, z.x)) return;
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
  const face = imgGet('lich-cara'), sk = Math.min(1, dt / 0.45) * Math.min(1, (2.3 - dt) / 0.7);   // la cara del Lich (imagen) se alza detrás de él
  if (face && sk > 0) { const S = 150 * (0.85 + 0.15 * rkBack(Math.min(1, dt / 0.45))), fy = y - 150 - dt * 10 + Math.sin(game.t * 2) * 3;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * sk; g.drawImage(rkGlowSpr(LC_G2), x - S, fy - S * 0.9, S * 2, S * 1.8); g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.95 * sk; g.drawImage(face, x - S / 2, fy - S / 2 * face.naturalHeight / face.naturalWidth, S, S * face.naturalHeight / face.naturalWidth); }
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
function lcPuffSpr() { return rkSpr('lcpuff', 128, (g, S) => { const gr = g.createRadialGradient(S * 0.42, S * 0.4, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(190,255,200,1)'); gr.addColorStop(0.55, 'rgba(74,222,128,.95)'); gr.addColorStop(0.85, 'rgba(21,128,61,.9)'); gr.addColorStop(1, 'rgba(20,83,45,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }); }
function lcFace(g, x, y, s, a, al) {   // cara que grita dentro de la nube: cuencas y boca dentada oscuras
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.fillStyle = '#052e16'; g.strokeStyle = 'rgba(220,252,231,.75)'; g.lineWidth = 1.5; g.lineJoin = 'round';
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * s * 0.15, -s * 0.35); g.lineTo(k * s * 0.55, -s * 0.5); g.lineTo(k * s * 0.5, -s * 0.12); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(-s * 0.5, s * 0.05); for (let i = 0; i <= 6; i++) g.lineTo(-s * 0.5 + i * s / 6, s * 0.05 + (i % 2 ? s * 0.18 : 0)); g.lineTo(s * 0.4, s * 0.45); g.lineTo(0, s * 0.62); g.lineTo(-s * 0.4, s * 0.45); g.closePath(); g.fill(); g.stroke();
  g.restore(); g.globalAlpha = 1;
}
let lcNube = null;
function lcMask(g, x, y, s, a, al, t) {   // cara que grita hecha de sombra en el humo: cuencas y boca hundidas, con ascuas al fondo
  const im = rkSpr('lcmask', 192, (c, S) => {
    const p = () => { c.beginPath(); for (const k of [-1, 1]) { c.moveTo(k * 14, -22); c.bezierCurveTo(k * 26, -62, k * 74, -66, k * 70, -30); c.bezierCurveTo(k * 62, -4, k * 26, 2, k * 14, -22); } c.moveTo(-46, 22); c.bezierCurveTo(-30, 8, 30, 8, 46, 22); c.bezierCurveTo(56, 84, 24, 92, 0, 92); c.bezierCurveTo(-24, 92, -56, 84, -46, 22); c.closePath(); };
    c.translate(S / 2, S / 2 - 8); c.scale(0.92, 0.92); for (const [b, al] of [[22, 0.8], [9, 0.9]]) { c.save(); c.shadowColor = `rgba(1,20,9,${al})`; c.shadowBlur = b; c.shadowOffsetX = 920; c.translate(-1000, 0); c.fillStyle = '#000'; p(); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(1,18,8,.75)'; p(); c.fill(); c.globalCompositeOperation = 'lighter'; for (const k of [-1, 1]) { const g2 = c.createRadialGradient(k * 42, -34, 0, k * 42, -34, 17); g2.addColorStop(0, 'rgba(225,255,230,1)'); g2.addColorStop(0.3, 'rgba(110,255,150,.85)'); g2.addColorStop(1, 'rgba(40,200,90,0)'); c.fillStyle = g2; c.fillRect(k * 42 - 20, -54, 40, 40); }
    const g3 = c.createRadialGradient(0, 70, 0, 0, 70, 40); g3.addColorStop(0, 'rgba(60,230,110,.5)'); g3.addColorStop(1, 'rgba(40,200,90,0)'); c.fillStyle = g3; c.fillRect(-40, 30, 80, 70); });
  const w = s * 1.25, h = s * (1.25 + 0.12 * Math.sin(t * 5)); g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.drawImage(im, -w, -h, w * 2, h * 2); g.restore(); g.globalAlpha = 1;
}
let lcHongo = null;
function drawLichBomb(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, R = z.r, land = t - LC_BOMB_FALL, out = Math.min(1, (z.life - t) / 2);
  let sd = z.seed; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  artGet('fx-hongo'); if (land < 0) {   // la bomba cae: sombra que crece, aviso de alcance y la bomba con aletas que se acerca al suelo
    const f = t / LC_BOMB_FALL, p = f * f;
    efAura(g, x, y, R, '#3fe06a', 0.35 + 0.6 * f, t); g.globalAlpha = 0.5 * f; g.drawImage(cdSoft('4,30,14'), x - R * f, y - R * f, R * 2 * f, R * 2 * f);
    g.globalAlpha = 0.5 * f; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 10, y + 10, 30 * (0.3 + 0.7 * f), 18 * (0.3 + 0.7 * f), 0.5, 0, TAU); g.fill();
    const sc = 1 + (1 - p) * 1.6, by = y - (1 - p) * 320; g.save(); g.translate(x, by); g.scale(sc, sc); g.rotate(0.5 + Math.sin(t * 9) * 0.04); g.globalAlpha = 1;
    const bo = artGet('fx-bomba'); if (bo) { g.globalAlpha = 1; g.drawImage(bo, -52, -28, 104, 56); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 14); g.drawImage(cdSoft('90,255,130'), -46, -28, 70, 56); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } else {
    hell(0, 0, 30, 15, 0, '#3f3f46', '#0c0a09', 2); hell(-6, -5, 16, 5, 0, 'rgba(255,255,255,.18)'); hrect(18, -16, 10, 32, '#27272a', '#0c0a09', 1.5, 2); g.fillStyle = '#52525b'; g.fillRect(20, -3, 14, 6);   // cuerpo, aletas
    g.fillStyle = `rgb(${LC_G})`; g.fillRect(-8, -15, 5, 30); g.fillStyle = '#facc15'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-20, 0); g.lineTo(-14, 6); g.closePath(); g.fill();   // banda verde y punta
    }
    g.restore(); if (f > 0.85) game.shake = Math.max(game.shake, 3);
    return;
  }
  if (!z._boom) { z._boom = 1; rkGlow(z.x, z.y, R * 0.8, 0.34, '225,255,232'); rkGlow(z.x, z.y, R, 0.9, LC_G); rkRing(z.x, z.y, 20, R * 1.3, 0.9, 14, '150,240,175', 6);
    kjCracks(z.x, z.y, 40, R * 0.9, 16, 5, LC_G); rkRing(z.x, z.y, R, Math.max(VW, VH) * 1.2, 1.3, 7, LC_G, 0); kfx({ k: 'lccrater', x: z.x, y: z.y, r: R * 0.55, life: 5.5 }); for (let i = 0; i < 26; i++) rkChunk(z.x, z.y, Math.random() * TAU, rand(250, 520), i % 2 ? '#44403c' : '#14532d'); for (let i = 0; i < (OPT.fx === 'bajo' ? 9 : 16); i++) { const a = i * 2.39996 + rand(-0.4, 0.4), d = R * rand(0.25, 0.62), v = rand(90, 330); kjDust(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, rand(34, 92), rand(0.8, 1.7), Math.cos(a) * v, Math.sin(a) * v); } }
  const grow = rkOut(Math.min(1, land / 1.3)), k = out * Math.min(1, land / 0.15);
  { const vg = g.createRadialGradient(x, y, R * 0.3, x, y, Math.max(VW, VH)); vg.addColorStop(0, 'rgba(2,20,10,0)'); vg.addColorStop(1, `rgba(2,20,10,${0.65 * k})`); g.fillStyle = vg; g.fillRect(0, 0, VW, VH); }   // el mundo se oscurece alrededor
  if (Math.random() < 0.6 * k) rfx({ k: 'lcash', x: z.x + rand(-R * 1.6, R * 1.6), y: z.y + rand(-R * 1.4, R * 0.6), vx: rand(-15, 15), vy: rand(20, 50), life: rand(1.5, 2.5), s: rand(1.5, 3), hot: Math.random() < 0.4 });   // ceniza y brasas que caen
  // anillo de condensación en el suelo (la «falda» del hongo) que se abre
  efOnda(g, x, y, R * (0.3 + 0.85 * Math.min(1, land / 1.6)), Math.min(0.99, land / 1.8), '#9df5b8', k * Math.max(0, 1 - land / 1.8), false);
  { const im = artGet('fx-hongo'); if (im) {   // la nube modelada en volumen (arte/hongo.py): rosca de humo que se enrolla y calavera que grita en el centro; dos fotogramas fundidos, y va clareando para no esconder a los enemigos
    const N = im.naturalWidth / 4, u = Math.pow(clamp(land / 3.7, 0, 1), 0.82), F = Math.min(15, u * 16), a = Math.floor(F), m = F - a, s = R * 0.86 * (1 + 0.012 * Math.sin(land * 5)), al = Math.min(1, out * 1.6) * (0.92 - 0.62 * clamp((land - 0.55) / 0.9, 0, 1)), cY = y - 46 * grow, gi = 0.05 * Math.sin(land * 0.9), cr = R * 0.7 * grow;
    const L = lcHongo || (lcHongo = document.createElement('canvas')), q = L.getContext('2d');   // los dos fotogramas y el fulgor se funden en un lienzo pequeño: a la pantalla va un solo dibujo grande
    if (L.width !== N) L.width = L.height = N; q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, N, N); const pon = (f, v) => { if (f > 15 || v <= 0.02) return; q.globalAlpha = v; q.drawImage(im, (f % 4) * N, (f >> 2) * N, N, N, 0, 0, N, N); };
    pon(a, 1); pon(a + 1, m); if (u < 0.6) { q.globalCompositeOperation = 'lighter'; pon(a, 0.3 * (0.7 + 0.3 * Math.sin(land * 11)) * (1 - u / 0.6)); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5 * al * (1 - u * 0.6); g.drawImage(cdSoft('0,0,0'), x - cr * 1.25 + 26, y - cr * 1.05 + 34, cr * 2.5, cr * 2.4);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * al * Math.max(0, 1 - u * 1.3); g.drawImage(cdSoft('70,240,120'), x - cr * 1.7, cY - cr * 1.7, cr * 3.4, cr * 3.4); g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(x, cY); g.rotate(gi); g.globalAlpha = al; g.drawImage(L, -s, -s, s * 2, s * 2); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (Math.random() < 0.14 * k) { const b = Math.random() * TAU, d = rand(0.35, 0.8) * cr; rkBolt(z.x + Math.cos(b) * d, z.y - 46 * grow + Math.sin(b) * d, z.x + Math.cos(b + rand(-0.8, 0.8)) * cr, z.y - 46 * grow + Math.sin(b + rand(-0.8, 0.8)) * cr * 0.9, 0.15, LC_PALE); }
    if (Math.random() < 0.5 * k) { const b = Math.random() * TAU; lcSoul(z.x + Math.cos(b) * cr * 0.7, z.y - 46 * grow + Math.sin(b) * cr * 0.6, z.x + Math.cos(b) * cr * 1.5, z.y - 46 * grow + Math.sin(b) * cr * 1.1 - 60, 1.2); }
    return;
  } }
  {   // hongo en volumen: humo que hierve (150-efectos.js; en «bajo», la mitad de volutas) con las caras asomando entre las volutas
    const A = efHoja('fx-humo', '#24382e', 512, 256), B = efHoja('fx-humo', '#3f8f5c', 512, 256), C = efHoja('fx-humo', '#c4e8bd', 512, 256);
    if (A && B && C) {
      const low = OPT.fx === 'bajo', pan = g, cr = R * 0.56 * grow, cY = y - 90 * grow, L = lcNube || (lcNube = document.createElement('canvas')), M = low ? 0.35 : 0.5, lw = Math.ceil(R * 3 * M), ox = x - R * 1.5, oy = cY - R * 1.35; if (L.width !== lw) L.width = L.height = lw;
      pan.globalAlpha = 0.4 * k * Math.max(0.35, 1 - land * 0.5); { const g = pan; g.drawImage(cdSoft('0,0,0'), x - cr * 1.3 + 14, y - cr * 0.9 + 18, cr * 2.6, cr * 2.2); }
      { const g = L.getContext('2d'), k = 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, lw, lw); g.setTransform(M, 0, 0, M, -ox * M, -oy * M);   // la nube se pinta aparte y se funde como un todo: así nunca tapa del todo a los enemigos
      for (let i = 0; i < 18; i += low ? 2 : 1) { const a = i * TAU / 18 + land * 0.12, d = R * (0.35 + 0.5 * grow), s = R * 0.24 * (0.8 + 0.4 * srnd(i, 3311)) * (0.6 + 0.4 * grow); g.globalAlpha = 0.4 * k * Math.max(0, 1 - land / 1.9); efCuadro(g, i % 2 ? A : B, 128, i % 3, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, s, a + land * 0.5, i % 2 ? 1 : -1); }   // falda de polvo que corre por el suelo
      for (let i = 0; i < 8; i++) { const q = i / 7, s = cr * (0.34 + 0.1 * q) * (1 + 0.06 * Math.sin(land * 3 + i)); g.globalAlpha = 0.95 * k; efCuadro(g, i % 2 ? A : B, 128, i % 3, x + Math.sin(land * 1.6 + i) * 7, y + (cY - y) * q, s, i * 1.7 + land * 0.4); }
      const capa = (im, n, d0, sz, al, w, sd2) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + land * w, d = cr * d0 * Math.sqrt((i + 0.5) / n), s = cr * sz * (0.85 + 0.35 * srnd(i, sd2)) * (1 + 0.05 * Math.sin(land * 2.3 + i)); g.globalAlpha = al * k; efCuadro(g, im, 128, i % 3, x + Math.cos(a) * d, cY + Math.sin(a) * d * 0.86, s, i * 1.9 + land * 0.35 * (i % 2 ? 1 : -1), i % 2 ? 1 : -1); } };
      capa(A, low ? 10 : 16, 0.98, low ? 0.58 : 0.5, 0.95, 0.16, 3312); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.5 + 0.12 * Math.sin(land * 7)) * k; g.drawImage(cdSoft('90,255,140'), x - cr * 0.95, cY - cr * 0.85, cr * 1.9, cr * 1.7); g.globalCompositeOperation = 'source-over'; capa(B, low ? 7 : 14, 0.78, low ? 0.5 : 0.4, 0.8, -0.2, 3313);
      for (let i = 0; i < 6; i++) { const a = (i === 0 ? 0 : (i - 1) / 5 * TAU) + land * 0.3, d = i === 0 ? 0 : cr * 0.58, s = cr * (i === 0 ? 0.42 : 0.27) * (0.92 + 0.08 * Math.sin(land * 6 + i)), px = x + Math.cos(a) * d, py = cY + Math.sin(a) * d * 0.84; lcMask(g, px, py, s, Math.sin(land + i) * 0.3, k * (0.75 + 0.2 * Math.sin(land * 4 + i * 2)), land + i); }
      for (let i = 0; i < 10; i += low ? 2 : 1) { const a = -2.4 + (i - 4.5) * 0.2, d = cr * (0.62 + 0.2 * srnd(i, 3314)), s = cr * (0.2 + 0.1 * srnd(i, 3315)); g.globalAlpha = 0.3 * k; efCuadro(g, C, 128, i % 3, x + Math.cos(a) * d, cY + Math.sin(a) * d * 0.86, s, i + land * 0.3); }   // canto que recibe la luz
      const hu = clamp((land - 0.9) / 1.6, 0, 1); if (hu > 0) { g.globalCompositeOperation = 'destination-out'; const q = cr * (0.35 + 0.85 * hu), H = g.createRadialGradient(x, cY + 18, 0, x, cY + 18, q); H.addColorStop(0, `rgba(0,0,0,${0.95 * hu})`); H.addColorStop(0.55, `rgba(0,0,0,${0.7 * hu})`); H.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = H; g.fillRect(x - q, cY + 18 - q, q * 2, q * 2); } }   // el centro se abre enseguida
      g.globalAlpha = k * (0.92 - 0.42 * clamp((land - 0.35) / 0.8, 0, 1)); g.globalCompositeOperation = 'source-over'; g.drawImage(L, ox, oy, R * 3, R * 3); g.globalAlpha = 1;
      if (Math.random() < 0.12 * k) { const a = Math.random() * TAU, d = rand(0.2, 0.8) * cr; rkBolt(z.x + Math.cos(a) * d, z.y - 90 * grow + Math.sin(a) * d * 0.8, z.x + Math.cos(a + rand(-0.8, 0.8)) * cr * 0.9, z.y - 90 * grow + Math.sin(a + rand(-0.8, 0.8)) * cr * 0.7, 0.15, LC_PALE); }
      if (Math.random() < 0.5 * k) { const a = Math.random() * TAU; lcSoul(z.x + Math.cos(a) * cr * 0.6, z.y - 90 * grow + Math.sin(a) * cr * 0.5, z.x + Math.cos(a) * cr * 1.4, z.y - 90 * grow + Math.sin(a) * cr - 60, 1.2); }
      g.globalAlpha = 1; return;
    }
  }
  // columna: va del suelo a la copa (que sube un poco: se ve un hongo, no un disco)
  const capY = y - 90 * grow, capR = R * 0.5 * grow;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k; g.drawImage(rkGlowSpr(LC_G2), x - capR * 1.6, capY - capR * 1.6, capR * 3.2, capR * 3.2); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 7; i++) { const q = i / 6, py = y + (capY - y) * q, pr = (34 + 18 * Math.sin(land * 3 + i)) * grow; g.globalAlpha = 0.9 * k; g.drawImage(lcPuffSpr(), x - pr + Math.sin(land * 2 + i) * 6, py - pr, pr * 2, pr * 2); }
  // copa: nubes que hierven en espiral y caras que gritan
  const N = OPT.fx === 'bajo' ? 12 : 22;
  for (let i = 0; i < N; i++) { const a = rnd() * TAU + land * 0.25, d = Math.sqrt(rnd()) * capR * 0.9, pr = capR * (0.28 + rnd() * 0.22) * (1 + 0.08 * Math.sin(land * 4 + i)); g.globalAlpha = 0.72 * k; g.drawImage(lcPuffSpr(), x + Math.cos(a) * d - pr, capY + Math.sin(a) * d * 0.8 - pr, pr * 2, pr * 2); }
  for (let i = 0; i < 7; i++) { const a = (i === 0 ? 0 : (i - 1) / 6 * TAU) + land * 0.3, d = i === 0 ? 0 : capR * 0.6, s = capR * (i === 0 ? 0.42 : 0.3); lcFace(g, x + Math.cos(a) * d, capY + Math.sin(a) * d * 0.8, s * (0.9 + 0.1 * Math.sin(land * 6 + i)), Math.sin(land + i) * 0.3, 0.8 * k); }
  g.globalAlpha = 0.8 * k; g.strokeStyle = `rgb(${LC_PALE})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, capY, capR * 1.02, capR * 0.82, 0, 0, TAU); g.stroke();   // borde iluminado de la copa
  if (Math.random() < 0.12 * k) { const a = Math.random() * TAU, d = rand(0.2, 0.8) * capR; rkBolt(z.x + Math.cos(a) * d, z.y - 90 * grow + Math.sin(a) * d * 0.8, z.x + Math.cos(a + rand(-0.8, 0.8)) * capR * 0.9, z.y - 90 * grow + Math.sin(a + rand(-0.8, 0.8)) * capR * 0.7, 0.15, LC_PALE); }   // relámpagos dentro del hongo
  if (Math.random() < 0.5 * k) { const a = Math.random() * TAU; lcSoul(z.x + Math.cos(a) * capR * 0.6, z.y - 90 * grow + Math.sin(a) * capR * 0.5, z.x + Math.cos(a) * capR * 1.4, z.y - 90 * grow + Math.sin(a) * capR - 60, 1.2); }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawLichGround(cx, cy) {
  for (const z of zones) if (z.type === 'evoz' && z.fx === 'greenfire') lcWellFx(z, cx, cy);
  for (const o of KFX) if (o.k === 'lcscorch') efMarca(ctx, o.x - cx, o.y - cy, o.r * 1.4, o.t / o.life, LC_G2, o.seed, 0);
  for (const o of KFX) if (o.k === 'lccrater') { const f = o.t / o.life, k = Math.min(1, o.t / 0.2) * (1 - f * f); ctx.globalAlpha = 0.55 * k; { const q = artGet('fx-quemado'); if (q) { ctx.globalAlpha = 0.9 * k; ctx.drawImage(q, o.x - cx - o.r * 1.35, o.y - cy - o.r * 1.35, o.r * 2.7, o.r * 2.7); } else { ctx.fillStyle = '#052e16'; ctx.beginPath(); ctx.arc(o.x - cx, o.y - cy, o.r, 0, TAU); ctx.fill(); } } ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * k; ctx.drawImage(rkGlowSpr(LC_G2), o.x - cx - o.r, o.y - cy - o.r, o.r * 2, o.r * 2); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = 1;
}
function drawLichAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.t < 0) continue;
    if (o.k === 'lcflame') { const f = o.t / o.life, s = o.s * (1 - f * 0.6), x = o.x - cx, y = o.y - cy - o.z; if (efLengua(g, 'verde', x, y + s, s * 2.9, -Math.PI / 2 + (o.vx || 0) * 0.012, o.t + o.s, Math.sin(Math.PI * Math.min(1, 0.12 + f * 0.95)), o.s % 1 > 0.5)) continue; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * Math.min(1, f * 1.3)) * 0.9; g.drawImage(rkGlowSpr(f < 0.3 ? LC_PALE : LC_G), x - s, y - s * 1.3, s * 2, s * 2.6); g.globalCompositeOperation = 'source-over'; }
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
