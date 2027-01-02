'use strict';
// =============================================================== ultis (Q, se cargan eliminando enemigos)
// ---------------------------------------------------------------- la ulti no carga la ulti
// Mientras dura la ulti (lo que diga su descripción: «12 s», «durante 6 s»… y un margen), matar o curar no suma carga.
function ultLockDur(desc) {
  let m = 0; for (const r of String(desc || '').matchAll(/(\d+(?:[.,]\d+)?)\s*s\b/g)) m = Math.max(m, parseFloat(r[1].replace(',', '.')));
  return Math.max(6, Math.min(25, m) + 1.5);   // las ultis instantáneas: 6 s (proyectiles, zonas y explosiones que quedan)
}
function ultCutName() {   // «Rotación dorada / infinita» → la que toca (Johnny: la infinita desde el acto 4)
  const n = P.c.ult.name, k = n.split(' / '); if (k.length < 2) return n;
  const w = n.split(' ')[0];
  return w + ' ' + ((P.act || 1) >= 4 ? k[1] : k[0].split(' ').slice(1).join(' '));
}
function ultLocked(Q) { return !!(Q && Q.ultLockT && game && game.t < Q.ultLockT); }
function ultSimple(R, c1, c2) {   // en gráficos bajos el Fulgor no se dibuja: las ultis que solo se veían ahí llevan este aro doble con chispas
  if (OPT.fx !== 'bajo') return; rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.5, color: c1 }, { x: P.x, y: P.y, r: 0, max: R * 0.62, t: 0, life: 0.38, color: c2 }); burst(P.x, P.y, c1, 14, 280, 4);
}
function useUlt() {
  if (state !== 'playing' || !P) return;
  if (P.flight) { titanLand(); return; }   // Titán: segunda Q para caer ya
  if (P.c.id === 'boxeador' && P.curse > 0 && !P.domainUsed) { Fulgor.cast(P,2); P.domainUsed = true; openDomain('shrine', 8); return; }   // forma maldita: segunda Q = dominio
  if (P.c.id === 'kaiju' && gzUltAgain()) return;   // pulso nuclear del Godzilla del MonsterVerse
  if (P.ult < 1) { addText(P.x, P.y - 40, `Ulti al ${Math.floor(P.ult * 100)} %`, '#94a3b8', 13, true, 0.7); return; }
  for (const x of texts) if (String(x.txt).startsWith('¡Ulti lista!')) x.t = Math.max(x.t, x.life - 0.12);   // ya la has lanzado: el aviso se va
  if (P.c.id === 'pilota' && P.mechDrop) return;
  P.ult = 0; P.ultReadyShown = false;
  if (!P.ultGo) {   // el gesto de la ulti empieza ya; el efecto sale en el momento del golpe
    voiceFor('u');
    const alt0 = P.evoUlt && EVO[P.c.id] && EVO[P.c.id].ult && EVO[P.c.id].ult[3] && P.ultAlt === 1, w = alt0 ? 0 : startAnim(animSpec(P.c.id, 1));
    if (w >= 0.05) { P.animLock = w; const Q = P; cutin('¡' + ultCutName().toUpperCase() + '!', ''); later(w, () => { if (Q.dead || state !== 'playing') return; Q.ultGo = true; Q.ult = 1; try { useUlt(); } finally { Q.ultGo = false; } }); return; }
  }
  if (P.ultRush) { P.bDmg = Math.max(P.bDmg || 0, 6); P.bSpd = Math.max(P.bSpd || 0, 6); }
  stats.ults++; P.ults++; Fulgor.cast(P,2);
  const id = P.c.id, m = mouseWorld();
  const evU = P.evoUlt && EVO[id] && EVO[id].ult, alt = evU && evU[3], useAlt = alt && P.ultAlt === 1;
  if (!P.ultGo) cutin('¡' + (useAlt ? evU[0] : ultCutName()).toUpperCase() + '!', '');
  P.ultLockT = game.t + ultLockDur(useAlt ? evU[1] : P.c.ult.desc);   // mientras dura la ulti, lo que mata no carga la siguiente
  sfx('ult', id);
  if (useAlt) { evU[2](); return; }   // segunda ulti elegida
  if (evU && !alt) evU[2]();   // las que solo mejoran la ulti
  bodaHearts();
  if (P.ultExtra && ULT_EXTRA[id]) ULT_EXTRA[id][2]();
  { const skd = skOf(P); if (skd && skd.ult) { skd.ult(); return; } }   // skins (108-skins.js)
  if (id === 'reyhielo') { castIceRage(); return; }   // Tormenta de Rabia Helada (js/22-reyhielo.js)
  if (id === 'gunter') { P.orga = 12 + (P.orgaLong || 0); game.shake = 18; game.flash = 0.35; explosionAt(P.x, P.y, 120 * P.wDmg, 220, '#34d399'); if (P.orgaStun) for (const e of enemies) if (!e.dead && onScreen(e, 0)) stun(e, 3); H.say('ORGALORG', '#34d399'); return; }
  if (id === 'lich') { lichBomb(); return; }   // la Bomba del Champiñón (30-lich.js)
  if (id === 'tron') { P.cycle = 9 + (P.cycleLong || 0); P.cycT = 0; H.say('¡Moto de luz!', '#22d3ee'); sfx('dash'); return; }
  if (id === 'dio') { const L = 5 + (P.zaLong || 0); P.tstop = L; P.za = L; game.flash = 0.4; zones.push({ type: 'zawave', x: P.x, y: P.y, r: 10, t: 0, life: 0.9, follow: true }); const t = H.aim(350); H.say('¡ZA WARUDO!', '#fde047');
    later(L, () => { zones.push({ type: 'roadroller', x: t.x, y: t.y, r: 190, t: 0, life: 1.8 }); later(0.5, () => { explosionAt(t.x, t.y, 320 * P.wDmg, 190, '#facc15'); zones.push({ type: 'cracks', x: t.x, y: t.y, r: 190, t: 0, life: 5, ang: 0, seed: 3 }); game.shake = 24; }); }); return; }   // la apisonadora la dibuja 59-dio.js
  if (id === 'capitan') { P.titan = 15; P.abCd = 0; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.3); game.flash = 0.5; game.shake = 26; explosionAt(P.x, P.y, 220 * P.wDmg, 300, '#fde047'); H.stun(320, 1.5, '#fde047'); lightningAt(P.x, P.y, 80); for (let k = 0; k < 3; k++) rings.push({ x: P.x, y: P.y, r: 0, max: 300 - k * 70, t: 0, life: 0.5 + k * 0.1, color: k % 2 ? '#fff' : '#fde047' }); H.say('¡¡TITÁN!!', '#fde047'); return; }
  if (AIX[id]) { AIX[id].ult(); return; }   // IA nuevas (96-ias.js y sus módulos)
  if (id === 'claude') { P.think = 10 + (P.thinkLong || 0); rings.push({ x: P.x, y: P.y, r: 0, max: 300, t: 0, life: 0.6, color: '#d97757' }); return; }
  if (id === 'doraemon') { P.pocket = 8 + (P.pocketLong || 0); P.pocketT = 0.2; P.pocketN = 0; H.say('¡Bolsillo mágico!', '#38bdf8'); return; }
  if (id === 'josuke') { jsRestore(); return; }
  if (id === 'chatgpt') { P.voice = 8; P.voiceT = 0; return; }
  if (id === 'duo') { P.angryDuo = 8; for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < 600 * 600) e.scared = 4; H.say('¡¿NO HAS HECHO TU LECCIÓN?!', '#ef4444'); return; }
  if (id === 'vegeta') { P.breath = { phase: 'charge', t: 1, total: 1, fireT: 3, ang: P.angle, tick: 0, len: 0, mult: 1.6, wide: P.ssjBlue ? 3.6 : 2.6, pal: P.ssjBlue ? 'blue' : 'gold', maxLen: 1800, taper: 150 /* solo dibujo: sale de las manos en cono */ }; H.say('¡FINAL FLASH!', '#fde047'); return; }
  if (id === 'mecamaru') { P.megaMech = 12 + (P.megaLong || 0); P.megaT = 0; game.shake = 12; H.say('¡MODO ABSOLUTO!', '#94a3b8'); return; }
  if (id === 'broly') { P.lssj = 12; game.shake = 16; game.flash = 0.3; rings.push({ x: P.x, y: P.y, r: 0, max: 260, t: 0, life: 0.6, color: '#4ade80' }); return; }
  if (id === 'balatro') { P.jokerT = 10; playHand(true); return; }
  if (id === 'madeline') { H.clones(1, 15 + (P.badeLong || 0)); for (const a of allies) if (a.clone && a.c === P.c && !a.hallu && !a.badeline) { a.badeline = true; a.bt0 = a.t; const h = Math.atan2(a.y - P.y, a.x - P.x); a.bx = a.x + Math.cos(h) * 26; a.by = a.y + Math.sin(h) * 26; } H.say('¡Badeline!', '#c084fc'); return; }
  if (id === 'miku') { const L = (10 + (P.concertLong || 0)) * (P.mikuLeg ? 2 : 1); zones.push({ type: 'concert', x: P.x, y: P.y, r: 380, t: 0, life: L, tick: 0, follow: true }); return; }
  if (id === 'peacemaker') { zones.push({ type: 'eagly', x: P.x, y: P.y, r: 30, t: 0, life: 12 * (P.eaglyLeg ? 2 : 1), cd: 0, tx: P.x, ty: P.y }); H.say('¡Eagly!', '#fde68a'); pmEaglyCast(P); return; }
  if (id === 'kai' || id === 'cole' || id === 'jay' || id === 'zane') { spinjitzu(id); return; }
  if (id === 'subaru') { const k = P.shamakPow || 1; zones.push({ type: 'shamak', x: P.x, y: P.y, r: 320 * k, t: 0, life: 7 + (k - 1) * 6.7, tick: 0 }); sfx('smoke'); return; }
  if (id === 'enten') { P.mirror = 8; return; }   /* el anillo de espejos lo dibuja 92-enten.js */
  if (id === 'glacial') { P.blizzard = 8; P.overheat = false; P.heat = 0; game.flash = 0.2; rings.push({ x: P.x, y: P.y, r: 0, max: 360, t: 0, life: 0.6, color: '#bae6fd' }); return; }
  if (id === 'ingeniero') {
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + P.angle; zones.push({ type: 'eng', kind: 'sentry', mini: true, lvl: 2, x: clamp(P.x + Math.cos(a) * 90, 30, WORLD.w - 30), y: clamp(P.y + Math.sin(a) * 90, 30, WORLD.h - 30), r: 18, t: 0, life: 15, cd: 0, ang: a, rk: 0 }); }
    for (const z of zones) if (z.o === P && z.type === 'eng' && z.kind === 'sentry' && !z.mini) z.lvl = 3;
    enUltFx(); return;
  }
  if (id === 'ritmo') {
    luBarrierFx(P); P.amp = 6; for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 450 * 450) { Q.extraHp = Math.max(Q.extraHp || 0, Math.round(Q.maxHp * 0.75 + 60)); Q.extraMax = Q.extraHp; asP(Q, () => addText(Q.x, Q.y - 40, `+${Q.extraHp} de salud adicional`, '#a3e635', 14, true, 1)); }
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 300 * 300) { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; stun(e, 1); if (e.type !== 'jefe') for (let k = 0; k < 6; k++) { const nx = e.x + dx / d * 30, ny = e.y + dy / d * 30; if (obstacleAt(nx, ny)) break; e.x = nx; e.y = ny; } }
    rings.push({ x: P.x, y: P.y, r: 0, max: 450, t: 0, life: 0.6, color: '#facc15' }); game.shake = 14; game.flash = 0.2;
    return;
  }
  if (id === 'escudera') { P.rally = 10; H.buff('Spd', 10); rings.push({ x: P.x, y: P.y, r: 0, max: 400, t: 0, life: 0.6, color: '#fbbf24' }); return; }
  if (id === 'bola') {
    const n = 12 + (P.moreMines || 0); for (let k = 0; k < n; k++) { const a = Math.random() * TAU, d = rand(60, 320), x = clamp(P.x + Math.cos(a) * d, 30, WORLD.w - 30), y = clamp(P.y + Math.sin(a) * d, 30, WORLD.h - 30); zones.push({ type: 'mine', x: P.x, y: P.y, tx: x, ty: y, r: 16, t: 0, life: 20, armed: false }); }
    wbUltFx(P); sfx('reload'); return;
  }
  if (id === 'estrella') {
    P.capUlt = 8 + (P.capLong || 0); P.abCd = 0; H.stun(220, 1.5, '#3b82f6'); cqShout(P, 300, true);   // 74-estrella.js
    for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 500 * 500) { Q.bDmg = Math.max(Q.bDmg || 0, P.capUlt); }
    H.say('¡VENGADORES, UNIDOS!', '#93c5fd'); return;
  }
  if (id === 'golem') {
    explosionAt(P.x, P.y, 250 * P.wDmg, 260, '#8a6a48', true); goBurst(P);   // 73-golem.js
    zones.push({ type: 'cracks', x: P.x, y: P.y, r: 260, t: 0, life: 6, ang: Math.random() * TAU, seed: Math.random() * 100 });
    H.clones(2 + (P.moreGolems || 0), 20); { let i = 0; for (const a of allies) if (a.clone && a.c === P.c) { a.golemita = true; a.hp = a.maxHp = 150 + P.level * 15; if (a._go || a.o && a.o !== P) continue; const b = P.angle + [1.5, -1.5, Math.PI][i++ % 3], x = P.x + Math.cos(b) * 92, y = P.y + Math.sin(b) * 92; if (chqVale(x, y, a.r)) { a.x = x; a.y = y; } } }   // uno a cada lado: salían los dos en el mismo sitio
    game.shake = 25; return;
  }
  if (id === 'mechakaiju') {
    P.breath = { phase: 'charge', t: 0.8, total: 0.8, ang: P.angle, tailAng: P.angle + Math.PI, tick: 0, len: 0, pal: 'red', wide: 1.2, eye: P.r + 4, taper: 140 };
    for (let k = 0; k < 10; k++) later(k * 0.08, () => bulletOut(P.x, P.y, P.angle + rand(-1.2, 1.2), 520, 35 * P.wDmg, { life: 2.5, r: 7, color: '#ef4444', knock: 10, style: 'missile', homing: 5, boom: { r: 75, k: 1 }, mk: 1 }));
    return;
  }
  if (id === 'angel') {
    P.valk = 10 + (P.valkLong || 0); H.buff('Spd', P.valk);
    let rev = 0; for (const Q of players) if (Q.dead && d2(Q.x, Q.y, P.x, P.y) < 700 * 700) { revivePlayer(Q); agRevive(Q); rev++; }
    if (players.length < 2) heal(P.maxHp);
    rings.push({ x: P.x, y: P.y, r: 0, max: 700, t: 0, life: 0.7, color: '#fde047' }); game.flash = 0.25;
    if (rev) addText(P.x, P.y - 60, '¡Resurrección!', '#fde047', 20, true, 1.2);
    return;
  }
  if (id === 'medico') {
    P.uber = 8; H.shield(8); const T = beamTarget(P); if (T && T !== P) T.shield = Math.max(T.shield || 0, 8); mdUberStart(P, T);
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (220 + e.r) ** 2) stun(e, 1.2); t3Mio(P) ? later(0.14, () => addText(P.x, P.y - 142, '¡SUPERCARGA!', '#ffd75e', 18, true, 1)) : H.say('¡SUPERCARGA!', '#ffd75e');   // la onda la dibuja mdOlaUber (66-medico.js), con ese mismo alcance
    return;
  }
  if (id === 'taladro') {
    P.giga = { t: 2.5, tick: 0 }; game.shake = 12; sfx('saw'); sfx('beam', 2.5);
  } else if (id === 'caos') {
    explosionAt(P.x, P.y, 380 * P.wDmg, 420, '#ff3a2c'); game.shake = 22; game.flash = 0.3;
    P.chaosOn = 8; sfx('nuke');
  } else if (id === 'come') {
    const T = 8 * (P.pillLong || 1); P.pill = T; P.eatChain = 0; kfx({ k: 'zppastilla', x: P.x, y: P.y, life: T, q: P });
    for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < 1400 * 1400) e.scared = T;
    sfx('jackpot');
  } else if (id === 'remolino') {
    P.tornado = 6; P.masks = Math.min(3, (P.masks || 0) + 1); sfx('spin');
  } else if (id === 'omni') {
    // Alien X: un ser cósmico casi omnipotente. Congela todo, no le afecta nada y destroza la realidad a su alrededor
    if (P.alien < 0) { P.alien = Math.floor(Math.random() * ALIENS.length); }
    P.ultimate = 10 * (P.omniLong || 1); P.alienX = 1; P.axBang = 1; P.alienT = Math.max(P.alienT || 0, P.ultimate);
    cutin('¡ALIEN X!', 'Ultrapoderoso'); game.flash = 0.2; game.shake = 14;   // la onda de espacio estrellado la dibuja 89-omni.js
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 900 * 900) { stun(e, 2.5); damageEnemy(e, 60 * P.wDmg); }
    sfx('nuke'); sfx('jackpot');
  } else if (id === 'garras') {
    P.berserkW = 8; P.rushBuff = 8; sfx('claw');   // el rugido y el aura los dibuja 71-garras.js
  } else if (id === 'rayo') {
    P.champ = 7; sfx('dash'); sfx('jackpot');
  } else if (id === 'esponja') {
    for (let i = 0; i < 10; i++) later(i * 0.1, () => bulletOut(P.x, P.y, P.angle + rand(-0.8, 0.8), 330, 40 * P.wDmg, { life: 3.5, hitsLeft: 1, r: 22, color: '#bae6fd', knock: 4, style: 'bubble', homing: 3, gbub: true, boom: { r: 90, k: 0.8, col: EF_JABON } }));
    sfx('magic');
  } else if (id === 'verde') {
    P.ira = 100; const R = 430;
    coneHit(R, 1.6, 200 * P.wDmg, 260, false).forEach(e => stun(e, 2));
    hkClap(P); game.shake = 25;   // 69-verde.js game.flash = 0.2; sfx('boom'); sfx('punch');
  } else if (id === 'impostor') {
    impostorSabotage();
  } else if (id === 'isaac') {
    momFoot();
  } else if (id === 'thanos') {
    thanosSnap();
  } else if (id === 'blaster') {
    blasterUlt();
  } else if (id === 'proyector') {
    projUlt();
  } else if (id === 'tusk') {
    tuskUlt();
  } else if (id === 'gyro') {
    gyroUlt();
  } else if (id === 'sonrisa') {   // forma verdadera: un monstruo de más de tres metros
    P.trueForm = 9; P.grin = 1; cutin('Forma verdadera', 'Ya no sonríe por fuera'); game.shake = 16; game.flash = 0.25;
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 320 * 320) stun(e, 1.6);
    sfx('boom'); sfx('nuke');   // la onda de miedo y los trozos de la carita los dibuja 78-verity.js
  } else if (id === 'aura') {
    P.auraInf = 10; P.aura = 100; cutin('¡AURA INFINITA!', ''); game.flash = 0.2;
    sfx('jackpot');   // el estallido y el corro de llamas los dibuja 77-caballaura.js
  } else if (id === 'furia') {
    const a = P.angle;
    for (let i = 0; i < 9; i++) { const x = P.x + Math.cos(a) * (80 + i * 70), y = P.y + Math.sin(a) * (80 + i * 70); markers.push({ x, y, t: 0, life: 0.5 + i * 0.12, r: 70, color: '#a78bfa', coin: false }); later(0.5 + i * 0.12, () => { explosionAt(x, y, 160 * P.wDmg, 110, '#a78bfa'); }); }
    P.flyF = Math.max(P.flyF || 0, 1.6); sfx('whistle');
  } else if (id === 'coloso') {
    P.war = 12 * (P.warLong || 1) + (synHas(P, 'superman') ? 4 : 0); P.warT = 0; P.warM = 0; P.warZ = 0; P.hp = P.maxHp;
    rings.push({ x: P.x, y: P.y, r: 0, max: 260, t: 0, life: 0.8, color: '#ef4444' }); game.shake = 20; game.flash = 0.3; sfx('nuke');
    cutin('¡MÁQUINA DE GUERRA!', 'Láseres, misiles y descargas');
  } else if (id === 'conejo') {
    const n = 12 * (P.anvilMore || 1), list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 750 * 750).sort((a, b2) => d2(a.x, a.y, P.x, P.y) - d2(b2.x, b2.y, P.x, P.y)).slice(0, n);
    list.forEach((e, i) => zones.push({ type: 'anvil', x: e.x, y: e.y, r: 40, t: -i * 0.08, life: 1.3, tick: 0 }));
    if (!list.length) zones.push({ type: 'anvil', x: P.x + Math.cos(P.angle) * 150, y: P.y + Math.sin(P.angle) * 150, r: 40, t: 0, life: 1.3, tick: 0 });
    sfx('whistle');
  } else if (id === 'aventurero') {
    P.grass = 8; sfx('magic');
  } else if (id === 'perrito') {
    P.giant = 10; sfx('punch'); rings.push({ x: P.x, y: P.y, r: 0, max: 180, t: 0, life: 0.5, color: '#f59e0b' });
  } else if (id === 'gema') {
    const hp = (2500 + P.level * 100) * (P.bigBub || 1);
    zones.push({ type: 'bubble', shell: true, x: P.x, y: P.y, r: 230, t: 0, life: 9, tick: 0, hp, maxHp: hp, seed: Math.random() * 6, pink: true, sid: ++entSeq });
    sfx('magic');
  } else if (id === 'arrendajo') {
    P.ardShout = game.t; P.ardA = P.angle;
    for (let i = 0; i < 3; i++) later(i * 0.35, () => {
      const R = 380 * (P.shoutBig || 1);
      coneHit(R, 1.4, 90 * P.wDmg * (P.shoutPow || 1), 140, false).forEach(e => stun(e, 1.2));
      slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.4, range: R, t: 0, life: 0.45, style: 'shock', color: '#93c5fd' });
      game.shake = Math.max(game.shake, 10); sfx('boom');
    });
  } else if (id === 'mapache') {
    P.kbd = 6 * (P.brawlLong || 1); P.kbdT = 0.35; P.kbdN = 0; sfx('note');   // El Poder: el teclado mágico (32-mapache.js)
  } else if (id === 'cazaespectros') {
    P.crossT = 4; sfx('beam', 4); game.shake = 8;
  } else if (id === 'hermano') {
    P.bestFriend = { t: 6, acc: 0 }; addText(P.x, P.y - 50, '¡¡HERMANO!!', '#f59e0b', 24, true, 1.2);
  } else if (id === 'espartano') {
    P.rage = 8 * (P.ghostSparta ? 2 : 1); if (P.axeState !== 'hand') { P.axeState = 'hand'; P.axeHit = null; }
    game.shake = 12; sfx('punch');   // el rugido de la furia lo dibuja 58-espartano.js
  } else if (id === 'respiro') {
    P.rush = { t: 3, total: 3, hitT: new Map(), dmg: 80, color: '#0ea5e9', speed: 900, water: true, dragon: true };
    sfx('dash');
  } else if (id === 'capitan') {
    P.storm = 5; P.stormNext = 0;
  } else if (id === 'verdugo') {
    P.berserk = 8; sfx('punch');
    rings.push({ x: P.x, y: P.y, r: 0, max: 160, t: 0, life: 0.5, color: '#ef4444' });
  } else if (id === 'huesos') {
    for (let k = -2; k <= 2; k++) {
      const pa = P.angle + Math.PI / 2, off = k * 75, back = 40 + Math.abs(k) * 20;
      zones.push({ type: 'blaster', x: P.x + Math.cos(pa) * off - Math.cos(P.angle) * back, y: P.y + Math.sin(pa) * off - Math.sin(P.angle) * back, ang: P.angle + k * 0.1, r: 34, t: 0, life: 2.3 + Math.abs(k) * 0.1, charge: 0.7 + Math.abs(k) * 0.1, tick: 0 });
    }
    sfx('charge', 0.8);
  } else if (id === 'karateka') {   // una bola de energía enorme que lo atraviesa todo y explota al final
    const big = P.chiBig || 1, dark = P.darkChi;
    P.windup = null;
    bulletOut(P.x + Math.cos(P.angle) * 30, P.y + Math.sin(P.angle) * 30, P.angle, 420, 70 * P.wDmg * big, { life: 1.8, hitsLeft: 999, r: 46 * big, color: dark ? '#a855f7' : '#60a5fa', knock: 40, style: 'hadou', burn: dark ? 15 : 0, endBoom: { r: 200 * big, dmg: 260 * big } });
    rings.push({ x: P.x, y: P.y, r: 0, max: 120, t: 0, life: 0.4, color: dark ? '#c084fc' : '#93c5fd' });
    game.shake = 12; sfx('nuke');
  } else if (id === 'minero') {
    const hp = blockHpNow() * 2.5;
    const gx = Math.floor(P.x / 40), gy = Math.floor(P.y / 40);
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.max(Math.abs(i), Math.abs(j)) === 4) placeBlock((gx + i) * 40 + 20, (gy + j) * 40 + 20, 3, hp, true);
    mnFortFx(P);
    for (let i = 0; i < 8; i++) { const a = P.angle + (i - 3.5) * 0.35, d = 220 + (i % 2) * 70; zones.push({ type: 'tnt', x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: 18, t: 0, life: 1.6 + i * 0.08, tick: 0 }); }
    sfx('wall');
  } else if (id === 'infinito') {
    openDomain('void', 8);
    if (P.sixEyes) { const z = zones[zones.length - 1]; z.hp *= 2; z.maxHp *= 2; }
  } else if (id === 'anima') {
    P.tstop = 4 * (P.stopLong || 1);
    rings.push({ x: P.x, y: P.y, r: 0, max: Math.max(VW, VH), t: 0, life: 0.8, color: '#e9d5ff' });
    game.flash = Math.max(game.flash, 0.15);
  } else if (id === 'giro') {
    P.ultBuff = { id: 'yo', t: 7 };
    zones.push({ type: 'tornado', x: P.x, y: P.y, r: 190, t: 0, life: 7, tick: 0, dps: 55 * P.wDmg, follow: true });
  } else if (id === 'saltarin') {
    P.star = 8; sfx('jackpot');
  } else if (id === 'gloton') {
    P.feast = 2; sfx('beam', 2); kfx({ k: 'kzfest', x: P.x, y: P.y, life: 2.25, q: P });
  } else if (id === 'cazadora') {
    const n = 18 + P.missileExtra;
    for (let i = 0; i < n; i++) later(i * 0.07, () => bulletOut(P.x, P.y, P.angle + rand(-1.2, 1.2), 520, 35 * P.wDmg, { life: 2.5, r: 6, color: '#f97316', knock: 8, style: 'missile', homing: 6, boom: { r: 70, k: 0.9 } }));
  } else if (id === 'segador') {
    const n = clamp(Math.floor((P.souls || 0) / 10), 15, 60);
    for (let i = 0; i < n; i++) later(i * 0.04, () => bulletOut(P.x, P.y, i * 2.4, 520, 40 * P.wDmg, { life: 2.5, hitsLeft: 4, r: 9, color: '#c7d2fe', knock: 6, style: 'soul', homing: 5 }));
  } else if (id === 'paragon') {
    P.rush = { t: 4 + (P.flyLong || 0), total: 4 + (P.flyLong || 0), hitT: new Map(), dmg: 75, color: '#93c5fd', speed: 950, sonic: true };
    sfx('dash');
  } else if (id === 'aracnido') {
    zones.push({ type: 'net', x: P.x, y: P.y, r: 430, t: 0, life: 4, tick: 0 });
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 430 * 430) { damageEnemy(e, 90 * P.wDmg); stun(e, 3); }
    rings.push({ x: P.x, y: P.y, r: 0, max: 430, t: 0, life: 0.6, color: '#f8fafc' });
  } else if (id === 'psiquico') {
    P.emo = 100; psyBurst(10);
  } else if (id === 'embaucador') {   // Reigen al 100 %: le prestan todo el poder psíquico
    P.r100 = 12; H.shield(2); game.flash = 0.35; game.shake = 14; H.say('¡REIGEN AL 100 %!', '#f9a8d4');
    { const R = 420; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) damageEnemy(e, 220 * P.wDmg); P.overflow = 12; P.r100T = 0; P.r100Tk = 0.6; }
  } else if (id === 'cibernetico') {
    P.sande = 9 * (P.sandeLong || 1); P.fury = Math.max(P.fury, 9);
  } else if (id === 'visor') {
    P.breath = { phase: 'charge', t: 1.5, total: 1.5, fireT: 3.5, ang: P.angle, tick: 0, len: 0, mult: 1.9, wide: 4.6, pal: 'red', maxLen: 2600, eye: P.r * 0.6, taper: 170, snd: 'optic' };
    addText(P.x, P.y - 50, 'Abriendo el visor…', '#fca5a5', 15, true, 1.2);
  } else if (id === 'triplet') {
    P.giant = 10; sfx('punch');
    rings.push({ x: P.x, y: P.y, r: 0, max: 200, t: 0, life: 0.5, color: '#fbbf24' });
  } else if (id === 'cientifico') {
    zones.push({ type: 'rift', x: clamp(m.x, 0, WORLD.w), y: clamp(m.y, 0, WORLD.h), r: 120, t: 0, life: 4, tick: 0, big: true, pull: 520 });
    sfx('nuke');
  } else if (id === 'voltio') {
    P.megaT = 6; P.megaAcc = 0;
  } else if (id === 'topo') {
    if (P.burrow) moleEmerge(true);
    P.quake = { t: 4, acc: 0 };
  } else if (id === 'demonio') {
    P.ultBuff = { id: 'hell', t: 8 }; P.heat = 0; P.overheat = false;
    zones.push({ type: 'rad', fire: true, x: P.x, y: P.y, r: 120, t: 0, life: 8, tick: 0, dps: 45 * P.wDmg, follow: true });
    rings.push({ x: P.x, y: P.y, r: 0, max: 260, t: 0, life: 0.6, color: '#ff7a2a' });
  } else if (id === 'tirano') {
    const R = 240 * (P.chokeR || 1), cx = clamp(m.x, 0, WORLD.w), cy = clamp(m.y, 0, WORLD.h);
    P.choke = { t: 2.2, total: 2.2, x: cx, y: cy, r: R, tick: 0 };
  } else if (id === 'lobo') {
    P.moon = 12; heal(P.maxHp * 0.25);
    rings.push({ x: P.x, y: P.y, r: 0, max: 220, t: 0, life: 0.6, color: '#e9d5ff' });
    sfx('howl');
  } else if (id === 'tahur') {
    P.slotSpin = null; startSlot(3, true); hqDomain(4.3);   // dominio de Hakari (118-hakari.js)
  } else if (id === 'pilota') {
    if (P.mechOn) mechSelfDestruct(); else mechCall();
  } else if (id === 'mancha') {
    P.paintStorm = { t: 6, acc: 0 };
    rings.push({ x: P.x, y: P.y, r: 0, max: 380, t: 0, life: 0.6, color: P.c.color });
  } else if (id === 'recluta') {
    const others = CHARS.filter(c => c.id !== 'recluta');
    const c = others[Math.floor(Math.random() * others.length)];
    const a = P.angle + Math.PI / 2, x = clamp(P.x + Math.cos(a) * 70, 40, WORLD.w - 40), y = clamp(P.y + Math.sin(a) * 70, 40, WORLD.h - 40);
    markers.push({ x, y, t: 0, life: 1.9, r: 46, color: '#c084fc', rift: true, seed: Math.random() });   // grieta de Fortnite (85-jonesy.js)
    later(0.6, () => {
      allies.push({ c, x, y, r: c.r, hp: c.hp * 1.2, maxHp: c.hp * 1.2, t: 20, angle: P.angle, fireCd: 0.3, hurtCd: 0, swing: 1, recoil: 0 });
      rings.push({ x, y, r: 0, max: 90, t: 0, life: 0.5, color: '#c084fc' });
      addText(x, y > P.y + 30 && Math.abs(x - P.x) < 160 ? y + 92 : y - 40, `¡${c.name} se une!`, c.color, 18, true, 1.4);
    });
  } else if (id === 'escopetera') {
    P.ultBuff = { id: 'dragon', t: 6 };
    P.reloading = false; P.ammo = magSize(); if (t3Mio(P)) { rfx({ k: 't3dragon', x: P.x, y: P.y, q: P, r: 190, life: 1.45 }); game.shake = Math.max(game.shake, 9); } else ultSimple(190, '#fb923c', '#ffe9b0');
  } else if (id === 'mago') {
    markers.push({ x: m.x, y: m.y, t: 0, life: 1.1, r: 260, color: '#f97316', meteor: true });
    sfx('meteor');
    later(1.1, () => {
      explosionAt(m.x, m.y, 350, 260, '#f97316');
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, m.x, m.y) < 300 * 300) applyDot(e, 20, 4, '#f97316');
      game.shake = 18;
    });
  } else if (id === 'kaiju') {
    if (!gzUlt()) {   // Shin en 3.ª forma tiene su propia ulti (rayos dorsales)
    game.flash = 0.45; game.shake = 22;   // la bola de fuego, el hongo y las ondas se dibujan en 25-kaiju.js
    for (const e of enemies) {
      if (e.dead || !onScreen(e, 60)) continue;
      damageEnemy(e, e.type === 'jefe' ? e.maxHp * 0.12 : 220, e.type === 'jefe');
      if (!e.dead) applyDot(e, 25, 8, '#a3e635');
    }
    ebullets.length = 0;
    zones.push({ type: 'rad', x: P.x, y: P.y, r: 230, t: 0, life: 10, tick: 0, dps: 35, follow: true, fx: 'kaiju' });
    P.redMode = Math.max(P.redMode, 12);
    sfx('nuke');
    }
  } else if (id === 'rockera') {
    P.ultBuff = { id: 'concert', t: 6 }; if (t3Mio(P)) { rfx({ k: 't3conc', x: P.x, y: P.y, r: 300, life: 1.3 }); game.shake = Math.max(game.shake, 9); }
  } else if (id === 'mono') {
    P.ultBuff = { id: 'spikes', t: 8 + (P.spikeMult - 1) * 5 };
    P.fireCd = 0;
  } else if (id === 'sombra') {
    P.ultBuff = { id: 'night', t: 6 };
    for (const e of enemies) if (!e.dead && onScreen(e, 80)) stun(e, 2.5);
  } else if (id === 'tinta') {
    const pick = Math.floor(Math.random() * 3); P.tnSuper = { t: game.t, k: pick };
    if (pick === 0) { P.inkBeam = { t: 3, total: 3, ang: P.angle, tick: 0, len: 0 }; cutin('¡CHORRO DE TINTA!', ''); sfx('beam', 3); }
    else if (pick === 1) { P.ghost = { t: 10, ang: 0, x: P.x, y: P.y, tick: 0 }; cutin('¡FANTASMA DE TINTA!', ''); }
    else { P.shield = Math.max(P.shield, 10); cutin('¡INVENCIBLE 10 s!', ''); }
  } else if (id === 'centella') {
    zones.push({ type: 'tornado', x: P.x, y: P.y, r: 175, t: 0, life: 6, tick: 0, dps: 60, follow: true, fx: 'sonic' });
  } else if (id === 'caballerito') {
    P.ultBuff = { id: 'blades', t: 5, acc: 0, rot: 0 };
  } else if (id === 'espina') {
    P.esRain = game.t;
    for (let i = 0; i < 40; i++) {
      later(i * 0.07, () => {
        const list = enemies.filter(e => !e.dead && onScreen(e, -10));
        const e = list.length ? list[Math.floor(Math.random() * list.length)] : null;
        const x = e ? e.x : P.x + rand(-VW / 2.5, VW / 2.5), y = e ? e.y : P.y + rand(-VH / 2.5, VH / 2.5);
        bolts.push({ pts: [{ x: x + 40, y: y - 160 }, { x, y }], t: 0, life: 0.15, needle: true }); esNeedleDrop(x, y);
        explosionAt(x, y, 40, 55, '#f8fafc', true);
        if (P.poison) for (const o of enemies) if (!o.dead && d2(o.x, o.y, x, y) < 70 * 70) applyDot(o, 12, 4, '#a3e635');
      });
    }
  } else if (id === 'forjadora') {
    const ha = Math.atan2(m.y - P.y, m.x - P.x), ox = P.x, oy = P.y;
    markers.push({ x: m.x, y: m.y, t: 0, life: 0.9, r: 220, color: '#4ade80', glHam: true, ha, ox, oy }); glHammerCast(P, m.x, m.y);
    later(0.9, () => {
      explosionAt(m.x, m.y, 300, 220, '#4ade80'); glHammerImpact(m.x, m.y); markers.push({ x: m.x, y: m.y, t: 0, life: 1.4, r: 220, color: '#4ade80', glHam2: true, ha, ox, oy });
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, m.x, m.y) < 240 * 240) stun(e, 2);
      game.shake = 18;
    });
  } else if (id === 'guerrero') {
    P.windup = { t: 5, total: 5, kind: 'sphere' };
  } else if (id === 'titan') {
    P.flight = { t: 5 }; P.dash = null;   // sale volando: eliges dónde caer
  } else if (id === 'jardinero') {
    const n = Math.min(32, 60 - minions.filter(mn => mn.o === P).length); jdOnion(P.x, P.y); jdWhistle(P);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, r = rand(20, 90), sp = SPROUTS[i % SPROUTS.length];
      minions.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, kind: sp.id, color: sp.color, hp: 25, t: 15, cd: rand(0, 0.5), bob: Math.random() * 6 });
    }
  } else if (id === 'cazador') {
    P.ultBuff = { id: 'hunt', t: 12 }; P.huntCombo = 0; P.stealth = Math.max(P.stealth || 0, 12); P.thermal = 12; sfx('magic');
  } else if (id === 'acechador') {
    for (const e of enemies) if (!e.dead && onScreen(e, 40)) applyDot(e, 30, 6, '#a3e635');
    zones.push({ type: 'rad', acid: true, x: P.x, y: P.y, r: 180, t: 0, life: 8, tick: 0, dps: 30, follow: true });
    xnUltFx();
  } else if (id === 'prodigio') {
    P.windup = { t: 0.9, total: 0.9, kind: 'prodigio' };
  } else if (id === 'boxeador') {
    P.curse = 30; P.domainUsed = false;
    burst(P.x, P.y, '#111', 30, 260, 5);
    rings.push({ x: P.x, y: P.y, r: 0, max: 150, t: 0, life: 0.5, color: '#ef4444' });
  } else if (id === 'explorador') {
    const n = 15 + P.arrowExtra; rfx({ k: 'arquero', x: P.x, y: P.y, q: P, life: 0.6 }); rfx({ k: 'salva', x: P.x, y: P.y, a: P.angle, n, life: 2.4 });
    for (let k = 0; k < n; k++) bulletOut(P.x, P.y, P.angle - 0.7 + 1.4 * k / (n - 1), 850, 30 * P.wDmg, { life: 0.9, hitsLeft: 4, r: 5, color: '#fde68a', knock: 6, style: 'arrowp' });
  } else if (id === 'shinobi') {
    bulletOut(P.x, P.y, P.angle, 380, 25 * P.wDmg, { life: 1.6, hitsLeft: 999, r: 34, color: '#c4b5fd', knock: 25, style: 'sphere', endBoom: { r: 170, dmg: 200 } });
  } else if (id === 'tronador') {
    P.ultBuff = { id: 'storm', t: 6, acc: 0 };
  } else if (id === 'armadura') {
    P.breath = { phase: 'fire', t: 3, total: 3, ang: P.angle, tick: 0, len: 0 };
    sfx('beam', 3);
  } else if (id === 'elastico') {
    P.windup = { t: 0.7, total: 0.7, kind: 'prodigio', range: 470, arc: 0.7, dmg: 650 };
  } else if (id === 'motosierra') {
    P.ultBuff = { id: 'frenzy2', t: 8 };
  } else if (id === 'cadena') {
    P.fireBreath = { t: 3, tick: 0 };
  } else if (id === 'escarcha') {
    game.flash = 0.25;
    for (const e of enemies) if (!e.dead && onScreen(e, 40)) { stun(e, 4); damageEnemy(e, 60 * P.wDmg); }
    rings.push({ x: P.x, y: P.y, r: 0, max: Math.max(VW, VH), t: 0, life: 0.8, color: '#a5f3fc' });
  } else if (id === 'hechicero') {
    for (const e of enemies) if (!e.dead) e.slow = Math.max(e.slow, 8);
    P.fury = Math.max(P.fury, 8); P.timeStop = 8;
    rings.push({ x: P.x, y: P.y, r: 0, max: Math.max(VW, VH), t: 0, life: 1, color: '#4ade80' });
  } else if (id === 'mercenario') {
    heal(P.maxHp); P.fury = Math.max(P.fury, 6); kfx({ k: 'zdvineta', x: P.x, y: P.y, life: 2, a: rand(0, TAU), q: P }); rfx({ k: 'zdaspa', x: P.x, y: P.y, q: P, life: 1.15 }); rfx({ k: 'recompone', x: P.x, y: P.y, q: P, life: 1.15, a: rand(0, TAU) });
  } else if (id === 'espadachin') {
    for (let k = -1; k <= 1; k++) later((k + 1) * 0.2, () => bulletOut(P.x, P.y, P.angle + k * 0.25, 650, 90 * P.wDmg, { life: 1.2, hitsLeft: 999, r: 30, color: '#fde047', knock: 20, style: 'starwave' }));
  } else if (id === 'velocista') {
    const h = P.hist[0] || { x: P.x, y: P.y, hp: P.hp };
    rwViaje(h);
    ultSimple(120, '#38bdf8', '#e0f2fe'); P.x = h.x; P.y = h.y; P.hp = Math.max(P.hp, h.hp); P.hurtCd = 0.5; ultSimple(170, '#38bdf8', '#e0f2fe');
  } else if (id === 'paladin') {
    const hit = coneHit(280 * P.reachMult, 2.2, 220 * P.wDmg, 80, false);
    for (const e of hit) stun(e, 2);
    plQuake(P); game.shake = 18;   // grietas de magma, losas y tumbados (70-paladin.js)
  } else if (id === 'chef') {
    healAround(P.x, P.y, 520, 0, '#fbbf24', 0.5);
    if (t3Mio(P)) rfx({ k: 't3mesa', x: P.x, y: P.y, r: 150, life: 1.1 }); zones.push({ type: 'banquet', x: P.x, y: P.y, r: 150, t: 0, life: 6, tick: 0 });
    for (let w = 0; w < 2; w++) later(w * 0.4, () => {
      for (let i = 0; i < 24; i++) later((i % 8) * 0.022, () => bulletOut(P.x, P.y, i * TAU / 24 + w * 0.13, 650, P.c.dmg * P.wDmg * 1.5,
        { life: 1.0, hitsLeft: 3, r: 5, color: '#e5e7eb', knock: 8, style: 'knife', burn: P.burnKnives ? 10 : 0 }));   // salen en tres brazos que giran, no en una corona rígida
      sfx('knife');
    });
  }
}

