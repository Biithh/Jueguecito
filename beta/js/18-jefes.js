'use strict';
// =============================================================== jefes nuevos, fases de los jefes y bestiario
// ---------- fases: todos los jefes tienen 3 (al 66 % y al 33 % de vida). Al cambiar: escudo un momento, onda que te aparta y refuerzos
const BOSS_PHASE_TXT = ['', '', 'Se enfada: ataca más a menudo', '¡Furia final! Todo va más rápido'];
function bossPhaseOf(e) { return e.hp > e.maxHp * 0.66 ? 1 : e.hp > e.maxHp * 0.33 ? 2 : 3; }
function bossPhaseTick(e, dt) {
  if (e.inv > 0) e.inv -= dt;
  const ph = bossPhaseOf(e);
  if (ph > (e.ph || 1)) {
    e.ph = ph; e.inv = 1.4;
    banner(`${e.name}: ¡FASE ${ph}!`, BOSS_PHASE_TXT[ph]);
    rings.push({ x: e.x, y: e.y, r: 0, max: 420, t: 0, life: 0.7, color: ph === 3 ? '#ef4444' : '#f59e0b' }, { x: e.x, y: e.y, r: 0, max: 300, t: 0, life: 0.5, color: '#ffffff' });
    for (const Q of players) { if (Q.dead) continue; const dx = Q.x - e.x, dy = Q.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < 360) { for (let k = 0; k < 8; k++) { const nx = Q.x + dx / d * 20, ny = Q.y + dy / d * 20; if (obstacleAt(nx, ny)) break; Q.x = nx; Q.y = ny; } } }
    for (let k = 0; k < (ph === 3 ? 5 : 3); k++) { const a = k * TAU / (ph === 3 ? 5 : 3); spawnEnemy(['zombi', 'corredor', 'arana', 'murcielago'][k % 4], { x: e.x + Math.cos(a) * 110, y: e.y + Math.sin(a) * 110 }); }
    game.shake = Math.max(game.shake, 22); game.flash = 0.25; sfx('boom');
  }
  return ph;
}
function drawBossPhaseFx(e, x, y) {   // escudo al cambiar de fase y aura roja en la fase final
  const t = game.t;
  if ((e.ph || 1) === 3) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.12 * Math.sin(t * 9); ctx.fillStyle = '#ef4444'; ctx.beginPath(); for (let k = 0; k < 20; k++) { const a = k * TAU / 20, rr = e.r + (k % 2 ? 10 : 26 + Math.sin(t * 14 + k) * 6); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (e.inv > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, e.inv * 2); ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -t * 60; aro(ctx, x, y, e.r + 18); ctx.setLineDash([]); ctx.fillStyle = 'rgba(191,219,254,.15)'; circle(x, y, e.r + 18); ctx.fill(); ctx.restore(); }
}
// ---------- jefes nuevos
const NEW_BOSSES = [
  { kind: 'dragon', name: 'El Dragón de Lava', r: 56, hp: 1.2, sub: 'Pasa volando y lo quema todo: atácale cuando aterrice' },
  { kind: 'rey', name: 'El Rey de los Huesos', r: 46, hp: 1, sub: 'Se multiplica: el verdadero es el de la corona que brilla' },
  { kind: 'gusano', name: 'El Gran Gusano', r: 52, hp: 1.15, sub: 'Abre las fauces y se lo traga todo: ¡corre hacia fuera!' },
  { kind: 'glaciar', name: 'El Gólem de Hielo', r: 60, hp: 1.3, sub: 'Cuando se cargue de frío, escóndete detrás de un pilar' },
];
BOSS_KINDS.push(...NEW_BOSSES);
Object.assign(BOSS_AI, {
  dragon(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x), d = Math.hypot(P.x - e.x, P.y - e.y); e.look = toP;
    const want = d > 280 ? 1 : d < 200 ? -1 : 0; e.x += (Math.cos(toP) * want + Math.cos(toP + Math.PI / 2) * 0.6) * 80 * dt; e.y += (Math.sin(toP) * want + Math.sin(toP + Math.PI / 2) * 0.6) * 80 * dt;   // vuela a tu alrededor
    e.shotT -= dt; e.mortT -= dt; e.globT -= dt;
    if (e.shotT <= 0) { e.shotT = p2 ? 2.1 : 2.9; e.breath = 0.9; e.bAng = toP; sfx('fire'); }
    if (e.breath > 0) { e.breath -= dt; e.bT = (e.bT || 0) - dt; if (e.bT <= 0) { e.bT = 0.07; for (let k = -1; k <= 1; k++) enemyShot(e.x + Math.cos(e.bAng) * 50, e.y + Math.sin(e.bAng) * 50, e.bAng + k * 0.18 + rand(-0.08, 0.08), 280, 7 * e.dmgScale, 9, '#fb923c'); } }   // aliento de fuego en cono
    if (p2 && e.mortT <= 0) { e.mortT = 3.6; for (const Q of alivePlayers()) for (let k = 0; k < 4; k++) { const a = Math.random() * TAU, r = k ? rand(60, 170) : 0; hazards.push({ kind: 'mortar', x: clamp(Q.x + Math.cos(a) * r, 30, WORLD.w - 30), y: clamp(Q.y + Math.sin(a) * r, 30, WORLD.h - 30), r: 70, t: 0, life: 1.2 + k * 0.12, dmg: 16 * e.dmgScale }); } sfx('meteor'); }   // lluvia de meteoritos
    if (e.globT <= 0) { e.globT = p2 ? 5 : 7; const n = p2 ? 22 : 16; for (let i = 0; i < n; i++) enemyShot(e.x, e.y, i * TAU / n, 170, 8 * e.dmgScale, 9, '#f97316'); hazards.push({ kind: 'fire', x: e.x, y: e.y, r: 70, t: 0, life: 4, dmg: 7 * e.dmgScale, tick: 0 }); }
  },
  rey(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x); e.look = toP;
    e.tpT -= dt; e.shotT -= dt; e.sumT -= dt; e.ringT -= dt;
    if (e.appear > 0) e.appear -= dt;
    if (e.tpT <= 0) { e.tpT = p2 ? 3.6 : 5; rings.push({ x: e.x, y: e.y, r: 0, max: 120, t: 0, life: 0.4, color: '#a78bfa' }); const a = Math.random() * TAU; e.x = clamp(P.x + Math.cos(a) * 270, 80, WORLD.w - 80); e.y = clamp(P.y + Math.sin(a) * 270, 80, WORLD.h - 80); if (game.arena) keepInArena(e, game.arena); e.appear = 1.2; rings.push({ x: e.x, y: e.y, r: 0, max: 140, t: 0, life: 0.5, color: '#c4b5fd' }); sfx('magic'); }   // se teletransporta
    if (e.shotT <= 0) { e.shotT = p2 ? 1.2 : 1.7; for (let k = -2; k <= 2; k++) enemyShot(e.x, e.y, toP + k * 0.2, 210, 8 * e.dmgScale, 8, '#c4b5fd'); sfx('bossShot'); }   // abanico de calaveras
    if (e.sumT <= 0) { e.sumT = p2 ? 6 : 8.5; for (let i = 0; i < (p2 ? 5 : 3); i++) { const a = i * TAU / (p2 ? 5 : 3); spawnEnemy(i % 2 ? 'arana' : 'zombi', { x: e.x + Math.cos(a) * 100, y: e.y + Math.sin(a) * 100 }); } }   // levanta muertos
    if (p2 && e.ringT <= 0) { e.ringT = 4.5; const gap = Math.random() * TAU; for (let i = 0; i < 28; i++) { const a = i * TAU / 28; if (Math.abs(angDiff(a, gap)) < 0.45) continue; enemyShot(e.x, e.y, a, 130, 9 * e.dmgScale, 10, '#e9d5ff'); } }   // anillo de huesos con un hueco
  },
  gusano(e, dt, p2) {
    e.stT -= dt; e.look = Math.atan2(P.y - e.y, P.x - e.x);
    if (!e.wst) { e.wst = 'under'; e.stT = 2; }
    if (e.wst === 'under') {   // bajo tierra: va a por ti sin que puedas darle
      e.ghostly = true; const toP = e.look; e.x += Math.cos(toP) * 230 * dt; e.y += Math.sin(toP) * 230 * dt;
      if (Math.random() < 0.5) particles.push({ x: e.x + rand(-20, 20), y: e.y + rand(-20, 20), vx: rand(-40, 40), vy: rand(-60, -10), t: 0, life: 0.5, color: '#92400e', size: 5 });
      if (e.stT <= 0) { e.wst = 'warn'; e.stT = 0.9; e.tx = P.x; e.ty = P.y; hazards.push({ kind: 'shadow', x: P.x, y: P.y, r: 150, t: 0, life: 0.9 }); sfx('meteor'); }
    } else if (e.wst === 'warn') { e.x += (e.tx - e.x) * Math.min(1, dt * 8); e.y += (e.ty - e.y) * Math.min(1, dt * 8);
      if (e.stT <= 0) { e.wst = 'up'; e.stT = p2 ? 2.2 : 3; e.ghostly = false; e.x = e.tx; e.y = e.ty; hurtPlayers(Q => d2(Q.x, Q.y, e.x, e.y) < (150 + Q.r) ** 2, 28 * e.dmgScale); const n = p2 ? 20 : 14; for (let i = 0; i < n; i++) enemyShot(e.x, e.y, i * TAU / n, 190, 8 * e.dmgScale, 9, '#d97706'); burst(e.x, e.y, '#92400e', 40, 360, 6); game.shake = Math.max(game.shake, 18); sfx('punch');
        if (p2) hazards.push({ kind: 'acid', x: e.x, y: e.y, r: 80, t: 0, life: 6, dmg: 6, tick: 0 }); } }
    else {   // fuera: escupe y vuelve a meterse
      e.shotT -= dt; if (e.shotT <= 0) { e.shotT = 0.8; hazards.push({ kind: 'glob', x: clamp(P.x + rand(-60, 60), 30, WORLD.w - 30), y: clamp(P.y + rand(-60, 60), 30, WORLD.h - 30), r: 60, t: 0, life: 1, dmg: 12 * e.dmgScale }); sfx('spit'); }
      if (e.stT <= 0) { e.wst = 'under'; e.stT = p2 ? 1.4 : 2.2; burst(e.x, e.y, '#92400e', 20, 200, 4); }
    }
  },
  glaciar(e, dt, p2) {
    const toP = Math.atan2(P.y - e.y, P.x - e.x); e.look = toP;
    e.x += Math.cos(toP) * 38 * dt; e.y += Math.sin(toP) * 38 * dt;
    e.shotT -= dt; e.jumpT -= dt; e.mortT -= dt;
    if (e.shotT <= 0) { e.shotT = p2 ? 1.5 : 2.1; const n = p2 ? 9 : 7; for (let k = 0; k < n; k++) enemyShot(e.x, e.y, toP + (k - (n - 1) / 2) * 0.15, 230, 8 * e.dmgScale, 9, '#7dd3fc'); sfx('frost'); }   // abanico de fragmentos de hielo
    if (e.jumpT <= 0) { e.jumpT = p2 ? 4.2 : 6; hazards.push({ kind: 'quake', x: e.x, y: e.y, r: 0, max: 460, t: 0, life: 1, dmg: 14 * e.dmgScale, hitP: [] }); for (const Q of alivePlayers()) if (d2(Q.x, Q.y, e.x, e.y) < 460 * 460) Q.wet = Math.max(Q.wet || 0, 0.5); game.shake = Math.max(game.shake, 16); sfx('punch'); }   // pisotón que congela el suelo
    if (p2 && e.mortT <= 0) { e.mortT = 3.4; for (const Q of alivePlayers()) for (let k = 0; k < 5; k++) { const a = k * TAU / 5, r = 110; hazards.push({ kind: 'mortar', x: clamp(Q.x + Math.cos(a) * r, 30, WORLD.w - 30), y: clamp(Q.y + Math.sin(a) * r, 30, WORLD.h - 30), r: 60, t: 0, life: 1.1, dmg: 14 * e.dmgScale }); } }   // estacas de hielo alrededor
  },
});
// ---------- aspecto de los jefes nuevos
const NEW_BOSS_DRAW = {};   // el dibujo de cada jefe está en colosos.js
// ---------- bestiario: lo que has eliminado, con una breve descripción y su debilidad
const BESTIARY = {
  zombi: ['Lento y torpe, pero siempre viene en grupo.', 'Cualquier ataque en área.'],
  corredor: ['Muy rápido y frágil: intenta rodearte.', 'Ralentizar y daño continuo.'],
  tanque: ['Mucha vida y golpes fuertes, pero es lento.', 'Mantener la distancia y no dejar de disparar.'],
  escupidor: ['Te escupe ácido desde lejos.', 'Acercarse rápido: de cerca casi no dispara.'],
  murcielago: ['Vuela muy deprisa en zigzag.', 'Ataques que persiguen o en área.'],
  babosa: ['Al morir se parte en babositas.', 'Explosiones que pillen a todos los trozos.'],
  babosita: ['El trozo pequeño de una babosa.', 'Cualquier golpe la mata.'],
  kamikaze: ['Corre hacia ti y explota.', 'Matarlo de lejos: su explosión daña a los enemigos de al lado.'],
  golem: ['Enorme y muy resistente.', 'Mucho daño concentrado y golpes críticos.'],
  fantasma: ['A ratos se vuelve intangible y le atraviesan los golpes.', 'Atacarlo cuando es sólido.'],
  chaman: ['Cura a los enemigos que tiene cerca.', 'Ir a por él el primero.'],
  arquero: ['Dispara flechas desde lejos.', 'Esquivar de lado y acercarse.'],
  arana: ['Se agacha y se lanza hacia ti de golpe.', 'Apartarse cuando se agacha.'],
  blindado: ['Levanta un escudo y no recibe daño mientras lo tiene.', 'Atacar cuando baja el escudo.'],
  saltador: ['Salta y aplasta donde estés.', 'Salir del círculo antes de que caiga.'],
  nigromante: ['Invoca esqueletos sin parar mientras vive.', 'Matarlo pronto para cortar la invocación.'],
  mortero: ['Lanza bombas justo donde estás.', 'No quedarse quieto.'],
  tambor: ['Acelera a los enemigos de alrededor con su ritmo.', 'Matarlo el primero.'],
  'jefe:guardian': ['Lanza anillos de disparos, llama refuerzos y se cubre con cuatro placas.', 'Romper las cuatro placas: se queda aturdido y recibe un 50 % más.'],
  'jefe:bestia': ['Marca una línea roja y embiste. En la estampida lo hace varias veces seguidas.', 'Tras la última embestida se le clavan los cuernos: es el momento.'],
  'jefe:ojo': ['Barre la arena con un láser y abre cuatro ojos que tejen una red de rayos.', 'Reventar los cuatro ojos: se queda ciego y expuesto.'],
  'jefe:reina': ['Llama a su enjambre, escupe ácido y pone huevos.', 'Romper todos los huevos antes de que eclosionen la deja expuesta.'],
  'jefe:coloso': ['Salta sobre ti y abre grietas de lava en todas direcciones.', 'Colocarse entre dos grietas y pegarle mientras saca los puños.'],
  'jefe:torre': ['No se mueve: espirales, bombardeos y una muralla de luz que se cierra.', 'Cruzar la muralla por las flechas verdes; después su cristal se recalienta.'],
  'jefe:dragon': ['Escupe fuego en cono y pasa volando dejando el suelo en llamas.', 'Salir del pasillo rojo y atacarle al aterrizar, sin aliento.'],
  'jefe:rey': ['Se teletransporta, invoca muertos y se divide en cuatro reyes.', 'El verdadero es el de la corona que brilla: golpearle rompe el engaño.'],
  'jefe:gusano': ['Viaja bajo tierra, sale debajo de ti y abre las fauces para tragarte.', 'Mientras traga recibe un 50 % más: correr hacia fuera sin dejar de disparar.'],
  'jefe:glaciar': ['Lanza fragmentos de hielo y desata el cero absoluto.', 'Esconderse detrás de un pilar y atacarle cuando se queda agotado.'],
};
function bestiaryGet() { try { return JSON.parse(store('asedio_bestia') || '{}') || {}; } catch (e) { return {}; } }
function bestiaryAdd(e) {
  if (game.lobby || e.dummy || e.minion || e.ally) return;
  const k = e.type === 'jefe' ? 'jefe:' + (e.kind || 'guardian') : e.type; if (!BESTIARY[k]) return;
  const B = bestiaryGet(); B[k] = (B[k] || 0) + 1; store('asedio_bestia', JSON.stringify(B));
  if (B[k] === 1) Marcador.bestia(k);
}
function bestiaryName(k) { if (k.startsWith('jefe:')) { const b = BOSS_KINDS.find(q => q.kind === k.slice(5)); return b ? b.name : 'Jefe'; } return (ETYPES[k] && ETYPES[k].name) || k; }
function bestiaryIcon(k, lienzo) {   // retrato del enemigo o del jefe, mirando hacia ti
  const cv = document.createElement('canvas'); cv.width = cv.height = 176; const g = cv.getContext('2d');
  try {
    if (k.startsWith('jefe:')) {
      const kind = k.slice(5), big = { ojo: 30, dragon: 25, gusano: 32, reina: 27, guardian: 33, glaciar: 32 }[kind] || 36;
      g.translate(88, { reina: 98, dragon: 84, gusano: 104, bestia: 76 }[kind] || 88);
      withCtx(g, () => drawBoss({ type: 'jefe', t: ETYPES.jefe, x: 0, y: 0, r: big, hp: 1, maxHp: 1, wob: 0, look: Math.PI / 2, kind, st: 'walk', wst: 'up', spin: .4 }, 0, 0));
    } else {
      const t = ETYPES[k], z = { arana: 48, murcielago: 47, nigromante: 48, tanque: 46, golem: 50, chaman: 48, blindado: 48, fantasma: 48, corredor: 50 }[k] || 56;
      g.translate(88, 86); g.rotate(Math.PI / 2); Horda.paint(g, k, 0, 0, z, t.body || t.color, t.dark, false, .7);
    }
  } catch (err) { g.fillStyle = '#64748b'; g.beginPath(); g.arc(88, 88, 50, 0, TAU); g.fill(); }
  return lienzo ? cv : cv.toDataURL();
}
const BEST_OLA = { zombi: 1, corredor: 2, murcielago: 2, escupidor: 2, babosa: 3, arana: 3, tanque: 3, saltador: 3, kamikaze: 4, arquero: 4, blindado: 4, mortero: 5, tambor: 5, fantasma: 6, chaman: 6, golem: 7, nigromante: 7 };   // desde qué oleada sale cada uno (10-enemigos.js)
function bestiaryPista(k) {   // dónde buscar a quien aún no has derrotado
  if (k === 'babosita') return 'Sale de los restos de otro enemigo.';
  if (k.startsWith('jefe:')) return `Te espera en la oleada ${(BOSS_KINDS.findIndex(q => q.kind === k.slice(5)) + 1) * 5}, o detrás de una grieta.`;
  const d = Fauna.DONDE[k]; if (d) { const m = d[3].split(' ').filter(q => BIOMES[q]).map(q => BIOMES[q].name); return `Vive en ${m.slice(0, 3).join(', ')}${m.length > 3 ? ` y ${m.length - 3} mapas más` : ''}. Desde la oleada ${d[0]}.`; }
  return BEST_OLA[k] > 1 ? `En cualquier mapa, desde la oleada ${BEST_OLA[k]}.` : 'En cualquier mapa, desde el principio.';
}
function bestiarySombra(k) { const c = bestiaryIcon(k, true), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0b0920'; g.fillRect(0, 0, c.width, c.height); return c; }
function buildBestiary() {   // tres salas: los de todas partes, los de cada mapa y los jefes
  const B = bestiaryGet(), keys = Object.keys(BESTIARY), seen = keys.filter(k => B[k]).length, L = $('achList'), num = n => n.toLocaleString('es-ES'); L.innerHTML = '';
  $('achSub').innerHTML = `<b style="color:#fff">${seen} de ${keys.length}</b> descubiertos · de los que faltan solo se ve la silueta<div class="pbarra" style="margin-top:7px"><i style="width:${seen / keys.length * 100}%"></i></div>`;
  for (const [t, c, F] of [['Por todas partes', '#8fd66a', k => !Fauna.DONDE[k] && !k.startsWith('jefe:')], ['De cada mapa', '#5cc8ff', k => Fauna.DONDE[k]], ['Jefes', '#ffb03a', k => k.startsWith('jefe:')]]) {
    const K = keys.filter(F), h = document.createElement('h4'); h.className = 'bsala'; h.style.setProperty('--sc', c); h.innerHTML = `${t}<small>${K.filter(k => B[k]).length} de ${K.length}</small>`; L.append(h);
    for (const k of K) { const got = B[k], [desc, weak] = BESTIARY[k], e = document.createElement('div'); e.className = `ach best${got ? ' ok' : ''}${k.startsWith('jefe:') ? ' jefe' : ''}`; e.style.setProperty('--sc', c); e.innerHTML = `<b>${got ? bestiaryName(k) : k.startsWith('jefe:') ? 'Jefe sin descubrir' : 'Sin descubrir'}</b><span>${got ? desc : bestiaryPista(k)}</span>${got ? `<span class="weak">${weak}</span><i>${num(got)} eliminado${got > 1 ? 's' : ''}</i>` : ''}`; e.prepend(got ? bestiaryIcon(k, true) : bestiarySombra(k)); L.append(e); }
  }
}
function achTab(which) {
  $('tabAch').classList.toggle('on', which === 'ach'); $('tabBest').classList.toggle('on', which === 'best'); $('achList').classList.toggle('bestgrid', which === 'best');
  if (which === 'best') buildBestiary(); else buildAchPanel();
}
// ---------- monumentos: medio transparentes si estás detrás (las torres, la copa del árbol...)
const LM_FADE = { castle: [-220, 220, -520, -140], fort: [-245, 245, -690, -130], fire: [-185, 185, -380, -120], marceline: [-130, 130, -330, -120] };
function landmarkAlpha(w) {
  const F = LM_FADE[w.lm]; let target = 1;
  if (F) { const cx = w.x + w.w / 2, B = w.y + w.h; for (const Q of players) if (!Q.dead && Q.x > cx + F[0] && Q.x < cx + F[1] && Q.y > B + F[2] && Q.y < B + F[3]) { target = 0.4; break; } }
  w.fa = (w.fa === undefined ? 1 : w.fa) + (target - (w.fa === undefined ? 1 : w.fa)) * 0.18;
  return w.fa;
}
