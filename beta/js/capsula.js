'use strict';
// =============================================================== cápsula de batalla (beta)
// En la base te subes con la E: se cierra, enciende motores y sale disparada al cielo; luego cae en el mapa, revienta el suelo y te bajas.
//   · me.capL   segundos desde que te has subido (lo pone el anfitrión en lobbyUpdate; viaja al invitado, que ve lo mismo)
//   · Q.cae     lo que le queda de caída a cada jugador (también viaja). Mientras dura no se mueve, no ataca y no le hacen daño
// Hoja: img/arte/capsula.webp (beta/arte/capsula.py): plataforma, cuerpo abierto y compuerta, tres celdas de 200 unidades.
const Capsula = (() => {
  const { sin, cos, PI, min, max, hypot, floor, ceil } = Math, SUBE = .42, CIERRA = .86, FUEGO = 1.5, FIN = 2.8;   // despegue
  const CAE = 2.15, GOLPE = 1.15, ABRE = .95, SALE = .42, MED = 46;   // aterrizaje: segundos que quedan
  const sat = v => max(0, min(1, v)), sale = v => 1 - (1 - sat(v)) ** 3, S = v => { v = sat(v); return v * v * (3 - 2 * v); }, mez = (a, b, f) => a + (b - a) * f, sd = (i, k) => srnd(i, k), pocos = () => OPT.fx === 'bajo', T = () => game.t;
  const quien = () => players.find(q => q.capL > 0), rgb = () => cdTono(curBiome === 'base' ? cdTema()[0] : (CD_TEMAS[curBiome] || ['255,150,60'])[0]);
  const HUMO = '#eef1f7', LLAMA = { mid: '#ff8a1f', deep: '#d8401a', light: '#ffc94a', hot: '#fff6d8' };
  function cel(i, x, y, k = 1, rot = 0) { const im = artGet('capsula'); if (!im) return; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(im, i * 600, 0, 600, 600, -100 * k, -100 * k, 200 * k, 200 * k); ctx.restore(); }
  function tapa(x, y, k, u, rot = 0) {   // u: 0 cerrada, 1 abierta. Cada mitad gira sobre su bisagra, a los lados
    if (u <= .001) return cel(2, x, y, k, rot); const im = artGet('capsula'); if (!im) return; const z = 1 + .12 * sin(PI * min(1, u));
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(k * z, k * z); ctx.translate(s * (MED + 31 * u), 0); ctx.scale(1 - .52 * u, 1); ctx.drawImage(im, s < 0 ? 1200 : 1500, 0, 300, 600, s < 0 ? -100 + MED : -MED, -100, 100, 200); ctx.restore(); }
  }
  const luz = (x, y, r, c, a) => { if (a <= .01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = min(1, a); ctx.drawImage(cdSoft(c), x - r, y - r, r * 2, r * 2); ctx.restore(); };
  const sombra = (x, y, r, a) => { ctx.save(); ctx.globalAlpha = a; ctx.drawImage(cdSoft('10,12,22'), x - r, y - r, r * 2, r * 2); ctx.restore(); };
  function bocan(col, f, x, y, R, giro, al) {   // bocanada de humo con cuerpo (hoja fx-humo, ocho instantes), teñida del color que toque
    const im = artGet('fx-humo'); if (!im || f <= 0 || f >= 1) return; const h = rkSpr('kphumo' + col, 1024, g => { g.drawImage(im, 0, 0, 1024, 512); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, 1024, 512); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, 1024, 512); g.globalCompositeOperation = 'screen'; g.globalAlpha = .28; g.drawImage(im, 0, 0, 1024, 512); }), n = min(7, floor(f * 8)), L = R * 1.45;
    ctx.save(); ctx.globalAlpha = min(1, al === undefined ? 1 : al) * min(1, f * 9); ctx.translate(x, y); ctx.rotate(giro); ctx.drawImage(h, n % 4 * 256, (n >> 2) * 256, 256, 256, -L, -L, L * 2, L * 2); ctx.restore();
  }
  function corona(x, y, t, n, r0, r1, R, seg, sem, tono) {   // humo que sale de debajo a ras de suelo y se abre en corro
    if (pocos()) n = ceil(n / 2);
    for (let i = 0; i < n; i++) { const f = (t - sd(i, sem) * .22) / (seg * (.75 + .4 * sd(i, sem + 1))); if (f <= 0 || f >= 1) continue; const a = i * TAU / n + sd(i, sem + 2) * .7, d = r0 + (r1 - r0) * (1 - (1 - f) ** 2.4) * (.75 + .4 * sd(i, sem + 3)); bocan(tono || HUMO, .02 + f * .96, x + cos(a) * d, y + sin(a) * d, R * (.62 + .75 * f), a + f * .8 * (i % 2 ? 1 : -1), 1); }
  }
  function motor(x, y, k, t, fuerza) {   // el chorro visto desde arriba: solo asoma por los bordes
    luz(x, y, 118 * k * (1 + .06 * sin(t * 47)), '255,150,50', .75 * fuerza); luz(x, y, 84 * k, '255,225,150', .7 * fuerza); if (pocos()) return;
    ctx.save(); const tono = Volumen.fuego(LLAMA); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + PI / 8 * (i % 2 ? .15 : -.15), f = (t * 3.1 + sd(i, 41)) % 1, d = (50 + 20 * f) * k; Volumen.pon('llamas', tono, .15 + f * .8, x + cos(a) * d, y + sin(a) * d, 21 * k * fuerza, a + PI / 2, .9 * (1 - f)); } ctx.restore();
  }
  function reentrada(x, y, k, t, f) {   // cae al rojo: el morro empuja aire ardiendo que se escapa hacia fuera
    luz(x, y, 150 * k, '255,110,25', .6 * f); luz(x, y, 84 * k, '255,220,140', .6 * f); ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < (pocos() ? 14 : 30); i++) { const q = (t * (2.6 + sd(i, 51)) + sd(i, 52)) % 1, a = i * TAU / 30 + sd(i, 53) * .2, d0 = (46 + 66 * q) * k, L = (18 + 26 * sd(i, 54)) * k * (1 - q); ctx.globalAlpha = f * (1 - q) * .9; ctx.strokeStyle = i % 3 ? '#ffa43a' : '#fff0b8'; ctx.lineWidth = (7 - 5 * q) * k; ctx.beginPath(); ctx.moveTo(cos(a) * d0, sin(a) * d0); ctx.lineTo(cos(a) * (d0 + L), sin(a) * (d0 + L)); ctx.stroke(); } ctx.restore();
  }
  const crater = () => rkSpr('kpcrater', 640, (g, Z) => {   // suelo hundido y rajado, con cascotes en el borde
    const c = Z / 2; let q = g.createRadialGradient(c, c, 60, c, c, 250); q.addColorStop(0, 'rgba(14,10,14,.82)'); q.addColorStop(.42, 'rgba(24,17,18,.62)'); q.addColorStop(.7, 'rgba(34,24,22,.26)'); q.addColorStop(1, 'rgba(34,24,22,0)'); g.fillStyle = q; g.fillRect(0, 0, Z, Z); g.lineJoin = g.lineCap = 'round';
    const raja = (x, y, a, L, w, n) => { const P = [[x, y, w]]; for (let i = 1; i <= 7; i++) { a += (sd(n * 9 + i, 61) - .5) * .75; x += cos(a) * L / 7; y += sin(a) * L / 7; P.push([x, y, w * (1 - i / 7.4)]); if (i === 3 && w > 7) raja(x, y, a + (n % 2 ? .8 : -.8), L * .45, w * .55, n + 40); } for (const [dx, col, m] of [[2, 'rgba(255,236,205,.3)', 1], [0, 'rgba(12,8,12,.9)', 1]]) for (let i = 1; i < P.length; i++) { g.strokeStyle = col; g.lineWidth = P[i - 1][2] * m; g.beginPath(); g.moveTo(P[i - 1][0] + dx, P[i - 1][1] + dx); g.lineTo(P[i][0] + dx, P[i][1] + dx); g.stroke(); } };
    for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + sd(i, 62) * .3; raja(c + cos(a) * 96, c + sin(a) * 96, a, 110 + 95 * sd(i, 63), 12 - 4 * sd(i, 64), i); }
    for (let i = 0; i < 34; i++) { const a = i * TAU / 34 + sd(i, 65) * .15, d = 158 + 60 * sd(i, 66), r = 7 + 13 * sd(i, 67), x = c + cos(a) * d, y = c + sin(a) * d, n = 6, P = Array.from({ length: n }, (_, j) => { const b = j * TAU / n + sd(i * 7 + j, 68), k = r * (.75 + .4 * sd(i * 7 + j, 69)); return [x + cos(b) * k, y + sin(b) * k]; }); const pol = (dx, dy, f, col) => { g.fillStyle = col; g.beginPath(); P.forEach(([X, Y], j) => g[j ? 'lineTo' : 'moveTo'](x + (X - x) * f + dx, y + (Y - y) * f + dy)); g.closePath(); g.fill(); }; pol(4, 5, 1.05, 'rgba(8,6,12,.45)'); pol(0, 0, 1, '#3f3738'); pol(-.8, -.8, .86, '#75696a'); pol(-r * .16, -r * .18, .5, '#a2979a'); }
  });
  // ---------------------------------------------------------------- el cielo: la escena se aleja o se acerca entre nubes
  let foto = null, masc = null;
  const NUB = [[70, 380], [330, 470], [150, 560], [420, 330]];
  function nube(i, x, y, r, rot, al) {   // cuatro nubes sueltas, recortadas de la hoja con el borde deshecho
    const im = artGet('nubes'); if (!im || al <= .01) return; i %= 4; const h = rkSpr('kpnube' + i, 512, (g, Z) => { g.drawImage(im, NUB[i][0], NUB[i][1], 460, 460, 0, 0, Z, Z); g.globalCompositeOperation = 'destination-in'; const m = document.createElement('canvas'); m.width = m.height = Z; const q = m.getContext('2d'); for (let k = 0; k < 11; k++) { const a = k * TAU / 10, d = k ? 92 + 44 * sd(k + i * 20, 74) : 0, X = Z / 2 + cos(a) * d * 1.25, Y = Z / 2 + sin(a) * d * .8, R = k ? 78 + 46 * sd(k + i * 20, 75) : 150, w = q.createRadialGradient(X, Y, R * .45, X, Y, R); w.addColorStop(0, '#000'); w.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = w; q.fillRect(0, 0, Z, Z); } g.drawImage(m, 0, 0); });
    ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(h, -r, -r, r * 2, r * 2); ctx.restore();
  }
  function cielo(z, px, py, v, dir) {   // z: tamaño del suelo (1 = de cerca); v: avance 0-1; dir 1 sube, -1 baja
    const C = ctx.canvas, W = max(2, C.width >> 1), H = max(2, C.height >> 1), D = DPR * ZOOM; if (!foto) foto = document.createElement('canvas'); if (foto.width !== W || foto.height !== H) { foto.width = W; foto.height = H; masc = null; }
    if (!masc) { masc = document.createElement('canvas'); masc.width = W >> 2; masc.height = H >> 2; const m = masc.getContext('2d'); m.scale(masc.width / 2, masc.height / 2); m.translate(1, 1); const q = m.createRadialGradient(0, 0, .5, 0, 0, 1); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = q; m.fillRect(-1, -1, 2, 2); }
    const g = foto.getContext('2d'), n = S((1 - z) * 3.2); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(C, 0, 0, W, H); g.globalCompositeOperation = 'destination-in'; g.drawImage(masc, 0, 0, W, H);
    ctx.save(); ctx.globalAlpha = n; ctx.globalCompositeOperation = 'source-over'; const q = ctx.createRadialGradient(px, py, 0, px, py, hypot(VW, VH) * .6); q.addColorStop(0, '#a9d6f5'); q.addColorStop(.5, '#6fb0e6'); q.addColorStop(1, '#3f7cc4'); ctx.fillStyle = q; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true; ctx.drawImage(foto, px - VW * z / 2 + (VW / 2 - px) * z, py - VH * z / 2 + (VH / 2 - py) * z, VW * z, VH * z);
    const R = hypot(VW, VH) * .5, N = pocos() ? 9 : 20; for (let i = 0; i < N; i++) { let u = v * 1.9 - .12 - i / N * .95; if (u <= 0 || u >= 1) continue; const p = dir > 0 ? .34 + 4.6 * u * u : .34 + 4.6 * (1 - u) ** 2, a = i * 2.39996 + 1, d = R * (.62 + .3 * sd(i, 71)) / p; nube(i, px + cos(a) * d, py + sin(a) * d, R * .66 / p, a + i, sat(u * 7) * sat((1 - u) * 5) * sat((p - .36) * 1.7)); }
    ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; for (let i = 0; i < (pocos() ? 10 : 26); i++) { const u = (v * 3.2 + sd(i, 72)) % 1, w = dir > 0 ? 1 - u : u, a = sd(i, 73) * TAU, d = R * (.2 + .95 * w), L = R * .16 * w; ctx.globalAlpha = .4 * sin(PI * u) * n; ctx.lineWidth = 1 + 3 * w; ctx.beginPath(); ctx.moveTo(px + cos(a) * d, py + sin(a) * d); ctx.lineTo(px + cos(a) * (d + L), py + sin(a) * (d + L)); ctx.stroke(); }
    ctx.restore();
  }
  const velo = a => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = min(1, a); ctx.fillStyle = '#f3f8ff'; ctx.fillRect(0, 0, VW, VH); ctx.restore(); };
  // ---------------------------------------------------------------- en la base
  function base(x, y, near) {   // la llama ciudadela.js: plataforma, cápsula y luces del color del mapa elegido
    if (!cdSee(x, y, 260)) return; const t = T(), L = quien(), l = L ? L.capL : 0, c = rgb(), [, forma] = cdTema(), arde = sat((l - CIERRA) / (FUEGO - CIERRA));
    luz(x, y, 150, c, .3 + .2 * near + .08 * sin(t * 2.2)); cel(0, x, y);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .13, k = l ? (l > CIERRA ? .5 + .5 * sin(t * 30) : 1) : max(0, sin(t * 2.4 - i * TAU / 12)) ** 3 + .15; luz(x + cos(a) * 74, y + sin(a) * 74, 13 + 5 * k, l > CIERRA ? '255,70,50' : c, .35 + .65 * k); }
    if (arde) { luz(x, y, 60 + 60 * arde, '255,140,40', .9 * arde); }
    if (l > FUEGO) { sombra(x + 60 * sat((l - FUEGO) * 1.6), y + 70 * sat((l - FUEGO) * 1.6), 66, .75 * (1 - sat((l - FUEGO) * 1.3))); return; }
    const v = arde * 1.6; sombra(x + 5, y + 8, 78, .5); cel(1, x + sin(t * 71) * v, y + cos(t * 83) * v); if (!l) { tapa(x, y, 1, 1); if (!pocos()) { for (const s of [-1, 1]) { const f = (t * .42 + (s > 0 ? .5 : 0)) % 1; if (f < .5) bocan(HUMO, .04 + f * 1.9, x + s * (62 + 40 * f), y + 38 + 16 * f, 10 + 26 * f, s + f, .75); } } }
    luz(x, y, 42, c, .22 + .2 * near + .06 * sin(t * 3)); if (!l) cdEscapa(ctx, x, y, t, forma, c);
  }
  function sobre(cx, cy) {   // por encima de las fichas y por debajo del cielo
    if (game.lobby) { const L = quien(); if (!L) return; const l = L.capL, x = LOBBY.start.x - cx, y = LOBBY.start.y - cy, t = T(), v = sat((l - CIERRA) / .5) * 1.8;
      if (l <= FUEGO) tapa(x + sin(t * 71) * v, y + cos(t * 83) * v, 1, l < SUBE ? 1 : 1 - S((l - SUBE) / (CIERRA - SUBE - .1)) + .06 * sin(PI * sat((l - CIERRA + .1) / .12)));
      if (l > CIERRA) corona(x, y, l - CIERRA, 12, 40, 118, 26, 1.1, 81); if (l > FUEGO - .06) { corona(x, y, l - FUEGO + .06, 22, 20, 250, 58, 1.35, 91); const f = (l - FUEGO) / .55; if (f > 0 && f < 1) { ctx.save(); Volumen.pon('bola', Volumen.fuego(LLAMA), f, x, y, 92, 1, 1); ctx.restore(); luz(x, y, 300, '255,190,90', .8 * (1 - f)); } }
      return; }
    for (const r of R) { const x = r.x - cx, y = r.y - cy, e = T() - r.t0; if (e < .75) tapa(x, y, 1, abre(e), r.a); if (e < 1.7) { corona(x, y, e, 20, 34, 190, 46, 1.15, 101, r.polvo[1]); } }
  }
  const abre = e => { const u = (e - (GOLPE - ABRE)) / .34; return u <= 0 ? 0 : u >= 1 ? 1 : 1 - (1 - u) ** 3 + .1 * sin(PI * u); };
  // ---------------------------------------------------------------- en el mapa: cápsulas que han caído (cada cliente lleva su lista)
  const R = [];
  function suelo(cx, cy) { for (const r of R) { const x = r.x - cx, y = r.y - cy, e = T() - r.t0; if (x < -260 || y < -260 || x > VW + 260 || y > VH + 260) continue; const s = r.va ? (T() - r.va) / 1.1 : 0, k = .55 + .45 * sale(e * 6); ctx.save(); ctx.globalAlpha = 1; ctx.translate(x, y); ctx.rotate(r.a); ctx.drawImage(crater(), -165 * k, -165 * k, 330 * k, 330 * k); ctx.restore(); if (s > .05) { if (s < 1) corona(x, y, s * 1.1, 14, 20, 150, 40, 1.1, 111); continue; } if (r.va) continue; const f = e / .5; if (f < 1) { ctx.save(); Volumen.pon('bola', Volumen.fuego(LLAMA), f, x, y, 150, 2, 1); ctx.restore(); luz(x, y, 240, '255,170,80', .5 * (1 - f) ** 2); } sombra(x + 6, y + 9, 80, .55); cel(1, x, y, 1, r.a); if (e >= .75) tapa(x, y, 1, 1, r.a); if (e > .8 && !pocos()) { const f = (e * .5) % 1, k2 = max(.25, 1 - e / 30); bocan('#b9bdc9', .05 + f * .9, x - 40 - 22 * f, y - 36 - 36 * f, 11 + 24 * f, 1 + f, .8 * k2); } }
    if (!game.lobby) for (const Q of players) if (Q.cae > GOLPE) { const f = sat((CAE - Q.cae) / (CAE - GOLPE)), x = Q.capX - cx, y = Q.capY - cy; sombra(x, y, 150 - 78 * f, .2 + .55 * f); luz(x, y, 120 - 50 * f, '255,130,40', .5 * f * f); } }
  function vuela(x, y, k, t, fuerza) { motor(x, y, k, t, fuerza); cel(1, x, y, k); cel(2, x, y, k); }   // la cápsula sola, para la pantalla de carga (precarga.js)
  function aire(cx, cy) { vuelo(cx, cy); if (me && !game.lobby && !game.vs && me.cae > SALE) letrero(); }
  function letrero(e, s, alto) {   // a dónde llegas: el nombre del mapa entra letra a letra entre las nubes y se va cuando se abre la cápsula
    const n = (BIOMES[curBiome] || {}).name; if (!n) return; if (e === undefined) { e = CAE - me.cae; s = sat((me.cae - SALE) / .22); } const g = ctx, k = min(64, VW / (n.length * .68 + 1)), y = (alto || VH * .2) - 16 * (1 - s); g.save(); g.globalAlpha = s; g.font = `900 ${k}px Inter, "Segoe UI", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const w = g.measureText(n).width, x = VW / 2 - w / 2, L = [...n], F = (dy, pinta) => { for (let i = 0; i < L.length; i++) { const u = sat((e - .12 - i * .028) / .2), b = 1 - (1 - u) ** 3, a = g.measureText(n.slice(0, i)).width; if (u > 0) { g.globalAlpha = s * sat(u * 2); pinta(L[i], x + a, y + dy - 26 * (1 - b)); } } };
    g.lineWidth = k * .24; g.strokeStyle = '#17121d'; F(k * .07, (c, X, Y) => g.strokeText(c, X, Y)); F(0, (c, X, Y) => g.strokeText(c, X, Y)); g.fillStyle = '#ffffff'; F(0, (c, X, Y) => g.fillText(c, X, Y));
    const b = S((e - .3) / .4), l = min(w * .6, 260) * b; g.globalAlpha = s; if (l > 4) { g.fillStyle = '#17121d'; g.fillRect(VW / 2 - l / 2 - 4, y + k * .72 - 4, l + 8, 14); g.fillStyle = `rgb(${rgb()})`; g.fillRect(VW / 2 - l / 2, y + k * .72, l, 6); } g.restore();
  }
  function vuelo(cx, cy) {
    const t = T(), L = game.lobby && quien();
    if (L && L.capL > FUEGO) { const f = sat((L.capL - FUEGO) / (FIN - FUEGO)), q = sat((f - .26) / .74), z = mez(1, .07, q ** .8 * q ** .6), x0 = LOBBY.start.x - cx, y0 = LOBBY.start.y - cy, m = S(q * 1.5), x = mez(x0, VW / 2, m), y = mez(y0, VH / 2, m), k = 1 + .5 * S(f / .3) - .12 * q, tr = (1 - q) * 2.4; if (q > 0) cielo(z, x, y, q, 1); const X = x + sin(t * 91) * tr, Y = y + cos(t * 77) * tr; const g0 = .9 * q * q; motor(X, Y, k, t, .8 + .2 * f); cel(1, X, Y, k, g0); cel(2, X, Y, k, g0); velo((f - .84) / .15); return; }
    if (game.lobby) return; for (const r of R) if (r.va) { const s = (t - r.va) / 1.1; if (s < 1) { const k = 1 + 2.6 * s ** 2.2, x = r.x - cx, y = r.y - cy - 40 * s * s; ctx.save(); motor(x, y, k, t, 1 - s); ctx.globalAlpha = 1 - S((s - .45) / .5); cel(1, x, y, k, r.a); cel(2, x, y, k, r.a); ctx.restore(); } }
    for (const Q of players) if (Q !== me && Q.cae > GOLPE) { const f = sat((CAE - Q.cae) / (CAE - GOLPE)); if (f <= 0) continue; const k = 1 + 3.4 * (1 - f) ** 1.4, x = Q.capX - cx, y = Q.capY - cy; ctx.save(); ctx.globalAlpha = sat(f * 3); reentrada(x, y, k, t, f); cel(1, x, y, k, Q.capA || 0); cel(2, x, y, k, Q.capA || 0); ctx.restore(); }
    if (!me || !(me.cae > GOLPE)) return; const f = sat((CAE - me.cae) / (CAE - GOLPE)), q = sat(f / .84), z = mez(.1, 1, q ** 2.1), x1 = me.capX - cx, y1 = me.capY - cy, m = S((q - .3) / .7), x = mez(VW / 2, x1, m), y = mez(VH / 2, y1, m), k = f < .84 ? 1.5 : mez(1.5, 1, ((f - .84) / .16) ** 2), tr = 2.2; if (z < .999) cielo(z, x, y, q, -1); const X = x + sin(t * 91) * tr, Y = y + cos(t * 77) * tr; const g0 = (me.capA || 0) - .9 * (1 - S(q)); reentrada(X, Y, k, t, S(q * 1.6)); cel(1, X, Y, k, g0); cel(2, X, Y, k, g0); velo(1 - f / .14); 
  }
  // ---------------------------------------------------------------- lógica
  function lanza(A, dt) {   // desde lobbyUpdate, con lobbyAnim.phase === 'war'. Devuelve true cuando ya se ha cambiado de mapa
    const X = LOBBY.start.x, Y = LOBBY.start.y, l = me.capL = A.t, f = S(l / SUBE), paso = (n, s, fn) => { if ((A.e || 0) < n && l >= s) { A.e = n; fn(); } }; me.x = mez(A.sx, X, f); me.y = mez(A.sy, Y + 2, f); me.vx = me.vy = 0; me.moving = false; if (l < SUBE) me.angle = Math.atan2(Y - A.sy, X - A.sx); else me.angle += (PI / 2 - me.angle) * min(1, dt * 14);
    paso(1, SUBE, () => { sfx('kpcierra'); ftPreload(mapaQueToca()); }); paso(2, CIERRA - .08, () => { sfx('kpclac'); game.shake = max(game.shake, 5); for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; particles.push({ x: X, y: Y - 40 + i * 6, vx: s * rand(60, 190), vy: rand(-50, 50), t: 0, life: rand(.2, .42), color: i % 3 ? '#ffd27a' : '#ffffff', size: 3 }); } });
    paso(3, FUEGO - .1, () => { sfx('kpvuela'); game.shake = max(game.shake, 15); }); if (l > CIERRA && l < FUEGO) game.shake = max(game.shake, 1 + 5 * (l - CIERRA)); if (l > FUEGO && l < FUEGO + .7) game.shake = max(game.shake, 6);
    if (l < FIN) return false; lobbyAnim = null; me.capL = 0; Precarga.va(() => { newGame(lastCharIdx); if (!game.lobby) cae(); }); return true;
  }
  function salta() { if (lobbyAnim && lobbyAnim.phase === 'war' && lobbyAnim.t > SUBE && lobbyAnim.t < FIN - .3) { lobbyAnim.t = FIN - .3; lobbyAnim.e = 3; } }   // otra vez la E: directo al cielo
  const lista = () => Precarga.lista();   // ¿ha llegado ya la foto del mapa y están hechos los enemigos?
  function cae(solo) {   // todos (o uno que llega tarde) caen del cielo donde iban a aparecer
    if (!game || game.lobby || game.inspect || game.mode === 'hielo' || (game.vs && game.vs.f === 1 && !game.vs.e)) return; const usados = solo ? R.map(r => [r.x, r.y]) : [], vale = (x, y, r) => x > r && y > r && x < WORLD.w - r && y < WORLD.h - r && sitioLibre(x, y, r);
    for (const Q of solo ? [solo] : [me, ...players.filter(q => q !== me)]) { const cx = game.vs ? Q.x : me.x, cy = game.vs ? Q.y : me.y;
      if (Q.dead) continue; Q.capL = 0; let bx = Q.x, by = Q.y, ok = false; for (let k = 0; k < 90 && !ok; k++) { const a = k * 2.39996, d = (Q === me || game.vs) && !k ? 0 : 26 * Math.sqrt(k) * 1.25 + (Q === me || game.vs ? 0 : 60), x = cx + cos(a) * d, y = cy + sin(a) * d; if (vale(x, y, 58) && usados.every(u => hypot(u[0] - x, u[1] - y) > 168)) { bx = x; by = y; ok = true; } }
      usados.push([bx, by]); Q.capX = bx; Q.capY = by; Q.capA = 0; Q.capS = 0; const d = MED + Q.r + 12; for (const a of [PI / 2, PI / 4, 3 * PI / 4, 0, PI, -PI / 4, -3 * PI / 4, -PI / 2]) if (vale(bx + cos(a) * d, by + sin(a) * d, Q.r)) { Q.capS = a; break; } if (!Q.capS) Q.capS = PI / 2;
      Q.x = bx; Q.y = by; Q.cae = CAE + (Q === me ? 0 : .1 + .12 * (Q.idx || 0)); Q.angle = Q.capS; }
    if (!solo) { if (game.spawnT !== undefined) game.spawnT += CAE; game.banner = 0; if (game.phase === 'fight') game.phaseT += CAE; } updateCam(); sfx('kpcae');
  }
  let esp = 0;
  function tapado(dt) {   // entre las nubes se espera a que llegue la foto del mapa (con mala conexión, siete segundos como mucho): el suelo nunca sale a trozos
    if (me.cae > CAE - .1) esp = 0; if (me.cae > CAE * .93 || me.cae < CAE * .8 || esp > 7 || lista()) return false; esp += dt; Fogon.paso(MOBILE ? 14 : 10); return true;
  }
  function paso(dt) {   // P va dentro: ni se mueve ni ataca. Devuelve true mientras dure
    if (game.lobby && P.capL > 0) { updateCam(dt); return true; } if (!(P.cae > 0)) return false; if (P === me && tapado(dt)) { P.vx = P.vy = 0; P.moving = false; updateCam(dt); return true; } P.cae = max(0, P.cae - dt); P.vx = P.vy = 0; P.moving = false; const f = P.cae > SALE ? 0 : 1 - P.cae / SALE, d = (MED + P.r + 12) * (1 - (1 - f) ** 1.6); P.x = P.capX + cos(P.capS) * d; P.y = P.capY + sin(P.capS) * d; P.angle = P.capS; if (P.cae === 0) P.hurtCd = max(P.hurtCd || 0, 1); updateCam(dt); return true;
  }
  const TIERRA = { nieve: ['#8fa3bd', '#cfdcec', '#ffffff'], desierto: ['#a5794a', '#d8b37c', '#f6e2b4'], barco: ['#7a5a40', '#a98660', '#dcc5a0'], coliseo: ['#a5794a', '#d8b37c', '#f6e2b4'], volcan: ['#4a3f45', '#7a6a6c', '#b29f9c'] };
  function golpe(Q) {   // toca suelo
    const r = { x: Q.capX, y: Q.capY, a: Q.capA || 0, t0: T(), va: 0, polvo: TIERRA[curBiome] || ['#7d7068', '#cbbfb0', '#e8dccb'], sol: { kind: 'cdsol', x: Q.capX, y: Q.capY, v: 0, s: 1, solid: 44 } }; R.push(r);
    const D = hypot(r.x - me.x, r.y - me.y); if (D < 900) game.shake = max(game.shake, 17 * (1 - D / 1200)); for (let i = 0; i < (pocos() ? 10 : 26); i++) { const a = i * TAU / 26 + rand(-.1, .1), v = rand(170, 420); particles.push({ x: r.x + cos(a) * 44, y: r.y + sin(a) * 44, vx: cos(a) * v, vy: sin(a) * v, t: 0, life: rand(.3, .7), color: ['#ffb347', '#fff0c0', r.polvo[1]][i % 3], size: rand(3, 6) }); }
    if (net.role !== 'guest') { sfx('kpgolpe'); for (const e of enemies) { const d = hypot(e.x - r.x, e.y - r.y); if (d < 190 && d > 0 && e.type !== 'jefe') { e.x += (e.x - r.x) / d * (190 - d) * .6; e.y += (e.y - r.y) / d * (190 - d) * .6; } } if (Q === me) game.banner = max(game.banner, 3.1); }
  }
  function red(dt) {   // invitado: lleva su propia cuenta desde que le llega el aviso, para que no dé saltos con cada foto del anfitrión
    for (const Q of players) { if (Q.cae > 0) { Q._cc = Q._cc > 0 ? (Q === me && tapado(dt) ? Q._cc : max(.001, Q._cc - dt)) : Q.cae; Q.cae = Q._cc; } else Q._cc = 0; if (!game.lobby) Q.capL = Q._cl = 0; else if (Q.capL > 0) { Q._cl = Q._cl > 0 ? Q._cl + dt : Q.capL; Q.capL = Q._cl; } else Q._cl = 0; }
  }
  let juego = null, lugar = '';
  function tick() {   // en todos los clientes: cápsulas caídas, suelo que ocupan y cuándo se marchan solas
    if (!game || !me) return; const aqui = curBiome + curEra; if (juego !== game || lugar !== aqui) { juego = game; lugar = aqui; R.length = 0; } if (game.lobby) return;
    for (const Q of players) { const c = Q.cae || 0, a = Q._cae || 0; if (a > GOLPE && c <= GOLPE) golpe(Q); if (a > ABRE && c <= ABRE && net.role !== 'guest') sfx('kpabre'); Q._cae = c; }
    for (let i = R.length - 1; i >= 0; i--) { const r = R[i], fuera = players.every(q => hypot(q.x - r.x, q.y - r.y) > 50 + q.r); if (!r.va && T() - r.t0 > 4 && (game.arena || game.boss || T() - r.t0 > 60)) { r.va = T(); if (hypot(r.x - me.x, r.y - me.y) < 700) sfx('kpvuela'); } if (r.va && T() - r.va > 14) { R.splice(i, 1); continue; } const j = solids.indexOf(r.sol); if (!r.va && fuera && j < 0) solids.push(r.sol); else if (r.va && j >= 0) solids.splice(j, 1); }
  }
  // la ficha dentro de la cápsula: del tamaño del hueco, y con un salto al entrar y al salir
  function ficha(cx, cy) { if (P._kp || !(P.cae > 0 || P.capL > 0)) return false; const f = P.cae > 0 ? P.cae > SALE ? 0 : 1 - P.cae / SALE : 1 - sat(P.capL / SUBE), k0 = min(1, 33 / (P.r * 1.35)), k = mez(k0, 1, f) * (1 + .3 * sin(PI * f)), X = P.x - cx, Y = P.y - cy; P._kp = 1; ctx.save(); ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y); drawPlayer(cx, cy); ctx.restore(); P._kp = 0; return true; }
  const oculto = Q => Q.cae > ABRE - .02 || Q.capL > CIERRA - .06, cine = () => !!game && !!me && (game.lobby ? !!(quien() && quien().capL > SUBE) : me.cae > SALE * .8), dentro = () => P.cae > 0 || P.capL > 0;
  Object.assign(SFX_EXTRA, {
    kpcierra: a => { noiseBurst(a, .38, .05, 'bandpass', 1500, 0, .05); tone(a, 'sawtooth', 120, 210, .36, .012, 0, 900); }, kpclac: a => { noiseBurst(a, .13, .14, 'lowpass', 1100); tone(a, 'square', 170, 80, .1, .035, 0, 900); tone(a, 'sine', 88, 48, .3, .13); tone(a, 'sine', 880, 880, .07, .03, .12); tone(a, 'sine', 1320, 1320, .12, .03, .22); noiseBurst(a, .75, .06, 'lowpass', 240, .1, .4); },
    kpvuela: a => { noiseBurst(a, 1.5, .2, 'lowpass', 430, 0, .08); noiseBurst(a, 1.35, .07, 'bandpass', 1300, .05, .25); tone(a, 'sawtooth', 52, 190, 1.35, .03, 0, 600); tone(a, 'sine', 70, 38, .7, .16); }, kpcae: a => { noiseBurst(a, 1, .1, 'bandpass', 800, 0, .6); tone(a, 'sine', 1500, 260, 1, .022, 0, 0, .2); },
    kpgolpe: a => { noiseBurst(a, .75, .26, 'lowpass', 300); tone(a, 'sine', 98, 30, .65, .24); noiseBurst(a, .22, .08, 'highpass', 2400); noiseBurst(a, .5, .05, 'bandpass', 700, .12); }, kpabre: a => { noiseBurst(a, .42, .09, 'highpass', 3000, 0, .03); tone(a, 'square', 240, 130, .09, .025, 0, 1200); tone(a, 'sine', 110, 60, .16, .08, .05); },
  });
  return { vuela, letrero, lista, nube, corona, enBase: () => !!(game && game.lobby && quien()), base, sobre, suelo, aire, lanza, salta, cae, paso, tick, red, ficha, oculto, cine, dentro, R, polvo: () => TIERRA[curBiome] || ['#7d7068', '#cbbfb0', '#e8dccb'] };
})();
