'use strict';
// =============================================================== Kits del Elenco · Marvel y DC (16-12-2026)
(() => {
  const { hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const { def, gain, has, spend, form, inF, mark, marks, unmark, timeStop, grab, hop, leap, pet, aimAt, angTo, hpf, heal } = KT;
  const B = NV.basic;

  // Black Panther: el traje de vibranio absorbe la energía cinética y la suelta
  def({ id: 'pantera', name: 'Black Panther', role: 'dano', rare: 'legendario', color: '#a78bfa', body: '#111827', hp: 140, speed: 270, melee: true, reach: 82, dmg: 15, rate: 3.6, weapon: 'Garras de vibranio',
    desc: 'Pasiva «Traje de vibranio»: el traje absorbe la energía cinética de los golpes que recibes y que das (barra morada). La habilidad la suelta toda de golpe: más energía, más daño.',
    meter: { max: 100, c: '#a78bfa', name: 'Energía cinética' },
    atk: { t: 'melee', c: '#c4b5fd', look: 'cut', arc: 1.4, combo: 3, on: h => gain(h.length * 2.5) },
    ab: ['Pulso cinético', 6, 'El traje se ilumina de morado y suelta la energía guardada en una onda (60 + 2,5 por punto de energía).', () => {
      const k = P.ktM || 0; P.ktM = 0; blast(P.x, P.y, 140 + k, 60 + k * 2.5, { kb: 30 + k * 0.6, stun: k > 60 ? 0.8 : 0.3 }, '#a78bfa'); if (k > 60) game.shake = Math.max(game.shake, 10); sfx('boom'); }],
    sec: ['Salto de la pantera', 8, 'Saltas sobre el enemigo más cercano a donde apuntas y le clavas las garras (120).', () => { const p = aimAt(380), e = near(p.x, p.y, 1, 200)[0]; if (!e) { leap(300, () => {}); return; } leap(e, () => { hurt(e, 120, { kb: 30, stun: 0.5 }); gain(15); sfx('claw'); }, { t: 0.32 }); }],
    ult: ['¡Wakanda por siempre!', 'Cruzas los brazos: 8 s con el traje cargado al máximo (la energía no se gasta) y saltas sobre los 6 más fuertes uno tras otro (110 cada uno + un pulso).', () => {
      say('¡WAKANDA POR SIEMPRE!', '#c4b5fd', 22); form('wakanda', 8, { dmg: true, spd: true, aura: ['spark', '#a78bfa'] }); P.ktM = 100;
      strong(P.x, P.y, 6, 700).forEach((e, i) => after(0.2 + i * 0.2, () => { if (e.dead) return; hop(e); hurt(e, 110, { kb: 20 }); blast(P.x, P.y, 90, 40, null, '#a78bfa', true); })); }],
    abEvo: ['Hierba en forma de corazón', 'El pulso también te cura un 15 % de la energía soltada.', () => heal(15)],
    ultEvo: ['Dora Milaje', 'Llegan dos guerreras Dora Milaje con lanzas (8 s).', () => pet('assassin', 2, 8, { bite: 30, c: '#ef4444' })],
    perks: [['bp1', 'Vibranio', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['bp2', 'Shuri', 'La energía se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }],
      ['bp3', 'Rey de Wakanda', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['bp4', 'Garras afiladas', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Ancestros', 'Al llenarse la energía, el traje suelta un pulso solo.', () => { P.bpAuto = true; }],
    onHurt(d) { gain(d * 1.2); },
    tick() { if (inF('wakanda')) P.ktM = 100; else if (P.bpAuto && has(100)) { P.ktM = 0; blast(P.x, P.y, 240, 310, { kb: 90, stun: 0.8 }, '#a78bfa'); pop(P.x, P.y, '¡Pulso!', '#c4b5fd'); } },
    anims: ['slam', 'cruz', null] });

  // Bruja Escarlata: el caos se acumula en los enemigos y estalla
  def({ id: 'bruja', name: 'Bruja Escarlata', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#7f1d1d', hp: 110, speed: 245, dmg: 9, rate: 6, range: 420, weapon: 'Magia del caos',
    desc: 'Pasiva «Magia del caos»: los hechizos dejan marcas de caos en los enemigos. Con 5 marcas, el enemigo estalla en magia roja (50 alrededor).',
    atk: { t: 'beam', c: '#ef4444', len: 420, w: 6, on: () => { const e = near(P.x + Math.cos(P.angle) * 200, P.y + Math.sin(P.angle) * 200, 1, 220)[0]; if (e && mark(e, 1, 5) >= 5) { unmark(e); blast(e.x, e.y, 70, 50, { kb: 20 }, '#ef4444'); } } },
    ab: ['Hex', 7, 'Levantas a los enemigos de una zona con magia roja y los aplastas contra el suelo (80) dejando 2 marcas de caos.', () => { const p = aimAt(320); for (const e of foes(p.x, p.y, 150)) { stun(e, 0.9); mark(e, 2, 5); } zone('mark', p.x, p.y, 150, 0.85, { boomAt: 0.8, boomR: 150, boomD: 80, col: '#ef4444' }); sfx('magic'); }],
    sec: ['Telequinesis', 9, 'Levantas al enemigo más grande y lo lanzas contra los demás (150 al lanzado, 80 a los que golpea).', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (!e) return; hurt(e, 150, { stun: 0.6 }); const a = P.angle; rep(4, 0.06, k => blast(e.x + Math.cos(a) * k * 50, e.y + Math.sin(a) * k * 50, 60, 20, { kb: 30 }, '#ef4444', true)); }],
    ult: ['Westview', 'Encierras la zona en un Hex de 9 s: los enemigos de dentro van a cámara lenta y se llenan de caos (marca cada segundo). Al acabar, «No más» los revienta (60 por marca).', () => {
      say('Westview', '#fca5a5', 24); const x = P.x, y = P.y; zone('dome', x, y, 300, 9, { slow: 0.6, col: '#ef4444', onTick: (z) => { if ((z.t % 1) < 0.02) for (const e of foes(z.x, z.y, z.r)) mark(e, 1, 9); } });
      after(9, () => { say('No más.', '#ef4444', 26); for (const e of foes(x, y, 300)) hurt(e, 60 * Math.max(1, unmark(e)), { kb: 30 }); game.flash = 0.3; }); }],
    abEvo: ['Darkhold', 'El Hex deja las marcas al máximo de golpe (5) y estallan al momento.', () => after(0.85, () => { const p = aimAt(320); for (const e of foes(p.x, p.y, 150)) if (mark(e, 3, 5) >= 5) { unmark(e); hurt(e, 50); } })],
    ultEvo: ['La Bruja Escarlata', 'Durante Westview llueve magia del caos sobre los enemigos (12 × 50).', () => rain(12, 60, 50, null, '#ef4444', 0.6)],
    perks: [['bw1', 'Piedra de la Mente', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['bw2', 'Caos acumulado', 'Las explosiones de caos hacen +40 %.', 1, () => { P.wDmg *= 1.1; }],
      ['bw3', 'Wanda', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['bw4', 'Hechizo rápido', 'Hex se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Nexo', 'Con 3 marcas ya estallan.', () => { P.wDmg *= 1.25; }],
    anims: ['castp', 'force', 'power'] });

  // Loki: ilusiones. Recibir un golpe a veces es solo una ilusión
  const LOKI = {
    atk: { t: 'shot', o: { f: 'knife', c: '#22c55e', sp: 950, r: 5 }, n: 2, cone: 0.15, snd: 'knife' },
    ab: ['Ilusión', 8, 'Te vuelves invisible y dejas un doble tuyo que atrae a los enemigos 4 s y estalla al acabar (120).', () => {
      P.stealth = Math.max(P.stealth || 0, 2); zone('pet', P.x, P.y, 16, 4, { art: 'lokiclone', taunt: 1, boomAt: 3.9, boomR: 140, boomD: 120, col: '#22c55e' }); blink(150, '#22c55e'); say('¿Me buscabas?', '#86efac'); sfx('magic'); }],
    sec: ['Variantes de Loki', 12, 'Llegan del Vacío Loki Niño, Loki Clásico y Loki Cocodrilo a ayudarte (8 s).', () => { pet('lokivar', 3, 8, { bite: 32, seek: 300 }); say('Somos Loki', '#86efac'); }],
    ult: ['El Cetro', 'Tocas el pecho de los 5 enemigos más fuertes con el Cetro y se vuelven tuyos 6 s: no te atacan y golpean a los de su alrededor (40 cada 0,5 s).', () => {
      say('¡Arrodillaos ante mí!', '#86efac', 22); const L = strong(P.x, P.y, 5, 600);
      for (const e of L) { stun(e, 6); e.nvMark = game.t + 6; pop(e.x, e.y, '💠', '#38bdf8'); }
      rep(12, 0.5, () => { for (const e of L) if (!e.dead) for (const f of foes(e.x, e.y, 110)) if (f !== e && !L.includes(f)) hurt(f, 40, { kb: 15 }, e.x, e.y); }); }],
    abEvo: ['Daga en la espalda', 'Al salir del sigilo, lanzas 6 puñales alrededor (35).', () => after(2, () => ringShots(6, { f: 'knife', d: 35, c: '#22c55e', r: 5, sp: 800 }))],
    ultEvo: ['Dios del engaño', 'Los controlados también explotan al acabar (120).', () => after(6, () => { for (const e of strong(P.x, P.y, 5, 700)) blast(e.x, e.y, 100, 120, null, '#22c55e', true); })],
    perks: [['lk1', 'Asgard', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lk2', 'Mentiroso', 'Las ilusiones te salvan un 10 % más de las veces.', 2, () => { P.lkIl = (P.lkIl || 0.2) + 0.1; }],
      ['lk3', 'Puñales', 'Lanzas un puñal más.', 1, () => { P.extraProj += 1; }], ['lk4', 'Laufeyson', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }]],
    leg: ['Rey de Asgard', 'El Cetro controla a 8 enemigos y dura 9 s.', () => { P.wDmg *= 1.2; }],
  };
  def(Object.assign({ id: 'loki', name: 'Loki', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#166534', hp: 115, speed: 260, dmg: 12, rate: 3.6, weapon: 'Puñales',
    desc: 'Pasiva «Ilusiones»: un 20 % de los golpes que recibes los recibe una ilusión tuya, que se deshace en chispas verdes. Lleva la variante «Dios de las Historias».',
    onHurt(d) { if (Math.random() < (P.lkIl || 0.2)) { heal(d); pop(P.x, P.y, '¡Era una ilusión!', '#86efac'); burst(P.x, P.y, '#22c55e', 10, 160, 3); } },
    anims: ['vanish', 'call', 'force'],
    skins: [{ id: 'nvlokit', name: 'Loki, Dios de las Historias', short: 'Dios de las Historias', color: '#4ade80', body: '#14532d', weapon: 'Ramas del tiempo',
      desc: 'El final de la temporada 2: Loki en el trono al final del Telar. Pasiva «El Telar»: las ramas del tiempo marcan a los enemigos (hasta 5); con 5, su línea del tiempo se poda y se quedan parados 2 s.',
      atk: { t: 'beam', c: '#4ade80', len: 460, w: 6, fx: { slow: 0.6 }, on: () => { const e = near(P.x + Math.cos(P.angle) * 200, P.y + Math.sin(P.angle) * 200, 1, 240)[0]; if (e && mark(e, 1, 5) >= 5) { unmark(e); stun(e, 2); pop(e.x, e.y, 'Podado', '#bbf7d0'); } } },
      ab: ['Tejer una rama', 9, 'Una rama del tiempo brota del suelo hacia donde apuntas, enreda y frena a los que toca 5 s (30 por segundo).', () => { const a = P.angle; for (let k = 1; k <= 5; k++) zone('field', P.x + Math.cos(a) * k * 80, P.y + Math.sin(a) * k * 80, 52, 5, { col: '#22c55e', c2: '#bbf7d0', sym: '⌇', dps: 30, slow: 0.7 }); sfx('magic'); }],
      sec: ['Podar', 9, 'Cortas la rama de un enemigo: el más fuerte cercano se queda en el sitio 2 s y recibe 140.', () => { const e = strong(P.x, P.y, 1, 480)[0]; if (!e) return; hurt(e, 140, { stun: 2 }); zone('mark', e.x, e.y, 46, 0.6, { col: '#4ade80' }); }],
      ult: ['Sostener el Telar', 'Te sientas en el trono 7 s: no te puedes mover, pero recibes la mitad de daño y las ramas del tiempo salen hacia todos los enemigos de la pantalla (40 por segundo, frenan). Acaba con un pulso que los congela en el tiempo 2 s.', () => { P.nvThrone = 7; P.armor += 4; zone('field', P.x, P.y, 640, 7, { follow: true, col: '#16a34a', c2: '#bbf7d0', dps: 40, slow: 0.6, art: 'telar' }); say('Por todos nosotros.', '#bbf7d0', 22); after(7, () => { P.armor -= 4; P.nvThrone = 0; blast(P.x, P.y, 640, 60, { stun: 2 }, '#4ade80'); game.flash = 0.3; }); }],
      abEvo: ['Ramas que florecen', 'La rama hace un 50 % más de daño.', () => { for (const z of mine('field')) if (z.sym === '⌇') z.dps *= 1.5; }],
      ultEvo: ['Dios de las Historias', 'El pulso final hace 160 de daño.', () => after(7.05, () => blast(P.x, P.y, 640, 160, null, '#4ade80', 1))],
      perks: [['lgR', 'Raíces profundas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lgT', 'Tiempo sin fin', 'Las ramas se recargan un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
      leg: ['El Telar', 'Las ramas del tiempo hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
      tick(dt) { if (P.nvThrone > 0) { P.nvThrone -= dt; P.vx = 0; P.vy = 0; P.x = P._nvTx ?? P.x; P.y = P._nvTy ?? P.y; } else { P._nvTx = P.x; P._nvTy = P.y; } } }] }, LOKI));

  // Venom: la Biomasa crece al comer; con mucha, el simbionte se hace enorme
  def({ id: 'venom', name: 'Venom', role: 'tanque', rare: 'legendario', color: '#e5e7eb', body: '#0b0b0f', hp: 185, speed: 245, melee: true, reach: 92, dmg: 17, rate: 2.6, weapon: 'Simbionte',
    desc: 'Pasiva «Nosotros somos Venom»: cada enemigo que te comes suma Biomasa (+1 % de daño y de vida máxima cada una, hasta 30). Los ruidos fuertes (explosiones) te hacen daño.',
    meter: { max: 30, c: '#e5e7eb', name: 'Biomasa' },
    atk: { t: 'melee', c: '#e5e7eb', look: 'dark', arc: 1.6, combo: 3 },
    ab: ['¡Comer!', 6, 'Abres la boca enorme y muerdes al enemigo más cercano: lo matas si le queda menos del 35 % (si no, 140) y te curas 30.', () => {
      const e = near(P.x, P.y, 1, 200)[0]; if (!e) return; hop(e); hurt(e, 140, { exec: 0.35, leech: 0.2 }); heal(30); if (e.dead) { gain(1, 30); pop(e.x, e.y, '¡Ñam!', '#e5e7eb'); } sfx('bite'); }],
    sec: ['Tentáculos', 9, 'El simbionte saca tentáculos a todos lados y trae a los enemigos cercanos hasta ti (50 y aturde).', () => { for (const e of foes(P.x, P.y, 320)) { if (!big(e)) { e.x += (P.x - e.x) * 0.7; e.y += (P.y - e.y) * 0.7; } hurt(e, 50, { stun: 0.8 }); } zone('field', P.x, P.y, 320, 0.4, { col: '#0b0b0f' }); }],
    ult: ['Somos Venom', 'Te haces enorme 10 s: −40 % de daño recibido, muerdes a todo lo que tocas (60 cada 0,4 s alrededor) y te comes a los débiles (mata por debajo del 25 %).', () => {
      say('¡SOMOS VENOM!', '#e5e7eb', 26); form('venom', 10, { dmg: true, aura: ['flame', '#0b0b0f'] }); P.armor += 0.4; P.nvRage = 10;
      rep(25, 0.4, () => { for (const e of foes(P.x, P.y, 130)) { hurt(e, 60, { exec: 0.25 }); if (e.dead) gain(1, 30); } }); after(10, () => { P.armor -= 0.4; }); }],
    abEvo: ['Lengua', 'El mordisco suelta también un latigazo de lengua en línea (70).', () => lineHit(P.x, P.y, P.angle, 260, 30, 70, { slow: 0.5 })],
    ultEvo: ['Rey de negro', 'Al acabar, brotan simbiontes del suelo que muerden (4 × 8 s).', () => after(10, () => pet('shadow', 4, 8, { bite: 30, c: '#0b0b0f' }))],
    perks: [['ve1', 'Eddie Brock', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['ve2', 'Chocolate', 'Regeneras 1,5 por segundo.', 2, () => { P.regen += 1.5; }],
      ['ve3', 'Cerebros', 'Comer cura 15 más.', 1, () => { P.lifesteal += 0.04; }], ['ve4', 'Simbionte', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Knull', 'La Biomasa llega a 60.', () => { P.veK = true; }],
    tick(dt) { if (P.nvRage > 0) P.nvRage -= dt; if (P.veK) P.ktMax = 60; const b = Math.floor(P.ktM || 0); if (b !== (P._veB || 0)) { const r = (1 + 0.01 * b) / (1 + 0.01 * (P._veB || 0)); P.wDmg *= r; P.maxHp = Math.round(P.maxHp * r); P._veB = b; } },
    onKill() { if (Math.random() < 0.15) gain(1, P.veK ? 60 : 30); },
    anims: ['lunge', 'power@0.6', 'force'] });

  // Rocket y Groot: Rocket dispara; Groot protege. La chatarra de las bajas construye armas
  def({ id: 'rocket', name: 'Rocket y Groot', role: 'apoyo', rare: 'epico', color: '#ea580c', body: '#7c4a2d', hp: 140, speed: 240, dmg: 8, rate: 9, range: 560, weapon: 'Cañón enorme',
    desc: 'Pasiva «Chatarra»: los enemigos que caen sueltan chatarra. Con 10 piezas, Rocket monta un arma de las suyas que dispara sola 8 s.',
    meter: { max: 10, c: '#ea580c', name: 'Chatarra' },
    atk: { t: 'shot', o: { f: 'bullet', c: '#fb923c', sp: 1100, r: 4 }, spread: 0.08, snd: 'rifle' },
    ab: ['Granada de agujero negro', 9, 'La granada de Rocket abre un agujero negro que se traga a los enemigos 2,5 s (40/s) y estalla (120).', () => { const p = aimAt(360); zone('vortex', p.x, p.y, 160, 2.6, { pull: 260, dps: 40, col: '#1e1b4b', boomAt: 2.5, boomR: 160, boomD: 120 }); sfx('throw'); }],
    sec: ['¡Yo soy Groot!', 12, 'Groot crece a tu alrededor: escudo de ramas 5 s que se come las balas y cura 8/s a los aliados.', () => { P.nvGroot = 5; zone('dome', P.x, P.y, 100, 5, { follow: true, eat: 1, heal: 8, col: '#65a30d' }); say('Yo soy Groot.', '#86efac'); }],
    ult: ['Plan con un 12 %', 'Groot se hace enorme y te lleva en el hombro 8 s: Rocket dispara su cañón el doble de rápido, Groot barre con los brazos (80 alrededor cada segundo) y te protege (−40 % de daño).', () => {
      say('¡Tengo un plan!', '#fdba74', 22); P.nvGroot = 8; form('plan', 8, { rate: true, aura: ['glow', '#65a30d'] }); P.armor += 0.4;
      rep(8, 1, () => { blast(P.x, P.y, 160, 80, { kb: 40 }, '#65a30d'); }); after(8, () => { P.armor -= 0.4; }); }],
    abEvo: ['Arma desproporcionada', 'La granada estalla otra vez al acabar (120).', () => { const p = aimAt(360); after(2.8, () => blast(p.x, p.y, 160, 120, null, '#7c3aed')); }],
    ultEvo: ['Bebé Groot', 'Al acabar, Bebé Groot baila y cura 40 a todos.', () => after(8, () => cure(40, 400))],
    perks: [['rk1', 'Mapache', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rk2', 'Más chatarra', 'Necesitas 7 piezas.', 1, () => { P.rkNeed = 7; }],
      ['rk3', 'Corteza', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['rk4', 'Gatillo fácil', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Guardianes de la Galaxia', 'El arma montada dispara misiles que estallan.', () => { P.rkMis = true; }],
    onKill() { gain(1, P.rkNeed || 10); },
    tick(dt) { if (P.nvGroot > 0) P.nvGroot -= dt; if (has(P.rkNeed || 10)) { P.ktM = 0; say('¡Montado!', '#fdba74');
      zone('pet', P.x, P.y, 14, 8, { art: 'turret', shoot: 0.35, sd: P.rkMis ? 30 : 18, sf: P.rkMis ? 'fire' : 'bullet', sr: 520, col: '#ea580c' }); } },
    anims: ['throw', 'call', 'power'] });

  // Tormenta: la lluvia moja a los enemigos; los rayos hacen el doble a los mojados
  def({ id: 'tormenta', name: 'Tormenta', role: 'dano', rare: 'epico', color: '#e0f2fe', body: '#111827', hp: 115, speed: 260, dmg: 13, rate: 3.2, weapon: 'Rayos',
    desc: 'Pasiva «Diosa del clima»: tus rayos hacen el doble a los enemigos mojados. La lluvia moja (frena) y el viento empuja.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#e0f2fe', sp: 1500, r: 4, chain: 2, z: (b, e) => { if (e.nvWet > game.t) { hurt(e, P.c.dmg); pop(e.x, e.y, '⚡', '#e0f2fe'); } } }, snd: 'zap' },
    ab: ['Lluvia', 8, 'Una nube negra donde apuntas: llueve 5 s, moja a todos (frena un 40 %) y cae un rayo cada segundo (60).', () => {
      const p = aimAt(320); zone('storm', p.x, p.y, 170, 5, { slow: 0.4, col: '#60a5fa', onTick: z => { for (const e of foes(z.x, z.y, z.r)) e.nvWet = game.t + 4; } });
      rep(5, 1, () => { const e = near(p.x, p.y, 1, 170)[0]; if (e) { hurt(e, 60, { stun: 0.4 }); KT.bolt(e.x, e.y); } }); sfx('zap'); }],
    sec: ['Tornado', 9, 'Un tornado que avanza y arrastra a los enemigos (30/s, empuja hacia el centro).', () => zone('vortex', P.x, P.y, 110, 4, { vx: Math.cos(P.angle) * 120, vy: Math.sin(P.angle) * 120, pull: 200, dps: 30, col: '#cbd5e1' })],
    ult: ['Huracán', 'Se te ponen los ojos blancos y te elevas: un huracán enorme de 8 s alrededor que lo moja todo y lanza 3 rayos por segundo a los enemigos (70, el doble si están mojados).', () => {
      say('¡Diosa del clima!', '#e0f2fe', 24); aura(8, 'spark', '#e0f2fe'); zone('storm', P.x, P.y, 320, 8, { follow: true, slow: 0.3, col: '#94a3b8', onTick: z => { for (const e of foes(z.x, z.y, z.r)) e.nvWet = game.t + 3; } });
      rep(24, 0.33, () => { const e = near(P.x, P.y, 4, 340)[Math.floor(Math.random() * 4)]; if (e) { hurt(e, e.nvWet > game.t ? 140 : 70, { stun: 0.3 }); KT.bolt(e.x, e.y); } }); }],
    abEvo: ['Granizo', 'La lluvia trae granizo: 20 de daño por segundo.', () => { const p = aimAt(320); zone('field', p.x, p.y, 170, 5, { dps: 20, col: '#bfdbfe' }); }],
    ultEvo: ['Ororo', 'El huracán también te cura 4 por segundo.', () => { P.tmH = 8; }],
    perks: [['st1', 'X-Men', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['st2', 'Rayo encadenado', 'Los rayos saltan a 2 más.', 1, () => { P.tmCh = true; }],
      ['st3', 'Vuelo', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['st4', 'Nube', 'La lluvia se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Reina de Wakanda', 'Todos los enemigos cercanos se mojan solos.', () => { P.tmAll = true; }],
    tick(dt) { if (P.tmH > 0) { P.tmH -= dt; heal(4 * dt); } if (P.tmAll) for (const e of foes(P.x, P.y, 220)) e.nvWet = game.t + 1; },
    anims: ['castp', 'cast', 'power'] });

  // Magneto: atrapa las balas metálicas enemigas y las devuelve
  def({ id: 'magneto', name: 'Magneto', role: 'tanque', rare: 'legendario', color: '#a855f7', body: '#b91c1c', hp: 160, speed: 235, dmg: 14, rate: 2.8, weapon: 'Magnetismo',
    desc: 'Pasiva «Señor del magnetismo»: las balas enemigas que se te acercan se quedan flotando (barra de Metal). La habilidad las devuelve todas.',
    meter: { max: 30, c: '#a855f7', name: 'Metal' },
    atk: { t: 'shot', o: { f: 'blade', c: '#cbd5e1', sp: 900, r: 6, pierce: 2 }, n: 3, cone: 0.2, snd: 'knife' },
    ab: ['Devolver el metal', 5, 'Disparas todo el metal guardado hacia donde apuntas (30 por pieza, mínimo 4 piezas).', () => { const n = Math.max(4, Math.floor(P.ktM || 0)); P.ktM = 0; for (let k = 0; k < n; k++) after(k * 0.03, () => shot(P.angle + rand(-0.35, 0.35), { f: 'blade', d: 30, c: '#a855f7', r: 6, sp: 950, pierce: 2 })); sfx('throw'); }],
    sec: ['Campo magnético', 9, 'Empujas todo lo de alrededor (60) y paras las balas 3 s.', () => { pushAll(P.x, P.y, 240, 120, 0.4); blast(P.x, P.y, 240, 60, null, '#a855f7', true); zone('dome', P.x, P.y, 110, 3, { follow: true, eat: 1, col: '#a855f7' }); }],
    ult: ['Puente Golden Gate', 'Arrancas un puente entero y lo dejas caer en línea donde apuntas (300 a todo lo de debajo).', () => {
      say('¡Ahora la Hermandad!', '#c084fc', 22); const a = P.angle, x = P.x + Math.cos(a) * 120, y = P.y + Math.sin(a) * 120;
      zone('wall', x + Math.cos(a) * 280, y + Math.sin(a) * 280, 90, 2.28, { a: a - Math.PI / 2, len: 560, col: '#73589a' });
      after(1.4, () => { lineHit(x, y, a, 560, 90, 300, { stun: 1, kb: 20 }); game.shake = 20; sfx('slam'); }); }],
    abEvo: ['Lluvia de metal', 'El metal sale en todas direcciones a la vez.', () => ringShots(10, { f: 'blade', d: 30, c: '#a855f7', r: 6, sp: 850 })],
    ultEvo: ['Asteroide M', 'Tras el puente cae un trozo de asteroide (300 en 180).', () => { const p = aimAt(400); zone('mark', p.x, p.y, 180, 2.4, { boomAt: 2.3, boomR: 180, boomD: 300, col: '#a855f7', drop: 1 }); }],
    perks: [['mg5', 'Casco', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['mg6', 'Imán', 'Atrapas balas desde más lejos.', 1, () => { P.mgR = 150; }],
      ['mg7', 'Erik', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mg8', 'Ferro', 'Cada bala atrapada cura 2.', 1, () => { P.mgHeal = true; }]],
    leg: ['Polo magnético', 'El metal llega a 60 piezas.', () => { P.mgBig = true; }],
    tick(dt) { if (P.mgBig) P.ktMax = 60; P._mgT = (P._mgT || 0) - dt; if (P._mgT <= 0) { P._mgT = 0.15; const n = clearShots(P.x, P.y, P.mgR || 100); if (n) { gain(n, P.mgBig ? 60 : 30); if (P.mgHeal) heal(2 * n); } } },
    anims: ['force', 'force', 'power'] });

  // Ghost Rider: los pecados se acumulan en los enemigos; la Mirada de penitencia los cobra
  def({ id: 'ghostrider', name: 'Ghost Rider', role: 'dano', rare: 'legendario', color: '#f97316', body: '#111827', hp: 145, speed: 250, melee: true, reach: 140, dmg: 16, rate: 2.4, weapon: 'Cadena en llamas',
    desc: 'Pasiva «Pecados»: cada golpe de la cadena suma un pecado al enemigo (hasta 9). La Mirada de penitencia les hace sentir todo el daño que han hecho: más pecados, más daño.',
    atk: { t: 'melee', c: '#f97316', look: 'fire', arc: 1, reach: 140, combo: 3, fx: { burn: 8, bt: 2 }, on: h => { for (const e of h) mark(e, 1, 9); } },
    ab: ['Cadena infernal', 6, 'Giras la cadena en llamas a tu alrededor (90 y quema) y sumas 2 pecados a cada uno.', () => { const h = cone(170, TAU, 90, { burn: 20, bt: 3 }); for (const e of h) mark(e, 2, 9); slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU, range: 170, t: 0, life: 0.35, style: 'nv', look: 'fire', col: '#f97316', flip: 1, follow: true }); sfx('flame'); }],
    sec: ['Moto infernal', 9, 'Sale la moto del infierno: 3 s a toda velocidad dejando un rastro de fuego (30/s) y atropellando (60).', () => { P.nvBike = 3; buff(3, false, true); rep(10, 0.3, () => { zone('field', P.x, P.y, 40, 2.5, { dps: 30, col: '#f97316' }); for (const e of foes(P.x, P.y, 50)) hurt(e, 60, { kb: 40 }); }); }],
    ult: ['Mirada de penitencia', '«Mírame a los ojos.» Todos los enemigos de la pantalla se quedan paralizados 2 s y reciben 60 + 50 por cada pecado.', () => {
      say('Mírame a los ojos.', '#f97316', 24); game.flash = 0.25;
      for (const e of foes(P.x, P.y, 700)) { stun(e, 2); const n = unmark(e); after(1.2, () => { if (!e.dead) { hurt(e, 60 + 50 * n, { burn: 30, bt: 3 }); pop(e.x, e.y, '🔥' + n, '#f97316'); } }); } }],
    abEvo: ['Escopeta infernal', 'La cadena lanza también 5 balas de fuego (30).', () => fan(5, 0.8, { f: 'fire', d: 30, c: '#f97316', r: 6, sp: 800 })],
    ultEvo: ['Espíritu de la venganza', 'Tras la mirada, la moto sale sola.', () => after(1.3, () => { P.nvBike = 3; buff(3, false, true); })],
    perks: [['gr1', 'Johnny Blaze', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gr2', 'Calavera', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }],
      ['gr3', 'Cadena larga', '+12 % de alcance.', 2, () => { P.reachMult *= 1.12; }], ['gr4', 'Pecadores', 'Los golpes suman 2 pecados.', 1, () => { P.grSin = true; }]],
    leg: ['Zarathos', 'Cada pecado hace 80 en vez de 50.', () => { P.wDmg *= 1.25; }],
    tick(dt) { if (P.nvBike > 0) P.nvBike -= dt; },
    anims: ['spin', 'charge', 'force'] });

  // Moon Knight: tres personalidades, cada una con su kit (Marc, Steven, Jake)
  const MKN = ['Marc Spector', 'Steven Grant', 'Jake Lockley'];
  const MKA = [B({ t: 'melee', c: '#f8fafc', look: 'punch', arc: 1.3, combo: 3, fx: { stun: 0.2 } }),
    B({ t: 'shot', o: { f: 'blade', c: '#f8fafc', sp: 800, r: 7, bounce: 2 }, snd: 'knife' }),
    B({ t: 'melee', c: '#cbd5e1', look: 'cut', arc: 1, combo: 3, finMul: 2.4 })];
  def({ id: 'moonknight', name: 'Moon Knight', role: 'dano', rare: 'epico', color: '#f8fafc', body: '#e5e7eb', hp: 135, speed: 260, melee: true, reach: 86, dmg: 15, rate: 3, weapon: 'Dardos lunares',
    desc: 'Pasiva «Trastorno de identidad»: cambias de personalidad cada 12 s (o cuando quieras con la C). Marc pega puñetazos que aturden, Steven lanza medias lunas que rebotan y Jake remata con el cuchillo.',
    bar: () => [((P.nvMk || 0) + 1) / 3, '#f8fafc', MKN[P.nvMk || 0]],
    atk: () => MKA[P.nvMk || 0](),
    ab: ['Puño de Khonshu', 7, 'Marc: un puñetazo que aplasta en área (130). Steven: 6 medias lunas en abanico (35). Jake: te lanzas apuñalando (150).', () => {
      const m = P.nvMk || 0; if (m === 0) blast(P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, 110, 130, { kb: 40, stun: 0.6 }, '#f8fafc');
      else if (m === 1) fan(6, 0.9, { f: 'blade', d: 35, c: '#f8fafc', r: 7, sp: 800, bounce: 2 }); else dash(240, 150, { kb: 20 }, '#cbd5e1', 30); sfx('punch'); }],
    sec: ['Cambio de personalidad', 3, 'Pasas a la siguiente personalidad.', () => { P.nvMk = ((P.nvMk || 0) + 1) % 3; P._mkT = 0; say(MKN[P.nvMk], '#f8fafc'); }],
    ult: ['Eclipse de Khonshu', 'Khonshu tapa el sol: 6 s de noche en la que caen rayos de luna sobre los enemigos (16 × 60) y tus tres personalidades atacan a la vez.', () => {
      say('Khonshu', '#f8fafc', 26); zone('field', P.x, P.y, 600, 6, { follow: true, col: '#0f172a' }); rain(16, 70, 60, { stun: 0.4 }, '#f8fafc', 0.4);
      pet('assassin', 2, 6, { bite: 34, c: '#f8fafc' }); }],
    abEvo: ['Sr. Knight', 'Cada uso del Puño suelta también una media luna gigante (90).', () => shot(P.angle, { f: 'blade', d: 90, c: '#f8fafc', r: 14, sp: 700, pierce: 8 })],
    ultEvo: ['Avatar de Khonshu', 'Al acabar el eclipse, la luna llena te cura 50.', () => after(6, () => heal(50))],
    perks: [['mn1', 'Marc', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mn2', 'Steven', 'Las medias lunas rebotan una vez más.', 1, () => { P.wDmg *= 1.08; }],
      ['mn3', 'Jake', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }], ['mn4', 'Capa', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Puño de Khonshu', 'Al cambiar de personalidad, sueltas un destello lunar (100 alrededor).', () => { P.mnFlash = true; }],
    tick(dt) { P._mkT = (P._mkT || 0) + dt; if (P._mkT > 12) { P._mkT = 0; P.nvMk = ((P.nvMk || 0) + 1) % 3; pop(P.x, P.y, MKN[P.nvMk], '#f8fafc'); if (P.mnFlash) blast(P.x, P.y, 160, 100, { stun: 0.5 }, '#f8fafc'); } },
    anims: ['slam', 'call@0.6', 'power'] });

  // Omni-Man: viltrumita; cuanto más rápido vuela, más fuerte golpea
  def({ id: 'omniman', name: 'Omni-Man', role: 'tanque', rare: 'legendario', color: '#dc2626', body: '#f8fafc', hp: 190, speed: 265, melee: true, reach: 80, dmg: 22, rate: 2.2, weapon: 'Puños',
    desc: 'Pasiva «Viltrumita»: regeneras rápido y los enemigos con poca vida reciben un 40 % más (no tienes piedad).',
    atk: { t: 'melee', c: '#fecaca', look: 'punch', arc: 1.1, combo: 3, on: h => { for (const e of h) if (e.hp < e.maxHp * 0.4) hurt(e, P.c.dmg * 0.4); } },
    ab: ['Embestida viltrumita', 7, 'Vuelas a toda velocidad atravesando a todos (140) con un estampido sónico.', () => { dash(360, 140, { kb: 60 }, '#dc2626', 40); blast(P.x, P.y, 120, 0, null, '#fff', true); sfx('dash'); }],
    sec: ['El tren', 10, 'Agarras al enemigo más grande y lo estrellas contra los demás como el tren contra Mark (200 al agarrado, 90 a los de la línea).', () => {
      const e = strong(P.x, P.y, 1, 400)[0]; if (!e) return; hop(e); hurt(e, 200, { stun: 1 }); lineHit(e.x, e.y, P.angle, 360, 60, 90, { kb: 50 }); }],
    ult: ['¡PIENSA, MARK!', 'Agarras al más fuerte y le das 10 puñetazos seguidos (70 cada uno) y lo lanzas al suelo (onda de 150).', () => {
      const e = strong(P.x, P.y, 1, 600)[0]; say('¡PIENSA, MARK!', '#dc2626', 28); if (!e) return; hop(e);
      rep(10, 0.12, () => { if (!e.dead) { hurt(e, 70, { stun: 0.4 }); game.shake = Math.max(game.shake, 5); } }); after(1.3, () => blast(e.x, e.y, 200, 150, { kb: 60 }, '#dc2626')); }],
    abEvo: ['Romper la barrera del sonido', 'La embestida deja una onda al final (80).', () => after(0.25, () => blast(P.x, P.y, 140, 80, { kb: 40 }, '#fff'))],
    ultEvo: ['Imperio Viltrumita', 'Tras los puñetazos, vuelas y caes sobre los demás (5 × 100).', () => after(1.5, () => { strong(P.x, P.y, 5, 600).forEach((e, i) => after(i * 0.15, () => { if (!e.dead) { hop(e); hurt(e, 100, { kb: 30 }); } })); })],
    perks: [['om1', 'Nolan', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['om2', 'Regeneración', 'Regeneras 2 por segundo.', 2, () => { P.regen += 2; }],
      ['om3', 'Bigote', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['om4', 'Vuelo', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }]],
    leg: ['Conquistador', 'Los enemigos con poca vida reciben un 80 % más.', () => { P.wDmg *= 1.2; }],
    tick(dt) { heal(1.2 * dt * (P.hp < P.maxHp ? 1 : 0)); },
    anims: ['lunge', 'slam', 'punch'] });

  // Wonder Woman: brazaletes que paran balas y el lazo de la verdad
  def({ id: 'wonder', name: 'Wonder Woman', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#b91c1c', hp: 170, speed: 255, melee: true, reach: 92, dmg: 18, rate: 2.6, weapon: 'Espada y escudo',
    desc: 'Pasiva «Amazona»: parar balas con los brazaletes llena la barra de Fuerza amazona; llena, cruzas los brazaletes y suelta una onda dorada.',
    meter: { max: 100, c: '#facc15', name: 'Fuerza amazona' },
    atk: { t: 'melee', c: '#fde68a', look: 'cut', arc: 1.5, combo: 3, on: () => { const n = clearShots(P.x + Math.cos(P.angle) * 40, P.y + Math.sin(P.angle) * 40, 70); if (n) gain(n * 10); } },
    ab: ['Brazaletes de la sumisión', 8, 'Cruzas los brazaletes 2 s: paras todas las balas y, al soltarlos, la onda empuja y hace 90 (más si guardas Fuerza).', () => {
      zone('dome', P.x, P.y, 80, 2, { follow: true, eat: 1, col: '#facc15' }); guard(2); after(2, () => { const k = P.ktM || 0; P.ktM = 0; blast(P.x, P.y, 200, 90 + k * 2, { kb: 70, stun: 0.6 }, '#facc15'); game.shake = Math.max(game.shake, 8); }); }],
    sec: ['Lazo de la verdad', 9, 'Lanzas el lazo dorado: atrapa al enemigo, lo trae y lo deja sin moverse 2 s (60). Los atados dicen la verdad: reciben un 30 % más.', () => {
      const p = aimAt(420), e = near(p.x, p.y, 1, 200)[0]; if (!e) return; zone('beam', P.x, P.y, 3, 0.3, { a: angTo(e), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#facc15' }); grab(e, 60, 2); hurt(e, 60); e.nvWeak = game.t + 4; pop(e.x, e.y, 'Verdad', '#facc15'); }],
    ult: ['Golpe de Dios', 'Saltas y caes con la espada envuelta en rayos de Zeus (350 en 220) y luego disparas el rayo de los brazaletes en línea (250).', () => {
      say('¡Por Themyscira!', '#facc15', 24); const p = aimAt(300); blink(300, '#facc15');
      after(0.2, () => { blast(P.x, P.y, 220, 350, { kb: 60, stun: 1 }, '#facc15'); KT.bolt(P.x, P.y); game.shake = 18; });
      after(0.8, () => beam(P.angle, 700, 26, 250, { kb: 30 }, '#fde68a', 0.6)); }],
    abEvo: ['Escudo de Atenea', 'Mientras tienes los brazaletes cruzados te curas 10 por segundo.', () => { P.wwH = 2; }],
    ultEvo: ['Diana de Themyscira', 'El rayo sale en tres direcciones.', () => after(0.8, () => { for (const da of [-0.5, 0.5]) beam(P.angle + da, 600, 20, 150, null, '#fde68a', 0.5); })],
    perks: [['ww1', 'Hija de Zeus', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ww2', 'Amazona', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }],
      ['ww3', 'Escudo', '−10 % de daño recibido.', 2, () => { P.armor += 0.1; }], ['ww4', 'Lazo largo', 'El lazo se recarga un 25 % antes.', 1, () => { P.cdMult *= 0.75; }]],
    leg: ['Diosa de la guerra', 'La onda de la Fuerza llena estalla sola cada vez que se llena.', () => { P.wwAuto = true; }],
    onHurt(d) { gain(d * 0.5); },
    tick(dt) { if (P.wwH > 0) { P.wwH -= dt; heal(10 * dt); } if (P.wwAuto && has(100)) { P.ktM = 0; blast(P.x, P.y, 220, 290, { kb: 70 }, '#facc15'); pop(P.x, P.y, '¡Amazona!', '#facc15'); } },
    anims: ['force', 'slam', 'throw'] });

  // Flash: la Fuerza de la Velocidad se carga corriendo
  def({ id: 'flash', name: 'Flash', role: 'dano', rare: 'legendario', color: '#facc15', body: '#dc2626', hp: 105, speed: 330, melee: true, reach: 72, dmg: 8, rate: 9, weapon: 'Puños a supervelocidad',
    desc: 'Pasiva «Fuerza de la Velocidad»: correr carga la barra amarilla. La habilidad la gasta en un Puñetazo de masa infinita; cuanto más hayas corrido, más fuerte.',
    meter: { max: 100, c: '#facc15', name: 'Velocidad' },
    atk: { t: 'melee', c: '#fde047', look: 'elec', arc: 1.4, combo: 6 },
    ab: ['Puñetazo de masa infinita', 6, 'Das la vuelta al mundo y vuelves con un puñetazo: 80 + 4 por punto de Velocidad (gasta toda).', () => { const k = P.ktM || 0; P.ktM = 0; const e = near(P.x, P.y, 1, 300)[0]; if (e) hop(e); cone(120, 1, 80 + k * 4, { kb: 40 + k, stun: 0.6 }); if (k > 60) { game.shake = 16; game.flash = 0.2; } sfx('punch'); }],
    sec: ['Tornado de brazos', 8, 'Giras los brazos tan rápido que haces un tornado (40/s 3 s, levanta a los enemigos).', () => zone('vortex', P.x, P.y, 130, 3, { follow: true, pull: 120, dps: 40, col: '#fde047' })],
    ult: ['Speed Force', 'Corres tan rápido que el mundo se para 4 s: los enemigos se quedan congelados y les das 4 golpes a cada uno (30) antes de que el tiempo vuelva.', () => {
      say('Speed Force', '#fde047', 24); timeStop(4, 700, '#facc15'); P.ktM = 100; const L = foes(P.x, P.y, 700);
      rep(4, 0.8, () => { for (const e of L) if (!e.dead) hurt(e, 30); }); }],
    abEvo: ['Rayo de velocidad', 'El puñetazo lanza un rayo amarillo en línea (60).', () => beam(P.angle, 420, 12, 60, { stun: 0.3 }, '#fde047', 0.3)],
    ultEvo: ['Flashpoint', 'Al volver el tiempo, estallan rayos en todos (60).', () => after(4, () => { for (const e of foes(P.x, P.y, 700)) hurt(e, 60); })],
    perks: [['fl1', 'Barry Allen', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['fl2', 'Corredor', 'La Velocidad se carga un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }],
      ['fl3', 'Traje rojo', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['fl4', 'Reflejos', '+10 % de esquivar (esquivas un 10 % del daño).', 2, () => { P.flDg = (P.flDg || 0) + 0.1; }]],
    leg: ['Rayo de la Fuerza', 'Con la barra llena, vas un 30 % más rápido y atacas un 30 % más.', () => { P.flFull = true; }],
    onHurt(d) { if (Math.random() < (P.flDg || 0)) { heal(d); pop(P.x, P.y, 'Esquiva', '#fde047'); } },
    tick(dt) { if (P.moving) gain(9 * dt); if (P.flFull && has(100)) buff(0.2, false, true, true); },
    anims: ['lunge', 'spin', 'charge'] });

  // Aquaman: el agua le da fuerza; llama a las criaturas del mar
  def({ id: 'aquaman', name: 'Aquaman', role: 'tanque', rare: 'epico', color: '#f97316', body: '#15803d', hp: 170, speed: 245, melee: true, reach: 120, dmg: 17, rate: 2.4, weapon: 'Tridente',
    desc: 'Pasiva «Rey de los mares»: dentro de tu agua (charcos de la ola) eres un 30 % más fuerte y te curas.',
    atk: { t: 'melee', c: '#38bdf8', look: 'water', arc: 1, reach: 120, combo: 3 },
    ab: ['Ola', 7, 'Clavas el tridente y levantas una ola delante que empuja (100) y deja el suelo encharcado 5 s.', () => { cone(260, 1.1, 100, { kb: 80, slow: 0.4 }); zone('field', P.x + Math.cos(P.angle) * 120, P.y + Math.sin(P.angle) * 120, 150, 5, { col: '#0ea5e9', heal: 4, nvWater: 1 }); sfx('bass'); }],
    sec: ['¡Tiburones!', 12, 'Llamas a 3 tiburones que muerden a los enemigos (8 s).', () => { pet('shark', 3, 8, { bite: 34, seek: 340 }); say('¡A mí, hijos del mar!', '#38bdf8'); }],
    ult: ['Karathen', 'Llamas a la bestia legendaria: tentáculos gigantes salen del suelo y aplastan a todos alrededor durante 6 s (8 × 60).', () => {
      say('¡Karathen!', '#38bdf8', 26); zone('pet', P.x + Math.cos(P.angle) * 150, P.y + Math.sin(P.angle) * 150, 40, 6, { art: 'kraken', pulse: 0.75, pr: 200, pd: 60, pfx: { stun: 0.5 }, col: '#0ea5e9' }); }],
    abEvo: ['Tridente de Atlan', 'La ola sale doble.', () => after(0.3, () => cone(300, 1.2, 50, { kb: 60 }))],
    ultEvo: ['Rey de la Atlántida', 'El agua del Karathen te cura 40.', () => heal(40)],
    perks: [['aq1', 'Arthur Curry', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['aq2', 'Escamas', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }],
      ['aq3', 'Mera', 'La ola se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['aq4', 'Tridente largo', '+12 % de alcance.', 2, () => { P.reachMult *= 1.12; }]],
    leg: ['Siete mares', 'Siempre estás «en el agua».', () => { P.aqSea = true; }],
    tick() { const w = P.aqSea || mine('field').some(z => z.nvWater && d2(z.x, z.y, P.x, P.y) < z.r * z.r); if (w !== !!P._aqW) { P.wDmg *= w ? 1.3 : 1 / 1.3; P._aqW = w; } },
    anims: ['slam', 'call', 'power'] });

  // El Joker: el gas de la risa; los que se ríen no pueden atacar
  def({ id: 'jokerdc', name: 'El Joker', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#7e22ce', hp: 110, speed: 255, dmg: 12, rate: 3.2, weapon: 'Pistola de «BANG»',
    desc: 'Pasiva «¡Jajaja!»: los enemigos con gas de la risa se parten de risa (marcas): con 3 marcas se quedan riendo 2 s sin moverse. Cada uno que muere riéndose suma un chiste para la ulti.',
    meter: { max: 10, c: '#22c55e', name: 'Chistes' },
    atk: { t: 'shot', o: { f: 'bullet', c: '#facc15', sp: 900, r: 6, z: (b, e) => { if (Math.random() < 0.2) { pop(e.x, e.y, 'BANG!', '#facc15', 14); hurt(e, P.c.dmg); } } }, snd: 'rifle' },
    ab: ['Gas de la risa', 8, 'Una nube verde de gas de la risa (20/s 4 s) que marca a todos los que la respiran.', () => { const p = aimAt(260); zone('field', p.x, p.y, 140, 4, { dps: 20, col: '#22c55e', onTick: z => { if (z.t % 0.6 < 0.02) for (const e of foes(z.x, z.y, z.r)) if (mark(e, 1, 3) >= 3) { stun(e, 2); unmark(e); pop(e.x, e.y, 'JAJAJA', '#22c55e'); } } }); sfx('smoke'); }],
    sec: ['Dientes castañeteadores', 10, 'Sueltas 4 dentaduras de cuerda que corren a los enemigos y explotan (40).', () => { for (let k = 0; k < 4; k++) zone('pet', P.x, P.y, 10, 4, { art: 'gift', seek: 380, bite: 0, nvContact: 1, boomAt: 4, boomR: 70, boomD: 40, col: '#f8fafc' }); }],
    ult: ['¿Por qué tan serio?', 'Llenas la zona de regalos sorpresa (8) que explotan con confeti y fuego (100 cada uno, +20 por chiste).', () => {
      const k = P.ktM || 0; P.ktM = 0; say('¿Por qué tan serio?', '#22c55e', 24);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8, d = 120 + (i % 2) * 90; zone('pet', P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 16, 1.6, { art: 'gift', boomAt: 1.5, boomR: 110, boomD: 100 + k * 20, col: '#a855f7' }); } }],
    abEvo: ['Flor de ácido', 'El gas también deja el suelo con ácido (15/s más).', () => { const p = aimAt(260); zone('field', p.x, p.y, 120, 4, { dps: 15, col: '#84cc16' }); }],
    ultEvo: ['El Príncipe Payaso', 'Tras los regalos, todos los enemigos cercanos se ríen 2 s.', () => after(1.6, () => { for (const e of foes(P.x, P.y, 320)) stun(e, 2); })],
    perks: [['jk1', 'Ha ha ha', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jk2', 'BANG', 'El «BANG» sale un 15 % más.', 2, () => { P.critChance += 0.1; }],
      ['jk3', 'Payaso', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['jk4', 'Mal día', 'El gas se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Una broma mortal', 'Los chistes valen el doble.', () => { P.ktGain = 2; }],
    onKill(e) { if (e.stun > 0) gain(1, 10); },
    anims: ['throw', 'throw', 'power'] });

  // Harley Quinn: el bate cargado; cada combo hace un «home run»
  def({ id: 'harley', name: 'Harley Quinn', role: 'dano', rare: 'epico', color: '#f472b6', body: '#1e3a8a', hp: 125, speed: 270, melee: true, reach: 92, dmg: 16, rate: 3, weapon: 'Bate de béisbol',
    desc: 'Pasiva «¡Home run!»: el 4.º batazo del combo manda al enemigo volando y explota al caer. Cuanto más pegas sin parar, más loca te vuelves (+5 % de daño por golpe seguido, hasta +40 %).',
    atk: { t: 'melee', c: '#f472b6', look: 'heavy', arc: 1.5, combo: 4, finMul: 2, finFx: { kb: 140 }, on: (h, fin) => { const c = KT.combo(1.4); P.hqLoco = Math.min(8, c); if (P.poison) for (const e of h) status(e, { poison: 8 }); if (fin) for (const e of h) after(0.4, () => blast(e.x, e.y, 70, 25, null, '#f472b6', true)); } },
    ab: ['Mazo gigante', 7, 'Sacas el mazo enorme y lo estampas (150 en área, aturde).', () => { blast(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 120, 150, { stun: 1, kb: 40 }, '#f472b6'); pop(P.x, P.y, '¡PUM!', '#f472b6', 20); sfx('slam'); }],
    sec: ['Pistola de confeti', 9, 'Una ráfaga de confeti explosivo en abanico (8 × 30).', () => fan(8, 1, { f: 'pixel', d: 30, c: '#f472b6', r: 6, sp: 700, boom: 50, bd: 15 })],
    ult: ['¡Fiesta en Gotham!', 'Llegan tus hienas Bud y Lou (10 s) y lanzas 6 bombas de confeti alrededor (90 cada una).', () => {
      say('¡Hola, Puddin\'!', '#f472b6', 22); pet('dogb', 2, 10, { bite: 32, seek: 300 });
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; zone('mark', P.x + Math.cos(a) * 140, P.y + Math.sin(a) * 140, 90, 1, { boomAt: 0.9, boomR: 100, boomD: 90, col: '#f472b6' }); } }],
    abEvo: ['Patines', 'Tras el mazo, ganas velocidad 3 s.', () => buff(3, false, true)],
    ultEvo: ['Aves de presa', 'Las bombas dejan confeti que frena.', () => after(1, () => zone('field', P.x, P.y, 220, 4, { slow: 0.5, col: '#f472b6' }))],
    perks: [['hq1', 'Dra. Quinzel', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hq2', 'Gimnasta', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['hq3', 'Bate con clavos', 'Los batazos sangran (8/s).', 1, () => { P.poison = true; }], ['hq4', 'Loca de remate', 'La locura llega a +60 %.', 1, () => { P.hqMax = 12; }]],
    leg: ['Reina de Gotham', 'Cada home run hace explotar una bomba más grande (100).', () => { P.wDmg *= 1.2; }],
    tick() { const c = game.t - (P.ktCoT || -9) < 1.4 ? Math.min(P.hqMax || 8, P.ktCo || 0) : 0; const m = 1 + 0.05 * c; P.wDmg *= m / (P._hqM || 1); P._hqM = m; },
    anims: ['slam', 'throw', 'call'] });

  // Cyborg: conectado a todo; cambia de arma entre cañón sónico y misiles
  def({ id: 'cyborg', name: 'Cyborg', role: 'apoyo', rare: 'epico', color: '#ef4444', body: '#94a3b8', hp: 150, speed: 235, dmg: 13, rate: 3, weapon: 'Cañón sónico',
    desc: 'Pasiva «Caja Madre»: escaneas a los enemigos que golpeas (marca): los marcados reciben un 20 % más de todo tu equipo. ¡Booyah!',
    atk: { t: 'shot', o: { f: 'wave', c: '#ef4444', sp: 900, r: 7, pierce: 2, z: (b, e) => { e.nvWeak = game.t + 3; } }, snd: 'zap' },
    ab: ['Cañón sónico cargado', 7, 'Cargas el brazo y disparas una onda sónica en cono (130, aturde).', () => { after(0.3, () => { cone(300, 0.7, 130, { kb: 60, stun: 0.6 }); say('¡BOOYAH!', '#ef4444', 20); sfx('boom'); }); }],
    sec: ['Tubo explosivo', 12, 'La Caja Madre abre un Boom Tube: te teletransportas donde apuntas y curas 30 a los aliados de allí.', () => { blink(420, '#38bdf8'); after(0.1, () => { cure(30, 200); blast(P.x, P.y, 120, 50, { kb: 30 }, '#38bdf8'); }); }],
    ult: ['Conexión total', 'Te conectas a todo: marcas a todos los enemigos de la pantalla 8 s, los hombros sueltan 12 misiles a los marcados (60 cada uno) y curas 40 al equipo.', () => {
      say('Conectado.', '#ef4444', 22); for (const e of foes(P.x, P.y, 700)) e.nvWeak = game.t + 8; cure(40, 500);
      strong(P.x, P.y, 12, 700).forEach((e, i) => after(i * 0.08, () => { if (!e.dead) shot(angTo(e), { f: 'fire', d: 60, c: '#ef4444', r: 6, sp: 700, homing: 5, boom: 60, bd: 20 }); })); }],
    abEvo: ['Sobrecarga', 'El cañón sale doble.', () => after(0.55, () => cone(300, 0.7, 70, { kb: 40 }))],
    ultEvo: ['Liga de la Justicia', 'Después, un escudo de 3 s para todo el equipo.', () => { guard(3); for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 3); }],
    perks: [['cy1', 'Victor Stone', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['cy2', 'Blindaje', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }],
      ['cy3', 'Reparación', 'Regeneras 1,5 por segundo.', 2, () => { P.regen += 1.5; }], ['cy4', 'Cañón', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Caja Madre', 'Los marcados reciben un 35 % más.', () => { P.wDmg *= 1.15; }],
    anims: ['charge', 'vanish', 'power'] });
})();
