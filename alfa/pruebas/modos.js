'use strict';
// node alfa/pruebas/modos.js : cada modo jugado un rato con oleadas de verdad, cada jefe con sus tres fases y exportar e importar la partida
const { abre } = require('./base.js'); let mal = 0;
const di = (ok, t, v) => { if (!ok) mal++; console.log(`  ${ok ? 'bien' : 'FALLA'}  ${t} · ${v}`); };
(async () => {
  const S = await abre({ ls: { asedio_dev: '1', asedio_monedas: '4321' } }), { p, errores } = S;
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; window.pinta = window.render; window.render = () => {}; });
  for (const m of ['normal', 'jefes', 'horda', 'caos', 'diario', 'lab']) {
    errores.length = 0;
    const r = await p.evaluate(m => {
      curMode = m; const a = window.__asedio; a.newGame(a.chars.indexOf('escopetera'), 'bosque'); let e = 0, b = 0; const pega = () => { a.P.hp = a.P.maxHp; };
      for (let i = 0; i < 60 * 70; i++) { pega(); a.P.angle += 0.05; a.tick(1 / 60); e = Math.max(e, a.enemies.length); if (a.game.boss) b = 1; if (i % 200 === 0) pinta(); if (i % 240 === 0) for (const x of [...a.enemies]) if (!x.dead) a.withPlayer(a.P, () => damageEnemy(x, x.type === 'jefe' ? x.maxHp * 0.12 : 1e6)); }
      return { modo: a.game.mode, st: a.state, e, b, ola: a.game.wave, lob: !!a.game.lobby, ok: isFinite(a.P.x) };
    }, m);
    di(r.modo === m && r.ok && r.st !== 'gameover' && (m === 'lab' ? r.e === 0 : r.e > 0) && (m !== 'jefes' || r.b) && !errores.length, `${m}: 70 s de partida`, JSON.stringify(r) + ' ' + errores.slice(0, 2));
  }
  await p.evaluate(() => { curMode = 'normal'; });
  const js = await p.evaluate(() => BOSS_KINDS.map(b => b.kind));
  for (const k of js) {
    errores.length = 0;
    const r = await p.evaluate(k => {
      const a = window.__asedio; a.newGame(a.chars.indexOf('golem'), 'nieve'); a.game.spawnT = a.game.phaseT = a.game.evT = 1e9; const K = BOSS_KINDS.find(b => b.kind === k); game.nextB = null; const rn = window.nextBoss; if (typeof rn === 'function') window.nextBoss = () => K; startBoss(); window.nextBoss = rn;
      const B = () => a.enemies.find(e => e.type === 'jefe' && !e.dead); const b0 = B(), kind = b0 && b0.kind, F = new Set(); let av = 0, vivo = 0;
      for (let i = 0; i < 60 * 60; i++) { a.P.hp = a.P.maxHp; const b = B(); if (!b) break; vivo = i; F.add(bossPhaseOf(b)); av = Math.max(av, ebullets.length + hazards.length); a.tick(1 / 60); if (i % 90 === 0) pinta(); if (i % 60 === 0) { a.withPlayer(a.P, () => damageEnemy(b, b.maxHp * 0.04)); } }
      for (let i = 0; i < 300; i++) { a.P.hp = a.P.maxHp; a.tick(1 / 60); if (i % 30 === 0) pinta(); }
      return { kind, fases: F.size, av, seg: Math.round(vivo / 60), queda: !!B(), fase: a.game.phase };
    }, k);
    di(r.kind === k && r.av > 0 && r.fases === 3 && !r.queda && !errores.length, `jefe ${k}`, JSON.stringify(r) + ' ' + errores.slice(0, 2));
  }
  errores.length = 0;
  await p.evaluate(() => goMenu()); const antes = await p.evaluate(() => { store('asedio_skin_mono', 'mqninja'); return JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith('asedio_')).sort().map(k => [k, localStorage.getItem(k)])); });
  const [d] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => $('btnExport').click())]); const f = await d.path();
  await p.evaluate(() => { localStorage.setItem('asedio_monedas', '7'); localStorage.removeItem('asedio_skin_mono'); }); p.on('dialog', q => q.accept());
  await Promise.all([p.waitForNavigation(), p.setInputFiles('#fileImport', f)]); await p.waitForFunction(() => window.__asedio);
  const des = await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('asedio_')).map(k => [k, localStorage.getItem(k)])));
  const dif = JSON.parse(antes).filter(([k, v]) => des[k] !== v).map(q => q[0]); di(!dif.length && !errores.length, 'exportar, estropear e importar deja la partida igual', `${JSON.parse(antes).length} claves, distintas: ${dif} ${errores.slice(0, 2)}`);
  await S.cierra(); console.log(mal ? `${mal} FALLAN` : 'Todo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.log('ROTO', e.message.slice(0, 400)); process.exit(1); });
