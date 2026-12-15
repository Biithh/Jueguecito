'use strict';
// =============================================================== Elenco: personajes nuevos de la 2.0 (motor común)
// Cada personaje se declara con NV.def({...}) en los archivos elenco-*.js y queda registrado igual que los demás:
// CHARS, PERKS, LEGENDARY, EVO, EVO_TIER, PRICES, ROLE_OF, ANIMS y AIX. El dibujo (ficha y cara) está en
// elenco-caras.js, que se carga después de figuras.js y retratos.js.
// Todo lo que dura y se ve está en zonas 'evoz' con fx 'nv' (llegan al invitado) o en campos del jugador sin «_».
// Prefijo nv.
const NV = (() => {
  const defs = [];
  const PRICE = { comun: 4500, raro: 5700, epico: 6600, legendario: 7800 };
  const rgb = c => { const n = parseInt(c.slice(1, 7), 16); return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); };
  const alive = e => !e.dead && !(e.charm > 0);
  const foes = (x, y, r) => enemies.filter(e => alive(e) && d2(e.x, e.y, x, y) < (r + e.r) * (r + e.r));
  const near = (x, y, n, r) => aiNearest(x, y, n, r || 600);
  const strong = (x, y, n, r) => foes(x, y, r || 600).sort((a, b) => b.hp - a.hp).slice(0, n);
  const big = e => e.type === 'jefe' || e.type === 'golem' || e.dummy || e.dhc !== undefined;
  const col = () => P.c.color;
  const fxOn = () => OPT.fx !== 'bajo';

  // ---------------------------------------------------------------- daño con estados
  // fx: kb (empuje), stun, slow, burn (daño/s), bt (s), bc (color), poison, freeze, leech (fracción curada), mark (s),
  //     pull {x,y,f}, chill, weak (s: recibe +25 %)
  function hurt(e, d, fx, ox, oy) {
    if (!alive(e)) return;
    fx = fx || {};
    const a = Math.atan2(e.y - (oy === undefined ? P.y : oy), e.x - (ox === undefined ? P.x : ox));
    let dmg = d * P.wDmg;
    if (e.nvWeak > game.t) dmg *= 1.25;
    if (fx.exec && e.hp < e.maxHp * fx.exec && !big(e)) dmg = Math.max(dmg, e.hp + 1);
    onHit(e, dmg, Math.cos(a), Math.sin(a), fx.kb === undefined ? 6 : fx.kb);
    status(e, fx, d);
  }
  function status(e, fx, d) {
    if (!fx || e.dead) return;
    if (fx.stun) stun(e, fx.stun);
    if (fx.slow) e.slow = Math.max(e.slow || 0, fx.slow);
    if (fx.burn) applyDot(e, fx.burn * P.wDmg, fx.bt || 3, fx.bc || '#f97316');
    if (fx.poison) applyDot(e, fx.poison * P.wDmg, fx.bt || 4, '#84cc16');
    if (fx.freeze) { stun(e, fx.freeze); e.nvIce = game.t + fx.freeze * (e.type === 'jefe' ? 0.5 : 1); }
    if (fx.mark) e.nvMark = game.t + fx.mark;
    if (fx.weak) e.nvWeak = game.t + fx.weak;
    if (fx.leech && d) heal(d * P.wDmg * fx.leech);
    if (fx.pull && !big(e)) { e.x += (fx.pull.x - e.x) * (fx.pull.f || 0.6); e.y += (fx.pull.y - e.y) * (fx.pull.f || 0.6); }
    if (fx.ult && !ultLocked(P)) P.ult = Math.min(1, P.ult + fx.ult);
  }
  // golpe en área con su destello
  function blast(x, y, r, d, fx, c, quiet) {
    c = c || col();
    const hit = foes(x, y, r);
    for (const e of hit) hurt(e, d, fx, x, y);
    rings.push({ x, y, r: 0, max: r, t: 0, life: 0.38, color: c });
    if (fxOn()) { rkGlow(x, y, r * 0.9, 0.3, rgb(c)); rkRing(x, y, r * 0.2, r * 1.05, 0.42, 5, rgb(c), 0); }
    burst(x, y, c, Math.min(26, 8 + r / 9), r * 2.2, 3);
    if (!quiet) { game.shake = Math.max(game.shake, r > 140 ? 9 : 4); sfx(r > 140 ? 'boom' : 'hit'); }
    return hit;
  }
  // cono delante (cuerpo a cuerpo)
  function cone(range, arc, d, fx, a) {
    a = a === undefined ? P.angle : a;
    const out = [];
    for (const e of enemies) {
      if (!alive(e)) continue;
      const dx = e.x - P.x, dy = e.y - P.y, dd = Math.hypot(dx, dy);
      if (dd > range + e.r) continue;
      if (dd > e.r + 8 && Math.abs(angDiff(Math.atan2(dy, dx), a)) > arc / 2 + e.r / Math.max(dd, 1)) continue;
      hurt(e, d, fx); out.push(e);
    }
    return out;
  }
  // línea recta instantánea (rayos, tajos largos, embestidas)
  function lineHit(x, y, a, len, w, d, fx, skip) {
    const dx = Math.cos(a), dy = Math.sin(a), out = [];
    for (const e of enemies) {
      if (!alive(e) || (skip && skip.has(e))) continue;
      const ex = e.x - x, ey = e.y - y, along = ex * dx + ey * dy;
      if (along < -e.r || along > len + e.r || Math.abs(ex * dy - ey * dx) > w + e.r) continue;
      hurt(e, d, fx, x, y); out.push(e); if (skip) skip.add(e);
    }
    return out;
  }
  function wallLen(x, y, a, len) { let L = len; for (let s = 16; s <= len; s += 16) if (obstacleAt(x + Math.cos(a) * s, y + Math.sin(a) * s)) { L = s - 8; break; } return Math.max(20, L); }
  // rayo que se ve (zona sincronizada) y hace daño al momento
  function beam(a, len, w, d, fx, c, life, x, y) {
    x = x === undefined ? P.x : x; y = y === undefined ? P.y : y;
    const L = wallLen(x, y, a, len);
    const hit = lineHit(x, y, a, L, w, d, fx);
    zone('beam', x, y, w, life || 0.35, { a, len: L, col: c || col() });
    if (fxOn()) for (const e of hit) skImpact(e.x, e.y, 0.7, rgb(c || col()), 3);
    return hit;
  }
  // embestida: te mueves y golpeas a todo lo del camino
  function dash(dist, d, fx, c, w) {
    const a = P.angle, sx = P.x, sy = P.y;
    let L = dist; for (let s = 14; s <= dist; s += 14) if (obstacleAt(sx + Math.cos(a) * s, sy + Math.sin(a) * s)) { L = s - 14; break; }
    const tx = sx + Math.cos(a) * L, ty = sy + Math.sin(a) * L;
    const hit = d ? lineHit(sx, sy, a, L, w || 34, d, fx) : [];
    zone('trail', sx, sy, w || 20, 0.45, { a, len: L, col: c || col() });
    P.x = clamp(tx, P.r, WORLD.w - P.r); P.y = clamp(ty, P.r, WORLD.h - P.r); pushOutWalls(P);
    P.hurtCd = Math.max(P.hurtCd || 0, 0.35); sfx('dash');
    if (fxOn()) { rkSparks(sx, sy, 6, 200, rgb(c || col())); rkGlow(P.x, P.y, 40, 0.25, rgb(c || col())); }
    return hit;
  }
  function blink(dist, c) { H.tele(dist, c || col()); }
  // proyectiles: estilo de dibujo en AIB ('nv' + forma) y efecto al tocar
  function shot(a, o) {
    o = o || {};
    const sp = o.sp || 760, x = P.x + Math.cos(a) * 18, y = P.y + Math.sin(a) * 18;
    return bulletOut(x, y, a, sp, (o.d || P.c.dmg) * P.wDmg, {
      style: 'nv' + (o.f || 'orb'), color: o.c || col(), c2: o.c2 || '#ffffff', r: o.r || 6, life: o.life || 0.9,
      hitsLeft: (o.pierce || 1) + (P.pierce || 0), knock: o.kb === undefined ? 5 : o.kb, rot: a,
      nvfx: o.fx || null, nvboom: o.boom || 0, nvbd: o.bd || 0, nvchain: o.chain ? o.chain + (P.nvChain || 0) : 0, nvz: o.z || null,
      homing: o.homing || 0, boomer: !!o.boomer, bounce: !!o.bounce, spin: o.spin || 0, sz: o.sz || 1,
    });
  }
  function fan(n, spread, o, a) { a = a === undefined ? P.angle : a; for (let k = 0; k < n; k++) shot(a + (n > 1 ? (k / (n - 1) - 0.5) * spread : 0), o); }
  function ringShots(n, o, a0) { for (let k = 0; k < n; k++) shot((a0 || 0) + k * TAU / n, o); }
  // zona persistente que ve el invitado. k = forma de dibujo (ver drawZ). Campos útiles:
  // dps/slow (los aplica el bucle), follow, vx/vy, seek (vel.), boomAt/boomR/boomD, pulse/pr/pd, pull, heal, eat (balas),
  // shoot (cada s) + sd (daño) + sf (forma de bala), bite (daño por contacto, cada 0,5 s), art (dibujo de mascota)
  function zone(k, x, y, r, life, o) {
    const z = Object.assign({ type: 'evoz', fx: 'nv', k, x, y, r, t: 0, life, tick: 0, dps: 0, slow: 0, col: col(), seed: (Math.random() * 1000) | 0 }, o || {});
    if (z.dps) z.dps *= P.wDmg;
    zones.push(z); return z;
  }
  function mine(k) { return zones.filter(z => z.o === P && z.fx === 'nv' && (!k || z.k === k)); }
  // aura del jugador (se ve en el suelo y en el aire): P.nvAuT segundos, P.nvAuK forma, P.nvAuC color
  function aura(t, kind, c) { P.nvAuT = Math.max(P.nvAuT || 0, t); P.nvAuK = kind || 'glow'; P.nvAuC = c || col(); P.nvAuM = t; }
  function buff(t, dmg, spd, rate) { if (dmg) P.bDmg = Math.max(P.bDmg || 0, t); if (spd) P.bSpd = Math.max(P.bSpd || 0, t); if (rate) P.bRate = Math.max(P.bRate || 0, t); }
  function guard(t) { P.shield = Math.max(P.shield || 0, t); }
  function cure(n, r) { healAround(P.x, P.y, r || 260, n, '#4ade80'); }
  function clearShots(x, y, r) { let n = 0; ebullets = ebullets.filter(b => { const hit = d2(b.x, b.y, x, y) < r * r; if (hit) { n++; burst(b.x, b.y, col(), 2, 80, 2); } return !hit; }); return n; }
  function pullAll(x, y, r, f, st) { for (const e of foes(x, y, r)) { if (big(e)) continue; e.x += (x - e.x) * (f || 0.7); e.y += (y - e.y) * (f || 0.7); if (st) stun(e, st); } }
  function pushAll(x, y, r, dist, st) { for (const e of foes(x, y, r)) { if (st) stun(e, st); if (big(e)) continue; const a = Math.atan2(e.y - y, e.x - x); e.x = clamp(e.x + Math.cos(a) * dist, 20, WORLD.w - 20); e.y = clamp(e.y + Math.sin(a) * dist, 20, WORLD.h - 20); } }
  // repite fn n veces (sigue el jugador que lo lanzó)
  function rep(n, every, fn) { const Q = P; for (let k = 0; k < n; k++) { if (!k) fn(0); else later(k * every, () => { if (!Q.dead && state === 'playing') asP(Q, () => fn(k)); }); } }
  function after(t, fn) { const Q = P; later(t, () => { if (!Q.dead && state === 'playing') asP(Q, fn); }); }
  function say(s, c, size) { addText(P.x, P.y - 52, s, c || col(), size || 18, true, 1); }
  function pop(x, y, s, c, size) { addText(x, y - 20, s, c || '#fff', size || 16, true, 0.8); }
  // lluvia de golpes sobre objetivos: marca y cae
  function rain(n, r, d, fx, c, delay, pick) {
    const list = (pick === 'strong' ? strong(P.x, P.y, n, 620) : foes(P.x, P.y, 620).sort(() => Math.random() - 0.5).slice(0, n));
    while (list.length < n) { const a = Math.random() * TAU, dd = rand(70, 340); list.push({ x: P.x + Math.cos(a) * dd, y: P.y + Math.sin(a) * dd }); }
    list.forEach((e, i) => zone('mark', e.x, e.y, r, (delay || 0.55) + i * 0.08, { boomAt: (delay || 0.55) + i * 0.08 - 0.02, boomR: r, boomD: d, boomFx: fx || null, col: c || col() }));
  }

  // ---------------------------------------------------------------- ataques básicos
  // spec: { t: 'shot'|'fan'|'melee'|'beam'|'burst'|'lob', ... } Daño y cadencia salen de CHARS (dmg, fireRate)
  function basic(s) {
    return function () {
      if (P.fireCd > 0) return false;
      const rate = P.c.fireRate * P.rateMult * (P.bRate > 0 ? 1.35 : 1);
      P.fireCd = 1 / rate; P.recoil = 1; stats.shots++;
      P.nvN = ((P.nvN || 0) + 1) % (s.combo || 3);
      const fin = P.nvN === 0 && s.combo, d = P.c.dmg * (fin ? (s.finMul || 1.8) : 1), a = P.angle + (s.spread ? rand(-s.spread, s.spread) : 0);
      if (s.t === 'melee') {
        const R = (s.reach || 90) * (P.reachMult || 1) * (fin ? 1.25 : 1), arc = s.arc || 1.6;
        P.swing = -(P.swing || 1);
        slashes.push({ x: P.x, y: P.y, ang: a, arc, range: R, t: 0, life: s.life || 0.2, style: 'nv', look: s.look || 'cut', col: s.c || col(), c2: s.c2 || '#fff', flip: P.swing, follow: true, fin: !!fin });
        const hit = cone(R, arc, d, fin && s.finFx ? s.finFx : s.fx);
        if (hit.length && fxOn()) { const e = hit[0]; skImpact(e.x, e.y, fin ? 1 : 0.6, rgb(s.c || col()), fin ? 3 : 1); }
        if (s.on) s.on(hit, fin);
        sfx(s.snd || 'sword');
      } else if (s.t === 'beam') {
        beam(a, s.len || 420, s.w || 8, d, s.fx, s.c, 0.16);
        if (s.on) s.on(null, fin); sfx(s.snd || 'zap');
      } else {
        const o = Object.assign({ d }, s.o || {});
        if (fin && s.fin) Object.assign(o, s.fin);
        const n = (fin && s.finN) || s.n || 1;
        if (s.alt) { const side = P.nvN % 2 ? 1 : -1; P.nvSide = side; const ox = Math.cos(a + Math.PI / 2) * 9 * side, oy = Math.sin(a + Math.PI / 2) * 9 * side; P.x += ox; P.y += oy; fan(n, s.cone || 0.25, o, a); P.x -= ox; P.y -= oy; }
        else fan(n, n > 1 ? (s.cone || 0.3) : 0, o, a);
        for (let j = 0; j < Math.min(5, P.extraProj || 0); j++) shot(a + rand(-0.24, 0.24), Object.assign({}, o, { d: d * 0.6 }));
        if (s.on) s.on(null, fin);
        sfx(s.snd || 'magic');
      }
      return true;
    };
  }

  // ---------------------------------------------------------------- registro
  // d: { id, name, role:'tanque'|'dano'|'apoyo', rare, color, body, hp, speed, r, weapon, desc, dmg, rate, range,
  //      atk: spec de basic() o función, ab:[nombre, cd, desc, fn], ult:[nombre, desc, fn], sec:[nombre, cd, desc, fn],
  //      abEvo:[nombre, desc, fn], ultEvo:[nombre, desc, fn], perks:[[id, nombre, desc, max, fn]], leg:[nombre, desc, fn],
  //      anims:[ab, ult, sec], tick(dt), ground(Q,cx,cy), air(Q,cx,cy), bar() }
  function def(d) {
    const c = {
      id: d.id, name: d.name, weapon: d.weapon, kind: d.melee ? 'melee' : 'gun', style: d.melee ? 'blade' : undefined,
      color: d.color, body: d.body || d.color, bullet: d.color, sound: d.sound || 'magic', fresh: true,
      desc: d.desc, hp: d.hp || 120, speed: d.speed || 240, r: d.r || 16, dmg: d.dmg || 14, fireRate: d.rate || 3,
      mag: 0, pellets: 1, pierce: 0, bulletSpeed: 760, spread: 0, knock: 4, range: d.range || (d.melee ? 120 : 620), reach: d.reach || 95, arc: 1.4,
      ability: { name: d.ab[0], cd: d.ab[1], desc: d.ab[2] }, ult: { name: d.ult[0], desc: d.ult[1] },
    };
    c.bars = [Math.min(1, c.hp / 190), Math.min(1, c.speed / 290), Math.min(1, c.dmg * c.fireRate / 75), Math.min(1, c.range / 720)];
    if (CHARS.some(q => q.id === c.id)) { console.warn('Elenco: id repetido', c.id); return; }
    CHARS.push(c); defs.push(d);
    ROLE_OF[c.id] = d.role || 'dano';
    PRICES[c.id] = PRICE[d.rare] || d.rare || 6600;
    if (d.anims) ANIMS[c.id] = d.anims;
    const fire = typeof d.atk === 'function' ? d.atk : basic(d.atk || { t: 'shot' });
    const evo = {};
    if (d.sec) evo.sec = [d.sec[0], d.sec[1], d.sec[2], d.sec[3]];
    if (d.abEvo) evo.ab = [d.abEvo[0], d.abEvo[1], d.abEvo[2] || (() => {})];
    if (d.ultEvo) evo.ult = [d.ultEvo[0], d.ultEvo[1], d.ultEvo[2] || (() => {})];
    EVO[c.id] = evo;
    for (const k of ['sec', 'ab', 'ult']) if (evo[k]) EVO_TIER[c.id + k] = 4;
    const L = (d.perks || []).map(p => ({ id: p[0], tier: 2, name: p[1], desc: p[2], max: p[3] || 2, apply: p[4] }));
    if (evo.ab) L.push({ id: 'evo_ab', tier: 4, max: 1, kind: 'Habilidad', name: evo.ab[0], desc: `Mejora «${c.ability.name}»: ${evo.ab[1]}`, apply: () => { P.evoAb = true; } });
    if (evo.sec) L.push({ id: 'evo_sec', tier: 4, max: 1, kind: 'Nueva habilidad', name: evo.sec[0], desc: `Nueva habilidad con la tecla <b>C</b> (cada ${evo.sec[1]} s): ${evo.sec[2]}`, apply: () => { P.evoSec = true; P.secCd = 0; } });
    if (evo.ult) L.push({ id: 'evo_ult', tier: 4, max: 1, kind: 'Ulti', name: evo.ult[0], desc: `Mejora la ulti «${c.ult.name}»: ${evo.ult[1]}`, apply: () => { P.evoUlt = true; } });
    if (d.leg) { LEGENDARY[c.id] = { id: 'leg', name: d.leg[0], desc: d.leg[1], apply: d.leg[2] }; L.push(Object.assign({ tier: 3, max: 1 }, LEGENDARY[c.id])); }
    PERKS[c.id] = L;
    AIX[c.id] = {
      shoot: fire, ab: d.ab[3], sec: d.sec ? d.sec[3] : () => {}, ult: d.ult[2],
      abEvo() { P.evoAb = true; }, ultEvo() { P.evoUlt = true; },
      tick(dt) { if (P.nvAuT > 0) P.nvAuT -= dt; zoneTick(dt); if (d.tick) d.tick(dt); },
      ground(Q, cx, cy) { if (Q.nvAuT > 0) drawAura(Q, cx, cy, 0); if (d.ground) d.ground(Q, cx, cy); },
      air(Q, cx, cy, dt) { overlays(cx, cy); if (Q.nvAuT > 0) drawAura(Q, cx, cy, 1); if (d.air) d.air(Q, cx, cy, dt); },
      bar: d.bar || undefined,
    };
    if (!d.bar) delete AIX[c.id].bar;
    if (d.skins) {   // variantes con kit propio (108-skins.js): v = { id, name, desc, color, body, atk, ab, sec, ult, abEvo, ultEvo, perks, leg, tick }
      skBase(c.id, d.skinName || 'Normal', d.skinDesc || d.desc);
      for (const v of d.skins) {
        const fv = typeof v.atk === 'function' ? v.atk : basic(v.atk || d.atk || { t: 'shot' });
        const ev = {};
        if (v.sec) ev.sec = v.sec; if (v.abEvo) ev.ab = [v.abEvo[0], v.abEvo[1], v.abEvo[2] || (() => {})]; if (v.ultEvo) ev.ult = [v.ultEvo[0], v.ultEvo[1], v.ultEvo[2] || (() => {})];
        const cc = { name: v.name, color: v.color || c.color, body: v.body || c.body, bullet: v.color || c.bullet, desc: v.desc, weapon: v.weapon || c.weapon, ability: { name: v.ab[0], cd: v.ab[1], desc: v.ab[2] }, ult: { name: v.ult[0], desc: v.ult[1] } };
        skAdd(c.id, { id: v.id, name: v.short || v.name, desc: v.desc, c: cc, shoot: fv, melee: fv, ab: v.ab[3], ult: v.ult[2], evo: ev,
          perks: (v.perks || []).map(p => ({ id: p[0], name: p[1], desc: p[2], max: p[3] || 2, apply: p[4] })), leg: v.leg ? { id: 'leg', name: v.leg[0], desc: v.leg[1], apply: v.leg[2] } : null,
          tick: v.tick });
      }
      skHookEvo(c.id);
    }
    if (d.rotulo && typeof RO_STYLE !== 'undefined') { RO_STYLE[c.id] = d.rotulo[0]; if (d.rotulo[1]) RO_DOM[c.id] = d.rotulo[1]; if (d.rotulo[2]) RO_KANA[c.id] = d.rotulo[2]; }
    return c;
  }

  // ---------------------------------------------------------------- tick de las zonas propias (por jugador)
  function zoneTick(dt) {
    for (const z of zones) {
      if (z.o !== P || z.fx !== 'nv') continue;
      if (z.vx !== undefined && !z.follow) { z.x += z.vx * dt; z.y += z.vy * dt; if (z.drag) { const f = Math.pow(z.drag, dt); z.vx *= f; z.vy *= f; } }
      if (z.seek) {
        const e = nearestEnemy(z.x, z.y, z.range || 500);
        const tx = e ? e.x : P.x + Math.cos(z.seed) * 60, ty = e ? e.y : P.y + Math.sin(z.seed) * 60;
        const dx = tx - z.x, dy = ty - z.y, dd = Math.hypot(dx, dy) || 1;
        if (dd > 4) { z.x += dx / dd * Math.min(dd, z.seek * dt); z.y += dy / dd * Math.min(dd, z.seek * dt); z.a = Math.atan2(dy, dx); }
        if (!e && d2(z.x, z.y, P.x, P.y) > 500 * 500) { z.x = P.x; z.y = P.y; }
      }
      if (z.orbit) { z.a = (z.a || 0) + z.orbit * dt; z.x = P.x + Math.cos(z.a) * z.od; z.y = P.y + Math.sin(z.a) * z.od; }
      if (z.bite) { z.bt = (z.bt || 0) - dt; if (z.bt <= 0) { const h = foes(z.x, z.y, z.r + 4); if (h.length) { z.bt = z.bev || 0.5; for (const e of h.slice(0, z.bn || 1)) hurt(e, z.bite, z.bfx, z.x, z.y); z.hitT = z.t; if (fxOn()) skImpact(h[0].x, h[0].y, 0.5, rgb(z.col), 1); } } }
      if (z.pull) for (const e of foes(z.x, z.y, z.r)) { if (big(e)) continue; const dx = z.x - e.x, dy = z.y - e.y, dd = Math.hypot(dx, dy) || 1; if (dd > 10) { const s = Math.min(dd, z.pull * dt); e.x += dx / dd * s; e.y += dy / dd * s; } }
      if (z.heal) { z.ht = (z.ht || 0) - dt; if (z.ht <= 0) { z.ht = 1; for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.r * z.r) asP(Q, () => heal(z.heal)); } }
      if (z.eat) { const R = z.r; ebullets = ebullets.filter(b => { if (d2(b.x, b.y, z.x, z.y) < R * R) { burst(b.x, b.y, z.col, 2, 80, 2); z.ate = (z.ate || 0) + 1; return false; } return true; }); }
      if (z.pulse) { z.pt = (z.pt === undefined ? 0 : z.pt) - dt; if (z.pt <= 0) { z.pt = z.pulse; blast(z.x, z.y, z.pr || z.r, z.pd || 20, z.pfx, z.col, true); } }
      if (z.shoot) {
        z.st = (z.st === undefined ? 0.2 : z.st) - dt;
        if (z.st <= 0) { const e = nearestEnemy(z.x, z.y, z.range || 480); if (e) { z.st = z.shoot; const a = Math.atan2(e.y - z.y, e.x - z.x); z.a = a; const ox = P.x, oy = P.y; P.x = z.x; P.y = z.y; shot(a, { d: z.sd || 14, f: z.sf || 'orb', c: z.col, sp: z.ssp || 720, fx: z.sfx || null, r: z.sr || 5 }); P.x = ox; P.y = oy; z.kick = 1; } }
      }
      if (z.kick > 0) z.kick = Math.max(0, z.kick - dt * 6);
      if (z.boomAt !== undefined && !z.boomed && z.t >= z.boomAt) { z.boomed = true; blast(z.x, z.y, z.boomR || z.r, z.boomD || 50, z.boomFx || null, z.col); if (z.onBoom) z.onBoom(z); }
      if (z.beamDps && z.k === 'beam') { z.bt2 = (z.bt2 || 0) - dt; if (z.bt2 <= 0) { z.bt2 = 0.2; if (z.follow2) { z.x = P.x; z.y = P.y; z.a = P.angle; z.len = wallLen(P.x, P.y, P.angle, z.max || 520); } lineHit(z.x, z.y, z.a, z.len, z.r, z.beamDps * 0.2, z.bfx); } }
      if (z.grow) { z.r0 = z.r0 || z.r; z.r = z.r0 + (z.grow - z.r0) * Math.min(1, z.t / Math.max(0.1, z.life * 0.6)); }
      if (z.taunt) for (const e of foes(z.x, z.y, 280)) { if (big(e) || e.stun > 0) continue; const dx = z.x - e.x, dy = z.y - e.y, dd = Math.hypot(dx, dy) || 1; if (dd > z.r + e.r) { const s = Math.min(dd, (e.speed || 80) * 0.6 * dt); e.x += dx / dd * s; e.y += dy / dd * s; } }
      if (z.blockFoes && z.k === 'wall') { const L = (z.len || 120) / 2, ux = Math.cos(z.a + Math.PI / 2), uy = Math.sin(z.a + Math.PI / 2), nx = Math.cos(z.a), ny = Math.sin(z.a);
        for (const e of foes(z.x, z.y, L + 20)) { const rx = e.x - z.x, ry = e.y - z.y, along = rx * ux + ry * uy, side = rx * nx + ry * ny; if (Math.abs(along) < L && Math.abs(side) < e.r + 8) { const sg = side >= 0 ? 1 : -1; e.x += nx * (sg * (e.r + 8) - side); e.y += ny * (sg * (e.r + 8) - side); } } }
      if (z.onTick) z.onTick(z, dt);
    }
  }
  function tickAll(dt) { zoneTick(dt); }

  // ---------------------------------------------------------------- dibujo de balas
  const shapes = {
    orb(b, g) { const r = b.r; g.fillStyle = b.color; g.globalAlpha = 0.35; circle(0, 0, r * 2); g.fill(); g.globalAlpha = 1; circle(0, 0, r); g.fill(); g.fillStyle = b.c2; circle(-r * 0.25, -r * 0.25, r * 0.45); g.fill(); },
    bolt(b, g) { g.strokeStyle = b.color; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-8, -4); g.lineTo(-2, 3); g.lineTo(8, -2); g.lineTo(14, 0); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); },
    blade(b, g) { const r = b.r * 2.2; g.fillStyle = b.color; g.globalAlpha = 0.9; g.beginPath(); g.arc(0, 0, r, -1.3, 1.3); g.arc(-r * 0.45, 0, r * 0.78, 1.15, -1.15, true); g.closePath(); g.fill(); g.strokeStyle = b.c2; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, r, -1.2, 1.2); g.stroke(); },
    arrow(b, g) { g.strokeStyle = '#3b2a1a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-18, 0); g.lineTo(8, 0); g.stroke(); g.fillStyle = b.color; g.beginPath(); g.moveTo(14, 0); g.lineTo(6, -4); g.lineTo(6, 4); g.fill(); g.fillStyle = b.c2; g.fillRect(-19, -3, 5, 6); },
    knife(b, g) { g.fillStyle = b.c2; g.beginPath(); g.moveTo(12, 0); g.lineTo(-2, -3); g.lineTo(-2, 3); g.fill(); g.fillStyle = b.color; g.fillRect(-9, -2, 7, 4); },
    star(b, g) { g.rotate(game.t * 18); g.fillStyle = b.color; g.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? b.r * 0.6 : b.r * 1.7, a = k * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.fillStyle = '#111'; circle(0, 0, 1.6); g.fill(); },
    fire(b, g) { for (let k = 0; k < 3; k++) { g.globalAlpha = 0.5 - k * 0.12; g.fillStyle = k ? b.color : '#fff7c2'; circle(-k * 6, Math.sin(game.t * 30 + k) * 2, b.r * (1.2 - k * 0.15) + k * 2); g.fill(); } g.globalAlpha = 1; },
    ice(b, g) { g.fillStyle = b.color; g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, 0); g.lineTo(0, -5); g.lineTo(-12, 0); g.lineTo(0, 5); g.closePath(); g.fill(); g.stroke(); },
    rock(b, g) { g.rotate(b.t * 9); g.fillStyle = b.color; g.strokeStyle = '#1b1b1b'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 7; k++) { const r = b.r * (1 + ((k * 37) % 5) / 10), a = k * TAU / 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
    bullet(b, g) { g.fillStyle = b.color; g.globalAlpha = 0.45; g.fillRect(-16, -1.5, 14, 3); g.globalAlpha = 1; g.fillStyle = '#fff4c4'; g.beginPath(); g.ellipse(0, 0, 5, 2.2, 0, 0, TAU); g.fill(); },
    card(b, g) { g.rotate(game.t * 14); g.fillStyle = '#fff'; g.strokeStyle = b.color; g.lineWidth = 1.5; g.fillRect(-4, -6, 8, 12); g.strokeRect(-4, -6, 8, 12); g.fillStyle = b.color; circle(0, 0, 2); g.fill(); },
    bubble(b, g) { g.strokeStyle = b.color; g.lineWidth = 2; circle(0, 0, b.r * 1.3); g.stroke(); g.fillStyle = '#ffffff55'; g.fill(); g.fillStyle = '#fff'; circle(-b.r * 0.4, -b.r * 0.4, b.r * 0.3); g.fill(); },
    ring(b, g) { g.strokeStyle = b.color; g.lineWidth = 3; circle(0, 0, b.r * 1.4); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); },
    leaf(b, g) { g.rotate(game.t * 10); g.fillStyle = b.color; g.beginPath(); g.ellipse(0, 0, b.r * 1.5, b.r * 0.7, 0, 0, TAU); g.fill(); g.strokeStyle = '#fff8'; g.beginPath(); g.moveTo(-b.r, 0); g.lineTo(b.r, 0); g.stroke(); },
    bone(b, g) { g.rotate(game.t * 12); g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke(); g.strokeStyle = b.color; g.lineWidth = 3.6; g.stroke(); g.fillStyle = b.color; for (const x of [-8, 8]) for (const y of [-2, 2]) { circle(x, y, 2.4); g.fill(); } },
    note(b, g) { g.fillStyle = b.color; g.beginPath(); g.ellipse(-2, 3, 4, 3, -0.4, 0, TAU); g.fill(); g.fillRect(1, -9, 2, 12); g.fillRect(1, -9, 6, 2); },
    heart(b, g) { g.fillStyle = b.color; g.beginPath(); g.moveTo(0, 5); g.bezierCurveTo(-9, -1, -5, -9, 0, -3); g.bezierCurveTo(5, -9, 9, -1, 0, 5); g.fill(); },
    web(b, g) { g.strokeStyle = b.color; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-b.r * 1.6, 0); g.lineTo(b.r * 1.6, 0); g.stroke(); } circle(0, 0, b.r); g.stroke(); },
    wave(b, g) { g.strokeStyle = b.color; g.lineWidth = 3; g.beginPath(); g.arc(-4, 0, b.r * 1.6, -1, 1); g.stroke(); g.strokeStyle = b.c2; g.lineWidth = 1.2; g.beginPath(); g.arc(-8, 0, b.r * 1.3, -0.9, 0.9); g.stroke(); },
    cube(b, g) { g.rotate(b.t * 7); g.fillStyle = b.color; g.fillRect(-b.r, -b.r, b.r * 2, b.r * 2); g.strokeStyle = '#111'; g.lineWidth = 1.2; g.strokeRect(-b.r, -b.r, b.r * 2, b.r * 2); g.fillStyle = '#fff6'; g.fillRect(-b.r, -b.r, b.r, b.r * 0.6); },
    blob(b, g) { const r = b.r; g.fillStyle = b.color; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10, rr = r * (1 + 0.2 * Math.sin(game.t * 20 + k * 2)); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); g.fillStyle = '#fff8'; circle(-r * 0.3, -r * 0.3, r * 0.3); g.fill(); },
    kunai(b, g) { g.fillStyle = '#cfd8e3'; g.beginPath(); g.moveTo(12, 0); g.lineTo(2, -3.5); g.lineTo(2, 3.5); g.fill(); g.fillStyle = '#333'; g.fillRect(-8, -1.2, 10, 2.4); g.strokeStyle = b.color; g.lineWidth = 2; circle(-10, 0, 2.4); g.stroke(); },
    banana(b, g) { g.rotate(b.t * 10); g.strokeStyle = '#7c5a12'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 6, 9, -2.4, -0.7); g.stroke(); g.strokeStyle = '#fde047'; g.lineWidth = 4; g.stroke(); },
    barrel(b, g) { g.rotate(b.t * 8); g.fillStyle = '#9a5a2b'; g.fillRect(-b.r, -b.r * 1.2, b.r * 2, b.r * 2.4); g.strokeStyle = '#3b2210'; g.lineWidth = 2; g.strokeRect(-b.r, -b.r * 1.2, b.r * 2, b.r * 2.4); g.beginPath(); g.moveTo(-b.r, -b.r * 0.5); g.lineTo(b.r, -b.r * 0.5); g.moveTo(-b.r, b.r * 0.5); g.lineTo(b.r, b.r * 0.5); g.stroke(); },
    pixel(b, g) { const s = b.r * 0.8; for (let k = 0; k < 6; k++) { g.fillStyle = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'][k]; g.fillRect(-14 - k * 0, -9 + k * 3, 14, 3); } g.fillStyle = b.color; g.fillRect(-s, -s, s * 2, s * 2); },
  };
  for (const k in shapes) AIB['nv' + k] = {
    draw(b, x, y) {
      const g = ctx; g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx)); if (b.sz !== 1) g.scale(b.sz, b.sz);
      if (fxOn() && k !== 'pixel') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.22; g.fillStyle = b.color; g.beginPath(); g.ellipse(-b.r * 1.5, 0, b.r * 3, b.r * 1.3, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      shapes[k](b, g); g.restore();
    },
    hit(b, e) {
      if (b.nvfx) status(e, b.nvfx, b.dmg / Math.max(P.wDmg, 0.01));
      if (b.nvboom) blast(b.x, b.y, b.nvboom, b.nvbd || b.dmg / Math.max(P.wDmg, 0.01) * 0.6, b.nvfx, b.color, true);
      if (b.nvchain > 0) { let from = e; const skip = [e].concat(b.hit || []); for (let k = 0; k < b.nvchain; k++) { const nx = nearestEnemy(from.x, from.y, 260, skip); if (!nx) break; skip.push(nx); bolts.push({ pts: jagged(from.x, from.y, nx.x, nx.y, 6), t: 0, life: 0.2 }); hurt(nx, b.dmg / Math.max(P.wDmg, 0.01) * 0.6, b.nvfx); from = nx; } }
      if (b.nvz) b.nvz(b, e);
      if (fxOn()) rkSparks(b.x, b.y, 3, 160, rgb(b.color));
    },
  };

  // ---------------------------------------------------------------- dibujo de las zonas
  const art = {};   // mascotas y cosas con dibujo propio: art[nombre](g, z, f) en coordenadas locales
  function drawZ(z, x, y, fade) {
    const g = ctx, c = z.col, f = z.t / z.life, a = fade === undefined ? 1 : fade, t = z.t;
    g.save(); g.translate(x, y);
    switch (z.k) {
      case 'field': case 'dome': case 'vortex': case 'sigil': {
        const R = z.r * Math.min(1, z.t * 5);
        g.globalAlpha = 0.18 * a; g.fillStyle = c; circle(0, 0, R); g.fill();
        g.globalAlpha = 0.85 * a; g.strokeStyle = c; g.lineWidth = z.k === 'dome' ? 3 : 2; circle(0, 0, R); g.stroke();
        if (z.k === 'dome') { g.globalAlpha = 0.3 * a; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(-R * 0.15, -R * 0.15, R * 0.75, 3.4, 4.6); g.stroke(); }
        g.rotate(t * (z.k === 'vortex' ? 3 : 0.6));
        g.setLineDash([8, 7]); g.globalAlpha = 0.6 * a; circle(0, 0, R * 0.78); g.stroke(); g.setLineDash([]);
        if (z.k === 'vortex') { g.globalAlpha = 0.5 * a; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(R * 0.3, 0, R * 0.55, Math.PI, Math.PI * 1.6); g.stroke(); } }
        if (z.k === 'sigil') { g.globalAlpha = 0.7 * a; g.beginPath(); for (let k = 0; k <= 5; k++) { const ang = k * TAU * 2 / 5 - Math.PI / 2; g.lineTo(Math.cos(ang) * R * 0.7, Math.sin(ang) * R * 0.7); } g.stroke(); }
        if (z.sym) { g.rotate(-t * (z.k === 'vortex' ? 3 : 0.6)); g.globalAlpha = 0.55 * a; g.fillStyle = z.c2 || '#fff'; g.font = 'bold ' + Math.round(Math.min(46, R * 0.6)) + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(z.sym, 0, 0); }
        break;
      }
      case 'mark': {
        const k = Math.min(1, z.t / Math.max(0.05, (z.boomAt || z.life))); g.globalAlpha = 0.5 * a; g.strokeStyle = c; g.lineWidth = 2;
        circle(0, 0, z.r); g.stroke(); g.globalAlpha = 0.25 * a; g.fillStyle = c; circle(0, 0, z.r * k); g.fill();
        g.globalAlpha = 0.9 * a; g.beginPath(); g.moveTo(-z.r * 0.4, 0); g.lineTo(z.r * 0.4, 0); g.moveTo(0, -z.r * 0.4); g.lineTo(0, z.r * 0.4); g.stroke();
        if (z.drop && !z.boomed) { const h = (1 - k) * 260; g.globalAlpha = a; g.fillStyle = z.c2 || c; g.beginPath(); g.ellipse(0, -h, 7, 12, 0, 0, TAU); g.fill(); }
        break;
      }
      case 'beam': case 'trail': {
        g.rotate(z.a); const w = z.r * (z.k === 'trail' ? 1 : 1 - f * 0.5), L = z.len;
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = (z.k === 'trail' ? 0.35 : 0.5) * (1 - f) * a; g.fillStyle = c; g.fillRect(0, -w * 1.6, L, w * 3.2);
        g.globalAlpha = 0.9 * (1 - f) * a; g.fillRect(0, -w * 0.7, L, w * 1.4);
        g.fillStyle = '#fff'; g.globalAlpha = (1 - f) * a; g.fillRect(0, -w * 0.25, L, w * 0.5);
        if (z.k === 'beam') { g.fillStyle = c; g.globalAlpha = 0.6 * (1 - f) * a; circle(L, 0, w * 2.2); g.fill(); circle(0, 0, w * 1.8); g.fill(); }
        g.globalCompositeOperation = 'source-over';
        break;
      }
      case 'wall': {
        g.rotate(z.a); const L = z.len || 120; g.globalAlpha = 0.8 * a; g.fillStyle = c; g.strokeStyle = '#0b1021'; g.lineWidth = 2;
        g.fillRect(-6, -L / 2, 12, L); g.strokeRect(-6, -L / 2, 12, L); g.globalAlpha = 0.4 * a; g.fillStyle = '#fff'; g.fillRect(-6, -L / 2, 4, L);
        break;
      }
      case 'storm': {
        const R = z.r; g.globalAlpha = 0.22 * a; g.fillStyle = '#1e293b'; circle(0, 0, R); g.fill();
        for (let k = 0; k < 7; k++) { const ang = k * 0.9 + t * 0.4, rr = R * (0.3 + (k * 0.13) % 0.6); g.globalAlpha = 0.5 * a; g.fillStyle = '#475569'; circle(Math.cos(ang) * rr, Math.sin(ang) * rr, R * 0.22); g.fill(); }
        g.globalAlpha = 0.7 * a; g.strokeStyle = c; g.lineWidth = 2; circle(0, 0, R); g.stroke();
        break;
      }
      case 'pet': {
        const fn = art[z.art];
        g.globalAlpha = a * Math.min(1, z.t * 6) * Math.min(1, (z.life - z.t) * 4);
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(2, z.r * 0.6, z.r, z.r * 0.45, 0, 0, TAU); g.fill();
        g.rotate((z.a || 0) - Math.PI / 2);
        if (z.kick) g.translate(0, -z.kick * 4);
        if (fn) fn(g, z, f); else { g.fillStyle = c; circle(0, 0, z.r); g.fill(); }
        break;
      }
      default: { g.globalAlpha = 0.25 * a; g.fillStyle = c; circle(0, 0, z.r); g.fill(); }
    }
    if (z.art && z.k !== 'pet' && art[z.art]) { g.globalAlpha = a; art[z.art](g, z, f); }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  SKZ.nv = drawZ;

  // ---------------------------------------------------------------- tajos y golpes cuerpo a cuerpo (slashes con style 'nv')
  function slash(s, x, y, f) {
    const g = ctx, c = s.col, R = s.range, arc = s.arc, flip = s.flip || 1, a0 = s.ang - arc / 2, sweep = arc * Math.min(1, f * 2.4);
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
    if (s.look === 'punch' || s.look === 'kick') {
      const d = R * (0.45 + 0.55 * Math.min(1, f * 3)); g.rotate(s.ang);
      g.globalAlpha = (1 - f) * 0.8; g.fillStyle = c; circle(d, 0, 10 + f * 16); g.fill();
      g.globalAlpha = (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 3; circle(d, 0, 6 + f * 22); g.stroke();
      for (let k = -2; k <= 2; k++) { g.globalAlpha = (1 - f) * 0.6; g.beginPath(); g.moveTo(d * 0.3, k * 6); g.lineTo(d * 0.8, k * 4); g.stroke(); }
    } else {
      const from = flip > 0 ? a0 : a0 + arc, to = flip > 0 ? a0 + sweep : a0 + arc - sweep;
      const w = (s.look === 'heavy' ? 22 : 13) * (s.fin ? 1.4 : 1) * (1 - f * 0.6);
      g.lineCap = 'round';
      g.globalAlpha = (1 - f) * 0.5; g.strokeStyle = c; g.lineWidth = w * 1.8; g.beginPath(); g.arc(0, 0, R * 0.82, Math.min(from, to), Math.max(from, to)); g.stroke();
      g.globalAlpha = (1 - f) * 0.95; g.lineWidth = w * 0.7; g.beginPath(); g.arc(0, 0, R * 0.86, Math.min(from, to), Math.max(from, to)); g.stroke();
      g.strokeStyle = s.c2 || '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R * 0.9, Math.min(from, to), Math.max(from, to)); g.stroke();
      if (s.look === 'fire' || s.look === 'elec' || s.look === 'water' || s.look === 'dark') {
        for (let k = 0; k < 6; k++) { const ang = Math.min(from, to) + (Math.abs(to - from)) * (k / 5), rr = R * (0.7 + ((k * 17) % 7) / 25); g.globalAlpha = (1 - f) * 0.7; g.fillStyle = s.look === 'water' ? '#e0f2fe' : s.look === 'dark' ? '#a78bfa' : s.look === 'elec' ? '#fff7a8' : '#ffd27a'; circle(Math.cos(ang) * rr, Math.sin(ang) * rr, 3 + k % 3); g.fill(); }
      }
    }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  // ---------------------------------------------------------------- auras y marcas sobre los enemigos
  function drawAura(Q, cx, cy, layer) {
    const g = ctx, x = Q.x - cx, y = Q.y - cy, c = Q.nvAuC || Q.c.color, k = Q.nvAuK, t = game.t, fade = Math.min(1, Q.nvAuT * 2, (Q.nvAuM - Q.nvAuT) * 6 + 0.2);
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
    if (layer === 0) {
      g.globalAlpha = 0.28 * fade; g.fillStyle = c; circle(0, 0, Q.c.r * 2.2 + Math.sin(t * 8) * 3); g.fill();
      g.globalAlpha = 0.6 * fade; g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([5, 6]); g.lineDashOffset = -t * 30; circle(0, 0, Q.c.r * 2.4); g.stroke(); g.setLineDash([]);
    } else if (fxOn()) {
      const n = k === 'flame' ? 9 : 7;
      for (let i = 0; i < n; i++) {
        const ph = (t * (k === 'flame' ? 1.8 : 1.1) + i / n) % 1, ang = i * TAU / n + t * 0.8, rr = Q.c.r * (1 + ph * 0.9);
        g.globalAlpha = (1 - ph) * 0.75 * fade; g.fillStyle = i % 3 ? c : '#ffffff';
        if (k === 'spark') { g.strokeStyle = g.fillStyle; g.lineWidth = 1.6; g.beginPath(); g.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); g.lineTo(Math.cos(ang + 0.2) * (rr + 8), Math.sin(ang + 0.2) * (rr + 8) - 4); g.lineTo(Math.cos(ang) * (rr + 14), Math.sin(ang) * (rr + 14)); g.stroke(); }
        else { circle(Math.cos(ang) * rr, Math.sin(ang) * rr - ph * (k === 'flame' ? 18 : 6), (k === 'flame' ? 5 : 3) * (1 - ph * 0.5)); g.fill(); }
      }
    }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  let ovStamp = -1;
  function overlays(cx, cy) {
    if (ovStamp === game.t) return; ovStamp = game.t;
    const g = ctx;
    for (const e of enemies) {
      if (e.dead) continue;
      const ice = e.nvIce > game.t, mk = e.nvMark > game.t;
      if (!ice && !mk) continue;
      const x = e.x - cx, y = e.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue;
      if (ice) { const l = e.nvIce - game.t; g.globalAlpha = Math.min(0.75, l * 3); g.fillStyle = '#7dd3fc55'; g.strokeStyle = '#e0f2fe'; g.lineWidth = 1.5; g.beginPath(); g.rect(x - e.r - 3, y - e.r - 3, e.r * 2 + 6, e.r * 2 + 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - e.r, y - e.r + 4); g.lineTo(x - e.r + 6, y - e.r); g.stroke(); }
      if (mk) { g.globalAlpha = 0.85; g.strokeStyle = '#fef08a'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, e.r + 6, game.t * 3, game.t * 3 + 4.4); g.stroke(); }
    }
    g.globalAlpha = 1;
  }
  return { def, defs, basic, hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big, rgb, art, slash, tickAll, wallLen, fxOn };
})();
