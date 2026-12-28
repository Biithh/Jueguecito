'use strict';
// Colisiones comunes: andar contra todo, embestidas y parpadeos, apariciones y arena del jefe, con radios 16, 24 y 26.
// node alfa/pruebas/choques.js [--mapa cristal] [--parte andar|saltos|sitios|esquinas] [--n 60]
// Con --parte alcance se mira en todos los mapas que un parpadeo y un impulso avanzan, y que un salto fuera del Tren o del Barco devuelve a bordo.
// En el Barco la cubierta se inclina y empuja: ahí no se miran los tirones ni la vibración.
const { abre, partida, comprueba, acaba, arg } = require('./base');
const MAPAS = arg('mapa', '') ? arg('mapa').split(',') : ['bosque', 'cristal', 'ooo'], PARTE = arg('parte', ''), N = +arg('n', 60);
const dentro = () => {   // herramientas dentro de la página: referencia por búsqueda completa, sin usar las rejillas del juego
  const T = window.T = {};
  T.hunde = (x, y, r) => { let m = Math.max(0, r - x, r - y, x - WORLD.w + r, y - WORLD.h + r);
    for (const w of mapWalls) { if (w.nocol) continue; const nx = clamp(x, w.x, w.x + w.w), ny = clamp(y, w.y, w.y + w.h), d = Math.hypot(x - nx, y - ny); m = Math.max(m, d > 0 ? r - d : r + Math.min(x - w.x, w.x + w.w - x, y - w.y, w.y + w.h - y)); }
    for (const s of solids) m = Math.max(m, s.solid + r - Math.hypot(x - s.x, y - s.y)); return m; };
  T.mapa = r => { const C = 8, W = Math.ceil(WORLD.w / C), H = Math.ceil(WORLD.h / C), B = new Uint8Array(W * H);   // centros válidos y zonas unidas entre sí
    const marca = (x0, y0, x1, y1, t) => { for (let j = Math.max(0, Math.floor(y0 / C)); j <= Math.min(H - 1, Math.ceil(y1 / C)); j++) for (let i = Math.max(0, Math.floor(x0 / C)); i <= Math.min(W - 1, Math.ceil(x1 / C)); i++) if (t(i * C + 4, j * C + 4)) B[j * W + i] = 1; };
    for (const s of solids) { const R = s.solid + r; marca(s.x - R, s.y - R, s.x + R, s.y + R, (x, y) => (x - s.x) ** 2 + (y - s.y) ** 2 < R * R); }
    for (const w of mapWalls) if (!w.nocol) marca(w.x - r, w.y - r, w.x + w.w + r, w.y + w.h + r, (x, y) => (x - clamp(x, w.x, w.x + w.w)) ** 2 + (y - clamp(y, w.y, w.y + w.h)) ** 2 < r * r);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i * C + 4, y = j * C + 4; if (x < r || y < r || x > WORLD.w - r || y > WORLD.h - r || !onPlatform(x, y, 0)) B[j * W + i] = 1; }
    const Z = new Int32Array(W * H), tam = [0]; let n = 0; for (let k = 0; k < Z.length; k++) { if (B[k] || Z[k]) continue; n++; let c = 0; const q = [k]; Z[k] = n; while (q.length) { const a = q.pop(); c++; const i = a % W; for (const b of [i ? a - 1 : -1, i < W - 1 ? a + 1 : -1, a - W, a + W]) if (b >= 0 && b < Z.length && !B[b] && !Z[b]) { Z[b] = n; q.push(b); } } tam.push(c); }
    const gr = tam.indexOf(Math.max(...tam)); return { gr, tam, en: (x, y) => { const i = Math.floor(x / C), j = Math.floor(y / C); let m = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const z = Z[(j + b) * W + i + a]; if (z === gr) return gr; m = m || z || 0; } return m; } }; };
  T.azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  T.sale = () => { if (T.M.en(P.x, P.y) === T.M.gr) return true; const x = P.x, y = P.y, D = ['KeyW', 'KeyD', 'KeyS', 'KeyA'];   // en una ranura justa vale si andando se sale
    for (let k = 0; k < 8; k++) { cortaMov(P); P.x = x; P.y = y; P._okx = x; P._oky = y; keys.clear(); keys.add(D[k >> 1]); if (k % 2) keys.add(D[((k >> 1) + 1) % 4]); for (let s = 0; s < 50; s++) { frame(lastT + 1000 / 60, true); T.quieto(); if (T.M.en(P.x, P.y) === T.M.gr) { keys.clear(); return true; } } } keys.clear(); P.x = x; P.y = y; return false; };
  T.quieto = () => { for (const e of enemies) e.dead = true; P.hp = P.maxHp = 1e6; game.spawnT = game.phaseT = game.evT = game.portalT = 1e9; game.portal = null; P.pipeCd = 1e9; };
  T.sitio = (R, M, r) => { for (;;) { const x = R() * WORLD.w, y = R() * WORLD.h; if (T.hunde(x, y, r) <= 0 && onPlatform(x, y, 0) && M.en(x, y) === M.gr) return [x, y]; } };   // junto a algo la mitad de las veces
  T.cerca = (R, M, r) => { for (let k = 0; k < 400 && solids.length + mapWalls.length; k++) { const L = R() < solids.length / (solids.length + mapWalls.length) ? solids[Math.floor(R() * solids.length)] : null, w = mapWalls[Math.floor(R() * mapWalls.length)], a = R() * TAU; const x = L ? L.x + Math.cos(a) * (L.solid + r + 3) : w ? w.x + R() * w.w + (R() < 0.5 ? -1 : 1) * (r + w.w / 2 + 3) : 0, y = L ? L.y + Math.sin(a) * (L.solid + r + 3) : w ? w.y + R() * w.h : 0; if (T.hunde(x, y, r) <= 0 && onPlatform(x, y, 0) && M.en(x, y) === M.gr) return [x, y]; } return T.sitio(R, M, r); };
};
(async () => {
  const e = await abre(), p = e.p; await p.evaluate(dentro);
  if (!PARTE || PARTE === 'alcance') for (const mapa of await p.evaluate(() => MAP_KEYS)) {
    await partida(p, 'escopetera', mapa, { semilla: 7 });
    const q = await p.evaluate(() => { window.render = () => {}; __asedio.tick(0.1); T.quieto(); const x0 = P.x, y0 = P.y, o = { sale: chqSale(x0, y0, P.r), max: 0, preso: 0, donde: '' };
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8, q = chqRecula(P, x0 + Math.cos(a) * 250, y0 + Math.sin(a) * 250); o.max = Math.max(o.max, Math.hypot(q.x - x0, q.y - y0)); }
      if (curBiome === 'tren' || curBiome === 'barco') { const R = T.azar(3); for (const r of [16, 24, 26]) for (let i = 0; i < 40; i++) { P.r = r; const s = sitioLibre(x0 + (R() - 0.5) * 600, y0 + (R() - 0.5) * 2200, r); if (!s) continue; const a = R() * TAU; P.x = s.x; P.y = s.y; P._okx = undefined; P.jump = { t: 0.3, total: 0.3, sx: s.x, sy: s.y, tx: clamp(s.x + Math.cos(a) * 420, r, WORLD.w - r), ty: clamp(s.y + Math.sin(a) * 420, r, WORLD.h - r) };
        for (let n = 0; n < 60; n++) { frame(lastT + 1000 / 60, true); T.quieto(); } const b = toPlatform(P, 0); if (Math.hypot(b.x - P.x, b.y - P.y) > 12 || !chqSale(P.x, P.y, r) || T.hunde(P.x, P.y, r) > 0.6) { o.preso++; o.donde = `r${r} ${s.x | 0},${s.y | 0} → ${P.x | 0},${P.y | 0} a bordo ${onPlatform(P.x, P.y, 0)}, salida ${chqSale(P.x, P.y, r)}, hundido ${T.hunde(P.x, P.y, r).toFixed(1)}`; } } }
      return o; });
    comprueba(`${mapa}: desde el inicio un parpadeo avanza`, q.sale && q.max > 120, `${Math.round(q.max)}`); if (mapa === 'tren' || mapa === 'barco') comprueba(`${mapa}: un salto hacia fuera acaba a bordo`, !q.preso, `${q.preso} ${q.donde}`);
  }
  if (PARTE !== 'alcance') for (const mapa of MAPAS) for (const [id, r] of [['escopetera', 16], ['golem', 24], ['escopetera', 26]]) {
    await partida(p, id, mapa, { semilla: 7 }); await p.evaluate(r => { window.render = () => {}; P.r = r; T.M = T.mapa(r); T.quieto(); }, r); const et = `${mapa} r${r}`;
    if (!PARTE || PARTE === 'andar') {
      const q = await p.evaluate(({ N, r }) => { const R = T.azar(11), o = { hunde: 0, hx: '', salto: 0, sx: '', vibra: 0, vx: '', fuera: 0, fx: '' }, D = ['KeyW', 'KeyD', 'KeyS', 'KeyA'];
        for (let i = 0; i < N; i++) { const [x, y] = T.cerca(R, T.M, r), k = Math.floor(R() * 8), hz = i % 3 ? 60 : 20, ks = k % 2 ? [D[k >> 1], D[((k >> 1) + 1) % 4]] : [D[k >> 1]]; P.x = x; P.y = y; P.wet = 0; P._okx = undefined; pushOutSolids(P); keys.clear(); for (const c of ks) keys.add(c); let ax = P.x, ay = P.y, bx = ax, by = ay, vib = 0; const donde = () => `${x.toFixed(1)},${y.toFixed(1)} ${ks.join('+')} a ${hz}`;
          for (let s = 0; s < hz * 0.9; s++) { const max = (withPlayer(P, moveSpeed) + (curBiome === "barco" ? 95 : 0)) / hz; frame(lastT + 1000 / hz, true); T.quieto(); const h = T.hunde(P.x, P.y, r), d = Math.hypot(P.x - ax, P.y - ay); if (h > o.hunde) { o.hunde = h; o.hx = donde(); } if (d > max * 1.02 + 0.6 && d / max > o.salto) { o.salto = d / max; o.sx = donde(); }
            if (s > 4 && d > 1.2 && Math.hypot(P.x - bx, P.y - by) < d * 0.25) vib++; bx = ax; by = ay; ax = P.x; ay = P.y; }
          if (vib > hz * 0.2) { o.vibra++; o.vx = donde(); } if (!T.sale()) { o.fuera++; o.fx = donde(); } }
        keys.clear(); return o; }, { N, r });
      comprueba(`${et}: andando nunca queda dentro de nada`, q.hunde < 0.6, `${q.hunde.toFixed(2)} ${q.hx}`); if (mapa !== 'barco') comprueba(`${et}: sin tirones ni aceleración gratis`, q.salto === 0, q.salto ? `×${q.salto.toFixed(2)} ${q.sx}` : ''); if (mapa !== 'barco') comprueba(`${et}: no vibra contra las esquinas`, !q.vibra, `${q.vibra} de ${N} ${q.vx}`); comprueba(`${et}: andando no atraviesa a otra zona`, !q.fuera, `${q.fuera} ${q.fx}`);
    }
    if (!PARTE || PARTE === 'saltos') {
      const S = { embestida: 'P.dash = { t: 0.42, vx: ux * 650, vy: uy * 650, hit: [], dmg: 0, charge: true, carry: [], stun: 0 }', esquiva: 'P.dash = { t: 0.3, vx: ux * 900, vy: uy * 900, hit: [], dmg: 0 }', acometida: 'P.rush = { t: 0.5, total: 0.5, hitT: new Map(), dmg: 0, speed: 1000 }', salto: 'P.jump = { t: 0.5, total: 0.5, sx: P.x, sy: P.y, tx: clamp(P.x + ux * 330, P.r, WORLD.w - P.r), ty: clamp(P.y + uy * 330, P.r, WORLD.h - P.r) }', impulso: 'H.dash(300, 0, "#fff")', parpadeo: 'H.tele(300, "#fff")', gancho: 'zipTo(P.x + ux * 380, P.y + uy * 380)', cambio: 'const w = spawnEnemy("zombi", { x: P.x + ux * 200, y: P.y + uy * 200 }); w.r = 12; pushOutSolids(w); swapWith(w)' };
      for (const [n, cod] of Object.entries(S)) for (const hz of [60, 20]) { const q = await p.evaluate(({ n, cod, N, r, hz }) => { const R = T.azar(23), o = { mal: 0, mx: '', fuera: 0, fx: '' }, f = new Function('P', 'ux', 'uy', cod);
          for (let i = 0; i < N; i++) { const [x, y] = T.cerca(R, T.M, r), a = R() * TAU, ux = Math.cos(a), uy = Math.sin(a); P.x = x; P.y = y; P.wet = 0; P.dash = P.rush = P.jump = P.zip = null; keys.clear(); const ap = () => { mouse.x = x + ux * 700 - cam.x; mouse.y = y + uy * 700 - cam.y; }; updateCam(); ap(); P.angle = a; P.aimX = x + ux * 700; P.aimY = y + uy * 700;
            withPlayer(P, () => f(P, ux, uy)); let peor = 0; for (let s = 0; s < hz * 0.8; s++) { ap(); frame(lastT + 1000 / hz, true); T.quieto(); } const h = T.hunde(P.x, P.y, r); if (h > 0.6) { o.mal++; o.mx = `${x.toFixed(0)},${y.toFixed(0)} ángulo ${a.toFixed(2)} → ${P.x.toFixed(0)},${P.y.toFixed(0)} hundido ${h.toFixed(1)}`; } else if (!T.sale()) { o.fuera++; o.fx = `${x.toFixed(0)},${y.toFixed(0)} ángulo ${a.toFixed(2)} → ${P.x.toFixed(0)},${P.y.toFixed(0)}`; } }
          return o; }, { n, cod, N: Math.ceil(N / 2), r, hz });
        comprueba(`${et}: ${n} a ${hz} acaba en sitio válido y con salida`, !q.mal && !q.fuera, `${q.mal} dentro, ${q.fuera} encerrados ${q.mx || q.fx}`); }
    }
    if (!PARTE || PARTE === 'sitios') {
      const q = await p.evaluate(({ N, r }) => { const R = T.azar(31), o = {}, cuenta = (k, x, y, rr, M) => { const c = o[k] || (o[k] = { n: 0, mal: 0, x: '' }); c.n++; if (T.hunde(x, y, rr) > 0.6 || M.en(x, y) !== M.gr) { c.mal++; c.x = `${x.toFixed(0)},${y.toFixed(0)} hundido ${T.hunde(x, y, rr).toFixed(1)}`; } }; Math.random = T.azar(5);
        for (let i = 0; i < N; i++) { const [x, y] = T.cerca(R, T.M, r); P.x = x; P.y = y; game.t += 1; updateCam(); items = []; spawnItemNear(); const I = items[0]; let ok = 0; for (let k = 0; k < 24 && !ok; k++) { const a = k * TAU / 24, X = I.x + Math.cos(a) * (r + 14), Y = I.y + Math.sin(a) * (r + 14); ok = T.hunde(X, Y, r) <= 0 && T.M.en(X, Y) === T.M.gr; } const c = o.objeto || (o.objeto = { n: 0, mal: 0, x: '' }); c.n++; if (!ok && T.M.en(I.x, I.y) !== T.M.gr) { c.mal++; c.x = `${I.x.toFixed(0)},${I.y.toFixed(0)}`; }
          if (i < N / 3) { spawnPortal(); let pk = 0; for (let k = 0; k < 24 && !pk; k++) { const a = k * TAU / 24, X = game.portal.x + Math.cos(a) * 30, Y = game.portal.y + Math.sin(a) * 30; pk = T.M.en(X, Y) === T.M.gr; } const d = o.portal || (o.portal = { n: 0, mal: 0, x: '' }); d.n++; if (!pk) { d.mal++; d.x = `${game.portal.x.toFixed(0)},${game.portal.y.toFixed(0)}`; } game.portal = null; }
          const Q = makePlayer(CHARS[0], x, y); Q.idx = 1; Q.r = r; const L = players; players = [P, Q]; Q.dead = true; revivePlayer(Q); players = L; pushOutSolids(Q); cuenta('reaparición', Q.x, Q.y, r, T.M); }
        const W0 = mapWalls; for (let i = 0; i < 12; i++) { const [x, y] = T.cerca(R, T.M, r); mapWalls = W0.slice(); P.x = x; P.y = y; game.bk = null; startBoss(); for (let s = 0; s < 150; s++) { T.quieto(); const B = game.boss; if (B) { B.dead = true; } enemies = []; frame(lastT + 1000 / 60, true); if (!game.arena) break; } const c = o.jefe || (o.jefe = { n: 0, mal: 0, x: '' }); c.n++; if (T.hunde(P.x, P.y, r) > 0.6) { c.mal++; c.x = `${P.x.toFixed(0)},${P.y.toFixed(0)} hundido ${T.hunde(P.x, P.y, r).toFixed(1)}`; } game.arena = null; game.boss = null; game.phase = 'rest'; game.phaseT = 1e9; }
        mapWalls = W0; return o; }, { N, r });
      for (const k in q) comprueba(`${et}: ${k} en sitio alcanzable`, !q[k].mal, `${q[k].mal} de ${q[k].n} ${q[k].x}`);
    }
  }
  await acaba(e);
})().catch(e => { console.error(e); process.exit(2); });
