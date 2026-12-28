'use strict';
// De dónde se ve salir cada proyectil: en ocho direcciones, quieto, corriendo de lado, tras girar 180° y pegado a una pared. La separación se mide en unidades del mapa.
// node alfa/pruebas/bocas.js [--id escopetera,mago,chef,medico,umbrarca,reybestias]
const { abre, partida, comprueba, acaba, arg } = require('./base');
(async () => {
  const e = await abre(), p = e.p; for (const id of String(arg('id', 'escopetera,mago,chef,medico')).split(',')) {
    await partida(p, id, 'nieve', { semilla: 5 });
    const R = await p.evaluate(() => { const a = __asedio, T = 1 / 60; props.length = solids.length = mapWalls.length = enemies.length = 0; buildSolidGrid(); const S = {}, max = (k, v) => { S[k] = Math.max(S[k] || 0, v); };
      const pon = (x, y) => { me.x = x; me.y = y; me.fireCd = 0; me.reloading = false; if (me.c.mag > 0) me.ammo = magSize(); me.hp = me.maxHp = 1e6; bullets.length = 0; keys.clear(); mouse.down = false; };
      const mira = an => { updateCam(1); mouse.x = me.x + Math.cos(an) * 260 - cam.x; mouse.y = me.y + Math.sin(an) * 260 - cam.y; };
      OPT.autoaim = me.autoAim = false; const casos = { quieto: 0, corriendo: 1, girando: 2 }; let sin = 0, lejos = 0;
      for (const k in casos) for (let d = 0; d < 8; d++) { const an = d * Math.PI / 4; pon(1300, 950); const V = [['KeyS'], ['KeyA', 'KeyS'], ['KeyA'], ['KeyA', 'KeyW'], ['KeyW'], ['KeyW', 'KeyD'], ['KeyD'], ['KeyD', 'KeyS']][d]; if (casos[k] === 1) for (const t of V) keys.add(t);
        for (let i = 0; i < 25; i++) { mira(casos[k] === 2 ? an + Math.PI : an); a.tick(T); } let b = null; mouse.down = true; me.fireCd = 0;
        for (let i = 0; i < 70 && !b; i++) { mira(an); a.tick(T); render(); b = bullets.find(q => q.o === me || q.owner === me || !q.o && !q.enemy); } if (!b) { sin++; if (sin > 2 && !Object.keys(S).length) break; continue; }   // no dispara proyectiles
        const f = balaDesde(b), s = salidaDe(me); if (!s) { sin++; continue; } const X = b.x + (f ? f[0] : 0), Y = b.y + (f ? f[1] : 0); const av = Math.hypot(b.vx, b.vy) * T; max(k, Math.max(0, Math.hypot(X - s.x, Y - s.y) - av)); lejos = Math.max(lejos, Math.hypot(s.x - me.x, s.y - me.y)); }
      let quema = 0, cruza = 0; for (let d = 0; d < 8; d++) { const an = d * Math.PI / 4; for (const muro of [0, 1]) { pon(1300, 950); enemies.length = 0; mapWalls.length = 0; const D = muro ? 135 : me.r + 16, m = a.spawn('zombi', 0, 0); m.x = me.x + Math.cos(an) * D; m.y = me.y + Math.sin(an) * D; m.hp = m.maxHp = 1e6; m.speed = 0; m.r = Math.max(m.r, 14);
          if (muro) { for (const [x, y, w, h] of [[-85, -85, 170, 30], [-85, 55, 170, 30], [-85, -85, 30, 170], [55, -85, 30, 170]]) mapWalls.push({ x: me.x + x, y: me.y + y, w, h }); buildSolidGrid(); }
          mouse.down = true; for (let i = 0; i < 60; i++) { m.x = me.x + Math.cos(an) * D; m.y = me.y + Math.sin(an) * D; mira(an); a.tick(T); } if (muro) { if (m.hp < 1e6) cruza++; } else if (m.hp < 1e6) quema++; mapWalls.length = 0; buildSolidGrid(); } }
      mouse.down = false; return { S, sin, lejos, quema, cruza }; });
    const V = Object.values(R.S); if (V.length) comprueba(`${id}: el proyectil se ve salir de la mano o del arma`, Math.max(...V) < 4, Object.entries(R.S).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ') + ` (a ${R.lejos.toFixed(0)} del centro; sin proyectil ${R.sin} de 24)`);
    comprueba(`${id}: a quemarropa acierta en las ocho direcciones`, R.quema === 8, R.quema); comprueba(`${id}: no pega a través de una pared`, R.cruza === 0, R.cruza);
  } await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
