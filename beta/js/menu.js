'use strict';
// =============================================================== menú principal (beta)
// Lo primero que se ve: la isla de la base desde muy arriba, flotando entre mundos. De las grietas del cielo salen personajes que caen en ella.
// «Jugar» lanza la cámara en picado hasta dejarte en la base; «Ajustes» abre las opciones de siempre encima del menú.
// Se vuelve desde la base con Esc o con el botón «Menú principal» de los ajustes (la cámara sube).
//   · escena: coordenadas del mundo de la base vistas con una cámara propia (`camara`), que al final del picado coincide justo con la del juego
//   · fotos: img/arte/titulo.webp (beta/arte/titulo.py, seis letras de 220×240) e img/arte/isla.webp (las baldosas de la base juntas, a 0,7)
const Menu = (() => {
  const { sin, cos, PI, min, max, hypot, floor, exp, log } = Math, $id = id => document.getElementById(id), raiz = $id('mp'), cvm = $id('mpLienzo');
  if (!raiz) return { on: false };
  const sat = v => max(0, min(1, v)), S = v => { v = sat(v); return v * v * (3 - 2 * v); }, sale = v => 1 - (1 - sat(v)) ** 3, mez = (a, b, f) => a + (b - a) * f, sd = (i, k) => srnd(i, k);
  const bote = v => { v = sat(v); return v < .62 ? (v / .62) ** 2.6 : 1 - .07 * sin((v - .62) / .38 * PI); };   // cae, golpea y se asienta
  const quieto = matchMedia('(prefers-reduced-motion: reduce)'), CX = 1300, CY = 850, LETRAS = [170, 152, 140, 150, 70, 178], HUECO = 5, LARGO = 885, ALTO = 186;
  const GENTE = 'guerrero shinobi aracnido sombra centella saltarin armadura tronador infinito elastico motosierra tinta esponja gloton minero vegeta espartano explorador marceline aventurero perrito prodigio bakugo jinx zoro ichigo cloud neo pikachu shrek miku capitan rayo verde vi dante spyro harry respiro joker'.split(' ');
  const M = { on: false, u: 0, dir: 0, t: 0, ini: 0, im: {}, H: [], prox: 2.6, n: 0, mx: 0, my: 0, sx: 0, sy: 0, lento: 0, ms: 16, sacude: 0, luz: 0 }, bajo = () => OPT.fx === 'bajo' || M.lento > 0;
  let g = cvm.getContext('2d'), W = 0, H = 0, R = 1, fondo = null, velo = null, nubes = null, pat = null, isla = null, tapa = null, L = {};

  // ---------------------------------------------------------------- materiales que se preparan una vez
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, Math.round(w)); c.height = max(1, Math.round(h)); return c; };
  function foto(n) {
    if (M.im[n]) return M.im[n]; const im = artGet(n), es = Temporada.k; if (n !== 'isla' || !es || !im) return M.im[n] = im; if (es !== 'navidad') return islaDe(im, es);
    const v = artGet('nieve-isla'), a = artGet('navidad-arbol'); if (!v || !a) return null; const c = lienzo(im.naturalWidth, im.naturalHeight), q = c.getContext('2d'), k = c.width / 3200; q.drawImage(im, 0, 0); q.drawImage(v, 0, 0, c.width, c.height); for (const [x, y, r] of [[1912, 338, 88], [470, 972, 64]]) { const z = r / 150 * 190 * k; q.drawImage(a, (x + 300) * k - z, (y + 300) * k - z, z * 2, z * 2); } return M.im.isla = c;   // en Navidad, nevada
  }
  function islaDe(im, es) {   // la isla con el suelo y los árboles de la temporada
    const v = artGet('suelo-' + es); if (!v || !artGet('estilo-' + es)) return null; const c = lienzo(im.naturalWidth, im.naturalHeight), q = c.getContext('2d'), k = c.width / 3200; q.drawImage(im, 0, 0); q.drawImage(v, 0, 0, c.width, c.height); q.scale(k, k); q.translate(300, 300); for (const T of CD_TREES) Temporada.copa(q, T, T[0], T[1], T[2] * 1.15, T[0], 1); return M.im.isla = c;
  }
  function mide() {
    const w = innerWidth, h = innerHeight, r = min(devicePixelRatio || 1, bajo() ? 1 : 1.5) * (M.lento > 1 ? .75 : 1); if (w === W && h === H && r === R && fondo) return;
    W = w; H = h; R = r; cvm.width = Math.round(W * R); cvm.height = Math.round(H * R); const alto = H > W * 1.05, K = min(W, H) < 520;
    L = alto ? { alto, tw: min(W * .9, 620), ax: W * .5, ay: H * .53, s0: min(W * 1.12 / 2900, H * .5 / 2100) } : { alto, tw: min(W * .45, 700, H * 1.15), ax: W * .715, ay: H * .52, s0: min(W * .56 / 2900, H * .92 / 2100) };
    L.th = L.tw * ALTO / LARGO; L.tx = alto ? (W - L.tw) / 2 : max(24, W * .055); L.ty = alto ? H * .1 : H * (K ? .1 : .2);
    raiz.style.setProperty('--tx', L.tx + 'px'); raiz.style.setProperty('--ty', L.ty + L.th + (alto ? 0 : max(14, H * .055)) + 'px'); raiz.style.setProperty('--tw', L.tw + 'px'); raiz.classList.toggle('alto', alto);
    fondo = lienzo(W / 4, H / 4); { const q = fondo.getContext('2d'); q.scale(fondo.width / W, fondo.height / H); const c = q.createRadialGradient(L.ax, L.ay, 0, L.ax, L.ay, max(W, H) * .8); c.addColorStop(0, '#6a4fd0'); c.addColorStop(.45, '#3b2a94'); c.addColorStop(1, '#17104a'); q.fillStyle = c; q.fillRect(0, 0, W, H); }
    velo = lienzo(W / 4, H / 4); { const q = velo.getContext('2d'); q.scale(velo.width / W, velo.height / H); let c = alto ? q.createLinearGradient(0, 0, 0, H) : q.createLinearGradient(0, 0, W * .62, 0);
      if (alto) for (const [f, a] of [[0, .86], [.24, .5], [.36, 0], [.68, 0], [.8, .55], [1, .88]]) c.addColorStop(f, `rgba(12,7,40,${a})`); else for (const [f, a] of [[0, .62], [.42, .46], [.78, .12], [1, 0]]) c.addColorStop(f, `rgba(12,7,40,${a})`);
      q.fillStyle = c; q.fillRect(0, 0, W, H); c = q.createRadialGradient(W / 2, H / 2, min(W, H) * .42, W / 2, H / 2, hypot(W, H) * .56); c.addColorStop(0, 'rgba(8,4,28,0)'); c.addColorStop(1, 'rgba(8,4,28,.55)'); q.fillStyle = c; q.fillRect(0, 0, W, H); }
  }
  function hornea() {   // la isla al anochecer: teñida y con sus luces encendidas. De día es la foto tal cual
    const im = foto('isla'), n = foto('nubes');
    if (n && !nubes) { nubes = lienzo(512, 512); const q = nubes.getContext('2d'); q.drawImage(n, 0, 0, 512, 512); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .62; q.fillStyle = '#6a55d8'; q.fillRect(0, 0, 512, 512); pat = null; }
    if (nubes && !pat) pat = g.createPattern(nubes, 'repeat');
    if (im && !isla) { const k = bajo() ? .5 : .62; isla = lienzo(3200 * k, 2300 * k); const q = isla.getContext('2d'); q.drawImage(im, 0, 0, isla.width, isla.height); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .3; q.fillStyle = '#1c1370'; q.fillRect(0, 0, isla.width, isla.height); q.save();
      q.scale(k, k); q.translate(300, 300); q.globalCompositeOperation = 'screen'; for (const [x, y, r, rgb] of MV_DATA.luz) { q.globalAlpha = .6; const z = r * 1.15; q.drawImage(cdSoft(rgb), x - z, y - z, z * 2, z * 2); } q.restore(); q.globalCompositeOperation = 'destination-in'; q.globalAlpha = 1; q.drawImage(im, 0, 0, isla.width, isla.height); }
  }

  // ---------------------------------------------------------------- cámara: arriba (menú) ↔ abajo (la del juego)
  function camara(u) {
    const e = S(u), b = 1 + .012 * sin(M.t * .5), s0 = L.s0 * b * (.62 + .38 * sale(M.ini / 1.7)), s1 = ZOOM, caida = 1 - (1 - u) ** 1, s = exp(mez(log(s0), log(s1), sat(caida ** 1.9)));
    return { s, ax: mez(L.ax + M.sx * -14, W / 2, e), ay: mez(L.ay + 7 * sin(M.t * .7) + M.sy * -10, H / 2, e), wx: mez(CX, cam.x + VW / 2, e), wy: mez(CY, cam.y + VH / 2, e), rot: (.035 * sin(M.t * .16) - .03) * (1 - e) + .5 * sin(PI * sat(u)) * (1 - u) };
  }
  const pon = (C, x, y) => { const dx = (x - C.wx) * C.s, dy = (y - C.wy) * C.s, c = cos(C.rot), s = sin(C.rot); return [C.ax + dx * c - dy * s, C.ay + dx * s + dy * c]; };
  const luz = (rgb, x, y, r, a) => { if (a <= .01) return; g.globalAlpha = min(1, a); g.drawImage(cdSoft(rgb), x - r, y - r, r * 2, r * 2); };

  // ---------------------------------------------------------------- cielo
  const GR = [[.9, .085, .13, -.12, 1], [.36, .86, .14, .35, 2], [.93, .935, .12, .1, 3]], GRA = [[.12, .33, .2, -.6, 1], [.9, .3, .17, 1, 2], [.86, .73, .19, .3, 3]];   // grietas [x, y, medio largo, giro, semilla] en partes de la pantalla
  const PZ = [[9, .5, .1, .5, .7, .02], [8, .64, .955, .45, .5, .05], [3, .78, .97, .5, .8, 0], [11, .66, .06, .36, .4, .25], [4, .2, .9, .62, .9, -.03], [2, .985, .3, .5, .6, .1], [0, .045, .7, .62, .8, 0], [5, .5, .96, .55, .7, .02], [1, .3, .09, .5, .6, 0]], PZA = [[9, .1, .72, .4, .7, .02], [11, .93, .52, .26, .4, .25], [4, .06, .47, .36, .9, -.03], [2, .7, .29, .28, .6, .1]];
  const grietas = () => (L.alto ? GRA : GR).map(([x, y, r, a, s]) => [x * W + M.sx * -20, y * H + M.sy * -14, r * (L.alto ? W * .8 : H), a, s]);
  function cielo(t, u) {
    g.globalAlpha = 1; g.drawImage(fondo, 0, 0, W, H); const e = u * u, low = bajo();
    if (pat) for (const [s, par, v, al] of low ? [[1.6, 8, 10, .85]] : [[2.3, 6, 7, .55], [1.3, 14, 16, .85]]) { const k = s * (1 + e * .8); g.save(); g.globalAlpha = al; g.translate(L.ax - M.sx * par, L.ay - M.sy * par); g.scale(k, k); g.translate(-t * v / s, -t * v * .35 / s); g.fillStyle = pat; const o = hypot(W, H) / k; g.fillRect(t * v / s - o, t * v * .35 / s - o, o * 2, o * 2); g.restore(); }
    g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .3; g.drawImage(fondo, 0, 0, W, H); g.restore();   // las nubes quedan hundidas en el color del cielo
    g.save(); g.globalCompositeOperation = 'screen'; const D = max(W, H), dia = 1 - e; luz('255,130,120', W * 1.02, -H * .04, D * .62, .62 * dia); luz('255,190,110', W * 1.02, -H * .02, D * .3, .6 * dia); luz('60,170,255', W * .1, H * 1.08, D * .5, .5 * dia); luz('255,90,200', W * .55, H * 1.12, D * .34, .34 * dia); g.restore();   // amanece por un lado y es de noche por el otro
    if (u > .75) return; const f = 1 - S(u / .7), lejos = (x, y, k) => [mez(x, W / 2 + (x - W / 2) * 3.4, e * k), mez(y, H / 2 + (y - H / 2) * 3.4, e * k)];
    for (const [i, k, par, x0, y0, gi] of (L.alto ? PZA : PZ).map(([i, x, y, k, par, gi]) => [i, k, par, x, y, gi])) { const [x, y] = lejos(x0 * W + sin(t * .23 + i * 2) * 9 - M.sx * 26 * par, y0 * H + sin(t * .46 + i) * 8 - M.sy * 18 * par, 1.2); g.globalAlpha = f * S((M.ini - .5) / .9); mvPieza(g, i, x, y, k * (L.alto ? W / 480 : H / 720) * (1 + e), sin(t * gi * 2 + i) * .14 + (i === 11 ? t * .4 : 0)); }
    g.globalAlpha = 1; for (const [x0, y0, r, a, s] of grietas()) { const ab = sale((M.ini - .35 - s * .22) / .6); if (ab <= 0) continue; const [x, y] = lejos(x0, y0, .9), q = M.H.find(h => h.gr === s && h.f < .16), k = Math.round(r); luz('150,120,255', x, y, r * (1.2 + (q ? .7 : 0)), (.5 + (q ? .4 : 0)) * ab * f); g.save(); g.globalAlpha = 1; g.translate(x, y); g.scale(ab * (1 + e), ab * (1 + e)); g.translate(-x, -y); if (f > .4) mvGrietaCielo(g, x, y, k, a, s, t, low); g.restore(); }
  }

  // ---------------------------------------------------------------- la isla
  function pinta(C, t, u) {
    const low = bajo(), e = S((u - .15) / .55), en = sale(M.ini / 1.1); if (!isla) return;
    g.save(); g.globalAlpha = en; { const [x, y] = pon(C, CX + 170, CY + 190); g.translate(x, y); g.rotate(C.rot); const k = C.s; g.globalAlpha = .62 * en * (1 - e); g.drawImage(cdSoft('10,5,40'), -2150 * k, -1500 * k, 4300 * k, 3000 * k); } g.restore();
    g.save(); g.globalCompositeOperation = 'screen'; { const [x, y] = pon(C, CX, CY); luz('150,110,255', x, y, 2100 * C.s, .4 * en * (1 - e)); } g.restore();
    g.save(); g.translate(C.ax, C.ay); g.rotate(C.rot); g.scale(C.s, C.s); g.translate(-C.wx, -C.wy); g.globalAlpha = en; g.drawImage(isla, -300, -300, 3200, 2300); if (e > 0) { g.globalAlpha = e; g.drawImage(foto('isla'), -300, -300, 3200, 2300); }
    g.globalCompositeOperation = 'screen'; const viva = en * (1 - S((u - .6) / .3));
    if (viva > .02) {
      g.save(); g.translate(CD.x, CD.y); g.rotate(-t * .3); g.globalAlpha = .85 * viva; g.drawImage(mvGal(), -170, -170); g.restore(); luz('255,214,240', CD.x, CD.y, 150 + 12 * sin(t * 1.7), .7 * viva);
      for (let i = 0; i < 12; i++) { const a = -PI / 2 + i * TAU / 12, q = max(0, sin(t * 1.2 - i * TAU / 12)) ** 6; luz('255,236,180', CD.x + cos(a) * 216, CD.y + sin(a) * 216, 62, .85 * q * viva); }
      for (const [i, [x, y, r, rgb]] of MV_DATA.luz.entries()) { if (low ? i % 3 : i % 2 && i > 40) continue; const q = .5 + .5 * sin(t * (1.3 + sd(i, 5)) + i * 1.9); if (q > .55) luz(rgb, x, y, r * (.8 + .5 * q), (q - .5) * .9 * viva); }
    }
    g.globalCompositeOperation = 'source-over';
    if (u < .7) for (const [cx, cy, an, w0, tipo] of MV_DATA.cae) {   // las cascadas que se deshacen en el vacío
      const c = ['225,240,255', '205,160,120', '255,160,80'][tipo], n = (low ? 7 : 15) * min(2.4, max(1, w0 / 23)), k = max(1, w0 / 30); g.save(); g.translate(cx, cy); g.rotate(an); if (tipo === 2) g.globalCompositeOperation = 'screen';
      for (let i = 0; i < n; i++) { const f = (t * (.22 + sd(i, 6) * .12) + sd(i, 7)) % 1, y = (sd(i, 8) * 2 - 1) * (w0 * .8 + f * 46 * k), z = (16 + f * 62) * k ** .5; g.globalAlpha = .5 * sin(PI * f) ** .7 * en; g.drawImage(cdSoft(c), f * 270 - z, y - z, z * 2, z * 2); } g.restore();
    }
    g.restore();
  }

  // ---------------------------------------------------------------- personajes que saltan de una grieta a la isla
  const boca = () => { const o = letra(5); return [o.x, o.y]; };
  function nace() {
    const libres = GENTE.map(id => CHARS.find(c => c.id === id)).filter(c => c && !M.H.some(h => h.c === c)), c = M.n === 0 && me ? me.c : libres[floor(sd(M.n, 61 + M.sem) * libres.length)]; if (!c) return;
    const G = grietas(), i = M.n % 4, porO = i === 0; M.n++; const [x, y] = porO ? boca() : G[i - 1], d = [[560, 520], [1700, 560], [560, 1240], [1700, 1240], [1980, 860], [1040, 480], [2300, 1000]][floor(sd(M.n, 62 + M.sem) * 7)];
    M.H.push({ c, gr: porO ? 0 : G[i - 1][4], x, y, d: [d[0] + (sd(M.n, 63) - .5) * 160, d[1] + (sd(M.n, 64) - .5) * 100], f: 0, dur: 1.75 + sd(M.n, 65) * .5, lado: (sd(M.n, 66) - .5) * 1.3, giro: sd(M.n, 67) > .6 ? 1 : 0, cola: [] }); if (porO) M.luz = 1;
  }
  function vuela(C, t, dt, u) {
    M.H = M.H.filter(h => { h.f += dt / h.dur; return h.f < 1.75; });
    for (const h of [...M.H].sort((a, b) => a.f - b.f)) {
      const [x1, y1] = pon(C, h.d[0], h.d[1]), esc = L.alto ? W / 480 : min(H / 720, W / 1150), sue = max(.5, C.s * 1.9), rgb = cdTono(hexRgb(h.c.color));
      if (h.f < 1) {
        const f = h.f, q = f * f * (1.6 - .6 * f), z = sin(PI * min(1, f * 1.02)), dx = x1 - h.x, dy = y1 - h.y, px = -dy * h.lado * z * .3, py = dx * h.lado * z * .3, x = h.x + dx * q + px, y = h.y + dy * q + py, k = (mez(.12, sue / esc, S(f * 1.25)) + 2.15 * z ** 1.25) * esc, v = h.cola[h.cola.length - 1], a = v ? Math.atan2(y - v[1], x - v[0]) : Math.atan2(dy, dx);
        h.cola.push([x, y, k]); if (h.cola.length > (bajo() ? 9 : 20)) h.cola.shift();
        if (f > .45) { g.globalAlpha = .5 * (f - .45) / .55; const r = 20 * mez(2.6, sue, f); g.drawImage(cdSoft('8,4,26'), h.x + dx * q - r + 26 * z, h.y + dy * q - r * .9 + 60 * z * esc, r * 2, r * 2); }
        g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round'; for (const [c, w, al] of [[h.c.color, 15, .3], ['#ffffff', 5, .4]]) { g.strokeStyle = c; for (let i = 1; i < h.cola.length; i++) { const p = h.cola[i - 1], o = h.cola[i], e = i / h.cola.length; g.globalAlpha = al * e * sat((1 - f) * 5); g.lineWidth = w * o[2] * e; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(o[0], o[1]); g.stroke(); } } luz(rgb, x, y, 46 * k, .4 * z); if (f < .16) luz('225,215,255', h.x, h.y, 120 * esc * (1 - f / .16) + 30, 1 - f / .16); g.restore();
        g.globalAlpha = sat(f * 9); withCtx(g, () => drawAvatar(h.c, x, y, h.giro ? a + TAU * S((f - .2) / .5) : a, { t: t + h.dur, scale: k, noShadow: true, moving: true })); h.an = a;
      } else {   // pisa la isla: destello y un trotecillo antes de perderse entre la gente
        const f = h.f - 1, a = h.an, x = x1 + cos(a) * f * 46 * esc, y = y1 + sin(a) * f * 30 * esc, o = sat(f / .28); if (o < 1) { g.save(); g.globalCompositeOperation = 'screen'; luz(rgb, x1, y1, (16 + 60 * sale(o)) * esc, 1 - o); luz('255,255,255', x1, y1, (10 + 26 * o) * esc, .9 * (1 - o)); for (let i = 0; i < 9; i++) { const b = i * TAU / 9 + h.dur, d = (10 + 46 * sale(o)) * esc; g.globalAlpha = 1 - o; g.fillStyle = i % 2 ? h.c.color : '#fff'; g.beginPath(); g.arc(x1 + cos(b) * d, y1 + sin(b) * d * .9, 2.6 * (1 - o) * esc, 0, TAU); g.fill(); } g.restore(); }
        g.globalAlpha = sat((.75 - f) / .3); withCtx(g, () => drawAvatar(h.c, x, y, a, { t: t + h.dur, scale: sue, moving: true })); }
      g.globalAlpha = 1;
    }
  }
  const hexRgb = c => { const m = /^#?([0-9a-f]{6})/i.exec(c || ''); const n = m ? parseInt(m[1], 16) : 0xa98cff; return `${n >> 16},${n >> 8 & 255},${n & 255}`; };

  // ---------------------------------------------------------------- el título
  function letra(i) {   // sitio de cada letra, ya en la pantalla
    const k = L.tw / LARGO; let x = L.tx; for (let j = 0; j < i; j++) x += (LETRAS[j] + HUECO) * k; const v = M.ini - .55 - i * .15; return { x: x + LETRAS[i] * k / 2, y: L.ty + L.th / 2, k, v: v / .5, ya: v > .31 };
  }
  function titulo(t, dt, u) {
    const im = foto('titulo'); if (!im) return; const fu = sat(u / .3), K = im.naturalWidth / 1320; if (fu >= 1) return;
    if (!tapa || tapa.width !== Math.round((L.tw + 60) * R)) tapa = lienzo((L.tw + 60) * R, (L.th + 60) * R); const q = tapa.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, tapa.width, tapa.height);
    if (M.luz > 0) M.luz = max(0, M.luz - dt * 1.6);
    g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const l = letra(i); if (l.ya) luz(i < 5 ? '140,80,255' : '200,120,255', l.x, l.y, 150 * l.k * (1 + .12 * sin(t * 1.4 + i * .8)), (.42 + .1 * sin(t * 1.4 + i * .8)) * (1 - fu)); } g.restore();
    for (let i = 0; i < 6; i++) {
      const l = letra(i); if (l.v <= 0) continue; const b = bote(l.v), y = l.y + 2.2 * sin(t * 1.1 + i * .7) * sat(M.ini - 2), k = l.k * mez(4.6, 1, b) * (1 + fu * fu * (3 + i * .5)), x = mez(l.x, W / 2 + (l.x - W / 2) * 2.4, fu * fu), a = sat(l.v * 3) * (1 - fu), g1 = (1 - b) * (i % 2 ? .5 : -.5);
      if (l.ya && !(M.dada & 1 << i)) { M.dada |= 1 << i; M.sacude = 1; if (M.oye) sfx('mpgolpe', i); for (let j = 0; j < (bajo() ? 6 : 15); j++) M.P.push({ x: l.x + (sd(j, 71 + i) - .5) * 120 * l.k, y: l.y + 78 * l.k * (sd(j, 72 + i) * 2 - 1), a: sd(j, 73 + i) * TAU, v: 60 + sd(j, 74 + i) * 230, r: (3 + sd(j, 75 + i) * 7) * l.k * 1.5, t: 0, i: j }); }
      if (i === 5 && l.ya) portal(x, y, k * (.35 + .65 * sale((l.v - .62) / .8)), t, a);
      const p = (h, ox, oy, z, rot, al) => { h.save(); h.globalAlpha = al; h.translate(ox, oy); if (rot) h.rotate(rot); h.drawImage(im, i * 220 * K, 0, 220 * K, 240 * K, -110 * z, -120 * z, 220 * z, 240 * z); h.restore(); };
      p(g, x, y, k, i === 5 && l.ya ? sin(t * .25) * .12 : g1, a);
      if (b >= 1 && !fu) p(q, (l.x - L.tx + 30) * R, (y - L.ty + 30) * R, l.k * R, i === 5 ? sin(t * .25) * .12 : 0, 1);
      const go = (l.v - .62) / .5; if (go > 0 && go < 1) { g.save(); g.globalCompositeOperation = 'screen'; luz('235,220,255', l.x, l.y, (70 + 130 * go) * l.k, .95 * (1 - go)); g.restore(); }
    }
    const c = (t * .19) % 1, w = L.tw + 60; if (!fu && M.ini > 2.4 && c < .3) {   // un brillo recorre las letras de vez en cuando
      const x = mez(-160, w + 160, c / .3) * R; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; const G = q.createLinearGradient(x - 70 * R, 0, x + 70 * R, 50 * R); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(.5, 'rgba(255,246,225,.75)'); G.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = G; q.fillRect(0, 0, tapa.width, tapa.height); q.globalCompositeOperation = 'source-over';
      g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .8; g.drawImage(tapa, L.tx - 30, L.ty - 30, L.tw + 60, L.th + 60); g.restore(); }
    M.P = M.P.filter(p => (p.t += dt) < .9); for (const p of M.P) { const f = p.t / .9, d = p.v * sale(f); g.globalAlpha = (1 - f) ** 1.4 * (1 - fu); mvEsquirla(g, p.x + cos(p.a) * d, p.y + sin(p.a) * d, p.r, p.a + p.t * 7, p.i); } g.globalAlpha = 1;
  }
  function portal(x, y, k, t, al) {   // la O: un remolino que respira y se abre cuando sale alguien
    const r = 45 * k; g.save(); g.globalAlpha = al; g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#1b0b55'; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'screen';
    for (const [v, z, a] of [[-1.1, 1.15, 1], [-1.9, .72, .9], [.6, 1.5, .5]]) { g.save(); g.translate(x, y); g.rotate(t * v); g.globalAlpha = a * al; const s = r * 1.35 * z; g.drawImage(mvGal(), -s, -s, s * 2, s * 2); g.restore(); }
    luz('255,225,255', x, y, r * (.55 + .06 * sin(t * 3) + M.luz * .9), (.85 + M.luz) * al); g.restore();
  }

  // ---------------------------------------------------------------- picado hasta la base: nubes que atraviesas, rayas de velocidad y tu personaje cayendo
  function picado(C, t, u) {
    if (u <= 0 || M.dir < 0 && u < .02) return; const v = sin(PI * sat(u)), low = bajo();
    if (pat) for (let j = 0; j < (low ? 2 : 3); j++) { const f = (u * 1.7 + j / 3) % 1, k = .7 * exp(f * 2.5), a = sin(PI * f) ** 1.5 * sat(u * 6) * sat((.93 - u) * 7); if (a < .02) continue; g.save(); g.globalAlpha = .9 * a; g.translate(W / 2, H / 2); g.rotate(j * 2 + u * .5); g.scale(k, k); const o = hypot(W, H) / k * .6; g.translate(j * 190 - 256, j * 330 - 200); g.fillStyle = pat; g.fillRect(-o - j * 190 + 256, -o - j * 330 + 200, o * 2, o * 2); g.restore(); }
    g.save(); g.globalCompositeOperation = 'screen'; g.translate(W / 2, H / 2); g.lineCap = 'round'; g.strokeStyle = '#e6dcff'; for (let i = 0; i < (low ? 16 : 40); i++) { const f = (u * 3.2 + sd(i, 81)) % 1, a = sd(i, 82) * TAU, D = hypot(W, H) * .56, r0 = D * (.16 + f * f * .9), r1 = r0 + D * (.05 + .22 * f); g.globalAlpha = .55 * sin(PI * f) * v; g.lineWidth = .8 + 2.6 * f; g.beginPath(); g.moveTo(cos(a) * r0, sin(a) * r0); g.lineTo(cos(a) * r1, sin(a) * r1); g.stroke(); } g.restore();
    if (M.dir > 0 && me && u > .12) {   // entra por delante de la cámara y se va haciendo pequeño hasta clavarse en su sitio
      const f = sat((u - .12) / .86), h = (1 - f) ** 1.5, [px, py] = pon(C, me.x, me.y), x = mez(px, W / 2, h * .8) + sin(t * 5) * 10 * h, y = mez(py, H / 2, h * .8) + cos(t * 4) * 8 * h, k = ZOOM * VIS_SCALE * (1 + 6.4 * h), a = mez(me.angle || 0, (me.angle || 0) + 2.4, h) + .25 * sin(t * 3) * h;
      if (f > .55) { const r = 26 * ZOOM * mez(3, 1, f); g.globalAlpha = .6 * (f - .55) / .45; g.drawImage(cdSoft('6,4,20'), px - r, py - r + 8, r * 2, r * 2); }
      g.save(); g.globalCompositeOperation = 'screen'; luz(cdTono(hexRgb(me.c.color)), x, y, 48 * k, .55 * sat(h * 3)); g.restore(); g.globalAlpha = sat((u - .12) * 12); withCtx(g, () => drawAvatar(me.c, x, y, a, { t, scale: k, noShadow: true, moving: true })); }
    g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- bucle
  M.P = []; M.dada = 0; M.sem = 0; let avisado = false;
  function cuadro(dt) {   // devuelve true mientras el juego de debajo no hace falta
    M.t += dt; M.ms = mez(M.ms, dt * 1000, .04); if (M.t > 3 && M.ms > 27 && M.lento < 2 && !M.dir) { M.lento++; M.ms = 17; M.t = max(M.t, 3.01); if (M.lento === 1) isla = isla; }
    mide(); hornea(); if (isla && foto('titulo') || M.t > 6) M.ini += dt * (quieto.matches ? 9 : 1); if (M.ini > 1.45 && !M.dir) raiz.classList.add('lista');
    M.sx += (M.mx - M.sx) * min(1, dt * 3); M.sy += (M.my - M.sy) * min(1, dt * 3); M.sacude = max(0, M.sacude - dt * 5);
    if (M.dir) { M.u = sat(M.u + M.dir * dt / (quieto.matches ? .5 : M.dir > 0 ? 2.05 : 1.3)); if (M.dir < 0 && M.u <= 0) { M.dir = 0; M.ini = .5; } }
    if (M.quiere && Precarga.base) jugar(); const u = M.u, t = M.t, C = camara(u);
    if (!M.dir && M.ini > 1.2 && (M.prox -= dt) < 0 && !quieto.matches) { nace(); M.prox = bajo() ? 1.9 : M.H.length > 3 ? 1.4 : .95; }
    g.setTransform(R, 0, 0, R, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const tiembla = M.sacude * 5 + 5 * sin(PI * u) * (M.dir ? 1 : 0); g.translate(sin(t * 71) * tiembla, cos(t * 83) * tiembla);
    cielo(t, u); pinta(C, t, u); g.globalAlpha = 1; if (u < .3) { g.save(); vuela(C, t, dt, u); g.restore(); } if (u < .6) { Temporada.clima(g, W, H, t, 0, 0, bajo() ? 40 : 110); g.globalAlpha = 1; }
    if (pat && u < .4 && !bajo()) { g.save(); g.globalAlpha = .13 * (1 - u / .4); g.translate(-t * 34 - M.sx * 40, -t * 12 - M.sy * 26); g.scale(3.2, 3.2); g.fillStyle = pat; g.fillRect((t * 34 + M.sx * 40 - 60) / 3.2, (t * 12 + M.sy * 26 - 60) / 3.2, (W + 120) / 3.2, (H + 120) / 3.2); g.restore(); }   // jirones por delante
    if (u < 1) { g.globalAlpha = 1 - S(u / .55); if (g.globalAlpha > .01) g.drawImage(velo, -8, -8, W + 16, H + 16); }
    if (u < .3 && !(M.dir < 0)) { g.globalAlpha = 1; vuelaDelante(t); titulo(t, dt, u); }
    picado(C, t, u);
    if (M.dir > 0 && u >= 1) { aterriza(); return false; }
    if (M.dir < 0 && u > .9) { cvm.style.opacity = sat((1 - u) * 10); return false; } if (M.dir < 0) cvm.style.opacity = 1;
    return !(M.dir > 0 && u > .93);
  }
  function vuelaDelante(t) {   // motas y cristales que suben despacio hacia la cámara
    const n = bajo() ? 8 : 22; for (let i = 0; i < n; i++) { const f = (t * (.05 + sd(i, 91) * .05) + sd(i, 92)) % 1, a = sd(i, 93) * TAU, d = hypot(W, H) * (.08 + .5 * f ** 1.4), x = L.ax + cos(a) * d - M.sx * 60 * f, y = L.ay + sin(a) * d - M.sy * 40 * f; g.globalAlpha = .8 * sin(PI * f) * sat(M.ini - 1); if (i % 3) { g.fillStyle = i % 2 ? '#fff3d0' : '#d9c8ff'; g.beginPath(); g.arc(x, y, .8 + 2 * f, 0, TAU); g.fill(); } else mvEsquirla(g, x, y, 2 + 7 * f, t * .8 + i, i); } g.globalAlpha = 1;
  }
  function aterriza() {
    M.dir = 0; M.on = false; M.cerrando = performance.now(); document.body.classList.remove('enmenu'); raiz.classList.add('fuera'); sfx('mpllega'); if (me) { const c = me.c.color; for (const [m, v] of [[70, .35], [130, .5]]) rings.push({ x: me.x, y: me.y, r: 6, max: m, t: 0, life: v, color: c }); burst(me.x, me.y, c, 16, 190); game.shake = max(game.shake || 0, 7); }
    setTimeout(() => { if (M.on) return; raiz.hidden = true; raiz.classList.remove('fuera'); isla = tapa = nubes = pat = null; M.im = {}; M.H = []; cvm.width = cvm.height = 1; W = 0; }, 320);
  }
  function jugar() { if (!M.on || M.dir > 0) return; M.oye = true; if (!Precarga.base) { M.quiere = true; return; } M.quiere = false;   // si aún se está cargando la base, entra sola en cuanto acabe
    if (M.ini < 2) M.ini = 2; M.dir = 1; raiz.classList.add('sale'); raiz.classList.remove('lista'); keys.clear(); try { render(); } catch (e) { } sfx('mpcae'); }   // el primer dibujo de la base se hace ahora, tapado
  function abre(directo) {
    if (M.on || net.role) return; Object.assign(M, { on: true, t: 0, ini: directo ? 0 : .2, u: directo ? 0 : 1, dir: directo ? 0 : -1, H: [], P: [], dada: 0, prox: 1.5, n: 0, sem: floor(Math.random() * 999), mx: 0, my: 0, luz: 0 });
    raiz.hidden = false; raiz.classList.remove('fuera', 'sale', 'lista'); document.body.classList.add('enmenu'); cvm.style.opacity = directo ? 1 : 0; if (lobbyPanel) closePanel(); keys.clear(); mouse.down = false; if (!directo) { M.oye = true; sfx('mpsube'); }
  }
  // ---------------------------------------------------------------- botones, teclado y sonido
  const bot = [$id('mpJugar'), $id('mpAjustes')], sel = i => { const L = bot.filter(b => !b.hidden); L[(i + L.length) % L.length].focus({ preventScroll: true }); };
  bot[0].onclick = jugar; bot[1].onclick = () => { if (M.dir) return; M.oye = true; sfx('pickup'); openPanel('options'); };
  const viste = b => { b.onpointerenter = e => { if (e.pointerType === 'mouse') { b.focus({ preventScroll: true }); } }; b.onfocus = () => { if (M.oye) sfx('mpsel'); }; }; bot.forEach(viste);
  M.suma = (b, fn) => { bot.push(b); viste(b); b.onclick = () => { if (M.dir) return; M.oye = true; fn(); }; };   // un botón más en el menú (js/actualiza.js)
  raiz.addEventListener('pointermove', e => { M.mx = e.clientX / innerWidth * 2 - 1; M.my = e.clientY / innerHeight * 2 - 1; }); raiz.addEventListener('pointerdown', () => { M.oye = true; if (M.ini < 1.5) M.ini = 1.5; }); raiz.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (!M.on || lobbyPanel || document.querySelector('dialog[open]')) return; e.stopImmediatePropagation(); if (e.code === 'KeyM') { SFX.muted = !SFX.muted; store('asedio_mute', SFX.muted ? '1' : '0'); return; } if (/^F\d+$/.test(e.code) || e.ctrlKey || e.metaKey) return; if (e.code !== 'Tab') e.preventDefault(); if (e.repeat || M.dir) return; M.oye = true; const i = bot.indexOf(document.activeElement);
    if (/ArrowDown|KeyS$/.test(e.code)) sel(i < 0 ? 0 : i + 1); else if (/ArrowUp|KeyW$/.test(e.code)) sel(i < 0 ? 0 : i - 1); else if (/Enter|Space/.test(e.code)) (bot[i] || bot[0]).click(); else if (M.ini < 1.5) M.ini = 1.5;
  }, true);
  $id('btnTuto').addEventListener('click', () => { if (M.on) jugar(); });
  $id('btnAMenu').onclick = () => { closePanel(); abre(); };
  Object.assign(SFX_EXTRA, {
    mpsel: a => tone(a, 'triangle', 520, 780, .07, .035), mpgolpe: (a, i) => { noiseBurst(a, .22, .12, 'lowpass', 520); tone(a, 'sine', 120, 44, .24, .16); tone(a, 'triangle', 660, 640, .3, .02); },
    mpcae: a => { noiseBurst(a, 1.9, .16, 'lowpass', 700, 0, .5); noiseBurst(a, 1.5, .06, 'bandpass', 1500, .3, .6); tone(a, 'sine', 330, 70, 1.9, .05); tone(a, 'triangle', 440, 880, .22, .05); }, mpllega: a => { noiseBurst(a, .4, .16, 'lowpass', 380); tone(a, 'sine', 110, 38, .38, .18); noiseBurst(a, .16, .05, 'highpass', 2600); },
    mpsube: a => { noiseBurst(a, 1.2, .1, 'lowpass', 800, 0, .3); tone(a, 'sine', 90, 360, 1.1, .05); }
  });
  Object.assign(M, { cuadro, jugar, abre }); return M;
})();
if (store('asedio_skipMenu') !== '1' && location.hash !== '#animaciones') Menu.abre && Menu.abre(true); else if (document.getElementById('mp')) document.getElementById('mp').hidden = true;
