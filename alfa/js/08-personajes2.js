'use strict';
// =============================================================== personajes nuevos: Tahúr, Pilota y Mancha
// velocidad a la que anda el jugador ahora mismo
function moveSpeed() {
  const locked = P.windup || P.kiCharge || P.flight || P.sgFly > 0 || P.rbJt > 0 || P.mechDrop || P.jump || (P.breath && P.c.id === 'guerrero');   // quieto mientras carga
  return (locked ? 0 : 1) * P.speed * (ultBuff('hunt') ? 1.4 : 1) * (P.transform > 0 ? 1.2 : 1) * (P.breath ? 0.35 : 1) * (P.boost > 0 ? 1.8 : 1) * (P.spinCharge ? 0.5 : 1) * (P.barrier > 0 ? 0.6 : 1) * charSpeedMult();
}
// corta los desplazamientos en marcha: guardan puntos del sitio (o del mapa) que se acaba de dejar
function cortaMov(Q) {
  const plan = Q.projPlan || Q.projRun; if (plan) for (const z of zones) if (z.type === 'pframe' && z.plan && (z.o === Q || !z.o)) { z.plan = false; z.life = z.t + 0.2; }
  Q.jump = Q.zip = Q.web = Q.tunnel = Q.projPlan = Q.projRun = Q.dash = Q.rush = null;
  Q.svx = Q.svy = 0; Q.sgFly = 0; Q.bkUlt = 0; Q.storm = 0; Q.stormLast = null; Q.pzHook = 0; Q.bmFF = 0; Q._suelta = false; Q._sl = undefined; Q._slT = undefined; Q._okx = undefined;
  { const X = Q.c && AIX[Q.c.id]; if (X && X.corta) X.corta(Q, !(Q.hp > 0)); }   // marcas, formas y acompañantes propios
  Q._vj = (Q._vj || 0) + 1;   // los saltos que estaban a punto de llegar comparan este número y no se hacen
}
// velocidad extra según el estado del personaje
function charSpeedMult() {
  let m = 1;
  if (P.animLock > 0) m *= 0.3;   // preparando el golpe de la ulti
  if (P.hball > 0) m *= 1.85;
  if (P.aaScoot > 0) m *= 1.7;   // patinete de aire de Aang
  if (P.lastStand && P.hp < P.maxHp * 0.3) m *= 1.35;
  if (P.entenBoost > 0) m *= 1.45;
  if (P.angryDuo > 0) m *= 1.4;
  if (P.cycle > 0) m *= 2.1;
  if (P.fusKind) m *= P.fusFrenzy > 0 ? 1.9 : 1.15;
  if (P.titan > 0) m *= 1.15;
  if (P.spin > 0) m *= 1.3;
  if (P.c.id === 'broly') m *= 1 + (P.rage || 0) / 400;
  if (P.r100 > 0) m *= 1.3;
  if (P.c.id === 'ritmo') m *= P.skate || 1;
  if (P.c.id === 'pilota' && !P.mechOn) m *= 1.32;
  if (P.pose > 0) m *= 0.05;
  if (P.domCast > 0) m = 0;   // abriendo un dominio: quieto
  if (P.thorBeam > 0) m *= 0.55;
  if (P.c.id === 'kaiju') m *= gzSpeed(P);   // ágil, normal o lentísimo según el estilo y la forma
  if (P.bSpd > 0) m *= 1.4;
  m *= P.synSpd || 1;
  if (P.wet > 0) m *= 0.6;   // en el agua o el barro vas más lento
  if (rule('turbo')) m *= 1.35;
  if (P.c.id === 'proyector') m *= (P.projPlan || P.projRun ? 0 : 1) * (1 + (P.accel || 0) * 0.1);
  if (P.adren && P.hp < P.maxHp * 0.4) m *= 1 + P.adren * 0.5;
  if (P.auraInf > 0) m *= 1.35;
  if (P.trueForm > 0) m *= 1.2;
  if (P.submerged) m *= P.diveSpeed || 1.9;
  if (P.jackpot > 0) m *= 1.5;
  if (P.luckSpeed > 0) m *= 1.2;
  if (P.moon > 0) m *= 1.3;
  if (P.sande > 0) m *= 1.3;
  if (P.star > 0) m *= 1.35;
  if (P.ball > 0) m *= 1.6;
  if (P.inhale) m *= 0.6;
  if (P.giant > 0) m *= 0.9;
  if (P.berserk > 0) m *= 1.35;
  if (P.tornado > 0) m *= 1.4;
  if (P.war > 0) m *= 1.15;
  if (P.c.id === 'omni' && P.alien >= 0) m *= ALIENS[P.alien].sp;
  if (P.champ > 0) m *= 2;
  if (P.c.id === 'rayo' && P.drive > 0) m *= 1.7;
  if (P.flyF > 0) m *= 1.8;
  if (P.copter > 0) m *= 1.6;   // Doraemon con el gorrocóptero
  if (game && game.inspect) m *= 3;
  if (P.brawl > 0) m *= 1.3;
  if (curBiome === 'nieve' && zones.some(z => z.type === 'blizzard')) m *= 0.85;
  if (P.swordBuff > 0) m *= 1.05;
  if (P.aku > 0) m *= 1.25;
  if (P.building) m *= 0.85;
  if (P.c.id === 'topo') m *= P.burrow ? (P.digSpeed || 1.15) : 0;   // el topo solo se mueve bajo tierra
  return m;
}
// velocidad de ataque extra (premios de la tragaperras)
function rateBonus() { return (P.lastStand && P.hp < P.maxHp * 0.3 ? 1.35 : 1) * (P.bRate > 0 ? 1.5 : 1) * (P.jackpot > 0 ? 2 : 1) * (P.luckSpeed > 0 ? 1.25 : 1); }
function dmgBonus() { return (P.fusKind ? 1.6 : 1) * (P.fusFrenzy > 0 ? 2.5 : 1) * (P.titan > 0 ? 2.2 : 1) * (P.orga > 0 ? 2 : 1) * (P.za > 0 && P.zaPow ? 3 : 1) * (P.c.id === 'duo' ? 1 + Math.min(P.streakKeep ? 1 : 0.6, (P.streak || 0) * 0.01 * (P.streakPow || 1)) : 1) * (P.c.id === 'vegeta' && P.hp < P.maxHp * 0.4 ? 1.35 + (P.pride || 0) : 1) * (P.c.id === 'broly' ? 1 + (P.rage || 0) / 200 : 1) * (P.lssj > 0 ? 1.6 : 1) * (P.megaMech > 0 ? 1.4 : 1) * (P.r100 > 0 ? 2 : 1) * (P.synDmg || 1) * (P.c.id === 'thanos' && P.stones && P.stones.includes('poder') ? 1.25 : 1) * (P.bDmg > 0 ? 1.5 : 1) * (P.adren && P.hp < P.maxHp * 0.4 ? 1 + P.adren : 1) * (P.c.id === 'sonrisa' ? 1 + (P.grin || 0) * 0.6 : 1) * (P.c.id === 'aura' ? 1 + (P.aura || 0) / 200 * (P.auraPow || 1) : 1) * (P.c.id === 'omni' && P.ultimate > 0 ? 2 : 1) * (P.c.id === 'verde' ? 1 + (P.ira || 0) / 100 * (P.iraPow || 1) : 1) * (P.swordBuff > 0 ? 1.4 : 1) * (P.chaosOn > 0 ? 1.5 : 1) * (P.cherryT > 0 ? 1.3 : 1) * (P.c.id === 'taladro' ? 1 + Math.min(P.spiralInf ? 99 : 1.5, (P.spiral || 0) / 200) : 1) * (P.luckDmg > 0 ? 1.3 : 1) * (P.luckSmall > 0 ? 1.1 : 1) * (P.souls ? 1 + (P.soulLord ? P.souls / 250 : Math.min(2, P.souls / 500)) : 1) * (P.sgPow > 0 && P.c.id === 'kaiju' ? 1 + P.sgPow : 1); }

// ---------- Tahúr: tragaperras
const SLOT_KEYS = ['siete', 'bar', 'diamante', 'campana', 'cereza', 'limon'];
const SLOT_PRIZES = {
  jackpot:  { label: '¡¡JACKPOT!!', color: '#facc15' },
  diamante: { label: 'Lluvia de fichas', color: '#67e8f9' },
  bar:      { label: '+30 % de daño', color: '#f87171' },
  campana:  { label: '¡Más rápido!', color: '#fde047' },
  cereza:   { label: '¡Curación!', color: '#4ade80' },
  limon:    { label: 'Premio pequeño', color: '#bef264' },
  nada:     { label: '¡Casi!', color: '#94a3b8' },
};
function rollSlot(sure) {
  const jp = Math.min(0.5, 0.025 * (P.luck || 1) * (P.houseWins ? 4 : 1) * (sure ? 4 : 1));
  if (Math.random() < jp) return 'jackpot';
  return pickWeighted([{ k: 'diamante', w: 8 }, { k: 'bar', w: 13 }, { k: 'campana', w: 13 }, { k: 'cereza', w: 15 }, { k: 'limon', w: 20 },
    { k: 'nada', w: sure || P.houseWins ? 0 : 31 }]).k;
}
function slotFaces(prize) {   // lo que se ve en los rodillos
  if (prize === 'jackpot') return ['siete', 'siete', 'siete'];
  if (prize === 'limon') { const o = SLOT_KEYS[1 + Math.floor(Math.random() * 5)]; return ['limon', 'limon', o === 'limon' ? 'cereza' : o]; }
  if (prize !== 'nada') return [prize, prize, prize];
  const f = [0, 1, 2].map(() => SLOT_KEYS[Math.floor(Math.random() * 6)]);
  if (f[0] === f[1] && f[1] === f[2]) f[2] = SLOT_KEYS[(SLOT_KEYS.indexOf(f[2]) + 1) % 6];
  if (f[0] === 'limon' && f[1] === 'limon') f[1] = 'bar';
  if (f[0] === 'siete' && f[1] === 'siete') f[2] = 'limon';   // ¡casi!
  return f;
}
function startSlot(n, sure) {
  P.slotSpin = { t: 1.05, total: 1.05, n, sure: !!sure };
  rollSpin(P.slotSpin);
  sfx('slot');
}
function rollSpin(sp) { sp.p = rollSlot(sp.sure); const f = slotFaces(sp.p); sp.a = f[0]; sp.b = f[1]; sp.c = f[2]; }
function finishSlot() {
  const sp = P.slotSpin, prize = sp.p, f = [sp.a, sp.b, sp.c], info = SLOT_PRIZES[prize], m = P.prizeMult || 1;
  P.slotShow = { a: f[0], b: f[1], c: f[2], t: 1.8, label: info.label, color: info.color };
  if (prize !== 'jackpot') addText(P.x, P.y - 78, info.label, info.color, 18, true, 1.4);
  if (prize === 'jackpot') {
    P.jackpot = 60; heal(P.maxHp);
    cutin('¡¡JACKPOT!!', 'Técnica inversa automática · 1 minuto inmortal, el doble de rápido atacando y un 50 % más rápido');
    rings.push({ x: P.x, y: P.y, r: 0, max: 260, t: 0, life: 0.8, color: '#facc15' });
    burst(P.x, P.y, '#facc15', 60, 420, 5);
    game.flash = Math.max(game.flash, 0.2); game.shake = Math.max(game.shake, 10);
    sfx('jackpot');
  } else if (prize === 'diamante') {
    for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, r = rand(30, 120); gems.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, v: 3, pull: false }); }
    stats.goldBonus = (stats.goldBonus || 0) + 10;
    burst(P.x, P.y - 30, '#67e8f9', 24, 260, 4); sfx('coin');
  } else if (prize === 'bar') { P.luckDmg = 15 * m; sfx('ready'); }
  else if (prize === 'campana') { P.luckSpeed = 12 * m; sfx('ready'); }
  else if (prize === 'cereza') { heal(P.maxHp * 0.35); sfx('pickup'); }
  else if (prize === 'limon') { heal(10); P.luckSmall = 8 * m; sfx('pickup'); }
  else { P.abCd *= 0.5; sfx('hit'); }
  sp.n--;
  if (sp.n > 0) { sp.t = sp.total = 0.85; rollSpin(sp); sfx('slot'); }
  else {
    P.slotSpin = null;
    if (sp.sure) coinRain();
  }
}
function coinRain() {   // ulti: fichas doradas que caen y explotan
  for (let i = 0; i < 24; i++) later(i * 0.06, () => {
    const list = enemies.filter(e => !e.dead && onScreen(e, -10));
    const e = list.length ? list[Math.floor(Math.random() * list.length)] : null;
    const x = e ? e.x + rand(-10, 10) : P.x + rand(-VW / 2.6, VW / 2.6), y = e ? e.y + rand(-10, 10) : P.y + rand(-VH / 2.6, VH / 2.6);
    markers.push({ x, y, t: 0, life: 0.35, r: 40, color: '#facc15', coin: true });
    later(0.35, () => { explosionAt(x, y, 60 * P.wDmg, 75, '#facc15', true); sfx('coin'); });
  });
}

