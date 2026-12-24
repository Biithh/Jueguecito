'use strict';
// =============================================================== lo común de todas las fichas (beta)
// Los dibujos de los personajes son los de ChatGPT y no se tocan (decisión del usuario, 23-12-2026). Aquí solo está lo que comparten:
//   puno(color, r)   → el puño, el mismo en todos (nada de dedos sueltos), visto desde arriba en (0,0) con los nudillos hacia +Y
//   talla(t, ids)    → tamaño de cada personaje: Yor no abulta lo mismo que Venom. Es solo dibujo y agranda la ficha entera, sin deformarla:
//                      el cuerpo que recibe los golpes sigue siendo c.r
const Estilo = (() => {
  const K = '#110e1b', { min } = Math;
  const nums = c => { if (typeof c !== 'string') return null; if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const m = /^#([0-9a-f]{6})/i.exec(c); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mezclas = new Map();
  function mix(a, b, k) { const q = a + b + k; let r = mezclas.get(q); if (r) return r; const x = nums(a), y = nums(b); r = !x || !y ? a : '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); if (mezclas.size > 6000) mezclas.clear(); mezclas.set(q, r); return r; }
  const claro = c => { const n = nums(c); return n ? (n[0] * .3 + n[1] * .59 + n[2] * .11) / 255 : .5; };
  const guard = new Map(), T = d => { let p = guard.get(d); if (!p) guard.set(d, p = new Path2D(d)); return p; };
  const pon = (d, f, b, w) => { const g = ctx, p = T(d); if (f) { g.fillStyle = f; g.fill(p); } if (b) { g.strokeStyle = b; g.lineWidth = w; g.stroke(p); } };
  function tonos(c) { if (c && c.base) c = mix(c.base[0], c.base[1], .3); if (typeof c !== 'string' || !nums(c)) c = '#ffca9b'; const l = claro(c); return [c, mix(c, l > .55 ? '#8a3f3a' : '#07050f', l > .8 ? .27 : .36), mix(c, '#ffffff', l < .3 ? .28 : .58)]; }
  function puno(c, r) {
    const g = ctx, [m, b, h] = tonos(c), k = r / 5; g.save(); g.scale(k, k); g.lineCap = g.lineJoin = 'round';
    pon('M-5.4 -2Q-4.6 -6 0 -5.4L4.2 -4.4Q6.4 -2 5.4 3L3.4 5.4L-2 5.4L-5.2 2.4Z', m, K, 1.2 / k); pon('M4.2 -3.6L5.2 1.8L3.3 4.8H-3L1 2.2Z', b);
    pon('M-1.2 4.8V2.3M1.9 4.6V2.2', null, K, .72); g.save(); g.translate(-4.1, -.8); g.rotate(.45); g.beginPath(); g.ellipse(0, 0, 2.1, 2.9, 0, 0, 7); g.fillStyle = m; g.fill(); g.strokeStyle = K; g.lineWidth = .85; g.stroke(); g.restore(); pon('M-2 -3.3Q0 -4.9 3 -3.3', null, h, 1.05); g.restore();
  }
  const TALLA = {}, talla = (t, ids) => { for (const i of ids.split(' ')) TALLA[i] = t; };
  talla(.8, 'yoda gunter caballerito jardinero pikachu gatobotas mapache stitch');
  talla(.87, 'mono tinta vcaliz gon killua stan kyle cartman kenny butters dipper mabel morty isaac gumball metaknight spyro perry toph agallas tomjerry skibidi duo doraemon tails voltio');
  talla(.92, 'centella caos vsupersonic aang edward psiquico harry minero vherobrine subaru prodigio vdekuoscuro huesos vmegax rocket ratchet saltarin vodyssey');
  talla(.9, 'espina velocista mancha miku madeline frieren fern eleven jinx jett kiriko nobara maki power sailormoon chicle rimuru vgwen vfionna raven makima nezuko');
  talla(.95, 'escopetera rockera angel medusa atlas_3 atlas_7 mikasa yor bruja tormenta harley widow lara yorha marceline korra bayonetta chell rogue');
  talla(.98, 'escudera cazadora wonder chunli vi atlas_0 atlas_5');
  talla(.98, 'aracnido embaucador cientifico cibernetico tahur proyector gambito joker orfeo sasuke itachi megumi zenitsu levi giorno loki jokerdc zagreus daredevil spy wick neo ghostface duende nightcrawler antman hisoka pain sekiro yasuo v2099 tron jay kai zane vbatmanrie vdiocielo surfer mago hechicero vstrange enten arrendajo');
  talla(.95, 'knuckles');
  talla(1.05, 'infinito sefirot alucard papyrus gandalf jack vjackviejo skellington acechador freezer lucario mewtwo beerus');
  talla(1.02, 'recluta sombra forjadora boxeador explorador shinobi capitan elastico respiro anima josuke gyro tusk medico ingeniero peacemaker mercenario visor glacial cadena shangchi genji mrbeast bakugo kakashi zoro sanji ace yuta toji rengoku inosuke todoroki ichigo jinwoo genos trunks pantera moonknight flash magneto ghostrider hanzo geralt dante cloud raiden ezio leon zuko mando saitama madara octopus vision vreverse vbaryon vmadara6 vcapidigno spyro_ snake zero profesorx homer luigi vviejologan maul vanakin zenyatta junkrat vsimbionte vt1000 ultron');
  talla(1.07, 'guerrero vegeta titan armadura piccolo gohan cell karateka garras vegetto vgokuui vblack vultraego akaza meruem dio estrella tirano segador doom vdoomdios lich reyhielo anubis wukong atlas_4 atlas_6 joseph aquaman homelander cazador motosierra vkratosgr verdugo');
  talla(1.17, 'tronador vreythor paragon vinjustice omniman espartano atlas_1 atlas_2 zeus ganondorf guts akuma cole triplet demonio lobo buu cyborg terminator jefemaestro vdarkages spawn vheroe vcarnage vvasto shrek po freddy vspringtrap hermano sentry vstevenrosa');
  talla(1.28, 'paladin allmight escanor venom dk bowser winston vmark1 aku heavy darkseid');
  talla(1.38, 'verde broly thanos vfixit vmaestro charizard');
  talla(1.5, 'optimus eva01'); talla(1.42, 'kong'); talla(1.6, 'mothra'); talla(1.72, 'ghidorah'); talla(2.2, 'vmechaghi mechakaiju');   // al lado de Godzilla (gzVis en 84-godzilla.js), que es más grande que Kong
  // cada tanda se dibujó a una escala: las nuevas salían más grandes que las de siempre
  const NUEVOS = new Set(), ELENCO = new Set(), esc = c => { const t = TALLA[c.skin] || TALLA[c.id], b = NUEVOS.has(c.id) ? .86 : ELENCO.has(c.id) ? 1.06 : 1; return t ? t * b * 16 / c.r : b; };
  return { K, mix, tonos, puno, TALLA, talla, NUEVOS, ELENCO, esc };
})();
