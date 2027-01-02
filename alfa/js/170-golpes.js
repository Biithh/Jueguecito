'use strict';
// =============================================================== Golpes con cuerpo (28-12-2026): Escopetera, Chef, Mago, Maestro de las Sombras y Rey de las Bestias
// Solo aspecto. Prefijo `gp`. Formas macizas con canto oscuro para que se lean igual sobre nieve, arena o hierba: un fogonazo solo de luz
// desaparecía en los suelos claros. Lo que marca un alcance usa el alcance real del golpe. Los `rfx` y `kfx` de aquí viajan al invitado.

const gpSal = u => 1 - (1 - clamp(u, 0, 1)) ** 3;
const gpBaja = () => OPT.fx === 'bajo';
const gpCanto = () => { const T = EF_TIERRA[game.mode === 'base' ? 'base' : curBiome]; return T ? T[1] : '#120c08'; };   // color hondo del suelo de cada mapa: surcos y pisadas
// mancha de luz de color por debajo de una forma maciza
function gpLuz(g, rgb, x, y, r, al) { g.globalAlpha = al; g.drawImage(cdSoft(rgb), x - r, y - r, r * 2, r * 2); }
// aguja con canto oscuro
function gpAguja(g, x0, y0, x1, y1, w, col, canto, al) { g.globalAlpha = al * 0.8; g.strokeStyle = canto; g.lineWidth = w + 2.4; efPua(g, x0, y0, x1, y1); g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w; efPua(g, x0, y0, x1, y1); }

