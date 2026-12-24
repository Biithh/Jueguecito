'use strict';
// =============================================================== dioses (beta): registro y piezas comunes
// Los dioses nacen en mitos.js y atlas.js con ataques sencillos; Dioses.def(id, {...}) les cambia el kit entero (en todas sus
// variantes de color) por técnicas de su mito. El dibujo y la lógica van con el motor de nuevas.js (V zonas, J estados, C la C).
//  def: { c: {campos de CHARS}, ab: [nombre, desc, fn], sec: [nombre, cd, desc, fn], ult: [nombre, desc, fn], basic: fn → true si ataca,
//         abEvo/ultEvo: [nombre, desc, fn], perks: [[id, nombre, desc, max, fn]], leg: [nombre, desc, fn], anims, tick, bar, hud, muere(e), revive() }
// Prefijo dg (balas y zonas).
const Dioses = (() => {
  const { V, J, C, zona, da, kit, trazo, cinta, luz, sombra, sat, sd, T, poli } = Nuevas;
  const { sin, cos, PI, min, max, abs, hypot, atan2 } = Math;
  const HUD = {}, SIN = {};
  const add = fn => { const g = ctx, m = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(g); g.globalCompositeOperation = m; };
  function def(id, d) {
    const c = CHARS.find(q => q.id === id); if (!c) return;
    Object.assign(c, d.c); c.ability.name = d.ab[0]; c.ability.desc = d.ab[1]; c.ult.name = d.ult[0]; c.ult.desc = d.ult[1];
    c.bars = [min(1, c.hp / 190), min(1, c.speed / 280), min(1, c.dmg * c.fireRate / 120), min(1, c.range / 700)];
    C[id] = d.sec[3]; HUD[id] = d.hud;
    const evo = { sec: [d.sec[0], d.sec[1], d.sec[2], () => C[id]()], ab: d.abEvo, ult: d.ultEvo };
    const perks = d.perks.map(p => ({ id: p[0], name: p[1], desc: p[2], max: p[3], apply: p[4] })), leg = { id: 'leg', name: d.leg[0], desc: d.leg[1], apply: d.leg[2] };
    const tick = dt => { if (P.ktRev) { P.ktRev = 0; if (d.revive) d.revive(); } if (d.tick) d.tick(dt); };
    for (const s of SKINS[id]) Object.assign(s, { shoot: d.basic, ab: d.ab[2], ult: d.ult[2], tick, bar: d.bar, ground: undefined, air: undefined, anims: d.anims, evo, perks, leg });
    EVO[id] = Object.assign({}, evo); PERKS[id] = skPerks(c, SKINS[id][0]); LEGENDARY[id] = leg;
    if (d.muere) KT.ONK[id] = d.muere;
  }
  // ------------------------------------------------------------------ ataque básico
  function ritmo(k) { if (P.fireCd > 0) return false; P.fireCd = 1 / (P.c.fireRate * P.rateMult * (k || 1)); P.recoil = 1; stats.shots++; P.chord = (P.chord || 0) + 1; return true; }
  function tira(a, d, estilo, o) {
    o = o || {}; const b = bulletOut(P.x + cos(a) * 16, P.y + sin(a) * 16, a, o.v || 700, d * P.wDmg, Object.assign({ style: estilo, color: P.c.color, r: 6, life: 1, knock: 6 }, o));
    if (!b.boomer) b.hitsLeft = (o.n || 1) + (P.pierce || 0); return b;
  }
  const extra = (a, d, estilo, o) => { for (let j = 0; j < min(5, P.extraProj); j++) tira(a + rand(-.24, .24), d * .6, estilo, o); };
  // bala con dibujo propio: el lienzo llega en su sitio y girado hacia donde va
  function bala(k, dibujo, toca) { AIB[k] = { draw(b, x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = ctx.lineJoin = 'round'; dibujo(b, game.t); ctx.restore(); }, hit(b, e) { if (toca) toca(b, e); } }; }
  const sinArma = s => { P.nuSin = game.t + s; };   // el arma está fuera de la mano (figuras.js deja de dibujarla)
  const cansado = new WeakMap();   // a quién ha tocado ya cada zona (no viaja: solo lo usa el anfitrión)
  function una(z, e, cada) { let m = cansado.get(z); if (!m) cansado.set(z, m = new Map()); const t = m.get(e); const n = z.t ?? game.t; if (t !== undefined && n - t < (cada || 1e9)) return false; m.set(e, n); return true; }
  const enTrazo = (x, y, p, w) => { for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], q = dx * dx + dy * dy || 1, u = max(0, min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / q)); if ((x - p[i] - u * dx) ** 2 + (y - p[i + 1] - u * dy) ** 2 < w * w) return true; } return false; };

  // ------------------------------------------------------------------ animales vistos desde arriba, mirando a +X
  // o: c, c2, c3 (cuerpo, sombra, luz), ink, l (medio largo), w (medio ancho), pats (x de cada par), pl (zancada), v (ritmo), crin, cola, cab, casco
  function bestia(t, o) {
    const g = ctx, ink = o.ink || '#17121c', l = o.l || 22, w = o.w || 9, { O, L, E, D } = kit(o.c, o.c2), v = o.v || 15, pl = o.pl || 11, B = o.pats || [l * .55, -l * .62];
    B.forEach((x, i) => { for (const s of [-1, 1]) { const f = sin(t * v + (s > 0 ? 0 : 1.1) + (x < 0 ? 2.6 : 0) + (B.length > 2 ? i * .9 : 0)), X = x + f * pl, d = `M${x} ${s * w * .55}Q${x + f * pl * .35} ${s * (w + 3)} ${X} ${s * (w + 2.4)}`; L(d, ink, (o.gp || 5) + 2.4); L(d, o.c2, o.gp || 5); E(X + 1.6, s * (w + 2.4), (o.gp || 5) * .72, (o.gp || 5) * .56, o.casco || ink, ink, 1); } });
    if (o.cola) o.cola(t, l, ink);
    const st = 1 + .06 * sin(t * v); g.save(); g.scale(st, 1);
    O(`M${-l} 0C${-l} ${-w * .95} ${-l * .55} ${-w * 1.16} ${-l * .3} ${-w * .96}C0 ${-w * .72} ${l * .2} ${-w * .84} ${l * .45} ${-w * 1.02}C${l * .8} ${-w * 1.05} ${l} ${-w * .6} ${l} 0C${l} ${w * .6} ${l * .8} ${w * 1.05} ${l * .45} ${w * 1.02}C${l * .2} ${w * .84} 0 ${w * .72} ${-l * .3} ${w * .96}C${-l * .55} ${w * 1.16} ${-l} ${w * .95} ${-l} 0Z`, o.c, ink, 2);
    O(`M${-l * .84} ${-w * .3}Q${-l * .5} ${-w * .86} ${-l * .1} ${-w * .5}Q${l * .3} ${-w * .5} ${l * .72} ${-w * .62}Q${l * .3} ${-w * .06} ${-l * .3} ${-w * .1}Z`, o.c3, null);
    L(`M${-l * .8} 0H${l * .7}`, o.c2, 1.6, .7); if (o.piel) o.piel(t, l, w); g.restore();
    g.save(); g.translate(l * .92, 0); g.rotate(.1 * sin(t * v * .5)); o.cab(t, ink, o); g.restore();
  }
  const colaFina = (c, n, a) => (t, l, ink) => { const p = []; for (let i = 0; i <= 9; i++) p.push(-l + 3 - i * (n || 4), sin(t * 7 - i * .55) * i * (a || 1)); trazo(p, 6.4, ink); trazo(p, 4, c); };
  const colaPelo = (c, c2, n, w) => (t, l, ink) => { const p = []; for (let i = 0; i <= 9; i++) p.push(-l + 2 - i * (n || 4), sin(t * 9 - i * .5) * i * .9); cinta(p, u => (w || 11) * (.35 + .9 * sin(min(1, u * 1.15) * PI * .75)), c, ink, 1.6); cinta(p, u => (w || 11) * .4 * (1 - u) + .3, c2); };
  const CAB = {
    perro(t, ink, o) { const { O, E, D, L } = kit(o.c, o.c2); O('M-5 -6Q4 -9 9 -5L19 -3.2Q21 0 19 3.2L9 5Q4 9 -5 6Z', o.c, ink, 1.8); O('M8 -3.4L19 -2.2V0H4Z', o.c3, null); for (const s of [-1, 1]) { O(`M-1 ${s * 5}Q-9 ${s * 7} -10 ${s * 12}Q-1 ${s * 11} 4 ${s * 6}Z`, o.c2, ink, 1.4); D(7, s * 3.1, 1.5, o.ojo || '#fff3a8', ink, .8); } D(19, 0, 2, ink, null); },
    gato(t, ink, o) { const { O, E, D, L } = kit(o.c, o.c2), k = o.kc || 1; ctx.scale(k, k); for (const s of [-1, 1]) { O(`M-5 ${s * 8}L-1 ${s * 15}L6 ${s * 8}Z`, o.c, ink, 1.6); O(`M-2.6 ${s * 8.6}L-.4 ${s * 12.4}L3.6 ${s * 8.4}Z`, o.oreja || '#e58aa0', null); } E(2, 0, 9.4, 10.4, o.c, ink, 1.9); E(0, -3.4, 5, 5, o.c3, null); O('M8 -4.4Q13.4 -3.4 13.4 0Q13.4 3.4 8 4.4Q6 0 8 -4.4Z', o.c3, ink, 1.1); O('M13.4 -1.7L15 0L13.4 1.7Z', '#e2718d', ink, .8); for (const s of [-1, 1]) { O(`M4 ${s * 2.6}Q8.6 ${s * 2.8} 8.4 ${s * 6.6}Q4.6 ${s * 7} 4 ${s * 2.6}Z`, o.ojo || '#6dffb2', ink, 1); L(`M5 ${s * 3.6}L7.6 ${s * 6}`, ink, 1.1); L(`M11 ${s * 3}L17 ${s * 8}M10.6 ${s * 4}L14 ${s * 10.6}`, '#fff', .7, .8); } },
    caballo(t, ink, o) { const { O, E, D, L } = kit(o.c, o.c2); O('M-8 -6Q2 -7 8 -5.4Q16 -5 21 -3.8Q25 0 21 3.8Q16 5 8 5.4Q2 7 -8 6Z', o.c, ink, 1.8); O('M-4 -4Q8 -5 20 -2.4V-.6Q8 -1 -4 -1Z', o.c3, null); for (const s of [-1, 1]) { O(`M1 ${s * 4.6}L-3 ${s * 10}L6 ${s * 5.6}Z`, o.c, ink, 1.3); D(9, s * 4.4, 1.5, o.ojo || ink, ink, .8); D(21, s * 1.7, .9, ink, null); } if (o.crin) { const p = []; for (let i = 0; i <= 8; i++) p.push(6 - i * 4.2, sin(t * 11 - i * .8) * (1 + i * .5)); cinta(p, u => 4 + 9 * sin(u * PI * .9), o.crin, ink, 1.4); cinta(p, u => 1 + 3 * sin(u * PI), o.crin2 || '#ffffff'); } if (o.brida) { L('M16 -4.6V4.6M9 -5.4L16 -4.4M9 5.4L16 4.4', o.brida, 1.5); D(2, 0, 2.2, o.brida, ink, .9); } },
    toro(t, ink, o) { const { O, E, D, L } = kit(o.c, o.c2); for (const s of [-1, 1]) { O(`M2 ${s * 7}C1 ${s * 15} 9 ${s * 19} 19 ${s * 14}C13 ${s * 14} 8 ${s * 12} 9 ${s * 6}Z`, '#fff0c8', ink, 1.7); O(`M3 ${s * 7.6}C3 ${s * 12} 6 ${s * 14} 9 ${s * 15}L8 ${s * 10}Z`, '#d9a94e', null); O(`M-3 ${s * 7}L-8 ${s * 14}L2 ${s * 9}Z`, o.c, ink, 1.3); } O('M-8 -9Q4 -11 10 -7L20 -5Q24 0 20 5L10 7Q4 11 -8 9Z', o.c, ink, 2); O('M12 -5.4L19 -4.4Q22 0 19 4.4L12 5.4Q10 0 12 -5.4Z', o.c3, ink, 1.1); for (const s of [-1, 1]) { D(8, s * 5.2, 1.7, o.ojo || '#ffdf4a', ink, .9); D(19, s * 2, 1.1, ink, null); } L('M20.6 -2.4Q26 0 20.6 2.4', '#ffd24a', 1.8); E(-1, 0, 6, 5, o.c3, null); },
    ciervo(t, ink, o) { const { O, E, D, L } = kit(o.c, o.c2); for (const s of [-1, 1]) for (const [c, w] of [[ink, 4.6], ['#ffcf4a', 2.8], ['#fff6c4', 1]]) L(`M2 ${s * 4}Q-3 ${s * 13} -12 ${s * 17}Q-18 ${s * 21} -17 ${s * 28}M-3 ${s * 12}Q3 ${s * 17} 3 ${s * 24}M-10 ${s * 16}Q-5 ${s * 22} -7 ${s * 30}`, c, w); O('M-7 -5Q2 -7 7 -5L17 -3Q20 0 17 3L7 5Q2 7 -7 5Z', o.c, ink, 1.7); O('M-4 -3.4Q6 -4.6 16 -2V-.4H-4Z', o.c3, null); for (const s of [-1, 1]) { O(`M-1 ${s * 5}Q-6 ${s * 11} -10 ${s * 9}Q-7 ${s * 5} -1 ${s * 5}Z`, o.c, ink, 1.2); D(7, s * 4, 1.5, ink, null); } D(17.6, 0, 1.6, ink, null); },
    leona(t, ink, o) { const { O, E, D, L } = kit(o.c, o.c2), b = o.boca || 0; for (const s of [-1, 1]) { D(-4, s * 11, 4.6, o.c, ink, 1.8); D(-3.4, s * 11, 2.2, '#8a3b22', null); } E(2, 0, 13, 12, o.c, ink, 2.2); E(-1, -4, 7, 5.6, o.c3, null); if (b > .05) { E(16 + b * 2, 0, 6 + b * 3, 5 + b * 4, '#5b0d12', ink, 1.6); for (const s of [-1, 1]) { O(`M13 ${s * 6}L20 ${s * 5}L15 ${s * 1.6}Z`, '#fff', ink, .8); } } O('M8 -6Q17 -5.4 18 0Q17 5.4 8 6Q5.6 0 8 -6Z', o.c3, ink, 1.4); O('M17 -2.6L20 0L17 2.6Z', '#5a2430', ink, .8); for (const s of [-1, 1]) { O(`M3 ${s * 3.4}Q9 ${s * 3.4} 9.4 ${s * 8}Q4.6 ${s * 8.6} 3 ${s * 3.4}Z`, o.ojo || '#ff5a2a', ink, 1.2); L(`M9 ${s * 5}L15 ${s * 8}`, ink, 1.6); L(`M13 ${s * 4}L21 ${s * 9}M12.6 ${s * 5}L17 ${s * 12}`, '#fff', .8, .8); } },
  };
  // ------------------------------------------------------------------ guerreros vistos desde arriba, mirando a +X
  // o: c, c2 (ropa), piel, casco, escudo, arma, capa, alas, golpe (0-1), anda, brillo
  function guerrero(t, o) {
    const g = ctx, ink = o.ink || '#14101c', { O, L, E, D, V: Vo } = kit(o.c, o.c2), k = o.golpe || 0, m = o.anda === 0 ? 0 : sin(t * 13 + (o.f || 0));
    for (const s of [-1, 1]) E(m * s * 5, s * 5, 4.6, 3, o.bota || '#3a2430', ink, 1.2);
    if (o.capa) { const p = [-2, 0]; for (let i = 1; i <= 6; i++) p.push(-2 - i * 3.6, sin(t * 6 - i * .7 + (o.f || 0)) * i * .5); cinta(p, u => 17 + 6 * u, o.capa, ink, 1.6); cinta(p, u => 5 + 2 * u, 'rgba(255,255,255,.16)'); }
    if (o.alas) { const b = .16 * sin(t * 8 + (o.f || 0)); for (const s of [-1, 1]) { g.save(); g.translate(-3, s * 6); g.rotate(s * (.5 + b)); for (let i = 4; i >= 0; i--) { g.save(); g.rotate(-s * i * .2); O(`M0 0Q-6 ${s * 14} ${-2 - i} ${s * (31 - i * 3.4)}Q${5 - i} ${s * 18} 4 0Z`, i % 2 ? o.alas : '#ffffff', ink, 1.2); g.restore(); } g.restore(); } }
    if (o.arma === 'lanza' || o.arma === 'hacha' || o.arma === 'espada' || o.arma === 'baston') {
      g.save(); g.translate(3 + (o.arma === 'lanza' ? k * 15 : 0), 10); if (o.arma !== 'lanza') g.rotate(-1.1 + k * 2.1);
      if (o.arma === 'lanza') { L('M-14 0H28', ink, 4); L('M-14 0H28', o.palo || '#b98243', 2.2); O('M27 -3.4L39 0L27 3.4L30 0Z', o.metal || '#e9f1fb', ink, 1.2); }
      if (o.arma === 'espada') { O('M3 -2.4H22L28 0L22 2.4H3Z', o.metal || '#e9f1fb', ink, 1.3); L('M5 0H23', '#fff', .9); L('M3 -5V5', '#e8b63c', 2.8); }
      if (o.arma === 'hacha') { L('M-3 0H23', ink, 4.4); L('M-3 0H23', o.palo || '#8a5a30', 2.6); O('M15 -1Q17 -10 26 -10Q29 -3 26 4Q20 3 15 1Z', o.metal || '#dfe9f6', ink, 1.3); }
      if (o.arma === 'baston') { L('M-16 0H30', ink, 5); L('M-16 0H30', '#d8302e', 3); L('M-16 0H-11M25 0H30', '#ffd24a', 3.2); }
      g.restore();
    }
    E(-1, 0, 8, 13, o.c, ink, 1.9); E(-2, -4, 4, 6, o.c3 || 'rgba(255,255,255,.28)', null); for (const s of [-1, 1]) { D(4, s * 10.4, 3.5, o.piel || '#e8b288', ink, 1.2); }
    if (o.escudo) { g.save(); g.translate(9 + (o.empuje || 0), -8); const R = o.re || 9; E(0, 0, R * .62, R, o.esc || '#c98a2c', ink, 1.8); E(0, 0, R * .4, R * .68, o.esc2 || '#ffdf86', ink, 1); D(0, 0, 2, o.esc || '#c98a2c', ink, .8); g.restore(); }
    const h = o.casco; D(2, 0, 7.4, h === 'griego' ? '#d9a13a' : h === 'vikingo' ? '#9fb0c8' : o.piel || '#e8b288', ink, 1.8);
    if (h === 'griego') { O('M-9 -2.6Q-2 -4 7 -2V2Q-2 4 -9 2.6Z', o.pluma || '#d8232f', ink, 1.3); L('M4 -5L9 -1.4M4 5L9 1.4', ink, 1.6); D(-.5, -3.6, 1.6, '#fff3c0', null); }
    if (h === 'vikingo') { for (const s of [-1, 1]) O(`M0 ${s * 6}Q-1 ${s * 12} 6 ${s * 14}Q3 ${s * 10} 5 ${s * 6}Z`, '#fff0cf', ink, 1.2); L('M-5 0H8', '#e6c35a', 2.2); O('M6 -5Q13 0 6 5Z', o.barba || '#e08a3a', ink, 1.2); }
    if (h === 'ala') { O('M-5 -7Q4 -8 5 0Q4 8 -5 7Q-9 0 -5 -7Z', o.pelo || '#ffd257', ink, 1.4); O('M1 -6Q6 0 1 6L4 6Q9 0 4 -6Z', '#fff4cf', ink, 1); for (const s of [-1, 1]) O(`M0 ${s * 6}Q-6 ${s * 13} -12 ${s * 13}Q-8 ${s * 9} -5 ${s * 6}Z`, '#ffffff', ink, 1.1); }
    if (h === 'mono') { for (const s of [-1, 1]) { D(1, s * 7.6, 3, '#f0b184', ink, 1.2); } D(2, 0, 7.4, '#a8622f', ink, 1.8); O('M3 -5Q10 -5 9.6 0Q10 5 3 5Q0 0 3 -5Z', '#ffcf9e', ink, 1); for (const s of [-1, 1]) D(6.6, s * 2.3, 1.1, ink, null); L('M1 -6.6Q-1.6 0 1 6.6', '#ffd24a', 2.4); }
    if (h === 'calavera') { D(2, 0, 7, '#f3ead6', ink, 1.6); for (const s of [-1, 1]) E(6, s * 2.8, 1.7, 2.1, ink, null); L('M9 -1.4V1.4', ink, 1); }
  }
  return { def, HUD, ritmo, tira, extra, bala, sinArma, una, enTrazo, bestia, colaFina, colaPelo, CAB, guerrero, add, para: (e, s) => Nuevas.grande(e) ? s * .5 : s };
})();

// Sonidos que faltaban: pisotón, sombra, cuerno de guerra, trueno y muelle
Object.assign(SFX_EXTRA, {
  stomp: a => { noiseBurst(a, 0.26, 0.11, 'lowpass', 320); tone(a, 'sine', 95, 38, 0.24, 0.09); },
  dark: a => { tone(a, 'sawtooth', 130, 52, 0.5, 0.04, 0, 600); noiseBurst(a, 0.45, 0.05, 'lowpass', 500); },
  horn: a => { for (const [f, v] of [[147, 0.05], [220, 0.035], [294, 0.02]]) { tone(a, 'sawtooth', f * 0.94, f, 0.9, v, 0, 1100); } },
  thunder: a => { noiseBurst(a, 0.09, 0.12, 'highpass', 2600); noiseBurst(a, 1.1, 0.13, 'lowpass', 420, 0.05); tone(a, 'sine', 75, 34, 0.9, 0.08, 0.05); },
  spring: a => { tone(a, 'triangle', 170, 760, 0.22, 0.06); tone(a, 'sine', 340, 1200, 0.18, 0.03, 0.05); },
});
