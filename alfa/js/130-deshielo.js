'use strict';
// =============================================================== modo incremental «Derretir el Reino Helado» (prefijo dh)
// El Rey Hielo ha congelado su reino. Se juega DENTRO del motor del juego con tu personaje y todo su kit: ataque, habilidad
// (clic derecho), 2.ª habilidad (C, desde el principio) y ulti (Q, se carga rompiendo hielo). Nada ataca solo.
// El glaciar es un mosaico de trozos de hielo (Voronoi). Para el motor, cada trozo cercano a la cámara es un «enemigo» invisible
// y quieto (e.dhc = número del trozo): cualquier golpe, bala, explosión, zona o ulti que le dé le quita vida (dhIceDamage) y al
// llegar a 0 revienta en pedazos (dhBreak). Ganchos en el motor: damageEnemy, killEnemy, el bucle de enemigos, separate,
// drawEnemy, render (dhFloor/dhWorld/dhAir), drawHud (dhHud), resize (dhPanelW) y mobileTick.
// Las gotas que da cada trozo mejoran Fuerza/Rapidez/Recarga y contratan ayudantes. Bajo el hielo hay secretos (DH_SEC).
// Al derretir el 99,5 % sale el Rey Hielo del castillo. Se guarda en asedio_hielo (v: 3, con la vida de cada trozo).
const DHW = 2400, DHH = 1720, DH_S = 40, DH_GW = DHW / DH_S, DH_GH = Math.round(DHH / DH_S);   // mundo y rejilla de los trozos
const DH_CASTLE = { x: 1200, y: 600 }, DH_START = { x: 1200, y: 1600 };   // cambian con cada reino (dhSetWorld)
const DH_HP0 = 25;                     // el hielo más fino aguanta 25; el más gordo, 25·10^E (E de cada reino)
const DH_END = 0.995;                  // con este tanto derretido sale el Rey Hielo
// solo los personajes cuyo ataque es fuego de verdad rompen el doble
const DH_FIRE = new Set(['escopetera', 'cadena', 'demonio', 'kai', 'lich', 'bakugo', 'aura']);
const DH_UPS = [
  { id: 'fuerza', name: 'Fuerza', c0: 3000, r: 1.65, max: 60 },
  { id: 'rapidez', name: 'Rapidez', c0: 9000, r: 3, max: 10 },
  { id: 'recarga', name: 'Recarga', c0: 12000, r: 3, max: 10 },
];
// ayudantes (solo si tienes el personaje): cada nivel rompe g de hielo por segundo; a los niveles 10, 25, 50… el doble
const DH_HELP = [
  { id: 'escopetera', c: 1000, how: 'Aliento de dragón', fx: 'cone', fire: 1 },
  { id: 'minero', c: 1e4, how: 'Pico de diamante', fx: 'pick' },
  { id: 'tronador', c: 1e5, how: 'Rayos del trueno', fx: 'bolt' },
  { id: 'verde', c: 1e6, how: 'Puñetazos sísmicos', fx: 'smash' },
  { id: 'kai', c: 1e7, how: 'Spinjitzu de fuego', fx: 'spin', fire: 1 },
  { id: 'taladro', c: 1e8, how: 'Taladro espiral', fx: 'drill' },
  { id: 'vegeta', c: 1e9, how: 'Final Flash', fx: 'beam' },
  { id: 'kaiju', c: 1e10, how: 'Rayo atómico', fx: 'atomic' },
];
for (const h of DH_HELP) h.g = h.c / 300;   // cada nivel se paga en unos 300 s de lo que rompe (así cada reino dura ~40 min)
// héroes congelados (secretos, 2 por reino): al liberarlos te ayudan gratis
const DH_FRIEND = { aventurero: { how: 'Espadazos', fx: 'slash', col: '#fde68a' }, perrito: { how: 'Puño elástico', fx: 'stretch', col: ['#92400e', '#f59e0b'] },
  chef: { how: 'Sartenazos', fx: 'smash', col: '#fde68a' }, gema: { how: 'Escudazos de rosa', fx: 'smash', col: '#f9a8d4' },
  cadena: { how: 'Lanza con cadena', fx: 'stretch', col: ['#292524', '#a8a29e'] }, bakugo: { how: 'Explosiones', fx: 'smash', col: '#fb923c' },
  segador: { how: 'Guadañazos', fx: 'slash', col: '#e2e8f0' }, sombra: { how: 'Batarangs', fx: 'slash', col: '#a5b4fc' },
  reyhielo: { how: 'Rayos helados', fx: 'bolt' }, escarcha: { how: 'Fragmentos de hielo', fx: 'bolt' } };
const DH_MILES = [10, 25, 50, 100, 150, 200];
const DH_ET = { name: 'Hielo', r: 20, hp: 1, speed: 0, dmg: 0, xp: 0, color: '#bae6fd', dark: '#1e3a5f' };   // «tipo» de los trozos para el motor
const DH_PAGES = [   // páginas del diario del Rey Hielo
  '«Día 1 de mi reino perfecto: todo congelado. Por fin nadie me dice que no. Gunter me mira raro.»',
  '«He escrito otro capítulo de Fionna y Cake. Es mi mejor obra. Gunter se ha comido la página 3.»',
  '«Si congelo a todas las princesas a la vez, alguna tendrá que casarse conmigo, ¿no? Es pura estadística.»',
  '«Me he dejado la corona en el baño otra vez. Sin corona solo soy un señor muy frío con barba.»',
  '«Alguien está rompiendo mi glaciar a golpes. Muy maleducado. Le mandaré carámbanos con mucho cariño.»',
  '«Nota mental: los pingüinos NO son armas. Bueno, Gunter un poco sí.»',
];
const DH_GEMS = [['#f87171', '248,113,113', 'Gema de fuego'], ['#4ade80', '74,222,128', 'Gema del bosque'], ['#c084fc', '192,132,252', 'Gema del cosmos'], ['#fde047', '253,224,71', 'Gema del sol'], ['#f472b6', '244,114,182', 'Gema de dulce']];
const DH_MOBT = ['zombi', 'tanque', 'corredor', 'babosa', 'escupidor', 'golem', 'blindado', 'saltador', 'arquero', 'nigromante', 'chaman', 'kamikaze'];

// ---------------------------------------------------------------- los cinco reinos (se viaja al siguiente al vencer a su jefe)
// ice: colores de los bloques; floor: cómo se pinta el suelo de debajo; cas: colores del castillo; boss: el jefe; weak: los que rompen el doble
const DH_WORLDS = [
  { name: 'Reino Helado', short: 'Helado', icon: 'copo', mat: 'hielo', hard: 'Hielo muy duro', prog: 'Reino derretido', seed: 7, sseed: 424242, nz: [21, 37], E: 6.3, got: 0.6,
    start: { x: 1200, y: 1600 }, castle: { x: 1200, y: 600 }, mobs: DH_MOBT, heroes: [['aventurero', 0.42], ['perrito', 0.62]], pages: DH_PAGES, diary: 'Diario del Rey Hielo',
    trophy: ['corona', 'Corona del Rey Hielo'], intro: ['¡El Reino Helado!', 'El Rey Hielo lo ha congelado todo: ¡rómpelo!'],
    weak: DH_FIRE, wkI: 'fuego', wkT: 'Los de fuego rompen el doble',
    ice: { ramp: [[232, 247, 255], [160, 212, 242], [58, 118, 186]], side: [30, 80, 140], dark: [14, 40, 80], shadow: 'rgba(6,22,40,.42)', line: 'rgba(18,58,108,.8)', crack: 'rgba(14,44,84,.7)', crackHi: 'rgba(255,255,255,.92)', hiL: 'rgba(255,255,255,.75)', glint: 'rgba(255,255,255,.32)',
      chips: ['#f0f9ff', '#a5d8f5'], mini: [[200, 235, 252], [70, 130, 200]], hit: '#e0f2fe', wet: 'rgba(16,40,26,.26)', bomb: '255,120,60', drop: ['#e0f6ff', '#3b9ee0', '#1b4f80'], dropG: '125,211,252' },
    floor: { st: 'meadow', mini: '#3f7d34' },
    cas: { hi: '#ffffff', mid: '#bfe6fb', lo: '#6fb6e4', line: '#2b5f93', door: '#1f4c7a', w0: '#e9f7ff', w1: '#8cc8ec', inner: '#d4efff', spike: '#f5fbff', sh: 'rgba(20,60,110,.35)' },
    boss: { id: 'reyhielo', name: 'Rey Hielo', sc: 1.9, glow: '147,197,253', shot: 'shard', sf: '#e0f2fe', ss: '#1e5a8e', sg: '125,211,252', kf: '#bfe6fb', ks: '#2b5f93', trap: '¡Congelado!', cube: ['#bfe6fb', '#2b5f93'],
      intro: ['¡El Rey Hielo sale de su castillo!', '«¿¡Quién está derritiendo MI reino!?»'], ph1: ['¡El Rey Hielo se enfada!', 'Lanza más carámbanos'], ph2: ['¡Furia helada!', '«¡GUNTEEEER!»'],
      say: ['«¡Fuera de mi reino!»', '«¡Mi glaciar no!»', '«¡Gunter, ayúdame!»', '«¡Os congelaré a todos!»', '«¡Que alguien me quiera!»'], win: ['¡Has vencido al Rey Hielo!', '«¡Esto no quedará así! ¡Gunter, nos vamos!»'] },
    end: 'Del glaciar no queda ni un cubito y el Rey Hielo ha vuelto corriendo a su montaña.' },
  { name: 'Reino de Dulce', short: 'Dulce', icon: 'caramelo', mat: 'azúcar', hard: 'Azúcar muy duro', prog: 'Reino de Dulce liberado', seed: 1103, sseed: 77001, nz: [51, 63], E: 6.7, got: 0.6,
    start: { x: 230, y: 1500 }, castle: { x: 1950, y: 480 }, mobs: ['babosa', 'babosita', 'saltador', 'corredor', 'zombi', 'arana', 'tambor', 'chaman'], heroes: [['chef', 0.4], ['gema', 0.64]],
    pages: ['«El Lich ha cristalizado el reino entero. La princesa dice que no me preocupe. Me preocupo.»', '«He escondido caramelos de emergencia bajo el azúcar. Si los encuentras, no son para ti. Bueno, vale, sí.»', '«Los ciudadanos de dulce aguantan bien el azúcar. Lo que no aguantan es que les muerdan.»', '«Nota: el Lich no come dulces. Qué ser tan triste.»', '«He hecho un trato con alguien de la Nocheósfera para romper el azúcar. Mejor no preguntes.»', '«Si lees esto, el castillo sigue en pie. Dale fuerte y no te comas el suelo.»'], diary: 'Notas de Mentita',
    trophy: ['calavera', 'Corona del Lich'], intro: ['¡El Reino de Dulce!', 'El Lich lo ha cubierto de azúcar cristalizado'],
    weak: DH_FIRE, wkI: 'fuego', wkT: 'El fuego derrite el azúcar: los de fuego rompen el doble',
    ice: { ramp: [[255, 236, 246], [249, 168, 212], [176, 52, 128]], side: [130, 30, 90], dark: [70, 10, 50], shadow: 'rgba(40,10,24,.42)', line: 'rgba(110,20,80,.8)', crack: 'rgba(90,15,60,.7)', crackHi: 'rgba(255,240,248,.92)', hiL: 'rgba(255,255,255,.8)', glint: 'rgba(255,255,255,.4)',
      chips: ['#fff1f8', '#f9a8d4'], mini: [[252, 215, 235], [190, 60, 140]], hit: '#fce7f3', wet: 'rgba(40,18,8,.28)', bomb: '110,231,183', drop: ['#ffe4f2', '#ec4899', '#831843'], dropG: '249,168,212' },
    floor: { st: 'candy', mini: '#5b3216' },
    cas: { hi: '#fff1f8', mid: '#f9a8d4', lo: '#db2777', line: '#831843', door: '#4a0d2a', w0: '#fce7f3', w1: '#f472b6', inner: '#fbcfe8', spike: '#ffffff', sh: 'rgba(80,10,50,.35)' },
    boss: { id: 'lich', name: 'El Lich', sc: 1.9, glow: '74,222,128', shot: 'orb', sf: '#dcfce7', ss: '#166534', sg: '74,222,128', kf: '#86efac', ks: '#14532d', trap: '¡Pegado en caramelo!', cube: ['#fbcfe8', '#9d174d'],
      intro: ['¡El Lich despierta bajo el castillo!', '«Todo lo dulce… se pudrirá.»'], ph1: ['¡El Lich se enfurece!', 'Fuego verde por todas partes'], ph2: ['¡Ira del Lich!', '«CAED.»'],
      say: ['«Todo acaba.»', '«Vuestro azúcar no os salvará.»', '«Arrodillaos.»', '«Soy el final de todo.»', '«El dulce se derrite… y yo espero.»'], win: ['¡Has vencido al Lich!', '«Volveré… siempre vuelvo.»'] },
    end: 'El azúcar se ha derretido en almíbar y el Lich ha huido a las sombras.' },
  { name: 'Reino de Fuego', short: 'Fuego', icon: 'fuego', mat: 'obsidiana', hard: 'Obsidiana muy dura', prog: 'Reino de Fuego liberado', seed: 2207, sseed: 99173, nz: [71, 83], E: 7.1, got: 0.6,
    start: { x: 1200, y: 330 }, castle: { x: 1200, y: 1180 }, mobs: ['kamikaze', 'golem', 'mortero', 'escupidor', 'tanque', 'blindado', 'arquero', 'corredor'], heroes: [['cadena', 0.38], ['bakugo', 0.66]],
    pages: ['«Día 666: he cubierto el reino de obsidiana. Queda precioso. Muy negro. Muy mío.»', '«Alguien ha dicho que aquí hace calor. ¿Calor? Esto es templado.»', '«La Princesa Llama no me deja entrar en su castillo. Así que me he hecho otro.»', '«He perdido mi tridente en la lava. Otra vez.»', '«El hielo me da miedo. No se lo digáis a nadie.»', '«Si alguien rompe mi obsidiana, le invito a una barbacoa. Él es la barbacoa.»'], diary: 'Diario del Demonio',
    trophy: ['tridente', 'Tridente del Demonio'], intro: ['¡El Reino de Fuego!', 'Todo bajo obsidiana: el frío la agrieta'],
    weak: new Set(['escarcha', 'glacial', 'reyhielo', 'zane', 'gunter']), wkI: 'copo', wkT: 'El frío agrieta la obsidiana: los de hielo rompen el doble',
    ice: { ramp: [[92, 80, 102], [48, 36, 52], [20, 12, 18]], side: [14, 6, 10], dark: [4, 0, 2], shadow: 'rgba(0,0,0,.5)', line: 'rgba(255,120,40,.6)', crack: 'rgba(40,8,0,.75)', crackHi: 'rgba(255,170,60,.95)', hiL: 'rgba(255,190,150,.6)', glint: 'rgba(255,225,210,.3)',
      chips: ['#57455c', '#fb923c'], mini: [[120, 104, 128], [34, 22, 34]], hit: '#fed7aa', wet: 'rgba(20,6,2,.32)', bomb: '255,214,64', drop: ['#ffedd5', '#f97316', '#7c2d12'], dropG: '251,146,60' },
    floor: { st: 'lava', mini: '#7c2d12' },
    cas: { hi: '#fed7aa', mid: '#7c2d12', lo: '#290a05', line: '#0c0302', door: '#f97316', w0: '#57271a', w1: '#1f0a05', inner: '#3b1309', spike: '#fb923c', sh: 'rgba(0,0,0,.45)' },
    boss: { id: 'demonio', name: 'Demonio', sc: 2, glow: '249,115,22', shot: 'orb', sf: '#ffedd5', ss: '#9a3412', sg: '251,146,60', kf: '#fb923c', ks: '#7c2d12', trap: '¡Atrapado en obsidiana!', cube: ['#57534e', '#f97316'],
      intro: ['¡El Demonio sale de la lava!', '«¿¡Quién apaga MI fuego!?»'], ph1: ['¡El Demonio arde!', 'Más bolas de fuego'], ph2: ['¡Infierno!', '«¡ARDED TODOS!»'],
      say: ['«¡Arde!»', '«¡Mi obsidiana no!»', '«¡Esto es un horno!»', '«¡Nadie apaga el infierno!»', '«¡Ja, ja, ja! ¡Qué calorcito!»'], win: ['¡Has vencido al Demonio!', '«¡Me vuelvo al volcán!»'] },
    end: 'La obsidiana se ha hecho polvo y el Demonio ha vuelto a meterse en el volcán.' },
  { name: 'Nocheósfera', short: 'Noche', icon: 'luna', mat: 'cristal de sombra', hard: 'Cristal muy duro', prog: 'Nocheósfera iluminada', seed: 3301, sseed: 31337, nz: [91, 97], E: 7.5, got: 0.6,
    start: { x: 2180, y: 1500 }, castle: { x: 520, y: 520 }, mobs: ['fantasma', 'murcielago', 'nigromante', 'arana', 'chaman', 'zombi', 'saltador', 'babosa'], heroes: [['segador', 0.4], ['sombra', 0.64]],
    pages: ['«Wenk.» (Traducción: «Hoy he tirado un jarrón. Me ha sentado genial.»)', '«Wenk, wenk.» («El Rey Hielo cree que soy un pingüino normal. Pobre.»)', '«WENK.» («He visto el final del universo. Había pescado.»)', '«Wenk… wenk.» («Mis hermanos pingüinos me siguen a todas partes. Son buenos chicos.»)', '«Wenk, wenk, wenk.» («Cuando vuelva a ser ORGALORG me comeré la Luna. Empezaré por un lado.»)', '«Wenk.» («Si lees esto, devuélveme mi botella.»)'], diary: 'Diario de Gunter',
    trophy: ['ojo', 'Ojo de ORGALORG'], intro: ['¡La Nocheósfera!', 'Cristal de sombra por todas partes: la luz lo rompe'],
    weak: new Set(['angel', 'paladin', 'forjadora', 'paragon', 'frieren', 'gema']), wkI: 'luz', wkT: 'La luz rompe las sombras: los de luz rompen el doble',
    ice: { ramp: [[224, 204, 255], [150, 100, 230], [56, 18, 112]], side: [40, 10, 80], dark: [14, 4, 36], shadow: 'rgba(4,0,12,.5)', line: 'rgba(24,4,50,.85)', crack: 'rgba(18,4,36,.75)', crackHi: 'rgba(190,255,200,.9)', hiL: 'rgba(245,235,255,.8)', glint: 'rgba(255,255,255,.3)',
      chips: ['#ede9fe', '#a78bfa'], mini: [[220, 200, 255], [86, 40, 168]], hit: '#ede9fe', wet: 'rgba(0,0,0,.3)', bomb: '74,222,128', drop: ['#f5f3ff', '#8b5cf6', '#3b0764'], dropG: '196,181,253' },
    floor: { st: 'night', mini: '#1c1426' },
    cas: { hi: '#ede9fe', mid: '#7c3aed', lo: '#2e1065', line: '#0c0420', door: '#4ade80', w0: '#4c1d95', w1: '#1e0b3d', inner: '#3b0f75', spike: '#c4b5fd', sh: 'rgba(0,0,0,.45)' },
    boss: { id: 'orgalorg', name: 'ORGALORG', sc: 1, glow: '250,204,21', shot: 'orb', sf: '#fef9c3', ss: '#713f12', sg: '250,204,21', kf: '#c4b5fd', ks: '#4c1d95', trap: '¡Atrapado por las sombras!', cube: ['#6d28d9', '#c4b5fd'],
      intro: ['¡ORGALORG despierta!', '«WENK.» (pero muy grave)'], ph1: ['¡ORGALORG crece!', 'El cosmos tiembla'], ph2: ['¡Poder cósmico!', '«SOY ORGALORG, DESTRUCTOR DE MUNDOS.»'],
      say: ['«WENK.»', '«Me comeré vuestro planeta.»', '«He visto nacer estrellas.»', '«Arrodillaos ante ORGALORG.»', '«…wenk.»'], win: ['¡Has vencido a ORGALORG!', 'Vuelve a ser un pingüino. «Wenk.»'] },
    end: 'Las sombras se han roto en mil pedazos y ORGALORG vuelve a ser Gunter, el pingüino.' },
  { name: 'Glaciar Eterno', short: 'Glaciar', icon: 'cubo', mat: 'hielo eterno', hard: 'Hielo eterno muy duro', prog: 'Glaciar derretido', seed: 4409, sseed: 55555, nz: [13, 29], E: 7.9, got: 0.6,
    start: { x: 1200, y: 1600 }, castle: { x: 1200, y: 760 }, mobs: ['golem', 'blindado', 'tanque', 'arquero', 'zombi', 'fantasma', 'nigromante', 'mortero'], heroes: [['reyhielo', 0.4], ['escarcha', 0.64]],
    pages: ['«El Glaciar Eterno no se derrite. Lleva así diez mil años.»', '«Quien quiera romperlo tendrá que golpear más fuerte que el invierno.»', '«El Rey Hielo vino una vez a pedir hielo prestado. Le dijimos que no.»', '«Sub-Zero vigila el templo. No le hables de su hermano.»', '«Bajo el hielo duermen guerreros. Algunos roncan.»', '«Cuando caiga el último bloque, la primavera volverá a todo Ooo.»'], diary: 'Pergaminos del Lin Kuei',
    trophy: ['medallon', 'Medallón del Lin Kuei'], intro: ['¡El Glaciar Eterno!', 'El hielo más duro de Ooo: el último reino'],
    weak: DH_FIRE, wkI: 'fuego', wkT: 'Los de fuego rompen el doble',
    ice: { ramp: [[250, 254, 255], [188, 238, 250], [48, 160, 196]], side: [18, 96, 128], dark: [6, 38, 58], shadow: 'rgba(4,22,34,.45)', line: 'rgba(10,70,100,.8)', crack: 'rgba(8,50,80,.7)', crackHi: 'rgba(255,255,255,.95)', hiL: 'rgba(255,255,255,.85)', glint: 'rgba(255,255,255,.45)',
      chips: ['#ffffff', '#a5f3fc'], mini: [[235, 250, 255], [44, 148, 188]], hit: '#ecfeff', wet: 'rgba(10,20,30,.3)', bomb: '249,115,22', drop: ['#ecfeff', '#06b6d4', '#164e63'], dropG: '103,232,249' },
    floor: { st: 'tundra', mini: '#475569' },
    cas: { hi: '#ffffff', mid: '#cffafe', lo: '#22d3ee', line: '#0e7490', door: '#083344', w0: '#f0fdff', w1: '#a5f3fc', inner: '#ecfeff', spike: '#ffffff', sh: 'rgba(8,50,70,.35)' },
    boss: { id: 'glacial', name: 'Sub-Zero', sc: 2, glow: '56,189,248', shot: 'shard', sf: '#ecfeff', ss: '#0c4a6e', sg: '56,189,248', kf: '#cffafe', ks: '#0e7490', trap: '¡Congelado!', cube: ['#cffafe', '#0e7490'],
      intro: ['¡Sub-Zero guarda el Glaciar Eterno!', '«Este hielo no se derrite.»'], ph1: ['¡Sub-Zero se concentra!', 'Más hielo, más rápido'], ph2: ['¡Frío absoluto!', '«¡Por el Lin Kuei!»'],
      say: ['«Congélate.»', '«El frío es eterno.»', '«No pasarás.»', '«Mi glaciar resiste.»', '«Pelea con honor.»'], win: ['¡Has vencido a Sub-Zero!', '«Has luchado con honor.»'] },
    end: 'El Glaciar Eterno se ha derretido: la primavera vuelve a todo Ooo.' },
];
const DH_WT = ['#bae6fd', '#f9a8d4', '#fb923c', '#c4b5fd', '#a5f3fc'];   // color del título de cada reino
DH_WORLDS.forEach((W, i) => { W.K = Math.pow(10, 1.5 * i); });   // escala de los números de cada reino (vida, gotas, precios y poder)
for (const W of DH_WORLDS) W.matA = (W.mat === 'obsidiana' ? 'la ' : 'el ') + W.mat;
for (const W of DH_WORLDS) W.the = (W.name === 'Nocheósfera' ? 'la ' : 'el ') + W.name;
let DHV = DH_WORLDS[0];   // el reino en el que se juega ahora
function dhSetWorld(w) {
  w = clamp(w | 0, 0, DH_WORLDS.length - 1); const ch = DHV !== DH_WORLDS[w] || DHX.bw !== w; DHV = DH_WORLDS[w]; DHX.bw = w;
  Object.assign(DH_START, DHV.start); Object.assign(DH_CASTLE, DHV.castle); DHV.ice.drop.forEach((c, i) => document.documentElement.style.setProperty('--dh' + i, c));
  if (ch) { DHX.built = false; DH_TILES = []; DH_CASTLE_SPR = null; DH_MINI = null; }
}

let DHS = null;   // partida guardada
const DHX = { on: false, built: false, t: 0, pw: 0, act: new Set(), syncT: 0, parts: [], shards: [], flashes: [], hits: new Set(), drops: [], texts: [], rings: [], toasts: [],
  bolts: [], beams: [], shots: [], mobs: [], hs: [], peng: [], revs: [], ishards: [], spk: [], boss: null, bossE: null, win: null, frz: 0, atk: false, drawer: false,
  combo: 0, comboT: -9, comboBest: 0, brkF: 0, sndT: 0, tinkT: 0, gotPulse: 0, rate: 0, acc: 0, accT: 0, hacc: 0, hrA: 0, shopT: 0, saveT: 10, arrT: 0, arrow: null,
  intro: 0, flash: 0, paused: false, qty: 1, bot: null, tdirty: 0, booms: [], boomP: 0, boomF: 0, bw: -1, wPop: null };

// ---------------------------------------------------------------- guardado y cuentas
// world: reino actual (0-4); tplay: tiempo de los reinos anteriores; los trofeos son los reinos ya liberados (= world)
function dhNew(w) { w = w || 0; const W = DH_WORLDS[w]; return { v: 3, world: w, tplay: 0, gotas: 0, total: 0, char: '', up: {}, lv: {}, sec: '', play: 0, hits: 0, last: Date.now(), boss: 0, bossHp: 0, bossMax: 0, done: 0, pct: 0, hrate: 0, grid: '', px: W.start.x, py: W.start.y + (W.start.y > 900 ? -30 : 30), best: 0, booms: 0, golds: 0 }; }
function dhLoad() { try { const s = JSON.parse(store('asedio_hielo') || 'null'); DHS = s && s.v === 3 ? Object.assign(dhNew(s.world || 0), s) : dhNew(); } catch (e) { DHS = dhNew(); } dhSetWorld(DHS.world); }
function dhTro() { return DHS ? DHS.world | 0 : 0; }   // trofeos: cada uno da Fuerza ×1,25 para siempre (solo a tu personaje)
const DH_TROM = 1.25;
function dhTroStr() { return Math.pow(DH_TROM, dhTro()); }
function dhSave() {
  if (!DHS) return; DHS.last = Date.now(); if (DH_C.length) DHS.grid = dhGridEnc(); if (DHX.on && me) { DHS.px = Math.round(me.x); DHS.py = Math.round(me.y); }
  DHS.pct = DHS.done ? 1 : dhProg(); store('asedio_hielo', JSON.stringify(DHS)); DH_STP = DHS.pct;
}
function dhMult(n) { let m = 1; for (const k of DH_MILES) if (n >= k) m *= 2; return m; }
function dhLv(i) { return DHS.lv[DH_HELP[i].id] || 0; }
function dhUp(id) { return DHS.up[id] || 0; }
function dhChar() { const id = DHS.char && isUnlocked(DHS.char) ? DHS.char : (me && me.c && isUnlocked(me.c.id) ? me.c.id : 'recluta'); return charById(id); }
function dhMelee(c) { return c.kind === 'melee' || c.kind === 'spin' || c.kind === 'strum'; }
function dhIsFire(c) { return DHV.weak.has(c.id); }   // los que rompen el doble en este reino
function dhFound(k) { return DHS.sec[k] === '1'; }
function dhSecN(type) { let n = 0; DH_SEC.forEach((s, k) => { if (s.type === type && dhFound(k)) n++; }); return n; }
function dhGemMul() { return Math.pow(1.25, dhSecN('gem')); }
function dhGotMul() { const n = dhSecN('peng'); return (1 + n * 0.1 + (n >= 8 ? 0.5 : 0)) * DHV.got; }
function dhStrBase() { return Math.pow(1.5, dhUp('fuerza')) * dhGemMul() * dhTroStr() * DHV.K; }
function dhStr() { return dhStrBase() * (dhIsFire(dhChar()) ? 2 : 1); }
// los personajes que pegan poco por segundo rompen más por golpe (todos rinden parecido)
function dhK(c) { const dps = (c.dmg || 15) * (c.fireRate || 2) * Math.max(1, c.pellets || 1); return clamp(90 / dps, 0.3, 4) * (dhMelee(c) ? 1 : 1.3); }
function dhUpCost(u) { return u.c0 * Math.pow(u.r, dhUp(u.id)) * DHV.K; }
function dhHelpPow(i) { const n = dhLv(i); return DH_HELP[i].g * n * dhMult(n) * DHV.K; }
function dhFriendPow() { return dhStrBase() * 70; }
function dhHelpCost(i, n) { const r = 1.15, c0 = DH_HELP[i].c * DHV.K * Math.pow(r, dhLv(i)); return c0 * (Math.pow(r, n) - 1) / (r - 1); }
function dhMaxBuy(i) { let n = 0; while (n < 500 && dhHelpCost(i, n + 1) <= DHS.gotas) n++; return n; }
let DH_LEFT = 0, DH_TOT = 1;
function dhProg() { return DH_C.length ? 1 - DH_LEFT / DH_TOT : DHS.pct || 0; }
function dhFmt(n) {
  if (!isFinite(n)) n = 0;
  if (n < 1000) return (n < 10 && n % 1 > 0.05 ? n.toFixed(1) : Math.floor(n).toString()).replace('.', ',');
  for (const [v, s] of [[1e24, ' cua'], [1e21, ' mil tri'], [1e18, ' tri'], [1e15, ' mil bi'], [1e12, ' bi'], [1e9, ' mil M'], [1e6, ' M'], [1e3, ' K']]) if (n >= v) { const x = n / v; return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace('.', ',') + s; }
}
function dhPct(p) { const v = p * 100; return v >= 100 ? '100 %' : (Math.min(99.9, Math.floor(v * 10) / 10)).toFixed(1).replace('.', ',') + ' %'; }
function dhTime(s) { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`; }
function dhFew() { return OPT.fx === 'bajo' || (typeof autoFew !== 'undefined' && autoFew); }
function dhRgb(hex) { const h = (hex || '#ffffff').replace('#', ''), f = h.length === 3 ? h.split('').map(q => q + q).join('') : h.slice(0, 6), n = parseInt(f, 16); return isNaN(n) ? '255,255,255' : `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; }
function dhOn() { return !!(game && game.mode === 'hielo' && DHX.on); }

