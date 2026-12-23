'use strict';
// =============================================================== proyectiles: cada disparo con su estela y su cabeza (beta)
// Antes todos llevaban la misma cola de luz y el mismo resplandor encima, así que se veían iguales. Aquí cada personaje tiene su receta:
//   DE[id] o DE['id:estilo de bala'] = 'estela[+estela] color[,color2] largo ancho escala [cabeza]'      ('-' = nada; color 'c' = el de la bala)
//   E[estela](c, L, w)   se dibuja con el origen en la bala y sin girar; «camino» y «rastro» siguen el recorrido de verdad (también si la bala gira)
//   C[cabeza](r, t, c, b)   en el sitio de la bala, girado hacia donde va
//   GUN[id](L, t, i)   balas de arma de fuego: del morro (0,0) hacia atrás (-L, 0)
// Personaje nuevo → apuntarlo en DE; si no está, sale lo que diga EST según la forma de la bala.
const Proyectiles = (() => {
  const { cinta, trazo, chispazo, estrella, luz, lugar, pocos, sat, sd, T } = Nuevas, { sin, cos, PI, min, max, abs, hypot, atan2, floor, exp } = Math;
  let lienzo = null, H = null, D = 0, few = false, n0 = -1, cuantas = 0, veo = 0; const pistas = new WeakMap(), rampas = new Map();
  const ramp = c => { let v = rampas.get(c); if (!v) { const [a, b] = c.split(','); v = { ...Pulido.ramp(a) }; v.w = v.hot; v.c2 = b ? Pulido.ramp(b) : v; const m = Pulido.mix(a, a, 0).match(/\d+/g); v.rgb = `${m[0]},${m[1]},${m[2]}`; if (rampas.size > 200) rampas.clear(); rampas.set(c, v); } return v; };
  // ---------------------------------------------------------------- el recorrido
  function sigue(b) { let h = pistas.get(b); if (!h) { h = { p: [], D: 0 }; const v = hypot(b.vx, b.vy) || 1, d = b.srcX === undefined ? 0 : min(60, hypot(b.x - b.srcX, b.y - b.srcY)); h.p.push(b.x, b.y, b.x - b.vx / v * d, b.y - b.vy / v * d); h.D = d; pistas.set(b, h); } else { const d = hypot(b.x - h.p[0], b.y - h.p[1]); if (d > 240) { h.p.length = 0; h.p.push(b.x, b.y); h.D = 0; } else if (d > 2.5) { h.p.unshift(b.x, b.y); h.D += d; if (h.p.length > 44) h.p.length = 44; } } H = h.p; D = h.D; }
  const pt = [0, 0, 0]; function atras(d) { for (let i = 0; i + 3 < H.length; i += 2) { const x = H[i], y = H[i + 1], u = H[i + 2] - x, v = H[i + 3] - y, l = hypot(u, v) || .001; if (d <= l || i + 5 >= H.length) { const q = min(1, d / l); pt[0] = x + u * q - H[0]; pt[1] = y + v * q - H[1]; pt[2] = atan2(-v, -u); return pt; } d -= l; } pt[0] = pt[1] = 0; pt[2] = 0; return pt; }
  // línea que sigue el recorrido: L de largo, n tramos; off(u, s) la aparta a los lados (s = distancia recorrida: la ondulación se queda quieta en el suelo)
  function camino(L, n, off, d0 = 0) { L = min(L, D); const p = []; for (let i = 0; i <= n; i++) { const u = i / n, d = d0 + u * (L - d0), q = atras(d), k = off ? off(u, D - d) : 0; p.push(q[0] - sin(q[2]) * k, q[1] + cos(q[2]) * k); } return p; }
  // cosas que se quedan por el camino, cada «paso» de distancia: fn(x, y, u 0-1, semilla, ángulo)
  function rastro(paso, L, fn) { if (few) paso *= 1.7; for (let j = floor(D / paso), k = 0; j >= 0 && k < 22; j--, k++) { const d = D - j * paso; if (d > L) break; const q = atras(d); fn(q[0], q[1], d / L, j, q[2]); } ctx.globalAlpha = 1; }
  const disco = (x, y, r, c) => { if (r <= .2) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, T); ctx.fill(); }, aro = (x, y, r, c, w, ry, a) => { if (r <= .2) return; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, r, ry === undefined ? r : ry, a || 0, 0, T); ctx.stroke(); };
  const poli = (c, o, w, ...p) => { ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); if (c) { ctx.fillStyle = c; ctx.fill(); } if (o) { ctx.strokeStyle = o; ctx.lineWidth = w || 1; ctx.stroke(); } };
  const lado = i => (sd(i * 1.7) - .5) * 2, t0 = () => game ? game.t : performance.now() / 1000;
  // ---------------------------------------------------------------- estelas
  const E = {
    linea(c, L, w) { cinta(camino(L, 4), u => w * (1 - u) + .2, c.mid); cinta(camino(L * .7, 4), u => w * .42 * (1 - u) + .1, c.w); },
    filo(c, L, w) { for (const s of [-1, 1]) cinta(camino(L * (s > 0 ? 1 : .75), 5, () => s * w * .55), u => w * .22 * (1 - u) + .15, s > 0 ? c.light : c.mid); ctx.globalAlpha = .28; cinta(camino(L * .8, 5), u => w * 1.1 * (1 - u), c.light); ctx.globalAlpha = 1; },
    fuego(c, L, w) { const t = t0(); rastro(15, L * 1.5, (x, y, u, i) => { ctx.globalAlpha = .5 * (1 - u); disco(x + lado(i) * w * .8, y + lado(i + 9) * w * .8 - 7 * u, w * (.35 + .5 * u), '#2b2430'); }); for (const [k, q, l] of [[1.35, c.deep, 1], [1, c.mid, .85], [.55, c.light, .62], [.25, c.w, .4]]) cinta(camino(L * l, 9, (u, s) => sin(s * .13 - t * 24) * w * .5 * u), u => w * k * (1 - u) ** .75 * (1 + .25 * sin(u * 11 - t * 30)) + .2, q); rastro(17, L * 1.35, (x, y, u, i) => { ctx.fillStyle = i % 2 ? c.light : c.mid; const s = 3.2 * (1 - u); ctx.fillRect(x + lado(i) * w * 1.3 * (.4 + u) - s / 2, y + lado(i + 4) * w * 1.3 * (.4 + u) - s / 2 - 5 * u, s, s); }); },
    ki(c, L, w) { const t = t0(); for (const [k, q] of [[1.3, c.deep], [.95, c.mid], [.5, c.light]]) for (const s of [-1, 0, 1]) cinta(camino(L * (s ? .68 : 1), 6, (u, d) => s * w * (.35 + .5 * u) + sin(u * 8 - t * 34 + s * 2) * w * .28 * u), u => w * k * (s ? .6 : 1) * (1 - u) ** .85 + .2, q); },
    rayo(c, L, w) { const v = floor(t0() * 24), q = atras(min(L, D)), x = q[0], y = q[1]; chispazo(0, 0, x, y, v, w * .95, c.mid, w * .2); chispazo(0, 0, x * .8, y * .8, v + 7, w * 1.5, c.light, w * .1); const m = atras(min(L * .45, D)); if (D > 20) for (const s of [-1, 1]) chispazo(m[0], m[1], m[0] + lado(v + s * 5) * w * 3, m[1] + lado(v + s * 9 + 2) * w * 3, v + s, 3, c.light, w * .09); },
    hielo(c, L, w) { ctx.globalAlpha = .3; cinta(camino(L, 6), u => w * 1.5 * (1 - u * .6), '#dff6ff'); ctx.globalAlpha = 1; for (const s of [-1, 1]) cinta(camino(L * (s > 0 ? .9 : .6), 4, u => s * w * .5 * (1 - u)), u => w * .3 * (1 - u) + .1, s > 0 ? '#ffffff' : c.light); rastro(16, L * 1.6, (x, y, u, i, a) => { const s = (2.4 + 2.6 * sd(i)) * (1 - u * .7); ctx.globalAlpha = 1 - u * u; lugar(x + lado(i) * w, y + lado(i + 3) * w, a + i, 1, () => poli(i % 2 ? '#ffffff' : c.light, c.deep, .9, s * 1.7, 0, 0, -s * .8, -s * 1.7, 0, 0, s * .8)); }); },
    agua(c, L, w) { const f = k => (u, s) => sin(s * .09) * w * .55 * u * k; cinta(camino(L, 9, f(1)), u => w * 1.25 * (1 - u) ** .8 + .3, c.deep); cinta(camino(L * .95, 9, f(1)), u => w * .9 * (1 - u) ** .8 + .2, c.mid); cinta(camino(L * .8, 9, (u, s) => f(1)(u, s) - w * .3), u => w * .28 * (1 - u) + .1, '#ffffff'); rastro(18, L * 1.4, (x, y, u, i) => { ctx.globalAlpha = 1 - u; const r = (1.8 + 2 * sd(i)) * (1 - .4 * u); disco(x + lado(i) * w * 1.3, y + lado(i + 5) * w * 1.3, r + .8, c.deep); disco(x + lado(i) * w * 1.3, y + lado(i + 5) * w * 1.3, r, c.light); }); },
    viento(c, L, w) { for (let j = 0; j < 3; j++) cinta(camino(L * (1 - j * .16), 14, (u, s) => sin(s * .075 + j * T / 3) * w * (.45 + .8 * u)), u => w * .32 * sin(PI * min(1, u + .12)) + .15, j ? c.light : '#ffffff'); },
    humo(c, L, w) { rastro(9, L, (x, y, u, i) => { const r = w * (.45 + .95 * u) * (.8 + .4 * sd(i)), X = x + lado(i) * w * .35, Y = y + lado(i + 2) * w * .35 - 5 * u; ctx.globalAlpha = .85 * (1 - u) ** 1.2; disco(X, Y, r, c.deep); disco(X - r * .18, Y - r * .2, r * .74, c.mid); disco(X - r * .3, Y - r * .34, r * .36, c.light); }); },
    chispas(c, L, w) { rastro(13, L, (x, y, u, i) => { const r = w * (.5 + .6 * sd(i)) * (1 - u) * (.6 + .4 * sin(t0() * 22 + i * 2)); lugar(x + lado(i) * w * .9, y + lado(i + 6) * w * .9, i, 1, () => estrella(r * 1.5, r * .32, 4, i % 3 ? c.light : c.c2.mid, c.deep, .8)); }); cinta(camino(L * .55, 4), u => w * .45 * (1 - u) + .1, c.mid); },
    helice(c, L, w) { for (const j of [0, 1]) cinta(camino(L, 16, (u, s) => sin(s * .1 + j * PI) * w * (.75 - .3 * u)), u => w * .42 * (1 - u) + .3, j ? c.c2.mid : c.mid, c.deep, .8); ctx.globalAlpha = .8; cinta(camino(L * .7, 4), u => w * .28 * (1 - u) + .1, c.w); ctx.globalAlpha = 1; },
    hojas(c, L, w) { rastro(14, L, (x, y, u, i, a) => { const s = w * (.55 + .4 * sd(i)) * (1 - u * .5); ctx.globalAlpha = 1 - u * u; lugar(x + lado(i) * w * (.5 + u), y + lado(i + 3) * w * (.5 + u) + 6 * u, a + i * 2 + t0() * 3 * lado(i), 1, () => { ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * .75, s, 0); ctx.quadraticCurveTo(0, s * .75, -s, 0); ctx.fillStyle = i % 2 ? c.mid : c.c2.light; ctx.fill(); ctx.strokeStyle = c.deep; ctx.lineWidth = .9; ctx.stroke(); }); }); cinta(camino(L * .5, 4), u => w * .35 * (1 - u) + .1, c.light); },
    plumas(c, L, w) { rastro(18, L, (x, y, u, i, a) => { const s = w * (.9 + .4 * sd(i)) * (1 - u * .35); ctx.globalAlpha = 1 - u * u; lugar(x + lado(i) * w * (.4 + u), y + lado(i + 3) * w * (.4 + u) + 7 * u, a + lado(i + 1) * 1.1 + sin(t0() * 5 + i) * .3, 1, () => { ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * .2, -s * .6, s, -s * .1); ctx.lineTo(s * .55, s * .12); ctx.quadraticCurveTo(-s * .1, s * .45, -s, 0); ctx.fillStyle = c.mid; ctx.fill(); ctx.strokeStyle = c.c2 === c ? c.deep : c.c2.mid; ctx.lineWidth = c.c2 === c ? .8 : 1.2; ctx.stroke(); trazo([-s * 1.3, 0, s * .7, -s * .03], .9, c.light); }); }); },
    cinta(c, L, w) { const t = t0(), f = (u, s) => sin(s * .06 - t * 5) * w * .8 * u; cinta(camino(L, 11, f), u => w * (.85 - .45 * u), c.mid, c.deep, 1); cinta(camino(L * .96, 11, (u, s) => f(u, s) - w * .22), u => w * .22 * (1 - u) + .1, c.c2.light); },
    banda(c, L, w) { ctx.globalAlpha = .45; cinta(camino(L, 8), u => w * 1.5, c.mid); ctx.globalAlpha = 1; for (const s of [-1, 1]) cinta(camino(L, 8, () => s * w * .75), () => 1.5, c.light); },
    pixel(c, L, w) { rastro(9, L, (x, y, u, i) => { const s = max(1.5, floor(w * (.9 - .7 * u))), q = v => Math.round(v / 2) * 2; ctx.globalAlpha = 1 - u * .6; ctx.fillStyle = i % 3 ? c.mid : c.light; ctx.fillRect(q(x + lado(i) * w * .5) - s / 2, q(y + lado(i + 2) * w * .5) - s / 2, s, s); }); },
    notas(c, L, w) { for (const j of [-1, 0, 1]) cinta(camino(L, 10, (u, s) => j * w * .5 + sin(s * .05) * w * .5 * u), () => .9, c.mid); rastro(26, L * 1.1, (x, y, u, i) => { ctx.globalAlpha = 1 - u; const s = w * .42; lugar(x, y + lado(i) * w * .7 - 6 * u, lado(i) * .4, 1, () => { ctx.fillStyle = i % 2 ? c.light : c.c2.mid; ctx.beginPath(); ctx.ellipse(-s * .4, s * .7, s * .75, s * .55, -.4, 0, T); ctx.fill(); ctx.fillRect(s * .15, -s * 1.8, 1.5, s * 2.5); if (i % 2) ctx.fillRect(s * .15, -s * 1.8, s * 1.1, 2); }); }); },
    ondas(c, L, w) { const t = t0(); for (const [j, q] of [[0, c.mid], [1, c.c2.mid], [2, c.light]]) cinta(camino(L * (1 - j * .1), 18, (u, s) => sin(s * (.11 + .035 * j) + j * 2 - t * 12) * w * (.95 - .75 * u)), u => 2.3 * (1 - u) + .4, q); },
    anillos(c, L, w) { rastro(17, L, (x, y, u, i, a) => { ctx.globalAlpha = (1 - u) ** 1.3; aro(x, y, w * (.28 + .22 * u), c.deep, 3.6 * (1 - u) + .8, w * (.65 + .75 * u), a); aro(x, y, w * (.28 + .22 * u), i % 2 ? c.light : c.mid, 2.2 * (1 - u) + .4, w * (.65 + .75 * u), a); }); cinta(camino(L * .45, 4), u => w * .4 * (1 - u) + .1, c.light); },
    gotas(c, L, w) { rastro(12, L, (x, y, u, i, a) => { const r = w * (.28 + .26 * sd(i)) * (1 - u * .55); ctx.globalAlpha = 1 - u * u; lugar(x + lado(i) * w * .7, y + lado(i + 7) * w * .7 + 8 * u * u, a, 1, () => { for (const [k, q] of [[1.35, c.deep], [1, c.mid]]) { ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(-r * 2.6 * k, 0); ctx.quadraticCurveTo(-r * .4, -r * k, 0, -r * k); ctx.arc(0, 0, r * k, -PI / 2, PI / 2); ctx.quadraticCurveTo(-r * .4, r * k, -r * 2.6 * k, 0); ctx.fill(); } disco(r * .1, -r * .3, r * .3, c.w); }); }); },
    pintura(c, L, w) { cinta(camino(L, 8, (u, s) => sin(s * .12) * w * .22), u => w * (1.05 - .8 * u) * (1 + .22 * sin(u * 17)) + .3, c.deep); cinta(camino(L * .94, 8, (u, s) => sin(s * .12) * w * .22), u => w * (.82 - .7 * u) * (1 + .22 * sin(u * 17)) + .2, c.mid); cinta(camino(L * .5, 5, () => -w * .26), u => w * .2 * (1 - u), c.w); rastro(19, L * 1.35, (x, y, u, i) => { const r = w * (.2 + .3 * sd(i)) * (1 - .5 * u); ctx.globalAlpha = 1 - u ** 3; disco(x + lado(i) * w, y + lado(i + 5) * w, r + 1, c.deep); disco(x + lado(i) * w, y + lado(i + 5) * w, r, c.mid); }); },
    tierra(c, L, w) { rastro(11, L, (x, y, u, i) => { ctx.globalAlpha = .22 * (1 - u); disco(x + lado(i) * w * .5, y + lado(i + 8) * w * .5, w * (.6 + .8 * u) * (.6 + .6 * sd(i)), c.light); }); rastro(13, L * 1.1, (x, y, u, i) => { const s = w * (.22 + .28 * sd(i)) * (1 - u * .4); ctx.globalAlpha = 1 - u ** 3; lugar(x + lado(i) * w * (.6 + u * .6), y + lado(i + 3) * w * (.6 + u * .6) - 9 * sin(PI * u), i + t0() * 8 * lado(i), 1, () => poli(i % 2 ? c.mid : c.deep, '#17131a', 1, s, -s * .3, s * .3, s, -s, s * .5, -s * .6, -s)); }); },
    tinta(c, L, w) { cinta(camino(L, 9, (u, s) => sin(s * .07) * w * .3 * u), u => w * (1 - u) ** .6 * (1 + .18 * sin(u * 23)) + .2, '#0c0a14'); for (const s of [-1, 1]) cinta(camino(L * .85, 7, (u, d) => s * w * .55 + sin(d * .1) * 1.5), u => 1.6 * (1 - u) + .1, '#0c0a14'); cinta(camino(L * .5, 5), u => w * .4 * (1 - u) + .1, c.mid); rastro(22, L * 1.2, (x, y, u, i) => { ctx.globalAlpha = 1 - u; disco(x + lado(i) * w * 1.1, y + lado(i + 5) * w * 1.1, w * (.14 + .2 * sd(i)), i % 3 ? '#0c0a14' : c.mid); }); },
    sombra(c, L, w) { const t = t0(); for (const j of [-1, 0, 1]) cinta(camino(L * (j ? .8 : 1), 9, (u, s) => j * w * .5 + sin(s * .08 + j * 2 - t * 8) * w * .5 * u), u => w * (j ? .55 : 1) * (1 - u) ** .7 + .2, j ? c.deep : '#0b0912'); cinta(camino(L * .6, 5), u => w * .35 * (1 - u) + .1, c.mid); },
    arcoiris(c, L, w) { const q = ['#ff4366', '#ff9a2d', '#ffee42', '#3dee8f', '#2bb8ff', '#a45bff'], h = w * .34; for (let i = 0; i < 6; i++) cinta(camino(L, 8, (u, s) => (i - 2.5) * h + (floor(s / 14) % 2 ? 1.6 : -1.6)), () => h + .4, q[i]); },
    burbujas(c, L, w) { rastro(13, L, (x, y, u, i) => { const r = w * (.22 + .4 * sd(i)) * (1 - .3 * u), X = x + lado(i) * w * (.5 + u), Y = y + lado(i + 4) * w * (.5 + u) - 12 * u; ctx.globalAlpha = .28 * (1 - u); disco(X, Y, r, c.mid); ctx.globalAlpha = 1 - u * u; aro(X, Y, r, c.light, 1.2); disco(X - r * .35, Y - r * .35, r * .25, '#ffffff'); }); },
    eco(c, L, w, dibuja) { if (few) { cinta(camino(L, 4), u => w * .7 * (1 - u) + .2, c.mid); return; } const m = ctx.getTransform(), k = min(3, hypot(m.a, m.b)) || 1, n = Math.ceil(76 * k), l = (lienzo = lienzo || document.createElement('canvas')); if (l.width !== n) l.width = l.height = n; const g = l.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, n, n); g.setTransform(k, 0, 0, k, 38 * k, 38 * k); g.lineCap = g.lineJoin = 'round'; withCtx(g, dibuja); for (let i = 4; i > 0; i--) { const d = L * i / 4; if (d > D) continue; const q = atras(d); ctx.globalAlpha = .55 * (1 - i / 5); ctx.drawImage(l, q[0] - 38, q[1] - 38, 76, 76); } ctx.globalAlpha = 1; for (const s of [-1, 1]) cinta(camino(L * .9, 4, () => s * w * .6), u => 1.3 * (1 - u) + .1, c.light); },
    hilo(c, L, w, dibuja, b) { const Q = b.o, m = ctx.globalAlpha; let x, y; if (Q && Q.x !== undefined && !b.ret) { x = Q.x + cos(Q.angle) * 16 - b.x; y = Q.y + sin(Q.angle) * 16 - b.y; if (hypot(x, y) > 420) x = undefined; } if (x === undefined) { const q = atras(min(L, D)); x = q[0]; y = q[1]; } const k = 2.4 * sin(t0() * 17); cinta(Nuevas.curva(0, 0, x / 2 - y * .02 * k, y / 2 + x * .02 * k, x, y, 8), () => 1.7, c.mid); cinta(Nuevas.curva(0, 0, x / 2 + y * .03 * k, y / 2 - x * .03 * k, x, y, 8), () => .9, c.light); ctx.globalAlpha = m; },
    cadena(c, L, w, dibuja, b) {   // eslabones de verdad hasta la mano: uno de cara, uno de canto
      const Q = b.o; let x, y; if (Q && Q.x !== undefined) { const h = Posturas.manoMundo ? Posturas.manoMundo(Q) : null; x = (h ? h[0] : Q.x + cos(Q.angle) * 14) - b.x; y = (h ? h[1] : Q.y + sin(Q.angle) * 14) - b.y; } if (x === undefined || hypot(x, y) > 700) { const q = atras(min(L, D)); x = q[0]; y = q[1]; }
      const d = hypot(x, y) || 1, ux = x / d, uy = y / d, a = atan2(y, x), n = floor((d - 10) / 7.5), fl = min(9, d * .05); for (let i = 0; i <= n; i++) { const e = 12 + i * 7.5, k = sin(e * .045 + t0() * 22) * fl * sin(PI * e / d); lugar(ux * e - uy * k, uy * e + ux * k, a, 1, () => { if (i % 2) { trazo([-3.6, 0, 3.6, 0], 4.4, c.deep); trazo([-3.2, 0, 3.2, 0], 2.4, c.light); } else { aro(0, 0, 4.8, c.deep, 4.2, 3.1); aro(0, 0, 4.8, c.mid, 2.1, 3.1); } }); }
    },
    dato(c, L, w, dibuja, b) { ctx.font = `800 ${floor(w * 1.5)}px ui-monospace, Menlo, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const txt = b.style === 'nvbullet' ? 'アネ01ウ7キ' : 'hola¿qué?lasí'; rastro(12, L, (x, y, u, i) => { ctx.globalAlpha = 1 - u; ctx.fillStyle = i % 3 ? c.light : '#ffffff'; ctx.fillText(txt[i % txt.length], x, y + lado(i) * w * .35); }); },
    guiones(c, L, w) { rastro(15, L, (x, y, u, i, a) => { ctx.globalAlpha = 1 - u; lugar(x, y, a, 1, () => { ctx.fillStyle = c.mid; ctx.fillRect(-9, -1.4, 8, 2.8); }); }); },
    hex(c, L, w) { rastro(17, L, (x, y, u, i) => { ctx.globalAlpha = 1 - u; const p = [], r = w * (.8 - .35 * u); for (let j = 0; j < 6; j++) p.push(x + cos(j * PI / 3) * r, y + sin(j * PI / 3) * r); poli(null, c.light, 1.4, ...p); }); for (const s of [-1, 1]) cinta(camino(L, 3, () => s * w * .55), u => 1.6 * (1 - u) + .2, c.mid); },
    ascuas(c, L, w) { rastro(4.5, L, (x, y, u, i, a) => { const q = a + PI + lado(i) * 1.5, l = (6 + 9 * sd(i)) * (1 - u), d = w * (.3 + 1.4 * u) * sd(i + 3); ctx.globalAlpha = 1 - u; const X = x + cos(q) * d, Y = y + sin(q) * d; trazo([X, Y, X + cos(q) * l, Y + sin(q) * l], 1.9, i % 3 ? c.mid : c.w); }); },
    confeti(c, L, w) { const q = ['#ff4d7d', '#ffd23e', '#3ec7ff', '#6ee06a', '#ffffff']; rastro(9, L, (x, y, u, i) => { ctx.globalAlpha = 1 - u * u; lugar(x + lado(i) * w * (.5 + u), y + lado(i + 3) * w * (.5 + u) + 5 * u, i + t0() * 6 * lado(i), 1, () => { ctx.fillStyle = q[i % 5]; ctx.fillRect(-3, -1.3, 6, 2.6); }); }); },
    billetes(c, L, w) { rastro(17, L, (x, y, u, i) => { ctx.globalAlpha = 1 - u * u; lugar(x + lado(i) * w * (.5 + u), y + lado(i + 3) * w * (.5 + u), i + t0() * 7 * lado(i), 1, () => { ctx.scale(1, .35 + .65 * abs(sin(t0() * 9 + i))); poli('#5fc77a', '#15512b', 1, -6, -3.4, 6, -3.4, 6, 3.4, -6, 3.4); disco(0, 0, 1.9, '#d8ffd9'); }); }); },
    triangulos(c, L, w) { rastro(15, L, (x, y, u, i, a) => { ctx.globalAlpha = 1 - u; const r = w * (.75 - .4 * u); lugar(x, y, a + i * .5 + t0() * 4, 1, () => poli(null, i % 2 ? c.light : c.mid, 1.7, r, 0, -r * .5, r * .87, -r * .5, -r * .87)); }); },
    fogonazos(c, L, w) { rastro(10, L, (x, y, u, i) => { const r = w * (.95 - .25 * u) * (.75 + .5 * sd(i)), X = x + lado(i) * w * .5, Y = y + lado(i + 5) * w * .5; ctx.globalAlpha = 1 - u ** 2; disco(X, Y, r * 1.12, u > .45 ? '#241d22' : c.deep); disco(X - r * .1, Y - r * .1, r * .85, u > .6 ? '#4a4046' : c.mid); if (u < .5) disco(X - r * .15, Y - r * .15, r * .5 * (1 - u), c.w); }); },
    circulos(c, L, w) { cinta(camino(L, 4), u => w * .7 * (1 - u) + .2, c.light); cinta(camino(L * .8, 4), u => w * .3 * (1 - u) + .1, '#ffffff'); rastro(30, L, (x, y, u, i, a) => { ctx.globalAlpha = 1 - u; aro(x, y, w * .3, c.mid, 1.4, w * (1 + .2 * u), a); aro(x, y, w * .2, c.light, .8, w * .7, a); }); },
    '-'() { },
  };
  // ---------------------------------------------------------------- cabezas nuevas (para las que eran solo un punto de luz)
  const bola = (r, c, t) => { disco(0, 0, r * 1.16, c.deep); disco(0, 0, r, c.mid); disco(-r * .1, -r * .12, r * .72, c.light); disco(-r * .16, -r * .2, r * .42, '#ffffff'); };
  const C = {
    ki(r, t, c) { luz(0, 0, r * 3, c.rgb, .55); const p = []; for (let i = 0; i < 16; i++) { const a = i * T / 16, q = r * (1.3 + (i % 2 ? .28 : 0) * (1 + sin(t * 30 + i * 2))); p.push(cos(a) * q, sin(a) * q); } poli(c.deep, 0, 0, ...p); bola(r, c, t); cinta(Nuevas.curva(-r * .7, r * .3, 0, r * (.9 + .2 * sin(t * 20)), r * .7, r * .2, 6), u => r * .16 * sin(PI * u), c.w); },
    kilargo(r, t, c) { luz(0, 0, r * 3, c.rgb, .5); for (const [k, q] of [[1.3, c.deep], [1, c.mid], [.66, c.light], [.34, '#ffffff']]) { ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(-r * .3 * (1.3 - k), 0, r * 1.7 * k, r * .85 * k * (1 + .06 * sin(t * 40)), 0, 0, T); ctx.fill(); } },
    fuego(r, t, c) { luz(0, 0, r * 3, c.rgb, .5); ctx.rotate(t * 14); for (let j = 0; j < 3; j++) { ctx.rotate(T / 3); cinta(Nuevas.curva(r * .3, 0, r * 1.5, r * .5, r * .5, r * 1.7, 6), u => r * .75 * (1 - u) + .3, c.deep); cinta(Nuevas.curva(r * .2, 0, r * 1.2, r * .4, r * .4, r * 1.4, 6), u => r * .5 * (1 - u) + .2, c.mid); } disco(0, 0, r * 1.05, c.mid); disco(0, 0, r * .74, c.light); disco(0, 0, r * .38, '#ffffff'); },
    telarana(r, t) { ctx.rotate(t * 7); const n = 8, R = r * 2.1; for (let i = 0; i < n; i++) { const a = i * T / n; trazo([0, 0, cos(a) * R, sin(a) * R], 2.6, '#8fa3b8'); } for (let i = 0; i < n; i++) { const a = i * T / n; trazo([0, 0, cos(a) * R, sin(a) * R], 1.3, '#ffffff'); } for (const k of [.45, .78]) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = i * T / n, b = a - T / n / 2; i ? ctx.quadraticCurveTo(cos(b) * R * k * .75, sin(b) * R * k * .75, cos(a) * R * k, sin(a) * R * k) : ctx.moveTo(cos(a) * R * k, sin(a) * R * k); } ctx.stroke(); } disco(0, 0, r * .55, '#ffffff'); },
    sonido(r, t, c) { for (let i = 0; i < 3; i++) { const R = r * (1.1 + i * .62), v = .95 - i * .12, k = 1 + .08 * sin(t * 40 + i); for (const [w, q] of [[r * .72, c.deep], [r * .42, i % 2 ? c.light : c.mid], [r * .13, '#ffffff']]) { ctx.strokeStyle = q; ctx.lineWidth = w * (1 - i * .16); ctx.beginPath(); ctx.arc(-r * 1.3, 0, R * k, -v, v); ctx.stroke(); } } },
    estrella(r, t, c) { ctx.rotate(t * 9); estrella(r * 2.15, r * 1.1, 5, c.deep, c.deep, 3.2); estrella(r * 1.95, r * 1, 5, c.mid, c.mid, 1.6); estrella(r * 1.2, r * .62, 5, c.light); disco(-r * .3, -r * .4, r * .3, '#ffffff'); },
    lanza(r, t, c) { luz(0, 0, r * 3.4, c.rgb, .5); const L = r * 3.4, w = r * .95, j = i => (sd(i + floor(t * 20)) - .5) * r * .5; poli('#c1121f', '#3b0a10', 1.6, L, 0, r, -w * 1.1 + j(1), -r * .4, -w * .6, -L, -w * .3 + j(2), -L * .7, 0, -L, w * .4 + j(3), -r * .4, w * .6, r, w * 1.1 + j(4)); poli(c.mid, 0, 0, L * .9, 0, r * .8, -w * .7, -L * .7, 0, r * .8, w * .7); poli('#ffffff', 0, 0, L * .75, 0, r * .7, -w * .28, -L * .35, 0, r * .7, w * .28); },
    arcano(r, t, c) { luz(0, 0, r * 3.2, c.rgb, .6); lugar(0, 0, t * 3, 1, () => { const R = r * 1.75; aro(0, 0, R, c.mid, 1.4); for (let j = 0; j < 2; j++) { const p = []; for (let i = 0; i < 3; i++) { const a = i * T / 3 + j * PI; p.push(cos(a) * R, sin(a) * R); } poli(null, c.light, 1.2, ...p); } }); bola(r * .95, c, t); },
    repulsor(r, t, c) { luz(0, 0, r * 3.2, c.rgb, .7); for (const [k, q] of [[1.5, c.deep], [1.2, c.mid]]) { ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(0, 0, r * .8 * k, r * 1.15 * k, 0, 0, T); ctx.fill(); } ctx.fillStyle = c.light; ctx.beginPath(); ctx.ellipse(r * .1, 0, r * .6, r * .92, 0, 0, T); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(r * .2, 0, r * .34, r * .55, 0, 0, T); ctx.fill(); aro(r * .7, 0, r * .4, c.light, 1.5, r * (1.7 + .2 * sin(t * 40))); },
    carga(r, t, c) { luz(0, 0, r * 3, c.rgb, .6); bola(r, c, t); for (const s of [-1, 1]) { ctx.strokeStyle = s > 0 ? c.c2.mid : c.light; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * .55, s * .7 + t * 11, 0, T * .7); ctx.stroke(); } },
    puaire(r, t, c) { for (let i = 0; i < 3; i++) { const R = r * (1.25 - i * .2), x = -i * r * .62; ctx.globalAlpha *= 1 - i * .16; ctx.strokeStyle = c.deep; ctx.lineWidth = r * .52; ctx.beginPath(); ctx.arc(x - r * .4, 0, R, -1.15, 1.15); ctx.stroke(); ctx.strokeStyle = i ? c.light : '#ffffff'; ctx.lineWidth = r * .3; ctx.beginPath(); ctx.arc(x - r * .4, 0, R, -1.1, 1.1); ctx.stroke(); } const v = floor(t * 20); chispazo(-r, -r * .9, r * .8, r * .3, v, r * .6, '#6dff9a', 1.4); },
    remolino(r, t, c) { for (let i = 0; i < 3; i++) lugar(0, 0, t * 16 + i * T / 3, 1, () => { const p = []; for (let j = 0; j <= 8; j++) { const u = j / 8, a = u * 2.6, R = r * (.2 + 1.35 * u); p.push(cos(a) * R, sin(a) * R); } cinta(p, u => r * .62 * sin(PI * min(1, u * .8 + .15)), c.deep); cinta(p, u => r * .36 * sin(PI * min(1, u * .8 + .15)), i ? c.light : '#ffffff'); }); },
    pluma(r, t, c) { luz(0, 0, r * 3, c.rgb, .5); poli(c.mid, c.deep, 1.4, r * 2.9, 0, r * .6, -r * .95, -r * 1.8, -r * .5, -r * 1.2, 0, -r * 1.8, r * .5, r * .6, r * .95); poli('#ffffff', 0, 0, r * 2.4, 0, r * .6, -r * .35, -r, 0, r * .6, r * .35); },
    capsula(r, t, c) { luz(0, 0, r * 3, c.rgb, .5); for (const [k, q] of [[1.35, c.deep], [1, c.mid], [.55, c.w]]) { ctx.strokeStyle = q; ctx.lineWidth = r * 1.25 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 1.1, 0); ctx.lineTo(r * .9, 0); ctx.stroke(); } },
    rastrillo(r, t, c) { poli('#2a1206', 0, 0, r * 2.9, 0, r * .5, -r * 1.15, -r * 1.1, -r * .35, -r * 1.1, r * .35, r * .5, r * 1.15); poli('#e3e8f0', 0, 0, r * 2.5, 0, r * .5, -r * .8, -r * .75, -r * .16, -r * .75, 0); poli('#8f98a8', 0, 0, r * 2.5, 0, r * .5, r * .8, -r * .75, r * .16, -r * .75, 0); trazo([-r * .6, 0, r * 2.1, 0], 1.2, '#ffffff'); aro(-r * 1.35, 0, r * .42, '#2a1206', 4); aro(-r * 1.35, 0, r * .42, '#ffb02e', 1.9); },
    bfg(r, t, c, b) { const v = floor(t * 22); luz(0, 0, r * 3.4, c.rgb, .75); const X = b.x, Y = b.y, a = atan2(b.vy, b.vx); let n = 0; for (const e of enemies) { if (e.dead || n > 4) continue; const dx = e.x - X, dy = e.y - Y, d = hypot(dx, dy); if (d > 230 || d < r) continue; n++; const w = atan2(dy, dx) - a; chispazo(cos(w) * r * .8, sin(w) * r * .8, cos(w) * d, sin(w) * d, v + n * 7, 13, '#8dff5a', 2.2); } const p = []; for (let i = 0; i < 22; i++) { const w = i * T / 22, q = r * (1.02 + .1 * sin(w * 5 + t * 26) + .06 * sin(w * 9 - t * 31)); p.push(cos(w) * q, sin(w) * q); } poli(c.deep, '#08240a', 2.5, ...p); disco(0, 0, r * .86, c.mid); for (let j = 0; j < 4; j++) lugar(0, 0, t * 9 + j * T / 4, 1, () => cinta(Nuevas.curva(r * .12, 0, r * .55, r * .5, r * .84, 0, 8), u => r * .24 * sin(PI * u), c.light)); disco(0, 0, r * .4, c.w); disco(-r * .08, -r * .1, r * .22, '#ffffff'); for (let i = 0; i < 3; i++) { const w = sd(v + i) * T; chispazo(cos(w) * r * .5, sin(w) * r * .5, cos(w + .7) * r * 1.5, sin(w + .7) * r * 1.5, v + i * 3, r * .25, '#d9ffb0', 1.5); } },
    guadana(r, t, c) { const L = (R, h, g, q) => { ctx.fillStyle = q; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const w = -h + 2 * h * i / 14; ctx.lineTo(cos(w) * R, sin(w) * R); } for (let i = 14; i >= 0; i--) { const u = i / 14, w = -h + 2 * h * u, k = R - g * sin(PI * u) ** .7; ctx.lineTo(cos(w) * k, sin(w) * k); } ctx.fill(); }; ctx.translate(-r * .7, 0); luz(r * .7, 0, r * 1.8, c.rgb, .5); L(r * 1.36, 1.2, r * .62, c.mid); L(r * 1.3, 1.14, r * .5, '#0b0912'); L(r * 1.36, 1.05, r * .1, c.light); },
    moco(r, t, c) { const p = []; for (let i = 0; i < 14; i++) { const a = i * T / 14, q = r * (1.15 + .16 * sin(a * 3 + t * 18) + .1 * sin(a * 5 - t * 23)); p.push(cos(a) * q * 1.2, sin(a) * q); } poli(c.mid, c.deep, 2.2, ...p); disco(r * .25, -r * .35, r * .36, c.w); disco(-r * .4, r * .3, r * .2, c.light); },
  };
  // ---------------------------------------------------------------- balas de arma de fuego
  const lin = (c, w, x0, x1, y = 0) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }, bala = (c, L, w, o, k = '#ffffff') => { lin(o, w * 1.9, -L, 0); cintaR(L * 2.1, w * 1.1, c); lin(c, w, -L * .8, 0); lin(k, w * .45, -L * .5, 1); };
  function cintaR(L, w, c) { poli(c, 0, 0, 0, -w / 2, -L, 0, 0, w / 2); }
  const GUN = {
    recluta(L, t, i) { cintaR(L * 2.6, 5, 'rgba(255,190,50,.55)'); bala('#ffc42e', 15, 3.4, '#6b3d06'); },   // SCAR legendario
    escopetera(L, t, i) { cintaR(L * 1.3, 6, 'rgba(255,90,20,.6)'); disco(0, 0, 4.2, '#5e1408'); disco(0, 0, 3.1, '#ff7a1f'); disco(-.6, -.6, 1.5, '#fff0b0'); },   // perdigones al rojo
    verdugo(L, t, i) { cintaR(L * 1.5, 8, 'rgba(255,50,20,.65)'); cintaR(L, 4, '#ffb02e'); poli('#ffdf7a', '#5e1408', 1.4, 5, 0, 0, -3, -6, -2, -6, 2, 0, 3); },
    ingeniero(L, t) { cintaR(L * 1.2, 4.5, 'rgba(255,214,90,.6)'); disco(0, 0, 3.4, '#4a3208'); disco(0, 0, 2.4, '#ffe48a'); },
    peacemaker(L, t) { cintaR(L * 2.6, 4, 'rgba(120,190,255,.55)'); lin('#0f2f63', 6, -11, 1); lin('#e9f2ff', 3.6, -11, 1); lin('#ffc42e', 3.6, -4, 2); },   // plateada con punta dorada
    mercenario(L, t) { lin('#1a0a0c', 6.4, -13, 1); lin('#e5252f', 3.8, -13, 1); lin('#ffffff', 1.4, -8, 1); for (const s of [-1, 1]) lin('rgba(229,37,47,.7)', 1.3, -L * 1.6, -14, s * 3.4); },
    velocista(L, t) { cintaR(L * 1.6, 5, 'rgba(60,190,255,.5)'); lin('#0b3a63', 7, -13, 0); lin('#38c8ff', 4.6, -13, 0); lin('#e8fbff', 2, -11, 0); aro(-15, 0, 1.6, '#8fe6ff', 1.2, 5 + 1.5 * sin(t * 50)); },   // pistolas de pulsos
    cibernetico(L, t) { const v = floor(t * 30) % 3 - 1; lin('rgba(255,40,140,.85)', 2.6, -L * 1.2, 0, -1.8 + v * .6); lin('rgba(30,230,255,.85)', 2.6, -L * 1.4, -2, 1.8 - v * .6); lin('#fff45c', 3.2, -12, 1); lin('#ffffff', 1.2, -7, 1); },
    medusa(L, t) { const p = []; for (let i = 0; i <= 10; i++) p.push(-i * 3.4, sin(i * .9 - t * 26) * 3.4 * min(1, i / 3)); cinta(p, u => 5 * (1 - u) + .4, '#0c3b26'); cinta(p, u => 3.2 * (1 - u) + .2, '#3fe08c'); poli('#d8ff6a', '#0c3b26', 1.3, 7, 0, 1, -4, -4, -2.4, -4, 2.4, 1, 4); disco(2.4, -1.6, .9, '#111'); disco(2.4, 1.6, .9, '#111'); },   // víboras
    jokerdc(L, t) { rastroGas(L, t, ['#3c1a5e', '#7bd23f']); bala('#ffd75e', 12, 3.6, '#2a1040'); },
    widow(L, t, i, b) { const d = b && b.srcX !== undefined ? min(620, hypot(b.x - b.srcX, b.y - b.srcY)) : L * 3; cintaR(d, 4.4, 'rgba(170,60,255,.5)'); lin('rgba(255,120,190,.75)', 1, -d, 0); poli('#ff9ad0', '#3a0d52', 1.5, 13, 0, 0, -3, -12, 0, 0, 3); },   // la línea del disparo se queda en el aire
    jinx(L, t) { const v = floor(t * 24); chispazo(-L * 1.4, 0, -4, 0, v, 6, '#35d6ff', 1.8); lin('#4a0d38', 6.4, -11, 1); lin('#ff4fb0', 4, -11, 1); lin('#ffffff', 1.3, -6, 1); },
    jefemaestro(L, t) { cintaR(L * 2.2, 4, 'rgba(150,230,90,.5)'); bala('#d9ff8a', 13, 3.2, '#243a10'); },
    lara(L, t) { cintaR(L * 1.7, 4.4, 'rgba(255,170,60,.55)'); bala('#ffcf6b', 8, 4, '#5a2f0a'); },
    wick(L, t) { lin('rgba(230,235,245,.45)', 1.4, -L * 3, -9); poli('#e0b050', '#2a1c08', 1.2, 6, 0, 2, -2.4, -7, -2.4, -7, 2.4, 2, 2.4); lin('#fff4d0', 1, -5, 3, -1); },   // la bala de latón, limpia
    terminator(L, t) { cintaR(L * 2, 8, 'rgba(255,30,60,.5)'); lin('#4d0616', 8, -16, 0); lin('#ff2f4f', 5, -16, 0); lin('#ffd6e0', 2, -14, 0); },
    rocket(L, t) { cintaR(L * 1.8, 7, 'rgba(255,120,30,.55)'); lin('#5a1d06', 8, -9, 0); lin('#ff8a2b', 5.4, -9, 0); lin('#fff0c0', 2.4, -7, 0); aro(-7, 0, 1.8, '#ffc27a', 1.4, 6.5); },
    leon(L, t) { lin('rgba(210,205,200,.4)', 2.4, -L * 2.4, -8); bala('#ffe27a', 10, 3, '#4a3a10'); },
    dante(L, t, i) { const r = i % 2, c = r ? '#ff2f3f' : '#ffffff'; cintaR(L * 2.3, 5, r ? 'rgba(255,40,60,.55)' : 'rgba(255,255,255,.45)'); lin('#1b0b10', 6, -13, 1); lin(c, 3.6, -13, 1); },   // Ebony e Ivory
    neo(L, t) { lin('#04260f', 5.4, -10, 1); lin('#37ff7a', 3.2, -10, 1); for (let k = 1; k < 4; k++) { ctx.globalAlpha = 1 - k / 4; aro(-6 - k * 9, 0, 1.8, '#9dffc0', 1.2, 2 + k * 2.4); } ctx.globalAlpha = 1; },   // las ondas del tiempo bala
    visor(L, t) { L = 34; lin('#5c0010', 13, -L * 1.6, 0); lin('#ff1e35', 9, -L * 1.6, 0); lin('#ff8a92', 4.6, -L * 1.5, 0); lin('#ffffff', 2, -L * 1.4, 0); disco(1, 0, 6, '#ff1e35'); disco(1, 0, 3.4, '#ffffff'); },
  };
  GUN.cazador = GUN.visor;
  const rastroGas = (L, t, q) => { for (let i = 1; i < 5; i++) { ctx.globalAlpha = .55 * (1 - i / 5); disco(-i * L * .42, sin(i * 3 + t * 20) * 2.5, 2.5 + i * 1.3, q[i % 2]); } ctx.globalAlpha = 1; };
  function traza(b, x, y, a, L, id) { few = pocos(); const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; g.lineJoin = 'round'; L = min(26, max(6, L)); const f = b.style === 'optic' ? GUN.visor : GUN[id] || GUN[b.kv?.slice(0, -1)]; if (f) f(L, t0(), b._id || floor(b.dmg * 7 + (b.srcY || 0)), b); else { const c = ramp(/^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#ffe08a'); cintaR(L * 2, 5, c.mid); bala(c.light, 12, 3.4, c.deep); } g.restore(); return true; }
  // ---------------------------------------------------------------- recetas
  const DE = {};
  const pon = s => { for (const l of s.trim().split('\n')) { const [ids, e, c, L, w, k, h] = l.trim().split(/\s+/); for (const id of ids.split('/')) DE[id] = { e: e.split('+'), c, L: +L, w: +w, k: +k || 1, h }; } };
  pon(`
    forjadora hex c 62 13 1
    hechicero ascuas #ff9a2b 58 9 1.05
    tahur filo c 40 9 1.25
    aracnido hilo #e8f1fb 90 6 1.2 telarana
    giro filo c 46 12 1
    gema hojas #ff7fb4,#ffc3dc 74 9 1.05
    gyro helice #35c46a,#ffd35a 64 12 1.1
    isaac gotas #6fb4ff 50 9 1.6
    grok eco #e8e8ee 40 10 1.15
    metaai cinta #3b82ff,#ff5bb8 62 9 1.5
    zane hielo #7fd4ff 52 8 1.4
    tron banda #22e0ff 84 5.5 1.05
    aang viento #bfe9f5 62 11 1.25 remolino
    aang:aawater agua #3aa8ff 58 9 1.2
    aang:aaearth tierra #a98456 54 10 1.2
    aang:aafire fuego #ff7a1f 56 8 1.2
    genji filo #6bff9a 58 7 1.6
    bakugo fogonazos #ff8a1f 52 9 1.2 fuego
    freezer linea #d45bff 92 6 1.25
    nobara linea #57c8ff 46 7 1.35
    todoroki fuego #ff6a1f 56 9 1.2 fuego
    todoroki:nvice hielo #8fdcff 56 9 1.4
    tormenta rayo #8fdcff 60 7 1.3
    stitch anillos #35e0a0 56 9 1.6
    gumball burbujas #7fd8ff 56 11 1.4
    gandalf chispas #dfe9ff,#ffffff 66 8 1.5
    eleven anillos #ff3b4f 50 12 1.3
    mothra chispas #ffd65a,#ff9ad0 66 9 1.3
    siri ondas #c86bff,#3ec7ff 60 9 1.6
    mono filo #ff5a4a 40 7 1.75
    guerrero ki #38b6ff 52 8 1.05 ki
    shinobi viento #9fd8ff 46 6 1.5
    pilota cinta #ff6fc4,#7fe9ff 44 6 1.2 capsula
    saltarin fuego #ff7a1f 48 7 1.15 fuego
    conejo hojas #ff8a2b,#6fd04f 50 7 1.5
    sonrisa chispas #ffd23e 62 8 1.15
    ritmo anillos #8be04e 48 11 1 sonido
    gemini helice #4f8dff,#ff6fae 56 8 1.4
    duo plumas #58cc02 58 9 1.2
    balatro eco #ff5a5a 44 10 1.35
    reyhielo hielo #4cc3ff 60 8 1.3
    frieren circulos #cfe6ff 92 8 1.25
    piccolo helice #ffe04a,#7cd65a 54 7 1.15 ki
    cell ki #a4e84a 50 7 1.35
    kakashi filo #9fd0ff 44 6 1
    yor hojas #e0253f,#ff6b7f 60 7 1.45
    loki eco #3fd47a 54 9 1.4
    magneto anillos #b06bff 44 11 1.25
    winston rayo #5cc4ff 62 8 1.2
    pikachu rayo #ffd91f 58 8 1.5
    tails anillos #ffc42e 54 8 1.5
    yorha pixel #efe6cf 66 6 1.7
    papyrus eco #cfe0ff 46 9 1.35
    homer confeti c 54 9 1.35
    skibidi notas #7fd8ff,#ffffff 60 11 1.4
    alexa ondas #22d3ee,#4f7dff 56 9 1.45
    mago helice #9d6bff,#5fe0ff 58 9 1 arcano
    sombra sombra #5b6bd0 54 9 1.15
    espina filo #ff6b7f 52 7 1
    jardinero hojas c 46 7 1.15
    prodigio viento+rayo #59f0b0 52 9 1 puaire
    mancha pintura c 52 9 1.15 moco
    embaucador gotas #f4f7ff 30 6 1.35
    cientifico pintura #8be32e 50 9 1.1 moco
    gloton chispas #ffd23e,#ff9ad0 58 9 .9 estrella
    infinito anillos #ff3448 46 12 1.05
    huesos eco #e8ecff 44 9 1.35
    caos rayo #ffd21f 58 7 .95 lanza
    esponja burbujas #9fe4ff 60 11 1.2
    angel plumas #ffd75e 52 7 1.1 pluma
    mechakaiju humo #a9a4b5 54 7 1.35
    claude chispas #e07a52,#ffc9a8 60 8 1.25
    copilot cinta #2fd0c0,#b06bff 56 7 1.35
    vegeta linea+rayo #ffc21f 66 9 1.1 kilargo
    gunter gotas #5fe0a0 54 8 1.2
    gambito chispas+linea #ff4fd0,#ffb3f0 58 8 1.25
    doom rayo #39e07a 54 7 1.15
    itachi plumas #1d1722,#e0253f 66 11 1.35
    ace fuego #ff7a1f 72 8 1.15 fuego
    genos ki+linea #ff8a1f 62 8 1.25
    joseph rayo #ffd23e 46 8 1.2
    fern linea+circulos #9d6bff 96 7 1.2
    cyborg anillos #ff5a6b 46 10 1.4
    kiriko cinta #ff4a4a,#ffffff 58 6 1.45
    spyro fuego #ff8a1f,#9d6bff 54 9 1.15 fuego
    spyro:nvice hielo #7fd4ff 52 9 1.4
    spyro:nvbolt rayo #ffe04a 52 8 1.4
    jett viento #bfeaff 60 7 1.5
    bill triangulos #ffd21f 58 9 1.4
    mando linea #ff3344 40 8 1.3
    nyan arcoiris c 74 12 1.35
    tinta tinta #4a8dff 48 8 1.35
    chef eco #dfe6f0 42 9 1.45
    armadura anillos #5fd8ff 56 9 1.05 repulsor
    escarcha hielo #38b0ff 56 9 1.35
    voltio pixel #ffe04a 56 9 1.6
    cazadora helice #ffd23e,#8dff6a 54 8 1.05 carga
    tusk - c 1 1 1.15
    medico gotas #6fc4ff,#ff6b6b 46 6 1.55
    bola linea #ffb02e 34 7 1.5 capsula
    chatgpt dato #19c39c 62 9 1.1
    perplexity guiones #2bb8c4 70 9 1.15
    mecamaru banda+anillos #5fc4ff 60 8 1.1 kilargo
    lich fuego #5fe04a 60 10 1.15
    doraemon anillos #cfeeff 56 12 1
    shangchi linea #5fb8ff 52 10 1.1
    mrbeast billetes c 62 9 1.15
    buu pintura #ff7fc0 50 8 1.2 moco
    megumi sombra #7a5bff 56 9 1.3
    hanzo linea+viento #4fb8ff 72 6 1.4
    junkrat humo #8d8078 58 7 1.35
    mewtwo sombra+anillos #b04fff 54 10 1.25
    raiden rayo #9fe0ff 66 10 1.25
    toph tierra #b98a54 60 11 1.25
    harry rayo+chispas #ff3b3b,#ffd27a 58 6 1.2
    deepseek agua #4d7dff 54 8 1.4
    power gotas #e0253f 54 8 1.3
    recluta/sentry/ghidorah/tronador/madeline/furia/psiquico/enten/gohan/visor - c 1 1 1
    cadena:chain cadena #aab2c0 700 7 1 rastrillo
    verdugo:plasma ki #45e02a 70 9 1 bfg
    segador:swordbeam sombra #a24bff 60 11 1 guadana
    thanos:laser ki+linea #a24bff 64 9 1 kilargo
    trunks ki #ffc21f 48 8 1.2
    lucario ki #3aa0ff 52 8 1.3
    chunli ki #5fc8ff 50 9 1.2
    toji/maki filo #cfd8e6 46 8 1.3
    perry eco #b36a31 50 9 1.2
    jokerdc humo #6bbf3a 44 7 1.3
    jinx fogonazos #ff4fb0 56 8 1.15
    bowser fuego #ff6a1f 56 11 1.15
    dk eco #b9783a 44 12 1.15
    ratchet rayo #5fc8ff 48 7 1.35
    zuko fuego #ff7a1f 58 9 1.2 fuego
    korra viento c 56 10 1.25
    jack linea #ffffff 60 6 1.4
    zagreus linea #ff4a4a 56 7 1.25
    sefirot sombra #a58bff 56 9 1.2
    geralt fuego #ff8a1f 52 9 1.2
    minero eco #d8d8d8 40 8 1.25
    karateka ki #4fb8ff 60 10 1.05
    omni - c 1 1 1.15
  `);
  // sin receta: según la forma de la bala
  const EST = { nvorb: 'ki 44 8', nvbolt: 'rayo 48 7', nvblade: 'filo 48 11', nvarrow: 'linea 58 6', nvknife: 'filo 42 7', nvstar: 'filo 42 8', nvfire: 'fuego 50 8', nvice: 'hielo 50 8', nvrock: 'tierra 48 9', nvbullet: 'linea 40 6', nvcard: 'eco 40 9', nvbubble: 'burbujas 50 9', nvring: 'anillos 48 10', nvleaf: 'hojas 50 8', nvbone: 'eco 42 9', nvnote: 'notas 54 10', nvheart: 'chispas 50 8', nvweb: 'hilo 80 6', nvwave: 'anillos 46 11', nvcube: 'eco 40 9', nvblob: 'pintura 46 8', nvkunai: 'filo 44 7', nvbanana: 'eco 40 9', nvbarrel: 'eco 40 12', nvpixel: 'arcoiris 66 11',
    fire: 'fuego 48 8 fuego', tracer: 'linea 36 5', swordbeam: 'filo 50 14', ki: 'ki 48 8', plasma: 'ki 46 7', missile: 'humo 60 7', mech: 'linea 42 7', ice: 'hielo 50 8', fireball: 'fuego 48 8', firearrow: 'fuego 76 11', hadou: 'ki 62 13', water: 'agua 56 11', rock: 'tierra 50 10', card: 'eco 40 9', knife: 'filo 42 7', kunai: 'filo 42 7', orb: 'ki 44 8', laser: '- 1 1', bone: 'eco 42 9', web: 'hilo 80 6', arrowp: 'linea 60 6', spear: 'filo 50 8', starwave: 'chispas 50 10', cut: 'filo 42 12', air: 'anillos 44 10', skshur: 'filo 46 8', skrang: 'filo 46 10', skwsmis: 'humo 60 7', skfinger: 'humo 54 7', sklaser: '- 1 1', skmrweb: 'hilo 90 6', skbbrang: 'banda 56 7', skshrap: 'linea 34 5', bottle: 'gotas 50 8', goo: 'pintura 46 8', paint: 'pintura 46 8', tear: 'gotas 46 8', bubble: 'burbujas 56 10', note: 'notas 54 10' };
  for (const k in EST) { const [e, L, w, h] = EST[k].split(' '); EST[k] = { h, e: e.split('+'), c: 'c', L: +L, w: +w, k: k.startsWith('nv') ? 1.2 : 1 }; }
  // quién manda: la receta del personaje vale para su disparo básico (b.bas); los demás estilos van por su forma
  function receta(b) { let R = pistas.get(b)?.R; if (R !== undefined) return R; const Q = b.o || P, c = Q?.c, est = EST[b.style], una = DE[c?.id + ':' + b.style], suya = DE[c?.id]; return una || (Q?.skin ? est : suya && (b.bas || b.style === c.bstyle || !est) ? suya : est) || null; }
  function dibuja(b, x, y, a, cabeza) {   // estela + cabeza; «cabeza» es el dibujo que ya tenía la bala
    const R = receta(b); if (!R || Taller.original) return cabeza(); if (n0 !== game.t) { n0 = game.t; cuantas = 0; } few = pocos() || ++cuantas > 34; if (cuantas > 90) return cabeza();
    sigue(b); pistas.get(b).R = R; const g = ctx, col = R.c === 'c' ? (/^#[0-9a-f]{6}$/i.test(b.color) && !/^#f{6}$/i.test(b.color) ? b.color : /^#[0-9a-f]{6}/i.test((b.o || P)?.c.color || '') ? (b.o || P).c.color : '#cfe0ff') : R.c, c = ramp(col), rr = min(2.4, max(.7, b.r / 6)), k = R.k, propia = R.h && C[R.h] && b.style !== 'psy';
    const pinta = propia ? () => { ctx.rotate(a); ctx.scale(k, k); C[R.h](b.r, t0(), c, b); } : () => { ctx.scale(k, k); ctx.translate(-x, -y); cabeza(); };
    g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; const w = R.w * (.55 + .45 * rr); for (const e of R.e) (E[e] || E['-'])(c, R.L * (.7 + .3 * rr), w, pinta, b); g.globalAlpha = 1; pinta(); g.restore();
  }
  return { dibuja, traza, DE, EST, E, C, GUN, receta };
})();