function bolaChoca(b) {   // la bola gigante de una ulti topa con un obstáculo: suelta ahí su estallido final, una sola vez y solo a quien no tenga nada en medio
  const v = Math.hypot(b.vx, b.vy) || 1, B = b.endBoom; let x = b.x, y = b.y; for (let i = 0; i < 12 && obstacleAt(x, y); i++) { x -= b.vx / v * 6; y -= b.vy / v * 6; }
  rings.push({ x, y, r: 0, max: B.r, t: 0, life: 0.4, color: b.color }); sfx('boom'); game.shake = Math.max(game.shake, B.r > 110 ? 8 : 3);
  for (const e of enemies.slice()) { if (e.dead || d2(e.x, e.y, x, y) >= (B.r + e.r) ** 2) continue; const d = Math.hypot(e.x - x, e.y - y) || 1, k = Math.max(0, d - e.r * 0.8) / d; if (!losBlocked(x, y, x + (e.x - x) * k, y + (e.y - y) * k)) damageEnemy(e, B.dmg * P.wDmg); }
}
function explosionAt(x, y, base, radius, color, quiet) {
  radius = radius || 95; const en3 = t3Boom(x, y, radius, color);   // 178-tresd-golpes.js
  rings.push({ x, y, r: 0, max: radius, t: 0, life: EF_BOOM, color: color || '#fb923c', pj: P && P.c ? P.c.id : '' });
  if (!en3) burst(x, y, color || '#fb923c', Math.min(30, 8 + radius / 10), radius * 2.2, 3);
  for (const e of enemies) {
    if (!e.dead && d2(e.x, e.y, x, y) < (radius + e.r) * (radius + e.r)) damageEnemy(e, base);
  }
  if (!quiet) { game.shake = Math.max(game.shake, radius > 110 ? 8 : 3); sfx(color === EF_NATA ? 'tarta' : 'boom'); }
}
function jagged(x0, y0, x1, y1, n) {   // puntos de un rayo en zigzag entre dos puntos
  return efRayoPts(x0, y0, x1, y1, Math.random() * 90, Math.min(38, Math.hypot(x1 - x0, y1 - y0) * 0.26), n).map(p => ({ x: p[0], y: p[1] }));
}
function lightningAt(x, y, base) {
  stats.bolts++;
  const pts = [];
  const px = x + rand(-60, 60), py = cam.y - 30, steps = 9;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    pts.push({ x: i === steps ? x : px + (x - px) * f + rand(-22, 22), y: py + (y - py) * f });
  }
  if (t3Mio(P)) rfx({ k: 't3rayo', x, y, r: 120, s: Math.floor(Math.random() * 90), life: 0.75 });   // 178-tresd-golpes.js
  bolts.push({ pts, t: 0, life: 0.22 });
  rings.push({ x, y, r: 0, max: 120, t: 0, life: 0.25, color: '#93c5fd', _pj: 'tronador' });   // donde cae un rayo, arcos eléctricos
  if (P && P.c && P.c.id === 'tronador') tdStrike(x, y);   // los rayos de Thor caen con más fuerza (82-thor.js)
  for (const e of enemies) {
    if (!e.dead && d2(e.x, e.y, x, y) < (120 + e.r) * (120 + e.r)) damageEnemy(e, base * 1.5);
  }
  sfx('zap');
}
function bomb() {
  rings.push({ x: P.x, y: P.y, r: 0, max: Math.max(VW, VH), t: 0, life: 0.6, color: '#fdba74' });
  game.shake = 14;
  for (const e of enemies) {
    if (e.dead || !onScreen(e, 60)) continue;
    damageEnemy(e, e.type === 'jefe' ? Math.round(e.maxHp * 0.2) : Math.ceil(e.hp), true);
  }
  ebullets.length = 0;
  sfx('boom');
}

