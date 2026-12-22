'use strict';
// =============================================================== Cenit y Nadir (beta): personaje propio de Asedio
// Cenit es un guerrero con cara de reloj de sol: pelea con la luz y su sombra, Nadir, tiene vida propia. En la ulti cambian de sitio.
// La variante «Nadir» es la sombra: garras, robo de vida y un pozo que traga; en su ulti quien sale es Cenit.
// Barra: cada golpe adelanta una hora y a las doce suena la campanada. Aquí van los números; el dibujo, en cenit-vistas.js.
(() => {
  const { hurt, foes, strong, blink, pop, buff, after, fxOn } = NV, { gain, has, spend, aimAt, heal } = KT;
  const luzC = '#ffd27a', nocheC = '#ff5fa8';
  const espalda = Q => Q.ceA || 0;   // hacia dónde cae la sombra (da la vuelta como en un reloj)
  const zona = (...a) => Nuevas.zona(...a);

  // la campanada: al llenar las doce horas
  function campanada(oscura) {
    if (!has(12)) return; spend(12);
    const R = 150 * (P.ceR || 1); zona('doce', P.x, P.y, R, .95, { v: oscura ? 1 : 0 });
    for (const e of foes(P.x, P.y, R)) { hurt(e, 55, oscura ? { pull: { x: P.x, y: P.y, f: .3 }, slow: 1.2 } : { kb: 26 }); if (oscura) heal(2); }
    game.shake = Math.max(game.shake, 5); sfx('campana');
    if (P.ceLeg) {
      if (oscura) { P.abCd = Math.max(0, P.abCd - 1); P.secCd = Math.max(0, (P.secCd || 0) - 1); }
      else { const e = strong(P.x, P.y, 1, 520)[0]; if (e) mediodia(e.x, e.y, 72, 60, 1.5); }
    }
  }
  function mediodia(x, y, r, d, vida) { return zona('mediodia', x, y, r, vida, { mv: 1, v: d, dos: 0 }); }

  // zarpazo de la sombra: lo usan la variante y Cenit durante su ulti
  function zarpazo(d, alcance, roba) {
    const c = P.c, n = P.nvN = ((P.nvN || 0) + 1) % 3, fin = n === 0;
    P.fireCd = 1 / (c.fireRate * P.rateMult * (P.bRate > 0 ? 1.35 : 1)); P.recoil = 1; P.swing = -(P.swing || 1); stats.shots++;
    const R = alcance * (P.reachMult || 1) * (fin ? 1.2 : 1), hit = NV.cone(R, fin ? 2.5 : 1.9, d * (fin ? 1.7 : 1), { kb: fin ? 22 : 6, leech: roba });
    zona('zarpa', P.x, P.y, R, .27, { sigue: 1, v: fin ? 2 : P.swing > 0 ? 1 : 0 });
    if (hit.length && fxOn()) skImpact(hit[0].x, hit[0].y, fin ? 1 : .6, '255,95,168', fin ? 3 : 1);
    sfx('claw'); if (fin) sfx('sword'); return hit;
  }
  const agujas = NV.basic({ t: 'shot', o: { f: 'ceaguja', c: luzC, c2: '#fff7dc', sp: 980, r: 6, z: () => { gain(1); campanada(); } }, snd: 'magic' });

  // la sombra (o la luz, en la variante) que gira alrededor y toca a los enemigos
  function sombraViva(dt) {
    P.ceA = ((P.ceA || 0) + dt * .85) % TAU; P.ceTk = (P.ceTk || 0) - dt; if (P.ceTk > 0) return; P.ceTk = .6;
    if (P.nuK === 'noche' || P.nuK === 'dia') return;
    const L = 96, ux = Math.cos(espalda(P)), uy = Math.sin(espalda(P)), w = 17;
    for (const e of foes(P.x, P.y, L + 20)) {
      const ex = e.x - P.x, ey = e.y - P.y, u = ex * ux + ey * uy; if (u < 6 || u > L + e.r || Math.abs(ex * uy - ey * ux) > w + e.r) continue;
      damageEnemy(e, 6 * (P.ceW || 1) * P.wDmg); e.slow = Math.max(e.slow || 0, .7);
    }
  }

  KT.def({
    id: 'cenit', name: 'Cenit', role: 'dano', rare: 'legendario', color: '#ffc15e', body: '#e4674a', hp: 125, speed: 252, dmg: 12, rate: 3.3, range: 600, weapon: 'Aguja de las horas', sound: 'magic',
    desc: 'Un guerrero con cara de reloj de sol. La luz es él; su sombra, <b>Nadir</b>, es otra persona. Pasiva «Reloj de sol»: la sombra da vueltas a tu alrededor y frena y araña a quien pisa. Cada acierto adelanta una hora: a las doce suena la campanada, que empuja y hace 55 de daño alrededor. Lleva la variante «Nadir».',
    meter: { max: 12, c: '#ffc15e', name: 'Hora' },
    bar: () => { const n = Math.floor(P.ktM || 0), o = P.skin === 'nadir'; return [n / 12, o ? nocheC : '#ffc15e', (o ? 'Medianoche ' : 'Hora ') + n + '/12']; },
    atk() {
      if (P.fireCd > 0) return false;
      if (P.nuK !== 'noche') return agujas();
      if (game.t - P.nuT < .45) return false;
      zarpazo(30, 112, .05); return true;
    },
    ab: ['Mediodía', 8, 'Grabas un reloj de sol en el suelo donde apuntas. En cuanto su aguja da las doce cae una columna de luz (120 de daño, aturde 0,7 s) y el suelo sigue encendido 2,5 s (20 por segundo).', () => {
      const a = aimAt(420), z = mediodia(a.x, a.y, 115, 120, 3.2); z.dos = P.evoAb ? 1 : 0; sfx('magic');
    }],
    sec: ['Sombra larga', 7, 'Tu sombra se estira por el suelo hacia donde apuntas, atraviesa a todos (70 de daño) y los deja clavados 1,3 s.', () => {
      const L = NV.wallLen(P.x, P.y, P.angle, 460); zona('sombralarga', P.x, P.y, 34, 1.55, { a: P.angle, len: L }); sfx('whoosh');
      const a = P.angle, x = P.x, y = P.y; after(.16, () => { NV.lineHit(x, y, a, L, 34, 70, { stun: 1.3, slow: 2, kb: 0 }); sfx('claw'); game.shake = Math.max(game.shake, 5); });
    }],
    ult: ['Nadir', 'Se pone el sol y cambias de sitio con tu sombra 9 s: Nadir pelea con garras (30 de daño en abanico, te cura un poco) y corre más. Al amanecer la noche se cierra sobre sí misma: atrae a todos y estalla en luz (240 de daño).', () => {
      const s = P.evoUlt ? 12 : 9; Nuevas.estado('noche', s); buff(s, 0, 1, 0); P.hurtCd = Math.max(P.hurtCd || 0, .6);
      for (const e of foes(P.x, P.y, 210)) hurt(e, 60, { slow: 2, kb: 0 }); sfx('roar'); game.shake = Math.max(game.shake, 9);
    }],
    abEvo: ['Doce y una', 'Medio segundo después cae una segunda columna de 70 de daño.'],
    ultEvo: ['Eclipse', 'La noche dura 3 s más.'],
    perks: [['ceP', 'Agujas de cuarzo', 'Las agujas atraviesan a un enemigo más.', 2, () => { P.pierce = (P.pierce || 0) + 1; }], ['ceS', 'Sombra afilada', 'Tu sombra hace el doble de daño.', 2, () => { P.ceW = (P.ceW || 1) * 2; }], ['ceC', 'Campana mayor', 'La campanada llega un 20 % más lejos.', 2, () => { P.ceR = (P.ceR || 1) * 1.2; }]],
    leg: ['Reloj sin noche', 'Cada campanada hace caer también un pequeño Mediodía (60 de daño) sobre el enemigo más fuerte.', () => { P.ceLeg = true; }],
    anims: ['call', 'power', 'force'],
    tick: sombraViva,
    ground: (Q, cx, cy) => Cenit.suelo(Q, cx, cy),
    air: (Q, cx, cy) => Cenit.encima(Q, cx, cy),
    skinName: 'Cenit', skinDesc: 'La luz: agujas de reloj, columnas de mediodía y una sombra con vida propia.',
    skins: [{
      id: 'nadir', name: 'Nadir', short: 'Nadir', color: nocheC, body: '#0f3a44', weapon: 'Garras de sombra',
      desc: 'La sombra de Cenit cuando se queda sola. Pega de cerca con garras que roban vida. Lo que arrastra por el suelo es lo contrario de una sombra: un reflejo de luz que quema. Cada zarpazo que acierta adelanta una hora: a medianoche la campanada atrae a los enemigos y te cura.',
      atk() { if (P.fireCd > 0) return false; if (P.nuK === 'dia') return game.t - P.nuT < .45 ? false : agujasDia(); const h = zarpazo(15, 104, .04 + (P.ceHam || 0)); if (h.length) { gain(1); campanada(1); } return true; },
      ab: ['Pozo de noche', 8, 'Abres un agujero de noche donde apuntas: 3 s atrayendo y arañando a los enemigos (26 por segundo). Al cerrarse muerde: 70 de daño.', () => {
        const a = aimAt(400); zona('pozo', a.x, a.y, 130, 3, { v: P.evoAb ? 1 : 0 }); sfx('whoosh');
      }],
      sec: ['Relevo', 7, 'Cambias de sitio con tu reflejo: apareces más allá, donde apuntas, y los dos sitios revientan (65 de daño). Nadie te toca durante medio segundo.', () => {
        const x = P.x, y = P.y; blink(280, nocheC); P.hurtCd = Math.max(P.hurtCd || 0, .5);
        zona('relevo', x, y, 98, .7, { v: 1, x0: P.x, y0: P.y }); zona('relevo', P.x, P.y, 98, .7, { v: 0, x0: x, y0: y });
        const S = new Set(); for (const [u, v] of [[x, y], [P.x, P.y]]) for (const e of foes(u, v, 98)) if (!S.has(e)) { S.add(e); hurt(e, 65, { kb: 14 }, u, v); } sfx('claw');
      }],
      ult: ['Cenit', 'Amanece y la luz toma el mando 8 s: Cenit dispara agujas y además suelta coronas de agujas en todas direcciones. Acaba con un sol de mediodía (200 de daño, te cura).', () => {
        const s = P.evoUlt ? 11 : 8; Nuevas.estado('dia', s); P.hurtCd = Math.max(P.hurtCd || 0, .6); P.ceCor = .5;
        for (const e of foes(P.x, P.y, 210)) hurt(e, 60, { kb: 24 }); sfx('campana'); game.shake = Math.max(game.shake, 9);
      }],
      abEvo: ['Sin fondo', 'El pozo tira mucho más fuerte y su mordisco hace el doble.'],
      ultEvo: ['Verano', 'El día dura 3 s más.'],
      perks: [['nadG', 'Garras largas', '+12 % de alcance.', 2, () => { P.reachMult = (P.reachMult || 1) * 1.12; }], ['nadH', 'Hambre de luz', 'Las garras roban más vida.', 2, () => { P.ceHam = (P.ceHam || 0) + .03; }], ['nadC', 'Medianoche mayor', 'La campanada llega un 20 % más lejos.', 2, () => { P.ceR = (P.ceR || 1) * 1.2; }]],
      leg: ['Noche polar', 'Cada campanada de medianoche adelanta 1 s tus recargas.', () => { P.ceLeg = true; }],
    }],
  });
  const agujasDia = NV.basic({ t: 'shot', n: 3, cone: .3, o: { f: 'ceaguja', c: luzC, c2: '#fff7dc', sp: 980, r: 6 }, snd: 'magic' });
  window.CenitKit = { mediodia, corona() { for (let i = 0; i < 8; i++) NV.shot(game.t * 1.3 + i * TAU / 8, { d: 15, f: 'ceaguja', c: luzC, c2: '#fff7dc', sp: 720, r: 6, life: .75 }); sfx('magic'); } };
})();
