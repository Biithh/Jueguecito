'use strict';
// =============================================================== Kits del Elenco · dibujos, películas, series e internet (16-12-2026)
(() => {
  const { hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const { def, gain, has, spend, form, inF, mark, marks, unmark, timeStop, grab, hop, pet, aimAt, angTo, hpf, heal, combo, bolt } = KT;
  const B = NV.basic;
  const shieldUp = (n, max) => { P.extraHp = Math.min(max || n, (P.extraHp || 0) + n); };

  NV.art.batWake=(g,z,f)=>{
    g.rotate(z.a);g.globalAlpha*=(1-f)*.65;g.strokeStyle=z.col;g.lineWidth=2.2*(1-f);
    for(const j of [-1,1]){
      g.beginPath();g.arc(0,0,62+(z.r-62)*(1-(1-f)**2),j*1.65-1.13,j*1.65+1.13);g.stroke()
    }
  };
  // Marceline: se come el color rojo de las cosas
  def({ id: 'marceline', name: 'Marceline', role: 'dano', rare: 'legendario', color: '#dc2626', body: '#1f2937', hp: 125, speed: 260, melee: true, reach: 104, dmg: 18, rate: 2.4, weapon: 'Hacha-bajo',
    desc: 'Pasiva «Reina de los Vampiros»: no bebe sangre, se come el ROJO. Lo que le quita a los enemigos llena la barra de Rojo y la cura; los enemigos sin rojo se quedan grises (reciben +25 %).',
    meter: { max: 100, c: '#dc2626', name: 'Rojo' },
    atk: { t: 'melee', c: '#dc2626', look: 'heavy', arc: 1.5, combo: 3, on: h => gain(h.length * 2) },
    ab: ['Comerse el rojo', 7, 'Chupas el rojo de todos los enemigos cercanos con hilos rojos: 50 a cada uno, te curas 8 por enemigo y se quedan grises 5 s.', () => {
      const h = foes(P.x, P.y, 220); for (const e of h) { hurt(e, 50, { weak: 5, slow: 0.3 }); zone('beam', e.x, e.y, 2, 0.4, { a: Math.atan2(P.y - e.y, P.x - e.x), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#dc2626' }); } heal(8 * h.length); gain(h.length * 6); sfx('bite'); }],
    sec: ['Forma de murciélago', 9, 'Te conviertes en murciélago y vuelas a donde apuntas sin que te toquen (60 al llegar).', () => { blink(380, '#7f1d1d'); guard(0.5); pet('bat', 3, 2, { bite: 20, seek: 300 }); after(0.1, () => blast(P.x, P.y, 100, 60, null, '#dc2626')); }],
    ult: ['Forma de monstruo', 'Durante 8 s te conviertes en un murciélago gigante. Atacas con las garras y das 8 aleteos que infligen 70 de daño y recuperan Rojo.', () => {
      say('¡Soy la Reina de los Vampiros!', '#dc2626', 20); form('monstruo', 8, { dmg: true, aura: ['flame', '#7f1d1d'] }); P.armor += 0.3;
      rep(8, .8, () => {
        if(!inF('monstruo'))return;
        const h=foes(P.x,P.y,230);
        for(const e of h)hurt(e,70,{kb:30});
        gain(h.length*3);
        NV.paint.visual('batWake',P.x,P.y,230,.41,'#cd95b9',P.angle);
      }); after(8, () => { P.armor -= 0.3; }); }],
    abEvo: ['Fresas', 'Comerte el rojo también deja a los grises aturdidos 0,8 s.', () => { for (const e of foes(P.x, P.y, 220)) stun(e, 0.8); }],
    ultEvo: ['Canción de Marcy', 'Cada aleteo cura 10 a los aliados cercanos.', () => rep(8, 0.8, () => cure(10, 260))],
    perks: [['mc1', 'Hacha-bajo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mc2', 'Mil años', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }],
      ['mc3', 'Sombrilla', '−10 % de daño recibido.', 2, () => { P.armor += 0.1; }], ['mc4', 'Glotona', 'El rojo se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }]],
    leg: ['Reina de la Nocheósfera', 'Con el Rojo lleno, te curas 3 por segundo y pegas un 25 % más.', () => { P.mcLeg = true; }],
    tick(dt) { if (P.mcLeg && has(100)) { heal(3 * dt); if (!P._mcL) { P._mcL = 1; P.wDmg *= 1.25; } } else if (P._mcL) { P._mcL = 0; P.wDmg /= 1.25; } },
    anims: ['call', 'vanish', 'power'] });

  // Patricio: debajo de su roca; ¡Wumbo!
  def({ id: 'patricio', name: 'Patricio', role: 'tanque', rare: 'raro', color: '#f9a8d4', body: '#16a34a', hp: 200, speed: 220, melee: true, reach: 78, dmg: 19, rate: 2, weapon: 'Puños',
    desc: 'Pasiva «Demasiado tonto para el dolor»: un 15 % de los golpes ni los nota («¿eh?»). Le encanta dormir: quieto 2 s, se cura 4 por segundo.',
    atk: { t: 'melee', c: '#f9a8d4', look: 'punch', arc: 1.2, combo: 3 },
    ab: ['Rodar', 6, 'Te haces una bola y ruedas atropellando a todos (100).', () => { P.nvRoll = 0.6; dash(320, 100, { kb: 60 }, '#f9a8d4', 40); sfx('dash'); }],
    sec: ['Debajo de la roca', 10, 'Te metes debajo de tu roca 2,5 s: nadie te toca y te curas 40. Al salir, la roca aplasta (90).', () => { P.nvRock = 2.5; guard(2.5); heal(40); after(2.5, () => blast(P.x, P.y, 140, 90, { kb: 50 }, '#78716c')); }],
    ult: ['¡Wumbo!', '«Yo wumbo, tú wumbas, él wumba.» Te haces gigante 8 s: −40 % de daño, puñetazos el doble de grandes y cada paso aplasta (40 alrededor).', () => {
      say('¡WUMBO!', '#f9a8d4', 26); form('wumbo', 8, { dmg: true, aura: ['glow', '#f9a8d4'] }); P.armor += 0.4; P.reachMult *= 1.6;
      rep(16, 0.5, () => blast(P.x, P.y, 120, 40, { kb: 20 }, '#f9a8d4', true)); after(8, () => { P.armor -= 0.4; P.reachMult /= 1.6; }); }],
    abEvo: ['¿Es esto la mayonesa?', 'Al rodar dejas un charco de mayonesa que frena (3 s).', () => zone('field', P.x, P.y, 100, 3, { slow: 0.6, col: '#fef9c3' })],
    ultEvo: ['Bob Esponja', 'Bob Esponja te anima: te curas 60.', () => heal(60)],
    perks: [['pt1', 'Estrella de mar', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['pt2', 'Krabby Patty', 'Regeneras 1,5 por segundo.', 2, () => { P.regen += 1.5; }],
      ['pt3', 'Fuerza bruta', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['pt4', 'Sin cerebro', 'No notas el 25 % de los golpes.', 1, () => { P.ptDumb = 0.25; }]],
    leg: ['Patricio Estrella', 'Dormir cura 10 por segundo.', () => { P.ptLeg = true; }],
    onHurt(d) { if (Math.random() < (P.ptDumb || 0.15)) { heal(d); pop(P.x, P.y, '¿Eh?', '#f9a8d4'); } },
    tick(dt) { if (P.nvRoll > 0) P.nvRoll -= dt; if (P.nvRock > 0) P.nvRock -= dt; if (!P.moving && !(P.fireCd > 0)) { P._ptS = (P._ptS || 0) + dt; if (P._ptS > 2) { heal((P.ptLeg ? 10 : 4) * dt); if (P._ptS % 2 < dt) pop(P.x, P.y, 'Zzz', '#f9a8d4'); } } else P._ptS = 0; },
    anims: ['lunge', 'plant', 'roar'] });

  // Homer: los dónuts lo curan y lo hacen más fuerte
  def({ id: 'homer', name: 'Homer Simpson', role: 'tanque', rare: 'raro', color: '#fde047', body: '#f8fafc', hp: 190, speed: 225, dmg: 14, rate: 2.6, weapon: 'Dónuts',
    desc: 'Pasiva «Mmm… dónuts»: los enemigos sueltan dónuts; cada dónut te cura 10 y te da +3 % de daño hasta la ulti (máximo 10). Cuando te hacen mucho daño: «¡D\'oh!».',
    meter: { max: 10, c: '#f472b6', name: 'Dónuts' },
    atk: { t: 'shot', o: { f: 'ring', c: '#f472b6', sp: 650, r: 8, spin: 1 }, snd: 'throw' },
    ab: ['Barrigazo', 6, 'Te lanzas con la barriga por delante y rebotas (90, empuja mucho).', () => { dash(220, 90, { kb: 110 }, '#fde047', 44); sfx('slam'); }],
    sec: ['Duff', 10, 'Te bebes una Duff: te curas 40 y corres más 4 s (y eructas: 40 en cono).', () => { heal(40); buff(4, false, true); after(0.5, () => { cone(160, 1, 40, { kb: 40 }); pop(P.x, P.y, '¡BUUURP!', '#fde047'); }); }],
    ult: ['Cerdo Araña', '«Cerdo Araña, Cerdo Araña…» Aparece Plopper y se pasea por el techo: cae sobre los enemigos 8 veces (80) y luego te comes todos los dónuts de golpe (+30 de vida cada uno).', () => {
      say('♪ Cerdo Araña ♪', '#f9a8d4', 22); rain(8, 80, 80, { stun: 0.5 }, '#f9a8d4', 0.45); const k = P.ktM || 0; P.ktM = 0; heal(30 * k); P.wDmg /= 1 + 0.03 * k; P._hmK = 0; }],
    abEvo: ['¡Por qué, tú…!', 'El barrigazo deja a los enemigos aturdidos 1 s.', () => after(0.25, () => { for (const e of foes(P.x, P.y, 120)) stun(e, 1); })],
    ultEvo: ['Central nuclear', 'Una barra de uranio cae y deja el suelo radiactivo (30/s 5 s).', () => { const p = aimAt(260); zone('field', p.x, p.y, 150, 5, { dps: 30, col: '#84cc16' }); }],
    perks: [['hm1', 'Barriga', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['hm2', 'Moe', 'La Duff se recarga un 25 % antes.', 1, () => { P.cdMult *= 0.75; }],
      ['hm3', 'Glaseado', 'Los dónuts curan 20.', 1, () => { P.hmD = 20; }], ['hm4', 'Inspector de seguridad', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Mmm… legendario', 'Puedes guardar 20 dónuts.', () => { P.hmBig = true; }],
    onKill() { if (Math.random() < 0.35) { const mx = P.hmBig ? 20 : 10, k0 = P.ktM || 0; gain(1, mx); if (P.ktM > k0) { heal(P.hmD || 10); P.wDmg *= (1 + 0.03 * P.ktM) / (1 + 0.03 * k0); pop(P.x, P.y, 'Mmm… 🍩', '#f472b6'); } } },
    onHurt(d) { if (d > 20) pop(P.x, P.y, "¡D'oh!", '#fde047', 18); },
    anims: ['lunge', 'call', 'power'] });

  // Shrek: los ogros tienen capas
  def({ id: 'shrek', name: 'Shrek', role: 'tanque', rare: 'epico', color: '#84cc16', body: '#78350f', hp: 205, speed: 230, melee: true, reach: 84, dmg: 21, rate: 2.2, weapon: 'Puños de ogro',
    desc: 'Pasiva «Los ogros son como cebollas»: tienes 3 capas de escudo (25 cada una) que vuelven solas, una cada 6 s.',
    atk: { t: 'melee', c: '#84cc16', look: 'punch', arc: 1.3, combo: 3 },
    ab: ['Lucha libre', 7, 'Como en el torneo de Lord Farquaad: saltas sobre el enemigo más cercano y lo estampas con un placaje (150 + 60 alrededor).', () => { const e = near(P.x, P.y, 1, 320)[0]; if (!e) return; hop(e); hurt(e, 150, { stun: 1 }); blast(P.x, P.y, 120, 60, { kb: 40 }, '#84cc16'); sfx('slam'); }],
    sec: ['¡Burro!', 12, 'Llega Burro hablando sin parar: atrae a los enemigos (los provoca) y da coces 8 s.', () => { pet('donkey', 1, 8, { bite: 30, taunt: 1, r: 16 }); say('¡Burro!', '#94a3b8'); }],
    ult: ['¡ESTA ES MI CIÉNAGA!', 'Ruges con la boca abierta: todos los enemigos de alrededor salen volando y se quedan aturdidos (150), y Dragona baja a echar fuego (220 en línea).', () => {
      say('¡¡ESTA ES MI CIÉNAGA!!', '#84cc16', 24); blast(P.x, P.y, 300, 150, { kb: 140, stun: 1.5 }, '#84cc16'); game.shake = 16; sfx('roar');
      after(0.8, () => beam(P.angle, 700, 50, 220, { burn: 25, bt: 3 }, '#f97316', 0.8)); }],
    abEvo: ['Ogrito', 'Tras el placaje sale uno de tus bebés ogro a morder (6 s).', () => pet('ogrito', 1, 6, { bite: 24 })],
    ultEvo: ['Gato con Botas', 'El rugido también te llena las capas.', () => shieldUp(75, 75)],
    perks: [['sh1', 'Ogro', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['sh2', 'Cebolla', 'Las capas vuelven cada 4 s.', 1, () => { P.shFast = true; }],
      ['sh3', 'Fiona', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['sh4', 'Ciénaga', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }]],
    leg: ['Rey de Muy Muy Lejano', 'Tienes 5 capas.', () => { P.shMax = 125; }],
    tick(dt) { P._shT = (P._shT || 0) + dt; if (P._shT > (P.shFast ? 4 : 6)) { P._shT = 0; if ((P.extraHp || 0) < (P.shMax || 75)) shieldUp(25, P.shMax || 75); } },
    anims: ['lunge', 'call', 'roar'] });

  // Po: la paz interior y la llave del dedo Wuxi
  def({ id: 'po', name: 'Po', role: 'tanque', rare: 'epico', color: '#f8fafc', body: '#78350f', hp: 185, speed: 245, melee: true, reach: 80, dmg: 16, rate: 3, weapon: 'Kung fu',
    desc: 'Pasiva «Paz interior»: si no te mueves 0,5 s, atrapas las balas que te llegan y las devuelves como en la película. ¡Y las barrigas rebotan!',
    atk: { t: 'melee', c: '#facc15', look: 'punch', arc: 1.3, combo: 4 },
    ab: ['Barriga rebotante', 6, 'La barriga de Po: rebota a todos los de alrededor muy lejos (90).', () => { blast(P.x, P.y, 140, 90, { kb: 140 }, '#f8fafc'); pop(P.x, P.y, '¡BOING!', '#f8fafc', 18); sfx('slam'); }],
    sec: ['Bollos al vapor', 10, 'Te comes unos bollos del señor Ping: te curas 50 y curas 20 a los aliados.', () => { heal(50); cure(20, 220); pop(P.x, P.y, '🥟', '#f8fafc', 20); }],
    ult: ['Llave del dedo Wuxi', '«¡Skadoosh!» Agarras el dedo del enemigo más fuerte: lo destierras al reino de los espíritus (500; mata a los mobs normales) con una onda dorada (150).', () => {
      const e = strong(P.x, P.y, 1, 600)[0]; say('¡SKADOOSH!', '#facc15', 26); if (!e) return; hop(e); stun(e, 1);
      after(0.8, () => { hurt(e, 500, { exec: 1 }); blast(e.x, e.y, 260, 150, { kb: 80 }, '#facc15'); game.flash = 0.4; game.shake = 14; }); }],
    abEvo: ['Estilo del panda', 'La barriga lanza 6 bolas de energía dorada (30).', () => ringShots(6, { f: 'orb', d: 30, c: '#facc15', r: 7, sp: 600 })],
    ultEvo: ['Guerrero Dragón', 'El chi te cura entero.', () => { P.hp = P.maxHp; }],
    perks: [['po1', 'Los Cinco Furiosos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['po2', 'Panza', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }],
      ['po3', 'Maestro Shifu', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['po4', 'Paz total', 'Atrapas balas incluso moviéndote.', 1, () => { P.poPeace = true; }]],
    leg: ['Maestro del chi', 'Cada bala devuelta hace 40.', () => { P.wDmg *= 1.15; }],
    tick(dt) { if (!P.moving || P.poPeace) { P._poS = (P._poS || 0) + dt; if (P._poS > 0.5) { const n = clearShots(P.x, P.y, 80); if (n) { for (let k = 0; k < n; k++) shot(P.angle + rand(-0.3, 0.3), { f: 'orb', d: 40, c: '#facc15', sp: 900, r: 5 }); pop(P.x, P.y, 'Paz interior', '#facc15'); } } } else P._poS = 0; },
    anims: ['slam', 'call', 'power'] });

  // Stitch: experimento 626, cuatro brazos
  def({ id: 'stitch', name: 'Stitch', role: 'dano', rare: 'epico', color: '#3b82f6', body: '#3b82f6', hp: 130, speed: 275, dmg: 7, rate: 9, range: 500, weapon: 'Pistolas de plasma',
    desc: 'Pasiva «Experimento 626»: diseñado para destruir. Cada enemigo que cae llena la barra de Destrucción; llena, te enfadas (antenas fuera) 6 s.',
    meter: { max: 20, c: '#3b82f6', name: 'Destrucción' },
    atk: { t: 'shot', o: { f: 'orb', c: '#22d3ee', sp: 1000, r: 4 }, alt: true, spread: 0.08, snd: 'zap' },
    ab: ['Cuatro brazos', 9, 'Sacas los otros dos brazos y disparas cuatro pistolas a la vez 3 s.', () => { P.nvArms = 3; buff(3, false, false, true); rep(12, 0.25, () => fan(2, 0.3, { f: 'orb', d: 7, c: '#22d3ee', sp: 1000, r: 4 })); }],
    sec: ['Bola rodante', 7, 'Te enrollas en una bola y rebotas contra los enemigos (70).', () => dash(300, 70, { kb: 60 }, '#3b82f6', 30)],
    ult: ['¡Ohana!', '«Ohana significa familia.» Lilo te abraza: te curas entero, te enfadas 8 s y levantas un coche… y lo lanzas (300 en área).', () => {
      say('¡Ohana!', '#3b82f6', 24); P.hp = P.maxHp; P.nvMad = 8; buff(8, true, true, true);
      const p = aimAt(300); zone('mark', p.x, p.y, 150, 1.1, { boomAt: 1, boomR: 150, boomD: 300, col: '#ef4444', drop: 1 }); }],
    abEvo: ['Hiperactivo', 'Los cuatro brazos duran 5 s.', () => { P.nvArms = 5; buff(5, false, false, true); }],
    ultEvo: ['Jumba', 'Jumba te ayuda con un rayo de plasma (200 en línea).', () => after(1.2, () => beam(P.angle, 600, 26, 200, { kb: 30 }, '#a855f7', 0.5))],
    perks: [['st5', '626', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['st6', 'Pistolas', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }],
      ['st7', 'Duro', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['st8', 'Elvis', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }]],
    leg: ['Experimento perfecto', 'La destrucción se llena el doble.', () => { P.ktGain = 2; }],
    onKill() { gain(1, 20); },
    tick(dt) { if (P.nvArms > 0) P.nvArms -= dt; if (P.nvMad > 0) P.nvMad -= dt; if (has(20)) { P.ktM = 0; P.nvMad = 6; buff(6, true, true); say('¡Grrr!', '#3b82f6'); } },
    anims: ['castp', 'lunge', 'call'] });

  // Buzz Lightyear
  def({ id: 'buzz', name: 'Buzz Lightyear', role: 'dano', rare: 'epico', color: '#22c55e', body: '#f8fafc', hp: 130, speed: 250, dmg: 15, rate: 3.2, range: 640, weapon: 'Láser de muñeca',
    desc: 'Pasiva «Guardián del Espacio»: el láser de la muñeca marca a los enemigos (+25 % de daño 3 s). Si te quedas a 1 de vida, te vuelves a levantar una vez: «¡No soy un juguete!».',
    atk: { t: 'beam', c: '#ef4444', len: 640, w: 4, fx: { weak: 3 } },
    ab: ['Alas', 7, 'Despliegas las alas y planeas en la dirección elegida. El vuelo empuja e inflige 80 de daño.',()=>Escena.flight(P,false)],
    sec: ['Karate', 6, 'El golpe de kárate de Buzz: tajo con la mano (110, aturde).', () => cone(110, 1, 110, { stun: 0.8, kb: 30 })],
    ult: ['¡Hasta el infinito y más allá!', 'Vuelas en la dirección elegida (intocable 2 s) y caes sobre los enemigos disparando el láser a todos (12 × 50) con una onda al aterrizar (180).', () => {
      say('¡Hasta el infinito y más allá!', '#22c55e', 20); Escena.flight(P,true);
      rep(12, 0.12, () => { const nearBuzz=near(P.x,P.y,8,600), e=nearBuzz[Math.floor(Math.random()*nearBuzz.length)]; if (e) { hurt(e, 50, { weak: 3 }); const f=P.flightBuzz, y=P.y-(f?64*Math.sin(Math.PI*f.t/f.d):0); zone('beam', P.x, y, 3, 0.15, { a: Math.atan2(e.y-y,e.x-P.x), len: Math.hypot(e.x - P.x, e.y - y), col: '#ef4444' }); } });
       }],
    abEvo: ['Modo español', '¡Buzz baila! El vuelo deja 4 giros flamencos alrededor (40).', () => after(0.3, () => cone(120, TAU, 40, { kb: 30 }))],
    ultEvo: ['Comando Estelar', 'Al aterrizar llegan los marcianitos con su «¡Ooooh!» y te curan 40.', () => after(1.9, () => heal(40))],
    perks: [['bz1', 'Star Command', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['bz2', 'Casco', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }],
      ['bz3', 'Láser', 'El láser marca el doble de tiempo.', 1, () => { P.wDmg *= 1.08; }], ['bz4', 'Alas', 'Las alas se recargan un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Zurg', 'Te levantas dos veces.', () => { P.bzLives = 2; }],
    onRevive() { P.hp = P.maxHp * 0.4; say('¡No soy un juguete!', '#22c55e'); if ((P.bzLives || 1) > 1) { P.bzLives--; P.ktLife = 1; } },
    tick() { if (!P._bzI) { P._bzI = 1; P.ktLife = 1; } },
    anims: ['vanish', 'punch', 'power'] });

  // Zuko: fuego con la respiración y el honor
  def({ id: 'zuko', name: 'Zuko', role: 'dano', rare: 'epico', color: '#f97316', body: '#991b1b', hp: 125, speed: 260, melee: true, reach: 90, dmg: 15, rate: 3.2, weapon: 'Espadas dao y fuego',
    desc: 'Pasiva «Honor»: luchar cara a cara llena la barra de Honor. Con 100, las dos espadas dao arden: los tajos queman y lanzan llamas.',
    meter: { max: 100, c: '#f97316', name: 'Honor' },
    atk: { t: 'melee', c: '#fb923c', look: 'cut', arc: 1.5, combo: 4, on: h => { gain(h.length * 2.5); if (has(100)) { for (const e of h) status(e, { burn: 15, bt: 2 }); shot(P.angle, { f: 'fire', d: 12, c: '#f97316', sp: 700, r: 7, life: 0.4 }); } } },
    ab: ['Patada de fuego', 6, 'Una patada giratoria que suelta un arco de fuego (90 y quema).', () => { cone(180, 2, 90, { burn: 20, bt: 3, kb: 30 }); sfx('flame'); }],
    sec: ['Redirigir el rayo', 10, 'La técnica de Iroh: 1,2 s en guardia; si te golpean, recoges el rayo y lo disparas en línea (200). Si no, lo disparas igual (100).', () => { guard(1.2); P.zkR = 1; after(1.2, () => { beam(P.angle, 700, 14, P.zkR === 2 ? 200 : 100, { stun: 0.5 }, '#93c5fd', 0.4); P.zkR = 0; }); }],
    ult: ['Agni Kai', 'Retas a duelo al enemigo más fuerte: un anillo de fuego os encierra 6 s (los de fuera no entran) y le haces el doble de daño. Al acabar, una llamarada (250).', () => {
      const e = strong(P.x, P.y, 1, 500)[0]; say('¡Agni Kai!', '#f97316', 24); if (!e) return; e.nvWeak = game.t + 6; zone('dome', e.x, e.y, 150, 6, { col: '#f97316', dps: 30 });
      after(6, () => { if (!e.dead) hurt(e, 250, { burn: 30 }); cone(260, 1, 120, { burn: 20 }); }); }],
    abEvo: ['Puños de fuego', 'La patada lanza también 3 bolas de fuego (35).', () => fan(3, 0.5, { f: 'fire', d: 35, c: '#f97316', sp: 700, r: 8 })],
    ultEvo: ['Cometa de Sozin', 'Durante el Agni Kai tu fuego hace +50 %.', () => buff(6, true)],
    perks: [['zk1', 'Nación del Fuego', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['zk2', 'Tío Iroh', 'Regeneras 1 por segundo (con té).', 2, () => { P.regen += 1; }],
      ['zk3', 'Espadas dao', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['zk4', 'Cicatriz', 'El Honor se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }]],
    leg: ['Señor del Fuego', 'Empiezas con el Honor lleno y no baja.', () => { P.ktM = 100; P.zkLeg = true; }],
    onHurt() { if (P.zkR === 1) { P.zkR = 2; pop(P.x, P.y, '⚡', '#93c5fd'); } if (!P.zkLeg) P.ktM = Math.max(0, (P.ktM || 0) - 4); },
    anims: ['spin', 'force', 'power'] });

  // Toph: siente a los enemigos por el suelo
  def({ id: 'toph', name: 'Toph', role: 'tanque', rare: 'epico', color: '#16a34a', body: '#16a34a', hp: 170, speed: 235, dmg: 20, rate: 1.9, range: 520, weapon: 'Tierra',
    desc: 'Pasiva «Sentido sísmico»: es ciega, pero ve con los pies: todos los enemigos que se mueven por el suelo quedan marcados y reciben +25 % de su daño.',
    atk: { t: 'shot', o: { f: 'rock', c: '#a16207', sp: 760, r: 9, kb: 25 }, snd: 'throw' },
    ab: ['Pilares de tierra', 6, 'Golpeas el suelo y sale una fila de pilares hacia delante (5 × 50, lanzan por los aires).', () => { for (let k = 1; k <= 5; k++) after(k * 0.06, () => blast(P.x + Math.cos(P.angle) * k * 65, P.y + Math.sin(P.angle) * k * 65, 55, 50, { stun: 0.6, kb: 20 }, '#a16207')); sfx('slam'); }],
    sec: ['Armadura de tierra', 12, 'Te cubres de roca 5 s: −50 % de daño y escudo de 60.', () => { shieldUp(60, 60); P.armor += 0.5; aura(5, 'glow', '#a16207'); after(5, () => { P.armor -= 0.5; }); }],
    ult: ['Metal control', 'La primera maestra del metal: ondas sísmicas que salen de ti 3 veces (120 en 260, lanzan) y doblas las armaduras de los enemigos (reciben +25 % 6 s).', () => {
      say('¡Soy la mejor maestra tierra del mundo!', '#16a34a', 18); rep(3, 0.5, () => { blast(P.x, P.y, 260, 120, { kb: 60, stun: 0.6, weak: 6 }, '#a16207'); game.shake = Math.max(game.shake, 12); }); }],
    abEvo: ['Arena movediza', 'Los pilares dejan arenas movedizas que frenan (4 s).', () => zone('field', P.x + Math.cos(P.angle) * 180, P.y + Math.sin(P.angle) * 180, 120, 4, { slow: 0.7, col: '#a16207' })],
    ultEvo: ['Bandida Ciega', 'Al acabar, lanzas una roca gigante (220).', () => after(1.5, () => shot(P.angle, { f: 'rock', d: 220, c: '#78350f', sp: 600, r: 24, pierce: 6 }))],
    perks: [['tp1', 'Beifong', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tp2', 'Roca', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }],
      ['tp3', 'Pies descalzos', 'Los pilares se recargan un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['tp4', 'Tozuda', '−10 % de daño recibido.', 2, () => { P.armor += 0.1; }]],
    leg: ['Jefa de policía', 'Las rocas se convierten en metal: atraviesan a 2.', () => { P.pierce += 2; P.wDmg *= 1.1; }],
    tick() { P._tpT = (P._tpT || 0) + 1; if (P._tpT % 20 === 0) for (const e of foes(P.x, P.y, 500)) if (e.speed > 0 && !(e.stun > 0)) e.nvWeak = game.t + 0.6; },
    anims: ['slam', 'plant', 'power'] });

  // Korra: los cuatro elementos y el Estado Avatar
  const KE = ['Agua', 'Tierra', 'Fuego', 'Aire'], KC = ['#38bdf8', '#a16207', '#f97316', '#e2e8f0'], KF = [{ slow: 0.5 }, { stun: 0.4, kb: 30 }, { burn: 15, bt: 2 }, { kb: 70 }];
  def({ id: 'korra', name: 'Korra', role: 'dano', rare: 'legendario', color: '#0ea5e9', body: '#1e3a8a', hp: 150, speed: 255, melee: true, reach: 86, dmg: 17, rate: 2.8, weapon: 'Los cuatro elementos',
    desc: 'Pasiva «Avatar»: tus puñetazos de pro-control usan el elemento activo (agua frena, tierra aturde, fuego quema, aire empuja). La habilidad lanza su técnica y pasa al siguiente.',
    bar: () => [((P.nvEl || 0) + 1) / 4, KC[P.nvEl || 0], 'Elemento: ' + KE[P.nvEl || 0]],
    atk: { t: 'melee', c: '#38bdf8', look: 'punch', arc: 1.3, combo: 3, on: (h, fin) => { const k = P.nvEl || 0; for (const e of h) status(e, KF[k]); if (fin) shot(P.angle, { f: ['wave', 'rock', 'fire', 'wave'][k], d: 25, c: KC[k], sp: 760, r: 8, fx: KF[k] }); } },
    ab: ['Técnica del elemento', 4, 'Agua: látigo que frena (90). Tierra: disco de roca (100). Fuego: llamarada (90). Aire: tornado que empuja (60). Luego pasas al siguiente.', () => {
      const k = P.nvEl || 0; if (k === 0) beam(P.angle, 300, 18, 90, KF[0], KC[0], 0.4); else if (k === 1) shot(P.angle, { f: 'rock', d: 100, c: KC[1], sp: 700, r: 12, pierce: 3, fx: KF[1] });
      else if (k === 2) cone(240, 0.8, 90, KF[2]); else zone('vortex', P.x, P.y, 140, 1.5, { follow: true, pulse: 0.3, pd: 12, pfx: KF[3], col: KC[3] });
      P.nvEl = (k + 1) % 4; pop(P.x, P.y, KE[P.nvEl], KC[P.nvEl]); }],
    sec: ['Control del metal y la sangre', 10, 'Paralizas a los enemigos de delante 1,5 s (los mueves como marionetas, 60).', () => cone(260, 1, 60, { stun: 1.5 })],
    ult: ['Estado Avatar', 'Los ojos te brillan con Raava: 8 s en los que usas los cuatro elementos a la vez: una onda de cada uno cada segundo (60 con todos los efectos) y −30 % de daño.', () => {
      say('¡Raava!', '#e0f2fe', 24); form('avatar', 8, { dmg: true, aura: ['glow', '#e0f2fe'] }); P.armor += 0.3;
      rep(8, 1, k => { const j = k % 4; blast(P.x, P.y, 240, 60, KF[j], KC[j]); }); after(8, () => { P.armor -= 0.3; }); }],
    abEvo: ['Avatar completo', 'La técnica sale el doble de fuerte.', () => {}],
    ultEvo: ['Vaatu', 'Al acabar, un rayo de energía espiritual (300 en línea).', () => after(8, () => beam(P.angle, 760, 34, 300, { kb: 40 }, '#e0f2fe', 0.7))],
    perks: [['ko1', 'Pro-control', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ko2', 'Naga', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['ko3', 'Tribu Agua', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }], ['ko4', 'Ciudad República', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }]],
    leg: ['Avatar Korra', 'Los puñetazos usan los cuatro elementos a la vez.', () => { P.wDmg *= 1.2; }],
    anims: ['cast', 'force', 'power'] });

  // Samurái Jack: concentración antes del corte
  def({ id: 'jack', name: 'Samurái Jack', role: 'dano', rare: 'epico', color: '#f8fafc', body: '#f8fafc', hp: 120, speed: 265, melee: true, reach: 100, dmg: 21, rate: 2.4, weapon: 'Katana mágica',
    desc: 'Pasiva «Concentración»: quieto sin atacar llenas la barra de Concentración; el siguiente tajo la gasta y hace hasta el triple. La katana mágica hace +40 % a los jefes (los esbirros de Aku).',
    meter: { max: 100, c: '#f8fafc', name: 'Concentración' },
    atk: { t: 'melee', c: '#f8fafc', look: 'cut', arc: 1.3, combo: 3, on: h => { const k = P.ktM || 0; if (k > 10 && h.length) { for (const e of h) hurt(e, P.c.dmg * 2 * k / 100); P.ktM = 0; if (k > 60) pop(P.x, P.y, '斬', '#f8fafc', 20); } for (const e of h) if (e.type === 'jefe') hurt(e, P.c.dmg * 0.4); } },
    ab: ['Corte del samurái', 6, 'Desenvainas y cruzas en un instante: atraviesas en línea (150); los cortados caen un momento después.', () => { const x = P.x, y = P.y, a = P.angle; dash(300, 0, null, '#f8fafc', 30); after(0.35, () => lineHit(x, y, a, 300, 40, 150, { stun: 0.5 })); sfx('sword'); }],
    sec: ['Salto gigante', 8, 'Saltas muy alto y caes con la katana (110 en área).', () => { blink(360, '#f8fafc'); after(0.2, () => blast(P.x, P.y, 120, 110, { kb: 40 }, '#f8fafc')); }],
    ult: ['Volver al pasado', 'Todo se para (la pantalla se divide en paneles): 3 s en los que cortas a los 8 enemigos más cercanos (120 cada uno) que caen todos a la vez al final.', () => {
      say('¡Aku!', '#f8fafc', 24); const L = near(P.x, P.y, 8, 500); timeStop(3, 500, '#111827');
      L.forEach((e, i) => after(i * 0.25, () => { if (!e.dead) hop(e); })); after(3, () => { for (const e of L) if (!e.dead) hurt(e, 120, { kb: 30 }); game.flash = 0.3; }); }],
    abEvo: ['Ojo del samurái', 'El corte llena la concentración a la mitad.', () => gain(50)],
    ultEvo: ['Arco y flechas', 'Al final, 6 flechas a los que quedan (50).', () => after(3.2, () => { for (const e of near(P.x, P.y, 6, 600)) shot(angTo(e), { f: 'arrow', d: 50, c: '#f8fafc', sp: 1200, r: 5 }); })],
    perks: [['jk5', 'Entrenamiento', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jk6', 'Calma', 'La concentración se llena el doble de rápido.', 1, () => { P.ktGain = 2; }],
      ['jk7', 'Gi blanco', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['jk8', 'Viajero', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }]],
    leg: ['Espada del pasado', 'La concentración llena hace el cuádruple.', () => { P.wDmg *= 1.2; }],
    tick(dt) { if (!P.moving && !(P.fireCd > 0)) gain(40 * dt); },
    anims: ['lunge', 'vanish', 'power'] });

  // Bill Cipher: ¡hagamos un trato!
  def({ id: 'bill', name: 'Bill Cipher', role: 'dano', rare: 'legendario', color: '#facc15', body: '#facc15', hp: 105, speed: 260, dmg: 13, rate: 3.2, weapon: 'Rayos del ojo',
    desc: 'Pasiva «¡Hagamos un trato!»: la habilidad te quita el 15 % de la vida a cambio de +50 % de daño 10 s. Los rayos del ojo buscan a los enemigos.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#facc15', sp: 1100, r: 5, homing: 2 }, snd: 'zap' },
    ab: ['¡Hagamos un trato!', 12, 'Estrechas la mano envuelta en llama azul: pierdes el 15 % de la vida y ganas +50 % de daño 10 s.', () => { P.hp = Math.max(1, P.hp - P.maxHp * 0.15); form('trato', 10, { dmg: true, aura: ['flame', '#38bdf8'] }); P.blTr = 10; say('¡Trato hecho!', '#38bdf8', 22); }],
    sec: ['Telequinesis', 8, 'Levantas a los enemigos y los retuerces (90, aturde).', () => { const p = aimAt(260); for (const e of foes(p.x, p.y, 150)) hurt(e, 90, { stun: 1 }); zone('mark', p.x, p.y, 150, 0.5, { col: '#facc15' }); }],
    ult: ['Raromagedón', 'Rompes la realidad 8 s: la zona se llena de rareza (cosas imposibles), los enemigos de dentro van a cámara lenta, reciben 40/s y los cerebros se derriten.', () => {
      say('¡Raromagedón!', '#facc15', 24); zone('field', P.x, P.y, 320, 8, { art: 'weird', dps: 40, slow: 0.5, col: '#facc15', follow: true }); }],
    abEvo: ['Trato doble', 'Con el trato activo, los rayos del ojo salen de dos en dos.', () => {}],
    ultEvo: ['Reina Pirámide', 'Durante la rareza, los ojos te curan 5 por segundo.', () => { P.blH = 8; }],
    perks: [['bl1', 'Triángulo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['bl2', 'Pajarita', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }],
      ['bl3', 'Sueños', 'El trato dura 14 s.', 1, () => { P.ktFormMul = 1.4; }], ['bl4', 'Ojo que todo lo ve', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Señor del caos', 'El trato no te quita vida.', () => { P.blFree = true; }],
    tick(dt) { if (P.blTr > 0) { P.blTr -= dt; if (P.evoAb && P.fireCd > 0 && !P._blS) { P._blS = 1; shot(P.angle + 0.15, { f: 'bolt', d: P.c.dmg, c: '#38bdf8', sp: 1100, r: 5, homing: 2 }); } if (!(P.fireCd > 0)) P._blS = 0; } if (P.blH > 0) { P.blH -= dt; heal(5 * dt); } if (P.blFree && P.blTr > 9.9) P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.15); },
    anims: ['call', 'force', 'power'] });

  // Perry el Ornitorrinco: los -inadores del Dr. Doofenshmirtz
  const INA = ['Achicador', 'Congelador', 'Imantador', 'Explosionador'];
  def({ id: 'perry', name: 'Perry el Ornitorrinco', role: 'dano', rare: 'epico', color: '#14b8a6', body: '#14b8a6', hp: 120, speed: 270, melee: true, reach: 72, dmg: 15, rate: 3.2, weapon: 'Artilugios',
    desc: 'Pasiva «Agente P»: si no atacas 2 s, vuelves a ser un ornitorrinco normal: los enemigos no te ven («grrrr»). El primer golpe al salir hace el doble.',
    atk: { t: 'melee', c: '#14b8a6', look: 'kick', arc: 1.2, combo: 3, on: h => { P._prI = 0; if (P._prH && h[0]) { P._prH = 0; hurt(h[0], P.c.dmg); pop(h[0].x, h[0].y, '¡Agente P!', '#14b8a6'); } } },
    ab: ['Sombrero', 6, 'Lanzas el sombrero de agente como un bumerán (60 a la ida y a la vuelta).', () => shot(P.angle, { f: 'ring', d: 60, c: '#78350f', sp: 700, r: 10, pierce: 99, boomer: true, life: 0.9, spin: 1 })],
    sec: ['Mochila cohete', 8, 'La mochila cohete te lanza donde apuntas (50 al llegar).', () => { blink(360, '#14b8a6'); after(0.1, () => blast(P.x, P.y, 100, 50, { kb: 40 }, '#f97316')); }],
    ult: ['¡Maldito seas, Perry el Ornitorrinco!', 'Rompes el último -inador del Dr. Doofenshmirtz y su rayo sale al azar: Achicador (los enemigos encogen y reciben +50 %), Congelador, Imantador (los junta) o Explosionador (300 en área).', () => {
      const k = Math.floor(Math.random() * 4); say('¡Maldito seas, Perry el Ornitorrinco!', '#a855f7', 16); pop(P.x, P.y, INA[k] + '-inador', '#a855f7', 18); const p = aimAt(260);
      if (k === 0) for (const e of foes(p.x, p.y, 260)) { e.nvWeak = game.t + 8; hurt(e, 60); } else if (k === 1) for (const e of foes(p.x, p.y, 260)) hurt(e, 80, { freeze: 2.5 });
      else { zone('vortex', p.x, p.y, 220, 2, { pull: 400, dps: 40, col: '#a855f7' }); if (k === 3) zone('mark', p.x, p.y, 220, 2.1, { boomAt: 2, boomR: 240, boomD: 300, col: '#f97316' }); } }],
    abEvo: ['Gadget del sombrero', 'El sombrero suelta un rayo paralizante al volver (stun 1 s).', () => after(0.9, () => { for (const e of foes(P.x, P.y, 120)) stun(e, 1); })],
    ultEvo: ['Organización Sin Siglas Ni Acrónimos', 'Te llama el Mayor Monograma: el -inador dispara dos veces.', () => after(2.3, () => { const p = aimAt(260); for (const e of foes(p.x, p.y, 260)) hurt(e, 80, { stun: 1 }); })],
    perks: [['pr1', 'Agente secreto', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['pr2', 'Fedora', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }],
      ['pr3', 'Phineas y Ferb', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['pr4', 'Grrrr', 'El sigilo llega en 1 s.', 1, () => { P.prFast = true; }]],
    leg: ['Ornitorrinco legendario', 'El golpe al salir del sigilo hace el triple.', () => { P.wDmg *= 1.2; }],
    tick(dt) { P._prI = (P._prI || 0) + dt; if (P._prI > (P.prFast ? 1 : 2)) { if (!P._prH) pop(P.x, P.y, 'Grrrr', '#14b8a6'); P._prH = 1; P.stealth = Math.max(P.stealth || 0, 0.2); } },
    anims: ['throw', 'vanish', 'power'] });

  // Gumball: el caos de los Watterson
  def({ id: 'gumball', name: 'Gumball', role: 'apoyo', rare: 'raro', color: '#60a5fa', body: '#78350f', hp: 120, speed: 260, dmg: 12, rate: 3.6, weapon: 'Lo que pille',
    desc: 'Pasiva «Darwin»: tu hermano Darwin va contigo siempre y te cura 3 por segundo cuando estás herido. Lanzas lo primero que pillas.',
    atk: () => GB[Math.floor(Math.random() * 3)](),
    ab: ['Plan genial', 7, 'Un plan que sale… regular: al azar, una tarta que estalla (100), una lluvia de globos de agua que frena o un cohete casero (120 en línea).', () => {
      const k = Math.floor(Math.random() * 3); const p = aimAt(260); pop(P.x, P.y, ['¡Tarta!', '¡Globos!', '¡Cohete!'][k], '#60a5fa');
      if (k === 0) blast(p.x, p.y, 120, 100, { kb: 40 }, '#f472b6'); else if (k === 1) { rain(6, 60, 25, { slow: 0.6 }, '#38bdf8', 0.3); } else beam(P.angle, 500, 20, 120, { kb: 30 }, '#f97316', 0.4); }],
    sec: ['¡Darwin!', 12, 'Darwin pelea a tu lado 8 s y cura 6/s a los aliados de cerca.', () => zone('pet', P.x, P.y, 14, 8, { art: 'darwin', bite: 24, seek: 280, heal: 6, col: '#f97316' })],
    ult: ['¡Mamá está enfadada!', 'Llega Nicole Watterson furiosa: arrasa en línea recta todo lo que encuentra (350) y deja a todos aturdidos 2 s.', () => {
      say('¡NADIE TOCA A MIS HIJOS!', '#60a5fa', 20); zone('beam', P.x, P.y, 60, 0.6, { a: P.angle, len: 800, col: '#60a5fa' }); after(0.5, () => { lineHit(P.x, P.y, P.angle, 800, 100, 350, { stun: 2, kb: 80 }); game.shake = 16; }); }],
    abEvo: ['Anais', 'Tu hermana hace un plan que sí sale: el plan genial se repite.', () => after(0.6, () => { const p = aimAt(260); blast(p.x, p.y, 120, 60, null, '#f472b6'); })],
    ultEvo: ['Richard', 'Richard llega después rodando (150).', () => after(1.2, () => dash(400, 150, { kb: 60 }, '#f472b6', 50))],
    perks: [['gb1', 'Elmore', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gb2', 'Darwin cura más', 'Darwin cura 5 por segundo.', 1, () => { P.gbD = 5; }],
      ['gb3', 'Gato azul', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['gb4', 'Penny', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['El increíble mundo', 'Los planes geniales salen siempre los tres a la vez.', () => { P.wDmg *= 1.2; }],
    tick(dt) { if (P.hp < P.maxHp) heal((P.gbD || 3) * dt); },
    anims: ['throw', 'call', 'power'] });
  const GB = [B({ t: 'shot', o: { f: 'banana', c: '#facc15', sp: 700, r: 6, spin: 1 }, snd: 'throw' }), B({ t: 'shot', o: { f: 'cube', c: '#f472b6', sp: 700, r: 6, spin: 1 }, snd: 'throw' }), B({ t: 'shot', o: { f: 'bubble', c: '#38bdf8', sp: 700, r: 7 }, snd: 'throw' })];

  // Yoda: la Fuerza
  def({ id: 'yoda', name: 'Yoda', role: 'apoyo', rare: 'legendario', color: '#22c55e', body: '#78350f', hp: 105, speed: 275, r: 13, melee: true, reach: 80, dmg: 15, rate: 4, weapon: 'Sable de luz verde',
    desc: 'Pasiva «Uno con la Fuerza»: pequeño eres: esquivas el 20 % de los golpes dando volteretas. Los aliados de cerca reciben un 15 % menos de daño.',
    atk: { t: 'melee', c: '#4ade80', look: 'cut', arc: 2, combo: 4 },
    ab: ['Empuje de la Fuerza', 6, 'Empujas con la mano a todos los de delante (80, muy lejos).', () => { cone(300, 1.1, 80, { kb: 160, stun: 0.4 }); sfx('force'); }],
    sec: ['Absorber la Fuerza', 10, 'Como contra el rayo de Sidious: 2 s parando todas las balas con la mano y te curas 5 por cada una.', () => { zone('dome', P.x, P.y, 90, 2, { follow: true, eat: 1, col: '#4ade80' }); P.ydAbs = 2; }],
    ult: ['Hazlo o no lo hagas', '«No lo intentes.» Levantas el ala-X del pantano y lo dejas caer donde apuntas (350 en 200), y curas 40 a todos.', () => {
      say('Hazlo o no lo hagas. No hay intento.', '#4ade80', 18); const p = aimAt(320); cure(40, 500);
      zone('mark', p.x, p.y, 200, 1.6, { boomAt: 1.5, boomR: 200, boomD: 350, boomFx: { stun: 1 }, col: '#94a3b8', drop: 1 }); }],
    abEvo: ['Maestro Jedi', 'El empuje también cura 15 a los aliados de delante.', () => cure(15, 300)],
    ultEvo: ['Consejo Jedi', 'Después, todos los aliados ganan +20 % de daño 8 s.', () => { for (const Q of players) if (!Q.dead) asP(Q, () => buff(8, true)); }],
    perks: [['yd1', '900 años', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['yd2', 'Voltereta', 'Esquivas el 30 %.', 1, () => { P.ydDg = 0.3; }],
      ['yd3', 'Sable', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['yd4', 'Dagobah', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }]],
    leg: ['Gran Maestro', 'Los aliados de cerca reciben un 30 % menos.', () => { P.ydLeg = true; }],
    onHurt(d) { if (Math.random() < (P.ydDg || 0.2)) { heal(d); pop(P.x, P.y, 'Voltereta', '#4ade80'); } },
    tick(dt) { if (P.ydAbs > 0) { P.ydAbs -= dt; const n = clearShots(P.x, P.y, 100); if (n) heal(5 * n); } for (const Q of players) if (Q !== P && !Q.dead && d2(Q.x, Q.y, P.x, P.y) < 220 * 220 && Q.hp < Q.maxHp) Q.hp = Math.min(Q.maxHp, Q.hp + (P.ydLeg ? 2 : 1) * dt); },
    anims: ['force', 'force', 'power'] });

  // Mandaloriano y Grogu
  def({ id: 'mando', name: 'Mandaloriano y Grogu', role: 'dano', rare: 'legendario', color: '#94a3b8', body: '#78350f', hp: 150, speed: 245, dmg: 16, rate: 2.8, weapon: 'Pistola bláster',
    desc: 'Pasiva «Beskar»: la armadura de beskar para el 25 % del daño de las balas. Grogu va en su cuna y a veces para a un enemigo con la Fuerza.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#f87171', sp: 1300, r: 5 }, snd: 'zap' },
    ab: ['Lanzallamas', 8, 'El lanzallamas de la muñeca: un chorro de fuego 1,5 s (70/s).', () => { zone('beam', P.x, P.y, 40, 1.5, { follow: true, follow2: true, a: P.angle, len: 220, beamDps: 70, col: '#f97316' }); sfx('flame'); }],
    sec: ['Grogu', 12, 'Grogu levanta la manita: los enemigos de alrededor flotan y se quedan quietos 2 s (40).', () => { for (const e of foes(P.x, P.y, 240)) hurt(e, 40, { stun: 2 }); zone('field', P.x, P.y, 240, 0.6, { col: '#22c55e' }); pop(P.x, P.y, '…!', '#22c55e', 18); }],
    ult: ['Silbadores', '«Este es el camino.» Los misiles silbadores salen del brazo: 14 minimisiles que buscan a cada enemigo (70 cada uno).', () => {
      say('Este es el camino.', '#94a3b8', 22); near(P.x, P.y, 14, 700).forEach((e, i) => after(i * 0.05, () => shot(angTo(e) + rand(-0.6, 0.6), { f: 'fire', d: 70, c: '#facc15', sp: 700, r: 5, homing: 8, boom: 40, bd: 10 }))); }],
    abEvo: ['Lanza de beskar', 'Tras el fuego, un lanzazo eléctrico (100).', () => after(1.5, () => lineHit(P.x, P.y, P.angle, 200, 30, 100, { stun: 0.5 }))],
    ultEvo: ['Sable oscuro', 'Al acabar, el sable oscuro corta todo alrededor (150).', () => after(1, () => cone(150, TAU, 150, { kb: 40 }))],
    perks: [['md5', 'Mandaloriano', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['md6', 'Beskar', 'La armadura para el 40 %.', 1, () => { P.mdBk = 0.4; }],
      ['md7', 'Propulsor', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['md8', 'Galletas azules', 'Grogu se recarga un 25 % antes.', 1, () => { P.cdMult *= 0.75; }]],
    leg: ['Mand\'alor', 'Grogu te protege: 1 vez cada 20 s anula un golpe.', () => { P.mdLeg = true; }],
    onHurt(d) { heal(d * (P.mdBk || 0.25)); if (P.mdLeg && game.t - (P._mdG || -99) > 20) { P._mdG = game.t; heal(d); pop(P.x, P.y, 'Grogu', '#22c55e'); } },
    tick(dt) { P._mdT = (P._mdT || 0) + dt; if (P._mdT > 6) { P._mdT = 0; const e = near(P.x, P.y, 1, 200)[0]; if (e) { stun(e, 1.2); pop(e.x, e.y, '✋', '#22c55e'); } } },
    anims: ['cast', 'call', 'power'] });

  // Harry Potter: los hechizos
  def({ id: 'harry', name: 'Harry Potter', role: 'dano', rare: 'epico', color: '#dc2626', body: '#111827', hp: 110, speed: 255, dmg: 13, rate: 3.2, weapon: 'Varita',
    desc: 'Pasiva «El niño que sobrevivió»: la protección de su madre le salva una vez de morir. Los Desmaius rojos aturden a veces (20 %).',
    atk: { t: 'shot', o: { f: 'bolt', c: '#ef4444', sp: 1000, r: 5, z: (b, e) => { if (Math.random() < 0.2) stun(e, 0.6); } }, snd: 'magic' },
    ab: ['¡Expelliarmus!', 6, 'Un rayo rojo que desarma y lanza lejos a todos los que toca (100).', () => { beam(P.angle, 520, 16, 100, { kb: 120, stun: 0.6 }, '#ef4444', 0.4); say('¡Expelliarmus!', '#fca5a5'); }],
    sec: ['¡Accio!', 8, 'Traes al enemigo más lejano hasta ti y lo aturdes (40).', () => { const L = foes(P.x, P.y, 500).sort((a, b) => d2(b.x, b.y, P.x, P.y) - d2(a.x, a.y, P.x, P.y)); const e = L[0]; if (e) { grab(e, 50, 1); hurt(e, 40); } say('¡Accio!', '#fde68a'); }],
    ult: ['¡Expecto Patronum!', 'Tu ciervo plateado sale galopando: atraviesa a todos (200), espanta a los que toca (huyen aturdidos 2 s) y te deja una luz que cura 10/s 5 s.', () => {
      say('¡EXPECTO PATRONUM!', '#e0f2fe', 22); const a = P.angle; zone('pet', P.x, P.y, 26, 2.5, { art: 'stag', vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, a, col: '#e0f2fe' });
      after(0.2, () => lineHit(P.x, P.y, a, 900, 70, 200, { stun: 2, kb: 60 })); zone('field', P.x, P.y, 150, 5, { heal: 10, col: '#e0f2fe' }); }],
    abEvo: ['¡Desmaius!', 'Tras el Expelliarmus, un Desmaius que aturde 1,5 s al más fuerte.', () => { const e = strong(P.x, P.y, 1, 500)[0]; if (e) hurt(e, 40, { stun: 1.5 }); }],
    ultEvo: ['Varita de Saúco', 'El ciervo hace el doble.', () => after(0.25, () => lineHit(P.x, P.y, P.angle, 900, 70, 200, null))],
    perks: [['hp1', 'Gryffindor', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hp2', 'Nimbus 2000', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['hp3', 'Hermione', 'Los hechizos se recargan un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['hp4', 'Ron', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }]],
    leg: ['Reliquias de la Muerte', 'La capa de invisibilidad: invisible 3 s cada vez que usas el Accio.', () => { P.hpCape = true; }],
    onRevive() { P.hp = P.maxHp * 0.5; say('El niño que sobrevivió', '#fde68a', 18); },
    tick() { if (!P._hpI) { P._hpI = 1; P.ktLife = 1; } if (P.hpCape && P.secCd > (P._hpC || 0) + 1) P.stealth = Math.max(P.stealth || 0, 3); P._hpC = P.secCd; },
    anims: ['castp', 'call', 'power'] });

  // Gandalf: ¡No puedes pasar!
  def({ id: 'gandalf', name: 'Gandalf', role: 'apoyo', rare: 'legendario', color: '#e5e7eb', body: '#94a3b8', hp: 130, speed: 240, dmg: 15, rate: 2.6, weapon: 'Bastón y Glamdring',
    desc: 'Pasiva «Un mago nunca llega tarde»: los aliados cerca de ti pegan un 15 % más. Disparas luz blanca con el bastón.',
    atk: { t: 'shot', o: { f: 'orb', c: '#f8fafc', sp: 850, r: 6, pierce: 1 }, snd: 'magic' },
    ab: ['Luz del bastón', 8, 'Levantas el bastón y estalla una luz blanca: ciega a los enemigos 2 s (60) y cura 25 a los aliados.', () => { blast(P.x, P.y, 230, 60, { stun: 2 }, '#f8fafc'); cure(25, 230); game.flash = 0.2; sfx('magic'); }],
    sec: ['Glamdring', 6, 'Tajo con la espada élfica (110 en cono).', () => cone(130, 1.4, 110, { kb: 30 })],
    ult: ['¡No puedes pasar!', 'Clavas el bastón: el suelo de delante se rompe como el puente de Khazad-dûm. Los enemigos de ese lado caen (300) y nadie cruza la línea 6 s.', () => {
      say('¡NO PUEDES PASAR!', '#f8fafc', 26); const a = P.angle; game.shake = 16;
      cone(420, 1.2, 300, { kb: 60, stun: 1 }); zone('wall', P.x + Math.cos(a) * 90, P.y + Math.sin(a) * 90, 30, 6, { a, len: 360, blockFoes: 1, col: '#f8fafc' }); }],
    abEvo: ['Gandalf el Blanco', 'La luz cura el doble.', () => cure(25, 230)],
    ultEvo: ['Las Águilas', 'Llegan las águilas y atacan a los más fuertes (4 × 100).', () => after(0.6, () => { for (const e of strong(P.x, P.y, 4, 700)) hurt(e, 100, { kb: 40 }); pet('eagle', 2, 6, { bite: 40, seek: 400 }); })],
    perks: [['gd1', 'Istari', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gd2', 'Hierba de la Comarca', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }],
      ['gd3', 'Narya', 'Los aliados cerca pegan un 25 % más.', 1, () => { P.gdN = 1.25; }], ['gd4', 'Sombragrís', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }]],
    leg: ['Vuelvo a ti', 'Una vez, al morir, vuelves como Gandalf el Blanco con toda la vida.', () => { P.ktLife = 1; }],
    onRevive() { P.hp = P.maxHp; say('Gandalf el Blanco', '#f8fafc', 22); game.flash = 0.4; },
    tick() { for (const Q of players) { if (Q === P || Q.dead) continue; const near2 = d2(Q.x, Q.y, P.x, P.y) < 260 * 260, m = P.gdN || 1.15; if (near2 !== !!Q._gdB) { Q.wDmg *= near2 ? m : 1 / m; Q._gdB = near2; } } },
    anims: ['castp', 'lunge', 'slam'] });

  // John Wick: el gun-fu
  def({ id: 'wick', name: 'John Wick', role: 'dano', rare: 'legendario', color: '#111827', body: '#111827', hp: 120, speed: 260, dmg: 18, rate: 3.4, range: 560, weapon: 'Pistola',
    desc: 'Pasiva «Doble toque»: dos disparos seguidos al mismo enemigo rematan al segundo (+60 %). Cuando te queda poca vida («mataron a su perro»), +40 % de daño.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', sp: 1500, r: 3, z: (b, e) => { if (marks(e) >= 1) { hurt(e, P.c.dmg * 0.6); unmark(e); } else mark(e, 1, 1); } }, snd: 'rifle' },
    ab: ['Judo y disparo', 5, 'Agarras al enemigo más cercano, lo tiras al suelo y le disparas a quemarropa (2 × 70).', () => { const e = near(P.x, P.y, 1, 160)[0]; if (!e) return; grab(e, 40, 0.8); hurt(e, 70, { kb: 10 }); after(0.15, () => hurt(e, 70)); sfx('rifle'); }],
    sec: ['Un lápiz', 9, '«Mató a tres hombres en un bar… con un lápiz.» Apuñalas a los 3 más cercanos (80 cada uno).', () => near(P.x, P.y, 3, 200).forEach((e, i) => after(i * 0.12, () => { hop(e); hurt(e, 80, { stun: 0.4 }); }))],
    ult: ['Excomulgado', 'Gun-fu sin parar 3 s: disparas dos veces a cada uno de los 12 más cercanos (2 × 50) moviéndote entre ellos.', () => {
      say('Sí… ahora estoy de vuelta.', '#e5e7eb', 18); near(P.x, P.y, 12, 600).forEach((e, i) => after(i * 0.22, () => { if (e.dead) return; shot(angTo(e), { f: 'bullet', d: 50, c: '#fde68a', sp: 1600, r: 3 }); after(0.08, () => { if (!e.dead) shot(angTo(e), { f: 'bullet', d: 50, c: '#fde68a', sp: 1600, r: 3 }); }); })); }],
    abEvo: ['Continental', 'El judo te da 2 s sin recibir daño.', () => guard(2)],
    ultEvo: ['Perro', 'Tu perro pelea contigo después (8 s).', () => pet('dogb', 1, 8, { bite: 34, seek: 320 })],
    perks: [['wk1', 'Baba Yaga', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wk2', 'Traje antibalas', '−15 % de daño recibido.', 2, () => { P.armor += 0.15; }],
      ['wk3', 'Recarga táctica', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['wk4', 'Monedas de oro', 'Al matar, 10 % de curarte 15.', 1, () => { P.wkCoin = true; }]],
    leg: ['Concentración absoluta', 'El doble toque remata al +120 %.', () => { P.wDmg *= 1.2; }],
    onKill() { if (P.wkCoin && Math.random() < 0.1) heal(15); },
    tick() { const low = hpf() < 0.35; if (low !== !!P._wkL) { P.wDmg *= low ? 1.4 : 1 / 1.4; P._wkL = low; if (low) say('Mataron a mi perro.', '#e5e7eb'); } },
    anims: ['punch', 'lunge', 'power'] });

  // Terminator (gancho P.nvT800 en 10-enemigos.js)
  def({ id: 'terminator', name: 'Terminator', role: 'tanque', rare: 'legendario', color: '#ef4444', body: '#111827', hp: 205, speed: 220, dmg: 9, rate: 8, range: 520, weapon: 'Minigun',
    desc: 'Pasiva «Visión del T-800»: el visor rojo escanea al enemigo más fuerte cada 4 s y lo marca (recibe +25 %). La minigun se calienta y dispara cada vez más rápido.',
    atk: { t: 'shot', o: { f: 'bullet', c: '#fde68a', sp: 1300, r: 3 }, spread: 0.12, snd: 'rifle', on: () => { P.tmHeat = Math.min(1, (P.tmHeat || 0) + 0.04); } },
    ab: ['Hasta la vista, baby', 8, 'Congelas a los enemigos de delante con nitrógeno líquido y los rompes de un disparo (40 + 120 a los congelados).', () => { const h = cone(220, 0.8, 40, { freeze: 1 }); after(0.5, () => { for (const e of h) hurt(e, 120); }); say('Hasta la vista, baby.', '#e5e7eb', 18); }],
    sec: ['Escopeta', 6, 'Haces girar la escopeta con una mano y disparas (8 × 25).', () => fan(8, 0.5, { f: 'bullet', d: 25, c: '#fde68a', sp: 1200, r: 3, kb: 15 })],
    ult: ['Volveré', 'Cuando te quedarías sin vida, el endoesqueleto sigue: 8 s sin poder morir (te quedas con 1 de vida como mínimo) y la minigun dispara el doble.', () => { P.nvT800 = 8; buff(8, true, false, true); aura(8, 'glow', '#ef4444'); say('Volveré.', '#fecaca', 26); }],
    abEvo: ['T-1000', 'Los rotos sueltan metralla (6 × 20).', () => after(0.6, () => ringShots(6, { f: 'blade', d: 20, c: '#cbd5e1', sp: 700, r: 5 }))],
    ultEvo: ['Skynet', 'Además, caen 6 misiles sobre los enemigos (80).', () => rain(6, 80, 80, null, '#ef4444', 0.6)],
    perks: [['tm1', 'Cyberdyne', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tm2', 'Endoesqueleto', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }],
      ['tm3', 'Gafas de sol', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['tm4', 'Chaqueta de cuero', '−10 % de daño recibido.', 2, () => { P.armor += 0.1; }]],
    leg: ['T-800 modelo 101', 'El escaneo marca a 3 enemigos.', () => { P.tmLeg = true; }],
    tick(dt) { if (P.nvT800 > 0) P.nvT800 -= dt; if (!(P.fireCd > 0)) P.tmHeat = Math.max(0, (P.tmHeat || 0) - dt); const m = 1 + 0.5 * (P.tmHeat || 0); P.rateMult *= m / (P._tmM || 1); P._tmM = m;
      P._tmS = (P._tmS || 0) + dt; if (P._tmS > 4) { P._tmS = 0; for (const e of strong(P.x, P.y, P.tmLeg ? 3 : 1, 600)) { e.nvWeak = game.t + 4; pop(e.x, e.y, '◎', '#ef4444'); } } },
    anims: ['force', 'throw', 'power'] });

  // Neo: el Elegido
  def({ id: 'neo', name: 'Neo', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#111827', hp: 120, speed: 270, melee: true, reach: 78, dmg: 15, rate: 4, weapon: 'Kung fu',
    desc: 'Pasiva «Esquivar balas»: las balas que te llegan se frenan a tu alrededor (el 30 % las esquivas). «Ya sé kung-fu»: los combos cada vez son más rápidos.',
    atk: { t: 'melee', c: '#22c55e', look: 'punch', arc: 1.4, combo: 5, on: h => { const c = combo(1); if (c % 10 === 0) pop(P.x, P.y, 'Ya sé kung-fu', '#22c55e'); } },
    ab: ['Tiempo bala', 9, 'Todo va a cámara lenta 3 s: los enemigos de alrededor casi no se mueven y paras todas las balas.', () => { for (const e of foes(P.x, P.y, 400)) hurt(e, 0, { slow: 0.85 }); zone('dome', P.x, P.y, 140, 3, { follow: true, eat: 1, col: '#22c55e', art: 'code' }); }],
    sec: ['Vuelo', 7, 'Sales volando como Superman: atraviesas a todos (90) dejando una onda.', () => { dash(380, 90, { kb: 60 }, '#22c55e', 40); }],
    ult: ['El Elegido', 'Ves el código de Matrix: todo se para 3 s y luego cada enemigo de la pantalla recibe un golpe de código (150) que lo deshace en verde.', () => {
      say('Él es el Elegido.', '#22c55e', 22); timeStop(3, 700, '#14532d'); zone('field', P.x, P.y, 700, 3, { follow: true, art: 'code', col: '#22c55e' });
      after(3, () => { for (const e of foes(P.x, P.y, 700)) hurt(e, 150, { kb: 40 }); game.flash = 0.3; }); }],
    abEvo: ['Smith', 'Durante el tiempo bala, tus golpes hacen +40 %.', () => buff(3, true)],
    ultEvo: ['Trinity', 'Después, te curas entero.', () => after(3, () => { P.hp = P.maxHp; })],
    perks: [['ne1', 'Pastilla roja', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ne2', 'Gabardina', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }],
      ['ne3', 'Morfeo', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['ne4', 'Esquivar', 'Esquivas el 45 %.', 1, () => { P.neDg = 0.45; }]],
    leg: ['Zion', 'Las balas que esquivas vuelven contra los enemigos.', () => { P.neLeg = true; }],
    onHurt(d) { if (Math.random() < (P.neDg || 0.3)) { heal(d); pop(P.x, P.y, 'Esquiva', '#22c55e'); if (P.neLeg) { const e = near(P.x, P.y, 1, 400)[0]; if (e) shot(angTo(e), { f: 'bullet', d: 30, c: '#22c55e', sp: 1400, r: 3 }); } } },
    tick() { const c = game.t - (P.ktCoT || -9) < 1 ? Math.min(20, P.ktCo || 0) : 0; const m = 1 + 0.02 * c; P.rateMult *= m / (P._neM || 1); P._neM = m; },
    anims: ['force', 'lunge', 'power'] });

  // Eleven: el poder le cuesta (le sangra la nariz)
  def({ id: 'eleven', name: 'Eleven', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#f472b6', hp: 105, speed: 250, dmg: 16, rate: 2.6, weapon: 'Telequinesis',
    desc: 'Pasiva «Poder mental»: las habilidades gastan Fuerza. Con la Fuerza a 0 te sangra la nariz y haces la mitad de daño hasta que se recupera. Los gofres Eggo la llenan.',
    meter: { max: 100, c: '#ef4444', name: 'Fuerza', regen: 6 },
    atk: { t: 'shot', o: { f: 'wave', c: '#ef4444', sp: 800, r: 7, kb: 30 }, snd: 'magic' },
    ab: ['Lanzar', 5, 'Levantas a los enemigos de delante con la mente y los estrellas contra el suelo (110). Gasta 25 de Fuerza.', () => { const m = spend(25) ? 1 : 0.5; if (m < 1) P.nvNose = 3; const p = aimAt(220); for (const e of foes(p.x, p.y, 140)) hurt(e, 110 * m, { stun: 0.8, kb: 60 }); zone('mark', p.x, p.y, 140, 0.4, { col: '#ef4444' }); }],
    sec: ['Gofres Eggo', 14, 'Te comes un Eggo: Fuerza llena y te curas 30.', () => { P.ktM = 100; heal(30); pop(P.x, P.y, '🧇', '#facc15', 20); }],
    ult: ['Cerrar la puerta', 'Abres la mano hacia la puerta al Mundo del Revés: un vórtice rojo que se traga a todos 3 s (50/s) y la cierras de golpe (300). Te sangra la nariz.', () => {
      say('…', '#ef4444', 24); P.nvNose = 6; const p = aimAt(320); zone('vortex', p.x, p.y, 220, 3.1, { pull: 320, dps: 50, col: '#7f1d1d', boomAt: 3, boomR: 220, boomD: 300 }); game.shake = 10; }],
    abEvo: ['Laboratorio de Hawkins', 'Lanzar te cuesta 15.', () => { P.ktM = Math.min(100, (P.ktM || 0) + 10); }],
    ultEvo: ['Ahogo del Azotamentes', 'Al cerrar la puerta, los supervivientes quedan aturdidos 2 s.', () => { const p = aimAt(320); after(3.1, () => { for (const e of foes(p.x, p.y, 300)) stun(e, 2); }); }],
    perks: [['el1', 'Once', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['el2', 'Mike', 'La Fuerza se recupera un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }],
      ['el3', 'Hopper', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['el4', 'Pelo rapado', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Jane Hopper', 'Con la Fuerza llena, +30 % de daño.', () => { P.elLeg = true; }],
    tick(dt) { if (P.nvNose > 0) P.nvNose -= dt; const weak = (P.ktM || 0) < 1; if (weak) P.nvNose = Math.max(P.nvNose || 0, 0.5); if (weak !== !!P._elW) { P.wDmg *= weak ? 0.5 : 2; P._elW = weak; }
      const full = !!(P.elLeg && has(100)); if (full !== !!P._elF) { P.wDmg *= full ? 1.3 : 1 / 1.3; P._elF = full; } },
    anims: ['force', 'call', 'power'] });

  // Ghostface: ¿cuál es tu película de miedo favorita?
  def({ id: 'ghostface', name: 'Ghostface', role: 'dano', rare: 'epico', color: '#f8fafc', body: '#111827', hp: 115, speed: 270, melee: true, reach: 70, dmg: 22, rate: 2.6, weapon: 'Cuchillo de caza',
    desc: 'Pasiva «La llamada»: el enemigo al que llamas por teléfono queda marcado: recibe el doble de tus cuchilladas y no te ve venir.',
    atk: { t: 'melee', c: '#e5e7eb', look: 'cut', arc: 1, combo: 3, on: h => { for (const e of h) if (e.gfCall > game.t) hurt(e, P.c.dmg); } },
    ab: ['¿Diga?', 7, '«¿Cuál es tu película de miedo favorita?» Llamas a los 3 enemigos más fuertes: quedan marcados 8 s y van más lentos (miedo).', () => { for (const e of strong(P.x, P.y, 3, 600)) { e.gfCall = game.t + 8; e.nvMark = game.t + 8; hurt(e, 0, { slow: 0.4 }); pop(e.x, e.y, '📞', '#f8fafc'); } say('¿Cuál es tu película de miedo favorita?', '#e5e7eb', 14); }],
    sec: ['Acechar', 9, 'Desapareces 3 s y apareces detrás del marcado más cercano (100).', () => { P.stealth = Math.max(P.stealth || 0, 3); const e = foes(P.x, P.y, 600).find(f => f.gfCall > game.t) || near(P.x, P.y, 1, 400)[0]; if (e) after(0.4, () => { hop(e, -30); hurt(e, 100); }); }],
    ult: ['Scream', 'Un grito: los enemigos de alrededor se quedan paralizados de miedo 2 s y apuñalas a cada uno (6 × 90, el doble a los marcados).', () => {
      say('¡AAAAAAH!', '#f8fafc', 26); const L = near(P.x, P.y, 6, 400); for (const e of L) stun(e, 2);
      L.forEach((e, i) => after(i * 0.2, () => { if (!e.dead) { hop(e); hurt(e, e.gfCall > game.t ? 180 : 90); } })); }],
    abEvo: ['Segunda llamada', 'Llamas a 5.', () => { for (const e of strong(P.x, P.y, 5, 600)) { e.gfCall = game.t + 8; e.nvMark = game.t + 8; } }],
    ultEvo: ['Secuela', 'El grito se repite a los 2 s.', () => after(2, () => { for (const e of foes(P.x, P.y, 300)) stun(e, 1.5); })],
    perks: [['gf1', 'Woodsboro', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gf2', 'Capa negra', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['gf3', 'Distorsionador de voz', 'La llamada se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['gf4', 'Cuchillo', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }]],
    leg: ['Las reglas', 'Los marcados que mueren marcan a otro.', () => { P.gfLeg = true; }],
    onKill(e) { if (P.gfLeg && e.gfCall > game.t) { const f = near(e.x, e.y, 1, 400)[0]; if (f) { f.gfCall = game.t + 8; f.nvMark = game.t + 8; } } },
    anims: ['call', 'vanish', 'roar'] });

  // King Kong: la furia y el hacha de Godzilla vs Kong
  def({ id: 'kong', name: 'King Kong', role: 'tanque', rare: 'legendario', color: '#a16207', body: '#3b2a1a', hp: 235, speed: 235, r: 20, melee: true, reach: 100, dmg: 26, rate: 1.8, weapon: 'Puños y hacha',
    desc: 'Pasiva «Rey de la Isla Calavera»: recibir daño llena la Furia. Con la Furia llena, el hacha de la espina de Godzilla se carga de energía azul.',
    meter: { max: 100, c: '#38bdf8', name: 'Furia' },
    atk: { t: 'melee', c: '#a16207', look: 'heavy', arc: 1.5, combo: 3, on: h => { gain(h.length * 2); if (has(100)) for (const e of h) hurt(e, P.c.dmg * 0.5, { kb: 30 }); } },
    ab: ['Golpes en el pecho', 8, 'Te golpeas el pecho rugiendo: los enemigos huyen aturdidos (60) y ganas 30 de Furia.', () => { blast(P.x, P.y, 260, 60, { stun: 1.2, kb: 40 }, '#a16207'); gain(30); say('¡ROAAAR!', '#a16207', 22); sfx('roar'); }],
    sec: ['Hacha del Hueco', 8, 'Barres con el hacha (130 en cono). Con la Furia llena, suelta un rayo azul en línea (200).', () => { cone(170, 1.6, 130, { kb: 60 }); if (spend(100)) beam(P.angle, 600, 40, 200, { kb: 40 }, '#38bdf8', 0.6); }],
    ult: ['Salto del rey', 'Saltas muy lejos y caes con los dos puños (380 en 240) y el suelo se agrieta.', () => {
      say('¡KONG!', '#a16207', 26); const p = aimAt(380); guard(0.8); after(0.6, () => { P.x = p.x; P.y = p.y; blast(P.x, P.y, 240, 380, { kb: 100, stun: 1 }, '#a16207'); game.shake = 22; sfx('slam'); }); }],
    abEvo: ['Guantelete B.E.A.S.T.', 'El rugido también hace 60 más con el guantelete.', () => blast(P.x, P.y, 160, 60, null, '#94a3b8', true)],
    ultEvo: ['Mini Kong', 'Llega Suko, el mini Kong, a pelear (8 s).', () => pet('bat', 1, 8, { bite: 30, c: '#a16207' })],
    perks: [['kg1', 'Titán', '+50 de vida máxima.', 2, () => { P.maxHp += 50; P.hp += 50; }], ['kg2', 'Puños', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['kg3', 'Furioso', 'La Furia se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }], ['kg4', 'Piel dura', '−10 % de daño recibido.', 2, () => { P.armor += 0.1; }]],
    leg: ['Rey de los monstruos', 'La Furia empieza llena.', () => { P.ktM = 100; }],
    onHurt(d) { gain(d * 0.6); },
    anims: ['roar', 'slam', 'charge'] });

  // King Ghidorah: tres cabezas, tres rayos
  def({ id: 'ghidorah', name: 'King Ghidorah', role: 'dano', rare: 'legendario', color: '#eab308', body: '#a16207', hp: 200, speed: 230, r: 20, dmg: 9, rate: 6, range: 520, weapon: 'Rayos de gravedad',
    desc: 'Pasiva «Tres cabezas»: Ichi, Ni y San disparan a la vez. Si te quedas sin vida, la cabeza de la izquierda vuelve a crecer una vez (te levantas con la mitad).',
    atk: { t: 'shot', o: { f: 'bolt', c: '#facc15', sp: 1300, r: 4, chain: 1 }, n: 3, cone: 0.4, snd: 'zap' },
    ab: ['Rayos de gravedad', 7, 'Las tres cabezas lanzan sus rayos dorados en zigzag (3 × 100) que levantan a los enemigos.', () => { for (const da of [-0.3, 0, 0.3]) beam(P.angle + da, 520, 12, 100, { stun: 0.6, kb: 30 }, '#facc15', 0.5); sfx('trueno'); }],
    sec: ['Huracán de alas', 10, 'Bates las alas: tormenta de rayos alrededor 4 s (40/s y caen 6 rayos de 60).', () => { zone('storm', P.x, P.y, 240, 4, { follow: true, dps: 40, col: '#eab308' }); rep(6, 0.6, () => { const targets=near(P.x,P.y,4,260),e=targets[Math.floor(Math.random()*targets.length)]; if (e) { bolt(e.x, e.y); hurt(e, 60, { stun: 0.4 }); } }); }],
    ult: ['El Rey de los Monstruos', 'Te elevas sobre la ciudad y conviertes la zona en tormenta 6 s: caen 18 rayos (70) y las tres cabezas disparan juntas al final (3 × 250).', () => {
      say('ギドラ', '#facc15', 26); zone('storm', P.x, P.y, 400, 6, { follow: true, col: '#eab308' });
      rep(18, 0.3, () => { const targets=near(P.x,P.y,6,500),e=targets[Math.floor(Math.random()*targets.length)]; if (e) { bolt(e.x, e.y); hurt(e, 70, { stun: 0.4 }); } });
      after(6, () => { for (const da of [-0.4, 0, 0.4]) beam(P.angle + da, 760, 18, 250, { kb: 40 }, '#facc15', 0.6); game.shake = 18; }); }],
    abEvo: ['Ichi, Ni, San', 'Los rayos salen dos veces.', () => after(0.4, () => { for (const da of [-0.3, 0, 0.3]) beam(P.angle + da, 520, 10, 50, null, '#facc15', 0.4); })],
    ultEvo: ['Monster Zero', 'La tormenta te cura 8 por segundo.', () => { P.ghH = 6; }],
    perks: [['gh5', 'Escamas doradas', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['gh6', 'Tres cerebros', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['gh7', 'Alas', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['gh8', 'Rayo largo', 'Los rayos saltan a 1 enemigo más.', 1, () => { P.extraProj += 1; }]],
    leg: ['Desde las estrellas', 'Las cabezas vuelven a crecer dos veces.', () => { P.ghLives = 2; }],
    onRevive() { P.hp = P.maxHp * 0.5; say('La cabeza vuelve a crecer', '#facc15', 18); if ((P.ghLives || 1) > 1) { P.ghLives--; P.ktLife = 1; } },
    tick(dt) { if (!P._ghI) { P._ghI = 1; P.ktLife = 1; } if (P.ghH > 0) { P.ghH -= dt; heal(8 * dt); } },
    anims: ['cast', 'roar', 'power'] });

  // Mothra: la reina de los monstruos
  def({ id: 'mothra', name: 'Mothra', role: 'apoyo', rare: 'legendario', color: '#fb923c', body: '#facc15', hp: 160, speed: 250, r: 20, dmg: 12, rate: 3, range: 520, weapon: 'Polvo de escamas',
    desc: 'Pasiva «Reina de los monstruos»: tu polvo de escamas cura a los aliados que toca y envenena a los enemigos. Las gemelas cantan: los aliados de cerca se curan 2 por segundo.',
    atk: { t: 'shot', o: { f: 'blob', c: '#fde68a', sp: 700, r: 8, pierce: 2, fx: { poison: 6 } }, snd: 'magic' },
    ab: ['Polvo de escamas', 8, 'Bates las alas y cae una nube de polvo dorado: envenena a los enemigos (20/s) y cura a los aliados (10/s) 5 s.', () => { const p = aimAt(200); zone('field', p.x, p.y, 170, 5, { dps: 20, heal: 10, col: '#facc15' }); sfx('magic'); }],
    sec: ['Escudo de alas', 12, 'Cubres a los aliados con las alas: todos reciben un escudo de 50.', () => { for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 300 * 300) asP(Q, () => shieldUp(50, 80)); }],
    ult: ['Sacrificio de la Reina', '«Mosura ya Mosura…» Estallas en luz como contra Ghidorah: rayo de luz en línea (280), todos los aliados se curan entero y los enemigos de alrededor quedan cegados 3 s.', () => {
      say('Mosura ya Mosura', '#fde68a', 22); game.flash = 0.5; for (const Q of players) if (!Q.dead) Q.hp = Q.maxHp;
      for (const e of foes(P.x, P.y, 400)) stun(e, 3); beam(P.angle, 760, 40, 280, { kb: 40 }, '#fde68a', 0.8); }],
    abEvo: ['Escamas venenosas', 'El polvo envenena el doble.', () => { const p = aimAt(200); zone('field', p.x, p.y, 150, 5, { dps: 20, col: '#fb923c' }); }],
    ultEvo: ['Mothra Leo', 'Después nace una nueva Mothra que dispara contigo 10 s.', () => zone('pet', P.x, P.y, 14, 10, { art: 'flyfoe', orbit: 2, od: 70, shoot: 0.6, sd: 20, sf: 'blob', col: '#fde68a' })],
    perks: [['mt1', 'Isla Infante', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mt2', 'Gemelas', 'El canto cura 4 por segundo.', 1, () => { P.mtSong = 4; }],
      ['mt3', 'Alas grandes', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }], ['mt4', 'Polvo', 'El polvo se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Reina eterna', 'El canto también da +15 % de daño a los aliados de cerca.', () => { P.mtLeg = true; }],
    tick(dt) { for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 260 * 260 && Q.hp < Q.maxHp) Q.hp = Math.min(Q.maxHp, Q.hp + (P.mtSong || 2) * dt); if (P.mtLeg) for (const Q of players) if (Q !== P && !Q.dead && d2(Q.x, Q.y, P.x, P.y) < 260 * 260) asP(Q, () => buff(0.2, true)); },
    anims: ['cast', 'call', 'power'] });

  // Skibidi Toilet
  def({ id: 'skibidi', name: 'Skibidi Toilet', role: 'dano', rare: 'raro', color: '#f8fafc', body: '#e5e7eb', hp: 120, speed: 250, dmg: 12, rate: 3.2, weapon: 'Canción',
    desc: 'Pasiva «Skibidi dop dop yes yes»: la canción hace que los enemigos que la oyen bailen (cada 4 notas, se quedan quietos 0,6 s).',
    atk: { t: 'shot', o: { f: 'note', c: '#f8fafc', sp: 760, r: 6, z: (b, e) => { if (mark(e, 1, 4) >= 4) { unmark(e); stun(e, 0.6); pop(e.x, e.y, '♪ dop dop', '#f8fafc'); } } }, snd: 'note' },
    ab: ['Tirar de la cadena', 7, 'Un remolino de váter que se traga a los enemigos (40/s 2,5 s) y los escupe (90).', () => { const p = aimAt(240); zone('vortex', p.x, p.y, 140, 2.6, { pull: 260, dps: 40, col: '#38bdf8', boomAt: 2.5, boomR: 140, boomD: 90 }); }],
    sec: ['¡Skibidi!', 9, 'Cantas a todo volumen: todos los de alrededor bailan 2 s (60).', () => { blast(P.x, P.y, 220, 60, { stun: 2 }, '#f8fafc'); say('Skibidi dop dop yes yes', '#f8fafc', 16); }],
    ult: ['Ejército de váteres', 'Salen 5 Skibidi Toilets cantando que muerden a los enemigos 10 s, y el G-Toilet gigante cae del cielo (250).', () => {
      say('Skibidi skibidi', '#f8fafc', 22); pet('toilet', 5, 10, { bite: 22, seek: 320 }); const e = strong(P.x, P.y, 1, 600)[0];
      if (e) zone('mark', e.x, e.y, 160, 1.3, { boomAt: 1.2, boomR: 160, boomD: 250, col: '#e5e7eb', drop: 1 }); }],
    abEvo: ['Cadena doble', 'El remolino es el doble de grande.', () => {}],
    ultEvo: ['Rey de los váteres', 'Los váteres duran 15 s.', () => pet('toilet', 2, 15, { bite: 28 })],
    perks: [['sk1', 'Cámaras', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['sk2', 'Canción pegadiza', 'Bailan cada 3 notas.', 1, () => { P.wDmg *= 1.05; }],
      ['sk3', 'Porcelana', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['sk4', 'Ritmo', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Toilet titán', 'Los váteres disparan notas.', () => { P.wDmg *= 1.2; }],
    anims: ['call', 'roar', 'power'] });

  // Nyan Cat: deja un arcoíris que daña
  def({ id: 'nyan', name: 'Nyan Cat', role: 'dano', rare: 'raro', color: '#f472b6', body: '#9ca3af', hp: 100, speed: 290, dmg: 8, rate: 6, weapon: 'Arcoíris',
    desc: 'Pasiva «Nyan nyan nyan»: vas dejando un arcoíris detrás al moverte que hace daño a los enemigos que lo pisan (20/s).',
    atk: { t: 'shot', o: { f: 'star', c: '#f472b6', sp: 900, r: 5 }, snd: 'note' },
    ab: ['Rayo de arcoíris', 7, 'Disparas un arcoíris en línea recta (120) que deja el suelo de colores 3 s (20/s).', () => { beam(P.angle, 600, 20, 120, { kb: 20 }, '#f472b6', 0.5); zone('trail', P.x, P.y, 40, 3, { a: P.angle, len: 600, art: 'rainbow', dps: 20, col: '#f472b6' }); }],
    sec: ['Pop-Tart', 8, 'Sales disparado como un cohete de tostada atravesando a todos (70).', () => dash(360, 70, { kb: 40 }, '#f9a8d4', 30)],
    ult: ['Nyan infinito', 'Das vueltas a toda velocidad 6 s dejando un anillo de arcoíris enorme que hace 60/s a todos los de dentro y en el borde.', () => {
      say('NYAN NYAN NYAN NYAN', '#f472b6', 20); zone('field', P.x, P.y, 220, 6, { art: 'rainbowring', dps: 60, col: '#f472b6' }); buff(6, false, true, true); }],
    abEvo: ['Galletas de estrellas', 'El rayo suelta estrellas al lado (6 × 20).', () => fan(6, 0.9, { f: 'star', d: 20, c: '#fde047', sp: 800, r: 5 })],
    ultEvo: ['Tac Nayn', 'Llega tu gemelo malvado: otro anillo detrás de ti (40/s).', () => { const a = P.angle + Math.PI; zone('field', P.x + Math.cos(a) * 200, P.y + Math.sin(a) * 200, 160, 6, { art: 'rainbowring', dps: 40, col: '#111827' }); }],
    perks: [['ny1', 'Internet', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ny2', 'Arcoíris largo', 'El arcoíris dura el doble.', 1, () => { P.nyLong = true; }],
      ['ny3', 'Pop-Tart', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['ny4', 'Bucle infinito', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }]],
    leg: ['Meme eterno', 'El arcoíris hace 40/s.', () => { P.nyLeg = true; }],
    tick(dt) { if (P.moving) { P._nyT = (P._nyT || 0) - dt; if (P._nyT <= 0) { P._nyT = 0.18; zone('field', P.x, P.y, 26, P.nyLong ? 3 : 1.6, { dps: P.nyLeg ? 40 : 20, col: '#f472b6', art: 'rainbow', a: P.angle }); } } },
    anims: ['castp', 'lunge', 'power'] });
})();
