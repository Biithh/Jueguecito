'use strict';
// =============================================================== daño a enemigos
function onHit(e, base, dx, dy, knock, extra) {
  const kb = (e.type === 'jefe' || e.type === 'golem' ? 0 : e.type === 'tanque' ? knock * 0.4 : knock) * (e.elite ? 0.5 : 1);
  e.x += dx * kb; e.y += dy * kb;
  damageEnemy(e, base);
  if (extra) {
    if (extra.burn) applyDot(e, extra.burn, extra.dotT || 3, extra.dotCol || '#f97316');
    if (extra.poison) applyDot(e, 12, 4, '#a3e635');
    if (extra.slow) e.slow = Math.max(e.slow, extra.slow);
    if (extra.sprout) applySprout(e, extra.sprout, extra.x, extra.y);
    if (extra.iceStun) stun(e, 0.5);
    if (extra.gbub) { stun(e, 2.5); e.frozen = 0; }
    if (extra.saltStun && Math.random() < 0.18) stun(e, 0.6);
    if (extra.frost && !(e.frozen > 0)) {   // tras varios impactos se congela del todo
      e.frost = (e.frost || 0) + (P.frostFast ? 2 : 1);
      if (e.frost >= 5) { e.frost = 0; e.frozen = 2.2; stun(e, 2.2); addText(e.x, e.y - e.r - 14, '¡Congelado!', '#a5f3fc', 13, true); }
    }
    if (extra.pull && e.type !== 'jefe') { const a = Math.atan2(e.y - P.y, e.x - P.x); e.x = P.x + Math.cos(a) * (P.r + e.r + 8); e.y = P.y + Math.sin(a) * (P.r + e.r + 8); stun(e, 1.2); }
    if (extra.boom) {
      if (extra.style === 'hadou' && P.c.id === 'vegeta') { const n = rings.length; explosionAt(extra.x, extra.y, base * extra.boom.k, extra.boom.r, extra.color || '#fde047', true); rings.splice(n, 1); vgBigBangBoom(extra.x, extra.y, extra.boom.r, P.ssjBlue); }   // Big Bang (88-vegeta.js)
      else if (extra.blEraser) { explosionAt(extra.x, extra.y, base * extra.boom.k, extra.boom.r, extra.color || '#4ade80', true); blEraserBoom(extra.x, extra.y, extra.boom.r); }   // Eraser Cannon (50-broly.js)
      else if (P.c.id === 'omni' && P.alienX) { const n = rings.length; explosionAt(extra.x, extra.y, base * extra.boom.k, extra.boom.r, extra.color || '#fde047', !extra.boom.cuts); rings.splice(n, 1); omPop(extra.x, extra.y, extra.boom.r); }   // láser de Alien X (89-omni.js)
      else explosionAt(extra.x, extra.y, base * extra.boom.k, extra.boom.r, extra.color || '#fde047', !extra.boom.cuts);
      if (extra.boom.pillar) firePillar(extra.x, extra.y);
      if (extra.boom.cuts) {   // estallido lleno de cortes
        for (let k = 0; k < 9; k++) slashes.push({ x: extra.x + rand(-40, 40), y: extra.y + rand(-40, 40), ang: Math.random() * TAU, arc: 1.4, range: rand(60, extra.boom.r), t: 0, life: 0.35, style: 'cursed', flip: k % 2 ? 1 : -1 });
        game.shake = Math.max(game.shake, 14);
      }
    }
  }
  const hunt = ultBuff('hunt');
  if (hunt) { P.huntCombo++; P.huntT = 1.5; }
  if (Math.random() < P.lightning) { if (P.c.id === 'jay') jyStrike(e.x, e.y, base, P.x, P.y); else lightningAt(e.x, e.y, base); }
  if (Math.random() < P.explode) explosionAt(e.x, e.y, base * 1.2, 95);
  if (!e.dead && Math.random() < P.freeze) { e.slow = 2; addText(e.x, e.y + e.r + 10, 'congelado', '#7dd3fc', 11); }
  if (Math.random() < P.lifesteal) heal(2);
  if (P.c.id === 'medico' && Math.random() < 0.5) heal(1.5 * (P.syrHeal || 1));
  if (P.c.id === 'zane') chillEnemy(e, 12);
  if (P.c.id === 'reyhielo') addFrost(e, 1);   // pasiva «Frío acumulado»
  if (P.c.id === 'dio') heal(0.6 * (P.dioSteal || 1));
  if (P.c.id === 'lich') applyDot(e, 8 * P.burnMult, 3, '#4ade80');
  if (P.bottle && Math.random() < P.bottle) stun(e, 0.5);
  if (P.c.id === 'gunter' && !(P.orga > 0) && !((e.glassT || 0) > game.t)) { e.glassT = game.t + 0.2; guGlassSplash(e); for (const o of enemies) if (o !== e && !o.dead && d2(o.x, o.y, e.x, e.y) < 60 * 60) damageEnemy(o, 8 * P.wDmg); for (let k = 0; k < 6; k++) { const a = Math.random() * TAU; particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, t: 0, life: 0.35, color: k % 2 ? '#86efac' : '#ecfdf5', size: 3 }); } }
  if (P.c.id === 'kai') { applyDot(e, 8 * P.burnMult, 3, '#f97316'); }
  if (P.c.id === 'broly') P.rage = Math.min(P.rageMax || 100, (P.rage || 0) + 2 * (P.rageFast || 1));
  if (P.coleLeg && !((P.coleCd || 0) > game.t)) { P.coleCd = game.t + 0.5; for (const o of enemies) if (o !== e && !o.dead && d2(o.x, o.y, e.x, e.y) < 90 * 90) damageEnemy(o, 20 * P.wDmg); burst(e.x, e.y, '#78716c', 6, 160, 4); }
  if (P.frozenDmg && e.frozen > 0 && !e.fzHit) { e.fzHit = true; damageEnemy(e, 10 * P.frozenDmg * P.wDmg); e.fzHit = false; }
  if (P.golemLeg && !((P.gstompCd || 0) > game.t)) { P.gstompCd = game.t + 0.5; for (const o of enemies) if (o !== e && !o.dead && d2(o.x, o.y, e.x, e.y) < 80 * 80) damageEnemy(o, 20 * P.wDmg); rings.push({ x: e.x, y: e.y, r: 0, max: 80, t: 0, life: 0.3, color: '#a8a29e' }); }
  if (P.c.id === 'escudera' && !((P.inspCd || 0) > game.t)) { P.inspCd = game.t + 0.35; healAround(P.x, P.y, 300, (4 + P.level * 0.5) * (P.inspPow || 1) * (P.rally > 0 ? 3 : 1), null); zones.push({ type: 'healpulse', x: P.x, y: P.y, r: 300, t: 0, life: 0.55, follow: true }); }
  sfx('hit');
}
function damageEnemy(e, base, fixed) {
  if (e.dead) return;
  if (e.inv > 0) return;   // jefe cambiando de fase: escudo
  if (e.guard > 0 && !fixed) { if (!((e.blkT || 0) > game.t)) { e.blkT = game.t + 0.4; addText(e.x, e.y - e.r - 12, 'Bloqueado', '#94a3b8', 11, true, 0.5); } return; }
  if (!fixed && OPT.fx !== 'bajo' && particles.length < 500 && !((e.sparkT || 0) > game.t)) { e.sparkT = game.t + 0.08; for (let k = 0; k < 3; k++) { const a = Math.random() * TAU, sp = rand(120, 300); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.22, color: k ? '#fef08a' : '#ffffff', size: 3 }); } }
  const night = !!ultBuff('night');
  const crit = !fixed && (night || P.stealth > 0 || Math.random() < P.critChance);
  const d = fixed ? base : base * P.dmgMult * (P.fury > 0 ? 2 : 1) * (P.pinkMode ? 1.45 : P.redMode > 0 ? 1.3 : 1) * (P.transform > 0 ? 1.4 : 1) * (ultBuff('full') ? 2 : 1)
    * (ultBuff('hunt') ? 1 + Math.min(1.5, P.huntCombo * 0.05) : 1) * (crit ? P.critDmg : 1) * dmgBonus();
  if (e.dhc !== undefined || e.dhBoss) { dhIceDamage(e, d, crit); return; }   // hielo del Reino Helado (130-deshielo.js)
  stats.damage += Math.min(d, Math.max(0, e.hp));
  e.hp -= d; e.flash = 0.08;
  Fulgor.hit(P,e,d,crit);
  if (e.dummy) { e.hitT = game.t; if (e.hp < 1) e.hp = 1; }
  if (crit) stats.crits++;
  if (d > stats.maxHit) stats.maxHit = d;
  if (OPT.nums === 'all' || (OPT.nums === 'crit' && crit)) Pulido.num(e, d, crit);
  if (game.mode && rule('cristal') && !fixed) { e.hp -= d; }   // cristal: todo hace el doble
  if (e.hp > 0 && P.execute && e.type !== 'jefe' && !e.dummy && !e.elite && e.hp < e.maxHp * P.execute) { e.hp = 0; addText(e.x, e.y - e.r - 14, '¡Ejecutado!', '#f87171', 12, true, 0.6); }
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  if (e.dhc !== undefined || e.dhBoss) { dhIceKill(e); return; }   // hielo del Reino Helado (130-deshielo.js)
  if (e.frozen > 0 || e._fz) { cubeShatter(e.x, e.y, e.r); e._fz = null; }   // si muere congelado, el cubo revienta
  if (e.dead) return;
  if (e.dummy) { e.hp = 1; e.hitT = game.t; return; }   // los muñecos no mueren
  e.dead = true;
  Pulido.die(e);   // se parte en trozos (pulido.js)
  stats.kills++;
  if (typeof KT !== 'undefined') KT.onKill(e);   // kits.js: «al matar» de los personajes del Elenco
  bestiaryAdd(e);
  if (!game.lobby) {   // pequeño premio visual y sonoro: estallido del color del enemigo y racha con tono que sube
    const col = (e.t && e.t.color) || '#fff', n = OPT.fx === 'bajo' ? 4 : 9;
    if (particles.length < 600) for (let k = 0; k < n; k++) { const a = Math.random() * TAU, sp = rand(90, 260); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: rand(0.3, 0.55), color: k % 3 ? col : '#ffffff', size: rand(3, 6) }); }
    rings.push({ x: e.x, y: e.y, r: e.r * 0.6, max: e.r * 2.4, t: 0, life: 0.22, color: '#ffffff' });
    const now = game.t; game.streak = now - (game.streakT || -9) < 1.6 ? (game.streak || 0) + 1 : 1; game.streakT = now;
    killChime(Math.min(game.streak, 14));
    if (game.streak >= 5 && game.streak % 5 === 0) { addText(e.x, e.y - e.r - 26, `×${game.streak}`, game.streak >= 20 ? '#f472b6' : game.streak >= 10 ? '#fb923c' : '#fde047', 15 + Math.min(10, game.streak / 3), true, 0.9); game.shake = Math.max(game.shake, 2); }
  }
  if (game.mode) { if (rule('explosivos') && e.type !== 'jefe') explosionAt(e.x, e.y, 30 + game.wave * 4, 85, '#f97316', true, 0); if (rule('vampiro')) for (const Q of players) if (!Q.dead) Q.hp = Math.min(Q.maxHp, Q.hp + 1); }
  const boss = e.type === 'jefe';
  // la ulti se carga eliminando enemigos
  // cada ulti cuesta más que la anterior: 45, 61, 76, 92... enemigos
  for (const Q of players) if (Q.lichFeed && !Q.dead && d2(Q.x, Q.y, e.x, e.y) < 350 * 350) Q.hp = Math.min(Q.maxHp, Q.hp + 3);
  lcHarvest(e);   // el alma vuela al Lich (30-lich.js)
  if (P.c.id === 'duo') { P.streak = (P.streak || 0) + 1; if (P.streak % 25 === 0) { addText(P.x, P.y - 50, `🔥 ¡Racha de ${P.streak}!`, '#f97316', 17, true, 1.1); P.streakFreeze = P.streakFreezeMax || 0; } }
  if (!ultLocked(P)) P.ult = Math.min(1, P.ult + (boss ? 0.5 : 1 / (ULT_KILLS * (1 + 0.35 * P.ults))) * P.ultMult * (P.c.id === 'embaucador' ? 0.7 : 1) * (P.c.id === 'pilota' && !P.mechOn ? 2.2 * (P.mechCallFast || 1) : 1));
  if (P.c.id === 'psiquico' && !boss) addEmo(0.8);
  if (P.c.id === 'minero') { mnXp(e, P); minerKill(boss, e.elite); }
  if (P.c.id === 'tusk') tuskKill();
  if (P.c.id === 'taladro') { const before = Math.floor((P.spiral || 0) / 50); P.spiral = (P.spiral || 0) + (boss ? 20 : 1) * (P.spiralRate || 1) * (P.spiralInf ? 2 : 1); if (Math.floor(P.spiral / 50) > before && (P.spiral < 525 || P.spiralInf)) addText(P.x, P.y - 50, '¡Poder espiral!', '#4ade80', 16, true, 0.9); }
  if (P.c.id === 'remolino') { P.fruit = (P.fruit || 0) + (boss ? 10 : 1) * (P.maskFast || 1); const need = P.fruitNeed || 30; while (P.fruit >= need) { P.fruit -= need; gainMask(); } }
  if (P.berserk > 0) P.hp = Math.min(P.maxHp, P.hp + 4);
  if (P.c.id === 'segador') { P.souls = (P.souls || 0) + (boss ? 25 : 1); if (Math.random() < 0.5) particles.push({ x: e.x, y: e.y, vx: (P.x - e.x) * 2, vy: (P.y - e.y) * 2, t: 0, life: 0.5, color: '#c7d2fe', size: 5 }); }
  if (P.ult >= 1 && !P.ultReadyShown) {
    P.ultReadyShown = true;
    addText(P.x, P.y - 56, '¡Ulti lista! Pulsa Q', P.c.color, 19, true, 1.6);
    sfx('ready');
  }
  burst(e.x, e.y, e.t.color, boss ? 60 : 10, boss ? 380 : 180, boss ? 6 : 3);
  if (decals.length > 220) decals.shift();
  decals.push({ x: e.x, y: e.y, r: e.r * rand(0.8, 1.3) * (boss ? 1.5 : 1), color: e.t.dark, t: 0, rot: Math.random() * TAU });
  if (boss) {
    stats.bosses++;
    for (let i = 0; i < 14; i++) gems.push({ x: e.x + rand(-70, 70), y: e.y + rand(-70, 70), v: 5, pull: false });
    spawnItemNear('cofre', e.x, e.y);
    rings.push({ x: e.x, y: e.y, r: 0, max: 260, t: 0, life: 0.7, color: '#c4b5fd' });
    game.shake = 16;
    game.boss = null;
    game.arena = null;
    ebullets.length = 0; hazards = [];
    for (const o of enemies) if (!o.dead && o !== e) killEnemy(o);
    if (game.mode === 'horda') { startRest(3, '¡Jefe derrotado!'); } else if (game.mode === 'jefes') { startRest(6, `¡Jefe ${stats.bosses} derrotado!`); } else startRest(10, '¡Jefe derrotado!');
    sfx('boom');
  } else {
    gems.push({ x: e.x, y: e.y, v: e.t.xp, pull: false });
    if (e.golden) { stats.goldBonus = (stats.goldBonus || 0) + 5; for (let k = 0; k < 3; k++) gems.push({ x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), v: 4, pull: false }); }
    else if (e.elite) for (let k = 0; k < 3; k++) gems.push({ x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), v: e.t.xp + 1, pull: false });
    if (e.type === 'babosa') for (const s of [-1, 1]) spawnEnemy('babosita', { x: e.x + s * 12, y: e.y + rand(-8, 8) });
    if (e.type === 'kamikaze' && !e.boomed) { e.boomed = true; explosionAt(e.x, e.y, 25, 80, '#f97316', true, 0); }
    const chance = e.elite ? 0.3 : e.type === 'tanque' || e.type === 'golem' ? 0.08 : 0.012;
    if (Math.random() < chance) {
      const list = Object.entries(ITEMS).filter(([k]) => k !== 'cofre' && k !== 'comida').map(([k, v]) => ({ k, w: v.w }));
      spawnItemNear(pickWeighted(list).k, e.x, e.y);
    } else if (P.foodChance > 0 && Math.random() < P.foodChance) spawnItemNear('comida', e.x, e.y);
  }
  sfx('kill');
}
function kamikazeBoom(e) {
  e.boomed = true;
  rings.push({ x: e.x, y: e.y, r: 0, max: 85, t: 0, life: 0.35, color: '#f97316' });
  burst(e.x, e.y, '#fb923c', 18, 260, 4);
  for (const Q of alivePlayers()) if (d2(Q.x, Q.y, e.x, e.y) < (85 + Q.r) ** 2) withPlayer(Q, () => { if (P.hurtCd <= 0 && !invulnerable()) hurt(e.t.boomDmg * e.dmgScale); });
  for (const o of enemies) if (!o.dead && o !== e && d2(o.x, o.y, e.x, e.y) < 85 * 85) damageEnemy(o, 30);
  game.shake = Math.max(game.shake, 6);
  sfx('boom');
  killEnemy(e);
}
function hurt(dmg) {
  if (game.lobby) { dmg = Math.min(dmg, Math.max(0, P.hp - 1)); P.lobbyHurtT = game.t; if (dmg <= 0) return; }
  if (P.mantle > 0) { P.mantle--; P.hurtCd = 1; addText(P.x, P.y - 34, 'Manto sagrado', '#fef9c3', 14, true, 0.8); rings.push({ x: P.x, y: P.y, r: 0, max: 60, t: 0, life: 0.35, color: '#fef9c3' }); return; }
  if (P.nuAn > 0) { P.nuAn = 0; P.hurtCd = 1.2; Nuevas.zona('anillosfuera', P.x, P.y, 60, 1.3); addText(P.x, P.y - 34, '¡Los anillos!', '#fde047', 14, true, 0.8); sfx('coin'); return; }   // Sonic: un anillo le salva de un golpe
  { const h = AIX[P.c.id] && !P.c.skin && AIX[P.c.id].herida; if (h) { dmg = h(dmg); if (!(dmg > 0)) return; } }   // variantes.js: esquivar o aguantar
  if (P.c.id === 'huesos' && Math.random() < (P.badTime ? 0.7 : 0.5)) { boneDodge(); return; }   // esquiva
  if (P.c.id === 'sentry' && P.ktF === 'void' && P.ktFT > 0) dmg *= 0.35;   // The Void
  if (P.war > 0) dmg *= 0.35;   // la máquina de guerra apenas nota los golpes
  if (P.golemLeg) dmg *= 0.6;
  if (P.c.id === 'kaiju') dmg *= gzArmor(P);   // Shin en 3.ª forma apenas nota los golpes
  if (P.c.id === 'omni' && P.alien >= 0) { const A = ALIENS[P.alien]; if (A.dodge && Math.random() < A.dodge) { addText(P.x, P.y - 30, '¡Fallo!', '#e5e7eb', 13, true, 0.5); P.hurtCd = 0.4; return; } dmg *= A.def; }
  if (P.c.id === 'verde') P.ira = Math.min(100, (P.ira || 0) + dmg * 1.5 * (P.iraFast || 1));
  if (P.c.id === 'sonrisa') { if (P.trueForm > 0) dmg *= 0.5; else P.grin = Math.max(0, (P.grin || 0) - 0.5); }
  if (P.c.id === 'garras' && P.secondLife && P.hp - dmg <= 0) { P.secondLife = false; P.hp = P.maxHp * 0.5; P.hurtCd = 2; cutin('¡Factor curativo!', 'Te levantas otra vez'); return; }
  if (P.c.id === 'remolino' && P.masks > 0) { P.masks--; P.hurtCd = 1; addText(P.x, P.y - 34, '¡La máscara te protege!', '#fde047', 14, true, 0.8); rings.push({ x: P.x, y: P.y, r: 0, max: 60, t: 0, life: 0.35, color: '#fde047' }); sfx('wall'); return; }
  if (P.acidBlood > 0) {   // sangre corrosiva: salpica ácido a los cercanos
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 120 * 120) { damageEnemy(e, 25 * P.acidBlood * P.wDmg); applyDot(e, 10 * P.acidBlood, 3, '#a3e635'); }
    burst(P.x, P.y, '#a3e635', 10, 180, 3); xnSangre(120);
  }
  if (P.pcCh > 0) pcCorta();   // Piccolo: le cortan la carga del Makankosappo
  let d = Math.max(1, Math.round(dmg - P.armor));
  if (P.c.id === 'pilota' && P.mechOn) {   // el blindaje del mecha recibe el golpe
    P.mechHp -= d; P.hurtCd = 0.45; P.hurtFlash = 0.1;
    game.shake = Math.max(game.shake, 4);
    addText(P.x, P.y - 34, '-' + d, '#fdba74', 15, true);
    sfx('hit');
    if (P.mechHp <= 0) mechBreak();
    return;
  }
  if (P.mirror > 0) {   // espejo carmesí: devuelve el daño entero y recibe solo el 15 %
    let src = curAttacker && !curAttacker.dead ? curAttacker : nearestEnemy(P.x, P.y, 400);
    if (src) { const back = d * (P.mirrorPow || 1); damageEnemy(src, back, true); zones.push({ type: 'mirrorfx', x: P.x, y: P.y, r: 30, t: 0, life: 0.3, tx: src.x, ty: src.y }); }
    d = Math.max(1, Math.round(d * 0.15));
  }
  if (P.entenBoost > 0) d = Math.max(1, Math.round(d * 0.5));
  if (P.fusKind) d = Math.max(1, Math.round(d * 0.6));
  if (P.megaMech > 0 || P.lssj > 0 || P.orga > 0 || P.titan > 0 || P.cycle > 0 || (P.spin > 0 && P.c.id === 'cole')) d = Math.max(1, Math.round(d * 0.5));
  if (P.coleLeg) d = Math.max(1, Math.round(d * 0.65));
  if (P.c.id === 'broly') P.rage = Math.min(P.rageMax || 100, (P.rage || 0) + 8 * (P.rageFast || 1));
  if (P.c.id === 'duo' && P.streak) { if (P.streakFreeze > 0) { P.streakFreeze--; addText(P.x, P.y - 40, 'Protector de racha', '#58cc02', 13, true, 0.8); } else { const lost = P.streak; P.streak = P.streakKeep ? Math.floor(P.streak / 2) : 0; if (lost >= 5) addText(P.x, P.y - 44, '¡Racha perdida! 💔', '#ef4444', 15, true, 1); } }
  if (P.c.id === 'subaru' && P.hp - d * (rule('cristal') ? 2 : 1) <= 0 && (P.parryT > 0 || (P.autoRbd && !(P.rbdCd > 0)))) { returnByDeath(); return; }
  P.hurtWave = true;
  if (P.extraHp > 0) { const ab = Math.min(P.extraHp, d); P.extraHp -= ab; d -= ab; if (d <= 0) { P.hurtCd = Math.max(P.hurtCd || 0, 0.3); return; } }   // la salud adicional se gasta antes
  P.hp -= d * (rule('cristal') ? 2 : 1);
  if (P.nvT800 > 0 && P.hp < 1) P.hp = 1;   // Terminator: «Volveré» (elenco-dibujos.js)
  if (P.ktLife && P.hp < 1) { P.ktLife = 0; P.hp = 1; P.ktRev = 1; }   // kits.js: una vida extra (d.onRevive)
  if (P.thorns) for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (P.r + e.r + 30) ** 2) damageEnemy(e, P.thorns * P.wDmg);   // espinas
  if (P.hp <= 0 && P.revive) { P.revive = false; P.reviveUsed = true; P.hp = Math.round(P.maxHp * 0.5); P.shield = Math.max(P.shield || 0, 2); banner('¡Segunda oportunidad!', 'Te levantas otra vez'); rings.push({ x: P.x, y: P.y, r: 0, max: 160, t: 0, life: 0.6, color: '#fde68a' }); }
  addEmo(d * 1.2);
  P.hurtCd = 0.6;
  P.hurtFlash = 0.25;
  game.shake = Math.max(game.shake, 7);
  addText(P.x, P.y - 30, '-' + d, '#f87171', 16, true);
  sfx('hurt');
}
// la experiencia es de todos: cada jugador sube de nivel y elige su mejora
function gainXp(v) {
  if (game && rule('oro')) v *= 2;
  for (const Q of players) {
    Q.xp += v * Q.xpMult * (Q.c.id === 'minero' ? 0.7 : 1);
    while (Q.xp >= Q.xpNext) { Q.xp -= Q.xpNext; Q.level++; Q.xpNext = xpFor(Q.level); Q.pendingUps++; }
  }
}