// daño del rayo atómico sobre todo lo que toca
function beamDamage(ox, oy, ang, len, width, dmg, eatBullets) {
  len = rayClip(ox, oy, ang, len);   // los rayos se paran en las paredes
  const cs = Math.cos(ang), sn = Math.sin(ang);
  for (const e of enemies) {
    if (e.dead) continue;
    const dx = e.x - ox, dy = e.y - oy;
    const along = dx * cs + dy * sn;
    if (along < -e.r || along > len + e.r) continue;
    if (Math.abs(dx * sn - dy * cs) < width / 2 + e.r) {
      damageEnemy(e, dmg);
      if (e.type !== 'jefe') { e.x += cs * 6; e.y += sn * 6; }
    }
  }
  if (eatBullets) {
    for (const b of ebullets) {
      const dx = b.x - ox, dy = b.y - oy, along = dx * cs + dy * sn;
      if (along > 0 && along < len && Math.abs(dx * sn - dy * cs) < width / 2 + b.r) b.dead = true;
    }
  }
}
function beamWidthNow() { return 34 * (P.beamThin ? 0.32 : P.beamWidth); }
function beamDpsNow() { return 300 * P.beamDmg * (P.beamThin ? 2.6 : 1); }

// puntos de la cola del kaiju (se mueve como la cola de un gato)
function kaijuTail(x, y, a, t, aimAng) {
  const pts = [];
  let ang = a + Math.PI;
  let px = x + Math.cos(ang) * 10, py = y + Math.sin(ang) * 10;
  pts.push({ x: px, y: py });
  for (let i = 1; i <= 9; i++) {
    ang += Math.sin(t * 1.6 - i * 0.7) * 0.13 + Math.sin(t * 0.55) * 0.03;
    if (aimAng !== undefined) ang += angDiff(aimAng, ang) * 0.4;
    px += Math.cos(ang) * 4.4; py += Math.sin(ang) * 4.4;
    pts.push({ x: px, y: py });
  }
  return pts;
}
function kaijuTailTip() {
  if (P.c.id === 'kaiju' && gzOf(P) === 'shin') return gzTailTip(P);   // la cola suelta de Shin (84-godzilla.js)
  const b = P.breath;
  const aim = b && b.phase === 'fire' && (P.tailBeam || b.tail) ? b.tailAng : undefined;
  const pts = kaijuTail(0, 0, P.angle, game.t, aim), tip = pts[pts.length - 1], K = P.c.r / 14 * gzVis(P);
  return { x: P.x + tip.x * K, y: P.y + tip.y * K };
}

