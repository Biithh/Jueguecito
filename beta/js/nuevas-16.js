'use strict';
// =============================================================== diez técnicas que se quedaban cortas (beta): solo dibujo, mismos daños
// Tron (Desresolución), Shadow (Control del caos), Lúcio (cambiar canción), giros con arma grande (Reaper, Link, Finn y Eren),
// Ryu (Hadouken y Onda definitiva), portal de Rick, pico de Steve, Clippy y las alas de Desdentao.
(() => {
  const { V, F, S, zona, estado, luz, sombra, cinta, chispas, polvo, letras, kit, estrella, pocos, sat, sua, sal, sd, T } = Nuevas, { sin, cos, PI, min, max, floor, abs, hypot, atan2, log, sqrt } = Math;
  const P2 = s => new Path2D(s);

  // ================================================================ Tron: se deshace en cubos de luz, viajan por el suelo y lo vuelven a montar
  F.derez = (x0, y0) => { const a = atan2(P.y - y0, P.x - x0), len = hypot(P.x - x0, P.y - y0); zona('derez', x0, y0, 30, .95, { a, len }); if (!P.nuK) estado('derez', .42); };
  const cubo = (x, y, s, z, al, k) => { const g = ctx; g.globalAlpha = al * .3; g.fillStyle = '#021018'; g.fillRect(x - s + 3 + z * .5, y - s + 4 + z, s * 2, s * 2); g.globalAlpha = al; g.fillStyle = '#064055'; g.fillRect(x - s - .9, y - s - .9 - z, s * 2 + 3, s * 2 + 3.4); g.fillStyle = k % 5 ? k % 2 ? '#27d8f5' : '#12aed0' : '#eafdff'; g.fillRect(x - s, y - s - z, s * 2, s * 2); g.fillStyle = '#b8f8ff'; g.fillRect(x - s, y - s - z, s * 2, s * .45); g.fillRect(x - s, y - s - z, s * .45, s * 2); };
  V.derez = {
    s(z, t) {   // la línea de luz que recorre, con sus nudos de circuito
      const g = ctx, u0 = sua((t - .3) / .5), u1 = sua(t / .3), L = z.len; if (u0 >= 1) return; g.rotate(z.a); const x0 = L * u0, x1 = L * u1; if (x1 - x0 < 2) return;
      g.lineCap = 'butt'; for (const [w, c, al] of [[17, '#052b3a', .55], [10, '#0fa6c8', .5], [3, '#d8fbff', .95]]) { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, 0); g.stroke(); }
      g.lineWidth = 2; g.strokeStyle = '#59e9ff'; for (let i = 1; i < 6; i++) { const x = L * i / 6; if (x < x0 || x > x1) continue; const s = i % 2 ? 1 : -1, d = 12 + 9 * sd(z.seed + i); g.globalAlpha = .9; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, s * d); g.lineTo(x + 22, s * d); g.stroke(); g.fillStyle = '#d8fbff'; g.fillRect(x + 20, s * d - 2.5, 5, 5); }
    },
    a(z, t) {
      const ca = cos(z.a), sa = sin(z.a), L = z.len, n = pocos() ? 20 : 46; if (t < .2) luz(0, 0, 52, '70,225,255', (1 - t / .2) * .8);
      for (let i = 0; i < n; i++) {
        const r = 21 * sqrt((i + .5) / n), b = i * 2.4, hx = floor(cos(b) * r / 6) * 6, hy = floor(sin(b) * r / 6) * 6, s = 2.7 + 1.5 * sd(i + 7), cae = i % 5 === 0, d = .16 * sd(z.seed + i), u = sat((t - d) / .26);
        if (cae) { const q = .15 + .7 * sd(z.seed + i * 3), v = sat((t - d - .1) / .7); if (v <= 0 || v >= 1) continue; const l = (sd(i * 9 + z.seed) - .5) * 60 * sal(v); cubo(ca * L * q - sa * l, sa * L * q + ca * l, s * (1 - v), 11 * sin(PI * min(1, v * 1.6)), 1, i); continue; }
        const v = sua(u), l = (sd(z.seed + i * 5) - .5) * 58 * sin(PI * v), al = sat((.5 + d - t) / .1); if (al <= 0) continue;
        cubo(hx + ca * L * v - sa * l, hy + sa * L * v + ca * l, s * (1 + .25 * sin(PI * v)), 14 * sin(PI * v) * sd(i + 3), al, i);
      }
      const f = (t - .28) / .3; if (f > 0 && f < 1) { ctx.translate(ca * L, sa * L); luz(0, 0, 60, '70,225,255', (1 - f) * .75); chispas(9, z.seed, t - .28, .32, 150, '#7af0ff'); }
    } };
  const talla0 = Nuevas.talla; Nuevas.J.derez = {}; Nuevas.talla = Q => Q.nuK === 'derez' ? .04 + .96 * sua((game.t - Q.nuT - .2) / .18) : talla0(Q);

  // ================================================================ Shadow: Control del caos. Rasga el espacio, su imagen se queda atrás y el tiempo se frena alrededor
  F.controlCaos = (x0, y0) => { const a = atan2(P.y - y0, P.x - x0), len = hypot(P.x - x0, P.y - y0); zona('caosctl', x0, y0, 150, .95, { a, len }); zona('caosreloj', P.x, P.y, 160, 1.3); for (let i = 0; i < 3; i++) { const u = .12 + i * .26; ghosts.push({ o: P, x: x0 + (P.x - x0) * u, y: y0 + (P.y - y0) * u, a: P.angle, t: -.05 * i, life: .42 }); } };
  const rasgon = (k, R) => { const g = ctx; if (k <= .02) return; const h = R, w = R * .36 * k; for (const [m, c] of [[1.28, '#0a0d14'], [1, '#17b978'], [.68, '#8dffc8'], [.34, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, -h * (.75 + .25 * m)); g.quadraticCurveTo(w * m * 1.5, -h * .1, 0, h * (.75 + .25 * m)); g.quadraticCurveTo(-w * m * 1.5, h * .1, 0, -h * (.75 + .25 * m)); g.fill(); } };
  const gema = (x, y, r, al, giro) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(giro); g.globalAlpha = al; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(cos(i * T / 6) * r, sin(i * T / 6) * r * .86); g.closePath(); g.fillStyle = '#18c274'; g.fill(); g.strokeStyle = '#06281a'; g.lineWidth = 1.8; g.stroke(); g.fillStyle = '#7dffc0'; g.beginPath(); g.moveTo(-r * .5, -r * .43); g.lineTo(r * .5, -r * .43); g.lineTo(r * .3, 0); g.lineTo(-r * .3, 0); g.fill(); g.fillStyle = '#e9fff5'; g.beginPath(); g.moveTo(-r * .5, -r * .43); g.lineTo(0, -r * .43); g.lineTo(-r * .3, 0); g.fill(); g.restore(); };
  V.caosreloj = {
    s(z, t, f) {   // la onda que frena el tiempo: un reloj sin números que se abre desde donde aparece y se queda clavado
      const g = ctx, u = sal((t - .1) / .5), al = sat((t - .1) / .06) * sat((z.life - t) / .35), R = 34 + 116 * u; if (al <= 0) return; g.rotate(z.seed + .7 * u);
      const par = sal(u * 1.25), aguja = (q, l, w, c) => { g.save(); g.rotate(q); for (const [e, k] of [[2, '#0a1a14'], [0, c]]) { g.fillStyle = k; g.beginPath(); g.moveTo(26 - e, 0); g.lineTo(l * .7, -w - e); g.lineTo(l + e * 2, 0); g.lineTo(l * .7, w + e); g.closePath(); g.fill(); } g.restore(); };
      g.globalAlpha = al * .16; g.fillStyle = '#17e08a'; g.beginPath(); g.arc(0, 0, R, 0, T); g.fill(); g.globalAlpha = al * .95; for (const [w, c] of [[7, '#0a1a14'], [3.4, '#39e59a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, R + 6, 0, T); g.stroke(); }
      aguja(-1.9 + 4.6 * par, R * .8, 4.5, '#fff3b8'); aguja(-1.2 + 1.1 * par, R * .56, 6, '#ffd23c');
      g.globalAlpha = al * .95; for (let i = 0; i < 24; i++) { const q = i * T / 24, l = i % 2 ? 7 : i % 6 ? 14 : 22, w = i % 2 ? .012 : .02; for (const [e, c] of [[.012, '#0a1a14'], [0, i % 6 ? '#39e59a' : '#fff3b8']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, R + e * 110, q - w - e, q + w + e); g.arc(0, 0, R - l - e * 110, q + w * .4 + e, q - w * .4 - e, true); g.fill(); } }
    }
  };
  V.caosctl = {
    a(z, t) {
      const g = ctx, ca = cos(z.a), sa = sin(z.a), L = z.len;
      const v = sat(t / .22); if (v < 1) { g.globalAlpha = 1 - v; for (let i = 0; i < 3; i++) { const o = (i - 1) * 9, u0 = L * sua(v * 1.3 - .3), u1 = L * sal(v * 1.6); cinta([ca * u0 - sa * o, sa * u0 + ca * o, ca * (u0 + u1) / 2 - sa * o, sa * (u0 + u1) / 2 + ca * o, ca * u1 - sa * o * .3, sa * u1 + ca * o * .3], u => (i === 1 ? 9 : 5) * sin(PI * (.1 + .85 * u)), i === 1 ? '#eafff5' : '#ffd23c'); } g.globalAlpha = 1; }
      const ab = q => q <= 0 || q >= 1 ? 0 : sin(PI * Math.pow(q, .55));
      luz(0, 0, 70, '60,255,160', ab(t / .34) * .7); g.save(); g.rotate(z.a); rasgon(ab(t / .34), 42); g.restore();
      const q = (t - .06) / .42; g.save(); g.translate(ca * L, sa * L); luz(0, 0, 92, '60,255,160', ab(q) * .75); g.rotate(z.a); rasgon(ab(q), 56); g.restore();
      if (t > .08) { g.save(); g.translate(ca * L, sa * L); chispas(12, z.seed, t - .08, .4, 230, '#7dffc0'); const e = sat((t - .1) / .12) * sat((z.life - t) / .25); if (e > 0) gema(0, -44 - 8 * sal((t - .1) / .4), 10 * rkBack(sat((t - .1) / .25)), e, sin(t * 5) * .15); g.restore(); }
    } };

  // ================================================================ Lúcio: cambia de disco. Vinilo que gira a sus pies, ecualizador en corro y notas
  F.vinilo = Q => { if (Q === P) zona('vinilo', P.x, P.y, 60, 1.15, { sigue: 1, v: P.song ? 1 : 0 }); };
  const LC = [['#3ddc6e', '#0d4a24', '#d9ffe4', '70,235,125'], ['#ffc61f', '#6b3f02', '#fff5cf', '255,205,60']];
  const nota = (x, y, s, c, k) => { const g = ctx; g.save(); g.translate(x, y); g.scale(s, s); for (const [w, q] of [[4.6, '#131722'], [2.3, c]]) { g.strokeStyle = g.fillStyle = q; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); if (k) { g.moveTo(-2, 5); g.lineTo(-2, -7); g.lineTo(8, -9); g.lineTo(8, 3); } else { g.moveTo(1, 5); g.lineTo(1, -8); g.quadraticCurveTo(3, -4, 7, -2); } g.stroke(); const e = (w - 2.3) / 2; g.beginPath(); g.ellipse(k ? -4.6 : -1.6, 5.4, 3.5 + e, 2.6 + e, -.35, 0, T); if (k) { g.moveTo(8.8 + e, 3.4); g.ellipse(5.4, 3.4, 3.5 + e, 2.6 + e, -.35, 0, T); } g.fill(); } g.restore(); };
  V.vinilo = {
    s(z, t, f) {
      const g = ctx, [c, dk, lt, rgb] = LC[z.v | 0], a = rkBack(sat(t / .22)) * (1 - sua((t - .85) / .3)), R = 39 * a; if (a <= .02) return; luz(0, 0, 96 * a, rgb, .5);
      const n = 20; for (let i = 0; i < n; i++) { const q = i / n * T, h = a * (6 + 22 * abs(sin(t * 9 + i * 1.9) * .6 + (sd(floor(t * 11) + i * 7) - .4) * .8) * (1 - .4 * f)), w = R * 5 / n; g.save(); g.rotate(q); g.fillStyle = '#10141f'; g.fillRect(R + 5, -w / 2 - 1.3, h + 3, w + 2.6); g.fillStyle = c; g.fillRect(R + 6.4, -w / 2, h, w); g.fillStyle = lt; g.fillRect(R + 6.4 + h - 3, -w / 2, 3, w); g.restore(); }
      sombra(3, 4, R + 2, R + 2, .35); g.rotate(t * 9); g.fillStyle = '#0c0e16'; g.beginPath(); g.arc(0, 0, R, 0, T); g.fill(); g.fillStyle = '#1c2030'; g.beginPath(); g.arc(0, 0, R * .94, 0, T); g.fill();
      g.fillStyle = '#3a4260'; for (const q of [.35, PI + .35]) { g.beginPath(); g.arc(0, 0, R * .92, q, q + .42); g.arc(0, 0, R * .5, q + .34, q + .1, true); g.fill(); }
      g.strokeStyle = '#0c0e16'; g.lineWidth = 1.3; for (const k of [.84, .74, .64, .54]) { g.beginPath(); g.arc(0, 0, R * k, 0, T); g.stroke(); }
      g.fillStyle = dk; g.beginPath(); g.arc(0, 0, R * .43, 0, T); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, R * .38, 0, T); g.fill(); g.fillStyle = lt; g.beginPath(); g.arc(0, 0, R * .38, 0, 1.1); g.lineTo(0, 0); g.fill();
    },
    a(z, t) { const [c, , lt] = LC[z.v | 0], g = ctx; for (let i = 0; i < 6; i++) { const u = (t - .06 - i * .05) / .8; if (u <= 0 || u >= 1) continue; const q = i / 6 * T + z.seed, d = 40 + 62 * sal(u), b = sin(u * 7 + i) * .13; g.globalAlpha = sat(u * 8) * sat((1 - u) * 3); nota(cos(q + b) * d, sin(q + b) * d - 8 * u, .8 + .55 * sin(PI * u), i % 2 ? c : lt, i % 2); } } };

  // ================================================================ giro completo con el arma de verdad, unida a su estela (Reaper, Link, Finn, Eren)
  const ARMA = {
    segador: (L, K) => { const { O, V: Vo, L: Li, ball } = K; Li('M6 0L' + (L * .93) + ' 0', '#2a1c26', 7); Li('M6 0L' + (L * .92) + ' 0', '#6a4a58', 3.6); for (let i = 0; i < 4; i++) Li(`M${L * .34 + i * 6} -3L${L * .34 + i * 6 + 3} 3`, '#d6c4b0', 2);
      const x = L * .9, h = P2(`M${x - 5} 8L${x + 6} 9Q${x + 14} 40 ${x - 22} 74Q${x - 3} 40 ${x - 8} 4Z`); O(h, '#8e9abb', '#171324', 2.6); O(P2(`M${x + 5} 10Q${x + 11} 40 ${x - 20} 71Q${x + 1} 40 ${x + 1} 9Z`), '#f1f5ff', null, 0); ball(x, 0, 6.5, '#7b3fd1'); },
    explorador: (L, K) => { const { O, L: Li, ball } = K; O(P2(`M20 -6L${L - 16} -5.4L${L} 0L${L - 16} 5.4L20 6Z`), '#c3d6f2', '#16233f', 2.4); O(P2(`M20 -5L${L - 16} -4.4L${L - 2} 0L20 0Z`), '#f4f9ff', null, 0); Li(`M24 0L${L - 22} 0`, '#7fa2d6', 1.4); Li('M2 0L17 0', '#1c2350', 7); Li('M3 0L16 0', '#5a4bd0', 3.8); O(P2('M14 -14Q22 -9 21 0Q22 9 14 14L17 3L17 -3Z'), '#5546c9', '#16163a', 2); ball(19, 0, 3.2, '#ffd34d'); },
    aventurero: (L, K, o) => { const { O, L: Li, ball } = K, v = o && o.grass > 0; O(P2(`M20 -6L${L - 14} -5L${L} 0L${L - 14} 5L20 6Z`), v ? '#3fae4d' : '#f0b429', v ? '#0f3a1b' : '#5a3206', 2.4); O(P2(`M20 -5L${L - 14} -4L${L - 2} 0L20 0Z`), v ? '#a5ee8f' : '#ffe58a', null, 0); Li('M3 0L16 0', v ? '#1d5e2c' : '#7a3b16', 6); O(P2('M15 -12L20 -12L20 12L15 12Z'), v ? '#2f8a3f' : '#d9861b', '#3a1c08', 2); ball(17, 0, 2.6, '#ff5a4a'); },
    capitan: (L, K) => { const { O, L: Li } = K; O(P2(`M22 -4L${L - 8} -4L${L} 4L22 4Z`), '#c9d2de', '#1b222e', 2.2); O(P2(`M22 -3L${L - 8} -3L${L - 6} -.5L22 -.5Z`), '#ffffff', null, 0); for (let x = 32; x < L - 12; x += 13) Li(`M${x} -3L${x + 5} 3.4`, '#66707f', 1.2); Li('M4 0L20 0', '#22262e', 6.4); Li('M5 0L18 0', '#5c6472', 3.2); }
  };
  const ESTELA = { segador: ['#1d1030', '#5b2fa8', '#b58cff', '#f3eaff', '190,140,255'], explorador: ['#0f2a52', '#2f7fe0', '#9fdcff', '#ffffff', '130,200,255'], aventurero: ['#5a3206', '#e8961c', '#ffe07a', '#fffbe6', '255,210,90'], capitan: ['#1f2b38', '#7890a8', '#d3e2f0', '#ffffff', '210,225,240'] };
  F.giro = (s, x, y) => {
    const o = s.o || P, id = o && o.c && !o.skin && !o.c.de ? o.c.id : ''; if (s.style !== 'blade' || s.arc < 6 || !ARMA[id]) return false;
    const g = ctx, f = s.t / s.life, R = s.range, c = id === 'aventurero' && o.grass > 0 ? ['#0f3a1b', '#2f9a43', '#a5ee8f', '#f2ffe9', '140,240,130'] : ESTELA[id], e = 1 - (1 - f) ** 2.2, d = s.flip < 0 ? -1 : 1, fin = sat((1 - f) / .28), giro = s.ang + d * (T * 1.06 * e - .35), cola = min(4.3, T * e + .1) * (.35 + .65 * fin);
    o.nuSin = game.t + .06;   // mientras gira, la mano no dibuja la suya
    g.save(); g.translate(x, y); g.rotate(giro); g.scale(1, d); g.lineJoin = g.lineCap = 'round';
    const n = 30, luna = (r1, r0, k, c_) => { g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, a = -cola * k * u, r = r1 - 1.5 * sin(u * 9); g.lineTo(cos(a) * r, sin(a) * r); } for (let i = n; i >= 0; i--) { const u = i / n, a = -cola * k * u, w = (r1 - r0) * (1 - u) ** .8, r = r1 - w; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fillStyle = c_; g.fill(); };
    g.globalAlpha = .8 * fin; luna(R, R * .5, 1, c[0]); g.globalAlpha = .92 * fin; luna(R * .985, R * .6, .9, c[1]); luna(R * .965, R * .74, .72, c[2]); luna(R * .95, R * .85, .5, c[3]);
    g.globalAlpha = fin; if (!pocos()) for (let i = 0; i < 9; i++) { const a = -cola * (.25 + .8 * sd(i + 3)), r = R * (.62 + .34 * sd(i * 5)), l = .1 + .16 * sd(i * 7); g.strokeStyle = i % 2 ? c[2] : c[3]; g.lineWidth = 1.6 + 1.6 * sd(i); g.beginPath(); g.arc(0, 0, r, a - l, a); g.stroke(); }
    g.save(); g.globalAlpha = fin * .35; g.translate(4, 7); g.strokeStyle = '#05060c'; g.lineWidth = 9; g.beginPath(); g.moveTo(16, 0); g.lineTo(R * .9, 0); g.stroke(); g.restore(); g.globalAlpha = sat(fin * 1.6);
    luz(R * .85, 0, 34, c[4], .7 * fin); ARMA[id](R * .97, kit(c[2], c[0]), o); g.restore(); return true;
  };

  // ================================================================ Ryu: el Hadouken es una bola de ki con cuerpo: concha, remolino dentro, corazón blanco y melena hacia atrás
  F.hadou = (b, x, y, a) => {
    const g = ctx, C = Estallidos.paleta(b.color || '#60a5fa', 'ki'), R = b.r * (b.r > 30 ? 1 : 1.35), big = b.r > 30, t = b._ht0 === undefined ? (b._ht0 = game.t, 0) : game.t - b._ht0, q = game.t, nace = sal(t / .12), osc = Pulido.mix(C.deep, '#050a1c', .55), v = Luces.lee(C.mid), rgb = v[0] + ',' + v[1] + ',' + v[2];
    g.save(); g.translate(x, y); sombra(5, 12 + R * .3, R * .95 * nace, R * .8 * nace, .26); luz(0, 0, R * 2.5, rgb, .6); g.rotate(a);
    const n = pocos() ? 4 : big ? 7 : 5, L = R * (big ? 2.7 : 3.7) * nace, m = 9;
    for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) { const p = [], k = i / (n - 1) * 2 - 1, l = L * (1 - .32 * abs(k)) * (.86 + .14 * sin(q * 17 + i * 2.3)) * [1, .84, .52][c]; for (let j = 0; j <= m; j++) { const u = j / m; p.push(R * .35 - u * l, k * R * (.82 - .5 * u) + sin(u * 6 - q * 22 + i * 1.9) * R * .3 * u); } cinta(p, u => R * [.86, .58, .24][c] * (1 - u) ** .75, [osc, C.mid, C.light][c]); }
    const D = (r, c, dx) => { g.fillStyle = c; g.beginPath(); g.arc(dx || 0, 0, r * nace, 0, T); g.fill(); }; D(R * 1.1, osc); D(R, C.mid); D(R * .84, Pulido.mix(C.mid, C.light, .45), R * .05);
    g.save(); g.rotate(q * 13); for (let i = 0; i < 3; i++) { g.rotate(T / 3); const p = []; for (let j = 0; j <= 8; j++) { const u = j / 8, w = u * 2.5, r = R * (.9 - .55 * u) * nace; p.push(cos(w) * r, sin(w) * r); } cinta(p, u => R * .24 * sin(PI * (.08 + .9 * u)), i ? C.light : '#ffffff'); } g.restore();
    D(R * .44, '#ffffff', R * .16); g.fillStyle = C.light; g.beginPath(); g.arc(0, 0, R * 1.24, -.95, .95); g.arc(-R * .3, 0, R * 1.36, .78, -.78, true); g.fill();   // el aire que empuja por delante
    if (big) for (let i = 0; i < 3; i++) { const w = q * 9 + i * 2.1, r = R * 1.18; Nuevas.chispazo(cos(w) * r, sin(w) * r, cos(w + 1.2) * r * 1.12, sin(w + 1.2) * r * 1.12, i + 5, R * .16, C.light, 2); }
    g.restore();
  };

  // ================================================================ portal de Rick: remolino líquido calculado una vez en tonos planos, con el labio irregular
  let POR = null;
  function remolino() {
    const N = MOBILE ? 256 : 420, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), I = g.createImageData(N, N), D = I.data, K = [[23, 74, 16], [66, 152, 22], [126, 214, 30], [190, 250, 84], [240, 255, 206]];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + .5) / N * 2 - 1, y = (j + .5) / N * 2 - 1, d = hypot(x, y), a = atan2(y, x); if (d > 1) continue;
      const lab = .9 + .022 * sin(a * 9 + 1) + .018 * sin(a * 14 + 4) + .014 * sin(a * 23 + 2), w = a + 3.1 * log(d + .09), v = .5 * sin(w * 3 + .7 * sin(a * 4 + d * 9)) + .28 * sin(w * 7 + 2 + 1.1 * sin(d * 14 - a * 2)) + .16 * sin(w * 13 + d * 20);
      let h = 1.75 + v * 1.7 + (.42 - d) * 2.6; if (d < .16) h = max(h, 4.4 - d * 5); const bor = lab - d; if (bor < .13) h = bor < .035 ? .2 : 3.35 + v * .7;
      h = max(0, min(3.999, h)); const k = floor(h), u = sat((h - k - .5) * 7 + .5), A = K[k], B = K[k + 1], p = (j * N + i) * 4; for (let q = 0; q < 3; q++) D[p + q] = A[q] + (B[q] - A[q]) * u; D[p + 3] = 255 * sat(bor * N * .4);
    }
    g.putImageData(I, 0, 0); return POR = c;
  }
  addEventListener('load', () => setTimeout(() => POR || remolino(), 1900));
  F.portalRick = (x, y, R, giro, t) => { const g = ctx, c = POR || remolino(), r = R * 1.1; g.save(); g.translate(x, y); g.scale(1 + .025 * sin(t * 5), 1 + .025 * sin(t * 5 + 2)); g.rotate(giro); g.globalAlpha = 1; g.drawImage(c, -r, -r, r * 2, r * 2);
    g.rotate(-giro * 1.6); for (let i = 0; i < 9; i++) { const a = i / 9 * T + sd(i), u = (t * (.7 + .5 * sd(i * 3)) + sd(i * 7)) % 1, d = R * (.98 + .16 * u), s = R * .055 * sin(PI * u); if (s < .6) continue; for (const [e, k] of [[1.5, '#174a10'], [0, i % 3 ? '#a6ea3a' : '#f0ffce']]) { g.fillStyle = k; g.beginPath(); g.arc(cos(a) * d, sin(a) * d, s + e, 0, T); g.fill(); } } g.restore(); };

  // ================================================================ Clippy: el clip de alambre sobre su hoja amarilla, de pie, mirando a quien ayuda
  F.clippy = (t, alto) => {
    const g = ctx, { O, L, D } = kit('#dfe6f2', '#5c6a86'), b = sin(t * 3) * 1.5, ce = max(0, sin(t * 2.2)) * 2.4;
    sombra(5, 9, 21, 21, .32); g.rotate(-.1 + sin(t * 1.6) * .05); O(P2('M-19 -19L19 -19L19 12L12 20L-19 20Z'), '#ffe873', '#6d4c05', 2); O(P2('M19 12L12 20L11.5 12Z'), '#d9b13a', '#6d4c05', 1.4); for (const y of [-11, -4, 3, 10]) L(`M-15 ${y}L${y > 5 ? 8 : 15} ${y}`, '#e5bd45', 1.2);
    g.translate(0, -3 + b); g.rotate(sin(t * 2.4) * .07); const c = 'M-3.5 -4L-3.5 9Q-3.5 14 1 14Q5.5 14 5.5 9L5.5 -13Q5.5 -21 -1.5 -21Q-9 -21 -9 -13L-9 11Q-9 20 1 20Q11 20 11 11L11 -6'; L(c, '#141a2b', 7.4); L(c, '#8c9ab5', 4.4); L(c, '#eef3fc', 2);
    for (const s of [-1, 1]) { O(P2(`M${s * 6.4 - 5.6} -11a5.6 6.4 0 1 0 11.2 0a5.6 6.4 0 1 0 -11.2 0`), '#ffffff', '#141a2b', 1.7); const m = t % 3.4 > 3.25 ? .15 : 1; D(s * 6.4 + sin(t * .9) * 1.6, -10, 2.7 * m, '#141a2b', null); D(s * 6.4 + sin(t * .9) * 1.6 + .9, -11.1, .9 * m, '#ffffff', null); L(`M${s * 11.5} ${-19 - ce}Q${s * 7} ${-22.5 - ce} ${s * 2.5} ${-19.6 - ce}`, '#141a2b', 2.3); }
  };

  // ================================================================ Desdentao: vuela con las alas abiertas; su sombra, en el suelo
  const ALA = 'M8 1Q17 10 29 9Q47 5 63 -13Q56 -11 51 -11Q50 -20 44 -25Q41 -17 35 -16Q34 -26 27 -31Q25 -21 19 -18Q17 -24 12 -27Q12 -16 7 -10Z';
  F.alas = (o, t, ini) => { const q = o.pl; if (!q || !(q.flyF > 0)) return false; const g = ctx, a = .84 + .16 * sin(t * 8.5), { O, L } = kit('#2b2940', '#0d0c18'); for (const s of [-1, 1]) { g.save(); g.scale(s * a, 1); O(P2(ALA), '#272538', '#07060e', 1.6); O(P2('M10 1Q18 8 29 7Q46 3 60 -12Q44 -4 29 -2Q18 -1 9 -5Z'), '#403c5c', null, 0); for (const c of ['M28 7Q38 -4 50 -11', 'M27 7Q33 -7 35 -16', 'M22 6Q24 -9 19 -18']) L(c, '#565077', 1.5); g.restore(); } return true; };
  S.furia = (Q, t) => { if (!(Q.flyF > 0) || Q.nuK) return; const g = ctx, a = .84 + .16 * sin(t * 8.5); g.save(); g.translate(15, 27); g.rotate(Q.angle - PI / 2); g.scale(1.15, 1.15); g.globalAlpha = .28; g.fillStyle = '#05060c'; for (const s of [-1, 1]) { g.save(); g.scale(s * a, 1); g.fill(P2(ALA)); g.restore(); } g.beginPath(); g.ellipse(0, -2, 13, 19, 0, 0, T); g.fill(); g.restore(); };
})();
