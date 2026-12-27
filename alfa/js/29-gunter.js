'use strict';
// =============================================================== Gunter: botellas, huevo, deslizarse y ORGALORG
// Estética: pingüino travieso que rompe botellas (cristal verde, líquido, charcos brillantes) y, por dentro, una
// entidad cósmica (estrellas violetas y doradas). Solo visual (motor RFX y marcas KFX).

const GU_GLASS = ['#bbf7d0', '#86efac', '#4ade80', '#dcfce7'], GU_GRN = '134,239,172', GU_VIO = '192,132,252', GU_GOLD = '250,204,21';

function guShards(x, y, n, a0, spread) { if (OPT.fx === 'bajo') n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = rand(90, 230); rfx({ k: 'gushard', x, y, z: rand(4, 14), vz: rand(120, 300), g: 900, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.5, life: rand(0.6, 1.0), rot: Math.random() * TAU, vr: rand(-16, 16), col: GU_GLASS[i % 4], s: rand(5, 9) }); } }
function guDrops(x, y, n, a0, spread, sp, ice) { for (let i = 0; i < n; i++) { const a = a0 === undefined ? Math.random() * TAU : a0 + rand(-spread, spread), v = (sp || 160) * rand(0.5, 1.2); rfx({ k: 'gudrop', x, y, z: 6, vz: rand(60, 180), g: 700, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.3, life: rand(0.4, 0.7), ice }); } }

// ---------------------------------------------------------------- 1) BOTELLAS: el cristal estalla
function guBottleHit(b, e) {
  const x = b.x, y = b.y, a = Math.atan2(b.vy, b.vx);
  rkGlow(x, y, 34, 0.15, '220,252,231'); rkRing(x, y, 4, 34, 0.22, 3, GU_GRN, 0);
  guShards(x, y, 10, a, 1.4); guDrops(x, y, 8, a, 1.6);
  kfx({ k: 'gupud', x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 8, r: rand(22, 30), life: 2.4, seed: Math.random() * 9 });
}
function guGlassSplash(e) { guShards(e.x, e.y, 5); }   // pasiva: los cristales salpican a los de alrededor

// ---------------------------------------------------------------- 2) HUEVO: se tambalea, se agrieta y revienta
function drawGuEgg(z, cx, cy) {
  const g = ctx, x = z.x - cx, y = z.y - cy, f = z.t / z.life, wob = Math.sin(z.t * (20 + f * 30)) * 0.25 * f, sc = 1.7 * (0.6 + 0.4 * rkBack(Math.min(1, z.t / 0.15)));
  if (!z._gu && z.life - z.t < 0.05) { z._gu = true; for (let i = 0; i < 8; i++) rfx({ k: 'gushell', x: z.x, y: z.y, z: 8, vz: rand(150, 260), g: 800, vx: rand(-110, 110), vy: rand(-110, 110), drag: 0.4, life: rand(0.6, 0.9), rot: Math.random() * TAU, vr: rand(-12, 12) }); rkGlow(z.x, z.y, 50, 0.25, '254,243,199'); avStars(z.x, z.y, 4, 110); kjDust(z.x, z.y, 16, 0.5); }
  g.globalAlpha = 0.3; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + 3, y + 12, 17, 7, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.save(); g.translate(x, y + 6); g.rotate(wob); g.scale(sc, sc);
  const eg = g.createRadialGradient(-4, -10, 1, 0, -6, 15); eg.addColorStop(0, '#fffbeb'); eg.addColorStop(1, '#fde68a'); g.fillStyle = eg; g.strokeStyle = '#78350f'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(7, -20, 10.6, -9, 10.2, -3.6); g.bezierCurveTo(9.6, 4.6, 4.6, 7, 0, 7); g.bezierCurveTo(-4.6, 7, -9.6, 4.6, -10.2, -3.6); g.bezierCurveTo(-10.6, -9, -7, -20, 0, -20); g.closePath(); g.fillStyle = dvBola(0, -5, 13.5, -0.55, -0.83, ['#ffffff', '#fdf3dc', '#e9cf9c', '#b5894a']); g.fill(); g.strokeStyle = '#5b3410'; g.lineWidth = 1.5; g.stroke();
  g.save(); g.clip(); for (let i = 0; i < 17; i++) { g.fillStyle = i % 3 ? 'rgba(166,112,56,.6)' : 'rgba(120,150,190,.6)'; g.beginPath(); g.ellipse((srnd(i, 641) - 0.5) * 19, -19 + srnd(i, 642) * 26, 0.6 + srnd(i, 643) * 1.1, 0.5 + srnd(i, 644) * 0.9, i, 0, TAU); g.fill(); } g.globalAlpha = 0.75; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-4, -12, 1.9, 4, 0.5, 0, TAU); g.fill(); g.restore();
  if (f > 0.35) { g.strokeStyle = '#78350f'; g.lineWidth = 1.4; g.beginPath(); const k = Math.min(1, (f - 0.35) / 0.5); g.moveTo(-9, -6); for (let i = 1; i <= Math.ceil(6 * k); i++) { const m = Math.min(1, 6 * k - i + 1), y0 = i > 1 ? (i % 2 ? 2 : -3) : 0; g.lineTo(-9 + (i - 1 + m) * 3, -6 + y0 + ((i % 2 ? -3 : 2) - y0) * m); } g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- 3) DESLIZARSE de barriga
