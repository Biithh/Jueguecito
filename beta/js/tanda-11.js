'use strict';
// =============================================================== personajes nuevos dibujados aquí (beta)
// Mabel (su ficha está en fichas-tanda8.js, junto a la de Dipper). Van los últimos para no mover a nadie de sitio.
(() => {
  const { V, J, zona, estado, vivos, da, cerca, luego, veces, tiembla, arrastra, anda, devuelve, luz, sombra, cinta, trazo, curva, chispazo, vuelan, chispas, polvo, grietas, estrella, letras, onoma, boom, lugar, pocos, sat, sua, sal, sd, T } = Nuevas;
  const { def, punto, ritmo, alcance, golpea, primeros, una, segmento, luna, frente, mancha, charco, barre, clava, hoja, pinta, add, plena, cubre, camina, quieto, aura, estalla } = Variantes;
  const { N, rgb, grande, suena, sinDaño, entra, bala, factor, tajo, pega, puño, embiste, choca, atrae, blanco, dice, px, mias, recto, rueda, disco, elip, caja, zanja, ficha, fogata, monta, caza, muerde, dispara, cura, comeBalas, asusta, veloz, ojo, coche, dif } = TA, { llamas, objetivo } = VA2;
  const { heal, aimAt, form, inF, leap, hop } = KT, { sin, cos, PI, min, max, hypot, atan2, floor, abs, round, sqrt, random } = Math;
  const mez = (a, b, u) => a + (b - a) * u, vida = n => () => { P.maxHp += n; P.hp += n; }, masD = () => { P.wDmg *= 1.15; }, masR = () => { P.rateMult *= 1.15; }, masA = () => { P.armor += 2; };
  const cosas = (k, n, s, fn) => { const R = Math.random() * T; for (let i = 0; i < n; i++) fn(i, R + T * i / n); };
  const equipo = (R, fn) => { for (const Q of players) if (!Q.dead && hypot(Q.x - P.x, Q.y - P.y) < R) withPlayer(Q, fn); };

  // ============================================================== MABEL
  const ARCO = ['#ff5a7a', '#ff9a3a', '#ffe14a', '#5ad87a', '#4ab8ff', '#a878ff'];
  const purpurina = (n, seed, t, vida0, v, k) => vuelan(n, seed, t, vida0, v, (i, x, y, u, a) => lugar(x, y, a + t * 11, (1 - u) * (k || 1), () => { const c = ARCO[i % 6]; if (i % 3) caja(-4, -2.4, 8, 4.8, 1.4, c, N, 1); else rueda([[0, -6], [1.7, -1.9], [6, -1.9], [2.6, .8], [3.8, 5], [0, 2.4], [-3.8, 5], [-2.6, .8], [-6, -1.9], [-1.7, -1.9]], '#ffe14a', N, 1.1); }));
  // estallido alegre: cuñas de colores que salen del centro y se vacían por dentro
  const destello = (R, f, seed) => { if (f > .6) return; const u = f / .6, a0 = sal(u * 1.6), n = 14; luz(0, 0, R * .8, '255,190,225', .55 * (1 - u)); for (let i = 0; i < n; i++) { const a = T * (i + .5 * sd(seed + i)) / n, r1 = R * (.62 + .38 * sd(seed + i * 5)) * a0, r0 = r1 * (.25 + .72 * u), w = (i % 2 ? .1 : .15) * (1 - u); rueda([[cos(a) * r0, sin(a) * r0], [cos(a - w) * r1 * .82, sin(a - w) * r1 * .82], [cos(a) * r1, sin(a) * r1], [cos(a + w) * r1 * .82, sin(a + w) * r1 * .82]], i % 2 ? '#fff' : ARCO[i % 6], N, 1.5); } };
  // cuerda del gancho desde la mano hasta un punto fijo (para tirar de ella)
  V.mpcuerda = { p(z) { [z.x, z.y] = punto(24, 28); z.a = atan2(z.ty - z.y, z.tx - z.x); z.len = hypot(z.tx - z.x, z.ty - z.y); }, a(z, t, f) { const L = z.len; ctx.rotate(z.a); trazo([0, 0, L, 0], 4.6, N); trazo([0, 0, L, 0], 2.2, '#c9b08a'); lugar(L, 0, 0, 1.15, () => { for (const s of [-1, 0, 1]) cinta(curva(-2, 0, 13, s * 11, 3, s * 14, 6), u => 6 * (1 - .75 * u), '#c3cfdd', N, 1.8); caja(-9, -3.4, 12, 6.8, 2, '#ff7ab8', N, 1.8); }); } };
  V.mptrae = { p(z, dt) { const e = z._e; if (!e || e.dead || grande(e)) return; const dx = P.x - e.x, dy = P.y - e.y, d = hypot(dx, dy) || 1; if (d > 62) arrastra(e, dx / d * 520 * dt, dy / d * 520 * dt); z.len = d - 20; z.a = P.angle; }, a(z, t, f) { V.pngancho.a(z, t, .3); } };
  V.mpfiesta = { a(z, t, f) { destello(z.r, f, z.seed); ctx.globalAlpha = sat((1 - f) * 3); purpurina(pocos() ? 9 : 18, z.seed, t, z.life, z.r * 3.6, 1.25); } };
  // peluches gigantes: osito, gato y dinosaurio (0, 1, 2)
  const PEL = [['#c98a54', '#f0cda0'], ['#8a78d8', '#ded4ff'], ['#5ac08a', '#d4f6c8']];
  const peluche = n => hoja('mppel' + n, 130, 130, g => {
    g.translate(65, 65); const [c, l] = PEL[n]; for (const s of [-1, 1]) { elip(s * 30, 24, 13, 17, c, N, 3, s * -.5); elip(s * 31, 28, 7, 9, l); elip(s * 34, -4, 11, 15, c, N, 3, s * .7); }
    if (n === 2) for (let i = 0; i < 4; i++) rueda([[-9 + i * 6, -44 + abs(i - 1.5) * 3], [-6 + i * 6, -55 + abs(i - 1.5) * 4], [-3 + i * 6, -44 + abs(i - 1.5) * 3]], '#ffb03a', N, 2.4);
    elip(0, 16, 31, 28, c, N, 3.4); elip(0, 20, 19, 18, l); for (const s of [-1, 1]) { if (n === 0) { disco(s * 22, -38, 11, c, N, 3); disco(s * 22, -38, 5.4, l); } if (n === 1) { rueda([[s * 10, -40], [s * 28, -56], [s * 30, -30]], c, N, 3); rueda([[s * 16, -40], [s * 25, -48], [s * 26, -34]], '#ffb4d2'); } }
    elip(0, -18, 33, 28, c, N, 3.4); elip(-10, -32, 12, 6, 'rgba(255,255,255,.28)', null, 0, -.4); elip(0, -8, 15, 11, l, N, 2); elip(0, -13, 4.6, 3.4, N); trazo([-5, -5, 0, -3, 5, -5], 2, N);
    disco(-14, -21, 5, N); disco(-15.6, -22.6, 1.8, '#fff'); trazo([10, -25, 18, -17], 2.6, N); trazo([18, -25, 10, -17], 2.6, N); for (const s of [-1, 1]) elip(s * 21, -10, 5, 3, '#ff9fb4'); rueda([[-2, 10], [-15, 3], [-15, 17]], '#ff5a8a', N, 2.2); rueda([[2, 10], [15, 3], [15, 17]], '#ff5a8a', N, 2.2); disco(0, 10, 4.4, '#ffb4d2', N, 2); trazo([16, 24, 24, 30], 2, N); trazo([22, 23, 18, 31], 1.6, N);
  });
  V.mppel = {
    fin(z) { zona('mpplof', z.x, z.y, z.r, .7, { n: z.n }); for (const e of vivos(z.x, z.y, z.r)) da(e, z.v, { kb: 45, stun: .45 }, z.x, z.y); tiembla(6); sfx('mpplof'); },
    s(z, t, f) { sombra(0, 4, 48 * f, 34 * f, .5); ctx.globalAlpha = .5 * f; luna(z.r * .9, t * 3, t * 3 + 4.6, 5, '#ff8ac0'); }, a(z, t, f) { const h = 420 * (1 - f * f); ctx.translate(0, -h); ctx.rotate(.5 * sin(z.seed * 9) * (1 - f)); ctx.scale(1.05, 1.05 + .16 * f); ctx.drawImage(peluche(z.n % 3), -65, -78, 130, 130); }
  };
  V.mpplof = { s(z, t, f) { ctx.globalAlpha = 1 - f; polvo(z.r, z.seed, t, z.life, '#ffd8ea'); }, a(z, t, f) { const k = f < .5 ? 1 - .34 * sin(PI * min(1, f * 4)) * (1 - f) : 1; ctx.save(); ctx.globalAlpha = sat((1 - f) * 4); ctx.scale(1.05 * (2 - k), 1.05 * k); ctx.drawImage(peluche(z.n % 3), -65, -78, 130, 130); ctx.restore(); purpurina(pocos() ? 5 : 9, z.seed, t, z.life, 330); } };
  // la burbuja de colores: suelo de remolino pintado una vez y cúpula irisada por el borde
  const remolino = () => hoja('mpsuelo', 520, 520, g => { g.translate(260, 260); for (let i = 0; i < 18; i++) { const a = T * i / 18; g.fillStyle = ARCO[i % 6]; g.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14, b = a + u * 1.5; g.lineTo(cos(b) * 250 * u, sin(b) * 250 * u); } for (let j = 14; j >= 0; j--) { const u = j / 14, b = a + T / 18 + u * 1.5; g.lineTo(cos(b) * 250 * u, sin(b) * 250 * u); } g.fill(); } g.globalCompositeOperation = 'destination-in'; const q = g.createRadialGradient(0, 0, 40, 0, 0, 252); q.addColorStop(0, 'rgba(0,0,0,.1)'); q.addColorStop(.7, 'rgba(0,0,0,.36)'); q.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = q; g.fillRect(-260, -260, 520, 520); g.globalCompositeOperation = 'source-over'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.strokeStyle = ARCO[i]; g.beginPath(); g.arc(0, 0, 254 - i * 6, 0, T); g.stroke(); } });
  V.mpburbuja = {
    p(z, dt) {
      cura(z, dt, 9, z.r); z.tick -= dt; z.g = (z.g ?? .1) - dt; const R = z.r, M = vivos(z.x, z.y, R);
      if (z.g <= 0) { z.g = .5; for (const e of M) da(e, 14, { slow: .8, kb: 0 }, z.x, z.y); }
      if (z.tick <= 0 && z.t > .5) { z.tick = P.evoUlt ? .46 : .62; const e = M.length ? M[floor(random() * M.length)] : null, a = random() * T, d = R * .7 * sqrt(random()), x = e ? e.x : z.x + cos(a) * d, y = e ? e.y : z.y + sin(a) * d; z.n = (z.n || 0) + 1; zona('mppel', x, y, 100, .42, { n: z.n % 3, v: 150 }); }
    }, fin(z) { zona('mpfiesta', z.x, z.y, z.r * 1.1, .9); sfx('mppop'); },
    s(z, t) { const k = entra(z, t, .4, .35), R = z.r * k; ctx.save(); ctx.globalAlpha = .5 * k; ctx.rotate(t * .25); ctx.drawImage(remolino(), -R, -R, R * 2, R * 2); ctx.restore(); },
    a(z, t) { const k = entra(z, t, .4, .35), R = z.r * k; ctx.globalAlpha = .5 * k; add(() => { ctx.lineCap = 'round'; for (const [q, a, b, w, c] of [[.86, -2.6, -1.7, .05, '#fff'], [.86, -1.5, -1.36, .05, '#fff'], [.8, .5, 1, .03, '#ffc4e4']]) { ctx.strokeStyle = c; ctx.lineWidth = R * w; ctx.beginPath(); ctx.arc(0, 0, R * q, a, b); ctx.stroke(); } }); for (let i = 0; i < (pocos() ? 7 : 16); i++) { const u = (t * .5 + sd(z.seed + i)) % 1, a = i * 2.4, d = R * .9 * sqrt(sd(i + z.seed * 3)); ctx.globalAlpha = k * sin(PI * u); lugar(cos(a) * d + 8 * sin(t * 3 + i), sin(a) * d - 60 * u, t * 3 + i, 1, () => { const c = ARCO[i % 6]; if (i % 2) caja(-3.6, -2.2, 7.2, 4.4, 1.2, c, N, .9); else rueda([[0, -6], [1.7, -1.9], [6, -1.9], [2.6, .8], [3.8, 5], [0, 2.4], [-3.8, 5], [-2.6, .8], [-6, -1.9], [-1.7, -1.9]], '#ffe14a', N, 1); }); } }
  };
  suena('mpvuela', a => { noiseBurst(a, .07, .16, 'bandpass', 2300); tone(a, 'square', 300, 1200, .22, .05, 0, 2800); }); suena('mppatada', a => { noiseBurst(a, .14, .2, 'lowpass', 800); [784, 988, 1175].forEach((f, i) => tone(a, 'triangle', f, f, .12, .05, .03 + i * .05)); }); suena('mpplof', a => { noiseBurst(a, .13, .17, 'lowpass', 520); tone(a, 'sine', 190, 80, .16, .13); tone(a, 'square', 1400, 1900, .08, .03, .03, 3000); }); suena('mppop', a => { noiseBurst(a, .08, .16, 'highpass', 1800); [1318, 1046, 784, 523].forEach((f, i) => tone(a, 'triangle', f, f, .16, .05, i * .05)); }); suena('mpburbuja', a => { [523, 659, 784, 1046, 1318].forEach((f, i) => { tone(a, 'triangle', f, f, .3, .06, i * .09); tone(a, 'square', f / 2, f / 2, .2, .025, i * .09, 1600); }); });
  // se engancha y va por la cuerda; patada al llegar
  function engancha(p, otra) {
    const x = p.x, y = p.y; zona('mpcuerda', P.x, P.y, 10, .5, { mv: 1, tx: x, ty: y, len: hypot(x - P.x, y - P.y), a: atan2(y - P.y, x - P.x) }); sfx('mpvuela');
    luego(.1, () => leap(p.r ? p : 380, () => { zona('mpfiesta', P.x, P.y, 105, .7); for (const e of vivos(P.x, P.y, 105)) da(e, 135, { kb: 60, stun: .7 }); tiembla(6); sfx('mppatada'); if (otra) { const e = cerca(6, 430).find(q => hypot(q.x - P.x, q.y - P.y) > 90); if (e) engancha(e); } }, { t: .3, h: 34 }));
  }
  def({
    id: 'mabel', name: 'Mabel', role: 'dano', rare: 'legendario', color: '#ff6aa0', body: '#f34369', hp: 140, speed: 244, dmg: 26, rate: 2.15, range: 360, weapon: 'Gancho', sound: 'pngancho',
    desc: 'Mabel Pines, la melliza de Dipper: jerséis hechos a mano, purpurina y su <b>gancho</b>, que atraviesa a dos enemigos. Cada tres disparos <b>engancha a uno y se lo trae</b>, entre confeti.',
    bar: () => [((P.mpN || 0) % 3) / 3, '#ff9ac8', 'Gancho'],
    atk() {
      if (P.nuK || !ritmo(.3)) return false; const n = P.mpN = (P.mpN || 0) + 1, a = P.angle, [x, y] = punto(24, 28), tira = n % 3 === 0, [L, len] = primeros(x, y, a, 350 * (P.reachMult || 1), tira ? 20 : 13, tira ? 1 : 2 + (P.pierce || 0));
      if (tira && L.length) { const e = L[0]; da(e, P.c.dmg * 1.15, { kb: 0, stun: .4 }); const z = zona('mptrae', x, y, 12, .3, { a, len, sigue: 1 }); z._e = e; zona('mpfiesta', e.x, e.y, 70, .6); for (const o of vivos(e.x, e.y, 70)) if (o !== e) da(o, P.c.dmg * 1.15, { kb: 10 }, e.x, e.y); } else { zona('pngancho', x, y, 12, .3, { a, len }); for (const e of L) da(e, P.c.dmg, { kb: 12 }); }
      sfx('pngancho'); return true;
    },
    ab: ['¡Gancho!', 7.5, 'Se engancha a donde apuntas y vuela por la cuerda. Al llegar, patada con confeti: 135 y aturde a los de alrededor.', () => { const m = aimAt(380), e = cerca(1, 70, m.x, m.y)[0]; engancha(e || m, P.evoAb); }],
    sec: ['¡Corre, Bellota!', 9, 'Su jabato corre 6 s dando botes de enemigo en enemigo: 68 cada vez, y <b>cura 9 por segundo</b> a quien tenga cerca.', () => { zona('pnpato', P.x, P.y, 30, 6, { mv: 1, a: P.angle }); sfx('pnpato'); }],
    ult: ['Burbuja de los mil colores', 'Una <b>burbuja de purpurina</b> de 9 s donde apuntas (260 al abrirse): caen <b>peluches gigantes</b> de 150, los enemigos van más despacio y tu equipo se cura 9 por segundo.', () => { const m = aimAt(300), x = m.x, y = m.y; zona('mpburbuja', x, y, 235, 9.4); luego(.35, () => { for (const e of vivos(x, y, 235)) da(e, 260, { stun: .9, kb: 0 }, x, y); zona('mpfiesta', x, y, 235, .9); tiembla(12); }); sfx('mpburbuja'); }],
    abEvo: ['Doble enganche', 'Al caer se engancha otra vez al enemigo más cercano.'], ultEvo: ['Tormenta de peluches', 'Los peluches caen un 35 % más deprisa.'],
    perks: [['mpP', 'Purpurina en todo', '+15 % de daño.', 2, masD], ['mpR', '¡Gancho, gancho!', '+15 % de cadencia.', 2, masR], ['mpH', 'Jersey de punto', '+25 de vida.', 2, vida(25)]],
    leg: ['Bellota siempre viene', 'Cada 7 s el jabato sale solo durante 4 s.', () => { P.mpL = true; }], tick(dt) { if (P.mpL && !P.dead && !game.lobby) { P._mpO = (P._mpO || 0) - dt; if (P._mpO <= 0) { P._mpO = 7; zona('pnpato', P.x, P.y, 30, 4, { mv: 1, a: P.angle }); } } }, anims: ['vab', 'vul', 'vce'],
  });
  AIX.mabel.iconos = ['orbit', 'heart', 'star'];
})();