// ================================================================ Escopetera
// fogonazo en abanico: lenguas de fuego con canto, de más oscuro a más claro. Tres dibujos guardados que se turnan
function gpBocaSpr(v) {
  return rkSpr('gpboca' + v, 256, g => {
    const n = 7, T = []; for (let i = 0; i < n; i++) { const q = i / (n - 1) * 2 - 1; T.push([q * 0.92 + (srnd(i, 811 + v) - 0.5) * 0.12, 214 * (1 - 0.5 * Math.abs(q) ** 1.5) * (0.74 + 0.26 * srnd(i, 821 + v))]); }
    g.translate(26, 128); g.lineJoin = 'round'; const P2 = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
    for (const [k, c, bo] of [[1, '#4a1505', 1.12], [0.95, '#e2400c', 1], [0.78, '#ff8a1c', 0.86], [0.56, '#ffcf4a', 0.68], [0.34, '#fff8e2', 0.46]]) {
      g.fillStyle = c; g.beginPath(); g.moveTo(-10 * bo, 0); g.lineTo(...P2(-1.5, 15 * bo));
      T.forEach(([a, d], i) => { const [x, y] = P2(a, d * k), w = 0.15, b = d * k * 0.55, lo = d * k * 0.4; g.quadraticCurveTo(...P2(a - w * 1.25, b), x, y); g.quadraticCurveTo(...P2(a + w * 0.6, b), ...P2(a + 0.15, i === n - 1 ? 18 * bo : lo)); });
      g.lineTo(...P2(1.5, 15 * bo)); g.closePath(); g.fill(); }
  });
}
function gpBoca(x, y, a, u, L, v) {   // u 0-1: sale de golpe, se estira y se parte
  const g = ctx, s = u < 0.22 ? 0.5 + 0.5 * u / 0.22 : 1 + 0.16 * (u - 0.22), al = u < 0.5 ? 1 : (1 - u) / 0.5, W = L * 1.2 * s, a0 = g.globalAlpha, op = g.globalCompositeOperation;
  g.save(); g.globalCompositeOperation = 'source-over'; gpLuz(g, '255,120,24', x + Math.cos(a) * L * 0.35, y + Math.sin(a) * L * 0.35, L * 0.85, a0 * 0.6 * (1 - u)); g.translate(x, y); g.rotate(a); g.scale(1, (v & 1 ? -1 : 1) * (1 - 0.55 * u)); g.globalAlpha = a0 * al; g.drawImage(gpBocaSpr(v % 3), -W * 0.1, -W / 2, W, W); g.restore(); g.globalAlpha = a0; g.globalCompositeOperation = op;
}
function gpPlomoSpr() {
  return rkSpr('gpplomo', 128, g => { for (const [k, c] of [[1, '#571704'], [0.78, '#ff6a12'], [0.52, '#ffc744'], [0.28, '#fffdf0']]) { g.fillStyle = c; const h = 19 * k, X = 100, L = 96 * (0.3 + 0.7 * k); g.beginPath(); g.moveTo(X - L, 64); g.quadraticCurveTo(X - L * 0.3, 64 - h, X, 64 - h); g.arc(X, 64, h, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(X - L * 0.3, 64 + h, X - L, 64); g.fill(); }
    g.globalCompositeOperation = 'destination-in'; const G = g.createLinearGradient(4, 0, 74, 0); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); });
}
function gpPerdigon(b, x, y, a) {   // plomo al rojo: gota maciza que crece al salir y se afina al gastarse
  b._ef3 = 3; if (b._gp0 === undefined) b._gp0 = game.t; const e = clamp((game.t - b._gp0) / 0.07, 0.25, 1), W = b.r * 11.5, fin = b.life < 0.1 ? Math.max(0, b.life / 0.1) : 1;
  const g = ctx; g.save(); g.translate(x, y); g.rotate(a); if (!gpBaja()) gpLuz(g, '255,130,30', 0, 0, b.r * 3.4, 0.4 * fin); g.globalAlpha = fin; g.drawImage(gpPlomoSpr(), -W * 0.78 * e, -W / 2, W * e, W); g.restore();
}
function gpPlomo(b, e) {   // cada plomo muerde; si entran tres a la vez, el tiro empuja de verdad
  const a = Math.atan2(b.vy, b.vx), G = e._gpG && game.t - e._gpG.t < 0.07 && game.t >= e._gpG.t ? e._gpG : (e._gpG = { t: game.t, n: 0 }); G.n++;
  if (G.n < 4) rfx({ k: 'gpplomo', x: b.x, y: b.y, a, life: 0.2, s: Math.floor(Math.random() * 90) });
  if (G.n === 3) rfx({ k: 'gptiro', x: e.x - Math.cos(a) * e.r * 0.5, y: e.y - Math.sin(a) * e.r * 0.5, a, r: 40 + e.r * 0.5, life: 0.34, s: Math.floor(Math.random() * 90) });
}
// embestida: el aire se aprieta delante del hombro en una cuña maciza
function gpCunaSpr() {
  return rkSpr('gpcuna', 256, g => { g.translate(96, 128); const luna = (R, r, d, h, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, -h, h); g.quadraticCurveTo(d + r * 0.72, r * 0.62, d + r, 0); g.quadraticCurveTo(d + r * 0.72, -r * 0.62, Math.cos(-h) * R, Math.sin(-h) * R); g.fill(); };
    luna(120, 88, 0, 1.12, '#5a1c06'); luna(115, 91, 0, 1.06, '#f2620f'); luna(113, 98, 0, 0.94, '#ffb13a'); luna(111, 104, 0, 0.72, '#fff6d8'); });
}
function gpEmbiste(Q, x, y) {
  if (t3Mio(Q)) return; const d = Q.dash, v = Math.hypot(d.vx, d.vy) || 1; if (v < 2) return; const g = ctx, q = Math.atan2(d.vy, d.vx), t = game.t, low = gpBaja(); if (Q._gpD !== d) { Q._gpD = d; Q._gpDt = t; } const na = gpSal((t - Q._gpDt) / 0.09), R = (Q.r + 27) * (0.6 + 0.4 * na), z = R / 115 * 256;
  g.save(); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(q); gpLuz(g, '255,120,30', R * 0.7, 0, R * 0.9, 0.55 * na);
  for (let i = 0, n = low ? 4 : 8; i < n; i++) { const s = i & 1 ? 1 : -1, p = (t * 4.2 + i * 0.37) % 1, Y = s * (Q.r * 0.75 + 7 * (i >> 1) + 3 * srnd(i, 831)), X = 22 - 74 * p, L = 26 + 22 * srnd(i, 832); gpAguja(g, X, Y * (1 - 0.12 * p), X - L, Y * (1.05 + 0.1 * p), 3.4, i % 3 ? '#ffe3b4' : '#ff8a2a', '#4a1a08', na * Math.sin(Math.PI * p)); }
  const la = 1 + 0.05 * Math.sin(t * 46); g.globalAlpha = 0.95 * na; g.drawImage(gpCunaSpr(), -z * 0.375 * la, -z / 2, z * la, z); g.restore();
}
function gpArranca(d) {   // sale disparada: el suelo salta hacia atrás donde ha apoyado el pie
  const a = Math.atan2(d.y, d.x); rfx({ k: 'gparran', x: P.x, y: P.y, a, life: 0.5, s: Math.floor(Math.random() * 90) }); kfx({ k: 'gpsurco', x: P.x, y: P.y, a, L: 34, life: 1.6 });
}
function gpArrolla(e, a) { rfx({ k: 'gparro', x: e.x, y: e.y, e, a, r: 28 + e.r * 0.6, life: 0.32, s: Math.floor(Math.random() * 90) }); }
function gpFrena(d) {   // clava los pies; si llevaba a alguien por delante, lo suelta de un empujón
  const a = Math.atan2(d.vy, d.vx), n = (d.carry || []).filter(e => !e.dead).length; kfx({ k: 'gpsurco', x: P.x, y: P.y, a, L: 58, life: 2.2 }); rfx({ k: 'gpfreno', x: P.x, y: P.y, a, life: 0.5, n: Math.min(3, n), s: Math.floor(Math.random() * 90) }); if (n) game.shake = Math.max(game.shake, 7);
}
function gpEstampa(d) { const a = Math.atan2(d.vy, d.vx); rfx({ k: 'gpmuro', x: P.x + Math.cos(a) * P.r, y: P.y + Math.sin(a) * P.r, a, life: 0.6, s: Math.floor(Math.random() * 90) }); }