function guPista(g, o, cx, cy) {   // pista de hielo pulido: orilla escarchada irregular, hielo azul, dos surcos blancos y reflejos que corren
  const x = o.x1 - cx, y = o.y1 - cy, L = Math.hypot(o.x2 - o.x1, o.y2 - o.y1), a = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), al = Math.min(1, (1 - o.t / o.life) * 1.8), n = Math.max(4, Math.round(L / 9)); if (L < 6) return;
  const im = artGet('fx-pista'); if (im) {   // modelada (arte/pista.py): las dos puntas tal cual y en medio lo que haga falta
    const K = 3.6, h = 192 / K, W = L + 16, ca = Math.min(W / 2, 40), B = Math.min(1440 - 70 - ca * K, (W - ca * 0.5) * K); g.save(); g.translate(x, y); g.rotate(a); g.translate(-8, 0); g.globalAlpha = al; g.imageSmoothingQuality = 'high';
    const X = W - ca, f = ca * 0.5, n6 = 8; g.drawImage(im, 0, 0, B, 192, 0, -h / 2, X + 0.5, h);   // cuerpo seguido desde la punta de atrás
    for (let i = 0; i < n6; i++) { const u = f * i / n6; g.globalAlpha = al * (i + 1) / n6; g.drawImage(im, 1440 - ca * K + u * K - f * K, 0, f * K / n6 + 1, 192, X - f + u, -h / 2, f / n6 + 0.3, h); }   // y la de delante, fundida para que no se note el corte
    g.globalAlpha = al; g.drawImage(im, 1440 - ca * K, 0, ca * K, 192, X, -h / 2, ca, h);
    if (OPT.fx !== 'bajo') { g.globalCompositeOperation = 'screen'; for (let i = 0; i < L / 60; i++) { const u = 14 + (i * 60 + 24 * srnd(i, 6203)) % L; g.globalAlpha = al * 0.55 * Math.max(0, Math.sin(game.t * 3 + i * 1.7)); g.save(); g.transform(1, 0, -0.7, 1, u, 0); g.drawImage(cdSoft('235,250,255'), -9, -20, 18, 40); g.restore(); } }
    g.restore(); return; }
  const borde = (w, k) => { const p = new Path2D(); for (const s of [1, -1]) for (let j = 0; j <= n; j++) { const i = s > 0 ? j : n - j, u = i / n, e = Math.min(1, Math.sqrt(Math.min(u * L, (1 - u) * L) / 15) + 0.05); p.lineTo(u * L, s * e * (w + k * (srnd(i, s > 0 ? 6201 : 6202) - 0.5))); } p.closePath(); return p; };
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 0.3 * al; g.fillStyle = '#062338'; g.save(); g.translate(1, 3); g.fill(borde(18, 7)); g.restore(); g.globalAlpha = 0.8 * al; g.fillStyle = '#e6f6ff'; g.fill(borde(17, 8)); g.globalAlpha = 0.85 * al; g.fillStyle = '#6db8df'; const P2 = borde(13, 3); g.fill(P2);
  g.clip(P2); g.globalAlpha = 0.5 * al; g.fillStyle = '#3f8fbf'; g.fill(borde(7, 4)); g.strokeStyle = '#ffffff'; for (const s of [-1, 1]) { g.globalAlpha = 0.75 * al; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(i / n * L, s * (6 + 0.8 * Math.sin(i * 1.3 + s))); g.stroke(); }
  for (let i = 0; i < L / 46; i++) { const u = (i * 46 + 20 + 24 * srnd(i, 6203)) % L; g.globalAlpha = al * (0.25 + 0.3 * Math.max(0, Math.sin(game.t * 3 + i * 1.7))); g.save(); g.transform(1, 0, -0.7, 1, u, 0); g.fillStyle = '#ffffff'; g.fillRect(0, -14, 9, 28); g.fillRect(13, -14, 3, 28); g.restore(); }
  g.restore();
}
function guSlideFx(Q, cx, cy) {
  const dt = game.t - Q.guSlide; if (!(dt >= 0 && dt < 0.9)) return;
  const st = Q._gu || (Q._gu = {}), active = !!Q.dash;
  if (st.slide !== Q.guSlide) { st.slide = Q.guSlide; st.last = null; st.pista = null; guDrops(Q.x, Q.y, 8, undefined, 0, 120, 1); rkRing(Q.x, Q.y, 8, 50, 0.3, 4, '186,230,253', 0); }
  if (active) {
    const a = Math.atan2(Q.dash.vy, Q.dash.vx);
    if (!st.pista) st.pista = kfx({ k: 'guslick', x: Q.x, y: Q.y, x1: Q.x, y1: Q.y, x2: Q.x, y2: Q.y, life: 2.4 }); else { st.pista.x2 = Q.x; st.pista.y2 = Q.y; st.pista.t = 0; }
    if (!st.last || game.t - st.lt > 0.03) { st.last = [Q.x, Q.y]; st.lt = game.t; }
    if (Math.random() < 0.7) for (const k of [-1, 1]) guDrops(Q.x - Math.sin(a) * k * 12, Q.y + Math.cos(a) * k * 12, 1, a + Math.PI + k * 1.2, 0.3, 140, 1);
    for (const e of enemies) { if (e.dead || e._guS === Q.guSlide) continue; if ((e.x - Q.x) ** 2 + (e.y - Q.y) ** 2 < (Q.r + e.r + 8) ** 2) { e._guS = Q.guSlide; jkPow(e.x, e.y, 24, 0.22); avStars(e.x, e.y, 3, 120); } }
    const g = ctx, x = Q.x - cx, y = Q.y - cy; g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const off = (i - 1.5) * 8, bx = x - Math.cos(a) * (22 + i * 5) - Math.sin(a) * off, by = y - Math.sin(a) * (22 + i * 5) + Math.cos(a) * off; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - Math.cos(a) * 24, by - Math.sin(a) * 24); g.stroke(); }
  } else st.last = null;
}

