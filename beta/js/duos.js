'use strict';
// =============================================================== ultis combinadas (24-12-2026, beta): reglas
// Nadie se fusiona: cada uno sigue siendo quien es y la combinación salta sola cuando sus técnicas coinciden en el campo (el aliento de Godzilla da en el hacha
// de Kong, los dominios de Gojo y Sukuna se tocan…). El dibujo está en duos-vista.js.
//   Q.duU = cuándo lanzó su última ulti · Q.haT/haC = hacha de Kong cargada (segundos y estilo de Godzilla) · Q.duoB = segundos que va dentro de la bola
//   game.du = { i, t } presentación en pantalla · game._du[k] = hasta cuándo no se repite · al.duoT = el aliado está actuando en una combinada
// La pareja puede ser un compañero o un personaje rescatado del cristal (allies con res): ese hace su parte cuando lanzas tu ulti a su lado.
const Duos = (() => {
  const { sin, cos, PI, min, max, hypot, atan2, floor } = Math, T = PI * 2, { zona, V, da, vivos, luego, tiembla } = Nuevas;
  const L = [
    { k: 'hacha', a: 'kaiju', b: 'kong', n: 'Hacha atómica', c: ['47,140,255', '224,138,60'], como: 'Mientras Godzilla dispara su <b>aliento</b>, Kong lanza el <b>Salto del rey</b> por delante: planta el hacha, el aliento la carga y salta a abrir el suelo. Si el aliento le da antes, el hacha se queda cargada 6 s.' },
    { k: 'dominios', a: 'infinito', b: 'boxeador', n: 'Choque de dominios', c: ['120,170,255', '239,60,60'], como: 'Gojo abre su <b>Vacío sin límites</b> y Sukuna su <b>Santuario malévolo</b> (Q, y otra vez Q) de forma que se toquen: ninguno cede y el campo se parte en dos.' },
    { k: 'bola', a: 'saltarin', b: 'centella', n: 'Superestrella sónica', c: ['255,80,60', '60,130,255'], como: 'Mario lleva la <b>Superestrella</b> y se mete en el <b>Tornado</b> de Sonic (o Sonic lo embiste): los dos ruedan juntos, rebotando de enemigo en enemigo.' },
    { k: 'trueno', a: 'armadura', b: 'tronador', n: 'Unirrayo al 400 %', c: ['110,220,255', '255,214,90'], como: 'Iron Man lanza el <b>Unirrayo</b> durante la <b>Tormenta divina</b> de Thor (o mientras Thor le da con su rayo): la armadura se sobrecarga y el haz arrastra relámpagos.' },
    { k: 'rasen', a: 'elastico', b: 'shinobi', n: 'Gomu Gomu no Rasengan', c: ['255,96,90', '255,150,40'], como: 'Luffy suelta su <b>ulti</b> junto a Naruto en <b>Modo Kurama</b>: Naruto le forma un Rasengan enorme en la palma y el brazo sale disparado con él.' },
    { k: 'porta', a: 'cientifico', b: 'hechicero', n: 'Laberinto de portales', c: ['150,230,40', '255,150,40'], como: 'Con la <b>Dimensión verde</b> de Rick abierta, Doctor Strange detiene el <b>tiempo</b> o abre un <b>portal</b>: el suelo se llena de portales y los enemigos no dejan de caer de uno a otro.' },
  ];
  const uno = (x, y, r) => Nuevas.cerca(1, r, x, y)[0], ESPERA = 14, CARGA = 6, ST = ['mv', 'shin', 'm1', 'ult', 'earth', 'sg'], ALI = 540;
  const fam = Q => Q.c.de || Q.c.id, jug = id => players.find(q => !q.dead && !q.fusKind && fam(q) === id), activo = (Q, s) => game.t - (Q.duU ?? -99) < s;
  const socio = (id, Q, R) => allies.find(al => al.res && !al.dead && !(al.duoT > 0) && fam(al) === id && hypot(al.x - Q.x, al.y - Q.y) < (R || ALI));
  const quien = id => jug(id) || allies.find(al => al.res && !al.dead && fam(al) === id);   // para dibujar: dónde está cada uno ahora
  const cerca = (A, B, r) => hypot(A.x - B.x, A.y - B.y) < r;
  const parejas = Q => { const f = fam(Q); return L.filter(q => q.a === f || q.b === f).map(d => d.a === f ? d.b : d.a); };   // hay quien tiene más de una
  const pareja = Q => { const l = parejas(Q); return l.find(k => quien(k)) || l[floor(game.t / 40) % l.length] || ''; };
  const libre = d => !((game._du || (game._du = {}))[d.k] > game.t);
  // empieza: presentación, nadie carga la ulti con esto y ninguna de las dos partes se repite en un rato
  function lanza(d, Q, fn, dura) {
    game._du[d.k] = game.t + ESPERA; game.du = { i: L.indexOf(d), t: 0 }; game.flash = max(game.flash, .22); tiembla(14); sfx('duotit');
    for (const q of players) if (fam(q) === d.a || fam(q) === d.b) q.ultLockT = max(q.ultLockT || 0, game.t + dura + 1);
    withPlayer(Q, fn);
  }
  // ---------------------------------------------------------------- cuándo salta cada una
  const quemando = G => G.breath && G.breath.phase === 'fire' && !G.breath.twin;
  const toca = (G, K) => { const b = G.breath, dx = K.x - G.x, dy = K.y - G.y, l = dx * cos(b.ang) + dy * sin(b.ang), m = Math.abs(-dx * sin(b.ang) + dy * cos(b.ang)); return l > 0 && l < (b.len || 0) + 60 && m < 34 + asP(G, beamWidthNow) * (b.wide || 1) / 2 + K.r; };
  const enfrente = (G, K) => { const D = hypot(K.x - G.x, K.y - G.y), a = atan2(K.y - G.y, K.x - G.x); return D > 90 && D < 760 && Math.abs(angDiff(a, G.breath.ang)) < .85 && rayClip(G.x, G.y, a, D) > D - 30; };   // el aliento se gira un poco para dar en el hacha
  const estilo = G => max(0, ST.indexOf(gzOf(G)));
  const SI = {
    hacha(d) {
      const G = jug('kaiju'), K = jug('kong');
if (!libre(d)) return;
      if (G && K && !K.jump && quemando(G) && toca(G, K)) { const v = K.haT || 0; K.haT = min(CARGA, v + 11 * DT); K.haC = estilo(G); if (v < .1) sfx('ducarga'); if (v < CARGA - .4 && K.haT >= CARGA - .4 && !(K._haA > game.t)) { K._haA = game.t + 4; withPlayer(K, () => { addText(K.x, K.y - 64, '¡Hacha cargada!', '#8fd8ff', 20, true, 1.3); Nuevas.pose('call', .6); }); } }
      if (K && K.jump && K.jump.h >= 150 && !K.jump.du) {   // Salto del rey: antes de saltar se planta y el hacha se traga el aliento
        const real = G && quemando(G) && enfrente(G, K), lista = K.haT > 1, al = real || lista ? null : socio('kaiju', K); if (!real && !lista && !al) return; const D2 = real ? G : al, ca = real ? .95 : al ? 1.05 : .45, v = real ? estilo(G) : al ? 0 : K.haC;
        lanza(d, K, () => {
          const j = K.jump; j.du = 1; j.t = j.total = 1.05; K.x = j.sx; K.y = j.sy; if (K._leap) K._leap = () => { for (const e of vivos(P.x, P.y, 240)) da(e, 380, { kb: 60, stun: 1 }); };   // su caída de siempre, sin su polvo
          K.hurtCd = 0; K.duoI = ca + 1.45; K.haT = 0; const z = zona('dusalto', K.x, K.y, 40, ca + 1.35, { mv: 1, v, ca, dur: 1.05, al: 0, rz: al ? 1 : 0, luz: D2 ? 1 : 0, a: K.angle, g: D2 ? atan2(D2.y - K.y, D2.x - K.x) : K.angle }); z._K = K; z._G = real ? G : null; z._A = al; sfx('ducarga');
        }, 4); return;
      }
      if (G && quemando(G) && G.breath.total - G.breath.t > .3) {   // Kong rescatado: se pone él delante del aliento
        const al = socio('kong', G); if (!al) return; const b = G.breath, e = vivos(G.x, G.y, 620).sort((p, q) => vivos(q.x, q.y, 200).length - vivos(p.x, p.y, 200).length)[0]; if (!e) return; let R = 0; for (const r of [310, 280, 340, 250, 220, 190]) if (sitioLibre(G.x + cos(b.ang) * r, G.y + sin(b.ang) * r, 22) && rayClip(G.x, G.y, b.ang, r) >= r - 6) { R = r; break; } if (!R) return;
        const X = G.x + cos(b.ang) * R, Y = G.y + sin(b.ang) * R, ca = 1.15;
        lanza(d, G, () => { al.duoT = ca + 1.1; const z = zona('dusalto', al.x, al.y, 40, ca + 1.1, { mv: 1, v: estilo(G), ca, dur: 1.05, al: 1, rz: 0, luz: 1, a: atan2(e.y - Y, e.x - X), g: b.ang + PI }); z._al = al; z._G = G; z._d = [X, Y, e.x, e.y]; z._0 = [al.x, al.y]; sfx('ducarga'); }, 4);
      }
    },
    dominios(d) {
      if (!libre(d)) return; const Z = k => zones.find(z => z.type === 'domain' && z.kind === k && z.hp > 0 && z.t > DOMAIN_GROW && z.t < z.life - .2), v = Z('void'), s = Z('shrine'); let A, B, x, y;
      if (v && s) { if (hypot(v.x - s.x, v.y - s.y) > v.r + s.r + 40) return; A = v.o; B = s.o; x = (v.x + s.x) / 2; y = (v.y + s.y) / 2; }
      else if (v || s) { const z = v || s; if (z.t < DOMAIN_GROW + .35) return; const al = socio(v ? 'boxeador' : 'infinito', z.o, 620); if (!al) return; A = v ? z.o : al; B = v ? al : z.o; x = z.x; y = z.y; }
      else return;
      const a = cerca(A, B, 8) ? 0 : atan2(B.y - A.y, B.x - A.x);
      for (const z of [v, s]) if (z) { z.life = z.t; for (const e of enemies) if (e.inShell === z.sid) e.inShell = 0; }
      lanza(d, (v || s).o, () => zona('duchoque', x, y, 560, 5.4, { a }), 5.4); game.flash = max(game.flash, .4);
    },
    bola(d) {
      if (!libre(d)) return; const M = jug('saltarin'), S = jug('centella'); let Q, al;
      if (M && S && activo(M, 8) && (activo(S, 6) || S.rush) && cerca(M, S, 190)) Q = S; else if (M && activo(M, 1) && (al = socio('centella', M))) Q = M; else if (S && activo(S, 1) && (al = socio('saltarin', S))) Q = S; else return;
      const van = al ? [Q] : [M, S], x = al ? Q.x : (M.x + S.x) / 2, y = al ? Q.y : (M.y + S.y) / 2;
      lanza(d, Q, () => { for (const q of van) { q.duoB = 9; q.rush = q.dash = null; q.spinCharge = null; } for (const z of zones) if (z.type === 'tornado' && van.includes(z.o)) z.life = z.t; if (al) al.duoT = 9; const z = zona('dubola', x, y, 46, 5, { mv: 1, a: Q.angle, hitT: 0 }); z._van = van; z._al = al; z._n = 0; z._g = new Map(); }, 5);
    },
    trueno(d) {
      if (!libre(d)) return; const I = jug('armadura'), H = jug('tronador'); let Q, A, propio = 0;
      if (I && H && activo(I, 3.6) && (activo(H, 6) || H.thorBeam > 0) && cerca(I, H, 640)) { Q = A = I; propio = I.breath ? 0 : 1; }
      else if (I && activo(I, .6) && socio('tronador', I)) { Q = A = I; propio = I.breath ? 0 : 1; }
      else if (H && activo(H, .6) && (A = socio('armadura', H))) { Q = H; propio = 1; } else return;
      if (I === A && activo(I, .15) && !I.breath) return;
      lanza(d, Q, () => { const z = zona('dutrueno', A.x, A.y, 40, propio ? 3.4 : 6, { mv: 1, a: A.angle || 0, propio, len: 0 }); z._A = A; }, 4.5);
    },
    rasen(d) {
      if (!libre(d)) return; const F = jug('elastico'), N = jug('shinobi'); let A, Q;
      if (F && N && activo(F, 9) && activo(N, 10) && (activo(F, .5) || activo(N, .5)) && cerca(F, N, 330)) A = Q = F; else if (F && activo(F, .5) && socio('shinobi', F)) A = Q = F; else if (N && activo(N, .5) && (A = socio('elastico', N))) Q = N; else return;
      const e = uno(A.x, A.y, 700), a = A === Q ? Q.angle : e ? atan2(e.y - A.y, e.x - A.x) : Q.angle;
      lanza(d, Q, () => { if (A.windup && A.windup.kind === 'prodigio') A.windup = null; A.duoI = 1.55; if (A.res) A.duoT = 1.9; else A.animLock = 1.1; const z = zona('durasen', A.x, A.y, 60, 2, { mv: 1, a, len: 0, al: A.res ? 1 : 0 }); z._A = A; }, 3);
    },
    porta(d) {
      if (!libre(d)) return; const R = jug('cientifico'), H = jug('hechicero'), abierto = (Q, k) => zones.some(z => z.o === Q && z.type === k && z.t < z.life); let Q;
      if (R && H && ((activo(R, 4) && (activo(H, 8) || abierto(H, 'portal'))) || (activo(H, 8) && abierto(R, 'rift')))) Q = activo(R, 4) ? R : H; else if (R && activo(R, .6) && socio('hechicero', R)) Q = R; else if (H && activo(H, .6) && socio('cientifico', H)) Q = H; else return;
      const rf = zones.find(z => z.type === 'rift' && z.t < z.life), e = uno(Q.x, Q.y, 620), x = rf ? rf.x : e ? (Q.x + e.x) / 2 : Q.x, y = rf ? rf.y : e ? (Q.y + e.y) / 2 : Q.y;
      lanza(d, Q, () => {
        for (const z of zones) if (z.type === 'rift' || (z.type === 'portal' && z.o === H)) z.life = min(z.life, z.t + .3); const o = { n: 0 }, lug = [];
        for (let i = 0; i < 60 && lug.length < 9; i++) { const a = i * 2.4 + Q.angle, r = 70 + 390 * Math.sqrt((i + 1) / 40), X = x + cos(a) * min(430, r), Y = y + sin(a) * min(430, r); if (sitioLibre(X, Y, 30) && pfReachable(X, Y) && lug.every(p => hypot(p[0] - X, p[1] - Y) > 145)) lug.push([X, Y]); }
        if (lug.length < 2) lug.push([x, y], [Q.x, Q.y]); lug.forEach((p, i) => { o['px' + i] = Math.round(p[0]); o['py' + i] = Math.round(p[1]); }); o.n = lug.length; const z = zona('duporta', x, y, 560, 5.6, o); z._e = new Map();
      }, 5.6);
    },
  };
  // ---------------------------------------------------------------- lo que hace cada una (P = quien la lanza)
  const ps = {};
  ps.dusalto = (z, dt) => {
    const G = z._G, al = z._al, K = z._K;
    if (z.t < z.ca) {   // cargando: Kong plantado, el aliento muere en el hacha
      if (al) { const f = min(1, z.t / .24), o = z._0; z.x = o[0] + (z._d[0] - o[0]) * f; z.y = o[1] + (z._d[1] - o[1]) * f; al.x = z.x; al.y = z.y; al.duoT = .3; al.angle = z.g; }
      else { if (!K || K.dead || !K.jump) { z.life = z.t; return; } K.jump.t = K.jump.total; K.x = z.x; K.y = z.y; }
      if (z._A && !z._A.dead) { z._A.angle = z.g + PI; z._A.duoT = .3; }
      const b = G && !G.dead && G.breath; if (b && (!al || z.t > .16)) { const D = hypot(z.x - G.x, z.y - G.y); b.tope = max(20, D - (b.eye || 14) - 122); b.t = max(b.t, .3); b.ang += clamp(angDiff(atan2(z.y - G.y, z.x - G.x), b.ang), -7 * dt, 7 * dt); } tiembla(4); return;
    }
    if (!z.y1) { z.y1 = 1; if (G && G.breath) { G.breath.tope = 0; G.breath.t = min(G.breath.t, .12); } game.flash = max(game.flash, .14); tiembla(15); sfx('dupum'); }
    if (al) { const f = min(1, (z.t + dt - z.ca) / z.dur), d = z._d; z.x = d[0] + (d[2] - d[0]) * f; z.y = d[1] + (d[3] - d[1]) * f; al.x = z.x; al.y = z.y; al.duoT = .3; al.angle = z.a; if (f < 1) return; } else { z.x = P.x; z.y = P.y; if (P.jump) return; }
    if (z.ya) return; z.ya = 1; z.life = min(z.life, z.t + .05); const X = z.x, Y = z.y, v = z.v; zona('duhacha', X, Y, 480, 2.4, { a: z.a, v }); game.flash = max(game.flash, .35); tiembla(26); sfx('duhacha');
    for (const e of vivos(X, Y, 300)) da(e, 450, { stun: 1.3, kb: 60 }, X, Y); luego(.28, () => { for (const e of vivos(X, Y, 480)) da(e, 300, { stun: .5, kb: 50 }, X, Y); tiembla(14); });
  };
  ps.duchoque = (z, dt) => {
    const c = cos(z.a), s = sin(z.a); z._ac = (z._ac || 0) - dt; if (z.t > .35 && z.t < 4.6 && z._ac <= 0) { z._ac = .25; for (const e of vivos(z.x, z.y, z.r)) { const l = (e.x - z.x) * c + (e.y - z.y) * s; if (Math.abs(l) < 46) da(e, 85, { stun: .3 }); else if (l < 0) da(e, 38, { stun: .35 }); else da(e, 45, { slow: .5 }); } tiembla(4); if (floor(z.t * 4) % 3 === 0) sfx('ducorte'); }
    if (!z.ya && z.t >= 4.6) { z.ya = 1; game.flash = max(game.flash, .5); tiembla(28); sfx('duroto'); for (const e of vivos(z.x, z.y, z.r + 40)) da(e, 380, { kb: 70, stun: .8 }, z.x, z.y); }
  };
  ps.dubola = (z, dt) => {
    const lista = vivos(z.x, z.y, 760).filter(e => e !== z._u), van = z._van; let o = z._o; if (!o || o.dead || o === z._u) o = z._o = lista.sort((p, q) => (z._n > 3 ? Nuevas.sd(p.x + z._n) - Nuevas.sd(q.x + z._n) : hypot(p.x - z.x, p.y - z.y) - hypot(q.x - z.x, q.y - z.y)))[0] || null;
    if (!o && !z._v) { const a = z.a + 2.2, r = 170, X = z.x + cos(a) * r, Y = z.y + sin(a) * r; z._v = [clamp(X, 40, WORLD.w - 40), clamp(Y, 40, WORLD.h - 40)]; }
    const X = o ? o.x : z._v[0], Y = o ? o.y : z._v[1], d = hypot(X - z.x, Y - z.y), v = 980 * dt; z.a = atan2(Y - z.y, X - z.x); z.hitT = (z.hitT || 0) + dt; const l = min(d, v); z.x += cos(z.a) * l; z.y += sin(z.a) * l;
    if (d < v + 24) { z._v = null; z._o = null; z._u = o; if (o) { z._n++; z.hitT = 0; z.kick = 1; for (const e of vivos(z.x, z.y, 84)) if ((z._g.get(e) || 0) <= z.t) { z._g.set(e, z.t + .3); da(e, 110, { stun: .35, kb: 26 }, z.x, z.y); } zona('dubotin', z.x, z.y, 60, .95, { v: z._n }); tiembla(6); sfx(z._n % 2 ? 'dumoneda' : 'duanillo'); } else z._u = null; }
    for (const q of van) { q.x = clamp(z.x, q.r, WORLD.w - q.r); q.y = clamp(z.y, q.r, WORLD.h - q.r); q.duoB = .3; q.angle = z.a; } if (z._al) { z._al.x = z.x; z._al.y = z.y; z._al.duoT = .3; }
  };
  const finBola = z => {
    const van = z._van || []; for (const q of van) { q.duoB = 0; q.hurtCd = max(q.hurtCd || 0, .8); withPlayer(q, () => { pushOutSolids(P); asienta({ x: z.x, y: z.y, r: 10 }, 30); }); } van.forEach((q, i) => { if (i) { const X = q.x + 44, Y = q.y; if (sitioLibre(X, Y, q.r)) q.x = X; } }); if (z._al) z._al.duoT = 0;
    zona('dubolafin', z.x, z.y, 240, 1.4); for (const e of vivos(z.x, z.y, 240)) da(e, 340, { kb: 90, stun: 1 }, z.x, z.y); game.flash = max(game.flash, .25); tiembla(20); sfx('dufinbola');
  };
  ps.dutrueno = (z, dt) => {
    const A = z._A, b = A.breath; if (!A || A.dead) { z.life = z.t; return; } z.x = A.x; z.y = A.y;
    if (z.propio) { const e = uno(z.x, z.y, 800); if (e) z.a += clamp(angDiff(atan2(e.y - z.y, e.x - z.x), z.a), -2.4 * dt, 2.4 * dt); else if (!A.res) z.a = A.angle; if (A.res) A.angle = z.a; z.len = z.t < .9 ? 0 : min(900, z.len + 4200 * dt); if (z.len) z.len = rayAncho(z.x, z.y, z.a, z.len, 34); if (!z.ya && z.len > 0) { z.ya = 1; sfx('beam', 2.4); sfx('duunir'); tiembla(16); } }
    else if (!b) { z.life = min(z.life, z.t + .12); return; } else { z.a = b.ang; z.len = b.phase === 'fire' ? b.len || 0 : 0; if (z.len > 0 && !z.ya) { z.ya = 1; sfx('duunir'); tiembla(16); addText(A.x, A.y - 62, '¡Potencia al 400 %!', '#ffe27a', 21, true, 1.4); } }
    if (z.len < 5) return; tiembla(5); z._ac = (z._ac || 0) - dt; if (z._ac > 0) return; z._ac = .15; const c = cos(z.a), s = sin(z.a), toc = [];
    for (const e of vivos(z.x, z.y, z.len + 60)) { const l = (e.x - z.x) * c + (e.y - z.y) * s, m = Math.abs(-(e.x - z.x) * s + (e.y - z.y) * c); if (l > 0 && l < z.len + e.r && m < 50 + e.r) { da(e, z.propio ? 62 : 36, { stun: .2 }); toc.push(e); } }
    const e0 = toc[floor(Math.random() * toc.length)]; if (e0) { let u = e0; const ya = new Set(toc); for (let i = 0; i < 3; i++) { const n = Nuevas.cerca(8, 230, u.x, u.y).find(e => !ya.has(e)); if (!n) break; ya.add(n); bolts.push({ pts: [{ x: u.x, y: u.y }, { x: n.x, y: n.y }], t: 0, life: .2, w: 'tronador' }); da(n, 40, { stun: .3 }); u = n; } }
  };
  // el Rasengan revienta en el grupo más grande que haya en su línea
  const alcance = z => { const c = cos(z.a), s = sin(z.a); let R = 460, m = 1; for (const e of vivos(z.x, z.y, 640)) { const l = (e.x - z.x) * c + (e.y - z.y) * s, w = Math.abs(-(e.x - z.x) * s + (e.y - z.y) * c), n = vivos(z.x + c * l, z.y + s * l, 210).length; if (l > 200 && w < 150 && n > m) { m = n; R = min(620, l + 20); } } return R; };
  ps.durasen = (z, dt) => {
    const A = z._A, R = z._R || (z._R = alcance(z)), t = z.t; if (A && !A.dead) { z.x = A.x; z.y = A.y; if (A.res) { A.duoT = .3; A.angle = z.a; } }
    z.len = t < .62 ? 0 : t < .8 ? R * (1 - (1 - (t - .62) / .18) ** 2) : t < 1.12 ? R : max(0, R * (1 - ((t - 1.12) / .4) ** 2)); if (t > .1 && !z.y1) { z.y1 = 1; sfx('durasen'); }
    if (t > .62 && t < .84) { const c = cos(z.a), s = sin(z.a); z._e = z._e || new Set(); for (const e of vivos(z.x, z.y, z.len + 90)) { if (z._e.has(e)) continue; const l = (e.x - z.x) * c + (e.y - z.y) * s, m = Math.abs(-(e.x - z.x) * s + (e.y - z.y) * c); if (l > 0 && l < z.len + 70 && m < 78 + e.r) { z._e.add(e); da(e, 620, { kb: 60, stun: .8 }, z.x, z.y); } } }
    if (t > .8 && !z.ya) { z.ya = 1; const X = z.x + cos(z.a) * R, Y = z.y + sin(z.a) * R; zona('durasenfin', X, Y, 250, 1.6); game.flash = max(game.flash, .3); tiembla(24); sfx('nuke'); for (const e of vivos(X, Y, 250)) da(e, 560, { stun: 1 }, X, Y); }
  };
  ps.duporta = (z, dt) => {
    if (z.t < .5 || z.t > 4.9) { if (z.t > 4.9 && !z.ya) { z.ya = 1; tiembla(18); sfx('duportfin'); for (const e of vivos(z.x, z.y, 600)) da(e, 260, { stun: 1 }, z.x, z.y); zona('duportafin', z.x, z.y, 420, 1); } return; } let n = 0;
    for (const e of vivos(z.x, z.y, 600)) {
      const m = z._e.get(e) || 0; if (m > z.t) continue; let i = 0, d = 1e9; for (let k = 0; k < z.n; k++) { const q = hypot(e.x - z['px' + k], e.y - z['py' + k]); if (q < d) { d = q; i = k; } }
      if (Nuevas.grande(e)) { z._e.set(e, z.t + .5); da(e, 120, null); zona('dugolpe', e.x, e.y, 60, .55, { v: i % 2 }); continue; }   // los grandes no caben: les llueve encima lo que sale de otro portal
      if (d > 40) { const v = min(d, (190 + 26000 / (d + 60)) * dt); e.x += (z['px' + i] - e.x) / d * v; e.y += (z['py' + i] - e.y) / d * v; if (d > 60) continue; }
      if (n++ > 5) continue; const j = (i + 1) % z.n;   // cada uno lleva siempre al mismo: es el que se ve por él
       z._e.set(e, z.t + .75); stun(e, .85); const X = z['px' + j], Y = z['py' + j]; zona('ducaida', e.x, e.y, 30, .62, { v: i % 2 }, e); if (floor(z.t * 5) !== z._s) { z._s = floor(z.t * 5); sfx('duport'); }
      luego(.2, () => { if (e.dead) return; e.x = X + rand(-12, 12); e.y = Y + rand(-12, 12); }); luego(.56, () => { if (!e.dead) { da(e, 135, null); burst(e.x, e.y, '#cbd5b0', 6, 150, 3); } });
    }
  };
  for (const k in ps) (V[k] || (V[k] = {})).p = ps[k]; V.dubola.fin = finBola;
  // ---------------------------------------------------------------- bucle
  function dentro(dt) { if (!(P.duoB > 0)) return false; P.duoB = max(0, P.duoB - dt); if (P.star > 0) P.star = max(0, P.star - dt); P.moving = false; return true; }   // dentro de la bola ni se anda ni se ataca
  let DT = .016;
  function paso(dt) {
    DT = dt;
    if (game.du && (game.du.t += dt) > DURA) game.du = null; for (const Q of players) if (Q.duoI > 0) Q.duoI -= dt; for (const Q of players) if (Q.haT > 0) Q.haT = Q.dead ? 0 : max(0, Q.haT - dt); for (const al of allies) if (al.duoT > 0) al.duoT -= dt;
    if (game.lobby || game.trial || game.mode === 'hielo' || Jefes.quieto()) return; for (const d of L) SI[d.k](d);
  }
  const DURA = 1.7, red = dt => { if (game.du && (game.du.t += dt) > DURA) game.du = null; };
  // Laboratorio: trae a tu pareja sin tener que rescatarla
  function trae(id) { const c = charById(id); if (!c || !P) return; allies = allies.filter(a => !(a.res && a.c.id === id)); allies.push({ c, x: P.x + 90, y: P.y + 30, r: c.r, hp: 9999, maxHp: 9999, t: 600, angle: P.angle, fireCd: .6, hurtCd: .8, swing: 1, recoil: 0, res: 1 }); banner(`${c.name} está contigo`, 'Lanza tu ulti a su lado'); }
  Object.assign(SFX_EXTRA, {
    duotit: a => { noiseBurst(a, .25, .13, 'lowpass', 500); tone(a, 'sine', 110, 44, .4, .17); [392, 587, 784].forEach((f, i) => tone(a, 'sawtooth', f, f, .3, .022, .05 + i * .05, 2200)); noiseBurst(a, .4, .05, 'highpass', 3800, .1); },
    ducarga: a => { tone(a, 'sine', 90, 420, .7, .08); tone(a, 'triangle', 640, 1500, .6, .03, .1); noiseBurst(a, .6, .05, 'bandpass', 1900, .1, .3); },
    duhacha: a => { noiseBurst(a, .12, .22, 'highpass', 1800); noiseBurst(a, 1.1, .24, 'lowpass', 420); tone(a, 'sine', 92, 26, 1.1, .26); tone(a, 'sawtooth', 210, 48, .8, .06, .03, 900); noiseBurst(a, .9, .08, 'bandpass', 900, .25, .1); },
    ducorte: a => { noiseBurst(a, .09, .09, 'highpass', 3600); tone(a, 'sawtooth', 1500, 300, .1, .02, 0, 3800); }, duroto: a => { noiseBurst(a, .5, .16, 'highpass', 3000); for (let i = 0; i < 10; i++) tone(a, 'triangle', 1500 + 260 * i, 1200 + 240 * i, .14, .018, i * .03); noiseBurst(a, 1.1, .2, 'lowpass', 360, .05); tone(a, 'sine', 80, 28, 1, .2, .05); },
    dumoneda: a => { tone(a, 'square', 988, 988, .07, .03); tone(a, 'square', 1319, 1319, .22, .03, .07); noiseBurst(a, .06, .1, 'lowpass', 900); }, duanillo: a => { tone(a, 'sine', 1568, 1568, .1, .045); tone(a, 'sine', 2093, 2093, .28, .045, .06); noiseBurst(a, .06, .1, 'lowpass', 900); },
    dufinbola: a => { noiseBurst(a, .6, .18, 'lowpass', 700); tone(a, 'sine', 120, 40, .6, .2); [784, 988, 1175, 1568].forEach((f, i) => tone(a, 'square', f, f, .13, .022, i * .07, 3000)); },
    duunir: a => { noiseBurst(a, .15, .2, 'highpass', 1500); tone(a, 'sawtooth', 70, 150, 2.4, .05, 0, 900, .1); for (let i = 0; i < 9; i++) noiseBurst(a, .05, .09, 'highpass', 2600, .1 + i * .26); },
    durasen: a => { noiseBurst(a, .7, .09, 'bandpass', 900, 0, .4); tone(a, 'sine', 180, 900, .6, .04); tone(a, 'triangle', 220, 1100, .6, .025, .04); tone(a, 'sine', 90, 340, .2, .12, .6); noiseBurst(a, .25, .14, 'lowpass', 800, .62); },
    duport: a => { tone(a, 'sine', 640, 180, .16, .05); tone(a, 'sine', 210, 720, .16, .045, .2); noiseBurst(a, .12, .04, 'bandpass', 1600, .2); }, duportfin: a => { tone(a, 'sine', 900, 60, .5, .09); noiseBurst(a, .6, .14, 'lowpass', 600, .2); tone(a, 'sine', 90, 34, .5, .16, .25); },
  });
  return { L, SI, ST, DURA, fam, quien, pareja, parejas, lanza, socio, uno, activo, paso, dentro, red, trae, libre, cerca, jug };
})();
