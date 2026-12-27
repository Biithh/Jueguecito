'use strict';
// Equilibrio con el mismo jugador automático para todos: partida normal con oleadas, mismas semillas y mejoras. node alfa/pruebas/equilibrio.js id[,id] [--semillas 1,2,3] [--seg 200] [--mapa bosque] [--modo sinhab|ahorra] (sinhab: no usa la habilidad; ahorra: el Maestro guarda la C hasta seis sombras o la gasta en cuanto puede)
const { abre, partida, arg } = require('./base');
(async () => {
  const ids = process.argv[2].split(','), sem = arg('semillas', '1,2,3').split(',').map(Number), seg = +arg('seg', 200), mapa = arg('mapa', 'bosque'), modo = arg('modo', ''), e = await abre(), p = e.p;
  for (const id of ids) for (const s of sem) {
    await partida(p, id, mapa, { semilla: s * 101, oleadas: true });
    const r = await p.evaluate(({ seg, modo }) => {
      const A = __asedio, R = window.render, U = { ab: 0, c: 0, q: 0, dmg: 0, rec: 0, ocioso: 0, formas: {} }; window.render = () => {}; const de = damageEnemy; me.evoSec = true; let caidas = 0, prev = me.hp, t0 = game.t, jefe = 0, tj = 0;
      damageEnemy = function (q, d) { const h = q.hp; const v = de.apply(this, arguments); if (!q.dummy) { const x = Math.max(0, Math.min(h, h - Math.max(0, q.hp))); U.dmg += x; if (me.c.id === 'reybestias') { const f = me.rbQ > 0 ? 5 : me.rbT > 0 ? me.rbF : 0; U.formas[f] = (U.formas[f] || 0) + x; } } return v; };
      try { for (let i = 0; i < seg * 60; i++) {
        if (state === 'levelup' || $('levelup').classList.contains('show')) { const k = (me.choices || []).findIndex(c => c && c.id === 'evo_sec'); applyChoice(me, Math.max(0, k)); continue; }
        if (state !== 'playing') { if (state === 'dead') break; if (state === 'paused') resumeGame(); }
        if (me.pendingUps > 0 && i % 60 === 0) openLevelUp();
        let e1 = null, m = 1e9, cerca = 0, fx = 0, fy = 0; for (const q of enemies) { if (q.dead || q.charm > 0) continue; const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < m) { m = d; e1 = q; } if (d < 120) { cerca++; fx += (me.x - q.x) / d; fy += (me.y - q.y) / d; } }
        keys.clear(); const al = me.c.kind === 'melee' ? (me.c.reach || 90) * 0.72 : 260; if (e1) { me.autoAim = false; me.angle = Math.atan2(e1.y - me.y, e1.x - me.x); mouse.x = VW / 2 + (e1.x - me.x) * (innerWidth / VW || 1); mouse.y = VH / 2 + (e1.y - me.y); me.aimX = e1.x; me.aimY = e1.y; mouse.down = true; let dx, dy; if (cerca > 4 || me.hp < me.maxHp * 0.35 && m < 200) { dx = fx; dy = fy; } else if (m > al) { dx = e1.x - me.x; dy = e1.y - me.y; } else { dx = -(e1.y - me.y) + (me.x - e1.x) * 0.5; dy = e1.x - me.x + (me.y - e1.y) * 0.5; } if (U.o && i - U.o[2] > 70) { const s = Math.floor(i / 90) % 2 ? 1 : -1; [dx, dy] = [-dy * s, dx * s]; } if (Math.abs(dx) > Math.abs(dy) * 0.4) keys.add(dx > 0 ? 'KeyD' : 'KeyA'); if (Math.abs(dy) > Math.abs(dx) * 0.4) keys.add(dy > 0 ? 'KeyS' : 'KeyW'); } else { mouse.down = false; const g = gems[0]; if (g) { keys.add(g.x > me.x ? 'KeyD' : 'KeyA'); if (Math.abs(g.y - me.y) > 20) keys.add(g.y > me.y ? 'KeyS' : 'KeyW'); } }
        if (e1 && i % 6 === 0) { if (modo !== 'sinhab' && !(me.abCd > 0) && (cerca || m < 260)) { U.ab++; useAbility(); releaseAbility && releaseAbility(); } if (me.evoSec && !(me.secCd > 0) && m < 260 && (modo !== 'ahorra' || (me.umS || 0) >= 6)) { U.c++; useSecond(); } if (me.ult >= 1 && cerca > 1) { U.q++; useUlt(); } if (!cerca && m > al * 1.6) U.ocioso += 0.1; }
        if (!U.o || Math.hypot(me.x - U.o[0], me.y - U.o[1]) > 40 || !keys.size) U.o = [me.x, me.y, i]; else if (i - U.o[2] > (U.fijo ? U.fijo[0] : 480)) U.fijo = [i - U.o[2], Math.round(me.x), Math.round(me.y), me.umS, e1 ? Math.round(e1.x) + ',' + Math.round(e1.y) + ' ' + e1.type : '', [...keys].join('+')];
        const h0 = me.hp; A.tick(1 / 60); if (me.hp < h0) U.rec += h0 - me.hp; if (enemies.some(q => q.type === 'jefe')) tj += 1 / 60; else if (tj && !jefe) jefe = tj;
        if (me.hp <= me.maxHp * 0.05 || me.dead) { caidas++; me.hp = me.maxHp; me.dead = false; if (state === 'dead') state = 'playing'; }
      } } finally { damageEnemy = de; window.render = R; keys.clear(); mouse.down = false; }
      return Object.assign(U, { oleada: game.wave, bajas: stats.kills, nivel: me.level || game.level, caidas, jefe: +jefe.toFixed(1), t: Math.round(game.t - t0) });
    }, { seg, modo });
    const f = Object.values(r.formas).reduce((a, b) => a + b, 0); console.log(`${id.padEnd(11)} s${s} ${r.t} s · oleada ${r.oleada} · bajas ${r.bajas} · daño ${Math.round(r.dmg)} · recibe ${Math.round(r.rec)} · caídas ${r.caidas} · jefe en ${r.jefe} s · usa ${r.ab}/${r.c}/${r.q} · sin nadie a tiro ${r.ocioso.toFixed(0)} s${f ? ' · por forma ' + Object.entries(r.formas).map(([k, v]) => ['vara', 'tigre', 'gorila', 'águila', 'dragón', 'quilin'][k] + ' ' + Math.round(v / f * 100) + ' %').join(', ') : ''}${r.fijo ? ` · PARADO ${Math.round(r.fijo[0] / 60)} s en ${r.fijo.slice(1).join(' ')}` : ''}`);
  }
  if (e.errores.length) console.log('errores', [...new Set(e.errores)].slice(0, 3)); await e.cierra(); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