// ---------------------------------------------------------------- 4) ORGALORG: transformación cósmica y aura de estrellas
// El ser cósmico visto desde arriba: hoja de piezas fx-orga (arte/orga.py, 2 px por unidad): cuerpo, cabeza con astas, brazo, antebrazo y mano. Mira hacia Q.angle; los brazos se doblan solos por el codo
function orgaPinta(g, x, y, t, Q) {
  const im = artGet('fx-orga'); if (!im) return false;
  const pz = (sx, sy, sw, sh, ox, oy, k = 1) => g.drawImage(im, sx * 2, sy * 2, sw * 2, sh * 2, -ox, -oy, sw * k, sh), A = Q.angle || 0, low = OPT.fx === 'bajo', fl = Math.sin(t * 1.6), al = g.globalAlpha, luz = (rgb, X, Y, r, a) => { g.globalAlpha = al * a; g.drawImage(cdSoft(rgb), X - r, Y - r, r * 2, r * 2); g.globalAlpha = al; };
  const at = Q.tent && Q.tent.t > 0 ? Math.sin(Math.PI * (1 - Q.tent.t / 0.3)) : 0, aa = at ? angDiff(Q.tent.a, A) : 0, lado = aa >= 0 ? 1 : -1, R = 176 * (Q.orgaR || 1);
  g.save(); g.translate(x, y); luz('6,3,18', 10 + fl * 2, 16 + fl * 3, 92 - fl * 4, 0.75); g.globalCompositeOperation = 'lighter'; luz('250,190,40', 0, 0, 150, 0.3 + 0.06 * fl); luz('52,211,153', 0, 0, 104, 0.18); g.globalCompositeOperation = 'source-over';
  g.rotate(A); g.scale(1 + fl * 0.012, 1 + fl * 0.012);
  const brazo = l => {
    const pega = at > 0 && l === lado, w = t * 2.1 + l * 1.1, bx = 66 + 9 * Math.sin(w), by = l * (72 + 9 * Math.cos(w * 0.8)), hx = pega ? bx + (Math.cos(aa) * R - bx) * at : bx, hy = pega ? by + (Math.sin(aa) * R - by) * at : by, sx = -4, sy = l * 46, dx = hx - sx, dy = hy - sy, D = Math.max(20, Math.hypot(dx, dy)), k = Math.max(1, D / 122), L = 63 * k, q = Math.acos(clamp(D / 2 / L, -1, 1)), a1 = Math.atan2(dy, dx) + l * q, ex = sx + Math.cos(a1) * L, ey = sy + Math.sin(a1) * L, a2 = Math.atan2(hy - ey, hx - ex);
    if (!low) for (const [X, Y] of [[ex, ey], [hx, hy]]) luz('0,0,0', X - 8, Y + 8, 26, 0.32);
    g.save(); g.translate(ex, ey); g.rotate(a2); pz(294, 82, 80, 28, 12, 14, k); g.restore(); g.save(); g.translate(hx, hy); g.rotate(a2 + l * 0.12 * Math.sin(w * 1.7)); pz(302, 132, 54, 48, 14, 24); g.restore(); g.save(); g.translate(sx, sy); g.rotate(a1); pz(292, 24, 82, 32, 14, 16, k); g.restore();
    if (pega) { g.globalCompositeOperation = 'lighter'; luz('255,226,120', hx, hy, 46, 0.7 * at); g.globalCompositeOperation = 'source-over'; }
  };
  g.save(); g.rotate(0.05 * Math.sin(t * 1.1)); pz(2, 22, 156, 156, 78, 78); g.restore(); brazo(-1); brazo(1);
  luz('0,0,0', 14, 6, 44, 0.4); g.save(); g.translate(24 + 2 * fl, 0); g.rotate(0.1 * Math.sin(t * 1.3)); pz(166, 8, 104, 184, 56, 92); g.globalCompositeOperation = 'lighter'; const b = 0.45 + 0.3 * Math.sin(t * 4); for (const [X, Y] of [[8, -9.6], [8, 9.6], [22.4, 0]]) luz('52,232,150', X, Y, 13, b); g.restore();
  g.restore(); return true;
}
function guOrgaFx(Q, cx, cy, lay) {
  const st = Q._gu || (Q._gu = {}), on = Q.orga > 0, g = ctx, x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (lay === 0) {
    if (on && !st.orga) {   // despertar: estrellas que caen hacia él, destello violeta y dorado, onda y grietas
      st.orga = { t0: t }; rkGlow(Q.x, Q.y, 220, 0.5, GU_VIO); rkGlow(Q.x, Q.y, 120, 0.35, GU_GOLD); rkRing(Q.x, Q.y, 20, 320, 0.7, 12, GU_VIO, 8); rkRing(Q.x, Q.y, 10, 200, 0.5, 5, GU_GOLD, 0);
      kjCracks(Q.x, Q.y, 40, 180, 12, 2.5, GU_VIO); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; rkBolt(Q.x, Q.y, Q.x + Math.cos(a) * rand(90, 160), Q.y + Math.sin(a) * rand(90, 160), 0.35, i % 2 ? GU_VIO : GU_GOLD); }
      for (let i = 0; i < 18; i++) rfx({ k: 'gustar', x: Q.x, y: Q.y, life: rand(0.8, 1.4), a: Math.random() * TAU, d0: rand(160, 260), in: true, s: rand(3, 6) });
    }
    if (!on && st.orga) { st.orga = null; rkGlow(Q.x, Q.y, 120, 0.4, GU_VIO); jkCloud(Q.x, Q.y, 50, 0.5); for (let i = 0; i < 10; i++) rfx({ k: 'gustar', x: Q.x, y: Q.y, life: rand(0.6, 1), a: Math.random() * TAU, d0: rand(20, 40), out: true, s: rand(3, 5) }); }
    if (!on) return;
    const k = Math.min(1, (t - st.orga.t0) / 0.6) * Math.min(1, Q.orga / 0.6);
    g.globalAlpha = 0.45 * k; g.drawImage(rkSpr('gucosmos', 256, (q, S) => { const gr = q.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(46,16,101,.9)'); gr.addColorStop(0.6, 'rgba(30,10,60,.5)'); gr.addColorStop(1, 'rgba(20,6,40,0)'); q.fillStyle = gr; q.fillRect(0, 0, S, S); }), x - 150, y - 150, 300, 300);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {   // estrellas del cosmos que giran a su alrededor (repetibles)
      const a = srnd(i, 1) * TAU + t * (0.2 + srnd(i, 2) * 0.4), d = 40 + srnd(i, 3) * 110, tw = 0.5 + 0.5 * Math.sin(t * (3 + srnd(i, 4) * 5) + i), s = 1.5 + srnd(i, 5) * 2.5;
      g.globalAlpha = tw * k; g.fillStyle = i % 4 ? '#e9d5ff' : '#fde68a'; avStar(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, s * 1.6, t); g.fill();
    }
    g.globalAlpha = (0.35 + 0.1 * Math.sin(t * 4)) * k; g.drawImage(rkGlowSpr(GU_VIO), x - 110, y - 110, 220, 220);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- capas
function drawGunterGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) {
    if (o.k === 'gupud') {   // charco verde que brilla y se seca
      const f = o.t / o.life, x = o.x - cx, y = o.y - cy, r = o.r * rkOut(Math.min(1, o.t / 0.2)); g.globalAlpha = 0.6 * (1 - f);
      g.fillStyle = '#16a34a'; g.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU, rr = r * (0.75 + 0.25 * Math.sin(a * 3 + o.seed)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); } g.closePath(); g.fill();
      g.globalAlpha = 0.6 * (1 - f); g.fillStyle = '#dcfce7'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.2, r * 0.25, r * 0.1, -0.4, 0, TAU); g.fill();
    } else if (o.k === 'guslick') {   // estela mojada del deslizamiento, con brillo
      guPista(g, o, cx, cy);
    }
  }
  g.globalAlpha = 1;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'gunter') continue; guOrgaFx(Q, cx, cy, 0); if (Q.guSlide !== undefined) guSlideFx(Q, cx, cy); }
}
function drawGunterAir(cx, cy) {
  const g = ctx;
  for (const o of RFX) {
    if (o.k !== 'gushard' && o.k !== 'gudrop' && o.k !== 'gushell' && o.k !== 'gustar') continue;
    const f = o.t / o.life;
    if (o.k === 'gustar') {   // estrellas que caen hacia él (o salen al volver a ser pingüino)
      const Q = players[0], p = o.in ? rkOut(f) : 1 - rkOut(f), d = o.in ? o.d0 * (1 - p) : o.d0 + 120 * (1 - p), x = o.x - cx + Math.cos(o.a) * d, y = o.y - cy + Math.sin(o.a) * d;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.PI * f); g.fillStyle = '#f5d0fe'; avStar(g, x, y, o.s * 1.6, game.t * 4); g.fill(); g.globalCompositeOperation = 'source-over'; continue;
    }
    const x = o.x - cx, y = o.y - cy - o.z, a = Math.min(1, (1 - f) * 4);
    if (o.z > 2) { g.globalAlpha = 0.25 * a; g.fillStyle = '#000'; g.beginPath(); g.ellipse(o.x - cx, o.y - cy, 3, 1.5, 0, 0, TAU); g.fill(); }
    g.globalAlpha = a;
    if (o.k === 'gudrop') { lgGota(g, x, y, 2.6, o.vx, (o.vy || 0) - (o.vz || 0), o.ice ? '#c9ecff' : '#4ade80', 1); continue; }
    g.save(); g.translate(x, y); g.rotate(o.rot);
    if (o.k === 'gushard') { g.fillStyle = o.col; g.strokeStyle = '#14532d'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(o.s, 0); g.lineTo(-o.s * 0.6, -o.s * 0.35); g.lineTo(-o.s * 0.4, o.s * 0.4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-1, -1, 2, 1); }
    else { g.fillStyle = '#fef3c7'; g.strokeStyle = '#78350f'; g.lineWidth = 1; g.beginPath(); g.moveTo(5, 0); g.lineTo(0, -4); g.lineTo(-4, -1); g.lineTo(-2, 4); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
  }
  g.globalAlpha = 1;
}