// ---------- portales: aparecen de vez en cuando y llevan a todos los jugadores a otro mapa
function updatePortal(dt) {
  if (game.phase === 'boss') { game.portal = null; return; }
  if (curBiome === 'agencia') {   // siempre aparece una puerta temporal en algún sitio
    const po = game.portal;
    if (!po) { game.tvaT = (game.tvaT === undefined ? 3 : game.tvaT) - dt; if (game.tvaT <= 0) { game.tvaT = 3; spawnTvaDoor(); } return; }
    po.t += dt;
    if (Math.random() < dt * 14) particles.push({ x: po.x + rand(-30, 30), y: po.y + rand(-50, 50), vx: 0, vy: 0, t: 0, life: 0.5, color: '#fb923c', size: 4 });
    for (const Q of alivePlayers()) if (Math.abs(Q.x - po.x) < 36 && Math.abs(Q.y - po.y) < 56) { if (po.to === 'agencia') curEra = po.era; travelTo(po.to); return; }
    return;
  }
  if (game.portalT === undefined) game.portalT = rand(40, 60);
  const po = game.portal;
  if (!po) {
    game.portalT -= dt;
    if (game.portalT <= 0) { game.portalT = rand(70, 100); spawnPortal(); }
    return;
  }
  po.t += dt;
  if (po.t > po.life) { game.portal = null; return; }
  if (Math.random() < dt * 20) particles.push({ x: po.x + rand(-40, 40), y: po.y + rand(-40, 40), vx: 0, vy: 0, t: 0, life: 0.5, color: BIOMES[po.to].patches ? `rgb(${BIOMES[po.to].patches[0]})` : '#c084fc', size: 4 });
  for (const Q of alivePlayers()) if (d2(Q.x, Q.y, po.x, po.y) < 48 * 48) { travelTo(po.to); return; }
}
function spawnTvaDoor() {
  const live = alivePlayers(); if (!live.length) return;
  const eras = Object.keys(ERAS).filter(k => k !== curEra);
  game.tvaN = (game.tvaN || 0) + 1;
  const out = game.tvaN % 4 === 0, opts = MAP_KEYS.filter(k => k !== 'agencia');
  // sitio libre de verdad: ni en un objeto, ni dentro de un edificio, ni en un hueco al que no se llega
  const libre = (x, y) => !solids.some(o => d2(o.x, o.y, x, y) < (o.solid + 60) ** 2) && !(mapWalls.length && wallHit(x, y, 58)) && pfReachable(x, y) && pfReachable(x, y + 56);
  let x = 0, y = 0, ok = false;
  for (let k = 0; k < 90 && !ok; k++) { x = rand(140, WORLD.w - 140); y = rand(160, WORLD.h - 160); ok = live.every(Q => Math.hypot(Q.x - x, Q.y - y) > (k < 60 ? 380 : 200)) && libre(x, y); }
  for (let r = 220; !ok && r < 900; r += 40) for (let k = 0; k < 16 && !ok; k++) { x = clamp(WORLD.w / 2 + Math.cos(k * TAU / 16) * r, 140, WORLD.w - 140); y = clamp(WORLD.h / 2 + Math.sin(k * TAU / 16) * r, 160, WORLD.h - 160); ok = libre(x, y); }   // último recurso: alrededor del centro
  game.portal = { x, y, t: 0, life: 1e4, to: out ? opts[Math.floor(Math.random() * opts.length)] : 'agencia', era: eras[Math.floor(Math.random() * eras.length)], tva: 1 };
  sfx('magic');
}
function spawnPortal() {
  const live = alivePlayers(); if (!live.length) return;
  const Q = live[Math.floor(Math.random() * live.length)], a = Math.random() * TAU, d = rand(450, 750);
  const opts = MAP_KEYS.filter(k => k !== curBiome); let to = opts[Math.floor(Math.random() * opts.length)];
  if (game.stoneMap && players.some(q => q.c.id === 'thanos')) {   // con Thanos, los portales suelen llevar a mapas con gemas que faltan
    const own = new Set(); for (const q of players) for (const k of q.stones || []) own.add(k);
    const want = [...new Set(Object.keys(game.stoneMap).filter(k => !own.has(k)).map(k => game.stoneMap[k]))].filter(m => m !== curBiome);
    if (want.length && Math.random() < (players.some(q => synHas(q, 'inevitable')) ? 0.85 : 0.65)) to = want[Math.floor(Math.random() * want.length)];
  }
  game.portal = { x: clamp(Q.x + Math.cos(a) * d, 120, WORLD.w - 120), y: clamp(Q.y + Math.sin(a) * d, 120, WORLD.h - 120), t: 0, life: 30, to };
  const blockedAt = (x, y) => (mapWalls.length && wallHit(x, y, 60)) || solids.some(o => d2(o.x, o.y, x, y) < (o.solid + 50) ** 2);
  for (let k = 0; k < 40 && blockedAt(game.portal.x, game.portal.y); k++) { const a2 = Math.random() * TAU; game.portal.x = clamp(Q.x + Math.cos(a2) * d, 120, WORLD.w - 120); game.portal.y = clamp(Q.y + Math.sin(a2) * d, 120, WORLD.h - 120); }
  banner('¡Ha aparecido un portal!', `Entra y viajaréis todos a: ${BIOMES[to].name} (desaparece en 30 s)`);
  sfx('magic');
}
function travelTo(to) {
  game.portal = null;
  curBiome = to; genProps(); motes = [];
  for (const e of enemies) e.dead = true;
  enemies = []; ebullets = []; hazards = []; gems = []; items = []; walls = new OA(); markers = new OA();
  zones = zones.filter(z => z.follow);   // las zonas que te siguen (auras) viajan contigo
  mapExtras(); game.evT = undefined;
  players.forEach((Q, i) => { Q.x = WORLD.w / 2 + (i ? 60 : 0); Q.y = WORLD.h / 2; Q.hurtCd = Math.max(Q.hurtCd, 1.5); });
  for (const al of allies) { al.x = WORLD.w / 2 + rand(-60, 60); al.y = WORLD.h / 2 + rand(-60, 60); }
  for (const mn of minions) { mn.x = WORLD.w / 2 + rand(-60, 60); mn.y = WORLD.h / 2 + rand(-60, 60); }
  if (ftOn()) ftInicio(); updateCam();
  for (const Q of players) if (Q.view) { Q.view.x = Q.x - Q.view.w / 2; Q.view.y = Q.y - Q.view.h / 2; }
  game.flash = 0.5; game.shake = 10;
  rings.push({ x: WORLD.w / 2, y: WORLD.h / 2, r: 0, max: 260, t: 0, life: 0.7, color: '#e9d5ff' });
  if (to === 'agencia') { banner(`¡${ERAS[curEra].name}!`, 'Habéis cruzado una puerta temporal'); game.tvaT = 3; }
  else banner(`¡${BIOMES[to].name}!`, 'Habéis viajado por el portal');
  sfx('magic'); sfx('ult');
  if (net.role === 'host' && players.length > 1) netSend(propsMsg(true));
}
const wallPack = w => { const ex = {}; for (const kk of ['bld', 'shelf', 'freezer', 'checkout', 'seed', 'aisle', 'fence', 'visitor', 'lm', 'stone', 'inv', 'cave', 'inner', 'big', 'nocol']) if (w[kk] !== undefined) ex[kk] = w[kk]; return [w.x, w.y, w.w, w.h, w.ice ? 1 : 0, ex]; };   // muro con su aspecto (edificio, estantería…) para mandarlo a los invitados
function propsMsg(travel) {
  const m = { k: 'props', b: curBiome, er: curEra, ws: WORLD.w, wh: WORLD.h, ft: ftOn() && !FT[curBiome].azar ? 1 : undefined, p: ftOn() && !FT[curBiome].azar ? [] : props.map(o => [o.kind, Math.round(o.x), Math.round(o.y), o.v, +o.s.toFixed(2), o.solid ? +o.solid.toFixed(1) : 0, o.rot ? +o.rot.toFixed(2) : 0]),
    w: (mapDoors.length ? baseWalls : mapWalls).map(wallPack), rm: mapRooms, isl: curBiome === 'namek' ? NAMEK_ISL : undefined, dr: mapDoors.map(d => [d.x, d.y, d.w, d.h, d.open ? 1 : 0]) };
  if (travel) m.travel = 1;
  return m;
}
function drawTvaDoor(po, cx, cy) {
  const x = po.x - cx, y = po.y - cy, fade = Math.min(1, po.t * 2);
  if (x < -120 || y < -140 || x > VW + 120 || y > VH + 140) return;
  ctx.save(); ctx.globalAlpha = fade;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 10, x, y, 110); g.addColorStop(0, 'rgba(251,146,60,.5)'); g.addColorStop(1, 'rgba(251,146,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - 110, y - 110, 220, 220);
  ctx.globalCompositeOperation = 'source-over';
  const w = 64, h = 104, grd = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  grd.addColorStop(0, '#c2410c'); grd.addColorStop(0.5, '#fdba74'); grd.addColorStop(1, '#c2410c');
  ctx.fillStyle = grd; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = 'rgba(255,237,213,.8)'; ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) { const f = ((game.t * 0.8 + k * 0.25) % 1); ctx.globalAlpha = fade * (1 - f); ctx.strokeRect(x - w / 2 * f, y - h / 2 * f, w * f, h * f); }
  ctx.globalAlpha = fade; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)';
  const tx = po.to === 'agencia' ? `Puerta temporal → ${(ERAS[po.era] || {}).name || '?'}` : `Puerta temporal → ${BIOMES[po.to].name}`;
  ctx.strokeText(tx, x, y - h / 2 - 14); ctx.fillStyle = '#ffedd5'; ctx.fillText(tx, x, y - h / 2 - 14);
  ctx.restore();
}
function drawPortal(cx, cy) {
  const po = game.portal; if (!po) return;
  if (po.tva) { drawTvaDoor(po, cx, cy); return; }
  const x = po.x - cx, y = po.y - cy, B = BIOMES[po.to], c1 = `rgb(${B.patches[0]})`, fade = Math.min(1, po.t * 2, (po.life - po.t) * 0.8);
  if (x < -120 || y < -120 || x > VW + 120 || y > VH + 120) return;
  ctx.save(); ctx.globalAlpha = fade;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 60); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, c1); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; circle(x, y, 60); ctx.fill();
  ctx.lineWidth = 4;
  for (let k = 0; k < 3; k++) { const a0 = game.t * (3 + k) + k * 2; ctx.strokeStyle = k % 2 ? '#e9d5ff' : c1; ctx.beginPath(); ctx.arc(x, y, 30 + k * 9, a0, a0 + 3.6); ctx.stroke(); }
  ctx.globalCompositeOperation = 'source-over';
  ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)';
  const tx = `Portal → ${B.name} (${Math.ceil(po.life - po.t)} s)`; ctx.strokeText(tx, x, y - 70); ctx.fillStyle = '#f5f3ff'; ctx.fillText(tx, x, y - 70);
  ctx.restore();
}
// flecha en el borde de la pantalla que señala el portal
function drawPortalArrow() {
  const po = game.portal; if (!po || !P) return;
  const x = po.x - cam.x, y = po.y - cam.y;
  if (x > 0 && y > 0 && x < VW && y < VH) return;
  const a = Math.atan2(y - VH / 2, x - VW / 2), ex = clamp(VW / 2 + Math.cos(a) * VW, 40, VW - 40), ey = clamp(VH / 2 + Math.sin(a) * VH, 110, VH - 110);
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
  ctx.globalAlpha = 0.75 + 0.25 * Math.sin(game.t * 6); ctx.fillStyle = '#c084fc'; ctx.strokeStyle = '#f5f3ff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -12); ctx.lineTo(-4, 0); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#e9d5ff'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Portal', ex, ey + 26);
}
// un jugador cae: en el modo online reaparece a los 10 s junto a su compañero; si caen todos, se acaba la partida
function playerDown(Q) {
  withPlayer(Q, () => {
    P.hp = 0;
    P.breath = null; P.solo = null; P.dash = null; P.ultBuff = null; P.rush = null; P.spinCharge = null; P.ghost = null; P.inkBeam = null;
    if (P.kiCharge && P === me) kiChargeSound(false);
    P.flight = null; P.forgeHold = null; P.windup = null; P.kiCharge = null; P.slotSpin = null; P.submerged = false; P.diveHold = false; P.fireBreath = null; P.spinSaw = null;
    for (const a of allies) if (a.o === P) a.dead = true;
    for (const mn of minions) if (mn.o === P) mn.dead = true;
    burst(P.x, P.y, P.c.color, 40, 300, 4);
    sfx('hurt');
  });
  if (players.length > 1 && players.some(q => q !== Q && !q.dead)) {
    Q.dead = true; Q.respawnT = 10;
    addText(Q.x, Q.y - 30, (Q === me ? 'Has caído' : (Q.idx ? playerName(Q) : 'El anfitrión') + ' ha caído'), '#fca5a5', 17, true, 1.8);
    return;
  }
  Q.dead = true;
  state = 'dead';
  game.deathT = 1.3;
  mouse.down = false; keys.clear();
}
function revivePlayer(Q) {
  const mate = players.find(q => q !== Q && !q.dead) || Q;
  Q.dead = false;
  Q.hp = Math.max(1, Math.round(Q.maxHp * 0.6));
  Q.x = clamp(mate.x + rand(-50, 50), Q.r, WORLD.w - Q.r); Q.y = clamp(mate.y + rand(-50, 50), Q.r, WORLD.h - Q.r);
  if (game.arena) keepInArena(Q, game.arena);
  Q.hurtCd = 2; Q.shield = Math.max(Q.shield, 2);
  if (Q.c.id === 'pilota' && !Q.mechOn) Q.r = 13;
  rings.push({ x: Q.x, y: Q.y, r: 0, max: 90, t: 0, life: 0.5, color: Q.c.color });
  addText(Q.x, Q.y - 40, '¡De vuelta!', Q.c.color, 18, true, 1.2);
}

