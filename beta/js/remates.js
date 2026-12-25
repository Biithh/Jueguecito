'use strict';
// =============================================================== remates: el golpe final de cada personaje nuevo, soles y fuego con cuerpo (beta)
// Nada de púas recortadas con borde negro: la energía se pinta con texturas calculadas una vez (ruido en polares) en los tonos de cada uno, y encima va lo suyo.
//   Remates.rafaga / corona / sol / anillo   piezas · Remates.fuego(R, s, t, k, cols, luz)   fuego que arde sin parar
//   Remates.F[nombre](R, f, s, t)            remate de cada personaje (f: 0-1)
const Remates = (() => {
  const { luz, cinta, trazo, sat, sua, sal, sd, T, pocos, lugar, vuelan, chispas, curva, estrella, polvo, chispazo } = Nuevas, { luna, mancha, charco } = Variantes, { sin, cos, PI, min, max, floor, hypot, atan2, sqrt, abs } = Math, N = '#120a14';
  // ------------------------------------------------------------------ texturas
  // Los moldes (lo caro: ruido píxel a píxel) no dependen del color. Los hace un hilo aparte mientras se ve la portada (LISTA_MOLDES, remates-datos.js);
  // si hace falta uno que aún no está, se calcula aquí. MOLDES tiene que valerse por sí sola: al hilo se le manda como texto.
  const MOLDES = () => {
    const { sin, cos, min, max, floor, hypot, atan2, sqrt, abs } = Math, sat = v => max(0, min(1, v)); let AL = 0;
    const H = (x, y, s) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const vn = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = H(i, j, s), q = H(i + 1, j, s), r = H(i, j + 1, s), w = H(i + 1, j + 1, s); return p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b; };
    const fb = (x, y, s) => (vn(x, y, s) * .55 + vn(x * 2.1, y * 2.1, s + 1) * .3 + vn(x * 4.3, y * 4.3, s + 2) * .15), es = (a, b, x) => { const u = sat((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const TIPO = {
      raf: (n, tw, h, s) => (x, y, d) => { const a = atan2(y, x) + tw * d, c = cos(a), z = sin(a), q = fb(c * n + 9, z * n + 9, s), p = vn(c * n * 3 + 20, z * n * 3 + 20 + d * 2, s + 7), l = min(.99, .3 + sat((q - .3) * 2.2) * .78 - (p - .5) * .14), v = 1 - d / l; AL = es(0, .09, v) * (h ? es(h, h + .2, d + (p - .5) * .16) : 1); return .06 + v * 1.05 + (p - .5) * .5 * (1 - v); },
      ani: (n, s) => (x, y, d) => { const a = atan2(y, x), c = cos(a), z = sin(a), q = fb(c * n + 9, z * n + 9, s), p = vn(c * n * 4 + 5, z * n * 4 + 5 + d * 3, s + 3), e = .84 + (q - .5) * .26, u = d / e; AL = (1 - es(.97, 1, u)) * es(.42 + p * .34, .97, u); return es(.5, 1, u) * .9 + (p - .5) * .3; },
      cor: (n, tw, s) => (x, y, d) => { const a = atan2(y, x) + tw * d * d, c = cos(a), z = sin(a), q = fb(c * n + 9, z * n + 9 + d * 1.4, s), l = .6 + sat((q - .3) * 2.1) * .4, u = (d - .52) / (l - .52); AL = es(.44, .54, d) * (1 - es(.55, 1, u)); return .95 - u * .85 + (q - .5) * .5; },
      sol: (gr, man, s) => (x, y, d) => { const e = d / .98, z = sqrt(max(0, 1 - e * e)), X = x / (.45 + z * .75) * gr + 30, Y = y / (.45 + z * .75) * gr + 30, w = fb(X, Y, s), q = fb(X + w * 2.6, Y - w * 2.2, s + 5); AL = 1 - es(.94, .98, d); return .16 + z * .5 + (q - .5) * 1.5 - man * es(.58, .72, w); }
    };
    function haz(k, S, v) {
      const b = new Uint8ClampedArray(S * S * 2);
      if (k === 'len') { const [n, p] = v, f = p / 5; for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 2) { const X = (x + .5) / S * 2 - 1, Y = (y + .5) / S * 2 - 1, an = .7 - .52 * max(0, X) ** 1.3 + .06 * sin(X * 6 + n * 2), D = hypot(X * .98, Y / an * .8), q = fb(X * 1.35 - f * .9 + n * 7, Y * 1.9 + n * 3, 31 + n), w = vn(X * 3.1 - f * 2, Y * 3.6 + n * 5, 41 + n), e = 1 - D / (.8 + (q - .5) * .62) - f * f * (.25 + .95 * w), A = es(0, .07, e); if (A <= 0) continue; b[i] = sat(.1 + e * 1.22 * (1 - f * .5) - .2 * X + (w - .5) * .25) * 255; b[i + 1] = 255 * A; } return b; }
      const fn = TIPO[k](...v); for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 2) { const X = (x + .5) / S * 2 - 1, Y = (y + .5) / S * 2 - 1, D = hypot(X, Y); if (D >= 1) continue; AL = 0; const t = sat(fn(X, Y, D)) * 255; if (AL > 0) { b[i] = t; b[i + 1] = 255 * min(1, AL); } } return b;
    }
    return { haz, vn, fb, es };
  };
  const { haz, vn, fb, es } = MOLDES();
  const rgb = c => (Pulido.mix(c, c, 0).match(/\d+/g) || [255, 255, 255]).map(Number), hechas = new Map(), moldes = new Map();
  // escalera de tonos con el paso suave: ni degradado realista ni recorte de papel
  function lut(cs) { const t = new Uint8ClampedArray(768), c = cs.map(rgb), n = c.length - 1; for (let i = 0; i < 256; i++) { const v = i / 255 * n, k = min(n - 1, floor(v)), u = es(.32, .68, v - k); for (let j = 0; j < 3; j++) t[i * 3 + j] = c[k][j] + (c[k + 1][j] - c[k][j]) * u; } return t; }
  const CH = MOBILE ? .7 : 1, clave = (k, S, v) => k + v + '/' + S;
  addEventListener('load', () => setTimeout(() => {
    const L = []; for (let v = 0; v < 3; v++) for (let p = 0; p < 6; p++) L.push(['len', MOBILE ? 64 : 104, [v, p]]); for (const q of LISTA_MOLDES) L.push([q[0], (q[0] === 'sol' ? 260 : 300) * CH | 0, q.slice(1)]);
    try { const u = URL.createObjectURL(new Blob([`const M=(${MOLDES})();onmessage=e=>{for(const [k,S,v] of e.data){const b=M.haz(k,S,v);postMessage([k,S,v,b],[b.buffer]);}postMessage(0);}`], { type: 'text/javascript' })), W = new Worker(u); URL.revokeObjectURL(u); W.onmessage = e => { if (!e.data) return W.terminate(); const [k, S, v, b] = e.data; moldes.set(clave(k, S, v), b); }; W.postMessage(L); } catch (_) { }
  }, 700));
  function molde(k, S, v) { const c = clave(k, S, v); let b = moldes.get(c); if (!b) { if (moldes.size > 260) moldes.clear(); moldes.set(c, b = haz(k, S, v)); } return b; }
  function tine(b, S, cols) { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), I = g.createImageData(S, S), d = I.data, L = lut(cols); for (let i = 0, p = 0; i < b.length; i += 2, p += 4) { if (!b[i + 1]) continue; const v = b[i] * 3; d[p] = L[v]; d[p + 1] = L[v + 1]; d[p + 2] = L[v + 2]; d[p + 3] = b[i + 1]; } g.putImageData(I, 0, 0); return c; }
  function tex(k, S, cols, v) {   // cada color solo tiñe su molde
    S = S * CH | 0; const kc = clave(k, S, v) + cols; let c = hechas.get(kc); if (c) return c; if (hechas.size > 70) hechas.delete(hechas.keys().next().value); c = Fogon.mide(() => tine(molde(k, S, v), S, cols)); hechas.set(kc, c); return c;
  }
  const pon = (c, R, giro, al, x, y, sy) => { if (al <= .01 || R < 1) return; const g = ctx, q = g.globalAlpha; g.save(); g.globalAlpha = q * min(1, al); g.translate(x || 0, y || 0); if (sy) g.scale(1, sy); g.rotate(giro || 0); g.drawImage(c, -R, -R, R * 2, R * 2); g.restore(); g.globalAlpha = q; };
  // estallido de lenguas: n finura, tw cuánto se retuercen, h hueco del centro
  const rafaga = (cols, n = 3, tw = 0, h = 0, s = 1) => tex('raf', 300, cols, [n, tw, h, s]);
  // anillo de choque deshilachado por dentro
  const anillo = (cols, n = 5, s = 1) => tex('ani', 300, cols, [n, s]);
  const corona = (cols, n = 6, tw = 1, s = 1) => tex('cor', 300, cols, [n, tw, s]);
  // cara de un sol: granos que se abomban hacia el borde, manchas y canto más oscuro
  const cara = (cols, gr, man, s) => tex('sol', 260, cols, [gr, man, s]);
  // deja listas las tres texturas de un sol, una por rato libre
  const previoSol = (cols, o) => [() => corona([cols[0], cols[1], cols[2]], o.n || 6, o.tw ?? 1, 3), () => cara(cols, o.gr || 3, o.man || 0, 4), () => cara(cols, (o.gr || 3) * 1.35, o.man || 0, 9)].forEach((f, i) => Fogon.cola('sol' + i + cols, () => { f(); }));
  // o: { gr granos, man manchas, tw retorcido, n filamentos, luz }
  function sol(R, t, cols, o) {
    const g = ctx, lat = 1 + .02 * sin(t * 7), C = corona([cols[0], cols[1], cols[2]], o.n || 6, o.tw ?? 1, 3), F = cara(cols, o.gr || 3, o.man || 0, 4), F2 = cara(cols, (o.gr || 3) * 1.35, o.man || 0, 9);
    luz(0, 0, R * 2.6, o.luz, .8); pon(C, R * 1.86 * lat, t * .35, .85); pon(C, R * 1.7 / lat, 2 - t * .5, .7); pon(F, R, t * .3, 1); pon(F2, R, -t * .42, .42);
    for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1, a = i * 2.2 + floor(t * .45 + i / 3) * 1.7, b = a + .5, h = R * (1 + .5 * sin(PI * u)), p = curva(cos(a) * R * .96, sin(a) * R * .96, cos((a + b) / 2) * h * 1.16, sin((a + b) / 2) * h * 1.16, cos(b) * R * .96, sin(b) * R * .96, 10), q = g.globalAlpha; g.globalAlpha = q * sin(PI * u); cinta(p, v => R * .085 * (.5 + sin(PI * v)), cols[1]); cinta(p, v => R * .036 * (.5 + sin(PI * v)), cols[2]); g.globalAlpha = q; }
    luz(-R * .2, -R * .25, R * .9, '255,250,220', .5);
  }
  // una lengua de fuego (tres dibujos, seis momentos): nace redonda y clara, se estira, se rompe por dentro y se deshace. u: 0-1; largo: cuánto se estira hacia a
  const LEN = new Map(); function lengua6(cols, v, p) { const k = cols.join() + v + p; let c = LEN.get(k); if (c) return c; if (LEN.size > 260) { let n = 50; for (const q of LEN.keys()) { if (!n--) break; LEN.delete(q); } } const S = MOBILE ? 64 : 104; c = Fogon.mide(() => tine(molde('len', S, [v, p]), S, cols)); LEN.set(k, c); return c; }
  function llama(cols, s, u, x, y, r, a, al, largo) { if (al <= .02 || r < 1) return; const g = ctx, q = g.globalAlpha; g.save(); g.globalAlpha = q * min(1, al); g.translate(x, y); g.rotate(a); g.scale(largo || 1.35, sd(s * 3.7) > .5 ? 1 : -1); g.drawImage(lengua6(cols, floor(sd(s) * 3), min(5, floor(sat(u) * 6))), -r, -r, r * 2, r * 2); g.restore(); g.globalAlpha = q; }
  // fuego que arde sin parar. cols: [borde, oscuro, vivo, claro]
  const FT = new Map(), tono = c => { const k = c.join(); let v = FT.get(k); if (!v) { if (FT.size > 40) FT.clear(); FT.set(k, v = { s: [Pulido.mix(c[0], '#140808', .5), c[0], c[1]], h: [c[0], c[1], c[2], c[3] || '#fff6d0'] }); } return v; };
  function fuego(R, s, t, k, cols, l, alto) {
    const n = pocos() ? 9 : 19, g = ctx, q = g.globalAlpha; luz(0, 0, R * 1.9, l, .55 * k); const O = Pulido.mix(cols[0], cols[1], .3), h = R * (alto ?? .55);
    const I = []; for (let i = 0; i < n; i++) { const v = t * (1.7 + .7 * sd(s + i)) + sd(s + i * 3), u = v - floor(v), m = floor(v) * 23 + i, a = sd(s + m * 1.3) * T, d = R * .78 * sqrt(sd(s + m * 3.1)); I.push([cos(a) * d * (1 - .22 * u), sin(a) * d * .82 + R * .14, u, m, R * (.2 + .13 * sd(m * 2.3)) * (1 - .3 * d / R) * k]); } I.sort((x, y) => x[1] - y[1]);
    for (const [w, C, y0] of [[1.2, [O, O, cols[1], cols[1]], 0], [.82, [cols[1], cols[2], cols[2], cols[3] || '#fff6d0'], 2]])   // primero la masa de todas, luego los corazones: se funden en un solo fuego
      for (const [x, y, u, m, r] of I) llama(C, s + m, .12 + .82 * u, x + 3 * sin(t * 6 + m), y + y0 - h * u, r * w, -PI / 2 + .28 * sin(t * 7 + m), k * min(1, u * 8) * (1 - es(.8, 1, u)), 1.5 + .7 * u);
    for (let i = 0; i < 4; i++) { const v = t * .9 + i / 4 + sd(s + i), u = v - floor(v), m = floor(v) + i * 7; g.globalAlpha = q * k * (1 - u); g.fillStyle = cols[2]; g.beginPath(); g.arc((sd(s + m) - .5) * R * 1.3 + 6 * sin(t * 4 + i), R * .1 - R * 1.3 * u, 2.4 * (1 - u) + .6, 0, T); g.fill(); }
    g.globalAlpha = q;
  }
  // cresta de llamas en corro (radio R) que corre hacia fuera
  function corro(R, h, n, s, u, cols, giro) { if (pocos()) n = n * .6 | 0; if (h > 34) { const K = tono(cols), g = ctx, q = g.globalAlpha; for (let i = 0; i < n; i++) { const a = T * (i + .5 * sd(s + i)) / n + (giro || 0); Volumen.pon('llamas', K, .08 + .7 * sat(u + .12 * sd(s + i * 3)), cos(a) * R, sin(a) * R, h * (.8 + .5 * sd(s + i * 7)), a + PI / 2, q * (1 - es(.75, 1, u))); } g.globalAlpha = q; return; } for (const [w, C] of [[1.12, [cols[0], cols[0], cols[1], cols[1]]], [.78, [cols[1], cols[2], cols[2], cols[3] || '#fff6d0']]]) for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const a = T * (i + j * .5 + .5 * sd(s + i)) / n + (giro || 0), m = R * (j ? 1 : .78); llama(C, s + i + j * 40, .05 + .85 * sat(u + .12 * sd(s + i * 3)), cos(a) * m, sin(a) * m, h * w * (.95 + .5 * sd(s + i * 7)), a + .5, 1 - es(.8, 1, u), 1.45); } }
  const con = (al, fn) => { if (al <= .01) return; const g = ctx, q = g.globalAlpha; g.globalAlpha = q * min(1, al); fn(); g.globalAlpha = q; };
  // haces de luz blandos que salen del centro
  const haces = (n, R, s, giro, w, c, al, r0) => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; con(al, () => { for (let i = 0; i < n; i++) { const a = T * i / n + giro, l = R * (.7 + .5 * sd(s + i)), C = Array.isArray(c) ? c[i % c.length] : c; cinta([cos(a) * (r0 || 0), sin(a) * (r0 || 0), cos(a) * l * .5, sin(a) * l * .5, cos(a) * l, sin(a) * l], v => w * (.25 + v) * (1 - v * v * .5), C); } }); g.globalCompositeOperation = m; };
  const fogonazo = (R, f, l) => { if (f < .16) { const k = 1 - f / .16; luz(0, 0, R * (.9 + .5 * f), '255,255,255', k); luz(0, 0, R * 1.4, l, k); } };
  const rombo = (x, y, r, c, b) => { const g = ctx; g.beginPath(); g.moveTo(x, y - r * 1.25); g.lineTo(x + r * .9, y - r * .35); g.lineTo(x, y + r * 1.25); g.lineTo(x - r * .9, y - r * .35); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = b || N; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(x, y - r * 1.05); g.lineTo(x - r * .65, y - r * .35); g.lineTo(x - r * .05, y - r * .2); g.fill(); };

  // ------------------------------------------------------------------ remates, uno por personaje
  const F = {
    // Super Sonic: las siete esmeraldas salen disparadas, cada una con su haz de color
    esmeraldas(R, f, s, t) {
      const E7 = ['#35d06a', '#ff4a4a', '#4a8cff', '#ffd23c', '#b46aff', '#6af0ff', '#f4f7ff'], u = sal(f * 1.5), k = 1 - es(.45, 1, f); pon(rafaga(['#c06a00', '#ffb81c', '#ffe97a', '#ffffff'], 4, 0, 0, 2), R * (.35 + .6 * u), s, (1 - f) ** 1.3); pon(anillo(['#ffb81c', '#ffe97a', '#ffffff'], 6, 2), R * (.4 + .85 * u), s, k * .8);
      E7.forEach((c, i) => { const a = T * i / 7 + s + f * .7, d = R * (.12 + .86 * u); con(k, () => { cinta([cos(a) * R * .1, sin(a) * R * .1, cos(a) * d * .6, sin(a) * d * .6, cos(a) * d, sin(a) * d], v => 3 + 30 * v * (1 - f), c); cinta([cos(a) * R * .2, sin(a) * R * .2, cos(a) * d, sin(a) * d], v => 11 * v * (1 - f) + 1, '#ffffff'); }); con(1 - es(.75, 1, f), () => lugar(cos(a) * d, sin(a) * d, .25 * sin(t * 9 + i), 1, () => { luz(0, 0, 34, '255,240,180', .7); rombo(0, 0, 11, c); })); });
      fogonazo(R, f, '255,210,60'); chispas(20, s, t, .7, 620, '#ffe27a');
    },
    // Mario Odyssey: la luna cae y deja un resplandor en cuartos de luna, con destellos de cuatro puntas
    luna(R, f, s, t) {
      const u = sal(f * 1.6), k = 1 - es(.4, 1, f); luz(0, 0, R * 1.5, '255,214,70', .8 * k); pon(anillo(['#d98a0a', '#ffd23c', '#fff6b8'], 3, 4), R * (.35 + .75 * u), s, k); for (let i = 0; i < 3; i++) { const v = sat(f * 1.5 - i * .1); if (v > 0) con((1 - v) * .9, () => luna(R * (.3 + .6 * sal(v)), s + i * 2.1 + f * 3, s + i * 2.1 + f * 3 + 1.9, 22 * (1 - v) + 2, i % 2 ? '#fff6b8' : '#ffd23c')); }
      vuelan(pocos() ? 7 : 13, s, t, .5, 480, (i, x, y, v) => con(1 - v, () => lugar(x, y, 0, (1 - v) * (.7 + .8 * sd(i)), () => estrella(13, 2.6, 4, i % 3 ? '#fff3a0' : '#ffffff')))); fogonazo(R * .8, f, '255,220,90');
    },
    // Señorita Cáliz: cartel de feria antiguo, rayos dorados y crema que giran a saltos (12 por segundo) y salpicones de tinta
    feria(R, f, s, t) {
      const q = floor(t * 12) / 12, u = sal(f * 2), k = 1 - es(.55, 1, f), n = 16, g = ctx; con(.92 * k, () => { for (let i = 0; i < n; i++) { const a = T * i / n + q * .5, b = a + T / n, l = R * u * (i % 2 ? .82 : 1.02); g.fillStyle = i % 2 ? '#fbeac0' : '#e8a92e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * l * .97, sin(a) * l * .97); g.quadraticCurveTo(cos((a + b) / 2) * l * 1.08, sin((a + b) / 2) * l * 1.08, cos(b) * l * .97, sin(b) * l * .97); g.fill(); } });
      con(.3 * k, () => pon(rafaga(['#7a3a10', '#c9791e', '#f3cf7a'], 5, 0, 0, 8), R * u, q, 1)); con(k, () => { vuelan(14, s, t, .8, 640, (i, x, y, v) => { g.fillStyle = '#1d120c'; g.beginPath(); g.ellipse(x, y, 7 * (1 - v) + 1, 4.5 * (1 - v) + 1, atan2(y, x), 0, T); g.fill(); }); }); fogonazo(R * .7, f, '255,226,150');
    },
    // Duende Verde: fuego de calabaza dentro de gas verde, y la cara de la calabaza se queda ardiendo
    calabaza(R, f, s, t, cara1) {
      const G = Volumen.humo('#0f3a1c', '#2f8a34', '#9be05a'); Volumen.pon('polvo', G, .04 + f * .9, 0, 0, R * 1.1, s, .95); Volumen.pon('bola', tono(['#a83206', '#ff7a14', '#ffc444', '#fff2b0']), .05 + f * .8, 0, 0, R * .74, s * 2, 1 - es(.45, .75, f)); fogonazo(R, f, '255,150,40');
      vuelan(9, s, t, .55, 420, (i, x, y, v) => con(1 - v, () => { ctx.fillStyle = i % 2 ? '#e0661a' : '#f59a34'; lugar(x, y - 40 * sin(PI * v), i + v * 9, 1, () => { ctx.beginPath(); ctx.ellipse(0, 0, 8 * (1 - v * .5), 4.4, 0, 0, T); ctx.fill(); }); }));
    },
    // Doctor Octopus: la fusión se hunde en un punto y luego se abre en órbitas de átomo con arcos
    fusion(R, f, s, t) {
      const h = sat(f / .16), v = sat((f - .14) / .86), u = sal(v * 1.7), k = 1 - es(.4, 1, v), C = ['#8a2204', '#ff7a14', '#ffd45a', '#ffffff']; if (h < 1) { luz(0, 0, R * (1.2 - .9 * h), '255,170,60', .9); pon(anillo([C[1], C[2], C[3]], 7, 6), R * (1.05 - .9 * h), s - h * 2, 1); return; }
      pon(rafaga(C, 5, 1.1, 0, 5), R * (.3 + .72 * u), s + v * .7, k); pon(rafaga([C[1], C[2], C[3]], 3, -1, 0, 6), R * (.2 + .5 * u), -s - v, k); con(k, () => { for (let i = 0; i < 3; i++) lugar(0, 0, s + i * PI / 3 + v * .8, 1, () => { const g = ctx, a = R * (.3 + .68 * u); g.lineWidth = 9 * (1 - v) + 1; g.strokeStyle = '#ff9a2e'; g.beginPath(); g.ellipse(0, 0, a, a * .34, 0, 0, T); g.stroke(); g.lineWidth = 3 * (1 - v) + .8; g.strokeStyle = '#fff3c4'; g.stroke(); const e = t * 9 + i * 2; luz(cos(e) * a, sin(e) * a * .34, 20, '255,236,170', 1); }); if (v < .6) for (let i = 0; i < 5; i++) { const a = T * i / 5 + s; chispazo(cos(a) * R * .2, sin(a) * R * .2, cos(a) * R * (.5 + .5 * u), sin(a) * R * (.5 + .5 * u), s + i, 20, '#7fd8ff', 2.4 * (1 - v)); } }); fogonazo(R, v, '255,190,90');
    },
    // Beerus despertado de mal humor: hakai, todo se deshace en cuadraditos que suben
    hakai(R, f, s, t) {
      const k = 1 - es(.45, 1, f), u = sal(f * 1.6), g = ctx; Volumen.pon('energia', tono(['#3a1270', '#8a3ae0', '#d9a6ff', '#ffffff']), .04 + f * .9, 0, 0, R * .98, s, .95); pon(anillo(['#5a1ea0', '#b46aff', '#f1dcff'], 8, 3), R * (.35 + .8 * u), s, k); const n = pocos() ? 20 : 46; for (let i = 0; i < n; i++) { const a = sd(s + i) * T, d = R * sqrt(sd(s + i * 3)) * u, v = sat(f * 1.5 - .4 * sd(i)), z = (3 + 7 * sd(i * 7)) * (1 - v); if (z < .5) continue; g.globalAlpha = sat(v * 8) * (1 - v * .6); g.fillStyle = i % 4 ? i % 2 ? '#c08aff' : '#7a34d0' : '#ffe08a'; g.fillRect(cos(a) * d - z / 2, sin(a) * d - 90 * v * v - z / 2, z, z); } g.globalAlpha = 1; fogonazo(R, f, '180,92,255');
    },
    // Esfera de la destrucción: el sol se rompe, sale el núcleo oscuro y dos frentes de fuego, uno detrás de otro
    destruccion(R, f, s, t) {
      const C = ['#5a0e02', '#e23c08', '#ff9a24', '#fff0b0'], k = 1 - es(.5, 1, f), u = sal(f * 1.5); pon(rafaga(C, 6, .5, .16, 11), R * (.4 + .68 * u), s + f * .3, k); pon(rafaga([C[1], C[2], C[3]], 3, -.7, 0, 12), R * (.32 + .42 * u), -s, 1 - es(.25, .6, f)); corro(R * (.2 + .78 * u), R * .2, 15, s, f * .95, C, f * .5); const v = sat((f - .18) / .6); if (v > 0) corro(R * (.1 + .55 * sal(v)), R * .15, 11, s + 9, v, C, -f); pon(anillo([C[1], C[2], C[3]], 5, 7), R * (.4 + .8 * u), s, k); vuelan(pocos() ? 8 : 18, s, t, 1.1, 620, (i, x, y, v2) => { const h = 70 * sin(PI * min(1, v2 * 1.1)), r = (13 - 5 * v2) * (.6 + .7 * sd(i)); llama(C, i, .1 + .8 * v2, x - x * .08, y - h - y * .08, r * 1.7, atan2(-y, -x), 1 - v2, 1.7); lugar(x, y - h, i + v2 * 9, 1, () => { ctx.globalAlpha = 1 - v2 * v2; ctx.fillStyle = '#2a120c'; ctx.beginPath(); for (let j = 0; j < 6; j++) ctx.lineTo(cos(j * 1.05) * r * (.5 + .3 * sd(i + j)), sin(j * 1.05) * r * (.5 + .3 * sd(i + j))); ctx.fill(); ctx.globalAlpha = 1; }); }); fogonazo(R * 1.1, f, '255,150,50');
    },
    // Escanor: Sol cruel. Un disco de oro que se abre en una corona de rayos largos y cortos, como un emblema
    cruel(R, f, s, t) {
      const k = 1 - es(.45, 1, f), u = sal(f * 1.8), C = ['#c86a08', '#ffb42e', '#ffe68a', '#ffffff']; haces(12, R * (.5 + .7 * u), s, t * .5, R * .16 * (1 - f * .6), ['rgba(255,190,60,.5)', 'rgba(255,236,150,.4)'], k, R * .2); haces(12, R * (.3 + .5 * u), s + 4, t * .5 + T / 24, R * .1, 'rgba(255,250,210,.5)', k, R * .2); pon(corona([C[0], C[1], C[2], C[3]], 9, 0, 5), R * (.35 + .72 * u), t * .6, k); for (const [m, w] of [[.42, 13], [.62, 6], [.84, 3]]) con(k, () => { const g = ctx; g.strokeStyle = m < .5 ? '#fff3bf' : '#ffc64a'; g.lineWidth = w * (1 - f) + .8; aro(g, 0, 0, R * m * (.4 + .7 * u)); }); fogonazo(R * 1.1, f, '255,200,80');
    },
    // Ganondorf: el puñetazo abre un remolino oscuro con el canto al rojo y tres triángulos que se encienden
    trifuerza(R, f, s, t) {
      const k = 1 - es(.5, 1, f), u = sal(f * 1.7), g = ctx; pon(rafaga(['#12061c', '#2c0f48', '#6a22a8', '#e23a5a'], 3, 2.6, 0, 14), R * (.4 + .68 * u), s - f * 1.6, k); pon(rafaga(['#7a1030', '#e2465a', '#ffc0a0'], 4, 3.2, .22, 15), R * (.3 + .62 * u), s + 1 - f * 2.4, k * .85); Volumen.pon('energia', tono(['#1a0a2c', '#4a1a80', '#a35ae8', '#ffd0ff']), .1 + f * .8, 0, 0, R * .5, s, .9);
      const q = sat(f * 6) * (1 - es(.5, .85, f)), l = R * .17; con(q, () => { for (const [x, y] of [[0, -1], [-.87, .5], [.87, .5]]) { luz(x * l, y * l, l * 1.5, '255,210,90', .8); g.fillStyle = '#ffd84a'; g.strokeStyle = '#5a2c06'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(x * l + cos(-PI / 2 + i * T / 3) * l * .95, y * l + sin(-PI / 2 + i * T / 3) * l * .95); g.closePath(); g.fill(); g.stroke(); } }); fogonazo(R * .8, f, '170,80,255');
    },
    // Charizard: aterriza y la cola barre un corro de fuego en dos golpes de ala
    dragon(R, f, s, t, C, l) {
      const u = sal(f * 1.7); polvo(R * .8, s, t, .7, '#b98a62'); corro(R * (.25 + .72 * u), R * .27, 14, s, f, C, f * .9); con(1 - f, () => { for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const v = sat(f * 1.6 - i * .12); con(.5 * (1 - v), () => luna(R * (.5 + .55 * sal(v)) + i * 9, m * PI / 2 - .8, m * PI / 2 + .8, 15 * (1 - v) + 1, '#fff2d8')); } }); fogonazo(R * .8, f, l);
    },
    // Vegeta Ultra Ego: burbuja de destrucción, negra por dentro, que revienta en jirones magenta y rayos
    ego(R, f, s, t) {
      const k = 1 - es(.42, 1, f), u = sal(f * 1.6); pon(rafaga(['#3a0650', '#a81ad0', '#ff7ae8', '#ffffff'], 5, -1.3, .2, 17), R * (.42 + .62 * u), s + f, k); con(1 - es(.3, .6, f), () => { const g = ctx, r = R * (.2 + .32 * u); g.fillStyle = '#16041f'; g.beginPath(); g.arc(0, 0, r, 0, T); g.fill(); pon(corona(['#a81ad0', '#ff7ae8', '#ffffff'], 7, 2, 8), r * 1.75, t * 3, 1); }); pon(anillo(['#a81ad0', '#ff9af0', '#ffffff'], 7, 9), R * (.4 + .75 * u), -s, k); fogonazo(R, f, '220,70,255');
    },
    // Naruto modo Baryon: chakra que se consume, remolino de fuego y burbujas que suben
    baryon(R, f, s, t) {
      const k = 1 - es(.45, 1, f), u = sal(f * 1.7); pon(rafaga(['#7a1004', '#f0441a', '#ffa04a', '#fff0c8'], 3, 1.9, .1, 19), R * (.4 + .6 * u), s + f * 1.8, k); pon(anillo(['#f0441a', '#ffb060', '#fff6e0'], 4, 11), R * (.4 + .7 * u), s, k * .8); vuelan(pocos() ? 9 : 20, s, t, .8, 360, (i, x, y, v) => con(.85 * (1 - v), () => { const g = ctx, r = (3 + 8 * sd(i)) * (1 - v * .4), Y = y - 50 * v; g.fillStyle = i % 3 ? '#ff7a2e' : '#ffd08a'; g.beginPath(); g.arc(x, Y, r, 0, T); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - r * .3, Y - r * .3, r * .28, 0, T); g.fill(); })); fogonazo(R * .8, f, '255,120,40');
    },
  };
  // Cell: ki amarillo verdoso que se hincha y revienta como una membrana
  F.celula = (R, f, s, t) => { const k = 1 - es(.45, 1, f), u = sal(f * 1.6); pon(rafaga(['#5a6a08', '#c8d21a', '#fff27a', '#ffffff'], 4, .5, .12, 25), R * (.42 + .62 * u), s + f * .4, k); pon(anillo(['#8aa81a', '#e8f05a', '#ffffff'], 3, 13), R * (.35 + .8 * u), s, k); fogonazo(R, f, '255,235,90'); };
  // ------------------------------------------------------------------ entradas de las formas (Q)
  const lento = f => 1 - es(.55, 1, f);
  const { V, letras, sombra } = Nuevas;
  // Ant-Man crece: su silueta en rojo cada vez más grande, partículas Pym y la huella de los dos pies hundida en el suelo
  V.angrande = {
    s(z, t, f) { const k = lento(f), g = ctx; g.rotate(z.a); for (const m of [-1, 1]) lugar(6, m * 40, 0, sat(f * 9), () => { con(.85 * k, () => { g.fillStyle = 'rgba(24,14,12,.75)'; g.beginPath(); g.ellipse(8, 0, 40, 22, 0, 0, T); g.ellipse(-34, 0, 19, 17, 0, 0, T); g.fill(); g.strokeStyle = 'rgba(255,226,196,.4)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(9, 2, 42, 24, 0, .2, PI - .2); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-18 + i * 13, -15); g.lineTo(-14 + i * 13, 15); g.stroke(); } }); }); },
    a(z, t, f) { const k = lento(f); con(k, () => { for (let i = 0; i < 5; i++) { const v = sat(f * 2.2 - i * .16); if (v <= 0 || v >= 1) continue; con(.5 * (1 - v), () => TA.ficha('antman', 0, 0, z.a, .5 + 2.6 * v, {}, t)); } }); pon(anillo(['#c81e1e', '#ff7a6a', '#ffe6dc'], 6, 21), z.r * (.25 + .85 * sal(f * 1.6)), z.seed, k * .8); vuelan(pocos() ? 14 : 34, z.seed, t, z.life, 560, (i, x, y, v) => con(1 - v, () => { ctx.fillStyle = i % 3 ? '#ff5a4a' : '#ffffff'; ctx.beginPath(); ctx.arc(x, y, (1 + 4 * v) * (.6 + sd(i)), 0, T); ctx.fill(); })); polvo(z.r * .75, z.seed, t, z.life, '#c4a48c'); }
  };
  // golpe de gigante contra el suelo: polvo y losas que saltan
  V.anpisa = { s(z, t, f) { Nuevas.grietas(z.r * .62, z.seed, sal(f * 6) * (1 - f), 0); }, a(z, t, f) { pon(anillo(['#a8806a', '#e8cdb4', '#fff6ea'], 9, 22), z.r * (.4 + .65 * sal(f * 1.8)), z.seed, .75 * (1 - f)); polvo(z.r * .7, z.seed, t, z.life, '#c4a48c'); vuelan(8, z.seed, t, z.life, 330, (i, x, y, v) => { sombra(x, y + 4, 7, 4, .3 * (1 - v)); lugar(x, y - 46 * sin(PI * v), i + v * 8, 1 - .5 * v, () => { ctx.fillStyle = i % 2 ? '#8d7a6c' : '#b09a88'; ctx.beginPath(); for (let j = 0; j < 5; j++) ctx.lineTo(cos(j * 1.26) * (7 + 3 * sd(i + j)), sin(j * 1.26) * (7 + 3 * sd(i + j))); ctx.fill(); }); }); } };
  // Rogue: la fuerza de todos los de alrededor acude a ella en hebras y vuelve a salir en tres colores
  V.rgtodos = {
    a(z, t, f) {
      const C = [['#ffb03a', '#fff2c8'], ['#7ae08a', '#e2ffe4'], ['#a8ecff', '#ffffff']], h = sat(f / .34), v = sat((f - .3) / .7), k = lento(v), n = pocos() ? 9 : 15; if (h < 1) for (let i = 0; i < n; i++) { const a = T * i / n + z.seed, c = C[i % 3], p = []; for (let j = 0; j <= 9; j++) { const u = j / 9, d = z.r * (1 - h) * u + z.r * .3 * u, b = a + 1.7 * (1 - u) * (1 - h * .3); p.push(cos(b) * d, sin(b) * d); } con(sat(h * 5), () => { cinta(p, u => 10 * u * (1 - u * .4) + 1, c[0]); cinta(p, u => 4 * u * (1 - u * .4) + .6, c[1]); }); luz(p[18], p[19], 20, '255,255,255', .8 * (1 - h)); }
      if (v > 0) { const u = sal(v * 1.7); for (let i = 0; i < 3; i++) con(k, () => { luna(z.r * (.25 + .75 * u) - i * 13 * (1 - v), z.seed + i * 2.1 + v * 2.4, z.seed + i * 2.1 + v * 2.4 + 2, 26 * (1 - v) + 2, C[i][0]); luna(z.r * (.25 + .75 * u) - i * 13 * (1 - v), z.seed + i * 2.1 + v * 2.4 + .3, z.seed + i * 2.1 + v * 2.4 + 1.8, 10 * (1 - v) + 1, C[i][1]); }); luz(0, 0, z.r, '122,224,138', .6 * k * (1 - v)); fogonazo(z.r * .7, v, '122,224,138'); for (let i = 0; i < 9; i++) { const a = T * i / 9 + z.seed, d = z.r * (.3 + .75 * u), l = 26 * (1 - v); con(k, () => trazo([cos(a) * d, sin(a) * d, cos(a) * (d + l), sin(a) * (d + l)], 3.4, C[i % 3][1])); } }
    }
  };
  // Stan: la caja de herramientas se abre y salen todas volando en corro sobre un plano azul
  const METAL = ['#6d7686', '#c3ccd8', '#f2f6fb'], util = [
    () => { const g = ctx; g.fillStyle = '#9a5a2a'; g.strokeStyle = N; g.lineWidth = 2; g.beginPath(); g.roundRect(-20, -3.2, 28, 6.4, 3); g.fill(); g.stroke(); g.fillStyle = METAL[1]; g.beginPath(); g.moveTo(6, -13); g.lineTo(17, -13); g.lineTo(17, 13); g.lineTo(6, 9); g.closePath(); g.fill(); g.stroke(); g.fillStyle = METAL[2]; g.fillRect(8, -11, 3, 18); },
    () => { const g = ctx; g.fillStyle = METAL[1]; g.strokeStyle = N; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 24; i++) { const a = T * i / 24, r = i % 2 ? 13 : 17; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = METAL[0]; g.beginPath(); g.arc(0, 0, 5, 0, T); g.fill(); g.stroke(); },
    () => { const g = ctx; g.fillStyle = METAL[1]; g.strokeStyle = N; g.lineWidth = 2; g.beginPath(); g.roundRect(-19, -3.4, 28, 6.8, 3); g.fill(); g.stroke(); g.beginPath(); g.arc(13, 0, 9, .7, T - .7); g.lineTo(11, 0); g.closePath(); g.fill(); g.stroke(); },
    () => { const g = ctx; g.fillStyle = '#e8b02a'; g.strokeStyle = N; g.lineWidth = 2; g.beginPath(); g.roundRect(-20, -6, 17, 12, 4); g.fill(); g.stroke(); g.fillStyle = METAL[1]; g.beginPath(); g.moveTo(-3, -4); g.lineTo(20, 0); g.lineTo(-3, 4); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1.3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 5, -3.4 + i * .7); g.lineTo(3 + i * 5, 2.8 - i * .6); g.stroke(); } },
  ];
  V.sttaller = {
    s(z, t, f) { const k = lento(f), R = z.r * sal(f * 3), g = ctx; con(.62 * k, () => { g.save(); g.beginPath(); g.arc(0, 0, R, 0, T); g.clip(); g.fillStyle = '#1d4f9a'; g.fillRect(-R, -R, R * 2, R * 2); g.strokeStyle = 'rgba(190,220,255,.5)'; g.lineWidth = 1; g.beginPath(); for (let i = -9; i <= 9; i++) { g.moveTo(i * 26, -R); g.lineTo(i * 26, R); g.moveTo(-R, i * 26); g.lineTo(R, i * 26); } g.stroke(); g.strokeStyle = '#eaf4ff'; g.lineWidth = 2; g.setLineDash([9, 6]); aro(g, 0, 0, R * .62); g.setLineDash([]); g.restore(); }); con(k, () => { g.strokeStyle = '#eaf4ff'; g.lineWidth = 3; aro(g, 0, 0, R); }); },
    a(z, t, f) { const k = 1 - es(.7, 1, f), n = 12, u = sal(f * 1.7); for (let i = 0; i < n; i++) { const a = T * i / n + z.seed + f * 1.5, d = z.r * (.1 + .82 * u) * (i % 2 ? 1 : .72); con(k, () => { sombra(cos(a) * d, sin(a) * d + 14, 14, 7, .25); lugar(cos(a) * d, sin(a) * d - 30 * sin(PI * min(1, f * 1.4)), a + t * 13 * (i % 2 ? 1 : -1), 1.15, util[i % 4]); }); } chispas(26, z.seed, t, .5, 640, '#ffcf6a'); fogonazo(z.r * .6, f, '255,190,90'); }
  };
  // Cartman: luna llena, tres zarpazos en el suelo y ojos que se encienden en la oscuridad
  V.crluna = {
    s(z, t, f) { const k = lento(f), R = z.r * sal(f * 2.4), g = ctx; con(.75 * k, () => { charco(R, z.seed, t, 'rgba(16,14,34,.78)'); }); con(k, () => { luz(0, 0, R * 1.1, '190,200,255', .35); for (let i = -1; i < 2; i++) { const p = curva(-R * .62 + i * 14, -R * .66 + i * 44, 20 * i, i * 46 - 10, R * .62 + i * 8, R * .42 + i * 50, 12), v = sal(sat(f * 4 - (i + 1) * .16)), m = max(4, floor(13 * v) * 2); cinta(p.slice(0, m), u => 24 * sin(PI * min(1, u * .94 + .04)), '#07060f', 'rgba(214,222,255,.8)', 2); } }); },
    a(z, t, f) { const k = lento(f), g = ctx; for (let i = 0; i < 9; i++) { const a = T * (i + .3) / 9 + z.seed, d = z.r * (.72 + .2 * sd(i)), v = sat(f * 5 - i * .22), c = abs(sin(t * 2 + i * 3)) < .06 ? .1 : 1; con(k * v, () => { for (const m of [-1, 1]) { luz(cos(a) * d + m * 6, sin(a) * d, 11, '255,220,90', .7); g.fillStyle = '#ffe680'; g.beginPath(); g.ellipse(cos(a) * d + m * 6, sin(a) * d, 3.6, 3 * c, 0, 0, T); g.fill(); g.fillStyle = '#1a1020'; g.fillRect(cos(a) * d + m * 6 - .7, sin(a) * d - 2.4 * c, 1.4, 4.8 * c); } }); } }
  };
  // Kenny: la capa da una vuelta entera y se queda en el aire una interrogación verde
  V.knmisterio = {
    s(z, t, f) { con(.7 * lento(f), () => charco(z.r * sal(f * 2.4), z.seed, t, 'rgba(22,14,46,.8)', 'rgba(130,100,230,.7)', 3)); },
    a(z, t, f) { const k = lento(f), u = sal(f * 2), g = ctx; for (let i = 0; i < 5; i++) { const a = z.seed + f * 8 - i * .5, p = []; for (let j = 0; j <= 10; j++) { const v = j / 10, b = a - 1.5 * v, d = 18 + z.r * .74 * u * v ** .8; p.push(cos(b) * d, sin(b) * d); } con(k * (1 - i * .14), () => cinta(p, v => (54 - i * 4) * sin(PI * min(1, v * .82 + .1)) * (1 - f * .5), ['#1c1140', '#2c1b62', '#3c2784', '#4c34a4', '#5e44c4'][i])); }
      con(k * sat(f * 5 - .5), () => lugar(0, -64 - 12 * sal(f * 2), .08 * sin(t * 6), 1, () => { luz(0, 0, 70, '120,240,110', .7); letras('?', 0, 0, 62, '#8df06a', '#0f2a10', 0); })); }
  };
  // EVA-01 desatado: el campo AT se rompe en hexágonos que salen despedidos y el rugido corre por dentro
  V.e1rugido = {
    s(z, t, f) { Nuevas.grietas(z.r * .7, z.seed, sal(f * 5) * lento(f), '#ff5a2a', lento(f)); },
    a(z, t, f) { const k = lento(f), g = ctx, hex = (x, y, r, a) => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + cos(a + i * PI / 3) * r, y + sin(a + i * PI / 3) * r); g.closePath(); }; for (let i = 0; i < 4; i++) { const v = sat(f * 1.7 - i * .14); if (v <= 0 || v >= 1) continue; con(.8 * (1 - v), () => { g.strokeStyle = i % 2 ? '#ff6a2a' : '#ffb45a'; g.lineWidth = 13 * (1 - v) + 1.5; g.lineJoin = 'round'; hex(0, 0, z.r * (.2 + .9 * sal(v)), i * .1); g.stroke(); g.strokeStyle = '#fff1d8'; g.lineWidth = 3 * (1 - v) + .6; g.stroke(); }); }
      pon(rafaga(['#2a0a4a', '#6a2ac8', '#b6ff4a'], 4, .6, .24, 23), z.r * (.4 + .5 * sal(f * 1.6)), z.seed + f, k * .9); vuelan(pocos() ? 8 : 18, z.seed, t, z.life, 560, (i, x, y, v) => con(1 - v, () => { g.fillStyle = 'rgba(255,150,60,.5)'; g.strokeStyle = '#ffd9a0'; g.lineWidth = 1.6; hex(x, y, (12 - 6 * v) * (.6 + .6 * sd(i)), i + v * 6); g.fill(); g.stroke(); })); fogonazo(z.r * .7, f, '255,120,50'); }
  };
  return { llama, tex, pon, rafaga, anillo, corona, sol, previoSol, fuego, corro, haces, fogonazo, con, tono, lut, fb, vn, F };
})();
