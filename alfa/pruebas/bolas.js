'use strict';
// Bolas gigantes de las ultis (Naruto, Ryu, Johnny, Gyro): tiro libre, poste, pared e impacto a la vez que el poste. Cuenta estallidos y daño a quien está delante y a quien está detrás.
// node alfa/pruebas/bolas.js [--id shinobi,karateka,tusk,gyro] [--raiz OTRA_COPIA]
const { abre, partida, comprueba, acaba, arg } = require('./base');
(async () => {
  const e = await abre(), p = e.p; for (const id of String(arg('id', 'shinobi,karateka,tusk,gyro')).split(',')) {
    const R = {}; for (const caso of ['libre', 'poste', 'pared', 'a la vez']) { await partida(p, id, 'nieve', { semilla: 5 });
      R[caso] = await p.evaluate(caso => { const a = __asedio, T = 1 / 60; props.length = solids.length = mapWalls.length = enemies.length = 0; OPT.autoaim = me.autoAim = false; me.x = 900; me.y = 1200; me.hp = me.maxHp = 1e6;
        const D = 260; if (caso === 'pared') mapWalls.push({ x: me.x + D, y: me.y - 220, w: 40, h: 440 }); else if (caso !== 'libre') { const o = { x: me.x + D, y: me.y, solid: 22, s: 22, type: 'tree' }; solids.push(o); } buildSolidGrid();
        const pon = (dx, dy) => { const m = a.spawn('zombi', 0, 0); m.x = me.x + dx; m.y = me.y + dy; m.hp = m.maxHp = 1e7; m.speed = 0; m.stun = 99; m._x = m.x; m._y = m.y; return m; };
        const cerca = pon(D - (caso === 'a la vez' ? 24 : 40), caso === 'a la vez' ? 0 : 88), detras = pon(D + 95, 0), L = [cerca, detras];
        let fin = 0; const de = window.damageEnemy; let en = 0; const caz = f => { const o = window[f]; if (!o) return; window[f] = function (b) { fin++; return o.apply(this, arguments); }; return () => window[f] = o; }; const s1 = caz('zrRompe'); let ex = 0; const oe = window.explosionAt; window.explosionAt = function () { ex++; return oe.apply(this, arguments); };
        me.ult = 100; const mira = () => { updateCam(1); mouse.x = me.x + 260 - cam.x; mouse.y = me.y - cam.y; }; mira(); a.tick(T); a.useUlt(); let nac = 0, x1 = 0; const O = []; const h0 = L.map(m => m.hp); let ant = [...h0], golpe = [0, 0];
        for (let i = 0; i < 330; i++) { mira(); a.tick(T); for (const m of L) { m.x = m._x; m.y = m._y; } const b = bullets.find(b => b.endBoom); if (b) { nac = 1; x1 = b.x - me.x; } L.forEach((m, k) => { golpe[k] = Math.max(golpe[k], ant[k] - m.hp); }); ant = L.map(m => m.hp); }
        window.explosionAt = oe; s1 && s1(); return { nac, topes: fin, estalla: ex, hasta: Math.round(x1), cerca: Math.round(h0[0] - L[0].hp), detras: Math.round(h0[1] - L[1].hp), pico: golpe.map(Math.round) }; }, caso); }
    for (const c in R) console.log(`  ${id} · ${c}: ${JSON.stringify(R[c])}`);
    comprueba(`${id}: libre estalla una vez al final`, R.libre.nac && R.libre.topes === 0, R.libre.estalla); comprueba(`${id}: contra un poste estalla una sola vez`, R.poste.topes === 1 && R.poste.estalla === 0, `${R.poste.topes}`);
    comprueba(`${id}: contra una pared alcanza al de delante y no al de detrás`, R.pared.cerca > 0 && R.pared.detras === 0, `${R.pared.cerca} / ${R.pared.detras}`);
  } await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
