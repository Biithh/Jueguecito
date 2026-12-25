'use strict';
// =============================================================== ultis que se quedaban cortas (beta): solo dibujo
// Kratos (greca al rojo, fuego en los puños y omega de brasas), Doctor Strange (el reloj de la Gema del Tiempo, parado) y Hatsune Miku (escenario con teclado y ecualizador).
(() => {
  const { V, F, zona, tiembla, luz, chispas, pocos, sat, sua, sal, sd, T } = Object.assign({ F: Nuevas.F }, Nuevas);
  const { frente, hoja, pinta, add } = Variantes, { sin, cos, PI, min, max, floor, abs, round } = Math;
  const va = (t, L, a, b) => min(sua(t / a), sua((L - t) / b)), OSC = '#17121d';

  // ================================================================ Kratos: Furia espartana
  const FU = ['#5a0d06', '#e0300c', '#ff9a24', '#fff0b0'];
  const greca = () => hoja('kgreca', 400, 400, g => {   // cenefa griega grabada en el suelo, con el surco oscuro y la brasa dentro
    g.translate(200, 200); const N = 20, r0 = 150, r1 = 184, P = new Path2D(), p = (r, a, m) => P[m ? 'moveTo' : 'lineTo'](cos(a) * r, sin(a) * r);
    g.lineCap = 'butt'; g.lineJoin = 'miter'; for (let i = 0; i < N; i++) { const a = T * i / N, w = T / N, q = (r1 - r0) / 4; p(r1, a, !i); p(r0, a); p(r0, a + w * .78); p(r0 + q * 2.7, a + w * .78); p(r0 + q * 2.7, a + w * .36); p(r0 + q * 1.4, a + w * .36); p(r0 + q * 1.4, a + w * .56); P.moveTo(cos(a) * r1, sin(a) * r1); p(r1, a + w); }
    for (const [w, c] of [[11, 'rgba(26,6,6,.85)'], [6, '#c4260c'], [2.6, '#ffb03a']]) { g.lineWidth = w; g.strokeStyle = c; g.stroke(P); for (const r of [r0 - 13, r1 + 9]) { g.beginPath(); g.arc(0, 0, r, 0, T); g.lineWidth = w * .6; g.stroke(); } }
  });
  const omega = () => hoja('kgomega', 260, 260, g => {
    g.translate(130, 126); const P = new Path2D(); P.arc(0, -8, 78, PI * .69, PI * 2.31); P.lineTo(cos(PI * .31) * 78, 86); P.lineTo(98, 86); P.moveTo(cos(PI * .69) * 78, -8 + sin(PI * .69) * 78); P.lineTo(cos(PI * .69) * 78, 86); P.lineTo(-98, 86);
    for (const [w, c] of [[38, 'rgba(26,6,6,.8)'], [28, '#a81d08'], [17, '#ff6a18'], [7, '#ffe08a']]) { g.lineWidth = w; g.strokeStyle = c; g.stroke(P); }
  });
  V.kgfuria = { s(z, t) {
    const g = ctx, k = va(t, z.life, .3, .6), b = 1 + .025 * sin(t * 9), e = .35 + .65 * sal(t / .32);
    g.globalAlpha = .42 * k; g.fillStyle = '#2a0806'; g.beginPath(); g.arc(0, 0, 178 * e, 0, T); g.fill(); g.globalAlpha = .92 * k; pinta(greca(), 0, 0, t * .22, e * b);
    const o = t < 1.5 ? sat(t / .18) * sua((1.5 - t) / .55) : 0; if (o > 0) { g.globalAlpha = o; pinta(omega(), 0, 0, 0, 1.05 + .5 * (1 - sal(t / .25)) + .04 * sin(t * 30)); }
    g.globalAlpha = 1; Cerco.pon(118 * e, t, FU, .95 * k, 1.25, t * .5); if (!pocos()) Cerco.pon(74 * e, t + 2, FU, .55 * k, 1.6, -t * .8);
    if (t < .75) { const u = t / .75; g.globalAlpha = 1 - u * u; frente(60 + 270 * sal(u), 34 * (1 - u) + 6, 40, 3, .5, '#ff7a22'); if (u > .16) frente(40 + 200 * sal(u - .16), 20 * (1 - u) + 4, 34, 8, .5, '#ffe2a0'); }
  }, a(z, t) {   // los puños arden (el fuego sale de sus manos y se queda atrás) y saltan brasas
    const g = ctx, Q = z.o; if (!Q || Q.dead) return; const k = va(t, z.life, .3, .5), a = Q.angle;
    for (const s of [-1, 1]) { const x = cos(a) * Q.r * .95 - sin(a) * s * Q.r * 1.25, y = sin(a) * Q.r * .95 + cos(a) * s * Q.r * 1.25; g.globalAlpha = .95 * k; for (let i = 0; i < 2; i++) Cerco.llama(x, y, 11 - i * 3, FU, a + s * (.75 + i * .5) + .16 * sin(t * 11 + i * 3 + s), t, 3 + s + i * 5, 1.1); }
    const n = pocos() ? 7 : 16; for (let i = 0; i < n; i++) { const v = t * (.7 + .4 * sd(i)) + sd(i * 3), u = v % 1, h = T * sd(i * 7 + floor(v) * 3), d = 60 + 90 * u, q = (4.5 - 3 * u) * (.7 + .6 * sd(i * 5)); g.globalAlpha = k * sin(PI * u); g.fillStyle = '#6a1206'; g.beginPath(); g.arc(cos(h) * d, sin(h) * d - 30 * u, q + 1.6, 0, T); g.fill(); g.fillStyle = i % 3 ? '#ff8a24' : '#ffe08a'; g.beginPath(); g.arc(cos(h) * d, sin(h) * d - 30 * u, q, 0, T); g.fill(); }
  } };
  F.furiaEspartana = s => { zona('kgfuria', P.x, P.y, 190, s, { sigue: 1 }); tiembla(14); };

  // ================================================================ Doctor Strange: Tiempo detenido
  const RO = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], V1 = '#0c3a26', V2 = '#1fae62', V3 = '#7dffb0', OR = '#f2c14e';
  const raya = (g, c, a, fn) => { for (const [w, q] of [[a + 3.4, OSC], [a, c]]) { g.beginPath(); fn(); g.lineWidth = w; g.strokeStyle = q; g.stroke(); } };
  const esfera = () => hoja('hcreloj', 620, 620, g => {
    g.translate(310, 310); const c = (r, f) => { g.beginPath(); g.arc(0, 0, r, 0, T); if (f) { g.fillStyle = f; g.fill(); } };
    c(300, 'rgba(6,44,34,.9)'); c(214, 'rgba(12,84,58,.6)'); raya(g, OR, 6, () => g.arc(0, 0, 298, 0, T)); raya(g, V2, 3, () => g.arc(0, 0, 284, 0, T)); raya(g, V2, 3, () => g.arc(0, 0, 214, 0, T));
    for (let i = 0; i < 60; i++) { const a = T * i / 60, r = i % 5 ? 272 : 262; g.beginPath(); g.moveTo(cos(a) * r, sin(a) * r); g.lineTo(cos(a) * 280, sin(a) * 280); g.lineWidth = i % 5 ? 2.5 : 6; g.strokeStyle = i % 5 ? V2 : OR; g.stroke(); }
    g.font = '900 34px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; RO.forEach((s, i) => { g.save(); g.rotate(T * i / 12); g.translate(0, -238); g.lineWidth = 7; g.strokeStyle = OSC; g.strokeText(s, 0, 0); g.fillStyle = V3; g.fillText(s, 0, 0); g.restore(); });
    for (const q of [0, PI / 4]) raya(g, V2, 3, () => { for (let i = 0; i <= 4; i++) g.lineTo(cos(q + PI / 2 * i) * 212, sin(q + PI / 2 * i) * 212); });   // los dos cuadrados cruzados de sus mandalas
  });
  const rueda = (id, R, n, c) => hoja(id, R * 2 + 24, R * 2 + 24, g => {   // engranaje
    g.translate(R + 12, R + 12); const P = new Path2D(), m = R * .84; for (let i = 0; i < n; i++) for (const [q, r] of [[-.27, m], [-.18, R], [.18, R], [.27, m]]) P.lineTo(cos(T * (i + q) / n) * r, sin(T * (i + q) / n) * r); P.closePath(); for (const r of [.56]) { P.moveTo(R * r, 0); P.arc(0, 0, R * r, 0, T, true); }
    g.lineWidth = 6; g.strokeStyle = OSC; g.stroke(P); g.fillStyle = c; g.fill(P, 'evenodd'); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.28)'; g.stroke(P);
    for (let i = 0; i < 5; i++) { const a = T * i / 5; raya(g, c, R * .1, () => { g.moveTo(cos(a) * R * .2, sin(a) * R * .2); g.lineTo(cos(a) * R * .58, sin(a) * R * .58); }); } raya(g, c, R * .13, () => g.arc(0, 0, R * .18, 0, T));
  });
  const ojo = () => hoja('hcojo', 190, 130, g => {   // el Ojo de Agamotto
    g.translate(95, 65); const P = new Path2D('M-84 0Q-40 -54 0 -54T84 0Q40 54 0 54T-84 0Z'); g.lineWidth = 9; g.strokeStyle = OSC; g.stroke(P); g.fillStyle = '#c8902c'; g.fill(P); const I = new Path2D('M-60 0Q-28 -36 0 -36T60 0Q28 36 0 36T-60 0Z'); g.fillStyle = OSC; g.fill(I); for (const [r, c] of [[29, '#0f7a44'], [22, V2], [13, V3], [5, '#fff']]) { g.beginPath(); g.arc(0, 0, r, 0, T); g.fillStyle = c; g.fill(); } g.lineWidth = 2.5; g.strokeStyle = '#ffe3a0'; g.stroke(I);
  });
  // la hora: corre como loca, se para de un tirón y tiembla sin avanzar; al acabar sale disparada otra vez
  function hora(t, L) { const f = .62; if (t < f) return 9 * sal(t / f) - 9; const q = L - t; if (q < .55) return 9 * (1 - q / .55) ** 2; const p = (t * 1.25) % 1; return .05 * sin(p * 38) * Math.exp(-p * 7) + .035 * sin((t - f) * 26) * Math.exp(-(t - f) * 4); }
  V.hcreloj = { s(z, t) {
    const g = ctx, k = va(t, z.life, .3, .45), e = .3 + .7 * sal(t / .4), h = hora(t, z.life), R = z.r;
    g.save(); g.scale(R / 300 * e, R / 300 * e); g.globalAlpha = .9 * k; pinta(esfera(), 0, 0, 0, 1); g.globalAlpha = .8 * k; pinta(rueda('hcr1', 74, 16, '#167a49'), 118, 92, h * 1.3, 1); pinta(rueda('hcr2', 52, 11, '#b98524'), -122, 74, -h * 1.9 + .2, 1); pinta(rueda('hcr3', 60, 13, '#167a49'), -58, -132, h * 1.6 + .1, 1);
    g.globalAlpha = k; for (const [a, l, w, c] of [[-PI / 2 + h * .55 - .9, 150, 15, OR], [-PI / 2 + h + .55, 232, 10, V3]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-34, 0); g.lineTo(0, -w); g.lineTo(l - 26, -w * .4); g.lineTo(l, 0); g.lineTo(l - 26, w * .4); g.lineTo(0, w); g.closePath(); g.lineWidth = 6; g.strokeStyle = OSC; g.stroke(); g.fillStyle = c; g.fill(); g.restore(); }
    const ab = sal((t - .2) / .3) * (1 - .94 * (((t + z.seed) % 3.1) < .12 ? 1 : 0)); g.save(); g.scale(1, max(.06, ab)); pinta(ojo(), 0, 0, 0, 1); g.restore(); g.restore();
    luz(0, 0, 150 * e, '90,255,160', .3 * k);
    if (t > .55 && t < 1.3) { const u = (t - .55) / .75; g.globalAlpha = 1 - u; frente(R * (.3 + 1.3 * sal(u)), 40 * (1 - u) + 5, 48, 5, .15, V3); }   // el instante en que se para
  }, a(z, t) {   // motas y esquirlas que se han quedado quietas en el aire
    const g = ctx, k = va(t, z.life, .5, .4), n = pocos() ? 12 : 30; for (let i = 0; i < n; i++) { const a = T * sd(i * 3 + z.seed), d = z.r * (.25 + 1.05 * sd(i * 7)), s = 3.5 + 5 * sd(i * 5), p = .5 + .5 * sin(t * 2 + i); g.save(); g.translate(cos(a) * d, sin(a) * d); g.rotate(i * 1.7); g.globalAlpha = k * (.45 + .5 * p); g.beginPath(); g.moveTo(0, -s * 1.5); g.lineTo(s * .7, 0); g.lineTo(0, s * 1.5); g.lineTo(-s * .7, 0); g.closePath(); g.lineWidth = 2.4; g.strokeStyle = OSC; g.stroke(); g.fillStyle = i % 4 ? V3 : OR; g.fill(); g.restore(); }
  } };
  F.tiempoDetenido = s => { zona('hcreloj', P.x, P.y, 290, s, { sigue: 1 }); tiembla(9); };
  // cada enemigo parado lleva su propia esfera, con la aguja clavada
  const mini = () => hoja('hcmini', 90, 90, g => { g.translate(45, 45); g.beginPath(); g.arc(0, 0, 38, 0, T); g.fillStyle = 'rgba(12,58,38,.55)'; g.fill(); raya(g, V3, 3.4, () => g.arc(0, 0, 38, 0, T)); for (let i = 0; i < 12; i++) { const a = T * i / 12; g.beginPath(); g.moveTo(cos(a) * 29, sin(a) * 29); g.lineTo(cos(a) * 35, sin(a) * 35); g.lineWidth = i % 3 ? 2.4 : 5; g.strokeStyle = i % 3 ? V2 : OR; g.stroke(); } });
  Nuevas.paradoBajo = (e, x, y, k) => { const g = ctx; g.save(); g.translate(x, y); g.globalAlpha = .95 * k; const R = (e.r + 13) * (Horda.talla ? 1.1 : 1); pinta(mini(), 0, 0, 0, R / 38); const a = (e.x + e.y) * .05; g.lineCap = 'round'; for (const [w, c] of [[6, OSC], [3, OR]]) { g.beginPath(); g.moveTo(cos(a) * R * .5, sin(a) * R * .5); g.lineTo(cos(a) * R * .96, sin(a) * R * .96); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.restore(); };

  // ================================================================ Hatsune Miku: el escenario del concierto
  const TQ = '#39d5cf', RS = '#ff4f9a', MA = '#c9fff8', NK = 60;
  const tabla = () => hoja('mktabla', 780, 780, g => {   // suelo oscuro con teclado de piano alrededor y carriles para el ecualizador
    g.translate(390, 390); const c = (r, f) => { g.beginPath(); g.arc(0, 0, r, 0, T); g.fillStyle = f; g.fill(); }; c(380, '#0b0f22'); c(334, '#141a38'); c(326, '#0e1430');
    for (let i = 0; i < NK; i++) { const a = T * i / NK, w = T / NK * .46; tecla(g, a, w, 338, 374, '#e9f4ff'); } for (let i = 0; i < NK; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) tecla(g, a2(i + .5), T / NK * .27, 352, 376, OSC);
    g.lineWidth = 5; g.strokeStyle = TQ; g.beginPath(); g.arc(0, 0, 379, 0, T); g.stroke(); g.lineWidth = 3; g.strokeStyle = RS; g.beginPath(); g.arc(0, 0, 331, 0, T); g.stroke();
    for (let i = 0; i < 48; i++) for (let j = 0; j < 9; j++) tecla(g, T * i / 48, .046, 124 + j * 22, 140 + j * 22, '#1b2348');
    c(108, '#1b2348'); c(100, '#10163a'); g.lineWidth = 5; g.strokeStyle = TQ; g.beginPath(); g.arc(0, 0, 108, 0, T); g.stroke(); g.lineWidth = 2; g.strokeStyle = MA; g.beginPath(); g.arc(0, 0, 96, 0, T); g.stroke();
    for (let i = 0; i < 24; i++) { const a = T * i / 24; g.beginPath(); g.arc(cos(a) * 102, sin(a) * 102, 2.6, 0, T); g.fillStyle = i % 2 ? RS : MA; g.fill(); }
  }), a2 = i => T * i / NK;
  function sector(g, a, w, r0, r1) { g.moveTo(cos(a - w) * r0, sin(a - w) * r0); g.lineTo(cos(a - w) * r1, sin(a - w) * r1); g.lineTo(cos(a + w) * r1, sin(a + w) * r1); g.lineTo(cos(a + w) * r0, sin(a + w) * r0); g.closePath(); }
  function tecla(g, a, w, r0, r1, c) { g.beginPath(); sector(g, a, w, r0, r1); g.fillStyle = c; g.fill(); }
  Nuevas.escenario = (z, t, k, beat) => {   // desde drawMikuConcert (57-miku.js), ya colocado en el centro
    const g = ctx, e = .25 + .75 * sal(t / .45), S = z.r / 380 * e; g.save(); g.scale(S, S); g.globalAlpha = .93 * k; pinta(tabla(), 0, 0, 0, 1);
    const c = floor(t * 4); g.globalAlpha = k; for (const [d, col] of [[0, TQ], [1, RS]]) { g.beginPath(); for (let i = 0; i < 9; i++) { const q = (floor(sd(c * 3.1 + i * 7 + d * 40) * NK)); sector(g, a2(q), T / NK * .46, 338, 374); } g.fillStyle = col; g.fill(); }   // teclas que suenan
    const L = [[], [], []]; for (let i = 0; i < 48; i++) { const s = min(i, 48 - i), v = .28 + .42 * abs(sin(t * 3.1 + s * .55)) * abs(cos(t * 1.7 - s * .31)) + .42 * beat * (1 - s / 34), n = min(9, round(v * 9)); for (let j = 0; j < n; j++) L[j < 4 ? 0 : j < 7 ? 1 : 2].push(i, j); }
    [[TQ, 0], ['#8df0ff', 1], [RS, 2]].forEach(([col, q]) => { g.beginPath(); for (let i = 0; i < L[q].length; i += 2) sector(g, T * L[q][i] / 48 - PI / 2, .046, 124 + L[q][i + 1] * 22, 140 + L[q][i + 1] * 22); g.fillStyle = col; g.globalAlpha = .8 * k; g.fill(); });
    g.globalAlpha = .9 * k * beat; frente(112 + 215 * (1 - beat), 16 * beat + 3, 48, 4, .05, MA); g.restore();
  };
})();
