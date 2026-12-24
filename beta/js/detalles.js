'use strict';
// =============================================================== detalles de las fichas (beta): lo que cada personaje lleva PUESTO, en su sitio
//   mano(id, s, o, t)    guanteletes, relojes, anillos… en la mano: (0,0) es el centro del puño, +Y los nudillos, −Y la muñeca. s > 0 es su mano izquierda
//   muneca(id, s, o, t)  lo que va por debajo del puño (muñequera, brazal)
//   cabeza(skin, …)      los peinados y máscaras de las variantes antiguas (llamado desde skin() de figuras.js)
const Detalles = (() => {
  const { tr, ln, ball, el, pair, grad, star, ink, gold } = Figuras.kit, { mix, hex, lit } = Arsenal, { sin, min, max, PI } = Math;
  const luz = (x, y, r, c, al) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r), a = ctx.globalAlpha; g.addColorStop(0, c); g.addColorStop(1, c + '00'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * al; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
  const ORO = '#f2b62e';
  // las seis gemas, cada una en su hueco: cuatro en los nudillos, una en el pulgar y la de la mente en el dorso
  const GEMAS = [['poder', '#b06bff', -4.4, 3.4, 1.5], ['espacio', '#4aa8ff', -1.5, 4.5, 1.5], ['realidad', '#ff4a4a', 1.5, 4.5, 1.5], ['alma', '#ff9838', 4.4, 3.2, 1.5], ['tiempo', '#48e07a', -6.2, -1, 1.4], ['mente', '#ffe14a', .6, -1.5, 2.2]];
  const M = {   // muñeca: antes que el puño
    thanos(s, o) { if (s < 0) return; tr('M-7.6 -13.5Q0 -16.4 7.6 -13.5L6 -2H-6Z', lit(ORO, '#8a4a10', -2, -8, 11), ink, 1.3); tr('M-8.4 -14.4Q0 -17.6 8.4 -14.4L7.8 -10.6Q0 -13.4 -7.8 -10.6Z', lit('#ffdf7a', '#b06a18', 0, -13, 9), ink, 1.1); ln('M-5.4 -7.4Q0 -9 5.4 -7.4M-5 -4.6Q0 -6 5 -4.6', '#8a4a10', 1.1); ln('M-4.6 -10L-4 -4', '#fff3c4', 1.1); },
    omni(s) { if (s < 0) return; tr('M-5 -8.6H5L4.6 -2.6H-4.6Z', '#22252e', ink, 1.2); ln('M-5 -7.4H5M-4.6 -3.8H4.6', '#e8eef5', 1); },
    bakugo(s) { ctx.translate(0, -1.4); ctx.scale(1.16, 1.08); tr('M-7.4 -11Q-8.6 -3 -6.6 2.4H6.6Q8.6 -3 7.4 -11Q0 -14.4 -7.4 -11Z', lit('#4c7a5e', '#16291f', -2, -5, 12), ink, 1.4); ln('M-7.6 -7.4Q0 -10 7.6 -7.4M-7.4 -3Q0 -5.4 7.4 -3M-2.6 -12V1.6M2.6 -12V1.6', '#12241b', 1); tr('M-7 -.4Q0 -2.6 7 -.4L6.4 2.8Q0 .8 -6.4 2.8Z', '#ff7a2a', ink, 1); ln('M-5.4 -9.6L-5.8 -4', '#a9d8bb', 1.1); if (s > 0) { ball(8.2, -8.6, 2, null, ink, 2.3); ball(8.2, -8.6, 2, null, gold, 1.1); } ctx.scale(1 / 1.16, 1 / 1.08); ctx.translate(0, 1.4); },
    doom() { tr('M-5.8 -10Q0 -12.6 5.8 -10L5 -2.4H-5Z', lit('#c9d3df', '#4a5568', -1, -6, 9), ink, 1.2); ln('M-5 -7.4Q0 -9.2 5 -7.4M-4.8 -4.8Q0 -6.4 4.8 -4.8', '#4a5568', .9); },
    paragon() { ln('M-4.4 -5Q0 -3.6 4.4 -5', ink, 2.6); ln('M-4.4 -5Q0 -3.6 4.4 -5', '#1c4a96', 1.3); },
    espartano() { tr('M-6.4 -9Q0 -11.6 6.4 -9L5.4 -2.8H-5.4Z', lit('#a8683a', '#4a2614', -1, -6, 9), ink, 1.2); ln('M-6 -7Q0 -9 6 -7M-5.6 -4.4Q0 -6 5.6 -4.4', '#e6c79a', 1.1); },
    zeus() { tr('M-4.8 -8Q0 -10 4.8 -8L4.4 -4H-4.4Z', lit(ORO, '#8a4a10', 0, -6, 6), ink, 1); },
  };
  const P_ = {   // encima del puño
    thanos(s, o, t) {
      if (s < 0) return; const st = o.pl && o.pl.stones, puesta = k => !o.pl || !st || st.includes(k);
      for (const [k, c, x, y, r] of GEMAS) { const on = puesta(k); ball(x, y, r + .45, '#6b3606', ink, .5); ball(x, y, r, on ? c : '#4a2a0c', null); if (on) luz(x, y, r * 2.4, c, .28 + .14 * sin(t * 3 + x)); if (on) ball(x - r * .3, y - r * .35, r * .34, '#ffffffdd', null); }
    },
    omni(s, o, t) { if (s < 0) return; ctx.save(); ctx.translate(0, -5.4); luz(0, 0, 7, '#6aff58', .5 + .2 * sin(t * 4)); ball(0, 0, 3.5, '#22252e', ink, 1); ball(0, 0, 2.7, '#7bff5c', '#e8eef5', .6); tr('M-1.9 -1.9L0 0L-1.9 1.9ZM1.9 -1.9L0 0L1.9 1.9Z', '#14161c', null); ctx.restore(); },
    forjadora(s, o, t) { if (s < 0) return; luz(.9, 2.6, 8, '#4dff9a', .55 + .2 * sin(t * 4)); ball(.9, 2.8, 1.75, '#b9ffd6', '#0a5c36', .9); ball(.9, 2.8, .75, '#0f9d58', null); },
    doom() { ln('M-3.4 1.8V4.2M-.8 2.4V5M1.9 2.2V4.8', '#4a5568', .8); tr('M-3.4 -3.2Q0 -5 3.6 -2.6L2.8 .4Q0 -1.4 -2.8 0Z', '#dfe7ef', '#4a5568', .7); },
    tahur() {},
  };
  // color de la mano cuando no es la piel ni la tela
  const MANO = { thanos: s => s > 0 ? ORO : null, doom: () => '#b4c0cd', joker: () => '#d8283c', reyhielo: () => '#86c8f0', bakugo: () => null, sentry: () => null, paragon: () => null, mqsup: () => '#d8332e' };
  const color = (id, look, s) => { const f = MANO[look] || !look && MANO[id]; return f ? f(s) : null; };
  const muneca = (id, s, o, t) => { if (!o.look && M[id]) M[id](s, o, t); }, mano = (id, s, o, t) => { if (!o.look && P_[id]) P_[id](s, o, t); };

  // ---------------------------------------------------------------- variantes antiguas: peinado y máscara completos, no pegatinas sobre la cara de siempre
  const cara = (a = '#ffe0b8', b = '#e39a64') => ball(0, 0, 16, grad(a, b), ink, 1.45);
  const ojos = (c, o = {}) => pair(() => { tr('M2 4.4Q7 2.4 11.4 1.4Q11.4 8.4 6.4 8.4Q3 8.4 2 4.4Z', '#fffdf6', ink, .8); el(6.4, 5, 1.8, 2.5, c, ink, .5); if (!o.sinPupila) ball(6.4, 5.4, 1, ink, null); ball(5.7, 3.9, .7, '#ffffff', null); ln('M1.8 4L11.8 .8', ink, 1.6); });
  const C = {
    // Gear 2: Luffy con la piel encendida y el vapor saliéndole de los hombros (el vapor va detrás: ver vapor())
    lfg2() { pair(() => el(10, 8.4, 2.6, 1.5, '#ff5a6a66', null)); ln('M-8.6 9.6H-5M-7.4 8.6V10.8', '#a8433a', .8); },
    lfg4(o, t) {   // Gear 4: pelo hacia arriba, marcas de Haki como llamas y ojos encendidos
      cara('#ffcf9c', '#d27c4c'); tr('M-15 -1Q-21 -9 -14 -13L-19 -21L-9 -18L-7 -27L0 -20L7 -27L9 -18L19 -21L14 -13Q21 -9 15 -1L10 -7L5 -3L0 -8L-5 -3L-10 -7Z', lit('#3a2632', '#120a12', -3, -14, 18), ink, 1.4); ln('M-11 -12L-9 -18M-3 -13L-3 -20M5 -13L8 -19', '#ff5a70', 1.1);
      pair(() => { tr('M2 -1Q6 -4 9 -9Q10 -4 15 -6Q12 0 13 4Q8 -1 2 -1Z', '#b3202e', ink, .8); }); ojos('#ff3b3b'); tr('M-7 10.4Q0 13.6 7 10.4Q3 15.4 -7 10.4Z', '#fff', ink, 1); ln('M-9.4 9H-6', '#8a3a30', .9);
    },
    lfg5(o, t) {   // Gear 5: pelo de nube blanca, cejas en espiral y la risa
      cara('#ffe6c4', '#e8a878'); const w = sin(t * 3) * .8;
      ctx.save(); ctx.translate(0, w * .4);
      tr('M-15 1Q-24 -3 -18 -9Q-24 -17 -14 -17Q-14 -26 -5 -22Q0 -30 6 -22Q15 -26 15 -16Q24 -15 18 -8Q23 -2 15 1Q13 -5 9 -4Q6 -9 2 -5Q-2 -10 -5 -5Q-10 -8 -11 -3Q-13 -3 -15 1Z', lit('#ffffff', '#c3b4ea', -2, -13, 20), ink, 1.5);
      ln('M-12 -9Q-13 -15 -8 -15Q-4 -14 -7 -11M2 -14Q3 -21 8 -19Q11 -16 7 -14M11 -7Q15 -9 13 -12', '#b7a6e6', 1.2); ctx.restore();
      pair(() => { ln('M3 1Q8 -2 11 0Q13 2 11 3', '#ffffff', 2.2); ln('M3 1Q8 -2 11 0Q13 2 11 3', '#8f7cc4', .8); el(6.2, 5.6, 2.9, 3.2, '#ffffff', ink, .9); ball(6.2, 5.8, 1.7, '#ff4a5e', null); ball(6.2, 5.8, .8, ink, null); });
      tr('M-8.4 9.4Q0 11.8 8.4 9.4Q7 16.2 0 16.2Q-7 16.2 -8.4 9.4Z', '#fffdf6', ink, 1.1); ln('M-7.6 12.4Q0 14.6 7.6 12.4M-3 10.6V15.6M0 10.8V16M3 10.6V15.6', '#cdbfe8', .6);
    },
    // Link de Breath of the Wild y de Tears of the Kingdom: sin gorro; coleta y pendiente
    lkbotw() { pair(() => ball(15.4, 7.8, 1.3, '#4ab8ff', ink, .7)); ln('M-12.6 -4Q-9 -13 -1 -14.4', '#fff3b8', 1.5); },
    lktotk() { pair(() => ball(15.4, 7.8, 1.3, '#58e8b8', ink, .7)); ln('M-12.6 -4Q-9 -13 -1 -14.4', '#fff3b8', 1.5); },
    mqbum() { tr('M-15.6 -4Q-12 -16 0 -16.4Q12 -16 15.6 -4Q8 -9 0 -9Q-8 -9 -15.6 -4Z', lit('#d8392f', '#7c1a1c', -3, -13, 16), ink, 1.3); tr('M-15.6 -4Q-8 -9 0 -9Q8 -9 15.6 -4L15 -1.6Q8 -6 0 -6Q-8 -6 -15 -1.6Z', '#f8c52a', ink, 1); },
    mqsup() { tr('M-16 2Q-15 -17 0 -17Q15 -17 16 2L11.6 1Q9 -5 4 -4L0 -1L-4 -4Q-9 -5 -11.6 1Z', lit('#3f74ff', '#17307e', -4, -10, 18), ink, 1.4); tr('M-5 -14.6H5L6.6 -11L0 -4.8L-6.6 -11Z', '#ffd84a', ink, 1); ln('M2.8 -12.6Q-2.6 -13.6 -2.4 -11.2Q2.6 -10.6 2.2 -8.8Q-.6 -7.4 -2.6 -8.8', '#d8332e', 1.4); ln('M-12.6 -4Q-10.6 -11.6 -7 -13', '#bcd2ff', 1.2); },
    wswm(o, t) { yelmo('#717d92', '#262d3b', '#a9b5c6', '#4a5568', '#ff5a4a', t); ln('M0 -15.4V-7', '#1b2130', 1.2); },
    wshb(o, t) { yelmo('#c4243a', '#5e0f1c', '#ffd76a', '#b8741a', '#aef4ff', t); pair(() => tr('M15.4 -5.4L18.4 -4V5L15 6.6Z', '#8a1728', ink, 1)); },
  };
  function yelmo(a, b, c, d, luzc, t) {
    ball(0, 0, 16, grad(a, b), ink, 1.45);
    tr('M-12.4 -7L-8.6 -11.6L-5.4 -5.4H5.4L8.6 -11.6L12.4 -7L11.4 4L8.4 11L5 14.4H-5L-8.4 11L-11.4 4Z', grad(c, d), ink, 1.3);
    pair(() => { luz(6.8, 3, 7, luzc, .5 + .15 * sin(t * 3)); tr('M2.2 3.8L11.6 .8L10.4 4.4L3.4 6.2Z', luzc, ink, 1.1); ln('M4 4.5L9.8 2.6', '#ffffff', .9); ln('M4.4 8L8.4 6.8L9 10.4', '#00000055', .8); });
    ln('M-6.4 11.4L-4 9.8H4L6.4 11.4', ink, 1.2); ln('M-12 -8Q-8 -14 -2 -14.6', '#ffffff66', 1.4);
  }
  const ENTERA = new Set('lfg4 lfg5 wswm wshb'.split(' '));   // dibujan la cabeza completa
  const cabeza = (sk, o, t) => { const f = C[sk]; if (!f) return false; ctx.save(); f(o, t); ctx.restore(); return true; };
  // vapor de los Gears y penacho de nube: por detrás del cuerpo
  function vapor(sk, o, t) {
    const c = sk === 'lfg2' ? '#ffd0d8' : sk === 'lfg4' ? '#e9dfe6' : sk === 'lfg5' ? '#ffffff' : null; if (!c) return;
    ctx.save(); const g0 = ctx.globalAlpha;
    if (sk === 'lfg5') { ctx.globalAlpha = g0; tr('M-14 -4Q-24 -10 -17 -17Q-18 -26 -8 -23Q-3 -31 4 -24Q14 -28 15 -18Q24 -13 14 -4Q0 2 -14 -4Z', lit('#ffffff', '#c9bdf0', 0, -14, 20), ink, 1.3); ln('M-11 -13Q-9 -19 -4 -17M4 -18Q9 -21 11 -15', '#b7a6e6', 1.2); ctx.restore(); return; }
    for (let i = 0; i < 10; i++) { const u = (t * .5 + i * .1) % 1, s = i % 2 ? 1 : -1, x = s * (8 + 7 * u + 2 * sin(i * 7)), y = -6 - 17 * u, r = 4 + 7 * u, G = ctx.createRadialGradient(x, y, 0, x, y, r); ctx.globalAlpha = g0 * .85 * sin(u * PI); G.addColorStop(0, c); G.addColorStop(.45, c + 'aa'); G.addColorStop(1, c + '00'); ctx.fillStyle = G; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    ctx.restore();
  }
  return { mano, muneca, color, cabeza, vapor, ENTERA, CON: C };
})();
