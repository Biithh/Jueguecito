'use strict';
// =============================================================== El Creador: «Puños de Broly» (Dragon Ball Super: Broly), su cuarta arma (26-12-2026, beta). El resto del personaje: yo.js
// Básico: tres puñetazos y un remate que hunde el suelo. Pegar llena la Furia (P.yoFu, 0-100): cuanta más, más rápido pega, y al tope el remate suelta una ola de ki.
// Clic derecho: agarra a uno por la pierna y lo estampa a un lado y a otro, como hace Broly con Goku; a los jefes, que no se dejan levantar, los muele a golpes.
// Ulti (Q y clic derecho): Súper Saiyan legendario. Ruge, salta de enemigo en enemigo rajando la realidad y de un último puñetazo la rompe en pedazos, como en la película.
(() => {
  const N_ = Nuevas, { V, J, zona, vivos, da, luego, tiembla, luz, sombra, cinta, trazo, chispazo, chispas, vuelan, polvo, grietas, lugar, sat, sua, sal, sd, T, estado, anda, grande, pocos } = N_;
  const { luna, ritmo, alcance, golpea, puñetazo, hoja, aura, camina, add } = Variantes, { N, rueda, disco, elip, dice, suena } = TA, { heal } = KT, { sin, cos, PI, min, max, hypot, atan2, floor, abs } = Math, A = AIX.yo;
  const KI = ['#0b4a16', '#4dff3e', '#e4ffc4'], RG = '96,255,84', LLAMA = ['#0a5a1c', '#35e23a', '#b6ff5a', '#fbffe2'], lleno = () => (P.yoFu || 0) >= 100;
  const sinDaño = s => { P.hurtCd = max(P.hurtCd || 0, s); }, con = (q, fn) => { const g = ctx; g.save(); g.globalAlpha *= sat(q); fn(); g.restore(); };
  function furia(n) { P.yoFu = min(100, (P.yoFu || 0) + n * (P.yoKa ? 1.5 : 1)); P._ypF = 3; }
  let bola; const energia = (R, f, s, al) => { bola = bola || Volumen.humo('#0a5a1c', '#3fe83a', '#f2ffd0'); Volumen.pon('energia', bola, .04 + f * .9, 0, 0, R, s, al); };

  // ============================================================== puñetazos
  V.ypugolpe = { a(z, t, f) {   // n 2: remate · h: con la furia al tope
    const m = z.n > 1 ? 1.75 : 1.08; puñetazo(z, t, f, KI, m, q => { luz(0, 0, 40 * m, RG, .7 * q); if (z.n > 1 || z.h) chispas(z.n > 1 ? 12 : 4, z.seed, t, z.life, 360, '#b6ff5a', 0, 1.1); });
  } };
  V.ypuhunde = { s(z, t, f) { grietas(z.r, z.seed, sat((1 - f) * 2.4), '#7dff5a', sat(1 - f * 2.2)); polvo(z.r * .9, z.seed, t, min(.75, z.life), '#b7a88c'); }, a(z, t) { if (t > .5) return; const q = 1 - t * 2, v = 1 - t / .2; if (v > 0) { luz(0, 0, z.r * 1.1, RG, .6 * v); Luces.onda(0, 0, z.r * (.35 + .6 * sal(1 - v)), 16 * v, '#8dff5a', v); } vuelan(pocos() ? 5 : 9, z.seed, t, .5, 420, (i, x, y, u) => { const h = 34 * sin(PI * u); lugar(x, y - h, u * 7 + i, 1, () => rueda([[-5, -3], [1, -6], [6, 0], [2, 5], [-4, 4]].map(([a, b]) => [a * (1.1 - u * .6), b * (1.1 - u * .6)]), i % 2 ? '#6d6557' : '#8b8271', N, 1.4)); }); } };
  V.ypuola = { a(z, t, f) {   // la ola de ki del remate con la furia al tope: una media luna de energía que sale despedida
    const q = 1 - sua((f - .45) / .55), D = 40 + (z.r - 60) * sal(f * 1.3), H = 34 + 58 * sal(f * 1.4); ctx.rotate(z.a); con(q, () => { luz(D, 0, H * 1.5, RG, .7); lugar(D - H * .75, 0, 0, 1, () => { luna(H + 2, -1.15, 1.15, 30 * (1 - f * .5), KI[0]); luna(H, -1.08, 1.08, 23 * (1 - f * .5), KI[1]); luna(H - 1, -.9, .9, 11 * (1 - f * .5), KI[2]); }); }); chispas(10, z.seed, t, z.life, 520, '#b6ff5a', 0, .7);
  } };
  A.punos = () => {
    if (P.nuK) return false; const F = (P.yoFu || 0) / 100; if (!ritmo(.24, 1.02 + .24 * F)) return false; const n = P.ypC = ((P.ypC || 0) + 1) % 60, d = n % 4 === 0, R = alcance(98) * (d ? 1.18 : 1), k = 1 + .08 * (P.yoKa || 0), ola = d && lleno();
    zona('ypugolpe', P.x, P.y, R, d ? .34 : .24, { sigue: 1, v: P.swing, n: d ? 2 : 1, h: F >= 1 ? 1 : 0 }); const h = golpea(R, d ? 2.3 : 1.8, P.c.dmg * k * (d ? 2.3 : 1.15), { kb: d ? 78 : 14, stun: d ? .3 : 0 }); if (h.length) furia(d ? 9 : 5);
    if (d) { tiembla(h.length ? 6 : 3); const x = P.x + cos(P.angle) * R * .8, y = P.y + sin(P.angle) * R * .8; if (h.length) zona('ypuhunde', x, y, 58, .9); if (ola) { P.yoFu = 65; zona('ypuola', P.x, P.y, 235, .42); golpea(235, 1.7, P.c.dmg * k * 1.7, { kb: 60 }); sfx('ypuki'); } } sfx(d ? 'ypufuerte' : 'ypugolpe'); return true;
  };

  // ============================================================== clic derecho: agarrar y estampar
  const PASO = .29, VECES = () => P.evoAb ? 6 : 4, lado = k => k % 2 ? -1 : 1, desde = k => k ? -1.32 * lado(k) : 0;
  const barrido = (k, u) => { const w = sat(u) ** 1.75; return [desde(k) + (1.32 * lado(k) - desde(k)) * w, sin(PI * sat(u) ** 1.35)]; };   // [ángulo respecto a él, altura]
  V.ypulleva = { pos(z, t, f) { z.alto = 58 * barrido(z.n, f)[1]; z.gira = 1.1; }, a(z, t, f) { if (f > .15) { const g = ctx, y = -(z.alto || 0); con((f - .1) * .7, () => { luz(0, y, 40, RG, .4); }); } } };
  V.ypusurco = { a(z, t, f) { const s = z.n < 0 ? -1 : 1, q = 1 - f; ctx.rotate(z.a); con(q, () => { luna(z.r, -1.25 * s, 1.3 * s, 26 * q, 'rgba(228,255,196,.55)'); luna(z.r - 3, -.5 * s, 1.3 * s, 14 * q, KI[1]); }); } };   // el aire del estampado
  V.ypulanza = {   // el que sale volando: va chocando con los demás y acaba en el suelo
    pos(z, t, f) { z.alto = 26 * sin(PI * sat(f)); z.gira = 2; },
    p(z, dt, e) { if (!e || e.dead) return; const v = z.len / z.life * dt, x = e.x + cos(z.a) * v, y = e.y + sin(z.a) * v; if (!obstacleAt(x, y)) { e.x = x; e.y = y; } else z.life = min(z.life, z.t + .02); e.stun = max(e.stun || 0, .3); for (const o of vivos(e.x, e.y, 46 + e.r)) if (o !== e && Variantes.una(z, o)) da(o, 60, { kb: 60, stun: .3 }, e.x, e.y); },
    fin(z, e) { const x = z.x, y = z.y; zona('ypuhunde', x, y, 104, 1.3); tiembla(11); sfx('ypuestampa'); for (const o of vivos(x, y, 112)) da(o, o === e ? 95 : 60, { kb: 60, stun: .5 }, x, y); },
    a(z, t, f) { const y = -(z.alto || 0); ctx.rotate(0); con(1 - f * .5, () => lugar(0, y, z.a, 1, () => { cinta([-90, 0, -45, 0, 0, 0], u => 30 * u, 'rgba(120,255,96,.4)'); cinta([-70, 0, -35, 0, 0, 0], u => 14 * u, 'rgba(240,255,214,.7)'); })); }
  };
  const suelta = () => { P._ypE = null; P.ypG = 0; };
  function aPlomo() { const x = P.x + cos(P.angle) * 40, y = P.y + sin(P.angle) * 40; P.vaT = game.t; P.vaD = .34; zona('ypugolpe', P.x, P.y, 100, .34, { sigue: 1, v: 1, n: 2 }); zona('ypuhunde', x, y, 128, 1.3); for (const e of vivos(x, y, 132)) da(e, 120, { kb: 70, stun: .5 }, x, y); tiembla(9); sfx('ypuestampa'); furia(15); }
  function impacto(k) {   // toca el suelo por el lado k
    const e = P._ypE, a = P.ypA + 1.32 * lado(k), x = P.x + cos(a) * 66, y = P.y + sin(a) * 66; zona('ypuhunde', x, y, 84, 1.2); zona('ypusurco', P.x, P.y, 82, .26, { a: P.ypA, n: lado(k) }); tiembla(7); sfx('ypuestampa'); furia(8);
    for (const o of vivos(x, y, 94)) if (o !== e) da(o, 50, { kb: 50, stun: .35 }, x, y); if (e && !e.dead) da(e, 58, {}, x, y);
  }
  J.ypuag = {
    mueve(dt) { P.angle = P.ypA; if (!P.ypG && !P.ypB) anda(cos(P.ypA) * 940 * dt, sin(P.ypA) * 940 * dt); },
    p(dt, t) {
      if (!P.yoW || P.yoW !== 3) { P.nuL = 0; return; }
      if (P.ypB) { const n = floor((t - P.ypB) / .085), e = P._ypE; if (n !== P._ypK) { P._ypK = n; if (e && !e.dead) { P.ypA = atan2(e.y - P.y, e.x - P.x); const u = n >= 9; P.swing = -(P.swing || 1); P.vaT = game.t; P.vaD = u ? .34 : .13; zona('ypugolpe', P.x, P.y, 92, u ? .34 : .16, { a: P.ypA, sigue: 1, v: P.swing, n: u ? 2 : 1, h: 1 }); da(e, u ? 90 : P.evoAb ? 40 : 30, { kb: 6 }, P.x, P.y); for (const o of vivos(e.x, e.y, 70 + e.r)) if (o !== e) da(o, u ? 60 : 14, { kb: 20 }, P.x, P.y); tiembla(u ? 10 : 3); sfx(u ? 'ypuestampa' : 'ypugolpe'); furia(3); if (u) zona('ypuhunde', e.x, e.y, 110, 1.2); } } return; }
      if (!P.ypG) {   // la carga: el primero que tenga delante
        const x = P.x + cos(P.ypA) * 30, y = P.y + sin(P.ypA) * 30, e = vivos(x, y, 46).sort((p, q) => hypot(p.x - x, p.y - y) - hypot(q.x - x, q.y - y))[0];
        if (e) { P._ypE = e; P._ypK = -1; if (grande(e) || e.vsQ) { P.ypB = t; P.nuL = t + 1.08; } else { P.ypG = t; P.nuL = t + VECES() * PASO + .12; P.nuAlt = max(P.nuAlt || 0, .1); } sfx('ypuagarra'); }
        else if (t > .2) { P.nuL = t; aPlomo(); } return;
      }
      let e = P._ypE; const u = (t - P.ypG) / PASO, k = floor(u), M = VECES();
      if (!e || e.dead) { e = P._ypE = vivos(P.x, P.y, 150).filter(o => !grande(o) && !o.vsQ)[0] || null; if (!e) { P.nuL = t; if (k < M) aPlomo(); return; } P._ypZ = 0; }
      if (k !== P._ypK) { if (k > 0) impacto(k - 1); P._ypK = k; if (k >= M) { P.nuL = t + .16; if (e && !e.dead) { const L = max(30, rayClip(P.x, P.y, P.ypA, 330) - 20); e.x = P.x + cos(P.ypA) * 40; e.y = P.y + sin(P.ypA) * 40; P.vaT = game.t; P.vaD = .34; P.swing = 1; zona('ypulanza', e.x, e.y, 40, .12 + L / 1100, { mv: 1, a: P.ypA, len: L }, e); sfx('ypufuerte'); } P._ypE = null; P.ypG = 0; P.ypB = 0; P.nuL = t + .01; return; } zona('ypulleva', e.x, e.y, 30, PASO, { mv: 1, n: k }, e); }
      const [w, h] = barrido(k, u - k), a = P.ypA + w, d = 42 + min(34, e.r) - 12 * h; e.x = P.x + cos(a) * d; e.y = P.y + sin(a) * d; e.stun = max(e.stun || 0, .25);
    },
    fin() { const e = P._ypE; if (e && !e.dead && obstacleAt(e.x, e.y)) { e.x = P.x + cos(P.ypA) * 30; e.y = P.y + sin(P.ypA) * 30; if (obstacleAt(e.x, e.y)) { e.x = P.x; e.y = P.y; } } suelta(); P.ypB = 0; }
  };
  A.agarra = () => { if (P.nuK) return; suelta(); P.ypB = 0; P._ypK = -1; estado('ypuag', 3, { ypA: P.angle }); sinDaño(.3); zona('ypucarrera', P.x, P.y, 24, .3, { sigue: 1 }); sfx('dash'); };
  V.ypucarrera = { a(z, t, f) { ctx.rotate(z.a); con(1 - f, () => { luz(-10, 0, 60, RG, .5); for (const v of [-13, 0, 13]) cinta([-74 + abs(v), v, -30, v, 6, v * .6], u => (v ? 6 : 11) * u, v ? KI[1] : KI[2]); }); } };

  // ============================================================== la ulti: Súper Saiyan legendario
  const DUR = 6, SALE = .62, PEGA = 1.02, CADA = .3, GOLPES = 11, COGE = PEGA + GOLPES * CADA + .06, ROMPE = COGE + .5;
  A.punosUlti = pega => {
    const mata = (x, y, r, d, kb, no) => { for (const e of vivos(x, y, r)) if (e !== no) pega(e, d, kb, x, y); };
    function salta(n) {
      const L = vivos(P.x, P.y, 540); if (!L.length) { P.ypV = 1; return; } P.ypV = 0; const m = KT.aimAt(540); let e = null, mejor = 1e9;
      for (const o of L) { const q = .6 * hypot(o.x - m.x, o.y - m.y) + .4 * hypot(o.x - P.x, o.y - P.y) + (o === P._ypU && L.length > 1 ? 420 : 0) + 90 * Math.random() - (grande(o) ? 160 : 0); if (q < mejor) { mejor = q; e = o; } } P._ypU = e;
      const s = junto(e, e.r + P.r + 8), x0 = P.x, y0 = P.y; if (s) { P.x = s[0]; P.y = s[1]; } const a = P.ypA = P.angle = atan2(e.y - P.y, e.x - P.x); zona('ypusalto', P.x, P.y, 40, .34, { x0, y0 });
      P.swing = -(P.swing || 1); P.vaT = game.t; P.vaD = .26; zona('ypugolpe', P.x, P.y, 104, .3, { a, v: P.swing, n: 2, h: 1 }); const x = e.x + cos(a) * 12, y = e.y + sin(a) * 12; zona('ypupum', x, y, 96, .36, { a, n: 1 }); if (!zones.some(z => z.k === 'ypuraja' && z.o === P && hypot(z.x - x, z.y - y) < 66)) zona('ypuraja', x, y, 74 + 7 * (n % 4), max(.4, ROMPE - (game.t - P.nuT) + .02), { n: n % 3 }); if (n % 2 === 0) zona('ypuhunde', x, y, 100, 1.4);
      pega(e, 130, 75, P.x, P.y); if (!grande(e)) e.stun = max(e.stun || 0, .5); mata(x, y, 104, 45, 50, e); tiembla(9); sfx('ypufuerte'); sfx('ypuraja' + n % 3);
      if (n % 2) { const B = vivos(P.x, P.y, 420); for (let i = 0; i < 3; i++) { const o = B[floor(Math.random() * B.length)], b = T * Math.random(), X = o ? o.x : P.x + cos(b) * 200, Y = o ? o.y : P.y + sin(b) * 200; zona('ypubola', X, Y, 66, .42 + .07 * i, { x0: P.x, y0: P.y }); } sfx('ypuki'); }
    }
    V.ypubola.fin = z => { zona('ypupum', z.x, z.y, 66, .34); mata(z.x, z.y, 74, 40, 30); tiembla(4); };
    J.ypuss.p = (dt, t) => {
      if (t >= SALE && P.ypN < 0) { P.ypN = 0; mata(P.x, P.y, 262, 70, 110); tiembla(17); }
      const n = floor((t - PEGA) / CADA); if (n >= 0 && n < GOLPES && n + 1 !== P.ypN) { P.ypN = n + 1; salta(n); }
      if (t >= COGE && P.ypN < 90) { P.ypN = 90; P.ypA = P.angle; P.ypV = 0; zona('ypucoge', P.x, P.y, 60, ROMPE - COGE, { sigue: 1 }); sfx('ypucarga'); sinDaño(1.2); }
      if (t >= ROMPE && P.ypN < 99) { P.ypN = 99; P.vaT = game.t; P.vaD = .6; P.swing = 1; const a = P.ypA, x = P.x + cos(a) * 60, y = P.y + sin(a) * 60; zona('ypugolpe', P.x, P.y, 120, .4, { a, v: 1, n: 2, h: 1 }); zona('ypurompe', x, y, 460, 1.75, { a }); zona('ypuhunde', x, y, 190, 2); tiembla(20); sfx('ypuvidrio'); luego(HIELA, () => { mata(x, y, 460, 112, 120); tiembla(16); sfx('explosion'); }); }
    };
    return () => {
      Object.assign(P, { ypN: -1, ypV: 0, ypA: P.angle }); estado('ypuss', DUR); if (!P.yoCu) { P.yoCu = 1; P.cuero += .5; } sinDaño(1); P.yoFu = 100; P._ypF = 6; zona('ypuruge', P.x, P.y, 260, 1.5, { sigue: 1 }); sfx('ypuruge'); luego(SALE - .1, () => { if (P.nuK === 'ypuss') dice('¡¡GRAAAAAH!!', '#b6ff5a', 26); });
    };
  };
  const HIELA = .24;
  J.ypuss = {
    mueve(dt, mx, my, t) { if (t > PEGA && t < ROMPE + .5 && !P.ypV) P.angle = P.ypA; if (P.ypV || t > ROMPE + .45) camina(dt, mx, my, 1); },
    fin() { P.nuAlt = max(P.nuAlt || 0, .3); if (P.evoUlt) heal(40); },
    bajo(Q, t) { const k = sat((t - .34) * 3) * sat((DUR - t) * 3.4); if (k < .02) return; const R = 25 + 5 * sin(t * 9) + (t < PEGA ? 10 : 0); con(k, () => { luz(0, 0, 105, RG, .4); }); aura(t * 1.5, R, k, LLAMA, 15); },
    sobre(Q, t) { if (t < SALE || t > DUR - .3) return; const n = floor(t * 9); if (n % 3) for (let i = 0; i < 2; i++) { const a = T * sd(n * 3 + i), b = a + 1 + sd(n + i); chispazo(cos(a) * 26, sin(a) * 26, cos(b) * 58, sin(b) * 58, n + i, 9, '#7dff5a', 1.7); } }
  };
  V.ypuruge = {   // el rugido: el suelo se hunde, las piedras flotan hacia arriba y sale la onda verde
    s(z, t, f) { const u = sat((t - .1) / .5); grietas(z.r * (.35 + .4 * u), z.seed, sat(t * 5) * sat((z.life - t) * 2.5), '#7dff5a', sat((z.life - t) * 1.6)); if (t > SALE) polvo(z.r * .85, z.seed, t - SALE, .85, '#b7a88c'); },
    a(z, t) {
      if (t < SALE) { const u = t / SALE; luz(0, 0, 150 * u, RG, .75 * u); con(.8 * u, () => { for (let i = 0; i < 9; i++) { const v = (t * 1.9 + sd(z.seed + i)) % 1, a = T * i / 9 + z.seed, d = 150 * (1 - v) + 22; cinta([cos(a) * (d + 34), sin(a) * (d + 34), cos(a + .1) * (d + 16), sin(a + .1) * (d + 16), cos(a + .14) * d, sin(a + .14) * d], w => 6 * w * v, i % 2 ? KI[1] : KI[2]); } }); }
      const h = t - SALE; for (let i = 0; i < (pocos() ? 5 : 9); i++) { const a = T * (i + sd(z.seed + i)) / 9, d = 46 + 120 * sd(z.seed + i * 3), v = sat((t - .1 - .2 * sd(i * 7)) / .7), c = sat((t - 1.05) / .3), y = -52 * sua(v) * (1 - c * c) * (.5 + sd(i * 11)), k = sat(v * 4) * sat((z.life - t) * 5), e = .5 + 1.1 * sd(z.seed + i * 5); if (k <= 0) continue; con(k, () => { lugar(cos(a) * d, sin(a) * d, 0, 1, () => { sombra(0, 2, 7 * e, 4 * e, .4); lugar(0, y, t * 2 + i, e, () => { rueda([[-7, -3], [-1, -7], [6, -4], [7, 2], [1, 6], [-6, 4]], '#756b5b', N, 1.5); rueda([[-5, -3], [-1, -5.4], [4, -3], [0, 0]], '#a59a86'); }); }); }); }
      if (h > 0 && h < .6) { const q = 1 - h / .6; luz(0, 0, 200, RG, .7 * q * q); const R = z.r * (.2 + .85 * sal(h * 2.4)), n = pocos() ? 20 : 54; Luces.onda(0, 0, R, 34 * q, '#8dff5a', q); for (let i = 0; i < n; i++) { const a = T * (i + .5 * sd(z.seed + i)) / n, d = R * (.74 + .3 * sd(i * 3)); Remates.llama(LLAMA, z.seed + i, .1 + .8 * sat(1 - q + .2 * sd(i)), cos(a) * d, sin(a) * d, (9 + 24 * sd(i * 5) ** 2) * (.6 + .6 * q), a + .5 * (sd(i * 9) - .5), min(1, q * 1.7), 2.9); } }
    }
  };
  V.ypusalto = { a(z, t, f) { const X = z.x0 - z.x, Y = z.y0 - z.y, q = 1 - f, L = hypot(X, Y); if (L < 30) return; con(q, () => { cinta([X, Y, X * .5, Y * .5, 0, 0], u => 34 * q * u ** .7, 'rgba(77,255,62,.4)'); cinta([X * .85, Y * .85, X * .4, Y * .4, 0, 0], u => 15 * q * u ** .7, '#e4ffc4'); }); lugar(X, Y, 0, 1, () => { luz(0, 0, 60 * q, RG, .6 * q); }); } };
  V.ypupum = {   // n 0: bola de ki que revienta · n 1: puñetazo de la ulti, que sale todo hacia delante
    a(z, t, f) {
      const q = 1 - f, u = sal(f * 2.2); luz(0, 0, z.r * (z.n ? .8 : 1.1), RG, .7 * q * q); if (!z.n) { con(q * 1.2, () => energia(z.r * (.4 + .5 * u), f, z.seed, .8)); Luces.onda(0, 0, z.r * (.3 + .75 * u), 10 * q, '#8dff5a', q); chispas(pocos() ? 5 : 9, z.seed, t, z.life, 420, '#c8ff6a'); return; }
      const s = z.seed, n = pocos() ? 6 : 11; lugar(0, 0, z.a, 1, () => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.9 + .2 * (sd(s + i) - .5), L = z.r * (.65 + .8 * sd(s + i * 3)) * u, w = (15 + 11 * sd(s + i * 5)) * q; con(1.3 * q, () => { cinta([0, 0, cos(a) * L * .5, sin(a) * L * .5, cos(a) * L, sin(a) * L], v => w * sin(PI * (.12 + .88 * v)), i % 3 ? KI[1] : KI[0]); cinta([cos(a) * L * .15, sin(a) * L * .15, cos(a) * L * .5, sin(a) * L * .5, cos(a) * L * .86, sin(a) * L * .86], v => w * .45 * sin(PI * (.12 + .88 * v)), KI[2]); }); } });
      Variantes.clava(0, 0, 46, min(1, f * 1.8), '#c8ff6a', s); chispas(pocos() ? 5 : 10, s, t, z.life, 560, '#c8ff6a', z.a, .9);
    }
  };
  V.ypubola = { a(z, t, f) { const u = f ** 1.15, x = (z.x0 - z.x) * (1 - u), y = (z.y0 - z.y) * (1 - u), h = 80 * sin(PI * u), a = atan2(z.y - z.y0, z.x - z.x0); sombra(x, y + 6, 12, 7, .35); luz(0, 0, z.r, RG, .3 * f); lugar(x, y - h, a, 1, () => { luz(0, 0, 46, RG, .9); cinta([-54, 0, -26, 0, 0, 0], v => 24 * v, 'rgba(77,255,62,.5)'); disco(0, 0, 14, KI[0]); disco(0, 0, 12, '#38e02e'); disco(-1.5, -2, 8, '#a8ff5a'); disco(-2.5, -3.4, 3.8, '#fbffe2'); }); } };
  V.ypucoge = { s(z, t, f) { luz(0, 0, 190 * (1.1 - f * .5), RG, .4 + .4 * f); grietas(110, z.seed, sat(f * 2), '#7dff5a', 1); }, a(z, t, f) { for (let i = 0; i < (pocos() ? 9 : 16); i++) { const v = (f * 1.6 + sd(z.seed + i)) % 1, a = T * i / 16 + z.seed + v * .8, d = 230 * (1 - v) ** 1.5 + 20; con(v * 1.2, () => cinta([cos(a - .1) * (d + 46), sin(a - .1) * (d + 46), cos(a) * (d + 20), sin(a) * (d + 20), cos(a + .05) * d, sin(a + .05) * d], w => 7 * w, i % 3 ? KI[1] : KI[2])); } } };

  // ------------------------------------------------------------------ el cristal de la realidad
  const VACIO = [['#2a0f6e', '#7a2bd8'], ['#0d3aa0', '#2fb4ff'], ['#0a6a3c', '#5dff7a'], ['#8a1a6a', '#ff5ab8'], ['#a35a08', '#ffd24a']];
  // telaraña de cristal roto que se queda flotando en el sitio de cada golpe (tres dibujos guardados)
  const raja = n => hoja('ypuraja' + n, 200, 200, g => {
    g.translate(100, 100); const M = 9, R = [0, 15, 34, 58, 94], p = (i, j) => { i = (i + M) % M; const a = T * (i + .8 * sd(n * 50 + i * 3)) / M + (j > 1 ? (sd(n * 17 + i * 5 + j) - .5) * .34 : 0), r = R[j] * (.6 + .75 * sd(n * 31 + i * 7 + j * 13)); return [cos(a) * r, sin(a) * r]; };
    for (let j = 0; j < 4; j++) for (let i = 0; i < M; i++) { if (j > 1 && sd(n * 9 + i * 5 + j) < .22 * j) continue; const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], v = sd(n + i * 11 + j * 17); const h = (j === 0 && v > .3) || (j === 1 && v > .62) || (j === 2 && v > .9), [c, d] = VACIO[floor(sd(n * 3 + i * 7 + j) * 5)]; if (h) { const w = g.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); w.addColorStop(0, d); w.addColorStop(1, c); rueda(q, w); } else rueda(q, v > .66 ? `rgba(255,255,255,${.1 + .6 * (v - .66)})` : v > .4 ? 'rgba(150,235,255,.1)' : 'rgba(20,10,50,.1)'); }   // los huecos dejan ver los colores de detrás
    const lin = (q, w) => { g.lineWidth = w + 1.5; g.strokeStyle = 'rgba(16,10,40,.55)'; g.beginPath(); q.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); g.lineWidth = w; g.strokeStyle = '#f4feff'; g.stroke(); };
    for (let i = 0; i < M; i++) { const fin = sd(n * 7 + i) > .4 ? 5 : 4; lin([0, 1, 2, 3, 4].slice(0, fin).map(j => p(i, j)), fin > 4 ? 1.5 : 1.1); for (let j = 1; j < 4; j++) if (sd(n * 3 + i * 13 + j * 5) > [0, .15, .5, .8][j]) lin([p(i, j), p(i + 1, j)], .9); }
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 20); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.4, 'rgba(200,255,220,.35)'); q.addColorStop(1, 'rgba(200,255,220,0)'); g.fillStyle = q; g.fillRect(-30, -30, 60, 60);
  });
  V.ypuraja = { a(z, t) { const k = .55 + .45 * sal(t * 9), g = ctx, d = z.r * 2 * k, q = min(1, (z.life - t) * 9); g.globalAlpha = q * .92; g.rotate(z.seed); g.drawImage(raja(z.n), -d / 2, -d / 2, d, d); if (t < .16) { g.rotate(-z.seed); luz(0, 0, z.r * 1.2, '220,255,230', 1 - t / .16); } } };
  // lo que hay detrás: el espacio de colores de la pelea con Gogeta, un caleidoscopio
  const vacio = () => hoja('ypuvacio', 512, 512, g => {
    g.scale(2, 2); g.fillStyle = '#12082e'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); const S = 12;
    for (let s = 0; s < S; s++) { g.save(); g.rotate(T * s / S); if (s % 2) { g.rotate(T / S); g.scale(1, -1); } g.beginPath(); g.moveTo(0, 0); g.lineTo(200, 0); g.lineTo(200 * cos(T / S), 200 * sin(T / S)); g.closePath(); g.clip(); for (let i = 0; i < 26; i++) { const r = 4 + i * 6.6, a = (T / S) * (1.3 * sd(i * 3) - .15), b = (T / S) * (1.3 * sd(i * 5 + 1) - .15), [c, d] = VACIO[(i + floor(4 * sd(i))) % 5], L = 16 + 14 * sd(i * 9), w = g.createLinearGradient(r, 0, r + L, L * .7); w.addColorStop(0, d); w.addColorStop(.75, c); w.addColorStop(1, '#0d0626'); rueda([[r * cos(a), r * sin(a)], [(r + L) * cos(b), (r + L) * sin(b)], [(r + L * .4) * cos(b + 7 / (r + 9)), (r + L * .4) * sin(b + 7 / (r + 9))]], w, 'rgba(255,255,255,.55)', .5); } g.restore(); }
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 34); q.addColorStop(0, '#ffffff'); q.addColorStop(.3, 'rgba(230,255,214,.8)'); q.addColorStop(1, 'rgba(120,255,120,0)'); g.fillStyle = q; g.fillRect(-90, -90, 180, 180);
  });
  // los pedazos en que se parte la pantalla: anillos de trozos alrededor del puñetazo. Radio 1 = la diagonal
  const trozos = new Map();
  function pedazos(s, pocas) {
    const k = s % 7 + (pocas ? 'p' : ''); let L = trozos.get(k); if (L) return L; L = []; const M = pocas ? 9 : 13, R = pocas ? [0, .16, .46, 1.3] : [0, .08, .2, .4, .7, 1.35], p = (i, j) => { i = (i + M) % M; const a = T * (i + .6 * sd(k.length + s % 7 * 40 + i * 3)) / M + j * .09, r = R[j] * (j === R.length - 1 ? 1 : .8 + .4 * sd(s % 7 * 21 + i * 7 + j * 13)); return [cos(a) * r, sin(a) * r]; };
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < M; i++) { const q = j ? [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)] : [[0, 0], p(i, 1), p(i + 1, 1)], partes = j > 1 && sd(i * 5 + j * 9 + s % 7) > .45 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [q]; for (const pts of partes) { const x = pts.reduce((m, v) => m + v[0], 0) / pts.length, y = pts.reduce((m, v) => m + v[1], 0) / pts.length, n = L.length; L.push({ p: pts.map(([a, b]) => [a - x, b - y]), x, y, d: hypot(x, y), g: (sd(n * 7) - .5) * 5, v: .5 + sd(n * 3), l: sd(n * 13) }); } }
    trozos.set(k, L); return L;
  }
  V.ypurompe = {
    cima(z, t) {   // por encima de todo, también de los árboles (Nuevas.cima)
      const g = ctx, m = g.getTransform(), c = g.canvas, W = c.width, H = c.height, X = m.e, Y = m.f, D = hypot(W, H), poco = pocos(); if (X < -W * .3 || X > W * 1.3 || Y < -H * .3 || Y > H * 1.3) return;
      if (!z._foto) { const e = poco ? .4 : .7, q = z._foto = document.createElement('canvas'); q.width = max(2, W * e | 0); q.height = max(2, H * e | 0); q.getContext('2d').drawImage(c, 0, 0, q.width, q.height); }
      const L = pedazos(z.seed, poco), h = t - HIELA; g.save(); g.setTransform(1, 0, 0, 1, X, Y); g.lineJoin = 'bevel';
      const fondo = h < 0 ? 1 : 1 - sua((h - .2) / .45);
      if (fondo > .01) { const S = D * 1.35; g.globalAlpha = fondo; g.save(); g.rotate(t * .9 + z.seed); g.scale(1 + t * .5, 1 + t * .5); g.drawImage(vacio(), -S / 2, -S / 2, S, S); g.restore(); }
      for (const p of L) {   // primero se agrieta (del centro hacia fuera) y luego sale volando, los de dentro antes
        const u = h < 0 ? 0 : sat((h - p.d * .16) / (.85 + .35 * p.v)), al = 1 - sua((u - .45) / .55); if (al <= .01) continue; const s = sal(u), e = 1 + 1.1 * s * p.v, dx = (p.x + p.x / (p.d + .12) * .5 * s * p.v) * D, dy = (p.y + p.y / (p.d + .12) * .5 * s * p.v) * D, sh = h < 0 ? sat(t / HIELA * 1.5 - p.d) * (p.l - .5) * .012 * D : 0;
        g.save(); g.globalAlpha = al; g.translate(dx + sh, dy + sh * .6); g.rotate(p.g * s * .5 + (h < 0 ? 0 : 0)); g.scale(e * (u ? 1 - .65 * abs(sin(p.g * s * 1.4)) : 1), e); g.beginPath(); for (const [a, b] of p.p) g.lineTo(a * D, b * D); g.closePath(); g.save(); g.clip(); g.drawImage(z._foto, -X - p.x * D, -Y - p.y * D, W, H); if (u > 0) { g.fillStyle = p.l > .5 ? `rgba(230,255,240,${.3 * p.l * min(1, u * 6)})` : `rgba(12,8,40,${.3 * min(1, u * 6)})`; g.fillRect(-D, -D, D * 2, D * 2); } g.restore();
        const cr = h < 0 ? sat(t / HIELA * 1.7 - p.d * 1.1) : 1; if (cr > 0) { g.globalAlpha = al * cr; g.lineWidth = max(1, D * .0016); g.strokeStyle = '#f4feff'; g.stroke(); } g.restore();
      }
      const fl = h < 0 ? .25 * sat(t / HIELA) : .4 * (1 - sat(h / .13)); if (fl > .01) { g.globalAlpha = fl; g.fillStyle = '#eaffdc'; g.fillRect(-X, -Y, W, H); } g.restore();
      if (h > 0 && h < .7) { const q = 1 - h / .7; Luces.onda(0, 0, z.r * sal(h * 2), 30 * q, '#8dff5a', q); chispas(poco ? 8 : 20, z.seed, h, .7, 820, '#c8ff6a'); }
      if (h > .15 && h < 1.4 && !poco) add(() => vuelan(16, z.seed + 9, h - .15, 1.2, 560, (i, x, y, u) => con(1 - u, () => lugar(x, y, u * 6 + i, .6 + .8 * sd(i), () => rueda([[-6, 3], [1, -8], [5, 4]], i % 3 ? 'rgba(190,240,255,.55)' : 'rgba(255,255,255,.8)')))));   // astillas que siguen cayendo
    }
  };
  A.punosPrepara = () => { [0, 1, 2].forEach(i => Fogon.cola('ypuraja' + i, () => raja(i))); Fogon.cola('ypuvacio', () => vacio()); };

  // ------------------------------------------------------------------ cómo se ve en la ficha (lo lee yo.js)
  A.punosFicha = (r, q, t) => {
    const u = (game.t - (q.vaT ?? -9)) / (q.vaD || .26); r.golpe = u <= 0 || u >= 1 ? 0 : u < .1 ? .55 + 4.5 * u : u < .42 ? 1 : 1 - sua((u - .42) / .58); r.largo = 1.7; r.furia = (q.yoFu || 0) >= 100 ? 1 : 0; const nt = q.nuK ? game.t - q.nuT : 0;
    if (q.nuK === 'ypuag' && q.ypG) { const v = (nt - q.ypG) / PASO, k = max(0, floor(v)), [w, h] = barrido(k, v - k); r.agarra = w; r.alza = h; r.coge = 1; } else if (q.nuK === 'ypuag' && !q.ypB) r.lanza = 1;
    if (q.nuK === 'ypuss') { r.ss = sat((nt - .3) * 5) * sat((DUR - nt) * 5); r.ruge = nt < PEGA ? sua(nt * 4) * sat((PEGA - nt) * 6) : nt > COGE && nt < ROMPE + .5 ? .8 : 0; r.tensa = nt < PEGA ? sat(nt * 5) * sat((PEGA - nt) * 6) : 0; r.arma2 = nt > COGE && nt < ROMPE ? sua((nt - COGE) / .3) : 0; }
  };
  A.punosTick = dt => { if (P._ypF > 0) P._ypF -= dt; else if (P.yoFu > 0) P.yoFu = max(0, P.yoFu - 22 * dt); };

  // ------------------------------------------------------------------ sonidos
  suena('ypugolpe', a => { noiseBurst(a, .09, .2, 'lowpass', 900); tone(a, 'triangle', 210, 70, .1, .13); noiseBurst(a, .03, .1, 'bandpass', 2600); });
  suena('ypufuerte', a => { noiseBurst(a, .2, .28, 'lowpass', 720); tone(a, 'sine', 170, 42, .3, .26); noiseBurst(a, .06, .14, 'bandpass', 2200); tone(a, 'sawtooth', 120, 50, .16, .06, 0, 600); });
  suena('ypuki', a => { tone(a, 'sawtooth', 340, 90, .3, .07, 0, 1600); noiseBurst(a, .3, .13, 'bandpass', 900); tone(a, 'sine', 700, 180, .26, .06); });
  suena('ypuagarra', a => { noiseBurst(a, .07, .2, 'bandpass', 1100); tone(a, 'sawtooth', 110, 170, .2, .07, .02, 700); });
  suena('ypuestampa', a => { tone(a, 'sine', 120, 30, .42, .34); noiseBurst(a, .3, .28, 'lowpass', 520); for (let i = 0; i < 4; i++) noiseBurst(a, .04, .07, 'bandpass', 900 + 500 * i, .06 + i * .045); });
  suena('ypuruge', a => { for (const [f, g, v] of [[118, 210, .1], [177, 320, .07], [236, 400, .045]]) { tone(a, 'sawtooth', f, g, .5, v, 0, 1100, .08); tone(a, 'sawtooth', g, f * .8, .85, v * 1.2, .5, 1500); } noiseBurst(a, .6, .06, 'bandpass', 500, 0, .3); noiseBurst(a, .9, .22, 'bandpass', 760, .52, .03); tone(a, 'sine', 62, 30, 1, .3, .55); noiseBurst(a, .7, .2, 'lowpass', 380, .55); });
  [0, 1, 2].forEach(n => suena('ypuraja' + n, a => { noiseBurst(a, .05, .13, 'highpass', 3600); for (let i = 0; i < 4; i++) tone(a, 'triangle', 2100 + n * 330 + i * 510, 1700 + i * 380, .09, .02, .01 + i * .022); }));
  suena('ypucarga', a => { tone(a, 'sawtooth', 70, 420, .5, .09, 0, 1300, .1); tone(a, 'sine', 140, 900, .5, .06, 0, 0, .1); noiseBurst(a, .5, .12, 'bandpass', 1500, 0, .4); });
  suena('ypuvidrio', a => { tone(a, 'sine', 110, 28, .7, .36); noiseBurst(a, .12, .3, 'highpass', 2600); noiseBurst(a, .8, .16, 'highpass', 4200, .22, .02); for (let i = 0; i < 16; i++) tone(a, 'triangle', 1700 + sd(i) * 3800, 1300 + sd(i * 3) * 1400, .14 + .2 * sd(i * 5), .022, .22 + i * .045); noiseBurst(a, .6, .26, 'lowpass', 600, .22); });
})();
