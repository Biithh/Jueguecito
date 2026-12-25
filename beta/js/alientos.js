'use strict';
// =============================================================== el aliento atómico de cada Godzilla (beta)
// Elegidos por el usuario el 24-12-2026. Uno distinto por película; el daño es siempre la misma línea recta (07-ultis.js), aquí solo se dibuja.
//   mv     MonsterVerse: torrente de plasma azul que hierve, abre una zanja y levanta losas
//   shin   Shin: hilo morado que corta; el corte explota en cadena detrás y le salen haces de la espalda
//   m1     Minus One: se apaga la luz, un hilo blanco parte la calle en dos muros de polvo… y la bomba (Titanes.macro)
//   ult    Última: nace fino y cada uno de los siete aros lo engorda; el polvo rojo cristaliza a los lados
//   earth  Earth: lanza de electrones con discos de aire que vitrifica el suelo
//   sg     Space Godzilla: serpentea, se deshilacha en rayos, se alimenta de los hombros y siembra cristales
// Dos capas: SUELO[estilo] va por debajo de los mobs y RAYO[estilo] por encima. Lo que se queda en el sitio cuando el rayo gira
// (cristales y estallidos de Shin) está anclado al mundo en RESTOS. Nada decide daños: cada cliente lo dibuja con P.breath.
const Alientos = (() => {
  const { sin, cos, PI, min, max, floor, hypot, abs } = Math, T = PI * 2, { luz, sat, sal, sd, chispazo, cinta, trazo, pocos, curva } = Nuevas, es = (a, b, x) => { const u = sat((x - a) / (b - a)); return u * u * (3 - 2 * u); }, fr = v => v - floor(v);
  const H = (x, y, s) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, p, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = q => ((q % p) + p) % p, A = H(m(i), j, s), B = H(m(i + 1), j, s), C = H(m(i), j + 1, s), D = H(m(i + 1), j + 1, s); return A + (B - A) * a + (C - A) * b + (A - B - C + D) * a * b; };
  const fb = (x, y, p, s) => vn(x, y, p, s) * .55 + vn(x * 2, y * 2, p * 2, s + 1) * .3 + vn(x * 4, y * 4, p * 4, s + 2) * .15;
  const rgb = c => Pulido.mix(c, c, 0).match(/\d+/g).map(Number), hechas = {}; let AL = 0;
  // tira que se repite a lo largo: x 0-1 (periódica), y -1..1. fn devuelve el tono (0-1) y pone AL, o devuelve [tono, alfa]
  const obras = {}; let enCola = false;
  const prepara = fn => { enCola = true; try { fn(); } catch (_) { } enCola = false; };   // las tiras que pida fn se quedan en la cola, a ratos (fogon.js)
  const calienta = s => prepara(() => { if (s === 'mv') for (const k of ['azul', 'red']) TX.mv(k); else TX[s] && TX[s](); });
  function tira(k, cols, fn) { if (enCola) { if (!hechas[k]) Fogon.cola('tira' + k, obra(k, cols, fn)); return; } return hechas[k] || (obra(k, cols, fn)(Infinity), hechas[k]); }
  // la misma tira, por filas: sigue hasta que se acaba el tiempo y devuelve false si le queda algo
  function obra(k, cols, fn) {
    if (obras[k]) return obras[k]; const W = 640, Hh = 144, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), I = g.createImageData(W, Hh), d = I.data, C = cols.map(rgb), n = C.length - 1; let y = 0;
    return obras[k] = hasta => {
      if (hechas[k]) return; for (; y < Hh; y++) { if (performance.now() > hasta) return false; for (let x = 0, i = y * W * 4; x < W; x++, i += 4) { AL = 0; const r = fn(x / W, (y + .5) / Hh * 2 - 1); if (r.length) AL = r[1]; const v = sat(r.length ? r[0] : r) * n, q = min(n - 1, floor(v)), u = es(.22, .78, v - q); if (AL <= 0) continue; for (let j = 0; j < 3; j++) d[i + j] = C[q][j] + (C[q + 1][j] - C[q][j]) * u; d[i + 3] = 255 * min(1, AL); } }
      g.putImageData(I, 0, 0); hechas[k] = c; delete obras[k];
    };
  }
  // pinta la tira corriendo de la boca al final. prof(x): grosor (0-1) a cada distancia
  function corre(c, L, h, v, al, prof, est) { const g = ctx, q = g.globalAlpha, W = h * (est || 5), t = game.t * v; g.globalAlpha = q * al; let x = 0; while (x < L) { const paso = min(x < 150 ? 7 : 26, L - x), u = fr((x - t) / W), a = min(paso, (1 - u) * W), m = h * prof(x + a / 2); if (m > .5) g.drawImage(c, u * c.width, 0, max(1, a / W * c.width), c.height, x, -m, a + .6, m * 2); x += max(.5, a); } g.globalAlpha = q; }
  const con = (al, fn) => { if (al <= .01) return; const g = ctx, q = g.globalAlpha; g.save(); g.globalAlpha = q * min(1, al); fn(); g.restore(); }, suma = fn => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
  const halo = (L, h, c, al) => suma(() => { const n = Math.ceil(L / (h * .9)); for (let i = 0; i <= n; i++) luz(i * h * .9, 0, h, c, al); });
  const { llama, rafaga: raf, anillo: ani, pon } = Remates, at = (x, y, a, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); fn(); ctx.restore(); };
  // zanja: suelo abierto a lo largo del rayo, con canto levantado y brasa dentro
  function surco(L, w, s, dentro, vivo, al) { const g = ctx, lado = (m, k) => { g.beginPath(); for (let x = 0; x <= L; x += 14) g.lineTo(x, -w * m * (.75 + .5 * sd(floor(x / 14) * k + s)) * min(1, (x + 6) / 60)); for (let x = L; x >= 0; x -= 14) g.lineTo(x, w * m * (.75 + .5 * sd(floor(x / 14) * k + s + 9)) * min(1, (x + 6) / 60)); g.closePath(); }; con(al, () => { lado(1.25, 3); g.fillStyle = 'rgba(120,112,108,.55)'; g.fill(); lado(1, 1); g.fillStyle = dentro; g.fill(); lado(.55, 5); g.fillStyle = vivo; g.fill(); }); }
  function losas(L, w, s, t, c1, c2, n) { const g = ctx; for (let i = 0; i < n; i++) { const x = L * sd(s + i), m = i % 2 ? 1 : -1, u = fr(t * 1.1 + sd(i * 5)), y = m * (w * 1.1 + 46 * u * (.5 + sd(i * 3))), z = 26 * sin(PI * u), r = 3 + 5 * sd(i * 9); g.globalAlpha = 1 - u * u; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, r, r * .6, 0, 0, T); g.fill(); at(x, y - z, i + u * 6, () => { g.fillStyle = c1; g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(cos(j * 1.26) * r * (.8 + .4 * sd(i + j)), sin(j * 1.26) * r); g.fill(); g.fillStyle = c2; g.fillRect(-r * .6, -r * .7, r * .9, 1.8); }); } g.globalAlpha = 1; }
  function golpe(L, R, cols, l, t, n) { R *= .42 + .58 * sat(L / 300); at(L, 0, 0, () => { luz(0, 0, R * 1.9, l, .9); pon(raf(cols, 4, .4, 0, 41), R * (.95 + .08 * sin(t * 37)), t * 5, .95); pon(raf(cols.slice(1), 3, -.5, 0, 42), R * .66, -t * 7, 1); for (let i = 0; i < n * 3; i++) { const c = t * 3.2 + sd(i * 3), u = fr(c), m = floor(c) * 9 + i, a = PI + (sd(m) - .5) * 2.7, d = R * (.35 + 1.5 * u * (.5 + sd(m * 3))); llama(cols, m, .1 + .85 * u, cos(a) * d, sin(a) * d, R * .2 * (1 - .35 * u) * (.7 + .6 * sd(m * 7)), a + .5 * sin(m), 1 - u * u, 2.3); } luz(0, 0, R * .7, '255,255,255', .9); }); }
  const vol = (...a) => { ctx.save(); Volumen.pon(...a); ctx.restore(); };
  const paso = () => (pocos() ? 2 : 1);   // con efectos bajos, la mitad de adornos

  // ------------------------------------------------------------------ colores (MonsterVerse cambia con el modo fuego y con el corazón rosa)
  const MV = {
    azul: { c: ['#0a2a8c', '#1668f0', '#4fc4ff', '#c8f4ff', '#ffffff'], l: '40,120,255', l2: '90,170,255', b: '#2a6cff', h: '#2f8cff', h2: '#d9f6ff', n: '#f4fdff' },
    red: { c: ['#7a1206', '#f0400e', '#ff9a2a', '#ffe9a0', '#ffffff'], l: '255,90,20', l2: '255,150,60', b: '#ff5a1c', h: '#ff6a1c', h2: '#fff0b8', n: '#fffbe6' },
    pink: { c: ['#7a0b5c', '#f02a98', '#ff86d4', '#ffe0f6', '#ffffff'], l: '255,60,170', l2: '255,120,200', b: '#ff4ab0', h: '#ff4ab0', h2: '#ffe2f5', n: '#fff6fd' },
  };
  const CO = { shin: ['#3c0a78', '#8a1ee8', '#e06aff', '#ffe0ff', '#ffffff'], m1: ['#0b3f8f', '#3a9cff', '#bfe9ff', '#ffffff'], ult: ['#1420a8', '#2f6cf6', '#8fd2ff', '#ffffff'], earth: ['#04506a', '#12b6d8', '#9cf6ff', '#ffffff'], sg: ['#b8360a', '#ff8a1c', '#ffd85a', '#ffffff'] };
  const HUM = { s: ['#1c1e28', '#4a4e5e', '#8b93a8'], h: ['#8b93a8', '#a9b4cc', '#d8e6f8', '#eef8ff'] };
  // texturas de plasma: se calculan una vez, mientras carga el aliento, para que no haya tirón al soltarlo
  const TX = {
    mv: k => [tira('mvA' + k, MV[k].c, (x, y) => { const m = abs(y), q = fb(x * 10 - m * 2.2, y * 2.2 + 5, 10, 1), e = .5 + .5 * es(.3, .75, q), u = m / e; AL = 1 - es(.86, 1, u); return .98 - u * .8 + (fb(x * 16, y * 3 + 9, 16, 5) - .5) * .75; }),
      tira('mvB' + k, MV[k].c, (x, y) => { const m = abs(y), q = fb(x * 8 - m * 3, y * 1.6 + 2, 8, 8), e = .35 + .65 * es(.35, .7, q), u = m / e; AL = (1 - es(.8, 1, u)) * es(.38, .55, fb(x * 12 - m * 2, y * 2, 12, 12) + .22 * (1 - m)); return .2 + .5 * (1 - u); })],
    shin: () => [tira('shA', CO.shin, (x, y) => { const m = abs(y), q = fb(x * 22, y * 2 + 5, 22, 1), e = .62 + .3 * q, u = m / e; AL = 1 - es(.55, 1, u); return 1.05 - u * .95 + (q - .5) * .3; })],
    m1: () => [tira('m1A', CO.m1, (x, y) => { const m = abs(y), q = fb(x * 14 - m, y * 2 + 5, 14, 3), e = .5 + .5 * q, u = m / e; AL = 1 - es(.3, 1, u); return 1.15 - u; })],
    ult: () => [tira('ulA', CO.ult, (x, y) => { const m = abs(y), q = fb(x * 18, y * 3 + 5, 18, 3), u = m / (.86 + .12 * q); AL = 1 - es(.92, 1, u); return .98 - u * .82 + (q - .5) * .8; })],
    earth: () => [tira('eaA', CO.earth, (x, y) => { const m = abs(y), q = fb(x * 26, y * 2 + 5, 26, 3), u = m / (.7 + .3 * q); AL = 1 - es(.2, 1, u); return 1.1 - u * 1.05; })],
    sg: () => [],
  };
  const pal = (q, b) => q.pinkMode || b.pal === 'pink' ? 'pink' : q.redMode > 0 ? 'red' : 'azul';

  // ------------------------------------------------------------------ suelo: por debajo de los mobs
  const SUELO = {
    mv(L, w, d, t, K) { surco(L, w * .62, 3, '#1a1420', K.b, 1); losas(L, w * .8, 7, t, '#3b3a44', '#8a8c9c', 26 / paso() | 0); halo(L, w * 3.4, K.l, .2); },
    shin(L, w) { surco(L, w * .22, 3, '#120816', '#c23cff', 1); halo(L, w * 2, '170,60,255', .16); },
    m1(L, w, d) {
      surco(L, w * .5, 3, '#0e0f16', '#bfe9ff', 1); const n = pocos() ? 9 : 15;
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = sat(d * 3.4 - i * .3 / n), x = L * (i + .5 * sd(i)) / n, y = s * w * (.9 + 2.1 * sal(u) * (.7 + .5 * sd(i * 3))); vol('bola', HUM, .3 + .35 * u, x, y, w * (1.2 + .65 * sd(i * 7)) * (.45 + .7 * u), i * 2, 1); }
    },
    ult(L, w) { surco(L, w * .5, 3, '#1c0a14', '#3f8cff', 1); halo(L, w * 3, '60,120,255', .16); },
    earth(L, w, d) {   // el suelo se hace cristal y el polvo se aparta como un mar partido
      surco(L, w * 1.5, 3, '#0b2a33', '#1f6f80', .95); for (let i = 0; i < 34; i++) { const x = L * (i + sd(i)) / 34, s = i % 2 ? 1 : -1; con(.8, () => trazo([x, s * w * .3, x + 14, s * w * (1 + .5 * sd(i)), x + 30, s * w * 1.5], 1.6, '#9ceeff', .8)); }
      const n = pocos() ? 12 : 26; if (d < 1.6) for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = L * (i + .5 * sd(i)) / n, u = sat((d - .1 - x / 3200) * 1.5); if (u <= 0 || u >= 1) continue; vol('polvo', Volumen.humo('#2f4148', '#7c98a0', '#cfe9ee'), .1 + .75 * u, x, s * (w * 1.6 + 95 * sal(u)), (18 + 14 * sd(i * 7)) * (.6 + .8 * u), i * 2, .9 * (1 - es(.75, 1, u))); }
      halo(L, w * 4.5, '30,190,230', .16);
    },
    sg(L, w, d, t) { const n = Math.ceil(L / 40), g = ctx, m = g.globalCompositeOperation; for (let i = 0; i <= n; i++) luz(i * 40, onda(i * 40, t), w * 2.6, '255,130,20', .2); g.globalCompositeOperation = m; },
  };
  const onda = (x, t) => sin(x * .017 - t * 9) * 20 * sat(x / 220) + sin(x * .041 + t * 13) * 8 * sat(x / 160);

  // ------------------------------------------------------------------ rayo: por encima
  // El choque del final no se recorta contra la pared como el rayo: se guarda y lo pinta choque(), que 14-aspecto.js llama después del recorte.
  let FIN = []; const final = (fn, dy) => FIN.push([ctx.getTransform(), ctx.globalAlpha, fn, dy || 0]);
  function choque() { const g = ctx; for (const [m, a, fn, dy] of FIN) { g.save(); g.setTransform(m); g.translate(0, dy); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = a; fn(); g.restore(); } FIN.length = 0; }
  const RAYO = {
    mv(L, w, d, t, K, k) {
      const [A, B] = TX.mv(k), C = K.c, p = x => .3 + .7 * sal(x / 170), h = w * 1.35, r = min(1, d * 5);
      corre(B, L, h * 1.62 * r, 760, .85, p, 6); corre(A, L, h * r, 1150, 1, p, 5); if (!pocos()) corre(A, L, h * .55 * r, 1700, .9, p, 7);
      con(.95, () => { const P0 = []; for (let x = 0; x <= L; x += 22) P0.push(x, 3 * sin(x * .03 - t * 30)); if (P0.length > 4) cinta(P0, u => w * .42 * p(u * L) * (1 + .1 * sin(u * 40 - t * 50)), K.n); });
      for (let i = 0; i < 9; i += paso()) { const c = t * 1.9 + i / 9, u = fr(c), m = floor(c) * 5 + i, x = L * u, y = (m % 2 ? 1 : -1) * w * (1.1 + .9 * sd(m)); if (x < 90) continue; con(sin(PI * u), () => { const P0 = curva(x - 90, y * .4, x - 30, y * 1.5, x + 20, y * .9, 8); cinta(P0, v => 7 * sin(PI * v), K.h); cinta(P0, v => 2.6 * sin(PI * v), K.h2); }); }
      pon(raf(C.slice(1), 5, 0, .1, 44), w * 1.5, t * 9, .9); luz(0, 0, w * 2.4, K.l2, .9); luz(0, 0, w, '255,255,255', 1); final(() => golpe(L, w * 2.6, C.slice(1), K.l2, t, 12 / paso()));
    },
    shin(L, w, d, t) {
      const [A] = TX.shin(), g = ctx; corre(A, L, w * .62, 2600, 1, x => .7 + .3 * sat(x / 60), 9); trazo([0, 0, L, 0], w * .3, '#ffffff', 1);
      for (let i = 0; i < 26; i += paso()) { const c = t * 2.6 + sd(i), u = fr(c), m = floor(c) * 7 + i, x = L * sd(m), s = m % 2 ? 1 : -1; con(1 - u, () => { g.fillStyle = m % 3 ? '#e58aff' : '#ffffff'; g.translate(x + 40 * u, s * (5 + 60 * u * sd(m * 3))); g.rotate(s * .8); g.fillRect(-9 * (1 - u), -1, 18 * (1 - u), 2); }); }
      luz(0, 0, w * 2.2, '220,110,255', .95); luz(0, 0, w * .8, '255,255,255', 1); Remates.haces(4, w * 5, 3, PI / 4 + .05 * sin(t * 30), 3, '#e9a8ff', .8, 0); final(() => golpe(L, w * 1.7, CO.shin.slice(1), '200,90,255', t, 8 / paso()));
    },
    m1(L, w, d, t) {
      const [A] = TX.m1(), g = ctx; corre(A, L, w * 1.05, 3000, 1, x => .35 + .65 * sat(x / 240), 9); trazo([0, 0, L, 0], w * .34, '#ffffff', 1);
      for (let i = 1; i < 6; i++) { const x = i * L / 6 + 14 * sin(t * 20), r = w * (1 + .32 * i); con(.75, () => { g.strokeStyle = '#e6f7ff'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(x, 0, r * .28, r, 0, -PI * .5, PI * .5); g.stroke(); }); }
      luz(0, 0, w * 3.2, '150,215,255', 1); luz(0, 0, w * 1.4, '255,255,255', 1); Remates.haces(5, w * 4, 5, t * .6, 9, 'rgba(190,230,255,.35)', .8, 0);
      final(() => at(L, 0, 0, () => { luz(0, 0, w * 8, '130,200,255', 1); luz(0, 0, w * 4, '255,255,255', 1); pon(ani(['#3a9cff', '#bfe9ff', '#ffffff'], 6, 50), w * (3 + 9 * fr(d * 3)), t, 1 - fr(d * 3)); }));
    },
    ult(L, w, d, t) {
      const g = ctx, [A] = TX.ult(), AN = GZ_RINGS, pr = x => { let k = .16; for (const [dd] of AN) k += .12 * es(dd - 4, dd + 5, x); return k; };
      for (const [x, h] of AN) if (x < L) { g.strokeStyle = '#1b3fd0'; g.lineWidth = 7; g.beginPath(); g.ellipse(x, 0, h * .3, h * 1.25, 0, PI * .5, PI * 1.5); g.stroke(); g.strokeStyle = '#a8dcff'; g.lineWidth = 3; g.stroke(); }
      corre(A, L, w * 1.05, 1500, 1, pr, 7); trazo([0, 0, min(L, 140), 0], 4, '#ffffff', 1); if (L > 150) con(.95, () => cinta([130, 0, (L + 130) / 2, 0, L, 0], v => w * (.3 + .05 * sin(v * 60 - t * 40)), '#ffffff'));
      for (let i = 0; i < 7; i++) { const u = fr(t * 2.2 + i / 7), x = 140 + (L - 140) * u; if (x < L - 20) con(.9 * sin(PI * u), () => { g.strokeStyle = '#dff2ff'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 0, w * .28, w * .92, 0, -PI * .5, PI * .5); g.stroke(); }); }
      AN.forEach(([x, h], i) => { if (x >= L) return; const k = 1 + .08 * sin(t * 12 - i), b = fr(t * 1.6 - i * .11); luz(x, 0, h * 1.9, '110,170,255', .3); g.strokeStyle = '#1b3fd0'; g.lineWidth = 8; g.beginPath(); g.ellipse(x, 0, h * .3 * k, h * 1.25 * k, 0, -PI * .5, PI * .5); g.stroke(); g.strokeStyle = '#eaf8ff'; g.lineWidth = 4 + 3 * (1 - b); g.stroke(); for (const s of [-1, 1]) luz(x, s * h * 1.25, 9 + 8 * (1 - b), '220,240,255', .95); });
      luz(0, 0, 26, '200,230,255', 1); final(() => golpe(L, w * 2.1, CO.ult, '90,150,255', t, 7 / paso()));
    },
    earth(L, w, d, t) {
      const g = ctx, [A] = TX.earth(); corre(A, L, w * .95, 5200, 1, () => 1, 14); trazo([0, 0, L, 0], w * .5, '#ffffff', 1);
      for (const f of [0, PI]) { const P0 = []; for (let x = 0; x <= L; x += pocos() ? 14 : 8) P0.push(x, sin(x * .055 - t * 34 + f) * w * 1.35 * min(1, x / 80)); if (P0.length > 2) for (const [lw, c] of [[4.4, '#0c8fb4'], [1.8, '#d6fcff']]) con(.95, () => trazo(P0, lw, c, .9)); }
      for (let i = 0; i < 6; i++) { const u = fr(t * .8 + i / 6), x = L * u, r = w * (1.4 + 3.4 * u); con(1 - u * .8, () => { g.strokeStyle = '#0f86a6'; g.lineWidth = 8 * (1 - u) + 2; g.beginPath(); g.ellipse(x, 0, r * .22, r, 0, -PI * .5, PI * .5); g.stroke(); g.strokeStyle = '#e4fdff'; g.lineWidth = 3 * (1 - u) + 1; g.stroke(); }); }
      luz(0, 0, w * 5, '60,220,255', .95); luz(0, 0, w * 2, '255,255,255', 1); for (let i = 0; i < 4; i++) chispazo(-10, 0, 40 + 50 * sd(i), (i % 2 ? 1 : -1) * (18 + 26 * sd(i * 3)), i, 10, '#5fe8ff', 2.4); final(() => golpe(L, w * 3.4, CO.earth, '80,220,255', t, 8 / paso()));
    },
    sg(L, w, d, t) {
      const linea = (n, a, s) => { const P0 = []; for (let i = 0; i <= n; i++) { const x = L * i / n, k = (fb(i * .16 - t * 11, s, 9999, s) * 1.3 - .15 - .5) * 2; P0.push(x, onda(x, t) + k * a * sat(x / 90)); } return P0; }, N0 = max(8, L / (pocos() ? 12 : 6) | 0), q = v => sin(v * 26 - t * 20) ** 2;
      con(.85, () => cinta(linea(N0, 16, 3), v => w * 1.7 * (.55 + .5 * q(v)) * min(1, v * 9 + .35), '#a82a06')); cinta(linea(N0, 13, 3), v => w * 1.15 * (.6 + .4 * q(v)) * min(1, v * 9 + .35), '#ff7a14'); cinta(linea(N0, 11, 3), v => w * .72 * min(1, v * 9 + .4), '#ffc83a'); cinta(linea(N0, 10, 3), v => w * .3, '#fffbe0');
      for (let i = 0; i < 9; i += paso()) { const x = L * fr(sd(i) + t * .9), s = i % 2 ? 1 : -1, l = 40 + 60 * sd(i * 3 + floor(t * 9)); if (x < 40) continue; chispazo(x, onda(x, t), min(L, x + l), onda(x, t) + s * (30 + 34 * sd(i + floor(t * 9))), i, 13, i % 3 ? '#ff9a2e' : '#b48cff', 3); }
      const V = linea(N0, 24, 8); trazo(V, 4.5, '#7a4cf0', .9); trazo(V, 1.6, '#efe6ff', .9);
      luz(0, 0, w * 2.6, '255,180,60', .95); luz(0, 0, w, '255,255,240', 1); final(() => golpe(L, w * 2.3, CO.sg, '255,170,60', t, 9 / paso()), onda(L, t));
    },
  };
  // Shin: haces de luz que le salen de la espalda
  function lomo(q, cx, cy, a, t, d) { if (d < .35) return; for (let i = 0; i < 5; i++) { const b = a + PI + (i - 2) * .52 + .25 * sin(t * 1.7 + i), l = min(300, (d - .35) * 1200) * (.7 + .3 * sin(t * 3 + i * 2)); at(q.x - cx - cos(a) * 16, q.y - cy - sin(a) * 16, b, () => { const g = ctx; luz(0, 0, 16, '210,100,255', .8); g.globalCompositeOperation = 'lighter'; cinta([0, 0, l * .5, 0, l, 0], v => 9 * (1 - v * .7), 'rgba(150,40,240,.6)'); g.globalCompositeOperation = 'source-over'; cinta([0, 0, l * .5, 0, l, 0], v => 3.4 * (1 - v * .6), '#f0b4ff'); luz(l, 0, 20, '220,120,255', .9); }); } }
  // Space Godzilla: de los cristales de los hombros a la boca
  function hombros(q, cx, cy, a, t) { const K = gzK(q), en = (d, o) => [q.x - cx + cos(a) * d * K - sin(a) * o * K, q.y - cy + sin(a) * d * K + cos(a) * o * K], [bx, by] = en(20, 0); for (const s of [-1, 1]) { const [x, y] = en(-3, s * 14); luz(x, y, 26, '190,140,255', .9); for (let i = 0; i < 2; i++) chispazo(x, y, bx, by, s * 5 + i, 12, i ? '#ffcf5a' : '#a67cff', 3); } }

  // ------------------------------------------------------------------ restos anclados al mundo: cristales y estallidos del corte
  const RESTOS = []; let ultimo = 0;
  function pasa() { const t = game.t; if (t < ultimo - .5) RESTOS.length = 0; ultimo = t; for (let i = RESTOS.length - 1; i >= 0; i--) if (t - RESTOS[i].t0 >= RESTOS[i].vida) RESTOS.splice(i, 1); }
  const punta = (l, z, a, b, c) => { const g = ctx, p = (y0, y1, x1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(-3, y0 * z); g.lineTo(l * .7, y0 * z * .95); g.lineTo(l * x1, 0); if (y1) g.lineTo(l * .7, y1 * z * .95); g.lineTo(-3, y1 * z); g.fill(); }; p(-1, 1, 1, a); p(-.84, 0, .95, b); g.fillStyle = c; g.beginPath(); g.moveTo(l * .17, -z * .66); g.lineTo(l * .68, -z * .58); g.lineTo(l * .6, -z * .28); g.fill(); };
  const CRI = { ult: ['255,60,60', '#7a0f1c', '#e8384a', '#ffb0b0'], sg: ['190,120,255', '#3f2a8c', '#a58cf5', '#f0e9ff'] };
  function cristal(o, cx, cy, t) {
    const u = t - o.t0, q = o.vida - u, r = o.r * sal(sat(u / .3)); if (r < 1) return; const [l, a, b, c] = CRI[o.s];
    if (q > .35) at(o.x - cx, o.y - cy, o.a, () => { luz(0, 0, r * 1.7, l, .38); for (const [g, k] of [[-.58, 1], [.6, .88], [0, 1.6]]) at(0, 0, g, () => punta(r * k, r * .32, a, b, c)); });
    else { const f = 1 - q / .35; luz(o.x - cx, o.y - cy, r * 2, l, .5 * (1 - f)); for (let i = 0; i < 5; i++) { const g = o.a + (sd(o.n + i) - .5) * 2.6, d = r * (.4 + 2 * sal(f) * (.5 + .5 * sd(o.n + i * 3))); con(1 - f, () => at(o.x - cx + cos(g) * d, o.y - cy + sin(g) * d, g + f * 5 * (i % 2 ? 1 : -1), () => punta(r * .5, r * .15, a, b, c))); } }   // se quiebra
  }
  function estallido(o, cx, cy, t) { const f = (t - o.t0) / o.vida; if (f <= 0) return; at(o.x - cx, o.y - cy, o.a, () => { vol('bola', Volumen.fuego(['#7a1a06', '#ff6a14', '#ffc43c', '#fff4c8']), .06 + .9 * f, 0, 0, o.r * (.8 + .4 * f), o.n, 1); if (f < .3) luz(0, 0, o.r * 2, '255,150,60', 1 - f / .3); }); }

  // lo que pasa con el tiempo: marcas del suelo, golpes en los mobs y restos nuevos
  function sucede(q, b, s, L, w, d) {
    const t = game.t, st = q._ali && q._ali.b === b ? q._ali : (q._ali = { b, m: 0, h: 0, r: t, n: 0, H: [] }), e = b.eye || 14, ux = cos(b.ang), uy = sin(b.ang), x = q.x + ux * e, y = q.y + uy * e, X = x + ux * L, Y = y + uy * L, K = s === 'mv' ? MV[pal(q, b)] : null;
    const col = K ? K.l2 : { shin: '200,90,255', m1: '150,215,255', ult: '90,150,255', earth: '80,220,255', sg: '255,165,40' }[s];
    if (t - st.m > .06) { st.m = t; kfx({ k: 'melt', x1: x + ux * 20, y1: y + uy * 20, x2: X, y2: Y, w: s === 'shin' ? 9 : s === 'earth' ? 14 : w * 1.1, rgb: col, life: s === 'shin' ? 2.4 : 1.6 }); st.H.push([t, x, y, b.ang, L]); if (st.H.length > 12) st.H.shift(); }
    if (t - st.h > .11) {
      st.h = t; let m = 0; for (const en of enemies) { if (en.dead || m > 6) continue; const dx = en.x - x, dy = en.y - y, al = dx * ux + dy * uy; if (al < 0 || al > L || abs(dy * ux - dx * uy) > w * .6 + en.r) continue; m++; rkSparks(en.x, en.y, 3, 250, col, b.ang + (Math.random() < .5 ? 1.4 : -1.4), .6); }
      rkSparks(X, Y, 4, 320, col); if (Math.random() < .5) rkChunk(X, Y, Math.random() * T, rand(120, 240), '#44403c'); if (s === 'mv') game.shake = max(game.shake, 4);
    }
    const cada = s === 'shin' ? .085 : s === 'ult' || s === 'sg' ? .045 : 0; if (!cada || t - st.r < cada || d < .3) return; st.r = t; st.n++; if (RESTOS.length > (pocos() ? 24 : 60)) return;
    if (s === 'shin') { const h = st.H[0], k = 60 + (h[4] - 70) * fr(st.n * .381966); if (h[4] > 130) RESTOS.push({ k: 1, x: h[1] + cos(h[3]) * k, y: h[2] + sin(h[3]) * k, a: st.n, n: st.n, r: 36 + 22 * sd(st.n * 3), t0: t, vida: .75 }); return; }   // explota donde cortó hace un momento
    const k = 120 + (L - 130) * fr(st.n * .618034), m = st.n % 2 ? 1 : -1, y0 = m * (s === 'sg' ? 34 + 18 * sd(st.n * 5) : w * 1.05 + 14 * sd(st.n * 5)); if (L < 160) return; const px = x + ux * k - uy * y0, py = y + uy * k + ux * y0;
    for (const o of RESTOS) if (!o.k && hypot(o.x - px, o.y - py) < 30) { o.vida = max(o.vida, t - o.t0 + 1); return; }
    RESTOS.push({ s, x: px, y: py, a: b.ang + m * PI / 2 + (sd(st.n * 9) - .5) * .9, n: st.n, r: s === 'sg' ? 13 + 17 * sd(st.n * 3) : 9 + 14 * sd(st.n * 3), t0: t, vida: 1.5 + .5 * sd(st.n * 7) });
  }

  const cuenta = (q, b) => { const e = b.eye || 14, w = asP(q, beamWidthNow) * (b.wide || 1), d = b.total - b.t, f = min(1, b.t * 3, d * 6 + .3); return { s: gzOf(q), L: min(b.len || 0, 1500), w: w * (.4 + .6 * f), d, f, x: q.x + cos(b.ang) * e, y: q.y + sin(b.ang) * e }; };
  const mio = q => !q.dead && q.c.id === 'kaiju' && q.breath && !q.breath.sk && !q.breath.twin;
  function suelo(cx, cy) {   // lo llama drawKaijuGround, antes que los mobs
    pasa(); const t = game.t, g = ctx;
    for (const q of players) { if (!mio(q)) continue; const b = q.breath, s = gzOf(q);
      if (b.phase === 'charge') { if (b.total - b.t > .1) TX[s](pal(q, b)); if (s === 'm1') sombra(sat(1 - b.t / .5) * .42); continue; }
      const o = cuenta(q, b); if (o.L < 2) continue; if (s === 'm1') sombra(.42 * o.f); sucede(q, b, s, o.L, o.w, o.d);
      const pared = Escena.contact(o.x, o.y, b.ang, b.len, o.w * .75, cx, cy);   // la zanja se corta donde se corta el rayo
      g.save(); g.translate(o.x - cx, o.y - cy); g.rotate(b.ang); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = o.f; SUELO[s](o.L, o.w, o.d, t, MV[pal(q, b)]); g.restore();
      if (pared) g.restore();
    }
    for (const o of RESTOS) if (!o.k) cristal(o, cx, cy, t); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  const sombra = al => { if (al <= .01) return; const g = ctx; g.globalAlpha = al; g.fillStyle = '#05070d'; g.fillRect(-60, -60, VW + 120, VH + 120); g.globalAlpha = 1; };   // Minus One: el mundo se queda a oscuras
  function rayo(q, b, cx, cy, w, fade) {   // lo llama 14-aspecto.js en vez del rayo común
    const s = gzOf(q), L = min(b.len || 0, 1500); if (L < 2) return; const g = ctx, t = game.t, d = b.total - b.t, e = b.eye || 14, k = pal(q, b);
    if (s === 'shin') lomo(q, cx, cy, b.ang, t, d);
    g.save(); g.translate(q.x + cos(b.ang) * e - cx, q.y + sin(b.ang) * e - cy); g.rotate(b.ang); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = fade; RAYO[s](L, w * (.4 + .6 * fade), d, t, MV[k], k); g.restore();
    if (s === 'sg') hombros(q, cx, cy, b.ang, t);
    if (s === 'shin' && b.tail) { const p = kaijuTailTip(), l = rayClip(p.x, p.y, b.tailAng, L * .8); g.save(); g.translate(p.x - cx, p.y - cy); g.rotate(b.tailAng); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = fade; RAYO.shin(l, w * .7, d, t); g.restore(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function aire(cx, cy) { for (const o of RESTOS) if (o.k) estallido(o, cx, cy, game.t); }   // los estallidos del corte de Shin
  // aliento recto de A a B sin jugador detrás (Godzilla rescatado)
  function recto(s, x, y, a, L, w, d, t, al) { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.lineCap = g.lineJoin = 'round'; g.globalAlpha *= al; RAYO[s](L, w, d, t, MV.azul, 'azul'); g.restore(); }
  return { rayo, choque, suelo, aire, recto, calienta, prepara, taller: { tira, corre, golpe, surco, losas, fb, es } };   // taller: también lo usa el aliento de El Creador (yo.js)
})();
