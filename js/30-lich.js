'use strict';
// =============================================================== El Lich: fuego verde, pozo de poder, mirada y «Caed»
// Estética: fuego verde fantasmal, oscuridad, calaveras y almas que suben. Solo visual (motor RFX y marcas KFX).

const LC_G = '74,222,128', LC_G2 = '34,197,94', LC_PALE = '187,247,208';

function lcFlames(x, y, n, sp) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) rfx({ k: 'lcflame', x: x + rand(-8, 8), y: y + rand(-8, 8), z: 0, vz: rand(40, 110) * (sp || 1), vx: rand(-20, 20), vy: rand(-20, 20), drag: 0.4, life: rand(0.4, 0.8), s: rand(7, 13) }); }
function lcSoul(x, y, tx, ty, life) { rfx({ k: 'lcsoul', x, y, sx: x, sy: y, tx, ty, life: life || rand(0.8, 1.2), ph: Math.random() * TAU }); }

// ---------------------------------------------------------------- 1) FUEGO VERDE: impacto
function lcFireHit(b, e) { const a = Math.atan2(b.vy, b.vx); rkGlow(b.x, b.y, 44, 0.2, LC_G); rkRing(b.x, b.y, 6, 36, 0.25, 3, LC_PALE, 0); lcFlames(b.x, b.y, 5); rkSparks(b.x, b.y, 4, 220, LC_G, a, 1); if (Math.random() < 0.35) lcSoul(e.x, e.y, e.x + rand(-20, 20), e.y - 60, 0.8); }

