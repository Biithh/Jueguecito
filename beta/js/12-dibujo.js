'use strict';
// =============================================================== dibujo
function hash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); }

// textura del suelo dibujada una sola vez (hierba seca, piedrecitas y grietas) y repetida
const BIOMES = {
  bosque:     { name: 'Bosque perdido', grade: 'rgba(60,140,90,.35)', base: '#142019', patches: ['24,44,30', '30,38,26'], grass: ['rgba(84,120,72,.5)', 'rgba(58,90,60,.5)'], pebble: ['#273a2c', '#2c3a30'], cracks: 'rgba(0,0,0,.35)',
                dark: 0.45, mote: 'firefly', props: { flowers: 42, bush: 48, rock: 19, tree: 70, ruin: 22, bigmush: 29 }, rock: ['#57534e', '#4b5563', '#5b5146'] },
  desierto:   { name: 'Planeta de arena', grade: 'rgba(255,170,70,.35)', base: '#7a5a30', patches: ['150,112,62', '110,80,40'], grass: ['rgba(160,120,60,.35)', 'rgba(120,90,46,.35)'], pebble: ['#9a7646', '#7f5f36'], cracks: 'rgba(80,50,20,.25)',
                dark: 0.15, mote: 'sand', dunes: true, props: { rock: 29, bones: 16, spice: 35, harvester: 6, wormbones: 5 }, rock: ['#92400e', '#78350f', '#a16207'] },
  nieve:      { name: 'El Muro', grade: 'rgba(150,200,255,.35)', icewall: true, base: '#a9b6c6', patches: ['226,234,242', '150,166,186'], grass: ['rgba(100,116,139,.35)', 'rgba(148,163,184,.4)'], pebble: ['#7d8ea5', '#5f6f86'], cracks: 'rgba(80,100,130,.3)',
                dark: 0.25, mote: 'snow', props: { pine: 64, rock: 26, tent: 16, tower: 8, barrelfire: 19 }, rock: ['#94a3b8', '#64748b', '#cbd5e1'] },
  cementerio: { name: 'Pueblo de Halloween', grade: 'rgba(140,70,200,.4)', base: '#17121f', patches: ['40,24,52', '24,34,30'], grass: ['rgba(70,60,90,.5)', 'rgba(44,60,48,.5)'], pebble: ['#2a2438', '#30343c'], cracks: 'rgba(0,0,0,.4)',
                dark: 0.6, mote: 'wisp', props: { grave: 48, deadtree: 35, pumpkin: 64, crookhouse: 14, scarecrow: 13 }, rock: ['#3f3f46', '#44403c', '#52525b'] },
  volcan:     { name: 'Volcán', base: '#1d1311', patches: ['70,24,14', '44,26,22'], grass: ['rgba(120,50,20,.35)', 'rgba(90,40,20,.35)'], pebble: ['#2f231e', '#3d2b23'], cracks: 'rgba(249,115,22,.55)',
                dark: 0.5, mote: 'ember', props: { lava: 24, rock: 30, deadtree: 12 }, rock: ['#292524', '#3f2e2a', '#1c1917'] },
  ciudad:     { name: 'Ciudad', base: '#2a2d33', patches: ['48,52,60', '36,38,44'], grass: ['rgba(80,90,70,.25)', 'rgba(70,74,80,.3)'], pebble: ['#3a3d44', '#44474f'], cracks: 'rgba(0,0,0,.45)',
                dark: 0.45, mote: 'rain', city: true, noBoulders: true, props: { building: 16, car: 26, lamp: 30, bin: 22, hydrant: 14, crate: 18 }, rock: ['#52525b', '#4b5563', '#57534e'] },
  pantano:    { name: 'Pantano', base: '#1a2418', patches: ['34,52,30', '22,40,34'], grass: ['rgba(90,120,60,.5)', 'rgba(60,90,50,.5)'], pebble: ['#2f3a2a', '#283326'], cracks: 'rgba(0,0,0,.35)',
                dark: 0.55, mote: 'firefly', props: { puddle: 30, reeds: 40, lily: 18, mushroom: 24, deadtree: 20, log: 12 }, rock: ['#3f4a36', '#4b5563', '#3f3f46'] },
  cristal:    { name: 'Cueva de cristal', base: '#1a1428', patches: ['50,30,80', '30,24,60'], grass: ['rgba(120,90,180,.3)', 'rgba(90,70,150,.3)'], pebble: ['#2e2648', '#3b2f5c'], cracks: 'rgba(192,132,252,.35)',
                dark: 0.6, mote: 'wisp', props: { crystal: 34, shard: 40, rock: 18 }, rock: ['#3b2f5c', '#2e2648', '#4c3d75'] },
  laberinto:  { name: 'Laberinto amarillo', base: '#a8964c', patches: ['190,172,92', '150,134,64'], grass: ['rgba(120,104,40,.25)', 'rgba(150,130,60,.25)'], pebble: ['#9c8a44', '#8c7b3a'], cracks: 'rgba(90,76,30,.25)',
                dark: 0.38, mote: 'sand', maze: true, size: 8000, noBoulders: true, carpet: true, props: {}, rock: ['#a8964c', '#8c7b3a', '#b8a65a'] },
  agencia:    { name: 'Agencia del tiempo', base: '#3a2a1c', patches: ['90,60,30', '60,40,24'], grass: ['rgba(120,80,40,.2)', 'rgba(90,60,30,.2)'], pebble: ['#4a3420', '#3a2a18'], cracks: 'rgba(0,0,0,.3)',
                dark: 0.3, mote: 'sand', tva: true, size: 1600, noBoulders: true, props: {}, rock: ['#78716c', '#57534e', '#a8a29e'] },
  nave:       { name: 'Nave de carga', grade: 'rgba(60,160,170,.35)', base: '#22272e', patches: ['44,50,58', '30,34,40'], grass: ['rgba(100,110,120,.12)', 'rgba(80,90,100,.12)'], pebble: ['#2f353d', '#3a414b'], cracks: 'rgba(0,0,0,.4)',
                dark: 0.62, mote: 'dust', metal: true, ship: true, size: 4400, noBoulders: true, props: { shipcrate: 64, console: 42, egg: 35, cryo: 16, pipes: 48, vent: 48 }, rock: ['#4b5563', '#374151', '#6b7280'] },
  reino:      { name: 'Reino Champiñón', grade: 'rgba(255,240,150,.3)', base: '#3f8f3a', patches: ['90,170,70', '60,130,50'], grass: ['rgba(34,90,30,.5)', 'rgba(120,190,90,.5)'], pebble: ['#4d7c3a', '#5b8f45'], cracks: 'rgba(0,0,0,.1)',
                dark: 0.08, mote: 'none', noBoulders: true, props: { pipe: 22, qblock: 35, brick: 42, hill: 16, mushhouse: 10, flowers: 32 }, rock: ['#a16207', '#92400e', '#b45309'] },
  estrella:   { name: 'Estación de combate', grade: 'rgba(80,120,200,.35)', base: '#1d2127', patches: ['40,44,52', '28,30,36'], grass: ['rgba(90,100,110,.1)', 'rgba(70,80,90,.1)'], pebble: ['#2a2f37', '#333a44'], cracks: 'rgba(0,0,0,.4)',
                dark: 0.3, mote: 'none', metal: true, trench: true, noBoulders: true, props: { console: 29, turret: 22, fighter: 13, vent: 54, shipcrate: 26 }, rock: ['#4b5563', '#374151', '#6b7280'] },
  base:       { sizeW: 2600, name: 'Tu base', base: '#2b2f37', patches: ['60,66,78', '44,48,58'], grass: ['rgba(120,130,150,.1)', 'rgba(90,100,120,.1)'], pebble: ['#353b46', '#3d4452'], cracks: 'rgba(0,0,0,.25)',
                dark: 0, mote: 'none', size: 1700, noBoulders: true, props: {}, rock: ['#4b5563', '#374151', '#6b7280'] },
  helado:     { sizeW: 2400, size: 1720, name: 'Reino Helado', base: '#3f7d34', patches: ['86,150,64', '45,98,40'], grass: ['rgba(120,190,90,.2)', 'rgba(60,120,50,.2)'], pebble: ['#9ca3af', '#6b7280'], cracks: 'rgba(0,0,0,.2)',
                dark: 0, mote: 'none', noBoulders: true, props: {}, rock: ['#9ca3af', '#6b7280', '#d1d5db'] },   // modo incremental (130-deshielo.js): el suelo lo dibuja dhFloor
  tren:       { name: 'Tren en marcha', grade: 'rgba(255,200,140,.25)', base: '#3b342c', patches: ['70,62,52', '50,44,36'], grass: ['rgba(90,80,60,.25)', 'rgba(70,60,50,.25)'], pebble: ['#4a4238', '#57504a'], cracks: 'rgba(0,0,0,.3)',
                dark: 0.25, mote: 'none', train: true, noBoulders: true, props: {}, rock: ['#57534e', '#44403c', '#78716c'] },
  barco:      { name: 'Barco en la tormenta', grade: 'rgba(60,90,140,.45)', base: '#0b2233', patches: ['16,50,74', '10,34,52'], grass: ['rgba(30,70,100,.3)', 'rgba(20,50,80,.3)'], pebble: ['#123247', '#0f2a3d'], cracks: 'rgba(0,0,0,.2)',
                dark: 0.55, mote: 'rain', boat: true, noBoulders: true, props: {}, rock: ['#57534e', '#44403c', '#78716c'] },
  hogwarts:   { name: 'Colegio de magia', grade: 'rgba(255,190,110,.3)', base: '#3a3631', patches: ['70,64,58', '52,48,44'], grass: ['rgba(90,84,76,.2)', 'rgba(60,56,50,.2)'], pebble: ['#45403a', '#4f4943'], cracks: 'rgba(0,0,0,.35)',
                dark: 0.5, mote: 'dust', castle: true, size: 4000, noBoulders: true, props: {}, rock: ['#78716c', '#57534e', '#a8a29e'] },
  ooo:        { name: 'La Tierra de Ooo', grade: 'rgba(255,200,230,.18)', base: '#6fbf5a', patches: ['120,200,100', '90,170,80'], grass: ['rgba(60,140,60,.25)', 'rgba(90,170,80,.25)'], pebble: ['#7fc96a', '#5fae52'], cracks: 'rgba(0,0,0,.08)',
                dark: 0.05, mote: 'none', ooo: true, noBoulders: true, props: {}, rock: ['#a8a29e', '#78716c', '#d6d3d1'] },
  sanctum:    { name: 'Sanctum (Los 100)', grade: 'rgba(255,140,180,.2)', base: '#3f7a4a', patches: ['70,140,80', '50,110,66'], grass: ['rgba(120,190,110,.3)', 'rgba(80,150,90,.3)'], pebble: ['#4f8a58', '#427a4c'], cracks: 'rgba(0,0,0,.12)',
                dark: 0.1, mote: 'firefly', sanctum: true, noBoulders: true, props: {}, rock: ['#a8a29e', '#78716c', '#d6d3d1'] },
  claro:      { name: 'El Laberinto (El Claro)', size: 4800, grade: 'rgba(160,170,150,.2)', base: '#565c58', patches: ['96,102,98', '74,80,76'], grass: ['rgba(90,120,80,.2)', 'rgba(70,100,70,.2)'], pebble: ['#666c68', '#4c524e'], cracks: 'rgba(0,0,0,.3)',
                dark: 0.25, mote: 'none', claro: true, noBoulders: true, props: {}, rock: ['#78716c', '#57534e', '#a8a29e'] },
  camping:    { name: 'Campamento Cristal', grade: 'rgba(90,150,110,.3)', base: '#2c4a2e', patches: ['52,92,54', '36,70,44'], grass: ['rgba(110,160,90,.35)', 'rgba(70,120,70,.35)'], pebble: ['#45603c', '#3a5434'], cracks: 'rgba(0,0,0,.2)',
                dark: 0.15, mote: 'firefly', camping: true, noBoulders: true, props: {}, rock: ['#6b7280', '#57534e', '#78716c'] },
  jurasico:   { name: 'Parque jurásico', grade: 'rgba(80,160,90,.3)', base: '#2f5a2a', patches: ['56,100,46', '40,78,36'], grass: ['rgba(110,170,80,.35)', 'rgba(80,140,60,.35)'], pebble: ['#4a6b3a', '#3d5c30'], cracks: 'rgba(0,0,0,.2)',
                dark: 0.2, mote: 'firefly', jurassic: true, noBoulders: true, props: {}, rock: ['#6b7280', '#57534e', '#78716c'] },
  coliseo:    { name: 'Coliseo romano', grade: 'rgba(255,200,120,.3)', base: '#8a6b45', patches: ['170,135,90', '140,110,70'], grass: ['rgba(120,90,50,.25)', 'rgba(150,120,70,.25)'], pebble: ['#9c7b52', '#7a5c38'], cracks: 'rgba(60,40,20,.25)',
                dark: 0.15, mote: 'sand', colosseum: true, noBoulders: true, props: {}, rock: ['#a8a29e', '#78716c', '#d6d3d1'] },
  shibuya:    { name: 'Shibuya', grade: 'rgba(120,80,220,.35)', base: '#24262c', patches: ['44,46,54', '34,36,42'], grass: ['rgba(80,80,90,.15)', 'rgba(60,60,70,.15)'], pebble: ['#30333a', '#3a3d44'], cracks: 'rgba(0,0,0,.4)',
                dark: 0.5, mote: 'rain', shibuya: true, noBoulders: true, props: {}, rock: ['#52525b', '#4b5563', '#57534e'] },
  super:      { name: 'Supermercado', grade: 'rgba(220,240,255,.2)', base: '#d6d3d1', patches: ['220,218,214', '200,198,194'], grass: ['rgba(120,120,120,.05)', 'rgba(150,150,150,.05)'], pebble: ['#c7c4c0', '#bdbab5'], cracks: 'rgba(0,0,0,.08)',
                dark: 0.05, mote: 'none', market: true, noBoulders: true, props: {}, rock: ['#a8a29e', '#78716c', '#d6d3d1'] },
  namek:      { name: 'Planeta Namek', grade: 'rgba(120,255,200,.25)', base: '#1d6b5c', patches: ['40,140,110', '20,100,90'], grass: ['rgba(80,200,150,.2)', 'rgba(40,160,120,.2)'], pebble: ['#2a7f6c', '#227060'], cracks: 'rgba(0,0,0,.15)',
                dark: 0.12, mote: 'none', namek: true, noBoulders: true, props: {}, rock: ['#5b8f7a', '#3f7a66', '#6fae95'] },
  cubos:      { name: 'Mundo de cubos', grade: 'rgba(255,240,180,.25)', base: '#4e7f34', patches: ['92,140,60', '70,112,46'], grass: ['rgba(40,90,30,.4)', 'rgba(100,160,70,.4)'], pebble: ['#5f6b5a', '#6b7280'], cracks: 'rgba(0,0,0,.15)',
                dark: 0.2, mote: 'none', cubes: true, noBoulders: true, props: { cubetree: 64, cubestone: 29, water: 11, lavapool: 5, cubeflower: 48 }, rock: ['#6b7280', '#57534e', '#78716c'] },
};
let curEra = 'oficina';
function setWorldSize() { const B = BIOMES[curBiome] || {}, sz = B.size || 3200; WORLD.h = sz; WORLD.w = B.sizeW || sz; }   // la base es más ancha que alta
// épocas de las salas de la Agencia del tiempo
const ERAS = {
  oficina:     { name: 'Oficina central', floor: '#7c4a1e', tile: '#9a5b25', props: { desk: 4, crate: 2, bin: 3, lamp: 2 } },
  prehistoria: { name: 'Prehistoria', floor: '#2f4a1f', tile: '#3d5c27', props: { bush: 6, rock: 4, bones: 3, tree: 3, fern: 6 } },
  vikinga:     { name: 'Era vikinga', floor: '#5b3a1e', tile: '#6f4826', props: { vshield: 5, runestone: 3, barrelfire: 2, crate: 2 } },
  medieval:    { name: 'Edad Media', floor: '#4b4f57', tile: '#5b6069', props: { pillar: 3, banner: 3, crate: 3, barrelfire: 1 } },
  futuro:      { name: 'Futuro', floor: '#0f172a', tile: '#0e7490', props: { holo: 4, crystal: 2, lamp: 4 } },
  oeste:       { name: 'Lejano Oeste', floor: '#8a5a2b', tile: '#a16b34', props: { cactus: 5, crate: 3, bones: 2 } },
  egipto:      { name: 'Antiguo Egipto', floor: '#b08a46', tile: '#c9a35a', props: { pillar: 4, bones: 2, runestone: 2 } },
  hielo:       { name: 'Era glacial', floor: '#94a3b8', tile: '#cbd5e1', props: { pine: 4, rock: 3, crystal: 2 } },
  destruccion: { name: 'Fin del mundo', floor: '#3f3f46', tile: '#52525b', props: { wreck: 3, rubble: 6, barrelfire: 3 } },
};
let curBiome = OPT.map && OPT.map !== 'aleatorio' ? OPT.map : 'bosque';
const groundPatterns = {};
let groundPattern = null;
function makeGround() {
  const B = BIOMES[curBiome] || BIOMES.bosque;
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = B.base; g.fillRect(0, 0, S, S);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {      // manchas suaves de color
    const x = rnd() * S, y = rnd() * S, r = 40 + rnd() * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const col = rnd() < 0.5 ? B.patches[0] : B.patches[1];
    gr.addColorStop(0, `rgba(${col},.55)`); gr.addColorStop(1, `rgba(${col},0)`);
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.save(); g.translate(ox, oy); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.18)'; g.fillRect(rnd() * S, rnd() * S, 2, 2); }
  g.lineCap = 'round';
  for (let i = 0; i < (B.metal || B.cubes ? 0 : 70); i++) {      // matas de hierba
    const x = rnd() * S, y = rnd() * S;
    g.strokeStyle = rnd() < 0.5 ? B.grass[0] : B.grass[1]; g.lineWidth = 1.4;
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.32 + (rnd() - 0.5) * 0.2, l = 5 + rnd() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  }
  for (let i = 0; i < 40; i++) {      // piedrecitas
    const x = rnd() * S, y = rnd() * S, r = 2 + rnd() * 5;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 1.5, y + 2, r, r * 0.7, 0, 0, TAU); g.fill();
    g.fillStyle = rnd() < 0.5 ? B.pebble[0] : B.pebble[1]; g.beginPath(); g.ellipse(x, y, r, r * 0.75, rnd(), 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.25, 0, 0, TAU); g.fill();
  }
  g.strokeStyle = B.cracks; g.lineWidth = curBiome === 'volcan' ? 2 : 1.2;
  for (let i = 0; i < (curBiome === 'volcan' ? 16 : 9); i++) {       // grietas
    let x = rnd() * S, y = rnd() * S, a = rnd() * TAU;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { a += (rnd() - 0.5) * 1.2; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); }
    g.stroke();
  }
  if (B.carpet) {   // moqueta vieja y húmeda con manchas
    g.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 0; k < S; k += 4) g.fillRect(0, k, S, 1);
    for (let i = 0; i < 12; i++) { const x = rnd() * S, y = rnd() * S, r = 10 + rnd() * 30; g.fillStyle = 'rgba(90,76,30,.18)'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(), 0, TAU); g.fill(); }
  }
  if (B.dunes) {   // ondas de las dunas
    g.strokeStyle = 'rgba(70,45,20,.22)'; g.lineWidth = 2;
    for (let k = 0; k < 14; k++) { const y0 = k * 38 + rnd() * 10; g.beginPath(); for (let x = -10; x <= S + 10; x += 16) g.lineTo(x, y0 + Math.sin(x * 0.024 + k) * 9); g.stroke(); }
    g.strokeStyle = 'rgba(255,230,170,.15)'; for (let k = 0; k < 14; k++) { const y0 = k * 38 + 6; g.beginPath(); for (let x = -10; x <= S + 10; x += 16) g.lineTo(x, y0 + Math.sin(x * 0.024 + k) * 9); g.stroke(); }
  }
  if (B.metal) {   // planchas de metal con remaches
    const T = 64;
    for (let x = 0; x < S; x += T) for (let y = 0; y < S; y += T) { g.fillStyle = (x / T + y / T) % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.12)'; g.fillRect(x + 1, y + 1, T - 2, T - 2); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(x, y, T, T); g.fillStyle = 'rgba(200,210,220,.25)'; for (const [rx, ry] of [[5, 5], [T - 5, 5], [5, T - 5], [T - 5, T - 5]]) { g.beginPath(); g.arc(x + rx, y + ry, 1.6, 0, TAU); g.fill(); } }
    if (B.trench) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 230, S, 52); g.fillStyle = 'rgba(148,163,184,.12)'; for (let x = 0; x < S; x += 24) g.fillRect(x, 236, 12, 40); }
    else { g.fillStyle = 'rgba(250,204,21,.18)'; for (let x = 0; x < S; x += 32) { g.fillRect(x, 126, 16, 6); } }
  }
  if (B.cubes) {   // suelo de cubos de hierba
    const T = 32;
    for (let x = 0; x < S; x += T) for (let y = 0; y < S; y += T) {
      g.fillStyle = ['#5b8c3a', '#558536', '#62963f', '#4f7d31'][Math.floor(rnd() * 4)]; g.fillRect(x, y, T, T);
      for (let k = 0; k < 6; k++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.07)'; g.fillRect(x + Math.floor(rnd() * 8) * 4, y + Math.floor(rnd() * 8) * 4, 4, 4); }
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, T - 1, T - 1);
    }
  }
  if (B.city) {   // calles: aceras, asfalto y líneas de la carretera
    g.fillStyle = '#4b5059'; g.fillRect(0, 0, S, 70); g.fillRect(0, 0, 70, S);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; for (let k = 0; k < S; k += 22) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 70); g.moveTo(0, k); g.lineTo(70, k); g.stroke(); }
    g.fillStyle = '#6b7280'; g.fillRect(0, 70, S, 4); g.fillRect(70, 0, 4, S);
    g.fillStyle = 'rgba(250,204,21,.75)'; for (let k = 90; k < S; k += 60) { g.fillRect(k, 290, 30, 4); g.fillRect(290, k, 4, 30); }
    g.fillStyle = 'rgba(241,245,249,.7)'; for (let k = 0; k < 6; k++) { g.fillRect(80 + k * 12, 100, 7, 40); }
  }
  groundPatterns[curBiome] = mainCtx.createPattern(c, 'repeat');
}
let vignette = null;
function makeVignette() {
  vignette = document.createElement('canvas'); vignette.width = Math.max(1, VW); vignette.height = Math.max(1, VH);
  const g = vignette.getContext('2d');
  const gr = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.75);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.38)');
  g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
}
window.addEventListener('resize', makeVignette);

