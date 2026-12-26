'use strict';
// =============================================================== cinco técnicas con más cuerpo (beta): solo dibujo, mismos daños
// Peacemaker (Sonic Boom: escudo azul y estampido a su alrededor), Tung Tung Tung Sahur (tronco hueco que retumba),
// Brigitte (la bandera de «¡Reagrupaos!», a la espalda) y Kirby (se hincha y arrastra un torbellino).
(() => {
  const { V, S, F, zona, luz, sombra, cinta, trazo, letras, lugar, pocos, vuelan, sat, sua, sal, sd, T } = Object.assign({ F: Nuevas.F }, Nuevas);
  const { hoja, pinta } = Variantes, { sin, cos, PI, min, max, hypot, floor, abs, round } = Math;

  // banda en abanico: por fuera la cresta, por dentro el borde que diga fn (cuánto entra en cada punto). lleno = vuelta entera
  const banda = (R, a0, a1, n, sale, entra, c) => { const g = ctx; g.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, r = R + sale(i / n, i); g.lineTo(cos(a) * r, sin(a) * r); } for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n, r = max(3, R - entra(i / n, i)); g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); };

  // ================================================================ Peacemaker: el estampido empuja tres muros de aire, con la cresta blanca y jirones que se quedan atrás
  F.muro = (g, x, y, o) => {
    const t = o.t - o.d, L = o.life - o.d; if (t < 0) return; const full = o.arc > 3, u = sat(t / L), R = 24 + (o.range - 24) * min(1, sal(u * 1.12) * 1.02), al = sat(t / .04) * (1 - sua((u - .55) / .45)); if (al <= 0) return;
    const s = o.d * 100 + 3, W = (full ? 52 : 60) * (1 - .45 * u) * min(1, R / 90), n = full ? 168 : 72, m = n, ho = i => full ? i % m : i, fin = v => full ? 1 : sin(PI * min(1, max(0, v))) ** .55;
    const cr = (v, i) => fin(v) * (3.5 * sin(ho(i) * T / m * (full ? 14 : 5) + s + t * 9) + 2.6 * sin(ho(i) * T / m * (full ? 23 : 9) - t * 13 + s)), lob = full ? 17 : 5, jir = (k, h) => (v, i) => { const q = ho(i) / m * lob * h + .3 * sin(t * 5 + s), b = floor(q); return fin(v) * W * k * (.5 + (.2 + .2 * sd(s + (full ? b % (lob * h) : b) * 3.7)) * Math.sqrt(1 - (2 * (q - b) - 1) ** 2)); };   // borde de atrás: bucles redondos de vapor
    g.save(); g.translate(x, y); g.rotate(o.a); const a0 = full ? 0 : -o.arc / 2, a1 = full ? T : o.arc / 2;
    g.globalAlpha = al * .3; banda(R, a0, a1, n, (v, i) => cr(v, i) + 3 * fin(v), jir(1.3, 1), '#173a66');   // sombra del aire
    g.globalAlpha = al * .5; banda(R, a0, a1, n, cr, jir(1.08, 1), '#4f9fe0');
    g.globalAlpha = al * .72; banda(R, a0, a1, n, cr, jir(.62, 1.6), '#a9defc');
    g.globalAlpha = al; banda(R, a0, a1, n, cr, jir(.24, 2), '#ffffff');
    if (!pocos()) { g.globalAlpha = al * .85; for (let i = 0; i < (full ? 14 : 6); i++) { const v = (i + .3 + .4 * sd(s + i)) / (full ? 14 : 6), a = a0 + (a1 - a0) * v, r = R - W * (1.05 + .5 * sd(i * 7 + s)), h = (12 + 12 * sd(i + s * 2)) / max(30, r), p = []; for (let j = 0; j <= 6; j++) { const q = a - h + 2 * h * j / 6; p.push(cos(q) * r, sin(q) * r); } cinta(p, q => 4.6 * sin(PI * q) + .2, '#e8f7ff'); } }   // jirones sueltos
    g.restore();
  };
  // el estallido del centro: nube azul de bordes redondos que se abre y se vacía por dentro
  F.estampido = (g, x, y, o) => {
    const u = sat(o.t / o.life), R = 30 + (o.range * .78 - 30) * sal(u * 1.15), al = 1 - sua((u - .45) / .55), hu = R * sua((u - .1) / .75) * .94, n = pocos() ? 60 : 120, bu = (k, q) => (v, i) => R * .1 * abs(sin(i * PI / n * k + q)) ** .7; if (al <= 0) return;
    g.save(); g.translate(x, y);
    for (const [f, q, c, am] of [[1, 0, '#2f7fd0', .5], [.9, 1.1, '#6fc0f5', .6], [.76, 2.3, '#d8f1ff', .8]]) { const r = R * f; if (r - hu < 3) continue; g.globalAlpha = al * am; banda(r, 0, T, n, bu(11, q), () => r - min(r - 3, hu), c); }
    g.restore();
  };
  // el escudo: cúpula azul que lo cubre. Limpia en el centro, para que se le vea
  const cupula = () => hoja('pmcupula', 170, 170, g => { g.translate(85, 85); const d = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, T); g.fill(); }, ani = (r, q, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, T); g.arc(-3, -4, q, 0, T, true); g.fill(); };
    d(72, 'rgba(56,150,240,.2)'); ani(72, 57, 'rgba(48,134,230,.42)'); ani(72, 65, 'rgba(120,205,255,.75)'); g.lineWidth = 3; g.strokeStyle = '#1c5fae'; g.beginPath(); g.arc(0, 0, 73, 0, T); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#e6f7ff'; g.beginPath(); g.arc(0, 0, 70.6, 0, T); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(0, 0, 62, 3.45, 4.5); g.arc(5, 6, 60, 4.42, 3.55, true); g.fill(); g.beginPath(); g.ellipse(cos(4.75) * 59, sin(4.75) * 59, 5, 3, .1, 0, T); g.fill(); });
  F.escudoCasco = (g, x, y, Q) => {
    const q = Q.pmEsc, ini = 1.6 - q, t = game.t, ab = rkBack(sat(ini / .16)), roto = sua((.22 - q) / .22), s = .62 * ab * (1 + .22 * roto) * (1 + .018 * sin(t * 11)); if (s <= 0) return;
    g.save(); g.translate(x, y - 2); g.globalAlpha = 1 - roto; g.save(); g.scale(s, s); pinta(cupula(), 0, 0, 0, 1); g.restore();
    for (let i = 0; i < 2; i++) { const u = (t * 1.5 + i / 2) % 1, r = 12 + 31 * u; g.globalAlpha = (1 - roto) * .7 * sin(PI * u); banda(r * ab, 0, T, 48, (v, j) => 1.6 * sin(j * T / 48 * 9 + t * 8), () => 2.6, '#c9ecff'); }   // la vibración que corre por la cúpula
    if (roto > 0) for (let i = 0; i < 9; i++) { const a = T * i / 9 + .3, r = 45 + 26 * roto, h = .2 * (1 - roto) + .05, p = []; for (let j = 0; j <= 5; j++) { const b = a - h + 2 * h * j / 5; p.push(cos(b) * r, sin(b) * r); } g.globalAlpha = 1 - roto; cinta(p, w => 5 * sin(PI * w) + .2, i % 2 ? '#d8f1ff' : '#5fb2f0'); }
    g.restore();
  };

  // ================================================================ Tung Tung Tung Sahur: el suelo es la boca de un tronco hueco; a cada golpe retumba y el «TUN» va montado en la onda
  const tronco = () => hoja('tttronco', 190, 190, g => {
    g.translate(95, 95); const cor = (R, k, s) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = T * i / 60, r = R + k * (sin(a * 5 + s) * .6 + sin(a * 11 + s * 2) * .4); g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); };
    cor(89, 2.6, 1); g.fillStyle = '#2b1408'; g.fill(); cor(86, 2.6, 1); g.fillStyle = '#6d3f1c'; g.fill();
    for (let i = 0; i < 44; i++) { const a = T * i / 44 + .05 * sin(i * 3), l = .4 + .6 * sd(i); g.strokeStyle = i % 3 ? '#4d2a11' : '#8f5a2c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cos(a) * 85, sin(a) * 85); g.lineTo(cos(a) * (85 - 9 * l), sin(a) * (85 - 9 * l)); g.stroke(); }   // corteza
    cor(75, 2.2, 2); g.fillStyle = '#4a270f'; g.fill(); cor(73, 2.2, 2); g.fillStyle = '#e0a45c'; g.fill();
    for (const [R, c, w] of [[66, '#c98743', 2.6], [59, '#eebb78', 3.4], [52, '#c98743', 2], [45, '#d1924c', 3.4], [39, '#b97534', 2.2]]) { cor(R, 1.9, 2 + R * .03); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    g.fillStyle = '#9a5c26'; for (const [a, l] of [[.5, 26], [2.3, 20], [3.9, 28], [5.3, 17]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(72, -2.6); g.lineTo(72 - l, 0); g.lineTo(72, 2.6); g.fill(); g.restore(); }   // rajas del secado
    cor(33, 1.8, 3); g.fillStyle = '#7b4519'; g.fill(); cor(29, 1.8, 3); g.fillStyle = '#3a1c0a'; g.fill(); cor(23, 1.6, 3.4); g.fillStyle = '#1d0d05'; g.fill();   // hueco
    g.fillStyle = 'rgba(255,226,170,.55)'; g.beginPath(); g.arc(0, 0, 71, -2.7, -1.5); g.arc(0, 0, 67.5, -1.5, -2.7, true); g.fill();
  });
  const golpe = (t, i) => t - i * .35;   // tiempo desde el i-ésimo golpe
  V.tttronco = {
    s(z, t) {
      const g = ctx, k = rkBack(sat(t / .16)) * (1 - sua((t - 1.2) / .3)); if (k <= .02) return; let b = 0; for (let i = 0; i < 3; i++) { const q = golpe(t, i); if (q > 0 && q < .3) b = max(b, 1 - q / .3); }
      const tam = .95 * k * (1 + .07 * b * sin(t * 70)); g.globalAlpha = .4 * k; g.fillStyle = '#0d0603'; g.beginPath(); g.ellipse(6, 9, 88 * tam, 86 * tam, 0, 0, T); g.fill(); g.globalAlpha = 1; pinta(tronco(), 0, 0, .12 * sin(z.seed), tam); luz(0, 0, 54, '255,180,70', .8 * b);
      for (let i = 0; i < 3; i++) { const q = golpe(t, i); if (q <= 0 || q > .5) continue; const u = sat(q / .4), R = 30 + (z.r - 30) * sal(u), al = (1 - sua((q - .24) / .26)), n = pocos() ? 60 : 120, A = 7 * (1 - u) + 2.5, p = []; for (let j = 0; j <= n; j++) { const a = T * j / n, r = R - 4 + A * sin(a * 20 + i * 2) * cos(q * 46); p.push(cos(a) * r, sin(a) * r); }
        for (const [w, c, m] of [[17, '#2b1408', .6], [11, '#f0a52c', .95], [4.5, '#fff1c4', 1]]) { g.globalAlpha = al * m; cinta(p, v => w * (.78 + .22 * sin(v * T * 5 + i)) * (1 - .35 * u), c); } }
    },
    a(z, t) {
      const g = ctx; for (let i = 0; i < 3; i++) { const q = golpe(t, i); if (q <= 0 || q > .62) continue; const u = sat(q / .4), R = 30 + (z.r - 46) * sal(u), al = 1 - sua((q - .36) / .24), n = 5, e = .7 + .5 * sal(u) + i * .12;
        g.globalAlpha = al; for (let j = 0; j < n; j++) { const a = T * (j + .5 + i * .37) / n + .2; let r = a + PI / 2; if (cos(r) < 0) r += PI; g.save(); g.translate(cos(a) * R, sin(a) * R); g.rotate(r); 'TUN'.split('').forEach((c, h) => letras(c, (h - 1) * 18 * e, (h === 1 ? -2 : 1) * e + 2.5 * sin(q * 50 + h * 2) * (1 - u), 25 * e, i === 2 ? '#fff0b8' : '#ffc53a', '#331707')); g.restore(); } }
    } };
  F.tronco = R => zona('tttronco', P.x, P.y, R, 1.5, { sigue: 1 });

  // ================================================================ Brigitte: la bandera de «¡Reagrupaos!», clavada a su espalda y al viento
  const COL = [['#8f2410', '#c4411a', '#ea6526', '#ff9147'], ['#8a5a08', '#c98a14', '#f3bd35', '#ffe48a']];
  S.escudera = (Q, t) => {   // sujeta a la espalda: gira con ella y queda por debajo de su cuerpo
    if (!(Q.rally > 0)) return; const g = ctx, ini = max(0, 10 - Q.rally), a = Posturas.ang(Q), H = 118, ab = sua((ini - .12) / .4), fin = sua(Q.rally / .4), W = 98 * ab * fin, h = 62, cae = sal(ini / .2), al = min(1, ini / .08) * fin;
    g.save(); g.translate(-cos(a) * 7, -sin(a) * 7); g.rotate(a - PI / 2 - .38 + .03 * sin(t * 2.3)); g.scale(.48, .48 * (.3 + .7 * cae)); g.lineCap = 'round';
    g.globalAlpha = al; trazo([0, 6, 0, -H], 6.4, '#2c160a'); trazo([0, 6, 0, -H], 3.8, '#a8672f'); trazo([-1, 4, -1, -H + 2], 1.2, '#e6a867'); for (const q of [-14, -H + 8]) trazo([-1.8, q, 1.8, q], 4.6, '#f3bd35');
    g.fillStyle = '#2c160a'; g.beginPath(); g.moveTo(0, -H - 17); g.lineTo(6.6, -H - 5); g.lineTo(0, -H + 2); g.lineTo(-6.6, -H - 5); g.fill(); g.fillStyle = '#ffd45a'; g.beginPath(); g.moveTo(0, -H - 13.6); g.lineTo(4.3, -H - 5); g.lineTo(0, -H - .6); g.lineTo(-4.3, -H - 5); g.fill();   // punta de lanza
    if (W > 3) {
      const n = 26, on = u => sin(u * 6.4 - t * 6.6) * 5.2 * u ** .7 + u * u * 5, X = u => 2 + W * u + sin(u * 5 - t * 5) * 1.6 * u, top = -H + 4, pun = v => W * .2 * (1 - abs(v * 2 - 1));   // v: 0 arriba, 1 abajo; la cola va partida
      const P0 = (u, v) => { const k = u * (1 - pun(v) / max(1, W) * u ** 4); return [X(k), top + h * v + on(k)]; }, tira = (u0, u1, v0, v1, c) => { g.beginPath(); for (let i = 0; i <= 3; i++) g.lineTo(...P0(u0, v0 + (v1 - v0) * i / 3)); for (let i = 3; i >= 0; i--) g.lineTo(...P0(u1, v0 + (v1 - v0) * i / 3)); g.closePath(); g.fillStyle = c; g.fill(); };
      g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...P0(i / n, 0)); for (let i = 0; i <= 8; i++) g.lineTo(...P0(1, i / 8)); for (let i = n; i >= 0; i--) g.lineTo(...P0(i / n, 1)); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#3b1007'; g.stroke(); g.fillStyle = COL[0][2]; g.fill();
      const tono = u => { const d = cos(u * 6.4 - t * 6.6); return d > .55 ? 0 : d > -.1 ? 1 : d > -.75 ? 2 : 3; }; let a = 0, k = tono(0); for (let i = 1; i <= n; i++) { const q = i < n ? tono((i + .5) / n) : -1; if (q === k) continue; const u0 = a / n, u1 = min(1, i / n + .006); tira(u0, u1, 0, 1, COL[0][k]); for (const [v0, v1] of [[0, .13], [.87, 1]]) tira(u0, u1, v0, v1, COL[1][k]); a = i; k = q; }
      const [ex, ey] = P0(.44, .5), [fx, fy] = P0(.5, .5), s = 1.25 * min(1, W / 60); g.save(); g.translate(ex, ey); g.rotate(Math.atan2(fy - ey, fx - ex) * .7); g.scale(s * (.9 + .1 * cos(t * 6.6)), 1);   // emblema: escudo con el mangual
      const esc = r => { g.beginPath(); g.moveTo(-r, -r * .95); g.quadraticCurveTo(0, -r * 1.25, r, -r * .95); g.quadraticCurveTo(r * 1.05, r * .5, 0, r * 1.2); g.quadraticCurveTo(-r * 1.05, r * .5, -r, -r * .95); g.closePath(); }; esc(14); g.fillStyle = '#4a1a08'; g.fill(); esc(12); g.fillStyle = '#ffd45a'; g.fill(); esc(8.6); g.fillStyle = '#8f2410'; g.fill();
      trazo([-5, 5.5, 2.5, -2], 2.4, '#ffe9a8'); g.fillStyle = '#ffe9a8'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 3 : 5.2, q = T * i / 16; g.lineTo(2.8 + cos(q) * r, -2.6 + sin(q) * r); } g.fill(); g.restore();
    }
    g.restore(); g.globalAlpha = 1;
  };

  // ================================================================ Kirby: Gran banquete. Se hincha como un globo y todo el aire del mapa gira hacia su boca
  const KB = ['#ffffff', '#ff9cc6', '#ffc7e0', '#bfe9ff'];
  const giro = (k, n, r0, r1, w) => hoja('kbgiro' + k, 620, 620, g => { g.translate(310, 310); for (let i = 0; i < n; i++) { const q = i * 13 + k * 101, a0 = T * (i + .7 * sd(q)) / n, ra = r0 + (r1 - r0) * sd(q + 1) ** .7, lar = .9 + 1.1 * sd(q + 2), p = []; for (let j = 0; j <= 18; j++) { const u = j / 18, r = ra * Math.exp(-.62 * u * lar), a = a0 + u * lar * 1.25; p.push(cos(a) * r, sin(a) * r); } const an = w * (.5 + .9 * sd(q + 3)) * (ra / 300) ** .5, c = KB[i % 4]; if (an > 7) cinta(p, u => (an + 2.6) * sin(PI * min(1, u * 1.02)) ** .8 + .2, '#c04f8c'); cinta(p, u => an * sin(PI * min(1, u * 1.02)) ** .8 + .2, c); } });
  V.kbtromba = { s(z, t) {
    const g = ctx, k = min(sua(t / .25), sua((z.life - t) / .3)), R = z.r; if (k <= 0) return; g.globalAlpha = .42 * k; g.fillStyle = '#5c2350'; const u = .5 + .5 * k; for (const q of [.34, .2, .1]) { g.globalAlpha = .2 * k; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = T * i / 40, r = R * q * u * (1 + .07 * sin(a * 5 + t * 6 + q * 30)); g.lineTo(cos(a) * r, sin(a) * r); } g.fill(); }
    const c = pocos() ? [[1, 1, 3.1, .7]] : [[1, 1, 2.3, .5], [2, .74, 3.7, .56]]; for (const [h, e, w, al] of c) { g.globalAlpha = al * k; pinta(h === 1 ? giro(1, 34, 150, 306, 15) : giro(2, 26, 90, 300, 17), 0, 0, t * w, R / 310 * e * (1.25 - .25 * k)); }
  } };
  const cosa = (i, s) => { const g = ctx, { O, L, D } = Nuevas.kit('#ffd23c', '#6b3a10'), P2 = q => new Path2D(q); if (i === 0) Nuevas.estrella(12 * s, 5.6 * s, 5, '#ffd22e', '#6b3a10', 2); else { g.scale(s, s); if (i === 1) { O(P2('M0 -6Q9 -11 10 -1Q10 9 0 9Q-10 9 -10 -1Q-9 -11 0 -6Z'), '#f0443e', '#5a1010', 1.8); D(-4, -2, 2.2, '#ffb3a8', null); L('M0 -6Q1 -11 4 -12', '#5a2c10', 2.2); O(P2('M2 -10Q9 -15 11 -9Q6 -6 2 -10Z'), '#6ac23a', '#22480e', 1.2); } else if (i === 2) { O(P2('M-9 -9L9 -9L9 9L-9 9Z'), '#d9893f', '#5a2c10', 2); L('M-9 0L9 0M0 -9L0 0M-4 0L-4 9M5 0L5 9', '#8a4c1c', 1.6); } else { O(P2('M0 -12Q12 -3 5 9Q0 13 -5 9Q-12 -3 0 -12Z'), '#7ccf4a', '#22480e', 1.6); L('M0 -9L0 9', '#c8f29a', 1.4); } } };
  S.gloton = (() => { const an = S.gloton; return (Q, t) => {
    if (an) { ctx.save(); an(Q, t); ctx.restore(); } if (!(Q.feast > 0)) return; const g = ctx, k = min(sua((2 - Q.feast) / .2), sua(Q.feast / .25)), mx = cos(Q.angle) * 20, my = sin(Q.angle) * 20, n = pocos() ? 7 : 16;
    lugar(mx, my, 0, 1, () => {
      for (let i = 0; i < n; i++) { const v = t * (.95 + .3 * sd(i)) + sd(i * 7), u = v % 1, q = floor(v) * 3 + i, w = u ** 1.7, r = 380 * (1 - w) + 4, a = sd(q * 5) * T + 3.6 * w; g.globalAlpha = k * min(1, u * 5); lugar(cos(a) * r, sin(a) * r, t * 7 + i, 1, () => cosa(q % 4, 1.15 - .8 * w)); }
      for (let i = 0; i < 5; i++) { const v = t * 2.6 + i / 5, u = v % 1, q = floor(v) * 5 + i, a0 = sd(q) * T, p = []; for (let j = 0; j <= 9; j++) { const w = min(1, u + .34 * j / 9), r = 120 * (1 - w) ** 1.4 + 3, a = a0 + 2.6 * w; p.push(cos(a) * r, sin(a) * r); } g.globalAlpha = k * sin(PI * u); cinta(p, w => 9 * sin(PI * w) + .3, KB[i % 2 ? 0 : 2]); }   // el aire que entra por la boca
    });
  }; })();
  F.banquete = R => zona('kbtromba', P.x, P.y, R, 2, { sigue: 1 });
  const talla0 = Nuevas.talla; Nuevas.talla = Q => { if (Q.c.id !== 'gloton' || !(Q.feast > 0)) return talla0(Q); const t = 2 - Q.feast; return 1 + .62 * min(rkBack(sat(t / .3)), sua(Q.feast / .16)) + .035 * sin(t * 30); };
})();
