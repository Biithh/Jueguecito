'use strict';
// =============================================================== giro de la cabeza (beta)
// Las fichas de ChatGPT de las tandas nuevas (fichas-tanda*.js) se dibujaron con la cara mirando hacia arriba, a la cámara. Aquí NO se
// redibujan: se toma su propia cabeza, se trata como una bola y se inclina hacia delante (hacia +Y), así la cara mira al frente y se ve
// más coronilla. La silueta no cambia: sigue igual de redonda. Lo que sale de la bola (picos del pelo, cuernos, orejas) se queda donde estaba.
//   Giro.cabeza(id, fn)   → dibuja fn() con la cabeza de «id» inclinada (la llaman las fichas; ver herramientas/retoques-fichas.py)
//   G[id] = [grados, radio, centro x, centro y]   lo que no está usa BASE
const Giro = (() => {
  const { sin, cos, asin, sqrt, max, min, abs, hypot, PI } = Math, TAU = PI * 2, BASE = [20, 17.4, 0, 0], RASGO = .7;
  const G = {}, pon = (v, ids) => { for (const i of ids.split(' ')) G[i] = v; };
  let on = null;   // { a, r, x, y, k } de la cabeza que se está dibujando
  // Pecho: lo que se dibuja del cuerpo por debajo de la barbilla se recoge y se estrecha hacia abajo, para que no parezca una barriga.
  //   Giro.ficha(id, fn) → dibuja la ficha entera con el pecho recogido.   PECHO[id] = [desde, alto, estrecha]; 0 = se deja como está
  const PECHO = {}, NORMAL = [3, .8, .46], pecho = (v, ids) => { for (const i of ids.split(' ')) PECHO[i] = v; };
  const lado = (x, y) => on.p && y > on.p[0] ? x * (1 - on.p[2] * min(1, (y - on.p[0]) / 18)) : x;
  const centro = (x0, x1) => x0 * x1 <= 0 || min(abs(x0), abs(x1)) < 9.5;   // toca el centro: es pecho; lo de los lados son brazos
  // un punto de la bola, girado: el ángulo crece más en el centro y nada en el borde, para que el contorno no se mueva
  function lleva(x, y) {
    if (on.p) return y > on.p[0] ? on.p[0] + (y - on.p[0]) * on.p[1] : y;
    const u = x - on.x, v = y - on.y, q = on.r * on.r - u * u; if (q <= 1e-3 || v * v >= q) return y; const R = sqrt(q), f = asin(v / R);
    return on.y + R * sin(f + on.a * cos(f));
  }
  const cache = new Map(), N = v => v.toFixed(2);
  // pasa un trazo «M0 0Q…» a puntos, los gira y lo devuelve como Path2D (se guarda: cada trazo se calcula una vez)
  function trazo(d) {
    const t = String(d).match(/[a-zA-Z]|-?(?:\d*\.)?\d+(?:e-?\d+)?/g) || [], S = []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0, was = '', s = null; const n = () => +t[i++];
    const L = (a, b) => { const m = max(1, Math.ceil(hypot(a - x, b - y) / 1.6)), x0 = x, y0 = y; for (let j = 1; j <= m; j++) s.push([x0 + (a - x0) * j / m, y0 + (b - y0) * j / m]); x = a; y = b; };
    const B = (a, b, e, f, u, v) => { const x0 = x, y0 = y, m = max(4, Math.ceil((hypot(a - x, b - y) + hypot(e - a, f - b) + hypot(u - e, v - f)) / 1.8)); for (let j = 1; j <= m; j++) { const k = j / m, h = 1 - k; s.push([h * h * h * x0 + 3 * h * h * k * a + 3 * h * k * k * e + k * k * k * u, h * h * h * y0 + 3 * h * h * k * b + 3 * h * k * k * f + k * k * k * v]); } cx = e; cy = f; x = u; y = v; };
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) c = t[i++]; const r = c >= 'a', k = c.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0;
      if (k === 'Z') { if (s && hypot(sx - x, sy - y) > .01) L(sx, sy); if (s) s.z = 1; x = sx; y = sy; }
      else if (k === 'M') { x = sx = ox + n(); y = sy = oy + n(); S.push(s = [[x, y]]); c = r ? 'l' : 'L'; }
      else if (!s) { i++; }
      else if (k === 'L') L(ox + n(), oy + n()); else if (k === 'H') L(ox + n(), y); else if (k === 'V') L(x, oy + n());
      else if (k === 'Q' || k === 'T') { let a, b; if (k === 'Q') { a = ox + n(); b = oy + n(); } else { const p = was === 'Q' || was === 'T'; a = p ? 2 * x - cx : x; b = p ? 2 * y - cy : y; } const u = ox + n(), v = oy + n(), x0 = x, y0 = y; B(x0 + (a - x0) * 2 / 3, y0 + (b - y0) * 2 / 3, u + (a - u) * 2 / 3, v + (b - v) * 2 / 3, u, v); cx = a; cy = b; }
      else if (k === 'C' || k === 'S') { let a, b; if (k === 'C') { a = ox + n(); b = oy + n(); } else { const p = was === 'C' || was === 'S'; a = p ? 2 * x - cx : x; b = p ? 2 * y - cy : y; } B(a, b, ox + n(), oy + n(), ox + n(), oy + n()); }
      else if (k === 'A') { const p = new Array(5).fill(0).map(n), u = ox + n(), v = oy + n(); arco(p, u, v); } else i++;
      was = k;
    }
    function arco([rx, ry, rot, big, sw], u, v) {
      const f = rot * PI / 180, C = cos(f), Q = sin(f), a = (x - u) / 2, b = (y - v) / 2, p = C * a + Q * b, q = C * b - Q * a; let k = p * p / rx / rx + q * q / ry / ry; if (k > 1) { rx *= sqrt(k); ry *= sqrt(k); }
      k = sqrt(max(0, (rx * rx * ry * ry - rx * rx * q * q - ry * ry * p * p) / (rx * rx * q * q + ry * ry * p * p))) * (big === sw ? -1 : 1); const ex = k * rx * q / ry, ey = -k * ry * p / rx, mx = C * ex - Q * ey + (x + u) / 2, my = Q * ex + C * ey + (y + v) / 2;
      const a0 = Math.atan2((q - ey) / ry, (p - ex) / rx); let da = Math.atan2((-q - ey) / ry, (-p - ex) / rx) - a0; if (sw && da < 0) da += TAU; if (!sw && da > 0) da -= TAU; const m = max(4, Math.ceil(abs(da) * max(rx, ry) / 1.6));
      for (let j = 1; j <= m; j++) { const w = a0 + da * j / m; s.push([mx + rx * cos(w) * C - ry * sin(w) * Q, my + rx * cos(w) * Q + ry * sin(w) * C]); } x = u; y = v;
    }
    return S;
  }
  function path(d) {
    const q = on.k + d; let p = cache.get(q); if (p) return p; let o = '';
    for (const s of trazo(d)) {   // un rasgo pequeño (ojo, ceja, boca) baja casi entero, sin aplastarse; lo grande sigue la curva de la bola
      let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const [x, y] of s) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } const h = y1 - y0, m = (y0 + y1) / 2;
      if (on.p) { const M = centro(x0, x1), chico = h < 9 && x1 - x0 < 15, c = (x0 + x1) / 2, dx = lado(c, m) - c, dy = lleva(c, m) - m; s.forEach(([x, y], j) => { o += (j ? 'L' : 'M') + (M ? chico ? N(x + dx) + ' ' + N(y + dy) : N(lado(x, y)) + ' ' + N(lleva(x, y)) : N(x) + ' ' + N(y)); }); if (s.z) o += 'Z'; continue; }
      const f = h < 9 && x1 - x0 < 17 && hypot(max(abs(x0 - on.x), abs(x1 - on.x)), max(abs(y0 - on.y), abs(y1 - on.y))) < on.r - .8 ? RASGO : 0;
      s.forEach(([x, y], j) => { let v = lleva(x, y); if (f) v += (lleva(x, m) + y - m - v) * f; o += (j ? 'L' : 'M') + N(x) + ' ' + N(v); }); if (s.z) o += 'Z';
    }
    p = new Path2D(o); if (cache.size > 6000) cache.clear(); cache.set(q, p); return p;
  }
  const pinta = (g, c, b, w) => { if (c) { g.fillStyle = c; g.fill(); } if (b) { g.lineWidth = w; g.strokeStyle = b; g.stroke(); } };
  // óvalos: los pequeños (ojos, joyas) se mueven sin deformarse; los grandes se giran punto a punto
  function oval(g, x, y, u, v, c, b, w, a) {
    u = max(.001, u); v = max(.001, v); g.beginPath(); if (on.p && !centro(x - u, x + u)) { g.ellipse(x, y, u, v, a || 0, 0, TAU); pinta(g, c, b, w); return; }
    if (max(u, v) < 5.2) g.ellipse(lado(x, y), lleva(x, y), u, v, a || 0, 0, TAU);
    else { const C = cos(a || 0), S = sin(a || 0); for (let i = 0; i < 40; i++) { const f = i / 40 * TAU, p = u * cos(f), q = v * sin(f), X = x + p * C - q * S, y0 = y + p * S + q * C, X1 = lado(X, y0), Y = lleva(X, y0); i ? g.lineTo(X1, Y) : g.moveTo(X1, Y); } g.closePath(); }
    pinta(g, c, b, w);
  }
  const recto = (x, u) => on.p && !centro(x, u);
  function linea(g, x, y, u, v, c, w) { const m = max(1, Math.ceil(hypot(u - x, v - y) / 2)), R = recto(x, u); g.beginPath(); for (let j = 0; j <= m; j++) { const X = x + (u - x) * j / m, q = y + (v - y) * j / m, a = R ? X : lado(X, q), b = R ? q : lleva(X, q); j ? g.lineTo(a, b) : g.moveTo(a, b); } pinta(g, null, c, w); }
  function curva(g, x, y, u, v, h, k, c, w) { const R = recto(x, h); g.beginPath(); for (let j = 0; j <= 10; j++) { const f = j / 10, e = 1 - f, X = e * e * x + 2 * e * f * u + f * f * h, q = e * e * y + 2 * e * f * v + f * f * k, a = R ? X : lado(X, q), b = R ? q : lleva(X, q); j ? g.lineTo(a, b) : g.moveTo(a, b); } pinta(g, null, c, w); }
  // una pieza suelta de la cabeza (cuerno, joya, oreja…): se mueve entera a su sitio y por dentro no se deforma
  function pieza(g, x, y, k, a, fn, ky) {
    if (on.p) {   // en el cuerpo: un emblema del pecho sube con él; brazos, capas y armas se quedan igual
      const todo = abs(x) < 1 && abs(y) < 3.6 && abs(k - 1) < .3 && on.n < 2, antes = on; g.save(); const c = !todo && abs(x) < 9.6 && y > 9 || !todo && abs(x) < 3.5 && y > 7; g.translate(c ? lado(x, y) : x, c ? lleva(x, y) : y); if (a) g.rotate(a); g.scale(k, ky); if (todo) on.n++; else on = null; try { fn(); } finally { on = antes; if (todo) on.n--; g.restore(); }
      return;
    }
    const cerca = hypot(x - on.x, y - on.y) < 1.6 && abs(k - 1) < .2, antes = on; g.save(); g.translate(x, cerca ? y : lleva(x, y)); if (a) g.rotate(a); g.scale(k, ky); if (!cerca) on = null;
    try { fn(); } finally { on = antes; g.restore(); }
  }
  function cabeza(id, fn) {
    const v = G[id] || BASE, antes = on; if (!v[0] || Giro.no) return fn(); on = { a: v[0] * PI / 180, r: v[1] || BASE[1], x: v[2] || 0, y: v[3] || 0, k: v.join() + '|' }; try { return fn(); } finally { on = antes; }
  }
  pon([18, 14, 0, 4], 'vcaliz'); pon([22, 16, 0, -2], 'zenyatta'); pon([15], 'mabel'); pon([14], 'mabelpelo');
  function ficha(id, fn) {
    const v = PECHO[id] ?? NORMAL; if (!v || Giro.no) return fn(); const antes = on; on = { p: v, n: 0, k: 'p' + v.join() + '|' }; try { return fn(); } finally { on = antes; }
  }
  pecho(0, 'cartman gengar metaknight walle eva optimus tomjerry agallas profesorx vmechaghi charizard aku zenyatta');
  let lienzo = null;
  // emblema del pecho (la S, la estrella…): se dibuja antes que la cabeza, en su sitio y a la medida del pecho recogido
  function insignia(x, y, k, fn) { const antes = on, g = lienzo; on = null; g.save(); g.translate(x, y); g.scale(k, k); try { fn(); } finally { on = antes; g.restore(); } }
  pecho([3, .92, .42], 'vcapidigno vinjustice vreverse raven spawn pain vdoomdios vmark1 homelander sailormoon');
  // todas las fichas de las tandas pasan por aquí, las dibuje quien las dibuje (variantes.js, después de cargarlas)
  function viste() { for (const id in Fichas) { const f = Fichas[id]; if (f.giro) continue; Fichas[id] = (c, t, o) => { const v = lienzo; lienzo = c; try { return ficha(id, () => f(c, t, o)); } finally { lienzo = v; } }; Fichas[id].giro = 1; } }
  return { ficha, viste, insignia, PECHO, NORMAL, get on() { return on; }, G, pon, BASE, cabeza, path, oval, linea, curva, pieza, lleva, no: false };
})();
