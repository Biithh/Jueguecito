'use strict';
// =============================================================== Godzilla y Mechagodzilla mirando al frente (beta)
// Postura de monstruo: encorvado hacia delante, con el lomo y las placas a la vista, los muslos detrás, los brazos colgando y la cabeza (a su
// tamaño de verdad, nada de cabezones) baja y por delante, mirando al frente (+Y). Lo llama figuras.js (kaiju y mechakaiju). Solo dibuja: la boca sigue a 20 unidades del centro (gzMouthAt).
//   goji(c, o, ang)      los 6 Godzilla (gzOf) y las 4 formas de Shin       mecha(o, t, rc, c)   el de 1974 y el del MonsterVerse (mzmv)
const Kaijus = (() => {
  const Q0 = Figuras.kit, { pair } = Q0; let G = 1;   // G: grosor de los trazos (la cabeza se dibuja a menor escala)
  const tr = (d, f, b, w) => Q0.tr(d, f, b, (w || 1) * G), ln = (d, c, w) => Q0.ln(d, c, (w || 1) * G), ball = (x, y, r, f, b, w) => Q0.ball(x, y, r, f, b, (w || 1) * G), el = (x, y, a, b, f, c, w, g) => Q0.el(x, y, a, b, f, c, (w || 1) * G, g);
  const { sin, cos, PI, min, max, atan2, abs, hypot } = Math, K = '#110e1b', W = '#fff6e6', T = (a, b, l) => Estilo.tinta(a, b, l), mix = Estilo.mix;
  const at = (x, y, k, a, fn) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  const suma = fn => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
  const brillo = (x, y, r, rgb, a) => suma(() => { ctx.globalAlpha *= a; ctx.drawImage(rkGlowSpr(rgb), x - r, y - r, r * 2, r * 2); });
  // ------------------------------------------------------------------ placas dorsales: hacia −Y, alto ≈ 15·s
  const PLACA = {
    mv: ['M0 -13L2.2 -7.8L5.8 -9.4L4.6 -4.6L8.2 -3.6L5.4 0L6 3.4H-6L-5.4 0L-8.2 -3.6L-4.6 -4.6L-5.8 -9.4L-2.2 -7.8Z', 'M0 -13L-2.2 -7.8L-5.8 -9.4L-4.6 -4.6L-8.2 -3.6L-5.4 0L-6 3.4H-2L-1 -4Z', 'M0 -10V2M-1 -4L-5 -6.6M1 -4L5 -6.6M-1 0L-5.6 -2.4M1 0L5.6 -2.4'],
    m1: ['M1 -17L2.8 -9.6L5.2 -12L4.6 -5.4L7.2 -6.4L5.4 0L5.8 3.4H-5.8L-4.8 -.6L-7.4 -4L-3.8 -4.8L-5 -10.4L-1.8 -8.6Z', 'M1 -17L-1.8 -8.6L-5 -10.4L-3.8 -4.8L-7.4 -4L-4.8 -.6L-5.8 3.4H-2L-.6 -6Z', 'M.6 -13L0 1M1 -6L4 -8.4M-1 -3L-4.6 -6.6M2 0L5 -3'],
    shin: ['M-1 -12L1.8 -8L4.4 -10L4.2 -4.6L7 -3.6L5 3.4H-5L-6.6 -1.6L-3.8 -4.4L-5.2 -8.6L-2.4 -6.8Z', 'M-1 -12L-2.4 -6.8L-5.2 -8.6L-3.8 -4.4L-6.6 -1.6L-5 3.4H-1.6L-1.4 -5Z', 'M-.6 -8L0 1M1 -4L4 -6M-1 -1L-4.4 -3'],
    ult: ['M-1.6 -14L5.4 -9L4 -6L7.4 -3.4L5.6 3.4H-5.6L-6.8 -4L-4.4 -5.4L-5.8 -10L-3 -8.8Z', 'M-1.6 -14L-3 -8.8L-5.8 -10L-4.4 -5.4L-6.8 -4L-5.6 3.4H-2L-1.4 -5Z', 'M-1 -10L0 1M1 -5L4.6 -8M-1 -1L-5 -4M1 -1L5.6 -3'],
    earth: ['M0 -18Q5.4 -9 5.8 -2L4.8 3.4H-4.8L-5.8 -2Q-5.4 -9 0 -18Z', 'M0 -18Q-5.4 -9 -5.8 -2L-4.8 3.4H-1L-.6 -8Z', 'M0 -13V2M0 -6L3.4 -8.6M0 -6L-3.4 -8.6M0 -1L4 -4M0 -1L-4 -4'],
    sg: ['M.6 -18L5 -10L3.8 3.4H-3.8L-4.8 -8Z', 'M.6 -18L-4.8 -8L-3.8 3.4H-.6L-.2 -8Z', 'M.6 -17L0 2'],
    mz: ['M0 -13L4.6 -5L4 3.4H-4L-4.6 -5Z', 'M0 -13L-4.6 -5L-4 3.4H-.6L0 -4Z', 'M0 -11V2'],
    apex: ['M1.4 -17L4.6 -7L3.6 3.4H-3.8L-4.8 -4Z', 'M1.4 -17L-4.8 -4L-3.8 3.4H-.6L.4 -6Z', 'M1.2 -14L0 2'],
  };
  const claro = new Map(), tono = (a, b, k) => { const q = a + b + k; let r = claro.get(q); if (!r) claro.set(q, r = mix(a, b, k)); return r; };
  function placa(d, x, y, a, s, L, on, sube) {
    const [f, l, v] = PLACA[d], c = on ? L.lglow || L.glow : L.plate;
    at(x, y, s * (1 + .3 * (sube || 0)), a, () => {
      if (on) brillo(0, -5, 17, L.lgc || L.gc, .7);
      tr(f, on ? c : tono(c, L.pline, .22), on ? L.pline : K, 1.3 / s); tr(l, on ? '#ffffff' : c, null); ln(v, on ? L.canto || L.pline : d === 'shin' ? '#d8352a' : tono(c, L.pline, .62), d === 'shin' ? 1.1 : .8);
      if (d === 'sg') ln('M.6 -17L5 -10', '#ff9ad8', 1.2);
    });
  }
  // cresta que asoma por detrás de la cabeza, de la fila más lejana a la nuca
  const CRESTA = {
    mv: [[0, -17, .62], [5.6, -14, .52, .3], [0, -10, .98], [7.6, -7, .7, .42], [0, -2.4, 1.1], [7, .6, .56, .5], [0, 4, .66]],
    m1: [[0, -17, .66], [5.4, -14, .54, .28], [0, -10, 1.02], [7.6, -7, .78, .42], [1, -2.4, 1.12, .06], [7.4, 1, .56, .56], [0, 4, .62]],
    ult: [[0, -16, .56], [0, -10, .92], [6.6, -7.4, .58, .42], [0, -3, 1.04], [6.4, .4, .5, .5], [0, 3.6, .6]],
    earth: [[0, -18, .56], [5.6, -15, .5, .3], [0, -11, .84], [7.6, -8, .7, .42], [0, -3, 1], [7.6, 0, .6, .5], [0, 4, .6]],
    shin: [[0, -18, .6], [4.4, -15, .44, .26], [0, -11, .86], [6, -8, .56, .4], [0, -4, .92], [5, -1, .42, .5], [0, 2, .56]],
    sg: [[0, -16, .5], [0, -10, .76], [5.4, -8, .5, .4], [0, -3, .82], [0, 3, .48]],
  };
  // ------------------------------------------------------------------ cola: contorno que se afina, más placas pequeñas encima
  function cola(p, w0, L, d, n, lit, extra) {
    const g = ctx, m = p.length, H = p.map((q, i) => { const a = p[max(0, i - 1)], b = p[min(m - 1, i + 1)], h = hypot(b.x - a.x, b.y - a.y) || 1, w = w0 * (1 - .9 * i / (m - 1)); return [-(b.y - a.y) / h * w, (b.x - a.x) / h * w]; });
    const traza = k => { g.beginPath(); p.forEach((q, i) => g.lineTo(q.x + H[i][0] * k, q.y + H[i][1] * k)); for (let i = m - 1; i >= 0; i--) g.lineTo(p[i].x - H[i][0], p[i].y - H[i][1]); g.closePath(); };
    g.lineJoin = 'round'; traza(1); g.fillStyle = L.dark; g.fill(); g.strokeStyle = K; g.lineWidth = 1.6; g.stroke(); traza(.35); g.fillStyle = L.body; g.fill();
    if (extra) extra(p, H);
    for (let i = m - 2; i >= 1; i--) { const q = p[i], b = p[i + 1]; placa(d, q.x, q.y, atan2(b.y - q.y, b.x - q.x) + PI / 2, .24 + .34 * (1 - i / m), L, lit > 0 && m - 2 - i < lit * n); }
  }
  const puntos = (o, q, s, ang, t) => {
    const p = s === 'shin' ? gzNoodle(0, 0, ang, t, q, true) : kaijuTail(0, 0, ang, t, o.tailAim), sh = GZ_SH[s]; if (sh && sh.tk !== 1) for (const v of p) { v.x = p[0].x + (v.x - p[0].x) * sh.tk; v.y = p[0].y + (v.y - p[0].y) * sh.tk; }
    if (o.curva) { const n = p.length - 1, B = s === 'shin' ? 3.6 : 2.96; for (let i = 1; i <= n; i++) { const a = ang + PI + B * (i / n) ** 1.38, l = (s === 'shin' ? 60 : 47) / n; p[i].x = p[i - 1].x + cos(a) * l; p[i].y = p[i - 1].y + sin(a) * l; } }
    return p;
  };
  // ------------------------------------------------------------------ brazos con garras; el que pega se lanza hacia delante
  function brazos(o, L, m) {
    const rc = o.recoil || 0; m = m || {}; const k = m.k || 1, an = m.an || 7.4;
    pair(s => {
      const e = s === (o.swing || 1) ? rc : 0, x = m.x - m.x * .46 * e, y = m.y + 11 * e, R = m.r || 1;
      Estilo.brazo(m.h, 1, x, y - 2.4, an, L.body, null);
      el(m.h, 0, 6.4 * R, 7.4 * R, T(tono(L.body, '#ffffff', .07), L.dark), K, 1.5, -.3); ln(`M${m.h + 1} ${-5 * R}L${m.h + 4 * R} ${-3 * R}`, tono(L.body, '#ffffff', .24), 1.2);
      at(x, y, k, -.24 + .5 * e, () => {
        for (let i = -1; i <= 1; i++) at(i * 3, 2.6 - abs(i) * .7, 1, -i * .2, () => tr('M-1.7 -1L-.8 5.6L0 7.4L1.3 5L1.7 -1Z', m.garra || '#e9e4d8', K, 1));
        el(0, -.4, 5.4, 4.7, T(tono(L.body, '#ffffff', .1), L.dark), K, 1.4); ln('M-2.6 -2L-2 1.4M.6 -2.6L.8 1', tono(L.body, '#ffffff', .26), .9);
      });
    });
  }
  // ------------------------------------------------------------------ bocas
  // a: cuánto se abre (0-1). Dientes de arriba con T1 y de abajo con T2: [x, alto]
  function garganta(L, a, w, y, h, T1, T2) {
    at(0, y, 1, 0, () => {
      ctx.save(); ctx.scale(w / 8, (h * a) / 6); tr('M-8 0Q0 -1.6 8 0L6.6 5Q0 8.4 -6.6 5Z', '#2a0a14', K, 1.2); ctx.restore();
      suma(() => { ctx.globalAlpha *= .35 + .6 * a; ctx.drawImage(rkGlowSpr(L.lgc || L.gc), -w * 1.3, -h * .7, w * 2.6, h * 2.2 * a + 4); ctx.drawImage(rkGlowSpr('255,255,255'), -w * .6, h * .05, w * 1.2, h * a); });
      for (const [x, q] of T1) pair(() => at(x, -.4, q, 0, () => tr('M-1 0L0 3L1 0Z', W, K, .7)));
      for (const [x, q] of T2) pair(() => at(x, h * a * .82 - abs(x) * .12, q, 0, () => tr('M-1 .4L0 -2.8L1 .4Z', W, K, .7)));
    });
  }
  const ojo = (d, c, x, y, r) => pair(() => { tr(d, c, K, 1.1); el(x, y, r * .62, r, K, null); ball(x - .6, y - .7, r * .34, '#ffffff', null); });
  // ------------------------------------------------------------------ cabezas
  const CAB = {
    // MonsterVerse: cuadrada, de oso, ceño muy marcado, hocico corto y ancho, agallas en el cuello
    mv(L, a) {
      const c = L.body, h = tono(c, '#ffffff', .13), d = L.dark;
      pair(() => { tr('M9 2L19.4 -3L19 9L11 14Z', T(tono(c, '#000000', .2), d), K, 1.3); ln('M14 1.4L18 .4M13.6 5L18 4.8M12.8 8.6L16.6 9.4', d, 1.5); });
      if (a > .05) { at(0, 7.4 * a, 1, 0, () => tr('M-10 8L-8.6 13.6Q0 18.8 8.6 13.6L10 8Z', T(c, d), K, 1.6)); garganta(L, a, 8.4, 12.6, 8, [[2, .9], [4.6, 1.1], [7, .9]], [[1.4, .8], [4, 1.1], [6.4, .8]]); }
      tr('M-15.8 -1.4Q-15.4 -13.8 0 -15Q15.4 -13.8 15.8 -1.4L14.2 5.4L10.8 9.6L9.4 14Q0 17.6 -9.4 14L-10.8 9.6L-14.2 5.4Z', T(c, d), K, 1.7);
      ln('M-10 -8.6Q-6 -11.6 -1 -12M-12.4 -4.8L-11 -7', tono(c, '#ffffff', .34), 1.5); ln('M-4 -9L-2 -7L-3 -4.6M4 -9.6L2.4 -7.4L3.6 -5M8 -8.6L9 -6.4', d, 1);
      ojo('M4.2 3.6L13 -.8L12.6 3.6Q9 6.4 5 5.6Z', L.eye, 8.6, 2.8, 1.5);
      tr('M-5.6 .6Q0 -1.6 5.6 .6L9.6 7.6Q10.4 12.6 8 14.4Q0 17 -8 14.4Q-10.4 12.6 -9.6 7.6Z', T(h, tono(c, d, .55)), K, 1.4);
      pair(() => { tr('M2.4 2L6.6 -3L15.6 -5.6L15.4 -1L9.6 .8L4.6 4.4Z', T(h, d), K, 1.3); el(3.5, 7.8, 1.5, .95, K, null, 0, .5); ln('M6.4 5.6L8 8', d, 1); });
      ln('M-3 1.6L-1.6 4M3 1.6L1.6 4', d, 1); ln('M-4.6 4Q0 2.6 3 3.2', tono(c, '#ffffff', .34), 1.2);
      if (a <= .05) { ln('M-9 11.2Q-4.6 13 0 12Q4.6 13 9 11.2', K, 1.7); for (const [x, q] of [[2, .62], [4.6, .8], [7, .62]]) pair(() => at(x, 12.2 - x * .06, q, 0, () => tr('M-1.1 0L0 3L1.1 0Z', W, K, .8))); }
    },
    // Minus One: más redonda, piel con cicatrices de queloide, dientes de abajo por fuera, ojos claros y fijos
    m1(L, a, q, t) {
      const c = L.body, h = tono(c, '#ffffff', .12), d = L.dark, quema = q && q.gzBurn > 0;
      pair(() => tr('M9 1L18 -3.4L18 8L11 13Z', T(tono(c, '#000000', .2), d), K, 1.3));
      if (a > .05) { at(0, 7.8 * a, 1, 0, () => tr('M-10.6 7L-9.4 13.6Q0 19.6 9.4 13.6L10.6 7Z', T(c, d), K, 1.6)); garganta(L, a, 8.8, 12, 8.6, [[1.8, .9], [4.4, 1.2], [7.2, 1]], [[2.6, 1], [5.4, 1.2], [7.6, .8]]); }
      tr('M-15 0Q-16.4 -12.8 -5 -15.6L-3 -17.4L-1 -15.8L2 -17.8L4 -15.4Q16.4 -12.8 15 0L13.4 7.4L10.4 13.4Q0 18.2 -10.4 13.4L-13.4 7.4Z', T(c, d), K, 1.7);
      ln('M-10.4 -9.4Q-6.6 -12.4 -3 -12.8', tono(c, '#ffffff', .36), 1.5);
      ln('M-7 -7Q-5 -9 -3 -7.6M1 -10Q3 -11.6 5 -10M6 -6.4Q8 -8.4 10 -6.4M-12.6 -3Q-11.4 -5 -9.6 -4M-13 8Q-11.6 6 -10.4 7.6M10.6 6.4Q12 5 12.8 6.6', '#8d7d6c', 1.5);
      if (quema) { tr('M1 -14.6Q15 -12.6 14.6 0L13 7.4L10 13L5 8L7 2L3 -4L5 -9Z', '#a8322a', '#5a1210', 1); suma(() => { ctx.globalAlpha *= .6 + .3 * sin(t * 9); ln('M4 -10L8 -5L6 0L10 5', '#ffb27a', 1.5); }); }
      ojo('M4 3.8L11.6 .4L11.4 4Q8.4 6.2 4.8 5.6Z', '#f4ecc8', 8, 3.4, 1.15);
      tr('M-5 2Q0 0 5 2L8.8 8.4Q9.4 11.4 7.6 12.4Q0 14.4 -7.6 12.4Q-9.4 11.4 -8.8 8.4Z', T(h, tono(c, d, .55)), K, 1.3);
      pair(() => { tr('M2.6 3L6 -1.4L13.8 -4L13.8 0L9 1.4L4.6 4.8Z', T(h, d), K, 1.3); el(3, 7.8, 1.2, 1, K, null, 0, .4); }); ln('M-2.6 3L-1.4 5M2.6 3L1.4 5', d, 1);
      if (a <= .05) { ln('M-10.4 10.6Q-5 13.4 0 12.6Q5 13.4 10.4 10.6', K, 1.8); for (const [x, s] of [[2.4, .7], [5.2, 1], [8.2, 1.15]]) pair(() => at(x, 13.6 - x * .16, s, 0, () => tr('M-1.1 .6L0 -3L1.1 .6Z', W, K, .8))); }
    },
    // Shin: ojos diminutos y muy abiertos, sin labios, la boca llena de dientes torcidos
    shin(L, a, q, t, form) {
      const c = L.body, h = tono(c, '#ffffff', .12), d = L.dark;
      if (form < 3) {   // 1.ª y 2.ª forma: cara de pez, ojos saltones y branquias rojas
        if (a > .05) garganta(L, a, 8, 12, 5.6, [[2, .7], [5, .8]], [[3, .7], [6, .6]]);
        tr('M-13.6 -2Q-13 -14 0 -14.6Q13 -14 13.6 -2Q14.4 6 10.6 11.4Q0 17 -10.6 11.4Q-14.4 6 -13.6 -2Z', T(c, d), K, 1.6); ln('M-8 -10Q-4 -12.6 1 -12.4', tono(c, '#ffffff', .4), 1.6); ln('M-3 -8L-1 -5L-3 -2M4 -9L3 -5.6L5 -3', d, 1.1);
        pair(() => { ball(9, 0, 5.6, '#fbf6e6', K, 1.4); ball(8.6, .9, 1.7, K, null); ln('M4.4 -4Q9 -7.4 13.6 -3.4', d, 1.3); el(2.6, 5, .9, 1.3, K, null); });
        if (a <= .05) { ln('M-9.6 9Q0 13.4 9.6 9', K, 1.6); for (const x of [1.6, 4.4, 7.2]) pair(() => at(x, 11 - x * .2, .6, 0, () => tr('M-1.1 0L0 3L1.1 0Z', W, K, .8))); }
        return;
      }
      const A = max(.32, a);
      at(0, 4.4 * A, 1, 0, () => tr('M-11 6L-9.4 13.6Q0 19.4 9.4 13.6L11 6Z', T(c, d), K, 1.6)); garganta({ gc: a > .05 ? L.gc : '160,20,30' }, A, 10.6, 9, 9.4, [[1, 1], [3.4, 1.3], [5.8, .9], [8.2, 1.2]], [[2.2, 1.1], [4.8, .9], [7.2, 1.2]]);
      tr('M-13 0Q-14.6 -13 -4 -15.8L0 -14.6L5 -16Q14.6 -13 13 0L12 7Q10.6 10.6 7.4 9.6Q0 7.6 -7.4 9.6Q-10.6 10.6 -12 7Z', T(c, d), K, 1.7); ln('M-9 -9.6Q-6 -12.6 -2 -12.6', tono(c, '#ffffff', .3), 1.5);
      suma(() => { ctx.globalAlpha *= .75 + .25 * sin(t * 6); ln('M-7 -11L-5 -6.6L-7.4 -3M2 -13L.6 -8.6L3 -4L1 1M9 -10L8 -6L10.6 -2M-3 -6L-1.6 -1L-3 4M-10.6 3L-8 6M10 4L7.6 6.6', '#ff3a2a', 1.2); });
      pair(() => { ball(7.6, 1.4, 2.7, '#fdf4e4', K, 1.2); ball(7.4, 1.8, .9, K, null); ln('M4 -1.4Q7.6 -3.6 11 -.8', d, 1.4); el(2.2, 5.4, .8, 1.1, K, null); });
    },
    // Última: hocico largo de dinosaurio, ojos juntos y sonrisa enorme con colmillos de abajo
    ult(L, a) {
      const c = L.body, h = tono(c, '#ffffff', .15), d = L.dark;
      pair(() => tr('M8 0L18 -4L17.6 7L10 11Z', T(tono(c, '#000000', .2), d), K, 1.3));
      at(0, 4 * a, 1, 0, () => { tr('M-12.6 4L-11.6 12Q-6 18.6 0 18.6Q6 18.6 11.6 12L12.6 4Z', T(tono(c, '#cfe0f0', .22), d), K, 1.6); });
      if (a > .05) garganta(L, a, 9.4, 11, 7, [[2, .9], [5, 1], [8, .9]], [[3, 1], [6, 1.1]]);
      tr('M-13 -2Q-12 -13.6 0 -14.8Q12 -13.6 13 -2L12.6 6Q10 10.4 6.6 11.4Q0 13.4 -6.6 11.4Q-10 10.4 -12.6 6Z', T(c, d), K, 1.7); ln('M-8.4 -9.6Q-4.6 -12 0 -12.2', tono(c, '#ffffff', .4), 1.5); ln('M-6 -8L-4 -5.6M6 -8.4L4 -5.8M-10 -3L-8.6 0M10 -3L8.6 0', d, 1.1);
      tr('M-3.6 -1Q0 -3 3.6 -1L6.8 5.6Q7 9.4 5 10.6Q0 12 -5 10.6Q-7 9.4 -6.8 5.6Z', T(h, tono(c, d, .5)), K, 1.3); pair(() => el(2.7, 6.6, 1.2, .85, K, null, 0, .4));
      ojo('M2.6 .2L8.6 -3.2L8.8 .4Q6 2.6 3.2 1.8Z', L.eye, 5.8, -.4, 1.2); pair(() => tr('M1.6 -.6L4.4 -4L10.4 -6L10 -2.8L6 -1.6L3 1Z', T(h, d), K, 1.2));
      const y = 4 * a; ln('M-12 7.6Q-9 11.4 -5.4 12Q0 13.4 5.4 12Q9 11.4 12 7.6', K, 1.7);
      for (const [x, u, s] of [[1.6, 12.6, .8], [4.4, 12, .9], [7.2, 10.8, 1], [9.8, 9, .95]]) pair(() => at(x, u, s, -x * .05, () => tr('M-1.2 0L0 3.4L1.2 0Z', W, K, .85)));
      for (const [x, u, s] of [[3, 15.6, .9], [6, 14.4, 1.1], [9, 12.4, 1.2]]) pair(() => at(x, u + y, s, x * .04, () => tr('M-1.1 .6L0 -3.2L1.1 .6Z', W, K, .85)));
    },
    // Earth: corteza y musgo, mandíbula de placas sin dientes a la vista
    earth(L, a) {
      const c = L.body, h = tono(c, '#cfe0a8', .18), d = L.dark;
      pair(() => { tr('M9 1L20 -4L20 9L11 14Z', T(tono(c, '#000000', .2), d), K, 1.3); ln('M12 3L18 0M12 7L18 6', '#6f7f56', 1.3); });
      if (a > .05) { at(0, 8 * a, 1, 0, () => tr('M-10.6 7L-9 14Q0 19.4 9 14L10.6 7Z', T(c, d), K, 1.6)); garganta(L, a, 8, 13, 7.6, [[3, .8], [6, .8]], [[4, .8]]); }
      tr('M-15 -2L-13 -10L-7 -14L0 -16L7 -14L13 -10L15 -2L14 6L10 14Q0 18.4 -10 14L-14 6Z', T(c, d), K, 1.7); ln('M-10.6 -9L-5.6 -12.4L-1 -13.4', '#9aa77a', 1.6);
      ln('M-3 -12L-4 -7L-1.6 -3M4 -12.6L3 -8L5.4 -4.6M9 -9.6L8 -6M-9 -7L-8 -4M-12.6 3L-9.6 6L-10 10M12.6 3L9.6 6L10 10', d, 1.3); ln('M-7 -10L-5.6 -8.6M1 -13L2 -11M8 -11L9.4 -9.4M-12 -4L-11 -2.4', '#7f9a4e', 1.8);
      tr('M-5 1L0 -1L5 1L9 8L7.4 14Q0 16.4 -7.4 14L-9 8Z', T(h, tono(c, d, .5)), K, 1.4); ln('M-4 3L-5.4 9M4 3L5.4 9M0 1V6', d, 1.1); pair(() => el(3, 7.6, 1.2, .8, K, null, 0, .5));
      ojo('M4.4 3L11.6 -.2L11 3Q8.4 4.8 5 4.6Z', '#7fe6ff', 8, 2.4, 1); pair(() => { tr('M3 2L7 -3.4L15 -5.6L14.6 -.8L9 .6L4.8 3.8Z', T(h, d), K, 1.3); ln('M8 -3L12 -4', '#9aa77a', 1.1); });
      if (a <= .05) { ln('M-9 11Q0 13 9 11', K, 1.8); ln('M-6 11.6V14.4M-3 12V15.4M0 12.2V15.6M3 12V15.4M6 11.6V14.4', K, 1.2); }
    },
    // Space Godzilla: cresta de cristal dorado y dos colmillos hacia fuera
    sg(L, a, q, t) {
      const c = L.body, h = tono(c, '#9fb4ff', .2), d = L.dark;
      pair(() => tr('M9 1L18 -3L18 8L11 13Z', T(tono(c, '#000000', .2), d), K, 1.3));
      if (a > .05) { at(0, 7.4 * a, 1, 0, () => tr('M-10 7L-8.6 13.6Q0 19 8.6 13.6L10 7Z', T(c, d), K, 1.6)); garganta(L, a, 8.2, 12.4, 7.8, [[2, .9], [5, 1]], [[2, .9], [5, .9]]); }
      tr('M-15 -1Q-15 -13.6 0 -15Q15 -13.6 15 -1L13.6 6L10 13.8Q0 17.6 -10 13.8L-13.6 6Z', T(c, d), K, 1.7); ln('M-10 -8.6Q-6.6 -11.6 -4 -12.2', '#8ea2dc', 1.5); ln('M-9 -4L-7 -6M8 -5L10 -3M-12 3L-10 5M12 3L10 5', d, 1.1);
      tr('M-5 1.6Q0 -.4 5 1.6L9 8.4Q9.6 12.8 7.4 13.8Q0 16 -7.4 13.8Q-9.6 12.8 -9 8.4Z', T(h, tono(c, d, .5)), K, 1.4); pair(() => el(3.1, 8, 1.2, .85, K, null, 0, .5));
      ojo('M4.2 3.6L12.4 -.2L12 3.8Q8.8 6 5 5.4Z', '#ff5a4a', 8.4, 3, 1.3); pair(() => tr('M2.6 2.6L6.4 -2L14.6 -4.6L14.4 -.4L9.4 1L4.6 4.4Z', T(h, d), K, 1.3));
      if (a <= .05) { ln('M-9 11Q0 13.4 9 11', K, 1.6); for (const x of [2, 4.8]) pair(() => at(x, 12.2, .7, 0, () => tr('M-1.1 0L0 3L1.1 0Z', W, K, .8))); }
      pair(() => { tr('M9 9.6Q15 10 17.6 17.6Q17.4 20 16 20Q14 14.6 8 13.6Z', T('#fff6e0', '#b79a70'), K, 1.3); ln('M11 10.8Q14.6 12.4 16.4 17', '#ffffff', .9); });
      brillo(0, -8, 15, '255,206,90', .45 + .15 * sin(t * 4)); tr('M0 -21L4.4 -11L2.4 1L0 3.6L-2.4 1L-4.4 -11Z', T('#ffd45a', '#c4691c'), K, 1.4); tr('M0 -21L-4.4 -11L-2.4 1L0 3.6L-.4 -10Z', '#fff2b0', null);
    },
  };
  // cuerpo de cada uno: t tronco, e luces y f pliegues del costado, p pata [x, y] y m su tamaño, b brazos, c cabeza [y, escala]
  const CUERPO = {
    mv: { t: 'M-5 -20Q-13 -17 -13.4 -9Q-18 -4 -16.4 3Q-14 9 -8 11H8Q14 9 16.4 3Q18 -4 13.4 -9Q13 -17 5 -20Z', e: 'M11 -14Q12.4 -11 12 -8.6M14.8 -4Q15.6 -1 14.6 2', f: 'M8.6 -13L10.6 -10.6M10.4 -5L13 -4M10.6 -1L13.4 1M9 4L11.6 6', p: [14.6, -8], m: 1.06, b: { x: 18.4, y: 12, h: 14, k: .92, an: 7.6 }, c: [11.6, .6] },
    m1: { t: 'M-5 -20Q-13.6 -17 -13.6 -9Q-17 -4 -15.4 3Q-13 9 -7.6 11H7.6Q13 9 15.4 3Q17 -4 13.6 -9Q13.6 -17 5 -20Z', e: 'M11 -14Q12.4 -11 12 -8.6M13.8 -4Q14.6 -1 13.6 2', f: 'M8 -14L9.6 -11L8.4 -9M10 -5L12.6 -5.4M10 -1L12.4 1L11 3', p: [15, -8], m: 1.12, b: { x: 17.4, y: 11.6, h: 13.2, k: .88, an: 7.2 }, c: [11.4, .62] },
    ult: { t: 'M-5 -20Q-12 -17 -12.6 -9Q-16 -4 -14.6 3Q-12 9 -7.6 10H7.6Q12 9 14.6 3Q16 -4 12.6 -9Q12 -17 5 -20Z', e: 'M10 -14Q11.4 -11 11 -8.6M13 -4Q13.8 -1 12.8 2', f: 'M8 -13L10 -10.6M9.6 -5L12 -4M9.6 -1L12 1', p: [14.4, -8], m: 1.1, b: { x: 17, y: 11, h: 12.6, k: .8, an: 6.6 }, c: [11.2, .72] },
    earth: { t: 'M-6 -22L-13 -18L-15 -10L-19 -5L-18 3L-13 9L-8 11H8L13 9L18 3L19 -5L15 -10L13 -18L6 -22Z', e: 'M12 -16L13.6 -11M16.4 -5L16 1', f: 'M9 -15L11 -12L9.4 -9M11 -6L14 -5L12 -2M12 2L14.6 3', p: [16, -9], m: 1.2, b: { x: 20, y: 12, h: 15, k: 1, an: 8.6, garra: '#c9c3ae' }, c: [11.8, .56] },
    shin: { t: 'M-6 -22Q-14 -19 -13.4 -10Q-13 -4 -10 0Q-7.6 5 -6 10H6Q7.6 5 10 0Q13 -4 13.4 -10Q14 -19 6 -22Z', e: 'M10.4 -17Q11.4 -13 10.8 -10', f: 'M6 -16L8 -13M4.6 4L6.4 3M4 7L6 6', p: [15, -9], m: 1.16, b: { x: 10.4, y: 8, h: 8.6, k: .5, an: 4, r: .5, garra: '#c9b8a8' }, c: [12.4, .5] },
    sg: { t: 'M-5 -20Q-13 -17 -13.4 -9Q-18 -4 -16.4 3Q-14 9 -8 11H8Q14 9 16.4 3Q18 -4 13.4 -9Q13 -17 5 -20Z', e: 'M11 -14Q12.4 -11 12 -8.6M14.8 -4Q15.6 -1 14.6 2', f: 'M8.6 -13L10.6 -10.6M10.4 -5L13 -4M10.6 -1L13.4 1', p: [14.6, -8], m: 1.06, b: { x: 18.4, y: 12, h: 14, k: .92, an: 7.6, garra: '#f0e6ff' }, c: [11.4, .6] },
    joven: { t: 'M-5 -24Q-12 -20 -11.6 -12Q-11 -4 -7.6 0Q-6 4 -6 8H6Q6 4 7.6 0Q11 -4 11.6 -12Q12 -20 5 -24Z', e: 'M9.6 -18Q10.6 -14 9.8 -10M7 -4L5.4 0', f: 'M5 -16L7.4 -14M5.4 -9L8 -8M4 -3L6 -3.4', p: [11.6, -10], m: .8, c: [11, .62] },
  };
  const agallas = (t, x, y, k) => pair(() => { for (let i = 0; i < 3; i++) at(x - 1.4 - i * .5, y - 3 + i * 3 * k, k, .1 + i * .3 + .1 * sin(t * 5 + i), () => tr('M-2 -3Q7 -5 10 0Q6 3 -2 3Z', T('#ff4a3a', '#8a1420'), K, 1.2)); });
  const SHIN = { ...GZ_LOOK.s3, body: '#4a332d', dark: '#22130f', plate: '#6b4a41', pline: '#24120e' };   // piel quemada; por las grietas se ve la carne roja
  function goji(c, o, ang) {
    const s = o.gzView || gzOf(o.pl), form = s === 'shin' ? (o.gzPhase || o.pl?.gzForm || gzTestForm() || 3) : 0, q = o.pl?.gz === s && !o.gzPhase ? o.pl : { ...o.pl, c, gz: s, gzForm: form }, t = o.t || 0;
    const fuego = s === 'mv' && o.red, L = form >= 3 ? SHIN : GZ_LOOK[form ? 's' + min(3, form) : fuego ? 'fire' : s], cv = !o.pl || !!o.gzView || o.preview, k = cv ? .94 : gzVis(q) * 16 / 14, dors = form > 2 && q.gzDorsal > 0, lit = dors ? 1 : o.lit || 0, d = PLACA[s] ? s : 'mv';
    const X = GZ_X[s], crack = X && X.crack ? X.crack(q, t) : null, joven = form > 0 && form < 3, carga = s === 'mv' && q.breath?.phase === 'charge', sube = s === 'm1' && q.breath ? lit : 0;
    const abre = max(o.mouth || 0, q.gzBurn > 0 ? 1 : 0, form >= 3 && q.breath ? 1 : 0, lit > 0 && q.breath ? .25 + .75 * lit : 0) * (s === 'earth' ? .7 : 1), CR = joven ? [[0, -19, .36], [0, -14, .42], [0, -9, .42], [0, -4, .36], [0, 0, .28]] : CRESTA[d], P0 = puntos({ tailAim: o.tailAim, curva: cv }, q, s, ang, t), n = P0.length + CR.length;
    Equipo.quien(null); ctx.scale(k, k);
    at(0, 0, 1, PI / 2 - ang, () => cola(P0, (joven ? 6 : { mv: 7.6, m1: 7, ult: 7.4, earth: 9, shin: 7.4, sg: 7.4 }[s]) * 1.05, L, d, n, lit, form === 4 ? (p => { const e = p[p.length - 1]; for (let i = 0; i < 4; i++) { const a = i * 1.6 + t * 2; ball(e.x + cos(a) * 3, e.y + sin(a) * 3, 2, '#7f1d1d', K, .7); } }) : null));
    const B = CUERPO[joven ? 'joven' : s] || CUERPO.mv, anda = o.pl && !cv ? Pulido.gait(o.pl) : 0, cl = tono(L.body, '#ffffff', .24), piel = T(L.body, L.dark), piel2 = T(tono(L.body, '#ffffff', .07), L.dark);
    // patas traseras: muslo y pie con garras, dan pasos al andar
    pair(s2 => { const z = anda * sin(t * 7 + (s2 > 0 ? 0 : PI)) * 3, u = B.m;
      at(B.p[0], B.p[1] + z, u, -.16, () => { for (let i = -1; i <= 1; i++) at(i * 3, 3.4, 1, -i * .2, () => tr('M-1.7 -1L0 5L1.7 -1Z', s === 'earth' ? '#c9c3ae' : s === 'shin' ? '#b8a08e' : '#e9e4d8', K, 1)); el(0, 0, 5.2, 5, piel, K, 1.4); });
      el(B.p[0] - 3.4 * u, B.p[1] - 5 * u + z * .4, 7 * u, 8.4 * u, piel2, K, 1.5, -.3); ln(`M${B.p[0] - 1} ${B.p[1] - 10 * u}L${B.p[0] + 1.6} ${B.p[1] - 7 * u}`, cl, 1.1); });
    // brazos: cuelgan por delante de los hombros; el que pega se lanza
    if (joven) { if (form === 2) pair(s2 => el(9.4, 4 + 3 * (s2 === (o.swing || 1) ? o.recoil || 0 : 0), 2.4, 3.4, piel, K, 1.2)); } else brazos(o, L, B.b);
    if (joven) agallas(t, 8, 2.6, .74);
    if (s === 'sg') pair(() => { for (const [x, y, a, z] of [[8, -5, .22, .66], [17.4, -2, .86, .62], [13, -5, .5, .96]]) at(x, y, z, a, () => { brillo(0, -8, 13, '255,190,250', .3); tr('M0 -19L4.6 -11L3.4 3H-3.4L-4.6 -11Z', T('#dfe2ff', '#7c74cc'), K, 1.4); tr('M0 -19L-4.6 -11L-3.4 3H-.6L-.4 -10Z', '#ffffff', null); ln('M0 -18L4.4 -11', '#ff9ad8', 1.3); }); });
    // tronco encorvado, de la cadera al cuello
    tr(B.t, piel, K, 1.6); pair(() => { ln(B.e, cl, 1.2); ln(B.f, L.dark, 1.2); });
    if (s === 'earth') pair(() => ln('M11 -4L13 -1L12 2M8.6 -12L10 -9', '#7f9a4e', 1.5));
    if (crack || fuego || form >= 3) suma(() => { ctx.globalAlpha *= .7 + .3 * sin(t * 7); ln(form >= 3 ? 'M8 -13L10 -9L8 -5L10.6 -2M-8 -13L-10 -9L-8 -5L-10.6 -2M7.4 2L5.6 5M-7.4 2L-5.6 5' : 'M11 -6L13.6 -2L12 2M-11 -6L-13.6 -2L-12 2M9 -13L10.6 -10M-9 -13L-10.6 -10', fuego ? '#fb923c' : crack || '#ff3a2a', 1.5); });
    CR.forEach(([x, y, z, a], i) => { const on = lit > 0 && P0.length + i < lit * n; if (x > 4) pair(() => placa(d, x, y, a || 0, z, L, on, sube)); else placa(d, x, y, a || 0, z, L, on, sube); });
    if (carga && lit > .6) brillo(0, -8, 24, fuego ? GZ_FIRE : '20,159,255', (lit - .6) * 1.6);
    // cabeza baja, por delante del cuerpo
    G = 1.05;
    at(0, B.c[0] + 1.2 * (o.recoil || 0), B.c[1], 0, () => { (CAB[s] || CAB.mv)(L, abre, q, t, form); if (fuego) suma(() => { ctx.globalAlpha *= .55 + .3 * sin(t * 7); ln('M-6 -12L-4 -8L-7 -4M5 -12L7 -8L5 -5M-11 3L-8.6 6M11 3L8.6 6', '#ff9a3c', 1.4); }); });
    G = 1;
  }

  // ================================================================== MECHAGODZILLA
  const A74 = { plate: '#e4eaf2', pline: '#3a4658', body: '#c3ccd8', dark: '#66748a', gc: '255,190,60', glow: '#ffe9a0' }, AMV = { plate: '#aebccc', pline: '#2a3348', body: '#8a99ad', dark: '#3a475e', gc: '255,48,48', glow: '#ffb0a0', canto: '#ff3036' };
  function mecha(o, t, rc, c) {
    const mv = c.skin === 'mzmv', L = mv ? AMV : A74, luz = mv ? '#ff3a3a' : '#ffd23a', pl = o.pl, b = pl && pl.breath, lit = b ? (b.phase === 'charge' ? 1 - b.t / b.total : 1) : 0, d = mv ? 'apex' : 'mz', p = [];
    Equipo.quien(null);   // cola de segmentos de metal
    let x = 0, y = -9, a = 0; const N = 11; for (let i = 0; i < N; i++) { a = .1 + i * .1 + .22 * sin(t * 3 - i * .4); p.push([x, y, a]); x += sin(a) * 4.6; y -= cos(a) * 4.6; }
    for (let i = N - 1; i >= 0; i--) { const [u, v, w] = p[i], s = 1.12 - .075 * i; at(u, v, s, w, () => { tr('M-6 2.6L-5.2 -4.4H5.2L6 2.6Z', T(L.body, L.dark), K, 1.5); ln('M-4.4 -2.6H-.6', '#ffffff', 1.2); if (mv) ln('M-4 .8H4', luz, 1); }); if (i % 2) placa(d, u, v, w, .4 * s, L, mv && lit > .1 * i); }
    if (mv) at(x, y, .8, a, () => { ctx.rotate(.3 * sin(t * 8)); tr('M-4 4L0 -13L4 4Z', T('#cfd8e4', '#4c586e'), K, 1.4); ln('M-3 1L3 -1M-2 -3L2 -5M-1.2 -7L1 -8.4', luz, 1.1); });
    const anda = o.pl && !o.preview ? Pulido.gait(o.pl) : 0, metal = T(L.body, L.dark), claro2 = T(tono(L.body, '#ffffff', .4), tono(L.body, L.dark, .6));
    pair(s => { const z = anda * sin(t * 7 + (s > 0 ? 0 : PI)) * 3;   // patas de metal
      at(14.6, -8 + z, 1, -.14, () => { for (let i = -1; i <= 1; i++) tr(`M${i * 3 - 1.6} 1L${i * 3} 7.4L${i * 3 + 1.6} 1Z`, '#e8eef6', K, 1); tr('M-5.4 -5H5.4V3H-5.4Z', claro2, K, 1.4); });
      tr(mv ? 'M4 -19L14 -20L18.4 -13L16 -7L8 -6Z' : 'M5 -20Q18 -22 17.6 -12Q16.6 -6 8 -6Z', metal, K, 1.5); ln('M10 -17.4L14 -17', '#ffffff', 1.2); if (mv) ln('M12.6 -10L15.6 -11', luz, 1.2); else ball(13, -11, 1.1, '#4c586e', null); });
    pair(s => {   // hombro con perno, antebrazo de placas y mano: dedos-misil (1974) o garras (MonsterVerse)
      const e = mv ? (s === (o.swing || 1) ? rc : 0) : 0, tiro = !mv && (pl?.mzHand ? 1 : -1) === s ? rc : 0, X = 18.6 - 8 * e, Y = 12.4 + 11 * e - 2.4 * tiro;
      Estilo.brazo(14.4, 0, X, Y - 2.6, mv ? 7.6 : 8.4, mv ? '#7b8aa0' : '#b4bfcd', null);
      at(X, Y, .92, -.2 + .4 * e, () => {
        if (mv) { for (let i = -1; i <= 1; i++) at(i * 3.2, 2.4 - abs(i) * .6, 1, -i * .2, () => { tr('M-2 -1L-1.2 7L.4 11.4L1.9 6.4L2 -1Z', T('#d3dce8', '#56627a'), K, 1.1); }); el(0, -.6, 5.8, 5, T('#93a2b7', '#414e66'), K, 1.5); ln('M-3.4 -.6H3.4', luz, 1.1); }
        else { for (let i = -1; i <= 1; i++) { tr(`M${i * 3.4 - 1.7} 0V7.4H${i * 3.4 + 1.7}V0Z`, T('#dbe2ec', '#7a879c'), K, 1.2); el(i * 3.4, 7.4, 1.5, 1, '#2a3140', K, .8); if (tiro > .05) brillo(i * 3.4, 8, 7, '255,170,60', tiro); } tr('M-5.8 -5H5.8L6.4 2.4H-6.4Z', T('#c3ccd8', '#66748a'), K, 1.5); ln('M-4.4 -3.4H2', '#ffffff', 1.2); }
      });
    });
    // tronco encorvado de placas
    tr(mv ? 'M-6 -21L-12 -16L-12.6 -8L-17 -4L-15 4L-8 11H8L15 4L17 -4L12.6 -8L12 -16L6 -21Z' : 'M-6 -21Q-13 -18 -13 -9Q-17.4 -4 -15.6 3Q-13 9 -7.6 11H7.6Q13 9 15.6 3Q17.4 -4 13 -9Q13 -18 6 -21Z', metal, K, 1.6);
    pair(() => { ln('M2 -14H11.6M3 -8H12M4 -2H15.4M4 4H13.4', mv ? '#2a3348' : '#5c6980', 1.2); ln('M10.4 -12L10.8 -9.6M13.4 -5.6L14.8 -3.6', '#ffffff', 1.3); if (mv) ln('M10 1L12.8 .4M8.4 -11H10', luz, 1.2); else for (const [u, v] of [[9.4, -16], [10, -5], [11.4, 1]]) ball(u, v, .75, '#4c586e', null);
      if (mv) { tr('M10 -8L18 -10L21.6 -3L18.4 4L12 4L9.6 -2Z', T('#a3b1c4', '#46536b'), K, 1.5); ln('M12 -6.4L17.4 -7.8', '#ffffff', 1.2); ball(15.6, -2, 2.5, '#30101c', K, 1.1); ball(15.6, -2, 1.5, luz, null); brillo(15.6, -2, 7, L.gc, .5); }
      else { ball(15, -1.6, 6.8, T('#ccd5e0', '#728097'), K, 1.5); ball(15, -1.6, 3.6, T('#8593a8', '#465268'), K, 1.1); ball(15, -1.6, 1.4, '#e9eef6', K, .8); } });
    for (const [u, v, z, w] of mv ? [[0, -16, .6], [4.6, -13, .5, .3], [0, -9, .86], [6, -6, .64, .44], [0, -2, .94], [0, 4, .5]] : [[0, -16, .7], [0, -9.6, .94], [5.8, -7, .62, .42], [0, -2.6, 1.06], [0, 4, .6]]) { if (u) pair(() => placa(d, u, v, w, z, L, mv && lit > .5)); else placa(d, u, v, 0, z, L, mv && lit > .5); }
    const boca = max(o.mouth || 0, lit);
    G = 1.05; at(0, 11 + rc * .5, mv ? .62 : .64, 0, () => mv ? cabezaMV(t, lit, boca, luz) : cabeza74(t, lit, boca, luz)); G = 1;
  }
  // 1974: casco de placas remachadas, cresta, aletas a los lados y hocico corto con dientes rectos
  function cabeza74(t, lit, a, luz) {
    const P1 = T('#d5dde8', '#7b89a0', '#ffffff'), P2 = T('#eef2f8', '#98a5b9');
    pair(() => { tr('M10 -7L19.6 -16.6L20 -5L15 3Z', P1, K, 1.5); ln('M13.4 -6L18 -12', '#ffffff', 1.1); });
    at(0, 3.4 * a, 1, 0, () => { tr('M-9.6 9L-8.4 16.4Q0 19.4 8.4 16.4L9.6 9Z', P1, K, 1.5); ln('M-5 17V14.6M-1.7 17.8V15.4M1.7 17.8V15.4M5 17V14.6', K, 1.2); });
    if (a > .05) garganta({ gc: '255,190,60' }, a, 7.6, 12.4, 4.4, [], []);
    tr('M-15.4 -1L-12.6 -9.4Q-8 -15 0 -15.4Q8 -15 12.6 -9.4L15.4 -1L14 6L10.4 9.6L9 13.4H-9L-10.4 9.6L-14 6Z', P1, K, 1.7); ln('M-10.4 -8Q-7 -11.8 -3.4 -12.6', '#ffffff', 1.8);
    ln('M-13.6 -1.6L-6 -3.4M13.6 -1.6L6 -3.4M-11.6 7.4L-8 5M11.6 7.4L8 5', '#5c6980', 1.1); for (const [x, y] of [[8.4, -8], [12, -4.6], [12.4, 5], [10, 11]]) pair(() => ball(x, y, .85, '#5c6980', null));
    pair(() => { tr('M2.8 2L6 -3.6L14.8 -4.8L14 3.4L7 5.4Z', K, null); tr('M4.8 2.2L7 -1.6L13 -2.6L12.4 2.2L7.6 3.8Z', luz, null); ln('M7.4 -.4L11 -1.2', '#ffffff', 1.4); brillo(9, 1, 8 + 7 * lit, '255,190,60', .4 + .5 * lit); tr('M2.4 -1.4L6 -5.4L15.4 -6.4L15 -3.4L7 -2.4L3.6 1Z', P2, K, 1.2); });
    tr('M-4.6 1L0 -1.4L4.6 1L8 7.6L7.4 13.4H-7.4L-8 7.6Z', P2, K, 1.5); pair(() => { el(3.3, 7, 1.2, .9, K, null); ball(6, 9.6, .6, '#5c6980', null); }); ln('M-3.6 2.6L-4.6 5.6', '#ffffff', 1.4);
    tr('M-7.4 11.4H7.4V13.8H-7.4Z', '#2a3140', K, .9); for (let i = 0; i < 6; i++) tr(`M${-7 + i * 2.4} 11.4H${-5 + i * 2.4}V13.8H${-7 + i * 2.4}Z`, '#f4f7fb', K, .6);
    tr('M-2.8 -2L0 -20L2.8 -2L0 1.6Z', P1, K, 1.4); tr('M-2.8 -2L0 -20L0 1.6Z', '#ffffff', null);
  }
  // MonsterVerse: cráneo afilado de acero oscuro, rendijas rojas, mandíbula de sierra
  function cabezaMV(t, lit, a, luz) {
    const P1 = T('#9dacc0', '#46536b', '#e6edf6'), P2 = T('#c6d1de', '#66748c'), A = max(.2, a);
    pair(() => { tr('M9 -6L17.6 -14L17 -3L13.6 4Z', P1, K, 1.5); ln('M12.6 -5L16 -10.4', luz, 1.1); });
    at(0, 4 * A, 1, 0, () => tr('M-10 6L-8 15.4L-3 18.6H3L8 15.4L10 6Z', P1, K, 1.6)); garganta({ gc: '255,48,48' }, A, 8.6, 10, 7, [], []);
    for (const [x, y] of [[2, 15], [5, 13.8], [7.6, 11.6]]) pair(() => at(x, y + 4 * A, 1, 0, () => tr('M-1.4 1L0 -3.6L1.4 1Z', '#e8eef6', K, .9)));
    tr('M-14.4 -1L-11 -10L-4 -15.4H4L11 -10L14.4 -1L12.6 5L9.4 10L5 12.4L0 11L-5 12.4L-9.4 10L-12.6 5Z', P1, K, 1.7); ln('M-9.6 -8.6L-4 -12.8H0', '#ffffff', 1.7); ln('M-5.6 -13L-4 -5M5.6 -13L4 -5', '#3a475e', 1.2);
    for (const [x, y] of [[1.4, 11.2], [4, 12], [6.6, 11.4], [9, 9.6]]) pair(() => at(x, y, 1, 0, () => tr('M-1.3 -.6L0 3.4L1.3 -.6Z', '#e8eef6', K, .9)));
    pair(() => { tr('M2.6 2.6L13.4 -4L12.4 2L6 5Z', K, null); tr('M4.4 2.6L12 -1.8L11.2 1.2L6.4 3.4Z', luz, null); ln('M6.4 2L10.4 -.2', '#ffe0d8', 1.1); brillo(8.4, 1, 9 + 7 * lit, '255,48,48', .55 + .4 * lit); tr('M2 .6L5.6 -5L14.6 -8L14 -4.2L6.6 -1Z', P2, K, 1.3); });
    tr('M-3.4 -1.6L0 -4L3.4 -1.6L6 6L4 10.4L0 9.4L-4 10.4L-6 6Z', P2, K, 1.4); pair(() => el(2.4, 6.4, 1, .8, K, null, 0, .5)); ln('M0 -13V-5.4', luz, 1.5); ln('M-2.4 0L-3.6 4', '#ffffff', 1.2);
  }
  return { goji, mecha };
})();
