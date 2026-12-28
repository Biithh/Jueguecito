'use strict';
// Cuánto cuesta dibujar a cada personaje en un móvil apaisado con 40 enemigos: quieto, usando todo y con la ulti. Sin tarjeta gráfica: solo vale para comparar entre ellos.
// node alfa/pruebas/coste.js [--id a,b,c] [--mapa bosque]
const { abre, partida, arg } = require('./base');
(async () => {
  const e = await abre({ movil: 1 }), p = e.p, L = String(arg('id', 'guerrero,escopetera,mago,chef,golem,rockera,medico,umbrarca,reybestias')).split(',');
  for (const id of L) { await partida(p, id, arg('mapa', 'bosque'), { semilla: 4 });
    const r = await p.evaluate(async () => { const T = 1 / 60, cv = document.querySelector('canvas'), g = cv.getContext('2d'), M = {}; for (let w = 0; w < 6; w++) { render(); await new Promise(k => setTimeout(k, 90)); } OPT.autoaim = me.autoAim = true; me.evoSec = true; me.hp = me.maxHp = 1e6;
      for (let i = 0; i < 40; i++) { const m = __asedio.spawn(i % 3 ? 'zombi' : 'corredor', Math.cos(i * 2.4) * (90 + i * 6), Math.sin(i * 2.4) * (60 + i * 4)); m.hp = m.maxHp = 1e6; m.speed *= 0.2; }
      const mide = (k, n, fn) => { const V = []; for (let i = 0; i < n; i++) { fn && fn(i); __asedio.tick(T); __asedio.tick(T); const t = performance.now(); render(); g.getImageData(0, 0, 1, 1); V.push(performance.now() - t); } V.sort((a, b) => a - b); M[k] = [V[n >> 1], V[Math.floor(n * 0.9)]].map(q => Math.round(q)).join('/'); };
      mouse.down = false; mide('quieto', 8); mide('todo', 16, i => { mouse.down = true; me.fireCd = Math.min(me.fireCd, 0.3); if (i % 8 === 0) { me.abCd = 0; useAbility(); } if (i % 8 === 4) keys.add('KeyC'); else keys.delete('KeyC'); }); me.ult = 1; me.ultLockT = 0; mide('ulti', 18, i => { if (i === 0) useUlt(); __asedio.tick(1 / 30); }); mouse.down = false; keys.clear(); return M; });
    console.log(id.padEnd(12), 'mediana/90 % en ms ·', Object.entries(r).map(q => q.join(' ')).join(' · ')); }
  console.log(e.errores.length ? e.errores : 'sin errores'); await e.cierra();
})().catch(e => { console.error(e); process.exit(2); });