// ================================================================ Chef
function gpEstrella(v) {   // estallido de tebeo con canto: puntas desiguales y centro claro
  return rkSpr('gpstar' + v, 256, g => { g.translate(128, 128); g.lineJoin = 'round'; const n = 13; for (const [k, c] of [[1, '#4a1a06'], [0.9, '#e8590c'], [0.74, '#ffb224'], [0.5, '#fff3c4']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + 0.2 * v, d = (i & 1 ? 62 : 96 + 28 * srnd(i, 841 + v)) * k; g.lineTo(Math.cos(a) * d * 1.02, Math.sin(a) * d); } g.closePath(); g.fill(); } });
}
function gpSarten(Q, s) {   // el sartenazo empuja el aire hasta donde llega de verdad
  rfx({ k: 'gpsart', x: s.x, y: s.y, q: Q, a: s.ang, r: s.range, h: s.arc, life: 0.4 });
}
function gpCinta(L, w) {   // cinta que se afila en las dos puntas
  const p = new Path2D(), n = L.length - 1, A = [], B = []; for (let i = 0; i <= n; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = w * 0.5 * Math.sin(Math.PI * i / n) ** 0.8; A.push([L[i][0] - (b[1] - a[1]) / h * m, L[i][1] + (b[0] - a[0]) / h * m]); B.unshift([L[i][0] + (b[1] - a[1]) / h * m, L[i][1] - (b[0] - a[0]) / h * m]); }
  for (const [x, y] of A.concat(B)) p.lineTo(x, y); p.closePath(); return p;
}
function gpAromas(g, o, x, y, f) {   // el olor a comida recién hecha: volutas doradas que salen de la sartén y llegan justo hasta donde cura
  const n = gpBaja() ? 7 : 13; for (let i = 0; i < n; i++) {
    const a = i * TAU / n + 0.3 * srnd(i, 851), w = 0.85 + 0.15 * srnd(i, 852), v1 = gpSal(f * 1.5 - 0.06 * srnd(i, 853)), v0 = clamp(f * 1.35 - 0.25, 0, 1) ** 1.4, d0 = 26 + (o.R - 26) * w * v0, d1 = 26 + (o.R - 26) * w * v1; if (d1 - d0 < 12) continue;
    const L = [], s = i & 1 ? 1 : -1; for (let j = 0; j <= 16; j++) { const u = j / 16, d = d0 + (d1 - d0) * u, b = s * Math.sin(u * 6.5 + o.t * 4) * (4 + 11 * u); L.push([x + Math.cos(a) * d - Math.sin(a) * b, y + Math.sin(a) * d + Math.cos(a) * b]); }
    const al = Math.min(1, (1 - f) * 2.2), [hx, hy] = L[12]; if (!gpBaja()) efBocanada(g, hx, hy, 12 + 7 * f, 0.2 + 0.7 * f, '#ffe0a0', 0.42 * al, i); g.globalAlpha = 0.4 * al; g.fillStyle = '#8a5514'; g.fill(gpCinta(L, 8.5)); g.globalAlpha = 0.92 * al; g.fillStyle = i % 3 ? '#ffdc94' : '#fff4d6'; g.fill(gpCinta(L, 5.5)); }
}

