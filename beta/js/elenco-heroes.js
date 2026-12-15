'use strict';
// =============================================================== Elenco · héroes (Marvel y DC)
// Kits con el motor de elenco.js. Loki lleva la variante «Dios de las Historias» como skin (final de la temporada 2).
(() => {
  const { def, hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const aim = d => H.aim(d);
  const hopTo = (e, back) => { const a = Math.atan2(P.y - e.y, P.x - e.x); const x = e.x + Math.cos(a) * (back || 30), y = e.y + Math.sin(a) * (back || 30); if (!obstacleAt(x, y)) { P.x = clamp(x, P.r, WORLD.w - P.r); P.y = clamp(y, P.r, WORLD.h - P.r); } P.angle = Math.atan2(e.y - P.y, e.x - P.x); P.hurtCd = Math.max(P.hurtCd || 0, 0.3); };
  const pet = (art, n, life, o) => { for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.9; zone('pet', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, o.r || 14, life, Object.assign({ art, seek: 250, bite: 26, bev: 0.5, a: P.angle }, o)); } };
  const charm = (e, t) => { if (!big(e)) { e.charm = Math.max(e.charm || 0, t); pop(e.x, e.y, '♥', '#4ade80', 16); } };

  // ================================================ Marvel
  // Black Panther: el traje guarda la energía de los golpes que recibe y la suelta de golpe
  def({ id: 'pantera', name: 'Black Panther', role: 'dano', rare: 'legendario', color: '#a78bfa', body: '#111827', hp: 140, speed: 270, melee: true, reach: 82, dmg: 15, rate: 3.6, weapon: 'Garras de vibranio',
    desc: 'El rey de Wakanda. El traje de vibranio absorbe la energía de los golpes (y de sus propios zarpazos) y la devuelve en una onda morada.',
    atk: { t: 'melee', reach: 82, arc: 1.5, c: '#c4b5fd', look: 'cut', combo: 3, finMul: 1.7, on: () => { P.nvKin = Math.min(100, (P.nvKin || 0) + 4); } },
    ab: ['Descarga cinética', 8, 'Sueltas toda la energía guardada en una onda morada (40 + 2 por cada punto de energía) que empuja.', () => { const k = P.nvKin || 0; blast(P.x, P.y, 130 + k, 40 + k * 2, { kb: 30, stun: 0.3 }, '#a78bfa'); pushAll(P.x, P.y, 130 + k, 60); P.nvKin = 0; game.shake = 6 + k / 15; sfx('boom'); }],
    sec: ['Salto de pantera', 7, 'Saltas sobre el enemigo más fuerte cercano y le clavas las garras (90, lo deja débil 4 s).', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (!e) return blink(200); hopTo(e, 26); hurt(e, 90, { weak: 4, kb: 14 }); P.nvKin = Math.min(100, (P.nvKin || 0) + 15); sfx('claw'); }],
    ult: ['Rey de Wakanda', 'El traje brilla 8 s: la energía se llena sola, recibes la mitad de daño y cada zarpazo suelta una onda pequeña. Al acabar, gran descarga (180).', () => { P.nvKing = 8; P.nvKin = 100; aura(8, 'spark', '#a78bfa'); P.armor += 3; say('¡WAKANDA POR SIEMPRE!', '#c4b5fd', 22); after(8, () => { P.armor -= 3; blast(P.x, P.y, 230, 180, { kb: 40 }, '#c4b5fd'); P.nvKin = 0; game.shake = 12; }); }],
    abEvo: ['Ecos de vibranio', 'La descarga se repite 0,4 s después con la mitad de daño.', () => after(0.4, () => blast(P.x, P.y, 160, 40, null, '#a78bfa'))],
    ultEvo: ['Hierba en forma de corazón', 'Al empezar te curas un 30 %.', () => H.heal(0.3)],
    perks: [['bpK', 'Vibranio reforzado', 'Guardas un 50 % más de energía al recibir golpes.', 2, () => { P.nvKinMul = (P.nvKinMul || 1) * 1.5; }], ['bpS', 'Sigilo de Wakanda', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Los Ancestros', 'Las garras hacen un 30 % más y guardan el doble de energía.', () => { P.wDmg *= 1.3; P.nvKinMul = (P.nvKinMul || 1) * 2; }],
    tick(dt) { if (P.nvKing > 0) { P.nvKing -= dt; P.nvKin = 100; } if ((P._nvHp || P.hp) > P.hp) P.nvKin = Math.min(100, (P.nvKin || 0) + (P._nvHp - P.hp) * 1.5 * (P.nvKinMul || 1)); P._nvHp = P.hp; },
    bar: () => [(P.nvKin || 0) / 100, '#a78bfa', 'Energía cinética'], anims: ['power', 'roar', 'lunge'] });

  // Bruja Escarlata: magia del caos que se acumula en los enemigos y los hechiza
  def({ id: 'bruja', name: 'Bruja Escarlata', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#7f1d1d', hp: 110, speed: 245, dmg: 9, rate: 6, range: 420, weapon: 'Magia del caos',
    desc: 'Wanda Maximoff. Rayos de magia del caos que no fallan y un hechizo que reescribe la realidad.',
    atk: { t: 'beam', c: '#ef4444', len: 420, w: 8, fx: { mark: 2 } },
    ab: ['Hechizo del caos', 9, 'Los enemigos marcados flotan, se encogen de miedo y caen (70) aturdidos 1,2 s.', () => { let n = 0; for (const e of foes(P.x, P.y, 600)) if (e.nvMark > game.t || n < 3) { n++; zone('mark', e.x, e.y, 34, 0.6, { boomAt: 0.55, boomR: 40, boomD: 70, boomFx: { stun: 1.2 }, col: '#ef4444' }); } sfx('magic'); }],
    sec: ['Hex', 10, 'Hechizas a 3 enemigos: luchan a tu lado 6 s.', () => { for (const e of near(P.x, P.y, 3, 420)) charm(e, 6); say('Hex', '#fca5a5'); }],
    ult: ['No más mutantes', 'Una ola roja sale de ti y lo cubre todo: 200 a todos en pantalla y los débiles desaparecen en polvo rojo.', () => { zone('field', P.x, P.y, 60, 1.2, { col: '#dc2626', c2: '#fecaca', grow: 700 }); after(0.5, () => { blast(P.x, P.y, 650, 200, { exec: 0.25, kb: 30 }, '#ef4444'); game.flash = 0.4; game.shake = 14; }); say('No más mutantes.', '#fecaca', 22); }],
    abEvo: ['Caos persistente', 'Los que caen quedan marcados de nuevo.', () => { for (const e of foes(P.x, P.y, 600)) e.nvMark = game.t + 2; }],
    ultEvo: ['Darkhold', 'Después de la ola, 6 rayos del caos a los más fuertes (120).', () => after(1, () => { for (const e of strong(P.x, P.y, 6, 650)) hurt(e, 120, { stun: 0.4 }); })],
    perks: [['wsC', 'Caos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wsR', 'Westview', 'Hex se recarga un 20 % antes.', 2, () => { P.cdMult *= 0.9; }]],
    leg: ['Ser del caos', 'El rayo es un 40 % más fuerte y llega más lejos.', () => { P.wDmg *= 1.4; P.reachMult = (P.reachMult || 1) * 1.2; }],
    anims: ['cast', 'power', 'castp'] });

  // Loki (normal): ilusiones, puñales y cambio de forma. Variante «Dios de las Historias» con las ramas del tiempo.
  def({ id: 'loki', name: 'Loki', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#166534', hp: 115, speed: 260, dmg: 12, rate: 3.6, weapon: 'Puñales',
    desc: 'El dios del engaño. Lanza puñales, deja copias suyas que explotan y cambia de sitio con ellas.',
    skinName: 'Loki', skinDesc: 'El Loki de siempre: cuernos dorados, puñales e ilusiones.',
    atk: { t: 'shot', o: { f: 'knife', c: '#86efac', c2: '#facc15', sp: 900, r: 5 }, n: 2, cone: 0.14, snd: 'knife' },
    ab: ['Ilusión', 8, 'Dejas una copia tuya que atrae a los enemigos 4 s y explota en llamas verdes (90). Tú te vuelves invisible 1,5 s.', () => { const z = zone('pet', P.x, P.y, 16, 4, { art: 'lokiclone', col: '#22c55e', taunt: 1, boomAt: 3.9, boomR: 130, boomD: 90 }); P.stealth = Math.max(P.stealth || 0, 1.5); blink(120); sfx('smoke'); }],
    sec: ['Cambio de sitio', 6, 'Cambias de sitio con tu última ilusión y aturdes a los de alrededor (40).', () => { const c = mine('pet').filter(z => z.art === 'lokiclone').pop(); if (!c) return blink(220); const x = P.x, y = P.y; P.x = c.x; P.y = c.y; c.x = x; c.y = y; blast(P.x, P.y, 110, 40, { stun: 0.8 }, '#22c55e'); }],
    ult: ['Glorioso propósito', 'Salen 5 Lokis variantes (Kid Loki, el Loki cocodrilo, el Loki presidente, Sylvie y el clásico) que luchan 10 s.', () => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5; zone('pet', P.x + Math.cos(a) * 50, P.y + Math.sin(a) * 50, k === 1 ? 13 : 15, 10, { art: 'lokivar', v: k, seek: 260, bite: 34, bev: 0.5, col: '#22c55e', a }); } say('¡Glorioso propósito!', '#86efac', 22); sfx('magic'); }],
    abEvo: ['Dos ilusiones', 'Sale una segunda ilusión al otro lado.', () => { const a = P.angle + Math.PI / 2; zone('pet', P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 80, 16, 4, { art: 'lokiclone', col: '#22c55e', boomAt: 3.9, boomR: 130, boomD: 90 }); }],
    ultEvo: ['Variantes furiosas', 'Las variantes estallan al acabar (80).', () => after(9.9, () => { for (const z of mine('pet')) if (z.art === 'lokivar') blast(z.x, z.y, 90, 80, null, '#22c55e', 1); })],
    perks: [['lkD', 'Puñales afilados', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lkE', 'Embaucador', 'La ilusión se recarga un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
    leg: ['Rey de Asgard', 'Lanzas un puñal más y haces un 25 % más de daño.', () => { P.extraProj = (P.extraProj || 0) + 1; P.wDmg *= 1.25; }],
    anims: ['vanish', 'call', 'force'],
    skins: [{ id: 'nvlokit', name: 'Loki, Dios de las Historias', short: 'Dios de las Historias', color: '#4ade80', body: '#14532d', weapon: 'Ramas del tiempo',
      desc: 'El final de la temporada 2: Loki en el trono al final del Telar, sosteniendo las ramas del tiempo con las manos. Hilos verdes que salen de él como raíces.',
      atk: { t: 'beam', c: '#4ade80', len: 460, w: 6, fx: { slow: 0.6 } },
      ab: ['Tejer una rama', 9, 'Una rama del tiempo brota del suelo hacia donde apuntas, enreda y frena a los que toca 5 s (30 por segundo).', () => { const a = P.angle; for (let k = 1; k <= 5; k++) zone('field', P.x + Math.cos(a) * k * 80, P.y + Math.sin(a) * k * 80, 52, 5, { col: '#22c55e', c2: '#bbf7d0', sym: '⌇', dps: 30, slow: 0.7 }); sfx('magic'); }],
      sec: ['Podar', 9, 'Cortas la rama de un enemigo: el más fuerte cercano se queda en el sitio 2 s y recibe 140.', () => { const e = strong(P.x, P.y, 1, 480)[0]; if (!e) return; hurt(e, 140, { stun: 2 }); zone('mark', e.x, e.y, 46, 0.6, { col: '#4ade80' }); }],
      ult: ['Sostener el Telar', 'Te sientas en el trono 7 s: no te puedes mover, pero recibes la mitad de daño y las ramas del tiempo (raíces verdes) salen hacia todos los enemigos de la pantalla (40 por segundo, frenan). Acaba con un pulso que los congela en el tiempo 2 s.', () => { P.nvThrone = 7; P.armor += 4; zone('field', P.x, P.y, 640, 7, { follow: true, col: '#16a34a', c2: '#bbf7d0', dps: 40, slow: 0.6, art: 'telar' }); say('Por todos nosotros.', '#bbf7d0', 22); after(7, () => { P.armor -= 4; P.nvThrone = 0; blast(P.x, P.y, 640, 60, { stun: 2 }, '#4ade80'); game.flash = 0.3; }); }],
      abEvo: ['Ramas que florecen', 'La rama hace un 50 % más de daño.', () => { for (const z of mine('field')) if (z.sym === '⌇') z.dps *= 1.5; }],
      ultEvo: ['Dios de las Historias', 'El pulso final hace 160 de daño.', () => after(7.05, () => blast(P.x, P.y, 640, 160, null, '#4ade80', 1))],
      perks: [['lgR', 'Raíces profundas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lgT', 'Tiempo sin fin', 'Las ramas se recargan un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
      leg: ['El Telar', 'Las ramas del tiempo hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
      tick(dt) { if (P.nvThrone > 0) { P.nvThrone -= dt; P.vx = 0; P.vy = 0; P.x = P._nvTx ?? P.x; P.y = P._nvTy ?? P.y; } else { P._nvTx = P.x; P._nvTy = P.y; } } }] });

  // Venom: el simbionte crece cuanto más come
  def({ id: 'venom', name: 'Venom', role: 'tanque', rare: 'legendario', color: '#e5e7eb', body: '#0b0b0f', hp: 185, speed: 245, melee: true, reach: 92, dmg: 17, rate: 2.6, weapon: 'Simbionte',
    desc: 'Eddie Brock y el simbionte. Zarcillos negros, una lengua enorme y hambre: crece cada vez que se come a un enemigo.',
    atk: { t: 'melee', reach: 92, arc: 1.7, c: '#0b0b0f', c2: '#e5e7eb', look: 'heavy', combo: 3, finMul: 1.8, finFx: { kb: 30 } },
    ab: ['Zarcillos', 8, 'Lanzas zarcillos en abanico que atraen a los enemigos hacia ti (55).', () => { for (let k = -2; k <= 2; k++) lineHit(P.x, P.y, P.angle + k * 0.25, 300, 22, 55, { pull: { x: P.x, y: P.y, f: 0.7 } }); for (let k = -2; k <= 2; k++) zone('beam', P.x, P.y, 5, 0.35, { a: P.angle + k * 0.25, len: 300, col: '#111827' }); sfx('boomer'); }],
    sec: ['¡Somos Venom!', 10, 'Muerdes al de delante: si le queda menos del 35 % de vida, te lo comes, te curas 25 y creces un poco (hasta 5 veces).', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 110)[0]; if (!e) return; const kill = e.hp < e.maxHp * 0.35 && !big(e); hurt(e, kill ? e.hp + 1 : 90, { exec: 0.35 }); if (kill) { heal(25); P.nvGrow = Math.min(5, (P.nvGrow || 0) + 1); P.maxHp += 6; pop(e.x, e.y, '¡ÑAM!', '#e5e7eb', 20); } sfx('bite'); }],
    ult: ['Simbionte desatado', 'El simbionte se expande 8 s: pegas en todo tu alrededor, robas vida y los zarcillos atrapan a los que se acercan.', () => { P.nvFeral = 8; aura(8, 'flame', '#1f2937'); buff(8, true, true); P.lifesteal = (P.lifesteal || 0) + 0.12; zone('dome', P.x, P.y, 150, 8, { follow: true, col: '#111827', c2: '#e5e7eb', pulse: 0.6, pr: 150, pd: 35, pfx: { pull: { x: 0, y: 0, f: 0 } } }); say('¡SOMOS VENOM!', '#f8fafc', 24); after(8, () => { P.lifesteal -= 0.12; }); }],
    abEvo: ['Zarcillos espinosos', 'Los zarcillos aturden 0,6 s.', () => { for (const e of foes(P.x, P.y, 300)) if (Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), P.angle)) < 0.6) stun(e, 0.6); }],
    ultEvo: ['Hambre', 'Al empezar te comes a los más débiles cerca (hasta 3).', () => { for (const e of foes(P.x, P.y, 200).filter(e => !big(e) && e.hp < e.maxHp * 0.5).slice(0, 3)) hurt(e, e.hp + 1); }],
    perks: [['vnH', 'Hambre', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }], ['vnF', 'Fauces', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Rey de los simbiontes', 'Robas vida con cada golpe y los golpes hacen un 25 % más.', () => { P.lifesteal = (P.lifesteal || 0) + 0.08; P.wDmg *= 1.25; }],
    tick(dt) { if (P.nvFeral > 0) P.nvFeral -= dt; P.nvSize = 1 + (P.nvGrow || 0) * 0.04 + (P.nvFeral > 0 ? 0.15 : 0); },
    bar: () => [(P.nvGrow || 0) / 5, '#e5e7eb', 'Tamaño'], anims: ['throw', 'roar', 'lunge'] });

  // Rocket y Groot: Rocket dispara, Groot protege
  def({ id: 'rocket', name: 'Rocket y Groot', role: 'apoyo', rare: 'epico', color: '#ea580c', body: '#7c4a2d', hp: 140, speed: 240, dmg: 8, rate: 9, range: 560, weapon: 'Cañón enorme',
    desc: 'Un mapache con un cañón demasiado grande y un árbol que solo sabe decir «Yo soy Groot». Rocket dispara y Groot protege.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fb923c', c2: '#fff7ed', sp: 1100, r: 3.5 }, cone: 0.1, snd: 'rifle' },
    ab: ['Raíces de Groot', 9, 'Groot clava las raíces: un muro de madera delante que para a los enemigos 5 s y les hace daño al tocarlo (25/s).', () => { const p = aim(110); zone('wall', p.x, p.y, 20, 5, { a: P.angle, len: 180, col: '#7c4a2d', dps: 25, blockFoes: 1 }); say('Yo soy Groot.', '#a3e635'); sfx('wall'); }],
    sec: ['Bomba de gravedad', 12, 'Rocket tira una bomba que aspira a los de alrededor 1,5 s y luego revienta (120).', () => { const p = aim(320); zone('vortex', p.x, p.y, 130, 1.6, { pull: 220, col: '#a855f7', c2: '#f3e8ff', sym: '◉', boomAt: 1.5, boomR: 140, boomD: 120 }); sfx('throw'); }],
    ult: ['¡Soy Groot!', 'Groot se hace gigante 8 s: abraza al equipo (cura 12 por segundo y protege) y aplasta a los de alrededor. Rocket dispara desde su hombro el doble de rápido.', () => { P.nvGroot = 8; buff(8, false, false, true); aura(8, 'glow', '#84cc16'); zone('dome', P.x, P.y, 140, 8, { follow: true, col: '#65a30d', c2: '#ecfccb', heal: 12, pulse: 1, pr: 140, pd: 40, pfx: { kb: 30 } }); say('¡YO SOY GROOT!', '#bef264', 24); }],
    abEvo: ['Corteza dura', 'El muro dura 3 s más.', () => { for (const z of mine('wall')) z.life += 3; }],
    ultEvo: ['Flor de Groot', 'Al acabar, Groot suelta esporas que curan un 20 % a todo el equipo.', () => after(8, () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.2)); })],
    perks: [['rkB', 'Más balas', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['rkG', 'Raíz profunda', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Guardianes de la Galaxia', 'Las balas atraviesan a 1 enemigo y haces un 25 % más.', () => { P.pierce += 1; P.wDmg *= 1.25; }],
    tick(dt) { if (P.nvGroot > 0) P.nvGroot -= dt; }, anims: ['plant', 'call', 'throw'] });

  // Tormenta: el tiempo cambia a su alrededor
  def({ id: 'tormenta', name: 'Tormenta', role: 'dano', rare: 'epico', color: '#e0f2fe', body: '#111827', hp: 115, speed: 260, dmg: 13, rate: 3.2, weapon: 'Rayos',
    desc: 'Ororo Munroe, de los X-Men. Controla el tiempo: rayos, viento y granizo. Sus ojos se vuelven blancos al usar el poder.',
    atk: (() => { const f = NV.basic({ t: 'shot', o: { f: 'bolt', c: '#bae6fd', c2: '#fff', sp: 1400, r: 4, chain: 2 }, snd: 'zap' }); return f; })(),
    ab: ['Ciclón', 9, 'Un torbellino de viento avanza hacia donde apuntas, arrastra a los enemigos y los lanza por los aires (25/s, al final 70).', () => { const a = P.angle; zone('vortex', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, 70, 3, { vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, pull: 160, dps: 25, col: '#bae6fd', c2: '#fff', sym: '🌀', boomAt: 2.9, boomR: 100, boomD: 70, boomFx: { stun: 1 } }); sfx('spin'); }],
    sec: ['Granizo', 10, 'Cae granizo en una zona 4 s: frena y hace 30 por segundo.', () => { const p = aim(300); zone('storm', p.x, p.y, 140, 4, { col: '#e0f2fe', dps: 30, slow: 0.6 }); rain(8, 40, 20, { slow: 0.5 }, '#e0f2fe', 0.3); }],
    ult: ['Diosa de la tormenta', 'Flotas 8 s: una tormenta te sigue y cada medio segundo cae un rayo en un enemigo (60 en área).', () => { aura(8, 'spark', '#bae6fd'); zone('storm', P.x, P.y, 320, 8, { follow: true, col: '#94a3b8' }); rep(16, 0.5, () => { const e = near(P.x, P.y, 1, 420)[0]; if (e) { lightningAt(e.x, e.y, 40 * P.wDmg); stun(e, 0.3); } }); say('¡Diosa de la tormenta!', '#e0f2fe', 22); }],
    abEvo: ['Ojo del huracán', 'El ciclón es un 40 % más grande.', () => { for (const z of mine('vortex')) z.r *= 1.4; }],
    ultEvo: ['Rayos dobles', 'Caen dos rayos cada vez.', () => rep(16, 0.5, () => { const e = near(P.x, P.y, 2, 420)[1]; if (e) lightningAt(e.x, e.y, 30 * P.wDmg); })],
    perks: [['stR', 'Rayos en cadena', 'Los rayos saltan a 1 enemigo más.', 2, () => { P.nvChain = (P.nvChain || 0) + 1; }], ['stV', 'Viento a favor', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Omega', 'Los rayos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['cast', 'power', 'castp'] });

  // Magneto: hace levitar el metal y lo usa como arma
  def({ id: 'magneto', name: 'Magneto', role: 'tanque', rare: 'legendario', color: '#a855f7', body: '#b91c1c', hp: 160, speed: 235, dmg: 14, rate: 2.8, weapon: 'Magnetismo',
    desc: 'El amo del magnetismo. Lanza trozos de metal, desvía las balas y arranca el metal del suelo.',
    atk: { t: 'shot', o: { f: 'cube', c: '#94a3b8', c2: '#e9d5ff', sp: 720, r: 7, pierce: 1 }, snd: 'throw' },
    ab: ['Campo magnético', 9, 'Las balas enemigas de alrededor se paran en el aire y vuelven contra quien las disparó (25 cada una).', () => { const n = clearShots(P.x, P.y, 260); for (let k = 0; k < n; k++) { const e = near(P.x, P.y, 1, 600)[0]; if (e) shot(Math.atan2(e.y - P.y, e.x - P.x) + rand(-0.2, 0.2), { f: 'bullet', d: 25, c: '#c084fc', r: 4, sp: 900 }); } zone('dome', P.x, P.y, 200, 2.5, { follow: true, eat: 1, col: '#a855f7', c2: '#f3e8ff' }); sfx('magic'); }],
    sec: ['Atracción', 9, 'Atraes a todos los enemigos de una zona hacia un punto y los aplastas entre ellos (80).', () => { const p = aim(280); pullAll(p.x, p.y, 200, 0.85, 0.6); blast(p.x, p.y, 80, 80, null, '#a855f7'); }],
    ult: ['Puente de metal', 'Arrancas una viga de metal enorme del suelo y la barres a tu alrededor 3 veces (90 cada vuelta).', () => { const z = zone('beam', P.x, P.y, 26, 3, { follow: true, a: P.angle, len: 300, col: '#94a3b8', c2: '#e9d5ff' }); z.onTick = q => { q.a += 6.3 / 1.05 * (1 / 60); }; rep(3, 1, () => blast(P.x, P.y, 300, 90, { kb: 50 }, '#a855f7')); say('¡Tú no puedes con el magnetismo!', '#e9d5ff', 20); game.shake = 10; }],
    abEvo: ['Polos opuestos', 'Al acabar el campo, empuja a todos lejos.', () => after(2.5, () => pushAll(P.x, P.y, 220, 140, 0.5))],
    ultEvo: ['Lluvia de metal', 'Al final caen 8 vigas en los enemigos (90).', () => after(3, () => rain(8, 60, 90, { stun: 0.5 }, '#94a3b8', 0.4))],
    perks: [['mgM', 'Más metal', 'Los trozos atraviesan a 1 enemigo más.', 2, () => { P.pierce += 1; }], ['mgH', 'Casco', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Señor del magnetismo', 'Los trozos de metal hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['force', 'power', 'castp'] });

  // Ghost Rider: mirada de penitencia y cadena en llamas
  def({ id: 'ghostrider', name: 'Ghost Rider', role: 'dano', rare: 'legendario', color: '#f97316', body: '#111827', hp: 145, speed: 250, melee: true, reach: 140, dmg: 16, rate: 2.4, weapon: 'Cadena en llamas',
    desc: 'El Espíritu de la Venganza: una calavera en llamas con una cadena ardiente. Su mirada hace sentir a los enemigos todo el daño que han hecho.',
    atk: { t: 'melee', reach: 140, arc: 1.2, c: '#f97316', look: 'fire', combo: 3, finMul: 1.7, fx: { burn: 6, bt: 2 } },
    ab: ['Mirada de penitencia', 10, 'Miras fijamente al enemigo más fuerte: se queda quieto 2 s y recibe 60 + un 25 % de la vida que le falta... a ti.', () => { const e = strong(P.x, P.y, 1, 400)[0]; if (!e) return; const d = 60 + (P.maxHp - P.hp) * 1.5; hurt(e, big(e) ? d * 0.6 : d, { stun: 2, burn: 10 }); zone('beam', P.x, P.y, 5, 0.8, { a: Math.atan2(e.y - P.y, e.x - P.x), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#fb923c' }); say('Mira a mis ojos.', '#fdba74'); }],
    sec: ['Rastro de fuego', 8, 'Te lanzas hacia delante dejando un camino de fuego que quema 4 s (30/s).', () => { const a = P.angle, x = P.x, y = P.y; dash(240, 50, { burn: 10 }, '#f97316', 30); for (let k = 0; k < 5; k++) zone('field', x + Math.cos(a) * k * 50, y + Math.sin(a) * k * 50, 36, 4, { col: '#f97316', c2: '#fde047', dps: 30 }); }],
    ult: ['La moto del infierno', 'Te subes a la moto en llamas 6 s: vas mucho más rápido, atropellas (60) y dejas un rastro de fuego. Al bajar, la cadena gira a tu alrededor (150).', () => { P.nvBike = 6; buff(6, false, true); aura(6, 'flame', '#f97316'); say('¡VENGANZA!', '#fdba74', 24); after(6, () => blast(P.x, P.y, 200, 150, { burn: 15 }, '#f97316')); }],
    abEvo: ['Penitencia en grupo', 'La mirada alcanza también a los 3 más cercanos (la mitad).', () => { for (const e of near(P.x, P.y, 3, 300)) hurt(e, 40, { stun: 1 }); }],
    ultEvo: ['Ruedas de fuego', 'La moto deja un fuego que dura el doble.', () => { P.nvBikeLong = 1; }],
    perks: [['grF', 'Fuego del infierno', 'Las quemaduras hacen un 30 % más.', 2, () => { P.wDmg *= 1.1; }], ['grC', 'Cadena larga', '+12 % de alcance.', 2, () => { P.reachMult = (P.reachMult || 1) * 1.12; }]],
    leg: ['Espíritu de la Venganza', 'La cadena hace un 35 % más y quema más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvBike > 0) { P.nvBike -= dt; P._nvBk = (P._nvBk || 0) - dt; for (const e of foes(P.x, P.y, P.r + 14)) if (!(e._nvRun > game.t)) { e._nvRun = game.t + 0.5; hurt(e, 60, { kb: 40, burn: 10 }); } if (P._nvBk <= 0) { P._nvBk = 0.12; zone('field', P.x, P.y, 26, P.nvBikeLong ? 6 : 3, { col: '#f97316', c2: '#fde047', dps: 20 }); } } },
    anims: ['force', 'call', 'lunge'] });

  // Moon Knight: tres personalidades (Marc, Steven y Jake), cambias con la habilidad
  const MK = [
    NV.basic({ t: 'melee', reach: 86, arc: 1.5, c: '#f8fafc', look: 'punch', combo: 3, finMul: 1.8, finFx: { stun: 0.4 } }),
    NV.basic({ t: 'shot', o: { f: 'blade', c: '#e2e8f0', c2: '#fff', sp: 820, r: 6, bounce: 2 }, n: 2, cone: 0.2, snd: 'knife' }),
    NV.basic({ t: 'melee', reach: 70, arc: 1.1, c: '#cbd5e1', look: 'cut', combo: 4, finMul: 2.4, finFx: { exec: 0.15 } }),
  ];
  const MKN = ['Marc Spector', 'Steven Grant', 'Jake Lockley'];
  def({ id: 'moonknight', name: 'Moon Knight', role: 'dano', rare: 'epico', color: '#f8fafc', body: '#e5e7eb', hp: 135, speed: 260, melee: true, reach: 86, dmg: 15, rate: 3, weapon: 'Dardos lunares',
    desc: 'El puño de Khonshu. Tres personalidades en un cuerpo: Marc pega duro, Steven lanza dardos de media luna y Jake es rápido y letal.',
    atk: () => MK[P.nvMk || 0](),
    ab: ['Cambiar de personalidad', 1, 'Pasas a la siguiente personalidad: Marc (puños que aturden), Steven (dardos que rebotan) o Jake (cuchillo con remate).', () => { P.nvMk = ((P.nvMk || 0) + 1) % 3; say(MKN[P.nvMk], '#f8fafc'); sfx('card'); }],
    sec: ['Golpe de Khonshu', 9, 'Saltas hacia donde apuntas y caes con una media luna en el suelo (110, aturde).', () => { const p = aim(240); P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 130, 110, { stun: 0.8 }, '#e2e8f0'); zone('mark', P.x, P.y, 130, 0.7, { col: '#e2e8f0', sym: '☾' }); }],
    ult: ['Avatar de Khonshu', 'Khonshu, con su calavera de pájaro, se aparece en el cielo 6 s: la noche cae y una media luna gigante golpea cada segundo al enemigo más fuerte (150).', () => { zone('field', P.x, P.y, 520, 6, { follow: true, col: '#1e293b', c2: '#f8fafc', sym: '☾' }); rep(6, 1, () => { const e = strong(P.x, P.y, 1, 520)[0]; if (e) { zone('mark', e.x, e.y, 70, 0.4, { col: '#f8fafc', sym: '☾', boomAt: 0.35, boomR: 70, boomD: 150 }); } }); say('Khonshu', '#f8fafc', 22); }],
    abEvo: ['Cambio de golpe', 'Al cambiar, onda de luna a tu alrededor (40).', () => blast(P.x, P.y, 110, 40, null, '#f8fafc')],
    ultEvo: ['Tres en uno', 'Las tres personalidades a la vez: más daño durante la ulti.', () => buff(6, true, true, true)],
    perks: [['mkM', 'Marc', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mkS', 'Steven', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Puño de Khonshu', 'Todas las personalidades hacen un 30 % más.', () => { P.wDmg *= 1.3; }],
    bar: () => [((P.nvMk || 0) + 1) / 3, '#f8fafc', MKN[P.nvMk || 0]], anims: [null, 'call', 'stomp'] });

  // Omni-Man: el más fuerte, y lo sabe
  def({ id: 'omniman', name: 'Omni-Man', role: 'tanque', rare: 'legendario', color: '#dc2626', body: '#f8fafc', hp: 190, speed: 265, melee: true, reach: 80, dmg: 22, rate: 2.2, weapon: 'Puños',
    desc: 'Nolan Grayson, viltrumita. Pega tan fuerte que los enemigos salen volando. Agarra a uno y lo usa para golpear a los demás.',
    atk: { t: 'melee', reach: 80, arc: 1.3, c: '#fecaca', look: 'punch', combo: 3, finMul: 2, finFx: { kb: 70 } },
    ab: ['Agarre viltrumita', 8, 'Agarras al de delante, vuelas con él y lo estampas contra el suelo más adelante (140; 60 a los de alrededor).', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 120)[0]; dash(220, 0, null, '#dc2626', 20); if (e && !big(e)) { e.x = P.x + Math.cos(P.angle) * 24; e.y = P.y + Math.sin(P.angle) * 24; } if (e) hurt(e, 140, { stun: 1 }); blast(P.x, P.y, 120, 60, { kb: 40 }, '#fecaca'); game.shake = 8; sfx('punch'); }],
    sec: ['Embestida aérea', 8, 'Despegas y atraviesas a todos en línea a velocidad supersónica (100).', () => dash(360, 100, { kb: 60 }, '#dc2626', 36)],
    ult: ['¡Piensa, Mark!', 'Te elevas y caes como un meteorito donde apuntas: cráter enorme (220) y onda que tira a todos.', () => { const p = aim(420); P.hurtCd = Math.max(P.hurtCd || 0, 1); zone('mark', p.x, p.y, 220, 0.8, { col: '#dc2626', boomAt: 0.75, boomR: 220, boomD: 220, boomFx: { kb: 90, stun: 1 } }); after(0.75, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); game.shake = 18; game.flash = 0.3; }); say('¡PIENSA, MARK!', '#fecaca', 24); }],
    abEvo: ['Lanzamiento', 'Después de estamparlo, sale otra onda (60).', () => after(0.25, () => blast(P.x, P.y, 160, 60, { kb: 50 }, '#dc2626'))],
    ultEvo: ['Imperio viltrumita', 'Después del cráter, 6 s de más daño y velocidad.', () => after(0.8, () => buff(6, true, true))],
    perks: [['omF', 'Fuerza viltrumita', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['omR', 'Regeneración', '+1 de vida por segundo.', 2, () => { P.regen = (P.regen || 0) + 1; }]],
    leg: ['Conquistador', 'Los puños hacen un 30 % más y recibes un 15 % menos.', () => { P.wDmg *= 1.3; P.armor += 2; }],
    anims: ['lunge', 'stomp', 'charge'] });

  // ================================================ DC
  def({ id: 'wonder', name: 'Wonder Woman', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#b91c1c', hp: 170, speed: 255, melee: true, reach: 92, dmg: 18, rate: 2.6, weapon: 'Espada y escudo',
    desc: 'Diana de Temiscira. Espada, escudo, brazaletes que paran las balas y el Lazo de la Verdad.',
    atk: { t: 'melee', reach: 92, arc: 1.5, c: '#fde68a', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Lazo de la Verdad', 8, 'Lanzas el lazo dorado: atrapa al de delante, lo trae y lo deja sin atacar 3 s (60).', () => { const e = near(P.x + Math.cos(P.angle) * 120, P.y + Math.sin(P.angle) * 120, 1, 200)[0]; zone('beam', P.x, P.y, 4, 0.5, { a: e ? Math.atan2(e.y - P.y, e.x - P.x) : P.angle, len: e ? Math.hypot(e.x - P.x, e.y - P.y) : 280, col: '#fde047' }); if (e) { hurt(e, 60, { stun: 3, pull: { x: P.x + Math.cos(P.angle) * 40, y: P.y + Math.sin(P.angle) * 40, f: 0.9 } }); } sfx('boomer'); }],
    sec: ['Brazaletes', 6, 'Cruzas los brazaletes: paras todas las balas 1,5 s y al soltarlos sale una onda (70).', () => { guard(1.5); clearShots(P.x, P.y, 200); after(1.5, () => blast(P.x, P.y, 160, 70, { kb: 40 }, '#e5e7eb')); sfx('wall'); }],
    ult: ['Golpe de los dioses', 'Cruzas los brazaletes y sale un estallido divino que lo arrasa todo (170) y te da escudo 2 s.', () => { guard(2); zone('field', P.x, P.y, 60, 0.8, { col: '#fde047', c2: '#fff', grow: 420 }); after(0.3, () => { blast(P.x, P.y, 380, 170, { kb: 80, stun: 1 }, '#fde047'); game.flash = 0.35; game.shake = 14; }); say('¡Por Temiscira!', '#fde68a', 22); }],
    abEvo: ['Lazo doble', 'El lazo atrapa a un segundo enemigo.', () => { const e = near(P.x, P.y, 2, 240)[1]; if (e) hurt(e, 40, { stun: 2 }); }],
    ultEvo: ['Égida', 'El escudo dura 3 s más.', () => guard(5)],
    perks: [['wwA', 'Amazona', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wwB', 'Brazaletes de plata', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Diosa de la guerra', 'La espada hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'power', 'force'] });

  def({ id: 'flash', name: 'Flash', role: 'dano', rare: 'legendario', color: '#facc15', body: '#dc2626', hp: 105, speed: 330, melee: true, reach: 72, dmg: 8, rate: 9, weapon: 'Puños a supervelocidad',
    desc: 'Barry Allen, el hombre más rápido del mundo. Golpes tan seguidos que no se ven y rayos amarillos detrás de él.',
    atk: { t: 'melee', reach: 72, arc: 1.4, c: '#fde047', look: 'elec', combo: 5, finMul: 1.5 },
    ab: ['Puñetazo de masa infinita', 9, 'Corres en círculo para coger velocidad y sueltas un puñetazo que lo atraviesa todo en línea (180).', () => { aura(0.6, 'spark', '#facc15'); after(0.5, () => { lineHit(P.x, P.y, P.angle, 380, 40, 180, { kb: 80, stun: 0.6 }); dash(200, 0, null, '#facc15', 28); game.shake = 10; }); sfx('dash'); }],
    sec: ['Torbellino', 9, 'Corres en círculos a toda velocidad: un tornado que aspira a los enemigos y les quita el aire (20/s, 3 s).', () => zone('vortex', P.x, P.y, 140, 3, { follow: true, pull: 140, dps: 20, col: '#fde047', c2: '#fff' })],
    ult: ['La Fuerza de la Velocidad', 'El tiempo casi se para 6 s: los enemigos van a cámara lenta y tú pegas más fuerte y más rápido.', () => { for (const e of foes(P.x, P.y, 900)) e.slow = Math.max(e.slow || 0, 0.9); rep(12, 0.5, () => { for (const e of foes(P.x, P.y, 900)) e.slow = Math.max(e.slow || 0, 0.9); }); buff(6, true, true, true); aura(6, 'spark', '#facc15'); zone('field', P.x, P.y, 900, 6, { follow: true, col: '#facc15', c2: '#fff' }); say('¡Speed Force!', '#fde047', 22); }],
    abEvo: ['Masa infinita doble', 'Un segundo puñetazo justo detrás (90).', () => after(0.8, () => lineHit(P.x, P.y, P.angle, 300, 30, 90, { kb: 50 }))],
    ultEvo: ['Viaje en el tiempo', 'Al acabar vuelves a tener toda la vida que tenías al empezar.', () => { const hp = P.hp; after(6, () => { P.hp = Math.max(P.hp, hp); }); }],
    perks: [['flV', 'Más rápido', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['flG', 'Golpes seguidos', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Velocidad terminal', 'Los golpes hacen un 30 % más y vas aún más rápido.', () => { P.wDmg *= 1.3; P.speed *= 1.1; }],
    anims: ['charge', 'power', 'spin'] });

  def({ id: 'aquaman', name: 'Aquaman', role: 'tanque', rare: 'epico', color: '#f97316', body: '#15803d', hp: 170, speed: 245, melee: true, reach: 120, dmg: 17, rate: 2.4, weapon: 'Tridente',
    desc: 'Arthur Curry, rey de la Atlántida. Tridente dorado, olas que empujan y las criaturas del mar a su lado.',
    atk: { t: 'melee', reach: 120, arc: 1, c: '#fde047', look: 'water', combo: 3, finMul: 1.8, finFx: { kb: 40 } },
    ab: ['Ola', 9, 'Golpeas el suelo con el tridente y sale una ola que empuja y frena a todos los de delante (70).', () => { cone(300, 1.2, 70, { kb: 80, slow: 0.6 }); for (let k = 0; k < 4; k++) zone('field', P.x + Math.cos(P.angle) * (60 + k * 60), P.y + Math.sin(P.angle) * (60 + k * 60), 50 + k * 10, 0.7, { col: '#38bdf8', c2: '#e0f2fe' }); sfx('frost'); }],
    sec: ['Tiburones', 12, 'Llamas a 3 tiburones que persiguen y muerden a los enemigos 8 s (30).', () => pet('shark', 3, 8, { r: 13, bite: 30, seek: 300, col: '#64748b' })],
    ult: ['El Kraken', 'Unos tentáculos gigantes salen del suelo donde apuntas, agarran a todo lo que hay y lo aplastan (25/s durante 5 s y 100 al final).', () => { const p = aim(300); zone('vortex', p.x, p.y, 200, 5, { pull: 90, dps: 25, col: '#0e7490', c2: '#a5f3fc', art: 'kraken', boomAt: 4.9, boomR: 200, boomD: 100 }); say('¡Por la Atlántida!', '#a5f3fc', 22); game.shake = 8; }],
    abEvo: ['Marea alta', 'La ola llega un 30 % más lejos.', () => cone(380, 1, 30, { kb: 40 })],
    ultEvo: ['Ejército del mar', 'Salen también 2 tiburones.', () => pet('shark', 2, 8, { r: 13, bite: 30, seek: 300, col: '#64748b' })],
    perks: [['aqT', 'Tridente de Poseidón', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['aqP', 'Piel atlante', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Rey de los siete mares', 'El tridente hace un 30 % más y llega más lejos.', () => { P.wDmg *= 1.3; P.reachMult = (P.reachMult || 1) * 1.15; }],
    anims: ['slam', 'call', 'call'] });

  def({ id: 'jokerdc', name: 'El Joker', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#7e22ce', hp: 110, speed: 255, dmg: 12, rate: 3.2, weapon: 'Pistola de «BANG»',
    desc: 'El Príncipe Payaso del Crimen, el enemigo de Batman. Pistola con bandera de «BANG», cartas, gas de la risa y una flor que echa ácido.',
    atk: { t: 'shot', o: { f: 'card', c: '#a855f7', c2: '#22c55e', sp: 860, r: 6 }, snd: 'card' },
    ab: ['Gas de la risa', 9, 'Una nube verde 4 s: los de dentro se ríen sin parar (no atacan, van lentos y reciben 20 por segundo).', () => { const p = aim(240); zone('field', p.x, p.y, 120, 4, { col: '#22c55e', c2: '#bbf7d0', sym: 'JA', dps: 20, slow: 0.7, pulse: 1, pr: 120, pd: 0, pfx: { stun: 0.9 } }); sfx('smoke'); }],
    sec: ['¡BANG!', 7, 'Sacas la pistola de la bandera: sale un «BANG» enorme que empuja y aturde a los de delante (80)... o un muelle con guante de boxeo.', () => { cone(170, 0.9, 80, { kb: 70, stun: 0.8 }); pop(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 'BANG!', '#facc15', 26); sfx('boom'); }],
    ult: ['El chiste final', 'Repartes regalos sorpresa por toda la zona (8): cada uno es una bomba, gas de la risa o un muñeco de cuerda que muerde. Explotan a la vez (60).', () => { const L = foes(P.x, P.y, 520).slice(0, 8); while (L.length < 8) { const a = Math.random() * TAU; L.push({ x: P.x + Math.cos(a) * rand(80, 320), y: P.y + Math.sin(a) * rand(80, 320) }); } L.forEach((e, i) => zone('pet', e.x, e.y, 13, 1.6, { art: 'gift', v: i % 3, col: '#a855f7', boomAt: 1.5, boomR: 100, boomD: 60, boomFx: i % 3 === 1 ? { stun: 1.5 } : { kb: 50 } })); say('¿Por qué tan serio?', '#bbf7d0', 22); }],
    abEvo: ['Gas más denso', 'La nube es un 30 % más grande.', () => { for (const z of mine('field')) if (z.sym === 'JA') z.r *= 1.3; }],
    ultEvo: ['Sorpresa doble', 'Repartes 4 regalos más.', () => after(0.2, () => rain(4, 90, 50, null, '#a855f7', 1.4))],
    perks: [['jkC', 'Cartas trucadas', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['jkR', 'Risa', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Agente del caos', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    rotulo: ['comic'], anims: ['throw', 'call', 'castp'] });

  def({ id: 'harley', name: 'Harley Quinn', role: 'dano', rare: 'epico', color: '#f472b6', body: '#1e3a8a', hp: 125, speed: 270, melee: true, reach: 92, dmg: 16, rate: 3, weapon: 'Bate de béisbol',
    desc: 'Harleen Quinzel. Un bate, un mazo gigante, coletas de dos colores y cero miedo.',
    atk: { t: 'melee', reach: 92, arc: 1.6, c: '#f472b6', c2: '#60a5fa', look: 'heavy', combo: 3, finMul: 2, finFx: { kb: 90 } },
    ab: ['¡Home run!', 8, 'Cargas el bate y mandas al de delante volando: choca con otros y les hace daño (110 al primero, 60 a los que golpea).', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 110)[0]; if (!e) return cone(110, 1, 60, { kb: 60 }); hurt(e, 110, { kb: 0 }); if (!big(e)) { const a = P.angle; zone('pet', e.x, e.y, e.r, 0.6, { art: 'flyfoe', vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, bite: P.evoAb ? 90 : 60, bev: 0.1, bn: 4, bfx: { kb: 40 }, col: '#f472b6' }); const L = P.evoAb ? 420 : 300; e.x += Math.cos(a) * L; e.y += Math.sin(a) * L; pushOutWalls(e); stun(e, 1); } pop(P.x, P.y - 10, '¡HOME RUN!', '#f472b6', 20); sfx('punch'); }],
    sec: ['Mazo gigante', 9, 'Sacas el mazo y das un golpe enorme delante (140, aturde 1 s).', () => { const p = aim(80); blast(p.x, p.y, 110, 140, { stun: 1 }, '#f472b6'); game.shake = 9; sfx('boom'); }],
    ult: ['Fiesta de Harley', 'Lanzas 10 bombas de confeti y purpurina en todas direcciones (90 cada una) y te ríes 6 s: más velocidad y daño.', () => { ringShots(10, { f: 'orb', d: 30, c: '#f472b6', c2: '#60a5fa', r: 8, sp: 420, boom: 90, bd: 90, life: 0.8 }); buff(6, true, true); aura(6, 'spark', '#f472b6'); say('¡Hora de la fiesta, cariño!', '#fbcfe8', 22); }],
    abEvo: ['Rebote', 'El enemigo vuela más lejos y hace más daño al chocar.'],
    ultEvo: ['Más purpurina', 'Las bombas dejan una nube que frena.', () => after(0.8, () => { for (let k = 0; k < 10; k++) { const a = k * TAU / 10; zone('field', P.x + Math.cos(a) * 330, P.y + Math.sin(a) * 330, 60, 3, { col: '#f472b6', slow: 0.6 }); } })],
    perks: [['hqB', 'Bate de clavos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hqP', 'Patines', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Reina de Gotham', 'El bate hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['charge', 'throw', 'slam'] });

  def({ id: 'cyborg', name: 'Cyborg', role: 'apoyo', rare: 'epico', color: '#ef4444', body: '#94a3b8', hp: 150, speed: 235, dmg: 13, rate: 3, weapon: 'Cañón sónico',
    desc: 'Victor Stone: medio hombre, medio máquina. Cañón sónico en el brazo, ojo rojo y conexión a cualquier aparato.',
    atk: { t: 'shot', o: { f: 'wave', c: '#60a5fa', c2: '#e0f2fe', sp: 760, r: 9, pierce: 1, kb: 10 }, snd: 'zap' },
    ab: ['Onda sónica', 9, 'El cañón suelta un pulso sónico en cono que aturde (70).', () => { cone(260, 1, 70, { stun: 1, kb: 40 }); for (let k = 1; k <= 3; k++) zone('mark', P.x + Math.cos(P.angle) * k * 70, P.y + Math.sin(P.angle) * k * 70, 30 + k * 18, 0.4, { col: '#60a5fa' }); sfx('beam'); }],
    sec: ['Hackeo', 12, 'Te conectas a una torreta enemiga... o te sacas una tuya: una torreta que dispara 8 s (20 por bala).', () => { const p = aim(60); zone('pet', p.x, p.y, 14, 8, { art: 'turret', col: '#ef4444', shoot: 0.35, sd: 20, sf: 'bullet', sr: 420 }); say('Conectado.', '#fca5a5'); }],
    ult: ['Caja Madre', 'Usas el poder de la Caja Madre 6 s: curas al equipo (10 por segundo), les das escudo y un rayo sale de tu pecho a los enemigos cercanos.', () => { zone('dome', P.x, P.y, 220, 6, { follow: true, col: '#ef4444', c2: '#fee2e2', heal: 10 }); for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 1.5); rep(12, 0.5, () => { for (const e of near(P.x, P.y, 3, 320)) hurt(e, 35, { slow: 0.5 }); }); say('¡Booyah!', '#fecaca', 22); }],
    abEvo: ['Sobrecarga', 'La onda llega más lejos.', () => cone(340, 0.7, 30, { kb: 30 })],
    ultEvo: ['Tecnología apokolipsiana', 'Al acabar, todos se curan un 20 %.', () => after(6, () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.2)); })],
    perks: [['cyC', 'Cañón mejorado', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['cyA', 'Armadura', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Liga de la Justicia', 'El cañón atraviesa a 2 enemigos más y hace un 25 % más.', () => { P.pierce += 2; P.wDmg *= 1.25; }],
    anims: ['force', 'plant', 'power'] });
})();
