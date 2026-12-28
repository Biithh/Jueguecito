'use strict';
let epKit = null;   // habitantes que también usan otros mapas (149-muros.js)
// =============================================================== Agencia del tiempo: nueve épocas modeladas en 3D
// Cada época es una foto propia (`arte/agencia.py` → img/arte/era_<época>.webp) con el mismo gran reloj en el centro hecho a la manera de su tiempo.
// Aquí van las agujas, que se aceleran cuando hay una puerta temporal abierta, y los habitantes (`arte/epocas.py` → epocas.webp). El mapa sigue siendo `agencia`; `ftNom` (146) elige la foto. Prefijo: ep
{
  const HOJA = 'epocas', ERA = ['oficina', 'prehistoria', 'vikinga', 'medieval', 'futuro', 'oeste', 'egipto', 'hielo', 'destruccion'], CE = (i, j) => [65 + i * 130, 65 + j * 130];
  const Q = { agente: CE(0, 0), archivera: CE(1, 0), cavernicola: CE(2, 0), mamut: CE(3, 0), vikinga: CE(4, 0), oveja: CE(5, 0), caballero: CE(6, 0), gallina: CE(7, 0), dron: CE(0, 1), androide: CE(1, 1), vaquera: CE(2, 1), rodadora: CE(3, 1), momia: CE(4, 1), escarabajo: CE(5, 1), pinguino: CE(6, 1), zorro: CE(7, 1), foca: CE(0, 2), chatarrin: CE(1, 2), buitre: CE(2, 2), cuervo: CE(3, 2), carpincho: CE(6, 2) };
  const caballos = (g, t, L) => {   // caballos ensillados y quietos (arte/monturas.py): barren con la cabeza y, si tienen poste, llevan las riendas atadas
    const im = artGet('monturas'); if (im) L.forEach(([x, y, r, c, px, py], i) => {
      if (!cdSee(x, y, 110)) return; const T = 2.8 + srnd(i, 731) * 1.6, u = t / T + srnd(i, 732) * 7, n = Math.floor(u), f = clamp((u - n) / 0.34, 0, 1), e = f * f * (3 - 2 * f), p = v => srnd(v, 733 + i) * 7, k = clamp(Math.round(p(n - 1) + (p(n) - p(n - 1)) * e), 0, 7), W = im.naturalWidth / 8, H = im.naturalHeight / 3, z = 0.8 + 0.006 * Math.sin(t * 2.1 + i * 2);
      g.save(); g.translate(x + 9, y + 12); g.rotate(r); g.globalAlpha = 0.5; g.drawImage(cdSoft('40,20,10'), -80, -27, 156, 54); g.restore();
      g.save(); g.translate(x, y); g.rotate(r); g.scale(z, z); g.drawImage(im, k * W, c * H, W, H, -92, -52, 192, 104); g.restore();
      if (px) { const a = -0.42 + k * 0.12, u = (30 + 26 * Math.cos(a) + 21 * Math.cos(a * 1.35)) * z, v = (26 * Math.sin(a) + 21 * Math.sin(a * 1.35)) * z, hx = x + Math.cos(r) * u - Math.sin(r) * v, hy = y + Math.sin(r) * u + Math.cos(r) * v; g.lineCap = 'round'; for (const [w, q, d] of [[3.6, 'rgba(40,20,8,.35)', 4], [2.8, '#4a2a14', 0], [1.3, '#a8743f', -0.4]]) { g.lineWidth = w; g.strokeStyle = q; g.beginPath(); g.moveTo(hx + d, hy + d); g.quadraticCurveTo((hx + px) / 2 + d, (hy + py) / 2 + 9 + d, px + d, py + d); g.stroke(); } }   // riendas al poste
    });
  };
  const anda = (g, t, q, P, sp, k = 0.62, bob = 1, off = 0) => ftWalker(g, HOJA, ...Q[q], 130, ftWalk(P, t + off, sp), t, k, bob, off);
  const quieto = (g, t, q, x, y, k, a, m = 0.04) => { if (!cdSee(x, y, 70)) return; g.globalAlpha = 0.45; g.drawImage(cdSoft('8,10,24'), x - 24 * k / 0.6, y - 20 * k / 0.6, 58 * k / 0.6, 52 * k / 0.6); g.globalAlpha = 1; ftPiece(g, HOJA, ...Q[q], 130, 130, x, y, k * (1 + m * 0.4 * Math.sin(t * 1.7 + x)), a + Math.sin(t * 0.9 + y) * m); };
  const picotea = (g, t, q, x0, y0, R, k, n, sd) => {   // bichos que van a saltitos de un punto a otro y se paran a comer
    for (let i = 0; i < n; i++) { const T = 3.4 + srnd(i, sd) * 2, u = t / T + srnd(i, sd + 1) * 9, c = Math.floor(u), f = u - c, p = v => [x0 + (srnd(v * 7 + i, sd + 2) - 0.5) * 2 * R[0], y0 + (srnd(v * 7 + i, sd + 3) - 0.5) * 2 * R[1]], a = p(c), b = p(c + 1), m = clamp((f - 0.55) / 0.45, 0, 1), e = m * m * (3 - 2 * m), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e; if (!cdSee(x, y, 60)) continue;
      const d = p(c - 1), an = Math.atan2(b[1] - a[1], b[0] - a[0]), a0 = Math.atan2(a[1] - d[1], a[0] - d[0]), z = clamp((f - 0.4) / 0.15, 0, 1), sal = m > 0 && m < 1 ? Math.abs(Math.sin(m * Math.PI * 4)) * 4 : 0, com = f < 0.4 ? Math.max(0, Math.sin(t * 6 + i)) * 0.05 : 0;
      quieto(g, t, q, x, y - sal, k * (1 - com), a0 + angDiff(an, a0) * z, 0); } };
  const planea = (g, t, cx, cy, R, w, k, sd) => { const a = t * w + sd, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.8, r = a + Math.PI / 2 * Math.sign(w) + 0.1; if (!cdSee(x + 50, y + 80, 160)) return; g.save(); g.translate(x + 70, y + 110); g.rotate(r); g.globalAlpha = 0.2; g.fillStyle = '#140c06'; g.beginPath(); g.ellipse(0, 0, 9 * k, 62 * k, 0, 0, TAU); g.ellipse(-4 * k, 0, 30 * k, 7 * k, 0, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1; g.save(); g.translate(x, y); g.rotate(r); g.scale(1, 1 - 0.08 * Math.abs(Math.sin(t * 1.3 + sd))); ftPiece(g, HOJA, ...Q.buitre, 130, 156, 0, 0, k); g.restore(); };
  // ---------------------------------------------------------------- las agujas
  let aT = 0, aV = 0, aL = 0;
  const HI = {}, hierro = (x, y, W) => HI[x] || (() => {   // agujas del fin del mundo: hierro ennegrecido con filo claro y al rojo por la punta, para que se lean sobre la madera
    const w = Math.ceil(W * 2.28) + 24, h = 138, cv = document.createElement('canvas'), k = document.createElement('canvas'); cv.width = k.width = w; cv.height = k.height = h; const c = cv.getContext('2d'), q = k.getContext('2d');
    q.save(); ftPiece(q, HOJA, x, y, W, 50, w / 2, h / 2, 2.28); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(30,27,32,.72)'; q.fillRect(0, 0, w, h); const l = q.createLinearGradient(w * 0.62, 0, w - 14, 0); l.addColorStop(0, 'rgba(255,96,24,0)'); l.addColorStop(1, 'rgba(255,120,36,.75)'); q.fillStyle = l; q.fillRect(0, 0, w, h); q.restore();
    const tinte = (col, R) => { const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'); for (let i = 0; i < 16; i++) g.drawImage(k, Math.cos(i * TAU / 16) * R, Math.sin(i * TAU / 16) * R); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h); return o; };
    c.drawImage(tinte('#0d0908', 6), 0, 0); c.drawImage(tinte('#8f8790', 2.2), -1, -1.4); c.drawImage(k, 0, 0); return HI[x] = cv;
  })();
  const manecillas = (g, t) => {
    const dt = clamp(t - aL, 0, 0.05), i = ERA.indexOf(curEra), roto = i === 8; aL = t; aV += ((game.portal && game.portal.tva ? 9 : 1) - aV) * dt * 1.4; aT += dt * aV; if (!cdSee(800, 800, 240)) return;
    const s = Math.floor(aT), f = aT - s, tic = i === 4 || aV > 2 ? aT : s + (f < 0.22 ? Math.sin(f / 0.22 * Math.PI * 0.5) * (1 + 0.5 * Math.sin(f / 0.22 * Math.PI)) : 1), am = roto ? -Math.PI / 2 - 0.1 + (t % 3.1 < 0.35 ? Math.sin(t * 70) * 0.03 : 0) : -Math.PI / 2 + tic * TAU / 60, ah = roto ? -Math.PI / 2 - 0.05 : -Math.PI / 2 - 1.1 + tic * TAU / 720;
    for (const [a, dx, W, L] of [[ah, 195, 150, 105], [am, 0, 190, 150]]) { const px = 42 + (i % 3) * 345 + dx, py = 425 + Math.floor(i / 3) * 62; for (const sh of [1, 0]) { g.save(); g.translate(800 + sh * 5, 800 + sh * 9); g.rotate(a); if (sh) { g.globalAlpha = i === 4 ? 0.2 : 0.42; g.drawImage(cdSoft('10,6,4'), -26, -15, L * 1.16 + 44, 30); } else { g.globalAlpha = 1; if (roto && artGet(HOJA)) { const c = hierro(px - 34 + W / 2, py, W); g.drawImage(c, (-34 + W / 2) * 1.14 - c.width / 4, -c.height / 4, c.width / 2, c.height / 2); } else ftPiece(g, HOJA, px - 34 + W / 2, py, W, 50, (-34 + W / 2) * 1.14, 0, 1.14); } g.restore(); } }
    if (aV > 2 && !roto) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffb45a'; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.globalAlpha = 0.12 * (3 - k) * clamp((aV - 2) / 5, 0, 1); g.lineWidth = 7 - k * 2; g.beginPath(); g.arc(800, 800, 168, am - 0.5 - k * 0.4, am); g.stroke(); } g.restore(); }   // estela de la aguja cuando el tiempo corre
    if (roto && t % 3.1 < 0.35) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const a = srnd(k, Math.floor(t / 3.1)) * TAU, d = (t % 3.1) * 130 * (0.4 + srnd(k, 71)); g.globalAlpha = 1 - (t % 3.1) / 0.35; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(800 + Math.cos(a) * d, 800 + Math.sin(a) * d, 2, 0, TAU); g.fill(); } g.restore(); }
  };
  const motas = (g, n, sd, sp, wind, col, r, al) => ftDrift(g, n, sd, sp, wind, (x, y, i) => { g.globalAlpha = al * (0.55 + 0.45 * Math.sin(game.t * 2 + i)); g.fillStyle = typeof col === 'string' ? col : col[i % col.length]; g.beginPath(); g.arc(x, y, r * (0.6 + srnd(i, sd + 7) * 0.8), 0, TAU); g.fill(); });
  epKit = { anda, quieto, picotea, planea, motas };
  const EP = {
    // ---------------------------------------------------------------- 0 · oficina: archivos, cápsulas por el tubo neumático y agentes con prisa
    oficina: {
      bg: '#5a3420', solo: true, wA: [[352, 352], [1248, 352], [1248, 1248], [352, 1248]], wB: [[180, 170], [760, 170], [1420, 170]], wC: [[1248, 1230], [1248, 370], [370, 370]], wD: [[620, 1310], [800, 1300], [980, 1310]],
      ground(g, t, low) {
        anda(g, t, 'agente', this.wA, 58); anda(g, t, 'archivera', this.wB, 40, 0.62, 1, 5); anda(g, t, 'agente', this.wC, 72, 0.62, 1, 19); anda(g, t, 'archivera', this.wD, 34, 0.62, 1, 11);
        for (let k = 0; k < 4; k++) { const y = 97 + (k % 2) * 17, f = (t * (0.16 + k * 0.03) + k * 0.31) % 1, x = k % 2 ? 1560 - f * 1520 : 40 + f * 1520; if (!cdSee(x, y, 60)) continue; const d = k % 2 ? 1 : -1; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.4; g.drawImage(cdSoft('255,170,80'), x - (d > 0 ? 14 : 66), y - 9, 80, 18); g.restore(); g.globalAlpha = 0.95; g.fillStyle = '#c8772e'; g.beginPath(); g.roundRect(x - 13, y - 5, 26, 10, 5); g.fill(); g.fillStyle = '#f4d9a0'; g.fillRect(x - 5, y - 5, 10, 10); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 11, y - 3.4, 22, 2); g.globalAlpha = 1; }
      },
      air(g, t, low) {
        g.save(); g.globalCompositeOperation = 'lighter'; for (const x of [215, 1385]) if (cdSee(x, 800, 140)) {   // proyector: un reloj de luz con sus doce horas
          g.globalAlpha = 0.16; g.drawImage(cdSoft('255,170,80'), x - 90, 710, 180, 180); g.save(); g.translate(x, 800); g.strokeStyle = '#ffc27a'; g.lineCap = 'round'; for (let r = 0; r < 3; r++) { g.globalAlpha = 0.34 + 0.1 * Math.sin(t * 7 + r); g.lineWidth = r === 1 ? 1.2 : 2.2; const a = t * (0.5 - r * 0.45); g.beginPath(); g.arc(0, 0, 30 + r * 11, a, a + 4.6 - r * 0.6); g.stroke(); } g.globalAlpha = 0.75; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.lineWidth = k % 3 ? 1.6 : 3; g.beginPath(); g.moveTo(Math.cos(a) * 23, Math.sin(a) * 23); g.lineTo(Math.cos(a) * 27, Math.sin(a) * 27); g.stroke(); } for (const [w, L, q] of [[0.9, 20, 1.6], [0.12, 13, 2.6]]) { g.lineWidth = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t * w + x) * L, Math.sin(t * w + x) * L); g.stroke(); } g.restore(); }
        if (!low) motas(g, 46, 601, -9, 5, ['#ffd49a', '#ffb45a'], 1.4, 0.5); g.restore(); g.globalAlpha = 1;
      },
    },
    // ---------------------------------------------------------------- 1 · prehistoria
    prehistoria: {
      bg: '#3f5a2c', copa: { j: ['jurasico-piezas', v => [650 + (v % 2) * 260, 130]] }, wA: [[560, 1330], [760, 1180], [1010, 1080], [1120, 900], [1190, 700], [1040, 560]], wB: [[520, 1010], [560, 1130], [500, 1270], [380, 1310]], wC: [[640, 560], [470, 620], [360, 700], [300, 860]], wD: [[1050, 1330], [1010, 1190], [1080, 1070]],
      ground(g, t, low) {
        anda(g, t, 'mamut', this.wA, 24, 0.86, 0.5); anda(g, t, 'mamut', this.wA, 24, 0.6, 1, 4.4); anda(g, t, 'cavernicola', this.wB, 30, 0.64, 1, 3); anda(g, t, 'cavernicola', this.wC, 36, 0.62, 1, 14); quieto(g, t, 'cavernicola', 300, 1170, 0.62, -0.5); anda(g, t, 'carpincho', this.wD, 16, 0.6, 0.6, 7); quieto(g, t, 'carpincho', 1120, 1360, 0.56, -1.1);
        if (cdSee(1290, 1210, 190)) { for (let i = 0; i < (low ? 5 : 13); i++) {   // la fuente termal hierve despacio: burbujas que suben, revientan y dejan un aro
          const c = t * (0.3 + srnd(i, 641) * 0.25) + srnd(i, 642), f = c % 1, n = Math.floor(c), a = srnd(n * 9 + i, 643) * TAU, d = Math.sqrt(srnd(n * 9 + i, 644)) * 0.92, x = 1290 + Math.cos(a) * d * 118, y = 1210 + Math.sin(a) * d * 78, R = 4 + srnd(i, 645) * 6;
          if (f < 0.66) { g.globalAlpha = 0.9; ftBombolla(g, x, y, R * Math.sin(f / 0.66 * Math.PI / 2), '205,240,240', 0); } else { const u = (f - 0.66) / 0.34; g.globalAlpha = 0.7 * (1 - u); g.strokeStyle = '#fffbe8'; g.lineWidth = 2.2 * (1 - u) + 0.4; g.beginPath(); g.arc(x, y, R * (1 + u * 2.2), 0, TAU); g.stroke(); } } g.globalAlpha = 1; }
      },
      air(g, t, low) {
        ftSmoke(g, 370, 1120, t, '190,185,175', 1, 0.2); if (cdSee(1330, 1180, 260)) { for (let i = 0; i < (low ? 5 : 12); i++) { const c = t * 0.11 + i / 12, f = c % 1, n = Math.floor(c) * 13 + i, a = srnd(n, 646) * TAU, x = 1290 + Math.cos(a) * 95 * srnd(n, 647) + f * 70 + Math.sin(f * 5 + i) * 10, y = 1210 + Math.sin(a) * 62 * srnd(n, 648) - f * 46, q = 26 + f * 58; g.globalAlpha = 0.34 * Math.sin(Math.PI * f); g.drawImage(cdSoft('255,250,238'), x - q, y - q * 0.85, q * 2, q * 1.7); } g.globalAlpha = 1; }   // y echa vaho
        planea(g, t, 900, 560, 420, 0.16, 1, 1);
        for (let i = 0; i < (low ? 2 : 6); i++) { const u = t * (0.5 + srnd(i, 611) * 0.3) + i * 2, x = 1290 + Math.cos(u) * (70 + i * 14) + Math.sin(u * 2.7) * 20, y = 1210 + Math.sin(u * 1.3) * (50 + i * 9); if (!cdSee(x, y, 30)) continue; g.save(); g.translate(x, y); g.rotate(Math.atan2(Math.cos(u * 1.3), -Math.sin(u))); g.globalAlpha = 0.5; g.fillStyle = '#dffcff'; for (const s of [-1, 1]) for (const q of [-2, 3]) { g.beginPath(); g.ellipse(q, s * 7, 2.4, 7 * (0.6 + 0.4 * Math.abs(Math.sin(t * 24 + i))), s * 0.2, 0, TAU); g.fill(); } g.globalAlpha = 1; g.strokeStyle = i % 2 ? '#2ab8a0' : '#d8483a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-11, 0); g.lineTo(6, 0); g.stroke(); g.restore(); }   // libélulas de la charca
        if (!low) { for (let i = 0; i < 5; i++) { const u = t * 0.22 + i * 1.9; ftMari(g, 700 + Math.cos(u) * (300 + i * 60), 1000 + Math.sin(u * 1.4) * 330, u * 1.7, 7, t, i, ['#ffb03a', '#e85a8a', '#8ad0ff'][i % 3], '#fff0c0'); } motas(g, 30, 621, -6, 7, '#f0ffb0', 1.5, 0.45); } ftFog(g, t, 0, 0, 1600, 1600, '230,245,215', 0.1, low ? 4 : 9, 631);
      },
    },
    // ---------------------------------------------------------------- 2 · vikinga
    vikinga: {
      bg: '#4a5f3a', copa: { n: ['nieve-piezas', v => [130 + (v % 2) * 260, 130]] }, wA: [[800, 470], [800, 540], [1010, 620], [1080, 740], [1190, 774], [1410, 774]], wB: [[600, 420], [660, 520], [540, 620], [430, 700]], wC: [[560, 1330], [690, 1250], [790, 1130], [800, 1050]],
      costa: [[[1247, -51], [1224, 23], [1195, 100], [1188, 144], [1191, 223], [1211, 302], [1241, 392], [1263, 428], [1294, 462], [1319, 500], [1338, 559], [1341, 591], [1337, 625], [1322, 690], [1309, 738]], [[1306, 810], [1313, 850], [1330, 902], [1346, 953], [1356, 1006], [1359, 1056], [1336, 1141], [1308, 1203], [1298, 1246], [1301, 1286], [1310, 1323], [1325, 1360], [1338, 1442], [1331, 1487], [1318, 1534], [1289, 1599], [1272, 1652]]],
      naves: [[1440, 499, -15], [1469, 1160, 18]],   // centro y cuánto se ladea la popa
      ground(g, t, low) {
        if (cdSee(1360, cam.y + VH / 2, 200)) for (const [j, L] of this.costa.entries()) {   // rompiente del fiordo: la espuma pegada a las piedras y dos olas que llegan y se deshacen
          const ola = (d, k) => L.map(([x, y], i) => [x + d + Math.sin(y * 0.02 + t * 0.9) * 3, y, clamp(k * (0.75 + 0.25 * Math.sin(y * 0.031 + t * 1.3 + j)) * Math.min(1, 0.35 + i * 0.6, 0.35 + (L.length - 1 - i) * 0.6), 0, 1)]);
          efFranja(g, ola(-4, 0.9), 46, t * 11 + j * 300, 0.75, -1); if (!low) for (const q of [0, 0.5]) { const u = (t * 0.16 + q) % 1; efFranja(g, ola(40 * (1 - u) ** 1.3, 0.9 * Math.sin(Math.PI * u) ** 0.8), 30, t * -7 + q * 700 + j * 210, 0.55, -1); }
        }
        if (!low) for (const [x, y, w] of this.naves) if (cdSee(x, y, 220)) for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; P.push([x + w * u + s * (7 + 46 * (1 - Math.abs(u) ** 2.2)), y + u * 194, Math.abs(u - 0.03) < 0.14 ? 0 : (0.5 + 0.25 * Math.sin(t * 1.5 + i * 0.5 + s)) * (1 - u * u * 0.6)]); } efFranja(g, P, 26, t * 12 + s * 90, 0.55, -s); }   // agua que lame los drakkars
        g.globalAlpha = 1;
        anda(g, t, 'vikinga', this.wA, 44); anda(g, t, 'vikinga', this.wB, 34, 0.6, 1, 9); anda(g, t, 'vikinga', this.wC, 36, 0.62, 1, 23); quieto(g, t, 'vikinga', 1040, 575, 0.6, -Math.PI / 2, 0.12); picotea(g, t, 'oveja', 930, 1180, [90, 90], 0.62, 4, 641); quieto(g, t, 'cuervo', 480, 1220, 0.5, 0.8);
        if (cdSee(1040, 536, 60) && t % 1.1 < 0.25) { const f = (t % 1.1) / 0.25; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = srnd(i, Math.floor(t / 1.1)) * TAU; g.globalAlpha = 1 - f; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(1040 + Math.cos(a) * f * 34, 530 + Math.sin(a) * f * 26, 1.8, 0, TAU); g.fill(); } g.restore(); }   // chispas del yunque
      },
      air(g, t, low) {
        ftSmoke(g, 800, 200, t, '205,205,212', 1.2, 0.1); ftSmoke(g, 280, 552, t, '205,205,212', 0.9, 0.5); ftSmoke(g, 250, 1030, t, '205,205,212', 0.9, 0.8); ftSmoke(g, 1080, 470, t, '120,110,110', 1, 0.3); ftSmoke(g, 480, 1330, t, '190,185,180', 1, 0.6);
        for (let i = 0; i < 4; i++) { const u = t * 0.13 + i * 1.7, x = 1420 + Math.cos(u) * (130 + i * 30), y = 800 + Math.sin(u * 1.2) * (520 - i * 60); if (cdSee(x, y, 90)) cdGull(g, x, y, Math.atan2(Math.cos(u * 1.2) * 1.2 * (520 - i * 60), -Math.sin(u) * (130 + i * 30)), t, i); }   // gaviotas del fiordo
        ftFog(g, t, 1200, 0, 1700, 1600, '225,238,250', 0.2, low ? 3 : 7, 651); motas(g, low ? 24 : 70, 661, 34, -14, '#ffffff', 2, 0.8);
      },
    },
    // ---------------------------------------------------------------- 3 · medieval: ronda de caballeros y tiro con arco
    medieval: {
      charcos: [[420, 1010, 50, 26], [196, 1348, 37, 19], [1141, 262, 42, 21], [1284, 676, 38, 17], [596, 1474, 44, 20], [1019, 600, 36, 18]],   // los de arte/charcos.py
      cab: [[128, 1352, -Math.PI / 2 - 0.05, 1], [318, 1356, -Math.PI / 2 + 0.08, 0]],   // comen en la paja del establo
      bg: '#7a7468', wA: [[770, 180], [770, 500], [560, 620], [520, 800], [600, 1040], [722, 1130], [722, 1420]], wB: [[1500, 830], [1130, 800], [1060, 620], [830, 500], [830, 180]], wC: [[1040, 380], [900, 370], [720, 380], [560, 390]], wD: [[420, 900], [450, 1080], [470, 1300], [360, 1370], [470, 1300], [450, 1080]],
      ground(g, t, low) {
        caballos(g, t, this.cab);
        for (const [i, [x, y, a, b]] of this.charcos.entries()) if (cdSee(x, y, 70)) {   // gotas sueltas y ondas de quien los pisa
          g.save(); g.beginPath(); g.ellipse(x, y, a * 0.92, b * 0.92, 0, 0, TAU); g.clip(); g.lineWidth = 1; const onda = (X, Y, f, R, al) => { for (let k = 0; k < 2; k++) { const r = R * f - k * 4; if (r <= 1) continue; g.globalAlpha = al * (1 - f) * (k ? 0.5 : 1); g.strokeStyle = '#eef8ff'; g.beginPath(); g.ellipse(X, Y, r, r * 0.86, 0, 0, TAU); g.stroke(); g.globalAlpha *= 0.5; g.strokeStyle = '#16303f'; g.beginPath(); g.ellipse(X, Y + 1.2, r, r * 0.86, 0, 0, TAU); g.stroke(); } };
          for (let k = 0; k < 2; k++) { const c = t * 0.55 + i * 0.37 + k * 0.5, f = c % 1, n = Math.floor(c) * 7 + k + i * 31; onda(x + (srnd(n, 661) - 0.5) * a * 1.2, y + (srnd(n, 662) - 0.5) * b * 1.2, f, 15, 0.5); }
          for (const o of [...players, ...enemies]) if (!o.dead && !(o.flyF > 0) && ((o.x - x) / a) ** 2 + ((o.y - y) / b) ** 2 < 1.1) for (let k = 0; k < 2; k++) onda(o.x, o.y + 6, (t * 1.5 + k / 2) % 1, 34, 0.75);
          g.restore(); }
        anda(g, t, 'caballero', this.wA, 44, 0.66); anda(g, t, 'caballero', this.wB, 40, 0.66, 1, 17); quieto(g, t, 'caballero', 670, 1390, 0.66, -Math.PI / 2, 0.02); quieto(g, t, 'caballero', 930, 210, 0.66, Math.PI / 2, 0.02); picotea(g, t, 'gallina', 560, 1196, [100, 62], 0.46, low ? 3 : 6, 671); picotea(g, t, 'gallina', 250, 800, [120, 80], 0.4, low ? 2 : 4, 676); picotea(g, t, 'oveja', 1230, 1270, [120, 24], 0.56, 2, 681);
        ftWalker(g, 'gente', 715, 65, 130, ftWalk(this.wC, t, 26), t, 0.62, 1, 3); ftWalker(g, 'gente', 715, 65, 130, ftWalk(this.wD, t, 30), t, 0.62, 1, 9); if (cdSee(620, 372, 60)) ftPiece(g, 'gente', 715, 65, 130, 130, 620, 372, 0.6, Math.PI / 2 + Math.sin(t) * 0.1);
        for (let i = 0; i < 3; i++) { const x = 270 + i * 110; quieto(g, t, 'caballero', x + 6, 536, 0.6, -Math.PI / 2, 0.02); const c = t / 3.2 + i * 0.37, f = c % 1; if (!cdSee(x, 400, 220)) continue; const dx = (srnd(Math.floor(c), 691 + i) - 0.5) * 20, y = f < 0.12 ? 500 - f / 0.12 * 230 : 268; if (f < 0.8) { g.save(); g.translate(x + dx * Math.min(1, f / 0.12), y + (f > 0.12 && f < 0.24 ? Math.sin(f * 200) * 1.4 : 0)); g.globalAlpha = f > 0.7 ? (0.8 - f) * 10 : 1; g.strokeStyle = '#8a5a2c'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 22); g.stroke(); g.fillStyle = '#f0f0f4'; g.beginPath(); g.moveTo(0, 14); g.lineTo(4, 26); g.lineTo(-4, 26); g.fill(); g.fillStyle = '#c8d0dc'; if (f < 0.12) { g.beginPath(); g.moveTo(0, -11); g.lineTo(3, -3); g.lineTo(-3, -3); g.fill(); } g.restore(); } }   // los arqueros aciertan (casi) siempre
      },
      air(g, t, low) { if (!low) for (let i = 0; i < 5; i++) { const u = t * 0.3 + i * 1.3; ftMari(g, 1190 + Math.cos(u) * 170, 1120 + Math.sin(u * 1.7) * 90, u * 1.4, 6, t, i, ['#fff0a0', '#ff9ac8', '#a0d8ff'][i % 3], '#ffffff'); } ftSmoke(g, 240, 1150, t, '205,200,190', 0.8, 0.3); motas(g, low ? 10 : 26, 701, 8, 14, '#fff2c8', 1.6, 0.4); },
    },
    // ---------------------------------------------------------------- 4 · futuro: drones, camareros con ruedas y anillos holográficos
    futuro: {
      bg: '#1a2238', solo: true, wA: [[535, 240], [820, 246], [1085, 238]], wB: [[340, 620], [470, 500], [800, 480], [1130, 500], [1250, 620]], wC: [[690, 1300], [900, 1296], [1070, 1290], [1092, 1190], [1095, 1130], [1240, 1130]], tor: [[560, 380], [1040, 380], [560, 1220], [1040, 1220], [340, 800], [1260, 800]],
      ground(g, t, low) {
        g.save(); g.globalCompositeOperation = 'lighter'; if (cdSee(800, 800, 300)) for (let r = 0; r < 3; r++) { const a = t * [0.35, -0.22, 0.6][r], R = [208, 226, 190][r]; g.strokeStyle = r === 1 ? '#ff6ad0' : '#5af0ff'; g.lineWidth = [3, 1.6, 1.6][r]; g.globalAlpha = 0.55; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(800, 800, R, a + k * TAU / 3, a + k * TAU / 3 + 1.1 - r * 0.25); g.stroke(); } }
        for (let k = 0; k < 5; k++) { const a = t * 0.5 + k * TAU / 5, x = 800 + Math.cos(a) * 520, y = 800 + Math.sin(a) * 520; if (cdSee(x, y, 40)) { g.globalAlpha = 0.8; g.drawImage(cdSoft('255,110,210'), x - 24, y - 24, 48, 48); } }   // pulsos por el anillo de la plaza
        for (const [i, [x, y]] of this.tor.entries()) if (cdSee(x, y, 90)) for (let k = 0; k < 3; k++) { const f = (t * 0.5 + k / 3 + i * 0.17) % 1; g.globalAlpha = 0.5 * (1 - f); g.strokeStyle = i % 3 ? '#5af0ff' : '#ff6ad0'; g.lineWidth = 2.6 * (1 - f) + 0.4; g.beginPath(); for (let q = 0; q <= 6; q++) { const a = q * TAU / 6 + t * 0.3; g.lineTo(x + Math.cos(a) * (18 + f * 44), y + Math.sin(a) * (18 + f * 44)); } g.stroke(); } g.restore(); g.globalAlpha = 1;
        anda(g, t, 'androide', this.wB, 62, 0.62, 0); anda(g, t, 'androide', this.wC, 54, 0.62, 0, 13); anda(g, t, 'agente', this.wA, 40, 0.62, 1, 5);
        const N = FT_DATA.agencia.nucleo; if (N && cdSee(N[0], N[1], 200)) { const [x, y] = N; g.save(); g.globalCompositeOperation = 'lighter'; const p = 0.5 + 0.5 * Math.sin(t * 2.6); g.globalAlpha = 0.35 + 0.25 * p; g.drawImage(cdSoft('170,100,255'), x - 110, y - 110, 220, 220); g.globalAlpha = 0.8; g.drawImage(cdSoft('240,220,255'), x - 30 - p * 6, y - 30 - p * 6, 60 + p * 12, 60 + p * 12); g.strokeStyle = '#e8d0ff'; for (let k = 0; k < (low ? 2 : 5); k++) { if (srnd(Math.floor(t * 11), k) < 0.45) continue; let a = srnd(Math.floor(t * 11) + k, 711) * TAU, d = 24; g.globalAlpha = 0.85; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); while (d < 92) { d += 14; a += (Math.random() - 0.5) * 0.4; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.stroke(); } g.restore(); }
      },
      air(g, t, low) {
        for (let i = 0; i < 4; i++) { const u = t * (0.2 + i * 0.03) + i * 1.7, X = v => 800 + Math.cos(v) * (330 + i * 90), Y = v => 800 + Math.sin(v * 1.5) * (360 + i * 60), x = X(u), y = Y(u); if (!cdSee(x, y + 40, 100)) continue; g.globalAlpha = 0.3; g.drawImage(cdSoft('0,0,10'), x + 4, y + 34, 60, 50); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22; g.drawImage(cdSoft('90,230,255'), x - 34, y - 34, 68, 68); g.restore(); g.globalAlpha = 1; ftPiece(g, HOJA, ...Q.dron, 130, 130, x, y + Math.sin(t * 2 + i) * 4, 0.5, Math.atan2(Y(u + 0.01) - y, X(u + 0.01) - x)); }
        if (!low) { g.save(); g.globalCompositeOperation = 'lighter'; ftDrift(g, 40, 721, -46, 0, (x, y, i) => { g.globalAlpha = 0.35 * (0.5 + 0.5 * Math.sin(game.t * 3 + i)); g.fillStyle = i % 3 ? '#5af0ff' : '#ff8ae0'; g.fillRect(x, y, 2, 6 + srnd(i, 723) * 14); }); g.restore(); } g.globalAlpha = 1;
      },
    },
    // ---------------------------------------------------------------- 5 · oeste
    oeste: {
      // caballos ensillados (`arte/monturas.py`): tres en los ataderos y el tiro de la diligencia. [x, y, giro, capa, poste]
      cab: [[504, 283, Math.PI + 0.05, 0, 421, 279], [1094, 306, -0.04, 2, 1177, 312], [1096, 1186, 0.06, 1, 1179, 1190], [1008, 482, 1.4, 2], [1043, 475, 1.4, 0]],
      bg: '#b8824e', wA: [[540, 560], [560, 300], [900, 200], [1050, 160]], wB: [[1060, 1020], [1000, 1130], [1070, 1330], [900, 1440]], wC: [[520, 1010], [700, 1080], [760, 1330]],
      ground(g, t, low) {
        caballos(g, t, this.cab);
        anda(g, t, 'vaquera', this.wA, 40); anda(g, t, 'vaquera', this.wB, 36, 0.62, 1, 9); anda(g, t, 'vaquera', this.wC, 44, 0.62, 1, 21); picotea(g, t, 'gallina', 1410, 800, [70, 70], 0.44, 3, 731);
        for (let i = 0; i < 4; i++) { const T = 15 + i * 4, u = t / T + srnd(i, 741), n = Math.floor(u), f = u - n, x = -80 + f * 1760, y0 = 200 + srnd(n * 3 + i, 742) * 1200, y = y0 + Math.sin(x * 0.006 + i) * 60, b = Math.abs(Math.sin(x * 0.021 + i)) * 26, k = 0.34 + srnd(i, 743) * 0.22; if (!cdSee(x, y, 90)) continue; g.globalAlpha = 0.4 * (1 - b / 60); g.drawImage(cdSoft('50,26,10'), x - 30 + b * 0.5, y - 14 + b * 0.5, 64, 44); g.globalAlpha = 1; ftPiece(g, HOJA, ...Q.rodadora, 130, 130, x, y - b, k * (1 + b * 0.004), x * 0.03); if (b < 5) { g.globalAlpha = 0.3; g.drawImage(cdSoft('225,185,135'), x - 40, y - 12, 60, 32); } }   // plantas rodadoras que botan calle abajo
        g.globalAlpha = 1;
      },
      air(g, t, low) {
        planea(g, t, 800, 700, 360, 0.2, 0.95, 0); planea(g, t, 860, 760, 300, 0.2, 0.8, 2.4);
        const T = 26, u = t % T; if (u < 9) { const n = Math.floor(t / T), x = 500 + srnd(n, 751) * 600 + Math.sin(u * 0.7) * 120, y = 300 + u * 110, al = Math.min(1, u, 9 - u); if (cdSee(x, y, 130)) for (let k = 0; k < (low ? 10 : 26); k++) { const f = k / 26, a = t * (5 - f * 2.6) + k * 2.4, R = 8 + f * 52, z = 16 + f * 22; g.globalAlpha = 0.3 * al * (1 - f * 0.5); g.drawImage(cdSoft(k % 3 ? '222,182,130' : '176,130,84'), x + Math.cos(a) * R - z + f * 24, y + Math.sin(a) * R * 0.8 - z - f * 30, z * 2, z * 2); } }   // remolino de polvo
        ftFog(g, t * 2.4, 0, 0, 1600, 1600, '236,200,150', 0.13, low ? 4 : 10, 761); motas(g, low ? 14 : 44, 771, 6, 70, '#f0d0a0', 1.6, 0.5); g.globalAlpha = 1;
      },
    },
    // ---------------------------------------------------------------- 6 · egipto
    egipto: {
      bg: '#d9b27a', copa: { p: ['desierto-piezas', v => [130 + (v % 2) * 260, 130]] }, wA: [[1130, 720], [1260, 860], [1390, 980], [1100, 1050]], wB: [[1130, 1180], [1080, 1330], [1200, 1480]], wC: [[470, 800], [520, 1000], [560, 1480]], wD: [[560, 250], [560, 640]],
      ground(g, t, low) {
        { const W = ftWalk(this.wA, t, 20), [x, y, a, go] = W; if (cdSee(x, y, 130)) { g.globalAlpha = 0.42; g.save(); g.translate(x + 12, y + 22); g.rotate(a); g.drawImage(cdSoft('50,28,10'), -80, -34, 160, 68); g.restore(); g.globalAlpha = 1; ftPiece(g, HOJA, 645, 325, 190, 110, x, y, 0.8, a + (go ? Math.sin(t * 3.4) * 0.03 : 0)); } }   // el camello de la expedición
        anda(g, t, 'momia', this.wB, 14, 0.62, 1.8, 4); anda(g, t, 'momia', this.wC, 16, 0.62, 1.8, 30);
        for (let i = 0; i < 3; i++) { const P = this['e' + i] || (this['e' + i] = [[[640, 1450], [900, 1430], [1010, 1330]], [[1090, 240], [1090, 640]], [[180, 960], [330, 960], [470, 900]]][i]), [x, y, a, go] = ftWalk(P, t + i * 8, 13); if (!cdSee(x, y, 50)) continue; quieto(g, t, 'escarabajo', x, y, 0.32, a + Math.PI + (go ? Math.sin(t * 12) * 0.08 : 0), 0); const bx = x + Math.cos(a) * 24, by = y + Math.sin(a) * 24, q = g.createRadialGradient(bx - 4, by - 5, 1, bx, by, 12); q.addColorStop(0, '#fff0b0'); q.addColorStop(0.5, '#d8a23a'); q.addColorStop(1, '#7a5218'); g.fillStyle = q; g.beginPath(); g.arc(bx, by, 11, 0, TAU); g.fill(); }   // escarabajos que empujan su bola de oro
        if (cdSee(800, 800, 250)) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 12; k++) { const p = Math.max(0, Math.sin(t * 1.2 - k * TAU / 12)), a = k * TAU / 12, x = 800 + Math.cos(a) * 172, y = 800 + Math.sin(a) * 172; g.globalAlpha = 0.55 * p * p; g.drawImage(cdSoft('255,220,130'), x - 24, y - 24, 48, 48); } g.restore(); }
      },
      air(g, t, low) { planea(g, t, 1300, 520, 280, -0.18, 0.9, 1); ftFog(g, t * 2, 0, 0, 1600, 1600, '250,222,170', 0.12, low ? 4 : 10, 781); motas(g, low ? 14 : 46, 791, 10, 52, ['#fff0c0', '#ffd98a'], 1.5, 0.55); g.globalAlpha = 1; },
    },
    // ---------------------------------------------------------------- 7 · glacial
    hielo: {
      bg: '#dfe9f6', wA: [[560, 1300], [700, 1180], [860, 1090], [1000, 1030], [1130, 940], [1250, 860], [1330, 900]], wB: [[480, 720], [420, 860], [560, 1010], [660, 1100]], wC: [[190, 1180], [330, 1130], [470, 1190], [400, 1290], [240, 1280]], wD: [[1060, 1210], [1100, 1060], [1000, 1010]],
      ground(g, t, low) {
        for (let i = 0; i < (low ? 4 : 7); i++) { const [x, y, a, go] = ftWalk(this.wA, t - i * 1.25, 30); if (cdSee(x, y, 60)) quieto(g, t, 'pinguino', x, y, i === 6 ? 0.34 : 0.48, a + (go ? Math.sin(t * 8 + i) * 0.2 : 0), 0); }   // pingüinos en fila
        anda(g, t, 'zorro', this.wB, 92, 0.6, 0.5, 6); { const [x, y, a] = ftWalk(this.wC, t, 34); if (cdSee(x, y, 90)) { g.globalAlpha = 0.24; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ffffff'; g.fillRect(-92, -5, 70, 10); g.restore(); g.globalAlpha = 1; quieto(g, t, 'foca', x, y, 0.72, a, 0); } } anda(g, t, 'cavernicola', this.wD, 26, 0.62, 1, 3); quieto(g, t, 'cavernicola', 1240, 1150, 0.6, 2.4);
        if (!low && cdSee(330, 1190, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.ellipse(330, 1190, 205, 155, 0, 0, TAU); g.clip(); for (let k = 0; k < 4; k++) { g.globalAlpha = 0.17 + 0.07 * Math.sin(t * 0.7 + k); g.drawImage(cdSoft(['80,255,180', '90,170,255', '190,120,255', '80,255,210'][k]), 330 + Math.sin(t * 0.25 + k * 1.6) * 150 - 150, 1190 + Math.cos(t * 0.2 + k * 2) * 60 - 60, 300, 120); } g.restore(); }   // la aurora reflejada en el lago
      },
      air(g, t, low) { ftSmoke(g, 1180, 1190, t, '215,215,225', 1, 0.2); ftFog(g, t * 1.6, 0, 0, 1600, 1600, '240,247,255', 0.18, low ? 4 : 10, 801); motas(g, low ? 40 : 120, 811, 46, -34, '#ffffff', 2.3, 0.95); if (!low) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const x = srnd(i, 821) * 1600, y = srnd(i, 822) * 1600, w = Math.sin(t * 1.6 + i * 2.4); if (w < 0.8 || !cdSee(x, y, 20)) continue; g.globalAlpha = (w - 0.8) * 5; g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.moveTo(x, y - 7); g.lineTo(x, y + 7); g.stroke(); } g.restore(); } g.globalAlpha = 1; },
    },
    // ---------------------------------------------------------------- 8 · fin del mundo: el último robot sigue barriendo
    destruccion: {
      bg: '#453b36', solo: true, wA: [[620, 1130], [760, 1080], [900, 1110], [990, 1290], [880, 1290]], wB: [[640, 400], [800, 470], [950, 430]],
      ground(g, t, low) {
        anda(g, t, 'chatarrin', this.wA, 22, 0.66, 1); anda(g, t, 'chatarrin', this.wB, 20, 0.6, 1, 12); picotea(g, t, 'cuervo', 820, 590, [110, 26], 0.44, 3, 831); picotea(g, t, 'cuervo', 1180, 860, [90, 40], 0.44, 2, 841);
        if (cdSee(800, 800, 260)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 + 0.07 * Math.sin(t * 1.3); g.drawImage(cdSoft('255,110,30'), 560, 560, 480, 480); g.restore(); }
      },
      air(g, t, low) {
        ftSmoke(g, 1410, 440, t, '46,40,38', 1.7, 0.1); ftSmoke(g, 640, 190, t, '46,40,38', 1.5, 0.5); ftSmoke(g, 430, 860, t, '52,46,44', 0.9, 0.3); ftSmoke(g, 1080, 550, t, '52,46,44', 0.9, 0.7); ftSmoke(g, 1230, 1200, t, '60,44,40', 1.6, 0.4);
        ftFog(g, t, 0, 0, 1600, 1600, '150,96,70', 0.14, low ? 4 : 11, 851); motas(g, low ? 24 : 80, 861, 26, 18, ['#b0a49a', '#8a7f78', '#d8ccc0'], 1.9, 0.7); g.save(); g.globalCompositeOperation = 'lighter'; motas(g, low ? 14 : 46, 871, -52, 22, ['#ff9a3a', '#ffd27a'], 1.5, 0.9); g.restore(); g.globalAlpha = 1;
      },
    },
  };
  // ---------------------------------------------------------------- lo que se ve fuera del mapa en pantallas anchas: la época flota en el túnel del tiempo
  // el borde se desmigaja: pedazos del propio suelo de la época (recortados de su foto una sola vez) que se desprenden y se alejan flotando
  let PED = null; const pedir = () => {
    const im = artGet('era_' + curEra); if (!im) return null; if (PED && PED.e === curEra) return PED; const q = im.width / 1600, L = []; PED = { e: curEra, L };
    // la orilla: un solo contorno roto alrededor de todo el mapa, a un paso de donde se frena, con su canto de tierra, grietas y el filo encendido; cuatro tiras ya pintadas
    const C = [], sale = n => srnd(n, 921) < 0.16 ? 5 : 13 + 25 * srnd(n, 922) ** 1.3; for (let l = 0, n = 0; l < 4; l++) for (let u = 0; u < 1600 - 14; u += 13 + 38 * srnd(n, 923), n++) { const e = sale(n), a = u < 20 ? -e * 0.7 : u; C.push([[a, -e], [1600 + e, a], [1600 - a, 1600 + e], [-e, 1600 - a]][l]); } const O = new Path2D(); C.forEach((p, k) => k ? O.lineTo(p[0], p[1]) : O.moveTo(p[0], p[1])); O.closePath(); PED.O = O; const Z = 1.5;
    PED.T = [[-60, -60, 1720, 60], [-60, 1600, 1720, 70], [-60, 0, 60, 1600], [1600, 0, 70, 1600]].map(([x, y, w, h]) => {
      const c = document.createElement('canvas'); c.width = w * Z; c.height = h * Z; const g = c.getContext('2d'); g.setTransform(Z, 0, 0, Z, -x * Z, -y * Z);
      for (let z = 15; z > 0; z--) { g.save(); g.translate(z * 0.45, z * 0.9); g.fillStyle = z > 11 ? '#150d1a' : z > 5 ? (z % 3 ? '#33222c' : '#241722') : '#4a3540'; g.fill(O); g.restore(); }
      g.save(); g.clip(O); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) { g.save(); g.translate(a > 0 ? 3200 : 0, b > 0 ? 3200 : 0); g.scale(a ? -1 : 1, b ? -1 : 1); g.drawImage(im, 0, 0, 1600, 1600); g.restore(); }   // el suelo sigue en espejo: sin costura con el mapa
      g.lineJoin = 'round'; for (const [x0, y0, x1, y1] of [[0, 0, -44, 0], [1600, 0, 1644, 0], [0, 0, 0, -44], [0, 1600, 0, 1644]]) { const G = g.createLinearGradient(x0, y0, x1, y1); G.addColorStop(0, 'rgba(28,12,34,0)'); G.addColorStop(1, 'rgba(28,12,34,.5)'); g.fillStyle = G; g.fillRect(-60, -60, 1730, 1730); }   // se apaga hacia el filo, sin escalón en el límite de la foto
      g.lineCap = 'round'; for (let k = 0; k < C.length; k += 2) { const p = C[k], v = p[0] < 0 ? [1, 0] : p[0] > 1600 ? [-1, 0] : p[1] < 0 ? [0, 1] : [0, -1], L = Math.max(-p[0], -p[1], p[0] - 1600, p[1] - 1600) * (0.5 + 0.4 * srnd(k, 924)); g.beginPath(); g.moveTo(p[0], p[1]); let X = p[0], Y = p[1]; for (let m = 0; m < 3; m++) { const q = (srnd(k * 3 + m, 925) - 0.5) * 11; X += v[0] * L / 3 + v[1] * q; Y += v[1] * L / 3 + v[0] * q; g.lineTo(X, Y); } g.lineWidth = 2.2; g.strokeStyle = 'rgba(22,10,24,.75)'; g.stroke(); }
      g.restore(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,206,140,.8)'; g.stroke(O); return { c, x, y, w, h };
    });
    for (let n = 192; n < 272; n++) {
      const lado = n % 4, cap = n < 240 ? 1 : 2, u = ((Math.floor(n / 4) + srnd(n, 911)) / (cap === 1 ? 12 : 8) * 1600) % 1600, r = [0, 27, 17][cap] * (0.65 + srnd(n, 912) * 0.8), d = [0, 74 + srnd(n, 913) * 60, 140 + srnd(n, 913) * 200][cap], N = 6 + n % 3, S = Math.ceil(r * 2.5), c = document.createElement('canvas'); c.width = c.height = S * 2; const g = c.getContext('2d');
      const bx = lado === 0 ? 0 : lado === 1 ? 1600 : u, by = lado === 2 ? 0 : lado === 3 ? 1600 : u, sx = clamp(bx, r * 1.3, 1600 - r * 1.3), sy = clamp(by, r * 1.3, 1600 - r * 1.3), P = new Path2D(); for (let k = 0; k < N; k++) { const a = (k + 0.7 * srnd(n * 9 + k, 914)) * TAU / N, R = r * (0.72 + 0.5 * srnd(n * 9 + k, 915)); P[k ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } P.closePath();
      g.setTransform(2, 0, 0, 2, S, S); for (let z = 7; z > 0; z--) { g.save(); g.translate(z * 0.75, z * 1.1); g.fillStyle = z > 4 ? '#1c1220' : '#3a2836'; g.fill(P); g.restore(); } g.save(); g.clip(P); g.drawImage(im, (sx - r * 1.3) * q, (sy - r * 1.3) * q, r * 2.6 * q, r * 2.6 * q, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); g.restore(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,214,150,.55)'; g.stroke(P);
      L.push({ c, S: S / 2, x: bx + (lado === 0 ? -d : lado === 1 ? d : 0), y: by + (lado === 2 ? -d : lado === 3 ? d : 0), v: lado, cap, n });
    } return PED;
  };
  const pedazos = (g, cx, cy, t, low, pegados) => {
    const D = pedir(); if (!D) return; if (pegados) { for (const o of D.T) { const x0 = Math.max(o.x, cx), y0 = Math.max(o.y, cy), x1 = Math.min(o.x + o.w, cx + VW), y1 = Math.min(o.y + o.h, cy + VH); if (x1 > x0 && y1 > y0) g.drawImage(o.c, (x0 - o.x) * 1.5, (y0 - o.y) * 1.5, (x1 - x0) * 1.5, (y1 - y0) * 1.5, x0 - cx, y0 - cy, x1 - x0, y1 - y0); } return; }
    for (let i = D.L.length - 1; i >= 0; i--) { const o = D.L[i]; if (low && o.cap === 2) continue; const f = (t * 0.03 + srnd(o.n, 916)) % 1, m = f * 90 + Math.sin(t * 0.5 + o.n) * 5, x = o.x - cx + (o.v === 0 ? -m : o.v === 1 ? m : Math.sin(t * 0.3 + o.n) * o.cap * 6), y = o.y - cy + (o.v === 2 ? -m : o.v === 3 ? m : Math.sin(t * 0.3 + o.n) * o.cap * 6); if (x < -90 || y < -90 || x > VW + 90 || y > VH + 90) continue;
      g.globalAlpha = Math.min(1, f * 5, (1 - f) * 3); g.save(); g.translate(x, y); g.rotate((srnd(o.n, 917) - 0.5) * 2 + t * (srnd(o.n, 918) - 0.5) * 0.5); const k = 1 - f * 0.3; g.drawImage(o.c, -o.S * k, -o.S * k, o.S * 2 * k, o.S * 2 * k); g.restore(); }
  };
  const tunel = (g, cx, cy, t, low) => {
    if (cx >= 0 && cy >= 0 && cx + VW <= 1600 && cy + VH <= 1600) return; const X = 800 - cx, Y = 800 - cy; g.save(); g.fillStyle = '#120a14'; g.fillRect(0, 0, VW, VH); g.beginPath(); g.rect(0, 0, VW, VH); g.rect(-cx, -cy, 1600, 1600); g.clip('evenodd'); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) { const a = t * 0.05 + k * TAU / 6; g.globalAlpha = 0.62; g.drawImage(cdSoft(['90,44,170', '190,84,24', '40,70,180'][k % 3]), X + Math.cos(a) * 1080 - 640, Y + Math.sin(a) * 940 - 640, 1280, 1280); }
    if (!low) { efCiclon(g, X, Y, 1750, t * 0.1, 0.5, '110,60,200', '255,196,120'); efCiclon(g, X, Y, 1350, -t * 0.07 + 2, 0.32, '220,110,40', '255,226,180', -1); g.globalCompositeOperation = 'lighter'; }
    g.lineCap = 'round'; for (let k = 0; k < (low ? 8 : 20); k++) { const f = (k / 20 + t * 0.018) % 1, R = 820 + f * 900, w = (0.1 + srnd(k, 901) * 0.16) * (k % 2 ? 1 : -1), a0 = srnd(k, 902) * TAU + t * w, L = 0.35 + srnd(k, 903) * 1.3; g.globalAlpha = 0.5 * Math.sin(Math.PI * f); g.strokeStyle = ['#ffb45a', '#c88aff', '#ffe0a8'][k % 3]; g.lineWidth = 1 + srnd(k, 904) * 3; g.beginPath(); g.arc(X, Y, R, a0, a0 + L); g.stroke(); }
    for (let k = 0; k < (low ? 5 : 12); k++) { const u = t * (0.02 + srnd(k, 905) * 0.03) + srnd(k, 906), a = u * TAU, R = 900 + srnd(k, 907) * 420, x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R * 0.9, r = 9 + srnd(k, 908) * 20; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.5 + k) * 0.5); g.globalAlpha = 0.55; g.strokeStyle = k % 2 ? '#ffc27a' : '#d8b0ff'; g.lineWidth = 2; efCirc(g, 0, 0, r); g.beginPath(); for (const [w, l] of [[1.4, 0.72], [0.2, 0.46]]) { g.moveTo(0, 0); g.lineTo(Math.cos(t * w + k) * r * l, Math.sin(t * w + k) * r * l); } for (let q = 0; q < 12; q++) { const b = q * TAU / 12; g.moveTo(Math.cos(b) * r * 0.86, Math.sin(b) * r * 0.86); g.lineTo(Math.cos(b) * r * 0.96, Math.sin(b) * r * 0.96); } g.stroke(); g.restore(); }   // relojes perdidos
    for (const [x, y, w, h] of [[-cx - 46, -cy, 92, 1600], [1600 - cx - 46, -cy, 92, 1600], [-cx, -cy - 46, 1600, 92], [-cx, 1600 - cy - 46, 1600, 92]]) { g.globalAlpha = 0.4 + 0.08 * Math.sin(t * 2); g.drawImage(cdSoft('255,170,80'), x, y - (h > w ? 200 : 0), w, h + (h > w ? 400 : 0)); } g.globalCompositeOperation = 'source-over'; pedazos(g, cx, cy, t, low); g.restore(); g.globalAlpha = 1;
  };
  const LUZ = { oficina: 0.14, prehistoria: 0.1, vikinga: 0.14, medieval: 0.12, futuro: 0.2, oeste: 0.08, egipto: 0.06, hielo: 0.03, destruccion: 0.2 }; Object.defineProperty(BIOMES.agencia, 'dark', { get: () => LUZ[curEra] });   // la penumbra de cada época
  const enPoza = (x, y) => (FT_DATA.agencia.poza || []).some(W => W[0] === 'agua' && W.path && x > W.box[0] && y > W.box[1] && x < W.box[0] + W.box[2] && y < W.box[1] + W.box[3] && ftTest.isPointInPath(W.path, x, y));   // manantial, oasis y charco: quien los pisa hace ondas
  for (const k of ERA) { const E = EP[k], f = E.ground; E.bajo = tunel; E.wet = enPoza; E.ground = function (g, t, low) { const cx = cam.x, cy = cam.y; if (cx < 0 || cy < 0 || cx + VW > 1600 || cy + VH > 1600) { g.save(); g.translate(cx, cy); pedazos(g, cx, cy, t, low, true); g.restore(); g.globalAlpha = 1; if (!low && PED && PED.O && cx + VW > 1600) for (const W of FT_DATA.agencia.poza || []) if (W.box && W.box[0] + W.box[2] > 1610) { g.save(); g.beginPath(); g.rect(1600, -60, 70, 1720); g.clip(); g.clip(PED.O); ftPoza(g, W, t, low); g.restore(); } }   // el agua viva sigue hasta el filo roto
    manecillas(g, t); f.call(E, g, t, low); if (!low) { let n = 0, q = null; for (const e of enemies) if (cdSee(e.x, e.y, 40) && enPoza(e.x, e.y)) { if (++n > 24) break; if (!q) { q = new Path2D(); for (const W of FT_DATA.agencia.poza) if (W[0] === 'agua' && W.path) q.addPath(W.path); g.save(); g.clip(q); } cdRipple(g, e.x, e.y, t + e.x * 0.01); } if (q) g.restore(); } }; }   // las ondas mueren en la orilla
  Object.defineProperty(FT, 'agencia', { get: () => EP[curEra] }); Object.defineProperty(FT_DATA, 'agencia', { get: () => FT_DATA['era_' + curEra] });
}
