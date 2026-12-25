'use strict';
// =============================================================== el usuario del juego, como personaje (25-12-2026, beta). Ficha: fichas-yo.js
// Cuatro armas (P.yoW): 0 guitarra RiffMaster · 1 anillo de Linterna Verde · 2 garras de mini Godzilla · 3 puños de Broly (yo-broly.js). Cada una con su básico, su clic derecho y su propia espera.
// Se cambian con R, la rueda del ratón o 1-2-3-4 (y con el botón «Arma» del móvil): startReload() llama a AIX.yo.recarga. C = Smints.
(() => {
  const { V, zona, vivos, da, cerca, luego, veces, tiembla, arrastra, luz, sombra, cinta, trazo, curva, chispazo, vuelan, chispas, polvo, grietas, estrella, letras, lugar, pocos, sat, sua, sal, sd, T } = Nuevas;
  const { def, punto, ritmo, alcance, golpea, una, luna, frente, barre, clava, hoja, add } = Variantes;
  const { N, suena, bala, dice, rueda, disco, elip, caja, grande } = TA, { llamas } = VA2, { heal, aimAt } = KT;
  const { sin, cos, PI, min, max, hypot, atan2, floor, abs, round, random } = Math, vida = n => () => { P.maxHp += n; P.hp += n; };
  // verde, rojo, amarillo, azul y naranja, en el orden de los trastes
  const NOTA = [['#0c6b22', '#35d84f', '#c8ffd0'], ['#7c0f14', '#ff4438', '#ffd0c8'], ['#8a5c00', '#ffd22e', '#fff6c0'], ['#0d3a90', '#3c95ff', '#cfe6ff'], ['#8a3c00', '#ff8f22', '#ffe2bd']], GL = ['#0b5c2c', '#35e06c', '#d8ffe4'], AZ = ['#0b3f8a', '#39b8ff', '#e2fbff'];
  const ARMA = [['RiffMaster', 'Solo de guitarra', '#ffd22e'], ['Anillo de poder', 'Crear objeto', '#35e06c'], ['Garras de mini Godzilla', 'Aliento atómico', '#39b8ff'], ['Puños de Broly', 'Agarrar y estampar', '#6dff4a']];
  const mult = () => 1 + min(3, floor((P.yoRa || 0) / 8)), lleva = w => (P.yoW | 0) === w;

  // ============================================================== GUITARRA
  // una nota de las que bajan por el mástil: base negra, aro blanco, cúpula de color y tapa blanca
  const nota = i => hoja('yonota' + i, 60, 60, g => { g.translate(30, 30); const [o, c, l] = NOTA[i]; elip(0, 3, 23, 20, '#0c0c12'); disco(0, 0, 22, '#f4f6fb', N, 2.6); disco(0, 0, 18, o, N, 1.6); const q = g.createRadialGradient(-5, -7, 2, 0, 0, 17); q.addColorStop(0, l); q.addColorStop(.42, c); q.addColorStop(1, o); disco(0, 0, 16, q); disco(0, 0, 8.4, '#17171f', null); disco(0, -.6, 7, '#fff'); elip(-6, -10.4, 5.4, 2.6, 'rgba(255,255,255,.85)', null, 0, -.5); });
  const pon = (i, x, y, k) => ctx.drawImage(nota(i), x - 30 * k, y - 30 * k, 60 * k, 60 * k);
  for (let i = 0; i < 5; i++) bala('yonota' + i, (b, r, t) => {   // la estela es la cola de la nota sostenida
    const k = r / 24, L = 46 * (b.sz || 1), [o, c, l] = NOTA[i]; luz(0, 0, r * 3, rgbDe(c), .55); cinta([-L, 0, -L * .5, 0, 0, 0], u => r * 1.05 * u ** .6, c + '66'); cinta([-L * .9, 0, -L * .4, 0, 0, 0], u => r * .5 * u, l); ctx.save(); ctx.rotate(-(b.rot || 0)); pon(i, 0, 0, k); ctx.restore();
  });
  const rgbC = {}, rgbDe = c => rgbC[c] || (rgbC[c] = NV.rgb(c));
  // al acertar, la nota revienta en una llamarada de su color, como en el juego
  V.yoda = { a(z, t, f) { const [o, c, l] = NOTA[z.n], q = 1 - f; luz(0, 0, z.r * 2.3, rgbDe(c), .8 * q); add(() => { for (let i = 0; i < 6; i++) { const a = T * (i + .4 * sd(z.seed + i)) / 6, R = z.r * (.7 + .7 * sd(z.seed + i * 3)) * sal(f * 1.5), w = z.r * .34 * q; ctx.globalAlpha = q; cinta([cos(a) * R * .3, sin(a) * R * .3, cos(a + .12) * R * .75, sin(a + .12) * R * .75, cos(a) * R * 1.3, sin(a) * R * 1.3], u => w * sin(PI * (.18 + .82 * u)), i % 2 ? c : l); } }); ctx.globalAlpha = q; luna(z.r * (.4 + .8 * sal(f)), z.seed, z.seed + T * .82, 5 * q + .6, l); if (f < .4) pon(z.n, 0, 0, z.r / 44 * (1 + f)); } };
  const acierta = (n, r) => (b, e) => { P.yoRa = (P.yoRa || 0) + 1; P._yoRt = 2.8; zona('yoda', e.x, e.y, r || 24, .3, { n }); if (P.yoRa === 24) { dice('¡×4!', '#7fe9ff', 24); sfx('yostar'); } };
  function lanza(i, lado, o) { const [x, y] = punto(lado, 34); NV.shot((o && o.a) ?? P.angle, Object.assign({ f: 'yonota' + i, c: NOTA[i][1], r: 13, sp: 720, life: .72, d: P.c.dmg * .85 * (1 + .1 * (mult() - 1)), pierce: 1 + (P.yoNo || 0), kb: 8, x, y, z: acierta(i) }, o)); }
  function rasguea() {
    if (!ritmo(.24)) return false; const n = P.yoN = ((P.yoN || 0) + 1) % 40, ESC = [0, 2, 1, 3, 4, 3, 1, 2, 0, 1, 3, 2, 4, 1, 0, 3], i = ESC[n % 16], m = 1 + (n % 4 === 0 ? 1 : 0) + (P.extraProj || 0) + (mult() === 4 && n % 2 === 0 ? 1 : 0);
    for (let q = 0; q < m; q++) { const k = (i + q * 2) % 5; lanza(k, 0, { a: P.angle + (q - (m - 1) / 2) * .13 }); }
    sfx('yorif' + i); return true;
  }
  // El solo: un tramo del mástil en el suelo; las notas bajan cada una por su carril y se tocan en la línea del fondo
  const CA = 34;   // ancho de carril
  V.yosolo = {
    p(z, dt) {
      z.tick -= dt; const c = cos(z.a), s = sin(z.a);
      if (z.tick <= 0 && z.life - z.t > .42) { z.tick += .115; z.g = (z.g || 0) + 1; const A = floor(sd(z.seed + z.g * 3.7) * 5), B = z.g % 3 === 0 ? (A + 2) % 5 : -1; for (const i of [A, B]) if (i >= 0) tira(z, i, 1, 34); }
      if (z.life - z.t < .4 && !z.h) { z.h = 1; for (let i = 0; i < 5; i++) tira(z, i, 1.5, 48); sfx('yofin'); tiembla(7); }
      for (const e of vivos(z.x + c * z.len / 2, z.y + s * z.len / 2, z.len * .6)) if (abs((e.y - z.y) * c - (e.x - z.x) * s) < CA * 2.5 + e.r) e.slow = max(e.slow || 0, .3);
    },
    s(z, t) {
      const k = sua(t * 5) * sat((z.life - t) * 5), L = z.len * sua(t * 4.5), W = CA * 5, g = ctx; if (L < 6) return; g.rotate(z.a); g.globalAlpha = k; const q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, 'rgba(14,14,22,.92)'); q.addColorStop(.75, 'rgba(14,14,22,.8)'); q.addColorStop(1, 'rgba(14,14,22,.05)');
      caja(26, -W / 2 - 5, L - 26, W + 10, 8, q); for (let x = 60 - (t * 640 % 86) + 86; x < L; x += 86) { g.globalAlpha = k * .5 * (1 - x / L); g.fillStyle = '#9aa0b8'; g.fillRect(x, -W / 2, 3, W); }
      for (let i = 0; i < 5; i++) { const y = (i - 2) * CA; g.globalAlpha = k * .85; trazo([30, y, L * .93, y], 2, '#6b7088'); g.globalAlpha = k * .16; g.fillStyle = NOTA[i][1]; g.fillRect(28, y - CA / 2 + 2, L * .8, CA - 4); }
      g.globalAlpha = k; for (const s of [-1, 1]) cinta([26, s * (W / 2 + 4), L * .6, s * (W / 2 + 4), L, s * (W / 2 + 4)], u => 6 * (1 - u * .8), '#e8ecf6', N, 1.4);
      for (let i = 0; i < 5; i++) { const y = (i - 2) * CA, [o, c] = NOTA[i], h = .5 + .5 * sin(t * 26 + i * 2.1); disco(44, y, 15, '#15151c', N, 2); disco(44, y, 12.4, null, c, 3.6); disco(44, y, 6 + 2 * h, c); }
    }
  };
  function tira(z, i, k, r) { const y = (i - 2) * CA, c = cos(z.a), s = sin(z.a); NV.shot(z.a, { f: 'yonota' + i, c: NOTA[i][1], r: 15 * (k > 1 ? 1.15 : 1), sp: 820, life: z.len / 820, d: 26 * k, pierce: 3, kb: 10, x: z.x + c * 34 - s * y, y: z.y + s * 34 + c * y, z: acierta(i, r) }); if (k === 1 && z.g % 2) sfx('yorif' + i); }

  // ============================================================== ANILLO: todo es luz dura (relleno translúcido, canto vivo y rayado por dentro)
  // la misma luz sólida que Linterna Verde (43-forjadora.js): contorno, relleno, reflejo que la recorre y estela de cuadraditos
  const nulo = new Proxy({}, { get: () => () => {} }), parte = fn => [g => { g.beginPath(); fn(g, nulo); }, g => fn(nulo, g)];
  const estela = (r, x) => { const g = ctx, s = r / 9; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .4; g.drawImage(rkGlowSpr(GL_G), -r * 3, -r * 3, r * 6, r * 6); const k = (x * .013) % 1; for (let i = 1; i <= 5; i++) { const q = (5.4 - i * .75) * s; g.globalAlpha = .85 - i * .14; g.fillStyle = `rgb(${i < 3 ? GL_W : GL_L})`; g.fillRect(-(i + k) * 8.5 * s - r * .5 - q / 2, sin(i * 2.3 + x * .05) * 5 * s - q / 2, q, q); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  const obra = (k, path, o, esc, gira) => bala(k, (b, r, t) => { estela(r, abs(b.x + b.y)); if (!b._gl && P) { b._gl = true; glRingFlash(P); } glShape(ctx, 0, 0, gira ? t * 19 : 0, r * esc * (.5 + .5 * sat((b.age ?? 1) * 10)), path, Object.assign({ h: 0, t: game.t * 1.5 }, o)); });
  obra('yopuno', GLP.fist, { R: 13, lines: GLP.fistL }, .112); obra('yosierra', GLP.saw, { R: 46, lines: GLP.sawL }, .034, 1); obra('yocohete', GLP.missile, { R: 13, lines: GLP.missileL }, .135);
  // la construcción se rompe en esquirlas de luz
  V.yoluz = { a(z, t, f) { const q = 1 - f; luz(0, 0, z.r * 1.9, '53,224,108', .85 * q); luz(0, 0, z.r * .8, '216,255,228', q * q); glShards(ctx, 0, 0, z.r * .5, sat(f + .02), z.r > 50 ? 14 : 8, z.seed, z.r / 44); } };
  function construye() {
    if (!ritmo(.26, .72)) return false; const n = P.yoN = ((P.yoN || 0) + 1) % 60, k = 1 + .18 * (P.yoVo || 0), m = 1 + (P.extraProj || 0); P.swing = 1;
    for (let q = 0; q < m; q++) {
      const [x, y] = punto(19, 30), a = P.angle + (q - (m - 1) / 2) * .15, cual = (n + q) % 3, fin = (b, e) => zona('yoluz', e.x, e.y, 26 * k, .34);
      if (cual === 0) NV.shot(a, { f: 'yopuno', c: GL[1], r: 17 * k, sp: 700, life: .8, d: P.c.dmg * 2 * k, kb: 46, x, y, fx: { stun: .15 }, z: fin });
      else if (cual === 1) NV.shot(a, { f: 'yosierra', c: GL[1], r: 17 * k, sp: 640, life: .9, d: P.c.dmg * 1.35 * k, pierce: 4, kb: 4, x, y, z: fin });
      else NV.shot(a, { f: 'yocohete', c: GL[1], r: 14 * k, sp: 780, life: .8, d: P.c.dmg * 1.45 * k, kb: 10, x, y, z(b, e) { const X = b.x, Y = b.y; zona('yoluz', X, Y, 74 * k, .45); for (const o of vivos(X, Y, 74 * k)) if (o !== e) da(o, P.c.dmg * .8 * k, { kb: 22 }, X, Y); sfx('yopum'); } });
    }
    sfx('yoluz'); return true;
  }
  // Tren esmeralda: locomotora y dos vagones por una vía que se dibuja sola
  const LOCO = parte((p, d) => { p.moveTo(66, 0); p.lineTo(46, -30); p.lineTo(38, -22); p.lineTo(-20, -22); p.lineTo(-20, -34); p.lineTo(-64, -34); p.lineTo(-64, 34); p.lineTo(-20, 34); p.lineTo(-20, 22); p.lineTo(38, 22); p.lineTo(46, 30); p.closePath(); d.arc(26, 0, 11, 0, T); d.moveTo(33, 0); d.arc(26, 0, 6, 0, T); d.moveTo(4, -22); d.lineTo(4, 22); d.moveTo(-8, -22); d.lineTo(-8, 22); d.rect(-56, -26, 28, 52); for (const y of [-14, 0, 14]) { d.moveTo(44, y * 1.5); d.lineTo(64, y * .1); } });
  const VAGON = [0, 1].map(n => parte((p, d) => { p.roundRect(-48, -30, 96, 60, 6); d.rect(-40, -22, 80, 44); if (n) for (const [x, y] of [[-24, -8], [-4, 8], [16, -6], [28, 10], [-26, 12]]) { d.moveTo(x + 9, y); d.arc(x, y, 9, 0, T); } else for (let x = -26; x < 40; x += 14) { d.moveTo(x, -22); d.lineTo(x, 22); } }));
  V.yotren = {
    p(z, dt) {
      const v = 760, vuelta = z.n && z.t > z.life / 2; if (vuelta && !z.h) { z.h = 1; z.a += PI; z.v = 1; z.w = 0; sfx('yotren'); } z.x += cos(z.a) * v * dt; z.y += sin(z.a) * v * dt; z.len = min(300, (z.len || 0) + v * dt);
      for (const e of vivos(z.x + cos(z.a) * 20, z.y + sin(z.a) * 20, z.r + 8)) { if (una(z, e, z.n ? z.life / 2 : 0)) { da(e, z.dn, { kb: 0, stun: .55 }, z.x, z.y); tiembla(5); zona('yoluz', e.x, e.y, 30, .3); } if (!grande(e) && !(e.r > 40)) { e.x += cos(z.a) * v * .72 * dt; e.y += sin(z.a) * v * .72 * dt; } }
      for (const k of [-86, -190]) for (const e of vivos(z.x + cos(z.a) * k, z.y + sin(z.a) * k, 34)) if (una(z, e, z.n ? z.life / 2 : 0)) da(e, z.dn * .6, { kb: 26 }, z.x, z.y);
    },
    fin(z) { for (const k of [0, -100, -200]) zona('yoluz', z.x + cos(z.a) * k, z.y + sin(z.a) * k, k ? 52 : 84, .5); for (const e of vivos(z.x, z.y, 84)) da(e, z.dn * .4, { kb: 50 }, z.x, z.y); tiembla(8); sfx('yopum'); },
    s(z, t) { const L = min(340, z.len + 60), g = ctx; g.rotate(z.a); g.globalAlpha = min(1, t * 8) * .85; add(() => { for (let x = 70 - ((t * 760) % 26); x > -L; x -= 26) { g.fillStyle = `rgba(53,224,108,${.5 * sat((L + x) / 90)})`; g.fillRect(x, -27, 7, 54); } }); for (const y of [-19, 19]) { cinta([110, y, -L * .5, y, -L, y], u => 4.4 * (1 - .6 * u), GL[1], GL[0], 1.2); } },
    a(z, t) {
      const g = ctx, k = min(1, t * 7); g.rotate(z.a); luz(20, 0, 150, '53,224,108', .55 * k); add(() => { g.globalAlpha = k * .5; const q = g.createLinearGradient(60, 0, 250, 0); q.addColorStop(0, 'rgba(200,255,216,.7)'); q.addColorStop(1, 'rgba(53,224,108,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(60, -12); g.lineTo(250, -62); g.quadraticCurveTo(272, 0, 250, 62); g.lineTo(60, 12); g.fill(); }); g.globalAlpha = k;
      const u = i => 1.6 * sin(t * 38 + i * 1.7); [[1, -196], [0, -96]].forEach(([n, x], i) => { if (z.len > -x - 30) { trazo([x + 48, 0, x + 60, 0], 7, GL[0]); trazo([x + 48, 0, x + 60, 0], 3, GL[2]); glShape(g, x, u(i), 0, 1, VAGON[n][0], { R: 50, lines: VAGON[n][1], h: 0, al: k, ph: i * .3 }); } }); glShape(g, 0, u(3), 0, 1, LOCO[0], { R: 60, lines: LOCO[1], h: 0, al: k });
      for (let i = 0; i < (pocos() ? 4 : 7); i++) { const f = (t * 1.9 + i / 7) % 1; g.globalAlpha = k * (1 - f) * .75; const r = 9 + 26 * f; disco(26 - 190 * f, 13 * sin(i * 2.4) * f, r, 'rgba(120,240,160,.42)', 'rgba(216,255,228,.55)', 1.6); }
    }
  };

  // ============================================================== GARRAS
  V.yozarpa = { a(z, t, f) {   // tres uñas: tres medias lunas finas que se abren, con el canto azul
    const g = ctx, s = z.v < 0 ? -1 : 1, q = 1 - sua((f - .4) / .6), doble = z.n > 1; g.rotate(z.a); luz(z.r * .6, 0, z.r * .8, '57,184,255', .35 * q);
    for (const m of doble ? [s, -s] : [s]) for (let i = 0; i < 3; i++) { const R = z.r * (1.02 - i * .2), [a0, a1] = barre(sat(f * 1.15 - i * .05), 1.15 * m, -1 * m); g.globalAlpha = q; luna(R, a0, a1, 12.5 - i * 1.5, AZ[0], N, 1.6); luna(R - .6, a0 + (a1 - a0) * .1, a1, 8.5 - i, AZ[1]); luna(R - 1, a0 + (a1 - a0) * .28, a1, 4, '#fff'); }
    if (f > .25 && f < .85) chispas(doble ? 8 : 4, z.seed, t, z.life, 330, '#9fe4ff', 0, .8);
  } };
  function zarpazo() {
    if (!ritmo(.24, .95)) return false; const n = P.yoN = ((P.yoN || 0) + 1) % 60, d = n % 3 === 0, R = alcance(104) * (1 + .15 * (P.yoGa || 0)) * (d ? 1.12 : 1);
    zona('yozarpa', P.x, P.y, R, d ? .32 : .25, { sigue: 1, v: P.swing, n: d ? 2 : 1 }); const h = golpea(R, d ? 2.6 : 2, P.c.dmg * (d ? 2 : 1.25), { kb: d ? 40 : 12 }); if (h.length && P.yoGa) heal(1.5 * P.yoGa * min(3, h.length)); if (d) tiembla(3); sfx(d ? 'yogarra2' : 'yogarra'); return true;
  }
  // El aliento le sale de la BOCA. Coge aire (la luz le entra por la boca y se le encienden las placas de la espalda, de abajo arriba), abre la boca y suelta
  // un chorro de plasma que nace estrecho entre los labios, se abre y lleva una espiral de luz que le da vueltas; al acabar le queda humo en la boca
  const AT = ['#0a2a86', '#1470f2', '#3cc6ff', '#cdf8ff', '#ffffff'], BOCA = 17;
  const plasma = () => { const { tira, fb, es } = Alientos.taller; return tira('yoA', AT, (x, y) => { const m = abs(y), q = fb(x * 9 - m * 2.6, y * 2 + 3, 9, 71), e = .56 + .44 * es(.28, .74, q), u = m / e; return [1.02 - u * .86 + (fb(x * 15, y * 3 + 7, 15, 75) - .5) * .7, 1 - es(.84, 1, u)]; }); };
  setTimeout(() => { if (AIX.yo) AIX.yo.plasma = plasma; });
  const boca = x => .17 + .83 * sal(x / 165);   // grosor del chorro a cada distancia de los labios
  // placas de luz de la espalda: se encienden una detrás de otra
  function placas(z, k, t) {
    if (!z.o) return; const [bx, by] = punto(0, -7, z.o); ctx.save(); ctx.translate(bx - z.x, by - z.y); ctx.rotate(z.o.angle);
    for (const [i, d, h, w] of [[2, 27, 20, 9], [1, 15, 24, 14], [0, 5, 15, 11]]) {   // como hojas de arce: punta central y dos más cortas a cada lado
      const u = sat(k * 2.6 - (2 - i) * .55); if (u <= .22) continue; const H = h * sua(u) * (1 + .06 * sin(t * 22 + i * 2)), W = w * (.5 + .5 * u); luz(-d - H * .4, 0, H * 1.6, '57,184,255', .55 * u);
      const B = [[0, -.42], [-.28, -.62], [-.42, -1.12], [-.6, -.56], [-.78, -.62], [-.8, -.3], [-1.08, 0]], pp = [...B, ...B.slice(0, -1).reverse().map(([x, y]) => [x, -y])], capa = (e, c, bo) => rueda(pp.map(([x, y]) => [-d - H * .46 + (x + .46) * H * e, y * W * e]), c, bo ? N : null, 1.6);
      capa(1, '#1257cf', 1); capa(.74, '#3aa6ff'); capa(.42, '#dcfaff');
    }
    ctx.restore();
  }
  // la espiral: por delante, media luna clara con canto; por detrás, sombra azul (se pinta antes que el chorro)
  function espiral(L, w, t, del) { const paso = 74, n = Math.ceil(L / paso) + 1; for (let i = 0; i < n; i++) { const x0 = (i + (t * 7.5) % 1 - 1) * paso, p = []; for (let j = 0; j <= 7; j++) { const u = j / 7, x = x0 + paso * (del ? u : u + .5) * .62, h = w * 1.22 * boca(max(0, x)); p.push(min(L, max(0, x)), (del ? 1 : -1) * cos(u * PI) * h); } if (x0 + paso * .5 < 12 || x0 > L - 10) continue; const k = w * .23 * boca(max(0, x0 + 20)); if (del) { cinta(p, u => (k + 1.6) * sin(PI * (.06 + .88 * u)), '#0d49b8'); cinta(p, u => k * sin(PI * (.06 + .88 * u)), '#c6f3ff'); } else cinta(p, u => k * .9 * sin(PI * (.06 + .88 * u)), '#1a5fd6'); } }
  TA.rayo('yoalien', 28, 19, (z, t, q) => {
    const { corre, golpe } = Alientos.taller, L = z.len, c = plasma(), w = 25 * q * (1 + .05 * sin(t * 43)), late = x => boca(x) * (1 + .2 * max(0, sin(x * .021 - t * 19)) ** 4);
    espiral(L, w * .92, t, false); corre(c, L, w * 1.18, 800, .8, x => late(x) * 1.05, 5); corre(c, L, w, 1250, 1, late, 5); if (!pocos()) corre(c, L, w * .6, 1800, .9, late, 7);
    const eje = []; for (let x = 0; x <= L; x += 22) eje.push(x, 2.4 * sin(x * .035 - t * 34) * sat(x / 80)); if (eje.length > 4) cinta(eje, u => w * .36 * late(u * L) * (1 + .12 * sin(u * 38 - t * 52)), '#ffffff'); espiral(L, w * .92, t, true);
    for (let i = 0; i < (pocos() ? 4 : 9); i++) { const v = t * 2.1 + i / 9, u = v - floor(v), m = floor(v) * 5 + i, x = L * u, s = m % 2 ? 1 : -1; if (x < 70) continue; ctx.globalAlpha = sin(PI * u) * q; cinta(curva(x - 60, s * w * .8, x - 20, s * w * 1.7, x + 26, s * w * (1.5 + sd(m)), 7), a => 5 * sin(PI * a), i % 3 ? '#2a8cff' : '#bdf3ff'); ctx.globalAlpha = 1; }
    luz(4, 0, 17 * q, '120,220,255', .7); luz(3, 0, 6, '255,255,255', .8 * q); golpe(L, w * 2, AT.slice(1), '70,180,255', t, pocos() ? 5 : 10);
  }, AZ, BOCA, { L: 462, t: 3, fx: { kb: 14, burn: 0 }, al(h, z) { if (!lleva(2)) z.life = z.t; } });
  V.yoalien.s = (z, t) => { const q = min(1, (z.life - t) * 6), { surco, losas } = Alientos.taller; placas(z, q, t); ctx.rotate(z.a); ctx.translate(34, 0); const L = z.len - 34; if (L > 40) { ctx.globalAlpha = q; luz(L * .5, 0, 90, '40,130,255', .12); surco(L, 13, 3, '#141a2c', '#2a86ff', q); losas(L, 16, 5, t, '#3a3f4e', '#8d96ab', pocos() ? 7 : 15); } if (game.t - (z._m || 0) > .07) { z._m = game.t; const c = cos(z.a), s = sin(z.a); kfx({ k: 'melt', x1: z.x + c * 40, y1: z.y + s * 40, x2: z.x + c * z.len, y2: z.y + s * z.len, w: 13, rgb: '60,150,255', life: 1.3 }); } };
  { const p0 = V.yoalien.p; V.yoalien.p = (z, dt) => { P.yoBr = P.yoAl = game.t; if (!lleva(2)) { z.life = z.t; return; } p0(z, dt); }; V.yoalien.fin = z => { if (lleva(2) && !P.dead) zona('yohumo', z.x, z.y, 14, .7, { a: P.angle }); }; }
  V.yocarga = {
    s(z, t, f) { placas(z, f * 1.1, t); },
    a(z, t, f) { luz(0, 0, 60 * f, '57,184,255', .8 * f); for (let i = 0; i < 11; i++) { const u = (t * 3.4 + i / 11) % 1, a = z.a + (i % 2 ? 1 : -1) * (.25 + 1.5 * sd(z.seed + i)), d = 78 * (1 - u) ** 1.4 + 3, b = a + .5 * (1 - u); ctx.globalAlpha = sat(u * 3); cinta([cos(b + .16) * (d + 20 * (1 - u)), sin(b + .16) * (d + 20 * (1 - u)), cos(b + .06) * (d + 8), sin(b + .06) * (d + 8), cos(b) * d, sin(b) * d], v => 3.4 * v * (1 - .4 * u), i % 3 ? '#2f97ff' : '#d6faff'); } ctx.globalAlpha = 1; disco(0, 0, 2 + 4.5 * f, '#bff3ff', null); disco(0, 0, 1 + 3 * f, '#fff', null); },
    p(z) { z.a = P.angle; [z.x, z.y] = punto(0, BOCA); P.yoBr = P.yoAc = game.t; }
  };
  // lo que le queda en la boca: dos hilos de humo que se enroscan
  V.yohumo = { a(z, t, f) { ctx.rotate(z.a); const D = []; for (let i = 0; i < 8; i++) { const u = sat(f * 1.5 - i * .07); if (u > 0 && u < 1) D.push([3 + (15 + 3.4 * i) * sal(u), (i % 2 ? 1 : -1) * (2 + 8 * u) + 2.5 * sin(t * 7 + i), (2.4 + 5.4 * u) * (1 - .3 * u), .85 * (1 - u ** 2)]); } for (const [c, k, o] of [['#2c4668', 1.18, 0], ['#7ea6cf', 1, 0], ['#d4ecfb', .6, -1.4]]) for (const [x, y, r, a] of D) { ctx.globalAlpha = a; disco(x + o, y + o, r * k, c, null); } } };

  // ============================================================== SMINT
  // como Finn con la comida: tira tres Smints al aire, dan vueltas y caen uno detrás de otro en la boca
  V.yosmints = {
    s(z, t) { for (let i = 0; i < 3; i++) { const u = (t - i * .13) / .62; if (u <= 0 || u >= 1) continue; const d = 14 + 6 * (1 - u), h = 4 * u * (1 - u); ctx.globalAlpha = .34 * (1 - h * .5); elip(cos(P_(z)) * d + (i - 1) * 9 * h, sin(P_(z)) * d + 4, 7 - 2 * h, 4 - h, '#0b0a14'); } },
    a(z, t) { for (let i = 0; i < 3; i++) { const u = (t - i * .13) / .62; if (u <= 0) continue; const a = P_(z), mx = cos(a) * 13, my = sin(a) * 13; if (u >= 1) { const q = (t - i * .13 - .62) / .16; if (q < 1) lugar(mx, my, 0, 1, () => { ctx.globalAlpha = 1 - q; luna(5 + 9 * q, i, i + 4.8, 2.6 * (1 - q) + .3, '#e8f8ff'); }); continue; }
      const h = 4 * u * (1 - u), x = (i - 1) * 20 * h + mx * u ** 2, y = my * u ** 2 - 104 * h, k = 1.5 + 1.6 * h - .7 * u; ctx.globalAlpha = 1; for (let j = 1; j < 4; j++) { const v = max(0, u - j * .035), H = 4 * v * (1 - v); ctx.globalAlpha = .2 - .045 * j; disco((i - 1) * 20 * H + mx * v ** 2, my * v ** 2 - 104 * H, 5 * k * (1 - j * .16), '#d9f3ff'); } ctx.globalAlpha = 1; Fichas.smint(ctx, x, y, k, t * 11 + i * 2.1); } }
  };
  const P_ = z => z.o && z.o.angle !== undefined ? z.o.angle : z.a;
  V.yofresco = { a(z, t, f) {   // aire fresco y cruces verdes
    const q = 1 - f; ctx.globalAlpha = q * .6; frente(40 + 42 * sal(f), 7 * q, 20, z.seed, .7, 'rgba(214,244,255,.9)'); ctx.globalAlpha = sat(q * 2.4); vuelan(7, z.seed + 5, t, z.life, 150, (i, x, y, u) => { ctx.globalAlpha = sin(PI * u) * .9; lugar(x, y - 34 * u, 0, 1 - .3 * u, () => { rueda([[-2.4, -8], [2.4, -8], [2.4, -2.4], [8, -2.4], [8, 2.4], [2.4, 2.4], [2.4, 8], [-2.4, 8], [-2.4, 2.4], [-8, 2.4], [-8, -2.4], [-2.4, -2.4]], '#7dffb0', '#0f7a45', 1.6); }); });
  } };

  // ============================================================== ULTI: Modo creador
  // El editor se abre en el suelo, el cursor va seleccionando enemigos uno a uno y luego se pulsa Suprimir
  V.yoedit = {
    s(z, t) {
      const g = ctx, k = sua(t * 3.4) * sat((z.life - t) * 3), R = z.r * k; g.save(); g.globalAlpha = k; g.beginPath(); g.rect(-R, -R * .64, R * 2, R * 1.44); g.clip(); g.fillStyle = 'rgba(16,22,38,.5)'; g.fillRect(-R, -R, R * 2, R * 2); g.lineWidth = 1; for (const [d, c] of [[40, 'rgba(120,170,255,.2)'], [160, 'rgba(140,190,255,.42)']]) { g.strokeStyle = c; g.beginPath(); for (let x = -floor(R / d) * d; x < R; x += d) { g.moveTo(x, -R); g.lineTo(x, R); g.moveTo(-R, x); g.lineTo(R, x); } g.stroke(); }
      g.restore(); g.globalAlpha = k; const Y = R * .64; g.setLineDash([16, 10]); g.lineDashOffset = -t * 60; g.strokeStyle = '#8fc0ff'; g.lineWidth = 3; g.strokeRect(-R, -Y, R * 2, Y * 2); g.setLineDash([]); for (const [x, y] of [[-R, -Y], [0, -Y], [R, -Y], [-R, 0], [R, 0], [-R, Y], [0, Y], [R, Y]]) caja(x - 6, y - 6, 12, 12, 1, '#fff', '#2f6fe0', 2.4);
    },
    a(z, t) {   // barra del editor, pegada al borde de arriba, y la tecla
      const g = ctx, k = sua(t * 3.4) * sat((z.life - t) * 3), Y = -z.r * .64 * k, n = min(z.n, max(0, floor((t - .35) / z.w))), pul = t - z.dn; g.globalAlpha = k; g.save(); g.translate(0, Y + 27); caja(-190, -19, 380, 38, 9, '#1b2233', '#0b0f1a', 3); caja(-187, -16, 374, 14, 6, 'rgba(255,255,255,.07)');
      [['#ff6a5a', -170], ['#ffd22e', -152], ['#35d84f', -134]].forEach(([c, x]) => disco(x, 0, 6, c, N, 1.4)); g.textBaseline = 'middle'; g.font = '700 15px system-ui, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#dbe7ff'; g.fillText('Modo creador', -114, 1); g.textAlign = 'right'; g.fillStyle = '#8fc0ff'; g.fillText(`${n} seleccionado${n === 1 ? '' : 's'}`, 176, 1); g.restore();
      if (pul > -.5) { const h = pul < 0 ? 0 : pul < .16 ? 7 : 0, e = sua((pul + .5) * 6); g.save(); g.translate(0, -Y * .5); g.scale(e, e); caja(-56, -24, 112, 58, 10, '#0e1220', N, 3); caja(-56, -30 + h, 112, 54, 10, pul > 0 && pul < .35 ? '#ff6a5a' : '#eef2fb', N, 3); caja(-47, -26 + h, 94, 40, 7, 'rgba(255,255,255,.55)'); g.font = '900 25px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#1b2233'; g.fillText('Supr', 0, -5 + h); g.restore(); }
    }
  };
  const flecha = (x, y, k) => lugar(x, y, 0, k, () => rueda([[0, 0], [0, 27], [6.4, 21], [11, 32], [16, 30], [11.4, 19.4], [20, 19]], '#fff', '#0b0f1a', 2.6));
  V.yosel = { a(z, t) { const g = ctx, w = .15, u = sua(t / w), R = z.r + 9, q = sat((z.life - t) * 9); g.globalAlpha = q; const e = t < w ? .2 + .8 * u : 1 + .12 * sin(min(1, (t - w) * 7) * PI); g.fillStyle = 'rgba(90,150,255,.2)'; g.fillRect(-R, -R, R * 2 * e, R * 2 * e); g.strokeStyle = '#5a9aff'; g.lineWidth = 2.6; g.strokeRect(-R, -R, R * 2 * e, R * 2 * e); if (t > w) for (const [x, y] of [[-R, -R], [R, -R], [-R, R], [R, R]]) caja(x - 4.6, y - 4.6, 9.2, 9.2, 1, '#fff', '#2f6fe0', 2); if (t < z.w || z.h) flecha(-R + 2 * R * e, -R + 2 * R * e, 1.05); } };
  V.yohueco = {   // lo borrado deja el cuadriculado de «aquí no hay nada», que se va llenando otra vez
    s(z, t, f) { const g = ctx, R = z.r + 7, n = 6, d = R * 2 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = sat(1.35 - f * 1.5 - .35 * sd(z.seed + i * 7 + j * 13)); if (v < .05) continue; g.globalAlpha = min(1, v * 3); const h = d * min(1, v * 2.4); g.fillStyle = (i + j) % 2 ? '#c9ced9' : '#f7f8fb'; g.fillRect(-R + i * d + (d - h) / 2, -R + j * d + (d - h) / 2, h + .4, h + .4); } },
    a(z, t, f) { if (f > .55) return; const u = f / .55; vuelan(pocos() ? 6 : 12, z.seed, t, z.life * .55, z.r * 9, (i, x, y, q, a) => { ctx.globalAlpha = 1 - q; const s = 9 * (1 - q * .6); ctx.fillStyle = i % 3 ? i % 2 ? '#f7f8fb' : '#c9ced9' : '#5a9aff'; ctx.fillRect(x - s / 2, y - s / 2, s, s); }); ctx.globalAlpha = 1 - u; luz(0, 0, z.r * 2.4, '150,190,255', .9 * (1 - u)); }
  };
  function creador() {
    const m = aimAt(240), R = 400, X = m.x, Y = m.y, L = vivos(X, Y, R).filter(e => abs(e.y - Y) < R * .64 + e.r).sort((a, b) => atan2(a.y - Y, a.x - X) - atan2(b.y - Y, b.x - X)), n = min(24, L.length), paso = min(.16, 1.3 / max(1, n)), D = .35 + paso * n + .45, evo = P.evoUlt;
    zona('yoedit', X, Y, R, D + (evo ? 1.5 : .8), { n, w: paso, dn: D }); sfx('yoabre'); for (const e of L) { if (!grande(e)) e.stun = max(e.stun || 0, D + .3); else e.stun = max(e.stun || 0, .8); }
    L.slice(0, n).forEach((e, i) => luego(.35 + paso * i, () => { if (e.dead) return; zona('yosel', e.x, e.y, e.r, D - .35 - paso * i + .1, { mv: 1, w: paso, h: i === n - 1 ? 1 : 0 }, e); sfx('yoclic'); }));
    const borra = k => { sfx('yosupr'); tiembla(k > .9 ? 13 : 8); ebullets = ebullets.filter(b => abs(b.x - X) > R || abs(b.y - Y) > R * .64); for (const e of vivos(X, Y, R + 20)) { if (abs(e.y - Y) > R * .64 + e.r) continue; zona('yohueco', e.x, e.y, e.r, 1.1); const no = grande(e) || e.dummy || e.vsQ; if (!no) { e.esc = 0; e.hp = min(e.hp, 1); } da(e, 420 * k, { kb: 0, stun: .3 }, X, Y); if (!no && !e.dead) killEnemy(e); } };
    luego(D, () => borra(1)); if (evo) luego(D + .75, () => { borra(.6); heal(40); });
  }

  // ============================================================== registro
  const notas = [329.6, 392, 440, 523.3, 587.3];
  notas.forEach((f, i) => suena('yorif' + i, a => { tone(a, 'sawtooth', f, f * .995, .2, .045, 0, 2100); tone(a, 'square', f / 2, f / 2, .17, .035, 0, 1300); tone(a, 'sawtooth', f * 1.5, f * 1.5, .12, .018, .005, 2600); noiseBurst(a, .02, .07, 'highpass', 3200); }));
  suena('yofin', a => { [164.8, 246.9, 329.6, 493.9, 659.3].forEach((f, i) => { tone(a, 'sawtooth', f, f, .85, .045, i * .012, 2400); tone(a, 'square', f * 1.004, f * .99, .7, .02, i * .012, 1500); }); noiseBurst(a, .3, .12, 'lowpass', 900); });
  suena('yostar', a => { [659, 880, 1175, 1568].forEach((f, i) => tone(a, 'triangle', f, f, .22, .05, i * .06)); });
  suena('yoluz', a => { tone(a, 'triangle', 520, 880, .13, .07); tone(a, 'sine', 1240, 1660, .1, .04, .02); noiseBurst(a, .05, .05, 'bandpass', 2600); }); suena('yopum', a => { noiseBurst(a, .2, .2, 'lowpass', 640); tone(a, 'triangle', 330, 90, .22, .1); tone(a, 'sine', 1500, 700, .16, .03, .02); });
  suena('yotren', a => { for (const [f, r] of [[311, 0], [370, 0], [466, 0], [311, .26], [370, .26], [466, .26]]) tone(a, 'square', f, f * 1.01, r ? .42 : .18, .024, r, 1900); for (let i = 0; i < 9; i++) noiseBurst(a, .06, .1, 'bandpass', i % 2 ? 620 : 900, i * .1); });
  suena('yogarra', a => { noiseBurst(a, .1, .15, 'bandpass', 2500); noiseBurst(a, .07, .1, 'highpass', 4200, .03); }); suena('yogarra2', a => { noiseBurst(a, .16, .2, 'bandpass', 1700); tone(a, 'sawtooth', 190, 80, .18, .08, 0, 700); noiseBurst(a, .08, .12, 'highpass', 3800, .05); });
  suena('yoaliento', a => { tone(a, 'sawtooth', 130, 520, .3, .07, 0, 1200); noiseBurst(a, 1.1, .2, 'bandpass', 1300, .24); tone(a, 'sawtooth', 210, 150, 1.1, .07, .24, 1500); tone(a, 'sine', 88, 60, 1.1, .14, .24); });
  suena('yosmint', a => { for (let i = 0; i < 3; i++) { tone(a, 'sine', 520 + i * 130, 1050 + i * 150, .11, .05, i * .13); noiseBurst(a, .022, .17, 'bandpass', 2700 + i * 400, .62 + i * .13); } [1047, 1397, 1760].forEach((f, i) => tone(a, 'sine', f, f, .22, .045, .74 + i * .06)); });
  suena('yocamb', a => { noiseBurst(a, .035, .12, 'bandpass', 2300); tone(a, 'triangle', 420, 760, .09, .06, .02); }); suena('yoabre', a => { [392, 523, 784].forEach((f, i) => tone(a, 'triangle', f, f, .16, .06, i * .07)); noiseBurst(a, .25, .06, 'highpass', 2600); }); suena('yoclic', a => { noiseBurst(a, .014, .16, 'bandpass', 3100); tone(a, 'square', 1300, 1300, .02, .025, .01); });
  suena('yosupr', a => { noiseBurst(a, .03, .24, 'bandpass', 1500); tone(a, 'square', 880, 110, .32, .06, .03, 2400); tone(a, 'sine', 150, 46, .5, .2, .03); noiseBurst(a, .3, .14, 'lowpass', 1200, .03); });

  // el menú de creaciones de Linterna Verde: se mantiene el clic derecho para elegir (forgeLanza y openForge, 09-evoluciones.js)
  function crea() {
    const n = P.forgeSel | 0, k = 1 + .18 * (P.yoVo || 0), w = P.wDmg, cd = P.abCd; if (n === 13) { Fulgor.cast(P, 0); const [x, y] = punto(12, 40); zona('yotren', x, y, 46, P.evoAb ? 1.9 : .95, { mv: 1, a: P.angle, len: 0, dn: 240 * k, n: P.evoAb ? 1 : 0 }); sfx('yotren'); glConstructFx(P); return; }
    P.forgeLong = (P.evoAb ? 1.5 : 1) * k; P.wDmg = w * k; forgeCreate(n); P.wDmg = w; P.abCd = cd;
  }
  const SEC = [
    () => { zona('yosolo', P.x, P.y, 20, P.evoAb ? 2.7 : 1.75, { a: P.angle, len: 470 }); sfx('yorif4'); },
    () => crea(),
    () => { zona('yocarga', P.x, P.y, 20, .26, { mv: 1 }); sfx('yoaliento'); luego(.24, () => lleva(2) && !P.dead && !(P.yoNo > game.t) && zona('yoalien', P.x, P.y, 19, P.evoAb ? 2.1 : 1.3, { mv: 1, len: 10 })); },
    () => AIX.yo.agarra(),
  ];
  function cambia(n) {
    const w = P.yoW | 0; n = n === undefined ? (w + 1) % 4 : (n + 4) % 4; if (n === w || P.dead || /^(yogod|ypuag|ypuss)$/.test(P.nuK || '') || P.yoUq > game.t || Capsula.dentro() || Umbral.dentro()) return;
    const E = P._yoCd || (P._yoCd = [0, 0, 0, 0]); E[w] = P.abCd || 0; P.abCd = E[n]; P.yoW = n; P.yoCa = game.t; P.forgeHold = null; P.fireCd = max(P.fireCd || 0, .1); zona('yocambia', P.x, P.y, 34, .3, { sigue: 1, n }); sfx('yocamb');
    if (P.yoL && !(P._yoLt > 0) && !game.lobby) { P._yoLt = 6; SEC[n](); }
  }
  V.yocambia = { s(z, t, f) { const c = ARMA[z.n][2], q = 1 - f; ctx.globalAlpha = q; luz(0, 0, 70, rgbDe(c), .6 * q); luna(26 + 20 * sal(f), z.seed, z.seed + 4.6, 5 * q + .5, c); } };
  let A;
  def({
    id: 'yo', name: 'El Creador', role: 'dano', rare: 'legendario', color: '#39d5ff', body: '#23232c', hp: 145, speed: 246, dmg: 17, rate: 3.4, range: 560, weapon: 'Cuatro armas', sound: 'yorif0',
    desc: 'Quien mandó hacer este juego, metido dentro. Lleva <b>cuatro armas</b> y las cambia cuando quiere (R, la rueda del ratón o del 1 al 4): la guitarra <b>RiffMaster</b>, que lanza notas y sube el multiplicador con la racha; el <b>anillo de Linterna Verde</b>, que dispara puños, sierras y cohetes de luz y crea lo que elijas en su menú; las <b>garras de mini Godzilla</b> y los <b>puños de Broly</b>, que pegan más rápido cuanta más furia llevan. Cada arma tiene su propio clic derecho, con su propia espera.',
    ficha(r, q, t) { const w = q ? q.yoW | 0 : floor(t / 2.6) % 4; r.arma = w; r.lado = q && q.swing < 0 && w > 1 ? -1 : 1; if (!q) return; if (w === 3) A.punosFicha(r, q, t); r.brillo = max(sat(1 - (game.t - (q.yoBr ?? -9)) * 5), w === 0 && (q.yoRa || 0) >= 24 ? .8 : 0); const s = game.t - (q.yoSm ?? -9); r.smint = s > .34 && s < 1.02 ? .72 + .28 * cos(s * 24) : 0; r.saca = sat((game.t - (q.yoCa ?? -9)) / .16); r.aire = sat(1 - (game.t - (q.yoAc ?? -9)) * 9); r.alien = sat(1 - (game.t - (q.yoAl ?? -9)) * 6); },
    bar() { const w = P.yoW | 0; if (w === 0) { const m = mult(), n = P.yoRa || 0; return [m === 4 ? 1 : n % 8 / 8, m === 4 ? '#7fe9ff' : NOTA[m][1], `Racha ${n} · ×${m}`]; } if (w === 3) { const F = P.yoFu || 0; return [F / 100, F >= 100 ? '#d8ff5a' : '#4dff3e', F >= 100 ? '¡Furia al tope! El remate suelta ki' : `Furia ${Math.round(F)}`]; } const n = (P.yoN || 0) % 3; return w === 1 ? [(n + 1) / 3, GL[1], 'Siguiente: ' + ['sierra', 'cohete', 'puño'][n]] : [n / 3, AZ[1], 'Zarpazo doble']; },
    hud() { const w = P.yoW | 0; if (P.ult >= 1 && !game.lobby) return [ARMA[w][0], `${MOBILE ? 'Ulti + Habilidad' : 'Q + clic dcho.'}: ${A.NOM[w].replace(/ de mini Godzilla| legendario/, '')}`, ARMA[w][2]]; return [ARMA[w][0], (MOBILE ? 'Arma' : 'R') + ': ' + ARMA[(w + 1) % 4][0], ARMA[w][2]]; },
    atk: () => [rasguea, construye, zarpazo, A.punos][P.yoW | 0](),
    ab: ['Técnica del arma', 8, '<b>Guitarra</b>: un solo por una autopista de cinco carriles, 26 por nota y acorde final. <b>Anillo</b>: crea el objeto elegido; <b>mantén el clic derecho</b> para abrir el menú de Linterna Verde y escoger entre 14 (sierra, misiles, torreta, burbuja, coche, tren…). <b>Garras</b>: aliento atómico en pequeño, 28 cada 0,12 s. <b>Puños</b>: agarra a uno por la pierna, lo estampa cuatro veces a los lados (58 cada vez y 50 a los de alrededor) y lo lanza contra los demás; a los jefes los muele a golpes.', () => { if (!(P.yoNo > game.t)) SEC[P.yoW | 0](); }],   // yoNo: ese clic iba con la Q (yo-ultis.js)
    sec: ['Smint', 13, 'Tira unos Smints al aire y se los come: se cura <b>26</b> de vida.', () => { P.yoSm = game.t; zona('yosmints', P.x, P.y, 20, 1.1, { sigue: 1 }); sfx('yosmint'); luego(.66, () => { if (P.dead) return; heal(P.yoFa ? 26 + 9 * P.yoFa : 26); zona('yofresco', P.x, P.y, 60, .8, { sigue: 1 }); }); }],
    ult: ['Modo creador', 'Para el juego y abre el editor: selecciona a los enemigos de la zona, que se quedan quietos, y pulsa <b>Suprimir</b>: <b>desaparecen de un golpe</b>. A los jefes les hace 420. También borra las balas.<br>Pulsa <b>a la vez la Q y el clic derecho</b> y sale la ulti del arma que lleves. <b>Guitarra, «El último bis»</b>: cinco pistas de notas giran a tu alrededor y revientan con Star Power. <b>Anillo, «Reparto completo»</b>: ocho personajes de luz atacan por turnos y cargan en fila. <b>Garras, «A lomos de mini Godzilla»</b>: te subes encima, pisotea y suelta el aliento hacia donde apuntas; recibes la mitad de daño. <b>Puños, «Súper Saiyan legendario»</b>: ruge, salta de enemigo en enemigo a puñetazos que rajan la realidad y con el último la rompe en pedazos; recibes la mitad de daño.', creador],
    abEvo: ['Edición extendida', 'El solo dura más, las creaciones del anillo duran un 50 % más (el tren vuelve por donde ha venido) el aliento dura 2 s y los puños estampan seis veces.'], ultEvo: ['Rehacer', 'Pulsa Suprimir otra vez (a los jefes, el 60 % del daño) y se cura 40. Las ultis de cada arma pegan un 25 % más y también curan 40.'],
    perks: [['yoP', 'Parche de mejoras', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['yoN', 'Modo experto', 'Las notas atraviesan a 1 enemigo más.', 2, () => { P.yoNo = (P.yoNo || 0) + 1; }], ['yoV', 'Fuerza de voluntad', 'Las construcciones de luz son un 18 % más grandes y fuertes.', 2, () => { P.yoVo = (P.yoVo || 0) + 1; }], ['yoG', 'El mini crece', 'Garras: +15 % de alcance y curan 1,5 por enemigo tocado.', 2, () => { P.yoGa = (P.yoGa || 0) + 1; }], ['yoK', 'Sangre saiyan', 'Puños: +8 % de daño y la furia se llena un 50 % más rápido.', 2, () => { P.yoKa = (P.yoKa || 0) + 1; }], ['yoF', 'Paquete familiar', 'Los Smints curan 9 más.', 2, () => { P.yoFa = (P.yoFa || 0) + 1; }]],
    leg: ['Cambio rápido', 'Al cambiar de arma lanza gratis la técnica de la nueva (cada 6 s).', () => { P.yoL = true; }],
    tick(dt) {
      if (P._yoRt > 0) { P._yoRt -= dt; if (P._yoRt <= 0) P.yoRa = 0; } if (P._yoLt > 0) P._yoLt -= dt; A.punosTick(dt); if (P._yoCd) for (let i = 0; i < 4; i++) if (i !== (P.yoW | 0)) P._yoCd[i] = max(0, P._yoCd[i] - dt);
    },
    anims: ['vab', 'vul', 'vce'],
  });
  Nuevas.MUDO.add('yo');
  A = AIX.yo; const IC = ['note', 'speed', 'fire', 'fist']; Object.defineProperty(A, 'iconos', { get: () => [IC[P && P.c && P.c.id === 'yo' ? P.yoW | 0 : 0], 'pixel', 'heal'] });
  A.recarga = cambia; A.nombre = Q => (Q.yoW | 0) === 1 ? FORGE_YO[Q.forgeSel | 0].name : ARMA[Q.yoW | 0][1]; A.crea = crea; A.icono = sh => sh(LOCO[0], -.35, .52, { R: 60, lines: LOCO[1] }); A.alcance = Q => (Q.yoW | 0) > 1 ? ((Q.yoW | 0) === 3 ? 112 : 118) * (Q.reachMult || 1) : 540; A.armas = 4;
})();
