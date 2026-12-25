'use strict';
// =============================================================== el portal entre mapas (24-12-2026, beta)
// El suelo se raja, revienta y queda un hueco por el que se ve de verdad el otro mapa. Al pisarlo te traga, caes entre los dos mundos y aterrizas allí.
//   game.portal  lo pone el anfitrión (10-enemigos.js): { x, y, t, life, to, era, tva }. Aquí se dibuja entero.
//   Q.vi         segundos desde que se entra (el anfitrión los cuenta para todos; quien está lejos cae por un hueco que se abre a sus pies)
//   Q.viX, Q.viY por dónde cae cada uno · Q.baja  lo que le queda de caída ya en el mapa nuevo. Mientras dura no se mueve, no ataca y no le hacen daño
// La foto del destino se ve a escala EZ dentro del hueco y crece hasta 1 al caer: el último fotograma coincide con el mapa de verdad, así que no hay corte.
// Hoja: img/arte/portal.webp (beta/arte/portal.py). La puerta temporal de la Agencia (tva) usa lo mismo con forma de puerta.
const Umbral = (() => {
  const { sin, cos, PI, min, max, hypot, floor, atan2, abs } = Math, R0 = 66, EZ = .42, SALTA = .46, FIN = 1.34, BAJA = .3, ROTO = .62;
  const sat = v => max(0, min(1, v)), S = v => { v = sat(v); return v * v * (3 - 2 * v); }, sale = v => 1 - (1 - sat(v)) ** 3, mez = (a, b, f) => a + (b - a) * f, sd = (i, k) => srnd(i, k), pocos = () => OPT.fx === 'bajo', T = () => game.t;
  const muelle = v => v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.exp(-6 * v) * cos(v * 11);   // se abre, se pasa un poco y se asienta
  const tema = to => CD_TEMAS[to] || ['190,130,255', 'estrella'], luz = (x, y, r, c, a) => { if (a <= .01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = min(1, a); ctx.drawImage(cdSoft(c), x - r, y - r, r * 2, r * 2); ctx.restore(); };
  // ---------------------------------------------------------------- el destino: su foto y dónde se cae
  const nombre = (to, era) => to === 'agencia' ? 'era_' + (era || curEra) : to;
  const sola = ftSola;
  function carga(d) { const [to, era] = d.split(':'); if (!FT[to] || !FT_DATA[to] || FT[to].sinfoto) return; const n = nombre(to, era); artGet('portal'); artGet(n + '-s'); artGet(sola(n) ? n : n + '-m'); if (to !== 'agencia' || (era || curEra) === curEra) Baldosas.trae(to); copas(null, to, 0, 0, 0, 0, 1, 1); }
  const mide = to => { const B = BIOMES[to], z = B.size || 3200; return [B.sizeW || z, z]; }, centro = to => { const p = FT[to] && FT[to].ini, [w, h] = mide(to); return p || [w / 2, h / 2]; };
  function foto(g, d, x, y, w, h, X, Y, W, H) {   // el trozo [x, y, w, h] del mapa de destino en el recuadro [X, Y, W, H]
    const F = FT[d.to] || {}, D = FT_DATA[d.to], [mw, mh] = mide(d.to), n = nombre(d.to, d.era); g.fillStyle = F.bg || BIOMES[d.to].base || '#141824'; g.fillRect(X, Y, W, H);
    const im = D && !F.sinfoto && (artGet(sola(n) ? n : n + '-m') || artGet(n + '-s')), k = W / w; if (!im) { if (F.sinfoto) moqueta(g, x, y, X, Y, W, H, k); return; }
    const C = D.caja || [0, 0, mw, mh], K = im.naturalWidth / (C[2] - C[0]), x0 = max(C[0], x), y0 = max(C[1], y), x1 = min(C[2], x + w), y1 = min(C[3], y + h); if (x1 <= x0 || y1 <= y0) return;
    g.drawImage(im, (x0 - C[0]) * K, (y0 - C[1]) * K, (x1 - x0) * K, (y1 - y0) * K, X + (x0 - x) * k, Y + (y0 - y) * k, (x1 - x0) * k, (y1 - y0) * k);
    if (k * DPR * ZOOM > .72 && d.to !== 'agencia' && w * h < 9e6) Baldosas.pon(g, d.to, x, y, w, h, X, Y, k);   // de cerca, la buena
  }
  function copas(g, to, wx, wy, X, Y, e, al, R = 1e9) {   // los árboles de allí, que no van en la foto. (wx, wy) del mundo cae en (X, Y) a escala e; sin `g` solo pide las hojas
    const D = FT_DATA[to], F = FT[to]; if (!D || !D.copa || al <= .01) return; const vistas = new Set(); for (let i = 0; i < D.copa.length; i++) { const [x, y, r, k, s] = D.copa[i], C = (F.copa && F.copa[k]) || FT_COPA[k]; if (!C) continue; if (!g) { if (!vistas.has(C[0])) { vistas.add(C[0]); artGet(C[0]); } continue; }
      const px = X + (x - wx) * e, py = Y + (y - wy) * e, l = r * e * 1.3; if (px < -l || py < -l || px > VW + l || py > VH + l || hypot(px - X, py - Y) > R + l) continue; g.globalAlpha = al * (hypot(x - wx, y - wy) < r * .95 * (C[2] || 1) + 8 && R > 1e8 ? .28 : 1); const [sx, sy] = C[1](s); ftPiece(g, C[0], sx, sy, 256, 256, px, py, r / 100 * e); }
    if (g) g.globalAlpha = 1;
  }
  function moqueta(g, x, y, X, Y, W, H, k) { const im = artGet('laberinto-moqueta'); if (!im) return; g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); const l = 420 * k, ox = ((x * k) % l + l) % l, oy = ((y * k) % l + l) % l, n = im.naturalHeight; for (let i = X - ox; i < X + W; i += l) for (let j = Y - oy; j < Y + H; j += l) g.drawImage(im, 0, 0, n, n, i, j, l + 1, l + 1); g.restore(); }
  // ---------------------------------------------------------------- piezas propias de cada portal (se hacen una vez al aparecer)
  let A = null, AI = null;   // piezas del portal y de la grieta de una invasión, que pueden estar abiertos a la vez
  const tinte = (cel, c) => { const l = cdLienzo(512, 512), g = l.getContext('2d'), im = artGet('portal'); if (!im) return null; g.drawImage(im, cel * 512, 0, 512, 512, 0, 0, 512, 512); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, 512, 512); return l; };
  const claro = (c, f) => c.split(',').map(v => floor(+v + (255 - v) * f)).join(','), hondo = (c, f) => c.split(',').map(v => floor(v * f)).join(',');
  function piezas(po) { if (!po.inv) return prepara(po); const a = A; A = AI; try { return prepara(po); } finally { AI = A; A = a; } }
  function prepara(po) {
    const k = [po.to, po.era || '', floor(po.x / 8), floor(po.y / 8), curBiome].join(); if (A && A.k === k && A.lista) { if (!A.man && !po.tva) mancha(po); return A; } const [c, forma] = tema(po.to), cc = po.tva && po.to === 'agencia' ? '255,150,60' : c, s = floor(po.x / 8) + floor(po.y / 8) * 7, d = { to: po.to, era: po.era }; if (!A || A.k !== k) carga(po.to + ':' + (po.era || ''));
    A = { k, d, c: cc, forma, s, lista: !!artGet('portal') }; if (!A.lista) return A; A.po = [po.x, po.y]; A.r = [tinte(0, `rgb(${claro(cc, .08)})`), tinte(1, `rgb(${claro(cc, .5)})`), tinte(2, `rgb(${claro(cc, .5)})`)]; A.hue = tinte(0, `rgb(${hondo(cc, .42)})`);
    if (!po.tva) {
      // losas arrancadas del suelo de aquí, con su canto; se guardan en una hoja de 14 celdas
      const N = 14, L = 72, h = A.los = cdLienzo(L * N, L), g = h.getContext('2d'); A.los.N = N;
      for (let i = 0; i < N; i++) { const a = i * TAU / N + sd(i, s) * .3, r = 11 + 12 * sd(i, s + 1), n = 5 + floor(sd(i, s + 2) * 3), pt = Array.from({ length: n }, (_, j) => { const b = j * TAU / n + sd(i * 9 + j, s + 3) * .7, q = r * (.72 + .42 * sd(i * 9 + j, s + 4)); return [L / 2 + cos(b) * q, L / 2 - 3 + sin(b) * q]; });
        const via = (dy, x0 = 0) => { g.beginPath(); pt.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x + x0, y + dy)); g.closePath(); }; g.save(); g.translate(i * L, 0); g.lineJoin = 'round';
        for (let q = 7; q > 0; q--) { via(q); g.fillStyle = q > 5 ? '#120d14' : q > 3 ? '#2a2026' : '#43343a'; g.fill(); } g.save(); via(0); g.clip(); g.fillStyle = '#6d6560'; g.fillRect(0, 0, L, L); const X = po.x + cos(a) * R0 * .8 - L / 2, Y = po.y + sin(a) * R0 * .8 - L / 2; if (ftOn()) { g.translate(0, 0); ftFoto(g, X, Y, L, L); } g.fillStyle = 'rgba(18,10,26,.16)'; g.fillRect(0, 0, L, L); g.restore(); via(0); g.strokeStyle = 'rgba(12,8,14,.8)'; g.lineWidth = 1.6; g.stroke(); g.save(); via(0); g.clip(); via(1.6, 1.4); g.strokeStyle = 'rgba(255,250,235,.38)'; g.lineWidth = 1.3; g.stroke(); g.restore(); g.restore(); }
    }
    return A;
  }
  function mancha(po) {   // el suelo del otro mundo que se cuela alrededor
    const F = FT[po.to]; if (!(F && (F.sinfoto ? artGet('laberinto-moqueta') : sola(nombre(po.to, po.era)) ? artGet(nombre(po.to, po.era)) : artGet(nombre(po.to, po.era) + '-m')))) return;
    const Z = 420, m = A.man = cdLienzo(Z, Z), q = m.getContext('2d'), [ax, ay] = centro(po.to), V = 430; foto(q, A.d, ax - V / 2, ay - V / 2, V, V, 0, 0, Z, Z); q.globalCompositeOperation = 'destination-in'; q.drawImage(artGet('portal'), 1536, 0, 512, 512, 0, 0, Z, Z); A.mt = T();
  }
  // contorno del hueco: redondo y mellado, que respira
  function boca(g, x, y, R, t, s, q = 1) { g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i * TAU / 44, j = i % 44, m = (sd(j, s + 11) - .5) * .13 + .035 * sin(a * 3 + t * 2.1 + s) + .025 * sin(a * 5 - t * 2.9), r = R * (1 + m * q), X = x + cos(a) * r, Y = y + sin(a) * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }
  function puerta(g, x, y, w, h, t, r = 9) { const o = 1.6 * sin(t * 2.3), W = max(1, w + o), H = h - o, q = min(r, W / 2); g.beginPath(); g.roundRect(x - W / 2, y - H / 2, W, H, q); }
  const via = (g, po, x, y, k, t, s) => po.tva ? puerta(g, x, y, 66 * sat(k) ** 1.6 * max(1, k), 108 * (.35 + .65 * sat(k * 2)) * max(1, k), t) : boca(g, x, y, R0 * k, t, s);
  // ---------------------------------------------------------------- el hueco con el otro mundo dentro
  // k tamaño · n nervio 0-1 (alguien cerca o entrando) · ez escala de la foto
  function hueco(po, x, y, k, n, t, ez = EZ) {
    const P0 = piezas(po), { c, s, d } = P0, [ax, ay] = centro(po.to), g = ctx, R = R0 * k; if (k <= .02) return;
    if (!po.tva) { g.save(); g.globalAlpha = .55; g.drawImage(cdSoft('8,6,16'), x - R * 1.75, y - R * 1.65, R * 3.5, R * 3.5); g.restore(); }
    else { g.save(); g.globalAlpha = .8 * sat(k); g.drawImage(cdSoft('10,5,4'), x - 92 * k, y - 118 * k, 190 * k, 246 * k); g.restore(); luz(x, y, 128 * k, hondo(c, .8), .5 + .3 * n); }
    if (P0.hue && !po.tva) { g.save(); g.translate(x, y); g.globalAlpha = .85; g.rotate(t * .5); g.drawImage(P0.hue, -R * 2.05, -R * 2.05, R * 4.1, R * 4.1); g.restore(); }   // un cuerpo oscuro de su color, para que la luz se lea también sobre nieve o arena
    g.save(); via(g, po, x, y, k, t, s); g.clip(); const L = max(80, R * 1.25), px = (x - VW / 2) * -.32, py = (y - VH / 2) * -.32 + 6 * sin(t * .5);   // se mira desde lejos: al moverte, lo de abajo se desplaza
    foto(g, d, ax - (L - px) / ez, ay - (L - py) / ez, L * 2 / ez, L * 2 / ez, x - L, y - L, L * 2, L * 2); copas(g, d.to, ax, ay, x + px, y + py, ez * 1.12, 1, L);
    if (po.tva) {   // un hondo: canto en sombra arriba a la izquierda, y una luz de ámbar que late en los bordes
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = .5; g.fillStyle = `rgb(${claro(c, .25)})`; g.fillRect(x - L, y - L, L * 2, L * 2); g.globalCompositeOperation = 'source-over';
      for (const [w, al, o] of [[34, .24, 6], [20, .32, 4], [10, .45, 2]]) { g.globalAlpha = al; g.strokeStyle = '#070308'; g.lineWidth = w * k; puerta(g, x + o, y + o, 66 * k, 108 * k, t); g.stroke(); }
      g.globalCompositeOperation = 'lighter'; for (const [w, al] of [[26, .16], [12, .3]]) { g.globalAlpha = al * (.8 + .2 * sin(t * 3)); g.strokeStyle = `rgb(${c})`; g.lineWidth = w; puerta(g, x, y, 66 * k, 108 * k, t); g.stroke(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    else {   // canto del suelo roto (más grueso arriba a la izquierda, que es de donde viene la luz) y sombra que cae hacia el otro lado
      g.lineJoin = 'round'; for (const [w, al, o] of [[R * .62, .2, 5], [R * .4, .26, 4], [R * .24, .4, 3]]) { g.globalAlpha = al; g.strokeStyle = '#05030c'; g.lineWidth = w; via(g, po, x + o, y + o, k, t, s); g.stroke(); }
      g.globalAlpha = 1; g.strokeStyle = '#37292f'; g.lineWidth = R * .17; via(g, po, x, y, k, t, s); g.stroke(); g.strokeStyle = '#6b5450'; g.lineWidth = R * .07; g.stroke();
    }
    g.globalCompositeOperation = 'lighter'; if (!pocos()) for (let i = 0; i < 3; i++) { const f = (t * (.35 + .5 * n) + i / 3) % 1; g.globalAlpha = .5 * sin(PI * f) * (po.tva ? .9 : .1 + .9 * n); g.strokeStyle = `rgb(${claro(c, .45)})`; g.lineWidth = 2.4 * (1 - f * .6); if (po.tva) puerta(g, x, y, 66 * k * (1 - f), 108 * k * (1 - f), t); else boca(g, x, y, R * (1 - f * .8), t + i, s + i, 1.6); g.stroke(); }
    g.restore();
    // la energía del borde: dos corrientes que giran al revés una de otra
    if (po.tva) { marco(x, y, k, t, c, n); return; } if (!P0.lista) return; const lat = 1 + .025 * sin(t * 3.3) + .05 * n;
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.save(); g.rotate(t * (.75 + .9 * n)); g.globalAlpha = .85; g.drawImage(P0.r[0], -R * 2 * lat, -R * 2 * lat, R * 4 * lat, R * 4 * lat); g.restore();
    g.rotate(-t * (1.15 + 1.3 * n)); g.globalAlpha = .5 + .35 * n; const q = R * (1.93 + .06 * sin(t * 4.1)); g.drawImage(P0.r[1], -q, -q, q * 2, q * 2); g.restore();
  }
  function marco(x, y, k, t, c, n) {   // puerta temporal: cristal de luz con esquinas de metal y datos que corren por el canto
    const g = ctx, w = 66 * sat(k) ** 1.6 * max(1, k), h = 108 * (.35 + .65 * sat(k * 2)) * max(1, k); g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; for (const [l, a, q] of [[19, .2, 0], [10, .42, .05], [5, .85, .2], [1.8, 1, .85]]) { g.globalCompositeOperation = l > 4 ? 'source-over' : 'lighter'; g.globalAlpha = a * (.88 + .12 * sin(t * 9 + l)); g.strokeStyle = `rgb(${claro(c, q)})`; g.lineWidth = l * (1 + .25 * n); puerta(g, x, y, w, h, t); g.stroke(); }
    if (!pocos()) { g.globalAlpha = .9; g.strokeStyle = '#fff3da'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const f = (t * .3 + i / 4) % 1, L = 2 * (w + h), p = f * L, pos = v => { v = (v + L) % L; return v < w ? [x - w / 2 + v, y - h / 2] : v < w + h ? [x + w / 2, y - h / 2 + v - w] : v < 2 * w + h ? [x + w / 2 - (v - w - h), y + h / 2] : [x - w / 2, y + h / 2 - (v - 2 * w - h)]; }; g.beginPath(); for (let j = 0; j < 7; j++) { const [X, Y] = pos(p + j * 4); j ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = sat(k * 1.5); for (const a of [-1, 1]) for (const b of [-1, 1]) { const X = x + a * (w / 2 + 3), Y = y + b * (h / 2 + 3); g.lineCap = 'round'; for (const [col, l] of [['#20140c', 8], ['#8d6a45', 5], ['#e9c594', 1.6]]) { g.strokeStyle = col; g.lineWidth = l; g.beginPath(); g.moveTo(X - a * min(16, w * .4), Y); g.lineTo(X, Y); g.lineTo(X, Y - b * 20); g.stroke(); } }
    g.restore();
  }
  // ---------------------------------------------------------------- entero, a ras de suelo
  // v: segundos desde que empezó a abrirse · fin: 0 abierto … 1 cerrado · n: nervio
  function dibuja(po, x, y, v, fin, n, t) {
    const Z = piezas(po), { c, s } = Z, g = ctx, ro = po.tva ? .12 : ROTO, k = (fin > 0 ? (1 + .16 * sin(PI * sat(fin * 2.4))) * (1 - S((fin - .18) / .72)) : muelle((v - ro) / 1.05)) * (1 + .11 * n), e = v - ro;
    luz(x, y, 250 * max(.3, k) * (1 + .05 * sin(t * 2.7)), c, .34 * sat(v * 2) * (1 - fin));
    if (!po.tva && Z.lista) {
      const cr = 190 + 30 * S(e), al = sat(v / ro * 1.2) * (1 - S(fin * 1.1)), f = S(v / ro);
      const m = Z.man ? S((min(e, t - Z.mt + .2) - .2) / 5) * (1 - S(fin * 1.3)) : 0; if (m > 0) { const q = (105 + 100 * m) * (1 - .3 * fin); g.save(); g.globalAlpha = .94; g.drawImage(Z.man, x - q, y - q, q * 2, q * 2); g.restore(); }
      g.save(); g.translate(x, y); const L = cr * (.25 + .75 * f); g.globalAlpha = al * .8 * (e > 0 ? .55 + .45 * Math.exp(-e * 1.5) : 1); g.globalCompositeOperation = 'multiply'; g.drawImage(rkSpr('umgr', 512, G => { G.drawImage(artGet('portal'), 1024, 0, 512, 512, 0, 0, 512, 512); G.globalCompositeOperation = 'source-in'; G.fillStyle = '#140c1c'; G.fillRect(0, 0, 512, 512); }), -L + 1.5, -L + 2, L * 2, L * 2);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (e > 0 ? .22 + .12 * sin(t * 3) + .8 * Math.exp(-e * 2.2) + .4 * n : .55 + .45 * sin(v * 38)); g.drawImage(Z.r[2], -L, -L, L * 2, L * 2); g.restore();
    }
    if (po.tva && v < .5) { const f = sat(v / .5); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f * f; g.fillStyle = '#fff1d6'; const h = 130 * sale(f * 2); g.fillRect(x - 2.5, y - h / 2, 5, h); g.restore(); luz(x, y, 130, '255,190,110', 1 - f); }
    if (v < ro && !po.tva) { luz(x, y, 40 + 46 * sat(v / ro), claro(c, .5), .95 * sat(v / ro) ** 2); } else hueco(po, x, y, k, n, t);
    if (e > 0 && e < .55 && fin <= 0) { const f = e / .55; luz(x, y, 190 * (1 + f), claro(c, .45), (1 - f) ** 1.6); }
    if (!po.tva && Z.lista) losas(Z, x, y, v, fin, n, t);
    if (k > .3 && !fin) { const chica = !!po.tva; if (!pocos()) { g.save(); g.globalAlpha = sat(e); if (!chica) cdEscapa(g, x, y, t * 1.15, Z.forma, c); else for (let i = 0; i < 12; i++) { const f = (t * .5 + sd(i, 61)) % 1, a = sd(i, 62) * TAU, d = 34 + 46 * f; luz(x + cos(a) * d * .8, y + sin(a) * d * 1.25, 7 * (1 - f), '255,190,110', sin(PI * f)); } g.restore(); } }
  }
  function losas(Z, x, y, v, fin, n, t) {   // tiemblan, saltan al reventar, se quedan flotando y al cerrarse vuelven a caer
    const g = ctx, N = Z.los.N, L = 72, e = v - ROTO, f = sat(e / .7), vu = (1 - (1 - f) ** 2.6); for (let i = 0; i < N; i++) { if (pocos() && i % 2) continue; const a0 = i * TAU / N + sd(i, Z.s) * .3, r1 = R0 * (1.68 + .5 * sd(i, Z.s + 5)), giro = t * .07 * (1 + n * 3), a = a0 + (e > 0 ? giro : 0), r = mez(mez(R0 * .62, r1 - 14 * n, vu), R0 * .5, S(fin * 1.4)), tie = e < 0 ? 1.6 * S(v / ROTO) : 0;
      const alto = (e > 0 ? 46 * sin(PI * min(1, f * 1.02)) * (.5 + sd(i, Z.s + 6)) + vu * (9 + 4 * sin(t * 1.7 + i * 1.9)) : 3 * S(v / ROTO)) * (1 - S(fin * 1.2)), X = x + cos(a) * r + tie * sin(t * 61 + i * 3), Y = y + sin(a) * r + tie * cos(t * 53 + i * 5), q = (.8 + .35 * sd(i, Z.s + 7)) * (1 + alto * .004) * (1 - S((fin - .55) / .45)), al = sat(v * 4); if (q <= 0) continue;
      g.save(); g.globalAlpha = al * .5; g.drawImage(cdSoft('6,4,12'), X - 17 * q + alto * .35, Y - 13 * q + alto * .45 + 4, 34 * q, 30 * q); g.globalAlpha = al; g.translate(X, Y - alto); g.rotate(e > 0 ? (sd(i, Z.s + 8) - .5) * 8 * (1 - vu) + .16 * sin(t * .9 + i * 2.3) : 0);   // al saltar dan vueltas y se asientan derechas, con el canto hacia abajo
      g.scale(q, q); g.drawImage(Z.los, i * L, 0, L, L, -L / 2, -L / 2, L, L); g.restore(); }
  }
  function cartel(po, x, y, v, t, cerca) {   // el nombre del sitio, con el tiempo que queda dando la vuelta al icono
    const f = sat((v - (po.tva ? .3 : 1.15)) / .3); if (f <= 0) return; const g = ctx, Z = piezas(po), c = Z.c, nom = po.to === 'agencia' ? (ERAS[po.era] || {}).name || '?' : BIOMES[po.to].name, queda = po.life - po.t, corre = po.life < 900, prisa = corre && queda < 6, k = (f < 1 ? .6 + .4 * f + .12 * sin(PI * f) : 1) * (1 + .1 * cerca), Y = y - (po.tva ? 92 : 122) + 2 * sin(t * 1.8);
    g.save(); g.translate(x, Y); g.scale(k, k); g.globalAlpha = f; g.font = '800 15px Segoe UI, system-ui, sans-serif'; const w = g.measureText(nom).width, W = w + 58, X = -W / 2; g.fillStyle = 'rgba(0,0,0,.35)'; rrect(X + 2, -17 + 4, W, 36, 18); g.fill(); g.fillStyle = 'rgba(13,14,30,.92)'; rrect(X, -18, W, 36, 18); g.fill(); g.strokeStyle = `rgb(${c})`; g.lineWidth = 1.8; g.stroke();
    g.textAlign = 'left'; g.fillStyle = `rgb(${claro(c, .35)})`; g.font = '700 9px Segoe UI, system-ui, sans-serif'; g.fillText(po.tva ? 'PUERTA TEMPORAL' : 'PORTAL A', X + 40, -5); g.fillStyle = '#fff'; g.font = '800 15px Segoe UI, system-ui, sans-serif'; g.fillText(nom, X + 40, 11);
    g.fillStyle = `rgba(${c},.22)`; g.beginPath(); g.arc(X + 19, 0, 13, 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.16)'; g.stroke(); if (corre) { g.strokeStyle = prisa ? '#ff6b5e' : `rgb(${claro(c, .2)})`; g.beginPath(); g.arc(X + 19, 0, 13, -PI / 2, -PI / 2 + TAU * sat(queda / po.life)); g.stroke(); g.fillStyle = prisa && t % .5 < .25 ? '#ffb3aa' : '#fff'; g.font = '800 11px Segoe UI, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(Math.ceil(queda), X + 19, 4); }
    else { g.strokeStyle = '#ffd9a8'; g.lineWidth = 2; g.lineCap = 'round'; const a = t * 1.2; g.beginPath(); g.moveTo(X + 19 + cos(a) * 8, sin(a) * 8); g.lineTo(X + 19, 0); g.lineTo(X + 19 + cos(a / 12) * 5, sin(a / 12) * 5); g.stroke(); }
    g.restore();
  }
  // ---------------------------------------------------------------- en el mapa
  let F = [], ult = null, cayo = null, juego = null, SN = null, FD = null;   // FD: último cuadro de la caída, que se funde con el mapa de verdad
    // F: portales cerrándose · cayo: última llegada (rastro del aterrizaje) · SN: foto del mundo que se deja atrás
  const cercania = po => { let d = 1e9; for (const Q of players) if (!Q.dead) d = min(d, Q.vi > 0 ? 0 : hypot(Q.x - po.x, Q.y - po.y)); return S(1 - (d - 60) / 210); }, visto = (x, y, m) => x > -m && y > -m && x < VW + m && y < VH + m;
  function suelo(cx, cy) {   // la llama drawPortal (10-enemigos.js)
    const po = game.portal, t = T(); if (cayo && cayo.lugar === curBiome + curEra) llegada(cx, cy);
    for (const q of F) { const x = q.po.x - cx, y = q.po.y - cy; if (visto(x, y, 300)) dibuja(q.po, x, y, 9, sat((t - q.t0) / .85), 0, t); }
    if (!po) return; const x = po.x - cx, y = po.y - cy, en = me && me.vi > 0 ? S(me.vi / SALTA) : 0;
    if (visto(x, y, 300)) { const q = po.life - po.t, tie = q < 5 && !en ? (1 - q / 5) : 0, n = max(cercania(po), en); dibuja(po, x + tie * 2.4 * sin(t * 47), y + tie * 2.4 * cos(t * 53), po.t, tie * .13 * (.5 + .5 * sin(t * (9 + 9 * tie))), n, t); if (!en) cartel(po, x, y, po.t, t, n); }
    for (const Q of players) if (Q.vi > 0 && !Q.dead && hypot(Q.viX - po.x, Q.viY - po.y) > 5) { const X = Q.viX - cx, Y = Q.viY - cy; if (visto(X, Y, 200)) dibuja(po, X, Y, ROTO + .02 + Q.vi * 2.6, 0, 1, t); }   // a quien está lejos se le abre uno a los pies
  }
  function hueca(a) {   // del borde hacia dentro hasta no tapar (ni quedar debajo de) ningún marcador
    const M = MOBILE ? [[0, 0, VW, 118], [VW - 140, VH - 250, 140, 250], [0, VH - 175, 190, 175]] : [[0, 0, 270, 80], [VW / 2 - 140, 0, 280, 80], [VW - 170, 0, 170, 235], [0, VH - 165, 265, 165], [VW - 265, VH - 165, 265, 165], [VW / 2 - 245, VH - 90, 490, 90]];
    let k = min((VW / 2 - 46) / max(1e-6, abs(cos(a))), (VH / 2 - 46) / max(1e-6, abs(sin(a)))); for (; k > 90; k -= 5) { const x = VW / 2 + cos(a) * k, y = VH / 2 + sin(a) * k; if (!M.some(m => x > m[0] - 34 && x < m[0] + m[2] + 34 && y > m[1] - 46 && y < m[1] + m[3] + 34)) break; } return [VW / 2 + cos(a) * k, VH / 2 + sin(a) * k];
  }
  function flecha() {   // el portal fuera de la pantalla: una burbuja con lo que hay al otro lado
    const po = game.portal; if (!po || !P || po.t < .5 || (me && me.vi > 0)) return; const x = po.x - cam.x, y = po.y - cam.y; if (x > 0 && y > 0 && x < VW && y < VH) return;
    const g = ctx, Z = piezas(po), t = T(), a = atan2(y - VH / 2, x - VW / 2), [ex, ey] = hueca(a), c = Z.c, q = po.life - po.t, corre = po.life < 900, r = 23 * (1 + .04 * sin(t * 4)) * (po.t < .8 ? muelle((po.t - .5) / .3 * .5 + .5) : 1), [ax, ay] = centro(po.to);
    g.save(); g.translate(ex, ey); g.save(); g.rotate(a); g.translate(r + 9 + 2.5 * sin(t * 6), 0); g.beginPath(); g.moveTo(11, 0); g.lineTo(-5, -10); g.lineTo(-1, 0); g.lineTo(-5, 10); g.closePath(); g.fillStyle = `rgb(${claro(c, .4)})`; g.strokeStyle = 'rgba(10,8,22,.9)'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore();
    g.fillStyle = 'rgba(10,8,22,.9)'; g.beginPath(); g.arc(0, 0, r + 4, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); foto(g, Z.d, ax - 210 + 40 * sin(t * .3), ay - 210, 420, 420, -r, -r, r * 2, r * 2); g.restore();
    if (Z.lista) { g.save(); g.globalCompositeOperation = 'lighter'; g.rotate(t); g.globalAlpha = .8; const R = r * 1.95; g.drawImage(Z.r[0], -R, -R, R * 2, R * 2); g.restore(); } g.lineWidth = 3; g.strokeStyle = corre && q < 6 ? '#ff6b5e' : '#ffffff'; if (corre) { g.beginPath(); g.arc(0, 0, r + 1, -PI / 2, -PI / 2 + TAU * sat(q / po.life)); g.stroke(); }
    g.font = '800 12px Segoe UI, system-ui, sans-serif'; g.textAlign = 'center'; const d = `${floor(hypot(po.x - P.x, po.y - P.y) / 40)} m`; g.lineWidth = 3.5; g.strokeStyle = 'rgba(8,6,18,.9)'; g.strokeText(d, 0, r + 20); g.fillStyle = '#fff'; g.fillText(d, 0, r + 20); g.restore();
  }
  // ---------------------------------------------------------------- la caída
  const cae = () => !!(game && me && me.vi > SALTA && game.portal && !me.dead);
  function yo(k, giro) { ctx.save(); ctx.translate(VW / 2, VH / 2); ctx.rotate(giro || 0); ctx.scale(k, k); ctx.translate(-VW / 2, -VH / 2); const p = P; P = me; me._um = 1; try { drawPlayer(me.x - VW / 2, me.y - VH / 2); } finally { me._um = 0; P = p; } ctx.restore(); }
  function vuelo() {   // en vez del mundo: la foto del destino acercándose y, por encima, el mapa de antes alejándose con su agujero. Devuelve true si ya está todo pintado
    if (!cae() || !SN) return false; const g = ctx, po = game.portal, t = T(), Z = piezas(po), c = Z.c, u = sat((me.vi - SALTA) / (FIN - SALTA)), m = S(u * 1.7), px = mez(SN.x, VW / 2, m), py = mez(SN.y, VH / 2, m), ez = mez(EZ, 1, S(u ** .9)), z = 1 + (po.tva ? 34 : 13) * u ** 2.1, [ax, ay] = centro(po.to), i = game.t && me.idx ? 60 : 0;
    const Ax = ax + (FT[po.to] && FT[po.to].ini ? 0 : i), qx = (SN.x - VW / 2) * -.32 * (1 - m), qy = (SN.y - VH / 2) * -.32 * (1 - m); g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; foto(g, Z.d, Ax - (px - qx) / ez, ay - (py - qy) / ez, VW / ez, VH / ez, 0, 0, VW, VH);
    copas(g, po.to, Ax, ay, px - qx * 0 + qx, py + qy, ez * (1 + .5 * (1 - u)), S((u - .12) / .4));
    const D = hypot(VW, VH), bo = (1 - S((u - .35) / .6)); if (bo > 0) { const q = g.createRadialGradient(px, py, D * .12, px, py, D * .62); q.addColorStop(0, `rgba(${hondo(c, .12)},0)`); q.addColorStop(1, `rgba(${hondo(c, .16)},${.96 * bo})`); g.fillStyle = q; g.fillRect(0, 0, VW, VH); }
    if (Z.lista && !po.tva || Z.r) { g.globalCompositeOperation = 'lighter'; const N = pocos() ? 3 : 6; for (let j = 0; j < N; j++) { const f = u * 1.75 - j / N * .8; if (f <= 0 || f >= 1) continue; const R = R0 * (.8 + 13 * f ** 2.3), k = R * 2; g.save(); g.translate(px, py); g.rotate((j % 2 ? -1 : 1) * (t * 2.4 + j * 1.3)); g.globalAlpha = sat(f * 5) * (1 - f) * 1.15; g.drawImage(Z.r[j % 2], -k, -k, k * 2, k * 2); g.restore(); }
      g.lineCap = 'round'; for (let j = 0; j < (pocos() ? 14 : 38); j++) { const f = (u * 2.7 + sd(j, 401)) % 1, a = sd(j, 402) * TAU + u * .5, d = D * .62 * f ** 1.6 + 46, L = 10 + 150 * f * f; g.globalAlpha = .75 * sin(PI * f) * sin(PI * sat(u * 1.02)); g.strokeStyle = j % 3 ? `rgb(${claro(c, .45)})` : '#ffffff'; g.lineWidth = 1 + 3 * f; g.beginPath(); g.moveTo(px + cos(a) * d, py + sin(a) * d); g.lineTo(px + cos(a) * (d + L), py + sin(a) * (d + L)); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
    if (z * SN.r * (po.tva ? .5 : 1) < D * .6) { g.imageSmoothingQuality = 'low'; g.globalAlpha = 1; g.drawImage(SN.c, px - SN.x * z, py - SN.y * z, VW * z, VH * z); const k = SN.r * z / R0; if (po.tva) marco(px, py, k, t, c, 1); else if (Z.lista) { g.save(); g.translate(px, py); g.globalCompositeOperation = 'lighter'; g.rotate(t * 1.7); const R = SN.r * z * 2.04; g.drawImage(Z.r[0], -R, -R, R * 2, R * 2); g.rotate(-t * 3.6); g.drawImage(Z.r[1], -R, -R, R * 2, R * 2); g.restore(); } }
    if (Z.los) for (let j = 0; j < Z.los.N * 2; j++) { const f = u * 1.6 - sd(j, 411) * .62; if (f <= 0 || f >= 1) continue; const a = sd(j, 412) * TAU, d = 70 + D * .72 * f ** 1.9, q = .7 + 3.4 * f * f; g.save(); g.globalAlpha = sat(f * 6) * sat((1 - f) * 5); g.translate(px + cos(a) * d, py + sin(a) * d); g.rotate(t * (sd(j, 413) - .5) * 9 + j); g.scale(q, q); g.drawImage(Z.los, j % Z.los.N * 72, 0, 72, 72, -36, -36, 72, 72); g.restore(); }   // escombros que se quedan atrás
    g.restore(); g.save(); g.globalAlpha = .5 * S((u - .5) / .5); const sr = mez(150, 74, u); g.drawImage(cdSoft('8,6,16'), VW / 2 - sr + 34 * (1 - u * .4), VH / 2 - sr + 44 * (1 - u * .4), sr * 2, sr * 2); g.restore(); luz(VW / 2, VH / 2, 120, c, .4 * sin(PI * u));
    if (me.vi > FIN - .09) { const C = g.canvas; if (!FD || FD.c.width !== C.width || FD.c.height !== C.height) FD = { c: cdLienzo(C.width, C.height) }; const q = FD.c.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(C, 0, 0); FD.t = t; }
    g.save(); g.translate(px - VW / 2, py - VH / 2); yo(1.24 + .3 * sin(PI * u * .5), .1 * sin(t * 9) * (1 - u)); g.restore();
    return true;
  }
  function aire(cx, cy) {   // al final del dibujo del mundo, antes de los marcadores
    if (FD && me && !(me.vi > 0)) { const f = (T() - FD.t) / .42; if (f >= 1 || f < 0 || me.dead) FD = null; else { ctx.save(); ctx.globalAlpha = 1 - S(f); ctx.drawImage(FD.c, 0, 0, VW, VH); ctx.restore(); withPlayer(me, () => drawPlayer(cx, cy)); } }
    if (!me || !game.portal || !(me.vi > 0) || me.dead) { SN = null; return; } if (me.vi <= SALTA - .05) return; if (SN) { withPlayer(me, () => drawPlayer(cx, cy)); return; }
    const C = ctx.canvas, po = game.portal, mio = hypot(me.viX - po.x, me.viY - po.y) > 5, x = me.viX - cx, y = me.viY - cy, c = cdLienzo(C.width, C.height), g = c.getContext('2d'); g.drawImage(C, 0, 0); g.setTransform(ctx.getTransform()); g.globalCompositeOperation = 'destination-out'; const k = 1.11 * (mio ? muelle((.02 + me.vi * 2.6) / 1.05) : 1); via(g, po, x, y, k * .985, T(), piezas(po).s); g.fill(); SN = { c, x, y, r: R0 * k }; withPlayer(me, () => drawPlayer(cx, cy));
  }
  const aterriza = Q => { const t = T(); cayo = cayo && t - cayo.t0 < .5 && cayo.lugar === curBiome + curEra ? cayo : { t0: t, lugar: curBiome + curEra, L: [], c: ult ? ult.c : '190,130,255' }; cayo.L.push([Q.x, Q.y]);
    if (hypot(Q.x - me.x, Q.y - me.y) < 900) { game.shake = max(game.shake, 11); const [c] = tema(curBiome); for (let i = 0; i < (pocos() ? 10 : 24); i++) { const a = i * TAU / 24 + rand(-.1, .1), v = rand(130, 380); particles.push({ x: Q.x + cos(a) * 18, y: Q.y + sin(a) * 18, vx: cos(a) * v, vy: sin(a) * v, t: 0, life: rand(.3, .65), color: ['#ffffff', `rgb(${c})`, `rgb(${claro(c, .5)})`][i % 3], size: rand(3, 6) }); } } if (net.role !== 'guest') sfx('umcae'); };
  function llegada(cx, cy) {   // el rastro que deja el aterrizaje: grietas de luz que se apagan, polvo y cristales del portal que llueven
    const e = T() - cayo.t0, im = artGet('portal'); if (e > 3.4 || !im) { if (e > 3.4) cayo = null; return; } const g = ctx, c = cayo.c, gr = cayo.gr || (cayo.gr = tinte(2, `rgb(${claro(c, .45)})`)), an = cayo.an || (cayo.an = tinte(0, `rgb(${claro(c, .4)})`));
    for (const [X, Y] of cayo.L) { const x = X - cx, y = Y - cy; if (!visto(x, y, 260)) continue; const f = sale(e * 5), L = 118 * f; g.save(); g.translate(x, y); g.globalAlpha = .7 * (1 - S((e - 1.6) / 1.8)); g.globalCompositeOperation = 'multiply'; g.drawImage(rkSpr('umgr', 512, G => { G.drawImage(im, 1024, 0, 512, 512, 0, 0, 512, 512); G.globalCompositeOperation = 'source-in'; G.fillStyle = '#140c1c'; G.fillRect(0, 0, 512, 512); }), -L + 1, -L + 2, L * 2, L * 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.exp(-e * 1.4); g.drawImage(gr, -L, -L, L * 2, L * 2);
      if (e < .6) { const u = e / .6, R = 60 + 330 * sale(u); g.rotate(e * 2); g.globalAlpha = (1 - u) ** 1.3; g.drawImage(an, -R, -R, R * 2, R * 2); } g.restore(); if (e < .4) luz(x, y, 170, claro(c, .5), 1 - e / .4); if (e < .9) { const p = Capsula.polvo()[2], q = parseInt(p.slice(1), 16), col = `${q >> 16},${q >> 8 & 255},${q & 255}`; g.save(); for (let i = 0; i < (pocos() ? 8 : 18); i++) { const u = e / (.55 + .35 * sd(i, 431)); if (u >= 1) continue; const a = i * TAU / 18 + sd(i, 432) * .3, d = 22 + 118 * (1 - (1 - u) ** 2.6) * (.7 + .45 * sd(i, 433)), q2 = 17 + 34 * u; g.globalAlpha = .62 * (1 - u) ** 1.2; g.drawImage(cdSoft(col), x + cos(a) * d - q2, y + sin(a) * d - q2, q2 * 2, q2 * 2); } g.restore(); }
      if (!pocos()) for (let i = 0; i < 12; i++) { const u = (e - sd(i, 421) * .7) / .8; if (u <= 0 || u >= 1) continue; const a = sd(i, 422) * TAU, d = 30 + 150 * sd(i, 423), h = 260 * (1 - u) ** 1.4; g.save(); g.globalAlpha = sat(u * 5) * sat((1 - u) * 6); mvEsquirla(g, x + cos(a) * d, y + sin(a) * d - h, 4 + 6 * sd(i, 424), e * 5 + i, i); g.restore(); } }
  }
  // ---------------------------------------------------------------- lógica (anfitrión)
  function entra(po) {   // alguien lo ha pisado: caen todos
    let n = 0; for (const Q of players) { if (Q.dead) continue; const l = hypot(Q.x - po.x, Q.y - po.y) < 260; Q.vi = .001; Q.viX = l ? po.x : Q.x; Q.viY = l ? po.y : Q.y; Q.viA = Q.x; Q.viB = Q.y; n++; } if (n) sfx('umentra'); return n;
  }
  const anula = () => { for (const Q of players) Q.vi = 0; };
  function cuenta(dt) {   // true mientras se cae. Al terminar, el que llama cambia de mapa
    let v = 0; for (const Q of players) if (Q.vi > 0) v = max(v, Q.vi += dt); return v;
  }
  function paso(dt) {   // P no se mueve ni ataca mientras cae
    if (P.vi > 0) { const f = S(P.vi / SALTA); P.vx = P.vy = 0; P.moving = false; const a = atan2(P.viB - P.viY, P.viA - P.viX) + 1.5 * f, d = hypot(P.viA - P.viX, P.viB - P.viY) * (1 - f); P.x = P.viX + cos(a) * d; P.y = P.viY + sin(a) * d; updateCamSi(dt); return true; }
    if (!(P.baja > 0)) return false; P.baja = max(0, P.baja - dt); P.vx = P.vy = 0; P.moving = false; if (!P.baja) P.hurtCd = max(P.hurtCd || 0, 1.5); updateCamSi(dt); return true;
  }
  const updateCamSi = dt => { if (P === me) updateCam(dt); };
  function llega() { if (game.inspect || game.lobby) return; for (const Q of players) { Q.vi = 0; if (!Q.dead) Q.baja = BAJA; } }
  function red(dt) { for (const Q of players) { if (Q.vi > 0) { Q._vc = Q._vc > 0 ? min(FIN, Q._vc + dt) : Q.vi; Q.vi = Q._vc; } else Q._vc = 0; if (Q.baja > 0) { Q._vb = Q._vb > 0 ? max(.001, Q._vb - dt) : Q.baja; Q.baja = Q._vb; } else Q._vb = 0; } }   // invitado: lleva su cuenta
  function tick() {   // en todos: qué portal hay, cuándo se cierra y los sonidos
    if (!game || !me) return; if (juego !== game) { juego = game; F = []; ult = cayo = SN = FD = null; } const po = game.portal, t = T(), aqui = curBiome + curEra; F = F.filter(q => t - q.t0 < .85 && q.aqui === aqui);
    if (ult && (!po || po.x !== ult.x || po.y !== ult.y) && ult.aqui === aqui && !players.some(q => q.vi > 0)) { F.push({ po: ult.po, t0: t, aqui }); if (net.role !== 'guest') sfx('umcierra'); ult = null; }
    if (!game.lobby && !po) artGet('portal');   // siempre a mano: al salir de la base se sueltan todas las hojas
    if (po) { if (!ult || ult.x !== po.x) { ult = { x: po.x, y: po.y, aqui, p: 0, c: po.tva && po.to === 'agencia' ? '255,150,60' : tema(po.to)[0] }; } ult.po = po; const p = po.t < (po.tva ? .12 : ROTO) ? 1 : 2; if (ult.p < p) { ult.p = p; if (p === 2 && po.t < 1.5) { if (net.role !== 'guest') sfx(po.tva ? 'umpuerta' : 'umabre'); if (hypot(po.x - me.x, po.y - me.y) < 700) { game.shake = max(game.shake, po.tva ? 3 : 9); for (let i = 0; i < (pocos() ? 8 : 22); i++) { const a = rand(0, TAU), v = rand(80, 340); particles.push({ x: po.x + cos(a) * 30, y: po.y + sin(a) * (po.tva ? 50 : 30), vx: cos(a) * v, vy: sin(a) * v, t: 0, life: rand(.3, .8), color: i % 3 ? `rgb(${ult.c})` : '#ffffff', size: rand(2.5, 5.5) }); } } } else if (p === 1 && net.role !== 'guest') sfx('umraja'); } }
    for (const Q of players) { const b = Q.baja || 0; if (Q._ub > 0 && b <= 0 && !Q.dead) aterriza(Q); Q._ub = b; }
  }
  function ficha(cx, cy) {   // al entrar da un salto y se hunde; al llegar baja hasta el suelo
    if (P._uf || P._um || !(P.vi > 0 || P.baja > 0)) return false; const f = sat(P.vi / SALTA), k = P.vi > 0 ? (P === me ? 1 + .24 * S(f) + .3 * sin(PI * f) : P.vi < SALTA ? 1 + .35 * sin(PI * f) : max(0, 1 - (P.vi - SALTA) / .3)) : 1 + .54 * (P.baja / BAJA) ** 1.5, X = P.x - cx, Y = P.y - cy; if (k <= .02) return true; if (P.baja > 0) { ctx.save(); ctx.globalAlpha = .5; const r = 74 - 30 * (1 - P.baja / BAJA), o = P.baja / BAJA; ctx.drawImage(cdSoft('8,6,16'), X - r + 20 * o, Y - r + 26 * o, r * 2, r * 2); ctx.restore(); }
    P._uf = 1; ctx.save(); ctx.translate(X, Y); if (P.vi > 0 && P !== me) ctx.rotate(S(f) * 2.6); ctx.scale(k, k); ctx.translate(-X, -Y); try { drawPlayer(cx, cy); } finally { P._uf = 0; } ctx.restore(); return true;
  }
  Object.assign(SFX_EXTRA, {
    umraja: a => { for (let i = 0; i < 5; i++) noiseBurst(a, .07, .05 + i * .012, 'bandpass', 900 + i * 380, i * .11); tone(a, 'sine', 46, 92, .62, .1); noiseBurst(a, .6, .05, 'lowpass', 260); },
    umabre: a => { noiseBurst(a, .7, .16, 'lowpass', 420); tone(a, 'sine', 120, 38, .6, .17); noiseBurst(a, .4, .05, 'highpass', 3600, .02); [392, 523, 659, 988].forEach((f, i) => tone(a, 'sine', f, f * 1.01, .9, .022, .08 + i * .07)); },
    umpuerta: a => { tone(a, 'sine', 210, 420, .3, .05); tone(a, 'triangle', 630, 640, .5, .022, .14); noiseBurst(a, .35, .03, 'bandpass', 2400); }, umcierra: a => { tone(a, 'sine', 640, 70, .55, .06); noiseBurst(a, .5, .06, 'bandpass', 900, 0, .35); noiseBurst(a, .12, .11, 'lowpass', 340, .52); },
    umentra: a => { noiseBurst(a, 1.25, .14, 'bandpass', 620, 0, .7); tone(a, 'sine', 300, 62, 1.2, .09); tone(a, 'sawtooth', 90, 340, 1.2, .016, 0, 900); [784, 988, 1175, 1568].forEach((f, i) => tone(a, 'sine', f, f * .5, .5, .016, .3 + i * .16)); },
    umcae: a => { noiseBurst(a, .45, .17, 'lowpass', 340); tone(a, 'sine', 105, 36, .4, .17); noiseBurst(a, .3, .035, 'highpass', 4200, .03); [659, 880, 1319].forEach((f, i) => tone(a, 'sine', f, f, .7, .018, .06 + i * .06)); },
  });
  const cine = () => !!game && !!me && (me.vi > SALTA * .5 || me.baja > 0), oculto = Q => Q.vi > SALTA - .05 && Q === me, dentro = () => P.vi > 0 || P.baja > 0;
  return { FIN, dibuja, hueca, carga, suelo, flecha, vuelo, aire, entra, anula, cuenta, paso, llega, red, tick, ficha, cine, oculto, dentro };
})();