// =============================================================== oleadas, descansos y jefes
// la dificultad sube cada oleada: los enemigos tienen más vida, pegan más fuerte y van algo más rápido
// (la vida crece cada vez más deprisa, así que las oleadas altas son de verdad peligrosas)
function enemyScale(w) {
  const df = DIFF[OPT.diff] || DIFF.normal, n = w - 1;
  return { hp: (1 + 0.25 * n) * Math.pow(1.045, n) * df.hp, dmg: (1 + 0.1 * n + 0.004 * n * n) * df.dmg, speed: Math.min(1.45, 1 + 0.025 * n) };
}
// sitio para que aparezcan enemigos: justo fuera de la pantalla de alguno de los jugadores
function spawnPos(side) {
  const m = 70;
  const live = alivePlayers(), Q = live.length ? live[Math.floor(Math.random() * live.length)] : me;
  const V = Q && Q.view ? Q.view : { x: cam.x, y: cam.y, w: VW, h: VH };
  const tries = [side, [1, 0, 3, 2][side], (side + 2) % 4, (side + 3) % 4];
  let alt = null;
  for (const s of tries) for (let k = 0; k < 3; k++) {
    let x, y;
    if (s === 0) { x = V.x - m; y = V.y + rand(0, V.h); }
    else if (s === 1) { x = V.x + V.w + m; y = V.y + rand(0, V.h); }
    else if (s === 2) { x = V.x + rand(0, V.w); y = V.y - m; }
    else { x = V.x + rand(0, V.w); y = V.y + V.h + m; }
    if (x > 30 && x < WORLD.w - 30 && y > 30 && y < WORLD.h - 30 && !(mapWalls.length && wallHit(x, y, 24))) {
      if (pfReachable(x, y)) return { x, y };   // con camino andando hasta los jugadores (no dentro de un cuarto cerrado)
      alt = alt || { x, y };
    }
  }
  if (typeof pfOn !== 'undefined' && pfOn && Q) for (let k = 0; k < 60; k++) {   // todo el borde de la pantalla está cerrado: un sitio con camino, fuera de la vista
    const a = Math.random() * TAU, r = Math.hypot(V.w, V.h) / 2 + m + k * 9, x = Q.x + Math.cos(a) * r, y = Q.y + Math.sin(a) * r;
    if (x > 30 && x < WORLD.w - 30 && y > 30 && y < WORLD.h - 30 && !(mapWalls.length && wallHit(x, y, 24)) && pfReachable(x, y)) return { x, y };
  }
  if (alt) return alt;
  return Math.random() < 0.5
    ? { x: Math.random() < 0.5 ? 30 : WORLD.w - 30, y: rand(30, WORLD.h - 30) }
    : { x: rand(30, WORLD.w - 30), y: Math.random() < 0.5 ? 30 : WORLD.h - 30 };
}
function spawnEnemy(type, pos) {
  const t = ETYPES[type], s = enemyScale(game.wave);
  let hp = t.hp * s.hp;
  if (type === 'jefe') hp *= 1 + game.bossCount * 0.25;
  const e = { type, t, x: pos.x, y: pos.y, r: t.r, hp, maxHp: hp, speed: t.speed * s.speed * rand(0.9, 1.1),
              dmg: Math.round(t.dmg * s.dmg), dmgScale: s.dmg, flash: 0, slow: 0, stun: 0, dot: null, dead: false, wob: Math.random() * 6,
              shootT: rand(1, 2.5), strafe: Math.random() < 0.5 ? 1 : -1, auraT: 0, touchT: 0, lungeT: rand(1, 2.5), lunge: 0, seed: Math.random() * 3 };
  // enemigos de élite: más grandes, más duros y con aura dorada
  if (type !== 'jefe' && type !== 'babosita' && game && Math.random() < Math.min(0.12, 0.03 + game.wave * 0.006)) {
    e.elite = true; e.hp = e.maxHp = hp * 3; e.r = Math.round(t.r * 1.3); e.dmg = Math.round(e.dmg * 1.4); e.speed *= 0.95;
  }
  e.id = ++enemyIdSeq;
  if (game && game.mode && type !== 'jefe' && !e.dummy) {   // reglas del caos y del desafío diario
    if (rule('gigantes')) { e.r = Math.round(e.r * 1.5); e.hp = e.maxHp = e.maxHp * 2; }
    if (rule('mini')) { e.r = Math.max(7, Math.round(e.r * 0.65)); e.hp = e.maxHp = e.maxHp * 0.6; e.speed *= 1.35; }
    if (rule('rapidos')) e.speed *= 1.5;
    if (rule('turbo')) e.speed *= 1.2;
  }
  enemies.push(e);
  return e;
}
function pickType(w) {
  const list = [
    ['zombi', 5], ['corredor', w >= 2 ? 3 : 0], ['murcielago', w >= 2 ? 2.2 : 0], ['escupidor', w >= 2 ? 1.5 : 0],
    ['babosa', w >= 3 ? 1.8 : 0], ['arana', w >= 3 ? 2 : 0], ['tanque', w >= 3 ? Math.min(0.5 + w * 0.1, 1.6) : 0],
    ['kamikaze', w >= 4 ? 1.5 : 0], ['arquero', w >= 4 ? 1.4 : 0], ['fantasma', w >= 6 ? 1.5 : 0],
    ['chaman', w >= 6 ? 0.6 : 0], ['golem', w >= 7 ? 0.7 : 0],
    ['saltador', w >= 3 ? 1.1 : 0], ['blindado', w >= 4 ? 1.1 : 0], ['mortero', w >= 5 ? 0.8 : 0], ['tambor', w >= 5 ? 0.6 : 0], ['nigromante', w >= 7 ? 0.5 : 0],
  ].map(([k, wt]) => ({ k, w: wt }));
  return pickWeighted(list).k;
}
function spawnTick(dt) {
  game.spawnT -= dt;
  if (game.spawnT > 0) return;
  const w = game.wave;
  game.spawnT = Math.max(0.55, 1.4 - w * 0.08);
  const count = Math.round((1 + Math.floor(w * 0.75)) * (1 + 0.35 * (players.length - 1)) * (game.mode === 'horda' ? 1.4 : 1));   // más enemigos si sois más
  const side = Math.floor(Math.random() * 4);
  const base = spawnPos(side);
  for (let i = 0; i < count && enemies.length < MAX_ENEMIES; i++) {
    const vertical = side < 2;
    const pos = { x: base.x + (vertical ? rand(-30, 30) : rand(-160, 160)), y: base.y + (vertical ? rand(-160, 160) : rand(-30, 30)) };
    pos.x = clamp(pos.x, 20, WORLD.w - 20); pos.y = clamp(pos.y, 20, WORLD.h - 20);
    spawnEnemy(pickType(w), pos);
  }
}
function startEvent() {
  if (Math.random() < 0.5) {     // horda dorada: enemigos dorados que sueltan mucho
    const side = Math.floor(Math.random() * 4), base = spawnPos(side);
    for (let i = 0; i < 14; i++) {
      const e = spawnEnemy(Math.random() < 0.6 ? 'zombi' : 'corredor', { x: clamp(base.x + rand(-120, 120), 20, WORLD.w - 20), y: clamp(base.y + rand(-120, 120), 20, WORLD.h - 20) });
      e.elite = true; e.golden = true; e.r = Math.round(e.t.r * 1.15); e.hp = e.maxHp = e.maxHp * 1.5;
    }
    banner('¡Horda dorada!', 'Sueltan mucha experiencia y monedas');
  } else {                        // cofre custodiado por un élite
    const a = Math.random() * TAU, x = clamp(P.x + Math.cos(a) * 450, 80, WORLD.w - 80), y = clamp(P.y + Math.sin(a) * 450, 80, WORLD.h - 80);
    spawnItemNear('cofre', x, y);
    const g = spawnEnemy(game.wave >= 5 ? 'golem' : 'tanque', { x: x + 40, y });
    g.elite = true; g.r = Math.round(g.t.r * 1.3); g.hp = g.maxHp = g.maxHp * 3;
    banner('¡Cofre custodiado!', 'Derrota al guardián y llévate una mejora gratis');
  }
}
function banner(text, sub) { game.bannerText = text; game.bannerSub = sub || ''; game.banner = 2.6; game.bannerWho = ''; }   // avisos del juego; los de personaje son cutin() (129-rotulos.js)
function startRest(len, text) {
  game.phase = 'rest';
  game.phaseT = len;
  banner(text || 'Descanso', `La oleada ${game.wave + 1} llega en ${len} s`);
  spawnItemNear();
}
function nextWave() {
  if (game.mode === 'jefes') { game.wave++; P.hurtWave = false; startBoss(); return; }   // solo jefes
  if (game.phase === 'fight' && game.wave >= 3) for (const Q of players) if (!Q.hurtWave && !Q.dead) achFlagFor(Q, 'intocable');
  for (const Q of players) { Q.hurtWave = false; if (Q.holyMantle) Q.mantle = 1; }
  game.wave++;
  if (game.wave % BOSS_EVERY === 0) startBoss();
  else { const sc = enemyScale(game.wave); game.phase = 'fight'; game.phaseT = FIGHT_LEN; game.spawnT = 0.5; banner(`Oleada ${game.wave}`, `Enemigos: vida x${sc.hp.toFixed(1)} · daño x${sc.dmg.toFixed(1)}`); }
}
// mapas fotografiados: los edificios se ven aunque se quiten sus muros, así que la arena busca el sitio más despejado cerca de los jugadores
function estorba(x, y, r) { if (wallHit(x, y, r)) return true; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const l = solidGrid.get(Math.floor((x + a) / SG) * 4096 + Math.floor((y + b) / SG)); if (l) for (const o of l) if ((x - o.x) ** 2 + (y - o.y) ** 2 < (o.solid + r) ** 2) return true; } return false; }   // muro, sólido o agua a menos de r
function arenaClaro(px, py, R) {
  let mejor = [px, py], nota = 1e9;
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4, d = 26 * Math.sqrt(i) * 5.2, x = clamp(px + Math.cos(a) * d, R + 40, WORLD.w - R - 40), y = clamp(py + Math.sin(a) * d, R + 40, WORLD.h - R - 40); let n = 0;
    for (let k = 1; k <= 60; k++) { const b = k * 2.4, r = R * 0.95 * Math.sqrt(k / 60), u = x + Math.cos(b) * r, v = y + Math.sin(b) * r; if (estorba(u, v, 20)) n++; else if (pfOn && !pfReachable(u, v)) n += 0.8; }
    n += Math.hypot(x - px, y - py) / 140; if (n < nota) { nota = n; mejor = [x, y]; }
  }
  return mejor;
}
function startBoss() {
  game.phase = 'boss';
  let vx = WORLD.w / 2 - P.x, vy = WORLD.h / 2 - P.y;
  const l = Math.hypot(vx, vy);
  if (l < 1) { const a = Math.random() * TAU; vx = Math.cos(a); vy = Math.sin(a); } else { vx /= l; vy /= l; }
  const R = 470;
  let cx = clamp(P.x + vx * 260, R + 40, WORLD.w - R - 40), cy = clamp(P.y + vy * 260, R + 40, WORLD.h - R - 40);
  if (ftOn()) [cx, cy] = arenaClaro(cx, cy, R);
  for (const e of enemies) { if (!e.dead) { burst(e.x, e.y, '#6b7280', 5, 120, 3); e.dead = true; } }
  enemies = []; ebullets = []; walls = new OA(); hazards = [];
  for (const Q of players) {    // todos los jugadores entran en la arena
    const dd = Math.hypot(Q.x - cx, Q.y - cy);
    if (dd > R - 60 || dd < 200) {
      const a = dd > 1 ? Math.atan2(Q.y - cy, Q.x - cx) : Math.random() * TAU;
      for (let k = 0; k < 80; k++) {   // en su lado del círculo y en sitio libre (y, si se puede, con camino hasta él)
        const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.16, r = 280 + (k % 3 - 1) * 60, x = cx + Math.cos(b) * r, y = cy + Math.sin(b) * r;
        if (k && (estorba(x, y, Q.r + 4) || k < 60 && pfOn && !pfReachable(x, y))) continue;
        if (!k && ftOn()) continue; Q.x = x; Q.y = y; break;
      }
    }
  }
  game.arena = { x: cx, y: cy, r: 1100, target: R };
  if (mapWalls.length && !ftOn()) { mapWalls = mapWalls.filter(w => !rectNearCircle(w, cx, cy, R + 40)); if (net.role === 'host' && players.length > 1) netSend({ k: 'walls', w: mapWalls.map(wallPack) }); }
  const bk = game.bossCount < BOSS_KINDS.length ? BOSS_KINDS[game.bossCount] : BOSS_KINDS[Math.floor(Math.random() * BOSS_KINDS.length)];
  const boss = spawnEnemy('jefe', { x: cx, y: cy });
  boss.kind = bk.kind; boss.name = bk.name; boss.r = bk.r;
  boss.hp = boss.maxHp = boss.maxHp * bk.hp * (1 + 0.6 * (players.length - 1));
  boss.ringT = 2.5; boss.aimT = 1.6; boss.sumT = 6; boss.ringOff = 0;
  boss.st = 'walk'; boss.stT = 1.5; boss.spin = 0; boss.shotT = 0; boss.mortT = 3; boss.lzT = 3; boss.globT = 2; boss.jumpT = 3; boss.tpT = 7; boss.hitP = [];
  game.boss = boss;
  game.bossCount++;
  banner(`¡JEFE! ${boss.name}`, bk.sub);
  sfx('boom');
}
function enemyShot(x, y, ang, speed, dmg, r, color) {
  ebullets.push({ src: curEnemyStep, fromIn: zones.some(z => z.shell && d2(z.x, z.y, x, y) < z.r * z.r), _id: ++entSeq, x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, dmg, r, color, life: 6 });
}
// daña a todos los jugadores que cumplan la condición
function hurtPlayers(test, dmg) {
  for (const Q of alivePlayers()) if (test(Q)) withPlayer(Q, () => { if (P.hurtCd <= 0 && !invulnerable()) hurt(dmg); });
}
function updateBoss(e, dt) {
  const ph = bossPhaseTick(e, dt); dt *= ph === 3 ? 1.3 : 1;   // fase final: todo más rápido
  if (e.kind && e.kind !== 'guardian') { BOSS_AI[e.kind](e, dt, ph >= 2); return; }
  const phase2 = ph >= 2;
  e.ringT -= dt; e.aimT -= dt; e.sumT -= dt;
  const toP = Math.atan2(P.y - e.y, P.x - e.x);
  e.look = toP;
  if (e.ringT <= 0) {
    e.ringT = phase2 ? 2.3 : 3.2;
    const n = phase2 ? 18 : 13;
    e.ringOff += 0.21;
    for (let i = 0; i < n; i++) enemyShot(e.x, e.y, e.ringOff + i * TAU / n, 145, 8 * e.dmgScale, 8, '#e879f9');
    sfx('bossShot');
  }
  if (e.aimT <= 0) {
    e.aimT = phase2 ? 1.5 : 2.1;
    for (let k = -1; k <= 1; k++) enemyShot(e.x + Math.cos(toP) * 50, e.y + Math.sin(toP) * 50, toP + k * 0.22, 220, 8 * e.dmgScale, 7, '#f0abfc');
    sfx('bossShot');
  }
  if (e.sumT <= 0) {
    e.sumT = phase2 ? 7 : 9;
    for (let i = 0; i < 3; i++) {
      const a = toP + Math.PI + (i - 1) * 0.9;
      spawnEnemy(Math.random() < 0.5 ? 'zombi' : 'corredor', { x: e.x + Math.cos(a) * 90, y: e.y + Math.sin(a) * 90 });
    }
    rings.push({ x: e.x, y: e.y, r: 0, max: 120, t: 0, life: 0.4, color: '#a78bfa' });
  }
}
const BOSS_AI = {
  // La Bestia: camina, marca una línea y embiste
  bestia(e, dt, p2) {
    e.stT -= dt;
    const toP = Math.atan2(P.y - e.y, P.x - e.x);
    if (e.st === 'walk') {
      e.look = toP;
      e.x += Math.cos(toP) * 75 * dt; e.y += Math.sin(toP) * 75 * dt;
      if (e.stT <= 0) { e.st = 'aim'; e.stT = p2 ? 0.6 : 0.85; e.aim = toP; sfx('charge', e.stT); }
    } else if (e.st === 'aim') {
      e.aim += clamp(angDiff(toP, e.aim), -0.6 * dt, 0.6 * dt); e.look = e.aim;
      if (e.stT <= 0) { e.st = 'charge'; e.stT = 1.0; e.hitP = []; sfx('dash'); }
    } else if (e.st === 'charge') {
      const sp = p2 ? 1050 : 900;
      e.x += Math.cos(e.aim) * sp * dt; e.y += Math.sin(e.aim) * sp * dt;
      particles.push({ x: e.x - Math.cos(e.aim) * e.r, y: e.y - Math.sin(e.aim) * e.r, vx: rand(-40, 40), vy: rand(-40, 40), t: 0, life: 0.4, color: '#a8a29e', size: 10 });
      if (p2 && Math.random() < dt * 14) hazards.push({ kind: 'fire', x: e.x, y: e.y, r: 42, t: 0, life: 4, dmg: 8 * e.dmgScale, tick: 0 });
      for (const Q of alivePlayers()) if (!e.hitP.includes(Q) && d2(Q.x, Q.y, e.x, e.y) < (e.r + Q.r) ** 2) { e.hitP.push(Q); hurtPlayers(q => q === Q, 26 * e.dmgScale); }
      const a = game.arena, out = a && Math.hypot(e.x - a.x, e.y - a.y) > a.r - e.r - 6;
      if (e.stT <= 0 || out) {   // se estrella: onda de disparos
        e.st = 'stun'; e.stT = 0.9; game.shake = Math.max(game.shake, 12);
        const n = p2 ? 16 : 11;
        for (let i = 0; i < n; i++) enemyShot(e.x, e.y, e.aim + Math.PI + (i - (n - 1) / 2) * 0.22, 210, 8 * e.dmgScale, 8, '#fdba74');
        rings.push({ x: e.x, y: e.y, r: 0, max: 140, t: 0, life: 0.4, color: '#fdba74' });
        sfx('boom');
      }
    } else if (e.stT <= 0) { e.st = 'walk'; e.stT = p2 ? 1.2 : 1.8; }
  },
  // El Ojo: flota a distancia, barre con un láser y lanza orbes que persiguen
  ojo(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x), d = Math.hypot(P.x - e.x, P.y - e.y);
    const want = d > 330 ? 1 : d < 230 ? -1 : 0;
    if (!e.lz || e.lz.phase === 'warn') { e.x += Math.cos(toP) * 55 * want * dt; e.y += Math.sin(toP) * 55 * want * dt; }
    e.lzT -= dt; e.shotT -= dt;
    if (!e.lz && e.lzT <= 0) { e.lz = { phase: 'warn', t: 1.0, ang: toP, dir: Math.random() < 0.5 ? 1 : -1, two: p2 ? 1 : 0 }; sfx('charge', 1); }
    if (e.lz) {
      const z = e.lz; z.t -= dt;
      if (z.phase === 'warn') { z.ang += clamp(angDiff(toP, z.ang), -1.5 * dt, 1.5 * dt); if (z.t <= 0) { z.phase = 'fire'; z.t = 2.4; sfx('beam', 2.4); } }
      else {
        z.ang += z.dir * (p2 ? 1.05 : 0.8) * dt;
        game.shake = Math.max(game.shake, 2);
        const beams = z.two ? [z.ang, z.ang + Math.PI] : [z.ang];
        for (const ba of beams) {
          const cs = Math.cos(ba), sn = Math.sin(ba);
          hurtPlayers(Q => { const dx = Q.x - e.x, dy = Q.y - e.y, al = dx * cs + dy * sn; return al > 0 && al < 950 && Math.abs(dx * sn - dy * cs) < 16 + Q.r; }, 16 * e.dmgScale);
        }
        if (z.t <= 0) { e.lz = null; e.lzT = p2 ? 3.2 : 4.5; }
      }
    }
    e.look = e.lz ? e.lz.ang : toP;
    if (e.shotT <= 0 && !(e.lz && e.lz.phase === 'fire')) {
      e.shotT = p2 ? 1.6 : 2.3;
      for (let k = -1; k <= 1; k++) { enemyShot(e.x + Math.cos(toP) * 40, e.y + Math.sin(toP) * 40, toP + k * 0.5, 150, 9 * e.dmgScale, 9, '#fb7185'); ebullets[ebullets.length - 1].home = 1.6; ebullets[ebullets.length - 1].life = 4.5; }
      sfx('bossShot');
    }
  },
  // La Reina del Enjambre: llama a su enjambre, escupe ácido y se teletransporta
  reina(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x);
    e.look = toP; e.wobA = (e.wobA || 0) + dt;
    e.x += (Math.cos(toP + Math.sin(e.wobA * 1.3) * 1.4) * 60) * dt; e.y += (Math.sin(toP + Math.sin(e.wobA * 1.3) * 1.4) * 60) * dt;
    e.sumT -= dt; e.globT -= dt; e.tpT -= dt;
    if (e.sumT <= 0) {
      e.sumT = p2 ? 5 : 6.5;
      const n = p2 ? 7 : 5;
      for (let i = 0; i < n; i++) { const a = i * TAU / n; spawnEnemy(Math.random() < 0.6 ? 'murcielago' : 'arana', { x: e.x + Math.cos(a) * 70, y: e.y + Math.sin(a) * 70 }); }
      rings.push({ x: e.x, y: e.y, r: 0, max: 130, t: 0, life: 0.45, color: '#a3e635' });
      sfx('spit');
    }
    if (e.globT <= 0) {   // bolas de ácido que caen donde estás y dejan un charco
      e.globT = p2 ? 1.8 : 2.5;
      for (const Q of alivePlayers()) for (let k = 0; k < (p2 ? 3 : 2); k++) {
        const x = clamp(Q.x + rand(-90, 90) * k, 30, WORLD.w - 30), y = clamp(Q.y + rand(-90, 90) * k, 30, WORLD.h - 30);
        hazards.push({ kind: 'glob', x, y, sx: e.x, sy: e.y, r: 70, t: 0, life: 0.9, dmg: 10 * e.dmgScale });
      }
      sfx('spit');
    }
    if (p2 && e.tpT <= 0) {
      e.tpT = 6;
      rings.push({ x: e.x, y: e.y, r: 0, max: 90, t: 0, life: 0.4, color: '#bef264' });
      const a = game.arena, ang = Math.random() * TAU, rr = a ? rand(80, a.r * 0.6) : 200;
      e.x = (a ? a.x : e.x) + Math.cos(ang) * rr; e.y = (a ? a.y : e.y) + Math.sin(ang) * rr;
      rings.push({ x: e.x, y: e.y, r: 0, max: 90, t: 0, life: 0.4, color: '#bef264' });
      sfx('magic');
    }
  },
  // El Coloso: camina despacio y salta encima de ti
  coloso(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x);
    e.look = toP;
    if (e.jump) {
      const j = e.jump; j.t -= dt;
      const f = 1 - j.t / j.total;
      e.x = j.sx + (j.tx - j.sx) * f; e.y = j.sy + (j.ty - j.sy) * f; e.air = Math.sin(f * Math.PI);
      e.ghostly = f > 0.15 && f < 0.85;
      if (j.t <= 0) {
        e.jump = null; e.air = 0; e.ghostly = false;
        hurtPlayers(Q => d2(Q.x, Q.y, e.x, e.y) < (170 + Q.r) ** 2, 30 * e.dmgScale);
        hazards.push({ kind: 'quake', x: e.x, y: e.y, r: 0, max: 420, t: 0, life: 0.9, dmg: 12 * e.dmgScale, hitP: [] });
        const n = p2 ? 20 : 14;
        for (let i = 0; i < n; i++) enemyShot(e.x, e.y, i * TAU / n + Math.random() * 0.2, 170, 8 * e.dmgScale, 9, '#d6d3d1');
        if (p2) for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + Math.random(); hazards.push({ kind: 'fire', x: e.x + Math.cos(a) * 110, y: e.y + Math.sin(a) * 110, r: 55, t: 0, life: 5, dmg: 8 * e.dmgScale, tick: 0 }); }
        burst(e.x, e.y, '#a8a29e', 40, 380, 6);
        if (decals.length > 220) decals.shift();
        decals.push({ x: e.x, y: e.y, r: 80, color: '#292524', t: 0, rot: Math.random() * TAU });
        game.shake = Math.max(game.shake, 20);
        sfx('punch');
      }
      return;
    }
    e.x += Math.cos(toP) * 45 * dt; e.y += Math.sin(toP) * 45 * dt;
    e.jumpT -= dt; e.shotT -= dt;
    if (e.jumpT <= 0) {
      e.jumpT = p2 ? 3.2 : 4.5;
      const tx = P.x, ty = P.y;
      e.jump = { t: 1.25, total: 1.25, sx: e.x, sy: e.y, tx, ty };
      hazards.push({ kind: 'shadow', x: tx, y: ty, r: 170, t: 0, life: 1.25 });
      sfx('meteor');
    }
    if (e.shotT <= 0) { e.shotT = 2.2; for (let k = -2; k <= 2; k++) enemyShot(e.x, e.y, toP + k * 0.18, 200, 8 * e.dmgScale, 10, '#d6d3d1'); sfx('bossShot'); }
  },
  // La Torre Viviente: no se mueve, lanza espirales de disparos y bombardea
  torre(e, dt, p2) {
    e.look = Math.atan2(P.y - e.y, P.x - e.x);
    e.spin += (p2 ? 2.1 : 1.5) * dt; e.shotT -= dt; e.mortT -= dt;
    if (e.shotT <= 0) {
      e.shotT = p2 ? 0.13 : 0.17;
      const arms = p2 ? 4 : 3;
      for (let k = 0; k < arms; k++) enemyShot(e.x, e.y, e.spin + k * TAU / arms, 165, 7 * e.dmgScale, 7, '#c4b5fd');
      if (Math.random() < 0.3) sfx('bossShot');
    }
    if (e.mortT <= 0) {   // bombardeo: marcas en el suelo que explotan al poco
      e.mortT = p2 ? 3 : 4.2;
      for (const Q of alivePlayers()) for (let k = 0; k < (p2 ? 4 : 3); k++) {
        const a = Math.random() * TAU, r = k ? rand(60, 160) : 0;
        hazards.push({ kind: 'mortar', x: clamp(Q.x + Math.cos(a) * r, 30, WORLD.w - 30), y: clamp(Q.y + Math.sin(a) * r, 30, WORLD.h - 30), r: 75, t: 0, life: 1.15 + k * 0.15, dmg: 18 * e.dmgScale });
      }
      sfx('meteor');
    }
  },
};
// peligros de los jefes en el suelo: bombardeos, charcos de ácido, fuego, ondas...
function updateHazards(dt) {
  for (const h of hazards) {
    h.t += dt;
    if (h.kind === 'mortar' || h.kind === 'glob') {
      if (h.t >= h.life && !h.done) {
        h.done = true;
        rings.push({ x: h.x, y: h.y, r: 0, max: h.r, t: 0, life: 0.3, color: h.kind === 'glob' ? '#a3e635' : '#f97316' });
        burst(h.x, h.y, h.kind === 'glob' ? '#a3e635' : '#fb923c', 16, 260, 4);
        hurtPlayers(Q => d2(Q.x, Q.y, h.x, h.y) < (h.r + Q.r) ** 2, h.dmg);
        if (h.kind === 'glob') hazards.push({ kind: 'acid', x: h.x, y: h.y, r: 65, t: 0, life: 5, dmg: 6, tick: 0 });
        game.shake = Math.max(game.shake, 4);
        sfx(h.kind === 'glob' ? 'spit' : 'boom');
      }
    } else if (h.kind === 'acid' || h.kind === 'fire') {
      h.tick -= dt;
      if (h.tick <= 0) { h.tick = 0.5; hurtPlayers(Q => d2(Q.x, Q.y, h.x, h.y) < (h.r + Q.r * 0.5) ** 2, h.dmg); }
    } else if (h.kind === 'quake') {
      h.r = h.max * Math.min(1, h.t / h.life);
      hurtPlayers(Q => { if (h.hitP.includes(Q)) return false; const d = Math.hypot(Q.x - h.x, Q.y - h.y); if (Math.abs(d - h.r) < 20 + Q.r) { h.hitP.push(Q); return true; } return false; }, h.dmg);
    }
  }
  hazards = hazards.filter(h => h.t < h.life && !(h.done && h.t >= h.life));
}
function drawHazards(cx, cy, top) {
  for (const h of hazards) {
    const x = h.x - cx, y = h.y - cy, f = Math.min(1, h.t / h.life);
    if (x < -h.r - 60 || y < -h.r - 400 || x > VW + h.r + 60 || y > VH + h.r + 60) continue;
    ctx.save();
    if (!top) {
      if (h.kind === 'mortar' || h.kind === 'glob' || h.kind === 'shadow') {   // aviso en el suelo que se va llenando
        const col = h.kind === 'glob' ? '163,230,53' : h.kind === 'shadow' ? '0,0,0' : '239,68,68';
        ctx.fillStyle = `rgba(${col},${h.kind === 'shadow' ? 0.15 + f * 0.35 : 0.12})`; circle(x, y, h.r); ctx.fill();
        if (h.kind !== 'shadow') { ctx.fillStyle = `rgba(${col},.3)`; circle(x, y, h.r * f); ctx.fill(); }
        ctx.strokeStyle = `rgba(${h.kind === 'shadow' ? '239,68,68' : col},.85)`; ctx.lineWidth = 2.5; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -game.t * 40; circle(x, y, h.r); ctx.stroke(); ctx.setLineDash([]);
      } else if (h.kind === 'acid' || h.kind === 'fire') {
        const fa = Math.min(1, (h.life - h.t) * 1.5, h.t * 5), acid = h.kind === 'acid';
        ctx.globalAlpha = 0.55 * fa; ctx.fillStyle = acid ? '#65a30d' : '#c2410c'; ctx.beginPath(); ctx.ellipse(x, y, h.r, h.r * 0.8, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.8 * fa;
        for (let i = 0; i < 6; i++) { const a = i * 1.7 + h.t * (acid ? 1 : 3), rr = h.r * (0.2 + (i % 3) * 0.25); ctx.fillStyle = acid ? '#bef264' : (i % 2 ? '#fde047' : '#f97316'); circle(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8, acid ? 4 + (i % 3) * 2 : 5 + Math.sin(game.t * 12 + i) * 2.5); ctx.fill(); }
      } else if (h.kind === 'quake') {
        ctx.globalAlpha = 1 - f; ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 14 * (1 - f) + 3; circle(x, y, h.r); ctx.stroke();
        ctx.strokeStyle = '#78716c'; ctx.lineWidth = 3; circle(x, y, Math.max(0, h.r - 12)); ctx.stroke();
      }
    } else if (h.kind === 'mortar' || h.kind === 'glob') {   // el proyectil cayendo
      const hh = (1 - f) * 420;
      if (h.kind === 'glob') { const sx = h.sx - cx, sy = h.sy - cy, px = sx + (x - sx) * f, py = sy + (y - sy) * f - Math.sin(f * Math.PI) * 220; ctx.fillStyle = '#a3e635'; circle(px, py, 11); ctx.fill(); ctx.fillStyle = '#ecfccb'; circle(px - 3, py - 3, 3.5); ctx.fill(); }
      else { ctx.fillStyle = '#292524'; circle(x + (1 - f) * 120, y - hh, 12); ctx.fill(); ctx.fillStyle = '#f97316'; circle(x + (1 - f) * 120 - 3, y - hh - 3, 4); ctx.fill(); }
    }
    ctx.restore();
  }
}
function spawnItemNear(kindKey, x, y) {
  let key = kindKey;
  if (!key) key = pickWeighted(Object.entries(ITEMS).map(([k, v]) => ({ k, w: v.w }))).k;
  if (x === undefined) {
    for (let i = 0; i < 16; i++) {   // en suelo pisable: ni en el vacío, ni en el agua, ni dentro de una casa
      const a = Math.random() * TAU, r = rand(220, 420) * (i < 10 ? 1 : 0.6);
      x = clamp(P.x + Math.cos(a) * r, 60, WORLD.w - 60);
      y = clamp(P.y + Math.sin(a) * r, 60, WORLD.h - 60);
      if (!solidAt(x, y) && pfReachable(x, y)) break;
    }
  }
  items.push({ key, x, y, t: 0, life: key === 'comida' ? 12 : 35, bob: Math.random() * 6 });
}

// muros de la barricada
function segDist(px, py, w) {
  const vx = w.x2 - w.x1, vy = w.y2 - w.y1;
  const t = clamp(((px - w.x1) * vx + (py - w.y1) * vy) / (vx * vx + vy * vy), 0, 1);
  const cx = w.x1 + vx * t, cy = w.y1 + vy * t;
  return { d: Math.hypot(px - cx, py - cy), cx, cy };
}

