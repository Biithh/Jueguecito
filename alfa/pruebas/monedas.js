'use strict';
// Las monedas cuentan la dificultad más baja con la que se ha jugado, cada jugador la suya. node alfa/pruebas/monedas.js --parte 1 (cuentas) | 2 (pantallas; --salida carpeta) | 3 y 4 (cooperativo)
const { abre, partida, pareja, comprueba, acaba, arg } = require('./base'), fs = require('fs');
const D = arg('salida', ''), Z = arg('parte', '1'), espera = ms => new Promise(r => setTimeout(r, ms)); if (D) fs.mkdirSync(D, { recursive: true });
const pon = (p, v) => p.evaluate(v => { const s = $('optDiff'); s.value = v; s.dispatchEvent(new Event('input')); }, v);
const K = { facil: 0.7, normal: 1, dificil: 1.5 }, N = { facil: 'Fácil ×0,7', normal: 'Normal ×1', dificil: 'Difícil ×1,5' };
(async () => {
  if (Z > '2') return red();
  const e = await abre({ ls: { asedio_monedas: '1000', asedio_opciones: '{"diff":"dificil"}' } }), p = e.p; await p.evaluate(() => { window._raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; }); await espera(80);
  const antes = await p.evaluate(() => Object.keys(localStorage).sort().join());
  // [dificultad al empezar, cambios jugados, cambio en la pausa sin volver a jugar, la que tiene que pagar, ¿se dice que es la más baja?]
  const L = [['normal', [], '', 'normal', 0], ['facil', ['dificil'], '', 'facil', 1], ['dificil', ['facil', 'dificil'], '', 'facil', 1], ['normal', ['dificil'], '', 'normal', 1], ['dificil', ['normal'], '', 'normal', 1], ['facil', [], 'dificil', 'facil', 0], ['dificil', [], 'facil', 'dificil', 0], ['dificil', [], '', 'dificil', 0]];
  if (Z === '1') for (const [ini, cam, pausa, paga, var_] of L) {
    await p.evaluate(() => goMenu()); await pon(p, ini === 'facil' ? 'dificil' : 'facil'); await partida(p, 'escopetera', 'nieve'); await pon(p, ini);   // la de la base no cuenta
    const juega = () => p.evaluate(() => { const R = window.render; window.render = () => {}; __asedio.tick(0.5); window.render = R; });
    await juega(); for (const c of cam) { await p.evaluate(() => { pauseGame(); $('btnPauseOpt').click(); }); await pon(p, c); await p.evaluate(() => { $('btnOptBack').click(); resumeGame(); }); await juega(); }
    const r = await p.evaluate(v => { stats.kills = 200; stats.bosses = 1; game.wave = 6; pauseGame(); if (v) { const s = $('optDiff'); s.value = v; s.dispatchEvent(new Event('input')); } const a = getCoins(), hud = runCoins(), base = 200 + 90 + 120 + game.t / 3; window.achRunEnd = () => {}; $('btnQuit').click(); return { a, d: getCoins(), hud, base, t: $('overEarn').querySelector('small').textContent }; }, pausa);
    const bien = Math.floor(r.base * K[paga]); comprueba(`${ini} → ${cam.join(' → ') || 'sin cambios'}${pausa ? ` (y en la pausa, ${pausa})` : ''}: paga ${paga}`, r.d - r.a === bien && r.hud === bien && r.t.includes(N[paga]) && /más baja/.test(r.t) === !!var_, `${r.d - r.a} de ${bien} · ${r.t}`);
  }
  comprueba('no se guarda ninguna clave nueva', (await p.evaluate(() => Object.keys(localStorage).filter(k => /df|dific/i.test(k)).length)) === 0, `${antes.split(',').length} claves al empezar`);
  if (Z === '2') for (const [w, h, n] of [[1280, 720, 'pc'], [844, 390, 'apaisado'], [390, 844, 'vertical'], [360, 640, 'pequeno']]) {
    await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => goMenu()); await partida(p, 'escopetera', 'nieve'); await pon(p, 'facil'); await p.evaluate(() => __asedio.tick(0.2)); await pon(p, 'dificil'); await p.evaluate(() => { __asedio.tick(0.2); stats.kills = 214; game.wave = 7; pauseGame(); }); await p.evaluate(() => { $('btnPauseOpt').click(); }); await espera(500); await p.evaluate(() => $('optDiff').closest('label').scrollIntoView({ block: 'center' })); if (D) await p.screenshot({ path: `${D}/${n}-opciones.png` });
    await p.evaluate(() => { window.requestAnimationFrame = window._raf; $('btnOptBack').click(); $('btnQuit').click(); }); await espera(2300); await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); if (D) await p.screenshot({ path: `${D}/${n}-final.png` });
    const c = await p.evaluate(() => { const E = $('overEarn'), s = E.querySelector('small').getBoundingClientRect(), r = E.getBoundingClientRect(); return [E.scrollWidth <= E.clientWidth + 1, s.left >= r.left && s.right <= r.right + 1]; }); comprueba(`${n}: el texto cabe`, c.every(Boolean), c.join());
  }
  await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
async function red() {
  // cooperativo: el anfitrión en fácil y el invitado en difícil, y al revés
  for (const [da, db, pb] of [['facil', 'dificil', 'facil'], ['dificil', 'facil', 'facil'], ['normal', 'dificil', 'normal'], ['dificil', 'dificil', 'dificil']].slice(...(Z === '3' ? [0, 2] : [2]))) {
    const f = await abre(), { A, B } = await pareja(f, 'escopetera', 'escopetera', 'nieve', { retraso: 30 });
    for (const q of [A, B]) await q.evaluate(() => { window.render = () => {}; window.achRunEnd = window.achGuestEnd = window.achUnlock = () => {}; });
    await pon(A, da); await pon(B, db); for (const q of [A, B]) await q.evaluate(() => { game.dfMin = undefined; game.dfVar = false; }); await espera(500); const b0 = await B.evaluate(() => getCoins());   // como si hubieran entrado ya con ella; las dos páginas comparten monedero
    const m = await A.evaluate(() => { stats.kills = 100; game.wave = 5; const a = getCoins(), t = game.t; pauseGame(); $('btnQuit').click(); return { g: getCoins() - a, base: 100 + 75 + t / 3 + stats.bosses * 120, b2: 80 + 75 + t / 3, t: $('overEarn').querySelector('small').textContent }; });
    await B.waitForFunction(() => /ha terminado/.test(net.waitMsg || '')); const b = await B.evaluate(() => [getCoins(), net.waitMsg]);
    comprueba(`en línea: anfitrión en ${da}`, m.g === Math.floor(m.base * K[da]) && m.t.includes(N[da]), `${m.g} · ${m.t}`); comprueba(`en línea: invitado en ${db}: cobra ${pb}`, Math.abs(b[0] - b0 - m.g - m.b2 * K[pb]) < 1.01 && b[1].includes(N[pb]) && /la del anfitrión/.test(b[1]) === (pb !== db), `${b[0] - b0 - m.g} · ${b[1]}`);
    if (f.errores.length) comprueba('sin errores', false, f.errores.slice(0, 3).join()); await f.nav.close(); f.srv.close();
  }
  await acaba({ errores: [], cierra: async () => {} });
}
