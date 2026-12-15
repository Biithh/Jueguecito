'use strict';
// =============================================================== Elenco · videojuegos (Overwatch, Arcane, Nintendo, Pokémon y otros)
// Kits con el motor de elenco.js.
(() => {
  const { def, hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const aim = d => H.aim(d);
  const angTo = e => Math.atan2(e.y - P.y, e.x - P.x);
  const hopTo = (e, back) => { const a = Math.atan2(P.y - e.y, P.x - e.x); const x = e.x + Math.cos(a) * (back || 30), y = e.y + Math.sin(a) * (back || 30); if (!obstacleAt(x, y)) { P.x = clamp(x, P.r, WORLD.w - P.r); P.y = clamp(y, P.r, WORLD.h - P.r); } P.angle = Math.atan2(e.y - P.y, e.x - P.x); P.hurtCd = Math.max(P.hurtCd || 0, 0.3); };
  const pet = (art, n, life, o) => { for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.9; zone('pet', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, o.r || 14, life, Object.assign({ art, seek: 250, bite: 26, bev: 0.5, a: P.angle }, o)); } };

  // ================================================ Overwatch
  def({ id: 'hanzo', name: 'Hanzo', role: 'dano', rare: 'epico', color: '#60a5fa', body: '#475569', hp: 110, speed: 245, dmg: 26, rate: 1.4, range: 760, weapon: 'Arco Storm Bow',
    desc: 'El arquero de los Shimada. Flechas que atraviesan, una flecha sónica que revela y dos dragones azules que lo arrasan todo en línea.',
    atk: { t: 'shot', o: { f: 'arrow', c: '#cbd5e1', c2: '#60a5fa', sp: 1500, r: 4, pierce: 2, life: 0.7 }, snd: 'dart' },
    ab: ['Flecha de dispersión', 8, 'Una flecha que, al chocar, se parte en 6 que rebotan (40 cada una).', () => shot(P.angle, { f: 'arrow', d: 50, c: '#93c5fd', sp: 1200, r: 4, life: 0.6, z: (b, e) => { const ox = P.x, oy = P.y; P.x = b.x; P.y = b.y; ringShots(P.evoAb ? 9 : 6, { f: 'arrow', d: 40, c: '#bfdbfe', sp: 900, r: 3, bounce: 2, life: 0.5 }, Math.random()); P.x = ox; P.y = oy; } })],
    sec: ['Flecha sónica', 10, 'Una flecha que se clava y marca 6 s a todos los de alrededor (reciben un 25 % más).', () => { const p = aim(360); zone('mark', p.x, p.y, 200, 6, { col: '#93c5fd', sym: '◎', onTick: q => { for (const e of foes(q.x, q.y, q.r)) e.nvWeak = game.t + 0.5; } }); sfx('dart'); }],
    ult: ['¡Ryū ga waga teki wo kurau!', 'Dos dragones espirituales azules salen de la flecha y atraviesan todo en línea recta (150 por segundo mientras están dentro).', () => { const a = P.angle; zone('beam', P.x, P.y, 46, 2.4, { a, len: 900, col: '#3b82f6', c2: '#e0f2fe', beamDps: 150, art: 'dragons' }); say('¡Ryū ga waga teki wo kurau!', '#93c5fd', 20); game.shake = 6; }],
    abEvo: ['Más dispersión', 'Se parte en 9.'],
    ultEvo: ['Dragones gemelos', 'Un segundo par de dragones un poco abierto.', () => zone('beam', P.x, P.y, 40, 2, { a: P.angle + 0.35, len: 800, col: '#3b82f6', beamDps: 160, art: 'dragons' })],
    perks: [['hzD', 'Ojo del dragón', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hzT', 'Tensar', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Señor de Shimada', 'Las flechas atraviesan a 2 más y hacen un 30 % más.', () => { P.pierce += 2; P.wDmg *= 1.3; }],
    anims: ['throw', 'charge', 'throw'] });

  def({ id: 'widow', name: 'Widowmaker', role: 'dano', rare: 'epico', color: '#c084fc', body: '#4c1d95', hp: 95, speed: 240, dmg: 45, rate: 0.85, range: 900, weapon: 'Rifle Beso de la viuda',
    desc: 'La francotiradora de Talon. Disparos lentos que hacen mucho daño, mina venenosa y un visor que deja ver a todos.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#e9d5ff', c2: '#a855f7', sp: 2600, r: 3, pierce: 3, life: 0.5 }, snd: 'rifle' },
    ab: ['Mina venenosa', 9, 'Tiras una mina que suelta gas venenoso cuando se acerca alguien (30 por segundo, 5 s).', () => { const p = aim(200); zone('mark', p.x, p.y, 26, 20, { col: '#a855f7', sym: '✸', onTick: q => { if (!q.go && foes(q.x, q.y, 70).length) { q.go = 1; q.life = q.t + 0.1; zone('field', q.x, q.y, 120, 5, { col: '#a855f7', c2: '#e9d5ff', dps: P.evoAb ? 45 : 30, slow: 0.4 }); } } }); sfx('throw'); }],
    sec: ['Gancho', 6, 'Disparas el gancho y sales volando hacia donde apuntas.', () => { const p = aim(300); zone('beam', P.x, P.y, 3, 0.25, { a: P.angle, len: Math.hypot(p.x - P.x, p.y - P.y), col: '#e9d5ff' }); dash(Math.hypot(p.x - P.x, p.y - P.y), 0, null, '#c084fc', 10); }],
    ult: ['Visor infrarrojo', '10 s viendo a todos a través de las paredes: tus disparos y los del equipo hacen un 40 % más y los tuyos atraviesan todo.', () => { for (const Q of players) if (!Q.dead) Q.bDmg = Math.max(Q.bDmg || 0, 10); P.nvIR = 10; P.pierce += 5; zone('field', P.x, P.y, 700, 10, { follow: true, col: '#ef4444', c2: '#fecaca' }); after(10, () => { P.pierce -= 5; }); say('Ningún lugar donde esconderse.', '#fecaca', 20); }],
    abEvo: ['Veneno fuerte', 'El gas hace un 50 % más.'],
    ultEvo: ['Tiro a la cabeza', 'Durante el visor, los críticos son seguros contra los débiles.', () => { P.critChance = (P.critChance || 0) + 0.25; after(10, () => { P.critChance -= 0.25; }); }],
    perks: [['wmS', 'Disparo cargado', '+18 % de daño.', 2, () => { P.wDmg *= 1.18; }], ['wmC', 'Sangre fría', '+10 % de probabilidad de crítico.', 2, () => { P.critChance = (P.critChance || 0) + 0.1; }]],
    leg: ['Araña de Talon', 'Los disparos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['throw', 'power', 'throw'] });

  def({ id: 'winston', name: 'Winston', role: 'tanque', rare: 'epico', color: '#60a5fa', body: '#94a3b8', hp: 190, speed: 245, dmg: 6, rate: 10, range: 200, weapon: 'Cañón de tesla',
    desc: 'El científico gorila de la Luna. Un cañón de tesla que da a todos los de delante, saltos con propulsores y una barrera.',
    atk: { t: 'beam', c: '#60a5fa', len: 200, w: 26, fx: { slow: 0.2 } },
    ab: ['Salto con propulsores', 7, 'Saltas hacia donde apuntas y caes con un golpe (70) que empuja.', () => { const p = aim(300); P.hurtCd = Math.max(P.hurtCd || 0, 0.5); after(0.35, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 120, 70, { kb: 60 }, '#93c5fd'); game.shake = 8; }); sfx('dash'); }],
    sec: ['Barrera', 12, 'Pones una cúpula de energía 5 s que para todas las balas enemigas.', () => zone('dome', P.x, P.y, 130, 5, { eat: 1, col: '#60a5fa', c2: '#dbeafe' })],
    ult: ['Furia primigenia', 'Te pones furioso 8 s: más vida, pegas puñetazos que mandan lejos a todos (40, gran empuje) y saltas más a menudo.', () => { P.nvRage = 8; P.maxHp += 80; heal(80); aura(8, 'flame', '#94a3b8'); P.abCdMult *= 0.4; say('¡GRAAAH!', '#cbd5e1', 24); after(8, () => { P.maxHp -= 80; P.hp = Math.min(P.hp, P.maxHp); P.abCdMult /= 0.4; P.nvRage = 0; }); }],
    abEvo: ['Caída pesada', 'El golpe al caer aturde 0,8 s.', () => after(0.36, () => { for (const e of foes(P.x, P.y, 120)) stun(e, 0.8); })],
    ultEvo: ['Mantequilla de cacahuete', 'Al acabar te curas un 30 %.', () => after(8, () => H.heal(0.3))],
    perks: [['wnT', 'Tesla mejorado', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wnA', 'Armadura', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Ciencia', 'El cañón llega más lejos y hace un 30 % más.', () => { P.wDmg *= 1.3; P.reachMult = (P.reachMult || 1) * 1.25; }],
    tick(dt) { if (P.nvRage > 0) { P.nvRage -= dt; P._nvRg = (P._nvRg || 0) - dt; if (P._nvRg <= 0) { P._nvRg = 0.6; cone(110, 1.6, 40, { kb: 90 }); } } },
    anims: ['charge', 'roar', 'plant'] });

  def({ id: 'kiriko', name: 'Kiriko', role: 'apoyo', rare: 'epico', color: '#38bdf8', body: '#f8fafc', hp: 110, speed: 260, dmg: 16, rate: 2.6, weapon: 'Kunais',
    desc: 'La protectora de Kanezaka. Talismanes que buscan a los aliados y los curan, kunais rápidos, teletransporte y el zorro espiritual.',
    atk: { t: 'shot', o: { f: 'kunai', c: '#e2e8f0', c2: '#38bdf8', sp: 1200, r: 4 }, n: 3, cone: 0.12, snd: 'knife' },
    ab: ['Ofuda curativos', 7, 'Lanzas 5 talismanes que curan al equipo (12 cada uno) y dañan a los enemigos (20).', () => { cure(60, 300); fan(5, 0.8, { f: 'card', d: 20, c: '#fef3c7', c2: '#dc2626', sp: 700, r: 5, homing: 4 }); sfx('card'); }],
    sec: ['Suzu protector', 10, 'Una campanilla que limpia los estados y deja invulnerable al equipo 0,8 s.', () => { for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 0.8); blast(P.x, P.y, 140, 0, null, '#fde68a', 1); pop(P.x, P.y, '🔔', '#fde68a', 20); }],
    ult: ['Kitsune Rush', 'El zorro espiritual corre delante dejando un camino de toriis 7 s: en él el equipo va más rápido, dispara y se recarga antes.', () => { const a = P.angle; for (let k = 1; k <= 6; k++) zone('field', P.x + Math.cos(a) * k * 75, P.y + Math.sin(a) * k * 75, 60, 7, { col: '#38bdf8', c2: '#e0f2fe', sym: '⛩', heal: 8 }); pet('kitsune', 1, 2, { r: 16, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, seek: 0, bite: 40, bev: 0.2, bn: 5, col: '#38bdf8' }); buff(7, false, true, true); P.abCdMult *= 0.5; after(7, () => { P.abCdMult /= 0.5; }); say('¡Kitsune Rush!', '#bae6fd', 22); }],
    abEvo: ['Más ofuda', 'Lanzas 3 talismanes más.', () => fan(3, 1.4, { f: 'card', d: 20, c: '#fef3c7', c2: '#dc2626', sp: 700, r: 5, homing: 4 })],
    ultEvo: ['Bendición del zorro', 'El camino hace más daño a los enemigos (25/s).', () => { for (const z of mine('field')) if (z.sym === '⛩') z.dps = 25 * P.wDmg; }],
    perks: [['krK', 'Kunais afilados', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['krO', 'Ofuda', 'Los talismanes se recargan un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
    leg: ['Guardiana de Kanezaka', 'Kunais un 30 % más fuertes y curas el doble.', () => { P.wDmg *= 1.3; }],
    anims: ['throw', 'call', 'power'] });

  def({ id: 'junkrat', name: 'Junkrat', role: 'dano', rare: 'epico', color: '#facc15', body: '#78350f', hp: 115, speed: 245, dmg: 24, rate: 1.6, range: 520, weapon: 'Lanzagranadas',
    desc: 'El loco de las explosiones de Junkertown. Granadas que rebotan, una trampa de oso y la Rueda Explosiva.',
    atk: { t: 'shot', o: { f: 'orb', c: '#475569', c2: '#facc15', sp: 560, r: 6, bounce: 2, boom: 60, bd: 0, life: 0.9 }, snd: 'throw' },
    ab: ['Mina de conmoción', 6, 'Lanzas una mina y la haces explotar al momento: empuja a todos lejos (60).', () => { const p = aim(160); zone('mark', p.x, p.y, 110, 0.35, { col: '#facc15', boomAt: 0.3, boomR: 110, boomD: 60, boomFx: { kb: 120 } }); sfx('throw'); }],
    sec: ['Trampa de acero', 10, 'Pones una trampa de oso: atrapa al primero que la pisa 2,5 s (80).', () => { const p = aim(120); zone('mark', p.x, p.y, 22, 30, { col: '#94a3b8', art: 'beartrap', onTick: q => { if (q.go) return; const e = foes(q.x, q.y, 22)[0]; if (e) { q.go = 1; q.life = q.t + 2.5; hurt(e, 80, { stun: 2.5 }); pop(q.x, q.y, '¡CLAC!', '#e2e8f0'); } } }); }],
    ult: ['Rueda explosiva', 'Lanzas la Rueda Explosiva: rueda hacia donde apuntas 3 s rebotando y estalla (280 en 160 de radio). Puedes pulsar Q para que estalle antes.', () => { const a = P.angle; const z = zone('pet', P.x + Math.cos(a) * 30, P.y + Math.sin(a) * 30, 14, 3, { art: 'tire', vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, col: '#facc15', boomAt: 2.95, boomR: 160, boomD: 280, boomFx: { kb: 80 } }); z.onTick = q => { if (obstacleAt(q.x + q.vx * 0.05, q.y + q.vy * 0.05)) { q.vx *= -1; q.vy = q.vy * -1 + rand(-80, 80); } if (!q.boomed && q.t > 0.5 && foes(q.x, q.y, 20).length) q.boomAt = q.t; }; say('¡Rueda va!', '#fde047', 22); }],
    abEvo: ['Dos minas', 'Lanzas otra mina un poco más lejos.', () => { const p = aim(260); zone('mark', p.x, p.y, 110, 0.35, { col: '#facc15', boomAt: 0.3, boomR: 110, boomD: 60, boomFx: { kb: 120 } }); }],
    ultEvo: ['Sorpresa total', 'Al estallar suelta 6 granadas más.', () => after(3, () => { const z = mine('pet').filter(q => q.art === 'tire').pop(); if (z) rain(6, 70, 60, null, '#facc15', 0.5); })],
    perks: [['jrB', 'Más pólvora', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jrR', 'Mecha corta', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Rey de la chatarra', 'Las granadas hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['throw', 'throw', 'plant'] });

  // ================================================ Arcane
  def({ id: 'jinx', name: 'Jinx', role: 'dano', rare: 'legendario', color: '#ec4899', body: '#1e3a8a', hp: 105, speed: 255, dmg: 7, rate: 11, range: 560, weapon: 'Pow-Pow y Fishbones',
    desc: 'La loca de Zaun. Cambia entre la minigun Pow-Pow (que se acelera) y el lanzacohetes de tiburón Fishbones. Deja grafitis rosas.',
    atk: () => (P.nvFish ? FISH() : POW()),
    ab: ['Cambiar de arma', 1, 'Pasas de Pow-Pow (minigun que va cada vez más rápida) a Fishbones (cohetes con área) y al revés.', () => { P.nvFish = !P.nvFish; P.nvSpin = 0; say(P.nvFish ? 'Fishbones' : 'Pow-Pow', '#f9a8d4'); sfx('reload'); }],
    sec: ['Mascafuegos', 12, 'Lanzas 3 trampas «chomper» que muerden y paran a quien las pisa (60, 1,5 s).', () => { for (let k = -1; k <= 1; k++) { const a = P.angle + k * 0.5; zone('mark', P.x + Math.cos(a) * 140, P.y + Math.sin(a) * 140, 24, 12, { col: '#ec4899', art: 'chomper', onTick: q => { if (q.go) return; const e = foes(q.x, q.y, 24)[0]; if (e) { q.go = 1; q.life = q.t + 0.6; hurt(e, 60, { stun: 1.5 }); blast(q.x, q.y, 60, 30, null, '#ec4899', 1); } } }); } }],
    ult: ['¡Supermegacohete mortal!', 'Lanzas un cohete gigante con cara de tiburón que cruza el mapa y estalla en lo primero que toca (300 en el centro, 150 alrededor).', () => { shot(P.angle, { f: 'fire', d: 300, c: '#ec4899', c2: '#fde047', sp: 900, r: 16, life: 2.5, boom: 220, bd: 150, kb: 40 }); say('¡SUPERMEGACOHETE MORTAL!', '#f9a8d4', 22); game.shake = 8; sfx('boom'); }],
    abEvo: ['¡Emoción!', 'Al cambiar de arma ganas velocidad 3 s.', () => buff(3, false, true)],
    ultEvo: ['Grafiti', 'Donde estalla quedan grafitis rosas que queman 5 s.', () => after(0.6, () => rain(5, 60, 30, { burn: 10 }, '#ec4899', 0.4))],
    perks: [['jxP', 'Pow-Pow', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['jxF', 'Fishbones', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Loca de Zaun', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (!mouse.down) P.nvSpin = Math.max(0, (P.nvSpin || 0) - dt * 2); },
    bar: () => [P.nvFish ? 1 : Math.min(1, (P.nvSpin || 0) / 3), '#ec4899', P.nvFish ? 'Fishbones' : 'Pow-Pow'], anims: [null, 'plant', 'throw'] });
  const POW0 = NV.basic({ t: 'shot', o: { f: 'bullet', c: '#f9a8d4', c2: '#fff', sp: 1300, r: 3 }, cone: 0.16, snd: 'rifle' });
  const FISH0 = NV.basic({ t: 'shot', o: { f: 'fire', c: '#ec4899', c2: '#fde047', sp: 700, r: 8, boom: 80, bd: 30 }, snd: 'boom' });
  function POW() { const ok = POW0(); if (ok) { P.nvSpin = Math.min(3, (P.nvSpin || 0) + 0.12); P.fireCd /= 1 + (P.nvSpin || 0) * 0.35; } return ok; }
  function FISH() { const ok = FISH0(); if (ok) P.fireCd *= 6; return ok; }

  def({ id: 'vi', name: 'Vi', role: 'tanque', rare: 'legendario', color: '#f472b6', body: '#b91c1c', hp: 175, speed: 255, melee: true, reach: 78, dmg: 20, rate: 2.4, weapon: 'Guanteletes Hextech',
    desc: 'La hermana de Jinx, de Piltover. Dos guanteletes Hextech enormes que lo rompen todo. Cada tercer golpe rompe la armadura.',
    atk: { t: 'melee', reach: 78, arc: 1.3, c: '#93c5fd', look: 'punch', combo: 3, finMul: 2.2, finFx: { weak: 3, kb: 50 } },
    ab: ['Rompebóvedas', 8, 'Cargas el guantelete y te lanzas: arrollas a los de la línea (110) y el primero sale volando.', () => { aura(0.4, 'spark', '#93c5fd'); after(0.35, () => { dash(260, 110, { kb: 90, stun: 0.5 }, '#93c5fd', 34); game.shake = 9; }); sfx('dash'); }],
    sec: ['Escudo Hextech', 9, 'Los guanteletes se cargan y te dan escudo 2 s. Tu siguiente golpe hace el doble.', () => { guard(2); P.nvDbl = 1; aura(2, 'glow', '#60a5fa'); }],
    ult: ['Golpe asombroso', 'Te lanzas a por el enemigo más fuerte, lo agarras, le pegas 3 veces (100 cada una) y lo lanzas por los aires.', () => { const e = strong(P.x, P.y, 1, 520)[0]; if (!e) return; hopTo(e, 24); stun(e, 1.6); rep(3, 0.3, k => { if (!e.dead) { hurt(e, 100, { kb: k === 2 ? 120 : 0 }); blast(e.x, e.y, 80, 30, null, '#93c5fd', 1); game.shake = 8; } }); say('¡Vamos!', '#f9a8d4', 22); }],
    abEvo: ['Onda Hextech', 'Al acabar la carga, onda de 120 alrededor (60).', () => after(0.7, () => blast(P.x, P.y, 120, 60, { kb: 50 }, '#93c5fd'))],
    ultEvo: ['Sin piedad', 'Cada golpe da también a los de alrededor (40).', () => rep(3, 0.3, () => blast(P.x, P.y, 110, 40, null, '#f472b6', 1))],
    perks: [['viP', 'Puños de Piltover', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['viH', 'Hextech', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Defensora de Piltover', 'Los puños hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['charge', 'lunge', 'power'] });

  // ================================================ Nintendo
  def({ id: 'luigi', name: 'Luigi', role: 'apoyo', rare: 'epico', color: '#16a34a', body: '#1d4ed8', hp: 130, speed: 255, dmg: 5, rate: 10, range: 230, weapon: 'Succionaentes',
    desc: 'El hermano de Mario, de Luigi\'s Mansion. Aspira a los enemigos con la Succionaentes y los dispara contra los demás.',
    atk: { t: 'beam', c: '#a7f3d0', len: 230, w: 40, fx: { pull: { x: 0, y: 0, f: 0 }, slow: 0.4 } },
    ab: ['Linterna estroboscópica', 8, 'Un fogonazo de luz delante: aturde a todos 1,5 s (40).', () => { cone(260, 1.1, 40, { stun: 1.5 }); game.flash = 0.2; sfx('zap'); }],
    sec: ['Disparo de succión', 8, 'Aspiras al de delante y lo escupes contra los demás (90 a él, 60 a los que golpea).', () => { const e = near(P.x + Math.cos(P.angle) * 80, P.y + Math.sin(P.angle) * 80, 1, 150)[0]; if (!e) return; hurt(e, 90); const ox = P.x, oy = P.y; lineHit(P.x, P.y, P.angle, 380, 30, 60, { kb: 60 }, e); sfx('boomer'); }],
    ult: ['Luigi Gooigi', 'Sale Gooigi, tu doble de baba verde, que lucha a tu lado 12 s y aspira a los enemigos (40 por golpe).', () => { pet('gooigi', 1, 12, { r: 15, bite: 40, bev: 0.4, bn: 3, seek: 280, pull: 120, col: '#22c55e' }); say('¡Gooigi!', '#86efac', 22); }],
    abEvo: ['Fogonazo fuerte', 'El fogonazo deja débiles 4 s a los que aturde.', () => cone(260, 1.1, 0, { weak: 4 })],
    ultEvo: ['Dos Gooigis', 'Salen dos.', () => pet('gooigi', 1, 12, { r: 15, bite: 40, bev: 0.4, seek: 280, col: '#22c55e' })],
    perks: [['lgS', 'Succión fuerte', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lgV', 'Valiente', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['El año de Luigi', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['power', 'force', 'call'] });

  def({ id: 'bowser', name: 'Bowser', role: 'tanque', rare: 'legendario', color: '#f97316', body: '#15803d', hp: 210, speed: 220, melee: true, reach: 88, dmg: 22, rate: 2, weapon: 'Garras y fuego',
    desc: 'El rey de los Koopa. Garras, fuego por la boca y un caparazón con pinchos con el que gira y aplasta.',
    atk: { t: 'melee', reach: 88, arc: 1.6, c: '#fb923c', look: 'heavy', combo: 3, finMul: 1.8, finFx: { kb: 60 } },
    ab: ['Aliento de fuego', 8, 'Echas fuego por la boca 1,5 s en cono (quema).', () => rep(6, 0.25, () => { cone(220, 0.7, 18, { burn: P.evoAb ? 18 : 12, bt: 3 }); for (let k = 0; k < 2; k++) shot(P.angle + rand(-0.3, 0.3), { f: 'fire', d: 0, c: '#f97316', c2: '#fde047', sp: 420, r: 8, life: 0.45, pierce: 99 }); })],
    sec: ['Caparazón giratorio', 9, 'Te metes en el caparazón y giras hacia delante (70 a todo lo que tocas, recibes menos daño).', () => { guard(0.8); dash(300, 70, { kb: 60 }, '#15803d', 34); sfx('spin'); }],
    ult: ['Bowser Furia', 'Te conviertes en Bowser Furia 8 s: enorme, con pelo en llamas. Cada segundo cae un meteorito de fuego cerca de ti (110).', () => { aura(8, 'flame', '#f97316'); P.armor += 4; P.nvFury = 8; rep(8, 1, () => rain(2, 90, 110, { burn: 15 }, '#f97316', 0.5)); say('¡GRAAAAH!', '#fdba74', 24); after(8, () => { P.armor -= 4; P.nvFury = 0; }); }],
    abEvo: ['Fuego azul', 'El fuego quema un 50 % más.'],
    ultEvo: ['Gran aplastón', 'Al empezar, saltas y aplastas (160 alrededor).', () => blast(P.x, P.y, 180, 160, { kb: 80 }, '#f97316')],
    perks: [['bwP', 'Pinchos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['bwC', 'Caparazón duro', 'Recibes un 10 % menos de daño.', 2, () => { P.armor += 1.2; }]],
    leg: ['Rey Koopa', 'Las garras hacen un 30 % más y tienes 50 de vida más.', () => { P.wDmg *= 1.3; P.maxHp += 50; heal(50); }],
    tick(dt) { if (P.nvFury > 0) P.nvFury -= dt; }, anims: ['roar', 'roar', 'spin'] });

  def({ id: 'dk', name: 'Donkey Kong', role: 'tanque', rare: 'epico', color: '#dc2626', body: '#7c4a2d', hp: 195, speed: 245, melee: true, reach: 84, dmg: 21, rate: 2.2, weapon: 'Puños',
    desc: 'El gorila de la corbata roja. Puñetazos gigantes, barriles y plátanos.',
    atk: { t: 'melee', reach: 84, arc: 1.4, c: '#fde047', look: 'punch', combo: 3, finMul: 2, finFx: { kb: 70 } },
    ab: ['Barril', 7, 'Lanzas un barril que rueda y se rompe contra el primero (90, aturde).', () => { shot(P.angle, { f: 'barrel', d: 90, c: '#a16207', c2: '#422006', sp: 600, r: 11, life: 1.2, fx: { stun: 1 }, boom: P.evoAb ? 130 : 70, bd: P.evoAb ? 70 : 40 }); sfx('throw'); }],
    sec: ['Palmadas al suelo', 9, 'Golpeas el suelo con las dos manos 4 veces: cada palmada es una onda que aturde un poco (40).', () => rep(4, 0.25, () => { blast(P.x, P.y, 150, 40, { stun: 0.3 }, '#a16207'); game.shake = 5; }) ],
    ult: ['Puñetazo gigante', 'Giras el brazo para cargar y sueltas un puñetazo enorme que manda todo lejos (300 en un cono grande).', () => { aura(0.8, 'spark', '#fde047'); after(0.7, () => { cone(260, 1.4, 300, { kb: 150, stun: 1 }); game.shake = 14; game.flash = 0.2; }); say('¡DK!', '#fde047', 26); }],
    abEvo: ['Barril explosivo', 'El barril explota en más radio.'],
    ultEvo: ['Plátanos dorados', 'Después del puñetazo te curas un 25 %.', () => after(0.8, () => H.heal(0.25))],
    perks: [['dkP', 'Puño de gorila', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['dkB', 'Plátanos', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }]],
    leg: ['Rey de la jungla', 'Los puños hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'stomp', 'charge'] });

  // ================================================ Pokémon
  def({ id: 'pikachu', name: 'Pikachu', role: 'dano', rare: 'legendario', color: '#facc15', body: '#facc15', hp: 95, speed: 285, dmg: 12, rate: 3.6, weapon: 'Impactrueno',
    desc: 'El Pokémon eléctrico más famoso. Pequeño, rapidísimo, con rayos que saltan de enemigo en enemigo.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#fde047', c2: '#fff', sp: 1300, r: 4, chain: 1 }, snd: 'zap' },
    ab: ['Ataque rápido', 6, 'Te mueves tan rápido que solo se ve una estela: cruzas a los enemigos (60) y vuelves a por otro.', () => { dash(220, 60, null, '#fde047', 26); after(0.2, () => dash(160, 40, null, '#fde047', 26)); sfx('dash'); }],
    sec: ['Cola férrea', 8, 'Giras y golpeas con la cola de rayo a todos los de alrededor (80, aturde).', () => { blast(P.x, P.y, 100, 80, { stun: 0.7, kb: 40 }, '#e2e8f0'); sfx('spin'); }],
    ult: ['Trueno', 'Llamas a una tormenta 5 s: cada 0,4 s cae un rayo sobre un enemigo (50 en área).', () => { zone('storm', P.x, P.y, 360, 5, { follow: true, col: '#475569' }); rep(13, 0.4, () => { const e = near(P.x, P.y, 6, 420)[Math.floor(Math.random() * 6)] || near(P.x, P.y, 1, 420)[0]; if (e) lightningAt(e.x, e.y, 33 * P.wDmg); }); say('¡PIKAAA... CHUUU!', '#fde047', 24); }],
    abEvo: ['Electrizado', 'El Ataque rápido aturde 0,5 s.', () => { for (const e of foes(P.x, P.y, 220)) stun(e, 0.5); }],
    ultEvo: ['Placaje eléctrico', 'Al acabar, cargas contra todos (150 en línea).', () => after(5, () => dash(300, 150, { stun: 1 }, '#fde047', 40))],
    perks: [['pkE', 'Electricidad estática', 'Los rayos saltan a 1 enemigo más.', 2, () => { P.nvChain = (P.nvChain || 0) + 1; }], ['pkV', 'Agilidad', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Bola luminosa', 'Los rayos hacen un 50 % más.', () => { P.wDmg *= 1.5; }],
    anims: ['charge', 'spin', 'power'] });

  def({ id: 'lucario', name: 'Lucario', role: 'dano', rare: 'epico', color: '#3b82f6', body: '#1e3a8a', hp: 125, speed: 260, melee: true, reach: 82, dmg: 16, rate: 3, weapon: 'Aura',
    desc: 'El Pokémon aura. Pega más fuerte cuanta menos vida tiene, lanza esferas aura y ve la energía de los enemigos.',
    atk: { t: 'melee', reach: 82, arc: 1.4, c: '#60a5fa', look: 'punch', combo: 3, finMul: 1.8, on: () => {} },
    ab: ['Esfera aural', 7, 'Lanzas una esfera aura azul que persigue al enemigo (90, más daño cuanta menos vida tengas).', () => { const k = 1 + (1 - P.hp / P.maxHp) * 1.2; shot(P.angle, { f: 'orb', d: 90 * k, c: '#3b82f6', c2: '#dbeafe', sp: 680, r: 10 * k, homing: 5, life: 1.4 }); sfx('magic'); }],
    sec: ['Contraataque', 8, 'Te pones en guardia 1 s: si te golpean, desapareces y contraatacas a todos los de alrededor (120).', () => { guard(1); P.nvCounter = 1; aura(1, 'glow', '#60a5fa'); after(1, () => { if (P.nvCounter === 2) { blast(P.x, P.y, 150, 120, { kb: 60 }, '#3b82f6'); } P.nvCounter = 0; }); }],
    ult: ['Megaevolución', 'Megaevolucionas 8 s: el aura se dispara (más daño y velocidad) y cada golpe suelta una pequeña esfera aural.', () => { aura(8, 'flame', '#3b82f6'); buff(8, true, true); P.nvMega = 8; blast(P.x, P.y, 160, 80, { kb: 50 }, '#93c5fd'); say('¡Megaevolución!', '#93c5fd', 22); }],
    abEvo: ['Doble esfera', 'Lanzas dos esferas.', () => shot(P.angle + 0.25, { f: 'orb', d: 60, c: '#3b82f6', c2: '#dbeafe', sp: 680, r: 8, homing: 5, life: 1.4 })],
    ultEvo: ['Aura vital', 'Te curas un 25 % al megaevolucionar.', () => H.heal(0.25)],
    perks: [['lcA', 'Aura', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lcV', 'Velocidad extrema', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Guardián del aura', 'Golpes y esferas hacen un 30 % más.', () => { P.wDmg *= 1.3; }],
    tick(dt) { if (P.nvMega > 0) P.nvMega -= dt; if (P.nvCounter === 1 && P._nvCh !== undefined && P.hp < P._nvCh) P.nvCounter = 2; P._nvCh = P.hp; P.nvAuraBoost = 1 + (1 - P.hp / P.maxHp) * 0.6; },
    anims: ['throw', 'power', 'power'] });

  def({ id: 'mewtwo', name: 'Mewtwo', role: 'dano', rare: 'legendario', color: '#a855f7', body: '#d8b4fe', hp: 120, speed: 250, dmg: 15, rate: 2.6, weapon: 'Bola sombra',
    desc: 'El Pokémon creado en un laboratorio. Psíquico puro: bolas sombra, levitación y una barrera que devuelve los ataques.',
    atk: { t: 'shot', o: { f: 'orb', c: '#7e22ce', c2: '#e9d5ff', sp: 700, r: 8 }, snd: 'magic' },
    ab: ['Psíquico', 8, 'Levantas a todos los enemigos de alrededor y los aplastas contra el suelo (80, aturde 1 s).', () => { for (const e of foes(P.x, P.y, 240)) stun(e, 0.5); after(0.45, () => blast(P.x, P.y, 240, 80, { stun: 1 }, '#c084fc')); sfx('magic'); }],
    sec: ['Teletransporte', 5, 'Desapareces y apareces donde apuntas.', () => blink(260, '#c084fc')],
    ult: ['Onda mental', 'Cargas una bola sombra gigante 0,8 s y la lanzas: atraviesa todo (150) y deja aturdidos a los que toca.', () => { aura(0.8, 'glow', '#7e22ce'); after(0.8, () => shot(P.angle, { f: 'orb', d: 150, c: '#581c87', c2: '#f3e8ff', sp: 520, r: 30, pierce: 99, life: 2, fx: { stun: 1.2 }, boom: P.evoUlt ? 200 : 0, bd: 100 })); say('¿Quién soy yo?', '#e9d5ff', 22); }],
    abEvo: ['Barrera', 'Después de Psíquico, una barrera que para las balas 2 s.', () => zone('dome', P.x, P.y, 90, 2, { follow: true, eat: 1, col: '#c084fc' })],
    ultEvo: ['Megamewtwo Y', 'La bola explota al chocar contra el primero (100 en área).'],
    perks: [['mwP', 'Poder psíquico', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mwC', 'Mente fría', 'Todo se recarga un 10 % antes.', 2, () => { P.cdMult *= 0.9; P.abCdMult *= 0.9; }]],
    leg: ['El más poderoso', 'Las bolas sombra hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['force', 'charge', 'vanish'] });

  // ================================================ Otros videojuegos
  def({ id: 'knuckles', name: 'Knuckles', role: 'tanque', rare: 'epico', color: '#dc2626', body: '#dc2626', hp: 170, speed: 260, melee: true, reach: 76, dmg: 20, rate: 2.6, weapon: 'Puños con pinchos',
    desc: 'El guardián de la Esmeralda Maestra. Puños con pinchos, planea y excava bajo tierra.',
    atk: { t: 'melee', reach: 76, arc: 1.3, c: '#f8fafc', look: 'punch', combo: 3, finMul: 1.9 },
    ab: ['Excavar', 8, 'Te metes bajo tierra 1 s (no te tocan) y sales donde apuntas con un uppercut (110).', () => { const p = aim(260); P.hurtCd = Math.max(P.hurtCd || 0, 1); P.stealth = Math.max(P.stealth || 0, 0.9); after(0.9, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 110, 110, { stun: 0.8 }, '#a16207'); game.shake = 8; }); }],
    sec: ['Planear', 8, 'Saltas y planeas hacia delante; al caer, puñetazo al suelo (70).', () => { dash(320, 30, null, '#dc2626', 20); after(0.3, () => blast(P.x, P.y, 120, 70, { kb: 50 }, '#dc2626')); }],
    ult: ['Esmeralda Maestra', 'La Esmeralda te llena de poder 8 s: cada golpe suelta una onda verde y recibes menos daño.', () => { aura(8, 'glow', '#22c55e'); buff(8, true, true); P.armor += 2; after(8, () => { P.armor -= 2; }); blast(P.x, P.y, 180, 100, { kb: 60 }, '#22c55e'); say('¡No soy de los que sonríen!', '#86efac', 20); }],
    abEvo: ['Terremoto', 'Al salir, el suelo tiembla (60 en más radio).', () => after(0.92, () => blast(P.x, P.y, 200, 60, null, '#a16207'))],
    ultEvo: ['Guardián', 'Te curas un 25 % al empezar.', () => H.heal(0.25)],
    perks: [['knP', 'Pinchos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['knE', 'Equidna', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Guardián de la Esmeralda', 'Los puños hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['vanish', 'power', 'charge'] });

  def({ id: 'tails', name: 'Tails', role: 'apoyo', rare: 'epico', color: '#fbbf24', body: '#f59e0b', hp: 110, speed: 270, dmg: 10, rate: 4, weapon: 'Cañón de energía',
    desc: 'El zorro de dos colas, el inventor amigo de Sonic. Vuela girando las colas y llena el campo de inventos.',
    atk: { t: 'shot', o: { f: 'orb', c: '#38bdf8', c2: '#fff', sp: 820, r: 5 }, snd: 'zap' },
    ab: ['Torreta casera', 10, 'Montas una torreta que dispara 10 s (18 por bala).', () => { const p = aim(60); zone('pet', p.x, p.y, 13, 10, { art: 'turret', col: '#fbbf24', shoot: 0.3, sd: 18, sf: 'orb', sr: 440 }); sfx('mech'); }],
    sec: ['Vuelo de cola', 8, 'Giras las colas como hélices y vuelas 2 s (no te tocan) dejando un remolino que corta (25/s).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 2); buff(2, false, true); zone('vortex', P.x, P.y, 60, 2, { follow: true, dps: 25, col: '#fbbf24', c2: '#fff' }); }],
    ult: ['El Tornado', 'Pasa tu avioneta Tornado 3 veces disparando y dejando cajas de reparación que curan al equipo.', () => { rep(3, 1, k => { const a = P.angle + k * 2.1; rain(6, 50, 60, null, '#fbbf24', 0.4); for (const Q of players) if (!Q.dead) asP(Q, () => heal(20)); }); say('¡Allá voy, Sonic!', '#fde68a', 22); }],
    abEvo: ['Torreta doble', 'Montas dos torretas.', () => { const p = aim(60); zone('pet', p.x + 30, p.y, 13, 10, { art: 'turret', col: '#fbbf24', shoot: 0.3, sd: 18, sf: 'orb', sr: 440 }); }],
    ultEvo: ['Anillos de reparación', 'Al acabar el equipo se cura un 20 % más.', () => after(3, () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.2)); })],
    perks: [['tlI', 'Inventor', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tlV', 'Hélice', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Genio', 'Todo hace un 30 % más.', () => { P.wDmg *= 1.3; }],
    anims: ['plant', 'call', 'spin'] });

  def({ id: 'spyro', name: 'Spyro', role: 'dano', rare: 'epico', color: '#a855f7', body: '#7e22ce', hp: 125, speed: 265, dmg: 9, rate: 8, range: 260, weapon: 'Fuego',
    desc: 'El pequeño dragón morado. Echa fuego, embiste con los cuernos y le acompaña Sparx, la libélula que lo protege.',
    atk: { t: 'beam', c: '#f97316', len: 240, w: 30, fx: { burn: 6, bt: 2 } },
    ab: ['Embestida', 6, 'Bajas los cuernos y embistes: arrollas y lanzas a los de la línea (80).', () => { dash(260, 80, { kb: 80 }, '#a855f7', 30); sfx('dash'); }],
    sec: ['Sparx', 14, 'Sparx vuela a tu alrededor 12 s, pica a los enemigos cercanos (20) y te cura un poco.', () => zone('pet', P.x, P.y, 7, 12, { art: 'sparx', orbit: 3, od: 34, bite: 20, bev: 0.4, col: '#facc15', heal: 3 })],
    ult: ['Supercarga', 'Corres envuelto en fuego 6 s: todo lo que tocas recibe 50 y sale volando; las llamas van delante.', () => { P.nvSuper = 6; buff(6, false, true); aura(6, 'flame', '#f97316'); say('¡Supercarga!', '#fdba74', 22); }],
    abEvo: ['Cuernos de oro', 'La embestida aturde 0,8 s.', () => { for (const e of foes(P.x, P.y, 260)) stun(e, 0.8); }],
    ultEvo: ['Aliento de hielo', 'Al acabar, aliento de hielo que congela a los de delante.', () => after(6, () => cone(260, 0.8, 50, { freeze: 1.5 }))],
    perks: [['spF', 'Fuego caliente', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['spG', 'Gemas', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Dragón legendario', 'El fuego hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvSuper > 0) { P.nvSuper -= dt; for (const e of foes(P.x, P.y, P.r + 18)) if (!(e._nvRun > game.t)) { e._nvRun = game.t + 0.4; hurt(e, 50, { kb: 70, burn: 10 }); } } },
    anims: ['charge', 'call', 'charge'] });

  def({ id: 'ratchet', name: 'Ratchet y Clank', role: 'dano', rare: 'epico', color: '#facc15', body: '#78350f', hp: 125, speed: 255, melee: true, reach: 90, dmg: 18, rate: 2.8, weapon: 'OmniLlave',
    desc: 'Un lombax con su llave inglesa y un pequeño robot en la espalda. Lleva el arsenal más raro de la galaxia.',
    atk: { t: 'melee', reach: 90, arc: 1.5, c: '#cbd5e1', look: 'heavy', combo: 3, finMul: 1.8 },
    ab: ['Arsenal', 7, 'Disparas el arma del momento (cambia cada vez): Desintegrador (balas), Bombardero (granadas) o Transformador (convierte a los débiles en ovejas).', () => { const w = P.nvArs = ((P.nvArs || 0) + 1) % 3, m = P.evoAb ? 1.4 : 1; if (w === 0) fan(5, 0.4, { f: 'bullet', d: 30 * m, c: '#38bdf8', sp: 1200, r: 3 }); else if (w === 1) fan(3, 0.5, { f: 'orb', d: 40 * m, c: '#475569', c2: '#f97316', sp: 520, r: 7, boom: 80, bd: 50 }); else for (const e of near(P.x, P.y, 4, 300)) { if (!big(e) && e.hp < e.maxHp * 0.5) { hurt(e, e.hp + 1); pop(e.x, e.y, '¡BEEE!', '#f8fafc'); } else hurt(e, 50 * m, { stun: 1 }); } say(['Desintegrador', 'Bombardero', 'Transformador'][w], '#fde047'); }],
    sec: ['Clank: helipack', 6, 'Clank saca las hélices: saltas largo y planeas (no te tocan).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.6); dash(300, 0, null, '#94a3b8', 10); }],
    ult: ['Groovitrón', 'Lanzas una bola de discoteca: todos los enemigos de alrededor se ponen a bailar 5 s (no hacen nada) y les pegas un 25 % más.', () => { const p = aim(200); zone('field', p.x, p.y, 300, 5, { col: '#f472b6', c2: '#fde047', sym: '♫', art: 'disco', pulse: 0.5, pr: 300, pd: 0, pfx: { stun: 0.6, weak: 1 } }); say('¡A bailar!', '#f9a8d4', 22); sfx('note'); }],
    abEvo: ['Arsenal mejorado', 'Las armas hacen un 40 % más.'],
    ultEvo: ['Mr. Zurkon', 'Sale Mr. Zurkon, el robot que dispara 10 s.', () => zone('pet', P.x, P.y, 9, 10, { art: 'turret', orbit: 2, od: 40, shoot: 0.35, sd: 20, sf: 'bullet', col: '#ef4444' })],
    perks: [['rcL', 'Llave mejorada', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rcN', 'Nanotecnología', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['RYNO', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'throw', 'spin'] });

  def({ id: 'jefemaestro', name: 'Jefe Maestro', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#4d7c0f', hp: 180, speed: 240, dmg: 9, rate: 8, range: 600, weapon: 'Fusil de asalto',
    desc: 'El Spartan John-117. Fusil de asalto, granadas de plasma que se pegan y un escudo de energía que se recarga.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde047', c2: '#fff', sp: 1400, r: 3 }, cone: 0.1, snd: 'rifle' },
    ab: ['Granada de plasma', 7, 'Lanzas una granada azul que se pega al primero que toca y estalla 1 s después (130).', () => shot(P.angle, { f: 'orb', d: 0, c: '#38bdf8', c2: '#e0f2fe', sp: 640, r: 7, life: 1, z: (b, e) => { zone('mark', e.x, e.y, 120, 1, { col: '#38bdf8', boomAt: 0.95, boomR: 120, boomD: 130, onTick: q => { if (!e.dead) { q.x = e.x; q.y = e.y; } } }); pop(e.x, e.y, '¡Pegada!', '#bae6fd'); } })],
    sec: ['Golpe cuerpo a cuerpo', 4, 'Un culatazo que deja aturdido al de delante (70).', () => cone(90, 1, 70, { stun: 1, kb: 40 })],
    ult: ['Spartan', 'El escudo se sobrecarga 8 s (recibes muy poco daño) y disparas el doble de rápido.', () => { guard(1.5); P.armor += 5; buff(8, false, false, true); aura(8, 'glow', '#facc15'); P.nvSpartan = 8; after(8, () => { P.armor -= 5; }); say('Termina la pelea.', '#fde68a', 22); }],
    abEvo: ['Dos granadas', 'Lanzas una de fragmentación también (70 en área).', () => shot(P.angle + 0.3, { f: 'orb', d: 30, c: '#4d7c0f', c2: '#facc15', sp: 560, r: 6, boom: 90, bd: 70, life: 0.9 })],
    ultEvo: ['Escudo de energía', 'Al acabar te curas un 30 %.', () => after(8, () => H.heal(0.3))],
    perks: [['mcA', 'MJOLNIR', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }], ['mcF', 'Fusil MA5', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Spartan-117', 'El fusil hace un 30 % más y el escudo se recarga solo (+2 de vida por segundo).', () => { P.wDmg *= 1.3; P.regen = (P.regen || 0) + 2; }],
    tick(dt) { if (P.nvSpartan > 0) P.nvSpartan -= dt; }, anims: ['throw', 'power', 'punch'] });

  def({ id: 'lara', name: 'Lara Croft', role: 'dano', rare: 'epico', color: '#78350f', body: '#0f766e', hp: 110, speed: 265, dmg: 8, rate: 7, range: 520, weapon: 'Pistolas dobles',
    desc: 'La exploradora de tumbas. Dos pistolas que disparan a la vez, un arco con flechas de fuego y piruetas para esquivar.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', c2: '#fff', sp: 1300, r: 3 }, alt: true, cone: 0.08, snd: 'rifle' },
    ab: ['Flecha de fuego', 7, 'Tensas el arco y sueltas una flecha que estalla en llamas (90 y quema).', () => shot(P.angle, { f: 'arrow', d: 90, c: '#f97316', c2: '#78350f', sp: 1200, r: 4, boom: 80, bd: 30, fx: { burn: 12 } })],
    sec: ['Voltereta', 4, 'Ruedas hacia donde vas y no te tocan mientras.', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.4); dash(160, 0, null, '#78350f', 8); }],
    ult: ['Saqueadora de tumbas', 'Disparas con las dos pistolas en todas direcciones 3 s, girando (24 balas por segundo).', () => { rep(18, 1 / 6, k => { ringShots(4, { f: 'bullet', d: 20, c: '#fde68a', sp: 1200, r: 3 }, k * 0.35); }); say('Todo tiene un precio.', '#fde68a', 20); }],
    abEvo: ['Tres flechas', 'Sueltas tres flechas en abanico.', () => fan(2, 0.5, { f: 'arrow', d: 60, c: '#f97316', sp: 1200, r: 4, boom: 60, bd: 20 })],
    ultEvo: ['Ganzúa', 'Al acabar te curas un 20 %.', () => after(3, () => H.heal(0.2))],
    perks: [['lcP', 'Pistolas doradas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lcS', 'Superviviente', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Leyenda', 'Las pistolas atraviesan a 1 enemigo y hacen un 25 % más.', () => { P.pierce += 1; P.wDmg *= 1.25; }],
    anims: ['throw', 'spin', 'castp'] });

  def({ id: 'geralt', name: 'Geralt de Rivia', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#1f2937', hp: 140, speed: 250, melee: true, reach: 96, dmg: 18, rate: 2.6, weapon: 'Espadas de acero y plata',
    desc: 'El brujo. Espada de acero para los humanos y de plata para los monstruos, y las Señales mágicas: Igni, Aard y Quen.',
    atk: { t: 'melee', reach: 96, arc: 1.5, c: '#e2e8f0', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Señal', 6, 'Lanzas la Señal elegida: Igni (fuego en cono), Aard (onda que tira al suelo) o Quen (escudo 3 s). Cada vez cambia a la siguiente.', () => { const s = P.nvSign || 0, m = P.evoAb ? 1.5 : 1; if (s === 0) { cone(200, 0.8, 70 * m, { burn: 15 * m }); for (let k = 0; k < 6; k++) shot(P.angle + rand(-0.4, 0.4), { f: 'fire', d: 0, c: '#f97316', sp: 500, r: 7, life: 0.35, pierce: 99 }); } else if (s === 1) { cone(240, 1, 40 * m, { kb: 110, stun: 1.2 * m }); } else { guard(3); aura(3, 'glow', '#facc15'); } say(['Igni', 'Aard', 'Quen'][s], ['#f97316', '#93c5fd', '#facc15'][s]); P.nvSign = (s + 1) % 3; sfx('magic'); }],
    sec: ['Esquiva', 4, 'Un paso rápido de lado; si pasas junto a un enemigo, le cortas (50).', () => dash(140, 50, null, '#e5e7eb', 22)],
    ult: ['Plata para los monstruos', 'Sacas la espada de plata 8 s: los golpes hacen el doble a los jefes y a los mobs grandes y bebes la poción Golondrina (te curas 5 por segundo).', () => { P.nvSilver = 8; aura(8, 'glow', '#e5e7eb'); buff(8, true); P.regen = (P.regen || 0) + 5; after(8, () => { P.regen -= 5; }); say('El mal es el mal.', '#f1f5f9', 20); }],
    abEvo: ['Señales potentes', 'Las Señales hacen un 50 % más.'],
    ultEvo: ['Ojos de gato', 'Durante la ulti haces un 15 % más de crítico.', () => { P.critChance = (P.critChance || 0) + 0.15; after(8, () => { P.critChance -= 0.15; }); }],
    perks: [['grA', 'Acero', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['grS', 'Mutaciones', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Lobo Blanco', 'Las espadas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvSilver > 0) P.nvSilver -= dt; },
    bar: () => [((P.nvSign || 0) + 1) / 3, ['#f97316', '#93c5fd', '#facc15'][P.nvSign || 0], 'Siguiente: ' + ['Igni', 'Aard', 'Quen'][P.nvSign || 0]], anims: ['castp', 'power', null] });

  def({ id: 'dante', name: 'Dante', role: 'dano', rare: 'legendario', color: '#dc2626', body: '#b91c1c', hp: 135, speed: 265, melee: true, reach: 100, dmg: 17, rate: 3, weapon: 'Rebellion, Ebony e Ivory',
    desc: 'El cazador de demonios de Devil May Cry. Espada Rebellion, pistolas Ebony e Ivory y un medidor de estilo que sube de la D a la SSS.',
    atk: { t: 'melee', reach: 100, arc: 1.6, c: '#fecaca', look: 'cut', combo: 4, finMul: 1.8, on: () => { P.nvStyle = Math.min(6, (P.nvStyle || 0) + 0.12); P._nvSt = game.t; } },
    ab: ['Ebony e Ivory', 6, 'Disparas las dos pistolas sin parar 1,2 s (14 por bala) mientras sube el estilo.', () => rep(12, 0.1, k => { shot(P.angle + (k % 2 ? 0.05 : -0.05), { f: 'bullet', d: 14, pierce: P.evoAb ? 3 : 1, c: k % 2 ? '#f8fafc' : '#111827', c2: '#fff', sp: 1300, r: 3 }); P.nvStyle = Math.min(6, (P.nvStyle || 0) + 0.04); P._nvSt = game.t; })],
    sec: ['Stinger', 6, 'Te lanzas con la espada por delante (90).', () => { dash(240, 90, { kb: 50 }, '#dc2626', 30); P.nvStyle = Math.min(6, (P.nvStyle || 0) + 0.5); P._nvSt = game.t; }],
    ult: ['Devil Trigger', 'Te transformas en demonio 8 s: más daño (según el estilo), velocidad y te curas 6 por segundo.', () => { const s = P.nvStyle || 0; aura(8, 'flame', '#dc2626'); buff(8, true, true, true); P.regen = (P.regen || 0) + 6; after(8, () => { P.regen -= 6; }); blast(P.x, P.y, 160, 60 + s * 25, { kb: 60 }, '#dc2626'); say('¡Que empiece la fiesta!', '#fecaca', 22); }],
    abEvo: ['Lluvia de balas', 'Las balas atraviesan.'],
    ultEvo: ['Sin piedad', 'Al empezar, el estilo sube al máximo.', () => { P.nvStyle = 6; P._nvSt = game.t; }],
    perks: [['dnS', 'Estilo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['dnP', 'Pizza', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Hijo de Sparda', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (game.t - (P._nvSt || 0) > 2) P.nvStyle = Math.max(0, (P.nvStyle || 0) - dt * 0.8); P.nvStyleMul = 1 + (P.nvStyle || 0) * 0.05; },
    bar: () => { const s = Math.floor(P.nvStyle || 0); return [(P.nvStyle || 0) / 6, '#dc2626', 'Estilo ' + ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'][s]]; }, anims: ['castp', 'roar', 'lunge'] });

  def({ id: 'cloud', name: 'Cloud', role: 'dano', rare: 'legendario', color: '#facc15', body: '#4c1d95', hp: 140, speed: 250, melee: true, reach: 110, dmg: 23, rate: 1.9, weapon: 'Espada Mortedarma',
    desc: 'El ex-SOLDADO de Final Fantasy VII. Una espada enorme, el Límite que se llena al pegar y el Omnilátigo.',
    atk: { t: 'melee', reach: 110, arc: 1.7, c: '#e2e8f0', look: 'heavy', combo: 3, finMul: 1.9, on: () => { P.nvLimit = Math.min(100, (P.nvLimit || 0) + 3); } },
    ab: ['Romper filo', 8, 'Saltas y caes con la espada (130) y sale una onda en línea (60).', () => { const p = aim(120); blast(p.x, p.y, 100, 130, { stun: 0.6 }, '#facc15'); lineHit(P.x, P.y, P.angle, 340, 26, 60); game.shake = 9; }],
    sec: ['Golpe cruzado', 8, 'Dos tajos en cruz delante (80 + 80). Si el Límite está lleno, son el doble.', () => { const k = (P.nvLimit || 0) >= 100 ? 2 : 1; if (k === 2) P.nvLimit = 0; cone(140, 0.9, 80 * k, { kb: 30 }); after(0.15, () => cone(140, 0.9, 80 * k, { stun: 0.5 })); }],
    ult: ['Omnilátigo', 'Saltas de enemigo en enemigo dando 15 tajos (60 cada uno) y acabas con un golpe desde arriba (200).', () => { rep(15, 0.08, () => { const e = near(P.x, P.y, 3, 380)[Math.floor(Math.random() * 3)] || near(P.x, P.y, 1, 380)[0]; if (e) { hopTo(e, 30); hurt(e, 60); } }); after(1.3, () => { blast(P.x, P.y, 160, 200, { kb: 70 }, '#facc15'); game.shake = 12; }); say('¡Omnilátigo!', '#fde047', 22); }],
    abEvo: ['Onda doble', 'La onda sale también hacia atrás.', () => lineHit(P.x, P.y, P.angle + Math.PI, 300, 26, 60)],
    ultEvo: ['Límite', 'Después de la ulti, el Límite se llena.', () => after(1.4, () => { P.nvLimit = 100; })],
    perks: [['clS', 'SOLDADO', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['clM', 'Materia', 'El Límite se llena un 50 % más rápido.', 2, () => { P.nvLimitMul = (P.nvLimitMul || 1) * 1.5; }]],
    leg: ['El ex-SOLDADO', 'La espada hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    bar: () => [(P.nvLimit || 0) / 100, '#facc15', 'Límite'], anims: ['slam', 'lunge', 'castp'] });

  def({ id: 'sefirot', name: 'Sefirot', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#111827', hp: 135, speed: 255, melee: true, reach: 140, dmg: 19, rate: 2.2, weapon: 'Masamune',
    desc: 'El héroe caído de SOLDADO. Una katana larguísima, un ala negra y meteoritos que caen del cielo.',
    atk: { t: 'melee', reach: 140, arc: 1.1, c: '#f8fafc', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Octaslash', 8, '8 tajos en un instante delante de ti (35 cada uno).', () => rep(8, 0.05, k => cone(150, 1.2, 35, { kb: 8 }, P.angle + (k % 2 ? 0.3 : -0.3)))],
    sec: ['Ala negra', 8, 'Sale tu ala negra: vuelas a donde apuntas y dejas caer plumas que cortan (40).', () => { const p = aim(280); dash(Math.hypot(p.x - P.x, p.y - P.y), 40, null, '#111827', 24); for (let k = 0; k < 5; k++) shot(rand(0, TAU), { f: 'leaf', d: 25, c: '#1f2937', c2: '#94a3b8', sp: 300, r: 5, life: 0.8 }); }],
    ult: ['Supernova', 'Invocas un meteorito del espacio: 1,2 s después cae y lo quema todo a tu alrededor (180 en 340 de radio).', () => { const p = aim(160); zone('mark', p.x, p.y, 340, 1.3, { col: '#f97316', boomAt: 1.2, boomR: 340, boomD: 180, boomFx: { burn: 15 } }); after(1.2, () => { game.flash = 0.5; game.shake = 18; }); say('Arrodíllate ante mí.', '#e5e7eb', 22); }],
    abEvo: ['16 tajos', 'Octaslash da 8 tajos más.', () => after(0.4, () => rep(8, 0.05, k => cone(150, 1.2, 25, null, P.angle + (k % 2 ? 0.3 : -0.3))))],
    ultEvo: ['Meteoro', 'Caen también 6 meteoritos pequeños (80).', () => after(0.6, () => rain(6, 70, 80, { burn: 10 }, '#f97316', 0.6))],
    perks: [['sfM', 'Masamune', '+12 % de alcance.', 2, () => { P.reachMult = (P.reachMult || 1) * 1.12; }], ['sfJ', 'Células de Jénova', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Ángel de un ala', 'La katana hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['castp', 'force', 'vanish'] });

  def({ id: 'chunli', name: 'Chun-Li', role: 'dano', rare: 'epico', color: '#1d4ed8', body: '#1d4ed8', hp: 120, speed: 275, melee: true, reach: 76, dmg: 10, rate: 6, weapon: 'Patadas',
    desc: 'La luchadora más fuerte del mundo, de Street Fighter. Patadas rapidísimas, la Patada de las cien piernas y el Kikoken.',
    atk: { t: 'melee', reach: 76, arc: 1.4, c: '#93c5fd', look: 'kick', combo: 4, finMul: 1.7 },
    ab: ['Patada de las cien piernas', 7, 'Lanzas patadas sin parar 1,2 s delante de ti (12 por patada, 12 patadas).', () => rep(12, 0.1, () => { cone(100, 1.3, 12, { kb: 4 }); })],
    sec: ['Kikoken', 7, 'Una bola de energía azul que avanza despacio y atraviesa (80).', () => shot(P.angle, { f: 'orb', d: 80, c: '#3b82f6', c2: '#dbeafe', sp: 420, r: 14, pierce: 99, life: 1.4 })],
    ult: ['Hoyokusen', 'Una ráfaga de patadas sobre el de delante y la patada final hacia arriba (30 × 10 y 150).', () => { const e = near(P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, 1, 200)[0]; if (e) hopTo(e, 26); rep(10, 0.08, () => cone(110, 1.4, 30, { stun: 0.3 })); after(0.85, () => { cone(120, 1.4, 150, { kb: 100 }); game.shake = 10; }); say('¡Hoyokusen!', '#93c5fd', 22); }],
    abEvo: ['Patadas de grulla', 'Las patadas aturden.', () => after(1.2, () => cone(100, 1.3, 0, { stun: 0.7 }))],
    ultEvo: ['Spinning Bird Kick', 'Antes del Hoyokusen, giras boca abajo con las piernas abiertas (60 alrededor).', () => blast(P.x, P.y, 110, 60, { kb: 40 }, '#93c5fd')],
    perks: [['chP', 'Piernas fuertes', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['chV', 'Agilidad', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['La mujer más fuerte del mundo', 'Las patadas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: [null, 'throw', 'lunge'] });

  def({ id: 'raiden', name: 'Raiden', role: 'dano', rare: 'legendario', color: '#60a5fa', body: '#f8fafc', hp: 125, speed: 255, dmg: 13, rate: 3, weapon: 'Rayos',
    desc: 'El dios del trueno de Mortal Kombat, con su sombrero de paja. Lanza rayos, se teletransporta y vuela como un torpedo.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#93c5fd', c2: '#fff', sp: 1400, r: 4, chain: 1 }, snd: 'zap' },
    ab: ['Torpedo', 7, 'Vuelas en horizontal hacia delante como un torpedo y empujas a todos (90).', () => { dash(320, 90, { kb: 90 }, '#60a5fa', 32); sfx('dash'); }],
    sec: ['Teletransporte', 6, 'Desapareces en un rayo y apareces donde apuntas, soltando una descarga (50).', () => { blink(260, '#93c5fd'); blast(P.x, P.y, 100, 50, { stun: 0.5 }, '#93c5fd'); }],
    ult: ['Ira divina', 'Levantas las manos y caen 10 rayos sobre los enemigos (33 en área), uno tras otro.', () => { rep(10, 0.18, () => { const e = near(P.x, P.y, 5, 500)[Math.floor(Math.random() * 5)] || near(P.x, P.y, 1, 500)[0]; if (e) { lightningAt(e.x, e.y, 22 * P.wDmg); stun(e, 0.5); } }); aura(2, 'spark', '#93c5fd'); say('¡Ira divina!', '#bfdbfe', 22); }],
    abEvo: ['Electrocución', 'Después del torpedo, descarga alrededor (60).', () => after(0.25, () => blast(P.x, P.y, 120, 60, { stun: 0.6 }, '#93c5fd'))],
    ultEvo: ['Tormenta', 'Caen 5 rayos más.', () => after(1.8, () => rep(5, 0.18, () => { const e = near(P.x, P.y, 1, 500)[0]; if (e) lightningAt(e.x, e.y, 22 * P.wDmg); }))],
    perks: [['rdT', 'Trueno', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rdC', 'Cadena', 'Los rayos saltan a 1 enemigo más.', 2, () => { P.nvChain = (P.nvChain || 0) + 1; }]],
    leg: ['Dios del trueno', 'Los rayos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['charge', 'vanish', 'power'] });

  def({ id: 'ezio', name: 'Ezio', role: 'dano', rare: 'epico', color: '#dc2626', body: '#f8fafc', hp: 115, speed: 270, melee: true, reach: 64, dmg: 22, rate: 2.6, weapon: 'Hoja oculta',
    desc: 'Ezio Auditore, de Assassin\'s Creed. La hoja oculta remata a los débiles, se esconde entre la gente y llama a sus asesinos.',
    atk: { t: 'melee', reach: 64, arc: 1, c: '#e2e8f0', look: 'cut', combo: 3, finMul: 2.2, fx: { exec: 0.12 } },
    ab: ['Salto de fe', 9, 'Saltas sobre el enemigo más fuerte cercano y lo atraviesas con las dos hojas (160; remata a los de menos del 30 %).', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (!e) return; hopTo(e, 10); hurt(e, 160, { exec: 0.3 }); pop(e.x, e.y, '¡Requiescat in pace!', '#f8fafc', 14); }],
    sec: ['Bomba de humo', 10, 'Una bomba de humo: los de dentro no ven (aturdidos 2 s) y tú te vuelves invisible 2 s.', () => { zone('field', P.x, P.y, 140, 3, { col: '#94a3b8', c2: '#e2e8f0' }); for (const e of foes(P.x, P.y, 140)) stun(e, 2); P.stealth = Math.max(P.stealth || 0, 2); }],
    ult: ['Hermandad', 'Llamas a 3 asesinos que caen del cielo y luchan 10 s (35 por golpe, rematan a los débiles).', () => { pet('assassin', 3, 10, { r: 13, bite: 35, bev: 0.5, seek: 300, bfx: { exec: 0.2 }, col: '#f8fafc' }); say('Nada es verdad, todo está permitido.', '#f8fafc', 18); }],
    abEvo: ['Doble asesinato', 'Al caer, remata también al más cercano si está débil.', () => { const e = near(P.x, P.y, 2, 100)[1]; if (e) hurt(e, 80, { exec: 0.3 }); }],
    ultEvo: ['Águila', 'Un águila vuela en círculos y marca a los enemigos (reciben más daño).', () => { for (const e of foes(P.x, P.y, 500)) e.nvWeak = game.t + 10; }],
    perks: [['ezH', 'Hoja afilada', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ezA', 'Parkour', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Mentor', 'La hoja remata a los que tienen menos del 20 % y hace un 25 % más.', () => { P.wDmg *= 1.25; }],
    anims: ['lunge', 'call', 'vanish'] });

  def({ id: 'yorha', name: '2B', role: 'dano', rare: 'legendario', color: '#f8fafc', body: '#111827', hp: 120, speed: 265, melee: true, reach: 100, dmg: 16, rate: 3, weapon: 'Espadas y Pod',
    desc: 'La androide de YoRHa, de NieR: Automata. Una katana blanca, una espada grande y el Pod 042 que dispara solo.',
    atk: { t: 'melee', reach: 100, arc: 1.6, c: '#f8fafc', look: 'cut', combo: 4, finMul: 1.7 },
    ab: ['Pod: láser', 8, 'El Pod dispara un láser largo hacia donde apuntas (40 cada 0,2 s durante 1 s).', () => zone('beam', P.x, P.y, 14, 1, { a: P.angle, len: 520, col: '#f8fafc', c2: '#fef3c7', beamDps: 200, follow2: 1, max: 520 })],
    sec: ['Esquiva perfecta', 4, 'Esquivas hacia donde vas; si un enemigo estaba cerca, contraatacas (70).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.5); const near1 = foes(P.x, P.y, 90).length; dash(150, near1 ? 70 : 0, null, '#f8fafc', 20); }],
    ult: ['Autodestrucción... no: Modo berserker', 'Te quitas el límite 8 s: pegas un 50 % más y más rápido, pero pierdes 2 de vida por segundo. El Pod dispara solo a tu lado.', () => { aura(8, 'flame', '#ef4444'); buff(8, true, true, true); P.regen = (P.regen || 0) - 2; after(8, () => { P.regen += 2; }); zone('pet', P.x, P.y, 9, 8, { art: 'pod', orbit: 2.2, od: 34, shoot: 0.25, sd: 18, sf: 'bullet', col: '#f8fafc' }); say('La gloria para la humanidad.', '#f8fafc', 18); }],
    abEvo: ['Pod mejorado', 'El láser es más ancho.', () => { for (const z of mine('beam')) z.r *= 1.6; }],
    ultEvo: ['Pod 153', 'Sale un segundo Pod.', () => zone('pet', P.x, P.y, 9, 8, { art: 'pod', orbit: -2.2, od: 40, shoot: 0.3, sd: 18, sf: 'bullet', col: '#f8fafc' })],
    perks: [['ybK', 'Katana virtuosa', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ybC', 'Chip de ataque', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['YoRHa', 'Las espadas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['castp', 'roar', null] });

  def({ id: 'jett', name: 'Jett', role: 'dano', rare: 'epico', color: '#bae6fd', body: '#1e3a8a', hp: 100, speed: 285, dmg: 22, rate: 2, range: 560, weapon: 'Kunais de viento',
    desc: 'La duelista coreana de Valorant. Ráfagas de viento, nubes de humo y un abanico de kunais que vuelven solos.',
    atk: { t: 'shot', o: { f: 'kunai', c: '#e0f2fe', c2: '#38bdf8', sp: 1500, r: 4, pierce: 1 }, snd: 'knife' },
    ab: ['Corriente ascendente', 5, 'Una ráfaga de viento te lanza hacia donde vas (no te tocan).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.4); dash(260, 0, null, '#bae6fd', 10); zone('vortex', P.x, P.y, 50, 0.6, { col: '#bae6fd' }); }],
    sec: ['Nube', 9, 'Lanzas una nube de humo que tapa la vista a los de dentro (no disparan) 4 s.', () => { const p = aim(240); zone('field', p.x, p.y, 110, 4, { col: '#bae6fd', c2: '#fff', pulse: 0.5, pr: 110, pd: 0, pfx: { stun: 0.6 } }); }],
    ult: ['Tormenta de filos', 'Te aparecen 5 kunais flotando 10 s: cada clic lanza los 5 a la vez (60 cada uno) y vuelven solos si matas.', () => { P.nvBlades = 10; say('¡Ven aquí!', '#e0f2fe', 22); }],
    abEvo: ['Viento cortante', 'La ráfaga corta a los que pasas (50).', () => dash(1, 50, null, '#bae6fd', 30)],
    ultEvo: ['Abanico', 'Al acabar, lanzas 10 kunais en círculo (40).', () => after(10, () => ringShots(10, { f: 'kunai', d: 40, c: '#e0f2fe', sp: 1200, r: 4 }))],
    perks: [['jtK', 'Kunais', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jtV', 'Viento', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Duelista', 'Los kunais hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvBlades > 0) { P.nvBlades -= dt; if (mouse.down && P === me && !(P._nvBl > game.t)) { P._nvBl = game.t + 0.45; fan(5, 0.3, { f: 'kunai', d: 60, c: '#e0f2fe', c2: '#38bdf8', sp: 1600, r: 4 }); } } },
    anims: [null, 'throw', 'power'] });

  def({ id: 'leon', name: 'Leon Kennedy', role: 'dano', rare: 'epico', color: '#78350f', body: '#78350f', hp: 125, speed: 250, dmg: 18, rate: 2.4, range: 600, weapon: 'Pistola y cuchillo',
    desc: 'El agente de Resident Evil 4. Pistola, escopeta, cuchillo para rematar y una patada que lo cambia todo.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', c2: '#fff', sp: 1500, r: 3 }, snd: 'rifle' },
    ab: ['Escopeta', 6, 'Un disparo de escopeta en cono que empuja (8 perdigones de 20).', () => { fan(8, 0.6, { f: 'bullet', d: 20, c: '#fde68a', sp: 1100, r: 3, kb: 25, life: 0.35 }); sfx('shotgun'); }],
    sec: ['Patada giratoria', 6, 'Una patada en círculo que tira al suelo a todos los de alrededor (60).', () => blast(P.x, P.y, 100, 60, { kb: 70, stun: 0.8 }, '#78350f')],
    ult: ['Agente especial', 'Sacas el lanzacohetes y disparas un cohete que estalla enorme (300 en 200 de radio).', () => { shot(P.angle, { f: 'fire', d: 150, c: '#f97316', c2: '#fde68a', sp: 800, r: 10, life: 2, boom: 200, bd: 300 }); say('¿Dónde está todo el mundo?', '#fde68a', 18); sfx('boom'); }],
    abEvo: ['Perdigones dobles', 'Sale un segundo disparo.', () => after(0.2, () => fan(6, 0.6, { f: 'bullet', d: 20, c: '#fde68a', sp: 1100, r: 3, kb: 25, life: 0.35 }))],
    ultEvo: ['Spray', 'Al acabar te curas un 30 %.', () => H.heal(0.3)],
    perks: [['lnP', 'Puntería', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lnC', 'Cuchillo', 'Más crítico (+10 %).', 2, () => { P.critChance = (P.critChance || 0) + 0.1; }]],
    leg: ['Superviviente de Raccoon City', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'throw', 'spin'] });

  def({ id: 'freddy', name: 'Freddy Fazbear', role: 'tanque', rare: 'epico', color: '#7c4a2d', body: '#7c4a2d', hp: 185, speed: 225, melee: true, reach: 84, dmg: 20, rate: 2.2, weapon: 'Micrófono',
    desc: 'El oso animatrónico de Five Nights at Freddy\'s. Golpea con el micrófono, apaga las luces y llama a sus amigos animatrónicos.',
    atk: { t: 'melee', reach: 84, arc: 1.5, c: '#a16207', look: 'heavy', combo: 3, finMul: 1.8, finFx: { stun: 0.5 } },
    ab: ['Susto', 8, 'Saltas a la cara del enemigo más cercano con un grito: lo aturdes 2 s y a los de alrededor 1 s (80).', () => { const e = near(P.x, P.y, 1, 260)[0]; if (!e) return; hopTo(e, 22); hurt(e, 80, { stun: 2 }); for (const q of foes(P.x, P.y, 140)) stun(q, 1); pop(e.x, e.y, '¡AAAAH!', '#fde68a', 22); game.shake = 8; sfx('roar'); }],
    sec: ['Apagón', 12, 'Se apagan las luces 5 s: los enemigos van muy lentos y tú eres casi invisible.', () => { zone('field', P.x, P.y, 600, 5, { col: '#020617', c2: '#fde047', slow: 0.6 }); P.stealth = Math.max(P.stealth || 0, 3); pop(P.x, P.y, '♪ Toreador ♪', '#fde68a'); }],
    ult: ['La banda', 'Salen Bonnie, Chica y Foxy y luchan 10 s (30 por golpe; Foxy corre más).', () => { for (let k = 0; k < 3; k++) { const a = P.angle + (k - 1) * 1; zone('pet', P.x + Math.cos(a) * 44, P.y + Math.sin(a) * 44, 14, 10, { art: 'animatronic', v: k, seek: k === 2 ? 360 : 240, bite: 30, bev: 0.5, col: ['#6366f1', '#facc15', '#b91c1c'][k], a }); } say('¡Es hora del espectáculo!', '#fde68a', 20); }],
    abEvo: ['Susto en grupo', 'El grito también hace daño a los de alrededor (40).', () => blast(P.x, P.y, 140, 40, null, '#fde68a', 1)],
    ultEvo: ['Golden Freddy', 'Sale también Golden Freddy, que aturde al morder.', () => zone('pet', P.x, P.y, 15, 10, { art: 'animatronic', v: 3, seek: 240, bite: 40, bfx: { stun: 0.5 }, col: '#eab308' })],
    perks: [['fzP', 'Pizza', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }], ['fzM', 'Micrófono', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Freddy Fazbear\'s Pizza', 'Todo hace un 30 % más.', () => { P.wDmg *= 1.3; }],
    anims: ['lunge', 'power', 'call'] });

  def({ id: 'papyrus', name: 'Papyrus', role: 'tanque', rare: 'epico', color: '#f97316', body: '#f8fafc', hp: 165, speed: 245, dmg: 13, rate: 3, weapon: 'Huesos',
    desc: 'El hermano de Sans, de Undertale. Lanza huesos, monta puzles y tiene un ATAQUE ESPECIAL MUY GUAY. ¡NYEH HEH HEH!',
    atk: { t: 'shot', o: { f: 'bone', c: '#f8fafc', c2: '#f97316', sp: 760, r: 6 }, snd: 'throw' },
    ab: ['Huesos azules', 8, 'Una fila de huesos azules delante: los enemigos que se mueven al tocarlos reciben 60 y los que están quietos nada.', () => { const a = P.angle; for (let k = 1; k <= 5; k++) zone('field', P.x + Math.cos(a) * k * 50, P.y + Math.sin(a) * k * 50, 30, 3, { col: P.evoAb ? '#f97316' : '#38bdf8', c2: '#e0f2fe', sym: '🦴', dps: P.evoAb ? 45 : 30 }); }],
    sec: ['Puzle de baldosas', 12, 'Pones un suelo de baldosas de colores 6 s: las rosas frenan, las naranjas queman y las azules aturden.', () => { const p = aim(220); const C = ['#f472b6', '#f97316', '#38bdf8']; for (let k = 0; k < 9; k++) { const x = p.x + (k % 3 - 1) * 60, y = p.y + (Math.floor(k / 3) - 1) * 60, c = C[k % 3]; zone('field', x, y, 30, 6, { col: c, slow: c === C[0] ? 0.6 : 0, dps: c === C[1] ? 25 : 0, pulse: c === C[2] ? 1.5 : 0, pr: 30, pd: 0, pfx: { stun: 0.8 } }); } }],
    ult: ['Ataque especial muy guay', '¡NYEH HEH HEH! Caen huesos del cielo, una ola de huesos gigante y... un perro se lleva un hueso. (200 en total a cada uno, en 3 tandas.)', () => { rain(10, 50, 60, null, '#f8fafc', 0.5); after(0.8, () => { cone(400, 1.6, 80, { kb: 60 }); }); after(1.5, () => rain(10, 50, 60, null, '#f97316', 0.4)); pop(P.x + 60, P.y, '🐕', '#fff', 26); say('¡NYEH HEH HEH!', '#fdba74', 24); }],
    abEvo: ['Huesos naranjas', 'Los huesos queman también.'],
    ultEvo: ['¡El gran Papyrus!', 'Al acabar te curas un 30 % (espaguetis).', () => after(2, () => H.heal(0.3))],
    perks: [['ppH', 'Huesos duros', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ppE', 'Espaguetis', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }]],
    leg: ['Guardia real', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['plant', 'plant', 'call'] });

  def({ id: 'zagreus', name: 'Zagreus', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#7f1d1d', hp: 130, speed: 275, melee: true, reach: 96, dmg: 17, rate: 3, weapon: 'Espada Stygia',
    desc: 'El príncipe del Inframundo, de Hades. Espada Stygia, el Disparo con gemas de sangre y bendiciones aleatorias de los dioses del Olimpo.',
    atk: { t: 'melee', reach: 96, arc: 1.5, c: '#fecaca', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Disparo', 6, 'Lanzas una gema de sangre que se clava y estalla (80). La bendición del momento añade su efecto.', () => { const b = P.nvBoon || 0; shot(P.angle, { f: 'blade', d: 80, c: '#ef4444', c2: '#fecaca', sp: 900, r: 6, fx: [{ stun: 0.5 }, { burn: 15 }, { freeze: 1 }, { weak: 4 }, { kb: 80 }][b] }); }],
    sec: ['Esquiva', 3, 'Una esquiva rápida (no te tocan).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.3); dash(150, 0, null, '#ef4444', 10); }],
    ult: ['Llamada de los dioses', 'Un dios del Olimpo te ayuda (cambia cada vez): Zeus (rayos), Poseidón (ola), Atenea (escudo), Ares (espadas) o Afrodita (corazones que hechizan).', () => { const b = P.nvBoon = Math.floor(Math.random() * 5); const N = ['Zeus', 'Poseidón', 'Atenea', 'Ares', 'Afrodita'][b]; say('¡' + N + '!', '#fde68a', 22);
      if (b === 0) rep(8, 0.2, () => { const e = near(P.x, P.y, 1, 500)[0]; if (e) lightningAt(e.x, e.y, 45 * P.wDmg); });
      else if (b === 1) { cone(420, 2, 160, { kb: 160 }); }
      else if (b === 2) { guard(5); for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 3); }
      else if (b === 3) rain(8, 60, 110, null, '#ef4444', 0.5);
      else for (const e of near(P.x, P.y, 5, 360)) if (!big(e)) e.charm = Math.max(e.charm || 0, 6); }],
    abEvo: ['Gema doble', 'Lanzas dos gemas.', () => shot(P.angle + 0.2, { f: 'blade', d: 50, c: '#ef4444', c2: '#fecaca', sp: 900, r: 6 })],
    ultEvo: ['Doble bendición', 'Te ayuda también un segundo dios (Ares).', () => rain(5, 60, 80, null, '#ef4444', 0.6)],
    perks: [['zgS', 'Stygia', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['zgM', 'Espejo de la Noche', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Príncipe del Inframundo', 'La espada hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    bar: () => [((P.nvBoon || 0) + 1) / 5, '#fde68a', 'Bendición: ' + ['Zeus', 'Poseidón', 'Atenea', 'Ares', 'Afrodita'][P.nvBoon || 0]], anims: ['throw', 'call', null] });
})();
