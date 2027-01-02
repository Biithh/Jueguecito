'use strict';
// =============================================================== Remates (28-12-2026): técnicas que pasaban sin que se notara el golpe
// Crash (la caja vuela hasta su sitio), Cole, Hulk y Gólem (la roca golpea y se parte), Tron (los discos deshacen lo que tocan),
// Lobezno (la embestida abre el suelo), Thanos (rayo del guantelete sin gemas) e Inkling (entrar y salir de la pintura).
// Solo aspecto. Prefijo `rz`. Los `rfx` y `kfx` nacen en la simulación y viajan al invitado.

// ---------------------------------------------------------------- Crash: la caja sale de sus manos, da una voltereta y cae a plomo
const RZ_VUELO = 0.34;
function rzCaja(g, z, x, y) {   // true = la ha pintado en el aire
  if (z.sx === undefined || z.t >= RZ_VUELO + 0.2) return false; const im = artGet('fx-enseres'); if (!im) return false;
  if (z.t < RZ_VUELO) { const u = z.t / RZ_VUELO, h = 4 * u * (1 - u) * 62, X = x + (z.sx - z.x) * (1 - u), Y = y + (z.sy - z.y) * (1 - u), k = 1 + h / 150;
    g.save(); g.globalAlpha = 0.5 - h * 0.003; g.drawImage(cdSoft('0,0,0'), X - 30 + h * 0.25, Y - 26 + h * 0.4, 60, 52); g.globalAlpha = 1; efEnser(g, 'tnt', X, Y - h * 0.55, 54 * k, (z.sx < z.x ? -1 : 1) * (1 - u) * 6.2, 0); g.restore(); return true; }
  if (!z._ca) { z._ca = 1; hkDust(z.x, z.y + 6, 7, 16, 120, 0.45); hkRocks(z.x, z.y, 4, 120); }
  const u = (z.t - RZ_VUELO) / 0.2, q = Math.sin(u * Math.PI * 2) * 0.16 * (1 - u); g.save(); g.translate(x, y); g.scale(1 + q, 1 - q); efEnser(g, 'tnt', 0, 0, 54); g.restore(); return true;
}

// ---------------------------------------------------------------- rocas lanzadas y discos: cada golpe que dan se nota donde lo dan
function rzBalas() {   // en la simulación, una vez por fotograma
  for (const b of bullets) {
    const roca = b.style === 'rock' && b.r > 15 && !(typeof t3Mio === 'function' && t3Mio(b.o || P)); if (!roca && b.style !== 'tdisc') continue; const id = b.o && b.o.c ? b.o.c.id : '';
    if (b._rz !== undefined && b.hitsLeft < b._rz) { const a = Math.atan2(b.vy, b.vx); if (roca) rfx({ k: 'rzroca', x: b.x, y: b.y, a, am: id === 'cole' ? 1 : 0, r: b.r, life: 0.42, s: Math.floor(Math.random() * 90) }); else if (id === 'tron') rfx({ k: 'rzcubos', x: b.x, y: b.y, a, life: 0.5, s: Math.floor(Math.random() * 90) }); if (roca) hkRocks(b.x, b.y, 5, 220, a, 1); }
    b._rz = b.hitsLeft;
    if (b.dead && roca && !b._rzf) { b._rzf = 1; if (id === 'cole') { rfx({ k: 'rzroca', x: b.x, y: b.y, a: 0, am: 1, r: b.r * 1.9, life: 0.55, s: 7 }); kfx({ k: 'hkcrater', pj: 'cole', x: b.x, y: b.y, r: 52, life: 4, v: Math.floor(Math.random() * 4), rot: Math.random() * TAU }); hkRocks(b.x, b.y, 10, 280); hkDust(b.x, b.y, 7, 26, 150); game.shake = Math.max(game.shake, 6); } }
  }
}
function rzEsquirla(v) {   // choque de piedra: corona de lascas de canto vivo, más larga por delante
  return rkSpr('rzesq' + v, 192, g => { g.translate(96, 96); g.lineJoin = 'round'; const n = 15; for (const [k, c] of [[1, '#241a12'], [0.9, v & 1 ? '#a8541c' : '#7c7268'], [0.7, v & 1 ? '#ffa53c' : '#c9bfb0'], [0.42, '#fff4dc']]) { g.fillStyle = c; g.beginPath();
    for (let i = 0; i < n; i++) { const a = i * TAU / n, L = (52 + 36 * srnd(i, 881 + v)) * (0.72 + 0.28 * Math.max(0, Math.cos(a))) * k; g.lineTo(Math.cos(a - 0.17) * 30 * k, Math.sin(a - 0.17) * 30 * k); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); } g.closePath(); g.fill(); } });
}

