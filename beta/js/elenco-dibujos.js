'use strict';
// =============================================================== Elenco · dibujos animados, películas y series e internet
// Kits con el motor de elenco.js.
(() => {
  const { def, hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const aim = d => H.aim(d);
  const hopTo = (e, back) => { const a = Math.atan2(P.y - e.y, P.x - e.x); const x = e.x + Math.cos(a) * (back || 30), y = e.y + Math.sin(a) * (back || 30); if (!obstacleAt(x, y)) { P.x = clamp(x, P.r, WORLD.w - P.r); P.y = clamp(y, P.r, WORLD.h - P.r); } P.angle = Math.atan2(e.y - P.y, e.x - P.x); P.hurtCd = Math.max(P.hurtCd || 0, 0.3); };
  const pet = (art, n, life, o) => { for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.9; zone('pet', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, o.r || 14, life, Object.assign({ art, seek: 250, bite: 26, bev: 0.5, a: P.angle }, o)); } };

  // ================================================ Dibujos animados
  def({ id: 'marceline', name: 'Marceline', role: 'dano', rare: 'legendario', color: '#dc2626', body: '#1f2937', hp: 125, speed: 260, melee: true, reach: 104, dmg: 18, rate: 2.4, weapon: 'Hacha-bajo',
    desc: 'La Reina Vampira de Ooo. Flota, toca el hacha-bajo, chupa el rojo de las cosas y se convierte en un monstruo.',
    atk: { t: 'melee', reach: 104, arc: 1.6, c: '#ef4444', look: 'heavy', combo: 3, finMul: 1.8 },
    ab: ['Chupar el rojo', 8, 'Chupas el color rojo de los enemigos de delante: se quedan grises, frenados, y tú te curas (50 a cada uno).', () => { cone(200, 1, 50, { leech: 0.3, slow: 0.7, weak: 3 }); sfx('bite'); }],
    sec: ['Canción del bajo', 10, 'Tocas el bajo: ondas de sonido que empujan a todos a tu alrededor (3 × 40).', () => rep(3, 0.3, () => { blast(P.x, P.y, 160, 40, { kb: 50 }, '#ef4444'); }) ],
    ult: ['Forma de monstruo', 'Te conviertes en un monstruo de murciélago gigante 7 s: pegas en área, más fuerte y no te pueden frenar.', () => { aura(7, 'flame', '#7f1d1d'); buff(7, true, true); P.reachMult = (P.reachMult || 1) * 1.5; P.armor += 3; say('¡Soy la Reina Vampira!', '#fecaca', 20); after(7, () => { P.reachMult /= 1.5; P.armor -= 3; }); blast(P.x, P.y, 160, 90, { stun: 0.8 }, '#7f1d1d'); }],
    abEvo: ['Rojo intenso', 'Te curas el doble.', () => cone(200, 1, 0, { leech: 0.3 })],
    ultEvo: ['Murciélagos', 'Salen 4 murciélagos que muerden (25).', () => pet('bat', 4, 7, { r: 9, bite: 25, seek: 320, col: '#1f2937' })],
    perks: [['mcB', 'Hacha afilada', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mcV', 'Vampira', 'Robas un 5 % de vida.', 2, () => { P.lifesteal = (P.lifesteal || 0) + 0.05; }]],
    leg: ['Reina Vampira', 'El hacha hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['force', 'notes', 'roar'] });

  def({ id: 'patricio', name: 'Patricio', role: 'tanque', rare: 'raro', color: '#f9a8d4', body: '#16a34a', hp: 200, speed: 220, melee: true, reach: 78, dmg: 19, rate: 2, weapon: 'Puños',
    desc: 'Patricio Estrella, el mejor amigo de Bob Esponja. Lento, fuerte y sin pensar mucho. Se esconde bajo su roca.',
    atk: { t: 'melee', reach: 78, arc: 1.5, c: '#f9a8d4', look: 'punch', combo: 3, finMul: 2, finFx: { stun: 0.6 } },
    ab: ['La roca', 9, 'Te escondes bajo tu roca 2 s: no te hacen daño y, al salir, la roca aplasta a los de alrededor (100).', () => { guard(2); P.nvRock = 2; after(2, () => { blast(P.x, P.y, 130, 100, { kb: 70 }, '#a16207'); game.shake = 8; }); }],
    sec: ['¿Esto es la Crustáceo?', 10, 'Te quedas mirando a la nada: los enemigos de alrededor se confunden y se paran 2 s.', () => { for (const e of foes(P.x, P.y, 220)) stun(e, 2); pop(P.x, P.y, '?', '#f9a8d4', 26); }],
    ult: ['Patricio Gordinflón', 'Te inflas como una pelota y ruedas 4 s hacia donde apuntas aplastando todo (70 por golpe).', () => { P.nvRoll = 4; P.hurtCd = Math.max(P.hurtCd || 0, 1); say('¡Soy Patricio!', '#fbcfe8', 22); }],
    abEvo: ['Roca grande', 'El aplastón es más grande.', () => after(2, () => blast(P.x, P.y, 200, 40, null, '#a16207'))],
    ultEvo: ['Bote', 'Al acabar, saltas y caes (150).', () => after(4, () => blast(P.x, P.y, 180, 150, { stun: 1 }, '#f9a8d4'))],
    perks: [['ptF', 'Fuerza de estrella', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ptG', 'Gordito', '+35 de vida máxima.', 2, () => { P.maxHp += 35; heal(35); }]],
    leg: ['Estrella de mar', 'Te regeneras 3 por segundo y los puños hacen un 25 % más.', () => { P.regen = (P.regen || 0) + 3; P.wDmg *= 1.25; }],
    tick(dt) { if (P.nvRock > 0) P.nvRock -= dt; if (P.nvRoll > 0) { P.nvRoll -= dt; const a = P.angle, sp = 380 * dt; const nx = P.x + Math.cos(a) * sp, ny = P.y + Math.sin(a) * sp; if (!obstacleAt(nx, ny)) { P.x = nx; P.y = ny; } for (const e of foes(P.x, P.y, P.r + 20)) if (!(e._nvRun > game.t)) { e._nvRun = game.t + 0.35; hurt(e, 70, { kb: 80 }); } } },
    anims: ['plant', 'power', 'charge'] });

  def({ id: 'homer', name: 'Homer Simpson', role: 'tanque', rare: 'raro', color: '#fde047', body: '#f8fafc', hp: 190, speed: 225, dmg: 14, rate: 2.6, weapon: 'Dónuts',
    desc: 'El padre de Los Simpson. Lanza dónuts, se come lo que pilla y estrangula a sus enemigos como a Bart. ¡Mmm, dónuts!',
    atk: { t: 'shot', o: { f: 'ring', c: '#f472b6', c2: '#fde68a', sp: 620, r: 7 }, snd: 'throw' },
    ab: ['¡Mmm, dónuts!', 10, 'Te comes un dónut: te curas un 25 % y vas más rápido 4 s.', () => { H.heal(0.25); buff(4, false, true); pop(P.x, P.y, '¡Mmm!', '#f9a8d4', 22); sfx('pickup'); }],
    sec: ['¡Pequeño...!', 8, 'Agarras al de delante por el cuello y lo sacudes: queda aturdido 2,5 s (90).', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 110)[0]; if (e) { hurt(e, 90, { stun: 2.5 }); pop(e.x, e.y, '¡ARGH!', '#fde047'); } }],
    ult: ['Fusión nuclear', 'Se te cae una barra de uranio de la central: estalla en una nube verde que quema a todos 5 s (40/s) y a ti te da superfuerza.', () => { const p = aim(100); zone('field', p.x, p.y, 230, 5, { col: '#84cc16', c2: '#ecfccb', sym: '☢', dps: 40 }); blast(p.x, p.y, 230, 80, null, '#84cc16'); buff(5, true); say('¡D\'oh!', '#fde047', 26); }],
    abEvo: ['Dónut doble', 'Te curas un 15 % más.', () => H.heal(0.15)],
    ultEvo: ['Brillo verde', 'La nube frena a los de dentro.', () => { for (const z of mine('field')) if (z.sym === '☢') z.slow = 0.6; }],
    perks: [['hmD', 'Más dónuts', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hmB', 'Barriga', '+35 de vida máxima.', 2, () => { P.maxHp += 35; heal(35); }]],
    leg: ['Mr. Plow', 'Todo hace un 30 % más y recibes menos daño.', () => { P.wDmg *= 1.3; P.armor += 1; }],
    anims: ['call', 'lunge', 'plant'] });

  def({ id: 'shrek', name: 'Shrek', role: 'tanque', rare: 'epico', color: '#84cc16', body: '#78350f', hp: 205, speed: 230, melee: true, reach: 84, dmg: 21, rate: 2.2, weapon: 'Puños de ogro',
    desc: 'El ogro de la ciénaga. Rugidos que tumban, eructos que echan para atrás y Asno, que no se calla nunca.',
    atk: { t: 'melee', reach: 84, arc: 1.5, c: '#a3e635', look: 'punch', combo: 3, finMul: 1.9, finFx: { kb: 60 } },
    ab: ['Rugido de ogro', 9, 'Ruges tan fuerte que los de delante salen volando y se asustan 2 s (60).', () => { cone(240, 1.2, 60, { kb: 100, stun: 2 }); game.shake = 8; sfx('roar'); }],
    sec: ['Eructo', 8, 'Un eructo verde que deja una nube 4 s (25/s, frena).', () => zone('field', P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 90, 4, { col: '#65a30d', c2: '#d9f99d', dps: 25, slow: 0.5 })],
    ult: ['¡Fuera de mi ciénaga!', 'Llamas a Asno, al Gato con Botas y a Dragona: la dragona echa fuego en línea (200) y Asno da coces a los de alrededor 6 s.', () => { lineHit(P.x, P.y, P.angle, 520, 50, 200, { burn: 15 }); zone('beam', P.x, P.y, 50, 0.7, { a: P.angle, len: 520, col: '#f97316' }); pet('donkey', 1, 6, { r: 14, seek: 300, bite: 40, bev: 0.5, bfx: { kb: 60 }, col: '#94a3b8' }); say('¡FUERA DE MI CIÉNAGA!', '#d9f99d', 22); }],
    abEvo: ['Rugido doble', 'El rugido llega también detrás.', () => cone(200, 1.2, 40, { kb: 80 }, P.angle + Math.PI)],
    ultEvo: ['Ogros', 'Salen también los tres bebés ogro que muerden (20).', () => pet('ogrito', 3, 6, { r: 9, bite: 20, seek: 260, col: '#84cc16' })],
    perks: [['skF', 'Fuerza de ogro', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['skC', 'Capas de cebolla', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Rey de Muy Muy Lejano', 'Los puños hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['roar', 'call', 'roar'] });

  def({ id: 'po', name: 'Po', role: 'tanque', rare: 'epico', color: '#f8fafc', body: '#78350f', hp: 185, speed: 245, melee: true, reach: 80, dmg: 16, rate: 3, weapon: 'Kung fu',
    desc: 'El Guerrero Dragón de Kung Fu Panda. Barriga que rebota, golpes de kung fu y el Wuxi Finger Hold.',
    atk: { t: 'melee', reach: 80, arc: 1.5, c: '#fde68a', look: 'kick', combo: 4, finMul: 1.7 },
    ab: ['Barrigazo', 7, 'Te lanzas con la barriga por delante y rebotas: los de la línea salen volando (80).', () => { dash(220, 80, { kb: 100 }, '#f8fafc', 32); sfx('punch'); }],
    sec: ['Paz interior', 10, 'Encuentras la paz interior 3 s: paras todas las balas y las devuelves.', () => { zone('dome', P.x, P.y, 110, 3, { follow: true, eat: 1, col: '#fde68a', c2: '#fff' }); guard(1); after(3, () => { const n = mine('dome').reduce((a, z) => a + (z.ate || 0), 0); ringShots(Math.min(16, 4 + n), { f: 'orb', d: 30, c: '#fde68a', sp: 700, r: 6 }); }); }],
    ult: ['Wuxi Finger Hold', 'Agarras el dedo meñique del enemigo más fuerte: ¡skadoosh! Explosión dorada enorme (350 a él, 150 alrededor).', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (e) hopTo(e, 26); after(0.6, () => { if (e && !e.dead) hurt(e, 350); blast(P.x, P.y, 280, 150, { kb: 90 }, '#fde047'); game.flash = 0.4; game.shake = 14; }); say('¡Skadoosh!', '#fde047', 26); }],
    abEvo: ['Rebote', 'El barrigazo aturde 1 s.', () => { for (const e of foes(P.x, P.y, 220)) stun(e, 1); }],
    ultEvo: ['Chi', 'Te curas un 30 % con el chi dorado.', () => after(0.6, () => H.heal(0.3))],
    perks: [['poD', 'Dumplings', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }], ['poK', 'Kung fu', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Guerrero Dragón', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['charge', 'power', 'lunge'] });

  def({ id: 'stitch', name: 'Stitch', role: 'dano', rare: 'epico', color: '#3b82f6', body: '#3b82f6', hp: 130, speed: 275, dmg: 7, rate: 9, range: 500, weapon: 'Pistolas de plasma',
    desc: 'El Experimento 626. Cuatro pistolas de plasma, cuatro brazos, trepa por todo y destruye sin parar.',
    atk: { t: 'shot', o: { f: 'orb', c: '#22d3ee', c2: '#fff', sp: 980, r: 4 }, alt: true, cone: 0.16, snd: 'zap' },
    ab: ['Cuatro brazos', 8, 'Sacas los otros dos brazos 4 s: disparas con cuatro pistolas (el doble de rápido).', () => { buff(4, false, false, true); P.nvArms = 4; say('¡Ohana!', '#93c5fd'); }],
    sec: ['Bola rodante', 7, 'Te haces una bola y ruedas destrozando todo (70).', () => { dash(280, 70, { kb: 60 }, '#3b82f6', 30); sfx('spin'); }],
    ult: ['Experimento 626', 'Te vuelves loco 6 s: corres muchísimo, muerdes a todo lo que tocas (50) y levantas coches (rocas) que lanzas (3 × 120).', () => { P.nvMad = 6; buff(6, true, true); aura(6, 'spark', '#22d3ee'); rep(3, 1.5, () => shot(P.angle, { f: 'rock', d: 120, c: '#64748b', sp: 600, r: 14, boom: 90, bd: 50, life: 1 })); say('¡Meega nala kweesta!', '#93c5fd', 20); }],
    abEvo: ['Seis brazos', 'Los brazos duran 3 s más.', () => buff(7, false, false, true)],
    ultEvo: ['Ohana', 'Al acabar te curas un 30 %.', () => after(6, () => H.heal(0.3))],
    perks: [['stP', 'Plasma', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['stV', 'Patitas', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Destructor', 'Las pistolas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvArms > 0) P.nvArms -= dt; if (P.nvMad > 0) { P.nvMad -= dt; for (const e of foes(P.x, P.y, P.r + 16)) if (!(e._nvRun > game.t)) { e._nvRun = game.t + 0.4; hurt(e, 50); } } },
    anims: ['power', 'spin', 'roar'] });

  def({ id: 'buzz', name: 'Buzz Lightyear', role: 'dano', rare: 'epico', color: '#22c55e', body: '#f8fafc', hp: 130, speed: 250, dmg: 15, rate: 3.2, range: 640, weapon: 'Láser de muñeca',
    desc: 'El guardián espacial de Toy Story. Láser rojo de muñeca, alas que se abren y «¡Hasta el infinito y más allá!».',
    atk: { t: 'beam', c: '#ef4444', len: 520, w: 5 },
    ab: ['Alas', 8, 'Abres las alas y sales volando hacia donde apuntas: no te tocan y al aterrizar empujas (60).', () => { const p = aim(300); P.hurtCd = Math.max(P.hurtCd || 0, 0.6); dash(Math.hypot(p.x - P.x, p.y - P.y), 0, null, '#22c55e', 16); blast(P.x, P.y, 100, 60, { kb: 60 }, '#22c55e'); pop(P.x, P.y, '¡Shhk!', '#bbf7d0'); }],
    sec: ['Golpe de kárate', 7, 'Un golpe de kárate de juguete que aturde a los de delante (70).', () => cone(110, 1, 70, { stun: 1.2 })],
    ult: ['¡Hasta el infinito y más allá!', 'Te lanzas al espacio y vuelves en picado disparando el láser a todo (6 rayos de 110 a los más fuertes).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 1.2); rep(6, 0.15, () => { const e = strong(P.x, P.y, 6, 600)[Math.floor(Math.random() * 6)] || near(P.x, P.y, 1, 600)[0]; if (e) { hurt(e, 110); zone('beam', P.x, P.y, 6, 0.25, { a: Math.atan2(e.y - P.y, e.x - P.x), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#ef4444' }); } }); say('¡Hasta el infinito y más allá!', '#bbf7d0', 20); }],
    abEvo: ['Propulsores', 'El aterrizaje hace 40 más.', () => blast(P.x, P.y, 110, 40, null, '#22c55e', 1)],
    ultEvo: ['Comando estelar', 'Salen 2 Buzz pequeños que disparan 8 s.', () => { for (let k = 0; k < 2; k++) zone('pet', P.x, P.y, 9, 8, { art: 'turret', orbit: k ? 2 : -2, od: 40, shoot: 0.4, sd: 18, sf: 'bolt', col: '#22c55e' }); }],
    perks: [['bzL', 'Láser', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['bzA', 'Alas', 'Las alas se recargan un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
    leg: ['Guardián espacial', 'El láser hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['charge', 'punch', 'power'] });

  def({ id: 'zuko', name: 'Zuko', role: 'dano', rare: 'epico', color: '#f97316', body: '#991b1b', hp: 125, speed: 260, melee: true, reach: 90, dmg: 15, rate: 3.2, weapon: 'Espadas dao y fuego',
    desc: 'El príncipe de la Nación del Fuego. Dos espadas dao, patadas de fuego y el rayo que aprendió de su tío Iroh.',
    atk: { t: 'melee', reach: 90, arc: 1.4, c: '#fb923c', look: 'fire', combo: 4, finMul: 1.7, fx: { burn: 4, bt: 2 } },
    ab: ['Patada de fuego', 7, 'Giras con una patada y sale un arco de fuego delante (80 y quema).', () => { cone(220, 1.3, 80, { burn: 12 }); for (let k = -3; k <= 3; k++) shot(P.angle + k * 0.18, { f: 'fire', d: 0, c: '#f97316', sp: 520, r: 8, life: 0.4, pierce: 99 }); sfx('flame'); }],
    sec: ['Redirigir el rayo', 10, 'Te pones en postura 1 s: absorbes las balas que te llegan y las devuelves como un rayo (120).', () => { zone('dome', P.x, P.y, 80, 1, { follow: true, eat: 1, col: '#60a5fa' }); after(1, () => { beam(P.angle, 520, 10, 120, { stun: 0.5 }, '#93c5fd', 0.4); }); }],
    ult: ['Agni Kai', 'Te rodeas de un anillo de fuego 6 s: los de dentro se queman (35/s), tus golpes queman más y no te pueden frenar.', () => { zone('field', P.x, P.y, 220, 6, { follow: true, col: '#ea580c', c2: '#fde047', dps: 35 }); buff(6, true); aura(6, 'flame', '#f97316'); say('¡Agni Kai!', '#fdba74', 22); }],
    abEvo: ['Fuego azul', 'El fuego quema el doble (como Azula).', () => cone(220, 1.3, 0, { burn: 12 })],
    ultEvo: ['Dragón', 'Al acabar, un dragón de fuego sale de tus manos (180 en línea).', () => after(6, () => beam(P.angle, 600, 30, 180, { burn: 15 }, '#f97316', 0.6))],
    perks: [['zkF', 'Fuego interior', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['zkH', 'Honor', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Señor del Fuego', 'Las espadas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['spin', 'power', 'castp'] });

  def({ id: 'toph', name: 'Toph', role: 'tanque', rare: 'epico', color: '#16a34a', body: '#16a34a', hp: 170, speed: 235, dmg: 20, rate: 1.9, range: 520, weapon: 'Tierra',
    desc: 'La maestra tierra más fuerte del mundo. Es ciega pero «ve» con los pies. Inventó el control del metal.',
    atk: { t: 'shot', o: { f: 'rock', c: '#a16207', c2: '#fde68a', sp: 700, r: 9, kb: 25 }, snd: 'throw' },
    ab: ['Muro de tierra', 8, 'Levantas un muro de roca delante que para a los enemigos 6 s.', () => { const p = aim(90); zone('wall', p.x, p.y, 20, 6, { a: P.angle, len: 200, col: '#a16207', blockFoes: 1 }); sfx('wall'); }],
    sec: ['Sentir el suelo', 10, 'Golpeas el suelo: «ves» a todos 6 s (marcados, reciben más daño) y las rocas aturden.', () => { for (const e of foes(P.x, P.y, 600)) { e.nvMark = game.t + 6; e.nvWeak = game.t + 6; } blast(P.x, P.y, 600, 0, null, '#16a34a', 1); }],
    ult: ['Control del metal', 'Arrancas placas de metal y las lanzas contra todos los de alrededor (10 × 70) y te cubres con una armadura de roca 6 s.', () => { ringShots(10, { f: 'cube', d: 70, c: '#94a3b8', c2: '#e2e8f0', sp: 720, r: 8, pierce: 2 }, P.angle); P.armor += 4; guard(1); after(6, () => { P.armor -= 4; }); say('¡Soy la mejor maestra tierra del mundo!', '#86efac', 18); }],
    abEvo: ['Muro con pinchos', 'El muro hace 25 de daño por segundo a los que toca.', () => { for (const z of mine('wall')) z.dps = 25 * P.wDmg; }],
    ultEvo: ['Arenas movedizas', 'El suelo de alrededor se vuelve arena 5 s y los frena.', () => zone('field', P.x, P.y, 220, 5, { col: '#ca8a04', slow: 0.7 })],
    perks: [['tpR', 'Rocas grandes', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tpP', 'Pies descalzos', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['La Bandida Ciega', 'Las rocas atraviesan y hacen un 30 % más.', () => { P.pierce += 1; P.wDmg *= 1.3; }],
    anims: ['plant', 'stomp', 'force'] });

  const KR = ['agua', 'tierra', 'fuego', 'aire'];
  def({ id: 'korra', name: 'Korra', role: 'dano', rare: 'legendario', color: '#0ea5e9', body: '#1e3a8a', hp: 150, speed: 255, melee: true, reach: 86, dmg: 17, rate: 2.8, weapon: 'Los cuatro elementos',
    desc: 'La Avatar después de Aang. Pelea cuerpo a cuerpo: cada golpe del combo es de un elemento distinto (agua, tierra, fuego y aire).',
    atk: { t: 'melee', reach: 86, arc: 1.5, c: '#38bdf8', look: 'water', combo: 4, finMul: 1.6, on: () => { P.nvEl = ((P.nvEl || 0) + 1) % 4; } },
    ab: ['Golpe elemental', 7, 'Un golpe del elemento del momento: agua (frena), tierra (aturde), fuego (quema) o aire (empuja lejos). 100.', () => { const k = P.nvEl || 0; cone(160, 1.1, 100, [{ slow: 0.8 }, { stun: 1.2 }, { burn: 18 }, { kb: 140 }][k]); say(KR[k], ['#38bdf8', '#a16207', '#f97316', '#e2e8f0'][k]); }],
    sec: ['Proyección espiritual', 12, 'Tu espíritu sale del cuerpo 3 s: atraviesa a todos (80) y vuelve.', () => { dash(300, 80, { stun: 0.6 }, '#a5f3fc', 34); after(0.5, () => dash(300, 40, null, '#a5f3fc', 34)); }],
    ult: ['Estado Avatar gigante', 'Te haces un espíritu azul gigante 6 s: cada segundo das un golpe enorme de los cuatro elementos (130 en área).', () => { aura(6, 'glow', '#38bdf8'); P.armor += 3; rep(6, 1, k => { const c = ['#38bdf8', '#a16207', '#f97316', '#e2e8f0'][k % 4]; blast(P.x + Math.cos(P.angle) * 80, P.y + Math.sin(P.angle) * 80, 170, 130, { kb: 70 }, c); game.shake = 9; }); after(6, () => { P.armor -= 3; }); say('¡Soy la Avatar!', '#bae6fd', 22); }],
    abEvo: ['Doble elemento', 'Sale también el golpe del siguiente elemento (60).', () => { const k = ((P.nvEl || 0) + 1) % 4; cone(160, 1.1, 60, [{ slow: 0.8 }, { stun: 1.2 }, { burn: 18 }, { kb: 140 }][k]); }],
    ultEvo: ['Raava', 'Al acabar te curas un 30 %.', () => after(6, () => H.heal(0.3))],
    perks: [['krF', 'Fuerza de la Tribu Agua', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['krN', 'Naga', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Avatar', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    bar: () => [((P.nvEl || 0) + 1) / 4, ['#38bdf8', '#a16207', '#f97316', '#e2e8f0'][P.nvEl || 0], 'Elemento: ' + KR[P.nvEl || 0]], anims: ['punch', 'vanish', 'power'] });

  def({ id: 'jack', name: 'Samurái Jack', role: 'dano', rare: 'epico', color: '#f8fafc', body: '#f8fafc', hp: 120, speed: 265, melee: true, reach: 100, dmg: 21, rate: 2.4, weapon: 'Katana mágica',
    desc: 'El samurái que viaja por el tiempo para derrotar a Aku. Una katana mágica, saltos imposibles y un solo tajo que lo decide todo.',
    atk: { t: 'melee', reach: 100, arc: 1.3, c: '#f8fafc', look: 'cut', combo: 3, finMul: 2 },
    ab: ['Iaido', 8, 'Te quedas quieto un instante y cruzas a todos los de delante con un solo tajo; caen un momento después (150).', () => { const x = P.x, y = P.y, a = P.angle; dash(280, 0, null, '#f8fafc', 6); after(0.4, () => { lineHit(x, y, a, 290, 40, 150, { kb: 20, exec: P.evoAb ? 0.25 : 0 }); game.shake = 9; }); sfx('sword'); }],
    sec: ['Salto', 6, 'Saltas muy alto (no te tocan) y caes donde apuntas con un tajo (70).', () => { const p = aim(260); P.hurtCd = Math.max(P.hurtCd || 0, 0.6); after(0.4, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 100, 70, null, '#f8fafc'); }); }],
    ult: ['Tres paneles', 'La pantalla se parte en paneles: das 3 tajos instantáneos a los 3 enemigos más fuertes (220 cada uno).', () => { const L = strong(P.x, P.y, 3, 600); L.forEach((e, i) => after(0.25 + i * 0.2, () => { if (!e.dead) { hopTo(e, 30); hurt(e, 220); zone('beam', e.x - 60, e.y, 4, 0.3, { a: 0, len: 120, col: '#f8fafc' }); } })); game.flash = 0.2; say('Aku...', '#f8fafc', 22); }],
    abEvo: ['Corte limpio', 'El Iaido remata a los de menos del 25 %.'],
    ultEvo: ['Gota de agua', 'Después, un cuarto tajo al más cercano.', () => after(0.9, () => { const e = near(P.x, P.y, 1, 400)[0]; if (e) { hopTo(e, 30); hurt(e, 160); } })],
    perks: [['jkK', 'Katana', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jkS', 'Sandalias', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Guerrero del tiempo', 'La katana hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: [null, 'charge', 'lunge'] });

  def({ id: 'bill', name: 'Bill Cipher', role: 'dano', rare: 'legendario', color: '#facc15', body: '#facc15', hp: 105, speed: 260, dmg: 13, rate: 3.2, weapon: 'Rayos del ojo',
    desc: 'El demonio triangular de Gravity Falls. Rayos azules, hace flotar las cosas y trae el Raromagedón.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#38bdf8', c2: '#fff', sp: 1200, r: 4 }, snd: 'zap' },
    ab: ['Trato', 10, 'Haces un trato con el enemigo más fuerte: le das la mano (una llama azul) y lucha para ti 6 s.', () => { const e = strong(P.x, P.y, 1, 360)[0]; if (e && !big(e)) { e.charm = Math.max(e.charm || 0, 6); pop(e.x, e.y, '¡TRATO!', '#38bdf8', 18); } else if (e) hurt(e, 120, { stun: 1 }); }],
    sec: ['Ojo que todo lo ve', 9, 'Tu ojo se hace enorme: los de alrededor flotan, dan vueltas y se marean 2 s (50).', () => { for (const e of foes(P.x, P.y, 220)) { stun(e, 2); } blast(P.x, P.y, 220, 50, null, '#facc15'); }],
    ult: ['Raromagedón', 'Abres una grieta en el cielo 7 s: los enemigos se vuelven raros (se encogen, flotan o se convierten en cosas) y reciben 30 por segundo.', () => { zone('field', P.x, P.y, 420, 7, { col: '#facc15', c2: '#38bdf8', sym: '△', dps: 30, slow: 0.4, art: 'weird' }); say('¡RAROMAGEDÓN!', '#fde047', 24); game.shake = 6; }],
    abEvo: ['Tratos dobles', 'Haces el trato con dos.', () => { const e = strong(P.x, P.y, 2, 360)[1]; if (e && !big(e)) e.charm = Math.max(e.charm || 0, 6); }],
    ultEvo: ['Pirámide', 'Durante el Raromagedón recibes la mitad de daño.', () => { P.armor += 4; after(7, () => { P.armor -= 4; }); }],
    perks: [['blO', 'Ojo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['blT', 'Triángulo', 'Todo se recarga un 10 % antes.', 2, () => { P.cdMult *= 0.9; P.abCdMult *= 0.9; }]],
    leg: ['Señor de la Raridad', 'Los rayos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['call', 'force', 'power'] });

  def({ id: 'perry', name: 'Perry el Ornitorrinco', role: 'dano', rare: 'epico', color: '#14b8a6', body: '#14b8a6', hp: 120, speed: 270, melee: true, reach: 72, dmg: 15, rate: 3.2, weapon: 'Artilugios',
    desc: 'El Agente P de Phineas y Ferb. Sombrero que corta, artilugios y el ruidito de ornitorrinco: «grrrrr».',
    atk: { t: 'melee', reach: 72, arc: 1.4, c: '#5eead4', look: 'kick', combo: 3, finMul: 1.8 },
    ab: ['Sombrero bumerán', 6, 'Lanzas el sombrero fedora como un bumerán: corta a la ida y a la vuelta (60).', () => shot(P.angle, { f: 'ring', d: 60, c: '#78350f', c2: '#a16207', sp: 600, r: 10, pierce: 99, life: 1.2, boomer: true })],
    sec: ['Ala delta', 8, 'Sacas el ala delta y vuelas hacia donde apuntas (no te tocan).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.6); dash(320, 0, null, '#14b8a6', 12); }],
    ult: ['El -inador de Doofenshmirtz', 'Le das la vuelta al rayo del doctor: el rayo barre la zona y convierte a los enemigos en... cosas pequeñas (180, los débiles desaparecen).', () => { const z = zone('beam', P.x, P.y, 22, 2, { follow: true, a: P.angle - 0.8, len: 520, col: '#22c55e', c2: '#fff', beamDps: 90 }); z.onTick = q => { q.a += 0.8 / 60; }; after(2, () => { for (const e of foes(P.x, P.y, 520)) if (!big(e) && e.hp < e.maxHp * 0.25) hurt(e, e.hp + 1); }); say('¡Maldito seas, Perry el Ornitorrinco!', '#bbf7d0', 16); }],
    abEvo: ['Dos sombreros', 'Lanzas otro sombrero.', () => shot(P.angle + 0.4, { f: 'ring', d: 40, c: '#78350f', c2: '#a16207', sp: 600, r: 10, pierce: 99, life: 1.2, boomer: true })],
    ultEvo: ['Grrrrr', 'Después del rayo, aturdes a los de alrededor 1,5 s.', () => after(2, () => { for (const e of foes(P.x, P.y, 200)) stun(e, 1.5); pop(P.x, P.y, 'Grrrrr', '#5eead4'); })],
    perks: [['prA', 'Agente P', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['prV', 'Patas palmeadas', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Agente secreto', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'charge', 'power'] });

  def({ id: 'gumball', name: 'Gumball', role: 'apoyo', rare: 'raro', color: '#60a5fa', body: '#78350f', hp: 120, speed: 260, dmg: 12, rate: 3.6, weapon: 'Lo que pille',
    desc: 'Gumball Watterson, el gato azul de Elmore. Lanza lo que encuentra, no tiene ni idea y le acompaña Darwin, su hermano pez.',
    atk: { t: 'shot', o: { f: 'banana', c: '#facc15', c2: '#fff', sp: 720, r: 7 }, snd: 'throw' },
    ab: ['¡Darwin!', 10, 'Darwin sale a ayudar 10 s: corre hacia los enemigos y les da bofetadas (25). Si te hacen daño, te cura un poco.', () => pet('darwin', 1, P.evoAb ? 15 : 10, { r: 11, bite: 25, bev: 0.4, seek: 300, col: '#f97316', heal: 6 })],
    sec: ['Plan de Gumball', 9, 'Un plan absurdo: caen 5 cosas al azar del cielo (piano, yunque, pescado, globo de agua, coche: 70 cada una).', () => rain(5, 60, 70, { stun: 0.6 }, '#60a5fa', 0.5)],
    ult: ['¡Elmore!', 'Llamas a la familia: Anais pone un escudo al equipo, Nicole da patadas a los de alrededor y Richard se come todo lo de delante (200 en línea).', () => { for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 2); blast(P.x, P.y, 180, 90, { kb: 80 }, '#3b82f6'); after(0.5, () => { lineHit(P.x, P.y, P.angle, 420, 60, 200, { kb: 40 }); }); say('¡Familia Watterson!', '#bfdbfe', 20); }],
    abEvo: ['Darwin con piernas', 'Darwin dura 5 s más.'],
    ultEvo: ['Abrazo', 'El equipo se cura un 25 %.', () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.25)); }],
    perks: [['gbL', 'Lanzador', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gbC', 'Gato', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['El increíble mundo de Gumball', 'Todo hace un 30 % más.', () => { P.wDmg *= 1.3; }],
    anims: ['call', 'call', 'call'] });

  // ================================================ Películas y series
  def({ id: 'yoda', name: 'Yoda', role: 'apoyo', rare: 'legendario', color: '#22c55e', body: '#78350f', hp: 105, speed: 275, r: 13, melee: true, reach: 80, dmg: 15, rate: 4, weapon: 'Sable de luz verde',
    desc: 'El Gran Maestro Jedi. Pequeño pero rapidísimo, salta y gira con el sable verde y usa la Fuerza.',
    atk: { t: 'melee', reach: 80, arc: 1.8, c: '#4ade80', look: 'cut', combo: 4, finMul: 1.6 },
    ab: ['Empujón de la Fuerza', 7, 'Empujas con la Fuerza a todos los de delante (60) y los tiras lejos.', () => { cone(260, 1.2, 60, { kb: 150, stun: 0.6 }); sfx('magic'); }],
    sec: ['Absorber la Fuerza', 10, 'Atrapas los rayos y las balas 2 s y los conviertes en curación para el equipo.', () => { zone('dome', P.x, P.y, 120, 2, { follow: true, eat: 1, col: '#4ade80', c2: '#dcfce7' }); after(2, () => { const n = mine('dome').reduce((a, z) => a + (z.ate || 0), 0); cure(20 + n * 6, 300); }); }],
    ult: ['Maestro Jedi', 'Giras como un torbellino con el sable 5 s saltando de enemigo en enemigo (40 por golpe) y el equipo recibe la Fuerza (más velocidad).', () => { rep(14, 0.35, () => { const e = near(P.x, P.y, 3, 360)[Math.floor(Math.random() * 3)] || near(P.x, P.y, 1, 360)[0]; if (e) { hopTo(e, 24); blast(P.x, P.y, 80, 40, null, '#4ade80', 1); } }); for (const Q of players) if (!Q.dead) Q.bSpd = Math.max(Q.bSpd || 0, 5); say('Hazlo o no lo hagas. Intentarlo, no.', '#bbf7d0', 16); }],
    abEvo: ['Fuerza grande', 'Además levantas una roca y la lanzas (90).', () => shot(P.angle, { f: 'rock', d: 90, c: '#64748b', sp: 600, r: 12, boom: 70, bd: 40 })],
    ultEvo: ['Uno con la Fuerza', 'Al acabar, el equipo se cura un 25 %.', () => after(5, () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.25)); })],
    perks: [['ydF', 'La Fuerza', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ydS', 'Sabiduría', 'Todo se recarga un 10 % antes.', 2, () => { P.cdMult *= 0.9; P.abCdMult *= 0.9; }]],
    leg: ['900 años', 'El sable hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['force', 'force', 'spin'] });

  def({ id: 'mando', name: 'Mandaloriano y Grogu', role: 'dano', rare: 'legendario', color: '#94a3b8', body: '#78350f', hp: 150, speed: 245, dmg: 16, rate: 2.8, weapon: 'Pistola bláster',
    desc: 'Din Djarin con su armadura de beskar, y Grogu en su cápsula flotante. Este es el camino.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#60a5fa', c2: '#fff', sp: 1300, r: 4 }, snd: 'rifle' },
    ab: ['Lanzallamas', 7, 'El lanzallamas del brazo quema a los de delante 1 s (quema mucho).', () => rep(5, 0.2, () => { cone(190, 0.6, 15, { burn: 15, bt: 3 }); for (let k = 0; k < 2; k++) shot(P.angle + rand(-0.25, 0.25), { f: 'fire', d: 0, c: '#f97316', sp: 420, r: 7, life: 0.4, pierce: 99 }); })],
    sec: ['Grogu: la Fuerza', 12, 'Grogu levanta la manita y deja flotando a los de delante 2,5 s (y después cae dormido).', () => { cone(260, 1, 30, { stun: 2.5 }); pop(P.x, P.y, '✋', '#86efac', 20); }],
    ult: ['Este es el camino', 'Sales volando con la mochila cohete y disparas un misil a cada enemigo cercano (8 misiles de 90).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 1.2); const L = near(P.x, P.y, 8, 520); L.forEach((e, i) => after(i * 0.1, () => { const a = Math.atan2(e.y - P.y, e.x - P.x); shot(a, { f: 'fire', d: 40, c: '#e2e8f0', c2: '#f97316', sp: 700, r: 6, homing: 6, boom: 70, bd: 50 }); })); say('Este es el camino.', '#e2e8f0', 22); }],
    abEvo: ['Beskar', 'Durante el lanzallamas recibes menos daño.', () => { P.armor += 3; after(1, () => { P.armor -= 3; }); }],
    ultEvo: ['Sable oscuro', 'Al aterrizar, tajo del Sable Oscuro alrededor (140).', () => after(1, () => blast(P.x, P.y, 140, 140, { kb: 50 }, '#0b0b12'))],
    perks: [['mdB', 'Beskar', 'Recibes un 10 % menos de daño.', 2, () => { P.armor += 1.2; }], ['mdP', 'Pistola', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Mandalore', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['force', 'call', 'power'] });

  def({ id: 'harry', name: 'Harry Potter', role: 'dano', rare: 'epico', color: '#dc2626', body: '#111827', hp: 110, speed: 255, dmg: 13, rate: 3.2, weapon: 'Varita',
    desc: 'El niño que sobrevivió. Hechizos con la varita, el Patronus y la escoba.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#fca5a5', c2: '#fff', sp: 1100, r: 4 }, snd: 'magic' },
    ab: ['¡Expelliarmus!', 6, 'Un rayo rojo que desarma: el primero que toca no ataca 3 s y sale volando (80).', () => { beam(P.angle, 440, 8, 80, { stun: 3, kb: 80 }, '#ef4444', 0.3); say('¡Expelliarmus!', '#fca5a5'); }],
    sec: ['Escoba', 8, 'Te subes a la Nimbus 2000 y vuelas 1,5 s muy rápido (no te tocan).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 1.5); buff(1.5, false, true); dash(260, 0, null, '#78350f', 10); }],
    ult: ['¡Expecto Patronum!', 'Sale tu Patronus, un ciervo de luz plateada, que carga 3 veces contra los enemigos (100) y espanta a los demás.', () => { rep(3, 0.8, k => { const a = P.angle + (k - 1) * 0.6; zone('pet', P.x, P.y, 20, 0.8, { art: 'stag', vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, a, bite: 100, bev: 0.05, bn: 6, bfx: { kb: 80, stun: 1 }, col: '#e0f2fe' }); }); say('¡EXPECTO PATRONUM!', '#e0f2fe', 22); }],
    abEvo: ['¡Desmaius!', 'Sale también un rayo que aturde a otro.', () => beam(P.angle + 0.3, 360, 6, 40, { stun: 2 }, '#fca5a5', 0.3)],
    ultEvo: ['Patronus brillante', 'El equipo se cura un 20 %.', () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.2)); }],
    perks: [['hpG', 'Gryffindor', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hpE', 'Buscador', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['El elegido', 'Los hechizos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['castp', 'charge', 'cast'] });

  def({ id: 'gandalf', name: 'Gandalf', role: 'apoyo', rare: 'legendario', color: '#e5e7eb', body: '#94a3b8', hp: 130, speed: 240, dmg: 15, rate: 2.6, weapon: 'Bastón y Glamdring',
    desc: 'El mago de El Señor de los Anillos. Luz del bastón que espanta a los monstruos, fuegos artificiales y «¡No puedes pasar!».',
    atk: { t: 'shot', o: { f: 'orb', c: '#f8fafc', c2: '#fef3c7', sp: 780, r: 6 }, snd: 'magic' },
    ab: ['¡No puedes pasar!', 12, 'Golpeas el suelo con el bastón: una barrera de luz delante 4 s que no deja pasar a nadie y empuja a los de cerca (80).', () => { const p = aim(80); zone('wall', p.x, p.y, 22, 4, { a: P.angle, len: 240, col: '#f8fafc', blockFoes: 1, dps: 20 }); cone(140, 1.2, 80, { kb: 100 }); say('¡NO PUEDES PASAR!', '#f8fafc', 22); game.shake = 8; }],
    sec: ['Fuegos artificiales', 8, 'Lanzas un cohete de fuegos artificiales en forma de dragón que estalla en colores (100).', () => shot(P.angle, { f: 'fire', d: 40, c: '#f472b6', c2: '#fde047', sp: 640, r: 9, boom: 110, bd: 100, life: 0.9 })],
    ult: ['Gandalf el Blanco', 'Vuelves como Gandalf el Blanco: un destello que ciega y daña a todos (150) y cura al equipo un 30 %. Al amanecer, los enemigos huyen 3 s.', () => { game.flash = 0.6; blast(P.x, P.y, 520, 150, { stun: 3 }, '#ffffff'); for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.3)); aura(4, 'glow', '#ffffff'); say('Mirad hacia el este al amanecer.', '#f8fafc', 18); }],
    abEvo: ['Bastón de luz', 'La barrera hace más daño (40/s).', () => { for (const z of mine('wall')) z.dps = 40 * P.wDmg; }],
    ultEvo: ['Las águilas', 'Llegan 3 águilas que atacan a los enemigos 6 s (35).', () => pet('eagle', 3, 6, { r: 14, bite: 35, seek: 340, col: '#78350f' })],
    perks: [['gdV', 'Mago', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gdP', 'Pipa', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Istari', 'La magia hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['slam', 'throw', 'power'] });

  def({ id: 'wick', name: 'John Wick', role: 'dano', rare: 'legendario', color: '#111827', body: '#111827', hp: 120, speed: 260, dmg: 18, rate: 3.4, range: 560, weapon: 'Pistola',
    desc: 'El asesino retirado. Tiros a la cabeza, combate cuerpo a cuerpo con pistola («gun-fu») y un lápiz. Mucho cuidado con su perro.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', c2: '#fff', sp: 1600, r: 3 }, snd: 'rifle' },
    ab: ['Gun-fu', 7, 'Agarras al de delante, lo tiras al suelo y le disparas dos veces (60 + 60), y repites con el siguiente.', () => { const L = near(P.x, P.y, 2, 160); L.forEach((e, i) => after(i * 0.35, () => { if (e.dead) return; hopTo(e, 22); stun(e, 1); hurt(e, 60); after(0.12, () => hurt(e, 60)); })); }],
    sec: ['El lápiz', 9, 'Clavas un lápiz: remata al de delante si tiene menos del 40 % de vida (si no, 100).', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 110)[0]; if (e) { hurt(e, 100, { exec: 0.4 }); pop(e.x, e.y, '✏', '#fde68a', 20); } }],
    ult: ['Excomunicado', 'Todo el mundo va a por ti: 6 s en los que cada disparo es un tiro a la cabeza (el triple) y recargas al matar.', () => { buff(6, true, false, true); P.critChance = (P.critChance || 0) + 0.6; P.armor += 2; after(6, () => { P.critChance -= 0.6; P.armor -= 2; }); pet('beagle', 1, 6, { r: 10, bite: 30, seek: 320, col: '#a16207' }); say('Sí. Estoy de vuelta.', '#e5e7eb', 20); }],
    abEvo: ['Tres objetivos', 'Gun-fu llega a un tercero.', () => after(0.7, () => { const e = near(P.x, P.y, 3, 200)[2]; if (e) { hopTo(e, 22); hurt(e, 80, { stun: 1 }); } })],
    ultEvo: ['El perro', 'El perro dura toda la pelea siguiente (15 s).', () => pet('beagle', 1, 15, { r: 10, bite: 30, seek: 320, col: '#a16207' })],
    perks: [['jwH', 'Tiro a la cabeza', '+10 % de crítico.', 2, () => { P.critChance = (P.critChance || 0) + 0.1; }], ['jwT', 'Traje antibalas', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Baba Yaga', 'Los disparos hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['lunge', 'lunge', 'power'] });

  def({ id: 'terminator', name: 'Terminator', role: 'tanque', rare: 'legendario', color: '#ef4444', body: '#111827', hp: 205, speed: 220, dmg: 9, rate: 8, range: 520, weapon: 'Minigun',
    desc: 'El T-800, el robot del futuro. Una minigun, una escopeta, y aunque le destrocen sigue andando. «Volveré.»',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', c2: '#fff', sp: 1400, r: 3 }, cone: 0.18, snd: 'rifle' },
    ab: ['Escopeta', 6, 'Un disparo de escopeta que tira a todos los de delante (8 × 22).', () => { fan(8, 0.6, { f: 'bullet', d: 22, c: '#fde68a', sp: 1100, r: 3, kb: 40, life: 0.35 }); sfx('shotgun'); }],
    sec: ['Escaneo', 10, 'Tu ojo rojo escanea la zona: marca a los enemigos 6 s (reciben un 25 % más).', () => { for (const e of foes(P.x, P.y, 520)) { e.nvMark = game.t + 6; e.nvWeak = game.t + 6; } zone('field', P.x, P.y, 520, 0.6, { col: '#ef4444', c2: '#fecaca', grow: 520 }); }],
    ult: ['Volveré', 'Cuando te quedarías sin vida, el endoesqueleto sigue: 8 s sin poder morir (te quedas con 1 de vida como mínimo) y la minigun dispara el doble.', () => { P.nvT800 = 8; buff(8, true, false, true); aura(8, 'glow', '#ef4444'); say('Volveré.', '#fecaca', 26); }],
    abEvo: ['Cartuchos', 'Sale un segundo disparo.', () => after(0.25, () => fan(6, 0.6, { f: 'bullet', d: 22, c: '#fde68a', sp: 1100, r: 3, kb: 40, life: 0.35 }))],
    ultEvo: ['Hasta la vista, baby', 'Al acabar, una granada enorme (200 en área).', () => after(8, () => blast(P.x + Math.cos(P.angle) * 120, P.y + Math.sin(P.angle) * 120, 180, 200, { kb: 70 }, '#f97316'))],
    perks: [['tmA', 'Endoesqueleto', 'Recibes un 10 % menos de daño.', 2, () => { P.armor += 1.2; }], ['tmM', 'Minigun', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Skynet', 'La minigun hace un 30 % más y tienes 50 de vida más.', () => { P.wDmg *= 1.3; P.maxHp += 50; heal(50); }],
    tick(dt) { if (P.nvT800 > 0) P.nvT800 -= dt; }, anims: ['throw', 'power', 'power'] });

  def({ id: 'neo', name: 'Neo', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#111827', hp: 120, speed: 270, melee: true, reach: 78, dmg: 15, rate: 4, weapon: 'Kung fu',
    desc: 'El Elegido de Matrix. Para las balas en el aire, esquiva a cámara lenta y ve el código verde.',
    atk: { t: 'melee', reach: 78, arc: 1.4, c: '#86efac', look: 'punch', combo: 5, finMul: 1.6 },
    ab: ['Parar las balas', 8, 'Levantas la mano: todas las balas de alrededor se paran en el aire y caen (te proteges 1,5 s). Las devuelves en un abanico.', () => { const n = clearShots(P.x, P.y, 320); guard(1.5); zone('dome', P.x, P.y, 160, 1.5, { follow: true, eat: 1, col: '#22c55e', c2: '#dcfce7' }); after(0.4, () => fan(Math.min(14, 4 + n), 1.2, { f: 'bullet', d: 25, c: '#86efac', sp: 1100, r: 3 })); say('No.', '#86efac', 22); }],
    sec: ['Tiempo bala', 9, 'Todo va a cámara lenta 3 s menos tú (los enemigos van muy lentos).', () => { for (const e of foes(P.x, P.y, 600)) e.slow = Math.max(e.slow || 0, 0.85); rep(6, 0.5, () => { for (const e of foes(P.x, P.y, 600)) e.slow = Math.max(e.slow || 0, 0.85); }); zone('field', P.x, P.y, 600, 3, { follow: true, col: '#22c55e', art: 'code' }); }],
    ult: ['El Elegido', 'Ves Matrix: el mundo se vuelve código verde 6 s, cada golpe deforma al enemigo (el doble) y vuelas como Superman contra el más fuerte (200).', () => { zone('field', P.x, P.y, 700, 6, { follow: true, col: '#16a34a', art: 'code' }); buff(6, true, true, true); aura(6, 'glow', '#22c55e'); const e = strong(P.x, P.y, 1, 600)[0]; if (e) { hopTo(e, 26); hurt(e, 200, { kb: 120 }); } say('Él es el Elegido.', '#86efac', 22); }],
    abEvo: ['Más balas', 'Devuelves el doble de balas.', () => after(0.4, () => fan(8, 1.6, { f: 'bullet', d: 25, c: '#86efac', sp: 1100, r: 3 }))],
    ultEvo: ['Smith', 'Al acabar, una onda de código (120 en área).', () => after(6, () => blast(P.x, P.y, 260, 120, { kb: 60 }, '#22c55e'))],
    perks: [['neK', 'Ya sé kung fu', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['neV', 'Esquivar', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Despertar', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['force', 'power', 'lunge'] });

  def({ id: 'eleven', name: 'Eleven', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#f472b6', hp: 105, speed: 250, dmg: 16, rate: 2.6, weapon: 'Telequinesis',
    desc: 'Once, de Stranger Things. Mueve las cosas con la mente, le sangra la nariz al esforzarse y se recupera con gofres Eggo.',
    atk: { t: 'shot', o: { f: 'wave', c: '#ef4444', c2: '#fecaca', sp: 820, r: 8, pierce: 1, kb: 14 }, snd: 'magic' },
    ab: ['Aplastar', 8, 'Aprietas el puño: el enemigo más fuerte cercano se dobla y recibe 140 (le aturdes 1,5 s).', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (!e) return; hurt(e, 140, { stun: 1.5 }); zone('mark', e.x, e.y, 40, 0.5, { col: '#ef4444' }); P.nvNose = 3; }],
    sec: ['Gofres Eggo', 12, 'Te comes un gofre: te curas un 30 %.', () => { H.heal(0.3); pop(P.x, P.y, '🧇', '#fde68a', 22); }],
    ult: ['Cerrar la puerta', 'Levantas los brazos, gritas y empujas con la mente a todo lo que hay en pantalla: los lanzas lejos y los aplastas (220). Te sangra la nariz.', () => { aura(1.2, 'glow', '#ef4444'); P.nvNose = 6; after(0.8, () => { blast(P.x, P.y, 600, 220, { kb: 150, stun: 1 }, '#ef4444'); game.shake = 16; game.flash = 0.3; }); say('¡AAAAAH!', '#fecaca', 26); }],
    abEvo: ['Lanzar', 'Además, el enemigo sale volando contra los demás (60).', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (e) blast(e.x, e.y, 90, 60, { kb: 60 }, '#ef4444', 1); }],
    ultEvo: ['El Vacío', 'Antes del grito, atraes a todos hacia ti.', () => pullAll(P.x, P.y, 600, 0.5)],
    perks: [['elT', 'Telequinesis', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['elA', 'Amigos', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Experimento 011', 'Los poderes hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    tick(dt) { if (P.nvNose > 0) P.nvNose -= dt; }, anims: ['force', 'call', 'power'] });

  def({ id: 'ghostface', name: 'Ghostface', role: 'dano', rare: 'epico', color: '#f8fafc', body: '#111827', hp: 115, speed: 270, melee: true, reach: 70, dmg: 22, rate: 2.6, weapon: 'Cuchillo de caza',
    desc: 'El asesino de Scream. Máscara blanca que grita, un cuchillo, llamadas de teléfono que asustan y aparece donde menos te lo esperas.',
    atk: { t: 'melee', reach: 70, arc: 1.1, c: '#f8fafc', look: 'cut', combo: 3, finMul: 2.2, fx: { poison: 4 } },
    ab: ['Llamada', 9, '«¿Cuál es tu película de miedo favorita?»: llamas al enemigo más fuerte, se asusta y queda débil 5 s (y aturdido 1 s).', () => { const e = strong(P.x, P.y, 1, 520)[0]; if (!e) return; status(e, { weak: 5, stun: 1 }); pop(e.x, e.y, '📞 ¿Hola?', '#f8fafc', 16); }],
    sec: ['Al acecho', 10, 'Te escondes 3 s (invisible) y pegas más fuerte mientras.', () => { P.stealth = Math.max(P.stealth || 0, 3); buff(3, true, true); }],
    ult: ['Scream', 'Desapareces y apareces detrás de 5 enemigos seguidos, apuñalándolos (90 cada uno; remata a los de menos del 30 %).', () => { const L = near(P.x, P.y, 5, 480); L.forEach((e, i) => after(i * 0.28, () => { if (e.dead) return; P.stealth = Math.max(P.stealth || 0, 0.3); hopTo(e, -22); hurt(e, 90, { exec: 0.3 }); })); say('Sorpresa.', '#f8fafc', 22); }],
    abEvo: ['Pánico', 'Asustas también a los de alrededor del objetivo.', () => { const e = strong(P.x, P.y, 1, 520)[0]; if (e) for (const q of foes(e.x, e.y, 120)) stun(q, 1); }],
    ultEvo: ['Secuela', 'Dos apuñaladas más.', () => after(1.5, () => { for (const e of near(P.x, P.y, 2, 300)) { hopTo(e, -22); hurt(e, 90); } })],
    perks: [['gfC', 'Cuchillo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gfS', 'Sigilo', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Reglas del cine de terror', 'El cuchillo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['call', 'vanish', 'vanish'] });

  def({ id: 'kong', name: 'King Kong', role: 'tanque', rare: 'legendario', color: '#a16207', body: '#3b2a1a', hp: 235, speed: 235, r: 20, melee: true, reach: 100, dmg: 26, rate: 1.8, weapon: 'Puños y hacha',
    desc: 'El rey de la Isla Calavera. Un gorila gigante con el hacha hecha de una placa de Godzilla. Golpes enormes y rugidos que tumban.',
    atk: { t: 'melee', reach: 100, arc: 1.6, c: '#fde68a', look: 'heavy', combo: 3, finMul: 2, finFx: { kb: 90, stun: 0.5 } },
    ab: ['Golpe al pecho', 9, 'Te golpeas el pecho y ruges: los de alrededor se asustan 2 s y tú pegas más fuerte 5 s.', () => { for (const e of foes(P.x, P.y, 260)) stun(e, 2); buff(5, true); blast(P.x, P.y, 260, 30, null, '#a16207', 1); game.shake = 10; sfx('roar'); }],
    sec: ['Salto de Kong', 8, 'Saltas lejos y caes con los puños (130, onda que empuja).', () => { const p = aim(300); P.hurtCd = Math.max(P.hurtCd || 0, 0.5); after(0.4, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 160, 130, { kb: 90 }, '#a16207'); game.shake = 12; }); }],
    ult: ['El hacha de Kong', 'Sacas el hacha de la placa de Godzilla: se carga de energía atómica azul y das un golpe giratorio enorme (280) y una onda azul que sigue (120).', () => { aura(1, 'spark', '#38bdf8'); after(0.6, () => { blast(P.x, P.y, 220, 280, { kb: 120 }, '#38bdf8'); lineHit(P.x, P.y, P.angle, 600, 40, 120); zone('beam', P.x, P.y, 40, 0.6, { a: P.angle, len: 600, col: '#38bdf8' }); game.shake = 16; }); say('¡RAAAAWR!', '#bae6fd', 26); }],
    abEvo: ['Rey', 'El rugido también hace daño (60).', () => blast(P.x, P.y, 260, 60, null, '#a16207', 1)],
    ultEvo: ['Guantelete', 'Durante 6 s después del hachazo pegas más.', () => after(0.6, () => buff(6, true, true))],
    perks: [['kgF', 'Fuerza titánica', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['kgP', 'Piel dura', '+35 de vida máxima.', 2, () => { P.maxHp += 35; heal(35); }]],
    leg: ['Rey de la Isla Calavera', 'Los golpes hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['roar', 'charge', 'spin'] });

  def({ id: 'ghidorah', name: 'King Ghidorah', role: 'dano', rare: 'legendario', color: '#eab308', body: '#a16207', hp: 200, speed: 230, r: 20, dmg: 9, rate: 6, range: 520, weapon: 'Rayos de gravedad',
    desc: 'El dragón dorado de tres cabezas. Cada cabeza dispara su propio rayo de gravedad, sus alas levantan tormentas y se regenera.',
    atk: () => GH(),
    ab: ['Tres rayos', 8, 'Las tres cabezas disparan a la vez un rayo de gravedad 1,2 s hacia donde apuntas (en abanico).', () => { for (let k = -1; k <= 1; k++) zone('beam', P.x, P.y, 10, 1.2, { a: P.angle + k * 0.2, len: 500, col: '#facc15', c2: '#fff', beamDps: 70 }); sfx('beam'); }],
    sec: ['Alas de tormenta', 10, 'Bates las alas: un vendaval empuja a todos lejos y caen rayos de las alas (50).', () => { pushAll(P.x, P.y, 260, 150, 0.6); blast(P.x, P.y, 260, 50, null, '#facc15'); for (let k = 0; k < 3; k++) { const e = near(P.x, P.y, 3, 300)[k]; if (e) lightningAt(e.x, e.y, 15 * P.wDmg); } }],
    ult: ['El emperador del cielo', 'Despegas y lo cubres todo de una tormenta dorada 7 s: rayos de gravedad caen sobre los enemigos sin parar (45 en área cada 0,35 s) y te regeneras.', () => { zone('storm', P.x, P.y, 420, 7, { follow: true, col: '#a16207' }); P.regen = (P.regen || 0) + 6; after(7, () => { P.regen -= 6; }); rep(20, 0.35, () => { const e = near(P.x, P.y, 5, 480)[Math.floor(Math.random() * 5)] || near(P.x, P.y, 1, 480)[0]; if (e) { lightningAt(e.x, e.y, 30 * P.wDmg); } }); say('¡KIKIKIKIKI!', '#fde047', 24); }],
    abEvo: ['Rayos que levantan', 'Los rayos hacen flotar a los enemigos (aturden 0,5 s).', () => { for (const e of foes(P.x, P.y, 500)) if (Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), P.angle)) < 0.35) stun(e, 0.5); }],
    ultEvo: ['Ichi, Ni y San', 'Las tres cabezas rugen al empezar (aturden 1,5 s a todos cerca).', () => { for (const e of foes(P.x, P.y, 300)) stun(e, 1.5); }],
    perks: [['kgR', 'Regeneración', '+2 de vida por segundo.', 2, () => { P.regen = (P.regen || 0) + 2; }], ['kgG', 'Gravedad', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Monstruo Cero', 'Los rayos hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['roar', 'roar', 'power'] });
  const GH0 = NV.basic({ t: 'shot', o: { f: 'bolt', c: '#facc15', c2: '#fff', sp: 1200, r: 4 }, n: 3, cone: 0.3, snd: 'zap' });
  function GH() { return GH0(); }

  def({ id: 'mothra', name: 'Mothra', role: 'apoyo', rare: 'legendario', color: '#fb923c', body: '#facc15', hp: 160, speed: 250, r: 20, dmg: 12, rate: 3, range: 520, weapon: 'Polvo de escamas',
    desc: 'La reina de los monstruos. Alas naranjas con ojos azules, polvo brillante que cura a los aliados y ciega a los enemigos.',
    atk: { t: 'shot', o: { f: 'orb', c: '#fde047', c2: '#fff7ed', sp: 700, r: 6, homing: 3 }, snd: 'magic' },
    ab: ['Polvo de escamas', 9, 'Sueltas una nube de polvo dorado 5 s: cura al equipo (10/s) y frena y daña a los enemigos (15/s).', () => zone('field', P.x, P.y, 160, 5, { col: '#fde047', c2: '#fff7ed', heal: 10, dps: 15, slow: 0.5, art: 'dust' })],
    sec: ['Rayos de las antenas', 8, 'Dos rayos azules de las antenas cruzados hacia delante (90).', () => { for (const k of [-0.12, 0.12]) beam(P.angle + k, 460, 8, 90, { stun: 0.4 }, '#38bdf8', 0.35); }],
    ult: ['Luz de la reina', 'Te elevas y te llenas de luz 6 s: un pilar de luz cura a todo el equipo un 40 % y quema a los enemigos de alrededor (40/s).', () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.4)); zone('field', P.x, P.y, 260, 6, { follow: true, col: '#fbbf24', c2: '#fff', dps: 40, art: 'dust' }); aura(6, 'glow', '#fde047'); say('¡Mothra!', '#fde68a', 24); }],
    abEvo: ['Polvo denso', 'La nube es un 40 % más grande.', () => { for (const z of mine('field')) if (z.art === 'dust') z.r *= 1.4; }],
    ultEvo: ['Huevo', 'Si un aliado cae durante la ulti, se queda con 1 de vida.', () => { for (const Q of players) Q.shield = Math.max(Q.shield || 0, 3); }],
    perks: [['mtA', 'Alas', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }], ['mtL', 'Luz', 'Las curas son un 25 % mayores (+15 % de daño).', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Reina de los monstruos', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['call', 'power', 'power'] });

  // ================================================ Internet
  def({ id: 'skibidi', name: 'Skibidi Toilet', role: 'dano', rare: 'raro', color: '#f8fafc', body: '#e5e7eb', hp: 120, speed: 250, dmg: 12, rate: 3.2, weapon: 'Canción',
    desc: 'Una cabeza que canta saliendo de un váter. Notas que atontan, cisternazos y un ejército de váteres.',
    atk: { t: 'shot', o: { f: 'note', c: '#a855f7', c2: '#fff', sp: 760, r: 7 }, snd: 'note' },
    ab: ['Cisterna', 8, 'Tiras de la cadena: un remolino de agua que absorbe a los de alrededor 2 s y los escupe (80).', () => zone('vortex', P.x, P.y, 160, P.evoAb ? 2.8 : 2, { follow: true, pull: 200, col: '#38bdf8', c2: '#e0f2fe', boomAt: P.evoAb ? 2.7 : 1.9, boomR: 160, boomD: P.evoAb ? 120 : 80, boomFx: { kb: 100 } })],
    sec: ['¡Skibidi dop dop!', 10, 'Cantas a todo volumen: los de delante se quedan bailando 2,5 s.', () => { cone(260, 1.2, 30, { stun: 2.5 }); for (let k = 0; k < 5; k++) shot(P.angle + rand(-0.5, 0.5), { f: 'note', d: 0, c: '#a855f7', sp: 400, r: 7, life: 0.6, pierce: 99 }); }],
    ult: ['El Gran Váter', 'Llega el ejército: 6 váteres cantores que persiguen y muerden 10 s (30), y el G-Toilet gigante cae del cielo (140).', () => { pet('toilet', 6, 10, { r: 11, bite: 30, seek: 300, col: '#e5e7eb' }); const p = aim(200); zone('mark', p.x, p.y, 160, 1, { col: '#a855f7', boomAt: 0.95, boomR: 160, boomD: 140, boomFx: { stun: 1 } }); say('Skibidi dop dop dop yes yes', '#e9d5ff', 18); }],
    abEvo: ['Cisterna doble', 'El remolino dura más y hace más.'],
    ultEvo: ['Más váteres', 'Salen 3 más.', () => pet('toilet', 3, 10, { r: 11, bite: 30, seek: 300, col: '#e5e7eb' })],
    perks: [['skC', 'Voz potente', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['skP', 'Porcelana', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['G-Toilet', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['spin', 'notes', 'call'] });

  def({ id: 'nyan', name: 'Nyan Cat', role: 'dano', rare: 'raro', color: '#f472b6', body: '#9ca3af', hp: 100, speed: 290, dmg: 8, rate: 6, weapon: 'Arcoíris',
    desc: 'El gato con cuerpo de galleta que vuela dejando un arcoíris y una música que no se va de la cabeza.',
    atk: { t: 'shot', o: { f: 'star', c: '#fde047', c2: '#fff', sp: 900, r: 5 }, snd: 'note' },
    ab: ['Estela de arcoíris', 7, 'Vuelas muy rápido hacia delante dejando un arcoíris que hace daño a quien lo toca 4 s (30/s).', () => { const a = P.angle, x = P.x, y = P.y; dash(300, 40, null, '#f472b6', 30); for (let k = 0; k < 6; k++) zone('field', x + Math.cos(a) * k * 50, y + Math.sin(a) * k * 50, 28, 4, { col: ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'][k], dps: 30, art: 'rainbow' }); }],
    sec: ['Nyan nyan nyan', 10, 'La canción suena 4 s: los enemigos de alrededor se quedan embobados (aturdidos) y tú ganas velocidad.', () => { for (const e of foes(P.x, P.y, 220)) stun(e, 2); buff(4, false, true); pop(P.x, P.y, '♪ nyan ♪', '#f9a8d4', 18); }],
    ult: ['Nyan infinito', 'Vuelas en círculo 6 s dejando un aro de arcoíris que gira y corta a todo (35/s) mientras llueven estrellas (40).', () => { zone('vortex', P.x, P.y, 220, 6, { follow: true, dps: 35, col: '#f472b6', c2: '#fde047', art: 'rainbowring' }); rep(12, 0.5, () => rain(2, 40, 40, null, '#fde047', 0.4)); say('NYAN NYAN NYAN', '#f9a8d4', 22); }],
    abEvo: ['Arcoíris largo', 'La estela dura el doble.', () => { for (const z of mine('field')) if (z.art === 'rainbow') z.life *= 2; }],
    ultEvo: ['Estrellas', 'Caen el doble de estrellas.', () => rep(12, 0.5, () => rain(2, 40, 40, null, '#fde047', 0.4))],
    perks: [['nyR', 'Arcoíris', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['nyV', 'Velocidad', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Meme eterno', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['charge', 'notes', 'spin'] });
})();
