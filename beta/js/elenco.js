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
    if (dmg > 0) onHit(e, dmg, Math.cos(a), Math.sin(a), fx.kb === undefined ? 6 : fx.kb);   // 0 = solo el estado (sin número «0»)
    KitVistas.impacto(e,KitVistas.clave(),null,d);
    status(e, fx, d);
  }
  function status(e, fx, d) {
    if (!fx || e.dead) return;
    if (fx.stun) stun(e, fx.stun);
    if (fx.slow) e.slow = Math.max(e.slow || 0, fx.slow);
    if(fx.burn)KitVistas.quemar(e,fx);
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
    const onda=visual('nvBlast',x,y,r,.48,c);onda.kv=KitVistas.clave();if(onda.kv)onda.a=P.angle;
    // el estallido lo dibuja estallidos.js con la materia del personaje; con efectos en «bajo» queda la onda de siempre
    onda.mat=1;rings.push({ x, y, r: 0, max: r, t: 0, life: 0.38, color: c, boom: Estallidos.num(Estallidos.mia()) });
    if (fxOn()) rkGlow(x, y, r * 0.9, 0.3, rgb(c));
    burst(x, y, c, Math.min(26, 8 + r / 9), r * 2.2, 3);
    if (!quiet) { game.shake = Math.max(game.shake, r > 140 ? 9 : 4); sfx(r > 140 ? 'boom' : 'hit'); }
    return hit;
  }
  // cono delante (cuerpo a cuerpo)
  function cone(range, arc, d, fx, a) {
    a = a === undefined ? P.angle : a;
    KitVistas.cono(range,arc,a);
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
    KitVistas.lineaCine(x,y,a,len,w);
    const dx = Math.cos(a), dy = Math.sin(a), out = [];
    for (const e of enemies) {
      if (!alive(e) || (skip && skip.has(e))) continue;
      const ex = e.x - x, ey = e.y - y, along = ex * dx + ey * dy;
      if (along < -e.r || along > len + e.r || Math.abs(ex * dy - ey * dx) > w + e.r) continue;
      hurt(e, d, fx, x, y); out.push(e); if (skip) skip.add(e);
    }
    return out;
  }
  // rayo con anchura: cada franja se para en su pared
  function lineRay(x, y, a, len, w, d, fx) { KitVistas.lineaCine(x, y, a, len, w); const out = []; for (const e of enemies) if (alive(e) && rayToca(x, y, a, len, w, e)) { hurt(e, d, fx, x, y); out.push(e); } return out; }
  function wallLen(x, y, a, len) { let L = len; for (let s = 16; s <= len; s += 16) if (obstacleAt(x + Math.cos(a) * s, y + Math.sin(a) * s)) { L = s - 8; break; } return Math.max(20, L); }
  // rayo que se ve (zona sincronizada) y hace daño al momento
  function beam(a, len, w, d, fx, c, life, x, y) {
    const gun=x===undefined&&y===undefined&&Bocas.beam(a);
    if(gun){x=gun.x;y=gun.y;a=gun.a}
    x = x === undefined ? P.x : x; y = y === undefined ? P.y : y;
    const L = Math.max(20, rayAncho(x, y, a, len, w));
    const hit = lineRay(x, y, a, L, w, d, fx);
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
    const sp = o.sp || 760, x = (o.x ?? P.x) + Math.cos(a) * 18, y = (o.y ?? P.y) + Math.sin(a) * 18;
    return bulletOut(x, y, a, sp, (o.d || P.c.dmg) * P.wDmg, {
      kv: KitVistas.clave() || (P.c.id==='jett'?'jett3':P.c.id==='yorha'?'yorha4':P.c.id==='ratchet'?'ratchet1':P.c.id==='tails'?'tails1':['po','neo','bill','mothra'].includes(P.c.id)?P.c.id+'0':''), kvAzul:P.c.id==='papyrus'?+(!P.ppB||o.c==='#3b82f6'):undefined, style: 'nv' + (o.f || 'orb'), color: o.c || col(), c2: o.c2 || '#ffffff', r: o.r || 6, life: o.life || 0.9,
      hitsLeft: (o.pierce || 1) + (P.pierce || 0), knock: o.kb === undefined ? 5 : o.kb, rot: a,
      nvfx: o.fx || null, nvboom: o.boom || 0, nvbd: o.bd || 0, nvchain: o.chain ? o.chain + (P.nvChain || 0) : 0, nvz: o.z ? KitVistas.diferir(o.z) : null,
      homing: o.homing || 0, boomer: !!o.boomer, bounce: !!o.bounce, spin: o.spin || 0, sz: o.sz || 1,
    });
  }
  function fan(n, spread, o, a) { a = a === undefined ? P.angle : a; for (let k = 0; k < n; k++) shot(a + (n > 1 ? (k / (n - 1) - 0.5) * spread : 0), o); }
  function ringShots(n, o, a0) { for (let k = 0; k < n; k++) shot((a0 || 0) + k * TAU / n, o); }
  // zona persistente que ve el invitado. k = forma de dibujo (ver drawZ). Campos útiles:
  // dps/slow (los aplica el bucle), follow, vx/vy, seek (vel.), boomAt/boomR/boomD, pulse/pr/pd, pull, heal, eat (balas),
  // shoot (cada s) + sd (daño) + sf (forma de bala), bite (daño por contacto, cada 0,5 s), art (dibujo de mascota)
  function zone(k, x, y, r, life, o) {
    const z = Object.assign({ type: 'evoz', fx: 'nv', nvId:P.c.id, kv:KitVistas.clave(), k, x, y, r, t: 0, life, tick: 0, dps: 0, slow: 0, col: col(), seed: (Math.random() * 1000) | 0 }, o || {});
    if (z.dps) z.dps *= P.wDmg;
    if(k==='pet'&&P.c.id==='freddy'&&z.art==='animatronic'){
      z.kvArte='kvCompanion';
      let i=zones.length-1,n=0;
      while(i>=0&&zones[i].art==='animatronic'&&zones[i].t===0){n++;i--}
      z.v=n%3;
    }
    KitVistas.zonaCine(z);
    zones.push(z); return z;
  }
  function mine(k) { return zones.filter(z => z.o === P && z.fx === 'nv' && z.k !== 'visual' && (!k || z.k === k)); }
  // aura del jugador (se ve en el suelo y en el aire): P.nvAuT segundos, P.nvAuK forma, P.nvAuC color
  function aura(t, kind, c) { P.nvAuT = Math.max(P.nvAuT || 0, t); P.nvAuK = kind || 'glow'; P.nvAuC = c || col(); P.nvAuM = t; }
  function buff(t, dmg, spd, rate) { if (dmg) P.bDmg = Math.max(P.bDmg || 0, t); if (spd) P.bSpd = Math.max(P.bSpd || 0, t); if (rate) P.bRate = Math.max(P.bRate || 0, t); }
  function guard(t) { P.shield = Math.max(P.shield || 0, t); }
  function cure(n, r) { healAround(P.x, P.y, r || 260, n, '#4ade80'); }
  function clearShots(x, y, r) { let n = 0; ebullets = ebullets.filter(b => { const hit = d2(b.x, b.y, x, y) < r * r; if (hit) { n++; burst(b.x, b.y, col(), 2, 80, 2); } return !hit; }); return n; }
  function pullAll(x, y, r, f, st) { for (const e of foes(x, y, r)) { if (big(e)) continue; e.x += (x - e.x) * (f || 0.7); e.y += (y - e.y) * (f || 0.7); if (st) stun(e, st); } }
  function pushAll(x, y, r, dist, st) { for (const e of foes(x, y, r)) { if (st) stun(e, st); if (big(e)) continue; const a = Math.atan2(e.y - y, e.x - x); e.x = clamp(e.x + Math.cos(a) * dist, 20, WORLD.w - 20); e.y = clamp(e.y + Math.sin(a) * dist, 20, WORLD.h - 20); } }
  // repite fn n veces (sigue el jugador que lo lanzó)
  function rep(n, every, fn) { fn=KitVistas.diferir(fn); const Q = P; for (let k = 0; k < n; k++) { if (!k) fn(0); else later(k * every, () => { if (!Q.dead && state === 'playing') asP(Q, () => fn(k)); }); } }
  function after(t, fn) { fn=KitVistas.diferir(fn); const Q = P; later(t, () => { if (!Q.dead && state === 'playing') asP(Q, fn); }); }
  function say(s, c, size) { addText(P.x, P.y - 52, s, c || col(), size || 18, true, 1); }
  function pop(x, y, s, c, size) { KitVistas.avisoCine(s);addText(x, y - 20, s, c || '#fff', size || 16, true, 0.8); }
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
      const giant=P.c.id==='sasuke'&&P.ktF==='susanoo'&&P.ktFT>0;
      if(giant&&P.ktFT<.6)return false;
      const rate = P.c.fireRate * P.rateMult * (P.bRate > 0 ? 1.35 : 1);
      P.fireCd = 1 / rate; P.recoil = 1; stats.shots++;
      P.nvN = ((P.nvN || 0) + 1) % (s.combo || 3);
      const fin = P.nvN === 0 && s.combo, d = P.c.dmg * (fin ? (s.finMul || 1.8) : 1), a = P.angle + (s.spread ? rand(-s.spread, s.spread) : 0);
      if(giant){
        P.swing=-(P.swing||1);
        return Escena.bladeAttack(P,false,d,s.on,fin)
      }
      const bat=P.c.id==='marceline'&&P.ktF==='monstruo'&&P.ktFT>0;
      const adult=P.c.id==='gon'&&P.ktF==='adulto'&&P.ktFT>0;
      if(bat||adult){
        P.swing=-(P.swing||1);
        const range=(bat?135:120)*(P.reachMult||1)*(fin?1.25:1), arc=bat?1.88:1.08;
        if(bat)P.batSwing=game.t;
        slashes.push({o:P,x:P.x,y:P.y,ang:a,arc,range,t:0,life:bat?.31:.26,
          style:bat?'batClaw':'nenPunch',flip:P.swing,follow:true,fin:!!fin});
        const hit=cone(range,arc,d,bat?{kb:fin?24:5}:{kb:fin?54:15,stun:fin?.29:0},a);
        if(bat&&s.on)s.on(hit,fin);
        sfx(bat?'claw':fin?'slam':'puño');
        return true
      }
      if (s.t === 'melee') {
        const R = (s.reach || 90) * (P.reachMult || 1) * (fin ? 1.25 : 1), arc = s.arc || 1.6;
        P.swing = -(P.swing || 1);
        slashes.push({ x: P.x, y: P.y, ang: a, arc, range: R, t: 0, life: s.life || 0.2, style: P.c.id==='allmight'?'punch':'nv', nvId:P.c.id, look: s.look || 'cut', col: s.c || col(), c2: s.c2 || '#fff', flip: P.swing, follow: true, fin: !!fin });
        const hit = cone(R, arc, d, fin && s.finFx ? s.finFx : s.fx);
        if (hit.length && fxOn()) { const e = hit[0]; skImpact(e.x, e.y, fin ? 1 : 0.6, rgb(s.c || col()), fin ? 3 : 1); }
        if (s.on) s.on(hit, fin);
        sfx(s.snd || (s.look==='punch'?'puño':'sword'));
      } else if (s.t === 'beam') {
        beam(a, s.len || 420, s.w || 8, d, s.fx, s.c, 0.16);
        if (s.on) s.on(null, fin); sfx(s.snd || 'zap');
      } else {
        const o = Object.assign({ d }, s.o || {});
        if (fin && s.fin) Object.assign(o, s.fin);
        const n = (fin && s.finN) || s.n || 1;
        if (s.alt&&!Bocas.profile(P)) { const side = P.nvN % 2 ? 1 : -1; P.nvSide = side; const ox = Math.cos(a + Math.PI / 2) * 9 * side, oy = Math.sin(a + Math.PI / 2) * 9 * side; P.x += ox; P.y += oy; fan(n, s.cone || 0.25, o, a); P.x -= ox; P.y -= oy; }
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
    if (!d.de) CHARS.push(c); defs.push(d);   // d.de: variante de otro personaje, se elige como skin (variantes.js)
    ROLE_OF[c.id] = d.role || 'dano';
    if (!d.de) PRICES[c.id] = PRICE[d.rare] || d.rare || 6600;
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
      bar: d.bar || undefined, herida: d.herida, hud: d.hud,   // herida(daño) → lo que queda del golpe (0: lo esquiva)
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
      if (z.o !== P || z.fx !== 'nv' || (z.k==='visual'&&!z.nvAnchor)) continue;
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
        if (z.st <= 0) { const e = nearestEnemy(z.x, z.y, z.range || 480); if (e) { z.st = z.shoot; const a = Math.atan2(e.y - z.y, e.x - z.x); z.a = a; const ox = P.x, oy = P.y; P.x = z.x; P.y = z.y; shot(a, { d: z.sd || 14, f: z.nvShot || z.sf || 'orb', c: z.col, sp: z.ssp || 720, fx: z.sfx || null, r: z.sr || 5 }); P.x = ox; P.y = oy; z.kick = 1; } }
      }
      if (z.kick > 0) z.kick = Math.max(0, z.kick - dt * 6);
      if (z.boomAt !== undefined && !z.boomed && z.t >= z.boomAt) { z.boomed = true; KitVistas.contexto(z.kv||'',blast,[z.x,z.y,z.boomR||z.r,z.boomD||50,z.boomFx||null,z.col]); if (z.onBoom) KitVistas.contexto(z.kv||"",()=>z.onBoom(z),[]); }
      if (z.beamDps && z.k === 'beam') { z.bt2 = (z.bt2 || 0) - dt; if (z.bt2 <= 0) { z.bt2 = 0.2; if (z.follow2) { z.x = P.x; z.y = P.y; z.a = P.angle; z.len = Math.max(20, rayAncho(P.x, P.y, P.angle, z.max || 520, z.r)); } lineRay(z.x, z.y, z.a, z.len, z.r, z.beamDps * 0.2, z.bfx); } }
      if (z.grow) { z.r0 = z.r0 || z.r; z.r = z.r0 + (z.grow - z.r0) * Math.min(1, z.t / Math.max(0.1, z.life * 0.6)); }
      if (z.taunt) for (const e of foes(z.x, z.y, 280)) { if (big(e) || e.stun > 0) continue; const dx = z.x - e.x, dy = z.y - e.y, dd = Math.hypot(dx, dy) || 1; if (dd > z.r + e.r) { const s = Math.min(dd, (e.speed || 80) * 0.6 * dt); e.x += dx / dd * s; e.y += dy / dd * s; } }
      if (z.blockFoes && z.k === 'wall') { const L = (z.len || 120) / 2, ux = Math.cos(z.a + Math.PI / 2), uy = Math.sin(z.a + Math.PI / 2), nx = Math.cos(z.a), ny = Math.sin(z.a);
        for (const e of foes(z.x, z.y, L + 20)) { const rx = e.x - z.x, ry = e.y - z.y, along = rx * ux + ry * uy, side = rx * nx + ry * ny; if (Math.abs(along) < L && Math.abs(side) < e.r + 8) { const sg = side >= 0 ? 1 : -1; e.x += nx * (sg * (e.r + 8) - side); e.y += ny * (sg * (e.r + 8) - side); } } }
      if (z.nvContact && !z.boomed && z.t > .4 && foes(z.x,z.y,z.r).length) z.boomAt=z.t;
      const anchor=anchors.get(z);
      if(anchor && !anchor.dead){z.x=anchor.x;z.y=anchor.y}
      if (z.nvStep) steps[z.nvStep]?.(z, dt);
      if (z.onTick) z.onTick(z, dt);
    }
  }
  function tickAll(dt) { zoneTick(dt); }

  // ---------------------------------------------------------------- dibujo de balas
  const shapes = {
    orb(b, g) { const r = b.r; g.fillStyle = b.color; g.globalAlpha = 0.35; circle(0, 0, r * 2); g.fill(); g.globalAlpha = 1; circle(0, 0, r); g.fill(); g.fillStyle = b.c2 || '#fff'; circle(-r * 0.25, -r * 0.25, r * 0.45); g.fill(); },
    bolt(b, g) { g.strokeStyle = b.color; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-8, -4); g.lineTo(-2, 3); g.lineTo(8, -2); g.lineTo(14, 0); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); },
    blade(b, g) { const r = b.r * 2.2; g.fillStyle = b.color; g.globalAlpha = 0.9; g.beginPath(); g.arc(0, 0, r, -1.3, 1.3); g.arc(-r * 0.45, 0, r * 0.78, 1.15, -1.15, true); g.closePath(); g.fill(); g.strokeStyle = b.c2 || '#fff'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, r, -1.2, 1.2); g.stroke(); },
    arrow(b, g) { g.strokeStyle = '#3b2a1a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-18, 0); g.lineTo(8, 0); g.stroke(); g.fillStyle = b.color; g.beginPath(); g.moveTo(14, 0); g.lineTo(6, -4); g.lineTo(6, 4); g.fill(); g.fillStyle = b.c2 || '#fff'; g.fillRect(-19, -3, 5, 6); },
    knife(b, g) { g.fillStyle = b.c2 || '#fff'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-2, -3); g.lineTo(-2, 3); g.fill(); g.fillStyle = b.color; g.fillRect(-9, -2, 7, 4); },
    star(b, g) { g.rotate(clock() * 18); g.fillStyle = b.color; g.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? b.r * 0.6 : b.r * 1.7, a = k * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.fillStyle = '#111'; circle(0, 0, 1.6); g.fill(); },
    fire(b, g) { for (let k = 0; k < 3; k++) { g.globalAlpha = 0.5 - k * 0.12; g.fillStyle = k ? b.color : '#fff7c2'; circle(-k * 6, Math.sin(clock() * 30 + k) * 2, b.r * (1.2 - k * 0.15) + k * 2); g.fill(); } g.globalAlpha = 1; },
    ice(b, g) { g.fillStyle = b.color; g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, 0); g.lineTo(0, -5); g.lineTo(-12, 0); g.lineTo(0, 5); g.closePath(); g.fill(); g.stroke(); },
    rock(b, g) { g.rotate((b.t || clock()) * 9); g.fillStyle = b.color; g.strokeStyle = '#1b1b1b'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 7; k++) { const r = b.r * (1 + ((k * 37) % 5) / 10), a = k * TAU / 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
    bullet(b, g) { g.fillStyle = b.color; g.globalAlpha = 0.45; g.fillRect(-16, -1.5, 14, 3); g.globalAlpha = 1; g.fillStyle = '#fff4c4'; g.beginPath(); g.ellipse(0, 0, 5, 2.2, 0, 0, TAU); g.fill(); },
    card(b, g) { g.rotate(clock() * 14); g.fillStyle = '#fff'; g.strokeStyle = b.color; g.lineWidth = 1.5; g.fillRect(-4, -6, 8, 12); g.strokeRect(-4, -6, 8, 12); g.fillStyle = b.color; circle(0, 0, 2); g.fill(); },
    bubble(b, g) { g.strokeStyle = b.color; g.lineWidth = 2; circle(0, 0, b.r * 1.3); g.stroke(); g.fillStyle = '#ffffff55'; g.fill(); g.fillStyle = '#fff'; circle(-b.r * 0.4, -b.r * 0.4, b.r * 0.3); g.fill(); },
    ring(b, g) { g.strokeStyle = b.color; g.lineWidth = 3; circle(0, 0, b.r * 1.4); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); },
    leaf(b, g) { g.rotate(clock() * 10); g.fillStyle = b.color; g.beginPath(); g.ellipse(0, 0, b.r * 1.5, b.r * 0.7, 0, 0, TAU); g.fill(); g.strokeStyle = '#fff8'; g.beginPath(); g.moveTo(-b.r, 0); g.lineTo(b.r, 0); g.stroke(); },
    bone(b, g) { g.rotate(clock() * 12); g.strokeStyle = '#2a2a2a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke(); g.strokeStyle = b.color; g.lineWidth = 3.6; g.stroke(); g.fillStyle = b.color; for (const x of [-8, 8]) for (const y of [-2, 2]) { circle(x, y, 2.4); g.fill(); } },
    note(b, g) { g.fillStyle = b.color; g.beginPath(); g.ellipse(-2, 3, 4, 3, -0.4, 0, TAU); g.fill(); g.fillRect(1, -9, 2, 12); g.fillRect(1, -9, 6, 2); },
    heart(b, g) { g.fillStyle = b.color; g.beginPath(); g.moveTo(0, 5); g.bezierCurveTo(-9, -1, -5, -9, 0, -3); g.bezierCurveTo(5, -9, 9, -1, 0, 5); g.fill(); },
    web(b, g) { g.strokeStyle = b.color; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-b.r * 1.6, 0); g.lineTo(b.r * 1.6, 0); g.stroke(); } circle(0, 0, b.r); g.stroke(); },
    wave(b, g) { g.strokeStyle = b.color; g.lineWidth = 3; g.beginPath(); g.arc(-4, 0, b.r * 1.6, -1, 1); g.stroke(); g.strokeStyle = b.c2 || '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(-8, 0, b.r * 1.3, -0.9, 0.9); g.stroke(); },
    cube(b, g) { g.rotate((b.t || clock()) * 7); g.fillStyle = b.color; g.fillRect(-b.r, -b.r, b.r * 2, b.r * 2); g.strokeStyle = '#111'; g.lineWidth = 1.2; g.strokeRect(-b.r, -b.r, b.r * 2, b.r * 2); g.fillStyle = '#fff6'; g.fillRect(-b.r, -b.r, b.r, b.r * 0.6); },
    blob(b, g) { const r = b.r; g.fillStyle = b.color; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10, rr = r * (1 + 0.2 * Math.sin(clock() * 20 + k * 2)); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); g.fillStyle = '#fff8'; circle(-r * 0.3, -r * 0.3, r * 0.3); g.fill(); },
    kunai(b, g) { g.fillStyle = '#cfd8e3'; g.beginPath(); g.moveTo(12, 0); g.lineTo(2, -3.5); g.lineTo(2, 3.5); g.fill(); g.fillStyle = '#333'; g.fillRect(-8, -1.2, 10, 2.4); g.strokeStyle = b.color; g.lineWidth = 2; circle(-10, 0, 2.4); g.stroke(); },
    banana(b, g) { g.rotate((b.t || clock()) * 10); g.strokeStyle = '#7c5a12'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 6, 9, -2.4, -0.7); g.stroke(); g.strokeStyle = '#fde047'; g.lineWidth = 4; g.stroke(); },
    barrel(b, g) { g.rotate((b.t || clock()) * 8); g.fillStyle = '#9a5a2b'; g.fillRect(-b.r, -b.r * 1.2, b.r * 2, b.r * 2.4); g.strokeStyle = '#3b2210'; g.lineWidth = 2; g.strokeRect(-b.r, -b.r * 1.2, b.r * 2, b.r * 2.4); g.beginPath(); g.moveTo(-b.r, -b.r * 0.5); g.lineTo(b.r, -b.r * 0.5); g.moveTo(-b.r, b.r * 0.5); g.lineTo(b.r, b.r * 0.5); g.stroke(); },
    pixel(b, g) { const s = b.r * 0.8; for (let k = 0; k < 6; k++) { g.fillStyle = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'][k]; g.fillRect(-14 - k * 0, -9 + k * 3, 14, 3); } g.fillStyle = b.color; g.fillRect(-s, -s, s * 2, s * 2); },
  };
  function register(k){ AIB['nv' + k] = {
    draw(b, x, y) {
      const g = ctx; g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx)); if (b.sz && b.sz !== 1) g.scale(b.sz, b.sz);
      if(!KitVistas.bala(b,k))shapes[k](b, g); g.restore();
    },
    hit(b, e) {
      KitVistas.impacto(e,b.kv,b.color);
      if (b.nvfx) status(e, b.nvfx, b.dmg / Math.max(P.wDmg, 0.01));
      if (b.nvboom) KitVistas.contexto(b.kv||"",blast,[b.x, b.y, b.nvboom, b.nvbd || b.dmg / Math.max(P.wDmg, 0.01) * 0.6, b.nvfx, b.color, true]);
      if (b.nvchain > 0) { let from = e; const skip = [e].concat(b.hit || []); for (let k = 0; k < b.nvchain; k++) { const nx = nearestEnemy(from.x, from.y, 260, skip); if (!nx) break; skip.push(nx); bolts.push({w: P?.c?.id, gold:(b.o||P).c.id==='ghidorah',pts:jagged(from.x,from.y,nx.x,nx.y,6),t:0,life:.2}); hurt(nx, b.dmg / Math.max(P.wDmg, 0.01) * 0.6, b.nvfx); from = nx; } }
      if (b.nvz) b.nvz(b, e);
      if (fxOn()) { skImpact(b.x,b.y,.6,rgb(b.color),0); }
    },
  };

  }
  for(const k in shapes)register(k);
  function shape(k,fn){shapes[k]=b=>fn(b,b.r,clock());register(k)}
  // Dibujo local. Solo se guardan datos planos en las zonas, nunca los lienzos.
  const art = {}, signatures = {}, sprites = new Map();
  const sat = n => Math.max(0, Math.min(1,n));
  const {sin,cos,PI} = Math;
  const clock = () => typeof game !== 'undefined' && game ? game.t : performance.now()/1000;
  function halo(x,y,r,c,a,rim=false){
    if (!fxOn() || r<=0) return;
    const key=c+(rim?'R':'H');
    let canvas=sprites.get(key);
    if(!canvas){
      canvas=document.createElement('canvas'); canvas.width=canvas.height=128;
      const p=canvas.getContext('2d'), grad=p.createRadialGradient(64,64,0,64,64,64);
      grad.addColorStop(0,rim?'transparent':'white');
      grad.addColorStop(rim?.81:.38,rim?'#ffffff20':'#ffffff88');
      if(rim) grad.addColorStop(.94,'white');
      grad.addColorStop(1,'transparent');
      p.fillStyle=grad;p.fillRect(0,0,128,128);p.globalCompositeOperation='source-in';p.fillStyle=c;p.fillRect(0,0,128,128);
      if(sprites.size>=128)sprites.delete(sprites.keys().next().value);
      sprites.set(key,canvas);
    }
    ctx.save();ctx.globalAlpha*=sat(a);ctx.globalCompositeOperation='lighter';ctx.drawImage(canvas,x-r,y-r,2*r,2*r);ctx.restore();
  }
  function ink(c,a,w){
    const g=ctx, old=g.globalAlpha;g.globalAlpha*=sat(a);
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
    g.globalAlpha=old;
  }
  function oval(x,y,r,h,c,a=1,w=0,ang=0){
    ctx.beginPath();ctx.ellipse(x,y,Math.abs(r),Math.abs(h),ang,0,TAU);ink(c,a,w);
  }
  function arc(r,b,e,c,a,w){
    ctx.beginPath();ctx.arc(0,0,Math.abs(r),b,e);ink(c,a,w);
  }
  function path(c,a,w,...p){
    ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ink(c,a,w);
  }
  function spark(x,y,r,c,a,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);
    path(c,a,0,-r,0,-r*.15,-r*.13,0,-r*.72,r*.15,-r*.13,r,0,r*.15,r*.13,0,r*.72,-r*.15,r*.13);ctx.restore();
  }
  function lightning(L,w,t,c){
    const g=ctx,n=Math.max(4,Math.min(28,Math.ceil(L/12)));
    g.beginPath();g.moveTo(0,0);
    for(let i=1;i<n;i++)g.lineTo(L*i/n,w*sin(i*8.3+Math.floor(t*22))*sin(i*PI/n));
    g.lineTo(L,0);ink(c,.6,5);ink('#fff',.95,1.4);
  }
  function ribbon(r,start,span,w,c,a){
    const g=ctx,N=fxOn()?22:10;g.beginPath();
    for(let i=0;i<=N;i++){const u=start+span*i/N;g.lineTo(r*cos(u),r*sin(u))}
    for(let i=N;i>=0;i--){const u=start+span*i/N,d=r-w*sin(PI*i/N)*(.4+i/N);g.lineTo(d*cos(u),d*sin(u))}
    g.closePath();ink(c,a);
  }
  function visual(key,x,y,r,life,c,a=0){
    // Sin consumo del RNG de combate ni barrido de enemigos.
    zones.push({type:'evoz',fx:'nv',k:'visual',art:key,x,y,r,life,t:0,tick:life+1,col:c,a,
      nvId:P.c.id,seed:Math.abs((x*31+y*73+life*71)|0)%997});
    return zones[zones.length-1];
  }
  art.nvBlast=(g,z,f)=>{
    KitVistas.estallido(z,f);
    if(z.mat&&!Pulido.quieto)return;
    const r=z.r,t=1-(1-f)**3,c=z.col;
    halo(0,0,r*(.5+t),c,.9*(1-f)**2);
    spark(0,0,r*.66,'#fff',sat(1-4*f),.25);
    arc(r*t,0,TAU,c,1-f,1+6*(1-f));arc(r*t*.92,0,TAU,'#fff',.65*(1-f),1.5);
    if(!fxOn())return;
    for(let i=0;i<14;i++){
      const u=i*2.4+z.seed,d=t*r*(.48+i%5*.12),x=cos(u)*d,y=sin(u)*d;
      if(i%2===0)oval(x*.74,y*.74,r*(.08+f*.14),r*(.07+f*.12),'#302b3b',.36*sin(f*PI),0,u);
      path(i%3?c:'#fff',1-f,2,x,y,x*(.6+.4*f),y*(.6+.4*f));
      if(i%3===0)oval(x,y,4,2,'#48333b',1-f,0,u+f*7);
    }
  };
  function ray(z,f){
    const g=ctx,L=z.len||0,w=z.r,c=z.col,t=z.t;
    g.rotate(z.a||0);g.globalAlpha*=z.beamDps?1:1-f*f;
    if(z.k==='trail'&&!Estelas.SUYA.has(z.nvId)){const q=g.globalAlpha;g.save();g.globalAlpha=q/Math.max(.001,1-f*f);Estelas.recta(z,f);g.restore();if(!Estelas.JUNTO.has(z.nvId))return;}   // lo que deja cada uno al embestir (estelas.js)
    if(Rayos.zone(z,f))return;
    if(signatures[z.nvId]?.ray?.(z,f))return;
    if(z.k==='trail')return Estelas.recta(z,f);
    g.globalCompositeOperation='lighter';
    const trail=z.k==='trail',b=w*(1-.45*f);
    path(c,.22,0,0,-b,L,-b,L,b,0,b);
    path(c,.85,0,0,-b*.6,L,trail?0:-b*.55,L,trail?0:b*.55,0,b*.6);
    path('#fff',.94,Math.max(1,b*.28),0,0,L,0);
    if(fxOn()){
      halo(0,0,b*2,c,.8);halo(L,0,b*2,c,.9);
      for(let j=0;j<7;j++){
        const d=(j*.37+t*2)%1,h=b*sin(j*9);
        path(c,.75,1.4,L*d,h,L*Math.min(1,d+.13),h*.84);
        if(!trail)path('#fff',.8,1,L,0,L+cos(j*5)*b*d*2,sin(j*5)*b*d*2);
      }
    }
    spark(L,0,b*1.35,'#fff',.92,t*3);
  }
  function pool(z,f){
    const g=ctx,c=z.col,t=z.t,mark=z.k==='mark',r=mark?(z.boomR||z.r):z.r;
    const charge=sat(t/(z.boomAt||z.life)),entry=sat(t/.19);
    if(fxOn()&&!Pulido.quieto)Estallidos.marca(z,r,mark?charge:entry,mark);   // el borde y el fondo, con la materia del personaje (estallidos.js)
    else{
      halo(0,0,r*1.045,c,.35,true);oval(0,0,r,r,c,.1);arc(r,0,TAU,c,.5,1.4);
      arc(r,-PI/2,-PI/2+TAU*(mark?charge:entry),mark?'#fff':c,.91,mark?2.8:2);
    }
    if(signatures[z.nvId]?.pool?.(z,f,r,charge))return;
    if(mark){
      arc(r*(1-charge),0,TAU,c,.8,2);
      for(let j=0;j<4;j++){g.rotate(PI/2);path(c,.9,0,r*.72,0,r*.94,5,r*.94,-5)}
      if(z.drop)oval(0,0,5+charge*14,5+charge*14,z.c2||c,.9);
    }else if(z.k==='storm'){
      for(let i=0;i<6;i++)oval(r*.45*cos(i+t),r*.45*sin(i+t),r*.46,r*.28,'#334155',.38,0,i+t);
      if(fxOn())lightning(r,r*.25,t,c);
    }else if(z.k==='dome'){
      arc(.95*r,3.4,4.7,'#fff',.8,3);arc(.86*r,.2,1.3,c,.65,2);
    }else{
      const vortex=z.k==='vortex';
      for(let i=0;i<4;i++)ribbon(r*(vortex?.92-i*.16:.93),t*(vortex?3:.6)+i*PI/2,vortex?3.5:1.3,r*(vortex?.24:.055),c,.63);
      if(z.k==='sigil'){g.beginPath();for(let i=0;i<=5;i++)g.lineTo(cos(i*TAU*.4+t)*r*.72,sin(i*TAU*.4+t)*r*.72);ink(c,.7,2)}
    }
    if(z.sym){g.fillStyle=z.c2||'#fff';g.globalAlpha*=.6;g.font='bold '+Math.min(38,r*.48)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(z.sym,0,0)}
  }
  function drawZ(z,x,y,fade){
    if(z.art==='code'&&z.r>400)return;   // la ulti de Neo la pinta nuevas-13.js
    const g=ctx,f=sat(z.t/z.life),c=z.col,r=z.r;
    g.save();g.translate(x,y);g.lineJoin='round';
    g.globalAlpha*=sat((z.life-z.t)/Math.min(.24,z.life*.3))*(.24+.76*sat(z.t/Math.min(.15,z.life*.15)));
    if(z.nvArtOnly && art[z.nvArtOnly]){art[z.nvArtOnly](g,z,f);g.restore();return}
    if(z.k==='beam'||z.k==='trail')ray(z,f);
    else if(z.k==='wall' && signatures[z.nvId]?.wall)signatures[z.nvId].wall(z,f);
    else if(z.k==='wall'){
      g.rotate(z.a||0);const h=(z.len||120)/2;
      path(c,.34,15,0,-h,0,h);path(c,.9,4,0,-h,0,h);path('#fff',.9,1,0,-h,0,h);
      for(let i=-1;i<=1;i++)spark(0,i*h,9,c,.9,z.t*2);
    }else if(z.k==='pet'){
      oval(2,r*.6,r,r*.45,'#040914',.45);halo(0,0,r*1.8,c,.4);
      signatures[z.nvId]?.pet?.(z,f);
      g.rotate((z.a||0)-PI/2);if(z.kick)g.translate(0,-z.kick*4);
      if(!art[z.kvArte||z.art])oval(0,0,r,r,c);
    }else if(z.k!=='visual')pool(z,f);
    const estilo=z.kvArte||z.art; if(estilo&&art[estilo])art[estilo](g,z,f);
    g.restore();
  }
  SKZ.nv=drawZ;
  function slash(s,x,y,f){
    const g=ctx,r=s.range,c=s.col,k=s.look,flip=s.flip||1;
    g.save();g.translate(x,y);g.rotate(s.ang);
    if(s.nvId==='toji'){Nuevas.F.tajoToji(s,f);g.restore();return}
    g.scale(1,flip);g.globalAlpha*=sat(1-f*f);
    const start=-s.arc/2+s.arc*sat((f-.42)*1.6),span=s.arc*sat(f*3)-start-s.arc/2;
    const w=(k==='heavy'?23:14)*(s.fin?1.38:1)*(1-.55*f);
    if(k==='punch'){
      const d=r*(.45+.55*sat(f*3));path(c,.6,0,0,-5,d,-14,d,14,0,5);spark(d,0,w*1.6,'#fff',.9);halo(d,0,32,c,.85);
    }else{
      ribbon(r,start,span,w*1.6,c,.28);ribbon(r*.98,start,span,w,c,.92);
      ribbon(r*.98,start,span,3,s.c2||'#fff',1);
      const u=start+span;halo(cos(u)*r,sin(u)*r,w*1.7,c,.6);
      if(k==='kick')oval(cos(u)*r*.89,sin(u)*r*.89,14,7,'#211926',.95,0,u+1);
      if(k==='dark')ribbon(r*.94,start,span,w*.7,'#110e2a',.9);
      if(fxOn())for(let i=1;i<=7;i++){
        const a=start+span*i/8;g.save();g.rotate(a);
        if(k==='elec')lightning(r*.95,w,f,c);
        else if(k==='fire')path('#ffb32f',.75,0,r*.92,0,r*(.51+.16*sin(i*24+f*8)),-12,r*.88,10);
        else if(k==='water')oval(r*.72,-7,3,7,'#cdfbff',.85);
        else oval(r*.78,-6,1,3+i%4,c,.8);
        g.restore();
      }
    }
    signatures[s.nvId]?.slash?.(r,start,span,w,f,c,s);
    g.restore();
  }
  function drawAura(Q,cx,cy,layer){
    const g=ctx,r=Q.c.r,c=Q.nvAuC||Q.c.color,t=clock(),k=Q.nvAuK;
    g.save();g.translate(Q.x-cx,Q.y-cy);g.globalAlpha*=sat(Q.nvAuT*3)*sat((Q.nvAuM-Q.nvAuT)*7+.24);
    if(!layer){
      halo(0,0,r*3,c,.62,true);
      for(let i=0;i<3;i++)ribbon(r*(2.45+.12*sin(t*7)),i*TAU/3+t*2,1.8,5,c,.8);
      signatures[Q.c.id]?.aura?.(Q,t,r);
    }else if(fxOn())for(let i=0;i<7;i++){
      const p=(t*1.6+i/7)%1;g.save();g.rotate(t+i*2.4);g.translate(r*(1.2+p),0);g.globalAlpha*=1-p;
      if(k==='spark')lightning(17,7,t+i,c);
      else if(k==='flame')path(c,.9,0,0,-4,18,5,0,4);
      else spark(0,0,5,c,.95,t);g.restore();
    }
    g.restore();
  }
  const anchors = new WeakMap();
  function attach(z,target){z.nvAnchor=1;anchors.set(z,target);return z}
  const steps=Object.create(null);
  const paint={signatures,shape,visual,halo,ink,oval,arc,path,spark,lightning,ribbon,sat};

  let ovStamp = -1;
  function overlays(cx, cy) {
    if (ovStamp === game.t) return; ovStamp = game.t;
    const g = ctx;
    for (const e of enemies) {
      if (e.dead) continue;
      const ice = e.nvIce > game.t, mk = e.nvMark > game.t || (e.ktMk && e.ktMkT>game.t);
      if (!ice && !mk && !(e.nvWet>game.t||e.kvScan>game.t||e.kvVisto>game.t||e.gfCall>game.t||e.ktTS>game.t)) continue;
      const x = e.x - cx, y = e.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue;
      g.save();g.translate(x,y);
      KitVistas.indicador(e);
      if(ice){
        g.globalAlpha=sat((e.nvIce-game.t)*3);const r=e.r+5;
        for(let i=0;i<6;i++){g.rotate(PI/3);path('#97eaff',.28,0,0,0,r,0,r*.5,r*.866);path('#c9f8ff',.9,1.5,r,0,r*.5,r*.866,r*.43,r*.25)}
      }
      if(mk&&e.ktMk>0&&e.ktMkT>game.t)KitVistas.marca(e);
      else if(mk){g.rotate(game.t*2);for(let i=0;i<4;i++){g.rotate(PI/2);path('#ffe77d',.94,2,e.r+8,-4,e.r+3,0,e.r+8,4)}}
      g.restore();
    }
    g.globalAlpha = 1;
  }
  return { paint, attach, steps, def, defs, basic, hurt, status, blast, cone, lineHit, lineRay, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big, rgb, art, slash, tickAll, wallLen, fxOn };
})();
