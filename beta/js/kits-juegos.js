'use strict';
// =============================================================== Kits del Elenco · videojuegos (16-12-2026)
(() => {
  const { hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const { def, gain, has, spend, form, inF, mark, marks, unmark, timeStop, grab, hop, pet, aimAt, angTo, hpf, heal, combo } = KT;
  const B = NV.basic;
  const shieldUp = (n, max) => { P.extraHp = Math.min(max || n, (P.extraHp || 0) + n); };

  // ================================================ Overwatch
  def({ id: 'hanzo', name: 'Hanzo', role: 'dano', rare: 'epico', color: '#60a5fa', body: '#475569', hp: 110, speed: 245, dmg: 26, rate: 1.4, range: 760, weapon: 'Arco Storm Bow',
    desc: 'Pasiva «Precisión»: las flechas atraviesan y hacen más daño cuanto más lejos vuelan (hasta +50 %). Los enemigos marcados por la Flecha sónica reciben un 25 % más.',
    atk: { t: 'shot', o: { f: 'arrow', c: '#60a5fa', sp: 1300, r: 5, pierce: 2, life: 0.8, z: (b, e) => { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > 300) hurt(e, P.c.dmg * Math.min(0.5, (d - 300) / 800)); } }, snd: 'dart' },
    ab: ['Flecha sónica', 8, 'Una flecha que se clava y revela a todos los de alrededor 6 s: reciben un 25 % más.', () => shot(P.angle, { f: 'arrow', d: 40, c: '#93c5fd', sp: 1200, r: 6, z: (b, e) => { for (const f of foes(e.x, e.y, 220)) f.nvWeak = game.t + 6; zone('mark', e.x, e.y, 220, 1, { col: '#60a5fa' }); } })],
    sec: ['Ráfaga de tormenta', 10, 'Disparas 5 flechas seguidas a toda velocidad (26 cada una).', () => rep(5, 0.12, () => shot(P.angle + rand(-0.04, 0.04), { f: 'arrow', d: 26, c: '#bae6fd', sp: 1400, r: 5, pierce: 2 }))],
    ult: ['¡Ryū ga waga teki wo kurau!', 'Disparas una flecha que suelta dos dragones espirituales azules que avanzan atravesándolo todo (80/s durante 3 s).', () => {
      say('竜が我が敵を喰らう!', '#60a5fa', 22); const a = P.angle; zone('field', P.x + Math.cos(a) * 60, P.y + Math.sin(a) * 60, 90, 3.2, { vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, dps: 80, art: 'dragons', a, col: '#60a5fa' }); }],
    abEvo: ['Flecha dispersa', 'La flecha sónica se parte en 6 flechas que rebotan (30).', () => ringShots(6, { f: 'arrow', d: 30, c: '#93c5fd', r: 5, sp: 900, bounce: 2 })],
    ultEvo: ['Clan Shimada', 'Sale un segundo par de dragones un poco después.', () => { const a = P.angle; after(0.6, () => zone('field', P.x, P.y, 80, 3, { vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, dps: 60, art: 'dragons', a, col: '#93c5fd' })); }],
    perks: [['hz1', 'Arco Storm Bow', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hz2', 'Trepar', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['hz3', 'Flecha de cabeza', '+12 % de crítico.', 2, () => { P.critChance += 0.12; }], ['hz4', 'Tensión', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Hermano de Genji', 'Las flechas atraviesan a 3 más.', () => { P.pierce += 3; }], anims: ['throw', 'throw', 'power'] });

  def({ id: 'widow', name: 'Widowmaker', role: 'dano', rare: 'epico', color: '#c084fc', body: '#4c1d95', hp: 95, speed: 240, dmg: 45, rate: 0.85, range: 900, weapon: 'Rifle Beso de la viuda',
    desc: 'Pasiva «Tiro a la cabeza»: el primer tiro a un enemigo con la vida entera hace el doble. Matar de un tiro recarga el siguiente al instante.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#e9d5ff', sp: 2400, r: 4, pierce: 1, life: 0.5, z: (b, e) => { if (e.hp >= e.maxHp * 0.99) { hurt(e, P.c.dmg); pop(e.x, e.y, '¡Cabeza!', '#c084fc'); } if (e.dead) P.fireCd = 0; } }, snd: 'rifle' },
    ab: ['Mina venenosa', 9, 'Lanzas una mina que suelta gas venenoso al acercarse alguien (20/s durante 5 s).', () => { const p = aimAt(220); zone('mark', p.x, p.y, 40, 8, { col: '#a855f7', nvContact: 1, boomAt: 8, boomR: 40, boomD: 10, onBoom: z => zone('field', z.x, z.y, 140, 5, { dps: P.evoAb ? 40 : 20, col: '#7e22ce' }) }); sfx('throw'); }],
    sec: ['Gancho', 7, 'Te enganchas y sales disparada hacia donde apuntas.', () => { blink(360, '#c084fc'); guard(0.4); }],
    ult: ['Visión infrarroja', 'Ves a todos los enemigos a través de las paredes 10 s: reciben un 25 % más y tus disparos son más rápidos.', () => { say('Nadie escapa a mi vista.', '#e9d5ff', 20); for (const e of foes(P.x, P.y, 1200)) e.nvWeak = game.t + 10; buff(10, true, false, true); zone('field', P.x, P.y, 900, 10, { follow: true, col: '#7e22ce' }); }],
    abEvo: ['Veneno potente', 'La mina hace el doble.'],
    ultEvo: ['Viuda negra', 'Los enemigos que entran en la visión durante ella también quedan marcados.', () => rep(5, 2, () => { for (const e of foes(P.x, P.y, 1200)) e.nvWeak = game.t + 3; })],
    perks: [['wd1', 'Amélie', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wd2', 'Mira', '+15 % de crítico.', 2, () => { P.critChance += 0.15; }],
      ['wd3', 'Sangre fría', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['wd4', 'Talon', '+15 de vida máxima.', 2, () => { P.maxHp += 15; P.hp += 15; }]],
    leg: ['Una bala, una baja', 'Los tiros atraviesan a 3 enemigos más.', () => { P.pierce += 3; }], anims: ['throw', 'vanish', 'power'] });

  def({ id: 'winston', name: 'Winston', role: 'tanque', rare: 'epico', color: '#60a5fa', body: '#94a3b8', hp: 190, speed: 245, dmg: 6, rate: 10, range: 200, weapon: 'Cañón de tesla',
    desc: 'Pasiva «Científico»: el cañón de tesla salta a todos los enemigos de delante a la vez. Cae desde los saltos con una onda.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#93c5fd', sp: 1600, r: 4, life: 0.14, chain: 3 }, n: 3, cone: 0.7, snd: 'zap' },
    ab: ['Propulsor de salto', 6, 'Saltas a donde apuntas y caes con un golpe que empuja (90).', () => { blink(340, '#60a5fa'); after(0.1, () => { blast(P.x, P.y, 150, 90, { kb: 60 }, '#60a5fa'); game.shake = Math.max(game.shake, 7); }); sfx('slam'); }],
    sec: ['Barrera', 12, 'Una burbuja que se come las balas 5 s.', () => zone('dome', P.x, P.y, 120, 5, { eat: 1, col: '#60a5fa' })],
    ult: ['Furia primigenia', '«¡Raaaah!» 10 s convertido en bestia: te curas entero, tus golpes mandan a todos lejos (40 en cono) y el salto no se recarga.', () => {
      P.nvRage = 10; P.hp = P.maxHp; form('furia', 10, { spd: true, aura: ['flame', '#60a5fa'] }); say('¡RAAAAH!', '#60a5fa', 26); sfx('roar'); }],
    abEvo: ['Salto lunar', 'Caes con una onda eléctrica (40 y aturde).', () => after(0.12, () => blast(P.x, P.y, 170, 40, { stun: 0.6 }, '#93c5fd'))],
    ultEvo: ['¡Mantequilla de cacahuete!', 'Al acabar la furia te quedas con un escudo de 80.', () => after(10, () => shieldUp(80, 80))],
    perks: [['ws1', 'Gorila', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }], ['ws2', 'Tesla', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['ws3', 'Gafas', 'El salto se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['ws4', 'Luna', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }]],
    leg: ['Horizonte lunar', 'La barrera también te cura 10 por segundo.', () => { P.wnB = true; }],
    tick(dt) { if (P.nvRage > 0) { P.nvRage -= dt; P.abCd = Math.min(P.abCd, 0.5); P._wnT = (P._wnT || 0) - dt; if (P._wnT <= 0 && P.fireCd > 0) { P._wnT = 0.45; cone(130, 1.4, 40, { kb: 90 }); } } if (P.wnB && mine('dome').some(z => d2(z.x, z.y, P.x, P.y) < z.r * z.r)) heal(10 * dt); },
    anims: ['slam', 'plant', 'roar'] });

  def({ id: 'kiriko', name: 'Kiriko', role: 'apoyo', rare: 'epico', color: '#38bdf8', body: '#f8fafc', hp: 110, speed: 260, dmg: 16, rate: 2.6, weapon: 'Kunais',
    desc: 'Pasiva «Ofuda»: cada 3 s lanzas 3 talismanes que vuelan solos a curar al aliado más herido (10 cada uno). Los kunais a la cabeza hacen el triple (15 %).',
    atk: { t: 'shot', o: { f: 'kunai', c: '#38bdf8', sp: 1200, r: 5, z: (b, e) => { if (Math.random() < 0.15) { hurt(e, P.c.dmg * 2); pop(e.x, e.y, '¡Crítico!', '#38bdf8'); } } }, snd: 'knife' },
    ab: ['Suzu de protección', 9, 'Lanzas la campanita: los aliados de la zona quedan protegidos 1 s, se curan 30 y los enemigos se aturden (40).', () => { const p = aimAt(260); for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, p.x, p.y) < 160 * 160) { Q.hp = Math.min(Q.maxHp, Q.hp + 30); Q.shield = Math.max(Q.shield || 0, 1); } for (const e of foes(p.x, p.y, 160)) hurt(e, 40, { stun: 0.6 }); zone('mark', p.x, p.y, 160, 0.6, { col: '#fde68a' }); sfx('note'); }],
    sec: ['Paso veloz', 7, 'Te teletransportas junto al aliado más herido (o donde apuntas).', () => { const Q = players.filter(q => !q.dead && q !== P).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (Q) { P.x = Q.x + 30; P.y = Q.y; burst(P.x, P.y, '#38bdf8', 12, 200, 3); } else blink(360, '#38bdf8'); }],
    ult: ['Ímpetu del zorro', 'El zorro espiritual corre hacia delante dejando torii: los aliados en su camino corren y atacan mucho más rápido 8 s.', () => {
      say('¡Kitsune!', '#38bdf8', 24); const a = P.angle; zone('pet', P.x, P.y, 24, 3, { art: 'kitsune', vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, a, col: '#38bdf8' });
      zone('trail', P.x, P.y, 80, 8, { a, len: 760, col: '#38bdf8' }); for (const Q of players) if (!Q.dead) asP(Q, () => buff(8, false, true, true)); }],
    abEvo: ['Campana doble', 'El suzu también deja una zona que cura 8/s 3 s.', () => { const p = aimAt(260); zone('field', p.x, p.y, 140, 3, { heal: 8, col: '#fde68a' }); }],
    ultEvo: ['Zorro de ataque', 'El zorro muerde a lo que pilla (60).', () => { const a = P.angle; rep(6, 0.4, k => blast(P.x + Math.cos(a) * k * 110, P.y + Math.sin(a) * k * 110, 90, 60, null, '#38bdf8', true)); }],
    perks: [['kr1', 'Kanezaka', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['kr2', 'Ofuda', 'Los talismanes curan 15.', 1, () => { P.krOf = 15; }],
      ['kr3', 'Ninja', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['kr4', 'Rápida', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Espíritu del zorro', 'Los talismanes salen cada 1,5 s.', () => { P.krFast = true; }],
    tick(dt) { P._krT = (P._krT || 0) + dt; if (P._krT > (P.krFast ? 1.5 : 3)) { P._krT = 0; const Q = players.filter(q => !q.dead).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (Q && Q.hp < Q.maxHp) { Q.hp = Math.min(Q.maxHp, Q.hp + 3 * (P.krOf || 10)); burst(Q.x, Q.y, '#fde68a', 6, 120, 2); } } },
    anims: ['throw', 'vanish', 'call'] });

  def({ id: 'junkrat', name: 'Junkrat', role: 'dano', rare: 'epico', color: '#facc15', body: '#78350f', hp: 115, speed: 245, dmg: 24, rate: 1.6, range: 520, weapon: 'Lanzagranadas',
    desc: 'Pasiva «Caos total»: las granadas rebotan y estallan. Cada 5.ª granada es una gorda (el doble de daño y de radio).',
    atk: { t: 'shot', o: { f: 'orb', c: '#facc15', c2: '#78350f', sp: 620, r: 7, bounce: 2, life: 0.9, boom: 70, bd: 24 }, snd: 'throw', on: () => { P._jrN = (P._jrN || 0) + 1; if (P._jrN % 5 === 0) shot(P.angle, { f: 'orb', d: 0, c: '#ef4444', sp: 600, r: 10, bounce: 1, life: 0.9, boom: 130, bd: 48 }); } },
    ab: ['Mina de conmoción', 6, 'Lanzas la mina y estalla al momento donde cae: empuja muchísimo (70).', () => { const p = aimAt(260); zone('mark', p.x, p.y, 120, 0.45, { boomAt: 0.4, boomR: 140, boomD: 70, boomFx: { kb: 150 }, col: '#facc15' }); sfx('throw'); }],
    sec: ['Trampa de acero', 10, 'Pones una trampa: el primero que la pise se queda atrapado 3 s (80).', () => zone('pet', P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 22, 15, { art: 'beartrap', nvContact: 1, boomAt: 15, boomR: 40, boomD: 80, boomFx: { stun: 3 }, col: '#78350f' })],
    ult: ['RIP-Tire', '«¡Fuego en el agujero!» Una rueda explosiva que corre sola hacia los enemigos y revienta (300 en 220) al tocar algo o a los 6 s.', () => {
      say('¡FUEGO EN EL AGUJERO!', '#facc15', 22); zone('pet', P.x, P.y, 20, 6, { art: 'tire', seek: 380, nvContact: 1, boomAt: 6, boomR: 220, boomD: 300, boomFx: { kb: 80 }, col: '#f97316', onBoom: () => { game.shake = 18; } }); }],
    abEvo: ['Dos minas', 'Lanzas otra mina detrás de ti para escapar.', () => { const a = P.angle + Math.PI; zone('mark', P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 80, 100, 0.45, { boomAt: 0.4, boomR: 120, boomD: 40, boomFx: { kb: 150 }, col: '#facc15' }); }],
    ultEvo: ['Rueda doble', 'Sale una segunda rueda.', () => zone('pet', P.x, P.y, 18, 6, { art: 'tire', seek: 360, nvContact: 1, boomAt: 6, boomR: 160, boomD: 150, col: '#f97316' })],
    perks: [['jr1', 'Explosivos caseros', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jr2', 'Rebotes', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }],
      ['jr3', 'Pata de palo', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['jr4', 'Roadhog', 'La mina se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Rey de la chatarra', 'Al morir sueltas 8 granadas… y vuelves a la vida una vez con la mitad.', () => { P.ktLife = 1; }],
    onRevive() { P.hp = P.maxHp * 0.5; ringShots(8, { f: 'orb', d: 0, c: '#facc15', r: 7, sp: 400, life: 0.6, boom: 80, bd: 50 }); say('¡Jajajaja!', '#facc15'); },
    anims: ['throw', 'plant', 'call'] });

  // ================================================ Arcane
  const JX_P = B({ t: 'shot', o: { f: 'bullet', c: '#ec4899', sp: 1300, r: 3 }, spread: 0.1, snd: 'rifle' });
  const JX_F = B({ t: 'shot', o: { f: 'fire', c: '#60a5fa', sp: 700, r: 9, boom: 90, bd: 40 }, snd: 'boom' });
  def({ id: 'jinx', name: 'Jinx', role: 'dano', rare: 'legendario', color: '#ec4899', body: '#1e3a8a', hp: 105, speed: 255, dmg: 7, rate: 11, range: 560, weapon: 'Pow-Pow y Fishbones',
    desc: 'Pasiva «¡Me emociono!»: al matar, corres y disparas muchísimo más rápido 3 s. Cambia entre Pow-Pow (ametralladora) y Fishbones (lanzacohetes).',
    bar: () => [1, P.nvFish ? '#60a5fa' : '#ec4899', P.nvFish ? 'Fishbones' : 'Pow-Pow'],
    atk: () => { if (P.nvFish) { const r = P.c.fireRate; P.c.fireRate = r * 0.18; const ok = JX_F(); P.c.fireRate = r; return ok; } return JX_P(); },
    ab: ['¡Cambio!', 1, 'Cambias entre Pow-Pow y Fishbones.', () => { P.nvFish = !P.nvFish; say(P.nvFish ? 'Fishbones' : 'Pow-Pow', '#f9a8d4'); sfx('reload'); }],
    sec: ['¡Zas!', 9, 'La pistola eléctrica dispara un rayo que atraviesa en línea (90) y frena mucho.', () => beam(P.angle, 620, 12, 90, { slow: 0.7, stun: 0.3 }, '#ec4899', 0.4)],
    ult: ['Supermegacohete de la muerte', 'Un cohete enorme de tiburón que cruza el mapa y revienta (300 + más cuanto menos vida tenga el objetivo).', () => {
      say('¡Supermegacohete de la muerte!', '#f9a8d4', 20); shot(P.angle, { f: 'fire', d: 60, c: '#ec4899', sp: 900, r: 14, life: 1.6, z: (b, e) => { const r = 1 + (1 - e.hp / e.maxHp); blast(e.x, e.y, 200, 300 * r, { kb: 80 }, '#ec4899'); game.shake = 18; } }); }],
    abEvo: ['Mascadores de fuego', 'Al cambiar de arma dejas 3 mascadores en el suelo que atrapan (1,5 s, 40).', () => { for (let k = -1; k <= 1; k++) zone('pet', P.x + Math.cos(P.angle + k * 0.5) * 70, P.y + Math.sin(P.angle + k * 0.5) * 70, 14, 6, { art: 'chomper', nvContact: 1, boomAt: 6, boomR: 50, boomD: 40, boomFx: { stun: 1.5 }, col: '#ec4899' }); }],
    ultEvo: ['Shimmer', 'Tras el cohete te emocionas 5 s.', () => buff(5, false, true, true)],
    perks: [['jx1', 'Powder', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jx2', 'Locura', 'La emoción dura 5 s.', 1, () => { P.jxEx = 5; }],
      ['jx3', 'Zaun', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['jx4', 'Más cohetes', 'Fishbones estalla más grande.', 1, () => { P.wDmg *= 1.08; }]],
    leg: ['Hermana de Vi', 'Emocionarse también cura 15.', () => { P.jxH = true; }],
    onKill() { buff(P.jxEx || 3, false, true, true); if (P.jxH) heal(15); },
    anims: [null, 'force', 'power'] });

  def({ id: 'vi', name: 'Vi', role: 'tanque', rare: 'legendario', color: '#f472b6', body: '#b91c1c', hp: 175, speed: 255, melee: true, reach: 78, dmg: 20, rate: 2.4, weapon: 'Guanteletes Hextech',
    desc: 'Pasiva «Escudo de explosión»: cada 3.er puñetazo te da 15 de escudo (hasta 60). Los guanteletes Hextech golpean también a los de detrás del objetivo.',
    atk: { t: 'melee', c: '#f472b6', look: 'punch', arc: 1, combo: 3, on: (h, fin) => { if (h[0]) lineHit(h[0].x, h[0].y, P.angle, 120, 40, P.c.dmg * 0.5, { kb: 20 }); if (fin) shieldUp(15, 60); } },
    ab: ['Rompebóvedas', 7, 'Cargas el guantelete y te lanzas hacia delante: el primero sale volando (160) y los de tu camino reciben 60.', () => { after(0.25, () => { dash(320, 60, { kb: 40 }, '#f472b6', 40); const e = near(P.x, P.y, 1, 90)[0]; if (e) hurt(e, 160, { kb: 120, stun: 0.8 }); }); sfx('punch'); }],
    sec: ['Fuerza implacable', 8, 'Un puñetazo cargado que sale en cono por detrás del objetivo (120).', () => cone(240, 0.8, 120, { kb: 50 })],
    ult: ['Cese y desista', 'Eliges al enemigo más fuerte, vas a por él sin que nada te pare, lo lanzas al aire y lo estampas (350; 120 a los de alrededor).', () => {
      const e = strong(P.x, P.y, 1, 700)[0]; say('Cese y desista.', '#f472b6', 22); if (!e) return; guard(1.2);
      after(0.3, () => { hop(e); stun(e, 1.4); }); after(1.2, () => { hurt(e, 350, { kb: 20 }); blast(e.x, e.y, 160, 120, { kb: 60 }, '#f472b6'); game.shake = 16; }); }],
    abEvo: ['Guantelete de Jayce', 'El golpe final estalla en área (80).', () => after(0.45, () => blast(P.x, P.y, 130, 80, { kb: 40 }, '#f472b6'))],
    ultEvo: ['Enforcer', 'Al caer, te llenas de escudo.', () => after(1.3, () => shieldUp(60, 60))],
    perks: [['vi1', 'Hextech', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['vi2', 'Piltover', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }],
      ['vi3', 'Peleas callejeras', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['vi4', 'Caitlyn', 'El escudo llega a 100.', 1, () => { P.wDmg *= 1.05; }]],
    leg: ['Hermana mayor', 'El Rompebóvedas no tiene recarga mientras tengas escudo.', () => { P.viLeg = true; }],
    tick() { if (P.viLeg && P.extraHp > 0) P.abCd = Math.min(P.abCd, 1); },
    anims: ['charge', 'punch', 'lunge'] });

  // ================================================ Nintendo
  def({ id: 'luigi', name: 'Luigi', role: 'apoyo', rare: 'epico', color: '#16a34a', body: '#1d4ed8', hp: 130, speed: 255, dmg: 5, rate: 10, range: 230, weapon: 'Succionaentes',
    desc: 'Pasiva «Cazafantasmas miedica»: la Succionaentes arrastra a los enemigos hacia ti. Los que mueres absorbidos llenan el depósito para el Golpetazo.',
    meter: { max: 10, c: '#16a34a', name: 'Depósito' },
    atk: { t: 'beam', c: '#86efac', len: 230, w: 14, fx: { slow: 0.3 }, on: () => { for (const e of foes(P.x + Math.cos(P.angle) * 120, P.y + Math.sin(P.angle) * 120, 110)) if (!big(e)) { e.x += (P.x - e.x) * 0.04; e.y += (P.y - e.y) * 0.04; } } },
    ab: ['Golpetazo', 6, 'Agarras al enemigo con la Succionaentes y lo estampas a un lado y a otro (3 × 60 + 30 por fantasma del depósito alrededor).', () => {
      const e = near(P.x, P.y, 1, 230)[0], k = P.ktM || 0; P.ktM = 0; if (!e) return; grab(e, 50, 1); rep(3, 0.2, i => { const a = P.angle + (i % 2 ? 1.4 : -1.4); e.x = P.x + Math.cos(a) * 60; e.y = P.y + Math.sin(a) * 60; hurt(e, 60, { stun: 0.3 }); blast(e.x, e.y, 80, 30 + k * 10, null, '#16a34a', true); }); sfx('slam'); }],
    sec: ['¡Gooigi!', 12, 'Sale Gooigi, tu doble de baba verde, y pelea a tu lado 10 s.', () => pet('gooigi', 1, 10, { bite: 30, seek: 300, r: 16 })],
    ult: ['Mansión de Luigi', 'El Linternazo: un flash que aturde a todos los enemigos de la pantalla 2 s y luego los aspiras con un tornado (60/s 3 s, pull fuerte).', () => {
      say('¡Ma-Mario!', '#86efac', 22); game.flash = 0.5; for (const e of foes(P.x, P.y, 700)) { stun(e, 2); hurt(e, 40); }
      after(0.6, () => zone('vortex', P.x + Math.cos(P.angle) * 90, P.y + Math.sin(P.angle) * 90, 180, 3, { pull: 320, dps: 60, col: '#86efac' })); }],
    abEvo: ['Ventosa', 'Antes del golpetazo, una ventosa atrae a los de alrededor.', () => { for (const e of foes(P.x, P.y, 260)) if (!big(e)) { e.x += (P.x - e.x) * 0.5; e.y += (P.y - e.y) * 0.5; } }],
    ultEvo: ['Polterpup', 'Te acompaña Polterpup, que muerde (8 s).', () => pet('dogw', 1, 8, { bite: 28, c: '#86efac' })],
    perks: [['lu1', 'Hermano verde', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lu2', 'Miedo', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['lu3', 'Profesor Fesor', 'El depósito se llena el doble.', 1, () => { P.ktGain = 2; }], ['lu4', 'Bigote', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Año de Luigi', 'La aspiradora arrastra el doble y hace un 30 % más.', () => { P.wDmg *= 1.3; }],
    onKill() { gain(1, 10); },
    anims: ['slam', 'call', 'force'] });

  def({ id: 'bowser', name: 'Bowser', role: 'tanque', rare: 'legendario', color: '#f97316', body: '#15803d', hp: 210, speed: 220, melee: true, reach: 88, dmg: 22, rate: 2, weapon: 'Garras y fuego',
    desc: 'Pasiva «Rey de los Koopa»: el caparazón con pinchos te protege por detrás (−40 % de daño cuando te pegan por la espalda) y los zarpazos queman.',
    atk: { t: 'melee', c: '#f97316', look: 'fire', arc: 1.4, combo: 3, fx: { burn: 10, bt: 2 } },
    ab: ['Bomba de Bowser', 7, 'Saltas y caes de culo con el caparazón (140 en área, aturde).', () => { blink(260, '#f97316'); after(0.15, () => { blast(P.x, P.y, 170, 140, { stun: 0.8, kb: 40 }, '#f97316'); game.shake = Math.max(game.shake, 10); }); sfx('slam'); }],
    sec: ['Aliento de fuego', 9, 'Un chorro de fuego delante durante 2 s (60/s y quema).', () => { zone('beam', P.x, P.y, 50, 2, { follow: true, follow2: true, a: P.angle, len: 260, beamDps: 60, col: '#f97316' }); sfx('flame'); }],
    ult: ['Bowser Furia', 'Te conviertes en el kaiju de Bowser\'s Fury 10 s: enorme, −40 % de daño, cada paso hace temblar el suelo (50 alrededor) y escupes bolas de fuego gigantes.', () => {
      P.nvFury = 10; form('furia', 10, { dmg: true, aura: ['flame', '#f97316'] }); P.armor += 0.4; say('¡GRAAAAH!', '#f97316', 28); sfx('roar');
      rep(10, 1, () => { blast(P.x, P.y, 160, 50, { kb: 30 }, '#f97316', true); shot(P.angle, { f: 'fire', d: 90, c: '#f97316', r: 16, sp: 520, boom: 120, bd: 60 }); }); after(10, () => { P.armor -= 0.4; }); }],
    abEvo: ['Bowsy', 'Caes con 6 bolas de fuego alrededor (30).', () => after(0.2, () => ringShots(6, { f: 'fire', d: 30, c: '#f97316', r: 8, sp: 500 }))],
    ultEvo: ['Gatófero', 'La furia te cura 6 por segundo.', () => { P.bwH = 10; }],
    perks: [['bw5', 'Caparazón', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['bw6', 'Peach', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['bw7', 'Fuego', 'Quemas el doble.', 1, () => { P.wDmg *= 1.08; }], ['bw8', 'Bowser Jr.', 'La bomba se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Rey Koopa', 'Siempre tienes −20 % de daño recibido.', () => { P.armor += 0.2; }],
    tick(dt) { if (P.nvFury > 0) P.nvFury -= dt; if (P.bwH > 0) { P.bwH -= dt; heal(6 * dt); } },
    onHurt(d) { const e = near(P.x, P.y, 1, 120)[0]; if (e) { const a = Math.atan2(e.y - P.y, e.x - P.x), df = Math.abs(((a - P.angle + Math.PI * 3) % TAU) - Math.PI); if (df > 2) heal(d * 0.4); } },
    anims: ['slam', 'cast', 'roar'] });

  def({ id: 'dk', name: 'Donkey Kong', role: 'tanque', rare: 'epico', color: '#dc2626', body: '#7c4a2d', hp: 195, speed: 245, melee: true, reach: 84, dmg: 21, rate: 2.2, weapon: 'Puños',
    desc: 'Pasiva «Puñetazo gigante»: el brazo da vueltas solo mientras peleas (barra de carga). La habilidad lo suelta: con la carga llena es un puñetazo brutal. Los enemigos sueltan plátanos que curan.',
    meter: { max: 10, c: '#facc15', name: 'Vueltas', regen: 1 },
    atk: { t: 'melee', c: '#facc15', look: 'punch', arc: 1.2, combo: 3 },
    ab: ['Puñetazo gigante', 5, 'Sueltas el brazo cargado: 50 + 25 por vuelta. Con 10 vueltas sale una onda en línea.', () => { const k = Math.floor(P.ktM || 0); P.ktM = 0; cone(130, 1, 50 + k * 25, { kb: 40 + k * 8, stun: k >= 10 ? 1 : 0.3 }); if (k >= 10) { beam(P.angle, 380, 40, 120, { kb: 80 }, '#facc15', 0.4); say('¡PUÑETAZO GIGANTE!', '#facc15'); game.shake = 14; } sfx('punch'); }],
    sec: ['Barril', 8, 'Lanzas un barril que rueda y revienta (90).', () => shot(P.angle, { f: 'barrel', d: 90, c: '#7c4a2d', sp: 500, r: 12, pierce: 4, boom: 90, bd: 40 })],
    ult: ['Palmadas al suelo', 'Golpeas el suelo con las dos manos como en el rap de DK: 8 palmadas seguidas (70 en área cada una, levantan a los enemigos).', () => {
      say('¡DK! ¡Donkey Kong!', '#facc15', 22); rep(8, 0.3, () => { blast(P.x, P.y, 200, 70, { stun: 0.4 }, '#a16207'); game.shake = Math.max(game.shake, 8); }); }],
    abEvo: ['Diddy Kong', 'Diddy dispara cacahuetes al acabar (6 × 20).', () => after(0.2, () => fan(6, 0.8, { f: 'rock', d: 20, c: '#a16207', r: 5, sp: 800 }))],
    ultEvo: ['Racimo dorado', 'Al acabar te curas 50.', () => after(2.4, () => heal(50))],
    perks: [['dk1', 'Corbata', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['dk2', 'Gorila', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['dk3', 'Plátanos', 'Los plátanos curan el doble.', 1, () => { P.dkBan = 2; }], ['dk4', 'Molinillo', 'El brazo carga el doble de rápido.', 1, () => { P.ktGain = 2; }]],
    leg: ['Rey de la jungla', 'Con 10 vueltas, cada puñetazo normal también suelta la onda.', () => { P.dkLeg = true; }],
    onKill() { if (Math.random() < 0.25) heal(10 * (P.dkBan || 1)); },
    tick() { if (P.dkLeg && has(10) && P.fireCd > 0.38 / P.rateMult) beam(P.angle, 260, 30, 40, { kb: 30 }, '#facc15', 0.2); },
    anims: ['punch', 'throw', 'slam'] });

  // ================================================ Pokémon
  def({ id: 'pikachu', name: 'Pikachu', role: 'dano', rare: 'legendario', color: '#facc15', body: '#facc15', hp: 95, speed: 285, dmg: 12, rate: 3.6, weapon: 'Impactrueno',
    desc: 'Pasiva «Electricidad estática»: el 30 % de los que te tocan o golpeas se quedan paralizados 0,8 s. Las mejillas se cargan al pelear.',
    meter: { max: 100, c: '#facc15', name: 'Mejillas' },
    atk: { t: 'shot', o: { f: 'bolt', c: '#facc15', sp: 1200, r: 5, chain: 1, z: (b, e) => { gain(3); if (Math.random() < 0.3) { stun(e, 0.8); pop(e.x, e.y, '⚡', '#facc15'); } } }, snd: 'zap' },
    ab: ['Rayo', 7, '«¡Pika… CHUUU!» Cae un rayo del cielo sobre el enemigo más fuerte y salta a los de al lado (130 y 60).', () => { const e = strong(P.x, P.y, 1, 500)[0]; if (!e) return; KT.bolt(e.x, e.y); hurt(e, 130, { stun: 0.8 }); for (const f of near(e.x, e.y, 3, 180).slice(1)) hurt(f, 60, { stun: 0.4 }); say('¡Pika-CHUUU!', '#facc15'); }],
    sec: ['Ataque rápido', 6, 'Zigzag rapidísimo: dos acelerones seguidos atravesando enemigos (50 cada uno).', () => { dash(200, 50, { stun: 0.2 }, '#facc15', 30); after(0.15, () => { P.angle += 0.6; dash(200, 50, null, '#facc15', 30); }); }],
    ult: ['Gigavoltio destructor', 'El movimiento Z: juntas toda la electricidad en una bola gigante y la lanzas (360 en 200). Con las mejillas llenas, el doble de grande.', () => {
      const m = has(100) ? 1.5 : 1; P.ktM = 0; say('¡Gigavoltio destructor!', '#facc15', 22);
      after(0.6, () => shot(P.angle, { f: 'orb', d: 60, c: '#facc15', r: 20 * m, sp: 520, z: (b, e) => { blast(e.x, e.y, 200 * m, 360, { stun: 1 }, '#facc15'); game.shake = 16; } })); }],
    abEvo: ['Trueno', 'El rayo cae tres veces.', () => rep(2, 0.25, () => { const e = strong(P.x, P.y, 1, 500)[0]; if (e) { KT.bolt(e.x, e.y); hurt(e, 60); } })],
    ultEvo: ['Placaje eléctrico', 'Vas detrás de la bola (60 a todos en tu camino).', () => after(0.7, () => dash(320, 60, null, '#facc15', 40))],
    perks: [['pk1', 'Ash', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['pk2', 'Baya Aranja', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }],
      ['pk3', 'Bola luminosa', 'Los rayos saltan a uno más.', 1, () => { P.extraProj += 1; }], ['pk4', 'Cola de rayo', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }]],
    leg: ['Pikachu con gorra', 'La parálisis llega al 50 %.', () => { P.wDmg *= 1.15; }],
    onHurt() { const e = near(P.x, P.y, 1, 70)[0]; if (e && Math.random() < 0.3) stun(e, 0.8); },
    anims: ['castp', 'lunge', 'charge'] });

  def({ id: 'lucario', name: 'Lucario', role: 'dano', rare: 'epico', color: '#3b82f6', body: '#1e3a8a', hp: 125, speed: 260, melee: true, reach: 82, dmg: 16, rate: 3, weapon: 'Aura',
    desc: 'Pasiva «Aura»: cuanta menos vida te queda, más fuerte es tu aura (hasta +70 % de daño), como en Smash.',
    atk: { t: 'melee', c: '#60a5fa', look: 'punch', arc: 1.3, combo: 3, on: (h, fin) => { if (fin) shot(P.angle, { f: 'orb', d: 25, c: '#3b82f6', r: 7, sp: 800 }); } },
    ab: ['Esfera aural', 6, 'Juntas las patas y lanzas la esfera azul de aura (110; más con poca vida).', () => { shot(P.angle, { f: 'orb', d: 110, c: '#3b82f6', c2: '#bfdbfe', r: 14, sp: 700, pierce: 3, boom: 80, bd: 40 }); sfx('magic'); }],
    sec: ['Contraataque', 8, 'Detección: te quedas en guardia 1 s; si te atacan, devuelves el golpe (150 alrededor).', () => { guard(1); P.lcCt = 1; after(1, () => { P.lcCt = 0; }); }],
    ult: ['Megaevolución', 'Mega Lucario 10 s: aura enorme (+50 % de daño) y al final disparas la Tormenta aural, un rayo gigante (320 en línea).', () => {
      P.nvMega = 10; P.nvFury = 10; form('mega', 10, { dmg: true, aura: ['flame', '#3b82f6'] }); say('¡Megaevolución!', '#93c5fd', 24);
      after(10, () => { beam(P.angle, 800, 40, 320, { kb: 40 }, '#3b82f6', 0.8); game.shake = 14; }); }],
    abEvo: ['Esfera cargada', 'La esfera sale en tres.', () => { for (const da of [-0.3, 0.3]) shot(P.angle + da, { f: 'orb', d: 60, c: '#3b82f6', r: 10, sp: 700 }); }],
    ultEvo: ['Puño drenaje', 'Durante la mega, robas un 10 % del daño como vida.', () => { P.lifesteal += 0.1; after(10, () => { P.lifesteal -= 0.1; }); }],
    perks: [['lc1', 'Aura fuerte', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lc2', 'Riolu', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['lc3', 'Tipo acero', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['lc4', 'Ki', 'La esfera se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Guardián del aura', 'El aura llega a +110 %.', () => { P.lcAu = 1.1; }],
    tick(dt) { if (P.nvMega > 0) { P.nvMega -= dt; P.nvFury -= dt; } const m = 1 + (P.lcAu || 0.7) * (1 - hpf()); P.wDmg *= m / (P._lcM || 1); P._lcM = m; },
    onHurt(d) { if (P.lcCt) { P.lcCt = 0; blast(P.x, P.y, 140, 150, { kb: 60 }, '#3b82f6'); pop(P.x, P.y, '¡Contraataque!', '#93c5fd'); } },
    anims: ['castp', 'force', 'power'] });

  def({ id: 'mewtwo', name: 'Mewtwo', role: 'dano', rare: 'legendario', color: '#a855f7', body: '#d8b4fe', hp: 120, speed: 250, dmg: 15, rate: 2.6, weapon: 'Bola sombra',
    desc: 'Pasiva «Psíquico»: flotas y las balas enemigas que te rozan se desvían con telequinesis (20 %).',
    atk: { t: 'shot', o: { f: 'orb', c: '#7e22ce', c2: '#111', sp: 760, r: 8, homing: 2 }, snd: 'magic' },
    ab: ['Confusión', 7, 'Telequinesis en área: levantas a los enemigos y se golpean entre ellos (70 y quedan confusos 1,5 s).', () => { const p = aimAt(260); for (const e of foes(p.x, p.y, 140)) { hurt(e, 70, { stun: 1.5 }); e.x += rand(-30, 30); e.y += rand(-30, 30); } zone('mark', p.x, p.y, 160, 0.5, { col: '#a855f7' }); }],
    sec: ['Teletransporte', 7, 'Desapareces y apareces donde apuntas.', () => { blink(380, '#a855f7'); guard(0.3); }],
    ult: ['Psicoataque', 'Concentras todo tu poder: una ola psíquica gigante en cono (350) que atraviesa las defensas y anula a todos 1,5 s.', () => {
      say('Psicoataque', '#d8b4fe', 24); after(0.5, () => { cone(500, 1, 350, { stun: 1.5, kb: 60 }); zone('beam', P.x, P.y, 160, 0.6, { a: P.angle, len: 500, col: '#a855f7' }); game.shake = 14; }); }],
    abEvo: ['Bola sombra cargada', 'Tras la confusión, una bola sombra grande cae en el centro (120).', () => { const p = aimAt(260); after(0.5, () => blast(p.x, p.y, 130, 120, null, '#7e22ce')); }],
    ultEvo: ['Mega Mewtwo Y', 'Antes del ataque lanzas 8 bolas sombra alrededor (40).', () => ringShots(8, { f: 'orb', d: 40, c: '#7e22ce', r: 8, sp: 600, homing: 3 })],
    perks: [['mw1', 'Clon', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mw2', 'Mente', 'Desvías el 35 % de las balas.', 1, () => { P.mwDv = 0.35; }],
      ['mw3', 'Isla Nueva', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['mw4', 'Poder', 'La confusión se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['El Pokémon definitivo', 'Las bolas sombra atraviesan y estallan.', () => { P.pierce += 2; P.wDmg *= 1.1; }],
    onHurt(d) { if (Math.random() < (P.mwDv || 0.2)) { heal(d); pop(P.x, P.y, 'Desviado', '#d8b4fe'); } },
    anims: ['force', 'vanish', 'power'] });

  // ================================================ Sonic
  def({ id: 'knuckles', name: 'Knuckles', role: 'tanque', rare: 'epico', color: '#dc2626', body: '#dc2626', hp: 170, speed: 260, melee: true, reach: 76, dmg: 20, rate: 2.6, weapon: 'Puños con pinchos',
    desc: 'Pasiva «Yo no me río, golpeo»: cada 5 puñetazos seguidos el siguiente es un Megapuño que rompe el suelo. Guardián de la Esmeralda Maestra.',
    atk: { t: 'melee', c: '#fca5a5', look: 'punch', arc: 1.1, combo: 5, finMul: 3, on: (h, fin) => { if (fin) { blast(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 90, 40, { kb: 40 }, '#dc2626'); pop(P.x, P.y, '¡Megapuño!', '#fca5a5'); } } },
    ab: ['Excavar', 7, 'Te metes bajo tierra 1 s (nadie te toca) y sales debajo del enemigo con un uppercut (140).', () => { const p = aimAt(300); guard(1); P.stealth = Math.max(P.stealth || 0, 0.9); after(0.9, () => { P.x = p.x; P.y = p.y; blast(P.x, P.y, 120, 140, { stun: 0.8, kb: 40 }, '#a16207'); }); }],
    sec: ['Planeo', 7, 'Planeas con los brazos abiertos atravesando a todos (60).', () => dash(280, 60, { kb: 30 }, '#dc2626', 30)],
    ult: ['Esmeralda Maestra', 'Clavas la Esmeralda Maestra en el suelo 8 s: cura 10/s a los aliados de cerca y lanza rayos verdes a los enemigos (60 cada 0,5 s).', () => {
      say('¡La Esmeralda Maestra!', '#4ade80', 22); const x = P.x, y = P.y; zone('field', x, y, 200, 8, { heal: 10, col: '#22c55e', sym: '◆' });
      rep(16, 0.5, () => { const e = near(x, y, 1, 260)[0]; if (e) { hurt(e, 60, { stun: 0.2 }); bolts.push({ pts: [{ x, y }, { x: e.x, y: e.y }], t: 0, life: 0.15 }); } }); }],
    abEvo: ['Taladro de garras', 'Al salir, 6 piedras salen volando (30).', () => after(0.95, () => ringShots(6, { f: 'rock', d: 30, c: '#a16207', r: 6, sp: 600 }))],
    ultEvo: ['Súper Knuckles', 'Durante la esmeralda, +30 % de daño.', () => buff(8, true)],
    perks: [['kn1', 'Equidna', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }], ['kn2', 'Pinchos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['kn3', 'Isla Ángel', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }], ['kn4', 'Combo', 'El Megapuño sale cada 4 golpes.', 1, () => { P.wDmg *= 1.08; }]],
    leg: ['Guardián', 'La Esmeralda cura 20/s.', () => { P.knLeg = true; }],
    anims: ['vanish', 'lunge', 'plant'] });

  def({ id: 'tails', name: 'Tails', role: 'apoyo', rare: 'epico', color: '#fbbf24', body: '#f59e0b', hp: 110, speed: 270, dmg: 10, rate: 4, weapon: 'Cañón de energía',
    desc: 'Pasiva «Dos colas»: vuelas girando las colas; al recibir daño sueltas anillos que te curan a ti y a los aliados que los recogen (10).',
    atk: { t: 'shot', o: { f: 'orb', c: '#fbbf24', sp: 900, r: 5 }, alt: true, snd: 'zap' },
    ab: ['Bomba de energía', 7, 'Lanzas una de tus bombas caseras que rebota y estalla (110).', () => shot(P.angle, { f: 'orb', d: 20, c: '#f97316', sp: 520, r: 10, bounce: 2, life: 1, boom: 120, bd: 110 })],
    sec: ['Ataque de colas', 8, 'Giras las colas como un helicóptero: golpeas alrededor (5 × 25) y subes la velocidad.', () => { zone('vortex', P.x, P.y, 100, 1, { follow: true, pulse: 0.2, pd: 25, col: '#fbbf24' }); buff(2, false, true); }],
    ult: ['El Tornado', 'Llega tu avión, el Tornado: pasa dos veces bombardeando la zona (12 × 60) y deja caer anillos que curan 30 a todos.', () => {
      say('¡Tornado!', '#fbbf24', 22); rain(12, 70, 60, { kb: 30 }, '#f97316', 0.5); cure(30, 500); after(1.5, () => rain(6, 70, 60, null, '#f97316', 0.4)); }],
    abEvo: ['Robot de Tails', 'Un robotito te sigue y dispara 8 s.', () => zone('pet', P.x, P.y, 12, 8, { art: 'pod', orbit: 2, od: 50, shoot: 0.5, sd: 15, sf: 'orb', col: '#fbbf24' })],
    ultEvo: ['Ciclón', 'Después, montas el mecha Ciclón: −30 % de daño 6 s.', () => { P.armor += 0.3; after(6, () => { P.armor -= 0.3; }); }],
    perks: [['tl1', 'Inventor', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tl2', 'Anillos', 'Los anillos curan 18.', 1, () => { P.tlR = 18; }],
      ['tl3', 'Colas rápidas', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['tl4', 'Amigo de Sonic', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Súper Tails', 'Te acompañan 4 Flickies que disparan solos.', () => { P.tlFl = true; }],
    onHurt(d) { if (d > 5 && game.t - (P._tlT || 0) > 1.5) { P._tlT = game.t; cure(P.tlR || 10, 220); pop(P.x, P.y, '◯ ◯ ◯', '#fde047'); } },
    tick(dt) { if (P.tlFl) { P._tlF = (P._tlF || 0) - dt; if (P._tlF <= 0) { P._tlF = 0.8; const e = near(P.x, P.y, 1, 380)[0]; if (e) shot(angTo(e), { f: 'bolt', d: 15, c: '#fde047', sp: 1000, r: 4 }); } } },
    anims: ['throw', 'spin', 'call'] });

  def({ id: 'spyro', name: 'Spyro', role: 'dano', rare: 'epico', color: '#a855f7', body: '#7e22ce', hp: 125, speed: 265, dmg: 9, rate: 8, range: 260, weapon: 'Fuego',
    desc: 'Pasiva «Gemas»: los enemigos sueltan gemas al caer; con 100, Sparx se pone dorado y te protege (bloquea el siguiente golpe cada 5 s).',
    meter: { max: 100, c: '#22c55e', name: 'Gemas' },
    atk: { t: 'shot', o: { f: 'fire', c: '#f97316', sp: 520, r: 8, life: 0.45, pierce: 3, fx: { burn: 6 } }, n: 2, cone: 0.25, snd: 'flame' },
    ab: ['Embestida', 6, 'Bajas los cuernos y embistes atravesando a todos (110, los manda lejos).', () => { dash(300, 110, { kb: 80 }, '#a855f7', 34); sfx('dash'); }],
    sec: ['Sparx', 12, 'Tu libélula Sparx ataca a los enemigos cercanos 8 s.', () => pet('sparx', 1, 8, { bite: 22, bev: 0.3, seek: 360, r: 10 })],
    ult: ['Superaliento', 'Durante 6 s, tu aliento cambia: fuego (quema), hielo (congela) y rayo (salta), 2 s cada uno, el doble de fuerte.', () => {
      say('¡Superaliento!', '#f97316', 22); const L = [['fire', '#f97316', { burn: 20 }], ['ice', '#93c5fd', { freeze: 0.8 }], ['bolt', '#facc15', { stun: 0.4 }]];
      rep(30, 0.2, k => { const l = L[Math.floor(k / 10)]; fan(3, 0.5, { f: l[0], d: 22, c: l[1], sp: 600, r: 9, life: P.evoUlt ? 0.8 : 0.5, pierce: 3, fx: l[2] }); }); }],
    abEvo: ['Planeo', 'Tras la embestida, una llamarada (60 en cono).', () => after(0.3, () => cone(160, 0.8, 60, { burn: 15 }))],
    ultEvo: ['Dragón adulto', 'El superaliento alcanza más lejos.'],
    perks: [['sp1', 'Cuernos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['sp2', 'Gemas', 'Las gemas valen el doble.', 1, () => { P.ktGain = 2; }],
      ['sp3', 'Alas', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['sp4', 'Mundos dragón', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Dragón legendario', 'Sparx bloquea un golpe cada 3 s.', () => { P.spLeg = true; }],
    onKill() { gain(8); },
    onHurt(d) { if (has(100) && game.t - (P._spT || -9) > (P.spLeg ? 3 : 5)) { P._spT = game.t; heal(d); pop(P.x, P.y, '¡Sparx!', '#fde047'); } },
    anims: ['lunge', 'call', 'power'] });

  // Ratchet y Clank: rueda de armas que se cambia con la C
  const RW = ['Groovitron', 'Señor Zurkon', 'Lanzador de agujeros negros'];
  def({ id: 'ratchet', name: 'Ratchet y Clank', role: 'dano', rare: 'epico', color: '#facc15', body: '#78350f', hp: 125, speed: 255, melee: true, reach: 90, dmg: 18, rate: 2.8, weapon: 'OmniLlave',
    desc: 'Pasiva «Tornillos»: los enemigos sueltan tornillos; cada 25 sube de nivel la rueda de armas (+20 % de daño de la habilidad por nivel, hasta 5).',
    meter: { max: 25, c: '#facc15', name: 'Tornillos' },
    bar: () => [(P.ktM || 0) / 25, '#facc15', RW[P.rcW || 0] + ' · nv ' + (1 + (P.rcL || 0))],
    atk: { t: 'melee', c: '#facc15', look: 'heavy', arc: 1.5, combo: 3 },
    ab: ['Usar arma', 8, 'Disparas el arma de la rueda: Groovitron (los enemigos se ponen a bailar 3 s), Señor Zurkon (un robotito que dispara 8 s) o un agujero negro que se los traga (40/s).', () => {
      const w = P.rcW || 0, m = 1 + 0.2 * (P.rcL || 0); const p = aimAt(280);
      if (w === 0) { for (const e of foes(p.x, p.y, 200)) { stun(e, 3); hurt(e, 30 * m); } zone('field', p.x, p.y, 200, 3, { col: '#f472b6', sym: '♪', art: 'disco' }); }
      else if (w === 1) zone('pet', P.x, P.y, 12, 8, { art: 'pod', orbit: 2, od: 60, shoot: 0.4, sd: 20 * m, sf: 'bolt', col: '#60a5fa' });
      else zone('vortex', p.x, p.y, 150, 3, { pull: 260, dps: 40 * m, col: '#1e1b4b' }); say(RW[w], '#fde047'); }],
    sec: ['Cambiar de arma', 1, 'Giras la rueda de armas.', () => { P.rcW = ((P.rcW || 0) + 1) % 3; pop(P.x, P.y, RW[P.rcW], '#fde047'); }],
    ult: ['R.Y.N.O.', 'El Rip Ya a New One: una lluvia de 24 misiles que buscan a los enemigos (40 cada uno) mientras suena la música.', () => {
      say('R.Y.N.O.', '#facc15', 26); rep(24, 0.06, () => shot(P.angle + rand(-0.8, 0.8), { f: 'fire', d: 40, c: '#facc15', sp: 600, r: 6, homing: 6, boom: 50, bd: 15 })); }],
    abEvo: ['Clank', 'Clank te da un impulso: +30 % de velocidad 3 s al usar un arma.', () => buff(3, false, true)],
    ultEvo: ['R.Y.N.O. VII', 'El doble de misiles.', () => rep(24, 0.06, () => shot(P.angle + rand(-0.8, 0.8), { f: 'fire', d: 25, c: '#fde047', sp: 600, r: 5, homing: 6 }))],
    perks: [['rc1', 'Lombax', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rc2', 'Llave lanzada', 'El 3.er golpe lanza la llave (40).', 1, () => { P.rcThrow = true; }],
      ['rc3', 'Tienda de Gadgetron', 'Necesitas 18 tornillos.', 1, () => { P.rcNeed = 18; }], ['rc4', 'Armadura', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Nivel Omega', 'Empiezas con la rueda al nivel 5.', () => { P.rcL = 4; }],
    onKill() { gain(3, 25); if (P.ktM >= (P.rcNeed || 25)) { P.ktM = 0; if ((P.rcL || 0) < 4) { P.rcL = (P.rcL || 0) + 1; say('¡Arma mejorada!', '#fde047'); } } },
    anims: ['throw', null, 'power'] });

  // ================================================ Otros
  def({ id: 'jefemaestro', name: 'Jefe Maestro', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#4d7c0f', hp: 180, speed: 240, dmg: 9, rate: 8, range: 600, weapon: 'Fusil de asalto',
    desc: 'Pasiva «Escudo de energía»: tienes un escudo de 60 que se recarga solo si no te dan durante 3 s (el pitido de Halo).',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', sp: 1300, r: 3 }, spread: 0.06, snd: 'rifle' },
    ab: ['Granada de plasma', 6, 'Una granada azul que se pega al enemigo y estalla 1 s después (150 en 120).', () => shot(P.angle, { f: 'orb', d: 10, c: '#38bdf8', sp: 700, r: 8, z: (b, e) => zone('mark', e.x, e.y, 120, 1.05, { boomAt: 1, boomR: 120, boomD: 150, col: '#38bdf8' }) })],
    sec: ['Martillo gravitatorio', 9, 'Un martillazo que levanta a todos alrededor (130, empuja mucho).', () => { blast(P.x, P.y, 160, 130, { kb: 100, stun: 0.5 }, '#a855f7'); sfx('slam'); }],
    ult: ['Láser spartan', 'Cargas el láser spartan 1 s y disparas un rayo rojo que lo atraviesa todo (420).', () => {
      say('Termina la pelea.', '#fde68a', 20); P.nvSpartan = 2; zone('beam', P.x, P.y, 6, 1, { a: P.angle, len: 900, col: '#ef4444' });
      after(1, () => { beam(P.angle, 900, 20, 420, { kb: 30 }, '#ef4444', 0.6); game.shake = 14; sfx('beam'); }); }],
    abEvo: ['Dos granadas', 'Lanzas otra granada de fragmentación (80).', () => shot(P.angle + 0.2, { f: 'orb', d: 10, c: '#4d7c0f', sp: 600, r: 7, bounce: 1, boom: 110, bd: 80 })],
    ultEvo: ['Cortana', 'Cortana recarga tu escudo al momento.', () => shieldUp(60, P.jmMax || 60)],
    perks: [['jm1', 'Spartan-117', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jm2', 'Mjolnir', 'El escudo sube a 100.', 1, () => { P.jmMax = 100; }],
      ['jm3', 'Recarga rápida', 'El escudo vuelve a los 2 s.', 1, () => { P.jmFast = true; }], ['jm4', 'Armadura', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }]],
    leg: ['Necesitaré un arma', 'Con el escudo lleno, +25 % de daño.', () => { P.jmLeg = true; }],
    onHurt() { P._jmT = game.t; },
    tick(dt) { if (P.nvSpartan > 0) P.nvSpartan -= dt; if (game.t - (P._jmT || -9) > (P.jmFast ? 2 : 3)) { const mx = P.jmMax || 60; if ((P.extraHp || 0) < mx) { if ((P.extraHp || 0) < 1) pop(P.x, P.y, '▮▮▮', '#38bdf8'); shieldUp(40 * dt, mx); } }
      const full = !!(P.jmLeg && (P.extraHp || 0) >= (P.jmMax || 60) - 1); if (full !== !!P._jmF) { P.wDmg *= full ? 1.25 : 1 / 1.25; P._jmF = full; } },
    anims: ['throw', 'slam', 'charge'] });

  def({ id: 'lara', name: 'Lara Croft', role: 'dano', rare: 'epico', color: '#78350f', body: '#0f766e', hp: 110, speed: 265, dmg: 8, rate: 7, range: 520, weapon: 'Pistolas dobles',
    desc: 'Pasiva «Instinto de superviviente»: los enemigos con poca vida brillan (marcados) y reciben un 25 % más. Disparas con las dos pistolas.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', sp: 1300, r: 3, z: (b, e) => { if (e.hp < e.maxHp * 0.4) e.nvWeak = game.t + 2; } }, alt: true, snd: 'rifle' },
    ab: ['Flecha de fuego', 7, 'Sacas el arco y disparas una flecha en llamas que estalla (130 y quema).', () => shot(P.angle, { f: 'arrow', d: 40, c: '#f97316', sp: 1100, r: 6, boom: 100, bd: 90, fx: { burn: 20, bt: 3 } })],
    sec: ['Piolet', 7, 'Lanzas la cuerda con el piolet y te balanceas hacia donde apuntas.', () => { blink(340, '#78350f'); guard(0.4); }],
    ult: ['Tumba saqueada', 'Activas la trampa de una tumba antigua: rocas que caen y una bola gigante que rueda hacia delante (300 en línea; 12 rocas de 50).', () => {
      say('Aquí hay trampa…', '#fde68a', 20); rain(12, 70, 50, { stun: 0.5 }, '#78350f', 0.5); const a = P.angle; shot(a, { f: 'rock', d: 300, c: '#78350f', sp: 380, r: 30, pierce: 99, life: 2.2 }); }],
    abEvo: ['Flecha dividida', 'La flecha se parte en 3 al estallar.', () => fan(3, 0.4, { f: 'arrow', d: 30, c: '#f97316', sp: 1000, r: 5, fx: { burn: 10 } })],
    ultEvo: ['Raider', 'Después, 6 s de cadencia doble.', () => buff(6, false, false, true)],
    perks: [['la1', 'Arqueóloga', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['la2', 'Acróbata', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['la3', 'Supervivencia', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }], ['la4', 'Pistolas', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Tomb Raider', 'Marcas a los enemigos por debajo del 60 %.', () => { P.wDmg *= 1.15; }], anims: ['throw', 'vanish', 'call'] });

  def({ id: 'geralt', name: 'Geralt de Rivia', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#1f2937', hp: 140, speed: 250, melee: true, reach: 96, dmg: 18, rate: 2.6, weapon: 'Espadas de acero y plata',
    desc: 'Pasiva «Brujo»: la espada de plata (contra monstruos, jefes y mobs grandes: +40 %) se cambia sola por la de acero contra los normales. La habilidad lanza la Señal elegida (cambia cada vez: Igni, Aard, Quen, Yrden, Axii).',
    bar: () => [1, '#e5e7eb', 'Señal: ' + ['Igni', 'Aard', 'Quen', 'Yrden', 'Axii'][P.gtS || 0]],
    atk: { t: 'melee', c: '#e5e7eb', look: 'cut', arc: 1.5, combo: 3, on: h => { let s = 0; for (const e of h) if (big(e)) { s = 1; hurt(e, P.c.dmg * 0.4); } P.nvSilver = s ? 1 : 0; } },
    ab: ['Señal', 5, 'Igni: cono de fuego (90). Aard: onda que tumba (60). Quen: escudo de 60. Yrden: trampa mágica que frena (5 s). Axii: confunde al más fuerte 3 s.', () => {
      const s = P.gtS || 0, m = P.evoAb ? 1.5 : 1; P.gtS = (s + 1) % 5; say(['Igni', 'Aard', 'Quen', 'Yrden', 'Axii'][s], '#fde68a');
      if (s === 0) cone(200, 0.8, 90 * m, { burn: 25, bt: 3 }); else if (s === 1) cone(240, 1, 60 * m, { kb: 120, stun: 0.6 }); else if (s === 2) shieldUp(60 * m, 60 * m);
      else if (s === 3) zone('field', P.x, P.y, 150, 5, { slow: 0.7, dps: 15, col: '#a855f7', sym: '✶' }); else { const e = strong(P.x, P.y, 1, 400)[0]; if (e) { stun(e, 3); hurt(e, 50); } } sfx('magic'); }],
    sec: ['Esquiva y contraataque', 6, 'Ruedas a un lado y contraatacas con un tajo giratorio (90).', () => { blink(180, '#e5e7eb'); after(0.1, () => cone(130, TAU, 90, { kb: 30 })); }],
    ult: ['Danza del brujo', 'Te bebes una decocción y bailas entre los enemigos: 10 tajos con las dos espadas a los más cercanos (70 cada uno) y una Igni final (150).', () => {
      say('Vientos aullando.', '#e5e7eb', 22); near(P.x, P.y, 10, 500).forEach((e, i) => after(i * 0.14, () => { if (!e.dead) { hop(e); hurt(e, 70, { kb: 20 }); } })); after(1.5, () => cone(260, TAU, 150, { burn: 25 })); }],
    abEvo: ['Señal potenciada', 'Las Señales hacen un 50 % más (y Quen da 90).'],
    ultEvo: ['Lobo Blanco', 'Te curas 40 al acabar.', () => after(1.5, () => heal(40))],
    perks: [['gt1', 'Escuela del Lobo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gt2', 'Aceite contra monstruos', 'La plata hace +70 %.', 1, () => { P.wDmg *= 1.1; }],
      ['gt3', 'Mutaciones', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['gt4', 'Sardinilla', 'Las Señales se recargan un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Ciri', 'Al usar la Señal, te teletransportas a tu lado una sombra de Ciri que corta (60).', () => { P.gtCiri = true; }],
    tick() { if (P.gtCiri && P._gtS !== P.gtS) { P._gtS = P.gtS; const e = near(P.x, P.y, 1, 300)[0]; if (e) hurt(e, 60); } },
    anims: ['cast', 'vanish', 'power'] });

  // Dante: el medidor de estilo (D → SSS) sube variando los ataques y baja si te pegan
  const RK = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'];
  def({ id: 'dante', name: 'Dante', role: 'dano', rare: 'legendario', color: '#dc2626', body: '#b91c1c', hp: 135, speed: 265, melee: true, reach: 100, dmg: 17, rate: 3, weapon: 'Rebellion, Ebony e Ivory',
    desc: 'Pasiva «Estilo»: variar los ataques sube el rango de estilo (D, C, B, A, S, SS, SSS): +6 % de daño por rango. Recibir daño lo baja.',
    meter: { max: 700, c: '#dc2626', name: 'Estilo', regen: -10 },
    bar: () => [((P.ktM || 0) % 100) / 100, '#dc2626', 'Estilo ' + RK[Math.min(6, Math.floor((P.ktM || 0) / 100))]],
    atk: { t: 'melee', c: '#fca5a5', look: 'cut', arc: 1.6, combo: 4, on: h => { if (h.length) gain(P._dnL === 'a' ? 6 : 25, 700); P._dnL = 'a'; } },
    ab: ['Stinger', 5, 'Te lanzas con la espada por delante como una lanza (120).', () => { dash(300, 120, { kb: 60 }, '#dc2626', 30); gain(P._dnL === 'b' ? 20 : 60, 700); P._dnL = 'b'; sfx('sword'); }],
    sec: ['Ebony e Ivory', 6, 'Rain Storm: giras en el aire disparando las dos pistolas hacia todos lados (16 × 18).', () => { rep(8, 0.07, k => ringShots(2, { f: 'bullet', d: 18, c: '#fde68a', sp: 1100, r: 3 }, k * 0.4)); gain(P._dnL === 'c' ? 20 : 60, 700); P._dnL = 'c'; }],
    ult: ['Devil Trigger', '«¡Let\'s rock, baby!» 10 s de forma demoníaca: más daño, velocidad y cadencia, te curas 6/s y el estilo no baja.', () => {
      say("LET'S ROCK, BABY!", '#dc2626', 24); form('dt', 10, { dmg: true, spd: true, rate: true, aura: ['flame', '#dc2626'] }); P.ktM = Math.max(P.ktM || 0, 400); }],
    abEvo: ['Million Stab', 'Al acabar el Stinger, 10 estocadas seguidas (15).', () => after(0.25, () => rep(10, 0.04, () => cone(110, 0.6, 15)))],
    ultEvo: ['Sin Devil Trigger', 'El Devil Trigger dura 16 s.', () => { P.ktFT += 6; P.ktFM += 6; }],
    perks: [['dn1', 'Hijo de Sparda', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['dn2', 'Pizza', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }],
      ['dn3', 'Estilista', 'El estilo sube un 50 % más.', 1, () => { P.ktGain = 1.5; }], ['dn4', 'Devil May Cry', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Smokin\' Sexy Style!!', 'En SSS haces +50 % extra.', () => { P.dnLeg = true; }],
    onHurt(d) { if (!inF('dt')) P.ktM = Math.max(0, (P.ktM || 0) - 120); },
    tick(dt) { if (inF('dt')) { heal(6 * dt); gain(10 * dt, 700); } const r = Math.min(6, Math.floor((P.ktM || 0) / 100)); const m = 1 + 0.06 * r + (P.dnLeg && r >= 6 ? 0.5 : 0); P.wDmg *= m / (P._dnM || 1); P._dnM = m;
      if (r !== (P._dnR || 0)) { if (r > (P._dnR || 0)) pop(P.x, P.y - 20, RK[r], '#dc2626', 18); P._dnR = r; } },
    anims: ['lunge', 'spin', 'power'] });

  // Cloud: la barra Límite se llena al recibir y al dar golpes
  def({ id: 'cloud', name: 'Cloud', role: 'dano', rare: 'legendario', color: '#facc15', body: '#4c1d95', hp: 140, speed: 250, melee: true, reach: 110, dmg: 23, rate: 1.9, weapon: 'Espada Mortedarma',
    desc: 'Pasiva «Límite»: la barra Límite se llena al recibir daño y al pegar. Llena, la ulti es Omnislash completo (+50 %) y la habilidad sale potenciada.',
    atk: { t: 'melee', c: '#93c5fd', look: 'heavy', arc: 1.5, combo: 3, on: h => { P.nvLimit = Math.min(100, (P.nvLimit || 0) + h.length * 2); } },
    bar: () => [(P.nvLimit || 0) / 100, (P.nvLimit || 0) >= 100 ? '#38bdf8' : '#facc15', 'Límite ' + Math.floor(P.nvLimit || 0)],
    ab: ['Tajo cruzado', 6, 'Tres tajos que dibujan el símbolo 凶 (3 × 60). Con el Límite lleno, el doble.', () => { const m = (P.nvLimit || 0) >= 100 ? 2 : 1; rep(3, 0.12, k => cone(140, 1, 60 * m, { kb: 20, stun: 0.2 }, P.angle + (k - 1) * 0.5)); pop(P.x, P.y, '凶', '#facc15', 22); sfx('sword'); }],
    sec: ['Braver', 8, 'Saltas y caes con la espada (140 en área).', () => { const p = aimAt(220); blink(220, '#facc15'); after(0.15, () => blast(P.x, P.y, 120, 140, { kb: 40, stun: 0.6 }, '#93c5fd')); }],
    ult: ['Omnislash', 'Te lanzas de enemigo en enemigo con 15 tajos (50 cada uno) y un último golpe desde el aire (200). Con el Límite lleno, +50 % y se gasta.', () => {
      const m = (P.nvLimit || 0) >= 100 ? 1.5 : 1; if (m > 1) P.nvLimit = 0; say(m > 1 ? 'Omnislash ver. 5' : 'Omnislash', '#93c5fd', 24);
      rep(15, 0.1, () => { const e = near(P.x, P.y, 3, 400)[Math.floor(Math.random() * 3)]; if (e) { hop(e); hurt(e, 50 * m, { stun: 0.3 }); } });
      after(1.6, () => { blast(P.x, P.y, 180, 200 * m, { kb: 60 }, '#38bdf8'); game.shake = 16; }); }],
    abEvo: ['Golpe climhazzard', 'Tras el tajo, una estocada que levanta (80).', () => after(0.4, () => lineHit(P.x, P.y, P.angle, 200, 40, 80, { stun: 0.6 }))],
    ultEvo: ['SOLDADO de primera', 'El Omnislash llena el Límite a la mitad.', () => after(1.7, () => { P.nvLimit = Math.max(P.nvLimit || 0, 50); })],
    perks: [['cl1', 'Materia', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['cl2', 'Mako', 'El Límite se llena el doble.', 1, () => { P.clG = 2; }],
      ['cl3', 'Mercenario', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['cl4', 'Tifa', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }]],
    leg: ['Recuerdos de Zack', 'El Límite empieza lleno al empezar cada oleada.', () => { P.nvLimit = 100; }],
    onHurt(d) { P.nvLimit = Math.min(100, (P.nvLimit || 0) + d * 1.5 * (P.clG || 1)); },
    anims: ['lunge', 'vanish', 'power'] });

  def({ id: 'sefirot', name: 'Sefirot', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#111827', hp: 135, speed: 255, melee: true, reach: 140, dmg: 19, rate: 2.2, weapon: 'Masamune',
    desc: 'Pasiva «Ala única»: con menos de la mitad de vida te sale el ala negra: +30 % de velocidad y la Masamune corta en ondas. «Nunca seré un recuerdo.»',
    atk: { t: 'melee', c: '#e5e7eb', look: 'cut', arc: 1, reach: 140, combo: 3, on: () => { if (hpf() < 0.5) shot(P.angle, { f: 'blade', d: 15, c: '#e5e7eb', r: 8, sp: 800, pierce: 5, life: 0.4 }); } },
    ab: ['Octacorte', 7, 'Ocho tajos a la velocidad del rayo en todas direcciones (8 × 30).', () => { rep(8, 0.05, k => cone(160, 0.9, 30, null, P.angle + k * TAU / 8)); pop(P.x, P.y, '八刀一閃', '#e5e7eb', 18); sfx('sword'); }],
    sec: ['Llamarada sombría', 10, 'Lanzas 5 bolas de fuego oscuro que persiguen (40 cada una).', () => fan(5, 1, { f: 'orb', d: 40, c: '#111827', c2: '#a855f7', r: 8, sp: 500, homing: 4 })],
    ult: ['Supernova', 'Desde el espacio llega una explosión que arrasa la zona (180 a todos los de la pantalla) y deja a todos en llamas y ralentizados.', () => {
      say('Supernova', '#e5e7eb', 26); game.flash = 0.4; zone('field', P.x, P.y, 700, 2, { follow: true, col: '#7f1d1d' });
      after(1.5, () => { for (const e of foes(P.x, P.y, 700)) hurt(e, 180, { burn: 25, bt: 4, slow: 0.5 }); game.shake = 20; game.flash = 0.6; sfx('nuke'); }); }],
    abEvo: ['Ala negra', 'El octacorte suelta plumas negras alrededor (8 × 20).', () => ringShots(8, { f: 'leaf', d: 20, c: '#111827', r: 5, sp: 600 })],
    ultEvo: ['Meteorito', 'Además cae el Meteorito sobre el más fuerte (300).', () => after(1.6, () => { const e = strong(P.x, P.y, 1, 700)[0]; if (e) blast(e.x, e.y, 150, 300, null, '#f97316'); })],
    perks: [['sf1', 'SOLDADO', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['sf2', 'Masamune', '+12 % de alcance.', 2, () => { P.reachMult *= 1.12; }],
      ['sf3', 'Células de Jenova', 'Regeneras 1,5 por segundo.', 2, () => { P.regen += 1.5; }], ['sf4', 'Genio', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Safer Sefirot', 'El ala está siempre.', () => { P.sfLeg = true; }],
    tick() { const w = P.sfLeg || hpf() < 0.5; if (w !== !!P._sfW) { P.speed *= w ? 1.3 : 1 / 1.3; P._sfW = w; if (w) say('Nunca seré un recuerdo.', '#e5e7eb'); } },
    anims: ['spin', 'cast', 'power'] });

  def({ id: 'chunli', name: 'Chun-Li', role: 'dano', rare: 'epico', color: '#1d4ed8', body: '#1d4ed8', hp: 120, speed: 275, melee: true, reach: 76, dmg: 10, rate: 6, weapon: 'Patadas',
    desc: 'Pasiva «Barra de Super»: los golpes llenan la barra de Super (3 niveles). La ulti gasta los 3; la habilidad gasta uno si lo tienes para salir potenciada (EX).',
    meter: { max: 3, c: '#38bdf8', name: 'Super' },
    atk: { t: 'melee', c: '#60a5fa', look: 'kick', arc: 1.2, combo: 5, on: h => gain(h.length * 0.04, 3) },
    ab: ['Hyakuretsukyaku', 6, 'Las patadas de los cien pies: una lluvia de patadas delante (12 × 15). EX: el doble.', () => { const m = spend(1) ? 2 : 1; rep(12, 0.05, () => cone(110, 1, 15 * m, { kb: 5 })); say(m > 1 ? '百裂脚 EX' : '百裂脚', '#60a5fa'); sfx('kick'); }],
    sec: ['Patada del ave giratoria', 8, 'Giras boca abajo con las piernas abiertas atravesando a todos (80).', () => { dash(300, 80, { kb: 40 }, '#60a5fa', 44); zone('vortex', P.x, P.y, 70, 0.35, { follow: true, col: '#60a5fa' }); }],
    ult: ['Hōyokusen', 'La Super: una patada al primero que lo deja en el aire y una serie de patadas hasta el cielo (14 × 30 y 150 final). Necesita la barra; con 3 niveles, +50 %.', () => {
      const m = has(3) ? 1.5 : 1; P.ktM = 0; const e = near(P.x, P.y, 1, 300)[0]; say('鳳翼扇', '#60a5fa', 26); if (!e) return; hop(e); stun(e, 2);
      rep(14, 0.08, () => { if (!e.dead) hurt(e, 30 * m); cone(90, 1.2, 8); }); after(1.2, () => { if (!e.dead) hurt(e, 150 * m, { kb: 80 }); game.shake = 12; }); }],
    abEvo: ['Kikōken', 'Al acabar las patadas, lanzas una bola de energía azul (60).', () => after(0.6, () => shot(P.angle, { f: 'orb', d: 60, c: '#60a5fa', r: 12, sp: 700, pierce: 3 }))],
    ultEvo: ['Kikōshō', 'Al terminar, una cúpula de energía azul (120 alrededor).', () => after(1.3, () => blast(P.x, P.y, 160, 120, { kb: 50 }, '#60a5fa'))],
    perks: [['cn1', 'Interpol', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['cn2', 'Piernas de acero', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }],
      ['cn3', 'Moños', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['cn4', 'Combo', 'La barra se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }]],
    leg: ['La mujer más fuerte del mundo', 'Las patadas tienen un 20 % de crítico.', () => { P.critChance += 0.2; }], anims: ['lunge', 'spin', 'power'] });

  def({ id: 'raiden', name: 'Raiden', role: 'dano', rare: 'legendario', color: '#60a5fa', body: '#f8fafc', hp: 125, speed: 255, dmg: 13, rate: 3, weapon: 'Rayos',
    desc: 'Pasiva «Dios del trueno»: los rayos dejan cargas eléctricas en los enemigos (hasta 4). El Torpedo volador y la ulti descargan todas: 30 por carga.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#60a5fa', sp: 1400, r: 5, z: (b, e) => mark(e, 1, 4) }, snd: 'zap' },
    ab: ['Torpedo volador', 6, 'Sales volando en horizontal gritando y estampas a los que pillas (100 + 30 por carga).', () => { say('¡Uoooaaah!', '#93c5fd'); const h = []; dash(320, 100, { kb: 60, stun: 0.6 }, '#60a5fa', 40); for (const e of foes(P.x, P.y, 140)) { const n = unmark(e); if (n) hurt(e, 30 * n); } sfx('zap'); }],
    sec: ['Teletransporte', 6, 'Desapareces en un rayo y apareces donde apuntas, descargando alrededor (60).', () => { blink(400, '#60a5fa'); after(0.05, () => { KT.bolt(P.x, P.y); blast(P.x, P.y, 110, 60, { stun: 0.4 }, '#60a5fa', true); }); }],
    ult: ['Furia de los Dioses Antiguos', 'Te elevas y llamas a la tormenta: 16 rayos caen sobre los enemigos (60 + 30 por carga) y todo el mundo queda paralizado 1 s.', () => {
      say('¡Por la Tierra!', '#93c5fd', 24); for (const e of foes(P.x, P.y, 700)) stun(e, 1);
      rep(16, 0.15, () => { const e = near(P.x, P.y, 6, 700)[Math.floor(Math.random() * 6)]; if (e) { KT.bolt(e.x, e.y); hurt(e, 60 + 30 * unmark(e)); } }); }],
    abEvo: ['Rayo eléctrico', 'El torpedo suelta 4 rayos a los lados (30).', () => after(0.3, () => ringShots(4, { f: 'bolt', d: 30, c: '#93c5fd', r: 5, sp: 1200, chain: 2 }))],
    ultEvo: ['Raiden oscuro', 'Los rayos caen rojos y queman (20/s).', () => after(0.5, () => { for (const e of foes(P.x, P.y, 700)) status(e, { burn: 20, bt: 3, bc: '#ef4444' }); })],
    perks: [['rd1', 'Earthrealm', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rd2', 'Sombrero', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }],
      ['rd3', 'Cargas', 'Cada carga hace 45.', 1, () => { P.wDmg *= 1.1; }], ['rd4', 'Torpedo', 'El torpedo se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Dios ascendido', 'Los rayos saltan a otro enemigo.', () => { P.extraProj += 1; }], anims: ['lunge', 'vanish', 'power'] });

  def({ id: 'ezio', name: 'Ezio', role: 'dano', rare: 'epico', color: '#dc2626', body: '#f8fafc', hp: 115, speed: 270, melee: true, reach: 64, dmg: 22, rate: 2.6, weapon: 'Hoja oculta',
    desc: 'Pasiva «Hoja oculta»: mata al instante a los mobs normales con menos del 30 % de vida. Tras la bomba de humo, el primer golpe es un asesinato (mata por debajo del 70 %).',
    atk: { t: 'melee', c: '#e5e7eb', look: 'cut', arc: 0.9, combo: 3, fx: { exec: 0.3 }, on: h => { if (P._ezA && h[0]) { P._ezA = 0; hurt(h[0], P.c.dmg * 2, { exec: 0.7 }); pop(h[0].x, h[0].y, '¡Asesinado!', '#dc2626'); } } },
    ab: ['Bomba de humo', 9, 'Tiras la bomba: los de alrededor quedan ciegos 2 s, te vuelves invisible y el siguiente golpe asesina.', () => { zone('field', P.x, P.y, 140, 2.5, { col: '#94a3b8' }); for (const e of foes(P.x, P.y, 140)) stun(e, 2); P.stealth = Math.max(P.stealth || 0, 2); P._ezA = 1; sfx('smoke'); }],
    sec: ['Salto de fe', 10, 'Saltas desde lo alto donde apuntas y caes sobre los enemigos con las dos hojas (130).', () => { blink(380, '#f8fafc'); after(0.15, () => blast(P.x, P.y, 100, 130, { exec: 0.3, stun: 0.5 }, '#f8fafc')); }],
    ult: ['La Hermandad', '«Nada es verdad, todo está permitido.» Llamas a 4 asesinos de la Hermandad que caen sobre los más fuertes y pelean a tu lado 10 s.', () => {
      say('Nada es verdad, todo está permitido.', '#f8fafc', 18); for (const e of strong(P.x, P.y, 4, 700)) hurt(e, 90, { exec: 0.3 }); pet('assassin', 4, 10, { bite: 34, seek: 360 }); }],
    abEvo: ['Ballesta', 'Al lanzar el humo disparas 3 dardos venenosos (30).', () => fan(3, 0.5, { f: 'arrow', d: 30, c: '#22c55e', sp: 1000, r: 4, fx: { poison: 10 } })],
    ultEvo: ['Mentor', 'Los asesinos también lanzan bombas de humo.', () => { for (const e of strong(P.x, P.y, 4, 700)) stun(e, 1.5); }],
    perks: [['ez1', 'Auditore', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ez2', 'Doble hoja', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }],
      ['ez3', 'Parkour', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['ez4', 'Florencia', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }]],
    leg: ['Requiescat in pace', 'La hoja oculta mata por debajo del 45 %.', () => { P.wDmg *= 1.15; }], anims: ['vanish', 'lunge', 'call'] });

  def({ id: 'yorha', name: '2B', role: 'dano', rare: 'legendario', color: '#f8fafc', body: '#111827', hp: 120, speed: 265, melee: true, reach: 100, dmg: 16, rate: 3, weapon: 'Espadas y Pod',
    desc: 'Pasiva «Pod 042»: tu Pod flota a tu lado y dispara solo al enemigo más cercano. Esquivar justo cuando te van a dar ralentiza el tiempo.',
    atk: { t: 'melee', c: '#f8fafc', look: 'cut', arc: 1.6, combo: 4 },
    ab: ['Programa del Pod: Láser', 8, 'El Pod dispara un láser enorme en línea (40/s 2 s, sigue a donde apuntas).', () => { zone('beam', P.x, P.y, 16, 2, { follow: true, follow2: true, a: P.angle, len: 520, beamDps: 70, col: '#f8fafc' }); sfx('beam'); }],
    sec: ['Esquiva perfecta', 6, 'Esquivas hacia donde apuntas sin que te toquen y contraatacas (100 alrededor) a cámara lenta.', () => { blink(220, '#f8fafc'); guard(0.6); for (const e of foes(P.x, P.y, 250)) stun(e, 0.8); after(0.1, () => cone(120, TAU, 100, { kb: 30 })); }],
    ult: ['Gloria a la humanidad', 'El Pod usa el programa Gravedad: un agujero que atrae a todos (40/s 3 s) y tú lanzas 8 espadas que caen sobre él (30 cada una).', () => {
      say('Gloria a la humanidad.', '#f8fafc', 20); const p = aimAt(260); zone('vortex', p.x, p.y, 200, 3, { pull: 280, dps: 40, col: '#111827' });
      rep(8, 0.3, () => blast(p.x + rand(-60, 60), p.y + rand(-60, 60), 80, 30, null, '#f8fafc', true)); }],
    abEvo: ['Pod 153', 'Un segundo Pod dispara contigo durante el láser.', () => zone('pet', P.x, P.y, 10, 6, { art: 'pod', orbit: 2, od: 50, shoot: 0.3, sd: 12, sf: 'bullet', col: '#f8fafc' })],
    ultEvo: ['9S', '9S hackea a los atrapados: 3 s sin moverse.', () => { const p = aimAt(260); after(3, () => { for (const e of foes(p.x, p.y, 200)) stun(e, 3); }); }],
    perks: [['yb1', 'YoRHa', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['yb2', 'Pod rápido', 'El Pod dispara el doble de rápido.', 1, () => { P.ybPod = 0.3; }],
      ['yb3', 'Androide', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['yb4', 'Chip de esquiva', 'La esquiva se recarga un 25 % antes.', 1, () => { P.cdMult *= 0.75; }]],
    leg: ['Modo berserker', '+30 % de daño, −15 % de vida máxima.', () => { P.wDmg *= 1.3; P.maxHp = Math.round(P.maxHp * 0.85); P.hp = Math.min(P.hp, P.maxHp); }],
    tick(dt) { P._ybT = (P._ybT || 0) - dt; if (P._ybT <= 0) { P._ybT = P.ybPod || 0.6; const e = near(P.x, P.y, 1, 420)[0]; if (e) shot(angTo(e), { f: 'bullet', d: 6, c: '#f8fafc', sp: 1300, r: 3 }); } },
    anims: ['castp', 'vanish', 'power'] });

  def({ id: 'jett', name: 'Jett', role: 'dano', rare: 'epico', color: '#bae6fd', body: '#1e3a8a', hp: 100, speed: 285, dmg: 22, rate: 2, range: 560, weapon: 'Kunais de viento',
    desc: 'Pasiva «Deriva»: las ráfagas de viento te llevan; cuando saltas o te deslizas, te mueves un 20 % más rápido 2 s.',
    atk: { t: 'shot', o: { f: 'kunai', c: '#bae6fd', sp: 1300, r: 5 }, snd: 'knife' },
    ab: ['Viento de cola', 6, 'Una ráfaga de viento te lanza hacia donde apuntas (40 al pasar).', () => { dash(320, 40, { kb: 30 }, '#bae6fd', 30); buff(2, false, true); sfx('dash'); }],
    sec: ['Ráfaga de nubes', 9, 'Lanzas 3 nubes de humo que ciegan a los enemigos 2 s.', () => { for (let k = -1; k <= 1; k++) { const a = P.angle + k * 0.5; zone('field', P.x + Math.cos(a) * 160, P.y + Math.sin(a) * 160, 70, 3, { col: '#e0f2fe', onTick: z => { for (const e of foes(z.x, z.y, z.r)) stun(e, 0.2); } }); } }],
    ult: ['Tormenta de cuchillas', 'Sacas 5 kunais de viento que flotan a tu alrededor 10 s: cada clic lanza uno muy preciso (90) y matar te los recarga.', () => {
      P.nvBlades = 10; P.jtK = 5; say('¡Mírame!', '#bae6fd', 22); }],
    abEvo: ['Corriente ascendente', 'Al acabar el viento, otra ráfaga levanta a los de alrededor (50).', () => after(0.3, () => blast(P.x, P.y, 120, 50, { stun: 0.5 }, '#bae6fd'))],
    ultEvo: ['Abanico', 'Si lanzas las cuchillas sin parar, la última sale en abanico (5 × 50).'],
    perks: [['jt1', 'Corea', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jt2', 'Aire', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['jt3', 'Kunais', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['jt4', 'Ligera', 'El viento se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Radiante', 'Las cuchillas atraviesan a 3 enemigos.', () => { P.jtLeg = true; }],
    tick(dt) { if (P.nvBlades > 0) { P.nvBlades -= dt; if (P.fireCd > 0 && P.fireCd > (1 / (P.c.fireRate * P.rateMult)) - 0.03 && (P.jtK || 0) > 0) { P.jtK--; shot(P.angle, { f: 'kunai', d: 90, c: '#bae6fd', sp: 1600, r: 6, pierce: P.jtLeg ? 3 : 0, z: (b, e) => { if (e.dead) P.jtK = 5; } }); if (P.jtK === 0 && P.evoUlt) fan(5, 0.6, { f: 'kunai', d: 50, c: '#bae6fd', sp: 1400, r: 5 }); } if (P.nvBlades <= 0) P.jtK = 0; } },
    anims: ['vanish', 'throw', 'power'] });

  def({ id: 'leon', name: 'Leon Kennedy', role: 'dano', rare: 'epico', color: '#78350f', body: '#78350f', hp: 125, speed: 250, dmg: 18, rate: 2.4, range: 600, weapon: 'Pistola y cuchillo',
    desc: 'Pasiva «Tiro y patada»: un disparo a la cabeza (20 %) aturde 1 s. La habilidad da la patada giratoria a los aturdidos (el triple).',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', sp: 1500, r: 4, z: (b, e) => { if (Math.random() < 0.2) { stun(e, 1); pop(e.x, e.y, '¡Cabeza!', '#fde68a'); } } }, snd: 'rifle' },
    ab: ['Patada giratoria', 5, 'La patada de RE4: golpeas a todos alrededor (60; ×3 a los aturdidos) y los tumbas.', () => { for (const e of foes(P.x, P.y, 120)) hurt(e, e.stun > 0 ? 180 : 60, { kb: 70 }); cone(120, TAU, 0); sfx('kick'); }],
    sec: ['Parada con cuchillo', 8, 'Paras el siguiente ataque con el cuchillo 1 s y contraatacas (120).', () => { guard(1); clearShots(P.x, P.y, 120); after(0.2, () => cone(110, 1.2, 120, { stun: 0.6 })); }],
    ult: ['Lanzacohetes', '«¿Dónde está todo el mundo?» Sacas el lanzacohetes y disparas un cohete que revienta todo (300 en 200).', () => {
      say('Bingo.', '#fde68a', 22); after(0.4, () => shot(P.angle, { f: 'fire', d: 60, c: '#f97316', sp: 900, r: 10, life: 1.2, z: (b, e) => { blast(e.x, e.y, 200, 300, { kb: 80 }, '#f97316'); game.shake = 18; } })); }],
    abEvo: ['Suplex', 'A los aturdidos más grandes los coges y los estampas (150).', () => { const e = near(P.x, P.y, 1, 120)[0]; if (e && e.stun > 0) hurt(e, 150, { stun: 1 }); }],
    ultEvo: ['Ashley', '«¡Leon, ayúdame!» Después, escopeta: 8 perdigones (25).', () => after(1, () => fan(8, 0.6, { f: 'bullet', d: 25, c: '#fde68a', sp: 1100, r: 3 }))],
    perks: [['le1', 'Policía de Raccoon', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['le2', 'Puntería', 'Los tiros a la cabeza salen un 30 %.', 1, () => { P.critChance += 0.1; }],
      ['le3', 'Hierba verde', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }], ['le4', 'Mercader', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Agente del gobierno', 'La patada no tiene recarga contra aturdidos.', () => { P.leLeg = true; }],
    tick() { if (P.leLeg && foes(P.x, P.y, 120).some(e => e.stun > 0)) P.abCd = Math.min(P.abCd, 0.6); },
    anims: ['spin', 'force', 'power'] });

  def({ id: 'freddy', name: 'Freddy Fazbear', role: 'tanque', rare: 'epico', color: '#7c4a2d', body: '#7c4a2d', hp: 185, speed: 225, melee: true, reach: 84, dmg: 20, rate: 2.2, weapon: 'Micrófono',
    desc: 'Pasiva «Cinco noches»: la barra de Energía baja sola; cuando se acaba, se va la luz: los enemigos cercanos no te ven (−50 % de daño recibido) y suena la canción de Freddy hasta el susto.',
    meter: { max: 100, c: '#facc15', name: 'Energía', regen: -4 },
    atk: { t: 'melee', c: '#facc15', look: 'heavy', arc: 1.3, combo: 3 },
    ab: ['¡Susto!', 7, 'Te lanzas a la cara del enemigo con un chillido: aturdes a los de delante 1,5 s (90).', () => { cone(180, 1.2, 90, { stun: 1.5 }); pop(P.x, P.y, '¡AAAAH!', '#f8fafc', 20); sfx('roar'); }],
    sec: ['La banda', 12, 'Salen Bonnie, Chica y Foxy a pelear contigo 8 s.', () => pet('animatronic', 3, 8, { bite: 32, seek: 320 })],
    ult: ['Son las 6 a. m.', 'Se va la luz 5 s: todo se pone negro, suena la caja de música… y das el susto a todos los de la pantalla (160 y aturde 2 s). Recargas la Energía.', () => {
      say('♪ ♫ ♪', '#facc15', 26); zone('field', P.x, P.y, 700, 5, { follow: true, col: '#000' }); P.stealth = Math.max(P.stealth || 0, 5);
      after(5, () => { game.flash = 0.6; for (const e of foes(P.x, P.y, 700)) hurt(e, 160, { stun: 2 }); say('¡SUSTO!', '#f8fafc', 30); P.ktM = 100; }); }],
    abEvo: ['Golden Freddy', 'El susto también se lleva el 30 % de la vida de los mobs normales.', () => { for (const e of foes(P.x, P.y, 180)) if (!big(e)) hurt(e, Math.min(150, e.hp * 0.3)); }],
    ultEvo: ['Fazbear Entertainment', 'Al volver la luz, la banda sale gratis.', () => after(5, () => pet('animatronic', 3, 8, { bite: 30 }))],
    perks: [['fr1', 'Pizzería', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['fr2', 'Micrófono', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['fr3', 'Generador', 'La energía baja la mitad de rápido.', 1, () => { P.frSlow = true; }], ['fr4', 'Endoesqueleto', '−10 % de daño recibido.', 2, () => { P.armor += 0.1; }]],
    leg: ['Freddy de pesadilla', 'A oscuras, +40 % de daño.', () => { P.frLeg = true; }],
    tick(dt) { if (!P._frI) { P._frI = 1; P.ktM = 100; } if (P.frSlow) gain(2 * dt); const dark = (P.ktM || 0) <= 0; if (dark !== !!P._frD) { P._frD = dark; P.armor += dark ? 0.5 : -0.5; if (P.frLeg) P.wDmg *= dark ? 1.4 : 1 / 1.4; if (dark) say('Se fue la luz…', '#facc15'); }
      if (dark) { P._frDT = (P._frDT || 0) + dt; if (P._frDT > 6) { P._frDT = 0; P.ktM = 100; for (const e of foes(P.x, P.y, 260)) hurt(e, 80, { stun: 1 }); pop(P.x, P.y, '¡SUSTO!', '#f8fafc', 20); } } },
    anims: ['roar', 'call', 'power'] });

  def({ id: 'papyrus', name: 'Papyrus', role: 'tanque', rare: 'epico', color: '#f97316', body: '#f8fafc', hp: 165, speed: 245, dmg: 13, rate: 3, weapon: 'Huesos',
    desc: 'Pasiva «¡Ataque azul!»: tus huesos azules solo hacen daño a los enemigos que se mueven (el triple), los blancos a todos. ¡NYEH HEH HEH!',
    atk: { t: 'shot', o: { f: 'bone', c: '#f8fafc', sp: 800, r: 6, spin: 1, z: (b, e) => { if (P.ppB && e.speed > 0 && !(e.stun > 0)) hurt(e, P.c.dmg * 2); } }, snd: 'throw', on: () => { P.ppB = !P.ppB; } },
    ab: ['Alma azul', 8, 'Tu alma vuelve azules a los enemigos de delante: pesan mucho (−70 % de velocidad 4 s) y los huesos azules les hacen el triple.', () => { for (const e of foes(P.x + Math.cos(P.angle) * 150, P.y + Math.sin(P.angle) * 150, 180)) { hurt(e, 40, { slow: 0.7 }); } pop(P.x, P.y, '¡AZUL!', '#3b82f6', 20); sfx('magic'); }],
    sec: ['Espaguetis', 12, 'Los espaguetis de Papyrus: te curas 40 y curas 25 a los aliados (están un poco crudos).', () => { heal(40); cure(25, 240); pop(P.x, P.y, '🍝', '#f97316', 20); }],
    ult: ['Ataque especial', '«¡CONTEMPLA MI ATAQUE ESPECIAL!» Una valla gigante de huesos avanza (120), un hueso enorme cae del cielo (250) y aparece el perro molón.', () => {
      say('¡NYEH HEH HEH!', '#f97316', 24); const a = P.angle; zone('wall', P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 80, 30, 3, { a: a - Math.PI / 2, len: 300, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, dps: 120, col: '#f8fafc' });
      after(1, () => { const e = strong(P.x, P.y, 1, 600)[0]; if (e) blast(e.x, e.y, 120, 250, { stun: 1 }, '#f8fafc'); }); pet('dogw', 1, 6, { bite: 30 }); }],
    abEvo: ['Gran Papyrus', 'Los huesos azules salen de tres en tres.', () => fan(3, 0.4, { f: 'bone', d: 20, c: '#3b82f6', sp: 800, r: 6 })],
    ultEvo: ['Guardia Real', 'Sans te guiña un ojo: −30 % de daño recibido 6 s.', () => { P.armor += 0.3; after(6, () => { P.armor -= 0.3; }); }],
    perks: [['pp1', 'Rompecabezas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['pp2', 'Bufanda roja', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }],
      ['pp3', 'Cocinero', 'Los espaguetis curan el doble.', 1, () => { P.regen += 0.5; }], ['pp4', 'Undyne', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['El gran Papyrus', 'Todos los huesos son azules.', () => { P.wDmg *= 1.2; }], anims: ['force', 'call', 'power'] });

  // Zagreus: bendiciones de los dioses del Olimpo
  const ZG = ['Zeus', 'Poseidón', 'Atenea', 'Ares', 'Afrodita'], ZC = ['#ffe454', '#36b5f7', '#ebeeff', '#ff4953', '#ff82bd'];
  const ZFX = [{ stun: 0.25 }, { kb: 40 }, { weak: 2 }, { burn: 12, bt: 2 }, { slow: 0.4, weak: 2 }];
  def({ id: 'zagreus', name: 'Zagreus', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#7f1d1d', hp: 130, speed: 275, melee: true, reach: 96, dmg: 17, rate: 3, weapon: 'Espada Stygia',
    desc: 'Pasiva «Bendiciones»: cada 15 bajas un dios del Olimpo te da su bendición, que cambia todos tus golpes: Zeus (rayos), Poseidón (empuje), Atenea (desvía), Ares (sangra) o Afrodita (debilita).',
    meter: { max: 15, c: '#fde047', name: 'Bendición' },
    bar: () => [(P.ktM || 0) / 15, ZC[P.nvBoon || 0], 'Bendición de ' + ZG[P.nvBoon || 0]],
    atk: { t: 'melee', c: '#ef4444', look: 'cut', arc: 1.5, combo: 3, on: h => { const b = P.nvBoon || 0; for (const e of h) { status(e, ZFX[b]); if (b === 0 && Math.random() < 0.3) { KT.bolt(e.x, e.y); hurt(e, 20); } } if (b === 2) clearShots(P.x, P.y, 80); } },
    ab: ['Lanzar gema de sangre', 5, 'Lanzas una gema de sangre que se clava y estalla con el poder del dios (80).', () => { const b = P.nvBoon || 0; shot(P.angle, { f: 'rock', d: 80, c: ZC[b], sp: 900, r: 7, fx: ZFX[b], boom: 70, bd: 30 }); }],
    sec: ['Embestida', 4, 'El acelerón de Zagreus: atraviesas sin que te toquen y golpeas (50 con la bendición).', () => { dash(220, 50, ZFX[P.nvBoon || 0], ZC[P.nvBoon || 0], 30); guard(0.3); }],
    ult: ['Llamada de los dioses', 'Llamas al dios de tu bendición: Zeus (12 rayos), Poseidón (ola gigante), Atenea (5 s invulnerable), Ares (espadas que giran) o Afrodita (todos te adoran 3 s).', () => {
      const b = P.nvBoon || 0; say('¡' + ZG[b] + '!', ZC[b], 24);
      if (b === 0) rep(12, 0.15, () => { const e = near(P.x, P.y, 6, 600)[Math.floor(Math.random() * 6)]; if (e) { KT.bolt(e.x, e.y); hurt(e, 80, { stun: 0.5 }); } });
      else if (b === 1) { cone(500, 1.4, 220, { kb: 150 }); zone('beam', P.x, P.y, 140, 0.8, { a: P.angle, len: 500, col: '#36b5f7' }); }
      else if (b === 2) { guard(5); for (const e of foes(P.x, P.y, 300)) hurt(e, 100, { kb: 60 }); }
      else if (b === 3) zone('vortex', P.x, P.y, 140, 5, { follow: true, dps: 90, col: '#ff4953' });
      else for (const e of foes(P.x, P.y, 500)) { stun(e, 3); hurt(e, 80, { weak: 6 }); } }],
    abEvo: ['Gema doble', 'Lanzas dos gemas.', () => shot(P.angle + 0.2, { f: 'rock', d: 50, c: ZC[P.nvBoon || 0], sp: 900, r: 6, fx: ZFX[P.nvBoon || 0] })],
    ultEvo: ['Bendición doble', 'Tras la llamada, otro dios al azar te da su bendición.', () => { P.nvBoon = Math.floor(Math.random() * 5); }],
    perks: [['zg1', 'Príncipe del Inframundo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['zg2', 'Espejo de la Noche', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }],
      ['zg3', 'Cerbero', 'Necesitas 10 bajas para una bendición.', 1, () => { P.zgNeed = 10; }], ['zg4', 'Rebeldía de la muerte', 'Una vez, al morir, vuelves con la mitad.', 1, () => { P.ktLife = 1; }]],
    leg: ['Hades', 'Las bendiciones son el doble de fuertes (+20 % de daño).', () => { P.wDmg *= 1.2; }],
    onRevive() { P.hp = P.maxHp * 0.5; say('Rebeldía de la muerte', '#ef4444'); },
    onKill() { gain(1, P.zgNeed || 15); if (P.ktM >= (P.zgNeed || 15)) { P.ktM = 0; let b; do b = Math.floor(Math.random() * 5); while (b === P.nvBoon); P.nvBoon = b; say('Bendición de ' + ZG[b], ZC[b], 18); aura(1.5, 'glow', ZC[b]); } },
    anims: ['throw', 'lunge', 'power'] });
})();
