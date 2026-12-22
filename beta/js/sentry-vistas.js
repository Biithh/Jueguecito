'use strict';
// =============================================================== Sentry y The Void (beta): ficha en el juego y efectos
// La ficha es la de sentry-ficha.js. Los efectos siguen los de la arena original (media luna dorada, tentáculos, eclipse, singularidad de siete brazos).
// Lo que se suma con luz es poco: sobre suelos claros la luz sumada se queda en blanco. Todo sale de z.t, z.seed y game.t: el invitado lo ve igual.
const Sombras = (() => {
  const { V, J, luz, cinta, curva, trazo, chispas, estrella, pocos, sat, sua, sal, sd, T } = Nuevas, { sin, cos, PI, min, max, hypot, atan2, exp } = Math;
  const TINTA = '#070511', LILA = '#b994ff', ORO = '#ffdc80', vacio = Q => Q.ktF === 'void' && Q.ktFT > 0;
  const bajo = fn => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = m; };
  // ---------------------------------------------------------------- ficha: mira a +Y y usa los gestos de la arena (puñetazo por lados, brazos adelante, capa que cede al viento)
  const capa = new WeakMap();
  function deriva(q, t) {   // cuánto se mueve de lado respecto a donde mira (-1 a 1), suavizado
    let c = capa.get(q); if (!c) { c = { x: q.x, y: q.y, t, d: 0, v: 0 }; capa.set(q, c); }
    const dt = t - c.t; if (dt > .002 || dt < 0) { const vx = (q.x - c.x) / max(.002, dt), vy = (q.y - c.y) / max(.002, dt), ok = dt > 0 && dt < .2, a = q.angle || 0, k = 1 - exp(-max(0, dt) * 9), s = v => max(-1, min(1, v / 240));
      c.d += ((ok ? s(vx * sin(a) - vy * cos(a)) : 0) - c.d) * k; c.v += ((ok ? sat(hypot(vx, vy) / 240) : 0) - c.v) * k; c.x = q.x; c.y = q.y; c.t = t; }
    return c;
  }
  Figuras.add('sentry', null, { body(o, t, rc) {
    const q = o.pl && o.pl.c ? o.pl : null, A = q && q.anim, p = A ? (game.t - A.s) / A.d : -1, c = q ? deriva(q, t) : { d: 0, v: 0 }, vuela = q && q.nuK === 'sevuelo';
    Sentry.draw(ctx, 0, 0, PI / 2, t, { void: q ? vacio(q) : false, side: q && q.swing < 0 ? -1 : 1, punch: sin(PI * sat(rc)), cast: vuela ? 1 : p > 0 && p < 1 ? sin(PI * p) : 0, drift: c.d, speed: vuela ? 2.2 : c.v });
  } });
  // ---------------------------------------------------------------- lo que lleva alrededor (en la capa del suelo, para no tapar a nadie)
  let charco = null;
  function noche() { if (!charco) { charco = document.createElement('canvas'); charco.width = charco.height = 256; const g = charco.getContext('2d'), h = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [u, a] of [[0, .62], [.45, .52], [.75, .24], [1, 0]]) h.addColorStop(u, `rgba(8,1,31,${a})`); g.fillStyle = h; g.fillRect(0, 0, 256, 256); } return charco; }
  let palido = null;
  function halo() { if (!palido) { palido = document.createElement('canvas'); palido.width = palido.height = 128; const g = palido.getContext('2d'), h = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [u, a] of [[0, .95], [.5, .8], [.72, .34], [1, 0]]) h.addColorStop(u, `rgba(203,194,255,${a})`); g.fillStyle = h; g.fillRect(0, 0, 128, 128); } return palido; }
  function suelo(Q, cx, cy) {
    if (Q.dead) return; const g = ctx, t = game.t, v = vacio(Q), n = pocos() ? 7 : 14; g.save(); g.translate(Q.x - cx, Q.y - cy); g.lineCap = g.lineJoin = 'round';
    if (v) {
      const e = sua((Q.ktFM - Q.ktFT) / .6) * sua(Q.ktFT / .5), R = 440 * e; g.globalAlpha = e; g.drawImage(noche(), -R, -R, R * 2, R * 2);
      g.globalAlpha = e * (.86 + .1 * sin(t * 4)); g.drawImage(halo(), -47, -47, 94, 94); g.globalAlpha = e; luz(0, 0, 74, '150,110,255', .45 * e);
      // siete tentáculos que nacen de la espalda y se retuercen
      const N = pocos() ? 5 : 7, B = []; for (let i = 0; i < N; i++) { const a = Q.angle + PI + (i - (N - 1) / 2) * .5 + .16 * sin(t * 2 + i), l = (62 + 14 * sin(t * 3 + i * 1.7)) * e, b = (i % 2 ? 1 : -1) * (.45 + .3 * sin(t * 2.4 + i * 2)); B.push(curva(cos(a) * 8, sin(a) * 8, cos(a + b) * l * .7, sin(a + b) * l * .7, cos(a - b * .5) * l, sin(a - b * .5) * l, 9)); }
      for (const p of B) cinta(p, u => 13 * (1 - u) + .8, null, '#8f7fd0', 2.6); for (const p of B) cinta(p, u => 13 * (1 - u) + .6, TINTA);
    } else luz(0, 0, 52 + 4 * sin(t * 3), '255,206,110', .34);
    g.rotate(t * .7); g.fillStyle = v ? LILA : '#ffe39a';
    for (let i = 0; i < n; i++) { const a = T * i / n, d = 30 + 6 * sin(t * 4 + i); g.globalAlpha = .85; g.beginPath(); g.arc(cos(a) * d, sin(a) * d, .9 + (i % 3) * .35, 0, T); g.fill(); }
    g.restore();
  }
  // ---------------------------------------------------------------- piezas
  function rayos(n, r0, r1, w, c, al, s) { const g = ctx; g.globalAlpha = al; g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = T * (i + .5 * sd(s + i)) / n, l = r0 + (r1 - r0) * (.62 + .38 * sd(s * 3 + i * 7)), h = w * (.6 + .6 * sd(s + i * 5)) / 2, x = cos(a), y = sin(a), m = r0 + (l - r0) * .3; g.moveTo(x * r0, y * r0); g.lineTo(x * m - y * h, y * m + x * h); g.lineTo(x * l, y * l); g.lineTo(x * m + y * h, y * m - x * h); g.closePath(); } g.fill(); g.globalAlpha = 1; }
  function aro(r, k, c, dentro) {   // la onda de la arena: borde grueso, filo claro por dentro y 24 muescas
    if (k <= 0 || r < 3) return; const g = ctx; g.globalAlpha = k; g.strokeStyle = c; g.lineWidth = 2 + 6 * k; g.beginPath(); g.arc(0, 0, r, 0, T); g.stroke();
    g.strokeStyle = dentro; g.lineWidth = 1.7; g.beginPath(); g.arc(0, 0, r * .91, 0, T); g.stroke();
    g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 24; i++) { const a = T * i / 24, x = cos(a), y = sin(a), l = i % 2 ? 7 : 12; g.moveTo(x * r * .84, y * r * .84); g.lineTo(x * (r + l), y * (r + l)); } g.stroke(); g.globalAlpha = 1;
  }
  // ---------------------------------------------------------------- Puño solar: media luna que se adelanta con el puño que golpea
  const LUNA = new Path2D('M-35 -14Q95 -2 117 -50Q76 18 2 14L21 3Z'), LUNA2 = new Path2D('M-10 3Q64 2 103 -37Q72 3 22 9Z');
  V.sepuno = { a(z, t, f) {
    const g = ctx, k = 1 - f, s = z.v < 0 ? -1 : 1, E = z.r / 160; g.rotate(z.a); g.translate(12 + 24 * sal(f), s * -13); g.scale(E * (.9 + .25 * f), -s * E * 1.1); luz(4, 0, 58, '255,196,92', .5 * k);
    g.globalAlpha = k; g.fillStyle = '#ffb12e'; g.strokeStyle = '#8a4310'; g.lineWidth = 2.4; g.fill(LUNA); g.stroke(LUNA); g.fillStyle = '#fff6cf'; g.fill(LUNA2); g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) trazo([20 + i * 16, 18 - i * 15, 74 + i * 14 + 26 * f, 10 - i * 17], 3.4 * k, i % 2 ? '#ffdc80' : '#fffbea', k * .9);
  } };
  NV.paint.shape('sesol', () => {
    const w = 1 + .08 * sin(game.t * 30); luz(0, 0, 21, '255,190,84', .7); cinta([-27, 0, -13, 0, 0, 0, 5, 0], u => 11 * sin(PI * min(1, .12 + u * .62)), '#f9a23c'); cinta([-17, 0, -7, 0, 3, 0], u => 6.4 * u + .5, '#ffe9a6');
    ctx.save(); ctx.scale(w, w); estrella(7.4, 4.2, 6, '#fffaef', '#c56a1b', 1.1, game.t * 7); ctx.restore();
  });
  // ---------------------------------------------------------------- estela del vuelo (0) y del paso (1)
  V.seestela = { s(z, t, f) {
    const L = z.len, k = 1 - f * sua(f * 1.2), q = z.v ? sal(t / .1) : min(1, t / .18), N = 8, g = ctx; if (L < 6) return; g.rotate(z.a); const P0 = d => { const p = []; for (let i = 0; i <= N; i++) { const u = i / N; p.push(L * q * u, d * sin(u * 7 + z.seed) * sin(PI * u)); } return p; };
    if (z.v) { cinta(P0(5), u => 40 * k * (.25 + .75 * sin(PI * min(1, u * .9 + .08))), TINTA, LILA, 2.4); for (let i = 0; i < 7; i++) { const u = (i + .6) / 7.2, s = i % 2 ? 1 : -1, x = L * q * u; cinta(curva(x, 0, x - 12, s * 20 * (.5 + f), x - 34, s * (22 + 16 * f), 5), v => 9 * k * (1 - v), TINTA, '#7a68c4', 1.4); } }
    else { cinta(P0(0), u => 46 * k * (.12 + .88 * u), '#f28a2e'); cinta(P0(0), u => 31 * k * (.12 + .88 * u), '#ffcf5e'); cinta(P0(0), u => 13 * k * (.1 + .9 * u), '#fffbe6'); for (const s of [-1, 1]) trazo([0, s * 24, L * q, s * 15], 3 * k, ORO, k); luz(L * q, 0, 60, '255,186,84', .5 * k); }
  }, a(z, t) { const q = min(1, t / (z.v ? .1 : .18)); ctx.rotate(z.a); ctx.translate(z.len * q, 0); chispas(z.v ? 12 : 16, z.seed, t, .45, 260, z.v ? LILA : '#ffc24a', PI, 1); } };
  J.sevuelo = { mueve(dt) { const v = P.seL / P.nuL; Nuevas.anda(cos(P.seA) * v * dt, sin(P.seA) * v * dt); P.hurtCd = max(P.hurtCd || 0, .2); return true; },
    fin() { pushOutWalls(P); Nuevas.zona('seonda', P.x, P.y, P.evoAb ? 100 : 72, .42, { v: 0 }); if (P.evoAb) for (const e of NV.foes(P.x, P.y, 100)) NV.hurt(e, 60, { kb: 24 }); } };
  V.seonda = { a(z, t, f) { const k = 1 - f, r = z.r * (1 - k * k * k); if (z.v) { aro(r, k, LILA, '#efe6ff'); luz(0, 0, r, '150,96,255', .35 * k); } else { aro(r, k, '#ffb638', '#fffae3'); luz(0, 0, r, '255,190,90', .3 * k); } chispas(z.r > 120 ? 28 : 14, z.seed, t, .55, z.r * 3, z.v ? LILA : '#ffc24a'); } };
  // ---------------------------------------------------------------- Supernova
  V.sesuper = {
    s(z, t, f) { const R = z.r, k = 1 - f, g = ctx; luz(0, 0, R * .8 * sal(t / .2), '255,168,64', .6 * k); g.globalAlpha = .3 * k; g.fillStyle = '#5b2a08'; g.beginPath(); g.arc(0, 0, R * .5 * sal(t / .2), 0, T); g.fill(); g.globalAlpha = 1; },
    a(z, t, f) {
      const R = z.r, k = 1 - sat(t / .62), e = sal(t / .3), n = pocos() ? 14 : 22; if (k > 0) {
        rayos(n, R * .16, R * 1.04 * e, 24 * k, '#f28a2e', .85 * k, z.seed); rayos(n, R * .14, R * .94 * e, 14 * k, '#ffce5c', .95 * k, z.seed); rayos(12, R * .1, R * .66 * e, 9 * k, '#fffbe2', k, z.seed + 3);
        const c = 1 - sat(t / .24); if (c > 0) { ctx.globalAlpha = c; estrella(R * .42 * sal(t / .1), R * .25 * sal(t / .1), 12, '#fff6cf', '#f9a23c', 3, z.seed); ctx.globalAlpha = 1; }
        aro(R * (1 - (1 - e) * .8), k, '#ffb638', '#fffae3'); const k2 = 1 - sat(t / .4); aro(R * .82 * sal(t / .38), k2 * .8, '#ffe9a6', '#ffffff');
      }
      chispas(26, z.seed, t, .7, R * 3.4, '#ffc24a');
    } };
  // ---------------------------------------------------------------- The Void aparece: el eclipse
  V.seeclipse = {
    s(z, t, f) { const g = ctx, k = 1 - f, r = 34 + z.r * 1.9 * sal(f * 1.1); g.globalAlpha = k; g.fillStyle = 'rgba(9,5,31,.78)'; g.beginPath(); g.arc(0, 0, r, 0, T); g.fill(); g.strokeStyle = '#f3e7ff'; g.lineWidth = 5 * k + .5; g.stroke(); g.strokeStyle = LILA; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * .88, 0, T); g.stroke(); g.globalAlpha = 1; },
    a(z, t, f) {
      const k = 1 - sat(t / .75), n = pocos() ? 9 : 15; if (k > 0) { const e = sal(t / .26), B = []; for (let i = 0; i < n; i++) { const a = T * (i + .4 * sd(z.seed + i)) / n, d = z.r * (.62 + .42 * sd(z.seed + i * 3)) * e, b = (i % 2 ? .7 : -.55) * (1 + t); B.push(curva(cos(a) * 10, sin(a) * 10, cos(a + b) * d * .6, sin(a + b) * d * .6, cos(a + b * .3) * d, sin(a + b * .3) * d, 9)); }
        ctx.globalAlpha = sat(k * 1.6); for (const p of B) cinta(p, u => 25 * k * (1 - u) + .8, null, '#a48af0', 3); for (const p of B) cinta(p, u => 25 * k * (1 - u) + .6, TINTA); ctx.globalAlpha = 1; }
      chispas(40, z.seed, t, .8, 620, LILA);
    } };
  // ---------------------------------------------------------------- tentáculos: siguen a The Void y a su presa
  const presa = new WeakMap();
  function tentaculo(e, largo, lado) { const z = Nuevas.zona('setent', P.x, P.y, 16, .3, { sigue: 1, mv: 1, v: lado, a: e ? atan2(e.y - P.y, e.x - P.x) : P.angle, len: e ? hypot(e.x - P.x, e.y - P.y) : largo }); if (e) presa.set(z, e); return z; }
  V.setent = {
    p(z) { const e = presa.get(z); if (e && !e.dead) { z.a = atan2(e.y - P.y, e.x - P.x); z.len = hypot(e.x - P.x, e.y - P.y); } },
    a(z, t, f) {
      const L = z.len * min(1, t / .055), k = 1 - f, s = (z.seed % 2 ? 1 : -1), g = ctx, am = min(78, z.len * .32) * k, n = 14, p = []; if (L < 4) return; g.rotate(z.a);
      for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; p.push(3 * v * u * u * L * .62 + u * u * u * L + 3 * v * v * u * L * .4, s * (3 * v * v * u * -am + 3 * v * u * u * am * .82) - v * z.v * 9); }
      g.globalAlpha = sat(k * 2.2); cinta(p, u => (17 - 11 * u) * (.4 + .6 * k), TINTA, '#c4abff', 2.4); g.globalAlpha *= .8; trazo(p.slice(0, 2 * n - 4), 1.5, '#4d4080'); g.globalAlpha = sat(k * 2.2);
      g.save(); g.translate(p[2 * n], p[2 * n + 1]); luz(0, 0, 30, '170,120,255', .8 * k); for (let i = -1; i <= 1; i++) { g.save(); g.rotate(i * (.55 + .5 * f)); cinta([-5, 0, 6, i * 2, 17, i * -3], u => 7 * (1 - u) + .3, TINTA, '#c4abff', 1.5); g.restore(); } g.restore(); g.globalAlpha = 1;
    } };
  // ---------------------------------------------------------------- Singularidad: siete brazos que giran, atrae y estalla
  V.sepozo = {
    p(z, dt) {
      z.tk = (z.tk === undefined ? .1 : z.tk) - dt; const golpe = z.tk <= 0; if (golpe) z.tk += .3;
      for (const e of NV.foes(z.x, z.y, z.r)) { const d = hypot(e.x - z.x, e.y - z.y) || 1; if (!Nuevas.grande(e) && d > 8) Nuevas.arrastra(e, z.x, z.y, min(1, dt * 250 / d)); if (golpe) NV.hurt(e, 14, { kb: 0 }, z.x, z.y); }
    },
    fin(z) { Nuevas.zona('seonda', z.x, z.y, z.r, .55, { v: 1 }); for (const e of NV.foes(z.x, z.y, z.r)) NV.hurt(e, 95, { kb: 60 }, z.x, z.y); game.shake = max(game.shake, 8); sfx('sepozofin'); },
    s(z, t) {
      const g = ctx, e = min(1, t * 5, (z.life - t) * 7), R = z.r * max(.02, e); luz(0, 0, R * 1.1, '110,52,230', .6); g.save(); g.rotate(t * 2.9);
      const B = []; for (let j = 0; j < 7; j++) { const a = T * j / 7; B.push(curva(cos(a) * R * .2, sin(a) * R * .2, cos(a + .75) * R * .72, sin(a + .75) * R * .72, cos(a + 1.75) * R, sin(a + 1.75) * R, 10)); }
      for (const p of B) cinta(p, u => R * .36 * (1 - u) * (.35 + .65 * (1 - u)) + .8, null, '#a276dc', 3); for (const p of B) cinta(p, u => R * .36 * (1 - u) * (.35 + .65 * (1 - u)) + .5, TINTA); g.restore();
      const n = pocos() ? 10 : 22; g.fillStyle = '#d9c2ff'; for (let i = 0; i < n; i++) { const u = (t * (.7 + .5 * sd(i)) + sd(i * 3)) % 1, d = R * (1 - u * .82), a = T * sd(i * 7) + u * 4 + t * 1.4; g.globalAlpha = sin(PI * u) * .9; g.beginPath(); g.arc(cos(a) * d, sin(a) * d, 2.2 * (1 - u) + .6, 0, T); g.fill(); } g.globalAlpha = 1;
      const h = R * .235 * (1 + .04 * sin(t * 18)); g.fillStyle = '#04030b'; g.beginPath(); g.arc(0, 0, h, 0, T); g.fill(); g.strokeStyle = '#e3cfff'; g.lineWidth = 3; g.stroke(); g.strokeStyle = LILA; g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, h * 1.24, 0, T); g.stroke();
    } };
  // mientras es The Void, la C es la Singularidad (y el clic derecho se llama Paso umbrío)
  Escena.modes.sentry = { name: 'Singularidad', cd: 6, color: LILA, key: 'ktFT', ab: 'Paso umbrío', iconos: ['wing', 'moon', 'void'], action: () => SentryKit.singularidad() };
  AIX.sentry.iconos = ['speed', 'moon', 'sun'];
  // sonidos: los barridos de la arena
  Object.assign(SFX_EXTRA, {
    sepuno(a) { tone(a, 'triangle', 335, 69, .15, .07); noiseBurst(a, .05, .05, 'bandpass', 1500); }, setent(a) { tone(a, 'triangle', 170, 38, .22, .09); noiseBurst(a, .1, .035, 'bandpass', 700); },
    sevuelo(a) { tone(a, 'sine', 100, 550, .28, .08); noiseBurst(a, .3, .08, 'bandpass', 900); }, sepaso(a) { tone(a, 'sine', 370, 40, .28, .09); noiseBurst(a, .22, .05, 'lowpass', 600); },
    sesuper(a) { tone(a, 'triangle', 145, 32, .65, .16); tone(a, 'sine', 620, 180, .4, .05); noiseBurst(a, .5, .13, 'lowpass', 1300); }, sepozo(a) { tone(a, 'sine', 100, 30, 1.2, .14); noiseBurst(a, 1.1, .05, 'lowpass', 420, 0, .3); },
    sepozofin(a) { tone(a, 'sine', 144, 37, .4, .15); noiseBurst(a, .35, .11, 'lowpass', 800); }, sevoid(a) { tone(a, 'triangle', 520, 25, 1.1, .14); tone(a, 'sine', 80, 40, 1.6, .13); noiseBurst(a, .9, .08, 'lowpass', 500, 0, .1); }, sefin(a) { tone(a, 'sine', 115, 680, .5, .08); },
  });
  return { suelo, tentaculo, vacio };
})();
