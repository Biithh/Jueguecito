'use strict';
// =============================================================== técnicas que apenas se veían (beta): solo dibujo, mismos daños
// Mario (bloque «?», champiñón y a crecer), Bakugo (granada aturdidora 閃光弾) y Madeline (el espejo del que sale Badeline).
(() => {
  const { V, J, C, zona, estado, luego, luz, sombra, cinta, chispas, polvo, letras, tiembla, kit, estrella, pocos, sat, sua, sal, sd, T } = Nuevas, { sin, cos, PI, min, max, floor, abs } = Math;

  // ================================================================ Mario: golpea un bloque, sale el champiñón y crece
  C.saltarin = () => {
    const a = P.angle, x = P.x + cos(a) * 58, y = P.y + sin(a) * 58; zona('bloquint', x, y, 30, 1.15, { a, sigue: 0, len: 58 }); sfx('champi'); P.recoil = 1;
    luego(.5, () => { if (P.dead) return; H.heal(.3); H.buff('Dmg', 5, '¡Champiñón!'); estado('champi', 5); zona('crece', P.x, P.y, 60, .6, { sigue: 1 }); sfx('crece'); });
  };
  const seta = (r, t) => { const { ball, D } = kit('#ff4a3d', '#a3141c'); ball(0, 0, r); for (const [x, y, k] of [[0, 0, .36], [.68, .1, .2], [-.62, .3, .22], [.12, -.7, .2], [-.3, -.62, .13], [.28, .68, .19]]) D(x * r, y * r, k * r, '#fff7ea', null); D(-r * .38, -r * .42, r * .16, 'rgba(255,255,255,.75)', null); };
  V.bloquint = { a(z, t) {   // t: 0-.12 aparece · .2-.36 lo golpea · .27-.52 sale la seta hacia él · después se queda usado y se deshace
    const g = ctx, q = sal(t / .12), h = t > .2 && t < .36 ? sin((t - .2) / .16 * PI) : 0, us = t > .25, al = sat((1.15 - t) / .25), s = 17 * q * (1 + .22 * h); g.globalAlpha = al; sombra(5 + 7 * h, 8 + 9 * h, s * 1.12, s, .3); g.save(); g.translate(0, -7 * h);
    const { O, D } = kit('#ffc733', '#c0720c'), B = new Path2D(); B.roundRect(-s, -s, s * 2, s * 2, s * .22); O(B, us ? '#a86a35' : '#ffbe2e', '#3a1c08', 2.4); const L = new Path2D(); L.moveTo(-s * .84, s * .8); L.lineTo(-s * .84, -s * .84); L.lineTo(s * .8, -s * .84); O(L, null, us ? '#cf935a' : '#ffe58a', s * .16); const S = new Path2D(); S.moveTo(-s * .7, s * .85); S.lineTo(s * .85, s * .85); S.lineTo(s * .85, -s * .7); O(S, null, us ? '#74421c' : '#d47f10', s * .16);
    for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) D(i * s * .64, j * s * .64, s * .1, us ? '#5a3214' : '#8a4c08', null); if (!us) letras('?', 0, s * .06, s * 1.35, '#fffbe8', '#8a4c08'); g.restore();
    if (t > .22 && t < .6) chispas(9, z.seed, t - .22, .38, 190, '#ffd84a');
    const v = (t - .27) / .25; if (v > 0 && v < 1) { const u = sua(v), d = -z.len * u, k = 1 + .5 * sin(v * PI); g.globalAlpha = 1; sombra(cos(z.a) * d + 6, sin(z.a) * d + 9 + 8 * sin(v * PI), 11, 9, .28); g.save(); g.translate(cos(z.a) * d, sin(z.a) * d - 12 * sin(v * PI)); g.rotate(v * 5); g.scale(k, k); seta(12.5 * (1 - .45 * sat((v - .75) / .25))); g.restore(); }
  } };
  V.crece = { s(z, t, f) { polvo(46, z.seed, t, .5, '#e9d9b8'); }, a(z, t, f) { const g = ctx; luz(0, 0, 90 * (1 - f * .4), '255,214,90', (1 - f) * .75); for (let i = 0; i < 6; i++) { const a = i / 6 * T + z.seed, d = 24 + 46 * sal(f); g.save(); g.globalAlpha = 1 - f * f; g.translate(cos(a) * d, sin(a) * d); g.scale(1 - .5 * f, 1 - .5 * f); estrella(8, 3.7, 5, i % 2 ? '#ffd84a' : '#fff7d6', '#7a3a08', 1.6, t * 6 + i); g.restore(); } } };
  J.champi = { bajo(Q, t) { const e = sat((5 - t) / .5) * sat(t / .3); if (t > 4 && floor(t * 8) % 2) return; luz(0, 0, 62 + 4 * sin(t * 6), '255,190,70', .5 * e); }, sobre(Q, t) { if (pocos()) return; for (let i = 0; i < 4; i++) { const f = (t * .9 + i / 4) % 1, a = i * 2.4 + floor(t * .9 + i / 4) * 1.7, g = ctx; g.save(); g.globalAlpha = sin(f * PI) * .9 * sat((5 - t) / .4); g.translate(cos(a) * (22 + 14 * f), sin(a) * (22 + 14 * f)); estrella(4.6, 2.1, 5, '#ffe27a', '#8a4c08', 1, t * 3 + i); g.restore(); } } };
  // cuánto crece: a saltitos, como en los juegos; al final encoge igual. Solo el dibujo (el cuerpo que recibe golpes no cambia)
  Nuevas.talla = Q => { if (Q.nuK !== 'champi') return 1; const t = game.t - Q.nuT, G = 1.34, tic = u => floor(u * 10) % 2; return t < .4 ? (tic(t) ? G : 1.1) : t > 4.6 ? (tic(t) ? 1.12 : G) : G; };

  // ================================================================ Bakugo: granada aturdidora (閃光弾). La luz sale de la palma, lo borra todo y deja humo y el suelo quemado
  V.cegadora = {
    s(z, t, f) { const g = ctx, a = sat(t / .1) * sat((z.life - t) / .7); g.globalAlpha = a * .8; Crater.pon(z.r * .25, a * .55, z.seed, 1); },
    a(z, t) {
      const g = ctx, R = z.r, f = t / .55; if (t < .75) polvo(R * .72, z.seed, t - .05, .7, '#e8dfd2');
      if (f < 1) {
        const k = sal(f * 1.5), al = 1 - f * f; g.save(); g.rotate(z.seed + t * .5); const n = pocos() ? 9 : 15;
        for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) { const a = (i + sd(z.seed + i) * .6) / n * T, l = R * (.62 + .42 * sd(z.seed + i * 3)) * k, r0 = R * .16 * k + R * .55 * f * f, w = (13 + 13 * sd(z.seed + i * 5)) * (1 - f); if (l <= r0) continue; g.globalAlpha = al * (c ? 1 : .85); cinta([cos(a) * r0, sin(a) * r0, cos(a) * (r0 + l) / 2, sin(a) * (r0 + l) / 2, cos(a) * l, sin(a) * l], u => max(.4, (c ? .55 : 1) * w * sin(PI * (.12 + .88 * u))), c ? '#fffdf0' : '#ffb02e'); } g.restore();
        const q = sat(1 - t / .3), B = R * (.3 + .62 * sal(t / .16)) * (.55 + .45 * q); if (q > 0) { const F = new Path2D(), m = 26; for (let i = 0; i <= m; i++) { const a = i / m * T, r = B * (.9 + .16 * sd(z.seed + (i % m) * 7)); F[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } F.closePath(); g.globalAlpha = q * .9; g.lineJoin = 'round'; g.strokeStyle = '#ffa21f'; g.lineWidth = 11 * q; g.stroke(F); g.fillStyle = '#fffdf2'; g.fill(F); }
        luz(0, 0, R * 1.35, '255,240,200', (1 - f) * .8);
      }
      chispas(18, z.seed + 3, t, .7, 430, '#ffb648');
      if (t > .08 && t < 1) { const u = t - .08, s = u < .1 ? .5 + 6.4 * u : 1.14 - .14 * sat((u - .1) / .1); g.globalAlpha = sat((1 - t) / .25); letras('閃光弾', 0, R * .47, 30 * s, '#fff7e0', '#d4500c', -.06, '"Noto Sans CJK JP", "Yu Gothic", "Hiragino Sans", "Meiryo", sans-serif'); }
    },
  };
  C.bakugo = R => { zona('cegadora', P.x, P.y, R, 1.7); tiembla(6); game.flash = max(game.flash || 0, .1); sfx('cegadora'); };

  // ================================================================ Madeline: espejo tumbado en el suelo; se agrieta, estalla y de él sale Badeline
  const AB = { n: 0 };   // cuántas Badeline había (los aliados del invitado se rehacen en cada instantánea: no se puede apuntar en ellos)
  Nuevas.espejo = () => {
    let n = 0, u = null; for (const al of allies) if (al.badeline) { n++; u = al; } if (AB.g !== game) { AB.g = game; AB.n = 0; AB.t0 = -9; }
    if (n > AB.n) { AB.t0 = game.t; AB.x = u.x; AB.y = u.y; AB.s = floor(u.x * 7 + u.y) % 97; } AB.n = n;
  };
  Nuevas.sale = () => { const t = game.t - AB.t0; return t > 1 || t < 0 ? 1 : t < .34 ? .001 : .35 + .65 * sal((t - .34) / .26); };
  Nuevas.espejoSuelo = (cx, cy) => {
    const t = game && AB.g === game ? game.t - AB.t0 : 9; if (t < 0 || t > 1.5) return; const g = ctx, q = sal(t / .16), roto = t > .34, al = roto ? sat((1.5 - t) / .8) : 1, A = 34 * q, B = 45 * q; g.save(); g.translate(AB.x - cx, AB.y - cy); g.lineJoin = g.lineCap = 'round';
    luz(0, 0, 95 * q, '150,70,255', roto ? al * .6 : .5 + 1.3 * t); g.globalAlpha = al; sombra(4, 7, A * 1.16, B * 1.12, .4);
    const { E, D } = kit('#7c3aed', '#2b0f55'); E(0, 0, A * 1.13, B * 1.1, '#5b2a86', '#160724', 3); E(0, 0, A * 1.05, B * 1.03, null, '#c79bf0', 1.8); for (let i = 0; i < 12; i++) { const a = i / 12 * T; D(cos(a) * A * 1.09, sin(a) * B * 1.07, i % 3 ? 2.3 : 4.4, i % 3 ? '#e3c4ff' : '#ff6fa8', '#2a0d44', 1.2); }
    g.save(); g.beginPath(); g.ellipse(0, 0, A * .94, B * .94, 0, 0, T); g.clip(); g.fillStyle = roto ? '#120420' : '#43207a'; g.fillRect(-A, -B, A * 2, B * 2);
    if (roto) { for (let i = 0; i < 3; i++) { g.save(); g.rotate(t * 2.4 + i * 2.1); g.globalAlpha = al * .8; cinta([4, 0, A * .5, 9, A * .8, 26, A * .7, 44], u => 9 * sin(PI * (.1 + .8 * u)), i ? '#7c3aed' : '#c04bd8'); g.restore(); } }
    else { g.fillStyle = 'rgba(214,190,255,.35)'; for (const [x, w] of [[-20 + 90 * t, 11], [2 + 90 * t, 5]]) { g.beginPath(); g.moveTo(x, -50); g.lineTo(x + w, -50); g.lineTo(x + w - 34, 50); g.lineTo(x - 34, 50); g.fill(); }
      const k = sat((t - .1) / .24); if (k > 0) { g.strokeStyle = '#f6ecff'; for (let i = 0; i < 7; i++) { const a = i * .9 + AB.s, r = B * k; g.lineWidth = 2; g.beginPath(); g.moveTo(5, -4); g.lineTo(5 + cos(a + .2) * r * .5, -4 + sin(a + .2) * r * .5); g.lineTo(5 + cos(a - .1) * r, -4 + sin(a - .1) * r); g.stroke(); } } } g.restore(); g.restore();
  };
  Nuevas.espejoAire = (cx, cy) => {   // los trozos del cristal que saltan
    const t = game && AB.g === game ? game.t - AB.t0 - .34 : 9; if (t < 0 || t > .8) return; const g = ctx, f = t / .8, n = pocos() ? 9 : 20; if (!AB.son || AB.son !== AB.t0) { AB.son = AB.t0; } g.save(); g.translate(AB.x - cx, AB.y - cy); luz(0, 0, 110 * (1 - f), '210,150,255', 1 - f);
    for (let i = 0; i < n; i++) { const a = i / n * T + sd(AB.s + i), d = 16 + (60 + 95 * sd(AB.s + i * 3)) * sal(f), h = sin(min(1, f * 1.25) * PI) * 26, s = (6 + 9 * sd(AB.s + i * 5)) * (1 - .35 * f), r = t * (5 + 9 * sd(i)) + i; g.globalAlpha = .3 * (1 - f); g.fillStyle = '#0d0418'; g.beginPath(); g.ellipse(cos(a) * d + 4 + h * .3, sin(a) * d + 5 + h * .4, s * .7, s * .5, 0, 0, T); g.fill(); g.globalAlpha = 1 - f ** 3; g.save(); g.translate(cos(a) * d, sin(a) * d - h * .5); g.rotate(r); g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * .6, s * .62); g.lineTo(-s * .35, -s * .7); g.closePath(); g.fillStyle = ['#8b5cf6', '#c4a1ff', '#5b2a9d', '#f0dcff'][floor(i + t * 9) % 4]; g.fill(); g.strokeStyle = '#1d0a35'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
    g.restore();
  };
  Object.assign(SFX_EXTRA, {
    champi(a) { noiseBurst(a, .05, .12, 'lowpass', 900, .12); tone(a, 'triangle', 190, 95, .1, .12, .12); for (let i = 0; i < 5; i++) tone(a, 'square', 392 * 1.189 ** i, 392 * 1.189 ** i, .06, .022, .22 + i * .05, 2600); },
    crece(a) { for (let i = 0; i < 9; i++) tone(a, 'square', 330 * 1.122 ** (i % 3 * 2 + floor(i / 3) * 2), 330 * 1.122 ** (i % 3 * 2 + floor(i / 3) * 2), .055, .026, i * .048, 2800); tone(a, 'sine', 110, 260, .45, .07); },
    cegadora(a) { noiseBurst(a, .09, .26, 'highpass', 2200); noiseBurst(a, .45, .16, 'lowpass', 900); tone(a, 'sine', 170, 42, .4, .16); tone(a, 'sine', 3650, 3600, 1.1, .012, .08); },
  });
})();
