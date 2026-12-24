'use strict';
// =============================================================== la bomba de Godzilla Minus One (beta)
// Los alientos de cada Godzilla están en alientos.js; aquí queda la macroexplosión con la que termina el de Minus One.
const Titanes = (() => {
  const { sin, cos, PI, max, min, floor } = Math, T = PI * 2, sat = x => max(0, min(1, x)), sd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); }, few = () => OPT.fx === 'bajo';
  const luz = (x, y, r, rgb, o) => { const g = ctx; g.globalCompositeOperation = 'lighter'; g.globalAlpha = o; g.drawImage(rkGlowSpr(rgb), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; };
  // macroexplosión de Minus One: destello, esfera que hierve y se vuelve humo negro, cortina de polvo a ras de suelo y onda
  const NUC = { s: ['#14151c', '#373a47', '#747889'], h: ['#1f5fd0', '#69bdff', '#d6f2ff', '#ffffff'] }, POL = { s: ['#4c463f', '#857b6e', '#c2b7a6'], h: ['#c2b7a6', '#c2b7a6', '#c2b7a6', '#c2b7a6'] };
  function macro(g, x, y, R, f) {
    g.save(); g.globalCompositeOperation = 'source-over'; const n = few() ? 7 : 11, w = 1 - (1 - sat(f / .5)) ** 3;
    if (f < .75) for (let i = 0; i < n; i++) { const a = i * T / n + sd(i) * .5, d = R * (.35 + .95 * w) * (.9 + .2 * sd(i + 5)); Volumen.pon('bola', POL, .3 + f * .85, x + cos(a) * d, y + sin(a) * d, R * (.25 + .14 * sd(i + 2)), i * 2.1, .85 * sat(f * 9)); }
    const v = f * 1.75; Volumen.pon('bola', NUC, .08 + v * .92, x, y, R * (.55 + .5 * w), 0, 1); if (v > .14) Volumen.pon('bola', NUC, .02 + (v - .14) * 1.05, x - R * .12, y - R * .16, R * .58, 1.9, .95);   // en 1,4 s ya se vuelve a ver a los mobs
    const o = sat(1 - f / .62); if (o > 0) { for (const [W, c, k] of [[26 * o + 2, '#8fd0ff', .3], [7 * o + 1, '#ffffff', .95]]) { g.globalAlpha = k * o; g.strokeStyle = c; g.lineWidth = W; g.beginPath(); g.arc(x, y, R * 1.6 * w + 8, 0, T); g.stroke(); } }
    luz(x, y, R * (1.5 + .6 * w), '110,190,255', .6 * sat(1 - f / .6)); const F = sat(1 - f / .13); if (F > 0) { luz(x, y, R * 1.7, '255,255,255', F); luz(x, y, R * .9, '255,255,255', F); }
    g.restore();
  }
  return { macro };
})();
