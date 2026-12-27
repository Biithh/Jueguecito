'use strict';
// Todos los personajes usan clic derecho, C y ulti en un mapa con obstáculos: nadie acaba dentro de algo ni sin salida, y sin errores.
// node alfa/pruebas/plantel.js [--mapa cristal] [--de 0] [--a 999]
const { abre, partida, comprueba, acaba, arg } = require('./base'); const mapa = arg('mapa', 'cristal');
(async () => {
  const e = await abre(), p = e.p; await partida(p, 'recluta', mapa, { semilla: 3 }); const n = await p.evaluate(() => CHARS.length), malos = []; let casos = 0;
  for (let i = +arg('de', 0); i < Math.min(n, +arg('a', 999)); i++) {
    await partida(p, await p.evaluate(i => CHARS[i].id, i), mapa, { semilla: 3 + i });
    const r = await p.evaluate(() => { window.render = () => {}; const o = []; let sem = 9; const R = () => (sem = sem * 16807 % 2147483647) / 2147483647; P.hp = P.maxHp = 1e6;
      const paso = k => { for (let s = 0; s < k; s++) { game.spawnT = game.phaseT = game.evT = game.portalT = 1e9; game.portal = null; P.hp = P.maxHp; frame(lastT + 1000 / 30, true); if (state === 'forge') closeForge(); } };
      for (let v = 0; v < 3; v++) for (const t of ['clic', 'C', 'ulti']) { cortaMov(P); const s = solids.length ? solids[Math.floor(R() * solids.length)] : { x: 900, y: 900, solid: 20 }, q = sitioLibre(s.x + s.solid + P.r, s.y, P.r) || { x: P.x, y: P.y }; P.x = q.x; P.y = q.y; P._okx = undefined; enemies = []; for (let k = 0; k < 6; k++) spawnEnemy('zombi', { x: clamp(P.x + (R() - 0.5) * 700, 40, WORLD.w - 40), y: clamp(P.y + (R() - 0.5) * 700, 40, WORLD.h - 40) }).hp = 300;
        updateCam(); const a = R() * TAU; mouse.rx = mouse.x = P.x + Math.cos(a) * 300 - cam.x; mouse.ry = mouse.y = P.y + Math.sin(a) * 300 - cam.y; paso(2); P.abCd = 0; P.ult = 100; P.ultLockT = 0; P.secCd = P.ab2Cd = P.sec = P.cCd = 0;
        try { if (t === 'clic') { useAbility(); paso(8); releaseAbility(); } else if (t === 'C') { P.evoSec = true; for (const c of ['KeyC']) dispatchEvent(new KeyboardEvent('keydown', { code: c })); } else useUlt(); } catch (x) { o.push(t + ' error ' + x.message); }
        paso(t === 'ulti' ? 150 : 45); for (let w = 0; w < 200 && (P.flight || P.jump || P.zip || P.tunnel || P.projRun || P.sgFly > 0 || P.bkUlt > 0); w++) paso(1); paso(2);
        const h = chqHondo(P.x, P.y, P.r, true); if (h > 0.6) o.push(`${t} hundido ${h.toFixed(1)} en ${P.x.toFixed(0)},${P.y.toFixed(0)}`); else if (!chqSale(P.x, P.y, P.r)) { const x = P.x, y = P.y; let sale = false; for (let k = 0; k < 8 && !sale; k++) { cortaMov(P); P.x = P._okx = x; P.y = P._oky = y; for (let z = 0; z < 60 && !sale; z++) { mueveCuerpo(P, Math.cos(k * 0.785) * 4, Math.sin(k * 0.785) * 4); sale = chqSale(P.x, P.y, P.r); } } if (!sale) o.push(`${t} sin salida en ${x.toFixed(0)},${y.toFixed(0)}`); } }
      return [P.c.id, o]; }); casos += 9; if (r[1].length) malos.push(r.join(': ')); }
  comprueba(`${mapa}: ${casos} usos acaban en sitio válido`, !malos.length, malos.join(' | ')); await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