// ---------------------------------------------------------------- texturas y trozos (se hacen una vez)
let DH_MEADOW = null, DH_CASTLE_SPR = null, DH_STP = null, DH_C = [], DH_SEC = [], DH_TILES = [], DH_SPC = [];
const DH_SPR = {}, DH_TS = 320, DH_TX = Math.ceil(DHW / DH_TS), DH_TY = Math.ceil(DHH / DH_TS);
// símbolos modelados (img/arte/fx-reino.webp, 5×4; arte/enseres.py hoja «reino»)
const DH_IC = ['copo', 'caramelo', 'fuego', 'luna', 'cubo', 'corona', 'calavera', 'tridente', 'ojo', 'medallon', 'lupa', 'pagina', 'tulipan', 'candado', 'carrito', 'martillo', 'luz', 'rayo', 'recarga', 'espadas'];
function dhIc(k) { const i = DH_IC.indexOf(k); return `<i class="dhi" style="--x:${(i % 5) * 25}%;--y:${(i / 5 | 0) / 3 * 100}%"></i>`; }
function dhIcon(g, k, x, y, s) { const im = artGet('fx-reino'), i = DH_IC.indexOf(k); if (!im || i < 0) return; const n = (im.naturalWidth || im.width) / 5; g.drawImage(im, (i % 5) * n, (i / 5 | 0) * n, n, n, x - s / 2, y - s / 2, s, s); }
// fotografías de cada reino (arte/helado.py): el hielo entero, el suelo de debajo y el castillo. Mientras no llegan se usa lo pintado a mano
let DH_FOTO = null, DH_K = 1;   // DH_FOTO: { hielo (patrón), im, k }; DH_K: puntos de lienzo por punto de mundo en el suelo y las baldosas
function dhFotoTick() {
  if (DH_FOTO && DH_FOTO.w === DHX.bw) return; DH_FOTO = null;
  const h = artGet('hielo-' + DHX.bw), s = artGet('suelo-' + DHX.bw), ca = artGet('castillo-' + DHX.bw); if (!h || !s || !ca) return;
  const g = DH_MEADOW.getContext('2d'); g.drawImage(s, 0, 0, DHW, DHH); for (const c of DH_C) if (!c.alive && !c.castle) dhWetStain(g, c);
  DH_FOTO = { w: DHX.bw, hielo: g.createPattern(h, 'no-repeat'), k: (h.naturalWidth || h.width) / DHW }; DH_CASTLE_SPR = ca; for (const T of DH_TILES) T.dirty = true; if (DH_C.length) dhMiniAll();
}
function dhPatron(ox, oy, rot) { const P2 = DH_FOTO.hielo; P2.setTransform(new DOMMatrix().translate(ox || 0, oy || 0).rotate((rot || 0) * 57.2958).scale(1 / DH_FOTO.k)); return P2; }
function dhCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function dhGlow(rgb) {   // luz redonda pre-dibujada (para no crear degradados por partícula)
  if (DH_SPR[rgb]) return DH_SPR[rgb];
  const c = dhCv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return DH_SPR[rgb] = c;
}
function dhStar() {   // destello de 4 puntas (brillos del hielo)
  if (DH_SPR.star) return DH_SPR.star; const c = dhCv(64, 64), g = c.getContext('2d'); g.translate(32, 32);
  g.drawImage(dhGlow('210,240,255'), -18, -18, 36, 36); g.fillStyle = '#fff';
  for (const [w, l] of [[3.2, 30], [2.2, 18]]) { for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2 + (l < 20 ? Math.PI / 4 : 0)); g.beginPath(); g.moveTo(0, -w); g.lineTo(l, 0); g.lineTo(0, w); g.closePath(); g.fill(); g.restore(); } }
  return DH_SPR.star = c;
}
function dhRng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function dhBlob(g, x, y, r, rn, n) {   // mancha irregular
  n = n || 22; const ph = [rn() * 6, rn() * 6, rn() * 6]; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + 0.13 * Math.sin(a * 3 + ph[0]) + 0.08 * Math.sin(a * 5 + ph[1]) + 0.05 * Math.sin(a * 9 + ph[2]); const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}
