'use strict';
// =============================================================== Titán (Invincible / Mark Grayson): puñetazos viltrumitas, Picado y caída desde el cielo
// Estética de la serie: golpes secos que salpican sangre, estampidos sónicos al acelerar (anillo de vapor), vuelo
// azul y amarillo, y el rótulo «INVENCIBLE» gigante al estrellarse (como la cabecera de la serie, que se mancha de
// sangre). Solo visual (motor RFX y marcas KFX); todo sale de campos sincronizados: los tajos 'punch', Q.dash y
// Q.flight. Prefijo `iv`.
const IV_Y = '250,204,21', IV_B = '37,99,235', IV_W = '226,240,255';

// ---------------------------------------------------------------- ficha: traje amarillo con hombros y guantes azules, antifaz azul con lentes blancas
function ivHeroWeapon(g) {
  const r = g.r, b = g.rc * 6, sw = g.swing || 1;
  for (const s of [-1, 1]) {   // hombros azules del traje con volumen
    hell(r * 0.02, s * r * 0.86, r * 0.42, r * 0.36, 0, '#1d4ed8', '#0b1f5c', 1.1);
    hell(-r * 0.08, s * r * 0.86 - r * 0.12, r * 0.18, r * 0.12, 0, 'rgba(191,219,254,.5)');
  }
  hhand(10 + (sw > 0 ? b * 2 : 0), -g.r * 0.65, '#1d4ed8', '#0b1f5c', 5.2); hhand(10 + (sw < 0 ? b * 2 : 0), g.r * 0.65, '#1d4ed8', '#0b1f5c', 5.2);
}
function ivHeroTop(g) {   // pelo negro revuelto, más largo hacia atrás
  const r = g.r; ctx.beginPath(); const n = 9;
  for (let i = 0; i <= n * 2; i++) { const a = 0.9 + (TAU - 1.8) * i / (n * 2), back = (1 - Math.cos(a)) / 2, rr = i % 2 ? r * 0.9 : r * (1.02 + back * 0.32); ctx.lineTo(-r * 0.12 + Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = '#111827'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.strokeStyle = '#374151'; ctx.lineWidth = 1.2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-r * 0.1, i * r * 0.12); ctx.lineTo(-r * 0.95, i * r * 0.3); ctx.stroke(); }
}
function ivHeroFace(g) {   // antifaz azul que envuelve los ojos, con las lentes blancas de la serie
  const r = g.r;
  ctx.fillStyle = '#1d4ed8'; ctx.strokeStyle = '#0b1f5c'; ctx.lineWidth = 1; ctx.beginPath();
  ctx.moveTo(r * 0.3, -r * 0.82); ctx.quadraticCurveTo(r * 0.78, -r * 0.5, r * 0.72, 0); ctx.quadraticCurveTo(r * 0.78, r * 0.5, r * 0.3, r * 0.82); ctx.lineTo(r * 0.42, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { hell(r * 0.56, s * r * 0.34, 2.2, 3.6, s * 0.25, '#f8fafc', '#94a3b8', 0.6); }
  hell(r * 0.66, 0, 1.6, r * 0.22, 0, '#e8b88a');   // nariz y boca asoman por debajo
}

// ---------------------------------------------------------------- puñetazos: golpe seco, onda, salpicadura roja y polvo
function ivPunchFx(s) {
  if (s._iv) return; s._iv = true; const R = s.range + 14; let hit = 0;
  for (const e of enemies) {
    if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy > (R + e.r) ** 2) continue; let da = Math.atan2(dy, dx) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > (s.arc || 1) / 2 + 0.3) continue;
    if (++hit > 3) break;
    const ix = e.x - Math.cos(s.ang) * e.r * 0.6, iy = e.y - Math.sin(s.ang) * e.r * 0.6;
    rkGlow(ix, iy, 50, 0.16, IV_W); rfx({ k: 'ivboom', x: ix, y: iy, a: s.ang, life: 0.3, r: e.r + 14 }); rkRing(ix, iy, 6, e.r + 30, 0.25, 3, IV_W, 0);
    for (let i = 0; i < 7; i++) { const a = s.ang + rand(-0.7, 0.7), v = rand(160, 340); rfx({ k: 'ivblood', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.02, life: rand(0.45, 0.75), s: rand(2.4, 4.2) }); }
    kfx({ k: 'ivsplat', x: e.x + Math.cos(s.ang) * rand(10, 26), y: e.y + Math.sin(s.ang) * rand(10, 26), a: s.ang, r: rand(5, 9), life: 3 });
  }
  if (hit) game.shake = Math.max(game.shake, 2.5);
}

