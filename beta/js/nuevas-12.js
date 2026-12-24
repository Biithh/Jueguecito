'use strict';
// =============================================================== ultis que no se veían (beta): solo dibujo, con los mismos daños y duraciones
// Rayo McQueen (fuego en las ruedas), Mario (Superestrella), Motosierra (cadena suelta), Demonio (sello del infierno), Crash (supertornado),
// Reaper (Cosecha y sus almas), Spider-Man (telaraña), Giro (yoyós), Kirby (aspirar) y Lobezno (Frenesí). S[id] = lo que lleva puesto; F.* lo llaman 07-ultis, 14-aspecto y 120-cazadores.
(() => {
  const { V, S, F, zona, luego, tiembla, luz, sombra, cinta, trazo, curva, vuelan, chispas, polvo, estrella, onoma, lugar, pocos, sat, sua, sal, sd, T } = Object.assign({ F: Nuevas.F }, Nuevas);
  const { luna, frente, hoja, pinta, add, aura } = Variantes, { sin, cos, PI, min, max, hypot, atan2, floor, abs } = Math;
  const buff = (Q, id) => Q.ultBuff && Q.ultBuff.id === id ? Q.ultBuff.t : 0, ini = new WeakMap();
  // cuánto se ve algo que dura: entra en a segundos y se va en los últimos b. queda = lo que le queda
  function entra(Q, queda, t, a, b) { let q = ini.get(Q); if (queda <= 0) { if (q) ini.delete(Q); return 0; } if (!q || t < q.v || t - q.v > .5) ini.set(Q, q = { t, v: t }); q.v = t; q.d = t - q.t; return min(sua(q.d / a), sua(queda / b)); }
  const lleva = Q => (ini.get(Q) || { d: 9 }).d;
  // por dónde ha pasado (cada pantalla lo calcula con lo que ve): [x, y, cuándo]
  const huellas = new WeakMap(); function rastro(Q, t, dura, paso) { let h = huellas.get(Q); if (!h) huellas.set(Q, h = []); const u = h[h.length - 1]; if (u && (t < u[2] || hypot(Q.x - u[0], Q.y - u[1]) > 260)) h.length = 0; if (!h.length || hypot(Q.x - h[h.length - 1][0], Q.y - h[h.length - 1][1]) > paso) h.push([Q.x, Q.y, t]); while (h.length && t - h[0][2] > dura) h.shift(); return h; }

  // ================================================================ Rayo McQueen: Velocidad de campeón
  const RY = ['#7a1404', '#f04a12', '#ffa52a', '#fff2a8'];
  S.rayo = (Q, t) => {
    const k = entra(Q, Q.champ || 0, t, .25, .5); if (!k) { huellas.delete(Q); return; } const g = ctx, a = Q.angle, h = rastro(Q, t, .75, 9), n = h.length;
    g.globalAlpha = 1; luz(-cos(a) * 34, -sin(a) * 34, 62, '255,130,40', .8 * k);
    for (const s of [-1, 1]) {   // una lengua de fuego por rueda, pegada a por donde ha pasado
      if (n > 1) { const p = []; for (let i = 0; i < n; i++) { const A = h[max(0, i - 1)], B = h[min(n - 1, i + 1)], b = atan2(B[1] - A[1], B[0] - A[0]); p.push(h[i][0] - Q.x - sin(b) * 12 * s, h[i][1] - Q.y + cos(b) * 12 * s); } g.globalAlpha = .5 * k; cinta(p, u => 9 * u + 1, '#1a1216'); g.globalAlpha = 1;
        for (let i = 0; i < n; i++) { const v = (t - h[i][2]) / .75, x = p[i * 2], y = p[i * 2 + 1], b = atan2(-y, -x) + PI; Remates.llama([RY[0], RY[1], RY[1], RY[2]], i + s * 40, .1 + .8 * v, x, y - 9 * v, 17 * (1 - .4 * v), b, k * (1 - v * v), 1.7); }
        for (let i = 0; i < n; i++) { const v = (t - h[i][2]) / .75; if (v < .6) Remates.llama([RY[1], RY[2], RY[3], '#ffffff'], i + s * 60, .1 + v, p[i * 2], p[i * 2 + 1] - 9 * v, 9 * (1 - v), a + PI, k * (1 - v * 1.6), 1.5); } }
      lugar(0, 0, a, 1, () => { for (let i = 0; i < 3; i++) { const v = (t * 5 + i / 3 + s * .2) % 1; Remates.llama(RY, i + floor(t * 5 + i / 3) * 3 + s, .06 + .8 * v, -23 - 24 * v, s * 12, 17 * (1 - .4 * v), PI, k * (1 - v * v), 1.9); } });
    }
    g.globalAlpha = k; lugar(0, 0, a, 1, () => { add(() => { for (let i = 0; i < (pocos() ? 5 : 9); i++) { const v = (t * 3.4 + sd(i * 3)) % 1, y = (sd(i * 7 + floor(t * 3.4 + sd(i * 3))) - .5) * 66, L = 44 + 40 * sd(i); g.globalAlpha = k * sin(PI * v) * .7; cinta([60 - 150 * v, y, 60 - 150 * v - L, y], u => 2.6 * (1 - u) + .3, '#fff4c0'); } }); });
  };
  // banderazo: la onda es una tira de cuadros blancos y negros que se abre
  V.rysalida = { s(z, t, f) { const g = ctx, u = sal(f * 1.5), k = 1 - sua((f - .35) / .65), R = 40 + 150 * u, n = 32, w = 13 * (1 - .4 * f); g.globalAlpha = k * .95; for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { const b = T * (i + (q ? 0 : 0)) / n + f, r = R - q * w; g.beginPath(); g.arc(0, 0, r, b, b + T / n + .004); g.arc(0, 0, max(1, r - w), b + T / n + .004, b, true); g.closePath(); g.fillStyle = (i + q) % 2 ? '#15131a' : '#f7f4ec'; g.fill(); } g.globalAlpha = k; luz(0, 0, 150, '255,150,40', .6 * k); },
    a(z, t, f) { onoma('¡KA-CHOW!', 0, -62, 34, '#ffd83a', '#a3120c', t, .95, -.1); chispas(16, z.seed, t, .5, 480, '#ffd86a'); const p = 1 - sat(t / .22); if (p > 0) add(() => { ctx.globalAlpha = p; lugar(cos(z.a) * 24 - sin(z.a) * 9, sin(z.a) * 24 + cos(z.a) * 9, .3, 1, () => estrella(70 * (1.2 - p * .4), 4, 4, '#ffffff')); }); } };
  F.velocidadCampeon = () => { zona('rysalida', P.x, P.y, 150, .95, { sigue: 1 }); tiembla(6); };

  // ================================================================ Mario: Superestrella
  const MR = ['#ff4b3e', '#ff9d2e', '#ffe23c', '#52dc5c', '#3fb2ff', '#b070ff'], RG = ['255,75,62', '255,157,46', '255,226,60', '82,220,92', '63,178,255', '176,112,255'];
  const astro = () => hoja('mrastro', 44, 44, g => { g.translate(22, 22); const p = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + PI * i / 5, r = i % 2 ? 9.5 : 18; p.push([cos(a) * r, sin(a) * r]); } g.beginPath(); p.forEach((q, i) => { const m = p[(i + 1) % 10]; g[i ? 'quadraticCurveTo' : 'moveTo'](...(i ? [q[0], q[1], (q[0] + m[0]) / 2, (q[1] + m[1]) / 2] : [(q[0] + m[0]) / 2, (q[1] + m[1]) / 2])); }); const m = p[1]; g.quadraticCurveTo(p[0][0], p[0][1], (p[0][0] + m[0]) / 2, (p[0][1] + m[1]) / 2); g.closePath(); g.lineWidth = 4; g.strokeStyle = '#5a3206'; g.stroke(); const G = g.createLinearGradient(-10, -14, 10, 14); G.addColorStop(0, '#fff6a6'); G.addColorStop(.5, '#ffd42a'); G.addColorStop(1, '#ec9410'); g.fillStyle = G; g.fill(); g.fillStyle = '#2a1608'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 3.4, 0, 1.6, 3.8, 0, 0, T); g.fill(); } });
  S.saltarin = (Q, t) => {
    const k = entra(Q, Q.star || 0, t, .2, .6); if (!k) { huellas.delete(Q); return; } const g = ctx, c = floor(t * 9) % 6, h = rastro(Q, t, .55, 8), n = h.length, few = pocos();
    if (n > 2) for (let j = 0; j < 6; j++) { const p = []; for (let i = 0; i < n; i++) { const A = h[max(0, i - 1)], B = h[min(n - 1, i + 1)], b = atan2(B[1] - A[1], B[0] - A[0]), o = (j - 2.5) * 5.4 + 2.4 * sin(t * 11 - i * .8); p.push(h[i][0] - Q.x - sin(b) * o, h[i][1] - Q.y + cos(b) * o); } g.globalAlpha = .82 * k; cinta(p, u => 6.4 * sat(u * 2.2), MR[j]); }
    g.globalAlpha = k; luz(0, 0, 74 + 6 * sin(t * 18), RG[c], .95); luz(0, 0, 44, '255,250,210', .5);
    for (let i = 0; i < 12; i++) { const a = t * 3.2 + T * i / 12, R = (i % 2 ? 40 : 50) + 4 * sin(t * 13 + i * 2.6), w = T / 24 * 1.08; g.globalAlpha = .8 * k; g.fillStyle = MR[(i + c) % 6]; g.beginPath(); g.moveTo(cos(a - w) * 8, sin(a - w) * 8); g.lineTo(cos(a - w) * R * .8, sin(a - w) * R * .8); g.quadraticCurveTo(cos(a) * R * 1.16, sin(a) * R * 1.16, cos(a + w) * R * .8, sin(a + w) * R * .8); g.lineTo(cos(a + w) * 8, sin(a + w) * 8); g.fill(); } luz(0, 0, 34, '255,255,235', .7 * k);
    add(() => { for (let i = 0; i < 6; i++) { const a = t * 2.6 + T * i / 6; g.globalAlpha = .7 * k; cinta([cos(a) * 22, sin(a) * 22, cos(a + .12) * 40, sin(a + .12) * 40, cos(a + .3) * (56 + 8 * sin(t * 9 + i * 2)), sin(a + .3) * (56 + 8 * sin(t * 9 + i * 2))], u => 13 * (1 - u) + .4, MR[(i + c) % 6]); } });
    for (let i = 0; i < (few ? 3 : 5); i++) { const a = -t * 3.4 + T * i / 5, r = 60 + 5 * sin(t * 6 + i * 1.7); g.globalAlpha = k; pinta(astro(), cos(a) * r, sin(a) * r, .35 * sin(t * 7 + i), .62 + .12 * sin(t * 9 + i * 2)); }
    for (let i = 0; i < (few ? 4 : 9); i++) { const v = t * 1.5 + sd(i * 3), u = v % 1, m = floor(v) * 7 + i, a = sd(m) * T, d = 26 + 46 * u; g.globalAlpha = k * sin(PI * u); lugar(cos(a) * d, sin(a) * d, t * 3, 1, () => estrella(7.5 * (1 - u * .4), 1.5, 4, m % 2 ? '#ffffff' : '#fff3a0')); }
  };
  V.mrestrella = { a(z, t, f) { const g = ctx, u = sal(f * 1.6), k = 1 - f; for (let i = 0; i < 6; i++) { g.globalAlpha = k * .9; frente(max(5, (150 - i * 13) * u), 9 * k + 1, 40, z.seed, .15, MR[i]); } vuelan(pocos() ? 6 : 12, z.seed, t, .75, 420, (i, x, y, v) => { g.globalAlpha = 1 - v; pinta(astro(), x, y, i + t * 5, .8 * (1 - v * .5)); }); } };
  F.superestrella = () => { zona('mrestrella', P.x, P.y, 150, .8, { sigue: 1 }); tiembla(5); };

  // ================================================================ Motosierra: la cadena se suelta y corre a su alrededor
  const sierra = () => hoja('mssierra', 132, 132, g => { g.translate(66, 66); const n = 26, R = 50; for (let i = 0; i < n; i++) { const a = T * i / n; g.save(); g.rotate(a); g.translate(R, 0); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#160d12'; if (i % 2) { g.beginPath(); g.moveTo(2, -5.4); g.lineTo(12.5, 5.4); g.quadraticCurveTo(7, 4.4, 2, 5.4); g.closePath(); g.stroke(); g.fillStyle = '#eef2f6'; g.fill(); g.fillStyle = '#c81a22'; g.beginPath(); g.moveTo(8, 1.6); g.lineTo(12.2, 5.1); g.quadraticCurveTo(9.5, 4.2, 7, 4.6); g.fill(); } g.beginPath(); g.roundRect(-4, -5.2, 7.4, 10.4, 3); g.stroke(); g.fillStyle = i % 2 ? '#8b93a0' : '#5a616e'; g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-2.6, -3.6, 1.6, 7); g.fillStyle = '#20222a'; g.beginPath(); g.arc(.6, 0, 1.3, 0, T); g.fill(); g.restore(); } });
  S.motosierra = (Q, t) => {
    const k = entra(Q, buff(Q, 'frenzy2'), t, .3, .4); if (!k) return; const g = ctx, few = pocos(), y = 1.5 * sin(t * 70), m = .55 + .45 * k; luz(0, 0, 78, '220,30,30', .5 * k);
    g.globalAlpha = .34 * k; for (let i = 0; i < 3; i++) { const a = t * 13 + i * T / 3; luna(63 * m, a - 1.5, a, 17, '#ff5a3a'); } g.globalAlpha = k; sombra(3, 6, 54 * m, 54 * m, .16); pinta(sierra(), y, -y, t * 13, m);
    for (let i = 0; i < (few ? 5 : 11); i++) { const v = t * 2.6 + sd(i * 3), u = v % 1, q = floor(v) * 11 + i, a = sd(q) * T, d = 52 * m + 46 * u * (.6 + sd(q * 3)), x = cos(a) * 50 * m - sin(a) * (d - 50 * m) + cos(a) * (d - 50 * m) * .5, z = sin(a) * 50 * m + cos(a) * (d - 50 * m) + sin(a) * (d - 50 * m) * .5, b = a + 1.1; g.globalAlpha = k * (1 - u * u); if (i % 3) cinta([x, z, x - cos(b) * 13, z - sin(b) * 13], w => 5.5 * (1 - w) * (1 - .5 * u) + .3, i % 2 ? '#c3141c' : '#8d0a14'); else add(() => trazo([x, z, x - cos(b) * 15, z - sin(b) * 15], 2, '#ffd27a')); }
  };

  // ================================================================ Demonio: Infierno
  const DE = ['#142a8c', '#2f6cf0', '#7cc8ff', '#f2fbff'];
  const sello = () => hoja('dmsello', 260, 260, g => { g.translate(130, 130); const p = []; for (let i = 0; i < 5; i++) p.push([cos(-PI / 2 + T * i / 5) * 98, sin(-PI / 2 + T * i / 5) * 98]); const linea = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 112, 0, T); g.moveTo(99, 0); g.arc(0, 0, 99, 0, T); for (let i = 0; i < 5; i++) { const a = p[i], b = p[(i + 2) % 5], n = 9; for (let j = 0; j <= n; j++) { const u = j / n, d = j && j < n ? (sd(i * 13 + j) - .5) * 5 : 0; g[j ? 'lineTo' : 'moveTo'](a[0] + (b[0] - a[0]) * u + d, a[1] + (b[1] - a[1]) * u - d); } } for (let i = 0; i < 20; i++) { const a = T * i / 20; for (let j = 0; j < 3; j++) { const r = 102 + sd(i * 3 + j) * 7, b = a + (sd(i * 7 + j) - .5) * .16; g[j ? 'lineTo' : 'moveTo'](cos(b) * r, sin(b) * r); } } g.stroke(); }; linea(11, 'rgba(8,8,24,.62)'); linea(5, '#1d4bd6'); linea(2.2, '#a9dcff'); });
  V.dminfierno = { s(z, t, f) {
    const g = ctx, k = min(sua(t / .35), sua((z.life - t) / .6)), m = .4 + .6 * sal(t / .4); g.globalAlpha = .5 * k; g.drawImage(rkGlowSpr('6,6,26'), -150 * m, -150 * m, 300 * m, 300 * m); g.globalAlpha = k; luz(0, 0, 165, '50,110,255', .5 + .12 * sin(t * 9)); pinta(sello(), 0, 0, t * .35, m); g.globalAlpha = k * (.35 + .25 * sin(t * 6)); add(() => pinta(sello(), 0, 0, t * .35, m));
    g.globalAlpha = 1; const n = pocos() ? 14 : 30; for (let i = 0; i < n; i++) { const v = t * (1.6 + .5 * sd(i)) + sd(i * 3), u = v % 1, q = floor(v) * 9 + i, a = T * (i + .6 * sd(q)) / n + t * .35, R = 112 * m; Remates.llama([DE[0], DE[1], DE[1], DE[2]], q, .06 + .85 * u, cos(a) * R, sin(a) * R - 12 * u, 21, -PI / 2 + .3 * sin(t * 5 + i), k * min(1, u * 6) * (1 - sua((u - .75) / .25)), 1.7); if (i % 2) Remates.llama([DE[1], DE[2], DE[3], '#ffffff'], q + 3, .06 + .8 * u, cos(a) * R, sin(a) * R + 2 - 10 * u, 11, -PI / 2, k * min(1, u * 6) * (1 - u), 1.6); }
  } };
  S.demonio = (Q, t) => { const k = entra(Q, buff(Q, 'hell'), t, .3, .4); if (!k) return; aura(t, 15, .9 * k, DE, 20); };
  F.infierno = () => { zona('dminfierno', P.x, P.y, 120, 8, { sigue: 1 }); tiembla(7); };

  // ================================================================ Crash: Supertornado (embudo visto desde arriba, que se bambolea)
  const CR = ['#6a2608', '#d9621c', '#ffab54', '#fff1cf'];
  const fruta = () => hoja('crfruta', 30, 30, g => { g.translate(15, 16); g.lineWidth = 2.4; g.strokeStyle = '#4a1230'; g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-13, 5, -11, -9, 0, -6); g.bezierCurveTo(11, -9, 13, 5, 0, 10); g.stroke(); const G = g.createLinearGradient(-6, -7, 6, 9); G.addColorStop(0, '#ffc04a'); G.addColorStop(.5, '#f2602c'); G.addColorStop(1, '#a51f5e'); g.fillStyle = G; g.fill(); g.strokeStyle = '#2f7d2c'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(1, -11, 6, -12); g.stroke(); });
  const tabla = () => hoja('crtabla', 44, 20, g => { g.translate(22, 10); g.lineWidth = 2.4; g.strokeStyle = '#2e1808'; g.beginPath(); g.moveTo(-18, -5); g.lineTo(15, -6); g.lineTo(11, -1); g.lineTo(18, 5); g.lineTo(-16, 6); g.lineTo(-12, 1); g.closePath(); g.stroke(); g.fillStyle = '#b9782f'; g.fill(); g.strokeStyle = '#8a5420'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-11, -1); g.lineTo(9, -2); g.moveTo(-9, 3); g.lineTo(12, 2.4); g.stroke(); });
  S.remolino = (Q, t) => {
    const k = entra(Q, Q.tornado || 0, t, .3, .45); if (!k) return; const g = ctx, few = pocos(), n = few ? 5 : 8, R = 97 * (.35 + .65 * k), bx = 9 * sin(t * 5.2), by = 9 * cos(t * 4.3); g.globalAlpha = k; sombra(8, 12, R * .94, R * .9, .28);
    for (let i = 0; i < (few ? 6 : 11); i++) { const v = t * 1.7 + sd(i * 3), u = v % 1, a = sd(floor(v) * 7 + i) * T + t * 4; Volumen.pon('polvo', Volumen.humo('#7a5a38', '#b08a5c', '#e2c79a'), .05 + .3 * u, cos(a) * R * (.8 + .3 * u), sin(a) * R * (.8 + .3 * u), 17 + 14 * u, a, k * .6 * (1 - u)); }
    for (let c = 0; c < n; c++) { const v = c / (n - 1), r = R * (1 - .8 * v), x = bx * (1 - v), y = by * (1 - v), w = t * (8 + 13 * v) + c * 1.7; lugar(x, y, 0, 1, () => { for (let b = 0; b < 2; b++) { const a = w + b * PI, L = 2.35; g.globalAlpha = k * (.55 + .35 * v); luna(r, a, a + L, r * .3 + 5, CR[(c + b) % 2 ? 1 : 2], CR[0], 1.4); g.globalAlpha = k * .9; luna(r - 1.5, a + L * .42, a + L - .12, r * .1 + 2, CR[3]); } }); }
    for (let i = 0; i < (few ? 4 : 8); i++) { const a = t * (5 + 1.4 * sd(i)) + T * i / 8, r = R * (.72 + .3 * sin(t * 2.3 + i * 1.9)); g.globalAlpha = k; if (i % 3 === 2) pinta(tabla(), cos(a) * r, sin(a) * r, t * 9 + i, .8); else pinta(fruta(), cos(a) * r, sin(a) * r, t * 6 + i, .78); }
    g.globalAlpha = k * .55; g.drawImage(rkGlowSpr('60,22,6'), -26, -26, 52, 52);
  };

  // ================================================================ Reaper: Cosecha
  const guadana = () => hoja('sgfilo', 150, 90, g => { g.translate(10, 78); const C = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(26, -50, 78, -72, 134, -56); g.bezierCurveTo(92, -56, 48, -36, 14, 4); g.closePath(); }; C(); g.lineWidth = 7; g.strokeStyle = '#0d0a16'; g.stroke(); const G = g.createLinearGradient(0, 0, 90, -70); G.addColorStop(0, '#2c2744'); G.addColorStop(.55, '#6d679a'); G.addColorStop(1, '#ece9ff'); g.fillStyle = G; g.fill(); g.beginPath(); g.moveTo(16, -18); g.bezierCurveTo(44, -50, 84, -64, 128, -56); g.lineWidth = 2; g.strokeStyle = '#ffffff'; g.stroke(); });
  V.sgcosecha = {
    s(z, t, f) { const k = min(sua(t / .2), sua((z.life - t) / .5)), g = ctx, n = pocos() ? 9 : 18; g.globalAlpha = .55 * k; g.drawImage(rkGlowSpr('10,6,20'), -165, -165, 330, 330); for (let i = 0; i < n; i++) { const v = t * 1.1 + sd(i * 3), u = v % 1, a = T * i / n + t * 3 + 2.4 * u, d = 34 + 104 * u; Volumen.pon('polvo', Volumen.humo('#0e0a18', '#2a2140', '#5c4b86'), .04 + .3 * u, cos(a) * d, sin(a) * d, 26 + 16 * u, a, k * .82 * (1 - u)); } },
    a(z, t, f) { const g = ctx, k = min(sua(t / .16), sua((z.life - t) / .35)), w = t * 15; for (let i = 0; i < 3; i++) { const a = w + i * T / 3; lugar(0, 0, a, .75 + .3 * k, () => { g.globalAlpha = .5 * k; luna(118, -1.5, .02, 40, 'rgba(150,120,235,.55)'); g.globalAlpha = .85 * k; luna(120, -.95, .02, 11, '#e9e2ff'); g.globalAlpha = k; pinta(guadana(), 80, 14, .62, .7); }); } }
  };
  F.cosecha = () => { zona('sgcosecha', P.x, P.y, 130, 1.3, { sigue: 1 }); tiembla(7); };
  // alma: cara de calavera de luz con un velo que ondea detrás
  F.alma = (b, x, y, a) => { const g = ctx, r = b.r * 1.35, t = game.t * 13 + (b._id || b.x * .02 || 0); luz(x, y, r * 2.8, '130,120,255', .6); lugar(x, y, a, r / 9, () => { const p = []; for (let i = 0; i <= 8; i++) p.push(3 - i * 5.2, 1.1 * i * .72 * sin(t - i * .85)); g.globalAlpha = .5; cinta(p, u => 19 * (1 - u) ** .8 + .4, '#6a62d8'); g.globalAlpha = .92; cinta(p.slice(0, 12), u => 14 * (1 - u) + .4, '#c9c6ff'); g.globalAlpha = 1; g.fillStyle = '#f7f6ff'; g.beginPath(); g.ellipse(2.4, 0, 8.4, 7.6, 0, 0, T); g.fill(); g.beginPath(); g.roundRect(6, -4.4, 6.4, 8.8, 2.6); g.fill(); g.fillStyle = '#231a4c'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(4.4, s * 3.5, 2.7, 2, s * .35, 0, T); g.fill(); } g.fillRect(8.6, -2.6, 3, .8); g.fillRect(8.6, -.4, 3, .8); g.fillRect(8.6, 1.8, 3, .8); }); };

  // ================================================================ Spider-Man: Red gigante
  const TN = 15, tela = (R, s) => { const P2 = [], A = i => T * i / TN + (sd(s + i % TN) - .5) * .2, L = i => R * (.84 + .16 * sd(s + (i % TN) * 3)); for (let i = 0; i < TN; i++) P2.push([A(i), L(i)]); return P2; };
  F.telarana = (z, x, y, fade) => {
    const g = ctx, t = z.t, s = floor(z.x + z.y) % 97, H = tela(z.r, s), u = sat(t / .26), b = u < 1 ? sal(u) : 1 + .045 * Math.exp(-(t - .26) * 7) * sin((t - .26) * 42), an = pocos() ? 6 : 9; g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = fade;
    const R2 = new Path2D(), G = new Path2D(); H.forEach(([a, l], i) => { R2.moveTo(cos(a) * 9, sin(a) * 9); R2.lineTo(cos(a) * l * b, sin(a) * l * b); const [c, m] = H[(i + 1) % TN], h = i === TN - 1 ? c + T : c; for (let j = 1; j <= an; j++) { const q = (j / (an + .35)) ** 1.25 * b, w = (a + h) / 2, d = (l + m) / 2 * q * .8; G.moveTo(cos(a) * l * q, sin(a) * l * q); G.quadraticCurveTo(cos(w) * d, sin(w) * d, cos(h) * m * q, sin(h) * m * q); } });
    g.translate(2, 4); g.strokeStyle = 'rgba(20,18,34,.38)'; g.lineWidth = 5.4; g.stroke(R2); g.lineWidth = 3.4; g.stroke(G); g.translate(-2, -4); g.strokeStyle = '#dfe6f2'; g.lineWidth = 4; g.stroke(R2); g.lineWidth = 2.3; g.stroke(G); g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.stroke(R2);
    if (u >= .7) H.forEach(([a, l], i) => { lugar(cos(a) * l * b, sin(a) * l * b, a, 1, () => { g.fillStyle = 'rgba(20,18,34,.3)'; g.beginPath(); g.ellipse(2, 4, 13, 10, 0, 0, T); g.fill(); g.fillStyle = '#eef2fa'; g.beginPath(); for (let j = 0; j < 14; j++) { const e = T * j / 14, r = j % 2 ? 7 : 13 + 6 * sd(i * 5 + j); g.quadraticCurveTo(cos(e - .22) * 6, sin(e - .22) * 6, cos(e) * r, sin(e) * r); } g.fill(); }); });
    for (let i = 0; i < 10; i++) { const [a, l] = H[(i * 4) % TN], v = (t * .8 + sd(i)) % 1; luz(cos(a) * l * v * b, sin(a) * l * v * b, 12, '230,240,255', .7 * sin(PI * v)); } g.restore();
  };
  const mordaza = () => hoja('armordaza', 60, 60, g => { g.translate(30, 30); const tira = (w, c) => { g.strokeStyle = c; g.lineWidth = w; for (const [a, d, q] of [[.5, -7, 6], [-.6, 5, -7], [.12, 1, 5], [1.35, -3, -5]]) { const x = cos(a), y = sin(a), l = 23; g.beginPath(); g.moveTo(-x * l - y * d, -y * l + x * d); g.quadraticCurveTo(-y * (d + q), x * (d + q), x * l - y * d, y * l + x * d); g.stroke(); } }; tira(6.2, 'rgba(30,28,48,.55)'); tira(3.8, '#e6ecf6'); tira(1.4, '#ffffff'); });
  V.arpresa = { a(z, t) { if (t < .2) return; const g = ctx, k = min(sua((t - .2) / .12), sua((z.life - t) / .3)); g.globalAlpha = k; for (const e of enemies) { if (e.dead || e.burrow || e.spawnT > 0 || hypot(e.x - z.x, e.y - z.y) > z.r) continue; const s = e.r / 21, y = t - .2 < .2 ? 1.5 - 2.5 * (t - .2) : 1; pinta(mordaza(), e.x - z.x, e.y - z.y, (e.x * 7 + e.y) % 6 * .3, s * y); } } };
  F.redGigante = () => { zona('arpresa', P.x, P.y, 430, 4); tiembla(6); };

  // ================================================================ Giro: Rotación infinita
  const yoyo = () => hoja('giyoyo', 40, 40, g => { g.translate(20, 20); g.fillStyle = '#0d1430'; g.beginPath(); g.arc(0, 0, 17, 0, T); g.fill(); const G = g.createRadialGradient(-5, -6, 1, 0, 0, 15); G.addColorStop(0, '#a9d2ff'); G.addColorStop(.45, '#3a78f2'); G.addColorStop(1, '#173a9c'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 14.6, 0, T); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = T * i / 3; g.beginPath(); g.moveTo(cos(a) * 4, sin(a) * 4); g.quadraticCurveTo(cos(a + .5) * 9, sin(a + .5) * 9, cos(a + 1) * 11.5, sin(a + 1) * 11.5); g.stroke(); } g.fillStyle = '#ffd44a'; g.beginPath(); g.arc(0, 0, 4, 0, T); g.fill(); });
  S.giro = (Q, t) => {
    const k = entra(Q, buff(Q, 'yo'), t, .45, .45); if (!k) return; const g = ctx, few = pocos(), l = [[62, 3, 9.5, 1], [122, 4, -6.4, 1.12], [180, 5, 4.6, 1.25]]; g.globalAlpha = k; luz(0, 0, 200, '60,110,255', .2);
    for (const [r0, n, w, e] of l) for (let i = 0; i < n; i++) { const a = t * w + T * i / n, r = r0 * k * (1 + .05 * sin(t * 5 + i * 2)), s = w > 0 ? 1 : -1, X = cos(a) * r, Y = sin(a) * r, L = .95; for (const [gr, c, al] of few ? [[9, '#6fa6ff', .6]] : [[15, '#2f5fe8', .42], [8, '#8fc4ff', .6], [3, '#ffffff', .9]]) { g.globalAlpha = al * k; const p = []; for (let j = 0; j <= 9; j++) { const b = a - s * L * j / 9; p.push(cos(b) * r, sin(b) * r); } cinta(p, u => gr * (1 - u) * e + .3, c); }
      g.globalAlpha = k; const b = a - s * .3, h = curva(cos(b) * 12, sin(b) * 12, cos(a - s * .22) * r * .55, sin(a - s * .22) * r * .55, X, Y, 7); trazo(h, 3, 'rgba(12,16,40,.5)'); trazo(h, 1.4, '#f4f8ff'); sombra(X + 3, Y + 7, 13 * e, 9 * e, .28); pinta(yoyo(), X, Y, t * 22 * s, .72 * e); }
  };

  // ================================================================ Kirby: Gran banquete (el aire entra en espiral hacia la boca)
  const comer0 = S.gloton, KB = ['#ffffff', '#ffd3e6', '#c8ecff'];
  S.gloton = (Q, t) => {
    if (comer0) { ctx.save(); comer0(Q, t); ctx.restore(); } const k = entra(Q, Q.feast || 0, t, .22, .3); if (!k) return; const g = ctx, few = pocos(), mx = cos(Q.angle) * 13, my = sin(Q.angle) * 13, n = few ? 9 : 18; g.globalAlpha = .4 * k; g.drawImage(rkGlowSpr('90,30,80'), mx - 130, my - 130, 260, 260); g.globalAlpha = k;
    lugar(mx, my, 0, 1, () => {
      for (let i = 0; i < n; i++) { const v = t * 1.25 + sd(i * 3), u = v % 1, q = floor(v) * 5 + i, a0 = sd(q) * T, p = []; for (let j = 0; j <= 9; j++) { const w = min(1, u + .3 * j / 9), r = 250 * (1 - w) ** 1.5 + 3, a = a0 + 3.4 * w; p.push(cos(a) * r, sin(a) * r); } g.globalAlpha = k * sin(PI * u) * .82; cinta(p, w => (7 + 9 * sd(q * 3)) * sin(PI * w) + .3, KB[i % 3]); }
      for (let i = 0; i < (few ? 5 : 11); i++) { const v = t * 1.1 + sd(i * 7), u = v % 1, q = floor(v) * 3 + i, w = u * u, r = 240 * (1 - w) + 4, a = sd(q * 5) * T + 3 * w; g.globalAlpha = k * min(1, u * 5); lugar(cos(a) * r, sin(a) * r, t * 7 + i, 1 - .65 * w, () => estrella(12, 5.6, 5, i % 2 ? '#ffd22e' : '#ff8fc0', '#6b2440', 2)); }
      for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1; g.globalAlpha = k * sin(PI * u) * .6; frente(max(5, 44 * (1 - u) + 6), 5, 22, i, .3, '#ffffff'); }
    });
  };

  // ================================================================ Lobezno: Frenesí
  const GR = ['#3a0508', '#c2141c', '#ff5a2a', '#ffd98a'];
  S.garras = (Q, t) => {
    const k = entra(Q, Q.berserkW || 0, t, .2, .5); if (!k) return; const g = ctx, few = pocos(); g.globalAlpha = k; luz(0, 0, 88, '230,40,30', .55); aura(t, 25, .95 * k, GR, 17);
    for (let q = 0; q < (few ? 2 : 4); q++) { const v = t * 3.3 + q / 4, u = v % 1, m = floor(v) * 5 + q, a = sd(m) * T, d = 46 + 16 * sd(m * 3), s = sd(m * 7) > .5 ? 1 : -1, L = 1.15, c = sal(u * 2.4), o = (1 - u) ** 1.2; g.globalAlpha = 1; lugar(cos(a) * 7, sin(a) * 7, a, 1, () => { for (let i = -1; i <= 1; i++) { const r = d + i * 9.5, a0 = -s * L * .5, a1 = a0 + s * L * c, A = min(a0, a1), B = max(a0, a1); if (B - A < .06) continue; g.globalAlpha = k * o; luna(r + 1.5, A, B, 9.5 - abs(i) * 2, GR[0]); luna(r, A, B, 6.5 - abs(i) * 1.6, i ? GR[1] : GR[2]); luna(r - .6, A + .12, B - .06, 2.6, '#fff0d8'); } }); }
  };
})();
