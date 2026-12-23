'use strict';
// =============================================================== Mapas propios de la beta modelados en 3D (Olimpo…): la foto y los datos salen de beta/arte/<mapa>.py
// Los santuarios (`altar`) son las placas de la foto: aquí solo se dibuja su luz y la recarga. El efecto lo da `Mitos.mapTick`.
const MP_COL = { olimpo: '145,230,255', duat: '255,199,119', maravillas: '255,135,198', atlantida: '65,245,206', bifrost: '171,237,255', nautilus: '108,255,255', oz: '255,220,120' };
// cada mundo tiene la silueta de sus santuarios: puntos de un contorno que cabe en un círculo de radio 1
const MP_SIL = {
  olimpo: () => Array.from({ length: 60 }, (_, i) => [Math.cos(i * TAU / 60), Math.sin(i * TAU / 60)]),
  duat: () => [[-1.16, -1.16], [1.16, -1.16], [1.16, 1.16], [-1.16, 1.16]],
  maravillas: () => Array.from({ length: 60 }, (_, i) => { const a = i * TAU / 60; return [1.08 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 14.5 - 0.06]; }),
  atlantida: () => [...Array.from({ length: 78 }, (_, i) => { const t = -2.28 + 4.56 * i / 77, r = 1.19 * (1 - 0.1 * (Math.abs(t) / 2.28) ** 3) * (1 + 0.055 * Math.abs(Math.sin(i / 7 * Math.PI))); return [Math.sin(t) * r, -0.03 - Math.cos(t) * r]; }), [0.52, 0.95], [0.5, 1.17], [-0.5, 1.17], [-0.52, 0.95]],
  bifrost: () => Array.from({ length: 6 }, (_, i) => [1.1 * Math.cos(i * TAU / 6), 1.1 * Math.sin(i * TAU / 6)]),
  nautilus: () => Array.from({ length: 48 }, (_, i) => { const a = i * TAU / 48, r = (i % 4) < 2 ? 1.1 : 0.98; return [Math.cos(a) * r, Math.sin(a) * r]; }),
  oz: () => [[0, -1.3], [0.92, -0.42], [0.92, 0.42], [0, 1.3], [-0.92, 0.42], [-0.92, -0.42]],
}, MP_TRZ = {};
function mpTrazo(m, r) {   // contorno guardado y su largo, para que la luz lo recorra
  const c = m + r; if (MP_TRZ[c]) return MP_TRZ[c]; const P = MP_SIL[m]().map(q => [q[0] * r, q[1] * r]), p = new Path2D(); let L = 0; P.forEach((q, i) => { const n = P[(i + 1) % P.length]; L += Math.hypot(n[0] - q[0], n[1] - q[1]); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }); p.closePath(); return MP_TRZ[c] = [p, L];
}
function mpAltares(g, t) {   // listo: la luz recorre su silueta y suben motas; en recarga (cada jugador ve la suya): apagado, con el borde que se va llenando
  const D = FT_DATA[curBiome], rgb = MP_COL[curBiome]; if (!D || !D.altar || !rgb) return; const falta = Math.max(0, (me.nextGlyph || 0) - game.t), f = 1 - falta / 14, low = OPT.fx === 'bajo', [p, L] = mpTrazo(curBiome, 64), [p2, L2] = mpTrazo(curBiome, 71);
  for (const [x, y] of D.altar) {
    if (!cdSee(x, y, 130)) continue; g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round';
    if (falta > 0) { g.globalAlpha = 0.34; g.fillStyle = '#0a1424'; g.fill(p); g.globalAlpha = 0.9; g.strokeStyle = 'rgba(10,20,36,.55)'; g.lineWidth = 6; g.stroke(p); g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 3.4; g.setLineDash([L * f, L]); g.stroke(p); g.setLineDash([]); g.restore(); continue; }
    const k = 0.5 + 0.5 * Math.sin(t * 2.2 + x * 0.01); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.34 + 0.16 * k; g.drawImage(cdSoft(rgb), -104, -104, 208, 208); g.globalAlpha = 0.7 + 0.3 * k; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2.4; g.setLineDash([L * 0.22, L / 3 - L * 0.22]); g.lineDashOffset = -t * 34; g.stroke(p); g.setLineDash([L2 * 0.1, L2 / 3 - L2 * 0.1]); g.lineDashOffset = t * 46; g.stroke(p2); g.setLineDash([]);
    if (!low) for (let i = 0; i < 6; i++) { const u = (t * 0.4 + i / 6) % 1, a = i * 2.4 + x, d = 20 + srnd(i, 903) * 36, s = 5 * (1 - u) + 1.5; g.globalAlpha = Math.sin(Math.PI * u) * 0.9; g.drawImage(cdSoft(rgb), Math.cos(a) * d - s, Math.sin(a) * d - u * 34 - s, s * 2, s * 2); }
    g.restore(); g.globalAlpha = 1;
  }
}
// algo que vuela: aletea, planea a ratos y deja su sombra en el suelo; se aclara si pasa por encima de quien juega
function mpVuela(g, hoja, cel, x, y, a, k, t, i, alto = 60, ritmo = 7) {
  if (!cdSee(x + alto * 0.5, y + alto * 0.6, 170 * k + alto)) return; const pl = Math.max(0, Math.min(1, 0.6 + 1.4 * Math.sin(t * 0.7 + i * 2.3))), f = 1 - pl * (0.5 - 0.5 * Math.cos(t * ritmo + i * 2)) * 0.62; g.save(); g.translate(x + alto * 0.5, y + alto * 0.8); g.rotate(a); g.globalAlpha = 0.24; g.drawImage(cdSoft('8,14,24'), -70 * k, -26 * k, 140 * k, 52 * k); g.drawImage(cdSoft('8,14,24'), -26 * k, -110 * k * f, 60 * k, 220 * k * f); g.restore();
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k * f); g.globalAlpha = Math.hypot(me.x - x, me.y - y) < 110 * k + 30 ? 0.5 : 1; ftPiece(g, hoja, ...cel, 256, 256, 0, 0, 1, 0); g.restore(); g.globalAlpha = 1;
}
const mpCel = i => [130 + (i % 4) * 260, 130 + (i >> 2) * 260];
function mpOcho(t, cx, cy, rx, ry, v, i) { const a = t * v + i * 2.1, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a * 2) * ry; return [x, y, Math.atan2(Math.cos(a * 2) * 2 * ry, -Math.sin(a) * rx)]; }   // vuelo en ocho
// una nube que pasa por encima deja su sombra en el suelo; se aclara si va a tapar a quien juega
function mpNubes(g, t, n, vel, al, sd, sombra = '14,28,60') {
  for (let i = 0; i < n; i++) { const w = 280 + srnd(i, sd) * 240, x = ((srnd(i, sd + 1) * 4400 + t * vel * (0.7 + srnd(i, sd + 2) * 0.7)) % 4400) - 600, y = srnd(i, sd + 3) * 3200 + Math.sin(t * 0.1 + i) * 30; if (!cdSee(x + 60, y + 60, w)) continue; g.globalAlpha = 0.2; g.drawImage(cdSoft(sombra), x - w * 0.5 + 130, y - w * 0.28 + 170, w, w * 0.6); const c = Math.min(1, Math.max(0.1, (Math.hypot(me.x - x, me.y - y) - w * 0.3) / (w * 0.6)));
    for (let k = 0; k < 9; k++) { const a = srnd(i * 9 + k, sd + 4) * TAU, d = srnd(i * 9 + k, sd + 5) * w * 0.32, r = w * (0.14 + srnd(i * 9 + k, sd + 6) * 0.14); g.globalAlpha = al * c; g.drawImage(cdSoft('255,255,255'), x + Math.cos(a) * d * 1.4 - r, y + Math.sin(a) * d * 0.7 - r, r * 2, r * 1.8); } } g.globalAlpha = 1;
}
{
  const HOJA = 'olimpo-piezas', CE = i => [130 + (i % 4) * 260, 130 + (i >> 2) * 260], GENTE = [[2, 34, [[1960, 1120], [2070, 1230], [2060, 1420], [1930, 1450]]], [3, 20, [[1330, 1010], [1220, 1120], [1090, 1180]]], [3, 17, [[1420, 1420], [1600, 1370], [1780, 1420]]], [6, 26, [[1010, 1590], [1180, 1590], [1300, 1600]]], [6, 24, [[2200, 760], [2160, 900], [2060, 1010]]], [2, 30, [[1000, 2300], [1100, 2190], [1230, 2080]]], [3, 19, [[2130, 2050], [2230, 2180], [2300, 2290]]]];
  const ATL = [[1240, 2560], [1360, 2425], [1600, 2400], [1840, 2425], [1960, 2560], [1840, 2690], [1600, 2715], [1360, 2690], [1240, 2560]];
  const paloma = (g, x, y, a, k, t, i) => { const f = Math.sin(t * 11 + i * 2); g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k * (0.55 + 0.45 * Math.abs(f))); ftPiece(g, HOJA, ...CE(7), 250, 250, 0, 0, 1, 0); g.restore(); };
  FT.olimpo = {
    bg: '#b9cdea', solo: true, copa: { c: [HOJA, s => CE(4 + s % 2)], o: [HOJA, s => CE(5 - s % 2)] },
    ground(g, t, low) {
      if (cdSee(1600, 1600, 330)) { g.save(); g.translate(1600, 1600); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 8; i++) { const w = Math.max(0, Math.sin(t * 1.1 - i * TAU / 8)) ** 3, a = i * TAU / 8 - Math.PI / 2; g.globalAlpha = 0.5 * w; g.drawImage(cdSoft('255,210,110'), Math.cos(a) * 128 - 46, Math.sin(a) * 128 - 46, 92, 92); } g.restore(); }   // la luz del sol recorre los rayos del mosaico
      for (const [i, [q, v, P]] of GENTE.entries()) ftWalker(g, HOJA, ...CE(q), 200, ftWalk(P, t + i * 7, v), t, 0.4, 1.1, i);
      if (cdSee(1600, 2560, 470)) for (let k = 0; k < 2; k++) { const u = (t * 0.045 + k * 0.5) % 1 * 8, i = Math.floor(u), f = u - i, p = j => ATL[(j + 8) % 8], s = [p(i - 1), p(i), p(i + 1), p(i + 2)], cr = d => 0.5 * (2 * s[1][d] + (s[2][d] - s[0][d]) * f + (2 * s[0][d] - 5 * s[1][d] + 4 * s[2][d] - s[3][d]) * f * f + (3 * s[1][d] - s[0][d] - 3 * s[2][d] + s[3][d]) * f ** 3), dv = d => 0.5 * ((s[2][d] - s[0][d]) + 2 * (2 * s[0][d] - 5 * s[1][d] + 4 * s[2][d] - s[3][d]) * f + 3 * (3 * s[1][d] - s[0][d] - 3 * s[2][d] + s[3][d]) * f * f); ftWalker(g, HOJA, ...CE(k ? 2 : 3), 200, [cr(0), cr(1), Math.atan2(dv(1), dv(0)), true], t * 1.5, 0.4, 1.6, k); }   // dos corredores dan vueltas al estadio
      if (!low && cdSee(870, 2440, 300)) for (let i = 0; i < 7; i++) { const u = (t * 0.22 + i / 7) % 1; g.globalAlpha = Math.sin(Math.PI * u) * 0.9; efNota(g, 722 + Math.sin(i * 2.6 + u * 4) * (30 + u * 70), 2420 - u * 120, 13, ['#ffe08a', '#bfeaff', '#ffc2dc'][i % 3], i % 2, Math.sin(t * 2 + i) * 0.3); } g.globalAlpha = 1;
    },
    air(g, t, low) {
      ftSmoke(g, 2540, 2234, t, '70,58,66', 1.5, 0.3); ftSmoke(g, 2540, 2234, t, '255,140,60', 0.7, 0.7);
      if (cdSee(3130, 1600, 230) && !low) { g.globalAlpha = 1; for (let i = 0; i < 16; i++) { const u = (t * 0.7 + srnd(i, 921)) % 1, r = 16 + u * 34; g.globalAlpha = 0.34 * Math.sin(Math.PI * u); g.drawImage(cdSoft('236,250,255'), 3050 + u * 130 - r, 1600 + (srnd(i, 922) - 0.5) * 70 * (1 + u) - r, r * 2, r * 2); } g.globalAlpha = 1; }
      { const W = 5200, u = (t * 118) % W, n = Math.floor(t * 118 / W), y0 = 500 + srnd(n, 931) * 2200, dir = n % 2 ? -1 : 1, x = dir > 0 ? u - 1000 : 4200 - u, y = y0 + Math.sin(u * 0.0022 + n) * 260, a = Math.atan2(Math.cos(u * 0.0022 + n) * 260 * 0.0022, dir), b = Math.sin(t * 5.2);   // el caballo alado cruza el cielo con su sombra
        if (cdSee(x + 60, y + 90, 330)) { for (const s of [1, 0]) { g.save(); g.translate(x + s * 95, y + s * 150); g.rotate(a); if (s) { g.globalAlpha = 0.26; g.drawImage(cdSoft('10,24,30'), -110, -46, 220, 92); g.drawImage(cdSoft('10,24,30'), -46, -120, 110, 240); g.restore(); continue; } const cer = Math.hypot(me.x - x, me.y - y) < 150 ? 0.45 : 1; g.globalAlpha = cer; g.scale(1.25, 1.25); for (const q of [-1, 1]) { g.save(); g.translate(18, q * 11); g.scale(1, q); g.rotate(Math.PI / 2 - 0.12 + b * 0.1); g.scale(0.72 + 0.28 * b, 1); ftPiece(g, HOJA, ...CE(1), 250, 180, 94, 0, 1, 0); g.restore(); g.globalAlpha = cer; } ftPiece(g, HOJA, ...CE(0), 256, 120, 0, 0, 1, 0); g.restore(); } g.globalAlpha = 1; } }
      for (let i = 0; i < (low ? 4 : 9); i++) { const c = [[1600, 700], [1600, 1600], [2480, 730]][i % 3], w = 0.35 + srnd(i, 941) * 0.25, R = 150 + srnd(i, 942) * 170, a = t * w + i * 2.1, x = c[0] + Math.cos(a) * R * 1.3, y = c[1] + Math.sin(a) * R, d = Math.atan2(Math.cos(a) * R, -Math.sin(a) * R * 1.3); if (!cdSee(x, y, 60)) continue; g.globalAlpha = 0.24; g.drawImage(cdSoft('10,24,20'), x + 26, y + 40, 34, 22); g.globalAlpha = 1; paloma(g, x, y, d, 0.24, t, i); }
      mpNubes(g, t, low ? 3 : 7, 16, 0.42, 951); if (!low) ftDrift(g, 22, 961, 14, 16, (x, y, i) => efHojilla(g, x, y, 12, i, 5, ['#ffd98a', '#ffffff', '#dfe9c4'][i % 3], t, 0.9));
    },
  };
}
{
  const HOJA = 'duat-piezas', GENTE = [[0, 22, [[1560, 1480], [1540, 1760], [1590, 1960]]], [1, 24, [[2170, 760], [2420, 770], [2640, 790], [2800, 790]]], [0, 18, [[2240, 830], [2450, 815], [2610, 830]]], [1, 26, [[1960, 900], [1970, 1160], [1955, 1420], [1965, 1700]]], [2, 13, [[1240, 1980], [1250, 2240], [1235, 2500]]], [2, 12, [[260, 2215], [440, 2215], [560, 2215]]], [2, 14, [[660, 2445], [860, 2445], [1040, 2445]]], [0, 20, [[470, 1130], [475, 1280], [660, 1290], [900, 1290]]], [1, 24, [[2000, 2380], [2290, 2400], [2540, 2560], [2560, 2820]]], [6, 26, [[1330, 900], [1330, 1130], [1310, 700]]], [6, 24, [[2000, 1500], [2300, 1490], [2700, 1520]]], [6, 22, [[1150, 2680], [900, 2730], [600, 2720]]]];
  FT.duat = {
    bg: '#8a6054', solo: true, copa: { p: [HOJA, s => mpCel(4 + s % 2)] },
    ground(g, t, low) {
      const D = FT_DATA.duat; g.globalCompositeOperation = 'screen';
      if (cdSee(2315, 1790, 130)) { const b = Math.max(0, Math.sin(t * 5.2)) ** 6 + 0.7 * Math.max(0, Math.sin(t * 5.2 - 0.9)) ** 6, r = 60 + 34 * b; g.globalAlpha = 0.3 + 0.55 * Math.min(1, b); g.drawImage(cdSoft('255,60,90'), 2315 - r, 1790 - r, r * 2, r * 2); }   // el corazón late en su platillo
      if (cdSee(2565, 1940, 480)) for (let i = 0; i < (low ? 10 : 34); i++) { const w = Math.max(0, Math.sin(t * (0.8 + srnd(i, 971)) + i * 2.7)) ** 6, r = 7 + 9 * w; g.globalAlpha = w; g.drawImage(cdSoft('255,236,180'), 2210 + srnd(i, 972) * 710 - r, 1870 + srnd(i, 973) * 300 - r, r * 2, r * 2); }   // estrellas del suelo del juicio
      if (cdSee(D.ojo[0], D.ojo[1], 150)) { const w = 0.5 + 0.5 * Math.sin(t * 1.4); g.globalAlpha = 0.3 + 0.4 * w; g.drawImage(cdSoft('90,255,232'), D.ojo[0] - 50, D.ojo[1] - 50, 100, 100); }
      for (let i = 0; i < (low ? 8 : 26); i++) { const u = (t * 0.013 + i / 26) % 1, y = u * 3300 - 50, an = y > 900 && y < 2300 ? 232 : 90, x = 1600 + (i % 2 ? 1 : -1) * (an - srnd(i, 981) * 40) + Math.sin(t * 0.5 + i) * 12; if (!cdSee(x, y, 30)) continue; const r = 12 + 5 * Math.sin(t * 2 + i); g.globalAlpha = 0.75; g.drawImage(cdSoft(i % 3 ? '150,255,236' : '255,224,150'), x - r, y - r, r * 2, r * 2); }   // las almas bajan por el río
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; for (const [i, [q, v, P]] of GENTE.entries()) ftWalker(g, HOJA, ...mpCel(q), 250, ftWalk(P, t + i * 7, v), t, q === 6 ? 0.2 : 0.42, q === 6 ? 0.2 : 1.1, i);
    },
    air(g, t, low) {
      const [bx, by] = FT_DATA.duat.barca;
      if (cdSee(bx, by, 260)) { g.save(); g.translate(bx, by); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.34 + 0.08 * Math.sin(t * 1.8); g.drawImage(cdSoft('255,190,80'), -210, -210, 420, 420); if (!low) { const S = cdSoft('255,214,130'); for (let i = 0; i < 12; i++) { g.save(); g.rotate(t * 0.12 + i * TAU / 12); g.globalAlpha = 0.16 + 0.1 * Math.sin(t * 1.3 + i * 1.9); g.drawImage(S, 40, -13, 150 + 30 * (i % 2), 26); g.restore(); } } g.restore(); g.globalAlpha = 1; }   // el sol de la barca
      for (let i = 0; i < (low ? 2 : 5); i++) { const c = [[1600, 700, 420, 260], [2560, 800, 420, 330], [640, 620, 420, 330], [1600, 2500, 460, 300], [620, 2300, 400, 260]][i]; mpVuela(g, HOJA, mpCel(i % 3 === 2 || i === 4 ? 3 : 7), ...mpOcho(t, ...c, 0.13 + 0.02 * i, i), i % 3 === 2 || i === 4 ? 0.62 : 0.46, t, i, 80, 6); }
      if (!low) { ftFog(g, t, 0, 0, 3200, 3200, '214,160,150', 0.12, 12, 995); ftDrift(g, 26, 991, 46, 9, (x, y, i) => { const r = 3 + (i % 3) * 1.6; g.globalAlpha = 0.5; g.drawImage(cdSoft('255,226,178'), x - r * 3, y - r, r * 6, r * 2); }); g.globalAlpha = 1; }
    },
  };
}
{
  const HOJA = 'maravillas-piezas', CORRE = [[2640, 1830], [2380, 1960], [1960, 1900], [1500, 1880], [1080, 1960], [960, 1700], [700, 1560], [560, 1440]], GENTE = [[1, 20, [[2300, 640], [2300, 820], [2420, 860], [2560, 860]]], [1, 20, [[2660, 480], [2660, 700], [2560, 840]]], [1, 24, [[1600, 520], [1750, 700], [1980, 640], [1760, 440]]], [2, 16, [[1420, 2720], [1590, 2760], [1780, 2660]]], [2, 14, [[1700, 2560], [1470, 2590], [1400, 2740]]], [1, 18, [[1260, 760], [1240, 420], [1500, 480]]], [2, 15, [[960, 2420], [980, 2620], [900, 2790]]], [1, 20, [[2020, 1580], [2180, 1700], [2470, 1700]]]];
  const GATO = [[1980, 860], [1120, 1500], [2180, 2020], [1280, 2380], [2960, 1500]], CORA = simplCora();
  function simplCora() { const p = new Path2D(); for (let i = 0; i < 40; i++) { const a = i * TAU / 40, x = Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15; i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p; }
  FT.maravillas = {
    bg: '#4a3a78', solo: true, copa: { a: [HOJA, s => mpCel(6 + s % 2)], b: [HOJA, s => mpCel(8 + s % 2)], m: [HOJA, s => mpCel(10 + s % 2)] },
    ground(g, t, low) {
      const D = FT_DATA.maravillas, [mx, my, mr] = D.madr, [rx, ry] = D.reloj;
      if (cdSee(rx, ry, 150)) for (const [L, w, a] of [[52, 7, t * 0.35], [80, 4.6, t * 4.2], [88, 1.8, Math.floor(t * 2) * TAU / 30 + 0.05 * Math.sin(t * 40) * Math.max(0, 1 - (t * 2 % 1) * 4)]]) { g.save(); g.translate(rx, ry); for (const s of [1, 0]) { g.save(); g.translate(s * 4, s * 6); g.rotate(a); g.fillStyle = s ? 'rgba(60,20,50,.25)' : w < 3 ? '#d8264a' : '#2a1c33'; g.beginPath(); g.moveTo(-w / 2, 14); g.lineTo(-w * 0.7, -L * 0.7); g.lineTo(0, -L); g.lineTo(w * 0.7, -L * 0.7); g.lineTo(w / 2, 14); g.closePath(); g.fill(); g.restore(); } g.fillStyle = '#eeb848'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); g.restore(); }   // al conejo se le hace tarde: las agujas van aceleradas
      if (cdSee(mx, my, mr)) { g.save(); g.beginPath(); g.arc(mx, my, mr - 4, 0, TAU); g.clip(); for (let i = 0; i < (low ? 5 : 12); i++) { const u = (t * 0.07 + i / 12) % 1, d = mr * (1 - u) ** 1.25, a = i * 2.4 + u * 6 + t * 0.2, s = (1 - u) * 0.95 + 0.05; g.save(); g.translate(mx + Math.cos(a) * d, my + Math.sin(a) * d); g.rotate(a * 2 + t); g.scale(s, s); g.globalAlpha = Math.min(1, u * 8) * (1 - u * 0.6); const k = i % 4;   // cosas que caen dando vueltas
        if (k === 0) { g.fillStyle = '#fbf3ee'; g.beginPath(); g.roundRect(-15, -21, 30, 42, 4); g.fill(); g.fillStyle = '#d8264a'; g.scale(8, 8); g.fill(CORA); } else if (k === 1) { g.fillStyle = '#eeb848'; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.fillStyle = '#fff6ea'; g.beginPath(); g.arc(0, 0, 13.4, 0, TAU); g.fill(); g.strokeStyle = '#2a1c33'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 0); g.lineTo(6, 3); g.stroke(); } else if (k === 2) { g.fillStyle = '#5a2a86'; g.beginPath(); g.roundRect(-16, -20, 32, 40, 3); g.fill(); g.fillStyle = '#fbf3ee'; g.fillRect(-12, -17, 11, 34); g.fillRect(1, -17, 11, 34); } else { g.fillStyle = '#ff9ac8'; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); g.strokeStyle = '#ff9ac8'; g.lineWidth = 4; g.beginPath(); g.arc(17, 0, 7, -1.5, 1.5); g.stroke(); g.fillStyle = '#a8562a'; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); }
        g.restore(); } g.globalAlpha = 1; g.restore(); }
      for (const [i, [q, v, P]] of GENTE.entries()) ftWalker(g, HOJA, ...mpCel(q), 250, ftWalk(P, t + i * 7, v), t, q === 2 ? 0.4 : 0.44, 1.2, i);
      { const u = (t * 0.052) % 1.5; if (u < 1) { const n = CORRE.length - 1, q = u * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = CORRE[i], b = CORRE[i + 1], s = f * f * (3 - 2 * f); ftWalker(g, HOJA, ...mpCel(0), 250, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * s, Math.atan2((b[1] - a[1]) * 6 * f * (1 - f), b[0] - a[0]), true], t * 1.7, 0.42, 4, 1); } }   // el conejo corre de la madriguera a su casa
      const [hx, hy] = D.oruga; if (!low && cdSee(hx, hy, 200)) for (let i = 0; i < 6; i++) { const u = (t * 0.12 + i / 6) % 1, r = 16 + u * 34, x = hx - 30 + Math.sin(u * 4 + i) * 22, y = hy - 60 - u * 130; g.save(); g.globalAlpha = Math.sin(Math.PI * u) * 0.75; g.strokeStyle = ['#ffb0dc', '#b8f0ff', '#e0c0ff'][i % 3]; g.lineWidth = 7 * (1 - u) + 2.5; g.translate(x, y); g.scale(1, 0.86); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore(); }   // aros de humo de la oruga
    },
    air(g, t, low) {
      const T = 9, n = Math.floor(t / T), f = (t % T) / T, [gx, gy] = GATO[n % GATO.length];   // el gato aparece y se borra: lo último que queda es la sonrisa
      if (cdSee(gx, gy, 150)) { const cu = Math.max(0, Math.min(1, (f - 0.12) * 6)) * Math.max(0, Math.min(1, (0.62 - f) * 6)), so = Math.max(0, Math.min(1, f * 9)) * Math.max(0, Math.min(1, (0.97 - f) * 7)), cer = Math.hypot(me.x - gx, me.y - gy) < 110 ? 0.45 : 1; g.globalAlpha = 0.3 * cu * cer; g.drawImage(cdSoft('20,8,40'), gx - 70, gy - 10, 150, 90); g.globalAlpha = cu * cer; ftPiece(g, HOJA, ...mpCel(3), 256, 256, gx, gy + Math.sin(t * 2) * 5, 0.8, 0.12 * Math.sin(t * 1.3)); g.globalAlpha = so * (1 - cu * 0.999) * cer; ftPiece(g, HOJA, ...mpCel(4), 256, 256, gx + 46, gy + Math.sin(t * 2) * 5, 0.42 + 0.04 * Math.sin(t * 3), 0.12 * Math.sin(t * 1.3)); g.globalAlpha = 1; }
      for (let i = 0; i < (low ? 3 : 8); i++) mpVuela(g, HOJA, mpCel(5), ...mpOcho(t, 500 + srnd(i, 1001) * 2300, 500 + srnd(i, 1002) * 2300, 160 + srnd(i, 1003) * 140, 90 + srnd(i, 1004) * 70, 0.24 + srnd(i, 1005) * 0.1, i), 0.24, t, i, 34, 13);
      ftSmoke(g, 1694, 1176, t, '255,240,250', 0.9, 0.2); if (!low) { ftDrift(g, 26, 1011, 12, 20, (x, y, i) => efHojilla(g, x, y, 11, i, 5, ['#ff9ac8', '#ffffff', '#d8264a', '#c9a8ff'][i % 4], t, 0.9)); }
      g.globalAlpha = 1;
    },
  };
}
{
  const HOJA = 'atlantida-piezas', GUARDIA = [[[600, 900], [470, 700], [680, 480]], [[1240, 960], [1180, 1160], [1040, 1250]], [[1620, 1180], [1700, 900], [1540, 760]], [[1540, 1760], [1760, 1720], [1960, 1500]]], CANG = [[[1940, 2420], [2010, 2500], [1880, 2540]], [[2860, 2540], [2980, 2600], [2900, 2700]], [[260, 2160], [340, 2240], [230, 2300]], [[1760, 420], [1860, 340], [1760, 260]]];
  const FOSA = [[3260, 880], [2960, 980], [2620, 1190], [2380, 1560], [2060, 1960], [1660, 2130], [1240, 2060], [860, 2130], [560, 2420], [420, 2840], [330, 3240]];
  const enFosa = u => { u = ((u % 1) + 1) % 1; const q = u * (FOSA.length - 1), i = Math.min(FOSA.length - 2, Math.floor(q)), f = q - i, c = k => FOSA[Math.max(0, Math.min(FOSA.length - 1, k))], h = d => { const [a, b, e, g] = [c(i - 1)[d], c(i)[d], c(i + 1)[d], c(i + 2)[d]]; return 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - g) * f * f + (3 * b - a - 3 * e + g) * f * f * f); }; return [h(0), h(1)]; };
  FT.atlantida = {
    bg: '#1c5a70', solo: true, copa: { k: [HOJA, s => mpCel(6 + s % 2), 0.9] },
    ground(g, t, low) {
      const D = FT_DATA.atlantida;
      for (let i = 0; i < (low ? 2 : 5); i++) { const d = i % 2 ? -1 : 1, u = d * t * 0.012 + i * 0.21, [x, y] = enFosa(u), [x2, y2] = enFosa(u + d * 0.004), s = i % 2 ? 0.34 : 0.46; if (!cdSee(x, y, 130)) continue; const a = Math.atan2(y2 - y, x2 - x), z = 26 * Math.sin(t * 0.4 + i); g.save(); g.globalAlpha = 0.72; g.drawImage(cdSoft('120,255,225'), x + Math.cos(a) * 42 * s * 2 - 46, y + z + Math.sin(a) * 42 * s * 2 - 46, 92, 92); g.restore(); ftPiece(g, HOJA, ...mpCel(8), 256, 256, x, y + z, s, a + 0.08 * Math.sin(t * 4 + i)); }   // rapes con su farolillo, allá abajo
      for (const [i, P] of GUARDIA.entries()) ftWalker(g, HOJA, ...mpCel(5), 250, ftWalk(P, t + i * 9, 24), t, 0.5, 0.6, i);
      for (const [i, P] of CANG.entries()) ftWalker(g, HOJA, ...mpCel(9), 250, ftWalk(P, t * (Math.sin(t * 0.3 + i) > 0 ? 1 : 1) + i * 5, 15), t * 2, 0.24, 0.8, i);
      const [px, py] = D.perla; if (cdSee(px, py, 200)) { const k = 0.5 + 0.5 * Math.sin(t * 1.3); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.3 + 0.35 * k; g.drawImage(cdSoft('255,220,250'), px - 150, py - 150, 300, 300); g.restore(); }
      for (const [i, [x, y]] of D.humo.entries()) if (i < (low ? 2 : 7) && cdSee(x, y, 200)) { ftSmoke(g, x + 4, y - 10, t + i * 1.7, '26,30,38', i ? 0.62 : 1, i * 0.37); }
    },
    air(g, t, low) {
      const cerca = (x, y, r) => Math.hypot(me.x - x, me.y - y) < r ? 0.4 : 1;
      for (let b = 0; b < (low ? 4 : 9); b++) {   // bancos de peces que giran juntos
        const o = mpOcho(t, 380 + srnd(b, 1101) * 2440, 380 + srnd(b, 1102) * 2440, 230 + srnd(b, 1103) * 200, 130 + srnd(b, 1104) * 120, 0.1 + srnd(b, 1105) * 0.06, b); if (!cdSee(o[0], o[1], 200)) continue; const c = [0, 1, 11][b % 3], n = low ? 5 : 10; g.globalAlpha = cerca(o[0], o[1], 120);
        for (const s of [1, 0]) for (let i = 0; i < n; i++) { const a = i * 2.4, d = 14 + 13 * Math.sqrt(i) * (1 + 0.2 * Math.sin(t + i)), x = o[0] + Math.cos(a) * d * 1.3, y = o[1] + Math.sin(a) * d + 5 * Math.sin(t * 1.7 + i); if (s) { g.save(); g.globalAlpha *= 0.3; g.drawImage(cdSoft('6,30,44'), x + 14 - 17, y + 24 - 10, 34, 20); g.restore(); } else ftPiece(g, HOJA, ...mpCel(c), 256, 256, x, y, 0.2 + 0.035 * srnd(i, b + 5), o[2] + 0.22 * Math.sin(t * 9 + i * 2)); }
        g.globalAlpha = 1; }
      const nada = (cel, x, y, a, k, al) => { if (!cdSee(x, y, 200)) return; const f = cerca(x, y, 110 * k + 50); g.globalAlpha = 0.26 * f; g.drawImage(cdSoft('6,30,44'), x + al * 0.5 - 105 * k, y + al - 90 * k, 210 * k, 180 * k); g.globalAlpha = f; const s = 1 + 0.035 * Math.sin(t * 2 + x * 0.01); g.save(); g.translate(x, y); g.rotate(a); g.scale(1, s); ftPiece(g, HOJA, ...mpCel(cel), 256, 256, 0, 0, k, 0); g.restore(); g.globalAlpha = 1; };
      for (let i = 0; i < 3; i++) nada(2, ...mpOcho(t, [760, 2300, 1900][i], [1700, 760, 2700][i], 420, 210, 0.055, i * 2), 0.52, 50);
      for (let i = 0; i < 2; i++) nada(3, ...mpOcho(t, [1700, 1900][i], [1000, 2400][i], 900, 420, 0.045, i * 3 + 1), 0.8, 80);
      { const u = (t * 0.011) % 1.4; if (u < 1) nada(10, -300 + u * 3800, 2700 - u * 2300 + 120 * Math.sin(u * 7), -0.52 + 0.1 * Math.cos(u * 7), 1.5, 150); }   // una ballena joven cruza el mapa de vez en cuando
      for (let i = 0; i < (low ? 4 : 11); i++) { const x = 300 + srnd(i, 1111) * 2600 + 60 * Math.sin(t * 0.13 + i), y = 300 + srnd(i, 1112) * 2600 + 50 * Math.cos(t * 0.11 + i * 2), p = Math.sin(t * 1.6 + i * 1.9), k = 0.34 + 0.1 * srnd(i, 1113); if (!cdSee(x, y, 90)) continue; const f = cerca(x, y, 70); g.globalAlpha = 0.5 * f; g.drawImage(cdSoft('255,130,220'), x - 46, y - 46, 92, 92); g.globalAlpha = 0.92 * f; ftPiece(g, HOJA, ...mpCel(4), 256, 256, x, y, k * (1 + 0.09 * p), t * 0.08 + i); g.globalAlpha = 1; }
      // burbujas que suben y rayos de luz que se mecen desde la superficie
      ftDrift(g, low ? 16 : 44, 1121, 8, 34, (x, y, i) => { const r = 2.4 + (i % 5) * 1.3; g.globalAlpha = 0.6; g.strokeStyle = '#d8fff8'; g.lineWidth = 1.1; g.beginPath(); g.arc(x + 6 * Math.sin(t * 2 + i), y, r, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 6 * Math.sin(t * 2 + i) - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU); g.fill(); });
      if (!low) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const x = srnd(i, 1131) * 3200 + 40 * Math.sin(t * 0.2 + i), y = srnd(i, 1132) * 3200; if (!cdSee(x, y, 420)) continue; g.save(); g.translate(x, y); g.rotate(-0.65); g.globalAlpha = 0.1 + 0.07 * Math.sin(t * 0.6 + i * 1.7); g.drawImage(cdSoft('170,255,240'), -60 - 20 * Math.sin(t * 0.4 + i), -420, 120, 840); g.restore(); } g.restore(); }
      g.globalAlpha = 1;
    },
  };
}
{
  const HOJA = 'bifrost-piezas', AND = [[1, 22, [[1500, 1660], [1900, 1180], [2300, 950]]], [1, 20, [[500, 1000], [620, 930], [860, 1090]]], [1, 20, [[2600, 640], [2520, 520], [2620, 400]]], [2, 17, [[560, 2760], [620, 2540], [540, 2480]]], [2, 15, [[330, 2700], [360, 2900], [300, 2960]]], [3, 19, [[1500, 2520], [1540, 2640], [1440, 2720]]], [3, 17, [[1600, 2860], [1720, 2840], [1640, 2780]]], [8, 13, [[2440, 2480], [2560, 2500], [2700, 2470]]], [8, 12, [[2480, 2820], [2700, 2860], [2800, 2660]]], [9, 14, [[380, 600], [300, 760], [420, 780]]], [9, 13, [[1280, 2740], [1220, 2830], [1380, 2800]]]];
  const AR_COL = ['255,150,170', '255,214,150', '255,250,200', '180,255,210', '170,230,255', '180,190,255', '226,180,255'];
  const enVia = (P, u) => { const q = Math.max(0, Math.min(0.9999, u)) * (P.length - 1), i = Math.floor(q), f = q - i, a = P[i], b = P[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  let NEB = null;
  function nebulosa() {   // espacio pintado una vez: nubes de color y polvo de estrellas; se mueve más despacio que el mapa
    if (NEB) return NEB; const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#0c0a26'; g.fillRect(0, 0, S, S);
    const pon = (x, y, r, col, al) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx + r < 0 || x + dx - r > S || y + dy + r < 0 || y + dy - r > S) continue; g.globalAlpha = al; g.drawImage(cdSoft(col), x + dx - r, y + dy - r, r * 2, r * 2); } };
    g.globalCompositeOperation = 'screen'; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, k = srnd(i, 1201), x = S / 2 + Math.cos(a * 1.0) * 330 + (srnd(i, 1202) - 0.5) * 260, y = S / 2 + Math.sin(a * 2.0) * 260 + (srnd(i, 1203) - 0.5) * 260; pon(x, y, 60 + k * 130, ['74,40,150', '30,80,170', '150,40,130', '20,120,140', '90,60,190'][i % 5], 0.26 + 0.2 * srnd(i, 1204)); }
    for (let i = 0; i < 900; i++) { const x = srnd(i, 1211) * S, y = srnd(i, 1212) * S, k = srnd(i, 1213) ** 5; g.globalAlpha = 0.35 + 0.6 * srnd(i, 1214); g.fillStyle = ['#ffffff', '#cfe4ff', '#ffe6c4', '#e6ccff'][i % 4]; g.beginPath(); g.arc(x, y, 0.5 + k * 1.5, 0, TAU); g.fill(); if (k > 0.4) pon(x, y, 9 + 14 * k, '190,215,255', 0.7); }
    g.globalAlpha = 1; return NEB = c;
  }
  FT.bifrost = {
    bg: '#0c0a26', solo: true, copa: { o: [HOJA, s => mpCel(6 + s % 2)] },
    bajo(g, cx, cy, t, low) {
      const N = nebulosa(), S = 1300, x0 = -(((cx * 0.22 + t * 3) % S) + S) % S, y0 = -(((cy * 0.22) % S) + S) % S; g.save(); g.globalAlpha = 1; for (let x = x0; x < VW; x += S) for (let y = y0; y < VH; y += S) g.drawImage(N, x, y, S + 1, S + 1);
      const M = (px, py, r, f, a, b, an) => { const x = px - cx * f, y = py - cy * f; if (x < -r * 2 || y < -r * 2 || x > VW + r * 2 || y > VH + r * 2) return; const q = g.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r); q.addColorStop(0, a); q.addColorStop(0.62, b); q.addColorStop(1, '#0a0820'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 0.4; g.drawImage(cdSoft(an), x - r * 1.5, y - r * 1.5, r * 3, r * 3); g.globalAlpha = 1; };
      M(820, 760, 120, 0.4, '#ffd9a8', '#b0587a', '255,170,190'); M(1500, 560, 64, 0.34, '#c8f4ff', '#3a78b8', '140,210,255');   // mundos lejanos
      if (!low) for (let i = 0; i < 26; i++) { const f = 0.5 + 0.25 * srnd(i, 1221), x = ((srnd(i, 1222) * 2400 - cx * f) % (VW + 200) + VW + 200) % (VW + 200) - 100, y = ((srnd(i, 1223) * 2400 - cy * f) % (VH + 200) + VH + 200) % (VH + 200) - 100, k = 0.5 + 0.5 * Math.sin(t * (1 + srnd(i, 1224)) + i); g.globalAlpha = 0.35 + 0.6 * k; g.drawImage(cdSoft('220,235,255'), x - 7, y - 7, 14, 14); g.fillStyle = '#fff'; g.fillRect(x - 0.7, y - 5 * k, 1.4, 10 * k); g.fillRect(x - 5 * k, y - 0.7, 10 * k, 1.4); }
      { const u = (t * 0.09) % 1, n = Math.floor(t * 0.09); if (u < 0.12) { const x = srnd(n, 1231) * VW, y = srnd(n, 1232) * VH * 0.6, d = u / 0.12 * 520; g.globalAlpha = Math.sin(u / 0.12 * Math.PI); g.lineCap = 'round'; for (const [w, L] of [[3, 60], [1.4, 160]]) { g.strokeStyle = '#eaf4ff'; g.lineWidth = w; g.beginPath(); g.moveTo(x + d, y + d * 0.42); g.lineTo(x + d - L, y + (d - L) * 0.42); g.stroke(); } } }
      g.restore();
    },
    ground(g, t, low) {
      const D = FT_DATA.bifrost;
      g.save(); g.globalCompositeOperation = 'screen'; for (const [n, [w, P]] of D.arco.entries()) {   // la luz corre por el arcoíris, cada color a su paso
        let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const m = Math.round(L / (low ? 300 : 130)); for (let i = 0; i < m; i++) { const u = (t * 90 / L * (0.8 + 0.5 * srnd(i, n + 1241)) + srnd(i, n + 1242)) % 1, c = Math.floor(srnd(i, n + 1243) * 7), [x, y, a] = enVia(P, u), o = (c - 3) * w / 7, X = x - Math.sin(a) * o, Y = y + Math.cos(a) * o; if (!cdSee(X, Y, 60)) continue; g.save(); g.translate(X, Y); g.rotate(a); g.globalAlpha = 0.85 * Math.sin(Math.PI * u) ** 0.4; g.drawImage(cdSoft(AR_COL[c]), -46, -w / 11, 92, w / 5.5); g.globalAlpha *= 0.9; g.drawImage(cdSoft('255,255,255'), 14, -5, 26, 10); g.restore(); } }
      const [ox, oy] = D.orbe; if (cdSee(ox, oy, 300)) { const k = 0.5 + 0.5 * Math.sin(t * 1.7); g.globalAlpha = 0.45 + 0.3 * k; g.drawImage(cdSoft('140,215,255'), ox - 130, oy - 130, 260, 260); }
      const [ax, ay] = D.arbol; if (cdSee(ax, ay, 420)) for (let i = 0; i < (low ? 8 : 22); i++) { const u = (t * 0.13 + srnd(i, 1251)) % 1, a = i * 2.4 + u * 1.2, d = 330 * (1 - u) + 20; g.globalAlpha = Math.sin(Math.PI * u) * 0.85; g.drawImage(cdSoft('130,255,190'), ax + Math.cos(a) * d - 8, ay + Math.sin(a) * d - 8, 16, 16); }   // savia de luz que sube por las raíces
      g.restore(); g.globalAlpha = 1;
      for (const [i, [q, v, P]] of AND.entries()) ftWalker(g, HOJA, ...mpCel(q), 250, ftWalk(P, t + i * 6, v), t, [0, 0.46, 0.4, 0.44, 0, 0, 0, 0, 0.62, 0.42][q], 1.1, i);
      { const P = [[2380, 1500], [2480, 1450], [2560, 1420], [2680, 1450], [2760, 1540], [2740, 1660], [2620, 1740], [2470, 1700]], u = t * 0.9 % 8, i = Math.floor(u), f = Math.min(1, (u - i) * 1.7), a = P[i], b = P[(i + 1) % 8]; ftWalker(g, HOJA, ...mpCel(5), 250, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0]), f < 1], t * 2, 0.3, 3, 2); }   // la ardilla mensajera no para
      { const u = (t * 0.075) % 1.7; if (u < 1) { const via = D.arco[0][1], [x, y, a] = enVia(via, 1 - u), k = Math.sin(t * 16); if (cdSee(x, y, 200)) { g.globalAlpha = Math.min(1, u * 12, (1 - u) * 12); g.save(); g.globalAlpha *= 0.4; g.drawImage(cdSoft('10,8,30'), x - 60 + 12, y - 40 + 18, 130, 90); g.restore(); if (!low) for (let i = 1; i < 6; i++) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= 0.5 * (1 - i / 6); g.drawImage(cdSoft(AR_COL[i]), x + Math.cos(a) * i * 26 - 34, y + Math.sin(a) * i * 26 - 34, 68, 68); g.restore(); } ftPiece(g, HOJA, ...mpCel(10), 256, 256, x, y, 0.62 + 0.012 * k, a + Math.PI + 0.025 * Math.sin(t * 8)); g.globalAlpha = 1; } } }   // el caballo de ocho patas galopa por la calzada
      for (const [i, [x, y]] of D.humo.entries()) ftSmoke(g, x, y, t + i, '60,46,58', 0.9, i * 0.4);
    },
    air(g, t, low) {
      const [bx, by] = FT_DATA.bifrost.boca, T = t % 11; if (T < 2.6 && cdSee(bx + 200, by - 200, 700)) {   // cada tanto se abre el puente y dispara su haz al vacío
        const k = Math.min(1, T * 2.4) * Math.min(1, (2.6 - T) * 2); g.save(); g.translate(bx, by); g.rotate(-Math.PI / 4); g.globalCompositeOperation = 'screen'; for (let c = 0; c < 7; c++) { const o = (c - 3) * 11 * k; g.globalAlpha = 0.8 * k; g.drawImage(cdSoft(AR_COL[c]), -60, o - 15, 1100 * Math.min(1, T * 1.8), 30 + 7 * Math.sin(t * 18 + c * 2)); } g.globalAlpha = k; g.drawImage(cdSoft('255,255,255'), -70, -70, 140, 140); g.drawImage(cdSoft('255,255,255'), -40, -13, 900 * Math.min(1, T * 1.8), 26); g.restore(); g.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) mpVuela(g, HOJA, mpCel(0), ...mpOcho(t, [900, 2200, 1500][i], [1300, 900, 2200][i], 620, 330, 0.09, i * 2), 0.62, t, i, 90, 5);
      for (let i = 0; i < (low ? 2 : 6); i++) mpVuela(g, HOJA, mpCel(4), ...mpOcho(t, 500 + srnd(i, 1261) * 2200, 500 + srnd(i, 1262) * 2200, 300 + srnd(i, 1263) * 200, 170, 0.15, i), 0.34, t, i, 60, 9);
      ftDrift(g, low ? 10 : 24, 1271, 9, 18, (x, y, i) => { g.globalAlpha = 0.7; const s = 5 + (i % 4) * 2; g.drawImage(cdSoft(AR_COL[i % 7]), x - s, y - s, s * 2, s * 2); });
      if (!low) ftFog(g, t, 2140, 2240, 3060, 3040, '236,248,255', 0.24, 8, 1281); g.globalAlpha = 1;
    },
  };
}
{
  const HOJA = 'nautilus-piezas', TRIP = [[0, 24, [[820, 1100], [820, 1620], [1010, 1880]]], [0, 22, [[1330, 1200], [1900, 1180], [2060, 1120]]], [0, 23, [[2740, 1080], [2760, 1500], [2740, 2060]]], [0, 21, [[2330, 1980], [2300, 2420], [2560, 2420]]], [0, 20, [[2420, 1150], [2600, 1200], [2560, 900]]], [1, 17, [[430, 1500], [520, 1600], [430, 1720]]], [1, 16, [[1060, 1060], [780, 1100], [1000, 900]]], [1, 18, [[1330, 1600], [1430, 1820], [1580, 1860]]], [1, 17, [[1800, 2420], [1760, 2700], [1560, 2540]]]];
  const ENG = [[760, 780, 74, 1], [1130, 2420, 84, 1], [720, 2420, 60, -1]], TAN = [[1640, 2260, 92], [1930, 2190, 74], [1700, 2600, 78], [2310, 1826, 42], [2480, 1826, 42]];
  FT.nautilus = {
    bg: '#062a3c', solo: true, copa: { k: [HOJA, s => mpCel(6 + s % 2)] },
    bajo(g, cx, cy, t, low) {   // el abismo: el submarino navega y todo pasa hacia atrás
      g.save(); const q = g.createLinearGradient(0, 0, VW * 0.4, VH); q.addColorStop(0, '#0d5470'); q.addColorStop(0.55, '#083c56'); q.addColorStop(1, '#04202f'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
      const pasa = (i, s, f, v, m) => { const W = VW + m * 2, H = VH + m * 2; return [((srnd(i, s) * W - cx * f - t * v) % W + W) % W - m, ((srnd(i, s + 1) * H * 1.7 - cy * f) % H + H) % H - m]; };
      for (let i = 0; i < 9; i++) { const [x, y] = pasa(i, 1301, 0.3, 14, 420), r = 240 + 170 * srnd(i, 1303); g.globalAlpha = 0.34; g.drawImage(cdSoft(['30,130,150', '4,24,40', '50,90,170'][i % 3]), x - r, y - r * 0.7, r * 2, r * 1.4); }
      const cosa = (cel, i, s, f, v, k, al, giro) => { const [x, y] = pasa(i, s, f, v, 150); g.globalAlpha = al; ftPiece(g, HOJA, ...mpCel(cel), 256, 256, x, y + 12 * Math.sin(t * 0.8 + i), k * (1 + 0.04 * Math.sin(t * 4 + i)), giro + 0.12 * Math.sin(t * 1.3 + i * 2)); };
      for (let i = 0; i < (low ? 5 : 14); i++) cosa(2 + i % 2, i, 1311, 0.45, 40 + i * 4, 0.2, 0.5, Math.PI); for (let i = 0; i < (low ? 2 : 6); i++) cosa(9, i, 1321, 0.6, 18, 0.34 + 0.2 * srnd(i, 1323), 0.8, t * 0.1 + i); for (let i = 0; i < 2; i++) cosa(8, i, 1331, 0.7, 30, 0.7, 0.9, Math.PI); for (let i = 0; i < 2; i++) cosa(4, i, 1341, 0.8, -36, 0.8, 0.95, 0); if (!low) for (let i = 0; i < 3; i++) cosa(10, i, 1351, 0.8, -90, 0.5, 0.9, 0);
      for (let i = 0; i < (low ? 14 : 40); i++) { const [x, y] = pasa(i, 1361, 0.9, 70 + 50 * srnd(i, 1363), 20), r = 1.5 + 4 * srnd(i, 1364); g.globalAlpha = 0.5; g.strokeStyle = '#a8ecf4'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = 0.7; g.fillStyle = '#fff'; g.fillRect(x - r * 0.5, y - r * 0.5, 1.2, 1.2); }
      g.restore();
    },
    ground(g, t, low) {
      const D = FT_DATA.nautilus;
      for (const [x, y, r, s] of ENG) if (cdSee(x, y, r + 20)) { g.globalAlpha = 0.45; g.drawImage(cdSoft('4,8,12'), x - r * 1.1 + 6, y - r * 1.1 + 9, r * 2.3, r * 2.3); g.globalAlpha = 1; ftPiece(g, HOJA, ...mpCel(5), 256, 256, x, y, r / 101, s * t * 40 / r); }
      g.save(); g.globalCompositeOperation = 'screen'; for (const [x, y] of [[940, 1300], [940, 1900]]) if (cdSee(x, y, 330)) for (let i = 0; i < (low ? 3 : 8); i++) { const u = (t * 0.25 + srnd(i, 1371)) % 1, X = x - 220 + 440 * srnd(i, y), Y = y - 100 + 200 * srnd(i, y + 1), r = 34 + 50 * u; g.globalAlpha = 0.34 * Math.sin(Math.PI * u); g.drawImage(cdSoft('255,130,50'), X - r, Y - r, r * 2, r * 2); }   // el fuego respira bajo las rejillas
      for (const [i, y] of [1500, 1700].entries()) if (cdSee(1130, y, 160)) { const k = 0.6 + 0.25 * Math.sin(t * 11 + i) + 0.15 * Math.sin(t * 23); g.globalAlpha = 0.6 * k; g.drawImage(cdSoft('255,140,50'), 1040, y - 70, 150, 140); } g.restore(); g.globalAlpha = 1;
      { const x = 1840, y = 1590; if (cdSee(x, y, 200)) { g.save(); g.beginPath(); g.arc(x, y, 150, 0, TAU); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4) % 1, r = 62 + 92 * u; g.globalAlpha = 0.4 * Math.sin(Math.PI * u); g.strokeStyle = '#d8fffa'; g.lineWidth = 3 * (1 - u) + 0.8; for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + i; g.beginPath(); g.ellipse(x, y, r, r * 0.97, a, 0, 0.8 + 0.2 * Math.sin(t + k)); g.stroke(); } } g.restore(); g.globalAlpha = 1; } }
      for (const [j, [x, y, r]] of TAN.entries()) if (cdSee(x, y, r + 20)) for (let i = 0; i < (r > 50 ? 5 : 2); i++) { const a = t * (0.5 + 0.12 * i) * (i % 2 ? 1 : -1) + i * 1.7 + j, d = r * (0.34 + 0.1 * (i % 4)); g.globalAlpha = 0.95; ftPiece(g, HOJA, ...mpCel(2 + (i + j) % 2), 256, 256, x + Math.cos(a) * d, y + Math.sin(a) * d, r / 480, a + (i % 2 ? 1 : -1) * Math.PI / 2 + 0.2 * Math.sin(t * 7 + i)); } g.globalAlpha = 1;
      for (const [i, [q, v, P]] of TRIP.entries()) ftWalker(g, HOJA, ...mpCel(q), 250, ftWalk(P, t + i * 5, v), t, q ? 0.46 : 0.42, q ? 0.4 : 1.1, i);
      for (const [i, [x, y]] of D.piston.entries()) { const k = (t * 0.7 + i * 0.5) % 1; if (cdSee(x, y, 120)) { ftSmoke(g, x + 14, y, t + i * 3, '226,236,240', 0.7, i * 0.3); if (k < 0.14) { g.globalAlpha = 1 - k / 0.14; g.drawImage(cdSoft('255,255,255'), x - 30, y - 30, 60, 60); g.globalAlpha = 1; } } }
      for (const [i, [x, y]] of [[820, 660], [1090, 690], [730, 2560], [820, 2580]].entries()) if ((t * 0.3 + i * 0.27) % 1 < 0.5) ftSmoke(g, x, y, t, '226,236,240', 0.6, i * 0.2);
    },
    air(g, t, low) {
      const [ox, oy] = FT_DATA.nautilus.organo; if (cdSee(ox, oy, 420)) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 25; i++) { const u = i - 12, k = Math.max(0, Math.sin(t * 2.2 - Math.abs(u) * 0.5 + srnd(Math.floor(t * 1.4), 1381) * 6)) ** 6; g.globalAlpha = 0.75 * k; g.drawImage(cdSoft('255,226,140'), ox + u * 27 - 20, oy - 54, 40, 40); }   // el órgano toca solo: los tubos se encienden por turnos
        for (let i = 0; i < (low ? 4 : 10); i++) { const u = (t * 0.16 + srnd(i, 1391)) % 1; g.globalAlpha = Math.sin(Math.PI * u) * 0.9; const x = ox - 300 + 600 * srnd(i, 1392) + 24 * Math.sin(t + i), y = oy + 30 + 260 * u; g.drawImage(cdSoft('255,214,120'), x - 7, y - 7, 14, 14); g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(x, y, 4.4, 3.2, -0.4, 0, TAU); g.fill(); g.fillRect(x + 3, y - 14, 1.6, 14); if (i % 2) { g.beginPath(); g.moveTo(x + 4.4, y - 14); g.quadraticCurveTo(x + 11, y - 11, x + 8, y - 5); g.quadraticCurveTo(x + 9, y - 9, x + 4.4, y - 10); g.fill(); } } g.restore(); g.globalAlpha = 1; }
      ftDrift(g, low ? 8 : 20, 1401, 6, 5, (x, y, i) => { g.globalAlpha = 0.4; const s = 3 + i % 3; g.drawImage(cdSoft('255,226,170'), x - s, y - s, s * 2, s * 2); });
      if (!low) { ftFog(g, t, 500, 500, 1220, 2800, '214,226,232', 0.12, 7, 1411); } g.globalAlpha = 1;
    },
  };
}
{
  const HOJA = 'oz-piezas', AND = [[0, 22, 0.36, [[420, 2380], [330, 2520], [440, 2690]]], [1, 20, 0.36, [[720, 2800], [860, 2760], [980, 2900]]], [0, 21, 0.36, [[1060, 2470], [1160, 2420], [1110, 2660]]], [1, 24, 0.36, [[560, 2420], [900, 2400], [800, 2620]]], [13, 20, 0.36, [[2300, 1010], [2430, 1010], [2400, 860]]], [13, 18, 0.36, [[2700, 860], [2620, 1000], [2780, 960]]], [13, 19, 0.36, [[2200, 520], [2290, 460], [2360, 360]]], [2, 26, 0.52, [[2380, 2180], [2160, 2400], [2060, 2300], [2280, 2140]]]];
  const PELO = [null, 'hue-rotate(0deg) sepia(1) saturate(5) hue-rotate(250deg)', 'sepia(1) saturate(5) hue-rotate(60deg)', 'sepia(1) saturate(5) hue-rotate(160deg)'];
  let TORN = null; const tornado = () => { if (TORN) return TORN; const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'); g.translate(150, 150); g.lineCap = 'round'; for (let b = 0; b < 5; b++) for (let i = 0; i < 60; i++) { const u = i / 60, a = b * TAU / 5 + u * 4.6, r = 8 + 128 * u; g.globalAlpha = 0.34 * (1 - u) + 0.05; g.drawImage(cdSoft(i % 3 ? '92,84,74' : '176,166,148'), Math.cos(a) * r - 15 - 14 * u, Math.sin(a) * r - 15 - 14 * u, 30 + 28 * u, 30 + 28 * u); } return TORN = c; };
  FT.oz = {
    bg: '#4f8f3a', solo: true, copa: { v: [HOJA, s => mpCel(6 + s % 2)], m: [HOJA, s => mpCel(8 + s % 2)] },
    ground(g, t, low) {
      const D = FT_DATA.oz;
      { const [x, y, r] = D.maiz; if (cdSee(x, y, r)) for (let i = 0; i < (low ? 2 : 4); i++) { const u = (t * 0.12 + i / 4) % 1, X = x - r + 2 * r * u; g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.16 * Math.sin(Math.PI * u); g.drawImage(cdSoft('255,240,150'), X - 70, y - 260, 140, 520); g.restore(); } }   // el viento peina el maíz
      if (cdSee(1560, 900, 760)) for (let i = 0; i < (low ? 3 : 7); i++) { const u = (t * 0.07 + srnd(i, 1501)) % 1, X = 1040 + 1000 * u, Y = 560 + 700 * srnd(i, 1502) + 40 * Math.sin(t * 0.6 + i); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.24 * Math.sin(Math.PI * u); g.drawImage(cdSoft('255,120,130'), X - 120, Y - 50, 240, 100); g.restore(); }   // el polen que da sueño
      const [px, py] = D.palacio; if (cdSee(px, py, 420)) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.06 * Math.sin(t * 0.5), k = 0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.1); g.save(); g.translate(px, py); g.rotate(a); g.globalAlpha = 0.16 + 0.18 * k; g.drawImage(cdSoft('130,255,190'), 90, -16, 250, 32); g.restore(); } for (let i = 0; i < (low ? 5 : 14); i++) { const k = Math.max(0, Math.sin(t * (1.2 + srnd(i, 1511)) + i * 3)) ** 8, x = px + (srnd(i, 1512) - 0.5) * 230, y = py + (srnd(i, 1513) - 0.5) * 210; g.globalAlpha = k; g.drawImage(cdSoft('230,255,240'), x - 16, y - 16, 32, 32); g.fillStyle = '#fff'; g.fillRect(x - 0.8, y - 11 * k, 1.6, 22 * k); g.fillRect(x - 11 * k, y - 0.8, 22 * k, 1.6); } g.restore(); }
      for (const [i, [q, v, k, P]] of AND.entries()) ftWalker(g, HOJA, ...mpCel(q), 250, ftWalk(P, t + i * 5, v), t, k, 1.1, i);
      { const P = [[1240, 1370], [1560, 1500], [1640, 1840], [1720, 2000]], W = ftWalk(P, t, 62); ftWalker(g, HOJA, ...mpCel(5), 250, W, t * 1.6, 0.34, 1.6, 3); }   // el perrito corretea
      { const n = Math.floor(t / 3) % 4, P = [[2500, 1240], [2900, 1420], [2960, 1500], [2420, 1500]], W = ftWalk(P, t, 40); if (cdSee(W[0], W[1], 120)) { g.save(); if (PELO[n] && !low) g.filter = PELO[n]; ftWalker(g, HOJA, ...mpCel(14), 256, W, t, 0.56, 1, 4); g.restore(); } }   // el caballo que cambia de color
      const [cx, cy] = D.caldero; if (cdSee(cx, cy, 160)) { for (let i = 0; i < 6; i++) { const u = (t * 0.8 + srnd(i, 1521)) % 1, a = srnd(i, 1522) * TAU, d = 22 * srnd(i, 1523); g.globalAlpha = 1 - u; g.fillStyle = '#c8ff8a'; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2 + 5 * u, 0, TAU); g.fill(); } g.globalAlpha = 1; ftSmoke(g, cx, cy, t, '120,230,80', 1.1, 0.2); }
      { const [x, y] = D.molino; if (cdSee(x, y, 130)) { g.globalAlpha = 0.35; ftPiece(g, HOJA, ...mpCel(11), 256, 256, x + 34, y + 44, 0.9, t * 1.5); g.globalAlpha = 1; } }
      g.globalAlpha = 1;
    },
    air(g, t, low) {
      const D = FT_DATA.oz;
      { const [x, y] = D.molino; if (cdSee(x, y, 130)) ftPiece(g, HOJA, ...mpCel(11), 256, 256, x, y, 0.95, t * 1.5); }
      { const [x, y] = mpOcho(t, 520, 640, 300, 210, 0.11, 0); if (cdSee(x, y, 260)) { const T = tornado(); g.globalAlpha = 0.3; g.drawImage(cdSoft('30,26,20'), x - 90, y - 70, 240, 200); for (const [k, v, al, d] of [[1.5, 1.4, 0.5, 14], [1.1, 2.3, 0.7, 8], [0.72, 3.6, 0.85, 3], [0.4, 5.6, 1, 0]]) { g.save(); g.translate(x + d * Math.sin(t * 1.3), y - d * 1.6); g.rotate(-t * v); g.globalAlpha = al; g.drawImage(T, -150 * k, -150 * k, 300 * k, 300 * k); g.restore(); }
          for (let i = 0; i < (low ? 5 : 12); i++) { const a = -t * (2 + srnd(i, 1531) * 2) + i * 2, r = 50 + 120 * srnd(i, 1532); g.save(); g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); g.rotate(a * 2); g.globalAlpha = 0.9; g.fillStyle = ['#7a7468', '#a49c8c', '#5a5246'][i % 3]; const s = 4 + 5 * srnd(i, 1533); g.fillRect(-s, -s * 0.3, s * 2, s * 0.6); g.restore(); } } }   // el tornado ronda por Kansas (no hace daño)
      { const [x0, y0] = D.globo, x = x0 + 10 * Math.sin(t * 0.4), y = y0 - 26 + 7 * Math.sin(t * 0.55); if (cdSee(x, y, 200)) { const d = P ? Math.hypot(P.x - x, P.y - y) : 999, al = d < 130 || hayDebajo(x, y, 100, 100) ? 0.42 : 1; g.globalAlpha = 0.28 * al; g.drawImage(cdSoft('10,20,10'), x - 90, y - 60, 260, 230); g.globalAlpha = al; ftPiece(g, HOJA, ...mpCel(10), 256, 256, x, y, 0.92 + 0.01 * Math.sin(t), 0.05 * Math.sin(t * 0.3)); } }
      for (let i = 0; i < (low ? 2 : 5); i++) mpVuela(g, HOJA, mpCel(3), ...mpOcho(t, 2500 + srnd(i, 1541) * 300, 2500 + srnd(i, 1542) * 260, 380 + 120 * srnd(i, 1543), 220, 0.13 + 0.03 * i, i * 1.7), 0.56, t, i, 60, 8);
      { const [x, y, a] = mpOcho(t, 2300, 2100, 700, 760, 0.1, 1); if (cdSee(x, y, 200)) { g.globalAlpha = 0.3; g.drawImage(cdSoft('8,6,16'), x - 40 + 40, y - 30 + 62, 110, 70); if (!low) for (let i = 1; i < 9; i++) { const [u, v] = mpOcho(t - i * 0.12, 2300, 2100, 700, 760, 0.1, 1), r = 9 + i * 3.4; g.globalAlpha = 0.3 * (1 - i / 9); g.drawImage(cdSoft('70,60,80'), u - r, v - r, r * 2, r * 2); } g.globalAlpha = 1; ftPiece(g, HOJA, ...mpCel(4), 256, 256, x, y + 4 * Math.sin(t * 3), 0.62, a); } }
      for (let i = 0; i < (low ? 1 : 3); i++) mpVuela(g, HOJA, mpCel(12), ...mpOcho(t, 560, 1590, 240, 170, 0.2, i * 2), 0.3, t, i, 40, 9);
      { const [x, y] = mpOcho(t, 700, 2540, 260, 150, 0.08, 2), k = Math.sin(t * 1.2); if (cdSee(x, y, 90)) { g.globalAlpha = 0.22; g.drawImage(cdSoft('20,10,30'), x - 34, y + 22, 90, 60); g.globalAlpha = 1; ftPiece(g, HOJA, ...mpCel(15), 256, 256, x, y, 0.34, 0.2 * k); const R = 48 + 1.6 * k; g.save(); g.translate(x, y); g.scale(1 + 0.02 * k, 1 - 0.02 * k); const q = g.createRadialGradient(-10, -12, R * 0.4, 0, 0, R); q.addColorStop(0, 'rgba(255,200,235,0)'); q.addColorStop(0.75, 'rgba(255,170,225,.16)'); q.addColorStop(0.93, 'rgba(200,170,255,.42)'); q.addColorStop(1, 'rgba(160,240,255,.1)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.globalAlpha = 0.85; g.drawImage(cdSoft('255,255,255'), -R * 0.72, -R * 0.74, R * 0.6, R * 0.42); g.globalAlpha = 0.5; g.drawImage(cdSoft('255,255,255'), R * 0.3, R * 0.44, R * 0.3, R * 0.22); g.restore(); } }   // la buena bruja viaja en su burbuja
      ftDrift(g, low ? 8 : 22, 1551, 12, 16, (x, y, i) => { g.globalAlpha = 0.75; if (Math.hypot((x - 1560) / 1.25, y - 900) < 620) { g.fillStyle = i % 2 ? '#f0404e' : '#c01c30'; g.beginPath(); g.ellipse(x, y, 4.6, 2.8, t * 1.4 + i, 0, TAU); g.fill(); } else { const s = 2 + i % 3; g.drawImage(cdSoft('255,250,210'), x - s * 1.6, y - s * 1.6, s * 3.2, s * 3.2); } });
      if (!low) ftFog(g, t, 2150, 2150, 3150, 3150, '120,96,160', 0.2, 8, 1561); g.globalAlpha = 1;
    },
  };
}
