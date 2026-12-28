'use strict';
// Cooperativo de verdad entre dos páginas: el frenado del terreno, perder el foco, caer y viajar, visto por el anfitrión y por el invitado. node alfa/pruebas/red.js
const { abre, pareja, comprueba, acaba } = require('./base');
const espera = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const e = await abre(), { A, B } = await pareja(e, 'escopetera', 'escopetera', 'namek', { retraso: 40, perdida: 0.05 });
  for (const q of [A, B]) await q.evaluate(() => { window.render = () => {}; });   // sin tarjeta gráfica, dibujar dos mapas a la vez no deja ir en tiempo real
  const Q = p => p.evaluate(() => { const q = me; return { x: q.x, y: q.y, wet: q.wet || 0, v: withPlayer(q, moveSpeed), t: game.t }; });
  const enA = () => A.evaluate(() => { const q = players[1]; return { x: q.x, y: q.y, wet: q.wet || 0, v: withPlayer(q, moveSpeed), dead: q.dead, k: [...q.inp.keys], hold: ['inhale', 'web', 'kiCharge'].filter(k => q[k]).join() }; });
  const quita = () => A.evaluate(() => { for (const x of enemies) x.dead = true; for (const q of players) { q.hp = q.maxHp = 1e6; } game.spawnT = game.phaseT = game.evT = 1e9; });
  await quita(); await A.evaluate(() => { players[1].x = 1320; players[1].y = 1855; players[0].x = 1200; players[0].y = 1800; }); await espera(700);
  for (let k = 0; k < 2; k++) {
    const seco = await Q(B); await B.keyboard.down('KeyS'); await B.waitForFunction(() => me.wet > 0 && me.y > 1960, null, { timeout: 8000 }); const moj = await Q(B); await espera(120); const mojA = await enA();   // enseguida: el canal es estrecho y con lentitud se llegaba a la otra orilla
     await B.keyboard.up('KeyS');
    await B.keyboard.down('KeyW'); await B.waitForFunction(() => onIsland(me.x, me.y) && me.y < 1925, null, { timeout: 8000 }); await B.keyboard.up('KeyW'); await espera(700); const fin = await Q(B), finA = await enA();
    comprueba(`invitado (${k + 1}): se moja y se seca en las dos pantallas`, moj.wet > 0 && mojA.wet > 0 && !fin.wet && !finA.wet && Math.abs(fin.v / seco.v - 1) < 0.01 && Math.abs(finA.v / seco.v - 1) < 0.01, `${seco.v.toFixed(0)} → ${moj.v.toFixed(0)} → ${fin.v.toFixed(0)} (anfitrión ${finA.v.toFixed(0)})`);
    comprueba(`invitado (${k + 1}): las dos pantallas coinciden`, Math.hypot(fin.x - finA.x, fin.y - finA.y) < 12, Math.hypot(fin.x - finA.x, fin.y - finA.y).toFixed(1));
  }
  // uno entra al agua mientras el otro sale
  await A.evaluate(() => { players[0].x = 1300; players[0].y = 2060; players[1].x = 1360; players[1].y = 1880; }); await espera(400); await B.keyboard.down('KeyS'); await A.keyboard.down('KeyW'); await A.waitForFunction(() => me.y < 1800, null, { timeout: 8000 });
  const a = await Q(A), b = await enA(); await B.keyboard.up('KeyS'); await A.keyboard.up('KeyW'); comprueba('uno sale seco mientras el otro entra mojado', !a.wet && b.wet > 0, `${a.x.toFixed(0)},${a.y.toFixed(0)} ${a.wet} / ${b.x.toFixed(0)},${b.y.toFixed(0)} ${b.wet}`);
  // el invitado cambia de ventana con teclas pulsadas
  await quita(); await B.keyboard.down('KeyA'); await espera(300); await B.evaluate(() => window.dispatchEvent(new Event('blur'))); await espera(400); const p1 = await enA(); await espera(300); const p2 = await enA();
  comprueba('el invitado sin foco se para', !p1.k.length && Math.hypot(p1.x - p2.x, p1.y - p2.y) < 2, p1.k.join()); await B.keyboard.up('KeyA');
  // viaje mojado y caída
  await A.evaluate(() => { players[1].y = 2050; }); await espera(400); await A.evaluate(() => __asedio.travel('bosque')); await espera(900); await quita(); const v = await Q(B), vA = await enA();
  comprueba('el viaje no deja frenado al invitado', !v.wet && !vA.wet && Math.hypot(v.x - vA.x, v.y - vA.y) < 12, `${v.wet} / ${vA.wet}`);
  await A.evaluate(() => { const q = players[1]; q.jump = { t: 0.7, total: 0.7, sx: q.x, sy: q.y, tx: q.x + 300, ty: q.y }; }); await espera(150); await A.evaluate(() => { players[1].hp = 0; }); await espera(300); const m = await enA(); await A.evaluate(() => { players[1].respawnT = 0.05; }); await espera(700); await quita();
  const r0 = await Q(B); let mueve = 0; for (const t of ['KeyD', 'KeyA', 'KeyW', 'KeyS']) { const o = await Q(B); await B.keyboard.down(t); await espera(300); await B.keyboard.up(t); const q = await Q(B); mueve = Math.max(mueve, Math.hypot(q.x - o.x, q.y - o.y)); }
  const vivo = await enA(); comprueba('el invitado cae a mitad de un salto y vuelve con control', m.dead && !vivo.dead && mueve > 30, `anda ${mueve.toFixed(0)} desde ${r0.x.toFixed(0)},${r0.y.toFixed(0)}`);
  await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
