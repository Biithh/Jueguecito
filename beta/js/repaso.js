'use strict';
// =============================================================== repaso de efectos flojos (24-12-2026, beta)
// Piezas para lo que antes eran rayas o círculos de grosor fijo: el aire de un rugido, de una palma abierta o de un puñetazo seco. Solo dibujo.
const Repaso = (() => {
  const { luz, cinta, sat, sua, sal, sd, T, pocos, curva, vuelan } = Nuevas, { luna, hoja } = Variantes, { sin, cos, PI, min, max, floor } = Math;
  const rgb = c => ((/^rgb/.test(c) ? c : Pulido.mix(c, c, 0)).match(/\d+/g) || [255, 255, 255]).slice(0, 3).join(',');
  // banda de aire comprimido: nítida por delante y deshecha por detrás. R borde de fuera, w grueso, m medio ángulo
  function banda(R, w, m, c, al) {
    if (al <= .02 || R < 3) return; const g = ctx, q = g.globalAlpha, r0 = max(0, R - w), G = g.createRadialGradient(0, 0, r0, 0, 0, R); G.addColorStop(0, `rgba(${c},0)`); G.addColorStop(.6, `rgba(${c},.34)`); G.addColorStop(.93, `rgba(${c},.95)`); G.addColorStop(1, `rgba(${c},.55)`);
    g.globalAlpha = q * min(1, al); luna(R, -m, m, w * 1.15, G); g.globalAlpha = q;
  }
  // rayas de aire que salen en abanico, afiladas por los dos lados
  function soplo(r0, r1, m, n, f, c, s) { const g = ctx, q = g.globalAlpha; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2 * m + (sd(s + i) - .5) * .12, v = sat(f * 1.5 - .3 * sd(s + i * 3)), k = sin(PI * v); if (k <= .02) continue; const d = r0 + (r1 - r0) * sal(v), l = (r1 - r0) * (.18 + .2 * sd(s + i * 5)); g.globalAlpha = q * k * .9; cinta([cos(a) * d, sin(a) * d, cos(a) * (d + l * .6), sin(a) * (d + l * .6), cos(a) * (d + l), sin(a) * (d + l)], u => 4.2 * sin(PI * u) * (1 - u * .4) + .2, c); } g.globalAlpha = q; }
  // rugido (gesto «roar»): tres frentes de presión que se abren desde la boca. r radio de la ficha, f 0-1
  function rugido(r, f, col) {
    const c = rgb(Pulido.mix(col, '#ffffff', .55)), g = ctx; g.save(); g.translate(r * .5, 0);
    for (let j = 0; j < 3; j++) { const v = f * 1.55 - j * .24; if (v <= 0 || v >= 1) continue; banda(r * (.9 + 6.2 * sal(v)), r * (1.1 + 1.5 * v), .62 + .1 * sin(j * 2), c, (1 - v) ** 1.2 * (j ? .7 : .95)); }
    soplo(r * 1.1, r * 6.4, .56, pocos() ? 5 : 9, f, '#ffffff', 3); g.restore();
  }
  // onda de una palma abierta (gesto «force»)
  function palma(x, y, r, f, col) { const c = rgb(Pulido.mix(col, '#ffffff', .4)), g = ctx; g.save(); g.translate(x - r * .3, y); for (let j = 0; j < 2; j++) { const v = f * 1.3 - j * .26; if (v <= 0 || v >= 1) continue; banda(r * (.7 + 2.7 * sal(v)), r * (.5 + .7 * v), .85, c, (1 - v) * .95); } g.restore(); }
  // golpe seco que revienta el aire (Invencible): cuña que sale por detrás del golpeado, y el vacío blanco del impacto
  function estampido(r, f, s) {
    const g = ctx, o = 1 - f, q = g.globalAlpha; luz(0, 0, r * 1.5, '226,240,255', .9 * o * o);
    g.save(); g.translate(-r * .5, 0); banda(r * (.9 + 1.5 * sal(f)), r * (.55 + .5 * f), 1.05, '236,246,255', o * 1.2); banda(r * (.6 + .9 * sal(f)), r * .4, .8, '120,170,255', o * .8); g.restore();
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.9 + (sd(s + i) - .5) * .2, d = r * (.3 + 1.5 * sal(f)) * (.7 + .5 * sd(s + i * 3)), l = r * (.75 + .6 * sd(s + i * 7)) * o; g.globalAlpha = q * sat(o * 1.6); cinta([cos(a) * d, sin(a) * d, cos(a) * (d + l * .35), sin(a) * (d + l * .35), cos(a) * (d + l), sin(a) * (d + l)], u => r * .17 * (u < .3 ? u / .3 : 1 - (u - .3) / .7) + .3, i % 2 ? '#ffffff' : '#bcd6ff'); }
    if (f < .4) { g.globalAlpha = q * (1 - f / .4); Nuevas.estrella(r * (.5 + f), r * .13, 5, '#ffffff', null, 0, s); } g.globalAlpha = q;
  }

  // ------------------------------------------------------------------ cola de zorro hecha de chakra: pelo que asoma por los bordes, lado iluminado y punta blanca
  // p: [x,y,…] de la base a la punta; w: grueso; k: semilla
  const pelaje = (u, k) => { const v = (u * 11 + k) % 1; return 1 + .3 * v * (u > .12 ? 1 : 0); }, cuerpo = u => (.34 + .82 * sin(PI * min(1, u * .86 + .06))) * (u > .74 ? (1 - u) / .26 : 1);
  function cola(p, w, k) {
    const n = p.length / 2, lado = m => { const r = []; for (let i = 0; i < n; i++) { const a = max(0, i - 1), b = min(n - 1, i + 1), x = p[b * 2] - p[a * 2], y = p[b * 2 + 1] - p[a * 2 + 1], d = Math.hypot(x, y) || 1, u = i / (n - 1), h = w * cuerpo(u) * m; r.push(p[i * 2] - y / d * h, p[i * 2 + 1] + x / d * h); } return r; }, q = ctx.globalAlpha;
    ctx.globalAlpha = q * .32; cinta(p, u => w * 2.1 * cuerpo(u) + 3, '#ff7a2a'); ctx.globalAlpha = q;
    cinta(p, u => (w * cuerpo(u) + 5) * pelaje(u, k), '#5a1206'); cinta(p, u => w * cuerpo(u) * pelaje(u, k), '#c5330f'); cinta(lado(-.09), u => w * .8 * cuerpo(u) * pelaje(u, k + .3), '#ff5a1c'); cinta(lado(-.17), u => w * .44 * cuerpo(u) * pelaje(u, k + .6), '#ff8f34'); cinta(lado(-.22), u => w * .15 * cuerpo(u), '#ffd27a');
    const i0 = floor(n * .66), z = p.slice(i0 * 2); cinta(z, u => w * cuerpo(.66 + .34 * u) * (u < .35 ? .25 + 2.1 * u : 1) * pelaje(u * .5 + .1, k), '#ffe9c2'); cinta(z, u => w * .5 * cuerpo(.66 + .34 * u) * (u < .3 ? u / .3 : 1), '#ffffff');
  }

  // ------------------------------------------------------------------ Gomorra: cabeza de dragón hecha de pelo. Media cabeza (el otro lado es su espejo), guardada
  const N = '#0d0714', PEL = ['#1a0f26', '#2a1840', '#3d2360', '#5c3390', '#8a4fd0'];
  const media = () => hoja('rpgomo', 330, 170, g => {   // origen en (140, 12): la bisagra de la boca; hacia +X el morro y hacia +Y el lado de fuera
    g.translate(140, 12); const forma = new Path2D('M-46 0C-52 26 -44 48 -18 56C14 64 54 58 88 40C108 30 124 18 130 4C120 0 104 3 92 6C60 14 20 10 -46 0Z');
    // melena: mechones largos hacia atrás, del más oscuro al más claro
    for (let i = 0; i < 17; i++) { const v = i / 16, x = -30 + 62 * v, y = 18 + 32 * sin(PI * (.25 + .6 * v)), l = 58 + 46 * sd(i * 3 + 1), a = PI - .34 - .62 * v + (sd(i) - .5) * .3, p = curva(x, y, x - l * .45, y + 26 + 16 * v, x + cos(a) * l, y + sin(a) * l * .9 + 14, 9); cinta(p, u => 17 * (1 - u) ** .8 + .6, N); cinta(p, u => 12.5 * (1 - u) ** .8 + .3, PEL[1 + i % 3]); cinta(p, u => 3 * (1 - u) * sin(PI * min(1, u + .25)), PEL[4]); }
    g.fillStyle = N; g.strokeStyle = N; g.lineWidth = 7; g.stroke(forma); const G = g.createLinearGradient(0, 0, 20, 62); G.addColorStop(0, '#3d2360'); G.addColorStop(.5, '#24143a'); G.addColorStop(1, '#120a1e'); g.fillStyle = G; g.fill(forma);
    g.save(); g.clip(forma); for (let i = 0; i < 26; i++) { const v = i / 25, y = 6 + 50 * v, w = 2 + 2.6 * sd(i * 5), p = curva(-52, y * .9 + 6, 20 + 20 * sd(i), y + 10 * (1 - v), 128 - 40 * v, 4 + 30 * v * (1 - v), 12); cinta(p, u => w * sin(PI * u) + .3, PEL[i % 5 > 3 ? 4 : i % 4]); } g.globalAlpha = .5; const L = g.createRadialGradient(30, 60, 4, 30, 60, 46); L.addColorStop(0, '#b06bff'); L.addColorStop(1, 'rgba(176,107,255,0)'); g.fillStyle = L; g.fillRect(-60, 0, 200, 80); g.restore();
    // ceja, cuenca y ojo encendido
    cinta(curva(-2, 40, 26, 40, 58, 20, 9), u => 11 * sin(PI * min(1, u * .8 + .2)) + 1, N); cinta(curva(4, 38, 28, 37, 54, 21, 8), u => 5 * sin(PI * u), PEL[4]); g.fillStyle = '#5c0a2c'; g.beginPath(); g.moveTo(10, 28); g.quadraticCurveTo(30, 34, 50, 17); g.quadraticCurveTo(30, 16, 10, 28); g.fill(); g.fillStyle = '#ff3d7a'; g.beginPath(); g.moveTo(15, 27); g.quadraticCurveTo(30, 31, 46, 18.5); g.quadraticCurveTo(30, 18, 15, 27); g.fill(); g.fillStyle = '#ffe3ee'; g.beginPath(); g.ellipse(33, 23, 6, 2.6, -.4, 0, T); g.fill();
    g.fillStyle = N; g.beginPath(); g.ellipse(112, 14, 6, 3, -.5, 0, T); g.fill();   // nariz
    // dientes curvos, con su sombra
    for (let i = 0; i < 7; i++) { const x = 26 + i * 15, l = 17 - 1.1 * i + (i % 2 ? 4 : 0), y = 9 - i * .6; cinta(curva(x, y + 2, x + 1, y - l * .6, x + 7, y - l, 6), u => 11.5 * (1 - u) + .4, N); cinta(curva(x, y + 1, x + 1, y - l * .55, x + 6, y - l + 3, 6), u => 8 * (1 - u) + .2, '#f4ecff'); cinta(curva(x + 2, y, x + 3, y - l * .5, x + 6, y - l + 5, 5), u => 2.6 * (1 - u), '#bda6dc'); }
  });
  function dragona(b, t) {   // b: boca abierta 0-1
    const g = ctx, c = media(); g.fillStyle = '#2a0618'; g.beginPath(); g.ellipse(18, 0, 74, 14 + 26 * b, 0, 0, T); g.fill(); const G = g.createRadialGradient(0, 0, 4, 10, 0, 70); G.addColorStop(0, `rgba(255,70,150,${.35 + .45 * b})`); G.addColorStop(1, 'rgba(120,10,60,0)'); g.fillStyle = G; g.fill();
    if (b > .2) cinta(curva(-20, 0, 34, 8 * sin(t * 9), 66 + 14 * b, 10 * sin(t * 9 + 1), 9), u => 15 * b * (1 - u * .75), '#d43a7e', '#5c0a2c', 2);
    for (const s of [-1, 1]) { g.save(); g.scale(1, s); g.rotate(b * .52); g.translate(-140, -12); g.drawImage(c, 0, 0, 330, 170); g.restore(); }
    for (let i = 0; i < 5; i++) { const y = (i - 2) * 9; cinta(curva(26 - 4 * i % 3, y * .6, -30, y * 1.6, -92 - 10 * (i % 2), y * 2.4 + 9 * sin(t * 6 + i), 9), u => 12 * sin(PI * min(1, u * .8 + .2)), i % 2 ? '#2a1840' : '#150c20', '#5c3390', 1.4); }   // cresta
  }
  // cuello de pelo: muchos mechones que se cruzan
  function trenza(p, w, t) { const n = p.length / 2, W = u => w(u); cinta(p, u => W(u) + 6, N); cinta(p, W, '#1d1230'); for (let j = 0; j < 7; j++) { const r = []; for (let i = 0; i < n; i++) { const a = max(0, i - 1), b = min(n - 1, i + 1), x = p[b * 2] - p[a * 2], y = p[b * 2 + 1] - p[a * 2 + 1], d = Math.hypot(x, y) || 1, u = i / (n - 1), h = W(u) * .4 * sin(u * 9 + j * T / 7 - t * 2.4); r.push(p[i * 2] - y / d * h, p[i * 2 + 1] + x / d * h); } cinta(r, u => W(u) * .11 * (1 + .6 * sin(u * 9 + j)) + 1, PEL[1 + j % 4]); } }
  // portal de Umbra: pozo con remolino, dos coronas y la luna
  const pozo = () => hoja('rpumbra', 220, 220, g => { g.translate(110, 110); const G = g.createRadialGradient(0, 0, 6, 0, 0, 100); G.addColorStop(0, '#5a1a8a'); G.addColorStop(.4, '#25093e'); G.addColorStop(.85, '#0a0412'); G.addColorStop(1, '#1a0730'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 100, 0, T); g.fill(); for (let i = 0; i < 9; i++) { const p = []; for (let j = 0; j <= 16; j++) { const u = j / 16, a = T * i / 9 + u * 2.6, r = 86 * (1 - u) + 4; p.push(cos(a) * r, sin(a) * r); } cinta(p, u => 9 * sin(PI * u), i % 3 ? '#4a1c78' : '#8a3cd0'); } });
  const corona = () => hoja('rpumbrc', 240, 240, g => { g.translate(120, 120); for (const [r, w, c] of [[104, 8, '#3a0f62'], [104, 4.4, '#b03cff'], [104, 1.4, '#ffd9ff'], [84, 2, '#d98aff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, T); g.stroke(); } g.font = '700 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const S = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗ'; for (let i = 0; i < 20; i++) { g.save(); g.rotate(T * i / 20); g.translate(0, -94); g.fillStyle = i % 5 ? '#e3a8ff' : '#ffd34a'; g.fillText(S[i], 0, 0); g.restore(); } for (let i = 0; i < 6; i++) { const a = T * i / 6; cinta([cos(a) * 82, sin(a) * 82, cos(a + 1.05) * 38, sin(a + 1.05) * 38, cos(a + 2.09) * 82, sin(a + 2.09) * 82], u => 2.4, '#b03cff'); } });
  function umbra(R, t, k) { if (k <= .01) return; const g = ctx, c = pozo(), d = corona(), K = R * k; luz(0, 0, K * 1.6, '176,60,255', .7 * k); g.save(); g.rotate(-t * .8); g.drawImage(c, -K * 1.1, -K * 1.1, K * 2.2, K * 2.2); g.rotate(t * 1.4); g.drawImage(d, -K * 1.15, -K * 1.15, K * 2.3, K * 2.3); g.restore(); g.save(); g.rotate(-.5); luna(K * .42, .7, 5.5, K * .2, '#ffb6f2'); g.restore(); luz(0, 0, K * .5, '255,170,250', .3 * k); }

  return { banda, soplo, rugido, palma, estampido, cola, dragona, trenza, umbra };
})();