// ---------------------------------------------------------------- vigilancia: Picado (Q.dash) y la ulti (Q.flight)
function ivWatch(Q, dt) {
  const st = Q._iv || (Q._iv = {});
  const dash = !!(Q.dash && !Q.dash.charge);
  if (dash && !st.dash) {   // arranque del Picado: estampido sónico (anillo de vapor) detrás y polvo
    st.dash = 1; const a = Math.atan2(Q.dash.vy, Q.dash.vx); st.da = a;
    rfx({ k: 'ivcone', x: Q.x, y: Q.y, a, life: 0.45, r: 34 }); rkRing(Q.x, Q.y, 10, 60, 0.3, 4, IV_W, 0);
    for (let i = 0; i < 6; i++) kjDust(Q.x, Q.y, rand(14, 22), rand(0.4, 0.7), -Math.cos(a + rand(-0.8, 0.8)) * rand(120, 220), -Math.sin(a + rand(-0.8, 0.8)) * rand(120, 220));
    game.shake = Math.max(game.shake, 4);
  }
  if (dash) { st.dg = (st.dg || 0) - dt; if (st.dg <= 0) { st.dg = 0.03; rfx({ k: 'ivghost', o: Q, x: Q.x, y: Q.y, a: st.da, life: 0.25, r: Q.r }); } }
  if (!dash && st.dash) {   // frena clavando los pies: cráter pequeño, losas, piedras y polvo hacia delante
    st.dash = 0; rkGlow(Q.x, Q.y, 70, 0.22, IV_W); rfx({ k: 'pisada', q: Q, x: Q.x, y: Q.y, a: st.da || 0, r: 92, life: 1.5 }); game.shake = Math.max(game.shake, 7);
    for (let i = 0; i < 9; i++) { const a = (st.da || 0) + rand(-1.1, 1.1); kjDust(Q.x, Q.y, rand(16, 28), rand(0.5, 0.9), Math.cos(a) * rand(120, 300), Math.sin(a) * rand(120, 300)); } for (let i = 0; i < 7; i++) rkChunk(Q.x, Q.y, (st.da || 0) + rand(-1.3, 1.3), rand(140, 300), i % 2 ? '#57534e' : '#a8a29e');
  }
  if (Q.flight && !st.fly) {   // despega: estampido hacia arriba, polvo en corro y un anillo de vapor
    st.fly = 1; st.fx = Q.x; st.fy = Q.y; st.ft = game.t;
    rfx({ k: 'ivlift', x: Q.x, y: Q.y, life: 0.8 }); for (let k = 0; k < 2; k++) rkRing(Q.x, Q.y, 14, 110 + k * 60, 0.45 + k * 0.1, 6 - k * 2, IV_W, 4);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kjDust(Q.x, Q.y, rand(18, 28), rand(0.6, 0.9), Math.cos(a) * rand(200, 300), Math.sin(a) * rand(200, 300)); }
    kjCracks(Q.x, Q.y, 8, 60, 7, 1.2); game.shake = Math.max(game.shake, 8);
  }
  if (!Q.flight && st.fly) {   // ¡se estrella!: estela desde el cielo, cráter, onda de polvo, rocas y el rótulo
    st.fly = 0;
    rfx({ k: 'ivmeteor', x: Q.x, y: Q.y, life: 0.35 }); rfx({ k: 'ivtitle', x: Q.x, y: Q.y, life: 2.2 });
    rkGlow(Q.x, Q.y, 220, 0.4, IV_W); for (let k = 0; k < 3; k++) rkRing(Q.x, Q.y, 20, 200 + k * 90, 0.5 + k * 0.15, 12 - k * 3, k === 1 ? IV_Y : IV_W, 8);
    kfx({ k: 'crater', x: Q.x, y: Q.y, r: 90, life: 5 }); kjCracks(Q.x, Q.y, 26, 230, 16, 3.5);
    for (let i = 0; i < 18; i++) rkChunk(Q.x, Q.y, Math.random() * TAU, rand(220, 440), i % 3 ? '#57534e' : '#a8a29e');
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; kjDust(Q.x + Math.cos(a) * 40, Q.y + Math.sin(a) * 40, rand(28, 40), rand(1, 1.4), Math.cos(a) * rand(280, 380), Math.sin(a) * rand(280, 380)); }
    for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, d = rand(60, 230); kfx({ k: 'ivsplat', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, a, r: rand(7, 13), life: 4 }); }
  }
}

