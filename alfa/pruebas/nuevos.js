'use strict';
// Reglas del Maestro de las Sombras y del Rey de las Bestias (sección 3B del encargo). node alfa/pruebas/nuevos.js [umbrarca|reybestias]
const { abre, partida, comprueba, acaba } = require('./base');
const solo = process.argv[2];
// dentro de la página: T(s) avanza el juego sin dibujar, malo(dx, dy, vida) pone un enemigo quieto, limpia() deja la zona vacía
const util = () => {
  window.T = s => { const R = window.render; window.render = () => {}; try { for (let i = Math.round(s * 60); i > 0; i--) { for (const e of enemies) if (e._fijo) { e.x = e._fijo[0]; e.y = e._fijo[1]; e.stun = 1; } __asedio.tick(1 / 60); } } finally { window.render = R; } };
  window.limpia = () => { for (const e of enemies) e.dead = true; enemies.length = 0; walls.length = 0; props.length = 0; if (solids.length) { solids.length = 0; mapWalls.length = 0; buildSolidGrid(); } me.hp = me.maxHp = 1e6; me.fireCd = 0; me.abCd = 0; me.secCd = 0; };
  window.malo = (dx, dy, hp, tipo) => { const e = __asedio.spawn(tipo || 'zombi', dx, dy); e.hp = e.maxHp = hp; e._fijo = [e.x, e.y]; e.elite = false; e.shield = 0; return e; };
  window.mira = (dx, dy) => { me.autoAim = false; me.angle = Math.atan2(dy, dx); me.aimX = me.x + dx; me.aimY = me.y + dy; mouse.x = VW / 2 + dx; mouse.y = VH / 2 + dy; };
  window.pega = () => asP(me, () => { P.fireCd = 0; return AIX[P.c.id].shoot(); });
  window.hab = () => asP(me, () => { P.abCd = 0; AIX[P.c.id].ab(); });
  window.C = () => { me.secCd = 0; useSecond(); }; window.Q = () => { me.ultLockT = 0; me.ult = 1; useUlt(); };
  window.mios = fx => zones.filter(z => z.fx === fx && z.o === me && z.t < z.life);
};
(async () => {
  const e = await abre(), p = e.p, J = f => p.evaluate(f);
  const nueva = async (id, mapa = 'bosque') => { await partida(p, id, mapa, { semilla: 7 }); await p.evaluate(util); await J(() => { limpia(); T(0.2); }); };

  if (solo !== 'reybestias') {
    await nueva('umbrarca');
    let r = await J(() => { const S = []; for (let i = 0; i < 7; i++) { limpia(); malo(80, 0, 1); mira(80, 0); pega(); T(0.4); S.push(me.umS); } return S; });
    comprueba('absorbe de una en una hasta seis', r.join() === '1,2,3,4,5,6,6', r.join());
    r = await J(() => { limpia(); me.umS = 0; const a = malo(80, 0, 500), b = malo(80, 30, 500), c = malo(80, -30, 500), d = malo(120, 0, 500), z = malo(-80, 0, 500), l = malo(240, 0, 500); mira(80, 0); pega(); T(0.5); return [a, b, c, d, z, l].map(q => q.hp < 500 ? 1 : 0); });
    comprueba('la garra alcanza a tres como mucho, delante y a su distancia', r.reduce((a, b) => a + b) === 3 && !r[4] && !r[5], r.join());
    r = await J(() => { limpia(); me.umS = 2; const a = malo(80, 0, 1); a.dummy = true; a.home = a._fijo; mira(80, 0); pega(); T(0.4); const n = me.umS; limpia(); const j = Object.assign(malo(80, 0, 1), { type: 'jefe' }); pega(); T(0.4); return [n, me.umS]; });
    comprueba('ni muñecos ni jefes dan sombra', r.join() === '2,2', r.join());
    r = await J(() => { limpia(); me.umS = 0; const q = malo(80, 0, 1); mira(80, 0); pega(); asP(me, () => killEnemy(q)); T(0.4); return me.umS; });
    comprueba('muerto por otra causa antes del impacto: no la cobra', r === 0, r);
    r = await J(() => { limpia(); me.umS = 1; me.umT = 0; const q = malo(80, 0, 100); q.inv = 9; mira(80, 0); pega(); T(0.4); return [me.umS, q.dead ? 1 : 0, me.umT]; });
    comprueba('objetivo invulnerable: ni baja ni marca', r.join() === '1,0,0', r.join());
    r = await J(() => { const S = []; for (let n = 0; n <= 6; n++) { limpia(); zones.length = 0; me.umS = n; me.evoSec = true; C(); T(0.5); S.push(mios('umesp').length + '/' + me.umS); } return S; });
    comprueba('C con 0-6 sombras (espectros/quedan)', r.join() === '1/0,1/1,1/2,2/0,2/1,2/2,3/0', r.join(' '));
    r = await J(() => { limpia(); zones.length = 0; me.umS = 0; me.evoSec = false; C(); T(0.5); const a = mios('umesp').length; me.evoSec = true; C(); T(0.5); const b = mios('umesp').length; T(6.2); return [a, b, mios('umesp').length]; });
    comprueba('C: nada sin desbloquear, y los espectros duran 6 s', r.join() === '0,1,0', r.join());
    r = await J(() => { limpia(); zones.length = 0; me.umS = 6; me.umQ = 0; Q(); T(1); const a = mios('umesp').length; C(); T(0.5); const b = mios('umesp').length, c = (me.secCd = 0, me.umS = 6, C(), T(0.5), mios('umesp').length); const q = malo(60, 0, 400), v = malo(100, 0, 400); T(2.5); const d = 800 - q.hp - v.hp, s = me.umS; T(6); return [a, b, c, d > 0 ? 1 : 0, s, mios('umesp').length, me.umQ]; });
    comprueba('Q saca tres; con C, seis y no más; pegan y no absorben; al acabar no queda ninguno', r.slice(0, 5).join() === '3,6,6,1,0' && r[5] === 0 && r[6] === 0, r.join());
    r = await J(() => { limpia(); me.umQ = 0; me.umS = 0; Q(); T(1); const q = malo(100, 0, 1e5), l = malo(320, 0, 1e5); T(0.3); return [q.slow > 0 ? 1 : 0, l.slow > 0 ? 1 : 0]; });
    comprueba('el dominio frena dentro y no fuera', r.join() === '1,0', r.join());
    // marcas y saltos
    r = await J(() => { zones.length = 0; me.umQ = 0; me.umT = me.umRT = 0; limpia(); mira(134, 0); const x = me.x; hab(); T(0.1); const d = me.x - x, ida = [me.umRT > 5, Math.abs(me.umRX - x) < 1]; me.aimX = me.umRX; me.aimY = me.umRY; me.angle = Math.PI; hab(); return [Math.round(d), ida.join(), Math.abs(me.x - x) < 13]; });
    comprueba('paso de 134 y vuelta por la marca', r[0] > 125 && r[0] < 136 && r[1] === 'true,true' && r[2], r.join());
    r = await J(() => { limpia(); me.umRT = 0; const x = me.x; malo(150, 0, 1); mira(150, 0); pega(); T(0.5); const m = me.umT > 0, l = Math.round(me.umX - x); limpia(); const seg = me.umT; T(6.1); const q = asP(me, () => umDestino(me)); return [m, l, seg > 5.3, me.umT, q.k]; });
    comprueba('la marca de la baja dura 6 s y caduca', r[0] && Math.abs(r[1] - 150) < 25 && r[2] && r[3] === 0 && r[4] === 0, r.join());
    r = await J(() => { limpia(); T(0.1); const g = malo(50, 0, 1e5), h = malo(134, 60, 1e5), l = malo(134, 120, 1e5); mira(134, 0); hab(); return [g, h, l].map(q => q.hp < 1e5 ? 1 : 0); });
    comprueba('el golpe al llegar es de radio 72', r[1] === 1 && r[2] === 0, r.join());
    r = await J(() => { limpia(); me.umRT = me.umT = 0; me.hp = 50; const q = malo(80, 0, 1); mira(80, 0); pega(); me.hp = 0; playerDown(me); T(0.5); return [me.umS, me.umT, me.umRT, me.umQ, zones.filter(z => z.fx === 'umesp' && z.t < z.life).length, q.dead ? 1 : 0]; });
    comprueba('morir con la garra en camino: no queda nada', r.slice(0, 5).every(v => !v), r.join());
    await nueva('umbrarca');
    r = await J(() => { me.umS = 4; me.evoSec = true; mira(100, 0); hab(); C(); T(0.5); const a = [me.umRT > 0, mios('umesp').length]; const q = malo(80, 0, 1); pega(); __asedio.travel('nieve'); T(0.5); return [a.join(), me.umS, me.umT, me.umRT, mios('umesp').length, me.speed > 200]; });
    comprueba('viajar: conserva las sombras y borra marcas y espectros', r[0] === 'true,2' && r[1] === 1 && !r[2] && !r[3] && !r[4], r.join());
    // paredes de verdad: en ningún mapa se cruza una pared ni se acaba dentro de algo
    for (const m of ['laberinto', 'cristal', 'claro', 'nave']) {
      await nueva('umbrarca', m); await J(() => { zones.length = 0; }); await partida(p, 'umbrarca', m, { semilla: 7 }); await p.evaluate(util);
      r = await J(() => { let mal = 0, corta = 0, n = 0, tras = 0; for (let i = 0; i < 260; i++) { const a = i * 2.4, d = 60 + (i * 47) % 134; mira(Math.cos(a) * d, Math.sin(a) * d); me.fireCd = 9; const x = me.x, y = me.y, D = asP(me, () => umDestino(me)); if (D.d >= 14) { n++; if (losBlocked(x, y, D.x, D.y) && !chqVale((x + D.x) / 2, (y + D.y) / 2, 6, true)) tras++; } me.umRT = me.umT = 0; hab(); if (!chqVale(me.x, me.y, me.r - 1, true)) mal++; if (D.d < 100) corta++; if (i % 6 === 0) T(1 / 60); } return [mal, tras, n, corta]; });
      comprueba(`${m}: 260 saltos sin cruzar ni quedarse dentro`, r[0] === 0 && r[1] === 0, `dentro ${r[0]} · cruzados ${r[1]} · saltos ${r[2]} · cortados ${r[3]}`);
      r = await J(() => { let hay = null; for (let i = 0; i < 4000 && !hay; i++) { const x = Math.random() * WORLD.w, y = Math.random() * WORLD.h; if (!chqVale(x, y, 16, true)) continue; for (let k = 0; k < 8 && !hay; k++) { const a = k * TAU / 8, X = x + Math.cos(a) * 150, Y = y + Math.sin(a) * 150; if (chqVale(X, Y, 16, true) && losBlocked(x, y, X, Y)) hay = [x, y, X, Y]; } } if (!hay) return null; me.x = me._okx = hay[0]; me.y = me._oky = hay[1]; me.umX = hay[2]; me.umY = hay[3]; me.umT = 5; me.umRT = 0; mira(hay[2] - hay[0], hay[3] - hay[1]); const D = asP(me, () => umDestino(me)); return [D.k, Math.round(Math.hypot(D.x - hay[2], D.y - hay[3]))]; });
      comprueba(`${m}: una marca tras una pared no se alcanza a través de ella`, !r || r[0] === 0 || r[1] < 12, r ? 'tipo ' + r[0] + ', a ' + r[1] : 'sin caso');
    }
  }

  if (solo !== 'umbrarca') {
    await nueva('reybestias');
    let r = await J(() => { const S = []; for (let i = 0; i < 4; i++) { limpia(); const q = malo(100, 0, 1e4), f = malo(165, 0, 1e4); mira(100, 0); me.fireCd = 0; pega(); T(0.3); S.push([me.rbC, Math.round(1e4 - q.hp), Math.round(1e4 - f.hp)].join('/')); } return S; });
    comprueba('dos golpes, un tercero más largo y fuerte, y vuelta a empezar', /^1\/\d+\/0$/.test(r[0]) && /^2\/\d+\/0$/.test(r[1]) && /^3\/\d+\/[1-9]\d*$/.test(r[2]) && r[3].startsWith('1/') && +r[2].split('/')[1] > +r[0].split('/')[1], r.join(' '));
    r = await J(() => { limpia(); T(1.2); pega(); T(0.3); pega(); T(1); pega(); return me.rbC; }); comprueba('el combo se corta a los 0,94 s', r === 1, r);
    r = await J(() => { limpia(); T(1.2); const q = malo(165, 0, 1e4); mira(100, 0); pega(); T(0.3); pega(); T(0.3); pega(); hab(); T(0.4); return [Math.round(1e4 - q.hp), me.rbF]; }); comprueba('saltar corta el tercer golpe', r[0] === 0, r.join());
    r = await J(() => { limpia(); me.rbN = 1; me.rbT = 0; me.rbF = 0; const S = []; for (let i = 0; i < 5; i++) { limpia(); mira(100, 0); const x = me.x, y = me.y; me.abCd = 0; useAbility(); T(0.5); S.push(me.rbF + ':' + Math.round(Math.hypot(me.x - x, me.y - y))); } return S; });
    comprueba('cuatro formas en orden; 89 de salto y 155 el águila', r.map(v => v[0]).join('') === '12341' && Math.abs(+r[2].slice(2) - 155) < 14 && [0, 1, 3].every(i => Math.abs(+r[i].slice(2) - 89) < 10), r.join(' '));
    r = await J(() => { const S = []; for (let f = 1; f <= 4; f++) { limpia(); me.rbN = f; hab(); T(5.6); const a = me.rbF, b = me.rbT > 0; T(0.6); S.push([a, b ? 1 : 0, me.rbF, me.rbN].join('')); } return S; });
    comprueba('cada forma dura 6 s, vuelve el bastón y el ciclo sigue', r.join() === '1102,2103,3104,4101', r.join());
    r = await J(() => { const S = {}; for (let f = 1; f <= 5; f++) { limpia(); me.rbQ = 0; me.rbT = 0; if (f < 5) { me.rbF = f; me.rbT = 6; } else me.rbQ = 10; const c = malo(60, 0, 1e6), l = malo(280, 0, 1e6), at = malo(-90, 0, 1e6), ce = malo(125, 20, 1e6); mira(100, 0); me.fireCd = 0; for (let i = 0; i < 180; i++) { mira(100, 0); if (me.fireCd <= 0) asP(me, () => AIX.reybestias.shoot()); T(1 / 60); } S[f] = [c, ce, l, at].map(q => Math.round(1e6 - q.hp)); } me.rbQ = me.rbT = 0; return S; });
    comprueba('tigre: solo cerca y delante', r[1][0] > 0 && !r[1][2] && !r[1][3], r[1].join()); comprueba('gorila: alrededor, también detrás', r[2][0] > 0 && r[2][3] > 0 && !r[2][2], r[2].join()); comprueba('águila: llega lejos', r[3][0] + r[3][1] + r[3][2] > 0 && !r[3][3], r[3].join()); comprueba('dragón: cono medio', r[4][0] > 0 && r[4][1] > 0 && !r[4][2] && !r[4][3], r[4].join()); comprueba('quilin: encadena', r[5][0] > 0 && r[5][1] > 0 && !r[5][3], r[5].join());
    r = await J(() => { limpia(); T(0.1); me.rbQ = 10; const L = [[120, 0], [200, 20], [290, 0], [380, 30], [470, 0]].map(([x, y]) => malo(x, y, 1e6)), far = malo(120, 240, 1e6); mira(100, 0); let n = {}; const o = onHit; const c = new Map(); window.onHit = function (q, d) { c.set(q, (c.get(q) || []).concat(Math.round(d * 10) / 10)); return o.apply(this, arguments); }; onHit = window.onHit; me.fireCd = 0; pega(); onHit = o; window.onHit = o; me.rbQ = 0; return [L.map(q => (c.get(q) || []).join('+')), (c.get(far) || []).length]; });
    comprueba('el rayo toca a cuatro distintos, una vez cada uno y cada vez menos', r[0].slice(0, 4).every(v => v && !v.includes('+')) && !r[0][4] && r[1] === 0 && +r[0][0] > +r[0][1] && +r[0][1] > +r[0][2], r[0].join(' > '));
    r = await J(() => { limpia(); me.rbN = 2; hab(); T(0.5); const a = me.rbF; Q(); T(1.1); const b = [me.rbQ > 0, me.rbF, me.rbN]; const x = me.x; mira(100, 0); hab(); T(0.4); const c = [me.rbQ > 0, Math.round(me.x - x), me.rbN]; me.abCd = 1.3; const ul = me.ult; T(9.6); return [a, b.join(), c.join(), me.rbQ, me.rbF, me.ult <= ul + 0.2]; });
    comprueba('Q durante el gorila; el salto no la corta; al acabar vuelve a la base sin ulti', r[0] === 2 && r[1] === 'true,0,3' && /^true,(8|9)\d,3$/.test(r[2]) && r[3] === 0 && r[4] === 0 && r[5], r.join(' · '));
    r = await J(() => { limpia(); me.evoSec = false; C(); T(0.8); const a = mios('rbdob').length; me.evoSec = true; C(); T(0.8); const b = mios('rbdob').length, q = malo(100, 0, 1e5); T(3); const d = 1e5 - q.hp; T(4); return [a, b, d > 0, mios('rbdob').length]; });
    comprueba('Mil pelos: bloqueada hasta tenerla, dos dobles que pegan 6 s', r.join() === '0,2,true,0', r.join());
    r = await J(() => { limpia(); me.rbQ = 0; me.rbN = 1; const i = malo(60, 0, 1e4); i.inv = 9; const S = []; for (let f = 0; f <= 5; f++) { me.rbF = f; me.rbT = f && f < 5 ? 6 : 0; me.rbQ = f === 5 ? 10 : 0; mira(60, 0); for (let k = 0; k < 3; k++) { pega(); T(0.35); } S.push(Math.round(1e4 - i.hp)); } me.rbQ = me.rbT = 0; return S; });
    comprueba('un invulnerable no pierde vida con ninguna forma', r.every(v => v === 0), r.join());
    r = await J(() => { limpia(); me.rbN = 3; hab(); T(0.1); me.evoSec = true; __asedio.travel('nieve'); const x = me.x, y = me.y; T(0.6); return [me.rbF, me.rbT > 0, me.rbJt, Math.hypot(me.x - x, me.y - y) < 3, mios('rbdob').length]; });
    comprueba('viajar en mitad del salto: conserva la forma y no arrastra el salto', r.join() === '3,true,0,true,0', r.join());
    r = await J(() => { limpia(); Q(); T(1); me.hp = 5; playerDown(me); T(0.4); return [me.rbQ, me.rbT, me.rbF, me.rbJt]; }); comprueba('morir en el Quilin lo borra todo', r.every(v => !v), r.join());
    for (const m of ['laberinto', 'cristal', 'claro', 'nave']) {
      await partida(p, 'reybestias', m, { semilla: 7 }); await p.evaluate(util);
      r = await J(() => { me.hp = me.maxHp = 1e6; let mal = 0, quieto = 0; for (let i = 0; i < 90; i++) { const a = i * 2.4; mira(Math.cos(a) * 100, Math.sin(a) * 100); const x = me.x, y = me.y; hab(); T(0.45); if (!chqVale(me.x, me.y, me.r - 1, true)) mal++; if (Math.hypot(me.x - x, me.y - y) < 8) quieto++; } return [mal, quieto]; });
      comprueba(`${m}: 90 saltos sin quedarse dentro de nada`, r[0] === 0, `dentro ${r[0]} · sin sitio ${r[1]}`);
    }
    await nueva('reybestias');
    r = await J(() => { limpia(); __asedio.travel('nieve'); T(1.8); limpia(); me.wet = 0; me.rbN = 1; for (let i = 0; i < 4; i++) { hab(); T(0.5); } T(7); keys.add('KeyD'); const x = me.x; T(0.5); keys.delete('KeyD'); return [Math.round((me.x - x) * 2), asP(me, () => Math.round(moveSpeed()))]; });
    comprueba('tras cuatro formas la velocidad es la de siempre', r[0] > 180 && r[1] > 230 && r[1] < 265, r.join());
  }
  await acaba(e);
})();
