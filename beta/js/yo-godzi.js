'use strict';
// =============================================================== El Creador · «A lomos de mini Godzilla» (garras), rehecha el 26-12-2026 (beta)
// Sale pequeñito de una grieta azul, crece a tres tirones, le saltas a la nuca y mandas tú: pisotones que dejan huella, coletazo de vuelta entera,
// las placas se encienden de la punta de la cola a la nuca y suelta el aliento hacia donde apuntas; acaba con una descarga y vuelve a su tamaño.
// El muñeco es Godzi (fichas-godzi.js). Lo que se mueve solo (cola, giro del cuerpo) es estado de cada pantalla (Q._gz); los daños, del anfitrión.
AIX.yo.godzi = pega => {
  const N_ = Nuevas, { V, J, zona, vivos, luego, tiembla, luz, sombra, cinta, chispas, polvo, grietas, sat, sua, sal, sd, T, estado, anda, pocos } = N_, { N, rueda, dice, suena } = TA, { sin, cos, PI, min, max, hypot, atan2, floor, abs } = Math, TL = Alientos.taller, { pon, rafaga, anillo, llama } = Remates;
  const AT = ['#0a2a86', '#1470f2', '#3cc6ff', '#cdf8ff', '#ffffff'], AZ = '60,170,255', K = .92, PI2 = PI * 2;
  const con = (q, fn) => { const g = ctx; g.save(); g.globalAlpha *= sat(q); fn(); g.restore(); }, cubre = (c, al) => { if (al <= .004) return; const g = ctx; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= al; g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
  const mata = (x, y, r, d, kb) => { for (const e of vivos(x, y, r)) pega(e, d, kb, x, y); }, alLado = (z, e) => (e.x - z.x) * cos(z.a) + (e.y - z.y) * sin(z.a), aLoAncho = (z, e) => abs((e.y - z.y) * cos(z.a) - (e.x - z.x) * sin(z.a));
  // tiempos: crece · anda · coletazo · carga · aliento · descarga · encoge
  const S0 = 1.25, COLA = 2.15, CARGA = 2.85, SOPLA = 3.5, CALLA = 6, NOVA = 6.15, BAJA = 6.95, DUR = 8.05, PASO = .5, BOCA = 128;
  const TIR = [.42, .7, .98], CR = [.24, .42, .66, 1], muelle = u => 1 + sin(u * 9) * .22 * (1 - u) ** 2 * (u < 1 ? 1 : 0);   // cada tirón se pasa un poco y vuelve
  function talla(t) { let i = 0; while (i < 3 && t >= TIR[i]) i++; let k = CR[i] * (i ? muelle(sat((t - TIR[i - 1]) / .4)) : sal(t / .22)); if (t > BAJA) { const u = (t - BAJA) / .14; k = [1, .7, .45, .24][min(3, floor(u))] * muelle(sat(u % 1 * .5 + (u > 3 ? (t - BAJA - .42) / .4 : 0))); } return k * K; }
  const anda_ = t => (t > S0 && t < CARGA ? 1 : t >= SOPLA && t < CALLA ? .42 : 0), pequeño = t => (t < TIR[0] ? 1 : t > BAJA + .42 ? 1 : 0);
  const giro = t => { const u = sat((t - COLA) / .62); return PI2 * u * u * (3 - 2 * u); };

  J.yogod = {
    mueve(dt, mx, my, t) { const v = 112 * anda_(t), n = hypot(mx, my); if (v && n > .1) anda(mx / n * v * dt, my / n * v * dt); else if (v > 60) anda(cos(P.angle) * v * .6 * dt, sin(P.angle) * v * .6 * dt); },
    p(dt, t) {
      const n = floor((t - S0) / PASO); if (anda_(t) && !(t > COLA - .1 && t < COLA + .55) && n !== P.yoPi) { P.yoPi = n; const s = n % 2 ? 1 : -1, c = cos(P.angle), q = sin(P.angle), x = P.x + c * 14 - q * 60 * s, y = P.y + q * 14 + c * 60 * s; zona('yopisa', x, y, 78, 1.7, { a: P.angle, n: s }); mata(x, y, 112, 60, 26); tiembla(9); sfx('stomp'); sfx('yogpaso'); }
      if (t > COLA + .3 && P.yoCo !== 1) { P.yoCo = 1; mata(P.x, P.y, 250, 40, 95); tiembla(13); }
    },
    fin() { P.nuAlt = max(P.nuAlt || 0, .5); if (P.evoUlt) KT.heal(40); },
    cuerpo(Q, t, f, a) { monta(Q, t, a); }
  };

  // ------------------------------------------------------------------ el muñeco en marcha
  const cerca = (a, b) => { let d = (a - b) % PI2; if (d > PI) d -= PI2; if (d < -PI) d += PI2; return d; };
  function monta(Q, t, a) {
    const g = ctx, k = talla(t), an = anda_(t), sop = t >= SOPLA && t < CALLA, car = sat((t - CARGA) / (SOPLA - CARGA)) * (t < CALLA ? 1 : 0), nova = sat((t - NOVA + .15) / .15) * sat((NOVA + .55 - t) / .2), now = game.t; let s = Q._gz;
    if (!s || now - s.t > .25 || now < s.t || t < s.u - .5) s = Q._gz = { t: now, u: t, ta: a, C: null }; const dt = now - s.t; s.t = now; s.u = t;
    let d = cerca(a, s.ta); s.ta += d * min(1, dt * (sop ? 2.2 : 4.5)); d = cerca(a, s.ta); if (abs(d) > .95) { s.ta = a - .95 * Math.sign(d); d = .95 * Math.sign(d); }
    // al principio y al final, el pequeñín está delante de ti, no debajo
    const fuera = t < TIR[1] ? 62 * (1 - sal((t - TIR[0]) / .25)) : t > BAJA + .3 ? 64 * sal((t - BAJA - .3) / .2) : 0, salto = t < .4 ? 46 * sin(PI * sat(t / .34)) : t > DUR - .42 ? 40 * sin(PI * sat((t - DUR + .42) / .36)) : 0, meto = t > DUR - .2 ? sat((t - DUR + .2) / .16) : 0;
    const G = giro(t), at = s.ta + G, fase = (t - S0) / PASO, w = sin(PI * fase) * an, atras = -15 * sua(car) * (1 - .5 * sat((t - SOPLA) / .1)) * (t < CALLA ? 1 : 0) - (sop ? 3 * sin(t * 47) : 0);
    const ox = cos(a) * (fuera + atras * k), oy = sin(a) * (fuera + atras * k) - salto;
    // cola: cada eslabón persigue al anterior, así se queda atrás al girar y restalla en el coletazo
    const n = 13, lar = i => (19 - i * .6) * k, bx = Q.x + ox - cos(at) * 90 * k, by = Q.y + oy + salto - sin(at) * 90 * k;
    if (!s.C) { s.C = []; let x = bx, y = by; for (let i = 0; i <= n; i++) { s.C.push([x, y]); x -= cos(at + .05 * i) * lar(i); y -= sin(at + .05 * i) * lar(i); } }
    { const C = s.C; C[0][0] = bx; C[0][1] = by; let p = at + PI; for (let i = 1; i <= n; i++) { const q = atan2(C[i][1] - C[i - 1][1], C[i][0] - C[i - 1][0]), quiere = p + .1 * sin(now * (an ? 6.2 : 2.6) - i * .5) * (.35 + i * .09), r = q + cerca(quiere, q) * min(1, dt * (15 - i * .7)), m = p + max(-.42, min(.42, cerca(r, p))); C[i][0] = C[i - 1][0] + cos(m) * lar(i - 1); C[i][1] = C[i - 1][1] + sin(m) * lar(i - 1); p = m; } }
    const c = cos(-at), q = sin(-at), cola = s.C.map(([x, y]) => { const X = (x - Q.x - ox) / k, Y = (y - Q.y - oy - salto) / k; return [X * c - Y * q, X * q + Y * c]; });
    // pies: el que pisa se queda clavado en el suelo mientras el cuerpo avanza
    const pies = [0, 1].map(i => { const s = i ? 1 : -1; if (!an) return [i ? -20 : -2, s * 61, 0]; const u = ((fase + (i ? 0 : 1)) % 2 + 2) % 2, l = an > .6 ? 30 : 14; return u < 1 ? [6 + l * .5 - l * u, s * 61, 0] : [6 - l * .5 + l * sua(u - 1), s * 61, sin(PI * (u - 1))]; });
    const L = pequeño(t), boca = max(sop ? 1 : 0, nova, .3 * sat(car * 3) * (car < 1 ? 1 : 0), t < TIR[0] ? .7 * sin(PI * sat((t - .3) / .12)) : 0, t > BAJA + .6 && t < BAJA + .85 ? .8 : 0), lz = t < CALLA ? car * 1.02 : t < NOVA + .1 ? 1 : max(0, 1 - (t - NOVA - .1) / .4), D = 101 - 16 * sua(car) * (sop ? .35 : 1) + 8 * nova;
    const cc = t > COLA && t < COLA + .62 ? 0 : d; g.save();
    if (lz > .1) luz(ox, oy, 230 * k, AZ, .35 * lz); g.save(); g.translate(ox, oy + salto); g.rotate(at); g.scale(k, k); sombra(-6 - salto * .2, 9, 92 * (1 - meto), 62 * (1 - meto), .42); g.restore();
    g.translate(ox, oy); if (meto) { g.scale(1 - meto, 1 - meto); g.rotate(meto * 3); } g.rotate(at); g.translate(0, 3 * w * k); g.rotate(.035 * w); g.scale(k, k);
    Godzi.pinta({ t: now, cab: [cos(cc) * D + (sop ? 1.5 * sin(t * 61) : 0), sin(cc) * D, cc], boca, luz: lz, ojos: lz > .85 ? 1 : 0, brazos: max(sop ? 1 : 0, nova, sua(car) * .6), cola, pies, cuello: L }); g.restore();
    jinete(Q, t, a, k, at, ox, oy, w, sop, car, nova);
  }
  // El Creador: salta mientras crece, cae en la nuca, se agarra, señala al soltar el aliento y baja de un salto
  function jinete(Q, t, a, k, at, ox, oy, w, sop, car, nova) {
    const sube = sat((t - .62) / .66), baja = sat((t - BAJA - .02) / .46), en = t < .62 ? 0 : t < 1.28 ? sua(sube) : t < BAJA ? 1 : 1 - sua(baja), h = 105 * sin(PI * sube) * (sube < 1 ? 1 : 0) + 74 * sin(PI * baja) * (baja > 0 && baja < 1 ? 1 : 0), x = (ox + cos(at) * 31 * k) * en - sin(at) * 3 * w * k * en, y = (oy + sin(at) * 31 * k) * en + cos(at) * 3 * w * k * en;
    if (en < 1 || h > 1) sombra(x, y + 8, 15 * (1 - h / 260), 10 * (1 - h / 260), .4); const A = t > COLA && t < COLA + .62 ? at : a; TA.ficha('yo', x, y - h - 5 * en, A + (sube > 0 && sube < 1 ? PI2 * sua(sube) : 0), 1.2 + h * .0022, { arma: 2, brillo: max(.4 * en, car), golpe: 0, alien: 0, aire: 0, ab: sop || nova > .4 ? .55 + .05 * sin(t * 30) : 0 }, game.t);
  }

  // ------------------------------------------------------------------ zonas
  V.yogrieta = { s(z, t, f) { const k = sal(t * 4) * sat((z.life - t) * 3), g = ctx; luz(0, 0, 130 * k, AZ, .8); con(k, () => { grietas(86 * k, z.seed, 1, '#6fdcff', 1); g.save(); g.rotate(z.a); g.scale(1, .52); pon(anillo(AT.slice(1), 6, 42), 60 * k, t * 2, .9); g.fillStyle = '#04102e'; g.beginPath(); g.arc(0, 0, 36 * k, 0, T); g.fill(); luz(0, 0, 40 * k, AZ, 1); g.restore(); }); } };
  V.yocrece = { s(z, t, f) { polvo(z.r * 1.2, z.seed, t, .8, '#c9a878'); if (z.n === 3) grietas(z.r * 1.1 * sal(f * 4), z.seed, 1 - f * f, '#6fdcff', 1 - f); const q = 1 - f; luz(0, 0, z.r * 1.6, AZ, q); if (f < .7) pon(rafaga(AT, 4, .5, .16, 71), z.r * (.5 + .9 * sal(f * 2)), z.seed, (1 - f / .7) ** 1.2 * .9); }, a(z, t, f) { const q = 1 - f; Luces.onda(0, 0, z.r * (.5 + 1.1 * sal(f)), 14 * q + 1, '#8fdcff', q); } };
  // huella de tres dedos hundida en el suelo, con las grietas que se apagan
  V.yopisa = { s(z, t, f) { const g = ctx, q = 1 - f ** 3; if (!pocos() || t < .5) grietas(z.r * .9, z.seed, .8 * q, '#39b8ff', sat(1 - t * 2.4)); con(q * .85, () => { g.rotate(z.a); for (const [e, c] of [[1.12, 'rgba(255,240,210,.16)'], [1, 'rgba(8,10,20,.62)']]) { g.save(); g.scale(e * 1.15, e * 1.15); g.fillStyle = c; g.beginPath(); g.ellipse(-6, 0, 19, 13, 0, 0, T); g.fill(); for (const [y, r] of [[-12, -.34], [0, 0], [12, .34]]) { g.save(); g.translate(8, y); g.rotate(r); g.beginPath(); g.moveTo(-6, -6); g.lineTo(26, 0); g.lineTo(-6, 6); g.closePath(); g.fill(); g.restore(); } g.restore(); } }); polvo(z.r, z.seed, t, .6, '#c9a878'); if (t < .4) Luces.onda(0, 0, z.r * (.5 + 1.3 * sal(t / .4)), 10 * (1 - t / .4) + 1, '#e8dcc0', 1 - t / .4); } };
  // coletazo: la cola levanta un muro de polvo y aire que da la vuelta entera
  V.yocola = {
    s(z, t) { const u = sat(t / .62), g = ctx; if (u >= 1 && t > z.life) return; const A = z.a + PI + PI2 * u * u * (3 - 2 * u); con(sat((z.life - t) * 2.5), () => { for (let i = 0; i < 26; i++) { const v = i / 26, b = z.a + PI + PI2 * v; if (b > A) break; const e = sat((A - b) * .5), R = 205 + 45 * sd(i) + 30 * e; Volumen.pon('polvo', Volumen.humo('#5b4a38', '#a48a68', '#d8c19a'), min(.98, .06 + e * .62 + t * .12), cos(b) * R, sin(b) * R, 46 + 14 * sd(i * 3), i, .8); g.globalAlpha = 1; } }); },
    a(z, t) { const u = sat(t / .62), q = sat((.85 - t) / .25), A = z.a + PI + PI2 * u * u * (3 - 2 * u), L = min(2.2, A - z.a - PI); if (q <= 0) return; for (const [R, w, c, al] of [[226, 62, '#c9d6e2', .3], [240, 34, '#e4edf5', .5], [252, 15, '#ffffff', .8], [212, 12, '#ffffff', .45]]) { const p = []; for (let i = 0; i <= 26; i++) { const b = A - L * (1 - i / 26); p.push(cos(b) * R, sin(b) * R); } con(al * q, () => cinta(p, v => w * v ** 1.5 * (1 - .75 * sat((v - .9) * 10)), c)); } }
  };
  V.yocoge = { s(z, t) { const k = sat(t * 4) * sat((z.life - t) * 5); cubre('#020818', .42 * k); }, a(z, t, f) {
    const g = ctx, o = z.o || P, B = BOCA - 14; ctx.rotate(o.angle); luz(B, 0, 30 + 90 * f, AZ, f); for (let i = 0; i < (pocos() ? 12 : 26); i++) { const c = t * 2.4 + sd(i * 3), u = c % 1, a = i * 2.4 + floor(c), r = 210 * (1 - u) ** 1.4 + 8, b = a + .5 * (1 - u), R = r + 46 * (1 - u); cinta([B + cos(b) * R, sin(b) * R, B + cos(a + .12) * (r + 12), sin(a + .12) * (r + 12), B + cos(a) * r, sin(a) * r], v => (2 + 5 * u) * v, i % 3 ? '#2f97ff' : '#e0fbff'); }
    pon(rafaga(AT, 4, .8, 0, 41), 12 + 26 * f + 3 * sin(t * 50), t * 9, sat(f * 2), B, 0); luz(B, 0, 30 * f, '255,255,255', f); ctx.rotate(-o.angle); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 90 + 130 * sd(i * 5), u = sat(t * 1.6 - sd(i) * .4), h = 34 * u * (1 + .2 * sin(t * 9 + i)) * sat((z.life - t) * 7), s = 3 + 5 * sd(i * 7), x = cos(a) * r, y = sin(a) * r * .9; g.globalAlpha = .4 * u; g.fillStyle = '#05060f'; g.beginPath(); g.ellipse(x, y, s, s * .6, 0, 0, T); g.fill(); g.globalAlpha = u; g.save(); g.translate(x, y - h); g.rotate(i + t * 2); rueda([0, 1, 2, 3, 4].map(j => [cos(j * 1.257) * s * (.8 + .4 * sd(i + j)), sin(j * 1.257) * s]), i % 2 ? '#8b7f70' : '#6d655c', N, 1.6); g.restore(); } g.globalAlpha = 1;
  } };
  const plasma = () => (losa(0), losa(1), plas()), plas = () => TL.tira('yoB', AT, (x, y) => { const { fb, es } = TL, m = abs(y), q = fb(x * 9 - m * 2.6, y * 2 + 3, 9, 71), e = .56 + .44 * es(.28, .74, q), u = m / e; return [1.02 - u * .86 + (fb(x * 15, y * 3 + 7, 15, 75) - .5) * .7, 1 - es(.84, 1, u)]; }), abre = x => .2 + .8 * sal(x / 190);
  V.yogran = {
    p(z, dt) {
      if (P.nuK !== 'yogod') { z.life = z.t; return; } z.a = P.angle; z.x = P.x + cos(z.a) * BOCA; z.y = P.y + sin(z.a) * BOCA; z.len = max(30, min(900 * min(1, z.t / .22 + .05), rayAncho(P.x, P.y, z.a, 900 + BOCA, 40) - BOCA)); tiembla(6.5); z.tick -= dt;
      if (z.tick <= 0) { z.tick += .12; for (const e of vivos(z.x + cos(z.a) * z.len / 2, z.y + sin(z.a) * z.len / 2, z.len / 2 + 90)) { const u = alLado(z, e); if (u > -20 && u < z.len + e.r && aLoAncho(z, e) < 58 + e.r) { pega(e, 42, 14, z.x, z.y); if (!e.dead) zona('yoquema', e.x, e.y, 26, .3); } } }
      if (z.t - (z.bt || 0) > .17) { z.bt = z.t; z.g = (z.g || 0) + 1; const u = z.len * (.25 + .75 * sd(z.g * 3.1 + z.seed)), s = (sd(z.g * 7) - .5) * 90; zona('yobum', z.x + cos(z.a) * u - sin(z.a) * s, z.y + sin(z.a) * u + cos(z.a) * s, 46 + 34 * sd(z.g * 5), .7); if (z.g % 3 === 0) sfx('yobum'); }
    },
    s(z, t) { const q = min(1, t * 6, (z.life - t) * 5); cubre('#020818', .3 * q); if (z.len < 60) return; ctx.rotate(z.a); ctx.globalAlpha = q; TL.losas(z.len, 50, 5, t, '#4a4238', '#a08d70', pocos() ? 8 : 18); },
    a(z, t) {
      const g = ctx, q = min(1, t * 9, (z.life - t) * 7), w = 62 * q * (1 + .06 * sin(t * 40)), c = plasma(), L = z.len, late = x => abre(x) * (1 + .2 * max(0, sin(x * .013 - t * 19)) ** 4), poco = pocos(); g.rotate(z.a);
      con(.5 * q, () => TL.corre(c, L, w * 1.6, 620, 1, late, 5));
      // aros de aire que el chorro empuja: por detrás la mitad oscura, por delante la clara
      const aros = m => { for (let i = 0; i < (poco ? 3 : 6); i++) { const u = (t * 1.35 + i / 6) % 1, x = L * u, r = w * (1.25 + .75 * u) * late(x), A = sat(u * 7) * sat((1 - u) * 5) * q; if (x > L - 12) continue; const p = []; for (let j = 0; j <= 12; j++) { const b = (m ? -PI / 2 : PI / 2) + PI * j / 12; p.push(x + cos(b) * r * .3, sin(b) * r); } con(A * (m ? .95 : .6), () => cinta(p, v => 2 + 9 * sin(PI * v), m ? '#c9f6ff' : '#0f49c8')); } };
      aros(0); TL.corre(c, L, w * 1.18, 900, .9, late, 5); TL.corre(c, L, w, 1500, 1, late, 5); if (!poco) TL.corre(c, L, w * .6, 2300, .95, late, 7);
      const e = []; for (let x = 0; x <= L; x += 24) e.push(x, 5 * sin(x * .03 - t * 34) * sat(x / 80)); if (e.length > 4) { cinta(e, u => w * .5 * late(u * L), '#d6f8ff'); cinta(e, u => w * .3 * late(u * L), '#fff'); }
      // dos hebras que se enroscan alrededor y un rayo suelto de vez en cuando
      for (const m of [0, PI]) { const p = [], F = 1.25; for (let x = 0; x <= L; x += 16) p.push(x, sin(x * .026 - t * 26 + m) * w * F * late(x)); if (p.length > 4) con(.85, () => cinta(p, u => 5 * q * (.5 + .5 * cos(u * L * .026 - t * 26 + m)) + .6, '#9fe9ff')); }
      if (!poco) for (let i = 0; i < 3; i++) { const v = floor(t * 14) + i * 31, x0 = L * sd(v), s = i % 2 ? 1 : -1, p = [x0, s * w * .8]; for (let j = 1; j < 6; j++) p.push(x0 + j * 17, s * (w * .8 + 9 * j + 26 * (sd(v + j * 5) - .4))); if (x0 + 90 < L) cinta(p, u => 5 * (1 - u) + .5, '#e8fcff'); }
      aros(1); luz(8, 0, 60 * q, '200,240,255', 1); pon(rafaga(AT, 4, .8, 0, 41), 31 * q + 3 * sin(t * 60), t * 11, .85, 8, 0); for (let i = 0; i < 8; i++) { const v = t * 3.4 + sd(i), u = v % 1, m = floor(v) * 9 + i, b = (sd(m) - .5) * 2.6; llama(AT, m, .1 + .85 * u, 8 + cos(b) * 70 * u, sin(b) * 74 * u, 15 * (1 - .4 * u), b, 1 - u * u, 2.2); }
      TL.golpe(L, w * 2.5, AT.slice(1), '70,180,255', t, poco ? 5 : 12);
    }
  };
  // quemadura: una sola mancha continua con todo lo que ha barrido el chorro, al rojo donde acaba de pasar y negra por detrás.
  // Cada pantalla apunta por dónde va (Q._gq) mirando la zona del aliento; las tiras se funden en un único relleno por edad, así no quedan rayas
  // suelo reventado: placas de roca (rejilla torcida que casa por los bordes) con plasma en las grietas, o ya frío
  const losa = viva => { const f = losa[viva] || (losa[viva] = {}); if (f.p) return f.p; const S = 252, n = 7, u = S / n, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = S; g.fillStyle = viva ? '#1c6cf0' : '#08090f'; g.fillRect(0, 0, S, S);
    const m = i => (i % n + n) % n, V2 = (i, j) => [i * u + (sd(m(i) * 7 + m(j) * 31) - .5) * u * .85, j * u + (sd(m(i) * 13 + m(j) * 17 + 5) - .5) * u * .85];
    for (let i = -1; i <= n; i++) for (let j = -1; j <= n; j++) { const q = [V2(i, j), V2(i + 1, j), V2(i + 1, j + 1), V2(i, j + 1)], cx = q.reduce((a, b) => a + b[0], 0) / 4, cy = q.reduce((a, b) => a + b[1], 0) / 4, h = sd(m(i) * 5 + m(j) * 11 + 2); if (viva && h > .86) { g.fillStyle = '#7fd8ff'; g.beginPath(); q.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); }
      for (const [k, d, col] of [[.93, 0, viva ? '#0a1f5c' : '#05060b'], [.8, 0, ['#191b26', '#212330', '#15161f'][floor(h * 3)]], [.62, -2.2, ['#2a2d3b', '#343745', '#232530'][floor(h * 3)]]]) { g.fillStyle = col; g.beginPath(); q.forEach(([x, y]) => g.lineTo(cx + (x - cx) * k + d, cy + (y - cy) * k + d)); g.closePath(); g.fill(); } }
    return f.p = ctx.createPattern(c, 'repeat'); };
  const CAPAS = [[9, 66, 'rgba(10,10,16,.34)', 0], [9, 52, 0, .9], [1.9, 50, 1, .45], [1.15, 46, 1, .8], [.3, 34, 'rgba(47,140,255,.5)', 1], [.2, 12, '#d6f8ff', 1]];
  V.yozanja = { s(z, t, f) {
    const Q = z.o || P, g = ctx, now = game.t, b = zones.find(q => q.k === 'yogran' && (q.o || P) === Q); let H = Q._gq; if (!H || H.z > t + .3) H = Q._gq = { z: t, l: [] }; H.z = t; const l = H.l;
    if (b && b.len > 60 && b.t < b.life - .06) { const u = l[l.length - 1], d = u ? cerca(b.a, u.a) : 0, n = u ? min(12, Math.ceil(abs(d) / .03)) : 1; if (!u || n > 0 && abs(d) > .012 || now - u.t > .12) for (let i = 1; i <= max(1, n); i++) { const k = i / max(1, n); l.push({ x: u ? u.x + (b.x - u.x) * k : b.x, y: u ? u.y + (b.y - u.y) * k : b.y, a: u ? u.a + d * k : b.a, L: b.len, t: now, m: l.length }); } if (l.length > 170) l.splice(0, l.length - 170); }
    if (!l.length) return; const q = min(1, (1 - f) * 4), N2 = pocos() ? 5 : 9; g.save(); g.translate(-z.x, -z.y); g.globalAlpha *= q; const q0 = g.globalAlpha;
    CAPAS.forEach(([edad, w, c, al], k) => { g.beginPath(); let hay = 0, ult = null; for (const h of l) { const e = now - h.t; if (e > edad || k === 5 && h !== l[l.length - 1]) continue; if (ult && h !== l[l.length - 1] && abs(cerca(h.a, ult.a)) < .028 && hypot(h.x - ult.x, h.y - ult.y) < 7) continue; ult = h; hay = 1; const W = w / 2 * (k > 4 ? 1 - e / edad : 1), c1 = cos(h.a), s1 = sin(h.a), L = h.L - k * 9; for (let m = 0; m < 2; m++) for (let i = 0; i <= N2; i++) { const v = m ? 1 - i / N2 : i / N2, o = (m ? 1 : -1) * W * (.74 + .5 * sd(floor(v * N2 + .5) * 7 + h.m * 3 + m + k)) * min(1, v * 5 + .25) * min(1, (1 - v) * 8 + .15); g.lineTo(h.x + c1 * L * v - s1 * o, h.y + s1 * L * v + c1 * o); if (!i && !m) { g.moveTo(h.x - s1 * o, h.y + c1 * o); } } g.closePath(); } if (hay) { g.globalAlpha = q0 * (al || 1); g.fillStyle = typeof c === 'number' ? losa(c) : c; g.fill('nonzero'); } });
    g.globalAlpha = q0; for (let i = 0; i < (pocos() ? 4 : 9); i++) { const h = l[floor(l.length * sd(i * 5 + floor(t * .7 + sd(i))))], u = (t * .7 + sd(i)) % 1, v = .1 + .8 * sd(i * 3); luz(h.x + cos(h.a) * h.L * v, h.y + sin(h.a) * h.L * v - 40 * u, 14 + 26 * u, '170,186,206', .4 * sin(PI * u)); } g.restore();
  } };
  V.yobum = { s(z, t, f) { polvo(z.r * .8, z.seed, t, z.life, '#a99474'); }, a(z, t, f) { const q = 1 - f, R = z.r, k = sal(f * 2.2); luz(0, 0, R * 2.1, AZ, q); pon(rafaga(AT, 4, .5, .1, 53), R * (.4 + .8 * k), z.seed, q ** 1.1); if (f < .5) pon(rafaga(AT.slice(2), 3, -.5, 0, 42), R * (.3 + .4 * k), 2 - z.seed, 1 - f * 2); for (let i = 0; i < (pocos() ? 3 : 6); i++) { const a = z.seed + i * 1.05 + .5 * sd(i), u = sat(f * (1.1 + .5 * sd(i * 3))), d = R * (.4 + 1.3 * u), h = 40 * sin(PI * u), w = 3 + 4 * sd(i * 7 + z.seed); if (u >= 1) continue; ctx.save(); ctx.translate(cos(a) * d, sin(a) * d - h); ctx.rotate(i + t * 9); rueda([0, 1, 2, 3, 4].map(m => [cos(m * 1.257) * w * (.8 + .4 * sd(i + m)), sin(m * 1.257) * w]), i % 2 ? '#8b7f70' : '#6d655c', N, 1.6); ctx.restore(); } chispas(7, z.seed, t, z.life, 360, '#9fe4ff', 0, 3); } };
  V.yoquema = { a(z, t, f) { con(1 - f, () => luz(0, 0, 60, '90,190,255', 1)); chispas(6, z.seed, t, z.life, 380, '#9fe4ff', 0, 3); } };
  // descarga: lo que le queda en las placas sale de golpe en todas direcciones
  V.yonova = {
    s(z, t, f) { const q = 1 - f, R = z.r; grietas(R * .85 * sal(f * 4), z.seed, q, '#6fdcff', q); luz(0, 0, R * 1.5 * sal(f * 2), AZ, q); pon(rafaga(AT, 4, .8, .12, 65), R * (.35 + .85 * sal(f * 1.7)), z.seed, q ** 1.2); pon(rafaga(AT.slice(1), 5, -.7, .3, 53), R * (.3 + .62 * sal(f * 2)), 1 + f, q ** 1.5); },
    a(z, t, f) { const q = 1 - f, R = z.r, F = R * 1.2 * sal(f * 1.35); cubre('#bfeaff', .4 * sat(1 - t / .11)); pon(anillo(AT.slice(1), 6, 62), F, 1, q); Luces.onda(0, 0, min(455, F * 1.08), 22 * q + 1, '#cdf8ff', q);
      pon(Remates.corona(AT.slice(1), 5, 2.4, 11), F * 1.04, z.seed + f, q ** .8); pon(Remates.corona(AT.slice(1), 5, 2.6, 61), F * .93, 2 - f, .7 * q); chispas(26, z.seed, t, z.life, 640, '#bff0ff'); }
  };
  V.yogvaho = { a(z, t) { const g = ctx, n = pocos() ? 9 : 20; for (let i = 0; i < n; i++) { const a = i * 2.4 + z.seed, u = sat((t - .045 * (i % 6)) / (z.life * (.6 + .4 * sd(i)))), r = z.r * (.12 + .75 * sal(u) * (.5 + .5 * sd(i * 3))); if (u <= 0 || u >= 1) continue; const x = cos(a) * r, y = sin(a) * r - 70 * u, R = 20 + 34 * sal(u) * (.6 + .5 * sd(i * 7)); luz(x, y, R * 1.5, '190,206,226', .6 * (1 - u) ** 1.2); luz(x - R * .2, y - R * .25, R * .8, '236,244,255', .55 * (1 - u) ** 1.4); } } };
  V.yogaro = { a(z, t, f) { const p = [], d = 20 + 46 * sal(f), r = 7 + 15 * sal(f); ctx.rotate(z.a); for (let i = 0; i <= 20; i++) p.push(d + cos(i * T / 20) * r * .55, sin(i * T / 20) * r); con(1 - f * f, () => { cinta(p, () => 9 * (1 - f) + 2, '#8fa2bd'); cinta(p, () => 5 * (1 - f) + 1, '#eef6ff'); }); } };

  function lomos() {
    P.yoPi = -1; P.yoCo = 0; P.nuAlt = max(P.nuAlt || 0, 1.3); estado('yogod', DUR); if (!P.yoCu) { P.yoCu = 1; P.cuero += .5; } const a = P.angle, x = P.x + cos(a) * 62, y = P.y + sin(a) * 62; zona('yogrieta', x, y, 80, 1.1, { a }); sfx('yogpio');
    const si = fn => () => { if (P.nuK === 'yogod') fn(); }; TIR.forEach((t, i) => luego(t, si(() => { zona('yocrece', P.x, P.y, [70, 110, 170][i], .6, { n: i + 1 }); tiembla([5, 8, 15][i]); sfx('yogcrece' + i); if (i === 2) { sfx('explosion'); mata(P.x, P.y, 170, 80, 60); dice('¡Sube!', '#9fe4ff', 20); } })));
    luego(COLA, si(() => { zona('yocola', P.x, P.y, 250, 1.15, { a: P.angle, sigue: 1 }); sfx('yogcola'); }));
    luego(CARGA, si(() => { zona('yocoge', P.x, P.y, 60, SOPLA - CARGA + .06, { sigue: 1 }); sfx('yoaliento'); })); luego(SOPLA, si(() => { zona('yozanja', P.x, P.y, 40, CALLA - SOPLA + 2.2, { sigue: 1 }); zona('yogran', P.x, P.y, 60, CALLA - SOPLA, { mv: 1, len: 20 }); sfx('yorugido'); }));
    luego(NOVA, si(() => { zona('yonova', P.x, P.y, 300, 1.1); mata(P.x, P.y, 300, 70, 90); tiembla(16); sfx('explosion'); sfx('yogrugido'); })); luego(BAJA, si(() => { zona('yogvaho', P.x, P.y, 150, 1); sfx('yogvapor'); })); luego(BAJA + .66, si(() => { zona('yogaro', P.x + cos(P.angle) * 64, P.y + sin(P.angle) * 64, 20, .6, { a: P.angle }); sfx('yogpio'); })); luego(DUR - .5, si(() => zona('yogrieta', P.x + cos(P.angle) * 64, P.y + sin(P.angle) * 64, 60, .8, { a: P.angle })));
  }
  suena('yorugido', a => { tone(a, 'sawtooth', 150, 92, 2.5, .09, 0, 900); tone(a, 'sine', 66, 44, 2.6, .22); noiseBurst(a, 2.6, .24, 'bandpass', 900); noiseBurst(a, 2.4, .1, 'highpass', 3000, .1); });
  suena('yogrugido', a => { for (const [f, g, v] of [[210, 96, .1], [318, 150, .06], [105, 52, .12]]) { tone(a, 'sawtooth', f, f * 1.25, .16, v, 0, 1500, .02); tone(a, 'sawtooth', f * 1.25, g, .85, v, .15, 1200); } noiseBurst(a, .9, .12, 'bandpass', 700, .04); });
  suena('yogpaso', a => { tone(a, 'sine', 78, 30, .34, .34); noiseBurst(a, .2, .12, 'lowpass', 420); }); suena('yogcola', a => { noiseBurst(a, .55, .26, 'bandpass', 420, 0, .16); noiseBurst(a, .3, .16, 'bandpass', 1500, .2, .1); tone(a, 'sine', 120, 44, .5, .2, .22); });
  [0, 1, 2].forEach(i => suena('yogcrece' + i, a => { tone(a, 'square', 150 + i * 70, 330 + i * 150, .16, .06, 0, 1800); tone(a, 'sine', 90 - i * 14, 40, .4 + i * .1, .18 + .06 * i); })); suena('yogpio', a => { tone(a, 'sawtooth', 620, 880, .09, .05, 0, 2600); tone(a, 'sawtooth', 860, 430, .24, .06, .08, 2400); });
  suena('yobum', a => { tone(a, 'sine', 110, 36, .35, .16); noiseBurst(a, .3, .12, 'lowpass', 900); }); suena('yogvapor', a => { noiseBurst(a, 1, .14, 'highpass', 2200, 0, .05); tone(a, 'sine', 300, 120, .5, .04); });
  return { lomos, plasma };
};
