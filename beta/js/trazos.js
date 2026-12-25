'use strict';
// =============================================================== trazo y mancha comunes de los efectos (beta)
// Muchas técnicas rellenaban su zona con un círculo de color liso y la remataban con una circunferencia de compás. Aquí se cambia para todas a la vez,
// solo mientras se pintan los efectos (ni fichas, ni enemigos, ni HUD, ni la ulti del Rey Hielo):
//   · un círculo o una elipse grande y translúcida se pinta como mancha: borde vivo e irregular, vetas por dentro y el mismo tamaño
//   · un cono de color liso se pinta como un haz: más vivo en la boca, vetas a lo largo y lados que se deshacen
//   · una circunferencia o un arco fino se pinta como pincelada: se engorda y se afina, y acaba en punta
// Los tamaños no cambian: donde se ve el borde es donde hace efecto.
const Trazos = (() => {
  const { min, max, floor, sin, cos, atan2, hypot, abs, PI, ceil } = Math, T = PI * 2, g = mainCtx, PR = {}, sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
  let on = false, n = 0, otro = 0, cx = 0, cy = 0, rx = 0, ry = 0, ro = 0, a0 = 0, a1 = 0, con = 0, mx = 0, my = 0;   // camino en curso: cuántos arcos lleva y si tiene algo más
  // ------------------------------------------------------------------ manchas
  const S = MOBILE ? 192 : 288, B = .88, M = [];   // B: dónde cae el borde dentro del lienzo
  const H = (x, y, s) => { let k = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177)) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, s) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = H(i, j, s), q = H(i + 1, j, s), r = H(i, j + 1, s), w = H(i + 1, j + 1, s); return p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b; };
  const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  function hace(k) {   // k 0-2: mancha de luz o de color; 3: sombra blanda. Devuelve [alfa, brillo]
    const A = lienzo(), L = lienzo(), ga = A.getContext('2d'), gl = L.getContext('2d'), I = ga.createImageData(S, S), J = gl.createImageData(S, S);
    for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) {
      const X = (x + .5) / S * 2 - 1, Y = (y + .5) / S * 2 - 1, d = hypot(X, Y); if (d > .995) continue; const a = atan2(Y, X), C = cos(a), Z = sin(a);
      if (k === 3) { const e = B + (vn(C * 3 + 9, Z * 3 + 9, 5) - .5) * .06; I.data[i + 3] = 255 * .8 * sat((e + .06 - d) / .3) ** .8; continue; }
      const e = B + (vn(C * 2.6 + 9, Z * 2.6 + 9, k) - .5) * .05 + (vn(C * 9 + 30, Z * 9 + 30, k + 4) - .5) * .035, u = e - d; if (u < -.02) continue;
      const tw = d * 1.6 + k, wx = X * cos(tw) - Y * sin(tw), wy = X * sin(tw) + Y * cos(tw), q = vn(wx * 3.2 + 20, wy * 3.2 + 20, k + 7), h = vn(wx * 8 + 50 + q * 2, wy * 8 + 50, k + 9);   // vetas que giran hacia dentro
      const orla = Math.exp(-(max(0, u) / .075) * (1.1 + vn(C * 14 + 60, Z * 14 + 60, k + 11))), vena = sat(1 - abs(q - .5) * 9) * .5 + sat(h - .55) * .7, corte = sat((u + .02) / .025);
      I.data[i] = I.data[i + 1] = I.data[i + 2] = 255; I.data[i + 3] = 255 * corte * min(1, .34 + .2 * q + .62 * orla + .16 * vena + .1 * d * d);
      J.data[i] = J.data[i + 1] = J.data[i + 2] = 255; J.data[i + 3] = 255 * corte * min(1, orla * .62 + vena * .3);
    }
    ga.putImageData(I, 0, 0); gl.putImageData(J, 0, 0); return [A, L];
  }
  addEventListener('load', () => { for (let k = 0; k < 4; k++) setTimeout(() => { M[k] = hace(k); }, 500 + k * 90); });
  const tintes = new Map();
  function tinte(k, v) {
    const r = v[0] >> 4 << 4, q = v[1] >> 4 << 4, b = v[2] >> 4 << 4, key = k + '|' + r + ',' + q + ',' + b; let c = tintes.get(key); if (c) return c;
    if (tintes.size > 60) tintes.delete(tintes.keys().next().value); c = lienzo(); const h = c.getContext('2d'); h.drawImage(M[k][0], 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`; h.fillRect(0, 0, S, S);
    if (k < 3) { h.globalCompositeOperation = 'source-atop'; h.globalAlpha = .6; h.drawImage(M[k][1], 0, 0); }
    tintes.set(key, c); return c;
  }
  const escala = c => { const m = c.getTransform(); return hypot(m.a, m.b) / (DPR * ZOOM); };
  function mancha(x, y, a, b, rot, v, al) {   // al: la opacidad que tenía el relleno liso
    const osc = max(v[0], v[1], v[2]) < 70, k = osc ? 3 : (v[0] + v[1] * 3 + v[2] * 7 | 0) % 3; if (!M[k]) return false;
    const c = tinte(k, v), q = g.globalAlpha; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (a !== b) g.scale(1, b / a); if (!osc) g.rotate(game ? game.t * (k === 1 ? -.16 : .13) : 0);
    g.globalAlpha = min(1, al * (osc ? 1.15 : 1.75)); const R = a / B; g.drawImage(c, -R, -R, R * 2, R * 2); g.restore(); g.globalAlpha = q; return true;
  }
  // vetas y canto iluminado para un charco o una mancha ya rellena (el camino sigue puesto): x, y, r en las unidades de quien llama
  function vetas(c, x, y, r, al, giro) { if (!M[0] || OPT.fx === 'bajo') return; const q = c.globalAlpha, R = r / B * 1.04; c.save(); PR.clip.call(c); c.translate(x, y); c.rotate(giro || 0); c.globalAlpha = q * al; c.drawImage(M[floor(abs(r)) % 3][1], -R, -R, R * 2, R * 2); c.restore(); c.globalAlpha = q; }
  // ------------------------------------------------------------------ conos: la boca a la izquierda, el alcance en el borde vivo de la derecha
  const AB = [.14, .28, .48, .75, 1.05, 1.3], K = [], CS = MOBILE ? 160 : 256;
  function haceCono(k) {
    const h0 = AB[k], c = document.createElement('canvas'), alto = ceil(CS * 2 * sin(h0) * 1.06); c.width = CS; c.height = alto; const q = c.getContext('2d'), I = q.createImageData(CS, alto);
    for (let y = 0, i = 0; y < alto; y++) for (let x = 0; x < CS; x++, i += 4) {
      const X = (x + .5) / CS, Y = (y + .5 - alto / 2) / CS, d = hypot(X, Y), a = atan2(Y, X) / h0; if (d > .995 || abs(a) > 1) continue;
      const t = a * h0 * 11 + 40, v1 = vn(t, d * 1.6 + k, 21), v2 = vn(t * 2.7, d * 3.5 + 9, 23), lado = sat((1 - abs(a) + (v2 - .5) * .16) / .3), fin = sat((.985 + (v1 - .5) * .05 - d) / .05), orla = Math.exp(-max(0, .96 - d) / .035) * .45;
      I.data[i] = I.data[i + 1] = I.data[i + 2] = 255; I.data[i + 3] = 255 * min(1, lado * lado * (3 - 2 * lado) * fin * ((.3 + .7 * (1 - d) ** 1.3) * (.62 + .5 * v1) + sat(v2 - .52) * .55 * (1 - d * .5) + orla * (.4 + v1)));
    }
    q.putImageData(I, 0, 0); return c;
  }
  addEventListener('load', () => { for (let k = 0; k < AB.length; k++) setTimeout(() => { K[k] = haceCono(k); }, 900 + k * 70); });
  // boca en x, y; a: hacia dónde; h: media abertura; R: alcance; v: [r, g, b]; al: opacidad que tendría liso
  function cono(x, y, a, h, R, v, al, c) {
    c = c || g; h = abs(h); let k = 0; while (k < AB.length - 1 && abs(AB[k + 1] - h) < abs(AB[k] - h)) k++; if (!K[k]) return false;
    const r = v[0] >> 4 << 4, u = v[1] >> 4 << 4, b = v[2] >> 4 << 4, key = 'c' + k + '|' + r + ',' + u + ',' + b; let t = tintes.get(key);
    if (!t) { if (tintes.size > 60) tintes.delete(tintes.keys().next().value); t = document.createElement('canvas'); t.width = K[k].width; t.height = K[k].height; const q = t.getContext('2d'); q.drawImage(K[k], 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${v[0] | 0},${v[1] | 0},${v[2] | 0})`; q.fillRect(0, 0, t.width, t.height); tintes.set(key, t); }
    const q = c.globalAlpha, H2 = R * t.height / CS * sin(min(h, 1.5)) / sin(AB[k]); c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = min(1, al * 1.7); c.drawImage(t, 0, -H2 / 2, R, H2); c.restore(); c.globalAlpha = q; return true;
  }
  // ------------------------------------------------------------------ pinceladas
  const N = 60, CO = [], SI = [], GR = []; for (let i = 0; i <= N; i++) { const a = T * i / N; CO.push(cos(a)); SI.push(sin(a)); const p = (a * 3 / T) % 1; GR.push(.22 + 1.35 * sin(PI * p) ** .75 * (.8 + .2 * sin(a * 5))); }   // tres pinceladas seguidas: gordas en medio, finas al empalmar
  function aroPincel(w) {   // sobre el camino ya medido
    const h = w * .72; g.save(); g.translate(cx, cy); if (ro) g.rotate(ro); if (rx !== ry) g.scale(1, ry / rx); g.rotate((game ? game.t * .35 : 0) + (rx > 0 ? 0 : 1)); PR.beginPath.call(g);
    for (let i = 0; i <= N; i++) { const r = rx + h * GR[i]; PR.lineTo.call(g, CO[i] * r, SI[i] * r); } PR.closePath.call(g); for (let i = N; i >= 0; i--) { const r = max(0, rx - h * GR[i]); i === N ? PR.moveTo.call(g, CO[i] * r, SI[i] * r) : PR.lineTo.call(g, CO[i] * r, SI[i] * r); }
    const f = g.fillStyle; g.fillStyle = g.strokeStyle; PR.fill.call(g); g.fillStyle = f; g.restore();
  }
  function arcoPincel(w) {
    const L = a1 - a0, m = max(6, min(36, ceil(abs(L) * rx / 13))), h = w * .7; g.save(); g.translate(cx, cy); if (ro) g.rotate(ro); if (rx !== ry) g.scale(1, ry / rx); PR.beginPath.call(g);
    for (let i = 0; i <= m; i++) { const u = i / m, a = a0 + L * u, r = rx + h * sin(PI * u) ** .65; PR.lineTo.call(g, cos(a) * r, sin(a) * r); } for (let i = m - 1; i > 0; i--) { const u = i / m, a = a0 + L * u, r = rx - h * sin(PI * u) ** .65; PR.lineTo.call(g, cos(a) * r, sin(a) * r); }
    PR.closePath.call(g); const f = g.fillStyle; g.fillStyle = g.strokeStyle; PR.fill.call(g); g.fillStyle = f; g.restore();
  }
  const rehace = () => { PR.beginPath.call(g); PR.ellipse.call(g, cx, cy, rx, ry, ro, a0, a1); };   // el camino se deja como estaba: hay quien lo vuelve a usar
  // ------------------------------------------------------------------ enganche: se pone al empezar los efectos y se quita al acabar
  for (const k of ['beginPath', 'closePath', 'arc', 'ellipse', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'clip', 'fill', 'stroke']) { const suya = g[k], nat = CanvasRenderingContext2D.prototype[k]; PR[k] = function () { return (this === g ? suya : nat).apply(this, arguments); }; }   // las que hubiera puestas (motor.js, trazador.js); un lienzo suelto usa las del navegador
  const PRO = Object.fromEntries(['beginPath', 'arc', 'ellipse', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'fill', 'stroke'].map(k => [k, Object.prototype.hasOwnProperty.call(g, k) ? g[k] : null]));
  const W = {
    beginPath() { n = otro = con = 0; PR.beginPath.call(this); },
    arc(x, y, r, a, b, c) { n++; cx = x; cy = y; rx = ry = r; ro = 0; let q = b - a; if (c) { q = q <= -T ? -T : (q % T); if (q > 0) q -= T; } else if (q >= T) q = T; else if (q < 0) q = (q % T) + T; a0 = a; a1 = a + q; PR.arc.call(this, x, y, r, a, b, !!c); },
    ellipse(x, y, r, s, o, a, b, c) { n++; cx = x; cy = y; rx = r; ry = s; ro = o; a0 = a; a1 = b; if (c || abs(b - a) < T - .01) otro = 1; PR.ellipse.call(this, x, y, r, s, o, a, b, !!c); },
    moveTo(x, y) { con = !otro && !n ? 1 : 0; mx = x; my = y; otro = 1; PR.moveTo.call(this, x, y); }, lineTo(x, y) { if (!n || hypot(x - mx, y - my) > 14) con = 0; otro = 1; PR.lineTo.call(this, x, y); },
    quadraticCurveTo(a, b, x, y) { otro = 1; PR.quadraticCurveTo.call(this, a, b, x, y); }, bezierCurveTo(a, b, c, d, x, y) { otro = 1; PR.bezierCurveTo.call(this, a, b, c, d, x, y); }, rect(x, y, w, h) { otro = 1; PR.rect.call(this, x, y, w, h); },
    fill(p, q) {
      if (p !== undefined) return typeof p === 'string' ? PR.fill.call(this, p) : PR.fill.call(this, p, q === undefined ? 'nonzero' : q);
      if (n === 1 && !otro && rx > 12 && ry > 3 && abs(a1 - a0) > T - .02) { const f = this.fillStyle; if (typeof f === 'string') { const s = escala(this) * rx; if (s > 46 && s < 1100) { const v = Luces.lee(f), al = v[3] * this.globalAlpha; if (al > .035 && al < .62 && mancha(cx, cy, rx, ry, ro, v, al)) { rehace(); return; } } } }
      if (con && n === 1 && typeof this.fillStyle === 'string') { const e = abs(a1 - a0), s = escala(this) * rx; if (e > .16 && e < 2.75 && s > 60 && hypot(mx - cx, my - cy) < rx * .14 + 3) { const v = Luces.lee(this.fillStyle), al = v[3] * this.globalAlpha; if (al > .03 && al < .62 && max(v[0], v[1], v[2]) > 60 && cono(cx, cy, (a0 + a1) / 2, e / 2, rx, v, al, this)) return; } }
      PR.fill.call(this);
    },
    stroke(p) {
      if (p !== undefined) return PR.stroke.call(this, p);
      if (n === 1 && !otro && rx > 8 && ry > 4 && typeof this.strokeStyle === 'string') { const k = escala(this), s = k * rx, w = this.lineWidth; if (s > 30 && s < 900 && w * k < 13 && w < rx * .3 && !this.getLineDash().length) { const e = abs(a1 - a0); if (e > T - .02) { if (s > 44) { aroPincel(w); rehace(); return; } } else if (e > .25) { arcoPincel(w); rehace(); return; } } }
      PR.stroke.call(this);
    },
  };
  function abre() { if (on || OPT.fx === 'bajo' || !M[3] || zones.some(z => z.type === 'ragestorm')) return; on = true; n = 2; for (const k in W) g[k] = W[k]; }
  function cierra() { if (!on) return; on = false; for (const k in W) if (PRO[k]) g[k] = PRO[k]; else delete g[k]; }
  return { abre, cierra, mancha, vetas, cono, M };
})();
