'use strict';
// =============================================================== Cazador (id `cazador`) y Acechador (id `acechador`): diseños propios
// Cazador: guerrero alienígena acorazado. Casco de bronce con dos cuernos hacia atrás y una rendija ámbar, capa corta hecha
// jirones con una correa de colmillos, piel oliva con manchas, guantelete con dos cuchillas dentadas y cañón en el hombro.
//  · Camuflaje (sigilo y ulti): el cuerpo se vuelve un reflejo que tiembla, con arcos de luz y chispazos al entrar y salir.
//  · Red: sale volando plegada, se abre en el aire y cae con 8 pesos; la malla de acero se va cerrando sobre los enemigos.
//  · Cañón del hombro: mira roja sobre el blanco y fogonazo azul.  · C: disco dentado que persigue (`AIB.ytdisc`).
// Acechador: criatura de caparazón negro y brillante con venas de ácido verde, cuatro ojos verdes, pinzas, garras largas,
// púas en la espalda y una cola segmentada con aguijón que gotea.
//  · Sigilo: se funde en un charco de sombra; mientras dura solo se le ven los ojos y alguna gota de ácido.
//  · C «Aguijón»: la cola sale disparada como una lanza (`AIB.xnsting`).  · Ulti: charco de ácido que burbujea y humea.
// Todo el dibujo depende de campos que ya llegan al invitado (stealth, thermal, shoulder) y de `_yt…` locales para detectar
// cambios en cada cliente. Prefijos `yt` (Cazador) y `xn` (Acechador).
const YT_AMB = '251,146,60', YT_CL = '186,230,253', XN_G = '163,230,53';

// ---------------------------------------------------------------- ficha del Cazador
HEROES.cazador = { head: '#4d4a30', suit: '#5a5734', line: '#16150c', fist: '#3f3f46',
  back(g) {
    const r = g.r, mv = g.o.moving, w = Math.sin(g.t * (mv ? 13 : 3)) * (mv ? 2.6 : 0.8);
    const pts = [[-r * 0.2, -r * 1.05]];   // capa corta con el borde hecho jirones
    for (let k = 0; k <= 8; k++) { const v = -1 + k / 4, L = r * (k % 2 ? 1.75 : 1.4) + (k % 2 ? w : -w * 0.5); pts.push([-L, v * r * 1.05]); }
    pts.push([-r * 0.2, r * 1.05]);
    hpoly(pts, '#3b2a1e', '#120c08', 1.4);
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.ellipse(-r * 0.9, -r * 0.45, r * 0.5, r * 0.15, 0.15, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1c130c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.95); ctx.lineTo(-r * 1.0, r * 0.8); ctx.stroke();   // correa
    for (let k = 1; k <= 4; k++) { const px = -r * 0.3 - r * 0.7 * k / 5, py = -r * 0.95 + r * 1.75 * k / 5; hpoly([[px - 1.6, py], [px - 4.5, py + 1.2], [px + 1.6, py]], '#f5f0dc', '#3b3426', 0.6); }   // colmillos
  },
  weapon(g) {
    const r = g.r, Q = g.o.pl, ext = 21 + (g.rc || 0) * 9;
    for (const s of [-1, 1]) { hcirc(-5, s * r * 0.95, 1.7, '#2f2d1b'); hcirc(-1, s * r * 0.75, 1.2, '#2f2d1b'); hcirc(-7, s * r * 0.72, 1.1, '#2f2d1b'); }   // manchas de la piel
    // cañón del hombro izquierdo: plegado, o alzado y cargado con la mejora
    const up = Q && Q.shoulder > 0;
    const cy = -r * 1.12, L = up ? 17 : 11;
    hrect(-6, cy - 4, L, 8, '#3f3f46', '#09090b', 1.2, 2); hrect(-6 + L - 4, cy - 2.2, 5, 4.4, '#18181b'); ctx.fillStyle = '#b08d57'; ctx.fillRect(-3, cy - 4, 1.6, 8);
    if (up) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(g.t * 8); ctx.drawImage(rkGlowSpr('96,165,250'), L - 13, cy - 7, 14, 14); ctx.restore(); }
    // guantelete derecho con dos cuchillas dentadas
    const gy = r * 0.62;
    for (const q of [-1, 1]) {   // hojas largas, curvadas y con el lomo dentado
      const sy = gy + q * 4.2, X = 10 + ext, B = new Path2D(); B.moveTo(9, sy - q * 1.9); B.quadraticCurveTo(10 + ext * 0.6, sy - q * 1.6, X, sy - q * 0.6); B.quadraticCurveTo(10 + ext * 0.7, sy + q * 1.9, 9 + ext * 0.62, sy + q * 2); for (let k = 9 + ext * 0.62; k > 12; k -= 3.4) { B.lineTo(k - 1, sy + q * 3.5); B.lineTo(k - 3.4, sy + q * 1.9); } B.closePath();
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#0f141d'; ctx.lineWidth = 2.4; ctx.stroke(B); ctx.fillStyle = '#c9d3df'; ctx.fill(B); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(11, sy - q * 1.1); ctx.quadraticCurveTo(10 + ext * 0.6, sy - q * 0.9, X - 2, sy - q * 0.5); ctx.stroke();
    }
    hrect(3, gy - 4, 9, 8, '#71717a', '#18181b', 1, 2); ctx.fillStyle = '#b08d57'; ctx.fillRect(5, gy - 4, 1.6, 8); ctx.fillRect(8.5, gy - 4, 1.6, 8);
    hhand(9, -r * 0.62, '#4d4a30', '#16150c');
  },
  top(g) {   // casco de bronce con dos cuernos hacia atrás
    const r = g.r;
    for (const s of [-1, 1]) hpoly([[-r * 0.15, s * r * 0.55], [-r * 1.5, s * r * 1.0], [-r * 1.25, s * r * 0.8], [-r * 0.6, s * r * 0.28]], '#e7dfc6', '#2a2418', 1.2);
    hpoly([[r * 0.98, -r * 0.48], [r * 0.55, -r * 0.92], [-r * 0.55, -r * 0.82], [-r * 0.85, 0], [-r * 0.55, r * 0.82], [r * 0.55, r * 0.92], [r * 0.98, r * 0.48]], '#7a6a4a', '#1c170e', 1.6);
    for (const s of [-1, 1]) hpoly([[r * 0.55, s * r * 0.92], [-r * 0.55, s * r * 0.82], [-r * 0.3, s * r * 0.45], [r * 0.45, s * r * 0.55]], '#5c4f36');   // placas de los lados
    ctx.strokeStyle = '#3b3222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.8, 0); ctx.lineTo(r * 0.6, 0); ctx.stroke();   // cresta
    ctx.fillStyle = 'rgba(255,240,200,.28)'; ctx.beginPath(); ctx.ellipse(-r * 0.05, -r * 0.42, r * 0.45, r * 0.11, -0.15, 0, TAU); ctx.fill();
  },
  face(g) {   // rendija ámbar del visor
    const r = g.r;
    ctx.fillStyle = '#120c06'; ctx.fillRect(r * 0.6, -r * 0.5, r * 0.26, r);
    ctx.fillStyle = `rgb(${YT_AMB})`; ctx.fillRect(r * 0.66, -r * 0.42, r * 0.12, r * 0.84);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(rkGlowSpr(YT_AMB), r * 0.3, -r * 0.8, r * 0.9, r * 1.6); ctx.restore();
  } };