// ================================================================ Mago: bola de fuego arcano
function gpBolaMago(b, x, y, a) {   // cometa: cola violeta por fuera, fuego por dentro y un corazón que casi quema
  b._ef3 = 3; if (b._gp0 === undefined) b._gp0 = game.t; const g = ctx, t = game.t, e = gpSal((t - b._gp0) / 0.12), R = b.r * 1.25 * (0.45 + 0.55 * e), low = gpBaja(), at = a + Math.PI; g.save();
  gpLuz(g, '92,28,170', x, y, R * 3.6, 0.55); for (const s of low ? [0] : [-1, 0, 1]) efLengua(g, 'morado', x + Math.cos(at + s) * R * 0.25, y + Math.sin(at + s) * R * 0.25, R * (s ? 3.6 : 5) * e, at + s * 0.3 + 0.07 * Math.sin(t * 21 + s), t + s * 0.3, 0.95, s > 0);
  for (const s of [-1, 1]) efLengua(g, 'fuego', x, y, R * 3 * e, at + s * 0.2 + 0.08 * Math.sin(t * 27 + s), t * 1.3 + s, 1, s > 0);
  if (!low) for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i / 5) % 1, w = i * 2.4 + t * 9, X = x - Math.cos(a) * R * (0.6 + 5.4 * u) - Math.sin(a) * Math.sin(w) * R * 0.9, Y = y - Math.sin(a) * R * (0.6 + 5.4 * u) + Math.cos(a) * Math.sin(w) * R * 0.9; g.globalAlpha = 1 - u; g.fillStyle = i & 1 ? '#ffd98a' : '#e6c8ff'; g.beginPath(); g.moveTo(X, Y - 4 * (1 - u)); g.lineTo(X + 2.4, Y); g.lineTo(X, Y + 4 * (1 - u)); g.lineTo(X - 2.4, Y); g.fill(); }
  g.translate(x, y); g.rotate(a); for (const [k, c] of [[1.16, '#5a1208'], [1, '#ff7a14'], [0.76, '#ffc94a'], [0.46, '#fffbea']]) { g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.arc(R * 0.08 * (1 - k), 0, R * k, 0, TAU); g.fill(); } g.restore();
}