// ---------------------------------------------------------------- la ulti mientras vuela: sombra que crece y mira en el suelo
function ivCuerpo(g, Q, x, y, a, s, al, t) {   // él mismo planeando por encima: puño por delante, piernas juntas y el aire que se abre a los lados
  if (al <= 0) return; const im = rkSpr('ivcuerpo', 128, (q, N) => {
    q.translate(N / 2, N / 2); q.lineCap = q.lineJoin = 'round'; const tr = (w, col, p) => { q.lineWidth = w; q.strokeStyle = col; q.beginPath(); q.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); q.stroke(); };
    const L = [[-6, -4.5, -26, -4, -45, -3], [-6, 4.5, -25, 5, -41, 5.5]], A = [2, -10, 16, -13, 33, -9], B = [2, 10, -7, 17, -17, 15];
    for (const p of L) tr(13, '#0b1020', p); tr(12, '#0b1020', A); tr(11.5, '#0b1020', B);   // contorno
    for (const p of L) { tr(8.5, '#1f6fc4', p); tr(8.5, '#f5c518', [(p[2] + p[4]) / 2, (p[3] + p[5]) / 2, p[4], p[5]]); tr(2, '#ffe98a', [(p[2] + p[4]) / 2 - 2, p[3] - 2.2, p[4] + 2, p[5] - 2.2]); tr(2, '#6cb2f2', [p[0], p[1] - 2.2, p[2] + 2, p[3] - 2.2]); }
    tr(7.5, '#1f6fc4', A); tr(7, '#1f6fc4', B); tr(1.8, '#6cb2f2', [4, -12.4, 16, -15, 24, -13.4]); q.fillStyle = '#0b1020'; q.beginPath(); q.arc(35, -8.6, 7.6, 0, TAU); q.arc(-18, 15, 6.8, 0, TAU); q.fill(); q.fillStyle = '#f5c518'; q.beginPath(); q.arc(35, -8.6, 5.4, 0, TAU); q.fill(); q.beginPath(); q.arc(-18, 15, 4.7, 0, TAU); q.fill(); q.fillStyle = '#ffe98a'; q.beginPath(); q.arc(36, -10.4, 2, 0, TAU); q.fill();
  });
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.globalAlpha = al; g.drawImage(im, -64, -64, 128, 128); g.save(); g.rotate(-a); drawAvatar(Q.c, 0, 0, a, { t, big: true, sinArma: true }); g.restore();
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.strokeStyle = '#dff1ff'; for (let i = 0; i < (OPT.fx === 'bajo' ? 4 : 8); i++) { const u = (t * (1.5 + srnd(i, 9511)) + srnd(i, 9512)) % 1, yy = (i % 2 ? 1 : -1) * (14 + 14 * srnd(i, 9513)), xx = 46 - 130 * u, L = 14 + 18 * srnd(i, 9514); g.globalAlpha = al * 0.5 * Math.sin(Math.PI * u); g.lineWidth = 1.2; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - L, yy); g.stroke(); }
  g.restore(); g.globalAlpha = 1;
}
function ivFlightDraw(Q, cx, cy) {
  const g = ctx, f = Q.flight, el = 5 - f.t, up = Math.min(1, el / 0.5), x = Q.x - cx, y = Q.y - cy, t = game.t;
  if (up < 1) {   // sube a toda velocidad, cada vez más pequeño, con estela
    g.save(); g.globalAlpha = 1 - up; g.translate(x, y - up * 300); g.scale(1 - up * 0.5, 1 - up * 0.5); drawAvatar(Q.c, 0, 0, -Math.PI / 2, { t }); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - up) * 0.6; g.drawImage(rkGlowSpr(IV_Y), x - 14, y - up * 300, 28, up * 300 + 20); g.restore();
  }
  const mx = (Q.aimX || Q.x) - cx, my = (Q.aimY || Q.y) - cy, k = Math.min(1, el / 0.8), last = f.t < 1.2 ? 1 - f.t / 1.2 : 0;
  const ang = Math.sin(t * 0.9) * 0.5 - 0.6, sB = (1.7 + last * 1.6) * k, bx = mx - 34 * (1 - last), by = my + 46 * (1 - last), so = rkSpr('ivsombra', 160, (q, N) => {   // silueta de alguien en pleno vuelo: puño por delante, capa y piernas juntas, difuminada
    q.translate(N / 2, N / 2); q.fillStyle = '#05070d'; q.strokeStyle = '#05070d'; q.lineCap = 'round'; for (let h = 5; h >= 0; h--) { const e = h * 2; q.globalAlpha = h ? 0.13 : 0.6; q.beginPath(); q.ellipse(0, 0, 19 + e, 11 + e, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(20, 0, 8 + e, 0, TAU); q.fill(); q.lineWidth = 7 + e * 2; q.beginPath(); q.moveTo(8, -9); q.lineTo(48, -7); q.moveTo(6, 9); q.lineTo(-4, 19); q.lineTo(-20, 16); q.moveTo(-14, -4); q.lineTo(-46, -5); q.moveTo(-14, 4); q.lineTo(-44, 6); q.stroke(); } });
  g.save(); g.globalAlpha = (0.8 + last * 0.2) * k; g.translate(bx, by); g.rotate(ang); g.scale(sB, sB); g.drawImage(so, -80, -80); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; const u = (t * 0.75) % 1; efOnda(g, mx, my, 250 * (1 - u * 0.72), 0.75 - u * 0.6, '#ffd34a', Math.sin(Math.PI * u) * (0.35 + last * 0.4) * k, true);   // el aire se comprime hacia el punto de caída
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgb(255,196,60)'; g.globalAlpha = (0.72 + last * 0.28) * k * (last ? 0.8 + 0.2 * Math.sin(t * 22) : 1); efAlcance(g, mx, my, 250, 0.9); g.globalCompositeOperation = 'lighter'; g.translate(mx, my);   // alcance de la caída: canto de luz continuo
  for (let m = 0; m < 4; m++) { const a = m * TAU / 4 - t * 1.1, d = 17 + 9 * (1 - last) + 3 * Math.sin(t * 8); g.globalAlpha = 0.95 * k; g.save(); g.rotate(a); g.fillStyle = '#5cb8ff'; g.beginPath(); g.moveTo(d, 0); g.lineTo(d + 26, -6); g.lineTo(d + 20, 0); g.lineTo(d + 26, 6); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(d + 2, 0); g.lineTo(d + 19, -2.4); g.lineTo(d + 16, 0); g.lineTo(d + 19, 2.4); g.closePath(); g.fill(); g.restore(); }
  g.restore(); ivCuerpo(g, Q, mx + 74 * (1 - last) + Math.sin(t * 1.7) * 5, my - 112 * (1 - last) + Math.cos(t * 1.3) * 5, ang, (1.5 - 0.35 * last), up >= 1 ? k : 0, t);
  g.save(); g.font = '900 14px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.7)'; const tx = `Q para caer · ${f.t.toFixed(1)} s`; g.strokeText(tx, mx, my - 34); g.fillStyle = '#fde68a'; g.fillText(tx, mx, my - 34); g.restore();
}

