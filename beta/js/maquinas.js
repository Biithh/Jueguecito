'use strict';
// =============================================================== Máquinas que construyen los personajes: que se vea con qué disparan
// Torreta (niveles 1, 2 y 3), dispensador y teletransportador del Ingeniero, marioneta de Mechamaru y artefacto de Claude. Vistas desde arriba y con las
// piezas en hojas guardadas: base fija, cabeza que gira y cañones que retroceden. Solo dibujo: salen de las zonas 'eng' (t, cd, ang, lvl), que llegan al invitado.
const Maquinas = (() => {
  const S = {}, O = '#1d1512', memo = new Map();
  function hoja(n, w, h, fn) { let c = S[n]; if (!c) { c = S[n] = document.createElement('canvas'); c.width = w * 3; c.height = h * 3; const g = c.getContext('2d'); g.scale(3, 3); g.translate(w / 2, h / 2); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 1.8; g.strokeStyle = O; fn(g); c._w = w; c._h = h; } return c; }
  const pon = (c, x = 0, y = 0) => ctx.drawImage(c, x - c._w / 2, y - c._h / 2, c._w, c._h);
  const rr = (g, x, y, w, h, r, f) => { g.fillStyle = f; aiRR(g, x, y, w, h, r); g.fill(); g.stroke(); }, liso = (g, x, y, w, h, r, f) => { g.fillStyle = f; aiRR(g, x, y, w, h, r); g.fill(); };
  const bola = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); }, punto = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const poli = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); };
  // cuánto hace del último disparo (cada pantalla lo mira en el reloj del arma)
  function tiro(z) { const k = z.kind + (z.x | 0) + ',' + (z.y | 0), t = game.t; let m = memo.get(k); if (!m || t < m.v || t - m.v > 1) { if (memo.size > 60) memo.clear(); memo.set(k, m = { cd: z.cd, t: -9, n: 0 }); } if (z.cd > m.cd + 0.05) { m.t = t; m.n++; } m.cd = z.cd; m.v = t; return m; }
  const sombra = (r, al = .4) => { const a = ctx.globalAlpha; ctx.globalAlpha = al * a; ctx.drawImage(cdSoft('8,6,4'), -r * 1.15 + 4, -r + 6, r * 2.4, r * 2.1); ctx.globalAlpha = a; };

  // ---------------------------------------------------------------- torreta
  const tripode = () => hoja('tri', 64, 64, g => {
    for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * TAU / 3 + Math.PI / 3); rr(g, 4, -3.4, 19, 6.8, 2, '#6b625b'); liso(g, 6, -2, 15, 1.8, .8, '#9a8f86'); rr(g, 19, -6, 8, 12, 3, '#3f3935'); punto(g, 23, 0, 1.7, '#a8a29e'); g.restore(); }
    bola(g, 0, 0, 10.5, '#4b443f'); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.stroke();
  });
  const tubo = n => hoja('tubo' + n, 40, 16, g => {
    if (n < 2) { rr(g, -17, -3.2, 32, 6.4, 1.5, '#57504a'); liso(g, -15, -2, 28, 1.6, .8, '#8d837a'); rr(g, 11, -4.4, 6, 8.8, 1.5, '#37312d'); }
    else { rr(g, -17, -5, 30, 10, 2, '#4b443f'); for (const y of [-2.9, 0, 2.9]) liso(g, -14, y - .8, 26, 1.6, .6, y < 0 ? '#a49a91' : '#786e66'); rr(g, 10, -5.8, 5, 11.6, 1.5, '#37312d'); rr(g, -4, -5.8, 4, 11.6, 1.2, '#37312d'); }
  });
  const cabeza = n => hoja('cab' + n, 56, 52, g => {
    if (n > 1) for (const l of [-1, 1]) { rr(g, -13, l * 14 - 5, 17, 10, 3, '#3f3935'); liso(g, -11, l * 14 - 3.4, 12, 2, 1, '#6b625b'); }   // tambores de munición
    rr(g, -20, -7, 9, 14, 3, '#57504a'); for (const y of [-3.5, 0, 3.5]) liso(g, -18.5, y - .8, 5.5, 1.6, .6, '#231c18');
    poli(g, '#b5382f', -13, -11, 7, -11, 13, -6, 13, 6, 7, 11, -13, 11); g.fillStyle = '#d95a48'; g.beginPath(); g.moveTo(-11, -9.4); g.lineTo(6.4, -9.4); g.lineTo(11, -5.6); g.lineTo(-11, -5.6); g.fill(); g.fillStyle = '#8a241f'; g.fillRect(-12, 6.6, 18, 3.4);
    g.fillStyle = '#f2c14e'; g.fillRect(-9, -4, 4, 8); g.fillStyle = O; g.fillRect(-9, -1.8, 4, 1.4); g.fillRect(-9, 1.4, 4, 1.4);   // pegatina de peligro
    bola(g, 6, 0, 4.4, '#2a2320'); punto(g, 6, 0, 2.6, '#ff6a4d'); punto(g, 5.2, -.9, .9, '#ffe2d6');
  });
  const cohetes = () => hoja('coh', 34, 30, g => { rr(g, -14, -11, 25, 22, 3, '#8a241f'); liso(g, -12, -9.4, 21, 3, 1.2, '#c14a3b'); for (const y of [-5, 5]) { bola(g, 9, y, 4, '#2a2320'); poli(g, '#f2c14e', 7, y - 2.4, 13, y, 7, y + 2.4); } g.fillStyle = '#f5e9d6'; g.fillRect(-9, -2.4, 11, 4.8); });
  function torreta(z, x, y, al) {
    const sc = (z.mini ? .82 : 1.12) * enPop(z), n = z.lvl || 1, m = tiro(z), d = game.t - m.t, re = d < .16 ? 1 - d / .16 : 0; if (sc <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); sombra(24); pon(tripode()); ctx.rotate(z.ang || 0);
    if (n < 2) pon(tubo(1), 20 - re * 7, 0); else for (const l of [-1, 1]) pon(tubo(2), 21 - (m.n & 1 ? l > 0 : l < 0 ? re : 0) * 6 * re, l * 7.5);
    pon(cabeza(n)); if (n > 2) pon(cohetes(), -6, 0);
    if (re > 0) for (const l of n < 2 ? [0] : [m.n & 1 ? -1 : 1]) fuego(n < 2 ? 38 : 38, l * 7.5, re, '#ff9a3d', '#fff3c4', 1);
    ctx.restore();
    if (!z.mini) for (let k = 0; k < 3; k++) { ctx.fillStyle = O; circle(x - 9 + k * 9, y + 33, 3.4); ctx.fill(); ctx.fillStyle = k < n ? '#f2c14e' : '#6b625b'; circle(x - 9 + k * 9, y + 33, 2.2); ctx.fill(); }   // nivel: tres pilotos
  }
  function fuego(x, y, k, A, B, s) {   // fogonazo de dos tonos en la boca del cañón
    for (const [q, c] of [[1, A], [.55, B]]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 5; i++) { const v = (i - 2) * .5, l = (i === 2 ? 19 : i & 1 ? 13 : 8) * q * s * (.5 + .5 * k); ctx.lineTo(x + Math.cos(v - .2) * 3, y + Math.sin(v - .2) * 4 * q * s); ctx.lineTo(x + Math.cos(v) * l, y + Math.sin(v) * l); } ctx.lineTo(x, y + 4 * q * s); ctx.closePath(); ctx.fill(); }
  }

  // ---------------------------------------------------------------- dispensador y teletransportador
  const dispensador = () => hoja('disp', 60, 66, g => {
    for (const l of [-1, 1]) { rr(g, l * 19 - 5, -17, 10, 34, 4, '#57504a'); liso(g, l * 19 - 3, -13, 2.4, 25, 1.2, '#8d837a'); }
    rr(g, -17, -26, 34, 52, 5, '#b5382f'); liso(g, -15, -24, 30, 4, 2, '#d95a48'); liso(g, -15, 20, 30, 4, 2, '#8a241f');
    rr(g, -12, -17, 24, 19, 3, '#2a2320'); g.fillStyle = '#fff6e6'; g.beginPath(); g.arc(0, -7.5, 7.4, 0, TAU); g.fill(); g.fillStyle = '#d8382c'; g.fillRect(-1.8, -13, 3.6, 11); g.fillRect(-5.5, -9.3, 11, 3.6);
    rr(g, -12, 7, 24, 10, 2, '#3f3935'); for (let i = 0; i < 4; i++) { liso(g, -10 + i * 5.3, 8.6, 3.6, 6.8, 1.2, '#f2c14e'); liso(g, -10 + i * 5.3, 8.6, 3.6, 2.2, 1, '#c98a2b'); }   // balas para repartir
  });
  function disp(z, x, y, fade) {
    const s = enPop(z), t = z.t; if (s <= 0) return; ctx.save(); const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * .07; ctx.fillStyle = '#4ade80'; circle(x, y, z.r); ctx.fill(); ctx.globalAlpha = a0 * .5; ctx.strokeStyle = '#7ee29b'; ctx.lineWidth = 2; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 16; aro(ctx, x, y, z.r); ctx.setLineDash([]); ctx.globalAlpha = a0;
    ctx.translate(x, y); ctx.scale(s, s); sombra(28); pon(dispensador());
    ctx.strokeStyle = '#ff5a43'; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; const a = -Math.PI * .75 + (0.5 + 0.5 * Math.sin(t * 1.7)) * Math.PI * .5; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(Math.cos(a) * 6.4, -3 + Math.sin(a) * 6.4); ctx.stroke();   // aguja del medidor
    for (let k = 0; k < 3; k++) { const u = (t * .7 + k / 3) % 1, q = 4 * Math.sin(Math.min(1, u * 3) * Math.PI / 2); ctx.globalAlpha = a0 * Math.min(1, (1 - u) * 2.5) * fade; const px = (k - 1) * 15, py = -30 - u * 22; ctx.fillStyle = '#14532d'; ctx.fillRect(px - q - 1.4, py - q / 2.4 - 1.4, q * 2 + 2.8, q / 1.2 + 2.8); ctx.fillRect(px - q / 2.4 - 1.4, py - q - 1.4, q / 1.2 + 2.8, q * 2 + 2.8); ctx.fillStyle = '#86efac'; ctx.fillRect(px - q, py - q / 2.4, q * 2, q / 1.2); ctx.fillRect(px - q / 2.4, py - q, q / 1.2, q * 2); }
    ctx.restore();
  }
  const placa = () => hoja('tel', 70, 70, g => {
    for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * TAU / 4 + .785); rr(g, 17, -6, 13, 12, 3, '#57504a'); punto(g, 25, 0, 2, '#a8a29e'); g.restore(); }
    bola(g, 0, 0, 23, '#6b625b'); g.lineWidth = 1.4; bola(g, 0, 0, 18, '#3f3935'); g.fillStyle = '#b5382f'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(0, 0, 22, k * TAU / 8, k * TAU / 8 + .4); g.arc(0, 0, 19.5, k * TAU / 8 + .4, k * TAU / 8, true); g.fill(); } bola(g, 0, 0, 5, '#8d837a');
  }), aspa = () => hoja('asp', 44, 44, g => { for (let k = 0; k < 2; k++) { g.save(); g.rotate(k * Math.PI); rr(g, 2, -2.6, 15, 5.2, 2, '#f2c14e'); rr(g, 11, -4, 6, 8, 2, '#fff3c4'); g.restore(); } bola(g, 0, 0, 3.6, '#57504a'); });
  function tele(z, cx, cy) {
    const s = enPop(z); if (s <= 0) return;
    for (const [px, py, l] of [[z.x - cx, z.y - cy, 1], [z.x2 - cx, z.y2 - cy, -1]]) {
      ctx.save(); ctx.translate(px, py); ctx.scale(s, s); sombra(27); pon(placa()); const v = z.t * 9 * l;
      const al = ctx.globalAlpha; for (let i = 3; i >= 0; i--) { ctx.save(); ctx.rotate(v - i * .28 * l); ctx.globalAlpha = al * (i ? .3 - i * .07 : 1); pon(aspa()); ctx.restore(); }
      ctx.globalAlpha = al; ctx.fillStyle = l > 0 ? '#86efac' : '#ffb35c'; ctx.strokeStyle = O; ctx.lineWidth = 2; ctx.beginPath(); for (const [a, b] of l > 0 ? [[-6, -36], [6, -36], [0, -29]] : [[-6, -29], [6, -29], [0, -36]]) ctx.lineTo(a, b); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();   // flecha: por aquí se entra (abajo) o se sale (arriba)
    }
  }

  // ---------------------------------------------------------------- marioneta de Mechamaru: cuerpo de placas, un ojo rojo y un cañón en cada brazo
  const brazo = () => hoja('mmb', 48, 20, g => { rr(g, -21, -5.5, 16, 11, 4, '#4a5568'); rr(g, -8, -7, 17, 14, 3, '#8492a6'); liso(g, -6, -5.4, 13, 3, 1.4, '#b8c4d4'); rr(g, 7, -5, 12, 10, 2, '#2d3748'); g.lineWidth = 1.4; bola(g, 18, 0, 4, '#5cc8ff'); punto(g, 18, 0, 2, '#eafaff'); });
  const marioneta = () => hoja('mmc', 60, 62, g => {
    for (const l of [-1, 1]) { rr(g, -21, l * 9 - 5, 12, 10, 3, '#2d3748'); liso(g, -19.5, l * 9 - 2.5, 5, 5, 1.5, '#5cc8ff'); bola(g, -1, l * 17, 9, '#5d6b80'); g.fillStyle = '#9fb0c6'; g.beginPath(); g.ellipse(-2.4, l * 17 - 2.6, 5, 3, 0, 0, TAU); g.fill(); punto(g, 1.5, l * 17 + 2, 1.5, '#1f2937'); }
    poli(g, '#4a5568', -14, -14, 4, -16, 11, -8, 11, 8, 4, 16, -14, 14); poli(g, '#64748b', -11, -8, 1, -10, 6, -5, 6, 5, 1, 10, -11, 8);
    bola(g, 1, 0, 10.5, '#a9b7c9'); g.fillStyle = '#d5deea'; g.beginPath(); g.ellipse(-1.5, -4.4, 6, 3.2, -.3, 0, TAU); g.fill(); poli(g, '#1f2937', 4, -7, 10.6, -4.6, 10.6, 4.6, 4, 7); punto(g, 8, 0, 2.6, '#ff3b30'); punto(g, 8.6, -.7, .9, '#ffd9d4');
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9, 0); g.lineTo(2, 0); g.moveTo(-3, -8); g.lineTo(-3, 8); g.stroke();
  });
  function robot(z, x, y) {
    const m = tiro(z), d = game.t - m.t, re = d < .18 ? 1 - d / .18 : 0; ctx.save(); ctx.translate(x, y); ctx.scale(1.15, 1.15); sombra(26); ctx.rotate(z.ang || 0);
    for (const l of [-1, 1]) { const q = (m.n & 1 ? 1 : -1) === l ? re : 0; pon(brazo(), 15 - q * 7, l * 17); if (q > 0) fuego(37, l * 17, q, '#3aa9ff', '#eafaff', 1); }
    pon(marioneta()); ctx.restore();
  }

  // ---------------------------------------------------------------- artefacto de Claude: una ventana con su mini programa y, dentro, un cañón que dispara
  const ventana = () => hoja('art', 72, 60, g => {
    g.strokeStyle = '#3b2620'; rr(g, -31, -25, 62, 50, 6, '#f7f1e6'); g.fillStyle = '#d97757'; aiRR(g, -30, -24, 60, 11, 5); g.fill(); g.fillRect(-30, -18, 60, 5); g.beginPath(); g.moveTo(-31, -13); g.lineTo(31, -13); g.stroke();
    for (const [i, c] of ['#fff3e6', '#f6c9b4', '#b9573a'].entries()) punto(g, -24 + i * 6, -18.5, 1.9, c); liso(g, -2, -20.4, 26, 4, 2, 'rgba(255,255,255,.55)');
    for (const [x, y, w, c] of [[-26, -9, 12, '#d97757'], [-23, -4, 9, '#8aa5a0'], [-23, 1, 11, '#c9b8a4'], [-26, 6, 8, '#d97757'], [-26, 11, 13, '#c9b8a4'], [16, -9, 10, '#c9b8a4'], [18, -4, 8, '#8aa5a0'], [16, 11, 10, '#c9b8a4'], [17, 16, 7, '#d97757'], [-23, 16, 9, '#8aa5a0']]) liso(g, x, y, w, 2.2, 1, c);   // su código
    bola(g, 0, 5, 14, '#e9dcc8'); g.lineWidth = 1; g.beginPath(); g.arc(0, 5, 11, 0, TAU); g.stroke();
  });
  const canon = () => hoja('artc', 52, 30, g => { g.strokeStyle = '#3b2620'; rr(g, 2, -5, 19, 10, 2.5, '#5b4a42'); liso(g, 4, -3.4, 15, 2.2, 1, '#8f7b70'); rr(g, 17, -6.6, 6, 13.2, 2, '#3b2620'); bola(g, 0, 0, 10, '#d97757'); g.fillStyle = '#eb9a7c'; g.beginPath(); g.ellipse(-2, -4.6, 5.6, 2.8, -.3, 0, TAU); g.fill(); g.strokeStyle = '#fff6ec'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * TAU / 6 + .3) * 5.6, Math.sin(i * TAU / 6 + .3) * 5.6); g.stroke(); } });
  function artefacto(z, x, y) {
    const m = tiro(z), d = game.t - m.t, re = d < .18 ? 1 - d / .18 : 0, s = rkBack(Math.min(1, z.t / .3)); ctx.save(); ctx.translate(x, y); ctx.scale(s * .95, s * .95); sombra(32); pon(ventana()); ctx.translate(0, 5); ctx.rotate(z.ang || 0); pon(canon(), -re * 5, 0); if (re > 0) fuego(27, 0, re, '#d97757', '#fff3e6', .9); ctx.restore();
  }
  return { torreta, disp, tele, robot, artefacto };
})();