// ================================================================ capa de suelo de los efectos sueltos (la llama drawAiGround)
function gpSuelo(cx, cy) {
  const g = ctx; for (const o of RFX) if (o.k === 'sellomago' && o.t >= 0 && !(o._f3 && o._f3 === T3.f)) { efSelloMago(g, o, cx, cy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
}
const gpVuela = (g, x, y, a, ab, n, R, f, s, sd, col) => { for (let i = 0; i < n; i++) { const b = a + (srnd(i, sd + 861) - 0.5) * ab, d = R * (0.4 + 0.6 * srnd(i, sd + 862)) * gpSal(f * 1.2), h = Math.sin(Math.PI * Math.min(1, f * 1.15)) * (16 + 16 * srnd(i, sd + 863)); efPiedra(g, x + Math.cos(b) * d, y + Math.sin(b) * d - h, s * (0.6 + 0.6 * srnd(i, sd + 864)), i + sd, f * 8 + i, Math.min(1, (1 - f) * 3)); } };
aiReg('gp', {
  ground(o, f, x, y, g) {
    if (o.k === 'gpsurco') {   // dos surcos de bota que se abren hacia atrás
      const al = Math.min(1, o.t * 12) * (1 - f * f) * 0.62, ca = Math.cos(o.a), sa = Math.sin(o.a); if (!o._p) o._p = [-1, 1].map(s => { const L = []; for (let i = 0; i <= 6; i++) { const u = i / 6, b = s * (8.5 + 3 * u) + 1.5 * Math.sin(u * 7 + s); L.push([-u * o.L, b]); } return efTrazo(L, 9, s + 3); });
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = al; g.fillStyle = gpCanto(); for (const p of o._p) g.fill(p); g.restore();
    } else if (o.k === 'gpnace') {   // Maestro: la sombra corre por el suelo desde sus pies y se abre en un charco del que sube el espectro
      const dx = o.x0 - o.x, dy = o.y0 - o.y, v = gpSal(o.t / 0.16), ab = gpSal((o.t - 0.08) / 0.2), al = 1 - acSuave(f, 0.36, 0.95), z = 25 * ab * (1 - 0.35 * acSuave(f, 0.4, 1)); if (!o._p) o._p = efRayoPts(dx, dy, 0, 0, o.s, 9, 7);
      g.save(); g.translate(x, y); if (al > 0.02) umRaja(g, o._p, 5 * (1 - acSuave(f, 0.3, 0.7)), v, al, true); if (ab > 0) { g.globalAlpha = 0.95 * al; g.save(); g.rotate(o.s + o.t * 1.6); g.drawImage(umMancha(), -z, -z * 0.94, z * 2, z * 1.88); g.restore(); g.globalAlpha = 0.6 * al; gpLuz(g, '110,86,240', 0, 0, z * 0.6, 0.7 * al); } g.restore();
    }
  },
  air(o, f, x, y, g) {
    const low = gpBaja(), sd = o.s || 0;
    switch (o.k) {
      case 'gpplomo': efImpacto(g, x, y, o.a, '#ff8a2a', f, 21, sd); break;
      case 'gptiro': {
        const e = gpSal(f * 2); for (let i = 0; i < (low ? 1 : 3); i++) { const b = o.a + (i - 1) * 0.4, d = o.r * (0.3 + 0.8 * e); efBocanada(g, x + Math.cos(b) * d, y + Math.sin(b) * d, 10 + 12 * f, f, null, 0.65 * (1 - f), i + sd); }
        for (let i = 0; i < 6; i++) { const b = o.a + (i - 2.5) * 0.24 + 0.1 * srnd(i, sd), d0 = o.r * (0.2 + 0.75 * e), d1 = d0 + o.r * 0.75 * (1 - f) * (0.6 + 0.5 * srnd(i, sd + 1)); gpAguja(g, x + Math.cos(b) * d0, y + Math.sin(b) * d0, x + Math.cos(b) * d1, y + Math.sin(b) * d1, 3.6, i & 1 ? '#fff0c0' : '#ff9a2e', '#571704', Math.min(1, (1 - f) * 2)); }
        g.globalAlpha = 1; efImpacto(g, x, y, o.a, '#ff7a1c', f, o.r, sd, 1); break; }
      case 'gparran': {
        for (let i = 0; i < (low ? 3 : 6); i++) { const b = o.a + Math.PI + (srnd(i, sd + 1) - 0.5) * 1.5, d = 12 + 52 * srnd(i, sd + 2) * gpSal(f * 1.3); efBocanada(g, x + Math.cos(b) * d, y + Math.sin(b) * d, 12 + 17 * f, f, null, 0.8 * (1 - f), i + sd); } gpVuela(g, x, y, o.a + Math.PI, 1.3, low ? 3 : 6, 72, f, 5.5, sd); break; }
      case 'gppolvo': efBocanada(g, x, y, o.r * (0.7 + 0.8 * f), f, null, 0.72 * (1 - f), sd); break;
      case 'gparro': {   // va con el enemigo al que empuja: si se quedaba donde empezó el golpe, tapaba a quien venía detrás
        const e = o.e, X = x + (e && !e.dead ? e.x - o.x : 0), Y = y + (e && !e.dead ? e.y - o.y : 0), s = gpSal(f * 4), z = o.r * (0.6 + 0.45 * s) * (f < 0.3 ? 1 : 1 - (f - 0.3) * 0.9), al = f < 0.3 ? 1 : Math.max(0, 1 - (f - 0.3) / 0.35); if (al > 0) { g.save(); g.translate(X, Y); g.rotate(o.a + 0.2 * sd); g.globalAlpha = al * 0.95; g.drawImage(gpEstrella(sd % 3), -z, -z, z * 2, z * 2); g.restore(); } g.globalAlpha = 1; if (f > 0.12) efImpacto(g, X, Y, o.a, '#ff9030', (f - 0.12) / 0.88, o.r * 1.15, sd, 1); gpVuela(g, x, y, o.a, 2.4, low ? 2 : 4, o.r * 1.8, f, 4.5, sd); break; }
      case 'gpfreno': {
        const ca = Math.cos(o.a), sa = Math.sin(o.a); for (let i = 0; i < (low ? 4 : 7); i++) { const b = o.a + (srnd(i, sd + 1) - 0.5) * 2.1, d = 16 + 54 * srnd(i, sd + 2) * gpSal(f * 1.4); efBocanada(g, x + Math.cos(b) * d, y + Math.sin(b) * d, 12 + 18 * f, f, null, 0.8 * (1 - f), i + sd); }
        if (o.n) { g.globalAlpha = 1; efCanonazo(g, x + ca * 8, y + sa * 8, o.a, 84, 1.35, f, '#f2741a', '#fff2cf', false); } gpVuela(g, x + ca * 14, y + sa * 14, o.a, 1.5, low ? 3 : 6, 80, f, 5, sd); break; }
      case 'gpmuro': {
        const b = o.a + Math.PI; for (let i = 0; i < (low ? 4 : 9); i++) { const q = b + (srnd(i, sd + 1) - 0.5) * 2.7, d = 8 + 46 * srnd(i, sd + 2) * gpSal(f * 1.3); efBocanada(g, x + Math.cos(q) * d, y + Math.sin(q) * d, 13 + 18 * f, f, '#b9b2a6', 0.8 * (1 - f), i + sd); } if (f < 0.55) efImpacto(g, x, y, b, '#ffb45a', f / 0.55, 52, sd, 1); gpVuela(g, x, y, b, 2.6, low ? 5 : 10, 84, f, 7, sd); break; }
      case 'gpsart': {
        const Q = o.q; if (Q && Q.x !== undefined) { x += Q.x - o.x; y += Q.y - o.y; } efCanonazo(g, x, y, o.a, o.r, o.h * 0.92, f, '#d9791c', '#fff0c2', !low); break; }
      case 'gpabolla': {   // cada cabezazo de hierro: estallido y el metal que se queda vibrando
        const e = o.e, X = e && !e.dead ? e.x - o.x : 0, Y = e && !e.dead ? e.y - o.y : 0, s = gpSal(f * 3.2), al = f < 0.35 ? 1 : (1 - f) / 0.65, z = o.r * (0.6 + 0.4 * s); g.save(); g.translate(x, y); g.rotate(sd); if (f < 0.42) { g.globalAlpha = 1 - f / 0.42 * 0.6; g.drawImage(gpEstrella(sd % 3), -z, -z, z * 2, z * 2); } g.restore();
        if (!o.m) for (let i = 0; i < 2; i++) { const R = o.r * (0.75 + 0.3 * i + 0.5 * s) + 2.5 * Math.sin(o.t * 90 + i * 2) * (1 - f); for (const q of [0, Math.PI]) for (const [w, c, k] of [[6, '#4a1a06', 0.6], [3.2, '#ffe6a4', 1]]) { g.globalAlpha = al * k; g.strokeStyle = c; g.lineWidth = w * (1 - 0.5 * f); efCurvo(g, x + X, y + Y, R, o.a + Math.PI / 2 + q - 0.62, o.a + Math.PI / 2 + q + 0.62); } } break; }
      case 'gpclang': {   // «¡CLANG!»: salta, tiembla con el metal y se apaga
        const T = efLetra('¡CLANG!', '#ffb52a', 0), n = f < 0.16 ? rkBack(f / 0.16) : 1, al = f > 0.62 ? (1 - f) / 0.38 : 1, k = 0.5 * n, w = Math.sin(o.t * 70) * 2.2 * (1 - f) ** 2; g.save(); g.translate(x + w, y - 10 * f); g.rotate(-0.13 + 0.02 * w); g.globalAlpha = al; const z = 47 * n; g.save(); g.scale(1.5, 0.82); g.drawImage(gpEstrella(1), -z, -z, z * 2, z * 2); g.restore(); { const m = g.getTransform(), W = T.c.width * k * 0.5 * Math.abs(m.a), H = T.c.height * k * 0.45 * Math.abs(m.d); if (TXC.length < 40) TXC.push([m.e - W, m.f - H, m.e + W, m.f + H]); } g.drawImage(T.c, -T.c.width * k / 2, -T.c.height * k / 2, T.c.width * k, T.c.height * k); g.restore(); break; }
      case 'gpgasta': {   // Maestro: tres sombras guardadas saltan de su cuerpo al charco: se ve lo que gasta
        const u = acSuave(f, 0, 1), dx = o.x1 - o.x, dy = o.y1 - o.y, d = Math.hypot(dx, dy) || 1, cu = (sd - 1) * 26, pt = v => { const b = Math.sin(Math.PI * v) * cu; return [x + dx * v - dy / d * b, y + dy * v + dx / d * b - Math.sin(Math.PI * v) * 22]; };
        for (const [c, e] of [['#8f7cff', 2], ['#0a0716', 0]]) for (let i = 8; i >= 0; i--) { const [X, Y] = pt(Math.max(0, u - i * 0.045)), r = (5.6 - i * 0.56) + e * 0.8; g.globalAlpha = Math.min(1, (1 - f) * 7); g.fillStyle = c; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); } break; }
      case 'gpsube': {   // jirones de sombra que suben al nacer el espectro
        for (let i = 0, n = low ? 4 : 8; i < n; i++) { const a = i * TAU / n + sd, d = 8 + 13 * gpSal(f * 1.4), h = 26 * f * (0.5 + srnd(i, sd + 4)); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d - h, 6 + 7 * f, 0.15 + f * 0.8, i % 3 ? '#1b1236' : '#6a55d8', 0.7 * (1 - f), i + sd); } break; }
      case 'gppelo': {   // Rey: el puñado de pelos sale de la boca, remolinea y se enrosca donde va a nacer el doble
        const X = o.x1 - o.x, Y = o.y1 - o.y, n = low ? 9 : 18, a0 = Math.atan2(Y, X), D = Math.hypot(X, Y); for (let i = 0; i < n; i++) { const re = 0.12 * srnd(i, 871), v = acSuave(f, re, 0.42 + re), gi = clamp((f - 0.3) / 0.45, 0, 1), al = Math.min(1, f * 9) * (1 - acSuave(f, 0.62, 0.8)); if (al <= 0) continue; const w = i * 2.4 + 15 * gi * gi, R = (12 + 24 * srnd(i, 873)) * (1 - 0.6 * gi) * v, on = Math.sin(v * 7 + i) * 13 * (1 - v), px = X * v - Math.sin(a0) * on + Math.cos(w) * R, py = Y * v + Math.cos(a0) * on + Math.sin(w) * R * 0.9, h = v < 0.95 ? a0 + 0.7 * Math.cos(v * 9 + i) : w + Math.PI / 2, L = 9 + 5 * srnd(i, 872); gpAguja(g, x + px - Math.cos(h) * L, y + py - Math.sin(h) * L, x + px + Math.cos(h) * L, y + py + Math.sin(h) * L, 3.4, i % 3 ? '#ffc93f' : '#fff3c4', '#5a2c06', al); } break; }
      case 'gppuf': {   // y ¡puf!: el doble ya está ahí
        const s = gpSal(f * 1.6), n = low ? 6 : 12; if (f < 0.4) { const z = 46 * (0.6 + 0.4 * gpSal(f * 5)); g.save(); g.translate(x, y); g.rotate(sd); g.globalAlpha = 1 - f / 0.4; g.drawImage(gpEstrella(sd % 3), -z, -z, z * 2, z * 2); g.restore(); }
        for (let i = 0; i < n; i++) { const a = i * TAU / n + sd, d = 12 + 24 * s * (0.75 + 0.35 * srnd(i, sd + 6)); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 11 + 8 * s, 0.12 + 0.86 * f, i % 3 ? '#ffe2a0' : '#d99a3a', 0.9 * (1 - f) ** 1.6, i + sd); }
        for (let i = 0; i < (low ? 4 : 9); i++) { const a = i * 2.4 + sd, d = 20 + 44 * s, h = a + 4 * f; gpAguja(g, x + Math.cos(a) * d - Math.cos(h) * 7, y + Math.sin(a) * d - Math.sin(h) * 7, x + Math.cos(a) * d + Math.cos(h) * 7, y + Math.sin(a) * d + Math.sin(h) * 7, 2.6, '#ffd65a', '#5a2c06', (1 - f) ** 0.7); } break; }
    }
  }
});
