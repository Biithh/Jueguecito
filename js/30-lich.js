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
  if (!st.open) { st.open = true; kjCracks(z.x, z.y, z.r * 0.2, z.r * 1.05, 10, 1.6, LC_G); rkRing(z.x, z.y, 10, z.r * 1.1, 0.5, 8, LC_G, 5); rkGlow(z.x, z.y, z.r, 0.35, LC_G); lcFlames(z.x, z.y, 14, 2); game.shake = Math.max(game.shake, 4); }
  if (game.t - st.last > 0.35 && z.life - z.t > 0.6) { st.last = game.t; const a = Math.random() * TAU, d = Math.random() * z.r * 0.8; lcSoul(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, z.x + Math.cos(a) * d * 0.6, z.y + Math.sin(a) * d * 0.6 - 90, 1.1); }
  if (z.life - z.t < 0.5 && !st.end) { st.end = true; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(z.x + Math.cos(a) * z.r * 0.6, z.y + Math.sin(a) * z.r * 0.6, 26, 0.9, 0, -20); } }
  const g = ctx, x = z.x - cx, y = z.y - cy, k = Math.min(1, z.t / 0.3, (z.life - z.t) / 0.5), t = game.t, R = z.r * (0.6 + 0.4 * rkOut(Math.min(1, z.t / 0.35))) * (z.life - z.t < 0.5 ? 0.3 + 0.7 * (z.life - z.t) / 0.5 : 1);   // se abre con rebote y se cierra al final
  // el abismo: negro verdoso con remolino que gira hacia dentro
  g.globalAlpha = 0.72 * k; g.fillStyle = '#021a0c'; g.beginPath(); g.arc(x, y, R * 0.92, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { g.globalAlpha = 0.35 * k; g.strokeStyle = i % 2 ? `rgb(${LC_G})` : `rgb(${LC_G2})`; g.lineWidth = 3; g.beginPath(); for (let j = 0; j <= 12; j++) { const q = j / 12, a = -t * 1.4 + i * TAU / 5 + q * 2.4, r = R * 0.88 * (1 - q * 0.85); j ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
  g.globalAlpha = (0.45 + 0.12 * Math.sin(t * 7)) * k; g.drawImage(rkGlowSpr(LC_G2), x - R * 0.7, y - R * 0.7, R * 1.4, R * 1.4);
  // muro de llamas que suben del borde
  const N = OPT.fx === 'bajo' ? 10 : 18; for (let i = 0; i < N; i++) { const a = i / N * TAU + t * 0.2, s2 = 9 + 3 * Math.sin(i * 2.7); lcTongue(g, x + Math.cos(a) * R * 0.92, y + Math.sin(a) * R * 0.92, s2, t, i * 1.9, 0.75 * k); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.9 * k; g.strokeStyle = '#052e16'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R * 0.92, 0, TAU); g.stroke(); g.globalAlpha = 1;
  if (game.t - (st.hand || 0) > 0.55 && z.life - z.t > 0.8) { st.hand = game.t; const a = Math.random() * TAU, d = Math.random() * R * 0.6; rfx({ k: 'lchand', x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, life: 1.1, a: Math.random() * TAU }); }   // una mano de hueso sale a agarrar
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
function lcApparition(g, x, y, S, al, t) {   // la cara del Lich de frente, grande y fantasmal (C y bomba)
  g.save(); g.translate(x, y + Math.sin(t * 2) * 2);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * al; g.drawImage(rkGlowSpr(LC_G2), -S * 2, -S * 1.8, S * 4, S * 3.6); g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 0.92 * al; g.lineJoin = 'round'; g.lineCap = 'round';
  for (const k of [-1, 1]) {   // cuernos de carnero: salen de los lados de la capucha y se enroscan hacia arriba
    const path = () => { g.beginPath(); g.moveTo(k * S * 0.62, -S * 0.35); g.bezierCurveTo(k * S * 1.25, -S * 0.55, k * S * 1.45, -S * 1.15, k * S * 1.0, -S * 1.25); g.bezierCurveTo(k * S * 0.72, -S * 1.32, k * S * 0.7, -S * 1.0, k * S * 0.95, -S * 0.98); };
    path(); g.strokeStyle = '#3f2d12'; g.lineWidth = S * 0.3; g.stroke(); path(); g.strokeStyle = '#fff1a8'; g.lineWidth = S * 0.24; g.stroke();
    g.setLineDash([S * 0.06, S * 0.14]); path(); g.strokeStyle = '#9c7a3c'; g.lineWidth = S * 0.24; g.stroke(); g.setLineDash([]);
  }
  // capucha verde con su apertura oscura
  g.fillStyle = '#86d39a'; g.strokeStyle = '#0b2414'; g.lineWidth = S * 0.05;
  g.beginPath(); g.moveTo(-S * 0.95, S * 0.95); g.quadraticCurveTo(-S * 1.05, -S * 0.5, -S * 0.45, -S * 0.95); g.quadraticCurveTo(0, -S * 1.15, S * 0.45, -S * 0.95); g.quadraticCurveTo(S * 1.05, -S * 0.5, S * 0.95, S * 0.95); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#6fbf83'; g.beginPath(); g.moveTo(-S * 0.95, S * 0.95); g.quadraticCurveTo(-S * 0.9, S * 0.2, -S * 0.6, S * 0.1); g.lineTo(-S * 0.5, S * 0.95); g.closePath(); g.fill();
  g.strokeStyle = '#0b2414'; g.lineWidth = S * 0.06; g.beginPath(); for (let i = 0; i <= 8; i++) { const q = i / 8, px = -S * 0.5 + q * S, py = -S * 0.78 - (i % 2 ? S * 0.14 : 0) - Math.sin(q * Math.PI) * S * 0.1; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();   // corona dentada
  g.fillStyle = '#0b2414'; g.beginPath(); g.ellipse(0, S * 0.12, S * 0.62, S * 0.72, 0, 0, TAU); g.fill();   // hueco de la capucha
  // calavera
  g.fillStyle = '#f8fafc'; g.beginPath(); g.ellipse(0, -S * 0.02, S * 0.5, S * 0.46, 0, 0, TAU); g.fill();
  g.fillStyle = '#ccf5dc'; g.beginPath(); g.ellipse(0, S * 0.3, S * 0.36, S * 0.34, 0, 0, TAU); g.fill();
  for (const k of [-1, 1]) { g.fillStyle = '#050505'; g.beginPath(); g.ellipse(k * S * 0.21, -S * 0.06, S * 0.19, S * 0.21, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; g.drawImage(rkGlowSpr(LC_G), k * S * 0.21 - S * 0.12, -S * 0.08 - S * 0.12, S * 0.24, S * 0.24); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#d9f99d'; g.beginPath(); g.arc(k * S * 0.21, -S * 0.08, S * 0.035, 0, TAU); g.fill(); }
  g.fillStyle = '#3f3f46'; g.beginPath(); g.moveTo(0, S * 0.08); g.lineTo(-S * 0.06, S * 0.2); g.lineTo(S * 0.06, S * 0.2); g.closePath(); g.fill();   // nariz
  const open = 0.6 + 0.4 * Math.sin(t * 6);   // boca abierta que se mueve (ríe)
  g.fillStyle = '#14532d'; g.beginPath(); g.ellipse(0, S * 0.42, S * 0.24, S * 0.12 + S * 0.08 * open, 0, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * al; g.drawImage(rkGlowSpr(LC_G), -S * 0.2, S * 0.3, S * 0.4, S * 0.25); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.92 * al;
  g.fillStyle = '#fefce8'; g.strokeStyle = '#0b2414'; g.lineWidth = 1; for (let i = -3; i <= 3; i++) { const tx = i * S * 0.065; g.beginPath(); g.rect(tx - S * 0.028, S * 0.3, S * 0.056, S * 0.08); g.fill(); g.stroke(); g.beginPath(); g.rect(tx - S * 0.028, S * 0.46 + S * 0.08 * open, S * 0.056, S * 0.07); g.fill(); g.stroke(); }   // dientes
  g.fillStyle = '#f8fafc'; g.beginPath(); for (let i = 0; i <= 9; i++) { const q = i / 9, px = -S * 0.36 + q * S * 0.72, py = S * 0.62 + (i % 2 ? S * 0.14 : 0) + Math.sin(q * Math.PI) * S * 0.12; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.lineTo(S * 0.3, S * 0.5); g.lineTo(-S * 0.3, S * 0.5); g.closePath(); g.fill();   // barba deshilachada
  g.restore(); g.globalAlpha = 1;
}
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
  // la cara del Lich (como en la serie) se alza detrás de él: capucha, cuernos, calavera de cuencas negras y boca abierta
  const sk = Math.min(1, dt / 0.45) * Math.min(1, (2.3 - dt) / 0.7); if (sk > 0) lcApparition(g, x, y - 96 - dt * 10, 62 * (0.85 + 0.15 * rkBack(Math.min(1, dt / 0.45))), sk, game.t);
  // calavera verde sobre cada mob aturdido
  for (const e of st.marks) { if (e.dead) continue; const ex = e.x - cx, ey = e.y - cy - e.r - 14 + Math.sin(game.t * 5 + e.x) * 2, a = k * Math.min(1, (dt - 0.15) / 0.2); if (a <= 0) continue; g.globalAlpha = a; g.fillStyle = `rgb(${LC_PALE})`; g.strokeStyle = '#052e16'; g.lineWidth = 1.2; g.beginPath(); g.arc(ex, ey, 5, Math.PI, 0); g.lineTo(ex + 3.5, ey + 5); g.lineTo(ex - 3.5, ey + 5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#052e16'; g.fillRect(ex - 3, ey - 1, 2, 2); g.fillRect(ex + 1, ey - 1, 2, 2); }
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
function drawLichBomb(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, t = z.t, R = z.r, land = t - LC_BOMB_FALL, out = Math.min(1, (z.life - t) / 2);
  let sd = z.seed; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  if (land < 0) {   // la bomba cae: sombra que crece, aviso de alcance y la bomba con aletas que se acerca al suelo
    const f = t / LC_BOMB_FALL, p = f * f;
    g.globalAlpha = 0.35 + 0.35 * f; g.strokeStyle = `rgb(${LC_G})`; g.lineWidth = 3; g.setLineDash([16, 12]); g.lineDashOffset = -t * 80; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.setLineDash([]);
    g.globalAlpha = 0.12 + 0.2 * f; g.fillStyle = `rgb(${LC_G})`; g.beginPath(); g.arc(x, y, R * f, 0, TAU); g.fill();
    g.globalAlpha = 0.5 * f; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 10, y + 10, 30 * (0.3 + 0.7 * f), 18 * (0.3 + 0.7 * f), 0.5, 0, TAU); g.fill();
    const sc = 1 + (1 - p) * 1.6, by = y - (1 - p) * 320; g.save(); g.translate(x, by); g.scale(sc, sc); g.rotate(0.5 + Math.sin(t * 9) * 0.04); g.globalAlpha = 1;
    hell(0, 0, 30, 15, 0, '#3f3f46', '#0c0a09', 2); hell(-6, -5, 16, 5, 0, 'rgba(255,255,255,.18)'); hrect(18, -16, 10, 32, '#27272a', '#0c0a09', 1.5, 2); g.fillStyle = '#52525b'; g.fillRect(20, -3, 14, 6);   // cuerpo, aletas
    g.fillStyle = `rgb(${LC_G})`; g.fillRect(-8, -15, 5, 30); g.fillStyle = '#facc15'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-20, 0); g.lineTo(-14, 6); g.closePath(); g.fill();   // banda verde y punta
    g.restore(); if (f > 0.85) game.shake = Math.max(game.shake, 3);
    return;
  }
  if (!z._boom) { z._boom = 1; rkGlow(z.x, z.y, R * 1.2, 0.5, '255,255,255'); rkGlow(z.x, z.y, R, 0.9, LC_G); rkRing(z.x, z.y, 20, R * 1.3, 0.9, 22, '240,253,244', 6); rkRing(z.x, z.y, 20, R, 0.7, 10, LC_G, 12);
    kjCracks(z.x, z.y, 40, R * 0.9, 16, 5, LC_G); rkRing(z.x, z.y, R, Math.max(VW, VH) * 1.2, 1.3, 7, LC_G, 0); kfx({ k: 'lccrater', x: z.x, y: z.y, r: R * 0.55, life: 5.5 }); for (let i = 0; i < 26; i++) rkChunk(z.x, z.y, Math.random() * TAU, rand(250, 520), i % 2 ? '#44403c' : '#14532d'); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; kjDust(z.x + Math.cos(a) * R * 0.45, z.y + Math.sin(a) * R * 0.45, 60, 1.4, Math.cos(a) * 220, Math.sin(a) * 220); } }
  const grow = rkOut(Math.min(1, land / 1.3)), k = out * Math.min(1, land / 0.15);
  { const vg = g.createRadialGradient(x, y, R * 0.3, x, y, Math.max(VW, VH)); vg.addColorStop(0, 'rgba(2,20,10,0)'); vg.addColorStop(1, `rgba(2,20,10,${0.65 * k})`); g.fillStyle = vg; g.fillRect(0, 0, VW, VH); }   // el mundo se oscurece alrededor
  if (Math.random() < 0.6 * k) rfx({ k: 'lcash', x: z.x + rand(-R * 1.6, R * 1.6), y: z.y + rand(-R * 1.4, R * 0.6), vx: rand(-15, 15), vy: rand(20, 50), life: rand(1.5, 2.5), s: rand(1.5, 3), hot: Math.random() < 0.4 });   // ceniza y brasas que caen  if (land < 0.25) { g.globalAlpha = 1 - land / 0.25; g.fillStyle = '#f0fdf4'; g.fillRect(0, 0, VW, VH); }   // destello blanco
  // anillo de condensación en el suelo (la «falda» del hongo) que se abre
  g.globalAlpha = 0.6 * k; g.strokeStyle = `rgb(${LC_PALE})`; g.lineWidth = 14 * (1 - grow * 0.5); g.beginPath(); g.ellipse(x, y, R * 0.9 * grow, R * 0.55 * grow, 0, 0, TAU); g.stroke();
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
  const sil = Math.min(1, Math.max(0, land - 1.0) / 0.9) * out; if (sil > 0) lcApparition(g, x, capY - capR * 0.15 - sil * 20, capR * 0.55 * (0.8 + 0.2 * sil), sil * 0.9, game.t);   // el Lich nace de la bomba: su cara sale de la copa del hongo
  if (Math.random() < 0.5 * k) { const a = Math.random() * TAU; lcSoul(z.x + Math.cos(a) * capR * 0.6, z.y - 90 * grow + Math.sin(a) * capR * 0.5, z.x + Math.cos(a) * capR * 1.4, z.y - 90 * grow + Math.sin(a) * capR - 60, 1.2); }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawLichGround(cx, cy) {
  for (const z of zones) if (z.type === 'evoz' && z.fx === 'greenfire') lcWellFx(z, cx, cy);
  for (const o of KFX) if (o.k === 'lcscorch') { const f = o.t / o.life, k = Math.min(1, o.t / 0.1) * (1 - f * f); ctx.globalAlpha = 0.45 * k; ctx.fillStyle = '#04140a'; ctx.beginPath(); ctx.arc(o.x - cx, o.y - cy, o.r, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * k * (0.6 + 0.4 * Math.sin(game.t * 6 + o.seed)); ctx.drawImage(rkGlowSpr(LC_G2), o.x - cx - o.r, o.y - cy - o.r, o.r * 2, o.r * 2); ctx.globalCompositeOperation = 'source-over'; }
  for (const o of KFX) if (o.k === 'lccrater') { const f = o.t / o.life, k = Math.min(1, o.t / 0.2) * (1 - f * f); ctx.globalAlpha = 0.55 * k; ctx.fillStyle = '#052e16'; ctx.beginPath(); ctx.arc(o.x - cx, o.y - cy, o.r, 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * k; ctx.drawImage(rkGlowSpr(LC_G2), o.x - cx - o.r, o.y - cy - o.r, o.r * 2, o.r * 2); ctx.globalCompositeOperation = 'source-over'; }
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
    else if (o.k === 'lchand') {   // mano de hueso que sale del pozo, cierra los dedos y se hunde
      const f = o.t / o.life, up = f < 0.3 ? f / 0.3 : f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1, grab = Math.min(1, Math.max(0, (f - 0.35) / 0.2)), x = o.x - cx, y = o.y - cy;
      g.save(); g.translate(x, y - up * 14); g.rotate(o.a); g.globalAlpha = Math.min(1, up * 1.5); g.strokeStyle = '#d9f99d'; g.lineCap = 'round';
      g.lineWidth = 4; g.beginPath(); g.moveTo(0, 14); g.lineTo(0, 2); g.stroke();   // muñeca
      for (let i = -2; i <= 2; i++) { const a = i * 0.35, L = 10 - Math.abs(i) * 1.5, c = grab * 0.9; g.lineWidth = 2; g.beginPath(); g.moveTo(i * 2, 0); g.lineTo(i * 2 + Math.sin(a) * L * 0.5, -L * 0.55); g.lineTo(i * 2 + Math.sin(a) * L * (0.5 - c * 0.6), -L * (1 - c * 0.7)); g.stroke(); }
      g.restore(); g.globalAlpha = 1;
      if (f > 0.5 && !o.done) { o.done = 1; rkSparks(o.x, o.y - 12, 3, 120, LC_G); }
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
