'use strict';
// =============================================================== luz y ondas comunes (beta)
// Sobre arena, nieve o hierba clara, los destellos grandes sumaban blanco hasta quemar la pantalla y tapaban al personaje, y las ondas eran
// circunferencias de un trazo. Aquí se arregla para todos a la vez, sin tocar cada personaje:
//   · en el lienzo del juego, 'lighter' se dibuja en trama ('screen'): los destellos se funden y no se queman
//   · un destello grande (rkGlowSpr, o cualquier lienzo con ._luz = color) lleva debajo un cuerpo de su color y pierde el centro blanco
//   · Luces.onda(x, y, r, grosor, color, alfa): frente de energía con el borde vivo y la cola deshilachada hacia dentro
//   · aro(g, x, y, r): sustituye a «beginPath + arc + stroke»: si es una circunferencia de luz grande sale como onda; si no, el trazo de siempre
const Luces = (() => {
  const { min, max, floor, sin, cos, atan2, hypot, PI } = Math, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, P2 = CanvasRenderingContext2D.prototype;
  // ------------------------------------------------------------------ colores
  const LEE = new Map();
  function lee(c) {   // «r,g,b», «#rrggbb», «rgb()», «rgba()» → [r, g, b, a]
    let v = LEE.get(c); if (v) return v; if (LEE.size > 600) LEE.clear(); const s = String(c);
    if (s[0] === '#') { const h = s.length < 6 ? s.slice(1).split('').map(q => q + q).join('') : s.slice(1); v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); v.push(h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1); }
    else { const n = (s.match(/[\d.]+/g) || [255, 255, 255]).map(Number); v = [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; }
    LEE.set(c, v); return v;
  }
  const palido = v => min(v[0], v[1], v[2]) > 190;
  function hondo(v) {   // el mismo tono, más vivo y algo más oscuro
    const M = max(v[0], v[1], v[2]), m = min(v[0], v[1], v[2]), s = M ? (M - m) / M : 0; if (s < .12) return v.slice(0, 3).map(q => q * .72 | 0);
    const s2 = min(1, s * 1.5 + .22), M2 = M * .86; return [0, 1, 2].map(i => Math.round(M2 * (1 - s2 * (M - v[i]) / (M - m))));
  }
  const red = v => v.slice(0, 3).map(q => min(255, Math.round(q / 12) * 12));   // redondeado para compartir dibujos

  // ------------------------------------------------------------------ destellos con cuerpo
  const DISCO = new Map();
  function disco(k, col, pasos) { k += col; let c = DISCO.get(k); if (c) return c; if (DISCO.size > 160) DISCO.clear(); c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [f, a] of pasos) q.addColorStop(f, `rgba(${col},${a})`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); DISCO.set(k, c); return c; }
  const cuerpo = v => disco('c', hondo(v).join(), [[0, .74], [.25, .7], [.48, .46], [.7, .19], [.87, .05], [1, 0]]), suave = v => disco('s', red(v).map(q => q + (255 - q) * .22 | 0).join(), [[0, .9], [.2, .7], [.5, .28], [.75, .08], [1, 0]]);
  const modoN = Object.getOwnPropertyDescriptor(P2, 'globalCompositeOperation'), modoP = Motor.on ? Object.getOwnPropertyDescriptor(Object.getPrototypeOf(mainCtx), 'globalCompositeOperation') : modoN, pinta = mainCtx.drawImage;   // el lienzo del juego puede ser el del motor propio (motor.js)
  const modo = { get: { call: c => (c === mainCtx ? modoP : modoN).get.call(c) }, set: { call: (c, v) => (c === mainCtx ? modoP : modoN).set.call(c, v) } };
  // 'suma' = sumar de verdad (la ulti del Rey Hielo, que es la referencia y se queda como estaba)
  const pone = trama => ({ configurable: true, enumerable: true, get() { return modo.get.call(this); }, set(v) { modo.set.call(this, v === 'suma' ? 'lighter' : trama && v === 'lighter' ? 'screen' : v); } });
  Object.defineProperty(P2, 'globalCompositeOperation', pone(false)); Object.defineProperty(mainCtx, 'globalCompositeOperation', pone(true));
  mainCtx.drawImage = function (im, x, y, w, h) {
    if (im._luz === undefined || arguments.length !== 5 || w < 120 || modo.get.call(this) !== 'screen') return pinta.apply(this, arguments);
    const k = sat((w - 120) / 170), a = this.globalAlpha, v = lee(im._luz);
    if (k < 1) { this.globalAlpha = a * (1 - k); pinta.call(this, im, x, y, w, h); }
    if (palido(v)) { this.globalAlpha = a * k * .4; pinta.call(this, im, x, y, w, h); }
    else { modo.set.call(this, 'source-over'); this.globalAlpha = a * k * .5; pinta.call(this, cuerpo(v), x, y, w, h); modo.set.call(this, 'screen'); this.globalAlpha = a * k * .85; pinta.call(this, suave(v), x, y, w, h); }
    this.globalAlpha = a;
  };

  // ------------------------------------------------------------------ ondas
  const H = (x, y, s) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = H(i, j, s), q = H(i + 1, j, s), r = H(i, j + 1, s), w = H(i + 1, j + 1, s); return p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b; };
  const S = MOBILE ? 256 : 384, BORDE = .94, CLASE = [[.16, 8, .003], [.28, 8, .006], [.42, 7, .011]], MASC = [], ONDAS = new Map();   // [largo de la cola, finura, cuánto se rompe el borde]
  function mascara(c) {   // tono y alfa de cada píxel, una vez por clase
    if (MASC[c]) return MASC[c]; const [cola, n, rot] = CLASE[c], T = new Uint8Array(S * S), A = new Uint8Array(S * S);
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) {
      const X = (x + .5) / S * 2 - 1, Y = (y + .5) / S * 2 - 1, d = hypot(X, Y); if (d > .999 || d < BORDE - cola - rot * 2) continue;
      const a = atan2(Y, X), C = cos(a), Z = sin(a), q = vn(C * n + 9, Z * n + 9, c), p = vn(C * n * 3 + 40, Z * n * 3 + 40, c + 3), h = vn(C * n * 9 + 90, Z * n * 9 + 90, c + 5), e = BORDE + (q - .5) * rot * 2, u = (e - d) / cola;   // u: 0 en el frente, 1 al final de la cola
      if (u < 0) { const k = sat(1 + (e - d) * S * .3); A[i] = 255 * k; T[i] = 235 * k; continue; }
      const l = .16 + 1.1 * (p * .6 + h * .4) ** 2.2; if (u > l) continue; const k = 1 - u / l, b = sat(1 - u * (c ? 6.5 : 5)); A[i] = 255 * min(1, k * (.42 + .5 * h * h) + b * .75); T[i] = 255 * sat(b * 1.25 + .25 + (h - .4) * .8 - u * .5);   // hebras que se quedan atrás, cada una con su largo
    }
    return MASC[c] = [T, A];
  }
  function textura(c, v) {
    const col = red(v), k = c + '|' + col; let t = ONDAS.get(k); if (t) return t; if (ONDAS.size > 48) ONDAS.delete(ONDAS.keys().next().value);
    const [T, A] = mascara(c), h = hondo(v), l = col.map(q => q + (255 - q) * .8), L = new Uint8ClampedArray(768); for (let i = 0; i < 256; i++) { const u = i / 255; for (let j = 0; j < 3; j++) L[i * 3 + j] = u < .5 ? h[j] + (col[j] - h[j]) * u * 2 : col[j] + (l[j] - col[j]) * (u * 2 - 1); }
    t = document.createElement('canvas'); t.width = t.height = S; const g = t.getContext('2d'), I = g.createImageData(S, S), d = I.data; for (let i = 0; i < T.length; i++) if (A[i]) { const j = i * 4, q = T[i] * 3; d[j] = L[q]; d[j + 1] = L[q + 1]; d[j + 2] = L[q + 2]; d[j + 3] = A[i]; }
    g.putImageData(I, 0, 0); ONDAS.set(k, t); return t;
  }
  const HUECO = [.56, .46, .36];   // medio lado del cuadrado vacío del centro: no se copia
  function onda(x, y, r, w, color, al, giro) {
    if (r < 1 || !(al > .03)) return; if (OPT.fx === 'bajo' || r > 460) return trazo(x, y, r, w, color, al); const v = lee(color), c = w < 4 ? 0 : w < 11 ? 1 : 2; if (!ONDAS.has(c + '|' + red(v)) && !Fogon.cabe()) { Fogon.cola('onda' + c + red(v), () => { textura(c, v); }, true); return trazo(x, y, r, w, color, al); } const R = r / BORDE, g = ctx, a = g.globalAlpha, m = modo.get.call(g);
    if (m !== 'source-over') g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * min(1, al * v[3]) * (palido(v) ? .7 : .95); const t = Fogon.mide(() => textura(c, v)), h = HUECO[c], q = (1 - h) / 2 * S, m2 = h * S, A = (1 - h) * R, B = 2 * h * R;
    const M = g.getTransform(); g.translate(x, y); if (giro) g.rotate(giro);
    if (r < 70) g.drawImage(t, -R, -R, R * 2, R * 2); else { g.drawImage(t, 0, 0, S, q, -R, -R, 2 * R, A); g.drawImage(t, 0, S - q, S, q, -R, R - A, 2 * R, A); g.drawImage(t, 0, q, q, m2, -R, A - R, A, B); g.drawImage(t, S - q, q, q, m2, R - A, A - R, A, B); }
    g.setTransform(M);
    g.globalAlpha = a; if (m !== 'source-over') modo.set.call(g, m);
  }
  function trazo(x, y, r, w, color, al) {   // la versión barata: dos trazos
    const g = ctx, a = g.globalAlpha, v = lee(color), A = a * min(1, al * v[3]); g.beginPath(); g.arc(x, y, r, 0, PI * 2);
    g.strokeStyle = `rgb(${red(v)})`; g.globalAlpha = A * .5; g.lineWidth = max(3, w); g.stroke(); g.strokeStyle = '#fff'; g.globalAlpha = A * .8; g.lineWidth = max(1, w * .3); g.stroke(); g.globalAlpha = a;
  }
  addEventListener('load', () => setTimeout(() => [0, 1, 2].forEach(mascara), 300));   // se calculan mientras se ve la portada
  function aro(g, x, y, r) {
    g.beginPath(); g.arc(x, y, max(0, r), 0, PI * 2);   // el camino se deja puesto: hay quien lo vuelve a trazar
    if (g !== mainCtx || r < 46 || r > 460 || OPT.fx === 'bajo' || modo.get.call(g) !== 'screen' || typeof g.strokeStyle !== 'string' || g.getLineDash().length) { g.stroke(); return; }
    onda(x, y, r, g.lineWidth, g.strokeStyle, 1);
  }
  return { onda, aro, hondo: c => hondo(lee(c)), lee };
})();
const aro = Luces.aro;