// ---------- decorado del mapa (rocas, arbustos, flores, tocones, tumbas, columnas y árboles)
let props = [], solids = [], mapWalls = [], mapRooms = null, mapDoors = [], baseWalls = [];
// paredes fijas del mapa (rectángulos): laberinto y salas
let wallGrid = null, wallGridRef = null, wallGridN = -1;
const WG = 256, WG_M = 90;   // tamaño de celda y margen (radio máximo de lo que choca)
function wallsNear(x, y) {   // paredes que pueden tocar un punto (rejilla que se rehace sola si cambian las paredes)
  if (mapWalls.length < 40) return mapWalls;
  if (wallGridRef !== mapWalls || wallGridN !== mapWalls.length) {
    wallGrid = new Map(); wallGridRef = mapWalls; wallGridN = mapWalls.length;
    for (const w of mapWalls) { const i0 = Math.floor((w.x - WG_M) / WG), i1 = Math.floor((w.x + w.w + WG_M) / WG), j0 = Math.floor((w.y - WG_M) / WG), j1 = Math.floor((w.y + w.h + WG_M) / WG); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * 4096 + j; let l = wallGrid.get(k); if (!l) wallGrid.set(k, l = []); l.push(w); } }
  }
  return wallGrid.get(Math.floor(x / WG) * 4096 + Math.floor(y / WG)) || [];
}
function pushOutWalls(o) {
  for (const w of wallsNear(o.x, o.y)) {
    if (w.nocol) continue;
    if (o.x < w.x - o.r || o.x > w.x + w.w + o.r || o.y < w.y - o.r || o.y > w.y + w.h + o.r) continue;
    const nx = clamp(o.x, w.x, w.x + w.w), ny = clamp(o.y, w.y, w.y + w.h), dx = o.x - nx, dy = o.y - ny, dd = dx * dx + dy * dy;
    if (dd >= o.r * o.r) continue;
    if (dd > 0.0001) { const d = Math.sqrt(dd); o.x = nx + dx / d * o.r; o.y = ny + dy / d * o.r; }
    else {
      const l = o.x - w.x, r = w.x + w.w - o.x, t = o.y - w.y, b = w.y + w.h - o.y, m = Math.min(l, r, t, b);
      if (m === l) o.x = w.x - o.r; else if (m === r) o.x = w.x + w.w + o.r; else if (m === t) o.y = w.y - o.r; else o.y = w.y + w.h + o.r;
    }
  }
}
// rejilla para saber rápido qué obstáculos hay cerca de un punto
let solidGrid = new Map();
const SG = 128;
function buildSolidGrid() {
  solidGrid = new Map();
  for (const o of solids) {
    if (!o.solid || o.solid < 9) continue;
    const r = o.solid, i0 = Math.floor((o.x - r) / SG), i1 = Math.floor((o.x + r) / SG), j0 = Math.floor((o.y - r) / SG), j1 = Math.floor((o.y + r) / SG);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i * 4096 + j; let l = solidGrid.get(k); if (!l) solidGrid.set(k, l = []); l.push(o); }
  }
}
function solidAt(x, y) {   // ¿hay un tronco, roca, edificio... en este punto?
  const l = solidGrid.get(Math.floor(x / SG) * 4096 + Math.floor(y / SG)); if (!l) return false;
  for (const o of l) if ((x - o.x) ** 2 + (y - o.y) ** 2 < (o.solid * 0.85) ** 2) return true;
  return false;
}
function worldBlockAt(x, y) { for (const z of blockList) if (z.world && Math.abs(x - z.x) < 20 && Math.abs(y - z.y) < 20) return true; return false; }
function obstacleAt(x, y) { return (mapWalls.length && wallHit(x, y, 0)) || solidAt(x, y) || (blockList.length && worldBlockAt(x, y)); }
// ¿se ve el punto 2 desde el punto 1? (no hay pared, árbol ni roca en medio)
function losBlocked(x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); if (d < 20) return false;
  const n = Math.ceil(d / 14);
  for (let i = 1; i < n; i++) { const f = i / n; if (obstacleAt(x1 + dx * f, y1 + dy * f)) return true; }
  return false;
}
// hasta dónde llega un rayo antes de chocar con algo
function rayClip(x, y, ang, len) {
  const cs = Math.cos(ang), sn = Math.sin(ang);
  for (let d = 16; d < len; d += 14) if (obstacleAt(x + cs * d, y + sn * d)) {
    let l=Math.max(0,d-16),h=d; for(let i=0;i<6;i++){const m=(l+h)*.5;if(obstacleAt(x+cs*m,y+sn*m))h=m;else l=m}return h;
  }
  return len;
}
// Rayos anchos: cada franja choca por su cuenta. La parte que tiene un muro delante se para y la que lo tiene libre sigue.
function rayFranja(x, y, ang, len, v) { return rayClip(x - Math.sin(ang) * v, y + Math.cos(ang) * v, ang, len); }   // v = desplazamiento de lado
function rayAncho(x, y, ang, len, h) {   // lo más lejos que llega alguna franja (h = medio ancho)
  let m = rayClip(x, y, ang, len); const n = Math.min(6, Math.ceil(h / 9));
  for (let i = 1; i <= n && m < len; i++) { const v = h * .92 * i / n; m = Math.max(m, rayFranja(x, y, ang, len, v), rayFranja(x, y, ang, len, -v)); }
  return m;
}
function rayToca(x, y, ang, len, h, e) {   // ¿llega el rayo hasta este enemigo por alguna de las franjas que lo cubren?
  const dx = e.x - x, dy = e.y - y, cs = Math.cos(ang), sn = Math.sin(ang), u = dx * cs + dy * sn, v = dy * cs - dx * sn;
  if (u < -e.r || u > len + e.r || Math.abs(v) >= h + e.r) return false;
  for (const k of [0, -.7, .7]) if (rayFranja(x, y, ang, len, clamp(v + k * e.r, -h, h)) >= u - e.r) return true;
  return false;
}
// Sitio libre pegado a un enemigo para saltar hasta él. Prueba primero el lado por el que llegas y luego da la vuelta a su alrededor.
// Si está metido donde nadie puede entrar, se le saca a él al hueco libre más cercano: así el golpe siempre llega.
const sitioLibre = (x, y, r) => x > r && y > r && x < WORLD.w - r && y < WORLD.h - r && !obstacleAt(x, y) && !wallHit(x, y, r * .8) && !solids.some(s => s.solid >= 9 && d2(s.x, s.y, x, y) < (s.solid + r * .7) ** 2);
function junto(e, sep) {
  const a0 = Math.atan2(P.y - e.y, P.x - e.x), prueba = (x, y, d) => { for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 16, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (sitioLibre(X, Y, P.r) && pfReachable(X, Y)) return [X, Y]; } return null; };
  for (const d of [sep, sep + 14, sep + 30]) { const s = prueba(e.x, e.y, d); if (s) return s; }
  for (let d = sep + 50; d < 520; d += 26) { const s = prueba(e.x, e.y, d); if (!s) continue; if (e.type !== 'jefe' && !e.dummy) { const a = Math.atan2(e.y - s[1], e.x - s[0]); e.x = s[0] + Math.cos(a) * sep; e.y = s[1] + Math.sin(a) * sep; if (obstacleAt(e.x, e.y)) { e.x = s[0] - Math.cos(a) * sep; e.y = s[1] - Math.sin(a) * sep; } } return s; }
  return null;
}
// tras plantarte junto a un enemigo: si has caído dentro de un muro o donde no se puede andar, sales al lado libre
function asienta(e, sep) { if (sitioLibre(P.x, P.y, P.r * .8) && pfReachable(P.x, P.y)) return; const s = junto(e, sep || e.r + P.r + 4); if (s) { P.x = s[0]; P.y = s[1]; } }
function wallHit(x, y, r) {
  for (const w of wallsNear(x, y)) if (!w.nocol && x > w.x - r && x < w.x + w.w + r && y > w.y - r && y < w.y + w.h + r) return true;
  return false;
}
function rectNearCircle(w, x, y, R) { const nx = clamp(x, w.x, w.x + w.w), ny = clamp(y, w.y, w.y + w.h); return d2(nx, ny, x, y) < R * R; }
// Backrooms (Laberinto amarillo): oficinas generadas al azar que parecen tener lógica y no la tienen. Se parte el
// mapa en habitaciones (BSP) con puertas; algunas paredes faltan o están algo descolocadas; columnas en las salas
// grandes, armarios minúsculos y tabiques sueltos que no llevan a ninguna parte. El centro queda libre.
function genMaze() {
  mapWalls = [];
  const T = 24, cx = WORLD.w / 2, cy = WORLD.h / 2, DOOR = 120, out = [];
  const add = (x, y, w, h) => { if (w < 8 || h < 8) return; const r = { x, y, w, h }; if (r.x < 0 || r.y < 0 || r.x + r.w > WORLD.w || r.y + r.h > WORLD.h) return; if (rectNearCircle(r, cx, cy, 320)) return; out.push(r); };
  const wall = (horiz, p, a0, a1, doors) => {   // tramo de pared con huecos de puerta
    const len = a1 - a0; if (len < 40) return; const cuts = [];
    for (let k = 0; k < doors; k++) { const c = a0 + 50 + Math.random() * Math.max(1, len - 100 - DOOR); cuts.push([c, c + DOOR]); }
    cuts.sort((p1, p2) => p1[0] - p2[0]); let s0 = a0;
    for (const [c0, c1] of cuts) { if (c0 > s0) horiz ? add(s0, p - T / 2, c0 - s0, T) : add(p - T / 2, s0, T, c0 - s0); s0 = Math.max(s0, c1); }
    if (a1 > s0) horiz ? add(s0, p - T / 2, a1 - s0, T) : add(p - T / 2, s0, T, a1 - s0);
  };
  const split = (x, y, w, h, depth) => {
    const big = w > 520 || h > 520;
    if (depth > 9 || (!big && Math.random() < 0.3) || (w < 260 && h < 260)) {   // habitación final
      if (w > 600 && h > 600 && Math.random() < 0.7) { const step = 220 + Math.random() * 80; for (let px = x + step / 2; px < x + w - 60; px += step) for (let py = y + step / 2; py < y + h - 60; py += step) add(px - 20, py - 20, 40, 40); }   // columnas
      else if (w > 300 && h > 300 && Math.random() < 0.35) { const s2 = 110 + Math.random() * 40, ox = x + 30 + Math.random() * (w - s2 - 60), oy = y + 30 + Math.random() * (h - s2 - 60); wall(true, oy, ox, ox + s2, 1); wall(true, oy + s2, ox, ox + s2, 0); wall(false, ox, oy, oy + s2, 0); wall(false, ox + s2, oy, oy + s2, 0); }   // armario minúsculo en medio de la sala
      if (Math.random() < 0.3) { const horiz = Math.random() < 0.5, L = 120 + Math.random() * 200; horiz ? add(x + Math.random() * Math.max(1, w - L), y + h * (0.3 + Math.random() * 0.4), L, T) : add(x + w * (0.3 + Math.random() * 0.4), y + Math.random() * Math.max(1, h - L), T, L); }   // tabique suelto que no lleva a nada
      return;
    }
    const horiz = h > w ? true : w > h ? false : Math.random() < 0.5, k = 0.3 + Math.random() * 0.4;
    const drift = Math.random() < 0.15 ? (Math.random() - 0.5) * 60 : 0;   // a veces la pared está un poco descolocada
    if (horiz) { const p = Math.round(y + h * k); if (Math.random() > 0.12) wall(true, p + drift, x, x + w, Math.random() < 0.3 ? 2 : 1); split(x, y, w, p - y, depth + 1); split(x, p, w, y + h - p, depth + 1); }
    else { const p = Math.round(x + w * k); if (Math.random() > 0.12) wall(false, p + drift, y, y + h, Math.random() < 0.3 ? 2 : 1); split(x, y, p - x, h, depth + 1); split(p, y, x + w - p, h, depth + 1); }
  };
  split(0, 0, WORLD.w, WORLD.h, 0);
  mapWalls = out;
}
// nave de carga: pasillos y salas con puertas que se pueden cerrar
function genShip() {
  mapWalls = []; mapDoors = [];
  const C = 560, off = 270, T = 30, GAP = 170;
  for (let k = 0; off + k * C < WORLD.w; k++) {
    const p = off + k * C;
    for (let j = -1; off + j * C < WORLD.h; j++) {
      const a = off + j * C;
      for (const vert of [true, false]) {
        if (Math.random() < 0.3) continue;   // tramos que no están: salas más abiertas
        const s0 = Math.max(0, a), s1 = Math.min(vert ? WORLD.h : WORLD.w, a + C), mid = a + C / 2;
        const segs = [[s0, mid - GAP / 2], [mid + GAP / 2, s1]];
        for (const [u0, u1] of segs) { if (u1 - u0 < 10) continue; mapWalls.push(vert ? { x: p - T / 2, y: u0, w: T, h: u1 - u0 } : { x: u0, y: p - T / 2, w: u1 - u0, h: T }); }
        if (mid > 0 && mid < (vert ? WORLD.h : WORLD.w) && Math.random() < 0.6) {
          const d = vert ? { x: p - T / 2 + 4, y: mid - GAP / 2, w: T - 8, h: GAP } : { x: mid - GAP / 2, y: p - T / 2 + 4, w: GAP, h: T - 8 };
          if (!rectNearCircle(d, WORLD.w / 2, WORLD.h / 2, 120)) mapDoors.push(Object.assign(d, { open: true, hp: 600, max: 600, door: true }));
        }
      }
    }
  }
  mapWalls = mapWalls.filter(w => !rectNearCircle(w, WORLD.w / 2, WORLD.h / 2, 160));
  baseWalls = mapWalls.slice();
}
// Colegio de magia: pasillos y salas de piedra; las «escaleras» (puertas) cambian solas
function genCastle() {
  mapWalls = []; mapDoors = [];
  const C = 620, off = 270, T = 34, GAP = 190;
  for (let k = 0; off + k * C < WORLD.w; k++) {
    const p = off + k * C;
    for (let j = -1; off + j * C < WORLD.h; j++) {
      const a = off + j * C;
      for (const vert of [true, false]) {
        if (Math.random() < 0.22) continue;
        const s0 = Math.max(0, a), s1 = Math.min(vert ? WORLD.h : WORLD.w, a + C), mid = a + C / 2;
        for (const [u0, u1] of [[s0, mid - GAP / 2], [mid + GAP / 2, s1]]) { if (u1 - u0 < 10) continue; mapWalls.push(vert ? { x: p - T / 2, y: u0, w: T, h: u1 - u0, stone: true } : { x: u0, y: p - T / 2, w: u1 - u0, h: T, stone: true }); }
        if (mid > 0 && mid < (vert ? WORLD.h : WORLD.w) && Math.random() < 0.7) {
          const d = vert ? { x: p - T / 2 + 4, y: mid - GAP / 2, w: T - 8, h: GAP } : { x: mid - GAP / 2, y: p - T / 2 + 4, w: GAP, h: T - 8 };
          if (!rectNearCircle(d, WORLD.w / 2, WORLD.h / 2, 420)) mapDoors.push(Object.assign(d, { open: Math.random() < 0.65, hp: 900, max: 900, door: true }));
        }
      }
    }
  }
  mapWalls = mapWalls.filter(w => !rectNearCircle(w, WORLD.w / 2, WORLD.h / 2, 460));   // el gran comedor en el centro
  baseWalls = mapWalls.slice(); mapWalls = baseWalls.concat(mapDoors.filter(d => !d.open));
}
// tren bala por dentro: paredes del vagón (con ventanas) y tabiques con puerta entre vagones
function genTrain() {
  mapWalls = []; mapDoors = [];
  const x0 = TRAIN.x0, x1 = TRAIN.x1, T = 16, top = TRAIN.y0 + 120, cx2 = (x0 + x1) / 2;
  mapWalls.push({ x: x0 - T, y: top, w: T, h: TRAIN_Y1 - top, train: 'side' }, { x: x1, y: top, w: T, h: TRAIN_Y1 - top, train: 'side' });
  mapWalls.push({ x: x0 - T, y: top - T, w: x1 - x0 + T * 2, h: T, train: 'end' }, { x: x0 - T, y: TRAIN_Y1, w: x1 - x0 + T * 2, h: T, train: 'end' });
  for (let i = 0; i < TRAIN_W.length - 1; i++) { const y = TRAIN_W[i].y1; mapWalls.push({ x: x0, y, w: cx2 - 95 - x0, h: TRAIN.gap, train: 'gap' }, { x: cx2 + 95, y, w: x1 - cx2 - 95, h: TRAIN.gap, train: 'gap' }); }
  baseWalls = mapWalls.slice();
}

