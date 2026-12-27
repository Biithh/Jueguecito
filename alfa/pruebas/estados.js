'use strict';
// Estados capaces de quitar el control: habilidad mantenida, pausa, foco perdido, joystick, viaje, muerte y reaparición. node alfa/pruebas/estados.js
const { abre, partida, anda, comprueba, acaba } = require('./base');
const tick = (p, s) => p.evaluate(s => { const R = window.render; window.render = () => {}; try { __asedio.tick(s); } finally { window.render = R; } }, s);
const vel = async p => { await tick(p, 2.2); let m = 0; for (const t of ['KeyD', 'KeyA', 'KeyW', 'KeyS']) m = Math.max(m, (await anda(p, [t], 0.3)).at(-1).v); return m; };   // la mejor de las cuatro direcciones: puede haber un árbol al lado
const foco = p => p.evaluate(() => window.dispatchEvent(new Event('blur')));
const sigue = p => p.evaluate(() => { if (state === 'paused') resumeGame(); });
const libre = async (p, nombre, extra) => { const v = await vel(p), q = await p.evaluate(() => { const P = __asedio.P; return ['projPlan', 'web', 'inhale', 'building', 'diveHold', 'kiCharge', 'spinCharge', 'forgeHold'].filter(k => P[k]).join(',') + (state !== 'playing' ? ' ' + state : ''); });
  comprueba(nombre, v > 60 && !q, `velocidad ${v.toFixed(0)}${q ? ' · sigue: ' + q : ''}${extra || ''}`); };
