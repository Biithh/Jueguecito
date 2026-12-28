'use strict';
// Ritmo de una partida normal, oleada a oleada, con un jugador automático que se mueve de tres maneras muy distintas.
// Si «quieto», «vueltas» y «huye» salen igual de una oleada, esa oleada no pide ninguna decisión. No mide diversión: solo señala dónde mirar.
// node pruebas/ritmo.js --mapa bosque --id escopetera --semillas 3 --oleadas 5 [--como quieto,vueltas,huye] [--plan 0|1]
const { abre, partida, arg } = require('./base');
const dentro = () => {
  window.juega = (como, max) => {
    const O = [], R = {}; let W = null, giro = 0, dir = 0, ang = 0, ultH = 0, ult = null; const fin = {};
    const pasa = (x, y) => { const r = P.r; return x > r && y > r && x < WORLD.w - r && y < WORLD.h - r && chqVale(x, y, r) && (!game.arena || Math.hypot(x - game.arena.x, y - game.arena.y) < game.arena.r - r - 20); };
    const nueva = () => { W = { w: game.wave, fase: game.phase, t: 0, sin: 0, dan: 0, enc: 0, danEnc: 0, giros: 0, k0: stats.kills, lad: [0, 0, 0, 0], tir: 0, n: 0, hue: 0, hn: 0, eje: 0, en: 0 }; O.push(W); };
    P.autoAim = true; const quiere = () => {
      if (como === 'quieto') return null; let bx = 0, by = 0;
      if (como === 'vueltas') { ang += 1 / 60 * 0.75; bx = Math.cos(ang); by = Math.sin(ang); }
      else {   // huye de lo que tiene cerca, esquiva balas y recoge lo que brilla cuando puede
        for (const e of enemies) { if (e.dead) continue; const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 330) { const f = (330 - d) / 330; bx += dx / d * f * f * 3; by += dy / d * f * f * 3; } }
        for (const b of ebullets) { const dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 170 && dx * b.vx + dy * b.vy > 0) { const s = Math.sign(dx * b.vy - dy * b.vx) || 1, v = Math.hypot(b.vx, b.vy) || 1; bx += b.vy / v * s * 1.2; by += -b.vx / v * s * 1.2; } }
        let m = null, md = 420; for (const g of gems) { const d = Math.hypot(g.x - P.x, g.y - P.y); if (d < md) { md = d; m = g; } } for (const g of items) { const d = Math.hypot(g.x - P.x, g.y - P.y) * 0.7; if (d < md) { md = d; m = g; } }
        if (m) { bx += (m.x - P.x) / (md + 1) * 0.55; by += (m.y - P.y) / (md + 1) * 0.55; }
        const c = [WORLD.w / 2 - P.x, WORLD.h / 2 - P.y], cd = Math.hypot(...c); if (cd > 700) { bx += c[0] / cd * 0.35; by += c[1] / cd * 0.35; }
        if (Math.hypot(bx, by) < 0.12) return null;
      }
      const a0 = Math.atan2(by, bx); for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const a = a0 + da; if (pasa(P.x + Math.cos(a) * 34, P.y + Math.sin(a) * 34) && pasa(P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 80)) { if (como === 'vueltas' && da) ang = a; return a; } } return a0;
    };
    window.render = () => {}; const T0 = performance.now(); let hp = P.hp, muere = 0; nueva();
    for (let i = 0; i < 60 * 60 * 6; i++) {
      if (state === 'levelup') { if (me.choices) { cardsReadyAt = 0; const c = me.choices, k = Math.floor(Math.random() * c.length); fin[c[k].type === 'perk' ? c[k].p.name : c[k].u.name] = 1; applyChoice(me, k); } continue; }
      if (me.pendingUps > 0 && game.phase === 'rest') game.wantLevel = true;
      if (game.wave !== W.w || game.phase !== W.fase) { W.k = stats.kills - W.k0; if (game.wave > max) break; nueva(); }
      keys.clear(); const a = quiere(); if (a !== null) { const c = Math.cos(a), s = Math.sin(a); if (c > 0.38) keys.add('KeyD'); if (c < -0.38) keys.add('KeyA'); if (s > 0.38) keys.add('KeyS'); if (s < -0.38) keys.add('KeyW'); if (ult !== null && Math.cos(a - ult) < -0.5 && i - ultH > 20) { W.giros++; ultH = i; ult = a; } if (ult === null || i % 30 === 0) ult = a; }
      let cerca = 0, q = [0, 0, 0, 0], tiene = 0; for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d < 620) tiene++; if (d < 170) q[(dx > 0 ? 1 : 0) + (dy > 0 ? 2 : 0)] = 1; if (d < 620 && e.t.shoot !== undefined) W.tir++; if (d < 620) W.lad[Math.floor((Math.atan2(dy, dx) + Math.PI / 4 + TAU) % TAU / (Math.PI / 2)) % 4]++; }
      { const A = []; let ej = 0; for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y; if (dx * dx + dy * dy < 420 * 420) { A.push(Math.atan2(dy, dx)); ej += Math.abs(dx) > Math.abs(dy) ? 1 : -1; } } if (A.length > 3) { A.sort((a, b) => a - b); let m = A[0] + TAU - A[A.length - 1]; for (let k = 1; k < A.length; k++) m = Math.max(m, A[k] - A[k - 1]); W.hue += m; W.hn++; W.eje += Math.abs(ej) / A.length; } }
      mouse.down = tiene > 0; if (tiene && P.abCd <= 0 && i % 30 === 0) __asedio.useAbility(); if (P.ult >= 100 && tiene > 6) __asedio.useUlt();
      const h0 = P.hp; __asedio.tick(1 / 60); W.t += 1 / 60; W.n = Math.max(W.n, tiene); if (!tiene) W.sin += 1 / 60; const enc = q[0] + q[1] + q[2] + q[3] >= 3; if (enc) W.enc += 1 / 60; const d = Math.max(0, h0 - P.hp); W.dan += d; if (enc) W.danEnc += d;
      if (P.dead || state === 'over' || state === 'gameover') { muere = game.t; break; } if (performance.now() - T0 > 40000) { O.push({ corta: 1 }); break; }
    }
    W.k = stats.kills - W.k0; return { O: O.filter(o => o.w), muere, t: game.t, hp: Math.max(0, P.hp) / P.maxHp, cartas: Object.keys(fin).length, niv: P.level };
  };
};
(async () => {
  const e = await abre(), p = e.p; await p.evaluate(dentro); const como = String(arg('como', 'quieto,vueltas,huye')).split(','), N = +arg('semillas', 3), max = +arg('oleadas', 4), plan = arg('plan', null);
  for (const mapa of String(arg('mapa', 'bosque')).split(',')) for (const id of String(arg('id', 'escopetera')).split(',')) {
    console.log(`\n${mapa} · ${id}`); for (const c of como) {
      const L = []; for (let s = 1; s <= N; s++) { await partida(p, id, mapa, { semilla: s * 977, oleadas: true }); if (plan !== null) await p.evaluate(v => { window.SIN_PLAN = !v; }, +plan); L.push(await p.evaluate(([c, m]) => juega(c, m), [c, max])); }
      console.log(` ${c}: ${L.map(l => l.muere ? `cae a los ${l.muere.toFixed(0)} s` : `aguanta con ${(l.hp * 100).toFixed(0)} %`).join(' · ')} · nivel ${L.map(l => l.niv).join('/')} · ${L.map(l => l.cartas).join('/')} cartas distintas`);
      const G = {}; for (const l of L) for (const o of l.O) { const k = o.w + (o.fase === 'rest' ? 'd' : o.fase === 'boss' ? 'j' : ''); (G[k] = G[k] || []).push(o); }
      for (const k in G) { const g = G[k], m = f => g.reduce((a, o) => a + f(o), 0) / g.length, tot = o => o.lad.reduce((a, b) => a + b, 0) || 1; console.log(`   ${k.padEnd(3)} ${m(o => o.t).toFixed(0).padStart(3)} s · sin nadie a mano ${m(o => o.sin).toFixed(1).padStart(4)} s · hasta ${m(o => o.n).toFixed(0).padStart(3)} a la vez · bajas ${m(o => o.k).toFixed(0).padStart(3)} · daño ${m(o => o.dan).toFixed(0).padStart(3)} (rodeado ${m(o => o.danEnc).toFixed(0)}) · rodeado ${m(o => o.enc).toFixed(1)} s · cambios de rumbo ${m(o => o.giros).toFixed(1)} · mayor hueco ${(m(o => o.hn ? o.hue / o.hn : 0) * 57.3).toFixed(0)}° · en un solo eje ${(m(o => o.hn ? o.eje / o.hn : 0) * 100).toFixed(0)} %`); }
    } }
  await e.cierra(); process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
