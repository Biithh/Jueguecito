'use strict';
// =============================================================== Cenit y Nadir (beta): ficha y efectos. Los números están en cenit.js
//  · Cenit: cerámica marfil, coral y cobre, con la cabeza hecha reloj de sol (la aleta es la aguja que da la sombra).
//  · Nadir: tinta petróleo con filo magenta, antenas de polilla y media luna en la frente.
//  · Zonas: doce (campanada), mediodia, sombralarga, zarpa, cierre, pozo, relevo. Estados: noche (ulti de Cenit) y dia (ulti de Nadir).
// Todo sale de z.t, z.seed y game.t: el invitado lo ve igual.
const Cenit = (() => {
  const { V, J, FIG, kit, luz, humo, sombra, trazo, cinta, curva, lugar, chispas, polvo, grietas, pocos, sat, sua, sal, sd, T } = Nuevas;
  const { sin, cos, PI, min, max, abs, floor, round, hypot, atan2, pow } = Math;
  const K = '#150f1c', ORO = '#ffc15e', CREMA = '#fff4d6', CORAL = '#e4674a', AGUA = '#2fb7ad', COBRE = '#c77a3c', ROSA = '#ff5fa8', MENTA = '#c9ffe2', PETROLEO = '#0b2f38', TINTA = '#04141a';
  const hojas = new Map();
  function hoja(k, w, h, fn) { let c = hojas.get(k); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; fn(g); hojas.set(k, c); } return c; }
  const clara = fn => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = m; };

  // ================================================================ fichas (mirando a +Y, radio 16)
  const horas = q => q.pl && q.pl.ktM !== undefined ? floor(q.pl.ktM) : 8;
  // la aguja de las horas: la lleva en la mano derecha y es lo que se le ve lanzar
  function aguja(H, rc) {
    const { O, L, D, glow } = H;
    O('M-1.5 -8.5L1.5 -8.5L1.15 9L-1.15 9Z', '#e79a52', K, 1.2); L('M-.4 -8V8.5', '#ffe2b0', .8, .9);
    O('M0 -13.4Q4.6 -11.6 4 -7.4Q2.4 -9.6 0 -9.6Q-2.4 -9.6 -4 -7.4Q-4.6 -11.6 0 -13.4Z', AGUA, K, 1.1);           // contrapeso en media luna
    O('M0 8Q6.4 9.6 6 15Q4 12.6 0 12.6Q-4 12.6 -6 15Q-6.4 9.6 0 8Z', '#f0a95e', K, 1.15); L('M-4.6 11.8Q0 9 4.6 11.8', '#fff0cc', .8, .9);
    O('M-1.9 11.4L0 27L1.9 11.4Z', '#fff1cf', K, 1.1); L('M.1 13L0 24.5', '#d98b45', .8, .9);
    if (rc > .05) glow(0, 24, 7 + 6 * rc, '#ffd98a'); else glow(0, 25, 4.4, '#ffd98a');
  }
  function cenit(o, t, rc) {
    const H = kit('#f8edd8', '#bd9468'), { O, V: Vo, L, D, E, ball, limb, two, at, glow } = H, g = ctx, q = o.pl || {}, paso = o.moving ? sin(t * 11) : 0, n = horas(o), vaiven = sin(t * 2.3);
    // las doce horas flotan a su alrededor: se encienden según la barra
    for (let i = 0; i < 12; i++) {
      const a = -PI / 2 + T * i / 12 + sin(t * .6) * .05, gr = i % 3 === 0, on = i < n, d = 22.6 + (on ? .7 * sin(t * 5 + i) : 0); if (sin(a) > .8) continue;   // las de delante estorbarían a las manos
      g.save(); g.rotate(a); g.translate(d, 0); if (on) Pulido.stamp('glow', '#ffcf73', 0, 0, gr ? 6 : 4.6, .7); g.globalAlpha = 1;
      O(gr ? 'M-3 -1.5L2.8 -.9L2.8 .9L-3 1.5Z' : 'M-1.6 -1L1.8 -.6L1.8 .6L-1.6 1Z', on ? '#ffe9b4' : '#8d6040', K, .9); g.restore();
    }
    two(k => E(6.2, -2 + k * paso * 5.2, 3.7, 5.2, '#a2432f', K, 1.2));
    // faldones de coral, partidos
    two(k => { const w = vaiven * 1.2 * k + paso * 1.4; const p = new Path2D(`M1.4 -8L11 -7Q${13 + w} -15 ${10.4 + w} -21.4L${6.4 + w} -18.8L${3.4 + w} -23Q1.2 -16 1.4 -8Z`); O(p, '#d95a40', K, 1.3); const f = new Path2D(`M3.6 -9.5Q${4.2 + w * .5} -15 ${4.4 + w} -19.6M8.8 -9Q${10 + w * .5} -14 ${8.8 + w} -18.6`); O(f, null, '#ffb48c', 1); });
    Vo('M-13.6 -1Q-15 -9.6 -6 -12.4Q0 -13.8 6 -12.4Q15 -9.6 13.6 -1Q12 7.6 0 9.4Q-12 7.6 -13.6 -1Z');
    O('M-9.6 -10.6Q0 -5.6 9.6 -10.6L11.6 -7.4Q0 -1.8 -11.6 -7.4Z', CORAL, K, 1.1); L('M-10 -8.8Q0 -3.8 10 -8.8', '#ffc9a3', .9, .8);
    // brazos: la derecha empuña la aguja, la izquierda sostiene una gota de sol
    two(k => {
      const p = Posturas.mano(q.c ? q : null, 'cenit', k), dx = p ? p.x : k < 0 ? 10.5 : 15.6, dy = p ? p.y : (k < 0 ? 12.6 - rc * 2.6 : 8.6) + k * paso * 1.4, ang = p ? p.a || 0 : k < 0 ? .16 : -.2;
      limb([12.6, -1.4, (12.6 + dx) / 2 + 2.6, dy * .42, dx, dy - 1.5], 5.4, '#f3e3c6'); limb([(12.6 + dx) / 2 + 2.2, dy * .5, dx, dy - 1.5], 5.2, AGUA);
      at(dx, dy, ang, () => {
        if (k < 0) aguja(H, rc);
        ball(0, .6, 4.1, '#f7805f', '#a53d29', 1.2); if (p) Posturas.remate(p, k, '#f0765a', 4.1);
        else if (k > 0) { glow(0, 7.6, 7 + sin(t * 4), '#ffcf73'); D(0, 7.6, 2.3 + .2 * sin(t * 6), '#fff6dc', '#c77a3c', .8); }
      }, p && p.k || 1);
    });
    // hombreras: medias lunas de cerámica con una piedra
    two(k => { Vo('M8.4 -9.6Q17.6 -13.8 22 -5Q23.2 2.4 17.4 6.6Q18.4 -1.8 8.4 -9.6Z', undefined, undefined, 15, -5, 11, 1.4); L('M12 -9.4Q18.6 -8.6 19.4 1', CORAL, 1.7, .95); D(18, -5.4, 1.9, AGUA, K, .9); D(17.5, -6, .6, '#d9fffa', null); });
    // cabeza: esfera de reloj de sol
    at(0, 1.2, 0, () => {
      ball(0, 0, 11.4, '#f07d5d', '#9c3a28', 1.5); D(0, -.4, 9.2, H.lit(-1.5, -2.5, 12, '#fff8e6', '#dcb788'), '#6e3a26', 1);
      for (let i = 0; i < 12; i++) { const a = T * i / 12; g.save(); g.rotate(a); L(i % 3 ? 'M7 0H8.3' : 'M6.2 0H8.4', '#7a4a30', i % 3 ? .9 : 1.5, .9); g.restore(); }
      const s = -PI / 2 + T * ((q.ceA !== undefined ? q.ceA - (q.angle || 0) + PI / 2 : t * .4) / T); g.save(); g.beginPath(); g.arc(0, -.4, 8.8, 0, T); g.clip(); g.rotate(s); g.globalAlpha *= .42; O('M0 -2.6L12 -.5L12 .5L0 2.6Z', '#4b2b3a', null); g.restore();   // la sombra de la aleta marca la hora
      two(() => { O('M2.2 7.2L9.4 3.4Q9.2 8.2 5.2 9.8Q3 9.6 2.2 7.2Z', '#2a1420', K, .9); O('M3.6 7.5L8.4 5Q8 7.8 5.4 8.7Z', '#7ff5e8', null); glow(6, 7, 3.6, '#4fe3d4'); });
      O('M-2.5 -9.4L0 -11.4L2.5 -9.4L.9 10.6L0 13.4L-.9 10.6Z', AGUA, K, 1.25); O('M0 -11.2L2.3 -9.3L.8 10.4L0 12.8Z', '#15736e', null); L('M-1.5 -8.6L-.6 9', '#bafff4', .9, .9);
      L('M-7.6 -5.4Q-5.4 -8.4 -3.6 -8.6', '#ffffff', 1.5, .8);
    });
  }
  // jirones de sombra: lenguas que nacen del cuerpo, más largas por detrás, y se retuercen como humo
  function jirones(t, mv) {
    const L = [[0, 26, 15], [-.42, 22, 12], [.42, 23, 12], [-.86, 19, 11], [.86, 18, 11], [-1.4, 14.5, 9], [1.4, 15, 9], [-2, 10.5, 8], [2, 10.5, 8]], P1 = L.map(([a, l, w], i) => {
      const b = -PI / 2 + a, d = sin(t * 3.1 + i * 1.9), e = l * (1 + .1 * sin(t * 4.3 + i * 2.7) + .1 * mv), x = cos(b), y = sin(b), n = d * 3.4;
      return [curva(x * 5, y * 5, x * e * .66 - y * n * 1.5, y * e * .66 + x * n * 1.5, x * e - y * n * -1.6 + a * 2, y * e + x * n * -1.6, 8), w]; });
    for (const [p, w] of P1) cinta(p, u => w * (1 - u * u) + .6, ROSA, ROSA, 2.4);
    for (const [p, w] of P1) cinta(p, u => w * (1 - u * u) + .3, TINTA);
    for (const [p, w] of P1) cinta(p, u => w * .42 * (1 - u) * (1 - u * .4) + .2, '#0f3b46');
  }
  function garra(H, abre, brillo) {   // tres uñas largas y una por dentro
    const { O, L } = H;
    for (let i = -1; i <= 1; i++) { ctx.save(); ctx.rotate(-i * (.24 + .24 * abre)); ctx.translate(i * 2.5, 1.4 - abs(i) * .6); O('M-2.3 0Q-3.6 8 -.8 14.6Q.8 8 2.3 0Z', '#ffe3ef', K, 1.15); O('M-2 0Q-3.1 7.4 -.9 13Q-.7 6 0 0Z', ROSA, null); ctx.restore(); }
    if (brillo > .05) H.glow(0, 8, 9 + 5 * brillo, '#ff5fa8');
  }
  function nadir(o, t, rc) {
    const H = kit('#1f6672', '#062229'), { O, V: Vo, L, D, E, ball, limb, two, at, glow } = H, g = ctx, q = o.pl || {}, paso = o.moving ? sin(t * 11) : 0, sw = o.swing === -1 || q.swing === -1 ? -1 : 1;
    jirones(t, o.moving ? 1 : 0);
    // media corona de horas apagadas: solo brillan en magenta las ganadas
    for (let i = 0; i < 12; i++) { const a = -PI / 2 + T * i / 12, on = i < horas(o); if (sin(a) > .8 || !on) continue; g.save(); g.rotate(a); g.translate(23.4 + .8 * sin(t * 4 + i), 0); O('M-2 0L0 -1.3L2 0L0 1.3Z', '#ff9cc8', K, .8); g.restore(); }
    two(k => {
      const p = Posturas.mano(q.c ? q : null, 'cenit', k), hit = k === sw ? rc : -rc * .15, dx = p ? p.x : 16 - hit * 7, dy = p ? p.y : 9 + k * paso * 1.6 + hit * 7;
      limb([12, -2, (12 + dx) / 2 + 3.4, dy * .4 - 1, dx, dy - 1], 5, '#174f5a'); at(dx, dy, p ? p.a || 0 : -.14 + hit * .5, () => { garra(H, p && p.o ? 1 : .35 + .1 * sin(t * 3 + k), max(hit, 0)); ball(0, .2, 3.8, '#2a7f8a', '#0a3038', 1.15); }, p && p.k || 1);
    });
    Vo('M-13 -1Q-14.6 -9.4 -6 -12Q0 -13.4 6 -12Q14.6 -9.4 13 -1Q11 7 0 8.8Q-11 7 -13 -1Z'); L('M-9 -7Q0 -2.4 9 -7M-6.6 -10Q0 -6.4 6.6 -10', '#4fb7bd', 1.1, .55);
    two(() => { O('M8 -9Q17.6 -15.6 23.6 -9.4Q26 -14 24.6 -3.6Q22.6 4 17 6Q19 -3 8 -9Z', '#123f49', K, 1.35); L('M12.4 -9.4Q19.6 -9.8 20.4 -.4', '#58c7c9', 1.2, .7); L('M18.6 -11.2L24 -10M21.8 -5L24.6 -3.4', ROSA, 1, .9); });
    at(0, 1.2, 0, () => {
      ball(0, 0, 10.9, '#256f7b', '#061e25', 1.5);
      O('M-7.6 .2A7.9 7.9 0 1 1 7.6 .2A8.4 7.4 0 0 0 -7.6 .2Z', MENTA, K, 1); L('M-6.6 -4.4A7.2 7.2 0 0 1 -1 -8.8', '#ffffff', 1, .9);   // media luna
      const z = .6 + .4 * sin(t * 6); L('M0 -9.8L-1.3 -6.8L1.1 -4.4L-.9 -1.4L.7 1L0 3.4', '#2b0716', 3); L('M0 -9.6L-1.3 -6.8L1.1 -4.4L-.9 -1.4L.7 1L0 3', '#ff5fa8', 1.4, .6 + .4 * z);   // donde estaba la aleta queda una grieta
      two(() => { O('M1.6 6.6Q4.6 .8 10 1.2Q9.4 7.4 4.6 8.8Q2.4 8.8 1.6 6.6Z', '#03181c', K, .9); O('M2.9 6.4Q5.2 2.4 9 2.4Q8.4 6.6 4.8 7.7Q3.4 7.8 2.9 6.4Z', MENTA, null); glow(6, 4.8, 5.4, '#7dffc4'); });
      L('M-3.4 10L-1.7 9L0 10.4L1.7 9L3.4 10', ROSA, 1.1, .95);
      // antenas de polilla: nacen en la frente y se peinan hacia atrás, por encima de los hombros
      two(k => { const w = sin(t * 2.6 + k) * 1.3 + paso, p = curva(8, -4.6, 17.4, -2.6 + w * .4, 21 + w * .5, -18 + w, 9), n = p.length / 2; trazo(p, 4, K); for (const [q, W, C] of [[0, 2.6, K], [1, 1.25, '#8ff0df']]) for (let i = 2; i < n; i++) { const x = p[i * 2], y = p[i * 2 + 1], ax = x - p[i * 2 - 2], ay = y - p[i * 2 - 1], h = hypot(ax, ay) || 1, l = 4.7 * sin(PI * (i / n)) + .8; trazo([x + ax / h * l * .5 + ay / h * l, y + ay / h * l * .5 - ax / h * l, x, y, x + ax / h * l * .5 - ay / h * l, y + ay / h * l * .5 + ax / h * l], W, C); } trazo(p, 1.9, '#e2fff6'); D(8, -4.6, 1.4, '#e2fff6', K, .8); });
    });
  }
  // quién se ve: en las ultis se cambian el sitio, con un pliegue rápido
  function ficha(o, t, rc, oscura) {
    const q = o.pl || {}, k = q.nuK === (oscura ? 'dia' : 'noche') ? game.t - q.nuT : -1, g = ctx, A = oscura ? nadir : cenit, B = oscura ? cenit : nadir;
    if (k < 0) return A(o, t, rc); const u = sat(k / .42), v = sat((q.nuL - k) / .2);
    if (u < .5) { g.save(); g.scale(1 - 1.7 * u, 1 + .5 * u); A(o, t, rc); g.restore(); } else { const s = u < 1 ? .2 + 1.1 * (u - .5) * 2 - .3 * sat(u * 4 - 3) : 1; g.save(); g.scale(max(.06, s) * (.35 + .65 * v) * 1.3, (1 + .5 * (1 - u)) * 1.3); B(o, t, rc); g.restore(); }
  }
  Figuras.add('cenit', 'suit none f8edd8 e4674a', { body: (o, t, rc) => ficha(o, t, rc, false) });
  FIG.nadir = (c, o, t) => ficha(o, t, o.recoil || 0, true);

  // ================================================================ siluetas del suelo (la sombra de uno es siempre el otro)
  const FR = 8;
  function silueta(tipo, fr) {   // 360 × 200, pies en (20,100) y cabeza hacia la derecha; fr 0-7: brazos abiertos → cerrados
    return hoja('sil' + tipo + fr, 360, 200, g => {
      const b = fr / (FR - 1), n = tipo === 'n', P2 = new Path2D(), partes = [];
      const tira = (p, w) => { const q = new Path2D(); q.moveTo(p[0], p[1]); q.quadraticCurveTo(p[2], p[3], p[4], p[5]); partes.push([q, w]); };
      for (const s of [-1, 1]) {
        tira([20, 100 + s * 5, 70, 100 + s * 15, 130, 100 + s * 13], 13);                                                  // piernas
        const hy = 100 + s * (74 - 50 * b), hx = 290 + 18 * b; tira([188, 100 + s * 30, 236, 100 + s * (74 - 12 * b), hx - 24, hy], 11);   // brazos
        if (n) for (let i = -1; i <= 1; i++) { const a = -s * (.1 + .7 * b) + i * .3; tira([hx - 24, hy, hx + 2 + cos(a) * 14, hy + sin(a) * 14 + i * 5, hx - 18 + cos(a) * 50, hy + sin(a) * 50 + i * 6], 5); } else tira([hx - 24, hy, hx - 14, hy, hx - 4, hy], 15);
        if (n) tira([262, 100 + s * 10, 292, 100 + s * 14, 306, 100 + s * 34], 5);                                         // antenas
      }
      P2.moveTo(118, 82); P2.quadraticCurveTo(160, 62, 200, 60); P2.quadraticCurveTo(214, 100, 200, 140); P2.quadraticCurveTo(160, 138, 118, 118); P2.closePath(); if (n) { for (const s of [-1, 1]) { P2.moveTo(182, 100 + s * 34); P2.lineTo(204, 100 + s * 62); P2.lineTo(210, 100 + s * 30); } } else P2.ellipse(196, 100, 20, 48, 0, 0, T);
      const cab = new Path2D(); cab.arc(244, 100, 26, 0, T); if (!n) { cab.moveTo(262, 92); cab.lineTo(296, 100); cab.lineTo(262, 108); }
      const borde = n ? ROSA : '#ffb14a', fondo = n ? '#071d26' : '#ffe6ab', dedos = n ? partes.filter(q => q[1] === 5) : [];
      g.strokeStyle = g.fillStyle = borde; for (const [q, w] of partes) { g.lineWidth = w + 5; g.stroke(q); } g.lineWidth = 5; g.stroke(P2); g.stroke(cab);
      g.strokeStyle = g.fillStyle = fondo; for (const [q, w] of partes) { g.lineWidth = w; g.stroke(q); } g.fill(P2); g.fill(cab);
      if (n) { const d = g.createLinearGradient(110, 0, 210, 0); d.addColorStop(0, 'rgba(40,130,140,0)'); d.addColorStop(1, 'rgba(48,150,158,.5)'); g.fillStyle = d; g.fill(P2); g.strokeStyle = '#ffc4dc'; g.lineWidth = 5; for (const [q] of dedos) g.stroke(q); g.fillStyle = MENTA; g.beginPath(); g.arc(238, 100, 20, 2.1, 4.18); g.quadraticCurveTo(236, 100, 228, 117); g.fill(); for (const s of [-1, 1]) { g.save(); g.translate(254, 100 + s * 11); g.rotate(s * .5); g.beginPath(); g.ellipse(0, 0, 9, 4.6, 0, 0, T); g.fill(); g.restore(); } }
      else { g.strokeStyle = '#e79a3c'; g.lineWidth = 2.5; g.beginPath(); g.arc(244, 100, 17, 0, T); g.moveTo(228, 100); g.lineTo(290, 100); g.stroke(); }
      const f = g.createLinearGradient(14, 0, 120, 0); f.addColorStop(0, 'rgba(0,0,0,.85)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, 0, 130, 200);   // nace difuminada a los pies
    });
  }
  // la pinta tumbada en el suelo, estirada: L largo, W ancho (alto de la silueta), b brazos 0-1
  function tumbada(tipo, a, L, W, b, al) { if (al <= .01 || L < 4) return; const g = ctx, c = silueta(tipo, min(FR - 1, max(0, round(b * (FR - 1))))), m = g.globalAlpha; g.save(); g.rotate(a); g.globalAlpha = m * al; g.drawImage(c, -L * .06, -W / 2, L * 1.12, W); g.restore(); }
  function suelo(Q, cx, cy) {
    const oscura = Q.skin === 'nadir', giro = Q.nuK === 'noche' || Q.nuK === 'dia', luzSuelo = oscura !== giro, t = game.t;   // de qué lado está hecho el reflejo
    ctx.save(); ctx.translate(Q.x - cx, Q.y - cy); if (giro) (Q.nuK === 'dia' ? sueloDia : sueloNoche)(Q, t - Q.nuT);
    const L = 96 + 5 * sin(t * 1.7), b = .5 + .5 * sin(t * 1.9), a = Q.ceA || 0;
    if (luzSuelo) { luz(cos(a) * 50, sin(a) * 50, 60, '255,186,84', .4); tumbada('c', a, L, 62, b, .74); } else tumbada('n', a, L, 66, b, .8);
    ctx.restore();
  }
  function encima() {}
  function sueloNoche(Q, t) {
    const e = sal(t / .55), fin = sat((Q.nuL - t) / .3), R = 235 * e * (.55 + .45 * fin), g = ctx; luz(0, 0, R * 1.25, '255,60,150', .34 * fin); pega(manto('n'), R, t * .16, 1); pega(manto('n'), R * .74, -t * .24, .9);
    if (t < .6) { const k = 1 - t / .6; haces(12, 30, 270 * (1 - .8 * t / .6), 16 * k, '#ffd27a', .9 * k, t); }                 // la luz se le mete dentro
    const n = pocos() ? 5 : 10; for (let i = 0; i < n; i++) { const p = [], v = i % 2 ? .5 : -.34, a0 = T * i / n + t * v, d = R * (.42 + .4 * sd(i * 3)), l = i % 2 ? 1 : -1; for (let j = 0; j <= 9; j++) { const a = a0 + l * j * .07; p.push(cos(a) * (d - j * 1.8), sin(a) * (d - j * 1.8)); } g.globalAlpha = .75 * fin; cinta(p, u => (7 + 5 * sd(i)) * sin(u * PI) * (1 - .4 * u) + .3, i % 3 ? '#a02c66' : '#2e9a94'); }
    g.globalAlpha = 1;
  }
  function sueloDia(Q, t) {
    const e = sal(t / .5), fin = sat((Q.nuL - t) / .3), R = 225 * e * (.6 + .4 * fin); luz(0, 0, R * 1.15, '255,120,50', .34 * fin); pega(manto('d'), R * 1.1, t * .1, fin * .8); pega(esfera(), R * .52, t * .12, .5 * fin);
  }

  // ================================================================ esferas grabadas en el suelo
  const ROMANOS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const esfera = () => hoja('esfera', 512, 512, g => {   // reloj de sol: se usa en modo luz
    g.translate(256, 256); g.strokeStyle = '#ffcf80'; g.fillStyle = '#ffd992';
    const rayo = (r0, r1, w) => { g.beginPath(); g.moveTo(-w, -r0); g.lineTo(0, -r1); g.lineTo(w, -r0); g.closePath(); g.fill(); };
    g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 244, 0, T); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 230, 0, T); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 164, 0, T); g.stroke();
    for (let i = 0; i < 60; i++) { g.save(); g.rotate(T * i / 60); g.fillRect(i % 5 ? -1 : -2.5, -230, i % 5 ? 2 : 5, i % 5 ? 9 : 20); g.restore(); }
    g.font = '700 34px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(T * i / 12); g.translate(0, -190); g.fillText(ROMANOS[i], 0, 0); g.restore(); }
    for (let i = 0; i < 24; i++) { g.save(); g.rotate(T * i / 24); g.globalAlpha = i % 2 ? .55 : 1; rayo(58, i % 2 ? 108 : 150, i % 2 ? 7 : 13); g.restore(); }
    g.globalAlpha = 1; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 52, 0, T); g.stroke();
  });
  const columna = () => hoja('columna', 384, 384, g => {   // interior de la columna: hebras de luz y borde nítido, con el centro despejado para ver a quién le cae
    g.translate(192, 192); const q = g.createRadialGradient(0, 0, 0, 0, 0, 182); q.addColorStop(0, 'rgba(255,240,205,.5)'); q.addColorStop(.35, 'rgba(255,205,120,.3)'); q.addColorStop(.86, 'rgba(255,160,64,.34)'); q.addColorStop(1, 'rgba(255,196,110,.9)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 182, 0, T); g.fill(); g.clip();
    for (let i = 0; i < 34; i++) { const a = T * (i + sd(i) * .7) / 34, w = .02 + .05 * sd(i + 50), r0 = 30 + 90 * sd(i + 9); g.fillStyle = `rgba(255,${200 + 50 * sd(i + 3) | 0},${130 + 100 * sd(i + 4) | 0},${.18 + .3 * sd(i + 7)})`; g.beginPath(); g.moveTo(cos(a) * r0, sin(a) * r0); g.arc(0, 0, 186, a - w, a + w); g.closePath(); g.fill(); }
  });
  const manto = tipo => hoja('manto' + tipo, 512, 512, g => {   // charco de noche o de día, con el borde deshilachado
    g.translate(256, 256); const n = tipo === 'n';
    for (let c = 0; c < 5; c++) { Materias.borde(g, 44, (i, a) => 252 - c * 27 - 20 * (1 + sin(a * 5 + c * 1.7)) * .5 - 15 * (1 + sin(a * 11 + c * 2.9)) * .5 - 26 * sd(i * 3.7 + c * 11) * (i % 2 ? 1 : .15)); g.fillStyle = n ? 'rgba(4,18,28,.26)' : 'rgba(255,170,80,.075)'; g.fill(); if (!c) { g.strokeStyle = n ? 'rgba(255,95,168,.55)' : 'rgba(255,214,140,.5)'; g.lineWidth = 2; g.stroke(); } }
    if (n) for (let i = 0; i < 46; i++) { const a = sd(i) * T, d = 215 * Math.sqrt(sd(i + 90)); g.fillStyle = i % 4 ? 'rgba(201,255,226,.5)' : 'rgba(255,140,190,.75)'; g.beginPath(); g.arc(cos(a) * d, sin(a) * d, .8 + 1.8 * sd(i + 30), 0, T); g.fill(); }
    else for (let i = 0; i < 16; i++) { g.save(); g.rotate(T * i / 16); const q = g.createLinearGradient(0, 40, 0, 240); q.addColorStop(0, 'rgba(255,226,150,.34)'); q.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(-6, 40); g.lineTo(i % 2 ? -16 : -30, 244); g.lineTo(i % 2 ? 16 : 30, 244); g.lineTo(6, 40); g.fill(); g.restore(); }
  });
  function pega(c, r, a, al, bl) { if (al <= .01 || r <= 0) return; const g = ctx, m = g.globalAlpha, o = g.globalCompositeOperation; g.save(); g.globalAlpha = m * min(1, al); if (bl) g.globalCompositeOperation = 'lighter'; if (a) g.rotate(a); g.drawImage(c, -r, -r, r * 2, r * 2); g.restore(); g.globalAlpha = m; g.globalCompositeOperation = o; }
  // haces en abanico que nacen del centro: r0 → r1
  function haces(n, r0, r1, w, c, al, giro) { if (al <= .01) return; const g = ctx, m = g.globalAlpha; g.globalAlpha = m * al; g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const a = giro + T * i / n, k = i % 2 ? .72 : 1, x = cos(a), y = sin(a), v = w * (i % 2 ? .6 : 1); g.moveTo(x * r0 - y * v * .3, y * r0 + x * v * .3); g.lineTo(x * r1 * k - y * v, y * r1 * k + x * v); g.lineTo(x * (r1 * k + v * 1.6), y * (r1 * k + v * 1.6)); g.lineTo(x * r1 * k + y * v, y * r1 * k - x * v); g.lineTo(x * r0 + y * v * .3, y * r0 - x * v * .3); g.closePath(); } g.fill(); g.globalAlpha = m; }

  // ---------------------------------------------------------------- las doce
  V.doce = {
    s(z, t, f) {
      const o = z.v, e = sal(t / .38), al = 1 - sua((f - .45) / .55);
      if (o) { ctx.globalAlpha = al * .8; pega(manto('n'), z.r * 1.04 * e, t * .5, 1); }
      pega(esfera(), z.r * e, o ? t * .5 : 0, al * (o ? .35 : .9));
    },
    a(z, t, f) {
      const o = z.v, R = z.r, e = sal(t / .3), al = 1 - sua(f * 1.5 - .3), g = ctx; if (al <= 0) return;
      haces(12, R * .2 * e, R * .88 * e, 15 * (1 - f), o ? ROSA : '#f9a23c', .6 * al, -PI / 2); haces(12, R * .3 * e, R * .92 * e, 6 * (1 - f), o ? '#ffd9e8' : '#fff6da', .85 * al, -PI / 2);
      luz(0, 0, R * .8, o ? '255,80,160' : '255,170,80', .55 * (1 - sat(t / .3)));
      for (let i = 0; i < 12; i++) { const a = -PI / 2 + T * i / 12, d = R * (.62 + .34 * e); lugar(cos(a) * d, sin(a) * d, a, 1.15 - .5 * f, () => { g.globalAlpha = al; const { O } = kit('#fff', '#000'); O(i % 3 ? 'M-5 -2L6 -1.2L6 1.2L-5 2Z' : 'M-8 -3L9 -1.8L9 1.8L-8 3Z', o ? '#ffc2dc' : '#fff0c8', o ? '#4a0f2b' : '#8a4a1e', 1.3); }); }
      chispas(18, z.seed, t, .6, R * 2.6, o ? '#ff9cc8' : '#ffd98a');
    },
  };
  // ---------------------------------------------------------------- Mediodía: la aguja recorre la esfera y a las doce cae la columna
  const CAE = .62, OTRA = .55;
  V.mediodia = {
    p(z) {
      const pega1 = !z.uno && z.t >= CAE, pega2 = z.dos === 1 && z.t >= CAE + OTRA; if (!pega1 && !pega2) return;
      if (pega1) { z.uno = 1; if (z.life > 2) z.dps = 20 * P.wDmg; } else z.dos = 2; z.hitT = z.t;
      for (const e of Nuevas.vivos(z.x, z.y, z.r)) Nuevas.da(e, pega1 ? z.v : 70, { stun: .7, kb: 0 }, z.x, z.y);
      if (z.sana) for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.r * z.r) asP(Q, () => KT.heal(30));
      sfx(z.r > 90 ? 'boom' : 'hit'); sfx('campana'); game.shake = max(game.shake, z.r > 90 ? 9 : 4); if (z.r > 200) game.flash = max(game.flash || 0, .1);
    },
    s(z, t) {
      const g = ctx, R = z.r, fin = sat((z.life - t) / .45), u = sat(t / CAE), h = z.hitT ? t - z.hitT : -1, sale = sal(t / .16);
      g.globalAlpha = fin; sombra(0, 0, R * sale, R * sale, .34);
      if (u < 1) {   // la aguja, dando la vuelta, va grabando la esfera
        const a0 = PI / 2, a1 = a0 + PI * sua(u); g.save(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 1.05, a0 - PI, a0 - PI + T * sua(u)); g.closePath(); g.clip(); pega(esfera(), R * sale, 0, 1); g.restore(); pega(esfera(), R * sale, 0, .25);
        for (let i = 1; i < 5; i++) { g.save(); g.rotate(a1 - i * .13); g.globalAlpha = fin * .3 * (1 - i / 5); g.fillStyle = '#5a2b3a'; g.beginPath(); g.moveTo(0, -R * .07); g.lineTo(R * .94, 0); g.lineTo(0, R * .07); g.fill(); g.restore(); }
        g.globalAlpha = 1; g.save(); g.rotate(a1 - PI / 2); g.scale(R / 30, R / 30); const H = kit('#f8edd8', '#bd9468'); H.O('M-1.6 -5L0 28L1.6 -5L0 -7.5Z', AGUA, K, 1); H.O('M0 -7.2L1.4 -5L0 27Z', '#15736e', null); H.D(0, 0, 2.6, '#f0a95e', K, 1); g.restore();
        luz(0, 0, R * (.3 + .3 * u), '255,214,130', .5 * u); return;
      }
      const late = .5 + .12 * sin(t * 9) + .08 * sin(t * 23); luz(0, 0, R * 1.3, '255,150,60', .7 * fin); luz(0, 0, R * .8, '255,206,120', .55 * fin); pega(esfera(), R, 0, fin); pega(esfera(), R, 0, .5 * late * fin, 1);
      if (h >= 0 && h < .5) pega(esfera(), R * (1 + .16 * sal(h / .5)), 0, .8 * (1 - h / .5), 1);
    },
    a(z, t) {
      const g = ctx, R = z.r, h = z.hitT ? t - z.hitT : -1, fin = sat((z.life - t) / .45);
      if (t < CAE) {   // motas que acuden desde arriba: se agrandan al acercarse al suelo
        clara(() => { const n = pocos() ? 6 : 14, u = t / CAE; for (let i = 0; i < n; i++) { const p = (u * 1.4 + sd(z.seed + i)) % 1, a = sd(z.seed + i * 3) * T + u, d = R * (1.15 - .85 * p) * (.4 + .6 * sd(i + z.seed * 2)); trazo([cos(a) * d, sin(a) * d, cos(a) * (d + 14 * p), sin(a) * (d + 14 * p)], 1 + 2 * p, '#ffdf9c', p * u); } }); return;
      }
      if (h >= 0 && h < .62) {   // la columna, vista desde arriba: cilindro de luz con el borde nítido que se cierra
        const k = h < .07 ? sal(h / .07) : 1 - sua((h - .16) / .46), r = R * (.35 + .65 * k); if (k > 0) {
          clara(() => {
            g.globalCompositeOperation = 'source-over'; pega(columna(), r * 1.06, h * .7, .9 * k); g.globalCompositeOperation = 'lighter'; pega(columna(), r * .8, -h * 1.1, .4 * k, 1); g.globalCompositeOperation = 'source-over';
            haces(10, r * .7, r * 1.7 * (1 + h), 12 * k, '#ffbf66', .55 * k, -h * .8); haces(10, r * .7, r * 1.35 * (1 + h), 6 * k, '#fff3cf', .8 * k, .3 - h * .8);
          });
          const f0 = sat(1 - h / .12); g.globalAlpha = f0; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, 0, r * .8, 0, T); g.fill(); g.globalAlpha = 1;
          g.globalAlpha = .9 * k; g.strokeStyle = '#fff1c4'; g.lineWidth = 5 * k + .5; g.beginPath(); g.arc(0, 0, r, 0, T); g.stroke(); g.globalAlpha = 1;
          luz(0, 0, R * 1.9, '255,176,84', .4 * k);
        }
        chispas(26, z.seed + floor(z.hitT * 9), h, .6, R * 4.2, '#ffd27a');
      }
      if (z.life > 2 && t > CAE + .2) clara(() => { const n = pocos() ? 5 : 12; for (let i = 0; i < n; i++) { const p = (t * .55 + sd(z.seed + i * 5)) % 1, a = sd(z.seed + i) * T, d = R * .92 * Math.sqrt(sd(z.seed + i * 9)), s = (2.4 + 2.6 * sd(i)) * sin(p * PI) * fin; Pulido.stamp('glow', '#ffc866', cos(a) * d + sin(t * 2 + i) * 4, sin(a) * d - p * 16, s * 2.4, .8 * fin); } });
      g.globalAlpha = 1;
    },
  };
  // ---------------------------------------------------------------- Sombra larga
  V.sombralarga = {
    s(z, t) {
      const L = z.len, sale = sal(t / .17), vuelve = 1 - sua((t - (z.life - .32)) / .32), b = sat((t - .13) / .12), g = ctx, al = min(1, vuelve * 2);
      g.rotate(z.a); g.globalAlpha = al * .5; const n = pocos() ? 4 : 9;                                                       // charco que deja a los lados
      for (let i = 0; i < n; i++) { const x = L * (.12 + .8 * i / n) * sale * vuelve, w = 15 + 13 * sd(z.seed + i); g.fillStyle = TINTA; g.beginPath(); g.ellipse(x, (sd(z.seed + i * 3) - .5) * 26, w * 1.8, w * .8, 0, 0, T); g.fill(); }
      g.globalAlpha = 1; tumbada('n', 0, L * sale * vuelve, 150 + 14 * sin(t * 3), b, .95 * al);
      if (t < .5) { const k = 1 - t / .5; luz(L * .95 * sale, 0, 90, '255,80,160', .9 * k); }
    },
    a(z, t) {   // al cerrar las garras saltan astillas de sombra y tres marcas por lado
      const u = t - .16; if (u < 0 || u > .5) return; const g = ctx, L = z.len; g.rotate(z.a); g.translate(L * .86, 0); const k = 1 - u / .5;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = s * (44 - 40 * sal(u / .14)) + s * i * 9; g.globalAlpha = k; cinta(curva(-46 + i * 8, y + s * 24, 8, y + s * 20, 46 + i * 5, y - s * 2, 8), q => 9 * sin(q * PI) + .4, i % 2 ? MENTA : ROSA, K, 1.2); }
      g.globalAlpha = 1; chispas(16, z.seed, u, .45, 330, '#ff8cc0');
    },
  };
  // ---------------------------------------------------------------- zarpazos
  V.zarpa = { a(z, t, f) {
    const g = ctx, R = z.r, v = z.v; g.rotate(z.a); g.globalAlpha = 1 - sua((f - .45) / .55);
    for (const s of v === 2 ? [-1, 1] : [v ? 1 : -1]) for (let i = 0; i < 3; i++) {
      const b = sal(f * 2.7 - i * .1); if (b <= 0) continue; const abre = (v === 2 ? 1.2 : .98) * [1, .84, .62][i], d = R * [1, .78, .56][i], giro = s * [0, .1, .24][i], p = [], q = pocos() ? 8 : 12;
      for (let j = 0; j <= q; j++) { const u = j / q, a = giro + s * (abre - 2 * abre * b * u), e = d * (1 - .1 * (1 - u)); p.push(cos(a) * e, sin(a) * e); }
      const w = [25, 21, 16][i] * (v === 2 ? 1.2 : 1), perfil = u => pow(u, .8) * pow(1 - u, .45) * 1.7; cinta(p, u => w * 1.35 * perfil(u) + .4, 'rgba(255,95,168,.38)'); cinta(p, u => w * perfil(u) + .3, TINTA, ROSA, 2.2); cinta(p.map((x, j) => x * 1.035), u => w * .26 * perfil(u) + .2, '#ffe3ef');
    }
    luz(R * .7, 0, R * .55, '255,80,160', .5 * (1 - f));
  } };
  // ---------------------------------------------------------------- ulti de Cenit: la noche
  J.noche = {
    p() {},
    fin() {
      const x = P.x, y = P.y; NV.pullAll(x, y, 330, .72, .5); Nuevas.zona('cierre', x, y, 250, 1.25, {}); sfx('whoosh'); P.hurtCd = max(P.hurtCd || 0, .5);
      NV.after(.36, () => { for (const e of Nuevas.vivos(x, y, 250)) Nuevas.da(e, 240, { kb: 46 }, x, y); sfx('boom'); sfx('campana'); game.shake = max(game.shake, 13); game.flash = max(game.flash || 0, .1); });
    },
    sobre(Q, t) { if (t < .5) { const u = t / .5, g = ctx; for (let i = 0; i < 10; i++) { const a = T * i / 10 + .3, d = 92 * (1 - sal(u)) + 8; cinta(curva(cos(a) * (d + 70), sin(a) * (d + 70), cos(a + .5) * (d + 34), sin(a + .5) * (d + 34), cos(a + .7) * d, sin(a + .7) * d, 7), q => 26 * (1 - u * .6) * q + .5, TINTA, ROSA, 1.8); } g.globalAlpha = 1; } },
  };
  V.cierre = {   // la noche se cierra sobre sí misma y revienta en amanecer
    s(z, t) {
      const g = ctx, R = z.r; if (t < .36) { const u = t / .36; pega(manto('n'), R * 1.1 * (1 - .82 * u * u), -t * 9, 1); pega(manto('n'), R * .8 * (1 - .8 * u * u), t * 12, 1); return; }
      const h = t - .36, k = 1 - sat(h / .85); pega(esfera(), R * sal(h / .3), 0, k, 1); luz(0, 0, R * 1.3, '255,150,60', k * .9); grietas(R * .62, z.seed, k, '#ffb14a', k);
    },
    a(z, t) {
      const g = ctx, R = z.r; if (t < .36) { const u = t / .36; for (let i = 0; i < (pocos() ? 8 : 16); i++) { const a = T * i / 16 + u * 2.6, d = R * 1.15 * (1 - u) + 6; g.globalAlpha = min(1, u * 4); cinta(curva(cos(a) * (d + 80), sin(a) * (d + 80), cos(a + .5) * (d + 36), sin(a + .5) * (d + 36), cos(a + .8) * d, sin(a + .8) * d, 7), q => 27 * q * (1 - .5 * u) + .4, TINTA, ROSA, 1.8); } g.globalAlpha = 1; luz(0, 0, 70 * (1 - u) + 20, '255,240,200', u); return; }
      const h = t - .36, k = 1 - sat(h / .5); if (k > 0) { const q = sal(h / .2); haces(pocos() ? 12 : 24, R * .1, R * 1.22 * q, 17 * k, '#f28a2e', .8 * k, .2); haces(pocos() ? 12 : 24, R * .1, R * 1.08 * q, 11 * k, '#ffc25c', .9 * k, .2); haces(12, R * .08, R * .8 * q, 9 * k, '#fff3cf', k, .1); pega(columna(), R * .74 * q, h, k); luz(0, 0, R * .9, '255,160,70', .5 * k * k); }
      chispas(40, z.seed, h, .85, R * 3.4, '#ffd27a'); if (h < .8) { g.save(); Nuevas.vuelan(pocos() ? 8 : 18, z.seed + 5, h, .8, 420, (i, x, y, u, a) => { g.globalAlpha = 1 - u; lugar(x, y, a + u * 5, 1 - u * .5, () => kit('#fff', '#000').O('M-8 -3L2 -5L9 0L1 5Z', i % 2 ? TINTA : PETROLEO, ROSA, 1.2)); }); g.restore(); }
    },
  };
  // ---------------------------------------------------------------- ulti de Nadir: el día
  J.dia = {
    p(dt, t) { if (t < .5) return; P.ceCor = (P.ceCor || 0) - dt; if (P.ceCor <= 0 && P.nuL - t > .3) { P.ceCor = .55; CenitKit.corona(); } },
    fin() { const z = CenitKit.mediodia(P.x, P.y, 240, 200, 1.6); z.sana = 1; },
    sobre(Q, t) { if (t < .55) { const k = 1 - t / .55; haces(16, 16, 230 * sal(t / .3), 15 * k, '#f9a23c', .85 * k, t * .6); haces(16, 14, 200 * sal(t / .3), 7 * k, '#fff0c4', .95 * k, t * .6); luz(0, 0, 120, '255,190,110', .7 * k); } },
  };
  // ---------------------------------------------------------------- Pozo de noche: una boca en el suelo
  V.pozo = {
    p(z, dt) { z.dps = 26 * P.wDmg; z.slow = .5; const F = z.v ? 230 : 130; for (const e of Nuevas.vivos(z.x, z.y, z.r * 1.35)) { if (NV.big(e)) continue; const dx = z.x - e.x, dy = z.y - e.y, d = hypot(dx, dy); if (d > 14) { const s = min(d, F * dt); e.x += dx / d * s; e.y += dy / d * s; } } },
    fin(z) { for (const e of Nuevas.vivos(z.x, z.y, z.r)) Nuevas.da(e, z.v ? 140 : 70, { stun: .4, kb: 0 }, z.x, z.y); Nuevas.zona('mordisco', z.x, z.y, z.r, .45, { seed: z.seed }); sfx('claw'); sfx('hit'); game.shake = max(game.shake, 7); },
    s(z, t) {
      const g = ctx, R = z.r, abre = sal(t / .28), cierra = sua((t - (z.life - .2)) / .2), r = R * abre; g.globalAlpha = 1; pega(manto('n'), r * 1.24, -t * .5, 1);
      const w = i => 1 + .035 * sin(i * 2.4 + t * 5 + z.seed); g.fillStyle = '#020a0e'; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = T * i / 30, d = r * .84 * w(i % 30); g.lineTo(cos(a) * d, sin(a) * d); } g.closePath(); g.fill(); g.strokeStyle = ROSA; g.lineWidth = 2.6; g.stroke();
      g.save(); g.clip(); luz(0, 0, r * .9, '150,20,90', .55);                                                                 // dentro: escalones que bajan y corrientes hacia el fondo
      for (let c = 1; c < 5; c++) { g.globalAlpha = .75; g.strokeStyle = ['#0f3a44', '#0c2f38', '#09252d', '#071c22'][c - 1]; g.lineWidth = r * .07; g.beginPath(); g.ellipse(0, 0, r * (.84 - c * .15), r * (.84 - c * .15), 0, 0, T); g.stroke(); }
      const n = pocos() ? 5 : 9; for (let i = 0; i < n; i++) { const u = (t * .8 + sd(z.seed + i)) % 1, p = []; for (let j = 0; j <= 9; j++) { const q = min(1, u + j * .05), a = T * i / n - t * 1.2 - q * 3.4, d = r * .84 * (1 - q); p.push(cos(a) * d, sin(a) * d); } g.globalAlpha = sin(u * PI); cinta(p, q => 8 * (1 - u) * sin(q * PI) + .3, i % 3 ? ROSA : MENTA); }
      const ojo = sat((sin(t * 1.7 + z.seed) + .75) * 3) * abre; g.globalAlpha = 1; for (const s of [-1, 1]) lugar(s * r * .17, r * .02, s * -.35, 1, () => { luz(0, 0, r * .24, '120,255,200', .7 * ojo); g.fillStyle = MENTA; g.beginPath(); g.ellipse(0, 0, r * .11, r * .06 * ojo + .01, 0, 0, T); g.fill(); });
      g.restore();
      dientes(r, .3 + .06 * sin(t * 4) + cierra * .6, z.seed);
    },
  };
  function dientes(r, mete, s) { const g = ctx, n = 14; for (let i = 0; i < n; i++) { const a = T * (i + .5) / n, l = r * mete * (i % 2 ? .82 : 1) * (.9 + .2 * sd(s + i)); g.save(); g.rotate(a); g.beginPath(); g.moveTo(r * .93, -r * .13); g.quadraticCurveTo(r * .84 - l * .4, -r * .1, r * .86 - l, r * .02); g.quadraticCurveTo(r * .84 - l * .35, r * .06, r * .93, r * .12); g.closePath(); g.fillStyle = i % 2 ? '#ffc9de' : '#fff0f6'; g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke(); g.restore(); } }
  V.mordisco = { s(z, t, f) { const k = 1 - f; ctx.globalAlpha = k; pega(manto('n'), z.r * (1.2 - .5 * f), t * 3, 1); }, a(z, t, f) { const u = sat(t / .09); ctx.globalAlpha = 1 - sua((t - .16) / .2); if (t < .36) dientes(z.r * (1.02 - .2 * u), .3 + .48 * u, z.seed); ctx.globalAlpha = 1; clara(() => haces(14, 6, z.r * 1.1 * sal(f * 2), 8 * (1 - f), ROSA, .8 * (1 - f), z.seed)); chispas(20, z.seed, t, .42, 420, '#ff9cc8'); } };
  // ---------------------------------------------------------------- Relevo: uno se va en luz y el otro sale de la tinta
  V.relevo = {
    s(z, t, f) {
      const k = 1 - f, R = z.r; if (z.v) { pega(manto('d'), R * 1.15 * sal(t / .16), t, k); luz(0, 0, R, '255,140,60', .45 * k); } else { pega(manto('n'), R * 1.12 * sal(t / .16), -t, k); }
      if (z.v) { const dx = z.x0 - z.x, dy = z.y0 - z.y, d = hypot(dx, dy) || 1, u = sal(t / .16); ctx.globalAlpha = k; cinta([0, 0, dx * u * .5 - dy / d * 12, dy * u * .5 + dx / d * 12, dx * u, dy * u], q => 26 * k * sin(PI * (.1 + .8 * q)), TINTA, ROSA, 1.6); }
    },
    a(z, t, f) {
      const k = 1 - sat(t / .5), R = z.r; if (k <= 0) return; if (z.v) { haces(10, 6, R * .92 * sal(t / .2), 21 * k, '#f28a2e', .85 * k, 1); haces(10, 4, R * .82 * sal(t / .2), 14 * k, '#ffc25c', k, 1); haces(10, 3, R * .6 * sal(t / .2), 7 * k, '#fff6dc', k, 1); tumbada('c', atan2(z.y0 - z.y, z.x0 - z.x), 78, 56, 1 - k, k); }
      else for (let i = 0; i < 9; i++) { const a = T * i / 9 + .2, e = sal(t / .22), d = R * e; ctx.globalAlpha = k; cinta(curva(cos(a) * 12, sin(a) * 12, cos(a + .25) * d * .7, sin(a + .25) * d * .7, cos(a + .75) * d, sin(a + .75) * d, 7), q => 30 * (1 - q) * (.35 + .65 * k) + .5, TINTA, ROSA, 2); }
      ctx.globalAlpha = 1; chispas(16, z.seed, t, .5, 380, z.v ? '#ffd27a' : '#ff9cc8');
    },
  };
  // ================================================================ la aguja lanzada
  NV.paint.shape('ceaguja', () => {
    const g = ctx, H = kit('#fff', '#000'); luz(-10, 0, 20, '255,190,96', .6); g.save(); g.rotate(-PI / 2); H.O('M-1.5 -9L0 13L1.5 -9L0 -11Z', '#fff6dc', '#8a4a1e', 1); H.O('M0 -9.6Q4.6 -8 4.2 -3.8Q2.6 -6 0 -6Q-2.6 -6 -4.2 -3.8Q-4.6 -8 0 -9.6Z', ORO, '#8a4a1e', .9); g.restore();
  });
  return { suelo, encima, cenit, nadir };
})();
