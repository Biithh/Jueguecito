'use strict';
// El frenado del terreno (agua de Namek, hielo de Ooo, agua y lava de Cubos, viajes) tiene que acabarse al salir. node alfa/pruebas/terreno.js
const { abre, partida, anda, pon, comprueba, acaba } = require('./base');
const med = L => { L = L.slice().sort((a, b) => a - b); return L[L.length >> 1]; };
(async () => {
  const e = await abre(), p = e.p;
  const cruce = async (mapa, x, ySeco, yMojado, cola, tecla, vuelta, seco) => {
    for (let k = 0; k < 2; k++) {
      await partida(p, 'escopetera', mapa); await pon(p, x, ySeco);
      const a = await anda(p, [tecla], 0.25), base = med(a.map(s => s.v));
      const T0 = [...a, ...await anda(p, [tecla], 6)].filter((s, i, L) => i < L.length), i1 = T0.findIndex(s => tecla === 'KeyS' ? s.y > yMojado : s.y < yMojado);
      const ida = T0.slice(0, i1 < 0 ? T0.length : i1); if (i1 < 0) { comprueba(`${mapa}: llega a la zona mojada`, false, JSON.stringify(ida.at(-1))); return; }
      await pon(p, ida.at(-1).x, ida.at(-1).y); const dentro = med((await anda(p, [tecla], 0.2)).map(s => s.v));
      const V = await anda(p, [vuelta], 3.2), sale = V.findIndex(s => seco(s)), tras = V.slice(sale), seca = tras.findIndex(s => s.wet <= 0), crucero = tras.filter(s => s.t - tras[0].t > cola + 0.05);
      const en = s => { const q = tras.find(z => z.t - tras[0].t >= s); return q ? q.v / base : NaN; };
      comprueba(`${mapa} (${k + 1}): dentro frena`, dentro < base * 0.7, `${base.toFixed(1)} → ${dentro.toFixed(1)}`);
      comprueba(`${mapa} (${k + 1}): el efecto se agota`, seca >= 0 && tras[seca].t - tras[0].t <= cola + 2.2 / 60, seca < 0 ? `sigue en ${tras.at(-1).wet.toFixed(2)} tras ${(tras.at(-1).t - tras[0].t).toFixed(1)} s` : `${(tras[seca].t - tras[0].t).toFixed(3)} s`);
      comprueba(`${mapa} (${k + 1}): velocidad de vuelta ±2 %`, crucero.length > 10 && Math.abs(med(crucero.map(s => s.v)) / base - 1) < 0.02 && Math.abs(en(cola + 0.1) - 1) < 0.02, `×${(med(crucero.map(s => s.v)) / base).toFixed(3)} (recto ${(crucero.length / 60).toFixed(1)} s)`);
    }
  };
  await cruce('namek', 1320, 1855, 2050, 0.25, 'KeyS', 'KeyW', s => s.tierra);
  await cruce('ooo', 1360, 780, 500, 0.15, 'KeyW', 'KeyS', s => s.y > 640);
  // Cubos: agua de verdad de esa partida
  await partida(p, 'escopetera', 'cubos');
  const L = await p.evaluate(() => { __asedio.tick(1 / 60); return __asedio.game.liquids; });
  comprueba('cubos: hay líquidos', L.length > 0, `${L.length} (${L.filter(q => q.lava).length} de lava)`);
  const cub = await p.evaluate(() => { const a = __asedio, P = a.P, R = window.render; window.render = () => {}; const o = []; const T = s => a.tick(s);
    P.x = 1600; P.y = 1600; T(0.1); const base = a.withPlayer(P, moveSpeed);
    for (const q of [...a.game.liquids.filter(q => q.lava), ...a.game.liquids.filter(q => !q.lava).slice(0, 8)]) { P.hp = P.maxHp = 1e6; P.x = q.x; P.y = q.y; T(1 / 60); if (Math.hypot(P.x - q.x, P.y - q.y) > q.r * 0.7) continue; const den = a.withPlayer(P, moveSpeed), hp = P.hp; T(1.1); const d = hp - P.hp; let ok = 0; P.x = 1600; P.y = 1600; T(0.3); o.push({ lava: q.lava, den: den / base, d, fuera: a.withPlayer(P, moveSpeed) / base }); }
    window.render = R; return o; });
  for (const c of cub) comprueba(`cubos: ${c.lava ? 'lava' : 'agua'}`, c.fuera === 1 && (c.lava ? c.d > 0 && c.den === 1 : Math.abs(c.den - 0.6) < 0.001), JSON.stringify(c));
  // viajes: entrar mojado en un mapa seco
  for (const via of ['travel', 'portal']) for (const [de, a] of [['namek', 'bosque'], ['ooo', 'nieve']]) {
    await partida(p, 'escopetera', de);
    const r = await p.evaluate(({ de, a, via }) => { const A = __asedio, P = A.P, R = window.render; window.render = () => {}; P.x = 1320; P.y = de === 'namek' ? 1855 : 800; A.tick(0.4); const base = A.withPlayer(P, moveSpeed); P.y = de === 'namek' ? 2050 : 500; A.tick(0.1); const moj = A.withPlayer(P, moveSpeed);
      P.bSpd = 60; if (via === 'travel') A.travel(a); else { const q = A.portal(); q.to = a; q.x = P.x; q.y = P.y; for (let i = 0; i < 600 && A.biome === de; i++) { P.x = q.x; P.y = q.y; if (A.biome === de) A.tick(1 / 60); } }
      const b = A.biome, ya = P.wet || 0; A.tick(0.35); const v = A.withPlayer(P, moveSpeed); window.render = R; return { b, moj: moj / base, ya, wet: P.wet || 0, v: v / base, aura: P.bSpd > 50 }; }, { de, a, via });
    comprueba(`viaje ${via} ${de} → ${r.b}: sin frenado heredado y conserva la mejora`, r.b !== de && !r.ya && !r.wet && r.aura && Math.abs(r.v - 1.4) < 0.01, JSON.stringify(r));
  }
  // salto, vuelo, caída y tiempo parado
  await partida(p, 'escopetera', 'namek');
  const est = await p.evaluate(() => { const A = __asedio, P = A.P, R = window.render; window.render = () => {}; const o = {}; const moja = () => { P.x = 1320; P.y = 2050; P.tstop = 0; A.tick(0.1); return P.wet; };
    o.moja = moja(); P.tstop = 2; P.x = 1320; P.y = 1855; A.tick(0.5); o.parado = P.wet; P.tstop = 0;
    moja(); P.y = 1855; A.game.liquids = []; A.tick(0.1); const m = P.wet; A.tick(0.3); o.medio = m; o.fin = P.wet; window.render = R; return o; });
  comprueba('namek: con el tiempo parado también se seca en tierra', est.moja > 0 && est.parado === 0, JSON.stringify(est));
  comprueba('namek: se descuenta una sola vez por paso', Math.abs(est.medio - 0.15) < 0.02, est.medio.toFixed(3));
  // cadencias distintas y un fotograma lento: el frenado dura lo mismo
  for (const hz of [30, 60, 144]) { await partida(p, 'escopetera', 'namek');
    const t = await p.evaluate(hz => { const A = __asedio, P = A.P, R = window.render; window.render = () => {}; const paso = () => frame(lastT + 1000 / hz, true); P.x = 1320; P.y = 2050; for (let i = 0; i < hz / 5; i++) paso(); P.x = 1320; P.y = 1855; const t0 = A.game.t; let n = 0; while (P.wet > 0 && n++ < 500) paso(); window.render = R; return A.game.t - t0; }, hz);
    comprueba(`namek a ${hz} fotogramas: se seca a tiempo`, t > 0.2 && t < 0.25 + 2 / hz, t.toFixed(3)); }
  await partida(p, 'escopetera', 'namek');
  const len = await p.evaluate(() => { const A = __asedio, P = A.P, R = window.render; window.render = () => {}; P.x = 1320; P.y = 2050; A.tick(0.1); P.y = 1855; for (let i = 0; i < 7; i++) frame(lastT + 700, true); window.render = R; return P.wet; });
  comprueba('namek: tras fotogramas de 0,7 s también se seca', !len, len);
  await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