// ---------------------------------------------------------------- Lobezno: seis cuchillas que abren el suelo a su paso
function rzRush(Q) {   // en la simulación: una sola marca por embestida, del principio al final
  const r = Q.rush; if (r) { if (Q._rzO !== r) { Q._rzO = r; Q._rzX = Q.x; Q._rzY = Q.y; } return; } if (!Q._rzO) return; Q._rzO = null;
  const L = Math.hypot(Q.x - Q._rzX, Q.y - Q._rzY); if (L > 40) kfx({ k: 'rzsurco', x: Q._rzX, y: Q._rzY, a: Math.atan2(Q.y - Q._rzY, Q.x - Q._rzX), L, life: 2.6, s: Math.floor(Math.random() * 90) });
}

// ---------------------------------------------------------------- Thanos: sin gemas, el guantelete suelta energía a puñetazo limpio
function rzHaz(g, b, x, y, a) {
  b._ef3 = 3; const S = rkSpr('rzhaz', 256, q => { q.translate(150, 128); q.lineJoin = 'round'; const C = [[-118, -74], [-52, -50], [-96, -34], [-34, -24], [-108, -4], [-30, 14], [-84, 34], [-48, 48], [-122, 78]];   // frente en cuña y, por detrás, jirones de energía de distinto largo
    for (const [k, c] of [[1, '#2a0c4a'], [0.9, '#6d22d6'], [0.72, '#a862ff'], [0.5, '#e2c8ff'], [0.3, '#ffffff']]) { const d = (1 - k) * 34; q.fillStyle = c; q.beginPath(); q.moveTo(d + 72 * k, 0); q.quadraticCurveTo(d + 40 * k, 54 * k, d - 122 * k, 92 * k); for (let i = C.length - 1; i >= 0; i--) q.lineTo(d + C[i][0] * k, C[i][1] * k); q.lineTo(d - 118 * k, -88 * k); q.quadraticCurveTo(d + 40 * k, -54 * k, d + 72 * k, 0); q.fill(); } });
  const z = 64, f = Math.sin(game.t * 60) * 0.06; g.save(); g.translate(x, y); g.rotate(a); gpLuz(g, '168,85,247', -20, 0, 46, 0.55); g.globalAlpha = 1; g.scale(1 + f, (Math.floor(game.t * 30) & 1 ? -1 : 1) * (1 - f)); g.drawImage(S, -z * 0.7, -z / 2, z, z); g.restore();
}

// ---------------------------------------------------------------- Inkling: chapuzón al entrar y al salir; en seco, avisa
function rzChof(Q, dentro) { rfx({ k: 'rzchof', x: Q.x, y: Q.y, c: Q.c.color, de: dentro ? 1 : 0, life: dentro ? 0.42 : 0.5, s: Math.floor(Math.random() * 90) }); }
function rzSeco(Q) { if (Q.submerged || onPaint(Q) || game.t - (Q._rzS ?? -9) < 1.4 && game.t >= Q._rzS) return; Q._rzS = game.t; addText(Q.x, Q.y - 46, '¡Pinta el suelo primero!', '#a5f3fc', 14, true, 0.9); rfx({ k: 'rzseco', x: Q.x, y: Q.y, c: Q.c.color, life: 0.45, s: Math.floor(Math.random() * 90) }); }
function rzGota(g, x, y, a, r, L, c) {   // gota con cola, canto oscuro y brillo
  const p = k => { g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-r * 0.4, -r * k, r * 0.35, -r * k); g.arc(r * 0.35, 0, r * k, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-r * 0.4, r * k, -L, 0); g.fill(); };
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#063646'; p(1.35); g.fillStyle = c; p(1); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(r * 0.5, -r * 0.35, r * 0.26, 0, TAU); g.fill(); g.restore();
}