// ---------------------------------------------------------------- capas
function drawIvGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) {   // salpicaduras en el suelo
    if (o.k !== 'ivsplat') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (efPintura(g, x, y, o.r * 1.7, '#8c1414', Math.abs(o.a * 7 + o.x) % 50, Math.min(1, (1 - f) * 2.5) * 0.9, Math.min(1, o.t * 9))) continue;
    g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = 0.75 * Math.min(1, (1 - f) * 2.5); g.fillStyle = '#7f1d1d';
    g.beginPath(); g.ellipse(0, 0, o.r * 1.3, o.r * 0.8, 0, 0, TAU); g.fill();
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.5, d = o.r * (1.5 + (i % 2) * 0.5); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, o.r * 0.25, 0, TAU); g.fill(); }
    g.fillStyle = '#b91c1c'; g.globalAlpha *= 0.7; g.beginPath(); g.ellipse(-o.r * 0.2, -o.r * 0.15, o.r * 0.6, o.r * 0.35, 0, 0, TAU); g.fill();
    g.restore();
  }
}
function drawIvAir(cx, cy) {
  const g = ctx, dt = Math.min(0.05, Math.max(0, game.t - (drawIvAir.t || game.t))); drawIvAir.t = game.t;
  for (const Q of players) if (Q.c && Q.c.id === 'titan' && !Q.dead) ivWatch(Q, dt);
  for (const o of RFX) {
    const k = o.k; if (k.charCodeAt(0) !== 105 || k.charCodeAt(1) !== 118) continue;   // 'iv'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (k === 'ivblood') { g.globalAlpha = Math.min(1, (1 - f) * 2); lgGota(g, x, y, o.s * (1 - f * 0.4), o.vx, o.vy, f < 0.3 ? '#dc2626' : '#991b1b', 1); g.globalAlpha = 1; }
    else if (k === 'ivboom') {   // golpe seco: media luna blanca que se abre en el punto de impacto
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${IV_W})`; g.lineWidth = 4 * (1 - f) + 1;
      efCurvo(g, -o.r * 0.3, 0, o.r * (0.5 + rkOut(f) * 0.7), -1.1, 1.1); g.restore();
    } else if (k === 'ivcone') {   // anillo de vapor del estampido sónico, visto desde arriba: elipse que se abre hacia atrás
      g.save(); g.translate(x, y); g.rotate(o.a); const R = o.r * (0.6 + rkOut(f) * 1.6); g.globalAlpha = 0.8 * (1 - f);
      g.save(); g.scale(0.42, 1); const lo = OPT.fx === 'bajo'; if (!efOnda(g, -f * 90, 0, R, f, '#e8f4ff', (1 - f) * 0.95, lo)) { g.strokeStyle = `rgb(${IV_W})`; g.lineWidth = 6 * (1 - f) + 1; g.beginPath(); g.ellipse(-f * 40, 0, R * 0.35, R, 0, 0, TAU); g.stroke(); } else if (!lo) efOnda(g, -f * 170 - 20, 0, R * 0.68, f, '#bfe0ff', (1 - f) * 0.7, lo); g.restore(); if (!lo) { g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 9; i++) { const b = (i / 8 - 0.5) * 2, d = R * 0.92 * b; efBocanada(g, -f * 46 - 12 * (1 - b * b) - 8, d, R * (0.16 + 0.2 * f), f, '#eef6ff', 0.42 * (1 - f) * Math.min(1, f * 8), i * 1.7); } g.globalCompositeOperation = 'lighter'; }   // cono de vapor al romper la barrera del sonido
      g.restore();
    } else if (k === 'ivghost') {   // estela azul y amarilla del Picado
      lgSilueta(g, o, x, y, o.a, 0.4 * (1 - f), IV_B, 'titan'); g.save(); g.translate(x, y); g.rotate(o.a); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * (1 - f);
      g.drawImage(rkGlowSpr(IV_B), -o.r * 2.2, -o.r * 1.1, o.r * 2.6, o.r * 2.2); g.globalAlpha = 0.35 * (1 - f); g.drawImage(rkGlowSpr(IV_Y), -o.r * 1.4, -o.r * 0.6, o.r * 1.6, o.r * 1.2); g.restore();
    } else if (k === 'ivlift') {   // columna de aire del despegue
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7 * (1 - f); const R = 30 + rkOut(f) * 90; g.drawImage(rkGlowSpr(IV_W), x - R, y - R, R * 2, R * 2); g.restore();
    } else if (k === 'ivmeteor') {   // estela de la caída: baja desde el cielo en diagonal
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.lineCap = 'round';
      for (const [w, c] of [[26, `rgba(${IV_Y},.35)`], [10, `rgba(${IV_W},.9)`]]) { g.strokeStyle = c; g.lineWidth = w * (1 - f * 0.5); g.beginPath(); g.moveTo(x + 260, y - 520); g.lineTo(x, y); g.stroke(); }
      g.restore();
    } else if (k === 'ivtitle') {   // rótulo «INVENCIBLE» de la cabecera de la serie, centrado en pantalla, que se mancha y se va
      const s = f < 0.06 ? 1.6 - rkOut(f / 0.06) * 0.6 : 1 + f * 0.04, al = f < 0.06 ? f / 0.06 : f > 0.75 ? 1 - (f - 0.75) / 0.25 : 1, sh = f < 0.25 ? (1 - f / 0.25) * 5 : 0;
      g.save(); g.translate(VW / 2 + rand(-sh, sh), VH * 0.32 + rand(-sh, sh)); g.scale(s, s); g.globalAlpha = al;
      g.font = '900 64px Impact, Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 12; g.strokeStyle = '#0b1f5c'; g.strokeText('INVENCIBLE', 0, 0); g.lineWidth = 5; g.strokeStyle = `rgb(${IV_B})`; g.strokeText('INVENCIBLE', 0, 0);
      g.fillStyle = '#facc15'; g.fillText('INVENCIBLE', 0, 0);
      if (f > 0.18) {   // salpicaduras de sangre sobre el rótulo, como en la serie
        const q = Math.min(1, (f - 0.18) / 0.1); g.fillStyle = '#b91c1c';
        for (let i = 0; i < 7; i++) { const px = -150 + ((i * 97) % 300), py = -18 + ((i * 53) % 36), rr = (4 + (i % 3) * 3) * q; g.beginPath(); g.arc(px, py, rr, 0, TAU); g.fill(); g.fillRect(px - 1.2, py, 2.4, rr * 2.2 * q); }
      }
      g.restore();
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
