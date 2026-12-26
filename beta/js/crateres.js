'use strict';
// =============================================================== suelo reventado con relieve (beta)
// Un cráter de verdad, calculado una vez: losas que se levantan e inclinan hacia el hoyo, juntas que se abren y cascotes en el borde. Solo lleva sombras
// y luces (negro y blanco transparentes), así que el suelo roto es siempre el del mapa en el que estás. La luz viene de arriba a la izquierda.
//   Crater.pon(R, al, semilla, k)        el suelo roto, centrado en 0,0. R: hasta dónde llegan las grietas; k 0-1: cuánto se ha abierto. true si se ha podido
// Cada poder rompe el suelo a su manera (FIRMA): losas que se hunden por anillos, rotura fina en telaraña o las losas revueltas de siempre, y la luz de su
// color sale un momento por las juntas. De quién es cada cráter se deduce al verlo (el que acaba de golpear cerca), así cada pantalla lo sabe sin mandar nada.
//   Crater.brasa(R, color, al, semilla)  luz de ese color por dentro de las grietas (fuego, ki, radiación…)
const Crater = (() => {
  const { min, max, floor, sin, cos, atan2, hypot, abs, PI, sqrt } = Math, T = PI * 2, S = MOBILE ? 224 : 352, V = MOBILE ? 2 : 4, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, M = [];
  const sd = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
  const H2 = (x, y) => { const v = sin(x * 127.1 + y * 311.7) * 43758.5453; return v - floor(v); }, gr = (x, y) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = H2(i, j), q = H2(i + 1, j), r = H2(i, j + 1), w = H2(i + 1, j + 1); return p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b; };
  const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  // [radio, losas] de cada anillo, desorden del ángulo y del radio, hondura, altura e inclinación de las losas, cuánto se abren las juntas y cascotes
  const MOD = [{ A: [[.07, 3], [.24, 7], [.42, 10], [.6, 12], [.8, 13], [1.02, 13]], ja: .85, jr: .13, g: .4, ho: 1, h: 1, in: 1, an: 1, n: 30 },
    { A: [[0, 1], [.25, 6], [.45, 9], [.65, 12], [.85, 15], [1.04, 17]], ja: .3, jr: .025, g: .37, ho: 1.25, h: .45, in: 1.25, an: .95, n: 22 },
    { A: [[.06, 5], [.2, 10], [.38, 10], [.6, 10], [.86, 10], [1.12, 10]], ja: .34, jr: .1, g: 0, ho: .3, h: .5, in: .34, an: .62, n: 12 }];
  function hace(k, tp = 0) {
    const { A, ja, jr, g: gi, ho, h: hh, in: inc, an: abre, n: nc } = MOD[tp], P = []; A.forEach(([r, n], i) => { for (let j = 0; j < n; j++) { const s = k * 91 + i * 17 + j * 5.3, a = (j + ja * (sd(tp === 2 ? k * 91 + j * 5.3 : s) - .5) + i * gi) * T / n, d = r + (sd(s + 2) - .5) * jr; P.push({ x: cos(a) * d, y: sin(a) * d, d, h: (sd(s + 3) - .35) * .09 * hh, t: (.1 + .5 * sd(s + 4)) * inc, g: (sd(s + 6) - .5) * .5 * hh, c: cos(a), s: sin(a) }); } });
    const alc = a => .76 + .1 * sin(a * 3 + k * 2) + .08 * sin(a * 7 - k * 3) + .05 * sin(a * 13 + k), H = new Float32Array(S * S), J = new Float32Array(S * S), F = new Float32Array(S * S), D = new Float32Array(S * S);
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
      const X = ((x + .5) / S * 2 - 1) * 1.02, Y = ((y + .5) / S * 2 - 1) * 1.02, d = D[i] = hypot(X, Y); if (d > 1) { J[i] = 1; continue; } let a = 9, b = 9, p = null, q = null; const wx = X + .022 * sin(Y * 23 + k) + .01 * sin(Y * 61), wy = Y + .022 * sin(X * 21 - k) + .01 * sin(X * 57);
      let j = 0; if (tp === 1) {   // escalones: anillos cortados en losas curvas, cada uno más hondo que el de fuera
        const W = hypot(wx, wy) * (1 + .05 * sin(3 * atan2(wy, wx) + k * 2)), t = ((atan2(wy, wx) / T) % 1 + 1) % 1, B = [.13, .33, .54, .76, 1.02, 1.4], N2 = [1, 6, 9, 12, 15, 17]; let i2 = 0; while (i2 < 5 && W > B[i2]) i2++; const n = N2[i2], u = t * n + k * .37 + i2 * .41, m = (floor(u) % n + n) % n, s = k * 91 + i2 * 17 + m * 5.3, fu = u - floor(u), e = i2 && n > 1 ? min(fu - .22 * sd(s), 1 + .22 * sd(k * 91 + i2 * 17 + ((m + 1) % n) * 5.3) - fu) * T / n * W : 1, a0 = (floor(u) + .5 - k * .37 - i2 * .41) * T / n, R0 = i2 ? (B[i2 - 1] + B[i2]) / 2 : 0;
        j = max(0, min(e < 0 ? 0 : e, B[i2] - W, i2 ? W - B[i2 - 1] : 1)); p = { x: cos(a0) * R0, y: sin(a0) * R0, h: (sd(s + 3) - .5) * .05 - .26 * (1 - i2 / 4.2) * (i2 < 5 ? 1 : 0), t: .12 + .3 * sd(s + 4), g: (sd(s + 6) - .5) * .3, c: cos(a0), s: sin(a0) };
      } else for (const o of P) { const e = (o.x - wx) ** 2 + (o.y - wy) ** 2; if (e < a) { b = a; q = p; a = e; p = o; } else if (e < b) { b = e; q = o; } }
      if (tp !== 1) j = (b - a) / (2 * hypot(p.x - q.x, p.y - q.y) + .001); const al = alc(atan2(Y, X)), f = F[i] = sat((al - d) / .3), an = (.004 + .03 * f * (1 - .5 * d)) * abre;   // j: distancia a la junta; an: lo que se abre
      J[i] = j / an; const u = (X - p.x) * p.c + (Y - p.y) * p.s, v = -(X - p.x) * p.s + (Y - p.y) * p.c, hoyo = (tp === 1 ? 0 : ho * -.34 * sat(1 - d / .5) ** 1.3) + (tp ? .05 : .13) * Math.exp(-(((d - .56) / .13) ** 2));   // cuenco y reborde
      H[i] = (hoyo + p.h + u * p.t + v * p.g) * f - .1 * f * sat(1 - j / an) + .016 * f * (gr(X * 17 + 40, Y * 17 + 40) + .6 * gr(X * 41 + 90, Y * 41 + 90));
    }
    const c = lienzo(), g = c.getContext('2d'), I = g.createImageData(S, S), b = lienzo(), h = b.getContext('2d'), L = h.createImageData(S, S);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x, n = i * 4, f = F[i]; if (f <= 0) continue; const gx = (H[i + 1] - H[i - 1]) * S * .25, gy = (H[i + S] - H[i - S]) * S * .25, l = (gx + gy * 1.1) * .62, junta = sat(1.25 - J[i]), fondo = .34 * min(1, ho) * sat(1 - D[i] / .46) ** .7;   // subir hacia la derecha y abajo = mira a la luz
      let o = 0, w = 0; if (l < 0) o = min(.6, -l * .8); else w = min(.42, l * .62); o = 1 - (1 - o) * (1 - fondo) * (1 - junta * .86 * sat(f * 2.2)); w *= 1 - junta; const A = o + w * (1 - o); if (A < .01) continue;
      const lz = w / (A || 1); I.data[n] = 22 + 233 * lz; I.data[n + 1] = 15 + 228 * lz; I.data[n + 2] = 17 + 205 * lz; I.data[n + 3] = 255 * A * sat(f * 4);
      const e = (sat(1.15 - J[i]) ** 1.2 * .95 + .3 * Math.exp(-J[i] * .55)) * sat(f * 1.5) * (1.1 - D[i]) * (.55 + .8 * gr(x * .045, y * .045)) + .22 * sat(1 - D[i] / .4); L.data[n] = L.data[n + 1] = L.data[n + 2] = 255; L.data[n + 3] = 255 * sat(e);
    }
    g.putImageData(I, 0, 0); h.putImageData(L, 0, 0); g.translate(S / 2, S / 2);
    for (let i = 0; i < nc; i++) {   // cascotes: sombra, cuerpo y cara iluminada
      const s = k * 53 + i * 7.7, a = i * 2.4 + sd(s), d = (.46 + .42 * sd(s + 1) ** 1.4) * S / 2, r = S * (.008 + .017 * sd(s + 2) ** 2), n = 5 + floor(sd(s + 3) * 3), x = cos(a) * d, y = sin(a) * d, p = (e, z) => { g.beginPath(); for (let m = 0; m < n; m++) { const t = m * T / n + s, q = r * e * (.75 + .5 * sd(s + m * 3)); g.lineTo(x + z + cos(t) * q, y + z + sin(t) * q); } g.closePath(); };
      p(1.25, r * .45); g.fillStyle = 'rgba(12,8,10,.5)'; g.fill(); p(1, 0); g.fillStyle = '#5d5149'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = '#221a1a'; g.stroke(); p(.58, -r * .22); g.fillStyle = '#9b8b7c'; g.fill();
    }
    return [c, b];
  }
  addEventListener('load', () => { for (let k = 0; k < V; k++) setTimeout(() => { M[k] = hace(k); }, 900 + k * 120); for (let k = 0; k < 4; k++) if (!MOBILE || k % 2) setTimeout(() => { M[10 + k] = hace(k + 5, 1 + (k >> 1)); if (MOBILE) M[9 + k] = M[10 + k]; }, 1500 + k * 140); });
  const tintes = new Map();
  function tinte(k, c) { const v = Luces.lee(c), key = k + '|' + (v[0] >> 4) + ',' + (v[1] >> 4) + ',' + (v[2] >> 4); let t = tintes.get(key); if (t) return t; if (tintes.size > 40) tintes.delete(tintes.keys().next().value); t = lienzo(); const g = t.getContext('2d'); g.drawImage(M[k][1], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`; g.fillRect(0, 0, S, S); tintes.set(key, t); return t; }
  // de quién es: [forma (1 anillos, 2 telaraña), color]. Las variantes usan la de su personaje
  const FIRMA = {}, firma = (tp, c, ids) => { for (const id of ids.split(' ')) FIRMA[id] = [tp, c]; };
  firma(1, null, 'verde titan paragon omniman golem'); firma(1, '#ff963c', 'cole'); firma(1, '#82ff6e', 'broly'); firma(1, '#ff463c', 'tirano'); firma(1, '#ff783c', 'mechakaiju'); firma(1, '#ff5014', 'demonio'); firma(1, '#be6eff', 'thanos'); firma(1, '#82beff', 'estrella'); firma(1, '#6e96ff', 'infinito'); firma(1, '#ffb446', 'capitan escanor');
  firma(2, '#ba96ff', 'caballerito'); firma(2, '#50ffaa', 'prodigio'); firma(2, '#ff3c46', 'boxeador'); firma(2, '#78beff', 'hermano'); firma(2, '#be78ff', 'vegeta'); firma(2, '#ffd65a', 'guerrero allmight'); firma(2, '#ffaa3c', 'paladin'); firma(2, '#78c8ff', 'tronador'); firma(2, '#ff78be', 'gema'); firma(2, '#ff7832', 'espartano'); firma(2, '#5adcff', 'explorador'); firma(2, '#ffc85a', 'piccolo'); firma(2, '#6ebeff', 'karateka'); firma(2, '#be6eff', 'anima'); firma(2, '#c878ff', 'psiquico'); firma(2, '#6ed2ff', 'armadura'); firma(2, '#46ff82', 'forjadora');
  const suyos = new Map(); let forma = null;   // forma: la que manda terreno.js al grabar una huella
  function dueno() {   // el que ha golpeado hace nada más cerca de aquí. Se decide la primera vez que se ve el cráter
    if (forma) return forma; if (!game || !players || ctx !== mainCtx) return null; const [x, y] = Terreno.lugar(), k = floor(x / 6) + ',' + floor(y / 6); let o = suyos.get(k); if (o && game.t >= o.t && game.t - o.u < 1.5) { o.u = game.t; return o; }
    let m = 560, F = null; for (const Q of players) { if (!Q.c || !(game.t - Q._crT < 3.2) || game.t < Q._crT) continue; const d = hypot(Q.x - x, Q.y - y); if (d < m) { m = d; F = FIRMA[Q.c.de || Q.c.id]; } }
    if (suyos.size > 160) suyos.clear(); suyos.set(k, o = { tp: F ? F[0] : 0, c: F && F[1], t: game.t, u: game.t }); return o;
  }
  const cual = (s, tp) => { s = abs(floor(s || 0)); return tp && M[8 + tp * 2] ? [8 + tp * 2 + s % 2, floor(s / 2) % 2] : [s % V, floor(s / V) % 2]; };
  function pinta(img, R, al, s, k, tp) { const g = ctx, q = g.globalAlpha, R2 = R * 1.16 * (.5 + .5 * k); g.save(); g.globalAlpha = q * min(1, al); if (cual(s, tp)[1]) g.transform(0, 1, 1, 0, 0, 0); g.drawImage(img, -R2, -R2, R2 * 2, R2 * 2); g.restore(); }   // girado sobre la diagonal de la luz: otra forma sin cambiar las sombras
  const corta = (R, al, s, k, b, fn) => { const P = Terreno.crater(R, al * ctx.globalAlpha, s, k, b); if (!P) return fn(), true; if (P === Terreno.NADA) return false; ctx.save(); Terreno.ponClip(P); fn(); ctx.restore(); return true; };   // ni por encima de las casas ni del agua (terreno.js)
  function pon(R, al, s, k) {
    const o = dueno(), tp = o ? o.tp : 0, m = M[cual(s, tp)[0]]; if (!m) return false; if (!(al > .01 && R > 3)) return true; const si = corta(R, al, s, k ?? 1, false, () => pinta(m[0], R, al, s, k ?? 1, tp));
    if (si && o && o.c && !o.b && !forma && R > 40) { const l = 1 - sat((game.t - o.t) / 1.7); if (l > .02) luz(R, o.c, .8 * l * min(1, al * 1.3), s, k, tp); } return true;   // si el efecto no trae su propia luz, la del personaje
  }
  function luz(R, c, al, s, k, tp) { const n = cual(s, tp)[0]; if (!M[n] || al <= .01) return; const g = ctx, o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; corta(R, al, s, k ?? 1, true, () => pinta(tinte(n, c), R, al, s, k ?? 1, tp)); g.globalCompositeOperation = o; }
  function brasa(R, c, al, s, k) { const o = dueno(); if (o) o.b = 1; luz(R, c, al, s, k, o ? o.tp : 0); }
  // para los efectos sueltos (kfx): x, y en pantalla, r alcance, f vida gastada 0-1; c y l: color y fuerza de la luz de las grietas
  function en(x, y, r, f, s, c, l, al) { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; const v = 1 - sat((f - .55) / .45), ok = pon(r, v * (al ?? .95), s, 1); if (ok && c) brasa(r, c, (l ?? .9) * max(0, 1 - f * 1.35), s, 1); ctx.restore(); return ok; }
  // pedruscos que saltan: seis piedras con caras talladas, luz arriba a la izquierda y cantos rotos. w: medio lado
  const RO = [];
  function piedra(i) {
    if (RO[i]) return RO[i]; const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), n = 6 + i % 3, V = [], C = [48 + 6 * (sd(i) - .5), 44]; for (let j = 0; j < n; j++) { const a = (j + .5 * (sd(i * 9 + j) - .5)) * T / n, r = 33 + 9 * sd(i * 5 + j * 3); V.push([48 + cos(a) * r, 48 + sin(a) * r * .92]); }
    const W2 = V.map(([x, y], j) => [C[0] + (x - 48) * (.45 + .16 * sd(i + j * 7)), C[1] + (y - 48) * (.45 + .16 * sd(i * 3 + j))]), cara = (P, l) => { g.beginPath(); P.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); const m = v => floor(v * (.5 + .72 * l)); g.fillStyle = `rgb(${m(150)},${m(134)},${m(116)})`; g.fill(); g.strokeStyle = `rgba(24,16,16,.35)`; g.lineWidth = 1.2; g.stroke(); };
    for (let j = 0; j < n; j++) { const k = (j + 1) % n, a = atan2((V[j][1] + V[k][1]) / 2 - 48, (V[j][0] + V[k][0]) / 2 - 48); cara([V[j], V[k], W2[k], W2[j]], .5 - .42 * cos(a - .85)); } cara(W2, .82);
    g.globalCompositeOperation = 'source-atop'; for (let j = 0; j < 60; j++) { const s = i * 31 + j; g.fillStyle = j % 3 ? 'rgba(20,12,10,.16)' : 'rgba(255,240,215,.16)'; g.fillRect(96 * sd(s), 96 * sd(s + .5), 2 + 5 * sd(s + 2), 1.6); } g.strokeStyle = 'rgba(30,18,16,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(V[0][0], V[0][1]); g.lineTo(C[0] + 5, C[1] + 6); g.lineTo(C[0] - 8, C[1] + 16); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.beginPath(); V.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.strokeStyle = '#1d1517'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.stroke(); return RO[i] = c;
  }
  const roca = (i, x, y, w, giro) => { const g = ctx, k = w * 1.12; g.save(); g.translate(x, y); g.rotate(giro || 0); g.drawImage(piedra(abs(i | 0) % 6), -k, -k, k * 2, k * 2); g.restore(); };
  return { pon, brasa, luz, en, roca, M, FIRMA, dueno, con: (o, fn) => { const a = forma; forma = o; try { fn(); } finally { forma = a; } } };
})();
