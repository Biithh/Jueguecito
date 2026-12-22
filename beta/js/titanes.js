'use strict';
// =============================================================== el aliento de cada Godzilla (beta)
// Uno distinto por película, siempre en línea recta (el daño es una línea):
//   mv     MonsterVerse: chorro de fuego azul, núcleo blanco y dos hebras que lo envuelven en espiral
//   shin   Shin: vomita fuego que se va afilando hasta quedar en un láser morado finísimo que corta el suelo
//   m1     Minus One: bomba atómica en línea; columna blanca que se ensancha, conos de presión y rombos de choque
//   ult    Última: pasa por sus anillos, cada uno lo estrecha y lo acelera, y sale como una hoja; polvo rojo
//   earth  Earth: aguja blanca de pulso electromagnético con ondas de choque a cámara lenta
//   sg     Space Godzilla: Rayo corona, un relámpago naranja que serpentea
const Titanes = (() => {
  const { sin, cos, PI, min, max, floor, sqrt, abs } = Math, T = PI * 2, sat = x => max(0, min(1, x)), fr = x => x - floor(x), sd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); }, few = () => OPT.fx === 'bajo';
  const COL = {
    mv: ['#0a2fb8', '#1f86ff', '#8bdcff', '#ffffff', '80,170,255'], red: ['#7d1206', '#ff4a12', '#ffc04a', '#fffbe0', '255,120,40'], pink: ['#7a0b5c', '#ff3fae', '#ffb0e6', '#ffffff', '255,90,190'],
    shin: ['#4b0a96', '#b72cff', '#f3b4ff', '#ffffff', '190,80,255'], m1: ['#0b2f86', '#4aa9ff', '#d3f0ff', '#ffffff', '150,215,255'], ult: ['#1b2bc4', '#3f8cff', '#aee9ff', '#ffffff', '90,150,255'],
    earth: ['#04506e', '#1fd3e8', '#c8fbff', '#ffffff', '70,220,240'], sg: ['#a8340a', '#ff9312', '#ffe27a', '#fffdf0', '255,165,40'],
  };
  // lenguas que lamen el borde y corren hacia delante
  const lame = (x, l, v, s, t) => { const f = fr(x / l - t * v + s); return f < .72 ? (f / .72) ** 1.7 : (1 - (f - .72) / .28) ** .7; };
  // masa del rayo entre dos bordes: y(x) es el centro y r(x, lado) el medio ancho
  function masa(L, paso, y, r, c, o) { const g = ctx, n = max(6, min(few() ? 70 : 170, Math.ceil(L / paso))), B = []; g.globalAlpha = o; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= n; i++) { const x = L * i / n, m = y(x); g.lineTo(x, m - r(x, 0)); B.push(x, m + r(x, 1)); } for (let i = B.length - 2; i >= 0; i -= 2) g.lineTo(B[i], B[i + 1]); g.closePath(); g.fill(); }
  function halo(L, h, rgb, o) { const g = ctx, s = rkGlowSpr(rgb); g.globalCompositeOperation = 'lighter'; g.globalAlpha = o; g.drawImage(s, s.width * .5, 0, s.width * .5, s.height, L - h, -h, h * 1.4, h * 2); if (L > h) g.drawImage(s, s.width * .5, 0, 1, s.height, 0, -h, L - h, h * 2); g.drawImage(s, 0, 0, s.width * .5, s.height, -h, -h, h, h * 2); g.globalCompositeOperation = 'source-over'; }
  const luz = (x, y, r, rgb, o) => { const g = ctx; g.globalCompositeOperation = 'lighter'; g.globalAlpha = o; g.drawImage(rkGlowSpr(rgb), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; };
  function rayito(x0, y0, x1, y1, s, amp, c, w, o) { ctx.globalAlpha = o; Nuevas.chispazo(x0, y0, x1, y1, s, amp, c, w); }
  // fogonazo de la boca: destello de cuatro puntas, más el golpe de salida del primer instante
  function boca(d, r, K, t) { const g = ctx, k = 1 + 1.6 * (1 - sat(d / .22)), R = r * (2.1 + .25 * sin(t * 43)) * k; luz(0, 0, R * 1.9, K[4], .95); luz(2, 0, R, '255,255,255', .95); g.globalAlpha = .95; g.fillStyle = K[3]; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8 * 0, l = i % 2 ? r * .55 : r * (i % 4 ? 2.1 : 1.7) * k; g.lineTo(cos(a) * l * .55, sin(a) * l); } g.closePath(); g.fill();
    if (d < .3) { const u = d / .3, a = 1 - u; g.globalAlpha = a; g.strokeStyle = K[3]; g.lineWidth = 7 * a + 1; g.beginPath(); g.ellipse(16 + 70 * u, 0, r * (1 + 2.2 * u), r * (2 + 5 * u), 0, -1.35, 1.35); g.stroke(); } }
  function chispas(L, h, n, K, t, v) { const g = ctx; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const c = t * (v || 1.7) + i * .377, u = fr(c), m = floor(c) * 3 + i, x = L * u, s = i % 2 ? 1 : -1, y = s * h * (.9 + 1.2 * sd(m)) * (.7 + .5 * u), l = 14 + 52 * sd(m + 1); g.globalAlpha = sin(PI * u) * .95; g.strokeStyle = i % 3 ? K[2] : K[3]; g.lineWidth = 1 + 1.5 * sd(m + 2); g.beginPath(); g.moveTo(x, y); g.lineTo(min(L, x + l), y * 1.06); g.stroke(); } }
  // hebra en espiral: la mitad que pasa por detrás se dibuja antes que el núcleo
  function hebra(L, h, k, v, f, w, c, delante, t) { const g = ctx, paso = few() ? 16 : 9; g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); let on = 0; for (let x = 0; x <= L; x += paso) { const p = x * k - t * v + f, z = cos(p) > 0; if (z === delante) { const y = h * sat(x / 70) * sin(p); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = 1; } else on = 0; } g.stroke(); }

  const DIB = {
    mv(L, w, d, t, K) {
      const r = w * .52, cer = x => sat((L - x) / 26), ab = x => (.55 + .45 * sat(x / 90)) * cer(x), Z = () => 0, h = r * 1.75;
      halo(L, r * 4.6, K[4], .62);
      masa(L, 9, Z, (x, s) => r * ab(x) * (1.5 + 1.0 * lame(x, 74, 6.5, s * .43, t) + .3 * lame(x, 31, 9, s * .2, t)), K[0], .62);
      g0(K, L, h, t, false);
      masa(L, 9, Z, (x, s) => r * ab(x) * (1.02 + .72 * lame(x, 58, 8, s * .61 + .2, t)), K[1], .92);
      masa(L, 12, Z, (x, s) => r * ab(x) * (.74 + .3 * lame(x, 44, 9.5, s * .37 + .5, t)), K[2], .95);
      masa(L, 16, Z, x => r * ab(x) * (.44 + .06 * sin(x * .09 - t * 38)), K[3], 1);
      g0(K, L, h, t, true); chispas(L, r * 1.7, few() ? 6 : 16, K, t); boca(d, r, K, t);
    },
    shin(L, w, d, t, K) {
      const g = ctx, q = sat(d / .5), f = 1 - q, Z = () => 0;
      if (f > 0) { const F = ['#7a1408', '#ff5a14', '#ffc23a'], l = L * min(1, .35 + q); for (let k = 0; k < 3; k++) masa(l, 10, Z, (x, s) => (5 + 34 * sat(x / 130) * f * [1.25, .95, .55][k]) * (.65 + .6 * lame(x, 62 - k * 12, 5 + k, s * .5 + k * .3, t)) * sat((l - x) / 60), F[k], .9 * min(1, f * 1.8)); }
      halo(L, 26 + 30 * f, K[4], .55 * (.4 + .6 * q)); luz(0, 0, 40, K[4], .8);
      g.lineCap = 'butt'; const tr = 1 + .16 * sin(t * 90); for (const [W, c, o] of [[17, K[0], .5], [9.5, K[1], .85], [5.4, K[2], .95], [2.7, K[3], 1]]) { g.globalAlpha = o * (.3 + .7 * q); g.fillStyle = c; const h = W * tr * .5; g.beginPath(); g.moveTo(0, -h * .5); g.lineTo(18, -h); g.lineTo(L, -h); g.lineTo(L, h); g.lineTo(18, h); g.lineTo(0, h * .5); g.fill(); }
      // hilos paralelos y motas que corren pegadas al láser: limpio, sin ondas
      g.lineWidth = 1.1; for (let i = 0; i < (few() ? 4 : 9); i++) { const c = t * 2.6 + i * .31, u = fr(c), s = i % 2 ? 1 : -1, y = s * (9 + 8 * sd(floor(c) + i)), x = L * u, l = 60 + 120 * sd(i); g.globalAlpha = .8 * sin(PI * u) * q; g.strokeStyle = i % 3 ? K[1] : K[2]; g.beginPath(); g.moveTo(x, y); g.lineTo(min(L, x + l), y); g.stroke(); }
      boca(d + .2, 7, K, t);
    },
    m1(L, w, d, t, K) {
      const g = ctx, r = w * .62, ab = x => (.34 + .8 * sat(x / 210) ** .8), Z = () => 0; halo(L, r * 5, K[4], .85);
      for (let i = 0; i < (few() ? 3 : 7); i++) { const u = fr(d * 2.4 + i / 7), x = L * u, R = r * ab(x) * (1.5 + 1.3 * u), o = sin(PI * u); g.globalAlpha = .5 * o; g.fillStyle = K[1]; g.beginPath(); g.moveTo(x + R * .5, 0); g.quadraticCurveTo(x + R * .1, -R * .8, x - R * 1.5, -R * 1.45); g.quadraticCurveTo(x - R * .5, -R * .6, x - R * .3, 0); g.quadraticCurveTo(x - R * .5, R * .6, x - R * 1.5, R * 1.45); g.quadraticCurveTo(x + R * .1, R * .8, x + R * .5, 0); g.fill(); }   // conos de presión
      masa(L, 10, Z, x => r * ab(x) * (1.32 + .08 * sin(x * .05 - t * 30)), K[0], .7); masa(L, 10, Z, x => r * ab(x) * (1.08 + .06 * sin(x * .08 - t * 41)), K[1], .95); masa(L, 12, Z, x => r * ab(x) * (.86 + .05 * sin(x * .11 - t * 50)), K[2], 1); masa(L, 16, Z, x => r * ab(x) * .62, K[3], 1);
      for (let i = 0; i < 6; i++) { const u = fr(d * 1.3 + i / 6), x = L * u, R = r * ab(x); g.globalAlpha = .9 * sin(PI * u); g.strokeStyle = K[1]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - R * 1.5, 0); g.lineTo(x, -R * .78); g.lineTo(x + R * 1.5, 0); g.lineTo(x, R * .78); g.closePath(); g.stroke(); }   // rombos de choque dentro del chorro
      for (let i = 0; i < (few() ? 3 : 8); i++) { const u = fr(t * 1.6 + i * .41), s = i % 2 ? 1 : -1, x = L * u, y = s * r * ab(x) * (2.7 - 1.5 * u); g.globalAlpha = .6 * sin(PI * u); g.strokeStyle = K[3]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 46, y * .82); g.stroke(); }   // el aire que arrastra
      boca(d, r * .8, K, t); luz(L, 0, r * (3 + 2.4 * sat(d / .6)), '255,255,255', .8);
    },
    ult(L, w, d, t, K) {
      const g = ctx, n = GZ_RINGS.length, fin = GZ_RINGS[n - 1][0], r = w * .5, Z = () => 0, ab = x => { let k = 1.5; for (const [X] of GZ_RINGS) k -= (1.5 - .62) / n * sat((x - X + 6) / 12); return k * (x > fin ? 1 : .82 + .1 * sin(x * .2 - t * 30)); };
      const aros = del => { for (const [x, h] of GZ_RINGS) if (x < L) { const p = .5 + .5 * cos(d * 14 - x * .05), H = h * 1.12; g.globalAlpha = 1; for (const [W, c] of [[6.5, K[0]], [3.8, K[1]], [1.7, K[3]]]) { g.strokeStyle = c; g.lineWidth = W * (.8 + .4 * p); g.beginPath(); g.ellipse(x, 0, h * .34, H, 0, del ? -PI / 2 : PI / 2, del ? PI / 2 : PI * 1.5); g.stroke(); } if (del) { luz(x, H, 9 + 6 * p, K[4], .9); luz(x, -H, 9 + 6 * p, K[4], .9); } } };
      halo(L, r * 3.8, K[4], .62); aros(false);
      masa(L, 8, Z, (x, s) => r * ab(x) * (1.7 + .35 * lame(x, 90, 9, s * .5, t)), K[0], .6); masa(L, 8, Z, x => r * ab(x) * 1.22, K[1], .95); masa(L, 8, Z, x => r * ab(x) * .84, K[2], 1); masa(L, 10, Z, x => r * ab(x) * .5, K[3], 1);
      if (L > fin + 40) for (const s of [-1, 1]) { g.globalAlpha = .95; g.strokeStyle = K[3]; g.lineWidth = 1.7; g.beginPath(); g.moveTo(fin, s * r * 1.5); g.lineTo(L, s * r * .95); g.stroke(); }   // filo de la hoja a la salida del último anillo
      aros(true);
      for (let i = 0; i < (few() ? 8 : 24); i++) { const c = t * (.7 + .3 * sd(i)) + i * .39, u = fr(c), m = floor(c) + i * 5, s = i % 2 ? 1 : -1, x = L * (.08 + .92 * u), y = s * r * (1.2 + 2.6 * sd(m) * sin(PI * u)), l = 9 + 15 * sd(m + 1); g.globalAlpha = sin(PI * u); g.fillStyle = i % 3 ? '#ff4b45' : '#ffb09c'; g.beginPath(); g.moveTo(x - l, y - s * 3); g.quadraticCurveTo(x, y + s * 2.6, x + l * .4, y); g.quadraticCurveTo(x, y - s * 1.6, x - l, y - s * 3); g.fill(); }   // Polvo rojo
      boca(d, r * .9, K, t);
    },
    earth(L, w, d, t, K) {
      const g = ctx, r = max(4, w * .3), Z = () => 0; halo(L, 46, K[4], .5);
      masa(L, 30, Z, x => 17 + 2.5 * sin(x * .02 - t * 3), K[1], .13);   // el aire comprimido alrededor
      for (let i = 0; i < (few() ? 3 : 6); i++) { const u = fr(d * .34 + i / 6), x = L * (i / 6) + 90 * u + 20, R = 16 + 74 * u; if (x > L) continue; g.globalAlpha = .9 * (1 - u) ** 1.4 * sat(d * 5 - i * .4); g.strokeStyle = K[2]; g.lineWidth = 3.4 * (1 - u) + .8; g.beginPath(); g.ellipse(x, 0, R * .3, R, 0, -PI / 2, PI / 2); g.stroke(); g.globalAlpha *= .5; g.strokeStyle = K[1]; g.lineWidth *= 2.4; g.beginPath(); g.ellipse(x - 7, 0, R * .3, R * .92, 0, -PI / 2, PI / 2); g.stroke(); }   // ondas a cámara lenta: el rayo va mucho más deprisa que su propio estampido
      for (const [k, c, o] of [[2.3, K[0], .6], [1.45, K[1], .95], [.9, K[2], 1], [.5, K[3], 1]]) masa(L, 40, Z, x => r * k * (.35 + .65 * sat(x / 46)), c, o);
      for (let i = 0; i < (few() ? 2 : 5); i++) { const u = fr(t * 1.9 + i * .23), x = L * u, s = i % 2 ? 1 : -1; rayito(x, s * r, min(L, x + 110), s * (r + 3), i * 9 + floor(t * 18), 15, i % 2 ? K[2] : K[1], 1.8, sin(PI * u)); }
      boca(d, r * 1.6, K, t);
    },
    sg(L, w, d, t, K) {
      const g = ctx, r = w * .4, A = w * .62, y = x => A * sat(x / 80) * sat((L - x) / 60) * (.62 * sin(x * .0235 - t * 11) + .38 * sin(x * .057 - t * 19)), tr = x => fr(x / 23 - t * 7) < .5 ? 1 : -1;
      halo(L, r * 5, K[4], .55);
      const V = ['#6b2bd6', '#c79bff']; for (let i = 0; i < 2; i++) masa(L, 9, x => -y(x) * .95 + 5 * sin(x * .03 + t * 6 + i * 3), x => 2.6 - i * 1.1, V[i], .95);   // la energía de cristal va a contrapié
      masa(L, 7, y, (x, s) => r * (1.55 + .8 * lame(x, 46, 8, s * .5, t)) * sat(x / 40 + .4), K[0], .62); masa(L, 7, y, (x, s) => r * (1.05 + .4 * lame(x, 33, 10, s * .3, t)) * sat(x / 40 + .45), K[1], .97); masa(L, 7, y, x => r * (.66 + .1 * tr(x)), K[2], 1); masa(L, 7, y, x => r * .34, K[3], 1);
      for (let i = 0; i < (few() ? 3 : 8); i++) { const c = t * 1.5 + i * .29, u = fr(c), m = floor(c) * 3 + i, x = L * u, s = i % 2 ? 1 : -1; rayito(x, y(x), min(L, x + 50 + 50 * sd(m)), y(x) + s * (20 + 26 * sd(m + 1)), m, 11, i % 3 ? K[2] : '#d9b8ff', 2.2, sin(PI * u)); }   // ramas de relámpago
      boca(d, r * 1.1, K, t);
    },
  };
  function g0(K, L, h, t, delante) { const g = ctx; g.globalAlpha = delante ? .95 : .55; for (const f of [0, PI]) { hebra(L, h, .041, 19, f, delante ? 5.2 : 3.4, K[1], delante, t); hebra(L, h, .041, 19, f, delante ? 2.3 : 1.5, K[3], delante, t); } }

  function rayo(q, b, cx, cy, w, fade) {   // sustituye al rayo común en Godzilla
    const s = gzOf(q), L = min(b.len || 0, 1500); if (L < 2) return; const g = ctx, t = game.t, d = b.total - b.t, e = b.eye || 14, K = s === 'mv' ? COL[q.pinkMode || b.pal === 'pink' ? 'pink' : q.redMode > 0 ? 'red' : 'mv'] : COL[s];
    g.save(); g.translate(q.x + cos(b.ang) * e - cx, q.y + sin(b.ang) * e - cy); g.rotate(b.ang); g.beginPath(); g.rect(-w * 7, -w * 9, w * 7 + L + (b.blocked ? w * .7 : w * 5), w * 18); g.clip(); (DIB[s] || DIB.mv)(L, w * (.35 + .65 * fade), d, t, K);
    g.restore();
    if (s === 'shin' && b.tail) { const p = kaijuTailTip(), l = rayClip(p.x, p.y, b.tailAng, L * .8); g.save(); g.translate(p.x - cx, p.y - cy); g.rotate(b.tailAng); DIB.shin(l, w, d + .5, t, K); g.restore(); }
    // el suelo se queda fundido por donde pasa (en Shin, un corte fino)
    if (s !== 'mv') { const st = q._tiB && q._tiB.b === b ? q._tiB : (q._tiB = { b, m: 0, h: 0 }), x = q.x + cos(b.ang) * e, y = q.y + sin(b.ang) * e, X = x + cos(b.ang) * L, Y = y + sin(b.ang) * L; if (t - st.m > .06) { st.m = t; kfx({ k: 'melt', x1: x + cos(b.ang) * 20, y1: y + sin(b.ang) * 20, x2: X, y2: Y, w: s === 'shin' ? 9 : s === 'earth' ? 14 : w * 1.1, rgb: K[4], life: s === 'shin' ? 2.4 : 1.4 }); }
      if (t - st.h > .11) { st.h = t; let m = 0; for (const en of enemies) { if (en.dead || m > 6) continue; const dx = en.x - x, dy = en.y - y, al = dx * cos(b.ang) + dy * sin(b.ang); if (al < 0 || al > L || abs(dy * cos(b.ang) - dx * sin(b.ang)) > w * .6 + en.r) continue; m++; rkSparks(en.x, en.y, 3, 250, K[4], b.ang + (Math.random() < .5 ? 1.4 : -1.4), .6); } if (b.blocked) { rkSparks(X, Y, 5, 320, K[4]); if (Math.random() < .5) rkChunk(X, Y, Math.random() * T, rand(120, 240), '#44403c'); } } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // macroexplosión de Minus One: destello, esfera que hierve y se vuelve humo negro, cortina de polvo a ras de suelo y onda
  const NUC = { s: ['#14151c', '#373a47', '#747889'], h: ['#1f5fd0', '#69bdff', '#d6f2ff', '#ffffff'] }, POL = { s: ['#4c463f', '#857b6e', '#c2b7a6'], h: ['#c2b7a6', '#c2b7a6', '#c2b7a6', '#c2b7a6'] };
  function macro(g, x, y, R, f) {
    g.save(); g.globalCompositeOperation = 'source-over'; const n = few() ? 8 : 15, w = 1 - (1 - sat(f / .5)) ** 3;
    if (f < .75) for (let i = 0; i < n; i++) { const a = i * T / n + sd(i) * .5, d = R * (.35 + .95 * w) * (.9 + .2 * sd(i + 5)); Volumen.pon('bola', POL, .3 + f * .85, x + cos(a) * d, y + sin(a) * d, R * (.2 + .13 * sd(i + 2)), i * 2.1, .85 * sat(f * 9)); }
    const v = f * 1.75; Volumen.pon('bola', NUC, .08 + v * .92, x, y, R * (.55 + .5 * w), 0, 1); if (v > .14) Volumen.pon('bola', NUC, .02 + (v - .14) * 1.05, x - R * .12, y - R * .16, R * .58, 1.9, .95);   // en 1,4 s ya se vuelve a ver a los mobs
    const o = sat(1 - f / .62); if (o > 0) { for (const [W, c, k] of [[26 * o + 2, '#8fd0ff', .3], [7 * o + 1, '#ffffff', .95]]) { g.globalAlpha = k * o; g.strokeStyle = c; g.lineWidth = W; g.beginPath(); g.arc(x, y, R * 1.6 * w + 8, 0, T); g.stroke(); } }
    luz(x, y, R * (1.5 + .6 * w), '110,190,255', .6 * sat(1 - f / .6)); const F = sat(1 - f / .13); if (F > 0) { luz(x, y, R * 1.7, '255,255,255', F); luz(x, y, R * .9, '255,255,255', F); }
    g.restore();
  }
  return { rayo, macro };
})();
