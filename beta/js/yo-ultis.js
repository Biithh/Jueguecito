'use strict';
// =============================================================== El Creador: una ulti distinta con cada arma (26-12-2026, beta). El resto del personaje: yo.js
// Q sola = «Modo creador». Q y clic derecho a la vez (en cualquier orden) = la de su arma:
//   0 guitarra «El último bis» · 1 anillo «Reparto completo» · 2 garras «A lomos de mini Godzilla» · 3 puños «Súper Saiyan legendario»
// useUlt() llama a AIX.yo.abreUlti() al pulsar la Q y useAbility()/useSecond() a AIX.yo.combo(): si devuelve true, ese clic ha servido para elegir la variante.
(() => {
  const N_ = Nuevas, { V, J, zona, vivos, da, luego, tiembla, luz, sombra, cinta, trazo, curva, chispazo, chispas, polvo, grietas, lugar, sat, sua, sal, sd, T, estado, tenida, anda, pocos } = N_;
  const { punto, luna, hoja } = Variantes, { N, rueda, disco, caja, elip, dice, suena } = TA, { heal } = KT, { sin, cos, PI, min, max, hypot, atan2, floor, abs } = Math, A = AIX.yo;
  const cubre = (c, al) => { if (al <= .004) return; const g = ctx; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= al; g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
  const gran = (R, w, c, a) => Luces.onda(0, 0, R, w, c, a), con = (q, fn) => { const g = ctx; g.save(); g.globalAlpha *= sat(q); fn(); g.restore(); };
  const NOTA = [['#0c6b22', '#35d84f', '#c8ffd0', '53,216,79'], ['#7c0f14', '#ff4438', '#ffd0c8', '255,68,56'], ['#8a5c00', '#ffd22e', '#fff6c0', '255,210,46'], ['#0d3a90', '#3c95ff', '#cfe6ff', '60,149,255'], ['#8a3c00', '#ff8f22', '#ffe2bd', '255,143,34']], EST = ['#0a4a78', '#7fe9ff', '#ffffff', '127,233,255'];
  const AT = ['#0a2a86', '#1470f2', '#3cc6ff', '#cdf8ff', '#ffffff'], NOM = ['El último bis', 'Reparto completo', 'A lomos de mini Godzilla', 'Súper Saiyan legendario'], COL = ['#ffd22e', '#35e06c', '#39b8ff', '#8dff5a'], RGB = ['255,210,46', '53,224,108', '57,184,255', '96,255,84'];
  const pega = (e, d, kb, x, y) => da(e, d * (P.evoUlt ? 1.25 : 1), { kb: kb || 0 }, x, y), mata = (x, y, r, d, kb) => { for (const e of vivos(x, y, r)) pega(e, d, kb, x, y); };
  const alLado = (z, e) => (e.x - z.x) * cos(z.a) + (e.y - z.y) * sin(z.a), aLoAncho = (z, e) => abs((e.y - z.y) * cos(z.a) - (e.x - z.x) * sin(z.a));

  // ============================================================== elegir: la ventana de la Q
  const VENT = .55;   // desde que se pulsa la Q hasta que sale (0,34 s son del gesto)
  V.yoelige = {   // lo que hay que pulsar, a los pies (encima de la cabeza van los bocadillos); se enciende al acertar
    a(z, t, f) { const o = z.o || me; if (z.v && o !== me) return; const n = z.n, si = z.h, k = sua(t * 9) * sat((z.life - t) * 8), g = ctx, s = 1 + .08 * sin(t * 30); luz(0, 0, si ? 120 : 60, RGB[n], (si ? .8 : .35) * k); con(k, () => { g.font = '800 14px system-ui, sans-serif'; const tx = NOM[n], w = g.measureText(tx).width + 48; g.translate(0, 50 + 10 * sal(t * 5)); g.scale(si ? 1.12 : 1, si ? 1.12 : 1); caja(-w / 2, -15, w, 30, 9, si ? COL[n] : '#141a29', N, 2.6);
      g.save(); g.translate(-w / 2 + 18, 0); g.scale(si ? 1 : s, si ? 1 : s); caja(-7, -10, 14, 20, 7, '#eef2fb', N, 2); g.beginPath(); g.moveTo(0, -9); g.lineTo(0, -1); g.lineTo(6, -1); g.lineTo(6, -4); g.quadraticCurveTo(5, -9, 0, -9); g.fillStyle = si ? '#141a29' : COL[n]; g.fill(); g.restore(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = si ? '#10131d' : '#eef2fb'; g.fillText(tx, -w / 2 + 34, 1); }); }
  };
  const cartel = () => zones.find(z => z.k === 'yoelige' && z.t < z.life && z._q === P);
  function elegida() { if (P.yoUv) return; P.yoUv = 1; const z = cartel(); if (z) { z.h = 1; z.life = max(z.life, z.t + .3); } sfx('yostar'); }
  A.abreUlti = () => {
    const ya = !!P.forgeHold || game.t - (P._yoPr ?? -9) < .3; P.yoUv = 0; P.yoUq = game.t + VENT; P.forgeHold = null; const z = zona('yoelige', P.x, P.y, 60, VENT, { sigue: 1, n: P.yoW | 0, v: 1, h: 0 }); z._q = P;
    if (ya || (P.bot && Math.random() < .6)) { elegida(); if (game.t - (P._yoPr ?? -9) < .3) { P.yoNo = game.t + .35; P.abCd = P._yoAb || 0; for (const q of zones) if (/^yo(solo|carga|alien)$/.test(q.k) && q.t < .4 && hypot(q.x - P.x, q.y - P.y) < 60) q.life = q.t; if (P.nuK === 'ypuag') Nuevas.fin(); } }   // el clic derecho iba para la ulti: ni sale ni gasta la técnica
  };
  A.combo = () => { P._yoPr = game.t; P._yoAb = P.abCd; if (!(P.yoUq > game.t)) return false; elegida(); return true; };
  const una = A.ult; A.ult = () => { const w = P.yoW | 0, sale = () => { P.yoUq = 0; if (!P.yoUv) { una(); return; } P.yoUv = 0; P.ultLockT = game.t + 9; Q3[w](); }, falta = (P.yoUq || 0) - game.t; if (P.yoUv || falta <= .02) sale(); else luego(falta, sale); };

  // ============================================================== GUITARRA · El último bis: un concierto en círculo
  // cinco pistas redondas alrededor; cada nota enciende la suya entera, y al final Star Power: revientan las cinco de dentro afuera
  const RI = [104, 164, 224, 284, 344], AN = 27;
  const nota = i => hoja('yunota' + i, 60, 60, g => { g.translate(30, 30); const [o, c, l] = NOTA[i]; elip(0, 3, 23, 20, '#0c0c12'); disco(0, 0, 22, '#f4f6fb', N, 2.6); disco(0, 0, 18, o, N, 1.6); const q = g.createRadialGradient(-5, -7, 2, 0, 0, 17); q.addColorStop(0, l); q.addColorStop(.42, c); q.addColorStop(1, o); disco(0, 0, 16, q); disco(0, 0, 8.4, '#17171f', null); disco(0, -.6, 7, '#fff'); elip(-6, -10.4, 5.4, 2.6, 'rgba(255,255,255,.85)', null, 0, -.5); });
  V.yobis = {
    p(z, dt) {
      if (P.dead) { z.life = z.t; return; } const fin = z.life - z.t;
      if (z.t > .8 && fin > 1.5) { z.tick -= dt; if (z.tick <= 0) {
        z.tick += .2; z.g = (z.g || 0) + 1; const B = floor(sd(z.g * 3.7 + 2) * 5), L = z.g % 4 === 0 ? [B, (B + 2) % 5] : [B];
        for (const i of L) { zona('yoaro', z.x, z.y, RI[i], .5, { n: i }); for (const e of vivos(z.x, z.y, 400)) if (abs(hypot(e.x - z.x, e.y - z.y) - RI[i]) < AN + min(e.r, 34)) { pega(e, 62, 6, z.x, z.y); zona('yoda', e.x, e.y, 30, .34, { n: i }); } }
        P.vaT = game.t; P.vaD = .18; sfx('yorif' + B); tiembla(3);
      } }
      if (fin < 1.45 && !z.h) { z.h = 1; dice('¡STAR POWER!', '#7fe9ff', 26); sfx('yostar'); }
      if (fin < .75 && !z.j) { z.j = 1; for (let i = 0; i < 5; i++) luego(i * .07, () => { zona('yoaro', z.x, z.y, RI[i], .7, { n: i, v: 1 }); for (const e of vivos(z.x, z.y, RI[i] + 40)) { const d = hypot(e.x - z.x, e.y - z.y); if ((i === 0 || d > RI[i] - 30) && d < RI[i] + 30) { pega(e, 230, 60, z.x, z.y); zona('yoda', e.x, e.y, 44, .4, { n: i }); } } }); sfx('yofin'); tiembla(18); ebullets = ebullets.filter(b => hypot(b.x - z.x, b.y - z.y) > 380); if (P.evoUlt) heal(40); }
    },
    s(z, t) {
      const g = ctx, k = sat((z.life - t) * 3), st = z.life - t < 1.45; cubre('#05040c', .5 * min(1, t * 2) * k);
      for (let i = 4; i >= 0; i--) {
        const u = sua(sat(t * 2.6 - i * .22)), R = RI[i] * (.6 + .4 * u); if (u <= 0) continue; const [, c] = st ? EST : NOTA[i]; g.globalAlpha = u * k; g.lineWidth = AN * 2 - 6; g.strokeStyle = 'rgba(15,14,24,.88)'; g.beginPath(); g.arc(0, 0, R, 0, T); g.stroke(); g.globalAlpha = u * k * .2; g.strokeStyle = c; g.stroke(); g.globalAlpha = u * k; g.lineWidth = 2.6; g.strokeStyle = '#8d93ab'; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = c; for (const d of [-AN + 3, AN - 3]) { g.beginPath(); g.arc(0, 0, R + d, 0, T); g.stroke(); }
        const n = 4 + i, gi = (i % 2 ? -1 : 1) * t * (1.5 - i * .16); for (let j = 0; j < n; j++) { const a = T * j / n + gi, s = i % 2 ? 1 : -1, C = q => a + s * q; g.globalAlpha = u * k * .6; cinta([0, .07, .14, .21, .28].flatMap(q => [cos(C(q)) * R, sin(C(q)) * R]), v => 15 * (1 - v), c); g.globalAlpha = u * k; g.drawImage(nota(i), cos(a) * R - 20, sin(a) * R - 20, 40, 40); }
      }
    },
    a(z, t) { const k = sat((z.life - t) * 3), q = z.life - t; luz(0, 0, 90, '255,240,200', .35 * k); if (q < 1.45 && q > .7) for (let i = 0; i < (pocos() ? 4 : 8); i++) { const a = T * i / 8 + floor(t * 14) * .7; chispazo(cos(a) * 60, sin(a) * 60, cos(a + .2) * 360, sin(a + .2) * 360, i, 26, '#7fe9ff', 3.4); } }
  };
  // La pista tocada arde entera de su color. El fuego es una cinta de llamas vista desde arriba, con diez momentos (prende, sube, se rompe), que se curva alrededor de la pista:
  // se calcula una sola vez, a ratos (fogon.js), y luego solo se tiñe
  const FW = 320, FH = 60, FM = 24, FN = 10, NL = 13, FD = 34, FF = 66, FL = new Map(); let FU = null, fuy = 0;
  function cuece(hasta) {
    const { fb, es } = Alientos.taller; FU = FU || new Uint8ClampedArray(FW * FH * FN * 2);
    for (; fuy < FH * FN; fuy++) { if (performance.now() > hasta) return false; const f = floor(fuy / FH) / (FN - 1), v = 1 - (fuy % FH + .5) / FH, CO = FD / (FD + FF), sube = .45 + .55 * es(0, .3, f); for (let x = 0, q = fuy * FW * 2; x < FW; x++, q += 2) {
      const X = x / FW, w = (X + .045 * (fb(X * 12 + 12, v * 4.5 - f * 4 + 20, 12, 31) - .5)) * NL, c0 = floor(w); let H = .17;   // NL lenguas en punta por cinta, cada una con su alto, su ancho, su inclinación y su momento
      if (v > CO - .1) for (let c = c0 - 1; c <= c0 + 2; c++) { const n = (c % NL + NL) % NL, V1 = (v - CO) / (1 - CO), dx = abs(w - c - .5 - .5 * (sd(n * 3.1 + 7) - .5) - (.5 + 1.1 * sd(n * 5.3 + 1)) * V1 * abs(V1)) / (.62 + .5 * sd(n * 7.7 + 3)), al = (.42 + .75 * sd(n * 2.3 + 5) ** 1.3) * (.78 + .22 * sin(f * 9 + n * 2.1)); if (dx < 1) H = max(H, al * (1 - dx ** 1.05)); }
      H *= sube; const d = v > CO ? (v - CO) / (H * (1 - CO)) : (CO - v) / (CO * (.62 + .36 * fb(X * 12 + 12, f * 2 + 5, 12, 35))), e = 1 - d + (fb(X * 16 + 16, v * 3 - f * 4.2 + 20, 16, 37) - .5) * .8 - 1.25 * es(.3, 1, f) * (.6 + .4 * fb(X * 8 + 8, 4, 8, 39) * 2);
      FU[q] = 255 * sat(e * .92); FU[q + 1] = 255 * es(0, .1, e); } }
  }
  function cinta5(i) {   // la cinta teñida: 0-4 las pistas, 5 Star Power
    let c = FL.get(i); if (c) return c; cuece(Infinity); const [o, k, l] = NOTA[i % 5], C = (i > 4 ? ['#0a4a78', '#1c86d6', '#49c8f8', '#b4f3ff', '#ffffff'] : [o, k, k, l, '#fffef4']).map(h => [1, 3, 5].map(n => parseInt(h.slice(n, n + 2), 16))), W = FW + FM * 2, L = new Uint8ClampedArray(768); for (let v = 0; v < 256; v++) { const t = v / 255 * 4, a = min(3, floor(t)), u = sat((t - a - .2) / .6); for (let j = 0; j < 3; j++) L[v * 3 + j] = C[a][j] + (C[a + 1][j] - C[a][j]) * u; }
    c = document.createElement('canvas'); c.width = W; c.height = FH * FN; const g = c.getContext('2d'), I = g.createImageData(W, FH * FN), D = I.data; for (let y = 0, p = 0; y < FH * FN; y++) for (let x = 0; x < W; x++, p += 4) { const q = (y * FW + (x - FM + FW) % FW) * 2, v = FU[q] * 3; D[p] = L[v]; D[p + 1] = L[v + 1]; D[p + 2] = L[v + 2]; D[p + 3] = FU[q + 1]; } g.putImageData(I, 0, 0); FL.set(i, c); return c;
  }
  const calientaFuego = () => { Fogon.cola('yofuego', cuece); for (let i = 0; i < 6; i++) Fogon.cola('yofuego' + i, () => { cinta5(i); }); };
  function arde(i, R, f, giro) {   // R: la línea de la pista; sobresale FD por dentro y FF por fuera
    const g = ctx, c = cinta5(i), m = floor(sat(f) * (FN - .01)) * FH, rep = max(3, Math.round(T * R / 215)), k = Math.ceil((pocos() ? 54 : 78) / rep), n = rep * k, da = T / n, sw = FW / k, B = R < 150 ? 4 : R < 240 ? 3 : 2, al = (FD + FF) / B, sh = FH / B, L = []; g.save(); g.rotate(giro);
    for (let b = 0; b < B; b++) { const r = R + FF - b * al; L.push([m + b * sh, 2 * Math.tan(da / 2) * r * 1.03 + .6, -r]); }   // en franjas: por fuera son más anchas, y así los trozos encajan sin escalones
    for (let j = 0; j < n; j++) { const x = FM + (j % k) * sw - .5; for (const [y, w, r] of L) g.drawImage(c, x, y, sw + 1, sh, -w / 2, r, w, al + .4); g.rotate(da); } g.restore();
  }
  V.yoaro = { a(z, t, f) {
    const g = ctx, [, c, l] = z.v ? EST : NOTA[z.n], q = 1 - f, R = z.r + (z.v ? 22 * sua(f) : 0), pc = pocos();
    con(q * q, () => { g.lineWidth = AN * 2 * (1 - f * .5); g.strokeStyle = c; g.globalAlpha *= .5; g.beginPath(); g.arc(0, 0, R, 0, T); g.stroke(); });
    arde(z.v ? 5 : z.n, R, f, z.seed);
    if (!pc) for (let i = 0; i < 9 + z.n * 4; i++) { const s0 = z.seed + i * 3, u = f * (.75 + .5 * sd(s0)), a = T * sd(s0 * 1.7) + .15 * u, d = R + 14 + (36 + 46 * sd(s0 * 2.3)) * sua(u); if (u < 1) { g.globalAlpha = 1 - u * u; g.fillStyle = i % 3 ? c : l; const r = 3.4 * (1 - u) + .5; g.beginPath(); g.ellipse(cos(a) * d, sin(a) * d, r * 2, r * .75, a, 0, T); g.fill(); } } g.globalAlpha = 1;
  } };
  function bis() { zona('yobis', P.x, P.y, 380, 6.4, { sigue: 1, n: 0 }); sfx('yofin'); }

  // ============================================================== ANILLO · Reparto completo: ocho personajes del juego, hechos de luz
  const VER = 'grayscale(1) contrast(.72) brightness(1.7) sepia(1) hue-rotate(72deg) saturate(5)';
  const REP = [['guerrero', 'rayo', 1.25, 170], ['verde', 'golpe', 1.5, 80], ['tronador', 'trueno', 1.25, 80], ['espartano', 'tajo', 1.25, 80], ['centella', 'carrera', 1.25, 150], ['estrella', 'escudo', 1.25, 150], ['kong', 'golpe', 1.7, 80], ['armadura', 'rayo', 1.25, 170]];
  const verde = (id, x, y, a, k) => { const g = ctx, c = tenida(id, '', VER), S = 96 * k; luz(x, y, S * .62, '53,224,108', .75); g.save(); g.translate(x, y); g.rotate(a); g.drawImage(c, -S / 2, -S / 2, S, S); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .25 + .12 * sin(game.t * 9 + x); g.drawImage(c, -S / 2, -S / 2, S, S); g.restore(); };
  V.yohilo = { a(z, t, f) { const [x, y] = punto(20, 26, z.o || P), X = x - z.x, Y = y - z.y, p = curva(X, Y, X * .4 + Y * .18, Y * .4 - X * .18, 0, 0, 12); con(1 - f, () => { cinta(p, u => 10 * (1 - f) * (.4 + u), '#35e06c'); cinta(p, u => 4 * (1 - f) * (.4 + u), '#e4ffec'); }); } };
  V.yorep = {
    a(z, t, f) {
      const [id, m, k] = REP[z.n], g = ctx, e = sat(t / .22), s = sat((z.life - t) / .25), h = t - .32, L0 = z.len || 420; let x = 0, y = 0;
      if (m === 'golpe' && h > 0) { const u = sat(h / .16); x = cos(z.a) * 46 * u; y = sin(z.a) * 46 * u - 26 * sin(PI * u); }
      if (m === 'carrera' && h > 0) { const u = sat(h / .4); x = cos(z.a) * 300 * u; y = sin(z.a) * 300 * u; for (const [w, c] of [[34, 'rgba(53,224,108,.6)'], [14, '#d8ffe4']]) cinta([0, 0, x * .5, y * .5, x, y], v => w * v * s, c); }
      if (m === 'rayo' && h > 0) lugar(cos(z.a) * 30, sin(z.a) * 30, z.a, 1, () => { const q = min(1, h * 10, s), L = max(20, (L0 - 30) * sat(h / .15)), w = u => q * min(1, .35 + u * 3); for (const [a, c] of [[46, '#0f9a48'], [32, '#35e06c'], [14, '#f0fff4']]) cinta([0, 0, L * .5, 0, L, 0], u => a * w(u), c); luz(L, 0, 70, '53,224,108', q); disco(L, 0, 22 * q, '#35e06c', null); disco(L, 0, 13 * q, '#f0fff4', null); for (let i = 0; i < 5; i++) { const b = (i - 2) * .5; cinta([L, 0, L + cos(b) * 30, sin(b) * 30, L + cos(b) * (50 + 14 * sin(t * 40 + i)), sin(b) * 56], v => 15 * q * (1 - v), i % 2 ? '#8dffb4' : '#35e06c'); } luz(0, 0, 60, '120,255,170', q); });
      con(e * s, () => { if (e < 1) { g.translate(x, y); g.scale(1.5 - .5 * e, 1.5 - .5 * e); verde(id, 0, 0, z.a, k); } else verde(id, x, y, z.a, k); });
      if (m === 'golpe' && h > .14) { const q = sat(1 - (h - .14) / .5); lugar(cos(z.a) * 66, sin(z.a) * 66, 0, 1, () => { luz(0, 0, 150, '53,224,108', q); gran(40 + 90 * sal(1 - q), 13, '#35e06c', q); gran(26 + 60 * sal(1 - q), 7, '#d8ffe4', q); glShards(g, 0, 0, 34, 1 - q, 12, z.seed, 1.5); }); }
      if (m === 'trueno' && h > 0) for (let i = 0; i < 3; i++) { const b = z.a + (i - 1) * .7, X = cos(b) * 110, Y = sin(b) * 110; chispazo(X, Y - 420, X, Y, i, 22, '#35e06c', 5 * s); luz(X, Y, 70, '120,255,170', s); }
      if (m === 'tajo' && h > 0) { const u = sat(h / .22); lugar(0, 0, z.a, 1, () => con(s, () => { luna(104, -1.5, -1.5 + 3 * u, 34, '#0f9a48', '#083c1e', 2); luna(101, -1.2, -1.5 + 3 * u, 18, '#8dffb4'); luna(100, -.8, -1.5 + 3 * u, 7, '#fff'); })); }
      if (m === 'escudo' && h > 0) { const d = 210 * sin(PI * sat(h / .5)); lugar(cos(z.a) * (30 + d), sin(z.a) * (30 + d), t * 22, 1, () => { luz(0, 0, 40, '53,224,108', 1); for (const [r, c] of [[19, '#0f9a48'], [15, '#d8ffe4'], [11, '#35e06c'], [7, '#0f9a48']]) disco(0, 0, r, c, r === 19 ? N : null, 1.5); N_.estrella(6, 2.6, 5, '#fff'); }); }
    }
  };
  const alza = (z, d, r, D, kb) => mata(z.x + cos(z.a) * d, z.y + sin(z.a) * d, r, D, kb);
  const HACE = { golpe: z => { alza(z, 66, 130, 130, 60); zona('yorompe', z.x + cos(z.a) * 66, z.y + sin(z.a) * 66, 80, 1.2); }, trueno: z => alza(z, 80, 150, 120), tajo: z => alza(z, 50, 110, 130, 40), escudo: z => alza(z, 150, 110, 120, 30),
    rayo(z) { for (const e of vivos(z.x + cos(z.a) * z.len / 2, z.y + sin(z.a) * z.len / 2, z.len / 2 + 60)) if (aLoAncho(z, e) < 34 + e.r && alLado(z, e) > 0 && alLado(z, e) < z.len + e.r) pega(e, 125, 30, z.x, z.y); },
    carrera(z) { for (const e of vivos(z.x + cos(z.a) * 150, z.y + sin(z.a) * 150, 190)) if (aLoAncho(z, e) < 30 + e.r) pega(e, 125, 20, z.x, z.y); } };
  V.yofaro = { s(z, t) { const k = min(1, t * 3) * sat((z.life - t) * 3), g = ctx; cubre('#02140a', .34 * k); con(k, () => { luz(0, 0, 210, '53,224,108', .5); g.rotate(t * .4); for (const [r, w, c] of [[86, 9, '#0f9a48'], [86, 4, '#b8ffd0'], [40, 6, '#35e06c']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r, 0, T); g.stroke(); } for (const y of [-56, 56]) { trazo([-52, y, 52, y], 9, '#0f9a48'); trazo([-52, y, 52, y], 4, '#b8ffd0'); } }); } };
  V.yorompe = { s(z, t, f) { grietas(z.r, z.seed, 1 - f * f, '#35e06c', 1 - f); polvo(z.r, z.seed, t, .7, '#c9a878'); } };
  const avance = t => 760 * sat((t - .35) / .75) ** 1.3;
  V.yotodos = {   // y al final cargan los ocho en fila
    p(z) { const D = avance(z.t); if (D < 10) return; for (const e of vivos(z.x + cos(z.a) * D, z.y + sin(z.a) * D, 330)) if (e._yt !== z && abs(alLado(z, e) - D) < 62 + e.r && aLoAncho(z, e) < 270) { e._yt = z; pega(e, 260, 70, z.x, z.y); zona('yoluz', e.x, e.y, 40, .35); } },
    a(z, t) { const n = REP.length, D = avance(t), s = sat((z.life - t) * 3) * sat(t * 6); ctx.rotate(z.a); con(s, () => REP.forEach(([id], i) => { const v = (i - (n - 1) / 2) * 62, d = D - abs(v) * .5; for (const [l, w, c] of [[170, 40, 'rgba(53,224,108,.55)'], [130, 16, '#d8ffe4']]) cinta([d - l, v, d - l * .37, v, d, v], q => w * q, c); verde(id, d, v, 0, 1.35); })); luz(D, 0, 330, '53,224,108', .7 * s); }
  };
  function reparto() {
    zona('yofaro', P.x, P.y, 100, 5.9, { sigue: 1 }); dice('¡REPARTO COMPLETO!', '#8dffb4', 24); sfx('yoluz');
    REP.forEach(([, m, , lejos], i) => luego(.45 + i * .4, () => {
      const L = vivos(P.x, P.y, 440), e = L[floor(Math.random() * L.length)] || { x: P.x + 200 * cos(i), y: P.y + 200 * sin(i) }, a = atan2(e.y - P.y, e.x - P.x) + (sd(i) - .5) * .5, b = max(40, min(lejos, rayClip(e.x, e.y, a + PI, lejos) - 14)), x = e.x - cos(a) * b, y = e.y - sin(a) * b, z = zona('yorep', x, y, 40, 1.15, { n: i, a, len: m === 'rayo' ? max(b + 20, rayAncho(x, y, a, 440, 26)) : 0 });
      zona('yohilo', x, y, 20, .35); P.vaT = game.t; P.vaD = .3; sfx('yoluz'); luego(.4, () => { HACE[m](z); tiembla(8); sfx(m === 'trueno' ? 'thunder' : 'yopum'); });
    }));
    luego(4.35, () => { const a = P.angle; zona('yotodos', P.x - cos(a) * 130, P.y - sin(a) * 130, 300, 1.5, { a }); sfx('yotren'); tiembla(12); if (P.evoUlt) heal(40); });
  }

  // ============================================================== GARRAS · A lomos de mini Godzilla
  // en su propio archivo: yo-godzi.js (y el muñeco, fichas-godzi.js)
  const { lomos, plasma } = A.godzi(pega); A.prepara = () => { calientaFuego(); A.punosPrepara(); Alientos.prepara(() => { plasma(); if (A.plasma) A.plasma(); }); };
  const Q3 = [bis, reparto, lomos, A.punosUlti(pega)];
  // si algo corta el paseo (cae, cambia de mapa), se le quita el blindaje
  const t0 = A.tick; A.tick = function (dt) { if (P.yoCu && P.nuK !== 'yogod' && P.nuK !== 'ypuss') { P.yoCu = 0; P.cuero -= .5; } return t0 && t0.apply(this, arguments); };
  Object.assign(A, { variantes: Q3, NOM });
})();
