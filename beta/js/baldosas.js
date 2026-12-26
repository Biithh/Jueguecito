'use strict';
// =============================================================== las fotos de los mapas, por baldosas (25-12-2026)
// Cada foto está a 2 píxeles por unidad y cortada en cuadros de 640 unidades (img/arte/mapas/<foto>/ij.webp, los hace beta/arte/nitidez.py).
//   · primero se piden los que tienes delante, luego los de alrededor y, cuando no hay prisa, el resto del mapa: al andar ya están
//   · en memoria solo quedan abiertos los que se usan; cada uno se abre al tamaño justo de la pantalla
//   · Baldosas.lista(x, y, w, h)  ¿está ya todo lo de ese recuadro?   Baldosas.trae(mapa)  ve trayendo ese mapa (el del portal, el siguiente…)
//   · el telón: si se llega a un sitio cuya foto no está, unas nubes lo tapan y se abren cuando se ve bien (telon, abajo)
const Baldosas = (() => {
  const { min, max, floor, ceil, abs, round, hypot, sin, cos, PI } = Math, L = 640, B = 8, web = PUEDE_BLOB;
  const T = new Map(), datos = new Map();   // clave «foto/ij» → { b: imagen abierta, est, u } · archivos ya descargados
  let cola = [], abriendo = 0, bajando = 0, n = 0;
  const mide = k => { const Z = BIOMES[k] || {}, z = Z.size || 3200; return [Z.sizeW || z, z]; }, caja = k => { const [w, h] = mide(k); return (FT_DATA[k] && FT_DATA[k].caja) || [0, 0, w, h]; };
  const hay = k => ftOn(k) && !FT[k].sinfoto, nx = C => ceil((C[2] - C[0]) / L - .02), ny = C => ceil((C[3] - C[1]) / L - .02), esc = () => { const s = min(2, DPR * ZOOM); if (MOBILE) return min(2, max(1, ceil(s * 4 - .04) / 4));   // en el móvil, lo justo para su pantalla: la mitad de memoria y se abren antes
    return s > 1.98 || abs(4 * s - round(4 * s)) > .02 ? 2 : s; };
  const url = q => 'img/arte/mapas/' + q + '.webp', tope = () => MOBILE ? 14 : 30;
  function anota(q, p) { let o = T.get(q); if (!o) { o = { b: null, est: 0, u: n, p }; T.set(q, o); cola.push(q); } o.u = n; if (p < o.p) o.p = p; return o; }
  function cierra(q) { const o = T.get(q); T.delete(q); if (o && o.b && o.b.close) o.b.close(); }
  function baja(q) { let p = datos.get(q); if (!p) { p = bajaBlob(url(q)); datos.set(q, p); p.catch(() => datos.delete(q)); } return p; }
  function abre(q) {
    const o = T.get(q), s = esc(); if (!o || o.est) return; o.est = 1; abriendo++; const fin = b => { abriendo--; if (T.get(q) === o) { o.b = b; o.s = s; o.est = 2; if (!b) o.mal = performance.now(); } else if (b && b.close) b.close(); paso(); };
    const como = (w, h) => s < 1.98 ? { resizeWidth: round(w * s / 2), resizeHeight: round(h * s / 2), resizeQuality: 'high' } : undefined;
    const img = () => { const im = new Image(); im.onload = () => window.createImageBitmap ? createImageBitmap(im, como(im.naturalWidth, im.naturalHeight)).then(fin, () => fin(im)) : fin(im); im.onerror = () => fin(null); im.src = url(q); };
    const [f, ij] = q.split('/'), C = caja(f.startsWith('era_') ? 'agencia' : f), i = +ij[0], j = +ij[1], w = 2 * (min(L, C[2] - C[0] - i * L) + B), h = 2 * (min(L, C[3] - C[1] - j * L) + B);
    if (web) baja(q).then(b => createImageBitmap(b, como(w, h))).then(fin, img); else img();
  }
  function paso() { if (!cola.length) return; cola = cola.filter(q => { const o = T.get(q); return o && !o.est; }).sort((a, b) => T.get(a).p - T.get(b).p); while (cola.length && abriendo < (MOBILE ? 3 : 5)) abre(cola.shift()); }
  // ---- lo que usan los mapas
  function cada(k, x, y, w, h, fn) { const C = caja(k), f = ftNom(k), a = max(0, floor((x - C[0]) / L)), b = min(nx(C) - 1, floor((x + w - C[0] - .01) / L)), c = max(0, floor((y - C[1]) / L)), d = min(ny(C) - 1, floor((y + h - C[1] - .01) / L)); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) fn(f + '/' + i + j, C[0] + i * L, C[1] + j * L, min(L, C[2] - C[0] - i * L), min(L, C[3] - C[1] - j * L)); }
  function lista(k, x, y, w, h) { let ok = true; if (!hay(k)) return true; cada(k, x, y, w, h, q => { const o = anota(q, 0); if (!o.b) ok = false; }); return ok; }
  function pide(k, x, y, w, h, p = 1) { if (hay(k)) { cada(k, x, y, w, h, q => anota(q, p)); paso(); } }
  function pon(g, k, x, y, w, h, X, Y, z) {   // el trozo [x, y, w, h] del mapa k en (X, Y), a escala z. Devuelve cuántas baldosas faltaban
    let faltan = 0; g.imageSmoothingQuality = 'high'; cada(k, x, y, w, h, (q, bx, by, bw, bh) => { const o = anota(q, 0); if (!o.b) { faltan++; return; }
      const m = 1.5, a = max(x, bx - m), b = max(y, by - m), c = min(x + w, bx + bw + m), d = min(y + h, by + bh + m), s = o.s, e = B / 2; if (c <= a || d <= b) return;   // cada una pisa un poco a la vecina: sin rayas entre ellas
      g.drawImage(o.b, (a - bx + e) * s, (b - by + e) * s, (c - a) * s, (d - b) * s, X + (a - x) * z, Y + (b - y) * z, (c - a) * z, (d - b) * z); }); return faltan;
  }
  const centro = k => { const p = FT[k] && FT[k].ini, [w, h] = mide(k); return p || [w / 2, h / 2]; };
  const NEC = { }; // hojas que lleva cada mapa además de la foto
  function hojas(k) { const F = FT[k], D = FT_DATA[k]; if (!F || !D) return; artGet(ftNom(k) + '-s'); if (F.hojas) for (const q of F.hojas) artGet(q); if (D.copa) for (const c of D.copa) { const C = (F.copa && F.copa[c[3]]) || FT_COPA[c[3]]; if (C && !ARTS[C[0]]) artGet(C[0]); } if (NEC[k] === undefined) NEC[k] = 1; }
  let sig = [], rato = 0, elegido = null; const guarda = new Set(), suya = k => guarda.has(k);   // guarda: hojas del mapa al que vas; al salir de la base no se sueltan
  function trae(k) { if (!k || !ftOn(k)) return; hojas(k); if (!hay(k)) return; const [x, y] = centro(k); pide(k, x - VW / 2 - 60, y - VH / 2 - 60, VW + 120, VH + 120, 2); if (!sig.includes(k)) sig.push(k); }
  function espera() {   // en la base, cuando ya se ve bien: el mapa al que irás
    const k = mapaQueToca(); if (k === elegido || !cdLista() || abriendo) return; elegido = k; const antes = new Set(Object.keys(ARTS)); trae(k); guarda.clear(); for (const q in ARTS) if (!antes.has(q)) guarda.add(q);
  }
  function tic(dt) {   // una vez por fotograma
    if (game && game.lobby && !net.role) { if (n % 20 === 0) espera(); } else elegido = null;
    n++; for (const [q, o] of T) if (o.est === 2 && !o.b && performance.now() - o.mal > 4000) T.delete(q);   // la que no llegó se vuelve a pedir
    if (T.size > tope()) for (const [q, o] of [...T].filter(([, o]) => o.est === 2 && n - o.u > 30).sort((a, b) => a[1].u - b[1].u).slice(0, T.size - tope())) cierra(q);
    if (game && !game.lobby && ftOn() && hay(curBiome) && me) pide(curBiome, cam.x - 420, cam.y - 420, VW + 840, VH + 840, 3); paso();
    if (web && !MOBILE && (rato += dt) > .25 && !abriendo && bajando < 2) { rato = 0; const todas = []; for (const k of [game && !game.lobby ? curBiome : null, ...sig]) if (k && hay(k)) { const C = caja(k); cada(k, C[0], C[1], C[2] - C[0], C[3] - C[1], q => { if (!datos.has(q)) todas.push(q); }); if (todas.length) break; } const q = todas[0]; if (q) { bajando++; const f = () => bajando--; baja(q).then(f, f); } }   // el resto del mapa, de una en una y sin estorbar
    if (sig.length > 3) sig.shift(); if (datos.size > 130) for (const q of datos.keys()) { if (datos.size <= 90) break; if (!q.startsWith(ftNom(curBiome) + '/')) datos.delete(q); }
  }
  // ---- ¿se ve ya bien el sitio donde estás? (la foto, el suelo hecho y todas las hojas que se han pedido al dibujarlo)
  function listo() {
    if (!game) return true; if (!game.lobby && ftOn() && FT[curBiome].hojas) for (const q of FT[curBiome].hojas) artGet(q); for (const k in ARTS) if (!ARTS[k].ok && !ARTS[k].bad) return false;
    return game.lobby ? cdLista() : lista(curBiome, cam.x, cam.y, VW, VH) && (!ftOn() || FT[curBiome].sinfoto || Suelo.hecho);
  }
  // ---- telón de nubes
  let de = null, sitio = '', al = 0, esp = 0, reloj = 0, visto = 0;
  const tapa = () => Rescate.on || Capsula.cine() || (game && !game.lobby && me && me.cae > 0) || (typeof Menu !== 'undefined' && Menu.on);
  function telon() {
    if (!game || !me || !curBiome) return; const s = curBiome + (curBiome === 'agencia' ? curEra : ''), ms = performance.now(), dt = min(.05, (ms - reloj) / 1000); reloj = ms;
    if (de !== game || sitio !== s) { const primera = !de, nueva = de !== game; de = game; sitio = s; visto = 0; esp = 0; al = tapa() || primera && !game.lobby ? 0 : 1; if (al && (listo() || !primera && !nueva && !game.lobby && lista(curBiome, cam.x, cam.y, VW, VH))) al = 0; if (al) { artGet('nubes'); artGet('fx-humo'); } }
    if (al <= 0) return; if (tapa()) { al = 0; return; }
    if (!visto) { esp += dt; if ((esp > .12 && listo()) || esp > 7) visto = 1; } else al = max(0, al - dt / .55);
    const g = ctx, u = 1 - al, q = g.createLinearGradient(0, 0, 0, VH), R = hypot(VW, VH) * .5; g.save(); q.addColorStop(0, '#4f8ed2'); q.addColorStop(1, '#b4dcf6'); g.globalAlpha = min(1, al * 1.5); g.fillStyle = q; g.fillRect(0, 0, VW, VH); const N = OPT.fx === 'bajo' ? 7 : 13;
    for (let i = 0; i < N; i++) { const a = i * 2.39996, d = R * (Math.sqrt((i + .5) / N) * 1.05 + u * 1.1); Capsula.nube(i, VW / 2 + cos(a) * d + 16 * sin(ms / 1400 + i), VH / 2 + sin(a) * d, R * (.33 + .16 * srnd(i, 171)), srnd(i, 172) * 6, min(1, al * 1.8)); }   // se apartan hacia los lados al abrirse
    g.restore();
  }
  return { suya, lista, pide, pon, trae, tic, listo, telon, hay, centro, caja, get tapado() { return al > .6; }, get n() { return T.size; }, get cola() { return cola.length + abriendo; } };
})();