// ---------------------------------------------------------------- 2) POZO DE PODER: se abre, suelta almas y se apaga
function lcWellFx(z, cx, cy) {
  const st = z._lc || (z._lc = { open: false, last: 0, end: false });
  if (!st.open) { st.open = true; kjCracks(z.x, z.y, z.r * 0.2, z.r * 1.05, 10, 1.6, LC_G); rkRing(z.x, z.y, 10, z.r * 1.1, 0.5, 8, LC_G, 5); rkGlow(z.x, z.y, z.r, 0.35, LC_G); lcFlames(z.x, z.y, 14, 2); game.shake = Math.max(game.shake, 4); }
  if (game.t - st.last > 0.35 && z.life - z.t > 0.6) { st.last = game.t; const a = Math.random() * TAU, d = Math.random() * z.r * 0.8; lcSoul(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, z.x + Math.cos(a) * d * 0.6, z.y + Math.sin(a) * d * 0.6 - 90, 1.1); }
  if (z.life - z.t < 0.5 && !st.end) { st.end = true; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kjDust(z.x + Math.cos(a) * z.r * 0.6, z.y + Math.sin(a) * z.r * 0.6, 26, 0.9, 0, -20); } }
  const g = ctx, x = z.x - cx, y = z.y - cy, k = Math.min(1, z.t / 0.3, (z.life - z.t) / 0.5);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = (0.3 + 0.1 * Math.sin(game.t * 7)) * k; g.drawImage(rkGlowSpr(LC_G2), x - z.r * 0.6, y - z.r * 0.6, z.r * 1.2, z.r * 1.2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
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
    rkRing(Q.x, Q.y, 30, Math.max(VW, VH) * 0.85, 0.9, 16, LC_G, 10); rkGlow(Q.x, Q.y, 200, 0.5, LC_G); game.shake = Math.max(game.shake, 12);
    let n = 0; for (const e of enemies) { if (e.dead) continue; const ex = e.x - cx, ey = e.y - cy; if (ex < -30 || ey < -30 || ex > VW + 30 || ey > VH + 30 || n > 40) continue; n++;
      rfx({ k: 'jet', x: e.x, y: e.y, life: 0.6, h: rand(70, 110), lc: true }); lcFlames(e.x, e.y, 3, 1.5); if (n % 2) lcSoul(e.x, e.y, Q.x, Q.y - 20, rand(0.9, 1.4)); st.marks.push(e); }
  }
  const g = ctx, x = Q.x - cx, y = Q.y - cy, k = Math.min(1, dt / 0.25) * Math.min(1, (2.6 - dt) / 0.8);
  // oscuridad verde con el centro despejado
  const vg = g.createRadialGradient(x, y, 80, x, y, Math.max(VW, VH) * 0.8); vg.addColorStop(0, 'rgba(2,20,10,0)'); vg.addColorStop(1, `rgba(2,20,10,${0.6 * k})`); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
  // sombra de la calavera con cuernos que se alza detrás de él, con los ojos ardiendo
  const sk = Math.min(1, dt / 0.5) * Math.min(1, (2.2 - dt) / 0.6); if (sk > 0) {
    const sy = y - 90 - dt * 12, S = 80 * (0.8 + 0.2 * rkBack(Math.min(1, dt / 0.5)));
    g.globalAlpha = 0.55 * sk; g.fillStyle = '#052e16';
    g.beginPath(); g.ellipse(x, sy, S, S * 0.9, 0, 0, TAU); g.fill(); g.fillRect(x - S * 0.5, sy + S * 0.5, S, S * 0.45);
    g.beginPath(); g.moveTo(x - S * 0.7, sy - S * 0.5); g.quadraticCurveTo(x - S * 1.4, sy - S * 1.2, x - S * 1.1, sy - S * 1.6); g.quadraticCurveTo(x - S * 0.9, sy - S * 1.0, x - S * 0.35, sy - S * 0.75); g.fill();
    g.beginPath(); g.moveTo(x + S * 0.7, sy - S * 0.5); g.quadraticCurveTo(x + S * 1.2, sy - S * 0.9, x + S * 1.05, sy - S * 1.1); g.lineTo(x + S * 0.35, sy - S * 0.75); g.fill();   // el cuerno roto
    g.globalAlpha = 0.85 * sk; g.strokeStyle = `rgb(${LC_G})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, sy, S, S * 0.9, 0, Math.PI * 0.85, Math.PI * 2.15); g.stroke();
    g.fillStyle = `rgba(${LC_PALE},.8)`; for (let i = -2; i <= 2; i++) g.fillRect(x + i * S * 0.18 - S * 0.06, sy + S * 0.72, S * 0.12, S * 0.2);   // dientes
    g.fillStyle = '#000'; g.beginPath(); g.moveTo(x, sy + S * 0.2); g.lineTo(x - S * 0.1, sy + S * 0.42); g.lineTo(x + S * 0.1, sy + S * 0.42); g.closePath(); g.fill();   // nariz
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = sk; for (const s of [-1, 1]) { g.drawImage(rkGlowSpr(LC_G), x + s * S * 0.35 - 30, sy - 6 - 30, 60, 60); g.drawImage(rkGlowSpr('255,255,255'), x + s * S * 0.35 - 6, sy - 6 - 6, 12, 12); }
    g.globalCompositeOperation = 'source-over';
  }
  // calavera verde sobre cada mob aturdido
  for (const e of st.marks) { if (e.dead) continue; const ex = e.x - cx, ey = e.y - cy - e.r - 14 + Math.sin(game.t * 5 + e.x) * 2, a = k * Math.min(1, (dt - 0.15) / 0.2); if (a <= 0) continue; g.globalAlpha = a; g.fillStyle = `rgb(${LC_PALE})`; g.strokeStyle = '#052e16'; g.lineWidth = 1.2; g.beginPath(); g.arc(ex, ey, 5, Math.PI, 0); g.lineTo(ex + 3.5, ey + 5); g.lineTo(ex - 3.5, ey + 5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#052e16'; g.fillRect(ex - 3, ey - 1, 2, 2); g.fillRect(ex + 1, ey - 1, 2, 2); }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- capas
function drawLichGround(cx, cy) { for (const z of zones) if (z.type === 'evoz' && z.fx === 'greenfire') lcWellFx(z, cx, cy); }
function drawLichAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k === 'lcflame') { const f = o.t / o.life, s = o.s * (1 - f * 0.6), x = o.x - cx, y = o.y - cy - o.z; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * Math.min(1, f * 1.3)) * 0.9; g.drawImage(rkGlowSpr(f < 0.3 ? LC_PALE : LC_G), x - s, y - s * 1.3, s * 2, s * 2.6); g.globalCompositeOperation = 'source-over'; }
    else if (o.k === 'lcsoul') {   // alma: voluta pálida con cola que ondula hacia su destino
      const f = o.t / o.life, p = rkOut(f), x = o.sx + (o.tx - o.sx) * p - cx + Math.sin(o.t * 8 + o.ph) * 8 * (1 - p), y = o.sy + (o.ty - o.sy) * p - cy - Math.sin(Math.PI * p) * 40, a = Math.sin(Math.PI * f);
      g.globalCompositeOperation = 'lighter'; for (let i = 3; i >= 0; i--) { g.globalAlpha = a * (0.25 + 0.2 * (3 - i)); const r = 9 - i * 1.5; g.drawImage(rkGlowSpr(LC_PALE), x - r - (o.tx - o.sx) * 0.02 * i, y - r + i * 4, r * 2, r * 2); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = '#052e16'; g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 1, y - 2, 2, 2);
    }
  }
  g.globalAlpha = 1;
  for (const Q of players) if (!Q.dead && Q.c.id === 'lich' && Q.lcCaed !== undefined) lcCaedFx(Q, cx, cy);
}
