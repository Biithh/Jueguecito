'use strict';
// Técnicas nuevas, 8.ª tanda: Hollow Knight (Señor de las Sombras), Deku, Finn, Desdentao en modo Alfa, Mob al 100 % y la bomba del Lich.
// Las que llaman los kits están en Nuevas.F; el motor (zonas V, estados J) es nuevas.js.
(() => {
  const { V, J, S, zona, estado, vivos, da, luego, tiembla, pose, luz, sombra, trazo, cinta, curva, chispazo, vuelan, chispas, polvo, grietas, letras, estrella, lugar, pocos, sat, sua, sal, sd, T } = Nuevas;
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor, ceil } = Math, F = Nuevas.F, { plena, cubre, add } = F, E = 1.2;   // E: escala de las fichas
  const dueno = z => z.o || players[z.oi];
  // media luna: canto de fuera en R, de a0 a a1; gr = grosor hacia dentro
  const luna = (R, a0, a1, gr, c) => { const g = ctx, n = 16; g.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; g.lineTo(cos(a) * R, sin(a) * R); } for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, r = R - gr * sin(PI * u) ** .8; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fillStyle = c; g.fill(); };
  const hoja = (x, y, a, s, c, o) => { const g = ctx; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .62, s, 0); g.quadraticCurveTo(0, s * .62, -s, 0); g.fillStyle = c; g.fill(); if (o) { g.strokeStyle = o; g.lineWidth = 1; g.stroke(); } g.restore(); };
  const adelante = z => ctx.rotate(z - PI / 2);   // el eje y pasa a ser hacia delante, como en las fichas

  // ================================================================ Finn: la espada de hierba le envuelve y brota de su mano
  V.hierba = {
    s(z, t) { const k = sua(t / .5) * sat((z.life - t) / .3); ctx.globalAlpha *= k; for (let i = 0; i < (pocos() ? 10 : 22); i++) { const a = T * sd(i * 3.1), d = 20 + 62 * sd(i * 7.7), h = (6 + 8 * sd(i)) * k, x = cos(a) * d, y = sin(a) * d, w = sin(t * 7 + i) * 2.5; for (const j of [-1, 0, 1]) cinta(curva(x, y, x + j * 2, y - h * .5, x + j * 4 + w, y - h, 4), u => 3 * (1 - u) + .3, j ? '#23783a' : '#3fae4c'); } },
    a(z, t) {
      const Q = dueno(z), g = ctx, mx = 15, my = -17, cre = sua(t / .52), traga = sua((t - .6) / .26), n = 30; g.rotate(Q ? Q.angle : z.a);
      luz(0, 0, 78, '80,235,110', .55 * sat(t / .2) * sat((z.life - t) / .3));
      if (traga < 1) for (let i = 0; i < 4; i++) {   // cuatro tallos: salen de la mano, dan vueltas al cuerpo y vuelven a ella
        const dir = i % 2 ? 1 : -1, p = [], U = cre * (1 - traga), vueltas = 1.1 + .28 * i;
        for (let j = 0; j <= n; j++) { const u = j / n * U, a = -.85 + dir * u * vueltas * T, r = 21 + 8 * sin(u * 9 + i * 1.7 + t * 5) + 4 * i * u, q = sua(u * 7); p.push(mx + (cos(a) * r - mx) * q, my + (sin(a) * r - my) * q); }
        cinta(p, u => 6.6 * (1 - .75 * u) + .5, i % 2 ? '#2f9e44' : '#46bd4e', '#0d3a17', 2.2); cinta(p, u => 2.2 * (1 - u) + .2, '#b2f59a');
        for (let j = 4; j < n; j += 4) { const x = p[j * 2], y = p[j * 2 + 1], a = atan2(p[j * 2 + 1] - p[j * 2 - 1], p[j * 2] - p[j * 2 - 2]) + (j % 8 ? .95 : -.95); hoja(x + cos(a) * 6, y + sin(a) * 6, a, 6.5, '#5bd957', '#0d3a17'); }
      }
      const b = t - .7; if (b > 0) { if (b < .16) { luz(mx + 14, my, 90, '190,255,170', 1 - b / .16); g.fillStyle = '#f2ffe2'; lugar(mx + 4, my, b * 9, 1 - b * 4, () => estrella(30, 6, 4, '#f2ffe2')); } vuelan(pocos() ? 9 : 20, z.seed, b, .75, 330, (i, x, y, u, a) => { g.globalAlpha = 1 - u * u; hoja(x, y, a + b * 9 + i, 7.5 * (1 - .4 * u), i % 3 ? '#4fc94f' : '#9cec7c', '#0d3a17'); g.globalAlpha = 1; }); }
    },
  };
  // cuánto ha brotado ya la hoja (0 → pasa un poco de 1 → 1)
  F.brote = Q => { const s = Q._av?.grass, e = s ? game.t - s.t0 : 9; if (e < .62) return 0; const u = sat((e - .62) / .26); return u + sin(u * PI) * .28; };
  F.hierba = () => { P.grass = 8; zona('hierba', P.x, P.y, 60, 1.35, { sigue: 1, mv: 1, a: P.angle }); tiembla(5); sfx('magic'); luego(.7, () => { sfx('sword'); tiembla(6); }); };
  // el tajo que sale volando: una media luna de hierba con briznas que se quedan atrás (roja con la espada demoníaca)
  AIB.avcorte = {
    draw(b, x, y, a) {
      const g = ctx, roja = b.color === '#ef4444', [o, m, c, w] = roja ? ['#3d0610', '#b81a2c', '#ff5a4a', '#ffe3d2'] : ['#0d3a17', '#2f9e44', '#69e05f', '#f0ffdc'], R = b.r * 1.35, t = game.t, k = 1 + .05 * sin(t * 40);
      g.save(); g.translate(x, y); g.rotate(a); luz(-4, 0, R * 1.9, roja ? '255,80,60' : '90,240,110', .55);
      for (let i = -3; i <= 3; i++) { const yy = i * R * .27, l = R * (1.5 - .22 * abs(i)) * (.8 + .3 * sin(t * 23 + i * 2)); cinta([-R * .1 - abs(i) * R * .1, yy, -l * .55, yy + sin(t * 17 + i) * 3, -l, yy + sin(t * 17 + i + 1) * 6], u => R * .2 * (1 - u) + .3, i % 2 ? m : o); }
      g.translate(-R * .82, 0); g.scale(k, k); luna(R * 1.3, -1.12, 1.12, R * .74, o); luna(R * 1.24, -1.04, 1.04, R * .56, m); luna(R * 1.21, -.95, .95, R * .34, c); luna(R * 1.19, -.8, .8, R * .13, w);
      if (!roja) for (let i = 0; i < 5; i++) { const q = -.8 + i * .4, r = R * (.86 + .06 * sin(t * 30 + i)); hoja(cos(q) * r, sin(q) * r, q + PI * .72, R * .19, c, o); }
      g.restore();
    },
    hit(b, e) { const a = atan2(b.vy, b.vx); rkGlow(e.x, e.y, 46, .16, b.color === '#ef4444' ? '255,80,60' : AV_GREEN); if (b.color !== '#ef4444') avLeaves(e.x, e.y, 4, 170, a, .9); },
  };

  // ================================================================ Deku: Delaware Detroit Smash
  V.dekucarga = {
    s(z, t, f) { grietas(40 + 90 * f, z.seed, sat(f * 3) * .8, '#59ffb0', .55 * f); const g = ctx, n = pocos() ? 7 : 15; for (let i = 0; i < n; i++) { const u = (t * (1 + .5 * sd(i)) + sd(i * 3)) % 1, a = T * sd(i * 5.3), d = 30 + 75 * sd(i * 2.9), s = 2 + 4 * sd(i * 7), X = cos(a) * d, Y = sin(a) * d - u * 34 * f; g.globalAlpha = f * (1 - u); g.fillStyle = '#4b4a50'; g.fillRect(X - s / 2, Y - s / 2, s, s); g.fillStyle = '#8f8d90'; g.fillRect(X - s / 2, Y - s / 2, s, s * .4); } },
    a(z, t, f) {
      const Q = dueno(z), g = ctx, q = floor(game.t * 14), px = -11, py = 21; g.rotate(Q ? Q.angle : 0);
      for (let i = 0; i < (pocos() ? 8 : 18); i++) {   // el aire corre hacia el puño
        const u = (t * 2.1 + sd(i * 1.9)) % 1, a = T * sd(i * 4.7), d = (30 + 95 * sd(i * 8.3)) * (1 - u), w = .55; g.globalAlpha = .75 * f * sin(PI * u); cinta(curva(px + cos(a) * d * 1.35, py + sin(a) * d * 1.35, px + cos(a + w) * d * 1.05, py + sin(a + w) * d * 1.05, px + cos(a + w * 2) * d * .8, py + sin(a + w * 2) * d * .8, 6), v => 2.6 * sin(PI * v) + .2, '#e6fff4');
      }
      g.globalAlpha = 1; luz(px, py, 34 + 60 * f, '80,255,170', .5 + .4 * f); luz(px, py, 16 + 22 * f, '255,70,100', .5 * f);
      for (let i = 0; i < 3 + floor(f * 6); i++) { const a = T * sd(i * 3.7 + q), r = 14 + 10 * sd(i + q), r2 = 28 + (22 + 50 * f) * sd(i * 5 + q); chispazo(cos(a) * r, sin(a) * r, cos(a + .5) * r2, sin(a + .5) * r2, i * 9, 7, i % 4 ? '#4dffa0' : '#d8ff5a', 1.2 + f); }
      g.globalAlpha = f; for (const j of [-1, 0, 1]) trazo([2 - j * 2, 9 + j * 2, -3 + j * 2, 14, px + 4 + j * 3, py - 4 + j, px + j * 3, py + 3], 1.7, j ? '#ff3658' : '#ffd0d8');   // el brazo se enciende por dentro
    },
  };
  V.dekusmash = {
    s(z, t, f) {
      const g = ctx, L = z.len, k = sal(t / .22), o = sat((z.life - t) / .5); g.rotate(z.a); g.globalAlpha *= o;
      for (const [w, c] of [[1.25, '#17131a'], [1, '#2f2a2c'], [.5, '#4b443f']]) cinta([10, 0, L * .3 * k, 3, L * .65 * k, -4, L * .92 * k, 0], u => w * (10 + 62 * sin(PI * min(1, u * .86 + .1)) * u ** .3), c);   // el suelo queda abierto en un surco
      for (const x of [.3, .62]) lugar(L * x * k, 0, x * 5, 1, () => grietas(L * .34, z.seed + x * 40, .85, '#5dffb4', .5 * (1 - f)));
    },
    a(z, t, f) {
      const g = ctx, L = z.len, h = z.v / 2, S0 = z.seed, few = pocos();
      if (t < .05) { plena(z, q => cubre(q, '#ffffff', 1, 'difference')); return; }   // fotograma de impacto, como en el anime
      if (t < .13) plena(z, q => cubre(q, '#eafff5', .5 * (1 - (t - .05) / .08), 'lighter'));
      g.rotate(z.a); const u = sal((t - .04) / .34), R = L * u, o = 1 - sua((t - .28) / .5);
      const tierra = [Pulido.mix('#6d6259', '#1c1822', .45), '#8b8075', '#cfc4b4'], to = Volumen.humo(...tierra);
      for (let i = 0; i < (few ? 8 : 18); i++) { const s = i % 2 ? 1 : -1, v = sd(S0 + i * 1.7), d = L * (.12 + .86 * v) * sal((t - .04) / .42), a = s * h * (.55 + .6 * sd(S0 + i * 4.1)); Volumen.pon('polvo', to, .1 + .88 * f, cos(a) * d, sin(a) * d, (24 + 50 * v) * (.7 + .8 * f), i, .8); }
      if (o > 0) {
        add(() => { for (let i = 0; i < (few ? 14 : 34); i++) { const a = (sd(S0 + i * 2.7) - .5) * 2 * h * .96, v = sd(S0 + i * 6.1), r1 = R * (.45 + .55 * v), r0 = r1 * (.35 + .3 * sd(i + 9)) * (1 - .3 * o); g.globalAlpha = o * (.3 + .6 * v); cinta([cos(a) * r0, sin(a) * r0, cos(a) * (r0 + r1) / 2, sin(a) * (r0 + r1) / 2, cos(a) * r1, sin(a) * r1], w => (4 + 9 * v) * sin(PI * min(1, w * .9 + .05)), i % 3 ? '#d9fff0' : '#4fe8a8'); } });
        for (let j = 3; j >= 0; j--) {   // frentes de aire comprimido, uno detrás de otro
          const q = sal((t - .04 - j * .055) / .34), r = L * q * (1 - j * .06); if (r < 20) continue; const w = (46 - 7 * j) * (1.15 - .55 * q) * (r / L + .35), b = h * (1.02 - j * .05); g.globalAlpha = o * (j ? .42 : .8); luna(r + 6, -b * 1.03, b * 1.03, w * 1.35, '#0f5a45'); luna(r + 2, -b, b, w, j ? '#4fd6a4' : '#a9f7d8'); luna(r, -b * .92, b * .92, w * .45, '#ffffff');
        }
        g.globalAlpha = o; for (let j = 0; j < 2; j++) {   // el puñetazo retuerce el aire: dos corrientes que giran sobre el eje
          const p = []; for (let i = 0; i <= 34; i++) { const v = i / 34, x = R * .96 * v; p.push(x, sin(v * 15 - t * 34 + j * PI) * x * h * .42); } cinta(p, v => 3 + 20 * v * (1 - v * .4), j ? '#7ff0c4' : '#eafff6', '#0f5a45', 1.6);
        }
        add(() => { luz(R * .25, 0, 120 * o + 30, '150,255,210', .7 * o); });
        if (t < .34) for (let i = 0; i < 5; i++) { const a = (i - 2) * h * .42; chispazo(16, 0, cos(a) * R * .8, sin(a) * R * .8, i * 7 + 2, 34, i % 2 ? '#d8ff5a' : '#4dffa0', 3.4 * (1 - t * 2)); }
        lugar(20, 0, 0, 1, () => estrella(74 * (1 - sat(t / .22)), 13, 6, '#ffffff', null, 0, t * 5));
      }
      vuelan(few ? 9 : 20, S0, t - .04, 1, 620, (i, x, y, w, a) => { const s = 4 + 8 * sd(S0 + i * 3); g.globalAlpha = 1 - w ** 3; lugar(x, y - sin(PI * w) * 40, w * 9 + i, 1, () => { g.fillStyle = '#17131a'; g.fillRect(-s * .62, -s * .62, s * 1.24, s * 1.24); g.fillStyle = i % 2 ? '#7d746c' : '#5c5550'; g.fillRect(-s / 2, -s / 2, s, s); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-s / 2, -s / 2, s, s * .32); }); }, 0, h);
    },
  };
  F.smash = (range, arc) => {
    zona('dekusmash', P.x + cos(P.angle) * 16, P.y + sin(P.angle) * 16, range, 1.15, { a: P.angle, len: range, v: arc }); pose('punch', .7, .06);
    dkWord(P.x + cos(P.angle) * 90, P.y + sin(P.angle) * 90 - 80, '¡DELAWARE DETROIT SMASH!', true); Nuevas.anda(-cos(P.angle) * 16, -sin(P.angle) * 16); tiembla(34); game.flash = max(game.flash, .2); sfx('punch'); sfx('boom'); sfx('nuke');
  };

  // ================================================================ Desdentao: modo Alfa. Las placas del lomo se abren y arden en azul
  const plaquita = (x, y, a, s, k) => lugar(x, y, a, 1, () => { const g = ctx, f = (m, c) => { g.beginPath(); g.moveTo(0, -s * 1.25 * m); g.lineTo(s * .8 * m, s * .1); g.lineTo(0, s * .85 * m); g.lineTo(-s * .8 * m, s * .1); g.closePath(); g.fillStyle = c; g.fill(); }; f(1.35, '#0a1030'); f(1, '#1668ff'); g.globalAlpha *= k; f(.72, '#54c8ff'); f(.36, '#f2fdff'); });
  function escamas(Q, al, sube) {   // sube: 0-1, se encienden desde la cola hasta la nariz
    const g = ctx, t = game.t, lat = .78 + .22 * sin(t * 13), k = i => sat(sube * 16 - i); g.save(); adelante(Q.angle); g.scale(E, E); g.globalAlpha *= al;
    luz(0, -8, 46 * lat, '40,130,255', .75 * sube); luz(0, 12, 26, '90,200,255', .45 * sube);
    for (let i = 0; i < 6; i++) { const u = .96 - i * .13, v = 1 - u, x = -4 * v * u - 24 * u * u, y = -6 * v * v - 62 * v * u - 20 * u * u, dx = -2 * v - 22 * u, dy = -25 * v + 11 * u; if (k(i) > 0) { g.globalAlpha = al * k(i); plaquita(x, y, atan2(dy, dx) + PI / 2, 3 + i * .2, lat); } }
    for (let i = 0; i < 5; i++) if (k(6 + i) > 0) { g.globalAlpha = al * k(6 + i); for (const s of i < 4 ? [-1, 1] : [0]) plaquita(s * (3.5 - .25 * i), -15 + i * 4.4, PI + s * .28, 3.7 - .15 * i, lat); }
    for (let i = 0; i < 4; i++) if (k(9 + i) > 0) { g.globalAlpha = al * k(9 + i) * .95; for (const s of [-1, 1]) { const u = .22 + i * .2, v = 1 - u; plaquita(s * (9 * v * v + 44 * v * u + 34 * u * u), -7 * v * v - 56 * v * u - 16 * u * u + 2, s * -1.2, 2.7, lat); } }
    if (k(12) > 0) { g.globalAlpha = al * k(12); for (const s of [-1, 1]) { luz(s * 2.6, 15.4, 7, '120,215,255', 1); g.fillStyle = '#e8fbff'; g.beginPath(); g.arc(s * 2.6, 15.4, 1.1, 0, T); g.fill(); } trazo(curva(-7, 15.6, 0, 20.4, 7, 15.6, 6), 1.9, '#5cc8ff'); trazo(curva(-6, 15.9, 0, 19.8, 6, 15.9, 6), .8, '#f2fdff'); }
    g.restore();
  }
  F.alfa = () => {
    const a = P.angle; P.flyF = max(P.flyF || 0, 1.78); estado('alfa', 1.78, { nuA: a, nuX: P.x, nuY: P.y }); sfx('charge'); sfx('roar'); tiembla(8); zona('alfarug', P.x, P.y, 210, .8, { sigue: 1, mv: 1, a });
    for (let i = 0; i < 9; i++) luego(.5 + i * .12, () => { const x = P.nuX + cos(a) * (80 + i * 70), y = P.nuY + sin(a) * (80 + i * 70); zona('plasmazo', x, y, 110, .5, { a: atan2(P.y - 46 - y, P.x - x), len: hypot(P.y - 46 - y, P.x - x) }); explosionAt(x, y, 160 * P.wDmg, 110, '#3aa8ff'); if (i % 3 === 0) sfx('jet'); });
  };
  J.alfa = {
    mueve(dt, mx, my, t) { const d = t < .5 ? -26 * sua(t / .5) : -26 + 676 * sat((t - .5) / 1.12) ** 1.06, x = P.nuX + cos(P.nuA) * d, y = P.nuY + sin(P.nuA) * d; Nuevas.anda(x - P.x, y - P.y); P.angle = P.nuA; return true; },
    cuerpo(Q, t, f, a) { const h = sua(t / .5) * sua((Q.nuL - t) / .16), g = ctx; sombra(10 * h, 30 * h + 6, 24 + 6 * h, 13 + 4 * h, .4); g.translate(0, -40 * h); g.scale(1 + .42 * h, 1 + .42 * h); drawAvatar(Q.c, 0, 0, a, { pl: Q, big: true, t: game.t, noShadow: true, fly: true, moving: true }); escamas(Q, 1, t / .46); },
    fin() { estado('alfaluz', 6); },
  };
  J.alfaluz = { sobre(Q, t) { escamas(Q, sat((Q.nuL - t) / 1.2), 1); } };
  V.alfarug = { a(z, t, f) { const g = ctx, Q = dueno(z); if (t < .12) return; const q = (t - .12) / (z.life - .12); add(() => { for (let i = 0; i < 3; i++) { const u = sal(q * 1.5 - i * .16); if (u <= 0 || u >= 1) continue; g.globalAlpha = (1 - u) * .8; const n = 40, p = []; for (let j = 0; j <= n; j++) { const a = T * j / n, r = z.r * u * (1 + .035 * sin(a * 11 + i * 2 + t * 20)); p.push(cos(a) * r, sin(a) * r); } trazo(p, 9 * (1 - u) + 1, i % 2 ? '#7fd8ff' : '#2f8cff'); } }); } };
  V.plasmazo = {   // la bola que baja en picado desde el dragón
    s(z, t, f) { grietas(z.r * .8, z.seed, sat((z.life - t) / .25), '#58c4ff', .9 * (1 - f)); },
    a(z, t) { if (t > .16) return; const g = ctx, u = t / .16, L = z.len * (1 - u), x = cos(z.a) * L, y = sin(z.a) * L; add(() => { for (const [w, c, al] of [[34, '#1d5bff', .5], [20, '#4fc3ff', .8], [9, '#ffffff', 1]]) { g.globalAlpha = al; cinta([cos(z.a) * z.len * (1 - u * .4), sin(z.a) * z.len * (1 - u * .4), x, y], v => w * v ** 1.5 + .4, c); } }); luz(x, y, 60, '110,205,255', 1); },
  };
  // plasma del básico: una bola que se deshace por detrás en llamas azules y moradas
  AIB.nplasma = {
    draw(b, x, y, a) {
      const g = ctx, t = game.t, r = b.r, alfa = P && (P.nuK === 'alfa' || P.nuK === 'alfaluz'), [o, m, c] = alfa ? ['#0b2f9e', '#1f8bff', '#8fe4ff'] : ['#2a1482', '#6f4bff', '#b8c8ff']; g.save(); g.translate(x, y); g.rotate(a); luz(0, 0, r * 5, alfa ? '60,160,255' : '120,90,255', .75);
      for (const [k, q] of [[1.5, o], [1.15, m], [.7, c]]) { for (const s of [-1, 0, 1]) { const p = []; for (let i = 0; i <= 7; i++) { const u = i / 7; p.push(-r * (.2 + (s ? 3.4 : 5) * u) * (.7 + .3 * k), s * r * (.5 + .45 * u) + sin(u * 7 - t * 38 + s * 2) * r * .5 * u); } cinta(p, u => r * k * (s ? .9 : 1.5) * (1 - u) ** .8 + .2, q); } }
      for (const [k, q] of [[1.5, o], [1.22, m], [.92, c], [.6, '#ffffff']]) { g.fillStyle = q; g.beginPath(); for (let i = 0; i <= 14; i++) { const w = T * i / 14, R = r * k * (1 + (k > 1 ? .12 : .04) * sin(w * 5 + t * 30)); g.lineTo(cos(w) * R, sin(w) * R); } g.fill(); }
      g.restore();
    },
    hit() { },
  };

  // ================================================================ Mob: la emoción se desborda
  const COL = ['#35d6ff', '#ff4fc4', '#ffe94a', '#8f5bff', '#4dffb0', '#ff7a5c'], NEG = '#1a0d3a';
  // pincelada que se enrosca hacia fuera (el aura de la serie: colores planos que se retuercen, con canto oscuro)
  function pincelada(a, r0, L, giro, w, c, borde, onda = 0) { const p = []; let x = cos(a) * r0, y = sin(a) * r0, d = a; const n = 13; for (let i = 0; i <= n; i++) { p.push(x, y); const u = i / n; d += giro * (.03 + .4 * u * u) + onda * sin(u * 8 - game.t * 9 + a * 5); x += cos(d) * L / n; y += sin(d) * L / n; } cinta(p, u => w * sin(PI * min(1, u * .8 + .16)) * (1 - u * .35) + .2, c, borde ? NEG : null, borde); }
  function aura(t, R, k, n, gordo) { for (let i = 0; i < n; i++) { const c = 1.15 + .5 * sd(i * 3.3), u = (t / c + sd(i * 7.1)) % 1, v = floor(t / c + sd(i * 7.1)), a = T * (i / n + .37 * sd(v * 5.1 + i)) + t * .35, q = sin(PI * u); ctx.globalAlpha = k * min(1, q * 1.8); pincelada(a, 9 + 13 * u, R * (.5 + .7 * u) * (.75 + .5 * sd(v + i * 2.7)), sd(v * 3 + i) > .5 ? 1 : -1, gordo * (.55 + .6 * sd(i * 9)) * q, COL[(i + v) % COL.length], 1.5, .2); } ctx.globalAlpha = 1; }
  function pedrusco(x, y, s, a, c) { const g = ctx; lugar(x, y, a, 1, () => { const f = (m, q, dy) => { g.beginPath(); for (let i = 0; i < 6; i++) { const w = T * i / 6, r = s * m * (.78 + .32 * sd(c + i * 2.3)); g.lineTo(cos(w) * r, sin(w) * r * .86 + dy); } g.closePath(); g.fillStyle = q; g.fill(); }; f(1.22, '#120d1c', .6); f(1, '#575263', 0); f(.62, '#8c8699', -s * .22); }); }
  V.mob100 = {
    s(z, t) {
      const g = ctx, k = sua(t / .4) * sat((z.life - t) / .5), R = 200, n = pocos() ? 6 : 12; grietas(R * .95, 31, .7 * k, '#b48cff', .22 * k);
      for (let i = 0; i < n; i++) { const c = 2.4, u = (t / c + i / n) % 1, a = T * i / n * 2.6 + t * .5, r = R * (.25 + .7 * u), p = []; for (let j = 0; j <= 12; j++) { const w = a + j / 12 * 1.5, q = r * (1 - .3 * j / 12); p.push(cos(w) * q, sin(w) * q); } g.globalAlpha = .42 * k * sin(PI * u); cinta(p, v => 17 * sin(PI * v) * (.5 + .5 * u), COL[i % 6]); }
      g.globalAlpha = 1;
    },
    a(z, t) {
      const g = ctx, k = sua((t - .12) / .3) * sat((z.life - t) / .45), few = pocos(), n = few ? 8 : 17;
      for (let i = 0; i < n; i++) { const u = (t * .32 + sd(i * 2.9)) % 1, a = T * i / n + .5 * sd(i) + t * .12, d = 62 + 128 * sd(i * 5.7), h = 12 + 58 * u, s = 4.5 + 8 * sd(i * 8.8), q = k * sat(u * 6) * sat((1 - u) * 5), x = cos(a) * d, y = sin(a) * d; g.globalAlpha = q; sombra(x, y + 4, s * .9, s * .45, .32); pedrusco(x, y - h, s, t * (.6 + sd(i)) + i, i); }   // trozos de suelo que flotan
      g.globalAlpha = 1; luz(0, 0, 100, '190,120,255', .45 * k); aura(t, 78, k, few ? 13 : 32, 11);
      let m = 0; for (const e of enemies) { if (e.dead || m > 9) continue; const x = e.x - z.x, y = e.y - z.y; if (x * x + y * y > (200 + e.r) ** 2) continue; m++; g.save(); g.translate(x, y); for (let i = 0; i < 3; i++) { g.globalAlpha = .8 * k; const a = t * 5 + i * T / 3 + m, p = []; for (let j = 0; j <= 7; j++) { const w = a + j * .2, r = e.r + 5 + 3 * sin(j + t * 9); p.push(cos(w) * r, sin(w) * r); } cinta(p, v => 5.5 * sin(PI * v) + .2, COL[(i * 2 + m) % 6], NEG, 1.2); } g.restore(); }
      const b = t - .1; if (b > 0 && b < .8) {   // el estallido: pinceladas de todos los colores hasta el borde
        const u = sal(b / .5), o = 1 - sua((b - .25) / .55), N = few ? 16 : 34; luz(0, 0, z.r * u, '225,190,255', .8 * o); for (let i = 0; i < N; i++) { g.globalAlpha = o; pincelada(T * i / N + sd(i) * .2, z.r * u * (.12 + .35 * sd(i * 3)), z.r * u * (.4 + .35 * sd(i * 7)), i % 2 ? .9 : -.9, (13 + 22 * sd(i * 5)) * (.4 + .6 * o), COL[i % 6], 2.6); } g.globalAlpha = 1;
        vuelan(few ? 8 : 18, z.seed, b, .9, 620, (i, x, y, w, a) => { g.globalAlpha = 1 - w * w; pedrusco(x, y - sin(PI * w) * 46, 5 + 8 * sd(i * 3), w * 8 + i, i); g.globalAlpha = 1; });
      }
      if (t < .62) {   // el rótulo de la serie: todo negro y el número temblando
        const o = t < .4 ? 1 : 1 - sua((t - .4) / .22), q = floor(t * 16); plena(z, w => {
          cubre(w, '#07040f', .88 * o); w.globalAlpha = o; const S2 = min(VW * .2, VH * .36), x = VW / 2, y = VH * .46, e = t < .1 ? 1.7 - 7 * t : 1 + .02 * sin(t * 60), r = i => (sd(q * 3 + i) - .5) * 18;
          w.translate(x, y); w.scale(e, e); w.rotate(-.03 + r(9) * .0012); w.font = `900 ${S2}px "Arial Black", Impact, sans-serif`; w.textAlign = 'center'; w.textBaseline = 'middle'; w.lineJoin = 'round';
          for (const [i, c] of [[0, COL[1]], [1, COL[0]], [2, COL[2]]]) { w.fillStyle = c; w.fillText('100 %', r(i) * 1.1, r(i + 4)); } w.strokeStyle = '#07040f'; w.lineWidth = S2 * .05; w.fillStyle = '#ffffff'; w.strokeText('100 %', 0, 0); w.fillText('100 %', 0, 0);
          for (let i = 0; i < 9; i++) { const yy = -S2 * .5 + S2 * sd(q + i * 3), ww = S2 * (.4 + 2 * sd(q * 2 + i)); w.fillStyle = i % 3 ? '#07040f' : COL[i % 6]; w.fillRect(-S2 * 1.7 + S2 * 2.4 * sd(q * 5 + i), yy, ww, 2 + 5 * sd(i + q)); }   // rayones
        });
      }
    },
  };
  // telequinesis: arranca el suelo y a los mobs a la vez y los lanza
  V.telek = {
    s(z, t, f) { grietas(z.r * .8, z.seed, .8 * sat((z.life - t) / .3), '#a87bff', .7 * (1 - f)); },
    a(z, t, f) { const g = ctx, n = pocos() ? 8 : 18, sube = sua(t / .22), tira = max(0, t - .3), o = sat((z.life - t) / .22); luz(0, 0, 70, '150,110,255', .6 * (1 - f)); for (let i = 0; i < n; i++) { const a = T * i / n + .6 * sd(z.seed + i), d = z.r * (.25 + .68 * sd(z.seed + i * 3)), s = 5 + 9 * sd(i * 7), dx = tira * tira * 2600 * cos(z.a), dy = tira * tira * 2600 * sin(z.a), x = cos(a) * d + dx, y = sin(a) * d + dy, h = 30 * sube; g.globalAlpha = o; sombra(x, y + 4, s, s * .5, .3); if (tira > .02) cinta([x - cos(z.a) * 70 * min(1, tira * 6), y - h - sin(z.a) * 70 * min(1, tira * 6), x, y - h], v => s * 1.3 * v, i % 2 ? '#6d4bd8' : '#35a9e8'); pedrusco(x, y - h, s, t * 4 + i, i); } g.globalAlpha = o; aura(t * 2.2, 44, .95 * o, pocos() ? 5 : 9, 9); },
  };
  V.psigrip = { a(z, t) { const o = sat(t / .08) * sat((z.life - t) / .15); for (let i = 0; i < 4; i++) { ctx.globalAlpha = .9 * o; const a = t * 9 + i * T / 4, p = []; for (let j = 0; j <= 8; j++) { const w = a + j * .19, r = z.r + 3 * sin(j * 1.3 + t * 20); p.push(cos(w) * r, sin(w) * r); } cinta(p, v => 7 * sin(PI * v) + .2, COL[i === 3 ? 3 : i], NEG, 1.4); } luz(0, 0, z.r * 1.8, '160,110,255', .5 * o); } };
  AIB.mobpsi = {
    draw(b, x, y, a) { const g = ctx, t = game.t, r = b.r; g.save(); g.translate(x, y); g.rotate(a); luz(0, 0, r * 4, '150,110,255', .6); for (let s = 0; s < 3; s++) { const p = []; for (let i = 0; i <= 9; i++) { const u = i / 9; p.push(-u * r * 5.4, sin(u * 6 - t * 26 + s * T / 3) * r * (.35 + .8 * u)); } cinta(p, u => r * 1.15 * (1 - u) + .3, COL[[3, 1, 0][s]], NEG, 1.1); } for (const [k, c] of [[1.35, NEG], [1.1, '#7a4dff'], [.8, '#7fe6ff'], [.45, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * k, 0, T); g.fill(); } g.restore(); },
    hit(b, e) { rkGlow(e.x, e.y, 26, .14, '170,120,255'); for (let i = 0; i < 3; i++) particles.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 260, vy: (Math.random() - .5) * 260, t: 0, life: .26, color: COL[floor(Math.random() * 4)], size: 4 }); },
  };

  // ================================================================ El Lich: la Bomba del Champiñón
  // bultos de humo radiactivo en tres tonos planos, con la luz arriba a la izquierda (se guardan)
  const bultos = []; function bulto(i) { let c = bultos[i]; if (c) return c; c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), f = (m, x, y, q) => { g.fillStyle = q; g.beginPath(); for (let j = 0; j <= 44; j++) { const a = T * j / 44, r = 58 * m * (.86 + .1 * abs(sin(a * 3.5 + i * 1.9)) + .05 * sin(a * 5 + i)); g.lineTo(64 + x + cos(a) * r, 64 + y + sin(a) * r); } g.fill(); }; f(1, 0, 0, '#06240f'); f(.93, 0, 0, '#0f5a26'); f(.76, -6, -7, '#1f9a3c'); f(.52, -12, -14, '#4fd651'); f(.25, -18, -21, '#b9ff7d'); bultos[i] = c; return c; }
  function calavera(s, t, k, grita) {   // la cara del Lich en el humo: cuencas, nariz y boca que se abre
    const g = ctx, o = '#04190b', b = .25 + .75 * grita; g.save(); g.globalAlpha *= k; g.fillStyle = o; for (const j of [-1, 1]) { g.beginPath(); g.moveTo(j * s * .1, -s * .1); g.quadraticCurveTo(j * s * .16, -s * .5, j * s * .52, -s * .46); g.quadraticCurveTo(j * s * .72, -s * .3, j * s * .56, -s * .04); g.quadraticCurveTo(j * s * .34, s * .1, j * s * .1, -s * .1); g.fill(); } g.beginPath(); g.moveTo(0, s * .02); g.lineTo(s * .1, s * .2); g.lineTo(-s * .1, s * .2); g.fill();
    g.beginPath(); g.moveTo(-s * .44, s * .3); g.quadraticCurveTo(0, s * .22, s * .44, s * .3); g.quadraticCurveTo(s * .4, s * (.42 + .6 * b), 0, s * (.46 + .66 * b)); g.quadraticCurveTo(-s * .4, s * (.42 + .6 * b), -s * .44, s * .3); g.fill(); g.fillStyle = '#8df06a'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * .16 - s * .065, s * .27); g.lineTo(i * s * .16 + s * .065, s * .27); g.lineTo(i * s * .16, s * .42); g.fill(); }
    add(() => { for (const j of [-1, 1]) { luz(j * s * .34, -s * .24, s * .34, '150,255,90', .95); g.fillStyle = '#f4ffd8'; g.beginPath(); g.arc(j * s * .34, -s * .24, s * .06, 0, T); g.fill(); } luz(0, s * .6, s * .5 * b, '90,255,110', .5); }); g.restore();
  }
  // pinta algo hecho de muchas capas en un lienzo aparte y lo estampa de una vez con su transparencia
  let lc = null; function aparte(R, y, o, fn) { if (o <= .01) return; const m = ctx.getTransform(), k = min(pocos() ? .8 : 1.25, hypot(m.a, m.b)), n = ceil(R * 2 * k); if (!lc) lc = document.createElement('canvas'); if (lc.width !== n) lc.width = lc.height = n; const q = lc.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, n, n); q.setTransform(k, 0, 0, k, R * k, (R - y) * k); q.lineCap = q.lineJoin = 'round'; withCtx(q, fn); ctx.globalAlpha = o; ctx.drawImage(lc, -R, y - R, R * 2, R * 2); ctx.globalAlpha = 1; }
  F.bomba = (z, cae) => {
    const g = ctx, t = z.t, R = z.r, q = t - cae, few = pocos(), S0 = z.seed || 3;
    if (q < 0) {   // cae girando, cada vez más cerca del suelo; la sombra se junta debajo
      const f = t / cae, p = f * f, y = -(1 - p) * 560, k = 1 + 1.5 * (1 - p); g.globalAlpha = .55 * f; sombra(0, 6, 22 + 60 * (1 - f), 13 + 34 * (1 - f), 1); g.globalAlpha = 1;
      for (let i = 0; i < (few ? 5 : 11); i++) { const u = i / 11, yy = y - 40 * k - u * 230, s = (16 + 34 * u) * k * .8; g.globalAlpha = .75 * (1 - u) * sat(f * 5); g.drawImage(bulto(i % 3), sin(i * 2 + t * 14) * 9 * u * 2 - s, yy - s, s * 2, s * 2); }
      g.globalAlpha = 1; g.translate(0, y); g.scale(k, k); luz(0, 0, 74, '110,255,90', .7); g.rotate(sin(t * 11) * .07);
      const O = '#07130a', forma = m => { g.beginPath(); g.moveTo(0, 36 * m); g.bezierCurveTo(21 * m, 28 * m, 22 * m, -6, 13 * m, -24); g.lineTo(-13 * m, -24); g.bezierCurveTo(-22 * m, -6, -21 * m, 28 * m, 0, 36 * m); };
      for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#5b6a52' : '#38442f'; g.strokeStyle = O; g.lineWidth = 2.6; g.beginPath(); g.moveTo(s * 9, -20); g.lineTo(s * 25, -30); g.lineTo(s * 24, -48); g.lineTo(s * 7, -38); g.closePath(); g.fill(); g.stroke(); } g.fillStyle = '#6d7d60'; g.fillRect(-4, -50, 8, 28); g.strokeRect(-4, -50, 8, 28);
      forma(1.08); g.fillStyle = O; g.fill(); forma(1); g.fillStyle = '#3f4c38'; g.fill(); g.save(); forma(1); g.clip(); g.fillStyle = '#66775a'; g.beginPath(); g.ellipse(-7, 0, 10, 34, .12, 0, T); g.fill(); g.fillStyle = '#93a582'; g.beginPath(); g.ellipse(-9, -4, 3.4, 20, .12, 0, T); g.fill(); g.fillStyle = '#d8b32a'; g.fillRect(-24, -17, 48, 6); g.fillStyle = O; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(i * 8, -17); g.lineTo(i * 8 + 4, -17); g.lineTo(i * 8, -11); g.lineTo(i * 8 - 4, -11); g.fill(); }
      add(() => { g.globalAlpha = .8 + .2 * sin(t * 30); for (const p2 of [[-13, 4, -4, 10, 2, 2, 12, 9], [0, 34, 3, 22, -3, 14]]) { trazo(p2, 5, '#2fd147'); trazo(p2, 2, '#dcffb4'); } }); g.restore(); g.save(); g.translate(1, 6); calavera(17, t, .95, .1); g.restore();
      return;
    }
    const o = sat((z.life - t) / 1.1), sube = sal(q / 1.5), CR = R * (.3 + .3 * sube), alt = -R * .2 * sube, hierve = q * .42;
    if (q < .06) { plena(z, w => cubre(w, '#d8ffc0', 1, 'difference')); return; }
    plena(z, w => { cubre(w, '#0c3a18', .62 * o * sat(q * 4), 'multiply'); if (q < .5) cubre(w, '#d9ffb0', .75 * (1 - q / .5), 'lighter'); });
    grietas(R * .95, S0, .9 * o, '#8dff5a', .55 * o); g.globalAlpha = .75 * o; g.fillStyle = '#06160a'; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = T * i / 30, r = R * .5 * sal(q * 3) * (.88 + .16 * sin(a * 5 + S0) + .07 * sin(a * 11)); g.lineTo(cos(a) * r, sin(a) * r * .92); } g.fill();
    { const u = sal(q / .9), al = 1 - sua((q - .3) / 1.1), n = few ? 16 : 34; if (al > 0) for (let i = 0; i < n; i++) { const a = T * i / n + sd(S0 + i) * .12, r = R * 1.02 * u * (.9 + .16 * sd(i * 3)), s = (26 + 30 * sd(i * 7)) * (.5 + .8 * u); g.globalAlpha = al * .95; g.drawImage(bulto(i % 3), cos(a) * r - s, sin(a) * r * .94 - s, s * 2, s * 2); } }   // la ola de humo que barre el suelo
    if (q < .7) add(() => { for (let i = 0; i < (few ? 12 : 26); i++) { const a = T * i / 26 + sd(i) * .3, u = sal(q / .45), r1 = R * (.5 + .7 * sd(i * 5)) * u; g.globalAlpha = 1 - q / .7; cinta([cos(a) * r1 * .3, sin(a) * r1 * .3, cos(a) * r1 * .7, sin(a) * r1 * .7, cos(a) * r1, sin(a) * r1], v => (10 + 18 * sd(i * 9)) * sin(PI * v) * (1 - q), i % 3 ? '#a6ff6a' : '#f6ffd9'); } });
    const debajo = players.some(p => !p.dead && hypot(p.x - z.x, p.y - z.y - alt) < CR * 1.05) ? 1 : 0; z._tapa = (z._tapa || 0) + (debajo - (z._tapa || 0)) * .12; aparte(R * 1.02, alt, o * (1 - .52 * z._tapa) * (1 - .35 * sua((q - 2.2) / 1.2)), () => {
    const g = ctx, o = 1; const pone = (x, y, s, i, al) => { g.globalAlpha = o * al; g.drawImage(bulto(i % 3), x - s, y - s, s * 2, s * 2); };
    for (let i = 0; i < 9; i++) { const u = ((i / 9) + q * .5) % 1; pone(sin(i * 2.4 + q * 3) * CR * .13, (1 - u) * R * .1 + alt * u, CR * (.34 + .1 * sin(i)), i, sat(u * 5)); }   // el tallo
    luz(0, alt, CR * 1.9, '90,255,90', .55 * o);
    const N = few ? 22 : 46, L = []; for (let i = 0; i < N; i++) { const u = (i / N + hierve * (.7 + .3 * sd(i * 3))) % 1, a = i * 2.39996 + sin(q * .8 + i) * .15; L.push([u, a, i]); } L.sort((p, r) => r[0] - p[0]);   // la copa hierve: nace en el centro, rueda hacia fuera y se mete por debajo
    for (const [u, a, i] of L) { const r = CR * sin(u * PI * .56) * 1.08, s = CR * (.4 - .14 * u) * sat(u * 7 + .2) * (.9 + .25 * sd(i * 5)); pone(cos(a) * r, alt + sin(a) * r * .9 + u * u * CR * .16, s, i, sat((1 - u) * 6)); }
    g.globalAlpha = 1; const m = sua((q - .35) / .7) * o; if (m > 0) {
      for (let i = 0; i < (few ? 3 : 6); i++) { const a = T * i / 6 + q * .18 + .4, c = (q * .8 + sd(i * 4)) % 1, r = CR * .78; lugar(cos(a) * r, alt + sin(a) * r * .82, sin(q * 2 + i) * .25, 1, () => calavera(CR * .19, q, m * .85 * sin(PI * c), sin(PI * c))); }   // almas que asoman y gritan
      lugar(0, alt - CR * .05 - 8 * sin(q * 2), sin(q * 1.3) * .05, .92 + .1 * sua((q - .35) / 1), () => calavera(CR * .62, q, m, .5 + .5 * sin(q * 5)));
    }
    });
    if (floor(q * 9) % 3 === 0) { const i = floor(q * 9), a = T * sd(i), b = a + 1 + sd(i * 3); g.globalAlpha = o; chispazo(cos(a) * CR * .9, alt + sin(a) * CR * .8, cos(b) * CR * .5, alt + sin(b) * CR * .5, i, 26, '#b6ff6a', 2.6); }
    for (let i = 0; i < (few ? 8 : 22); i++) { const c = 2.6, u = (q / c + sd(i * 2.1)) % 1, a = T * sd(i * 6.7), d = R * (.2 + .95 * sd(i * 4.3)), x = cos(a) * d + sin(u * 7 + i) * 12, y = sin(a) * d - 40 + 120 * u; g.globalAlpha = o * sin(PI * u) * sat(q); g.fillStyle = i % 3 ? '#0c2413' : '#a8ff6e'; g.fillRect(x, y, 2 + 2 * sd(i), 2 + 2 * sd(i)); }   // ceniza
    g.globalAlpha = 1;
  };

  // ================================================================ Hollow Knight: Señor de las Sombras (la forma del vacío)
  let lz = null;
  function silueta(Q, a) {   // la ficha viva, entera de vacío, con un canto claro para que se lea
    const m = ctx.getTransform(), k = min(4, hypot(m.a, m.b)) || 1, L = 150, n = ceil(L * k); if (!lz) lz = document.createElement('canvas'); if (lz.width !== n) lz.width = lz.height = n; const q = lz.getContext('2d'), tinta = c => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 1; q.fillStyle = c; q.fillRect(0, 0, n, n); };
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, n, n); q.setTransform(k, 0, 0, k, L / 2 * k, L / 2 * k); withCtx(q, () => drawAvatar(Q.c, 0, 0, a, { pl: Q, big: true, t: game.t, noShadow: true, moving: Q.moving, recoil: Q.recoil, swing: Q.swing }));
    tinta('#c9d2ff'); const g = ctx; for (let i = 0; i < 6; i++) { const w = T * i / 6; g.drawImage(lz, -L / 2 + cos(w) * 1.8, -L / 2 + sin(w) * 1.8, L, L); } tinta('#07060d'); g.drawImage(lz, -L / 2, -L / 2, L, L);
  }
  // tentáculo de vacío: negro con el canto pálido y punta afilada
  function zarcillo(x0, y0, x1, y1, s, w, onda) { const n = 12, d = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, p = []; for (let i = 0; i <= n; i++) { const u = i / n, k = sin(u * 5.5 - game.t * 7 + s) * onda * sin(PI * min(1, u * .9 + .05)); p.push(x0 + (x1 - x0) * u + nx * k, y0 + (y1 - y0) * u + ny * k); } cinta(p, u => w * (1 - u) ** .7 * min(1, .15 + u * 7) + .5, '#07060d', 'rgba(196,207,255,.75)', 1.5); }
  const ojos = (x, y, s, k, b = .8) => { const g = ctx; if (k <= 0) return; if (b) luz(x, y, s * 4.5, '225,232,255', b); g.fillStyle = '#ffffff'; for (const j of [-1, 1]) { g.beginPath(); g.ellipse(x, y + j * s * 1.25, s * .72, s * k, 0, 0, T); g.fill(); } };
  J.vacio = {
    p(dt) { P.nuTk = (P.nuTk || 0) - dt; if (P.nuTk > 0) return; P.nuTk += .2; const h = coneHit(130 * P.reachMult, T, 16.7 * P.wDmg, 12, true); for (const e of h) e.flash = min(e.flash || 0, .03); if (h.length) sfx('sword'); },
    bajo(Q, t) {
      const g = ctx, k = sua(t / .45) * sat((Q.nuL - t) / .4), R = 130 * (Q.reachMult || 1), few = pocos(); luz(0, 0, 120, '120,140,255', .3 * k); g.globalAlpha = .88 * k; g.fillStyle = '#23264a'; g.strokeStyle = '#8f9ae6'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = T * i / 40, r = (62 + 9 * sin(a * 4 + game.t * 2) + 7 * sin(a * 7 - game.t * 3)) * k; g.lineTo(cos(a) * r, sin(a) * r * .94); } g.closePath(); g.fill(); g.stroke();
      g.globalAlpha = k; const n = few ? 7 : 12; for (let i = 0; i < n; i++) { const a = T * i / n + .3 * sin(game.t * 1.3 + i) + game.t * .25, r = R * (.55 + .3 * sin(game.t * 2.1 + i * 2.7)) * k; zarcillo(cos(a) * 30, sin(a) * 30, cos(a) * r, sin(a) * r, i * 2, 11, 12); }
      for (let i = 0; i < 4; i++) { const a = T * i / 4 + .7 + sin(game.t * .4 + i) * .4, d = 47, b = sd(floor(game.t * .9 + i * .37) + i * 5) > .2 ? 1 : .08; lugar(cos(a) * d, sin(a) * d * .9, Q.angle, 1, () => ojos(0, 0, 2.6, b * k, 0)); }   // más ojos en el charco
    },
    cuerpo(Q, t, f, a) { const g = ctx, k = sua(t / .4), s = 1 + .16 * k * sat((Q.nuL - t) / .3); if (t < .1 || Q.nuL - t < .06) return false; g.translate((sd(floor(game.t * 24)) - .5) * 1.4, 0); g.scale(s, s); silueta(Q, a); g.rotate(a); ojos(8.6, 0, 5.2, sd(floor(game.t * 3)) > .94 ? .15 : 1); },
    sobre(Q, t) {
      const g = ctx, k = sat((Q.nuL - t) / .3), R = 138 * (Q.reachMult || 1); let n = 0; for (const e of enemies) { if (n > 7) break; const x = e.x - Q.x, y = e.y - Q.y, d = hypot(x, y); if (e.dead || d > R + e.r) continue; n++; const c = (game.t * 3.2 + n * .37) % 1, u = c < .3 ? sua(c / .3) : 1 - sua((c - .45) / .55); g.globalAlpha = k; zarcillo(x / d * 12, y / d * 12, x / d * 12 + x * u * (1 - 12 / max(24, d)), y / d * 12 + y * u * (1 - 12 / max(24, d)), n * 3, 11, 10); if (c > .24 && c < .4) { luz(x, y, 34, '215,224,255', .8); lugar(x, y, n + c, 1, () => estrella(24, 3, 4, '#ffffff')); } }
      g.globalAlpha = k; for (let i = 0; i < (pocos() ? 7 : 16); i++) { const u = (game.t * .7 + sd(i * 3.1)) % 1, a = T * sd(i * 7.3), d = 34 + 46 * sd(i * 2.2), s = (2.6 + 3 * sd(i)) * (1 - u); g.fillStyle = '#07060d'; g.strokeStyle = 'rgba(196,207,255,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(cos(a) * d + sin(u * 6 + i) * 6, sin(a) * d - 46 * u, s, 0, T); g.fill(); g.stroke(); }   // gotas de vacío que suben
    },
    fin() { zona('vaciofin', P.x, P.y, 120, .5); },
  };
  V.vaciofin = { a(z, t, f) { vuelan(22, z.seed, t, .5, 340, (i, x, y, u) => { ctx.fillStyle = '#07060d'; ctx.strokeStyle = 'rgba(196,207,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 8 * (1 - u) * (.5 + sd(i)), 0, T); ctx.fill(); ctx.stroke(); }); } };
  V.vacionace = {   // el abismo se abre bajo él y lo cubre
    s(z, t, f) { grietas(120, z.seed, sat((z.life - t) / .3), '#cdd6ff', .5); },
    a(z, t, f) { const g = ctx, sube = sua(t / .3), baja = sua((t - .3) / .25), n = 14; if (t < .5) plena(z, q => cubre(q, '#05040a', .55 * sin(PI * t / .5))); for (let i = 0; i < n; i++) { const a = T * i / n + t, r = 120 * (1 - baja) * sube + 6, r1 = 26 * (1 - sube); g.globalAlpha = 1; zarcillo(cos(a + .7) * (r1 * .3 + 4), sin(a + .7) * (r1 * .3 + 4), cos(a) * r, sin(a) * r, i * 3, 17, 14); } if (t > .42 && t < .7) { const u = (t - .42) / .28; luz(0, 0, 150, '225,232,255', 1 - u); lugar(0, 0, .4, 1, () => estrella(110 * (1 - u), 5, 4, '#ffffff')); } },
  };
  F.vacio = () => { P.nuTk = .5; zona('vacionace', P.x, P.y, 130, .75, { sigue: 1, mv: 1 }); luego(.3, () => { estado('vacio', 8); P.nuAlt = max(P.nuAlt || 0, .5); tiembla(12); sfx('dark'); sfx('roar'); }); sfx('charge'); };
  // en forma de vacío, el aguijón deja tres garras negras
  F.tajo = (s, x, y) => {
    const Q = s.o || P, id = Q?.c?.id, f = s.t / s.life; if (!(s.arc > 0 && s.range > 0)) return false;
    const vacio = id === 'caballerito' && Q.nuK === 'vacio', hierba = id === 'aventurero' && s.style === 'blade' && (Q.grass > 0 || Q.demonSword); if (!vacio && !hierba) return false;
    const g = ctx, fl = s.flip === -1 ? -1 : 1, p = sal(f * 2.6), o = 1 - sua((f - .45) / .55), h = s.arc / 2 + .1; g.save(); g.translate(x, y); g.rotate(s.ang); g.scale(1, fl); g.globalAlpha = o;
    if (vacio) { if (!s._ch) { s._ch = 1; if (f < .3) for (const e of vivos(Q.x, Q.y, s.range).slice(0, 5)) rkGlow(e.x, e.y, 34, .14, '215,224,255'); } for (let i = 0; i < 3; i++) { const R = s.range * (1 - i * .2), a1 = -h + 2 * h * p, a0 = max(-h, a1 - 2); luna(R + 2.6, a0 - .04, a1 + .05, R * .2, '#d5dcff'); luna(R, a0, a1, R * .16, '#07060d'); } g.restore(); return true; }
    const roja = Q.demonSword && !(Q.grass > 0), [k, m, c, w] = roja ? ['#3d0610', '#b81a2c', '#ff5a4a', '#ffe3d2'] : ['#0d3a17', '#2f9e44', '#69e05f', '#f0ffdc'], R = s.range, a1 = -h + 2 * h * p, a0 = max(-h, a1 - 1.9) + .5 * sat((f - .4) / .6);
    luna(R + 2, a0 - .04, a1 + .04, R * .3, k); luna(R, a0, a1, R * .25, m); luna(R - 2, a0 + .06, a1, R * .15, c); luna(R - 3, a0 + .2, a1, R * .05, w);
    for (let i = 0; i < (pocos() ? 5 : 11); i++) { const u = i / 10, a = a0 + (a1 - a0) * u, r = R * (.74 + .16 * sd(i * 3)) + 34 * f * sd(i); hoja(cos(a) * r, sin(a) * r, a + PI / 2 + sin(i * 2 + f * 9), 7 + 4 * sd(i * 7), roja ? c : i % 2 ? '#5bd957' : '#a9ef86', k); }
    luz(cos(a1) * R * .93, sin(a1) * R * .93, 34, roja ? '255,120,90' : '190,255,160', 1 - f); g.restore(); if (!roja) { if (!s._av) { s._av = 1; for (const e of vivos(Q.x, Q.y, R).slice(0, 6)) avLeaves(e.x, e.y, 2, 130, s.ang, .8); } } return true;
  };
})();
