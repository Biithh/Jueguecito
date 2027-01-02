'use strict';
// =============================================================== bucle de juego
function update(dt) {
  game.t += dt;
  game.stamp = performance.now();
  const prevT = game.t - dt;

  dfUsa(); labTick();
  if (!game.lobby && !game.inspect && game.mode !== 'hielo') modeTick(dt);
  synergyUpdate(dt);
  if (game.lobby) lobbyUpdate(dt);
  else if (game.inspect) { /* inspeccionando: sin oleadas */ }
  else if (game.mode === 'lab') { /* laboratorio: los enemigos los pones tú */ }
  else if (players.some(q => q.tstop > 0 && !q.dead)) { /* tiempo parado: no sale nada ni corre el reloj */ }
  else if (game.phase === 'fight') {
    game.eventT = (game.eventT === undefined ? 70 : game.eventT) - dt;
    if (game.eventT <= 0) { game.eventT = rand(80, 110); startEvent(); }
    game.phaseT -= dt;
    spawnTick(dt);
    game.itemT -= dt;
    if (game.itemT <= 0) { game.itemT = rand(15, 22); spawnItemNear(); }
    if (game.phaseT <= 0) { if (game.mode === 'horda') nextWave(); else startRest(REST_LEN); }   // en la horda no hay descansos
  } else if (game.phase === 'rest') {
    game.phaseT -= dt;
    if (game.phaseT <= 0) nextWave();
  }
  if (game.banner > 0) game.banner -= dt;
  if (!game.lobby && game.mode !== 'hielo') updatePortal(dt);
  if (game.flash > 0) game.flash -= dt;
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 30);
  if (game.beatFlash > 0) game.beatFlash -= dt;
  if (game.arena) game.arena.r += (game.arena.target - game.arena.r) * Math.min(1, dt * 2.5);

  // cada jugador: movimiento, ataque y habilidades
  for (const Q of players) withPlayer(Q, () => { if (game.mode === 'hielo' && dhPrePlayer(Q, dt)) return; updatePlayer(dt, prevT); if (game.mode === 'hielo') dhPostPlayer(Q); });   // en el Reino Helado el hielo es sólido (130-deshielo.js)
  // lo que han creado (temporizadores, balas, zonas, aliados...) actúa en nombre de quien lo creó
  for (const Q of players) withPlayer(Q, () => {
    for (const tm of timers) { if (tm.o !== Q || tm.done) continue; tm.t -= dt; if (tm.t <= 0) { tm.done = true; tm.fn(); } }
    updateOwnedBullets(dt, Q);
    updateOwnedZones(dt, Q);
    updateAllies(dt);
    updateMinions(dt);
  });
  timers = timers.filter(tm => !tm.done && players.includes(tm.o));
  rzBalas();
  for (const b of bullets) if (b.dead && b.shatter && !b.shattered) {   // la roca se rompe en pedazos que salen disparados
    b.shattered = true; withPlayer(players.includes(b.o) ? b.o : me, () => { for (let k = 0; k < b.shatter; k++) { const a = k * TAU / b.shatter + rand(-0.2, 0.2); bulletOut(b.x, b.y, a, rand(380, 520), b.dmg * 0.25, { life: 0.4, hitsLeft: 1, r: 7, color: '#78716c', knock: 10, style: 'rock', seed: k }); } });
    if (typeof t3Mio === 'function' && t3Mio(b.o || P)) rfx({ k: 't3rompe', x: b.x, y: b.y, life: 0.6 }); else burst(b.x, b.y, '#a8a29e', 14, 260, 4); game.shake = Math.max(game.shake, 6);
  }
  for (const b of bullets) if (b.dead && b.remate) { rfx({ k: b.remate, x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), R: b.r, sd: (b.x * 3 + b.y * 7) & 1023, life: 0.7 }); if (b.remate === 'zhlagrima') kfx({ k: 'zhcharco', x: b.x, y: b.y, R: b.r * 1.9, sd: (b.x * 3 + b.y * 7) & 255, life: 3.2 }); b.remate = 0; }   // proyectiles gigantes que se rompen a la vista (162-alardes.js)
  bullets = bullets.filter(b => !b.dead);
  zones = zones.filter(z => z.t < z.life);
  for (const z of zones) if (z.type === 'block' && z.hp <= 0 && z.t < z.life && z.world) { z.life = z.t; burst(z.x, z.y, z.mat ? '#9ca3af' : '#8b5a2b', 10, 180, 5); sfx('dig'); }
  blockList = zones.filter(z => z.type === 'block' && z.hp > 0);
  mapUpdate(dt);
  for (const a of allies) if (a.dead && a.clone && a.c && a.c.id === 'shinobi') zcPuf(a.x, a.y);   // el clon de sombra se deshace en humo
  allies = allies.filter(a => !a.dead);
  for (const a of allies) if (a.dummyAlly) { a.hp = Math.max(a.maxHp * 0.4, a.hp - 4 * dt); }
  minions = minions.filter(mn => !mn.dead);
  for (const w of walls) w.t += dt;
  walls = walls.filter(w => w.t < w.life);
  for (const m of markers) m.t += dt;
  markers = markers.filter(m => m.t < m.life);
  for (const gh of ghosts) gh.t += dt;
  ghosts = ghosts.filter(gh => gh.t < gh.life);
  // portales: cualquiera que entre sale por el otro
  for (const z of zones) if (z.type === 'portal' && z.to) {
    for (const u of alivePlayers()) if ((u.portalCd || 0) <= 0 && d2(u.x, u.y, z.x, z.y) < z.r * z.r) { u.x = z.to.x; u.y = z.to.y; u.portalCd = 1; rings.push({ x: z.to.x, y: z.to.y, r: 0, max: 50, t: 0, life: 0.3, color: '#e879f9' }); }
  }
  const warp = players.some(q => q.tstop > 0 && !q.dead) ? 0 : players.some(q => q.timeStop > 0 && !q.dead) ? 0.08 : players.some(q => (q.sande > 0 || q.chaosSlow > 0) && !q.dead) ? 0.2 : 1;   // Strange: casi parado   // tiempo parado / implante a cámara lenta
  updateHazards(dt * warp);

  // enemigos: cada uno va a por el jugador vivo más cercano (rodeando paredes con el mapa de rutas, 102-rutas.js)
  if (warp > 0) pfUpdate();
  if (warp > 0) for (const e of enemies) {   // con el tiempo parado los enemigos no hacen nada
    if (e.dead || e.dhc !== undefined || e.dhBoss) continue;   // los trozos de hielo no se mueven
    withPlayer(nearestPlayer(e.x, e.y) || me, () => enemyStep(e, dt * warp));
  }
  if (warp > 0) separate();
  if (players.length > 1) for (const e of enemies) { const h = e.hist || (e.hist = []); h.push([game.t, e.x, e.y]); while (h.length > 2 && game.t - h[0][0] > 0.3) h.shift(); }
  enemies = enemies.filter(e => !e.dead);

  // balas enemigas
  for (const b of ebullets) {
    if (b.dead) continue;
    if (b.home) {   // orbes que persiguen al jugador más cercano
      const Q = nearestPlayer(b.x, b.y);
      if (Q) { const sp = Math.hypot(b.vx, b.vy); let cur = Math.atan2(b.vy, b.vx); cur += clamp(angDiff(Math.atan2(Q.y - b.y, Q.x - b.x), cur), -b.home * dt, b.home * dt); b.vx = Math.cos(cur) * sp; b.vy = Math.sin(cur) * sp; }
    }
    b.x += b.vx * dt * warp; b.y += b.vy * dt * warp; b.life -= dt * warp;
    if (b.life <= 0 || b.x < -50 || b.y < -50 || b.x > WORLD.w + 50 || b.y > WORLD.h + 50) { b.dead = true; continue; }
    if (game.arena && d2(b.x, b.y, game.arena.x, game.arena.y) > (game.arena.r + 20) ** 2) { b.dead = true; continue; }
    let blocked = false;
    for (const w of walls) if (segDist(b.x, b.y, w).d < b.r + 8) { blocked = true; break; }
    if (ftOn()) blocked = blocked || solidAt(b.x, b.y); else for (const so of solids) if (d2(b.x, b.y, so.x, so.y) < so.solid * so.solid) { blocked = true; break; }
    if (!blocked && mapWalls.length && wallHit(b.x, b.y, b.r * 0.5)) blocked = true;
    if (!blocked) for (const Q of players) if (!Q.dead && Q.barrier > 0) { const bd = Math.hypot(b.x - Q.x, b.y - Q.y); if (bd < 85 && bd > 25 && Math.abs(angDiff(Math.atan2(b.y - Q.y, b.x - Q.x), Q.angle)) < 0.95) { blocked = true; Q.barrierHp -= b.dmg; } }
    if (!blocked) for (const z of blockList) if (Math.abs(b.x - z.x) < 20 + b.r && Math.abs(b.y - z.y) < 20 + b.r) { blocked = true; z.hp -= b.dmg; break; }
    if (!blocked) for (const z of zones) if (z.shell && z.hp > 0 && !b.fromIn && d2(b.x, b.y, z.x, z.y) < (z.r + b.r) ** 2) { blocked = true; z.hp -= b.dmg; break; }
    if (blocked) { b.dead = true; burst(b.x, b.y, '#a16207', 4, 100, 2); continue; }
    for (const Q of players) if (Q.spin > 0 && !Q.dead && SPIN_EL[Q.c.id] && d2(b.x, b.y, Q.x, Q.y) < 110 * 110) { b.dead = true; Q.spinAbs = Math.min(40, (Q.spinAbs || 0) + 1); burst(b.x, b.y, SPIN_EL[Q.c.id][1], 4, 90, 2); break; }   // el tornado del Spinjitzu se traga las balas
    if (b.dead) continue;
    for (const Q of players) {
      if (Q.dead || Q.submerged || Q.burrow || b.dead || d2(b.x, b.y, Q.x, Q.y) >= (Q.r + b.r) ** 2) continue;
      b.dead = true;
      if (capBlock(Q, b)) continue;
      if (Q.c.id === 'kaiju' && gzBackOnly(Q, b)) continue;   // Shin en 3.ª forma: solo le duelen los disparos por la espalda
      withPlayer(Q, () => { if (infActive()) { P.inf -= b.dmg * (P.sixEyes ? 0.2 : 0.4); P.infHit = 0.3; } else if (P.hurtCd <= 0 && !invulnerable()) { curAttacker = b.src || null; hurt(b.dmg); curAttacker = null; } });
      burst(b.x, b.y, b.color, 5, 120, 2);
    }
  }
  ebullets = ebullets.filter(b => !b.dead);

  // experiencia: va hacia el jugador que la atrae y cuenta para todos
  for (const g of gems) {
    if (!g.pull) for (const Q of players) if (!Q.dead && d2(g.x, g.y, Q.x, Q.y) < Q.magnet * Q.magnet) { g.pull = true; g.to = Q; break; }
    if (g.pull) {
      const Q = g.to && !g.to.dead ? g.to : (g.to = nearestPlayer(g.x, g.y));
      if (!Q) continue;
      const d = Math.sqrt(d2(g.x, g.y, Q.x, Q.y)) || 1;
      g.sp = (g.sp || 200) + 900 * dt;
      g.x += (Q.x - g.x) / d * g.sp * dt; g.y += (Q.y - g.y) / d * g.sp * dt;
      if (d < Q.r + 10) { g.dead = true; gainXp(g.v); asP(Q, () => sfx('gem')); }
    }
  }
  gems = gems.filter(g => !g.dead);

  // objetos: los recoge quien pasa por encima
  for (const it of items) {
    it.t += dt;
    if (it.t > it.life) { it.dead = true; continue; }
    for (const Q of players) {
      if (Q.dead || d2(it.x, it.y, Q.x, Q.y) >= (Q.r + 18) * (Q.r + 18)) continue;
      it.dead = true;
      const def = ITEMS[it.key];
      stats.items++;
      withPlayer(Q, () => {
        def.apply();
        addText(P.x, P.y - 48, def.name + ': ' + def.text, def.color, 17, true);
        burst(it.x, it.y, def.color, 14, 200, 3);
        sfx('pickup');
      });
      break;
    }
  }
  items = items.filter(i => !i.dead);

  updateEffects(dt);

  fusionTick(dt);
  for (const Q of players) if (!Q.dead && !Q.flight && Q._okx !== undefined && (Math.abs(Q.x - Q._okx) > 0.01 || Math.abs(Q.y - Q._oky) > 0.01)) pushOutSolids(Q, true);   // lo que lo ha movido después de andar (cubierta que se inclina, imanes, saltos cortos) tampoco lo mete en nada
  for (const Q of players) if (!Q.dead && Q.hp <= 0) playerDown(Q);
  if (game.mode === 'hielo') dhTick(dt);   // modo incremental del Reino Helado (130-deshielo.js)
  if (state === 'playing' && game.wantLevel && players.some(q => q.pendingUps > 0 && !q.dash)) openLevelUp();   // las mejoras se guardan: se abren con V
}
// un jugador: movimiento, ataque principal y habilidades
function updatePlayer(dt, prevT) {
  if (P.dead) {
    P.respawnT -= dt;
    updateCam(dt);
    if (P.respawnT <= 0) revivePlayer(P);
    return;
  }
  if (P._suelta) { P._suelta = false; releaseAbility(); }
  // movimiento
  let mx = 0, my = 0;
  const k = c => keys.has(c) || tappedKeys.has(c);
  if (k('KeyW') || k('ArrowUp')) my -= 1;
  if (k('KeyS') || k('ArrowDown')) my += 1;
  if (k('KeyA') || k('ArrowLeft')) mx -= 1;
  if (k('KeyD') || k('ArrowRight')) mx += 1;
  const tappedE = tappedKeys.has('KeyE');
  tappedKeys.clear();
  if (P === me && joy.on) { const jv = joyVec(); if (jv) { mx = jv.x; my = jv.y; } }   // joystick analógico
  if (P.c.id === 'rayo' && P.drive > 0) { P.drive -= dt; const mw = mouseWorld(), dx = mw.x - P.x, dy = mw.y - P.y, dd = Math.hypot(dx, dy); if (dd > 30) { mx = dx / dd; my = dy / dd; } }   // conduce hacia el ratón
  if (P.c.id === 'tron' && P.cycle > 0) { if (P.cycAng === undefined) P.cycAng = P.angle; P.cycAng += clamp(angDiff(P.angle, P.cycAng), -7 * dt, 7 * dt); mx = Math.cos(P.cycAng); my = Math.sin(P.cycAng); } else { P.cycAng = undefined; P.cycLast = null; }   // la moto de luz va sola hacia el ratón
  const len = Math.hypot(mx, my);
  if (len > 0) { mx /= len; my /= len; }
  P.moving = len > 0; P._mdx = mx; P._mdy = my;
  if (P.c.id === 'forjadora' && P.boost > 0 && !P.dash) {   // el coche avanza solo; giras con el ratón
    P.carAng += clamp(angDiff(P.angle, P.carAng), -3.5 * dt, 3.5 * dt);
    P.x = clamp(P.x + Math.cos(P.carAng) * 470 * dt, P.r, WORLD.w - P.r); P.y = clamp(P.y + Math.sin(P.carAng) * 470 * dt, P.r, WORLD.h - P.r);
  } else if ((P.c.id === 'aracnido' || P.c.id === 'capitan') && !P.dash && !P.rush && !P.zip && spiderMove(dt, mx, my)) {
    // el Arácnido se mueve con inercia
  } else if (!P.dash && !P.rush && !P.zip) {
    const sp = moveSpeed();
    P.x = clamp(P.x + mx * sp * dt, P.r, WORLD.w - P.r);
    P.y = clamp(P.y + my * sp * dt, P.r, WORLD.h - P.r);
  }
  if (game.arena) keepInArena(P, game.arena);
  if (!P.flight) pushOutSolids(P);
  mapInteract();
  if (tappedE) { if (game.lobby) { if (P === me) lobbyInteract(); } else toggleDoorNear(); }
  updateCam(dt);
  if (P.inp) { mouse.x = P.inp.aimX - cam.x; mouse.y = P.inp.aimY - cam.y; }
  else if (P.autoAim) { const tg = autoTarget(); if (tg) { mouse.x = tg.x - cam.x; mouse.y = tg.y - cam.y; } else { mouse.x = mouse.rx; mouse.y = mouse.ry; } }
  P.angle = Math.atan2(mouse.y + cam.y - P.y, mouse.x + cam.x - P.x);
  P.aimX = mouse.x + cam.x; P.aimY = mouse.y + cam.y;
  if (P.moving && !P.dash && P.c.id !== 'umbrarca') {     // polvo al caminar
    P.dustT = (P.dustT || 0) - dt;
    if (P.dustT <= 0) { P.dustT = 0.13; particles.push({ x: P.x + rand(-6, 6), y: P.y + P.r - 2, vx: -mx * 30 + rand(-15, 15), vy: rand(-20, -5), t: 0, life: 0.45, color: 'rgba(148,163,184,.5)', size: 7 }); }
  }

  P.fireCd -= dt; P.strumCd -= dt; P.hurtCd -= dt; P.hurtFlash -= dt;
  if (P.abCd > 0) { P.abCd -= dt; if (P.abCd <= 0) { P.abCd = 0; sfx('ready'); } }
  if (P.secCd > 0) { P.secCd -= dt; if (P.secCd <= 0) { P.secCd = 0; sfx('ready'); } }
  if (P.c.id === 'espina') silkToolsTick(dt);
  if (P.superForm > 0) { P.superForm -= dt; if (Math.random() < 0.7) particles.push({ x: P.x + rand(-14, 14), y: P.y + rand(-14, 14), vx: rand(-30, 30), vy: rand(-60, -10), t: 0, life: 0.5, color: Math.random() < 0.5 ? '#fde047' : '#fff', size: 4 }); }
  if (P.domCast > 0) P.domCast -= dt;
  if (P.evoAbCd > 0) P.evoAbCd -= dt; if (P.bDmg > 0) P.bDmg -= dt; if (P.bSpd > 0) P.bSpd -= dt; if (P.bRate > 0) P.bRate -= dt;
  P.recoil = Math.max(0, P.recoil - dt * 10);
  if (P.fury > 0) P.fury -= dt;
  if (P.shield > 0) P.shield -= dt;
  if (P.regen > 0 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + P.regen * dt);
  if (P.reloading) {
    P.reloadT -= dt;
    if (P.reloadT <= 0) { P.reloading = false; P.ammo = magSize(); sfx('reload'); }
  }
  // rastro de fuego de Centella
  if ((P.trail || (P.boost > 0 && P.c.id !== 'forjadora')) && (P.moving || P.dash)) {
    P.trailT -= dt;
    if (P.trailT <= 0 && zones.length < 140) { P.trailT = 0.07; zones.push({ type: 'trail', x: P.x, y: P.y, r: 24, t: 0, life: 1.4, tick: 0, dps: P.trail ? 35 : 20 }); }
  }

  // ataque principal
  const kd = P.c.kind;
  if (kd === 'strum') {
    const bl = beatLen();
    const crossed = Math.floor(game.t / bl) !== Math.floor(prevT / bl);
    const beatN = Math.floor(game.t / bl);
    if (crossed) { sfx('kick'); sfx('bass', beatN); game.beatFlash = 0.12; if (ultBuff('concert')) concertWave(); }
    else if (Math.floor(game.t / (bl / 2)) !== Math.floor(prevT / (bl / 2))) sfx('hat');
    // un clic un poco ANTES del pulso se guarda y suena justo en el pulso, junto al bombo
    if (crossed && P.queuedStrum) { strum(P.queuedStrum); P.queuedStrum = null; }
    else if (mouse.strumTap) {
      mouse.strumTap = false;
      if (P.strumCd <= 0 && !P.queuedStrum) {
        const q = timingQuality(mouse.tapTime), ph = ((mouse.tapTime % bl) + bl) % bl;
        if (q !== 'miss' && ph > bl / 2) P.queuedStrum = q; else strum(q);
      }
    } else if (mouse.down && crossed && P.strumCd <= 0) strum('auto');
  } else if ((mouse.down || mouse.tap > 0) && !P.windup && !P.kiCharge && !P.flight && !P.submerged && !P.slotSpin) {
    const axs = AIX[P.c.id] && !skOf(P) && AIX[P.c.id].shoot;   // ataque propio de los personajes de AIX (96-ias.js)
    const ok = P.c.charge ? false : axs ? AIX[P.c.id].shoot() : P.c.id === 'mercenario' && P.mode === 'katanas' ? meleeSwing() : kd === 'gun' ? shootGun() : kd === 'orb' ? castOrbs() : kd === 'boomer' ? throwBoomer() : kd === 'spin' ? spinDash() : meleeSwing();
    if (ok) { Fulgor.cast(P,3); mouse.tap = 0; }
  }
  mouse.tap = Math.max(0, mouse.tap - dt);
  if (P.c.charge && !P.windup) {    // runa cargada: mantener para cargar, soltar (o llegar al máximo) para lanzar
    if (mouse.down) { P.chargeT = Math.min(1, P.chargeT + dt); if (P.chargeT >= 1) fireCharged(); }
    else if (P.chargeT > 0.12) fireCharged();
    else P.chargeT = 0;
  }

  updateAbilities(dt);
  if (P.portalCd > 0) P.portalCd -= dt;
  updateCharExtras(dt);
}
function presaDe(b) {   // a quién persigue una bala: el que antes puede alcanzar. Uno que quede dentro de la curva que la bala es capaz de cerrar no vale: daría vueltas a su alrededor sin tocarlo
  const a = Math.atan2(b.vy, b.vx), R = b.sp / Math.max(0.5, b.homing), sn = Math.sin(a), cs = Math.cos(a); let best = null, bd = 1e9;
  for (const e of enemies) {
    if (e.dead || e.charm > 0 || b.hit.includes(e)) continue; const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy); if (d > 650) continue;
    const f = dx * cs + dy * sn, l = Math.abs(dy * cs - dx * sn), giro = Math.abs(Math.atan2(l, f)), dentro = Math.hypot(f, l - R) < R - e.r - b.r * 0.6; const p = d + giro * R * 0.9 + (dentro ? 700 : 0); if (p < bd) { bd = p; best = e; }
  }
  return best;
}
function updateOwnedBullets(dt, Q) {
  // balas del jugador
  for (const b of bullets) {
    if (b.o !== Q || b.dead) continue;
    if (b.homing) {
      if (!b.target || b.target.dead || b.hit.includes(b.target)) b.target = presaDe(b);
      else if (b.target.x !== undefined && !b.busca && (b.buT = (b.buT || 0) + dt) > 0.22) { b.buT = 0; const e = presaDe(b); if (e) b.target = e; }
      if (b.target) {
        let cur = Math.atan2(b.vy, b.vx);
        const want = Math.atan2(b.target.y - b.y, b.target.x - b.x);
        cur += clamp(angDiff(want, cur), -b.homing * dt, b.homing * dt);
        b.vx = Math.cos(cur) * b.sp; b.vy = Math.sin(cur) * b.sp;
      }
      if (Math.random() < 0.5) particles.push({ x: b.x, y: b.y, vx: rand(-20, 20), vy: rand(-20, 20), t: 0, life: 0.3, color: b.color, size: 3 });
    }
    if (b.boomer) {
      if (b.style === 'pshield' && P.healShield) for (const Q of players) if (Q !== P && !Q.dead && !(b._cu || (b._cu = [])).includes(Q) && d2(Q.x, Q.y, b.x, b.y) < (Q.r + b.r + 8) ** 2) { b._cu.push(Q); asP(Q, () => heal(6)); addText(Q.x, Q.y - 44, '+6', '#f9a8d4', 15, true, 0.8); gmCatch(Q); }   // legendaria de Steven: el escudo cura al compañero que toca
      if (!b.ret) { b.dist += b.sp * dt; if (b.dist >= b.range) { b.ret = true; b.hit = []; if (P.spearTraps && b.style === 'spear') zones.push({ type: 'spikes', x: b.x, y: b.y, r: 60, t: 0, life: 3, tick: 0, dps: 30 * P.trapMult }); } }
      else {
        const dx = P.x - b.x, dy = P.y - b.y, d = Math.hypot(dx, dy) || 1, s = b.sp * 1.15;
        b.vx = dx / d * s; b.vy = dy / d * s;
        if (d < P.r + 14) { if (b.style === 'pshield') gmCatch(P); if (b.style === 'cshield') cqCatch(P); b.dead = true; continue; }
      }
    }
    b.rot += dt * (b.style === 'boomerang' ? 20 : b.style === 'knife' ? 14 : b.style === 'spike' ? 9 : b.style === 'card' ? 16 : b.style === 'saberthrow' ? 22 : 0);
    if (b.za) {   // cuchillos lanzados con el tiempo parado: avanzan un poco y se quedan quietos en el aire hasta que el tiempo vuelve
      b.zt = (b.zt || 0) + dt;
      if (b.zt > 0.14 && players.some(q => q.tstop > 0 && !q.dead)) continue;
      if (!b.zaGo) { b.zaGo = true; b.life = Math.max(b.life, 0.9); }
    }
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.bounce && !mapWalls.length && !solids.length) {   // sin paredes: rebota en los bordes de la pantalla
      if (b.x < cam.x + b.r && b.vx < 0 || b.x > cam.x + VW - b.r && b.vx > 0) { b.vx = -b.vx; b.hit = []; }
      if (b.y < cam.y + b.r && b.vy < 0 || b.y > cam.y + VH - b.r && b.vy > 0) { b.vy = -b.vy; b.hit = []; }
    }
    if (b.paint && P.paintTrail) { b.trailT = (b.trailT || 0) - dt; if (b.trailT <= 0) { b.trailT = 0.06; paintSplat(b.x, b.y, rand(16, 22)); } }
    if (blockList.length) { let hitB = null; for (const z of blockList) if (z.world && Math.abs(b.x - z.x) < 20 + b.r * 0.5 && Math.abs(b.y - z.y) < 20 + b.r * 0.5) { hitB = z; break; }
      if (hitB) { hitB.hp -= b.dmg; if (P.c.id === 'minero' && hitB.hp <= 0 && !hitB.mined) { hitB.mined = true; P.blocks = Math.min(P.blockMax || 64, (P.blocks || 0) + 1); } if (!b.boomer) { b.dead = true; burst(b.x, b.y, '#8b5a2b', 3, 100, 2); continue; } } }
    if ((mapWalls.length && wallHit(b.x, b.y, b.r * 0.4)) || solidAt(b.x, b.y)) {
      if (b.bounce) {   // rebota en paredes y obstáculos: mira por qué lado ha chocado
        const px = b.x - b.vx * dt, py = b.y - b.vy * dt, hx = obstacleAt(b.x, py), hy = obstacleAt(px, b.y);
        if (hx || !hy) b.vx = -b.vx; if (hy || !hx) b.vy = -b.vy; b.x = px; b.y = py; b.hit = [];
      } else if (b.boomer) { if (!b.ret) { b.ret = true; b.hit = []; } }
      else if (!b.bounce) { b.dead = true; if (!balaMuere(b)) burst(b.x, b.y, b.color, 3, 100, 2); if (b.endBoom) { zrRompe(b); bolaChoca(b); } if (b.paint) paintSplat(b.x - b.vx * 0.03, b.y - b.vy * 0.03, rand(22, 30)); continue; }
    }
    if (b.life <= 0) { b.dead = true; balaMuere(b); if (b.endBoom) explosionAt(b.x, b.y, b.endBoom.dmg * P.wDmg, b.endBoom.r, b.style === 'hadou' ? b.color : '#c4b5fd'); if (b.paint) paintSplat(b.x, b.y, rand(24, 34)); continue; }
    if (b.x < 0 || b.y < 0 || b.x > WORLD.w || b.y > WORLD.h) {
      if (b.boomer && !b.ret) { b.ret = true; b.hit = []; b.x = clamp(b.x, 0, WORLD.w); b.y = clamp(b.y, 0, WORLD.h); }
      else if (!b.boomer) { b.dead = true; continue; }
    }
    for (const e of enemies) {
      if (e.dead || e.ghostly || e.charm > 0 || b.hit.includes(e)) continue;
      const rr = e.r + b.r, ep = ePast(e);
      if (Math.abs(b.x - ep.x) < rr && d2(b.x, b.y, ep.x, b.y < ep.y ? Math.max(b.y, ep.y - eAlza(e)) : ep.y) < rr * rr) {
        b.hit.push(e);
        let dmg = b.dmg;
        if (b.pb && d2(P.x, P.y, e.x, e.y) < 160 * 160) dmg *= 1 + P.pointBlank;
        onHit(e, dmg, b.vx / b.sp, b.vy / b.sp, b.knock, (b.burn || b.poison || b.slow || b.sprout || b.boom || b.iceStun || b.pull || b.frost || b.saltStun || b.gbub) ? b : null); if (b.style === 'orb') t3Impacto(b, e);
        burst(b.x, b.y, b.style === 'ink' ? '#111' : b.color, 2, 120, 2);
        if (b.mk) mkMissileHit(b, e);
        if (b.style === 'fist' && P.c.id === 'escudera') brWhipHit(b, e);
        if (b.style === 'note' && P.c.id === 'ritmo') luHit(b, e);
        if (b.style === 'air' && P.c.id === 'prodigio') dkAirHit(b, e);
        if (b.style === 'cut' && P.c.id === 'boxeador') bxCutHit(b, e);
        if (b.style === 'fist' && P.c.id === 'forjadora') glFistHit(b, e);
        if (P.c.id === 'forjadora') { if (b.style === 'missile') glMissileHit(b, e); else if (b.style === 'ki') glBallHit(b, e); else if (b.style === 'plasma') glBoltHit(b, e); }
        if (b.style === 'salt' && P.c.id === 'embaucador') rgSaltHit(b, e);
        if (b.style === 'tracer' && P.c.id === 'peacemaker') pmBulletHit(b, e);
        if (b.style === 'tracer' && P.c.id === 'escopetera') gpPlomo(b, e);
        if (b.style === 'ki' && P.c.id === 'vegeta') vgKiHit(b, e);
        if (P.c.id === 'omni') omBulletHit(b, e);
        if (b.style === 'tnail' && P.c.id === 'tusk') tkNailHit(b, e);
        if (b.style === 'swordbeam' && P.c.id === 'enten') etBeamHit(b, e);
        if ((b.style === 'optic' || b.style === 'laser') && P.c.id === 'visor') vsHit(b, e);
        if (b.style === 'spear' && P.c.id === 'espina') esHit(b, e);
        if (b.style === 'ink' && P.c.id === 'tinta') tnHit(b, e);
        if (b.style === 'boomerang' && P.c.id === 'sombra') sbHit(b, e);
        if (b.style === 'fist' && P.c.id === 'mapache') mpFistHit(b, e);
        if (b.style === 'gfire' && P.c.id === 'lich') lcFireHit(b, e);
        if (b.style === 'bottle' && P.c.id === 'gunter') guBottleHit(b, e);
        if (b.style === 'arm' && P.c.id === 'perrito') jkGrab(b, e);
        if (b.style === 'lesson' && P.c.id === 'duo') dyHit(b, e);
        if (b.style === 'goo' && P.c.id === 'cientifico') ckGooHit(b, e);
        if (AIB[b.style]) AIB[b.style].hit(b, e);   // IA nuevas
        if (b.style === 'spark' && P.c.id === 'claude') clHit(b, e);
        if (b.style === 'plasma' && P.c.id === 'chatgpt') gtHit(b, e);
        if (b.style === 'ice' && P.c.id === 'zane') znHit(b, e);
        if (b.style === 'knife' && P.c.id === 'dio') diKnifeHit(b, e);
        if (b.style === 'airshot') drAirHit(b, e);
        if (b.style === 'knife' && P.c.id === 'chef') cfKnifeHit(b, e);
        if (b.style === 'pshield') gmShieldHit(b, e);
        if (b.style === 'sprout') jdHit(b, e);
        if (b.style === 'rune') hcHit(b, e);
        if (b.style === 'agbolt') agBoltHit(b, e);
        if (b.style === 'syringe') mdSyrHit(b, e);
        if (b.style === 'mmshot') mmShotHit(b, e);
        if (b.style === 'rock' && (P.c.id === 'verde' || P.c.id === 'golem')) hkRockHit(b, e);
        if (b.style === 'sawblade') msBladeHit(b, e);
        if (b.style === 'chsoul') chSoulHit(b, e);
        if (b.style === 'cshield') cqShieldHit(b, e);
        if (b.style === 'wbshot') wbShotHit(b, e);
        if (b.style === 'missile' && P.c.id === 'cientifico') ckRocketHit(b, e);
        if (b.spinHit && !e.dead) { stun(e, 0.35 * (P.spinStun || 1) * (synHas(P, 'rotacion') ? 1.6 : 1)); e.slow = Math.max(e.slow || 0, 1); }
        if (P.c.id === 'sombra' && b.boomer && synHas(P, 'liga') && !e.dead) stun(e, 0.4);
        if (b.tusk >= 2 && !b.holed) { b.holed = true; spawnHole(e.x, e.y, b.tusk); }
        b.hitsLeft--;
        if (b.boomer && !b.ret && b.bounces > 0) {   // escudo del Capitán América y disco de Tron: salta de enemigo en enemigo antes de volver a la mano
          const nx = nearestEnemy(b.x, b.y, 320, b.hit);
          if (nx) { b.bounces--; const a = Math.atan2(nx.y - b.y, nx.x - b.x); b.vx = Math.cos(a) * b.sp; b.vy = Math.sin(a) * b.sp; b.dist = Math.min(b.dist, b.range - Math.hypot(nx.x - b.x, nx.y - b.y) - 30); b.target = nx; if (b.style === 'tdisc') rkSparks(e.x, e.y, 6, 300, '120,240,255', a, 0.9); break; }
        }
        if (b.hitsLeft <= 0 && b.ric > 0) {   // rebota hacia otro enemigo
          const nx = nearestEnemy(b.x, b.y, 380, b.hit);
          if (nx) { b.ric--; b.hitsLeft = 1; const a = Math.atan2(nx.y - b.y, nx.x - b.x); b.vx = Math.cos(a) * b.sp; b.vy = Math.sin(a) * b.sp; b.rot = a; b.life = Math.max(b.life, 0.6); continue; }
        }
        if (b.hitsLeft <= 0) { b.dead = true; if (b.paint) paintSplat(e.x, e.y, rand(22, 30)); break; }
        if (b.homing) b.target = null;
      }
    }
  }
}
function updateOwnedZones(dt, Q) {
  // zonas (humo, pinchos, radiación, tornado, tinta, fuego)
  for (const z of zones) {
    if (z.o !== Q) continue;
    z.t += dt;
    if (z.shell && z.hp <= 0 && z.t < z.life) {   // se rompe
      z.life = z.t + 0.01;
      rings.push({ x: z.x, y: z.y, r: 0, max: z.r * 1.2, t: 0, life: 0.5, color: z.type === 'domain' ? (z.kind === 'shrine' ? '#ef4444' : '#93c5fd') : '#86efac' });
      for (let k = 0; k < 30; k++) { const a = Math.random() * TAU; particles.push({ x: z.x + Math.cos(a) * z.r, y: z.y + Math.sin(a) * z.r, vx: Math.cos(a) * rand(60, 200), vy: Math.sin(a) * rand(60, 200), t: 0, life: 0.7, color: z.type === 'domain' ? '#e0e7ff' : '#bbf7d0', size: 5 }); }
      addText(z.x, z.y - z.r * 0.5, z.type === 'domain' ? '¡Dominio roto!' : '¡Burbuja rota!', '#fca5a5', 18, true, 1.2);
      for (const e of enemies) if (e.inShell === z.sid) e.inShell = 0;
      sfx('boom');
    }
    if (z.type === 'domain') {   // se infla como una pelota y, cuando está cerrado, atrapa a los de dentro
      if (z.t < DOMAIN_GROW) { const f = z.t / DOMAIN_GROW, e2 = 1 + 1.15 * Math.pow(f - 1, 3) + 0.15 * Math.pow(f - 1, 2); z.r = Math.max(1, z.R * e2); }
      else { z.r = z.R; if (!z.sealed) { z.sealed = true; if (!z.ins) z.ins = new Set(players.filter(Q => !Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.R * z.R)); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.R - e.r) ** 2) e.inShell = z.sid; game.shake = Math.max(game.shake, 10); sfx('boom'); } }
      if (z.sealed && z.hp > 0) {   // cerrado: nadie entra ni sale hasta que acabe
        for (const Q of players) { if (Q.dead) continue; const dx = Q.x - z.x, dy = Q.y - z.y, d = Math.hypot(dx, dy) || 1, inn = z.ins.has(Q);
          if (inn && d > z.r - Q.r) { Q.x = z.x + dx / d * (z.r - Q.r); Q.y = z.y + dy / d * (z.r - Q.r); } else if (!inn && d < z.r + Q.r) { Q.x = z.x + dx / d * (z.r + Q.r); Q.y = z.y + dy / d * (z.r + Q.r); } }
        for (const e of enemies) { if (e.dead || e.inShell === z.sid) continue; const dx = e.x - z.x, dy = e.y - z.y, d = Math.hypot(dx, dy) || 1; if (d < z.r + e.r) { e.x = z.x + dx / d * (z.r + e.r); e.y = z.y + dy / d * (z.r + e.r); } }
      }
    }
    if (z.type === 'domain' && z.hp > 0 && z.sealed) {   // dentro del dominio, golpe seguro
      z.dTick = (z.dTick || 0) - dt;
      if (z.dTick <= 0) {
        z.dTick = 0.25;
        for (const e of enemies) {
          if (e.dead || d2(e.x, e.y, z.x, z.y) > (z.r - 4) ** 2) continue;
          if (z.kind === 'void') { stun(e, 0.4); damageEnemy(e, 45 * 0.25 * P.wDmg); }
          else if (z.kind === 'frames') { e.slow = Math.max(e.slow || 0, 0.5); damageEnemy(e, 45 * 0.25 * P.wDmg); z.frT = (z.frT || 0); }
          else damageEnemy(e, 80 * 0.25 * P.wDmg);
        }
      }
      if (z.kind === 'frames') { z.frT = (z.frT || 1) - dt; if (z.frT <= 0) { z.frT = 1; for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, z.x, z.y) < z.r * z.r) { e.frameT = 0.5; stun(e, 0.5); } } }
      if (z.kind === 'shrine' && Math.random() < dt * 30) { const a = Math.random() * TAU, rr = Math.sqrt(Math.random()) * z.r * 0.9; slashes.push({ x: z.x + Math.cos(a) * rr, y: z.y + Math.sin(a) * rr, ang: Math.random() * TAU, arc: 1.2, range: rand(40, 90), t: 0, life: 0.25, style: 'cursed', flip: Math.random() < 0.5 ? 1 : -1 }); }
    }
    if ((z.type === 'worm' || z.type === 'laser') && z.t >= z.warn) {   // gusano de arena / superláser
      const cs = Math.cos(z.ang), sn = Math.sin(z.ang);
      let ax, ay, bx, by, W;
      if (z.type === 'worm') { const hd = Math.min(z.len, (z.t - z.warn) * 900); ax = z.x + cs * hd; ay = z.y + sn * hd; bx = z.x + cs * Math.max(0, hd - 700); by = z.y + sn * Math.max(0, hd - 700); W = 85; game.shake = Math.max(game.shake, 3); }
      else { ax = z.x; ay = z.y; bx = z.x + cs * z.len; by = z.y + sn * z.len; W = 70; }
      z.hitP = z.hitP || new Set(); z.hitE = z.hitE || new Set();
      for (const Q of players) { if (Q.dead || z.hitP.has(Q)) continue; const sd = segDist(Q.x, Q.y, { x1: ax, y1: ay, x2: bx, y2: by }); if (sd.d < W + Q.r) { z.hitP.add(Q); withPlayer(Q, () => { if (!invulnerable()) { P.hurtCd = 0; hurt(z.type === 'worm' ? 35 : 40); } }); } }
      for (const e of enemies) { if (e.dead || (z.type === 'worm' && z.hitE.has(e))) continue; const sd = segDist(e.x, e.y, { x1: ax, y1: ay, x2: bx, y2: by }); if (sd.d < W + e.r) { if (z.type === 'worm') { z.hitE.add(e); damageEnemy(e, e.type === 'jefe' ? 300 : 500, true); } else damageEnemy(e, 400 * dt, true); } }
    }
    if (z.type === 'wormbite') {
      { const tq = players.find(q => q.idx === z.tqi); if (z.t < z.delay && tq && !tq.dead) { z.x = tq.x; z.y = tq.y; } }   // hasta que empieza, sigue a su objetivo
      const tt = z.t - z.delay;
      if (tt > 0 && tt < z.warn && Math.random() < 0.6) particles.push({ x: z.x + rand(-z.r, z.r), y: z.y + rand(-z.r, z.r), vx: rand(-30, 30), vy: -rand(20, 80), t: 0, life: 0.4, color: '#d6b37a', size: 4 });
      if (!z.bit && tt >= z.warn) {
        z.bit = true; game.shake = Math.max(game.shake, 16); sfx('boom');
        for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < (z.r + Q.r) ** 2) withPlayer(Q, () => { if (!invulnerable()) { hurt(25 + game.wave * 2); addText(P.x, P.y - 40, '¡Mordisco!', '#fca5a5', 16, true, 0.8); } });
        for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { e._sinCuerpo = 1; killEnemy(e); }   // se los traga
        for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, sp = rand(150, 500); particles.push({ x: z.x, y: z.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: rand(0.5, 1), color: k % 2 ? '#d6b37a' : '#a16207', size: rand(4, 9) }); }
      }
    }
    if (z.type === 'blaster' && z.t >= z.charge) {   // calaveras: rayo
      z.tick -= dt;
      if (z.tick <= 0) { z.tick = 0.1; beamDamage(z.x, z.y, z.ang, 1000, 64, 170 * 0.1 * P.wDmg, true); }
      if (!z.fired) { z.fired = true; game.shake = Math.max(game.shake, 8); sfx('beam', z.life - z.charge); }
    }
    if (z.type === 'mallow' && !z.hit && z.t >= 0.9) { z.hit = true; explosionAt(z.x, z.y, z.dmg, z.r, '#f8fafc'); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { e.slow = Math.max(e.slow || 0, 3); } for (let k = 0; k < 30; k++) { const a = Math.random() * TAU, sp = rand(150, 420); particles.push({ x: z.x, y: z.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: rand(0.5, 1), color: k % 3 ? '#f8fafc' : '#fde68a', size: rand(5, 10) }); } game.shake = Math.max(game.shake, 18); sfx('boom'); }
    if (z.type === 'ibomb' && !z.boomed && z.t >= z.life - 0.03) { z.boomed = true; explosionAt(z.x, z.y, 110 * P.wDmg, 130, '#f97316'); game.shake = Math.max(game.shake, 8); }
    if (z.type === 'mfoot' && !z.hit && z.t >= z.delay + 0.6) { z.hit = true; hkCrater(z.x, z.y, z.r * 0.78, 3); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { damageEnemy(e, 260 * P.wDmg); stun(e, 1); } rings.push({ x: z.x, y: z.y, r: 0, max: z.r + 40, t: 0, life: 0.4, color: '#e7c3a0' }); burst(z.x, z.y, '#a16207', 20, 300, 5); game.shake = Math.max(game.shake, 14); sfx('boom'); }
    if (z.type === 'fdom') {   // dominio: los enemigos dentro van a 24 fotogramas
      z.tick -= dt; const fr = z.tick <= 0; if (fr) z.tick = 1; z.dT = (z.dT || 0) - dt; const hitNow = z.dT <= 0; if (hitNow) z.dT = 0.25;
      for (const e of enemies) { if (e.dead || d2(e.x, e.y, z.x, z.y) > (z.r + e.r) ** 2) continue; e.slow = Math.max(e.slow || 0, 0.4); if (hitNow) damageEnemy(e, 45 * 0.25 * P.wDmg * (e.stun > 0 ? 0.4 : 1)); if (fr && e.type !== 'jefe') { e.frameT = 0.5; stun(e, 0.5); } }
    }
    if (z.type === 'ragestorm') rageStormUpdate(z, dt);   // ulti del Rey Hielo
    if (z.type === 'evoz') {   // zona de una evolución: daña (y frena o inmoviliza) a los que están dentro
      if (z.follow) { z.x = P.x; z.y = P.y; }
      z.tick -= dt;
      if (z.tick <= 0) { z.tick = 0.25; if (z.fx === 'amp' && z.t > 0.9 && (z.golpe = (z.golpe | 0) + 1) % 2) sfx('ampgo'); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { if (z.dps > 0) damageEnemy(e, z.dps * 0.25); if (z.slow >= 2) stun(e, 0.3); else if (z.slow > 0) e.slow = Math.max(e.slow || 0, z.slow); } }
    }
    if (z.type === 'thole') {   // agujero de Tusk: se arrastra por el suelo hasta un enemigo y lo perfora
      if (!z.tgt || z.tgt.dead) z.tgt = nearestEnemy(z.x, z.y, 500);
      if (z.tgt) { const dx = z.tgt.x - z.x, dy = z.tgt.y - z.y, d = Math.hypot(dx, dy) || 1; z.x += dx / d * Math.min(d, z.sp * dt); z.y += dy / d * Math.min(d, z.sp * dt); }
      z.tick -= dt;
      if (z.tick <= 0) { z.tick = 0.2; for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { damageEnemy(e, z.dmgH); e.slow = Math.max(e.slow || 0, 0.4); } }
    }
    if (z.type === 'pball') {   // bola de plasma: atrapa al primer enemigo y explota
      if (!z.cap) {
        z.x += z.vx * dt; z.y += z.vy * dt;
        for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { z.cap = e; z.vx = z.vy = 0; z.capT = 0; z.life = z.t + 0.9; break; }
        if (!z.boomed && (z.t >= z.life - 0.03 || (mapWalls.length && wallHit(z.x, z.y, 4)))) { z.boomed = true; z.life = z.t; explosionAt(z.x, z.y, 180 * P.wDmg, 150, '#4ade80'); }
      } else {
        const e = z.cap; if (!e.dead) { e.x += (z.x - e.x) * Math.min(1, dt * 10); e.y += (z.y - e.y) * Math.min(1, dt * 10); stun(e, 0.3); }
        if (!z.boomed && z.t >= z.life - 0.03) { z.boomed = true; explosionAt(z.x, z.y, 260 * P.wDmg, 170, '#4ade80'); game.shake = Math.max(game.shake, 12); }
      }
    }
    if (z.type === 'anvil' && !z.hitDone && z.t >= 0.55) {   // yunque que cae
      z.hitDone = true;
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { damageEnemy(e, 130 * P.wDmg); stun(e, 1.5); }
      burst(z.x, z.y, '#a8a29e', 12, 200, 4); game.shake = Math.max(game.shake, 8); sfx('punch');
    }
    if (z.type === 'gtrap' && z.t > 0.6) {   // trampa abierta: atrae y se traga a los fantasmas y a los muy heridos
      if (!z.opened) { z.opened = true; sfx('magic'); }
      for (const e of enemies) {
        if (e.dead || e.type === 'jefe' || e.dummy) continue;
        const dx = z.x - e.x, dy = z.y - e.y, d = Math.hypot(dx, dy) || 1;
        if (d > z.r + e.r) continue;
        e.x += dx / d * 260 * dt; e.y += dy / d * 260 * dt; stun(e, 0.2);
        if (d < 30 && (e.type === 'fantasma' || e.hp < e.maxHp * 0.35)) {
          e._sinCuerpo = 1; killEnemy(e); P.hp = Math.min(P.maxHp, P.hp + 5);
          for (let k = 0; k < 10; k++) particles.push({ x: e.x, y: e.y, vx: dx / d * 200 + rand(-60, 60), vy: dy / d * 200 + rand(-60, 60), t: 0, life: 0.4, color: Math.random() < 0.5 ? '#a5f3fc' : '#f0abfc', size: 4 });
          addText(z.x, z.y - 30, '¡Atrapado!', '#a5f3fc', 14, true, 0.7);
        }
      }
      z.gt = (z.gt || 0) - dt; if (z.gt <= 0) { z.gt = 0.25; for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r * 0.6) ** 2) damageEnemy(e, 20 * 0.25 * P.wDmg); }
    }
    if (z.type === 'tnt' && !z.boomed && z.t >= z.life - 0.03) { z.boomed = true; explosionAt(z.x, z.y, 110 * P.wDmg * (z.pow || 1), 120 * (0.7 + 0.3 * (z.pow || 1)), '#f97316'); if (!z.count) mnBoom(z); game.shake = Math.max(game.shake, 10); sfx('boom'); }
    if (z.type === 'block' && z.hp <= 0 && z.t < z.life) {
      z.life = z.t; mnBlockBreak(z);
      sfx('dig');
    }
    if (z.type === 'blue') {   // azul: atrae a todos hacia el centro y al final implosiona
      for (const e of enemies) { if (e.dead || e.type === 'jefe') continue; const dx = z.x - e.x, dy = z.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 280 && d > 8) { e.x += dx / d * 300 * dt; e.y += dy / d * 300 * dt; } }
      z.bt = (z.bt || 0) - dt; if (z.bt <= 0) { z.bt = 0.25; for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < 90 * 90) damageEnemy(e, 35 * 0.25 * P.wDmg); }
      if (!z.boomed && z.t >= z.life - 0.05) { z.boomed = true; explosionAt(z.x, z.y, 90 * P.wDmg, 130, '#60a5fa'); }
    }
    if (z.type === 'rift') {   // portal verde: los enemigos que lo tocan salen lejísimos (el grande se los traga)
      for (const e of enemies) {
        if (e.dead) continue;
        const dx = z.x - e.x, dy = z.y - e.y, d = Math.hypot(dx, dy) || 1;
        if (z.pull && d < z.pull && e.type !== 'jefe') { e.x += dx / d * 260 * dt; e.y += dy / d * 260 * dt; }
        if (d < z.r + e.r) {
          if (z.big) { z.tickE = (z.tickE || 0); if (Math.random() < dt * 4) damageEnemy(e, 80 * 0.25 * P.wDmg * 2); }
          else if (e.type !== 'jefe') {
            const a = Math.random() * TAU, live = alivePlayers(), Q = live.length ? live[0] : P, ox = e.x, oy = e.y;
            e.x = clamp(Q.x + Math.cos(a) * 1300, 40, WORLD.w - 40); e.y = clamp(Q.y + Math.sin(a) * 1300, 40, WORLD.h - 40);
            damageEnemy(e, 25 * P.wDmg); ckWarp(z, ox, oy, e);
          }
        }
      }
    }
    if (z.type === 'hellgate' && z.left > 0) {
      z.spawnT -= dt;
      if (z.spawnT <= 0) { z.spawnT = 0.6; z.left--; spawnImp(z.x + rand(-20, 20), z.y + rand(-20, 20)); }
    }
    if (z.type === 'scorch' && Math.random() < dt * 14 * Math.max(0, 1 - z.t / z.life)) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * z.r * 0.9; particles.push({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r * 0.75, vx: rand(-10, 10), vy: rand(-70, -30), t: 0, life: rand(0.5, 1), color: Math.random() < 0.6 ? '#f97316' : '#fde047', size: rand(2, 4) }); }
    if (z.follow) { z.x = P.x; z.y = P.y; }
    if (z.vx) { z.x += z.vx * dt; z.y += z.vy * dt; }
    if (z.type === 'tornado') {
      for (const e of enemies) {
        if (e.dead || e.type === 'jefe') continue;
        const dx = z.x - e.x, dy = z.y - e.y, d = Math.hypot(dx, dy) || 1;
        if (d < z.r * 1.8 && d > 20) { e.x += dx / d * 150 * dt + (-dy / d) * 120 * dt; e.y += dy / d * 150 * dt + (dx / d) * 120 * dt; }
      }
    }
    z.tick -= dt;
    if (z.tick <= 0) {
      z.tick = 0.25;
      for (const e of enemies) {
        if (e.dead || d2(e.x, e.y, z.x, z.y) > (z.r + e.r) ** 2) continue;
        if (z.type === 'bubble' || z.type === 'scorch' || z.type === 'hellgate' || z.type === 'rift' || z.type === 'domain' || z.type === 'blue') continue;
        if (z.type === 'paint') { e.slow = Math.max(e.slow, 0.5); if (P.paintDps) damageEnemy(e, P.paintDps * 0.25); continue; }
        if (z.type === 'ice') { e.slow = Math.max(e.slow, 0.6); continue; }
        if (z.type === 'portal') continue;
        if (z.type !== 'smoke' && z.type !== 'net' && !(z.dps > 0)) continue;   // zonas sin daño (bloques, puntos, TNT...)
        if (z.type === 'smoke' || z.type === 'net') stun(e, 0.4);
        else {
          damageEnemy(e, z.dps * 0.25);
          if (z.type === 'spikes' || z.type === 'ink') e.slow = Math.max(e.slow, 0.6);
          if (z.type === 'rad') applyDot(e, 15, 3, '#a3e635');
        }
      }
      if (z.type === 'smoke' || z.type === 'ink') for (const b of ebullets) if (d2(b.x, b.y, z.x, z.y) < z.r * z.r) b.dead = true;
    }
  }
}
// un enemigo: P es el jugador al que persigue
function enemyStep(e, dt) {
  curEnemyStep = e;
  e.flash -= dt; e.wob += dt * 8;
  if (e.haste > 0) e.haste -= dt;
  if (!e.dummy && !(e.stun > 0) && !(e.frozen > 0) && !(e.scared > 0)) {   // comportamientos de los enemigos especiales
    const ty = e.type, T = nearestPlayer(e.x, e.y);
    if (ty === 'blindado') { e.gT = (e.gT === undefined ? rand(1, 3) : e.gT) - dt; if (e.gT <= 0) { if (e.guard > 0) { e.guard = 0; e.gT = 3; } else { e.guard = 1; e.gT = 2.2; } } }
    else if (ty === 'tambor') { e.dT = (e.dT || 0) - dt; if (e.dT <= 0) { e.dT = 0.5; e.beat = 0.3; for (const o of enemies) if (o !== e && !o.dead && d2(o.x, o.y, e.x, e.y) < 230 * 230) o.haste = 0.7; } if (e.beat > 0) e.beat -= dt; }
    else if (ty === 'nigromante' && T) { e.sT = (e.sT === undefined ? 3 : e.sT) - dt; if (e.sT <= 0 && enemies.length < 260) { e.sT = 6; e.cast = 0.5; for (let k = 0; k < 2; k++) { const a = Math.random() * TAU, m = spawnEnemy('zombi', { x: e.x + Math.cos(a) * 40, y: e.y + Math.sin(a) * 40 }); m.skeleton = true; m.hp = m.maxHp = m.maxHp * 0.6; m.xpMul = 0; } burst(e.x, e.y, '#a78bfa', 10, 160, 3); } if (e.cast > 0) e.cast -= dt; }
    else if (ty === 'mortero' && T) { e.sT = (e.sT === undefined ? 2.5 : e.sT) - dt; if (e.sT <= 0 && d2(T.x, T.y, e.x, e.y) < 620 * 620) { e.sT = 3.6; const x = T.x, y = T.y, dmg = Math.round(e.dmg * 1.6); markers.push({ x, y, t: 0, life: 1.1, r: 85, color: '#f97316', coin: false }); zones.push({ type: 'shell', x: e.x, y: e.y, sx: e.x, sy: e.y, tx: x, ty: y, r: 8, t: 0, life: 1.1 });
        later(1.1, () => { hurtPlayers(Q => d2(Q.x, Q.y, x, y) < (85 + Q.r) ** 2, dmg); rings.push({ x, y, r: 0, max: 85, t: 0, life: 0.35, color: '#f97316' }); burst(x, y, '#f97316', 14, 220, 4); game.shake = Math.max(game.shake, 5); sfx('boom'); }); } }
    else if (ty === 'saltador' && T) {
      if (e.jump) { const j = e.jump; j.t += dt; const f = Math.min(1, j.t / 0.7); e.x = j.sx + (j.tx - j.sx) * f; e.y = j.sy + (j.ty - j.sy) * f; e.air = 1; e.hop = Math.sin(f * Math.PI);
        if (f >= 1) { e.jump = null; e._okx = undefined; e.air = 0; e.hop = 0; hurtPlayers(Q => d2(Q.x, Q.y, e.x, e.y) < (70 + Q.r) ** 2, e.dmg); rings.push({ x: e.x, y: e.y, r: 0, max: 70, t: 0, life: 0.3, color: '#4ade80' }); burst(e.x, e.y, '#86efac', 8, 160, 3); }
        return; }
      e.jT = (e.jT === undefined ? rand(1.5, 3) : e.jT) - dt; const d = Math.hypot(T.x - e.x, T.y - e.y);
      if (e.jT <= 0 && d < 420 && d > 90) { e.jT = 3.2; e.jump = { t: 0, sx: e.x, sy: e.y, tx: T.x, ty: T.y }; markers.push({ x: T.x, y: T.y, t: 0, life: 0.7, r: 70, color: '#4ade80', coin: false }); }
    }
  }
  if (e.dummy) {   // muñeco de pruebas: no ataca, pero le afecta todo (empujones, hielo, fuego, aturdir...) y luego vuelve a su sitio
    e.charm = 0; e.carry = null; e.scared = 0;
    if (e.frozen > 0) { e.frozen -= dt; if (e.frozen <= 0) iceShatter(e); }
    if (e.fcold > 0) fcoldTick(e, dt);
    if (e.stun > 0) e.stun -= dt;
    if (e.slow > 0) e.slow -= dt;
    if (e.dot) { e.dot.t -= dt; e.dot.tick -= dt; if (e.dot.tick <= 0) { e.dot.tick = 0.5; const dw = e.dot.o && players.includes(e.dot.o) ? e.dot.o : P; asP(dw, () => damageEnemy(e, e.dot.dps * 0.5 * P.dmgMult, true)); } if (e.dot && e.dot.t <= 0) e.dot = null; }
    const hd = Math.hypot(e.x - e.home[0], e.y - e.home[1]);
    if (hd > (e.homeD || 0) + 0.5) e.pushT = game.t;   // le acaban de empujar o arrastrar
    if (!(e.frozen > 0) && !(e.stun > 0) && game.t - (e.pushT || -9) > 0.7 && hd > 0.5) {   // vuelve andando a su sitio
      const k = Math.min(1, dt * 3.2); e.x += (e.home[0] - e.x) * k; e.y += (e.home[1] - e.y) * k;
    }
    e.homeD = Math.hypot(e.x - e.home[0], e.y - e.home[1]);
    if (game.arena) keepInArena(e, game.arena);
    pushOutSolids(e);
    if (game.t - (e.hitT || -9) > 2.5) e.hp = e.maxHp;
    if (e.shooter !== undefined && !(e.frozen > 0) && !(e.stun > 0)) { e.shootCd -= dt; if (e.shootCd <= 0) { e.shootCd = 1.1; enemyShot(e.x + Math.cos(e.shooter) * 24, e.y + Math.sin(e.shooter) * 24, e.shooter, 300, 8, 7, '#f87171'); ebullets[ebullets.length - 1].life = (ARENA.w - 70) / 300; } }
    return;
  }
  if (e.dot) {
    e.dot.t -= dt; e.dot.tick -= dt;
    if (e.dot.tick <= 0) { e.dot.tick = 0.5; const dw = e.dot.o && players.includes(e.dot.o) ? e.dot.o : P; asP(dw, () => damageEnemy(e, e.dot.dps * 0.5 * P.dmgMult, true)); if (e.dead) return; }
    if (e.dot && e.dot.t <= 0) e.dot = null;
  }
  if (e.charm > 0) { charmStep(e, dt); return; }
  if (e.scared > 0) {   // asustado por la superpastilla: huye y si le toca Ñam, se lo come
    e.scared -= dt;
    let eater = null;
    for (const Q of players) if (!Q.dead && Q.pill > 0 && d2(Q.x, Q.y, e.x, e.y) < (Q.r + e.r) ** 2) eater = Q;
    if (eater) { withPlayer(eater, () => { P.eatChain = Math.min(4, (P.eatChain || 0) + 1); e._sinCuerpo = 1; killEnemy(e); P.hp = Math.min(P.maxHp, P.hp + 3); addText(e.x, e.y - 20, String(100 * 2 ** P.eatChain), '#67e8f9', 15, true, 0.8); sfx('bite'); }); return; }
    const fx = e.x - P.x, fy = e.y - P.y, fd = Math.hypot(fx, fy) || 1, sp = e.speed * 0.3 * (e.slow > 0 ? 0.5 : 1);   // huyen, pero despacio para poder alcanzarlos
    if (e.stun > 0) { e.stun -= dt; return; }
    e.x += fx / fd * sp * dt; e.y += fy / fd * sp * dt;
    if (game.arena) keepInArena(e, game.arena);
    const bR = e.type === 'jefe' ? e.r : e._rc || chqCuerpo(e.r); e.x = clamp(e.x, bR, WORLD.w - bR); e.y = clamp(e.y, bR, WORLD.h - bR);   // con el cuerpo que choca: el borde no estrecha un paso
    pushOutSolids(e);
    return;
  }
  const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
  if (e.frozen > 0) { e.frozen -= dt; if (e.frozen <= 0) iceShatter(e); }   // el cubo de hielo se rompe
  if (e.fcold > 0) fcoldTick(e, dt);
  if (e.frameT > 0) e.frameT -= dt;
  if (e.type === 'fantasma') e.ghostly = ((game.t + e.seed) % 3.2) < 1;   // a ratos se vuelve intangible
  if (e.stun > 0) e.stun -= dt;
  else if (e.carry) {     // un brote volador se lo lleva lejos
    e.x += e.carry.vx * dt; e.y += e.carry.vy * dt; e.carry.t -= dt; if (e.carry.t <= 0) e.carry = null;
  }
  else if ((P.stealth > 0 || P.burrow || e.confuse > 0) && e.type !== 'jefe') {   // no te ven (o están confundidos): deambulan
    if (e.confuse > 0) e.confuse -= dt;
    e.x += Math.cos(e.wob * 0.2) * 30 * dt; e.y += Math.sin(e.wob * 0.17) * 30 * dt;
  }
  else if (e.type === 'jefe') { agresor = e; updateBoss(e, dt); agresor = null; }
  else {
    let spm = 1;
    if (e.type === 'arana') { e.lungeT -= dt; if (e.lungeT <= 0) { e.lunge = 0.3; e.lungeT = rand(1.8, 2.8); } if (e.lunge > 0) { e.lunge -= dt; spm = 3.2; } }
    if (e.type === 'kamikaze') {
      if (e.fuse === undefined && d < e.r + P.r + 34) e.fuse = 0.45;
      if (e.fuse !== undefined) { e.fuse -= dt; spm = 0; if (e.fuse <= 0) { kamikazeBoom(e); return; } }
    }
    const sp = e.speed * (e.haste > 0 ? 1.45 : 1) * (e.slow > 0 ? 0.45 : 1) * spm * (e.chill > 0 ? 1 - Math.min(0.75, e.chill / 120) : 1) * fcoldSpeed(e);
    e.slow -= dt;
    if (e.chill > 0) { e.chillT = (e.chillT || 0) - dt; if (e.chillT <= 0) e.chill = Math.max(0, e.chill - 20 * dt); }
    const rg = e.t.ranged, rod = pfDetour(e, dt, d, sp);
    if (rod) { e.x += rod[0] * sp * dt; e.y += rod[1] * sp * dt; }
    else if (rg) {
      let dir = olFirme(e, d, dx, dy, sp, dt) ? 2 : d > rg.far ? 1 : d < rg.near ? -1 : 0;
      const pw = dir === 0 || dir === 1 ? pfSteer(e, d) : null;   // los de distancia también rodean las paredes para verte
      if (pw) { const wx = pw[0] - e.x, wy = pw[1] - e.y, wd = Math.hypot(wx, wy) || 1; e.x += wx / wd * sp * dt; e.y += wy / wd * sp * dt; dir = 2; }
      else if (dir !== 2) { e.x += dx / d * sp * dt * dir; e.y += dy / d * sp * dt * dir; }
      if (dir === 0) { e.x += -dy / d * sp * 0.5 * dt * e.strafe; e.y += dx / d * sp * 0.5 * dt * e.strafe; }
      e.shootT -= dt * (e.slow > 0 ? 0.5 : 1);
      if (e.shootT <= 0 && d < 620) {
        e.shootT = rg.cd * rand(0.85, 1.15);
        if (rg.heal) {    // el chamán cura a los enemigos cercanos
          for (const o of enemies) if (!o.dead && o.type !== 'jefe' && d2(o.x, o.y, e.x, e.y) < 170 * 170) o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.25);
          rings.push({ x: e.x, y: e.y, r: 0, max: 170, t: 0, life: 0.5, color: '#4ade80' });
        } else {
          enemyShot(e.x, e.y, Math.atan2(dy, dx), rg.speed, rg.dmg * e.dmgScale, rg.arrow ? 4 : 6, rg.arrow ? '#fde68a' : '#bef264');
          if (rg.arrow) ebullets[ebullets.length - 1].arrow = true;
          sfx('spit');
        }
      }
    } else {
      let tx = dx, ty = dy, td = d;          // si hay un brote más cerca que tú, van a por él
      if (minions.length) {
        let best = null, bd = 260 * 260;
        for (const mn of minions) { const q = d2(mn.x, mn.y, e.x, e.y); if (q < bd) { bd = q; best = mn; } }
        if (best && Math.sqrt(bd) < d) { tx = best.x - e.x; ty = best.y - e.y; td = Math.hypot(tx, ty) || 1; }
      }
      let ux = tx / td, uy = ty / td;
      const pw = tx === dx && e.type !== 'murcielago' && e.type !== 'fantasma' ? pfSteer(e, d) : null;   // detrás de una pared: rodearla
      if (pw) { const wx = pw[0] - e.x, wy = pw[1] - e.y, wd = Math.hypot(wx, wy) || 1; ux = wx / wd; uy = wy / wd; }
      else if ((mapWalls.length || blockList.length) && e.type !== 'murcielago' && e.type !== 'fantasma') {
        const probe = (vx, vy) => { const px = e.x + vx * (e.r + 26), py = e.y + vy * (e.r + 26), rr = e.r * 0.8; if (mapWalls.length && wallHit(px, py, rr)) return false; for (const b of blockList) if (Math.abs(px - b.x) < 20 + rr && Math.abs(py - b.y) < 20 + rr) return false; return true; };
        if (!probe(ux, uy)) {
          e.detT = (e.detT || 0) - dt;
          if (!e.detS || e.detT <= 0) { e.detS = Math.random() < 0.5 ? 1 : -1; e.detT = 1.2; }
          for (const k of [0.6, 1.1, 1.6, 2.2]) {
            let found = false;
            for (const sg of [e.detS, -e.detS]) { const a = Math.atan2(uy, ux) + k * sg, vx = Math.cos(a), vy = Math.sin(a); if (probe(vx, vy)) { ux = vx; uy = vy; e.detS = sg; found = true; break; } }
            if (found) break;
          }
        }
      }
      e.x += ux * sp * dt; e.y += uy * sp * dt;
      if (e.type === 'murcielago') { const z = Math.sin(e.wob * 0.9) * sp * 0.9 * dt; e.x += -ty / td * z; e.y += tx / td * z; }
    }
  }
  for (const w of walls) {
    if (e.type === 'jefe') break;
    const s = segDist(e.x, e.y, w);
    if (s.d < e.r + 8) { const nx = (e.x - s.cx) / (s.d || 1), ny = (e.y - s.cy) / (s.d || 1); e.x = s.cx + nx * (e.r + 8); e.y = s.cy + ny * (e.r + 8); }
  }
  if (game.arena) keepInArena(e, game.arena);
  if (e.type !== 'jefe' && e.type !== 'murcielago' && e.type !== 'fantasma') pushOutSolids(e);
  if (P.barrier > 0 && e.type !== 'jefe') {   // el escudo del paladín no les deja pasar
    const bx = e.x - P.x, by = e.y - P.y, bd = Math.hypot(bx, by) || 1, min = 72 + e.r;
    if (bd < min && Math.abs(angDiff(Math.atan2(by, bx), P.angle)) < 1.0) { e.x = P.x + bx / bd * min; e.y = P.y + by / bd * min; P.barrierHp -= e.dmg * dt * 1.5; }
  }
  if (mapDoors.length) for (const dr of mapDoors) if (!dr.open && rectNearCircle(dr, e.x, e.y, e.r + 6)) {   // aporrean las puertas cerradas
    dr.hp -= (e.type === 'jefe' ? 5 : 1) * Math.max(4, e.dmg) * dt * 1.2;
    if (dr.hp <= 0) { dr.open = true; rebuildWalls(); sendDoors(); burst(dr.x + dr.w / 2, dr.y + dr.h / 2, '#facc15', 14, 200, 4); addText(dr.x + dr.w / 2, dr.y, '¡Puerta rota!', '#fca5a5', 15, true, 1); sfx('boom'); }
  }
  for (const b of blockList) {   // bloques del Minero: no se pueden atravesar, pero se pueden romper
    const ox = e.x - b.x, oy = e.y - b.y, lim = 20 + e.r;
    if (Math.abs(ox) >= lim || Math.abs(oy) >= lim) continue;
    if (lim - Math.abs(ox) < lim - Math.abs(oy)) e.x = b.x + Math.sign(ox || 1) * lim; else e.y = b.y + Math.sign(oy || 1) * lim;
    b.hp -= (e.type === 'jefe' ? 6 : e.elite ? 2 : 1) * Math.max(6, e.dmg) * dt * 2.2 * (1 + (game.wave || 1) * 0.04);
    if (b.o && b.o.enchanted) { e.thornT = (e.thornT || 0) - dt; if (e.thornT <= 0) { e.thornT = 0.4; withPlayer(b.o, () => damageEnemy(e, 8 * P.wDmg)); } }
  }
  for (const z of zones) if (z.shell && z.hp > 0) {   // burbujas y dominios: no se puede entrar, pero se pueden romper desde fuera
    const bx = e.x - z.x, by = e.y - z.y, bd = Math.hypot(bx, by) || 1;
    if (z.sid && e.inShell === z.sid) { const max = Math.max(0, (z.type === 'domain' && !z.sealed ? z.R : z.r) - e.r); if (bd > max) { e.x = z.x + bx / bd * max; e.y = z.y + by / bd * max; } }   // atrapado dentro del dominio
    else { const min = z.r + e.r; if (bd < min) { e.x = z.x + bx / bd * min; e.y = z.y + by / bd * min; z.hp -= (e.type === 'jefe' ? 4 : 1) * Math.max(4, e.dmg) * dt * 1.3; } }
  }
  if (infActive() && d < e.r + P.r + 34) {   // la barrera infinita: no pueden acercarse más
    const min = e.r + P.r + 34; e.x = P.x - dx / d * min; e.y = P.y - dy / d * min;
    P.inf -= (e.type === 'jefe' ? 12 : e.elite ? 4 : 2) * dt * (P.sixEyes ? 0.5 : 1); P.infHit = 0.3;
    return;
  }
  if (d < e.r + P.r && !P.dead && !(e.air > 0.3)) {
    if (P.boost > 0 && e.type !== 'jefe') {          // Centella con turbo arrolla
      e.touchT -= dt;
      if (e.touchT <= 0) { e.touchT = 0.4; onHit(e, 30 * P.wDmg, -dx / d, -dy / d, 40); if (P.c.id === 'forjadora') glCarHit(e); }
    } else if (P.hurtCd <= 0 && !invulnerable() && !(P.stealth > 0 && P.untouchable)) { curAttacker = e; hurt(e.dmg); curAttacker = null; }
    if (P.aura > 0) { e.auraT -= dt; if (e.auraT <= 0) { e.auraT = 0.25; damageEnemy(e, P.aura * 0.25); } }
  }
}
function keepInArena(o, a) {
  const dx = o.x - a.x, dy = o.y - a.y, d = Math.hypot(dx, dy);
  const max = a.r - o.r - 4;
  if (d > max && d > 0) { o.x = a.x + dx / d * max; o.y = a.y + dy / d * max; }
}
function updateEffects(dt) {
  updateMotes(dt);
  if ((OPT.fx === 'bajo' || autoFew) && particles.length > 400) particles.splice(0, particles.length - 400);
  for (const p of particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; }
  particles = particles.filter(p => p.t < p.life);
  for (const t of texts) { t.t += dt; t.y -= (t.dn ? -26 : 40) * dt; }
  texts = texts.filter(t => t.t < t.life);
  for (const b of bolts) b.t += dt;
  bolts = bolts.filter(b => b.t < b.life);
  for (const r of rings) { r.t += dt; r.r = r.max * Math.min(1, r.t / r.life * 1.4); }
  rings = rings.filter(r => r.t < r.life);
  for (const s of slashes) { s.t += dt; const fo = s.follow && (s.o || P); if (fo) { s.x = fo.x; s.y = fo.y; } }
  slashes = slashes.filter(s => s.t < s.life);
  for (const d of decals) d.t += dt;
  if (decals.length && decals[0].t > 30) decals = decals.filter(d => d.t < 30);
}
function separate() {
  const cs = 60, cols = Math.ceil(WORLD.w / cs) + 1;
  const grid = new Map();
  for (const e of enemies) {
    if (e.dead || e.dhc !== undefined || e.dhBoss) continue;
    const k = Math.floor(e.x / cs) + Math.floor(e.y / cs) * cols;
    let arr = grid.get(k); if (!arr) grid.set(k, arr = []); arr.push(e);
  }
  for (const e of enemies) {
    if (e.dead || e.type === 'jefe' || e.dhc !== undefined || e.dhBoss) continue;
    const cx = Math.floor(e.x / cs), cy = Math.floor(e.y / cs);
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const arr = grid.get(cx + ox + (cy + oy) * cols); if (!arr) continue;
      for (const o of arr) {
        if (o === e) continue;
        const dx = e.x - o.x, dy = e.y - o.y, min = e.r + o.r;
        const dd = dx * dx + dy * dy;
        if (dd < min * min && dd > 0.0001) {
          const d = Math.sqrt(dd), push = (min - d) * 0.25;
          const we = o.type === 'jefe' ? 1 : o.r / (e.r + o.r);
          e.x += dx / d * push * we * 2; e.y += dy / d * push * we * 2;
        } else if (dd <= 0.0001) { e.x += rand(-1, 1); e.y += rand(-1, 1); }
      }
    }
    const bR = e.type === 'jefe' ? e.r : e._rc || chqCuerpo(e.r); e.x = clamp(e.x, bR, WORLD.w - bR); e.y = clamp(e.y, bR, WORLD.h - bR);   // con el cuerpo que choca: el borde no estrecha un paso
    if (e._okx !== undefined && !e.air && e.type !== 'murcielago' && e.type !== 'fantasma' && Math.abs(e.x - e._okx) + Math.abs(e.y - e._oky) > 0.3) pushOutSolids(e);   // la horda no mete a nadie dentro de un muro
  }
}

