'use strict';
// =============================================================== Mapas propios de la beta modelados en 3D (Olimpo…): la foto y los datos salen de beta/arte/<mapa>.py
// Los santuarios (`altar`) son las placas de la foto: aquí solo se dibuja su luz y la recarga. El efecto lo da `Mitos.mapTick`.
const MP_COL = { olimpo: '145,230,255', duat: '255,199,119', maravillas: '255,135,198', atlantida: '65,245,206', bifrost: '171,237,255', nautilus: '108,255,255', oz: '255,220,120' };
function mpAltares(g, t) {   // listo: aro que respira, runas que giran y un haz suave; en recarga (cada jugador ve la suya): apagado, con el aro que se va llenando
  const D = FT_DATA[curBiome], rgb = MP_COL[curBiome]; if (!D || !D.altar || !rgb) return; const falta = Math.max(0, (me.nextGlyph || 0) - game.t), f = 1 - falta / 14, low = OPT.fx === 'bajo';
  for (const [x, y] of D.altar) {
    if (!cdSee(x, y, 130)) continue; g.save(); g.translate(x, y); g.lineCap = 'round';
    if (falta > 0) { g.globalAlpha = 0.34; g.fillStyle = '#0a1424'; g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fill(); g.globalAlpha = 0.9; g.strokeStyle = 'rgba(10,20,36,.55)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 66, 0, TAU); g.stroke(); g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 66, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.stroke(); g.restore(); continue; }
    const k = 0.5 + 0.5 * Math.sin(t * 2.2 + x * 0.01); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34 + 0.16 * k; g.drawImage(cdSoft(rgb), -104, -104, 208, 208); g.globalAlpha = 0.7 + 0.3 * k; g.strokeStyle = `rgb(${rgb})`; g.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const a = t * 0.5 + i * TAU / 3; g.beginPath(); g.arc(0, 0, 66, a, a + 1.5); g.stroke(); g.beginPath(); g.arc(0, 0, 73, -a * 1.3, -a * 1.3 + 0.7); g.stroke(); }
    if (!low) for (let i = 0; i < 6; i++) { const u = (t * 0.4 + i / 6) % 1, a = i * 2.4 + x, d = 20 + srnd(i, 903) * 36, s = 5 * (1 - u) + 1.5; g.globalAlpha = Math.sin(Math.PI * u) * 0.9; g.drawImage(cdSoft(rgb), Math.cos(a) * d - s, Math.sin(a) * d - u * 34 - s, s * 2, s * 2); }
    g.restore(); g.globalAlpha = 1;
  }
}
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
      if (cdSee(1600, 1600, 330)) { g.save(); g.translate(1600, 1600); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const w = Math.max(0, Math.sin(t * 1.1 - i * TAU / 8)) ** 3, a = i * TAU / 8 - Math.PI / 2; g.globalAlpha = 0.5 * w; g.drawImage(cdSoft('255,210,110'), Math.cos(a) * 128 - 46, Math.sin(a) * 128 - 46, 92, 92); } g.restore(); }   // la luz del sol recorre los rayos del mosaico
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