(async () => {
  const e = await abre(), p = e.p;
  // habilidades que se mantienen: soltar tras perder el foco, en pausa o eligiendo mejoras
  for (const id of ['guerrero', 'forjadora', 'centella', 'proyector', 'aracnido', 'gloton', 'mancha']) {
    for (const modo of ['foco', 'pausa', 'cartas']) {
      await partida(p, id, 'bosque', { semilla: 5 }); await p.keyboard.down('Space'); await tick(p, id === 'forjadora' ? 0.2 : 0.3);
      if (modo === 'foco') { await foco(p); await sigue(p); }
      else if (modo === 'pausa') { await p.keyboard.press('Escape'); await p.keyboard.up('Space'); await sigue(p); }
      else { await p.evaluate(() => { __asedio.P.pendingUps = 1; openLevelUp(); }); await p.keyboard.up('Space'); await p.evaluate(() => { me.choices && applyChoice(me, 0); }); }
      await libre(p, `${id}: suelta la habilidad (${modo})`); await p.keyboard.up('Space');
    }
  }
  // teclas que siguen pulsadas al volver de la pausa, del menú de objetos y al empezar otra partida
  await partida(p, 'escopetera', 'bosque'); await p.keyboard.down('KeyD'); await tick(p, 0.2); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  let v = (await anda(p, [], 0.3)).at(-1).v; comprueba('sigue andando al quitar la pausa', v > 60, v.toFixed(0));
  await partida(p, 'escopetera', 'bosque'); v = (await anda(p, [], 0.3)).at(-1).v; comprueba('sigue andando al empezar otra partida', v > 60, v.toFixed(0));
  await p.keyboard.press('Escape'); await p.keyboard.up('KeyD'); await p.keyboard.press('Escape'); v = (await anda(p, [], 0.3)).at(-1).v; comprueba('y se para si la soltaste en la pausa', v < 1, v.toFixed(0));
  await p.keyboard.down('KeyD'); await tick(p, 0.1); await foco(p); await sigue(p); v = (await anda(p, [], 0.3)).at(-1).v; comprueba('sin foco no se queda una tecla pegada', v < 1, v.toFixed(0)); await p.keyboard.up('KeyD');
  // joystick cancelado
  await p.evaluate(() => { joy.id = 7; joy.on = true; joy.ox = joy.oy = 100; joy.x = 160; joy.y = 100; joyKeys(); }); await tick(p, 0.1); await foco(p); await sigue(p);
  v = (await anda(p, [], 0.3)).at(-1).v; const j = await p.evaluate(() => joy.id); comprueba('el joystick se suelta al perder el foco', v < 1 && j === null, `${v.toFixed(0)} · id ${j}`); await p.evaluate(() => { joy.id = null; joy.on = false; joyKeys(); });
  // la carga del ratón y la Q mantenida
  await p.keyboard.down('KeyQ'); await p.evaluate(() => { __asedio.P.qHeld = performance.now(); }); await foco(p); await sigue(p); comprueba('la Q mantenida se olvida sin foco', await p.evaluate(() => !__asedio.P.qHeld)); await p.keyboard.up('KeyQ');
  // viaje en mitad de un desplazamiento: hay que quedarse en el sitio de llegada
  const viaja = async (id, prep, espera = 0.1) => {
    await p.evaluate(() => localStorage.setItem('asedio_kaiju_estilo', 'sg')); await partida(p, id, 'bosque', { semilla: 9 });
    const r = await p.evaluate(({ prep, espera }) => { const A = __asedio, P = A.P, R = window.render; window.render = () => {}; P.hp = P.maxHp = 1e6; P.x = 500; P.y = 500; A.tick(0.05); A.withPlayer(P, () => new Function('P', prep)(P)); A.tick(espera);
      const antes = [P.x, P.y]; A.travel('nieve'); const x = P.x, y = P.y; let max = 0; for (let i = 0; i < 150; i++) { A.tick(1 / 60); max = Math.max(max, Math.hypot(P.x - x, P.y - y)); } window.render = R; return { antes, max, r: P.r }; }, { prep, espera });
    comprueba(`viaje a mitad de ${id}`, r.max < 90, `se aparta ${r.max.toFixed(0)}`); const w = await vel(p); comprueba(`viaje a mitad de ${id}: recupera el paso`, w > 40, w.toFixed(0)); };
  await viaja('saltarin', 'P.jump = { t: 0.7, total: 0.7, sx: P.x, sy: P.y, tx: P.x + 300, ty: P.y }');
  await viaja('capitan', 'zipTo(P.x + 400, P.y)');
  await viaja('aracnido', 'P.web = { ax: P.x + 200, ay: P.y, L: 200 }; P.svx = 0; P.svy = 400');
  await viaja('proyector', 'P.projRun = { pts: Array.from({ length: 12 }, (_, i) => ({ x: P.x + i * 40, y: P.y })), i: 0, f: 0 }');
  await viaja('impostor', 'P.tunnel = { t: 0.5, tx: P.x + 200, ty: P.y }');
  await viaja('kaiju', 'P.sgFly = 0.6; P.sgFx = P.x; P.sgFy = P.y; P.sgTx = P.x + 300; P.sgTy = P.y');
  await viaja('bakugo', 'bkUlt()', 0.4);
  await viaja('doraemon', 'drDoor()');
  await viaja('joker', 'const q = __asedio.spawn("zombi", 150, 0); P.angle = 0; const w = enemies[enemies.length - 1]; w.x = P.x + 150; w.y = P.y; pzAmbush()', 0.05);
  await viaja('escopetera', 'P.dash = { t: 0.42, vx: 650, vy: 0, hit: [], dmg: 0, charge: true, carry: [], stun: 0 }');
  // caer en mitad de un desplazamiento con un compañero vivo, y volver
  for (const [id, prep] of [['saltarin', 'P.jump = { t: 0.7, total: 0.7, sx: P.x, sy: P.y, tx: P.x + 300, ty: P.y }'], ['capitan', 'zipTo(P.x + 400, P.y)'], ['proyector', 'P.projRun = { pts: Array.from({ length: 12 }, (_, i) => ({ x: P.x + i * 40, y: P.y })), i: 0, f: 0 }'],
    ['kaiju', 'P.sgFly = 0.6; P.sgFx = P.x; P.sgFy = P.y; P.sgTx = P.x + 300; P.sgTy = P.y'], ['gloton', 'P.inhale = true'], ['minero', 'P.building = true'], ['bakugo', 'bkUlt()'], ['pilota', 'P.mechOn = false; P.mechDrop = { t: 1, total: 1 }'], ['topo', '']]) {
    await partida(p, id, 'nieve', { semilla: 3 });
    const r = await p.evaluate(prep => { const A = __asedio, P = A.P, R = window.render; window.render = () => {}; const M = makePlayer(CHARS[0], 900, 900); M.idx = 1; initPlayerExtras(M); M.view = { x: 0, y: 0, w: VW, h: VH }; M.inp = { keys: new Set(), tapped: new Set(), mouse: { x: 0, y: 0, rx: 0, ry: 0, down: false, tap: 0 }, aimX: 0, aimY: 0 }; players.push(M); P.x = 500; P.y = 1500; A.tick(0.05); A.withPlayer(P, () => new Function('P', prep)(P)); A.tick(0.1);
      P.hp = 0; A.tick(0.02); const caido = P.dead; P.respawnT = 0.01; A.tick(0.03); const d = []; for (let i = 0; i < 90; i++) { M.hp = M.maxHp; P.hp = P.maxHp; A.tick(1 / 60); d.push(Math.hypot(P.x - M.x, P.y - M.y)); } window.render = R; return { caido, vivo: !P.dead, d: Math.max(...d) }; }, prep);
    const w = await vel(p); comprueba(`${id}: cae a mitad y vuelve junto al compañero con control`, r.caido && r.vivo && r.d < 260 && w > 40, `distancia ${r.d.toFixed(0)}, velocidad ${w.toFixed(0)}`);
  }
  await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
