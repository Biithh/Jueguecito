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
  return { ST, QUIEN, de, est, dame, mano, lado, pie, atras, pies, viento, marcha, respira, sombra, pon, pisaSuelo };
})();
