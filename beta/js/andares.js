'use strict';
// =============================================================== cómo se mueve cada personaje (beta)
// Nadie se estira ni se hincha al andar (el usuario lo pidió el 24-12-2026): el cuerpo solo se desplaza y gira un poco, NUNCA cambia de forma.
// Cada personaje tiene su estilo (ST). Los pasos van con la DISTANCIA recorrida, no con el reloj: los pies no patinan y al parar se quedan quietos.
//   de(c)          estilo del personaje          mano(o, t)   vaivén de los brazos, -1..1 (0 parado, flotando o rodando); pie(o, t, s) el de cada pie
//   pon(c,x,y,a,o) coloca el cuerpo (con su save; quien lo llama hace el restore)     sombra(o)  cuánto baja y encoge la sombra de quien no pisa el suelo
//   pies(o,t,a)    dónde va cada pie              atras(o)     brazos hacia atrás al correr (0-1)       viento(o, t)  reloj de la capa, sin saltos
// Personaje nuevo → apuntarlo en su lista; si no está, anda normal.
const Andares = (() => {
  const { sin, cos, PI, min, max, abs, hypot, atan2, floor, exp } = Math, T = PI * 2;
  // z: unidades que recorre en dos pasos · gi: giro del cuerpo · la: balanceo a los lados · hop: altura del bote · br: vaivén de los brazos
  // pie: tamaño de la zancada (0 = no pisa) · alt: 1 siempre en el aire, 2 solo al moverse · juntos: las dos manos a la vez · atras: brazos hacia atrás
  // seco: movimientos de máquina · tira: empujón de cada zancada hacia delante · polvo: tamaño del polvo de la pisada
  const ST = {
    paso: { z: 108, gi: .045, la: .9, br: 1, pie: 1, polvo: 1 },
    sereno: { z: 150, gi: .022, la: .4, br: .55, pie: .9, polvo: .8 },
    pesado: { z: 158, gi: .07, la: 2.6, br: 1.15, pie: 1.1, polvo: 1.9 },
    nudillos: { z: 150, gi: .1, la: 2.2, br: 2.1, pie: .9, polvo: 1.7 },
    robot: { z: 128, gi: .04, la: 1.3, br: 1.1, pie: 1, polvo: 1.3, seco: 1 },
    ninja: { z: 98, gi: .025, la: .3, br: .35, pie: 1.15, polvo: .8, atras: 1 },
    rayo: { z: 96, gi: .018, la: .2, br: .25, pie: 1.2, polvo: 1.1, atras: 1, borron: 1 },
    pato: { z: 84, gi: .17, la: 1.5, br: .5, pie: .7, polvo: .7 },
    papel: { z: 78, gi: .17, la: .5, hop: 6, br: .25, pie: .35, polvo: .6 },
    bote: { z: 150, hop: 15, br: .8, juntos: 1, pie: .5, polvo: 1.2 },
    saltito: { z: 92, gi: .055, la: .5, hop: 4.5, br: 1.1, pie: .9, polvo: .7 },
    brinco: { z: 150, gi: .09, la: 1.4, hop: 8, br: 1.3, pie: 1, polvo: .8 },
    galope: { z: 130, hop: 5, br: 1.7, juntos: 1, tira: 2.6, pie: 1, polvo: 1 },
    trote: { z: 122, gi: .02, hop: 5, br: .5, tira: 1.8, pie: .9, polvo: 1.2 },
    patina: { z: 250, gi: .2, la: 6, br: .9, pie: 1.1, polvo: 0 },
    zancos: { z: 140, gi: .06, la: 2.4, br: .3, pie: 0, polvo: 1.2, alt: 1, bajo: .7 },
    rueda: { z: 40, br: 0, pie: 0, polvo: .5, tiembla: .3 },
    flota: { z: 120, br: 0, pie: 0, polvo: 0, alt: 1 },
    vuela: { z: 108, gi: .03, la: .5, br: .6, pie: 1, polvo: 1, alt: 2 },
  };
  const QUIEN = {}, pon_ = (s, ids) => { for (const i of ids.split(' ')) QUIEN[i] = ST[s]; };
  for (const k in ST) ST[k].n = k;
  pon_('sereno', 'tirano vanakin dio anima infinito embaucador sonrisa madara itachi giorno makima spy gandalf frieren doom pain sefirot jack vjackviejo raiden atlas_2 anubis zeus orfeo atlas_6 geralt wick yor mando skellington enten jinwoo alucard');
  pon_('pesado', 'kaiju golem verde vmaestro vfixit thanos broly hermano espartano vkratosgr tronador vreythor venom vcarnage bowser shrek heavy darkseid guts escanor allmight ganondorf vvasto vdarkages verdugo jefemaestro paladin wshb demonio atlas_1 cole vheroe eva01 akuma lfg4 spawn vstevenrosa');
  pon_('nudillos', 'kong dk winston');
  pon_('robot', 'coloso mechakaiju mzmv mecamaru taladro pilota optimus terminator vt1000 cyborg freddy vspringtrap minero vherobrine voltio vmegax wswm');
  pon_('ninja', 'shinobi sasuke kakashi genji glacial kai jay zane sekiro ezio mqnin zero kiriko toji zenitsu vdekuoscuro');
  pon_('rayo', 'centella caos flash vreverse velocista blaster killua proyector');
  pon_('pato', 'gunter homer po doraemon patricio jardinero chef isaac agallas toph');
  pon_('papel', 'stan kyle cartman kenny butters');
  pon_('bote', 'conejo triplet rkpepino duo');
  pon_('saltito', 'esponja gloton saltarin vodyssey luigi tinta vcaliz mabel dipper morty gumball chicle ratchet gema mancha perrito yoda huesos papyrus madeline gon');
  pon_('brinco', 'harley jinx jokerdc hisoka joker miku sailormoon mono mqbum mqsni vfionna aventurero aang wukong power balatro sanji');
  pon_('galope', 'lobo acechador inosuke spyro pikachu stitch perry remolino mapache nightcrawler gatobotas atlas_5 tomjerry topo');
  pon_('trote', 'aura tusk gyro');
  pon_('patina', 'ritmo');
  pon_('zancos', 'octopus');
  pon_('rueda', 'rayo bola walle profesorx come');
  pon_('flota', 'bill gengar deepseek siri alexa claude chatgpt grok gemini copilot perplexity metaai mothra ghidorah vmechaghi nyan raven zenyatta surfer duende eva lich segador mewtwo vision freezer reyhielo marceline aku vmadara6 vdiocielo skibidi vdoomdios');
  pon_('vuela', 'paragon vinjustice omniman titan vmark1 homelander angel armadura forjadora guerrero vegeta vgokuui vblack vultraego vegetto gohan trunks cell buu piccolo hechicero vstrange tormenta magneto bruja sentry ultron charizard metaknight furia vsupersonic tails fern mqsup beerus meruem atlas_7 mago');
  const GRANDE = o => o.orga || o.titan || o.pl && (o.pl.megaMech > 0 || o.pl.nvRage > 0);
  const de = (c, o) => (o && GRANDE(o) ? ST.pesado : null) || (c.skin && QUIEN[c.skin]) || QUIEN[c.id] || (c.de && QUIEN[c.de]) || ST.paso;
  const E = new WeakMap(), calma = matchMedia('(prefers-reduced-motion: reduce)');
  const ocupado = q => !!(q.jump || q.flight || q.burrow || q.submerged || q.dash || q.rush);
  // estado de quien se mueve de verdad (jugadores y aliados): marcha g 0-1, fase f, rumbo m, altura h, brazos ocupados k
  function est(q, c, o) {
    let e = E.get(q); const t = game ? game.t : 0; if (!e) E.set(q, e = { x: q.x, y: q.y, t, vx: 0, vy: 0, g: 0, f: 0, n: 0, m: 0, h: 0, k: 0, w: t * 3.4 });
    const S = e.S = de(c || q.c, o), dt = t - e.t;
    if (dt < -.001) { e.t = t; e.x = q.x; e.y = q.y; return e; }
    if (dt > .0005) {
      const dx = q.x - e.x, dy = q.y - e.y, lejos = hypot(dx, dy) > 120 || dt > .25, a = 1 - exp(-dt * 16), v = lejos ? 0 : hypot(dx, dy);
      e.vx += ((lejos ? 0 : dx / dt) - e.vx) * a; e.vy += ((lejos ? 0 : dy / dt) - e.vy) * a; e.x = q.x; e.y = q.y; e.t = t;
      const V = hypot(e.vx, e.vy), oc = ocupado(q), g = oc ? 0 : min(1, max(0, V - 14) / 70), z = S.z * max(.8, min(1.5, tam(q.c || c))), d = min(.1, dt); e.g += (g - e.g) * (1 - exp(-d * 18)); if (e.g < .004) e.g = 0;
      if (V > 20) { const m = atan2(e.vy, e.vx); e.m += atan2(sin(m - e.m), cos(m - e.m)) * (1 - exp(-d * 14)); }
      const at = q.fireCd > 0 && q.recoil > .05 || q.anim || q.breath || game.t - (q.vaT ?? -9) < .3 ? 1 : 0; e.k += (at - e.k) * (1 - exp(-d * (at ? 26 : 7)));
      e.h += ((S.alt === 1 ? 1 : S.alt === 2 ? e.g : 0) - e.h) * (1 - exp(-d * 7)); e.w += d * (3.4 + e.g * 4.6);
      if (!oc) e.f += min(v / z * T, d * 21); const n = floor(e.f / PI + (S.hop ? 0 : .5));
      if (n !== e.n) { e.n = n; if (S.polvo && V > 60 && !(S.alt === 2 && e.h > .35)) Pulido.pisa(q, atan2(e.vy, e.vx), n % 2 ? 1 : -1, S, V); }
    }
    return e;
  }
  const tam = c => (c.r || 16) / 16 * (typeof Estilo !== 'undefined' ? Estilo.esc(c) : 1);
  const suelto = { g: 0, f: 0, m: 0, h: 0, k: 0, w: 0, S: ST.paso };   // habitantes de la base y dibujos sueltos: van con el reloj
  function dame(o, t) {
    const q = o.pl && o.pl.c ? o.pl : (o.al || o.quien) && (o.al || o.quien).c ? o.al || o.quien : null; if (q) return E.get(q) || est(q, q.c, o);
    const S = o.and || ST.paso, s = suelto; s.S = S; s.g = o.moving ? 1 : 0; s.f = t * T * 1.9 * 108 / S.z; s.m = 0; s.h = S.alt === 1 ? 1 : S.alt === 2 ? s.g : 0; s.k = 0; s.w = t * (3.4 + s.g * 4.6); return s;
  }
  const onda = (S, f) => S.seco ? max(-1, min(1, sin(f) * 2.4)) : sin(f);
  const mano = (o, t) => { const e = dame(o, t), S = e.S; return S.br ? onda(S, e.f) * e.g * S.br * (1 - .75 * e.k) * (S.alt === 2 ? 1 - e.h : 1) : 0; };
  // manos: s = lado (1/-1). Quien galopa lleva las dos a la vez
  const lado = (o, t, s) => { const e = dame(o, t); return mano(o, t) * (e.S.juntos ? 1 : s); };
  const pie = (o, t, s) => { const e = dame(o, t), S = e.S; return onda(S, e.f) * e.g * S.pie * (1 - e.h) * (S.juntos ? 1 : s); };
  const atras = (o, t) => { const e = dame(o, t || 0); return e.S.atras ? e.g * (1 - e.k) : 0; };
  // cuánto anda (0-1) y con qué pie: para las piernas. r = [avance, lado] del rumbo respecto a donde mira; vuelo = piernas estiradas detrás
  function pies(o, t, a) { const e = dame(o, t), S = e.S, d = e === suelto ? 0 : e.m - a, P = PIES; P.g = e.g * S.pie * (1 - e.h); P.s = onda(S, e.f); P.c = cos(e.f); P.ad = cos(d); P.la = -sin(d); P.vuelo = S.alt === 2 ? e.h : 0; P.borron = S.borron ? e.g : 0; P.juntos = S.juntos; P.f = e.f; return P; }
  const PIES = {};
  // ------------------------------------------------------------------ piernas a la vista (26-12-2026)
  // Vistas desde arriba: la pierna que adelanta asoma por delante y la que empuja, por detrás; el pie que pisa se queda quieto en el suelo y el otro
  // pasa por el aire. PANT: color de la tela y del calzado de cada uno (si falta, sale oscurecido del color de su ropa). SIN: los que ya tienen las suyas
  // (cuadrúpedos, monstruos y máquinas) o no tienen piernas. pantalon(tela, calzado, ids)
  const PANT = {}, pantalon = (a, b, ids) => { for (const i of ids.split(' ')) PANT[i] = [a, b]; };
  pantalon('#a98d5c', '#4a3524', 'recluta lara'); pantalon('#3b4a63', '#2a1d18', 'escopetera rockera gambito wolverine josuke rogue mrbeast po'); pantalon('#232838', '#15161f', 'sombra vbatmanrie skbbeyond venom vsimbionte widow yor daredevil snake moonknight yuta maki toji agallas');
  pantalon('#20263f', '#7a2b22', 'boxeador'); pantalon('#1c2140', '#14151f', 'infinito hermano megumi nobara anima subaru impostor0 tahur embaucador0 kyle0'); pantalon('#1d8a63', '#d23a3a', 'prodigio'); pantalon('#e8772a', '#22356e', 'guerrero gohan0 vgokuui0'); pantalon('#e06a24', '#1f3f8f', 'vgokuui guerrero');
  pantalon('#f0f2f6', '#20294d', 'vegeta0 homelander0'); pantalon('#2a3f8c', '#f3f4f8', 'vegeta vultraego trunks vegetto'); pantalon('#5b3a7d', '#7c4a2c', 'piccolo gohan'); pantalon('#f3f0e6', '#d9b13c', 'buu'); pantalon('#1d1c26', '#d94a4a', 'vblack goku0');
  pantalon('#2e5cc4', '#6b3f22', 'saltarin luigi gum0'); pantalon('#f3f1ea', '#b3272d', 'vodyssey'); pantalon('#2f5fae', '#d8bf8f', 'elastico'); pantalon('#ef7b22', '#1d2b52', 'shinobi vbaryon'); pantalon('#3a3f6b', '#22243a', 'sasuke kakashi itachi pain'); pantalon('#d9cba6', '#5a3b22', 'explorador lkbotw lktotk vader0');
  pantalon('#d9b13c', '#8f2019', 'armadura shangchi0'); pantalon('#8f2323', '#d9b13c', 'vmark1 wswm0'); pantalon('#2b3f97', '#c42a35', 'aracnido'); pantalon('#15151d', '#c42a35', 'mrmiles v2099'); pantalon('#1a1b28', '#43d6d0', 'vgwen'); pantalon('#1f48b5', '#c42a35', 'paragon vcapidigno estrella omniman0'); pantalon('#f1f2f6', '#c42a35', 'omniman'); pantalon('#26293a', '#c0c6d2', 'vinjustice');
  pantalon('#1e4a9b', '#f3c43a', 'visor'); pantalon('#f0c42c', '#2a4597', 'garras titan'); pantalon('#6b5236', '#33251a', 'vviejologan cazaespectros dante indiana ezio0'); pantalon('#5b3f8e', '#8dc06a', 'verde vfixit'); pantalon('#7a5b3a', '#6fa55a', 'vmaestro'); pantalon('#4b3a26', '#c9b38a', 'espartano vkratosgr'); pantalon('#b8302f', '#e8c9a0', 'karateka0 broly0');
  pantalon('#f4f0e4', '#e3b58f', 'karateka akuma0'); pantalon('#2b2a35', '#e3b58f', 'akuma'); pantalon('#d8d3c4', '#d8ae3c', 'broly'); pantalon('#c43a2e', '#22222c', 'mercenario'); pantalon('#e08a1d', '#f4efe2', 'velocista'); pantalon('#1c1d27', '#c9342f', 'motosierra0 power'); pantalon('#1d1e2a', '#f2f2f2', 'motosierra vheroe'); pantalon('#d39a1e', '#20202a', 'cadena');
  pantalon('#1f3f7a', '#141c30', 'glacial jay'); pantalon('#f1f4f7', '#9fb4c8', 'zane'); pantalon('#c1332c', '#241a1c', 'kai'); pantalon('#24262f', '#15161c', 'cole'); pantalon('#27a4d8', '#2b2b38', 'escarcha'); pantalon('#1f3f78', '#5a3a26', 'hechicero vstrange'); pantalon('#3c4a5e', '#c5ccd8', 'tronador vreythor'); pantalon('#c9cfda', '#8a94a8', 'paladin escudera genos raiden');
  pantalon('#3a4166', '#e8e6dc', 'psiquico'); pantalon('#8a94a6', '#23252f', 'embaucador joseph'); pantalon('#2b2f3a', '#d7dc40', 'cibernetico'); pantalon('#8a5b33', '#1f2026', 'cientifico'); pantalon('#2f6fd0', '#f1f1ea', 'morty'); pantalon('#2a7de0', '#1a4db0', 'voltio vmegax'); pantalon('#24325f', '#f0f0ee', 'giro'); pantalon('#f0913a', '#d9512c', 'cazadora'); pantalon('#20212e', '#f0ead8', 'respiro capitan0');
  pantalon('#e9e4d6', '#4a3323', 'capitan levi mikasa'); pantalon('#4d6636', '#2c3a22', 'verdugo vdarkages jefemaestro'); pantalon('#20222c', '#f4a6c0', 'huesos'); pantalon('#3c44aa', '#5a5d6a', 'minero vherobrine'); pantalon('#2f5da8', '#23242c', 'aventurero vfionna'); pantalon('#3f5f9f', '#e7a98a', 'gema'); pantalon('#d98aa8', '#e7a98a', 'vstevenrosa'); pantalon('#1c1d26', '#eceff4', 'omni blaster');
  pantalon('#7a2430', '#d7dbe2', 'impostor'); pantalon('#e8dfcf', '#7a4a2c', 'medico angel'); pantalon('#7b5a34', '#3a2a1c', 'ingeniero0 junkrat'); pantalon('#3f5f9f', '#4a3324', 'ingeniero'); pantalon('#1b7a45', '#c7f044', 'ritmo'); pantalon('#e6b23a', '#ecedf2', 'peacemaker'); pantalon('#101722', '#38d6f0', 'tron'); pantalon('#241f36', '#c9a43a', 'josuke0 jinwoo'); pantalon('#1c1c25', '#d63a33', 'shangchi'); pantalon('#2b3a2c', '#e5732a', 'bakugo');
  pantalon('#24283c', '#f0b63a', 'miku0 zagreus'); pantalon('#1b1e28', '#3cc9bf', 'miku'); pantalon('#1a1a24', '#7c1d24', 'joker'); pantalon('#5b3f8a', '#2a2436', 'jokerdc'); pantalon('#d8dde4', '#7ee06a', 'genji'); pantalon('#e59a2c', '#8a5a2c', 'aang'); pantalon('#1f3140', '#cfd6dc', 'enten'); pantalon('#e8c33a', '#1f1f28', 'dio vdiocielo giorno0'); pantalon('#1f7a4a', '#7a4a2a', 'zoro'); pantalon('#1c1d27', '#5a3a24', 'ace0 sanji jack vjackviejo wick neo spy hisoka0');
  pantalon('#22242f', '#6b4527', 'ace'); pantalon('#3a2323', '#f0e8d8', 'rengoku'); pantalon('#e58fae', '#caa27a', 'nezuko'); pantalon('#f0b52e', '#e9e4d6', 'zenitsu'); pantalon('#2d4a86', '#b8c0cc', 'todoroki'); pantalon('#17171f', '#d8c79c', 'ichigo vvasto'); pantalon('#f1cf3a', '#c9302c', 'saitama'); pantalon('#1c1c28', '#c0c4d0', 'pantera'); pantalon('#23512f', '#c9a43a', 'loki nvlokit'); pantalon('#e26a2a', '#33241c', 'rocket'); pantalon('#1a1a22', '#6a6d78', 'ghostrider spawn');
  pantalon('#2a4aa0', '#b32a30', 'wonder'); pantalon('#2f7a3a', '#c9a43a', 'aquaman'); pantalon('#2b4a6a', '#d9cba6', 'hanzo'); pantalon('#7a2a55', '#2a2030', 'vi'); pantalon('#3a5a9a', '#23243a', 'lucario'); pantalon('#d23a30', '#2f9a4a', 'knuckles'); pantalon('#23273f', '#5a4a3a', 'cloud'); pantalon('#e9e6f2', '#2a4aa0', 'chunli'); pantalon('#1c1c26', '#2a1f22', 'yorha bayonetta makima alucard'); pantalon('#2f3f6a', '#dfe6f0', 'jett'); pantalon('#3a3f4a', '#22242c', 'leon');
  pantalon('#f0f2f4', '#6fd043', 'buzz'); pantalon('#7a2a26', '#3a2320', 'zuko'); pantalon('#2a5a8a', '#6a4a34', 'korra'); pantalon('#2a2c38', '#1a1a22', 'harry ghostface'); pantalon('#3a66b0', '#e9e6e0', 'eleven mabel dipper0'); pantalon('#5a6a7a', '#2a2a34', 'dipper'); pantalon('#1f2130', '#7a2a2a', 'edward'); pantalon('#20223a', '#c9b9a0', 'akaza'); pantalon('#1c1e2c', '#8ac6e8', 'rimuru'); pantalon('#e8842c', '#2a2c36', 'chell'); pantalon('#3a4a72', '#7a5a3c', 'yasuo'); pantalon('#1c1a20', '#8a1f22', 'maul');
  pantalon('#2a2c38', '#b8302f', 'antman nightcrawler'); pantalon('#2a2a44', '#6a4a8a', 'mago fern'); pantalon('#1f2a24', '#4ade80', 'forjadora'); pantalon('#e9ecf4', '#d9b13c', 'freezer0 cell0 tormenta'); pantalon('#7a2a6a', '#3a2350', 'magneto bruja'); pantalon('#f2c43a', '#2a4597', 'sentry'); pantalon('#1e3a8a', '#d6b13c', 'homelander beerus'); pantalon('#e0912c', '#d0302c', 'tails'); pantalon('#f2c43a', '#c9302c', 'vsupersonic flash'); pantalon('#e2b82c', '#20202a', 'vreverse'); pantalon('#2a62d0', '#d0302c', 'centella'); pantalon('#1c1c26', '#e9e6e0', 'caos0 proyector mickey'); pantalon('#1c1c26', '#d0302c', 'caos');
  pantalon('#4a5a8a', '#6a4aa0', 'killua'); pantalon('#e9dcc0', '#7a3a2a', 'demonio0'); pantalon('#6a2430', '#2a1418', 'demonio'); pantalon('#3a2a6a', '#d9b13c', 'thanos'); pantalon('#7d7690', '#5a5468', 'golem'); pantalon('#d8c49a', '#7a5a34', 'atlas_0 atlas_1 atlas_2 atlas_3 atlas_4 atlas_6 atlas_7 medusa'); pantalon('#2a3f9a', '#f2c43a', 'allmight'); pantalon('#8a5b33', '#5a3c22', 'shrek'); pantalon('#3a4a8a', '#c9b38a', 'darkseid'); pantalon('#2a2a34', '#8a8f9c', 'guts'); pantalon('#e8dcc0', '#7a2a2a', 'escanor'); pantalon('#4a3a2a', '#c9a43a', 'ganondorf');
  pantalon('#6a4a3a', '#2a2420', 'heavy'); pantalon('#7a2ab0', '#8ad04a', 'eva01'); pantalon('#8a1f26', '#3a0d12', 'vcarnage'); pantalon('#8a5a34', '#6a4226', 'mono mqbum mqsni kong dk winston'); pantalon('#2a2436', '#1c1826', 'mqnin'); pantalon('#d0302c', '#22222c', 'balatro harley'); pantalon('#c9302c', '#d9b13c', 'wukong'); pantalon('#7a2a5a', '#2a2230', 'jinx'); pantalon('#e6d9b0', '#6a3a7a', 'hisoka'); pantalon('#2a4ab0', '#d0302c', 'sailormoon'); pantalon('#1c1c26', '#7a5a34', 'tinta vcaliz'); pantalon('#c9303a', '#e58fae', 'madeline0 chicle'); pantalon('#3f5fa8', '#d2694a', 'madeline');
  pantalon('#2f7a3a', '#6a4a2a', 'gon toph'); pantalon('#d89a2c', '#6a4a34', 'ratchet'); pantalon('#e9ecf4', '#e6732a', 'papyrus'); pantalon('#4a7ab0', '#2a4a7a', 'gumball'); pantalon('#8a6a4a', '#7fa85a', 'yoda'); pantalon('#c9b48a', '#5a3a26', 'jardinero'); pantalon('#e9e6e0', '#2a2a34', 'chef'); pantalon('#f0b898', '#e0a080', 'isaac'); pantalon('#2a7de0', '#f4f4f4', 'doraemon'); pantalon('#7fc24a', '#e58f9a', 'patricio'); pantalon('#3a66b0', '#5a5a66', 'homer'); pantalon('#e6d23a', '#1c1c24', 'esponja'); pantalon('#8a5a3a', '#6a4a2a', 'inosuke');
  pantalon('#e9e2d0', '#5a3a26', 'ezio kiriko'); pantalon('#c0392b', '#2a2a34', 'zero'); pantalon('#7a4a2a', '#3a2a20', 'sekiro'); pantalon('#1f5a4a', '#14302a', 'vdekuoscuro'); pantalon('#b8c0cc', '#7a8494', 'cyborg terminator0 vt1000'); pantalon('#22242c', '#15161c', 'terminator'); pantalon('#8a5a2a', '#5a3a1c', 'freddy'); pantalon('#7a8a3a', '#4a5424', 'vspringtrap'); pantalon('#1c1c24', '#12121a', 'tirano sonrisa skellington'); pantalon('#4a3a2c', '#2a2018', 'vanakin geralt'); pantalon('#7a8a94', '#4a4238', 'mando'); pantalon('#d9d2c0', '#6a5a44', 'gandalf frieren');
  pantalon('#1f5a3a', '#d9b13c', 'doom'); pantalon('#1e8a7a', '#3a2a4a', 'madara0'); pantalon('#2a2c4a', '#1a1a24', 'madara'); pantalon('#e58fc0', '#d9b13c', 'giorno'); pantalon('#1c1c26', '#2a2a34', 'sefirot'); pantalon('#7a4ac0', '#e9e6f0', 'aura0 tusk0'); pantalon('#1448d4', '#23160f', 'aura'); pantalon('#d8eafb', '#f883b9', 'tusk'); pantalon('#43245e', '#77ed6b', 'gyro'); pantalon('#5a4a3a', '#1c1c24', 'stan'); pantalon('#3f6a3a', '#1c1c24', 'kyle'); pantalon('#7a5230', '#1c1c24', 'cartman'); pantalon('#d9732a', '#1c1c24', 'kenny'); pantalon('#2f7a4a', '#1c1c24', 'butters');
  pantalon('#4fb6e8', '#ff832d', 'mancha'); pantalon('#1c1c28', '#0e0e16', 'caballerito'); pantalon('#b3303f', '#1c1c28', 'espina'); pantalon('#7a6a4a', '#4a3f2c', 'cazador');
  const SIN = new Set('kaiju mechakaiju mzmv mz74 acechador lobo topo furia charizard bowser gloton gunter atlas_5 spyro pikachu stitch perry gatobotas tomjerry conejo remolino mapache perrito arrendajo duo coloso mecamaru taladro pilota optimus metaknight vstevengigante triplet octopus lfg4 wshb venom0'.split(' '));
  const marcha3 = f => { const s = sin(f) * .97; return Math.asin(s) * .7237; };   // el pie que pisa retrocede a velocidad constante: no patina
  const panta = c => SIN.has(c.skin) || SIN.has(c.id) && !PANT[c.skin] ? null : PANT[c.skin] || PANT[c.id] || PANT[c.de] || [Pulido.mix(c.body || c.color || '#445', '#14122a', .4), '#1c1a24'];   // [pantalón, calzado], o null si no lleva
  function piernas(c, o, t, a) {
    const id = c.skin && PANT[c.skin] ? c.skin : c.id; if (SIN.has(c.skin) || SIN.has(c.id) && !PANT[c.skin] || o.orga || o.titan || o.big && !o.pl) return;
    const e = dame(o, t), S = e.S; if (!S.pie) return; const p = pies(o, t, a), g = p.g, u = p.vuelo * max(0, p.ad); if (g < .05 && u < .05) return;
    const col = PANT[id] || PANT[c.de] || [Pulido.mix(c.body || c.color || '#445', '#14122a', .4), '#1c1a24'], x = ctx, q = x.globalAlpha, chico = S.n === 'papel' || S.n === 'pato' ? .8 : 1, an = S.n === 'pesado' || S.n === 'robot' || S.n === 'nudillos' ? 1.36 : S.n === 'papel' ? 1.15 : 1, d = atan2(p.la, abs(p.ad)) * .8;
    const una = (k, f, al) => {
      const w = S.seco ? p.s * (p.juntos ? 1 : k) : p.juntos ? marcha3(f) : marcha3(f) * k, aire = max(0, cos(f) * (p.juntos ? 1 : k)) * g, L = 22.5 * chico, X = 6.4 * k + p.la * w * L * .8 * g, Y = -2 + p.ad * w * L * g - u * (19 + 1.6 * sin(t * 9 + k)), gr = 1 + aire * .1;
      x.globalAlpha = q * al; x.lineCap = 'round'; x.beginPath(); x.moveTo(5.8 * k, -2); x.lineTo(X, Y); x.strokeStyle = '#17121d'; x.lineWidth = (7.1 * an + 2.5) * gr; x.stroke(); x.strokeStyle = col[0]; x.lineWidth = 7.1 * an * gr; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1.7; x.beginPath(); x.moveTo(5.8 * k - 1.6, -2); x.lineTo(X - 1.6, Y); x.stroke();
      x.save(); x.translate(X, Y); x.rotate(-d + .1 * -k); x.scale(gr * .94 * an, gr * .88 * an ** .4); x.beginPath(); x.moveTo(-3.6, -4.4); x.bezierCurveTo(-4.4, 1, -4.5, 7.6, 0, 7.8); x.bezierCurveTo(4.5, 7.6, 4.4, 1, 3.6, -4.4); x.bezierCurveTo(2, -6, -2, -6, -3.6, -4.4); x.closePath(); x.fillStyle = col[1]; x.fill(); x.strokeStyle = '#17121d'; x.lineWidth = 1.5; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-2.5, 3.6); x.quadraticCurveTo(-1.8, 6, .6, 6.2); x.stroke(); x.restore();
    };
    x.save(); if (p.borron > .5) for (const h of [.9, .45]) for (const k of [-1, 1]) una(k, p.f - h, h > .6 ? .2 : .4);
    for (const k of [-1, 1]) una(k, p.f, 1); x.restore(); x.globalAlpha = q;
  }
  // giro de hombros y brazos al contrario que las piernas; la cabeza no se mueve
  const hombros = (o, t) => { const e = dame(o, t), S = e.S; return S.pie && !S.juntos ? -onda(S, e.f) * e.g * .15 * S.br ** .5 * (1 - e.h) * (1 - .85 * e.k) : 0; };
  const viento = (o, t) => dame(o, t).w, marcha = q => { const e = E.get(q); return e ? e.g : q.moving && !ocupado(q) ? 1 : 0; };
  const respira = (q, t) => 1 + .018 * sin(t * 2.6) * (1 - marcha(q));   // parado, respira; andando, tamaño fijo
  // lo que baja la sombra (unidades) y lo que encoge: quien flota está más lejos del suelo
  function sombra(o, c, t) { o.and = de(c, o); const e = dame(o, t), S = e.S, k = tam(c), b = bote(e, S) * k; SOM.d = e.h * (S.bajo || 1) * 11 * k + b * .15; SOM.k = 1 - .26 * e.h - min(.25, b * .012); return SOM; }
  const SOM = {}, bote = (e, S) => S.hop ? S.hop * abs(sin(e.f)) * e.g * (1 - .8 * e.k) : 0;
  function pon(c, x, y, a, o) {
    const t = o.t || 0, q = o.pl && o.pl.c ? o.pl : (o.al || o.quien) && (o.al || o.quien).c ? o.al || o.quien : null; o.and = de(c, o); if (!q && !o.moving && !o.vivo) return false;
    const e = q ? est(q, c, o) : dame(o, t), S = e.S, k = tam(c) * (o.big || !o.scale ? 1 : o.scale); let dx = 0, dy = 0, r = 0;
    if (!calma.matches) {
      const s = onda(S, e.f) * e.g * (1 - .6 * e.k), m = q ? e.m : a, l = (S.la || 0) * s * k, u = (S.tira || 0) * sin(e.f * 2) * e.g * k; dx = -sin(m) * l + cos(m) * u; dy = cos(m) * l + sin(m) * u - (o.quieto ? 0 : bote(e, S) * k);
      r = (S.gi || 0) * s * (Estilo.NUEVOS.has(c.id) ? .5 : 1) * (S.alt === 2 ? 1 - e.h * .6 : 1);
      if (e.h > .02) dy += sin(t * 2.3 + (q ? (q.idx || 0) * 1.7 : 0)) * 1.8 * e.h * (1 - .7 * e.k) * k;
      if (S.tiembla) dy += sin(t * 46) * S.tiembla * e.g;
      if (q) { if ((q.hurtFlash || 0) > (e.hu || 0) + .05) e.ht = t; e.hu = q.hurtFlash || 0; const u2 = t - (e.ht ?? -9); if (u2 >= 0 && u2 < .28) dx += sin(u2 * 48) * 3 * exp(-u2 * 11); }   // golpe recibido: sacudida, sin aplastarlo
    }
    ctx.save(); ctx.translate(x + dx, y + dy); if (r) ctx.rotate(r); ctx.translate(-x, -y); return true;
  }
  const pisaSuelo = q => { const e = E.get(q); return !e || e.S.pie > 0 && e.h < .35; };
  return { ST, QUIEN, panta, de, est, dame, mano, lado, pie, atras, pies, piernas, hombros, PANT, SIN, viento, marcha, respira, sombra, pon, pisaSuelo };
})();
