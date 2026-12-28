'use strict';
// Partida larga acelerada: el personaje no muere, usa todo y elige mejoras al azar. Busca errores, memoria que crece y listas que no se vacían.
// node alfa/pruebas/larga.js [--id cole] [--mapa nieve] [--seg 45]   (45 s de reloj ≈ 10 min de juego)
const { abre, partida, arg } = require('./base');
(async () => {
  const id = String(arg('id', 'cole')), mapa = String(arg('mapa', 'nieve')), seg = +arg('seg', 45), e = await abre({ dpr: 1, w: 640, h: 360 }), p = e.p; await partida(p, id, mapa, { semilla: +arg('semilla', 11), oleadas: true });
  const c = await p.context().newCDPSession(p), M = [], fallos = []; let r;
  await p.evaluate(() => { const R = window.render; let n = 0; window.render = () => { if (++n % 150 === 0) R(); }; });
  const T0 = Date.now(); while (Date.now() - T0 < seg * 1000) {
    r = await p.evaluate(() => { const A = __asedio, t0 = performance.now(); let n = 0; me.maxHp = Math.max(me.maxHp, 4000);
      while (performance.now() - t0 < 4500) { n++; if (state === 'levelup') { cardsReadyAt = 0; if (me.choices) applyChoice(me, Math.floor(Math.random() * me.choices.length)); continue; } if (state !== 'playing') break;
        me.hp = me.maxHp; let b = null, bd = 1e12; for (const q of enemies) { if (q.dead) continue; const d = (q.x - me.x) ** 2 + (q.y - me.y) ** 2; if (d < bd) { bd = d; b = q; } if (n % 30 === 0 && (q.type !== 'jefe' || n % 120 === 0)) damageEnemy(q, q.maxHp * 0.12); }
        if (b) { mouse.x = b.x - cam.x; mouse.y = b.y - cam.y; mouse.down = true; } if (n % 50 === 0) { A.useAbility(); if (me.evoSec) useSecond(); A.useUlt(); }
        if (n % 200 === 0 && enemies.length < 6) dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV', key: 'v' })); A.tick(1 / 60); }
      return { s: state, w: game.wave, t: Math.round(game.t), lv: me.level, L: { enemies, bullets, ebullets, zones, particles, texts, timers, RFX, KFX, rings } && Object.fromEntries(Object.entries({ enemies, bullets, ebullets, zones, particles, texts, timers, RFX, KFX, rings }).map(([k, v]) => [k, v.length])) }; });
    for (const [k, v] of Object.entries(r.L)) if (v > 1500) fallos.push(`${k} llega a ${v} en la oleada ${r.w}`); await c.send('HeapProfiler.collectGarbage'); M.push(Math.round(await p.evaluate(() => performance.memory.usedJSHeapSize) / 1e6)); if (r.s !== 'playing' && r.s !== 'levelup') break;
  }
  const mitad = M[M.length >> 1] || M[0], fin = M[M.length - 1]; if (fin > mitad * 1.5 + 20) fallos.push(`la memoria sube de ${mitad} a ${fin} MB`); if (e.errores.length) fallos.push(...e.errores.slice(0, 3)); if (r.s !== 'playing' && r.s !== 'levelup') fallos.push('la partida acaba en ' + r.s);
  console.log(`  ${fallos.length ? 'FALLA' : 'bien '} ${id} en ${mapa}: oleada ${r.w}, ${Math.round(r.t / 60)} min de juego, nivel ${r.lv}, memoria ${M[0]} → ${fin} MB`); fallos.forEach(f => console.log('   ', f)); console.log(fallos.length ? fallos.length + ' fallos' : 'Todo bien'); await e.cierra(); process.exit(fallos.length ? 1 : 0);
})().catch(x => { console.error(x); process.exit(1); });