// ---------- Coliseo: arena circular (el muro es el borde), trampillas con pinchos, leones y el público
const COLI = { x: 1600, y: 1600, R: 1250 };
// ---------- Shibuya: manzanas de edificios con neones, el gran cruce en el centro y la vía elevada arriba
const SHIB_TRACK = { y0: 330, y1: 470 };
function genShibuya() {
  mapWalls = []; mapDoors = [];
  const xs = [[200, 980], [1300, 1300 + 0], [2220, 3000]], cols = [[200, 980], [2220, 3000]], rows = [[620, 1240], [1960, 2600]];
  for (const [x0, x1] of cols) for (const [y0, y1] of rows) mapWalls.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, bld: true, seed: x0 + y0 });
  for (const [y0, y1] of rows) mapWalls.push({ x: 1360, y: y0 === 620 ? 620 : 2240, w: 480, h: 360, bld: true, seed: y0 * 3 });
  for (const [x0, x1] of cols) mapWalls.push({ x: x0, y: 2880, w: x1 - x0, h: 240, bld: true, seed: x0 * 7 });
  baseWalls = mapWalls.slice(); void xs;
}
// ---------- Supermercado: pasillos de estanterías, cajas y congeladores
function genMarket() {
  mapWalls = []; mapDoors = [];
  for (let i = 0; i < 8; i++) { const x = 360 + i * 330; for (const [y0, y1] of [[420, 1380], [1820, 2780]]) mapWalls.push({ x, y: y0, w: 70, h: y1 - y0, shelf: true, aisle: i + 1, seed: i * 13 + y0 }); }
  mapWalls.push({ x: 120, y: 160, w: 2960, h: 90, freezer: true }, { x: 120, y: 3000, w: 900, h: 70, checkout: true }, { x: 2180, y: 3000, w: 900, h: 70, checkout: true });
  baseWalls = mapWalls.slice();
}
// ---------- Namek: islas pequeñas en un mar verde; el agua frena y el planeta se va rompiendo con grietas de lava
let NAMEK_ISL = [];
function genNamek() {
  mapWalls = []; mapDoors = [];
  NAMEK_ISL = [{ x: 1600, y: 1600, r: 360 }];
  for (let t = 0; t < 600 && NAMEK_ISL.length < 17; t++) { const r = rand(170, 300), x = rand(r + 80, 3200 - r - 80), y = rand(r + 80, 3200 - r - 80); if (NAMEK_ISL.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r + 90)) continue; NAMEK_ISL.push({ x, y, r, seed: Math.random() * 10 }); }
}
function onIsland(x, y, m) { for (const q of NAMEK_ISL) if ((x - q.x) ** 2 + (y - q.y) ** 2 < (q.r - (m || 0)) ** 2) return true; return false; }