function dhNoise(seed) {   // ruido de valor suave
  const S = 64, v = new Float32Array(S * S), rn = dhRng(seed); for (let i = 0; i < v.length; i++) v[i] = rn();
  const at = (x, y) => v[((y & (S - 1)) * S) + (x & (S - 1))], sm = t => t * t * (3 - 2 * t);
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi); const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
}
const dhCasMed = () => DH_FOTO ? [230, 180, 460, 400] : [170, 120, 340, 240];   // centro y tamaño del castillo: el modelado (arte/helado.py castillo) trae pasarela y sobresale más
function dhInCastle(x, y) { return Math.abs(x - DH_CASTLE.x) < 165 && Math.abs(y - DH_CASTLE.y) < 108; }
function dhBuild() {
  if (DHX.built) return; DHX.built = true;
  DH_K = OPT.fx === 'bajo' || MOBILE ? 1 : 1.25; DH_FOTO = null; DH_MEADOW = dhCv(DHW * DH_K, DHH * DH_K); { const g = DH_MEADOW.getContext('2d'); g.scale(DH_K, DH_K); dhFloorBake(g, DHV.floor.st); }
  DH_CASTLE_SPR = dhCv(340, 240); dhCastleDraw(DH_CASTLE_SPR.getContext('2d'), 170, 120);
  dhBuildChunks(); dhBuildSecrets();
  for (let ty = 0; ty < DH_TY; ty++) for (let tx = 0; tx < DH_TX; tx++) { const cv0 = dhCv(DH_TS * DH_K, DH_TS * DH_K); DH_TILES.push({ x: tx * DH_TS, y: ty * DH_TS, cv: cv0, g: cv0.getContext('2d'), ids: [], dirty: true }); }
  for (const c of DH_C) { const m = 14, [x0, y0, x1, y1] = c.bb; for (let ty = Math.max(0, Math.floor((y0 - m) / DH_TS)); ty <= Math.min(DH_TY - 1, Math.floor((y1 + m) / DH_TS)); ty++) for (let tx = Math.max(0, Math.floor((x0 - m) / DH_TS)); tx <= Math.min(DH_TX - 1, Math.floor((x1 + m) / DH_TS)); tx++) { DH_TILES[ty * DH_TX + tx].ids.push(c.id); c.tiles.push(ty * DH_TX + tx); } }
}
// suelo de debajo del hielo de cada reino (se pinta una vez)
const DH_FLOOR = {
  candy: { base: '#4a2812', bl: ['110,62,30', '58,30,12'], stone: null, pool: ['#fda4af', '#be123c', 'rgba(60,20,10,.6)'], lake: ['#fbcfe8', '#db2777', 'rgba(255,255,255,.6)'] },
  lava: { base: '#2a0d08', bl: ['78,24,12', '14,4,2'], stone: '#44403c', pool: ['#fde047', '#dc2626', 'rgba(26,8,4,.85)'], lake: ['#fef08a', '#b91c1c', 'rgba(40,10,4,.9)'] },
  night: { base: '#120c1a', bl: ['48,26,72', '6,3,10'], stone: '#2e2540', pool: ['#7c3aed', '#05000c', 'rgba(196,181,253,.35)'], lake: ['#8b5cf6', '#0b0018', 'rgba(196,181,253,.55)'] },
  tundra: { base: '#3a4656', bl: ['86,100,120', '34,42,54'], stone: '#64748b', pool: ['#e0f2fe', '#0ea5e9', 'rgba(15,40,60,.55)'], lake: ['#cffafe', '#0e7490', 'rgba(255,255,255,.7)'] },
};
function dhFloorBake(g, st) {
  const rn = dhRng(st === 'meadow' ? 11 : 11 + DHV.seed), rr = (a, b) => a + rn() * (b - a);
  if (st === 'meadow') {   // pradera con charcos y flores
  // --- pradera de debajo, con charcos y flores
    g.fillStyle = '#3f7d34'; g.fillRect(0, 0, DHW, DHH);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rn() < 0.5 ? '86,150,64' : '45,98,40'},${rr(0.25, 0.6)})`; g.beginPath(); g.ellipse(rr(0, DHW), rr(0, DHH), rr(10, 44), rr(6, 24), rr(0, 3), 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(120,190,90,.55)'; g.lineWidth = 1.5; g.lineCap = 'round';
    for (let i = 0; i < 6400; i++) { const x = rr(0, DHW), y = rr(0, DHH); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y - rr(3, 7)); g.stroke(); }
    for (let i = 0; i < 260; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(3, 8); g.fillStyle = 'rgba(60,50,40,.35)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = '#9ca3af'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.4, r * 0.25, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 700; i++) { const x = rr(0, DHW), y = rr(0, DHH), col = ['#fef08a', '#fbcfe8', '#ffffff', '#c4b5fd'][i % 4];
      for (let k = 0; k < 5; k++) { g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 2.4, y + Math.sin(k * 1.26) * 2.4, 1.8, 0, TAU); g.fill(); } g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
    for (let i = 0; i < 60; i++) { const x = rr(40, DHW - 40), y = rr(40, DHH - 40), r = rr(12, 32); if (Math.hypot(x - DH_CASTLE.x, y - DH_CASTLE.y) < 240) continue;
      g.fillStyle = 'rgba(30,60,30,.45)'; dhBlob(g, x + 2, y + 3, r + 4, rn, 16); g.fill();
      const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#5fa9d6'); gr.addColorStop(1, '#1f5f8f'); g.fillStyle = gr; dhBlob(g, x, y, r, rn, 18); g.fill(); g.strokeStyle = 'rgba(20,50,30,.55)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.3, r * 0.45, r * 0.18, -0.4, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(30,60,30,.5)'; dhBlob(g, DH_CASTLE.x + 4, DH_CASTLE.y + 8, 170, dhRng(5), 30); g.fill();   // donde estaba el castillo queda un lago
    const lg = g.createRadialGradient(DH_CASTLE.x - 40, DH_CASTLE.y - 40, 10, DH_CASTLE.x, DH_CASTLE.y, 180); lg.addColorStop(0, '#a5ddf7'); lg.addColorStop(1, '#2f7db5'); g.fillStyle = lg; dhBlob(g, DH_CASTLE.x, DH_CASTLE.y, 160, dhRng(5), 30); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke();
    return; }
  const F = DH_FLOOR[st]; g.fillStyle = F.base; g.fillRect(0, 0, DHW, DHH); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rn() < 0.5 ? F.bl[0] : F.bl[1]},${rr(0.25, 0.6)})`; g.beginPath(); g.ellipse(rr(0, DHW), rr(0, DHH), rr(10, 44), rr(6, 24), rr(0, 3), 0, TAU); g.fill(); }
  if (st === 'candy') {   // tableta de chocolate, virutas de colores, caramelos y piruletas
    for (let y = 0; y < DHH; y += 80) for (let x = 0; x < DHW; x += 80) { g.fillStyle = 'rgba(255,220,180,.07)'; g.fillRect(x + 3, y + 3, 74, 6); g.fillRect(x + 3, y + 3, 6, 74); g.fillStyle = 'rgba(20,8,2,.32)'; g.fillRect(x + 3, y + 74, 74, 5); g.fillRect(x + 74, y + 3, 5, 76); }
    const sc = ['#f472b6', '#fde047', '#60a5fa', '#4ade80', '#ffffff', '#fb923c'];
    for (let i = 0; i < 3600; i++) { const x = rr(0, DHW), y = rr(0, DHH), a = rr(0, 3); g.strokeStyle = sc[i % 6]; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - Math.cos(a) * 2.6, y - Math.sin(a) * 2.6); g.lineTo(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6); g.stroke(); }
    for (let i = 0; i < 220; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(5, 9); g.fillStyle = 'rgba(20,8,2,.35)'; g.beginPath(); g.arc(x + 2, y + 2.5, r, 0, TAU); g.fill();
      if (i % 2) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#ef4444'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, k * TAU / 3, k * TAU / 3 + 0.6); g.closePath(); g.fill(); } }
      else { const col = sc[i % 5]; g.fillStyle = col; g.beginPath(); g.moveTo(x - r * 1.9, y - r * 0.6); g.lineTo(x - r * 0.9, y); g.lineTo(x - r * 1.9, y + r * 0.6); g.fill(); g.beginPath(); g.moveTo(x + r * 1.9, y - r * 0.6); g.lineTo(x + r * 0.9, y); g.lineTo(x + r * 1.9, y + r * 0.6); g.fill(); g.beginPath(); g.ellipse(x, y, r, r * 0.75, 0, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.35, r * 0.2, -0.5, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) { const x = rr(40, DHW - 40), y = rr(40, DHH - 40), r = rr(11, 16), a = rr(0, TAU); g.strokeStyle = 'rgba(20,8,2,.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(x + 3 + Math.cos(a) * 30, y + 3 + Math.sin(a) * 30); g.stroke(); g.strokeStyle = '#f5f5f4'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke();
      g.fillStyle = 'rgba(20,8,2,.35)'; g.beginPath(); g.arc(x + 3, y + 4, r, 0, TAU); g.fill(); g.fillStyle = sc[i % 4]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k < 40; k++) { const q = k / 40, aa = q * 14, rq = q * r * 0.92; k ? g.lineTo(x + Math.cos(aa) * rq, y + Math.sin(aa) * rq) : g.moveTo(x, y); } g.stroke(); }
  } else if (st === 'lava') {   // costra de lava con grietas que brillan y brasas
    for (let i = 0; i < 520; i++) { let x = rr(0, DHW), y = rr(0, DHH), a = rr(0, TAU); const pts = [[x, y]]; for (let k = 0; k < 4; k++) { a += rr(-0.8, 0.8); x += Math.cos(a) * rr(14, 34); y += Math.sin(a) * rr(14, 34); pts.push([x, y]); }
      for (const [w, col] of [[7, 'rgba(255,80,20,.16)'], [2.4, 'rgba(255,130,40,.75)'], [0.9, 'rgba(255,235,160,.9)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([px, py], k) => k ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); } }
    for (let i = 0; i < 1100; i++) { g.fillStyle = `rgba(${rn() < 0.6 ? '251,146,60' : '254,240,138'},${rr(0.2, 0.75)})`; g.beginPath(); g.arc(rr(0, DHW), rr(0, DHH), rr(0.8, 2), 0, TAU); g.fill(); }
  } else if (st === 'night') {   // losas de roca oscura con runas que brillan y setas luminosas
    for (let y = 0; y < DHH; y += 110) for (let x = -(y / 110 % 2) * 55; x < DHW; x += 110) { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; g.strokeRect(x + rr(-3, 3), y + rr(-3, 3), 110, 110); g.strokeStyle = 'rgba(140,100,200,.1)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 4, y + 106); g.lineTo(x + 4, y + 4); g.lineTo(x + 106, y + 4); g.stroke(); }
    for (let i = 0; i < 150; i++) { const x = rr(30, DHW - 30), y = rr(30, DHH - 30), sz = rr(7, 12); let px = x, py = y; const pts = [[px, py]]; for (let k = 0; k < 4; k++) { const a = (rn() * 4 | 0) * Math.PI / 2 + (k % 2 ? 0.7 : 0); px += Math.cos(a) * sz; py += Math.sin(a) * sz; pts.push([px, py]); }
      for (const [w, col] of [[6, 'rgba(139,92,246,.16)'], [1.8, 'rgba(196,170,255,.6)']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([qx, qy], k) => k ? g.lineTo(qx, qy) : g.moveTo(qx, qy)); g.stroke(); } }
    for (let i = 0; i < 130; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(3, 6); const gl = g.createRadialGradient(x, y, 0, x, y, r * 4); gl.addColorStop(0, 'rgba(74,222,128,.3)'); gl.addColorStop(1, 'rgba(74,222,128,0)'); g.fillStyle = gl; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
      g.fillStyle = '#4ade80'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); g.fill(); }
  } else if (st === 'tundra') {   // pizarra con ventisqueros, hierba helada y copos
    g.strokeStyle = 'rgba(203,213,225,.4)'; g.lineWidth = 1.3; for (let i = 0; i < 3200; i++) { const x = rr(0, DHW), y = rr(0, DHH); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y - rr(3, 6)); g.stroke(); }
    for (let i = 0; i < 420; i++) { const x = rr(0, DHW), y = rr(0, DHH), w = rr(14, 50); g.fillStyle = 'rgba(15,23,42,.25)'; g.beginPath(); g.ellipse(x + 2, y + 3, w, w * 0.38, 0.2, 0, TAU); g.fill(); g.fillStyle = `rgba(241,245,249,${rr(0.45, 0.8)})`; g.beginPath(); g.ellipse(x, y, w, w * 0.36, 0.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - w * 0.25, y - w * 0.1, w * 0.45, w * 0.12, 0.2, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; for (let i = 0; i < 300; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(2, 3.5); g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
  }
  if (F.stone) for (let i = 0; i < 240; i++) { const x = rr(0, DHW), y = rr(0, DHH), r = rr(3, 8); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = F.stone; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.4, r * 0.25, 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 46; i++) { const x = rr(40, DHW - 40), y = rr(40, DHH - 40), r = rr(12, 30); if (Math.hypot(x - DH_CASTLE.x, y - DH_CASTLE.y) < 240) continue;   // charcos (almíbar, lava, vacío, agua helada)
    g.fillStyle = 'rgba(0,0,0,.4)'; dhBlob(g, x + 2, y + 3, r + 4, rn, 16); g.fill();
    const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, F.pool[0]); gr.addColorStop(1, F.pool[1]); g.fillStyle = gr; dhBlob(g, x, y, r, rn, 18); g.fill(); g.strokeStyle = F.pool[2]; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.3, r * 0.45, r * 0.16, -0.4, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.5)'; dhBlob(g, DH_CASTLE.x + 4, DH_CASTLE.y + 8, 170, dhRng(5), 30); g.fill();   // donde estaba el castillo queda un lago
  const lg = g.createRadialGradient(DH_CASTLE.x - 40, DH_CASTLE.y - 40, 10, DH_CASTLE.x, DH_CASTLE.y, 180); lg.addColorStop(0, F.lake[0]); lg.addColorStop(1, F.lake[1]); g.fillStyle = lg; dhBlob(g, DH_CASTLE.x, DH_CASTLE.y, 160, dhRng(5), 30); g.fill(); g.strokeStyle = F.lake[2]; g.lineWidth = 3; g.stroke();
}
// recorta un polígono por el semiplano (p - a)·n <= 0
function dhClip(poly, ax, ay, nx, ny) {
  const out = [];
  for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], dp = (p[0] - ax) * nx + (p[1] - ay) * ny, dq = (q[0] - ax) * nx + (q[1] - ay) * ny;
    if (dp <= 0) out.push(p); if ((dp <= 0) !== (dq <= 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
  return out;
}
const DH_L = [-0.6, -0.8];   // la luz viene de arriba a la izquierda
function dhMix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function dhCol(c, a) { return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`; }
function dhBuildChunks() {
  const rn = dhRng(DHV.seed), S = DH_S, N = DH_GW * DH_GH, sx = new Float32Array(N), sy = new Float32Array(N); DH_C = [];
  for (let j = 0; j < DH_GH; j++) for (let i = 0; i < DH_GW; i++) { const o = j * DH_GW + i; sx[o] = clamp((i + 0.5 + (rn() - 0.5) * 0.78) * S, 2, DHW - 2); sy[o] = clamp((j + 0.5 + (rn() - 0.5) * 0.78) * S, 2, DHH - 2); }
  const n1 = dhNoise(DHV.nz[0]), n2 = dhNoise(DHV.nz[1]), F = new Float32Array(N);
  for (let j = 0; j < DH_GH; j++) for (let i = 0; i < DH_GW; i++) {
    const o = j * DH_GW + i, x = sx[o], y = sy[o];
    let poly = [[Math.max(0, x - 2 * S), Math.max(0, y - 2 * S)], [Math.min(DHW, x + 2 * S), Math.max(0, y - 2 * S)], [Math.min(DHW, x + 2 * S), Math.min(DHH, y + 2 * S)], [Math.max(0, x - 2 * S), Math.min(DHH, y + 2 * S)]];
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= DH_GW || jj >= DH_GH) continue; const q = jj * DH_GW + ii; poly = dhClip(poly, (x + sx[q]) / 2, (y + sy[q]) / 2, sx[q] - x, sy[q] - y); }
    let A = 0, cx = 0, cy = 0; for (let k = 0; k < poly.length; k++) { const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length], cr = x1 * y2 - x2 * y1; A += cr; cx += (x1 + x2) * cr; cy += (y1 + y2) * cr; }
    A /= 2; cx /= 6 * A; cy /= 6 * A;
    let rin = 99; for (let k = 0; k < poly.length; k++) { const [x1, y1] = poly[k], [x2, y2] = poly[(k + 1) % poly.length], L = Math.hypot(x2 - x1, y2 - y1) || 1, d = Math.abs((x2 - x1) * (y1 - cy) - (x1 - cx) * (y2 - y1)) / L; rin = Math.min(rin, d); }
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const [px, py] of poly) { bx0 = Math.min(bx0, px); by0 = Math.min(by0, py); bx1 = Math.max(bx1, px); by1 = Math.max(by1, py); }
    const c = { id: o, sx: x, sy: y, x: cx, y: cy, poly, A: Math.abs(A), rin, r: Math.sqrt(Math.abs(A) / Math.PI) * 0.95, bb: [bx0, by0, bx1, by1], tiles: [], alive: true, hp: 0, max: 0, rank: 0, st: 0, e: null, castle: dhInCastle(cx, cy), seed: rn() * 1e6 | 0 };
    DH_C.push(c);
    // campo del hielo: fino cerca del principio; gordo lejos y alrededor del castillo
    const f = Math.hypot(cx - DH_START.x, (cy - DH_START.y) * 1.1) / 1900, nz = n1(cx / 180, cy / 180) * 0.6 + n1(cx / 70 + 7, cy / 70) * 0.3 + n2(cx / 26, cy / 26) * 0.1;
    const kx = (cx - DH_CASTLE.x) / 330, ky = (cy - DH_CASTLE.y) / 250; F[o] = f + nz * 0.22 + 0.62 * Math.exp(-(kx * kx + ky * ky) * 0.5);
  }
  const live = DH_C.filter(c => !c.castle), srt = live.map(c => F[c.id]).sort((a, b) => a - b);
  for (const c of live) { let lo = 0, hi = srt.length; const f = F[c.id]; while (lo < hi) { const m = (lo + hi) >> 1; if (srt[m] < f) lo = m + 1; else hi = m; } c.rank = lo / srt.length; c.max = DH_HP0 * DHV.K * Math.pow(10, DHV.E * Math.pow(c.rank, 1.1)); }
  // bloques especiales: núcleos explosivos (1 %) y vetas de oro (0,9 %); siempre los mismos en cada reino
  const rs = dhRng(DHV.seed * 31 + 5); DH_SPC = [];
  for (const c of live) { const r = rs(); c.sp = 0; if (c.rank < 0.035) continue; if (r < 0.01) c.sp = 1; else if (r < 0.019) c.sp = 2; if (c.sp) DH_SPC.push(c.id); }
  for (const c of DH_C) dhChunkLook(c);
}
// colores y caras de cada trozo (bloque de hielo biselado visto desde arriba)
function dhChunkLook(c) {
  const I = DHV.ice, R = I.ramp, t = c.rank, top = t < 0.5 ? dhMix(R[0], R[1], t * 2) : dhMix(R[1], R[2], (t - 0.5) * 2), v = (srnd(c.seed, 1) - 0.5) * 14;
  const T = [top[0] + v, top[1] + v, top[2] + v * 0.5], side = dhMix(T, I.side, 0.32), n = c.poly.length, ins = Math.max(0.5, 1 - 6.5 / Math.max(8, c.rin));
  c.h = 3 + t * 7; c.top = dhCol(T); c.inner = c.poly.map(([px, py]) => [c.x + (px - c.x) * ins, c.y + (py - c.y) * ins]); c.bev = []; c.lit = []; c.fcol = [];
  for (let k = 0; k < n; k++) { const [x1, y1] = c.poly[k], [x2, y2] = c.poly[(k + 1) % n], L = Math.hypot(x2 - x1, y2 - y1) || 1; let nx = (y2 - y1) / L, ny = -(x2 - x1) / L;
    if (((x1 + x2) / 2 - c.x) * nx + ((y1 + y2) / 2 - c.y) * ny < 0) { nx = -nx; ny = -ny; }   // la normal mira hacia fuera
    const li = nx * DH_L[0] + ny * DH_L[1]; c.lit.push(li);
    c.bev.push(dhCol(li > 0 ? dhMix(side, [255, 255, 255], li * 0.6) : dhMix(side, I.dark, -li * 0.55)));
    c.fcol.push(dhCol(li > 0 ? dhMix(T, [255, 255, 255], li * 0.45) : dhMix(T, dhMix(I.side, R[2], 0.5), -li * 0.4))); }
  c.gl = srnd(c.seed, 2) < 0.45; c.bub = t > 0.55 ? 1 + (srnd(c.seed, 3) * 3 | 0) : 0;
  // grietas (se ven al dañarlo): tres líneas quebradas desde un punto cerca del centro
  const rn = dhRng(c.seed + 13), px = c.x + (rn() - 0.5) * c.rin * 0.6, py = c.y + (rn() - 0.5) * c.rin * 0.6; c.cr = [];
  for (let q = 0; q < 4; q++) { let a = q * TAU / 4 + rn() * 1.2, x = px, y = py; const pts = [x, y], L = c.r * (0.7 + rn() * 0.5); for (let s = 0; s < 3; s++) { a += rn() * 0.9 - 0.45; x += Math.cos(a) * L / 3; y += Math.sin(a) * L / 3; pts.push(x, y); } c.cr.push(pts); }
}
function dhChunkReset() {   // vida de todos los trozos según la partida guardada
  DH_TOT = 0; DH_LEFT = 0;
  for (const c of DH_C) { c.st = 0; c.e = null; if (c.castle) { c.alive = false; continue; } c.alive = true; c.hp = c.max; DH_TOT++; }
  if (DHS.grid) dhGridDec(DHS.grid);
  else for (const c of DH_C) if (!c.castle && Math.hypot(c.x - DH_START.x, (c.y - DH_START.y) * 1.25) < 150) { c.alive = false; c.hp = 0; }
  for (const c of DH_C) if (!c.castle) { if (c.alive) { DH_LEFT++; c.st = dhStage(c); } }
  for (const T of DH_TILES) T.dirty = true;
  // las manchas de humedad de lo que ya está roto
  const g = DH_MEADOW.getContext('2d'); for (const c of DH_C) if (!c.alive && !c.castle) dhWetStain(g, c);
}
function dhStage(c) { const f = c.hp / c.max; return f > 0.8 ? 0 : f > 0.55 ? 1 : f > 0.3 ? 2 : 3; }
function dhGridEnc() {   // 16 niveles por trozo, comprimido por tramos
  const out = []; let q0 = -1, n = 0;
  for (const c of DH_C) { const q = c.castle || !c.alive ? 0 : Math.max(1, Math.min(15, Math.ceil(c.hp / c.max * 15))); if (q === q0) n++; else { if (n) out.push(q0.toString(16) + n.toString(36)); q0 = q; n = 1; } }
  out.push(q0.toString(16) + n.toString(36)); return out.join(',');
}
function dhGridDec(str) {
  let o = 0; const N = DH_C.length;
  for (const s of str.split(',')) { const q = parseInt(s[0], 16), n = parseInt(s.slice(1), 36); if (isNaN(q) || isNaN(n)) break; for (let k = 0; k < n && o < N; k++, o++) { const c = DH_C[o]; if (c.castle) continue; if (q) c.hp = c.max * q / 15; else { c.hp = 0; c.alive = false; } } }
}
function dhWetStain(g, c) {   // con el suelo modelado: algún charquito con brillo donde estaba el bloque; si no, la mancha de siempre
  if (artGet('suelo-' + DHX.bw)) { if (srnd(c.seed, 130) > 0.17) return; const r = c.rin * (0.5 + 0.35 * srnd(c.seed, 131)), P = Array.from({ length: 11 }, (_, k) => { const a = k * TAU / 11, d = r * (0.72 + 0.5 * srnd(c.seed, 132 + k)); return [c.x + Math.cos(a) * d * 1.2, c.y + Math.sin(a) * d * 0.85]; }), traza = (k, ox, oy) => { g.beginPath(); for (let i = 0; i < 11; i++) { const p = P[i], q = P[(i + 1) % 11], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, f = (X, Y) => [c.x + (X - c.x) * k + ox, c.y + (Y - c.y) * k + oy]; if (!i) g.moveTo(...f((P[10][0] + p[0]) / 2, (P[10][1] + p[1]) / 2)); g.quadraticCurveTo(...f(p[0], p[1]), ...f(mx, my)); } g.closePath(); };
    const [d0, d1] = DHV.ice.drop; g.save(); g.globalAlpha = 0.2; g.fillStyle = '#04101c'; traza(1.12, 0, 0); g.fill(); g.globalAlpha = 0.34; g.fillStyle = d1; traza(1, 0, 0); g.fill(); g.globalAlpha = 0.3; g.fillStyle = d0; traza(0.62, -r * 0.14, -r * 0.14); g.fill(); g.globalAlpha = 0.75; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(c.x - r * 0.42, c.y - r * 0.34, r * 0.17, r * 0.06, -0.5, 0, TAU); g.fill(); g.restore(); return; }
  g.fillStyle = DHV.ice.wet; g.beginPath(); c.poly.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
// secretos repartidos por el glaciar (siempre en el mismo sitio)
function dhBuildSecrets() {
  const rn = dhRng(DHV.sseed), pool = DH_C.filter(c => !c.castle && Math.hypot(c.x - DH_START.x, c.y - DH_START.y) > 200 && c.x > 50 && c.y > 50 && c.x < DHW - 50 && c.y < DHH - 50); DH_SEC = [];
  const put = (type, rk, o) => { for (let tries = 0; tries < 400; tries++) { const c = pool[rn() * pool.length | 0], tol = 0.03 + tries * 0.002;
    if (Math.abs(c.rank - rk) > tol || DH_SEC.some(s => Math.hypot(s.x - c.x, s.y - c.y) < 150)) continue; DH_SEC.push(Object.assign({ type, x: c.x, y: c.y, c: c.id, rank: c.rank, a: rn() * TAU }, o || {})); return; } };
  for (let k = 0; k < 16; k++) put('mob', 0.06 + k * 0.055, { ty: DHV.mobs[k % DHV.mobs.length] });
  for (let k = 0; k < 12; k++) put('chest', 0.04 + k * 0.078);
  for (let k = 0; k < 8; k++) put('peng', 0.08 + k * 0.11);
  for (let k = 0; k < 5; k++) put('gem', 0.3 + k * 0.15, { g: k });
  for (const [id, rk] of DHV.heroes) put('hero', rk, { id });
  for (let k = 0; k < 6; k++) put('page', 0.12 + k * 0.15, { p: k });
}
function dhCastleDraw(g, cx, cy) {   // castillo de hielo visto desde arriba (torres con tejado cónico y carámbanos)
  const K = DHV.cas; g.save(); g.translate(cx, cy);
  const tower = (x, y, r) => { g.fillStyle = K.sh; g.beginPath(); g.arc(x + 6, y + 8, r, 0, TAU); g.fill();
    const gr = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r); gr.addColorStop(0, K.hi); gr.addColorStop(0.6, K.mid); gr.addColorStop(1, K.lo); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    for (let k = 0; k < 10; k++) { const a0 = k * TAU / 10, a1 = (k + 1) * TAU / 10, lit = Math.cos((a0 + a1) / 2 + 2.4); g.fillStyle = lit > 0 ? `rgba(255,255,255,${0.25 + lit * 0.55})` : `rgba(0,0,0,${-lit * 0.4})`; g.beginPath(); g.moveTo(x - r * 0.08, y - r * 0.08); g.arc(x, y, r * 0.97, a0, a1); g.closePath(); g.fill(); }
    g.strokeStyle = K.line; g.lineWidth = 2.5; efCirc(g, x, y, r);
    for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.fillStyle = K.spike; g.beginPath(); g.moveTo(x + Math.cos(a - 0.12) * r, y + Math.sin(a - 0.12) * r); g.lineTo(x + Math.cos(a) * r * 1.28, y + Math.sin(a) * r * 1.28); g.lineTo(x + Math.cos(a + 0.12) * r, y + Math.sin(a + 0.12) * r); g.fill(); g.strokeStyle = K.line; g.lineWidth = 1.2; g.stroke(); }
    g.fillStyle = K.hi; g.beginPath(); g.arc(x - r * 0.08, y - r * 0.08, r * 0.1, 0, TAU); g.fill(); };
  g.fillStyle = K.sh; g.beginPath(); g.roundRect(-118, -58, 252, 140, 18); g.fill();
  const wall = g.createLinearGradient(0, -70, 0, 70); wall.addColorStop(0, K.w0); wall.addColorStop(1, K.w1); g.fillStyle = wall; g.beginPath(); g.roundRect(-125, -68, 250, 136, 16); g.fill(); g.strokeStyle = K.line; g.lineWidth = 3; g.stroke();
  g.strokeStyle = K.line + '59'; g.lineWidth = 1.5; for (let y = -50; y < 60; y += 18) { g.beginPath(); g.moveTo(-115, y); g.lineTo(115, y); g.stroke(); }
  for (let x = -110; x <= 110; x += 22) for (const yy of [-68, 68]) { g.fillStyle = K.spike; g.beginPath(); g.moveTo(x - 7, yy); g.lineTo(x, yy + (yy < 0 ? -13 : 13)); g.lineTo(x + 7, yy); g.fill(); g.strokeStyle = K.line; g.lineWidth = 1.2; g.stroke(); }
  g.fillStyle = K.inner; g.beginPath(); g.roundRect(-70, -40, 140, 80, 10); g.fill(); g.strokeStyle = K.line; g.lineWidth = 2.5; g.stroke();
  tower(-125, -68, 30); tower(125, -68, 30); tower(-125, 68, 28); tower(125, 68, 28); tower(0, -6, 40);
  g.fillStyle = K.door; g.beginPath(); g.roundRect(-20, 64, 40, 14, 5); g.fill();
  g.restore();
}
// dibuja una baldosa del hielo (sombras primero y luego los bloques)
function dhTileDraw(T) {
  const g = T.g; T.dirty = false; g.setTransform(DH_K, 0, 0, DH_K, 0, 0); g.clearRect(0, 0, DH_TS, DH_TS); g.translate(-T.x, -T.y); g.lineJoin = 'round';
  const path = (pts, ox, oy) => { g.beginPath(); for (let k = 0; k < pts.length; k++) { const p = pts[k]; k ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy); } g.closePath(); };
  const I = DHV.ice; if (DH_FOTO) {   // con fotografía: sombra en dos pasadas, el hielo recortado de una vez y, encima, las grietas de los dañados
    const todos = (ox, oy) => { g.beginPath(); for (const id of T.ids) { const c = DH_C[id]; if (!c.alive) continue; const s = ox ? c.h : 0; c.poly.forEach((p, k) => k ? g.lineTo(p[0] + s * ox, p[1] + s * oy) : g.moveTo(p[0] + s * ox, p[1] + s * oy)); g.closePath(); } };
    g.fillStyle = 'rgba(4,10,24,.26)'; todos(0.5, 0.9); g.fill(); todos(0.9, 1.6); g.fill(); g.fillStyle = dhPatron(); todos(0, 0); g.fill();
    for (const id of T.ids) { const c = DH_C[id]; if (c.alive && c.st) dhGrietas(g, c); }
    return; }
  g.fillStyle = I.shadow; for (const id of T.ids) { const c = DH_C[id]; if (!c.alive) continue; path(c.poly, c.h * 0.55, c.h); g.fill(); }
  for (const id of T.ids) { const c = DH_C[id]; if (!c.alive) continue; const n = c.poly.length;
    for (let k = 0; k < n; k++) { const a = c.poly[k], b = c.poly[(k + 1) % n], ia = c.inner[k], ib = c.inner[(k + 1) % n]; g.fillStyle = c.bev[k]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(ib[0], ib[1]); g.lineTo(ia[0], ia[1]); g.closePath(); g.fill(); }
    g.fillStyle = c.top; path(c.inner, 0, 0); g.fill();
    if (c.gl) { g.fillStyle = I.glint; g.beginPath(); g.ellipse(c.x - c.rin * 0.25, c.y - c.rin * 0.32, c.rin * 0.42, c.rin * 0.13, -0.6, 0, TAU); g.fill(); }
    for (let q = 0; q < c.bub; q++) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(c.x + (srnd(c.seed, 10 + q) - 0.5) * c.rin, c.y + (srnd(c.seed, 20 + q) - 0.5) * c.rin, 1.2 + q * 0.4, 0, TAU); g.fill(); }
    if (c.sp) dhSpecialDraw(g, c);
    g.strokeStyle = I.hiL; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k < n; k++) if (c.lit[k] > 0.25) { const ia = c.inner[k], ib = c.inner[(k + 1) % n]; g.moveTo(ia[0], ia[1]); g.lineTo(ib[0], ib[1]); } g.stroke();
    g.strokeStyle = I.line; g.lineWidth = 1.2; path(c.poly, 0, 0); g.stroke();
    if (c.st) for (let q = 0; q < Math.min(4, c.st + (c.st === 3 ? 1 : 0)); q++) { const P2 = c.cr[q], L = P2.length;
      for (const [w, col, o] of [[2.6, I.crack, 0.8], [1.3, I.crackHi, 0]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let s = 0; s < L; s += 2) s ? g.lineTo(P2[s] + o, P2[s + 1] + o) : g.moveTo(P2[s] + o, P2[s + 1] + o); g.stroke(); } }
  }
}
// cómo se ven los bloques especiales dentro de la baldosa
function dhSpecialDraw(g, c) {
  const r = Math.max(6, c.rin * 0.62);
  if (c.sp === 1) {   // núcleo explosivo: cristal de color con grietas que salen de él
    const b = DHV.ice.bomb, gr = g.createRadialGradient(c.x - r * 0.25, c.y - r * 0.25, 1, c.x, c.y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, `rgb(${b})`); gr.addColorStop(1, `rgba(${b},.15)`);
    g.strokeStyle = `rgba(${b},.85)`; g.lineWidth = 1.6; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + srnd(c.seed, 40 + k) * 0.6, L = c.rin * (0.85 + srnd(c.seed, 50 + k) * 0.3); g.moveTo(c.x + Math.cos(a) * r * 0.6, c.y + Math.sin(a) * r * 0.6); g.lineTo(c.x + Math.cos(a + 0.2) * L * 0.7, c.y + Math.sin(a + 0.2) * L * 0.7); g.lineTo(c.x + Math.cos(a) * L, c.y + Math.sin(a) * L); } g.stroke();
    g.fillStyle = gr; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + 0.3, rr = r * (0.75 + 0.25 * srnd(c.seed, 60 + k)); k ? g.lineTo(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr) : g.moveTo(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(c.x - r * 0.25, c.y - r * 0.28, r * 0.16, 0, TAU); g.fill();
  } else {   // veta de oro: tres hilos dorados quebrados con pepitas
    for (let q = 0; q < 3; q++) { const a = srnd(c.seed, 70 + q) * TAU, L = c.rin * 0.9, pts = []; for (let k = -2; k <= 2; k++) pts.push([c.x + Math.cos(a) * L * k / 2 + Math.cos(a + 1.57) * (srnd(c.seed, 80 + q * 5 + k) - 0.5) * 7 + (q - 1) * 5, c.y + Math.sin(a) * L * k / 2 + Math.sin(a + 1.57) * (srnd(c.seed, 90 + q * 5 + k) - 0.5) * 7]);
      for (const [w, col] of [[4, 'rgba(120,70,0,.6)'], [2.6, '#f59e0b'], [1, '#fef3c7']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }
    for (let k = 0; k < 4; k++) { const x = c.x + (srnd(c.seed, 100 + k) - 0.5) * c.rin, y = c.y + (srnd(c.seed, 110 + k) - 0.5) * c.rin; g.fillStyle = '#b45309'; g.beginPath(); g.arc(x + 0.6, y + 0.8, 2.6, 0, TAU); g.fill(); g.fillStyle = '#fcd34d'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1.2, 1.2, 1.2); }
  }
}
function dhDirty(c) { for (const ti of c.tiles) if (!DH_TILES[ti].dirty) { DH_TILES[ti].dirty = true; DHX.tdirty++; } }

// ---------------------------------------------------------------- buscar trozos y chocar con el hielo
function dhChunkAt(x, y) {   // el trozo que hay en ese punto (el sitio más cercano), o null
  if (x < 0 || y < 0 || x >= DHW || y >= DHH) return null;
  const i0 = (x / DH_S) | 0, j0 = (y / DH_S) | 0; let best = null, bd = 1e9;
  for (let j = Math.max(0, j0 - 1); j <= Math.min(DH_GH - 1, j0 + 1); j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(DH_GW - 1, i0 + 1); i++) { const c = DH_C[j * DH_GW + i], d = (c.sx - x) ** 2 + (c.sy - y) ** 2; if (d < bd) { bd = d; best = c; } }
  return best;
}
function dhIceAt(x, y) { const c = dhChunkAt(x, y); return !!(c && c.alive); }
function dhSolid(x, y) { return x < 6 || y < 6 || x > DHW - 6 || y > DHH - 6 || (!DHS.done && dhInCastle(x, y) && ((x - DH_CASTLE.x) / 158) ** 2 + ((y - DH_CASTLE.y) / 102) ** 2 < 1) || dhIceAt(x, y); }
function dhFree(x, y, r) { if (dhSolid(x, y)) return false; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; if (dhSolid(x + Math.cos(a) * r, y + Math.sin(a) * r)) return false; } return true; }
function dhMove(o, dx, dy, r) {   // se mueve resbalando por el borde del hielo
  if (!dx && !dy) return; const st = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
  for (let s = 0; s < st; s++) { const nx = o.x + dx / st, ny = o.y + dy / st; if (dhFree(nx, o.y, r)) o.x = nx; if (dhFree(o.x, ny, r)) o.y = ny; }
}
function dhNearFree(x, y, r) {   // el sitio libre más cercano (si te teletransportas dentro del hielo)
  if (dhFree(x, y, r)) return [x, y];
  for (let d = 8; d < 400; d += 8) for (let k = 0; k < 16; k++) { const a = k * TAU / 16, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (dhFree(px, py, r)) return [px, py]; }
  return [DH_START.x, DH_START.y - 30];
}
function dhEach(x, y, r, fn) {   // los trozos vivos que toca un círculo
  const i0 = Math.max(0, Math.floor((x - r) / DH_S) - 1), i1 = Math.min(DH_GW - 1, Math.floor((x + r) / DH_S) + 1), j0 = Math.max(0, Math.floor((y - r) / DH_S) - 1), j1 = Math.min(DH_GH - 1, Math.floor((y + r) / DH_S) + 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = DH_C[j * DH_GW + i]; if (c.alive && (c.x - x) ** 2 + (c.y - y) ** 2 < (r + c.rin * 0.7) ** 2) fn(c); }
}
// el mejor trozo para romper: cerca y que no tarde demasiado (segundos de camino + segundos de golpes)
function dhBestIce(x, y, R, pw, spd, skip) {
  let best = null, bs = 1e18; const i0 = Math.max(0, Math.floor((x - R) / DH_S)), i1 = Math.min(DH_GW - 1, Math.floor((x + R) / DH_S)), j0 = Math.max(0, Math.floor((y - R) / DH_S)), j1 = Math.min(DH_GH - 1, Math.floor((y + R) / DH_S));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = DH_C[j * DH_GW + i]; if (!c.alive || (skip && skip(c))) continue; const sc = Math.hypot(c.x - x, c.y - y) / spd + c.hp / pw; if (sc < bs) { bs = sc; best = c; } }
  return best;
}
function dhNearIce(x, y, rmax, skip) {   // el trozo vivo más cercano (en anillos); null si no hay
  for (let r = 0; r <= rmax; r += DH_S) { let best = null, bd = 1e12; dhEach(x, y, r + DH_S, c => { if (skip && skip(c)) return; const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; } }); if (best) return best; }
  return null;
}

// ---------------------------------------------------------------- efectos propios (en coordenadas del mundo)
function dhP(x, y, vx, vy, life, r, r1, col, add, o) { if (DHX.parts.length > (dhFew() ? 260 : 800)) return; DHX.parts.push(Object.assign({ x, y, vx, vy, l: life, L: life, r, r1, c: col, add, drag: 1.5 }, o || {})); }
function dhText(x, y, s, col, size, life) { if (DHX.ola) return; if (DHX.texts.length > 40) DHX.texts.shift(); DHX.texts.push({ x, y, s, c: col || '#e0f2fe', z: size || 15, l: life || 1.1, L: life || 1.1 }); }
function dhRing(x, y, r0, r1, life, col, w) { if (DHX.rings.length < 120) DHX.rings.push({ x, y, r0, r1, l: life, L: life, c: col, w: w || 3 }); }
function dhSteam(x, y, n) { for (let i = 0; i < n; i++) dhP(x + rand(-14, 14), y + rand(-8, 8), rand(-18, 18), rand(-50, -20), rand(0.8, 1.5), rand(8, 14), rand(22, 34), 'steam', false, { drag: 1 }); }
function dhFire(x, y, n, spd, rgb, size) { for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(0.3, 1) * spd; dhP(x, y, Math.cos(a) * s, Math.sin(a) * s - 20, rand(0.3, 0.6), (size || 10) * rand(0.6, 1.2), (size || 10) * 0.3, rgb || '255,150,40', true, { drag: 3 }); } }
function dhChips(x, y, n, a, spd, col) {   // esquirlas pequeñas (rebotan en el suelo)
  for (let k = 0; k < n; k++) { if (DHX.shards.length > (dhFew() ? 160 : 520)) return; const b = a === undefined ? rand(0, TAU) : a + rand(-0.9, 0.9), s = rand(0.35, 1) * (spd || 160), sz = rand(2, 4.5);
    DHX.shards.push({ x, y, z: rand(2, 10), vx: Math.cos(b) * s, vy: Math.sin(b) * s, vz: rand(80, 220), rot: rand(0, 6), vr: rand(-14, 14), pts: [[-sz, -sz * 0.6], [sz, -sz * 0.3], [sz * 0.2, sz * 0.8]], col: col || DHV.ice.chips[Math.random() < 0.5 ? 0 : 1], hl: null, l: rand(0.5, 0.9), L: 0.9, b: 0 }); }
}
function dhSnd(kind, n) {
  const a = audio(); if (!a) return; const now = a.currentTime;
  try {
    if (kind === 'tink') { if (now - DHX.tinkT < 0.045) return; DHX.tinkT = now; const f = rand(1700, 2600) * (n || 1); tone(a, 'triangle', f, f * 0.72, 0.07, 0.016); noiseBurst(a, 0.04, 0.025, 'highpass', 4200); }
    else if (kind === 'break') {   // cristal que revienta: la nota sube con el combo
      if (now - DHX.sndT < 0.04) return; DHX.sndT = now; const sc = [0, 2, 4, 7, 9], c = Math.max(0, (DHX.combo || 1) - 1), f = 660 * Math.pow(2, (sc[c % 5] + 12 * Math.min(2, Math.floor(c / 5) % 3)) / 12);
      noiseBurst(a, 0.16, 0.055, 'highpass', 2600); noiseBurst(a, 0.09, 0.035, 'bandpass', 5200, 0.012); tone(a, 'triangle', f * 2, f * 1.6, 0.16, 0.03); tone(a, 'sine', f * 3, f * 3.02, 0.22, 0.014, 0.02); tone(a, 'sine', f, f * 0.98, 0.12, 0.02);
      if (n > 1) tone(a, 'triangle', 220, 90, 0.18, 0.045); }
    else if (kind === 'avalanche') { noiseBurst(a, 0.55, 0.08, 'lowpass', 900); noiseBurst(a, 0.4, 0.05, 'highpass', 3000, 0.05); tone(a, 'sine', 140, 50, 0.45, 0.06); for (let k = 0; k < 4; k++) tone(a, 'triangle', 1800 + k * 420, 1200, 0.12, 0.012, 0.04 + k * 0.05); }
    else if (kind === 'drop') { if (now - DHX.dropT < 0.06) return; DHX.dropT = now; const f = rand(900, 1300); tone(a, 'sine', f, f * 1.6, 0.06, 0.012); }
    else if (kind === 'buy') { tone(a, 'sine', 660, 990, 0.12, 0.05); tone(a, 'triangle', 990, 1320, 0.14, 0.03, 0.08); }
    else if (kind === 'hire') { [523, 659, 784].forEach((f, i) => tone(a, 'triangle', f, f, 0.18, 0.045, i * 0.07)); noiseBurst(a, 0.2, 0.04, 'highpass', 4000, 0.15); }
    else if (kind === 'secret') { [784, 988, 1175, 1568].forEach((f, i) => { tone(a, 'triangle', f, f, 0.22, 0.04, i * 0.08); tone(a, 'sine', f * 2, f * 2, 0.16, 0.012, i * 0.08 + 0.02); }); noiseBurst(a, 0.4, 0.04, 'highpass', 5000, 0.1); }
    else if (kind === 'free') { noiseBurst(a, 0.25, 0.08, 'highpass', 4500); tone(a, 'sine', 2600, 900, 0.25, 0.03); tone(a, 'triangle', 300, 520, 0.2, 0.04, 0.12); }
    else if (kind === 'boom') { noiseBurst(a, 0.35, 0.05, 'lowpass', 600); }
    else if (kind === 'beam') { tone(a, 'sawtooth', 140, 420, 0.5, 0.025, 0, 1400); noiseBurst(a, 0.6, 0.03, 'bandpass', 1200); }
    else if (kind === 'zap') { noiseBurst(a, 0.18, 0.06, 'highpass', 2000); tone(a, 'square', 1400, 200, 0.14, 0.02); }
    else if (kind === 'thud') { if (now - DHX.sndT < 0.06) return; DHX.sndT = now; tone(a, 'sine', 110, 45, 0.2, 0.06); noiseBurst(a, 0.12, 0.04, 'lowpass', 500); }
    else if (kind === 'pick') { if (now - DHX.tinkT < 0.05) return; DHX.tinkT = now; tone(a, 'square', 520, 300, 0.05, 0.015); noiseBurst(a, 0.05, 0.03, 'bandpass', 2400); }
    else if (kind === 'freeze') { noiseBurst(a, 0.4, 0.06, 'highpass', 3500); tone(a, 'sine', 1800, 600, 0.35, 0.03); }
    else if (kind === 'kaboom') { if (now - (DHX.kbT || 0) < 0.08) return; DHX.kbT = now; noiseBurst(a, 0.7, 0.13, 'lowpass', 700); noiseBurst(a, 0.35, 0.07, 'highpass', 2400, 0.02); tone(a, 'sine', 90, 32, 0.6, 0.11); tone(a, 'triangle', 180, 60, 0.3, 0.05); for (let k = 0; k < 5; k++) tone(a, 'triangle', 1500 + k * 380, 900, 0.1, 0.012, 0.06 + k * 0.04); }
    else if (kind === 'gold') { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => { tone(a, 'triangle', f, f, 0.14, 0.035, i * 0.045); tone(a, 'sine', f * 2, f * 2, 0.1, 0.01, i * 0.045 + 0.01); }); noiseBurst(a, 0.3, 0.03, 'highpass', 6000, 0.05); }
    else if (kind === 'travel') { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(a, 'triangle', f, f * 1.01, 0.5, 0.04, i * 0.09)); noiseBurst(a, 1.2, 0.04, 'highpass', 3000, 0.1); tone(a, 'sine', 60, 120, 1.2, 0.06); }
    else if (kind === 'crack') { noiseBurst(a, 0.12, 0.06, 'highpass', 2500); tone(a, 'triangle', 900, 400, 0.1, 0.03); }
  } catch (e) { }
}
DHX.dropT = 0;
const dhLib = n => /^Noche/.test(n) ? 'liberada' : 'liberado';
const dhAl = n => (/^Noche/.test(n) ? 'a la ' : 'al ') + n;   // «al Reino de Dulce», «a la Nocheósfera»
const dhCalla = () => !!DHX.wPop || !!(DHX.boss && DHX.boss.intro > 0);   // mientras se lee el título del reino o sale el jefe, los avisos esperan
function dhToast(t, sub, col, ic) { if (DHX.ola) return; DHX.toasts.push({ t, sub, ic, c: col || '#e0f2fe', l: 3.2, L: 3.2 }); if (DHX.toasts.length > (MOBILE ? 2 : 4)) DHX.toasts.shift(); }

function dhGrietas(g, c) {   // grietas talladas: surco oscuro que se afila hacia la punta, con su canto iluminado y ramas; cuanto más dañado, más y más anchas
  const I = DHV.ice; g.save(); g.beginPath(); c.poly.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip();
  if (c.st > 1) { g.fillStyle = `rgba(255,255,255,${c.st * 0.05})`; g.fill(); }
  const x0 = c.x + (srnd(c.seed, 40) - 0.5) * c.rin * 0.5, y0 = c.y + (srnd(c.seed, 41) - 0.5) * c.rin * 0.5, N = [0, 3, 5, 8][c.st], w0 = 0.45 + c.st * 0.42 + c.rank * 0.5, tramo = (P, w, w1) => {   // de P[0] a la punta, afilándose
    for (const [col, o] of [[I.crackHi, 0.9], [I.crack, 0]]) { const A = [], B = [], m = P.length; for (let s = 0; s < m; s++) { const a = P[Math.max(0, s - 1)], b = P[Math.min(m - 1, s + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w + (w1 - w) * s / (m - 1), nx = -(b[1] - a[1]) / L * h, ny = (b[0] - a[0]) / L * h; A.push([P[s][0] + nx + o, P[s][1] + ny + o]); B.unshift([P[s][0] - nx + o, P[s][1] - ny + o]); }
      g.fillStyle = col; g.beginPath(); A.concat(B).forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); } };
  for (let q = 0; q < N; q++) { let a = srnd(c.seed, 42) * TAU + (q % 3) * TAU / 3 + (q > 2 ? 0.7 + (q > 5 ? 0.6 : 0) : 0) + (srnd(c.seed, 50 + q) - 0.5) * 0.7, x = x0, y = y0; const P = [[x, y]], L = c.r * (q < 3 ? 1.15 : 0.55 + 0.4 * srnd(c.seed, 60 + q)) / 5;
    for (let s = 0; s < 5; s++) { a += (srnd(c.seed, 70 + q * 6 + s) - 0.5) * 1.1; x += Math.cos(a) * L; y += Math.sin(a) * L; P.push([x, y]); } tramo(P, w0 * (q < 3 ? 1 : 0.65), 0.2);
    if (c.st > 1 && q < 3) { const b = P[2 + q % 2], d = a + (srnd(c.seed, 110 + q) < 0.5 ? 0.9 : -0.9); tramo([b, [b[0] + Math.cos(d) * L * 0.8, b[1] + Math.sin(d) * L * 0.8], [b[0] + Math.cos(d + 0.35) * L * 1.7, b[1] + Math.sin(d + 0.35) * L * 1.7]], w0 * 0.55, 0.15); } }
  g.restore();
}
// ---------------------------------------------------------------- golpear y romper trozos
// gancho de damageEnemy (10-enemigos.js): el motor ya ha calculado el daño d con todos los extras de tu personaje
function dhIceDamage(e, d, crit) {
  if (e.dhBoss) return dhBossHit(d, crit);
  const c = DH_C[e.dhc]; if (!c || !c.alive || !DHX.on) return;
  dhChunkHit(c, dhBudget(d * dhK(P.c) * dhStr()), P.x, P.y, crit, false);
}
// los kits que golpean muchísimos trozos a la vez (orbes que atraviesan, áreas enormes) rinden como mucho ~2 veces lo normal de forma
// sostenida: hay una reserva de 20 s de daño normal que se gasta y se rellena sola; sin reserva, cada golpe hace el 10 %
function dhBudget(dm) { const E = 117 * dhStr(), cost = dm / E; if (DHX.bud > 0) { DHX.bud -= cost; return dm; } return dm * 0.1; }
// gancho de killEnemy: algo lo «mata» de golpe (ejecutar, tragar, chasquido…): cuenta como un golpe muy fuerte, no lo borra sin más
function dhIceKill(e) {
  if (e.dhBoss) return dhBossHit(250, false);
  const c = DH_C[e.dhc]; if (!c || !c.alive) return;
  dhChunkHit(c, 250 * dhK(P.c) * dhStr(), P.x, P.y, false, false);
}
function dhChunkHit(c, dm, sx, sy, crit, byH) {
  if (!c.alive || DHS.done) return;
  c.hp -= dm; DHX.hits.add(c); c.hitT = 0.16; c.hitA = Math.atan2(c.y - sy, c.x - sx);
  if (c.hp <= 0) { dhBreak(c, sx, sy, byH); return; }
  const st = dhStage(c); if (st !== c.st) { c.st = st; dhDirty(c); dhChips(c.x, c.y, dhFew() ? 2 : 5, c.hitA + Math.PI, 150); dhSnd('crack'); }
  if (!byH && !DHX.boomP) { dhChips(c.x - Math.cos(c.hitA) * c.rin * 0.6, c.y - Math.sin(c.hitA) * c.rin * 0.6, dhFew() ? 1 : 2, c.hitA + Math.PI, 120); dhSnd('tink', 1.2 - c.rank * 0.5);
    if (crit) dhSpark(c.x, c.y, 1.2);
    if (DHX.t - (DHX.hardT || -9) > 6 && dm < c.max * 0.02) { DHX.hardT = DHX.t; dhText(c.x, c.y - 30, DHV.hard + ': mejora tu Fuerza', '#fca5a5', 13, 1.8); } }
  if (dhIsFire(P.c) && !byH && !DHX.boomP && Math.random() < 0.35) { dhSteam(c.x, c.y, 1); }
}
function dhSpark(x, y, s) { DHX.parts.push({ x, y, vx: 0, vy: 0, l: 0.35, L: 0.35, r: 22 * (s || 1), r1: 4, c: 'star', add: true, drag: 0, rot: rand(0, 1) }); }
// el trozo revienta: pedazos que saltan y rebotan, destello, brillos, vaho, gotas que vuelan al marcador y sonido de cristal
function dhBreak(c, sx, sy, byH) {
  c.alive = false; c.hp = 0; DH_LEFT--; DHS.hits++; dhDirty(c); DHX.hits.delete(c); dhMiniCell(c);
  if (c.e) { c.e.dead = true; c.e._dhOff = 1; DHX.act.delete(c.id); c.e = null; }
  dhWetStain(DH_MEADOW.getContext('2d'), c);
  const few = dhFew() || DHX.brkF > 14, n = c.poly.length, ha = Math.atan2(c.y - sy, c.x - sx), pw = Math.min(1.6, 0.8 + c.rank);
  DHX.brkF++; const ola = DHX.ola; if (ola) DHX.brkF = Math.max(DHX.brkF, 15);
  // pedazos: el bloque se parte en triángulos desde el centro
  if (DHX.shards.length < (dhFew() ? 160 : 520)) for (let k = 0; k < n; k += few ? 2 : 1) { const a = c.poly[k], b = c.poly[(k + 1) % n], gx = (c.x + a[0] + b[0]) / 3, gy = (c.y + a[1] + b[1]) / 3, oa = Math.atan2(gy - c.y, gx - c.x);
    const sp = rand(90, 220) * pw, dir = oa * 0.65 + ha * 0.35 + (Math.abs(oa - ha) > Math.PI ? Math.PI * 0.35 : 0);
    DHX.shards.push({ x: gx, y: gy, ox: gx, oy: gy, z: c.h, vx: Math.cos(dir) * sp + Math.cos(ha) * 60, vy: Math.sin(dir) * sp + Math.sin(ha) * 60, vz: rand(140, 320) * pw, rot: 0, vr: rand(-9, 9), pts: [[c.x - gx, c.y - gy], [a[0] - gx, a[1] - gy], [b[0] - gx, b[1] - gy]], col: c.fcol[k], hl: c.lit[k] > 0.2, l: rand(0.85, 1.25), L: 1.25, b: 0 }); }
  dhChips(c.x, c.y, few ? 2 : 6, ha, 220 * pw);
  if (!ola) DHX.flashes.push({ c, t: 0, T: 0.13 });   // en la ola final la luz la pone el frente (dhOlaDraw)
  if (!few) { dhSpark(c.x + rand(-8, 8), c.y + rand(-8, 8), 1 + c.rank * 0.6); if (Math.random() < 0.5) dhP(c.x, c.y, rand(-15, 15), rand(-30, -10), rand(0.6, 1), 10, 26, 'mist', false, { drag: 1.2 }); }
  if (!ola && (!few || Math.random() < 0.3)) dhRing(c.x, c.y, c.r * 0.4, c.r * 1.5, 0.22, 'rgba(240,250,255,.9)', 2.5);
  // gotas: lo que valía el trozo (más con el combo y los pingüinos)
  const player = !byH; if (player) { DHX.combo = DHX.t - DHX.comboT < 1.5 ? DHX.combo + 1 : 1; DHX.comboT = DHX.t; if (DHX.combo > DHX.comboBest) DHX.comboBest = DHX.combo; if (DHX.combo > (DHS.best || 0)) DHS.best = DHX.combo; dhComboMile(); }
  const got = c.max * dhGotMul() * (player ? 1 + Math.min(1, DHX.combo / 100) : 1); DHS.gotas += got; DHS.total += got; DHX.acc += got; if (byH) DHX.hacc += got; if (ola) DHX.win.got += got;
  if (DHX.drops.length < 36 && (player || Math.random() < 0.3)) { const [qx, qy] = [c.x - cam.x, c.y - cam.y]; if (qx > -40 && qy > -40 && qx < VW + 40 && qy < VH + 40) DHX.drops.push({ x0: qx, y0: qy, t: 0, T: rand(0.55, 0.8), bx: rand(-60, 60), by: rand(-90, -30) }); }
  // la ulti se carga rompiendo hielo (no mientras dura la ulti)
  if (player && P && !ultLocked(P)) { P.ult = Math.min(1, P.ult + 0.7 / (ULT_KILLS * (1 + 0.35 * P.ults)) * P.ultMult); if (P.ult >= 1 && !P.ultReadyShown) { P.ultReadyShown = true; addText(P.x, P.y - 56, MOBILE ? '¡Ulti lista!' : '¡Ulti lista! Pulsa Q', P.c.color, 19, true, 1.6); sfx('ready'); } }
  game.shake = Math.min(7, (game.shake || 0) + (byH ? 0.3 : 0.9 + c.rank));
  if (DHX.brkF === 1) dhSnd('break', 1); else if (DHX.brkF === 6) dhSnd('break', 2); else if (DHX.brkF === 16) dhSnd('avalanche');
  if (dhIsFire(P.c) && player) dhSteam(c.x, c.y, few ? 1 : 2);
  // la grieta salta a los trozos de al lado (más finos que él se rompen en cadena)
  if (!DHX.chain) { DHX.chain = 1; dhEach(c.x, c.y, c.r * 1.1, n => { if (n !== c && n.alive) dhChunkHit(n, c.max * 0.18, c.x, c.y, false, true); }); DHX.chain = 0; }
  // bloques especiales
  if (ola) { if (c.sp === 2) dhGold(c); c.sp = 0; }
  else if (c.sp === 1) { DHX.booms.push({ x: c.x, y: c.y, t: 0.08, pw: c.max * 3.2, pl: player }); c.sp = 0; }
  else if (c.sp === 2) { c.sp = 0; dhGold(c); }
  // ¿había algo debajo?
  for (let k = 0; k < DH_SEC.length; k++) if (DH_SEC[k].c === c.id && !dhFound(k)) dhReveal(k);
}
// veta de oro: un chorro de gotas (lo que valen 12 trozos como este)
function dhGold(c) {
  const n = Math.max(300 * DHV.K, c.max * dhGotMul() * 12); DHS.golds = (DHS.golds || 0) + 1; dhGive(n, c.x, c.y, 26); if (DHX.ola) return; dhText(c.x, c.y - 70, '¡Veta de oro!', '#fde047', 20, 1.6); dhSnd('gold');
  dhRing(c.x, c.y, 8, 90, 0.5, '#fde047', 4); for (let k = 0; k < (dhFew() ? 6 : 18); k++) { const a = rand(-Math.PI, 0), sp = rand(120, 300); dhP(c.x, c.y, Math.cos(a) * sp * 0.6, Math.sin(a) * sp, rand(0.5, 0.9), rand(4, 7), 1.5, Math.random() < 0.5 ? '253,224,71' : '255,255,255', true, { drag: 1.6 }); }
  for (let k = 0; k < (dhFew() ? 2 : 6); k++) dhSpark(c.x + rand(-24, 24), c.y + rand(-24, 24), rand(0.7, 1.2));
  dhChips(c.x, c.y, dhFew() ? 4 : 12, undefined, 200, '#fbbf24'); game.shake = Math.max(game.shake || 0, 4);
}
// núcleo explosivo: revienta todo lo de alrededor y puede encadenar otros núcleos
function dhBoomGo(B) {
  const R = 105, few = dhFew(), b = DHV.ice.bomb; DHS.booms = (DHS.booms || 0) + 1;
  DHX.boomP = 1; const hit = [];
  dhEach(B.x, B.y, R, n => hit.push(n));
  for (const n of hit) if (n.alive) { const d = Math.hypot(n.x - B.x, n.y - B.y); asP(me, () => dhChunkHit(n, B.pw * (1 - 0.45 * d / R), B.x, B.y, false, !B.pl)); }
  DHX.boomP = 0;
  dhP(B.x, B.y, 0, 0, 0.32, R * 1.7, R * 0.5, b, true, { drag: 0 }); dhP(B.x, B.y, 0, 0, 0.18, R * 1.1, R * 0.3, '255,255,255', true, { drag: 0 });
  dhRing(B.x, B.y, 12, R * 1.35, 0.45, '#ffffff', 6); dhRing(B.x, B.y, 8, R * 1.05, 0.6, `rgb(${b})`, 5); dhRing(B.x, B.y, 20, R * 1.6, 0.8, 'rgba(0,0,0,.35)', 10);
  dhFire(B.x, B.y, few ? 8 : 26, 260, b, 14); for (let k = 0; k < (few ? 3 : 9); k++) dhSpark(B.x + rand(-R, R) * 0.7, B.y + rand(-R, R) * 0.7, rand(0.7, 1.3));
  for (let k = 0; k < (few ? 4 : 12); k++) { const a = rand(0, TAU), sp = rand(40, 120); dhP(B.x + Math.cos(a) * 30, B.y + Math.sin(a) * 30, Math.cos(a) * sp, Math.sin(a) * sp, rand(0.8, 1.4), 14, 40, 'dust', false, { drag: 1.5 }); }
  dhChips(B.x, B.y, few ? 8 : 24, undefined, 340);
  { const g = DH_MEADOW.getContext('2d'), gr = g.createRadialGradient(B.x, B.y, 4, B.x, B.y, R * 0.9); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(0.6, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(B.x, B.y, R * 0.9, 0, TAU); g.fill(); }
  dhText(B.x, B.y - 40, '¡BUM!', `rgb(${b})`, 30, 1.1); game.shake = Math.max(game.shake || 0, 10); if (!DHX.boomF) { DHX.boomF = 1; game.flash = Math.max(game.flash || 0, 0.12); } dhSnd('kaboom');
}
const DH_CMB = [[10, '¡Bien!', '#e0f2fe'], [25, '¡Rompehielos!', '#7dd3fc'], [50, '¡Glaciar destrozado!', '#a78bfa'], [100, '¡AVALANCHA!', '#f472b6'], [200, '¡DESHIELO TOTAL!', '#fde047'], [400, '¡IMPARABLE!', '#fb923c']];
const DH_CMB_R = { 1: { 25: '¡Rompecaramelos!', 50: '¡Azúcar hecho añicos!', 200: '¡DULCE TOTAL!' }, 2: { 25: '¡Rompepiedras!', 50: '¡Obsidiana destrozada!', 100: '¡ERUPCIÓN!', 200: '¡FUEGO TOTAL!' }, 3: { 25: '¡Rompesombras!', 50: '¡Sombra destrozada!', 100: '¡TINIEBLAS!', 200: '¡NOCHE TOTAL!' } };
const dhCmbNom = m => (DH_CMB_R[DHX.bw] || {})[m[0]] || m[1], dhCmbCol = c => DHX.bw === 2 || DHX.bw === 3 ? { '#7dd3fc': '#fde68a', '#a78bfa': '#ffd9a8' }[c] || c : c;   // cada reino llama a los combos por lo que rompes, y sobre roca oscura los colores son cálidos
function dhComboMile() {
  const m = DH_CMB.find(q => q[0] === DHX.combo); if (!m) return;
  DHX.cmbPop = { s: dhCmbNom(m), c: dhCmbCol(m[2]), t: 0, n: m[0] }; game.shake = Math.max(game.shake || 0, 5); dhSnd('secret');
  if (P) { dhRing(P.x, P.y, 20, 120, 0.5, m[2], 4); for (let k = 0; k < 10; k++) dhSpark(P.x + rand(-60, 60), P.y + rand(-60, 60), 0.8); }
}

// ---------------------------------------------------------------- los trozos cercanos son «enemigos» para el motor
function dhProxy(c) {
  const e = { type: 'hielo', t: DH_ET, x: c.x, y: c.y, r: c.r, hp: 1e9, maxHp: 1e9, speed: 0, dmg: 0, dmgScale: 0, flash: 0, slow: 0, stun: 0, dot: null, dead: false, wob: 0,
    shootT: 99, strafe: 1, auraT: 0, touchT: 0, lungeT: 99, lunge: 0, seed: 0, dhc: c.id, id: ++enemyIdSeq, xp: 0, coin: 0 };
  c.e = e; enemies.push(e); DHX.act.add(c.id);
}
function dhSync() {
  const m = 150, x0 = cam.x - m, y0 = cam.y - m, x1 = cam.x + VW + m, y1 = cam.y + VH + m;
  for (const id of DHX.act) { const c = DH_C[id]; if (!c.alive || c.x < x0 || c.x > x1 || c.y < y0 || c.y > y1) { if (c.e) { c.e.dead = true; c.e._dhOff = 1; c.e = null; } DHX.act.delete(id); } }
  const i0 = Math.max(0, Math.floor(x0 / DH_S)), i1 = Math.min(DH_GW - 1, Math.floor(x1 / DH_S)), j0 = Math.max(0, Math.floor(y0 / DH_S)), j1 = Math.min(DH_GH - 1, Math.floor(y1 / DH_S));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = DH_C[j * DH_GW + i]; if (c.alive && !c.e) dhProxy(c); }
}
function dhProxyTick() {   // quietos en su sitio y sin estados; si el motor los ha quitado (tragados, absorbidos…), cuenta como golpe
  for (const id of DHX.act) { const c = DH_C[id], e = c.e; if (!e) continue;
    if (e.dead && !e._dhOff) { c.e = null; DHX.act.delete(id); if (me) asP(me, () => dhChunkHit(c, 250 * dhK(me.c) * dhStr(), me.x, me.y, false, false)); continue; }
    e.x = c.x; e.y = c.y; e.stun = 0; e.slow = 0; e.dot = null; e.frozen = 0; e.charm = 0; e._fz = null; e.hp = 1e9; e.flash = 0; }
  const B = DHX.boss, E = DHX.bossE; if (E) { if (B && B.hp > 0 && B.intro <= 0) { if (E.dead || !enemies.includes(E)) { E.dead = false; E._dhOff = 0; if (!enemies.includes(E)) enemies.push(E); } E.x = B.x; E.y = B.y - 30; E.stun = 0; E.slow = 0; E.dot = null; E.hp = 1e9; } else if (!E.dead) { E.dead = true; E._dhOff = 1; } }
}

// ---------------------------------------------------------------- tu personaje dentro del motor
// antes de mover al jugador (11-bucle.js): congelado no hace nada
function dhPrePlayer(Q, dt) {
  Q._dhox = Q.x; Q._dhoy = Q.y;
  DHX.libre = Math.max(0, (DHX.libre || 0) - dt); if (DHX.frz > 0) { DHX.libre = 1.4; DHX.frz -= dt; mouse.down = false; if (DHX.frz <= 0) { dhIceBreakFx(Q.x, Q.y); dhText(Q.x, Q.y - 40, '¡Libre!', '#e0f2fe', 15); } updateCam(dt); return true; }
  return false;
}
// después: el hielo es sólido (los que vuelan o van bajo tierra pasan por encima y salen fuera al aterrizar)
function dhPostPlayer(Q) {
  if (Q.flight || Q.burrow || Q.copter > 0 || Q.sgFly > 0 || Q.jump) return;
  const r = Math.min(Q.r, 18); if (dhFree(Q.x, Q.y, r)) return;
  const ox = Q._dhox, oy = Q._dhoy;
  const dx = Q.x - ox, dy = Q.y - oy, L = Math.hypot(dx, dy), libre = dhFree(ox, oy, r);
  if (libre && L > 0.05 && L < 30) {   // borde inclinado: resbala por él hacia el lado que más avanza (de frente, se para)
    const a = Math.atan2(dy, dx), s0 = Q._dhl || 1; for (const k of [0.25, 0.5, 0.75, 1]) for (const s of [s0, -s0]) { const c = L * Math.cos(k), x = ox + Math.cos(a + k * s) * c, y = oy + Math.sin(a + k * s) * c; if (dhFree(x, y, r)) { Q.x = x; Q.y = y; Q._dhl = s; if (Q.dash) Q.dash = null; return; } }
  }
  if (dhFree(Q.x, oy, r)) Q.y = oy; else if (dhFree(ox, Q.y, r)) Q.x = ox; else if (dhFree(ox, oy, r)) { Q.x = ox; Q.y = oy; } else { const [fx, fy] = dhNearFree(Q.x, Q.y, r); Q.x = fx; Q.y = fy; }
  if (Q.dash) Q.dash = null;
}

// ---------------------------------------------------------------- ayudantes en el mapa
// cada ataque reparte «frac» segundos de lo que rompe el ayudante entre los trozos que toca
function dhHelperHit(h, x, y, r, frac, a, half) {
  const pw = h.fr ? dhFriendPow() : dhHelpPow(h.i), list = [];
  dhEach(x, y, r, c => { if (half && Math.abs(dhAng(Math.atan2(c.y - y, c.x - x) - a)) > half) return; list.push(c); });
  const nExp = Math.max(1, Math.PI * r * r * (half ? half / Math.PI : 1) / 1500), dm = pw * frac / nExp;
  for (const c of list) dhChunkHit(c, dm, h.x, h.y, false, true);
  if (list.length) { h.gacc = (h.gacc || 0) + 1; }
  const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0 && Math.hypot(B.x - x, B.y - 30 - y) < r + 46) { B.hp -= pw * frac * 0.8; B.fl = 0.1; DHS.bossHp = Math.max(0, B.hp); if (B.hp <= 0) dhBossWin(); }
  return list.length;
}
function dhAng(d) { while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
function dhHelpDef(h) { return h.fr ? DH_FRIEND[h.fr] : DH_HELP[h.i]; }
function dhSyncHelpers(init) {
  const pl = me, add = (o) => { let x = pl.x, y = pl.y; for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + DHX.hs.length, px = pl.x + Math.cos(a) * 46, py = pl.y + Math.sin(a) * 46; if (dhFree(px, py, 14)) { x = px; y = py; break; } }
    DHX.hs.push(Object.assign({ x, y, a: -Math.PI / 2, tx: x, ty: y - 80, look: 0, cd: rand(0.2, 1), act: 0, ice: 0, cube: 0, walk: 0, pop: init ? 0 : 1, tick: 0, hasT: 0, tg: null }, o)); };
  for (let i = 0; i < DH_HELP.length; i++) if (dhLv(i) > 0 && !DHX.hs.some(h => h.i === i)) add({ i });
  DH_SEC.forEach((s, k) => { if (s.type === 'hero' && dhFound(k) && !DHX.hs.some(h => h.fr === s.id)) add({ fr: s.id, i: -1 }); });
}
function dhFindIce(h) {
  const B = DHX.boss; if (B && B.intro <= 0 && B.hp > 0) { h.tx = B.x + rand(-30, 30); h.ty = B.y - 20; h.tg = null; h.hasT = 1; return; }
  const others = DHX.hs.filter(q => q !== h && q.hasT && q.tg);
  const pw = Math.max(1, h.fr ? dhFriendPow() : dhHelpPow(h.i)), sk = q => others.some(o => Math.hypot(o.tg.x - q.x, o.tg.y - q.y) < 110);
  const c = dhBestIce(h.x, h.y, 700, pw, 95, sk) || dhBestIce(h.x, h.y, 700, pw, 95) || dhNearIce(h.x, h.y, 2600);
  if (c) { h.tg = c; h.tx = c.x; h.ty = c.y; h.hasT = 1; } else { h.tg = null; h.hasT = 0; }
}
function dhHelperTick(h, dt) {
  const H = dhHelpDef(h), fx = H.fx, few = dhFew(); h.pop = Math.max(0, h.pop - dt * 2);
  if (h.ice > 0) { h.ice -= dt; if (h.ice <= 0) { h.cube = 0; dhIceBreakFx(h.x, h.y); } return; }
  if (DHS.done) {   // todo derretido: pasean por la pradera y celebran
    h.look -= dt; if (h.look <= 0) { h.look = rand(2, 4); h.tx = clamp(h.x + rand(-160, 160), 40, DHW - 40); h.ty = clamp(h.y + rand(-120, 120), 40, DHH - 40); if (Math.random() < 0.4) dhText(h.x, h.y - 34, ['¡Bien!', '♪', '¡Primavera!', '¡Hecho!'][Math.random() * 4 | 0], '#fde68a', 14, 1.2); }
    const ex = h.tx - h.x, ey = h.ty - h.y, ed = Math.hypot(ex, ey); h.walk = 0; if (ed > 8) { const ox = h.x, oy = h.y; dhMove(h, ex / ed * 50 * dt, ey / ed * 50 * dt, 14); h.walk = 1; h.a = Math.atan2(ey, ex); if (Math.hypot(h.x - ox, h.y - oy) < 0.1) h.look = 0; } h.act = 0; return; }
  h.look -= dt; if (h.look <= 0 || (h.hasT && h.tg && !h.tg.alive)) { h.look = 1.2; dhFindIce(h); }
  if (!h.hasT) { h.walk = 0; return; }
  const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy), want = fx === 'spin' || fx === 'drill' ? 22 : fx === 'cone' || fx === 'pick' || fx === 'smash' || fx === 'slash' ? 46 : fx === 'beam' || fx === 'atomic' ? 210 : fx === 'stretch' ? 150 : 140;
  h.walk = 0; if (d > want && !(h.act > 0 && fx !== 'spin' && fx !== 'drill')) { const sp = (fx === 'spin' && h.act > 0 ? 160 : 95) * dt, ox = h.x, oy = h.y; dhMove(h, dx / d * sp, dy / d * sp, 13); h.walk = Math.hypot(h.x - ox, h.y - oy) > 0.2 ? 1 : 0;
    // atascado contra hielo que corta el paso: rompe primero ese
    if (!h.walk && d > want + 60) { h.blk = (h.blk || 0) + dt; if (h.blk > 0.6) { h.blk = 0; const c = dhNearIce(h.x, h.y, 160, q => ((q.x - h.x) * dx + (q.y - h.y) * dy) < 0) || dhNearIce(h.x, h.y, 160); if (c) { h.tg = c; h.tx = c.x; h.ty = c.y; h.look = 2.5; } } } else h.blk = 0; }
  const ta = Math.atan2(dy, dx); h.a += dhAng(ta - h.a) * Math.min(1, dt * 7);
  const hx = h.x + Math.cos(h.a) * 22, hy = h.y + Math.sin(h.a) * 22, tx = h.tx, ty = h.ty, inR = d < want + 110;
  h.cd -= dt; if (h.act > 0) h.act -= dt;
  if (fx === 'cone' && inR) { for (let k = 0; k < (few ? 1 : 2); k++) { const a = h.a + rand(-0.32, 0.32), sp = rand(240, 330); dhP(hx, hy, Math.cos(a) * sp, Math.sin(a) * sp, Math.min(0.32, 90 / sp), rand(6, 9), rand(18, 26), Math.random() < 0.3 ? '255,240,170' : '255,140,40', true, { drag: 0.6 }); }
    h.tick -= dt; if (h.tick <= 0) { h.tick = 0.25; dhHelperHit(h, h.x, h.y, 90, 0.25, h.a, 0.45); } if (Math.random() < dt * 4) dhSteam(tx, ty, 1); }
  if (fx === 'spin' && h.act > 0) { h.tick -= dt; if (h.tick <= 0) { h.tick = 0.2; dhHelperHit(h, h.x + Math.cos(h.a) * 14, h.y + Math.sin(h.a) * 14, 46, 0.4); } }
  if (fx === 'drill' && inR) { h.tick -= dt; h.act = 0.3; if (h.tick <= 0) { h.tick = 0.15; const n = dhHelperHit(h, hx + Math.cos(h.a) * 8, hy + Math.sin(h.a) * 8, 30, 0.15); if (n && !few) { for (let k = 0; k < 3; k++) { const a = h.a + Math.PI + rand(-0.9, 0.9), sp = rand(120, 260); dhP(hx + Math.cos(h.a) * 14, hy + Math.sin(h.a) * 14, Math.cos(a) * sp, Math.sin(a) * sp, 0.25, 3, 1, Math.random() < 0.5 ? '134,239,172' : '255,255,255', true, { drag: 2 }); } dhSnd('pick'); } } }
  if (h.cd > 0 || !inR) return;
  if (fx === 'pick') { h.cd = 0.55; h.act = 0.22; later(0.1, () => { const n = dhHelperHit(h, hx, hy, 34, 0.55); if (n) { for (let k = 0; k < (few ? 2 : 6); k++) { const a = rand(0, TAU), s = rand(60, 180); DHX.shards.push({ x: hx, y: hy, z: 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: rand(90, 200), rot: 0, vr: 0, pts: [[-2.5, -2.5], [2.5, -2.5], [2.5, 2.5], [-2.5, 2.5]], col: k % 2 ? '#e0f2fe' : '#7dd3fc', hl: false, l: 0.7, L: 0.9, b: 0 }); } dhSnd('pick'); } }); }
  else if (fx === 'bolt') { h.cd = 1.2; h.act = 0.3; const x = tx + rand(-14, 14), y = ty + rand(-14, 14); DHX.bolts.push({ x, y, t: 0, T: 0.32, seed: Math.random() * 1e5 | 0 }); dhHelperHit(h, x, y, 48, 1.2); dhRing(x, y, 8, 70, 0.3, '#bfdbfe', 3); dhP(x, y, 0, 0, 0.2, 20, 70, '191,219,254', true, { drag: 0 }); game.shake = Math.max(game.shake || 0, 2); dhSnd('zap'); }
  else if (fx === 'smash') { h.cd = 0.9; h.act = 0.25; later(0.12, () => { dhHelperHit(h, hx + Math.cos(h.a) * 10, hy + Math.sin(h.a) * 10, 52, 0.9); dhRing(hx, hy, 6, 64, 0.35, '#86efac', 4); dhRing(hx, hy, 4, 40, 0.25, '#ffffff', 2); for (let k = 0; k < (few ? 2 : 6); k++) dhP(hx + rand(-16, 16), hy + rand(-16, 16), rand(-50, 50), rand(-50, 50), rand(0.5, 0.9), 8, 22, 'dust', false, { drag: 2 }); game.shake = Math.max(game.shake || 0, 3); dhSnd('thud'); }); }
  else if (fx === 'spin') { h.cd = 2.8; h.act = 1.4; h.tick = 0; }
  else if (fx === 'slash') { h.cd = 0.6; h.act = 0.2; DHX.shots.push({ kind: 'slash', h, x: h.x, y: h.y, a: h.a, t: 0, T: 0.22, dir: (h.sw = -(h.sw || 1)) }); dhHelperHit(h, h.x, h.y, 64, 0.6, h.a, 0.9); dhSnd('tink', 0.8); }
  else if (fx === 'stretch') { h.cd = 1; h.act = 0.45; DHX.shots.push({ kind: 'arm', h, x1: tx, y1: ty, t: 0, T: 0.45 }); later(0.2, () => { dhHelperHit(h, tx, ty, 42, 1); dhRing(tx, ty, 6, 50, 0.3, '#fcd34d', 3); dhSnd('thud'); }); }
  else if (fx === 'beam') { h.cd = 3.6; h.act = 1.9; DHX.beams.push({ h, t: 0, T: 1.9, ch: 0.6, kind: 'flash', tick: 0, L: 320, w: 22 }); }
  else if (fx === 'atomic') { h.cd = 4.6; h.act = 2.3; DHX.beams.push({ h, t: 0, T: 2.3, ch: 0.8, kind: 'atomic', tick: 0, L: 400, w: 30 }); }
  else if (fx !== 'cone' && fx !== 'drill') h.cd = 1;
}
function dhIceBreakFx(x, y) { dhChips(x, y, dhFew() ? 6 : 14, undefined, 200); dhRing(x, y, 10, 50, 0.35, '#e0f2fe', 3); dhSnd('crack'); }

// ---------------------------------------------------------------- secretos bajo el hielo
const DH_SECN = { mob: 'Mobs congelados', chest: 'Cofres', peng: 'Pingüinos de Gunter', gem: 'Gemas', hero: 'Héroes congelados', page: 'Páginas del diario' };
function dhSetFound(k) { const s = DHS.sec.padEnd(DH_SEC.length, '0').split(''); s[k] = '1'; DHS.sec = s.join(''); }
function dhFakeMob(ty, x, y) { const t = ETYPES[ty] || ETYPES.zombi; return { type: ty, t, x, y, r: t.r, hp: 1, maxHp: 1, flash: 0, slow: 0, stun: 0, dot: null, dead: false, wob: Math.random() * 6, seed: Math.random() * 3, shootT: 9, strafe: 1, auraT: 0, touchT: 0, lungeT: 9, lunge: 0, ang: 0 }; }
function dhReward(c, k) { return Math.max(400 * DHV.K, c.max * k, DHX.rate * 40); }
function dhGive(n, x, y, many) {   // gotas de regalo con fuente de gotas que vuelan al marcador
  DHS.gotas += n; DHS.total += n;   // los regalos no cuentan para el ritmo (si no, cada cofre multiplicaría al siguiente)
  if (DHX.ola) { DHX.win.got += n; return; }   // lo que suelta la ola se cuenta al final, en la tarjeta
  dhText(x, y - 46, `+${dhFmt(n)} gotas`, '#7dd3fc', 18, 1.6);
  const qx = x - cam.x, qy = y - cam.y; for (let k = 0; k < (many || 12); k++) if (DHX.drops.length < 60) DHX.drops.push({ x0: qx + rand(-10, 10), y0: qy + rand(-10, 10), t: -k * 0.04, T: rand(0.6, 0.95), bx: rand(-110, 110), by: rand(-160, -60) });
}
function dhReveal(k) {
  const s = DH_SEC[k], c = DH_C[s.c]; dhSetFound(k); if (DHX.ola) DHX.win.sec++; else { dhSnd('secret'); game.shake = Math.max(game.shake || 0, 4); }
  dhRing(s.x, s.y, 10, 90, 0.6, '#fef9c3', 4); dhRing(s.x, s.y, 6, 60, 0.45, '#ffffff', 2); for (let q = 0; q < (dhFew() ? 3 : 8); q++) dhSpark(s.x + rand(-26, 26), s.y + rand(-26, 26), rand(0.6, 1.1));
  DHX.revs.push({ k, s, t: 0 });
  const left = DH_SEC.filter((q, i) => q.type === s.type && !dhFound(i)).length, tot = DH_SEC.filter(q => q.type === s.type).length, got = tot - left;
  if (s.type === 'mob') { const e = dhFakeMob(s.ty, s.x, s.y); DHX.mobs.push({ e, t: 0, a: s.a, sp: rand(150, 200) }); dhGive(dhReward(c, 25), s.x, s.y, 10); dhToast(`¡${(ETYPES[s.ty] || {}).name || 'Mob'} a la fuga!`, `Dormía dentro del bloque · ${DH_SECN.mob} ${got}/${tot}`, '#fca5a5'); }
  else if (s.type === 'chest') { dhGive(dhReward(c, 60), s.x, s.y, 22); dhToast('¡Cofre del tesoro!', `Lleno de gotas · ${DH_SECN.chest} ${got}/${tot}`, '#fde68a'); }
  else if (s.type === 'peng') { DHX.peng.push({ x: s.x, y: s.y, a: 0, hop: Math.random() * 6, k }); const n = dhSecN('peng');
    dhToast(n >= 8 ? '¡Los 8 pingüinos de Gunter!' : `¡Un pingüino de Gunter! (${n}/8)`, n >= 8 ? 'Gotas +130 % · ¡WENK!' : `Te sigue · gotas +${n * 10} %`, '#e9d5ff'); dhText(s.x, s.y - 30, '¡Wenk!', '#ffffff', 16, 1.2); }
  else if (s.type === 'gem') { const G = DH_GEMS[s.g]; dhToast(`¡${G[2]}!`, `Fuerza ×1,25 para siempre · ${DH_SECN.gem} ${got}/${tot}`, G[0]); }
  else if (s.type === 'hero') { const h = charById(s.id); dhToast(`¡Has liberado a ${h.name}!`, `Rompe hielo contigo gratis · ${DH_FRIEND[s.id].how}`, '#4ade80'); dhText(s.x, s.y - 40, '¡Gracias!', '#bbf7d0', 17, 1.4); later(0.5, () => dhSyncHelpers(false)); dhSnd('hire'); }
  else if (s.type === 'page') { dhToast(`Página ${s.p + 1}/6`, DHV.diary, '#e2e8f0'); DHX.pageQ = s.p; }
  dhShopUpdate();
}
// el secreto dentro del hielo (se ve borroso) o ya fuera
function dhSecIcon(s, x, y, t, al) {
  const c = ctx; c.save(); c.globalAlpha = al; c.translate(x, y);
  const bo = artGet('fx-botin'), KB = bo && (bo.naturalHeight || bo.height);
  if (s.type === 'chest' && bo) { c.rotate(s.a * 0.2 - 0.3); c.drawImage(bo, 5 * KB, 0, KB, KB, -23, -23, 46, 46); }
  else if (s.type === 'gem') { const G = gemaHoja([2, 1, 3, 4, 5][s.g]); c.rotate(t * 0.6); if (G) c.drawImage(G, -15, -15, 30, 30); }
  else if (s.type === 'page') { c.rotate(s.a * 0.3); dhIcon(c, 'pagina', 0, 0, 40); }
  else if (s.type === 'chest') { c.rotate(s.a * 0.2 - 0.3); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-13, -7, 30, 20);
    c.fillStyle = '#7c4a1e'; c.beginPath(); c.roundRect(-15, -10, 30, 20, 3); c.fill(); c.fillStyle = '#9a5b25'; c.fillRect(-15, -10, 30, 7); c.strokeStyle = '#3b2210'; c.lineWidth = 1.5; c.strokeRect(-15, -10, 30, 20);
    c.fillStyle = '#facc15'; for (const xx of [-10, 7]) c.fillRect(xx, -10, 3, 20); c.fillRect(-3, -3, 6, 6); c.strokeStyle = '#854d0e'; c.lineWidth = 1; c.strokeRect(-3, -3, 6, 6); }
  else if (s.type === 'gem') { const G = DH_GEMS[s.g], r = 10; c.rotate(t * 0.6);
    c.fillStyle = G[0]; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; k ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(-2.1) * r, Math.sin(-2.1) * r); c.lineTo(Math.cos(-1.05) * r, Math.sin(-1.05) * r); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(1.05) * r, Math.sin(1.05) * r); c.lineTo(Math.cos(2.1) * r, Math.sin(2.1) * r); c.closePath(); c.fill(); }
  else if (s.type === 'page') { c.rotate(s.a * 0.3); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-9, -11, 21, 26); c.fillStyle = '#f5e6c8'; c.fillRect(-11, -13, 21, 26); c.strokeStyle = '#a16207'; c.lineWidth = 1; c.strokeRect(-11, -13, 21, 26);
    c.strokeStyle = 'rgba(30,58,138,.55)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-8, -8 + k * 4.5); c.lineTo(7 - (k === 4 ? 6 : 0), -8 + k * 4.5); c.stroke(); } }
  c.restore();
}
function dhSecFrozenDraw(cx, cy, t) {   // lo que se intuye bajo el hielo, con un destello de vez en cuando
  const few = dhFew();
  for (let k = 0; k < DH_SEC.length; k++) { const s = DH_SEC[k]; if (dhFound(k)) continue; const c = DH_C[s.c]; if (!c.alive) continue;
    const x = s.x - cx, y = s.y - cy; if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) continue;
    const near = me ? clamp(1 - (Math.hypot(me.x - s.x, me.y - s.y) - 60) / 220, 0, 1) : 0, al = (0.2 + 0.35 * (1 - c.rank * 0.6)) * (0.75 + near * 0.6);
    if (s.type === 'mob') { const e = s._e || (s._e = dhFakeMob(s.ty, s.x, s.y)); e.x = s.x; e.y = s.y; e.ang = s.a; ctx.save(); ctx.globalAlpha = al; drawEnemyRaw(e, cx, cy); ctx.restore(); }
    else if (s.type === 'peng' || s.type === 'hero') { ctx.save(); ctx.globalAlpha = al; drawAvatar(charById(s.type === 'peng' ? 'gunter' : s.id), x, y, s.a, { t: 0, scale: s.type === 'peng' ? 0.62 : 0.85, noShadow: true }); ctx.restore(); }
    else dhSecIcon(s, x, y, 0, al);
    // capa de hielo encima (para que parezca que está dentro)
    ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = c.top; ctx.beginPath(); ctx.arc(x, y, 17, 0, TAU); ctx.fill(); ctx.restore();
    if (near > 0 && !few) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = near * (0.25 + 0.15 * Math.sin(t * 5 + k)); ctx.drawImage(dhGlow('254,249,195'), x - 34, y - 34, 68, 68); ctx.restore(); }
    const gl = (t * 0.45 + k * 0.37) % 1; if (gl < 0.12) { const f = gl / 0.12, sz = 26 * Math.sin(f * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9; ctx.translate(x + 8, y - 8); ctx.rotate(f * 1.5); ctx.drawImage(dhStar(), -sz / 2, -sz / 2, sz, sz); ctx.restore(); }
  }
  // los cofres ya abiertos se quedan en el suelo
  for (let k = 0; k < DH_SEC.length; k++) { const s = DH_SEC[k]; if (s.type !== 'chest' || !dhFound(k) || DHX.revs.some(r => r.k === k)) continue; const x = s.x - cx, y = s.y - cy; if (x < -30 || y < -30 || x > VW + 30 || y > VH + 30) continue; dhChestOpen(x, y, s, 1); }
}
function dhChestOpen(x, y, s, f) {   // cofre abierto: la tapa levantada y oro dentro
  const c = ctx; c.save(); c.translate(x, y); c.rotate(s.a * 0.2 - 0.3);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-13, -7, 30, 20); c.fillStyle = '#5b3414'; c.beginPath(); c.roundRect(-15, -10, 30, 20, 3); c.fill(); c.fillStyle = '#1c1206'; c.fillRect(-12, -7, 24, 14);
  c.fillStyle = f < 1 ? '#7dd3fc' : '#38bdf8'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(-8 + (k % 3) * 8, -2 + (k / 3 | 0) * 5, 2.6, 0, TAU); c.fill(); }
  c.strokeStyle = '#3b2210'; c.lineWidth = 1.5; c.strokeRect(-15, -10, 30, 20); c.fillStyle = '#facc15'; for (const xx of [-10, 7]) c.fillRect(xx, -10, 3, 20);
  const lid = Math.min(1, f * 3); c.fillStyle = '#9a5b25'; c.fillRect(-15, -10 - 12 * lid, 30, 4 + 8 * lid); c.strokeRect(-15, -10 - 12 * lid, 30, 4 + 8 * lid); c.restore();
}
// animaciones al descubrirlos
function dhRevTick(dt) {
  for (const R of DHX.revs) { R.t += dt; const s = R.s;
    if (s.type === 'chest' && R.t < 1.2 && Math.random() < dt * 30) dhP(s.x + rand(-8, 8), s.y - 4, rand(-60, 60), rand(-160, -60), rand(0.5, 0.8), 5, 2, '125,211,252', true, { drag: 1 });
    if (s.type === 'gem' && me) { const f = clamp((R.t - 0.6) / 0.5, 0, 1); R.x = s.x + (me.x - s.x) * f * f; R.y = s.y - 30 * Math.sin(Math.min(1, R.t / 0.6) * Math.PI / 2) + (me.y - s.y + 30) * f * f; if (f >= 1 && !R.hit) { R.hit = 1; dhRing(me.x, me.y, 12, 110, 0.55, DH_GEMS[s.g][0], 5); for (let q = 0; q < 14; q++) dhSpark(me.x + rand(-40, 40), me.y + rand(-40, 40), 0.7); dhSnd('hire'); game.flash = 0.12; } } }
  DHX.revs = DHX.revs.filter(R => R.t < (R.s.type === 'chest' ? 1.6 : R.s.type === 'gem' ? 1.3 : 1));
  // mobs que salen corriendo (primero se sacuden el hielo)
  for (const M of DHX.mobs) { M.t += dt; const e = M.e; e.wob += dt * 8;
    if (M.t < 0.6) { e.x += Math.sin(M.t * 70) * 1.2; if (Math.random() < dt * 20) dhChips(e.x, e.y, 1, undefined, 90); continue; }
    if (me && M.t < 0.8) M.a = Math.atan2(e.y - me.y, e.x - me.x) + rand(-0.4, 0.4);
    const ox = e.x, oy = e.y; dhMove(e, Math.cos(M.a) * M.sp * dt, Math.sin(M.a) * M.sp * dt, 10); if (Math.hypot(e.x - ox, e.y - oy) < 0.3) M.a += rand(1, 2.5); e.ang = M.a;
    if (Math.random() < dt * 6) dhP(e.x, e.y + 6, rand(-10, 10), rand(-10, 0), 0.4, 4, 9, 'steam', false, {}); }
  DHX.mobs = DHX.mobs.filter(M => M.t < 4.5);
  // pingüinos en fila detrás de ti
  let lx = me ? me.x : 0, ly = me ? me.y : 0;
  for (let k = 0; k < DHX.peng.length; k++) { const p = DHX.peng[k], dx = lx - p.x, dy = ly - p.y, d = Math.hypot(dx, dy), want = k ? 22 : 34;
    p.mv = 0; if (d > want) { const sp = Math.min(d - want, Math.max(90, d * 3) * dt); p.x += dx / d * sp; p.y += dy / d * sp; p.a = Math.atan2(dy, dx); p.mv = 1; p.hop += dt * 16; } lx = p.x; ly = p.y; }
}
function dhRevDraw(cx, cy, t) {
  for (const M of DHX.mobs) { const e = M.e, al = Math.min(1, (4.5 - M.t) / 0.6); ctx.save(); ctx.globalAlpha = al; drawEnemyRaw(e, cx, cy); ctx.restore();
    if (M.t > 0.6 && M.t < 2.2) { ctx.save(); ctx.font = '800 15px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0b1220'; ctx.lineWidth = 3; ctx.strokeText('!', e.x - cx, e.y - cy - e.r - 10); ctx.fillText('!', e.x - cx, e.y - cy - e.r - 10); ctx.restore(); } }
  for (const R of DHX.revs) { const s = R.s, f = R.t;
    if (s.type === 'chest') dhChestOpen(s.x - cx, s.y - cy, s, f);
    else if (s.type === 'gem' && !R.hit) { const x = (R.x || s.x) - cx, y = (R.y || s.y) - cy; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; ctx.drawImage(dhGlow(DH_GEMS[s.g][1]), x - 30, y - 30, 60, 60); ctx.restore(); dhSecIcon(s, x, y, t * 6, 1); }
    else if (s.type === 'page') { const y = s.y - cy - f * 40; dhSecIcon(s, s.x - cx, y, 0, 1 - f); } }
  for (const p of DHX.peng) { const x = p.x - cx, y = p.y - cy; if (x < -30 || y < -30 || x > VW + 30 || y > VH + 30) continue;
    drawAvatar(charById('gunter'), x, y - (p.mv ? Math.abs(Math.sin(p.hop)) * 3 : 0), p.a, { t, scale: 0.62, moving: !!p.mv }); }
}

// ---------------------------------------------------------------- el Rey Hielo (jefe final)
function dhBossHpFor() { let hs = 0; DHX.hs.forEach(h => { hs += h.fr ? dhFriendPow() : dhHelpPow(h.i); }); return Math.max(4000 * DHV.K, (90 * dhStr() * 1.3 + hs) * 25 * (1 + 0.25 * dhTro())); }
function dhBossDir() { const o = me && !me.dead ? me : DH_START, dx = o.x - DH_CASTLE.x, dy = o.y - DH_CASTLE.y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; }   // hacia dónde sale del castillo: hacia ti
function dhBossStart(resume) {
  if (DHX.boss || DHS.done) return;
  if (!resume || !DHS.bossMax) { DHS.boss = 1; DHS.bossMax = DHS.bossHp = dhBossHpFor(); }
  const [ux, uy] = dhBossDir(); DHX.boss = { x: DH_CASTLE.x + ux * 10, y: DH_CASTLE.y + uy * 10, hp: DHS.bossHp, max: DHS.bossMax, intro: resume ? 0.6 : 3.2, t: 0, fl: 0, atkT: 2.5, frzT: 7, mvA: Math.PI / 2, a: Math.PI / 2, ph: 0, say: 0 };
  DHX.bossE = { type: 'hielo', t: DH_ET, x: DH_CASTLE.x, y: DH_CASTLE.y, r: 40, hp: 1e9, maxHp: 1e9, speed: 0, dmg: 0, dmgScale: 0, flash: 0, slow: 0, stun: 0, dot: null, dead: true, _dhOff: 1, wob: 0, shootT: 99, strafe: 1, auraT: 0, touchT: 0, lungeT: 99, lunge: 0, seed: 0, dhBoss: 1, id: ++enemyIdSeq, xp: 0, coin: 0 };
  if (!resume) { const Bo = DHV.boss; dhToast(Bo.intro[0], Bo.intro[1], `rgb(${Bo.glow})`); game.shake = 10; dhSnd('freeze'); }
}
function dhBossHit(d, crit) {
  const B = DHX.boss; if (!B || B.intro > 0 || B.hp <= 0) return;
  const dm = dhBudget(d * dhK(P.c) * dhStr()); B.hp -= dm; B.fl = 0.1; DHS.bossHp = Math.max(0, B.hp);
  if (Math.random() < 0.3) dhChips(B.x + rand(-20, 20), B.y - 30, 2, undefined, 140);
  if (!((B.numT || 0) > DHX.t)) { B.numT = DHX.t + 0.12; dhText(B.x + rand(-26, 26), B.y - 76, dhFmt(dm) + (crit ? '!' : ''), crit ? '#fde047' : DHV.ice.hit, crit ? 18 : 14, 0.8); }
  dhSnd('tink', 0.7);
  const ph = B.hp / B.max < 0.33 ? 2 : B.hp / B.max < 0.66 ? 1 : 0; if (ph > B.ph) { B.ph = ph; const T = ph === 1 ? DHV.boss.ph1 : DHV.boss.ph2; dhToast(T[0], T[1], `rgb(${DHV.boss.glow})`); dhRing(B.x, B.y - 30, 20, 220, 0.7, `rgb(${DHV.boss.glow})`, 6); game.shake = 9; dhSnd('freeze'); }
  if (B.hp <= 0) dhBossWin();
}
function dhFreezeMe(x, y) {
  if (DHX.frz > 0 || DHX.libre > 0 || !me || me.dead) return; DHX.frz = 1.6; dhSnd('freeze'); game.flash = 0.12; game.shake = Math.max(game.shake || 0, 6);
  dhRing(me.x, me.y, 8, 70, 0.4, DHV.boss.cube[0], 4); dhChips(me.x, me.y, 10, undefined, 160, DHV.boss.cube[0]); dhText(me.x, me.y - 78, DHV.boss.trap, dhTrapCol(), 14, 1.4);
}
function dhBossTick(dt) {
  const B = DHX.boss; if (!B) return; B.t += dt; B.fl = Math.max(0, B.fl - dt);
  const [ux, uy] = dhBossDir();
  if (B.intro > 0) { B.intro -= dt; const k = 10 + (1 - Math.max(0, B.intro) / 3.2) * 150; B.x = DH_CASTLE.x + ux * k; B.y = DH_CASTLE.y + uy * k; if (Math.random() < dt * 30) dhChips(DH_CASTLE.x + rand(-130, 130), DH_CASTLE.y + rand(-70, 70), 1, undefined, 160); game.shake = Math.max(game.shake || 0, 3); return; }
  if (B.hp <= 0) { if (!DHX.win) dhBossWin(); return; }
  const pl = me; if (!pl) return;
  // flota entre el castillo y tú, siempre dentro de la vista
  B.mvA += dt * (0.5 + B.ph * 0.2); let tx = clamp(DH_CASTLE.x + ux * 170 + (pl.x - DH_CASTLE.x) * 0.4 + Math.cos(B.mvA) * 120, 120, DHW - 120), ty = clamp(DH_CASTLE.y + uy * 170 + (pl.y - DH_CASTLE.y) * 0.35 + Math.sin(B.mvA * 1.3) * 60, 120, DHH - 120);
  const gx = tx - pl.x, gy = ty - pl.y, gd = Math.hypot(gx, gy); if (gd < 135) { const q = gd > 40 ? Math.atan2(gy, gx) : Math.atan2(-uy, -ux); tx = pl.x + Math.cos(q) * 135; ty = pl.y + Math.sin(q) * 135; }   // no se te sienta encima
  const vx = clamp(tx, cam.x + 90, cam.x + VW - 90), vy = clamp(ty, cam.y + Math.min(170, VH * 0.4), cam.y + VH - 70);
  B.x += (vx - B.x) * Math.min(1, dt * 1.2); B.y += (vy - B.y) * Math.min(1, dt * 1.2); B.a = Math.atan2(pl.y - B.y, pl.x - B.x);
  if (Math.random() < dt * 8) dhP(B.x + rand(-30, 30), B.y + rand(-10, 20), rand(-10, 10), rand(10, 30), rand(0.6, 1), 10, 24, 'steam', false, { drag: 1 });
  if (DHX.frz > 0) B.atkT = Math.max(B.atkT, 0.9);   // mientras estás preso no prepara otro golpe
  B.atkT -= dt; if (B.nk === undefined) B.nk = (B.t * 7 | 0) % 2;   // el ataque se decide antes para poder avisarlo
  if (B.atkT <= 0) { const k = B.nk; B.nk = undefined;
    if (k === 0) {   // abanico de carámbanos
      B.atkT = 2.6 - B.ph * 0.5; const n = 5 + B.ph * 2, a0 = Math.atan2(pl.y - B.y + 30, pl.x - B.x);
      for (let q = 0; q < n; q++) { const a = a0 + (q - (n - 1) / 2) * 0.16; DHX.ishards.push({ x: B.x + Math.cos(a) * 30, y: B.y - 30 + Math.sin(a) * 30, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, a, l: 2.4 }); }
      dhSnd(DHV.boss.shot === 'orb' ? 'zap' : 'crack'); dhRing(B.x, B.y - 30, 10, 60, 0.3, `rgb(${DHV.boss.sg})`, 3);
    } else {   // púas del suelo bajo tus pies (con aviso)
      B.atkT = 3 - B.ph * 0.5; const n = 1 + B.ph;
      for (let q = 0; q < n + 2; q++) { const a = rand(0, TAU), d = q ? rand(50, 130) : 0; DHX.spk.push({ x: pl.x + Math.cos(a) * d + (pl.vx || 0) * 0.3, y: pl.y + Math.sin(a) * d + (pl.vy || 0) * 0.3, t: 0, T: 0.95, r: 46, done: 0 }); }
      dhSnd('freeze');
    }
  }
  B.frzT -= dt; if (B.frzT <= 0) { B.frzT = 9 - B.ph * 2; const free = DHX.hs.filter(h => h.ice <= 0); if (free.length) { const h = free[Math.random() * free.length | 0]; h.ice = 8; h.cube = 1; DHX.bolts.push({ x: h.x, y: h.y, x0: B.x, y0: B.y - 40, t: 0, T: 0.35, ice: 1, seed: Math.random() * 1e5 | 0 }); dhSnd('freeze'); dhText(h.x, h.y - 40, DHV.boss.trap + ' Acércate para soltarlo', dhTrapCol(), 13, 1.6); } }
  if (DHX.t > B.say && !(DHX.frz > 0)) { B.say = DHX.t + rand(6, 10); const L = DHV.boss.say; dhText(B.x, B.y - 96, L[Math.random() * L.length | 0], '#f1f5f9', 14, 2); DHX.texts[DHX.texts.length - 1].f = B; }   // la frase va con el jefe
}
function dhHazTick(dt) {   // carámbanos y púas
  const pl = me;
  for (const s of DHX.ishards) { s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; if (pl && !pl.dead && Math.hypot(s.x - pl.x, s.y - pl.y) < pl.r + 8) { s.l = 0; dhFreezeMe(s.x, s.y); }
    if (Math.random() < dt * 20) dhP(s.x, s.y, 0, 0, 0.3, DHV.boss.shot === 'orb' ? 8 : 5, 2, DHV.boss.sg, true, { drag: 0 }); }
  DHX.ishards = DHX.ishards.filter(s => s.l > 0 && s.x > 0 && s.y > 0 && s.x < DHW && s.y < DHH);
  for (const k of DHX.spk) { k.t += dt; if (!k.done && k.t >= k.T) { k.done = 1; dhChips(k.x, k.y, dhFew() ? 4 : 10, undefined, 200); dhRing(k.x, k.y, 6, k.r, 0.3, DHV.boss.kf, 4); dhSnd('crack'); game.shake = Math.max(game.shake || 0, 3); if (pl && !pl.dead && Math.hypot(pl.x - k.x, pl.y - k.y) < k.r) dhFreezeMe(k.x, k.y); } }
  DHX.spk = DHX.spk.filter(k => k.t < k.T + 0.7);
  // los ayudantes congelados se sueltan si te acercas
  if (pl) for (const h of DHX.hs) if (h.ice > 0 && Math.hypot(h.x - pl.x, h.y - pl.y) < 46) { h.ice = 0; h.cube = 0; dhIceBreakFx(h.x, h.y); dhText(h.x, h.y - 34, '¡Gracias!', '#bbf7d0', 14, 1); }
}
function dhBossWin() {
  const B = DHX.boss; if (DHX.win) return; B.hp = 0; DHS.bossHp = 0; DHX.win = { t: 0, x: B.x, y: B.y, r: 0, got: 0, sec: 0 };
  DHX.ishards.length = 0; DHX.spk.length = 0; DHX.toasts.length = 0; DHX.texts = DHX.texts.filter(T => T.f !== B); DHX.cmbPop = null; DHX.frz = 0; for (const h of DHX.hs) { h.ice = 0; h.cube = 0; }
  dhChips(B.x, B.y - 30, dhFew() ? 20 : 60, undefined, 380); dhRing(B.x, B.y - 30, 20, 320, 0.9, '#ffffff', 8); dhRing(B.x, B.y - 30, 10, 200, 0.6, `rgb(${DHV.boss.glow})`, 5);
  game.flash = 0.4; game.shake = 16; dhSnd('avalanche'); dhSnd('kaboom'); dhToast(DHV.boss.win[0], DHV.boss.win[1], '#fde68a');
}
function dhWinTick(dt) {
  const W = DHX.win; if (!W) return; W.t += dt;
  // el deshielo final: una ola que derrite todo lo que queda, desde el castillo
  if (W.t > 1.2 && !DHS.done) { W.r += dt * (260 + 300 * clamp((W.t - 1.2) / 1.6, 0, 1.3)); let n = 0; DHX.ola = 1; dhOlaPolvo(W, dt); for (const c of DH_C) if (c.alive && Math.hypot(c.x - DH_CASTLE.x, c.y - DH_CASTLE.y) < W.r && n < 40) { n++; asP(me, () => dhBreak(c, DH_CASTLE.x, DH_CASTLE.y, true)); } DHX.ola = 0; }
  if (W.t > 1.4 && W.t < 3.2 && Math.random() < dt * (dhFew() ? 12 : 34)) { dhChips(DH_CASTLE.x + rand(-140, 140), DH_CASTLE.y + rand(-80, 80), 1, undefined, 240, DHV.cas.w0); game.shake = Math.max(game.shake || 0, 5); }
  if (W.t > 1.4 && !W.castle) { W.castle = 1; for (let q = 0; q < (dhFew() ? 20 : 50); q++) DHX.shards.length < 700 && dhChips(DH_CASTLE.x + rand(-140, 140), DH_CASTLE.y + rand(-80, 80), 1, undefined, 260, q % 2 ? DHV.cas.w0 : DHV.cas.w1); dhSnd('avalanche'); game.shake = 14; }
  if (W.t > 6.5 && !DHS.done) { DHS.done = 1; DHS.boss = 2; DHX.boss = null; if (DHX.bossE) { DHX.bossE.dead = true; DHX.bossE._dhOff = 1; } dhSave(); dhShopUpdate(); dhEndCard(); }
}

function dhFoco() {   // al caer el jefe, la cámara va al castillo, lo ve hundirse y vuelve contigo (0-1)
  const W = DHX.win; if (!W || DHS.done || W.t > 6.4) return 0; const s = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }; return s((W.t - 0.25) / 0.85) * (1 - s((W.t - 4.7) / 1.2));
}
function dhOlaPolvo(W, dt) {   // lo que levanta el frente de la ola: cristales y motas del color del reino
  const n = dhFew() ? 1 : 3, g = DHV.boss.glow; for (let q = 0; q < n; q++) { const a = rand(0, TAU), x = DH_CASTLE.x + Math.cos(a) * W.r, y = DH_CASTLE.y + Math.sin(a) * W.r; if (x < cam.x - 60 || y < cam.y - 60 || x > cam.x + VW + 60 || y > cam.y + VH + 60 || x < 0 || y < 0 || x > DHW || y > DHH) continue; dhP(x, y, Math.cos(a) * rand(60, 190), Math.sin(a) * rand(60, 190) - 30, rand(0.5, 1), rand(5, 10), 2, q ? g : '255,255,255', true, { drag: 2 }); }
}
function dhOlaDraw(c, W, cx, cy) {   // frente de calor de la ola final: un velo del color del reino que se afila en un filo de luz
  const R = W.r, x = DH_CASTLE.x - cx, y = DH_CASTLE.y - cy, g = DHV.boss.glow, al = 1 - clamp((W.t - 5.2) / 1.1, 0, 1), A = Math.min(R * 0.9, 190); if (R < 8 || al <= 0) return;
  const G = c.createRadialGradient(x, y, Math.max(0, R - A), x, y, R + 26), f = q => clamp((q + A) / (A + 26), 0, 1); G.addColorStop(0, `rgba(${g},0)`); G.addColorStop(f(-A * 0.35), `rgba(${g},.2)`); G.addColorStop(f(-14), `rgba(${g},.62)`); G.addColorStop(f(-3), 'rgba(255,252,238,.95)'); G.addColorStop(f(5), `rgba(${g},.45)`); G.addColorStop(1, `rgba(${g},0)`);
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = al; c.fillStyle = G; c.beginPath(); c.arc(x, y, R + 26, 0, TAU); if (R > A) c.arc(x, y, R - A, 0, TAU, true); c.fill();
  c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(${g},.8)`; c.lineCap = 'round'; const N = dhFew() ? 14 : 30; for (let k = 0; k < N; k++) { const a = k * TAU / N + srnd(k, 1301) * 0.2, l = 0.03 + 0.05 * srnd(k, 1302), q = R - 20 - 70 * srnd(k, 1303); if (q < 10) continue; c.globalAlpha = al * (0.25 + 0.4 * srnd(k, 1304)); c.lineWidth = 1.2 + 2 * srnd(k, 1305); c.beginPath(); c.arc(x, y, q, a, a + l * Math.min(1, 300 / R) * 2.4); c.stroke(); }
  c.restore();
}

// ---------------------------------------------------------------- bucle del modo (al final de update)
function dhBeamHit(B, frac) {   // rayo de un ayudante: reparte su golpe entre los trozos de la línea
  const h = B.h, pw = dhHelpPow(h.i), set = new Set(), x0 = h.x + Math.cos(h.a) * 20, y0 = h.y + Math.sin(h.a) * 20;
  for (let d = 0; d <= B.L; d += 26) dhEach(x0 + Math.cos(h.a) * d, y0 + Math.sin(h.a) * d, B.w, c => set.add(c));
  const nExp = Math.max(1, B.L * B.w * 2 / 1500), dm = pw * frac / nExp; for (const c of set) dhChunkHit(c, dm, h.x, h.y, false, true);
  const Bo = DHX.boss; if (Bo && Bo.intro <= 0 && Bo.hp > 0) { const dx = Bo.x - x0, dy = Bo.y - 30 - y0, t2 = dx * Math.cos(h.a) + dy * Math.sin(h.a), off = Math.abs(-dx * Math.sin(h.a) + dy * Math.cos(h.a)); if (t2 > 0 && t2 < B.L && off < B.w + 40) { Bo.hp -= pw * frac * 0.8; Bo.fl = 0.1; DHS.bossHp = Math.max(0, Bo.hp); if (Bo.hp <= 0) dhBossWin(); } }
}
function dhTick(dt) {
  if (!dhOn()) return; const few = dhFew();
  if (DHX.bot) dhBotTick(dt);
  DHX.bud = Math.min(20, (DHX.bud === undefined ? 20 : DHX.bud) + dt * 2);
  if (document.body.classList.contains('dh-mob') !== !!MOBILE) { document.body.classList.toggle('dh-mob', !!MOBILE); resize(); }
  DHX.t += dt; DHS.play += dt; if (DHX.intro > 0 && (DHX.t > 14 || (DHX.t > 3 && DHX.combo >= 6))) DHX.intro = Math.max(0, Math.min(DHX.intro, 1) - dt * 2.5);   // la ayuda se va sola o en cuanto rompes en serie
  dhProxyTick(); DHX.syncT -= dt; if (DHX.syncT <= 0) { DHX.syncT = 0.12; dhSync(); }
  // efectos
  for (const p of DHX.parts) { p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; p.l -= dt; if (p.rot !== undefined) p.rot += dt * 3; }
  DHX.parts = DHX.parts.filter(p => p.l > 0);
  for (const s of DHX.shards) { s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.vz -= 900 * dt; s.rot += s.vr * dt; s.l -= dt;
    if (s.z <= 0) { s.z = 0; if (s.vz < -60 && s.b < 2) { s.vz = -s.vz * 0.38; s.vx *= 0.55; s.vy *= 0.55; s.vr *= 0.5; s.b++; } else { s.vz = 0; s.vx *= Math.max(0, 1 - 7 * dt); s.vy *= Math.max(0, 1 - 7 * dt); s.vr *= Math.max(0, 1 - 6 * dt); } } }
  DHX.shards = DHX.shards.filter(s => s.l > 0);
  for (const F of DHX.flashes) F.t += dt; DHX.flashes = DHX.flashes.filter(F => F.t < F.T);
  for (const c of DHX.hits) { c.hitT -= dt; if (c.hitT <= 0 || !c.alive) DHX.hits.delete(c); }
  for (const D of DHX.drops) D.t += dt; DHX.drops = DHX.drops.filter(D => { if (D.t >= D.T) { DHX.gotPulse = 1; dhSnd('drop'); return false; } return true; });
  for (const T of DHX.texts) { T.l -= dt; T.y -= 26 * dt; } DHX.texts = DHX.texts.filter(T => T.l > 0);
  for (const R of DHX.rings) R.l -= dt; DHX.rings = DHX.rings.filter(R => R.l > 0);
  if (!dhCalla()) for (const T of DHX.toasts) T.l -= dt; DHX.toasts = DHX.toasts.filter(T => T.l > 0);
  for (const b of DHX.bolts) b.t += dt; DHX.bolts = DHX.bolts.filter(b => b.t < b.T);
  for (const S of DHX.shots) S.t += dt; DHX.shots = DHX.shots.filter(S => S.t < S.T);
  for (const B of DHX.beams) { B.t += dt; const h = B.h;
    if (B.t < B.ch) { if (!few && Math.random() < dt * 40) { const a = rand(0, TAU), r = rand(30, 50), hx = h.x + Math.cos(h.a) * 24, hy = h.y + Math.sin(h.a) * 24; dhP(hx + Math.cos(a) * r, hy + Math.sin(a) * r, -Math.cos(a) * r * 3, -Math.sin(a) * r * 3, 0.3, 4, 2, B.kind === 'atomic' ? '96,165,250' : '253,224,71', true, { drag: 0 }); } }
    else { if (!B.snd) { B.snd = 1; dhSnd('beam'); game.shake = Math.max(game.shake || 0, 4); } B.tick -= dt; if (B.tick <= 0) { B.tick = 0.1; dhBeamHit(B, (B.kind === 'atomic' ? 4.6 : 3.6) / ((B.T - B.ch) / 0.1)); }
      if (!few && Math.random() < dt * 30) { const d = rand(0, B.L), x = h.x + Math.cos(h.a) * d, y = h.y + Math.sin(h.a) * d; dhSteam(x, y, 1); } } }
  DHX.beams = DHX.beams.filter(B => B.t < B.T && DHX.hs.includes(B.h) && B.h.ice <= 0);
  DHX.boomF = 0; if (DHX.booms.length) { const go = []; for (const B of DHX.booms) { B.t -= dt; if (B.t <= 0) go.push(B); } DHX.booms = DHX.booms.filter(B => B.t > 0); for (const B of go) dhBoomGo(B); }
  if (DHX.cmbPop && !DHX.wPop) { DHX.cmbPop.t += dt; if (DHX.cmbPop.t > 1.6) DHX.cmbPop = null; }
  if (DHX.wPop) { DHX.wPop.t += dt; if (DHX.wPop.t > 3.6) DHX.wPop = null; }
  DHX.gotPulse = Math.max(0, DHX.gotPulse - dt * 3);
  // ayudantes, secretos, jefe
  for (const h of DHX.hs) dhHelperTick(h, dt);
  dhRevTick(dt); dhHazTick(dt); dhBossTick(dt); dhWinTick(dt);
  if (DHX.pageQ !== undefined && DHX.pageQ !== null && !(DHX.win && !DHS.done) && !dhCardOpen() && !DHX.revs.some(r => r.s.type === 'page')) { const p = DHX.pageQ; DHX.pageQ = null; dhCard(`${dhIc('pagina')} ${DHV.diary} · página\u00a0${p + 1}`, `<i class="dh-page">${DHV.pages[p]}</i>`, [['Seguir', dhCardClose, 'primary']], 'dh-paper'); }
  // combo
  if (DHX.combo && DHX.t - DHX.comboT > 1.5) { if (DHX.combo >= 10 && me) dhText(me.x, me.y - 60, `Combo ×${DHX.combo}`, '#fde68a', 16, 1.2); DHX.combo = 0; }
  // gotas por segundo (para el marcador y lo que se gana sin jugar)
  DHX.accT += dt; if (DHX.accT >= 2) { const r = DHX.acc / DHX.accT, hr = DHX.hacc / DHX.accT; DHX.rate = DHX.rate ? DHX.rate * 0.6 + r * 0.4 : r; DHS.hrate = DHS.hrate ? DHS.hrate * 0.7 + hr * 0.3 : hr; DHX.acc = 0; DHX.hacc = 0; DHX.accT = 0; }
  DHX.shopT -= dt; if (DHX.shopT <= 0) { DHX.shopT = 0.25; dhShopUpdate(); }
  DHX.saveT -= dt; if (DHX.saveT <= 0) { DHX.saveT = 10; dhSave(); }
  DHX.arrT -= dt; if (DHX.arrT <= 0 && me) { DHX.arrT = 1; const c = !DHX.boss && !DHS.done ? dhNearIce(me.x, me.y, 2600) : null; DHX.arrow = c && Math.hypot(c.x - me.x, c.y - me.y) > 360 ? [c.x, c.y] : null; }
  if (!DHS.done && !DHX.boss && dhProg() >= DH_END) dhBossStart(false);
  DHX.brkF = 0;
}

// ---------------------------------------------------------------- dibujo: suelo y hielo (en vez del suelo del mapa)
// Fin del mundo: en vez de un corte recto, una cresta de bloques del propio material que se amontonan y se pierden en la oscuridad (solo asoma en el móvil)
const DH_LADO = k => [[DHW - 54, -90, 254, DHH + 180], [-200, -90, 254, DHH + 180], [-200, DHH - 54, DHW + 400, 144], [-200, -90, DHW + 400, 144]][k];
let DH_BORDES = [];
function dhBorde(k) {
  if (DH_BORDES.w !== DHX.bw) { DH_BORDES = []; DH_BORDES.w = DHX.bw; } if (DH_BORDES[k]) return DH_BORDES[k];
  const [bx, by, bw, bh] = DH_LADO(k), cv = DH_BORDES[k] = dhCv(bw, bh), g = cv.getContext('2d'), ver = k < 2, L = ver ? bh : bw, D = ver ? bw : bh, S = 74, F = ver ? 4 : 2; g.translate(-bx, -by); g.lineJoin = 'round';
  g.fillStyle = '#05060f'; g.fillRect(bx + (k === 0 ? 54 : 0), by + (k === 2 ? 54 : 0), bw - (ver ? 54 : 0), bh - (ver ? 0 : 54));
  for (let f = F - 1; f >= 0; f--) for (let i = -1; i < L / S + 1; i++) {   // de fuera hacia dentro: los de dentro montan sobre los de fuera
    const n = i * 7 + f * 131 + k * 997, u = (i + 0.5 + (f % 2) * 0.5) * S + (srnd(n, 3101) - 0.5) * 26, d = 54 + 14 + f * 50 + (srnd(n, 3102) - 0.5) * 20, x = k === 0 ? bx + d : k === 1 ? bx + bw - d : bx + u, y = ver ? by + u : k === 2 ? by + d : by + bh - d, R = 43 + srnd(n, 3103) * 12, m = 6 + Math.floor(srnd(n, 3104) * 3), pt = [];
    for (let q = 0; q < m; q++) { const a = (q + srnd(n * 9 + q, 3105) * 0.55) * TAU / m, r = R * (0.82 + 0.25 * srnd(n * 9 + q, 3106)); pt.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    const tr = (ox, oy, z) => { g.beginPath(); pt.forEach(([a, b], q) => { const X = x + (a - x) * z + ox, Y = y + (b - y) * z + oy; q ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); }, os = Math.min(0.86, 0.1 + f * (ver ? 0.23 : 0.42));
    g.fillStyle = 'rgba(3,4,14,.42)'; tr(9, 13, 1.04); g.fill();
    g.fillStyle = dhPatron(((srnd(n, 3107) - 0.5) * 900) + (k === 0 ? 900 : k === 1 ? -900 : 0), (srnd(n, 3108) - 0.5) * 500 + (k === 2 ? 700 : k === 3 ? -700 : 0)); tr(0, 0, 1); g.fill(); g.fillStyle = 'rgba(5,6,20,.5)'; g.fill();   // costado
    g.save(); tr(0, 0, 1); g.clip(); g.fillStyle = dhPatron((srnd(n, 3109) - 0.5) * 900 + (k === 0 ? 900 : k === 1 ? -900 : 0), (srnd(n, 3110) - 0.5) * 500 + (k === 2 ? 700 : k === 3 ? -700 : 0)); tr(-4, -6, 0.86); g.fill(); g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 1.6; g.stroke(); g.restore();   // cara de arriba con el canto a la luz
    g.fillStyle = `rgba(6,7,22,${os})`; tr(0, 0, 1.01); g.fill(); g.strokeStyle = 'rgba(4,5,16,.75)'; g.lineWidth = 2; tr(0, 0, 1); g.stroke();
  }
  return cv;
}
// El derrumbe: el castillo se agrieta en bloques, que se vencen de fuera adentro y se hunden en el lago (la torre central, la última)
const DH_CAE = 4.1; let DH_TROZOS = null;
function dhCasTrozos() {
  if (DH_TROZOS && DH_TROZOS.spr === DH_CASTLE_SPR) return DH_TROZOS; const M = dhCasMed(), nx = 11, ny = 9, V = [], L = [], a = dhRng(41), dx = M[2] / nx, dy = M[3] / ny;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push([i * dx + (i && i < nx ? (a() - 0.5) * dx * 0.72 : 0), j * dy + (j && j < ny ? (a() - 0.5) * dy * 0.72 : 0)]);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = j * (nx + 1) + i, P4 = [V[n], V[n + 1], V[n + nx + 2], V[n + nx + 1]], x = (P4[0][0] + P4[1][0] + P4[2][0] + P4[3][0]) / 4, y = (P4[0][1] + P4[1][1] + P4[2][1] + P4[3][1]) / 4, ex = (x - M[0]) / 172, ey = (y - M[1]) / 118, d = Math.hypot(ex, ey), pas = y > M[1] + 96 && Math.abs(x - M[0]) < 52;
    const k = 1 - Math.min(1, d); if (d < 1.16 || pas) L.push({ p: P4, x, y, t0: 1.45 + (pas ? 0.1 + 0.5 * Math.min(1, (M[3] - y) / 130) : k * 1.35) + a() * 0.28, dur: 0.75 + k * 0.35, gi: (a() - 0.5) * 1.1, fx: ex * 14, fy: ey * 10, sd: i * 7 + j * 31 }); }
  L.sort((p, q) => q.t0 - p.t0); L.spr = DH_CASTLE_SPR; return DH_TROZOS = L;
}
const DH_HONDO = ['20,74,120', '110,16,54', '90,26,10', '40,14,96', '14,78,108'];   // color de lo hundido en el lago de cada reino
let DH_RUINA = null;
function dhRuina() {   // los escombros en el fondo del lago: cada bloque vencido y teñido por el agua (lienzo hecho una vez por castillo)
  if (DH_RUINA && DH_RUINA.spr === DH_CASTLE_SPR) return DH_RUINA; const M = dhCasMed(), L = dhCasTrozos(), cv = document.createElement('canvas'), W = M[2] + 80, H = M[3] + 80, q = cv.getContext('2d'); cv.width = W; cv.height = H; q.translate(40, 40);
  if (DHX.bw === 2) {   // en la lava no se ve el fondo: asoman bloques sueltos, carbonizados y con el borde al rojo
    for (const T of L) { if (((T.x + T.fx - M[0]) / 172) ** 2 + ((T.y + T.fy - M[1]) / 118) ** 2 > 0.9 || srnd(T.sd, 5) > 0.62) continue; const cam = () => { q.translate(T.x + T.fx, T.y + T.fy + 9); q.rotate(T.gi); q.scale(0.72, 0.72); q.translate(-T.x, -T.y); q.beginPath(); T.p.forEach((p, i) => { const n = T.p[(i + 1) % 4]; q.lineTo(p[0] * 0.82 + n[0] * 0.18, p[1] * 0.82 + n[1] * 0.18); q.lineTo(p[0] * 0.2 + n[0] * 0.8, p[1] * 0.2 + n[1] * 0.8); }); q.closePath(); };
      q.save(); cam(); q.lineJoin = 'round'; for (const [w, col] of [[15, 'rgba(255,120,20,.28)'], [8, 'rgba(255,196,70,.75)'], [3.4, '#5a1206']]) { q.lineWidth = w; q.strokeStyle = col; q.stroke(); } q.clip(); q.drawImage(DH_CASTLE_SPR, 0, 0, M[2], M[3]); q.fillStyle = 'rgba(28,12,10,.7)'; q.fillRect(T.x - 70, T.y - 70, 140, 140);
      q.lineWidth = 1.6; q.strokeStyle = 'rgba(255,132,40,.9)'; q.beginPath(); let gx = T.p[0][0], gy = T.p[0][1]; q.moveTo(gx, gy); for (let k = 1; k <= 4; k++) { q.lineTo(gx + (T.p[2][0] - gx) * k / 4 + (srnd(T.sd, k + 40) - 0.5) * 14, gy + (T.p[2][1] - gy) * k / 4 + (srnd(T.sd, k + 50) - 0.5) * 14); } q.stroke(); q.restore(); }
    cv.spr = DH_CASTLE_SPR; return DH_RUINA = cv; }
  for (const T of L) { if (((T.x + T.fx - M[0]) / 172) ** 2 + ((T.y + T.fy - M[1]) / 118) ** 2 > 0.98) continue; q.save(); dhTrozo(q, T, 1); q.restore(); } q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(${DH_HONDO[DHX.bw] || DH_HONDO[0]},.46)`; q.fillRect(0, 0, W, H); cv.spr = DH_CASTLE_SPR; return DH_RUINA = cv;
}
function dhTrozo(c, T, u, spr) {   // un bloque del castillo vencido u (0-1) hacia el agua, recortado por sus grietas
  const M = dhCasMed(), s = 1 - 0.1 * u; c.translate(T.x + T.fx * u, T.y + T.fy * u + u * u * 9); c.rotate(T.gi * u * u); c.scale(s, s); c.translate(-T.x, -T.y); c.beginPath(); for (const p of T.p) c.lineTo(p[0], p[1]); c.closePath(); c.clip(); c.drawImage(spr || DH_CASTLE_SPR, 0, 0, M[2], M[3]);
}
function dhPoliza(c, T, u) { const s = 1 - 0.1 * u, a = T.gi * u * u, ca = Math.cos(a) * s, sa = Math.sin(a) * s, X = T.x + T.fx * u, Y = T.y + T.fy * u + u * u * 9; c.beginPath(); for (const p of T.p) { const x = p[0] - T.x, y = p[1] - T.y; c.lineTo(X + x * ca - y * sa, Y + x * sa + y * ca); } c.closePath(); c.clip(); }   // contorno de un bloque ya vencido, como recorte
function dhRestos(c, t, cx, cy, al) {   // cuando ya ha caído: ruinas en el fondo y unos cuantos bloques que quedan flotando
  if (!DH_CASTLE_SPR) return; const M = dhCasMed(), X = DH_CASTLE.x - cx, Y = DH_CASTLE.y - cy; if (X < -320 || Y < -300 || X > VW + 320 || Y > VH + 300) return; const L = dhCasTrozos(), o = (DHX.bw === 2 ? 0.96 : DH_RUINA_AL) * al; c.save(); c.globalAlpha = o; c.drawImage(dhRuina(), X - M[0] - 40, Y - M[1] - 40); c.translate(X - M[0], Y - M[1]);
  const F = L.fl || (L.fl = L.filter(T => { const e = ((T.x - M[0]) / 172) ** 2 + ((T.y - M[1]) / 118) ** 2; return e > 0.06 && e < 0.72 && T.y < M[1] + 88; }).filter((T, i, A) => i % Math.max(1, Math.floor(A.length / 7)) === 2)), nace = DHX.win && DHX.win.t < DH_CAE + 1.2 ? easeOut(clamp((DHX.win.t - DH_CAE) / 1.1, 0, 1)) : 1;
  for (let i = 0; i < F.length; i++) { const T = F[i], b = Math.sin(t * 0.9 + i), dx = T.fx * 2.2 + Math.sin(t * 0.23 + i * 2) * 7, dy = T.fy * 2.2 + Math.cos(t * 0.19 + i) * 5 + b * 1.6, r = Math.hypot(T.p[0][0] - T.p[2][0], T.p[0][1] - T.p[2][1]) * 0.44;
    al = nace; c.save(); c.translate(dx, dy + 7 * (1 - nace)); c.globalAlpha = 0.5 * al; c.drawImage(cdSoft(DH_HONDO[DHX.bw] || '10,30,60'), T.x - r * 1.5 + 4, T.y - r * 1.3 + 8, r * 3, r * 2.8); c.globalAlpha = al * 0.6; c.strokeStyle = '#eafcff'; c.lineWidth = 1.4; for (const v of [(t * 0.35 + i * 0.13) % 1]) { c.globalAlpha = al * 0.45 * (1 - v); c.beginPath(); c.ellipse(T.x, T.y + 3, r * (1 + v * 0.8), r * (0.85 + v * 0.7), 0, 0, TAU); c.stroke(); }
    const ca = `rgba(${DH_HONDO[DHX.bw] || DH_HONDO[0]},.78)`; c.globalAlpha = al; c.translate(T.x, T.y); c.rotate(T.gi * 0.9 + 0.07 * Math.sin(t * 0.6 + i)); c.scale(0.86, 0.86); c.translate(-T.x, -T.y); const an = T.gi * -0.9, qx = Math.sin(an + 0.4), qy = Math.cos(an + 0.4);
    for (let z = 3; z >= 0; z--) { c.save(); c.translate(-qx * z * 2.6, qy * z * 2.6); c.beginPath(); for (const p of T.p) c.lineTo(p[0], p[1]); c.closePath(); c.clip(); c.drawImage(DH_CASTLE_SPR, 0, 0, M[2], M[3]); if (z) { c.fillStyle = ca; c.fillRect(T.x - 60, T.y - 60, 120, 120); } c.restore(); }   // canto del bloque y cara de arriba
    c.restore(); }
  c.restore();
}
const DH_RUINA_AL = 0.62;
function dhCasCae(c, t, cx, cy) {
  const M = dhCasMed(), L = dhCasTrozos(), few = dhFew(), ox = DH_CASTLE.x - M[0] - cx, oy = DH_CASTLE.y - M[1] - cy, est = (DH_FLOOR[DHV.floor.st] || { lake: ['#e6f8ff'] }).lake[0], poly = p => { c.beginPath(); for (const q of p) c.lineTo(q[0], q[1]); c.closePath(); };
  // salpicaduras de los que ya han caído (por debajo de los que siguen en pie)
  c.save(); c.translate(ox, oy); c.lineCap = 'round';
  for (const T of L) { const v = (t - T.t0 - T.dur * 0.72) / 0.6; if (v <= 0 || v >= 1 || (few && T.sd % 2)) continue; const x = T.x + T.fx, y = T.y + T.fy, R = 12 + 34 * easeOut(v); c.globalAlpha = (1 - v) * 0.85; c.strokeStyle = est; c.lineWidth = 5 * (1 - v) + 0.6; for (let k = 0; k < 4; k++) { const a = srnd(T.sd, k) * TAU; c.beginPath(); c.arc(x, y, R * (0.8 + srnd(T.sd, k + 9) * 0.3), a, a + 0.9); c.stroke(); }
    c.fillStyle = '#ffffff'; for (let k = 0; k < (few ? 3 : 6); k++) { const a = srnd(T.sd, k + 20) * TAU, q = R * (0.5 + srnd(T.sd, k + 30) * 0.8); c.beginPath(); c.arc(x + Math.cos(a) * q, y + Math.sin(a) * q - Math.sin(v * Math.PI) * 16, 2.8 * (1 - v) + 0.4, 0, TAU); c.fill(); } }
  c.globalAlpha = 1;
  const RU = dhRuina();
  for (const T of L) {   // los bloques: primero grieta y temblor; luego se vencen y el agua los cubre sin que cambien de tamaño: se tiñen y quedan en el fondo
    const u = clamp((t - T.t0) / T.dur, 0, 1), h = clamp((u - 0.42) / 0.58, 0, 1), g = clamp((t - 1.2) / 0.3, 0, 1), te = u > 0 ? 0 : g * 1.1;
    if (h > 0) { c.save(); c.globalAlpha = DHX.bw === 2 ? h * 0.96 : DH_RUINA_AL + (1 - DH_RUINA_AL) * (1 - h) * 0.6; dhPoliza(c, T, 1); c.drawImage(RU, -40, -40); c.restore(); }
    if (h < 1) { c.save(); c.globalAlpha = 1 - h * h; c.translate(Math.sin(t * 61 + T.sd) * te, Math.cos(t * 53 + T.sd) * te); dhTrozo(c, T, u); c.restore(); }
  }
  c.restore();
  // polvo que levanta cada bloque al partirse
  if (t < DH_CAE) for (const T of L) { if (T.sd % (few ? 5 : 2)) continue; const v = (t - T.t0) / 0.95; if (v > 0 && v < 1) efBocanada(c, ox + T.x + T.fx * 2 * v, oy + T.y + T.fy * 2 * v - v * 14, 24, v, DHV.cas.w0, 0.62 * (1 - v), T.sd); }
}
function dhFloor(cx, cy) {
  const c = ctx, t = DHX.t, x0 = Math.max(0, Math.floor(cx)), y0 = Math.max(0, Math.floor(cy)), w = Math.min(DHW - x0, Math.ceil(VW) + 2), h = Math.min(DHH - y0, Math.ceil(VH) + 2);
  c.fillStyle = '#0b1220'; c.fillRect(0, 0, VW, VH);
  dhFotoTick();
  if (w > 0 && h > 0) c.drawImage(DH_MEADOW, x0 * DH_K, y0 * DH_K, w * DH_K, h * DH_K, x0 - cx, y0 - cy, w, h);
  if (DHS.done || (DHX.win && DHX.win.t > DH_CAE)) dhRestos(c, t, cx, cy, 1);
  if (DHS.done) dhSpring(cx, cy, t);
  // el castillo (se derrumba al ganar)
  const W = DHX.win, B = DHX.boss;
  if (!DHS.done && !(W && W.t > DH_CAE)) { if (W && W.t > 1.2) dhCasCae(c, W.t, cx, cy); else { const sh = B && B.intro > 0 ? rand(-3, 3) : W && W.t > 0.7 ? rand(-2, 2) : 0, M = dhCasMed(); c.drawImage(DH_CASTLE_SPR, DH_CASTLE.x - M[0] - cx + sh, DH_CASTLE.y - M[1] - cy, M[2], M[3]); } }
  // baldosas del hielo: las que han cambiado se rehacen (primero las que se ven; como mucho unas pocas por fotograma)
  let budget = dhFew() ? 3 : 6;
  for (const T of DH_TILES) { const vis = T.x < cx + VW && T.x + DH_TS > cx && T.y < cy + VH && T.y + DH_TS > cy; if (!vis) continue; if (T.dirty && budget > 0) { dhTileDraw(T); budget--; } c.drawImage(T.cv, T.x - cx, T.y - cy, DH_TS, DH_TS); }
  if (budget > 0) for (const T of DH_TILES) { if (T.dirty && budget-- > 0) dhTileDraw(T); }
  DHX.tdirty = 0;
  if (DH_FOTO && (cx < 0 || cy < 0 || cx + VW > DHW || cy + VH > DHH)) for (let k = 0; k < 4; k++) { const [bx, by, bw, bh] = DH_LADO(k); if (bx - cx > VW || bx + bw < cx || by - cy > VH || by + bh < cy) continue; const im = dhBorde(k); c.drawImage(im, bx - cx, by - cy, bw, bh); }
  if (W && W.t > 1.2) dhOlaDraw(c, W, cx, cy);
  // bloques especiales: el núcleo late y la veta de oro destella
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const id of DH_SPC) { const ch = DH_C[id]; if (!ch.alive || !ch.sp) continue; const x = ch.x - cx, y = ch.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) continue;
    if (ch.sp === 1) { const p = 0.5 + 0.5 * Math.sin(t * 4.5 + ch.seed), r = ch.r * (1.3 + 0.4 * p); c.globalAlpha = 0.3 + 0.4 * p; c.drawImage(dhGlow(DHV.ice.bomb), x - r, y - r, r * 2, r * 2); }
    else { const ph = t * 0.7 + (ch.seed % 97) / 97, gl = ph % 1; c.globalAlpha = 0.22; c.drawImage(dhGlow('253,224,71'), x - ch.r, y - ch.r, ch.r * 2, ch.r * 2);
      if (gl < 0.16) { const f = gl / 0.16, sz = 24 * Math.sin(f * Math.PI), q = Math.floor(ph); c.globalAlpha = 0.95; c.save(); c.translate(x + (srnd(ch.seed, q) - 0.5) * ch.rin, y + (srnd(ch.seed, q + 7) - 0.5) * ch.rin); c.rotate(f * 1.4); c.drawImage(dhStar(), -sz / 2, -sz / 2, sz, sz); c.restore(); } } }
  c.restore();
  dhSecFrozenDraw(cx, cy, t);
  // trozos golpeados: brillan y tiemblan un instante
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const ch of DHX.hits) { const f = ch.hitT / 0.16; c.globalAlpha = f * 0.55; c.fillStyle = DHV.ice.hit; dhPoly(c, ch.inner, -cx + Math.cos(ch.hitA) * f * 1.5, -cy + Math.sin(ch.hitA) * f * 1.5); c.fill(); }
  for (const F of DHX.flashes) { const f = F.t / F.T, ch = F.c, s = 1 + f * 0.35; c.globalAlpha = (1 - f) * 0.95; c.fillStyle = '#ffffff'; c.beginPath(); ch.poly.forEach(([x, y], k) => { const px = ch.x + (x - ch.x) * s - cx, py = ch.y + (y - ch.y) * s - cy; k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); c.fill(); }
  c.restore();
  // abanico: los carriles por donde saldrán los disparos
  if (B && B.hp > 0 && !(B.intro > 0) && B.nk === 0 && B.atkT < 1.15 && me && !me.dead) { const n = 5 + B.ph * 2, a0 = Math.atan2(me.y - B.y + 30, me.x - B.x), f = 1 - B.atkT / 1.15; for (let q = 0; q < n; q++) { const a = a0 + (q - (n - 1) / 2) * 0.16, X = B.x - cx + Math.cos(a) * 44, Y = B.y - 30 - cy + Math.sin(a) * 44; if (DHX.bw === 2) dhSombraCarril(c, X, Y, a, 430, 19, 0.62 + 0.2 * f); else efCarril(c, X, Y, a, 430, 14, 1, '16,4,10', 0.5 + 0.35 * f); efCarril(c, X, Y, a, 420, 10, f, dhAvisoCol(), 1); } }
  // avisos de las púas del Rey Hielo
  const Bo_ = DHV.boss; for (const k of DHX.spk) { const x = k.x - cx, y = k.y - cy, f = Math.min(1, k.t / k.T);
    if (!k.done) { c.globalAlpha = 1; c.drawImage(cdSoft('16,2,8'), x - k.r * 1.5, y - k.r * 1.5, k.r * 3, k.r * 3); c.drawImage(cdSoft('16,2,8'), x - k.r * 1.3, y - k.r * 1.3, k.r * 2.6, k.r * 2.6); efPonAviso(c, x, y, k.r, f, dhAvisoCol(), t * 0.8 + k.x); }
    else { const g = Math.min(1, (k.t - k.T) / 0.1), out = Math.max(0, (k.t - k.T - 0.45) / 0.25); c.save(); c.globalAlpha = 1 - out;
      if (DHX.bw === 2) { for (let q = 0; q < 7; q++) { const a = q * TAU / 7 + srnd(q, k.x), d = q ? k.r * (0.45 + srnd(q, k.y) * 0.4) : 0; efLlama(c, x + Math.cos(a) * d, y + Math.sin(a) * d, k.r * (q ? 0.9 : 1.5) * g, t * 1.7 + q * 0.31, q); } c.restore(); continue; }   // en el Reino de Fuego brota lava ardiendo
      const H = Bo_.shot === 'shard' ? artGet('fx-hielo') : dhTono('fx-hielo', DHX.bw === 1 ? '#4fd66a' : '#a06bff', 520, 320); if (H) { const n = (H.naturalWidth || H.width) / 520; for (let q = 0; q < 8; q++) { const a = q * TAU / 8 + srnd(q, k.x) * 0.5, L = k.r * (0.8 + srnd(q, k.y) * 0.5) * g; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(H, (q & 1) * 260 * n, (q >> 1 & 1) * 160 * n, 260 * n, 160 * n, -L * 0.1, -L * 0.36, L * 1.15, L * 0.72); c.restore(); } c.restore(); continue; }
      for (let q = 0; q < 9; q++) { const a = q * TAU / 9 + srnd(q, k.x) * 0.5, d = q ? k.r * (0.35 + srnd(q, k.y) * 0.45) : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, hh = (14 + srnd(q, 3) * 10) * g;
        c.fillStyle = 'rgba(10,30,60,.35)'; c.beginPath(); c.moveTo(px - 6, py); c.lineTo(px + hh * 0.5, py + hh * 0.35); c.lineTo(px + 6, py); c.fill();
        c.fillStyle = DHV.boss.kf; c.strokeStyle = DHV.boss.ks; c.lineWidth = 1.3; c.beginPath(); c.moveTo(px - 6, py + 2); c.lineTo(px, py - hh); c.lineTo(px + 6, py + 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(px - 4, py + 1); c.lineTo(px, py - hh); c.lineTo(px - 0.5, py + 1); c.fill(); }
      c.restore(); } }
}
function dhPoly(c, pts, ox, oy) { c.beginPath(); for (let k = 0; k < pts.length; k++) { const p = pts[k]; k ? c.lineTo(p[0] + ox, p[1] + oy) : c.moveTo(p[0] + ox, p[1] + oy); } c.closePath(); }
function dhSpring(cx, cy, t) {   // reino derretido: flores que se mecen y mariposas
  const c = ctx; c.save();
  for (let k = 0; k < 40; k++) { const x = (srnd(k, 1) * DHW) - cx, y = (srnd(k, 2) * DHH) - cy; if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue; const a = t * 2 + k, bx = x + Math.sin(a) * 30, by = y + Math.cos(a * 0.7) * 20, fl = Math.abs(Math.sin(t * 12 + k));
    ftMari(c, bx, by, Math.atan2(Math.sin(a * 0.7) * -14, Math.cos(a) * 30), 6.5, t, k, ['#fbcfe8', '#fde68a', '#bfdbfe', '#ddd6fe'][k % 4], ['#db2777', '#d97706', '#2563eb', '#7c3aed'][k % 4]); }
  c.restore();
}
// dibujo: ayudantes, pedazos, mobs liberados (después de los enemigos, antes de los jugadores)
function dhWorld(cx, cy) {
  const c = ctx, t = DHX.t;
  dhRevDraw(cx, cy, t);
  // sombras del jefe
  const B = DHX.boss; if (B && B.hp > 0) { c.save(); c.globalAlpha = 0.35; c.fillStyle = '#0b1e33'; c.beginPath(); c.ellipse(B.x - cx, B.y - cy + 8, 42, 16, 0, 0, TAU); c.fill(); c.restore(); }
  for (const h of DHX.hs) dhHelperDraw(h, cx, cy, t);
  // pedazos de hielo: sombra en el suelo y el pedazo a su altura
  const lado = (q, k, d) => { c.beginPath(); q.forEach(([px, py], i) => i ? c.lineTo(px * k + d, py * k + d) : c.moveTo(px * k + d, py * k + d)); c.closePath(); };
  for (const s of DHX.shards) { const x = s.x - cx, y = s.y - cy; if (x < -30 || y < -40 || x > VW + 30 || y > VH + 30) continue; const fa = Math.min(1, s.l / 0.35), fl = s.z > 1 ? Math.cos(s.rot * 1.7 + (s.ox || s.vr)) : 1, k = 0.4 + 0.6 * Math.abs(fl), gr = s.ox ? 5 : 2.4;
    if (s.ox && !s.j) { s.j = 1; const [o, a, b] = s.pts, R = clamp(Math.sqrt(Math.abs((a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]))) * 0.62, 5, 17), n = 5 + (srnd(s.ox | 0, 70) * 3 | 0), q0 = Math.atan2(b[1] - a[1], b[0] - a[0]); s.pts = Array.from({ length: n }, (_, i) => { const q = q0 + (i + 0.7 * srnd(i + (s.ox | 0), 71)) / n * TAU, m = R * (0.72 + 0.42 * srnd(i + (s.oy | 0), 72)); return [Math.cos(q) * m * 1.15, Math.sin(q) * m * 0.88]; }); }   // cascote de varias caras, no un triángulo
    c.save(); c.translate(x + 2, y + 2); c.scale(1, k); c.rotate(s.rot); c.globalAlpha = 0.34 * fa; c.fillStyle = '#0b1420'; lado(s.pts, 0.94, 0); c.fill(); c.restore();
    // canto oscuro, cara y filo de luz: el pedazo tiene grosor y voltea en el aire
    c.save(); c.translate(x, y - s.z); c.globalAlpha = fa; c.save(); c.translate(0, gr); c.scale(1, k); c.rotate(s.rot); c.fillStyle = s.cd || (s.cd = shade(DHV.ice.chips[1], -0.36)); lado(s.pts, 1, 0); c.fill(); c.translate(0, 0); c.restore();
    c.scale(1, k); c.rotate(s.rot); c.fillStyle = DH_FOTO && s.ox ? dhPatron(-s.ox, -s.oy) : s.col; lado(s.pts, 1, 0); c.fill(); c.fillStyle = fl < 0 ? (s.cb || (s.cb = `rgba(${efRGB(DHV.ice.chips[1])},.55)`)) : `rgba(255,255,255,${(0.32 * Math.max(0, Math.sin(s.rot * 1.7 + (s.ox || 0) + 0.6))).toFixed(2)})`; c.fill();
    if (s.hl !== null) { c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.1; c.stroke(); }
    c.restore(); }
}
function dhBossDraw(x, y, a, t, k) {   // el jefe del reino (ORGALORG tiene su propio dibujo)
  const Bo = DHV.boss; if (Bo.id === 'orgalorg') { ctx.save(); ctx.translate(x, y); ctx.scale(0.66 * k + 0.1, 0.66 * k + 0.1); drawOrgalorg(0, 0, t, { angle: a }); ctx.restore(); return; }
  drawAvatar(charById(Bo.id), x, y, a, { t, scale: Bo.sc * (k < 1 ? 0.8 : 1) });
}
const DH_TONO = {}; function dhTono(n, col, w, h) {   // la misma hoja con otro color, sin perder sus luces y sombras
  const k = n + col; if (DH_TONO[k]) return DH_TONO[k]; const im = artGet(n); if (!im || !im.naturalWidth) return null; const cv = dhCv(w, h), g = cv.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'color'; g.fillStyle = col; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, w, h); return (DH_TONO[k] = cv);
}
function dhObsidiana() {   // el cubo oscurecido hasta el negro violáceo, con sus brillos y las aristas al rojo
  if (DH_TONO._obs) return DH_TONO._obs; const a = dhTono('fx-cubo', '#4a3a58', 640, 160); if (!a) return null; const cv = dhCv(640, 160), g = cv.getContext('2d'); g.drawImage(a, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(a, 0, 0); g.fillStyle = '#6a5a78'; g.fillRect(0, 0, 640, 160);
  g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(255,120,40,.75)'; g.lineWidth = 2; g.lineCap = 'round'; for (let q = 0; q < 5; q++) { let X = i * 160 + 40 + srnd(i * 5 + q, 61) * 80, Y = 40 + srnd(i * 5 + q, 62) * 80; g.beginPath(); g.moveTo(X, Y); for (let k = 0; k < 3; k++) { X += (srnd(i * 15 + q * 3 + k, 63) - 0.5) * 38; Y += (srnd(i * 15 + q * 3 + k, 64) - 0.5) * 38; g.lineTo(X, Y); } g.stroke(); } }
  g.globalCompositeOperation = 'destination-in'; g.drawImage(a, 0, 0); return (DH_TONO._obs = cv);
}
function dhCube(c, x, y, r, f) {   // cubo (de hielo, caramelo, obsidiana o sombra) encima de alguien atrapado
  const im = DHX.bw % 4 === 0 ? artGet('fx-cubo') : DHX.bw === 2 ? dhObsidiana() : dhTono('fx-cubo', DHX.bw === 1 ? '#ff5fb0' : DHV.boss.cube[0], 640, 160); if (im) { const n = (im.naturalHeight || im.height), i = Math.abs(Math.round(x * 0.013 + r)) % 4; c.save(); c.globalAlpha = 0.86 * f; c.drawImage(im, i * n, 0, n, n, x - r * 1.45, y - r * 1.45, r * 2.9, r * 2.9); c.restore(); return; }
  c.save(); c.globalAlpha = 0.72 * f; c.fillStyle = DHV.boss.cube[0]; c.strokeStyle = DHV.boss.cube[1]; c.lineWidth = 2; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, 5); c.fill(); c.stroke();
  c.globalAlpha = 0.85 * f; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r + 4, y - r + 10); c.lineTo(x - r + 4, y - r + 4); c.lineTo(x - r + 12, y - r + 4); c.stroke();
  c.strokeStyle = 'rgba(30,80,140,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + r * 0.2, y - r); c.lineTo(x, y - r * 0.2); c.lineTo(x + r * 0.4, y + r * 0.3); c.stroke(); c.restore();
}
function dhHelperDraw(h, cx, cy, t) {
  const H = dhHelpDef(h), ch = charById(h.fr || H.id), x = h.x - cx, y = h.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) return;
  const c = ctx, fx = H.fx, lunge = h.act > 0 && (fx === 'pick' || fx === 'smash' || fx === 'slash') ? Math.sin(Math.min(1, h.act / 0.25) * Math.PI) * 5 : 0, sc = (ch.id === 'kaiju' ? 0.5 : 0.9) * (1 + h.pop * 0.35);
  if (fx === 'spin' && h.act > 0) {   // tornado de fuego de Kai
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.8; c.drawImage(dhGlow('251,146,60'), x - 40, y - 40, 80, 80);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; for (let k = 0; k < (dhFew() ? 6 : 11); k++) { const q = t * 13 + k * 2.4, R = 14 + (k % 4) * 6; efLlama(c, x + Math.cos(q) * R, y + Math.sin(q) * R, 17, t * 1.6 + srnd(k, 2951), q + 1.57); } for (let k = 0; k < 2; k++) efTajo(c, x, y, 38, t * 14 + k * 3.14, 2.4, 1, 0.2, '#ff9a3c', 0.7);
    c.restore(); if (Math.random() < 0.5) dhP(h.x + rand(-24, 24), h.y + rand(-24, 24), rand(-30, 30), rand(-60, -20), 0.35, 9, 3, '251,146,60', true, { drag: 2 }); }
  drawAvatar(ch, x + Math.cos(h.a) * lunge, y + Math.sin(h.a) * lunge, h.a, { t: t + (h.i + 2) * 1.7, scale: sc, moving: !!h.walk });
  if (fx === 'drill' && h.act > 0) {   // taladro que gira delante
    c.save(); c.translate(x + Math.cos(h.a) * 22, y + Math.sin(h.a) * 22); c.rotate(h.a);
    tlDrill(c, -4, 34, 20, t * 26, 0.6);
    c.restore(); }
  if (h.cube) dhCube(c, x, y, 20, Math.min(1, h.ice > 0 ? 1 : 0));
  if (me && Math.hypot(me.x - h.x, me.y - h.y) < 110 && !h.fr) { const n = dhLv(h.i); c.save(); c.font = '700 11px Segoe UI'; c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect(x - 20, y + 22, 40, 15, 7); c.fill(); c.fillStyle = '#bbf7d0'; c.fillText(`Nv. ${n}`, x, y + 33); c.restore(); }
}
// dibujo: por encima de todo (partículas, rayos, carámbanos, el jefe, textos)
function dhAir(cx, cy) {
  const c = ctx, t = DHX.t;
  for (const S of DHX.shots) { const f = S.t / S.T;
    if (S.kind === 'slash') { const cu = S.a + (Math.min(1, f * 1.7) * 1.8 - 0.9) * S.dir; if (!efTajo(c, S.x - cx, S.y - cy, 52 + f * 10, cu, 0.4 + 1.5 * Math.min(1, f * 1.7), S.dir, f, ({ '#e2e8f0': '#c9d6ea', '#a5b4fc': '#8b9bff' })[S.h && dhHelpDef(S.h).col] || '#ffc93c', 1)) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - f; c.strokeStyle = '#fde68a'; c.lineWidth = 6 * (1 - f) + 2; const a0 = S.a - 0.9 * S.dir, a1 = S.a + (f * 1.8 - 0.9) * S.dir; c.beginPath(); c.arc(S.x - cx, S.y - cy, 42 + f * 12, Math.min(a0, a1), Math.max(a0, a1)); c.stroke(); c.restore(); } }
    else if (S.kind === 'arm') { const h = S.h, ext = Math.sin(Math.min(1, f) * Math.PI), x1 = h.x + (S.x1 - h.x) * ext, y1 = h.y + (S.y1 - h.y) * ext; const ax = h.x - cx, ay = h.y - cy, bx = x1 - cx, by = y1 - cy, an = Math.atan2(by - ay, bx - ax), om = Math.sin(t * 34) * 7 * ext, mx = (ax + bx) / 2 - Math.sin(an) * om, my = (ay + by) / 2 + Math.cos(an) * om, br = (dx, dy, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax + dx, ay + dy); c.quadraticCurveTo(mx + dx, my + dy, bx + dx, by + dy); c.stroke(); }; if (h.fr === 'cadena') { efCadena(c, ax, ay, bx, by, 13, t); efArma(c, 'kunai', bx + Math.cos(an) * 8, by + Math.sin(an) * 8, 34, an); continue; } c.save(); c.lineCap = 'round'; br(4, 7, 11, 'rgba(0,0,0,.28)'); br(0, 0, 11, '#8a4a10'); br(0, 0, 8.4, '#e8921a'); br(-0.8, -1.2, 5, '#ffb938'); br(-1.4, -2.2, 1.6, 'rgba(255,244,205,.8)'); c.restore(); drawFist(bx, by, an, 11 + ext * 5, '#f5a623'); } }
  for (const B of DHX.beams) { const h = B.h, x0 = h.x + Math.cos(h.a) * 22 - cx, y0 = h.y + Math.sin(h.a) * 22 - cy, at = B.kind === 'atomic', col = at ? '96,165,250' : '253,224,71';
    if (B.t < B.ch) { const f = B.t / B.ch; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + f * 0.5; const r = 10 + f * 22; c.drawImage(dhGlow(col), x0 - r, y0 - r, r * 2, r * 2); c.restore(); efBola(c, x0, y0, 4 + f * 9, at ? '#4f8dff' : '#ffd23c', 1, t * 3, h.i || 0); continue; }
    const f = (B.t - B.ch) / (B.T - B.ch), wq = B.w * (f < 0.1 ? f / 0.1 : f > 0.85 ? (1 - f) / 0.15 : 1) * (1 + Math.sin(t * 50) * 0.06);
    if (efChorro(c, x0, y0, h.a, B.L, wq * 0.9, 1, at ? '#4f8dff' : '#ffd23c')) continue;
    c.save(); c.translate(x0, y0); c.rotate(h.a); c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.45; c.fillStyle = `rgb(${col})`; c.beginPath(); c.roundRect(0, -wq * 1.4, B.L, wq * 2.8, wq); c.fill();
    c.globalAlpha = 0.9; c.fillStyle = at ? '#bfdbfe' : '#fef9c3'; c.beginPath(); c.roundRect(0, -wq * 0.7, B.L, wq * 1.4, wq * 0.7); c.fill();
    c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(0, -wq * 0.3, B.L, wq * 0.6, wq * 0.3); c.fill();
    c.drawImage(dhGlow(col), -wq * 2, -wq * 2, wq * 4, wq * 4); c.drawImage(dhGlow(col), B.L - wq * 2.5, -wq * 2.5, wq * 5, wq * 5);
    c.restore(); }
  for (const b of DHX.bolts) { const f = b.t / b.T, x = b.x - cx, y = b.y - cy, x0 = b.x0 !== undefined ? b.x0 - cx : x + 30, y0 = b.y0 !== undefined ? b.y0 - cy : y - 320, rn = dhRng(b.seed + (b.t * 30 | 0));
    efRelamp(c, x0, y0, x, y, b.ice ? '125,211,252' : '120,175,255', (b.seed % 997) + (b.t * 24 | 0), 1 - f, 4.5, 22, 3); c.globalAlpha = 1; if (OPT.fx !== 'bajo') continue;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - f; c.lineJoin = 'round';
    for (const [w, col] of [[7, b.ice ? 'rgba(125,211,252,.5)' : 'rgba(147,197,253,.5)'], [2.5, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); for (let s = 1; s < 8; s++) { const k = s / 8; c.lineTo(x0 + (x - x0) * k + (rn() - 0.5) * 34, y0 + (y - y0) * k + (rn() - 0.5) * 14); } c.lineTo(x, y); c.stroke(); }
    c.drawImage(dhGlow('191,219,254'), x - 40, y - 40, 80, 80); c.restore(); }
  // partículas
  for (const p of DHX.parts) { const x = p.x - cx, y = p.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) continue; const k = p.l / p.L, r = p.r1 + (p.r - p.r1) * k;
    if (p.c === 'star') { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k * 1.5); c.translate(x, y); c.rotate(p.rot || 0); const s = (p.r * (0.4 + 0.6 * Math.sin(k * Math.PI))) * 2; c.drawImage(dhStar(), -s / 2, -s / 2, s, s); c.restore(); continue; }
    if (p.c === 'steam' || p.c === 'mist') { efBocanada(c, x, y, r, 1 - k, '#eaf4ff', k * (p.c === 'mist' ? 0.55 : 0.42), p.sd === undefined ? (p.sd = srnd(p.L * 1e4, 3) * 6) : p.sd); continue; }
    if (p.c === 'dust') { efBocanada(c, x, y, r, 1 - k, DHV.floor.mini, k * 0.5, p.sd === undefined ? (p.sd = srnd(p.L * 1e4, 3) * 6) : p.sd); continue; }
    if (p.add) c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, k * 1.6); c.drawImage(dhGlow(p.c), x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = 'source-over'; }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  for (const R of DHX.rings) { const k = 1 - R.l / R.L, r = R.r0 + (R.r1 - R.r0) * (1 - (1 - k) * (1 - k)); if (R.c === 'rgba(0,0,0,.35)' || efOnda(c, R.x - cx, R.y - cy, r, Math.min(0.94, k), R.c, (1 - k) * 0.8, dhFew())) continue; c.globalAlpha = (1 - k) * 0.9; c.strokeStyle = R.c; c.lineWidth = R.w * (1 - k * 0.5); efCirc(c, R.x - cx, R.y - cy, r); }
  c.globalAlpha = 1;
  // carámbanos del Rey Hielo
  { const Bo = DHV.boss; for (const s of DHX.ishards) { c.save(); c.translate(s.x - cx, s.y - cy); c.rotate(s.a); c.globalAlpha = 0.75; c.drawImage(cdSoft('10,4,24'), -30, -26, 60, 52); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5;
    if (Bo.shot === 'orb') { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; for (let q = 3; q > 0; q--) { c.globalAlpha = 0.5 - q * 0.12; c.drawImage(cdSoft(Bo.sg), -q * 13 - 13, -13 + q, 26, 26 - q * 2); } c.globalAlpha = 1; c.fillStyle = '#0d0618'; c.beginPath(); c.arc(0, 0, 17.5, 0, TAU); c.fill(); if (efBola(c, 0, 0, 15, `rgb(${Bo.sg})`, 1, -s.a + t * 2, s.a)) { c.restore(); continue; } }
    if (Bo.shot === 'orb') { c.globalAlpha = 0.8; c.drawImage(dhGlow(Bo.sg), -24, -24, 48, 48); c.globalAlpha = 0.5; c.drawImage(dhGlow(Bo.sg), -40, -10, 40, 20); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.fillStyle = Bo.sf; c.strokeStyle = Bo.ss; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2, -2, 2.4, 0, TAU); c.fill(); c.restore(); continue; }
    c.drawImage(dhGlow(Bo.sg), -34, -22, 68, 44); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; { const H = artGet('fx-hielo'); if (H) { const q = (H.naturalWidth || H.width) / 520; c.drawImage(H, 0, 0, 260 * q, 160 * q, -42, -25, 80, 49); c.restore(); continue; } }
    c.fillStyle = Bo.sf; c.strokeStyle = Bo.ss; c.lineWidth = 1.5; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -5); c.lineTo(-6, 0); c.lineTo(-10, 5); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
  // el Rey Hielo
  const B = DHX.boss; if (B && (B.hp > 0 || (DHX.win && DHX.win.t < 0.15))) { const fly = B.intro > 0 ? 0 : Math.sin(t * 2.4) * 6, x = B.x - cx, y = B.y - cy - 30 + fly;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4); c.drawImage(dhGlow(DHV.boss.glow), x - 70, y - 70, 140, 140); c.restore();
    c.save(); if (B.intro > 0) c.globalAlpha = clamp(1 - (B.intro - 1.8) / 1.4, 0, 1); dhBossDraw(x, y, B.a, t, 1); c.restore();
    if (B.fl > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = B.fl * 5; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill(); c.restore(); } }
  if (DHX.win && DHX.win.t < 4 && me) { const W = DHX.win, f = W.t / 4, x = W.x - cx + Math.sin(W.t * 9) * 8, y = W.y - cy - 30 - f * f * 900; c.save(); c.globalAlpha = 1 - f; dhBossDraw(x, y, -Math.PI / 2, t, 0.8); c.restore(); }
  // tú congelado
  if (DHX.libre > 0 && !(DHX.frz > 0) && me) efBurbuja(c, me.x - cx, me.y - cy, 30 + 2 * Math.sin(t * 9), `rgb(${DHV.boss.glow})`, Math.min(1, DHX.libre * 2.5) * 0.85, t);   // tregua al soltarte
  if (DHX.frz > 0 && me) dhCube(c, me.x - cx, me.y - cy, 24, Math.min(1, DHX.frz * 3));
  // flecha hacia el hielo que queda
  if (DHX.arrow && me) { const a = Math.atan2(DHX.arrow[1] - me.y, DHX.arrow[0] - me.x), r = 54 + Math.sin(t * 6) * 4; c.save(); c.translate(me.x - cx + Math.cos(a) * r, me.y - cy + Math.sin(a) * r); c.rotate(a); c.fillStyle = '#e0f2fe'; c.strokeStyle = '#0c2236'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.lineTo(-6, -9); c.lineTo(-2, 0); c.lineTo(-6, 9); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  // textos que flotan
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const T of DHX.texts) { const k = T.l / T.L, sc = k > 0.85 ? 1 + (k - 0.85) * 3 : 1; c.globalAlpha = Math.min(1, k * 2.5) * (DHX.combo >= 3 && !T.f && Math.abs(T.x - cx - VW / 2) < 150 ? clamp((T.y - cy - 118) / 40, 0, 1) : 1); c.font = `800 ${Math.round(T.z * sc)}px Segoe UI, sans-serif`; c.strokeStyle = 'rgba(6,16,30,.9)'; c.lineWidth = 4; c.strokeText(T.s, (T.f ? T.f.x : T.x) - cx, (T.f ? T.f.y - 128 : T.y) - cy); c.fillStyle = T.c; c.fillText(T.s, (T.f ? T.f.x : T.x) - cx, (T.f ? T.f.y - 128 : T.y) - cy); }
  c.restore();
}

// ---------------------------------------------------------------- marcador (HUD)
let DH_MINI = null;
const DH_MS = 0.2;   // tamaño del plano respecto al mundo cuando hay fotografía
function dhMiniPoly(g, c, z = 1) { const q = c.poly; g.moveTo(q[0][0] * DH_MS * z, q[0][1] * DH_MS * z); for (let k = 1; k < q.length; k++) g.lineTo(q[k][0] * DH_MS * z, q[k][1] * DH_MS * z); g.closePath(); }
function dhMiniCell(c) {
  if (!DH_MINI) return; const g = DH_MINI.getContext('2d'), M = DHV.ice.mini;
  if (DH_MINI.foto) { if (c.alive || c.castle) return; g.save(); g.beginPath(); dhMiniPoly(g, c); g.fillStyle = DH_MINI.foto; g.fill(); g.strokeStyle = DH_MINI.foto; g.lineWidth = 1; g.stroke(); g.restore(); return; }
  const i = c.id % DH_GW, j = (c.id / DH_GW) | 0; g.fillStyle = c.castle ? DHV.cas.mid : c.alive ? (c.sp === 1 ? `rgb(${DHV.ice.bomb})` : c.sp === 2 ? '#fbbf24' : dhCol(dhMix(M[0], M[1], c.rank))) : DHV.floor.mini; g.fillRect(i * 2, j * 2, 2, 2);
}
function dhMiniAll() {   // plano del reino: el suelo en pequeño y, encima, el hielo que queda con su sombra
  const h = DH_FOTO && artGet('hielo-' + DHX.bw), s = DH_FOTO && artGet('suelo-' + DHX.bw);
  if (!h || !s) { DH_MINI = DH_MINI || dhCv(DH_GW * 2, DH_GH * 2); for (const c of DH_C) dhMiniCell(c); return; }
  const W = Math.round(DHW * DH_MS), H = Math.round(DHH * DH_MS), su = dhCv(W, H), q = su.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s, 0, 0, W, H); q.fillStyle = 'rgba(255,255,255,.1)'; q.fillRect(0, 0, W, H);
  DH_MINI = dhCv(W, H); const g = DH_MINI.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(su, 0, 0); g.save(); g.beginPath(); for (const c of DH_C) if (c.alive && !c.castle) dhMiniPoly(g, c); g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.fillStyle = `rgb(${DHV.ice.mini[0]})`; g.fill(); g.restore(); g.clip(); g.drawImage(h, 0, 0, W, H); { const M = DHV.ice.mini, G = g.createRadialGradient(DH_START.x * DH_MS, DH_START.y * DH_MS, 20, DH_START.x * DH_MS, DH_START.y * DH_MS, W * 0.8); G.addColorStop(0, `rgba(${M[0]},.55)`); G.addColorStop(1, `rgba(${M[1]},.62)`); g.fillStyle = G; g.fillRect(0, 0, W, H); } g.restore();
  for (const c of DH_C) if (c.alive && c.sp) { const x = c.x * DH_MS, y = c.y * DH_MS; g.fillStyle = 'rgba(8,12,22,.65)'; g.beginPath(); g.arc(x, y, 3.6, 0, TAU); g.fill(); g.fillStyle = c.sp === 1 ? `rgb(${DHV.ice.bomb})` : '#ffc93a'; g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); }
  { const M = dhCasMed(); g.drawImage(DH_CASTLE_SPR, (DH_CASTLE.x - M[0]) * DH_MS, (DH_CASTLE.y - M[1]) * DH_MS, M[2] * DH_MS, M[3] * DH_MS); } DH_MINI.foto = g.createPattern(su, 'no-repeat');
}
function dhDropIcon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(6, -2, 8, 3, 0, 8); c.bezierCurveTo(-8, 3, -6, -2, 0, -10); c.closePath();
  const D = DHV.ice.drop, g = c.createLinearGradient(-6, -8, 6, 8); g.addColorStop(0, D[0]); g.addColorStop(1, D[1]); c.fillStyle = g; c.fill(); c.strokeStyle = D[2]; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-2.5, -1, 1.5, 3, 0.4, 0, TAU); c.fill(); c.restore();
}
function dhHudTop() {   // panel de las gotas (arriba a la izquierda); devuelve dónde siguen las barras del personaje
  const c = ctx, hx = 16, hy = 18, pu = DHX.gotPulse;
  panel(hx - 6, hy - 6, 252, 60);
  dhDropIcon(c, hx + 14, hy + 16, 1.25 + pu * 0.35);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = pu > 0 ? `rgb(${224 + pu * 31 | 0},${242 + pu * 13 | 0},255)` : '#e0f2fe'; c.font = `800 ${Math.round(22 + pu * 3)}px Segoe UI, sans-serif`; c.fillText(dhFmt(DHS.gotas), hx + 34, hy + 23);
  c.font = '12.5px Segoe UI, sans-serif'; c.fillStyle = '#94a3b8'; const kt = dhTro(), rx = `+${dhFmt(DHX.rate)}/s`;
  const n = DHS.sec.split('').filter(q => q === '1').length; c.textAlign = 'right'; c.fillStyle = '#fde68a'; c.font = 'bold 12.5px Segoe UI, sans-serif'; const se = `${n}/${DH_SEC.length}`, sw = c.measureText(se).width; c.fillText(se, hx + 238, hy + 43); { const lib = 204 - sw - 24 - (kt ? (kt > 2 ? 9 : 11) + (kt - 1) * (kt > 2 ? 13.5 : 17) + 12 : 0), fs = c.fillStyle, fo = c.font; c.textAlign = 'left'; c.fillStyle = '#94a3b8'; c.font = '12.5px Segoe UI, sans-serif'; hudCabe(c.measureText('gotas · ' + rx).width <= lib ? 'gotas · ' + rx : rx, hx + 34, hy + 43, lib); c.textAlign = 'right'; c.fillStyle = fs; c.font = fo; } dhIcon(c, 'lupa', hx + 238 - sw - 13, hy + 39, 20);
  c.fillStyle = dhIsFire(P.c) ? '#fdba74' : '#cbd5e1'; c.fillText(P.c.name, hx + 238, hy + 20); if (dhIsFire(P.c)) dhIcon(c, DHV.wkI, hx + 238 - c.measureText(P.c.name).width - 13, hy + 15, 20);
  for (let i = 0; i < dhTro(); i++) dhIcon(c, DH_WORLDS[i].trophy[0], hx + 238 - sw - (dhTro() > 2 ? 33 : 38) - (dhTro() - 1 - i) * (dhTro() > 2 ? 13.5 : 17), hy + 39, dhTro() > 2 ? 16 : 19);
  c.textAlign = 'left';
  return hy + 64;
}
function dhHud() {   // centro y derecha
  const c = ctx, t = DHX.t, cxm = VW / 2;
  c.save(); c.textBaseline = 'alphabetic';
  // progreso o vida del Rey Hielo
  const B = DHX.boss, est = hudEst(), fila = est || (!MOBILE && VW <= 820), w = fila ? VW - (MOBILE ? 172 : 216) : Math.min(440, VW - 620 > 200 ? VW - 620 : Math.max(200, VW - 300)), x = fila ? 16 : cxm - w / 2, y = fila ? 86 : 20, xb = x + w / 2;   // en vertical y en ventanas estrechas, la barra va en una segunda fila: arriba no cabe entre las gotas y el plano
  const bAl = B && !DHS.done && !DHX.win ? hudTapa(B.x, B.y, 62, w) : DHX.win && !DHS.done ? clamp(1 - (DHX.win.t - 0.7) / 0.4, 0, 1) : 1; c.save(); c.globalAlpha = bAl; panel(x - 6, y - 6, w + 12, 44);   // si el jefe asoma por detrás, la barra se aclara y solo queda entero el nombre
  if (B && !DHS.done) { const f = B.intro > 0 ? 1 - B.intro / 3.2 : Math.max(0, B.hp / B.max); bar(x, y + 16, w, 14, f, `rgba(${DHV.boss.glow},${B.ph === 2 ? 1 : B.ph === 1 ? 0.8 : 0.6})`); c.fillStyle = 'rgba(255,255,255,.7)'; for (const m of [0.33, 0.66]) c.fillRect(x + w * m - 1, y + 16, 2, 14); c.restore();
    if (DHX.win) c.globalAlpha = bAl; c.textAlign = 'center'; c.fillStyle = '#e0f2fe'; c.font = 'bold 13px Segoe UI, sans-serif'; if (bAl < 0.98) { c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = 'rgba(6,14,28,.92)'; c.strokeText(`${DHV.boss.name} · ${dhFmt(Math.max(0, B.hp))}`, xb, y + 11); } c.fillText(DHX.win ? '¡Derrotado!' : `${DHV.boss.name} · ${dhFmt(Math.max(0, B.hp))}`, xb, y + 11); c.globalAlpha = 1; }
  else { c.restore(); const p = DHS.done ? 1 : dhProg(); bar(x, y + 16, w, 14, p, '#4ade80'); c.textAlign = 'center'; c.fillStyle = '#e2e8f0'; c.font = 'bold 13px Segoe UI, sans-serif'; const tx = DHS.done ? '¡Reino liberado!' : `${DHV.prog} · ${dhPct(p)}`; c.fillText(tx, xb + 11, y + 11); dhIcon(c, DHS.done ? 'tulipan' : DHV.icon, xb - c.measureText(tx).width / 2 - 4, y + 6, 22);
    if (!DHS.done) { c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(x + w * DH_END - 1, y + 14, 2, 18); } }
  // combo
  if (DHX.combo >= 3 && !DHX.wPop) { const k = clamp(1 - (DHX.t - DHX.comboT) / 1.5, 0, 1), sz = 20 + Math.min(16, DHX.combo / 12); c.textAlign = 'center'; c.globalAlpha = 0.45 + 0.55 * k; c.font = `900 ${Math.round(sz)}px Segoe UI, sans-serif`; c.lineJoin = 'round'; c.strokeStyle = 'rgba(6,16,30,.9)'; c.lineWidth = 5;
    const tx = `×${DHX.combo}`; c.strokeText(tx, cxm, y + 70); c.fillStyle = dhCmbCol(DHX.combo >= 100 ? '#f472b6' : DHX.combo >= 50 ? '#a78bfa' : DHX.combo >= 25 ? '#7dd3fc' : '#e0f2fe'); c.fillText(tx, cxm, y + 70);
    const cc = c.fillStyle, ga = c.globalAlpha; c.globalAlpha = 1; c.fillStyle = 'rgba(6,14,26,.86)'; c.strokeStyle = 'rgba(186,230,253,.45)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(cxm - 82, y + 77, 164, 26, 9); c.fill(); c.stroke(); c.font = '800 13px Segoe UI, sans-serif'; c.fillStyle = '#f8fafc'; c.fillText(`Combo · gotas +${Math.round(Math.min(1, DHX.combo / 100) * 100)} %`, cxm, y + 92); c.globalAlpha = ga; c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(cxm - 70, y + 97, 140, 3); c.fillStyle = cc; c.fillRect(cxm - 70, y + 97, 140 * k, 3); c.globalAlpha = 1; }
  if (DHX.cmbPop && !(DHX.frz > 0) && !dhCalla()) { const P2 = DHX.cmbPop, f = P2.t / 1.6, s = f < 0.15 ? 0.6 + f / 0.15 * 0.6 : f < 0.25 ? 1.2 - (f - 0.15) * 2 : 1; c.save(); c.globalAlpha = f > 0.75 ? (1 - f) / 0.25 : 1; { const Y0 = Math.max(VH * 0.3, y + 154 + (MOBILE ? 0 : DHX.toasts.length * 50)), jy = P ? P.y - cam.y : -999; c.translate(cxm, Math.abs(jy - Y0) < 105 ? jy + 118 : Y0); }   // si el cartel caería sobre ti, sale por debajo
    c.scale(s, s); c.rotate(-0.05); c.textAlign = 'center'; c.font = '900 38px Segoe UI, sans-serif'; c.lineJoin = 'round'; c.strokeStyle = '#0b1220'; c.lineWidth = 8; c.strokeText(P2.s, 0, 0); c.fillStyle = P2.c; c.fillText(P2.s, 0, 0); c.font = '800 15px Segoe UI'; c.lineWidth = 4; c.strokeText(`Combo de ${P2.n}`, 0, 24); c.fillStyle = '#fff'; c.fillText(`Combo de ${P2.n}`, 0, 24); c.restore(); }
  // avisos
  if (!dhCalla()) DHX.toasts.forEach((T, i) => {   // mientras sale el jefe, los avisos esperan: no lo tapan
    const k = T.l / T.L, a = k > 0.9 ? (1 - k) / 0.1 : k < 0.15 ? k / 0.15 : 1, lado = MOBILE || !!(DHX.boss || DHX.win), yy = y + (lado ? 104 : 112) + i * 50 - (1 - Math.min(1, (1 - k) / 0.1)) * 10; c.globalAlpha = a; c.font = 'bold 16px Segoe UI, sans-serif'; const tw = Math.max(c.measureText(T.t).width, (c.font = '12.5px Segoe UI, sans-serif', c.measureText(T.sub || '').width)) + 34, xm = lado ? 14 + tw / 2 + (T.ic ? 14 : 0) : cxm;   // con un jefe en pantalla (o al vencerlo), los avisos se van a la izquierda, bajo las gotas
    panel(xm - tw / 2, yy - 16, tw, 44); c.fillStyle = T.c; c.fillRect(xm - tw / 2, yy - 16, 4, 44); if (T.ic) dhIcon(c, T.ic, xm - tw / 2, yy + 6, 46); c.textAlign = 'center'; c.font = 'bold 16px Segoe UI, sans-serif'; c.fillText(T.t, xm, yy + 3); c.font = '12.5px Segoe UI, sans-serif'; c.fillStyle = '#cbd5e1'; c.fillText(T.sub || '', xm, yy + 21); c.globalAlpha = 1; });
  // minimapa
  if (DH_MINI) { const mw = MOBILE ? 116 : 160, mh = mw * DHH / DHW, mx = est ? VW - mw - 14 : MOBILE ? cxm + w / 2 + 20 : VW - mw - 14, my = est ? 84 : 14; panel(mx - 4, my - 4, mw + 8, mh + 8); c.save(); c.beginPath(); c.roundRect(mx, my, mw, mh, 7); c.clip(); c.imageSmoothingEnabled = !!DH_MINI.foto; c.drawImage(DH_MINI, mx, my, mw, mh); c.imageSmoothingEnabled = true; c.restore(); const sx = mw / DHW, sy = mh / DHH;
    { const x0 = Math.max(mx, mx + cam.x * sx), y0 = Math.max(my, my + cam.y * sy), x1 = Math.min(mx + mw, mx + (cam.x + VW) * sx), y1 = Math.min(my + mh, my + (cam.y + VH) * sy); c.lineWidth = 3; c.strokeStyle = 'rgba(8,12,22,.55)'; c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, 4); c.stroke(); c.lineWidth = 1.4; c.strokeStyle = '#ffffff'; c.stroke(); }
    for (const h of DHX.hs) { c.fillStyle = '#4ade80'; c.strokeStyle = 'rgba(4,20,10,.8)'; c.lineWidth = 1; c.beginPath(); c.arc(mx + h.x * sx, my + h.y * sy, 2.2, 0, TAU); c.fill(); c.stroke(); }
    for (const p of DHX.peng) { c.fillStyle = '#e9d5ff'; c.beginPath(); c.arc(mx + p.x * sx, my + p.y * sy, 1.4, 0, TAU); c.fill(); }
    if (B && B.hp > 0) { c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(mx + B.x * sx, my + B.y * sy, 4, 0, TAU); c.fill(); }
    c.fillStyle = '#fde047'; c.strokeStyle = '#000'; c.beginPath(); c.arc(mx + me.x * sx, my + me.y * sy, 3.5, 0, TAU); c.fill(); c.stroke(); }
  // controles al empezar (abajo, entre los recuadros de habilidad y munición)
  if (DHX.intro > 0 && !DHX.wPop && !B) { const a = Math.min(DHX.intro, clamp(DHX.t / 0.6, 0, 1)), l1 = MOBILE ? 'Joystick: moverte · Espadas (mantén): atacar' : 'WASD: moverte · Clic: atacar · Clic dcho.: habilidad', l2 = MOBILE ? 'Botones: habilidad, C y ulti · Carrito: tienda' : 'C: 2.ª habilidad · Q: ulti · Esc: pausa';
    c.globalAlpha = a; c.font = 'bold 14px Segoe UI, sans-serif'; const tw = Math.max(c.measureText(l1).width, c.measureText(l2).width) + 36, yy = est ? 180 : MOBILE ? 104 : tw > VW - 530 ? (fila ? 142 : 96) : VH - 82; panel(cxm - tw / 2, yy, tw, 62); c.textAlign = 'center'; c.fillStyle = '#e0f2fe'; c.fillText(l1, cxm, yy + 22); c.fillText(l2, cxm, yy + 42); c.font = '11.5px Segoe UI, sans-serif'; c.fillStyle = '#94a3b8'; c.fillText(`Rompe ${DHV.matA} y busca lo que esconde`, cxm, yy + 57); c.globalAlpha = 1; }
  if (DHX.frz > 0) { c.textAlign = 'center'; c.font = '900 22px Segoe UI, sans-serif'; c.lineWidth = 5; c.strokeStyle = '#0b1220'; c.lineJoin = 'round'; const s = 1 + Math.sin(t * 18) * 0.04; c.save(); c.translate(clamp(me.x - cam.x, 130, VW - 130), clamp(me.y - cam.y + 78, 60, VH - 150)); c.scale(s, s); c.strokeText('¡Pulsa para soltarte!', 0, 0); c.fillStyle = dhTrapCol(); c.fillText('¡Pulsa para soltarte!', 0, 0); c.restore(); }
  // rótulo del reino al llegar
  if (DHX.wPop) { const f = DHX.wPop.t / 3.6, el = DHX.wPop.t, a = f < 0.1 ? f / 0.1 : f > 0.8 ? (1 - f) / 0.2 : 1, k = Math.min(1, el / 0.3), col = DH_WT[DHS.world] || '#fff', b = efRGB(col), L = efLetra(DHV.name, col, true), z = Math.min((MOBILE ? 38 : 54) / 48, (VW - 90) / L.w), W = Math.min(VW * 0.94, Math.max(L.w * z, DHV.intro[1].length * 8.6) + 260) * (0.35 + 0.65 * (1 - Math.pow(1 - k, 3))), H = dhTro() ? 136 : 112;
    c.save(); c.globalAlpha = a; c.translate(cxm, me && me.y - cam.y < VH * 0.52 ? VH * 0.72 : VH * 0.32); c.textAlign = 'center'; c.lineJoin = 'round';   // si estás en la mitad de arriba, el rótulo sale por debajo
    { const G = c.createLinearGradient(-W / 2, 0, W / 2, 0); G.addColorStop(0, 'rgba(6,8,18,0)'); G.addColorStop(0.22, 'rgba(6,8,18,.74)'); G.addColorStop(0.78, 'rgba(6,8,18,.74)'); G.addColorStop(1, 'rgba(6,8,18,0)'); c.fillStyle = G; c.fillRect(-W / 2, -54, W, H); const F = c.createLinearGradient(-W / 2, 0, W / 2, 0); F.addColorStop(0, `rgba(${b},0)`); F.addColorStop(0.3, `rgba(${b},.95)`); F.addColorStop(0.7, `rgba(${b},.95)`); F.addColorStop(1, `rgba(${b},0)`); for (const y1 of [-54, H - 54]) { c.fillStyle = F; c.fillRect(-W / 2, y1 - 1, W, 2); } c.save(); c.translate(0, H - 54); c.rotate(Math.PI / 4); c.fillStyle = '#0a0c16'; c.fillRect(-6.5, -6.5, 13, 13); c.fillStyle = col; c.fillRect(-4.2, -4.2, 8.4, 8.4); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-4.2, -4.2, 4.2, 4.2); c.restore(); }   // la misma cinta que el resto de los carteles
    c.drawImage(cdSoft('6,8,18'), -56, -110, 112, 112); dhIcon(c, DHV.icon, 0, -58, 64); c.font = '800 13px Segoe UI, sans-serif'; c.fillStyle = '#cbd5e1'; c.strokeStyle = 'rgba(4,5,12,.85)'; c.lineWidth = 3.4; const n = `Reino ${DHS.world + 1} de ${DH_WORLDS.length}`; c.strokeText(n, 0, -16); c.fillText(n, 0, -16);
    { const e = z * (k < 1 ? 1.7 - 0.7 * rkBack(k) : 1); c.save(); c.translate(0, 13); c.scale(e, e); c.imageSmoothingQuality = 'high'; c.drawImage(L.c, -L.c.width / 2, -L.c.height / 2 - 1); c.restore(); }
    c.font = '600 16px Segoe UI, sans-serif'; c.strokeText(DHV.intro[1], 0, 50); c.fillStyle = '#f2f5fb'; c.fillText(DHV.intro[1], 0, 50);
    if (dhTro()) { const tt = `Fuerza ×${String(Math.round(dhTroStr() * 100) / 100).replace('.', ',')}`; c.font = '700 13px Segoe UI, sans-serif'; const nt = dhTro(), x0 = -(nt * 24 + c.measureText(tt).width) / 2; c.textAlign = 'left'; c.strokeText(tt, x0 + nt * 24 + 4, 69); c.fillStyle = '#fde68a'; c.fillText(tt, x0 + nt * 24 + 4, 69); for (let i = 0; i < nt; i++) dhIcon(c, DH_WORLDS[i].trophy[0], x0 + 11 + i * 24, 64, 25); }
    c.restore(); }
  // gotas que vuelan al marcador
  const gx = 30, gy = 34;
  for (const D of DHX.drops) { if (D.t < 0) continue; const f = D.t / D.T, e = f * f * (3 - 2 * f), mx2 = (D.x0 + gx) / 2 + D.bx, my2 = Math.min(D.y0, gy) + D.by, px = (1 - e) * (1 - e) * D.x0 + 2 * (1 - e) * e * mx2 + e * e * gx, py = (1 - e) * (1 - e) * D.y0 + 2 * (1 - e) * e * my2 + e * e * gy, va = clamp((0.93 - f) / 0.2, 0, 1) * (1 - 0.86 * clamp(Math.min(px - 40, 272 - px, 86 - py) / 16, 0, 1)) * (dhCalla() || DHX.toasts.length ? 0.3 : 1);   // con un cartel en pantalla apenas se ven; se apagan antes de llegar a la cifra
   
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6 * va; c.drawImage(dhGlow(DHV.ice.dropG), px - 12, py - 12, 24, 24); c.globalCompositeOperation = 'source-over'; c.globalAlpha = va; dhDropIcon(c, px, py, 0.55 + (1 - f) * 0.45); }
  c.restore(); c.textAlign = 'left';
}

// ---------------------------------------------------------------- entrar, jugar y salir
function dhPanelW() { return DHX.on && !MOBILE && $('dhShop') && $('dhShop').classList.contains('show') ? $('dhShop').offsetWidth || 330 : 0; }
function dhApplyUps(Q) { Q.rateMult *= 1 + 0.07 * dhUp('rapidez'); const L = dhUp('recarga'); Q.cdMult *= Math.pow(0.94, L); Q.ultMult *= 1 + 0.06 * L; Q.evoSec = true; Q.secCd = 0; }
function dhClearFx() { for (const k of ['parts', 'shards', 'flashes', 'drops', 'texts', 'rings', 'toasts', 'bolts', 'beams', 'shots', 'mobs', 'revs', 'ishards', 'spk', 'booms']) DHX[k].length = 0; DHX.hits.clear(); DHX.act.clear(); }
function dhRun() {   // partida del motor dentro del Reino Helado (como newGame, pero sin tocar tu personaje de la base)
  const ch = dhChar(); DHS.char = ch.id;
  lobbyPanel = null; lobbyAnim = null; curBiome = 'helado'; curEra = 'oficina'; setWorldSize();
  for (const c of DH_C) c.e = null; DHX.act.clear();
  let [px, py] = dhNearFree(DHS.px || DH_START.x, DHS.py || DH_START.y - 30, 18);
  P = me = makePlayer(ch, px, py); P.autoAim = autoAimOn; initPlayerExtras(P); players = [P];
  enemies = []; bullets = new OA(); ebullets = []; gems = []; items = []; particles = []; texts = []; bolts = []; rings = []; hazards = [];
  slashes = new OA(); timers = new OA(); zones = new OA(); walls = new OA(); markers = new OA(); allies = new OA(); decals = []; minions = new OA(); motes = []; ghosts = new OA(); genProps();
  stats = { kills: 0, damage: 0, crits: 0, bolts: 0, items: 0, shots: 0, maxHit: 0, reloads: 0, bosses: 0, abilities: 0, ults: 0, perfects: 0 };
  game = { t: 0, wave: 1, phase: 'hielo', phaseT: 1e9, spawnT: 1e9, itemT: 1e9, banner: 0, bannerText: '', bannerSub: '', shake: 0, flash: 0, deathT: 0, arena: null, bossCount: 0, boss: null,
           stamp: performance.now(), beatFlash: 0, lobby: false, inspect: false, mode: 'hielo', eventT: 1e9 };
  asP(P, () => dhApplyUps(P));
  keys.clear(); tappedKeys.clear(); mouse.down = false; mouse.tap = 0; mouse.strumTap = false;
  if (DHX.bossE) { DHX.bossE.dead = true; DHX.bossE._dhOff = 1; }
  updateCam(); showOverlay(null); state = 'playing'; DHX.syncT = 0;
  for (const p of DHX.peng) { p.x = px + rand(-20, 20); p.y = py + 30; }
}
function dhOpen() {
  if (net.role) { addText(me.x, me.y - 40, 'El Reino Helado solo se juega sin conexión', '#94a3b8', 14, true, 1.4); return; }
  dhLoad(); dhBuild(); dhChunkReset(); dhMiniAll(); dhClearFx(); DHX.wPop = { t: 0.4 };
  DHX.on = true; DHX.t = 0; DHX.frz = 0; DHX.atk = false; DHX.combo = 0; DHX.rate = 0; DHX.acc = 0; DHX.hacc = 0; DHX.accT = 0; DHX.boss = null; DHX.bossE = null; DHX.win = null; DHX.pageQ = null; DHX.cmbPop = null;
  DHX.intro = !DHS.world && DHS.total < 2000 ? 1 : 0; DHX.hs = []; DHX.peng = [];
  DH_SEC.forEach((s, k) => { if (s.type === 'peng' && dhFound(k)) DHX.peng.push({ x: 0, y: 0, a: 0, hop: Math.random() * 6, k }); });
  document.body.classList.add('dh-on'); $('dhShop').classList.add('show'); resize();
  dhRun(); dhShopBuild(); dhSyncHelpers(true);
  // lo que han juntado los ayudantes mientras no estabas (como mucho 8 h, a medio ritmo)
  const away = (Date.now() - (DHS.last || Date.now())) / 1000;
  if (!DHS.done && !DHS.boss && away > 60 && DHS.hrate > 0) { const s = Math.min(away, 8 * 3600), got = DHS.hrate * s * 0.5; DHS.gotas += got; DHS.total += got;
    dhCard(`${dhIc(DHV.icon)} Mientras no estabas…`, `Tus ayudantes han seguido rompiendo ${DHV.matA} durante ${dhTime(s)}.<br><b class="dh-big">+${dhFmt(got)}</b> gotas`, [['¡Bien!', dhCardClose, 'primary']]); }
  if (DHS.boss === 1 && !DHS.done) dhBossStart(true);
  if (DHS.done) dhEndCard();
  sfx('pickup');
}
function dhLeave() {
  dhSave(); dhCardClose(); DHX.on = false; DHX.atk = false; for (const c of DH_C) c.e = null; DHX.act.clear(); DHX.hs = []; dhClearFx();
  document.body.classList.remove('dh-on', 'dh-drawer', 'dh-mob'); $('dhShop').classList.remove('show'); resize(); cv.style.cursor = '';
  goMenu();
}
// empezar en otro reino: de cero (gotas, mejoras y ayudantes), pero con los trofeos de los reinos ya liberados
function dhGoWorld(w, keep) {
  DHS = Object.assign(dhNew(w), keep); store('asedio_hielo', JSON.stringify(DHS)); dhCardClose();
  dhSetWorld(w); DHX.built = false; DH_TILES = []; DHX.hs = []; DHX.peng = []; DHX.boss = null; DHX.bossE = null; DHX.win = null; DHX.pageQ = null; DHX.combo = 0; DHX.rate = 0; DHX.botC = null; dhClearFx();
  dhBuild(); dhChunkReset(); dhMiniAll(); DHX.t = 0; dhRun(); dhShopBuild(); dhSave(); DHX.wPop = { t: 0 }; game.flash = 0.5; game.shake = 8;
  if (me) { dhRing(me.x, me.y, 10, 160, 0.8, '#ffffff', 6); for (let k = 0; k < 14; k++) dhSpark(me.x + rand(-60, 60), me.y + rand(-60, 60), rand(0.6, 1.2)); }
  dhSnd('travel');
}
function dhTravel() {
  const w = (DHS.world | 0) + 1; if (!DHS.done || !DH_WORLDS[w]) return;
  dhGoWorld(w, { char: DHS.char, tplay: (DHS.tplay || 0) + DHS.play, best: DHS.best || 0 });
  dhToast(DH_WORLDS[w - 1].trophy[1], `Tu Fuerza ×${dhFmt(dhTroStr())} para siempre`, '#fde68a', DH_WORLDS[w - 1].trophy[0]);
}
function dhReset() {   // volver a congelarlo todo (desde el primer reino)
  dhGoWorld(0, { char: DHS.char, best: DHS.best || 0 }); DHX.intro = 1; dhSnd('freeze');
}
const dhDato = (n, txt, cl) => `<div class="dh-dato${cl ? ' ' + cl : ''}"><b${String(n).length > 7 ? ' style="font-size:' + Math.max(11, Math.round(140 / String(n).length)) + 'px"' : ''}>${n}</b><small>${txt}</small></div>`;
const dhCaras = (lema, id2) => `<div class="dh-caras"><canvas class="dh-cara" width="208" height="208" data-av="${dhChar().id}"></canvas><div class="dh-lema"><b>${dhChar().name}</b><span>${lema}</span></div>${id2 ? `<canvas class="dh-cara malo" width="208" height="208" data-av="${id2}"></canvas>` : ''}</div>`;
function dhCard(title, html, btns, cls) {
  const c = $('dhCard'); c.innerHTML = `<div class="dh-cardin${cls ? ' ' + cls : ''}"><h3>${title}</h3><div class="dh-p">${html}</div><div class="dh-btns"></div></div>`; const b = c.querySelector('.dh-btns');
  for (const q of c.querySelectorAll('canvas[data-av]')) { const g = q.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); if (q.dataset.av === 'orgalorg') { g.translate(52, artGet('fx-orga') ? 36 : 92); g.scale(0.68, 0.68); withCtx(g, () => drawOrgalorg(0, 0, 1.2, { angle: Math.PI / 2 })); } else dhAvatarIcon(g, charById(q.dataset.av), 52, 55, 2.05); }   // ORGALORG no es un personaje jugable: se pinta con su propio dibujo
  for (const [txt, fn, cl] of btns) { const e = document.createElement('button'); e.className = 'btn' + (cl ? ' ' + cl : ''); e.textContent = txt; e.addEventListener('click', fn); b.appendChild(e); }
  c.classList.add('show'); conMas(c.querySelector('.dh-p')); mouse.down = false; keys.clear(); DHX.atk = false; if (state === 'playing') state = 'dhpause';
}
function dhCardClose() { const c = $('dhCard'); if (c) c.classList.remove('show'); if (DHX.on && state === 'dhpause') { state = 'playing'; keys.clear(); mouse.down = false; teclasVuelven(); } }
function dhCardOpen() { const c = $('dhCard'); return !!(c && c.classList.contains('show')); }
function dhWorldStrip() {   // los cinco reinos: liberados, el actual y los que faltan
  return `<div class="dh-worlds">${DH_WORLDS.map((W, i) => { const st = i < DHS.world || (i === DHS.world && DHS.done) ? 'ok' : i === DHS.world ? 'cur' : 'lock';
    return `<div class="dh-w ${st}"><span class="dh-wi">${dhIc(st === 'lock' ? 'candado' : W.icon)}</span><b>${st === 'lock' ? '???' : W.short}</b><small>${st === 'ok' ? `${dhIc(W.trophy[0])}<em> ${dhLib(W.name)}</em>` : st === 'cur' ? dhPct(DHS.done ? 1 : dhProg()) : ''}</small></div>`; }).join('<i class="dh-wa">›</i>')}</div>`;
}
function dhPause() {
  const n = DHS.sec.split('').filter(q => q === '1').length;
  const list = Object.keys(DH_SECN).map(k => { const tot = DH_SEC.filter(s => s.type === k).length, got = DH_SEC.filter((s, i) => s.type === k && dhFound(i)).length; return `<span class="dh-sec${got === tot ? ' all' : ''}">${DH_SECN[k]} <b>${got}/${tot}</b></span>`; }).join('');
  const nx = DH_WORLDS[DHS.world + 1], tro = dhTro() ? `<div class="dh-tro">Trofeos: ${DH_WORLDS.slice(0, dhTro()).map(W => `<span title="${W.trophy[1]}">${dhIc(W.trophy[0])} ${W.trophy[1]}</span>`).join('')}<small>Fuerza ×${String(Math.round(dhTroStr() * 100) / 100).replace('.', ',')} para siempre</small></div>` : '';
  dhCard(`${dhIc(DHV.icon)}<span>${DHV.name}</span>`, `${dhCaras(`Partida en pausa · ${DHV.wkT}`)}${dhWorldStrip()}<div class="dh-datos">${dhDato(dhPct(DHS.done ? 1 : dhProg()), dhLib(DHV.name), 'oro')}${dhDato(dhTime(DHS.play), 'en este reino')}${dhDato(dhTime((DHS.tplay || 0) + DHS.play), 'en total')}${dhDato('×' + (DHS.best || 0), 'mejor combo')}</div>${tro}<div class="dh-secs"><span class="dh-secn">${dhIc('lupa')} Secretos ${n}/${DH_SEC.length}</span>${list}</div>`,
    [['Seguir', dhCardClose, 'primary'], ...(DHS.done && nx ? [[`Viajar ${dhAl(nx.name)} ›`, dhTravel, 'primary']] : []), ['Cambiar de personaje', dhCharPick], ['Volver a la base', dhLeave]], 'dh-gala');
}
function dhEndCard() {
  const nx = DH_WORLDS[DHS.world + 1], stats = `<div class="dh-datos">${dhDato(dhTime(DHS.play), 'de viaje', 'oro')}${dhDato(miles(DHS.hits), 'bloques rotos')}${dhDato(dhFmt(DHS.total), 'gotas')}${dhDato(DHS.sec.split('').filter(q => q === '1').length + '/' + DH_SEC.length, 'secretos')}${dhDato(DHS.booms || 0, 'explosiones')}${dhDato(DHS.golds || 0, 'vetas de oro')}</div>${DHX.win && DHX.win.got ? `<div class="dh-ola">La última ola suelta <b>+${dhFmt(DHX.win.got)}</b> gotas${DHX.win.sec ? ` y destapa <b>${DHX.win.sec}</b> secreto${DHX.win.sec > 1 ? 's' : ''}` : ''}</div>` : ''}`;
  if (nx) dhCard(`${dhIc(DHV.icon)}<span>¡${DHV.name} ${dhLib(DHV.name)}!</span>`, `${dhCaras(DHV.end, DHV.boss.id)}${stats}${dhWorldStrip()}<div class="dh-next"><span class="dh-premio">${dhIc(DHV.trophy[0])}</span><span>Trofeo: <b>${DHV.trophy[1]}</b>. Tu Fuerza ×1,25 para siempre.<br>Siguiente: <b>${nx.name}</b> · ${nx.intro[1]}. Empiezas de cero (gotas, mejoras y ayudantes).</span></div>`,
    [[`Viajar ${dhAl(nx.name)} ›`, dhTravel, 'primary'], ['Seguir paseando', dhCardClose], ['Volver a la base', dhLeave]], 'dh-gala fin');
  else dhCard(dhIc('tulipan') + '<span>¡Has derretido todo Ooo!</span>', `${dhCaras(DHV.end, DHV.boss.id)}${stats}<div class="dh-datos">${dhDato(dhTime((DHS.tplay || 0) + DHS.play), 'en los cinco reinos', 'oro')}${dhDato('×' + (DHS.best || 0), 'mejor combo')}</div>${dhWorldStrip()}`,
    [['Volver a la base', dhLeave, 'primary'], ['Seguir paseando', dhCardClose], ['Empezar de nuevo', () => dhCard('¿Volver a congelarlo todo?', 'Vuelves al Reino Helado y se borra el progreso de este modo (no toca tus monedas ni tus personajes).', [['No', dhEndCard], ['Sí, otra vez', dhReset, 'primary']])]], 'dh-gala fin');
}

// ---------------------------------------------------------------- tienda (HTML)
const DH_DROP_SVG = '<svg class="dh-drop" viewBox="-9 -11 18 21"><defs><linearGradient id="dhdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--dh0,#e0f6ff)"/><stop offset="1" style="stop-color:var(--dh1,#3b9ee0)"/></linearGradient></defs><path d="M0 -10 C6 -2 8 3 0 8 C-8 3 -6 -2 0 -10Z" fill="url(#dhdg)" stroke="#7cc4f5" stroke-width=".9"/><path d="M-3.4 .6C-3.6-1.6-2-3.8-.6-6" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/></svg>';
function dhSet(el, k, v) { if (el['_' + k] !== v) { el['_' + k] = v; el[k] = v; } }
function dhItem(parent, onClick) {
  const b = document.createElement('button'); dhSet(b, 'className', 'dh-it');
  b.innerHTML = `<canvas width="88" height="88"></canvas><div class="dh-tx"><b></b><small></small></div><div class="dh-pr"><span class="dh-lv"></span><span class="dh-c"></span></div>`;
  b.addEventListener('click', onClick); parent.appendChild(b); const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); return [b, g];
}
function dhAvatarIcon(g, c, x, y, s) { withCtx(g, () => drawAvatar(c, x, y, 0.6, { t: 1.3, scale: (c.id === 'kaiju' ? 0.42 : 0.82) * (s || 1), noShadow: true })); }
function dhUpIcon(g, id, x, y) { const pinta = () => dhIcon(g, { fuerza: 'martillo', rapidez: 'rayo' }[id] || 'recarga', x, y, 38); pinta(); const im = ARTS['fx-reino']; if (im && !im.ok) im.addEventListener('load', () => setTimeout(pinta, 60), { once: true }); }   // iconos de las mejoras
function dhShopBuild() {
  const C = $('dhChar'), U = $('dhUps'), H = $('dhHelpers'); C.innerHTML = ''; U.innerHTML = ''; H.innerHTML = '';
  { const [b, g] = dhItem(C, dhCharPick); b.classList.add('dh-me'); dhAvatarIcon(g, dhChar(), 22, 23); }
  DH_UPS.forEach((u, i) => { const [b, g] = dhItem(U, () => dhBuyUp(i)); b.dataset.i = i; dhUpIcon(g, u.id, 22, 22); });
  DH_HELP.forEach((h, i) => { const [b, g] = dhItem(H, () => dhHire(i)); b.dataset.i = i; dhAvatarIcon(g, charById(h.id), 22, 23); });
  for (const q of document.querySelectorAll('#dhQty button')) q.classList.toggle('on', String(DHX.qty) === q.dataset.q);
  dhShopUpdate();
}
function dhUpText(u) {
  const L = dhUp(u.id);
  if (u.id === 'fuerza') { const v = dhStr() / DHV.K; return `Rompes ×1,5 · ahora ×${v < 10 ? String(+v.toFixed(2)).replace('.', ',') : dhFmt(v)}`; };
  if (u.id === 'rapidez') return `Atacas más rápido · +${L * 7} %`;
  return `Habilidades y ulti antes · −${Math.round((1 - Math.pow(0.94, L)) * 100)} %`;
}
function dhShopUpdate() {
  if (!DHS || !$('dhChar').firstChild) return; const G = DHS.gotas, c = dhChar(), fire = dhIsFire(c);
  dhSet($('dhGotas'), 'innerHTML', `${DH_DROP_SVG} <b>${dhFmt(G)}</b>`);
  { const b = $('dhChar').firstChild; dhSet(b.querySelector('b'), 'innerHTML', `${c.name}${fire ? ` <span class="dh-fire">${dhIc(DHV.wkI)} ×2</span>` : ''}`); dhSet(b.querySelector('small'), 'textContent', 'Todo su kit: ataque, habilidad, C y ulti'); dhSet(b.querySelector('.dh-c'), 'innerHTML', '<i class="dh-chg">Cambiar</i>'); }
  for (const b of $('dhUps').children) { const i = +b.dataset.i, u = DH_UPS[i], L = dhUp(u.id), mx = L >= u.max, cost = dhUpCost(u), can = !mx && G >= cost;
    dhSet(b, 'className', 'dh-it' + (L ? ' own' : '') + (can ? ' can' : '') + (mx ? ' old' : ''));
    dhSet(b.querySelector('b'), 'textContent', u.name); dhSet(b.querySelector('small'), 'textContent', dhUpText(u));
    dhSet(b.querySelector('.dh-lv'), 'textContent', L ? `Nv. ${L}` : ''); dhSet(b.querySelector('.dh-c'), 'innerHTML', mx ? 'Máx.' : `${DH_DROP_SVG}${dhFmt(cost)}`); }
  for (const b of $('dhHelpers').children) { const i = +b.dataset.i, h = DH_HELP[i], hc = charById(h.id), have = isUnlocked(h.id), n = dhLv(i);
    const seen = n > 0 || DHS.total >= h.c * DHV.K * 0.25 || i === 0, q = DHX.qty === 'max' ? Math.max(1, dhMaxBuy(i)) : DHX.qty, cost = dhHelpCost(i, q), can = have && seen && G >= cost;
    const prevSeen = i === 0 || dhLv(i - 1) > 0 || DHS.total >= DH_HELP[i - 1].c * DHV.K * 0.25; dhSet(b.style, 'display', !seen && !prevSeen ? 'none' : '');
    dhSet(b, 'className', 'dh-it' + (!seen ? ' lock' : '') + (seen && !have ? ' nochar' : '') + (n ? ' own' : '') + (can ? ' can' : ''));
    dhSet(b.querySelector('b'), 'textContent', seen ? hc.name : '???');
    const nx = DH_MILES.find(m => m > n);
    dhSet(b.querySelector('small'), 'textContent', !seen ? 'Sigue derritiendo para descubrirlo' : !have ? 'Consíguelo en el gachapón' : n ? `${h.how} · ${dhFmt(dhHelpPow(i))}/s${nx ? ` · ×2 al nivel ${nx}` : ''}` : `${h.how} · rompe hielo solo`);
    dhSet(b.querySelector('.dh-lv'), 'textContent', n ? `Nv. ${n}` : '');
    dhSet(b.querySelector('.dh-c'), 'innerHTML', seen && have ? `${q > 1 ? `<i>×${q}</i> ` : ''}${DH_DROP_SVG}${dhFmt(cost)}` : seen ? dhIc('candado') : ''); }
  $('dhDone').style.display = DHS.done ? '' : 'none'; dhSet($('dhDone'), 'innerHTML', dhIc('tulipan') + (DH_WORLDS[DHS.world + 1] ? ' ¡Reino liberado! Toca para viajar' : ' ¡Todo Ooo derretido!'));
}
function dhBuyUp(i) {
  if (DHS.done) return; const u = DH_UPS[i], L0 = dhUp(u.id); if (L0 >= u.max) return; const c = dhUpCost(u); if (DHS.gotas < c) return dhNoMoney();
  DHS.gotas -= c; DHS.up[u.id] = L0 + 1; dhSnd('buy');
  if (me) { if (u.id === 'rapidez') me.rateMult *= (1 + 0.07 * (L0 + 1)) / (1 + 0.07 * L0); if (u.id === 'recarga') { me.cdMult *= 0.94; me.ultMult *= (1 + 0.06 * (L0 + 1)) / (1 + 0.06 * L0); }
    const col = u.id === 'fuerza' ? '#fca5a5' : u.id === 'rapidez' ? '#fde68a' : '#c4b5fd'; dhRing(me.x, me.y, 14, 80, 0.5, col, 4); dhText(me.x, me.y - 48, `${u.name} ${dhUp(u.id)}`, col, 17, 1.2); for (let k = 0; k < 6; k++) dhSpark(me.x + rand(-30, 30), me.y + rand(-30, 30), 0.6); }
  dhShopUpdate(); dhSave();
}
function dhHire(i) {
  if (DHS.done) return; const h = DH_HELP[i];
  if (!isUnlocked(h.id)) { dhToast('Todavía no tienes a ' + charById(h.id).name, 'Sale en el gachapón de la base', '#f472b6'); return; }
  const q = DHX.qty === 'max' ? dhMaxBuy(i) : DHX.qty; if (q < 1) return dhNoMoney(); const c = dhHelpCost(i, q); if (DHS.gotas < c) return dhNoMoney();
  const n0 = dhLv(i); DHS.gotas -= c; DHS.lv[h.id] = n0 + q;
  if (!n0) { dhToast(`¡${charById(h.id).name} se une!`, h.how, '#4ade80'); dhSnd('hire'); } else dhSnd('buy');
  const m = DH_MILES.find(k => n0 < k && n0 + q >= k); if (m) dhToast(`${charById(h.id).name} · nivel ${m}`, '¡Rompe el doble!', '#fde68a');
  dhSyncHelpers(false); const H = DHX.hs.find(q2 => q2.i === i); if (H) { H.pop = 1; dhRing(H.x, H.y, 10, 60, 0.5, '#4ade80', 3); }
  dhShopUpdate(); dhSave();
}
function dhCharPick() {   // elegir personaje: los que tienes
  const own = CHARS.filter(c => isUnlocked(c.id)), cur = dhChar().id;
  dhCard('¿Con quién rompes el hielo?', `<div class="dh-pick-l">Juegas con todo su kit: ataque, habilidad (clic derecho), C y ulti (Q). ${dhIc(DHV.wkI)} ${DHV.wkT}.</div><div class="dh-grid"></div>`, [['Cerrar', dhCardClose]], 'dh-wide');
  const G = $('dhCard').querySelector('.dh-grid');
  for (const c of own) { const b = document.createElement('button'); b.className = 'dh-pk' + (c.id === cur ? ' on' : ''); b.title = c.name;
    b.innerHTML = `<canvas width="96" height="96"></canvas><span>${c.name}</span><i>${dhIsFire(c) ? dhIc(DHV.wkI) : ''}</i>`;
    b.addEventListener('click', () => { DHS.char = c.id; dhCardClose(); if (me) { DHS.px = me.x; DHS.py = me.y; } dhRun(); dhShopBuild(); dhSave(); dhRing(me.x, me.y, 10, 90, 0.6, c.color, 5); dhSteam(me.x, me.y, 4);
      dhToast(`¡Ahora juegas con ${c.name}!`, dhIsFire(c) ? 'Rompe el doble en este reino' : `Prueba todas sus habilidades contra ${DHV.matA}`, dhIsFire(c) ? '#fdba74' : '#7dd3fc', dhIsFire(c) ? DHV.wkI : undefined); dhSnd('hire'); });
    G.appendChild(b); const g = b.querySelector('canvas').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); dhAvatarIcon(g, c, 24, 25, 1.05); }
}
function dhNoMoney() { dhSnd('crack'); const e = $('dhGotas'); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); }
{ const q = $('dhQty'); if (q) q.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; DHX.qty = b.dataset.q === 'max' ? 'max' : +b.dataset.q; for (const x of q.children) x.classList.toggle('on', x === b); dhShopUpdate(); }); }
{ const b = $('dhBack'); if (b) b.addEventListener('click', dhLeave); }
{ const b = $('dhDone'); if (b) b.addEventListener('click', () => { if (DHX.on && DHS && DHS.done) dhEndCard(); }); }
function dhStationPct() {   // cuánto llevas derretido (para la placa de la estación de la base)
  if (DH_STP === null) { try { const s = JSON.parse(store('asedio_hielo') || 'null'); DH_STP = s && s.v === 3 ? (s.done ? 1 : s.pct || 0) : 0; if (s && s.world && !DHS) dhSetWorld(s.world); } catch (e) { DH_STP = 0; } }
  return DHS ? (DHS.done ? 1 : DHS.pct || 0) : DH_STP;
}


// ---------------------------------------------------------------- teclas propias del modo (antes que las del juego)
function dhSombraCarril(c, x, y, a, L, w, al) {   // pasillo de sombra maciza bajo el aviso, para suelos encendidos
  const im = rkSpr('dhsombra', 256, q => { const G = q.createLinearGradient(0, 0, 256, 0); G.addColorStop(0, 'rgba(20,2,10,1)'); G.addColorStop(0.7, 'rgba(20,2,10,.85)'); G.addColorStop(1, 'rgba(20,2,10,0)'); q.fillStyle = G; q.fillRect(0, 0, 256, 256); q.globalCompositeOperation = 'destination-in'; const V = q.createLinearGradient(0, 0, 0, 256); V.addColorStop(0, 'rgba(0,0,0,0)'); V.addColorStop(0.22, '#000'); V.addColorStop(0.78, '#000'); V.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = V; q.fillRect(0, 0, 256, 256); });
  c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = al; c.drawImage(im, 0, -w, L, w * 2); c.restore();
}
function dhAvisoCol() { return DHX.bw === 2 ? '255,28,64' : '255,56,48'; }   // en el Reino de Fuego, carmín sobre un pasillo oscuro: el rojo del hielo se perdía entre la lava
function dhTrapCol() { const c = DHV.boss.cube[0]; return { '#57534e': '#ffc48a', '#6d28d9': '#dcc4ff' }[c] || c; }   // color de los avisos de «atrapado»: la obsidiana y la sombra son tan oscuras que no se leían
function dhMash() { if (DHX.frz <= 0 || !me) return; DHX.frz -= 0.3; dhChips(me.x, me.y, 3, undefined, 120); dhSnd('tink', 0.9); game.shake = Math.max(game.shake || 0, 2); if (DHX.frz <= 0) { DHX.frz = 0; dhIceBreakFx(me.x, me.y); } }
window.addEventListener('keydown', e => {
  if (!DHX.on) return;
  if (e.code === 'DhAtk') { DHX.atk = true; dhMash(); e.stopImmediatePropagation(); return; }
  if (e.code === 'DhShop') { document.body.classList.toggle('dh-drawer'); e.stopImmediatePropagation(); return; }
  if (e.code === 'DhMenu' || e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (dhCardOpen()) { if (!DHS.done || DHX.win) dhCardClose(); } else if (document.body.classList.contains('dh-drawer')) document.body.classList.remove('dh-drawer'); else dhPause(); return; }
  if (dhCardOpen()) { e.stopImmediatePropagation(); return; }
  if (e.code === 'KeyE' || e.code === 'KeyV' || e.code === 'KeyG' || e.code === 'Tab') { e.stopImmediatePropagation(); e.preventDefault(); return; }   // sin base, mejoras de nivel ni fusión
  if (DHX.frz > 0 && !e.repeat) dhMash();
}, true);
window.addEventListener('keyup', e => { if (!DHX.on) return; if (e.code === 'DhAtk') { DHX.atk = false; e.stopImmediatePropagation(); } else if (e.code === 'DhShop' || e.code === 'DhMenu') e.stopImmediatePropagation(); }, true);
window.addEventListener('mousedown', e => { if (DHX.on && DHX.frz > 0 && e.target === cv) dhMash(); }, true);
window.addEventListener('pagehide', () => { if (DHX.on) dhSave(); });
document.addEventListener('visibilitychange', () => { if (DHX.on && document.hidden) dhSave(); });

// bot de prueba (__asedio.dh.X.bot = 1): va al hielo más cercano, ataca, usa habilidades y compra lo más barato
function dhBotTick(dt) {
  const Q = me; if (!Q) return; if (dhCardOpen()) dhCardClose(); keys.clear(); DHX.frz = 0;
  const B = DHX.boss; let tx, ty;
  if (B && B.hp > 0 && B.intro <= 0) { tx = B.x; ty = B.y - 30; } else { DHX.botLook = (DHX.botLook || 0) - dt; let c = DHX.botC; if (!c || !c.alive || DHX.botLook <= 0) { DHX.botLook = 1.5; c = DHX.botC = dhBestIce(Q.x, Q.y, 900, 117 * dhStr() * 1.5, 150) || dhNearIce(Q.x, Q.y, 2600); } if (!c) { mouse.down = false; return; } tx = c.x; ty = c.y; }
  const d = Math.hypot(tx - Q.x, ty - Q.y), reach = dhMelee(Q.c) ? 30 : 160;
  // si no avanza, el hielo de delante le corta el paso: a por ese
  if (!(B && B.hp > 0) && d > reach) { const mv = Math.hypot(Q.x - (DHX.botX || 0), Q.y - (DHX.botY || 0)); DHX.botS = mv < 1 ? (DHX.botS || 0) + dt : 0; if (DHX.botS > 0.8) { DHX.botS = 0; const c = dhNearIce(Q.x, Q.y, 160, q => ((q.x - Q.x) * (tx - Q.x) + (q.y - Q.y) * (ty - Q.y)) < 0) || dhNearIce(Q.x, Q.y, 160); if (c) { DHX.botC = c; DHX.botLook = 4; } } }
  DHX.botX = Q.x; DHX.botY = Q.y;
  mouse.x = mouse.rx = tx - cam.x; mouse.y = mouse.ry = ty - cam.y; mouse.down = d < reach + 160;
  if (d > reach) { if (tx < Q.x - 6) keys.add('KeyA'); if (tx > Q.x + 6) keys.add('KeyD'); if (ty < Q.y - 6) keys.add('KeyW'); if (ty > Q.y + 6) keys.add('KeyS'); }
  DHX.botT = (DHX.botT || 0) - dt;
  if (DHX.botT <= 0) { DHX.botT = 1;
    if (d < 260) for (const code of ['Space', 'KeyC']) { window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code })); window.dispatchEvent(new KeyboardEvent('keyup', { code, key: code })); }
    if (Q.ult >= 1 && d < 300) { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyQ', key: 'q' })); }
    for (let k = 0; k < 40; k++) { const opts = [];
      DH_UPS.forEach((u, i) => { if (dhUp(u.id) < u.max) opts.push([dhUpCost(u) * (u.id === 'fuerza' ? 1 : 1.5), () => dhBuyUp(i)]); });
      DH_HELP.forEach((h, i) => { if (isUnlocked(h.id) && (dhLv(i) > 0 || DHS.total >= h.c * DHV.K * 0.25 || i === 0)) opts.push([dhHelpCost(i, 1), () => { const q0 = DHX.qty; DHX.qty = 1; dhHire(i); DHX.qty = q0; }]); });
      opts.sort((a, b) => a[0] - b[0]); if (!opts.length || opts[0][0] > DHS.gotas) break; opts[0][1](); }
  }
}