aiReg('rz', {
  ground(o, f, x, y, g) {
    if (o.k !== 'rzsurco') return; const al = Math.min(1, o.t * 16) * (1 - f * f), L = o.L; g.save(); g.translate(x, y); g.rotate(o.a);
    for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, b = s * (9 + 5.5 * (i % 3)), x0 = 14 + 46 * srnd(i, o.s + 3), x1 = L + 14 - 40 * srnd(i, o.s + 5), xm = (x0 + x1) / 2, c = s * 3; g.beginPath(); g.moveTo(x0, b); g.quadraticCurveTo(xm, b + c - 5, x1, b); g.quadraticCurveTo(xm, b + c + 4, x0, b); g.globalAlpha = 0.72 * al; g.fillStyle = gpCanto(); g.fill(); g.globalAlpha = 0.4 * al; g.translate(0, 1.6); g.strokeStyle = '#fff'; g.lineWidth = 1; efPua(g, x0 + 10, b + c * 0.5 + 1, x1 - 10, b + c * 0.5 + 1); g.translate(0, -1.6);
      if (o.t < 0.35) { g.globalAlpha = (1 - o.t / 0.35) * 0.9; g.strokeStyle = '#ffd84a'; g.lineWidth = 2.4; efPua(g, x0 + (x1 - x0) * 0.4, b + c * 0.5, x1, b); } }
    g.restore();
  },
  air(o, f, x, y, g) {
    const low = gpBaja(), sd = o.s; g.save();
    switch (o.k) {
      case 'rzroca': { const z = (o.r * 1.5 + 16) * (0.55 + 0.45 * gpSal(f * 4)); gpLuz(g, o.am ? '255,140,40' : '255,236,200', x, y, z * 1.3, 0.6 * (1 - f)); g.globalAlpha = f < 0.35 ? 1 : (1 - f) / 0.65; g.save(); g.translate(x, y); g.rotate(o.a); g.scale(1, 0.92); g.drawImage(rzEsquirla(o.am ? 1 : 0), -z, -z, z * 2, z * 2); g.restore();
        for (let i = 0; i < (low ? 4 : 8); i++) { const a = o.a + (srnd(i, sd) - 0.5) * 3, d = (o.r + 8) * (0.5 + 2.1 * gpSal(f)) * (0.6 + 0.5 * srnd(i, sd + 1)); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 9 + 12 * f, 0.15 + 0.8 * f, null, 0.75 * (1 - f), i + sd); } break; }
      case 'rzcubos': { const n = low ? 6 : 12, S = tzCubo(); gpLuz(g, '60,220,255', x, y, 44, 0.8 * (1 - f)); for (let i = 0; i < n; i++) { const a = o.a + (srnd(i, sd) - 0.5) * 2.6, d = 8 + 62 * gpSal(f * 1.1) * (0.35 + 0.75 * srnd(i, sd + 1)), h = Math.sin(Math.PI * Math.min(1, f * 1.1)) * (10 + 16 * srnd(i, sd + 2)); tzPon(g, S, x + Math.cos(a) * d, y + Math.sin(a) * d - h, (6 + 5 * srnd(i, sd + 3)) * (1 - f * f), i + f * 7, 1 - f * f); } break; }
      case 'rzchof': { const n = low ? 8 : 14, u = gpSal(f * 1.15); if (!o.de) { const z = 40 * u; g.globalAlpha = 0.85 * (1 - f); efPintura(g, x, y, z, o.c, sd, 0.85 * (1 - f), u); }
        for (let i = 0; i < n; i++) { const a = i * TAU / n + srnd(i, sd) * 0.4, R = o.de ? 34 : 58, d = 12 + R * u * (0.6 + 0.5 * srnd(i, sd + 1)), h = Math.sin(Math.PI * f) * (12 + 12 * srnd(i, sd + 2)); g.globalAlpha = Math.min(1, (1 - f) * 2.4); rzGota(g, x + Math.cos(a) * d, y + Math.sin(a) * d - h, a, 3 + 2.4 * srnd(i, sd + 3), 14 * (1 - f) + 4, o.c); } break; }
      case 'rzseco': { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + srnd(i, sd), d = 12 + 18 * gpSal(f); g.globalAlpha = Math.min(1, (1 - f) * 2); rzGota(g, x + Math.cos(a) * d, y + Math.sin(a) * d - Math.sin(Math.PI * f) * 8, a, 2.4, 7, o.c); } break; }
    }
    g.restore();
  }
});
