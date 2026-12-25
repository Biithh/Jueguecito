'use strict';
// =============================================================== Rayos: cada rayo con su propio dibujo (22-12-2026)
// Antes todos compartían la misma línea de bandas pintada de otro color, con la misma espiral encima. Aquí cada técnica
// tiene su receta (R[...]), fiel a la serie o al juego del que sale.
//   · Rayos.breath(Q, b, x, y, w, fade, pal)  rayos mantenidos (P.breath), desde drawBeam
//   · Rayos.zone(z, f)                         rayos de los kits (zonas 'evoz' nv, k:'beam'), desde ray() de elenco.js
//   · Rayos.bolt(b, cx, cy)                    relámpagos (lista bolts), desde pulido.js; b.w = id de quien lo lanza
// Las recetas dibujan en local: el rayo sale de (0,0) hacia +X, L = largo, h = medio ancho, t = tiempo, o = opacidad.
// Solo dibujo: nada de esto decide daños. Todo sale del tiempo y de semillas, para que el invitado lo vea igual.
const Rayos = (() => {
  const { sin, cos, abs, min, max, PI, floor, ceil, hypot, atan2, sqrt } = Math, T = PI * 2, W = '#ffffff';
  const sat = n => max(0, min(1, n)), sd = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); }, frac = n => n - floor(n);
  const few = () => OPT.fx === 'bajo';
  const sierra = v => { v = frac(v); return v < .78 ? v / .78 : (1 - v) / .22; };   // lengua que se inclina hacia atrás

  // ------------------------------------------------------------------ pinceles
  const luz = () => { ctx.globalCompositeOperation = 'lighter'; }, tinta = () => { ctx.globalCompositeOperation = 'source-over'; };
  function brillo(x, y, r, c, a, ry) {   // mancha de luz (sprite guardado), se puede aplastar
    if (r <= 0 || a <= 0) return;
    if (ry === undefined) { NV.paint.halo(x, y, r, c, a); return; }
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / r); NV.paint.halo(0, 0, r, c, a); ctx.restore();
  }
  const pon = (c, a) => { ctx.fillStyle = c; ctx.globalAlpha = A * sat(a); ctx.fill(); };
  const traza = (c, w, a) => { ctx.strokeStyle = c; ctx.lineWidth = max(.3, w); ctx.globalAlpha = A * sat(a === undefined ? 1 : a); ctx.stroke(); };
  let A = 1;   // opacidad de todo el rayo que se está pintando
  // La boca: el rayo nace estrecho (los ojos, el visor, las palmas, el cañón…) y se abre con una curva hasta su ancho.
  // BM = medio ancho al salir (px), BH = medio ancho final, BD = en cuántos px se abre. Todo lo que se dibuja a lo largo pasa por aquí.
  let BM = 0, BH = 1, BD = 1;
  const boca = x => { if (BM <= 0 || BM >= BH || x >= BD) return 1; const m = BM / BH, e = max(0, x) / BD; return m + (1 - m) * sin(e * PI / 2) ** .85; };
  // chispazo pegado al borde: empieza cuando el rayo ya se ha abierto
  const borde = (L, d, fn) => { const x = BM > 0 ? min(L * .5, BD * .75) : 0; ctx.save(); ctx.translate(x, d * boca(x)); fn(L - x); ctx.restore(); };
  const disco = (x, y, r, c, a, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, max(0, r), max(0, ry === undefined ? r : ry), rot || 0, 0, T); pon(c, a === undefined ? 1 : a); };
  const aro = (x, y, rx, ry, c, w, a, a0, a1) => { if (x > 0) { const k = boca(x); ry *= k; rx *= k; } ctx.beginPath(); ctx.ellipse(x, y, max(0, rx), max(0, ry), 0, a0 || 0, a1 === undefined ? T : a1); traza(c, w, a); };
  const poli = (c, a, ...p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); pon(c, a); };
  // cuerpo del rayo: fn(u, x, lado) = medio ancho en cada punto (lado -1 arriba, 1 abajo)
  function masa(L, fn, c, a, paso) {
    const n = max(5, ceil(L / min(paso || 99, few() ? 24 : 12))); ctx.beginPath();
    for (let i = 0; i <= n; i++) { const u = i / n; ctx.lineTo(L * u, -fn(u, L * u, -1) * boca(L * u)); }
    for (let i = n; i >= 0; i--) { const u = i / n; ctx.lineTo(L * u, fn(u, L * u, 1) * boca(L * u)); }
    ctx.closePath(); pon(c, a);
  }
  // hilo que recorre el rayo: y = fn(u, x)
  function hilo(L, fn, c, w, a, paso) {
    const n = max(5, ceil(L / (paso || (few() ? 22 : 11)))); ctx.beginPath();
    for (let i = 0; i <= n; i++) { const u = i / n; ctx.lineTo(L * u, fn(u, L * u) * boca(L * u)); } traza(c, w, a);
  }
  // hélice con profundidad: la mitad de atrás se pinta antes que el cuerpo (cara = -1) y la de delante después (cara = 1)
  function helice(L, r, k, v, t, c, w, a, cara, fase) {
    const n = ceil(L / (few() ? 14 : 7)); ctx.beginPath(); let dentro = false;
    for (let i = 0; i <= n; i++) { const x = L * i / n, g = x * k - t * v + (fase || 0), y = sin(g) * r * min(1, x / (r * 2) + .15) * boca(x); if (cos(g) * cara > -.12) { dentro ? ctx.lineTo(x, y) : ctx.moveTo(x, y); dentro = true; } else dentro = false; }
    traza(c, w, a);
  }
  // chispazo en zigzag de (0,0) a (L,0), cambia n veces por segundo
  function zigzag(L, amp, c, w, a, t, s, paso, hz) {
    const n = max(3, ceil(L / (paso || 16))), k = floor(t * (hz || 22)) + (s || 0) * 17; ctx.beginPath(); ctx.moveTo(0, 0);
    for (let i = 1; i < n; i++) ctx.lineTo(L * i / n + (sd(k * 3.1 + i) - .5) * L / n * .7, (sd(k + i * 7.7) - .5) * 2 * amp * min(1, i / 2, (n - i) / 2)); ctx.lineTo(L, 0); traza(c, w, a);
  }
  // motas que corren con el rayo
  function motas(L, h, n, t, v, fn) { if (few()) n = ceil(n / 3); for (let i = 0; i < n; i++) { const u = frac(sd(i * 3.7) + t * v * (.6 + sd(i + 9) * .8) * 700 / max(200, L)); fn(L * u, (sd(i * 5.3 + 2) - .5) * 2 * h * boca(L * u), u, i); } }
  function estrella(x, y, r, c, a, n, giro, fino) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const q = giro + i * PI / n, d = i % 2 ? r * (fino || .16) : r * (.62 + .38 * sd(i * 2.3)); ctx.lineTo(x + cos(q) * d, y + sin(q) * d); } ctx.closePath(); pon(c, a); }
  const creciente = (x, r, g, a, c, o) => { ctx.beginPath(); ctx.ellipse(x - r * .72, 0, r * .84, r * 1.12, 0, -a, a); ctx.ellipse(x - r * .72 - g, 0, r * .84, r * 1.0, 0, a * .92, -a * .92, true); ctx.closePath(); pon(c, o); };
  const cupula = (u, L, h) => { const q = L - (1 - (1 - u)) * L, d = L * (1 - u); return d < h ? sqrt(max(0, 1 - (1 - d / h) ** 2)) : 1; };   // punta redonda
  const onda = (x, t, k, v, s) => sin(x * k - t * v + s * 1.7) * .6 + sin(x * k * 2.3 - t * v * 1.45 + s * 4) * .4;
  // choque al final del rayo. tipo: 'ki' esquirlas afiladas y onda · 'aro' anillos · 'gota' salpicadura · 'rayo' chispazos · 'brasa' pavesas · 'cuadro' píxeles
  function choque(L, h, c, c2, t, n, fuerza, tipo) {
    luz(); brillo(L, 0, h * 2.7, c, .75 * A); brillo(L, 0, h * 1.15, W, .85 * A); fuerza = fuerza || 1; tipo = tipo || 'ki';
    n = few() ? 4 : n || 10; if (tipo === 'gota' || tipo === 'cuadro') tinta();
    for (let i = 0; i < n; i++) {
      const v = sd(i) + t * (2.2 + sd(i + 4) * 1.6), f = frac(v), q = PI + (sd(i * 3.3 + floor(v)) - .5) * 4.6, d = h * (.35 + f * 2.7 * fuerza), l = h * (1.25 * (1 - f) + .15), cs = cos(q), sn = sin(q), col = i % 3 ? c2 || c : W, o = 1 - f * f;
      if (tipo === 'ki') { const g = h * .17 * (1 - f) + .5; ctx.beginPath(); ctx.moveTo(L + cs * d - sn * g, sn * d + cs * g); ctx.lineTo(L + cs * (d + l), sn * (d + l)); ctx.lineTo(L + cs * d + sn * g, sn * d - cs * g); ctx.lineTo(L + cs * (d - l * .3), sn * (d - l * .3)); ctx.closePath(); pon(col, o); }
      else if (tipo === 'gota') { const r = h * (.3 * (1 - f) + .05); disco(L + cs * d, sn * d, r * 1.5, col, o, r, q); }
      else if (tipo === 'brasa') { const r = h * .11 * (1 - f) + .8; disco(L + cs * d + sin(t * 9 + i) * h * .2, sn * d, r * 1.8, col, o, r, q); }
      else if (tipo === 'cuadro') { const r = h * .4 * (1 - f) + 1; ctx.fillStyle = col; ctx.globalAlpha = A * o; ctx.fillRect(L + cs * d - r / 2, sn * d - r / 2, r, r); }
      else if (tipo === 'rayo') { ctx.save(); ctx.translate(L, 0); ctx.rotate(q); zigzag(h * (1 + 1.9 * sd(i + floor(t * 20))) * fuerza, h * .5, col, 2.2, .95, t, i, h * .5, 20); ctx.restore(); }
      else if (i < 4) aro(L, 0, min(60, h) * .7 * (.4 + f * 1.6) * fuerza, h * (h > 60 ? 1.1 : 1.5) * (.4 + f * 1.6) * fuerza, col, 3 * (1 - f) + .6, o);
    }
  }
  // lenguas de fuego: cuerpo de llama que se abre y se deshilacha, bocanadas encima y humo al enfriarse
  function fuego(L, h0, h1, t, o) {
    o = o || {}; const n = few() ? 12 : o.n || 26, C = o.c || ['#fff6c4', '#ffd23e', '#ff8a1c', '#e23b12', '#7a1b10'], v = o.v || 1.5, e = u => h0 + (h1 - h0) * u;
    if (o.humo) { tinta(); for (let i = 0; i < (few() ? 4 : 9); i++) { const u = frac(i / 9 + t * v * .7), x = L * (.5 + .58 * u), y = (sd(i * 3) - .5) * 2 * h1 * (.5 + u * .5); disco(x, y, h1 * (.24 + .4 * u), '#1d1512', .38 * sin(u * PI)); } }
    luz(); brillo(L * .55, 0, L * .62, C[3], .7 * A, h1 * 2);
    tinta(); const lengua = (k, fin, s0) => (u, x, s) => { const q = u / fin; if (q >= 1) return 0; const w = L * .19, a = sierra(x / w - t * v * 5 + s * .4 + s0); return e(u) * k * sqrt(1 - q * q) * (.62 + .62 * a * min(1, u * 3) + .14 * sin(x * .12 - t * 31 + s * 2 + s0)); };
    masa(L, lengua(1.15, 1, 0), C[3], .82, 6); masa(L, lengua(.95, .9, .3), C[2], .95, 6); masa(L, lengua(.7, .72, .6), C[1], 1, 6); masa(L, lengua(.42, .5, .1), C[0], 1, 6);
    luz(); for (let i = 0; i < n; i++) { const w = sd(i * 1.9) + t * v * (.75 + .5 * sd(i + 40)), u = frac(w), y = (sd(i * 7.1 + floor(w)) - .5) * 1.9 * e(u) * (.3 + .8 * u), r = e(u) * (.3 + .35 * sin(u * PI)); brillo(L * (u * 1.06), y, r * 1.3, C[min(3, 1 + floor(u * 3))], .75 * (1 - u * u) * A); }
    if (!few()) for (let i = 0; i < 14; i++) { const u = frac(sd(i * 2.7) + t * v * 1.5), y = (sd(i * 4.4) - .5) * 2.5 * e(u), x = L * u * 1.12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8, y * 1.05); traza(C[1], 2.2 * (1 - u) + .5, 1 - u); }
  }

  // ------------------------------------------------------------------ recetas
  const R = {
    // Goku: Kamehameha. Bola en las manos, cuerpo azul de bordes que llamean hacia atrás y cabeza redonda
    kame(L, h, t, o, q) {
      const C = q.c || ['#0b46ff', '#2f9bff', '#8fe3ff'];
      luz(); brillo(L * .5, 0, L * .6, C[0], .6 * A, h * 4);
      const llama = (k, amp) => (u, x, s) => h * k * cupula(u, L, h * k * 1.2) * (1 + amp * sierra(x / 74 + t * 9 + s * .31 + sd(floor(x / 74 + t * 9 + s * .31)) * .2) + .06 * sin(x * .09 - t * 38 + s));
      tinta(); masa(L, llama(1.22, .3), C[0], .72, 8); masa(L, llama(1.0, .15), C[1], .95, 8);
      luz(); masa(L, (u, x, s) => h * .78 * cupula(u, L, h) * (1 + .07 * onda(x, t, .05, 34, s)), C[2], .95); tinta(); masa(L, (u, x, s) => h * .52 * cupula(u, L, h * .7) * (1 + .1 * onda(x, t, .06, 40, s)), W, 1);
      luz(); motas(L, h * .74, 12, t, 2.2, (x, y, u, i) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(min(L, x + 40 + 50 * sd(i)), y * .96); traza(i % 2 ? C[1] : W, 2.2, .7 * sin(u * PI)); });
      const r = min(h * 1.62, 22 + h * .7) * (1 + .06 * sin(t * 46)); tinta(); disco(0, 0, r, C[1], .9); disco(0, 0, r * .8, C[2], 1); disco(0, 0, r * .6, W, 1); luz(); brillo(0, 0, r * 2.3, C[1], .8 * A);
      for (let i = 0; i < 5; i++) { const g = t * 7 + i * T / 5; aro(0, 0, r * 1.12, r * 1.12, C[2], 2.4, .7, g, g + .62); }
      choque(L, h * 1.05, C[1], C[2], t, 12);
    },
    // Vegeta: Final Flash. Sale en abanico de las dos manos, amarillo, y revienta en electricidad por los bordes
    final(L, h, t, o, q) {
      const C = q.c || ['#ff9d00', '#ffd21c', '#fff3a0'], ab = x => .7 + .3 * min(1, x / (h * 2.6)), nervio = (k, a) => (u, x, s) => h * k * ab(x) * (1 + a * (sd(floor(x / 17) + s * 31 + floor(t * 26) * 7) - .5));
      luz(); brillo(L * .5, 0, L * .62, C[0], .7 * A, h * 4.6);
      tinta(); masa(L, nervio(1.3, .42), C[0], .55, 17); masa(L, nervio(1.08, .24), C[1], .96, 17); masa(L, (u, x, s) => h * .66 * ab(x) * (1 + .08 * onda(x, t, .04, 44, s)), C[2], 1); masa(L, (u, x, s) => h * .42 * ab(x) * (1 + .1 * onda(x, t, .05, 50, s)), W, 1);
      luz(); for (const s of [-1, 1]) borde(L, s * h * 1.02, l => { zigzag(l, h * .42, C[1], 6, .55, t, s + 3, 26, 26); zigzag(l, h * .42, W, 2, 1, t, s + 3, 26, 26); });
      if (!few()) for (let i = 0; i < 7; i++) { const x = L * frac(sd(i + floor(t * 9)) + i * .15), s = i % 2 ? 1 : -1; ctx.save(); ctx.translate(x, s * h * boca(x)); ctx.rotate(s * (.5 + sd(i + floor(t * 9)) * .9)); zigzag(h * (1.2 + 1.2 * sd(i * 3)), h * .3, C[2], 2.4, .95, t, i, 12); ctx.restore(); }
      for (const s of [-1, 1]) brillo(2, s * 7, 26, C[2], .9 * A); { const r = min(h, 26); estrella(4, 0, r * 2.6, C[2], .5, 7, t * 2.2, .1); estrella(4, 0, r * 1.6, W, .85, 6, -t * 3, .14); }
      choque(L, h * 1.35, C[1], C[2], t, 16, 1.25, 'ki');
    },
    // Vegeta: Galick Ho. Morado turbio, con el borde oscuro y bandas que lo aprietan
    galick(L, h, t) {
      luz(); brillo(L * .5, 0, L * .6, '#8a1cff', .6 * A, h * 4);
      const turbio = (k, a) => (u, x, s) => h * k * min(1, .5 + x / (h * 3)) * cupula(u, L, h) * (1 + a * onda(x, t, .075, 46, s) + a * .5 * sin(x * .31 - t * 70 + s * 3));
      tinta(); masa(L, turbio(1.32, .17), '#2b0648', .85, 8); masa(L, turbio(1.1, .15), '#8f1fff', .95, 8); masa(L, turbio(.84, .13), '#ff4df3', .95, 8);
      ctx.save(); for (let i = 0; i < (few() ? 5 : 12); i++) { const x = L * frac(i / 12 + t * 1.25); if (x < h) continue; ctx.beginPath(); ctx.moveTo(x, -h * .82); ctx.quadraticCurveTo(x + h * 1.5, 0, x, h * .82); traza('#5a0b9c', h * .2, .75); } ctx.restore();
      masa(L, turbio(.44, .16), '#ffe3ff', 1, 9); luz(); const r = min(h * 1.45, 24); brillo(0, 0, r * 2, '#c23bff', .95 * A); disco(0, 0, r * .72, '#ff9dfb', .9); disco(0, 0, r * .46, W, 1);
      for (let i = 0; i < 4; i++) { const g = -t * 9 + i * PI / 2; aro(0, 0, r, r * .9, '#ff63f5', 3, .85, g, g + .8); } choque(L, h * 1.1, '#b22dff', '#ff8df7', t, 12);
    },
    // Gohan: Masenko. Destello en la frente y un haz recto y dorado hecho de líneas
    masenko(L, h, t, o, q) {
      const [c0, c1, c2, c3] = q.c || ['#ff9c1a', '#ffb11f', '#ffe04a', '#fffbd2'];
      luz(); brillo(L * .5, 0, L * .6, c0, .6 * A, h * 4);
      const f = k => (u, x) => h * k * (.4 + .75 * min(1, x / (h * 7))) * cupula(u, L, h * 1.4);
      tinta(); masa(L, f(1.35), c1, .75); masa(L, f(1.05), c2, 1); masa(L, f(.62), c3, 1);
      luz(); for (let i = -3; i <= 3; i++) { const y = i * h * .3, v = frac(t * 5 + i * .37) * 60; ctx.setLineDash([46, 16]); ctx.lineDashOffset = -v - t * 900; ctx.beginPath(); ctx.moveTo(8, y * .5); ctx.lineTo(L, y * 1.15); traza(i % 2 ? c0 : W, 1.8, .85); } ctx.setLineDash([]);
      { const r = min(h, 13); estrella(0, 0, r * 3, c2, .9, 8, t * 1.5, .1); estrella(0, 0, r * 1.8, W, 1, 8, t * 1.5, .16); } brillo(0, 0, h * 2.6, c2, .9 * A); choque(L, h * 1.2, c1, c3, t, 12);
    },
    // Cell / familia Son: Kamehameha con chispas del poder perfecto
    kamecell(L, h, t, o) { R.kame(L, h, t, o, {}); luz(); for (const s of [-1, 1]) borde(L, s * h * 1.15, l => zigzag(l, h * .5, '#fff27a', 2.4, .9, t, s + 5, 30, 18)); },
    // Vegito: Final Kamehameha. El cuerpo del Kamehameha con la electricidad del Final Flash y dos hebras de oro que lo trenzan
    finalkame(L, h, t, o, q) {
      const C = ['#0b2f9e', '#1f7dff', '#8fdcff', '#ffd23c'], v = u => cupula(u, L, h * 1.1), liso = (k, a, f) => (u, x, s) => h * k * v(u) * (1 + a * onda(x, t, f, 30, s) + a * .6 * sin(x * .13 - t * 52 + s * 2));
      luz(); brillo(L * .5, 0, L * .6, C[1], .5 * A, h * 3.2);
      tinta(); masa(L, liso(1.12, .07, .021), C[0], .82, 9); helice(L, h * 1.06, .021, 17, t, '#d98a12', h * .1, .8, -1); helice(L, h * 1.06, .021, 17, t, '#d98a12', h * .1, .8, -1, PI); masa(L, liso(.98, .06, .027), C[1], 1, 9); masa(L, liso(.76, .07, .035), C[2], .95, 9); masa(L, liso(.46, .1, .045), W, 1, 9);
      for (const f of [0, PI]) { helice(L, h * 1.02, .021, 17, t, '#d98a12', h * .12, .8, 1, f); helice(L, h * 1.02, .021, 17, t, C[3], h * .075, 1, 1, f); helice(L, h * .99, .021, 17, t, '#fffbe0', h * .03, 1, 1, f); }
      luz(); motas(L, h * .8, 16, t, 2.4, (x, y, u, i) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(min(L, x + 60 + 70 * sd(i)), y * .97); traza(i % 3 ? W : C[3], 3, .7 * sin(u * PI)); });
      for (const s of [-1, 1]) borde(L, s * h * 1.06, l => { zigzag(l, h * .22, C[3], 5, .5, t, s + 3, 40, 22); zigzag(l, h * .22, W, 1.8, 1, t, s + 3, 40, 22); });
      const r = 25 * (1 + .06 * sin(t * 46)); brillo(0, 0, r * 2.6, C[1], .9 * A); tinta(); disco(0, 0, r, C[1], .95); disco(0, 0, r * .74, C[2], 1); disco(0, 0, r * .5, W, 1); luz(); for (let i = 0; i < 4; i++) { const g = t * 8 + i * T / 4; aro(0, 0, r * 1.25, r * 1.1, i % 2 ? C[3] : C[2], 3, .85, g, g + .8); }
      choque(L, h * 1.05, C[1], C[3], t, 14, 1.15);
    },
    // Kid Buu: energía rosa de goma, con bultos que corren por el borde
    buu(L, h, t) {
      luz(); brillo(L * .5, 0, L * .6, '#ff3fa0', .55 * A, h * 4); const g = (k, a) => (u, x, s) => h * k * cupula(u, L, h) * (1 + a * abs(sin(x * .034 - t * 17 + s * .9)));
      tinta(); masa(L, g(1, .42), '#7c1652', .9, 7); masa(L, g(.86, .42), '#ff5fb4', 1, 7); masa(L, g(.5, .3), '#ffc4e6', 1, 7); masa(L, g(.24, .3), W, 1, 7);
      motas(L, h * .8, 10, t, 1.6, (x, y, u, i) => { disco(x, y, 3 + 3 * sd(i), '#ffd7ee', .9); disco(x - 1, y - 1, 1.2, W, 1); });
      tinta(); { const r = min(h, 20); disco(0, 0, r * 1.35, '#ff5fb4', 1); disco(0, 0, r * .86, '#ffe3f2', 1); } luz(); brillo(0, 0, h * 2.6, '#ff5fb4', .7 * A); choque(L, h * 1.15, '#ff4aa8', '#ffc4e6', t, 10, 1, 'gota');
    },
    // Broly: borbotones verdes que revientan sin control
    broly(L, h, t) {
      luz(); brillo(L * .5, 0, L * .62, '#17d43a', .7 * A, h * 4.6); const f = (k, a) => (u, x, s) => h * k * min(1, .45 + x / (h * 3)) * (1 + a * onda(x, t, .03, 26, s) + a * .6 * sd(floor(x / 26) + floor(t * 20) * 3 + s));
      tinta(); masa(L, f(1.2, .26), '#06400f', .8, 13); masa(L, f(1.02, .22), '#24e23f', 1, 13);
      for (let i = 0; i < (few() ? 5 : 13); i++) { const u = frac(sd(i * 2.1) + t * (1 + sd(i))), s = i % 2 ? 1 : -1, r = h * (.35 + .5 * sin(u * PI)) * (.6 + .6 * sd(i + 3)); const x = L * u, y = s * h * (.82 + .25 * sd(i)), a = s * (.5 + .3 * sin(t * 9 + i)); Remates.llama(['#06400f', '#17a82c', '#24e23f', '#c9ff6b'], i, .1 + .8 * u, x, y, r * 1.5, a, sin(PI * u) ** .5, 2.1); }
      masa(L, f(.72, .16), '#c9ff6b', 1, 13); masa(L, f(.42, .16), '#fcffe9', 1, 13); luz(); for (let i = 0; i < 3; i++) zigzag(L, h * 1.7, i ? '#7dff5c' : '#eaffb0', 2.6 - i * .6, .8, t, i + 2, 34, 16);
      brillo(0, 0, 60, '#3dff4a', .9 * A); disco(2, 0, BM * 1.1, '#fcffe9', 1); choque(L, h * 1.4, '#2bff45', '#d6ff7a', t, 15, 1.3, 'rayo');
    },
    // Cíclope: fuerza pura de rubí. Bordes rectos, opaco, sin ondas; puntos negros de Kirby que corren por dentro
    optico(L, h, t) {
      if (h > 26) { R.opticoTotal(L, h, t); return; }
      const k = 1 + .025 * sin(t * 90), v = min(h, 30); luz(); brillo(L * .5, 0, L * .55, '#ff0a1e', .5 * A, h * 2.6); tinta();
      masa(L, () => h * k, '#5c0010', 1, 10); masa(L, () => h * .88 * k, '#f0112a', 1, 10); masa(L, () => h * .46, '#ff5a5a', 1, 10); masa(L, () => h * .2, '#ffe2da', 1, 10);
      motas(L, h * .74, 24 + min(40, h * .3), t, 2.6, (x, y, u, i) => { const r = min(h, 34) * (.07 + .13 * sd(i * 3)) * min(1, x / BD + .2); if (x > 30) { disco(x, y, r * 1.5, '#3a0009', .85, r); if (sd(i) > .5) disco(x - r * 2.4, y + r, r * .6, '#3a0009', .85); } });
      for (let i = 0; i < (few() ? 2 : 5); i++) { const x = L * frac(i / 5 + t * 1.9); if (x < BD) continue; ctx.beginPath(); ctx.moveTo(x - v * .8, -h - v * .5); ctx.lineTo(x, -h * .92); ctx.moveTo(x - v * .8, h + v * .5); ctx.lineTo(x, h * .92); traza('#ff8f7a', 2.6, .8); }
      // la rendija: una línea de rubí al blanco, curvada como el visor, y su reflejo en la cara
      ctx.beginPath(); ctx.moveTo(-3, -BM * 1.08); ctx.quadraticCurveTo(4, 0, -3, BM * 1.08); traza('#ff2038', 6, 1); traza('#ffe9e0', 2.6, 1); luz(); brillo(0, 0, 12 + v * .7, '#ff2038', .95 * A); ctx.save(); ctx.rotate(PI / 2); brillo(0, 0, BM * 3.2, '#ff6a5a', .9 * A, 6); ctx.restore();
      choque(L, h * 1.2, '#ff1f35', '#ff9b86', t, 14, 1.4, 'aro');
    },
    // Cíclope con el visor abierto del todo: un muro de fuerza que arranca el suelo. Lenguas de rubí lanzadas hacia delante, puntos negros de Kirby,
    // frentes de presión que lo recorren y losas que saltan a los lados
    opticoTotal(L, h, t) {
      const lo = few(), p = 1 + .05 * sin(t * 64) + .035 * sin(t * 97 + 1), lanza = (k, a, w, v, f) => (u, x, s) => h * k * p * (1 + a * (sierra(x / w - t * v + s * .31 + f) - .4) + a * .35 * (sd(floor(x / w - t * v + s * .31 + f)) - .5));
      tinta(); masa(L, (u, x, s) => h * (1.36 + .3 * sd(floor(x / 19) + s * 13)), '#12050a', .5, 19); masa(L, (u, x, s) => h * (1.22 + .2 * sd(floor(x / 14) + s * 7)), '#5a0a08', .55, 14);
      for (let i = 0; i < (lo ? 6 : 20); i++) { const v = sd(i * 3.1) + t * 1.7, u = frac(v), k = floor(v), s = i % 2 ? 1 : -1, x = BD * .6 + (L - BD * .6) * sd(i * 7.7 + k), sal = sin(u * PI), y = s * h * (1.15 + u * .95), g = h * (.1 + .13 * sd(i + k)) * (1 + sal * .7), q = t * (3 + 5 * sd(i)) * s;   // losas arrancadas
        ctx.save(); ctx.translate(x + u * 40, y); disco(4 + sal * 9, 7 + sal * 13, g * 1.1, '#000000', .3 * (1 - u), g * .6); ctx.rotate(q); poli('#2b2320', 1 - u * u, -g * 1.1, -g * .5, -g * .2, -g, g, -g * .5, g * .8, g * .7, -g * .5, g * .9); poli('#8a7264', 1 - u * u, -g * .8, -g * .4, -g * .15, -g * .75, g * .6, -g * .4, g * .1, g * .15); ctx.restore(); }
      luz(); brillo(L * .5, 0, L * .62, '#ff0018', .8 * A, h * 4.4);
      tinta(); masa(L, lanza(1.3, .62, 96, 9, 0), '#3d0009', .96, 8); masa(L, lanza(1.12, .5, 78, 11, .4), '#c4001a', 1, 8); masa(L, lanza(.92, .36, 66, 13, .2), '#ff1c30', 1, 8);
      motas(L, h * .98, lo ? 18 : 58, t, 2.9, (x, y, u, i) => { if (x < BD * .55 || abs(y) < h * .42) return; const g = h * (.05 + .12 * sd(i * 3)); disco(x, y, g * 1.6, '#1c0004', .95, g); if (sd(i) > .4) { disco(x - g * 2.7, y + g * .7, g * .8, '#1c0004', .95); disco(x + g * 2.2, y - g * .6, g * .5, '#1c0004', .95); } });
      masa(L, lanza(.6, .34, 58, 15, .7), '#ff7468', 1, 8); masa(L, lanza(.42, .26, 46, 17, .1), '#ffd2c4', 1, 8); masa(L, (u, x, s) => h * .27 * p * (1 + .12 * onda(x, t, .05, 60, s)), W, 1, 10);
      luz(); for (let i = 0; i < (lo ? 3 : 7); i++) { const x = L * frac(i / 7 + t * 2.3), k = boca(x) * h * 1.18; if (x < 14) continue; ctx.beginPath(); ctx.moveTo(x - k * .95, -k); ctx.quadraticCurveTo(x + k * .75, 0, x - k * .95, k); traza('#ff9a8c', h * .13, .34); ctx.beginPath(); ctx.moveTo(x - k * .8, -k * .94); ctx.quadraticCurveTo(x + k * .75, 0, x - k * .8, k * .94); traza(W, h * .035, .75); }
      for (const s of [-1, 1]) borde(L, s * h * 1.16, l => { zigzag(l, h * .42, '#ff0f2a', 7, .6, t, s + 3, 30, 24); zigzag(l, h * .42, '#ffd9cf', 2.2, .95, t, s + 3, 30, 24); });
      // el visor abierto: rendija al blanco, destello que cruza la pantalla y abanico de luz
      tinta(); ctx.beginPath(); ctx.moveTo(-3, -BM * 1.1); ctx.quadraticCurveTo(4.5, 0, -3, BM * 1.1); traza('#ff0f2a', 9, 1); traza('#fff4ee', 4.4, 1); luz(); estrella(3, 0, h * 1.5, '#ff2a3c', .55, 9, t * 5, .12); brillo(2, 0, 34 + h * .5, '#ff1c30', A);
      ctx.save(); ctx.rotate(PI / 2); brillo(0, 0, 120 + 14 * sin(t * 51), '#ff3a4a', .95 * A, 9); brillo(0, 0, 66, '#ffffff', .9 * A, 4); ctx.restore();
      choque(L, h * 1.5, '#ff1430', '#ff9b86', t, 14, 1.3, 'rayo'); choque(L, h * 1.2, '#ff1430', '#ffc9bb', t + .31, 14, 1.5, 'ki');
    },
    // Superman: visión térmica. Hilo al rojo blanco, aire que tiembla y suelo fundido
    termica(L, h, t) {
      luz(); brillo(L * .5, 0, L * .55, '#ff2a00', .6 * A, h * 3.4); tinta(); masa(L, () => h * .8, '#ff2b0a', .9, 60); masa(L, () => h * .5, '#ff9a2e', 1, 60); masa(L, () => h * .22, '#fffbe6', 1, 60);
      luz(); if (!few()) for (const s of [-1, 1]) for (let j = 1; j < 3; j++) hilo(L, (u, x) => s * h * (1.2 + j * .8) + sin(x * .06 - t * 16 + j * 2) * h * .5, '#ff7a3c', 1, .3); brillo(L, 0, h * 4.4, '#ff8a2a', .95 * A); disco(L, 0, h * 1.1, '#fff2c8', 1);
    },
    // Iron Man: Unirrayo. Limpio, de bordes paralelos, con el reactor abierto y destello de lente
    unirrayo(L, h, t) {
      luz(); brillo(L * .5, 0, L * .6, '#38a8ff', .6 * A, h * 3.6); tinta(); masa(L, () => h * 1.02, '#5cc6ff', .75, 80); masa(L, () => h * .74, '#c9efff', 1, 80); masa(L, () => h * .5, W, 1, 80);
      for (const s of [-1, 1]) hilo(L, () => s * h * 1.18, '#e6f8ff', 1.6, .95);
      luz(); for (let i = 0; i < (few() ? 3 : 7); i++) { const u = frac(i / 7 + t * 1.5); aro(L * u, 0, h * .34, h * 1.36, '#aee4ff', 2.4, 1 - u); }
      { const r = BM * 1.05; tinta(); disco(0, 0, r * 1.25, '#0f3a5c', 1); luz(); for (let i = 0; i < 9; i++) { const g = i * T / 9; ctx.beginPath(); ctx.moveTo(cos(g) * r * .8, sin(g) * r * .8); ctx.lineTo(cos(g + .22) * r * 1.16, sin(g + .22) * r * 1.16); traza('#9fe6ff', 2, 1); } aro(0, 0, r * 1.25, r * 1.25, '#d9f5ff', 1.8, 1); disco(0, 0, r * .72, W, 1); }
      brillo(0, 0, h * 5.4, '#7fd4ff', .85 * A, h * .5); ctx.save(); ctx.rotate(PI / 2); brillo(0, 0, h * 6, '#bfeaff', .95 * A, h * .42); ctx.restore(); choque(L, h * 1.15, '#4fb9ff', '#d9f5ff', t, 11, 1, 'aro');
    },
    // Gigante de Hierro: arma espacial de los 50. El haz late en cuentas y suelta aros
    retro(L, h, t) {
      luz(); brillo(L * .5, 0, L * .58, '#14e06a', .5 * A, h * 4); tinta(); masa(L, (u, x) => h * (.55 + .55 * sin(x * .085 - t * 30) ** 2), '#0c8f47', .9, 6); masa(L, (u, x) => h * (.32 + .46 * sin(x * .085 - t * 30) ** 2), '#4dff96', 1, 6); masa(L, (u, x) => h * (.1 + .3 * sin(x * .085 - t * 30) ** 2), '#f2ffe8', 1, 6);
      luz(); for (let i = 0; i < (few() ? 3 : 8); i++) { const u = frac(i / 8 + t * 1.2); aro(L * u, 0, h * .55, h * (1.2 + 2 * u), '#7dffb0', 2, .9 * (1 - u)); } brillo(0, 0, h * 3, '#4dff96', .9 * A); disco(0, 0, h * .8, W, 1); choque(L, h * 1.4, '#2dff86', '#d4ffe2', t, 9, 1, 'aro');
    },
    // El Lich: fuego de muerte. Llamas verdes con el centro negro
    almas(L, h, t) {
      luz(); brillo(L * .5, 0, L * .58, '#2bd400', .55 * A, h * 4.6); const ll = (k, a) => (u, x, s) => h * k * (1 + a * sierra(x / 40 + t * 7 + s * .37)) * (.7 + .3 * sin(x * .05 - t * 20 + s));
      tinta(); masa(L, ll(1.15, 1.1), '#1c7d06', .8, 6); masa(L, ll(.9, .8), '#6bff2b', 1, 6); masa(L, ll(.55, .5), '#eaffb8', 1, 6); masa(L, (u, x) => h * .3 * (.5 + .5 * sin(x * .06 - t * 24)), '#081a04', .95, 7); luz(); brillo(0, 0, h * 3.2, '#6bff2b', .9 * A); choque(L, h * 1.5, '#5cff1f', '#dcff9e', t, 9, 1, 'brasa');
    },
    // Mechamaru: Cañón ultra. Naranja y rojo, con pantallas hexagonales que lo enfocan
    ultracanon(L, h, t) {
      luz(); brillo(L * .5, 0, L * .6, '#ff3d00', .6 * A, h * 4); tinta(); masa(L, () => h, '#ff4a14', .9, 60); masa(L, () => h * .66, '#ffb347', 1, 60); masa(L, () => h * .34, '#fff8e0', 1, 60);
      luz(); for (let i = 1; i <= 3; i++) { ctx.beginPath(); for (let k = 0; k <= 6; k++) { const g = k * PI / 3 + t * (i % 2 ? 3 : -3); ctx.lineTo(i * 15 + cos(g) * 5, sin(g) * (12 + i * 7)); } traza('#ffc27a', 2.4, .9); } choque(L, h * 1.2, '#ff5a1f', '#ffd08a', t, 12, 1, 'brasa');
    },
    // Trunks: Espada de la esperanza. Una hoja de energía enorme, con filo y punta
    espada(L, h, t) {
      const f = k => (u, x) => h * k * min(1, x / 60 + .35) * (u > .86 ? (1 - u) / .14 : 1); luz(); brillo(L * .5, 0, L * .62, '#2f7dff', .75 * A, h * 3.4);
      tinta(); masa(L, f(1), '#1f5fff', .8, 10); masa(L, f(.8), '#7cc4ff', 1, 10); masa(L, f(.52), '#e8f7ff', 1, 10); luz(); ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(L * .97, 0); traza(W, 4, 1);
      for (const s of [-1, 1]) hilo(L * .86, (u, x) => s * h * (.98 + .12 * sin(x * .07 - t * 30)), '#bfe4ff', 2, .95); motas(L, h * 1.5, 18, t, 1, (x, y, u, i) => estrella(x, y, 6 + 6 * sd(i), W, sin(u * PI), 4, 0, .16));
      tinta(); ctx.beginPath(); ctx.roundRect(4, -15, 7, 30, 3); pon('#ffd86b', 1); luz(); brillo(L, 0, h * 1.4, W, .9 * A);
    },
    // Sasuke: Flecha de Indra. Punta de flecha negra y morada envuelta en rayos
    indra(L, h, t, o, q) {
      const x = L * sat(q.f * 5); luz(); brillo(x * .5, 0, x * .6, '#7b2bff', .7 * A, h * 4); tinta(); masa(x, u => h * (.12 + .5 * u), '#160a2e', .9, 20); luz(); for (let i = 0; i < 4; i++) zigzag(x, h * (1.1 - i * .15), i % 2 ? '#e7d4ff' : '#9b5cff', 4 - i * .7, .95, t, i, 26, 24);
      tinta(); poli('#1b0c3a', 1, x + 70, 0, x - 24, -h * 1.7, x - 2, 0, x - 24, h * 1.7); poli('#a06bff', 1, x + 60, 0, x - 10, -h * 1.05, x + 6, 0, x - 10, h * 1.05); poli(W, 1, x + 52, 0, x + 4, -h * .4, x + 14, 0, x + 4, h * .4); luz(); brillo(x + 20, 0, h * 3.4, '#8b3dff', .9 * A);
    },
    // Zoro: onda negra con canto verde
    enma(L, h, t, o, q) {
      const x = L * sat(q.f * 2.6 + .08), r = h * 1.9; tinta(); for (let i = 4; i >= 1; i--) if (x - i * r * .34 > 0) creciente(x - i * r * .34, r * (1 - i * .09), r * .1, 1.15, i % 2 ? '#0b130f' : '#123a26', .75 - i * .15);
      luz(); brillo(x - r * .2, 0, r * 1.5, '#0fae5e', .5 * A); tinta(); creciente(x + 5, r * 1.05, r * .5, 1.3, '#2dff8a', 1); creciente(x, r, r * .42, 1.26, '#050807', 1); creciente(x + 2, r * .97, r * .05, 1.05, '#e4fff0', 1);
      luz(); for (let i = 0; i < (few() ? 4 : 11); i++) { const g = (sd(i) - .5) * 2.3, l = r * (.4 + .9 * sd(i + 3)), X = x - r * .72 + cos(g) * r * .6, Y = sin(g) * r * 1.05; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - l, Y * .96); traza(i % 2 ? '#2dff8a' : '#0a0f0c', 2, .7); }
    },
    // Ace: Hiken. Una columna de fuego que acaba en un puño
    hiken(L, h, t, o, q) {   // Ace: el brazo se deshace en fuego y la llamarada avanza con forma de puño (Hiken). Nada de guantes: todo son llamas
      const x = L * sat(q.f * 3.4 + .12), lo = few(), r = h * 1.12; fuego(x + h * .25, h * .3, h * 1.12, t, { humo: 1, n: 30, v: 2.6 });
      const puno = (k, c, a, d) => { ctx.beginPath(); const n = lo ? 26 : 52; for (let i = 0; i <= n; i++) { const g = -PI + T * i / n, fr = sat(1 - abs(g) / 1.15), nud = fr > 0 ? .1 * abs(sin((g / 1.15 + 1) * PI * 2)) * min(1, fr * 4) : 0, at = sat((abs(g) - 1.6) / 1.2), lengua = .07 * sin(g * 9 + t * 26 + d) + .05 * sin(g * 17 - t * 41 + d * 3) + at * (.5 + .45 * sierra(g * 2.6 - t * 7 + d)), m = r * k * (.92 + nud + lengua); ctx.lineTo(x + cos(g) * m * (1 + at * .5), sin(g) * m * .98); } ctx.closePath(); pon(c, a); };
      luz(); brillo(x, 0, h * 2.7, '#ff5a08', .95 * A); tinta(); puno(1.16, '#8f1a08', .9, 0); puno(1, '#f2510d', 1, 1); puno(.84, '#ff9a1f', 1, 2); puno(.62, '#ffd650', .95, 3); puno(.36, '#fff6cf', .95, 4);
      for (const j of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(x + r * (.95 - abs(j) * .1), j * r * .43); ctx.quadraticCurveTo(x + r * .55, j * r * .4 + 2 * sin(t * 30 + j), x + r * .24, j * r * .34); traza('#c2360a', r * .075, .85); } ctx.beginPath(); ctx.moveTo(x + r * .1, r * .3); ctx.quadraticCurveTo(x + r * .5, r * .52, x + r * .72, r * .2); traza('#c2360a', r * .07, .7);
      luz(); for (let i = 0; i < (lo ? 4 : 11); i++) { const v = sd(i * 2.9) + t * 3.2, u = frac(v), g = PI + (sd(i + floor(v)) - .5) * 2.5, d = r * (1 + u * 1.2); ctx.beginPath(); ctx.moveTo(x + cos(g) * d, sin(g) * d); ctx.lineTo(x + cos(g) * (d + r * .5 * (1 - u)), sin(g) * (d + r * .5 * (1 - u))); traza(i % 2 ? '#ffd23e' : '#ff8a1c', 3.2 * (1 - u) + .6, 1 - u); }
    },
    aliento(L, h, t) { fuego(L, h * .22, h, t, { humo: 1 }); },   // Bowser
    lanzallamas(L, h, t) { fuego(L, h * .1, h * .7, t, { n: 30, v: 2.6, humo: 1 }); luz(); masa(L * .26, u => h * .1 * (1 - u) + 1, '#6fc3ff', .95, 8); brillo(0, 0, h * .55, '#4aa8ff', .9 * A); tinta(); if (!few()) for (let i = 0; i < 7; i++) { const u = frac(i / 7 + t * 1.7); disco(L * u, sin(i * 5) * h * .6 * u, 2.6, '#ffe27a', 1 - u, 1.6); } },   // El Mandaloriano: chorro a presión con piloto azul
    dragona(L, h, t) {   // Shrek: Dragona baja en picado y echa la llamarada. Vista desde arriba: alas detrás, cuello, cabeza con cuernos y el morro abierto en el origen
      fuego(L, h * .3, h * 1.2, t, { humo: 1, n: 36, v: 2 }); luz(); for (const s of [-1, 1]) hilo(L * .8, (u, x) => s * h * (.3 + u) * (1 + .1 * sin(x * .08 - t * 26)), '#ffb12e', 2.2, .6);
      tinta(); const al = 1 + .1 * sin(t * 9), g = ctx, K = '#3b0d24', o = (c, w) => { g.globalAlpha = A; g.fillStyle = c; g.fill(); g.strokeStyle = K; g.lineWidth = w || 3; g.stroke(); };
      for (const s of [-1, 1]) { g.save(); g.scale(1, s); g.beginPath(); g.moveTo(-78, 10); g.quadraticCurveTo(-66, 60 * al, -92, 118 * al); g.lineTo(-104, 88 * al); g.quadraticCurveTo(-118, 92 * al, -124, 78 * al); g.quadraticCurveTo(-126, 60 * al, -146, 52 * al); g.quadraticCurveTo(-138, 28, -128, 12); g.closePath(); o('#a3174f'); g.beginPath(); g.moveTo(-84, 14); g.lineTo(-104, 88 * al); g.moveTo(-90, 14); g.lineTo(-124, 78 * al); g.moveTo(-98, 14); g.lineTo(-146, 52 * al); g.strokeStyle = '#e0508a'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(-76, 9); g.quadraticCurveTo(-62, 60 * al, -92, 118 * al); g.strokeStyle = K; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#d2326e'; g.lineWidth = 4; g.stroke(); g.restore(); }
      g.beginPath(); g.ellipse(-106, 0, 34, 19, 0, 0, T); o('#d2326e'); g.beginPath(); g.moveTo(-84, -12); g.quadraticCurveTo(-60, -9, -44, -10); g.lineTo(-44, 10); g.quadraticCurveTo(-60, 9, -84, 12); g.closePath(); o('#d2326e'); for (let i = 0; i < 6; i++) { const x = -124 + i * 14; g.beginPath(); g.moveTo(x - 5, -4); g.lineTo(x + 6, 0); g.lineTo(x - 5, 4); g.closePath(); o('#ff9a3d', 1.6); }
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-42, s * 11); g.quadraticCurveTo(-62, s * 19, -68, s * 30); g.quadraticCurveTo(-52, s * 27, -33, s * 15); g.closePath(); o('#ffd9a0', 2.4); }
      g.beginPath(); g.moveTo(-50, -13); g.quadraticCurveTo(-36, -20, -24, -13); g.quadraticCurveTo(-8, -13, 2, -9); g.lineTo(-7, 0); g.lineTo(2, 9); g.quadraticCurveTo(-8, 13, -24, 13); g.quadraticCurveTo(-36, 20, -50, 13); g.closePath(); o('#e83e7c'); g.beginPath(); g.ellipse(-34, -4, 12, 6, 0, 0, T); g.fillStyle = '#ff7fae'; g.globalAlpha = A * .6; g.fill();
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(-29, s * 10, 6, 3.6, s * .35, 0, T); o('#ffe36b', 1.8); g.beginPath(); g.ellipse(-27, s * 10, 1.4, 3, 0, 0, T); g.fillStyle = K; g.globalAlpha = A; g.fill(); g.beginPath(); g.moveTo(-36, s * 16); g.lineTo(-24, s * 14.5); g.strokeStyle = K; g.lineWidth = 2.6; g.stroke(); disco(-6, s * 6, 1.7, K, 1); }
      luz(); brillo(-1, 0, 26, '#ffb12e', A);
    },
    katon(L, h, t, o, q) {
      const x = L * sat(q.f * 1.6 + .2), r = h * (1 + q.f * .7), b = (k, n, v, c, a) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const g = i * T / n, m = (i + .5) * T / n - .16 * v, d = r * k, l = d * (1.12 + .1 * sin(t * 13 * v + i * 2.1)); if (!i) ctx.moveTo(x + cos(g) * d * .9, sin(g) * d * .9); else ctx.quadraticCurveTo(x + cos(m - T / n) * l * 1.12, sin(m - T / n) * l * 1.12, x + cos(g) * d * .9, sin(g) * d * .9); } pon(c, a); };
      fuego(x, h * .12, h * .42, t, { n: 12 }); luz(); brillo(x, 0, r * 2.4, '#ff5a10', A); tinta(); b(1.06, 11, 1, '#b3230a', 1); b(.9, 9, -1, '#f2600f', 1); b(.7, 8, 1, '#ff9a1f', 1); b(.48, 7, -1, '#ffd23e', 1); b(.27, 6, 1, '#fff6c4', 1);
      for (let i = 0; i < 3; i++) { const g = t * 5 + i * T / 3; ctx.beginPath(); ctx.arc(x, 0, r * .62, g, g + 1.2); traza('#ffe27a', r * .09, .9); } luz(); for (let i = 0; i < 9; i++) { const f = frac(sd(i) + t * 1.8), g = PI + (sd(i * 4) - .5) * 3; disco(x + cos(g) * r * (1 + f), sin(g) * r * (1 + f * .8), 3.4 * (1 - f), '#ffb12e', 1 - f); }
    },
    // Genos: cañón incendiario. Fuego en espiral, a presión, con casquillo azul en la boca
    incinera(L, h, t) {
      luz(); brillo(L * .5, 0, L * .6, '#ff5a00', .75 * A, h * 3); tinta(); masa(L, (u, x, s) => h * (.5 + .55 * min(1, x / 160)) * (1 + .13 * onda(x, t, .05, 40, s)), '#c92a05', .9, 9); masa(L, (u, x, s) => h * (.4 + .42 * min(1, x / 160)) * (1 + .12 * onda(x, t, .06, 44, s)), '#ff8a14', 1, 9);
      helice(L, h * .86, .034, 30, t, '#ffd23e', h * .26, .95, 1); helice(L, h * .86, .034, 30, t, '#ffd23e', h * .26, .95, 1, PI); masa(L, (u, x, s) => h * .36 * (1 + .1 * onda(x, t, .07, 50, s)), '#fff8d8', 1, 10);
      luz(); masa(min(L, 70), u => h * .42 * (1 - u), '#5cc6ff', .9, 8); motas(L, h * 1.5, 18, t, 2, (x, y, u) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y * 1.05); traza('#ffd98a', 2, 1 - u); }); choque(L, h * 1.3, '#ff6a14', '#ffe08a', t, 14, 1.2, 'brasa');
    },
    // Yuta y Rika: amor puro. Rosa y blanco con el borde de energía maldita negra y corazones deshechos
    amor(L, h, t) {
      luz(); brillo(L * .5, 0, L * .62, '#ff5fb8', .75 * A, h * 4.4); const m = (k, a) => (u, x, s) => h * k * min(1, .4 + x / 120) * (1 + a * onda(x, t, .045, 34, s) + a * sierra(x / 58 + t * 8 + s * .3));
      tinta(); masa(L, m(1.35, .2), '#1a0a18', .85, 8); masa(L, m(1.12, .14), '#ff5fb8', 1, 8); masa(L, m(.86, .1), '#ffc3e4', 1, 9); masa(L, m(.56, .09), W, 1, 10);
      motas(L, h * 1.35, 14, t, 1.1, (x, y, u, i) => { const s = .5 + sd(i) * .7; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-PI / 2 + sin(t * 5 + i) * .4); ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-16, -3, -8, -15, 0, -6); ctx.bezierCurveTo(8, -15, 16, -3, 0, 8); pon(i % 2 ? '#ff2f92' : '#ffe3f1', .95 * sin(u * PI)); ctx.restore(); });
      luz(); brillo(0, 0, 40, '#ff8fcf', .9 * A); aro(0, 0, 7, 17, '#ffd6ec', 3, .9); aro(-3, 0, 10, 24, '#ff5fb8', 2, .6); choque(L, h * 1.4, '#ff6fc0', '#ffd6ec', t, 14, 1.2, 'gota');
    },
    // Rengoku: olas de llamas
    ola(L, h, t, o, q) {
      for (let i = 3; i >= 0; i--) {
        const u = sat(q.f * 1.7 - i * .17), x = L * u, r = h * (1 + u * .7), a = sat((1 - u) * 5) * (1 - i * .12); if (u <= .02 || u >= 1) continue; luz(); brillo(x - r * .3, 0, r * 1.9, '#ff5a10', .6 * a * A); tinta();
        for (const [k, c, d] of [[1.2, '#b81f08', 0], [1, '#ff6a12', .2], [.74, '#ffc02e', .5], [.45, '#fff3b8', .8]]) {   // media luna con lenguas que se curvan hacia atrás
          ctx.beginPath(); const N = 6; for (let j = 0; j <= N; j++) { const g = -1.3 + 2.6 * j / N, X = x + (cos(g) - .55) * r * k * .8, Y = sin(g) * r * k * 1.15; if (!j) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
          for (let j = N; j >= 0; j--) { const g = -1.3 + 2.6 * j / N, l = r * k * (.75 + .5 * sin(t * 17 + j * 2.3 + d * 5 + i)), X = x + (cos(g) - .55) * r * k * .8, Y = sin(g) * r * k * 1.15, y2 = sin(g + .22) * r * k * 1.1; ctx.quadraticCurveTo(X - l * .5, Y, X - l, y2 * .82); ctx.quadraticCurveTo(X - l * .4, y2 * .8, X - r * k * .28, Y - r * k * .2); } ctx.closePath(); pon(c, a);
        }
      } luz(); for (let i = 0; i < (few() ? 5 : 16); i++) { const u = sat(q.f * 1.7) * sd(i), y = (sd(i * 3) - .5) * h * 3.2; ctx.beginPath(); ctx.moveTo(L * u, y); ctx.lineTo(L * u + 9, y - 3); traza('#ffd23e', 2, .8); }
    },
    // Saitama: puñetazo serio. No es energía: es aire que se abre y tierra que se levanta
    serio(L, h, t, o, q) {
      const x = L * sat(q.f * 4), ab = 1 + q.f * .55, bo = u => h * (.3 + .5 * u) * ab; tinta(); masa(x, (u, X, s) => bo(u) * (.92 + .1 * sin(X * .06 + s)), '#241a12', .6, 14); masa(x, (u, X, s) => bo(u) * (.7 + .1 * sin(X * .09 + s * 2)), '#4a3727', .5, 14);
      for (const s of [-1, 1]) for (let i = 0; i < (few() ? 14 : 46); i++) { const u = (i + sd(i) * .8) / 46, X = L * u; if (X > x) break; const e = sat((q.f * 4 - u) * 1.2), r = (6 + 17 * sd(i * 3)) * (.5 + .7 * e), y = s * (bo(u) + (sd(i * 7) - .2) * h * .34 * e), a = (1 - q.f * .7) * (.55 + .4 * sd(i)); disco(X, y + s * 4, r, '#7d6750', a * .8, r * .8); disco(X - 3, y - s * r * .2, r * .72, i % 3 ? '#c9b495' : '#e8dabf', a, r * .56); }   // tierra que se aparta
      for (let i = 0; i < (few() ? 5 : 16); i++) { const u = sd(i * 5), X = L * u, e = sat((q.f * 4 - u) * .9); if (X > x) continue; const s = i % 2 ? 1 : -1, r = 4 + 7 * sd(i + 2), y = s * (bo(u) + e * h * .6 * sd(i + 9)); ctx.save(); ctx.translate(X, y); ctx.rotate(e * 5 + i); poli('#57422e', 1 - e * .5, r, 0, 0, r * .8, -r, r * .2, -r * .4, -r * .8); ctx.restore(); }
      luz(); for (let i = -6; i <= 6; i++) { const y = i / 6; ctx.beginPath(); ctx.moveTo(x * (.1 + .3 * sd(i + 20)), y * h * .24 * ab); ctx.lineTo(x, y * h * .62 * ab); traza(W, 2.6 - abs(i) * .25, .75 * (1 - q.f)); } for (let i = 0; i < 4; i++) { const u = sat(q.f * 3.2 - i * .16); if (u > 0 && u < 1) aro(L * u, 0, h * .24, bo(u) * 1.12, W, 6 * (1 - u) + 1, .9); } if (q.f < .5) { brillo(x, 0, h * 1.5, '#ffe9b0', .9 * (1 - q.f * 2) * A); }
    },
    // Gon: papel. Una bola de aura tranquila que tira de su estela
    nen(L, h, t, o, q) { const x = L * sat(q.f * 1.6 + .1); luz(); masa(x, u => h * .9 * u, '#ff9d1c', .45, 14); masa(x, u => h * .5 * u, '#ffe78a', .8, 14); brillo(x, 0, h * 3.4, '#ffb52e', .9 * A); tinta(); disco(x, 0, h * 1.25, '#ffc83d', 1); disco(x, 0, h * .9, '#fff3b0', 1); disco(x + 2, 0, h * .5, W, 1); luz(); for (let i = 0; i < 3; i++) aro(x, 0, h * (1.5 + i * .35) + sin(t * 20 + i) * 2, h * (1.5 + i * .35), '#ffd86b', 2, .7 - i * .2); },
    // Wonder Woman: relámpago de los dioses, dorado y con columnas rectas
    diana(L, h, t) {
      luz(); brillo(L * .5, 0, L * .6, '#ffb300', .7 * A, h * 4); tinta(); masa(L, (u, x) => h * (.72 + .08 * sin(x * .4 - t * 60)), '#e08a00', .75, 10); luz(); for (let i = 0; i < 4; i++) zigzag(L, h * (1.25 - i * .22), i % 2 ? '#fff6cf' : '#ffc72e', 7 - i * 1.6, 1, t, i, 38, 20);
      for (const s of [-1, 1]) { hilo(L, () => s * h, '#ffe08a', 3, .9); hilo(L, () => s * h * 1.3, '#ffb300', 1.4, .8); } ctx.save(); for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * .5); tinta(); ctx.beginPath(); ctx.rect(-10, -6, 20, 12); pon('#c0c7d1', 1); traza('#5b6472', 1.4, 1); ctx.restore(); } ctx.restore(); luz(); estrella(0, 0, 34, '#fff0b0', .95, 8, 0, .12); choque(L, h * 1.35, '#ffc21f', '#fff0b0', t, 14, 1.2, 'rayo');
    },
    // Flash: relámpago de la velocidad, varios hilos paralelos que se cruzan
    veloz(L, h, t, o, q) { luz(); brillo(L * .5, 0, L * .55, '#ffb300', .45 * A, h * 3); const x = L * sat(q.f * 6 + .2); for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(0, i * h * .5); zigzag(x, h * .75, i % 2 ? '#ff5a1f' : '#ffd21c', 4.4, .7, t, i + 9, 21, 30); zigzag(x, h * .75, '#fffbe0', 1.5, 1, t, i + 9, 21, 30); ctx.restore(); } brillo(x, 0, h * 3, '#ffe04a', .9 * A); },
    // Bruja Escarlata: magia del caos. Dos cintas rojas que se retuercen con motas negras
    caos(L, h, t) {
      luz(); brillo(L * .5, 0, L * .55, '#ff0f3c', .55 * A, h * 4.4); for (const s of [-1, 1]) { const y = (u, x) => s * (sin(x * .032 - t * 15) * h * 1.3 + sin(x * .083 - t * 27) * h * .5) * sin(min(1, u * 3) * PI / 2) * (1 - u * .4); tinta(); hilo(L, y, '#6d0420', h * 1.1, .75); hilo(L, y, '#ff1f4b', h * .62, 1); luz(); hilo(L, y, '#ffd0d8', h * .2, 1); }
      motas(L, h * 2, 12, t, 1.2, (x, y, u, i) => { tinta(); disco(x, y, 2 + 2 * sd(i), i % 3 ? '#ff4d6d' : '#23030b', sin(u * PI)); }); luz(); for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let k = 0; k <= 6; k++) { const g = k * PI / 3 + t * (i % 2 ? 4 : -4); ctx.lineTo(cos(g) * h * (1.6 + i), sin(g) * h * (1.6 + i)); } traza('#ff5470', 1.6, .85 - i * .2); } choque(L, h * 1.6, '#ff2048', '#ffa3b3', t, 8, 1, 'brasa');
    },
    // Jinx: ¡Zas! Descarga de feria, rosa y cian, a saltos
    zas(L, h, t) { luz(); brillo(L * .5, 0, L * .56, '#ff1f8f', .5 * A, h * 4); const p = floor(t * 24); for (let i = 0; i < 3; i++) { const c = ['#ff3fa4', '#27e6ff', '#fff27a'][i]; zigzag(L, h * (1.5 - i * .3), c, 6 - i * 1.4, .8, t, i, 34 - i * 6, 24); zigzag(L, h * (1.5 - i * .3), W, 1.6, 1, t, i, 34 - i * 6, 24); } for (let i = 0; i < 6; i++) { const x = L * sd(i + p); estrella(x, (sd(i * 3 + p) - .5) * h * 3, 9 + 9 * sd(i), i % 2 ? '#27e6ff' : '#ff8fc9', .95, 5, sd(p + i) * T, .3); } brillo(0, 0, h * 3, '#ff6fb8', .9 * A); choque(L, h * 1.6, '#ff3fa4', '#8ff4ff', t, 10, 1, 'rayo'); },
    // Luigi: Succionaentes. Aire que entra, con polvo y hojas girando hacia la boca
    succion(L, h, t) { const an = u => .35 + u * 2.3; luz(); masa(L, u => h * an(u), '#8dffb4', .16, 30); masa(L, u => h * an(u) * .55, '#e6fff0', .18, 30); for (let i = 0; i < (few() ? 4 : 9); i++) { const u = 1 - frac(i / 9 + t * 1.3), r = h * an(u); aro(L * u, 0, r * .26, r, i % 2 ? '#c9ffe0' : W, 1 + 2.4 * u, .75 * sin(u * PI), -1.9, 1.2 + sin(i)); } for (let i = 0; i < (few() ? 5 : 16); i++) { const u = 1 - frac(sd(i) + t * (1.1 + sd(i + 2) * .6)), r = h * an(u) * .8, g = i * 2 + t * 12 * (1.3 - u); tinta(); disco(L * u, sin(g) * r, 1.2 + 1.8 * u, i % 3 ? '#d9d2c4' : '#a8f7c2', .9, 1); } },
    // Pikachu: Gigavoltio. Relámpago amarillo macizo, de dibujos, con borde
    gigavoltio(L, h, t) {
      luz(); brillo(L * .5, 0, L * .62, '#ffc800', .8 * A, h * 3.4); const k = floor(t * 16), n = max(4, ceil(L / 70)), P0 = []; for (let i = 0; i <= n; i++) P0.push([L * i / n, i && i < n ? (i % 2 ? -1 : 1) * h * (.45 + .4 * sd(i + k)) : 0]);
      const cinta = (w, c, a) => { ctx.beginPath(); ctx.lineJoin = 'miter'; P0.forEach((p, i) => ctx.lineTo(p[0], p[1])); traza(c, w, a); }; tinta(); cinta(h * 1.25, '#7a4a00', 1); cinta(h * 1.02, '#ffc800', 1); cinta(h * .62, '#fff07a', 1); cinta(h * .26, W, 1); ctx.lineJoin = 'round';
      luz(); for (let i = 1; i < n; i++) { ctx.save(); ctx.translate(P0[i][0], P0[i][1]); ctx.rotate((i % 2 ? -1 : 1) * (.7 + .4 * sd(i + k))); zigzag(h * 2, h * .4, '#ffd91f', 5, .95, t, i, 18, 16); zigzag(h * 2, h * .4, W, 1.6, 1, t, i, 18, 16); ctx.restore(); } estrella(0, 0, h * 2.4, '#fff07a', 1, 9, k, .35); choque(L, h * 1.6, '#ffd21c', '#fff7b0', t, 14, 1.4, 'rayo');
    },
    // Lucario: aura. Llama azul con el contorno oscuro y esfera en las palmas
    auraesfera(L, h, t) { luz(); brillo(L * .5, 0, L * .6, '#1c5cff', .65 * A, h * 4); const m = (k, a) => (u, x, s) => h * k * cupula(u, L, h * 1.2) * (.75 + .25 * sin(x * .03 - t * 18) + a * sierra(x / 64 + t * 7 + s * .4)); tinta(); masa(L, m(1.25, .5), '#0a1e6b', .9, 7); masa(L, m(1.02, .42), '#2a86ff', 1, 7); masa(L, m(.66, .28), '#9fdcff', 1, 8); masa(L, m(.34, .2), W, 1, 9); { const e = min(1, 26 / h); ctx.save(); ctx.scale(e, e); disco(0, 0, h * 1.5, '#0a1e6b', 1); disco(0, 0, h * 1.25, '#2a86ff', 1); disco(0, 0, h * .75, '#d3f1ff', 1); ctx.restore(); } luz(); for (let i = 0; i < 4; i++) { const g = t * 11 + i * PI / 2; aro(0, 0, h * (1.1 - .15 * i), h * (1.1 - .15 * i), W, 2, .85, g, g + 1.1); } choque(L, h * 1.3, '#2a86ff', '#bfe9ff', t, 12); },
    // Mewtwo: psicoataque. El aire se curva en arcos morados
    psique(L, h, t, o, q) { const a = .5; luz(); brillo(L * .5, 0, L * .6, '#8a3dff', .4 * A, h * 1.4); for (let i = 0; i < 7; i++) { const u = frac(i / 7 + q.f * 1.6), r = L * u; ctx.beginPath(); for (let k = -14; k <= 14; k++) { const g = a * k / 14, d = r * (1 + .035 * sin(k * 1.7 + t * 26 + i)); ctx.lineTo(cos(g) * d, sin(g) * d); } traza(i % 2 ? '#e9ccff' : '#a855f7', 3 + 12 * u * (1 - u), .85 * (1 - u)); } for (const s of [-1, 1]) { tinta(); for (let i = 0; i < 5; i++) { const u = frac(i / 5 + t * .8), g = s * (.1 + .32 * sd(i)); disco(cos(g) * L * u, sin(g) * L * u, 8 * sin(u * PI), '#f0dcff', .7, 3, g); } } luz(); brillo(0, 0, 60, '#c77dff', .9 * A); },
    // Zagreo: la marea de Poseidón
    marea(L, h, t, o, q) { const a = .7; for (let i = 0; i < 3; i++) { const u = sat(q.f * 1.5 - i * .12), r = L * u; if (u <= 0 || u >= 1) continue; const l = (d, k) => { ctx.beginPath(); for (let j = -16; j <= 16; j++) { const g = a * j / 16, e = r + d + sin(j * 2.1 + t * 15 + i) * 7 * k; ctx.lineTo(cos(g) * e, sin(g) * e); } }; tinta(); l(-26, 1); traza('#0d5fb8', 46 * (1 - u * .5), .7); l(-10, 1); traza('#2bb7ff', 26 * (1 - u * .4), .9); l(4, 1.6); traza('#eafcff', 9, 1); for (let j = -8; j <= 8; j++) { const g = a * j / 8, e = r + 12 + 10 * sd(j + floor(t * 12)); disco(cos(g) * e, sin(g) * e, 3 + 3 * sd(j), W, .9); } } },
    // Jefe Maestro: láser espartano. Primero un hilo que apunta y zumba; luego un haz rojo que funde
    spartan(L, h, t, o, q) {
      if (h < 10) { luz(); brillo(L * .5, 0, L * .52, '#ff0000', .28 * A, 26); hilo(L, () => 0, '#ff2a2a', 1.6 + 1.2 * q.f, .95, 90); brillo(L, 0, 26 + 20 * sin(t * (20 + 60 * q.f)) ** 2, '#ff2020', .9 * A); brillo(0, 0, 16 + 46 * q.f, '#ff3b2a', .95 * A); for (let i = 0; i < 6; i++) { const g = i * PI / 3 + t * 9, r = 46 * (1 - frac(t * 3 + i / 6)); ctx.beginPath(); ctx.moveTo(cos(g) * r, sin(g) * r); ctx.lineTo(cos(g) * r * .6, sin(g) * r * .6); traza('#ff9a8a', 2, .9); } return; }
      luz(); brillo(L * .5, 0, L * .6, '#ff1200', .8 * A, h * 5); tinta(); masa(L, () => h * 1.15, '#a80010', .9, 90); masa(L, () => h * .82, '#ff2a1c', 1, 90); masa(L, () => h * .46, '#ffd0b8', 1, 90); masa(L, () => h * .24, W, 1, 90); luz(); for (const s of [-1, 1]) for (let j = 1; j < 4; j++) hilo(L, (u, x) => s * h * (1.1 + j * .42 + sin(x * .02 - t * 40 + j) * .1), '#ff4a30', 2 - j * .4, .7 - j * .15); brillo(0, 0, 60, '#ff5a3c', .9 * A, 16); choque(L, h * 1.8, '#ff3a1c', '#ffcf9a', t, 18, 1.5, 'brasa');
    },
    // 2B: láser del Pod. Blanco con el canto negro y cuadros de datos que se sueltan
    pod(L, h, t) { luz(); brillo(L * .5, 0, L * .56, '#ffe9b0', .5 * A, h * 4); tinta(); const j = 1 + .05 * sin(t * 80); masa(L, () => h * 1.25 * j, '#141414', .9, 90); masa(L, () => h * .98 * j, '#fff1c4', 1, 90); masa(L, () => h * .6, W, 1, 90); for (let i = 0; i < (few() ? 7 : 20); i++) { const u = frac(sd(i) + t * (.9 + sd(i + 6))), s = i % 2 ? 1 : -1, z = 4 + 9 * sd(i + 2); ctx.fillStyle = i % 3 ? '#141414' : W; ctx.globalAlpha = A * sin(u * PI); const y = s * h * (.9 + .9 * u * sd(i + 5)); ctx.fillRect(L * u, y - z / 2, z * (i % 4 ? 1 : 2.6), z); } for (let i = 0; i < 3; i++) { const s = 20 + i * 8; ctx.save(); ctx.rotate(t * (i % 2 ? 3 : -3) + i); ctx.strokeStyle = i % 2 ? W : '#141414'; ctx.globalAlpha = A * .9; ctx.lineWidth = 2; ctx.strokeRect(-s / 2, -s / 2, s, s); ctx.restore(); } choque(L, h * 1.2, '#ffe9b0', W, t, 10, 1, 'cuadro'); },
    // Jumba: plasma verde y morado, viscoso, a pulsos
    plasma(L, h, t) { luz(); brillo(L * .5, 0, L * .58, '#a020ff', .6 * A, h * 3.6); tinta(); masa(L, (u, x) => h * (.5 + .16 * sin(x * .05 - t * 24)), '#5a0fa8', .9, 8); masa(L, (u, x) => h * (.28 + .12 * sin(x * .05 - t * 24)), '#c96bff', 1, 8); for (let i = 0; i < (few() ? 4 : 8); i++) { const x = L * frac(i / 8 + t * 1.5), r = h * (.75 + .15 * sin(t * 30 + i)); disco(x, 0, r * 1.2, '#1d7a12', .95, r); disco(x, 0, r * .95, '#7dff4a', 1, r * .78); disco(x + r * .2, -r * .2, r * .4, '#f3ffd8', 1); } choque(L, h * 1.3, '#7dff4a', '#d9a3ff', t, 11, 1, 'gota'); },
    // Zuko: rayo frío, un tronco azul con ramas largas
    frio(L, h, t) { luz(); brillo(L * .5, 0, L * .6, '#2b6bff', .6 * A, h * 4.4); zigzag(L, h * 1.1, '#2f7bff', 15, .5, t, 1, 44, 18); zigzag(L, h * 1.1, '#9fd4ff', 7, .95, t, 1, 44, 18); zigzag(L, h * 1.1, W, 2.8, 1, t, 1, 44, 18); const k = floor(t * 18); for (let i = 0; i < (few() ? 3 : 8); i++) { ctx.save(); ctx.translate(L * (i + .5) / 8, (sd(k + i) - .5) * h); ctx.rotate((i % 2 ? 1 : -1) * (.4 + .5 * sd(k + i * 3))); zigzag(h * (2 + 2.6 * sd(i + k)), h * .5, '#7fbcff', 3, .85, t, i + 5, 20, 18); zigzag(h * (2 + 2.6 * sd(i + k)), h * .5, W, 1.1, 1, t, i + 5, 20, 18); ctx.restore(); } brillo(0, 0, h * 2.4, '#bfe0ff', .95 * A); choque(L, h * 1.4, '#4a96ff', '#d6ecff', t, 12, 1.3, 'rayo'); },
    // Korra: chorro de agua con espuma
    agua(L, h, t) { const m = (k, a) => (u, x, s) => h * k * (.75 + .35 * u) * cupula(u, L, h * 1.3) * (1 + a * onda(x, t, .045, 22, s)); tinta(); masa(L, m(1.1, .16), '#0b4f9e', .85, 9); masa(L, m(.92, .16), '#2b9bea', .95, 9); masa(L, m(.5, .22), '#9be4ff', .85, 9); for (const s of [-1, 1]) hilo(L, (u, x) => s * h * (.66 + .3 * u) * (1 + .22 * onda(x, t, .045, 22, s)), '#eafaff', 3, .95); helice(L, h * .5, .03, 20, t, '#d9f6ff', 2.4, .8, 1); motas(L, h * 1.5, 18, t, 1.1, (x, y, u, i) => disco(x, y, 1.6 + 2.4 * sd(i), '#e3f8ff', .9 * sin(u * PI))); for (let i = 0; i < 11; i++) { const g = (sd(i * 3) - .5) * 4.6, f = frac(sd(i) + t * 2.4); disco(L + cos(g) * h * (.4 + 1.6 * f), sin(g) * h * (.4 + 1.8 * f), h * .28 * (1 - f), i % 2 ? W : '#9be4ff', .9); } },
    // Vaatu: energía espiritual oscura
    vaatu(L, h, t) { luz(); brillo(L * .5, 0, L * .6, '#7a1fff', .75 * A, h * 3.8); const m = (k, a) => (u, x, s) => h * k * min(1, .22 + sqrt(x / 130)) * (1 + a * onda(x, t, .04, 26, s)); tinta(); masa(L, m(1.2, .16), '#160428', .95, 9); masa(L, m(.9, .14), '#6a16d9', 1, 9); masa(L, m(.52, .14), '#ff6a3c', 1, 9); masa(L, m(.22, .14), '#ffe7c2', 1, 9); luz(); helice(L, h * 1.25, .024, 18, t, '#c084fc', 4, .9, 1); helice(L, h * 1.25, .024, 18, t, '#ff8a5c', 3, .8, 1, PI); choque(L, h * 1.3, '#8b2bff', '#ff9a6b', t, 13, 1, 'brasa'); },
    // Bill Cipher: rayo del ojo, con triángulos y el borde que no se está quieto
    cipher(L, h, t) { luz(); brillo(L * .5, 0, L * .58, '#ffb300', .55 * A, h * 4); const g = floor(t * 14); tinta(); masa(L, (u, x, s) => h * (1 + .5 * (sd(floor(x / 34) + g + s * 3) - .5)), '#111111', .95, 34); masa(L, (u, x, s) => h * (.78 + .4 * (sd(floor(x / 34) + g + s * 3) - .5)), '#ffd21c', 1, 34); masa(L, () => h * .3, W, 1, 60); for (let i = 0; i < (few() ? 4 : 9); i++) { const x = L * frac(i / 9 + t * .9); ctx.save(); ctx.translate(x, 0); ctx.rotate(t * 5 + i); const r = h * .62; poli(['#ff2f7d', '#26d9ff', '#7dff3c', '#111111'][i % 4], 1, r, 0, -r * .6, -r * .8, -r * .6, r * .8); ctx.restore(); } { const r = min(h, 11); disco(0, 0, r * 1.35, '#111111', 1); disco(0, 0, r * 1.12, W, 1, r * .8); disco(0, 0, r * .26, '#111111', 1, r * .74); } choque(L, h * 1.3, '#ffcf1c', '#fff2a0', t, 11, 1, 'cuadro'); },
    // Harry: Expelliarmus. Hilo escarlata que culebrea y chispas de varita
    hechizo(L, h, t, o, q) { const x = L * sat(q.f * 4 + .15); luz(); brillo(x * .5, 0, x * .56, '#ff1f1f', .5 * A, h * 3); const y = (u, d) => sin(d * .05 - t * 30) * h * .42 * sin(u * PI) + sin(d * .13 + t * 19) * h * .2 * sin(u * PI); hilo(x, y, '#c8102e', h * .8, .55); hilo(x, y, '#ff4a4a', h * .42, 1); hilo(x, y, '#fff0e6', h * .16, 1); motas(x, h * 1.2, 20, t, 1.5, (a, b, u, i) => { const v = .5 + .5 * sin(t * 40 + i * 3); estrella(a, b, 3 + 5 * v, i % 3 ? '#ff8a6b' : '#ffe6b0', .95 * sin(u * PI), 4, i, .22); }); estrella(0, 0, h * 1.7, '#ffd0b0', .95, 6, t * 6, .2); brillo(x, 0, h * 2.4, '#ff3b30', .95 * A); estrella(x, 0, h * 2.2, '#ffe6d0', 1, 7, -t * 5, .18); },
    // Kong: hacha cargada con el aliento de Godzilla. Azul, con púas de placa dorsal
    hueco(L, h, t) { luz(); brillo(L * .5, 0, L * .6, '#0a6bff', .7 * A, h * 3.2); tinta(); masa(L, (u, x, s) => h * (.42 + .5 * u) * (1 + .5 * (1 - sierra(x / 58 + t * 5 + s * .5))), '#063a9c', .85, 6); masa(L, (u, x, s) => h * (.34 + .34 * u) * (1 + .4 * (1 - sierra(x / 58 + t * 5 + s * .5))), '#31b4ff', 1, 6); masa(L, (u, x) => h * (.16 + .2 * u), '#e8fbff', 1, 12); luz(); for (let i = 0; i < 2; i++) zigzag(L, h * .9, '#a8e8ff', 3, .9, t, i, 30, 16); choque(L, h * 1.25, '#31b4ff', '#d2f5ff', t, 13, 1.2); },
    // Mothra: dos hilos de las antenas que se juntan y escamas doradas
    mothra(L, h, t) { luz(); brillo(L * .5, 0, L * .6, '#ffb52e', .65 * A, h * 3.2); for (const s of [-1, 1]) { const y = u => s * h * .5 * (1 - sat(u * 2.2)); hilo(L, y, '#ff9d1c', 9, .7); hilo(L, y, '#fff6d6', 3.6, 1); } tinta(); const k = L * .45; ctx.save(); ctx.translate(k, 0); masa(L - k, u => h * (.16 + .5 * u), '#ffcf5c', .7, 20); masa(L - k, u => h * (.1 + .28 * u), '#fffbe8', 1, 20); ctx.restore(); luz(); ['#ff7a5c', '#ffd21c', '#7dffb0', '#5cc6ff', '#d08aff'].forEach((c, i) => hilo(L, (u, x) => sin(x * .02 - t * 9 + i * 1.25) * h * .8 * u, c, 2.4, .8)); motas(L, h * 1.3, 24, t, .7, (x, y, u, i) => { tinta(); disco(x, y * u, 5, i % 2 ? '#ffe08a' : '#ffb52e', .95 * sin(u * PI), 2 + abs(sin(t * 9 + i)) * 2, i + t * 3); }); choque(L, h, '#ffc84a', '#fff3c4', t, 10, 1, 'brasa'); },
    // Nyan Cat: arcoíris de píxeles, a escalones
    pixel(L, h, t) { tinta(); const C = ['#ff1f1f', '#ff9a00', '#ffee00', '#33ff33', '#1fa0ff', '#7733ff'], s = h * 2.1 / 6, d = 18, p = floor(t * 8) % 2; for (let x = 0; x < L; x += d) { const y0 = ((x / d + p) % 2 ? -1 : 1) * s * .35; for (let i = 0; i < 6; i++) { ctx.fillStyle = C[i]; ctx.globalAlpha = A; ctx.fillRect(x, -h * 1.05 + i * s + y0, min(d, L - x) + .6, s + .6); } } for (let i = 0; i < 8; i++) { const x = L * frac(sd(i) + t * .8), y = (i % 2 ? 1 : -1) * h * (1.4 + .5 * sd(i)), k = 3, n = 1 + floor(t * 10 + i) % 3; ctx.fillStyle = W; for (const [a, b] of [[n, 0], [-n, 0], [0, n], [0, -n], [0, 0]]) ctx.fillRect(x + a * k, y + b * k, k, k); } },
    // Buzz: láser de juguete. Tramos rojos cortos
    juguete(L, h, t) { luz(); brillo(L * .5, 0, L * .52, '#ff1f1f', .32 * A, h * 5); ctx.setLineDash([22, 9]); ctx.lineDashOffset = -t * 1600; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0); traza('#ff2a2a', h * 1.7, .95); traza('#ffd6d0', h * .6, 1); ctx.setLineDash([]); brillo(0, 0, h * 4, '#ff5a4a', .95 * A); brillo(L, 0, h * 4.4, '#ff3a2a', .9 * A); aro(L, 0, h * 2.4, h * 2.4, '#ffb0a0', 1.6, .9); },
    // Lucio Donkey Kong: onda del puñetazo (suelo que salta)
    mazazo(L, h, t, o, q) {
      const x = L * sat(q.f * 3); tinta(); masa(x, (u, X, s) => h * (.1 + .16 * sd(floor(X / 22) + s * 5)) * (1 - u * .6) + 1, '#1d120a', .95, 11);
      for (let i = 0; i < (few() ? 6 : 15); i++) { const X = L * (i + .5) / 15, e = sat((q.f * 3 - X / L) * 2.2); if (e <= 0) continue; const s = i % 2 ? 1 : -1, y = s * h * (.35 + .55 * sd(i)), z = sin(e * PI) * h * .5, r = h * (.2 + .22 * sd(i + 7)) * (.55 + .45 * (1 - e)); disco(X, y + 4, r, '#120b06', .35, r * .7); ctx.save(); ctx.translate(X + e * 8, y + s * z * .4); ctx.rotate(e * 2.4 * s + i); ctx.scale(1 + z / h * .5, 1 + z / h * .5); poli('#6b4424', 1, r, 0, r * .5, r * .8, -r * .6, r * .7, -r, -r * .1, -r * .3, -r * .9, r * .6, -r * .6); poli('#b98350', 1, r * .7, -r * .1, -r * .2, r * .1, -r * .7, -r * .15, -r * .2, -r * .7, r * .45, -r * .5); ctx.restore(); }
      luz(); for (let i = 0; i < 3; i++) { const d = x - i * h * .75; if (d > 0) { ctx.beginPath(); ctx.ellipse(d - h * .4, 0, h * .55, h * 1.15, 0, -1.2, 1.2); traza(i ? '#ffb12e' : '#fff0a0', 7 - i * 2, (.95 - i * .28) * (1 - q.f)); } } brillo(x, 0, h * 1.5, '#ffb12e', .6 * (1 - q.f) * A);
    },
    // Rengoku, novena forma: una estampida de fuego en espiral con el filo delante
    rengoku9(L, h, t, o, q) { fuego(L, h * .35, h * 1.15, t, { humo: 1, n: 30, v: 2.6 }); tinta(); helice(L, h * .95, .022, 24, t, '#c8230a', h * .16, .9, 1); helice(L, h * .95, .022, 24, t, '#ffd23e', h * .08, 1, 1); helice(L, h * .95, .022, 24, t, '#ffd23e', h * .08, .9, 1, PI); const x = L * sat(q.f * 5); creciente(x, h * 1.5, h * .5, 1.25, '#ff6a12', 1 - q.f); creciente(x + 4, h * 1.4, h * .28, 1.15, '#fff3b8', 1 - q.f); },
    // Nicole Watterson: ki de anime dibujado a trazos, con tinta negra
    nicole(L, h, t) { luz(); brillo(L * .5, 0, L * .6, '#2f8bff', .6 * A, h * 3); const g = floor(t * 12), j = (k, a) => (u, x, s) => h * k * min(1, .3 + x / 90) * (1 + a * (sd(floor(x / 38) + g * 5 + s * 9) - .5)); tinta(); masa(L, j(1.12, .55), '#0a1330', 1, 38); masa(L, j(.98, .5), '#4aa3ff', 1, 38); masa(L, j(.72, .4), '#c4e6ff', 1, 38); masa(L, j(.46, .3), W, 1, 38); for (let i = 0; i < (few() ? 5 : 14); i++) { const x = L * frac(sd(i) + t * 1.7), y = (sd(i * 3) - .5) * h * 1.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + 50 * sd(i + 5), y); traza(i % 3 ? '#0a1330' : W, 2.4, .85); } choque(L, h * 1.1, '#4aa3ff', '#d6eeff', t, 12, 1.2, 'ki'); },
    // Loki de la TVA: magia verde y dorada con runas
    hebras(L, h, t) { ctx.save(); ctx.globalAlpha *= A; Nuevas.F.hebras(L, h, t, 1, 5); ctx.restore(); },
    engano(L, h, t) { luz(); brillo(L * .5, 0, L * .54, '#18d95a', .5 * A, h * 4); hilo(L, (u, x) => sin(x * .05 - t * 18) * h * .5, '#1fe06a', h * 1.2, .8); hilo(L, (u, x) => sin(x * .05 - t * 18) * h * .5, '#eafff0', h * .36, 1); hilo(L, (u, x) => -sin(x * .05 - t * 18) * h * 1.3, '#ffcf4a', 2, .9); for (let i = 0; i < 5; i++) { const x = L * frac(i / 5 + t * .7); ctx.save(); ctx.translate(x, 0); ctx.beginPath(); ctx.moveTo(-5, -10); ctx.lineTo(4, -4); ctx.lineTo(-4, 3); ctx.lineTo(5, 10); traza('#ffe08a', 2, .95); ctx.restore(); } choque(L, h * 1.5, '#1fe06a', '#ffe08a', t, 8, 1, 'brasa'); },
    // El Zoltraak de Fern y Frieren: blanco con el canto morado oscuro, recto y silencioso
    zoltraak(L, h, t) { luz(); brillo(L * .5, 0, L * .56, '#8a5cff', .55 * A, h * 4); tinta(); masa(L, u => h * (u > .96 ? (1 - u) / .04 : 1), '#2a1452', .95, 40); masa(L, u => h * .78 * (u > .97 ? (1 - u) / .03 : 1), '#b79bff', 1, 40); masa(L, u => h * .5 * (u > .98 ? (1 - u) / .02 : 1), W, 1, 40); luz(); for (let i = 0; i < 3; i++) aro(8 + i * 9, 0, 3, h * (2.3 - i * .5), '#e3d8ff', 2, .95); choque(L, h * 1.2, '#a98aff', '#efe8ff', t, 9, 1, 'aro'); },
  };
  R.ssjazul = (L, h, t, o) => R.final(L, h, t, o, { c: ['#0a5bff', '#2ad4ff', '#c9fbff'] });
  R.bestia = (L, h, t, o) => { R.masenko(L, h, t, o, { c: ['#b3001e', '#ff2a3c', '#ff8f8a', '#fff0ee'] }); luz(); for (const s of [-1, 1]) borde(L, s * h, l => zigzag(l, h * .6, '#ffd0d0', 2, .9, t, s + 7, 24, 24)); };

  // Mechagodzilla 1974: «Rayo espacial» arcoíris de los ojos (bandas de color que corren) y láser naranja del pecho.
  const ARCO = ['#ff3b4e', '#ff9d2e', '#ffe84a', '#4dff7c', '#3fc8ff', '#9d5bff'];
  R.arcoiris = (L, h, t, o, q) => {
    const s = (q && q.lado) || 1, y = x => s * sin(x * .024 - t * 13) * h * 1.5 * min(1, x / 130), K = few() ? 3 : 6;
    luz(); brillo(L * .5, 0, L * .54, '#ffffff', .22 * A, h * 3); tinta();
    hilo(L, (u, x) => y(x), '#1a1030', h * 2.5, .8, 14);
    for (let i = 0; i < K; i++) { const k = i - (K - 1) / 2; hilo(L, (u, x) => y(x) + k * h * 1.9 / K, ARCO[(i * (6 / K) + floor(t * 14)) % 6 | 0], h * 2.1 / K + .6, 1, 14); }
    hilo(L, (u, x) => y(x), W, h * .4, .9, 14); luz(); disco(0, 0, h * .9, W, 1); brillo(0, 0, h * 5, '#ffe84a', .9 * A);
  };
  R.pecho = (L, h, t) => {
    luz(); brillo(L * .5, 0, L * .55, '#ff5a1a', .5 * A, h * 3); tinta(); const v = x => 1 + .06 * sin(x * .06 - t * 40);
    masa(L, (u, x) => h * v(x), '#8a1500', 1); masa(L, (u, x) => h * .84 * v(x), '#ff5a14', 1); masa(L, (u, x) => h * .5 * v(x), '#ffc26a', 1); masa(L, () => h * .22, '#fffbe6', 1);
    for (let i = 0; i < (few() ? 3 : 7); i++) { const x = L * frac(i / 7 + t * 1.6); if (x > BD) poli('#fff0b8', .9, x, -h * .72, x + h * .9, -h * .55, x, -h * .38, x + h * .2, -h * .55); }
    luz(); brillo(4, 0, 46, '#ff8a3a', .95 * A); choque(L, h, '#ff5a14', '#ffc26a', t, 12, 1.2, 'brasa');
  };
  // Godzilla (MonsterVerse): aliento atómico. Sale de la garganta como un chorro a presión, se abre, y el borde se deshilacha en lenguas y arcos.
  const ATOM = { blue: ['#0a1f8f', '#1478ff', '#7fe0ff', '#1b52ff'], red: ['#7a0d00', '#ff4a0c', '#ffd154', '#ff2a00'], pink: ['#8a0a4c', '#ff3fa0', '#ffc2e2', '#ff2a90'], purple: ['#3a0a8a', '#9a3dff', '#e0b8ff', '#7a1dff'] };
  R.atomico = (L, h, t, o, q) => {
    const C = ATOM[q && q.pal] || ATOM.blue;
    luz(); brillo(L * .5, 0, L * .56, C[3], .65 * A, h * 4.2); tinta();
    const lengua = (k, a, p, v) => (u, x, s) => h * k * cupula(u, L, h * k) * (1 + a * sierra(x / p + t * v + s * .37 + .2 * sin(x * .013)) + .07 * sin(x * .11 - t * 44 + s * 2));
    masa(L, lengua(1.12, .5, 92, 8), C[0], .8, 7); masa(L, lengua(.92, .3, 61, 11), C[1], 1, 7);
    masa(L, lengua(.62, .2, 47, 13), C[2], 1, 9); masa(L, (u, x, s) => h * .36 * cupula(u, L, h * .5) * (1 + .14 * sin(x * .07 - t * 50 + s)), W, 1);
    luz(); motas(L, h * .5, 9, t, 2.4, (x, y, u, i) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(min(L, x + 50 + 60 * sd(i)), y * .9); traza(i % 3 ? C[2] : W, 2.4, .8 * sin(u * PI)); });
    for (let i = 0; i < (few() ? 1 : 4); i++) { const k = floor(t * 16) + i * 31, x = BD * .5 + (L - BD) * sd(k), l = 60 + 70 * sd(k + 3), s = i % 2 ? 1 : -1; if (x + l > L) continue; ctx.save(); ctx.translate(x, s * h * .8); ctx.rotate(s * .2); zigzag(l, 13, C[1], 5, .8, t, i + 5, 13, 16); zigzag(l, 13, W, 1.8, 1, t, i + 5, 13, 16); ctx.restore(); }
    // la garganta encendida y los chispazos de la comisura
    brillo(0, 0, 40 + h * .3, C[1], .95 * A); disco(2, 0, BM * .95, W, 1); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-2, s * BM * .7); ctx.lineTo(16 + 10 * sd(floor(t * 20) + i), s * (BM + 9 + i * 8 + 6 * sin(t * 40 + i))); traza(i ? C[2] : W, 2.4 - i * .6, .9); }
    choque(L, h * 1.15, C[1], C[2], t, 14, 1.35);
  };
  // Mechagodzilla (MonsterVerse): «Grito de protones», un cañonazo rojo recto con el núcleo blanco y plasma que se le enrosca.
  R.grito = (L, h, t) => {
    luz(); brillo(L * .5, 0, L * .55, '#ff0a14', .6 * A, h * 3.4); tinta(); helice(L, h * 1.25, .035, 26, t, '#7a0008', 4, .9, -1); helice(L, h * 1.25, .035, 26, t, '#ff5a4a', 2, .9, -1, PI);
    const v = x => 1 + .1 * sin(x * .05 - t * 48);
    masa(L, (u, x) => h * .92 * v(x), '#4a0004', 1); masa(L, (u, x) => h * .74 * v(x), '#f0101c', 1); masa(L, () => h * .36, '#ff8a7a', 1); masa(L, () => h * .2, W, 1);
    for (let i = 0; i < (few() ? 2 : 5); i++) { const x = L * frac(i / 5 + t * 2.1); aro(x, 0, h * .26, h * .86, '#ffd9d0', 2.4, .9, -PI / 2, PI / 2); }
    helice(L, h * 1.25, .035, 26, t, '#ff3a34', 4, 1, 1); helice(L, h * 1.25, .035, 26, t, '#ffc4b8', 1.8, 1, 1, PI);
    luz(); brillo(2, 0, 40, '#ff2a2a', .95 * A); disco(0, 0, 6, W, 1); choque(L, h, '#ff1a24', '#ff9b86', t, 14, 1.4, 'rayo');
  };
  // Cazafantasmas: el chorro de protones. Un látigo naranja que serpentea, con dos relámpagos azules que se le enroscan.
  // pts = [[x, y, nx, ny, u], …]: vale para el recto y para el que se curva hacia el fantasma.
  function proton(pts, w, t) {
    A = 1; const n = pts.length - 1, L = pts.reduce((v, p, i) => i ? v + hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0), H = w * .5, d = i => L * i / n;
    const abre = i => min(1, .35 + d(i) / 90), y = i => (sin(d(i) * .034 - t * 26) * .6 + sin(d(i) * .081 - t * 37) * .3) * w * .5 * min(1, d(i) / 80);
    const lado = (i, k) => { const p = pts[i]; return [p[0] + p[2] * k, p[1] + p[3] * k]; };
    const cinta = (k, c, a) => { ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(...lado(i, y(i) - k * H * abre(i) * (1 + .25 * sin(d(i) * .11 - t * 31)))); for (let i = n; i >= 0; i--) ctx.lineTo(...lado(i, y(i) + k * H * abre(i) * (1 + .25 * sin(d(i) * .09 - t * 28 + 2)))); ctx.closePath(); pon(c, a); };
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; luz(); for (let i = 2; i <= n; i += max(1, ceil(n / 9))) brillo(...lado(i, y(i)), w * 2.3, '#ff6a14', .4);
    tinta(); cinta(1.12, '#7a1400', 1); cinta(.86, '#ff5310', 1); cinta(.52, '#ffb02e', 1); cinta(.22, '#fffbe0', 1);
    const k = floor(t * 24);
    for (const s of few() ? [1] : [1, -1]) { ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(...lado(i, y(i) + s * sin(d(i) * .05 - t * 20) * w * .95 * abre(i) + (sd(i * 3.1 + k + s * 9) - .5) * w * .7 * min(1, i / 3))); traza('#1f5bff', 5, .75); traza('#d5ecff', 1.8, 1); }
    const f = pts[n], b = pts[0]; ctx.save(); ctx.translate(f[0], f[1]); estrella(0, 0, w * 1.25, '#ff5310', 1, 9, t * 9, .35); estrella(0, 0, w * .85, '#ffe08a', 1, 8, -t * 11, .3); disco(0, 0, w * .26, W, 1); ctx.restore();
    luz(); brillo(f[0], f[1], w * 2.6, '#ff7a1f', .9); brillo(b[0], b[1], w * 1.3, '#ffd27a', .95); ctx.restore();
  }

  // ------------------------------------------------------------------ quién usa cada receta
  const DE = {   // kv de la técnica (id + 1 habilidad, 2 C, 3 ulti; sin número, todas)
    gohan1: 'masenko', gohan2: 'kame', gohanab: 'masenko', cell: 'kamecell', buu: 'buu', trunks: 'espada', sasuke: 'indra', itachi: 'katon', zoro: 'enma', ace: 'hiken', yuta: 'amor', rengoku2: 'ola', rengoku3: 'rengoku9', gumball3: 'nicole',
    genos: 'incinera', saitama: 'serio', gon1: 'nen', wonder3: 'diana', flash: 'veloz', bruja: 'caos', jinx: 'zas', luigi: 'succion', pikachu: 'gigavoltio', lucario: 'auraesfera', mewtwo: 'psique', zagreus: 'marea',
    jefemaestro: 'spartan', yorha: 'pod', bowser: 'aliento', mando: 'lanzallamas', shrek: 'dragona', stitch: 'plasma', zuko: 'frio', korra: 'agua', korra3: 'vaatu', bill: 'cipher', harry: 'hechizo', kong: 'hueco', mothra: 'mothra', nyan: 'pixel', buzz: 'juguete', dk: 'mazazo',
  };
  function receta(z) {
    const id = z.nvId, kv = z.kv || '';
    if (id === 'gohan') return kv === 'gohan3' ? null : z.col === '#60a5fa' ? 'kame' : z.col === '#f87171' ? 'bestia' : 'masenko';   // el Makankosappo ya tiene su doble espiral
    if (id === 'loki' || id === 'nvlokit') return z.col === '#4ade80' ? 'hebras' : null;
    if (id === 'cell' && z.r < 10) return null; if (id === 'buu' && z.r < 10) return null; if (id === 'gon' && z.r < 6) return null; if (id === 'wonder' && z.r < 6) return null; if (id === 'marceline') return null;
    if (id === 'zuko' && z.r < 5) return null;
    return DE[kv] || DE[id] || null;
  }
  // receta del hueco n de ANIMS (0 habilidad, 1 ulti, 2 C), para la postura y la energía mientras coge impulso
  const HUECO = { gohan: ['masenko', , 'kame'], cell: [, 'kamecell'], trunks: [, 'espada'], itachi: ['katon'], ace: ['hiken'], rengoku: [, 'rengoku9', 'ola'], gumball: [, 'nicole'], genos: ['incinera'], saitama: [, 'serio'], gon: ['nen'], wonder: [, 'diana'], jinx: [, , 'zas'], mewtwo: [, 'psique'],
    jefemaestro: [, 'spartan'], yorha: ['pod'], bowser: ['aliento'], mando: ['lanzallamas'], zuko: [, , 'frio'], korra: ['agua'], harry: ['hechizo'], dk: ['mazazo'], kong: [, , 'hueco'], mothra: [, 'mothra'], nyan: ['pixel'], buzz: [, 'juguete'] };
  const de = (id, n) => HUECO[id]?.[n] || null;
  const lazo = z => z.r <= 6 && z.nvId !== 'buzz' && z.nvId !== 'bruja' && z.nvId !== 'loki' && z.nvId !== 'jefemaestro';   // cuerdas, cadenas e hilos: no llevan brillo de rayo
  // medio ancho al salir, en px: visor, reactor, palmas juntas, cañón…
  const BOCAS = { finalkame: 30, arcoiris: 0, pecho: 7, grito: 7, atomico: 9, optico: 9.5, unirrayo: 8, kame: 15, kamecell: 14, final: 13, ssjazul: 13, galick: 13, broly: 9, buu: 11, auraesfera: 14, amor: 10, espada: 6, spartan: 7, incinera: 11, dragona: 9, hueco: 7, vaatu: 9, nicole: 9, agua: 9, diana: 8, pod: 7, zoltraak: 5, cipher: 7 };
  const SINBOCA = new Set(['enma', 'ola', 'marea', 'psique', 'succion', 'serio', 'mazazo', 'katon', 'nen', 'indra', 'hechizo', 'veloz', 'zas', 'frio', 'gigavoltio', 'juguete', 'termica', 'caos', 'engano', 'hebras', 'hiken', 'aliento', 'lanzallamas', 'mothra', 'retro']);
  function pinta(k, L, h, t, o, q) {
    const g = ctx; g.save(); A = sat(o) * (g.globalAlpha || 1); g.lineCap = 'round'; g.lineJoin = 'round';
    BH = h; BM = SINBOCA.has(k) ? 0 : (q && q.bm) || BOCAS[k] || 8; BD = max(22, min(150, h * 2.3)); R[k](max(6, L), h, t, o, q || {}); BM = 0; A = 1; g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return true;
  }
  const VUELAN = new Set(['hiken', 'serio', 'indra', 'hechizo', 'katon', 'enma', 'ola', 'marea', 'nen', 'veloz', 'mazazo', 'psique', 'rengoku9']);   // avanzan ellos solos
  // Punto de la ficha del que sale cada rayo: [lado, hacia delante] en unidades de dibujo (el cañón, la varita, la muñeca, la boca…). Sin apuntar: las dos manos.
  const SALE = { armadura: [0, 15], shrek: [0, 62], jefemaestro: [16.6, 29], harry: [17, 31], jinx: [17, 34], mando: [-15, 15], kong: [15, 21], stitch: [16.6, 22], trunks: [9, 17], mothra: [0, 15], nyan: [0, 13], bill: [0, 15], buzz: [17, 9], dk: [0, 20], saitama: [0, 20], marea: [0, 0] };
  const QUIETOS = new Set(['marea', 'psique', 'succion', 'engano', 'hebras', 'caos', 'juguete', 'enma', 'serio']), origen = new WeakMap();
  function sale(z, k) {   // dónde empieza el rayo, en local (el contexto ya está en z y girado z.a)
    if (QUIETOS.has(k)) return [0, 0];
    let o = origen.get(z); if (o && !z.follow) return o;
    const q = z.o || players[z.oi]; let x = 20, y = 0;
    if (z.nvId === 'yorha') { const pod = zones.find(e => e.k === 'pet' && e.nvId === 'yorha' && (e.o || players[e.oi]) === q); if (pod) { const dx = pod.x - z.x, dy = pod.y - z.y; if (hypot(dx, dy) < 160) { x = dx * cos(z.a) + dy * sin(z.a) + 10; y = dy * cos(z.a) - dx * sin(z.a); } } }
    else if (q && hypot(q.x - z.x, q.y - z.y) < 26) { const p = Bocas.en(q, ...(SALE[z.nvId] || [0, 17])), dx = p.x - z.x, dy = p.y - z.y; x = dx * cos(z.a) + dy * sin(z.a); y = dy * cos(z.a) - dx * sin(z.a); }
    o = [max(-140, min(90, x)), y]; origen.set(z, o); return o;
  }
  // zonas de los kits: el contexto ya está en el origen del rayo y girado
  function zone(z, f) {
    if (z.k !== 'beam') return false; const k = receta(z); if (!k) return false; const g = ctx, a0 = g.globalAlpha, q = z.o || players[z.oi], pegado = q && !q.dead && hypot(q.x - z.x, q.y - z.y) < 26;
    if (pegado) q._rayo = { k, t: game.t };   // la ficha pone su postura (posturas.js)
    if (pegado && CARAZ.has(k) && CARA[z.nvId]) {
      const p = Bocas.en(q, ...CARA[z.nvId]), dx = z.x + cos(z.a) * z.len - p.x, dy = z.y + sin(z.a) * z.len - p.y; if (cola.length > 24) cola = [];
      cola.push({ q, k, x: p.x, y: p.y, a: atan2(dy, dx), L: hypot(dx, dy) * (VUELAN.has(k) ? 1 : min(1, z.t / .07)), h: z.r * (z.beamDps ? 1 : 1 - .75 * sat(f * 1.6 - .6) ** 2), t: z.t + (z.seed || 0) * .01, o: a0 > 0 ? 1 : 0, d: { f, z, cara: 1 } }); return true;
    }
    g.save();
    const e = VUELAN.has(k) ? 1 : min(1, z.t / .07), [x, y] = sale(z, k), len = z.len || 0, L = hypot(len - x, y); if (x || y) { g.translate(x, y); g.rotate(atan2(-y, len - x)); }
    pinta(k, L * e, z.r * (z.beamDps ? 1 : 1 - .75 * sat(f * 1.6 - .6) ** 2), z.t + (z.seed || 0) * .01, a0 > 0 ? 1 : 0, { f, z }); g.restore(); g.globalAlpha = a0; return true;
  }
  // rayos mantenidos
  const AL = { guerrero: 'kame', armadura: 'unirrayo', broly: 'broly', paragon: 'termica', coloso: 'retro', lich: 'almas', visor: 'optico', mecamaru: 'ultracanon', kaiju: 'atomico' };
  function claseBreath(id, pal) { if (P && P.fusKind === 'vegito') return 'finalkame'; if (id === 'vegeta') return pal === 'purple' ? 'galick' : pal === 'blue' ? 'ssjazul' : 'final'; return AL[id]; }
  function drawn(id, pal) { return !!claseBreath(id, pal); }
  // Los que salen de la cara (visor, pupilas, boca, ojo de Bill) se pintan encima de la cabeza (ojos()), justo desde ese punto de la ficha: [lado, hacia delante]
  const CARA = { visor: [0, 7.4], paragon: [6, 9.2], coloso: [5, 1.4], lich: [4.2, 1], mecamaru: [4.1, 1], broly: [0, 13.4], bowser: [0, 19], itachi: [0, 13], bill: [0, 8] }; let cola = [];
  const CARAZ = new Set(['aliento', 'katon', 'cipher']);
  function breath(id, x, y, a, L, w, o, pal) {
    const k = claseBreath(id, pal); if (!k || !(L > 2)) return false; const c = CARA[id];
    if (c) {   // dos ojos: el dibujo llama dos veces, una por lado
      if (cola.length > 24) cola = []; const lado = P.breath?.twin ? (P._ojo = -(P._ojo || 1)) : 1, p = Bocas.en(P, c[0] * lado, c[1]), f = (p.x - P.x) * cos(a) + (p.y - P.y) * sin(a);
      cola.push({ q: P, k, x: p.x, y: p.y, a, L: max(8, L + (P.breath?.eye || 14) - f), h: max(3, w * .56 * (.4 + .6 * o)), t: game.t, o: min(1, o * 1.3), d: { bm: k === 'optico' ? 11 : k === 'broly' ? 5.4 : 0, pal } }); return true;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); pinta(k, L, max(3, w * .56 * (.4 + .6 * o)), game.t, min(1, o * 1.3), { pal }); ctx.restore(); return true;
  }
  function ojos(q, cx, cy) {
    if (!cola.length) return; const C = cola.filter(c => c.q === q); if (!C.length) return; cola = cola.filter(c => c.q !== q);
    for (const c of C) { const w = c.o > .05 ? Escena.contact(c.x, c.y, c.a, c.L, c.h * 1.2, cx, cy) : null; ctx.save(); ctx.translate(c.x - cx, c.y - cy); ctx.rotate(c.a); pinta(c.k, c.L, c.h, c.t, c.o, c.d); ctx.restore(); Escena.finish(w, COL[c.k] || c.d.z?.col || '#ffd9a0'); }
  }
  // energía que se junta donde va a salir el rayo mientras el personaje toma impulso
  const COL = { unirrayo: '#8fe6ff', masenko: '#ffd21c', kame: '#2f9bff', kamecell: '#3fa0ff', incinera: '#ff8a14', amor: '#ff5fb8', frio: '#6fb6ff', agua: '#4ac3ff', vaatu: '#ff8a3c', auraesfera: '#3a8cff', spartan: '#ff3030', cipher: '#ffd21c', aliento: '#ff8a1c', lanzallamas: '#4aa8ff', hechizo: '#ff5040', mothra: '#fff0a0', nicole: '#8fd0ff', zas: '#ff5fd0', pod: '#fff0b0' };
  function carga(q, x, y) {
    const E = Posturas.rayoDe(q); if (!E || !E.c || !COL[E.k]) return; const id = q.c.id, p = Bocas.en(q, ...(CARAZ.has(E.k) && CARA[id] || (E.k === 'kame' || E.k === 'kamecell' || E.k === 'auraesfera' ? [-21, -4] : SALE[id] || [0, 23]))), c = COL[E.k], r = 3 + 8 * E.p, t = game.t, g = ctx;
    g.save(); g.translate(p.x - q.x + x, p.y - q.y + y); luz(); A = 1; brillo(0, 0, r * 3.4, c, .9); disco(0, 0, r * (.75 + .1 * sin(t * 50)), W, .95);
    for (let i = 0; i < (few() ? 4 : 9); i++) { const v = sd(i * 1.7) + t * 2.6, u = frac(v), a = sd(i * 5 + floor(v)) * T, d = r + 30 * (1 - u); g.beginPath(); g.moveTo(cos(a) * d, sin(a) * d); g.lineTo(cos(a) * (d + 9 * u + 2), sin(a) * (d + 9 * u + 2)); traza(i % 3 ? c : W, 2, u); }
    if (E.k === 'unirrayo') {   // el reactor: haz de luz que se abre hacia delante, hilos desde los guanteletes y arcos por la armadura
      const p2 = E.p * E.p, a = (Posturas.ang(q)), L = 26 + 84 * p2, W0 = 5, W1 = 9 + 25 * p2; g.save(); g.rotate(a); A = 1; const G = g.createLinearGradient(0, 0, L, 0); G.addColorStop(0, 'rgba(190,240,255,' + (.5 * E.p) + ')'); G.addColorStop(1, 'rgba(90,190,255,0)'); g.globalAlpha = .75 + .25 * sin(t * 61); g.fillStyle = G; g.beginPath(); g.moveTo(0, -W0); g.lineTo(L, -W1); g.lineTo(L, W1); g.lineTo(0, W0); g.fill(); g.restore();
      for (const s of [-1, 1]) { const m = Bocas.en(q, 18 * s, 0), X = m.x - p.x, Y = m.y - p.y; g.beginPath(); g.moveTo(X, Y); for (let i = 1; i < 6; i++) { const u = i / 6, j = (sd(i * 7 + s + floor(t * 30)) - .5) * 9; g.lineTo(X * (1 - u) + j, Y * (1 - u) + j * .6); } g.lineTo(0, 0); traza(c, 3.4 * E.p, .5); traza(W, 1.3, .9 * E.p); }
      brillo(0, 0, 12 + 30 * p2, W, .55 + .45 * p2); g.globalAlpha = p2; g.fillStyle = W; g.beginPath(); for (let i = 0; i < 4; i++) { const b = i * PI / 2 + a, l = (i % 2 ? 13 : 30) * (.6 + .5 * p2); g.moveTo(cos(b) * l, sin(b) * l); g.lineTo(cos(b + PI / 2) * 1.6, sin(b + PI / 2) * 1.6); g.lineTo(cos(b - PI / 2) * 1.6, sin(b - PI / 2) * 1.6); } g.fill();
    }
    g.restore(); g.globalAlpha = 1;
  }
  function has(z) { return z.k === 'beam' && (!!receta(z) || lazo(z)); }

  // ------------------------------------------------------------------ relámpagos: uno por personaje
  // m: relámpago macizo, ancho arriba y en punta donde da, con contorno de ese color
  // c brillo, n núcleo, g grosor, r ramas, d hilos de más, v parpadeos/s; b: relámpago macizo con borde (dibujos)
  const Z = {
    tronador: { c: '#4aa3ff', n: '#ffffff', g: 1.5, r: 1.5, d: 1, m: '#13267a' }, zeus: { c: '#ffbf1f', n: '#fffbe0', g: 1.7, r: 1.3, d: 1 }, jay: { c: '#1f7bff', n: '#ffe95c', g: 1.05, r: 1 }, pikachu: { c: '#ffc800', n: '#fff9c4', g: 1.35, r: .5, b: '#7a4a00' },
    killua: { c: '#8f9dff', n: '#ffffff', g: .6, r: 1.6, d: 2 }, raiden: { c: '#2fc3ff', n: '#eaffff', g: 1.25, r: 1.2, d: 1 }, tormenta: { c: '#b9a3ff', n: '#ffffff', g: 1.35, r: 1.8, d: 1 }, zenitsu: { c: '#ffb300', n: '#fff6b0', g: 1.1, r: .8, d: 1 },
    sasuke: { c: '#6a4dff', n: '#eadcff', g: 1, r: 1.5, d: 1 }, kakashi: { c: '#58c8ff', n: '#ffffff', g: .8, r: 1.7, d: 2 }, blaster: { c: '#17e8ff', n: '#ff8af0', g: .9, r: .8, d: 1 }, aracnido: { c: '#ffd21c', n: '#fffde0', g: .8, r: 1.4 }, winston: { c: '#59c8ff', n: '#ffffff', g: .7, r: .8, d: 1 },
    ingeniero: { c: '#ffae3d', n: '#fff2d0', g: .8, r: .6 }, lucario: { c: '#3a8cff', n: '#dff2ff', g: 1, r: 1 }, omni: { c: '#4dff7a', n: '#efffe6', g: 1, r: 1 }, mago: { c: '#a56bff', n: '#f3e6ff', g: 1, r: 1.1 }, cientifico: { c: '#5cff6b', n: '#efffe0', g: .9, r: 1 }, dv: { c: '#ff6ac1', n: '#fff', g: 1, r: 1 }, zuko: { c: '#4a96ff', n: '#ffffff', g: 1.1, r: 1.6 },
  };
  function macizo(b, s, cx, cy) {
    const g = ctx, P = b.pts, n = P.length - 1, e = P[n], L = hypot(e.x - P[0].x, e.y - P[0].y), f = b.t / b.life, viva = f < .45 ? 1 : 1 - ((f - .45) / .55) ** 2, W0 = min(21, 5 + L * .04) * (b.k ? 1.6 : 1) * (floor(b.t * 26) % 2 ? .82 : 1) * viva; if (W0 < .6) return;
    const banda = (p, w0, w1, x) => { const m = p.length - 1, A = [], B = []; for (let i = 0; i <= m; i++) { const q = p[max(0, i - 1)], z = p[min(m, i + 1)], d = hypot(z[0] - q[0], z[1] - q[1]) || 1, w = (w0 + (w1 - w0) * i / m) / 2 + x, nx = -(z[1] - q[1]) / d * w, ny = (z[0] - q[0]) / d * w; A.push([p[i][0] + nx, p[i][1] + ny]); B.push([p[i][0] - nx, p[i][1] - ny]); } A.concat(B.reverse()).forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); };
    const T0 = P.map(p => [p.x - cx, p.y - cy]), R = []; if (!few()) for (let i = 1; i < n; i++) if (sd(i * 3 + P[0].x) < .5) { const [x, y] = T0[i], a = atan2(e.y - P[0].y, e.x - P[0].x) + (sd(i + P[0].y) > .5 ? 1 : -1) * (.6 + .5 * sd(i * 7)), l = min(90, L * .26) * (.5 + .6 * sd(i * 5 + e.x)); R.push([[x, y], [x + cos(a - .35) * l * .45, y + sin(a - .35) * l * .45], [x + cos(a + .1) * l * .6, y + sin(a + .1) * l * .6], [x + cos(a) * l, y + sin(a) * l]]); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .22 * viva; g.strokeStyle = s.c; g.lineWidth = W0 * 3; g.beginPath(); T0.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (const [w, x, c] of [[1, 3, s.m], [1, 0, s.c], [.62, 0, '#bfe6ff'], [.34, 0, s.n]]) { g.beginPath(); banda(T0, W0 * w, W0 * w * .3, x); for (const r of R) banda(r, W0 * w * .45, .6, x * .8); g.fillStyle = c; g.fill(); }
    g.globalCompositeOperation = 'lighter'; NV.paint.halo(e.x - cx, e.y - cy, 46, s.c, viva);
  }
  function bolt(b, cx, cy) {
    const s = Z[b.w]; if (!s || b.gold || b.red || b.needle || b.dark) return false; const P0 = b.pts; if (!P0 || P0.length < 2) return true;
    const o = max(0, 1 - b.t / b.life) * (floor(b.t * 42) % 3 === 1 ? .55 : 1), g = ctx, lo = few(), k = floor(b.t * 30);
    const via = (d, q) => { g.beginPath(); P0.forEach((p, i) => { const m = i && i < P0.length - 1 && d ? (sd(p.x + q * 31 + k) - .5) * d : 0, n = m ? (sd(p.y + q * 17 + k) - .5) * d : 0; i ? g.lineTo(p.x - cx + m, p.y - cy + n) : g.moveTo(p.x - cx, p.y - cy); }); };
    g.lineCap = g.lineJoin = 'round';
    if (s.m) { macizo(b, s, cx, cy); return true; }
    if (s.b) { g.globalCompositeOperation = 'source-over'; g.lineJoin = 'miter'; for (const [w, c] of [[11, s.b], [7.6, s.c], [3, s.n]]) { via(0, 0); g.globalAlpha = o; g.strokeStyle = c; g.lineWidth = w * s.g; g.stroke(); } g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter'; }
    else {
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = s.c; via(0, 0); g.globalAlpha = o * .22; g.lineWidth = 22 * s.g; g.stroke(); g.globalAlpha = o * .7; g.lineWidth = 7.5 * s.g; g.stroke(); g.globalAlpha = o; g.strokeStyle = s.n; g.lineWidth = 2.8 * s.g; g.stroke();
      if (!lo) for (let q = 1; q <= (s.d || 0); q++) { via(26, q); g.strokeStyle = s.c; g.globalAlpha = o * .75; g.lineWidth = 2.4 * s.g; g.stroke(); g.strokeStyle = s.n; g.lineWidth = .9; g.stroke(); }
    }
    if (!lo) { g.strokeStyle = s.c; g.globalAlpha = o * .8; g.lineWidth = 2.2 * s.g; g.beginPath(); for (let i = 1; i < P0.length - 1; i++) { if (sd(i + P0[0].x) > s.r * .62) continue; const p = P0[i], n = P0[i + 1], a = atan2(n.y - p.y, n.x - p.x) + (sd(p.x) > .5 ? 1 : -1) * (.5 + sd(p.y) * .6), l = (18 + 34 * sd(p.x + p.y)) * s.r, X = p.x - cx, Y = p.y - cy; g.moveTo(X, Y); g.lineTo(X + cos(a - .2) * l * .5, Y + sin(a - .2) * l * .5); g.lineTo(X + cos(a + .25) * l, Y + sin(a + .25) * l); } g.stroke(); }
    const e = P0[P0.length - 1]; g.globalAlpha = 1; NV.paint.halo(e.x - cx, e.y - cy, 40 * s.g, s.c, o); NV.paint.halo(e.x - cx, e.y - cy, 15 * s.g, s.n, o); return true;
  }
  return { R, clase: claseBreath, de, carga, pinta, proton, zone, breath, ojos, drawn, has, bolt, receta, fuego: (L, a, b, t, o) => fuego(L, a, b, t, o), Z };
})();
