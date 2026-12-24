'use strict';
// Técnicas nuevas, 7.ª tanda (lo que pidió el usuario tras probar la copia de escritorio): Piccolo, Gambito, Gohan Bestia, Samurái Jack, Flash y Loki, Dios de las Historias.
// Las que llaman los kits están en Nuevas.F; el motor (zonas V, estados J) es nuevas.js.
(() => {
  const { V, J, zona, estado, fin, anda, vivos, da, luego, tiembla, luz, sombra, trazo, cinta, curva, chispazo, vuelan, chispas, polvo, grietas, onoma, estrella, tenida, pocos, sat, sua, sal, sd, T } = Nuevas;
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math, F = Nuevas.F = {};
  const add = fn => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = m; };
  const MX = 90, plena = (z, fn) => { const g = ctx; g.save(); g.translate(cam.x - z.x, cam.y - z.y); fn(g); g.restore(); };   // coordenadas de la pantalla
  const cubre = (g, c, al, modo) => { g.save(); if (modo) g.globalCompositeOperation = modo; g.globalAlpha *= al; g.fillStyle = c; g.fillRect(-MX, -MX, VW + MX * 2, VH + MX * 2); g.restore(); };
  Object.assign(F, { plena, cubre, add });
  const ritmo = (z, dt, c) => { z.tick -= dt; if (z.tick > 0) return false; z.tick += c; return true; };

  // El dueño de la zona sigue a todo color por encima de un filtro de pantalla: antes(Q) debajo de su ficha y luego(Q) por encima
  F.enColor = (z, k, antes, encima) => {
    const Q = z.o || players[z.oi]; if (!Q || Q.dead || k && Q.nuK !== k) return; const g = ctx; g.save(); g.translate(Q.x - z.x, Q.y - z.y);
    if (antes) antes(Q); asP(Q, () => drawAvatar(Q.c, 0, 0, Q.angle, { pl: Q, big: true, t: game.t, moving: Q.moving, recoil: Q.recoil, swing: Q.swing, sande: Q.sande > 0 })); if (encima) encima(Q); g.restore();
  };

  // ================================================================ Piccolo: Makankosappo (se carga mientras aguantas el clic derecho)
  // z.v medio ancho, z.q potencia (0-1). Un núcleo recto y dos hebras que lo envuelven: las mitades de atrás van por debajo.
  function helice(L, A, k, ph, u1) {   // [delante, detrás]
    const p = [new Path2D(), new Path2D()]; let q = -1; const paso = max(5, L / 170);
    for (let x = 0; x <= L * u1; x += paso) { const a = x * k + ph, y = sin(a) * A * min(1, .25 + x / 90), d = cos(a) > 0 ? 0 : 1; if (d !== q) { if (q >= 0) p[q].lineTo(x, y); p[d].moveTo(x, y); q = d; } else p[d].lineTo(x, y); }
    return p;
  }
  V.makanko = {
    rayo: z => z.v * 1.9, rcol: '#fff1a6',
    a(z, t, f) {
      const g = ctx, L = z.len, u = sat(t / .08), sale = 1 - sua((f - .45) / .55), w = z.v * (.9 + .1 * sin(t * 70)) * (sale * .9 + .1), A = z.v * 1.5 + 5 + 26 * sua((f - .5) / .5), k = T / (44 + z.v * 1.5), ph = -t * 38;
      g.rotate(z.a); g.globalAlpha *= sat((1 - f) * 4);
      const a = helice(L, A, k, ph, u), b = helice(L, A, k, ph + PI, u), tira = (p, c, e) => { g.strokeStyle = c; g.lineWidth = e; g.stroke(p); }, H1 = z.v * .5 + 3.4, fibra = i => { for (const p of [a[i], b[i]]) { tira(p, '#3c0f74', H1 + 2.4); tira(p, i ? '#7a2fd0' : '#a24bff', H1); if (!i) tira(p, '#f0dcff', H1 * .36); } };
      add(() => { const q = g.globalAlpha; for (const [m, al] of [[5.4, .07], [4.2, .09], [3.1, .12]]) { g.globalAlpha = q * al * sale; trazo([0, 0, L * u, 0], w * m, '#ffb52a'); } g.globalAlpha = q; });
      fibra(1);
      const nucleo = (m, c) => cinta([0, 0, 26, 0, L * u * .5, 0, max(30, L * u - 20), 0, L * u, 0], q => w * 2 * m * (q < .1 ? .35 + 6.5 * q : q > .98 ? .5 : 1), c);
      nucleo(1.25, '#ff9d1e'); nucleo(1, '#ffe04d'); nucleo(.52, '#fffdf0');
      fibra(0);
      if (t < .2) { luz(6, 0, 60 + z.v * 3, '255,238,150', 1 - t / .2); add(() => estrella((40 + z.v * 2) * (1 - t / .2), 7, 4, '#fffbe0', null, 0, t * 6)); }
      if (u >= 1) { const x = L; g.translate(x, 0); luz(0, 0, 34 + z.v * 3, '255,220,110', sale); chispas(16, z.seed, t, .6, 520, '#ffe27a', PI, 1.1); chispas(8, z.seed + 9, t - .06, .5, 420, '#c58bff', PI, 1.3); }
    },
  };
  // lo que se ve mientras carga: en la punta de los dedos y en el suelo. c = segundos cargando
  F.makankoSuelo = (Q, x, y) => {
    const c = Q.pcCh, g = ctx, k = sat(c / 4), n = pocos() ? 5 : 5 + floor(k * 9); g.save(); g.translate(x, y);
    luz(0, 6, 40 + 60 * k, '255,214,90', .2 + .3 * k); if (c > 1.4) grietas(46 + 44 * k, 11, sat((c - 1.4) * 2) * .7, '#ffd75a', .35 + .25 * sin(c * 20));
    for (let i = 0; i < n; i++) { const u = (c * (.55 + .3 * sd(i)) + sd(i * 3.3)) % 1, a = T * i / n + sd(i * 7), d = 26 + 34 * sd(i * 1.7) * (1 + k), h = u * (26 + 34 * k), s = (2.2 + 2.6 * sd(i * 9)) * (1 + .5 * k), X = cos(a) * d, Y = sin(a) * d; g.globalAlpha = sin(u * PI) * .9; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(X, Y, s * 1.1, s * .7, 0, 0, T); g.fill(); g.fillStyle = i % 2 ? '#7d7788' : '#5b5668'; g.save(); g.translate(X, Y - h); g.rotate(u * 5 + i); g.fillRect(-s, -s * .8, s * 2, s * 1.6); g.fillStyle = 'rgba(255,232,150,.5)'; g.fillRect(-s, -s * .8, s * 2, s * .5); g.restore(); }
    g.restore();
  };
  F.makankoDedos = (Q, x, y) => {
    const c = Q.pcCh, k = sat(c / 4), g = ctx, r = 3 + 6 * sua(c / 1.2) + 4 * k, t = game.t; g.save(); g.translate(x, y);
    luz(0, 0, r * (3.6 + sin(t * 40) * .5), '255,226,110', .8); luz(0, 0, r * 6, '162,75,255', .3 + .25 * k);
    for (const s of [0, PI]) { const p = []; for (let i = 0; i <= 18; i++) { const u = i / 18, a = s + u * 7 - t * 15, d = r * (1.2 + 3.4 * u * (.7 + .5 * k)); p.push(cos(a) * d, sin(a) * d * .8); } cinta(p, u => (2.6 + 2 * k) * (1 - u) + .4, '#b46bff', '#3c0f74', .8); }
    const n = 2 + floor(k * 5); for (let i = 0; i < n; i++) { const a = t * 3 + i * 2.4, d = r * (2.6 + 3 * sd(i + floor(t * 9))); chispazo(cos(a) * r * .7, sin(a) * r * .7, cos(a) * d * 1.4, sin(a) * d * 1.4, i * 5 + 3, 6, i % 2 ? '#c58bff' : '#ffe27a', 1.1 + k); }
    for (const [m, col] of [[1, '#ffb42e'], [.72, '#fff0a0'], [.4, '#ffffff']]) { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * m, 0, T); g.fill(); }
    g.restore();
  };
  V.makancorta = { a(z, t, f) { chispas(18, z.seed, t, .5, 300, '#c58bff'); chispas(10, z.seed + 5, t, .45, 220, '#ffe27a'); for (let i = 0; i < 4; i++) { const a = T * i / 4 + z.seed; ctx.globalAlpha = 1 - f; chispazo(cos(a) * 8, sin(a) * 8, cos(a) * 44 * sal(f), sin(a) * 44 * sal(f), i, 9, '#c58bff', 1.6); } } };

  // ================================================================ Gambito: la energía cinética salta de lo que toca
  const MAG = { deep: '#8a1062', mid: '#ff3fae', light: '#ffb3e2', hot: '#ffffff' };
  // estallido cinético: masa magenta, picos de luz que se clavan hacia fuera y trozos de carta ardiendo
  V.cinet = {
    s(z, t, f) { const g = ctx; sombra(0, 0, z.r * .62, z.r * .62, .4 * (1 - f)); grietas(z.r * .8, z.seed, (1 - f) * .8, '#ff62c0', sat(1 - f * 1.8)); },
    a(z, t, f) {
      const g = ctx, R = z.r, k = sal(t / .1), h = 1 - sua((f - .18) / .5), s = z.seed; luz(0, 0, R * 1.7, '255,63,174', (1 - f) * (R > 80 ? .4 : .6));
      Volumen.pon('energia', Volumen.liquido(MAG), f * .98, 0, 0, R * .72, s, 1);
      if (h > 0) for (const [m, c, o] of [[1, '#ff2f9f', '#5c0a40'], [.7, '#ff9ad6', null], [.4, '#ffffff', null]]) { g.beginPath(); const n = 11; for (let i = 0; i < n * 2; i++) { const a = PI * i / n + s, r = i % 2 ? R * .26 * k * m * h : R * (.62 + .5 * sd(s + i)) * k * m * (.35 + .65 * h); g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); if (o) { g.lineJoin = 'round'; g.strokeStyle = o; g.lineWidth = 3; g.stroke(); } g.fillStyle = c; g.fill(); }
      chispas(12, s, t, .45, R * 6, '#ff8ad0');
      vuelan(z.v ? 7 : 4, s + 3, t, .5, R * 3.6, (i, x, y, u, a) => { g.save(); g.translate(x, y); g.rotate(a + u * 9); g.globalAlpha = 1 - u; g.fillStyle = i % 2 ? '#fff4fb' : '#ff62c0'; g.strokeStyle = '#4a0834'; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, -5); g.lineTo(4, -4); g.lineTo(2, 5); g.lineTo(-3, 3); g.closePath(); g.fill(); g.stroke(); g.restore(); });
    },
  };
  const cinet = (x, y, r, v) => zona('cinet', x, y, r, .5, { v: v || 0, seed: floor(Math.random() * 97) });
  // cada toque carga al enemigo; con 5 cargas revienta y carga a los de al lado (en cadena)
  F.carga = (e, n) => {
    if (!e || e.dead || e._cgT > game.t) return; if (KT.mark(e, n || 1, 5) < 5) return; KT.unmark(e); e._cgT = game.t + 2; /* recién reventado no se vuelve a cargar: en un grupo apretado la cadena no se acababa nunca */ const x = e.x, y = e.y, Q = P;
    luego(.07, () => { cinet(x, y, 92, 1); for (const o of vivos(x, y, 92)) { da(o, o === e ? 42 : 26, { kb: 34 }, x, y); if (o !== e) F.carga(o, 1); } tiembla(6); sfx('boom'); });
  };
  KT.ONK.gambito = e => { const n = e.ktMkO === P.idx && e.ktMkT > game.t ? e.ktMk || 0 : 0; if (!n) return; e.ktMk = 0; const x = e.x, y = e.y, R = 54 + 9 * n; luego(.05, () => { cinet(x, y, R, 1); for (const o of vivos(x, y, R)) { da(o, 9 * n, { kb: 22 }, x, y); F.carga(o, 1); } sfx('boom'); }); };
  Nuevas.cinetica = (e, n) => {   // el cuerpo cargado: venas de luz que saltan por encima y un brillo que sube con cada carga
    const g = ctx, r = e.r, t = game.t; luz(0, 0, r * (1.3 + .16 * n), '255,63,174', .13 * n + (n > 3 ? .16 * sin(t * 30) : 0));
    for (let i = 0; i < n; i++) { const a = i * 2.4 + floor(t * 7 + i * .37) * 1.9, b = a + 1.5 + sd(i + floor(t * 7)); chispazo(cos(a) * r * .95, sin(a) * r * .95, cos(b) * r * .8, sin(b) * r * .8, i * 7, r * .3, i % 2 ? '#ff62c0' : '#d53bff', 1 + n * .18); }
  };
  // Baraja cargada: 12 cartas que se clavan en el suelo y revientan al pisarlas. z.hitT lleva las que ya han saltado (un bit por carta)
  const cartaEn = (z, i, t) => { const a = z.a + T * i / 12, d = 16 + (z.r + (i % 2 ? 26 : -8)) * sal(t / .32); return [cos(a) * d, sin(a) * d, a]; };
  const salta = (z, i) => { z.hitT |= 1 << i; const [x, y] = cartaEn(z, i, z.t), X = z.x + x, Y = z.y + y; cinet(X, Y, 58); for (const e of vivos(X, Y, 58)) { da(e, 24, { kb: 26 }, X, Y); F.carga(e, 2); } tiembla(4); sfx('boom'); };
  V.baraja = {
    p(z) { for (let i = 0; i < 12; i++) { if (z.hitT >> i & 1) continue; if (z.t > z.life - .5 + i * .03) { salta(z, i); continue; } const [x, y] = cartaEn(z, i, z.t); if (vivos(z.x + x, z.y + y, z.t < .32 ? 10 : 24).length) salta(z, i); } },
    s(z, t) { const g = ctx; for (let i = 0; i < 12; i++) { if (z.hitT >> i & 1) continue; const [x, y, a] = cartaEn(z, i, t), v = t < .32, p = .55 + .45 * sin(t * 9 + i * 1.3), u = sat((t - z.life + 1) * 1.2); g.save(); g.translate(x, y); if (!v) { sombra(2, 3, 9, 7, .4); luz(0, 0, 24 + 8 * p + 14 * u, '255,63,174', .35 + .35 * p); } g.rotate(v ? t * 34 + i : a + PI / 2 + (sd(i) - .5) * .7); rlCard(g, 13, 19, ['A', 'K', 'Q', 'J'][i % 4], .6 + .4 * p, i % 2); g.restore(); } },
  };
  F.baraja = () => { zona('baraja', P.x, P.y, 128, 4.6, { mv: 1, hitT: 0, a: P.angle }); sfx('card'); sfx('magic'); tiembla(3); P.recoil = 1; };
  // Bastón: lo clava en el suelo y la carga corre por las baldosas hasta que revientan
  V.baston = {
    p(z) { if (z.t < .3 || z.n) return; z.n = 1; for (const e of vivos(z.x, z.y, z.r)) F.carga(e, 2); tiembla(5); sfx('boom'); },
    s(z, t, f) { const k = sal(t / .22), al = 1 - sua((f - .5) / .5); grietas(z.r * 1.05 * k, z.seed, al, '#ff62c0', al * (.7 + .3 * sin(t * 60))); luz(0, 0, z.r * k, '255,63,174', .3 * al); },
    a(z, t) { if (t < .3) return; const q = t - .3, n = pocos() ? 7 : 12, g = ctx; for (let i = 0; i < n; i++) { const a = T * i / n + sd(z.seed + i), d = z.r * (.35 + .6 * sd(z.seed + i * 3)), l = q - i * .012, u = l / .34; if (l < 0 || u >= 1) continue; const h = 30 * sin(u * PI) * (.6 + .6 * sd(i)), x = cos(a) * d, y = sin(a) * d; luz(x, y, 26 * (1 - u), '255,63,174', .9 * (1 - u)); g.save(); g.translate(x, y - h); g.rotate(u * 6 + i); g.globalAlpha = 1 - u * u; g.fillStyle = '#6b6274'; g.strokeStyle = '#ff8ad0'; g.lineWidth = 1.6; const s = 4 + 4 * sd(i * 5); g.beginPath(); g.moveTo(-s, -s * .6); g.lineTo(s * .7, -s); g.lineTo(s, s * .5); g.lineTo(-s * .5, s); g.closePath(); g.fill(); g.stroke(); g.restore(); } },
  };

  // ================================================================ Gohan: Furia de la Bestia
  const B_ROJO = '#ff3b56', B_VIO = '#a02bff';
  function lenguas(n, r, t, s, c, w) { for (let i = 0; i < n; i++) { const u = (t * (1.5 + .7 * sd(s + i)) + sd(s + i * 3)) % 1, a = T * i / n + sd(s + i * 5) * .6 + t * .4, l = r * (.45 + .75 * sd(s + i * 7)), x0 = r * (.45 + .5 * u), b = (sd(s + i * 2 + floor(t * 5)) - .5) * .7; ctx.globalAlpha = sin(u * PI); cinta(curva(cos(a) * x0, sin(a) * x0, cos(a + b) * (x0 + l * .5), sin(a + b) * (x0 + l * .5), cos(a + b * .3) * (x0 + l), sin(a + b * .3) * (x0 + l), 7), q => w * (1 - q) * (.5 + q * 2), c); } ctx.globalAlpha = 1; }
  // ki de Gohan: bola blanca con el canto rojo, cola violeta y chispas que la persiguen (en forma Bestia, el doble de cola)
  F.kiBestia = (r, t, b) => { const g = ctx, k = b.o?.ktFT > 0 ? 1.55 : 1, w = r * 2.5 * k, L = r * 6.5 * k; add(() => luz(0, 0, r * 5 * k, '190,60,255', .5)); for (const [m, c] of [[1, '#5b12b8'], [.74, B_ROJO], [.4, '#ffe3ea']]) { const p = []; for (let i = 0; i <= 7; i++) { const u = i / 7; p.push(-L * (1 - u) * (.6 + .4 * m), sin(u * 7 - t * 42) * r * .55 * (1 - u)); } cinta(p, u => w * m * u ** .7, c); } for (const [m, c] of [[1.15, '#5b12b8'], [.95, B_ROJO], [.68, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.arc(r * .5, 0, r * 1.15 * k * m, 0, T); g.fill(); } for (let i = 0; i < 2; i++) { const a = t * 30 + i * 2.6; chispazo(cos(a) * r, sin(a) * r, cos(a + .9) * r * 2.6 * k, sin(a + .9) * r * 2.6 * k, i * 7, 4, '#ff8aa0', 1.2); } };
  F.bestia = () => {
    KT.form('bestia', 8, { dmg: true, spd: true, rate: true, aura: ['spark', '#f87171'] }); P.ktM = 0; P.nuAlt = 2.6; P.nuC = 0; P.nuA = P.angle; estado('bestia', 2.35);
    zona('despierta', P.x, P.y, 250, 1.1); sfx('roar'); tiembla(6);
  };
  J.bestia = {
    n: 'Furia de la Bestia', mueve() { return true; },
    p(dt, t) {
      if (t > .55 && P.nuC === 0) { P.nuC = 1; for (const e of vivos(P.x, P.y, 250)) da(e, 90, { kb: 90, stun: .8 }); tiembla(16); game.flash = max(game.flash, .18); sfx('boom'); return; }
      const g = floor((t - .85) / .12); if (t < .85 || P.nuC > g + 1 || P.nuC > 9) { if (t > 2.02 && P.nuC < 20) remate(); return; }
      const L = vivos(P.x, P.y, 640).sort((p, q) => (p.nuGb || 0) - (q.nuGb || 0) || q.hp - p.hp); P.nuC++; const e = L[0]; if (!e) return; e.nuGb = game.t; const x = P.x, y = P.y; junto(e, 14); const a = atan2(e.y - P.y, e.x - P.x); P.angle = a; Nuevas.pose('punch', .2, .1);
      da(e, 45, { kb: 26, stun: .7 }, x, y); zona('bgolpe', e.x - cos(a) * e.r * .6, e.y - sin(a) * e.r * .6, e.r + 26, .34, { a: atan2(P.y - y, P.x - x), len: hypot(P.x - x, P.y - y), v: P.nuC }); tiembla(5); sfx(P.nuC % 2 ? 'punch' : 'puño');
    },
  };
  function remate() {
    P.nuC = 20; const e = vivos(P.x, P.y, 560).sort((p, q) => q.hp - p.hp)[0]; if (e) { junto(e, 18); P.angle = atan2(e.y - P.y, e.x - P.x); } const a = P.angle; Nuevas.pose('punch', .45, .12); zona('bfinal', P.x, P.y, 330, .7, { a });
    for (const m of Nuevas.delante(40, 330, 1.25)) da(m, 160, { kb: 130, stun: .6 }); tiembla(20); game.flash = max(game.flash, .22); sfx('boom'); sfx('slam'); const x = P.x, y = P.y;
    if (P.evoUlt) for (let k = 1; k <= 6; k++) luego(.07 * k, () => Nuevas.boom(x + cos(a) * k * 110, y + sin(a) * k * 110, 78, 60, 'ki', '#a855f7'));
  }
  V.despierta = {
    s(z, t, f) { grietas(z.r * .8 * sal(t / .5), z.seed, (1 - f * f) * .85, '#ff5a78', .8 * (1 - f)); luz(0, 0, 130 + 60 * sin(t * 30), '255,70,110', .35 * (1 - f)); if (t > .55) polvo(z.r * 1.1, z.seed, t - .55, .55, '#c9bfd2'); },
    a(z, t, f) {
      const k = sat(t / .5), o = sat((z.life - t) / .35), g = ctx; g.save(); g.globalAlpha = o;
      add(() => { luz(0, 0, 60 + 40 * k, '190,120,255', .6 * o); }); lenguas(pocos() ? 9 : 18, 34 + 46 * k, t, z.seed, '#8a22e8', 17); lenguas(pocos() ? 7 : 14, 28 + 38 * k, t + 3, z.seed + 40, '#ff4766', 11); lenguas(pocos() ? 6 : 12, 24 + 26 * k, t + 7, z.seed + 80, '#ffffff', 7);
      for (let i = 0; i < 5; i++) { const a = i * 1.3 + floor(t * 11) * 2.1, d = 60 + 70 * k * sd(i + floor(t * 11)); chispazo(cos(a) * 20, sin(a) * 20, cos(a) * d, sin(a) * d, i * 3, 15, i % 2 ? '#ff5a78' : '#d9b3ff', 2.2); } g.restore();
      if (t > .55) { const q = (t - .55) / .45; if (q < 1) { g.globalAlpha = 1 - q; for (let i = 0; i < 26; i++) { const a = T * i / 26 + sd(i) * .2, d = z.r * sal(q), l = 46 * (1 - q) + 10; trazo([cos(a) * d, sin(a) * d, cos(a) * (d + l), sin(a) * (d + l)], 5 * (1 - q) + 1, i % 3 ? '#ffffff' : '#ff8aa0'); } } }
    },
  };
  V.bgolpe = {
    a(z, t, f) {
      const g = ctx, o = 1 - f, L = z.len; g.save(); g.rotate(z.a); if (L > 20) for (const [w, c, y] of [[20, '#8a22e8', 0], [11, B_ROJO, 3], [5, '#ffffff', 0]]) { g.globalAlpha = o * (c === '#ffffff' ? 1 : .8); cinta([-L, y, -L * .6, y, -L * .25, y, 0, 0], u => w * o * (u * .9 + .1), c); } g.restore(); g.globalAlpha = 1;
      const e = 1 - sua(f * 1.4); g.translate(cos(z.a) * 12, sin(z.a) * 12); if (e > 0) { luz(0, 0, z.r * 1.7, '255,90,130', e); estrella(z.r * 1.25 * sal(t / .05) * (.4 + .6 * e), z.r * .3 * e, 6, '#ff3b56', '#3a0a20', 2, z.seed); estrella(z.r * .8 * e, z.r * .24 * e, 6, '#ffffff', null, 0, z.seed + .2); } chispas(8, z.seed, t, .3, 330, '#ffb3c4', z.a, 1);
    },
  };
  V.bfinal = {
    s(z, t, f) { ctx.rotate(z.a); ctx.translate(z.r * .5, 0); ctx.scale(1.5, .8); grietas(z.r * .5, z.seed, 1 - f, '#ff5a78', .7 * (1 - f)); },
    a(z, t, f) {
      const g = ctx, R = z.r, o = 1 - sua((f - .3) / .7), k = sal(t / .16); g.rotate(z.a);
      for (const [m, c, w] of [[1, '#6b14c9', 58], [.86, B_ROJO, 38], [.7, '#ffd0da', 20], [.55, '#ffffff', 10]]) for (let i = -3; i <= 3; i++) { const a = i * .17 + (sd(z.seed + i + 9) - .5) * .1, L = R * m * k * (1 - abs(i) * .1) * (.9 + .2 * sd(z.seed + i)), h = 9 * sin(t * 30 + i); g.globalAlpha = o; cinta(curva(26, i * 5, cos(a) * L * .5, sin(a) * L * .5 + h, cos(a) * L, sin(a) * L, 8), u => w * o * (u < .55 ? .35 + 1.18 * u : 2.22 * (1 - u)), c); }
      g.globalAlpha = 1; luz(30, 0, 120, '255,140,170', o); if (t < .22) { g.save(); g.translate(28, 0); estrella(88 * (1 - t / .22) + 14, 16, 7, '#ffffff', B_ROJO, 3, z.seed); g.restore(); } chispas(22, z.seed, t, .6, 760, '#ffb3c4', 0, .6); chispas(12, z.seed + 7, t, .6, 640, '#c58bff', 0, .7);
    },
  };

  // Toji: el tajo de la Espada Partealmas. Una sola hoja de acero que barre desde la mano hasta donde llega el golpe (el tercero, una estocada)
  F.tajoToji = (s, f) => {
    const g = ctx, R = s.range, k = sua(f / .34), o = 1 - sua((f - .4) / .6); g.globalAlpha *= sat(o * 1.6);
    if (s.fin) { const L = R * (.35 + .65 * sal(f / .25)); for (const [w, c, y] of [[34, '#1a2233', 0], [25, '#aebbd0', 0], [9, '#ffffff', -2]]) cinta([16, y, L * .35, y, L * .8, y, L, 0], u => w * o * (u < .7 ? .25 + u : 3.2 * (1 - u)), c); for (const j of [-1, 1]) trazo([L * .3, j * 13, L * .86, j * 5], 1.6 * o + .3, '#dfe8f6', .8); return; }
    g.scale(1, s.flip || 1); const a0 = -s.arc * .72, a1 = a0 + s.arc * 1.44 * k, n = 18, banda = (r0, r1, cola, c) => { g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u; g.lineTo(cos(a) * R * r1, sin(a) * R * r1); } for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, r = r1 - (r1 - r0) * u ** cola * o; g.lineTo(cos(a) * R * r, sin(a) * R * r); } g.closePath(); g.fillStyle = c; g.fill(); };
    banda(.2, 1.03, 1.1, '#1a2233'); banda(.27, 1, 1.3, '#8c9bb5'); banda(.6, .985, 1.5, '#dbe5f3'); banda(.86, .97, 1.2, '#ffffff');
    const a = a1, q = sat(1 - f * 2.4); if (q > 0) { trazo([cos(a) * 20, sin(a) * 20, cos(a) * R, sin(a) * R], 4.5 * q + 1, '#1a2233'); trazo([cos(a) * 20, sin(a) * 20, cos(a) * R, sin(a) * R], 2.6 * q + .4, '#ffffff'); }
  };

  // ================================================================ Samurái Jack: Luz y sombra (el duelo contra el ninja)
  // El mundo se queda en dos tintas y Jack se funde con la luz. Cada ataque cruza hasta un enemigo; al envainar, todos los cortes se abren a la vez.
  F.luzsombra = () => { P.nuDado = new Set(); P.nuC = 0; estado('luzsombra', 5.4); P.stealth = max(P.stealth || 0, 5.2); zona('luzsombra', P.x, P.y, 900, 6.1, { sigue: 1, mv: 1, a: P.angle }); sfx('dark'); sfx('sword'); };
  J.luzsombra = {
    n: 'Luz y sombra', p() { P.stealth = max(P.stealth || 0, .3); },
    fin() {
      const L = [...(P.nuDado || [])].filter(e => !e.dead); P.nuDado = null; P.nuAlt = max(P.nuAlt || 0, .7); P.stealth = 0; Nuevas.pose('power', .5, .5); sfx('sword');
      L.forEach((e, i) => zona('cortefinal', e.x, e.y, e.r + 60, .95, { a: -.6 + (i % 3) * .55 }, e));
      luego(.42, () => { for (const e of L) if (!e.dead) da(e, 120, { kb: 30, stun: .5 }); tiembla(12); game.flash = max(game.flash, .2); sfx('slash'); });
      if (P.evoUlt) luego(.8, () => { for (const e of NV.near(P.x, P.y, 6, 600)) NV.shot(KT.angTo(e), { f: 'arrow', d: 50, c: '#f8fafc', sp: 1200, r: 5 }); });
    },
  };
  F.corteSombra = () => {   // sustituye al ataque normal durante la ulti
    if (P.fireCd > 0) return false;
    const L = vivos(P.x, P.y, 380).filter(e => abs(atan2(sin(atan2(e.y - P.y, e.x - P.x) - P.angle), cos(atan2(e.y - P.y, e.x - P.x) - P.angle))) < 1.1).sort((p, q) => (P.nuDado?.has(p) ? 300 : 0) + hypot(p.x - P.x, p.y - P.y) - (P.nuDado?.has(q) ? 300 : 0) - hypot(q.x - P.x, q.y - P.y)), e = L[0]; if (!e) return null; const x = P.x, y = P.y, a = atan2(e.y - y, e.x - x), d = hypot(e.x - x, e.y - y) + e.r + 24;
    P.fireCd = 1 / (P.c.fireRate * P.rateMult * (P.bRate > 0 ? 1.35 : 1)); stats.shots++;
    const m = rayClip(x, y, a, d); P.x = clamp(x + cos(a) * m, P.r, WORLD.w - P.r); P.y = clamp(y + sin(a) * m, P.r, WORLD.h - P.r); P.nuAlt = max(P.nuAlt || 0, .25); P.nuC++;
    for (const o of vivos((x + P.x) / 2, (y + P.y) / 2, m / 2 + 60)) if (NV.lineRay ? rayToca(x, y, a, m, 34, o) : true) { da(o, P.c.dmg * 2.1, { stun: .5 }); P.nuDado?.add(o); }
    zona('cortesombra', x, y, 30, .5, { a, len: m, v: P.nuC % 2 }); Nuevas.pose('slash', .22, .2); sfx('sword'); return true;
  };
  { const antes = AIX.jack.shoot; AIX.jack.shoot = () => { const r = Nuevas.en(P, 'luzsombra') ? F.corteSombra() : null; return r === null ? antes() : r; }; }
  V.luzsombra = {
    s(z, t) {   // el suelo desaparece: papel blanco y sombras de canto recto que barren el escenario
      plena(z, g => {
        const abre = sua(t / .4), cierra = sua((z.life - t) / .45), W = VW + 2 * MX, H = VH + 2 * MX, D = hypot(W, H), X = z.x - cam.x, Y = z.y - cam.y; g.save(); g.globalAlpha = cierra; g.beginPath(); g.save(); g.translate(X, Y); g.rotate(-.62); g.rect(-D, -D * abre, D * 2, D * 2 * abre); g.restore(); g.clip();
        g.fillStyle = '#efebe0'; g.fillRect(-MX, -MX, W, H); g.fillStyle = '#0b0b0f'; g.save(); g.translate(X, Y); g.rotate(-.62);
        const ox = -(cam.x * cos(-.62) + cam.y * sin(-.62)) * 0, paso = 330, base = ((z.x * cos(.62) - z.y * sin(.62)) + t * 34) % paso; for (let i = -4; i <= 4; i++) { const w = 120 + 90 * sd(i + 20), x0 = i * paso - base + ox; g.beginPath(); g.moveTo(x0, -D); g.lineTo(x0 + w, -D); g.lineTo(x0 + w + 26, D); g.lineTo(x0 - 18, D); g.closePath(); g.fill(); }
        g.restore(); g.restore();
      });
    },
    a(z, t) { const o = min(sua(t / .4), sua((z.life - t) / .45)); plena(z, g => { cubre(g, '#808080', o, 'saturation'); const w = 46 * o; g.globalAlpha = o; g.fillStyle = '#0b0b0f'; g.fillRect(-MX, -MX, VW + 2 * MX, MX + w); g.fillRect(-MX, VH - w, VW + 2 * MX, MX + w); }); },
  };
  V.cortesombra = {   // el trazo de la katana: media tinta negra y media blanca, para que se vea sobre las dos
    a(z, t, f) { const g = ctx, L = z.len + 40, o = 1 - sua((f - .25) / .75), k = sal(t / .06), h = z.v ? 26 : -26; g.rotate(z.a); const c = curva(-30, 0, L * .5, h, (L) * k, 0, 14); cinta(c, u => 30 * o * sin(PI * u) ** .8 + 1, '#0b0b0f'); cinta(c, u => 17 * o * sin(PI * u) ** .8 + .6, '#ffffff'); cinta(c, u => 4 * o * sin(PI * u), '#0b0b0f'); vuelan(9, z.seed, t, .4, 260, (i, x, y, u) => { g.globalAlpha = 1 - u; g.fillStyle = i % 2 ? '#0b0b0f' : '#ffffff'; g.beginPath(); g.arc(L * .7 + x, y, 4.5 * (1 - u) * (.5 + sd(i)), 0, T); g.fill(); }, 0, .8); },
  };
  V.cortefinal = {   // la línea aparece, un latido de silencio y se abre en rojo (el único color)
    cola: .6, a(z, t) { const g = ctx, R = z.r * 1.9, q = t - .42; g.rotate(z.a); if (q < 0) { const k = sal(t / .12); cinta([-R * k, 0, 0, 0, R * k, 0], u => 5 * sin(PI * u) + .6, '#ffffff', '#0b0b0f', 1.6); return; } const f = q / .5; if (f >= 1) return; const o = 1 - f, a = 16 * sal(f); g.globalAlpha = sat(o * 2); cinta([-R, 0, -R * .4, -a, R * .4, -a, R, 0], u => 26 * o * sin(PI * u) + 1, '#d1122b'); cinta([-R, 0, 0, 0, R, 0], u => 15 * o * sin(PI * u) + 1, '#ffffff'); vuelan(16, z.seed, q, .5, 420, (i, x, y, u) => { g.fillStyle = i % 4 ? '#d1122b' : '#0b0b0f'; g.globalAlpha = 1 - u; g.beginPath(); g.ellipse(x * 1.3, y * .5, 6 * (1 - u) * (.5 + sd(i)), 3.5 * (1 - u), 0, 0, T); g.fill(); }); },
  };

  // ================================================================ Flash: Tiempo Flash (el mundo se para y tú corres)
  F.flashtime = () => {
    P.nuDado = new Map(); P.ktM = 100; for (const e of vivos(P.x, P.y, 1100)) { stun(e, 4.3 * (e.type === 'jefe' ? .4 : 1)); e.ktTS = game.t + 4.3; } estado('flashtime', 4.3); P.nuAlt = 4.4; zona('flashtime', P.x, P.y, 900, 4.6, { sigue: 1, mv: 1 }); sfx('charge'); sfx('jet'); tiembla(5);
  };
  J.flashtime = {
    n: 'Tiempo Flash',
    mueve(dt, mx, my) { const v = P.speed * 2.5; anda(mx * v * dt, my * v * dt); return true; },
    p(dt) { for (const e of vivos(P.x, P.y, P.r + 16)) { if ((P.nuDado.get(e) || 0) > game.t) continue; P.nuDado.set(e, game.t + .5); da(e, 60, { stun: max(.3, P.nuL - (game.t - P.nuT)) }); zona('fgolpe', e.x, e.y, e.r + 20, .4, { a: atan2(e.y - P.y, e.x - P.x) }); tiembla(3); sfx('puño'); } },
    fin() {   // vuelve el tiempo: los golpes llegan todos juntos y el rayo salta de uno a otro
      const L = [...P.nuDado.keys()].filter(e => !e.dead); P.nuDado = null; let x = P.x, y = P.y; L.sort((p, q) => hypot(p.x - x, p.y - y) - hypot(q.x - x, q.y - y)); L.forEach((e, i) => { const X = i ? L[i - 1].x : x, Y = i ? L[i - 1].y : y, a = atan2(e.y - Y, e.x - X), l = hypot(e.x - X, e.y - Y); luego(i * .035, () => { zona('fcadena', X, Y, 30, .4, { a, len: l }); if (!e.dead) { da(e, 60, { kb: 120, stun: .4 }, X, Y); if (P.evoUlt) da(e, 60); } }); });
      tiembla(14); game.flash = max(game.flash, .25); zona('truenoflash', P.x, P.y, 210, .6); sfx('boom'); sfx('zap');
    },
    estela(Q) {   // la estela: tres hebras de rayo por donde ha pasado (cada pantalla guarda su propio camino)
      const H = Q._fh = Q._fh && Q._fh.t0 === Q.nuT ? Q._fh : Object.assign([], { t0: Q.nuT }), u = H[H.length - 1], t = game.t; if (!u || hypot(Q.x - u.x, Q.y - u.y) > 13) H.push({ x: Q.x, y: Q.y, t }); while (H.length && (t - H[0].t > 1.5 || H.length > 110)) H.shift(); if (H.length < 3) return;
      const g = ctx, n = H.length, fq = floor(t * 16);
      const ghosts = [10, 20, 32]; for (const k of ghosts) { const p = H[n - 1 - k], s = H[n - k]; if (!p || !s) continue; const c = tenida('flash', '', 'sepia(1) saturate(9) hue-rotate(' + (k > 10 ? -12 : 4) + 'deg) brightness(1.15)'); g.save(); g.globalAlpha = .55 - k * .012; g.translate(p.x - Q.x, p.y - Q.y); g.rotate(atan2(s.y - p.y, s.x - p.x)); g.drawImage(c, -48, -48, 96, 96); g.restore(); }
      add(() => { for (let h = 0; h < (pocos() ? 2 : 4); h++) { const p = []; for (let i = 0; i < n; i += 2) { const q = H[i], v = H[min(n - 1, i + 1)], w = H[max(0, i - 1)], d = hypot(v.x - w.x, v.y - w.y) || 1, k = (sd(i * 1.7 + h * 31 + fq * (i > n - 14 ? 1 : 0)) - .5) * (h ? 26 : 9); p.push(q.x - Q.x - (v.y - w.y) / d * k, q.y - Q.y + (v.x - w.x) / d * k); } p.push(0, 0); cinta(p, z => (h ? 7 : 20) * z * z + .6, h ? '#ffb81c' : '#e8520c'); cinta(p, z => (h ? 3 : 7) * z + .4, h ? '#fff3b0' : '#ffd23e'); } });
    },
    chispas() { const t = game.t; for (let i = 0; i < 4; i++) { const a = i * 1.7 + floor(t * 13) * 2.3; chispazo(cos(a) * 9, sin(a) * 9, cos(a + .8) * 30, sin(a + .8) * 30, i * 9, 9, '#ffd23e', 1.4); } },
  };
  V.flashtime = {   // toda la pantalla: el mundo sin color y quieto, con motas y gotas colgadas en el aire
    a(z, t) {
      const o = min(sua(t / .25), sua((z.life - t) / .3)); plena(z, g => {
        cubre(g, '#808080', .85 * o, 'saturation'); cubre(g, '#7f93d8', .34 * o, 'multiply'); const n = pocos() ? 18 : 46, gx = VW + 120, gy = VH + 120;
        for (let i = 0; i < n; i++) { const X = ((sd(i) * 4000 - cam.x * (.9 + .4 * sd(i * 3))) % gx + gx) % gx - 60, Y = ((sd(i * 7) * 4000 - cam.y * (.9 + .4 * sd(i * 3))) % gy + gy) % gy - 60, s = 1.4 + 2.4 * sd(i * 5); g.globalAlpha = o * (.35 + .4 * sd(i * 9)); g.fillStyle = '#dfe8ff'; g.beginPath(); g.ellipse(X, Y, s * .6, s * 1.5, .3, 0, T); g.fill(); }
      });
      F.enColor(z, 'flashtime', Q => { J.flashtime.estela(Q); }, () => J.flashtime.chispas());
    },
  };
  V.fgolpe = { a(z, t, f) { const o = 1 - f; luz(0, 0, z.r * 2, '255,190,40', o); estrella(z.r * 1.3 * sal(t / .05) * (.35 + .65 * o), z.r * .3 * o, 7, '#ffcf2e', '#5c2300', 2, z.seed); estrella(z.r * .7 * o, z.r * .2 * o, 7, '#ffffff', null, 0, z.seed + .3); for (let i = 0; i < 3; i++) { const a = z.a + (i - 1) * .9; ctx.globalAlpha = o; chispazo(0, 0, cos(a) * z.r * 2.2, sin(a) * z.r * 2.2, z.seed + i, 11, '#ffd23e', 1.9); } } };
  V.fcadena = { a(z, t, f) { ctx.globalAlpha = 1 - f; const X = cos(z.a) * z.len, Y = sin(z.a) * z.len; for (let i = 0; i < 3; i++) chispazo(0, 0, X, Y, z.seed + i * 11, i ? 22 : 10, i ? '#ffa51c' : '#ffe27a', i ? 1.6 : 3.4); ctx.translate(X, Y); luz(0, 0, 60, '255,200,60', 1 - f); chispas(10, z.seed, t, .4, 380, '#ffe27a', z.a, 1.2); } };
  V.truenoflash = { s(z, t, f) { grietas(z.r * .6, z.seed, 1 - f, '#ffd23e', .8 * (1 - f)); polvo(z.r, z.seed, t, z.life, '#cbb994'); }, a(z, t, f) { luz(0, 0, z.r * 1.2, '255,205,70', (1 - f) * .9); ctx.globalAlpha = 1 - f; const k = sal(t / .15); for (let i = 0; i < 9; i++) { const a = T * i / 9 + sd(z.seed + i) * .5; chispazo(cos(a) * 14, sin(a) * 14, cos(a) * z.r * k, sin(a) * z.r * k, z.seed + i, 20, i % 2 ? '#ffd23e' : '#ff8a1c', 2.6 * (1 - f) + .5); } } };

  // ================================================================ Loki, Dios de las Historias: las ramas del tiempo
  // Una rama del Telar: madera de luz verde que se bifurca, con hebras que corren por dentro. p = [puntos], crece de 0 a 1.
  const ramas = new Map();
  function rama(L, s, w) {   // { tronco, hijas:[{u, p}] } en el eje x
    const k = L + '|' + s % 37 + '|' + w; let r = ramas.get(k); if (r) return r; if (ramas.size > 90) ramas.clear();
    const p = [], N = 14; let y = 0, d = (sd(s) - .5) * .5; for (let i = 0; i <= N; i++) { p.push(L * i / N, y); d += (sd(s + i * 3.1) - .5) * .5 - y / L * 1.4; y += d * L / N * .55; }
    const h = []; for (let i = 0; i < 6; i++) { const u = .16 + i * .135, j = floor(u * N), x0 = p[j * 2], y0 = p[j * 2 + 1], q = i % 2 ? 1 : -1, l = L * (.3 - .16 * u) * (.75 + .5 * sd(s + i * 5)), a = q * (.55 + .4 * sd(s + i * 7)); h.push({ u, p: curva(x0, y0, x0 + cos(a * .5) * l * .6, y0 + sin(a * 1.5) * l * .5, x0 + cos(a) * l, y0 + sin(a) * l, 7), e: [cos(a - q * .5) * l * .4, sin(a - q * .5) * l * .4] }); }
    ramas.set(k, r = { p, h }); return r;
  }
  function corta(p, u) { const n = p.length / 2 - 1, m = n * sat(u), i = floor(m), f = m - i, q = p.slice(0, (i + 1) * 2); if (f > .01 && i < n) q.push(p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * f, p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * f); if (q.length < 4) q.push(q[0] + .1, q[1]); return q; }
  function hoja(x, y, a, r, c) { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * .8, r * 1.3, 0); g.quadraticCurveTo(0, r * .8, -r, 0); g.fill(); g.restore(); }
  function pintaRama(R, k, w, t, s, vivo) {
    const g = ctx, T0 = corta(R.p, k), hs = R.h.filter(h => k > h.u).map(h => [h, corta(h.p, (k - h.u) * 4)]), grosor = u => w * (1.1 - .85 * u) + 1.4, capa = (e, c) => { for (const [h, p] of hs) cinta(p, u => (w * .5 * (1 - h.u) + 2) * (1 - .8 * u) + e, c); cinta(T0, u => grosor(u * k) + e, c); };
    capa(4.6, '#04220f'); capa(0, '#0d7a37'); capa(-w * .42, '#35d873');
    add(() => { const q = g.globalAlpha; g.globalAlpha = q * vivo; for (let j = 0; j < 3; j++) { const p = []; for (let i = 0; i < T0.length; i += 2) p.push(T0[i], T0[i + 1] + sin(i * .55 + j * 2.1 - t * 7) * grosor(i / R.p.length * 1) * .34); trazo(p, 1.7, j ? '#9dffc0' : '#ffffff', .75); } const n = R.p.length / 2 - 1; for (let j = 0; j < 4; j++) { const u = (t * .7 + j / 4) % 1; if (u > k) continue; const i = min(n - 1, floor(u * n)), f = u * n - i; luz(R.p[i * 2] + (R.p[i * 2 + 2] - R.p[i * 2]) * f, R.p[i * 2 + 1] + (R.p[i * 2 + 3] - R.p[i * 2 + 1]) * f, w * 1.1 + 7, '180,255,205', .8); } g.globalAlpha = q; });
    for (const [h, p] of hs) { const m = p.length, c = sat((k - h.u) * 4 - .6) * 2.5; if (c <= 0) continue; const x = p[m - 2], y = p[m - 1], a = atan2(y - p[m - 3], x - p[m - 4]), z = 1 + .12 * sin(t * 5 + h.u * 30), b = min(1, c); for (const e of [-.75, .75, 0]) hoja(x + cos(a + e) * 6 * b, y + sin(a + e) * 6 * b, a + e, 5.4 * b * z, e ? '#5af08d' : '#e6ffee'); }
  }
  F.ramaTiempo = () => { const m = rayAncho(P.x, P.y, P.angle, 450, 40); zona('ramatiempo', P.x, P.y, 52, 5, { a: P.angle, len: max(120, m) }); sfx('magic'); sfx('whoosh'); };
  V.ramatiempo = {
    p(z, dt) { if (!ritmo(z, dt, .25)) return; const L = z.len * sua(z.t / .5); for (const e of vivos(z.x + cos(z.a) * L / 2, z.y + sin(z.a) * L / 2, L / 2 + 60)) { const dx = e.x - z.x, dy = e.y - z.y, u = dx * cos(z.a) + dy * sin(z.a), v = abs(-dx * sin(z.a) + dy * cos(z.a)); if (u > -20 && u < L + e.r && v < 52 + e.r) da(e, 7.5 * (P.evoAb ? 1.5 : 1), { slow: .7 }); } },
    s(z, t) { const g = ctx, k = sua(t / .55), o = sat((z.life - t) / .5); g.rotate(z.a); g.globalAlpha = o; sombra(z.len * k * .5, 9, z.len * k * .52, 15, .34); luz(z.len * k * .5, 0, z.len * .5, '40,200,95', .22); pintaRama(rama(round8(z.len), z.seed, 17), k * (.35 + .65 * sat((z.life - t) / .5)), 17, t, z.seed, 1); },
    a(z, t) { if (pocos()) return; const g = ctx; g.rotate(z.a); for (let i = 0; i < 7; i++) { const u = (t * .5 + sd(z.seed + i)) % 1, x = z.len * sd(z.seed + i * 3) * sua(t / .55), y = (sd(z.seed + i * 5) - .5) * 80; g.globalAlpha = sin(u * PI) * .9 * sat((z.life - t) * 2); hoja(x + sin(t * 2 + i) * 8, y - u * 26, t * 2 + i, 3, i % 2 ? '#9dffc0' : '#ffe58a'); } },
  };
  const round8 = x => Math.round(x / 8) * 8;
  // ataque: tres hebras que salen de las manos, se enroscan y brotan donde pegan (receta «hebras» de rayos.js)
  F.hebras = (L, w, t, o, s) => { const g = ctx, n = 16; for (let j = 0; j < 3; j++) { const p = [], ph = j * T / 3 - t * 17; for (let i = 0; i <= n; i++) { const u = i / n; p.push(L * u, sin(u * 9 + ph) * w * 1.15 * sin(PI * min(1, u * 1.25 + .06)) + (sd(s + j * 9 + i + floor(t * 20)) - .5) * 3); } cinta(p, u => (w * .95 * (1 - .45 * u) + 2.4) * o, '#04220f'); cinta(p, u => w * .95 * (1 - .45 * u) * o, j === 1 ? '#c9ffdb' : '#2fd36c'); if (j !== 1) cinta(p, u => w * .32 * o, '#eafff0'); } g.save(); g.translate(L, 0); luz(0, 0, 30, '90,240,140', o); for (let i = 0; i < 5; i++) { const a = PI + (i - 2) * .62, l = (16 + 8 * sd(s + i)) * o; cinta(curva(0, 0, -cos(a) * -l * .5, sin(a) * l * .8, cos(a) * l, sin(a) * l, 5), u => 4.5 * (1 - u) + .8, '#2fd36c', '#04220f', 1); hoja(cos(a) * l, sin(a) * l, a, 3.2, '#d6ffe4'); } g.restore(); };
  // Podar: la línea del tiempo del enemigo aparece, se corta y arde en naranja (la vara de la AVT)
  F.podar = () => { const e = NV.strong(P.x, P.y, 1, 480)[0]; if (!e) { P.secCd = 1; return; } stun(e, 2.3); zona('podar', e.x, e.y, e.r + 14, 1.15, { a: -.35 + Math.random() * .7 }, e); luego(.3, () => { if (e.dead) return; da(e, 140, { stun: 2 }); tiembla(7); sfx('slash'); }); sfx('magic'); };
  V.podar = {
    cola: .7, a(z, t) {
      const g = ctx, R = 190, q = t - .3; g.rotate(z.a); if (q < 0) { const k = sal(t / .2); g.globalAlpha = k; F.linea(-R * k, R * k, t, 0); return; } const f = q / .85, o = 1 - f, d = 34 * sal(f * 1.3); for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.translate(d, 0); g.rotate(f * .35); g.globalAlpha = sat(o * 1.6); F.linea(6 + 150 * sua(f * 1.2 - .2), R, t, 1); g.restore(); }
      if (q < .16) { g.save(); g.rotate(PI / 2); cinta([-R * .55, 0, 0, 0, R * .55, 0], u => 11 * sin(PI * u) * (1 - q / .16) + .5, '#fff3dc', '#ff7a14', 2); g.restore(); } luz(0, 0, z.r * 2.4, '255,130,30', o);
      vuelan(pocos() ? 10 : 22, z.seed, q, .85, 210, (i, x, y, u) => { const s = 5 * (1 - u) * (.6 + sd(i)); g.globalAlpha = 1 - u; g.fillStyle = i % 3 ? '#ff8a1c' : '#ffe0a0'; g.fillRect(x - s / 2, y - s / 2 - u * 20, s, s); });
    },
  };
  F.linea = (x0, x1, t, rota) => { const p = [], n = 12; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push(x, sin(x * .05 + t * 6) * 5); } cinta(p, () => 9, '#04220f'); cinta(p, () => 5.4, '#2fd36c'); cinta(p, () => 1.8, '#eafff0'); if (rota) { luz(p[0], p[1], 26, '255,130,30', 1); cinta([p[0], p[1], p[2], p[3], p[4], p[5]], u => 7 * (1 - u) + .5, '#ff8a1c'); } };
  // Sostener el Telar: Yggdrasil visto desde arriba, con el trono en el centro
  F.telar = () => { P.nvThrone = 7; P.armor += 4; zona('telar', P.x, P.y, 640, 7.5); luego(7, () => { P.armor -= 4; P.nvThrone = 0; for (const e of vivos(P.x, P.y, 640)) da(e, P.evoUlt ? 220 : 60, { stun: 2 }); game.flash = max(game.flash, .25); tiembla(12); sfx('boom'); }); NV.say('Por todos nosotros.', '#bbf7d0', 22); sfx('magic'); sfx('dark'); };
  const NR = 9;
  V.telar = {
    p(z, dt) { if (z.t > 7 || !ritmo(z, dt, .25)) return; for (const e of vivos(z.x, z.y, z.r)) da(e, 10, { slow: .6 }); },
    s(z, t) {
      const g = ctx, k = sua(t / 1.1), o = sat((z.life - t) / .45), v = t > 7 ? 1 + 2.5 * (1 - sat((t - 7) / .5)) : 1; g.globalAlpha = o; luz(0, 0, z.r * .95 * k, '20,120,60', .5); g.globalAlpha = o;
      for (let i = 0; i < NR; i++) { const L = 470 + 130 * sd(z.seed + i); g.save(); g.rotate(T * i / NR + .15 * sd(z.seed + i * 3)); g.translate(26, 0); pintaRama(rama(round8(L), z.seed + i * 4, 26), k, 26, t + i * .3, z.seed + i, min(1, .7 * v)); g.restore(); }
      // el trono: dosel de raíces, respaldo dorado con los cuernos
      const u = sal(t / .5); g.save(); g.rotate(z.a - PI / 2); g.scale(u, u); sombra(4, 6, 46, 42, .45); for (let i = 0; i < 12; i++) { const a = T * i / 12; cinta(curva(cos(a) * 14, sin(a) * 14, cos(a + .5) * 34, sin(a + .5) * 34, cos(a + .25) * 44, sin(a + .25) * 44, 6), q => 12 * (1 - q * .6), '#0a5a2a', '#04220f', 1.6); }
      g.fillStyle = '#0c2f1b'; g.strokeStyle = '#04120a'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-23, -26, 46, 46, 9); g.fill(); g.stroke(); g.fillStyle = '#d9a72e'; g.beginPath(); g.moveTo(-27, -20); g.quadraticCurveTo(0, -38, 27, -20); g.lineTo(23, -13); g.quadraticCurveTo(0, -27, -23, -13); g.closePath(); g.fill(); g.stroke(); for (const s of [-1, 1]) { cinta(curva(s * 20, -20, s * 44, -28, s * 34, -56, 8), q => 9 * (1 - q) + 1, '#f2c84b', '#4a3006', 1.6); g.fillStyle = '#d9a72e'; g.beginPath(); g.roundRect(s * 25 - 5, -12, 10, 28, 4); g.fill(); g.stroke(); } g.restore();
    },
    a(z, t) {   // hebras que él sujeta: de sus manos a los enemigos
      const g = ctx, o = min(sat(t / .6), sat((7.2 - t) * 4)); if (o > 0) { let n = 0; for (const e of enemies) { if (e.dead || hypot(e.x - z.x, e.y - z.y) > z.r || ++n > (pocos() ? 5 : 12)) continue; const x = e.x - z.x, y = e.y - z.y, d = hypot(x, y) || 1, h = (n % 2 ? 1 : -1) * min(60, d * .22) * (1 + .3 * sin(t * 2 + n)); const c = curva(0, 0, x / 2 - y / d * h, y / 2 + x / d * h, x, y, 12); g.globalAlpha = o; cinta(c, u => 5.5 * (1 - .4 * u), '#04220f'); cinta(c, u => 3.2 * (1 - .4 * u), '#35d873'); cinta(c, u => 1.1, '#eafff0'); const u = (t * 1.1 + n * .13) % 1, i = floor(u * 12) * 2; luz(c[i], c[i + 1], 14, '190,255,210', .9 * o); } }
      if (t > 7) { const q = (t - 7) / .5, R = z.r * sal(q); g.globalAlpha = 1 - q; luz(0, 0, 160, '190,255,210', 1 - q); for (let i = 0; i < 36; i++) { const a = T * i / 36 + sd(i) * .1; cinta([cos(a) * R * .7, sin(a) * R * .7, cos(a) * R * .9, sin(a) * R * .9, cos(a) * R, sin(a) * R], u => 13 * (1 - q) * u + .5, i % 3 ? '#5af08d' : '#ffffff'); } }
    },
  };

  // ================================================================ David Martínez: el Sandevistan se apodera de toda la pantalla
  // El mundo se queda quieto y teñido de verde; David sigue a todo color y va dejando copias suyas de todos los colores. En la Sobrecarga, todo se vuelve rojo.
  const ARCO = ['#37f5ff', '#2bffb0', '#8dff3a', '#fff23a', '#ffa22e', '#ff4d5e', '#ff3fc0', '#a45bff'], ROJOS = ['#ffe14a', '#ff9a2e', '#ff5a2e', '#ff2e4a', '#ff2e8c', '#e02eff', '#8a2eff', '#5a2eff'], planas = new Map();
  function plana(Q, c) {   // silueta de un color, con un poco del dibujo debajo; mirando a la derecha
    const k = (Q.skin || '') + c; let v = planas.get(k); if (v) return v; v = document.createElement('canvas'); v.width = v.height = 240; const g = v.getContext('2d'); g.translate(120, 120); g.scale(2.5, 2.5);
    withCtx(g, () => drawAvatar(Q.c, 0, 0, 0, { t: 1, scale: 1, noShadow: true, moving: true })); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .68; g.fillStyle = c; g.fillRect(0, 0, 240, 240); planas.set(k, v); return v;
  }
  let trama = null;
  V.sandevistan = {
    p(z) { z.life = z.t + max(0, P.sande || 0) + .35; },
    a(z, t) {
      const Q = z.o || players[z.oi], loco = !!(Q && Q.fury > 0), o = min(sua(t / .22), sua((z.life - t) / .35)), q = floor(t * 12), corte = (t < .3 || z.life - t < .4) ? 1 : loco && sd(q >> 1) > .82 ? .6 : 0;
      plena(z, g => {
        cubre(g, '#808080', .82 * o, 'saturation'); cubre(g, loco ? '#ff5a4a' : '#45e8a4', (loco ? .62 : .6) * o, 'multiply'); cubre(g, loco ? '#2a0008' : '#00281c', .8 * o, 'screen');
        if (!pocos()) { if (!trama) { const c = document.createElement('canvas'); c.width = 4; c.height = 6; const h = c.getContext('2d'); h.fillStyle = 'rgba(0,0,0,.5)'; h.fillRect(0, 0, 4, 2); trama = c; } g.globalAlpha = .16 * o; g.fillStyle = g.createPattern(trama, 'repeat'); g.fillRect(-MX, -MX, VW + 2 * MX, VH + 2 * MX); }
        g.globalCompositeOperation = 'lighter'; for (const [x, c] of [[0, loco ? '255,40,70' : '40,255,190'], [VW, loco ? '255,60,200' : '60,190,255']]) { g.globalAlpha = .5 * o; g.drawImage(rkGlowSpr(c), x - VW * .32, -VH * .25, VW * .64, VH * 1.5); }
        if (corte) for (let i = 0; i < 7; i++) { const y = VH * sd(q * 1.7 + i * 3.1), h = 3 + 22 * sd(q + i * 5.3) ** 3, w = VW * (.25 + .75 * sd(q * 2.3 + i)), x = (VW - w) * sd(q * 3.7 + i); g.globalAlpha = .5 * corte * o; g.fillStyle = (loco ? ROJOS : ARCO)[(q + i * 3) % 8]; g.fillRect(x, y, w, h); g.fillRect(x + 14, y + h + 3, w * .5, 1.6); }
      });
      if (!Q) return; const H = Q._sh = Q._sh && t >= Q._sh.t0 ? Q._sh : Object.assign([], { t0: 0, n: 0 }), u = H[H.length - 1]; H.t0 = t; if (!u || hypot(Q.x - u.x, Q.y - u.y) > 27) H.push({ x: Q.x, y: Q.y, a: Q.angle, t, n: H.n++ }); while (H.length && (t - H[0].t > .95 || H.length > 16)) H.shift();
      F.enColor(z, '', R => { const g = ctx; for (let i = 0; i < H.length; i++) { const h = H[i], f = (t - h.t) / .95; if (hypot(h.x - R.x, h.y - R.y) < 8) continue; g.save(); g.globalAlpha = o * (1 - f) ** .6 * .92; g.translate(h.x - R.x, h.y - R.y); g.rotate(h.a); g.drawImage(plana(R, (loco ? ROJOS : ARCO)[h.n % 8]), -48 * VIS_SCALE, -48 * VIS_SCALE, 96 * VIS_SCALE, 96 * VIS_SCALE); g.restore(); } });
    },
  };
  F.sande = () => { const z = zones.find(q => q.k === 'sandevistan' && q.o === P); if (z) return; zona('sandevistan', P.x, P.y, 900, 9, { sigue: 1, mv: 1 }); };
})();
