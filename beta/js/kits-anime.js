'use strict';
// =============================================================== Kits del Elenco · anime (16-12-2026)
// Cada personaje con una mecánica propia sacada de su serie (barra, forma, marcas…). Motor: elenco.js (NV) + kits.js (KT).
(() => {
  const { hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const { def, gain, has, spend, form, inF, mark, marks, unmark, timeStop, grab, hop, pet, aimAt, angTo, hpf, heal, combo } = KT;
  const B = NV.basic;

  // ================================================ Dragon Ball
  // Gohan Bestia: la Ira se llena al pelear; llena, despierta la forma Bestia sola
  def({ id: 'gohan', name: 'Gohan Bestia', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#4c1d95', hp: 130, speed: 255, dmg: 11, rate: 4.2, weapon: 'Ki',
    desc: 'Pasiva «Ira de Gohan»: cada golpe y cada baja llenan la Ira. Llena, despierta la forma Bestia 8 s (más daño, cadencia y velocidad, y el ki atraviesa).',
    meter: { max: 100, c: '#f87171', name: 'Ira' },
    atk: { t: 'shot', o: { f: 'orb', c: '#f8fafc', c2: '#fca5a5', sp: 980, r: 5, z: () => { if (!inF('bestia')) gain(1.5); } }, alt: true, cone: 0.12, snd: 'zap' },
    ab: ['Masenko', 9, 'Juntas las manos sobre la cabeza y lanzas el rayo amarillo de Piccolo: atraviesa todo (130). En forma Bestia sale doble.', () => {
      beam(P.angle, 580, 16, 130, { kb: 20 }, '#fde047', 0.45); say('¡MASENKO!', '#fde047'); sfx('beam');
      if (inF('bestia')) after(0.18, () => beam(P.angle, 580, 12, 90, { kb: 10 }, '#f87171', 0.4)); }],
    sec: ['Kamehameha padre e hijo', 14, 'El espíritu de Goku te pone la mano en el hombro: Kamehameha enorme (230) que empuja a todo.', () => {
      say('¡KA-ME-HA-ME-HA!', '#60a5fa', 20); after(0.45, () => { beam(P.angle, 760, 30, 230, { kb: 40 }, '#60a5fa', 0.7); game.shake = Math.max(game.shake, 9); sfx('beam'); }); }],
    ult: ['Makankosappo de la Bestia', 'Como contra Cell Max: cargas con dos dedos en la frente 1 s y disparas el Cañón de luz especial, un rayo en espiral que lo atraviesa todo (480). Despierta la forma Bestia.', () => {
      form('bestia', 8, { dmg: true, spd: true, rate: true, aura: ['spark', '#f87171'] }); P.ktM = 0; say('...', '#fecaca', 22);
      zone('field', P.x, P.y, 40, 1, { follow: true, col: '#fde047', grow: 10 });
      after(1, () => { const a = P.angle; beam(a, 980, 14, 480, { kb: 30, stun: 0.4 }, '#fde047', 0.8); beam(a, 980, 26, 0, null, '#a855f7', 0.8); say('¡MAKANKOSAPPO!', '#fde047', 26); game.shake = Math.max(game.shake, 14); sfx('beam');
        if (P.evoUlt) for (let k = 1; k <= 6; k++) after(0.08 * k, () => blast(P.x + Math.cos(a) * k * 140, P.y + Math.sin(a) * k * 140, 70, 60, null, '#a855f7', true)); }); }],
    abEvo: ['Masenko cargado', 'Con la Ira por encima de 50, el Masenko gasta 50 y sale el doble de ancho y daño.', () => { if (spend(50)) beam(P.angle, 620, 32, 130, { kb: 30 }, '#fef08a', 0.5); }],
    ultEvo: ['Cell Max cae', 'El Makankosappo deja explosiones moradas a lo largo del rayo (60 cada una).'],
    perks: [['gh1', 'Entrenamiento con Piccolo', 'El Masenko se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }],
      ['gh2', 'Por Pan', 'Con menos de la mitad de vida la Ira se llena el doble de rápido.', 1, () => { P.ghPan = true; }],
      ['gh3', 'Gafas rotas', 'Al romperse las gafas te enfadas: +10 % de crítico.', 2, () => { P.critChance += 0.1; }],
      ['gh4', 'Gran Saiyaman', '+15 % de daño del ki.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Potencial liberado', 'La forma Bestia dura 14 s y el ki atraviesa a 2 enemigos.', () => { P.ktFormMul = 1.75; P.pierce += 2; }],
    onKill() { if (!inF('bestia')) gain(P.ghPan && hpf() < 0.5 ? 16 : 8); },
    tick() { P.ktGain = P.ghPan && hpf() < 0.5 ? 2 : 1; if (!inF() && has(100)) { form('bestia', 8, { dmg: true, spd: true, rate: true, aura: ['spark', '#f87171'] }); P.ktM = 0; say('¡BESTIA!', '#fecaca', 24); sfx('roar'); game.shake = Math.max(game.shake, 8); } },
    anims: ['force', 'charge', 'power'] });

  // Freezer: sus transformaciones van subiendo con las bajas (1.ª forma → Golden Freezer)
  const FZ = ['1.ª forma', '2.ª forma', '3.ª forma', 'Forma final', 'Golden Freezer'];
  def({ id: 'freezer', name: 'Freezer', role: 'dano', rare: 'legendario', color: '#c084fc', body: '#f5f3ff', hp: 115, speed: 240, dmg: 15, rate: 2.6, weapon: 'Rayo mortal',
    desc: 'Pasiva «Mis transformaciones»: cada 12 bajas pasas a la siguiente forma (1.ª, 2.ª, 3.ª, final y Golden), con +8 % de daño cada una.',
    meter: { max: 12, c: '#e879f9', name: 'Forma' },
    bar: () => [(P.ktM || 0) / 12, P.fzF >= 4 ? '#facc15' : '#e879f9', FZ[P.fzF || 0] + (P.fzF >= 4 ? '' : ' ' + Math.floor(P.ktM || 0) + '/12')],
    atk: { t: 'shot', o: { f: 'bolt', c: '#e879f9', c2: '#fff', sp: 1300, r: 4, pierce: 2, life: 0.6 }, snd: 'zap' },
    ab: ['Kienzan', 9, 'El disco destructor: corta a todo lo que toca y vuelve a tu dedo (95 por pasada).', () => { shot(P.angle, { f: 'blade', d: 95, c: '#f0abfc', r: 10, sp: 640, pierce: 99, life: 1.4, boomer: true }); say('Kienzan', '#f0abfc'); sfx('spin'); }],
    sec: ['Telequinesis', 10, 'Levantas a los enemigos donde apuntas con un dedo y los estampas contra el suelo (90).', () => { const p = aimAt(380); for (const e of foes(p.x, p.y, 130)) stun(e, 0.8); zone('mark', p.x, p.y, 130, 0.75, { boomAt: 0.7, boomR: 130, boomD: 90, boomFx: { stun: 0.4 }, col: '#c084fc' }); }],
    ult: ['Supernova', 'Levantas sobre el dedo una bola de muerte gigante que avanza despacio y estalla al tocar algo (300 en 240 de radio). Si eres Golden Freezer, son dos.', () => {
      const go = (da) => { const a = P.angle + da, z = zone('field', P.x + Math.cos(a) * 60, P.y + Math.sin(a) * 60, 70, 2.6, { vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, col: '#f97316', c2: '#fff7ed', boomAt: 2.5, boomR: 240, boomD: 300, nvContact: 1 }); return z; };
      go(0); if (P.fzF >= 4) go(0.5); say('¡Supernova!', '#fdba74', 24); sfx('charge'); }],
    abEvo: ['Kienzan doble', 'Lanzas otro disco en tijera.', () => shot(P.angle + 0.35, { f: 'blade', d: 70, c: '#f0abfc', r: 9, sp: 620, pierce: 99, life: 1.3, boomer: true })],
    ultEvo: ['Planeta Vegeta', 'La Supernova deja un cráter que quema 4 s (30/s).', () => after(2.6, () => zone('field', P.x + Math.cos(P.angle) * 480, P.y + Math.sin(P.angle) * 480, 160, 4, { dps: 30, col: '#f97316' }))],
    perks: [['fz1', 'Ejército de Freezer', 'Necesitas 2 bajas menos para transformarte.', 2, () => { P.fzNeed = (P.fzNeed || 0) + 2; }],
      ['fz2', 'Dedo fino', 'Los rayos atraviesan a 1 enemigo más.', 2, () => { P.pierce += 1; }],
      ['fz3', 'Zarbon y Dodoria', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }],
      ['fz4', 'Cola', 'Kienzan y Telequinesis se recargan un 15 % antes.', 2, () => { P.abCdMult *= 0.85; P.cdMult *= 0.95; }]],
    leg: ['Emperador del universo', 'Empiezas directamente en la forma final.', () => { P.fzF = Math.max(P.fzF || 0, 3); P.wDmg *= 1.24; }],
    onKill() { if ((P.fzF || 0) >= 4) return; gain(1, 12 - (P.fzNeed || 0)); if (P.ktM >= 12 - (P.fzNeed || 0)) { P.ktM = 0; P.fzF = (P.fzF || 0) + 1; P.wDmg *= 1.08; say(FZ[P.fzF], P.fzF >= 4 ? '#facc15' : '#f0abfc', 22); aura(1.5, 'glow', P.fzF >= 4 ? '#facc15' : '#e879f9'); sfx('charge'); } },
    anims: ['throw', 'call', 'force'] });

  // Cell: absorbe a los enemigos para hacerse perfecto
  def({ id: 'cell', name: 'Cell', role: 'tanque', rare: 'legendario', color: '#84cc16', body: '#14532d', hp: 175, speed: 225, dmg: 13, rate: 3, weapon: 'Ki perfecto',
    desc: 'Pasiva «Forma perfecta»: lo que absorbes con la cola llena la barra de Perfección (+0,5 % de daño y vida por punto). A 100, sueltas los Cell Jr.',
    meter: { max: 100, c: '#a3e635', name: 'Perfección' },
    atk: { t: 'shot', o: { f: 'orb', c: '#a3e635', c2: '#fff', sp: 900, r: 6 }, n: 2, cone: 0.16, snd: 'zap' },
    ab: ['Absorción con la cola', 8, 'Clavas la cola en el enemigo más cercano y lo absorbes: 110 de daño, te curas 30 y ganas Perfección.', () => {
      const e = near(P.x, P.y, 1, 300)[0]; if (!e) return; zone('beam', P.x, P.y, 6, 0.4, { a: angTo(e), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#65a30d' });
      hurt(e, 110, { stun: 0.6, leech: 0.3, pull: { x: P.x, y: P.y, f: 0.5 } }); gain(e.dead ? 15 : 6); sfx('bite'); }],
    sec: ['Barrera perfecta', 12, 'Una cúpula verde que se come las balas y devuelve el golpe al romperse (90).', () => { zone('dome', P.x, P.y, 120, 3, { follow: true, eat: 1, col: '#a3e635', boomAt: 2.9, boomR: 150, boomD: 90 }); guard(1); }],
    ult: ['Autodestrucción solar', 'Te hinchas como en el Cell Game y estallas (280 en 300 de radio)… y te regeneras desde una célula con la mitad de vida. Además: «¡Kamehameha!» perfecto si la Perfección está llena.', () => {
      say('¡Voy a explotar!', '#a3e635', 22); zone('field', P.x, P.y, 60, 1.6, { follow: true, grow: 300, col: '#facc15' });
      after(1.6, () => { blast(P.x, P.y, 300, 280, { kb: 40 }, '#facc15'); game.flash = 0.4; P.hp = Math.max(P.hp, P.maxHp * 0.5); if (has(100)) beam(P.angle, 760, 26, 260, { kb: 30 }, '#60a5fa', 0.6); }); }],
    abEvo: ['Imperfecto', 'Al absorber, la cola dispara 3 esporas a los cercanos (35).', () => ringShots(3, { f: 'blob', d: 35, c: '#84cc16', r: 6, sp: 520, homing: 3 })],
    ultEvo: ['Cell Jr.', 'Tras regenerarte salen 3 Cell Jr. (8 s).', () => after(1.7, () => pet('celljr', 3, 8, { bite: 30, c: '#60a5fa' }))],
    perks: [['ce1', 'Células de Freezer', '+20 de vida máxima.', 3, () => { P.maxHp += 20; P.hp += 20; }],
      ['ce2', 'Células de Piccolo', 'Regeneras 1 de vida por segundo.', 2, () => { P.regen += 1; }],
      ['ce3', 'Androides 17 y 18', 'Absorber da el doble de Perfección.', 1, () => { P.ktGain = 2; }],
      ['ce4', 'Ki perfecto', '+12 % de daño.', 2, () => { P.wDmg *= 1.12; }]],
    leg: ['Súper Perfecto', 'Al llegar a 100 de Perfección por primera vez ganas +30 % de daño para siempre.', () => { P.cePerf = true; }],
    onKill() { gain(2); },
    tick() { const pf = Math.floor(P.ktM || 0); if (pf !== P._cePf) { const d = pf - (P._cePf || 0); P._cePf = pf; P.wDmg *= (1 + 0.005 * pf) / (1 + 0.005 * (pf - d)); }
      if (has(100) && !P._ceJr) { P._ceJr = 1; pet('celljr', 3, 10, { bite: 30, c: '#60a5fa' }); say('¡Cell Jr.!', '#60a5fa'); if (P.cePerf && !P._ceSp) { P._ceSp = 1; P.wDmg *= 1.3; } }
      if (!has(100)) P._ceJr = 0; },
    anims: ['plant', 'cast', 'power'] });

  // Trunks: mantener la espada desenvainada cargando el Burning Attack
  def({ id: 'trunks', name: 'Trunks del futuro', role: 'dano', rare: 'epico', color: '#a78bfa', body: '#1e3a8a', hp: 125, speed: 255, melee: true, reach: 98, dmg: 17, rate: 2.7, weapon: 'Espada',
    desc: 'Pasiva «Esperanza del futuro»: cada 3.er tajo del combo corta en cruz y suelta una onda. Los golpes llenan la Esperanza para la ulti.',
    meter: { max: 100, c: '#93c5fd', name: 'Esperanza' },
    atk: { t: 'melee', c: '#c4b5fd', look: 'cut', arc: 1.7, combo: 3, finMul: 1.8, on: (h, fin) => { gain(h.length * 2); if (fin) shot(P.angle, { f: 'blade', d: 40, c: '#c4b5fd', r: 8, sp: 700, pierce: 6, life: 0.6 }); } },
    ab: ['Burning Attack', 8, 'Haces los gestos con las manos y lanzas la bola de fuego que estalla (140 en 120).', () => { say('¡Burning Attack!', '#fb923c'); after(0.3, () => shot(P.angle, { f: 'fire', d: 140, c: '#fb923c', r: 11, sp: 620, boom: 120, bd: 90 })); }],
    sec: ['Cortes contra Freezer', 9, 'Saltas sobre el enemigo y lo cortas en pedazos en el aire: 6 tajos rápidos (25 cada uno) y una onda final (60).', () => {
      const e = near(P.x, P.y, 1, 300)[0]; if (!e) return; hop(e); rep(6, 0.06, k => { cone(110, TAU, 25, { stun: 0.2 }); slashes.push({ x: P.x, y: P.y, ang: k * 1.1, arc: 1.4, range: 100, t: 0, life: 0.18, style: 'nv', look: 'cut', col: '#c4b5fd', flip: k % 2 ? 1 : -1, follow: true }); });
      after(0.42, () => blast(P.x, P.y, 140, 60, { kb: 20 }, '#c4b5fd')); }],
    ult: ['Espada de la esperanza', 'Reúnes la energía de toda la Tierra en la espada: una hoja de luz gigante que cae en línea (320) y corta a todos. Más daño cuanta más Esperanza (hasta ×1,5).', () => {
      const m = 1 + (P.ktM || 0) / 200; P.ktM = 0; say('¡Espada de la esperanza!', '#93c5fd', 24); zone('beam', P.x, P.y, 50, 0.9, { a: P.angle, len: 820, col: '#93c5fd' });
      after(0.5, () => { lineHit(P.x, P.y, P.angle, 820, 60, 320 * m, { kb: 30 }); game.shake = Math.max(game.shake, 14); game.flash = 0.3; sfx('saber'); }); }],
    abEvo: ['Súper saiyan furioso', 'El Burning Attack deja 3 bolas más pequeñas a los lados (50).', () => { for (const da of [-0.4, 0.4]) after(0.3, () => shot(P.angle + da, { f: 'fire', d: 50, c: '#fdba74', r: 8, sp: 600, boom: 70, bd: 40 })); }],
    ultEvo: ['Máquina del tiempo', 'Tras la espada, llega la máquina del tiempo y te cura 40.', () => after(1, () => heal(40))],
    perks: [['tr1', 'Entrenado por Gohan', '+15 % de daño de la espada.', 2, () => { P.wDmg *= 1.15; }], ['tr2', 'Espada de Tapion', '+15 % de alcance.', 2, () => { P.reachMult *= 1.15; }],
      ['tr3', 'Superviviente', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['tr4', 'Bulma', 'La Esperanza se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }]],
    leg: ['Súper saiyan Rage', 'El 3.er tajo del combo dispara 3 ondas en abanico.', () => { P.extraProj += 2; }],
    anims: ['cast', 'lunge', 'power'] });

  // Majin Buu: lo que convierte en caramelo, se lo come
  def({ id: 'buu', name: 'Majin Buu', role: 'tanque', rare: 'epico', color: '#f9a8d4', body: '#7e22ce', hp: 200, speed: 210, dmg: 12, rate: 2.6, weapon: 'Chicle de ki',
    desc: 'Pasiva «¡Buu tiene hambre!»: comerte los caramelos te cura y llena la barra de Caramelos. Te regeneras rápido como el chicle.',
    meter: { max: 10, c: '#f472b6', name: 'Caramelos' },
    atk: { t: 'shot', o: { f: 'blob', c: '#f9a8d4', r: 7, sp: 640, kb: 10 }, snd: 'spit' },
    ab: ['¡Conviértete en caramelo!', 8, 'La antena dispara un rayo que convierte al enemigo en caramelo y te lo comes: lo mata si tiene menos del 35 % de vida (o 120 de daño), te cura 25 y suma un Caramelo.', () => {
      const e = near(P.x, P.y, 1, 420)[0]; if (!e) return; zone('beam', P.x, P.y, 5, 0.4, { a: angTo(e), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#f472b6' });
      hurt(e, 120, { exec: 0.35 }); pop(e.x, e.y, '🍬', '#f472b6', 20); heal(25); gain(1, 10); sfx('pickup'); }],
    sec: ['Cuerpo de chicle', 10, 'Te estiras como una goma y rebotas hacia delante golpeando a todos (70); 2 s sin que te hagan daño.', () => { dash(260, 70, { kb: 30 }, '#f9a8d4', 40); guard(2); }],
    ult: ['Buu enfadado', 'Te sale vapor de los agujeros de la cabeza y gritas: 6 ondas de ira (45 cada una). Cada Caramelo guardado añade 20 a cada onda.', () => {
      const k = P.ktM || 0; P.ktM = 0; say('¡BUU ENFADADO!', '#f472b6', 24); sfx('roar');
      rep(6, 0.35, () => { blast(P.x, P.y, 230, 45 + k * 20, { kb: 25 }, '#f9a8d4'); game.shake = Math.max(game.shake, 7); }); heal(P.maxHp * 0.2); }],
    abEvo: ['Bolsa de caramelos', 'El rayo salta a 2 enemigos más.', () => { for (const e of near(P.x, P.y, 3, 420).slice(1)) hurt(e, 60, { exec: 0.25 }); }],
    ultEvo: ['Kid Buu', 'Al acabar, lanzas un Kamehameha rosa (200).', () => after(2.2, () => beam(P.angle, 700, 22, 200, { kb: 20 }, '#f472b6', 0.6))],
    perks: [['bu1', 'Mr. Satán', 'Los caramelos curan el doble.', 1, () => { P.buSat = true; }], ['bu2', 'Chicle', 'Regeneras 1,5 de vida por segundo.', 2, () => { P.regen += 1.5; }],
      ['bu3', 'Glotón', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['bu4', 'Bee', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Super Buu', 'Absorbes: cada Caramelo da +3 % de daño hasta que lanzas la ulti.', () => { P.buSuper = true; }],
    tick() { if (P.buSuper) { const k = Math.floor(P.ktM || 0); if (k !== P._buK) { P.wDmg *= (1 + 0.03 * k) / (1 + 0.03 * (P._buK || 0)); P._buK = k; } } },
    anims: ['call', 'lunge', 'roar'] });

  // ================================================ Naruto
  // Sasuke: el Sharingan copia; el Mangekyō desbloquea Amaterasu
  def({ id: 'sasuke', name: 'Sasuke', role: 'dano', rare: 'legendario', color: '#a855f7', body: '#1e1b4b', hp: 120, speed: 262, melee: true, reach: 96, dmg: 16, rate: 2.9, weapon: 'Kusanagi',
    desc: 'Pasiva «Sharingan»: los golpes llenan el Sharingan (1, 2 y 3 aspas). Con 3 aspas ves venir los ataques: esquivas el 25 % del daño.',
    meter: { max: 3, c: '#ef4444', name: 'Aspas' },
    atk: { t: 'melee', c: '#a78bfa', look: 'elec', arc: 1.5, combo: 3, on: (h) => { if (h.length) { P._ssH = (P._ssH || 0) + 1; if (P._ssH >= 6) { P._ssH = 0; gain(1, 3); } } } },
    ab: ['Chidori', 8, 'Mil pájaros en la mano: te lanzas atravesando a todos (130) y los dejas paralizados.', () => { say('¡Chidori!', '#93c5fd'); dash(300, 130, { stun: 0.6 }, '#93c5fd', 36); sfx('zap'); }],
    sec: ['Amaterasu', 11, 'Miras al enemigo con el Mangekyō: llamas negras que no se apagan (40/s durante 6 s) y saltan a los de al lado. Gasta 2 aspas si las tienes para quemar en área.', () => {
      const e = strong(P.x, P.y, 1, 520)[0]; if (!e) return; status(e, { burn: 40, bt: 6, bc: '#111827' }); pop(e.x, e.y, '天照', '#7f1d1d', 18);
      if (spend(2)) for (const f of foes(e.x, e.y, 140)) status(f, { burn: 30, bt: 5, bc: '#111827' }); }],
    ult: ['Susanoo · Indra', 'El Susanoo morado te envuelve 7 s (no te tumban, 40 % menos daño) y dispara la flecha de Indra al final (360 en línea).', () => {
      form('susanoo', 7, { dmg: true, aura: ['glow', '#a855f7'] }); P.armor += 0.4; say('須佐能乎', '#c084fc', 26);
      after(7, () => { P.armor -= 0.4; beam(P.angle, 900, 24, 360, { kb: 40 }, '#a855f7', 0.6); sfx('beam'); game.shake = Math.max(game.shake, 12); }); }],
    abEvo: ['Chidori Nagashi', 'Al acabar el Chidori, la descarga sale de tu cuerpo (60 alrededor).', () => after(0.25, () => blast(P.x, P.y, 130, 60, { stun: 0.4 }, '#93c5fd'))],
    ultEvo: ['Kirin', 'Durante el Susanoo caen 5 rayos del cielo sobre los más fuertes (90).', () => rain(5, 80, 90, { stun: 0.5 }, '#93c5fd', 0.8, 'strong')],
    perks: [['ss1', 'Rinnegan', 'Con 3 aspas, también el 20 % más de daño.', 1, () => { P.ssRin = true; }], ['ss2', 'Equipo 7', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['ss3', 'Kusanagi', '+12 % de alcance.', 2, () => { P.reachMult *= 1.12; }], ['ss4', 'Venganza', 'Chidori se recarga un 18 % antes.', 2, () => { P.abCdMult *= 0.82; }]],
    leg: ['Mangekyō eterno', 'Amaterasu no gasta aspas y el Sharingan empieza lleno.', () => { P.ktM = 3; P.ssEt = true; }],
    tick() { const full = has(3); P.ssDodge = full; if (P.ssRin && full !== !!P._ssR) { P.wDmg *= full ? 1.2 : 1 / 1.2; P._ssR = full; } if (P.ssEt && (P.ktM || 0) < 3) P.ktM = 3; },
    onHurt(d) { if (P.ssDodge && Math.random() < 0.25) { heal(d); pop(P.x, P.y, 'Esquiva', '#ef4444'); } },
    anims: ['lunge', 'force', 'power'] });

  // Kakashi: el ninja que copia. Su C es la última habilidad que ha visto (copia la del compañero)
  def({ id: 'kakashi', name: 'Kakashi', role: 'dano', rare: 'epico', color: '#93c5fd', body: '#14532d', hp: 120, speed: 258, dmg: 12, rate: 3.6, weapon: 'Kunais',
    desc: 'Pasiva «Ninja que copia»: con el Sharingan copias jutsus. Cada vez que usas una técnica, la siguiente C repite la que hayas hecho (Raikiri, Perros ninja o Kamui) con un 20 % más de fuerza.',
    atk: { t: 'shot', o: { f: 'kunai', c: '#93c5fd', sp: 950, r: 5 }, snd: 'knife' },
    ab: ['Raikiri', 7, 'El corte del relámpago: atraviesas en línea recta (150).', () => { P.kkLast = 'raikiri'; say('¡Raikiri!', '#bfdbfe'); dash(320, 150, { stun: 0.5 }, '#bfdbfe', 30); sfx('zap'); }],
    sec: ['Jutsu copiado', 9, 'Repite la última técnica que has hecho con un 20 % más de fuerza (si no hay ninguna, invoca a los perros ninja).', () => {
      const L = P.kkLast || 'perros';
      if (L === 'raikiri') { dash(320, 180, { stun: 0.6 }, '#bfdbfe', 34); say('Raikiri copiado', '#bfdbfe'); }
      else if (L === 'kamui') { const p = aimAt(360); zone('vortex', p.x, p.y, 150, 2.2, { pull: 220, dps: 45, col: '#7c3aed' }); }
      else pet('pakkun', 4, 8, { bite: 26, bfx: { stun: 0.5 }, c: '#a8a29e' }); }],
    ult: ['Kamui', 'El Mangekyō abre una espiral que se traga todo lo que hay donde apuntas 3 s (pull fuerte, 60/s) y luego lo escupe en otra dimensión (220).', () => {
      P.kkLast = 'kamui'; const p = aimAt(380); say('Kamui', '#c4b5fd', 24);
      zone('vortex', p.x, p.y, 190, 3.1, { pull: 300, dps: 60, col: '#7c3aed', boomAt: 3, boomR: 190, boomD: 220 }); }],
    abEvo: ['Raikiri doble', 'Al acabar el Raikiri, sueltas un lobo de rayo hacia delante (80).', () => after(0.3, () => shot(P.angle, { f: 'bolt', d: 80, c: '#bfdbfe', r: 7, sp: 900, pierce: 5 }))],
    ultEvo: ['Susanoo perfecto', 'El Kamui también dispara shurikens del Susanoo (6 × 40).', () => ringShots(6, { f: 'star', d: 40, c: '#60a5fa', r: 7, sp: 700 })],
    perks: [['kk1', 'Perros ninja', 'Llamas a los perros (2 Pakkun) cada vez que usas Raikiri.', 1, () => { P.kkDog = true; }], ['kk2', 'Icha Icha', '+15 % de cadencia.', 2, () => { P.rateMult *= 1.15; }],
      ['kk3', 'Mil jutsus', 'La C se recarga un 20 % antes.', 2, () => { P.cdMult *= 0.9; }], ['kk4', 'Sexto Hokage', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Sharingan de Obito', 'Copias con el doble de fuerza (+50 % en la C).', () => { P.kkObi = true; P.wDmg *= 1.1; }],
    tick() { if (P.kkDog && P._kkCd !== P.abCd && P.abCd > (P._kkCd || 0) + 1) pet('pakkun', 2, 6, { bite: 22 }); P._kkCd = P.abCd; },
    anims: ['lunge', 'call', 'castp'] });

  // Itachi: genjutsu; los cuervos marcan y el Tsukuyomi revienta las marcas
  def({ id: 'itachi', name: 'Itachi', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#111827', hp: 115, speed: 250, dmg: 10, rate: 3, weapon: 'Shurikens',
    desc: 'Pasiva «Genjutsu»: los shurikens dejan marcas de cuervo (hasta 3). Los enemigos con 3 marcas se quedan atrapados en un genjutsu 1,5 s.',
    atk: { t: 'shot', o: { f: 'star', c: '#ef4444', sp: 900, r: 6, z: (b, e) => { if (mark(e, 1, 3) >= 3 && !e._itG) { e._itG = 1; stun(e, 1.5); pop(e.x, e.y, '幻', '#ef4444'); } } }, n: 3, cone: 0.25, snd: 'knife' },
    ab: ['Katon: Gōkakyū', 8, 'La gran bola de fuego: cono de llamas que quema (90 y 25/s).', () => { cone(260, 0.9, 90, { burn: 25, bt: 3 }); zone('beam', P.x, P.y, 40, 0.5, { a: P.angle, len: 260, col: '#f97316' }); say('Katon', '#fb923c'); sfx('flame'); }],
    sec: ['Clon de cuervos', 10, 'Te deshaces en cuervos y apareces donde apuntas; los cuervos marcan a todos los que tocan.', () => { const p = aimAt(300); for (const e of foes((P.x + p.x) / 2, (P.y + p.y) / 2, 160)) mark(e, 2, 3); blink(300, '#111827'); pet('bat', 5, 3, { bite: 15, seek: 380, c: '#111827' }); }],
    ult: ['Tsukuyomi', 'Todo se vuelve rojo y negro 3 s: los enemigos de la pantalla quedan atrapados y cada marca de cuervo revienta (90 por marca, mínimo 60).', () => {
      say('Tsukuyomi', '#ef4444', 26); zone('field', P.x, P.y, 700, 3, { follow: true, col: '#7f1d1d' });
      for (const e of foes(P.x, P.y, 700)) { stun(e, 3); const n = unmark(e); after(2.8, () => { if (!e.dead) hurt(e, Math.max(60, n * 90), { kb: 10 }); e._itG = 0; }); } }],
    abEvo: ['Amaterasu', 'El Katon deja llamas negras en el suelo 4 s (35/s).', () => zone('field', P.x + Math.cos(P.angle) * 180, P.y + Math.sin(P.angle) * 180, 90, 4, { dps: 35, col: '#111827' })],
    ultEvo: ['Susanoo con espada Totsuka', 'Tras el Tsukuyomi, la espada sella al más fuerte (300).', () => after(3, () => { const e = strong(P.x, P.y, 1, 700)[0]; if (e) { hurt(e, 300, { stun: 1 }); pop(e.x, e.y, '十拳剣', '#fca5a5'); } })],
    perks: [['it1', 'Akatsuki', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['it2', 'Shuriken extra', 'Lanzas un shuriken más.', 1, () => { P.extraProj += 1; }],
      ['it3', 'Izanami', 'El genjutsu dura 1 s más.', 1, () => { P.itIz = true; }], ['it4', 'Prodigio del clan', 'Katon se recarga un 18 % antes.', 2, () => { P.abCdMult *= 0.82; }]],
    leg: ['Mangekyō de Shisui', 'Las marcas dan daño extra: cada una hace +15 % al enemigo.', () => { P.wDmg *= 1.2; }],
    anims: ['throw', 'vanish', 'force'] });

  // Madara: cada golpe al Gunbai acumula Chakra; la ulti es la lluvia de meteoritos
  def({ id: 'madara', name: 'Madara', role: 'tanque', rare: 'legendario', color: '#dc2626', body: '#7f1d1d', hp: 175, speed: 228, melee: true, reach: 110, dmg: 18, rate: 2.2, weapon: 'Gunbai',
    desc: 'Pasiva «Rinnegan»: el Gunbai devuelve las balas que golpea. El Chakra se llena al pegar y con él la C saca el Susanoo de 1, 2 o 3 brazos.',
    meter: { max: 100, c: '#f87171', name: 'Chakra' },
    atk: { t: 'melee', c: '#f87171', look: 'heavy', arc: 1.8, combo: 3, on: (h) => { gain(h.length * 3); const n = clearShots(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 70); if (n) pop(P.x, P.y, 'Devuelto', '#fca5a5'); } },
    ab: ['Katon: Gōka Mekkyaku', 9, 'Un muro de fuego enorme delante (110 y 30/s).', () => { cone(320, 1.3, 110, { burn: 30, bt: 3, kb: 20 }); zone('field', P.x + Math.cos(P.angle) * 180, P.y + Math.sin(P.angle) * 180, 140, 2.5, { dps: 30, col: '#f97316' }); say('火遁・豪火滅却', '#fb923c'); sfx('flame'); }],
    sec: ['Susanoo', 12, 'Gasta el Chakra: con 33 sale un brazo que barre (100), con 66 dos brazos y con 100 el Susanoo entero que te protege 4 s y aplasta (200).', () => {
      const k = Math.floor((P.ktM || 0) / 33); P.ktM = 0; if (!k) { pop(P.x, P.y, 'Sin chakra', '#94a3b8'); return; }
      for (let i = 0; i < k; i++) after(i * 0.25, () => { cone(230, 2, k === 3 ? 200 : 100, { kb: 40 }, P.angle + (i - 1) * 0.8); slashes.push({ x: P.x, y: P.y, ang: P.angle + (i - 1) * 0.8, arc: 2, range: 230, t: 0, life: 0.3, style: 'nv', look: 'heavy', col: '#60a5fa', flip: 1, follow: true }); });
      if (k === 3) { guard(4); aura(4, 'glow', '#60a5fa'); } }],
    ult: ['Tengai Shinsei', 'Los meteoritos caen del cielo: dos rocas gigantes una tras otra (360 y 300 en 260 de radio).', () => {
      say('天碍震星', '#fca5a5', 26); const p = aimAt(300);
      zone('mark', p.x, p.y, 260, 1.6, { boomAt: 1.5, boomR: 260, boomD: 360, boomFx: { stun: 1 }, col: '#a16207', drop: 1, c2: '#78716c' });
      after(1.2, () => zone('mark', p.x + 60, p.y + 40, 240, 1.6, { boomAt: 1.5, boomR: 240, boomD: 300, col: '#a16207', drop: 1, c2: '#78716c', onBoom: () => { game.shake = 18; } })); }],
    abEvo: ['Bosque de árboles', 'Tras el fuego brotan raíces del Mokuton que atrapan (1 s).', () => { for (const e of foes(P.x + Math.cos(P.angle) * 200, P.y + Math.sin(P.angle) * 200, 160)) stun(e, 1); }],
    ultEvo: ['Limbo', 'Tus sombras golpean a los meteoritos caídos: 4 golpes de 60 en el cráter.', () => after(3, () => rain(4, 90, 60, null, '#1e1b4b', 0.3))],
    perks: [['md1', 'Hashirama', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['md2', 'Gunbai', '+12 % de alcance.', 2, () => { P.reachMult *= 1.12; }],
      ['md3', 'Uchiha', 'El Chakra se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }], ['md4', 'Leyenda', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Jinchūriki del Diez Colas', 'Empiezas con el Chakra lleno y regeneras 6 por segundo.', () => { P.ktM = 100; P.mdTen = true; }],
    tick(dt) { if (P.mdTen) gain(6 * dt); },
    anims: ['slam', 'power', 'call'] });

  // ================================================ One Piece
  // Zoro: técnicas de 1, 2 y 3 espadas según el combo
  def({ id: 'zoro', name: 'Zoro', role: 'dano', rare: 'epico', color: '#22c55e', body: '#166534', hp: 135, speed: 238, melee: true, reach: 100, dmg: 16, rate: 2.8, weapon: 'Tres espadas',
    desc: 'Pasiva «Santoryū»: tus golpes alternan una, dos y tres espadas; el tercero corta en cruz verde y hace el doble. Perderte por el mapa te da velocidad (sin rumbo: +10 % al moverte sin atacar).',
    atk: { t: 'melee', c: '#4ade80', look: 'cut', arc: 1.6, combo: 3, finMul: 2, on: (h, fin) => { if (fin) for (const e of h) pop(e.x, e.y, '三', '#4ade80', 14); } },
    ab: ['Oni Giri', 7, 'Las tres espadas cruzadas: atraviesas en línea a todos (100) y quedan cortados en cruz.', () => { say('鬼斬り', '#86efac'); dash(280, 100, { kb: 20 }, '#4ade80', 34); sfx('sword'); }],
    sec: ['Tatsumaki', 10, 'Giras como un tornado: levantas a los de alrededor 1 s (6 golpes de 20).', () => { zone('vortex', P.x, P.y, 140, 1.4, { follow: true, col: '#4ade80', pulse: 0.22, pd: 20, pfx: { stun: 0.4 } }); }],
    ult: ['Asura · Ichibugin', 'Te salen tres cabezas y seis brazos: 9 tajos en estrella a toda velocidad (70 cada uno) y un último que lo atraviesa todo (250).', () => {
      say('阿修羅', '#86efac', 28); aura(3, 'glow', '#166534');
      rep(9, 0.18, k => { cone(200, 1.2, 70, { kb: 10 }, P.angle + k * TAU / 9); slashes.push({ x: P.x, y: P.y, ang: P.angle + k * TAU / 9, arc: 1.2, range: 200, t: 0, life: 0.2, style: 'nv', look: 'cut', col: '#22c55e', flip: 1, follow: true }); });
      after(1.8, () => { dash(320, 250, { kb: 40 }, '#22c55e', 50); game.shake = 14; }); }],
    abEvo: ['Sanzen Sekai', 'El Oni Giri gira: deja un corte en espiral alrededor (60).', () => after(0.25, () => blast(P.x, P.y, 140, 60, null, '#4ade80'))],
    ultEvo: ['Rey del Infierno', 'Antes del Asura, la Enma suelta una onda negra hacia delante (180).', () => beam(P.angle, 600, 30, 180, { kb: 20 }, '#14532d', 0.5)],
    perks: [['zo1', 'Wado Ichimonji', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['zo2', 'Perdido', 'Moverte da +10 % de velocidad.', 1, () => { P.speed *= 1.1; }],
      ['zo3', 'Pesas de 1 tonelada', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['zo4', 'Kokuto Yoru', 'El tercer golpe del combo hace ×2,5.', 1, () => { P.wDmg *= 1.1; }]],
    leg: ['Haki del Rey', 'El tercer golpe aturde a todos los de alrededor 0,8 s.', () => { P.zoKing = true; }],
    anims: ['lunge', 'spin', 'power'] });

  // Sanji: patadas de fuego; la Diable Jambe calienta la pierna con las patadas
  def({ id: 'sanji', name: 'Sanji', role: 'dano', rare: 'epico', color: '#f5d76e', body: '#1f2937', hp: 125, speed: 262, melee: true, reach: 95, dmg: 15, rate: 3.2, weapon: 'Patadas',
    desc: 'Pasiva «Diable Jambe»: las patadas calientan la pierna. Al llegar a 100, la pierna arde 8 s: las patadas queman. Además, como buen cocinero, al matar a veces suelta comida que cura.',
    meter: { max: 100, c: '#f97316', name: 'Calor' },
    atk: { t: 'melee', c: '#fde68a', look: 'kick', arc: 1.3, combo: 4, on: (h) => { gain(h.length * 4); if (inF('jambe')) for (const e of h) status(e, { burn: 15, bt: 2 }); } },
    ab: ['Collier Shoot', 7, 'Una patada voladora al cuello: saltas al enemigo y lo mandas lejos (130).', () => { const e = near(P.x, P.y, 1, 320)[0]; if (!e) return; hop(e); hurt(e, 130, { kb: 80, stun: 0.5 }); say('Collier!', '#fde68a'); sfx('kick'); }],
    sec: ['Sky Walk', 9, 'Caminas por el aire: saltas a donde apuntas sin que te toquen y caes de una patada (90 alrededor).', () => { blink(320, '#fde68a'); guard(0.6); after(0.1, () => blast(P.x, P.y, 130, 90, { kb: 30 }, '#fde68a')); }],
    ult: ['Ifrit Jambe', 'La pierna arde en azul: 8 patadas giratorias de fuego (60 cada una) que queman (25/s).', () => {
      form('jambe', 8, { dmg: true, aura: ['flame', '#3b82f6'] }); say('Ifrit Jambe', '#60a5fa', 24);
      rep(8, 0.2, k => { cone(180, TAU, 60, { burn: 25, bt: 3, kb: 15 }); slashes.push({ x: P.x, y: P.y, ang: k * 0.8, arc: 2.5, range: 170, t: 0, life: 0.2, style: 'nv', look: 'fire', col: '#3b82f6', flip: 1, follow: true }); }); }],
    abEvo: ['Concassé', 'Tras el Collier, caes en picado sobre el mismo sitio (80 en área).', () => after(0.3, () => blast(P.x, P.y, 120, 80, { stun: 0.4 }, '#f97316'))],
    ultEvo: ['Raid Suit', 'El Germa te hace invisible 2 s al acabar.', () => after(1.7, () => { P.stealth = Math.max(P.stealth || 0, 2); })],
    perks: [['sj1', 'Cocinero del Baratie', 'Al matar, 20 % de dejar comida (cura 15).', 2, () => { P.foodChance = (P.foodChance || 0) + 0.2; }], ['sj2', 'Pierna negra', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }],
      ['sj3', '¡Nami-swan!', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['sj4', 'Fuego del infierno', 'El Calor sube el doble de rápido.', 1, () => { P.ktGain = 2; }]],
    leg: ['Germa 66', 'Con la pierna ardiendo eres un 25 % más resistente.', () => { P.sjGerma = true; }],
    tick() { if (!inF() && has(100)) { P.ktM = 0; form('jambe', 8, { dmg: true, aura: ['flame', '#f97316'] }); say('Diable Jambe', '#fb923c'); if (P.sjGerma) guard(1); } },
    onKill(e) { if (Math.random() < (P.foodChance || 0)) heal(15); },
    anims: ['lunge', 'vanish', 'spin'] });

  // Ace: Mera Mera; sus llamas dejan suelo ardiendo
  def({ id: 'ace', name: 'Ace', role: 'dano', rare: 'epico', color: '#f97316', body: '#1f2937', hp: 120, speed: 250, dmg: 13, rate: 3.2, weapon: 'Puños de fuego',
    desc: 'Pasiva «Logia de fuego»: tu cuerpo es fuego; las balas a veces te atraviesan (15 %). Tus disparos dejan llamas en el suelo.',
    atk: { t: 'shot', o: { f: 'fire', c: '#f97316', sp: 760, r: 7, fx: { burn: 8, bt: 2 } }, snd: 'flame' },
    ab: ['Hiken', 7, '¡Puño de fuego! Una columna de llamas enorme en línea (130 y quema).', () => { beam(P.angle, 520, 34, 130, { burn: 25, bt: 3, kb: 25 }, '#f97316', 0.55); say('¡Hiken!', '#fb923c'); sfx('flame'); }],
    sec: ['Hotarubi Hidaruma', 10, 'Sueltas luciérnagas de fuego que flotan entre los enemigos y estallan todas a la vez (12 × 35).', () => { for (let k = 0; k < 12; k++) { const a = k * TAU / 12, d = rand(80, 220); zone('mark', P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 50, 1.2, { boomAt: 1.1, boomR: 60, boomD: 35, boomFx: { burn: 10 }, col: '#fbbf24' }); } }],
    ult: ['Dai Enkai: Entei', 'Levantas un sol de fuego sobre tu cabeza y lo lanzas (260 en 260 de radio) y el suelo arde 5 s.', () => {
      say('大炎戒・炎帝', '#fb923c', 26); const p = aimAt(320); zone('field', P.x, P.y - 40, 70, 1.3, { follow: true, col: '#f97316', grow: 110 });
      after(1.3, () => { blast(p.x, p.y, 260, 260, { burn: 30, bt: 4, kb: 40 }, '#f97316'); zone('field', p.x, p.y, 200, 5, { dps: 30, col: '#ea580c' }); game.shake = 16; game.flash = 0.3; }); }],
    abEvo: ['Higan', 'El Hiken dispara además balas de fuego de los dedos (5 × 25).', () => fan(5, 0.5, { f: 'fire', d: 25, c: '#fdba74', r: 5, sp: 900 })],
    ultEvo: ['Hermanos', 'Luffy y Sabo te dan ánimo: +25 % de daño 8 s.', () => buff(8, true)],
    perks: [['ac1', 'Mera Mera no Mi', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ac2', 'Comandante de Barbablanca', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }],
      ['ac3', 'Narcolepsia', 'A veces te duermes… y te curas 8.', 1, () => { P.regen += 0.6; }], ['ac4', 'Hiken rápido', 'Hiken se recarga un 18 % antes.', 2, () => { P.abCdMult *= 0.82; }]],
    leg: ['Llama eterna', 'Las balas te atraviesan un 35 % de las veces.', () => { P.acLog = 0.35; }],
    onHurt(d) { if (Math.random() < (P.acLog || 0.15)) { heal(d); pop(P.x, P.y, '🔥', '#fb923c'); } },
    anims: ['punch', 'cast', 'power'] });

  // ================================================ Jujutsu Kaisen
  // Megumi: Diez Sombras; los shikigami que caen se pierden para siempre
  def({ id: 'megumi', name: 'Megumi', role: 'apoyo', rare: 'epico', color: '#6366f1', body: '#1e293b', hp: 115, speed: 245, dmg: 11, rate: 3, weapon: 'Diez Sombras',
    desc: 'Pasiva «Diez Sombras»: cada habilidad invoca un shikigami distinto con las manos (perros, Nue, sapo, Mahoraga). La C cambia el shikigami que saldrá.',
    bar: () => { const n = ['Perros divinos', 'Nue', 'Sapo', 'Elefante'][P.mgS || 0]; return [1, '#6366f1', n]; },
    atk: { t: 'shot', o: { f: 'blob', c: '#4338ca', c2: '#111', sp: 820, r: 6 }, snd: 'magic' },
    ab: ['Invocar shikigami', 7, 'Haces la señal con las manos e invocas: Perros divinos (2 lobos que muerden), Nue (pájaro de rayo), Sapo (atrapa con la lengua) o Elefante (diluvio).', () => {
      const s = P.mgS || 0;
      if (s === 0) { pet('dogw', 1, 10, { bite: 34, bfx: { slow: 0.5 } }); pet('dogb', 1, 10, { bite: 34, bfx: { slow: 0.5 } }); }
      else if (s === 1) { zone('pet', P.x, P.y, 14, 8, { art: 'bat', orbit: 3, od: 90, a: 0, shoot: 0.6, sd: 30, sf: 'bolt', col: '#93c5fd' }); }
      else if (s === 2) { for (const e of near(P.x, P.y, 3, 360)) { grab(e, 50, 1); hurt(e, 50); } pop(P.x, P.y, '🐸', '#22c55e', 20); }
      else { const p = aimAt(300); zone('storm', p.x, p.y, 160, 3, { dps: 35, slow: 0.6, col: '#38bdf8' }); }
      say(['Perros divinos', 'Nue', 'Sapo', 'Máximo elefante'][s], '#a5b4fc'); }],
    sec: ['Cambiar shikigami', 1, 'Pasas al siguiente shikigami (perros → Nue → sapo → elefante).', () => { P.mgS = ((P.mgS || 0) + 1) % 4; }],
    ult: ['Dominio: Jardín de Sombras Quimérico', 'Inundas el suelo de sombra 8 s: los enemigos se hunden (−50 % velocidad, 30/s) y salen sombras que muerden (todos los shikigami a la vez).', () => {
      say('Jardín de Sombras', '#a5b4fc', 24); zone('field', P.x, P.y, 300, 8, { dps: 30, slow: 0.5, col: '#1e1b4b' });
      pet('dogw', 1, 8, { bite: 30 }); pet('dogb', 1, 8, { bite: 30 }); pet('shadow', 3, 8, { bite: 25, seek: 300 }); }],
    abEvo: ['Bestia agujero', 'Cada invocación deja también una sombra que muerde 6 s.', () => pet('shadow', 1, 6, { bite: 22 })],
    ultEvo: ['Mahoraga', 'Al acabar el dominio aparece el General Divino Mahoraga y da un tajo gigante (320).', () => after(8, () => { cone(300, 1.6, 320, { kb: 50 }); say('¡Mahoraga!', '#fde68a', 24); game.shake = 14; })],
    perks: [['mg1', 'Clan Zenin', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mg2', 'Señas rápidas', 'Invocar se recarga un 18 % antes.', 2, () => { P.abCdMult *= 0.82; }],
      ['mg3', 'Escuela técnica', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['mg4', 'Sombras largas', 'Los shikigami duran más (el dominio también).', 1, () => { P.wDmg *= 1.08; }]],
    leg: ['Mahoraga se adapta', 'Recibir daño del mismo tipo seguido te hace inmune poco a poco: −30 % de daño recibido.', () => { P.armor += 0.3; }],
    anims: ['call', null, 'power'] });

  // Nobara: Resonancia — los clavos clavados se activan con un martillazo a la muñeca de paja
  def({ id: 'nobara', name: 'Nobara', role: 'dano', rare: 'epico', color: '#c2703d', body: '#1e293b', hp: 115, speed: 250, dmg: 13, rate: 2.8, weapon: 'Martillo y clavos',
    desc: 'Pasiva «Clavos»: cada clavo se queda clavado en el enemigo (hasta 5). La habilidad Resonancia los martillea todos a la vez: 40 por clavo.',
    atk: { t: 'shot', o: { f: 'kunai', c: '#d1d5db', sp: 980, r: 5, z: (b, e) => mark(e, 1, 5) }, n: 2, cone: 0.14, snd: 'knife' },
    ab: ['Resonancia', 6, 'Martilleas un clavo en la muñeca de paja: todos los enemigos con clavos reciben 40 por clavo y se aturden.', () => {
      let n = 0; for (const e of foes(P.x, P.y, 900)) { const m = unmark(e); if (m) { n++; hurt(e, 40 * m, { stun: 0.3 + m * 0.1 }); pop(e.x, e.y, '共鳴', '#c2703d'); if (P.evoAb) for (const f of foes(e.x, e.y, 90)) if (f !== e) hurt(f, 30); } }
      say(n ? '¡Resonancia!' : 'Sin clavos', '#fca5a5'); sfx('pan'); }],
    sec: ['Horquilla', 9, 'Lanzas un puñado de clavos que flotan y estallan donde apuntas (6 × 30) y clavan 1 clavo a cada uno.', () => { const p = aimAt(300); for (let k = 0; k < 6; k++) zone('mark', p.x + Math.cos(k) * 50, p.y + Math.sin(k) * 50, 40, 0.7, { boomAt: 0.6, boomR: 60, boomD: 30, col: '#c2703d', onBoom: z => { for (const e of foes(z.x, z.y, 60)) mark(e, 1, 5); } }); }],
    ult: ['Destello oscuro', 'El martillo choca con un destello negro (黒閃): un golpe de 250 al más fuerte que hace estallar sus clavos ×2.', () => {
      const e = strong(P.x, P.y, 1, 500)[0]; if (!e) return; hop(e); const m = unmark(e);
      hurt(e, 250 + m * 80, { kb: 60, stun: 1 }); pop(e.x, e.y, '黒閃', '#ef4444', 26); blast(e.x, e.y, 160, 80, null, '#111827'); game.shake = 14; game.flash = 0.2; }],
    abEvo: ['Clavos de sangre', 'La Resonancia salta a los de al lado de cada enemigo con clavos (30).'],
    ultEvo: ['Chica de campo', 'El Destello oscuro clava 3 clavos a los de alrededor.', () => { for (const e of foes(P.x, P.y, 200)) mark(e, 3, 5); }],
    perks: [['nb1', 'Muñeca de paja', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['nb2', 'Más clavos', 'Lanzas un clavo más.', 1, () => { P.extraProj += 1; }],
      ['nb3', 'Ida a Tokio', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['nb4', 'Martillazo', 'Resonancia se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Resonancia a ciegas', 'Cada clavo hace 60 en vez de 40.', () => { P.wDmg *= 1.25; }],
    anims: ['slam', 'throw', 'punch'] });

  // Yuta: Rika y el habla maldita copiada de Inumaki
  def({ id: 'yuta', name: 'Yuta', role: 'dano', rare: 'legendario', color: '#e2e8f0', body: '#f1f5f9', hp: 130, speed: 250, melee: true, reach: 100, dmg: 16, rate: 2.8, weapon: 'Katana',
    desc: 'Pasiva «Rika»: Rika te protege: cuando te hacen daño, la barra de Rika sube; llena, Rika aparece sola 6 s a pelear contigo.',
    meter: { max: 100, c: '#f472b6', name: 'Rika' },
    atk: { t: 'melee', c: '#e9d5ff', look: 'dark', arc: 1.5, combo: 3 },
    ab: ['Habla maldita', 8, 'Copias la técnica de Inumaki: «¡No te muevas!» Paraliza a todos los de delante 1,5 s (60).', () => { cone(300, 1.4, 60, { stun: 1.5 }); say('「動くな」', '#e9d5ff', 22); sfx('howl'); }],
    sec: ['Energía maldita inversa', 14, 'Te curas 50 y curas 25 a los aliados cercanos.', () => { heal(50); cure(25, 220); aura(1.2, 'glow', '#86efac'); }],
    ult: ['¡Rika!', 'Manifiestas a la Reina de las Maldiciones 10 s: Rika te sigue, araña a todo (40 cada golpe) y acaba con un rayo de amor puro (400 en línea).', () => {
      say('¡Rika!', '#f472b6', 26); P.ktM = 0; pet('rika', 1, 10, { bite: 40, bev: 0.35, bn: 3, r: 26, seek: 300 });
      after(9.5, () => { beam(P.angle, 900, 30, 400, { kb: 40 }, '#f9a8d4', 0.8); say('Rayo de amor puro', '#f9a8d4', 20); game.shake = 14; }); }],
    abEvo: ['¡Muere!', 'El habla maldita también hace 60 a los paralizados al acabar.', () => after(1.5, () => cone(300, 1.4, 60, null))],
    ultEvo: ['Dominio: Amor verdadero mutuo', 'Durante Rika, tus golpes copian técnicas al azar (+30 % de daño).', () => buff(10, true)],
    perks: [['yu1', 'Grado especial', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['yu2', 'Katana de Rika', '+12 % de alcance.', 2, () => { P.reachMult *= 1.12; }],
      ['yu3', 'Anillo', 'Rika se llena un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }], ['yu4', 'Inmenso chakra', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Copia infinita', 'Al llenarse Rika, también sueltas un habla maldita gratis.', () => { P.yuCopy = true; }],
    onHurt(d) { gain(d * 0.8); },
    tick() { if (has(100)) { P.ktM = 0; pet('rika', 1, 6, { bite: 35, bev: 0.4, bn: 2, r: 24 }); say('Rika', '#f472b6'); if (P.yuCopy) cone(300, 1.4, 60, { stun: 1.5 }); } },
    anims: ['call', 'cast', 'power'] });

  // Toji: sin energía maldita — los enemigos no le ven venir
  def({ id: 'toji', name: 'Toji', role: 'dano', rare: 'legendario', color: '#94a3b8', body: '#111827', hp: 140, speed: 270, melee: true, reach: 140, dmg: 17, rate: 2.7, weapon: 'Lanza Invertida del Cielo',
    desc: 'Pasiva «Restricción celestial»: sin energía maldita, eres invisible para los mobs al no atacar 2 s. El primer golpe al salir del sigilo hace el triple.',
    atk: { t: 'melee', c: '#cbd5e1', look: 'cut', arc: 1.1, reach: 140, combo: 3, on: (h) => { if (P._tjAmb && h.length) { P._tjAmb = 0; for (const e of h) hurt(e, P.c.dmg * 2, { kb: 30 }); pop(P.x, P.y, '¡Emboscada!', '#cbd5e1'); } P._tjIdle = 0; } },
    ab: ['Lanza Invertida del Cielo', 7, 'Lanzas la lanza con la cadena: atraviesa todo (120), anula los escudos y vuelve.', () => { shot(P.angle, { f: 'kunai', d: 120, c: '#cbd5e1', r: 8, sp: 900, pierce: 99, life: 0.9, boomer: true, sz: 1.6 }); sfx('throw'); }],
    sec: ['Arsenal del gusano', 10, 'Sacas armas del gusano maldito: Nube Jugadora (3 golpes de 70 alrededor).', () => { rep(3, 0.18, () => { cone(170, TAU, 70, { kb: 25 }); }); pop(P.x, P.y, '游雲', '#94a3b8'); }],
    ult: ['Asesino de hechiceros', 'Desapareces y golpeas a los 6 más fuertes uno tras otro (150 cada uno, ignora escudos).', () => {
      P.stealth = Math.max(P.stealth || 0, 1.5); const L = strong(P.x, P.y, 6, 700); say('…', '#94a3b8');
      L.forEach((e, i) => after(i * 0.16, () => { if (e.dead) return; hop(e); hurt(e, 150, { kb: 30, stun: 0.5 }); slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.4, range: 120, t: 0, life: 0.2, style: 'nv', look: 'cut', col: '#cbd5e1', flip: i % 2 ? 1 : -1, follow: true }); })); }],
    abEvo: ['Espada Rompedora', 'La lanza deja a los que atraviesa sin defensa: reciben un 25 % más 4 s.', () => { for (const e of foes(P.x + Math.cos(P.angle) * 300, P.y + Math.sin(P.angle) * 300, 300)) e.nvWeak = game.t + 4; }],
    ultEvo: ['Pistola', 'Tras el último golpe, disparas a los que quedan (6 × 40).', () => after(1, () => { for (const e of near(P.x, P.y, 6, 500)) shot(angTo(e), { f: 'bullet', d: 40, c: '#fff', sp: 1400 }); })],
    perks: [['tj1', 'Fuerza bruta', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tj2', 'Cuerpo perfecto', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['tj3', 'Apostador', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }], ['tj4', 'Gusano maldito', 'El arsenal se recarga un 20 % antes.', 1, () => { P.cdMult *= 0.85; }]],
    leg: ['Fushiguro', 'El sigilo llega en 1 s y la emboscada hace ×4.', () => { P.tjFast = true; }],
    tick(dt) { P._tjIdle = (P._tjIdle || 0) + dt; if (P._tjIdle > (P.tjFast ? 1 : 2) && !P._tjAmb) { P._tjAmb = 1; P.stealth = Math.max(P.stealth || 0, 0.3); } if (P._tjAmb) P.stealth = Math.max(P.stealth || 0, 0.2); },
    anims: ['throw', 'spin', 'lunge'] });

  // Maki: sin energía maldita también, pero con armas malditas: cambia de arma
  def({ id: 'maki', name: 'Maki', role: 'tanque', rare: 'epico', color: '#16a34a', body: '#1e293b', hp: 150, speed: 252, melee: true, reach: 150, dmg: 16, rate: 2.6, weapon: 'Naginata',
    desc: 'Pasiva «Gafas malditas»: cambia entre la naginata (alcance, barre) y la espada Dragón Hueso (acumula el daño recibido y lo suelta en el siguiente golpe).',
    bar: () => [P.mkW ? Math.min(1, (P.mkAcc || 0) / 150) : 1, P.mkW ? '#f87171' : '#16a34a', P.mkW ? 'Dragón Hueso ' + Math.round(P.mkAcc || 0) : 'Naginata'],
    atk: () => P.mkW ? MK2() : MK1(),
    ab: ['Barrido de naginata', 6, 'Giras la naginata a tu alrededor (90) y empujas a todos.', () => { cone(170, TAU, 90, { kb: 50 }); slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU, range: 160, t: 0, life: 0.3, style: 'nv', look: 'heavy', col: '#16a34a', flip: 1, follow: true }); sfx('spin'); }],
    sec: ['Cambiar de arma', 2, 'Cambias entre naginata y Dragón Hueso.', () => { P.mkW = !P.mkW; pop(P.x, P.y, P.mkW ? 'Dragón Hueso' : 'Naginata', '#86efac'); }],
    ult: ['Restricción celestial completa', 'Como contra el clan Zenin: 10 s en los que eres mucho más rápida y fuerte, y cada golpe salta a otro enemigo cercano.', () => {
      form('zenin', 10, { dmg: true, spd: true, rate: true, aura: ['glow', '#16a34a'] }); say('Clan Zenin… se acabó', '#86efac', 20); }],
    abEvo: ['Lanza recta', 'El barrido lanza la naginata hacia delante y vuelve (70).', () => shot(P.angle, { f: 'kunai', d: 70, c: '#16a34a', r: 7, sp: 800, pierce: 99, boomer: true, life: 0.8 })],
    ultEvo: ['Mano de Toji', 'Durante la restricción, al matar te curas 8.', () => { P.mkHeal = 10; }],
    perks: [['mk1', 'Gafas malditas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mk2', 'Entrenamiento', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }],
      ['mk3', 'Panda', 'El barrido se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['mk4', 'Dragón Hueso', 'El Dragón Hueso acumula el doble.', 1, () => { P.mkDb = 2; }]],
    leg: ['Restricción total', 'La restricción dura 16 s.', () => { P.ktFormMul = 1.6; }],
    onHurt(d) { if (P.mkW) P.mkAcc = Math.min(300, (P.mkAcc || 0) + d * (P.mkDb || 1)); },
    onKill() { if (inF('zenin') && P.mkHeal) heal(8); },
    tick() { if (inF('zenin') && !P._mkJ) P._mkJ = 1; if (!inF()) P._mkJ = 0; },
    anims: ['spin', null, 'power'] });
  const MK1 = B({ t: 'melee', c: '#22c55e', look: 'cut', arc: 1.2, reach: 150, combo: 3, on: h => { if (inF('zenin') && h[0]) { const n = near(h[0].x, h[0].y, 2, 200)[1]; if (n) hurt(n, P.c.dmg); } } });
  const MK2 = B({ t: 'melee', c: '#f87171', look: 'heavy', arc: 1.4, reach: 100, combo: 2, on: h => { if (h.length && P.mkAcc > 0) { for (const e of h) hurt(e, P.mkAcc, { kb: 40 }); pop(P.x, P.y, '-' + Math.round(P.mkAcc), '#f87171'); P.mkAcc = 0; } } });

  // ================================================ Kimetsu no Yaiba
  // Zenitsu: duerme para pelear. Si no se mueve, carga el Hekireki Issen
  def({ id: 'zenitsu', name: 'Zenitsu', role: 'dano', rare: 'legendario', color: '#fde047', body: '#1f2937', hp: 110, speed: 275, melee: true, reach: 105, dmg: 18, rate: 2.2, weapon: 'Katana del trueno',
    desc: 'Pasiva «Dormido»: si te quedas quieto 1 s te duermes y cargas el Trueno (hasta 3 cargas). El Hekireki Issen gasta las cargas: más pasos y más daño.',
    meter: { max: 3, c: '#fde047', name: 'Truenos' },
    atk: { t: 'melee', c: '#fde047', look: 'elec', arc: 1.2, combo: 3 },
    ab: ['Hekireki Issen', 5, 'Primera forma, Relámpago: un paso de rayo que atraviesa en línea (120). Con cargas, das más pasos seguidos (Seis veces, Ocho veces).', () => {
      const n = 1 + Math.floor(P.ktM || 0); P.ktM = 0; say(n > 1 ? `霹靂一閃・${n}連` : '霹靂一閃', '#fde047', 22);
      rep(n, 0.12, k => { const e = near(P.x, P.y, 1, 400)[0]; if (e && k) P.angle = angTo(e); dash(260, 120, { stun: 0.4 }, '#fde047', 30); if (P.evoAb) blast(P.x, P.y, 70, 50, { stun: 0.3 }, '#fde047'); }); sfx('zap'); }],
    sec: ['¡Tengo miedo!', 10, 'Gritas y huyes corriendo: +60 % de velocidad 3 s y te esquivan (2 s sin daño).', () => { buff(3, false, true); guard(2); say('¡¡NO QUIERO MORIR!!', '#fde047'); }],
    ult: ['Llama del dios del trueno', 'La séptima forma, inventada por ti: un único paso dorado tan rápido que se hace dragón (380 en línea, 70 de ancho).', () => {
      say('火雷神', '#fbbf24', 28); zone('beam', P.x, P.y, 40, 0.6, { a: P.angle, len: 720, col: '#fbbf24' });
      after(0.35, () => { dash(720, 380, { kb: 40, stun: 1 }, '#fbbf24', 70); game.shake = 18; game.flash = 0.4; sfx('beam'); }); }],
    abEvo: ['Divino', 'Cada paso del Hekireki deja un rayo que cae (50).'],
    ultEvo: ['Abuelo', 'Tras la séptima forma, cargas 3 truenos.', () => after(0.6, () => { P.ktM = 3; })],
    perks: [['zn1', 'Respiración del trueno', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['zn2', 'Siesta', 'Te duermes en 0,5 s.', 1, () => { P.znFast = true; }],
      ['zn3', 'Oído fino', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['zn4', 'Nezuko-chan', 'Hekireki se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Ocho veces', 'Puedes guardar 7 truenos.', () => { P.ktMax = 7; P.znBig = true; }],
    tick(dt) { if (P.znBig) P.ktMax = 7; if (!P.moving && !(P.fireCd > 0)) { P._znS = (P._znS || 0) + dt; if (P._znS > (P.znFast ? 0.5 : 1)) { P._znS = 0; if ((P.ktM || 0) < (P.znBig ? 7 : 3)) { P.ktM = (P.ktM || 0) + 1; pop(P.x, P.y, 'Zzz ⚡', '#fde047'); } } } else P._znS = 0; },
    anims: ['lunge', 'vanish', 'charge'] });

  // Rengoku: «¡Enciende tu corazón!» — cuanta menos vida, más fuerte
  def({ id: 'rengoku', name: 'Rengoku', role: 'tanque', rare: 'legendario', color: '#ef4444', body: '#f8fafc', hp: 160, speed: 245, melee: true, reach: 110, dmg: 18, rate: 2.4, weapon: 'Katana de llama',
    desc: 'Pasiva «¡Enciende tu corazón!»: cuanta menos vida te queda, más fuerte pegas (hasta +60 %). Cada tajo deja llamas.',
    atk: { t: 'melee', c: '#f97316', look: 'fire', arc: 1.6, combo: 3, fx: { burn: 10, bt: 2 } },
    ab: ['Primera forma: Sol naciente', 7, 'Un tajo de fuego hacia delante que te lleva con él (120 y quema).', () => { dash(220, 120, { burn: 20, bt: 3 }, '#f97316', 40); say('壱ノ型・不知火', '#fb923c'); sfx('flame'); }],
    sec: ['Cuarta forma: Ola de llamas', 10, 'Tres olas de fuego en abanico (3 × 70).', () => { for (const da of [-0.5, 0, 0.5]) beam(P.angle + da, 320, 22, 70, { burn: 15 }, '#fb923c', 0.4); }],
    ult: ['Novena forma: Purgatorio', 'Tu golpe más fuerte: un tigre de fuego que arrasa en línea (320) y deja el suelo ardiendo.', () => {
      say('玖ノ型・煉獄', '#ef4444', 28); zone('beam', P.x, P.y, 50, 0.7, { a: P.angle, len: 560, col: '#ef4444' });
      after(0.4, () => { dash(480, 320, { burn: 40, bt: 4, kb: 60 }, '#ef4444', 80); zone('trail', P.x, P.y, 60, 3, { a: P.angle + Math.PI, len: 480, col: '#f97316', dps: 30 }); game.shake = 18; }); }],
    abEvo: ['Quinta forma: Tigre de llamas', 'Tras el tajo, un tigre de fuego sale hacia delante (90).', () => after(0.25, () => shot(P.angle, { f: 'fire', d: 90, c: '#ef4444', r: 14, sp: 600, pierce: 8 }))],
    ultEvo: ['Corazón ardiente', 'Al lanzar el Purgatorio te curas 30 % de la vida.', () => heal(P.maxHp * 0.3)],
    perks: [['rg1', 'Pilar de la llama', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rg2', 'Bento', 'Regeneras 1 de vida por segundo.', 2, () => { P.regen += 1; }],
      ['rg3', 'Tsuguko', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['rg4', 'No dejaré que nadie muera', 'Curas 10 a los aliados cerca al usar habilidades.', 1, () => { P.rgCure = true; }]],
    leg: ['Último combate', 'Una vez por partida, al morir te quedas a 1 de vida y ganas 5 s de furia.', () => { P.ktLife = 1; }],
    tick() { const m = 1 + 0.6 * (1 - hpf()); P.wDmg *= m / (P._rgM || 1); P._rgM = m; },
    onRevive() { buff(5, true, true, true); aura(5, 'flame', '#ef4444'); say('¡ENCIENDE TU CORAZÓN!', '#ef4444', 24); },
    anims: ['lunge', 'cast', 'charge'] });

  // Inosuke: Respiración de la bestia, dos espadas dentadas
  def({ id: 'inosuke', name: 'Inosuke', role: 'dano', rare: 'epico', color: '#64748b', body: '#1e3a8a', hp: 135, speed: 268, melee: true, reach: 92, dmg: 15, rate: 3.4, weapon: 'Dos espadas dentadas',
    desc: 'Pasiva «¡Cabeza de cerdo!»: sus espadas dentadas desgarran: cada golpe al mismo enemigo hace un 10 % más (hasta +50 %). Sentir el aire: nota a los enemigos invisibles.',
    atk: { t: 'melee', c: '#94a3b8', look: 'cut', arc: 1.8, combo: 4, on: h => { for (const e of h) { const m = mark(e, 1, 5); if (m > 1) hurt(e, P.c.dmg * 0.1 * m); } } },
    ab: ['Segundo colmillo: Rasgar', 6, 'Cruzas las dos espadas y desgarras delante (2 × 70).', () => { rep(2, 0.12, () => cone(140, 1.2, 70, { kb: 15 })); say('弐ノ牙・切り裂き', '#cbd5e1'); sfx('claw'); }],
    sec: ['Pelaje espacial', 10, 'Sientes el aire: marcas a todos los enemigos cercanos con 3 desgarros y ganas velocidad 3 s.', () => { for (const e of foes(P.x, P.y, 400)) mark(e, 3, 5); buff(3, false, true); }],
    ult: ['Décimo colmillo: Colmillos giratorios', 'Giras como una peonza con las dos espadas 4 s (120/s) y te mueves más rápido.', () => {
      say('拾ノ牙・円転旋牙', '#cbd5e1', 24); zone('vortex', P.x, P.y, 120, 4, { follow: true, dps: 120, col: '#94a3b8' }); buff(4, false, true); }],
    abEvo: ['Cuarto colmillo: Cortes finos', 'El rasgado lanza 4 cuchillas pequeñas (25).', () => fan(4, 0.7, { f: 'blade', d: 25, c: '#94a3b8', r: 6, sp: 700 })],
    ultEvo: ['Rey de la montaña', 'Al acabar, gruñes y aturdes a todos los cercanos 1 s.', () => after(4, () => { for (const e of foes(P.x, P.y, 220)) stun(e, 1); say('¡ME HE HECHO MÁS FUERTE!', '#cbd5e1'); })],
    perks: [['in1', 'Criado por jabalíes', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['in2', 'Flexible', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['in3', 'Espadas mellladas', 'Los desgarros llegan a +80 %.', 1, () => { P.wDmg *= 1.1; }], ['in4', 'Tenpura', 'Regeneras 1 de vida por segundo.', 2, () => { P.regen += 1; }]],
    leg: ['Bestia', '+15 % de cadencia y de daño.', () => { P.rateMult *= 1.15; P.wDmg *= 1.15; }],
    anims: ['claw', 'howl', 'spin'] });

  // Nezuko: demonio que protege; su sangre arde
  def({ id: 'nezuko', name: 'Nezuko', role: 'apoyo', rare: 'epico', color: '#f9a8d4', body: '#7c2d12', hp: 140, speed: 260, melee: true, reach: 85, dmg: 15, rate: 3, weapon: 'Patadas',
    desc: 'Pasiva «Sangre de demonio»: regeneras muy rápido. Las patadas a los enemigos que tienen tu sangre los hacen arder.',
    atk: { t: 'melee', c: '#f9a8d4', look: 'kick', arc: 1.4, combo: 3, on: h => { for (const e of h) if (marks(e)) status(e, { burn: 15, bt: 2, bc: '#f472b6' }); } },
    ab: ['Arte de sangre: Explosión', 8, 'Te cortas y tu sangre estalla en llamas rosas alrededor (110) y se pega a los enemigos.', () => { const h = blast(P.x, P.y, 160, 110, { burn: 20, bt: 3, bc: '#f472b6' }, '#f472b6'); for (const e of h) mark(e, 3, 3); say('爆血', '#f472b6'); }],
    sec: ['Encogerse', 9, 'Te haces pequeña como en la caja de Tanjiro: 2 s sin que te toquen y curas 30.', () => { guard(2); heal(30); }],
    ult: ['Despertar del demonio', '8 s de forma despierta (cuernos, enredaderas rosas): las patadas hacen el doble, la sangre cura 10 a los aliados por golpe y al acabar estalla una gran flor de sangre (250).', () => {
      form('despierta', 8, { dmg: true, rate: true, aura: ['flame', '#f472b6'] }); say('¡Nezuko!', '#f472b6', 24);
      after(8, () => { blast(P.x, P.y, 260, 250, { burn: 30, bc: '#f472b6' }, '#f472b6'); cure(40, 300); }); }],
    abEvo: ['Sangre que cura', 'La explosión cura 20 a los aliados cercanos.', () => cure(20, 200)],
    ultEvo: ['Resistente al sol', 'Durante el despertar, regeneras 6 por segundo.', () => { P.nzSun = 8; }],
    perks: [['nz1', 'Bambú', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }], ['nz2', 'Regeneración', 'Regeneras 1,5 por segundo.', 2, () => { P.regen += 1.5; }],
      ['nz3', 'Patada demoníaca', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['nz4', 'Hermana mayor', 'La explosión se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Conquistadora del sol', 'Ya no te afecta nada: −25 % de daño recibido.', () => { P.armor += 0.25; }],
    tick(dt) { if (P.nzSun > 0) { P.nzSun -= dt; heal(6 * dt); } },
    anims: ['cast', 'vanish', 'power'] });

  // ================================================ My Hero Academia
  // Todoroki: mitad fría, mitad caliente. Cambiar de lado cambia el disparo
  def({ id: 'todoroki', name: 'Todoroki', role: 'dano', rare: 'epico', color: '#dc2626', body: '#1e3a8a', hp: 125, speed: 245, dmg: 13, rate: 3, weapon: 'Hielo y fuego',
    desc: 'Pasiva «Mitad y mitad»: disparas hielo (frena) con la derecha y fuego (quema) con la izquierda, alternando. Usar mucho un lado te enfría o calienta: la barra de Temperatura.',
    meter: { max: 100, c: '#60a5fa', name: 'Temperatura' },
    bar: () => { const v = P.tdT || 0; return [Math.abs(v) / 100, v < 0 ? '#60a5fa' : '#f97316', v < 0 ? 'Frío ' + Math.round(-v) : 'Calor ' + Math.round(v)]; },
    atk: () => { P.tdS = !P.tdS; P.tdT = clamp((P.tdT || 0) + (P.tdS ? 6 : -6), -100, 100); return P.tdS ? TD_F() : TD_I(); },
    ab: ['Glaciar', 8, 'Levantas un muro de hielo enorme hacia delante que congela a todos los que pilla (90, 1,5 s).', () => { lineHit(P.x, P.y, P.angle, 380, 60, 90, { freeze: 1.5 }); zone('trail', P.x, P.y, 50, 2, { a: P.angle, len: 380, col: '#93c5fd' }); sfx('frost'); P.tdT = (P.tdT || 0) - 20; }],
    sec: ['Llama de Flashfire', 10, 'Cono de fuego de tu padre (110, quema).', () => { cone(260, 0.9, 110, { burn: 25, bt: 3 }); sfx('flame'); P.tdT = (P.tdT || 0) + 20; }],
    ult: ['Fuego y hielo', 'Juntas las dos mitades: congelas todo lo de delante y lo haces estallar con fuego 1,2 s después (240 y quema). Si tu Temperatura estaba al límite, +50 %.', () => {
      const m = Math.abs(P.tdT || 0) >= 80 ? 1.5 : 1; P.tdT = 0; say('Mitad y mitad', '#fca5a5', 22);
      const h = cone(360, 1.2, 40, { freeze: 2 }); after(1.2, () => { for (const e of h) hurt(e, 240 * m, { burn: 30, bt: 3, kb: 40 }); blast(P.x + Math.cos(P.angle) * 200, P.y + Math.sin(P.angle) * 200, 200, 0, null, '#f97316', true); game.shake = 14; }); }],
    abEvo: ['Puente de hielo', 'El glaciar deja el suelo helado 4 s (frena mucho).', () => zone('field', P.x + Math.cos(P.angle) * 200, P.y + Math.sin(P.angle) * 200, 150, 4, { slow: 0.7, col: '#bfdbfe' })],
    ultEvo: ['Flashfire Fist', 'Además, un puñetazo de fuego blanco cae sobre el más fuerte (220).', () => { const e = strong(P.x, P.y, 1, 500)[0]; if (e) after(1.3, () => hurt(e, 220, { kb: 50 })); }],
    perks: [['td1', 'Hijo de Endeavor', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['td2', 'Equilibrio', 'Al cambiar de lado, el siguiente disparo hace +30 %.', 1, () => { P.wDmg *= 1.08; }],
      ['td3', 'Clase 1-A', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['td4', 'Hielo rápido', 'Glaciar se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Llama fénix', 'Las balas de fuego estallan (40 en área) y las de hielo congelan 0,4 s.', () => { P.tdPh = true; }],
    anims: ['plant', 'cast', 'power'] });
  const TD_I = B({ t: 'shot', o: { f: 'ice', c: '#93c5fd', sp: 850, r: 7, fx: { slow: 0.5 }, z: (b, e) => { if (P.tdPh) stun(e, 0.4); } }, snd: 'frost' });
  const TD_F = B({ t: 'shot', o: { f: 'fire', c: '#f97316', sp: 800, r: 7, fx: { burn: 10, bt: 2 }, z: (b, e) => { if (P.tdPh) blast(e.x, e.y, 70, 40, null, '#f97316', true); } }, snd: 'flame' });

  // All Might: el One For All a tope… pero se le acaba el tiempo
  def({ id: 'allmight', name: 'All Might', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#1d4ed8', hp: 190, speed: 240, melee: true, reach: 95, dmg: 22, rate: 2.2, weapon: 'Puños',
    desc: 'Pasiva «Símbolo de la paz»: tu barra de Poder baja sola. Mientras tengas poder, eres enorme y fuerte; si se vacía, te desinflas (−30 % de daño) hasta recuperarlo pegando.',
    meter: { max: 100, c: '#facc15', name: 'Poder', regen: -1.5 },
    atk: { t: 'melee', c: '#facc15', look: 'punch', arc: 1.2, combo: 3, on: h => gain(h.length * 4) },
    ab: ['Texas Smash', 6, 'Un puñetazo que suelta una ráfaga de aire en línea (130).', () => { beam(P.angle, 420, 40, 130, { kb: 60 }, '#fde68a', 0.4); say('TEXAS SMASH!', '#facc15'); sfx('punch'); }],
    sec: ['¡Ya estoy aquí!', 12, 'Llegas de un salto donde apuntas riéndote (100 alrededor) y curas 25 a los aliados.', () => { blink(360, '#facc15'); after(0.1, () => { blast(P.x, P.y, 160, 100, { kb: 40 }, '#facc15'); cure(25, 220); say('¡YA ESTOY AQUÍ!', '#facc15', 20); }); }],
    ult: ['United States of Smash', 'Gastas todo el One For All en un puñetazo que levanta un tornado (450 en 280 de radio, empuja mucho). Más fuerte con más Poder.', () => {
      const m = 0.6 + (P.ktM || 0) / 250; P.ktM = 0; say('UNITED STATES OF SMASH!', '#facc15', 24); zone('field', P.x, P.y, 50, 0.8, { follow: true, col: '#facc15', grow: 120 });
      after(0.8, () => { blast(P.x + Math.cos(P.angle) * 120, P.y + Math.sin(P.angle) * 120, 280, 450 * m, { kb: 120, stun: 1 }, '#fde68a'); game.shake = 22; game.flash = 0.4; }); }],
    abEvo: ['Detroit Smash', 'Tras el Texas, un segundo puñetazo explota delante (100).', () => after(0.2, () => blast(P.x + Math.cos(P.angle) * 90, P.y + Math.sin(P.angle) * 90, 110, 100, { kb: 40 }, '#facc15'))],
    ultEvo: ['Plus Ultra', 'Tras el puñetazo recuperas todo el Poder.', () => after(1, () => { P.ktM = 100; })],
    perks: [['am1', 'One For All', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['am2', 'Sonrisa', 'El Poder baja la mitad de rápido.', 1, () => { P.amSlow = true; }],
      ['am3', 'Músculos', '+35 de vida máxima.', 2, () => { P.maxHp += 35; P.hp += 35; }], ['am4', 'Nana', 'Texas Smash se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Edad de oro', 'El Poder no baja.', () => { P.amGold = true; }],
    tick(dt) { if (!P._amI) { P._amI = 1; P.ktM = 100; } if (P.amGold) gain(1.5 * dt); else if (P.amSlow) gain(0.75 * dt); const weak = (P.ktM || 0) <= 0; if (weak !== !!P._amW) { P.wDmg *= weak ? 0.7 : 1 / 0.7; P._amW = weak; if (weak) pop(P.x, P.y, '*cof*', '#94a3b8'); } },
    anims: ['punch', 'vanish', 'charge'] });

  // ================================================ Bleach
  def({ id: 'ichigo', name: 'Ichigo', role: 'dano', rare: 'legendario', color: '#fb923c', body: '#111827', hp: 140, speed: 250, melee: true, reach: 115, dmg: 20, rate: 2.1, weapon: 'Zangetsu',
    desc: 'Pasiva «Hollow interior»: la barra del Hollow se llena al pegar. Llena, te pones la máscara 8 s: más daño y los Getsuga salen negros y rojos.',
    meter: { max: 100, c: '#ef4444', name: 'Hollow' },
    atk: { t: 'melee', c: '#fb923c', look: 'heavy', arc: 1.6, combo: 3, on: h => gain(h.length * 3) },
    ab: ['Getsuga Tenshō', 6, 'La media luna de energía azul de Zangetsu: atraviesa en línea (130). Con la máscara, negra y roja (×1,5).', () => {
      const m = P.nvHollow > 0; shot(P.angle, { f: 'blade', d: 130 * (m ? 1.5 : 1), c: m ? '#111827' : '#60a5fa', c2: m ? '#ef4444' : '#fff', r: 16, sp: 760, pierce: 99, life: 0.8 }); say('月牙天衝', m ? '#ef4444' : '#93c5fd'); sfx('saber'); }],
    sec: ['Bankai: Tensa Zangetsu', 14, 'Te pones el abrigo negro 8 s: mucho más rápido y con más cadencia.', () => { form('bankai', 8, { spd: true, rate: true, aura: ['spark', '#111827'] }); say('卍解', '#fb923c', 24); }],
    ult: ['Mugetsu', 'La Última Getsuga: el pelo se te alarga, te vuelves negro y sueltas una ola de oscuridad que cubre todo delante (400) y te deja sin poderes 3 s.', () => {
      say('無月', '#111827', 30); zone('field', P.x, P.y, 60, 1, { follow: true, col: '#111827', grow: 100 });
      after(1, () => { cone(700, 1.4, 400, { kb: 60, stun: 1 }); zone('beam', P.x, P.y, 160, 1.2, { a: P.angle, len: 700, col: '#111827' }); game.shake = 22; game.flash = 0.5; P.ichSpent = 3; }); }],
    abEvo: ['Getsuga Jūjishō', 'El Getsuga sale en cruz (dos medias lunas).', () => shot(P.angle, { f: 'blade', d: 80, c: '#60a5fa', r: 16, sp: 760, pierce: 99, life: 0.8, spin: 1.57 })],
    ultEvo: ['Fullbring', 'Tras el Mugetsu recuperas los poderes al momento y llenas el Hollow.', () => after(1.1, () => { P.ichSpent = 0; P.ktM = 100; })],
    perks: [['ic1', 'Shinigami sustituto', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ic2', 'Zangetsu', '+12 % de alcance.', 2, () => { P.reachMult *= 1.12; }],
      ['ic3', 'Quincy', 'Los Getsuga se recargan un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['ic4', 'Proteger a todos', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }]],
    leg: ['Hollow completo', 'La máscara dura 14 s y al ponértela gritas (aturde 1 s).', () => { P.ichFull = true; }],
    tick(dt) { if (P.nvHollow > 0) P.nvHollow -= dt; if (P.ichSpent > 0) P.ichSpent -= dt;
      if (has(100) && !(P.nvHollow > 0)) { P.ktM = 0; P.nvHollow = P.ichFull ? 14 : 8; buff(P.nvHollow, true); aura(P.nvHollow, 'flame', '#ef4444'); say('¡HOLLOW!', '#ef4444', 22); if (P.ichFull) for (const e of foes(P.x, P.y, 260)) stun(e, 1); } },
    anims: ['lunge', 'power', 'charge'] });

  // ================================================ Attack on Titan
  // Levi: el gas del equipo de maniobras se gasta al moverte por el aire
  def({ id: 'levi', name: 'Levi', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#78350f', hp: 115, speed: 285, melee: true, reach: 88, dmg: 13, rate: 4, weapon: 'Dos espadas',
    desc: 'Pasiva «Equipo de maniobras»: el Gas se gasta al engancharte y se recarga solo. Los enemigos grandes reciben un 30 % más (cortes a la nuca).',
    meter: { max: 100, c: '#94a3b8', name: 'Gas', regen: 8 },
    atk: { t: 'melee', c: '#e5e7eb', look: 'cut', arc: 1.8, combo: 4, on: h => { for (const e of h) if (big(e)) hurt(e, P.c.dmg * 0.3); } },
    ab: ['Gancho', 3, 'Disparas el gancho al enemigo más cercano a donde apuntas y vas girando hacia él cortando (90). Gasta 30 de Gas.', () => {
      if (!spend(30)) { pop(P.x, P.y, 'Sin gas', '#94a3b8'); return; } const p = aimAt(380), e = near(p.x, p.y, 1, 200)[0];
      if (e) { zone('beam', P.x, P.y, 3, 0.25, { a: angTo(e), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#cbd5e1' }); hop(e); blast(P.x, P.y, 100, 90, null, '#e5e7eb', true); } else blink(300, '#cbd5e1'); sfx('dash'); }],
    sec: ['Corte giratorio', 7, 'Giras en el aire con las dos espadas (6 golpes de 25 alrededor).', () => { zone('vortex', P.x, P.y, 110, 0.9, { follow: true, pulse: 0.15, pd: 25, col: '#e5e7eb' }); }],
    ult: ['El soldado más fuerte de la humanidad', 'Como contra el Titán Bestia: saltas de enemigo en enemigo cortando a 10 seguidos (90 cada uno, +60 % a los grandes).', () => {
      say('¡Ataca!', '#e5e7eb', 22); const L = near(P.x, P.y, 10, 700); P.ktM = 100;
      L.forEach((e, i) => after(i * 0.12, () => { if (e.dead) return; hop(e); hurt(e, big(e) ? 144 : 90, { kb: 20 }); slashes.push({ x: P.x, y: P.y, ang: i * 1.3, arc: 2.2, range: 90, t: 0, life: 0.15, style: 'nv', look: 'cut', col: '#fff', flip: i % 2 ? 1 : -1, follow: true }); })); }],
    abEvo: ['Doble gancho', 'El gancho no gasta gas si matas.'],
    ultEvo: ['Lanzas relámpago', 'Al acabar, lanzas una lanza relámpago al más fuerte (250).', () => after(1.3, () => { const e = strong(P.x, P.y, 1, 600)[0]; if (e) shot(angTo(e), { f: 'kunai', d: 250, c: '#fbbf24', r: 8, sp: 1100, boom: 90, bd: 60 }); })],
    perks: [['lv1', 'Limpieza', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lv2', 'Bombonas grandes', 'El Gas se recarga el doble de rápido.', 1, () => { P.ktGain = 2; }],
      ['lv3', 'Ackerman', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['lv4', 'Escuadrón', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Más fuerte de la humanidad', 'Los cortes a los grandes hacen +80 %.', () => { P.wDmg *= 1.2; }],
    onKill() { if (P.evoAb) gain(30); },
    tick() { if (!P._lvI) { P._lvI = 1; P.ktM = 100; } },
    anims: ['lunge', 'spin', 'vanish'] });

  def({ id: 'mikasa', name: 'Mikasa', role: 'dano', rare: 'epico', color: '#b91c1c', body: '#78350f', hp: 125, speed: 270, melee: true, reach: 90, dmg: 14, rate: 3.4, weapon: 'Espadas y lanzas relámpago',
    desc: 'Pasiva «Ackerman»: cuando un aliado (o tú) está por debajo de la mitad de vida, despiertas: +25 % de daño y velocidad. Llevas 4 lanzas relámpago.',
    meter: { max: 4, c: '#fbbf24', name: 'Lanzas', regen: 0.12 },
    atk: { t: 'melee', c: '#fca5a5', look: 'cut', arc: 1.6, combo: 3 },
    ab: ['Lanza relámpago', 3, 'Disparas una lanza relámpago que se clava y explota 0,5 s después (150 en 100). Gasta 1 lanza.', () => {
      if (!spend(1)) { pop(P.x, P.y, 'Sin lanzas', '#94a3b8'); return; } shot(P.angle, { f: 'kunai', d: 40, c: '#fbbf24', r: 8, sp: 1000, z: (b, e) => zone('mark', e.x, e.y, 100, 0.55, { boomAt: 0.5, boomR: 100, boomD: 150, col: '#fbbf24' }) }); sfx('throw'); }],
    sec: ['Bufanda roja', 12, 'Te aprietas la bufanda de Eren: curas 30 y te despiertas 5 s aunque nadie esté herido.', () => { heal(30); P.mkxF = 5; }],
    ult: ['Tormenta de lanzas', 'Recargas y disparas 8 lanzas relámpago a los más fuertes (90 cada una en área).', () => {
      say('¡Eren!', '#fca5a5', 22); P.ktM = 4; strong(P.x, P.y, 8, 700).forEach((e, i) => after(i * 0.1, () => { if (e.dead) return; shot(angTo(e), { f: 'kunai', d: 40, c: '#fbbf24', r: 8, sp: 1100, z: (b, f) => zone('mark', f.x, f.y, 100, 0.45, { boomAt: 0.4, boomR: 100, boomD: 90, col: '#fbbf24' }) }); })); }],
    abEvo: ['Doble lanza', 'Cada lanza dispara otra pegada.', () => shot(P.angle + 0.1, { f: 'kunai', d: 30, c: '#fbbf24', r: 7, sp: 1000, boom: 90, bd: 80 })],
    ultEvo: ['Nuca del titán', 'Tras las lanzas, caes sobre el más fuerte (220).', () => after(1, () => { const e = strong(P.x, P.y, 1, 600)[0]; if (e) { hop(e); hurt(e, 220, { kb: 40 }); } })],
    perks: [['mi1', 'Soldado de élite', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mi2', 'Más lanzas', 'Las lanzas se recargan el doble de rápido.', 1, () => { P.ktGain = 2; }],
      ['mi3', 'Equipo de maniobras', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['mi4', 'Fuerza Ackerman', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Despertar permanente', 'Siempre estás despierta.', () => { P.mkxAlw = true; }],
    tick(dt) { if (!P._mkI) { P._mkI = 1; P.ktM = 4; } if (P.mkxF > 0) P.mkxF -= dt; const aw = P.mkxAlw || P.mkxF > 0 || players.some(Q => !Q.dead && Q.hp < Q.maxHp * 0.5); if (aw !== !!P._mkxA) { P.wDmg *= aw ? 1.25 : 1 / 1.25; P.speed *= aw ? 1.25 : 1 / 1.25; P._mkxA = aw; if (aw) pop(P.x, P.y, 'Despierta', '#fca5a5'); } },
    anims: ['throw', 'power', 'charge'] });

  // ================================================ One Punch Man
  // Saitama: Puñetazos normales y Puñetazo serio. Se aburre
  def({ id: 'saitama', name: 'Saitama', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#facc15', hp: 200, speed: 240, melee: true, reach: 85, dmg: 26, rate: 1.6, weapon: 'Puñetazo normal',
    desc: 'Pasiva «Aburrimiento»: los mobs normales mueren de un puñetazo si tienen poca vida (menos del 40 %). La barra de Seriedad sube contra jefes y mobs fuertes.',
    meter: { max: 100, c: '#ef4444', name: 'Seriedad' },
    atk: { t: 'melee', c: '#fde68a', look: 'punch', arc: 1.1, combo: 4, fx: { exec: 0.4 }, on: h => { for (const e of h) { if (big(e) || e.maxHp > 300) gain(4); else if (P.saBald && !e.dead) hurt(e, 0, { exec: 0.6 }); } } },
    ab: ['Puñetazos normales consecutivos', 7, 'Una lluvia de puñetazos delante (12 × 20) tan rápida que solo se ven puños.', () => { rep(12, 0.05, () => cone(110, 1, 20, { kb: 5 })); sfx('punch'); }],
    sec: ['Salto normal', 9, 'Saltas a donde apuntas y caes rompiendo el suelo (80 alrededor).', () => { blink(400, '#facc15'); after(0.1, () => blast(P.x, P.y, 150, 80, { stun: 0.5 }, '#fde68a')); }],
    ult: ['Puñetazo serio', '«Serie de puñetazos serios: Puñetazo serio.» Gastas la Seriedad: un golpe que parte las nubes en línea (450, ×1 a ×3 según la Seriedad).', () => {
      const m = 1 + 2 * (P.ktM || 0) / 100; P.ktM = 0; say('Puñetazo serio.', '#fde68a', 26);
      after(0.6, () => { lineHit(P.x, P.y, P.angle, 1200, 90, 450 * m, { kb: 200 }); zone('beam', P.x, P.y, 130, 1.2, { a: P.angle, len: 1200, col: '#fde68a' }); game.shake = 25; game.flash = 0.6; sfx('nuke'); }); }],
    abEvo: ['Patada normal', 'Tras los puñetazos, una patada que manda lejos (80).', () => after(0.6, () => cone(130, 1.2, 80, { kb: 100 }))],
    ultEvo: ['Estornudo serio', 'Antes del puñetazo, estornudas: empuja a todos (60).', () => blast(P.x, P.y, 300, 60, { kb: 80 }, '#fff')],
    perks: [['sa1', '100 flexiones', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['sa2', '100 abdominales', '+40 de vida máxima.', 2, () => { P.maxHp += 40; P.hp += 40; }],
      ['sa3', '10 km corriendo', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['sa4', 'Rebajas del súper', 'La Seriedad sube el doble.', 1, () => { P.ktGain = 2; }]],
    leg: ['Calvo con capa', 'Los puñetazos matan de un golpe a los mobs por debajo del 60 %.', () => { P.saBald = true; }],
    anims: ['punch', 'vanish', 'charge'] });

  def({ id: 'genos', name: 'Genos', role: 'dano', rare: 'epico', color: '#fb923c', body: '#374151', hp: 125, speed: 250, dmg: 14, rate: 3, weapon: 'Cañones incendiarios',
    desc: 'Pasiva «Núcleo de cyborg»: disparar calienta el núcleo. A 100 se sobrecalienta: el siguiente disparo es un cañón incendiario enorme y luego te enfrías.',
    meter: { max: 100, c: '#f97316', name: 'Núcleo' },
    atk: { t: 'shot', o: { f: 'fire', c: '#fb923c', sp: 900, r: 7, fx: { burn: 8 }, z: (b, e) => { if (P.gnBoom) blast(e.x, e.y, 60, 25, null, '#fb923c', true); } }, snd: 'flame', on: () => { gain(5); if (has(100)) { P.ktM = 0; beam(P.angle, 600, 26, 150, { burn: 30, kb: 30 }, '#f97316', 0.5); pop(P.x, P.y, '¡Sobrecarga!', '#fb923c'); } } },
    ab: ['Cañón incendiario', 8, 'Abres los brazos y disparas una llamarada enorme en línea (160 y quema).', () => { beam(P.angle, 560, 40, 160, { burn: 30, bt: 3, kb: 30 }, '#f97316', 0.6); sfx('flame'); }],
    sec: ['Propulsores', 7, 'Los codos echan fuego y sales disparado (70 en el camino).', () => dash(300, 70, { burn: 15 }, '#fb923c', 30)],
    ult: ['Puñetazos de ametralladora', 'Tus brazos se convierten en pistones: 16 puñetazos rapidísimos delante (35 cada uno) que lanzan balas de fuego.', () => {
      say('¡Maestro, mire!', '#fdba74', 20); rep(16, 0.07, k => { cone(140, 0.9, 35, { kb: 5 }); if (k % 2) shot(P.angle + rand(-0.2, 0.2), { f: 'fire', d: 20, c: '#fb923c', r: 6, sp: 900 }); }); }],
    abEvo: ['Espiral incendiaria', 'El cañón gira y quema también los lados.', () => { for (const da of [-0.5, 0.5]) beam(P.angle + da, 400, 24, 80, { burn: 20 }, '#fb923c', 0.4); }],
    ultEvo: ['Autodestrucción del núcleo', 'Al acabar, el núcleo estalla (200 en 180).', () => after(1.2, () => blast(P.x, P.y, 180, 200, { burn: 30 }, '#f97316'))],
    perks: [['gn1', 'Piezas del Dr. Kuseno', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gn2', 'Refrigeración', 'El núcleo se calienta un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }],
      ['gn3', 'Discípulo', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['gn4', 'Blindaje', '+30 de vida máxima.', 2, () => { P.maxHp += 30; P.hp += 30; }]],
    leg: ['Modelo de combate', 'Las balas de fuego estallan en pequeño (25).', () => { P.gnBoom = true; P.wDmg *= 1.1; }],
    anims: ['cast', 'lunge', 'charge'] });

  // ================================================ Hunter x Hunter
  // Gon: Piedra, Papel, Tijera. Cargar el Nen
  def({ id: 'gon', name: 'Gon', role: 'dano', rare: 'epico', color: '#16a34a', body: '#16a34a', hp: 135, speed: 260, melee: true, reach: 120, dmg: 15, rate: 2.8, weapon: 'Caña de pescar',
    desc: 'Pasiva «Jajanken»: tu habilidad cambia sola entre Piedra (puñetazo enorme), Papel (bola de Nen) y Tijera (corte). La caña de pescar engancha y acerca a los enemigos.',
    bar: () => [1, '#16a34a', ['✊ Piedra', '✋ Papel', '✌ Tijera'][P.gnJ || 0]],
    atk: { t: 'melee', c: '#86efac', look: 'cut', arc: 0.8, reach: 120, combo: 3, on: (h, fin) => { if (fin && h[0] && !big(h[0])) grab(h[0], 50, 0.3); } },
    ab: ['¡Jajanken!', 6, '«¡Piedra, papel, tijera!» Piedra: puñetazo de 170. Papel: bola de Nen que estalla (110 en área). Tijera: corte que atraviesa (120).', () => {
      const j = P.gnJ || 0, m = P.evoAb ? 1.3 : 1; P.gnJ = (j + 1) % 3; say(['¡Piedra!', '¡Papel!', '¡Tijera!'][j], '#86efac');
      if (j === 0) { cone(110, 0.8, 170 * m, { kb: 80, stun: 0.6 }); if (P.gnRock) blast(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 110, 100, null, '#facc15', true); blast(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 80, 0, null, '#facc15', true); }
      else if (j === 1) shot(P.angle, { f: 'orb', d: 30 * m, c: '#facc15', r: 12, sp: 600, boom: 110, bd: 110 * m });
      else beam(P.angle, 340, 14, 120 * m, { kb: 20 }, '#facc15', 0.3); sfx('punch'); }],
    sec: ['Caña de pescar', 7, 'Lanzas el anzuelo lejos: atrapa al enemigo y lo trae a tus pies (40, aturde 1 s).', () => { const p = aimAt(450), e = near(p.x, p.y, 1, 200)[0]; if (e) { zone('beam', P.x, P.y, 2, 0.3, { a: angTo(e), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#e5e7eb' }); grab(e, 45, 1); hurt(e, 40); } }],
    ult: ['Gon adulto', 'Das todo tu Nen para crecer de golpe: 8 s enorme (más daño, vida y alcance) y acabas con una Piedra que lo destroza todo (500 en 220).', () => {
      form('adulto', 8, { dmg: true, aura: ['flame', '#facc15'] }); P.reachMult *= 1.5; say('…Jajanken.', '#facc15', 26);
      after(8, () => { P.reachMult /= 1.5; blast(P.x + Math.cos(P.angle) * 80, P.y + Math.sin(P.angle) * 80, 220, 500, { kb: 100, stun: 1 }, '#facc15'); game.shake = 20; game.flash = 0.4; }); }],
    abEvo: ['Nen cargado', 'Cada Jajanken carga un 30 % más.'],
    ultEvo: ['Pacto', 'Durante el Gon adulto, regeneras 5 por segundo.', () => { P.gnAd = 8; }],
    perks: [['go1', 'Isla Ballena', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['go2', 'Olfato', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }],
      ['go3', 'Killua', 'Jajanken se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }], ['go4', 'Hunter', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Potencial infinito', 'Al hacer Piedra, el puñetazo estalla también en área (100).', () => { P.gnRock = true; P.wDmg *= 1.15; }],
    tick(dt) { if (P.gnAd > 0) { P.gnAd -= dt; heal(5 * dt); } },
    anims: ['punch', 'throw', 'power'] });

  // Killua: Godspeed — se mueve con electricidad
  def({ id: 'killua', name: 'Killua', role: 'dano', rare: 'legendario', color: '#e2e8f0', body: '#6d28d9', hp: 115, speed: 290, melee: true, reach: 80, dmg: 13, rate: 4.2, weapon: 'Garras y rayo',
    desc: 'Pasiva «Electricidad»: tus golpes cargan la barra de Voltios. La habilidad gasta Voltios; con la ulti vas a la velocidad del rayo (Godspeed).',
    meter: { max: 100, c: '#a5f3fc', name: 'Voltios' },
    atk: { t: 'melee', c: '#a5f3fc', look: 'elec', arc: 1.2, combo: 4, on: h => gain(h.length * 3) },
    ab: ['Narukami', 5, 'Disparas un rayo con las manos que salta entre enemigos (90 y 5 saltos). Gasta 20 Voltios si los tienes para el doble de saltos.', () => {
      const extra = spend(20) ? 5 : 0; shot(P.angle, { f: 'bolt', d: 90, c: '#a5f3fc', r: 6, sp: 1500, chain: 5 + extra, fx: { stun: P.evoAb ? 0.6 : 0.3 } }); sfx('zap'); }],
    sec: ['Garras de asesino', 8, 'Sacas las garras: apareces detrás del enemigo más cercano y le arrancas… (160).', () => { const e = near(P.x, P.y, 1, 320)[0]; if (!e) return; hop(e, -30); hurt(e, 160, { exec: 0.2 }); pop(e.x, e.y, '✋', '#e2e8f0'); }],
    ult: ['Godspeed: Whirlwind', '10 s a la velocidad del rayo: vas el doble de rápido y cualquier enemigo que se te acerque recibe un rayo automático (60).', () => {
      form('godspeed', 10, { spd: true, rate: true, aura: ['spark', '#a5f3fc'] }); P.ktM = 100; say('神速', '#a5f3fc', 26); }],
    abEvo: ['Rayo rápido', 'El Narukami deja a todos aturdidos el doble.'],
    ultEvo: ['Speed of Lightning', 'Durante el Godspeed, la habilidad no tiene recarga.', () => { P.klG = 10; }],
    perks: [['kl1', 'Familia Zoldyck', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['kl2', 'Inmune al veneno', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }],
      ['kl3', 'Yo-yós', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }], ['kl4', 'Choco Robots', 'Los Voltios se llenan un 50 % más rápido.', 1, () => { P.ktGain = 1.5; }]],
    leg: ['Alluka', 'Una vez por partida, al morir te curas entera.', () => { P.klAl = true; P.ktLife = 1; }],
    tick(dt) { if (P.klG > 0) { P.klG -= dt; P.abCd = Math.min(P.abCd, 0.4); } if (inF('godspeed')) { P._klT = (P._klT || 0) - dt; if (P._klT <= 0) { const e = near(P.x, P.y, 1, 130)[0]; if (e) { P._klT = 0.25; hurt(e, 60, { stun: 0.2 }); bolts.push({ pts: [{ x: P.x, y: P.y }, { x: e.x, y: e.y }], t: 0, life: 0.15 }); } } }
      },
    onRevive() { if (P.klAl) { P.hp = P.maxHp; say('¡Onii-chan!', '#f9a8d4'); } },
    anims: ['castp', 'vanish', 'charge'] });

  // ================================================ JoJo
  // Giorno: Gold Experience da vida; Requiem devuelve todo a cero
  def({ id: 'giorno', name: 'Giorno', role: 'apoyo', rare: 'legendario', color: '#f472b6', body: '#ec4899', hp: 125, speed: 250, melee: true, reach: 90, dmg: 14, rate: 3.6, weapon: 'Gold Experience',
    desc: 'Pasiva «Dar vida»: Gold Experience convierte las balas enemigas que golpea en mariquitas que curan. Los puñetazos «MUDA» marcan a los enemigos con vida desbocada (lentos).',
    atk: { t: 'melee', c: '#fbbf24', look: 'punch', arc: 1.2, combo: 5, fx: { slow: 0.2 }, on: () => { const n = clearShots(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 60); if (n) heal(3 * n); } },
    ab: ['¡MUDA MUDA MUDA!', 7, 'Gold Experience sale y suelta una ráfaga de puñetazos (10 × 22) y la sensación de dolor se acelera (los enemigos quedan aturdidos).', () => { rep(10, 0.06, () => cone(120, 1, 22, { stun: 0.15 })); say('無駄無駄無駄', '#fbbf24', 22); sfx('punch'); }],
    sec: ['Dar vida', 10, 'Conviertes una piedra en un árbol que crece: atrapa a los cercanos 1,5 s y cura 8/s a los aliados 5 s.', () => { const p = aimAt(200); zone('field', p.x, p.y, 110, 5, { heal: 8, col: '#86efac', art: 'telar' }); for (const e of foes(p.x, p.y, 110)) stun(e, 1.5); }],
    ult: ['Gold Experience Requiem', 'Nunca llegarás a la verdad: 6 s en los que todo el daño que te hacen vuelve a cero (inmune) y los enemigos que te golpean mueren una y otra vez (se reinician: 200 cada vez que lo intentan).', () => {
      form('requiem', 6, { dmg: true, aura: ['glow', '#fbbf24'] }); guard(6); say('ゴールド・エクスペリエンス・レクイエム', '#fbbf24', 18);
      rep(6, 1, () => { for (const e of foes(P.x, P.y, 160)) hurt(e, 200, { stun: 0.8 }); }); }],
    abEvo: ['Árbol', 'Tras la ráfaga, brota una planta que cura 20 a los aliados.', () => after(0.7, () => cure(20, 200))],
    ultEvo: ['Bucle infinito', 'Al acabar, el más fuerte vuelve a morir (400).', () => after(6, () => { const e = strong(P.x, P.y, 1, 500)[0]; if (e) hurt(e, 400, { stun: 1 }); })],
    perks: [['gi1', 'Passione', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['gi2', 'Sueño', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }],
      ['gi3', 'Mariquita', 'Regeneras 1 por segundo.', 2, () => { P.regen += 1; }], ['gi4', 'Hijo de Dio', 'La ráfaga se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Jefe de la mafia', 'Las mariquitas también curan a los aliados (5 por bala).', () => { P.lifesteal += 0.05; }],
    anims: ['punch', 'plant', 'power'] });

  // Joseph: predice lo que va a decir el enemigo y le hace trampas
  def({ id: 'joseph', name: 'Joseph Joestar', role: 'apoyo', rare: 'epico', color: '#fbbf24', body: '#1e40af', hp: 130, speed: 255, dmg: 14, rate: 2.6, weapon: 'Clackers',
    desc: 'Pasiva «Lo siguiente que dirás es…»: cada 10 s predices el próximo golpe: el siguiente daño que recibas no te hace nada y lo devuelves con Hamon.',
    atk: { t: 'shot', o: { f: 'orb', c: '#fbbf24', c2: '#fff', sp: 720, r: 7, boomer: true, pierce: 3, life: 0.7 }, snd: 'boomer' },
    ab: ['Overdrive de Hamon', 6, 'Golpeas con Hamon como el sol (110 en cono, el doble contra no muertos y jefes vampiro).', () => { cone(140, 1, 110, { stun: 0.4 }); say('¡Hamon!', '#fde68a'); sfx('zap'); }],
    sec: ['Hermit Purple', 9, 'Las enredaderas de tu Stand atrapan a los enemigos de alrededor y les pasan el Hamon (60, aturde 1 s).', () => { for (const e of foes(P.x, P.y, 220)) { hurt(e, 60, { stun: 1 }); } zone('field', P.x, P.y, 220, 0.6, { col: '#a855f7', art: 'telar' }); }],
    ult: ['¡Huir!', 'La técnica secreta de la familia Joestar: echas a correr (×2 velocidad 4 s, intocable) dejando bombas de clackers detrás (8 × 120).', () => {
      say('¡NIGERUNDAYO!', '#fbbf24', 24); buff(4, false, true); guard(4); rep(8, 0.45, () => zone('mark', P.x, P.y, 90, 0.8, { boomAt: 0.7, boomR: 100, boomD: 120, col: '#fbbf24' })); }],
    abEvo: ['Hamon en cadena', 'El Hamon salta a 3 enemigos más.', () => { for (const e of near(P.x, P.y, 3, 300)) hurt(e, 40, { stun: 0.2 }); }],
    ultEvo: ['Avión estrellado', 'Al acabar de huir cae un avión donde empezaste (300).', () => { const x = P.x, y = P.y; zone('mark', x, y, 200, 4.2, { boomAt: 4, boomR: 200, boomD: 300, col: '#94a3b8', drop: 1 }); }],
    perks: [['jo1', 'Mano de hierro', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jo2', 'Lisa Lisa', 'La predicción se recarga en 7 s.', 1, () => { P.joFast = true; }],
      ['jo3', 'Bufanda', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }], ['jo4', 'Coca-Cola', 'Hamon se recarga un 20 % antes.', 2, () => { P.abCdMult *= 0.8; }]],
    leg: ['Trampa perfecta', 'Al predecir un golpe, el enemigo explota (150).', () => { P.joTrap = true; }],
    bar: () => [Math.min(1, (game.t - (P.joT || -99)) / (P.joFast ? 7 : 10)), '#fbbf24', game.t - (P.joT || -99) >= (P.joFast ? 7 : 10) ? 'Predicción lista' : 'Prediciendo…'],
    onHurt(d) { if (game.t - (P.joT || -99) >= (P.joFast ? 7 : 10)) { P.joT = game.t; heal(d); say('Lo siguiente que dirás es…', '#fbbf24', 16); const e = near(P.x, P.y, 1, 300)[0]; if (e) hurt(e, P.joTrap ? 150 : 60, { stun: 0.5 }); } },
    anims: ['throw', 'cast', 'vanish'] });

  // ================================================ Chainsaw Man, Solo Leveling, Spy x Family, Frieren
  def({ id: 'power', name: 'Power', role: 'dano', rare: 'epico', color: '#dc2626', body: '#f8fafc', hp: 130, speed: 255, melee: true, reach: 105, dmg: 18, rate: 2.4, weapon: 'Martillo de sangre',
    desc: 'Pasiva «Demonio de la sangre»: cada golpe te quita 1 de vida pero llena la barra de Sangre; las habilidades gastan Sangre para hacerse más grandes. ¡Soy la número uno!',
    meter: { max: 100, c: '#dc2626', name: 'Sangre' },
    atk: { t: 'melee', c: '#dc2626', look: 'heavy', arc: 1.5, combo: 3, on: h => { if (h.length) { gain(8); if (!P.pwNo) P.hp = Math.max(1, P.hp - 1); } } },
    ab: ['Martillo de sangre', 6, 'Haces crecer un martillo de sangre y lo estampas (120 en área). Con 40 de Sangre, el doble de grande.', () => { const big2 = spend(40); blast(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, big2 ? 180 : 100, big2 ? 180 : 120, { kb: 40, stun: 0.4 }, '#dc2626'); sfx('slam'); }],
    sec: ['Púas de sangre', 9, 'Tu sangre sale del suelo en púas en línea (6 × 40) y recuperas lo que chupas (cura).', () => { for (let k = 1; k <= 6; k++) after(k * 0.06, () => blast(P.x + Math.cos(P.angle) * k * 55, P.y + Math.sin(P.angle) * k * 55, 50, 40, { leech: 0.3 }, '#b91c1c', true)); }],
    ult: ['¡Power, número uno!', 'Te bebes la sangre de los enemigos cercanos (80 a cada uno, te curas lo que hagas) y te rodeas de 8 lanzas de sangre que salen disparadas (60 cada una).', () => {
      say('¡SOY LA NÚMERO UNO!', '#ef4444', 22); for (const e of foes(P.x, P.y, 260)) hurt(e, 80, { leech: 0.4 }); P.ktM = 100; after(0.5, () => ringShots(8, { f: 'knife', d: 60, c: '#dc2626', r: 8, sp: 800, pierce: 3 })); }],
    abEvo: ['Gatito Meowy', 'El martillo deja un charco de sangre que frena 3 s.', () => zone('field', P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 110, 3, { slow: 0.5, col: '#7f1d1d' })],
    ultEvo: ['Demonio sanguinario', 'Tras la ulti, 6 s de +30 % de daño.', () => buff(6, true)],
    perks: [['pw1', 'Fiend', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['pw2', 'Mentirosa', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }],
      ['pw3', 'Sangre de otros', 'Robas un 5 % del daño como vida.', 2, () => { P.lifesteal += 0.05; }], ['pw4', 'Aki y Denji', '+25 de vida máxima.', 2, () => { P.maxHp += 25; P.hp += 25; }]],
    leg: ['Reina de la sangre', 'La Sangre se llena el doble y los golpes no te quitan vida.', () => { P.ktGain = 2; P.pwNo = true; }],
    anims: ['slam', 'plant', 'roar'] });

  // Sung Jin-Woo: ¡Levántate! Los enemigos que mata se convierten en soldados de sombra
  def({ id: 'jinwoo', name: 'Sung Jin-Woo', role: 'dano', rare: 'legendario', color: '#8b5cf6', body: '#0f172a', hp: 125, speed: 265, melee: true, reach: 85, dmg: 14, rate: 3.8, weapon: 'Dos dagas',
    desc: 'Pasiva «Sistema»: cada baja suma Almas. La habilidad «¡Levántate!» gasta Almas para convertir a los caídos en soldados de sombra que luchan por ti.',
    meter: { max: 20, c: '#8b5cf6', name: 'Almas' },
    atk: { t: 'melee', c: '#a78bfa', look: 'dark', arc: 1.5, combo: 4, on: h => { if (P.poison) for (const e of h) status(e, { poison: 8 }); } },
    ab: ['¡Levántate!', 8, '«Arise.» Levantas hasta 5 soldados de sombra (gastan 2 Almas cada uno) que luchan 12 s.', () => {
      const n = Math.min(5, Math.floor((P.ktM || 0) / 2)); if (!n) { pop(P.x, P.y, 'Sin almas', '#94a3b8'); return; } P.ktM -= n * 2; say('일어나라', '#a78bfa', 24);
      pet('shadow', n, 12, { bite: P.evoAb ? 39 : 30, seek: 300 }); sfx('howl'); }],
    sec: ['Autoridad del Gobernante', 9, 'Telequinesis: levantas y estampas a todos los de delante (90).', () => { const p = aimAt(250); for (const e of foes(p.x, p.y, 150)) stun(e, 0.7); zone('mark', p.x, p.y, 150, 0.6, { boomAt: 0.55, boomR: 150, boomD: 90, col: '#8b5cf6' }); }],
    ult: ['Ejército de las sombras', 'Llamas a tus generales: Igris (caballero rojo) y Beru (la hormiga), y todo tu ejército gratis 12 s. Cuantas más Almas, más soldados.', () => {
      say('¡Igris! ¡Beru!', '#a78bfa', 24); pet('igris', 1, 12, { bite: 60, bev: 0.4, r: 20, bn: 2 }); pet('beru', 1, 12, { bite: 50, bev: 0.3, r: 20, seek: 360 });
      pet('shadow', Math.min(6, 2 + Math.floor((P.ktM || 0) / 4)), 12, { bite: 30 }); }],
    abEvo: ['Mando del Rey', 'Los soldados de sombra muerden un 30 % más.'],
    ultEvo: ['Monarca de las sombras', 'Durante el ejército, te vuelves invisible al no atacar.', () => { P.stealth = Math.max(P.stealth || 0, 4); }],
    perks: [['jw1', 'Nivel E', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jw2', 'Daga de Kasaka', 'Tus golpes envenenan (8/s).', 1, () => { P.poison = true; }],
      ['jw3', 'Misiones diarias', 'Ganas 2 Almas por baja.', 1, () => { P.ktGain = 2; }], ['jw4', 'Sigilo', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }]],
    leg: ['Arise infinito', 'Las sombras no caducan hasta la ulti siguiente (30 s).', () => { P.wDmg *= 1.1; }],
    onKill() { gain(1, 20); },
    anims: ['call', 'force', 'power'] });

  // Yor: la Princesa Espina. Agujas y patadas, y se avergüenza
  def({ id: 'yor', name: 'Yor', role: 'dano', rare: 'epico', color: '#facc15', body: '#111827', hp: 115, speed: 275, dmg: 15, rate: 3.2, weapon: 'Agujas de oro',
    desc: 'Pasiva «Princesa Espina»: matar te da «Encargos». Con 3 encargos, el siguiente golpe es un asesinato (mata a los mobs no jefe con menos del 60 %).',
    meter: { max: 3, c: '#e11d48', name: 'Encargos' },
    atk: { t: 'shot', o: { f: 'knife', c: '#facc15', sp: 1000, r: 5, pierce: 1, z: (b, e) => { if (has(P.yoF ? 2 : 3) && !big(e)) { P.ktM = 0; hurt(e, 0, { exec: 0.6 }); pop(e.x, e.y, '¡Asesinada!', '#e11d48'); } } }, n: 2, cone: 0.1, snd: 'knife' },
    ab: ['Patada de la espina', 6, 'Una patada voladora al cuello del más cercano (140, lo manda lejos).', () => { const e = near(P.x, P.y, 1, 300)[0]; if (!e) return; hop(e); hurt(e, 140, { kb: 90, stun: 0.5 }); sfx('kick'); }],
    sec: ['Baile de rosas', 10, 'Giras con las agujas: 12 agujas alrededor (35 cada una).', () => { ringShots(12, { f: 'knife', d: 35, c: '#e11d48', r: 5, sp: 800 }); }],
    ult: ['Asesinato nocturno', 'Te escondes 1 s y asesinas a los 5 más fuertes uno detrás de otro (200 cada uno, mata si tienen menos del 40 %).', () => {
      P.stealth = Math.max(P.stealth || 0, 1); say('Con su permiso…', '#e11d48', 20); strong(P.x, P.y, 5, 700).forEach((e, i) => after(0.8 + i * 0.15, () => { if (e.dead) return; hop(e); hurt(e, 200, { exec: 0.4, kb: 30 }); })); }],
    abEvo: ['Tacón', 'La patada también aturde a los de alrededor (60).', () => blast(P.x, P.y, 110, 60, { stun: 0.6 }, '#facc15', true)],
    ultEvo: ['Mamá', 'Al acabar, te curas 40 (como en la cena con Loid y Anya).', () => after(1.6, () => heal(40))],
    perks: [['yo1', 'Garden', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['yo2', 'Fuerza descomunal', 'La patada hace el doble.', 1, () => { P.wDmg *= 1.1; }],
      ['yo3', 'Funcionaria', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['yo4', 'Más agujas', 'Lanzas una aguja más.', 1, () => { P.extraProj += 1; }]],
    leg: ['Familia Forger', 'Con 2 encargos ya puedes asesinar.', () => { P.ktMax = 2; P.yoF = true; }],
    onKill() { gain(1, P.yoF ? 2 : 3); },
    anims: ['lunge', 'spin', 'vanish'] });

  // Fern: Zoltraak — magia que mata a los demonios. Cuanto más rápido, mejor
  def({ id: 'fern', name: 'Fern', role: 'dano', rare: 'epico', color: '#7e22ce', body: '#111827', hp: 110, speed: 245, dmg: 8, rate: 6, weapon: 'Bastón mágico',
    desc: 'Pasiva «Ocultar el maná»: no atacar 2 s esconde tu magia; el primer Zoltraak después hace el triple. Lanza la magia más rápido que nadie.',
    atk: { t: 'shot', o: { f: 'bolt', c: '#c084fc', sp: 1400, r: 4, pierce: 2, life: 0.55, z: (b, e) => { if (P._fnHid) { P._fnHid = 0; hurt(e, P.c.dmg * 2); pop(e.x, e.y, '¡Oculta!', '#c084fc'); } } }, snd: 'zap', on: () => { P._fnI = 0; } },
    ab: ['Zoltraak en ráfaga', 7, 'Disparas 14 Zoltraak seguidos que buscan a los enemigos (24 cada uno).', () => { rep(14, 0.04, () => shot(P.angle + rand(-0.3, 0.3), { f: 'bolt', d: 24, c: '#c084fc', r: 4, sp: 1100, homing: 4, life: 0.9 })); sfx('zap'); }],
    sec: ['Magia defensiva', 10, 'Un escudo de hexágonos que para las balas 3 s.', () => zone('dome', P.x, P.y, 90, 3, { follow: true, eat: 1, col: '#c084fc' })],
    ult: ['Bombardeo de Zoltraak', 'Abres decenas de círculos mágicos en el cielo y llueven 60 Zoltraak sobre la zona (22 cada uno).', () => {
      say('ゾルトラーク', '#c084fc', 22); const p = aimAt(260); rep(60, 0.04, () => { const a = Math.random() * TAU, d = Math.random() * 200; blast(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 40, 22, null, '#c084fc', true); }); }],
    abEvo: ['Discípula de Frieren', 'La ráfaga lanza 6 Zoltraak más.', () => rep(6, 0.04, () => shot(P.angle + rand(-0.3, 0.3), { f: 'bolt', d: 24, c: '#e9d5ff', r: 4, sp: 1100, homing: 4 }))],
    ultEvo: ['Maga de primera', 'El bombardeo ralentiza a todos los de la zona.', () => { const p = aimAt(260); for (const e of foes(p.x, p.y, 220)) e.slow = Math.max(e.slow || 0, 0.5); }],
    perks: [['fe1', 'Maná oculto', 'El ocultamiento llega en 1 s.', 1, () => { P.fnFast = true; }], ['fe2', 'Disparo veloz', '+15 % de cadencia.', 2, () => { P.rateMult *= 1.15; }],
      ['fe3', 'Stark', '+20 de vida máxima.', 2, () => { P.maxHp += 20; P.hp += 20; }], ['fe4', 'Zoltraak', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Más rápida que un demonio', 'Los Zoltraak atraviesan a 3 más.', () => { P.pierce += 3; }],
    tick(dt) { P._fnI = (P._fnI || 0) + dt; if (P._fnI > (P.fnFast ? 1 : 2) && !P._fnHid) { P._fnHid = 1; pop(P.x, P.y, '…', '#c084fc'); } },
    anims: ['cast', 'castp', 'power'] });
})();
