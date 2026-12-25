'use strict';
// =============================================================== «Rompe el glaciar»: los cinco reinos (nombres, colores, jefes, diarios) y sus suelos
// Cada reino son 10 capas de hielo; en la décima está enterrado el reino de verdad, con su castillo y su jefe (prefijo dh)
const DHW = 1640, DHH = 1160;   // tamaño de cada capa
const DH_CASTLE = { x: 820, y: 380 }, DH_START = { x: 820, y: 580 };
const DH_FIRE = new Set(['escopetera', 'cadena', 'demonio', 'kai', 'lich', 'bakugo', 'aura']);
// héroes congelados (secretos, 2 por reino): al liberarlos te ayudan gratis
const DH_FRIEND = { aventurero: { how: 'Espadazos', fx: 'slash', col: '#fde68a' }, perrito: { how: 'Puño elástico', fx: 'stretch', col: ['#92400e', '#f59e0b'] },
  chef: { how: 'Sartenazos', fx: 'smash', col: '#fde68a' }, gema: { how: 'Escudazos de rosa', fx: 'smash', col: '#f9a8d4' },
  cadena: { how: 'Lanza con cadena', fx: 'stretch', col: ['#292524', '#a8a29e'] }, bakugo: { how: 'Explosiones', fx: 'smash', col: '#fb923c' },
  segador: { how: 'Guadañazos', fx: 'slash', col: '#e2e8f0' }, sombra: { how: 'Batarangs', fx: 'slash', col: '#a5b4fc' },
  reyhielo: { how: 'Rayos helados', fx: 'bolt' }, escarcha: { how: 'Fragmentos de hielo', fx: 'bolt' } };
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
  { name: 'Reino Helado', short: 'Helado', icon: '❄', mat: 'hielo', hard: 'Hielo muy duro', prog: 'Reino derretido', seed: 7, sseed: 424242, nz: [21, 37], E: 6.3, got: 0.6,
    start: { x: 1200, y: 1600 }, castle: { x: 1200, y: 600 }, mobs: DH_MOBT, heroes: [['aventurero', 0.42], ['perrito', 0.62]], pages: DH_PAGES, diary: 'Diario del Rey Hielo',
    trophy: ['👑', 'Corona del Rey Hielo'], intro: ['¡El Reino Helado!', 'El Rey Hielo lo ha congelado todo: ¡rómpelo!'],
    weak: DH_FIRE, wkI: '🔥', wkT: 'Los de fuego rompen el doble',
    ice: { ramp: [[232, 247, 255], [160, 212, 242], [58, 118, 186]], side: [30, 80, 140], dark: [14, 40, 80], shadow: 'rgba(6,22,40,.42)', line: 'rgba(18,58,108,.8)', crack: 'rgba(14,44,84,.7)', crackHi: 'rgba(255,255,255,.92)', hiL: 'rgba(255,255,255,.75)', glint: 'rgba(255,255,255,.32)',
      chips: ['#f0f9ff', '#a5d8f5'], mini: [[200, 235, 252], [70, 130, 200]], hit: '#e0f2fe', wet: 'rgba(16,40,26,.26)', bomb: '255,120,60', drop: ['#e0f6ff', '#3b9ee0', '#1b4f80'], dropG: '125,211,252' },
    floor: { st: 'meadow', mini: '#3f7d34' },
    cas: { hi: '#ffffff', mid: '#bfe6fb', lo: '#6fb6e4', line: '#2b5f93', door: '#1f4c7a', w0: '#e9f7ff', w1: '#8cc8ec', inner: '#d4efff', spike: '#f5fbff', sh: 'rgba(20,60,110,.35)' },
    boss: { id: 'reyhielo', name: 'Rey Hielo', sc: 1.9, glow: '147,197,253', shot: 'shard', sf: '#e0f2fe', ss: '#1e5a8e', sg: '125,211,252', kf: '#bfe6fb', ks: '#2b5f93', trap: '¡Congelado!', cube: ['#bfe6fb', '#2b5f93'],
      intro: ['¡El Rey Hielo sale de su castillo!', '«¿¡Quién está derritiendo MI reino!?»'], ph1: ['¡El Rey Hielo se enfada!', 'Lanza más carámbanos'], ph2: ['¡Furia helada!', '«¡GUNTEEEER!»'],
      say: ['«¡Fuera de mi reino!»', '«¡Mi glaciar no!»', '«¡Gunter, ayúdame!»', '«¡Os congelaré a todos!»', '«¡Que alguien me quiera!»'], win: ['¡Has vencido al Rey Hielo!', '«¡Esto no quedará así! ¡Gunter, nos vamos!»'] },
    end: 'Del glaciar no queda ni un cubito y el Rey Hielo ha vuelto corriendo a su montaña.' },
  { name: 'Reino de Dulce', short: 'Dulce', icon: '🍬', mat: 'azúcar', hard: 'Azúcar muy duro', prog: 'Reino de Dulce liberado', seed: 1103, sseed: 77001, nz: [51, 63], E: 6.7, got: 0.6,
    start: { x: 230, y: 1500 }, castle: { x: 1950, y: 480 }, mobs: ['babosa', 'babosita', 'saltador', 'corredor', 'zombi', 'arana', 'tambor', 'chaman'], heroes: [['chef', 0.4], ['gema', 0.64]],
    pages: ['«El Lich ha cristalizado el reino entero. La princesa dice que no me preocupe. Me preocupo.»', '«He escondido caramelos de emergencia bajo el azúcar. Si los encuentras, no son para ti. Bueno, vale, sí.»', '«Los ciudadanos de dulce aguantan bien el azúcar. Lo que no aguantan es que les muerdan.»', '«Nota: el Lich no come dulces. Qué ser tan triste.»', '«He hecho un trato con alguien de la Nocheósfera para romper el azúcar. Mejor no preguntes.»', '«Si lees esto, el castillo sigue en pie. Dale fuerte y no te comas el suelo.»'], diary: 'Notas de Mentita',
    trophy: ['💀', 'Corona del Lich'], intro: ['¡El Reino de Dulce!', 'El Lich lo ha cubierto de azúcar cristalizado'],
    weak: DH_FIRE, wkI: '🔥', wkT: 'El fuego derrite el azúcar: los de fuego rompen el doble',
    ice: { ramp: [[255, 236, 246], [249, 168, 212], [176, 52, 128]], side: [130, 30, 90], dark: [70, 10, 50], shadow: 'rgba(40,10,24,.42)', line: 'rgba(110,20,80,.8)', crack: 'rgba(90,15,60,.7)', crackHi: 'rgba(255,240,248,.92)', hiL: 'rgba(255,255,255,.8)', glint: 'rgba(255,255,255,.4)',
      chips: ['#fff1f8', '#f9a8d4'], mini: [[252, 215, 235], [190, 60, 140]], hit: '#fce7f3', wet: 'rgba(40,18,8,.28)', bomb: '110,231,183', drop: ['#ffe4f2', '#ec4899', '#831843'], dropG: '249,168,212' },
    floor: { st: 'candy', mini: '#5b3216' },
    cas: { hi: '#fff1f8', mid: '#f9a8d4', lo: '#db2777', line: '#831843', door: '#4a0d2a', w0: '#fce7f3', w1: '#f472b6', inner: '#fbcfe8', spike: '#ffffff', sh: 'rgba(80,10,50,.35)' },
    boss: { id: 'lich', name: 'El Lich', sc: 1.9, glow: '74,222,128', shot: 'orb', sf: '#dcfce7', ss: '#166534', sg: '74,222,128', kf: '#86efac', ks: '#14532d', trap: '¡Pegado en caramelo!', cube: ['#fbcfe8', '#9d174d'],
      intro: ['¡El Lich despierta bajo el castillo!', '«Todo lo dulce… se pudrirá.»'], ph1: ['¡El Lich se enfurece!', 'Fuego verde por todas partes'], ph2: ['¡Ira del Lich!', '«CAED.»'],
      say: ['«Todo acaba.»', '«Vuestro azúcar no os salvará.»', '«Arrodillaos.»', '«Soy el final de todo.»', '«El dulce se derrite… y yo espero.»'], win: ['¡Has vencido al Lich!', '«Volveré… siempre vuelvo.»'] },
    end: 'El azúcar se ha derretido en almíbar y el Lich ha huido a las sombras.' },
  { name: 'Reino de Fuego', short: 'Fuego', icon: '🔥', mat: 'obsidiana', hard: 'Obsidiana muy dura', prog: 'Reino de Fuego liberado', seed: 2207, sseed: 99173, nz: [71, 83], E: 7.1, got: 0.6,
    start: { x: 1200, y: 170 }, castle: { x: 1200, y: 1180 }, mobs: ['kamikaze', 'golem', 'mortero', 'escupidor', 'tanque', 'blindado', 'arquero', 'corredor'], heroes: [['cadena', 0.38], ['bakugo', 0.66]],
    pages: ['«Día 666: he cubierto el reino de obsidiana. Queda precioso. Muy negro. Muy mío.»', '«Alguien ha dicho que aquí hace calor. ¿Calor? Esto es templado.»', '«La Princesa Llama no me deja entrar en su castillo. Así que me he hecho otro.»', '«He perdido mi tridente en la lava. Otra vez.»', '«El hielo me da miedo. No se lo digáis a nadie.»', '«Si alguien rompe mi obsidiana, le invito a una barbacoa. Él es la barbacoa.»'], diary: 'Diario del Demonio',
    trophy: ['🔱', 'Tridente del Demonio'], intro: ['¡El Reino de Fuego!', 'Todo bajo obsidiana: el frío la agrieta'],
    weak: new Set(['escarcha', 'glacial', 'reyhielo', 'zane', 'gunter']), wkI: '❄', wkT: 'El frío agrieta la obsidiana: los de hielo rompen el doble',
    ice: { ramp: [[92, 80, 102], [48, 36, 52], [20, 12, 18]], side: [14, 6, 10], dark: [4, 0, 2], shadow: 'rgba(0,0,0,.5)', line: 'rgba(255,120,40,.6)', crack: 'rgba(40,8,0,.75)', crackHi: 'rgba(255,170,60,.95)', hiL: 'rgba(255,190,150,.6)', glint: 'rgba(255,225,210,.3)',
      chips: ['#57455c', '#fb923c'], mini: [[120, 104, 128], [34, 22, 34]], hit: '#fed7aa', wet: 'rgba(20,6,2,.32)', bomb: '255,214,64', drop: ['#ffedd5', '#f97316', '#7c2d12'], dropG: '251,146,60' },
    floor: { st: 'lava', mini: '#7c2d12' },
    cas: { hi: '#fed7aa', mid: '#7c2d12', lo: '#290a05', line: '#0c0302', door: '#f97316', w0: '#57271a', w1: '#1f0a05', inner: '#3b1309', spike: '#fb923c', sh: 'rgba(0,0,0,.45)' },
    boss: { id: 'demonio', name: 'Demonio', sc: 2, glow: '249,115,22', shot: 'orb', sf: '#ffedd5', ss: '#9a3412', sg: '251,146,60', kf: '#fb923c', ks: '#7c2d12', trap: '¡Atrapado en obsidiana!', cube: ['#57534e', '#f97316'],
      intro: ['¡El Demonio sale de la lava!', '«¿¡Quién apaga MI fuego!?»'], ph1: ['¡El Demonio arde!', 'Más bolas de fuego'], ph2: ['¡Infierno!', '«¡ARDED TODOS!»'],
      say: ['«¡Arde!»', '«¡Mi obsidiana no!»', '«¡Esto es un horno!»', '«¡Nadie apaga el infierno!»', '«¡Ja, ja, ja! ¡Qué calorcito!»'], win: ['¡Has vencido al Demonio!', '«¡Me vuelvo al volcán!»'] },
    end: 'La obsidiana se ha hecho polvo y el Demonio ha vuelto a meterse en el volcán.' },
  { name: 'Nocheósfera', short: 'Noche', icon: '🌑', mat: 'cristal de sombra', hard: 'Cristal muy duro', prog: 'Nocheósfera iluminada', seed: 3301, sseed: 31337, nz: [91, 97], E: 7.5, got: 0.6,
    start: { x: 2180, y: 1500 }, castle: { x: 520, y: 520 }, mobs: ['fantasma', 'murcielago', 'nigromante', 'arana', 'chaman', 'zombi', 'saltador', 'babosa'], heroes: [['segador', 0.4], ['sombra', 0.64]],
    pages: ['«Wenk.» (Traducción: «Hoy he tirado un jarrón. Me ha sentado genial.»)', '«Wenk, wenk.» («El Rey Hielo cree que soy un pingüino normal. Pobre.»)', '«WENK.» («He visto el final del universo. Había pescado.»)', '«Wenk… wenk.» («Mis hermanos pingüinos me siguen a todas partes. Son buenos chicos.»)', '«Wenk, wenk, wenk.» («Cuando vuelva a ser ORGALORG me comeré la Luna. Empezaré por un lado.»)', '«Wenk.» («Si lees esto, devuélveme mi botella.»)'], diary: 'Diario de Gunter',
    trophy: ['👁', 'Ojo de ORGALORG'], intro: ['¡La Nocheósfera!', 'Cristal de sombra por todas partes: la luz lo rompe'],
    weak: new Set(['angel', 'paladin', 'forjadora', 'paragon', 'frieren', 'gema']), wkI: '✨', wkT: 'La luz rompe las sombras: los de luz rompen el doble',
    ice: { ramp: [[224, 204, 255], [150, 100, 230], [56, 18, 112]], side: [40, 10, 80], dark: [14, 4, 36], shadow: 'rgba(4,0,12,.5)', line: 'rgba(24,4,50,.85)', crack: 'rgba(18,4,36,.75)', crackHi: 'rgba(190,255,200,.9)', hiL: 'rgba(245,235,255,.8)', glint: 'rgba(255,255,255,.3)',
      chips: ['#ede9fe', '#a78bfa'], mini: [[220, 200, 255], [86, 40, 168]], hit: '#ede9fe', wet: 'rgba(0,0,0,.3)', bomb: '74,222,128', drop: ['#f5f3ff', '#8b5cf6', '#3b0764'], dropG: '196,181,253' },
    floor: { st: 'night', mini: '#1c1426' },
    cas: { hi: '#ede9fe', mid: '#7c3aed', lo: '#2e1065', line: '#0c0420', door: '#4ade80', w0: '#4c1d95', w1: '#1e0b3d', inner: '#3b0f75', spike: '#c4b5fd', sh: 'rgba(0,0,0,.45)' },
    boss: { id: 'orgalorg', name: 'ORGALORG', sc: 1, glow: '250,204,21', shot: 'orb', sf: '#fef9c3', ss: '#713f12', sg: '250,204,21', kf: '#c4b5fd', ks: '#4c1d95', trap: '¡Atrapado por las sombras!', cube: ['#6d28d9', '#c4b5fd'],
      intro: ['¡ORGALORG despierta!', '«WENK.» (pero muy grave)'], ph1: ['¡ORGALORG crece!', 'El cosmos tiembla'], ph2: ['¡Poder cósmico!', '«SOY ORGALORG, DESTRUCTOR DE MUNDOS.»'],
      say: ['«WENK.»', '«Me comeré vuestro planeta.»', '«He visto nacer estrellas.»', '«Arrodillaos ante ORGALORG.»', '«…wenk.»'], win: ['¡Has vencido a ORGALORG!', 'Vuelve a ser un pingüino. «Wenk.»'] },
    end: 'Las sombras se han roto en mil pedazos y ORGALORG vuelve a ser Gunter, el pingüino.' },
  { name: 'Glaciar Eterno', short: 'Glaciar', icon: '🧊', mat: 'hielo eterno', hard: 'Hielo eterno muy duro', prog: 'Glaciar derretido', seed: 4409, sseed: 55555, nz: [13, 29], E: 7.9, got: 0.6,
    start: { x: 1200, y: 1600 }, castle: { x: 1200, y: 760 }, mobs: ['golem', 'blindado', 'tanque', 'arquero', 'zombi', 'fantasma', 'nigromante', 'mortero'], heroes: [['reyhielo', 0.4], ['escarcha', 0.64]],
    pages: ['«El Glaciar Eterno no se derrite. Lleva así diez mil años.»', '«Quien quiera romperlo tendrá que golpear más fuerte que el invierno.»', '«El Rey Hielo vino una vez a pedir hielo prestado. Le dijimos que no.»', '«Sub-Zero vigila el templo. No le hables de su hermano.»', '«Bajo el hielo duermen guerreros. Algunos roncan.»', '«Cuando caiga el último bloque, la primavera volverá a todo Ooo.»'], diary: 'Pergaminos del Lin Kuei',
    trophy: ['🐉', 'Medallón del Lin Kuei'], intro: ['¡El Glaciar Eterno!', 'El hielo más duro de Ooo: el último reino'],
    weak: DH_FIRE, wkI: '🔥', wkT: 'Los de fuego rompen el doble',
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
for (const W of DH_WORLDS) W.matA = (W.mat === 'obsidiana' ? 'la ' : 'el ') + W.mat;
for (const W of DH_WORLDS) W.the = (W.name === 'Nocheósfera' ? 'la ' : 'el ') + W.name;
DH_WORLDS.forEach((W, i) => { W.i = i; });
let DHV = DH_WORLDS[0];   // el reino en el que estás ahora
function dhCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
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
// cada reino tiene su castillo, visto desde arriba: hielo, tarta, volcán, ojo de la Nocheósfera y templo Lin Kuei
function dhCasPol(g, P, f, s, w) { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 3; g.lineJoin = 'round'; g.stroke(); } }
function dhCasSua(g, P, f, s, w) { const n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.beginPath(); g.moveTo(...m(P[n - 1], P[0])); P.forEach((q, i) => g.quadraticCurveTo(q[0], q[1], ...m(q, P[(i + 1) % n]))); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 3; g.stroke(); } }   // contorno redondeado
const dhCasReg = (n, rx, ry, a0, d) => Array.from({ length: d ? n * 2 : n }, (_, i) => { const a = (a0 || 0) + i * TAU / (d ? n * 2 : n), k = d && i % 2 ? d : 1; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; });
const dhCasCir = (g, x, y, r, f, s, w) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w || 2.5; g.stroke(); } };
const DH_CAS = [null,
  (g, K) => {   // tarta de galleta: glaseado que chorrea, piruletas en las esquinas y una guinda
    const L = '#5b1233', onda = (rx, ry, n, h, a0) => { g.beginPath(); const m = Math.max(120, n * 8); for (let i = 0; i <= m; i++) { const a = i / m * TAU, c = Math.abs(Math.cos(a)) ** .55 * Math.sign(Math.cos(a)), q = Math.abs(Math.sin(a)) ** .55 * Math.sign(Math.sin(a)), k = 1 + h * Math.abs(Math.sin(a * n / 2 + a0)); g.lineTo(c * rx * k, q * ry * k); } g.closePath(); };
    g.save(); g.translate(8, 12); onda(136, 80, 1, 0, 0); g.fillStyle = K.sh; g.fill(); g.restore(); onda(136, 80, 1, 0, 0); g.fillStyle = '#b8733a'; g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 26; i++) { const a = i * TAU / 26, c = Math.abs(Math.cos(a)) ** .55 * Math.sign(Math.cos(a)), q = Math.abs(Math.sin(a)) ** .55 * Math.sign(Math.sin(a)); dhCasCir(g, c * 129, q * 73, 2.6, '#7c4418'); }
    onda(112, 58, 22, .07, 0); g.fillStyle = '#d9548f'; g.save(); g.translate(2, 4); g.fill(); g.restore(); g.fillStyle = '#ffd3e6'; g.fill(); g.strokeStyle = L; g.lineWidth = 2.5; g.stroke(); onda(100, 48, 1, 0, 0); g.fillStyle = '#ffeaf4'; g.fill();
    const R = dhRng(9); for (let i = 0; i < 46; i++) { const a = R() * TAU, d = Math.sqrt(R()) * .92, x = Math.cos(a) * 98 * d, y = Math.sin(a) * 46 * d; if (Math.hypot(x, y) < 40) continue; g.save(); g.translate(x, y); g.rotate(R() * 3); g.fillStyle = ['#38bdf8', '#facc15', '#a3e635', '#fb7185', '#a78bfa'][i % 5]; g.beginPath(); g.roundRect(-4.5, -1.7, 9, 3.4, 1.7); g.fill(); g.restore(); }
    const pir = (x, y, r, c) => { dhCasCir(g, x + 6, y + 8, r, K.sh); dhCasCir(g, x, y, r, '#fff', L, 3); g.save(); g.beginPath(); g.arc(x, y, r - 1.5, 0, TAU); g.clip(); g.fillStyle = c; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; g.beginPath(); g.moveTo(x, y); for (let q = 0; q <= 8; q++) g.lineTo(x + Math.cos(a + q * .16) * r * q / 8, y + Math.sin(a + q * .16) * r * q / 8); for (let q = 8; q >= 0; q--) g.lineTo(x + Math.cos(a + .52 + q * .16) * r * q / 8, y + Math.sin(a + .52 + q * .16) * r * q / 8); g.fill(); } g.restore(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - r * .38, y - r * .45, r * .3, r * .15, -.7, 0, TAU); g.fill(); };
    pir(-126, -66, 30, '#e11d62'); pir(126, -66, 30, '#38bdf8'); pir(-126, 66, 28, '#a3d635'); pir(126, 66, 28, '#f59e0b');
    dhCasPol(g, dhCasReg(9, 42, 42, .2, .84), '#fff', L, 2.6); dhCasPol(g, dhCasReg(9, 31, 31, .55, .84), '#ffe4f0', '#e39abd', 2); dhCasCir(g, 0, 0, 17, '#d4143c', L, 3); dhCasCir(g, -5, -6, 5, '#ff8fa6'); g.strokeStyle = '#3f7d1f'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(3, -3); g.quadraticCurveTo(14, -14, 27, -14); g.stroke();
    for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#a3622d' : '#c98a4d'; g.fillRect(-22 + k * 9, 64, 9, 32); } g.strokeStyle = L; g.lineWidth = 2.6; g.strokeRect(-22, 64, 45, 32);
  },
  (g, K) => {   // fortaleza volcánica: muralla de ocho lados, cráter de lava y cuernos
    const L = K.line, O = dhCasReg(8, 148, 96, TAU / 16); g.save(); g.translate(8, 12); dhCasPol(g, O, K.sh); g.restore();
    const cuerno = (x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); dhCasPol(g, [[-6, -w], [l * .5, -w * .55], [l, 0], [l * .5, w * .55], [-6, w]], '#4a4148', L, 2.6); dhCasPol(g, [[-4, -w * .7], [l * .5, -w * .4], [l * .92, 0], [-4, 0]], '#857781'); g.restore(); }; for (const [x, y] of O) cuerno(x * .9, y * .9, Math.atan2(y, x), 36, 14);
    dhCasPol(g, O, '#33262a', L, 3.5); dhCasPol(g, dhCasReg(8, 134, 84, TAU / 16), '#4d3a3c'); dhCasPol(g, dhCasReg(8, 112, 66, TAU / 16), '#241a1e', L, 2.6);
    const R = dhRng(4); for (let i = 0; i < 9; i++) { let a = i * TAU / 9 + R() * .4, r = 46, x = Math.cos(a) * r * 1.2, y = Math.sin(a) * r * .8; const Q = [[x, y]]; while (r < 92) { r += 11 + R() * 8; a += (R() - .5) * .34; Q.push([Math.cos(a) * r * 1.35, Math.sin(a) * r * .82]); } for (const [c, w] of [['#b4310a', 8], ['#ff8a1f', 4.4], ['#ffe08a', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); Q.forEach(q => g.lineTo(q[0], q[1])); g.stroke(); } }
    const boca = (k, c, s) => { const r = dhRng(12), P = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = .88 + .22 * r(); P.push([Math.cos(a) * 58 * k * q, Math.sin(a) * 42 * k * q]); } dhCasSua(g, P, c, s, 3); }; boca(1.28, '#5d4b4f', L); boca(1.08, '#2b1d20'); boca(1, '#c2370c'); boca(.8, '#ff7a18'); boca(.52, '#ffc04a'); boca(.26, '#fff0b0'); dhCasCir(g, -24, 12, 5, '#ffc04a'); dhCasCir(g, 26, -13, 4, '#ffc04a');
    for (const x of [-124, 124]) for (const y of [-50, 50]) { dhCasCir(g, x, y, 17, '#5d4b4f', L, 3); dhCasCir(g, x, y, 11, '#c2370c', L, 2); dhCasCir(g, x, y, 6.5, '#ffb02e'); } g.fillStyle = K.door; g.beginPath(); g.roundRect(-20, 74, 40, 16, 4); g.fill(); g.strokeStyle = L; g.stroke();
  },
  (g, K) => {   // el ojo de la Nocheósfera: tentáculos de piedra alrededor y un ojo que mira hacia arriba
    const L = K.line, brazo = (a, l, w, d) => { const n = 14, I = [], D = []; for (let i = 0; i <= n; i++) { const u = i / n, b = a + d * u * u * 1.5, x = Math.cos(b) * (70 + l * u) * 1.22, y = Math.sin(b) * (50 + l * u) * .92, v = b + d * u * 1.4 + Math.PI / 2, q = w * (1 - u) ** .7 + .6; I.push([x + Math.cos(v) * q, y + Math.sin(v) * q]); D.unshift([x - Math.cos(v) * q, y - Math.sin(v) * q]); } return [I, D]; };
    const B = Array.from({ length: 9 }, (_, i) => brazo(i * TAU / 9 + .25, 48 + 12 * (i % 2), 17, i % 2 ? .42 : -.42)); g.save(); g.translate(8, 12); for (const [I, D] of B) dhCasPol(g, I.concat(D), K.sh); g.restore(); for (const [I, D] of B) { dhCasPol(g, I.concat(D), '#5b21a6', L, 3); g.strokeStyle = '#a374f0'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); D.slice(3, 12).forEach((q, i) => g.lineTo(q[0] * .985 + I[11 - i][0] * .015, q[1] * .985)); g.stroke(); }
    dhCasPol(g, dhCasReg(26, 118, 74, 0), '#2e1065', L, 3.5); dhCasPol(g, dhCasReg(26, 106, 64, 0), '#4c1d95'); for (let i = 0; i < 18; i++) { const a = i * TAU / 18; dhCasPol(g, [[Math.cos(a - .09) * 112, Math.sin(a - .09) * 69], [Math.cos(a) * 82, Math.sin(a) * 47], [Math.cos(a + .09) * 112, Math.sin(a + .09) * 69]], '#ede9fe', L, 1.8); }
    g.beginPath(); g.moveTo(-84, 0); g.quadraticCurveTo(0, -78, 84, 0); g.quadraticCurveTo(0, 78, -84, 0); g.fillStyle = '#f3ecd6'; g.fill(); g.strokeStyle = L; g.lineWidth = 3.5; g.stroke(); g.save(); g.clip(); g.fillStyle = 'rgba(90,30,120,.28)'; g.beginPath(); g.ellipse(0, -44, 90, 28, 0, 0, TAU); g.fill(); g.restore();
    dhCasCir(g, 0, 0, 33, '#15803d', L, 3); dhCasCir(g, 0, 0, 26, '#4ade80'); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; g.strokeStyle = '#15803d'; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); g.lineTo(Math.cos(a) * 25, Math.sin(a) * 25); g.stroke(); } g.beginPath(); g.ellipse(0, 0, 8, 25, 0, 0, TAU); g.fillStyle = '#0c0420'; g.fill(); g.beginPath(); g.ellipse(-11, -13, 7, 5, -.6, 0, TAU); g.fillStyle = '#fff'; g.fill();
  },
  (g, K) => {   // templo Lin Kuei: tejado de tres pisos con las esquinas levantadas, nieve y braseros azules
    const L = '#0b3a4a', piso = (w, h, c, c2, s) => { const e = 9 * s, P = [[-w - e, -h - e], [-w * .5, -h], [0, -h - 1], [w * .5, -h], [w + e, -h - e], [w, -h * .4], [w, h * .4], [w + e, h + e], [w * .5, h], [0, h + 1], [-w * .5, h], [-w - e, h + e], [-w, h * .4], [-w, -h * .4]]; g.save(); g.translate(5 * s, 8 * s); dhCasPol(g, P, 'rgba(8,40,60,.4)'); g.restore(); dhCasPol(g, P, c, L, 3); const i = w * .5, j = h * .34; dhCasPol(g, [[-w - e + 4, -h - e + 4], [0, -h + 2], [w + e - 4, -h - e + 4], [i, -j], [-i, -j]], c2); dhCasPol(g, [[w + e - 4, h + e - 4], [w - 2, 0], [w + e - 4, -h - e + 4], [i, -j], [i, j]], 'rgba(0,30,50,.22)'); g.strokeStyle = 'rgba(8,50,70,.45)'; g.lineWidth = 1.5; for (let x = -w + 9; x < w; x += 10) { const k = clamp(x / i, -1, 1) * i; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x, q * h * .97); g.lineTo(k * .98, q * j); g.stroke(); } } for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.strokeStyle = L; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x * i, y * j); g.quadraticCurveTo(x * w * .8, y * h * .8, x * (w + e), y * (h + e)); g.stroke(); g.strokeStyle = '#e8fbff'; g.lineWidth = 3.4; g.stroke(); } };
    g.save(); g.translate(8, 12); g.fillStyle = K.sh; g.beginPath(); g.roundRect(-150, -88, 300, 176, 8); g.fill(); g.restore(); g.fillStyle = '#6f8fa0'; g.beginPath(); g.roundRect(-150, -88, 300, 176, 8); g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke(); g.fillStyle = '#8fb0bf'; g.beginPath(); g.roundRect(-142, -80, 284, 160, 5); g.fill(); g.strokeStyle = 'rgba(11,58,74,.3)'; g.lineWidth = 1.4; for (let x = -118; x < 142; x += 24) { g.beginPath(); g.moveTo(x, -80); g.lineTo(x, 80); g.stroke(); } for (let y = -56; y < 80; y += 24) { g.beginPath(); g.moveTo(-142, y); g.lineTo(142, y); g.stroke(); }
    piso(112, 60, '#1c7f97', '#35a9c0', 1.1); piso(74, 38, '#176a80', '#2f9cb4', .9); piso(36, 19, '#1c7f97', '#4cc4d8', .7); g.strokeStyle = L; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-19, 0); g.lineTo(19, 0); g.stroke(); g.strokeStyle = '#ffe08a'; g.lineWidth = 5; g.stroke();
    const N = dhRng(21); for (let i = 0; i < 13; i++) { const x = -116 + 232 * N(), y = (i % 2 ? -1 : 1) * (40 + 20 * N()); const R0 = 9 + 8 * N(), P = []; for (let k = 0; k < 9; k++) { const a = k * TAU / 9, q = R0 * (.75 + .4 * N()); P.push([x + Math.cos(a) * q * 1.4, y + Math.sin(a) * q * .8]); } dhCasSua(g, P.map(q => [q[0] + 1, q[1] + 2.5]), '#9fd3e2'); dhCasSua(g, P, '#f6feff'); }
    for (const x of [-132, 132]) for (const y of [-70, 70]) { dhCasCir(g, x + 3, y + 5, 14, 'rgba(8,40,60,.4)'); dhCasCir(g, x, y, 14, '#33505e', L, 2.8); dhCasCir(g, x, y, 9, '#22b8dc'); dhCasCir(g, x - 1, y - 1, 5, '#d9fbff'); } g.fillStyle = K.door; g.fillRect(-20, 76, 40, 14); g.strokeStyle = L; g.lineWidth = 2.5; g.strokeRect(-20, 76, 40, 14);
  }];
function dhCastleDraw(g, cx, cy) {   // el del Reino Helado: torres con tejado cónico y carámbanos
  const K = DHV.cas, otro = DH_CAS[DHV.i]; if (otro) { g.save(); g.translate(cx, cy); otro(g, K); g.restore(); return; }
  g.save(); g.translate(cx, cy);
  const tower = (x, y, r) => { g.fillStyle = K.sh; g.beginPath(); g.arc(x + 6, y + 8, r, 0, TAU); g.fill();
    const gr = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 2, x, y, r); gr.addColorStop(0, K.hi); gr.addColorStop(0.6, K.mid); gr.addColorStop(1, K.lo); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    for (let k = 0; k < 10; k++) { const a0 = k * TAU / 10, a1 = (k + 1) * TAU / 10, lit = Math.cos((a0 + a1) / 2 + 2.4); g.fillStyle = lit > 0 ? `rgba(255,255,255,${0.25 + lit * 0.55})` : `rgba(0,0,0,${-lit * 0.4})`; g.beginPath(); g.moveTo(x - r * 0.08, y - r * 0.08); g.arc(x, y, r * 0.97, a0, a1); g.closePath(); g.fill(); }
    g.strokeStyle = K.line; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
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
