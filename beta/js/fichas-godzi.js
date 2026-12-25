'use strict';
// =============================================================== mini Godzilla de El Creador, visto desde arriba y articulado (26-12-2026, beta)
// Lo monta El Creador en su ulti de las garras (yo-ultis.js). Cada pieza se dibuja una vez y se guarda; después solo se colocan.
//   Godzi.pinta(o)   en ejes del cuerpo: mira a +X y el (0, 0) es la silla.
//   o: { t segundos, cab [x, y, ángulo] de la cabeza, boca 0-1 abierta, luz 0-1 placas encendidas (de la punta de la cola a la nuca), cola [[x, y]…],
//        pies [[x, y, alto 0-1] izquierdo, derecho], brazos 0-1 abiertos, ojos 0-1 encendidos, jinete fn }
const Godzi = (() => {
  const { sin, cos, PI, min, max, hypot, atan2, floor } = Math, T = PI * 2, { sat, sd, luz } = Nuevas, { hoja } = Variantes, Z = 2.4;
  const K = '#0c0a17', C = { hondo: '#1d2230', osc: '#2b3240', base: '#414b59', claro: '#617082', brillo: '#8b9bad', una: '#f3ead2', unaS: '#b9a98a' };
  const pieza = (k, w, h, fn) => { const c = hoja('gdz' + k, w * Z, h * Z, g => { g.scale(Z, Z); g.translate(w / 2, h / 2); g.lineJoin = g.lineCap = 'round'; fn(g); }); return { c, w, h }; };
  const pon = (p, x, y, a, sx = 1, sy = 1) => { const g = ctx; g.save(); g.translate(x, y); if (a) g.rotate(a); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.drawImage(p.c, -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); };
  // contorno suave que pasa entre los puntos; media figura y su espejo
  function suave(g, P) { const n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let q = m(P[n - 1], P[0]); g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 0; i < n; i++) { q = m(P[i], P[(i + 1) % n]); g.quadraticCurveTo(P[i][0], P[i][1], q[0], q[1]); } g.closePath(); }
  const doble = P => [...P, ...P.slice().reverse().map(([x, y]) => [x, -y])];
  const linea = (g, pts, w, c) => { g.beginPath(); g.moveTo(pts[0], pts[1]); if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  // piel de placas pequeñas, más grandes hacia el lomo; cada una con su canto claro delante
  function piel(g, x0, x1, y0, y1, d, s) {
    let n = s; for (let x = x0, f = 0; x < x1; x += d * .74, f++) for (let y = y0 + (f % 2) * d / 2; y < y1; y += d) { const r = d * (.4 + .12 * sd(++n)), X = x + (sd(n * 3) - .5) * 2.4, Y = y + (sd(n * 7) - .5) * 2.4, l = sd(n * 11); g.globalAlpha = .5; g.fillStyle = C.hondo; g.beginPath(); g.ellipse(X - .9, Y, r, r * .92, 0, 0, T); g.fill(); g.globalAlpha = .3 + .4 * l; g.fillStyle = l > .88 ? C.brillo : l > .45 ? C.claro : C.base; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(X + cos(i * PI / 3 + .5) * r * .92, Y + sin(i * PI / 3 + .5) * r * .8); g.fill(); } g.globalAlpha = 1;
  }
  const lados = (g, r, a = .62) => { const q = g.createLinearGradient(0, -r, 0, r); q.addColorStop(0, `rgba(12,12,26,${a})`); q.addColorStop(.3, 'rgba(12,12,26,0)'); q.addColorStop(.7, 'rgba(12,12,26,0)'); q.addColorStop(1, `rgba(12,12,26,${a})`); g.fillStyle = q; g.fillRect(-200, -r, 400, r * 2); };

  // ------------------------------------------------------------------ piezas
  const CUERPO = doble([[64, 12], [56, 31], [40, 53], [18, 51], [-4, 33], [-26, 33], [-46, 45], [-72, 37], [-90, 23], [-108, 14]]);
  const torso = () => pieza('torso', 230, 150, g => {
    suave(g, CUERPO); g.lineWidth = 7; g.strokeStyle = K; g.stroke(); g.fillStyle = C.osc; g.fill(); g.save(); g.clip();
    const q = g.createRadialGradient(0, 0, 8, -10, 0, 86); q.addColorStop(0, C.claro); q.addColorStop(.45, C.base); q.addColorStop(1, C.osc); g.fillStyle = q; g.fillRect(-120, -80, 240, 160); piel(g, -108, 70, -58, 60, 8, 5);
    for (const s of [-1, 1]) {   // músculo: hombros, costados y ancas
      for (const [x, y, rx, ry, a] of [[34, 33, 27, 15, -.5], [-46, 33, 28, 15, .25]]) { const G = g.createRadialGradient(x + 4, s * (y - 5), 2, x, s * y, rx); G.addColorStop(0, 'rgba(160,180,200,.42)'); G.addColorStop(.6, 'rgba(120,140,160,.12)'); G.addColorStop(1, 'rgba(12,12,26,0)'); g.fillStyle = G; g.beginPath(); g.ellipse(x, s * y, rx, ry + 8, s * a, 0, T); g.fill(); }
      linea(g, [14, s * 52, 4, s * 36, 14, s * 17], 4, 'rgba(12,12,26,.55)'); linea(g, [-24, s * 40, -28, s * 28, -50, s * 18], 4, 'rgba(12,12,26,.55)'); for (let i = 0; i < 4; i++) linea(g, [2 - i * 7, s * 40, -4 - i * 7, s * 31, -2 - i * 7, s * 20], 2, 'rgba(12,12,26,.4)');
    }
    lados(g, 56); g.restore(); suave(g, CUERPO); g.lineWidth = 2.6; g.strokeStyle = K; g.stroke();
  });
  // hoja de arce: punta larga hacia atrás y otras a los lados. viva = encendida
  const HOJA = [[8, 0], [5, 7], [-3, 9], [-2, 17], [-11, 11.5], [-16, 20], [-22, 11], [-30, 13], [-31, 6], [-46, 0]];
  const placa = viva => pieza('placa' + (viva ? 1 : 0), 76, 56, g => {
    g.translate(18, 0); const P = [...HOJA, ...HOJA.slice(1, -1).reverse().map(([x, y]) => [x, -y])], caja = k => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(-14 + (x + 14) * k, y * k)); g.closePath(); };
    caja(1); g.lineWidth = 5; g.strokeStyle = viva ? '#0a2a86' : K; g.stroke(); const q = g.createLinearGradient(8, 0, -46, 0); for (const [p, c] of viva ? [[0, '#0e46d8'], [.3, '#1f93ff'], [.62, '#7fe2ff'], [1, '#ffffff']] : [[0, '#4a5564'], [.3, '#93a2b4'], [.62, '#d0dae4'], [1, '#ffffff']]) q.addColorStop(p, c); g.fillStyle = q; g.fill();
    g.save(); g.clip(); g.fillStyle = viva ? 'rgba(10,60,220,.35)' : 'rgba(30,38,66,.3)'; g.fillRect(-60, 0, 80, 30); const v = viva ? 'rgba(255,255,255,.9)' : 'rgba(26,30,48,.6)'; linea(g, [8, 0, -44, 0], 1.8, v); for (const s of [-1, 1]) for (const [x, X, Y] of [[2, -2, 15], [-6, -15, 18], [-14, -29, 12]]) linea(g, [x, 0, X, s * Y], 1.2, v);
    caja(.99); g.lineWidth = 1.6; g.strokeStyle = viva ? '#ffffff' : 'rgba(255,255,255,.55)'; g.stroke(); g.restore();
  });
  const DIENTE = (g, x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, l); g.lineTo(w, 0); g.closePath(); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = .9; g.strokeStyle = K; g.stroke(); g.restore(); };
  const CRANEO = doble([[37, 5], [35, 14], [22, 18], [10, 25], [-6, 28], [-24, 25], [-36, 13]]);
  const craneo = () => pieza('craneo', 96, 78, g => {
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) DIENTE(g, 32 - i * 5.4, s * (13.6 + i * 1.35), s > 0 ? -.12 : PI + .12, 6.4 - (i % 2) * 1.6, 2);
    suave(g, CRANEO); g.lineWidth = 6; g.strokeStyle = K; g.stroke(); g.fillStyle = C.osc; g.fill(); g.save(); g.clip(); const q = g.createRadialGradient(2, 0, 4, 0, 0, 42); q.addColorStop(0, C.claro); q.addColorStop(.5, C.base); q.addColorStop(1, C.osc); g.fillStyle = q; g.fillRect(-50, -40, 100, 80); piel(g, -40, 4, -30, 32, 7, 90);
    g.fillStyle = C.claro; g.beginPath(); g.moveTo(36, 0); g.quadraticCurveTo(30, 11, 8, 8); g.lineTo(-8, 4); g.lineTo(-8, -4); g.lineTo(8, -8); g.quadraticCurveTo(30, -11, 36, 0); g.fill(); for (let i = 0; i < 4; i++) linea(g, [25 - i * 5, -8, 27 - i * 5, 0, 25 - i * 5, 8], 1.4, 'rgba(14,14,30,.42)'); lados(g, 29, .5); g.restore();
    for (const s of [-1, 1]) { g.fillStyle = K; g.beginPath(); g.ellipse(31.500, s * 5.6, 2.4, 1.6, s * .5, 0, T); g.fill(); g.beginPath(); g.moveTo(19, s * 13); g.quadraticCurveTo(8, s * 11, -4, s * 18); g.quadraticCurveTo(-8, s * 25, -1, s * 25.500); g.quadraticCurveTo(12, s * 23, 19, s * 13); g.fillStyle = K; g.fill(); }
    suave(g, CRANEO); g.lineWidth = 2; g.strokeStyle = K; g.stroke();
  });
  const cejas = () => pieza('cejas', 96, 78, g => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(21, s * 10); g.quadraticCurveTo(6, s * 9.500, -7, s * 16); g.lineTo(-17, s * 24); g.quadraticCurveTo(-13, s * 15.500, -8, s * 9.500); g.quadraticCurveTo(6, s * 4, 20, s * 6); g.closePath(); g.lineWidth = 2.4; g.strokeStyle = K; g.stroke(); g.fillStyle = C.brillo; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(20,24,44,.4)'; g.beginPath(); g.moveTo(21, s * 10); g.quadraticCurveTo(6, s * 9.500, -7, s * 16); g.lineTo(-17, s * 24); g.lineTo(-12, s * 15); g.quadraticCurveTo(4, s * 6.500, 21, s * 8); g.fill(); g.restore(); } });
  const QUIJADA = doble([[38, 4], [35, 13], [18, 17], [-4, 22], [-20, 18]]);
  const quijada = () => pieza('quijada', 96, 70, g => {
    suave(g, QUIJADA); g.lineWidth = 6; g.strokeStyle = K; g.stroke(); g.fillStyle = C.osc; g.fill(); suave(g, QUIJADA.map(([x, y]) => [x * .84, y * .7])); g.fillStyle = '#4c0d1c'; g.fill(); g.lineWidth = 2; g.strokeStyle = K; g.stroke(); g.beginPath(); g.ellipse(10, 0, 17, 6.500, 0, 0, T); g.fillStyle = '#c2405a'; g.fill(); linea(g, [-4, 0, 22, 0], 1.6, '#7c1c34');
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) DIENTE(g, 31 - i * 5.6, s * (9.400 + i * .75), s > 0 ? PI + .1 : -.1, 5.6 - (i % 2) * 1.500, 1.8); for (const y of [-3.6, 3.6]) DIENTE(g, 32.500, y, PI / 2, 5, 1.7);
  });
  const una = (g, x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-1, -w); g.quadraticCurveTo(l * .6, -w * .9, l, w * .3); g.quadraticCurveTo(l * .5, w * 1.15, -1, w); g.closePath(); g.lineWidth = 2.6; g.strokeStyle = K; g.stroke(); g.fillStyle = C.una; g.fill(); g.beginPath(); g.moveTo(0, w * .2); g.quadraticCurveTo(l * .5, w * .6, l, w * .3); g.quadraticCurveTo(l * .5, w * 1.1, 0, w); g.fillStyle = C.unaS; g.fill(); g.restore(); };
  const PIE = [[-22, -11], [-6, -14], [10, -17], [19, -12], [15, -6], [23, 0], [15, 6], [19, 12], [10, 17], [-6, 14], [-22, 11]];
  const pie = () => pieza('pie', 82, 60, g => { una(g, 15, -13, -.32, 14, 4); una(g, 19, 0, 0, 16, 4.4); una(g, 15, 13, .32, 14, 4); suave(g, PIE); g.lineWidth = 5.500; g.strokeStyle = K; g.stroke(); g.fillStyle = C.base; g.fill(); g.save(); g.clip(); piel(g, -26, 24, -18, 20, 7, 210); lados(g, 18, .5); linea(g, [4, -7, 16, -6], 2, 'rgba(12,12,26,.7)'); linea(g, [4, 7, 16, 6], 2, 'rgba(12,12,26,.7)'); g.restore(); });
  const muslo = () => pieza('muslo', 90, 66, g => { g.beginPath(); g.ellipse(0, 0, 33, 22, 0, 0, T); g.lineWidth = 6; g.strokeStyle = K; g.stroke(); g.fillStyle = C.base; g.fill(); g.save(); g.clip(); piel(g, -36, 36, -24, 26, 8.5, 310); const q = g.createRadialGradient(4, -5, 3, 0, 0, 34); q.addColorStop(0, 'rgba(170,190,210,.4)'); q.addColorStop(.6, 'rgba(12,12,26,0)'); q.addColorStop(1, 'rgba(12,12,26,.7)'); g.fillStyle = q; g.fillRect(-40, -30, 80, 60); g.restore(); });
  const mano = () => pieza('mano', 56, 48, g => { for (const [x, y, a] of [[5, -9, -.55], [9, -3.500, -.14], [9, 3.500, .18], [4, 9, .6]]) una(g, x, y, a, 13, 3); g.beginPath(); g.ellipse(0, 0, 12, 11, 0, 0, T); g.lineWidth = 5; g.strokeStyle = K; g.stroke(); g.fillStyle = C.base; g.fill(); g.save(); g.clip(); piel(g, -14, 14, -12, 14, 6.500, 400); g.restore(); });

  // tramo de brazo: capsula que se afina, con su piel. l largo, a y b medio grosor en cada punta
  const cana = (k, l, a, b, s) => pieza('cana' + k, l + 60, 56, g => { const P = doble([[-l / 2 - a * .9, a * .55], [-l / 2, a], [0, a * 1.02], [l / 2, b], [l / 2 + b * .9, b * .5]]); suave(g, P); g.lineWidth = 6; g.strokeStyle = K; g.stroke(); g.fillStyle = C.base; g.fill(); g.save(); g.clip(); piel(g, -l / 2 - a, l / 2 + b, -a, a + 4, 6.5, s); lados(g, a, .7); g.fillStyle = 'rgba(190,210,230,.16)'; g.fillRect(-l, -a * .45, l * 2, a * .5); g.restore(); });
  const nuca = () => pieza('nuca', 70, 60, g => { piel(g, -30, 32, -22, 24, 7, 520); g.globalCompositeOperation = 'destination-in'; const q = g.createRadialGradient(0, 0, 10, 0, 0, 30); q.addColorStop(0, '#000'); q.addColorStop(.6, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-40, -40, 80, 80); });

  // ------------------------------------------------------------------ montaje
  const tramo = (pts, w, c) => { const g = ctx; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  function brazo(s, o) {   // del hombro a la mano; con el rugido los abre
    const u = o.brazos || 0, m = sin(o.t * 3 + s) * 2.5, hx = 36, hy = s * 40, ex = 56 - 16 * u, ey = s * (66 + 9 * u), x = 88 - 14 * u + m, y = s * (54 + 28 * u), a = atan2(ey - hy, ex - hx), b = atan2(y - ey, x - ex);
    pon(mano(), x + cos(b) * 5, y + sin(b) * 5, b + s * .1, 1.12, 1.12 * s); pon(cana('b', 30, 13.5, 9.5, 610), (ex + x) / 2, (ey + y) / 2, b); pon(cana('a', 24, 18, 14, 600), (hx + ex) / 2, (hy + ey) / 2, a);
  }
  function pierna(s, p) { const [x, y, h] = p, g = ctx, k = 1 + .1 * h; g.globalAlpha *= .4; g.fillStyle = '#05060f'; g.beginPath(); g.ellipse(x - 2, y + 5 + 5 * h, 27, 17, 0, 0, T); g.fill(); g.globalAlpha /= .4; pon(pie(), x + 8, y, s * .16, k * 1.18, k * 1.18 * s); pon(muslo(), (x - 40) / 2 - 12, s * 41 + (y - s * 58) * .5, s * .22 + (x + 14) * -.004 * s, 1.1, 1.12 * s); }
  const EN = (o, i, n) => sat(((o.luz || 0) * (n + 3) - (n - i)) / 3);   // cuánto está encendida la placa i de n (0 la de la nuca)
  function espina(x, y, a, k, v, t) { if (k < .08) return; if (v < 1) pon(placa(0), x, y, a, k, k); if (v > 0) { const g = ctx, q = g.globalAlpha; g.globalAlpha = q * v; const p = 1 + .05 * sin(t * 26 + x); pon(placa(1), x, y, a, k * p, k * p); g.globalAlpha = q; } }
  function cola(o) {
    const P = o.cola, n = P.length - 1, g = ctx, A = P.map((p, i) => { const a = P[max(0, i - 1)], b = P[min(n, i + 1)]; return atan2(a[1] - b[1], a[0] - b[0]); }), w = i => 24 * max(0, 1 - i / n) ** .8 + .3;
    const forma = (e, d = 0) => { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(P[i][0] + cos(A[i] + PI / 2) * (w(i) * e + d), P[i][1] + sin(A[i] + PI / 2) * (w(i) * e + d)); for (let i = n; i >= 0; i--) g.lineTo(P[i][0] - cos(A[i] + PI / 2) * (w(i) * e + d), P[i][1] - sin(A[i] + PI / 2) * (w(i) * e + d)); g.closePath(); };
    g.lineJoin = g.lineCap = 'round'; for (const [e, d, c] of [[1, 3.2, K], [1, 0, C.osc], [.8, 0, C.base], [.45, 0, C.claro]]) { forma(e, d); g.fillStyle = c; g.fill(); }
    for (let i = 0; i < n; i++) for (const u of [.2, .7]) { const x = P[i][0] + (P[i + 1][0] - P[i][0]) * u, y = P[i][1] + (P[i + 1][1] - P[i][1]) * u, a = A[i], W = w(i + u) * .94, c = cos(a), s = sin(a); g.lineWidth = max(1, W * .1); g.strokeStyle = 'rgba(12,12,26,.5)'; g.beginPath(); g.moveTo(x - s * W, y + c * W); g.quadraticCurveTo(x - c * W * .55, y - s * W * .55, x + s * W, y - c * W); g.stroke(); }
    return { P, A, n, w };
  }
  const LOMO = [[12, 0, .7], [-6, 0, 1.12], [-32, 0, 1.5], [-62, 0, 1.55], [-92, 0, 1.22]], COSTADO = [[2, 21, .5], [-20, 24, .74], [-46, 26, .8], [-74, 21, .64]];
  function pinta(o) {
    const g = ctx, t = o.t, [cx, cy, ca] = o.cab; g.save(); g.lineJoin = g.lineCap = 'round';
    for (const s of [-1, 1]) pierna(s, o.pies[s < 0 ? 0 : 1]); const c = cola(o), N = 5 + c.n - 1; for (const s of [-1, 1]) brazo(s, o);
    const bx = cx - cos(ca) * 20, by = cy - sin(ca) * 20, cuello = (w, q) => tramo([22, 0, 48, by * .3, bx, by], w, q), G = c0 => { const q = g.createLinearGradient(20, 0, 52, 0); q.addColorStop(0, c0 + '00'); q.addColorStop(1, c0); return q; }; cuello(54, K); pon(torso(), 0, 0);
    // cuello: sale de los hombros y sigue a la cabeza
    g.lineCap = 'butt'; for (const [w, q] of [[47, C.osc], [38, C.base], [20, C.claro]]) cuello(w, G(q)); g.lineCap = 'round'; pon(nuca(), 42, by * .22, by * .012, 1, .95); pon(nuca(), (bx + 50) / 2 + 4, by * .6, ca * .7, .9, .9); for (let i = 1; i < 5; i++) { const u = i / 5, x = 36 + (bx - 36) * u, y = by * u * u; g.strokeStyle = 'rgba(12,12,26,.4)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y - 20); g.quadraticCurveTo(x - 9, y, x, y + 20); g.stroke(); }
    // cabeza: al abrir la boca, el morro sube (se acorta) y asoma la quijada
    const b = o.boca || 0; g.save(); g.translate(cx, cy); g.rotate(ca); g.scale(1.1, 1.1); if (b > .02) { pon(quijada(), 3 + 8 * b, 0, 0, 1, 1); if (o.luz > .3) { luz(22, 0, 34 * b, '90,200,255', o.luz); g.globalAlpha *= sat(b * o.luz * 1.4); g.fillStyle = '#e9fdff'; g.beginPath(); g.ellipse(18, 0, 17, 9, 0, 0, T); g.fill(); g.globalAlpha = 1; } }
    const e = 1 - .2 * b; g.translate(-4 * b, 0); pon(craneo(), 0, 0, 0, e, 1); for (const s of [-1, 1]) { g.fillStyle = o.ojos > 0 ? '#8fe6ff' : '#ffb21c'; g.beginPath(); g.ellipse(7 * e, s * 17.500, 5.4, 3.6, s * -.42, 0, T); g.fill(); g.fillStyle = o.ojos > 0 ? '#ffffff' : '#ffe88a'; g.beginPath(); g.ellipse(8.500 * e, s * 17.8, 2.6, 1.8, s * -.42, 0, T); g.fill(); if (!(o.ojos > 0)) { g.fillStyle = K; g.beginPath(); g.ellipse(8 * e, s * 17.500, 1.2, 3, s * -.42, 0, T); g.fill(); } else luz(8 * e, s * 17.500, 13, '80,200,255', o.ojos); } pon(cejas(), 0, 0, 0, e, 1); g.restore();
    // placas: costados, cola y, encima de todo, las grandes del lomo
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const [x, y, k] = COSTADO[i]; espina(x, s * y, -s * .3, k, EN(o, i + 1, N), t); }
    for (let i = c.n - 2; i >= 1; i--) { const p = c.P[i]; espina(p[0], p[1], c.A[i] + (i % 2 ? .1 : -.1), .1 + 1.12 * (1 - i / c.n) ** .8, EN(o, 4 + i, N), t); }
    for (let i = 4; i >= 0; i--) { const [x, y, k] = LOMO[i]; const v = EN(o, i, N); if (v > .05) luz(x - 14 * k, 0, 46 * k, '60,170,255', .5 * v); espina(x, y, (i % 2 ? .09 : -.09), k, v, t); }
    g.restore();
  }
  return { pinta, C };
})();