// ---------------------------------------------------------------- ficha del Acechador
HEROES.acechador = { head: '#14161c', suit: '#1b1f27', line: '#05060a', fist: '#2a2f3a',
  back(g) {
    const r = g.r, sp = g.o.moving ? 9 : 3;
    // cola segmentada que ondea, con aguijón que gotea ácido
    if (g.o && g.o.pl && g.o.pl._xnT > game.t) return xnPuas(r);   // la cola está clavada delante (xnTail)
    let px = -r * 0.7, py = 0, a = Math.PI;
    for (let k = 0; k < 8; k++) {
      a = Math.PI + Math.sin(g.t * sp - k * 0.55) * 0.32; const L = r * 0.42 * (1 - k * 0.05);
      px += Math.cos(a) * L; py += Math.sin(a) * L; const s = r * 0.32 * (1 - k * 0.08);
      hell(px, py, s * 1.15, s, a, '#1f232c', '#05060a', 1); ctx.fillStyle = 'rgba(148,163,184,.35)'; circle(px - s * 0.25, py - s * 0.35, s * 0.3); ctx.fill();
    }
    ctx.save(); ctx.translate(px, py); ctx.rotate(a);
    hpoly([[0, -r * 0.18], [r * 0.75, -r * 0.05], [r * 0.55, r * 0.12], [0, r * 0.18]], '#2a2f3a', '#05060a', 1);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55; ctx.drawImage(rkGlowSpr(XN_G), r * 0.4, -r * 0.3, r * 0.6, r * 0.6);
    ctx.restore();
    // púas de la espalda
    xnPuas(r);
  },
  weapon(g) {   // manos con tres garras largas
    const r = g.r, b = (g.rc || 0) * 4;
    for (const s of [-1, 1]) {
      const hx = 8 + (s > 0 ? b : 0), hy = s * r * 0.72;
      for (let k = -1; k <= 1; k++) hpoly([[hx, hy + k * 2 - 0.9], [hx + 11, hy + k * 3.4], [hx, hy + k * 2 + 0.9]], '#9ca3af', '#111318', 0.6);
      hhand(hx, hy, '#1f232c', '#05060a');
    }
  },
  top(g) {   // caparazón de placas con las venas de ácido
    const r = g.r;
    hell(-r * 0.05, 0, r * 1.02, r * 0.86, 0, '#191c23', '#05060a', 1.6);
    ctx.strokeStyle = '#05060a'; ctx.lineWidth = 1.4;
    for (const k of [-0.45, 0.0, 0.42]) { ctx.beginPath(); ctx.ellipse(r * k, 0, r * 0.22, r * 0.8 * Math.sqrt(1 - k * k * 0.6), 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${XN_G},${0.45 + 0.25 * Math.sin(g.t * 3)})`; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-r * 0.75, 0); ctx.lineTo(r * 0.5, 0); for (const s of [-1, 1]) { ctx.moveTo(-r * 0.2, 0); ctx.lineTo(-r * 0.55, s * r * 0.5); ctx.moveTo(r * 0.2, 0); ctx.lineTo(r * 0.05, s * r * 0.55); } ctx.stroke(); ctx.restore();
    ctx.fillStyle = 'rgba(203,213,225,.38)'; ctx.beginPath(); ctx.ellipse(-r * 0.2, -r * 0.45, r * 0.5, r * 0.13, -0.15, 0, TAU); ctx.fill();
  },
  face(g) {   // pinzas y cuatro ojos verdes
    const r = g.r, o = Math.sin(g.t * 5) * 0.12;
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(r * 0.8, s * r * 0.45); ctx.rotate(-s * (0.35 + o)); hpoly([[0, -s * 1.5], [r * 0.6, -s * 0.5], [r * 0.75, s * r * 0.25], [r * 0.4, s * 0.8], [0, s * 1.5]], '#2a2f3a', '#05060a', 0.9); ctx.restore(); }
    for (const [ex, ey, er] of [[0.68, -0.22, 0.09], [0.68, 0.22, 0.09], [0.52, -0.42, 0.07], [0.52, 0.42, 0.07]]) { ctx.fillStyle = `rgb(${XN_G})`; circle(r * ex, r * ey, r * er); ctx.fill(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(rkGlowSpr(XN_G), r * 0.3, -r * 0.65, r * 0.7, r * 1.3); ctx.restore();
  } };

// ---------------------------------------------------------------- dibujo por jugador: camuflaje, sombra, mira (en cada cliente)
function ytDraw(Q, x, y, a) {
  const id = Q.c.id, st = Q.stealth > 0, g = ctx;
  if (st !== !!Q._ytSt) {   // entrar o salir del sigilo
    Q._ytSt = st;
    if (id === 'cazador') { rfx({ k: 'ytcloak', x: Q.x, y: Q.y, r: Q.r, life: 0.5, out: st ? 1 : 0 }); for (let i = 0; i < 6; i++) rfx({ k: 'ytzap', x: Q.x + rand(-10, 10), y: Q.y + rand(-10, 10), a: Math.random() * TAU, len: rand(10, 20), life: rand(0.12, 0.22) }); }
    else { rfx({ k: 'xnmelt', x: Q.x, y: Q.y, r: Q.r, life: 0.7, out: st ? 1 : 0 }); if (!st) rfx({ k: 'xnhiss', x: Q.x, y: Q.y, a: Q.angle, life: 0.45 }); }
  }
  if (st && id === 'cazador') {   // reflejo que tiembla alrededor del cuerpo
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) { const ph = game.t * 3 + k * 1.1, rr = Q.r * (1.05 + 0.14 * Math.sin(ph * 1.7)); g.globalAlpha = 0.25 + 0.15 * Math.sin(ph * 2.3); g.strokeStyle = k % 2 ? `rgb(${YT_CL})` : '#ffffff'; efCurvo(g, x + Math.sin(ph) * 1.5, y + Math.cos(ph * 1.3) * 1.5, rr, ph, ph + 1.3); }
    if (Math.floor(game.t * 9) % 5 === 0) { const s = Math.floor(game.t * 9); g.globalAlpha = 0.8; g.strokeStyle = `rgb(${YT_CL})`; g.beginPath(); let px = x + Math.sin(s) * 8, py = y + Math.cos(s * 1.7) * 8; g.moveTo(px, py); for (let i = 0; i < 3; i++) { px += Math.cos(s + i * 2) * 5; py += Math.sin(s * 1.3 + i) * 5; g.lineTo(px, py); } g.stroke(); }
    g.restore();
  } else if (st) {   // Acechador: sombra viva, solo se ven los ojos
    g.save(); if (OPT.fx !== 'bajo') for (let i = 0; i < 6; i++) { const f = (game.t * 0.9 + i / 6) % 1, b = a + Math.PI + Math.sin(i * 2.1) * 0.7, d = Q.r * (0.5 + f * 2.1); efBocanada(g, x + Math.cos(b) * d, y + Math.sin(b) * d, Q.r * (0.45 + 0.6 * f), f, i % 2 ? '#1d2a1c' : '#101418', 0.55 * (1 - f), i); } g.globalAlpha = 1;   // jirones de sombra que deja atrás
    { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = `rgb(${XN_G})`; g.lineJoin = 'round'; for (const [w, o] of [[5, 0.16], [1.6, 0.85]]) { g.lineWidth = w; g.globalAlpha = o * (0.75 + 0.25 * Math.sin(game.t * 5)); g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * TAU, c = Math.cos(u), q = Q.r * (1.12 + (c > 0 ? 0.62 * c * c * c : 0) + (c < -0.8 ? (-c - 0.8) * 5 : 0) + 0.07 * Math.sin(u * 5 + game.t * 6)); g.lineTo(c * q, Math.sin(u) * q * 0.9); } g.closePath(); g.stroke(); } g.restore(); g.globalAlpha = 1; }   // contorno alargado que ondula: cabeza delante, cola detrás
    g.globalCompositeOperation = 'lighter'; const ca = Math.cos(a), sa = Math.sin(a);
    for (const [ex, ey] of [[0.68, -0.22], [0.68, 0.22]]) { const px = x + (ca * ex - sa * ey) * Q.r * 1.2, py = y + (sa * ex + ca * ey) * Q.r * 1.2; g.globalAlpha = 0.85; g.drawImage(rkGlowSpr(XN_G), px - 4, py - 4, 8, 8); }
    const dp = (game.t * 1.3) % 1; g.globalAlpha = 0.6 * (1 - dp); g.fillStyle = `rgb(${XN_G})`; circle(x + ca * Q.r * 0.9, y + sa * Q.r * 0.9 + dp * 8, 1.6); g.fill();
    g.restore();
  }
  if (id === 'cazador' && (Q.shoulder > 0 || Q.thermal > 0) && !(Q === me && Q.thermal > 0)) ytFija(Q, x, y);   // con la visión térmica propia la pinta drawThermal, por encima del filtro
}
function ytFija(Q, x, y) {   // mira roja sobre la presa más cercana
  const g = ctx;
    const e = nearestEnemy(Q.x, Q.y, 600); if (e) {
      const cx = x + (e.x - Q.x), cy = y + (e.y - Q.y), t = game.t; if (Q._ytE !== e) { Q._ytE = e; Q._ytT = t; } const u = Math.min(1, (t - Q._ytT) / 0.28), R = (e.r + 13) * (1 + 0.9 * (1 - u) * (1 - u));   // al cambiar de presa la mira llega abierta y se cierra
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const s0 = [x + Math.cos(Q.angle + 1.2) * Q.r * 0.9, y + Math.sin(Q.angle + 1.2) * Q.r * 0.9]; for (const [w, c, a] of [[5, '#ff1f2e', 0.16], [1.5, '#ff6a5c', 0.55]]) { g.globalAlpha = a * u * (0.8 + 0.2 * Math.sin(t * 31)); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...s0); g.lineTo(cx, cy); g.stroke(); }
      g.globalCompositeOperation = 'source-over'; efMira(g, cx, cy, R, t * 1.1 + (1 - u) * 2, 0.5 + 0.5 * u); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3 + (1 - u) * 1.5, d = 4.2 + 8 * (1 - u); g.globalAlpha = 1; g.drawImage(cdSoft('255,40,50'), cx + Math.cos(a) * d - 6, cy + Math.sin(a) * d - 6, 12, 12); g.fillStyle = '#ffd9d0'; circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.3); g.fill(); } g.restore();
    }
}

// ---------------------------------------------------------------- la red
function ytNetMesh(g, cx, cy, R, rot, t) {
  const N = 8, V = [];
  for (let i = 0; i < N; i++) { const aa = rot + i * TAU / N, rr = R * (1 + 0.04 * Math.sin(t * 7 + i * 1.7)); V.push([Math.cos(aa) * rr, Math.sin(aa) * rr]); }
  const path = () => {
    g.beginPath();
    for (const k of [0.36, 0.68, 1]) { V.forEach((v, i) => i ? g.lineTo(cx + v[0] * k, cy + v[1] * k) : g.moveTo(cx + v[0] * k, cy + v[1] * k)); g.closePath(); }
    for (let i = 0; i < N; i++) {
      const v = V[i], n = V[(i + 1) % N];
      g.moveTo(cx, cy); g.lineTo(cx + v[0], cy + v[1]);
      g.moveTo(cx + v[0] * 0.36, cy + v[1] * 0.36); g.lineTo(cx + n[0] * 0.68, cy + n[1] * 0.68); g.moveTo(cx + n[0] * 0.36, cy + n[1] * 0.36); g.lineTo(cx + v[0] * 0.68, cy + v[1] * 0.68);
      g.moveTo(cx + v[0] * 0.68, cy + v[1] * 0.68); g.lineTo(cx + n[0], cy + n[1]); g.moveTo(cx + n[0] * 0.68, cy + n[1] * 0.68); g.lineTo(cx + v[0], cy + v[1]);
    }
  };
  path(); g.strokeStyle = 'rgba(12,10,9,.75)'; g.lineWidth = 3.2; g.stroke(); g.strokeStyle = '#cbd5e1'; g.lineWidth = 1.2; g.stroke();
  for (const v of V) { hcirc(cx + v[0], cy + v[1], 3.6, '#3f3f46', '#09090b', 1); g.fillStyle = 'rgba(255,255,255,.55)'; circle(cx + v[0] - 1, cy + v[1] - 1.2, 1.1); g.fill(); }
  hcirc(cx, cy, 3, '#52525b', '#09090b', 1);
  return V;
}
function ytNet(z, x, y, fade) {
  if (z.r > 200) { efTelarana(ctx, x, y, z, fade); return; }   // Red gigante de Spider-Man: seda, no malla de acero
  const im = artGet('fx-redes'); if (im) {   // malla de cable modelada (arte/redes.py): sale plegada, gira, se abre y al caer se ciñe
    const g = ctx, fl = 0.16, n = im.naturalHeight, p = z.ox === undefined ? 1 : rkOut(Math.min(1, z.t / fl)), k = clamp((z.t - fl) / 0.7, 0, 1), X = x + ((z.ox || 0) - z.x) * (1 - p) * (z.ox !== undefined), Y = y + ((z.oy || 0) - z.y) * (1 - p) * (z.oy !== undefined), reb = z.t > fl ? 1 + 0.05 * Math.exp(-(z.t - fl) * 9) * Math.cos((z.t - fl) * 40) : 1, s = z.r * 128 / 112 * (0.2 + 0.8 * p) * (1 - 0.08 * k) * reb, a = (1 - p) * -6;
    const pon = (dx, dy, al) => { g.save(); g.globalAlpha = al * fade; g.translate(X + dx, Y + dy); g.rotate(a); g.drawImage(im, 0, 0, n, n, -s, -s, s * 2, s * 2); g.restore(); };
    const N = OPT.fx === 'bajo' ? null : efHoja('fx-redes', '#05080c', 512, 256); if (N) { g.save(); g.globalAlpha = 0.42 * fade; g.translate(X + 4 + 10 * (1 - p), Y + 6 + 16 * (1 - p)); g.rotate(a); g.drawImage(N, 0, 0, 256, 256, -s, -s, s * 2, s * 2); g.restore(); } pon(0, 0, 1);
    if (p >= 1) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + 0.2, u = (z.t * 1.6 + i * 0.37) % 1; g.globalAlpha = fade * (0.35 + 0.3 * Math.sin(z.t * 9 + i)); g.drawImage(cdSoft('255,80,50'), X + Math.cos(q) * s * 0.885 - 9, Y + Math.sin(q) * s * 0.885 - 9, 18, 18); if (u < 0.5) { const d = s * 0.86 * (1 - u * 2); g.globalAlpha = 0.6 * fade * (1 - u * 2); g.drawImage(rkGlowSpr(YT_CL), X + Math.cos(q) * d - 7, Y + Math.sin(q) * d - 7, 14, 14); } } g.restore(); }   // luces de los pesos y chispazos que corren hacia el centro
    return;
  }
  const g = ctx, fl = 0.16; g.save(); g.globalAlpha = fade;
  if (z.t < fl && z.ox !== undefined) {   // en el aire: sale plegada, gira y se abre
    const p = rkOut(z.t / fl), sx = x + (z.ox - z.x) * (1 - p), sy = y + (z.oy - z.y) * (1 - p);
    ytNetMesh(g, sx, sy, z.r * (0.2 + 0.8 * p), z.t * 14, z.t);
  } else {
    const k = clamp((z.t - fl) / 0.7, 0, 1), R = z.r * (1 - 0.1 * k);
    g.fillStyle = 'rgba(0,0,0,.18)'; circle(x + 3, y + 4, R); g.fill();
    const V = ytNetMesh(g, x, y, R, 0.2, z.t);
    g.globalCompositeOperation = 'lighter';   // chispazos que corren por la malla
    for (let i = 0; i < V.length; i++) if ((Math.floor(z.t * 12) + i * 3) % 7 === 0) { g.globalAlpha = 0.7 * fade; g.drawImage(rkGlowSpr(YT_CL), x + V[i][0] * 0.68 - 6, y + V[i][1] * 0.68 - 6, 12, 12); }
  }
  g.restore();
}
function ytNetLand(x, y, r) {
  rkRing(x, y, 10, r * 1.05, 0.3, 3, '226,232,240', 0); rkGlow(x, y, r * 0.7, 0.15, YT_CL);
  rkSparks(x, y, 8, 240, YT_CL); for (let i = 0; i < 4; i++) rkChunk(x, y, Math.random() * TAU, rand(60, 140), '#78716c');
  game.shake = Math.max(game.shake, 3); sfx('hit');
}

// ---------------------------------------------------------------- cañón, disco y bomba
function ytCannonFx(x, y, a) {
  rkGlow(x, y, 22, 0.12, '96,165,250'); rkRing(x, y, 2, 14, 0.16, 2, '147,197,253', 0);
  rkSparks(x, y, 3, 200, '191,219,254', a, 0.4);
}
AIB.ytdisc = {
  draw(b, x, y) {
    const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.strokeStyle = 'rgb(226,232,240)'; g.lineCap = 'round';
    g.lineWidth = b.r * 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - b.vx * 0.035, y - b.vy * 0.035); g.stroke(); g.restore();
    { const im = artGet('fx-redes'); if (im) { const n = im.naturalHeight, s = b.r * 1.62; g.save(); g.globalAlpha = 0.4; g.drawImage(cdSoft('0,0,0'), x - s * 0.9 + 5, y - s * 0.7 + 9, s * 2, s * 1.8); g.globalAlpha = 1; g.translate(x, y); g.rotate(game.t * 26); g.drawImage(im, n, 0, n, n, -s, -s, s * 2, s * 2); g.restore(); return; } }
    g.save(); g.translate(x, y); g.rotate(game.t * 30);
    g.beginPath(); for (let i = 0; i < 16; i++) { const aa = i * TAU / 16, rr = b.r * (i % 2 ? 0.95 : 1.3); i ? g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : g.moveTo(rr, 0); } g.closePath();
    g.fillStyle = '#cbd5e1'; g.fill(); g.strokeStyle = '#334155'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#78716c'; circle(0, 0, b.r * 0.5); g.fill(); g.fillStyle = '#b08d57'; circle(0, 0, b.r * 0.24); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-b.r * 0.3, -b.r * 0.55, b.r * 0.45, b.r * 0.14, -0.4, 0, TAU); g.fill();
    g.restore();
  },
  hit(b) { rkSparks(b.x, b.y, 5, 260, '226,232,240'); },
};
function ytBomb(x, y) {   // la bomba de muñeca al empezar la cacería
  rkGlow(x, y, 330, 0.3, '239,68,68'); rkGlow(x, y, 120, 0.18, '255,237,213');
  for (let i = 0; i < 3; i++) rkRing(x, y, 20, 350 * (0.6 + i * 0.2), 0.45 + i * 0.1, 7 - i * 2, i ? '239,68,68' : '254,215,170', 0);
  for (let i = 0; i < 14; i++) rkChunk(x, y, Math.random() * TAU, rand(200, 420), i % 2 ? '#57534e' : '#7f1d1d');
  rkSparks(x, y, 18, 520, '254,202,202'); game.shake = Math.max(game.shake, 16); game.flash = Math.max(game.flash || 0, 0.35);
}

// ---------------------------------------------------------------- Acechador: aguijón y ácido
function xnPuas(r) { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) hpoly([[-r * 0.15 - k * r * 0.3, s * r * 0.5], [-r * 0.75 - k * r * 0.3, s * r * (1.05 + k * 0.08)], [-r * 0.45 - k * r * 0.3, s * r * 0.42]], '#262b35', '#05060a', 0.8); }
function xnTail(g, o, x, y) {   // la cola modelada (arte/enseres.py xeno) sale por encima del hombro, se clava y se recoge; cada vértebra sigue la curva
  const im = artGet('fx-xeno'); if (!im) return; const k = im.naturalWidth / 324, t = o.t, u = t < 0.18 ? t / 0.18 : 1 - rkOut(clamp((t - 0.2) / 0.26, 0, 1)), L = 30 + 200 * u, onda = (t < 0.18 ? 1 - t / 0.18 : 0.25 + 0.75 * (1 - u)) * 26, A = clamp(t / 0.03, 0, 1) * clamp((o.life - t) / 0.08, 0, 1), e = 0.27;
  const pt = p => { const d = -14 + p * L; return [d, -16 * Math.sin(p * Math.PI) * (1 - u * 0.6) + Math.sin(p * 7.5 - t * 34) * onda * p * (1 - p * 0.55) * (1 - p) * 2.2]; };
  g.save(); g.translate(x, y); g.rotate(o.a); g.imageSmoothingQuality = 'high'; const n = Math.max(3, Math.round(L / 15)), pasa = () => { for (let i = 0; i <= n; i++) { const p = i / n, [px, py] = pt(p), q = pt(Math.min(1, p + 0.03)), z = pt(Math.max(0, p - 0.03)), an = Math.atan2(q[1] - z[1], q[0] - z[0]), s = e * (1.12 - 0.34 * p); g.save(); g.translate(px, py); g.rotate(an); if (i < n) g.drawImage(im, 0, 0, 96 * k, 80 * k, -48 * s, -40 * s, 96 * s, 80 * s); else g.drawImage(im, 96 * k, 0, 228 * k, 80 * k, -28 * s, -40 * s * 1.15, 228 * s, 80 * s * 1.15); g.restore(); } };
  if (OPT.fx !== 'bajo') { g.globalAlpha = 0.34 * A; for (let i = 0; i <= n; i += 2) { const [px, py] = pt(i / n); g.drawImage(cdSoft('0,0,0'), px - 13 + 3, py - 11 + 9, 26, 24); } }   // sombra en el suelo
  g.globalAlpha = A; pasa(); const [tx, ty] = pt(1); g.globalCompositeOperation = 'lighter';
  if (t < 0.24) { g.globalAlpha = 0.75 * A * (t < 0.18 ? 1 : 1 - (t - 0.18) / 0.06); g.strokeStyle = '#c8ff5a'; g.lineWidth = 3.4; efPua(g, tx + 46, ty, tx - 60 * u, ty - 5); efPua(g, tx + 40, ty + 7, tx - 40 * u, ty + 9); }
  const h = Math.max(0, 1 - Math.abs(t - 0.19) / 0.07); if (h > 0) { g.globalAlpha = h * A; g.drawImage(rkGlowSpr(XN_G), tx + 44 - 34, ty - 34, 68, 68); }
  g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function xnSting() {
  const n = bullets.length;
  H.volley(1, 120, '#a3e635', 'xnsting', 0, 1200, { life: 0.18, hitsLeft: 3 });
  for (let i = n; i < bullets.length; i++) { bullets[i].ox = P.x; bullets[i].oy = P.y; }
  rfx({ k: 'xnhiss', x: P.x, y: P.y, a: P.angle, life: 0.35 }); rfx({ k: 'xntail', x: P.x, y: P.y, a: P.angle, life: 0.46 }); P._xnT = game.t + 0.4;
}
AIB.xnsting = {
  draw(b, x, y, a) {   // la cola la dibuja 'xntail'; sin la hoja, estirada desde el Acechador hasta el aguijón
    if (artGet('fx-xeno')) return;
    const g = ctx, ox = x + ((b.ox !== undefined ? b.ox : b.x) - b.x), oy = y + ((b.oy !== undefined ? b.oy : b.y) - b.y), n = 9;
    for (let i = 0; i < n; i++) { const p = i / n, px = ox + (x - ox) * p + Math.sin(p * 9 + game.t * 30) * 2 * (1 - p), py = oy + (y - oy) * p; hell(px, py, 4.2 - p * 1.2, 3.4 - p, a, '#1f232c', '#05060a', 0.8); }
    g.save(); g.translate(x, y); g.rotate(a); hpoly([[-4, -4], [13, 0], [-4, 4]], '#2a2f3a', '#05060a', 1);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.8; g.drawImage(rkGlowSpr(XN_G), 2, -8, 16, 16); g.restore();
  },
  hit(b) { rkSparks(b.x, b.y, 5, 220, XN_G); rfx({ k: 'xnsplash', x: b.x, y: b.y, life: 0.7, s: 0.6 }); },
};
function xnUltFx() {
  let n = 0;
  for (const e of enemies) if (!e.dead && onScreen(e, 40) && n++ < 24) rfx({ k: 'xnsplash', x: e.x, y: e.y, life: rand(0.8, 1.1), s: 1 });
  rkGlow(P.x, P.y, 220, 0.3, XN_G); rkRing(P.x, P.y, 20, 200, 0.5, 6, XN_G, 0); rfx({ k: 'xnhiss', x: P.x, y: P.y, a: P.angle, life: 0.6 });
  game.shake = Math.max(game.shake, 8);
}
function xnAcid(z, x, y, fade) {   // charco de ácido que burbujea, humea y se come el suelo
  const g = ctx, R = z.r * Math.min(1, z.t * 3), N = 22; if (artGet('fx-mancha')) { g.save(); efCharco(g, x, y, R, z.t, true, fade, Math.abs((z.x + z.y) * 0.013 % 1)); g.restore(); return; } g.save();
  g.beginPath(); for (let i = 0; i <= N; i++) { const aa = i * TAU / N, rr = R * (0.9 + 0.07 * Math.sin(aa * 3 + z.t * 1.5) + 0.05 * Math.sin(aa * 7 - z.t * 2)); i ? g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : g.moveTo(x + rr, y); } g.closePath();
  g.globalAlpha = 0.5 * fade; g.fillStyle = '#1a2e05'; g.fill(); g.globalAlpha = 0.85 * fade; g.strokeStyle = `rgb(${XN_G})`; g.lineWidth = 2.2; g.stroke();
  g.globalAlpha = 0.22 * fade; g.fillStyle = `rgb(${XN_G})`; circle(x, y, R * 0.7); g.fill();
  for (let i = 0; i < 6; i++) {   // agujeros que el ácido abre en el suelo
    const aa = i * 2.4, rr = R * (0.25 + (i % 3) * 0.22), hx = x + Math.cos(aa) * rr, hy = y + Math.sin(aa) * rr;
    g.globalAlpha = 0.75 * fade; g.fillStyle = '#050805'; g.beginPath(); g.ellipse(hx, hy, 6 + (i % 2) * 3, 4 + (i % 3), aa, 0, TAU); g.fill(); g.strokeStyle = '#d9f99d'; g.lineWidth = 1; g.stroke();
  }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {   // burbujas que crecen y revientan
    const ph = (z.t * (0.9 + (i % 4) * 0.2) + i * 0.37) % 1, aa = i * 2.7 + Math.floor(z.t + i * 0.37) * 1.3, rr = R * (0.15 + ((i * 7) % 10) / 12);
    const bx = x + Math.cos(aa) * rr, by = y + Math.sin(aa) * rr;
    if (ph < 0.8) { g.globalAlpha = 0.7 * fade; g.strokeStyle = '#ecfccb'; g.lineWidth = 1; circle(bx, by, 1.5 + ph * 5); g.stroke(); }
    else { g.globalAlpha = (1 - ph) * 4 * fade; g.drawImage(rkGlowSpr(XN_G), bx - 9, by - 9, 18, 18); }
  }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 7; i++) {   // humo que sube
    const ph = (z.t * 0.6 + i / 7) % 1, aa = i * 2.1, rr = R * 0.6, sx = x + Math.cos(aa) * rr + Math.sin(ph * 6 + i) * 6, sy = y + Math.sin(aa) * rr - ph * 46;
    g.globalAlpha = 0.28 * Math.sin(ph * Math.PI) * fade; g.fillStyle = '#c7d2b5'; circle(sx, sy, 6 + ph * 10); g.fill();
  }
  g.restore();
}

aiReg('yt', {
  air(o, f, x, y, g) {
    g.save();
    if (o.k === 'ytcloak') {   // ondas de luz que recorren el cuerpo al activarse o apagarse el camuflaje
      g.globalCompositeOperation = 'lighter'; g.lineWidth = 2;
      for (let k = 0; k < 8; k++) { const p = o.out ? f : 1 - f, rr = o.r * (1 + 2.2 * p) + k * 2, aa = k * 0.8 + f * 6; g.globalAlpha = (1 - f) * 0.7; g.strokeStyle = k % 2 ? `rgb(${YT_CL})` : '#fff'; efCurvo(g, x, y, rr, aa, aa + 1.1); }
      g.globalAlpha = (1 - f) * 0.6; g.drawImage(rkGlowSpr(YT_CL), x - o.r * 2, y - o.r * 2, o.r * 4, o.r * 4);
    } else if (o.k === 'ytzap') {
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = `rgb(${YT_CL})`; g.lineWidth = 1.4;
      g.beginPath(); let px = x, py = y; g.moveTo(px, py); for (let i = 0; i < 4; i++) { const aa = o.a + Math.sin(i * 2.3 + o.len) * 0.9; px += Math.cos(aa) * o.len / 4; py += Math.sin(aa) * o.len / 4; g.lineTo(px, py); } g.stroke();
    }
    g.restore();
  },
});
aiReg('xn', {
  air(o, f, x, y, g) {
    g.save();
    if (o.k === 'xnmelt') {   // charco de sombra al fundirse (o al salir de ella)
      const p = o.out ? f : 1 - f, R = o.r * (1 + 1.4 * Math.sin(p * Math.PI * 0.5 + (o.out ? 0 : 0))) ;
      if (artGet('fx-humo')) {   // sombra espesa: jirones que se cierran sobre él (o se abren al salir) con un filo verde
        g.globalAlpha = (1 - f) * 0.85; g.drawImage(cdSoft('2,4,8'), x - R * 1.7, y - R * 1.4, R * 3.4, R * 2.9); for (let i = 0; i < (OPT.fx === 'bajo' ? 4 : 7); i++) { const aa = i * 0.9 + o.r + f * 1.6, d = R * (0.5 + 0.55 * p); efBocanada(g, x + Math.cos(aa) * d, y + Math.sin(aa) * d * 0.85, R * (0.75 - 0.3 * f), Math.min(1, f * 0.9), '#141a22', (1 - f) * 0.8, i + o.r); }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * (1 - f); g.drawImage(rkGlowSpr(XN_G), x - R * 1.5, y - R * 1.3, R * 3, R * 2.6); g.restore(); return;
      }
      g.globalAlpha = (1 - f) * 0.8; g.fillStyle = '#030408'; g.beginPath(); g.ellipse(x, y + 3, R * 1.4, R * 1.1, 0, 0, TAU); g.fill();
      g.strokeStyle = `rgba(${XN_G},.7)`; g.lineWidth = 1.2; g.stroke();
      for (let i = 0; i < 6; i++) { const aa = i * 1.05 + o.r, d = R * (1.2 + f * 0.6); g.fillStyle = '#05060a'; circle(x + Math.cos(aa) * d, y + Math.sin(aa) * d * 0.8 + f * 6, 2.6 * (1 - f)); g.fill(); }
    } else if (o.k === 'xntail') { xnTail(g, o, x, y);
    } else if (o.k === 'xnhiss') {   // siseo: arcos verdes hacia delante
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgb(${XN_G})`; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const rr = 18 + f * 50 + k * 9; g.globalAlpha = (1 - f) * (0.7 - k * 0.18); efCurvo(g, x, y, rr, o.a - 0.6, o.a + 0.6); }
    } else if (o.k === 'xnsplash') {   // salpicadura de ácido que chisporrotea y humea
      const s = o.s || 1;
      if (artGet('fx-mancha')) {   // charquito que se come el suelo, gotas que saltan con cola y un hilo de vapor
        const sd = (o.x * 0.7 + o.y) % 9, ab = rkOut(Math.min(1, f * 4)), tt = o.t; efSalpicon(g, x, y, (7 + 6 * ab) * s, '#a3e635', Math.min(1, (1 - f) * 2.2) * 0.95, sd); g.fillStyle = '#c8ff5a';
        for (let i = 0; i < 5; i++) { const aa = i * 1.26 + sd, d = (5 + 24 * ab) * s * (0.7 + 0.5 * srnd(i, 5801)), z = Math.sin(Math.min(1, f * 2.2) * Math.PI) * 12 * s, w = 2.3 * s * (1 - f), px = x + Math.cos(aa) * d, py = y + Math.sin(aa) * d * 0.9 - z, l = 7 * s * (1 - f); g.globalAlpha = Math.max(0, 1 - f * 2.2); g.beginPath(); g.moveTo(px + Math.cos(aa) * w, py + Math.sin(aa) * w); g.quadraticCurveTo(px - Math.sin(aa) * w * 1.6, py + Math.cos(aa) * w * 1.6, px - Math.cos(aa) * l, py - Math.sin(aa) * l); g.quadraticCurveTo(px + Math.sin(aa) * w * 1.6, py - Math.cos(aa) * w * 1.6, px + Math.cos(aa) * w, py + Math.sin(aa) * w); g.fill(); }
        efBocanada(g, x + 2, y - 5 - f * 24, (6 + f * 13) * s, f, '#dcebc4', 0.42 * Math.sin(f * Math.PI), sd); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * (1 - f); g.drawImage(rkGlowSpr(XN_G), x - 16 * s, y - 16 * s, 32 * s, 32 * s); g.restore(); return;
      }
      g.globalAlpha = Math.min(1, (1 - f) * 2); g.fillStyle = `rgb(${XN_G})`;
      for (let i = 0; i < 6; i++) { const aa = i * 1.05 + o.x * 0.1, d = (6 + 16 * rkOut(Math.min(1, f * 3))) * s; circle(x + Math.cos(aa) * d, y + Math.sin(aa) * d, (2.6 - f * 1.5) * s); g.fill(); }
      g.globalAlpha = 0.5 * (1 - f); g.fillStyle = '#365314'; circle(x, y, 9 * s); g.fill();
      g.globalAlpha = 0.3 * Math.sin(f * Math.PI); g.fillStyle = '#d9e4c8'; circle(x + 3, y - 6 - f * 22, (5 + f * 9) * s); g.fill();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkGlowSpr(XN_G), x - 14 * s, y - 14 * s, 28 * s, 28 * s);
    }
    g.restore();
  },
});