// ---------- Pilota: el mecha
function mechBreak() {
  P.mechOn = false; P.mechHp = 0; P.r = 13;
  P.hurtCd = 1.5; P.dash = null;
  if (P.ejectBoom) { explosionAt(P.x, P.y, 120 * P.wDmg, 160, '#ec4899'); P.shield = Math.max(P.shield, 3); }
  else { rings.push({ x: P.x, y: P.y, r: 0, max: 120, t: 0, life: 0.4, color: '#ec4899' }); burst(P.x, P.y, '#f9a8d4', 30, 300, 4); sfx('boom'); }
  burst(P.x, P.y, '#64748b', 20, 250, 5);
  if (decals.length > 220) decals.shift();
  decals.push({ x: P.x, y: P.y, r: 26, color: '#1f2937', t: 0, rot: Math.random() * TAU });
  addText(P.x, P.y - 40, '¡MEKA destruido! Carga la ulti para pedir otro', '#f9a8d4', 16, true, 1.8);
  game.shake = Math.max(game.shake, 9);
}
function mechSelfDestruct() {
  const mx = P.x, my = P.y, R = 320 * (P.mechBoom || 1), ang = P.angle;
  P.mechOn = false; P.mechHp = 0; P.r = 13;
  P.dash = { t: 0.3, vx: -Math.cos(ang) * 850, vy: -Math.sin(ang) * 850, hit: [], dmg: 0 };
  markers.push({ x: mx, y: my, t: 0, life: 2.2, r: R, color: '#ec4899', mechbomb: true, ang });
  dvSelfDestructFx(mx, my, R);
  later(2.2, () => {
    explosionAt(mx, my, 650 * P.wDmg, R, '#ec4899');
    rings.push({ x: mx, y: my, r: 0, max: R * 1.3, t: 0, life: 0.7, color: '#fbcfe8' });
    burst(mx, my, '#f9a8d4', 60, 700, 6); dvBoomFx(mx, my, R, ang);
    if (decals.length > 220) decals.shift();
    decals.push({ pj: P.c.id, x: mx, y: my, r: 90, color: '#1c1917', t: 0, rot: 0 });
    game.shake = 24; game.flash = Math.max(game.flash, 0.25);
    sfx('nuke');
  });
  cutin('¡AUTODESTRUCCIÓN!', 'Carga la ulti para pedir otro mecha');
}
function mechCall() {
  P.mechDrop = { t: 1, total: 1 };
  markers.push({ x: P.x, y: P.y, t: 0, life: 1, r: 120, color: '#ec4899', mechcall: true, follow: true });
  cutin('¡LLAMAR AL MECHA!', '');
  sfx('meteor');
}
function mechLand() {
  P.mechDrop = null;
  P.mechOn = true; P.mechHp = P.mechMax; P.r = 22;
  explosionAt(P.x, P.y, 150 * P.wDmg, 130, '#ec4899'); dvBoomFx(P.x, P.y, 110);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 150 * 150) stun(e, 1.2);
  rings.push({ x: P.x, y: P.y, r: 0, max: 200, t: 0, life: 0.5, color: '#f9a8d4' });
  game.shake = Math.max(game.shake, 16);
  addText(P.x, P.y - 50, '¡MEKA listo!', '#f9a8d4', 20, true, 1.2);
  sfx('punch');
}
function shootMech() {
  const c = P.c;
  if (P.fireCd > 0) return false;
  if (P.mechOn) {   // cañones dobles que disparan por turnos
    P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * rateBonus());
    P.swing = -P.swing;
    const px = -Math.sin(P.angle), py = Math.cos(P.angle), n = 1 + P.extraProj;
    for (let i = 0; i < n; i++) {
      const a = P.angle + (n > 1 ? (i - (n - 1) / 2) * 0.12 : 0) + rand(-c.spread, c.spread);
      const gx = P.x + Math.cos(P.angle) * 30 + px * 13 * P.swing, gy = P.y + Math.sin(P.angle) * 30 + py * 13 * P.swing;
      bulletOut(gx, gy, a, c.bulletSpeed, c.dmg * P.wDmg * (P.mechDmg || 1), { life: c.range / c.bulletSpeed, hitsLeft: 1 + P.pierce, r: c.bulletSize, color: c.bullet, knock: c.knock, style: 'mech' });
      particles.push({ x: gx, y: gy, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 0, life: 0.1, color: '#fde68a', size: 6 });
    }
    sfx('mech');
  } else {          // a pie: una pistola
    P.fireCd = 1 / (3.6 * P.rateMult * (P.fury > 0 ? 1.3 : 1) * rateBonus());
    const n = 1 + P.extraProj;
    for (let i = 0; i < n; i++) {
      const a = P.angle + (n > 1 ? (i - (n - 1) / 2) * 0.12 : 0) + rand(-0.03, 0.03);
      bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, 950, 11 * P.wDmg, { life: 0.65, hitsLeft: 1 + P.pierce, r: 4, color: '#fef3c7', knock: 4, style: 'tracer' });
    }
    sfx('rifle');
  }
  stats.shots++; P.recoil = 1;
  return true;
}

// ---------- Mancha: pintura en el suelo
function paintSplat(x, y, r) {
  let n = 0, oldest = null;
  for (const z of zones) if (z.type === 'paint' && z.o === P && z.t < z.life - 0.4) { n++; if (!oldest || z.t > oldest.t) oldest = z; }
  if (n > 90 && oldest) oldest.life = oldest.t + 0.4;   // hay un límite: la más vieja se seca
  zones.push({ type: 'paint', x, y, r, t: 0, life: 7 + (P.paintLife || 0), tick: rand(0, 0.25), seed: Math.random() * 6, color: P.c.color });
}
function onPaint(Q) {
  for (const z of zones) if (z.type === 'paint' && z.o === Q && z.t < z.life - 0.2 && d2(z.x, z.y, Q.x, Q.y) < (z.r * 0.9) ** 2) return true;
  return false;
}

