'use strict';
// =============================================================== El Creador: una ulti distinta con cada arma (26-12-2026, beta). El resto del personaje: yo.js
// Q sola = «Modo creador». Q y clic derecho a la vez (en cualquier orden) = la de su arma:
//   0 guitarra «El último bis» · 1 anillo «Reparto completo» · 2 garras «A lomos de mini Godzilla»
// useUlt() llama a AIX.yo.abreUlti() al pulsar la Q y useAbility()/useSecond() a AIX.yo.combo(): si devuelve true, ese clic ha servido para elegir la variante.
(() => {
  const N_ = Nuevas, { V, J, zona, vivos, da, luego, tiembla, luz, sombra, cinta, trazo, curva, chispazo, chispas, polvo, grietas, lugar, sat, sua, sal, sd, T, estado, tenida, anda, pocos } = N_;
  const { punto, luna, hoja } = Variantes, { N, rueda, disco, caja, elip, dice, suena } = TA, { heal } = KT, { sin, cos, PI, min, max, hypot, atan2, floor, abs } = Math, A = AIX.yo;
  const cubre = (c, al) => { if (al <= .004) return; const g = ctx; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= al; g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
  const gran = (R, w, c, a) => Luces.onda(0, 0, R, w, c, a), con = (q, fn) => { const g = ctx; g.save(); g.globalAlpha *= sat(q); fn(); g.restore(); };
  const NOTA = [['#0c6b22', '#35d84f', '#c8ffd0', '53,216,79'], ['#7c0f14', '#ff4438', '#ffd0c8', '255,68,56'], ['#8a5c00', '#ffd22e', '#fff6c0', '255,210,46'], ['#0d3a90', '#3c95ff', '#cfe6ff', '60,149,255'], ['#8a3c00', '#ff8f22', '#ffe2bd', '255,143,34']], EST = ['#0a4a78', '#7fe9ff', '#ffffff', '127,233,255'];
  const AT = ['#0a2a86', '#1470f2', '#3cc6ff', '#cdf8ff', '#ffffff'], NOM = ['El último bis', 'Reparto completo', 'A lomos de mini Godzilla'], COL = ['#ffd22e', '#35e06c', '#39b8ff'], RGB = ['255,210,46', '53,224,108', '57,184,255'];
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
    if (ya || (P.bot && Math.random() < .6)) { elegida(); if (game.t - (P._yoPr ?? -9) < .3) { P.yoNo = game.t + .35; P.abCd = P._yoAb || 0; for (const q of zones) if (/^yo(solo|carga|alien)$/.test(q.k) && q.t < .4 && hypot(q.x - P.x, q.y - P.y) < 60) q.life = q.t; } }   // el clic derecho iba para la ulti: ni sale ni gasta la técnica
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
  V.yoaro = { a(z, t, f) {   // la pista tocada arde entera de su color
    const g = ctx, [o, c, l, rg] = z.v ? EST : NOTA[z.n], q = 1 - f, n = floor((12 + z.n * 5) * (pocos() ? .8 : 1.6)); con(q, () => { g.lineWidth = AN * 2 * (1 - f * .6); g.strokeStyle = c; const a = g.globalAlpha; g.globalAlpha = a * .55; g.beginPath(); g.arc(0, 0, z.r, 0, T); g.stroke(); g.globalAlpha = a; g.lineWidth = AN * .8 * q + .1; g.strokeStyle = l; g.stroke(); });
    for (let i = 0; i < n; i++) { const s0 = z.seed + i, a = T * (i + .9 * sd(s0)) / n, h = (z.v ? 1.35 : 1) * (15 + 34 * sd(s0 * 3) ** 2), d = z.r + (sd(s0 * 5) - .5) * 38, u = sat(f * (1.05 + .5 * sd(s0 * 7))); if (u >= 1) continue; Remates.llama([o, c, c, l], floor(s0), .06 + .9 * u, cos(a) * d, sin(a) * d - 4 - 12 * u, h * .8, -PI / 2 + .5 * (sd(s0 * 9) - .5), 1, 1.9); if (i % 5 === 0) luz(cos(a) * d, sin(a) * d, 70, rg, .55 * q); }
    chispas(20, z.seed, t, z.life, 260, c);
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
  // mini Godzilla crece, te subes encima, avanza a pisotones y suelta el aliento hacia donde apuntas
  const DUR = 7.1, BOCA = 92, KO = () => CHARS.find(c => c.id === 'kaiju'), sopla = t => t > 2.7 && t < 5.2;
  J.yogod = {
    mueve(dt, mx, my, t) { const v = t > 1.1 && t < 6.2 ? (sopla(t) ? 40 : 105) : 0, n = hypot(mx, my); if (v && n > .1) anda(mx / n * v * dt, my / n * v * dt); else if (v) anda(cos(P.angle) * v * .6 * dt, sin(P.angle) * v * .6 * dt); },
    p(dt, t) { const n = floor((t - 1.1) / .52); if (t > 1.1 && t < 6.1 && n !== P.yoPi) { P.yoPi = n; const s = n % 2 ? 1 : -1, c = cos(P.angle), q = sin(P.angle), x = P.x + c * 20 - q * 46 * s, y = P.y + q * 20 + c * 46 * s; zona('yopisa', x, y, 78, 1.1); mata(x, y, 112, 80, 26); tiembla(9); sfx('stomp'); } },
    fin() { P.nuAlt = max(P.nuAlt || 0, .5); if (P.evoUlt) heal(40); },
    cuerpo(Q, t, f, a) {
      const k = sal(sat(t / .75)), fin = sat((t - 6.6) / .5), K = 3.3 * (.25 + .75 * k) * (1 - .5 * fin), an = t > 1.1 ? sin(t * 6.04) * .05 : 0;
      if (fin < .98) con(1 - fin, () => { sombra(8, 26, 92 * k, 74 * k, .42); drawAvatar(KO(), 0, 0, a + an, { t: game.t, scale: K, noShadow: true, moving: t > 1.1, beam: sopla(t), gzView: 'mv' }); });
      const d = 26 * k * (1 - fin), h = 18 * k + 40 * sin(PI * sat(t / .75)) + 40 * sin(PI * fin); TA.ficha('yo', cos(a) * d, sin(a) * d - h * .6, a, 1.25, { arma: 2, brillo: 1, golpe: 0, alien: t > 2.75 && t < 5.2 ? 1 : 0, aire: t > 2.2 && t <= 2.75 ? 1 : 0, ab: 0 }, game.t);
    }
  };
  V.yopisa = { s(z, t, f) { polvo(z.r * 1.15, z.seed, t, .75, '#c9a878'); if (t < .45) gran(z.r * (.6 + 1.3 * sal(t / .45)), 9, '#8fd2ff', 1 - t / .45); grietas(z.r, z.seed, 1 - f * f, '#39b8ff', (1 - f) * .8); } };
  V.yosale = { s(z, t, f) { polvo(170, 3, t - .18, 1.1, '#c9a878'); polvo(110, 9, t - .32, .9, '#d8bd90'); con(1 - f * f, () => { luz(0, 0, 230 * sua(t * 3), '57,184,255', .9); grietas(190 * sal(sat(t * 2.4)), 5, 1, '#6fdcff', 1); }); } };
  const plasma = () => { const { tira, fb, es } = Alientos.taller; return tira('yoB', AT, (x, y) => { const m = abs(y), q = fb(x * 9 - m * 2.6, y * 2 + 3, 9, 71), e = .56 + .44 * es(.28, .74, q), u = m / e; return [1.02 - u * .86 + (fb(x * 15, y * 3 + 7, 15, 75) - .5) * .7, 1 - es(.84, 1, u)]; }); }, abre = x => .3 + .7 * sal(x / 230);
  V.yogran = {
    p(z, dt) {
      if (P.nuK !== 'yogod') { z.life = z.t; return; } z.a = P.angle; z.x = P.x + cos(z.a) * BOCA; z.y = P.y + sin(z.a) * BOCA; z.len = max(30, min(900 * min(1, z.t / .22 + .05), rayAncho(P.x, P.y, z.a, 900 + BOCA, 40) - BOCA)); tiembla(6); z.tick -= dt;
      if (z.tick <= 0) { z.tick += .12; for (const e of vivos(z.x + cos(z.a) * z.len / 2, z.y + sin(z.a) * z.len / 2, z.len / 2 + 90)) { const u = alLado(z, e); if (u > -20 && u < z.len + e.r && aLoAncho(z, e) < 58 + e.r) { pega(e, 42, 14, z.x, z.y); if (!e.dead) zona('yoquema', e.x, e.y, 26, .3); } } }
    },
    s(z, t) { const { surco, losas } = Alientos.taller, q = min(1, (z.life - t) * 5); if (z.len < 60) return; ctx.rotate(z.a); ctx.globalAlpha = q; surco(z.len, 38, 3, '#141a2c', '#2a86ff', q); losas(z.len, 46, 5, t, '#4a4238', '#a08d70', pocos() ? 12 : 26); },
    a(z, t) { const { corre, golpe } = Alientos.taller, q = min(1, t * 9, (z.life - t) * 7), w = 66 * q * (1 + .05 * sin(t * 40)), c = plasma(), L = z.len, late = x => abre(x) * (1 + .16 * max(0, sin(x * .014 - t * 17)) ** 4); ctx.rotate(z.a); luz(30, 0, 70 * q, '57,184,255', .7); corre(c, L, w * 1.22, 900, .8, late, 5); corre(c, L, w, 1500, 1, late, 5); if (!pocos()) corre(c, L, w * .62, 2100, .95, late, 7); const e = []; for (let x = 0; x <= L; x += 24) e.push(x, 4 * sin(x * .03 - t * 30) * sat(x / 80)); if (e.length > 4) cinta(e, u => w * .42 * late(u * L), '#fff'); luz(6, 0, 34 * q, '200,240,255', .9); golpe(L, w * 2, AT.slice(1), '70,180,255', t, pocos() ? 5 : 10); }
  };
  V.yoquema = { a(z, t, f) { con(1 - f, () => luz(0, 0, 60, '90,190,255', 1)); chispas(6, z.seed, t, z.life, 380, '#9fe4ff', 0, 3); } };
  V.yocoge = { a(z, t, f) { ctx.rotate(z.o ? z.o.angle : z.a); luz(BOCA, 0, 60 * f, '57,184,255', f); for (let i = 0; i < 16; i++) { const u = (t * 2.6 + i / 16) % 1, a = i * 2.4, d = 150 * (1 - u), D = d + 30 * (1 - u); cinta([BOCA + cos(a) * D, sin(a) * D, BOCA + cos(a) * d, sin(a) * d], v => 5 * v, i % 3 ? '#2f97ff' : '#e0fbff'); } disco(BOCA, 0, 15 * f, '#eafcff', null); for (let i = 0; i < 6; i++) luz(-26 - i * 22, 0, 46 * sat(f * 7 - (5 - i)), '80,200,255', .95); } };
  function lomos() {
    P.yoPi = -1; P.nuAlt = max(P.nuAlt || 0, .9); estado('yogod', DUR); if (!P.yoCu) { P.yoCu = 1; P.cuero += .5; } zona('yosale', P.x, P.y, 150, 1.6); sfx('explosion'); tiembla(14); mata(P.x, P.y, 170, 90, 60);
    const si = fn => () => { if (P.nuK === 'yogod') fn(); }; luego(2.05, si(() => { zona('yocoge', P.x, P.y, 60, .65, { sigue: 1 }); sfx('yoaliento'); })); luego(2.7, si(() => { zona('yogran', P.x, P.y, 60, 2.5, { mv: 1, len: 20 }); sfx('yorugido'); })); luego(6.65, si(() => zona('yosale', P.x, P.y, 150, 1)));
  }
  suena('yorugido', a => { tone(a, 'sawtooth', 150, 92, 2.3, .09, 0, 900); tone(a, 'sine', 66, 44, 2.4, .2); noiseBurst(a, 2.4, .24, 'bandpass', 900); noiseBurst(a, 2.2, .1, 'highpass', 3000, .1); });
  const Q3 = [bis, reparto, lomos];
  // si algo corta el paseo (cae, cambia de mapa), se le quita el blindaje
  const t0 = A.tick; A.tick = function (dt) { if (P.yoCu && P.nuK !== 'yogod') { P.yoCu = 0; P.cuero -= .5; } return t0 && t0.apply(this, arguments); };
  Object.assign(A, { variantes: Q3, NOM });
})();
