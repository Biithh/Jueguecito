// Zonas de combate que hacían su efecto sin verse (prefijo zo): niebla de Shamak, regreso de Subaru, herramientas de Hornet,
// clon y púas de Sub-Zero y grietas de lava de Namek. ZO[tipo](g, z, x, y, fin) se llama desde drawZone; zoAire pinta lo que va por encima de los enemigos.
const zoSd = z => z._sd ?? (z._sd = srnd(Math.round(z.x * 3 + z.y), 6101) * TAU);
const zoEntra = (t, d) => { const u = clamp(t / d, 0, 1); return 1 - (1 - u) ** 3; };
function zoNiebla(g, x, y, R, t, al, tonos, n, dentro) {   // banco de niebla que gira despacio: dentro = hueco del centro, 0-1
  const H = tonos.map(c => efHoja('fx-humo', c, 512, 256)); if (!H[0]) return;
  for (let i = 0; i < n; i++) { const c = dentro + (0.86 - dentro) * srnd(i, 6111), a = i * 2.39996 + t * (0.1 + 0.16 * srnd(i, 6112)), s = R * (0.36 + 0.16 * srnd(i, 6113)) * (1 + 0.05 * Math.sin(t * 1.3 + i)), d = Math.min(R * c, R - s * 0.55);
    g.globalAlpha = al * (0.7 + 0.3 * srnd(i, 6114)); efCuadro(g, H[i % H.length] || H[0], 128, i % 3, x + Math.cos(a) * d, y + Math.sin(a) * d, s, i * 1.7 + t * 0.14, i % 2 ? 1 : -1); }
}
const ZO = {
  shamak(g, z, x, y, fin) {   // niebla negra: sale de él a borbotones, llena el círculo y gira; el borde es lo más espeso
    const u = zoEntra(z.t, 0.55), R = z.r * (0.25 + 0.75 * u), low = OPT.fx === 'bajo', al = fin * Math.min(1, z.t * 4);
    const im = efEstHoja('shamak', 512, (q, H) => { const G = q.createRadialGradient(0, 0, 0, 0, 0, H); for (const [s, a] of [[0, 0.34], [0.35, 0.5], [0.7, 0.74], [0.88, 0.6], [1, 0]]) G.addColorStop(s, `rgba(14,6,28,${a})`); q.fillStyle = G; q.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, d = H * (0.93 + 0.035 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 11)); q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.fill(); });
    g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(z.t * 0.12); g.drawImage(im, -R * 1.07, -R * 1.07, R * 2.14, R * 2.14); g.restore();
    zoNiebla(g, x, y, R, z.t, al * 0.8, ['#1d1030', '#2c1a47', '#120a20'], low ? 9 : 20, 0.34);
  },
  rbdfx(g, z, x, y, fin) {   // regreso por muerte: el reloj corre hacia atrás a sus pies y la sombra de la bruja se recoge
    const u = z.t / z.life, R = z.r * (1 - 0.72 * u * u), al = Math.min(1, z.t * 7) * fin; g.globalAlpha = al * 0.85; g.drawImage(cdSoft('16,3,30'), x - R, y - R, R * 2, R * 2); g.globalAlpha = 1;
    efMandala(g, x, y, R * 0.8, -z.t * 5.5, al, '190,120,255', 'esfera'); efAguja(g, x, y, R * 0.56, 7, -Math.PI / 2 - z.t * 16, '226,190,255', al); efAguja(g, x, y, R * 0.38, 9, -Math.PI / 2 - z.t * 4, '226,190,255', al);
    const n = OPT.fx === 'bajo' ? 6 : 14; for (let i = 0; i < n; i++) { const f = (z.t * 1.5 + srnd(i, 6121)) % 1, a = i * 2.39996 - z.t * 2.4 - f * 1.5, d = z.r * (1.02 - 0.9 * f); efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 26 - 14 * f, f, i % 2 ? '#3b1660' : '#1a0a2c', 0.8 * al * Math.sin(Math.PI * f), i); }
  },
  silkfx(g, z, x, y, fin) {   // hilos de seda lanzados: salen disparados, se tensan y se sueltan
    if (!z.pts) return; const L = z.life, e = zoEntra(z.t, L * 0.28), v = clamp((L - z.t) / (L * 0.4), 0, 1), cx = z.x - x, cy = z.y - y;
    for (const p of z.pts) { const tira = p[0] || p[1], k = tira ? zoEntra(z.t - L * 0.15, L * 0.5) : 1, X = (tira ? p[0] + (p[2] - p[0]) * k : p[2]) - cx, Y = (tira ? p[1] + (p[3] - p[1]) * k : p[3]) - cy; efHebra(g, x, y, x + (X - x) * e, y + (Y - y) * e, 2.6, z.t, v); if (e > 0.9) efTela(g, X, Y, 17, zoSd(z) + p[2], v * 0.9, 7); }
  },
  silktrap(g, z, x, y) {   // tela tendida: se teje de dentro afuera y tiembla cuando cae alguien
    const im = artGet('fx-seda'); if (!im) return; const w = Math.max(0.05, zoEntra(z.t, 0.45)), al = Math.min(1, (z.life - z.t) * 2.5), D = z.r * 2.12, q = 1 + (hayDebajo(z.x, z.y, z.r, z.r) ? Math.sin(z.t * 34) * 0.007 : 0);
    g.save(); g.translate(x, y); g.rotate(zoSd(z)); g.scale(q, q); g.beginPath(); g.arc(0, 0, D * 0.53 * w, 0, TAU); g.clip(); g.globalAlpha = 0.4 * al; g.drawImage(efHoja('fx-seda', '#0a1424', 512, 512) || im, -D / 2 + 3, -D / 2 + 5, D, D); g.globalAlpha = al; g.drawImage(im, -D / 2, -D / 2, D, D); g.restore();
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const f = (z.t * 0.5 + srnd(i, 6131)) % 1, a = srnd(i, 6132) * TAU, d = z.r * (0.2 + 0.7 * srnd(i, 6133)), s = 11 * Math.sin(Math.PI * f); g.globalAlpha = 0.8 * al; g.drawImage(cdSoft('235,240,255'), x + Math.cos(a) * d - s, y + Math.sin(a) * d - s, s * 2, s * 2); }
  },
  sporeb(g, z, x, y) {   // seta lanzada en arco: gira, crece al subir y va soltando esporas
    const u = clamp(z.t / z.life, 0, 1), h = Math.sin(Math.PI * u) * 46, s = 46 * (1 + h / 130); g.globalAlpha = 0.4; g.drawImage(cdSoft('0,0,0'), x - 20, y - 13, 40, 26); g.globalAlpha = 1;
    for (let i = 1; i < 6; i++) { const k = Math.max(0, u - i * 0.05), X = x - z.vx * (u - k) * z.life, Y = y - z.vy * (u - k) * z.life - Math.sin(Math.PI * k) * 46; efBocanada(g, X, Y, 9 + i * 2, i / 6, '#9cc94a', 0.55 * (1 - i / 6), i); }
    g.globalAlpha = 1; efPieza(g, 2, x, y - h, s, z.t * 9, 1, 0);
  },
  spore(g, z, x, y) {   // nube de esporas: bruma verde a ras de suelo, setitas que brotan y motas que suben
    const u = zoEntra(z.t, 0.4), R = z.r * (0.35 + 0.65 * u), al = Math.min(1, (z.life - z.t) * 1.6), low = OPT.fx === 'bajo'; g.globalAlpha = 0.55 * al; g.drawImage(cdSoft('40,70,14'), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3);
    zoNiebla(g, x, y, R, z.t, al * 0.5, ['#6f9a2c', '#a9cf52', '#4f7420'], low ? 6 : 13, 0.1);
    for (let i = 0; i < 6; i++) { const a = zoSd(z) + i * TAU / 6 + srnd(i, 6141), d = z.r * (0.38 + 0.42 * srnd(i, 6142)), k = clamp(z.t * 3 - i * 0.3, 0, 1); if (k > 0) g.globalAlpha = 1, efPieza(g, 2, x + Math.cos(a) * d, y + Math.sin(a) * d, (24 + 12 * srnd(i, 6143)) * rkBack(k), a, al, 0.5); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (low ? 6 : 16); i++) { const f = (z.t * 0.55 + srnd(i, 6144)) % 1, a = srnd(i, 6145) * TAU + z.t * 0.3, d = R * Math.sqrt(srnd(i, 6146)) * 0.92, s = 3 + 5 * Math.sin(Math.PI * f); g.globalAlpha = 0.9 * al * Math.sin(Math.PI * f); g.drawImage(cdSoft('225,255,130'), x + Math.cos(a) * d - s, y + Math.sin(a) * d - 22 * f - s, s * 2, s * 2); }
  },
  songring(g, z, x, y, fin) {   // canto de seda: dos ondas rojas y corona de notas que se abre con ellas
    const u = clamp(z.t / z.life, 0, 1), R = z.R || 280; const r1 = R * Math.min(1, z.t / 0.45), r2 = R * Math.min(1, Math.max(0, z.t - 0.12) / 0.5); if (r1 > 12) efOnda(g, x, y, r1, 0.25 + u * 0.7, '#ff3b46', 1); if (r2 > 12) efOnda(g, x, y, r2, 0.3 + u * 0.65, '#ff9a86', 0.75);
    g.globalCompositeOperation = 'source-over'; const d = Math.max(30, r1 * 0.86); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + z.t * 1.6; g.globalAlpha = fin; efNota(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 21 * Math.min(1, z.t * 7), i % 2 ? '#ff5f5a' : '#ffe3da', i % 3 === 0, 0.35 * Math.sin(z.t * 9 + i)); }
  },
  rosary(g, z, x, y, fin) {   // rosario: cuentas de hueso que giran alrededor, colgante y luz que sube
    const u = zoEntra(z.t, 0.35), al = fin * Math.min(1, z.t * 6), R = 44 * (1.5 - 0.5 * u); g.globalAlpha = 0.6 * al; g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('255,226,170'), x - 74, y - 74, 148, 148); g.globalCompositeOperation = 'source-over';
    const B = efEstHoja('rosario', 48, (q, H) => { const G = q.createRadialGradient(-H * 0.3, -H * 0.35, H * 0.08, 0, 0, H * 0.92); G.addColorStop(0, '#fffdf4'); G.addColorStop(0.45, '#ead7ae'); G.addColorStop(0.85, '#9a7442'); G.addColorStop(1, '#4a3218'); q.fillStyle = G; q.beginPath(); q.arc(0, 0, H * 0.88, 0, TAU); q.fill(); q.fillStyle = '#3a2612'; q.beginPath(); q.arc(H * 0.12, H * 0.14, H * 0.16, 0, TAU); q.fill(); });
    const N = 18; for (let i = 0; i < N; i++) { const a = z.t * 2.6 + i * TAU / N, gr = i % 6 === 0, s = (gr ? 7.5 : 4.8) * clamp(z.t * 9 - i * 0.12, 0, 1), X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; g.globalAlpha = al * 0.4; g.drawImage(cdSoft('0,0,0'), X - s + 2, Y - s + 5, s * 2.4, s * 2.4); g.globalAlpha = al; g.drawImage(B, X - s, Y - s, s * 2, s * 2); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const f = (z.t * 1.1 + srnd(i, 6151)) % 1, a = srnd(i, 6152) * TAU, s = 6 * (1 - f); g.globalAlpha = al * Math.sin(Math.PI * f); g.drawImage(cdSoft('255,240,200'), x + Math.cos(a) * 30 - s, y + Math.sin(a) * 26 - 40 * f - s, s * 2, s * 2); }
  },
  icespike(g, z, x, y) {   // la helada revienta el suelo: corona de cristales que sale de golpe y se deshace
    const im = artGet('fx-trozos'); if (!im) return; const q = im.naturalWidth / 1040, out = clamp((z.life - z.t) / 0.3, 0, 1), k = rkBack(clamp(z.t / 0.16, 0, 1)) * (0.75 + 0.25 * out), s = z.r * 1.5 * k; g.globalAlpha = 0.5 * out; g.drawImage(cdSoft('6,34,64'), x - z.r * 1.4, y - z.r * 1.3, z.r * 2.8, z.r * 2.8);
    g.save(); g.translate(x, y); g.rotate(zoSd(z)); g.globalAlpha = out; g.drawImage(im, (395 - 115) * q, (130 - 115) * q, 230 * q, 230 * q, -s, -s, s * 2, s * 2); g.restore(); if (z.t < 0.34) { const f = z.t / 0.34, n = OPT.fx === 'bajo' ? 5 : 9; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = i * TAU / n + zoSd(z) + 0.5 * srnd(i, 6163), d = z.r * (0.7 + 1.1 * f), L = z.r * (0.5 + 0.4 * srnd(i, 6164)) * (1 - f); g.globalAlpha = 1 - f; g.strokeStyle = '#1d5f96'; g.lineWidth = 5; efPua(g, x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * (d + L), y + Math.sin(a) * (d + L)); g.strokeStyle = '#eefaff'; g.lineWidth = 3; efPua(g, x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * (d + L), y + Math.sin(a) * (d + L)); } }   // esquirlas que saltan
    if (OPT.fx !== 'bajo') for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + zoSd(z), f = z.t / z.life; efBocanada(g, x + Math.cos(a) * z.r * (0.6 + 0.7 * f), y + Math.sin(a) * z.r * (0.6 + 0.7 * f), 20 + 12 * f, f, '#d8f0fb', 0.5 * (1 - f), i); }
  },
  iceclone(g, z, x, y) {   // estatua de hielo de quien la dejó: su propia ficha congelada, con escarcha alrededor; se raja antes de estallar
    const c = (z.o && z.o.c) || CHARS.find(q => q.id === 'glacial'), im = artGet('fx-placa'), e = zoEntra(z.t, 0.3), q = z.life - z.t, tb = q < 0.7 ? Math.sin(z.t * 70) * 1.4 : 0;
    if (!z._cl) { const K = document.createElement('canvas'); K.width = K.height = 200; const k = K.getContext('2d'); withCtx(k, () => { k.translate(100, 100); k.scale(2, 2); drawAvatarRaw(c, 0, 0, z.ang || 0, { noShadow: true }); }); const F = document.createElement('canvas'); F.width = F.height = 200; const f = F.getContext('2d'); f.drawImage(K, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = '#0d3f73'; f.fillRect(0, 0, 200, 200); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(95,190,250,.42)'; k.fillRect(0, 0, 200, 200); const G = k.createLinearGradient(40, 30, 160, 170); G.addColorStop(0, 'rgba(255,255,255,.8)'); G.addColorStop(0.42, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(6,40,100,.6)'); k.fillStyle = G; k.fillRect(0, 0, 200, 200); k.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 12; i++) k.drawImage(F, Math.cos(i * TAU / 12) * 5, Math.sin(i * TAU / 12) * 5); z._cl = K; }   // canto oscuro alrededor: se lee sobre nieve y piedra
    for (let i = 0; i < 3; i++) { const f = (z.t * 0.5 + i / 3) % 1; efBocanada(g, x + Math.cos(i * 2.1) * 27, y + Math.sin(i * 2.1) * 25, 11 + 10 * f, f, '#d8f0fb', 0.4 * Math.sin(Math.PI * f), i); }
    if (im) { const s = 37 * e; g.globalAlpha = 0.6; g.drawImage(im, x - s, y - s, s * 2, s * 2); } g.globalAlpha = 0.75; g.drawImage(cdSoft('4,20,44'), x - 32, y - 26, 72, 70); g.globalAlpha = 1; g.drawImage(z._cl, x - 58 + tb, y - 58, 116, 116);
    if (q < 1.4) { g.globalAlpha = clamp((1.4 - q) * 1.6, 0, 1); g.save(); g.beginPath(); g.arc(x, y, 24, 0, TAU); g.clip(); g.strokeStyle = '#f2fbff'; g.lineWidth = 1.5; g.lineJoin = 'round'; for (let i = 0; i < 5; i++) { let a = i * 1.26 + zoSd(z), X = x, Y = y; g.beginPath(); g.moveTo(X, Y); for (let k = 0; k < 4; k++) { a += (srnd(i * 5 + k, 6161) - 0.5) * 1.3; X += Math.cos(a) * 7; Y += Math.sin(a) * 7; g.lineTo(X, Y); } g.stroke(); } g.restore(); }
    g.globalCompositeOperation = 'lighter'; const b = (z.t * 0.8) % 1, s = 6 * Math.sin(Math.PI * b); g.globalAlpha = 0.9; g.drawImage(cdSoft('255,255,255'), x - 8 + 14 * b - s, y - 12 + 8 * b - s, s * 2, s * 2);
  },
  ncrack(g, z, x, y) {   // el planeta se rompe: avisa, revienta y se queda una herida de lava viva
    const w = 0.8, R = z.r; if (z.t < w) { efPonAviso(g, x, y, R, z.t / w, '255,90,40', z.t); g.globalAlpha = 0.7 * z.t / w; g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('255,120,30'), x - R * 0.7, y - R * 0.7, R * 1.4, R * 1.4); return; }
    const t = z.t - w, k = rkBack(clamp(t * 4, 0, 1)), lat = 0.85 + 0.15 * Math.sin(game.t * 2.1 + zoSd(z)); if (t < 0.5) efOnda(g, x, y, R * 1.6, t / 0.5, '#ffb070', 0.9); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    efGrieta(g, x, y, R * 1.25, 1, z.ang || 0, k); efMagma(g, x, y, z.x, z.y, R * 0.86 * Math.min(1, k), game.t, 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * lat; g.drawImage(cdSoft('255,110,30'), x - R * 1.25, y - R * 1.25, R * 2.5, R * 2.5); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 3; i++) { const f = (game.t * 0.42 + i / 3 + zoSd(z)) % 1, a = zoSd(z) + i * 2.2 + Math.floor(game.t * 0.42 + i / 3 + zoSd(z)) * 1.7, d = R * 0.45; efBocanada(g, x + Math.cos(a) * d, y + Math.sin(a) * d - 26 * f, 11 + 17 * f, f, '#4a3a34', 0.5 * Math.sin(Math.PI * f), i); }
    for (let i = 0; i < 5; i++) { const q = game.t * 0.7 + srnd(i, 6171), f = q % 1, a = srnd(Math.floor(q) * 7 + i, 6172) * TAU, d = R * (0.2 + 0.6 * f), s = 4.5 * (1 - f); g.globalAlpha = 1 - f; g.globalCompositeOperation = 'lighter'; g.drawImage(cdSoft('255,190,80'), x + Math.cos(a) * d - s, y + Math.sin(a) * d - Math.sin(Math.PI * f) * 30 - s, s * 2, s * 2); }
  },
};
function zoZona(z, x, y, fade) { const f = ZO[z.type]; if (!f) return false; ctx.save(); f(ctx, z, x, y, clamp(fade, 0, 1)); ctx.restore(); return true; }
function zoCuenta(g, z, x, y) {   // la cuenta atrás de la caja de Crash: cifra grande que late a cada segundo, sobre un disco oscuro con el tiempo que queda alrededor
  const q = z.life - z.t; if (q <= 0) return; const n = String(Math.max(1, Math.ceil(q))), u = 1 - (q - Math.floor(q)), s = 1 + 0.35 * Math.max(0, 1 - u * 4), c = n === '1' ? '#ff6a4d' : n === '2' ? '#ffb03a' : '#ffe45c'; g.save(); g.translate(x, y - 46); g.scale(s, s);
  g.globalAlpha = 0.86; g.fillStyle = '#1b0d0a'; g.beginPath(); g.arc(0, 0, 14.5, 0, TAU); g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, 14.5, -Math.PI / 2, -Math.PI / 2 + TAU * q / z.life); g.stroke();
  g.font = '900 20px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(n, 0, 1); g.restore();
}
function zoAire(cx, cy) {   // jirones de la niebla por encima de los enemigos: velan sin tapar
  for (const z of zones) if (z.type === 'tnt' && z.count) { const x = z.x - cx, y = z.y - cy; if (x > -60 && y > -60 && x < VW + 60 && y < VH + 90) zoCuenta(ctx, z, x, y); } else if (z.type === 'shamak') { const x = z.x - cx, y = z.y - cy, R = z.r * (0.25 + 0.75 * zoEntra(z.t, 0.55)); if (x < -R || y < -R || x > VW + R || y > VH + R) continue; ctx.save(); zoNiebla(ctx, x, y, R, z.t * 1.5 + 40, 0.3 * Math.min(1, z.t * 3) * clamp((z.life - z.t) * 2, 0, 1), ['#241339', '#3a2360'], OPT.fx === 'bajo' ? 5 : 11, 0.42); ctx.restore(); }
}
function zoTomate(g, z, x, y, fin) {   // tomatazo del público del Coliseo: llega girando desde la grada, revienta y deja pulpa, pepitas y piel
  const v = 0.42, sd = zoSd(z);
  if (z.t < v) {
    const u = z.t / v, a = Math.atan2(z.y - COLI.y, z.x - COLI.x), X = x + Math.cos(a) * 330 * (1 - u), Y = y + Math.sin(a) * 330 * (1 - u), h = Math.sin(Math.PI * u) * 90, s = 15 * (1 + h / 160);
    g.globalAlpha = 0.45; g.drawImage(cdSoft('0,0,0'), X - 17, Y - 10, 34, 22); g.globalAlpha = 1; const im = zoTomateHoja(); g.translate(X, Y - h); g.rotate(sd + z.t * 13); g.drawImage(im, -s, -s, s * 2, s * 2); return;
  }
  const t = z.t - v, k = zoEntra(t, 0.16), al = fin; efSalpicon(g, x, y, z.r * 0.95 * k, '#d8371a', al, Math.floor(sd * 10)); efSalpicon(g, x + 4, y - 3, z.r * 0.55 * k, '#ff7a4a', al * 0.9, Math.floor(sd * 10) + 3); g.globalAlpha = al; g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 14; i++) { const a = srnd(i, 6181 + Math.floor(sd * 9)) * TAU, d = z.r * 0.72 * Math.sqrt(srnd(i, 6182)) * k; g.fillStyle = '#ffd98a'; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.5, 1.6, a * 3, 0, TAU); g.fill(); }
  for (let i = 0; i < 4; i++) { const a = sd + i * 1.7, d = z.r * (0.3 + 0.3 * srnd(i, 6183)) * k; g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(a * 2); g.fillStyle = '#7f1010'; g.beginPath(); g.ellipse(1, 1.6, 9, 4.2, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e8372c'; g.beginPath(); g.ellipse(0, 0, 9, 4.2, 0, 0, Math.PI); g.fill(); g.restore(); }
  if (t < 0.35) efBocanada(g, x, y, z.r * 0.6, t / 0.35, '#e04a3a', 0.6 * (1 - t / 0.35), 1);
}
const zoTomateHoja = () => efEstHoja('tomate', 96, (q, H) => {   // tomate visto desde arriba: gajos marcados, brillo y rabito verde
  const G = q.createRadialGradient(-H * 0.32, -H * 0.36, H * 0.05, 0, 0, H * 0.95); G.addColorStop(0, '#ff9a7c'); G.addColorStop(0.35, '#ee3a28'); G.addColorStop(0.8, '#b31414'); G.addColorStop(1, '#5e0808'); q.fillStyle = G; q.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, d = H * (0.86 + 0.045 * Math.cos(a * 6)); q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.fill();
  q.strokeStyle = 'rgba(90,6,6,.28)'; q.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const a = (i + 0.5) * TAU / 6; q.beginPath(); q.moveTo(Math.cos(a) * H * 0.2, Math.sin(a) * H * 0.2); q.quadraticCurveTo(Math.cos(a + 0.12) * H * 0.5, Math.sin(a + 0.12) * H * 0.5, Math.cos(a) * H * 0.78, Math.sin(a) * H * 0.78); q.stroke(); }
  q.fillStyle = '#2d6b22'; q.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = H * (i % 2 ? 0.12 : 0.44); q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.fill(); q.fillStyle = '#69b04a'; q.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = H * (i % 2 ? 0.08 : 0.34); q.lineTo(Math.cos(a) * d - 1.5, Math.sin(a) * d - 1.5); } q.fill();
});