function updateAbilities(dt) {
  // embestida / esquiva / giro
  if (P.dash) {
    const d = P.dash;
    d.t -= dt;
    if (d.charge && obstacleAt(P.x + d.vx * dt * 3, P.y + d.vy * dt * 3)) { d.t = 0; game.shake = Math.max(game.shake, 10); if (P.c.id === 'escopetera') gpEstampa(d); else burst(P.x, P.y, '#a8a29e', 12, 200, 4); sfx('wall'); }   // se estampa contra la pared
    mueveCuerpo(P, d.vx * dt, d.vy * dt);
    if (d.charge) {   // embestida: polvo, temblor y arrastra a los que ha pillado delante
      const sp = Math.hypot(d.vx, d.vy), ux = d.vx / sp, uy = d.vy / sp; d.dustT = (d.dustT || 0) - dt;
      if (d.dustT <= 0 && P.c.id === 'escopetera') { d.dustT = 0.045; const s2 = d.lado = -(d.lado || 1); rfx({ k: 'gppolvo', x: P.x - ux * P.r * 0.9 + uy * s2 * P.r * 0.7, y: P.y - uy * P.r * 0.9 - ux * s2 * P.r * 0.7, vx: -ux * 50 - uy * s2 * -24, vy: -uy * 50 + ux * s2 * -24, drag: 0.1, r: rand(12, 18), life: rand(0.4, 0.6), s: Math.floor(Math.random() * 90) }); }
      else if (d.dustT <= 0) { d.dustT = 0.03; for (const s2 of [-1, 1]) particles.push({ x: P.x - ux * P.r + uy * s2 * P.r * 0.8, y: P.y - uy * P.r - ux * s2 * P.r * 0.8, vx: -ux * 60 + rand(-30, 30), vy: -uy * 60 + rand(-30, 30), t: 0, life: 0.5, color: 'rgba(168,162,158,.7)', size: rand(6, 10) }); particles.push({ x: P.x + ux * P.r, y: P.y + uy * P.r, vx: ux * 40, vy: uy * 40, t: 0, life: 0.2, color: d.col, size: 7 }); }
      game.shake = Math.max(game.shake, 2.5);
      for (const e of d.carry) if (!e.dead) { const off = e.carryOff || 0; e.x = P.x + ux * (P.r + e.r + 6) - uy * off; e.y = P.y + uy * (P.r + e.r + 6) + ux * off; }
    } else particles.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: 0, life: 0.25, color: P.c.color, size: 10 });
    if (d.charge && d.dmg > 0) {
      const sp = Math.hypot(d.vx, d.vy), ux = d.vx / sp, uy = d.vy / sp;
      for (const e of enemies) { if (e.dead || d.hit.includes(e) || d2(e.x, e.y, P.x, P.y) > (P.r + e.r + 14) ** 2) continue; d.hit.push(e); damageEnemy(e, d.dmg); stun(e, d.stun); if (e.type !== 'jefe') { e.carryOff = clamp((e.x - P.x) * -uy + (e.y - P.y) * ux, -P.r, P.r); d.carry.push(e); } if (P.c.id === 'escopetera') gpArrolla(e, Math.atan2(uy, ux)); else burst(e.x, e.y, d.col, 6, 160, 3); sfx('punch'); }
    } else if (d.dmg > 0) {
      const sp = Math.hypot(d.vx, d.vy);
      for (const e of enemies) {
        if (e.dead || d.hit.includes(e)) continue;
        if (d2(e.x, e.y, P.x, P.y) < (P.r + e.r + 12) ** 2) { d.hit.push(e); onHit(e, d.dmg, d.vx / sp, d.vy / sp, d.knock || 30); }
      }
    }
    if (d.t <= 0) {
      P.dash = null;
      P.hurtCd = Math.max(P.hurtCd, 0.25);
      if (d.charge) { for (const e of d.carry) if (!e.dead) { e.x += d.vx * 0.12; e.y += d.vy * 0.12; } if (d.onEnd) d.onEnd(); }
      if (P.c.id === 'escopetera') {
        if (d.charge) gpFrena(d); if (P.dashExplode) explosionAt(P.x, P.y, 50, 150, '#fb923c');
        if (P.tacticalReload) { P.reloading = false; P.ammo = magSize(); sfx('reload'); }
      }
      if (P.c.id === 'centella') {
        if (P.sonic) explosionAt(P.x, P.y, 25 * P.wDmg, 90, '#facc15', true);
        if (P.chainDash && stats.kills > d.kills0) P.fireCd = 0;
      }
    }
  }

  // rayo atómico: placas que se iluminan desde la cola, la boca absorbe energía y suelta el rayo
  if (P.breath) {
    const b = P.breath;
    b.t -= dt;
    if (b.phase === 'charge') {
      if (!b.chargeSnd) { b.chargeSnd = true; sfx('charge', b.t); }
      b.ang = P.angle;
      const prog = 1 - b.t / b.total;
      if (prog > 0.55 && P.c.id !== 'kaiju') {        // la boca absorbe energía (cada Godzilla lo hace a su manera en 84-godzilla.js)
        const mx = P.x + Math.cos(P.angle) * (P.r + 3), my = P.y + Math.sin(P.angle) * (P.r + 3);
        for (let i = 0; i < 3; i++) {
          const a = P.angle + rand(-0.9, 0.9), r = rand(28, 60);
          const sx = mx + Math.cos(a) * r, sy = my + Math.sin(a) * r;
          particles.push({ x: sx, y: sy, vx: (mx - sx) * 5.5, vy: (my - sy) * 5.5, t: 0, life: 0.18, color: b.pal === 'red' || P.redMode > 0 ? '#fca5a5' : P.pinkMode ? '#fbcfe8' : '#bfdbfe', size: 2.5 });
        }
      }
      if (b.t <= 0) {
        b.phase = 'fire';
        b.t = b.total = (b.fireT || (P.c.id === 'guerrero' ? 1.6 : 3)) + P.beamExtra;
        const n = nearestEnemy(P.x, P.y, 900);
        b.tailAng = n ? Math.atan2(n.y - P.y, n.x - P.x) : P.angle + Math.PI;
        const mx = P.x + Math.cos(P.angle) * 18, my = P.y + Math.sin(P.angle) * 18;
        if (P.c.id !== 'kaiju') rings.push({ x: mx, y: my, r: 0, max: 70, t: 0, life: 0.3, color: P.pinkMode ? '#f472b6' : P.redMode > 0 ? '#f87171' : '#93c5fd' });
        sfx('beam', b.t);
        game.shake = 9;
      }
    } else {
      b.len = Math.min(b.maxLen || 950, b.len + dt * (b.maxLen ? 7000 : 4000));
      b.len = rayClip(P.x + Math.cos(b.ang) * (b.eye || 14), P.y + Math.sin(b.ang) * (b.eye || 14), b.ang, b.len);
      const turn = 1.4 * dt;
      if (!b.fixed) b.ang += clamp(angDiff(P.angle, b.ang), -turn, turn);
      if (P.tailBeam || b.tail) {
        const n = nearestEnemy(P.x, P.y, 900);
        if (n) b.tailAng += clamp(angDiff(Math.atan2(n.y - P.y, n.x - P.x), b.tailAng), -4 * dt, 4 * dt);
      }
      b.tick -= dt;
      if (b.tick <= 0) {
        b.tick = 0.15;
        const w = beamWidthNow() * (b.fixed ? 0.8 + b.mult * 0.3 : 1) * (b.wide || 1), dmg = beamDpsNow() * 0.15 * (b.mult || 1);
        beamDamage(P.x + Math.cos(b.ang) * (b.eye || 14), P.y + Math.sin(b.ang) * (b.eye || 14), b.ang, b.len, w, dmg, true);
        if (P.tailBeam || b.tail) { const tip = kaijuTailTip(); beamDamage(tip.x, tip.y, b.tailAng, b.len * 0.8, w * 0.6, dmg * 0.6, true); }
      }
      game.shake = Math.max(game.shake, 3);
      if (b.t <= 0) P.breath = null;
    }
  }

  // solo de guitarra
  if (P.solo) {
    const s = P.solo;
    s.t -= dt; s.noteT -= dt;
    while (s.noteT <= 0) {
      s.noteT += beatLen() / 4;
      const a = s.ang; s.ang += 0.62;
      bulletOut(P.x, P.y, a, 520, 14, { life: 1.2, hitsLeft: 2, r: 8, color: FRETS[s.i % 5], knock: 8, style: 'note' });
      sfx('note', s.i);
      s.i++;
    }
    if (s.t <= 0) P.solo = null;
  }

  // ultis con duración
  const u = P.ultBuff;
  if (u) {
    u.t -= dt;
    if (u.id === 'frenzy') {
      u.acc -= dt;
      while (u.acc <= 0) {
        u.acc += 0.09; u.rot += 0.21;
        for (let k = 0; k < 8; k++) bulletOut(P.x, P.y, u.rot + k * TAU / 8, 720, P.c.dmg * P.wDmg, { life: 0.8, hitsLeft: 2 + P.pierce, r: 4, color: '#e5e7eb', knock: 3, style: 'dart' });
        sfx('dart');
      }
    } else if (u.id === 'storm') {
      u.acc -= dt;
      while (u.acc <= 0) {
        u.acc += 0.22;
        const list = enemies.filter(e => !e.dead && onScreen(e, -10));
        const e = list.length ? list[Math.floor(Math.random() * list.length)] : null;
        if (e) lightningAt(e.x, e.y, 40 * P.wDmg);
      }
    } else if (u.id === 'blades' || u.id === 'flurry') {
      u.acc -= dt;
      while (u.acc <= 0) {
        u.acc += u.id === 'flurry' ? 0.13 : 0.15; u.rot += 1.9;
        const range = (u.id === 'flurry' ? 115 : 130) * P.reachMult;
        const flash = u.id === 'flurry' && Math.random() < 0.4;
        const hl = coneHit(range, TAU, (P.c.id === 'titan' ? 30 : 20) * P.wDmg * (flash ? 2.5 : 1), 12, true);
        if (P.c.id === 'caballerito') for (const e of hl) e.flash = Math.min(e.flash || 0, 0.03);   // el ciclón golpea muy seguido: destello corto para que no se queden blancos
        if (flash) { bolts.push({ pts: [{ x: P.x + rand(-60, 60), y: P.y + rand(-60, 60) }, { x: P.x + rand(-60, 60), y: P.y + rand(-60, 60) }], t: 0, life: 0.2, dark: true }); }
        slashes.push({ x: P.x, y: P.y, ang: u.rot, arc: 2.6, range, t: 0, life: 0.16, style: P.c.id === 'caballerito' ? 'sword' : 'claw', flip: 1, follow: true });
        sfx(P.c.id === 'caballerito' ? 'sword' : 'claw');
      }
    }
    if (u.t <= 0) P.ultBuff = null;
  }
  if (P.redMode > 0) P.redMode -= dt;
  if (P.boost > 0) P.boost -= dt;
  if (P.tripleT > 0) P.tripleT -= dt;
  if (P.stealth > 0) P.stealth -= dt;
  if (P.curse > 0) P.curse -= dt;
  if (P.huntT > 0) { P.huntT -= dt; if (P.huntT <= 0) P.huntCombo = 0; }
  if (P.kiCharge) P.kiCharge.t = Math.min(3, P.kiCharge.t + dt);
  // Forjadora: sierra gigante que sigue al ratón
  if (P.saw) {
    const s = P.saw, m = mouseWorld();
    s.t -= dt; s.rot += dt * 14;
    const dx = m.x - s.x, dy = m.y - s.y, d = Math.hypot(dx, dy);
    if (d > 4) { const sp = Math.min(d * 6, 650); s.x += dx / d * sp * dt; s.y += dy / d * sp * dt; }
    s.tick -= dt;
    if (s.tick <= 0) { s.tick = 0.12; for (const e of enemies) if (!e.dead && d2(e.x, e.y, s.x, s.y) < (42 + e.r) ** 2) { damageEnemy(e, 14 * P.wDmg); if (e.type !== 'jefe') { e.x += dx / (d || 1) * 6; e.y += dy / (d || 1) * 6; } } }
    if (s.t <= 0) P.saw = null;
  }
  // Jardinero: brotes girando alrededor
  if (P.orbiters) {
    const o = P.orbiters; o.t -= dt; o.ang += dt * 3; o.tick -= dt;
    if (o.tick <= 0) {
      o.tick = 0.2;
      for (let i = 0; i < o.n; i++) {
        const a = o.ang + i * TAU / o.n, r = 70 + (i % 2) * 40, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r;
        for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (14 + e.r) ** 2) { damageEnemy(e, 12 * P.wDmg); applySprout(e, SPROUTS[i % SPROUTS.length].id, x, y); }
      }
    }
    if (o.t <= 0) P.orbiters = null;
  }
  // ultis con impulso: te quedas quieto cargando y luego se suelta
  if (P.windup) {
    const w = P.windup; w.t -= dt;
    const fx = P.x + Math.cos(P.angle) * 24, fy = P.y + Math.sin(P.angle) * 24;
    if (w.kind === 'arrow') { const a = Math.random() * TAU; particles.push({ x: fx + Math.cos(a) * 30, y: fy + Math.sin(a) * 30, vx: -Math.cos(a) * 120, vy: -Math.sin(a) * 120, t: 0, life: 0.25, color: Math.random() < 0.5 ? '#f97316' : '#111', size: 4 }); }
    else if (w.kind === 'prodigio') { game.shake = Math.max(game.shake, 2 + (1 - w.t / w.total) * 4); if (P.c.id === 'prodigio' && Math.random() < 0.9) { const a = Math.random() * TAU, r = rand(14, 34); bolts.push({ pts: [{ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r }, { x: P.x + Math.cos(a + 0.5) * (r + 18) + rand(-8, 8), y: P.y + Math.sin(a + 0.5) * (r + 18) + rand(-8, 8) }, { x: P.x + Math.cos(a + 0.9) * (r + 30), y: P.y + Math.sin(a + 0.9) * (r + 30) }], t: 0, life: 0.12, color: Math.random() < 0.7 ? '#4ade80' : '#facc15' }); } }
    else if (Math.random() < 0.8) { const a = Math.random() * TAU, r = rand(150, 300); particles.push({ x: P.x + Math.cos(a) * r, y: P.y - 90 + Math.sin(a) * r, vx: -Math.cos(a) * r * 1.5, vy: -Math.sin(a) * r * 1.5, t: 0, life: 0.6, color: '#7dd3fc', size: 4 }); }
    if (w.t <= 0) {
      P.windup = null;
      if (w.kind === 'sphere') {
        const m = mouseWorld();
        markers.push({ x: m.x, y: m.y, t: 0, life: 0.7, r: 300, color: '#38bdf8', sphere: true, x0: P.x, y0: P.y - 120 });
        later(0.7, () => { explosionAt(m.x, m.y, 500, 300, '#7dd3fc'); game.shake = 20; P.transform = 15; cutin('¡TRANSFORMACIÓN!', ''); });
      } else if (w.kind === 'arrow') {
        bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle, 950, 120 * P.wDmg, {
          life: 1.2, r: 10, color: '#f97316', knock: 30, style: 'firearrow', hitsLeft: 1, boom: { r: 170, k: 1.3, cuts: true, pillar: true }, burn: 15 });
        sfx('zap'); sfx('dash');
      } else {
        const range = w.range || 620, arc = w.arc || 1.0;
        coneHit(range, arc, (w.dmg || 700) * P.wDmg, 160, false);
        slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: 0.5, style: 'shock', color: P.c.color });
        if (P.c.id === 'prodigio') { zones.push({ type: 'dekuSmash', x: P.x, y: P.y, r: range, range, arc, ang: P.angle, t: 0, life: 0.7 }); rings.push({ x: P.x, y: P.y, r: 0, max: 260, t: 0, life: 0.5, color: '#4ade80' }, { x: P.x, y: P.y, r: 0, max: 180, t: 0, life: 0.4, color: '#facc15' }); for (let k = 0; k < 40; k++) { const aa = P.angle + rand(-arc / 2, arc / 2), sp = rand(300, 900); particles.push({ x: P.x, y: P.y, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, t: 0, life: 0.6, color: ['#4ade80', '#facc15', '#ffffff', '#ef4444'][k % 4], size: 5 }); } game.shake = 34; game.flash = 0.35; }
        if (P.c.id === 'elastico') { slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 0.6, range, t: 0, life: 0.7, style: 'stretch', flip: 1, follow: true, big: 4.5 }); lfAplasta(P, range); }   // puño gigante de goma, y el suelo reventado donde llega
        else slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 0.6, range: 90, t: 0, life: 0.25, style: 'punch', flip: 1, follow: true });
        game.shake = 24; game.flash = 0.15; sfx('punch'); sfx('boom');
      }
    }
  }
  if (P.transform > 0) { P.transform -= dt; if (Math.random() < 0.5) particles.push({ x: P.x + rand(-14, 14), y: P.y + 10, vx: 0, vy: -120, t: 0, life: 0.4, color: '#fde047', size: 4 }); }
  if (P.rushBuff > 0) P.rushBuff -= dt;
  // Cazador: el cañón del hombro fija al enemigo más cercano y le dispara
  if (P.shoulder > 0) {
    P.shoulderT -= dt;
    if (P.shoulderT <= 0) {
      const e = nearestEnemy(P.x, P.y, 600);
      P.shoulderT = e ? 1.3 / P.shoulder : 0.3;
      if (e) shoulderShot(e, 35 * P.shoulder);
    }
  }

  // Centella: cargando la embestida
  if (P.spinCharge) {
    P.spinCharge.t = Math.min(6, P.spinCharge.t + dt * P.chargeRate);
    if (Math.random() < 0.6) { const a = Math.random() * TAU; particles.push({ x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 30, vx: -Math.cos(a) * 90, vy: -Math.sin(a) * 90, t: 0, life: 0.3, color: '#fde047', size: 3 }); }
  }
  // Centella: lanzada hacia el ratón arrasando
  if (P.rush) {
    const r = P.rush, m = mouseWorld();
    if (P.c.id === 'come') P.chomp = 0.2;
    r.t -= dt;
    const dx = m.x - P.x, dy = m.y - P.y, d = Math.hypot(dx, dy);
    const rsp = r.speed || 700;
    if (d > 8) { const pa = Math.min(d, rsp * dt); mueveCuerpo(P, dx / d * pa, dy / d * pa); }
    if (!r.cart && P.c.id !== 'centella' && P.c.id !== 'paragon' && P.c.id !== 'garras') particles.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: 0, life: 0.35, color: r.color || '#facc15', size: 14 });   // el carrito deja marcas de ruedas (31-arrendajo.js)
    if (r.water && !r.dragon) for (let k = 0; k < 2; k++) { const a = game.t * 14 + k * 1.6; particles.push({ x: P.x + Math.cos(a) * 12, y: P.y + Math.sin(a) * 12, vx: rand(-30, 30), vy: rand(-30, 30), t: 0, life: 0.4, color: k % 2 ? '#e0f2fe' : '#0ea5e9', size: 5 }); }   // el dragón salpica por los lados (efCabezaAgua)
    if (r.fire) { P.trailT = (P.trailT || 0) - dt; if (P.trailT <= 0) { P.trailT = 0.05; zones.push({ type: 'trail', a: P.angle, x: P.x, y: P.y, r: 24, t: 0, life: 1.8, tick: 0, dps: 35 * P.wDmg }); } }
    if (r.karate) for (let k = 0; k < (OPT.fx === 'bajo' ? 1 : 3); k++) rfx({ k: 'pompa', x: P.x + rand(-16, 16), y: P.y + rand(-16, 16), vx: rand(-34, 34), vy: rand(-46, 12), drag: 0.5, life: rand(0.7, 1.5), s: rand(4, 13), sd: Math.random() * 9 });   // reguero de pompas de jabón
    if (r.karate) for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (P.r + e.r + 16) ** 2) stun(e, 0.8);
    if (r.drill && Math.random() < 0.7) particles.push({ x: P.x + Math.cos(P.angle) * 40, y: P.y + Math.sin(P.angle) * 40, vx: rand(-120, 120), vy: rand(-120, 120), t: 0, life: 0.25, color: '#fde047', size: 3 });
    if (r.kick) { r.kickT = (r.kickT || 0) - dt; if (r.kickT <= 0) { r.kickT = 0.16; slashes.push({ x: P.x, y: P.y, ang: game.t * 20, arc: TAU, range: 62, t: 0, life: 0.16, style: 'kick', flip: 1, follow: true }); } }
    for (const e of enemies) {
      if (e.dead || d2(e.x, e.y, P.x, P.y) > (P.r + e.r + (r.dragon ? 55 : 16)) ** 2) continue;
      const last = r.hitT.get(e) || -9;
      if (game.t - last < 0.3) continue;
      r.hitT.set(e, game.t);
      const ex = e.x - P.x, ey = e.y - P.y, el = Math.hypot(ex, ey) || 1;
      onHit(e, (r.dmg || 32) * P.wDmg, ex / el, ey / el, 45);
    }
    if (r.t <= 0) { P.rush = null; P.hurtCd = Math.max(P.hurtCd, 0.4); if (P.sonic) explosionAt(P.x, P.y, 40 * P.wDmg, 120, '#facc15', true); if (r.dragon) { explosionAt(P.x, P.y, 130 * P.wDmg, 220, '#38bdf8'); game.shake = 14; } }
  }
  // Tinta: fantasma que gira a tu alrededor
  if (P.ghost) {
    const gh = P.ghost;
    gh.t -= dt; gh.ang += dt * 2.6;
    const tx = P.x + Math.cos(gh.ang) * 120, ty = P.y + Math.sin(gh.ang) * 120;
    gh.x += (tx - gh.x) * Math.min(1, dt * 8); gh.y += (ty - gh.y) * Math.min(1, dt * 8);
    gh.tick -= dt;
    if (gh.tick <= 0) {
      gh.tick = 0.2;
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, gh.x, gh.y) < (48 + e.r) ** 2) damageEnemy(e, 26 * P.wDmg);
    }
    if (gh.t <= 0) P.ghost = null;
  }
  // Tinta: chorro de tinta
  if (P.inkBeam) {
    const b = P.inkBeam;
    b.t -= dt;
    b.len = Math.min(900, b.len + dt * 3500);
    b.len = rayClip(P.x, P.y, b.ang, b.len);
    b.ang += clamp(angDiff(P.angle, b.ang), -2 * dt, 2 * dt);
    b.tick -= dt;
    if (b.tick <= 0) { b.tick = 0.15; beamDamage(P.x, P.y, b.ang, b.len, 42, 240 * P.wDmg * 0.15, true); }
    game.shake = Math.max(game.shake, 2);
    if (b.t <= 0) P.inkBeam = null;
  }
  if (P.forgeHold) { P.forgeHold.t += dt; if (P.forgeHold.t >= 0.6) openForge(); }
  // escudo del paladín: se gasta al recibir golpes y se recarga bajado
  const bMax = 500 + P.barrierExtra;
  if (P.barrier > 0) { if (P.barrierHp <= 0) { P.barrier = 0; P.barrierHp = 0; addText(P.x, P.y - 40, '¡Escudo roto!', '#7dd3fc', 16, true); } }
  else P.barrierHp = Math.min(bMax, P.barrierHp + 70 * dt);
  if (P.sawOn > 0) P.sawOn -= dt;
  if (P.timeStop > 0) P.timeStop -= dt;
  if (P.spinSaw) {   // peonza de motosierras
    const sp = P.spinSaw; sp.t -= dt; sp.rot += dt * 16; sp.tick -= dt;
    if (sp.tick <= 0) { sp.tick = 0.12; coneHit(95 * P.reachMult, TAU, 14 * P.wDmg, 18, true); sfx('saw'); }
    if (sp.t <= 0) P.spinSaw = null;
  }
  if (P.fireBreath) {   // aliento de fuego
    const fb = P.fireBreath; fb.t -= dt; fb.tick -= dt;
    const mx2 = P.x + Math.cos(P.angle) * (P.r + 4), my2 = P.y + Math.sin(P.angle) * (P.r + 4);
    if (!artGet('fx-fuego')) for (let k = 0; k < 5; k++) { const aa = P.angle + rand(-0.32, 0.32), sp2 = rand(380, 620); particles.push({ x: mx2, y: my2, vx: Math.cos(aa) * sp2, vy: Math.sin(aa) * sp2, t: 0, life: 0.42, color: Math.random() < 0.5 ? '#f97316' : '#fde047', size: 9 }); }
    if (fb.tick <= 0) { fb.tick = 0.12; coneHit(230, 0.7, 16 * P.wDmg, 6, false, undefined, { burn: 12 * P.burnMult, dotT: 3 }); }
    if (fb.t <= 0) P.fireBreath = null;
  }
  if (P.gatling > 0) P.gatling -= dt;
  P.histT -= dt;
  if (P.histT <= 0) { P.histT = 0.1; P.hist.push({ x: P.x, y: P.y, hp: P.hp }); if (P.hist.length > 30) P.hist.shift(); }
  if (P.permMinions) {   // Ejército fiel: siempre hay brotes acompañándote
    P.minionT = (P.minionT || 0) - dt;
    if (P.minionT <= 0 && minions.filter(mn => mn.o === P).length < 8) {
      P.minionT = 2.5;
      const sp = SPROUTS[Math.floor(Math.random() * SPROUTS.length)], a = Math.random() * TAU;
      minions.push({ x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 30, kind: sp.id, color: sp.color, hp: 25, t: 1e9, cd: 0, bob: 0 });
    }
  }
  if (P.flight) { P.flight.t -= dt; if (P.flight.t <= 0) titanLand(); }
  if (P.turret) {   // torreta de energía
    const tr = P.turret; tr.t -= dt; tr.cd -= dt;
    const e = nearestEnemy(tr.x, tr.y, 520);
    if (e) { tr.ang = Math.atan2(e.y - tr.y, e.x - tr.x); if (tr.cd <= 0) { tr.cd = 0.35; bulletOut(tr.x + Math.cos(tr.ang) * 18, tr.y + Math.sin(tr.ang) * 18, tr.ang, 800, 12 * P.wDmg, { life: 0.8, r: 5, color: '#4ade80', knock: 4, style: 'plasma' }); } }
    if (tr.t <= 0) P.turret = null;
  }
}

function shoulderShot(e, dmg) {
  const sx = P.x + Math.cos(P.angle - 1.0) * 24, sy = P.y + Math.sin(P.angle - 1.0) * 24;   // boca del cañón del hombro izquierdo
  markers.push({ x: e.x, y: e.y, t: 0, life: 0.25, r: e.r + 10, color: '#ef4444', lock: true, target: e });
  bulletOut(sx, sy, Math.atan2(e.y - sy, e.x - sx), 900, dmg * P.dmgMult, { life: 1, r: 5, color: '#60a5fa', knock: 6, style: 'plasma', homing: 8, target: e, busca: 1 });
  if (P.c.id === 'cazador') ytCannonFx(sx, sy, Math.atan2(e.y - sy, e.x - sx));
  sfx('zap');
}

