'use strict';
// =============================================================== cuerpos que chocan (24-12-2026, beta)
//   Nadie se atraviesa: ni los enemigos entre ellos ni contigo. Cada uno pesa según su tamaño, así que a un zombi lo apartas andando y a un gólem lo tienes que rodear.
//   Quien embiste, vuela, salta o va bajo tierra pasa (pasa(Q)). Si te rodean del todo y sigues empujando, a la media te abres hueco (Q._apr): nunca te quedas encerrado.
//   Sustituye a separate() de 11-bucle.js. El invitado aplica lo suyo en su pantalla con Choque.yo().
const Choque = (() => {
  const { min, max, hypot, floor, abs } = Math, ITER = 3, TOPE = 7;
  const pasa = Q => Q.dead || Q.dash || Q.rush || Q.flight || Q.submerged || Q.burrow || Q.jump || Q.web || Q.zip || Q.ball > 0 || Q.boost > 0 || Q.copter > 0 || Q.sgFly > 0 || Q.nuAlt > 0 || Q.cae > 0 || Q.vi > 0 || Q.baja > 0 || Q.fusIn > 0 || (Q.fusKind && !Q.fusLead)
    || Q.duoB > 0 || Q.duoI > 0 || Q.capL > 0 || Q.star > 0 || Q.pill > 0 || Q.guSlide || Q.projRun || Q.mechDrop || (Q.stealth > 0 && Q.untouchable) || (Q.spin > 0 && !!SPIN_EL[Q.c.id]) || (Q.c.id === 'rayo' && Q.drive > 0) || (Q.svx && hypot(Q.svx, Q.svy) > 60) || Nuevas.lleva(Q) || (game.mode === 'hielo');
  // los que no ocupan sitio ahora mismo: en el aire, intangibles, bajo tierra o llevados en volandas
  const fuera = e => e.vsQ || e.dead || e.dhc !== undefined || e.dhBoss || e.air > .3 || e.salt > game.t || e.ghostly || e.hundido || e.carry || (e.type === 'pieza' && e.pk !== 'pilar' && e.pk !== 'huevo' && e.pk !== 'copia') || (e.type === 'jefe' && (e.mAlt > .3 || e.wst === 'under' || (e.kind === 'gusano' && e.mk)));
  const quieta = e => e.type === 'jefe' || e.type === 'pieza', masa = e => quieta(e) ? 1e6 : e.r * e.r * (e.elite ? 1.5 : 1) * (e.stun > 0 ? 1.8 : 1) * (e.frozen > 0 ? 5 : 1) * (e.dummy ? 3 : 1) * (e.type === 'golem' || e.type === 'tanque' ? 1.7 : 1) * (e.fm === 2 && e.type === 'carnero' ? 12 : 1);
  const PESO = 620;   // lo que pesa un jugador: el doble que un zombi, la mitad que un tanque
  function empuja(Q, vx, vy, t) { Q.emx = vx; Q.emy = vy; Q.emT = t; }   // empujón o tirón que recibe un jugador (carnero, arpón…)
  // aparta a un jugador de un cuerpo; devuelve lo que se ha movido el jugador
  function contra(Q, e, m, mueveMob) {
    const dx = Q.x - e.x, dy = Q.y - e.y, R = e.r * (e.type === 'jefe' ? .86 : .94) + Q.r * .94; if (abs(dx) > R || abs(dy) > R) return; const d = hypot(dx, dy); if (d >= R) return;
    const ux = d > .01 ? dx / d : 1, uy = d > .01 ? dy / d : 0, ap = Q._apr > .5 ? min(1, (Q._apr - .5) * 2) : 0, so = min(TOPE, R - d), kq = m / (m + PESO) * (1 - .85 * ap);
    Q.x += ux * so * kq; Q.y += uy * so * kq; if (mueveMob && !quieta(e)) { e.x -= ux * so * (1 - kq); e.y -= uy * so * (1 - kq); } Q._toca = game.t;
  }
  function paso(dt, quietos) {   // quietos: con el tiempo parado los enemigos son estatuas
    const L = [], G = []; for (const e of enemies) { if (fuera(e)) continue; e._m = masa(e); L.push(e); if (e.r > 30) G.push(e); }
    const jug = []; for (const Q of players) { if (Q.emT > 0) { Q.emT -= dt; if (!pasa(Q)) { Q.x += Q.emx * dt; Q.y += Q.emy * dt; pushOutSolids(Q); } } if (!pasa(Q) && !Q.dead) jug.push(Q); else Q._apr = 0; }
    if (!quietos && L.length > 1) {
      const cs = 62, cols = floor(WORLD.w / cs) + 3, grid = new Map(), A = [], B = [];
      for (let i = 0; i < L.length; i++) { const e = L[i]; e._n = i; if (e.r > 30) continue; const k = floor(e.x / cs) + floor(e.y / cs) * cols; const a = grid.get(k); if (a) a.push(e); else grid.set(k, [e]); }
      const junta = (a, b) => { const R = a.r + b.r + 5, dx = a.x - b.x, dy = a.y - b.y; if (dx * dx + dy * dy < R * R && !(quieta(a) && quieta(b))) { A.push(a); B.push(b); } };
      for (const [k, a] of grid) { for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) junta(a[i], a[j]); for (const o of [1, cols - 1, cols, cols + 1]) { const b = grid.get(k + o); if (b) for (const p of a) for (const q of b) junta(p, q); } }
      for (const g of G) for (const e of L) if (e !== g && (e.r <= 30 || e._n > g._n)) junta(g, e);
      for (let it = 0; it < ITER; it++) for (let i = 0; i < A.length; i++) {
        const a = A[i], b = B[i]; let dx = a.x - b.x, dy = a.y - b.y; const R = (a.r + b.r) * .97, q = dx * dx + dy * dy; if (q >= R * R) continue;
        let d = Math.sqrt(q); if (d < .05) { const w = a._n * 2.4; dx = Math.cos(w); dy = Math.sin(w); d = 1; }
        const so = min(TOPE, R - d) * .8, ka = b._m / (a._m + b._m); dx /= d; dy /= d; a.x += dx * so * ka; a.y += dy * so * ka; b.x -= dx * so * (1 - ka); b.y -= dy * so * (1 - ka);
        if (!it) { const v = d2(a.x, a.y, me.x, me.y) > d2(b.x, b.y, me.x, me.y) ? a : b; v._cola = game.t; }   // el de detrás hace cola: no está atascado (pfDetour)
      }
    }
    for (const Q of jug) { const x0 = Q.x, y0 = Q.y; for (let it = 0; it < 2; it++) for (const e of L) contra(Q, e, quietos ? 1e6 : e._m, !quietos); if (Q.x !== x0 || Q.y !== y0) { pushOutSolids(Q); Q.x = clamp(Q.x, Q.r, WORLD.w - Q.r); Q.y = clamp(Q.y, Q.r, WORLD.h - Q.r); if (game.arena) keepInArena(Q, game.arena); } atasco(Q, dt); }
    for (const e of L) if (!quieta(e)) { e.x = clamp(e.x, e.r, WORLD.w - e.r); e.y = clamp(e.y, e.r, WORLD.h - e.r); if (e._tq !== undefined || jug.length) if (e.type !== 'murcielago' && e.type !== 'fantasma' && (e._okx !== undefined ? abs(e.x - e._okx) + abs(e.y - e._oky) > .3 : jug.some(Q => d2(Q.x, Q.y, e.x, e.y) < 90 * 90))) pushOutSolids(e); }
  }
  // ¿quiere andar y no puede? se va haciendo hueco
  function atasco(Q, dt) {
    const v = hypot(Q.x - (Q._ax ?? Q.x), Q.y - (Q._ay ?? Q.y)); Q._ax = Q.x; Q._ay = Q.y; const quiere = Q.moving && game.t - (Q._toca || -9) < .15, va = v / max(.001, dt);
    Q._apr = quiere && va < 75 ? min(1, (Q._apr || 0) + dt * 1.4) : max(0, (Q._apr || 0) - dt * (va > 75 ? 1.1 : .5));
  }
  function yo(dt) { if (pasa(me) || me.dead) return; for (const e of enemies) if (!fuera(e)) contra(me, e, masa(e), false); atasco(me, dt); }   // invitado: solo su personaje
  return { paso, yo, empuja, pasa, fuera };
})();