// cosas de cada personaje que pasan cada fotograma
function updateCharExtras(dt) {
  if (P.emote) { P.emote.t -= dt; if (P.emote.t <= 0) P.emote = null; }
  if (P.jackpot > 0) { P.jackpot -= dt; if (Math.random() < 0.4) particles.push({ x: P.x + rand(-18, 18), y: P.y + rand(-18, 18), vx: 0, vy: -60, t: 0, life: 0.5, color: Math.random() < 0.5 ? '#facc15' : '#fef9c3', size: 4 }); }
  if (P.luckDmg > 0) P.luckDmg -= dt;
  if (P.luckSpeed > 0) P.luckSpeed -= dt;
  if (P.luckSmall > 0) P.luckSmall -= dt;
  if (P.slotShow) { P.slotShow.t -= dt; if (P.slotShow.t <= 0) P.slotShow = null; }
  if (P.slotSpin) { P.slotSpin.t -= dt; if (P.slotSpin.t <= 0) finishSlot(); }
  const id = P.c.id;
  if (P.moon > 0) { P.moon -= dt; if (Math.random() < 0.3) particles.push({ x: P.x + rand(-20, 20), y: P.y + rand(-20, 20), vx: 0, vy: -40, t: 0, life: 0.5, color: '#c4b5fd', size: 3 }); }
  if (P.choke) {   // Tirano: agarre oscuro
    const ch = P.choke; ch.t -= dt; ch.tick -= dt;
    for (const e of enemies) {
      if (e.dead || d2(e.x, e.y, ch.x, ch.y) > (ch.r + e.r) ** 2) continue;
      if (e.type !== 'jefe') { stun(e, 0.3); const dx = ch.x - e.x, dy = ch.y - e.y; e.x += dx * dt * 1.2; e.y += dy * dt * 1.2; }
      if (ch.tick <= 0) damageEnemy(e, 50 * 0.25 * P.wDmg);
    }
    if (ch.tick <= 0) ch.tick = 0.25;
    if (Math.random() < 0.6) { const a = Math.random() * TAU, rr = rand(0, ch.r); particles.push({ x: ch.x + Math.cos(a) * rr, y: ch.y + Math.sin(a) * rr, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 60, t: 0, life: 0.5, color: Math.random() < 0.5 ? '#dc2626' : '#111827', size: 4 }); }
    if (ch.t <= 0) {
      P.choke = null;
      explosionAt(ch.x, ch.y, 380 * P.wDmg, ch.r, '#dc2626');
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, ch.x, ch.y) < (ch.r + e.r) ** 2) stun(e, 1.2);
      rings.push({ x: ch.x, y: ch.y, r: 0, max: ch.r * 1.3, t: 0, life: 0.6, color: '#111827' });
      if (decals.length > 220) decals.shift();
      decals.push({ pj: P.c.id, x: ch.x, y: ch.y, r: ch.r * 0.45, color: '#1c1917', t: 0, rot: 0 });
      game.shake = Math.max(game.shake, 20); sfx('punch');
    }
  }
  if (P.sande > 0) {   // implante: estelas de colores
    P.sande -= dt; P.ghostT = (P.ghostT || 0) - dt;
    if (P.ghostT <= 0) { P.ghostT = 0.05; ghosts.push({ x: P.x, y: P.y, a: P.angle, t: 0, life: 0.45, hue: (game.t * 400) % 360, o: P, ult: P.fury > 0 }); }
  }
  if (P.giant > 0) P.giant -= dt;
  if (P.barrage) {   // ráfaga del espíritu
    const br = P.barrage; br.t -= dt; br.acc -= dt;
    while (br.acc <= 0) {
      br.acc += 0.06;
      const range = 130 * P.reachMult, hits = coneHit(range, 1.1, 9 * P.wDmg, 4, false);
      if (P.rushHeal && hits.length) P.hp = Math.min(P.maxHp, P.hp + hits.length * 0.5);
      const a = P.angle + rand(-0.45, 0.45), d = rand(30, range);
      particles.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, t: 0, life: 0.15, color: '#e9d5ff', size: 10 });
      if (Math.random() < 0.3) sfx('hit');
    }
    if (br.t <= 0) P.barrage = null;
  }
  if (P.tstop > 0) P.tstop -= dt;
  if (id === 'anima' && Math.random() < dt * 2.5) texts.push({ x: P.x + (P.tstop > 0 ? (Math.random() < 0.5 ? -1 : 1) * rand(74, 116) : rand(-40, 40)), y: P.y - 30 + rand(-20, 10), txt: 'ゴ', color: '#a855f7', size: 18, bold: true, t: 0, life: 1 });   // aura amenazante (con el tiempo parado, a los lados: encima está el reloj)
  if (id === 'giro' && P.orbitYo) {   // yoyós girando alrededor
    const o = P.orbitYo; o.t -= dt; o.ang += dt * 7; o.tick -= dt;
    if (o.tick <= 0) { o.tick = 0.12; for (let k = 0; k < 2; k++) { const a = o.ang + k * Math.PI, x = P.x + Math.cos(a) * 85, y = P.y + Math.sin(a) * 85; for (const e of enemies) if (!e.dead && !(e.charm > 0) && d2(e.x, e.y, x, y) < (16 + e.r) ** 2) damageEnemy(e, 12 * P.wDmg); } }
    if (o.t <= 0) P.orbitYo = null;
  }
  if (P.jump) {   // Saltarín en el aire
    const j = P.jump; j.t -= dt;
    const f = 1 - j.t / j.total; P.x = j.sx + (j.tx - j.sx) * f; P.y = j.sy + (j.ty - j.sy) * f;
    if (j.t <= 0) {
      P.jump = null; const hulk = P.c.id === 'verde', R = P.bigJump ? 200 : hulk ? 215 : 115;
      for (const e of enemies) if (!e.dead && !(e.charm > 0) && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, (hulk ? 110 : 60) * P.wDmg); stun(e, hulk ? 1.3 : 0.8); }
      if (hulk) game.shake = Math.max(game.shake, 18);
      if (!hulk) rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.35, color: '#fde047' });   // la Bestia verde tiene su propio impacto (69-verde.js)
      if (P.c.id === 'aventurero') slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU * 0.98, range: R, t: 0, life: 0.3, style: 'blade', flip: 1, follow: true });
      if (!hulk) burst(P.x, P.y, '#d6d3d1', 14, 220, 4); game.shake = Math.max(game.shake, 8); P.hurtCd = Math.max(P.hurtCd, 0.3); sfx('punch');
    }
  }
  if (P.star > 0) {   // superestrella: lo que toca recibe mucho daño
    P.star -= dt; P.starT = (P.starT || 0) - dt;
    if (P.starT <= 0) { P.starT = 0.15; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (P.r + e.r + 10) ** 2) { damageEnemy(e, 45 * P.wDmg); rfx({ k: 'estrellazo', x: e.x, y: e.y, a: Math.atan2(e.y - P.y, e.x - P.x), life: 0.38 }); } }
  }
  if (P.ball > 0) {   // Cazadora en esfera: suelta bombas
    P.ball -= dt; P.bombT -= dt;
    if (P.bombT <= 0) {
      P.bombT = 0.4; const bx = P.x, by = P.y, pw = P.bombPow || 1;
      markers.push({ x: bx, y: by, t: 0, life: 0.6, r: 14, color: '#f472b6', coin: false });
      later(0.6, () => { explosionAt(bx, by, 40 * P.wDmg * pw, 70 * (0.8 + pw * 0.2), '#f472b6', true); sfx('boom'); });
    }
    if (P.ball <= 0) { P.ball = 0; P.r = P.c.r; }
  }
  if (id === 'gloton') {   // aspirar
    const feast = P.feast > 0; if (feast) P.feast -= dt;
    if (P.inhale || feast) {
      const big = P.bigSuck, R = (feast ? 520 : 220) * (P.suckPow || 1) * (big ? 2 : 1), arc = feast ? TAU : 1.1, mx = P.x + Math.cos(P.angle) * P.r, my = P.y + Math.sin(P.angle) * P.r;
      for (const e of enemies) {
        if (e.dead || e.type === 'jefe' || e.charm > 0) continue;
        const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
        if (d > R + e.r || (!feast && Math.abs(angDiff(Math.atan2(-dy, -dx), P.angle)) > arc / 2)) continue;
        const pull = (feast ? 420 : 280) * (P.suckPow || 1) * (e.elite && !big ? 0.3 : 1);
        e.x += dx / d * pull * dt; e.y += dy / d * pull * dt; e.stun = Math.max(e.stun || 0, 0.1);
        if (d < P.r + e.r + 8 && (!e.elite || big || feast)) {   // ¡ñam!
          const cp = COPY[e.type];
          e._sinCuerpo = 1; killEnemy(e);
          P.hp = Math.min(P.maxHp, P.hp + 3 * (big ? 3 : 1));
          if (cp && !feast) { if (P.copy !== cp.name) addText(P.x, P.y - 44, '¡Poder: ' + cp.name + '!', cp.color, 17, true, 1); P.copy = cp.name; }
          burst(mx, my, '#ffd1e8', 6, 120, 3); sfx('bite');
        }
      }
      if (Math.random() < 0.8) { const a = P.angle + rand(-arc / 2, arc / 2), r = rand(60, Math.min(R, 260)); particles.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, t: 0, life: 0.3, color: 'rgba(236,252,203,.7)', size: 3 }); }
    }
  }
  if (P.vbeamT > 0) P.vbeamT -= dt;
  if (id === 'psiquico') {
    if (P.overflow > 0) {
      P.overflow -= dt; P.psyT = (P.psyT || 0) - dt;
      if (P.psyT <= 0) { P.psyT = 0.25; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (200 + e.r) ** 2) damageEnemy(e, 45 * 0.25 * P.wDmg * 2); }
      if (Math.random() < 0.7) { const a = Math.random() * TAU; particles.push({ x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 30, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, t: 0, life: 0.5, color: Math.random() < 0.5 ? '#c084fc' : '#f0abfc', size: 5 }); }
    } else if (enemies.some(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 300 * 300)) addEmo(dt * 1.2);   // la tensión también sube
  }
  if (id === 'voltio') {
    if (mouse.down && !P.megaT) P.vcharge = Math.min(1, (P.vcharge || 0) + dt * 0.9 * (P.busterFast || 1));   // la carga se ve en 104-voltio.js
    else if (P.vcharge > 0) { if (P.vcharge > 0.35) busterBig(P.vcharge); P.vcharge = 0; }
    if (P.megaT > 0) { P.megaT -= dt; P.megaAcc -= dt; if (P.megaAcc <= 0) { P.megaAcc = 0.3; busterBig(1); } if (P.megaT <= 0) P.megaT = 0; }
    vlTick(dt);
  }
  if (P.zip) {   // Capitán volando con el gancho
    const z = P.zip; z.t += dt;
    const f = Math.min(1, z.t / z.dur), ef = 1 - (1 - f) * (1 - f);
    P.x = z.sx + (z.tx - z.sx) * ef; P.y = z.sy + (z.ty - z.sy) * ef;
    if (Math.random() < 0.7) particles.push({ x: P.x, y: P.y, vx: rand(-20, 20), vy: rand(-20, 20), t: 0, life: 0.3, color: 'rgba(226,232,240,.7)', size: 6 });
    if (f >= 1) { P.zip = null; pushOutSolids(P); zipSpin(); P.hurtCd = Math.max(P.hurtCd, 0.3); }
  }
  if (P.storm > 0) {   // huracán de acero: de enemigo en enemigo
    P.storm -= dt;
    if (!P.zip) {
      P.stormNext -= dt;
      if (P.stormNext <= 0) {
        const e = nearestEnemy(P.x, P.y, 520, P.stormLast ? [P.stormLast] : null);
        if (e) { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; P.stormLast = e; zipTo(e.x - dx / d * (e.r + P.r), e.y - dy / d * (e.r + P.r)); P.stormNext = 0.05; }
        else P.stormNext = 0.2;
      }
    }
    if (P.storm <= 0) P.storm = 0;
  }
  if (P.upper > 0) P.upper -= dt;
  if (P.swordBuff > 0) { P.swordBuff -= dt; if (Math.random() < 0.3) particles.push({ x: P.x + rand(-14, 14), y: P.y + rand(-14, 14), vx: 0, vy: -40, t: 0, life: 0.4, color: '#93c5fd', size: 3 }); }
  if (P.chaosSlow > 0) P.chaosSlow -= dt;
  if (P.chaosOn > 0) { P.chaosOn -= dt; if (Math.random() < 0.5) particles.push({ x: P.x + rand(-12, 12), y: P.y + rand(-12, 12), vx: 0, vy: -50, t: 0, life: 0.35, color: Math.random() < 0.5 ? '#fde047' : '#ef4444', size: 3 }); }
  if (P.cherryT > 0) P.cherryT -= dt;
  if (P.chomp > 0) P.chomp -= dt;
  if (P.aku > 0) { P.aku -= dt; if (Math.random() < 0.6) particles.push({ x: P.x + rand(-16, 16), y: P.y + rand(-16, 16), vx: 0, vy: -40, t: 0, life: 0.4, color: Math.random() < 0.5 ? '#fde047' : '#22c55e', size: 4 }); }
  if (P.rage > 0) P.rage -= dt;
  if (P.mbeamT > 0) P.mbeamT -= dt;
  if (P.pbeamT > 0) { P.pbeamT -= dt; if (P.c.id === 'cazaespectros' && P.pLockE && !P.pLockE.dead) { P.pAng = Math.atan2(P.pLockE.y - P.y, P.pLockE.x - P.x); P.pEx = P.pLockE.x; P.pEy = P.pLockE.y; } }
  if (P.war > 0) { updateWar(dt); if (P.c.id === 'coloso') warCharge(dt); } else if (P.wch) P.wch = 0;
  if (P.c.id === 'omni') {
    if (P.alien >= 0 && !(P.ultimate > 0)) { P.alienT -= dt; if (P.alienT <= 0) { P.alien = -1; P.omniCd = P.omniFast ? 0.5 : 6 / (P.omniRe || 1); addText(P.x, P.y - 44, 'El reloj se apaga…', '#86efac', 14, true, 1); sfx('reload'); } }
    if (P.omniCd > 0) P.omniCd -= dt;
    if (P.ultimate > 0) { P.ultimate -= dt; if (P.alienX) alienXTick(dt); if (P.ultimate <= 0) { P.alienX = 0; addText(P.x, P.y - 50, 'Fin de Alien X', '#e2e8f0', 14, true, 1); } }
    if (P.alien >= 0 && ALIENS[P.alien].id === 'llama' && Math.random() < 0.3) particles.push({ x: P.x + rand(-10, 10), y: P.y + rand(-10, 10), vx: 0, vy: -50, t: 0, life: 0.4, color: '#f97316', size: 3 });
  }
  if (P.c.id === 'garras') { rzRush(P); P.hp = Math.min(P.maxHp, P.hp + (P.berserkW > 0 ? 18 : 6) * dt); if (P.berserkW > 0) { P.berserkW -= dt; if (Math.random() < 0.4) particles.push({ x: P.x + rand(-12, 12), y: P.y + rand(-12, 12), vx: 0, vy: -50, t: 0, life: 0.35, color: '#ef4444', size: 3 }); } }
  if (P.c.id === 'rayo') {   // arrolla a los que toca y deja fuego
    const fast = P.champ > 0 || (P.rush && P.rush.fire) || P.alwaysFire;
    if (P.champ > 0) P.champ -= dt;
    if (fast) { P.trailT = (P.trailT || 0) - dt; if (P.trailT <= 0 && zones.length < 160) { P.trailT = 0.06; zones.push({ type: 'trail', x: P.x, y: P.y, r: 22, t: 0, life: 1.6, tick: 0, dps: 30 * P.wDmg }); } }
    if (P.drive > 0 && Math.random() < 0.5) particles.push({ x: P.x - Math.cos(P.angle) * 22, y: P.y - Math.sin(P.angle) * 22, vx: rand(-30, 30), vy: rand(-30, 30), t: 0, life: 0.35, color: 'rgba(148,163,184,.6)', size: 6 });   // humo del tubo de escape
    if (P.moving || P.rush) { P.ramT = (P.ramT || 0) - dt; if (P.ramT <= 0) { P.ramT = 0.25; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (P.r + e.r + 8) ** 2) { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; onHit(e, (P.champ > 0 ? 60 : P.drive > 0 ? P.c.dmg : 14) * P.wDmg * (P.ramPow || 1), dx / d, dy / d, P.drive > 0 ? 70 : 40); if (P.champ > 0) explosionAt(e.x, e.y, 30 * P.wDmg, 60, '#f97316', true); } } }
  }
  if (P.c.id === 'verde') { P.ira = Math.max(P.iraBase || 0, (P.ira || 0) - 3 * dt); }
  if (P.c.id === 'tusk') tuskTick(dt);
  if (P.thorBeam > 0) {   // rayo continuo del trueno: una línea recta hacia donde apuntas que lo atraviesa todo
    P.thorBeam -= dt; P.thorT -= dt;
    if (P.thorT <= 0) {
      P.thorT = 0.07; const L = rayClip(P.x, P.y, P.angle, 560), ux = Math.cos(P.angle), uy = Math.sin(P.angle), sx = P.x + ux * 20, sy = P.y + uy * 20, ex = P.x + ux * L, ey = P.y + uy * L;
      for (const e of enemies) { if (e.dead) continue; const t = clamp(((e.x - sx) * ux + (e.y - sy) * uy), 0, L), px = sx + ux * t, py = sy + uy * t; if (d2(e.x, e.y, px, py) < (30 + e.r) ** 2) { damageEnemy(e, 9 * P.wDmg); if (Math.random() < 0.08) stun(e, 0.3); } }
      for (let k = 0; k < 2; k++) bolts.push({ pts: jagged(P.x + ux * Math.min(L * 0.6, 100), P.y + uy * Math.min(L * 0.6, 100), ex, ey, 12), t: 0, life: 0.08 });
      if (Math.random() < 0.4) sfx('zap');
    }
  }
  if (P.c.id === 'blaster') blasterTick(dt);
  if (P.c.id === 'impostor') impostorTick(dt);
  if (P.c.id === 'angel' || P.c.id === 'medico') healBeamTick(dt);
  if (P.c.id === 'glacial') glacialTick(dt);
  if (game.lobby && game.t - (P.lobbyHurtT || -9) > 4 && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.15 * dt);
  newCharsTick(dt);
  if (P.iceBreath > 0) { P.iceBreath -= dt; P.flameT = game.t; P.ibT = (P.ibT || 0) - dt; if (P.ibT <= 0) { P.ibT = 0.1; for (const e of coneHit(260, 0.8, 4 * P.wDmg, 2, false)) chillEnemy(e, 16); } }
  if (P.c.id === 'subaru') { if (P.parryT > 0) { P.parryT -= dt; if (P.parryT <= 0) rfx({ k: 'finpacto', x: P.x, y: P.y, q: P, life: 0.55 }); } if (P.rbdCd > 0) P.rbdCd -= dt;
    for (const z of zones) if (z.o === P && z.type === 'shamak') { z.tick -= dt; if (z.tick <= 0) { z.tick = 0.5; for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < z.r * z.r) { stun(e, 0.6); damageEnemy(e, 10 * P.wDmg, true); } } } }
  if (P.c.id === 'enten') { if (P.entenBoost > 0) P.entenBoost -= dt; if (P.mirror > 0) P.mirror -= dt;
    if (P.entenWake) { const k = stats.kills; if (P.wakeK === undefined) P.wakeK = k; if (k - P.wakeK >= 10) { P.wakeK = k; P.entenBoost = Math.max(P.entenBoost || 0, 3); } } }
  if (P.teamRegen) for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 300 * 300) Q.hp = Math.min(Q.maxHp, Q.hp + 2 * P.teamRegen * dt);
  if (P.c.id === 'ingeniero' || P.c.id === 'ritmo' || P.c.id === 'escudera' || P.c.id === 'bola' || P.c.id === 'estrella' || P.c.id === 'mecamaru' || P.c.id === 'claude') supportTick(dt);
  if (P.c.id === 'chef') {   // apoyo: cada 9 s lanza un plato al compañero más herido (o a sí mismo)
    P.plateT = (P.plateT === undefined ? 9 : P.plateT) - dt;
    if (P.plateT <= 0 && !game.lobby) { P.plateT = 9 * (P.cdMult || 1); const al = players.filter(q => !q.dead && d2(q.x, q.y, P.x, P.y) < 700 * 700).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp), T = al[0] || P;
      const tx = T.x + rand(-30, 30), ty = T.y + rand(-30, 30); zones.push({ type: 'plate', x: P.x, y: P.y, r: 10, t: 0, life: 0.5, sx: P.x, sy: P.y, tx, ty });
      later(0.5, () => spawnItemNear('comida', tx, ty)); sfx('dash'); }
  }
  if (P.c.id === 'chef') for (const z of zones) if (z.o === P && z.type === 'banquet') { z.tick -= dt; if (z.tick <= 0) { z.tick = 0.5; healAround(z.x, z.y, z.r, 4 + P.maxHp * 0.015, null); z.pl = (z.pl | 0) + 1; if (z.pl % 2 && Math.hypot(P.x - z.x, P.y - z.y) < z.r) sfx('platos'); if (z.pl % 2 && z.pl > 1 && t3Mio(P)) for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.r * z.r) rfx({ k: 'cffood', x: z.x, y: z.y - 112, tx: Q.x, ty: Q.y - 24, n: (z.pl >> 1) % 3, life: 0.55, rot: z.pl }); } }
  if (P.c.id === 'isaac') isaacTick(dt);
  if (P.c.id === 'thanos') thanosTick(dt);
  if (P.c.id === 'proyector') projTick(dt);
  if (P.c.id === 'sonrisa') {   // si nadie le toca, la sonrisa crece
    P.grin = Math.min(1, (P.grin || 0) + dt / 7 * (P.grinFast || 1) * (synHas(P, 'boda') ? 2 : 1));
    if (P.trueForm > 0) { P.trueForm -= dt; if (P.trueForm <= 0) { P.trueForm = 0; addText(P.x, P.y - 50, 'Vuelve a sonreír', '#fde047', 14, true, 1); } }
  }
  if (P.c.id === 'aura') {
    if (P.pose > 0) P.pose -= dt;
    if (!P.moving && !(P.pose > 0)) gainAura(dt * 4);   // posar da aura
    else if (!(P.auraInf > 0) && !P.auraBase) P.aura = Math.max(0, (P.aura || 0) - dt * 0.8);
    if (P.auraInf > 0) {
      P.auraInf -= dt; P.aura = 100; P.auraT = (P.auraT || 0) - dt;
      if (P.auraT <= 0) { P.auraT = 0.25; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (150 + e.r) ** 2) { damageEnemy(e, 40 * 0.25 * P.wDmg); e.slow = Math.max(e.slow || 0, 0.5); } }
      if (Math.random() < 0.8) { const a = Math.random() * TAU, d = rand(10, 40); particles.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, vx: rand(-20, 20), vy: -rand(60, 140), t: 0, life: 0.6, color: Math.random() < 0.6 ? '#a855f7' : '#f5d0fe', size: rand(3, 6) }); }
      if (P.auraInf <= 0) P.auraInf = 0;
    } else if ((P.aura || 0) > 40 && Math.random() < (P.aura / 100) * 0.4) { const a = Math.random() * TAU; particles.push({ x: P.x + Math.cos(a) * 18, y: P.y + Math.sin(a) * 18, vx: 0, vy: -rand(40, 90), t: 0, life: 0.5, color: '#c084fc', size: 3 }); }
  }
  if (P.flyF > 0) { P.flyF -= dt; if (Math.random() < 0.5) particles.push({ x: P.x + rand(-20, 20), y: P.y + rand(-20, 20), vx: 0, vy: 0, t: 0, life: 0.3, color: 'rgba(167,139,250,.6)', size: 6 }); if (P.flyF <= 0) { P.flyF = 0; explosionAt(P.x, P.y, 120 * P.wDmg, 150, '#a78bfa'); game.shake = Math.max(game.shake, 12); P.hurtCd = Math.max(P.hurtCd, 0.4); } }
  if (P.tunnel) { P.tunnel.t -= dt; if (P.tunnel.t <= 0) { const T = P.tunnel; P.tunnel = null; P.x = T.tx; P.y = T.ty; pushOutSolids(P); moleHole(true); for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 100 * 100) { stun(e, 1.1); damageEnemy(e, 20 * P.wDmg); } addText(P.x, P.y - 62, '¿Qué pasa aquí?', '#e5e7eb', 14, true, 0.8); sfx('dig'); P.hurtCd = Math.max(P.hurtCd, 0.4); } }
  if (P.grass > 0) { P.grass -= dt; if (Math.random() < 0.3) particles.push({ x: P.x + rand(-14, 14), y: P.y + rand(-14, 14), vx: 0, vy: -40, t: 0, life: 0.4, color: '#4ade80', size: 3 }); }
  if (P.c.id === 'perrito' && P.giant > 0) { P.stompT = (P.stompT || 0) - dt; if (P.stompT <= 0) { P.stompT = 0.3; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (P.r * 1.8 + e.r) ** 2) damageEnemy(e, 14 * P.wDmg); } }
  if (P.pbub > 0) { P.pbub -= dt; for (const e of enemies) { if (e.dead || e.type === 'jefe') continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1, min = P.r + 34 + e.r; if (d < min) { e.x = P.x + dx / d * min; e.y = P.y + dy / d * min; } } }
  if (P.kbd > 0) { P.kbd -= dt; P.kbdT -= dt; if (P.kbdT <= 0 && P.kbd > 0) { P.kbdT = 0.5; P.kbdN = (P.kbdN || 0) + 1; mpPowerNote(); } }   // El Poder: una nota cada 0,5 s
  if (P.brawl > 0) { P.brawl -= dt; P.brawlT = (P.brawlT || 0) - dt; if (P.brawlT <= 0) { P.brawlT = 0.12; coneHit(62, TAU, 16 * P.wDmg, 26, true); if (Math.random() < 0.4) sfx('punch'); } }
  if (P.c.id === 'gema') for (const z of zones) if (z.o === P && z.pink && z.hp > 0 && z.t < z.life) for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.r * z.r) Q.hp = Math.min(Q.maxHp, Q.hp + 12 * dt);
  if (P.crossT > 0) { P.crossT -= dt; if (P.crossT <= 0) { const len = protonLen(), x = P.x + Math.cos(P.angle) * len, y = P.y + Math.sin(P.angle) * len; explosionAt(x, y, 280 * P.wDmg, 220, '#f97316'); game.shake = 18; game.flash = 0.25; } }
  if (P.spinT > 0) {   // giro de Remolino
    P.spinT -= dt; P.spinAcc += dt;
    if (P.spinAcc >= 0.2 && P.spinHits > 1) { P.spinAcc = 0; P.spinHits--; spinHit(); }
    if (Math.random() < 0.8) { const a = Math.random() * TAU, r = rand(20, 70); particles.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, vx: -Math.sin(a) * 260, vy: Math.cos(a) * 260, t: 0, life: 0.2, color: Math.random() < 0.5 ? '#fdba74' : '#fef3c7', size: 3 }); }
  }
  if (P.bestFriend) {   // mejor amigo: palmadas encadenadas
    const bf = P.bestFriend; bf.t -= dt; bf.acc -= dt;
    if (bf.acc <= 0) {
      bf.acc = 0.4;
      const pool = enemies.filter(e => !e.dead && e.charm > 0 === false && d2(e.x, e.y, P.x, P.y) < 560 * 560);
      if (pool.length) { const e = pool[Math.floor(Math.random() * pool.length)]; swapWith(e); const hits = enemies.filter(o => !o.dead && d2(o.x, o.y, P.x, P.y) < 110 * 110); if (hits.length) blackFlash(hits, 110 * P.wDmg); }
    }
    if (bf.t <= 0) P.bestFriend = null;
  }
  if (P.giga) {   // taladro gigante
    const g2 = P.giga; g2.t -= dt; g2.tick -= dt;
    const L = 380 + Math.min(P.spiralInf ? 600 : 300, (P.spiral || 0) * 0.6), W = 110 + Math.min(120, (P.spiral || 0) * 0.15);
    if (g2.tick <= 0) { g2.tick = 0.1; beamDamage(P.x, P.y, P.angle, L, W, 45 * P.wDmg, true); }
    game.shake = Math.max(game.shake, 4);
    if (Math.random() < 0.8) { const d = rand(40, L); particles.push({ x: P.x + Math.cos(P.angle) * d, y: P.y + Math.sin(P.angle) * d, vx: rand(-150, 150), vy: rand(-150, 150), t: 0, life: 0.3, color: Math.random() < 0.5 ? '#4ade80' : '#fde047', size: 4 }); }
    if (g2.t <= 0) { P.giga = null; explosionAt(P.x + Math.cos(P.angle) * L, P.y + Math.sin(P.angle) * L, 150 * P.wDmg, 180, '#4ade80'); }
  }
  if (P.tornado > 0) {   // supertornado
    P.tornado -= dt; P.tornT = (P.tornT || 0) - dt;
    if (P.tornT <= 0) { P.tornT = 0.15; coneHit(95, TAU, 26 * P.wDmg, 30, true); slashes.push({ x: P.x, y: P.y, ang: game.t * 12, arc: TAU * 0.9, range: 90, t: 0, life: 0.18, style: 'blade', flip: 1, follow: true }); }
    if (Math.random() < 0.5) sfx('spin');
  }
  if (P.c.id === 'come') {   // puntos que aparecen y se comen
    P.dotT = (P.dotT || 2) - dt;
    if (P.dotT <= 0) {
      P.dotT = 5 / (P.pillLong || 1);
      const a = Math.random() * TAU, d = rand(140, 320), da = a + rand(-1, 1) + Math.PI / 2, sx = P.x + Math.cos(a) * d, sy = P.y + Math.sin(a) * d;
      for (let i = 0; i < 10; i++) { const x = sx + Math.cos(da) * (i - 4.5) * 36, y = sy + Math.sin(da) * (i - 4.5) * 36; if (x > 20 && y > 20 && x < WORLD.w - 20 && y < WORLD.h - 20 && !(mapWalls.length && wallHit(x, y, 8))) zones.push({ type: 'dot', x, y, r: 5, t: 0, life: 25, tick: 0 }); }
    }
    for (const z of zones) {
      if (z.o !== P || (z.type !== 'dot' && z.type !== 'cherry') || z.t >= z.life || d2(z.x, z.y, P.x, P.y) > (P.r + 8) ** 2) continue;
      z.life = z.t;
      if (z.type === 'cherry') { P.hp = Math.min(P.maxHp, P.hp + 25); P.cherryT = 8; addText(P.x, P.y - 44, '¡Fruta! +30 % de daño', '#f87171', 15, true, 0.9); sfx('jackpot'); continue; }
      P.hp = Math.min(P.maxHp, P.hp + (P.dotHeal || 1)); if (!ultLocked(P)) P.ult = Math.min(1, P.ult + 0.006 * P.ultMult); P.dotsEaten = (P.dotsEaten || 0) + 1; sfx('coin');
      if (P.cherry && P.dotsEaten % 25 === 0) zones.push({ type: 'cherry', x: P.x + rand(-150, 150), y: P.y + rand(-150, 150), r: 12, t: 0, life: 20, tick: 0 });
    }
    if (P.pill > 0) P.pill -= dt;
  }
  if (P.c.id === 'espartano') {   // el hacha
    if (P.axeState === 'fly') {
      const b = bullets.find(q => q.axe && q.o === P && !q.dead);
      if (b) { P.axeX = b.x; P.axeY = b.y; b.rot = (b.rot || 0) + dt * 25; }
      else axeStick(P.axeX, P.axeY);
    } else if (P.axeState === 'back') {
      const dx = P.x - P.axeX, dy = P.y - P.axeY, d = Math.hypot(dx, dy) || 1, st = Math.min(d, 1300 * dt);
      P.axeX += dx / d * st; P.axeY += dy / d * st; P.axeRot = (P.axeRot || 0) + dt * 25;
      for (const e of enemies) if (!e.dead && !P.axeHit.has(e) && d2(e.x, e.y, P.axeX, P.axeY) < (e.r + 22) ** 2) { P.axeHit.add(e); damageEnemy(e, (45 + (P.axeCold || 0) * 30) * P.wDmg); stun(e, 0.9 + (P.axeCold || 0)); e.frozen = 0.9 + (P.axeCold || 0); }
      if (d < P.r + 10) { P.axeState = 'hand'; P.axeHit = null; sfx('reload'); }   // la atrapada la dibuja 58-espartano.js
    }
  }
  if (P.berserk > 0) { P.berserk -= dt; if (Math.random() < 0.5) particles.push({ x: P.x + rand(-14, 14), y: P.y + rand(-14, 14), vx: 0, vy: -60, t: 0, life: 0.35, color: '#ef4444', size: 4 }); }
  if (id === 'verdugo') {   // ejecuciones: tocar a un enemigo muy herido lo remata
    const th = P.ripTear ? 0.4 : 0.25;
    for (const e of enemies) {
      if (e.dead || e.type === 'jefe' || e.charm > 0 || e.hp > e.maxHp * th) continue;
      if (d2(e.x, e.y, P.x, P.y) > (P.r + e.r + 22) ** 2) continue;
      killEnemy(e);
      P.hp = Math.min(P.maxHp, P.hp + 6 * (P.ripTear ? 2 : 1));
      P.hurtCd = Math.max(P.hurtCd, 0.3);
      for (let k = 0; k < 16; k++) { const a = Math.random() * TAU, sp = rand(80, 260); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.5, color: k % 2 ? '#b91c1c' : '#22c55e', size: rand(3, 6) }); }
      addText(e.x, e.y - 24, '¡EJECUCIÓN!', '#4ade80', 15, true, 0.7);
      sfx('punch'); game.shake = Math.max(game.shake, 6);
      break;
    }
  }
  if (id === 'minero' && P.building) {   // construir manteniendo el botón
    P.buildT = (P.buildT || 0) - dt;
    if (P.buildT <= 0) {
      const m = mouseWorld(); let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(d, 300) / d;
      const tx = P.x + dx * k2, ty = P.y + dy * k2;
      if (Math.hypot(tx - P.x, ty - P.y) > P.r + 22 || d > 60) {
        if (placeBlock(tx, ty, Math.min(4, P.tier || 0), blockHpNow(), false)) { P.buildT = 0.08; sfx('dig'); }
        else if ((P.blocks || 0) < 1 && !(P.noBlockT > game.t)) { P.noBlockT = game.t + 1.2; addText(P.x, P.y - 40, '¡Sin bloques! Elimina enemigos', '#fbbf24', 13, true, 0.9); }
      }
    }
  }
  if (id === 'infinito') gjPurpleKill();   // el Púrpura hueco borra lo que toca (80-gojo.js)
  if (id === 'infinito') {
    const max = P.infMax || 100;
    if (P.infHit > 0) P.infHit -= dt;
    if (P.infDown > 0) { P.infDown -= dt; if (P.infDown <= 0) { P.inf = max * 0.5; addText(P.x, P.y - 40, 'Barrera lista', '#93c5fd', 14, true, 0.8); } }
    else if (P.inf <= 0) { P.infDown = 4; P.inf = 0; addText(P.x, P.y - 40, '¡Barrera rota!', '#fca5a5', 17, true, 1); rings.push({ x: P.x, y: P.y, r: 0, max: 80, t: 0, life: 0.4, color: '#93c5fd' }); sfx('boom'); }
    else P.inf = Math.min(max, P.inf + (P.infHit > 0 ? 6 : 14) * (P.sixEyes ? 2 : 1) * dt);
  }
  if (id === 'topo') {
    if (P.burrow) {
      if (P.moving && Math.random() < 0.6) particles.push({ x: P.x + rand(-14, 14), y: P.y + rand(-10, 10), vx: rand(-40, 40), vy: rand(-40, 10), t: 0, life: 0.5, color: Math.random() < 0.5 ? '#78350f' : '#a16207', size: rand(3, 6) });
      if (P.digHeal && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + P.digHeal * dt);
      if (P.underAura) { P.auraT2 = (P.auraT2 || 0) - dt; if (P.auraT2 <= 0) { P.auraT2 = 0.3; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (70 + e.r) ** 2) damageEnemy(e, 40 * 0.3 * P.wDmg); } }
    }
    const qk = P.quake;
    if (qk) {
      qk.t -= dt; qk.acc -= dt;
      if (qk.acc <= 0) {
        qk.acc = 0.5;
        const R = 300;
        for (const e of enemies) if (!e.dead && !(e.charm > 0) && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, 40 * P.wDmg); stun(e, 0.6); }
        rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.45, color: '#a16207' });
        for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, r = rand(40, R); particles.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, vx: 0, vy: -rand(80, 200), t: 0, life: 0.5, color: k % 2 ? '#78350f' : '#57534e', size: rand(6, 11) }); }
        game.shake = Math.max(game.shake, 10); sfx('dig');
      }
      if (qk.t <= 0) P.quake = null;
    }
  }
  if (id === 'demonio' || id === 'glacial') {   // se enfría cuando deja de echar fuego (o se le descongelan las manos)
    const idle = game.t - (P.flameT || -9) > 0.18;
    if (P.overheat) { P.heat -= 40 * (P.coolMult || 1) * dt; if (Math.random() < 0.4) particles.push({ x: P.x + rand(-10, 10), y: P.y + rand(-10, 10), vx: rand(-15, 15), vy: -60, t: 0, life: 0.6, color: 'rgba(203,213,225,.6)', size: 8 }); if (P.heat <= 0) { P.heat = 0; P.overheat = false; sfx('ready'); } }
    else if (idle && P.heat > 0) P.heat = Math.max(0, P.heat - 35 * (P.coolMult || 1) * dt);
    if (P.dash) { P.trailT -= dt; if (P.trailT <= 0) { P.trailT = 0.05; zones.push({ type: 'trail', x: P.x, y: P.y, r: 28, t: 0, life: 2, tick: 0, dps: 45 * P.wDmg }); } }
  }
  if (id === 'pilota') {
    if (P.mechOn && P.mechRegen && P.mechHp < P.mechMax) P.mechHp = Math.min(P.mechMax, P.mechHp + P.mechRegen * dt);
    if (P.mechDrop) { P.mechDrop.t -= dt; if (P.mechDrop.t <= 0) mechLand(); }
    dvTick(dt);
    if (P.dash && P.mechOn) for (let k = 0; k < 2; k++) particles.push({ x: P.x - Math.cos(P.angle) * 20 + rand(-6, 6), y: P.y - Math.sin(P.angle) * 20 + rand(-6, 6), vx: -Math.cos(P.angle) * 200, vy: -Math.sin(P.angle) * 200, t: 0, life: 0.3, color: Math.random() < 0.5 ? '#60a5fa' : '#dbeafe', size: 7 });
  } else if (id === 'mancha') {
    const max = P.paintMax || 100, was = P.submerged;
    P.submerged = P.diveHold && !P.dash && onPaint(P);
    if (P.submerged !== was) { rzChof(P, P.submerged); sfx('paint'); }
    if (P.submerged) {
      P.paint = Math.min(max, P.paint + 70 * dt * (max / 100));
      if (P.diveHeal && P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + P.diveHeal * dt);
      if (P.moving && Math.random() < 0.5) particles.push({ x: P.x + rand(-10, 10), y: P.y + rand(-10, 10), vx: rand(-30, 30), vy: rand(-30, 30), t: 0, life: 0.4, color: P.c.color, size: 5 });
    } else {
      P.paintIdle = (P.paintIdle || 0) - dt;
      if (P.paintIdle <= 0) P.paint = Math.min(max, P.paint + 16 * dt * (max / 100));
    }
    const st = P.paintStorm;
    if (st) {
      st.t -= dt; st.acc -= dt; P.paint = max;
      while (st.acc <= 0) {
        st.acc += 0.11;
        const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 430 * 430);
        let x, y;
        if (list.length && Math.random() < 0.65) { const e = list[Math.floor(Math.random() * list.length)]; x = e.x; y = e.y; }
        else { const a = Math.random() * TAU, r = rand(40, 380); x = P.x + Math.cos(a) * r; y = P.y + Math.sin(a) * r; }
        x = clamp(x, 20, WORLD.w - 20); y = clamp(y, 20, WORLD.h - 20);
        markers.push({ x, y, t: 0, life: 0.35, r: 55, color: P.c.color, paintdrop: true });
        later(0.35, () => { explosionAt(x, y, 45 * P.wDmg, 80, P.c.color, true); paintSplat(x, y, rand(55, 75)); sfx('paint'); });
      }
      if (st.t <= 0) P.paintStorm = null;
    }
  }
}
// ---- Lord Sonrisa: súbditos humanos hipnotizados y su forma verdadera
const SUBDITO = { id: 'subdito', name: 'Súbdito', kind: 'melee', style: 'punch', color: '#facc15', body: '#475569', r: 12, hp: 55, speed: 245, dmg: 14, fireRate: 1.8, reach: 52, arc: 1.4, knock: 10 };
function spawnSubdito(x, y) {
  const hp = 55 + P.level * 5;
  allies.push({ c: SUBDITO, x, y, r: SUBDITO.r, hp, maxHp: hp, t: 12 * (P.subLong || 1), angle: P.angle, fireCd: 0.3, hurtCd: 0, swing: 1, recoil: 0, imp: true, dmgMult: (P.subMult || 1) * (synHas(P, 'boda') ? 1.4 : 1) });
  lvSummon(x, y);   // foco y carita en el suelo (78-verity.js)
}
function monsterSwipe() {   // forma verdadera: zarpazos gigantes
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (2.2 * P.rateMult);
  const range = 150 * P.reachMult, arc = 1.8;
  const hits = coneHit(range, arc, 75 * P.wDmg, 60, false);
  P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: 0.22, style: 'claw', fx: 'lvclaw', flip: P.swing, follow: true }); lvGashes(hits, P.angle);
  game.shake = Math.max(game.shake, 5); stats.shots++; P.recoil = 1; sfx('claw');
  return true;
}
// ---- Caballaura: golpes con los cascos, aura que da daño, pose épica
function hoofHit() {   // meleeSwing ya ha comprobado y puesto la espera; aquí solo se ajusta
  const c = P.c, inf = P.auraInf > 0;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (inf ? 1.3 : 1));
  const range = c.reach * P.reachMult, hits = coneHit(range, c.arc, c.dmg * P.wDmg, c.knock, false);
  P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range, t: 0, life: 0.2, style: 'punch', fx: 'hoof', flip: P.swing, follow: true });
  if (hits.length) gainAura(1.5 * hits.length);
  if (inf || (P.aura || 0) >= 80) bulletOut(P.x + Math.cos(P.angle) * 24, P.y + Math.sin(P.angle) * 24, P.angle, 700, c.dmg * (inf ? 1.4 : 0.8) * P.wDmg, { life: 0.5, hitsLeft: 4, r: inf ? 16 : 11, color: '#a855f7', knock: 14, style: 'hadou' });
  stats.shots++; P.recoil = 1; sfx('punch');
  return true;
}
function gainAura(v) {
  const before = P.aura || 0; P.aura = Math.min(100, before + v * (P.auraFast || 1));
}
function auraPose() {
  P.pose = 0.8; gainAura(30);
  const R = 200 * (P.poseBig || 1);
  coneHit(R, TAU, 45 * P.wDmg, 140, true).forEach(e => stun(e, 1.2));
  game.shake = Math.max(game.shake, 6); sfx('jackpot');
}
// ---- Tusk: 4 actos que evolucionan durante la partida
const ACTS = [0, 80, 250, 500];   // enemigos eliminados para llegar a cada acto
function tuskAct() { const k = (P.tuskKills || 0) * (P.actFast || 1) * (synHas(P, 'rotacion') ? 1.25 : 1); return k >= ACTS[3] ? 4 : k >= ACTS[2] ? 3 : k >= ACTS[1] ? 2 : 1; }
function tuskKill() {
  P.tuskKills = (P.tuskKills || 0) + 1; const a = tuskAct();
  if (a > (P.act || 1)) {
    P.act = a; cutin(`¡Tusk ACT ${a}!`, ['', '', 'Las uñas dejan agujeros que persiguen', 'Puedes dispararte a través del agujero', 'Rotación infinita desbloqueada'][a]);
    game.flash = 0.12; sfx('jackpot');   // la espiral del acto la dibuja 90-tusk.js
  }
}
function tuskNail(a, opt) {
  const act = P.act || 1, m = [1, 1, 1.1, 1.25, 1.5][act];
  bulletOut(P.x + Math.cos(a) * 18, P.y + Math.sin(a) * 18, a, P.c.bulletSpeed * (act >= 4 ? 1.15 : 1), P.c.dmg * m * P.wDmg, Object.assign({ life: 0.75, hitsLeft: act >= 3 ? 2 : 1, r: 5 + act * 0.6, color: act >= 4 ? '#fde047' : '#fbcfe8', knock: 5, style: 'tnail', tusk: act, homing: act >= 4 ? 2.5 : 0 }, opt || {}));
}
function tuskShot() {
  if (P.fireCd > 0) return false;
  if (P.reloading) return false;
  if (P.ammo <= 0) { startReload(); return false; }
  P.ammo--; P.fireCd = 1 / (P.c.fireRate * P.rateMult * rateBonus());
  tuskNail(P.angle + rand(-0.03, 0.03));
  stats.shots++; P.recoil = 1; sfx('dart');
  return true;
}
function spawnHole(x, y, act) {   // el agujero de la uña: se mueve por el suelo persiguiendo a un enemigo
  if (zones.filter(z => z.type === 'thole' && z.o === P).length > 8) return;
  zones.push({ type: 'thole', x, y, r: 16 + act * 2, t: 0, life: 2.5 * (P.holeLong || 1), tick: 0, act, sp: 200 * (P.holeMult || 1), dmgH: (5 + act * 2.5) * P.wDmg * (P.holeMult || 1) });
}
function tuskAbility() {
  const act = P.act || 1;
  if (act >= 3) {   // se dispara a sí mismo a través del agujero
    const m = mouseWorld(), dx = m.x - P.x, dy = m.y - P.y, d = Math.hypot(dx, dy) || 1, L = Math.min(380, d);
    let tx = P.x + dx / d * L, ty = P.y + dy / d * L; for (let k = 0; k < 20 && obstacleAt(tx, ty); k++) { tx -= dx / d * 18; ty -= dy / d * 18; }
    spawnHole(P.x, P.y, act); const sx = P.x, sy = P.y;
    P.x = clamp(tx, P.r, WORLD.w - P.r); P.y = clamp(ty, P.r, WORLD.h - P.r); P.hurtCd = Math.max(P.hurtCd || 0, 0.8);
    for (let k = 0; k < 3; k++) spawnHole(P.x + rand(-20, 20), P.y + rand(-20, 20), act);
    tkWarpFx(sx, sy, P.x, P.y); sfx('dash');
  }
  const n = 10; for (let k = 0; k < n; k++) tuskNail(P.angle + (k - (n - 1) / 2) * 0.09);
  P.ammo = magSize(); P.reloading = false; P.recoil = 1; sfx('throw');
}
function tuskUlt() {
  const act = P.act || 1;
  if (act < 4) {
    bulletOut(P.x + Math.cos(P.angle) * 22, P.y + Math.sin(P.angle) * 22, P.angle, 700, 130 * P.wDmg * (1 + act * 0.15), { life: 1.6, hitsLeft: 999, r: 18, color: '#fde047', knock: 40, style: 'tnail', gold: 1, tusk: act >= 2 ? act : 0, endBoom: { r: 140, dmg: 120 } });
    cutin('¡Rotación dorada!', ''); game.shake = 10; sfx('beam', 0.6);
  } else {
    P.inf4 = 6; P.oraT = 0; cutin('¡TUSK ACT 4!', 'Rotación infinita'); game.flash = 0.2; game.shake = 16;
    bulletOut(P.x + Math.cos(P.angle) * 22, P.y + Math.sin(P.angle) * 22, P.angle, 560, 220 * P.wDmg, { life: 6, hitsLeft: 9999, r: 14, color: '#fde047', knock: 30, style: 'tnail', gold: 1, infinite: 1, homing: 9, tusk: 4 });
    sfx('nuke'); sfx('jackpot');   // las espirales doradas las dibuja 90-tusk.js
  }
}
function tuskTick(dt) {
  if (P.inf4 > 0) {   // Tusk ACT 4: ráfaga de puñetazos ORA alrededor
    P.inf4 -= dt; P.oraT -= dt;
    if (P.oraT <= 0) { P.oraT = 0.12; const hits = coneHit(110, 2.0, 13 * P.wDmg, 14, false); if (hits.length && Math.random() < 0.5) addText(P.x + Math.cos(P.angle) * 70 + rand(-20, 20), P.y + Math.sin(P.angle) * 70 + rand(-20, 20), 'ORA', '#fde047', 15, true, 0.4); if (hits.length) sfx('punch'); }
    if (P.inf4 <= 0) P.inf4 = 0;
  }
}
// ---- Speed Blaster: combos a toda velocidad
function comboMult() { return 1 + Math.min(1.5, (P.combo || 0) * 0.03) * (P.comboPow || 1); }
function addCombo(n) {
  const before = P.combo || 0; P.combo = before + n; P.comboT = P.comboTime || 1.2;
  for (const m of [10, 25, 50, 100]) if (before < m && P.combo >= m) { addText(P.x, P.y - 60, m >= 50 ? `¡${m} COMBO! ¡IMPARABLE!` : `¡${m} COMBO!`, m >= 50 ? '#f0abfc' : '#7dd3fc', 20 + Math.min(10, m / 10), true, 1.1); sfx('jackpot'); }
}
function blasterHit() {   // golpe, golpe, patada giratoria y remate (meleeSwing ya ha puesto la espera)
  const c = P.c, st = P.cstep = ((P.cstep || 0) + 1) % 4, cm = comboMult(), range = c.reach * P.reachMult;
  let hits;
  if (st === 2) { hits = coneHit(range * 1.25, TAU, c.dmg * 1.3 * cm * P.wDmg, 14, true); slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU, range: range * 1.25, t: 0, life: 0.22, style: 'kick', flip: 1, follow: true }); sfx('spin'); }
  else if (st === 3) { hits = coneHit(range * 1.2, 1.6, c.dmg * 2.2 * cm * P.wDmg, 70, false); hits.forEach(e => stun(e, 0.35)); const fx = P.x + Math.cos(P.angle) * range * 0.8, fy = P.y + Math.sin(P.angle) * range * 0.8; bzFinisherFx(fx, fy, P.angle, bzTier(P.combo || 0)); game.shake = Math.max(game.shake, 4); sfx('punch'); }
  else { hits = coneHit(range, c.arc, c.dmg * cm * P.wDmg, c.knock, false); P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range, t: 0, life: 0.12, style: 'punch', flip: P.swing, follow: true }); sfx('punch'); }
  if (hits.length) addCombo(hits.length * (P.overdrive > 0 ? 2 : 1));
  if ((P.combo || 0) >= (P.echoAt || 20) && hits.length) {   // imágenes residuales que golpean a otro enemigo
    const e = nearestEnemy(P.x, P.y, 300, hits);
    if (e) { damageEnemy(e, c.dmg * cm * 0.8 * (P.echoMult || 1) * P.wDmg); for (let k = 0; k < 6; k++) { const f = k / 6; particles.push({ x: P.x + (e.x - P.x) * f, y: P.y + (e.y - P.y) * f, vx: 0, vy: 0, t: 0, life: 0.25, color: 'rgba(56,189,248,.6)', size: 8 }); } }
  }
  stats.shots++; P.recoil = 1;
  return true;
}
function blasterBlitz() {
  const n = P.blitzN || 6, hit = [], pts = [[P.x, P.y]]; let x = P.x, y = P.y, last = null;
  for (let k = 0; k < n; k++) {
    const e = nearestEnemy(x, y, k ? 280 : 380, hit); if (!e) break;
    damageEnemy(e, 40 * comboMult() * P.wDmg); stun(e, 0.3); hit.push(e); x = e.x; y = e.y; last = e; pts.push([x, y]);
  }
  if (pts.length > 1) bzBlitzFx(pts);   // zigzag de rayo y siluetas (91-blaster.js)
  if (last) { const a = Math.atan2(last.y - P.y, last.x - P.x); P.x = clamp(last.x - Math.cos(a) * (last.r + P.r + 6), P.r, WORLD.w - P.r); P.y = clamp(last.y - Math.sin(a) * (last.r + P.r + 6), P.r, WORLD.h - P.r); addCombo(hit.length); }
  else H.dash(260, 0, '#38bdf8');
  P.hurtCd = Math.max(P.hurtCd || 0, 0.5); sfx('dash');
}
function blasterUlt() {
  P.overdrive = 8; H.buff('Rate', 8); H.buff('Spd', 8);
  game.flash = 0.12; sfx('jackpot');   // el arranque del Overdrive lo dibuja 91-blaster.js
}
function blasterTick(dt) {
  if (P.comboT > 0) { P.comboT -= dt; if (P.comboT <= 0 && !P.comboKeep) { if ((P.combo || 0) >= 10) addText(P.x, P.y - 50, `Combo ${P.combo}`, '#94a3b8', 13, true, 0.8); P.combo = 0; P.cstep = 0; } }
  if (P.overdrive > 0) {
    P.overdrive -= dt; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 700 * 700) e.slow = Math.max(e.slow || 0, 0.3);
    if (P.overdrive <= 0) { P.overdrive = 0; const dmg = 50 + (P.combo || 0) * 6; const n0 = rings.length; H.nova(320, dmg, '#38bdf8', 1); rings.splice(n0, 2); addText(P.x, P.y - 60, `¡FINAL x${P.combo || 0}!`, '#7dd3fc', 22, true, 1.2); }
  } else if (P.moving && Math.random() < 0.4) particles.push({ x: P.x + rand(-4, 4), y: P.y + rand(-4, 4), vx: 0, vy: 0, t: 0, life: 0.2, color: 'rgba(56,189,248,.35)', size: P.r });
}
// ---- Proyector: 24 fotogramas por segundo
function accelMult() { return 1 + (P.accel || 0) * 0.12; }
function frameMark(e) {   // al tercer golpe se queda dentro de un fotograma; el siguiente lo rompe
  if (e.dead) return;
  if (e.frameT > 0) { e.frameT = 0; pjShatter(e); damageEnemy(e, 60 * (P.shatterMult || 1) * P.wDmg * accelMult()); burst(e.x, e.y, '#bae6fd', 16, 260, 3); burst(e.x, e.y, '#f0f9ff', 8, 180, 2); rings.push({ x: e.x, y: e.y, r: 0, max: e.r + 30, t: 0, life: 0.25, color: '#7dd3fc' }); sfx('hit'); return; }
  e.frames = (e.frames || 0) + 1;
  if (e.frames >= (P.frameHits || 3)) { e.frames = 0; e.frameT = 1.5; stun(e, 1.5); addText(e.x, e.y - e.r - 12, '1/24', '#7dd3fc', 12, true, 0.6); }
}
function projHit() {
  const c = P.c, range = c.reach * P.reachMult;
  const hits = coneHit(range, c.arc, c.dmg * accelMult() * P.wDmg, c.knock, false);
  hits.forEach(frameMark); pjHitFx(hits);
  P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range, t: 0, life: 0.14, style: 'punch', flip: P.swing, follow: true });
  stats.shots++; P.recoil = 1; sfx('punch');
  return true;
}
function projDash() {   // empieza a planear los fotogramas (se mantiene el botón); al soltar los recorre
  P.projPlan = { pts: [{ x: P.x, y: P.y }], addT: 0, t: 0 };
  sfx('charge', 0.3);
}
function projAddFrame() {
  const pl = P.projPlan, last = pl.pts[pl.pts.length - 1], m = mouseWorld(), dx = m.x - last.x, dy = m.y - last.y, d = Math.hypot(dx, dy);
  if (d < 30 || pl.pts.length > (P.projSteps ? 8 : 6)) return;
  const st = Math.min(120, d), x = last.x + dx / d * st, y = last.y + dy / d * st;
  if (obstacleAt(x, y) || x < 30 || y < 30 || x > WORLD.w - 30 || y > WORLD.h - 30) return;
  const ang = Math.atan2(dy, dx); pl.pts.push({ x, y, a: ang });
  zones.push({ type: 'pframe', x, y, r: P.r + 6, t: 0, life: 99, a: ang, plan: true });
  sfx('pickup');
}
function projRelease() {
  const pl = P.projPlan; P.projPlan = null; if (!pl) return;
  if (pl.pts.length < 2) { for (let k = 0; k < 3; k++) projAddFrameStraight(pl); }   // toque rápido: 3 fotogramas en línea
  P.projRun = { pts: pl.pts, i: 0, f: 0, hit: new Set() };
  P.accel = Math.min(P.accelMax || 5, (P.accel || 0) + 1); P.accelT = 3;
  sfx('dash');
}
function projAddFrameStraight(pl) {
  const last = pl.pts[pl.pts.length - 1], a = P.angle, x = last.x + Math.cos(a) * 110, y = last.y + Math.sin(a) * 110;
  if (obstacleAt(x, y)) return; pl.pts.push({ x, y, a }); zones.push({ type: 'pframe', x, y, r: P.r + 6, t: 0, life: 99, a, plan: true });
}
function projRunTick(dt) {   // cruza los fotogramas uno a uno a toda velocidad, golpeando lo que hay en medio
  const R2 = P.projRun; R2.f += dt / 0.055;
  while (R2.f >= 1 && R2.i < R2.pts.length - 1) {
    R2.f -= 1; const a = R2.pts[R2.i], b = R2.pts[R2.i + 1], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
    for (const e of enemies) { if (e.dead || R2.hit.has(e)) continue; const t = clamp(((e.x - a.x) * dx + (e.y - a.y) * dy) / (L * L), 0, 1); if (d2(e.x, e.y, a.x + dx * t, a.y + dy * t) < (40 + e.r) ** 2) { R2.hit.add(e); damageEnemy(e, 30 * accelMult() * P.wDmg); frameMark(e); } }
    for (const z of zones) if (z.type === 'pframe' && z.plan && Math.abs(z.x - b.x) < 1 && Math.abs(z.y - b.y) < 1) { z.plan = false; z.life = z.t + 0.35; z.shat = true; burst(b.x, b.y, '#bae6fd', 8, 200, 3); }
    R2.i++;
  }
  if (R2.i >= R2.pts.length - 1) { const e = R2.pts[R2.pts.length - 1]; P.x = e.x; P.y = e.y; P.projRun = null; for (const z of zones) if (z.type === 'pframe' && z.plan) { z.plan = false; z.life = z.t + 0.2; } return; }
  const a = R2.pts[R2.i], b = R2.pts[R2.i + 1]; P.x = a.x + (b.x - a.x) * R2.f; P.y = a.y + (b.y - a.y) * R2.f; P.hurtCd = Math.max(P.hurtCd || 0, 0.15);
}
function projUlt() {
  openDomain('frames', 8);
  P.accel = P.accelMax || 5; P.accelT = 9.5;
}
function projTick(dt) {
  if (P.projPlan) {   // planeando: cada poco sale un fotograma hacia el ratón
    const pl = P.projPlan; pl.t += dt; pl.addT -= dt; if (pl.addT <= 0) { pl.addT = 0.09; projAddFrame(); }
    if (pl.t > 1.6) projRelease();   // si lo mantienes mucho, sale solo
  }
  if (P.projRun) projRunTick(dt);
  if (P.accelT > 0) { P.accelT -= dt; if (P.accelT <= 0) P.accel = P.accelBase || 0; }
  if (P.accel > 2 && P.moving && Math.random() < 0.3) zones.push({ type: 'pframe', x: P.x, y: P.y, r: P.r + 6, t: 0, life: 0.25, a: P.angle - Math.PI / 2 });
}
// ---- Impostor: rejillas, sorpresa y sabotaje
function impostorStab() {
  const c = P.c, range = c.reach * P.reachMult, amb = P.stealth > 0 && P.ambushReady;
  const hits = coneHit(range, c.arc, c.dmg * (amb ? (P.ambush || 3) : 1) * P.wDmg, c.knock, false);
  P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range, t: 0, life: 0.2, style: 'claw', fx: 'imp', flip: P.swing, follow: true });
  if (amb) { P.ambushReady = false; P.stealth = 0; if (hits.length) { addText(P.x, P.y - 50, '¡SORPRESA!', '#ef4444', 18, true, 0.9); for (const e of hits) burst(e.x, e.y, '#dc2626', 10, 200, 3); game.shake = Math.max(game.shake, 5); } }
  stats.shots++; P.recoil = 1; sfx('claw');
  return true;
}
function impostorVent() {
  zones.push({ type: 'vent', x: P.x, y: P.y, r: 22, t: 0, life: 1.4 });
  H.dash(450, 0, 'rgba(0,0,0,0)');
  zones.push({ type: 'vent', x: P.x, y: P.y, r: 22, t: 0, life: 1.4 });
  P.stealth = 3 * (P.ventLong || 1); P.ambushReady = true; sfx('wall');
}
function impostorSabotage() {
  const dur = 8 + (P.sabLong || 0); P.sabotage = dur; H.buff('Spd', dur);
  for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < 750 * 750 && Math.random() < 0.7) { e.charm = dur; e.charmO = P; e.charmTick = 0; }
  cutin('¡SABOTAJE!', 'Apagón: los enemigos se atacan entre ellos'); game.flash = 0.3; sfx('nuke');
}
function impostorTick(dt) {
  if (P.sabotage > 0) P.sabotage -= dt;
  if (P.fakeTask) { if (!P.moving && !(P.stealth > 0)) { P.taskT = (P.taskT || 0) + dt; if (P.taskT >= 2) { P.taskT = 0; P.stealth = 2; P.ambushReady = true; addText(P.x, P.y - 40, 'Haciendo tareas…', '#94a3b8', 12, true, 0.8); } } else P.taskT = 0; }
}
// ---- Isaac: lágrimas y objetos
function isaacShot() {
  if (P.ibrim) return true;   // con Azufre se carga en isaacTick
  if (P.fireCd > 0) return false;
  const c = P.c, rate = c.fireRate * P.rateMult * rateBonus() * (P.ipoly ? 0.55 : 1) * (P.ifetus ? 0.6 : 1) * (P.fury > 0 ? 1.3 : 1);
  P.fireCd = 1 / rate;
  const base = P.imut ? [-0.24, -0.08, 0.08, 0.24] : P.i2020 ? [-0.05, 0.05] : [0];
  const angs = base.slice(); for (let k = 0; k < (P.extraProj || 0); k++) angs.push((k % 2 ? -1 : 1) * (0.16 + 0.08 * Math.floor(k / 2)));
  const sp = c.bulletSpeed * (P.imut ? 0.85 : 1) * (P.ipoly ? 0.8 : 1);
  P.eye = -(P.eye || 1);
  for (const da of angs) {
    const a = P.angle + da + rand(-0.03, 0.03), ox = Math.cos(P.angle + Math.PI / 2) * 6 * P.eye, oy = Math.sin(P.angle + Math.PI / 2) * 6 * P.eye;
    bulletOut(P.x + Math.cos(a) * 14 + ox, P.y + Math.sin(a) * 14 + oy, a, sp, c.dmg * P.wDmg * (P.ipoly ? 2.5 : 1) * (P.ifetus ? 1.5 : 1), {
      life: c.range / sp, hitsLeft: 1 + (P.pierce || 0), r: P.ipoly ? 15 : P.ifetus ? 8 : 7, color: P.ipec ? '#84cc16' : P.ifetus ? '#111827' : '#93c5fd', style: P.ifetus ? 'ibomb' : 'tear',
      homing: P.ihome ? 3 : 0, boom: P.ipec || P.ifetus ? { r: 65, k: 0.8 } : null, poison: !!P.ipec, knock: c.knock });
  }
  stats.shots++; P.recoil = 1; sfx('dart');
  return true;
}
function isaacTick(dt) {
  if (P.ibrim) {   // Azufre: carga y suelta un rayo de sangre
    if (mouse.down) { P.brimC = Math.min(1, (P.brimC || 0) + dt / 0.8); if (Math.random() < 0.5) particles.push({ x: P.x + Math.cos(P.angle) * 14, y: P.y + Math.sin(P.angle) * 14, vx: rand(-30, 30), vy: rand(-30, 30), t: 0, life: 0.3, color: '#dc2626', size: 3 }); }
    else if ((P.brimC || 0) >= 0.6) { P.brimC = 0; for (const da of [-0.02, 0, 0.02]) bulletOut(P.x + Math.cos(P.angle) * 16, P.y + Math.sin(P.angle) * 16, P.angle + da, 1900, 45 * P.wDmg, { life: 0.55, hitsLeft: 999, r: 13, color: '#dc2626', knock: 12, style: 'laser' }); game.shake = Math.max(game.shake, 5); sfx('beam', 0.4); stats.shots++; }
    else P.brimC = 0;
  }
}
function momFoot() {
  const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 700 * 700).sort(() => Math.random() - 0.5);
  for (let k = 0; k < 4; k++) { const e = list[k], a = Math.random() * TAU, x = e ? e.x : P.x + Math.cos(a) * 250, y = e ? e.y : P.y + Math.sin(a) * 250; zones.push({ type: 'mfoot', x, y, r: 125, t: 0, life: 1.3 + k * 0.4, delay: k * 0.4, hit: false }); }
  cutin('¡MAMÁ!', ''); sfx('whistle');
}
// ---- Thanos: las 6 gemas repartidas por el mapa
const STONES = {
  poder: { name: 'Poder', col: '#a855f7', ab: 'Onda de poder', cd: 6, desc: 'Habilidad: una explosión morada enorme donde apuntas. Además pegas un 25 % más.' },
  espacio: { name: 'Espacio', col: '#3b82f6', ab: 'Teletransporte', cd: 3, desc: 'Habilidad: te teletransportas donde apuntas y golpeas al llegar.' },
  realidad: { name: 'Realidad', col: '#ef4444', ab: 'Burbujas', cd: 8, desc: 'Habilidad: los enemigos de la zona donde apuntas se convierten en burbujas.' },
  mente: { name: 'Mente', col: '#facc15', ab: 'Control mental', cd: 10, desc: 'Habilidad: los enemigos más cercanos luchan para ti durante 6 s.' },
  tiempo: { name: 'Tiempo', col: '#22c55e', ab: 'Detener el tiempo', cd: 14, desc: 'Habilidad: todos los enemigos cercanos se quedan congelados 3 s y te curas.' },
  alma: { name: 'Alma', col: '#f97316', ab: 'Robar almas', cd: 7, desc: 'Habilidad: dañas a todos los que tienes alrededor y te curas por cada uno.' },
};
function activeStone() { const st = P.stones || []; if (!st.length) return null; P.stoneIdx = ((P.stoneIdx || 0) % st.length + st.length) % st.length; return st[P.stoneIdx]; }
function thanosCycle() {
  const st = P.stones || []; if (st.length < 2) { addText(P.x, P.y - 44, st.length ? 'Solo tienes una gema' : 'Aún no tienes gemas', '#94a3b8', 13, true, 0.8); return; }
  P.stoneIdx = ((P.stoneIdx || 0) + 1) % st.length; const S2 = STONES[st[P.stoneIdx]];
  addText(P.x, P.y - 48, `Gema del ${S2.name}: ${S2.ab}`, S2.col, 16, true, 1); rings.push({ x: P.x, y: P.y, r: 0, max: 60, t: 0, life: 0.3, color: S2.col }); sfx('pickup');
}
function stoneMapsFor() {   // cada gema en un mapa distinto (algunos mapas sin ninguna)
  if (!game.stoneMap) { const pool = MAP_KEYS.filter(k => k !== 'agencia').sort(() => Math.random() - 0.5); game.stoneMap = {}; Object.keys(STONES).forEach((k, i) => { game.stoneMap[k] = pool[i % pool.length]; }); }
  return game.stoneMap;
}
let worldStones = [];
function spawnStones() {
  worldStones = [];
  if (!game || game.lobby || game.inspect) return;
  const th = players.filter(q => q.c.id === 'thanos'); if (!th.length) return;
  const owned = new Set(); for (const q of th) for (const k of q.stones || []) owned.add(k);
  const near = th.some(q => q.stoneNear), cx2 = WORLD.w / 2, cy2 = WORLD.h / 2, sm = stoneMapsFor();
  for (const k in STONES) {
    if (owned.has(k) || sm[k] !== curBiome) continue;
    for (let t = 0; t < 400; t++) {
      const a = Math.random() * TAU, d = near ? rand(350, 800) : rand(550, Math.min(1500, WORLD.w * 0.45)), x = cx2 + Math.cos(a) * d, y = cy2 + Math.sin(a) * d;
      if (x < 80 || y < 80 || x > WORLD.w - 80 || y > WORLD.h - 80 || wallHit(x, y, 40) || !onPlatform(x, y, 40) || solids.some(o => d2(o.x, o.y, x, y) < (o.solid + 30) ** 2)) continue;
      if (worldStones.some(q => d2(q.x, q.y, x, y) < 400 * 400) && t < 300) continue;
      worldStones.push({ k, x, y }); break;
    }
  }
  if (worldStones.length) later(1.5, () => banner(`¡Una gema en este mapa!`, `La gema del ${STONES[worldStones[0].k].name} está aquí: busca el rayo de luz`));
}
function thanosHas(k) { return !!(P.stones && P.stones.includes(k)); }
function thanosPunch() {
  const c = P.c, range = c.reach * P.reachMult;
  const hits = coneHit(range, c.arc, c.dmg * P.wDmg, c.knock, false);
  P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range, t: 0, life: 0.18, style: 'punch', flip: P.swing, follow: true }); thPunch(hits);   // 76-thanos.js
  if (thanosHas('poder')) { const fx = P.x + Math.cos(P.angle) * range * 0.8, fy = P.y + Math.sin(P.angle) * range * 0.8; for (const e of enemies) if (!e.dead && d2(e.x, e.y, fx, fy) < (90 + e.r) ** 2) damageEnemy(e, 14 * P.wDmg); rings.push({ x: fx, y: fy, r: 0, max: 90, t: 0, life: 0.3, color: '#a855f7' }); }
  stats.shots++; P.recoil = 1; sfx('punch');
  return true;
}
function thanosBeam() {   // la habilidad depende de la gema activa
  const k = activeStone(), n = (P.stones || []).length, m = H.aim(450);
  const setCd = cd => { P.abCd = cd * P.cdMult * P.abCdMult; };
  if (!k) {   // sin gemas: rayo morado del guantelete
    bulletOut(P.x + Math.cos(P.angle) * 22, P.y + Math.sin(P.angle) * 22, P.angle, 1700, 45 * P.wDmg, { life: 0.5, hitsLeft: 999, r: 8, color: '#a855f7', knock: 14, style: 'laser' });
    sfx('beam', 0.4); return;
  }
  const col = STONES[k].col;
  if (k === 'poder') { H.boom(m, 170, 140 + 20 * n, col); bulletOut(P.x, P.y, P.angle, 1700, 50 * P.wDmg, { life: 0.3, hitsLeft: 999, r: 12, color: col, style: 'laser' }); game.shake = Math.max(game.shake, 10); }
  else if (k === 'espacio') { burst(P.x, P.y, col, 14, 220, 4); H.dash(450, 0, col); for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (110 + e.r) ** 2) { damageEnemy(e, 70 * P.wDmg); stun(e, 0.6); } rings.push({ x: P.x, y: P.y, r: 0, max: 110, t: 0, life: 0.35, color: col }); }
  else if (k === 'realidad') {
    for (const e of enemies) { if (e.dead || d2(e.x, e.y, m.x, m.y) > (170 + e.r) ** 2) continue;
      if (e.type !== 'jefe' && !e.elite) { for (let j = 0; j < 10; j++) particles.push({ x: e.x + rand(-10, 10), y: e.y + rand(-10, 10), vx: rand(-40, 40), vy: -rand(40, 120), t: 0, life: 0.9, color: j % 2 ? '#fecaca' : '#f9a8d4', size: rand(3, 7) }); e._sinCuerpo = 1; killEnemy(e); }
      else damageEnemy(e, 150 * P.wDmg); }
    rings.push({ x: m.x, y: m.y, r: 0, max: 170, t: 0, life: 0.5, color: col }); addText(m.x, m.y - 30, '¡Burbujas!', '#f9a8d4', 16, true, 0.8);
  }
  else if (k === 'mente') { const l = enemies.filter(e => !e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < 450 * 450).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y)).slice(0, 8); for (const e of l) { e.charm = 6; e.charmO = P; e.charmTick = 0; burst(e.x, e.y, col, 6, 120, 3); } H.stun(1, 0, col); addText(P.x, P.y - 50, `Controlas a ${l.length}`, col, 15, true, 0.9); }
  else if (k === 'tiempo') { for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 650 * 650) stun(e, 3); H.heal(0.15); rings.push({ x: P.x, y: P.y, r: 0, max: 650, t: 0, life: 0.8, color: col }); game.flash = 0.2; }
  else if (k === 'alma') { let got = 0; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (230 + e.r) ** 2) { damageEnemy(e, 60 * P.wDmg); got++; for (let j = 0; j < 3; j++) particles.push({ x: e.x, y: e.y, vx: (P.x - e.x) * 2, vy: (P.y - e.y) * 2, t: 0, life: 0.5, color: col, size: 4 }); } P.hp = Math.min(P.maxHp, P.hp + got * 4); rings.push({ x: P.x, y: P.y, r: 230, max: 0, t: 0, life: 0.4, color: col }); if (got) addText(P.x, P.y - 40, '+' + got * 4, '#4ade80', 14, true, 0.7); }
  setCd(STONES[k].cd); thStoneFx(k, m); sfx('magic');
}
function thanosSnap() {
  const n = (P.stones || []).length; thSnapFx(n);
  if (n >= 6) {
    cutin('*chasquido*', 'Perfectamente equilibrado, como todo debería estar'); game.flash = 0.3; sfx('nuke');
    for (const e of enemies) {
      if (e.dead || e.dummy) continue;
      if (e.type === 'jefe') { damageEnemy(e, e.maxHp * 0.25, true); continue; }
      if ((e.elite && !P.snapElite) || Math.random() < 0.5) continue;
      thDust(e); e._sinCuerpo = 1;   // se convierten en ceniza (76-thanos.js)
      killEnemy(e);
    }
  } else { H.nova(220 + 60 * n, 80 + 40 * n, '#a855f7', 1); addText(P.x, P.y - 60, `Te faltan ${6 - n} gemas para el chasquido`, '#e9d5ff', 15, true, 1.4); }
}
function thanosTick(dt) {
  if (!P.stones) P.stones = [];
  for (const st of worldStones) {
    if (st.taken || d2(st.x, st.y, P.x, P.y) > 50 * 50) continue;
    st.taken = true; if (!P.stones.includes(st.k)) P.stones.push(st.k);
    const S2 = STONES[st.k]; banner(`¡Gema del ${S2.name}!`, S2.desc + ` · ${P.stones.length}/6`);
    rings.push({ x: P.x, y: P.y, r: 0, max: 140, t: 0, life: 0.6, color: S2.col }); game.flash = 0.2; sfx('jackpot');
    if (P.stones.length === 6) addText(P.x, P.y - 70, '¡Las 6 gemas! La ulti es el chasquido', '#fde68a', 18, true, 2);
  }
}
function drawStones(cx, cy) {   // gemas en el mapa con su rayo de luz, y flechas en el borde de la pantalla
  if (me && me.c.id === 'thanos' && game.stoneMap && !game.lobby) {   // dónde está cada gema que falta
    const miss = Object.keys(STONES).filter(k => !(me.stones || []).includes(k));
    ctx.save(); ctx.font = '600 12px Segoe UI, sans-serif'; ctx.textBaseline = 'middle';
    if (miss.length) {   // ficha de vidrio oscuro: una gema tallada por fila
      const tx = miss.map(k => game.stoneMap[k] === curBiome ? '¡En este mapa!' : BIOMES[game.stoneMap[k]].name), nw = Math.max(...miss.map(k => ctx.measureText(STONES[k].name).width)), w = nw + 54 + Math.max(...tx.map(s => ctx.measureText(s).width)), h = miss.length * 19 + 14, X = VW - 12 - w, Y = 140;
      ctx.beginPath(); ctx.roundRect(X, Y, w, h, 10); const G = ctx.createLinearGradient(0, Y, 0, Y + h); G.addColorStop(0, 'rgba(30,24,44,.80)'); G.addColorStop(1, 'rgba(14,11,24,.80)'); ctx.fillStyle = G; ctx.fill(); ctx.strokeStyle = 'rgba(212,175,95,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      miss.forEach((k, i) => { const y = Y + 16.5 + i * 19, c = STONES[k].col, here = game.stoneMap[k] === curBiome, x = X + 16; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 5.5, y - 1.5); ctx.lineTo(x, y + 7); ctx.lineTo(x - 5.5, y - 1.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x, y - 1.5); ctx.lineTo(x - 5.5, y - 1.5); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + 5.5, y - 1.5); ctx.lineTo(x, y - 1.5); ctx.closePath(); ctx.fill();
        ctx.textAlign = 'left'; ctx.fillStyle = '#f5efe2'; ctx.fillText(STONES[k].name, X + 28, y); ctx.textAlign = 'right'; ctx.fillStyle = here ? '#fde68a' : 'rgba(226,220,238,.72)'; ctx.fillText(tx[i], VW - 24, y); });
    }
    ctx.restore();
  }
  for (const st of worldStones) {
    if (st.taken) continue;
    const col = STONES[st.k].col, x = st.x - cx, y = st.y - cy, bob = Math.sin(game.t * 3 + st.x) * 4;
    if (x > -60 && y > -400 && x < VW + 60 && y < VH + 60) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gb = ctx.createLinearGradient(x, y, x, y - 380); gb.addColorStop(0, col + 'aa'); gb.addColorStop(1, col + '00'); ctx.fillStyle = gb; ctx.fillRect(x - 10, y - 380, 20, 380);
      const gl = ctx.createRadialGradient(x, y + bob, 0, x, y + bob, 40); gl.addColorStop(0, col + 'cc'); gl.addColorStop(1, col + '00'); ctx.fillStyle = gl; circle(x, y + bob, 40); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(x, y + bob); ctx.rotate(game.t); ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 11); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (me && me.c.id === 'thanos') {
      const a = Math.atan2(st.y - me.y, st.x - me.x), [ex, ey] = bordeHud(a);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); ctx.fillStyle = col; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(game.t * 5); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
}
// ---- Gyro: bolas de acero que giran
function gyroAbility() {
  const m = mouseWorld(), dx = m.x - P.x, dy = m.y - P.y, d = Math.hypot(dx, dy) || 1, L = Math.min(420, d), x = P.x + dx / d * L, y = P.y + dy / d * L;
  P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.08 * (P.spinHeal || 1)); addText(P.x, P.y - 40, '+ rotación', '#86efac', 13, true, 0.7);
  for (let k = 0; k < 3; k++) later(0.15 + k * 0.35, () => {
    const R = 110 + k * 45;
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) { damageEnemy(e, 38 * P.wDmg); stun(e, 0.6 * (P.spinStun || 1)); }
    rings.push({ x, y, r: 0, max: R, t: 0, life: 0.45, color: '#4ade80' }); game.shake = Math.max(game.shake, 4); sfx('boom');
  });
  markers.push({ x, y, t: 0, life: 0.15, r: 30, color: '#4ade80', coin: false }); sfx('throw');
}
function gyroUlt() {
  bulletOut(P.x + Math.cos(P.angle) * 30, P.y + Math.sin(P.angle) * 30, P.angle, 240, 140 * P.wDmg, { life: 4, hitsLeft: 9999, r: 42, color: '#facc15', knock: 50, style: 'bbreak', slow: 3, spinHit: 1, endBoom: { r: 220, dmg: 260 } });
  kfx({ k: 'zgsurco', x: P.x, y: P.y, a: P.angle, life: 5.4, q: P });
  cutin('¡Ball Breaker!', 'Rotación del rectángulo áureo'); game.shake = 12; sfx('nuke');
}