// ---------- Parque jurásico: vallas eléctricas, apagones, raptores y un T-Rex que solo ve lo que se mueve
const JP = { rex: { x: 2050, y: 250, w: 950, h: 750, gate: 'bottom' }, rap: { x: 220, y: 2280, w: 640, h: 620, gate: 'top' } };
function genJurassic() {
  mapWalls = []; mapDoors = [];
  const T = 16;
  for (const pen of [JP.rex, JP.rap]) {
    const gx = pen.x + pen.w / 2, gap = pen === JP.rex ? 200 : 140;
    mapWalls.push({ x: pen.x, y: pen.y, w: pen.w, h: T, fence: true }, { x: pen.x, y: pen.y, w: T, h: pen.h, fence: true }, { x: pen.x + pen.w - T, y: pen.y, w: T, h: pen.h, fence: true });
    const yb = pen.gate === 'bottom' ? pen.y + pen.h - T : pen.y;
    if (pen.gate === 'top') mapWalls.splice(mapWalls.length - 3, 1);   // la de arriba lleva la puerta
    mapWalls.push({ x: pen.x, y: yb, w: gx - gap / 2 - pen.x, h: T, fence: true }, { x: gx + gap / 2, y: yb, w: pen.x + pen.w - gx - gap / 2, h: T, fence: true });
    if (pen.gate === 'top') mapWalls.push({ x: pen.x, y: pen.y + pen.h - T, w: pen.w, h: T, fence: true });
  }
  mapWalls.push({ x: 1330, y: 1120, w: 540, h: 260, visitor: true });   // centro de visitantes
  baseWalls = mapWalls.slice();
}
function fenceNear(x, y, r) { for (const w of mapWalls) if (w.fence && x > w.x - r && x < w.x + w.w + r && y > w.y - r && y < w.y + w.h + r) return w; return null; }
function jurassicEvents(dt) {
  if (game.jpProps !== props) { game.jpProps = props; game.power = undefined; game.trex = null; }
  if (game.phase === 'boss') return;
  if (game.power === undefined) { game.power = 1; game.outT = 30; }
  game.outT -= dt;
  if (game.power && game.outT <= 0) {   // ¡apagón!: las vallas se apagan y escapan los dinosaurios
    game.power = 0; game.outT = 15; banner('¡Fallo eléctrico!', 'Las vallas se han apagado… algo se ha escapado'); sfx('zap'); game.flash = 0.2;
    later(2.5, () => { if (curBiome !== 'jurasico') return; game.trex = { x: JP.rex.x + JP.rex.w / 2, y: JP.rex.y + JP.rex.h - 60, ang: Math.PI / 2, t: 14, step: 0, tgt: null, roar: 1.5 }; banner('¡T-REX!', 'Solo ve lo que se mueve: ¡quédate quieto!'); game.shake = 18; sfx('ult', 'broly'); });
    if ((game.wave || 1) >= 3) later(4, () => { if (curBiome !== 'jurasico') return; const gx = JP.rap.x + JP.rap.w / 2, gy = JP.rap.y - 30, n = 2 + Math.floor((game.wave || 1) / 4);
      for (let k = 0; k < n; k++) { const e = spawnEnemy('corredor', { x: gx + rand(-50, 50), y: gy - k * 20 }); e.raptor = true; e.elite = true; e.r = 15; e.hp = e.maxHp = e.maxHp * 3.5; e.speed *= 1.35; e.dmg = Math.round(e.dmg * 1.5); }
      banner('¡Raptores sueltos!', 'Cazan en grupo'); });
  } else if (!game.power && game.outT <= 0) { game.power = 1; game.outT = rand(35, 45); banner('Energía restablecida', 'Las vallas vuelven a dar descargas'); sfx('ready'); }
  if (game.power) {   // las vallas electrificadas dan descargas a los enemigos que se pegan a ellas
    game.zapT = (game.zapT || 0) - dt; if (game.zapT <= 0) { game.zapT = 0.35; for (const e of enemies) if (!e.dead && fenceNear(e.x, e.y, e.r + 6)) { asP(me, () => damageEnemy(e, 14 + game.wave * 2, true)); stun(e, 0.3); for (let k = 0; k < 3; k++) particles.push({ x: e.x + rand(-8, 8), y: e.y + rand(-8, 8), vx: rand(-80, 80), vy: rand(-80, 80), t: 0, life: 0.25, color: '#fde047', size: 3 }); } }
  }
  const R = game.trex;
  if (R) {   // el T-Rex: persigue lo más cercano que se mueva; si te quedas quieto no te ve
    R.t -= dt; if (R.roar > 0) R.roar -= dt;
    const leaving = R.t <= 0, cand = [];
    if (!leaving) { for (const Q of players) if (!Q.dead && Q.moving) cand.push(Q); for (const e of enemies) if (!e.dead && !(e.stun > 0) && !(e.frozen > 0)) cand.push(e); }
    let best = null, bd = 1e12; for (const o of cand) { const d = d2(o.x, o.y, R.x, R.y); if (d < bd && d < 900 * 900) { bd = d; best = o; } }
    R.tgt = best; const tx = leaving ? JP.rex.x + JP.rex.w / 2 : best ? best.x : R.x + Math.cos(R.ang) * 100, ty = leaving ? JP.rex.y + JP.rex.h / 2 : best ? best.y : R.y + Math.sin(R.ang) * 100;
    const want = Math.atan2(ty - R.y, tx - R.x); R.ang += clamp(angDiff(want, R.ang), -2.2 * dt, 2.2 * dt);
    const sp = R.roar > 0 ? 0 : best || leaving ? 250 : 90; R.x = clamp(R.x + Math.cos(R.ang) * sp * dt, 40, WORLD.w - 40); R.y = clamp(R.y + Math.sin(R.ang) * sp * dt, 40, WORLD.h - 40);
    R.step += dt * sp / 40; if (sp > 0 && Math.floor(R.step) !== R.lastStep) { R.lastStep = Math.floor(R.step); game.shake = Math.max(game.shake, 3); }
    const hx = R.x + Math.cos(R.ang) * 70, hy = R.y + Math.sin(R.ang) * 70; R.bite = Math.max(0, (R.bite || 0) - dt);
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, hx, hy) < (e.r + 40) ** 2) { R.bite = 0.3; if (e.type === 'jefe') { if (!(e.rexCd > game.t)) { e.rexCd = game.t + 1; asP(me, () => damageEnemy(e, 250, true)); } } else asP(me, () => killEnemy(e)); }
    for (const Q of players) if (!Q.dead && Q.moving && !(Q.rexCd > game.t) && d2(Q.x, Q.y, hx, hy) < (Q.r + 38) ** 2) { Q.rexCd = game.t + 1.2; R.bite = 0.3; withPlayer(Q, () => { if (!invulnerable()) { hurt(35 + game.wave * 2); P.x = clamp(P.x + Math.cos(R.ang) * 120, 20, WORLD.w - 20); P.y = clamp(P.y + Math.sin(R.ang) * 120, 20, WORLD.h - 20); } }); }
    if (leaving && d2(R.x, R.y, JP.rex.x + JP.rex.w / 2, JP.rex.y + JP.rex.h / 2) < 120 * 120) game.trex = null;
  }
}
function drawTrex(cx, cy) {
  const R = game.trex; if (!R || curBiome !== 'jurasico') return;
  const x = R.x - cx, y = R.y - cy; if (x < -200 || y < -200 || x > VW + 200 || y > VH + 200) { }
  ctx.save(); ctx.translate(x, y); ctx.rotate(R.ang); const wob = Math.sin(R.step * Math.PI) * 0.15, jaw = R.bite > 0 || R.roar > 0 ? 0.5 : 0.12;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(8, 10, 95, 40, 0, 0, TAU); ctx.fill();
  for (const s2 of [-1, 1]) { const st = Math.sin(R.step * Math.PI + (s2 > 0 ? 0 : Math.PI)) * 14; hell(-6 + st, s2 * 28, 20, 10, 0, '#4d5b3a', '#2a3320', 2); hpoly([[10 + st, s2 * 30], [20 + st, s2 * 26], [20 + st, s2 * 34]], '#d6d3d1'); }   // patas
  ctx.save(); ctx.rotate(wob); hpoly([[-30, -18], [-125, -4], [-135, 0], [-125, 4], [-30, 18]], '#5b6b45', '#2a3320', 2); ctx.restore();   // cola
  hell(0, 0, 50, 30, 0, '#5b6b45', '#2a3320', 2.5); for (let k = 0; k < 5; k++) hell(-30 + k * 14, 0, 4, 22, 0, 'rgba(42,51,32,.35)');   // cuerpo con rayas
  for (const s2 of [-1, 1]) hpoly([[34, s2 * 16], [44, s2 * 24], [40, s2 * 14]], '#4d5b3a', '#2a3320', 1);   // bracitos
  ctx.save(); ctx.translate(48, 0); hell(18, 0, 30, 20, 0, '#5b6b45', '#2a3320', 2.5);   // cabeza
  hpoly([[30, -16 - jaw * 14], [62, -8 - jaw * 18], [62, -2], [30, -2]], '#5b6b45', '#2a3320', 2); hpoly([[30, 16 + jaw * 14], [60, 8 + jaw * 18], [60, 2], [30, 2]], '#4d5b3a', '#2a3320', 2);   // mandíbulas
  ctx.fillStyle = '#f8fafc'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(36 + k * 5, -3 - jaw * 4); ctx.lineTo(38 + k * 5, 2 - jaw * 4); ctx.lineTo(40 + k * 5, -3 - jaw * 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(36 + k * 5, 3 + jaw * 4); ctx.lineTo(38 + k * 5, -2 + jaw * 4); ctx.lineTo(40 + k * 5, 3 + jaw * 4); ctx.fill(); }
  for (const s2 of [-1, 1]) { hcirc(22, s2 * 13, 4, '#fde047', '#111', 1); hcirc(23, s2 * 13, 1.6, '#111'); }
  ctx.restore();
  if (R.roar > 0) { ctx.strokeStyle = `rgba(255,255,255,${R.roar / 1.5 * 0.6})`; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(110, 0, 30 + k * 30 + (1.5 - R.roar) * 60, -0.7, 0.7); ctx.stroke(); } }
  ctx.restore();
  // a quién está mirando: un ojo rojo encima
  if (R.tgt && players.includes(R.tgt)) { const T = R.tgt, tx = T.x - cx, ty = T.y - cy - T.r - 30; ctx.save(); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.ellipse(tx, ty, 12, 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(tx, ty, 2.5, 6, 0, 0, TAU); ctx.fill(); ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5'; ctx.fillText('¡Te ve! Quédate quieto', tx, ty - 12); ctx.restore(); }
}
// ---------- Campamento Cristal: se hace de noche cada poco y solo ves lo que alumbra tu linterna (y las hogueras)
function campingEvents(dt) {
  if (game.cpProps !== props) { game.cpProps = props; game.dayT = 35; game.isNight = false; game.night = 0; }
  game.dayT -= dt;
  if (game.dayT <= 0) {
    if (!game.isNight) { game.isNight = true; game.dayT = 26; banner('Cae la noche…', 'Solo ves lo que alumbra tu linterna'); sfx('howl');
      if (game.phase !== 'boss') for (let k = 0; k < 3 + Math.floor((game.wave || 1) / 3); k++) { const Q = alivePlayers()[0]; if (!Q) break; const a = Math.random() * TAU; spawnEnemy('fantasma', { x: clamp(Q.x + Math.cos(a) * 520, 30, WORLD.w - 30), y: clamp(Q.y + Math.sin(a) * 520, 30, WORLD.h - 30) }); } }
    else { game.isNight = false; game.dayT = rand(35, 45); banner('Amanece', 'Vuelve la luz'); }
  }
  game.night = clamp((game.night || 0) + (game.isNight ? 1 : -1) * dt * 0.35, 0, 1);
}
let nightCv = null;
function drawNight(cx, cy) {
  const n = (game.night || 0) * (curBiome === 'claro' ? 0.8 : 1); if ((curBiome !== 'camping' && curBiome !== 'claro') || n <= 0.01) return;
  if (!nightCv) nightCv = document.createElement('canvas');
  const w = Math.ceil(VW), h = Math.ceil(VH); if (nightCv.width !== w || nightCv.height !== h) { nightCv.width = w; nightCv.height = h; }
  const g = nightCv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = `rgba(3,5,14,${0.96 * n})`; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (const Q of players) { if (Q.dead) continue; const x = Q.x - cx, y = Q.y - cy, L = 540, a = Q.angle, hw = 0.5;
    const cg = g.createRadialGradient(x, y, 20, x, y, L); cg.addColorStop(0, 'rgba(0,0,0,1)'); cg.addColorStop(0.7, 'rgba(0,0,0,.85)'); cg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = cg; g.beginPath(); g.moveTo(x, y); g.arc(x, y, L, a - hw, a + hw); g.closePath(); g.fill();   // haz de la linterna
    const sg = g.createRadialGradient(x, y, 10, x, y, 85); sg.addColorStop(0, 'rgba(0,0,0,.9)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.beginPath(); g.arc(x, y, 85, 0, TAU); g.fill(); }
  for (const o of props) { if (o.kind !== 'firepit') continue; const x = o.x - cx, y = o.y - cy; if (x < -200 || y < -200 || x > VW + 200 || y > VH + 200) continue; const R = 150 + Math.sin(game.t * 9 + o.x) * 8, fg = g.createRadialGradient(x, y, 10, x, y, R); fg.addColorStop(0, 'rgba(0,0,0,.95)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); }
  ctx.drawImage(nightCv, 0, 0, VW, VH);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';   // luz cálida de la linterna
  for (const Q of players) { if (Q.dead) continue; const x = Q.x - cx, y = Q.y - cy, lg = ctx.createRadialGradient(x, y, 10, x, y, 480); lg.addColorStop(0, `rgba(255,236,170,${0.16 * n})`); lg.addColorStop(1, 'rgba(255,236,170,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 480, Q.angle - 0.5, Q.angle + 0.5); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = `rgba(200,220,255,${0.75 * n})`; ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🌙 Noche · apunta con el ratón para alumbrar', VW / 2, 92); ctx.textAlign = 'left';
}
// el barco se inclina: el agua barre la cubierta hacia el lado que baja, con espuma, y ese lado se oscurece
function drawShipTilt() {
  const t = game.tilt || 0; if (curBiome !== 'barco' || Math.abs(t) < 0.04) return; const k = Math.min(1, Math.abs(t)), dir = Math.sign(t);
  ctx.save();
  const g = ctx.createLinearGradient(dir > 0 ? VW : 0, 0, dir > 0 ? 0 : VW, 0); g.addColorStop(0, `rgba(8,40,70,${0.6 * k})`); g.addColorStop(0.35, `rgba(8,40,70,${0.18 * k})`); g.addColorStop(0.7, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${0.08 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  ctx.strokeStyle = `rgba(224,242,254,${0.55 * k})`; ctx.lineWidth = 2.5; ctx.lineCap = 'round';   // regueros de agua corriendo por la cubierta
  for (let i = 0; i < 26; i++) { const ph = (game.t * (0.5 + (i % 5) * 0.12) + i * 0.137) % 1, y = (i * 97.3) % VH, x = dir > 0 ? ph * VW : (1 - ph) * VW, L = 40 + (i % 4) * 22; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dir * L, y + 4); ctx.stroke(); }
  ctx.globalAlpha = 1; const ex = dir > 0 ? VW : 0;   // espuma entrando por la borda baja
  for (let i = 0; i < 9; i++) { const y = (i + 0.5) * VH / 9, w = (50 + 40 * Math.sin(game.t * 2.2 + i * 1.7)) * k; ctx.fillStyle = `rgba(240,249,255,${0.5 * k})`; ctx.beginPath(); ctx.ellipse(ex, y, w, VH / 14, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ---------- La Tierra de Ooo: cinco reinos apilados de arriba abajo
const OOO_Z = [['hielo', 0, 640], ['dulce', 640, 1340], ['prado', 1340, 2040], ['tumba', 2040, 2540], ['fuego', 2540, 3200]];
function oooZone(y) { for (const [k, a, b] of OOO_Z) if (y >= a && y < b) return k; return 'fuego'; }
function genOoo() {
  mapWalls = [{ x: 1350, y: 390, w: 500, h: 260, lm: 'ice', nocol: true }, { x: 1380, y: 990, w: 440, h: 300, lm: 'castle', nocol: true }, { x: 620, y: 1560, w: 300, h: 280, lm: 'fort', nocol: true }, { x: 1450, y: 2780, w: 300, h: 240, lm: 'fire', nocol: true }, { x: 2600, y: 2260, w: 210, h: 170, lm: 'marceline', nocol: true }];
  // no se puede pasar por encima de lo que se ve: la montaña del Rey Hielo (en lo alto, inalcanzable), el castillo, el árbol y la montaña de fuego
  mapWalls.push({ x: 1030, y: 0, w: 1140, h: 715, inv: true }, { x: 1415, y: 1150, w: 370, h: 110, inv: true }, { x: 660, y: 1714, w: 235, h: 120, inv: true }, { x: 1440, y: 2900, w: 320, h: 90, inv: true }, { x: 2600, y: 2310, w: 210, h: 120, inv: true });   // solo la base choca
  const C = OOO_CAVE, T = 70;   // la cueva de Marceline: se entra por la izquierda
  mapWalls.push({ x: C.x, y: C.y, w: C.w, h: T, cave: true, inner: 1 }, { x: C.x, y: C.y + C.h - T, w: C.w, h: T, cave: true, inner: -1 }, { x: C.x + C.w - T, y: C.y, w: T, h: C.h, cave: true, inner: -1 },
    { x: C.x, y: C.y, w: T, h: C.door[0] - C.y, cave: true, inner: 1 }, { x: C.x, y: C.door[1], w: T, h: C.y + C.h - C.door[1], cave: true, inner: 1 });
  mapDoors = []; baseWalls = mapWalls.slice();
}
const ooH = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
function drawOooDecor(cx, cy, layer) {   // capa 0: debajo de las franjas (nada); capa 1: detalles de cada reino encima del suelo
  if (layer === 0) return;
  ctx.save(); drawOooDecorCells(cx, cy); ctx.restore(); drawCaveFloor(cx, cy);
}
function drawOooDecorCells(cx, cy) {
  const C = 150, i0 = Math.floor(cx / C) - 1, j0 = Math.floor(cy / C) - 1, i1 = Math.ceil((cx + VW) / C) + 1, j1 = Math.ceil((cy + VH) / C) + 1, t = game.t;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const x = i * C + ooH(i, j, 1) * C, y = j * C + ooH(i, j, 2) * C, z = oooZone(y), r = ooH(i, j, 3), r2 = ooH(i, j, 4);
    if (z === 'hielo') { if (y < 360) continue;
      if (r < 0.35) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x, y, 40 + r2 * 40, 16 + r2 * 10, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(186,230,253,.6)'; ctx.beginPath(); ctx.ellipse(x + 6, y + 6, 30 + r2 * 30, 9, 0, 0, TAU); ctx.fill(); }   // montones de nieve
      else if (r < 0.55) { hpoly([[x - 12, y + 10], [x - 4, y - 26 - r2 * 20], [x + 4, y + 10]], '#bfdbfe', '#1e40af', 1.5); hpoly([[x + 2, y + 10], [x + 10, y - 14 - r2 * 10], [x + 16, y + 10]], '#93c5fd', '#1e40af', 1.5); }   // pinchos de hielo
      else if (r < 0.7) { ctx.fillStyle = 'rgba(147,197,253,.45)'; ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x - 20, y - 26); ctx.lineTo(x + 40, y - 18); ctx.lineTo(x + 54, y + 12); ctx.lineTo(x - 10, y + 26); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 24, y - 10); ctx.lineTo(x + 10, y - 14); ctx.stroke(); } }   // placas de hielo con brillo
    else if (z === 'dulce') {
      for (let k = 0; k < 7; k++) { ctx.fillStyle = ['#f43f5e', '#facc15', '#22d3ee', '#a855f7', '#4ade80', '#fff'][(k + i) % 6]; ctx.save(); ctx.translate(x + ooH(i, j, k + 10) * 120 - 60, y + ooH(i, j, k + 20) * 120 - 60); ctx.rotate(ooH(i, j, k + 30) * 3); ctx.fillRect(-4, -1.5, 8, 3); ctx.restore(); }   // virutas de colores
      if (r < 0.2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x, y - 14); ctx.arc(x + 10, y - 14, 10, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 7; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]); }   // bastón de caramelo
      else if (r < 0.4) { const col = ['#f43f5e', '#22d3ee', '#a855f7', '#4ade80', '#facc15'][Math.floor(r2 * 5)]; ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 10, 18, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y + 8, 16, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.55)'; circle(x - 6, y - 1, 4); ctx.fill(); }   // gominola
      else if (r < 0.52) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x, y); ctx.stroke(); for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? '#f472b6' : '#fff'; circle(x, y - 6, 16 - k * 4); ctx.fill(); } } }   // piruleta
    else if (z === 'prado') {
      if (r < 0.25) { ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.ellipse(x, y, 90, 50, 0, 0, TAU); ctx.fill(); }   // lomas suaves
      for (let k = 0; k < 4; k++) { const gx = x + ooH(i, j, k + 40) * 110 - 55, gy = y + ooH(i, j, k + 50) * 110 - 55; ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = 2; ctx.beginPath(); for (const d of [-0.5, 0, 0.5]) { ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + d * 4, gy - 6, gx + d * 9 + Math.sin(t * 2 + gx) * 1.5, gy - 12); } ctx.stroke(); }   // matas de hierba
      if (r > 0.9) { ctx.fillStyle = '#92400e'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 50 + k * 34, y - 14, 6, 26); ctx.fillRect(x - 54, y - 8, 116, 5); ctx.fillRect(x - 54, y + 4, 116, 5); } }   // valla de madera
    else if (z === 'tumba') {
      if (r < 0.45) { ctx.fillStyle = `rgba(196,181,253,${0.08 + 0.05 * Math.sin(t + i)})`; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 0.4 + j) * 20, y, 90, 26, 0, 0, TAU); ctx.fill(); }   // niebla
      else if (r < 0.6) { ctx.strokeStyle = '#1c1430'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.quadraticCurveTo(x - 10, y - 10, x + 14, y - 34); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x - 20, y - 14); ctx.stroke(); } }   // ramas secas
    else {   // Reino de Fuego: grietas de lava brillante, charcos de lava y brasas
      if (r < 0.5) { const pulse = 0.75 + 0.25 * Math.sin(t * 3 + i * 2 + j); ctx.strokeStyle = `rgba(253,186,116,${pulse})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.shadowColor = '#f97316'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x - 18, y - 10 + r2 * 20); ctx.lineTo(x + 8, y + 6); ctx.lineTo(x + 44, y - 8); ctx.moveTo(x + 8, y + 6); ctx.lineTo(x + 16, y + 34); ctx.stroke(); ctx.shadowBlur = 0; }
      else if (r < 0.62) { const R = 34 + r2 * 26, g2 = ctx.createRadialGradient(x, y, 4, x, y, R); g2.addColorStop(0, '#fef08a'); g2.addColorStop(0.5, '#f97316'); g2.addColorStop(1, '#991b1b'); ctx.fillStyle = '#450a0a'; ctx.beginPath(); ctx.ellipse(x, y, R + 6, R * 0.7 + 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.7, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(254,240,138,.8)'; circle(x + Math.sin(t * 2 + i) * R * 0.4, y + Math.cos(t * 1.6 + j) * R * 0.2, 3 + Math.sin(t * 5 + i) * 1.5); ctx.fill(); }
      if (r2 < 0.3) { const ph = (t * 0.5 + r) % 1; ctx.fillStyle = `rgba(251,146,60,${1 - ph})`; circle(x + Math.sin(t + i) * 10, y - ph * 60, 2.5); ctx.fill(); } }
  }
}
function oooEvents(dt) {
  for (const Q of players) { if (Q.dead || Q.flight || Q.jump) continue; const z = oooZone(Q.y);
    if (z === 'hielo') Q.wet = Math.max(Q.wet || 0, 0.15);   // la nieve frena un poco
    if (z === 'dulce' && Q.hp < Q.maxHp) Q.hp = Math.min(Q.maxHp, Q.hp + 1.2 * dt); }   // el Dulce Reino cura poco a poco
  for (const e of enemies) if (!e.dead && oooZone(e.y) === 'hielo') e.slow = Math.max(e.slow || 0, 0.2);
  if (game.phase === 'boss') return;
  game.geyT = (game.geyT === undefined ? 4 : game.geyT) - dt;   // géiseres de fuego en el Reino de Fuego
  if (game.geyT <= 0) { game.geyT = 1.6; for (const Q of alivePlayers()) if (oooZone(Q.y) === 'fuego') { const x = Q.x + rand(-160, 160), y = Q.y + rand(-160, 160), dmg = 14 + game.wave * 2; markers.push({ x, y, t: 0, life: 1, r: 70, color: '#f97316', coin: false });
      later(1, () => { hurtPlayers(q => d2(q.x, q.y, x, y) < (70 + q.r) ** 2, dmg); for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < 80 * 80) asP(me, () => damageEnemy(e, 60, true)); zones.push({ type: 'geyser', x, y, r: 70, t: 0, life: 0.8 }); sfx('flame'); }); } }
  game.lspT = (game.lspT === undefined ? 30 : game.lspT) - dt;   // un portal del Espacio Bultos suelta regalos
  if (game.lspT <= 0) { game.lspT = rand(35, 45); const Q = alivePlayers()[0]; if (Q) { const x = clamp(Q.x + rand(-250, 250), 60, WORLD.w - 60), y = clamp(Q.y + rand(-250, 250), 60, WORLD.h - 60); zones.push({ type: 'lumpy', x, y, r: 60, t: 0, life: 3 }); later(1.2, () => { spawnItemNear('comida', x - 20, y); spawnItemNear(Math.random() < 0.5 ? 'botiquin' : 'escudo', x + 20, y); }); banner('¡Portal del Espacio Bultos!', 'Han caído regalos… oh, por mis bultos'); } }
}
// ---------- Sanctum (Los 100): campos de colores en círculo, el palacio y el eclipse del sol rojo
const SANC = { x: 1600, y: 1600, dome: 360 };
function genSanctum() { mapWalls = [{ x: 1430, y: 1240, w: 340, h: 220, lm: 'palace' }]; mapDoors = []; baseWalls = mapWalls.slice(); }
function sanctumEvents(dt) {
  if (game.scProps !== props) { game.scProps = props; game.eclT = 40; game.eclipse = 0; game.ecl = 0; }
  if (game.phase !== 'boss') game.eclT -= dt;
  if (game.eclT <= 0) { if (game.eclipse) { game.eclipse = 0; game.eclT = rand(40, 50); banner('El eclipse ha terminado', 'Ya puedes salir del escudo'); } else { game.eclipse = 1; game.eclT = 13; banner('¡ECLIPSE DEL SOL ROJO!', 'La toxina vuelve locos a todos: métete bajo el escudo del palacio'); sfx('howl'); } }
  game.ecl = clamp((game.ecl || 0) + (game.eclipse ? 1 : -1) * dt * 0.8, 0, 1);
  if (game.eclipse) {
    for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, SANC.x, SANC.y) > SANC.dome * SANC.dome) { Q.toxT = (Q.toxT || 0) - dt; if (Q.toxT <= 0) { Q.toxT = 0.5; withPlayer(Q, () => { if (!invulnerable()) { P.hp = Math.max(1, P.hp - (2 + game.wave * 0.3)); addText(P.x, P.y - 30, 'toxina', '#f87171', 11, true, 0.5); } }); } }
    game.frT = (game.frT || 0) - dt; if (game.frT <= 0) { game.frT = 0.5; const list = enemies.filter(e => !e.dead && e.type !== 'jefe');   // los enemigos enloquecen: van más rápido y se pegan entre ellos
      for (const e of list) { e.haste = 0.7; for (const o of list) if (o !== e && d2(o.x, o.y, e.x, e.y) < (e.r + o.r + 10) ** 2) { asP(me, () => damageEnemy(o, 6 + game.wave, true)); break; } } }
  }
}
// ---------- El Laberinto: el Claro en el centro, muros enormes alrededor, puertas que se cierran de noche y laceradores
const GLADE = 620; let CLARO_GATES = null;
function genClaro() {
  const W = WORLD.w, c = W / 2, C = 200, N = Math.floor(W / C), T = 34, G = GLADE, D = 130, t2 = 60; mapWalls = []; mapDoors = [];
  const inGlade = (i, j) => i * C >= c - G && (i + 1) * C <= c + G && j * C >= c - G && (j + 1) * C <= c + G;
  // laberinto perfecto (todas las zonas conectadas) por las celdas de fuera del Claro
  const open = new Set(), seen = new Set(), key = (i, j) => i + ',' + j, stack = [[0, 0]]; seen.add(key(0, 0));
  while (stack.length) { const [i, j] = stack[stack.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !inGlade(a, b) && !seen.has(key(a, b)));
    if (!nb.length) { stack.pop(); continue; } const [a, b] = nb[Math.floor(Math.random() * nb.length)]; open.add([key(i, j), key(a, b)].sort().join('|')); seen.add(key(a, b)); stack.push([a, b]); }
  const isOpen = (i, j, a, b) => open.has([key(i, j), key(a, b)].sort().join('|'));
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (inGlade(i, j)) continue;
    if (i + 1 < N && !inGlade(i + 1, j) && !isOpen(i, j, i + 1, j) && Math.random() > 0.1) mapWalls.push({ x: (i + 1) * C - T / 2, y: j * C - T / 2, w: T, h: C + T, stone: true });   // un 10 % de huecos extra: algún atajo
    if (j + 1 < N && !inGlade(i, j + 1) && !isOpen(i, j, i, j + 1) && Math.random() > 0.1) mapWalls.push({ x: i * C - T / 2, y: (j + 1) * C - T / 2, w: C + T, h: T, stone: true });
  }
  for (const s of [-1, 1]) { mapWalls.push({ x: c - G, y: c + s * G - t2 / 2, w: G - D, h: t2, stone: true, big: true }, { x: c + D, y: c + s * G - t2 / 2, w: G - D, h: t2, stone: true, big: true });   // el muro del Claro, con una puerta en cada lado
    mapWalls.push({ x: c + s * G - t2 / 2, y: c - G, w: t2, h: G - D, stone: true, big: true }, { x: c + s * G - t2 / 2, y: c + D, w: t2, h: G - D, stone: true, big: true }); }
  baseWalls = mapWalls.slice();
  CLARO_GATES = [[c - D, c - G - t2 / 2, D * 2, t2], [c - D, c + G - t2 / 2, D * 2, t2], [c - G - t2 / 2, c - D, t2, D * 2], [c + G - t2 / 2, c - D, t2, D * 2]].map(q => ({ x: q[0], y: q[1], w: q[2], h: q[3], stone: true, gate: true }));
}
// solo se ve lo que tienes a la vista: rayos desde ti que se cortan en los muros
let fogCv = null;
function visPoly(ox, oy, R) {
  const ws = mapWalls.filter(w => w.x < ox + R && w.x + w.w > ox - R && w.y < oy + R && w.y + w.h > oy - R), pts = [], n = 400;
  for (let k = 0; k < n; k++) { const a = k * TAU / n, dx = Math.cos(a), dy = Math.sin(a); let best = R;
    for (const w of ws) { let t0 = 0, t1 = best;   // corte del rayo con el rectángulo (método de las franjas)
      if (Math.abs(dx) < 1e-9) { if (ox < w.x || ox > w.x + w.w) continue; } else { let ta = (w.x - ox) / dx, tb = (w.x + w.w - ox) / dx; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) continue; }
      if (Math.abs(dy) < 1e-9) { if (oy < w.y || oy > w.y + w.h) continue; } else { let ta = (w.y - oy) / dy, tb = (w.y + w.h - oy) / dy; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) continue; }
      if (t0 < best) best = t0; }
    pts.push([ox + dx * Math.min(R, best + 26), oy + dy * Math.min(R, best + 26)]); }   // un poco dentro del muro, para que se vea su cara
  return pts;
}
function drawMazeFog(cx, cy) {
  if (curBiome !== 'claro' || !me || game.lobby) return;
  if (!fogCv) fogCv = document.createElement('canvas'); const w = Math.ceil(VW), h = Math.ceil(VH); if (fogCv.width !== w || fogCv.height !== h) { fogCv.width = w; fogCv.height = h; }
  const g = fogCv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(6,8,10,.94)'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (const Q of players) { if (Q.dead) continue; const R = 1000, pts = visPoly(Q.x, Q.y, R), gr = g.createRadialGradient(Q.x - cx, Q.y - cy, R * 0.55, Q.x - cx, Q.y - cy, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x - cx, y - cy) : g.moveTo(x - cx, y - cy)); g.closePath(); g.fill(); }
  ctx.drawImage(fogCv, 0, 0, VW, VH);
}
function claroEvents(dt) {
  if (game.clProps !== props) { game.clProps = props; game.dayT = 45; game.isNight = false; game.night = 0; game.gateF = 0; }
  if (!CLARO_GATES) return; game.gates = CLARO_GATES; game.dayT -= dt;
  if (game.dayT <= 0) {
    if (!game.isNight) { game.isNight = true; game.dayT = 28; banner('Las puertas se cierran…', 'Es de noche: los laceradores salen al laberinto'); sfx('wall'); game.shake = 12;
      if (game.phase !== 'boss') for (let k = 0; k < 2 + Math.floor((game.wave || 1) / 4); k++) { const Q = alivePlayers()[0]; if (!Q) break; const a = Math.random() * TAU; const e = spawnEnemy('arana', { x: clamp(Q.x + Math.cos(a) * 560, 60, WORLD.w - 60), y: clamp(Q.y + Math.sin(a) * 560, 60, WORLD.h - 60) }); e.griever = true; e.elite = true; e.r = 24; e.hp = e.maxHp = e.maxHp * 8; e.dmg = Math.round(e.dmg * 2); e.speed *= 1.1; } }
    else { game.isNight = false; game.dayT = rand(40, 50); banner('Las puertas se abren', 'Amanece en el Claro'); sfx('wall'); game.shake = 8; }
  }
  game.night = clamp((game.night || 0) + (game.isNight ? 1 : -1) * dt * 0.35, 0, 1);
  const closed = game.isNight; game.gateF = clamp((game.gateF || 0) + (closed ? 1 : -1) * dt * 0.7, 0, 1);
  const want = game.gateF > 0.9; if (want !== !!game.gatesOn) { game.gatesOn = want; mapWalls = want ? baseWalls.concat(game.gates) : baseWalls.slice();
    if (want) for (const o of players.concat(enemies)) for (const g of game.gates) if (o.x > g.x - 10 && o.x < g.x + g.w + 10 && o.y > g.y - 10 && o.y < g.y + g.h + 10) { const c = WORLD.w / 2; const dx = c - o.x, dy = c - o.y, d = Math.hypot(dx, dy) || 1; o.x += dx / d * 90; o.y += dy / d * 90; } }
}
function newMapsEvents(dt) {
  if (curBiome === 'ooo') oooEvents(dt); else if (curBiome === 'sanctum') sanctumEvents(dt); else if (curBiome === 'claro') claroEvents(dt);
  if (curBiome === 'camping') campingEvents(dt);
  if (curBiome === 'jurasico') jurassicEvents(dt);
  if (curBiome === 'coliseo') {
    // el muro de la arena: nadie sale; los enemigos entran por las puertas
    for (const o of players.concat(enemies)) { if (o.dead || o.flight) continue; const dx = o.x - COLI.x, dy = o.y - COLI.y, d = Math.hypot(dx, dy) || 1, R = COLI.R - (o.r || 12); if (d > R) { o.x = COLI.x + dx / d * R; o.y = COLI.y + dy / d * R; } }
    if (!game.ctraps || game.ctrapProps !== props) { game.ctrapProps = props; game.ctraps = []; for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + 0.3, rr = k % 2 ? 520 : 900; game.ctraps.push({ x: COLI.x + Math.cos(a) * rr, y: COLI.y + Math.sin(a) * rr, st: 0, t: 0 }); } }
    game.trapT = (game.trapT || 3) - dt;
    if (game.trapT <= 0) { game.trapT = 2.2; for (let k = 0; k < 3; k++) { const tr = game.ctraps[Math.floor(Math.random() * game.ctraps.length)]; if (tr.st === 0) { tr.st = 1; tr.t = 0.9; } } }
    for (const tr of game.ctraps) {
      if (tr.st === 0) continue; tr.t -= dt;
      if (tr.st === 1 && tr.t <= 0) { tr.st = 2; tr.t = 1.1; tr.hit = new Set(); sfx('wall'); }
      if (tr.st === 2) { for (const Q of players) if (!Q.dead && !tr.hit.has(Q) && Math.abs(Q.x - tr.x) < 60 && Math.abs(Q.y - tr.y) < 60) { tr.hit.add(Q); withPlayer(Q, () => { if (!invulnerable()) { hurt(12 + game.wave); addText(P.x, P.y - 40, '¡Pinchos!', '#fca5a5', 14, true, 0.7); } }); }
        for (const e of enemies) if (!e.dead && !tr.hit.has(e) && Math.abs(e.x - tr.x) < 60 && Math.abs(e.y - tr.y) < 60) { tr.hit.add(e); asP(me, () => damageEnemy(e, 40 + game.wave * 5, true)); }
        if (tr.t <= 0) tr.st = 0; }
    }
    if (game.phase !== 'boss') {
      game.lionT = (game.lionT === undefined ? 20 : game.lionT) - dt;
      if (game.lionT <= 0) { game.lionT = rand(22, 30); const g = Math.floor(Math.random() * 4), a = g * Math.PI / 2 + Math.PI / 4;
        for (let k = 0; k < 2; k++) { const e = spawnEnemy('corredor', { x: COLI.x + Math.cos(a) * (COLI.R - 40) + rand(-30, 30), y: COLI.y + Math.sin(a) * (COLI.R - 40) + rand(-30, 30) }); e.lion = true; e.elite = true; e.r = 19; e.hp = e.maxHp = e.maxHp * 6; e.speed *= 1.15; e.dmg = Math.round(e.dmg * 1.6); }
        banner('¡Sueltan a los leones!', 'Salen por una de las puertas'); sfx('whistle'); }
      // el público: si lo haces bien te tira regalos, si te dan mucho te abuchea y tira tomates
      game.crowdT = (game.crowdT === undefined ? 20 : game.crowdT) - dt;
      if (game.crowdT <= 0) { game.crowdT = 20; const k = stats.kills - (game.crowdK || 0); game.crowdK = stats.kills; const Q = alivePlayers()[0];
        if (Q && k >= 25) { banner('¡El público te aclama!', 'Tiran regalos a la arena'); for (let j = 0; j < 2; j++) spawnItemNear(j ? 'botiquin' : 'escudo', Q.x + rand(-160, 160), Q.y + rand(-160, 160)); game.cheer = 3; sfx('jackpot'); }
        else if (Q && k < 10) { banner('¡Abucheos!', 'Te tiran tomates (manchan y frenan)'); for (let j = 0; j < 4; j++) asP(Q, () => zones.push({ type: 'evoz', x: Q.x + rand(-200, 200), y: Q.y + rand(-200, 200), r: 70, t: 0, life: 6, tick: 0, dps: 0, col: '#dc2626', slow: 0.8, tomato: true })); } }
    }
    if (game.cheer > 0) game.cheer -= dt;
  }
  if (curBiome === 'shibuya') {
    game.jrT = (game.jrT === undefined ? 15 : game.jrT) - dt;   // tren de la línea elevada
    if (game.jrT <= 0 && !game.jr) { game.jrT = rand(18, 26); game.jr = { warn: 2, x: -1500, dir: Math.random() < 0.5 ? 1 : -1 }; if (game.jr.dir < 0) game.jr.x = WORLD.w + 1500; banner('¡Pasa el tren!', 'Apártate de la vía de arriba'); sfx('whistle'); }
    const J = game.jr;
    if (J) { if (J.warn > 0) J.warn -= dt; else { J.x += J.dir * 2400 * dt; const xa = J.dir > 0 ? J.x - 1400 : J.x, xb = J.dir > 0 ? J.x : J.x + 1400;
      for (const Q of players) if (!Q.dead && Q.y > SHIB_TRACK.y0 && Q.y < SHIB_TRACK.y1 && Q.x > xa && Q.x < xb && !Q.jrHit) { Q.jrHit = 1; withPlayer(Q, () => { if (!invulnerable()) { hurt(30 + game.wave * 2); Q.y = SHIB_TRACK.y1 + 30; } }); }
      for (const e of enemies) if (!e.dead && e.y > SHIB_TRACK.y0 && e.y < SHIB_TRACK.y1 && e.x > xa && e.x < xb) asP(me, () => killEnemy(e));
      if (J.x < -1600 || J.x > WORLD.w + 1600) { game.jr = null; for (const Q of players) Q.jrHit = 0; } } }
  }
  if (curBiome === 'super') {
    if (!game.carts || game.cartProps !== props) { game.cartProps = props; game.carts = []; for (let k = 0; k < 9; k++) game.carts.push({ x: 300 + k * 330 + 140, y: k % 2 ? 1600 : 3100 - 220, vx: 0, vy: 0, a: 0 }); }
    for (const c of game.carts) {   // carritos que se empujan y atropellan
      for (const Q of players) { if (Q.dead) continue; const dx = c.x - Q.x, dy = c.y - Q.y, d = Math.hypot(dx, dy); if (d < 34 + Q.r && d > 0) { c.vx = dx / d * 520; c.vy = dy / d * 520; c.owner = Q; } }
      c.x += c.vx * dt; c.y += c.vy * dt; const sp = Math.hypot(c.vx, c.vy); if (sp > 1) c.a = Math.atan2(c.vy, c.vx);
      if (obstacleAt(c.x, c.y) || c.x < 40 || c.y < 40 || c.x > WORLD.w - 40 || c.y > WORLD.h - 40) { c.x -= c.vx * dt * 2; c.y -= c.vy * dt * 2; c.vx *= -0.5; c.vy *= -0.5; }
      c.vx *= Math.pow(0.35, dt); c.vy *= Math.pow(0.35, dt);
      if (sp > 160) for (const e of enemies) if (!e.dead && d2(e.x, e.y, c.x, c.y) < (e.r + 30) ** 2 && !(e.cartCd > game.t)) { e.cartCd = game.t + 0.5; asP(players.includes(c.owner) ? c.owner : me, () => damageEnemy(e, 35 + game.wave * 3)); e.x += c.vx * 0.08; e.y += c.vy * 0.08; stun(e, 0.5); }
    }
    if (game.phase !== 'boss') {
      game.paT = (game.paT === undefined ? 30 : game.paT) - dt;   // la megafonía anuncia una oferta… y viene una horda a por ella
      if (game.paT <= 0) { game.paT = rand(35, 45); const i = Math.floor(Math.random() * 7), x = 360 + i * 330 + 200, y = Math.random() < 0.5 ? 900 : 2300;
        banner('📢 Atención, clientes', `¡Oferta en el pasillo ${i + 1}! (cuidado: va todo el mundo)`); sfx('whistle');
        for (let k = 0; k < 3; k++) spawnItemNear(k ? 'comida' : 'botiquin', x + rand(-40, 40), y + rand(-150, 150));
        later(2, () => { for (let k = 0; k < 10 + game.wave; k++) spawnEnemy(pickType(game.wave), { x: x + rand(-60, 60), y: y + rand(-300, 300) }); }); }
    }
  }
  if (curBiome === 'namek') {
    for (const Q of players) if (!Q.dead && !Q.flight && !Q.jump && !onIsland(Q.x, Q.y)) Q.wet = 0.25;   // en el agua se va más lento
    for (const e of enemies) if (!e.dead && !onIsland(e.x, e.y)) e.slow = Math.max(e.slow || 0, 0.3);
    if (game.phase !== 'boss') {
      game.crackT = (game.crackT === undefined ? 14 : game.crackT) - dt;   // el planeta se rompe: grietas de lava que se quedan
      if (game.crackT <= 0) { game.crackT = Math.max(6, 14 - game.t / 60); const Q = alivePlayers()[Math.floor(Math.random() * alivePlayers().length)]; if (Q) { const a = Math.random() * TAU, d = rand(80, 320); zones.push({ type: 'ncrack', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, r: 70, t: 0, life: 1e9, ang: Math.random() * TAU }); banner('¡El planeta se está rompiendo!', 'Cuidado con las grietas de lava'); game.shake = Math.max(game.shake, 10); sfx('boom'); } }
      game.ncrT = (game.ncrT || 0) - dt; if (game.ncrT <= 0) { game.ncrT = 0.5; for (const z of zones) { if (z.type !== 'ncrack' || z.t < 0.8) continue; for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.r * z.r) withPlayer(Q, () => { if (!invulnerable()) hurt(6 + game.wave); }); for (const e of enemies) if (!e.dead && d2(e.x, e.y, z.x, z.y) < z.r * z.r) asP(me, () => damageEnemy(e, 15, true)); } }
    }
  }
}
function drawNewMapFloor(cx, cy) {
  ctx.save(); ctx.translate(-cx, -cy);
  if (curBiome === 'coliseo') {
    const C2 = COLI;
    ctx.fillStyle = '#5b4a3a'; ctx.fillRect(cx, cy, VW, VH);   // gradas (fuera)
    for (let r = C2.R + 60; r < C2.R + 900; r += 70) { ctx.strokeStyle = r % 140 ? '#7a6550' : '#6b5744'; ctx.lineWidth = 60; ctx.beginPath(); ctx.arc(C2.x, C2.y, r, 0, TAU); ctx.stroke(); }
    const cheer = game.cheer > 0 ? 6 : 1.5;   // el público
    for (let ring = 0; ring < 10; ring++) { const r = C2.R + 90 + ring * 70, n = Math.floor(r / 18); for (let k = 0; k < n; k++) { const a = k * TAU / n + ring * 0.3, x = C2.x + Math.cos(a) * r, y = C2.y + Math.sin(a) * r; if (x < cx - 20 || x > cx + VW + 20 || y < cy - 20 || y > cy + VH + 20) continue; const h = Math.sin(k * 12.9898 + ring * 78.233) * 43758.5453; const fr = h - Math.floor(h); ctx.fillStyle = ['#fcd9b6', '#e0b48a', '#c68642', '#8d5524'][Math.floor(fr * 4)]; ctx.beginPath(); ctx.arc(x, y + Math.sin(game.t * cheer + k) * 2, 6, 0, TAU); ctx.fill(); ctx.fillStyle = ['#b91c1c', '#f8fafc', '#a16207', '#1e3a8a', '#065f46'][Math.floor(fr * 50) % 5]; ctx.beginPath(); ctx.arc(x - Math.cos(a) * 6, y - Math.sin(a) * 6, 6, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = '#c9a66b'; ctx.beginPath(); ctx.arc(C2.x, C2.y, C2.R, 0, TAU); ctx.fill();   // arena
    ctx.strokeStyle = 'rgba(120,90,50,.18)'; ctx.lineWidth = 3; for (let r = 100; r < C2.R; r += 70) { ctx.beginPath(); ctx.arc(C2.x, C2.y, r, 0, TAU); ctx.stroke(); }   // rastrillado
    ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 40; ctx.beginPath(); ctx.arc(C2.x, C2.y, C2.R + 20, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(C2.x, C2.y, C2.R, 0, TAU); ctx.stroke();   // muro
    for (let g = 0; g < 4; g++) { const a = g * Math.PI / 2 + Math.PI / 4, x = C2.x + Math.cos(a) * (C2.R + 20), y = C2.y + Math.sin(a) * (C2.R + 20); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#1c1917'; ctx.fillRect(-30, -90, 60, 180); ctx.strokeStyle = '#57534e'; ctx.lineWidth = 4; for (let k = -75; k <= 75; k += 25) { ctx.beginPath(); ctx.moveTo(-28, k); ctx.lineTo(28, k); ctx.stroke(); } ctx.restore(); }   // puertas con reja
    for (const tr of game.ctraps || []) {   // trampillas
      const x = tr.x, y = tr.y; ctx.fillStyle = '#5b3a1a'; ctx.fillRect(x - 52, y - 52, 104, 104); ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 3; ctx.strokeRect(x - 52, y - 52, 104, 104); ctx.fillStyle = '#3f2a14'; for (let k = -40; k < 52; k += 20) ctx.fillRect(x - 52, y + k, 104, 3);
      if (tr.st === 1) { ctx.strokeStyle = `rgba(239,68,68,${0.5 + 0.5 * Math.sin(game.t * 30)})`; ctx.lineWidth = 4; ctx.strokeRect(x - 56, y - 56, 112, 112); }
      if (tr.st === 2) { ctx.fillStyle = '#111'; ctx.fillRect(x - 50, y - 50, 100, 100); ctx.fillStyle = '#d6d3d1'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const px = x - 40 + i * 20, py = y - 40 + j * 20; ctx.beginPath(); ctx.moveTo(px - 6, py + 6); ctx.lineTo(px, py - 8); ctx.lineTo(px + 6, py + 6); ctx.closePath(); ctx.fill(); } }
    }
  }
  if (curBiome === 'shibuya') {
    const C2 = { x: 1600, y: 1600 };
    ctx.fillStyle = '#2a2c31'; ctx.fillRect(cx, cy, VW, VH);
    ctx.fillStyle = '#4b4e56'; for (const [x0, y0, w, h] of [[0, 540, 3200, 50], [0, 1250, 3200, 40], [0, 1910, 3200, 40], [0, 2620, 3200, 50], [960, 0, 40, 3200], [2180, 0, 40, 3200]]) ctx.fillRect(x0, y0, w, h);   // aceras
    ctx.fillStyle = 'rgba(248,250,252,.85)';   // el gran cruce: pasos de cebra en todas direcciones y en diagonal
    for (let k = -380; k <= 380; k += 40) { ctx.fillRect(C2.x + k, C2.y - 470, 22, 120); ctx.fillRect(C2.x + k, C2.y + 350, 22, 120); ctx.fillRect(C2.x - 470, C2.y + k, 120, 22); ctx.fillRect(C2.x + 350, C2.y + k, 120, 22); }
    for (const sgn of [-1, 1]) { ctx.save(); ctx.translate(C2.x, C2.y); ctx.rotate(sgn * Math.PI / 4); for (let k = -300; k <= 300; k += 40) ctx.fillRect(-60, k, 120, 22); ctx.restore(); }
    // la vía elevada
    ctx.fillStyle = '#3f3f46'; ctx.fillRect(cx, SHIB_TRACK.y0 - 20, VW, SHIB_TRACK.y1 - SHIB_TRACK.y0 + 40); ctx.fillStyle = '#18181b'; for (let x = Math.floor(cx / 40) * 40; x < cx + VW; x += 40) ctx.fillRect(x, SHIB_TRACK.y0 + 10, 14, SHIB_TRACK.y1 - SHIB_TRACK.y0 - 20); ctx.fillStyle = '#9ca3af'; ctx.fillRect(cx, SHIB_TRACK.y0 + 30, VW, 4); ctx.fillRect(cx, SHIB_TRACK.y1 - 34, VW, 4);
    const J = game.jr; if (J && J.warn > 0) { ctx.fillStyle = `rgba(239,68,68,${0.25 + 0.25 * Math.sin(game.t * 20)})`; ctx.fillRect(cx, SHIB_TRACK.y0, VW, SHIB_TRACK.y1 - SHIB_TRACK.y0); }
    // estatua del perro fiel junto al cruce
    ctx.fillStyle = '#57534e'; ctx.fillRect(C2.x - 560, C2.y - 600, 70, 70); ctx.fillStyle = '#a16207'; ctx.beginPath(); ctx.ellipse(C2.x - 525, C2.y - 565, 22, 14, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(C2.x - 505, C2.y - 572, 9, 0, TAU); ctx.fill();
  }
  if (curBiome === 'super') {
    ctx.fillStyle = '#e7e5e4'; ctx.fillRect(cx, cy, VW, VH); ctx.fillStyle = 'rgba(0,0,0,.05)'; for (let x = Math.floor(cx / 80) * 80; x < cx + VW; x += 80) for (let y = Math.floor(cy / 80) * 80; y < cy + VH; y += 80) if (((x + y) / 80) % 2 === 0) ctx.fillRect(x, y, 80, 80);   // baldosas
    for (let i = 0; i < 8; i++) { const x = 360 + i * 330 + 35; ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x - 40, 1430, 80, 44); ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x, 1462); }   // carteles de pasillo
  }
  if (curBiome === 'ooo') drawOooDecor(cx, cy, 0);
  if (curBiome === 'ooo') {   // franjas de cada reino, fundidas entre sí
    const COL = { hielo: ['#e0f2fe', '#bae6fd'], dulce: ['#fbcfe8', '#f9a8d4'], prado: ['#86d67a', '#5fae52'], tumba: ['#3b2f52', '#241b36'], fuego: ['#7c2d12', '#b91c1c'] };
    for (const [k, a, b] of OOO_Z) { if (b < cy || a > cy + VH) continue; const g2 = ctx.createLinearGradient(0, a, 0, b); g2.addColorStop(0, COL[k][0]); g2.addColorStop(1, COL[k][1]); ctx.fillStyle = g2; ctx.fillRect(cx, a, VW, b - a); }
    for (let i = 1; i < OOO_Z.length; i++) { const y = OOO_Z[i][1], A = COL[OOO_Z[i - 1][0]][1], g2 = ctx.createLinearGradient(0, y - 10, 0, y + 90); g2.addColorStop(0, A); g2.addColorStop(1, A + '00'); ctx.fillStyle = g2; ctx.fillRect(cx, y - 10, VW, 100); ctx.fillStyle = A; for (let x2 = Math.floor(cx / 120) * 120; x2 < cx + VW + 120; x2 += 120) { ctx.beginPath(); ctx.arc(x2, y, 70, 0, Math.PI); ctx.fill(); } }
    // camino amarillo que cruza todos los reinos, río de lava y nubes de algodón rosa
    ctx.strokeStyle = 'rgba(253,224,71,.55)'; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1600, 460); ctx.bezierCurveTo(1300, 700, 1900, 1200, 1600, 1500); ctx.bezierCurveTo(1300, 1800, 1000, 1900, 1100, 2300); ctx.bezierCurveTo(1200, 2600, 1500, 2600, 1600, 2800); ctx.stroke();
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 50; ctx.beginPath(); for (let x2 = cx - 60; x2 < cx + VW + 60; x2 += 60) ctx.lineTo(x2, 3040 + Math.sin(x2 * 0.006 + game.t * 0.6) * 40); ctx.stroke(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 16; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 26; i++) { const x2 = (i * 547) % 3200, y2 = 680 + (i * 211) % 600; if (x2 < cx - 80 || x2 > cx + VW + 80 || y2 < cy - 60 || y2 > cy + VH + 60) continue; for (const [dx, r] of [[-24, 22], [0, 30], [26, 22]]) { ctx.beginPath(); ctx.arc(x2 + dx, y2, r, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 60; i++) { const x2 = (i * 389) % 3200, y2 = (i * 173) % 620; if (x2 < cx || x2 > cx + VW || y2 < cy || y2 > cy + VH) continue; ctx.beginPath(); ctx.arc(x2, y2, 3 + (i % 3), 0, TAU); ctx.fill(); }
  }
  if (curBiome === 'ooo') drawOooDecor(cx, cy, 1);
  if (curBiome === 'sanctum') {   // campos de colores en pétalos alrededor del palacio, como desde el aire
    const S = SANC, pal = ['#ec4899', '#38bdf8', '#f8fafc', '#fb7185', '#4ade80', '#f472b6', '#22d3ee', '#be185d'];
    for (let ring = 3; ring >= 0; ring--) { const r0 = 380 + ring * 300, r1 = r0 + 280, n = 8 + ring * 4; for (let k = 0; k < n; k++) { const a0 = k * TAU / n + ring * 0.2, a1 = a0 + TAU / n * 0.9; ctx.fillStyle = pal[(k * 3 + ring * 5) % pal.length]; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(S.x, S.y, r1, a0, a1); ctx.arc(S.x, S.y, r0, a1, a0, true); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 6; ctx.stroke(); } }
    ctx.fillStyle = '#d6d3d1'; circle(S.x, S.y, 370); ctx.fill(); ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = 'rgba(120,113,108,.35)'; ctx.lineWidth = 2; for (let r = 80; r < 370; r += 60) { circle(S.x, S.y, r); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(214,211,209,.9)'; ctx.lineWidth = 44; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.moveTo(S.x + Math.cos(a) * 360, S.y + Math.sin(a) * 360); ctx.lineTo(S.x + Math.cos(a) * 1600, S.y + Math.sin(a) * 1600); ctx.stroke(); }
    const sh = ctx.createRadialGradient(S.x, S.y, S.dome * 0.5, S.x, S.y, S.dome); sh.addColorStop(0, 'rgba(125,211,252,0)'); sh.addColorStop(1, `rgba(125,211,252,${0.1 + (game.ecl || 0) * 0.3})`); ctx.fillStyle = sh; circle(S.x, S.y, S.dome); ctx.fill(); ctx.strokeStyle = `rgba(186,230,253,${0.4 + (game.ecl || 0) * 0.5})`; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = game.t * 20; ctx.stroke(); ctx.setLineDash([]);
  }
  if (curBiome === 'claro') {   // el Claro: hierba en el centro; fuera, losas de piedra
    const c = WORLD.w / 2, G = GLADE; const gg = ctx.createRadialGradient(c, c, 100, c, c, G * 1.3); gg.addColorStop(0, '#6fae5a'); gg.addColorStop(1, '#3f7a3c'); ctx.fillStyle = gg; ctx.fillRect(c - G, c - G, G * 2, G * 2);
    ctx.fillStyle = 'rgba(160,120,60,.5)'; ctx.fillRect(c - 60, c - G, 120, G * 2); ctx.fillRect(c - G, c - 60, G * 2, 120);
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2; for (let x2 = Math.floor(cx / 150) * 150; x2 < cx + VW; x2 += 150) { if (x2 > c - G && x2 < c + G) continue; ctx.beginPath(); ctx.moveTo(x2, cy); ctx.lineTo(x2, cy + VH); ctx.stroke(); }
  }
  if (curBiome === 'jurasico') {
    ctx.strokeStyle = '#8b6b43'; ctx.lineWidth = 90; ctx.lineCap = 'round'; ctx.lineJoin = 'round';   // caminos de tierra
    ctx.beginPath(); ctx.moveTo(1600, 1400); ctx.lineTo(1600, 2000); ctx.lineTo(2500, 2400); ctx.lineTo(2500, 1100); ctx.lineTo(JP.rex.x + JP.rex.w / 2, JP.rex.y + JP.rex.h + 60); ctx.moveTo(1600, 2000); ctx.lineTo(800, 2200); ctx.lineTo(JP.rap.x + JP.rap.w / 2, JP.rap.y - 60); ctx.moveTo(1600, 1400); ctx.lineTo(700, 900); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 8; ctx.setLineDash([20, 26]); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
    for (const pen of [JP.rex, JP.rap]) { ctx.fillStyle = 'rgba(20,40,16,.35)'; ctx.fillRect(pen.x, pen.y, pen.w, pen.h); }
    ctx.fillStyle = 'rgba(253,224,71,.9)'; ctx.font = 'bold 26px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PELIGRO · T-REX', JP.rex.x + JP.rex.w / 2, JP.rex.y + JP.rex.h + 110); ctx.fillText('RAPTORES', JP.rap.x + JP.rap.w / 2, JP.rap.y - 100);
  }
  if (curBiome === 'namek') {
    ctx.fillStyle = '#1d6b5c'; ctx.fillRect(cx, cy, VW, VH);
    ctx.strokeStyle = 'rgba(167,243,208,.18)'; ctx.lineWidth = 3; for (let y = Math.floor(cy / 70) * 70; y < cy + VH; y += 70) { ctx.beginPath(); for (let x = cx; x < cx + VW + 40; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.015 + game.t * 1.5 + y) * 8); ctx.stroke(); }
    for (const q of NAMEK_ISL) { if (q.x + q.r < cx || q.x - q.r > cx + VW || q.y + q.r < cy || q.y - q.r > cy + VH) continue;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(q.x + 10, q.y + 16, q.r, q.r * 0.95, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d9c38a'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill();   // orilla
      ctx.fillStyle = '#5fbf6a'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r - 18, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(40,120,60,.35)'; for (let k = 0; k < 12; k++) { const a = k * 2.4 + (q.seed || 0), rr = (q.r - 40) * ((k * 0.37) % 1); ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr, 18, 0, TAU); ctx.fill(); } }
  }
  ctx.restore();
}
function drawNewMapSky(cx, cy) {
  drawMazeFog(cx, cy);
  if (curBiome === 'sanctum' && game.ecl > 0.01) { const e = game.ecl; ctx.save(); ctx.fillStyle = `rgba(190,18,60,${0.3 * e})`; ctx.fillRect(0, 0, VW, VH); const sx = VW - 150, sy = 120; ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createRadialGradient(sx, sy, 20, sx, sy, 130); g2.addColorStop(0, `rgba(254,202,202,${e})`); g2.addColorStop(1, 'rgba(239,68,68,0)'); ctx.fillStyle = g2; circle(sx, sy, 130); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(15,5,10,${e})`; circle(sx + (1 - e) * 60, sy, 44); ctx.fill(); ctx.restore(); }
  drawShipTilt(); drawNight(cx, cy);
  drawTrex(cx, cy);
  if (curBiome === 'shibuya') { const J = game.jr; if (J && J.warn <= 0) {   // el tren pasando por la vía elevada
    const xa = J.dir > 0 ? J.x - 1400 : J.x; ctx.save(); ctx.translate(-cx, -cy);
    for (let k = 0; k < 7; k++) { const x = xa + k * 200; ctx.fillStyle = '#d1d5db'; ctx.fillRect(x, SHIB_TRACK.y0 + 8, 190, SHIB_TRACK.y1 - SHIB_TRACK.y0 - 16); ctx.fillStyle = '#16a34a'; ctx.fillRect(x, SHIB_TRACK.y0 + 8, 190, 14); ctx.fillRect(x, SHIB_TRACK.y1 - 22, 190, 14); ctx.fillStyle = '#9ca3af'; for (let j = x + 20; j < x + 180; j += 40) ctx.fillRect(j, SHIB_TRACK.y0 + 40, 20, 60); }
    ctx.restore(); } }
}
function drawSupermarketCarts(cx, cy) {
  if (curBiome !== 'super' || !game.carts) return;
  for (const c of game.carts) { const x = c.x - cx, y = c.y - cy; if (x < -60 || y < -60 || x > VW + 60 || y > VH + 60) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(c.a); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-26, -16, 56, 36); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2.5; ctx.strokeRect(-28, -18, 52, 36);
    ctx.lineWidth = 1; for (let k = -24; k < 24; k += 8) { ctx.beginPath(); ctx.moveTo(k, -18); ctx.lineTo(k, 18); ctx.stroke(); } for (let k = -12; k < 18; k += 8) { ctx.beginPath(); ctx.moveTo(-28, k); ctx.lineTo(24, k); ctx.stroke(); }
    ctx.fillStyle = '#ef4444'; ctx.fillRect(-36, -16, 8, 32); ctx.restore(); }
}
// ---- tren y barco: solo se puede estar encima; fuera, te caes y te hace daño
// tren moderno en vertical (avanza hacia arriba): vagones de arriba (locomotora) a abajo (cola)
const TRAIN = { x0: 1250, x1: 1950, y0: 180, gap: 44 };
const WAGONS = ['loco', 'pasaje', 'pasaje', 'cafeteria', 'pasaje', 'equipaje', 'pasaje', 'pasaje', 'cola'];
const WAGON_L = 300;   // se calcula en trainWagons()
function trainWagons() { const L = 300, out = []; let y = TRAIN.y0; for (const k of WAGONS) { const len = k === 'loco' ? 380 : 270; out.push({ k, y0: y, y1: y + len }); y += len + TRAIN.gap; } return out; }
const TRAIN_W = trainWagons(), TRAIN_Y1 = TRAIN_W[TRAIN_W.length - 1].y1;
const SHIP = { x: 1600, y: 1600, a: 600, b: 1360 };   // a: medio ancho, b: medio largo (la proa mira hacia arriba)
function onPlatform(x, y, m) {
  m = m || 0;
  if (curBiome === 'tren') return x > TRAIN.x0 + m && x < TRAIN.x1 - m && y > TRAIN.y0 + 140 + m && y < TRAIN_Y1 - m;
  if (curBiome === 'barco') return ((x - SHIP.x) / (SHIP.a - m)) ** 2 + ((y - SHIP.y) / (SHIP.b - m)) ** 2 <= 1;
  return true;
}
function toPlatform(o, m) {   // el punto de la plataforma más cercano
  m = m || 0;
  if (curBiome === 'tren') return { x: clamp(o.x, TRAIN.x0 + m, TRAIN.x1 - m), y: clamp(o.y, TRAIN.y0 + 140 + m, TRAIN_Y1 - m) };
  if (curBiome === 'barco') { const dx = (o.x - SHIP.x) / (SHIP.a - m), dy = (o.y - SHIP.y) / (SHIP.b - m), d = Math.hypot(dx, dy); if (d <= 1) return { x: o.x, y: o.y }; return { x: SHIP.x + dx / d * (SHIP.a - m), y: SHIP.y + dy / d * (SHIP.b - m) }; }
  return { x: o.x, y: o.y };
}
function platformUpdate(dt) {
  if (game.arena) return;   // en la arena del jefe no se aplica
  for (const e of enemies) if (!e.dead && !onPlatform(e.x, e.y, e.r * 0.5)) { const q = toPlatform(e, e.r * 0.5); e.x = q.x; e.y = q.y; }   // los enemigos suben a bordo
  for (const it of items) if (!onPlatform(it.x, it.y, 20)) { const q = toPlatform(it, 30); it.x = q.x; it.y = q.y; }
  if (game.portal && !onPlatform(game.portal.x, game.portal.y, 60)) { const q = toPlatform(game.portal, 80); game.portal.x = q.x; game.portal.y = q.y; }
  for (const Q of players) {
    if (Q.dead || onPlatform(Q.x, Q.y, 0)) { Q.fallT = 0; continue; }
    withPlayer(Q, () => {
      if (P.flight || P.flyF > 0 || P.jump) return;
      const q = toPlatform(P, 10), dx = q.x - P.x, dy = q.y - P.y, d = Math.hypot(dx, dy) || 1;
      P.x += dx / d * Math.min(d, 260 * dt); P.y += dy / d * Math.min(d, 260 * dt);
      P.fallT = (P.fallT || 0) - dt;
      if (P.fallT <= 0) { P.fallT = 0.6; if (P.hurtCd <= 0 && !invulnerable()) { hurt(6 + game.wave); addText(P.x, P.y - 40, curBiome === 'tren' ? '¡Las vías!' : '¡Al agua!', '#fca5a5', 14, true, 0.7); } }
    });
  }
}
function liquidsUpdate(dt) {   // el agua y el barro frenan; la lava quema
  if (game.liqProps !== props) { game.liqProps = props; game.liquids = props.filter(o => o.kind === 'water' || o.kind === 'lavapool' || o.kind === 'puddle').map(o => ({ x: o.x, y: o.y, r: 0.4 * (BIG_S[o.kind] || 90) * (o.s || 1), lava: o.kind === 'lavapool' })); }
  const L = game.liquids; if (!L.length) return;
  const inL = (x, y) => { for (const q of L) if ((x - q.x) ** 2 + (y - q.y) ** 2 < q.r * q.r) return q; return null; };
  game.lavaT = (game.lavaT || 0) - dt; const tick = game.lavaT <= 0; if (tick) game.lavaT = 0.5;
  for (const Q of players) {
    if (Q.dead || Q.flight || Q.jump) { Q.wet = 0; continue; }
    const home = synHas(Q, 'map:cubos');
    const q = inL(Q.x, Q.y); Q.wet = q && !q.lava && !home ? 0.25 : Math.max(0, (Q.wet || 0) - dt);
    if (q && q.lava) { if (Math.random() < 0.4) particles.push({ x: Q.x + rand(-8, 8), y: Q.y + rand(-8, 8), vx: 0, vy: -60, t: 0, life: 0.4, color: '#f97316', size: 4 }); if (tick) withPlayer(Q, () => { if (!invulnerable()) { hurt((8 + game.wave) * (home ? 0.5 : 1)); addText(P.x, P.y - 40, '¡Lava!', '#f97316', 14, true, 0.6); } }); }
  }
  for (const e of enemies) { if (e.dead) continue; const q = inL(e.x, e.y); if (!q) continue; if (q.lava) { if (tick) asP(me, () => damageEnemy(e, 15 + game.wave * 2, true)); } else e.slow = Math.max(e.slow || 0, 0.3); }
}
function mapEvents(dt) {
  liquidsUpdate(dt);
  if (!players.some(q => q.tstop > 0 && !q.dead)) newMapsEvents(dt);   // con el tiempo parado tampoco pasan cosas en el mapa
  turretsUpdate(dt);
  if (curBiome === 'tren') {   // túneles: todo a oscuras un rato
    if (game.tunnel > 0) game.tunnel -= dt;
    game.tunT = (game.tunT === undefined ? 30 : game.tunT) - dt;
    if (game.tunT <= 0) { game.tunT = rand(35, 50); game.tunnel = 6; banner('¡Túnel!', 'Todo a oscuras durante unos segundos'); sfx('whistle'); }
  }
  if (curBiome === 'barco') {
    // el barco se inclina hacia babor o estribor y todo resbala hacia ese lado
    game.tiltT = (game.tiltT === undefined ? 12 : game.tiltT) - dt;
    if (game.tiltT <= 0) { if (game.tiltTo) { game.tiltTo = 0; game.tiltT = rand(9, 14); } else { game.tiltTo = Math.random() < 0.5 ? -1 : 1; game.tiltT = 6; banner('¡El barco se inclina!', 'Todo resbala hacia ' + (game.tiltTo > 0 ? 'estribor' : 'babor')); sfx('wall'); } }
    game.tilt = (game.tilt || 0) + ((game.tiltTo || 0) - (game.tilt || 0)) * Math.min(1, dt * 1.2);
    if (Math.abs(game.tilt) > 0.05 && !game.arena) { const v = game.tilt * 95 * dt; for (const Q of players) if (!Q.dead && !Q.flight && !synHas(Q, 'map:barco')) Q.x += v; for (const e of enemies) if (!e.dead && e.type !== 'jefe') e.x += v * 1.3; for (const g of gems) g.x += v * 1.5; for (const it of items) it.x += v; }
    if (Math.random() < dt * 0.12) { game.flash = Math.max(game.flash, 0.35); later(0.15, () => sfx('boom')); }   // relámpagos
  }
  if (curBiome === 'hogwarts') {
    game.stairT = (game.stairT === undefined ? 16 : game.stairT) - dt;
    if (game.stairT <= 0 && mapDoors.length) {
      game.stairT = rand(14, 20); let n = 0;
      for (const d of mapDoors) { if (Math.random() > 0.35) continue; if (players.some(Q => rectNearCircle(d, Q.x, Q.y, Q.r + 4))) continue; d.open = !d.open; d.hp = d.max; n++; }
      if (n) { rebuildWalls(); sendDoors(); for (const e of enemies) if (!e.dead) pushOutWalls(e); addText(P.x, P.y - 60, '¡Las escaleras cambian de sitio!', '#fde68a', 16, true, 1.4); sfx('wall'); }
    }
    // los cuadros encantados disparan a quien pase cerca
    if (!game.paintings || game.paintBiome !== props) { game.paintings = props.filter(o => o.kind === 'painting'); game.paintBiome = props; }
    for (const o of game.paintings) {
      o.cd = (o.cd === undefined ? rand(1, 4) : o.cd) - dt; if (o.cd > 0) continue; o.cd = rand(3.5, 5.5);
      let tg = null, bd = 430 * 430; for (const Q of players) { if (Q.dead || synHas(Q, 'map:hogwarts')) continue; const q = d2(Q.x, Q.y, o.x, o.y); if (q < bd && !losBlocked(o.x, o.y, Q.x, Q.y)) { bd = q; tg = Q; } }
      if (tg) enemyShot(o.x, o.y, Math.atan2(tg.y - o.y, tg.x - o.x), 260, 6 + game.wave * 1.2, 7, '#c084fc');
    }
  }
}
// suelo especial: vías que pasan a toda velocidad y vagones; mar con olas y el casco del barco
function drawMapFloor(cx, cy) {
  if (curBiome === 'tren') {
    ctx.save(); ctx.translate(-cx, -cy);
    const SPD = 1800, off = (game.t * SPD) % 3200;
    // paisaje que pasa hacia abajo a toda velocidad (se ve por las ventanas)
    ctx.fillStyle = '#4d7c34'; ctx.fillRect(cx, cy, VW, VH);
    for (let k = 0; k < 70; k++) { const x = (k * 977) % 3200, y = (k * 613 + off) % 3200; if (x < cx - 80 || x > cx + VW + 80) continue; for (const yy of [y - 3200, y, y + 3200]) { if (yy < cy - 120 || yy > cy + VH + 120) continue; if (k % 5 === 0) { ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.arc(x, yy, 30 + (k % 3) * 10, 0, TAU); ctx.fill(); ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.arc(x - 6, yy - 6, 20, 0, TAU); ctx.fill(); } else { ctx.fillStyle = k % 3 ? 'rgba(30,60,20,.45)' : 'rgba(150,180,80,.35)'; ctx.fillRect(x, yy, 12 + (k % 4) * 8, 80 + (k % 3) * 50); } } }
    const so = (game.t * SPD) % 50;
    for (const [xa, xb] of [[TRAIN.x0 - 110, TRAIN.x1 + 110], [TRAIN.x1 + 250, TRAIN.x1 + 460]]) { ctx.fillStyle = '#6b6259'; ctx.fillRect(xa, cy, xb - xa, VH); ctx.fillStyle = '#4a3a2a'; for (let y = Math.floor(cy / 50) * 50 - 50 + so; y < cy + VH; y += 50) ctx.fillRect(xa + 10, y, xb - xa - 20, 12); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(xa + 40, cy, 4, VH); ctx.fillRect(xb - 44, cy, 4, VH); }
    const x0 = TRAIN.x0, x1 = TRAIN.x1, Wd = x1 - x0, cx2 = (x0 + x1) / 2, top = TRAIN.y0 + 120;
    // morro del tren bala (azul) por delante de la cabina
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.moveTo(x0 + 10, top + 8); ctx.quadraticCurveTo(x0 + 30, top - 260, cx2 + 10, top - 330); ctx.quadraticCurveTo(x1 - 10, top - 260, x1 + 10, top + 8); ctx.closePath(); ctx.fill();
    const ng = ctx.createLinearGradient(x0, 0, x1, 0); ng.addColorStop(0, '#1e40af'); ng.addColorStop(0.5, '#3b82f6'); ng.addColorStop(1, '#1e40af');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.moveTo(x0 - 16, top); ctx.quadraticCurveTo(x0, top - 260, cx2, top - 340); ctx.quadraticCurveTo(x1, top - 260, x1 + 16, top); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x0 + 20, top - 10); ctx.quadraticCurveTo(cx2, top - 260, x1 - 20, top - 10); ctx.stroke();   // franja blanca
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(cx2, top - 170, 150, 60, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(147,197,253,.35)'; ctx.fillRect(cx2 - 90, top - 200, 60, 8);   // parabrisas
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(cx2 - 120, top - 230, 10, 0, TAU); ctx.arc(cx2 + 120, top - 230, 10, 0, TAU); ctx.fill();
    // suelo de cada vagón por dentro
    for (const w of TRAIN_W) {
      const y = Math.max(w.y0, top), h = w.y1 - y; if (y > cy + VH || w.y1 < cy) continue;
      const floorCol = w.k === 'cafeteria' ? '#57534e' : w.k === 'equipaje' ? '#44403c' : w.k === 'loco' ? '#1e293b' : '#334155';
      ctx.fillStyle = floorCol; ctx.fillRect(x0, y, Wd, h);
      if (w.k === 'cafeteria') { ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let ty = y; ty < y + h; ty += 40) for (let tx = x0 + ((ty / 40) % 2) * 40; tx < x1; tx += 80) ctx.fillRect(tx, ty, 40, 40); }   // baldosas
      else if (w.k !== 'loco' && w.k !== 'equipaje') { ctx.fillStyle = '#1e3a8a'; ctx.fillRect(cx2 - 140, y, 280, h); ctx.fillStyle = 'rgba(147,197,253,.15)'; for (let ty = y + 10; ty < y + h; ty += 30) ctx.fillRect(cx2 - 4, ty, 8, 14); }   // moqueta del pasillo
      ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(x0, y, Wd, 3);
    }
    for (let i = 0; i < TRAIN_W.length - 1; i++) { const y = TRAIN_W[i].y1; if (y > cy + VH || y + TRAIN.gap < cy) continue; ctx.fillStyle = '#111827'; ctx.fillRect(cx2 - 95, y, 190, TRAIN.gap); ctx.fillStyle = '#374151'; for (let k = 0; k < TRAIN.gap; k += 7) ctx.fillRect(cx2 - 95, y + k, 190, 3); }   // pasarela entre vagones
    ctx.restore();
  }
  if (curBiome === 'barco') {
    ctx.save(); ctx.translate(-cx, -cy);
    ctx.fillStyle = '#082030'; ctx.fillRect(cx, cy, VW, VH);
    ctx.strokeStyle = 'rgba(125,180,220,.18)'; ctx.lineWidth = 3;
    for (let y = Math.floor(cy / 60) * 60; y < cy + VH; y += 60) { ctx.beginPath(); for (let x = cx; x < cx + VW + 40; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + game.t * 2 + y) * 10); ctx.stroke(); }
    const S2 = SHIP, tilt = game.tilt || 0, A2 = S2.a, B2 = S2.b;
    ctx.save(); ctx.translate(S2.x, S2.y);
    const hull = () => { ctx.beginPath(); ctx.moveTo(0, -B2 - 200); ctx.quadraticCurveTo(A2 * 1.05, -B2 * 0.7, A2, 0); ctx.quadraticCurveTo(A2 * 0.98, B2 * 0.85, A2 * 0.6, B2); ctx.lineTo(-A2 * 0.6, B2); ctx.quadraticCurveTo(-A2 * 0.98, B2 * 0.85, -A2, 0); ctx.quadraticCurveTo(-A2 * 1.05, -B2 * 0.7, 0, -B2 - 200); ctx.closePath(); };
    // espuma alrededor del casco y estela
    ctx.save(); ctx.translate(tilt * 25, 30); hull(); ctx.strokeStyle = 'rgba(226,232,240,.25)'; ctx.lineWidth = 40; ctx.stroke(); ctx.restore();
    // costado del casco que asoma por el lado que sube (efecto 3D al inclinarse)
    if (Math.abs(tilt) > 0.02) { ctx.save(); ctx.translate(-tilt * 70, 6); hull(); ctx.fillStyle = '#2a1a0c'; ctx.fill(); ctx.restore(); }
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.save(); ctx.translate(16 + tilt * 40, 24); hull(); ctx.fill(); ctx.restore();
    hull(); ctx.fillStyle = '#3f2a14'; ctx.fill(); ctx.lineWidth = 30; ctx.strokeStyle = '#5b3a1a'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#2a1a0c'; ctx.stroke();
    ctx.save(); hull(); ctx.clip();
    ctx.fillStyle = '#86603a'; ctx.fillRect(-A2 - 40, -B2 - 220, A2 * 2 + 80, B2 * 2 + 240);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let x = -A2; x < A2; x += 34) ctx.fillRect(x, -B2 - 220, 2, B2 * 2 + 240);   // tablones a lo largo
    for (let x = -A2, c2 = 0; x < A2; x += 34, c2++) for (let y = -B2 - 220 + (c2 % 3) * 110; y < B2; y += 330) ctx.fillRect(x, y, 34, 2);
    ctx.fillStyle = 'rgba(147,197,253,.12)'; for (let k = 0; k < 30; k++) { const px = ((k * 137) % (A2 * 2)) - A2, py = ((k * 211) % (B2 * 2)) - B2; ctx.beginPath(); ctx.ellipse(px, py, 8, 26, 0, 0, TAU); ctx.fill(); }   // charcos
    // luz y sombra según la inclinación; el agua se acumula en el lado bajo
    if (Math.abs(tilt) > 0.02) {
      const gx = tilt > 0 ? A2 : -A2, gr = ctx.createLinearGradient(gx, 0, -gx, 0); gr.addColorStop(0, `rgba(30,90,150,${Math.abs(tilt) * 0.55})`); gr.addColorStop(0.35, `rgba(0,0,0,${Math.abs(tilt) * 0.15})`); gr.addColorStop(1, `rgba(255,240,200,${Math.abs(tilt) * 0.12})`);
      ctx.fillStyle = gr; ctx.fillRect(-A2 - 40, -B2 - 220, A2 * 2 + 80, B2 * 2 + 240);
      ctx.strokeStyle = `rgba(224,242,254,${Math.abs(tilt) * 0.6})`; ctx.lineWidth = 3; for (let y = -B2; y < B2; y += 50) { ctx.beginPath(); ctx.moveTo(gx - Math.sign(tilt) * (20 + Math.sin(game.t * 4 + y) * 10), y); ctx.lineTo(gx - Math.sign(tilt) * 60, y + 20); ctx.stroke(); }
    }
    // camarote del capitán en la popa
    ctx.fillStyle = '#5b3a1a'; ctx.fillRect(-A2 * 0.55, B2 - 260, A2 * 1.1, 260); ctx.fillStyle = '#3f2a14'; for (let x = -A2 * 0.55; x < A2 * 0.55; x += 28) ctx.fillRect(x, B2 - 260, 3, 260);
    ctx.fillStyle = 'rgba(250,204,21,.65)'; for (const wx of [-200, -80, 40, 160]) ctx.fillRect(wx, B2 - 30, 40, 18);   // ventanas iluminadas
    ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 6; ctx.strokeRect(-A2 * 0.55, B2 - 260, A2 * 1.1, 260);
    ctx.restore();
    ctx.strokeStyle = '#a16207'; ctx.lineWidth = 5; ctx.setLineDash([2, 22]); hull(); ctx.stroke(); ctx.setLineDash([]);   // barandilla
    ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, -B2 - 190); ctx.lineTo(0, -B2 - 460); ctx.stroke();   // bauprés
    ctx.fillStyle = '#ca8a04'; ctx.beginPath(); ctx.ellipse(0, -B2 - 200, 18, 34, 0, 0, TAU); ctx.fill();   // mascarón de proa
    ctx.restore();
    ctx.restore();
  }
}
// encima de todo: oscuridad del túnel, viento del tren, lluvia y velas flotantes
let darkCv = null;
function drawDarkness(alpha, holes, R) {   // oscuridad con huecos de luz (en una capa aparte para no borrar el escenario)
  if (!darkCv) darkCv = document.createElement('canvas');
  const w = Math.ceil(VW), h = Math.ceil(VH); if (darkCv.width !== w || darkCv.height !== h) { darkCv.width = w; darkCv.height = h; }
  const g = darkCv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = `rgba(5,5,8,${alpha})`; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (const [x, y] of holes) { const g2 = g.createRadialGradient(x, y, R * 0.2, x, y, R); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = g2; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); }
  ctx.drawImage(darkCv, 0, 0, VW, VH);
}
function drawDomainVision(cx, cy) {   // dentro de un dominio no se ve lo de fuera, y desde fuera no se ve lo de dentro
  for (const z of zones) {
    if (z.type !== 'domain' || z.t >= z.life || z.hp <= 0) continue;
    const [bg, rim] = DOMAIN_COL[z.kind] || DOMAIN_COL.void, x = z.x - cx, y = z.y - cy, op = Math.min(1, (z.life - z.t) * 2);
    const inside = me && !me.dead && d2(me.x, me.y, z.x, z.y) < z.r * z.r;
    if (inside && z.r > 40) {
      if (!darkCv) darkCv = document.createElement('canvas');
      const w = Math.ceil(VW), h = Math.ceil(VH); if (darkCv.width !== w || darkCv.height !== h) { darkCv.width = w; darkCv.height = h; }
      const g = darkCv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.globalAlpha = op; g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = rim; g.globalAlpha = op * 0.25; for (let k = 0; k < 60; k++) { const sx = (k * 197 + z.seed * 50) % w, sy = (k * 131) % h; g.fillRect(sx, sy, 2, 2); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, z.r, 0, TAU); g.fill();
      ctx.drawImage(darkCv, 0, 0, VW, VH);
    } else if (!inside) {   // desde fuera: una esfera opaca
      ctx.save(); ctx.globalAlpha = op;
      const gr = ctx.createRadialGradient(x - z.r * 0.35, y - z.r * 0.4, z.r * 0.1, x, y, z.r); gr.addColorStop(0, shadeColor(rim, -0.4)); gr.addColorStop(0.55, bg); gr.addColorStop(1, '#000');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, z.r, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rim; ctx.globalAlpha = op * (0.5 + 0.2 * Math.sin(game.t * 4)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, z.r, 0, TAU); ctx.stroke();
      ctx.globalAlpha = op * 0.25; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x - z.r * 0.35, y - z.r * 0.45, z.r * 0.25, z.r * 0.12, -0.6, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
}
function drawMapSky(cx, cy) {
  drawSupermarketCarts(cx, cy);
  drawNewMapSky(cx, cy);
  drawDomainVision(cx, cy);
  if (game && !game.lobby) for (const Q of players) if (!Q.dead && Q.syn && Q.syn.size) { ctx.save(); ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.globalAlpha = 0.75 + 0.25 * Math.sin(game.t * 5); ctx.fillStyle = '#fde68a'; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 3; ctx.strokeText('⚡', Q.x - cx + Q.r * (Q.c.id === 'kaiju' ? 1.5 : 1) + 6, Q.y - cy - Q.r * (Q.c.id === 'kaiju' ? 1.6 : 1) - 6); ctx.fillText('⚡', Q.x - cx + Q.r * (Q.c.id === 'kaiju' ? 1.5 : 1) + 6, Q.y - cy - Q.r * (Q.c.id === 'kaiju' ? 1.6 : 1) - 6); ctx.restore(); }   // sinergia activa
  drawStones(cx, cy);
  drawTurrets(cx, cy);
  if (me && me.sabotage > 0) {   // apagón del sabotaje: solo ves cerca, con la luz roja de emergencia
    const a = Math.min(1, me.sabotage) * 0.88;
    ctx.save(); drawDarkness(a, [[me.x - cx, me.y - cy]], 260); ctx.fillStyle = `rgba(220,38,38,${0.08 + 0.08 * Math.sin(game.t * 6)})`; ctx.fillRect(0, 0, VW, VH); ctx.restore();
  }
  if (curBiome === 'tren') {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 18; k++) { const y = ((k * 263 + game.t * 1900) % (VH + 300)) - 150, x = (k * 151) % VW; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 90); ctx.stroke(); }   // viento
    const po = (game.t * 1600) % 700;   // postes de la catenaria que pasan a los lados con el cable por encima
    for (let wy = Math.floor(cy / 700) * 700 - 700 + po; wy < cy + VH + 700; wy += 700) { const y = wy - cy; for (const px of [TRAIN.x0 - 150, TRAIN.x1 + 150]) { const x = px - cx; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 6, y + 8, 14, 14); ctx.fillStyle = '#9ca3af'; ctx.fillRect(x - 7, y - 7, 14, 14); } }

    if (game.tunnel > 0) {
      const a = Math.min(1, game.tunnel, (6 - game.tunnel) * 2) * 0.92;
      drawDarkness(a, players.filter(Q => !Q.dead).map(Q => [Q.x - cx, Q.y - cy]), 210);
      ctx.fillStyle = 'rgba(253,224,71,.6)'; for (let k = 0; k < 6; k++) { const y = ((k * 330 + game.t * 1400) % (VH + 200)) - 100; ctx.fillRect(TRAIN.x0 - 200 - cx, y, 6, 30); ctx.fillRect(TRAIN.x1 + 194 - cx, y, 6, 30); }   // luces del túnel
    }
    ctx.restore();
  }
  if (curBiome === 'barco') {   // velas, cofa y bandera: cuanto más altas, más se desplazan hacia el lado al que se inclina el barco
    const tilt = game.tilt || 0;
    for (const o of props) {
      if (o.kind !== 'mast') continue;
      const main = Math.abs(o.y - SHIP.y - 320) < 5, x0 = o.x - cx, y0 = o.y - cy; if (y0 < -400 || y0 > VH + 400) continue;
      const lean = tilt * 45, x = x0 + lean;
      ctx.save(); ctx.strokeStyle = 'rgba(214,211,209,.45)'; ctx.lineWidth = 1.5; for (const sx of [-1, 1]) for (const dy of [-120, 120]) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x0 + sx * (SHIP.a * 0.9), y0 + dy); ctx.stroke(); }   // cabos a las bordas
      ctx.globalAlpha = 0.62; const W2 = main ? 380 : 320, bulge = 46 + Math.sin(game.t * 2 + o.y) * 6;
      ctx.fillStyle = '#e7e5e4'; ctx.beginPath(); ctx.moveTo(x - W2, y0 - 10); ctx.quadraticCurveTo(x, y0 - 10 - bulge, x + W2, y0 - 10); ctx.lineTo(x + W2, y0 + 12); ctx.quadraticCurveTo(x, y0 + 12 - bulge * 0.8, x - W2, y0 + 12); ctx.closePath(); ctx.fill();   // vela hinchada por el viento
      ctx.strokeStyle = 'rgba(120,113,108,.8)'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#5b3a1a'; ctx.fillRect(x - W2 - 10, y0 + 8, W2 * 2 + 20, 8);   // verga
      if (main) {   // cofa y bandera pirata en lo más alto
        const xt = x0 + tilt * 70; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(xt + 6, y0 + 6, 26, 0, TAU); ctx.fill();
        ctx.fillStyle = '#7c4a2d'; ctx.beginPath(); ctx.arc(xt, y0, 26, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3f2a14'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#5b3a1a'; ctx.beginPath(); ctx.arc(xt, y0, 9, 0, TAU); ctx.fill();
        const wv = game.t * 6; ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.moveTo(xt, y0 - 4); for (let k = 0; k <= 8; k++) ctx.lineTo(xt + 10 + k * 9, y0 - 4 + Math.sin(wv + k * 0.8) * 5 + 8 * (tilt > 0 ? 0 : 0)); for (let k = 8; k >= 0; k--) ctx.lineTo(xt + 10 + k * 9, y0 + 40 + Math.sin(wv + k * 0.8) * 5); ctx.closePath(); ctx.fill();
        const fx = xt + 46, fy = y0 + 18 + Math.sin(wv + 4) * 5; ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(fx, fy - 3, 7, 0, TAU); ctx.fill(); ctx.fillRect(fx - 4, fy + 2, 8, 5); ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(fx - 2.5, fy - 3, 1.8, 0, TAU); ctx.arc(fx + 2.5, fy - 3, 1.8, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fx - 11, fy + 4); ctx.lineTo(fx + 11, fy + 12); ctx.moveTo(fx + 11, fy + 4); ctx.lineTo(fx - 11, fy + 12); ctx.stroke();   // calavera y huesos
      }
      ctx.restore();
    }
    for (const [lx, ly] of [[-SHIP.a * 0.8, -400], [SHIP.a * 0.8, -400], [-SHIP.a * 0.8, 500], [SHIP.a * 0.8, 500]]) { const x = SHIP.x + lx - cx + tilt * 15, y = SHIP.y + ly - cy; const gl = ctx.createRadialGradient(x, y, 0, x, y, 60); gl.addColorStop(0, 'rgba(253,186,116,.45)'); gl.addColorStop(1, 'rgba(253,186,116,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 60, 0, TAU); ctx.fill(); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }   // faroles
    ctx.save(); ctx.strokeStyle = 'rgba(191,219,254,.35)'; ctx.lineWidth = 1.2;
    for (let k = 0; k < 90; k++) { const x = ((k * 97 + game.t * 300) % (VW + 100)) - 50, y = ((k * 53 + game.t * 900) % (VH + 60)) - 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); ctx.stroke(); }
    ctx.restore();
  }
  if (curBiome === 'hogwarts') {   // velas flotantes
    ctx.save();
    for (let gx = Math.floor(cx / 260) * 260; gx < cx + VW + 260; gx += 260) for (let gy = Math.floor(cy / 260) * 260; gy < cy + VH + 260; gy += 260) {
      const h = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453, fr = h - Math.floor(h); if (fr < 0.45) continue;
      const x = gx + fr * 200 - cx, y = gy + ((fr * 7) % 1) * 200 - cy + Math.sin(game.t * 1.5 + fr * 10) * 6;
      const gl = ctx.createRadialGradient(x, y - 8, 0, x, y - 8, 30); gl.addColorStop(0, 'rgba(253,224,71,.35)'); gl.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = gl; circle(x, y - 8, 30); ctx.fill();
      ctx.fillStyle = '#f5f5f4'; ctx.fillRect(x - 3, y - 6, 6, 16); ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.ellipse(x, y - 10, 2.5, 4 + Math.sin(game.t * 12 + fr * 20), 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
}
// cosas del mapa que van como zonas (bloques rompibles del mundo de cubos)
function mapExtras() {
  spawnStones();
  if (curBiome !== 'cubos') return;
  asP(me || P, () => {
    for (let c = 0; c < 26; c++) {
      const cx2 = Math.floor(rand(200, WORLD.w - 200) / 40), cy2 = Math.floor(rand(200, WORLD.h - 200) / 40);
      if (Math.hypot(cx2 * 40 - WORLD.w / 2, cy2 * 40 - WORLD.h / 2) < 300) continue;
      const n = 4 + Math.floor(Math.random() * 9), mat = Math.random() < 0.6 ? 0 : 1;
      let x = cx2, y = cy2;
      for (let i = 0; i < n; i++) {
        const gx = x * 40 + 20, gy = y * 40 + 20;
        if (!zones.some(z => z.type === 'block' && z.x === gx && z.y === gy) && !solids.some(o => d2(o.x, o.y, gx, gy) < (o.solid + 24) ** 2))
          zones.push({ type: 'block', x: gx, y: gy, r: 20, t: 0, life: 1e9, hp: mat ? 220 : 120, maxHp: mat ? 220 : 120, mat, seed: Math.random() * 6, block: true, world: true });
        if (Math.random() < 0.5) x += Math.random() < 0.5 ? 1 : -1; else y += Math.random() < 0.5 ? 1 : -1;
      }
    }
  });
}
function rebuildWalls() { if (!mapDoors.length) return; mapWalls = baseWalls.concat(mapDoors.filter(d => !d.open)); }
function sendDoors() { if (net.role === 'host' && players.length > 1) netSend({ k: 'doors', d: mapDoors.map(d => d.open ? 1 : 0) }); }
const TURRET_COST = 5000;
function turretCost() { return synHas(P, 'map:estrella') ? TURRET_COST / 2 : TURRET_COST; }
function coinsAvail() { return getCoins() + runCoins() - (stats.spent || 0); }
function tryTurret() {   // Estación de combate: activar una torreta con monedas
  if (curBiome !== 'estrella' || !P || P.dead) return false;
  const t = props.find(o => o.kind === 'turret' && !o.active && d2(o.x, o.y, P.x, P.y) < 110 * 110); if (!t) return false;
  if (P !== me) { addText(P.x, P.y - 40, 'Solo el anfitrión puede pagar torretas', '#94a3b8', 13, true, 0.9); return true; }
  if (coinsAvail() < turretCost()) { addText(P.x, P.y - 40, `Te faltan ${turretCost() - coinsAvail()} monedas`, '#fca5a5', 14, true, 1); sfx('hurt'); return true; }
  const cost = turretCost(); stats.spent = (stats.spent || 0) + cost; t.active = true; t.aim = 0; t.cd = 0; t.owner = P;
  banner('¡Torreta activada!', `−${cost} monedas · dispara sola mientras estés en este mapa`); rings.push({ x: t.x, y: t.y, r: 0, max: 90, t: 0, life: 0.5, color: '#22c55e' }); sfx('jackpot');
  return true;
}
function turretsUpdate(dt) {
  if (curBiome !== 'estrella') return;
  for (const t of props) {
    if (t.kind !== 'turret' || !t.active) continue;
    t.cd -= dt; const e = nearestEnemy(t.x, t.y, 650); if (!e) continue;
    const want = Math.atan2(e.y - t.y, e.x - t.x); t.aim += angDiff(want, t.aim) * Math.min(1, dt * 8);
    if (t.cd <= 0 && Math.abs(angDiff(want, t.aim)) < 0.2 && !losBlocked(t.x + Math.cos(want) * 44, t.y + Math.sin(want) * 44, e.x, e.y)) {
      t.cd = 0.45; withPlayer(players.includes(t.owner) ? t.owner : me, () => { for (const s2 of [-1, 1]) bulletOut(t.x + Math.cos(t.aim) * 34 + Math.cos(t.aim + Math.PI / 2) * s2 * 6, t.y + Math.sin(t.aim) * 34 + Math.sin(t.aim + Math.PI / 2) * s2 * 6, t.aim, 1500, 30 + game.wave * 3, { life: 0.5, hitsLeft: 1, r: 4, color: '#4ade80', knock: 6, style: 'laser' }); });
      sfx('zap');
    }
  }
}
function drawTurrets(cx, cy) {
  if (curBiome !== 'estrella') return;
  for (const t of props) {
    if (t.kind !== 'turret') continue;
    const x = t.x - cx, y = t.y - cy; if (x < -80 || y < -80 || x > VW + 80 || y > VH + 80) continue;
    if (t.active) {   // torreta encendida: cañones que giran hacia el enemigo
      ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(74,222,128,.18)'; circle(0, 0, 40); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(t.aim || 0); ctx.fillStyle = '#374151'; ctx.fillRect(8, -9, 34, 6); ctx.fillRect(8, 3, 34, 6); ctx.fillStyle = '#9ca3af'; ctx.fillRect(-12, -13, 24, 26); ctx.fillStyle = '#22c55e'; ctx.fillRect(-4, -4, 8, 8); ctx.restore();
    } else if (me && d2(t.x, t.y, me.x, me.y) < 140 * 140) {
      ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)'; const tx = `E: activar torreta (${turretCost()} monedas · tienes ${coinsAvail()})`; ctx.strokeText(tx, x, y - 46); ctx.fillStyle = coinsAvail() >= turretCost() ? '#86efac' : '#fca5a5'; ctx.fillText(tx, x, y - 46); ctx.restore();
    }
  }
}
function toggleDoorNear() {
  if (tryTurret()) return;
  if (!P || P.dead || !mapDoors.length) return;
  let best = null, bd = 110 * 110;
  for (const d of mapDoors) { const q = d2(P.x, P.y, d.x + d.w / 2, d.y + d.h / 2); if (q < bd) { bd = q; best = d; } }
  if (!best) return;
  if (best.open) { for (const Q of players) if (!Q.dead && rectNearCircle(best, Q.x, Q.y, Q.r)) { addText(P.x, P.y - 40, 'Hay alguien en medio', '#fca5a5', 13, true, 0.7); return; } best.hp = best.max; }
  best.open = !best.open; rebuildWalls(); sendDoors();
  for (const e of enemies) if (!e.dead) pushOutWalls(e);
  sfx('wall');
}
// lo que pasa al tocar cosas del mapa (espada, tuberías, bloques ?)
function mapInteract() {
  if (curBiome === 'bosque' && !(P.swordCd > game.t)) {
    const sw = props.find(o => o.kind === 'swordped');
    if (sw && d2(sw.x, sw.y, P.x, P.y) < 70 * 70) { P.swordCd = game.t + 60; P.swordBuff = synHas(P, 'map:bosque') ? 40 : 20; banner('¡La espada te elige!', '+40 % de daño durante 20 s'); rings.push({ x: sw.x, y: sw.y, r: 0, max: 200, t: 0, life: 0.8, color: '#93c5fd' }); sfx('jackpot'); }
  }
  if (curBiome === 'shibuya' && !(P.pipeCd > game.t)) { const ms = props.filter(o => o.kind === 'metro'); for (const o of ms) if (d2(o.x, o.y, P.x, P.y) < 60 * 60) { const q = ms.find(m2 => m2 !== o); if (q) { P.x = q.x; P.y = q.y + 70; P.pipeCd = game.t + 2; rings.push({ x: P.x, y: P.y, r: 0, max: 70, t: 0, life: 0.4, color: '#16a34a' }); addText(P.x, P.y - 40, 'Metro', '#86efac', 14, true, 0.8); sfx('dash'); updateCam(); } break; } }
  if (curBiome === 'reino') for (const o of solids) {
    if (o.kind !== 'pipe' && o.kind !== 'qblock') continue;
    if (d2(o.x, o.y, P.x, P.y) > (o.solid + P.r + 5) ** 2) continue;
    if (o.kind === 'pipe' && o.pair && o.pair !== o && !(P.pipeCd > game.t)) {
      const q = o.pair, a = Math.atan2(WORLD.h / 2 - q.y, WORLD.w / 2 - q.x);
      P.x = q.x + Math.cos(a) * (q.solid + P.r + 14); P.y = q.y + Math.sin(a) * (q.solid + P.r + 14); P.pipeCd = game.t + (synHas(P, 'map:reino') ? 0.2 : 1.5);
      rings.push({ x: q.x, y: q.y, r: 0, max: 60, t: 0, life: 0.4, color: '#4ade80' }); sfx('dash'); updateCam();
      for (const Q of players) if (Q.view && Q === P) { Q.view.x = Q.x - Q.view.w / 2; Q.view.y = Q.y - Q.view.h / 2; }
    } else if (o.kind === 'qblock' && o.v !== 9) {
      o.v = 9; o.reset = game.t + 25;
      if (synHas(P, 'map:reino')) spawnItemNear(Math.random() < 0.5 ? 'escudo' : 'botiquin', o.x, o.y + 45);
      else if (Math.random() < 0.55) spawnItemNear(Math.random() < 0.5 ? 'comida' : null, o.x, o.y + 45);
      else { const n = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) gems.push({ x: o.x + rand(-30, 30), y: o.y + 40 + rand(-10, 20), v: 3, pull: false }); }
      addText(o.x, o.y - 30, '¡Ding!', '#fde047', 15, true, 0.7); sfx('coin');
      if (net.role === 'host' && players.length > 1) netSend({ k: 'qb', i: props.indexOf(o), v: 9 });
    }
  }
}
// eventos del mapa (los decide el anfitrión): gusano de arena, superláser, ventisca
function mapUpdate(dt) {
  if (curBiome === 'tren' || curBiome === 'barco') platformUpdate(dt);
  mapEvents(dt);
  if (game.phase === 'boss') return;
  if (curBiome === 'reino') for (const o of props) if (o.kind === 'qblock' && o.v === 9 && game.t > o.reset) { o.v = 0; if (net.role === 'host' && players.length > 1) netSend({ k: 'qb', i: props.indexOf(o), v: 0 }); }
  const ev = curBiome === 'desierto' ? 'worm' : curBiome === 'estrella' ? 'laser' : curBiome === 'nieve' ? 'blizzard' : null;
  if (!ev) return;
  if (game.evT === undefined) game.evT = rand(18, 28);
  game.evT -= dt;
  if (game.evT > 0) return;
  game.evT = ev === 'blizzard' ? rand(50, 70) : rand(30, 45);
  const live = alivePlayers(); if (!live.length) return;
  const Q = live[Math.floor(Math.random() * live.length)], a = Math.random() * TAU;
  asP(me, () => {
    if (ev === 'blizzard') { zones.push({ type: 'blizzard', x: WORLD.w / 2, y: WORLD.h / 2, r: 1e5, t: 0, life: 14, tick: 0 }); banner('¡Ventisca!', 'Cuesta ver y moverse'); }
    else if (ev === 'worm') {   // el gusano sale del suelo debajo de alguien: círculo rojo, mordisco y se vuelve a meter (3 veces)
      for (let k = 0; k < 3; k++) zones.push({ type: 'wormbite', x: Q.x, y: Q.y, r: 140, t: 0, life: 1.6 + k * 1.3 + 1.4, delay: k * 1.3, warn: 1.6, tqi: Q.idx, bit: false, seed2: Math.random() * 6 });
      banner('¡Señal de gusano!', 'Sal del círculo rojo antes de que muerda'); sfx('charge', 1);
    }
    else {
      const L = ev === 'worm' ? 3400 : Math.hypot(WORLD.w, WORLD.h) + 400, sx = Q.x - Math.cos(a) * L / 2, sy = Q.y - Math.sin(a) * L / 2;
      zones.push({ type: ev, x: sx, y: sy, ang: a, len: L, r: 1e5, t: 0, life: ev === 'worm' ? 2 + L / 900 + 0.8 : 3.8, tick: 0, warn: ev === 'worm' ? 2 : 2.5 });
      banner(ev === 'worm' ? '¡Señal de gusano!' : '¡Superláser cargando!', ev === 'worm' ? 'Apártate de la arena que tiembla' : 'Apártate de la línea roja');
      sfx('charge', 1);
    }
  });
}
