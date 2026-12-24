'use strict';
// =============================================================== ultis combinadas, 2.ª tanda (24-12-2026, beta): reglas y dibujo juntos
// Goku + Vegeta (sus dos rayos se trenzan en uno), Kratos + Thor (el hacha y el martillo chocan), Ryu + Mega Man (el disparo cargado entra en el Hadouken),
// Miku + Lúcio (concierto a dúo) y Spider-Man + Doctor Strange (la telaraña sale por los portales). Mismo sistema que duos.js.
(() => {
  const { sin, cos, PI, min, max, hypot, atan2, floor, abs, sqrt } = Math, N = Nuevas, { zona, V, T, da, vivos, luego, tiembla, luz, sombra, trazo, cinta, curva, chispazo, vuelan, chispas, polvo, grietas, onoma, estrella, lugar, sat, sua, sal, sd, pocos } = N;
  const { pon, rafaga, anillo, corona, con, haces } = Remates, { hoja, pinta, suma } = DuosVista, { jug, socio, uno, activo, lanza, libre, cerca, SI, L } = Duos, K = '#120c16', ps = {};
  L.push(
    { k: 'rivales', a: 'guerrero', b: 'vegeta', n: 'Rayo de los rivales', c: ['60,140,255', '255,205,60'], como: 'Goku suelta el <b>Kamehameha</b> a la vez que Vegeta dispara el <b>Final Flash</b>, uno cerca del otro: los dos rayos se trenzan en uno solo.' },
    { k: 'ragna', a: 'espartano', b: 'tronador', n: 'Ragnarök', c: ['130,215,255', '255,222,110'], como: 'Con la <b>Furia espartana</b> o la <b>Tormenta divina</b> en marcha, el <b>hacha</b> de Kratos y el <b>martillo</b> de Thor chocan en el aire: estalla una tormenta de hielo y rayos.' },
    { k: 'mega', a: 'karateka', b: 'voltio', n: 'Mega Hadouken', c: ['70,150,255', '255,226,70'], como: 'Mega Man mete su <b>disparo cargado</b> del todo en el <b>Hadouken</b> de Ryu: la bola crece, lo atraviesa todo y revienta al final.' },
    { k: 'rave', a: 'miku', b: 'ritmo', n: 'Concierto a dúo', c: ['60,225,215', '170,235,60'], como: 'Lúcio lanza la <b>Barrera de sonido</b> dentro del <b>Concierto holográfico</b> de Miku: cada golpe de la canción empuja a los enemigos y cura al equipo.' },
    { k: 'tela', a: 'aracnido', b: 'hechicero', n: 'Telaraña sin salida', c: ['235,60,70', '255,150,40'], como: 'Spider-Man lanza la <b>Red gigante</b> con el <b>Tiempo detenido</b> o un <b>portal</b> de Doctor Strange abierto: la telaraña entra por un portal y sale por todos los demás.' },
  );
  const grupo = (x, y, R, r) => vivos(x, y, R).sort((p, q) => vivos(q.x, q.y, r).length - vivos(p.x, p.y, r).length)[0];   // el enemigo con más gente alrededor
  // ================================================================ 1 · Rayo de los rivales
  const soltando = (Q, min0) => Q && Q.breath && Q.breath.phase === 'fire' && !Q.breath.duo && Q.breath.total - Q.breath.t >= min0;
  SI.rivales = d => {
    if (!libre(d)) return; const G = jug('guerrero'), W = jug('vegeta'); let Q, al = null;
    if (soltando(G, 0) && soltando(W, 0) && cerca(G, W, 380) && abs(angDiff(G.breath.ang, W.breath.ang)) < 1.1) Q = W; else if (soltando(G, .06) && G.breath.mult > 1.8 && (al = socio('vegeta', G))) Q = G; else if (soltando(W, .06) && (al = socio('guerrero', W))) Q = W; else return;
    const A = al || (Q === W ? G : W), g = Q === G ? Q : A, v = Q === G ? A : Q, x = (g.x + v.x) / 2, y = (g.y + v.y) / 2, o = grupo(x, y, 900, 160), a = al ? Q.breath.ang : G.breath.ang + angDiff(W.breath.ang, G.breath.ang) / 2;
    lanza(d, Q, () => { const z = zona('durivales', x, y, 80, 3.5, { mv: 1, a, len: 0, al: al ? 1 : 0 }); z._j = al ? [Q] : [G, W]; z._al = al; for (const q of z._j) { q.breath.duo = 1; q.breath.tope = 1; } sfx('durivcarga'); }, 3.5);
  };
  const JUNTA = 190, brazo = (Q, a) => [Q.x + cos(a) * 25, Q.y + sin(a) * 25];
  ps.durivales = (z, dt) => {
    const Q = z._j[0]; for (const q of z._j) { if (q.dead) { z.life = min(z.life, z.t + .1); return; } if (q.breath && q.breath.duo) { q.breath.t = max(q.breath.t, .12); q.breath.tope = 1; q.breath.ang = z.a; q.breath.tick = 1; } q.duoI = max(q.duoI || 0, .15); } if (z._al) { z._al.duoT = .3; z._al.angle = z.a; }
    if (z.life - z.t < .16) for (const q of z._j) if (q.breath) q.breath.t = min(q.breath.t, .05);
    const as = z._j.map(q => q.angle), m = as.length > 1 ? as[0] + angDiff(as[1], as[0]) / 2 : as[0]; z.a += clamp(angDiff(m, z.a), -.9 * dt, .9 * dt); tiembla(z.len > 10 ? 6 : 3);
    if (z.t < .62) return; if (!z.ya) { z.ya = 1; sfx('duriv'); sfx('beam', 2.8); game.flash = max(game.flash, .28); tiembla(20); }
    z.len = rayAncho(z.x, z.y, z.a, min(1500, z.len + 5200 * dt), 120); z._ac = (z._ac || 0) - dt; if (z._ac > 0) return; z._ac = .15; const c = cos(z.a), s = sin(z.a);
    for (const e of vivos(z.x, z.y, z.len + 80)) { const l = (e.x - z.x) * c + (e.y - z.y) * s, w = abs(-(e.x - z.x) * s + (e.y - z.y) * c), an = l < JUNTA ? 60 : 76; if (l > 10 && l < z.len + e.r + 20 && w < an + e.r) da(e, 88, { stun: .15, kb: 5 }, z.x, z.y); }
  };
  V.durivales = { fin(z) { if (z.len < 30) return; const x = z.x + cos(z.a) * z.len, y = z.y + sin(z.a) * z.len; zona('durivfin', x, y, 230, 1.3, { a: z.a }); tiembla(22); game.flash = max(game.flash, .22); sfx('nuke'); for (const e of vivos(x, y, 230)) da(e, 420, { kb: 70, stun: .8 }, x, y); } };
  const AZ = ['#0b3fd0', '#2f8dff', '#a6e2ff'], OR = ['#d97a00', '#ffc61c', '#fff1a0'];
  // hebra gruesa de energía: tres capas; lado = fase de la trenza
  const hebra = (P2, w, C, al) => { cinta(P2, u => w(u) * 1.0, C[0]); cinta(P2, u => w(u) * .74, C[1]); cinta(P2, u => w(u) * .4, C[2]); };
  V.durivales.a = (z, t) => {
    const g = ctx, G = Duos.quien('guerrero'), W = Duos.quien('vegeta'); if (!G || !W) return; const ca = cos(z.a), sa = sin(z.a), loc = Q => { const [X, Y] = brazo(Q, z.a), dx = X - z.x, dy = Y - z.y; return [dx * ca + dy * sa, -dx * sa + dy * ca]; }, p = loc(G), q = loc(W), ap = sat((z.life - t) / .22); g.save(); g.rotate(z.a);
    if (t < .66) {   // cada uno junta lo suyo en las manos; entre los dos salta la corriente
      const f = sua(t / .55); for (const [o, C, l, s] of [[p, AZ, '60,140,255', 1], [q, OR, '255,200,60', 2]]) { const r = 6 + 20 * f + 2 * sin(t * 60); luz(o[0], o[1], r * 3.4, l, .85); pon(corona([C[0], C[1], C[2]], 5, 2.2, 31 + s), r * 1.8, t * 12 * (s > 1 ? -1 : 1), .95, o[0], o[1]); g.fillStyle = C[1]; g.beginPath(); g.arc(o[0], o[1], r, 0, T); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(o[0], o[1], r * .62, 0, T); g.fill(); for (let i = 0; i < (pocos() ? 4 : 9); i++) { const v = (t * 2.2 + i / 9) % 1, a = i * 2.4 + s, R = 86 * (1 - v); luz(o[0] + cos(a) * R, o[1] + sin(a) * R, 3 + 7 * v, l, v); } }
      if (t > .2) for (let i = 0; i < (pocos() ? 1 : 3); i++) chispazo(p[0], p[1], q[0], q[1], i * 11, 16, i % 2 ? '#8fdcff' : '#ffe27a', 1.6 + 2 * f);
    }
    const Ln = z.len || 0; if (Ln > 5 && ap > 0) {
      g.globalAlpha = ap; const J = min(JUNTA, Ln * .8), h = 40 * (.9 + .1 * sin(t * 50)), k = .0125, w = 21, cu = x => min(1, sqrt(max(0, (Ln - x) / 44))) , amp = x => h * .62 * sat((x - J * .72) / 130 + .15), n = max(12, floor(Ln / (pocos() ? 34 : 20)));
      suma(() => { g.globalAlpha = .5 * ap; g.drawImage(rkGlowSpr('90,150,255'), -40, -h * 3.4, Ln + 120, h * 6.8); g.globalAlpha = .32 * ap; g.drawImage(rkGlowSpr('255,190,60'), J * .5, -h * 2.8, Ln - J * .5 + 90, h * 5.6); }); g.globalAlpha = ap;
      const X0 = J * .8, an = (m, a) => (u, x0 = X0, x1 = Ln) => { const x = x0 + (x1 - x0) * u; return h * m * cu(x) * sat((x - X0) / 150 + .12) * (1 + a * sin(x * .06 - t * 44)); };
      lugar(X0, 0, 0, 1, () => { g.globalAlpha = ap; Rayos.pinta('final', Ln - X0, h * 1.28, t, ap); }); g.globalAlpha = ap;   // cuerpo común: el oro y la electricidad de Vegeta…
      const eje = (f, x0, x1) => { const P2 = [], m = max(3, floor((x1 - x0) / (Ln - X0) * n)); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m; P2.push(x, 1.5 * amp(x) * sin(x * k * 1.7 - t * w + f) * cu(x)); } return P2; }, paso = PI * 2 / (k * 1.7), fr = (f, sg, m) => { const x1 = ((t * w - f) / (k * 1.7)) % paso + (sg < 0 ? paso / 2 : 0); for (let i = -2; i * paso + x1 < Ln + paso; i++) { const a = max(X0, i * paso + x1 - paso * .27), b = min(Ln - 6, i * paso + x1 + paso * .27); if (b - a < 24) continue; const W = u => an(m, .1)(u, a, b) * sin(PI * (.06 + .88 * u)) ** .45, P2 = eje(f, a, b); hebra(P2, W, AZ); con(.9, () => cinta(P2, u => W(u) * .16, '#ffffff')); } };
      con(.55, () => { fr(0, -1, .34); fr(PI, -1, .34); }); { const P2 = [X0, 0]; for (let i = 1; i <= n; i++) P2.push(X0 + (Ln - X0) * i / n, 0); cinta(P2, an(.74, .14), '#ffffff'); } fr(0, 1, .56); fr(PI, 1, .56);   // …y el Kamehameha enroscado: por detrás del corazón blanco se ve apagado
      for (const [o, r2] of [[p, 'kame'], [q, 'final']]) { const d = hypot(J + 30 - o[0], o[1]), a = atan2(-o[1], J + 30 - o[0]); lugar(o[0], o[1], a, 1, () => { g.globalAlpha = ap; Rayos.pinta(r2, d, 21, t, ap); }); g.globalAlpha = ap; }
      luz(J, 0, 120, '255,255,255', .75);
      for (let i = 0; i < (pocos() ? 2 : 5); i++) { const m = floor(t * 13) * 3 + i, x = X0 + (Ln - X0) * sd(m), s = i % 2 ? 1 : -1; chispazo(x, s * h, x + 70 + 90 * sd(m + 1), s * (h + 26 + 50 * sd(m + 2)), m, 14, i % 2 ? '#ffe27a' : '#8fdcff', 2.6); }
      if (!pocos()) for (let i = 0; i < 9; i++) { const v = (sd(i) + t * (1.6 + sd(i + 3))) % 1, x = X0 + (Ln - X0) * v, y = (sd(i * 7) - .5) * h * 2; con(sin(PI * v), () => cinta([x - 70, y, x - 20, y, x + 30, y], u => 5 * u * (1.2 - u), '#ffffff')); }
      g.save(); g.translate(Ln, 0); luz(0, 0, h * 4, '120,180,255', .9); pon(rafaga(['#0b3fd0', '#2f8dff', '#ffd23c', '#ffffff'], 5, .7, 0, 41), h * 2.7 + 8 * sin(t * 40), t * 8, .95); pon(anillo(['#ffb41c', '#ffe98a', '#ffffff'], 6, 42), h * (2 + 1.6 * ((t * 3.4) % 1)), 1, 1 - (t * 3.4) % 1); g.restore();
    } g.restore(); if (t < .62) { onoma('¡KAME… HAME…', -20, -106, 21, '#bfe6ff', '#0b2f86', t, .62, -.05); } else onoma('¡¡HAAAAA!!', 0, -110, 44, '#ffe56a', '#0b2f9e', t - .62, .9, -.05);
  };
  V.durivales.s = (z, t) => { if (z.len > 30) lugar(0, 0, z.a, 1, () => { con(.55 * sat((z.life - t) / .3), () => { const n = 14, P2 = []; for (let i = 0; i <= n; i++) P2.push(120 + (z.len - 100) * i / n, (sd(z.seed + i) - .5) * 24); cinta(P2, u => 84 * sin(PI * min(1, u + .06)) ** .3, 'rgba(16,10,22,.45)'); }); }); else { luz(0, 0, 200 * sat(t / .5), '150,190,255', .35); } };
  V.durivfin = { s(z, t) { grietas(z.r, z.seed, 1 - sat((t - .6) / .7), '#ffc61c', 1 - t); }, a(z, t, f) {
    const R = z.r, u = sal(f * 1.8), k = 1 - sua((f - .3) / .7); if (t < .18) luz(0, 0, R * 1.7, '255,255,255', 1 - t / .18); pon(rafaga(['#0b3fd0', '#2f8dff', '#a6e2ff', '#ffffff'], 4, .9, .12, 43), R * (.4 + .75 * u), z.seed + f, k); pon(rafaga(['#d97a00', '#ffc61c', '#fff1a0'], 5, -1.1, .1, 44), R * (.3 + .55 * u), -f, k); pon(anillo(['#2f8dff', '#ffd23c', '#ffffff'], 6, 45), R * (.4 + .95 * u), 0, k * .9);
    for (let i = 0; i < 2; i++) { const P2 = []; for (let j = 0; j <= 14; j++) { const v = j / 14, a = z.seed + i * PI + v * 4.4 + f * 5; P2.push(cos(a) * R * u * v, sin(a) * R * u * v); } con(k, () => hebra(P2, v => 34 * sin(PI * v) * (1 - f), i ? OR : AZ)); } polvo(R, z.seed, t - .12, 1.1, '#b9ab98'); chispas(30, z.seed, t, .8, 900, '#ffe27a');
  } };
  // ================================================================ 2 · Ragnarök
  const furia = () => { const A = jug('espartano'), B = jug('tronador'); return (A && A.rage > 0) || (B && B.ultBuff && B.ultBuff.id === 'storm'); };
  SI.ragna = d => {
    if (!libre(d)) return; const S = jug('espartano'), H = jug('tronador'); let Q, x, y, bs = [];
    if (S && H && furia()) { const a = bullets.find(b => b.axe && b.o === S && !b.dead), h = bullets.find(b => b.boomer && b.o === H && !b.dead); const A = a || (S.axeState === 'back' || S.axeState === 'stuck' ? { x: S.axeX, y: S.axeY } : null); if (!A || !h || hypot(A.x - h.x, A.y - h.y) > 74) return; Q = S.rage > 0 ? S : H; x = (A.x + h.x) / 2; y = (A.y + h.y) / 2; bs = [a, h]; }
    else if ((S && activo(S, .4) && socio('tronador', S)) || (H && activo(H, .4) && socio('espartano', H))) { Q = S && activo(S, .4) ? S : H; const e = grupo(Q.x, Q.y, 560, 260); x = e ? e.x : Q.x + cos(Q.angle) * 220; y = e ? e.y : Q.y + sin(Q.angle) * 220; }
    else return;
    lanza(d, Q, () => {
      const O = Duos.quien(Duos.fam(Q) === 'espartano' ? 'tronador' : 'espartano') || Q, A = Duos.fam(Q) === 'espartano' ? Q : O, B = A === Q ? O : Q, z = zona('duragna', x, y, 430, 6, { ax: A.x - x, ay: A.y - y, bx: B.x - x, by: B.y - y, v: bs.length ? .06 : .34 }); z._S = S; z._H = H; z._g = new Map();
      if (S) { for (const b of bullets) if (b.axe && b.o === S) b.dead = true; S.axeState = 'duo'; S.axeX = x; S.axeY = y; } if (H) { for (const b of bullets) if (b.boomer && b.o === H) b.dead = true; H.fireCd = 1.5; } sfx('ducarga');
    }, 6);
  };
  ps.duragna = (z, dt) => {
    const S = z._S, H = z._H, c = z.v + .5; if (z.t < c) { if (H) H.fireCd = max(H.fireCd, .3); tiembla(z.t > z.v ? 7 : 2); return; }
    if (!z.ya) {   // ¡choque!
      z.ya = 1; if (S && S.axeState === 'duo') { S.axeState = 'back'; S.axeHit = new Set(); } game.flash = max(game.flash, .45); tiembla(30); sfx('duragna'); for (const e of vivos(z.x, z.y, z.r)) { const l = hypot(e.x - z.x, e.y - z.y); luego(l / 1600, () => { if (!e.dead) da(e, 320, { freeze: 1.6, kb: 20 }, z.x, z.y); }); }
    }
    if (z.t > z.life - .5) return; z._ac = (z._ac || .5) - dt; if (z._ac > 0) return; z._ac = .17; const l = vivos(z.x, z.y, z.r).filter(e => (z._g.get(e) || 0) <= z.t); if (!l.length) { const a = sd(z.t * 91) * T, r = z.r * sqrt(sd(z.t * 57)); zona('durayo', z.x + cos(a) * r, z.y + sin(a) * r, 60, .7); return; }
    const e = l[floor(Math.random() * l.length)]; z._g.set(e, z.t + .5); zona('durayo', e.x, e.y, 60, .7); sfx('durayo'); for (const o of vivos(e.x, e.y, 64)) da(o, 105, floor(z.t * 6) % 3 ? { stun: .35 } : { freeze: .8 }, e.x, e.y); for (const o of vivos(z.x, z.y, z.r)) if (!N.grande(o)) o.slow = max(o.slow || 0, .6); tiembla(5);
  };
  V.duragna = { fin(z) { if (z._S && z._S.axeState === 'duo') { z._S.axeState = 'back'; z._S.axeHit = new Set(); } } };
  const HACHA = () => hoja('du2hacha', 120, 80, g => {   // Leviatán: mango oscuro con cuero y hoja azulada con runas
    g.lineCap = 'round'; for (const [c, w] of [[K, 11], ['#5b3d28', 7.5], ['#8a6242', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-50, 2); g.quadraticCurveTo(-10, -3, 36, 0); g.stroke(); } g.strokeStyle = '#c9a26a'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-42 + i * 7, -3); g.lineTo(-39 + i * 7, 6); g.stroke(); }
    const F = () => { g.beginPath(); g.moveTo(16, 4); g.quadraticCurveTo(20, -14, 6, -32); g.quadraticCurveTo(34, -37, 54, -18); g.quadraticCurveTo(48, -8, 44, 2); g.lineTo(48, 12); g.lineTo(30, 14); g.lineTo(18, 9); g.closePath(); }; F(); g.lineWidth = 6; g.strokeStyle = K; g.lineJoin = 'round'; g.stroke(); const G = g.createLinearGradient(14, 8, 38, -34); G.addColorStop(0, '#58697c'); G.addColorStop(.5, '#a9c3d6'); G.addColorStop(1, '#f2fbff'); g.fillStyle = G; g.fill(); g.save(); F(); g.clip(); g.strokeStyle = '#4fd0ff'; g.lineWidth = 2.2; for (const l of [[24, 4, 30, -10, 24, -24], [30, -10, 42, -16], [30, -10, 40, 0]]) { g.beginPath(); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.stroke(); } g.restore();
  });
  const MJO = () => hoja('du2mjo', 110, 70, g => {   // Mjolnir: mango con cuero y cabeza maciza con el canto marcado
    g.lineCap = 'round'; for (const [c, w] of [[K, 11], ['#6b4526', 7.5], ['#a8784a', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-46, 0); g.lineTo(14, 0); g.stroke(); } g.strokeStyle = '#3a2413'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-42 + i * 7, -3.4); g.lineTo(-38 + i * 7, 3.4); g.stroke(); }
    const F = () => { g.beginPath(); g.moveTo(14, -20); g.lineTo(20, -27); g.lineTo(38, -27); g.lineTo(44, -20); g.lineTo(44, 20); g.lineTo(38, 27); g.lineTo(20, 27); g.lineTo(14, 20); g.closePath(); }; F(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = K; g.stroke(); const G = g.createLinearGradient(14, -20, 46, 22); G.addColorStop(0, '#eef4fa'); G.addColorStop(.45, '#a3b0bf'); G.addColorStop(1, '#56616f'); g.fillStyle = G; g.fill(); g.strokeStyle = '#cfd9e4'; g.lineWidth = 2; g.strokeRect(20, -19, 18, 38); g.strokeStyle = '#6f7c8b'; g.beginPath(); g.moveTo(29, -12); g.lineTo(24, 0); g.lineTo(34, 0); g.lineTo(29, 12); g.stroke();
  });
  const copo = () => hoja('du2copo', 60, 26, g => { const F = m => { g.beginPath(); g.moveTo(-27 * m, 0); g.lineTo(-6, -8 * m); g.lineTo(27 * m, -1); g.lineTo(-3, 8 * m); g.closePath(); }; F(1); g.fillStyle = '#0e3a63'; g.fill(); F(.86); g.fillStyle = '#7fd2ff'; g.fill(); g.beginPath(); g.moveTo(-23, 0); g.lineTo(-6, -6.6); g.lineTo(23, -1); g.closePath(); g.fillStyle = '#eafaff'; g.fill(); });
  const hieloSuelo = () => hoja('du2hielo', 440, 440, g => {   // suelo helado que sale del choque: placa irregular con vetas y borde de escarcha
    const F = (R, s) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = T * i / 90, r = R * (.86 + .1 * sd(s + i % 90) + .05 * sin(a * 7)); g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); }; F(214, 1); g.fillStyle = 'rgba(214,242,255,.5)'; g.fill(); const G = g.createRadialGradient(0, 0, 20, 0, 0, 205); G.addColorStop(0, 'rgba(190,232,255,.95)'); G.addColorStop(.6, 'rgba(96,170,220,.82)'); G.addColorStop(1, 'rgba(60,120,180,.6)'); F(200, 1); g.fillStyle = G; g.fill();
    g.save(); F(200, 1); g.clip(); for (let i = 0; i < 26; i++) { let a = T * i / 26 + sd(i) * .2, x = 0, y = 0; const p = [0, 0]; for (let j = 0; j < 6; j++) { a += (sd(i * 9 + j) - .5) * .8; x += cos(a) * 36; y += sin(a) * 36; p.push(x, y); } g.strokeStyle = i % 2 ? 'rgba(255,255,255,.75)' : 'rgba(20,70,120,.4)'; g.lineWidth = i % 2 ? 1.8 : 3; g.beginPath(); for (let j = 0; j < p.length; j += 2) g.lineTo(p[j], p[j + 1]); g.stroke(); } g.restore();
  }, 1.5);
  V.duragna.s = (z, t) => {
    const c = z.v + .5; if (t < c) { luz(0, 0, 150 * sat(t / c), '140,210,255', .5); return; } const u = t - c, k = sal(sat(u / .4)), al = 1 - sua((t - z.life + .6) / .6); con(al, () => { pinta(hieloSuelo(), 0, 0, z.seed, z.r * k / 205, .8); }); grietas(z.r * .7 * k, z.seed, al, '#8fe0ff', .5 + .3 * sin(t * 9)); luz(0, 0, z.r * .8, '110,190,255', .35 * al);
    for (let i = 0; i < (pocos() ? 10 : 22); i++) { const a = i * 2.4 + z.seed, r = z.r * (.3 + .62 * sd(z.seed + i)), h = sal(sat((u - r / 1500) / .16)) * al, tam = .8 + .8 * sd(i * 5); if (h <= 0) continue; lugar(cos(a) * r, sin(a) * r, 0, 1, () => { sombra(6, 5, 14 * tam, 6 * tam, .3 * h); for (const s of [-.5, .1, .6]) lugar(s * 12 * tam, 0, -PI / 2 + s * .5, 1, () => { ctx.scale(tam * h * (1 - abs(s) * .5), tam * .9); pinta(copo(), 20, 0, 0, 1); }); }); }
  };
  V.duragna.a = (z, t) => {
    const g = ctx, c = z.v + .5, al = 1 - sua((t - z.life + .6) / .6); let u = t - c;
    if (u < 0) {   // las dos armas llegan girando y se traban: chispas de hielo a un lado, rayos al otro
      const f = sat(t / z.v), e = f * f, em = t > z.v ? (t - z.v) / .5 : 0, tr = em > 0 ? 3 * em : 0, ox = sin(t * 90) * tr, oy = cos(t * 77) * tr, giro = (1 - f) * -14;
      luz(0, 0, 50 + 120 * em, '170,220,255', .7); const da2 = atan2(z.ay || 0, z.ax || 1), se = hypot((z.ax || 1) - (z.bx || 0), (z.ay || 0) - (z.by || 0)) > 40 ? da2 : 0, d = 24 - 6 * em;
      lugar((z.ax || 0) * (1 - e) + cos(se) * d * e + ox, (z.ay || 0) * (1 - e) + sin(se) * d * e + oy, se + PI + giro, 1, () => { luz(20, 0, 54, '90,200,255', .8); pinta(HACHA(), -8, 0, 0, 1.35); }); lugar((z.bx || 0) * (1 - e) - cos(se) * d * e - ox, (z.by || 0) * (1 - e) - sin(se) * d * e - oy, se - giro, 1, () => { luz(20, 0, 54, '255,220,110', .7); pinta(MJO(), -8, 0, 0, 1.35); });
      if (em > 0) { for (let i = 0; i < (pocos() ? 3 : 7); i++) { const a = sd(floor(t * 18) + i * 7) * T, r = 50 + 90 * em; chispazo(0, 0, cos(a) * r, sin(a) * r, i * 9, 14, i % 2 ? '#ffe27a' : '#8fe0ff', 2.4); } chispas(18, z.seed + floor(t * 12), (t * 12 % 1) * .3, .3, 500, '#dff6ff'); luz(0, 0, 30 + 40 * em, '255,255,255', 1); } return;
    }
    if (u < .9) { const f = u / .9, R = z.r; if (u < .2) luz(0, 0, R * 1.6, '255,255,255', 1 - u / .2); pon(rafaga(['#1d5fb0', '#58c4ff', '#d8f6ff', '#ffffff'], 5, .3, .15, 51), R * (.3 + .8 * sal(f * 1.6)), z.seed, (1 - f) ** 1.1); pon(anillo(['#58c4ff', '#d8f6ff', '#ffffff'], 7, 52), R * 1.15 * sal(f * 1.2), 1, 1 - f); vuelan(pocos() ? 12 : 34, z.seed, u, .85, 1150, (i, x, y, v, a) => con(1 - v * v, () => pinta(copo(), x, y, atan2(y, x), .7 + .8 * sd(i)))); onoma('¡¡RAGNARÖK!!', 0, -170, 44, '#e2f7ff', '#134a86', u, .9, -.05); }
    con(al, () => {   // ventisca que gira: bandas de aire, astillas de hielo y copos
      const R = z.r, q = sat(u * 2.4), n = pocos() ? 3 : 6; for (let i = 0; i < n; i++) { const a0 = t * (1.5 + .3 * (i % 3)) + i * T / n, r = R * (.42 + .54 * ((i * .37) % 1)) * q, P2 = []; for (let j = 0; j <= 14; j++) { const v = j / 14, a = a0 + v * 1.9; P2.push(cos(a) * r * (1 - .1 * v), sin(a) * r * (1 - .1 * v)); } con(.34, () => cinta(P2, v => (34 + 20 * sd(i)) * sin(PI * v) * v, i % 2 ? '#e8f8ff' : '#a4dcff')); }
      for (let i = 0; i < (pocos() ? 9 : 26); i++) { const s = 1.6 + 1.4 * sd(i), r = R * (.22 + .74 * sd(i * 3 + 1)) * q, a = t * s + i * 2.4, x = cos(a) * r, y = sin(a) * r - 16 * sd(i * 7); pinta(copo(), x, y, a + PI / 2, .45 + .5 * sd(i * 5), .95); }
      if (floor(t * 7) % 3 === 0) for (let i = 0; i < 2; i++) { const a = sd(floor(t * 7) + i) * T, r = R * .7; chispazo(cos(a) * r * .2, sin(a) * r * .2, cos(a + .5) * r, sin(a + .5) * r, i + floor(t * 7), 34, '#a8d8ff', 2.6); }
    });
  };
  V.durayo = { s(z, t) { con(1 - t / .7, () => { luz(0, 0, 90, '150,205,255', .8); grietas(54, z.seed, .8, '#ffe27a', 1 - t * 1.4); }); }, a(z, t) {   // rayo que cae y rompe el hielo
    if (t < .24) { const k = 1 - sat((t - .08) / .16), x = (sd(z.seed) - .5) * 160; con(k, () => { chispazo(x, -430, 0, 0, z.seed, 34, '#6fb4ff', 6); chispazo(x * .4, -210, (sd(z.seed + 4) - .5) * 160, -70, z.seed + 3, 20, '#ffe27a', 2.6); }); luz(0, 0, 90, '255,255,255', k); }
    const f = t / .55; if (f < 1) { pon(rafaga(['#2c6cc0', '#8fd8ff', '#fff3b0', '#ffffff'], 4, .5, .1, 53), 74 * (.4 + .6 * sal(f * 2)), z.seed, (1 - f) ** 1.2); vuelan(pocos() ? 4 : 8, z.seed, t, .6, 420, (i, x, y, v) => con(1 - v, () => pinta(copo(), x, y - 26 * sin(PI * v), i + v * 8, .5 + .4 * sd(i)))); }
  } };
  // ================================================================ 3 · Mega Hadouken
  SI.mega = d => {
    if (!libre(d)) return; const R = jug('karateka'), M = jug('voltio'); let Q, x, y, a;
    if (R && M) { const h = bullets.find(b => b.style === 'hadou' && b.o === R && !b.dead); if (!h) return; const s = bullets.find(b => b.style === 'buster' && b.big >= .95 && b.o === M && !b.dead && hypot(b.x - h.x, b.y - h.y) < h.r + b.r + 26); if (!s) return; Q = R; x = h.x; y = h.y; a = atan2(h.vy, h.vx); h.dead = s.dead = true; h.endBoom = null; }
    else if ((R && activo(R, .4) && socio('voltio', R)) || (M && activo(M, .4) && socio('karateka', M))) { Q = R && activo(R, .4) ? R : M; const e = uno(Q.x, Q.y, 700), o = Q === R ? bullets.find(b => b.style === 'hadou' && b.o === R && !b.dead) : null; a = o ? atan2(o.vy, o.vx) : e ? atan2(e.y - Q.y, e.x - Q.x) : Q.angle; x = o ? o.x : Q.x + cos(a) * 40; y = o ? o.y : Q.y + sin(a) * 40; if (o) { o.dead = true; o.endBoom = null; } }
    else return;
    const al = !(R && M) && socio(Q === R ? 'voltio' : 'karateka', Q); lanza(d, Q, () => { const z = zona('dumega', x, y, 74, 1.42, { mv: 1, a, ox: al ? al.x - x : 0, oy: al ? al.y - y : 0, v: al ? 1 : 0 }); z._g = new Map(); if (al) { al.duoT = .5; al.angle = a; al.recoil = 1; } sfx('dumegacarga'); }, 2);
  };
  const FUND = .42;
  ps.dumega = (z, dt) => {
    if (z.t < FUND) { z.x += cos(z.a) * 60 * dt; z.y += sin(z.a) * 60 * dt; return; } if (!z.ya) { z.ya = 1; tiembla(14); game.flash = max(game.flash, .2); sfx('dumega'); }
    const v = 640, X = z.x + cos(z.a) * v * dt, Y = z.y + sin(z.a) * v * dt; if (X < 40 || Y < 40 || X > WORLD.w - 40 || Y > WORLD.h - 40 || rayClip(z.x, z.y, z.a, 40) < 24) { z.life = min(z.life, z.t); return; } z.x = X; z.y = Y; tiembla(4); if (z.t > FUND + .3) { const c = cos(z.a), s = sin(z.a); if (!vivos(z.x, z.y, 460).some(e => { const l = (e.x - z.x) * c + (e.y - z.y) * s; return l > -30 && abs(-(e.x - z.x) * s + (e.y - z.y) * c) < 170; })) { z.life = min(z.life, z.t); return; } }   // ya no queda nadie delante: revienta
    for (const e of vivos(z.x, z.y, 84)) if ((z._g.get(e) || 0) <= z.t) { z._g.set(e, z.t + .2); da(e, 150, { stun: .3, kb: 14 }, z.x - cos(z.a) * 60, z.y - sin(z.a) * 60); zona('dupix', e.x, e.y, 40, .5); }
  };
  V.dumega = { fin(z) { zona('dumegafin', z.x, z.y, 250, 1.5, { a: z.a }); tiembla(24); game.flash = max(game.flash, .28); sfx('dumegafin'); for (const e of vivos(z.x, z.y, 250)) da(e, 480, { kb: 80, stun: 1 }, z.x, z.y); } };
  const PX = ['#ffffff', '#ffe24a', '#58c4ff', '#1f6cf2'], dado = (x, y, s, c) => { const g = ctx; s = max(2, s); g.fillStyle = K; g.fillRect(x - s / 2 - 1.6, y - s / 2 - 1.6, s + 3.2, s + 3.2); g.fillStyle = c; g.fillRect(x - s / 2, y - s / 2, s, s); };
  function bolaMega(r, t, a) {   // Hadouken azul por fuera con llama hacia atrás; dentro, el plasma amarillo de Mega Man
    const g = ctx; lugar(0, 0, a, 1, () => {
      luz(0, 0, r * 2.9, '70,140,255', .9); for (const [w, l, c, f] of [[1.04, 3.3, '#0c38b4', 0], [.86, 2.7, '#2f86ff', 1], [.58, 2.0, '#9fdcff', 2]]) for (const s of pocos() ? [0] : [-1, 0, 1]) { const P2 = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P2.push(-r * l * u * (s ? .82 : 1), s * r * .55 * (1 - u * .5) + sin(u * 7 - t * 30 + s * 2 + f) * r * .2 * u); } cinta(P2, u => r * 2 * w * (s ? .5 : 1) * (1 - u) ** .8 * (.9 + .1 * sin(u * 16 + t * 40)), c); }
      g.fillStyle = '#0c38b4'; g.beginPath(); g.arc(0, 0, r * 1.06, 0, T); g.fill(); g.fillStyle = '#2f86ff'; g.beginPath(); g.arc(0, 0, r * .96, 0, T); g.fill(); pon(corona(['#2f86ff', '#9fdcff', '#ffffff'], 5, 2.6, 61), r * 1.28, t * 13, .95);
      g.fillStyle = '#ffcf1c'; g.beginPath(); g.arc(r * .06, 0, r * .62, 0, T); g.fill(); g.fillStyle = '#fff2a0'; g.beginPath(); g.arc(r * .1, 0, r * .47, 0, T); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(r * .14, 0, r * .3, 0, T); g.fill();
      for (let k = 0; k < 2; k++) { const P2 = []; for (let i = 0; i <= 12; i++) { const u = i / 12, b = t * (k ? -15 : 17) + k * 2 + u * 3.6; P2.push(cos(b) * r * 1.22, sin(b) * r * 1.22 * .62); } lugar(0, 0, k ? 1 : -.6, 1, () => { cinta(P2, u => 11 * sin(PI * u), k ? '#ffe24a' : '#ffffff'); }); }
    });
    for (let i = 0; i < (pocos() ? 4 : 10); i++) { const f = (t * 2.6 + i / 10) % 1, y = (sd(i * 3 + floor(t * 2.6 + i / 10)) - .5) * 2 * r * 1.1, x = -r * (.6 + 3 * f), c = cos(a), s = sin(a); dado(x * c - y * s, x * s + y * c, 13 * (1 - f), PX[i % 4]); }
  }
  V.dumega.s = (z, t) => { sombra(8, 26, 60 * sat(t / FUND), 30 * sat(t / FUND), .35); luz(0, 0, 200 * sat(t / FUND), '80,150,255', .5); };
  V.dumega.a = (z, t) => {
    if (t < FUND) {   // se funden: el disparo cargado entra por detrás y los cuadraditos se meten dentro
      const f = t / FUND, r = 20 + 46 * sua(f); bolaMega(r, t, z.a); if (z.v && t < .2) { const v = t / .2, x = (z.ox || 0) * (1 - v), y = (z.oy || 0) * (1 - v), a = atan2(-(z.oy || 0), -(z.ox || 1)); lugar(x, y, a, 1, () => { luz(0, 0, 60, '255,226,90', .9); cinta([-70, 0, -30, 0, 14, 0], u => 34 * u, '#ffcf1c'); cinta([-50, 0, -20, 0, 12, 0], u => 20 * u, '#ffffff'); }); }
      for (let i = 0; i < (pocos() ? 8 : 18); i++) { const v = (f * 1.5 + i / 18) % 1, a = i * 2.4, R = 130 * (1 - v); dado(cos(a) * R, sin(a) * R, 4 + 10 * (1 - v), PX[i % 4]); } pon(anillo(['#1f6cf2', '#9fdcff', '#ffffff'], 6, 62), 150 * (1 - f) + 30, t * 5, f); return;
    }
    const u = t - FUND, r = 66 * (1 + .05 * sin(t * 44)) + 12 * sat(u / 1.5); bolaMega(r, t, z.a); if (u < .35) { pon(anillo(['#ffd21c', '#fff2a0', '#ffffff'], 6, 63), 190 * sal(u / .35), 1, 1 - u / .35); luz(0, 0, 220, '255,255,255', 1 - u / .2); }
    for (let i = 0; i < (pocos() ? 1 : 3); i++) { const a = sd(floor(t * 16) + i * 5) * T; chispazo(cos(a) * r * .8, sin(a) * r * .8, cos(a + .8) * r * 1.9, sin(a + .8) * r * 1.9, i * 5, 12, i % 2 ? '#ffe24a' : '#9fdcff', 2.4); } onoma('¡¡MEGA HADOUKEN!!', 0, -132, 34, '#ffe24a', '#0c38b4', u, .9, -.05);
  };
  V.dupix = { a(z, t) { const f = t / .5; pon(rafaga(['#1f6cf2', '#58c4ff', '#ffe24a', '#ffffff'], 4, 0, 0, 64), 62 * (.4 + .6 * sal(f * 2)), z.seed, 1 - f); vuelan(pocos() ? 4 : 7, z.seed, t, .5, 380, (i, x, y, v) => dado(x, y, 12 * (1 - v), PX[i % 4])); } };
  V.dumegafin = { s(z, t) { grietas(z.r * .9, z.seed, 1 - sat((t - .8) / .7), '#58c4ff', 1 - t); }, a(z, t, f) {   // cúpula azul y el corro de esferas de Mega Man que se abre en dos tandas
    const R = z.r, u = t / .8; if (u < 1) { if (t < .18) luz(0, 0, R * 1.6, '255,255,255', 1 - t / .18); pon(rafaga(['#0c38b4', '#2f86ff', '#9fdcff', '#ffffff'], 4, .8, .12, 65), R * (.35 + .8 * sal(u * 1.7)), z.seed, (1 - u) ** 1.1); pon(rafaga(['#d98a00', '#ffd21c', '#fff2a0'], 6, -.5, .1, 66), R * .6 * sal(u * 2), 1, (1 - u) ** 1.4); pon(anillo(['#2f86ff', '#c8ecff', '#ffffff'], 6, 67), R * 1.15 * sal(u), 2, 1 - u); }
    for (let w = 0; w < 2; w++) { const v = (t - .06 - w * .2) / 1.05; if (v <= 0 || v >= 1) continue; for (let i = 0; i < 8; i++) { const a = i * T / 8 + w * PI / 8, r = R * (.25 + 1.15 * v) * (w ? .7 : 1), s = (floor(t * 18) % 2 ? 15 : 12) * (1 - v * .55), x = cos(a) * r, y = sin(a) * r; luz(x, y, s * 2.6, i % 2 ? '110,190,255' : '255,226,90', .8 * (1 - v)); const g = ctx; for (const [c, k] of [[K, 1.18], ['#1f8dff', 1], ['#a8e4ff', .66], ['#ffffff', .36]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, s * k, 0, T); g.fill(); } } }
    vuelan(pocos() ? 10 : 26, z.seed, t, 1, 720, (i, x, y, v) => dado(x, y - 50 * sin(PI * v), 17 * (1 - v), PX[i % 4])); polvo(R * .9, z.seed, t - .2, 1.1, '#aab4c4');
  } };
  // ================================================================ 4 · Concierto a dúo
  const PULSO = .47, NEON = ['43,230,215', '255,84,190', '180,240,60', '255,214,60'];
  SI.rave = d => {
    if (!libre(d)) return; const M = jug('miku'), R = jug('ritmo'), c = M && zones.find(z => z.type === 'concert' && z.o === M && z.t < z.life - 1); let Q, al;
    if (M && R && c && activo(R, .5) && hypot(R.x - c.x, R.y - c.y) < c.r + 60) Q = M; else if (M && R && c && activo(M, .4) && activo(R, 5) && cerca(M, R, 440)) Q = M; else if (M && activo(M, .4) && c && (al = socio('ritmo', M))) Q = M; else if (R && activo(R, .4) && (al = socio('miku', R))) Q = R; else return;
    lanza(d, Q, () => { const z = zona('durave', Q.x, Q.y, 450, PULSO * 17, { mv: 1 }); z._g = new Map(); z._A = Q; z.n = -1; }, PULSO * 17);
  };
  ps.durave = (z, dt) => {
    const A = z._A; if (!A.dead) { z.x += (A.x - z.x) * min(1, dt * 6); z.y += (A.y - z.y) * min(1, dt * 6); } const n = floor(z.t / PULSO), u = z.t - n * PULSO, fuerte = n % 4 === 3;
    if (n !== z.n && n < 17) { z.n = n; z._g.clear(); healAround(z.x, z.y, z.r, 0, null, fuerte ? .05 : .018); tiembla(fuerte ? 13 : 4); sfx(fuerte ? 'duravef' : 'durave', n); if (fuerte) game.flash = max(game.flash, .1); }
    const w = z.r * sat(u / .3); for (const e of vivos(z.x, z.y, w + 10)) if (z._g.get(e) !== n) { z._g.set(e, n); da(e, fuerte ? 150 : 62, fuerte ? { kb: 60, stun: .7 } : { kb: 24 }, z.x, z.y); }
  };
  V.durave = { s(z, t) {   // pista de baile: baldosas en corro que se encienden con el pulso
    const g = ctx, n = floor(t / PULSO), u = t / PULSO - n, ab = sal(sat(t / .4)), al = ab * (1 - sua((t - z.life + .5) / .5)), R = z.r * ab, golpe = (1 - u) ** 2, F = pocos() ? 2 : 4, S = 20; con(al, () => {
      g.fillStyle = '#0d0a24'; g.globalAlpha = al * .84; g.beginPath(); g.arc(0, 0, R + 2, 0, T); g.fill();
      { for (let f = 0; f < F; f++) { const r0 = R * (.24 + .76 * f / F) + 3, r1 = R * (.24 + .76 * (f + 1) / F) - 3; for (let i = 0; i < S; i++) { const m = (i * 7 + f * 3 + n * 5) % 4, on = (i + f + n) % 2 ? .13 : .3 + .55 * golpe, a = i * T / S + (f % 2 ? T / S / 2 : 0), b = a + T / S - .02; g.globalAlpha = al * on; g.fillStyle = `rgb(${NEON[m]})`; g.beginPath(); g.arc(0, 0, r1, a, b); g.arc(0, 0, r0, b, a, true); g.closePath(); g.fill(); } } } g.globalAlpha = al; for (const [w, c] of [[9, '#0d0a24'], [3.5, `rgb(${NEON[n % 4]})`]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, R + 2, 0, T); g.stroke(); }
      const H = pocos() ? 40 : 88; for (let i = 0; i < H; i++) {   // ecualizador que rodea la pista
        const a = i * T / H, h = 10 + 46 * (.25 + .75 * golpe) * abs(sin(i * 1.7 + n * 2.1) * .6 + .4 * sin(i * .6 - t * 8)), c = cos(a), s = sin(a), nb = max(1, floor(h / 9)); for (let j = 0; j < nb; j++) { const r = R + 12 + j * 9; g.globalAlpha = al * (1 - j * .1); g.save(); g.translate(c * r, s * r); g.rotate(a); g.fillStyle = `rgb(${NEON[(floor(j) + n) % 4]})`; g.fillRect(-3.4, -T * R / H * .4, 6.8, T * R / H * .8); g.restore(); }
      }
    });
  }, a(z, t) {
    const g = ctx, n = floor(t / PULSO), u = t - n * PULSO, fuerte = n % 4 === 3, c = NEON[n % 4], R = z.r, al = 1 - sua((t - z.life + .4) / .4), f = u / .42, h = '#' + c.split(',').map(v => (+v).toString(16).padStart(2, '0')).join('');
    if (f < 1 && t < z.life - .3) { pon(anillo([Pulido.mix(h, '#120c30', .45), h, '#ffffff'], 7, 71), (R + 30) * sal(f), n, (1 - f) * (fuerte ? 1 : .75)); if (fuerte) { haces(16, R * (.5 + .5 * sal(f * 1.5)), n, n * .4, 44, [`rgba(${c},.75)`, 'rgba(255,255,255,.4)'], (1 - f) * .9, 46); onoma(['¡¡DROP!!', '¡¡BOOM!!', '¡¡WUB WUB!!', '¡¡OTRA!!'][(n >> 2) % 4], 0, -150, 40, '#ffffff', h, u, .46, n % 8 < 4 ? -.07 : .07); } }
    con(al * .85, () => suma(() => { for (let i = 0; i < (pocos() ? 3 : 6); i++) { const a = sin(t * 1.3 + i * 1.1) * .9 + i * T / 6, r0 = 40, r1 = R * .95, w = .09, q = NEON[(i + n) % 4]; const G = g.createLinearGradient(cos(a) * r0, sin(a) * r0, cos(a) * r1, sin(a) * r1); G.addColorStop(0, `rgba(${q},.55)`); G.addColorStop(1, `rgba(${q},0)`); g.fillStyle = G; g.beginPath(); g.moveTo(cos(a) * r0, sin(a) * r0); g.lineTo(cos(a - w) * r1, sin(a - w) * r1); g.lineTo(cos(a + w) * r1, sin(a + w) * r1); g.closePath(); g.fill(); } }));
    for (let i = 0; i < (pocos() ? 6 : 16); i++) { const v = (t * .55 + sd(i)) % 1, a = i * 2.4 + v * 1.4, r = R * (.12 + .86 * v), s = 13 + 8 * sd(i * 3), x = cos(a) * r, y = sin(a) * r - 24 * abs(sin(t / PULSO * PI)); con(al * sin(PI * v), () => nota(x, y, s, `rgb(${NEON[i % 4]})`, .25 * sin(t * 5 + i), i % 3)); }
  }, fin(z) { zona('duravefin', z.x, z.y, 450, 1.1); sfx('duravefin'); tiembla(16); for (const e of vivos(z.x, z.y, 450)) da(e, 220, { kb: 90, stun: 1 }, z.x, z.y); } };
  function nota(x, y, s, c, rot, m) { const g = ctx; g.save(); g.translate(x, y); g.rotate(rot); const F = () => { g.beginPath(); g.ellipse(0, 0, s * .42, s * .3, -.4, 0, T); if (m === 1) { g.moveTo(s * 1.3, -s * .1); g.ellipse(s * .92, -s * .12, s * .42, s * .3, -.4, 0, T); } g.moveTo(s * .3, -s * .1); g.lineTo(s * .3, -s * 1.35); if (m === 1) { g.lineTo(s * 1.24, -s * 1.5); g.lineTo(s * 1.24, -s * .2); } else if (m === 2) g.quadraticCurveTo(s * .9, -s * 1.1, s * .74, -s * .6); }; g.lineCap = g.lineJoin = 'round'; F(); g.strokeStyle = K; g.lineWidth = s * .34; g.stroke(); F(); g.strokeStyle = c; g.lineWidth = s * .15; g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, s * .42, s * .3, -.4, 0, T); g.fill(); if (m === 1) { g.beginPath(); g.ellipse(s * .92, -s * .12, s * .42, s * .3, -.4, 0, T); g.fill(); } g.restore(); }
  V.duravefin = { a(z, t, f) { NEON.forEach((c, i) => { const u = sat(f * 1.5 - i * .12), h = '#' + c.split(',').map(v => (+v).toString(16).padStart(2, '0')).join(''); if (u > 0 && u < 1) pon(anillo([Pulido.mix(h, '#120c30', .4), h, '#ffffff'], 6, 73 + i), z.r * 1.1 * sal(u), i, 1 - u); }); vuelan(pocos() ? 14 : 40, z.seed, t, 1.05, 860, (i, x, y, v) => con(1 - v * v, () => { if (i % 3) { ctx.save(); ctx.translate(x, y - 60 * sin(PI * v)); ctx.rotate(i + v * 9); ctx.fillStyle = `rgb(${NEON[i % 4]})`; ctx.fillRect(-6, -3.5 * abs(sin(v * 14 + i)) - .6, 12, 7 * abs(sin(v * 14 + i)) + 1.2); ctx.restore(); } else nota(x, y - 40 * sin(PI * v), 17, `rgb(${NEON[i % 4]})`, v * 2, i % 2); })); } };
  // ================================================================ 5 · Telaraña sin salida
  const NP = 7, TIRON = 3.1, FINT = 3.75;
  SI.tela = d => {
    if (!libre(d)) return; const A = jug('aracnido'), S = jug('hechicero'), ab = Q => zones.some(z => z.o === Q && z.type === 'portal' && z.t < z.life); let Q, al;
    if (A && S && activo(A, .5) && (activo(S, 8) || ab(S)) && cerca(A, S, 620)) Q = A; else if (A && S && activo(S, .5) && activo(A, 3.5) && cerca(A, S, 620)) Q = S; else if (A && activo(A, .4) && (al = socio('hechicero', A))) Q = A; else if (S && activo(S, .4) && (al = socio('aracnido', S))) Q = S; else return;
    const W = A && !(al && Q !== A) ? A : al, e = grupo(W.x, W.y, 560, 300), x = e ? (W.x + e.x * 2) / 3 : W.x, y = e ? (W.y + e.y * 2) / 3 : W.y;
    lanza(d, Q, () => {
      const o = {}, a0 = e ? atan2(e.y - W.y, e.x - W.x) : W.angle; for (let i = 0; i < NP; i++) { const a = a0 + PI / NP + i * T / NP, r = 270 + 30 * sd(i * 5); let X = x + cos(a) * r, Y = y + sin(a) * r * .8; for (const q of [...players, ...allies]) { const D = hypot(X - q.x, Y - q.y); if (D < 78) { const b = D > 1 ? atan2(Y - q.y, X - q.x) : a; X = q.x + cos(b) * 80; Y = q.y + sin(b) * 80; } } o['px' + i] = Math.round(clamp(X, 60, WORLD.w - 60)); o['py' + i] = Math.round(clamp(Y, 60, WORLD.h - 60)); } const aw = a0 + 1.2; o.ex = Math.round(W.x + cos(aw) * 74); o.ey = Math.round(W.y + sin(aw) * 74); o.wx = Math.round(W.x); o.wy = Math.round(W.y);
      for (const z of zones) if (z.type === 'net' && z.o === A) z.life = min(z.life, z.t + .25); const z = zona('dutela', x, y, 420, FINT + .15, o); z._n = new Map(); z._i = 0; if (W.res) { W.duoT = FINT; W.angle = aw; } sfx('dutela');
    }, 4);
  };
  ps.dutela = (z, dt) => {
    if (z.t < .5) return; if (z.t < TIRON) {
      z._ac = (z._ac || 0) - dt; if (z._ac > 0) return; z._ac = .075; const l = vivos(z.x, z.y, 560).filter(e => (z._n.get(e) || 0) < (N.grande(e) ? 7 : 2)).sort((p, q) => (z._n.get(p) || 0) - (z._n.get(q) || 0)); if (!l.length) return; const e = l[0], k = z._i++ % NP; z._n.set(e, (z._n.get(e) || 0) + 1); if (z._i > 60) return;
      zona('duhilo', e.x, e.y, 20, TIRON + .62 - z.t, { mv: 1, px: z['px' + k], py: z['py' + k], ta: TIRON - z.t, cola: .2 }, e); luego(.1, () => { if (!e.dead) da(e, 95, { stun: N.grande(e) ? .2 : 1.1 }, null); }); sfx('duhilo');
    } else {
      if (!z.ya) { z.ya = 1; sfx('dutiron'); tiembla(10); } const k = 1 - Math.exp(-dt * 9); for (const [e] of z._n) if (!e.dead) { stun(e, .3); if (!N.grande(e) && z.t < TIRON + .55) { const a = sd(e.x0 || e.r * 7.3 + floor(e.maxHp)) * T, X = z.x + cos(a) * 24, Y = z.y + sin(a) * 24; e.x += (X - e.x) * k; e.y += (Y - e.y) * k; } }
      if (!z.yb && z.t > TIRON + .55) { z.yb = 1; zona('dutelafin', z.x, z.y, 260, 1.5); game.flash = max(game.flash, .2); tiembla(24); sfx('dutelafin'); for (const e of vivos(z.x, z.y, 560)) if (hypot(e.x - z.x, e.y - z.y) < 260 || z._n.has(e)) da(e, 430, { stun: 1.2 }, z.x, z.y); }
    }
  };
  const hiloW = (x0, y0, x1, y1, w, tenso, t, s) => {   // hebra de telaraña: cuelga si no tira de nada y vibra al tensarse
    const d = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, q = d * .13 * (1 - tenso) * (sd(s) > .5 ? 1 : -1) + 7 * tenso * sin(t * 70 + s), P2 = curva(x0, y0, (x0 + x1) / 2 + nx * q, (y0 + y1) / 2 + ny * q, x1, y1, 12), an = m => u => w * m * (1.9 - 3 * u * (1 - u) * (1 + .25 * sin(u * 40 + s)));
    ctx.save(); ctx.translate(3, 7); cinta(P2, an(1.1), 'rgba(12,10,26,.32)'); ctx.restore(); cinta(P2, u => an(1)(u) + 2.2, '#7d86a6'); cinta(P2, an(1), '#f3f6ff'); con(.9, () => { for (let i = 1; i < 6; i++) { const u = i / 6, j = floor(u * 12) * 2, X = P2[j], Y = P2[j + 1], b = atan2(P2[j + 3] - Y, P2[j + 2] - X) + .9; trazo([X - cos(b) * w * 1.2, Y - sin(b) * w * 1.2, X + cos(b) * w * 1.2, Y + sin(b) * w * 1.2], 1.5, '#ffffff'); } });
  };
  const pegote = () => hoja('du2pegote', 70, 70, g => { for (const [c, k, o] of [['#59627d', 1.12, 0], ['#e9eefa', 1, 0], ['#ffffff', .5, -2]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 18; i++) { const a = T * i / 18, r = (i % 2 ? 11 : 19 + 11 * sd(i * 5)) * k; g.quadraticCurveTo(cos(a - .17) * 9 * k + o, sin(a - .17) * 9 * k + o, cos(a) * r + o, sin(a) * r + o); } g.closePath(); g.fill(); } });
  V.duhilo = { a(z, t) { const x0 = z.px - z.x, y0 = z.py - z.y, f = sat(t / .1), te = max(f < 1 ? 1 : 0, 1 - sat((t - .1) / .5) * .9, sat((t - z.ta) / .1)), al = sat((z.life - t) / .14); if (al <= 0) return; con(al, () => { hiloW(x0, y0, x0 * (1 - f), y0 * (1 - f), 3.1, te, t, z.seed); if (f >= 1) { const k = t < .2 ? 1.5 - 5 * (t - .1) : 1; pinta(pegote(), 0, 0, z.seed, .82 * k); } }); } };
  const puerta = (z, i, x, y, t, fin, X, Y) => { const o = (z._p || (z._p = []))[i] || (z._p[i] = { x, y, r: 0 }); o.t = t; o.life = fin; o.r = 40; if (o.qx === undefined) { o.qx = X; o.qy = Y; } if (t > 0 && t < fin) { ctx.save(); drawHcPortal(o, x - z.x, y - z.y); ctx.restore(); } };
  V.dutela = { s(z, t) {
    const al = min(sat(t / .3), sat((z.life - t) / .3)); Mapas.mancha(0, 0, 460, '14,10,26', .42 * al); luz(0, 0, 420, '255,140,50', .14 * al);
    for (let i = 0; i < NP; i++) puerta(z, i, z['px' + i], z['py' + i], t - .12 - i * .045, z.life - .2 - i * .02, z.wx, z.wy); puerta(z, NP, z.ex, z.ey, t - .02, 1.5, z.x, z.y);
    if (t > 1) { const k = sat((t - 1) / 1.6) * al, n = pocos() ? 3 : 5; con(.55 * k, () => { for (let r = 1; r <= n; r++) for (let i = 0; i < NP; i++) { const a = atan2(z['py' + i] - z.y, z['px' + i] - z.x), j = (i + 1) % NP, b = atan2(z['py' + j] - z.y, z['px' + j] - z.x), m = a + angDiff(b, a) / 2, R = 300 * r / n * k; trazo(curva(cos(a) * R, sin(a) * R, cos(m) * R * .8, sin(m) * R * .8, cos(b) * R, sin(b) * R, 5), 2, '#dfe6f4'); } }); }   // entre portal y portal se va tejiendo la red
  }, a(z, t) {
    if (t > .16 && t < 1.35) { const x0 = z.wx - z.x, y0 = z.wy - z.y, x1 = z.ex - z.x, y1 = z.ey - z.y, a = atan2(y1 - y0, x1 - x0), f = sat((t - .16) / .08), al = sat((1.35 - t) / .15); con(al, () => { for (const s of [-6, 6]) hiloW(x0 + cos(a) * 18 - sin(a) * s, y0 + sin(a) * 18 + cos(a) * s, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 6, 1, t, s); }); }   // Spider-Man dispara dentro del portal
    if (t > .25) onoma('¡THWIP!', (z.ex || 0) - z.x, (z.ey || 0) - z.y - 66, 26, '#ffffff', '#b3121f', t - .25, .6, -.1); if (t > TIRON) { const u = t - TIRON; con(sat((z.life - t) / .2), () => { const k = sua(u / .5); pinta(pegote(), 0, 0, z.seed, 1 + 2.6 * k, k); }); }
  } };
  V.dutelafin = { s(z, t) { grietas(z.r * .8, z.seed, 1 - sat((t - .8) / .7), '#ff9a2a', 1 - t); con(1 - sat((t - .9) / .6), () => { for (let i = 0; i < 9; i++) { const a = i * T / 9 + z.seed, r = z.r * (.4 + .6 * sd(i)) * sal(sat(t / .2)); pinta(pegote(), cos(a) * r, sin(a) * r, i, .8 + .8 * sd(i * 3), .85); } }); }, a(z, t, f) {
    const R = z.r, u = t / .75; if (u < 1) { if (t < .16) luz(0, 0, R * 1.4, '255,255,255', 1 - t / .16); pon(rafaga(['#8a1420', '#ec3a44', '#ffc27a', '#ffffff'], 5, .3, .1, 81), R * (.35 + .75 * sal(u * 1.7)), z.seed, (1 - u) ** 1.2); pon(anillo(['#ff8a1c', '#ffd79a', '#ffffff'], 7, 82), R * 1.1 * sal(u), 1, 1 - u); }
    vuelan(pocos() ? 9 : 22, z.seed, t, 1, 760, (i, x, y, v, a) => con(1 - v * v, () => { const b = atan2(y, x); cinta(curva(x - cos(b) * 46 * (1 - v), y - sin(b) * 46 * (1 - v), x + sin(b) * 14 * sin(v * 9 + i), y - cos(b) * 14 * sin(v * 9 + i), x + cos(b) * 20, y + sin(b) * 20, 6), q => 9 * sin(PI * q) * (1 - v * .6), i % 3 ? '#f2f5fc' : '#aab4cc'); })); chispas(24, z.seed, t, .8, 720, '#ffc27a');
    onoma('¡¡THWAAAP!!', 0, -120, 44, '#ffffff', '#b3121f', t, .9, -.06);
  } };
  for (const k in ps) (V[k] || (V[k] = {})).p = ps[k];
  // ---------------------------------------------------------------- sonidos
  Object.assign(SFX_EXTRA, {
    durivcarga: a => { tone(a, 'sine', 110, 620, .62, .08); tone(a, 'triangle', 165, 930, .62, .05); noiseBurst(a, .6, .05, 'bandpass', 1400, 0, .4); }, duriv: a => { noiseBurst(a, .14, .24, 'highpass', 1500); tone(a, 'sine', 130, 34, 1, .26); tone(a, 'sawtooth', 92, 78, 2.6, .05, .05, 700); tone(a, 'sawtooth', 138, 120, 2.6, .035, .05, 1100); noiseBurst(a, 2.6, .1, 'lowpass', 640, .04, .1); },
    duragna: a => { noiseBurst(a, .1, .26, 'highpass', 2600); [1180, 1760, 2510].forEach((f, i) => tone(a, 'triangle', f, f * .97, .9, .05 - i * .012)); tone(a, 'sine', 100, 26, 1.2, .28, .02); noiseBurst(a, 1.3, .2, 'lowpass', 460, .03); for (let i = 0; i < 9; i++) tone(a, 'triangle', 2600 + 300 * sd(i) * 4, 1700, .1, .016, .1 + i * .05); }, durayo: a => { noiseBurst(a, .06, .13, 'highpass', 2600); noiseBurst(a, .4, .1, 'lowpass', 520, .03); tone(a, 'sawtooth', 900, 80, .14, .03, 0, 2600); },
    dumegacarga: a => { for (let i = 0; i < 8; i++) tone(a, 'square', 330 * 1.12 ** i, 350 * 1.12 ** i, .05, .025, i * .05); tone(a, 'sine', 160, 640, .4, .06); }, dumega: a => { tone(a, 'square', 880, 180, .3, .05); tone(a, 'sine', 190, 52, .6, .2); noiseBurst(a, .7, .12, 'bandpass', 900, 0, .2); }, dumegafin: a => { noiseBurst(a, .9, .22, 'lowpass', 560); tone(a, 'sine', 120, 30, .9, .24); for (let i = 0; i < 6; i++) tone(a, 'square', 1200 - i * 130, 500 - i * 50, .09, .022, i * .06); },
    durave: a => { tone(a, 'sine', 150, 46, .2, .2); noiseBurst(a, .04, .06, 'highpass', 6000, PULSO / 2); tone(a, 'sawtooth', 110, 110, .12, .03, PULSO / 2, 900); }, duravef: a => { tone(a, 'sine', 170, 38, .42, .28); noiseBurst(a, .2, .14, 'highpass', 1800); [523, 659, 784, 1047].forEach(f => tone(a, 'sawtooth', f, f, .3, .018, .01, 3200)); }, duravefin: a => { noiseBurst(a, .8, .16, 'highpass', 2400); tone(a, 'sine', 140, 34, .8, .24); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, 'sawtooth', f, f, .7, .02, i * .04, 3600)); },
    dutela: a => { noiseBurst(a, .2, .1, 'highpass', 2600, .16); tone(a, 'sine', 380, 1300, .14, .05, .16); for (let i = 0; i < 6; i++) noiseBurst(a, .1, .05, 'bandpass', 3200, .1 + i * .05); }, duhilo: a => { noiseBurst(a, .06, .06, 'highpass', 3400); tone(a, 'sine', 700, 1500, .06, .025); }, dutiron: a => { tone(a, 'sawtooth', 90, 340, .5, .06, 0, 1400); noiseBurst(a, .5, .06, 'bandpass', 2200, 0, .5); }, dutelafin: a => { noiseBurst(a, .12, .22, 'highpass', 1700); noiseBurst(a, .8, .2, 'lowpass', 520, .02); tone(a, 'sine', 120, 32, .7, .24); },
  });
})();
