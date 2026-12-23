'use strict';
// Lo que deja un rayo en el suelo (beta). Antes era una raya oscura y recta debajo de cada rayo.
//  · Donde el rayo se queda quieto se abre un surco de borde roto con metal o asfalto fundido: al enfriarse se parte en islas y se apaga.
//  · Donde toca al final deja una quemadura con ascuas.  · Si el rayo barre deprisa, casi no marca.
// kfx() (25-kaiju.js) pasa por aquí las marcas de todos los rayos; se dibujan con drawKfx, por debajo de los enemigos.
const Surcos = (() => {
  const { sin, cos, PI, min, max, hypot, atan2, abs, ceil } = Math, T = PI * 2, sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const sd = n => { const v = sin(n * 12.9898 + 4.137) * 43758.5453; return v - Math.floor(v); };
  const PUNTA = { irburn: () => IR_O, mzburn: () => MZ_HOT, gqscorch: o => o.blue ? GQ_CYAN : GQ_RED, sgscorch: () => SG_G };
  const dif = (a, b) => abs(atan2(sin(a - b), cos(a - b)));
  let sem = 1;
  // devuelve la marca si ya se ha ocupado de ella; si no, kfx la guarda como siempre
  function nueva(o) {
    if (PUNTA[o.k]) return punta(o.x, o.y, o.r * 1.25, PUNTA[o.k](o), o.life);
    if (o.k === 'snburn') { o.k = 'melt'; o.x1 = o.x; o.y1 = o.y; o.x2 = o.x + cos(o.a) * o.len; o.y2 = o.y + sin(o.a) * o.len; o.rgb = SN_C; o.w *= .9; o.life = 1.7; o.n = 9; }
    if (o.k === 'scar' && o.arc < .1) { o.k = 'melt'; o.x1 = o.x + cos(o.ang) * 30; o.y1 = o.y + sin(o.ang) * 30; o.x2 = o.x + cos(o.ang) * o.R; o.y2 = o.y + sin(o.ang) * o.R; o.w = 27; }
    if (o.k !== 'melt') return null;
    const L = hypot(o.x2 - o.x1, o.y2 - o.y1), a = atan2(o.y2 - o.y1, o.x2 - o.x1);
    if (L < 130) return punta(o.x2, o.y2, o.w * .8, o.rgb, o.life);   // rastro de quien corre ardiendo
    const x0 = o.x1 + cos(a) * 34, y0 = o.y1 + sin(a) * 34, l = L - 34;
    for (let i = KFX.length - 1; i >= 0; i--) { const m = KFX[i]; if (m.k !== 'surco' || m.rgb !== o.rgb || abs(m.w - o.w) > 14 || hypot(m.x - x0, m.y - y0) > (o.w < 10 ? 7 : 34) || dif(m.a, a) > .055) continue; m.n++; m.t = 0; if (abs(m.L - l) > 26) { m.L = l; m.p = null; } return m; }
    return guarda({ k: 'surco', x: x0, y: y0, a, L: l, w: max(11, min(34, o.w)), rgb: o.rgb, life: max(1.5, o.life * 1.25), n: o.n || 1, seed: sem = (sem * 7 + 3) % 997 });
  }
  function punta(x, y, r, rgb, life) {
    r = max(9, min(46, r)); for (let i = KFX.length - 1, v = 0; i >= 0 && v < 40; i--) { const m = KFX[i]; if (m.k !== 'ascua') continue; v++; if (m.rgb === rgb && hypot(m.x - x, m.y - y) < max(m.r, r) * .85) { m.t = min(m.t, m.life * .12); m.r = max(m.r, min(r, m.r + 1)); return m; } }
    return guarda({ k: 'ascua', x, y, r, rgb, life: max(1.4, life), seed: sem = (sem * 7 + 3) % 997 });
  }
  function guarda(o) { if (KFX.length >= (OPT.fx === 'bajo' ? 90 : 200)) KFX.shift(); o.t = 0; KFX.push(o); return o; }
  const afila = (u, L) => min(1, u * L / 46 + .22) * min(1, (1 - u) * L / 60 + .15);
  // las siluetas se calculan una vez: borde quemado, zanja y grietas
  function siluetas(o) {
    const n = max(4, ceil(o.L / 17)), s = o.seed, borde = new Path2D(), zanja = new Path2D(), luz = new Path2D(), g = new Path2D();
    const lado = (p, k, j, f) => { for (let q = 0; q <= n; q++) { const i = f > 0 ? q : n - q, u = i / n, y = f * o.w * k * (.3 + .55 * sd(s + i * j + (f > 0 ? 40 : 0))) * afila(u, o.L); q || f < 0 ? p.lineTo(i * o.L / n + (sd(s + i * 5 + f) - .5) * 7, y) : p.moveTo(0, y); } };
    lado(borde, 1.05, 3.1, 1); lado(borde, 1.05, 3.1, -1); borde.closePath(); lado(zanja, .62, 2.3, 1); lado(zanja, .62, 2.3, -1); zanja.closePath();
    for (let i = 0; i <= n; i++) { const u = i / n, y = o.w * .62 * (.3 + .55 * sd(s + i * 2.3 + 40)) * afila(u, o.L), x = i * o.L / n + (sd(s + i * 5 + 1) - .5) * 7; i ? luz.lineTo(x, y) : luz.moveTo(x, y); }
    for (let i = 0; i < o.L / 62; i++) { const x = (i + .2 + .6 * sd(s + i * 9)) * 62, f = i % 2 ? 1 : -1, l = o.w * (.7 + .7 * sd(s + i * 4)); if (x > o.L - 12) break; g.moveTo(x, f * o.w * .3); g.lineTo(x + 6 * f, f * (o.w * .3 + l * .4)); g.lineTo(x - 3, f * (o.w * .3 + l * .7)); g.lineTo(x + 8, f * (o.w * .3 + l)); }
    return { borde, zanja, luz, g, n };
  }
  function dibuja(o, cx, cy) {
    const g = ctx, f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'ascua') { if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) return; return ascua(g, o, f, x, y); }
    const X = x + cos(o.a) * o.L, Y = y + sin(o.a) * o.L; if (max(x, X) < -30 || max(y, Y) < -30 || min(x, X) > VW + 30 || min(y, Y) > VH + 30) return;
    const p = o.p || (o.p = siluetas(o)), fz = min(1, (o.n - 1) / 6), al = fz * min(1, (1 - f) * 2.2); if (al <= .02) return;
    g.save(); g.translate(x, y); g.rotate(o.a); g.lineCap = g.lineJoin = 'round';
    g.globalAlpha = .5 * al; g.fillStyle = '#1c1310'; g.fill(p.borde); g.strokeStyle = '#120b0a'; g.lineWidth = 1.8; g.stroke(p.g); g.globalAlpha = .75 * al; g.fillStyle = '#0d0808'; g.fill(p.zanja); g.globalAlpha = .22 * al; g.strokeStyle = '#e8d8c8'; g.lineWidth = 1.3; g.stroke(p.luz);
    const calor = sat(1.12 - f * 1.5); if (calor > 0) {
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 * calor * fz; g.drawImage(rkGlowSpr(o.rgb), -o.w, -o.w * 1.5, o.L + o.w * 2, o.w * 3); g.globalCompositeOperation = 'source-over';
      for (const [k, c] of [[1, `rgb(${o.rgb})`], [.5, '#fff6e0']]) {   // lo fundido: gotas unidas que se separan al enfriarse
        g.fillStyle = c; g.globalAlpha = min(1, calor * (k < 1 ? 1.1 : 1.6)) * fz; g.beginPath(); const q = 13, m = Math.floor(o.L / q); for (let i = 1; i < m; i++) { const u = i / m, h = o.w * .36 * k * (.35 + .95 * sd(o.seed + i * 3.7) - f * 1.55) * afila(u, o.L); if (h < .5) continue; const xx = i * q + (sd(o.seed + i) - .5) * 5, yy = (sd(o.seed + i * 6) - .5) * o.w * .14, l = q * (.75 + .5 * k); g.moveTo(xx - l, yy); g.lineTo(xx - l * .3, yy - h); g.lineTo(xx + l * .45, yy - h * .8); g.lineTo(xx + l, yy); g.lineTo(xx + l * .3, yy + h); g.lineTo(xx - l * .45, yy + h * .8); g.closePath(); } g.fill(); }
      if (OPT.fx !== 'bajo') { g.fillStyle = `rgb(${o.rgb})`; for (let i = 0; i < 7; i++) { const u = (o.t * .9 + sd(o.seed + i * 7)) % 1, r = 2.4 * (1 - u); g.globalAlpha = calor * fz * (1 - u); g.beginPath(); const xx = o.L * sd(o.seed + i * 13) + 9 * sin(u * 5 + i), yy = (sd(i) - .5) * o.w - 24 * u * (i % 2 ? 1 : -1); g.moveTo(xx - r, yy); g.lineTo(xx, yy - r); g.lineTo(xx + r, yy); g.lineTo(xx, yy + r); g.fill(); } }
    }
    g.restore();
  }
  function ascua(g, o, f, x, y) {
    const n = 13, r = o.r, al = min(1, (1 - f) * 2.2) * min(1, o.t * 12 + .3); if (!o.p) { const p = new Path2D(), q = new Path2D(); for (let i = 0; i < n; i++) { const a = T * i / n, d = r * (i % 2 ? .95 + .4 * sd(o.seed + i) : .6 + .2 * sd(o.seed + i)); p[i ? 'lineTo' : 'moveTo'](cos(a) * d, sin(a) * d); q[i ? 'lineTo' : 'moveTo'](cos(a) * d * .58, sin(a) * d * .58); } p.closePath(); q.closePath(); o.p = [p, q]; }
    g.save(); g.translate(x, y); g.globalAlpha = .46 * al; g.fillStyle = '#1c1310'; g.fill(o.p[0]); g.globalAlpha = .6 * al; g.fillStyle = '#0d0808'; g.fill(o.p[1]);
    const c = sat(1.1 - f * 1.6); if (c > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * c; g.drawImage(rkGlowSpr(o.rgb), -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); g.globalCompositeOperation = 'source-over'; for (const [k, col] of [[1, `rgb(${o.rgb})`], [.5, '#fff6e0']]) { g.fillStyle = col; g.globalAlpha = min(1, c * 1.5); g.beginPath(); for (let i = 0; i < 6; i++) { const a = T * i / 6 + sd(o.seed + i), d = r * .5 * sd(o.seed + i * 3), h = r * .26 * k * (.5 + .9 * sd(o.seed + i * 5) - f * 1.7); if (h < .5) continue; const X = cos(a) * d, Y = sin(a) * d; g.moveTo(X - h * 1.4, Y); g.lineTo(X - h * .2, Y - h); g.lineTo(X + h * 1.3, Y - h * .2); g.lineTo(X + h * .3, Y + h); g.closePath(); } g.fill(); } }
    g.restore();
  }
  return { nueva, dibuja };
})();
