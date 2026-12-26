'use strict';
// =============================================================== el rescate (beta): un gancho te saca de la partida
// Al elegir en la pantalla final, llega una nave, te suelta un gancho, te engancha y te lleva volando entre las nubes hasta la partida nueva o hasta la base, donde te deja caer.
//   · se lleva a todos los que jugabais: un gancho para cada uno, el tuyo y los de tus compañeros (Caida.otros). En línea la ve cada cual en su pantalla
//   · en pleno vuelo se hace de noche y, al volver la luz, estás en otro mapa
//   · Rescate.va(fn)   fn es lo que cambia de sitio (newGame, goMenu, un reto…); se llama a mitad de vuelo, con el cielo tapándolo todo
//   · f: 0 nada · 1 te engancha y sube · 2 vuelo (espera a que llegue la foto del mapa) · 3 baja y te suelta. Solo aspecto y solo en tu pantalla
// Hoja: img/arte/rescate.webp (beta/arte/rescate.py), 600×300 unidades: nave (200,150), garra abierta (450,50) y cerrada (450,150), aspas (450,250) y cable (550,150).
const Rescate = (() => {
  const { sin, cos, PI, min, max, hypot, atan2, ceil } = Math, TAU_ = PI * 2, sat = v => max(0, min(1, v)), S = v => { v = sat(v); return v * v * (3 - 2 * v); }, sal = v => 1 - (1 - sat(v)) ** 3, mez = (a, b, u) => a + (b - a) * u, sd = (i, k) => srnd(i, k), pocos = () => OPT.fx === 'bajo';
  const ENTRA = .62, PILLA = .86, TIRA = 1.1, TA = 1.82, TB = 1.25, TC = 2.1, LLEGA = .92, SUELTA = 1, TOCA = 1.26, DIR = -.34;   // segundos de cada paso
  let f = 0, e = 0, fn = null, reloj = 0, odo = 0, prisa = 1, hechos = 0, img = null, arma = null, KH = 1, rota = 0, pieza = null, juego = null, otros = [], viste = 0;
  function cel(cx, cy, w, h, x, y, k, rot) { const im = artGet('rescate'); if (!im) return; const q = im.naturalWidth / 600; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(im, (cx - w / 2) * q, (cy - h / 2) * q, w * q, h * q, -w * k / 2, -h * k / 2, w * k, h * k); ctx.restore(); }
  const paso1 = (n, s, g) => { if (hechos < n && e >= s) { hechos = n; g(); } };
  function va(go) {
    if (f) return; if (!me || !game || state !== 'gameover' || !Caida.viva()) { go(); return; }
    Caida.prepara(me); [img, arma] = Caida.hojas; KH = Caida.lado; const p = Caida.pose(me); rota = p[2]; pieza = p[3]; f = 1; e = 0; hechos = 0; prisa = 1; fn = go; reloj = odo = 0; juego = game; otros = Caida.otros; viste = 0; artGet('rescate'); artGet('nubes'); artGet('fx-humo'); if (net.role === 'host' && net.peers.length) netSend({ k: 'nave' });
    showOverlay(null); mouse.down = false; keys.clear(); sfx('resnave');
  }
  function acaba() { f = 0; fn = img = arma = pieza = juego = null; otros = []; }
  function paso(dt) {
    if (!f) return; if (f === 3 && (game !== juego || (state !== 'playing' && state !== 'netguest' && e < TOCA))) { acaba(); return; } if (f === 1 && !artGet('rescate') && reloj < 1.2) { reloj += dt; return; }
    dt *= prisa; e += dt; reloj += dt; odo += dt * (f === 1 ? S((e - TIRA) / .6) * 1.25 : f === 2 ? 1.25 : mez(1.25, .12, S(e / LLEGA)));
    if (f === 1) {
      const [X, Y] = Caida.pose(me); if (e > .3) for (const o of enemies) { const d = hypot(o.x - X, o.y - Y) || 1; if (d < 330 && !o.dead && o.type !== 'jefe') { const v = (330 - d) * 1.5 * dt; o.x += (o.x - X) / d * v; o.y += (o.y - Y) / d * v; o.wob += dt * 9; } }   // el viento de las turbinas aparta a los que hacían corro
      paso1(1, ENTRA - .06, () => sfx('rescable')); paso1(2, PILLA, () => sfx('resclac')); paso1(3, TIRA, () => sfx('restira'));
      if (e >= TA) { const g = fn; f = 2; e = 0; hechos = 0; fn = null; try { g(); } catch (err) { console.error(err); } if (!game || game === juego || (state !== 'playing' && state !== 'netguest')) { acaba(); return; } juego = game; game.banner = 0; game.shake = 0; updateCam(); }
    } else if (f === 2) { Fogon.paso(MOBILE ? 14 : 10); if (game.waiting) { juego = game; if (reloj > 25) acaba(); return; } if (e >= TB && (Capsula.lista() || (viste += dt) > 6)) { otros = otros.filter(o => players.some(q => q !== me && q.idx === o.idx)); updateCam(); f = 3; e = 0; hechos = 0; sfx('resllega'); } }
    else { paso1(1, SUELTA, () => sfx('ressuelta')); paso1(2, TOCA, () => { toca(); }); if (e >= TC) acaba(); }
  }
  function toca() {   // pies en el suelo: polvo, un golpecito y el control
    const c = Capsula.polvo(); sfx('restoca'); game.shake = max(game.shake, 5); if (!game.lobby) game.banner = max(game.banner, 3);
    for (let i = 0; i < (pocos() ? 7 : 16); i++) { const a = i * TAU_ / 16 + rand(-.1, .1), v = rand(90, 210); particles.push({ x: me.x + cos(a) * me.r, y: me.y + sin(a) * me.r, vx: cos(a) * v, vy: sin(a) * v, t: 0, life: rand(.25, .5), color: c[1 + i % 2], size: rand(2.5, 4.5) }); }
  }
  // ---------------------------------------------------------------- dónde está cada cosa en este instante (unidades de pantalla)
  const gancho = (n, k, a) => [n[0] + cos(a) * -49 * k, n[1] + sin(a) * -49 * k], F = () => [VW * .57, VH * .36], ES = () => min(1, VH / 700), cuelga = (i = 0) => [DIR + PI - .72 + (otros.length ? [.16, -.5, -1.08, .62][i] : 0) + .17 * sin(reloj * 5.2 + i * 1.7), (228 * [1, .94, .8, .62][i] + 9 * sin(reloj * 7.7 + i)) * ES()];
  function donde(cx, cy) {
    const o = { b: null, garra: null, cierra: 1, gk: 1, sue: 0, vx: 0 };
    if (f === 1) {
      const [X, Y] = Caida.pose(me), C = Caida.camara(cx, cy) || [1, 0, 0], G = [(X - cx) * C[0] + C[1], (Y - cy) * C[0] + C[2]], H = [G[0] + 96 * ES(), G[1] - 232 * ES()], u = sal((e - .04) / (ENTRA - .04)), q = sat((e - TIRA) / (TA - TIRA)), m = S(q), fl = F(), z = 6 * sin(reloj * 3.1) * (1 - m), tens = S((e - PILLA) / .1) * (1 - S((e - TIRA) / .12));
      o.G = G; o.q = q; o.n = [mez(mez(H[0] - VW * .85, H[0], u), fl[0], m), mez(mez(H[1] - VH * .3, H[1], u), fl[1], m) + z - 5 * tens]; o.a = mez(mez(.3, -.06, u), DIR, m) + .02 * sin(reloj * 2.3); o.k = mez(mez(1.35, .96, u), .92, m) * ES(); o.gas = max(1 - u, m * 1.25, .16); const A = o.A = gancho(o.n, o.k, o.a);
      if (e >= PILLA) { const [p1, l1] = cuelga(), dx = G[0] - A[0], dy = G[1] - A[1], p0 = atan2(dy, dx), l0 = hypot(dx, dy); const p = mez(p0 < -1 ? p0 + TAU_ : p0, p1, m), l = mez(l0, l1, m), T0 = tens * 1.6; o.b = [A[0] + cos(p) * l + sin(reloj * 90) * T0, A[1] + sin(p) * l, 1 + .26 * S(q * 2.2), gira(rota, p - PI / 2, S(q * 1.7))]; o.garra = o.b; o.gk = o.b[2]; o.cierra = 1; }
      else if (e > ENTRA - .06) { const w = sat((e - ENTRA + .06) / (PILLA - ENTRA + .02)) ** 1.5; o.garra = [mez(A[0], G[0], w) + sin(w * 9) * 14 * (1 - w), mez(A[1], G[1], w)]; o.gk = mez(1.55, 1, w); o.cierra = 0; }
    } else if (f === 2) { const [p, l] = cuelga(); o.q = 1; o.n = F(); o.n[1] += 5 * sin(reloj * 3.1); o.a = DIR + .02 * sin(reloj * 2.3); o.k = .92 * ES(); o.gas = 1.25; const A = o.A = gancho(o.n, o.k, o.a); o.b = [A[0] + cos(p) * l, A[1] + sin(p) * l, 1.26, p - PI / 2]; o.garra = o.b; o.gk = 1.26; }
    else {
      const G = [me.x - cx, me.y - cy], H = [G[0] + 96 * ES(), G[1] - 226 * ES()], u = S(e / LLEGA), s = sat((e - SUELTA) / (TC - SUELTA)), fl = F(), w = s ** 2.1; o.G = G; o.q = 1 - sat(e / LLEGA); o.n = [mez(fl[0], H[0], u) + cos(DIR) * VW * 1.1 * w, mez(fl[1], H[1], u) + sin(DIR) * VW * 1.1 * w]; o.a = mez(mez(DIR, -.05, u), DIR, S(s * 3)); o.k = (mez(.92, .96, u) + .7 * w) * ES(); o.gas = max(1.25 * (1 - u), .16, s * 3); const A = o.A = gancho(o.n, o.k, o.a);
      if (e < SUELTA) { const [p1, l1] = cuelga(), dx = G[0] - A[0], dy = G[1] - A[1], p = mez(p1, atan2(dy, dx), u), l = mez(l1, hypot(dx, dy), u); o.b = [A[0] + cos(p) * l, A[1] + sin(p) * l, 1.26, p - PI / 2]; o.garra = o.b; o.gk = 1.26; }
      else { const v = sat((e - SUELTA) / .5), l = mez(hypot(G[0] - A[0], G[1] - A[1]), 0, sal(v)); if (v < 1) { const c = S((e - SUELTA) / .3), gx = G[0], gy = G[1] - 0; o.garra = [mez(gx, A[0], S(v)), mez(gy, A[1], S(v))]; o.gk = mez(1.26, 1.5, v); o.cierra = 0; } if (e < TOCA) o.cae = sat((e - SUELTA) / (TOCA - SUELTA)); }
    }
    return o;
  }
  // lo mismo para el compañero n.º i (1-3): su propio gancho, desde la misma nave
  function donde2(o, i, cx, cy) {
    const O = otros[i - 1], A = o.A, r = { b: null, garra: null, cierra: 1, gk: 1, O }; if (!A) return r;
    if (f === 1) {
      const C = Caida.camara(cx, cy) || [1, 0, 0], G = r.G = [(O.x - cx) * C[0] + C[1], (O.y - cy) * C[0] + C[2]], t = e - .07 * i;
      if (t >= PILLA) { const m = S(o.q), [p1, l1] = cuelga(i), dx = G[0] - A[0], dy = G[1] - A[1], p0 = atan2(dy, dx), p = mez(p0 < -1 ? p0 + TAU_ : p0, p1, m), l = mez(hypot(dx, dy), l1, m); r.b = [A[0] + cos(p) * l, A[1] + sin(p) * l, 1 + .26 * S(o.q * 2.2), gira(O.rota, p - PI / 2, S(o.q * 1.7))]; r.garra = r.b; r.gk = r.b[2]; }
      else if (t > ENTRA - .06) { const w = sat((t - ENTRA + .06) / (PILLA - ENTRA + .02)) ** 1.5; r.garra = [mez(A[0], G[0], w) - sin(w * 9) * 14 * (1 - w), mez(A[1], G[1], w)]; r.gk = mez(1.55, 1, w); r.cierra = 0; }
    } else if (f === 2) { const [p, l] = cuelga(i); r.b = [A[0] + cos(p) * l, A[1] + sin(p) * l, 1.26, p - PI / 2]; r.garra = r.b; r.gk = 1.26; }
    else {
      const Q = players.find(q => q.idx === O.idx && q !== me); if (!Q) return r; const G = r.G = [Q.x - cx, Q.y - cy], u = S(e / LLEGA); r.Q = Q;
      if (e < SUELTA) { const [p1, l1] = cuelga(i), dx = G[0] - A[0], dy = G[1] - A[1], p = p1 + gira(0, atan2(dy, dx) - p1, u), l = mez(l1, hypot(dx, dy), u); r.b = [A[0] + cos(p) * l, A[1] + sin(p) * l, 1.26, p - PI / 2]; r.garra = r.b; r.gk = 1.26; }
      else { const v = sat((e - SUELTA) / .5); if (v < 1) { r.garra = [mez(G[0], A[0], S(v)), mez(G[1], A[1], S(v))]; r.gk = mez(1.26, 1.5, v); r.cierra = 0; } if (e < TOCA) r.cae = sat((e - SUELTA) / (TOCA - SUELTA)); }
    }
    return r;
  }
  const gira = (a, b, u) => { let d = (b - a) % TAU_; if (d > PI) d -= TAU_; if (d < -PI) d += TAU_; return a + d * u; };
  // ---------------------------------------------------------------- dibujo
  const negra = () => { const im = artGet('rescate'); return im && rkSpr('ressombra', 512, (g, Z) => { const q = im.naturalWidth / 600; g.filter = 'blur(7px)'; g.drawImage(im, 60 * q, 10 * q, 280 * q, 280 * q, 24, 24, Z - 48, Z - 48); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#080a16'; g.fillRect(0, 0, Z, Z); }); };
  function sombra(o, al) { const h = negra(); if (!h || al <= .01) return; const L = 280 * o.k * 1.1; ctx.save(); ctx.globalAlpha = al; ctx.translate(o.n[0] + 62, o.n[1] + 128); ctx.rotate(o.a); ctx.drawImage(h, -L / 2, -L / 2, L, L); ctx.restore(); }
  function llama(x, y, L, w, i) {   // chorro de los motores: tres tonos planos con contorno, siempre moviéndose
    if (L < 4) return; const g = ctx, t = reloj, dib = (l, a, c, bor) => { const v = sin(t * 41 + i * 2) * a * .3; g.beginPath(); g.moveTo(x, y - a); g.bezierCurveTo(x - l * .35, y - a * 1.35, x - l * .7, y - a * .5 + v, x - l * (1 + .1 * sin(t * 53 + i)), y + v); g.bezierCurveTo(x - l * .7, y + a * .5 + v, x - l * .35, y + a * 1.35, x, y + a); g.closePath(); if (bor) { g.lineWidth = 3; g.strokeStyle = bor; g.stroke(); } g.fillStyle = c; g.fill(); }; g.lineJoin = 'round'; dib(L, w, '#ff7a1c', '#7a2208'); dib(L * .68, w * .7, '#ffc23a'); dib(L * .4, w * .42, '#fff6d6');
  }
  function nave(o) {
    const g = ctx; g.save(); g.translate(o.n[0], o.n[1]); g.rotate(o.a); g.scale(o.k, o.k); for (const s of [-1, 1]) llama(-122, s * 19, 78 * o.gas, 9.5, s); g.restore(); cel(200, 150, 280, 280, o.n[0], o.n[1], o.k, o.a);
    g.save(); g.translate(o.n[0], o.n[1]); g.rotate(o.a); g.scale(o.k, o.k); for (const [i, x, y] of [[0, 60, 88], [1, 60, -88], [2, -72, 88], [3, -72, -88]]) { const a = reloj * (i % 2 ? 31 : -31) + i; g.globalAlpha = .3; for (const d of [.42, .84]) cel(450, 250, 60, 60, x, y, 1, a - d * (i % 2 ? 1 : -1)); g.globalAlpha = .85; cel(450, 250, 60, 60, x, y, 1, a); } g.globalAlpha = 1; g.restore();
  }
  function cable(a, b) {   // trenzado, con un poco de panza cuando va flojo
    const im = artGet('rescate'); if (!im) return; const q = im.naturalWidth / 600, D = hypot(b[0] - a[0], b[1] - a[1]), n = max(2, ceil(D / 13)), pan = f === 1 && e > PILLA && e < TIRA + .1 ? 0 : 13, nx = -(b[1] - a[1]) / (D || 1), ny = (b[0] - a[0]) / (D || 1), P = i => { const u = i / n, c = 4 * u * (1 - u) * pan * sin(reloj * 4.4); return [mez(a[0], b[0], u) + nx * c, mez(a[1], b[1], u) + ny * c]; };
    for (let i = 0; i < n; i++) { const p = P(i), r = P(i + 1), l = hypot(r[0] - p[0], r[1] - p[1]), an = atan2(r[1] - p[1], r[0] - p[0]); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(an); ctx.fillStyle = '#17121d'; ctx.fillRect(-.6, -4.1, l + 1.2, 8.2); ctx.drawImage(im, (512 + i * 13 % 62) * q, 146 * q, 13 * q, 8 * q, -.4, -5.4, l + .8, 10.8); ctx.restore(); }
  }
  function cuerpo(b, quieta) { if (!img) return; const L = KH * b[2], g = ctx; g.save(); g.translate(b[0], b[1]); g.rotate(b[3]); g.imageSmoothingQuality = 'high'; g.drawImage(img, -L / 2, -L / 2, L, L); g.restore(); }
  function cuelgaDe(O, b) { const L = O.KH * b[2], g = ctx; g.save(); g.translate(b[0], b[1]); g.rotate(b[3]); g.imageSmoothingQuality = 'high'; g.drawImage(O.img, -L / 2, -L / 2, L, L); if (O.arma) g.drawImage(O.arma, -L / 2, -L / 2, L, L); g.restore(); }
  function suArma(b, o) {   // el arma que se le había caído salta otra vez a su mano
    if (!arma || !pieza) return; const L = KH * b[2], u = f === 1 ? S((e - PILLA) / .24) : 1, C = f === 1 && u < 1 ? Caida.camara(cam.x, cam.y) || [1, 0, 0] : null, p = C ? [(pieza[0] - cam.x) * C[0] + C[1], (pieza[1] - cam.y) * C[0] + C[2]] : b, g = ctx; g.save(); g.translate(mez(p[0], b[0], u), mez(p[1], b[1], u) - 30 * sin(PI * u)); g.rotate(gira(pieza[2], b[3], u)); g.drawImage(arma, -L / 2, -L / 2, L, L); g.restore();
  }
  // la noche: estrellas que pasan de largo y un poco de resplandor
  function noche(no) {
    const g = ctx, R = hypot(VW, VH) * .5, c = cos(DIR), s = sin(DIR); g.save(); g.lineCap = 'round'; for (let i = 0; i < (pocos() ? 24 : 70); i++) { const p = .35 + sd(i, 151), v = (odo * .42 * p + sd(i, 152)) % 1, d = (1 - 2 * v) * R * 1.2, l = (sd(i, 153) * 2 - 1) * R, X = VW / 2 + c * d - s * l, Y = VH / 2 + s * d + c * l, L = 5 + 26 * p; g.globalAlpha = no * sin(PI * v) * (.35 + .6 * sd(i, 154)); g.strokeStyle = i % 5 ? '#cfd8ff' : '#ffe2b0'; g.lineWidth = 1 + 1.7 * p * sd(i, 155); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - c * L, Y - s * L); g.stroke(); } g.restore();
  }
  function focos(o, no) {   // la luz de la panza cae sobre los que cuelgan; delante, los faros
    const g = ctx; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .34 * no; const R = 215 * ES(), b = o.b || o.n; g.drawImage(cdSoft('255,214,150'), (o.n[0] + b[0]) / 2 - R, (o.n[1] + b[1]) / 2 - R, R * 2, R * 2); g.translate(o.n[0], o.n[1]); g.rotate(o.a); g.scale(o.k, o.k); g.globalAlpha = .5 * no; g.drawImage(cdSoft('190,225,255'), 110, -95, 330, 190); g.globalAlpha = .75 * no; g.drawImage(cdSoft('225,240,255'), 105, -34, 90, 68); g.restore();
  }
  let foto = null, masc = null;
  function cielo(z, ox, oy, x, y, al, fr) {   // el suelo se aleja (o llega) por detrás de las nubes, que pasan de largo en la dirección del vuelo
    const C = ctx.canvas, W = max(2, C.width >> 1), H = max(2, C.height >> 1), g = ctx; if (!foto) foto = document.createElement('canvas'); if (foto.width !== W || foto.height !== H) { foto.width = W; foto.height = H; masc = null; }
    if (!masc) { masc = document.createElement('canvas'); masc.width = W >> 2; masc.height = H >> 2; const m = masc.getContext('2d'); m.scale(masc.width / 2, masc.height / 2); m.translate(1, 1); const q = m.createRadialGradient(0, 0, .3, 0, 0, .92); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = q; m.fillRect(-1, -1, 2, 2); }
    const R = hypot(VW, VH) * .5; g.save();
    if (z < .999) { const s = z > .12; if (s) { const h = foto.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'copy'; h.drawImage(C, 0, 0, W, H); h.globalCompositeOperation = 'destination-in'; h.drawImage(masc, 0, 0, W, H); }
      g.globalAlpha = S((1 - z) * 3.4); const q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#4f8ed2'); q.addColorStop(.55, '#7dbbea'); q.addColorStop(1, '#b4dcf6'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; if (s) { g.globalAlpha = sat((z - .12) * 5) * mez(.72, 1, z); g.drawImage(foto, x - x * z + ox, y - y * z + oy, VW * z, VH * z); } }
    const c = cos(DIR), s = sin(DIR), n = pocos() ? 7 : fr ? 4 : 24; for (let i = 0; i < n; i++) { const p = fr ? 1.5 + .5 * sd(i, 133) : .5 + 1 * (i / n), v = (odo * (.62 + .75 * p) * (fr ? 1.5 : 1) + sd(i, fr ? 134 : 131)) % 1, d = (1 - 2 * v) * R * 1.75, l = (fr ? (i % 2 ? 1 : -1) * (.62 + .4 * sd(i, 135)) : ((i * 7 % n) / n * 2 - 1) * 1.15 + .2 * (sd(i, 132) - .5)) * R; Capsula.nube(i, VW / 2 + c * d - s * l, VH / 2 + s * d + c * l, R * (fr ? .5 : .16 + .25 * p), sd(i, 136) * 6, al * S(v * 5) * S((1 - v) * 5) * (fr ? .62 : 1)); }
    if (fr) { g.lineCap = 'round'; g.strokeStyle = '#ffffff'; for (let i = 0; i < (pocos() ? 8 : 22); i++) { const v = (odo * (2.3 + sd(i, 141)) + sd(i, 142)) % 1, d = (1 - 2 * v) * R * 1.3, l = (sd(i, 143) * 2 - 1) * R, X = VW / 2 + c * d - s * l, Y = VH / 2 + s * d + c * l, L = 60 + 120 * sd(i, 144); g.globalAlpha = al * .5 * sin(PI * v); g.lineWidth = 1.5 + 2.5 * sd(i, 145); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - c * L, Y - s * L); g.stroke(); } }
    g.restore();
  }
  function aire(cx, cy) {
    if (!f) return; const o = donde(cx, cy), g = ctx, q = o.q; g.save(); g.globalAlpha = 1;
    if (f !== 2) {
      const cerca = f === 1 ? S((e - .1) / .45) * (1 - S(q * 2)) : (1 - S(q * 1.6)) * (1 - S((e - SUELTA) / .6)); if (o.G) { sombra(o, .42 * cerca); if (cerca > .1) Capsula.corona(o.G[0], o.G[1], (reloj * .9) % 1.15, 9, 60, 210, 24, 1, 151, Capsula.polvo()[2]); }
      if (o.b && o.G) { const r = me.r * 1.7; g.globalAlpha = .45 * cerca; g.drawImage(cdSoft('8,8,20'), o.G[0] - r, o.G[1] - r * .7 + 6, r * 2, r * 1.6); g.globalAlpha = 1; }
    }
    if (q > 0) { const w = f === 1 ? q : 1 - (1 - q), z = mez(1, .1, f === 1 ? q ** 1.35 : q ** 1.5), d = -VW * 1.15 * q ** 2.3 * (f === 1 ? 1 : -1), B = o.G || [VW / 2, VH / 2]; cielo(z, cos(DIR) * d, sin(DIR) * d, B[0], B[1], S(w * 1.7)); }
    // se hace de noche a mitad de camino: solo quedan la nave, sus focos y vosotros
    const no = f === 1 ? S((q - .5) / .5) : f === 2 ? 1 : 1 - S(e / .62); if (no > 0) { g.globalAlpha = .9 * no; g.fillStyle = '#090618'; g.fillRect(0, 0, VW, VH); noche(no); g.globalAlpha = 1; }
    const cayendo = (Q, G, u) => { const k = 1.26 - .26 * u * u + .0, r = Q.r * 1.6; g.globalAlpha = .25 + .3 * u; g.drawImage(cdSoft('8,8,20'), G[0] - r, G[1] - r * .7 + 5, r * 2, r * 1.6); g.globalAlpha = 1; g.save(); g.translate(G[0], G[1] - 26 * sin(PI * min(1, u * .9 + .1)) * (1 - u)); g.rotate(-TAU_ * (1 - sal(u)) * .5); asP(Q, () => drawAvatar(Q.c, 0, 0, Q.angle, { t: reloj, noShadow: true, scale: VIS_SCALE * k, pl: Q })); g.restore(); };
    otros.forEach((O, i) => { const d = donde2(o, i + 1, cx, cy); if (d.cae !== undefined) cayendo(d.Q, d.G, d.cae); if (f === 1 && !d.b && d.G) cuelgaDe(O, [d.G[0], d.G[1], 1, O.rota]); if (d.b) cuelgaDe(O, d.b); if (d.garra) { if (hypot(d.garra[0] - o.A[0], d.garra[1] - o.A[1]) > 5) cable(o.A, d.garra); cel(450, d.cierra ? 150 : 50, 100, 98, d.garra[0], d.garra[1], .7 * d.gk, d.b ? d.b[3] : .3 * sin(reloj * 6 + i)); } });
    if (o.cae !== undefined) cayendo(me, o.G, o.cae);
    if (f === 3 && e > TOCA && e < TOCA + .8) Capsula.corona(o.G[0], o.G[1], e - TOCA, 9, 16, 74, 17, .7, 161, Capsula.polvo()[1]);
    if (o.b) { cuerpo(o.b); suArma(o.b, o); } if (o.garra) { const a = o.b ? o.b[3] : .3 * sin(reloj * 6); if (hypot(o.garra[0] - o.A[0], o.garra[1] - o.A[1]) > 5) cable(o.A, o.garra); cel(450, o.cierra ? 150 : 50, 100, 98, o.garra[0], o.garra[1], .7 * o.gk, a); }
    if (f === 1 && e > PILLA && e < PILLA + .22) { const u = (e - PILLA) / .22, R = 40 + 46 * sal(u); g.globalAlpha = 1 - u; g.strokeStyle = '#fff6d6'; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * TAU_ / 8 + .3; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.moveTo(o.garra[0] + cos(a) * R, o.garra[1] + sin(a) * R); g.lineTo(o.garra[0] + cos(a) * (R + 15 * (1 - u)), o.garra[1] + sin(a) * (R + 15 * (1 - u))); g.stroke(); } g.globalAlpha = 1; }
    if (no > 0) focos(o, no); nave(o); if (q > 0) cielo(1, 0, 0, 0, 0, S(q * 1.7 - .5) * (1 - .82 * no), 1);
    if (!game.waiting && !game.lobby && !game.vs && (f === 2 || f === 3) && game !== null) { const v = f === 2 ? e : TB + e; Capsula.letrero(v - .1, S(v / .25) * (f === 2 ? 1 : 1 - S((v - TB - .75) / .35)), VH * .84); }
    g.restore();
  }
  // ---------------------------------------------------------------- lo que consultan los demás
  const dentro = () => f > 1 && e < (f === 3 ? TOCA : 1e9), para = () => f === 2 || (f === 3 && !game.lobby && e < TOCA), cine = () => dentro(), oculto = Q => f === 3 && e < TOCA && otros.some(o => o.idx === Q.idx), colgado = () => f === 1 && e >= PILLA, foco = () => f === 1 ? 1 - S(e / .45) : 1, corre = () => { if (f && reloj > .3) prisa = 2.6; };
  window.addEventListener('keydown', ev => { if (!f || (f === 3 && e >= TOCA)) return; if (/^(Key[WASD]|Arrow)/.test(ev.code)) return; ev.stopImmediatePropagation(); if (/Enter|Escape|Space/.test(ev.code)) ev.preventDefault(); if (!ev.repeat) corre(); }, true);
  window.addEventListener('pointerdown', () => { if (f && !(f === 3 && e >= TOCA)) corre(); }, true);
  Object.assign(SFX_EXTRA, {
    resnave: a => { noiseBurst(a, .95, .13, 'bandpass', 620, 0, .35); noiseBurst(a, 1.2, .07, 'lowpass', 320, 0, .3); tone(a, 'sawtooth', 150, 88, .8, .03, 0, 700); for (let i = 0; i < 9; i++) noiseBurst(a, .06, .035, 'lowpass', 520, .25 + i * .1); },
    rescable: a => { noiseBurst(a, .28, .05, 'highpass', 2600); for (let i = 0; i < 8; i++) tone(a, 'square', 900 - i * 45, 700 - i * 45, .022, .012, i * .032, 2600); },
    resclac: a => { noiseBurst(a, .1, .16, 'lowpass', 1600); tone(a, 'square', 240, 90, .09, .05, 0, 1500); tone(a, 'triangle', 1250, 1180, .22, .05); tone(a, 'sine', 120, 52, .22, .14); },
    restira: a => { noiseBurst(a, 1.1, .17, 'lowpass', 620, 0, .1); noiseBurst(a, .9, .08, 'bandpass', 1500, .1, .3); tone(a, 'sawtooth', 70, 230, .85, .035, 0, 900); tone(a, 'sine', 90, 44, .5, .13); },
    resllega: a => { noiseBurst(a, .95, .1, 'bandpass', 900, 0, .3); tone(a, 'sawtooth', 210, 92, .85, .025, 0, 800); }, ressuelta: a => { tone(a, 'square', 210, 120, .07, .04, 0, 1400); noiseBurst(a, .07, .1, 'lowpass', 1500); noiseBurst(a, .9, .1, 'bandpass', 760, .12, .15); tone(a, 'sawtooth', 90, 210, .7, .022, .12, 800); },
    restoca: a => { noiseBurst(a, .16, .16, 'lowpass', 620); tone(a, 'sine', 130, 48, .2, .15); },
  });
  return { oculto, va, paso, aire, dentro, para, cine, colgado, foco, get on() { return f > 0; }, get f() { return f; }, get e() { return e; } };
})();
