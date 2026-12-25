'use strict';
// =============================================================== trazador propio: las líneas salen como rellenos (25-12-2026)
// En Chromium, trazar en la gráfica una línea de más de dos puntos (stroke) obliga a repasar la pantalla ENTERA, por pequeña que sea: con 80 líneas por fotograma ni la mejor
// tarjeta llega. Rellenar una forma (fill) no cuesta casi nada. Aquí, en el lienzo del juego, cada stroke() calcula el contorno de la línea (grosor, uniones y puntas) y lo rellena.
// No hay que hacer nada especial al dibujar: ctx.stroke() y ctx.stroke(new Path2D(…)) funcionan como siempre. Los Path2D guardan su contorno y la segunda vez sale gratis.
//   Trazador.on = false   vuelve al trazado del navegador (para comparar)
const Trazador = (() => {
  const g = mainCtx, P = CanvasRenderingContext2D.prototype, Nat = window.Path2D, { hypot, abs, min, max, ceil, acos, atan2, cos, sin, sqrt, PI, tan } = Math, T2 = PI * 2, GRANDE = 420, M = { on: !!(P.stroke && Nat), n: 0, nat: 0 };
  const nStroke = P.stroke, nFill = P.fill, nTr = P.getTransform;
  // ---- lo que se ha ido trazando, como lista de números: 0 mover · 1 línea · 2 cuadrática · 3 cúbica · 4 elipse (x, y, rx, ry, giro, a0, a1, al revés) · 5 cerrar · 6 no se sabe hacer
  let R = [], marca = 0, t0 = 0;
  const mete = (L, op, a, b, c, d, e, f, h, i) => { if (op === 0 || op === 1) L.push(op, a, b); else if (op === 2) L.push(2, a, b, c, d); else if (op === 3) L.push(3, a, b, c, d, e, f); else if (op === 4) L.push(4, a, b, c, d, e, f, h, i ? 1 : 0); else L.push(op); };
  const rr = (L, x, y, w, h, r) => { let a, b, c, d; if (Array.isArray(r)) [a, b, c, d] = r.length === 1 ? [r[0], r[0], r[0], r[0]] : r.length === 2 ? [r[0], r[1], r[0], r[1]] : r.length === 3 ? [r[0], r[1], r[2], r[1]] : r; else a = b = c = d = r || 0; if (typeof a !== 'number' || w < 0 || h < 0) { L.push(6); return; } const k = min(1, w / max(1e-6, a + b), w / max(1e-6, c + d), h / max(1e-6, a + d), h / max(1e-6, b + c)); a *= k; b *= k; c *= k; d *= k; mete(L, 0, x + a, y); mete(L, 1, x + w - b, y); if (b) mete(L, 4, x + w - b, y + b, b, b, 0, -PI / 2, 0); mete(L, 1, x + w, y + h - c); if (c) mete(L, 4, x + w - c, y + h - c, c, c, 0, 0, PI / 2); mete(L, 1, x + d, y + h); if (d) mete(L, 4, x + d, y + h - d, d, d, 0, PI / 2, PI); mete(L, 1, x, y + a); if (a) mete(L, 4, x + a, y + a, a, a, 0, PI, PI * 1.5); L.push(5); mete(L, 0, x, y); };
  const OPS = {
    moveTo: (L, x, y) => mete(L, 0, x, y), lineTo: (L, x, y) => mete(L, 1, x, y), quadraticCurveTo: (L, a, b, c, d) => mete(L, 2, a, b, c, d), bezierCurveTo: (L, a, b, c, d, e, f) => mete(L, 3, a, b, c, d, e, f),
    arc: (L, x, y, r, a, b, s) => mete(L, 4, x, y, r, r, 0, a, b, s), ellipse: (L, x, y, rx, ry, q, a, b, s) => mete(L, 4, x, y, rx, ry, q, a, b, s), closePath: L => L.push(5),
    rect: (L, x, y, w, h) => { mete(L, 0, x, y); mete(L, 1, x + w, y); mete(L, 1, x + w, y + h); mete(L, 1, x, y + h); L.push(5); }, roundRect: rr, arcTo: L => L.push(6),
  };
  if (!Motor.on) for (const k in OPS) { const f = P[k], h = OPS[k]; if (!f) continue; g[k] = function (a, b, c, d, e, i, j, l) { if (!R.length) t0 = marca; else if (t0 !== marca) R.push(6); if (R.length < 4000) h(R, a, b, c, d, e, i, j, l); return f.apply(this, arguments); }; }
  if (!Motor.on) g.beginPath = function () { R = []; P.beginPath.call(this); };
  if (!Motor.on) for (const k of ['restore', 'translate', 'rotate', 'scale', 'transform', 'setTransform', 'resetTransform']) { const f = P[k]; if (f) g[k] = function () { marca++; return f.apply(this, arguments); }; }   // si el lienzo se mueve a media línea, la hace el navegador
  // ---- Path2D que recuerda lo que lleva dentro
  class Camino extends Nat { constructor(q) { super(q === undefined ? '' : q); this._r = typeof q === 'string' ? null : q instanceof Camino ? lista(q).slice() : q ? [6] : []; this._s = typeof q === 'string' ? q : ''; } addPath(q, m) { lista(this).push(7, lista(q) || [], m ? { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e, f: m.f } : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }); return super.addPath(q, m); } }
  for (const k in OPS) { const f = Nat.prototype[k], h = OPS[k]; if (f) Camino.prototype[k] = function (...a) { h(lista(this), ...a); return f.apply(this, a); }; }
  const lista = c => c._r || (c._r = c._s === undefined ? [] : lee(c._s)); M.lista = lista; if (M.on) window.Path2D = Camino;
  function lee(s) {   // «M10 20 Q…» → la misma lista
    const L = [], re = /([a-zA-Z])|(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/gi, K = []; let m; while ((m = re.exec(s))) K.push(m[1] || m[2]); let i = 0, c = '', x = 0, y = 0, X = 0, Y = 0, px = 0, py = 0, ant = ''; const n = () => +K[i++];
    while (i < K.length) { if (/[a-z]/i.test(K[i])) c = K[i++]; else if (!c) return [6]; const r = c === c.toLowerCase(), C = c.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0;
      if (C === 'Z') { L.push(5); x = X; y = Y; ant = C; if (i < K.length && !/[a-z]/i.test(K[i])) return [6]; continue; }
      if (C === 'M') { x = ox + n(); y = oy + n(); X = x; Y = y; mete(L, 0, x, y); c = r ? 'l' : 'L'; } else if (C === 'L') { x = ox + n(); y = oy + n(); mete(L, 1, x, y); } else if (C === 'H') { x = ox + n(); mete(L, 1, x, y); } else if (C === 'V') { y = oy + n(); mete(L, 1, x, y); }
      else if (C === 'Q') { px = ox + n(); py = oy + n(); x = ox + n(); y = oy + n(); mete(L, 2, px, py, x, y); } else if (C === 'T') { px = ant === 'Q' || ant === 'T' ? 2 * x - px : x; py = ant === 'Q' || ant === 'T' ? 2 * y - py : y; x = ox + n(); y = oy + n(); mete(L, 2, px, py, x, y); }
      else if (C === 'C') { const a = ox + n(), b = oy + n(); px = ox + n(); py = oy + n(); x = ox + n(); y = oy + n(); mete(L, 3, a, b, px, py, x, y); } else if (C === 'S') { const v = ant === 'C' || ant === 'S', a = v ? 2 * x - px : x, b = v ? 2 * y - py : y; px = ox + n(); py = oy + n(); x = ox + n(); y = oy + n(); mete(L, 3, a, b, px, py, x, y); }
      else if (C === 'A') { let u = abs(n()), v = abs(n()); const q = n() * PI / 180, gr = n(), se = n(), X2 = ox + n(), Y2 = oy + n(), c2 = cos(q), z = sin(q), dx = (x - X2) / 2, dy = (y - Y2) / 2, a = c2 * dx + z * dy, b = c2 * dy - z * dx; if (!u || !v) mete(L, 1, X2, Y2); else { const l = a * a / (u * u) + b * b / (v * v); if (l > 1) { u *= sqrt(l); v *= sqrt(l); } const k = (gr === se ? -1 : 1) * sqrt(max(0, (u * u * v * v - u * u * b * b - v * v * a * a) / (u * u * b * b + v * v * a * a))), e = k * u * b / v, f = -k * v * a / u, t1 = atan2((b - f) / v, (a - e) / u), t2 = atan2((-b - f) / v, (-a - e) / u); mete(L, 4, c2 * e - z * f + (x + X2) / 2, z * e + c2 * f + (y + Y2) / 2, u, v, q, t1, t2, !se); } x = X2; y = Y2; }
      else return [6];
      ant = C; if (x !== x || y !== y) return [6]; }
    return L;
  }
  // ---- de la lista a tramos rectos. S = [{ x: [], y: [], c: cerrado }]; esc: píxeles por unidad
  let S = [], bx0, by0, bx1, by1;
  function aplana(L, esc) {
    S = []; bx0 = by0 = 1e9; bx1 = by1 = -1e9; let s = null, sx = 0, sy = 0, cx = 0, cy = 0, hay = false; const pon = (x, y) => { if (!(x > -1e7 && x < 1e7 && y > -1e7 && y < 1e7)) { bx1 = NaN; return; } const n = s.x.length; if (n && abs(s.x[n - 1] - x) < 1e-6 && abs(s.y[n - 1] - y) < 1e-6) { s.p = 1; return; } s.x.push(x); s.y.push(y); if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }, abre = (x, y) => { s = { x: [], y: [], c: false, p: 0 }; S.push(s); sx = x; sy = y; pon(x, y); hay = true; };
    for (let i = 0; i < L.length;) { const o = L[i++]; if (o === 0) { cx = L[i++]; cy = L[i++]; s = null; sx = cx; sy = cy; hay = true; } else if (o === 1) { const x = L[i++], y = L[i++]; if (!hay) { abre(x, y); } else { if (!s) abre(cx, cy); pon(x, y); } cx = x; cy = y; }
      else if (o === 2) { const a = L[i++], b = L[i++], x = L[i++], y = L[i++]; if (!hay) { cx = a; cy = b; } if (!s) abre(cx, cy); const d = hypot(cx - 2 * a + x, cy - 2 * b + y), n = min(28, max(2, ceil(sqrt(d * esc * 1.25)))); for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; pon(u * u * cx + 2 * u * t * a + t * t * x, u * u * cy + 2 * u * t * b + t * t * y); } cx = x; cy = y; }
      else if (o === 3) { const a = L[i++], b = L[i++], c = L[i++], d = L[i++], x = L[i++], y = L[i++]; if (!hay) { cx = a; cy = b; } if (!s) abre(cx, cy); const q = max(hypot(cx - 2 * a + c, cy - 2 * b + d), hypot(a - 2 * c + x, b - 2 * d + y)), n = min(40, max(3, ceil(sqrt(q * esc * 3.75)))); for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; pon(A * cx + B * a + C * c + D * x, A * cy + B * b + C * d + D * y); } cx = x; cy = y; }
      else if (o === 4) { const x = L[i++], y = L[i++], rx = L[i++], ry = L[i++], q = L[i++], a0 = L[i++], a1 = L[i++], al = L[i++]; let w = al ? a0 - a1 : a1 - a0; const lleno = w >= T2 - 1e-9 || w < -6.28 && w > -6.29 && Math.fround(Math.fround(max(a0, a1)) - Math.fround(min(a0, a1))) >= Math.fround(T2);   /* la vuelta exacta al revés también es un círculo entero, como en el navegador */ w = lleno ? T2 : ((w % T2) + T2) % T2; if (al) w = -w; const r = max(rx, ry) * esc, n = min(72, max(3, ceil(abs(w) / (2 * acos(max(.2, 1 - .12 / max(r, .13))))))), c = cos(q), z = sin(q); for (let k = 0; k <= n; k++) { const e = a0 + w * k / n, u = rx * cos(e), v = ry * sin(e), X = x + u * c - v * z, Y = y + u * z + v * c; if (!k) { if (hay) { if (!s) abre(cx, cy); pon(X, Y); } else abre(X, Y); } else pon(X, Y); cx = X; cy = Y; } if (lleno) s.v = 1; }
      else if (o === 5) { if (s) { s.c = true; cx = sx; cy = sy; s = null; } } else return false; }
    for (const q of S) { const n = q.x.length; if (n > 2 && abs(q.x[0] - q.x[n - 1]) < 1e-3 && abs(q.y[0] - q.y[n - 1]) < 1e-3 && (q.c || q.v)) { q.x.pop(); q.y.pop(); q.c = true; } } return bx1 === bx1;
  }
  // ---- contorno de esos tramos con grosor 2h: todas las piezas giran hacia el mismo lado, así al rellenar se funden en una sola forma
  function contorno(h, join, cap, lim) {
    const o = new Nat();
    for (const q of S) { const X = q.x, Y = q.y, n = X.length; if (n === 1) { if (cap === 'round' && q.p) { o.moveTo(X[0] + h, Y[0]); o.arc(X[0], Y[0], h, 0, T2); o.closePath(); } continue; } const m = q.c ? n : n - 1; if (m < 1) continue; let pu = 0, pv = 0, fu = 0, fv = 0;
      for (let i = 0; i < m; i++) { const j = (i + 1) % n; let ax = X[i], ay = Y[i], x = X[j], y = Y[j], u = x - ax, v = y - ay; const d = hypot(u, v) || 1; u /= d; v /= d; if (i) une(o, ax, ay, pu, pv, u, v, h, join, lim); else { fu = u; fv = v; } pu = u; pv = v;
        if (!q.c && cap === 'square') { if (!i) { ax -= u * h; ay -= v * h; } if (i === m - 1) { x += u * h; y += v * h; } } const a = -v * h, b = u * h; o.moveTo(ax - a, ay - b); o.lineTo(x - a, y - b); o.lineTo(x + a, y + b); o.lineTo(ax + a, ay + b); o.closePath(); }
      if (q.c) une(o, X[0], Y[0], pu, pv, fu, fv, h, join, lim); else if (cap === 'round') for (const i of [0, n - 1]) { o.moveTo(X[i] + h, Y[i]); o.arc(X[i], Y[i], h, 0, T2); o.closePath(); } } return o;
  }
  function une(o, x, y, u1, v1, u2, v2, h, join, lim) {   // la cuña de fuera de una esquina
    const cr = u1 * v2 - v1 * u2, dt = u1 * u2 + v1 * v2; if (abs(cr) < 1e-4 && dt > 0) return; const s = cr > 0 ? -1 : 1, ax = -v1 * h * s, ay = u1 * h * s, bx = -v2 * h * s, by = u2 * h * s;
    if (dt < .9 && join === 'round') { o.moveTo(x + h, y); o.arc(x, y, h, 0, T2); o.closePath(); return; } o.moveTo(x, y); let mx = 0, my = 0; const pico = dt > .9 || join === 'miter' && 2 / (1 + dt) <= lim * lim; if (pico) { const k = 1 / (1 + dt); mx = (ax + bx) * k; my = (ay + by) * k; }
    if (s < 0) { o.lineTo(x + ax, y + ay); if (pico) o.lineTo(x + mx, y + my); o.lineTo(x + bx, y + by); } else { o.lineTo(x + bx, y + by); if (pico) o.lineTo(x + mx, y + my); o.lineTo(x + ax, y + ay); } o.closePath();
  }
  // un solo arco (aros, círculos…): anillo exacto, sin tramos
  function anillo(L, h, cap) {
    if (L[0] !== 4 || L.length !== 9 && !(L.length === 10 && L[9] === 5) || L[3] !== L[4] || L[3] <= h || !(L[3] < 1e6)) return null; const [, x, y, r, , q, A, B, al] = L; let a = A + q, w = al ? A - B : B - A; const todo = w >= T2 - 1e-9 || w < -6.28 && w > -6.29 && Math.fround(Math.fround(max(A, B)) - Math.fround(min(A, B))) >= Math.fround(T2); if (L.length === 10 && !todo) return null; const o = new Nat();
    if (todo) { o.arc(x, y, r + h, 0, T2); o.closePath(); o.moveTo(x + r - h, y); o.arc(x, y, r - h, 0, T2, true); o.closePath(); return o; } if (cap === 'square') return null; w = ((w % T2) + T2) % T2; if (al) a -= w; const b = a + w; o.arc(x, y, r + h, a, b); o.arc(x, y, r - h, b, a, true); o.closePath(); if (cap === 'round') for (const e of [a, b]) { const X = x + r * cos(e), Y = y + r * sin(e); o.moveTo(X + h, Y); o.arc(X, Y, h, 0, T2); o.closePath(); } return o;
  }
  function calcula(L, lw, join, cap, lim, esc) {   // → contorno, o null si es mejor que lo trace el navegador
    if (!L.length || L[L.length - 1] === 6) return null; if (L.length === 6 && L[0] === 0 && L[3] === 1) return null;   // una recta suelta ya es barata
    if (L[0] === 4 && L.length < 11) { if (2 * (max(L[3], L[4]) + lw) * esc > 2 * GRANDE) return null; const a = anillo(L, lw / 2, cap); if (a) return a; }
    for (let i = 0; i < L.length;) { const o = L[i]; if (o > 5) return null; i += o < 2 ? 3 : o === 2 ? 5 : o === 3 ? 7 : o === 4 ? 9 : 1; }
    if (!aplana(L, esc) || max(bx1 - bx0, by1 - by0) * esc > GRANDE) return null; return contorno(lw / 2, join, cap, lim);
  }
  const guardados = new WeakMap();
  if (!Motor.on) g.stroke = function (c) {
    if (!M.on) return c ? nStroke.call(g, c) : nStroke.call(g); const L = c ? c instanceof Camino ? lista(c) : null : t0 === marca ? R : null; if (!L || L.length > 1600 || g.getLineDash().length) { M.nat++; return c ? nStroke.call(g, c) : nStroke.call(g); }
    const m = nTr.call(g), esc = sqrt(abs(m.a * m.d - m.b * m.c)), lw = g.lineWidth; let o; if (!(esc > 0) || lw * esc < .9) { M.nat++; return c ? nStroke.call(g, c) : nStroke.call(g); }
    if (c) { let G = guardados.get(c); if (!G) guardados.set(c, G = new Map()); const k = lw + g.lineJoin + g.lineCap + g.miterLimit + '|' + ceil(Math.log2(esc) * 2) + '|' + L.length; o = G.get(k); if (o === undefined) { if (G.size > 10) G.clear(); o = calcula(L, lw, g.lineJoin, g.lineCap, g.miterLimit, esc); G.set(k, o); } } else o = calcula(L, lw, g.lineJoin, g.lineCap, g.miterLimit, esc);
    if (!o) { M.nat++; return c ? nStroke.call(g, c) : nStroke.call(g); } M.n++; const f = g.fillStyle; g.fillStyle = g.strokeStyle; nFill.call(g, o); g.fillStyle = f;
  };
  return M;
})();
