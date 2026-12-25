'use strict';
// =============================================================== eventos en mitad de la partida: invasiones y aliados (24-12-2026, beta)
//   game.inv = { to: mundo, x, y, t, life, n: tandas que han salido, N: total, f: 0 abierta | 1 cerrándose, c: 'r,g,b', cap: 1 si el capitán vive, hp: su vida 0-1, j: 1 si trae jefe }
//   game.res = { id: personaje, x, y, t, life, p: rescate 0-1, f: 0 atrapado | 1 libre | 2 se lo llevan }
//   Los lleva el anfitrión y viajan enteros. Un invasor es un enemigo con e.ivc = color de su mundo; mientras salta fuera de la grieta e.salt > game.t.
//   Los dibujos (grieta, invasores, cristal, avisos y eventos de cada mapa) están en eventos-vista.js
const Eventos = (() => {
  const { sin, cos, min, max, hypot, floor, atan2, random } = Math, ABRE = 1.7 /* cuándo empieza a salir gente */, CADA = 3.1, SALTO = .62, CIERRA = 1, CAIDA = 1.15, RADIO = 96 /* desde dónde se rescata */, RESCATE = 3.4, DURA = 30;
  const TROPA = { brasa: [['kamikaze', 'corredor', 'zombi'], 'golem'], copo: [['fantasma', 'blindado', 'corredor'], 'golem'], hoja: [['saltador', 'arana', 'zombi'], 'saltador'], arena: [['arana', 'corredor', 'arquero'], 'tanque'], burbuja: [['babosa', 'escupidor', 'saltador'], 'babosa'], cristal: [['fantasma', 'chaman', 'murcielago'], 'nigromante'], chispa: [['blindado', 'arquero', 'corredor'], 'blindado'], estrella: [['murcielago', 'escupidor', 'mortero'], 'tambor'] };
  const tema = to => CD_TEMAS[to] || ['190,130,255', 'estrella'], tropa = to => TROPA[tema(to)[1]] || TROPA.estrella;
  // un sitio pisable, despejado y al que se llega andando, a cierta distancia de alguien
  function sitio(Q, d0, d1, r) { let b = null; for (let i = 0; i < 70; i++) { const a = random() * TAU, d = rand(d0, d1), x = clamp(Q.x + cos(a) * d, 130, WORLD.w - 130), y = clamp(Q.y + sin(a) * d, 130, WORLD.h - 130); if (estorba(x, y, i < 45 ? r : 26) || (pfOn && !pfReachable(x, y)) || hypot(x - Q.x, y - Q.y) < d0 * .75 || (game.portal && hypot(game.portal.x - x, game.portal.y - y) < 260)) continue; b = [x, y]; break; } return b; }
  const uno = () => { const l = alivePlayers(); return l[floor(random() * l.length)]; };
  // ---------------------------------------------------------------- invasión
  function invasion(to) {
    const Q = uno(), p = Q && !game.inv && sitio(Q, 300, 430, 80); if (!p) return false; if (!to) { const o = MAP_KEYS.filter(k => k !== curBiome && k !== 'agencia' && CD_TEMAS[k]); to = o[floor(random() * o.length)]; }
    game.inv = { to, x: p[0], y: p[1], t: 0, life: 48, n: 0, N: 3, f: 0, c: tema(to)[0], cap: 0, hp: 1, j: game.mode !== 'lab' && game.wave >= 7 && random() < .34 ? 1 : 0 }; game._inB = curBiome;
    banner(`¡Invasión desde ${BIOMES[to].name}!`, 'Derrota al capitán para cerrar la grieta'); sfx('evalarma'); return true;
  }
  function sale(v, type, i, n) {   // salta fuera de la grieta y cae alrededor
    let x, y; for (let k = 0; k < 14; k++) { const a = i / n * TAU + rand(-.4, .4) + k * .5, d = rand(105, 165); x = clamp(v.x + cos(a) * d, 30, WORLD.w - 30); y = clamp(v.y + sin(a) * d, 30, WORLD.h - 30); if (!estorba(x, y, 16)) break; }
    const e = spawnEnemy(type, { x: v.x, y: v.y }); e.ivc = v.c; e.ivx = v.x; e.ivy = v.y; e.itx = x; e.ity = y; e.salt = game.t + SALTO + rand(0, .16); return e;
  }
  function capitan(v) {
    const [, k] = tropa(v.to), e = sale(v, k, random() * 6, 6); e.cap = 1; e.elite = true; e.jump = null; e.r = max(27, floor(e.t.r * 1.35)); e.hp = e.maxHp = 620 * enemyScale(game.wave).hp * (1 + .5 * (players.length - 1)); e.dmg = floor(e.t.dmg * enemyScale(game.wave).dmg * 1.35);
    e.speed = e.t.speed * 1.05; v.cap = 1; v._cap = e; addText(v.x, v.y - 74, '¡El capitán!', `rgb(${v.c})`, 20, true, 1.3); sfx('evcapitan'); game.shake = max(game.shake, 8);
  }
  function cierra(gana) {
    const v = game.inv; if (!v || v.f) return; v.f = 1; v._t = 0; v.cap = 0; sfx('evcierra'); if (!gana) { if (gana === false) banner('La grieta se cierra', 'El capitán se ha quedado de este lado'); return; }
    banner('¡Invasión rechazada!', 'La grieta se cierra y deja un cofre'); game.shake = max(game.shake, 10); stats.goldBonus = (stats.goldBonus || 0) + 25; for (let i = 0; i < 9; i++) { const a = i * TAU / 9; gems.push({ x: v.x + cos(a) * 62, y: v.y + sin(a) * 62, v: 4, pull: false }); } spawnItemNear('cofre', v.x, v.y + 8);
  }
  function pasoInv(dt) {
    const v = game.inv; if (!v) return; if (game._inB !== curBiome || game.phase === 'boss') { game.inv = null; return; } v.t += dt;
    if (v.f) { v._t += dt; if (v._t >= CIERRA) game.inv = null; return; }
    if (game.phaseT < 1.2 && game.phase === 'rest') game.phaseT = 1.2;   // la siguiente oleada (o el jefe) espera a que se cierre
    if (v.n < v.N && v.t >= ABRE + v.n * CADA) { const [T] = tropa(v.to), n = min(9, 4 + floor(game.wave / 2)); v.n++; for (let i = 0; i < n && enemies.length < MAX_ENEMIES; i++) sale(v, T[floor(random() * T.length)], i, n); sfx('evsale'); }
    else if (v.n === v.N && v.t >= ABRE + v.N * CADA + .4) { v.n++; if (v.j) { v.f = 1; v._t = 0; const K = BOSS_KINDS[floor(random() * BOSS_KINDS.length)]; game.inv = null; startBoss({ k: K, x: v.x, y: v.y, c: BIOMES[v.to].name }); return; } capitan(v); }
    const e = v._cap; if (e) { v.hp = max(0, e.hp / e.maxHp); if (e.dead || !enemies.includes(e)) cierra(true); else if (v.t > v.life) cierra(false); }
  }
  // ---------------------------------------------------------------- aliado atrapado
  function aliado(id) {
    const Q = uno(), p = Q && !game.res && sitio(Q, 260, 400, 70); if (!p) return false; if (!id) { const o = CHARS.filter(c => !(oculto(c.id)) && !players.some(q => q.c.id === c.id)); const pj = players.map(q => Duos.pareja(q)).filter(k => k && !players.some(q => q.c.id === k)); id = pj.length && random() < .4 ? pj[floor(random() * pj.length)] : o[floor(random() * o.length)].id; }
    game.res = { id, x: p[0], y: p[1], t: 0, life: 42, p: 0, f: 0 }; game._reB = curBiome; banner(`¡${charById(id).name} necesita ayuda!`, 'Ponte a su lado hasta romper el cristal'); sfx('evcae'); return true;
  }
  function pasoRes(dt) {
    const v = game.res; if (!v) return; if (game._reB !== curBiome || game.phase === 'boss') { game.res = null; return; } const a = v.t; v.t += dt; if (v.f) { v._t += dt; if (v._t > 1.1) game.res = null; return; }
    if (a < CAIDA && v.t >= CAIDA) { game.shake = max(game.shake, 13); sfx('evgolpe'); const T = ['zombi', game.wave >= 3 ? 'blindado' : 'zombi', game.wave >= 4 ? 'arquero' : 'corredor'], n = min(8, 4 + floor(game.wave / 3)); for (let i = 0; i < n && enemies.length < MAX_ENEMIES; i++) { const b = i * TAU / n + .4, d = 150; let x = clamp(v.x + cos(b) * d, 30, WORLD.w - 30), y = clamp(v.y + sin(b) * d, 30, WORLD.h - 30); if (estorba(x, y, 14)) { x = v.x + cos(b) * 72; y = v.y + sin(b) * 72; } const e = spawnEnemy(T[i % 3], { x, y }); e.stun = .6; burst(x, y, '#94a3b8', 6, 140, 3); } }
    if (v.t < CAIDA) return; let n = 0, Q0 = null; for (const Q of players) if (!Q.dead && hypot(Q.x - v.x, Q.y - v.y) < RADIO + Q.r * .4) { n++; Q0 = Q0 || Q; }
    const p0 = v.p; v.p = clamp(v.p + (n ? dt / RESCATE * (1 + .6 * (n - 1)) : -dt * .05), 0, 1); if (n && floor(v.p * 5) > floor(p0 * 5) && v.p < 1) { sfx('evraja'); game.shake = max(game.shake, 3); }
    if (v.p >= 1) libera(v, Q0); else if (v.t > v.life) { v.f = 2; v._t = 0; banner('El cristal se ha desvanecido', 'No has llegado a tiempo'); sfx('evcierra'); }
  }
  function libera(v, Q) {
    const c = charById(v.id); v.f = 1; v._t = 0; sfx('evlibre'); game.shake = max(game.shake, 12); for (const e of enemies) if (!e.dead && e.type !== 'jefe' && hypot(e.x - v.x, e.y - v.y) < 170) { const a = atan2(e.y - v.y, e.x - v.x); e.x += cos(a) * 46; e.y += sin(a) * 46; stun(e, .8); }
    withPlayer(Q, () => { allies.push({ c, x: v.x, y: v.y, r: c.r, hp: (c.hp || 100) * 2, maxHp: (c.hp || 100) * 2, t: DURA, angle: Q.angle, fireCd: .6, hurtCd: .8, swing: 1, recoil: 0, res: 1 }); }); banner(`¡${c.name} se une a ti!`, players.some(q => Duos.pareja(q) === c.id) ? `${DURA} s a tu lado: lanza la ulti cerca y se combinan` : `Pelea a tu lado ${DURA} s`);
  }
  function adios(a) { withPlayer(players.includes(a.o) ? a.o : me, () => zones.push({ type: 'evadios', x: a.x, y: a.y, r: 60, t: 0, life: 1.7, id: a.c.id, ang: a.angle || 0, mal: a.hp <= 0 ? 1 : 0 })); sfx('evadios'); }   // se acaban sus segundos (o su vida): vuelve a su mundo
  // ---------------------------------------------------------------- qué toca
  let ult = '';
  function elige() { const w = game.wave, o = [['oro', 1], ['cofre', 1], ['inv', w >= 2 ? 1.5 : 0], ['res', 1.4]].filter(q => q[0] !== ult); ult = pickWeighted(o.map(([k, w]) => ({ k, w }))).k; if (ult === 'inv') return invasion(); if (ult === 'res') return aliado(); return ult; }
  function paso(dt) { pasoInv(dt); pasoRes(dt); }
  function enemigo(e, dt) {   // true mientras vuela desde la grieta
    if (!(e.salt > game.t)) { if (e.salt) { e.salt = 0; if (e.cap) { game.shake = max(game.shake, 9); rings.push({ x: e.x, y: e.y, r: 10, max: 120, t: 0, life: .4, color: `rgb(${e.ivc})` }); sfx('evgolpe'); } } return false; }
    const f = clamp(1 - (e.salt - game.t) / SALTO, 0, 1); e.x = e.ivx + (e.itx - e.ivx) * f; e.y = e.ivy + (e.ity - e.ivy) * f; return true;
  }
  const red = dt => { for (const v of [game.inv, game.res]) if (v) { v.t += dt; if (v._t !== undefined || v.f) v._t = (v._t || 0) + dt; } };   // invitado: los relojes corren entre instantáneas
  Object.assign(SFX_EXTRA, {
    evalarma: a => { for (let i = 0; i < 3; i++) { tone(a, 'sawtooth', 196, 294, .26, .045, i * .34, 1300, .03); tone(a, 'square', 98, 147, .26, .03, i * .34, 700, .03); } noiseBurst(a, 1.1, .07, 'lowpass', 300); tone(a, 'sine', 60, 34, 1.1, .13); },
    evsale: a => { noiseBurst(a, .32, .1, 'bandpass', 700, 0, .06); tone(a, 'sine', 130, 420, .28, .05); tone(a, 'triangle', 520, 240, .2, .025, .12); },
    evcapitan: a => { tone(a, 'sawtooth', 74, 52, .9, .1, 0, 620, .05); tone(a, 'sawtooth', 111, 78, .9, .06, .02, 760, .05); noiseBurst(a, .7, .09, 'lowpass', 520, .05); },
    evcierra: a => { tone(a, 'sine', 700, 60, .7, .08); noiseBurst(a, .6, .07, 'bandpass', 1000, 0, .4); noiseBurst(a, .2, .14, 'lowpass', 380, .62); tone(a, 'sine', 90, 34, .35, .15, .62); },
    evcae: a => { tone(a, 'sine', 1250, 210, 1.1, .05); noiseBurst(a, 1.1, .06, 'bandpass', 1500, 0, .9); }, evgolpe: a => { noiseBurst(a, .4, .18, 'lowpass', 380); tone(a, 'sine', 98, 34, .4, .18); [1320, 1980, 2640].forEach((f, i) => tone(a, 'sine', f, f * .99, .35, .012, .03 + i * .03)); },
    evraja: a => { noiseBurst(a, .07, .09, 'highpass', 3000); tone(a, 'triangle', 1900 + random() * 500, 1300, .12, .03); noiseBurst(a, .1, .06, 'bandpass', 1300, .05); },
    evlibre: a => { noiseBurst(a, .5, .13, 'highpass', 2600); noiseBurst(a, .3, .13, 'lowpass', 600); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, 'triangle', f, f, .5, .035, .05 + i * .06)); }, evadios: a => { [784, 659, 523].forEach((f, i) => tone(a, 'triangle', f, f, .3, .03, i * .1)); },
  });
  return { ABRE, CIERRA, CAIDA, RADIO, SALTO, DURA, CADA, tema, invasion, aliado, elige, paso, enemigo, red, cierra, adios };
})();
