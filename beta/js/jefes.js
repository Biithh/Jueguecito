'use strict';
// =============================================================== jefes: presentación, mecánica propia y remate (beta)
//   game.cj = { f: 1 entrada | 2 remate, k: jefe, x, y, r, a: hacia dónde miraba, n: nombre, s: consejo, t, L }   lo lleva el anfitrión y viaja al invitado
//   Jefes.MEC[jefe] = { cada, ini(e, ph), paso(e, dt, ph) → true si manda él (la IA normal espera), lista(e) }   e.mk = 1 mientras dura, e.mt = su reloj
//   e.vul = segundos expuesto (recibe un 50 % más) · e.mAlt = altura (0-1) · las piezas (escudos, huevos, pilares…) son enemigos de tipo «pieza» con pk
//   Los dibujos (entradas E, remates M, piezas y peligros del suelo) están en jefes-vista.js
Object.assign(ETYPES, { pieza: { name: 'Pieza', r: 20, hp: 60, speed: 0, dmg: 0, xp: 1, color: '#e9b949', dark: '#5a3a1a' } });
let cineZ = 1;   // cuánto se acerca la cámara al jefe en este fotograma (render)
const Jefes = (() => {
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor } = Math, T = PI * 2, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, S = v => (v = sat(v), v * v * (3 - 2 * v));
  const E = {}, M = {}, MEC = {}, ENTRA = 3.1, GOLPE = 1.35 /* cuándo termina de llegar */, SALE = 2.5, ESTALLA = 1.05 /* cuándo revienta y suelta el botín */;
  let quien = null;   // el jefe que se está presentando (solo en el anfitrión)

  // ------------------------------------------------------------------ cine
  function presenta(e, sub) { game.cj = { f: 1, k: e.kind, x: e.x, y: e.y, r: e.r, a: e.look || PI / 2, n: e.name, s: sub, t: 0, L: ENTRA }; quien = e; game.banner = 0; sfx('jfviene', e.kind); }
  function cae(e) {   // desde killEnemy: el cuerpo se queda en escena y revienta a su manera
    Charlas.jefe();
    game.cj = { f: 2, k: e.kind || 'guardian', x: e.x, y: e.y, r: e.r, a: e.look || 0, n: e.name, s: '', t: 0, L: SALE }; quien = null; game.banner = 0; game.flash = .3; game.shake = max(game.shake, 22); sfx('jfcae');
  }
  function salta() { const j = game && game.cj; if (j && j.f === 1 && j.t > .5 && j.t < j.L - .4 && players.length === 1) { j.t = j.L - .3; } }
  // devuelve true si el mundo está parado (entrada del jefe)
  function paso(dt) {
    const j = game.cj; if (!j) return false; const a = j.t; j.t += dt;
    if (j.f === 1) {
      if (a < GOLPE && j.t >= GOLPE) { game.shake = max(game.shake, 20); sfx('jfllega', j.k); }
      game.shake = max(0, game.shake - dt * 30); if (game.flash > 0) game.flash -= dt; if (game.arena) game.arena.r += (game.arena.target - game.arena.r) * min(1, dt * 2.5);
      withPlayer(me, () => updateCam(dt)); updateEffects(dt);
      if (j.t >= j.L) { game.cj = null; if (quien) { quien.mT = 7; quien = null; } for (const Q of players) Q.hurtCd = max(Q.hurtCd || 0, .8); return false; } return true;
    }
    if (a < ESTALLA && j.t >= ESTALLA) botin(j); if (j.t >= j.L) game.cj = null; return false;
  }
  const ritmo = () => { const j = game.cj; return j && j.f === 2 ? .16 + .84 * S((j.t - .55) / .6) : 1; };   // cámara lenta en el golpe final
  function botin(j) {
    for (let i = 0; i < 14; i++) gems.push({ x: j.x + rand(-70, 70), y: j.y + rand(-70, 70), v: 5, pull: false }); spawnItemNear('cofre', j.x, j.y);
    game.shake = max(game.shake, 24); game.flash = .3; sfx('jfrevienta', j.k);
  }
  const quieto = () => !!(game && game.cj && game.cj.f === 1) || Versus.quieto(), cine = () => !!(game && game.cj && (game.cj.f === 1 || game.cj.t < 1.9));
  function red(dt) { const j = game.cj; if (j) { j.t += dt; if (j.t > j.L) game.cj = null; } }   // invitado
  function peso() { const j = game && game.cj; return !j ? 0 : j.f === 1 ? S(j.t / .4) * (1 - S((j.t - j.L + .3) / .3)) : S(j.t / .22) * (1 - S((j.t - 1.5) / .5)); }
  function mira(tx, ty) { const j = game.cj, k = j.f === 1 ? 1 : .72, x = j.x - VW / 2, y = j.y - VH / 2 - (j.f === 1 ? -30 : 0); return [clamp(tx + (x - tx) * k, 0, max(0, WORLD.w - VW)), clamp(ty + (y - ty) * k, 0, max(0, WORLD.h - VH))]; }
  function zoom() { const j = game && game.cj; if (!j) return 1; const p = peso(); return 1 + p * (j.f === 1 ? .2 + .16 * S((j.t - GOLPE) / 1.4) : .26); }
  addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'KeyE') salta(); });
  addEventListener('pointerdown', e => { if (quieto() && e.clientY > innerHeight * .88) salta(); });

  // ------------------------------------------------------------------ mecánicas
  const vivas = (e, k) => enemies.filter(q => !q.dead && q.type === 'pieza' && q.pk === k), dice = (e, s, c) => addText(e.x, e.y - e.r - 40, s, c || '#ffd45a', 21, true, 1.5);
  function pieza(k, x, y, r, hp, o) { const q = spawnEnemy('pieza', { x, y }); q.elite = false; Object.assign(q, { pk: k, r, hp, maxHp: hp, fx: x, fy: y, pn: 0, pt: 0, dmg: 0, speed: 0 }, o); return q; }
  function quita(k) { for (const q of enemies) if (q.type === 'pieza' && !q.dead && (!k || q.pk === k)) { q.dead = true; burst(q.x, q.y, q.pc || '#e9b949', 8, 180, 4); rings.push({ x: q.x, y: q.y, r: 0, max: 40, t: 0, life: .3, color: q.pc || '#e9b949', boom: 14 }); } }
  const expuesto = (e, s, txt) => { e.vul = s; dice(e, txt || '¡Expuesto!', '#ffe27a'); sfx('jfroto'); }, fin = (e, cada) => { e.mk = 0; e.mT = cada; };
  const cada = ph => ph === 3 ? 10 : ph === 2 ? 13 : 16, centro = e => game.arena || { x: e.x, y: e.y, r: 470 };
  // lo llama updateBoss: true si la técnica lleva el mando
  function mec(e, dt, ph) {
    if (e.vul > 0) { e.vul -= dt; if (e.vul <= 0) e.vul = 0; } if (e.quieto > 0) { e.quieto -= dt; return true; }
    const m = MEC[e.kind || 'guardian']; if (!m) return false;
    if (e.mk) { e.mt += dt; return !!m.paso(e, dt, ph); }
    e.mT = (e.mT === undefined ? 7 : e.mT) - dt; if (e.mT > 0 || e.inv > 0 || (m.lista && !m.lista(e))) return false;
    e.mk = 1; e.mt = 0; e.mn = 0; e.mAlt = 0; m.ini(e, ph); return true;
  }
  const mult = e => e.type !== 'jefe' ? (e.vul > 0 ? 1.5 : 1) : (e.vul > 0 ? 1.5 : 1) * (e.esc > 0 ? .3 : 1);
  function pasoPieza(q, dt) {   // desde enemyStep: no andan ni se las empuja; las lleva su jefe
    q.pt += dt; if (q.dot) { q.dot.t -= dt; q.dot.tick -= dt; if (q.dot.tick <= 0) { q.dot.tick = .5; const w = q.dot.o && players.includes(q.dot.o) ? q.dot.o : P; asP(w, () => damageEnemy(q, q.dot.dps * .5 * P.dmgMult, true)); } if (q.dot && q.dot.t <= 0) q.dot = null; }
    q.frozen = q.stun = q.charm = q.scared = 0; const b = game.boss; if (!b || b.dead) { q.dead = true; return; }
    if (q.pk === 'placa') { const a = q.pa + b.mt * .9, d = b.r + 60; q.fx = b.x + cos(a) * d; q.fy = b.y + sin(a) * d; } else if (q.pk === 'ojillo') { const c = centro(b), a = q.pa + b.mt * .17, d = c.r - 46; q.fx = c.x + cos(a) * d; q.fy = c.y + sin(a) * d; }
    else if (q.pk === 'copia') { q.sT = (q.sT ?? 1.1 + q.pn * .35) - dt; if (q.sT <= 0) { q.sT = 1.9; const a = atan2(P.y - q.y, P.x - q.x); for (const k of [-.16, .16]) enemyShot(q.x, q.y, a + k, 200, 7 * b.dmgScale, 8, '#c4b5fd'); } }
    q.x = q.fx; q.y = q.fy;
  }
  function alMorir(q) {   // desde killEnemy
    if (q.pk === 'copia') { for (let i = 0; i < 10; i++) enemyShot(q.x, q.y, i * T / 10, 150, 7 * (q.dmgScale || 1), 8, '#e9d5ff'); addText(q.x, q.y - 40, '¡Falso!', '#c4b5fd', 18, true, .9); }
    sfx('jfpieza');
  }
  const linea = (x, y, a, len, w, warn, life, dmg, m) => hazards.push({ kind: 'linea', x, y, a, len, w, r: 0, t: 0, warn, life: warn + life, dmg, m, tick: 0, s: floor(Math.random() * 97) });
  const segm = (Q, x, y, a, len, w) => { const dx = Q.x - x, dy = Q.y - y, u = dx * cos(a) + dy * sin(a); return u > -Q.r && u < len + Q.r && abs(dx * sin(a) - dy * cos(a)) < w + Q.r * .6; };

  // El Guardián: cuatro placas le cubren; con todas rotas se queda abierto. Si tardas, te las lanza
  MEC.guardian = {
    ini(e) { dice(e, '¡Placas de guardia!'); for (let i = 0; i < 4; i++) pieza('placa', e.x, e.y, 21, e.maxHp * .035, { pa: i * T / 4, pn: i, pc: '#ffd36b' }); e.esc = 4; sfx('jfplaca'); },
    paso(e, dt, ph) {
      const n = vivas(e, 'placa').length; e.esc = n; if (!n) { fin(e, cada(ph)); e.quieto = 3.6; expuesto(e, 5, '¡Sin placas!'); return true; }
      if (e.mt > 13) { for (const q of vivas(e, 'placa')) { const Q = nearestPlayer(q.x, q.y); if (Q) hazards.push({ kind: 'mortar', x: Q.x + rand(-70, 70), y: Q.y + rand(-70, 70), r: 80, t: 0, life: 1.1, dmg: 15 * e.dmgScale }); } quita('placa'); e.esc = 0; fin(e, cada(ph)); }
      return false;
    }
  };
  // La Bestia: varias embestidas seguidas rebotando en el borde; en la última se le clavan los cuernos
  MEC.bestia = { lista: e => e.st === 'walk', ini(e, ph) { dice(e, '¡Estampida!', '#ff9a6a'); e.cad = ph === 3 ? 4 : 3; e.st = 'aim'; e.stT = .75; e.aim = atan2(P.y - e.y, P.x - e.x); sfx('jfrugido'); }, paso(e, dt, ph) { if (!e.cad) fin(e, cada(ph)); return false; } };
  // El Ojo: cuatro ojos en el borde tejen rayos entre sí. Cada uno que revienta apaga los suyos
  MEC.ojo = {
    lista: e => !e.lz, ini(e, ph) { dice(e, '¡La red de miradas!', '#ff8fb0'); const n = 4, o = Math.random() * T, c = centro(e); for (let i = 0; i < n; i++) { const a = o + i * T / n; pieza('ojillo', c.x + cos(a) * (c.r - 46), c.y + sin(a) * (c.r - 46), 22, e.maxHp * .03, { pa: a, pn: i, pc: '#ff6f91' }); } e.lzT = 99; sfx('jfojos'); },
    paso(e, dt, ph) {
      const L = vivas(e, 'ojillo'); if (!L.length) { fin(e, cada(ph)); e.lzT = 5; e.quieto = 2.6; expuesto(e, 4, '¡Cegado!'); return true; }
      if (e.mt > 11) { quita('ojillo'); fin(e, cada(ph)); e.lzT = 3; return false; }
      if (e.mt > 1.5) for (const [a, b] of red4(L)) { const an = atan2(b.y - a.y, b.x - a.x), l = hypot(b.x - a.x, b.y - a.y); hurtPlayers(Q => segm(Q, a.x, a.y, an, l, 7), 12 * e.dmgScale); } return false;
    }
  };
  function red4(L) { const R = []; for (let i = 0; i < L.length; i++) for (let k = i + 1; k < L.length; k++) R.push([L[i], L[k]]); return R; }   // todos con todos
  // La Reina: pone huevos; si no los rompes, salen crías
  MEC.reina = {
    ini(e, ph) { dice(e, '¡Puesta!', '#c6ff3a'); const n = ph === 3 ? 6 : ph === 2 ? 5 : 4, o = Math.random() * T, c = centro(e); for (let i = 0; i < n; i++) { const a = o + i * T / n, d = 130 + 110 * Math.random(), x = clamp(e.x + cos(a) * d, c.x - c.r * .8, c.x + c.r * .8), y = clamp(e.y + sin(a) * d, c.y - c.r * .8, c.y + c.r * .8); pieza('huevo', x, y, 19, e.maxHp * .02, { pn: i, pc: '#d6f56a' }); } sfx('spit'); },
    paso(e, dt, ph) {
      const L = vivas(e, 'huevo'); if (!L.length) { fin(e, cada(ph)); e.quieto = 2.4; expuesto(e, 3.4, '¡Sin crías!'); return true; }
      if (e.mt > 6.5) { for (const q of L) for (let k = 0; k < 3; k++) { const a = k * T / 3; spawnEnemy(k ? 'murcielago' : 'arana', { x: q.x + cos(a) * 24, y: q.y + sin(a) * 24 }); } quita('huevo'); sfx('jfpieza'); fin(e, cada(ph)); } return false;
    }
  };
  // El Coloso: clava los puños y el suelo se abre en radios; entre radio y radio se está a salvo
  MEC.coloso = {
    lista: e => !e.jump, ini(e, ph) { dice(e, '¡La tierra se abre!', '#ffb46a'); e.ma = Math.random() * T; e.mb = ph; sfx('charge', 1); },
    paso(e, dt, ph) {
      const N = e.mb >= 2 ? 3 : 2, q = floor(max(0, e.mt - .5) / 1.25); if (e.mt > .5 && q >= e.mn && e.mn < N) { const n = 6; for (let i = 0; i < n; i++) linea(e.x, e.y, e.ma + (i + (e.mn % 2) / 2) * T / n, 620, 27, 1.05, .8, 18 * e.dmgScale, 'lava'); e.mn++; game.shake = max(game.shake, 9); sfx('punch'); }
      if (e.mt > .5 + N * 1.25 + .6) { fin(e, cada(ph)); e.jumpT = 3.6; e.quieto = 2.2; expuesto(e, 2.6, '¡Puños clavados!'); } return true;
    }
  };
  // La Torre: una muralla de luz se cierra desde el borde. Hay que cruzar por un hueco
  MEC.torre = {
    ini(e, ph) { dice(e, '¡La muralla se cierra!', '#b9c8ff'); e.mb = ph === 1 ? 1 : 2; sfx('charge', 1.2); },
    paso(e, dt, ph) {
      const c = centro(e); if (e.mn < e.mb && e.mt > .3 + e.mn * 2.3) { hazards.push({ kind: 'cerco', x: c.x, y: c.y, r: c.r, max: c.r, r0: 74, t: 0, warn: .9, life: 5.1, dmg: 16 * e.dmgScale, a: Math.random() * T, v: e.mn % 2 ? -.34 : .34, h: .34 }); e.mn++; sfx('jfplaca'); }
      if (e.mt > 5.6 + (e.mb - 1) * 2.3) { fin(e, cada(ph)); e.quieto = 2.4; expuesto(e, 3, '¡Cristal recalentado!'); } return true;
    }
  };
  // El Dragón: levanta el vuelo y pasa rasante dejando una estela de fuego
  MEC.dragon = {
    lista: e => !(e.breath > 0), ini(e, ph) { dice(e, '¡Vuelo rasante!', '#ffb03b'); e.mb = ph === 1 ? 2 : 3; sfx('jfrugido'); },
    paso(e, dt, ph) {
      const c = centro(e), P0 = .7, D = 1.75; if (e.mt < P0) { e.mAlt = S(e.mt / P0); e.ghostly = e.mAlt > .4; return true; }
      const i = floor((e.mt - P0) / D), u = (e.mt - P0) / D - i;
      if (i < e.mb) {
        if (e.mn <= i) { e.mn = i + 1; const Q = nearestPlayer(e.x, e.y) || P, a = atan2(Q.y - e.y, Q.x - e.x), L = c.r * 2.1, qx = Q.x - c.x, qy = Q.y - c.y, m = qx * cos(a) + qy * sin(a); e.ma = a; e.sx = Q.x - cos(a) * (m + L / 2); e.sy = Q.y - sin(a) * (m + L / 2); e.mL = L; e.ex = e.x; e.ey = e.y; linea(e.sx, e.sy, a, L, 46, .78, 3.4, 14 * e.dmgScale, 'fuego'); sfx('meteor'); }
        e.mAlt = 1; e.ghostly = true; e.look = e.ma; if (u < .42) { const f = S(u / .42); e.x = e.ex + (e.sx - e.ex) * f; e.y = e.ey + (e.sy - e.ey) * f; e.look = atan2(e.sy - e.ey, e.sx - e.ex) + angDiff(e.ma, atan2(e.sy - e.ey, e.sx - e.ex)) * S((f - .6) / .4); }
        else { const f = (u - .42) / .58; e.x = e.sx + cos(e.ma) * e.mL * f; e.y = e.sy + sin(e.ma) * e.mL * f; if (f > .1 && !(e.mw === i)) { e.mw = i; sfx('fire'); } } return true;
      }
      const v = (e.mt - P0 - e.mb * D) / .8; if (e.mn <= e.mb) { e.mn = e.mb + 1; e.ex = e.x; e.ey = e.y; } const f = S(v); e.x = e.ex + (c.x - e.ex) * f; e.y = e.ey + (c.y - e.ey) * f; e.mAlt = 1 - f;
      if (v >= 1) { e.ghostly = false; e.mAlt = 0; e.mw = -1; fin(e, cada(ph)); e.shotT = 2; e.quieto = 1.9; expuesto(e, 2.6, '¡Sin aliento!'); game.shake = max(game.shake, 14); rings.push({ x: e.x, y: e.y, r: 0, max: 170, t: 0, life: .4, color: '#e8b98a', boom: 15 }); sfx('punch'); } return true;
    }
  };
  // El Rey: cuatro reyes y solo uno lleva la corona que brilla
  MEC.rey = {
    ini(e, ph) { dice(e, '¡Solo una corona brilla!', '#e0b8ff'); const n = 4, o = Math.random() * T, w = floor(Math.random() * n), c = P, X = P.x, Y = P.y; e.tpT = 99; e.sumT = max(e.sumT, 5); e.mh = e.hp; for (let i = 0; i < n; i++) { const a = o + i * T / n, p = { x: X + cos(a) * 235, y: Y + sin(a) * 235, r: e.r }; if (game.arena) keepInArena(p, game.arena); if (i === w) { e.x = p.x; e.y = p.y; e.appear = .9; } else pieza('copia', p.x, p.y, e.r * .8, e.maxHp * .03, { pn: i, pc: '#c4b5fd', dmgScale: e.dmgScale }); rings.push({ x: p.x, y: p.y, r: 0, max: 90, t: 0, life: .4, color: '#a855f7', boom: 10 }); } sfx('magic'); },
    paso(e, dt, ph) {
      e.look = atan2(P.y - e.y, P.x - e.x); if (e.appear > 0) e.appear -= dt; const roto = e.mh - e.hp > e.maxHp * .025 || !vivas(e, 'copia').length;
      if (roto || e.mt > 9) { quita('copia'); fin(e, cada(ph)); e.tpT = 4; if (roto) { e.quieto = 2.6; expuesto(e, 3.4, '¡Descubierto!'); } return true; }
      e.shotT -= dt; if (e.shotT <= 0) { e.shotT = 1.9; for (const k of [-.16, .16]) enemyShot(e.x, e.y, e.look + k, 200, 7 * e.dmgScale, 8, '#c4b5fd'); } return true;
    }
  };
  // El Gusano: abre las fauces en medio de la arena y se lo traga todo
  MEC.gusano = {
    lista: e => e.wst === 'under', ini(e) { const c = centro(e); e.tx = c.x; e.ty = c.y; e.ghostly = true; sfx('jfrugido'); },
    paso(e, dt, ph) {
      if (e.mn === 0) { const k = min(1, dt * 5); e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; if (e.mt > .9) { e.mn = 1; e.mt = 0; e.wst = 'up'; e.stT = 9; e.ghostly = false; game.shake = max(game.shake, 16); burst(e.x, e.y, '#92400e', 30, 340, 6); sfx('punch'); expuesto(e, 4.6, '¡Te traga! ¡Corre!'); sfx('jfsorbo'); } return true; }
      if (e.mt < 4) { const f = S(e.mt / .6); for (const Q of alivePlayers()) { const dx = e.x - Q.x, dy = e.y - Q.y, d = hypot(dx, dy) || 1, v = (95 + 75 * sat(1 - d / 470) + (ph - 1) * 12) * f; if (d < 560) { Q.x += dx / d * v * dt; Q.y += dy / d * v * dt; }
        if (d < e.r + 26) { withPlayer(Q, () => { if (P.hurtCd <= 0 && !invulnerable()) hurt(26 * e.dmgScale); }); Q.x = e.x - dx / d * 190; Q.y = e.y - dy / d * 190; pushOutSolids(Q); game.shake = max(game.shake, 14); sfx('bite'); } }
        for (const g of gems) { const dx = e.x - g.x, dy = e.y - g.y, d = hypot(dx, dy) || 1; if (d > 90 && d < 500) { g.x += dx / d * 60 * dt; g.y += dy / d * 60 * dt; } } e.look += dt * .5; return true; }
      fin(e, cada(ph)); e.stT = 1.4; e.shotT = 1; return true;
    }
  };
  // El Gólem de Hielo: cero absoluto. Solo te libra ponerte detrás de uno de los pilares
  MEC.glaciar = {
    ini(e, ph) { dice(e, '¡Cero absoluto! ¡Tras un pilar!', '#bff4ff'); const n = 3, c = centro(e), Q = nearestPlayer(e.x, e.y) || P, o = atan2(Q.y - e.y, Q.x - e.x) + (Math.random() < .5 ? .7 : -.7); for (let i = 0; i < n; i++) { const a = o + i * T / n, p = { x: e.x + cos(a) * 190, y: e.y + sin(a) * 190, r: 60 }; keepInArena(p, c); pieza('pilar', p.x, p.y, 30, 1e6, { pn: i, inv: 1e9, pc: '#a5f3fc' }); } e.mL = ph === 3 ? 2.7 : 3.2; sfx('charge', e.mL); },
    paso(e, dt, ph) {
      e.look = atan2(P.y - e.y, P.x - e.x); if (e.mt < e.mL) return true; const L = vivas(e, 'pilar');
      hurtPlayers(Q => { const a = atan2(Q.y - e.y, Q.x - e.x), d = hypot(Q.x - e.x, Q.y - e.y); return !L.some(q => { const dq = hypot(q.x - e.x, q.y - e.y); return d > dq && abs(angDiff(atan2(q.y - e.y, q.x - e.x), a)) < Math.asin(min(1, (q.r + 12) / dq)); }); }, 26 * e.dmgScale);
      hazards.push({ kind: 'cero', x: e.x, y: e.y, r: 700, t: 0, life: .9 }); quita('pilar'); game.shake = max(game.shake, 20); game.flash = .25; sfx('jfhielo'); fin(e, cada(ph)); e.quieto = 2.8; expuesto(e, 3.4, '¡Congelado de esfuerzo!'); return true;
    }
  };
  function pasoPeligro(h, dt) {   // los peligros nuevos (updateHazards)
    if (h.kind === 'linea') { if (h.t < h.warn) return; if (!h.on) { h.on = 1; game.shake = max(game.shake, 6); sfx(h.m === 'lava' ? 'boom' : 'fire'); } h.tick -= dt; if (h.tick <= 0) { h.tick = h.m === 'fuego' ? .5 : .1; hurtPlayers(Q => segm(Q, h.x, h.y, h.a, h.m === 'fuego' ? h.len * sat(h.t - h.warn) : h.len, h.w * .8), h.m === 'fuego' ? h.dmg * .6 : h.dmg); } }
    else if (h.kind === 'cerco') { h.a += h.v * dt; if (h.t < h.warn) return; const f = (h.t - h.warn) / (h.life - h.warn); h.r = h.max + (h.r0 - h.max) * f; hurtPlayers(Q => { const dx = Q.x - h.x, dy = Q.y - h.y, d = hypot(dx, dy); if (abs(d - h.r) > 11 + Q.r * .7) return false; const a = atan2(dy, dx), u = h.h * h.max / max(130, h.r) * .8; return abs(angDiff(a, h.a)) > min(.9, u) && abs(angDiff(a, h.a + PI)) > min(.9, u); }, h.dmg); }
  }
  function limpia() { quita(); }
  Object.assign(SFX_EXTRA, {
    jfviene: a => { noiseBurst(a, 1.3, .1, 'lowpass', 180, 0, 1); tone(a, 'sine', 38, 74, 1.3, .15, 0, undefined, .9); tone(a, 'sawtooth', 55, 58, 1.3, .03, 0, 320, .8); [110, 116.5].forEach(f => tone(a, 'triangle', f, f, 1.3, .03, .1, 700, .7)); },
    jfllega: a => { noiseBurst(a, .9, .2, 'lowpass', 300); tone(a, 'sine', 92, 28, .9, .24); [98, 146.8, 196, 233].forEach((f, i) => tone(a, 'sawtooth', f, f, 1.5, .026, .02 + i * .012, 1100, .02)); noiseBurst(a, .5, .05, 'highpass', 3000, .02); },
    jfcae: a => { tone(a, 'sine', 160, 30, 1, .2); noiseBurst(a, .14, .2, 'bandpass', 1200); tone(a, 'sawtooth', 420, 40, .95, .04, .02, 900); noiseBurst(a, .9, .07, 'lowpass', 420, .1, .5); },
    jfrevienta: a => { noiseBurst(a, 1.2, .24, 'lowpass', 380); tone(a, 'sine', 110, 26, 1.1, .24); [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(a, 'triangle', f, f, 1.4, .03, .25 + i * .07, undefined, .02)); noiseBurst(a, .8, .05, 'highpass', 2600, .05); },
    jfroto: a => { noiseBurst(a, .2, .12, 'highpass', 1800); [880, 660, 440].forEach((f, i) => tone(a, 'square', f, f * .7, .16, .025, i * .06, 2400)); }, jfpieza: a => { noiseBurst(a, .16, .09, 'bandpass', 2200); tone(a, 'triangle', 700, 260, .16, .04); },
    jfplaca: a => { for (let i = 0; i < 4; i++) { tone(a, 'triangle', 320 + i * 90, 300 + i * 90, .2, .035, i * .07); noiseBurst(a, .05, .05, 'bandpass', 1500, i * .07); } }, jfojos: a => { for (let i = 0; i < 4; i++) tone(a, 'sine', 240 + i * 70, 520 + i * 70, .28, .035, i * .1); noiseBurst(a, .5, .04, 'bandpass', 700); },
    jfrugido: a => { tone(a, 'sawtooth', 150, 62, 1, .07, 0, 620, .06); tone(a, 'sawtooth', 97, 48, 1.1, .07, .02, 480, .08); noiseBurst(a, 1, .1, 'bandpass', 420, 0, .12); }, jfsorbo: a => { noiseBurst(a, 3.8, .13, 'bandpass', 380, 0, .5); tone(a, 'sine', 70, 46, 3.8, .09, 0, undefined, .5); },
    jfhielo: a => { noiseBurst(a, .8, .16, 'highpass', 1900); tone(a, 'sine', 130, 32, .7, .18); [1568, 2093, 2637].forEach((f, i) => tone(a, 'sine', f, f * .98, .8, .02, i * .05)); },
  });
  return { E, M, MEC, ENTRA, GOLPE, SALE, ESTALLA, presenta, cae, paso, ritmo, quieto, cine, red, peso, mira, zoom, salta, mec, mult, expuesto, pasoPieza, alMorir, pasoPeligro, limpia, red4, vivas, quien: () => quien };
})();
