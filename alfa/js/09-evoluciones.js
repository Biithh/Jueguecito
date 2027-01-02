'use strict';
// =============================================================== evoluciones de cada personaje
// Cada personaje tiene 3 mejoras únicas: su habilidad mejora (efecto extra), su ulti mejora y una segunda habilidad nueva (tecla C)
const H = {
  aim(max) { const m = mouseWorld(), dx = m.x - P.x, dy = m.y - P.y, d = Math.hypot(dx, dy) || 1, L = Math.min(max || 400, d); return { x: P.x + dx / d * L, y: P.y + dy / d * L }; },
  near(R) { return nearestEnemy(P.x, P.y, R || 450) || H.aim(R || 300); },
  nova(R, dmg, col, st, kn) {
    coneHit(R, TAU, dmg * P.wDmg, kn === undefined ? 60 : kn, true).forEach(e => { if (st) stun(e, st); });
    rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.45, color: col });
    burst(P.x, P.y, col, 16, 260, 4); game.shake = Math.max(game.shake, 6); sfx('boom');
  },
  boom(p, R, dmg, col) { explosionAt(p.x, p.y, dmg * P.wDmg, R, col); game.shake = Math.max(game.shake, 7); },
  volley(n, dmg, col, style, spread, sp, extra) {
    for (let k = 0; k < n; k++) { const a = P.angle + (n > 1 ? (k / (n - 1) - 0.5) * (spread || 0) : 0); bulletOut(P.x + Math.cos(a) * 20, P.y + Math.sin(a) * 20, a, sp || 800, dmg * P.wDmg, Object.assign({ life: 0.9, hitsLeft: 1, r: 6, color: col, knock: 8, style: style || 'plasma', rot: a }, extra || {})); }
    P.recoil = 1; sfx(AU_TIRA[P.c.id] || 'throw');
  },
  ring(n, dmg, col, style, sp, extra) {
    for (let k = 0; k < n; k++) { const a = P.angle + k * TAU / n; bulletOut(P.x + Math.cos(a) * 20, P.y + Math.sin(a) * 20, a, sp || 650, dmg * P.wDmg, Object.assign({ life: 0.9, hitsLeft: 2, r: 6, color: col, knock: 8, style: style || 'plasma', rot: a }, extra || {})); }
    sfx('throw');
  },
  rain(n, dmg, R, col) {
    const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 650 * 650).sort(() => Math.random() - 0.5).slice(0, n);
    while (list.length < n) { const a = Math.random() * TAU, d = rand(80, 350); list.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d }); }
    const base = dmg * P.wDmg;
    list.forEach((e, i) => { const x = e.x, y = e.y; markers.push({ x, y, t: 0, life: 0.6 + i * 0.1, r: R, color: col, coin: false }); later(0.6 + i * 0.1, () => explosionAt(x, y, base, R, col)); });
  },
  bolts(n, dmg) { const l = enemies.filter(e => !e.dead).sort((a, b) => d2(a.x, a.y, P.x, P.y) - d2(b.x, b.y, P.x, P.y)).slice(0, n); for (const e of l) lightningAt(e.x, e.y, dmg * P.wDmg / 1.5); },
  pull(p, R, st) {
    for (const e of enemies) { if (e.dead || e.type === 'jefe' || d2(e.x, e.y, p.x, p.y) > R * R) continue; e.x += (p.x - e.x) * 0.75; e.y += (p.y - e.y) * 0.75; if (st) stun(e, st); }
    rings.push({ x: p.x, y: p.y, r: R, max: 0, t: 0, life: 0.4, color: '#e2e8f0' }); sfx('whistle');
  },
  charge(dist, dmg, col, opt) {   // embestida de verdad: corre hacia delante sin parar, imparable, arrastrando a los que pilla
    opt = opt || {}; const sp = opt.sp || 640, a = P.angle;
    P.dash = { t: dist / sp, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, hit: [], dmg: dmg * P.wDmg, knock: 12, charge: true, col: col || P.c.color, stun: opt.stun === undefined ? 0.8 : opt.stun, carry: [], onEnd: opt.onEnd };
    P.hurtCd = Math.max(P.hurtCd || 0, dist / sp + 0.15); game.shake = Math.max(game.shake, 4); sfx('dash');
  },
  dash(dist, dmg, col) {
    const t = H.aim(dist), sx = P.x, sy = P.y; let tx = t.x, ty = t.y; const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1;
    { const q = chqRecula(P, tx, ty); tx = q.x; ty = q.y; }
    if (dmg) for (const e of enemies) { if (e.dead) continue; const f = clamp(((e.x - sx) * dx + (e.y - sy) * dy) / (d * d), 0, 1), px = sx + dx * f, py = sy + dy * f; if (d2(e.x, e.y, px, py) < (40 + e.r) ** 2) damageEnemy(e, dmg * P.wDmg); }
    slashes.push({ x: sx, y: sy, ang: Math.atan2(ty - sy, tx - sx), arc: 0, range: Math.hypot(tx - sx, ty - sy), t: 0, life: 0.34, style: 'raf', color: col });
    P.x = clamp(tx, P.r, WORLD.w - P.r); P.y = clamp(ty, P.r, WORLD.h - P.r); P.hurtCd = Math.max(P.hurtCd || 0, 0.4); sfx('dash');
  },
  tele(dist, col) {   // desaparece y reaparece donde apuntas (sin cruzar paredes ni obstáculos)
    const t = H.aim(dist), sx = P.x, sy = P.y; let tx = t.x, ty = t.y; const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1;
    { const q = chqRecula(P, tx, ty, true); tx = q.x; ty = q.y; }
    burst(sx, sy, col, 22, 240, 5); rings.push({ x: sx, y: sy, r: P.r * 2.4, max: 0, t: 0, life: 0.3, color: col });
    P.x = clamp(tx, P.r, WORLD.w - P.r); P.y = clamp(ty, P.r, WORLD.h - P.r); pushOutWalls(P);
    burst(P.x, P.y, col, 22, 240, 5); P.hurtCd = Math.max(P.hurtCd || 0, 0.3); sfx('dash');
  },
  heal(f) { const v = Math.round(P.maxHp * f); P.hp = Math.min(P.maxHp, P.hp + v); addText(P.x, P.y - 40, '+' + v, '#4ade80', 15, true, 0.8); },
  buff(k, t, txt) { P['b' + k] = Math.max(P['b' + k] || 0, t); if (txt) addText(P.x, P.y - 52, txt, '#fde68a', 15, true, 0.9); },
  shield(t) { P.shield = Math.max(P.shield || 0, t); },
  clones(n, t) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU; allies.push({ c: P.c, x: P.x + Math.cos(a) * 50, y: P.y + Math.sin(a) * 50, r: P.c.r, hp: 60 + P.level * 5, maxHp: 60 + P.level * 5, t, angle: P.angle, fireCd: 0.2, hurtCd: 0, swing: 1, recoil: 0, clone: true }); if (P.c.id === 'shinobi') zcPuf(P.x + Math.cos(a) * 50, P.y + Math.sin(a) * 50); } burst(P.x, P.y, P.c.color, 14, 200, 4); },
  zone(p, R, dps, life, col, slow, follow) { zones.push({ type: 'evoz', x: p.x, y: p.y, r: R, t: 0, life, tick: 0, dps: dps * P.wDmg, col, slow: slow || 0, follow: !!follow }); },
  stun(R, t, col) { for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) stun(e, t); rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.5, color: col || '#fde68a' }); },
  say(s, col) { addText(P.x, P.y - 58, s, col || '#fff', 18, true, 1); },
};
// [nombre, descripción, efecto] · la segunda habilidad lleva además su tiempo de espera
const EVO = {
  kaiju: { sec: ['Coletazo', 5, 'Un coletazo giratorio que golpea y aturde a todos alrededor.', () => { H.nova(150, 70, '#22d3ee', 0.5); P.kjTail = game.t; }],
    ab: ['Aliento radiactivo', 'El rayo atómico deja el suelo radiactivo donde apuntas.', () => H.zone(H.aim(300), 120, 50, 4, '#22d3ee')],
    ult: ['Rey de los monstruos', 'La explosión atómica te cura un 30 % y te deja 8 s con +50 % de daño.', () => { H.heal(0.3); H.buff('Dmg', 8, '¡Rey de los monstruos!'); }] },
  sombra: { sec: ['Batgancho', 5, 'Te lanzas con el gancho donde apuntas golpeando a quien atraviesas.', () => { const sx = P.x, sy = P.y; H.dash(320, 35, '#a5b4fc'); P.sbHook = { t: game.t, sx, sy, ex: P.x, ey: P.y }; }],
    ab: ['Gas noqueante', 'La bomba de humo deja además aturdidos a los cercanos 1,5 s.', () => H.stun(200, 1.5, '#a5b4fc')],
    ult: ['Batarangs explosivos', 'La noche empieza con 10 batarangs en todas direcciones.', () => H.ring(10, 50, '#a5b4fc', 'cut', 700, { hitsLeft: 4 })] },
  tinta: { sec: ['Parry', 6, '1 s invencible y 4 s con +50 % de daño (como un parry rosa).', () => { H.shield(1); H.buff('Dmg', 4, '¡Parry!'); P.tnParry = game.t; }],
    ab: ['Superarte', 'Al cambiar de disparo lanzas 3 superdisparos que atraviesan.', () => H.volley(3, 60, '#60a5fa', 'plasma', 0.3, 700, { hitsLeft: 5, r: 10 })],
    ult: ['Pelea de jefes', 'El gran final hace caer 6 explosiones de tinta.', () => H.rain(6, 110, 100, '#93c5fd')] },
  centella: { sec: ['Spin dash', 4, 'Se hace bola y rueda a toda velocidad hacia donde apuntas arrollando a todos.', () => { P.rush = { t: 0.55, total: 0.55, hitT: new Map(), dmg: 50, color: '#60a5fa', speed: 980, ball: true }; sfx('dash'); }],
    ab: ['Anillos', 'La embestida cargada te cura un 10 %.', () => H.heal(0.1)],
    ult: ['Súper forma dorada', 'Te vuelves dorado 10 s con las 7 esmeraldas: invencible, mucho más rápido, +50 % de daño y arrollas todo lo que tocas.', () => { P.superForm = 10; H.shield(10); H.buff('Spd', 10); H.buff('Dmg', 10); H.zone(P, 70, 120, 10, '#fde047', 0, true); H.nova(200, 80, '#fde047', 1); cutin('¡SÚPER FORMA!', 'Las 7 esmeraldas'); }, 'alt'] },
  caballerito: { sec: ['Abismo descendente', 7, 'Caes con fuerza: una onda oscura que daña y aturde.', () => chDiveCast()],
    ab: ['Alma sombría', 'El alma vengativa sale con un tajo de sombra que atraviesa todo.', () => H.volley(1, 90, '#1e293b', 'swordbeam', 0, 800, { hitsLeft: 99, r: 14 })],
    ult: ['Arte del aguijón', 'La danza de espadas suelta 12 tajos en todas direcciones.', () => H.ring(12, 45, '#f8fafc', 'swordbeam')] },
  espina: { sec: ['Hilo de seda', 6, 'Tiras de un hilo que atrae a los enemigos cercanos y los ata.', () => { H.pull(P, 260, 0.8); P.esPull = { t: game.t }; }],
    ab: ['Campo de pinchos', 'La trampa deja un campo de pinchos a tu alrededor.', () => H.zone(P, 130, 40, 4, '#34d399', 0.5)],
    ult: ['Aguja gigante', 'La lluvia de agujas termina con una aguja enorme que lo atraviesa todo.', () => H.volley(1, 300, '#34d399', 'spike', 0, 900, { hitsLeft: 99, r: 14 })] },
  titan: { sec: ['Serie de puñetazos normales', 6, '8 puñetazos de aire hacia delante.', () => H.volley(8, 30, '#fde68a', 'fist', 0.6, 900)],
    ab: ['Onda del picado', 'Al caer del picado sueltas una onda que aturde.', () => H.nova(200, 60, '#fef3c7', 1)],
    ult: ['Puñetazo serio', 'Un único puñetazo en serio hacia donde apuntas: una onda que lo arrasa todo en línea y revienta el final.', () => { for (let k = 1; k <= 6; k++) { const d = k * 110, x = P.x + Math.cos(P.angle) * d, y = P.y + Math.sin(P.angle) * d; later(k * 0.05, () => explosionAt(x, y, 260 * P.wDmg, 120 + k * 15, '#fde68a', k < 6)); } game.shake = 25; game.flash = 0.4; H.say('PUÑETAZO SERIO', '#fde68a'); }, 'alt'] },
  cazador: { sec: ['Disco inteligente', 6, 'Lanzas un disco que persigue y corta a varios enemigos.', () => H.volley(1, 90, '#cbd5e1', 'ytdisc', 0, 700, { hitsLeft: 6, homing: 4, life: 2, r: 10 })],
    ab: ['Camuflaje óptico', 'La red te vuelve invisible 3 s: todos tus golpes son críticos.', () => { P.stealth = Math.max(P.stealth || 0, 3); H.say('Camuflaje', '#94a3b8'); }],
    ult: ['Bomba de muñeca', 'El modo cacería empieza con una explosión enorme a tu alrededor.', () => { H.nova(350, 250, '#ef4444', 1); ytBomb(P.x, P.y); }] },
  acechador: { sec: ['Aguijón', 5, 'La cola sale disparada hacia delante como una lanza y perfora.', () => xnSting()],
    ab: ['Emboscada', 'Al salir del sigilo, 4 s con +50 % de daño.', () => H.buff('Dmg', 4, 'Emboscada')],
    ult: ['La reina', 'Llegan 3 acechadores que luchan contigo 10 s.', () => H.clones(3, 10)] },
  guerrero: { sec: ['Teletransportación', 6, 'Dos dedos en la frente: apareces donde apuntas.', () => H.dash(350, 40, '#facc15')],
    ab: ['Kaioken', 'La onda de energía te da 5 s de Kaioken: más daño y velocidad.', () => { H.buff('Dmg', 5, '¡Kaioken!'); H.buff('Spd', 5); }],
    ult: ['Súper guerrero', 'Te transformas en súper guerrero dorado 12 s: más daño, más rápido atacando y una onda de energía al transformarte.', () => { H.buff('Dmg', 12, '¡Súper guerrero!'); H.buff('Rate', 12); H.buff('Spd', 12); H.nova(260, 120, '#facc15', 1); }, 'alt'] },
  prodigio: { sec: ['Smash de aire', 6, '3 ondas de aire enormes que atraviesan.', () => { dkFlickFx(P); H.volley(3, 70, '#a3e635', 'air', 0.4, 800, { hitsLeft: 5, r: 14, ox: P.x, oy: P.y }); }],
    ab: ['Full Cowl', 'El golpe al 100 % te envuelve en rayos verdes: 5 s más rápido.', () => H.buff('Spd', 5, 'Full Cowl')],
    ult: ['Plus Ultra', 'El golpe definitivo suelta además una onda gigante a tu alrededor.', () => H.nova(320, 200, '#86efac', 1.2)] },
  boxeador: { sec: ['Puño divergente', 5, 'Un golpe con retraso que explota en el enemigo más cercano.', () => { const t = H.near(200); bxDivergentFx(t); H.boom(t, 90, 110, EF_MALD); }],
    ab: ['Destello negro', 'El destello oscuro suelta una onda roja y negra.', () => H.nova(130, 60, '#dc2626', 0.4)],
    ult: ['Desmantelar', 'La forma maldita empieza con 16 cortes en todas direcciones.', () => H.ring(16, 60, '#ef4444', 'cut', 800, { hitsLeft: 4 })] },
  explorador: { sec: ['Bomba', 6, 'Lanzas una bomba azul donde apuntas.', () => H.boom(H.aim(320), 120, 110, '#3b82f6')],
    ab: ['Rayo de la espada', 'Al girar, la espada lanza un rayo de luz (como con la vida llena).', () => H.volley(1, 80, '#93c5fd', 'swordbeam', 0, 800, { hitsLeft: 6, r: 12 })],
    ult: ['Flechas de luz', 'La lluvia de flechas acaba con 9 flechas de luz en abanico.', () => H.volley(9, 60, '#fde68a', 'arrowp', 0.8, 1200, { hitsLeft: 3 })] },
  shinobi: { sec: ['Rasengan', 6, 'Una esfera de viento que explota en el enemigo más cercano.', () => { const t = H.near(220); rfx({ k: 'rasboom', x: t.x, y: t.y, R: 110, life: 0.95 }); H.boom(t, 110, 140, EF_RASEN); }],
    ab: ['Multiclones', 'Los clones vienen con 2 clones más.', () => H.clones(2, 8)],
    ult: ['Modo sabio', '10 s con +50 % de daño y te curas un 30 %.', () => { H.buff('Dmg', 10, 'Modo sabio'); H.heal(0.3); }] },
  tronador: { sec: ['Llamar al rayo', 6, 'Caen 5 rayos sobre los enemigos más cercanos.', () => H.bolts(5, 60)],
    ab: ['Martillo giratorio', 'Al invocar rayos, el martillo gira y golpea a tu alrededor.', () => H.nova(140, 50, '#93c5fd', 0.6)],
    ult: ['Bifrost', 'La tormenta divina abre el Bifrost donde apuntas: una explosión enorme.', () => H.boom(H.aim(450), 220, 300, '#c4b5fd')] },
  armadura: { sec: ['Unirrayo', 8, 'Un rayo del pecho que lo atraviesa todo.', () => { slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 0, range: rayClip(P.x, P.y, P.angle, 820), t: 0, life: 0.6, style: 'uni', color: '#bae6fd' }); H.volley(1, 70, '#bae6fd', 'laser', 0, 1600, { hitsLeft: 99, r: 14, life: 0.5 }); }],
    ab: ['Más misiles', 'Los micromisiles vienen con 6 misiles teledirigidos más.', () => H.volley(6, 40, '#f97316', 'missile', 1.0, 500, { homing: 6, boom: { r: 60, k: 0.6 }, life: 2.5 })],
    ult: ['Traje final', 'Con el rayo de energía, 3 s invencible y caen 5 misiles del cielo.', () => { H.shield(3); H.rain(5, 130, 110, '#f97316'); }] },
  elastico: { sec: ['Gatling de goma', 6, '12 puñetazos de goma muy rápidos.', () => H.volley(12, 25, '#fcd9b6', 'fist', 1.0, 900)],
    ab: ['Segunda marcha', 'La ráfaga elástica te pone en segunda marcha 5 s: más rápido en todo.', () => { H.buff('Spd', 5, 'Gear 2'); H.buff('Rate', 5); }],
    ult: ['Quinta marcha', 'Te vuelves blanco y libre 10 s: +50 % de daño, más rápido y una onda que aturde a todos alrededor.', () => { H.buff('Dmg', 10, '¡Gear 5!'); H.buff('Spd', 10); H.nova(260, 100, '#f8fafc', 1.2); }, 'alt'] },
  cadena: { sec: ['Teletransporte infernal', 4, 'Desapareces entre llamas y reapareces donde apuntas; al llegar quemas y aturdes a los que tengas cerca.', () => { H.tele(420, '#f97316'); H.nova(110, 35, '#f97316', 0.5); }],
    ab: ['Lanza ardiente', 'Al lanzar la cadena estalla fuego a tu alrededor que aturde.', () => H.nova(130, 40, '#f97316', 0.6)],
    ult: ['Fatality', 'El aliento de fuego hace caer 5 explosiones de fuego.', () => H.rain(5, 150, 100, '#f97316')] },
  hechicero: { sec: ['Látigo eldritch', 5, 'Un látigo de energía naranja que atraviesa.', () => H.volley(1, 90, '#fb923c', 'rune', 0, 1300, { hitsLeft: 4, r: 10 })],
    ab: ['Escudos de Seraphim', 'El portal te protege 1,5 s.', () => H.shield(1.5)],
    ult: ['Ojo del tiempo', 'Al detener el tiempo, todos en pantalla se quedan 3 s más quietos.', () => H.stun(650, 3, '#4ade80')] },
  mercenario: { sec: ['Granada sorpresa', 6, '¿De dónde ha sacado eso? Una granada donde apuntas.', () => H.boom(H.aim(350), 110, 100, '#f97316')],
    ab: ['Chimichanga', 'Al cambiar de arma te comes una chimichanga: curas un 20 %.', () => H.heal(0.2)],
    ult: ['Cuarta pared', 'Rompe la cuarta pared: caen 8 explosiones sobre los enemigos.', () => H.rain(8, 100, 90, '#ef4444')] },
  velocista: { sec: ['Bomba de pulso', 8, 'Pegas una bomba al enemigo más cercano y explota.', () => H.boom(H.near(300), 130, 160, EF_PULSO)],
    ab: ['Parpadeo doble', 'Al parpadear, parpadeas otra vez hacia donde apuntas.', () => H.dash(220, 30, '#38bdf8')],
    ult: ['¡Ya está aquí la caballería!', 'Al rebobinar, curas un 40 % y disparas más rápido 6 s.', () => { H.heal(0.4); H.buff('Rate', 6); }] },
  paladin: { sec: ['Carga', 8, 'Cargas hacia delante con el martillo por delante: arrastras a todos los que pillas y los estampas.', () => H.charge(480, 90, '#f59e0b', { sp: 560, stun: 1.2, onEnd: () => H.nova(120, 50, '#f59e0b', 0.8) })],
    ab: ['Barrera reforzada', 'Al levantar la barrera curas un 15 %.', () => H.heal(0.15)],
    ult: ['Martillazo final', 'El golpe sísmico va con una onda gigante que aturde 2 s.', () => H.nova(320, 150, '#fde68a', 2)] },
  pilota: { sec: ['Matriz de defensa', 7, '2 s sin recibir daño: un cono rosa delante de ti se come las balas enemigas.', () => dvMatrix()],
    ab: ['Micromisiles', 'Los propulsores sueltan 8 micromisiles.', () => H.volley(8, 30, '#f472b6', 'missile', 1.2, 500, { homing: 5, boom: { r: 50, k: 0.5 }, life: 2 })],
    ult: ['¡A por todas!', 'La autodestrucción suelta además una onda enorme que aturde.', () => H.nova(320, 200, '#f472b6', 1)] },
  tirano: { sec: ['Empuje de la Fuerza', 6, 'Empujas lejísimos a todos los que tienes alrededor.', () => { H.nova(220, 40, '#ef4444', 0.8, 260); rings.pop(); rfx({ k: 'empuje', x: P.x, y: P.y, R: 225, life: 0.75, col: '255,96,84', sd: Math.floor(Math.abs(P.x + P.y)) % 90 }); }],
    ab: ['Estrangulamiento', 'La espada giratoria deja a todos los cercanos ahogándose 1,5 s.', () => H.stun(250, 1.5, '#ef4444')],
    ult: ['Relámpagos de la Fuerza', 'El agarre oscuro suelta 8 relámpagos.', () => H.bolts(8, 80)] },
  paragon: { sec: ['Soplido helado', 7, 'Soplas y congelas a todos en la zona donde apuntas.', () => { H.zone(H.aim(250), 160, 20, 4, '#bae6fd', 2); zones[zones.length - 1].fx = 'pgfrost'; }],
    ab: ['Visión triple', 'La visión térmica dispara 3 rayos.', () => H.volley(3, 60, '#ef4444', 'laser', 0.3, 1600, { hitsLeft: 6 })],
    ult: ['Puño de acero', 'El vuelo supersónico acaba con un puñetazo que revienta la zona donde apuntas.', () => H.boom(H.aim(450), 250, 350, '#60a5fa')] },
  aracnido: { sec: ['Bomba de telaraña', 6, 'Una telaraña donde apuntas que deja pegados a los enemigos.', () => H.zone(H.aim(300), 130, 10, 5, '#f8fafc', 3)],
    ab: ['Sentido arácnido', 'Al balancearte, 1,2 s sin recibir daño.', () => H.shield(1.2)],
    ult: ['Universo arácnido', 'Llegan 3 arácnidos de otros universos durante 10 s.', () => H.clones(3, 10)] },
  cibernetico: { sec: ['Hackeo rápido', 6, 'Cortocircuitas a los 4 enemigos más cercanos.', () => { cyHackFx(P); H.bolts(4, 50); }],
    ab: ['Ojos Kiroshi', 'El implante además te hace disparar más rápido 5 s.', () => H.buff('Rate', 5)],
    ult: ['Sandevistan al máximo', 'La sobrecarga te da 8 s de velocidad y cadencia extra.', () => { H.buff('Spd', 8); H.buff('Rate', 8); }] },
  cientifico: { sec: ['Cohetes de bolsillo', 7, '3 cohetes teledirigidos.', () => H.volley(3, 60, '#4ade80', 'missile', 0.4, 600, { homing: 5, boom: { r: 70, k: 0.7, col: EF_PORTAL }, life: 2.5 })],
    ab: ['Portal personal', 'Además del portal, tú también saltas por uno donde apuntas.', () => H.dash(380, 0, '#4ade80')],
    ult: ['¡Soy un pepinillo!', 'La dimensión verde te convierte en pepinillo 8 s: +50 % de daño.', () => H.buff('Dmg', 8, '¡Pepinillo!')] },
  voltio: { sec: ['Perro cohete', 8, 'Te subes al perro cohete: más rápido 4 s y 1 s invencible.', () => vlRush()],
    ab: ['Arma copiada', 'La hoja metálica viene con 3 disparos de arma copiada.', () => H.volley(3, 50, '#facc15', 'buster', 0.5, 800)],
    ult: ['Disparo cargado final', 'La megacarga acaba con un disparo gigante que lo atraviesa todo.', () => H.volley(1, 400, '#67e8f9', 'buster', 0, 900, { r: 26, hitsLeft: 99 })] },
  saltarin: { sec: ['Champiñón', 12, 'Te comes un champiñón: curas un 30 % y pegas más 5 s.', () => { H.heal(0.3); H.buff('Dmg', 5, '¡Champiñón!'); P.champT = game.t; rfx({ k: 'mhongo', x: P.x, y: P.y, q: P, life: 1.25 }); kfx({ k: 'mhrato', x: P.x, y: P.y, q: P, life: 5.2 }); }],
    ab: ['Pisotón triple', 'El salto aplastante suelta una onda que aturde.', () => H.nova(150, 60, '#ef4444', 0.8)],
    ult: ['Flor de fuego', 'La superestrella lanza 16 bolas de fuego.', () => H.ring(16, 40, '#f97316', 'fireball')] },
  gloton: { sec: ['Copia: espada', 6, 'Un espadazo giratorio a tu alrededor.', () => { H.nova(140, 60, '#f472b6', 0.3); rfx({ k: 'espadazo', x: P.x, y: P.y, q: P, a: P.angle, R: 140, life: 0.55, col: '#f472b6' }); }],
    ab: ['Estrella escupida', 'Al aspirar escupes una estrella que lo atraviesa todo.', () => H.volley(1, 150, '#fde047', 'starwave', 0, 700, { r: 16, hitsLeft: 6 })],
    ult: ['Supercopia', 'El gran banquete hace caer 6 explosiones.', () => H.rain(6, 100, 100, '#f472b6')] },
  cazadora: { sec: ['Supermisil', 5, 'Un supermisil teledirigido que explota fuerte.', () => H.volley(1, 150, '#f97316', 'missile', 0, 700, { homing: 5, boom: { r: 90, k: 1 }, life: 2.5, r: 9 })],
    ab: ['Bomba de energía', 'La esfera deja una bomba que explota a tu alrededor.', () => H.boom(P, 140, 100, '#fde047')],
    ult: ['Rayo de hielo', 'La lluvia de misiles va con 12 rayos de hielo que congelan.', () => H.ring(12, 40, '#bae6fd', 'ice', 1200, { frost: 2 })] },
  anima: { sec: ['¡ORA ORA!', 6, 'Una ráfaga de 10 puñetazos del espíritu hacia delante.', () => { H.volley(10, 25, '#c084fc', 'fist', 0.6, 900); rfx({ k: 'ora', x: P.x, y: P.y, q: P, life: 0.75 }); }],
    ab: ['Dedo estelar', 'La ráfaga acaba con un dedo que se estira y perfora.', () => H.volley(1, 120, '#c084fc', 'laser', 0, 1500, { hitsLeft: 4 })],
    ult: ['Mundo detenido', 'Al parar el tiempo curas un 20 % y pegas un 50 % más 6 s.', () => { H.heal(0.2); H.buff('Dmg', 6); }] },
  infinito: { sec: ['Rojo inverso', 7, 'Una bola roja que repele y aplasta todo lo que toca.', () => H.volley(1, 200, '#ef4444', 'redorb', 0, 800, { r: 18, hitsLeft: 99, knock: 120 })],
    ab: ['Azul doble', 'El azul atrae también a los enemigos de donde apuntas.', () => H.pull(H.aim(400), 200, 0.8)],
    ult: ['Púrpura hueco', 'Juntas el azul y el rojo y disparas una bola púrpura enorme que borra todo lo que encuentra a su paso.', () => { H.volley(1, 0, '#a855f7', 'gjpurple', 0, 560, { r: 46, hitsLeft: 9999, life: 2.2 })   /* el daño lo hace gjPurpleKill: borra a todos y a los jefes les quita una fase */; game.flash = 0.3; game.shake = 14; H.say('Púrpura hueco', '#c084fc'); }, 'alt'] },
  respiro: { sec: ['Danza del dios del fuego', 7, '10 tajos de fuego en todas direcciones.', () => { H.ring(10, 50, '#f97316', 'fire'); rfx({ k: 'danzafuego', x: P.x, y: P.y, q: P, a: P.angle, R: 105, life: 0.6 }); }],
    ab: ['Gota de lluvia', 'La danza del agua te lleva de un salto donde apuntas cortando.', () => H.dash(250, 60, '#38bdf8')],
    ult: ['Hinokami Kagura', 'El dragón de agua te envuelve en fuego 8 s: más daño y quemas a los cercanos.', () => { H.buff('Dmg', 8, 'Hinokami Kagura'); H.zone(P, 150, 60, 8, '#f97316', 0, true); }] },
  verdugo: { sec: ['BFG', 12, 'Una bola verde enorme que lo atraviesa todo y explota.', () => { P.bfgT = game.t + 1; P.recoil = 1; H.volley(1, 300, '#4ade80', 'plasma', 0, 500, { r: 24, hitsLeft: 999, bfg: 1, boom: { r: 150, k: 1, col: EF_BFG } }); }],
    ab: ['Lanzallamas del hombro', 'La motosierra viene con un lanzallamas a tu alrededor 3 s.', () => H.zone(P, 140, 50, 3, '#f97316', 0, true)],
    ult: ['Espada del Crisol', 'La furia empieza con un tajo rojo enorme alrededor.', () => H.nova(260, 250, '#ef4444', 1)] },
  huesos: { sec: ['Cañón calavera', 7, 'Un rayo blanco enorme que lo atraviesa todo.', () => snCannon()],
    ab: ['Alma azul', 'Los huesos del suelo dejan a los cercanos sin poder moverse 1,5 s.', () => H.stun(250, 1.5, '#3b82f6')],
    ult: ['Osario', 'El mal rato lanza 20 huesos en todas direcciones.', () => H.ring(20, 40, '#f8fafc', 'bone')] },
  karateka: { sec: ['Puño del dragón', 6, 'Un gancho ascendente de fuego que golpea alrededor.', () => { H.nova(110, 90, '#f97316', 0.6); rfx({ k: 'gdragon', x: P.x, y: P.y, q: P, a: P.angle, R: 110, life: 0.85 }); }],
    ab: ['Bola de energía extra', 'Las técnicas vienen con una bola de energía.', () => H.volley(1, 90, '#60a5fa', 'hadou', 0, 560, { r: 14, hitsLeft: 2 })],
    ult: ['Espíritu del guerrero', 'La onda definitiva te da +50 % de daño 8 s.', () => H.buff('Dmg', 8, 'Espíritu del guerrero')] },
  minero: { sec: ['Arco', 4, 'Disparas una flecha que atraviesa a 2 enemigos.', () => { H.volley(1, 70, '#a16207', 'arrowp', 0, 1100, { hitsLeft: 2 }); rfx({ k: 'arquero', x: P.x, y: P.y, q: P, life: 0.5 }); }],
    ab: ['Poción de curación', 'Al construir te bebes una poción: curas un 15 %.', () => H.heal(0.15)],
    ult: ['Creeper amigo', 'Con la fortaleza aparece un creeper que explota donde apuntas.', () => H.boom(H.aim(300), 150, 220, '#16a34a')] },
  caos: { sec: ['Control del tiempo', 9, 'Paras el tiempo de todos en pantalla 2 s.', () => { H.stun(500, 2, '#fde047'); rings.pop(); kfx({ k: 'shreloj', x: P.x, y: P.y, life: 2 }); rfx({ k: 'shtiempo', x: P.x, y: P.y, life: 2 }); }],
    ab: ['Lanzas extra', 'El control del caos lanza 5 lanzas más.', () => H.volley(5, 50, '#fde047', 'chaos', 0.6, 900)],
    ult: ['Súper forma oscura', 'La explosión del caos te deja 4 s invencible y +50 % de daño 6 s.', () => { H.shield(4); H.buff('Dmg', 6); }] },
  come: { sec: ['Fruta', 10, 'Te comes una cereza: curas un 25 %.', () => { H.heal(0.25); rfx({ k: 'crecida', x: P.x, y: P.y, q: P, life: 1, fr: 1 }); }],
    ab: ['Fantasmas asustados', 'Al comer, los enemigos cercanos se quedan quietos 1 s.', () => H.stun(260, 1, '#3b82f6')],
    ult: ['Ñam gigante', 'La superpastilla viene con un mordisco gigante a tu alrededor.', () => H.nova(220, 120, '#facc15', 1)] },
  remolino: { sec: ['Caja de nitro', 7, 'Lanzas una caja verde que explota.', () => { const q = H.aim(250); H.boom(q, 110, 150, '#22c55e'); rfx({ k: 'nitro', x: q.x, y: q.y, life: 1.1 }); }],
    ab: ['Frutas extra', 'La caja de TNT te cura un 10 %.', () => H.heal(0.1)],
    ult: ['Máscara protectora', 'El supertornado te hace invencible 3 s más.', () => H.shield(3)] },
  espartano: { sec: ['Espadas del caos', 6, 'Las espadas encadenadas giran a tu alrededor quemando.', () => { H.nova(160, 70, '#f97316', 0.4); H.zone(P, 160, 30, 2, '#f97316', 0, true); zones.push({ type: 'chaosSpin', x: P.x, y: P.y, r: 160, t: 0, life: 2, follow: true }); }],
    ab: ['Escudo guardián', 'Al lanzar o llamar el hacha, 1,2 s sin recibir daño.', () => H.shield(1.2)],
    ult: ['Ira de Esparta', 'La furia espartana te cura un 30 % y pegas un 50 % más.', () => { H.heal(0.3); H.buff('Dmg', 8); }] },
  hermano: { sec: ['Intercambio', 6, 'Una palmada y apareces donde apuntas.', () => aoDashSwap()],
    ab: ['Mejor amigo', 'La palmada llama a un compañero 8 s.', () => H.clones(1, 8)],
    ult: ['Destello negro doble', 'El mejor amigo llega con una onda roja y negra enorme.', () => { const n = rings.length; H.nova(200, 200, '#dc2626', 1); rings.splice(n, 2); bxBlackFlashFx([{ x: P.x + Math.cos(P.angle) * 30, y: P.y + Math.sin(P.angle) * 30 }]); rkRing(P.x, P.y, 20, 200, 0.5, 8, '220,38,38', 5); }] },
  cazaespectros: { sec: ['Trampa extra', 8, 'Una trampa donde apuntas que atrapa y daña.', () => { H.zone(H.aim(300), 110, 40, 4, '#fde047', 3); zones[zones.length - 1].fx = 'gbtrap'; }],
    ab: ['Bomba de limo', 'La trampa suelta además limo verde que frena.', () => H.zone(P, 140, 25, 5, '#84cc16', 1.5)],
    ult: ['Hombre de malvavisco', 'Al cruzar los rayos cae del cielo el hombre de malvavisco gigante donde apuntas y revienta en una explosión de nube pegajosa.', () => { const m = H.aim(450); zones.push({ type: 'mallow', x: m.x, y: m.y, r: 200, t: 0, life: 2.2, hit: false, dmg: 300 * P.wDmg }); H.say('¡Hombre de malvavisco!', '#f8fafc'); }] },
  conejo: { sec: ['¿Qué hay de nuevo, viejo?', 8, 'Despistas a todos los cercanos: se quedan quietos 1,5 s.', () => { H.stun(200, 1.5, '#ffb25e'); rfx({ k: 'cronch', x: P.x, y: P.y, q: P, life: 1.5 }); }],
    ab: ['Dinamita', 'Al salir del túnel dejas un cartucho de dinamita.', () => H.boom(H.aim(250), 120, 140, '#ef4444')],
    ult: ['Piano', 'Con los yunques también caen 4 pianos.', () => H.rain(4, 200, 90, '#111827')] },
  aventurero: { sec: ['Mochila', 8, 'Sacas algo útil de la mochila: curas un 15 % y 1 s invencible.', () => { H.heal(0.15); H.shield(1); P.avBag = game.t; }],
    ab: ['Espada de sangre de demonio', 'El salto heroico lanza un tajo rojo que atraviesa.', () => H.volley(1, 90, '#ef4444', 'swordbeam', 0, 800, { hitsLeft: 5, r: 12 })],
    ult: ['¡Hora de aventuras!', 'La espada de hierba suelta una onda dorada que aturde.', () => H.nova(220, 120, '#fde047', 1)] },
  gema: { sec: ['Curación mágica', 10, 'Curas un 35 % de la vida.', () => { H.heal(0.35); gmHealFx(); }],
    ab: ['Burbuja empujadora', 'La burbuja empuja y aturde a los de alrededor.', () => H.nova(160, 30, '#f472b6', 0.8, 200)],
    ult: ['Fusión', 'Te fusionas 10 s: +50 % de daño, más velocidad y te curas un 30 %.', () => { H.buff('Dmg', 10, '¡Fusión!'); H.buff('Spd', 10); H.heal(0.3); }, 'alt'] },
  garras: { sec: ['Lanzamiento rápido', 7, 'Te lanzan como una bala hacia donde apuntas arrastrando a quien pillas.', () => H.charge(420, 90, '#cbd5e1', { sp: 800 })],
    ab: ['Factor curativo', 'La embestida te cura un 20 %.', () => H.heal(0.2)],
    ult: ['Berserker', 'El frenesí te da además velocidad y cadencia 8 s.', () => { H.buff('Spd', 8); H.buff('Rate', 8); }] },
  rayo: { sec: ['Derrape', 5, 'Un derrape que golpea a todos alrededor.', () => { H.nova(140, 60, '#efe6da', 0.4); rfx({ k: 'derrape', x: P.x, y: P.y, q: P, a: P.angle, life: 1.5 }); }],
    ab: ['¡Kachow!', 'El turbo empieza con un ¡Kachow! que deja quietos a los cercanos.', () => { H.stun(200, 1, '#fde047'); H.say('¡KACHOW!', '#fde047'); }],
    ult: ['Pista de fuego', 'Con la velocidad de campeón dejas fuego a tu alrededor 6 s.', () => H.zone(P, 150, 60, 6, '#f97316', 0, true)] },
  esponja: { sec: ['Pompa gigante', 6, 'Una pompa enorme que va despacio y aplasta todo.', () => H.volley(1, 120, '#bae6fd', 'bubble', 0, 400, { r: 24, hitsLeft: 99, remate: 'zhpompa' })],
    ab: ['Cangreburger', 'El kárate te deja con hambre: curas un 15 %.', () => H.heal(0.15)],
    ult: ['Cazar medusas', 'Las pompas gigantes sueltan un enjambre de medusas que electrocutan a 8 enemigos.', () => { H.bolts(8, 70); H.say('¡A cazar medusas!', '#f9a8d4'); }] },
  verde: { sec: ['Lanzar roca', 6, 'Arrancas un trozo de suelo y lo lanzas: al chocar se rompe en pedazos.', () => hkRip() || H.volley(1, 160, '#78716c', 'rock', 0, 600, { r: 20, hitsLeft: 3, boom: { r: 90, k: 1 }, shatter: 8 })],
    ab: ['Aterrizaje sísmico', 'El gran salto acaba con una onda que aturde.', () => H.nova(200, 80, '#22c55e', 1)],
    ult: ['¡Aplastar!', 'El aplauso de trueno te deja +50 % de daño 8 s.', () => H.buff('Dmg', 8, '¡APLASTAR!')] },
  gyro: { sec: ['Escaneo', 8, 'La rotación escanea a los cercanos: se quedan quietos 1 s.', () => H.stun(260, 1, '#4ade80')],
    ab: ['Bola extra', 'Las ondas vienen con 2 bolas más lanzadas.', () => H.volley(2, 60, '#4ade80', 'sball', 0.4, 640, { hitsLeft: 4, r: 9 })],
    ult: ['Rotación áurea', 'El Ball Breaker te da +50 % de daño 6 s.', () => H.buff('Dmg', 6)] },
};
const EVO_KEEP = {"centella": ["sec", "ult"], "minero": ["sec", "ult"], "guerrero": ["sec", "ab", "ult"], "shinobi": ["sec", "ult"], "elastico": ["sec", "ab", "ult"], "infinito": ["sec", "ult"], "cadena": ["sec", "ult"], "huesos": ["sec", "ab"], "mercenario": ["ab", "ult"], "hechicero": ["ult"], "saltarin": ["sec", "ult"], "cientifico": ["ab", "ult"], "rayo": ["ab"], "tronador": ["ult"], "cibernetico": ["ult"], "verdugo": ["sec"], "gema": ["ult"], "respiro": ["ult"], "gyro": ["sec"], "caballerito": ["sec"], "tinta": ["sec"], "velocista": ["sec"], "paladin": ["sec"], "armadura": ["sec"], "aracnido": ["ult"], "explorador": ["sec", "ab"], "cazador": ["sec", "ab", "ult"], "acechador": ["ult"], "boxeador": ["sec"], "prodigio": ["ab"], "hermano": ["sec"], "anima": ["ab"], "karateka": ["sec"], "garras": ["sec"], "caos": ["ult"], "come": ["sec"], "remolino": ["sec"], "espartano": ["sec"], "conejo": ["sec", "ult"], "aventurero": ["ab"], "esponja": ["ab", "ult"], "verde": ["sec"], "kaiju": ["ult"], "sombra": ["sec"], "titan": ["sec", "ult"], "pilota": ["sec"], "tirano": ["sec", "ult"], "voltio": ["sec"], "gloton": ["sec"], "cazadora": ["sec"], "cazaespectros": ["ult"]};
// mejoras únicas de verdad (habilidad C nueva y mejora de la habilidad) para los personajes que no tenían
const scareNear = R => { for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < R * R) e.scared = 3; rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.5, color: '#e5e7eb' }); };
const quickBeam = (pal, mult, wide, t, twin) => { P.breath = { phase: 'charge', t: 0.35, total: 0.35, fireT: t, ang: P.angle, tick: 0, len: 0, mult, wide, pal, maxLen: 1200, twin, eye: twin ? P.r * 0.55 : P.r + 4, taper: twin ? undefined : 110 }; };
function brolyBeam() { P.breath = { phase: 'charge', t: 0.45, total: 0.45, fireT: 1.5, ang: P.angle, tick: 0, len: 0, mult: 1.6, wide: 2.2, pal: 'green', maxLen: 1300, eye: P.r + 4, taper: 130 }; }   // sale de la boca, en cono
Object.assign(EVO, {
  recluta: { sec: ['Granada', 6, 'Lanzas una granada que explota donde apuntas.', () => H.boom(H.aim(380), 120, 90, '#f97316')], ab: ['Barricada con pinchos', 'Delante de la barricada salen pinchos que dañan.', () => H.zone(H.aim(90), 80, 30, 7, '#a16207')] },
  escopetera: { sec: ['Cartucho de dragón', 7, 'Un disparo de 7 bolas de fuego en abanico que queman.', () => { H.volley(7, 25, '#fb923c', 'fireball', 0.9, 700, { burn: 10 }); { const s = salidaDe(P); rfx({ k: 'kzdrag', x: s ? s.x : P.x + Math.cos(P.angle) * 26, y: s ? s.y : P.y + Math.sin(P.angle) * 26, a: P.angle, life: 0.85 }); } }], ab: ['Salida en llamas', 'La embestida deja fuego donde empiezas.', () => H.zone(P, 90, 40, 3, '#fb923c')] },
  mago: { sec: ['Bola de fuego', 5, 'Una bola de fuego que explota.', () => H.volley(1, 80, '#f97316', 'fireball', 0, 600, { boom: { r: 110, k: 1 }, r: 14 })], ab: ['Tormenta doble', 'La tormenta arcana suelta 4 rayos más.', () => H.bolts(4, 40)] },
  rockera: { sec: ['Amplificador', 9, 'Dejas un altavoz en el suelo que aturde y daña a los de alrededor 5 s.', () => { H.zone(P, 160, 30, 5, '#f472b6', 0.5); const z = zones[zones.length - 1], a = P.angle + (Math.cos(P.angle) < 0 ? -1.25 : 1.25), d = Math.min(74, rayClip(P.x, P.y, a, 96) - 22); Object.assign(z, { fx: 'amp', tick: 0.21, ax: 0, ay: 0 }); if (d > 10) { z.x += Math.cos(a) * d; z.y += Math.sin(a) * d; } sfx('ampli'); }], ab: ['Solo eléctrico', 'El solo suelta rayos a 3 enemigos.', () => H.bolts(3, 35)] },
  mono: { sec: ['Piel de plátano', 5, 'Tiras una piel de plátano: los que la pisan resbalan y se quedan quietos.', () => { H.zone(H.aim(300), 60, 0, 6, '#fde047', 2); zones[zones.length - 1].fx = 'dmbanana'; }], ab: ['Dardos dobles', 'El triple dardo suelta 3 dardos más hacia delante.', () => H.volley(3, 15, '#84cc16', 'dmdart', 0.4, 800)] },
  chef: { sec: ['Tarta voladora', 6, 'Lanzas una tarta de nata que explota y deja a los enemigos pringados y lentos.', () => { const t = H.aim(350); cfPieFx(t); later(0.32, () => { cfPieSplat(t.x, t.y); H.boom(t, 100, 50, EF_NATA); H.zone(t, 100, 0, 4, '#fef3c7', 0.8); zones[zones.length - 1].fx = 'cream'; }); }], ab: ['Sartén al rojo', 'El sartenazo quema alrededor.', () => H.nova(110, 20, '#f97316', 0)] },
  forjadora: { sec: ['Jaula de energía', 8, 'Una jaula verde atrapa 2 s a todos los cercanos.', () => { for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (200 + e.r) ** 2) stun(e, 2); P.glCage = { t: game.t, x: P.x, y: P.y }; sfx('magic'); }], ab: ['Puños extra', 'Al crear un objeto también lanzas 2 puños de energía.', () => H.volley(2, 40, '#4ade80', 'fist', 0.4, 650, { hitsLeft: 3, r: 12 })] },
  jardinero: { sec: ['Seta venenosa', 7, 'Plantas una seta que suelta una nube venenosa y frena.', () => { H.zone(H.aim(300), 110, 30, 6, '#a855f7', 0.4); zones[zones.length - 1].fx = 'shroom'; }], ab: ['Brote gigante', 'El silbato también lanza un brote enorme que atraviesa.', () => H.volley(1, 70, '#4ade80', 'plasma', 0, 600, { r: 16, hitsLeft: 5 })] },
  motosierra: { sec: ['Sierra lanzada', 5, 'Lanzas una sierra que va y vuelve cortando todo.', () => H.volley(1, 60, '#cbd5e1', 'sawblade', 0, 600, { hitsLeft: 99, r: 16, boomer: true, dist: 0, range: 350, life: 3 })], ab: ['Peonza ígnea', 'Al girar dejas un aro de fuego que te sigue.', () => H.zone(P, 120, 40, 3, '#f97316', 0, true)] },
  escarcha: { sec: ['Muro de hielo', 7, 'Un bloque de hielo donde apuntas que deja quietos a los que pilla.', () => H.zone(H.aim(200), 140, 10, 5, '#bae6fd', 2)], ab: ['Esquirlas', 'La zona helada suelta 10 esquirlas alrededor.', () => H.ring(10, 20, '#bae6fd', 'ice')] },
  tahur: { sec: ['Bolas de oro', 6, 'Lanzas 5 bolas de oro en abanico que atraviesan.', () => H.volley(5, 30, '#facc15', 'hqball', 0.8, 800, { hitsLeft: 3, ace: true })], ab: ['Racha de suerte', 'Tirar del pachinko te da 4 s de +50 % de daño.', () => H.buff('Dmg', 4, '¡Suerte!')] },
  mancha: { sec: ['Globo de pintura', 5, 'Un globo de pintura que explota donde apuntas.', () => H.boom(H.aim(380), 110, 60, EF_PINTA)], ab: ['Salida salpicando', 'Al salir de la pintura salpicas y empujas a los de alrededor.', () => H.nova(120, 30, '#22d3ee', 0.3)] },
  lobo: { sec: ['Mordisco', 5, 'Saltas hacia delante y muerdes a lo que pillas.', () => { H.dash(220, 60, '#9ca3af'); const e = nearestEnemy(P.x, P.y, 90) || P; rfx({ k: 'mordisco', x: e.x, y: e.y, a: P.angle, R: 62, life: 0.46, col: '#b9c2d4' }); }], ab: ['Aullido aterrador', 'El aullido hace huir de miedo a los enemigos cercanos.', () => scareNear(300)] },
  demonio: { sec: ['Bola de azufre', 6, 'Una bola de fuego infernal que explota y quema.', () => H.volley(1, 70, '#f97316', 'fireball', 0, 550, { boom: { r: 120, k: 1 }, r: 14, burn: 12 })], ab: ['Pacto de sangre', 'Abrir el círculo te cura un 10 %.', () => H.heal(0.1)] },
  topo: { sec: ['Trampa de túnel', 7, 'Abres un agujero donde apuntas: los que caen se quedan atrapados.', () => { H.zone(H.aim(300), 100, 35, 5, '#78350f', 2); zones[zones.length - 1].fx = 'zhpozo'; }], ab: ['Montaña de tierra', 'Al excavar o salir, la tierra empuja y aturde alrededor.', () => H.nova(140, 40, '#a16207', 0.6)] },
  psiquico: { sec: ['Barrera psíquica', 9, 'Una barrera mental te hace invulnerable 2,5 s.', () => { H.shield(2.5); rings.push({ x: P.x, y: P.y, r: 0, max: 60, t: 0, life: 0.4, color: '#c084fc' }); }], ab: ['Telequinesis lejana', 'También atraes a los enemigos de donde apuntas.', () => H.pull(H.aim(350), 220, 0.6)] },
  embaucador: { sec: ['Patada especial', 6, 'Una patada voladora "especial" hacia donde apuntas.', () => { const sx = P.x, sy = P.y; H.dash(200, 70, '#f9a8d4'); P.rgKick = { t: game.t, sx, sy, ex: P.x, ey: P.y }; rgKickFx(P); }], ab: ['Masaje relajante', 'Tras soltar el discurso te curas un 12 %.', () => H.heal(0.12)] },
  visor: { sec: ['Rayo doble', 6, 'Dos rayos ópticos rapidísimos que lo atraviesan todo.', () => { H.volley(2, 50, '#ef4444', 'laser', 0.12, 1600, { hitsLeft: 99, life: 0.5, r: 8 }); vsVisorFlash(P, 1); for (const k of [-1, 1]) { const a = P.angle + k * 0.06; slashes.push({ x: P.x, y: P.y, ang: a, arc: 0, range: rayClip(P.x, P.y, a, 820), t: 0, life: 0.55, style: 'uni', color: '#ef4444', w: 13, dy: k * 6 }); } }], ab: ['Rebote múltiple', 'El rebote suelta 6 rayos más en todas direcciones.', () => H.ring(6, 30, '#fca5a5', 'laser')] },
  triplet: { sec: ['Home run', 6, 'Un batazo que lanza un golpe enorme que atraviesa y empuja muy lejos.', () => H.volley(1, 90, '#a16207', 'fist', 0, 700, { r: 18, hitsLeft: 99, knock: 60 })], ab: ['Ritmo', 'El tambor te da 4 s de ataque más rápido.', () => H.buff('Rate', 4, '¡Ritmo!')] },
  giro: { sec: ['Yoyó bomba', 6, 'Lanzas un yoyó que explota al chocar.', () => H.volley(1, 50, '#94a3b8', 'sawblade', 0, 600, { boom: { r: 100, k: 1, col: '#f97316' }, r: 12 })], ab: ['Órbita doble', 'La órbita suelta 8 cuchillas en todas direcciones.', () => H.ring(8, 25, '#cbd5e1', 'sawblade')] },
  segador: { sec: ['Guadaña lanzada', 7, 'Lanzas un tajo morado enorme que lo atraviesa todo.', () => H.volley(1, 80, '#a855f7', 'swordbeam', 0, 650, { r: 30, hitsLeft: 99, life: 0.8 })], ab: ['Robar almas', 'La siega te cura un 8 %.', () => H.heal(0.08)] },
  capitan: { sec: ['Lanza de trueno', 7, 'Disparas una lanza explosiva que revienta en área.', () => H.volley(1, 120, '#f97316', 'missile', 0, 700, { boom: { r: 120, k: 1.5 }, r: 8 })], ab: ['Corte giratorio', 'Al engancharte giras cortando a todos alrededor.', () => H.nova(140, 45, '#cbd5e1', 0)] },
  taladro: { sec: ['Taladro lanzado', 6, 'Lanzas un taladro que perfora a todos en línea.', () => H.volley(1, 70, '#22c55e', 'missile', 0, 800, { hitsLeft: 99, r: 10, life: 1, tlDrill: 1 })], ab: ['Espiral', 'La perforación suelta 8 espirales de energía.', () => H.ring(8, 25, '#22c55e', 'plasma')] },
  coloso: { sec: ['Rayo de los ojos', 8, 'Dispara un rayo verde por los ojos durante 1,5 s.', () => quickBeam('green', 0.9, 0.7, 1.5, true)], ab: ['Pisotón doble', 'El pisotón retumba otra vez medio segundo después.', () => later(0.5, () => H.nova(200, 50, '#94a3b8', 0.6))] },
  perrito: { sec: ['Brazo martillo', 6, 'Tu brazo se convierte en un martillo que aplasta donde apuntas.', () => { const t = H.aim(250), n = rings.length; H.boom(t, 120, 80, '#facc15'); if (rings[n]) rings[n].life = 0.4; P.jkHam = game.t; P.jkHx = t.x; P.jkHy = t.y; }], ab: ['Cuerpo elástico', 'Estirarte te protege 1 s.', () => H.shield(1)] },
  arrendajo: { sec: ['Pelotazo', 5, 'Lanzas una pelota que rebota y atraviesa.', () => H.volley(1, 60, '#f8fafc', 'plasma', 0, 750, { r: 10, hitsLeft: 4, bounce: true, life: 1.5, ard: 1 })], ab: ['Carrito turbo', 'El carrito te deja 4 s más rápido.', () => H.buff('Spd', 4)] },
  mapache: { sec: ['Combo de puñetazos', 6, '6 puñetazos de aire hacia delante.', () => H.volley(6, 20, '#a16207', 'fist', 0.5, 800)], ab: ['Rabia de mapache', 'El puñetazo de la muerte te da 4 s de +50 % de daño.', () => H.buff('Dmg', 4)] },
  omni: { sec: ['Lluvia de diamantes', 7, 'Disparas 10 cristales en todas direcciones.', () => H.ring(10, 30, '#22c55e', 'gem')], ab: ['Transformación explosiva', 'Al transformarte sueltas una onda verde.', () => H.nova(160, 40, '#22c55e', 0.5)] },
  furia: { sec: ['Plasma en abanico', 6, '5 bolas de plasma en abanico que explotan.', () => H.volley(5, 30, '#a78bfa', 'plasma', 0.7, 750, { boom: { r: 60, k: 1 } })], ab: ['Rugido', 'Al despegar ruges y aturdes a los cercanos.', () => H.stun(180, 1, '#a78bfa')] },
  sonrisa: { sec: ['Sonrisa de oro', 8, 'Una sonrisa radiante: 5 s de +50 % de daño.', () => H.buff('Dmg', 5, '¡Sonrisa de oro!')], ab: ['Reverencia', 'Tus súbditos hacen una reverencia que empuja a los enemigos.', () => H.nova(150, 35, '#facc15', 0.4)] },
  aura: { sec: ['Ráfaga de aura', 6, 'Lanzas 3 ondas de aura que atraviesan.', () => H.volley(3, 40, '#a855f7', 'cbwave', 0.4, 700, { hitsLeft: 3, r: 10 })], ab: ['Pose ganadora', 'Posar te cura un 10 %.', () => H.heal(0.1)] },
  tusk: { sec: ['Uña perforante', 5, 'Una uña giratoria que lo atraviesa todo.', () => H.volley(1, 90, '#f472b6', 'tnail', 0, 900, { hitsLeft: 99, r: 8 })], ab: ['Agujero espiral', 'Deja un agujero giratorio donde apuntas que atrapa.', () => H.zone(H.aim(250), 90, 45, 3, '#f472b6', 1)] },
  blaster: { sec: ['Bala de combo', 6, 'Un disparo cargado que atraviesa a 5 enemigos.', () => H.volley(1, 90, '#38bdf8', 'plasma', 0, 900, { r: 14, hitsLeft: 5 })], ab: ['Blitz eléctrico', 'El blitz suelta rayos a 3 enemigos.', () => H.bolts(3, 30)] },
  proyector: { sec: ['Fotograma lanzado', 7, 'Lanzas un fotograma de cristal: los que pilla se quedan congelados.', () => { H.zone(H.aim(300), 100, 20, 3, '#7dd3fc', 2); zones[zones.length - 1].fx = 'pjframe'; }], ab: ['24 fotogramas', 'La proyección te deja 3 s más rápido.', () => H.buff('Spd', 3)] },
  impostor: { sec: ['Apagar las luces', 10, 'Saboteas las luces: los enemigos cercanos se quedan desorientados 1,5 s.', () => { H.stun(260, 1.5, '#ef4444'); rfx({ k: 'apagon', x: P.x, y: P.y, q: P, R: 260, life: 1.7 }); }], ab: ['Rejilla trampa', 'La rejilla por la que entras deja una trampa que daña.', () => H.zone(P, 90, 40, 4, '#ef4444', 0.6)] },
  isaac: { sec: ['Lágrima gigante', 5, 'Una lágrima enorme que lo atraviesa todo.', () => H.volley(1, 100, '#93c5fd', 'tear', 0, 450, { r: 22, hitsLeft: 99, remate: 'zhlagrima' })], ab: ['Bomba doble', 'Sueltas otra bomba donde apuntas.', () => later(0.4, () => H.boom(H.aim(150), 120, 70, '#f97316'))] },
  thanos: { ab: ['Puño del titán', 'Al usar una gema sueltas además una onda del guantelete.', () => H.nova(150, 60, '#a855f7', 0.6)] },
  angel: { sec: ['Resplandor', 8, 'Una luz que cura un 25 % a todo el equipo cercano.', () => { healAround(P.x, P.y, 300, 0, '#fde047', 0.25); agRadiance(P.x, P.y, 300); }], ab: ['Alas de luz', 'Volar hasta un compañero te protege 1,5 s.', () => H.shield(1.5)] },
  medico: { sec: ['Jeringa explosiva', 6, 'Una jeringa gorda que explota.', () => H.volley(1, 60, '#bae6fd', 'syringe', 0, 700, { boom: { r: 100, k: 1 }, r: 8 })], ab: ['Sierra vampírica', 'El sierrazo te cura un 10 %.', () => H.heal(0.1)] },
  ingeniero: { sec: ['Llave inglesa', 6, 'Reparas tus edificios: duran 15 s más.', () => { enRepairFx(); for (const z of zones) if (z.o === P && z.type === 'eng') z.life += 15; addText(P.x, P.y + 46, '¡Reparado!', '#fde68a', 15, true, 0.8); }], ab: ['Escopeta de rescate', 'Al construir disparas una ráfaga de perdigones.', () => H.volley(8, 12, '#fde68a', 'tracer', 0.8, 800)] },
  ritmo: { sec: ['Pared de sonido', 7, 'Una onda de sonido que empuja muy lejos a todos.', () => { luWallFx(P); H.nova(220, 30, '#a3e635', 0.4, 140); }], ab: ['Subir el volumen', 'Cambiar de canción la amplifica 3 s.', () => { P.amp = Math.max(P.amp || 0, 3); }] },
  escudera: { sec: ['Latigazo', 6, 'El mangual sale disparado hacia delante y empuja lejos.', () => { H.volley(1, 50, '#f97316', 'fist', 0, 900, { life: 0.4, knock: 60, r: 12 }); rfx({ k: 'latigo', x: P.x, y: P.y, q: P, a: P.angle, L: 360, life: 0.85 }); }], ab: ['Kit de reparación', 'La embestida cura 20 a los compañeros cercanos.', () => healAround(P.x, P.y, 250, 20, '#fbbf24')] },
  bola: { sec: ['Garfio magnético', 6, 'Lanzas el garfio y atraes a los enemigos de donde apuntas.', () => { const t = H.aim(350); wbGrapple(t.x, t.y); H.pull(t, 160, 0.8); }], ab: ['Escudo adaptativo', 'Empezar a rodar te protege 2 s.', () => H.shield(2)] },
  estrella: { sec: ['Grito de guerra', 9, 'Tú y los compañeros cercanos hacéis +50 % de daño 5 s.', () => { for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 400 * 400) Q.bDmg = Math.max(Q.bDmg || 0, 5); addText(P.x, P.y + P.r + 62, '¡Juntos!', '#93c5fd', 16, true, 0.9); cgGrito(P, 300); }], ab: ['Escudo cargado', 'Lanzar el escudo aturde a los que tienes cerca.', () => H.stun(120, 0.8, '#3b82f6')] },
  golem: { sec: ['Lanzar peñasco', 7, 'Arrancas un peñasco y lo lanzas: se rompe en pedazos.', () => H.volley(1, 110, '#78716c', 'rock', 0, 550, { r: 22, hitsLeft: 3, boom: { r: 100, k: 1 }, shatter: 8 })], ab: ['Suelo agrietado', 'El pisotón deja el suelo roto: frena a los enemigos.', () => H.zone(P, 200, 20, 4, '#78716c', 0.6)] },
  mechakaiju: { sec: ['Garra taladro', 6, 'Embistes con la garra taladro por delante.', () => { H.charge(300, 80, '#cbd5e1'); P.mkDrill = game.t; }], ab: ['Hexágonos de choque', 'Al activar el escudo sueltas una onda que aturde.', () => H.nova(130, 40, '#38bdf8', 0.5)] },
  glacial: { sec: ['Lanza de hielo', 5, 'Una lanza de hielo que lo atraviesa todo.', () => { H.volley(1, 80, '#bae6fd', 'spear', 0, 900, { hitsLeft: 99, life: 0.6, r: 8 }); rfx({ k: 'sendahielo', x: P.x + Math.cos(P.angle) * 26, y: P.y + Math.sin(P.angle) * 26, a: P.angle, L: Math.max(30, rayClip(P.x, P.y, P.angle, 540) - 26), life: 2.2 }); }], ab: ['Suelo helado', 'El clon deja el suelo helado alrededor.', () => H.zone(P, 160, 10, 4, '#bae6fd', 0.8)] },
  subaru: { sec: ['Mano invisible', 9, 'Las manos invisibles de la bruja aturden 1,5 s a todos los cercanos.', () => { H.stun(250, 1.5, '#7c3aed'); rfx({ k: 'invisible', x: P.x, y: P.y, q: P, R: 250, life: 1.6 }); }], ab: ['Ánimo', 'Prepararte para regresar te cura un 10 %.', () => H.heal(0.1)] },
  enten: { sec: ['Enten: Ola', 6, '5 tajos de energía en abanico.', () => { H.volley(5, 35, '#fbbf24', 'swordbeam', 0.8, 750, { r: 22, hitsLeft: 4 }); etOlaFx(P); }], ab: ['Peces cortantes', 'El Pez dorado suelta 6 tajos alrededor.', () => H.ring(6, 25, '#f59e0b', 'swordbeam')] },
  doraemon: { sec: ['Invento al azar', 6, 'Metes la mano en el bolsillo y sale un invento al azar (linterna, cañón, dorayakis, abanico, gorrocóptero…).', () => drRandomGadget()], ab: ['Puerta de ida y vuelta', 'Al cruzar la puerta te curas un 10 %.', () => { P.doorHeal = true; }] },
  claude: { sec: ['Modo plan', 8, 'Piensas un plan: 5 s de +50 % de daño y ataque más rápido.', () => { H.buff('Dmg', 5); H.buff('Rate', 5); clPlanFx(P); }], ab: ['Revisión de código', 'Cada herramienta lanza también 3 rayos.', () => H.bolts(3, 30)] },
  chatgpt: { sec: ['Generar imagen', 7, 'Generas una imagen gigante que explota donde apuntas.', () => { const p = H.aim(380); gtImageFx(p); later(0.45, () => H.boom(p, 150, 90, '#10a37f')); }], ab: ['Respuesta larga', 'La alucinación va con una ráfaga de 10 disparos.', () => H.volley(10, 10, '#6ee7b7', 'plasma', 1.2, 800)] },
  grok: { sec: ['Respuesta sarcástica', 8, 'Contestas con sarcasmo: los de delante reciben 25 de daño y quedan aturdidos 1,5 s.', () => AIX.grok.sec()], ab: ['Hilo', 'Sale otra publicación viral hacia atrás.', () => AIX.grok.abEvo()],
    ult: ['Modo divertido', 'Las torres de Colossus disparan el doble de rápido.', () => AIX.grok.ultEvo()] },
  gemini: { sec: ['Nano Banana', 7, 'Lanzas un plátano generado que estalla en píxeles (80 de daño en área).', () => AIX.gemini.sec()], ab: ['Gemelos', 'Al teletransportarte dejas una gemela que estalla al segundo (70 de daño).', () => AIX.gemini.abEvo()],
    ult: ['Pensamiento profundo', 'La constelación estalla una segunda vez.', () => AIX.gemini.ultEvo()] },
  copilot: { sec: ['Clippy', 12, 'Llamas a Clippy 10 s: va a tu lado curando al equipo y lanzando clips a los enemigos.', () => AIX.copilot.sec()], ab: ['Sugerencias múltiples', 'Autocompletar sugiere también dos líneas más en abanico.', () => AIX.copilot.abEvo()],
    ult: ['Modo agente', 'Después del piloto automático, Clippy se queda 6 s ayudando.', () => AIX.copilot.ultEvo()] },
  perplexity: { sec: ['Pregunta de seguimiento', 6, '3 citas grandes que rebotan entre los enemigos (35 de daño cada golpe).', () => AIX.perplexity.sec()], ab: ['Más fuentes', 'Buscar fuentes cita a 3 enemigos más.', () => AIX.perplexity.abEvo()],
    ult: ['Modo Labs', 'El informe hace un 50 % más de daño y aturde 2,5 s.', () => AIX.perplexity.ultEvo()] },
  aang: { sec: ['Patinete de aire', 9, 'Vas 3 s encima de una bola de aire: un 70 % más rápido y apartando a los enemigos que tocas.', () => AIX.aang.sec()], ab: ['Maestro de los cuatro', 'La onda al cambiar de elemento es un 50 % más grande.', () => AIX.aang.abEvo()],
    ult: ['Avatar Roku', 'El Estado Avatar dura 3 s más y cura el doble.', () => AIX.aang.ultEvo()] },
  shangchi: { sec: ['Barrera de anillos', 10, 'Los diez anillos giran a tu alrededor 3,5 s: golpean y apartan a los que se acercan y paran todas las balas enemigas.', () => AIX.shangchi.sec()], ab: ['Látigo del dragón', 'El látigo llega un 35 % más lejos y pega un 30 % más.', () => AIX.shangchi.abEvo()],
    ult: ['El Gran Protector', 'Los anillos de la ulti estallan en un radio un 30 % mayor y pegan un 35 % más.', () => AIX.shangchi.ultEvo()] },
  genji: { sec: ['Golpe veloz', 6, 'Atraviesas a los enemigos en línea recta (55 de daño); si matas a alguno, se recarga al momento.', () => AIX.genji.sec()], ab: ['Desvío perfecto', 'Desviar dura 1 s más y las balas devueltas hacen un 50 % más.', () => AIX.genji.abEvo()],
    ult: ['Dragón despierto', 'La Hoja de dragón dura 2 s más y sus tajos llegan un 20 % más lejos.', () => AIX.genji.ultEvo()] },
  joker: { sec: ['Emboscada', 7, 'Lanzas el gancho al enemigo apuntado, vuelas hasta él y le clavas el cuchillo: crítico de 95 y aturde 1 s.', () => AIX.joker.sec()], ab: ['Eigaon', 'Eiha pasa a Eigaon: un 35 % más grande, un 30 % más de daño y quema.', () => AIX.joker.abEvo()],
    ult: ['Satanael', 'El remate del Ataque total hace un 30 % más y alcanza un 20 % más lejos.', () => AIX.joker.ultEvo()] },
  doom: { sec: ['Misiles de la armadura', 8, 'La armadura suelta 6 minimisiles desde los hombros que buscan a los enemigos más cercanos (40 de daño en área cada uno).', () => AIX.doom.sec()], ab: ['Escudo arcano', 'El Campo de fuerza dura 1 s más y su estallido llega un 25 % más lejos.', () => AIX.doom.abEvo()],
    ult: ['Dios emperador', 'El círculo de Hechicero supremo es un 20 % más grande y su estallido final hace un 30 % más.', () => AIX.doom.ultEvo()] },
  mrbeast: { sec: ['Feastables', 8, 'Repartes tabletas de chocolate: os curáis 30 de vida tú y los compañeros cercanos.', () => AIX.mrbeast.sec()], ab: ['Reto de 500 000 $', 'El círculo es un 20 % más grande y su estallido hace un 30 % más.', () => AIX.mrbeast.abEvo()],
    ult: ['Regalo de diez millones', 'La lluvia de dinero cubre un 20 % más de espacio.', () => AIX.mrbeast.ultEvo()] },
  bakugo: { sec: ['Granada aturdidora', 8, 'Un fogonazo blanco que ciega: aturde 1,3 s y hace 30 de daño a los enemigos de alrededor.', () => AIX.bakugo.sec()], ab: ['AP Shot: Auto-Cannon', 'El AP Shot llega un 25 % más lejos y hace un 30 % más.', () => AIX.bakugo.abEvo()],
    ult: ['Cluster', 'La explosión del Howitzer Impact es un 20 % más grande y hace un 25 % más.', () => AIX.bakugo.ultEvo()] },
  piccolo: { sec: ['Brazo elástico', 7, 'Estiras el brazo, agarras al primer enemigo que tengas delante, lo traes y le pegas (60 de daño y aturde 0,8 s).', () => AIX.piccolo.sec()], ab: ['Makankosappo perfecto', 'El Makankosappo hace un 30 % más y aturde 0,6 s.', () => AIX.piccolo.abEvo()],
    ult: ['Hellzone Grenade masiva', 'Las esferas rodean un 20 % más de espacio y la explosión hace un 25 % más.', () => AIX.piccolo.ultEvo()] },
  umbrarca: { sec: ['Corte de espectros', 11, 'Llamas a un espectro que pelea 6 s a tu lado, y a uno más por cada tres sombras que gastes (hasta tres).', () => AIX.umbrarca.sec()], ab: ['Umbral voraz', 'El golpe al salir del Paso umbrío es un 30 % más ancho, hace un 40 % más y frena.', () => {}],
    ult: ['Eclipse total', 'El Dominio es un 20 % más grande y los espectros pegan un 15 % más.', () => {}] },
  reybestias: { sec: ['Mil pelos', 12, 'Te arrancas unos pelos, los soplas y se convierten en dos dobles tuyos que pegan 6 s.', () => AIX.reybestias.sec()], ab: ['Caída del cielo', 'Al caer de cada salto golpeas a los que tengas alrededor (28 de daño).', () => {}],
    ult: ['Tormenta de jade', 'El rayo del Quilin salta a un enemigo más.', () => {}] },
  gambito: { sec: ['Baraja cargada', 8, 'Lanza la baraja entera: 12 cartas cinéticas en círculo que estallan al chocar.', () => AIX.gambito.sec()], ab: ['Bastón de adamantio', 'El bastón llega un 30 % más lejos, pega un 40 % más, aturde 1 s y estalla al girar.', () => AIX.gambito.abEvo()],
    ult: ['Doble Royal Flush', 'Salen 10 cartas gigantes en vez de 5.', () => AIX.gambito.ultEvo()] },
  frieren: { sec: ['Zoltraak concentrado', 8, 'Un círculo mágico grande dispara un rayo de Zoltraak en línea que golpea a todos los enemigos que atraviesa.', () => AIX.frieren.sec()], ab: ['Defensa de mil años', 'La magia defensiva dura 2 s más.', () => AIX.frieren.abEvo()],
    ult: ['Flores de Himmel', 'El Campo de flores cura el doble.', () => AIX.frieren.ultEvo()] },
  metaai: { sec: ['Gafas inteligentes', 9, 'Haces una foto con flash: los de delante reciben 20 de daño y quedan aturdidos 1,5 s.', () => AIX.metaai.sec()], ab: ['Compartir', 'La lluvia de «me gusta» también protege al equipo 1 s.', () => AIX.metaai.abEvo()],
    ult: ['Realidad mixta', 'Dentro del metaverso el equipo se cura poco a poco.', () => AIX.metaai.ultEvo()] },
  duo: { sec: ['Notificación push', 6, '3 tarjetas que persiguen a los enemigos.', () => H.volley(3, 30, '#58cc02', 'lesson', 0.3, 800, { homing: 6, life: 1.5, dyPush: 1 })], ab: ['Recordatorio doble', 'Un segundo después del grito vuelves a gritar.', () => later(1, () => H.stun(200, 1, '#58cc02'))] },
  vegeta: { sec: ['Galick Ho', 7, 'Un rayo morado rápido.', () => quickBeam('purple', 1.2, 1.4, 1.2)], ab: ['Orgullo herido', 'El Big Bang te da 4 s de +50 % de daño.', () => H.buff('Dmg', 4)] },
  mecamaru: { sec: ['Rayo de los ojos', 6, 'Disparas un rayo rojo por los ojos.', () => quickBeam('red', 0.8, 0.6, 1.2, true)], ab: ['Blindaje', 'Llamar a un robot te protege 1,5 s.', () => H.shield(1.5)] },
  broly: { sec: ['Rayo de la boca', 7, 'Abres la boca y disparas un rayo verde enorme.', () => brolyBeam()], ab: ['Furia de la embestida', 'La embestida te llena 25 de furia.', () => { P.rage = Math.min(P.rageMax || 100, (P.rage || 0) + 25); }] },
  balatro: { sec: ['Robar cartas', 4, 'Robas 2 cartas para tu mano.', () => { const n = (P.hand || []).length; drawCard(); drawCard(); const L = P.hand.slice(n); L.forEach((c, i) => rfx({ k: 'robar', x: P.x, y: P.y, q: P, c, l: L.length < 2 ? 1 : i ? 1 : -1, life: 1.15 + i * 0.1 })); if (!L.length) addText(P.x, P.y + P.r + 26, 'Mano llena', '#fecaca', 13, true, 0.7); }], ab: ['Comodín', 'Jugar una mano te da 3 s de +50 % de daño.', () => H.buff('Dmg', 3)] },
  madeline: { sec: ['Pluma', 8, 'Coges una pluma: 4 s mucho más rápida.', () => H.buff('Spd', 4, 'Pluma')], ab: ['Rebote', 'El impulso empuja a los de alrededor al salir.', () => H.nova(90, 25, '#f9a8d4', 0.3)] },
  miku: { sec: ['Nota aguda', 7, 'Una nota tan aguda que suelta 12 notas en todas direcciones.', () => { H.ring(12, 25, '#2dd4bf', 'note'); muHighFx(P); }], ab: ['Coro', 'El puerro cura 15 a los compañeros cercanos.', () => healAround(P.x, P.y, 250, 15, '#2dd4bf')] },
  peacemaker: { sec: ['Sonic Boom a toda potencia', 7, 'El casco avisa «ACTIVATE SONIC BOOM» y suelta un estampido sónico en todas direcciones que daña y empuja a todos los de alrededor.', () => pmSonicC()], ab: ['Granada', 'El estruendo va con una granada donde apuntas.', () => H.boom(H.aim(250), 100, 60, '#f97316')] },
  kai: { sec: ['Bola de fuego', 5, 'Una bola de fuego que explota y quema.', () => H.volley(1, 70, '#f97316', 'fireball', 0, 650, { boom: { r: 90, k: 1 }, burn: 12, r: 12 })], ab: ['Llamarada', 'La estela va con un aro de fuego que te sigue 3 s.', () => H.zone(P, 120, 40, 3, '#f97316', 0, true)] },
  cole: { sec: ['Roca lanzada', 6, 'Lanzas una roca enorme que se rompe en trozos.', () => H.volley(1, 90, '#78716c', 'rock', 0, 550, { r: 20, hitsLeft: 3, shatter: 6 })], ab: ['Muro de tierra', 'El terremoto te protege 1,2 s.', () => H.shield(1.2)] },
  jay: { sec: ['Rayo en cadena', 5, 'Rayos a 8 enemigos.', () => jyChain(8, 30)], ab: ['Chispazo', 'Los nunchakus aturden a los de alrededor.', () => H.stun(150, 0.8, '#3b82f6')] },
  reyhielo: { sec: ['Muñeco de nieve', 8, 'Un muñeco de nieve cobra vida y lucha a tu lado 8 s.', () => { H.clones(1, 8); const m = allies[allies.length - 1]; if (m && m.clone) { m.nieve = true; kjDust(m.x, m.y, 26, 0.7); iceShards(m.x, m.y, 8); } }], ab: ['Suelo helado', 'La prisión deja el suelo helado, que frena.', () => H.zone(H.aim(350), 170, 10, 5, '#bae6fd', 0.8)] },
  gunter: { sec: ['Deslizarse', 5, 'Se tira de barriga y resbala hacia delante arrollando a todos.', () => { H.charge(300 * (P.slidePow || 1), 45, '#e5e7eb', { sp: 760, stun: 0.6 }); P.guSlide = game.t; }], ab: ['Wenk wenk', 'Al deslizarse aturde a los que tiene cerca al llegar.', () => H.stun(120, 1, '#e5e7eb')] },
  lich: { sec: ['Caed', 7, 'Los enemigos de alrededor caen de rodillas: daño, 1,5 s aturdidos y te curas por cada uno.', () => lichCaed(300)], ab: ['Esqueletos', 'El pozo levanta 2 esqueletos que luchan por ti.', () => H.clones(2, 8)] },
  tron: { sec: ['Disco triple', 6, 'Tres discos de luz en abanico que atraviesan.', () => H.volley(3, 40, '#22d3ee', 'tdisc', 0.5, 850, { hitsLeft: 5, r: 11 })], ab: ['Estela corta', 'El salto de luz deja una pared de luz 3 s.', () => H.zone(P, 60, 60, 3, '#22d3ee')] },
  josuke: { sec: ['Bala restaurada', 6, 'Lanzas 5 trozos de cristal que «vuelven a su sitio» buscando a los enemigos y los atraviesan.', () => jsShards()], ab: ['Remate demoledor', 'El último golpe de la ráfaga aturde 1 s.', () => { P.doraStun = true; }] },
  dio: { sec: ['¡WRYYY!', 7, 'Un grito que aturde y empuja a todos alrededor.', () => { coneHit(200, TAU, 40 * P.wDmg, 120, true).forEach(e => stun(e, 1)); diWryFx(P); }], ab: ['Cuchillos en círculo', 'También lanzas 8 cuchillos en todas direcciones.', () => H.ring(8, 20, '#e5e7eb', 'knife')] },
  zane: { sec: ['Shuriken gigante', 6, 'Un shuriken de hielo enorme que lo atraviesa todo.', () => H.volley(1, 80, '#bae6fd', 'ice', 0, 600, { r: 20, hitsLeft: 99, remate: 'zhestrella' })], ab: ['Niebla helada', 'La lluvia de shurikens deja niebla helada que frena.', () => H.zone(P, 150, 10, 4, '#e0f2fe', 0.8)] },
});
delete EVO.paragon.sec;   // Paragón ya tiene el aliento helado en la C
// mejoras de la ulti propias (se suman a la ulti normal)
const ULT_EXTRA = {
  jardinero: ['Floración', 'La ulti también cura al equipo cercano un 30 %.', () => healAround(P.x, P.y, 500, 0, '#4ade80', 0.3)],
  explorador: ['Flechas explosivas', 'Con la lluvia de flechas caen además 6 explosiones.', () => H.rain(6, 70, 90, '#f97316')],
  tronador: ['Ira del trueno', 'La tormenta empieza con una onda que aturde a todos los cercanos.', () => H.nova(300, 60, '#60a5fa', 1.2)],
  elastico: ['Segunda marcha', 'Antes del puñetazo te aceleras: 6 s más rápido y pegando más.', () => { H.buff('Spd', 6); H.buff('Dmg', 6); }],
  motosierra: ['Sangre y aceite', 'El frenesí te protege 2 s al empezar.', () => H.shield(2)],
  cadena: ['Suelo en llamas', 'El aliento deja el suelo ardiendo donde apuntas.', () => H.zone(H.aim(250), 160, 50, 5, '#f97316')],
  escarcha: ['Invierno eterno', 'La era glacial deja un campo helado que te sigue 6 s.', () => H.zone(P, 300, 20, 6, '#bae6fd', 0.8, true)],
  mercenario: ['Factor curativo extremo', 'La regeneración también te protege 3 s.', () => H.shield(3)],
  paladin: ['Réplica', 'El golpe sísmico deja el suelo roto que sigue dañando delante.', () => H.zone(H.aim(150), 220, 40, 4, '#f59e0b', 0.5)],
  paragon: ['Barrera del sonido', 'Al despegar rompes la barrera del sonido: onda que aturde.', () => H.nova(220, 80, '#3b82f6', 1)],
  psiquico: ['???%', 'Al llegar al 100 % sueltas una onda psíquica que aturde a todos.', () => H.nova(350, 80, '#c084fc', 1.5)],
  embaucador: ['Discurso final', 'Al empezar aturdes 2 s a todos los cercanos.', () => H.stun(350, 2, '#f9a8d4')],
  visor: ['Visor abierto', 'Antes del rayo sueltas 8 rayos en estrella.', () => H.ring(8, 40, '#ef4444', 'laser')],
  triplet: ['¡TUN TUN TUN!', 'Al despertar das un golpe de tambor que aturde a todos.', () => H.nova(260, 50, '#fbbf24', 1.2)],
  giro: ['Escudo de acero', 'La rotación infinita te protege 2 s al empezar.', () => H.shield(2)],
  segador: ['Cosecha de vida', 'Cada cosecha te cura un 25 %.', () => H.heal(0.25)],
  capitan: ['Lluvia de acero', 'El huracán empieza con 10 tajos en todas direcciones.', () => H.ring(10, 40, '#cbd5e1', 'swordbeam')],
  taladro: ['Espiral galáctica', 'El taladro definitivo suelta además 12 espirales.', () => H.ring(12, 35, '#22c55e', 'plasma')],
  coloso: ['Llegada del gigante', 'La máquina de guerra empieza con una onda que lanza lejos a todos.', () => H.nova(300, 80, '#94a3b8', 1, 160)],
  perrito: ['Aplastamiento', 'Al crecer aplastas a los que tienes alrededor.', () => H.nova(200, 90, '#facc15', 1)],
  arrendajo: ['Eco del grito', 'El grito se repite 2 s después.', () => later(2, () => H.nova(260, 60, '#38bdf8', 1))],
  omni: ['Poder cósmico', 'Alien X llega con una lluvia de 8 estrellas.', () => H.rain(8, 80, 100, '#e0e7ff')],
  furia: ['Escolta', 'El picado va acompañado de 6 bolas de plasma en abanico.', () => H.volley(6, 40, '#a78bfa', 'plasma', 1.2, 700, { boom: { r: 70, k: 1 } })],
  sonrisa: ['Sonrisa aterradora', 'Al transformarte haces huir de miedo a todos los cercanos.', () => scareNear(450)],
  aura: ['Aura explosiva', 'Al encender el aura sueltas una explosión morada.', () => H.nova(220, 70, '#a855f7', 0.6)],
  tusk: ['Rotación perfecta', 'La rotación va con 6 uñas doradas más alrededor.', () => H.ring(6, 40, '#facc15', 'tnail')],
  josuke: ['Arreglo total', 'La ulti también te cura a ti un 30 % más.', () => H.heal(0.3)],
  thanos: ['Puño cósmico', 'El chasquido empieza con una onda del guantelete.', () => H.nova(260, 80, '#a855f7', 1)],
};
const EVO_TIER = {};   // las que estaban como evolución siguen siéndolo; el resto pasan a ser mejoras únicas
for (const id in EVO) for (const k of ['sec', 'ab', 'ult']) if (EVO[id][k]) EVO_TIER[id + k] = EVO_KEEP[id] && EVO_KEEP[id].includes(k) ? 4 : 2;

