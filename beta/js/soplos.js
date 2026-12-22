'use strict';
// =============================================================== alientos y chorros en cono (beta)
// Niebla o fuego con volumen (volumen.js) que sale de la boca o de las manos y avanza de verdad: cada bocanada conserva la dirección con la que salió,
// así que al girar el chorro se curva, y se aplasta contra los muros. Solo dibujo; el daño lo hace quien lo lanza.
//   Soplos.chorro(q, tipo, largo, medioÁngulo, boca, cx, cy)   tipo: hielo, soplo, fuego, azul
const Soplos = (() => {
  const { sin, cos, PI, min, max, floor, tan, atan2, hypot } = Math, T = PI * 2, sat = x => max(0, min(1, x)), sd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); }, few = () => OPT.fx === 'bajo';
  // capas: [color, tamaño, opacidad, desplazamiento de la luz]; todas las bocanadas de una capa se pintan juntas, así sale una sola masa y no grava
  const TIPO = {
    hielo: { w: [['#1d5aa6', 1.13, .5, 0], ['#5cb2ee', 1, .62, 0], ['#a9ddfa', .72, .72, .16], ['#f2fbff', .4, .9, .3]], c: ['#ffffff', '#7cc6f5', '#2c6cb4'], l: '120,200,255', k: ['#bfe8ff', '#ffffff'], v: 2.4, frio: 1, aguja: 1, tono: ['#7fbfe8', '#b9e0f6', '#eefaff'] },
    soplo: { w: [['#5f9fca', 1.12, .34, 0], ['#a9d8f0', 1, .5, 0], ['#d8f1fc', .74, .62, .16], ['#ffffff', .42, .9, .3]], c: ['#ffffff', '#b5e0f5', '#5a9cc9'], l: '190,230,255', k: ['#e3f6ff', '#ffffff'], v: 3.1, frio: 1, aguja: .6, viento: 1, tono: ['#a9d2ea', '#d6eef9', '#ffffff'] },
    fuego: { w: [['#5c1208', 1.16, .6, 0], ['#d8330c', 1, .94, 0], ['#ff7a12', .74, .94, .06], ['#ffc22e', .46, .94, .1]], c: ['#fff0a8', '#ffb02e'], l: '255,120,30', k: ['#ffd35c', '#fff6cf'], v: 2.6, humo: '#2a1a18' },
    azul: { w: [['#0d1a5c', 1.16, .6, 0], ['#1c49d8', 1, .94, 0], ['#3f97ff', .74, .94, .06], ['#a5e0ff', .46, .94, .1]], c: ['#f2fbff', '#7cc4ff'], l: '60,130,255', k: ['#c4ecff', '#ffffff'], v: 2.6, humo: '#141a30' },
  };
  function gota(g, x, y, r, a, l) { const c = cos(a), s = sin(a); g.moveTo(x + c * l, y + s * l); g.quadraticCurveTo(x + c * r * .55 - s * r, y + s * r * .55 + c * r, x - s * r, y + c * r); g.arc(x, y, r, a + PI / 2, a - PI / 2 + T, false); g.quadraticCurveTo(x + c * r * .55 + s * r, y + s * r * .55 - c * r, x + c * l, y + s * l); }
  function chorro(q, tipo, L, half, boca, cx, cy) {
    const K = TIPO[tipo], t = game.t, on = t - (q.flameT ?? -9) < .15, S = q._sop || (q._sop = { t0: -9, u: -9, h: [] }), life = 1 / K.v, H = S.h; if (S.tipo !== tipo) { S.tipo = tipo; H.length = 0; }
    if (on) { if (t - S.u > .3 || t < S.u) { S.t0 = t; H.length = 0; } S.u = t; H.push({ t, x: q.x, y: q.y, a: q.angle }); while (H.length && t - H[0].t > life + .1) H.shift(); }
    if (t - S.u > life || t < S.u || !H.length) return; const g = ctx, n = few() ? 16 : 38, vivo = on ? 1 : 1 - sat((t - S.u) / life), a0 = q.angle, ca = cos(a0), sa = sin(a0), mx = q.x + ca * boca - cx, my = q.y + sa * boca - cy;
    const R = 7, corte = []; for (let i = 0; i < R; i++) corte[i] = rayClip(q.x, q.y, a0 + half * (i / (R - 1) * 2 - 1), L + boca) - boca;   // hasta dónde llega cada franja
    const tope = b => corte[max(0, min(R - 1, Math.round((b / half + 1) / 2 * (R - 1))))], en = nac => { let e = H[0]; for (const p of H) { if (p.t > nac) break; e = p; } return e; };
    g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(mx, my, 0, mx + ca * L * .4, my + sa * L * .4, L * .85); G.addColorStop(0, 'rgba(' + K.l + ',.5)'); G.addColorStop(1, 'rgba(' + K.l + ',0)'); g.globalAlpha = .75 * vivo; g.fillStyle = G; g.beginPath(); g.moveTo(mx, my); g.arc(mx, my, L * 1.1, a0 - half * 1.35, a0 + half * 1.35); g.fill(); g.globalCompositeOperation = 'source-over';
    const B = []; for (let i = 0; i < n; i++) {
      const c = t * K.v + i / n, u = c - floor(c), nac = t - u / K.v; if (nac < S.t0 || nac > S.u + .03) continue; const m = floor(c) * 7 + i, e = en(nac), b = (sd(m) - .5) * 1.75 * half, fin = min(tope(b), L), d = L * (1 - (1 - u) ** 1.7), D = min(d, fin), choca = sat((d - fin) / 40);
      B.push({ u, m, x: e.x + cos(e.a + b) * (boca + D) - cx, y: e.y + sin(e.a + b) * (boca + D) - cy, r: (4.5 + D * tan(half) * .3) * (.55 + .85 * sd(m + 3) ** 1.5) * (1 + .35 * choca), a: e.a + b, o: 1 - choca * .5, D });
    }
    B.sort((p, r) => r.u - p.u);
    if (K.humo) for (const p of B) if (p.u > .6) Pulido.stamp('glow', K.humo, p.x + cos(p.a) * 16, p.y + sin(p.a) * 16, p.r * 1.7, .42 * sin(PI * (p.u - .6) / .4));
    const al = K.frio ? 1 - .25 * sat(L / 900) : 1;
    for (const [c, e, o, d] of K.w) { g.globalAlpha = o * al; g.fillStyle = c; g.beginPath(); for (const p of B) { const r = p.r * e * (1 - .62 * sat((p.u - .66) / .34)); if (r < 1.2 || (e < .6 && p.m % 5 > 2)) continue; gota(g, p.x - r * d, p.y - r * d, r, K.frio ? p.a + PI + .22 * sin(p.m + t * 5) : p.a + .55 * sin(p.m + t * 9), K.frio ? r * (1.7 + .9 * sd(p.m * 7)) : r * (1.35 + 1.15 * sd(p.m * 7)) * (.75 + .5 * p.u)); } g.fill();
      if (c === K.w[1][0] && !few()) for (const p of B) if (p.m % 3 === 0 && p.r > 9) Volumen.pon(K.frio ? 'polvo' : 'llamas', K.frio ? Volumen.humo(...K.tono) : Volumen.fuego(Pulido.ramp(K.w[2][0])), K.frio ? .12 + .5 * p.u : .1 + .7 * p.u, p.x, p.y, p.r * 1.35, p.m * 2.4 + p.u, K.frio ? .5 : .8);   // textura con bulto por dentro
    }
    g.globalAlpha = 1;
    // corazón del chorro: cintas que se retuercen y se afinan
    g.translate(mx, my); g.rotate(a0); const fr = min(tope(0), L), cre = sat((t - S.t0) / .16);
    if (on) for (let k = 0; k < 2; k++) for (let i = 0; i < (few() ? 1 : 3); i++) { const P0 = [], largo = min(fr, L * (k ? .5 : .78) * (.85 + .15 * sin(t * 15 + i * 2))) * cre, ab = (i - 1) * half * .34; for (let j = 0; j <= 9; j++) { const w = j / 9, d = largo * w; P0.push(d, d * tan(ab) + (5 + 7 * w) * w * sin(w * 8 - t * 21 + i * 2.1)); } g.globalAlpha = k ? .95 : .8; Nuevas.cinta(P0, w => (k ? 9 : 17) * Math.sqrt(w + .12) * (1 - w) ** .75 + .5, K.k[k]); }
    // viento: líneas largas que lo cruzan
    if (K.viento && on) { g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (let i = 0; i < (few() ? 4 : 9); i++) { const c = t * 3.4 + i * .37, u = c - floor(c), b = (sd(floor(c) * 3 + i) - .5) * 1.8 * half, d = L * u * 1.05, l = 26 + 40 * u; if (d + l > tope(b)) continue; g.globalAlpha = .75 * sin(PI * u); g.lineWidth = 1.6; g.beginPath(); g.moveTo(cos(b) * d, sin(b) * d); g.lineTo(cos(b) * (d + l), sin(b) * (d + l)); g.stroke(); } }
    // agujas de hielo que giran, o ascuas
    const na = few() ? 5 : 15; for (let i = 0; i < na; i++) { const c = t * K.v * .9 + sd(i * 5), u = c - floor(c), nac = t - u / (K.v * .9); if (nac < S.t0 || nac > S.u) continue; const m = floor(c) * 11 + i, b = (sd(m) - .5) * 2.1 * half, d = L * (.1 + 1.02 * u); if (d > tope(b) + 8) continue; const x = cos(b) * d, y = sin(b) * d, o = min(1, (1 - u) * 3);
      if (K.aguja) { const l = (5 + 8 * sd(m + 1)) * K.aguja, w = l * .3, r = b + (sd(m + 2) - .5) * .7; g.save(); g.translate(x, y); g.rotate(r); g.globalAlpha = o; g.fillStyle = K.c[2]; g.beginPath(); g.moveTo(-l * .7, 0); g.lineTo(0, -w - 1); g.lineTo(l + 1.5, 0); g.lineTo(0, w + 1); g.fill(); g.fillStyle = K.c[1]; g.beginPath(); g.moveTo(-l * .6, 0); g.lineTo(0, w); g.lineTo(l, 0); g.fill(); g.fillStyle = K.c[0]; g.beginPath(); g.moveTo(-l * .6, 0); g.lineTo(0, -w); g.lineTo(l, 0); g.fill(); g.restore(); }
      else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = o; g.fillStyle = K.c[i % 2]; g.fillRect(x, y, 3.6 * (1 - u) + 1, 2.2); g.globalCompositeOperation = 'source-over'; } }
    if (on) { g.globalCompositeOperation = 'lighter'; Pulido.stamp('glow', K.c[0], 2, 0, 15 + 3 * sin(t * 50), .85); }
    g.restore(); g.globalAlpha = 1;
  }
  // escarcha que se queda en el suelo por donde pasa el hielo (zona: también la ve el invitado)
  Nuevas.V.escarchado = { s(z, t) {
    const g = ctx, R = z.r, S = z.seed || 1, q = sat(t / .22), o = sat((z.life - t) / .6), n = few() ? 5 : 9; Pulido.stamp('glow', '#cfeeff', 0, 0, R * 1.25, .4 * q * o);
    for (let i = 0; i < n; i++) { const a = i * T / n + S * 3 + .5 * sd(S + i), l = R * (.5 + .6 * sd(S * 7 + i)) * (1 - (1 - q) ** 3), w = l * .15 + 1.2, c = cos(a), s = sin(a); g.globalAlpha = o * .9; g.fillStyle = i % 2 ? '#8cc9ee' : '#c4e9fb'; g.beginPath(); g.moveTo(-s * w, c * w); g.lineTo(c * l, s * l); g.lineTo(s * w, -c * w); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.globalAlpha = o * .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(c * l * .9, s * l * .9); for (const j of [.45, .7]) for (const e of [-1, 1]) { g.moveTo(c * l * j, s * l * j); g.lineTo(c * l * j + cos(a + e * .9) * l * .2, s * l * j + sin(a + e * .9) * l * .2); } g.stroke(); }
    g.globalAlpha = 1;
  } };
  // la llama quien simula: va dejando escarcha donde llega el chorro
  function escarcha(L, half) { if (game.t - (P._esc || -9) < .13 && game.t >= (P._esc || -9)) return; P._esc = game.t; const b = (Math.random() - .5) * 1.7 * half, d = L * (.3 + .65 * Math.random()), a = P.angle + b, D = min(d, rayClip(P.x, P.y, a, d + 10) - 10); if (D < 30) return; Nuevas.zona('escarchado', P.x + cos(a) * D, P.y + sin(a) * D, 13 + 15 * Math.random() + D * .05, 1.7); }
  // Ventisca de Sub-Zero: ráfagas de nieve que giran a su alrededor
  function ventisca(q, R, cx, cy) {
    const g = ctx, t = game.t, o = sat(q.blizzard / .6) * sat((8 - q.blizzard) / .4 + .15), x = q.x - cx, y = q.y - cy, n = few() ? 5 : 10; g.save(); g.translate(x, y);
    const G = g.createRadialGradient(0, 0, R * .3, 0, 0, R); G.addColorStop(0, 'rgba(150,205,240,0)'); G.addColorStop(.75, 'rgba(150,205,240,.16)'); G.addColorStop(1, 'rgba(210,238,255,0)'); g.globalAlpha = o; g.fillStyle = G; g.beginPath(); g.arc(0, 0, R, 0, T); g.fill();
    for (const [c, e, op, d] of TIPO.soplo.w) { g.globalAlpha = op * .55 * o; g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const w = t * .6 + i / n, u = w - floor(w), m = floor(w) * 5 + i, a = m * 2.4 + t * 2.1, D = R * (.8 + .16 * sd(m)), r = (13 + 12 * sd(m + 1)) * e * sin(PI * u); if (r > 1) gota(g, cos(a) * D - r * d, sin(a) * D - r * d, r, a - PI / 2 + .25, r * 3.4); } g.fill(); }
    for (let i = 0; i < (few() ? 7 : 16); i++) { const p = [], a = i * 2.39 + t * (2.6 + .7 * (i % 3)), d = R * (.4 + .56 * sd(i * 3)), w = .34 + .4 * sd(i); for (let j = 0; j <= 12; j++) { const b = a - w * j / 12; p.push(cos(b) * d, sin(b) * d); } g.globalAlpha = o * (.45 + .4 * sin(t * 3 + i * 2)); if (g.globalAlpha > .05) Nuevas.cinta(p, k => 4.4 * sin(PI * min(1, k * 1.02 + .02)) ** .7 + .2, i % 3 ? '#f2fbff' : '#9fd8f8'); }
    g.fillStyle = '#ffffff'; for (let i = 0; i < (few() ? 24 : 64); i++) { const a = i * 2.4 + t * (2 + (i % 3) * .5), d = R * (.14 + .84 * sd(i * 7)), s = 1.2 + 1.8 * sd(i); g.globalAlpha = o * (.55 + .45 * sin(t * 5 + i)); g.beginPath(); g.ellipse(cos(a) * d, sin(a) * d, s * 1.9, s, a + PI / 2, 0, T); g.fill(); }
    g.restore(); g.globalAlpha = 1;
  }
  // recorta (en coordenadas giradas) un cono dibujado a mano para que no se vea al otro lado de un muro
  function recorta(x, y, ang, half, L) { const n = 12, d = []; let hay = 0; for (let i = 0; i <= n; i++) { const b = half * (i / n * 2 - 1), c = rayClip(x, y, ang + b, L); d.push(b, c); if (c < L - 1) hay = 1; } if (!hay) return; const g = ctx; g.beginPath(); g.moveTo(-14, -14); for (let i = 0; i < d.length; i += 2) { const l = d[i + 1] < L - 1 ? d[i + 1] + 6 : L * 1.6; g.lineTo(cos(d[i]) * l, sin(d[i]) * l); } g.lineTo(-14, 14); g.closePath(); g.clip(); }
  return { chorro, escarcha, ventisca, recorta };
})();
