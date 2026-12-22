'use strict';
// =============================================================== Sentry y The Void (beta)
// Personaje de la arena «Asedio-Sentry» que trajo el usuario (hecha con ChatGPT), pasado al motor del juego.
//  · sentry-ficha.js: el dibujo original, sin cambios · sentry.js: el kit · sentry-vistas.js: los efectos.
// Las técnicas y sus proporciones son las de la arena; los números van a la escala de los demás legendarios.
(() => {
  const { hurt, foes } = NV, { heal, aimAt } = KT, oro = '#ffdc80', lila = '#b994ff';
  const vacio = Q => Q.ktF === 'void' && Q.ktFT > 0, zona = (...a) => Nuevas.zona(...a);
  const intocable = s => { P.hurtCd = Math.max(P.hurtCd || 0, s); };

  function supernova(r, d) {
    r *= P.seR || 1; zona('sesuper', P.x, P.y, r, .8); NV.clearShots(P.x, P.y, r + 10);
    for (const e of foes(P.x, P.y, r)) hurt(e, d, { stun: .55, kb: 70 });
    intocable(.55); game.shake = Math.max(game.shake, 9); sfx('sesuper');
  }
  function singularidad() { const a = aimAt(320); zona('sepozo', a.x, a.y, 175, 2.4); sfx('sepozo'); }

  KT.def({
    id: 'sentry', name: 'Sentry', role: 'dano', rare: 'legendario', color: oro, body: '#ffcb42', hp: 150, speed: 252, dmg: 15, rate: 3.7, range: 560, reach: 104, weapon: 'Puño solar', sound: 'magic',
    desc: 'El hombre dorado, con el poder de un millón de soles… y algo muy oscuro dentro. Cada puñetazo golpea de cerca y suelta además un destello de luz que vuela lejos. En la ulti sale <b>The Void</b>: otro cuerpo y otras tres técnicas durante 12 s.',
    bar: () => vacio(P) ? [P.ktFT / P.ktFM, lila, 'The Void ' + P.ktFT.toFixed(1) + ' s'] : [Math.min(1, P.ult || 0), oro, 'The Void ' + Math.min(100, Math.floor((P.ult || 0) * 100)) + ' %'],
    atk() {
      if (P.fireCd > 0 || P.nuK === 'sevuelo') return false;
      const v = vacio(P), s = P.swing = -(P.swing || 1);
      P.fireCd = (v ? 1.18 : 1) / (P.c.fireRate * P.rateMult * (P.bRate > 0 ? 1.35 : 1)); P.recoil = 1; stats.shots++;
      if (v) {   // tentáculos: hasta tres enemigos, los más cercanos a donde apuntas
        const R = 300 * (P.reachMult || 1), a = aimAt(R), L = foes(P.x, P.y, R).sort((p, q) => d2(p.x, p.y, a.x, a.y) - d2(q.x, q.y, a.x, a.y)).slice(0, 3 + (P.seT || 0));
        for (const e of L) { Sombras.tentaculo(e, 0, s); hurt(e, 2.4 * P.c.dmg, { kb: -26 }); }
        if (!L.length) Sombras.tentaculo(null, R * .75, s);
        sfx('setent'); return true;
      }
      const R = P.c.reach * (P.reachMult || 1); zona('sepuno', P.x, P.y, R, .24, { sigue: 1, v: s });
      const h = NV.cone(R, 2.1, P.c.dmg * .56, { kb: 16 }); if (h.length && NV.fxOn()) skImpact(h[0].x, h[0].y, .7, '255,214,120', 1);
      NV.shot(P.angle, { f: 'sesol', d: P.c.dmg * .44, c: oro, c2: '#fffaef', sp: 820, r: 7, life: .68 });
      sfx('sepuno'); return true;
    },
    ab: ['Vuelo rasante', 6, 'Sales volando hacia donde apuntas y atraviesas a los enemigos: 70 de daño y los aturdes. Mientras vuelas no te tocan. Como The Void es «Paso umbrío»: te teletransportas más lejos (95 de daño) y se recarga antes.', () => {
      const v = vacio(P), x = P.x, y = P.y; intocable(.4);
      if (v) {
        const c = P.angle; H.tele(340, lila); const L = Math.hypot(P.x - x, P.y - y), a = L > 4 ? Math.atan2(P.y - y, P.x - x) : c;
        zona('seestela', x, y, 30, .55, { a, len: L, v: 1 }); zona('seonda', P.x, P.y, 90, .45, { v: 1 });
        NV.lineHit(x, y, a, Math.max(30, L), 34, 95, { stun: .45, kb: 20 }); if (P.evoAb) for (const e of foes(P.x, P.y, 90)) hurt(e, 60, { kb: 24 });
        P.abCd *= .62; sfx('sepaso'); return;
      }
      const q = aimAt(280), a = Math.atan2(q.y - y, q.x - x), L = NV.wallLen(x, y, a, Math.max(70, Math.hypot(q.x - x, q.y - y)));
      zona('seestela', x, y, 30, .55, { a, len: L, v: 0 }); NV.lineHit(x, y, a, L, 34, 70, { stun: .45, kb: 24 });
      Nuevas.estado('sevuelo', .18, { seA: a, seL: L }); sfx('sevuelo');
    }],
    sec: ['Supernova', 10, 'Estallas en luz: 108 de daño a todo lo que te rodea, lo lanza lejos, lo aturde y borra las balas enemigas. Como The Void es «Singularidad»: un pozo que atrae y estalla, y que siempre está disponible.', () => supernova(200, 108)],
    ult: ['The Void', 'Durante 12 s sale The Void: corre más, recibe un 65 % menos de daño y se cura 4 con cada baja. Sus tentáculos alcanzan a tres enemigos a la vez; el clic derecho es Paso umbrío y la C, Singularidad: un pozo que atrae y estalla.', () => {
      const s = P.evoUlt ? 16 : 12; KT.form('void', s, { spd: true }); P.abCd = 0; P.fireCd = Math.max(P.fireCd || 0, .3); intocable(1);
      zona('seeclipse', P.x, P.y, 240, 1.05); NV.clearShots(P.x, P.y, 700);
      for (const e of foes(P.x, P.y, 240)) hurt(e, 65, { kb: 60 }); game.shake = Math.max(game.shake, 11); sfx('sevoid');
    }],
    formEnd() { intocable(.55); if (P.seLeg) supernova(200, 108); else { zona('seonda', P.x, P.y, 180, .7, { v: 0 }); sfx('sefin'); } },
    onKill() { if (vacio(P)) heal(P.seH ? 7 : 4); },
    abEvo: ['Impacto solar', 'Donde acaba el vuelo o el paso, estallas: 60 de daño alrededor.'],
    ultEvo: ['Noche sin fin', 'The Void se queda 4 s más.'],
    perks: [['seP', 'Suero dorado', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['seR', 'Corona solar', 'La Supernova llega un 20 % más lejos.', 2, () => { P.seR = (P.seR || 1) * 1.2; }],
      ['seH', 'Hambre del vacío', 'The Void se cura 7 con cada baja en vez de 4.', 1, () => { P.seH = 1; }], ['seT', 'Más tentáculos', 'The Void alcanza a un enemigo más.', 2, () => { P.seT = (P.seT || 0) + 1; }]],
    leg: ['Un millón de soles', 'Cuando The Void se va, estallas en una Supernova.', () => { P.seLeg = true; }],
    anims: ['force', 'power', 'power'],
    ground: (Q, cx, cy) => Sombras.suelo(Q, cx, cy),
  });
  window.SentryKit = { singularidad, vacio };
})();