// =============================================================== Espina: herramientas (C). Mantén C para elegir en la rueda
const SILK_TOOLS = [
  { n: 'Hilo de seda', ic: '〰', cd: 6, d: 'Lanzas hilos a los enemigos cercanos, tiras de ellos hacia ti y quedan atados (aturdidos).' },
  { n: 'Trampa de seda', ic: '🕸', cd: 8, d: 'Una telaraña donde apuntas: los primeros 6 enemigos que la pisan se quedan pegados 2 s y todos van lentos dentro.' },
  { n: 'Cuchilla bumerán', ic: '✣', cd: 5, d: 'Una cuchilla que sale, vuelve a tu mano y corta todo lo que cruza a la ida y a la vuelta.' },
  { n: 'Púas', ic: '⟋', cd: 3, d: 'Un abanico de 5 púas blancas que atraviesan.' },
  { n: 'Bomba de esporas', ic: '✺', cd: 9, d: 'Lanzas una bomba que estalla en una nube de esporas venenosas que frena.' },
  { n: 'Gancho de seda', ic: '➶', cd: 6, d: 'Te enganchas al enemigo hacia donde apuntas, vuelas hasta él y le das un golpe que aturde.' },
  { n: 'Anillo de canto', ic: '♪', cd: 10, d: 'Cantas: una onda que daña y empuja lejos a todos los de alrededor.' },
  { n: 'Rosario', ic: '❂', cd: 20, d: 'Rezas con tu rosario: te curas un 30 % y te proteges 1,5 s.' },
];
let toolWheel = null;
function toolSel() {
  if (!toolWheel) return -1;
  const dx = mouse.rx - toolWheel.x, dy = mouse.ry - toolWheel.y;
  if (Math.hypot(dx, dy) < 34) return -1;
  const n = SILK_TOOLS.length; return ((Math.round(Math.atan2(dy, dx) / (TAU / n)) % n) + n) % n;
}
function silkThread(x1, y1, pts, life, col) { zones.push({ type: 'silkfx', x: x1, y: y1, r: 40, t: 0, life: life || 0.45, pts, col: col || '#f8fafc' }); }
function useSilkTool(i) {
  if (!P.toolCd) P.toolCd = SILK_TOOLS.map(() => 0);
  const T = SILK_TOOLS[i]; if (!T) return;
  if (P.toolCd[i] > 0) { addText(P.x, P.y - 40, `${T.n}: ${Math.ceil(P.toolCd[i])} s`, '#94a3b8', 13, true, 0.6); return; }
  Fulgor.cast(P,1); P.toolCd[i] = T.cd * (P.cdMult || 1); stats.abilities++;
  const a = P.angle, aim = H.aim(450);
  if (i === 0) {   // hilo: tira de todos y los ata
    const list = enemies.filter(e => !e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < 320 * 320).sort((p, q) => d2(p.x, p.y, P.x, P.y) - d2(q.x, q.y, P.x, P.y)).slice(0, 10), pts = [];
    for (const e of list) { const ox = e.x, oy = e.y; e.x += (P.x - e.x) * 0.7; e.y += (P.y - e.y) * 0.7; stun(e, 1); damageEnemy(e, 15 * P.wDmg); pts.push([Math.round(ox), Math.round(oy), Math.round(e.x), Math.round(e.y)]); }
    if (list.length) P.esPull = { t: game.t, hilo: true };   // red bajo los pies y capullos (37-espina.js)
    silkThread(P.x, P.y, pts, 1); rings.push({ x: P.x, y: P.y, r: 320, max: 30, t: 0, life: 0.35, color: '#f8fafc' }); sfx('whistle');
  } else if (i === 1) {
    zones.push({ type: 'silktrap', x: aim.x, y: aim.y, r: 120, t: 0, life: 8, catchN: 0 }); silkThread(P.x, P.y, [[0, 0, Math.round(aim.x), Math.round(aim.y)]], 0.55); sfx('wall');
  } else if (i === 2) {
    bulletOut(P.x, P.y, a, 760, 34 * P.wDmg, { life: 3, hitsLeft: 999, r: 15, color: '#f8fafc', knock: 10, style: 'silkblade', boomer: true, dist: 0, range: 420 }); sfx('dash');
  } else if (i === 3) {
    for (let k = -2; k <= 2; k++) bulletOut(P.x, P.y, a + k * 0.16, 900, 22 * P.wDmg, { life: 0.6, hitsLeft: 3, r: 5, color: '#f8fafc', knock: 6, style: 'silkneedle' }); sfx('knife');
  } else if (i === 4) {
    const d = Math.hypot(aim.x - P.x, aim.y - P.y), t = Math.max(0.2, d / 600);
    zones.push({ type: 'sporeb', x: P.x, y: P.y, r: 10, t: 0, life: t, vx: (aim.x - P.x) / t, vy: (aim.y - P.y) / t, sx: P.x, sy: P.y }); sfx('dash');
  } else if (i === 5) {
    let best = null, bs = 1e9; for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d > 480) continue; const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a))); if (off > 0.6) continue; const sc = d * (1 + off * 2); if (sc < bs) { bs = sc; best = e; } }
    if (best) { const sx = P.x, sy = P.y, dx = best.x - sx, dy = best.y - sy, d = Math.hypot(dx, dy) || 1, k = Math.max(0, d - best.r - P.r - 4) / d;
      P.x += dx * k; P.y += dy * k; P.hurtCd = Math.max(P.hurtCd || 0, 0.5);
      silkThread(sx, sy, [[0, 0, Math.round(best.x), Math.round(best.y)]], 0.7);
      for (let q = 0; q < 12; q++) { const f = q / 12; particles.push({ x: sx + (P.x - sx) * f, y: sy + (P.y - sy) * f, vx: 0, vy: 0, t: 0, life: 0.4, color: q % 2 ? '#f8fafc' : '#ef4444', size: 5 }); }
      damageEnemy(best, 70 * P.wDmg); stun(best, 1.2); rings.push({ x: best.x, y: best.y, r: 0, max: 50, t: 0, life: 0.3, color: '#f8fafc' }); sfx('punch');
    } else H.dash(300, 30, '#f8fafc');
  } else if (i === 6) {
    zones.push({ type: 'songring', x: P.x, y: P.y, r: 0, R: 280, t: 0, life: 0.7, follow: true, hitIds: [] }); sfx('magic');
    for (let k = 0; k < 6; k++) addText(P.x + rand(-60, 60), P.y + rand(-50, 20), Math.random() < 0.5 ? '♪' : '♫', '#fecaca', 20, true, 0.9);
  } else if (i === 7) {
    heal(P.maxHp * 0.3); P.shield = Math.max(P.shield || 0, 1.5); zones.push({ type: 'rosary', x: P.x, y: P.y, r: 50, t: 0, life: 1.4, follow: true }); sfx('magic');
  }
  addText(P.x, P.y - 48, T.n, '#fecaca', 15, true, 0.8);
}
function silkToolsTick(dt) {   // las zonas de las herramientas (se llama por cada jugador)
  if (P.toolCd) for (let k = 0; k < P.toolCd.length; k++) if (P.toolCd[k] > 0) P.toolCd[k] = Math.max(0, P.toolCd[k] - dt);
  for (const z of zones) {
    if (z.o !== P) continue;
    if (z.type === 'silktrap') {
      for (const e of enemies) { if (e.dead || d2(e.x, e.y, z.x, z.y) > (z.r + e.r) ** 2) continue; e.slow = Math.max(e.slow || 0, 0.4); if (!e.webbed && z.catchN < 6) { e.webbed = true; z.catchN++; stun(e, 2); damageEnemy(e, 20 * P.wDmg); } }
    } else if (z.type === 'sporeb') {
      z.x += z.vx * dt; z.y += z.vy * dt;
      if (z.t + dt >= z.life && !z.done) { z.done = true; explosionAt(z.x, z.y, 40 * P.wDmg, 90, '#a3e635', true); zones.push({ type: 'spore', x: z.x, y: z.y, r: 130, t: 0, life: 5, tick: 0 }); sfx('boom'); }
    } else if (z.type === 'spore') {
      z.tick -= dt; if (z.tick <= 0) { z.tick = 0.4; for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < (z.r + e.r) ** 2) { damageEnemy(e, 12 * P.wDmg, true); e.slow = Math.max(e.slow || 0, 0.6); } }
    } else if (z.type === 'songring') {
      z.r = z.R * Math.min(1, z.t / 0.45);
      for (const e of enemies) { if (e.dead || z.hitIds.includes(e)) continue; const dx = e.x - z.x, dy = e.y - z.y, d = Math.hypot(dx, dy) || 1; if (d < z.r + e.r) { z.hitIds.push(e); damageEnemy(e, 35 * P.wDmg); if (e.type !== 'jefe') { const push = 170; for (let s2 = 0; s2 < 6; s2++) { const nx = e.x + dx / d * push / 6, ny = e.y + dy / d * push / 6; if (obstacleAt(nx, ny)) break; e.x = nx; e.y = ny; } stun(e, 0.4); } } }
    }
  }
}
function drawToolWheel() {
  const w = toolWheel, sel = toolSel(), n = SILK_TOOLS.length, cds = (me && me.toolCd) || [];
  ctx.save();
  ctx.fillStyle = 'rgba(20,6,8,.6)'; circle(w.x, w.y, 160); ctx.fill(); ctx.strokeStyle = 'rgba(248,250,252,.35)'; ctx.lineWidth = 1; for (let k = 0; k < n; k++) { const a = (k + 0.5) * TAU / n; ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + Math.cos(a) * 160, w.y + Math.sin(a) * 160); ctx.stroke(); }
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, x = w.x + Math.cos(a) * 112, y = w.y + Math.sin(a) * 112, on = i === sel, cur = me && (me.toolSelI || 0) === i, cd = cds[i] || 0;
    ctx.fillStyle = on ? 'rgba(220,38,38,.95)' : cur ? 'rgba(127,29,29,.95)' : 'rgba(30,20,22,.95)'; ctx.strokeStyle = on ? '#fff' : '#a8a29e'; ctx.lineWidth = 2;
    circle(x, y, on ? 34 : 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.font = `bold ${on ? 24 : 20}px "Segoe UI Symbol", "Segoe UI Emoji", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; { const im = artGet('fx-hornet'), z = on ? 60 : 48; if (im) { const q = (im.naturalWidth || im.width) / 4; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (i % 4) * q, (i >> 2) * q, q, q, x - z / 2, y - z / 2, z, z); } else ctx.fillText(SILK_TOOLS[i].ic, x, y + 1); }
    if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, on ? 34 : 28, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, cd / SILK_TOOLS[i].cd)); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.fillText(Math.ceil(cd) + ' s', x, y + 20); }
  }
  ctx.textBaseline = 'middle'; ctx.fillStyle = '#fecaca'; ctx.font = 'bold 14px Segoe UI, sans-serif';
  const T = SILK_TOOLS[sel < 0 ? (me && me.toolSelI) || 0 : sel]; ctx.fillText(T.n, w.x, w.y - 8); ctx.fillStyle = '#e8ecf1'; ctx.font = '11px Segoe UI, sans-serif'; ctx.fillText(sel < 0 ? 'Mueve el ratón' : 'Suelta C', w.x, w.y + 10);
  ctx.textBaseline = 'alphabetic';
  if (sel >= 0) { ctx.fillStyle = 'rgba(10,12,16,.85)'; const tw = Math.min(520, ctx.measureText(SILK_TOOLS[sel].d).width + 30); ctx.font = '13px Segoe UI, sans-serif'; const tw2 = ctx.measureText(SILK_TOOLS[sel].d).width + 30; ctx.fillRect(w.x - tw2 / 2, w.y + 175, tw2, 28); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(SILK_TOOLS[sel].d, w.x, w.y + 194); void tw; }
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(mouse.rx, mouse.ry); ctx.stroke();
  ctx.restore();
}
function pickSilkTool(i) {   // elegir herramienta (en local o mandándolo al anfitrión)
  if (i < 0) return;
  if (state === 'netguest') { netSend({ k: 'ev', e: 'tsel', i }); if (me) me.toolSelI = i; return; }
  if (P) { P.toolSelI = i; addText(P.x, P.y - 44, 'Herramienta: ' + SILK_TOOLS[i].n, '#fecaca', 15, true, 0.9); sfx('reload'); }
}
function useSecond() {
  if (state === 'playing' && P && P.fusKind) { fusionC(); return; }
  if (state === 'playing' && P && P.c.id === 'espina') { useSilkTool(P.toolSelI || 0); return; }
  if (state === 'playing' && P && P.c.id === 'paragon') {   // aliento helado
    if (P.secCd > 0) { addText(P.x, P.y - 40, `Soplido helado: ${Math.ceil(P.secCd)} s`, '#94a3b8', 13, true, 0.6); return; }
    Fulgor.cast(P,1); P.secCd = 8 * (P.cdMult || 1); P.iceBreath = 1.6; addText(P.x, P.y - 48, 'Soplido helado', '#bae6fd', 15, true, 0.8); sfx('frost'); return; }
  if (state === 'playing' && P && P.c.id === 'thanos') { Fulgor.cast(P,1); thanosCycle(); return; }
  if (state !== 'playing' || !P || !P.evoSec) return;
  const ev = EVO[P.c.id]; if (!ev || !ev.sec) return;
  if (P.secCd > 0) { addText(P.x, P.y - 40, `${ev.sec[0]}: ${Math.ceil(P.secCd)} s`, '#94a3b8', 13, true, 0.6); return; }
  P.secCd = ev.sec[1] * P.cdMult; voiceFor('s'); { const activar = ev.sec[3]; withAnim(2, () => { Fulgor.cast(P,1); activar(); }); } if (!['lich', 'dio', 'doraemon'].includes(P.c.id)) addText(P.x, P.y - (P.c.id === 'golem' && t3Mio(P) ? 138 : 48), ev.sec[0], P.c.id === 'respiro' ? '#ff9a4a' : hudClaro(P.c.color), 15, true, 0.8);
}
function evoAbilityHook() {
  if (!P || !P.evoAb || P.evoAbCd > 0 || P.abCd > 0 || state !== 'playing') return;
  const ev = EVO[P.c.id]; if (!ev || !ev.ab) return;
  P.evoAbCd = Math.max(2.5, abilityCd() * 0.9); ev.ab[2]();
}
// evoluciones: habilidad mejorada, ulti mejorada y una segunda habilidad (tecla C)
for (const c of CHARS) {
  const ev = EVO[c.id]; if (!ev) continue;
  if (ev.ab) PERKS[c.id].push({ id: 'evo_ab', tier: EVO_TIER[c.id + 'ab'], max: 1, kind: 'Habilidad', name: ev.ab[0], desc: `Mejora «${c.ability.name}»: ${ev.ab[1]}`, apply: () => { P.evoAb = true; } });
  if (ev.sec) PERKS[c.id].push({ id: 'evo_sec', tier: EVO_TIER[c.id + 'sec'], max: 1, kind: 'Nueva habilidad', name: ev.sec[0], desc: `Nueva habilidad con la tecla <b>C</b> (cada ${ev.sec[1]} s): ${ev.sec[2]}`, apply: () => { P.evoSec = true; P.secCd = 0; } });
  if (ev.ult) PERKS[c.id].push({ id: 'evo_ult', tier: EVO_TIER[c.id + 'ult'], max: 1, kind: ev.ult[3] ? 'Segunda ulti' : 'Ulti', name: ev.ult[0], desc: ev.ult[3] ? `Segunda ulti: ${ev.ult[1]} <b>Mantén Q</b> para cambiar entre «${c.ult.name}» y esta.` : `Mejora la ulti «${c.ult.name}»: ${ev.ult[1]}`, apply: () => { P.evoUlt = true; if (ev.ult[3]) P.ultAlt = 1; } });
}

// «El doble de citas», «Fusil doble», «Disparo doble»: concuerda sea cual sea el arma
function dobleDe(w) { if (/ y | e /.test(w)) return 'Disparo doble'; if (/^\S*s( |$)/.test(w)) { const q = w.replace(/ dobles?\b/, ''); return `El doble de ${/^[A-ZÁÉÍÓÚ]{2}/.test(q) ? q : q[0].toLowerCase() + q.slice(1)}`; } return `${w} doble`; }
// si aún le faltan mejoras propias, una más según su arma; y se ordenan: únicas, evoluciones y la legendaria al final
for (const c of CHARS) {
  const list = PERKS[c.id], own = list.filter(q => q.tier !== 3 && q.tier !== 4).length, wl = c.weapon[0].toLowerCase() + c.weapon.slice(1);
  if (own < 6 && ULT_EXTRA[c.id]) { const u = ULT_EXTRA[c.id]; list.push({ id: 'x_ult', tier: 2, name: u[0], max: 1, desc: `Mejora la ulti «${c.ult.name}»: ${u[1]}`, apply: () => { P.ultExtra = true; } }); }
  if (c.id === 'escarcha') list.push({ id: 'x_toque', tier: 2, name: 'Toque helado', max: 2, desc: 'Tus fragmentos tienen un 15 % más de probabilidad de congelar del todo.', apply: () => { P.freeze = Math.min(1, P.freeze + 0.15); } });
  if (c.id === 'thanos') list.push({ id: 'x_titan', tier: 2, name: 'Armadura del titán', max: 2, desc: '+60 de vida máxima y 1 de armadura.', apply: () => { P.maxHp += 60; heal(60); P.armor += 1; } });
  if (list.filter(q => q.tier !== 3 && q.tier !== 4).length < 6 && !list.some(q => q.id === 'x_doble')) {
    if (c.kind === 'gun' && !NO_MULTI.has(c.id) && !sinMulti(c) && c.skin !== 'mqsni' && c.pellets) list.push({ id: 'x_doble', tier: 2, name: dobleDe(c.weapon), max: 1, desc: `Cada disparo de ${wl} suelta 1 proyectil más y atraviesa a 1 enemigo más.`, apply: () => { P.extraProj += 1; P.pierce += 1; } });
    else if (c.kind === 'melee') list.push({ id: 'x_doble', tier: 2, name: `${c.weapon} de largo alcance`, max: 2, desc: `Tu ataque básico (${wl}) llega un 15 % más lejos y es un 10 % más rápido.`, apply: () => { P.reachMult += 0.15; P.rateMult += 0.1; } });
    else list.push({ id: 'x_doble', tier: 2, name: `${c.weapon} al máximo`, max: 2, desc: `Tu ataque básico (${wl}) hace un 15 % más de daño y es un 10 % más rápido.`, apply: () => { P.wDmg += 0.15; P.rateMult += 0.1; } });
  }
  list.sort((x, y) => (x.tier === 3 ? 9 : x.tier === 4 ? 5 : 1) - (y.tier === 3 ? 9 : y.tier === 4 ? 5 : 1));
}

// diablillos del círculo infernal (luchan solos, como aliados)
const KITTEN = { id: 'gatito', name: 'Gatito', kind: 'melee', style: 'claw', color: '#fdba74', body: '#f97316', r: 10, hp: 50, speed: 280, dmg: 14, fireRate: 2.6, reach: 44, arc: 1.7, knock: 6 };
function spawnKitten(x, y) { allies.push({ c: KITTEN, x, y, r: KITTEN.r, hp: 50 + P.level * 5, maxHp: 50 + P.level * 5, t: 12, angle: P.angle, fireCd: 0.3, hurtCd: 0, swing: 1, recoil: 0, o: P }); }
const IMP = { id: 'diablillo', name: 'Diablillo', kind: 'melee', style: 'claw', color: '#f97316', body: '#b91c1c', r: 10, hp: 45, speed: 255, dmg: 12, fireRate: 2.4, reach: 46, arc: 1.9, knock: 6 };
function spawnImp(x, y) {
  allies.push({ c: IMP, x, y, r: IMP.r, hp: 45 + P.level * 4, maxHp: 45 + P.level * 4, t: 12, angle: P.angle, fireCd: 0.3, hurtCd: 0, swing: 1, recoil: 0, imp: true });
  burst(x, y, '#ef4444', 12, 180, 3);
  for (let k = 0; k < 6; k++) particles.push({ x: x + rand(-8, 8), y, vx: rand(-20, 20), vy: -rand(80, 200), t: 0, life: 0.5, color: k % 2 ? '#f97316' : '#111', size: 6 });
  sfx('flame');
}
const charById = id => id === 'diablillo' ? IMP : id === 'subdito' ? SUBDITO : CHARS.find(c => c.id === id) || CHARS[0];
// Demonio: lanzallamas que se sobrecalienta
function shootFlame() {
  const c = P.c, hell = ultBuff('hell'), blue = hell || P.blueFire;
  if (P.overheat) { if (!P.emptyT || game.t > P.emptyT) { P.emptyT = game.t + 0.8; addText(P.x, P.y - 34, '¡Sobrecalentado!', '#f87171', 14, true, 0.7); } return false; }
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * rateBonus());
  P.flameT = game.t;
  if (!hell) {
    P.heat = (P.heat || 0) + P.fireCd * 100 / (3.2 * (P.heatCap || 1));
    if (P.heat >= 100) {
      P.heat = 100; P.overheat = true;
      addText(P.x, P.y - 40, '¡Sobrecalentado!', '#f87171', 17, true, 1);
      if (P.blueFire) explosionAt(P.x, P.y, 90 * P.wDmg, 160, '#60a5fa');
      sfx('zap');
    }
  }
  const range = c.range * P.rangeMult * (hell ? 1.6 : 1), arc = 0.75;
  coneHit(range, arc, c.dmg * P.wDmg * (hell ? 1.5 : 1) * (P.blueFire ? 1.4 : 1), c.knock, false, undefined, { burn: 10 * P.burnMult, dotT: 3, dotCol: blue ? '#60a5fa' : '#f97316' });
  const hx = P.x + Math.cos(P.angle) * (P.r + 4), hy = P.y + Math.sin(P.angle) * (P.r + 4);
  for (let k = 0; k < 6; k++) {
    const aa = P.angle + rand(-arc / 2, arc / 2), sp = rand(0.55, 1) * range * 2.3;
    particles.push({ x: hx, y: hy, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, t: 0, life: 0.42, size: rand(7, 12),
      color: blue ? (Math.random() < 0.5 ? '#60a5fa' : '#e0f2fe') : (Math.random() < 0.45 ? '#f97316' : Math.random() < 0.6 ? '#fde047' : '#ef4444') });
  }
  stats.shots++; P.recoil = 0.4;
  sfx('flame');
  return true;
}
function glacialTick(dt) {
  for (const z of zones) {
    if (z.o !== P) continue;
    if (z.type === 'iceclone') {   // estatua: congela al que la toca
      for (const e of enemies) if (!e.dead && !(e.frozen > 0) && d2(e.x, e.y, z.x, z.y) < (e.r + 22) ** 2 && !z.got.includes(e)) { z.got.push(e); e.chill = 100; chillEnemy(e, 1); }
      if (z.t + dt >= z.life && !z.boom) { z.boom = true; explosionAt(z.x, z.y, 60 * P.wDmg, 110, '#bae6fd', true); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < 110 * 110) chillEnemy(e, 40); for (let k = 0; k < 16; k++) { const a = Math.random() * TAU; particles.push({ x: z.x, y: z.y, vx: Math.cos(a) * rand(100, 300), vy: Math.sin(a) * rand(100, 300), t: 0, life: 0.6, color: k % 2 ? '#e0f2fe' : '#7dd3fc', size: 5 }); } }
    }
  }
  if (P.blizzard > 0) {
    P.blizzard -= dt; P.bzT = (P.bzT || 0) - dt;
    if (P.bzT <= 0) { P.bzT = 0.25; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 360 * 360) { damageEnemy(e, 8 * P.wDmg, true); chillEnemy(e, 9); } }
    P.spikeT = (P.spikeT || 0) - dt; if (P.spikeT <= 0) { P.spikeT = 0.35; const a = Math.random() * TAU, d = rand(60, 340), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; zones.push({ type: 'icespike', x, y, r: 40, t: 0, life: 0.9 }); for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < 50 * 50) { damageEnemy(e, 40 * P.wDmg); chillEnemy(e, 30); } }
    if (P.blizzard <= 0) { P.blizzard = 0; let n = 0; for (const e of enemies) if (!e.dead && e.frozen > 0 && d2(e.x, e.y, P.x, P.y) < 700 * 700) { damageEnemy(e, 180 * P.wDmg); e.frozen = 0; n++; for (let k = 0; k < 8; k++) { const a = Math.random() * TAU; particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, t: 0, life: 0.6, color: '#e0f2fe', size: 5 }); } }
      if (n) { addText(P.x, P.y - 60, `¡${n} rotos en pedazos!`, '#bae6fd', 18, true, 1.2); game.shake = Math.max(game.shake, 14); sfx('boom'); } }
  }
}
// Bajo Cero: chorro de hielo que enfría poco a poco hasta congelar
// ---------- Claude: herramientas
function claudeTool(k) {
  const n = ['Búsqueda web', 'Ejecutar código', 'Editar', 'Crear artefacto'][k];
  if (k === 0) H.volley(8 + (P.searchMore || 0), 22, '#d97757', 'spark', 1.6, 520, { homing: 6, life: 1.6 });
  else if (k === 1) H.bolts(6, 50);
  else if (k === 2) { healAround(P.x, P.y, 320, 0, '#d97757', 0.2); for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 320 * 320) Q.shield = Math.max(Q.shield || 0, 1); }
  else { const a = P.angle, x = clamp(P.x + Math.cos(a) * 60, 30, WORLD.w - 30), y = clamp(P.y + Math.sin(a) * 60, 30, WORLD.h - 30); zones.push({ type: 'eng', kind: 'sentry', artifact: true, mini: true, lvl: 2, x, y, r: 18, t: 0, life: 12 + (P.artLong || 0), cd: 0, ang: a, rk: 0 }); }
  if (P.toolHeal && k !== 2) healAround(P.x, P.y, 320, 0, null, 0.1);
  clToolFx(P, k); void n; sfx('magic');   // tarjeta y efecto de cada herramienta (54-claude.js)
}
// ---------- Balatro: la mano de cartas
const HAND_NAMES = { high: ['Carta alta', 1], pair: ['Pareja', 2], two: ['Doble pareja', 3], three: ['Trío', 4], straight: ['Escalera', 5], flush: ['Color', 6], full: ['Full', 8], four: ['Póker', 12], sflush: ['Escalera de color', 20], royal: ['Escalera real', 40] };
function drawCard() {
  if (!P.hand) P.hand = []; if (P.hand.length >= 5) return;
  let r = 2 + Math.floor(Math.random() * 13), s2 = Math.floor(Math.random() * 4);
  if (P.rigged && P.hand.length && Math.random() < 0.35) { const o = P.hand[Math.floor(Math.random() * P.hand.length)]; if (Math.random() < 0.5) r = o.r; else s2 = o.s; }
  P.hand.push({ r, s: s2 });
  if (P.hand.length >= 5 && P.autoPlay) playHand(false);
}
function handKind(h) {
  if (!h.length) return 'high';
  const cnt = {}; for (const c of h) cnt[c.r] = (cnt[c.r] || 0) + 1; const v = Object.values(cnt).sort((a, b) => b - a);
  const flush = h.length === 5 && h.every(c => c.s === h[0].s), rs = [...new Set(h.map(c => c.r))].sort((a, b) => a - b), straight = h.length === 5 && rs.length === 5 && rs[4] - rs[0] === 4;
  if (straight && flush) return rs[0] === 10 ? 'royal' : 'sflush'; if (v[0] === 4) return 'four'; if (v[0] === 3 && v[1] === 2) return 'full'; if (flush) return 'flush'; if (straight) return 'straight'; if (v[0] === 3) return 'three'; if (v[0] === 2 && v[1] === 2) return 'two'; if (v[0] === 2) return 'pair'; return 'high';
}
function playHand(royal) {
  const h = P.hand || [], kind = royal ? 'royal' : handKind(h);
  if (!royal && !h.length) { addText(P.x, P.y - 40, 'No tienes cartas', '#94a3b8', 13, true, 0.6); P.abCd = 0.3; return; }
  const chips = (royal ? 5 * 11 + 50 : h.reduce((a, c) => a + Math.min(11, c.r), 0)) + (P.extraChips || 0), [nm, m0] = HAND_NAMES[kind];
  const mult = (m0 + (P.extraMult || 0)) * (P.jokerT > 0 && !royal ? 2 : 1) * (P.balDouble ? 2 : 1), dmg = (royal ? 300 + P.level * 20 : Math.min(900 + P.level * 30, chips * mult * 0.6)) * P.wDmg;
  const t = royal ? { x: P.x, y: P.y } : H.aim(420), R = royal ? 650 : 130 + Math.min(150, mult * 6);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, t.x, t.y) < (R + e.r) ** 2) damageEnemy(e, dmg);
  rings.push({ x: t.x, y: t.y, r: 0, max: R, t: 0, life: 0.5, color: '#ef4444' }); rings.push({ x: t.x, y: t.y, r: 0, max: R * 0.7, t: 0, life: 0.4, color: '#3b82f6' });
  for (let k = 0; k < 12; k++) { const a = Math.random() * TAU; particles.push({ x: t.x, y: t.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, t: 0, life: 0.6, color: k % 2 ? '#3b82f6' : '#ef4444', size: 6 }); }
  if (!royal) addText(t.x, t.y - 30, nm, '#fde68a', 22, true, 1.2); if (!royal) addText(t.x, t.y, `${chips} × ${mult}`, '#fff', 18, true, 1.2);   // la escalera real ya lo cuenta en su rótulo
  naMano(h, t.x, t.y, royal);   // cartas modeladas (150-efectos.js)
  P.hand = []; game.shake = Math.max(game.shake, Math.min(20, mult)); sfx(mult >= 8 ? 'jackpot' : 'card');
}
// ---------- Ninjago: Spinjitzu
const SPIN_EL = { kai: ['#ef4444', '#fbbf24'], cole: ['#78716c', '#d6d3d1'], jay: ['#3b82f6', '#fde047'], zane: ['#e0f2fe', '#7dd3fc'] };
function spinjitzu(id) { P.spin = 6 + (P.spinLong || 0); zones.push({ type: 'spinjitzu', el: id, x: P.x, y: P.y, r: 110, t: 0, life: P.spin, tick: 0, follow: true }); H.say('¡SPINJITZU!', SPIN_EL[id][1]); sfx('dash'); }
function newCharsTick(dt) {
  const id = P.c.id;
  animTick(dt);
  iceRageTick(dt);   // Rey Hielo: enfado, subida y bajada durante la ulti
  if (P.orga > 0) { P.orga -= dt; P.orgT = (P.orgT || 0) - dt; if (P.orgT <= 0) { P.orgT = 0.55; const R = 190 * (P.orgaR || 1), a = Math.random() * TAU; P.tent = { a, t: 0.3 }; for (const e of enemies) { if (e.dead || d2(e.x, e.y, P.x, P.y) > (R + e.r) ** 2) continue; damageEnemy(e, 40 * P.wDmg); if (e.type !== 'jefe') { e.x += (P.x - e.x) * 0.15; e.y += (P.y - e.y) * 0.15; } } rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.3, color: '#34d399' }); } if (P.tent) { P.tent.t -= dt; } }
  if (P.cycle > 0) { P.cycle -= dt; P.cycT -= dt; P.flameT = 0;
    if (P.cycT <= 0) { P.cycT = 0.03; const a = P.cycAng === undefined ? P.angle : P.cycAng, tx = P.x - Math.cos(a) * 26, ty = P.y - Math.sin(a) * 26, lp = P.cycLast && d2(P.cycLast.x, P.cycLast.y, tx, ty) < 60 * 60 ? P.cycLast : { x: tx, y: ty }; zones.push({ type: 'ltrail', x: tx, y: ty, px: lp.x, py: lp.y, r: 20, t: 0, life: 3 * (P.trailLong || 1), ang: a }); P.cycLast = { x: tx, y: ty }; }
    for (const e of enemies) { if (e.dead || (e.cyCd || 0) > game.t || d2(e.x, e.y, P.x, P.y) > (P.r + e.r + 10) ** 2) continue; e.cyCd = game.t + 0.4; damageEnemy(e, 50 * P.wDmg); }
    P.ltT = (P.ltT || 0) - dt; if (P.ltT <= 0) { P.ltT = 0.15; const tr = zones.filter(z => z.o === P && z.type === 'ltrail'); for (const e of enemies) { if (e.dead) continue; for (const z of tr) if (d2(e.x, e.y, z.x, z.y) < (e.r + 16) ** 2) { damageEnemy(e, 28 * P.wDmg); break; } } } }
  else if (id === 'tron') { P.ltT = (P.ltT || 0) - dt; if (P.ltT <= 0) { P.ltT = 0.15; const tr = zones.filter(z => z.o === P && z.type === 'ltrail'); if (tr.length) for (const e of enemies) { if (e.dead) continue; for (const z of tr) if (d2(e.x, e.y, z.x, z.y) < (e.r + 16) ** 2) { damageEnemy(e, 28 * P.wDmg); break; } } } }
  if (P.za > 0) P.za -= dt;
  if (P.titan > 0) { P.titan -= dt; if (P.titan <= 0) { P.titan = 0; burst(P.x, P.y, '#e5e7eb', 26, 260, 6); addText(P.x, P.y - 50, 'Vuelves a ser humano', '#e5e7eb', 14, true, 1); } }
  if (id === 'josuke') jsTick(dt);
  if (id === 'kaiju') gzTick(dt);
  if (id === 'doraemon') { drPocketTick(dt); if (P.copter > 0) P.copter -= dt; }
  if (id === 'claude' && P.think > 0) { P.think -= dt; P.thinkT = (P.thinkT || 0) - dt; if (P.thinkT <= 0) { P.thinkT = 0.5; healAround(P.x, P.y, 350, 2, null); for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, P.x, P.y) < 350 * 350) Q.bDmg = Math.max(Q.bDmg || 0, 0.6); } }
  if (AIX[id]) aiTick(dt);   // IA nuevas
  { const skd = skOf(P); if (skd && skd.tick) skd.tick(dt); }   // skins (108-skins.js)
  if (id === 'chatgpt' && P.voice > 0) { P.voice -= dt; P.voiceT -= dt; if (P.voiceT <= 0) { P.voiceT = 0.6; const R = 200 * (P.voiceBig || 1); for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) { damageEnemy(e, 28 * P.wDmg); stun(e, 0.35); } } }   // las ondas las dibuja 55-chatgpt.js
  if (id === 'duo') {
    if (P.angryDuo > 0) { P.angryDuo -= dt; for (const e of enemies) { if (e.dead || (e.duoCd || 0) > game.t || d2(e.x, e.y, P.x, P.y) > (P.r * 1.6 + e.r + 6) ** 2) continue; e.duoCd = game.t + 0.4; damageEnemy(e, 45 * P.wDmg); if (e.type !== 'jefe') e.scared = Math.max(e.scared || 0, 2); } }
  }
  if (id === 'mecamaru' && P.megaMech > 0) {
    P.megaMech -= dt; P.megaT -= dt;
    if (P.megaT <= 0) { P.megaT = 0.5; for (let k = 0; k < 2 + (P.megaMissiles || 0); k++) bulletOut(P.x, P.y, P.angle + rand(-0.9, 0.9), 520, 30 * P.wDmg, { life: 2, r: 7, color: '#7dd3fc', knock: 8, style: 'missile', homing: 5, boom: { r: 70, k: 1 } }); }
    if (P.megaMech <= 0) { P.megaMech = 0; P.breath = { phase: 'charge', t: 0.6, total: 0.6, fireT: 2.2, ang: P.angle, tick: 0, len: 0, mult: 1.8, wide: 2.8, pal: 'blue', maxLen: 1600 }; H.say('¡Cañón de concentración!', '#7dd3fc'); }
  }
  if (id === 'broly') {
    if (!P.rageKeep && P.rage > 0) P.rage = Math.max(0, P.rage - 2 * dt);
    if (P.lssj > 0) { P.lssj -= dt; P.eraT = (P.eraT || 0) - dt; if (P.eraT <= 0) { P.eraT = 1.1 / (P.eraserPow || 1); const e = nearestEnemy(P.x, P.y, 600); if (e) { const a = Math.atan2(e.y - P.y, e.x - P.x); bulletOut(P.x, P.y, a, 560, 70 * P.wDmg, { life: 1.4, r: 14 * (P.eraserPow || 1), color: '#4ade80', knock: 20, style: 'hadou', boom: { r: 110 * (P.eraserPow || 1), k: 1.3 }, blEraser: 1 }); } } }
  }
  if (id === 'balatro' && P.jokerT > 0) P.jokerT -= dt;
  if (id === 'embaucador' && P.r100 > 0) { P.r100 -= dt; P.overflow = P.r100; P.r100T = (P.r100T || 0) - dt; P.r100Tk = (P.r100Tk || 0) - dt;   // como Mob: aura que destroza y telequinesis
    if (P.r100T <= 0) { P.r100T = 0.25; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (200 + e.r) ** 2) damageEnemy(e, 22 * P.wDmg); }
    if (P.r100Tk <= 0) { P.r100Tk = 1.4; const R = 280; for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < R * R) { e.carry = { t: 0.55, vx: Math.cos(P.angle) * 750, vy: Math.sin(P.angle) * 750 }; damageEnemy(e, 40 * P.wDmg); burst(e.x, e.y, '#c084fc', 5, 120, 3); } }
    if (Math.random() < 0.7) { const a = Math.random() * TAU; particles.push({ x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 30, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, t: 0, life: 0.5, color: Math.random() < 0.5 ? '#c084fc' : '#f0abfc', size: 5 }); }
    if (P.r100 <= 0) { P.r100 = 0; explosionAt(P.x, P.y, 200 * P.wDmg, 260, '#f9a8d4'); } }
  if (id === 'miku') {
    if (game.t - (P.lastShotT || -9) < 0.3) { P.singT = (P.singT || 0) - dt; if (P.singT <= 0) { P.singT = 0.5; healAround(P.x, P.y, 260, 2 * (P.singPow || 1), null); } }
    for (const z of zones) if (z.o === P && z.type === 'concert') { z.tick -= dt; if (z.tick <= 0) { z.tick = 0.5; healAround(z.x, z.y, z.r, 0, null, 0.03); if (P.mikuLeg) for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.r * z.r) Q.bDmg = Math.max(Q.bDmg || 0, 0.6); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < z.r * z.r) { damageEnemy(e, 14 * P.wDmg, true); stun(e, 0.25); } } }
  }
  if (id === 'peacemaker') for (const z of zones) if (z.o === P && z.type === 'eagly') {
    z.cd -= dt; if (z.cd <= 0) { z.cd = 0.75 / (P.eaglyFast || 1); const list = enemies.filter(e => !e.dead && d2(e.x, e.y, P.x, P.y) < 600 * 600); const e = list[Math.floor(Math.random() * list.length)];
      if (e) { z.fx = z.x; z.fy = z.y; z.tx = e.x; z.ty = e.y; z.dive = 0.25; damageEnemy(e, 60 * (P.eaglyLeg ? 2 : 1) * P.wDmg); stun(e, 0.4); burst(e.x, e.y, '#f8fafc', 8, 160, 3); } else { z.tx = P.x; z.ty = P.y - 50; } }
    z.x += (z.tx - z.x) * Math.min(1, dt * 10); z.y += (z.ty - z.y) * Math.min(1, dt * 10);
  }
  if (P.spin > 0) {
    P.spin -= dt; const col = SPIN_EL[id] || ['#fff', '#fff'];
    if (P.spin <= 0 && P.spinAbs > 0) {   // al acabar, el tornado escupe las balas que se tragó en todas direcciones
      const n = P.spinAbs; P.spinAbs = 0;
      for (let k = 0; k < n; k++) { const a = k * TAU / n + rand(-0.1, 0.1); bulletOut(P.x + Math.cos(a) * 30, P.y + Math.sin(a) * 30, a, 620, 22 * P.wDmg, { life: 1.1, r: 6, color: col[1], knock: 10, hitsLeft: 2, style: 'plasma' }); }
      addText(P.x, P.y - 50, `¡${n} devueltos!`, col[1], 16, true, 1); rings.push({ x: P.x, y: P.y, r: 0, max: 140, t: 0, life: 0.4, color: col[1] }); sfx('dash');
    }
    for (const z of zones) if (z.o === P && z.type === 'spinjitzu') { z.tick -= dt; if (z.tick <= 0) { z.tick = 0.25; for (const e of enemies) { if (e.dead || d2(e.x, e.y, P.x, P.y) > (z.r + e.r) ** 2) continue; damageEnemy(e, 22 * P.wDmg);
      if (id === 'kai') applyDot(e, 15 * P.burnMult, 3, '#f97316'); else if (id === 'cole') { stun(e, 0.6); if (e.type !== 'jefe') { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; for (let q = 0; q < 4; q++) { const nx = e.x + dx / d * 20, ny = e.y + dy / d * 20; if (obstacleAt(nx, ny)) break; e.x = nx; e.y = ny; } } } else if (id === 'jay') { if (Math.random() < 0.35) jyStrike(e.x, e.y, 30 * P.wDmg, P.x, P.y); } else if (id === 'zane') chillEnemy(e, 20); } } }
  }
}
function returnByDeath() {   // Subaru: vuelve atrás en vez de morir
  const auto = !(P.parryT > 0), g2 = P.rbdGain || 0.15;
  P.parryT = 0; if (auto) P.rbdCd = 75;
  P.rbd = (P.rbd || 0) + 1; P.maxHp = Math.round(P.maxHp * (1 + g2)); P.hp = P.maxHp; P.wDmg += g2; P.shield = Math.max(P.shield || 0, 2); P.hurtCd = 1.5;
  cutin('¡REGRESO POR MUERTE!', `Vuelves más fuerte (${P.rbd}ª vez)`); game.flash = 0.5; game.rbdFx = 1.2; game.shake = Math.max(game.shake, 10);
  zones.push({ type: 'rbdfx', x: P.x, y: P.y, r: 200, t: 0, life: 1.2, follow: true });
  if (P.witchScent) for (const e of enemies) if (!e.dead && e.type !== 'jefe' && d2(e.x, e.y, P.x, P.y) < 500 * 500) e.scared = 4;
  sfx('ult', 'subaru');
}
function chillEnemy(e, amt) {
  if (e.dead || e.frozen > 0) return;
  e.chill = Math.min(100, (e.chill || 0) + amt * (P.chillMult || 1) * (e.type === 'jefe' ? 0.35 : 1)); e.chillT = 1.2;
  if (e.chill >= 100) { e.chill = 0; e.frozen = e.type === 'jefe' ? 1.2 : 2.5; stun(e, e.frozen); addText(e.x, e.y - e.r - 14, '¡Congelado!', '#a5f3fc', 13, true); for (let k = 0; k < 8; k++) { const a = Math.random() * TAU; particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 0, life: 0.4, color: '#e0f2fe', size: 4 }); }
    if (P.shardBurst) for (const o of enemies) if (o !== e && !o.dead && d2(o.x, o.y, e.x, e.y) < 90 * 90) damageEnemy(o, 25 * P.shardBurst * P.wDmg); }
}
function shootIce() {
  const c = P.c, storm = P.blizzard > 0;
  if (P.overheat) { if (!P.emptyT || game.t > P.emptyT) { P.emptyT = game.t + 0.8; addText(P.x, P.y - 34, '¡Manos entumecidas!', '#93c5fd', 14, true, 0.7); } return false; }
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * rateBonus());
  P.flameT = game.t;
  if (!storm) { P.heat = (P.heat || 0) + P.fireCd * 100 / (3.6 * (P.heatCap || 1)); if (P.heat >= 100) { P.heat = 100; P.overheat = true; addText(P.x, P.y - 40, '¡Manos entumecidas!', '#93c5fd', 17, true, 1); } }
  const range = c.range * P.rangeMult * (storm ? 1.4 : 1), arc = 0.8;
  const hit = coneHit(range, arc, c.dmg * P.wDmg, c.knock, false);
  for (const e of hit) chillEnemy(e, storm ? 14 : 7);
  const hx = P.x + Math.cos(P.angle) * (P.r + 4), hy = P.y + Math.sin(P.angle) * (P.r + 4);
  for (let k = 0; k < 5; k++) { const aa = P.angle + rand(-arc / 2, arc / 2), sp = rand(0.55, 1) * range * 2.3; particles.push({ x: hx, y: hy, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, t: 0, life: 0.42, size: rand(4, 9), color: Math.random() < 0.5 ? '#bae6fd' : Math.random() < 0.5 ? '#f0f9ff' : '#38bdf8' }); }
  stats.shots++; P.recoil = 0.4; sfx('frost');
  return true;
}
// Giro: lanza un yoyó que va y vuelve (uno con cada mano)
function yoyoThrow() {
  const c = P.c, out = bullets.filter(b => b.o === P && b.style === 'yoyo').length;
  if (out >= 2) { P.fireCd = 0.05; return false; }
  P.fireCd = 1 / (c.fireRate * P.rateMult * (P.fury > 0 ? 1.3 : 1) * (ultBuff('yo') ? 2 : 1) * rateBonus());
  P.swing = -P.swing;
  bulletOut(P.x + Math.cos(P.angle + P.swing * 1.2) * 10, P.y + Math.sin(P.angle + P.swing * 1.2) * 10, P.angle + P.swing * 0.04, 950, c.dmg * P.wDmg, {
    life: 2, hitsLeft: 999, r: 9, color: '#cbd5e1', knock: c.knock, boomer: true, range: c.reach * P.reachMult, dist: 0, style: 'yoyo', side: P.swing });
  stats.shots++; P.recoil = 1; sfx('boomer');
  return true;
}
// Glotón: bocanadas, o el poder que haya copiado
const COPY = {
  escupidor: { name: 'Ácido', color: '#bef264' }, chaman: { name: 'Ácido', color: '#bef264' }, babosa: { name: 'Ácido', color: '#bef264' },
  kamikaze: { name: 'Bomba', color: '#f97316' }, arquero: { name: 'Flecha', color: '#fde68a' },
  tanque: { name: 'Piedra', color: '#a8a29e' }, golem: { name: 'Piedra', color: '#a8a29e' },
  murcielago: { name: 'Chillido', color: '#c4b5fd' }, fantasma: { name: 'Chillido', color: '#c4b5fd' }, arana: { name: 'Telaraña', color: '#e5e7eb' },
};
function glotonShot() {
  const c = P.c, cp = P.copy, cd = P.copyDmg || 1;
  if (P.inhale || P.fireCd > 0) return false;
  const a = P.angle, sx = P.x + Math.cos(a) * 20, sy = P.y + Math.sin(a) * 20;
  if (cp === 'Ácido') { P.fireCd = 1 / (3 * P.rateMult); bulletOut(sx, sy, a, 560, 14 * P.wDmg * cd, { life: 1, r: 7, color: '#bef264', knock: 3, style: 'orb', homing: 3, poison: true }); sfx('spit'); }
  else if (cp === 'Bomba') { P.fireCd = 1 / (1.4 * P.rateMult); bulletOut(sx, sy, a, 480, 30 * P.wDmg * cd, { life: 0.8, r: 9, color: '#f97316', knock: 6, style: 'ki', boom: { r: 95, k: 1.4 }, endBoom: { r: 95, dmg: 40 * cd } }); sfx('throw'); }
  else if (cp === 'Flecha') { P.fireCd = 1 / (3.2 * P.rateMult); bulletOut(sx, sy, a, 1100, 22 * P.wDmg * cd, { life: 0.8, hitsLeft: 4, r: 5, color: '#fde68a', knock: 6, style: 'arrowp' }); sfx('dart'); }
  else if (cp === 'Piedra') { P.fireCd = 1 / (1.2 * P.rateMult); const hits = coneHit(130, TAU, 45 * P.wDmg * cd, 40, true); for (const e of hits) stun(e, 0.6); rings.push({ x: P.x, y: P.y, r: 0, max: 130, t: 0, life: 0.35, color: '#a8a29e' }); game.shake = Math.max(game.shake, 6); sfx('punch'); }
  else if (cp === 'Chillido') { P.fireCd = 1 / (1.6 * P.rateMult); coneHit(260, 1.1, 20 * P.wDmg * cd, 30, false); for (let k = 0; k < 3; k++) rings.push({ x: sx, y: sy, r: 0, max: 80 + k * 60, t: -k * 0.06, life: 0.35, color: '#c4b5fd' }); sfx('whistle'); }
  else if (cp === 'Telaraña') { P.fireCd = 1 / (2.4 * P.rateMult); bulletOut(sx, sy, a, 700, 12 * P.wDmg * cd, { life: 0.8, r: 7, color: '#f8fafc', knock: 2, style: 'web', slow: 2.5 }); sfx('dart'); }
  else { P.fireCd = 1 / (c.fireRate * P.rateMult * rateBonus()); bulletOut(sx, sy, a, c.bulletSpeed, c.dmg * P.wDmg, { life: c.range / c.bulletSpeed, hitsLeft: 2 + P.pierce, r: c.bulletSize, color: c.bullet, knock: c.knock, style: 'air' }); sfx('dart'); }
  stats.shots++; P.recoil = 1;
  return true;
}
// Arácnido: telaraña para balancearse (con físicas de péndulo)
function webAttach() {
  const m = mouseWorld(); let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, L = clamp(d, 140, 400);
  const ax = clamp(P.x + dx / d * L, 0, WORLD.w), ay = clamp(P.y + dy / d * L, 0, WORLD.h);
  P.web = { ax, ay, L };
  if (P.svx === undefined) { P.svx = 0; P.svy = 0; }
  // impulso inicial de lado para empezar a balancearse
  const tx = -dy / d, ty = dx / d, sp = Math.hypot(P.svx, P.svy), mv = moveDir(), md = mv.x * tx + mv.y * ty, vd = P.svx * tx + P.svy * ty;
  const side = Math.abs(md) > 0.2 && (keys.has('KeyW') || keys.has('KeyA') || keys.has('KeyS') || keys.has('KeyD') || keys.has('ArrowUp') || keys.has('ArrowDown') || keys.has('ArrowLeft') || keys.has('ArrowRight') || (P.inp && (P.inp.mx || P.inp.my))) ? Math.sign(md) : Math.abs(vd) > 30 ? Math.sign(vd) : (P.lastSide || 1);   // se balancea hacia donde te mueves
  P.lastSide = side;
  if (sp < 380) { P.svx += tx * side * (380 - sp) + dx / d * 120; P.svy += ty * side * (380 - sp) + dy / d * 120; }
  sfx('throw');
}
// movimiento con inercia del Arácnido; devuelve true si se ha encargado él
function spiderMove(dt, mx, my) {
  if (P.svx === undefined) { P.svx = 0; P.svy = 0; }
  const speed = Math.hypot(P.svx, P.svy);
  if (!P.web && speed < 260) { P.svx = P.svy = 0; return false; }
  const pow = P.swingPow || 1;
  P.svx += mx * 650 * pow * dt; P.svy += my * 650 * pow * dt;
  if (P.web) {
    const w = P.web;
    w.L = Math.max(80, w.L - 150 * pow * dt);    // la telaraña tira y acorta: el balanceo coge velocidad
    P.x += P.svx * dt; P.y += P.svy * dt;
    const dx = P.x - w.ax, dy = P.y - w.ay, d = Math.hypot(dx, dy) || 1;
    if (d > w.L) {
      const nx = dx / d, ny = dy / d; P.x = w.ax + nx * w.L; P.y = w.ay + ny * w.L;
      const vr = P.svx * nx + P.svy * ny; if (vr > 0) { P.svx -= nx * vr; P.svy -= ny * vr; }
      const vt = Math.hypot(P.svx, P.svy); if (vt > 1) { const k = Math.min(1150, vt + 260 * pow * dt) / vt; P.svx *= k; P.svy *= k; }
    }
  } else {
    const f = Math.exp(-1.6 * dt); P.svx *= f; P.svy *= f;
    P.x += P.svx * dt; P.y += P.svy * dt;
  }
  const sp = Math.hypot(P.svx, P.svy);
  if (sp > 1150) { P.svx *= 1150 / sp; P.svy *= 1150 / sp; }
  P.x = clamp(P.x, P.r, WORLD.w - P.r); P.y = clamp(P.y, P.r, WORLD.h - P.r);
  if (P.x <= P.r || P.x >= WORLD.w - P.r) P.svx *= -0.4; if (P.y <= P.r || P.y >= WORLD.h - P.r) P.svy *= -0.4;
  P.swingFast = sp > 520;
  if (sp > 420) {   // arrolla a los enemigos con los que choca
    if (!P.swingHit) P.swingHit = new Map();
    for (const e of enemies) {
      if (e.dead || d2(e.x, e.y, P.x, P.y) > (P.r + e.r + 6) ** 2) continue;
      if (game.t - (P.swingHit.get(e) || -9) < 0.4) continue;
      P.swingHit.set(e, game.t);
      onHit(e, sp / 1000 * 50 * P.wDmg * (P.swingDmg || 1), P.svx / sp, P.svy / sp, 40);
    }
    if (Math.random() < 0.5) particles.push({ x: P.x, y: P.y, vx: 0, vy: 0, t: 0, life: 0.25, color: 'rgba(45,212,191,.6)', size: 9 });
  }
  return true;
}
// Psíquico: medidor de emoción
function addEmo(v) {
  if (P.c.id !== 'psiquico' || P.overflow > 0) return;
  P.emo = Math.min(100, (P.emo || 0) + v * (P.emoFast || 1));
  if (P.emo >= 100) psyBurst(6);
}
function psyBurst(dur) {
  P.emo = 0; P.overflow = dur; kfx({ k: 'pkaura', x: P.x, y: P.y, life: dur, cien: 1, q: P });
  const R = 420 * (P.emoBig || 1);
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) damageEnemy(e, 250 * P.wDmg);
  rings.push({ x: P.x, y: P.y, r: 0, max: R, t: 0, life: 0.8, color: '#e9d5ff' });
  rings.push({ x: P.x, y: P.y, r: 0, max: R * 0.7, t: 0, life: 0.6, color: '#a855f7' });
  burst(P.x, P.y, '#c084fc', 60, 600, 6);
  game.shake = 22; game.flash = Math.max(game.flash, 0.3);
  cutin('¡100 %!', 'La emoción se desborda');
  sfx('nuke');
}
// Visor con la legendaria: rayo continuo mientras se mantiene el clic
function visorBeam() {
  if (!(P.vbeamT > 0)) sfx('beam', 0.5);
  P.vbeamT = 0.12;
  if (P.fireCd > 0) return true;
  P.fireCd = 0.1;
  beamDamage(P.x + Math.cos(P.angle) * 14, P.y + Math.sin(P.angle) * 14, P.angle, 560 * P.rangeMult, 16, 7.5 * P.c.dmg * P.wDmg * P.rateMult * (P.fury > 0 ? 1.3 : 1) * 0.1, false);
  if (Math.random() < 0.3) sfx('zap');
  return true;
}
// Visor: rayo que rebota de enemigo en enemigo
function opticBounce() {
  const hit = [], n = 7 + (P.bounceExtra || 0), vsPts = [{ x: P.x, y: P.y }];
  let x = P.x, y = P.y, e = nearestEnemy(P.x + Math.cos(P.angle) * 150, P.y + Math.sin(P.angle) * 150, 500);
  for (let i = 0; i < n && e; i++) {
    hit.push(e);
    bolts.push({ pts: [{ x, y }, { x: e.x, y: e.y }], t: 0, life: 0.25, red: true });
    damageEnemy(e, 40 * P.wDmg); vsPts.push({ x: e.x, y: e.y });
    x = e.x; y = e.y;
    e = nearestEnemy(x, y, 320, hit);
  }
  if (vsPts.length > 1) vsBounceFx(vsPts); vsVisorFlash(P, 0.6);
}
// Triple-T: cada tercer golpe es un ¡TUN!
function batSwing() {
  const c = P.c, big = P.giant > 0 ? 1.6 : 1;
  P.tun = ((P.tun || 0) + 1) % (P.tunEvery || 3);
  const tun = P.tun === 0 || P.allTun || P.giant > 0;
  const range = c.reach * P.reachMult * big, arc = c.arc;
  const hits = coneHit(range, arc, c.dmg * P.wDmg * big * (tun ? 2.5 : 1), c.knock * (tun ? 1.8 : 1), false);
  if (tun) {
    for (const e of hits) stun(e, 0.8);
    rings.push({ x: P.x + Math.cos(P.angle) * range * 0.6, y: P.y + Math.sin(P.angle) * range * 0.6, r: 0, max: 90 * big, t: 0, life: 0.35, color: '#fbbf24' });
    addText(P.x, P.y - 44, '¡TUN!', '#fbbf24', 20 * big, true, 0.6);
    game.shake = Math.max(game.shake, 7); sfx('punch');
  } else sfx('claw');
  P.swing = -P.swing;
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: 0.25, style: 'blade', flip: P.swing, follow: true });
  stats.shots++;
  return true;
}
// Voltio: clic = disparo pequeño; mantener = cargar un cañonazo
function busterTap() {
  if (P.fireCd > 0 || P.vcharge > 0.15) return false;
  P.fireCd = 1 / (P.c.fireRate * P.rateMult * rateBonus());
  const [bx, by] = vlSpawn();
  bulletOut(bx, by, P.angle, 780, P.c.dmg * P.wDmg, { life: 0.85, hitsLeft: 1 + P.pierce, r: 5, color: '#fef08a', knock: 4, style: 'buster' });
  stats.shots++; P.recoil = 1; sfx('dart');
  return true;
}
function busterBig(f) {
  const [bx, by] = vlSpawn();
  bulletOut(bx, by, P.angle, 820, (25 + 75 * f) * P.wDmg, { life: 1.1, hitsLeft: 2 + Math.round(f * 4) + P.pierce, r: 8 + f * 12, color: '#fde047', knock: 10 + f * 20, style: 'buster', big: f,
    boom: P.busterBoom && f >= 1 ? { r: 90, k: 0.8 } : null });
  P.recoil = 1; stats.shots++;
  sfx('zap'); if (f >= 1) game.shake = Math.max(game.shake, 5);
}
function gainMask() {
  P.masks = (P.masks || 0) + 1;
  if (P.masks >= 3 && !(P.aku > 0)) { P.aku = 6 * (P.maskFast || 1); P.masks = 1; cutin('¡MÁSCARA DE TRES PLUMAS!', '¡Invencible!'); sfx('jackpot'); }
  else { addText(P.x, P.y - 50, '¡Máscara!', '#fde047', 16, true, 0.9); sfx('coin'); }
}
// ---- Omnichico: reloj con 9 alienígenas
const ALIENS = [
  { id: 'llama', name: 'Llamarada', col: '#f97316', sp: 1, def: 1 },
  { id: 'diamante', name: 'Diamante', col: '#22c55e', sp: 0.95, def: 0.7 },
  { id: 'turbo', name: 'Turbo', col: '#1e3a8a', sp: 1.9, def: 1 },
  { id: 'cuatro', name: 'Cuatrobrazos', col: '#dc2626', sp: 0.9, def: 0.6, sc: 1.35 },
  { id: 'espectro', name: 'Espectro', col: '#e5e7eb', sp: 1.05, def: 0.5 },
  { id: 'enredadera', name: 'Enredadera', col: '#65a30d', sp: 1, def: 0.9 },
  { id: 'fiera', name: 'Fiera', col: '#ea580c', sp: 1.3, def: 0.9 },
  { id: 'circuito', name: 'Circuito', col: '#16a34a', sp: 1, def: 1 },
  { id: 'minusculo', name: 'Minúsculo', col: '#9ca3af', sp: 1.4, def: 1, dodge: 0.4, sc: 0.6 },
  { id: 'chispa', name: 'Chispa', col: '#0f172a', sp: 1.1, def: 0.95 },
];
function omniTransform() {
  if (P.alienX) { addText(P.x, P.y - 40, 'Alien X no se puede quitar', '#e2e8f0', 13, true, 0.8); P.abCd = 0.4; return; }
  if (P.omniCd > 0) { addText(P.x, P.y - 40, `El reloj se está recargando (${Math.ceil(P.omniCd)} s)`, '#86efac', 13, true, 0.8); P.abCd = 0.3; return; }
  P.alien = (P.alienN || 0) % ALIENS.length; P.alienN = P.alien + 1;
  P.alienT = Math.max(P.alienT || 0, 20 * (P.omniLong || 1) + (P.omniExtra || 0));
  const A = ALIENS[P.alien];
  // el destello verde con el símbolo del reloj lo dibuja 89-omni.js al cambiar P.alien
  game.flash = Math.max(game.flash, 0.06); addText(P.x, P.y - 46, `¡${A.name}!`, A.col === '#1e3a8a' ? '#60a5fa' : A.col, 18, true, 0.9); sfx('magic');
}
function alienXTick(dt) {   // cada poco, un Big Bang sobre el grupo de enemigos más cercano; estrellas alrededor
  P.axBang -= dt;
  if (P.axBang <= 0) {
    P.axBang = 1.4; const e = nearestEnemy(P.x, P.y, 800);
    if (e) { const n0 = rings.length; explosionAt(e.x, e.y, 260 * P.wDmg, 190, '#e0e7ff'); rings.splice(n0, 1); omBang(e.x, e.y, 190); /* supernova (89-omni.js) */ for (let k = 0; k < 16; k++) { const a = Math.random() * TAU; particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, t: 0, life: 0.5, color: Math.random() < 0.5 ? '#f8fafc' : '#86efac', size: 4 }); } game.shake = Math.max(game.shake, 8); }
  }
  if (Math.random() < 0.6) { const a = Math.random() * TAU, d = 30 + Math.random() * 30; particles.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, vx: 0, vy: -20, t: 0, life: 0.6, color: Math.random() < 0.7 ? '#f8fafc' : '#86efac', size: 2 }); }
}
function omniAttack() {
  if (P.alienX) {   // Alien X: rayos de energía cósmica que lo atraviesan todo y estallan
    P.fireCd = 1 / (4 * P.rateMult); stats.shots++; P.recoil = 1;
    for (const off of [-0.08, 0, 0.08]) bulletOut(P.x + Math.cos(P.angle) * 24, P.y + Math.sin(P.angle) * 24, P.angle + off, 1900, 70 * P.wDmg, { life: 0.6, hitsLeft: 999, r: 9, color: '#e0e7ff', knock: 25, style: 'laser', boom: { r: 70, k: 0.6 } });
    game.shake = Math.max(game.shake, 3); sfx('zap'); return true;
  }
  const A = P.alien >= 0 ? ALIENS[P.alien].id : 'humano', dm = P.wDmg, ult = P.ultimate > 0, big = ult ? 1.3 : 1;
  const sl = (range, arc, style, fx) => { P.swing = -P.swing; slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: fx === 'quad' ? 0.24 : 0.18, style, fx, flip: P.swing, follow: true }); };
  stats.shots++; P.recoil = 1;
  switch (A) {
    case 'llama': P.fireCd = 1 / (3.2 * P.rateMult); bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle, 620, 22 * dm, { life: 0.9, hitsLeft: 1, r: 8 * big, color: '#f97316', knock: 6, style: 'fireball', burn: 10, boom: ult ? { r: 70, k: 0.6 } : null }); sfx('throw'); break;
    case 'diamante': P.fireCd = 1 / (1.6 * P.rateMult); for (let k = -2; k <= 2; k++) bulletOut(P.x, P.y, P.angle + k * 0.12, 820, 15 * dm, { life: 0.6, hitsLeft: 3, r: 5 * big, color: '#4ade80', knock: 6, style: 'gem' }); sfx('dart'); break;
    case 'turbo': P.fireCd = 1 / (7 * P.rateMult); coneHit(80 * big, 1.6, 13 * dm, 8, false); sl(80 * big, 1.6, 'blade', 'speed'); sfx('claw'); break;
    case 'cuatro': P.fireCd = 1 / (1.3 * P.rateMult); coneHit(118 * big, 1.6, 58 * dm, 70, false); sl(118 * big, 1.4, 'punch', 'quad'); game.shake = Math.max(game.shake, 5); sfx('punch'); break;
    case 'espectro': P.fireCd = 1 / (3 * P.rateMult); coneHit(92 * big, 1.8, 20 * dm, 10, false).forEach(e => { e.slow = Math.max(e.slow, 0.8); }); sl(92 * big, 1.8, 'claw', 'ghost'); sfx('claw'); break;
    case 'enredadera': P.fireCd = 1 / (2 * P.rateMult); coneHit(185 * big, 0.45, 26 * dm, 14, false).forEach(e => { e.slow = Math.max(e.slow, 1.2); }); sl(185 * big, 0.45, 'blade', 'vine'); sfx('whistle'); break;
    case 'fiera': { P.fireCd = 1 / (3.2 * P.rateMult); const h = coneHit(80 * big, 1.4, 22 * dm, 10, false); P.hp = Math.min(P.maxHp, P.hp + h.length); sl(80 * big, 1.4, 'claw', 'fierce'); sfx('bite'); break; }
    case 'circuito': P.fireCd = 1 / (10 * P.rateMult); bulletOut(P.x + Math.cos(P.angle) * 18, P.y + Math.sin(P.angle) * 18, P.angle + rand(-0.03, 0.03), 1500, 9 * dm, { life: 0.5, hitsLeft: 2, r: 3.5 * big, color: '#4ade80', knock: 2, style: 'laser' }); if (Math.random() < 0.3) sfx('zap'); break;
    case 'chispa': {   // descarga eléctrica continua: un rayo que salta de enemigo en enemigo mientras mantienes el clic
      P.fireCd = 1 / (12 * P.rateMult); const reach = 330 * big; let src = { x: P.x + Math.cos(P.angle) * 16, y: P.y + Math.sin(P.angle) * 16 }, hit = new Set();
      let tgt = null, bd = 1e18; for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = dx * dx + dy * dy; if (d < (reach + e.r) ** 2 && Math.abs(angDiff(Math.atan2(dy, dx), P.angle)) < 0.55 && d < bd && !losBlocked(P.x, P.y, e.x, e.y)) { bd = d; tgt = e; } }
      if (!tgt) { const L = rayClip(P.x, P.y, P.angle, 200 * big); bolts.push({ pts: jagged(src.x, src.y, P.x + Math.cos(P.angle) * L, P.y + Math.sin(P.angle) * L, 7), t: 0, life: 0.08 }); }
      for (let k = 0; tgt && k < (ult ? 6 : 4); k++) {
        hit.add(tgt); damageEnemy(tgt, 6.5 * dm); tgt.slow = Math.max(tgt.slow || 0, 0.3); if (Math.random() < 0.06) stun(tgt, 0.25);
        bolts.push({ pts: jagged(src.x, src.y, tgt.x, tgt.y, 7), t: 0, life: 0.08 }); omChispaFx(src.x, src.y, tgt.x, tgt.y);
        src = tgt; let nx = null, nd = (160 * big) ** 2; for (const e of enemies) { if (e.dead || hit.has(e)) continue; const d = d2(e.x, e.y, src.x, src.y); if (d < nd) { nd = d; nx = e; } } tgt = nx;
      }
      if (Math.random() < 0.25) sfx('zap'); P.recoil = 0.3; break; }
    case 'minusculo': P.fireCd = 1 / (6 * P.rateMult); coneHit(46 * big, 1.4, 8 * dm, 6, false); sl(46 * big, 1.4, 'punch'); sfx('claw'); break;
    default: P.fireCd = 1 / (3 * P.rateMult); coneHit(62, 1.2, 8 * dm, 8, false); sl(62, 1.2, 'punch'); sfx('punch');
  }
  return true;
}
// Omnichico: cada alienígena con su aspecto
function drawOmni(c, x, y, a, o) {
  const al = o.alien >= 0 ? ALIENS[o.alien] : null, r = c.r * (al && al.sc ? al.sc : 1) * (o.ultimate ? 1.25 : 1), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  if (o.alienX) {   // Alien X: cuerpo negro lleno de estrellas, cuernos blancos y ojos verdes
    const R = c.r * 1.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 2.1); gl.addColorStop(0, 'rgba(255,255,255,.25)'); gl.addColorStop(1, 'rgba(34,197,94,0)'); ctx.fillStyle = gl; circle(0, 0, R * 2.1); ctx.fill(); ctx.restore();
    for (const s2 of [-1, 1]) { hcirc(R * 0.4, s2 * R * 0.9, R * 0.3, '#09090b', '#e2e8f0', 1.5); hpoly([[-R * 0.1, s2 * R * 0.55], [-R * 0.9, s2 * R * 1.35], [-R * 1.15, s2 * R * 1.05], [-R * 0.45, s2 * R * 0.4]], '#f8fafc', '#94a3b8', 1.2); }
    hcirc(0, 0, R, '#09090b', '#e2e8f0', 2);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 1, 0, TAU); ctx.clip();
    for (let k = 0; k < 22; k++) { const sx = Math.sin(k * 12.9898) * R, sy = Math.cos(k * 78.233) * R, tw = 0.5 + 0.5 * Math.sin(t * 3 + k); hcirc(sx, sy, 0.8 + (k % 3) * 0.5 * tw, `rgba(255,255,255,${0.4 + tw * 0.6})`); }
    hrect(-R * 0.1, -R, R * 0.06, R * 2, 'rgba(226,232,240,.5)'); ctx.restore();
    for (const s2 of [-1, 1]) { hell(R * 0.55, s2 * R * 0.3, R * 0.14, R * 0.22, 0, '#22c55e', '#f8fafc', 1.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(R * 0.55, s2 * R * 0.3, R * 0.26, 'rgba(74,222,128,.35)'); ctx.restore(); }
    ctx.restore(); return;
  }
  if (o.ultimate) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(0, 0, r + 10, 'rgba(74,222,128,.25)'); ctx.restore(); }
  if (!al && HEROES.ben10) { ctx.restore(); drawHero(BEN10_C, x, y, a, o); return; }   // el chico (133-fichas2.js)
  if (!al) {   // el chico: pelo castaño, camiseta verde y el reloj
    for (const s2 of [-1, 1]) hell(-3, s2 * r * 0.9, r * 0.48, r * 0.4, 0, '#16a34a', '#14532d', 2);
    hrect(-r * 0.2, -r * 1.1, r * 0.25, r * 2.2, '#111827');
    hhand(9, r * 0.6, SKIN.claro); hhand(8, -r * 0.75, SKIN.claro); hcirc(5, r * 0.65, 3.5, '#111827', '#4ade80', 1.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(5, r * 0.65, 2, '#4ade80'); ctx.restore();
    hcirc(0, 0, r, SKIN.claro, '#c08457', 2); hair(r, '#6b3a1e', 0.95); heyes(r, o, '#14532d', 2, 0.6, 0.3);
  } else if (AYO[al.id]) { AYO[al.id](r, t, o); if (al.id !== 'llama') ayMark(-r * 0.3, 0, r * 0.15);   // 143-aliados.js
  } else {
    const col = al.col, dark = shade(col, -0.4);
    const arms = al.id === 'cuatro' ? [-1, -0.45, 0.45, 1] : [-1, 1];
    for (const s2 of arms) hcirc(r * 0.45 + (Math.abs(s2) < 1 ? 4 : 0), s2 * r * 0.85, r * 0.3, col, dark, 1.5);
    if (al.id === 'turbo') hpoly([[-r * 0.6, -4], [-r * 2, 0], [-r * 0.6, 4]], '#111827');
    if (al.id === 'enredadera') for (let k = 0; k < 6; k++) { const aa = k * TAU / 6 + t; hell(Math.cos(aa) * r * 1.05, Math.sin(aa) * r * 1.05, r * 0.45, r * 0.22, aa, '#84cc16', '#365314', 1); }
    if (al.id === 'espectro') ctx.globalAlpha *= 0.8;
    hcirc(0, 0, r, col, dark, 2);
    if (al.id === 'llama') { spikyHair(r, '#facc15', 7, 0.45, 0.9, '#f97316', 2); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(0, 0, r * 1.2, 'rgba(249,115,22,.25)'); ctx.restore(); for (const s2 of [-1, 1]) hcirc(r * 0.55, s2 * r * 0.3, 2, '#fde68a'); }
    else if (al.id === 'diamante') { for (let k = 0; k < 5; k++) { const aa = Math.PI + (k - 2) * 0.45; hpoly([[Math.cos(aa - 0.2) * r * 0.6, Math.sin(aa - 0.2) * r * 0.6], [Math.cos(aa) * r * 1.6, Math.sin(aa) * r * 1.6], [Math.cos(aa + 0.2) * r * 0.6, Math.sin(aa + 0.2) * r * 0.6]], '#4ade80', '#14532d', 1); } for (const s2 of [-1, 1]) hcirc(r * 0.55, s2 * r * 0.3, 2.2, '#052e16'); }
    else if (al.id === 'turbo') { hrect(r * 0.3, -r * 0.7, r * 0.5, r * 1.4, '#0b0d10', null, 0, 3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; hrect(r * 0.4, -r * 0.55, r * 0.25, r * 1.1, 'rgba(96,165,250,.8)'); ctx.restore(); hpoly([[-r * 0.2, -r * 0.4], [-r * 1.3, 0], [-r * 0.2, r * 0.4]], '#0b0d10'); }
    else if (al.id === 'cuatro') { for (const s2 of [-1, -0.35, 0.35, 1]) hcirc(r * 0.55, s2 * r * 0.4, 1.8, '#facc15'); hrect(-r * 0.2, -r * 0.4, r * 0.3, r * 0.8, '#111827'); }
    else if (al.id === 'espectro') { for (let k = -1; k <= 1; k++) hrect(-r * 0.7, k * r * 0.45 - 1.5, r * 1.1, 3, '#111827'); hcirc(r * 0.5, 0, r * 0.32, '#111827'); hcirc(r * 0.55, 0, r * 0.16, '#a78bfa'); }
    else if (al.id === 'enredadera') { hcirc(r * 0.45, 0, r * 0.3, '#fef9c3', '#365314', 1); hcirc(r * 0.5, 0, r * 0.13, '#111'); }
    else if (al.id === 'fiera') { for (let k = 0; k < 8; k++) { const aa = Math.PI + (k - 3.5) * 0.3; hpoly([[Math.cos(aa - 0.12) * r * 0.8, Math.sin(aa - 0.12) * r * 0.8], [Math.cos(aa) * r * 1.35, Math.sin(aa) * r * 1.35], [Math.cos(aa + 0.12) * r * 0.8, Math.sin(aa + 0.12) * r * 0.8]], '#c2410c'); } for (let k = -2; k <= 2; k++) hpoly([[r * 0.75, k * 2.5 - 1], [r * 1.0, k * 2.5], [r * 0.75, k * 2.5 + 1]], '#f8fafc'); }
    else if (al.id === 'circuito') { hcirc(0, 0, r * 0.98, '#111827', '#16a34a', 2); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const aa = k * 1.57 + 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(aa) * r * 0.3, Math.sin(aa) * r * 0.3); ctx.lineTo(Math.cos(aa) * r * 0.9, Math.sin(aa) * r * 0.9); ctx.stroke(); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; hcirc(r * 0.5, 0, r * 0.3, 'rgba(74,222,128,.9)'); ctx.restore(); }
    else if (al.id === 'chispa') {   // negro y azul, antenas con enchufe, ojo único verde y chispas
      for (const s2 of [-1, 1]) { ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.3, s2 * r * 0.5); ctx.quadraticCurveTo(-r * 1.3, s2 * r * 1.2, -r * 1.7, s2 * r * 0.6); ctx.stroke(); hrect(-r * 1.9, s2 * r * 0.6 - 3, 6, 6, '#e2e8f0', '#0f172a', 1); }
      hrect(-r * 0.6, -r * 0.18, r * 1.3, r * 0.36, '#3b82f6'); hcirc(r * 0.45, 0, r * 0.32, '#f8fafc', '#0f172a', 1); hcirc(r * 0.52, 0, r * 0.16, '#22c55e');
      if (Math.random() < 0.5) { ctx.strokeStyle = '#bfdbfe'; ctx.lineWidth = 1.5; ctx.beginPath(); const aa = Math.random() * TAU; ctx.moveTo(Math.cos(aa) * r, Math.sin(aa) * r); ctx.lineTo(Math.cos(aa + 0.2) * r * 1.5, Math.sin(aa + 0.2) * r * 1.5); ctx.lineTo(Math.cos(aa - 0.1) * r * 1.8, Math.sin(aa - 0.1) * r * 1.8); ctx.stroke(); } }
    else if (al.id === 'minusculo') { for (const s2 of [-1, 1]) { hcirc(r * 0.4, s2 * r * 0.38, r * 0.32, '#4ade80', '#14532d', 1); hcirc(r * 0.5, s2 * r * 0.38, r * 0.12, '#111'); } }
    hcirc(-r * 0.2, 0, 3.5, '#111827', '#4ade80', 1.2);   // el símbolo del reloj en el pecho
  }
  ctx.restore();
}
// ---- Garras: zarpazos con 3 garras
function clawSwipe() {
  const c = P.c, range = c.reach * P.reachMult, ber = P.berserkW > 0;
  const hits = coneHit(range, c.arc, c.dmg * P.wDmg, c.knock, false);
  if (ber) P.hp = Math.min(P.maxHp, P.hp + hits.length * 2);
  P.swing = -P.swing; gwSwipe(hits);   // 71-garras.js
  stats.shots++; sfx('claw');
  return true;
}
// ---- Rayo: coche de carreras
function ryChampion(t) {   // modo campeón (ulti): escapes en llamas, halo dorado, estela de tricolores y chispas del asfalto; en coordenadas del coche (mira a +x)
  const g = ctx, low = OPT.fx === 'bajo'; g.save();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.12 * Math.sin(t * 9); g.drawImage(rkGlowSpr('250,204,21'), -62, -50, 118, 100); g.globalAlpha = 0.4; g.drawImage(rkGlowSpr('255,110,30'), -112, -42, 110, 84);
  if (!low) for (let i = 0; i < 5; i++) { const y = -13 + i * 6.5, L = 74 + 22 * Math.sin(t * 13 + i * 2.1), gr = g.createLinearGradient(-20, 0, -20 - L, 0), c = ['255,214,70', '255,120,40', '255,240,200', '255,120,40', '255,214,70'][i]; gr.addColorStop(0, `rgba(${c},.6)`); gr.addColorStop(1, `rgba(${c},0)`); g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.moveTo(-20, y - 2.2); g.quadraticCurveTo(-20 - L * 0.5, y - 1.6, -20 - L, y + 2 * Math.sin(t * 8 + i)); g.quadraticCurveTo(-20 - L * 0.5, y + 1.6, -20, y + 2.2); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  for (const s of [-1, 1]) for (let k = 0; k < (low ? 1 : 2); k++) efLengua(g, 'fuego', -25 + k * 4, s * (9 - k * 3), (k ? 40 : 62) + 9 * Math.sin(t * 21 + s * 2 + k), Math.PI + s * (0.1 + 0.05 * Math.sin(t * 15 + k)), t * 1.3 + s * 0.4 + k * 0.7, 0.95, s > 0);
  if (!low) for (let i = 0; i < 14; i++) { const f = (t * 2.6 + srnd(i, 61)) % 1, n = Math.floor(t * 2.6 + srnd(i, 61)) + i * 7, s = i % 2 ? 1 : -1, x = -14 - f * (40 + srnd(n, 62) * 50), y = s * (14 + f * (6 + srnd(n, 63) * 16)); g.globalAlpha = 1 - f; g.strokeStyle = i % 3 ? '#ffd166' : '#fff3c4'; g.lineWidth = 1.6 * (1 - f) + 0.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7 * (1 - f) + 2, y - s * 2 * (1 - f)); g.stroke(); }
  g.restore();
}
function drawCar(c, x, y, a, o) {   // coche de carreras: la luz viene siempre de arriba a la izquierda, gire hacia donde gire
  const cs = Math.cos(a), sn = Math.sin(a), lx = -(cs * 0.55 + sn * 0.83), ly = sn * 0.55 - cs * 0.83, hurt = o.hurtFlash > 0, st = Q => Q && (Q.steer || 0), t = o.t || 0;
  if (o.big) { ctx.save(); ctx.globalAlpha *= 0.55; ctx.translate(x + 4, y + 7); ctx.rotate(a); ctx.drawImage(cdSoft('0,0,0'), -40, -25, 78, 50); ctx.restore(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  if (o.champ) ryChampion(o.t || 0);
  const lin = (y0, h, C) => { const G = ctx.createLinearGradient(0, y0, 0, y0 + h), u = clamp(0.5 + ly * 0.36, 0.12, 0.88); G.addColorStop(0, C[2]); G.addColorStop(u * 0.6, C[1]); G.addColorStop(u, C[0]); G.addColorStop(u + (1 - u) * 0.4, C[1]); G.addColorStop(1, C[2]); return G; };
  for (const [wx, wy] of [[-13, -13.4], [13, -13], [-13, 13.4], [13, 13]]) {   // ruedas: goma con dibujo y el canto de la llanta
    ctx.save(); ctx.translate(wx, wy); if (wx > 0) ctx.rotate(st(o.pl) * 0.4); hrect(-6.4, -3.4, 12.8, 6.8, lin(-3.4, 6.8, ['#4b5364', '#232936', '#0c0f17']), '#07090f', 1, 2.4); ctx.strokeStyle = 'rgba(150,162,186,.5)'; ctx.lineWidth = 0.7; ctx.beginPath(); for (let k = -5; k < 6; k += 2) { ctx.moveTo(k, -3); ctx.lineTo(k + 0.8, 3); } ctx.stroke(); ctx.restore();
  }
  const cas = k => { ctx.beginPath(); ctx.moveTo(-23 * k, -10.6 * k); ctx.quadraticCurveTo(-18 * k, -14.6 * k, -10 * k, -13.4 * k); ctx.quadraticCurveTo(-1 * k, -11.2 * k, 8 * k, -13 * k); ctx.quadraticCurveTo(18 * k, -14 * k, 22.6 * k, -8.6 * k); ctx.quadraticCurveTo(25.6 * k, 0, 22.6 * k, 8.6 * k); ctx.quadraticCurveTo(18 * k, 14 * k, 8 * k, 13 * k); ctx.quadraticCurveTo(-1 * k, 11.2 * k, -10 * k, 13.4 * k); ctx.quadraticCurveTo(-18 * k, 14.6 * k, -23 * k, 10.6 * k); ctx.quadraticCurveTo(-25 * k, 0, -23 * k, -10.6 * k); ctx.closePath(); };
  cas(1); ctx.fillStyle = dvBola(0, 0, 27, lx, ly, hurt ? ['#ffe4e4', '#fca5a5', '#e36b6b', '#a03030'] : ['#ff6a55', '#e6261f', '#b31217', '#6b0a10']); ctx.fill(); ctx.strokeStyle = '#3d060a'; ctx.lineWidth = 1.9; ctx.stroke();
  ctx.save(); ctx.clip();
  for (const sg of [-1, 1]) { const P2 = [[-21, 8.8], [-7, 9.6], [-10.5, 6.2], [4, 7.6], [0.5, 10], [13, 10.6], [2.2, 3.7], [-1.4, 5.6], [-13, 3.6], [-10, 6.6]].map(p => [p[0], p[1] * sg]); hpoly(P2, '#ff9d1a', '#8c2a06', 1.2); hpoly(P2.map(p => [p[0] * 0.95 - 0.3, sg * (Math.abs(p[1]) * 0.88 + 0.9)]), '#ffe04a'); }   // el rayo pintado, con su sombra naranja
  ctx.strokeStyle = 'rgba(60,4,8,.55)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(6, -13); ctx.quadraticCurveTo(3.4, -6, 3.6, 0); ctx.quadraticCurveTo(3.4, 6, 6, 13); ctx.moveTo(-15.4, -13); ctx.quadraticCurveTo(-13.6, 0, -15.4, 13); ctx.stroke();   // juntas del capó y del maletero
  ctx.restore();
  hrect(-12.6, -7, 15.4, 14, dvBola(-5, 0, 11, lx, ly, ['#ff8a72', '#e6261f', '#c0181b', '#861016']), 'rgba(70,6,10,.8)', 1, 5); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-5 + lx * 3.6, ly * 3.6, 4.6, 1.5, Math.atan2(lx, -ly) , 0, TAU); ctx.fill();   // techo
  hpoly([[-13.6, -6], [-17, -7.4], [-17, 7.4], [-13.6, 6]], '#2b3a52', '#14070a', 0.9); ctx.strokeStyle = 'rgba(170,215,255,.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-15.4, -5); ctx.lineTo(-15.4, 2); ctx.stroke();   // luneta
  { ctx.beginPath(); ctx.moveTo(3.4, -7.6); ctx.quadraticCurveTo(9, -9.8, 14.4, -9); ctx.quadraticCurveTo(17.6, 0, 14.4, 9); ctx.quadraticCurveTo(9, 9.8, 3.4, 7.6); ctx.quadraticCurveTo(4.8, 0, 3.4, -7.6); ctx.closePath(); const G = ctx.createLinearGradient(3, 0, 16, 0); G.addColorStop(0, '#b7d9f0'); G.addColorStop(0.35, '#f3fbff'); G.addColorStop(1, '#dcedfa'); ctx.fillStyle = G; ctx.fill(); ctx.strokeStyle = '#3d060a'; ctx.lineWidth = 1.4; ctx.stroke(); }   // parabrisas con los ojos
  for (const sg of [-1, 1]) { hcirc(10.2, sg * 4.1, 3, dvBola(10.2, sg * 4.1, 3, lx, ly, ['#8fd0ff', '#2f7fe6', '#1b4fb0', '#0f2f70'])); hcirc(10.9, sg * 4.1, 1.5, '#0b1220'); hcirc(9.8 + lx, sg * 4.1 + ly, 0.8, '#ffffff'); }
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(5.6, -7.6); ctx.lineTo(7.2, -8); ctx.lineTo(8, -1); ctx.lineTo(6.6, -1); ctx.fill();
  for (const sg of [-1, 1]) { hrect(-26.6, sg * 6 - 1.1, 6, 2.2, '#5c0b10', '#26040a', 0.7, 1); ctx.save(); ctx.translate(21.2, sg * 6.8); ctx.rotate(sg * 0.5); hell(0, 0, 1.9, 3.1, 0, '#fff6c8', '#5c1a08', 0.9); hell(0.3, 0, 0.9, 1.8, 0, '#ffffff'); ctx.restore(); }   // soportes del alerón y faros
  hrect(-30.4, -13.6, 6.4, 27.2, lin(-13.6, 27.2, ['#ff7a62', '#cf1d1d', '#7d0d13']), '#3d060a', 1.4, 2.4); for (const sg of [-1, 1]) hrect(-31.2, sg * 13.4 - 1.3, 8.2, 2.6, '#ffc92e', '#6b3a04', 0.8, 1); ctx.strokeStyle = 'rgba(255,214,200,.6)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-29, -11); ctx.lineTo(-29, 11); ctx.stroke();   // alerón
  hrect(22.4, -3.6, 1.6, 7.2, '#2a0508', null, 0, 0.8);
  ctx.save(); const la = Math.atan2(ly, lx); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 60, la - 0.8, la + 0.8); ctx.clip(); cas(0.94); ctx.strokeStyle = 'rgba(255,225,215,.8)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  ctx.restore();
}
// ---- Esponja: cuadrada, con agujeros, ojos grandes y dientes
function drawSponge(c, x, y, a, o) {
  const r = c.r;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  for (const s2 of [-1, 1]) { hrect(-6, s2 * (r + 2) - 3, 10, 6, '#fde047', '#a16207', 1); hhand(8, s2 * (r + 2), '#fde047', '#a16207', 4); }
  const cs = Math.cos(a), sn = Math.sin(a), lx = -(cs * 0.55 + sn * 0.83), ly = sn * 0.55 - cs * 0.83, B = r * 0.98;
  ctx.beginPath(); for (let k = 0; k < 4; k++) { const [ax, ay, bx, by] = [[-B, -B, B, -B], [B, -B, B, B], [B, B, -B, B], [-B, B, -B, -B]][k], nx = Math.sign(by - ay), ny = -Math.sign(bx - ax); for (let i = 0; i < 8; i++) { const u = i / 8, w = Math.sin(i * Math.PI / 2 * 1.99 + k) * r * 0.045; ctx.lineTo(ax + (bx - ax) * u + nx * w, ay + (by - ay) * u + ny * w); } } ctx.closePath();   // canto ondulado de esponja
  ctx.fillStyle = dvBola(0, 0, r * 1.45, lx, ly, o.hurtFlash > 0 ? ['#ffe4e4', '#fca5a5', '#e36b6b', '#a03030'] : ['#fff8a8', '#fbe046', '#e5b21c', '#a87408']); ctx.fill(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#6b4a06'; ctx.lineWidth = 1.9; ctx.stroke();
  { const G = ctx.createLinearGradient(0, -r, 0, r), cl = ly < 0; G.addColorStop(0, cl ? '#c07a3a' : '#5e2e0c'); G.addColorStop(0.5, '#96521c'); G.addColorStop(1, cl ? '#5e2e0c' : '#c07a3a'); hrect(-r, -r * 0.98, r * 0.44, r * 1.96, G, '#3d1c06', 1.2, 2); hrect(-r * 0.6, -r * 0.98, r * 0.13, r * 1.96, '#fdfdfd', '#8d8a80', 0.6); for (const k of [-0.68, -0.25, 0.25, 0.68]) hrect(-r * 0.86, r * k - r * 0.13, r * 0.09, r * 0.26, '#1c0f08', null, 0, 0.6); }   // pantalón con cinturón y camisa
  for (const [px, py, pr] of [[-0.02, -0.72, 2.6], [0.22, 0.72, 2.1], [-0.22, 0.24, 1.9], [0.84, -0.82, 1.5], [-0.26, -0.3, 1.4], [0.8, 0.84, 1.6]]) { hell(r * px, r * py, pr, pr * 1.25, 0.3, '#b98a0c', '#8f6806', 0.6); hell(r * px + lx * -0.6, r * py + ly * -0.6, pr * 0.66, pr * 0.85, 0.3, '#d9ab1e'); }
  for (const s2 of [-1, 1]) { hcirc(r * 0.45, s2 * r * 0.4, r * 0.32, '#fff', '#111', 1); hcirc(r * 0.55, s2 * r * 0.4, r * 0.15, '#38bdf8'); hcirc(r * 0.58, s2 * r * 0.4, r * 0.07, '#111'); }
  hrect(r * 0.88, -4, 4, 3.5, '#fff', '#a16207', 0.6); hrect(r * 0.88, 0.5, 4, 3.5, '#fff', '#a16207', 0.6);
  hpoly([[r * 0.7, -1.5], [r * 1.25, -0.5], [r * 1.25, 0.5], [r * 0.7, 1.5]], '#facc15', '#a16207', 0.8);   // nariz larga
  ctx.restore();
}
// ---- Coloso: máquina de guerra
function warLaser() { return true; }   // en la máquina de guerra el clic carga (ver warCharge)
function warCharge(dt) {   // mantener el clic: los ojos y el pecho cargan; al soltar salen varios láseres a la vez
  if (mouse.down) {
    P.wch = Math.min(1, (P.wch || 0) + dt / 1.1);
    if (Math.random() < 0.8) { const a = Math.random() * TAU, d = 30 + Math.random() * 20, ex = P.x + Math.cos(P.angle) * 26, ey = P.y + Math.sin(P.angle) * 26; particles.push({ x: ex + Math.cos(a) * d, y: ey + Math.sin(a) * d, vx: -Math.cos(a) * d * 3, vy: -Math.sin(a) * d * 3, t: 0, life: 0.3, color: P.wch >= 1 ? '#fff' : '#f87171', size: 3 + P.wch * 2 }); }
    if (P.wch >= 1 && !P.wchFull) { P.wchFull = true; sfx('charge', 0.5); rings.push({ x: P.x, y: P.y, r: 0, max: 70, t: 0, life: 0.3, color: '#ef4444' }); }
  } else if ((P.wch || 0) > 0) {
    const ch = P.wch; P.wch = 0; P.wchFull = false;
    if (ch < 0.12) return;
    const n = 2 + Math.round(ch * 5), spread = 0.05 + ch * 0.22, full = ch >= 1;
    for (let k = 0; k < n; k++) {
      const off = n > 1 ? (k / (n - 1) - 0.5) * spread : 0, a = P.angle + off, side = (k / Math.max(1, n - 1) - 0.5) * 2;
      const ox = P.x + Math.cos(P.angle) * 26 + Math.cos(P.angle + Math.PI / 2) * side * 12, oy = P.y + Math.sin(P.angle) * 26 + Math.sin(P.angle + Math.PI / 2) * side * 12;
      bulletOut(ox, oy, a, 2200, (45 + ch * 110) * P.wDmg, { life: 0.5 + ch * 0.25, hitsLeft: full ? 999 : 8, r: 6 + ch * 8, color: full ? '#fecaca' : '#ef4444', knock: 20 + ch * 30, style: 'laser', boom: { r: 40 + ch * 50, k: 0.5 } });
    }
    for (let k = 0; k < 14; k++) particles.push({ x: P.x + Math.cos(P.angle) * 30, y: P.y + Math.sin(P.angle) * 30, vx: Math.cos(P.angle + rand(-0.8, 0.8)) * 420, vy: Math.sin(P.angle + rand(-0.8, 0.8)) * 420, t: 0, life: 0.25, color: '#fecaca', size: 5 });
    P.recoil = 1; stats.shots++; game.shake = Math.max(game.shake, 4 + ch * 10); sfx('zap'); if (full) sfx('beam', 0.5);
  }
}
function warLaserOld() {
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (5 * P.rateMult);
  for (const s2 of [-1, 1]) { const ox = P.x + Math.cos(P.angle) * 22 + Math.cos(P.angle + Math.PI / 2) * s2 * 9, oy = P.y + Math.sin(P.angle) * 22 + Math.sin(P.angle + Math.PI / 2) * s2 * 9; bulletOut(ox, oy, P.angle + rand(-0.02, 0.02), 1700, 60 * P.wDmg, { life: 0.55, hitsLeft: 6, r: 8, color: '#ef4444', knock: 14, style: 'laser', boom: { r: 45, k: 0.4 } }); }
  for (let k = 0; k < 4; k++) particles.push({ x: P.x + Math.cos(P.angle) * 30, y: P.y + Math.sin(P.angle) * 30, vx: Math.cos(P.angle + rand(-0.6, 0.6)) * 260, vy: Math.sin(P.angle + rand(-0.6, 0.6)) * 260, t: 0, life: 0.18, color: '#fecaca', size: 4 });
  P.recoil = 1; stats.shots++; game.shake = Math.max(game.shake, 3); sfx('zap');
  return true;
}
function updateWar(dt) {
  P.war -= dt; P.warT -= dt; P.warM -= dt; P.warZ -= dt;
  if (P.warT <= 0) {   // láseres de la espalda: disparan solos al enemigo más cercano
    P.warT = 0.16; const e = nearestEnemy(P.x, P.y, 650);
    if (e) for (const s2 of [-1, 1]) { const bx = P.x - Math.cos(P.angle) * 10 + Math.cos(P.angle + Math.PI / 2) * s2 * 22, by = P.y - Math.sin(P.angle) * 10 + Math.sin(P.angle + Math.PI / 2) * s2 * 22; bulletOut(bx, by, Math.atan2(e.y - by, e.x - bx) + rand(-0.05, 0.05), 1300, 16 * P.wDmg, { life: 0.6, hitsLeft: 2, r: 3.5, color: '#f87171', knock: 3, style: 'laser' }); }
  }
  if (P.warM <= 0) {   // misiles cada poco
    P.warM = 1.1;
    for (let k = 0; k < 3; k++) later(k * 0.08, () => bulletOut(P.x, P.y, P.angle + Math.PI + (k - 1) * 0.6, 520, 45 * P.wDmg, { life: 2.5, r: 6, color: '#f97316', knock: 8, style: 'missile', homing: 6, boom: { r: 80, k: 1 } }));
    sfx('throw');
  }
  if (P.warZ <= 0) {   // torre tesla: descargas a todos los que están cerca
    P.warZ = 0.35; const R = 240; let n = 0;
    for (const e of enemies) {
      if (e.dead || e.dummy && false || d2(e.x, e.y, P.x, P.y) > R * R || n >= 10) continue;
      n++; damageEnemy(e, 26 * P.wDmg); stun(e, 0.15);
      const pts = []; for (let i = 0; i <= 6; i++) { const f = i / 6; pts.push({ x: P.x + (e.x - P.x) * f + (i && i < 6 ? rand(-14, 14) : 0), y: P.y + (e.y - P.y) * f + (i && i < 6 ? rand(-14, 14) : 0) }); }
      bolts.push({ pts, t: 0, life: 0.18 });
    }
    if (n) sfx('zap');
  }
  if (Math.random() < 0.4) particles.push({ x: P.x + rand(-20, 20), y: P.y + rand(-20, 20), vx: 0, vy: -60, t: 0, life: 0.4, color: Math.random() < 0.5 ? '#ef4444' : '#fde68a', size: 4 });
  if (P.war <= 0) { P.war = 0; addText(P.x, P.y - 50, 'Fin de la máquina de guerra', '#94a3b8', 14, true, 1); }
}
// ---- Gema: escudo que va y vuelve
function shieldThrow() {
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (P.c.fireRate * P.rateMult * rateBonus());
  const n = 1 + P.extraProj;
  for (let i = 0; i < n; i++) bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle + (n > 1 ? (i - (n - 1) / 2) * 0.2 : 0), 620, P.c.dmg * P.wDmg, { boomer: true, range: 420 * P.rangeMult, dist: 0, hitsLeft: 999, life: 4, r: 12, color: '#f9a8d4', knock: 14, style: 'pshield', rot: 0 });
  stats.shots++; P.recoil = 1; sfx('throw');
  return true;
}
// nube de pelea de dibujos animados
function drawBrawl(x, y) {
  const t = game.t;
  ctx.save();
  for (let k = 0; k < 9; k++) { const a = k * TAU / 9 + t * 3, r = 18 + Math.sin(t * 9 + k) * 4; ctx.fillStyle = k % 2 ? '#e5e7eb' : '#cbd5e1'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 16 + Math.sin(t * 12 + k * 2) * 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill();
  for (let k = 0; k < 3; k++) { const a = t * 7 + k * 2.1; ctx.fillStyle = k % 2 ? '#78350f' : '#a16207'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 34, y + Math.sin(a) * 28, 6, 0, TAU); ctx.fill(); }   // puños y pies que asoman
  ctx.fillStyle = '#facc15'; for (let k = 0; k < 3; k++) { const a = -t * 5 + k * 2.1, sx = x + Math.cos(a) * 26, sy = y - 20 + Math.sin(a) * 8; ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 2.5 : 6, aa = i * Math.PI / 5; ctx.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr); } ctx.fill(); }
  ctx.restore();
}
// ---- Cazaespectros: rayo de protones continuo (los fantasmas reciben el doble)
function protonMax() { return 470 * P.rangeMult * (P.crossT > 0 ? 1.3 : 1); }
// el rayo se engancha al enemigo al que más o menos apuntas y lo sigue
function protonAim() {
  const max = protonMax(); let best = null, bs = 1e9;
  if (P.pLockE && !P.pLockE.dead && d2(P.pLockE.x, P.pLockE.y, P.x, P.y) < (max + 40) ** 2 && Math.abs(angDiff(Math.atan2(P.pLockE.y - P.y, P.pLockE.x - P.x), P.angle)) < 0.75) best = P.pLockE;   // sigue al mismo mientras no te desvíes mucho
  else for (const e of enemies) {
    if (e.dead || e.charm > 0) continue;
    const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy); if (d > max + e.r) continue;
    const da = Math.abs(angDiff(Math.atan2(dy, dx), P.angle)); if (da > 0.42) continue;
    const sc = da * 300 + d * 0.3; if (sc < bs && !losBlocked(P.x, P.y, e.x, e.y)) { bs = sc; best = e; }
  }
  P.pLockE = best;
  return best ? Math.atan2(best.y - P.y, best.x - P.x) : P.angle;
}
function protonLen() { const ang = P.pAng !== undefined && P.pbeamT > 0 ? P.pAng : P.angle; return rayClip(P.x + Math.cos(ang) * 16, P.y + Math.sin(ang) * 16, ang, protonMax()); }
function mikuLen() { return rayClip(P.x + Math.cos(P.angle) * 16, P.y + Math.sin(P.angle) * 16, P.angle, 470 * P.rangeMult); }
function mikuBeam() {   // rayo musical continuo: daña a los enemigos y cura a los compañeros que toca
  if (!(P.mbeamT > 0)) sfx('beam', 0.4);
  P.mbeamT = 0.12; P.lastShotT = game.t;
  if (P.fireCd > 0) return true;
  P.fireCd = 0.1;
  const ang = P.angle, ox = P.x + Math.cos(ang) * 16, oy = P.y + Math.sin(ang) * 16, len = mikuLen(), W = 22, cs = Math.cos(ang), sn = Math.sin(ang), dmg = P.c.dmg * 0.9 * P.wDmg * P.rateMult * (P.fury > 0 ? 1.3 : 1);
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - ox, dy = e.y - oy, along = dx * cs + dy * sn; if (along < -e.r || along > len + e.r || Math.abs(dx * sn - dy * cs) > W / 2 + e.r) continue; damageEnemy(e, dmg); }
  for (const Q of players) { if (Q === P || Q.dead) continue; const dx = Q.x - ox, dy = Q.y - oy, along = dx * cs + dy * sn; if (along < 0 || along > len || Math.abs(dx * sn - dy * cs) > W / 2 + Q.r) continue; Q.hp = Math.min(Q.maxHp, Q.hp + 2.5 * (P.singPow || 1)); }
  return true;
}
function drawMikuBeam(x, y, ang, len, t) {
  // la voz: pentagrama de cinco hebras que vibra como una onda de sonido, se abre al alejarse y se apaga en la punta
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = ctx.lineJoin = 'round'; const low = OPT.fx === 'bajo', paso = low ? 12 : 6, env = d => Math.min(1, d / 46) * (1 - Math.max(0, d / len - 0.8) * 2.2);
  const onda = (d, k) => env(d) * ((k - 2) * (2.2 + 5.2 * Math.min(1, d / 160)) + (6 + 4 * Math.sin(d * 0.011 - t * 7)) * Math.sin(d * 0.047 - t * 19 + k * 0.42) + 2.2 * Math.sin(d * 0.19 - t * 43 + k));
  ctx.globalCompositeOperation = 'lighter'; const h = cdSoft('45,212,191'), h2 = cdSoft('244,114,182'); for (let d = 6; d < len; d += 26) { const s = 24 + 6 * Math.sin(d * 0.05 - t * 14); ctx.globalAlpha = 0.3 * env(d) + 0.04; ctx.drawImage(Math.sin(d * 0.016 - t * 5) > 0.55 ? h2 : h, d - s, onda(d, 2) - s, s * 2, s * 2); }
  const G = (a, b) => { const q = ctx.createLinearGradient(0, 0, len, 0); q.addColorStop(0, a); q.addColorStop(0.5, b); q.addColorStop(0.86, a); q.addColorStop(1, 'rgba(45,212,191,0)'); return q; };
  for (const [op, z, A, B, al] of [['source-over', 3.6, '#0f8f86', '#c43c84', 0.6], ['lighter', 2, '#1fc4b4', '#f0569f', 0.6], ['lighter', 0.7, '#bff7ee', '#ffd0e6', 0.6]]) { ctx.globalCompositeOperation = op; ctx.strokeStyle = G(A, B); ctx.lineWidth = z; ctx.globalAlpha = al; for (let k = 0; k < 5; k++) { ctx.beginPath(); for (let d = 0; d <= len; d += paso) ctx.lineTo(d, onda(d, k)); ctx.stroke(); } } ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over'; ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let k = 0; k < 6; k++) { const f = ((t * 1.4 + k / 6) % 1), d = f * len; ctx.fillStyle = k % 2 ? '#5eead4' : '#f9a8d4'; ctx.globalAlpha = Math.min(1, (1 - f) * 3); efNota(ctx, d, Math.sin(d * 0.05 - t * 18) * 9 - 14, 9, k % 2 ? '#5eead4' : '#f9a8d4', k % 3 === 0); }
  ctx.textBaseline = 'alphabetic'; ctx.restore();
}
function protonBeam() {
  if (!(P.pbeamT > 0)) sfx('beam', 0.4);
  P.pbeamT = 0.12;
  if (P.fireCd > 0) return true;
  P.fireCd = 0.1;
  const cross = P.crossT > 0, ang = P.pAng = protonAim(), ox = P.x + Math.cos(ang) * 16, oy = P.y + Math.sin(ang) * 16, len = protonLen(), W = 20 * (P.protonWide || 1) * (cross ? 3 : 1);
  const cs = Math.cos(ang), sn = Math.sin(ang), dmg = 7.5 * P.c.dmg * P.wDmg * P.rateMult * (P.fury > 0 ? 1.3 : 1) * 0.1 * (cross ? 2.5 : 1);
  for (const e of enemies) {
    if (e.dead) continue;
    const dx = e.x - ox, dy = e.y - oy, along = dx * cs + dy * sn;
    if (along < -e.r || along > len + e.r || Math.abs(dx * sn - dy * cs) > W / 2 + e.r) continue;
    damageEnemy(e, dmg * (e.type === 'fantasma' ? 2 : 1));
    if (P.protonWide) stun(e, 0.15);
    if (e.type !== 'jefe') { e.x += cs * 3; e.y += sn * 3; }
  }
  if (P.pLockE && !P.pLockE.dead) { P.pLocked = true; P.pEx = P.pLockE.x; P.pEy = P.pLockE.y; } else P.pLocked = false;
  if (Math.random() < 0.5) particles.push({ x: ox + cs * len, y: oy + sn * len, vx: rand(-80, 80), vy: rand(-80, 80), t: 0, life: 0.25, color: Math.random() < 0.5 ? '#fde68a' : '#60a5fa', size: 3 });
  if (Math.random() < 0.25) sfx('zap');
  return true;
}
// rayo de protones: corriente naranja que se retuerce con rayos azules alrededor
function drawProton(x, y, ang, len, w, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const wave = (k, amp, ph) => { ctx.beginPath(); for (let d = 0; d <= len; d += 8) { const a = Math.min(1, d / 40); ctx.lineTo(d, Math.sin(d * k + t * 30 + ph) * amp * a); } ctx.stroke(); };
  ctx.strokeStyle = 'rgba(249,115,22,.35)'; ctx.lineWidth = w * 1.6; wave(0.03, w * 0.25, 0);
  ctx.strokeStyle = 'rgba(251,146,60,.85)'; ctx.lineWidth = w * 0.7; wave(0.045, w * 0.35, 1);
  ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = Math.max(2, w * 0.25); wave(0.06, w * 0.3, 2);
  ctx.strokeStyle = 'rgba(96,165,250,.9)'; ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let d = 0; d <= len; d += 14) ctx.lineTo(d, (Math.random() - 0.5) * w * 1.4); ctx.stroke(); }
  ctx.fillStyle = 'rgba(254,243,199,.8)'; ctx.beginPath(); ctx.arc(len, 0, w * 0.7 + Math.random() * 4, 0, TAU); ctx.fill();
  ctx.restore();
}
// rayo curvo (curva de Bézier) con la misma pinta que el recto
function drawProtonCurve(x0, y0, x1, y1, x2, y2, w, t) {
  const N = 40, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; const tx = 2 * (1 - u) * (x1 - x0) + 2 * u * (x2 - x1), ty = 2 * (1 - u) * (y1 - y0) + 2 * u * (y2 - y1), tl = Math.hypot(tx, ty) || 1; pts.push([a * x0 + b * x1 + c * x2, a * y0 + b * y1 + c * y2, -ty / tl, tx / tl, u]); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const wave = (k, amp, ph) => { ctx.beginPath(); for (const [px, py, nx, ny, u] of pts) { const o2 = Math.sin(u * 60 * k * 10 + t * 30 + ph) * amp * Math.min(1, u * 8); ctx.lineTo(px + nx * o2, py + ny * o2); } ctx.stroke(); };
  ctx.strokeStyle = 'rgba(249,115,22,.35)'; ctx.lineWidth = w * 1.6; wave(0.03, w * 0.25, 0);
  ctx.strokeStyle = 'rgba(251,146,60,.85)'; ctx.lineWidth = w * 0.7; wave(0.045, w * 0.35, 1);
  ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = Math.max(2, w * 0.25); wave(0.06, w * 0.3, 2);
  ctx.strokeStyle = 'rgba(96,165,250,.9)'; ctx.lineWidth = 2;
  for (let k = 0; k < 2; k++) { ctx.beginPath(); for (const [px, py, nx, ny] of pts) { const o2 = (Math.random() - 0.5) * w * 1.4; ctx.lineTo(px + nx * o2, py + ny * o2); } ctx.stroke(); }
  ctx.fillStyle = 'rgba(254,243,199,.8)'; ctx.beginPath(); ctx.arc(x2, y2, w * 0.7 + Math.random() * 4, 0, TAU); ctx.fill();
  ctx.restore();
}
// ---- Hermano: palmadas que cambian el sitio
function clapSwap(tx, ty) {
  const R = 520 * (P.clapRange || 1);
  let best = null, bd = 1e12;
  for (const e of enemies) { if (e.dead || e.charm > 0 || d2(e.x, e.y, P.x, P.y) > R * R) continue; const q = d2(e.x, e.y, tx, ty); if (q < bd) { bd = q; best = e; } }
  aoMarkClap(P, P.x, P.y); sfx('punch');   // la palmada la dibuja 93-todo.js
  if (!best) { P.abCd = 0.4; return; }
  swapWith(best);
}
function swapWith(e) {
  const ox = P.x, oy = P.y;
  P.x = clamp(e.x, P.r, WORLD.w - P.r); P.y = clamp(e.y, P.r, WORLD.h - P.r);
  if (e.type !== 'jefe') { e.x = ox; e.y = oy; e._okx = undefined; stun(e, 1); }
  pushOutSolids(P);
  aoMarkClap(P, ox, oy); aoMarkSwap(P, ox, oy);   // Boogie Woogie: lo dibuja 93-todo.js
  for (const o of enemies) if (!o.dead && o !== e && d2(o.x, o.y, P.x, P.y) < 110 * 110) stun(o, 0.6);
  P.sureFlash = true; P.hurtCd = Math.max(P.hurtCd, 0.35);
  if (P.clapFlash) { const hits = enemies.filter(o => !o.dead && d2(o.x, o.y, P.x, P.y) < 120 * 120); if (hits.length) blackFlash(hits, 60 * P.wDmg); }
}
function brotherPunch() {
  const c = P.c, range = c.reach * P.reachMult;
  P.swing = -P.swing;
  const hits = coneHit(range, c.arc, c.dmg * P.wDmg, c.knock, false);
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.1, range, t: 0, life: 0.16, style: 'punch', flip: P.swing, follow: true });
  if (hits.length && (P.sureFlash || Math.random() < (P.flashChance || 0.12))) { P.sureFlash = false; blackFlash(hits, c.dmg * 2.5 * P.wDmg); }
  stats.shots++; sfx('punch');
  return true;
}
// ---- Remolino: su ataque es girar
function spinAttack() {
  P.spinT = 0.42; P.spinHits = 2; P.spinAcc = 0;
  spinHit();
  sfx('spin');
  return true;
}
function spinHit() {
  const R = (P.c.reach + 6) * P.reachMult;
  coneHit(R, TAU, P.c.dmg * P.wDmg, P.c.knock, true);
  for (const b of ebullets) if (!b.dead && d2(b.x, b.y, P.x, P.y) < (R + 10) ** 2) { b.dead = true; burst(b.x, b.y, '#fdba74', 4, 120, 2); }   // el giro desvía disparos
  stats.shots++;
}
// ---- Capitán: atacar mientras se balancea = lanzarse girando
function swingDash() {
  const m = mouseWorld(); let dx = m.x - P.x, dy = m.y - P.y; const d = Math.hypot(dx, dy) || 1, k2 = Math.min(Math.max(d, 160), 340) / d;
  P.web = null; P.svx = 0; P.svy = 0;
  zipTo(P.x + dx * k2, P.y + dy * k2);
  P.fireCd = 0.45;
  return true;
}
// ---- Taladro: perfora delante; crece con el poder espiral
function drillLen() { return 70 + Math.min(P.spiralInf ? 260 : 150, (P.spiral || 0) * 0.35); }
function drillAttack() {
  const L = drillLen();
  coneHit(L, 0.6, P.c.dmg * P.wDmg, P.c.knock, false);
  P.drillSpin = (P.drillSpin || 0) + 1; P.recoil = 0.6;
  if (Math.random() < 0.6) { const a = P.angle + rand(-0.3, 0.3); particles.push({ x: P.x + Math.cos(a) * L, y: P.y + Math.sin(a) * L, vx: rand(-90, 90), vy: rand(-90, 90), t: 0, life: 0.25, color: Math.random() < 0.5 ? '#fde047' : '#94a3b8', size: 3 }); }
  stats.shots++; if (Math.random() < 0.35) sfx('saw');
  return true;
}
// ---- Ñam: mordiscos y puntos
function chompAttack() {
  const c = P.c;
  const hits = coneHit(c.reach * P.reachMult, c.arc, c.dmg * P.wDmg, c.knock, false);
  if (hits.length) P.hp = Math.min(P.maxHp, P.hp + 0.5 * hits.length);
  P.chomp = 0.2; stats.shots++; sfx('bite');
  return true;
}
// ---- Espartano: hacha que se lanza y vuelve
function spartanAttack() {
  const c = P.c, rage = P.rage > 0, axe = P.axeState === 'hand';
  P.swing = -P.swing;
  if (rage) {   // espadas encadenadas
    const R = 175 * P.reachMult, hits = coneHit(R, 3.2, 34 * P.wDmg, 26, false, undefined, { burn: 12, dotT: 3 });
    P.hp = Math.min(P.maxHp, P.hp + hits.length);
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 3.2, range: R, t: 0, life: 0.32, style: 'chaosblades', flip: P.swing, follow: true });
    for (let k = 0; k < 6; k++) { const a = P.angle + rand(-1.6, 1.6), r = rand(60, R); particles.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, vx: 0, vy: -60, t: 0, life: 0.4, color: k % 2 ? '#f97316' : '#fde047', size: 4 }); }
    P.fireCd = 1 / (2.6 * P.rateMult); sfx('sword'); stats.shots++; return true;
  }
  if (!axe) {   // puñetazos
    coneHit(72, 1.2, 10 * P.wDmg, 14, false);
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1, range: 70, t: 0, life: 0.14, style: 'punch', flip: P.swing, follow: true });
    P.fireCd = 1 / (3.2 * P.rateMult); sfx('punch'); stats.shots++; return true;
  }
  const range = c.reach * P.reachMult;
  const hits = coneHit(range, c.arc, c.dmg * P.wDmg, c.knock, false, undefined, { frost: true });
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range, t: 0, life: 0.18, style: 'blade', flip: P.swing, follow: true });
  stats.shots++; sfx('sword');
  return true;
}
function axeAbility() {
  if (P.axeState === 'hand') {
    bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle, 950, 50 * P.wDmg, { life: 0.5, hitsLeft: 1, r: 12, color: '#bae6fd', knock: 6, style: 'axe', axe: true, rot: 0, iceStun: true });
    P.axeState = 'fly'; P.axeX = P.x; P.axeY = P.y; sfx('throw');
  } else if (P.axeState === 'stuck' || P.axeState === 'fly') {
    for (const b of bullets) if (b.axe && b.o === P) { P.axeX = b.x; P.axeY = b.y; b.dead = true; }
    P.axeState = 'back'; P.axeHit = new Set(); P.abCd = 0.1; sfx('whistle');
  }
}
function axeStick(x, y) {
  P.axeState = 'stuck'; P.axeX = x; P.axeY = y;
  spStickFx(x, y);   // estallido de hielo (58-espartano.js)
  if (P.ghostSparta) { for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < 130 * 130) { damageEnemy(e, 40 * P.wDmg); stun(e, 1.5); e.frozen = 1.5; } rings.push({ x, y, r: 0, max: 130, t: 0, life: 0.4, color: '#bae6fd' }); }
  sfx('wall');
}
// ---- Respiro: salpicaduras y olas de agua (o de fuego)
function waterSlash(range, arc) {
  const fire = P.sunBreath, col = fire ? '#fb923c' : '#38bdf8';
  for (let k = 0; k < 6; k++) { const a = P.angle + rand(-arc / 2, arc / 2), r = range * rand(0.5, 1); particles.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, vx: Math.cos(a + P.swing * 1.5) * 120, vy: Math.sin(a + P.swing * 1.5) * 120, t: 0, life: 0.35, color: k % 2 ? col : (fire ? '#fde68a' : '#e0f2fe'), size: rand(3, 5) }); }
  P.wcount = (P.wcount || 0) + 1;
  if (fire || P.wcount % (P.waveEvery || 3) === 0)
    bulletOut(P.x + Math.cos(P.angle) * 20, P.y + Math.sin(P.angle) * 20, P.angle, 640, P.c.dmg * 1.3 * P.wDmg, { life: 0.6, hitsLeft: 999, r: 18, color: col, knock: 14, style: 'water', burn: fire ? 10 : 0 });
}
// ---- Capitán: gancho y giro cortante
function zipTo(tx, ty) {
  tx = clamp(tx, P.r, WORLD.w - P.r); ty = clamp(ty, P.r, WORLD.h - P.r);
  const d = Math.hypot(tx - P.x, ty - P.y);
  P.zip = { sx: P.x, sy: P.y, tx, ty, t: 0, dur: Math.max(0.12, d / 1300) };
  sfx('dash');
}
function zipSpin() {
  const R = 115 * P.reachMult * (P.spinBig || 1);
  coneHit(R, TAU, P.c.dmg * 3.2 * P.wDmg * (P.strongest ? 2 : 1), 18, true);
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU * 0.98, range: R, t: 0, life: 0.3, style: 'blade', flip: 1, follow: true });
  slashes.push({ x: P.x, y: P.y, ang: P.angle + Math.PI, arc: TAU * 0.98, range: R * 0.8, t: 0, life: 0.3, style: 'blade', flip: -1, follow: true });
  for (let k = 0; k < 10; k++) { const a = Math.random() * TAU; particles.push({ x: P.x, y: P.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, t: 0, life: 0.3, color: '#e2e8f0', size: 3 }); }
  sfx('sword'); sfx('whistle');
}
// ---- Verdugo: motosierra, ejecuciones y furia
function chainsaw() {
  let best = null, bs = 1e9;
  for (const e of enemies) {
    if (e.dead || e.charm > 0) continue;
    const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
    if (d > 380) continue;
    const sc = d * (1 + Math.abs(angDiff(Math.atan2(dy, dx), P.angle)) * 1.5);
    if (sc < bs) { bs = sc; best = e; }
  }
  if (!best) { addText(P.x, P.y - 40, 'Nadie a tiro', '#94a3b8', 13, true, 0.7); P.abCd = 0.5; return; }
  const dx = best.x - P.x, dy = best.y - P.y, d = Math.hypot(dx, dy) || 1, x0 = P.x, y0 = P.y;
  P.x = clamp(best.x - dx / d * (best.r + P.r + 4), P.r, WORLD.w - P.r); P.y = clamp(best.y - dy / d * (best.r + P.r + 4), P.r, WORLD.h - P.r);
  ghosts.push({ line: true, o: P, x: x0, y: y0, x2: P.x, y2: P.y, t: 0, life: 0.35 });
  if (best.type === 'jefe') damageEnemy(best, 450 * P.wDmg); else killEnemy(best);
  for (let k = 0; k < 24; k++) { const a = Math.random() * TAU, sp = rand(80, 320); particles.push({ x: best.x, y: best.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.6, color: k % 3 ? '#b91c1c' : '#fbbf24', size: rand(3, 7) }); }
  addText(best.x, best.y - 30, '¡RAAAH!', '#ef4444', 20, true, 0.8);
  P.ammo = magSize(); P.reloading = false; P.hurtCd = Math.max(P.hurtCd, 0.5);
  game.shake = Math.max(game.shake, 9); sfx('saw'); sfx('bite');
}
function berserkPunch() {
  if (P.fireCd > 0) return false;
  P.fireCd = 1 / (3.2 * P.rateMult);
  P.swing = -P.swing;
  const hits = coneHit(105, 1.4, 95 * P.wDmg, 70, false);
  for (const e of hits) if (e.dead) for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, sp = rand(100, 300); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.5, color: '#b91c1c', size: rand(4, 8) }); }
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.2, range: 100, t: 0, life: 0.16, style: 'punch', flip: P.swing, follow: true });
  if (hits.length) game.shake = Math.max(game.shake, 5);
  stats.shots++; P.recoil = 1; sfx('punch');
  return true;
}
// ---- Huesitos: fila de huesos que salen del suelo
function boneRow(ang) {
  const ox = P.x, oy = P.y;
  for (let i = 0; i < 10; i++) later(i * 0.045, () => {
    const x = ox + Math.cos(ang) * (45 + i * 44), y = oy + Math.sin(ang) * (45 + i * 44);
    zones.push({ type: 'bones', x, y, r: 30, t: 0, life: 0.6, tick: 0, seed: Math.random() * 6, ang });
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (34 + e.r) ** 2) { damageEnemy(e, 32 * P.wDmg); stun(e, 0.7); applyDot(e, 5 * (P.karma || 1) * P.wDmg, 3, '#d946ef'); }
  });
  sfx('dart');
}
function boneDodge() {
  const a = P.angle + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2, x0 = P.x, y0 = P.y;
  P.x = clamp(P.x + Math.cos(a) * 34, P.r, WORLD.w - P.r); P.y = clamp(P.y + Math.sin(a) * 34, P.r, WORLD.h - P.r);
  ghosts.push({ x: x0, y: y0, a: P.angle, t: 0, life: 0.3 });
  addText(P.x, P.y - 34, 'FALLO', '#e2e8f0', 15, true, 0.6);
  P.hurtCd = 0.45;
  if (P.badTime) for (let k = 0; k < 6; k++) bulletOut(P.x, P.y, k * TAU / 6, 700, 14 * P.wDmg, { life: 0.5, hitsLeft: 2, r: 5, color: '#f8fafc', knock: 4, style: 'bone' });
  sfx('dash');
}
// ---- Karateka: la técnica depende de hacia dónde te mueves
function rawMove() {
  let mx = 0, my = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  const l = Math.hypot(mx, my) || 1;
  return { x: mx / l, y: my / l, on: !!(mx || my) };
}
function karateMove() {
  const mv = rawMove(), dot = mv.on ? mv.x * Math.cos(P.angle) + mv.y * Math.sin(P.angle) : 0, big = P.chiBig || 1;
  if (dot > 0.45) {   // gancho del dragón
    P.upper = 0.45;
    const hits = coneHit(115, 1.9, 75 * P.wDmg, 80, false);
    for (const e of hits) stun(e, 0.9);
    slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 1.4, range: 110, t: 0, life: 0.3, style: 'punch', flip: 1, follow: true });
    for (let k = 0; k < 14; k++) particles.push({ x: P.x + rand(-16, 16), y: P.y + rand(-16, 16), vx: rand(-40, 40), vy: -rand(150, 320), t: 0, life: 0.45, color: k % 2 ? '#fde68a' : '#f97316', size: rand(3, 6) });
    addText(P.x, P.y - 46, '¡Gancho del dragón!', '#fbbf24', 17, true, 0.7);
    sfx('punch'); sfx('whistle');
  } else if (dot < -0.45) {   // patada huracán
    P.rush = { t: 0.65, total: 0.65, hitT: new Map(), dmg: 38, color: '#e2e8f0', speed: 620, kick: true };
    addText(P.x, P.y - 46, '¡Patada huracán!', '#e2e8f0', 17, true, 0.7);
    sfx('spin');
  } else {   // bola de energía
    voiceFor('a');
    const dark = P.darkChi;
    bulletOut(P.x + Math.cos(P.angle) * 22, P.y + Math.sin(P.angle) * 22, P.angle, 560, 55 * P.wDmg * big, { life: 1.3, hitsLeft: dark ? 999 : 2, r: (dark ? 20 : 14) * big, color: dark ? '#a855f7' : '#60a5fa', knock: 30, style: 'hadou', burn: dark ? 12 : 0, dotCol: dark ? '#a855f7' : null });
    P.recoil = 1; sfx('zap');
  }
}
// ---- Minero: bloques, pico y TNT
const TIERS = [{ n: 'madera', k: 0, m: 0, col: '#a16207' }, { n: 'piedra', k: 80, m: 0.3, col: '#9ca3af' }, { n: 'hierro', k: 280, m: 0.6, col: '#e5e7eb' }, { n: 'diamante', k: 650, m: 0.95, col: '#67e8f9' }, { n: 'netherita', k: 1300, m: 1.4, col: '#57534e' }];
function blockHpNow() { return (30 + (P.tier || 0) * 18 + P.level * 1.5) * (P.blockHp || 1); }   // bloques flojos: los enemigos los rompen
function placeBlock(x, y, mat, hp, free) {
  const gx = Math.floor(x / 40) * 40 + 20, gy = Math.floor(y / 40) * 40 + 20;
  if (gx < 20 || gy < 20 || gx > WORLD.w - 20 || gy > WORLD.h - 20) return false;
  for (const z of zones) if (z.type === 'block' && z.x === gx && z.y === gy) return false;
  if (mapWalls.length && wallHit(gx, gy, 8)) return false;
  if (!free) { if ((P.blocks || 0) < 1) return false; P.blocks--; }
  const mine = zones.filter(z => z.type === 'block' && z.o === P);
  if (mine.length >= 140) mine[0].life = mine[0].t;
  zones.push({ type: 'block', x: gx, y: gy, r: 20, t: 0, life: 1e9, hp, maxHp: hp, mat, seed: Math.random() * 6, block: true });
  mnPlace(gx, gy, mat);
  return true;
}
function pickSwing() {
  const c = P.c, range = c.reach * P.reachMult, arc = Math.min(3.2, c.arc * (1 + (P.reachMult - 1) * 0.6));
  coneHit(range, arc, c.dmg * P.wDmg, c.knock, false);
  P.swing = -P.swing;
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: 0.2, style: 'blade', flip: P.swing, follow: true });
  stats.shots++; P.recoil = 1; sfx('claw');
  return true;
}
function minerKill(boss, elite) {
  P.mined = (P.mined || 0) + 1;
  P.blocks = Math.min(P.blockMax || 64, (P.blocks || 0) + (P.enchanted ? 3 : 1) * (boss ? 10 : elite ? 3 : 1));
  const nt = TIERS.reduce((a, t2, i) => P.mined >= t2.k ? i : a, 0);
  if (nt > (P.tier || 0)) {
    P.wDmg += TIERS[nt].m - TIERS[P.tier || 0].m; P.tier = nt;
    mnTierFx(P, nt); sfx('jackpot');
  }
}
// expansión de dominio: círculo grande en el que los de dentro reciben golpes seguros; los de fuera no pueden entrar pero pueden romperlo
const DOMAIN_GROW = 1.1;   // segundos que tarda en inflarse (el que lo lanza se queda quieto)
const DOMAIN_COL = { shrine: ['#1a0505', '#ef4444'], void: ['#05061a', '#93c5fd'], frames: ['#0b0a24', '#7dd3fc'] };
function openDomain(kind, life) {
  const hp = 3000 + P.level * 150, sid = ++entSeq, R = 340;
  const extra = (P.c.id === 'infinito' && synHas(P, 'maestro') ? 3 : 0) + (P.synHech || 0), hpm = 1 + 0.4 * (P.synHech || 0);
  const z = { type: 'domain', kind, shell: true, x: P.x, y: P.y, r: 1, R, t: 0, life: life + extra + DOMAIN_GROW, tick: 0, hp: hp * hpm, maxHp: hp * hpm, sid, seed: Math.random() * 6, sealed: false };
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < R * R) e.inShell = sid;   // los que pilla al lanzarlo se quedan dentro
  z.ins = new Set(players.filter(Q => !Q.dead && d2(Q.x, Q.y, z.x, z.y) < R * R));
  zones.push(z); P.domCast = DOMAIN_GROW;
  cutin('¡EXPANSIÓN DE DOMINIO!', kind === 'shrine' ? 'Santuario malévolo' : kind === 'frames' ? 'Palacio de los fotogramas' : 'Vacío sin límites');
  game.flash = Math.max(game.flash, 0.2); game.shake = Math.max(game.shake, 12);
  sfx('ult', kind === 'shrine' ? 'boxeador' : 'sombra');
}
// Topo: bajo tierra se mueve; en la superficie ataca a todo su alrededor
function moleAttack() {
  const c = P.c, range = c.reach * P.reachMult, arc = Math.min(3.2, c.arc * (1 + (P.reachMult - 1) * 0.6));
  coneHit(range, arc, c.dmg * P.wDmg, c.knock, false, undefined, P.poison ? { poison: true } : null);
  P.swing = -P.swing;
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: 0.18, style: 'claw', flip: P.swing, follow: true });
  for (let k = 0; k < 4; k++) { const a = P.angle + rand(-arc / 2, arc / 2), sp = rand(80, 200); particles.push({ x: P.x + Math.cos(a) * 24, y: P.y + Math.sin(a) * 24, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.35, color: k % 2 ? '#78350f' : '#a16207', size: 4 }); }
  stats.shots++; P.recoil = 1;
  sfx('claw');
  return true;
}
function moleHole(big) {
  if (decals.length > 220) decals.shift();
  decals.push({ pj: P.c.id, x: P.x, y: P.y, r: big ? 34 : 24, color: '#1c1208', t: 0, rot: Math.random() * TAU });
  for (let k = 0; k < (big ? 26 : 18); k++) { const a = Math.random() * TAU; rkChunk(P.x + Math.cos(a) * 14, P.y + Math.sin(a) * 14, a, rand(60, big ? 260 : 170), ['#7a4e2c', '#8c5c34', '#5a3820'][k % 3]); }
  for (let k = 0; k < 6; k++) kjDust(P.x + Math.cos(k * 1.05) * 22, P.y + Math.sin(k * 1.05) * 22, big ? 40 : 28, 0.8, Math.cos(k * 1.05) * 60, Math.sin(k * 1.05) * 60);
  for (let k = 0; k < (big ? 26 : 14); k++) { const a = Math.random() * TAU, sp = rand(100, big ? 360 : 220); particles.push({ x: P.x, y: P.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: rand(0.35, 0.7), color: ['#78350f', '#a16207', '#57534e'][k % 3], size: rand(4, 9) }); }
}
function moleDig() {
  P.burrow = true; P.fireCd = 0.2;
  moleHole(false); sfx('dig');
}
function moleEmerge(quiet) {   // sale de la tierra (sin explosión)
  P.burrow = false; P.fireCd = 0.2;
  moleHole(false);
  if (!quiet) sfx('dig');
}
// Lobo: zarpazo amplio y mordisco que cura, uno tras otro
function wolfAttack() {
  const c = P.c, moon = P.moon > 0;
  P.swing = -P.swing;
  const bite = P.swing < 0, sc = moon ? 1.3 : 1;
  const range = (bite ? c.reach * 0.8 : c.reach) * P.reachMult * sc, arc = bite ? 1.0 : Math.min(3.4, c.arc * (1 + (P.reachMult - 1) * 0.6));
  const dmg = c.dmg * P.wDmg * (bite ? 1.6 * (P.biteMult || 1) : 1) * (moon ? 1.3 : 1);
  const hits = coneHit(range, arc, dmg, bite ? 6 : c.knock, false, undefined, P.poison ? { poison: true } : null);
  if (bite && hits.length) { P.hp = Math.min(P.maxHp, P.hp + Math.min(3, hits.length) * 1.5 * (P.biteHeal || 1) * (moon ? 2 : 1)); }
  slashes.push({ x: P.x, y: P.y, ang: P.angle, arc, range, t: 0, life: bite ? 0.2 : 0.18, style: bite ? 'bite' : 'claw', flip: P.swing, follow: true });
  stats.shots++;
  sfx(bite ? 'bite' : 'claw');
  return true;
}
// enemigo hechizado por el aullido: lucha contra los demás y al final explota
function charmStep(e, dt) {
  e.charm -= dt; e.charmTick -= dt;
  let tgt = null, bd = 520 * 520;
  for (const o of enemies) { if (o === e || o.dead || o.charm > 0) continue; const q = d2(o.x, o.y, e.x, e.y); if (q < bd) { bd = q; tgt = o; } }
  const own = e.charmO && players.includes(e.charmO) ? e.charmO : me;
  if (tgt) {
    const dx = tgt.x - e.x, dy = tgt.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (d > e.r + tgt.r) { e.x += dx / d * e.speed * 1.25 * dt; e.y += dy / d * e.speed * 1.25 * dt; }
    else if (e.charmTick <= 0) { e.charmTick = 0.4; asP(own, () => damageEnemy(tgt, 12 + e.dmg * 1.5)); burst(tgt.x, tgt.y, '#c084fc', 3, 90, 2); }
  } else if (own) { const dx = own.x - e.x, dy = own.y - e.y, d = Math.hypot(dx, dy) || 1; if (d > 80) { e.x += dx / d * e.speed * dt; e.y += dy / d * e.speed * dt; } }
  if (e.charm <= 0) {
    asP(own, () => { explosionAt(e.x, e.y, (50 * P.wDmg + e.maxHp * 0.4) * (P.packKing ? 2 : 1), 95, '#a855f7'); killEnemy(e); });
  }
}
// Boxeador: la flecha de fuego levanta una columna de fuego y deja el suelo quemado
function firePillar(x, y) {
  markers.push({ x, y, t: 0, life: 1.5, r: 170, color: '#f97316', pillar: true });
  zones.push({ type: 'scorch', x, y, r: 170, t: 0, life: 10, tick: 0, seed: Math.random() * 6 });
  rings.push({ x, y, r: 0, max: 240, t: 0, life: 0.5, color: '#fde047' });
  for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, sp = rand(60, 220); particles.push({ x: x + rand(-30, 30), y: y + rand(-20, 20), vx: Math.cos(a) * sp * 0.4, vy: -rand(200, 520), t: 0, life: rand(0.5, 1.1), color: ['#fde047', '#f97316', '#ef4444'][i % 3], size: rand(5, 11) }); }
  game.flash = Math.max(game.flash, 0.12); game.shake = Math.max(game.shake, 16);
  sfx('pillar');
}

// =============================================================== Forjadora: objetos de energía
const FORGE = [
  { name: 'Sierra', tag: 'Ataque', desc: 'Una sierra gigante que sigue a tu ratón durante 5 s y tritura lo que toca. La mueves tú.' },
  { name: 'Misiles', tag: 'Ataque', desc: '4 misiles que buscan a los enemigos y explotan.' },
  { name: 'Torreta', tag: 'Ataque', desc: 'Una torreta que dispara sola al enemigo más cercano durante 8 s.' },
  { name: 'Martillo', tag: 'Ataque', desc: 'Un martillazo delante de ti que hace mucho daño y aturde.' },
  { name: 'Muro', tag: 'Defensa', desc: 'Un muro de energía que frena enemigos y bloquea disparos.' },
  { name: 'Burbuja', tag: 'Defensa', desc: 'Una burbuja grande durante 6 s: dentro de ella nadie recibe daño, los disparos enemigos se deshacen y los enemigos no pueden entrar.' },
  { name: 'Curación', tag: 'Cura', desc: 'Te curas 25 de vida más un 10 % de tu vida máxima.' },
  { name: 'Coche', tag: 'Movilidad', desc: 'Conduces un coche 5 s: avanza siempre hacia delante (giras con el ratón) y atropella a los enemigos. No te hacen daño al tocarte, pero los disparos sí.' },
  { name: 'Espada gigante', tag: 'Ataque', desc: 'Un tajo enorme de espada verde delante de ti.' },
  { name: 'Puño gigante', tag: 'Ataque', desc: 'Lanzas un puño enorme que atraviesa a todos y los empuja muy lejos.' },
  { name: 'Cañón', tag: 'Ataque', desc: 'Una bala de cañón que explota en un área grande.' },
  { name: 'Cadenas', tag: 'Control', desc: 'Cadenas que atrapan y aturden 2,5 s a todos los enemigos cercanos.' },
  { name: 'Imán', tag: 'Utilidad', desc: 'Atrae hacia ti toda la experiencia que hay en pantalla.' },
];
function forgeCreate(i) {
  Fulgor.cast(P,0);
  P.abCd = abilityCd(); stats.abilities++;
  const a = P.angle, nm = FORGE[i].name;
  if (i === 0) P.saw = { t: 5 * P.forgeLong, t0: 5 * P.forgeLong, x: P.x + Math.cos(a) * 60, y: P.y + Math.sin(a) * 60, tick: 0, rot: 0 };
  else if (i === 1) for (let k = 0; k < 4; k++) bulletOut(P.x, P.y, a + (k - 1.5) * 0.35, 520, 40 * P.wDmg, { life: 2.5, r: 7, color: '#4ade80', knock: 10, style: 'missile', homing: 5, boom: { r: 75, k: 1 } });
  else if (i === 2) P.turret = { x: clamp(P.x + Math.cos(a) * 55, 20, WORLD.w - 20), y: clamp(P.y + Math.sin(a) * 55, 20, WORLD.h - 20), t: 8 * P.forgeLong, t0: 8 * P.forgeLong, cd: 0, ang: a };
  else if (i === 3) {
    const hit = coneHit(170 * P.reachMult, 1.6, 90 * P.wDmg, 60, false);
    for (const e of hit) { stun(e, 1.2); glBits(e.x, e.y, 5, 200); }
    slashes.push({ x: P.x, y: P.y, ang: a, arc: 1.6, range: 170 * P.reachMult, t: 0, life: 0.45, style: 'glc', k: 'hammer', follow: true });
    game.shake = Math.max(game.shake, 8);
  }
  else if (i === 4) {
    const len = 160 * P.wallLen, cx = P.x + Math.cos(a) * 75, cy = P.y + Math.sin(a) * 75, px = -Math.sin(a), py = Math.cos(a);
    walls.push({ x1: cx - px * len / 2, y1: cy - py * len / 2, x2: cx + px * len / 2, y2: cy + py * len / 2, t: 0, life: (7 + P.wallLife) * P.forgeLong, energy: true, gl: true });
  }
  else if (i === 5) { const hp = 300 + P.level * 20; zones.push({ type: 'bubble', shell: true, gl: true, x: P.x, y: P.y, r: 125, t: 0, life: 6 * P.forgeLong, tick: 0, hp, maxHp: hp, seed: Math.random() * 6 }); }
  else if (i === 6) { heal(25 + P.maxHp * 0.1); slashes.push({ x: P.x, y: P.y, ang: a, arc: 0, range: 0, t: 0, life: 0.95, style: 'glc', k: 'heal', follow: true }); }
  else if (i === 7) { P.boost = P.carMax = 5 * P.forgeLong; P.carAng = P.angle; }
  else if (i === 8) { const hit = coneHit(230 * P.reachMult, 1.8, 120 * P.wDmg, 40, false); for (const e of hit || []) glBits(e.x, e.y, 4, 220); slashes.push({ x: P.x, y: P.y, ang: a, arc: 1.8, range: 230 * P.reachMult, t: 0, life: 0.4, style: 'glc', k: 'sword', follow: true }); }
  else if (i === 9) bulletOut(P.x, P.y, a, 600, 80 * P.wDmg, { life: 1, hitsLeft: 999, r: 26, color: '#86efac', knock: 60, style: 'fist' });
  else if (i === 10) { bulletOut(P.x, P.y, a, 650, 100 * P.wDmg, { life: 1, hitsLeft: 1, r: 14, color: '#4ade80', knock: 10, style: 'ki', boom: { r: 130, k: 1 } }); slashes.push({ x: P.x, y: P.y, ang: a, arc: 0, range: 0, t: 0, life: 0.75, style: 'glc', k: 'cannon' }); game.shake = Math.max(game.shake, 5); }
  else if (i === 11) { for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < 220 * 220) stun(e, 2.5); slashes.push({ x: P.x, y: P.y, ang: a, arc: 0, range: 220, t: 0, life: 2.5, style: 'glc', k: 'chain', follow: true }); }
  else if (i === 12) { for (const g of gems) if (onScreen(g, 0)) g.pull = true; slashes.push({ x: P.x, y: P.y, ang: a, arc: 0, range: 0, t: 0, life: 1.3, style: 'glc', k: 'magnet', follow: true }); }
  addText(P.x, P.y - 40, nm, '#4ade80', 16, true); glConstructFx(P);
  sfx('magic');
}
function openForge() {
  P.forgeHold = null; mouse.down = false;
  if (P !== me) { netSendTo(grOf(P), { k: 'forge', sel: P.forgeSel }); return; }   // el menú se abre en la pantalla del invitado
  if (players.length < 2) state = 'forge';   // en solitario se pausa; en online la partida sigue
  buildForgeCards(P.forgeSel, i => { P.forgeSel = i; closeForge(); addText(P.x, P.y - 40, 'Objeto: ' + FORGE[i].name, '#4ade80', 16, true); });
}
function buildForgeCards(sel, onPick) {
  const wrap = $('forgeCards'); wrap.innerHTML = '';
  const tac = typeof MOBILE !== 'undefined' && MOBILE, dice = i => { $('forgeDesc').textContent = tac ? '' : FORGE[i] ? FORGE[i].name + ': ' + FORGE[i].desc : ''; }; dice(sel | 0); $('forgeSub').textContent = tac ? 'Toca lo que crearás con el botón de habilidad' : 'Elige qué crearás con el clic derecho (Esc para cerrar)';
  FORGE.forEach((f, i) => {
    const el = document.createElement('button');
    el.className = 'card forge' + (i === sel ? ' sel' : '');
    el.innerHTML = `<div class="rarity" style="color:#4ade80">${f.tag}</div><div class="up-name">${f.name}</div>${tac ? `<p>${tacTx(f.desc)}</p>` : ''}`;   // sin ratón no hay «pasar por encima»: la explicación va en la carta
    if (typeof glForgeIcon === 'function') el.prepend(glForgeIcon(i));
    for (const q of ['mouseenter', 'focus']) el.addEventListener(q, () => dice(i));
    el.addEventListener('click', () => onPick(i));
    wrap.appendChild(el);
  });
  $('btnForge').hidden = !tac; showOverlay('forge'); conMas(wrap);
}
$('btnForge').addEventListener('click', () => closeForge());
function closeForge() { if (state === 'forge') state = 'playing'; if ($('forge').classList.contains('show')) showOverlay(null); }

// Titán: cae donde está el ratón con una gran explosión
function titanLand() {
  const m = mouseWorld();
  P.flight = null;
  P.x = clamp(m.x, P.r, WORLD.w - P.r); P.y = clamp(m.y, P.r, WORLD.h - P.r);
  if (game.arena) keepInArena(P, game.arena);
  const hit = []; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (250 + e.r) ** 2) hit.push(e);
  explosionAt(P.x, P.y, 700 * P.wDmg, 250, '#8f7350');
  for (const e of hit) stun(e, 1.5);
  rings.push({ x: P.x, y: P.y, r: 0, max: 380, t: 0, life: 0.6, color: '#dbeafe' });
  burst(P.x, P.y, '#93c5fd', 40, 500, 5);
  if (decals.length > 220) decals.shift();
  decals.push({ pj: P.c.id, x: P.x, y: P.y, r: 70, color: '#1e293b', t: 0, rot: 0 });
  game.shake = 26; game.flash = 0.2; P.hurtCd = 0.6;
  sfx('punch'); sfx('nuke');
}

// Jardinero: brotes que corren solos y atacan
function updateMinions(dt) {
  for (const mn of minions) {
    if (mn.o !== P || mn.dead) continue;
    mn.t -= dt; mn.cd -= dt; mn.bob += dt * 12;
    let best = null, bd = 380 * 380;
    for (const e of enemies) { if (e.dead) continue; const q = d2(e.x, e.y, mn.x, mn.y); if (q < bd) { bd = q; best = e; } }
    let tx = P.x, ty = P.y, stop = 50;
    if (best) { tx = best.x; ty = best.y; stop = best.r + 6; }
    const dx = tx - mn.x, dy = ty - mn.y, d = Math.hypot(dx, dy) || 1;
    if (d > stop) { mn.x += dx / d * 175 * dt; mn.y += dy / d * 175 * dt; }
    if (best && d < best.r + 12 && mn.cd <= 0) { mn.cd = 0.5; damageEnemy(best, (mn.kind === 'fuerte' ? 24 : 9) * P.wDmg); applySprout(best, mn.kind, mn.x, mn.y); }
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, mn.x, mn.y) < (e.r + 7) ** 2) mn.hp -= e.dmg * dt * 1.5;
    for (const b of ebullets) if (!b.dead && d2(b.x, b.y, mn.x, mn.y) < (b.r + 7) ** 2) { b.dead = true; mn.hp -= b.dmg; }
    if (mn.hp <= 0 || mn.t <= 0) { mn.dead = true; burst(mn.x, mn.y, mn.color, 6, 120, 3); jdMinionDie(mn); }
  }
}

// aliados que salen de la Grieta: luchan solos con el ataque de su personaje
function updateAllies(dt) {
  for (const al of allies) {
    if (al.o !== P || al.dead || al.dummyAlly) continue;
    const c = al.c;
    al.t -= dt; al.fireCd -= dt; al.hurtCd -= dt; al.recoil = Math.max(0, al.recoil - dt * 10);
    const tgt = nearestEnemy(al.x, al.y, 650);
    const close = c.kind === 'melee' || c.kind === 'strum' || c.kind === 'spin';
    let nI = 0, nN = 0; for (const q of allies) if (q.o === P && !q.dead && !q.dummyAlly) { if (q === al) nI = nN; nN++; }   // cada uno en su sitio del corro: antes iban todos al mismo punto y parecían uno solo
    const co = game.t * 0.7 + nI * TAU / Math.max(1, nN); let tx = P.x + Math.cos(co) * 90, ty = P.y + Math.sin(co) * 90;
    if (tgt) {
      al.angle = Math.atan2(tgt.y - al.y, tgt.x - al.x);
      const dist = Math.hypot(tgt.x - al.x, tgt.y - al.y);
      const want = close ? (c.reach || 80) * 0.6 : 260;
      if (dist > want) { tx = tgt.x; ty = tgt.y; } else if (!close) { tx = al.x - Math.cos(al.angle) * 40; ty = al.y - Math.sin(al.angle) * 40; }
      else { tx = al.x; ty = al.y; }
      if (al.fireCd <= 0) allyAttack(al, tgt, dist);
    }
    const dx = tx - al.x, dy = ty - al.y, d = Math.hypot(dx, dy);
    if (d > 6) { const sp = Math.min(c.speed, 260); al.x += dx / d * sp * dt; al.y += dy / d * sp * dt; }
    for (const q of allies) if (q !== al && !q.dead && !q.dummyAlly && !q.badeline && !al.badeline) { const X = al.x - q.x, Y = al.y - q.y, D = Math.hypot(X, Y), M = al.golemita ? 60 : (al.r + q.r) * 0.92; if (D < M) { const k = Math.min((M - D) * 0.5, 150 * dt), a = D > 0.5 ? Math.atan2(Y, X) : nI * 2.4; al.x += Math.cos(a) * k; al.y += Math.sin(a) * k; } }   // ni se montan al atacar al mismo
    const pd = Math.hypot(al.x - P.x, al.y - P.y);       // no se pone encima del jugador
    if (pd < 55) {
      const a = pd > 0.1 ? Math.atan2(al.y - P.y, al.x - P.x) : Math.random() * TAU;
      al.x = P.x + Math.cos(a) * 55; al.y = P.y + Math.sin(a) * 55;
    }
    al.x = clamp(al.x, al.r, WORLD.w - al.r); al.y = clamp(al.y, al.r, WORLD.h - al.r);
    if (game.arena) keepInArena(al, game.arena);
    // los enemigos le hacen daño al tocarlo
    if (al.hurtCd <= 0) {
      for (const e of enemies) if (!e.dead && d2(e.x, e.y, al.x, al.y) < (e.r + al.r) ** 2) { al.hp -= e.dmg; al.hurtCd = 0.6; addText(al.x, al.y - 26, '-' + e.dmg, '#fca5a5', 13); break; }
    }
    for (const b of ebullets) if (!b.dead && d2(b.x, b.y, al.x, al.y) < (b.r + al.r) ** 2) { b.dead = true; al.hp -= b.dmg; }
    if (al.hp <= 0 || al.t <= 0) {
      al.dead = true;
      burst(al.x, al.y, '#c084fc', 24, 220, 4);
      rings.push({ x: al.x, y: al.y, r: 0, max: 60, t: 0, life: 0.4, color: '#c084fc' });
    }
  }
}
function allyAttack(al, tgt, dist) {
  const c = al.c, a = al.angle, dmg = (c.dmg || 10) * P.dmgMult * (al.clone ? 0.35 * P.cloneMult : al.imp ? 1.3 * P.wDmg * (al.dmgMult || P.impMult || 1) : 2.5);   // los aliados de la ulti pegan fuerte
  al.recoil = 1;
  if (c.kind === 'gun' || c.kind === 'orb' || c.kind === 'boomer') {
    if (dist > 620) return;
    const rate = (c.kind === 'gun' ? Math.min(c.fireRate, 8) : Math.max(2, c.fireRate)) * (al.clone ? 0.3 * (0.7 + P.cloneMult * 0.3) : 1);
    al.fireCd = 1 / rate;
    const n = c.pellets || 1;
    for (let i = 0; i < n; i++) {
      const aa = a + (n > 1 ? -c.spread + 2 * c.spread * i / (n - 1) : rand(-0.04, 0.04));
      bulletOut(al.x + Math.cos(aa) * 20, al.y + Math.sin(aa) * 20, aa, c.bulletSpeed || c.projSpeed || c.orbSpeed || 700, dmg, {
        life: 0.9, hitsLeft: c.kind === 'boomer' ? 3 : 1, r: c.bulletSize || 5, color: c.bullet || c.color, knock: 4,
        style: c.kind === 'orb' ? 'orb' : c.bstyle === 'boomerang' || c.bstyle === 'spear' ? c.bstyle : c.bstyle === 'ink' ? 'ink' : c.bstyle || 'tracer',
        homing: c.kind === 'orb' ? 3 : 0, ally: true });
    }
  } else {
    if (dist > (c.reach || 110) + tgt.r + 10) { al.fireCd = 0.1; return; }
    al.fireCd = 1 / Math.max(2, c.fireRate || 2);
    const range = c.reach || 110, arc = c.arc || 1.8;
    for (const e of enemies) {
      if (e.dead) continue;
      const ex = e.x - al.x, ey = e.y - al.y, d = Math.hypot(ex, ey) || 1;
      if (d - e.r > range || Math.abs(angDiff(Math.atan2(ey, ex), a)) > arc / 2 + 0.2) continue;
      damageEnemy(e, dmg);
      if (e.type !== 'jefe') { e.x += ex / d * 8; e.y += ey / d * 8; }
    }
    al.swing = -al.swing; if (al.golemita) sfx('golemita');
    slashes.push({ x: al.x, y: al.y, ang: a, arc, range, t: 0, life: 0.18, style: c.kind === 'strum' ? 'strum' : c.style || 'claw', flip: al.swing });
  }
}

// la onda del concierto final golpea a todo lo que hay en pantalla
function concertWave() {
  sfx('ondac');
  const col = FRETS[Math.floor(game.t / beatLen()) % 5];
  rings.push({ x: P.x, y: P.y, r: 0, max: Math.max(VW, VH) * 0.75, t: 0, life: 0.45, color: col });
  for (const e of enemies) if (!e.dead && onScreen(e, 20)) damageEnemy(e, 22 * (1 + Math.min(P.comboCap, P.combo * 0.05)));
  game.shake = Math.max(game.shake, 4);
}

