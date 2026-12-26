'use strict';
// =============================================================== el mapa se rompe (beta, 25-12-2026)
// Las grietas y cráteres de los personajes antes se pintaban por encima de tejados, muros y agua, y a los dos segundos no quedaba nada.
//   · Recorte: lo que se dibuja en el suelo no pisa lo que sobresale (muros, casas, rocas) ni el agua. Lo usan Crater (crateres.js), Surcos y todas las marcas de kfx.
//   · Huella: un cráter que ha llegado a abrirse se queda en el mapa el resto de la partida. Donde hay hierba o plantas, sale la tierra de debajo.
//   · Árboles: un cráter grande tumba los que tiene al lado; quedan el tocón y la copa deshecha en el suelo.
//   · Trastos: barriles, cajas y rocas sueltas revientan y dejan de estorbar (lo decide el anfitrión y viaja en game.rt).
// Las huellas nacen al dibujar, así que cada pantalla hace las suyas con la misma semilla y no hay que mandarlas. Se hornean en las baldosas de Suelo: no cuestan nada por fotograma.
const Terreno = (() => {
  const { sin, cos, PI, min, max, hypot, abs, floor, ceil, round, atan2, sqrt } = Math, T = PI * 2, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, sua = v => { v = sat(v); return v * v * (3 - 2 * v); };
  const sd = n => { const v = sin(n * 12.9898 + 78.233) * 43758.5453; return v - floor(v); };
  // color de la tierra que hay debajo de la hierba, la nieve o la arena. Donde el suelo es de losas, asfalto o metal no se pone nada: solo se parte
  const TIERRA = { bosque: '#6f4e32', camping: '#6b4b30', claro: '#6a4c33', ooo: '#7d5636', reino: '#875a34', jurasico: '#6a4629', pantano: '#4c4229', namek: '#5b6a4a', cementerio: '#4b3f45', coliseo: '#a97c4a', desierto: '#a86f3c', nieve: '#75675c', cubos: '#7a5533', hogwarts: '#66543c', olimpo: '#a48660', duat: '#a9773f', maravillas: '#64432f', atlantida: '#8d8569', oz: '#76532f', cristal: '#4b3968', era_prehistoria: '#6a4a2f', era_vikinga: '#5e4833', era_medieval: '#74553a', era_oeste: '#854a2c', era_egipto: '#a87b48', era_hielo: '#86a9cc', era_destruccion: '#352a26' };
  let on = false, piso = false, B = null, CX = 0, CY = 0, quien = '', tAnt = 0, gen = 0, dentro = false, S = null;
  const mapas = new Map(), vistos = new Map(), rutas = new Map();
  const clave = () => curBiome === 'agencia' ? 'era_' + curEra : curBiome;
  const vale = () => game && curBiome !== 'base' && curBiome !== 'helado' && !!(mapWalls || props);
  const mio = () => { const k = clave(); let m = mapas.get(k); if (!m) mapas.set(k, m = { L: [], caidos: new Map(), rotos: new Set(), k }); return m; };
  // ---------------------------------------------------------------- qué sobresale: por filas de 3 unidades se guardan los tramos de suelo libre
  function solidos() {   // una vez por mapa: cajas y círculos en una rejilla de 200
    const id = clave() + WORLD.w + '|' + mapWalls.length + '|' + solids.length; if (S && S.id === id) return S; S = { id, G: new Map(), P: [] }; rutas.clear();
    const mete = (x0, y0, x1, y1, o) => { for (let i = floor(x0 / 200); i <= floor(x1 / 200); i++) for (let j = floor(y0 / 200); j <= floor(y1 / 200); j++) { const k = i * 4096 + j; let l = S.G.get(k); if (!l) S.G.set(k, l = []); l.push(o); } };
    for (const w of mapWalls) { const m = w.inv ? 7 : 2; mete(w.x - m, w.y - m, w.x + w.w + m, w.y + w.h + m, [w.x - m, w.y - m, w.x + w.w + m, w.y + w.h + m]); }
    for (const p of solids) if (p.solid > 4) { const r = p.solid + (p.low ? 6 : 1.5); mete(p.x - r, p.y - r, p.x + r, p.y + r, [p.x, p.y, r]); }
    if (ftOn()) for (const W of FT_DATA[curBiome].poza || []) { const q = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < W[1].length; i += 2) { q[0] = min(q[0], W[1][i]); q[2] = max(q[2], W[1][i]); q[1] = min(q[1], W[1][i + 1]); q[3] = max(q[3], W[1][i + 1]); } S.P.push([q, W]); }
    return S;
  }
  function camino(x, y, E) {   // el suelo libre alrededor de (x, y) como Path2D en coordenadas del mundo; null si no hay nada que recortar
    x = round(x / 4) * 4; y = round(y / 4) * 4; E = ceil(E / 16) * 16; const k = x + ',' + y + ',' + E; let r = rutas.get(k); if (r !== undefined) return r;
    solidos(); const x0 = x - E, x1 = x + E, y0 = y - E, y1 = y + E, O = new Set(); for (let i = floor(x0 / 200); i <= floor(x1 / 200); i++) for (let j = floor(y0 / 200); j <= floor(y1 / 200); j++) for (const o of S.G.get(i * 4096 + j) || []) O.add(o);
    const C = [...O].filter(o => o.length === 4 ? o[2] > x0 && o[0] < x1 && o[3] > y0 && o[1] < y1 : hypot(o[0] - x, o[1] - y) < E + o[2]), A = S.P.filter(([q]) => q[2] > x0 && q[0] < x1 && q[3] > y0 && q[1] < y1);
    if (rutas.size > 240) rutas.delete(rutas.keys().next().value); if (!C.length && !A.length) { rutas.set(k, null); return null; }
    const P = new Path2D(), H = 4, corte = c => {   // tramos libres a la altura c
      const I = []; for (const o of C) if (o.length === 4) { if (c >= o[1] && c < o[3]) I.push([o[0], o[2]]); } else { const d = o[2] * o[2] - (c - o[1]) ** 2; if (d > 0) { const w = sqrt(d); I.push([o[0] - w, o[0] + w]); } }
      for (const [, W] of A) { const X = []; for (let n = 1; n < W.length; n++) { const q = W[n], m = q.length; for (let i = 0; i < m; i += 2) { const ya = q[i + 1], yb = q[(i + 3) % m]; if (ya <= c === yb <= c) continue; X.push(q[i] + (q[(i + 2) % m] - q[i]) * (c - ya) / (yb - ya)); } } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) I.push([X[i], X[i + 1]]); }
      I.sort((a, b) => a[0] - b[0]); const F = []; let p = x0; for (const [a, b] of I) { if (a > p) F.push(p, min(a, x1)); if (b > p) p = b; if (p >= x1) break; } if (p < x1) F.push(p, x1); return F;
    };
    let F = corte(y0), r0 = y0; const igual = G => F.length === G.length && F.every((q, i) => q === G[i]), cierra = v => { if (v > r0) for (let i = 0; i < F.length; i += 2) P.rect(F[i], r0, F[i + 1] - F[i], v - r0); };
    for (let v = y0; v < y1; v += H) {   // entre fila y fila, trapecios: así los bordes en diagonal salen lisos
      const G = corte(v + H); if (igual(G)) { if (v + H >= y1) cierra(y1); continue; } cierra(v); r0 = v + H; let ok = F.length === G.length; for (let i = 0; ok && i < F.length; i++) ok = abs(F[i] - G[i]) < 26;
      if (ok) for (let i = 0; i < F.length; i += 2) { P.moveTo(F[i], v); P.lineTo(F[i + 1], v); P.lineTo(G[i + 1], v + H); P.lineTo(G[i], v + H); P.closePath(); } else { const Q = corte(v + H / 2); for (let i = 0; i < Q.length; i += 2) P.rect(Q[i], v, Q[i + 1] - Q[i], H); } F = G;
    }
    rutas.set(k, P); return P;
  }
  const enAgua = (x, y) => { solidos(); for (const [q, W] of S.P) { if (x < q[0] || x > q[2] || y < q[1] || y > q[3]) continue; let c = false; for (let n = 1; n < W.length; n++) { const p = W[n], m = p.length; for (let i = 0; i < m; i += 2) { const ya = p[i + 1], yb = p[(i + 3) % m]; if (ya > y !== yb > y && x < p[i] + (p[(i + 2) % m] - p[i]) * (y - ya) / (yb - ya)) c = !c; } } if (c) return true; } return false; };
  // aplica el recorte: P está en el mundo y el lienzo puede estar girado, así que se pone un momento la transformada de la cámara
  function ponClip(P) { const m = ctx.getTransform(); ctx.setTransform(B.a, 0, 0, B.a, B.e - CX * B.a, B.f - CY * B.a); ctx.clip(P); ctx.setTransform(m); }
  // ---------------------------------------------------------------- cráteres (los llama Crater.pon)
  const NADA = {};
  function lugar() { const m = ctx.getTransform(); if (!on || !B) return [m.e / DPR + cam.x, m.f / DPR + cam.y, 1, 0]; return [(m.e - B.e) / B.a + CX, (m.f - B.f) / B.a + CY, hypot(m.a, m.b) / B.a, atan2(m.b, m.a)]; }
  function crater(R, al, s, k, brasa) {   // devuelve el recorte de ese cráter (o null) y se fija en si merece quedarse
    if (!on || ctx !== mainCtx) return null; const [x, y, e, a] = lugar(), r = R * e;
    if (!brasa && al >= .5 && r >= 44 && k >= .85) { const c = round(x / 5) + ',' + round(y / 5) + ',' + round((s || 0) * 10); let v = vistos.get(c); if (!v) { const o = Crater.dueno(); vistos.set(c, v = { x, y, r, s: s || 0, a, t: game.t, tp: o ? o.tp : 0, c: o && !o.b ? o.c : null }); } v.r = max(v.r, r); v.u = game.t; if (v.q && v.q.h) return NADA; }   // ya está grabado en el suelo: no se pinta dos veces
    return dentro ? null : camino(x, y, r * 1.25);
  }
  function charco(x, y, R) { if (!piso || dentro || ctx !== mainCtx) return null; const [X, Y, e, a] = lugar(), c = cos(a) * e, s = sin(a) * e; return camino(X + x * c - y * s, Y + x * s + y * c, R * e * 1.05); }   // lo mismo para las salpicaduras (charcos.js)
  function mira() {   // un cráter quieto que lleva un momento a la vista se queda; el que sigue a alguien por el mapa, no
    for (const [k, v] of vistos) { const d = v.u - v.t; if (v.ok) { if (game.t - v.u > 1) vistos.delete(k); continue; } if (d > .3 || (game.t - v.u > .1 && d > .12)) { v.ok = true; const q = { k: 0, x: v.x, y: v.y, r: v.r, s: v.s, a: v.a, tp: v.tp, c: v.c, tv: v.t }; if (nueva(q)) v.q = q; } else if (game.t - v.u > .4) vistos.delete(k); }
  }
  function kfxNueva(o) {   // grietas con dibujo propio
    if (!game || curBiome === 'base') return;
    if (o.k === 'plfissure') cola.push([game.t + 1.6, { k: 1, x: o.x, y: o.y, r: o.R * 1.1, a: o.a, s: o.seed }]);
    else if (o.k === 'crack' && o.life >= 2.4) cola.push([game.t + .5, { k: 2, x: o.x, y: o.y, r: o.r1 * 1.05, a: 0, s: o.x, c: o.c, r0: o.r0, r1: o.r1 }]);
  }
  let cola = [], rtT = 0, rtU = 0;
  const manda = () => { if (!game.rt || !(game.t - rtT < 1.2 || game.t - rtU > 2 || game.t < rtU)) return null; rtU = game.t; return game.rt; };   // lo roto no va en todas las instantáneas: al cambiar y cada 2 s
  function nueva(q) {
    if (!vale() || q.x < 0 || q.y < 0 || q.x > WORLD.w || q.y > WORLD.h || enAgua(q.x, q.y)) return; const M = mio(); if (M.L.some(o => o.k === q.k && hypot(o.x - q.x, o.y - q.y) < max(26, .5 * max(o.r, q.r)) && o.r > q.r * .72)) return;
    if (q.k === 2 && M.L.some(o => o.k === 0 && hypot(o.x - q.x, o.y - q.y) < o.r * .7)) return; if (M.L.length >= 220) return; q.t0 = game.t; q.P = camino(q.x, q.y, q.r * 1.3); M.L.push(q); if (q.k === 0 && q.r >= 58) destroza(M, q); return true;
  }
  // ---------------------------------------------------------------- el dibujo de una huella. g: lienzo; ya está en coordenadas del mundo
  const manchas = new Map();
  function tierra(col, i) {   // mancha de tierra removida: borde deshecho, terrones y surcos. Tapa lo que creciera ahí
    const k = col + i; let c = manchas.get(k); if (c) return c; c = document.createElement('canvas'); const N = 224; c.width = c.height = N; const g = c.getContext('2d'), I = g.createImageData(N, N), v = parseInt(col.slice(1), 16), RGB = [v >> 16, v >> 8 & 255, v & 255];
    const h = (x, y) => { const q = sin(x * 127.1 + y * 311.7 + i * 17) * 43758.5453; return q - floor(q); }, n = (x, y) => { const a = floor(x), b = floor(y), u = x - a, w = y - b, p = u * u * (3 - 2 * u), q = w * w * (3 - 2 * w), A = h(a, b), D = h(a + 1, b), E = h(a, b + 1), F = h(a + 1, b + 1); return A + (D - A) * p + (E - A) * q + (A - D - E + F) * p * q; };
    for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) { const X = x / N * 2 - 1, Y = y / N * 2 - 1, d = hypot(X, Y); if (d > 1) continue; const a = atan2(Y, X), b = .74 + .2 * (n(cos(a) * 3 + 9, sin(a) * 3 + 9) - .5) + .3 * (n(X * 9 + 20, Y * 9 + 20) - .5), al = sat((b - d) / .12); if (al <= 0) continue; const f = .8 + .34 * n(X * 6 + 40, Y * 6 + 40) + .2 * (n(X * 22 + 70, Y * 22 + 70) - .5) + (n(X * 30 + 9, Y * 30 + 9) > .78 ? .16 : 0) - .16 * sat((d - b + .2) / .2); for (let j = 0; j < 3; j++) I.data[o + j] = min(255, RGB[j] * f); I.data[o + 3] = 255 * al * .96; }
    g.putImageData(I, 0, 0); manchas.set(k, c); return c;
  }
  const hojarasca = new Map();
  function restos(f) {   // la copa caída, rota a mordiscos y más seca. Una vez por árbol
    if (f.c) return f.c; const im = artGet(f.hoja); if (!im) return null; const N = 256, c = document.createElement('canvas'), g = c.getContext('2d'), K = im.naturalWidth / 1040; c.width = c.height = N; g.drawImage(im, (f.sx - 128) * K, (f.sy - 128) * K, 256 * K, 256 * K, 0, 0, N, N);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 30; i++) { const a = sd(f.i + i) * T, d = 36 + 84 * sqrt(sd(f.i + i * 3)), r = 6 + 17 * sd(f.i + i * 7); g.beginPath(); for (let j = 0; j < 7; j++) { const b = j * T / 7, q = r * (.6 + .7 * sd(i * 9 + j + f.i)); g.lineTo(128 + cos(a) * d + cos(b) * q, 128 + sin(a) * d + sin(b) * q); } g.fill(); }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,38,18,.34)'; g.fillRect(0, 0, N, N); f.c = c; return c;
  }
  const palo = (g, x0, y0, x1, y1, w, col) => { g.lineCap = 'round'; g.strokeStyle = '#241710'; g.lineWidth = w + 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.strokeStyle = 'rgba(255,226,180,.3)'; g.lineWidth = w * .3; g.beginPath(); g.moveTo(x0 - w * .18, y0 - w * .22); g.lineTo(x1 - w * .18, y1 - w * .22); g.stroke(); };
  function dibujaArbol(g, f) {   // ya en el suelo: tronco partido y ramaje
    const c = cos(f.a), s = sin(f.a), L = f.r * .92, X = f.x + c * L, Y = f.y + s * L, im = restos(f), q = f.r * 1.12; g.save(); palo(g, f.x + c * 9, f.y + s * 9, X - c * f.r * .3, Y - s * f.r * .3, max(7, f.r * .13), '#7b5533'); if (im) { g.globalAlpha = .3; g.translate(X, Y); g.rotate(f.a * .5 + f.i); g.scale(1, .9); g.globalAlpha = .96; g.drawImage(im, -q * 1.1, -q * 1.1, q * 2.2, q * 2.2); } g.restore(); }
  function dibujaTrasto(g, q) {   // lo que queda de un barril, una caja o una roca: cascotes y astillas apilados
    const r = q.r, n = 11; g.save(); g.translate(q.x, q.y); g.globalAlpha = .5; g.fillStyle = '#17100e'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * T / 12, d = r * (1.15 + .35 * sd(q.s + i)); g.lineTo(cos(a) * d + 3, sin(a) * d + 4); } g.fill(); g.globalAlpha = 1; g.restore();
    withCtx(g, () => { for (let i = 0; i < n; i++) { const a = i * 2.4 + q.s, d = r * 1.15 * sqrt((i + .3) / n); Crater.roca(i + floor(q.s), q.x + cos(a) * d, q.y + sin(a) * d, r * (.34 + .26 * sd(q.s + i)), sd(q.s + i * 3) * T); } });
    for (let i = 0; i < 6; i++) { const a = sd(q.s + i * 5) * T, d = r * (.4 + 1.1 * sd(q.s + i * 9)), b = a + .6 + sd(i + q.s), l = r * (.3 + .3 * sd(i * 3 + q.s)), x = q.x + cos(a) * d, y = q.y + sin(a) * d; palo(g, x - cos(b) * l, y - sin(b) * l, x + cos(b) * l, y + sin(b) * l, 3.4, i % 2 ? '#a2733f' : '#80592f'); }
  }
  function quiebra(P) {   // un camino liso se vuelve quebrado, siempre igual, con alguna rama corta
    if (P.q) return P.q; const Q = [P[0]], R = []; let s = abs(P[0][0] * 3 + P[P.length - 1][1]) % 91; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], L = hypot(bx - ax, by - ay), n = max(1, round(L / 17)), nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1); for (let j = 1; j <= n; j++) { s += 1.37; const u = j / n, d = (sd(s) - .5) * min(15, L * .5), x = ax + (bx - ax) * u + nx * d, y = ay + (by - ay) * u + ny * d; Q.push([x, y]); if (sd(s * 3) > .74 && i < P.length - 1) { const a = atan2(by - ay, bx - ax) + (sd(s * 5) > .5 ? 1 : -1) * (.6 + .5 * sd(s * 7)), l = 14 + 26 * sd(s * 9), b = a + (sd(s * 11) - .5) * 1.1; R.push([[x, y], [x + cos(a) * l * .5, y + sin(a) * l * .5], [x + cos(a) * l * .5 + cos(b) * l * .6, y + sin(a) * l * .5 + sin(b) * l * .6]]); } } }
    return P.q = { Q, R };
  }
  const grieta = (g, P, w, al, col) => { const { Q, R } = quiebra(P); for (const r of R) raja(g, r, w * .5, al, col); raja(g, Q, w, al, col); };
  function raja(g, P, w, al, col) {   // trazo que se afina: labio claro, hueco oscuro. Con `col`, solo lo que arde dentro
    for (const [dx, c, e, o] of col ? [[0, col, .55, 1]] : [[1.6, 'rgba(255,238,210,.8)', .8, .34], [0, '#120d0c', 1, .84]]) { g.fillStyle = c; g.globalAlpha = al * o; g.beginPath(); const n = P.length - 1, A = [], Z = []; for (let i = 0; i <= n; i++) { const p = P[max(0, i - 1)], q = P[min(n, i + 1)], b = atan2(q[1] - p[1], q[0] - p[0]), h = w * e * .5 * (1 - i / n) ** .8 * (.7 + .6 * sd(i * 7 + P[0][0])); A.push([P[i][0] - sin(b) * h + dx, P[i][1] + cos(b) * h + dx]); Z.push([P[i][0] + sin(b) * h + dx, P[i][1] - cos(b) * h + dx]); } A.concat(Z.reverse()).forEach(p => g.lineTo(p[0], p[1])); g.fill(); }
  }
  function dibuja(g, q, al, bajo) {
    g.save(); if (q.P) g.clip(q.P); const TI = TIERRA[mio().k];
    if (q.k === 0) { g.translate(q.x, q.y); g.rotate(q.a); if (TI) { const m = tierra(TI, abs(floor(q.s)) % 3), r = q.r * .78; g.globalAlpha = al; g.drawImage(m, -r, -r, r * 2, r * 2); } g.globalAlpha = 1; dentro = true; try { withCtx(g, () => Crater.con({ tp: q.tp || 0 }, () => Crater.pon(q.r, .9 * al, q.s, 1))); } finally { dentro = false; } }
    else if (q.k === 1) for (let i = 0; i < 7; i++) { const P = []; let b = q.a + (i / 6 - .5) * 2, px = q.x, py = q.y; const L = q.r / 1.1 * (.75 + srnd(q.s, i) * .3); for (let k = 0; k <= 10; k++) { P.push([px, py]); b += (srnd(q.s, i * 20 + k) - .5) * .28; px += cos(b) * L / 10; py += sin(b) * L / 10; } if (TI) { g.globalAlpha = al * .5; for (let k = 1; k < 9; k += 2) { const e = 26 * (1 - k / 13); g.drawImage(tierra(TI, k % 3), P[k][0] - e, P[k][1] - e, e * 2, e * 2); } } grieta(g, P, 13 - (i % 3) * 2, al); }
    else if (q.k === 2) for (const [a, segs] of q.c) grieta(g, [[q.x + cos(a) * q.r0, q.y + sin(a) * q.r0], ...segs.map(([u, o]) => { const d = q.r0 + (q.r1 - q.r0) * u; return [q.x + cos(a + o) * d, q.y + sin(a + o) * d]; })], 7, al);
    g.restore();
  }
  // baldosas de Suelo: g ya está a la escala buena, con el origen en (x, y) del mundo
  function hornea(g, x, y, v) {
    const M = mapas.get(clave()); if (!M) return; g.save(); g.translate(-x, -y); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (ftOn() && FT[curBiome].bajo) g.globalCompositeOperation = 'source-atop';
    const ve = (a, b, r) => a + r > x && a - r < x + v && b + r > y && b - r < y + v; for (const q of M.L) if (q.h && ve(q.x, q.y, q.r * 1.3)) dibuja(g, q, 1); for (const f of M.caidos.values()) if (f.h && ve(f.x, f.y, f.r * 2.4)) dibujaArbol(g, f); for (const q of M.rot || []) if (q.h && ve(q.x, q.y, q.r * 3)) dibujaTrasto(g, q); g.restore();
  }
  const hornos = () => ftOn() && !FT[curBiome].sinfoto;   // ¿hay baldosas donde grabarlo?
  function graba(x, y, r, fn) { if (hornos()) Suelo.graba(x, y, r, fn); }
  // ---------------------------------------------------------------- lo que se lleva por delante
  function destroza(M, q) {
    if (ftOn()) { const D = FT_DATA[curBiome], F = FT[curBiome]; for (let i = 0; i < D.copa.length; i++) { const [x, y, r, k, s] = D.copa[i]; if (M.caidos.has(i) || r > 120 || hypot(x - q.x, y - q.y) > q.r * .8 + 14) continue; const C = (F.copa && F.copa[k]) || FT_COPA[k]; if (!C) continue; const [sx, sy] = C[1](s); M.caidos.set(i, { i, x, y, r, t0: game.t + hypot(x - q.x, y - q.y) / 900, a: .72 + (sd(i * 3.1) - .5) * .7, hoja: C[0], sx, sy }); if (M.caidos.size === 1 || i % 2) sfx('crujido'); } }
    if (net.role === 'guest') return; let n = 0; for (const p of solids) { if (n > 5) break; if (!fragil(M, p) || hypot(p.x - q.x, p.y - q.y) > q.r * .85 + p.solid) continue; n++; rompe(M, p, 1); }
  }
  function fragil(M, p) {   // suelto y pequeño: ni parte de una casa o una valla, ni tronco, ni farola, ni hoguera
    if (p.fr !== undefined) return p.fr; p.fr = false; if (p.low || !(p.kind === 'cdsol' || p.kind === 'lbmue') || p.solid < 9 || p.solid > 27) return false; const c = (x, y, d) => hypot(x - p.x, y - p.y) < d;
    if (solids.some(o => o !== p && c(o.x, o.y, o.solid + p.solid + 5) && (o.low || abs(o.solid - p.solid) < 1.5 || o.solid > 27)) || mapWalls.some(w => p.x > w.x - 24 - p.solid && p.x < w.x + w.w + 24 + p.solid && p.y > w.y - 24 - p.solid && p.y < w.y + w.h + 24 + p.solid)) return false;
    if (ftOn()) { const D = FT_DATA[curBiome]; if (D.copa.some(t => c(t[0], t[1], 26)) || D.fuego.some(t => c(t[0], t[1], 40)) || (D.luz || []).some(t => c(t[0], t[1], 34))) return false; } return p.fr = true;
  }
  const quita = p => { props = props.filter(o => o !== p); solids = solids.filter(o => o !== p); buildSolidGrid(); S = null; };
  function rompe(M, p, avisa) {
    const k = round(p.x) + '_' + round(p.y); if (M.rotos.has(k)) return; M.rotos.add(k); quita(p); const q = { x: p.x, y: p.y, r: max(12, p.solid), s: abs(p.x * 7 + p.y) % 97, t0: game.t }; (M.rot = M.rot || []).push(q);
    if (avisa) { burst(p.x, p.y, '#b08a5a', 9, 190, 3); burst(p.x, p.y, '#6d5238', 6, 130, 4); sfx('crujido'); game.rt = M.k + ':' + [...M.rotos].join(' '); rtT = game.t; }
  }
  function red(s) { if (!s || !game) return; const [k, L] = s.split(':'); if (k !== clave()) return; const M = mio(); if (M.leido === s) return; M.leido = s; for (const c of L.split(' ')) if (!M.rotos.has(c)) { const p = solids.find(o => !o.low && round(o.x) + '_' + round(o.y) === c); if (p) { rompe(M, p); burst(p.x, p.y, '#b08a5a', 9, 190, 3); } } }
  // ---------------------------------------------------------------- cada fotograma
  function abre(cx, cy) {
    on = piso = false; if (!vale()) return; const M0 = clave(); if (game.t < tAnt - 2 || gen !== game.gen0) { if (game.t < tAnt - 2) { mapas.clear(); Suelo.soltar(); } gen = game.gen0; vistos.clear(); cola = []; } tAnt = game.t; if (quien !== M0) { quien = M0; if (TIERRA[M0]) for (let i = 0; i < 3; i++) Fogon.cola('tierra' + M0 + i, () => tierra(TIERRA[M0], i)); vistos.clear(); cola = []; S = null; const M = mapas.get(M0); if (M && M.rotos.size) for (const k of M.rotos) { const p = solids.find(o => !o.low && round(o.x) + '_' + round(o.y) === k); if (p) quita(p); } if (net.role !== 'guest') { game.rt = M && M.rotos.size ? M0 + ':' + [...M.rotos].join(' ') : null; rtT = game.t; } }
    B = ctx.getTransform(); CX = cx; CY = cy; on = piso = true; mira(); if (cola.length) cola = cola.filter(([t, q]) => game.t < t || void nueva(q)); const M = mapas.get(M0); if (!M) return; const g = ctx, fijo = hornos();
    g.save(); g.translate(-cx, -cy); let v = 0;
    for (const q of M.L) { if (q.h) continue; const f = sat((game.t - q.t0) / .4); if (fijo && f >= 1) { q.h = 1; graba(q.x, q.y, q.r * 1.3, k => dibuja(k, q, 1)); } if (cdSee(q.x, q.y, q.r * 1.2) && v++ < 26) dibuja(g, q, sua(f)); }
    for (const q of M.L) { const l = q.c && q.k === 0 && q.r > 40 ? 1 - (game.t - q.tv) / 1.7 : 0; if (l <= .02 || l > 1 || !cdSee(q.x, q.y, q.r)) continue; g.save(); g.translate(q.x, q.y); g.rotate(q.a); Crater.con({ tp: q.tp }, () => Crater.luz(q.r, q.c, .8 * l, q.s, 1, q.tp)); g.restore(); }   // la luz del poder se apaga cuando la huella ya está en el suelo
    for (const q of M.rot || []) if (!q.h) { if (fijo && game.t > q.t0 + .1) { q.h = 1; graba(q.x, q.y, q.r * 3, k => dibujaTrasto(k, q)); } if (cdSee(q.x, q.y, 60)) dibujaTrasto(g, q); }
    g.restore(); g.globalAlpha = 1;
  }
  const finPiso = () => { piso = false; }, cierra = () => { on = piso = false; };
  // el árbol que cae: lo pinta ftAir en lugar de la copa. true si ese árbol ya no está en pie
  function caido(g, i, k) {
    const M = mapas.get(clave()), f = M && M.caidos.get(i); if (!f) return false; const t = game.t - f.t0; if (f.h) return true; if (t < 0) return false; const D = .75, u = sat(t / D), e = u * u * u, d = f.r * .92 * e, im = artGet(f.hoja), K = im ? im.naturalWidth / 1040 : 1, q = f.r * 1.28 * (1 + .12 * sin(PI * u));
    if (t < D) { g.save(); g.globalAlpha = 1; palo(g, f.x, f.y, f.x + cos(f.a) * d, f.y + sin(f.a) * d, max(7, f.r * .13), '#7b5533'); g.globalAlpha = k; g.translate(f.x + cos(f.a) * d + sin(t * 60) * 2 * (1 - u), f.y + sin(f.a) * d); g.rotate(f.a); g.scale(1 - .22 * e, 1 + .06 * e); g.rotate(-f.a + .2 * e); if (im) g.drawImage(im, (f.sx - 128) * K, (f.sy - 128) * K, 256 * K, 256 * K, -q, -q, q * 2, q * 2); g.restore(); return true; }
    if (!f.b) { f.b = 1; const X = f.x + cos(f.a) * f.r * .9, Y = f.y + sin(f.a) * f.r * .9; if (cdSee(X, Y, 200)) { game.shake = max(game.shake || 0, 4); for (let j = 0; j < 5; j++) kjDust(X + cos(j * 1.26) * f.r * .6, Y + sin(j * 1.26) * f.r * .6, f.r * .5, .9); sfx('golpe'); } f.h = 1; graba(f.x, f.y, f.r * 2.4, h => dibujaArbol(h, f)); }
    return true;
  }
  // ---------------------------------------------------------------- kfx: cada marca del suelo se recorre con su recorte puesto
  const medida = o => { const X = [o.x], Y = [o.y]; for (const i of [1, 2]) if (o['x' + i] !== undefined) { X.push(o['x' + i]); Y.push(o['y' + i]); } const x0 = min(...X), x1 = max(...X), y0 = min(...Y), y1 = max(...Y); return [(x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 + max(o.r || 0, o.R || 0, o.r1 || 0, o.L || 0, o.len || 0, o.w || 0, 30) * 1.45 + 24]; };
  // KFX.en(n): el bucle número n sobre las marcas. Hay unos 60 por fotograma y cada marca solo se dibuja en uno o dos: se aprende cuáles y en los demás no se recorta
  const pinta = new Map(), OPS = ['fill', 'stroke', 'drawImage', 'fillRect', 'fillText'];
  KFX.en = function (n) {
    if (!piso || ctx !== mainCtx || !this.length) return this; const A = this; let i = 0, puesto = false, viejo = null, cl = '', ult = null, cuenta = 0;
    const fuera = () => { if (viejo) { for (const k of OPS) if (viejo[k]) mainCtx[k] = viejo[k]; else delete mainCtx[k]; viejo = null; if (cuenta) pinta.set(cl, 1); else if (ult.t > (ult.life || 1) * .5) pinta.set(cl, 0); } if (puesto) { ctx.restore(); puesto = dentro = false; } };
    return { [Symbol.iterator]() { return this; }, return() { fuera(); return { done: true }; }, next() {
      fuera(); if (i >= A.length) return { done: true, value: undefined }; const o = A[i++], R = { done: false, value: o }; if (o.z || !(o.x === o.x)) return R; cl = n + o.k; const sabe = pinta.get(cl); if (sabe === 0) return R;
      if (o._cl === undefined || o._cs !== S) { solidos(); o._cs = S; const [x, y, E] = medida(o); o._cl = E > 900 ? null : camino(x, y, E); o._cv = [x, y, E]; }
      if (!o._cl || !cdSee(o._cv[0], o._cv[1], o._cv[2])) return R;
      ctx.save(); ponClip(o._cl); puesto = dentro = true; if (sabe === undefined) { ult = o; cuenta = 0; viejo = {}; for (const k of OPS) { const q = mainCtx[k]; viejo[k] = Object.prototype.hasOwnProperty.call(mainCtx, k) ? q : null; mainCtx[k] = function (...a) { cuenta++; return q.apply(this, a); }; } } return R;
    } };
  };
  return { grieta, NADA, manda, lugar, abre, finPiso, cierra, crater, charco, ponClip, caido, hornea, kfxNueva, red, camino, nueva: q => nueva(Object.assign({ k: 0, a: 0, s: 1 }, q)), get M() { return mapas; }, get rt() { return game && game.rt; } };
})();
