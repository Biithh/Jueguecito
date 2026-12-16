'use strict';
// =============================================================== Kaiju → Godzilla en 3 estilos (se elige en el vestuario)
//  · Godzilla (MonsterVerse): ágil, combo de dos zarpazos y un coletazo. Ulti: explosión atómica y «modo fuego»
//    (Burning Godzilla: grietas de magma y placas naranjas); pulsando Q otra vez durante la ulti suelta el pulso
//    nuclear de «King of the Monsters», una onda lenta que se ve avanzar.
//  · Shin Godzilla: evoluciona con el tiempo de partida. 1.ª forma (se arrastra: cabezazos y coletazos), 2.ª (de pie,
//    más débil y lento: escupe sangre), 3.ª (casi no le hacen daño pero es lentísimo: llamarada por la boca; aliento
//    atómico morado por la boca y la cola a la vez; ulti = rayos morados por la espalda) y 4.ª (muy difícil: de la
//    cola salen mini Godzillas humanoides que atacan).
//  · Godzilla −1.0 (Minus One): regeneración enorme; el aliento atómico tiene una carga en la que las placas suben una a
//    una, y al tocar al primer enemigo hace una macroexplosión. Después se queda 20 s sin regenerar y con la cara quemada.
// Usa RFX (24-rockera.js), KFX y los efectos de 25-kaiju.js (zarpazo, rayo, coletazo, hongo).

const GZ_STYLES = [
  ['mv', 'Godzilla', 'MonsterVerse: ágil, combo de zarpazos que acaba en una cruz. Ulti: explosión atómica y modo fuego; pulsa Q otra vez para el pulso nuclear.'],
  ['shin', 'Shin Godzilla', 'Evoluciona durante la partida: se arrastra (cabezazos), se pone de pie (escupe sangre), se vuelve casi indestructible (aliento y rayos dorsales) y, si aguantas muchísimo, suelta mini Godzillas. Ulti en las dos primeras formas: erupción de branquias.'],
  ['m1', 'Godzilla −1.0', 'Muerde en vez de arañar y se regenera muchísimo. Su aliento estalla en una macroexplosión, pero luego pasa 20 s sin regenerar y con la cara quemada. Ulti: regeneración celular.'],
];
const GZ_X = {};   // estilos añadidos en 110-godzillas.js (Última y Earth): { melee, ab, ult, tick, speed, armor, crack, plate, body, head, beam, gc, ground, air }
const GZ_BLUE = '96,165,250', GZ_ICE = '191,219,254', GZ_FIRE = '251,146,60', GZ_GOLD = '253,224,71', GZ_PURP = '192,132,252', GZ_W = '255,255,255';
const GZ_FORM_T = [0, 75, 180, 660];   // segundos de partida para la 1.ª, 2.ª, 3.ª y 4.ª forma de Shin
function gzStyle() { const s = store('asedio_kaiju_estilo'); return GZ_STYLES.some(q => q[0] === s) ? s : 'mv'; }
const gzOf = Q => (Q && Q.gz) || gzStyle();

// ---------------------------------------------------------------- vestuario: elegir estilo
function gzStyleHtml() {
  const cur = gzStyle();
  return `<div class="ab"><b style="color:#7dd3fc">Estilo</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">${GZ_STYLES.map(([id, nm]) => `<button class="btn${id === cur ? ' primary' : ''}" data-gz="${id}" style="padding:4px 10px">${nm}</button>`).join('')}</div>${GZ_STYLES.find(q => q[0] === cur)[2]}${cur === 'shin' ? `<div style="margin-top:6px"><b style="color:#fca5a5">Forma para probar en la base y el Laboratorio</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">${['Normal (por tiempo)', '1.ª', '2.ª', '3.ª', '4.ª'].map((nm, f) => `<button class="btn${f === gzTestForm() ? ' primary' : ''}" data-gzf="${f}" style="padding:3px 9px">${nm}</button>`).join('')}</div></div>` : ''}</div>`;
}
function gzStyleBind() {
  document.querySelectorAll('[data-gz]').forEach(b => b.addEventListener('click', () => { store('asedio_kaiju_estilo', b.dataset.gz); buildMenu(); }));
  document.querySelectorAll('[data-gzf]').forEach(b => b.addEventListener('click', () => { store('asedio_shin_forma', b.dataset.gzf); buildMenu(); }));
}
function gzTestForm() { const f = +(store('asedio_shin_forma') || 0); return f >= 1 && f <= 4 ? f : 0; }
function gzTesting() { return game && (game.lobby || game.mode === 'lab'); }   // solo en la base y el Laboratorio se puede fijar la forma


// ---------------------------------------------------------------- mejoras, legendaria, C y evoluciones propias de cada estilo
const GZ_KIT = {
  mv: { perks: [
      { id: 'gzm_garras', name: 'Garras de titán', max: 3, desc: '+20 % de daño y +15 % de alcance de los zarpazos.', apply: () => { P.wDmg += 0.2; P.reachMult += 0.15; } },
      { id: 'aliento', name: 'Aliento prolongado', max: 3, desc: 'El rayo atómico dura 1 s más.', apply: () => { P.beamExtra += 1; } },
      { id: 'nucleo', name: 'Núcleo inestable', max: 3, desc: '−20 % de tiempo de espera del rayo atómico.', apply: () => { P.abCdMult *= 0.8; } },
      { id: 'gzm_pulso', name: 'Pulso ampliado', max: 2, desc: 'El pulso nuclear llega un 25 % más lejos.', apply: () => { P.gzPulseR = (P.gzPulseR || 0) + 0.25; } },
      { id: 'gzm_fuego', name: 'Fuego interno', max: 2, desc: 'El modo fuego dura 4 s más.', apply: () => { P.gzFireLong = (P.gzFireLong || 0) + 4; } } ],
    leg: { id: 'leg', name: 'Rey ardiente', desc: 'El modo fuego dura 6 s más y puedes soltar el pulso nuclear dos veces en cada ulti.', apply: () => { P.gzFireLong = (P.gzFireLong || 0) + 6; P.gzPulses = 1; } },
    sec: ['Coletazo', 5, 'Un coletazo giratorio que golpea y aturde a todos alrededor.', () => { H.nova(150, 70, '#22d3ee', 0.5); P.kjTail = game.t; }],
    ab: ['Aliento radiactivo', 'El rayo atómico deja el suelo radiactivo donde apuntas.', () => H.zone(H.aim(300), 120, 50, 4, '#22d3ee')],
    ult: ['Rey de los monstruos', 'La explosión atómica te cura un 30 % y te deja 8 s con +50 % de daño.', () => { H.heal(0.3); H.buff('Dmg', 8, '¡Rey de los monstruos!'); }] },
  shin: { perks: [
      { id: 'gzs_evo', name: 'Evolución acelerada', max: 2, desc: 'Las formas llegan un 25 % antes.', apply: () => { P.gzEvoFast = (P.gzEvoFast || 1) * 0.75; } },
      { id: 'gzs_piel', name: 'Piel endurecida', max: 3, desc: 'Recibes un 10 % menos de daño.', apply: () => { P.gzArm = (P.gzArm || 1) * 0.9; } },
      { id: 'gzs_dorsal', name: 'Más rayos dorsales', max: 2, desc: 'Los rayos dorsales duran 1,5 s más.', apply: () => { P.gzDorsalLong = (P.gzDorsalLong || 0) + 1.5; } },
      { id: 'gzs_sangre', name: 'Sangre ácida', max: 2, desc: 'La sangre y el fuego queman un 50 % más.', apply: () => { P.gzBlood = (P.gzBlood || 1) + 0.5; } },
      { id: 'aliento', name: 'Aliento prolongado', max: 2, desc: 'El aliento atómico dura 1 s más.', apply: () => { P.beamExtra += 1; } } ],
    leg: { id: 'leg', name: 'Forma final', desc: 'La 4.ª forma llega a los 6 minutos y saca un mini Godzilla cada 2 s.', apply: () => { P.gzFinal = true; } },
    sec: ['Rayo de la cola', 6, 'En la 3.ª y 4.ª forma, la cola dispara sola un rayo morado finísimo al enemigo más cercano. Antes, las branquias sueltan vapor que quema y frena.', () => gzSecShin()],
    ab: ['Llamarada previa', 'Al usar la habilidad escupes antes una llamarada que quema.', () => { gzFlameSpray(P); gzFlameSpray(P); coneHit(160, 0.6, 40 * P.wDmg, 10, false).forEach(e => applyDot(e, 14 * P.wDmg * (P.gzBlood || 1), 3, '#f97316')); }],
    ult: ['Furia de Tokio', 'Los rayos dorsales duran 2 s más y salen el doble.', () => { P.gzDorsalBoost = true; }] },
  m1: { perks: [
      { id: 'gz1_regen', name: 'Regeneración atómica', max: 3, desc: 'Te regeneras un 30 % más rápido.', apply: () => { P.gzRegenMul = (P.gzRegenMul || 1) + 0.3; } },
      { id: 'gz1_boca', name: 'Mandíbula de acero', max: 3, desc: '+25 % de daño de los mordiscos.', apply: () => { P.wDmg += 0.25; } },
      { id: 'gz1_boom', name: 'Macroexplosión', max: 2, desc: 'La explosión del aliento es un 20 % más grande.', apply: () => { P.gzBoomR = (P.gzBoomR || 0) + 0.2; } },
      { id: 'gz1_placas', name: 'Placas rápidas', max: 2, desc: 'Las placas suben un 20 % más deprisa (carga más corta).', apply: () => { P.gzChargeMul = (P.gzChargeMul || 1) * 0.8; } },
      { id: 'gz1_quema', name: 'Piel que sana', max: 2, desc: 'La cara quemada dura 5 s menos.', apply: () => { P.gzBurnCut = (P.gzBurnCut || 0) + 5; } } ],
    leg: { id: 'leg', name: 'Bomba de Ginza', desc: 'La macroexplosión hace un 50 % más de daño y deja el suelo radiactivo 6 s.', apply: () => { P.gzGinza = true; } },
    sec: ['Embestida marina', 5, 'Embiste hacia delante arrollando a todos, como entre los barcos.', () => gzSecM1()],
    ab: ['Lluvia negra', 'Tras la macroexplosión cae lluvia negra que quema a los que se quedan dentro.', () => { P.gzBlackRain = true; }],
    ult: ['Carne nueva', 'La regeneración celular también te deja 3 s invencible.', () => { P.gzShieldUlt = true; }] },
};
Object.defineProperties(EVO.kaiju, { sec: { get: () => GZ_KIT[gzOf(P)].sec, configurable: true }, ab: { get: () => GZ_KIT[gzOf(P)].ab, configurable: true }, ult: { get: () => GZ_KIT[gzOf(P)].ult, configurable: true } });
function gzPerks(st) {   // lista de mejoras de Kaiju para un estilo: propias, evoluciones y la legendaria
  const K = GZ_KIT[st], c = CHARS.find(q => q.id === 'kaiju'), L = K.perks.map(q => Object.assign({ tier: 2 }, q));
  L.push({ id: 'evo_ab', tier: EVO_TIER.kaijuab || 2, max: 1, kind: 'Habilidad', name: K.ab[0], desc: `Mejora «${c.ability.name}»: ${K.ab[1]}`, apply: () => { P.evoAb = true; } });
  L.push({ id: 'evo_sec', tier: EVO_TIER.kaijusec || 2, max: 1, kind: 'Nueva habilidad', name: K.sec[0], desc: `Nueva habilidad con la tecla <b>C</b> (cada ${K.sec[1]} s): ${K.sec[2]}`, apply: () => { P.evoSec = true; P.secCd = 0; } });
  L.push({ id: 'evo_ult', tier: EVO_TIER.kaijuult || 4, max: 1, kind: 'Ulti', name: K.ult[0], desc: `Mejora la ulti: ${K.ult[1]}`, apply: () => { P.evoUlt = true; } });
  L.push(Object.assign({ tier: 3, max: 1 }, K.leg));
  return L;
}
function gzSecShin() {
  if ((P.gzForm || 1) >= 3) {
    const tip = kaijuTailTip(), n = nearestEnemy(tip.x, tip.y, 900), a = n ? Math.atan2(n.y - tip.y, n.x - tip.x) : P.angle + Math.PI, L = rayClip(tip.x, tip.y, a, 850);
    beamDamage(tip.x, tip.y, a, L, 12, 110 * P.wDmg, false); rfx({ k: 'gzlaser', x: tip.x, y: tip.y, a, L, life: 0.55 }); rkGlow(tip.x, tip.y, 30, 0.2, GZ_PURP); sfx('zap'); return;
  }
  coneHit(140, TAU, 25 * P.wDmg, 30, false).forEach(e => { applyDot(e, 10 * P.wDmg * (P.gzBlood || 1), 3, '#f87171'); e.slow = Math.max(e.slow || 0, 0.5); });
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14; rfx({ k: 'gzsteam', x: P.x + Math.cos(a) * 14, y: P.y + Math.sin(a) * 14, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, drag: 0.15, life: rand(0.7, 1.1), s: rand(14, 22) }); }
  sfx('smoke');
}
function gzSecM1() {
  H.charge(320, 70, '#bae6fd');
  for (let i = 0; i < 8; i++) later(i * 0.05, () => { const a = P.angle + Math.PI + rand(-0.6, 0.6); rfx({ k: 'gzsteam', x: P.x, y: P.y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, drag: 0.2, life: 0.8, s: rand(12, 18), foam: 1 }); });   // estela de espuma
}

// ---------------------------------------------------------------- estado por estilo
function gzInit(Q) { Q.gz = Q === me || !Q.skinReq || !GZ_STYLES.some(q => q[0] === Q.skinReq) ? gzStyle() : Q.skinReq; Q.perks = gzPerks(Q.gz); Q.gzT = 0; Q.gzForm = 1; Q.gzBurn = 0; Q.gzPulse = 0; Q.gzCombo = 0; Q.gzDorsal = 0; Q.gzMiniT = 3; Q.r = Q.c.r * (GZ_X[Q.gz] && GZ_X[Q.gz].hit || 1); }
function gzSpeed(Q) { const s = gzOf(Q); if (GZ_X[s]) return GZ_X[s].speed(Q); return s === 'mv' ? 1.3 : s === 'm1' ? 1.1 : [0, 0.9, 0.8, 0.45, 0.45][Q.gzForm || 1]; }
function gzArmor(Q) { const s = gzOf(Q); if (GZ_X[s]) return GZ_X[s].armor(Q); return s === 'm1' ? (Q.gzRegen > 0 ? 0.55 : 1.1) : s === 'shin' ? [0, 1, 1.15, 0.3, 0.3][Q.gzForm || 1] * (Q.gzArm || 1) : 1; }
function gzTick(dt) {
  const s = gzOf(P);
  if (GZ_X[s] && GZ_X[s].tick) GZ_X[s].tick(dt);
  if (s === 'm1') {
    if (P.gzBurn > 0) P.gzBurn = Math.max(0, P.gzBurn - dt);
    else if (P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.035 * (P.gzRegenMul || 1) * (P.gzRegen > 0 ? 3 : 1) * dt);   // regeneración enorme
    if (P.gzRegen > 0) P.gzRegen = Math.max(0, P.gzRegen - dt);
    gzM1BeamTick();
  }
  if (s === 'shin') {
    if (!game.lobby) P.gzT = (P.gzT || 0) + dt;
    const tf = gzTesting() ? gzTestForm() : 0;
    if (tf && P.gzForm !== tf) { P.gzForm = tf; P.gzT = GZ_FORM_T[tf - 1]; }   // forma elegida en el vestuario para probarla
    const k = P.gzEvoFast || 1, T4 = P.gzFinal ? Math.min(360, GZ_FORM_T[3] * k) : GZ_FORM_T[3] * k;
    const f = tf ? tf : P.gzT >= T4 ? 4 : P.gzT >= GZ_FORM_T[2] * k ? 3 : P.gzT >= GZ_FORM_T[1] * k ? 2 : 1;
    if (f > (P.gzForm || 1)) gzEvolve(f);
    if (P.gzDorsal > 0) gzDorsalTick(dt);
    if (P.gzPools && P.gzPools.length) gzPoolsTick(dt);
    if (P.gzForm >= 4) { P.gzMiniT -= dt; if (P.gzMiniT <= 0) { P.gzMiniT = P.gzFinal ? 2 : 3; if (allies.filter(a => a.gzMini && a.hp > 0).length < 5) gzSpawnMini(); } }
  }
}
function gzEvolve(f) {
  P.gzForm = f; P.hurtCd = Math.max(P.hurtCd, 1);
  const names = ['', '', 'Segunda forma: se pone de pie', 'Tercera forma: casi indestructible', 'Cuarta forma: la cola se abre'];
  cutin('¡EVOLUCIÓN!', names[f]); game.shake = Math.max(game.shake, 14); game.flash = Math.max(game.flash, 0.2);
  rkGlow(P.x, P.y, 160, 0.5, f >= 3 ? '239,68,68' : '248,113,113'); rkRing(P.x, P.y, P.r, 170, 0.6, 10, '127,29,29', 0);
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; rkChunk(P.x, P.y, a, rand(120, 260), i % 2 ? '#7a3b2e' : '#3b1d17'); }   // se le cae la piel vieja
  for (let i = 0; i < 10; i++) kjDust(P.x + rand(-30, 30), P.y + rand(-30, 30), 36, 1.4);
  sfx('ult', 'kaiju');
}

// ---------------------------------------------------------------- básico (clic)
function gzMelee() {   // meleeSwing ya ha comprobado y puesto la espera
  const c = P.c, s = gzOf(P), R = c.reach * P.reachMult, base = c.dmg * P.wDmg;
  P.swing = -P.swing; stats.shots++; P.recoil = 1;
  if (GZ_X[s] && GZ_X[s].melee) return GZ_X[s].melee(R, base);
  if (s === 'shin') {
    const f = P.gzForm || 1;
    if (f === 1) {   // se arrastra: solo cabezazos (sin garras ni cola)
      const hits = coneHit(R * 0.8, 1.1, base, c.knock * 1.4, false); rfx({ k: 'gzbutt', o: P, a: P.angle, x: P.x, y: P.y, life: 0.25 });
      for (const e of hits) { rkGlow(e.x, e.y, 30, 0.12, '248,113,113'); kjDust(e.x, e.y, 18, 0.5); }
      sfx('punch'); return true;
    }
    if (f === 2) {   // de pie, sin garras: escupe sangre
      P.fireCd *= 1.15; const hits = coneHit(R * 1.05, 0.9, base * 0.75, 6, false); hits.forEach(e => applyDot(e, 10 * P.wDmg * (P.gzBlood || 1), 3, '#b91c1c'));
      gzBloodSpray(P, 14, 1); sfx('punch'); return true;
    }
    P.fireCd *= 1.5; const hits = coneHit(R * 1.35, 0.7, base * 1.3, 10, false); hits.forEach(e => applyDot(e, 14 * P.wDmg * (P.gzBlood || 1), 3, '#f97316'));   // 3.ª y 4.ª forma: llamarada corta
    gzFlameSpray(P); sfx('flame'); return true;
  }
  if (s === 'm1') {   // Minus One: mordiscos (las mandíbulas se cierran sobre el mob)
    const hits = coneHit(R * 0.85, 0.9, base * 1.15, c.knock, false), a = P.angle, d = R * 0.6;
    rfx({ k: 'gzbite', x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, a, s: 22, life: 0.3 });
    for (const e of hits) { rkSparks(e.x, e.y, 3, 200, '226,232,240', a, 0.8); rkGlow(e.x, e.y, 26, 0.1, GZ_ICE); }
    if (hits.length) game.shake = Math.max(game.shake, 3); sfx('claw'); return true;
  }
  const cross = (P.gzCombo = (P.gzCombo + 1) % 3) === 0;   // MonsterVerse: zarpazo, zarpazo y doble zarpazo en cruz
  coneHit(R * (cross ? 1.1 : 1), c.arc, base * (cross ? 1.3 : 1), c.knock * (cross ? 1.6 : 1), false);
  for (const fl of cross ? [1, -1] : [P.swing]) slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: c.arc, range: R * (cross ? 1.1 : 1), t: 0, life: cross ? 0.26 : 0.2, style: 'claw', flip: fl, follow: true });
  if (cross) { game.shake = Math.max(game.shake, 5); rfx({ k: 'gzx', o: P, a: P.angle, R, x: P.x, y: P.y, life: 0.3 }); }
  sfx('claw'); return true;
}
function gzBloodSpray(Q, n, big) { const mx = Q.x + Math.cos(Q.angle) * (Q.r + 4), my = Q.y + Math.sin(Q.angle) * (Q.r + 4); for (let i = 0; i < (OPT.fx === 'bajo' ? n / 2 : n); i++) { const a = Q.angle + rand(-0.45, 0.45) * (big ? 1 : 2.5), v = rand(160, 340); rfx({ k: 'gzblood', x: mx, y: my, z: 6, vz: rand(40, 120), g: 500, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.2, life: rand(0.5, 0.8), s: rand(2, 4) }); } }
function gzFlameSpray(Q) { const mx = Q.x + Math.cos(Q.angle) * (Q.r + 6), my = Q.y + Math.sin(Q.angle) * (Q.r + 6); for (let i = 0; i < (OPT.fx === 'bajo' ? 6 : 12); i++) { const a = Q.angle + rand(-0.32, 0.32), v = rand(220, 380); rfx({ k: 'gzfire', x: mx, y: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 0.08, life: rand(0.3, 0.5), s: rand(8, 14), smoke: i % 3 === 0 }); } }

// ---------------------------------------------------------------- habilidad (clic derecho)
function gzAbility() {
  const s = gzOf(P), base = { phase: 'charge', ang: P.angle, tailAng: P.angle + Math.PI, tick: 0, len: 0, eye: P.r + 4, taper: 140 };
  if (GZ_X[s] && GZ_X[s].ab) { GZ_X[s].ab(base); return; }
  if (s === 'shin') {
    const f = P.gzForm || 1;
    if (f <= 2) {   // aún no tiene aliento: chorro de sangre por las branquias alrededor
      const R = f === 1 ? 120 : 150; coneHit(R, TAU, 35 * P.wDmg, 40, false).forEach(e => { applyDot(e, 12 * P.wDmg, 4, '#b91c1c'); e.slow = Math.max(e.slow || 0, 0.5); });
      for (let k = 0; k < 4; k++) { const a = P.angle; P.angle = a + k * Math.PI / 2; gzBloodSpray(P, 10, 0); P.angle = a; }
      rkRing(P.x, P.y, P.r, R, 0.4, 8, '185,28,28', 0); sfx('punch'); return;
    }
    if (P.gzDorsal > 0) return;   // mientras dispara por la espalda no puede abrir la boca
    P.breath = Object.assign(base, { t: 2.2, total: 2.2, pal: 'purple', wide: 0.22, tail: true, shin: true, fireT: 3 });
    sfx('charge', 2.2); return;
  }
  if (s === 'm1') { const T = 2.6 * (P.gzChargeMul || 1); P.breath = Object.assign(base, { t: T, total: T, m1: true, fireT: 1.1, wide: 0.8 }); sfx('charge', T); return; }
  P.breath = Object.assign(base, { t: 1.6, total: 1.6 }); sfx('charge', 1.6);
}

// ---------------------------------------------------------------- ulti
function gzUltAgain() {   // Q durante la ulti del Godzilla del MonsterVerse: pulso nuclear
  if (gzOf(P) !== 'mv' || !(P.redMode > 0) || !(P.gzPulse >= 1)) return false;
  P.gzPulse--; Fulgor.cast(P,2); const R = 420 * (1 + (P.gzPulseR || 0));
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d > R + e.r) continue; const k = 1 - d / (R * 1.4); later(d / R * 0.9, () => { if (e.dead) return; damageEnemy(e, 180 * P.wDmg * Math.max(0.4, k)); if (e.type !== 'jefe') { e.x += dx / d * 120; e.y += dy / d * 120; } stun(e, 0.8); }); }   // la onda llega a cada uno cuando pasa
  rfx({ k: 'gzpulse', x: P.x, y: P.y, R, life: 1.4 }); rkGlow(P.x, P.y, 200, 0.5, GZ_FIRE); game.flash = Math.max(game.flash, 0.35); game.shake = Math.max(game.shake, 20);
  cutin('¡PULSO NUCLEAR!', ''); sfx('nuke'); return true;
}
function gzUlt() {   // devuelve true si la ulti es propia de un estilo; si no, sigue la explosión atómica de siempre
  const s = gzOf(P);
  if (GZ_X[s] && GZ_X[s].ult) { GZ_X[s].ult(); return true; }
  if (s === 'shin' && (P.gzForm || 1) >= 3) { P.gzDorsal = 5 + (P.gzDorsalLong || 0) + (P.gzDorsalBoost ? 2 : 0); P.gzDorsalT = 0; P.breath = null; game.shake = Math.max(game.shake, 12); cutin('¡RAYOS DORSALES!', ''); sfx('beam', 5); return true; }
  if (s === 'shin') { gzGillsUlt(); return true; }
  if (s === 'm1') { gzRegenUlt(); return true; }
  P.gzPulse = 1 + (P.gzPulses || 0); const Q = P; later(0.05, () => { Q.redMode += Q.gzFireLong || 0; }); return false;   // MonsterVerse: explosión atómica + modo fuego (y luego el pulso)
}
function gzGillsUlt() {   // Shin 1.ª y 2.ª: erupción de las branquias en 3 oleadas; deja charcos de sangre que queman y frenan
  cutin('¡ERUPCIÓN DE BRANQUIAS!', ''); P.gzPools = [];
  for (let w = 0; w < 3; w++) later(w * 0.45, () => {
    const R = 140 + w * 70; coneHit(R, TAU, 45 * P.wDmg, 60, false).forEach(e => { applyDot(e, 14 * P.wDmg, 4, '#b91c1c'); e.slow = Math.max(e.slow || 0, 0.5); });
    for (let k = 0; k < 6; k++) { const a = Math.random() * TAU, d = rand(R * 0.4, R), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; P.gzPools.push({ x, y, r: rand(36, 54), t: 6 }); kfx({ k: 'gzpool', x, y, r: 0, rr: rand(36, 54), life: 6, seed: Math.random() * 9 }); }
    for (let k = 0; k < 8; k++) { const a0 = P.angle; P.angle = a0 + k * TAU / 8; gzBloodSpray(P, 8, 0); P.angle = a0; }
    rkRing(P.x, P.y, P.r, R, 0.45, 10, '153,27,27', 0); game.shake = Math.max(game.shake, 8); sfx('punch');
  });
}
function gzPoolsTick(dt) {
  P.gzPoolT = (P.gzPoolT || 0) - dt;
  for (const q of P.gzPools) q.t -= dt;
  P.gzPools = P.gzPools.filter(q => q.t > 0);
  if (P.gzPoolT > 0) return; P.gzPoolT = 0.3;
  for (const q of P.gzPools) for (const e of enemies) if (!e.dead && d2(e.x, e.y, q.x, q.y) < (q.r + e.r) ** 2) { damageEnemy(e, 10 * P.wDmg); e.slow = Math.max(e.slow || 0, 0.4); }
}
function gzRegenUlt() {   // Minus One: regeneración celular (la carne burbujea y vuelve a crecer)
  cutin('¡REGENERACIÓN CELULAR!', ''); P.hp = P.maxHp; P.gzBurn = 0; P.gzRegen = 8; if (P.gzShieldUlt) P.shield = Math.max(P.shield || 0, 3);
  coneHit(230, TAU, 70 * P.wDmg, 140, true).forEach(e => stun(e, 0.8));
  rkRing(P.x, P.y, P.r, 230, 0.55, 12, GZ_ICE, 0); rkGlow(P.x, P.y, 150, 0.4, '244,114,182'); game.shake = Math.max(game.shake, 12);
  for (let i = 0; i < 18; i++) { const o = rfx({ k: 'gzcell', o: P, a: Math.random() * TAU, d: rand(6, 20), s: rand(3, 7), life: rand(0.8, 1.4) }); o.t = -rand(0, 0.6); }
  sfx('ult', 'kaiju');
}
function gzDorsalTick(dt) {   // Shin: decenas de rayos morados finos que salen de las placas de la espalda
  P.gzDorsal -= dt; P.gzDorsalT -= dt;
  while (P.gzDorsalT <= 0) {
    P.gzDorsalT += 0.09;
    for (let k = 0; k < (P.gzDorsalBoost ? 6 : 3); k++) {
    const list = enemies.filter(e => !e.dead && onScreen(e, -20)), e = list.length && Math.random() < 0.75 ? list[Math.floor(Math.random() * list.length)] : null;
    const a = e ? Math.atan2(e.y - P.y, e.x - P.x) + rand(-0.06, 0.06) : Math.random() * TAU, sx = P.x - Math.cos(P.angle) * rand(0, 16) + rand(-6, 6), sy = P.y - Math.sin(P.angle) * rand(0, 16) + rand(-6, 6), L = rayClip(sx, sy, a, 900);
    beamDamage(sx, sy, a, L, 12, 22 / 3 * P.wDmg, false);   // 3 rayos a la vez con el mismo daño total que antes
    rfx({ k: 'gzdorsal', x: sx, y: sy, a, L, life: 0.3 });
    }
  }
  if (P.gzDorsal <= 0) P.gzDorsal = 0;
}
function gzSpawnMini() {   // 4.ª forma: un mini Godzilla humanoide sale de la punta de la cola
  const a = P.angle + Math.PI, x = P.x + Math.cos(a) * 60, y = P.y + Math.sin(a) * 60, hp = 60 + P.level * 6;
  allies.push({ c: GZMINI, x, y, r: GZMINI.r, hp, maxHp: hp, t: 15, angle: a, fireCd: 0.3, hurtCd: 0, swing: 1, recoil: 0, imp: true, gzMini: true, dmgMult: 1 });
  rkGlow(x, y, 40, 0.3, '239,68,68'); for (let i = 0; i < 8; i++) rfx({ k: 'gzblood', x, y, z: 4, vz: rand(60, 140), g: 500, vx: rand(-90, 90), vy: rand(-90, 90), drag: 0.2, life: 0.6, s: 2.5 });
}
const GZMINI = { id: 'gzmini', name: 'Mini Godzilla', kind: 'melee', style: 'claw', color: '#f87171', body: '#2a1a17', r: 11, hp: 60, speed: 230, dmg: 16, fireRate: 1.6, reach: 48, arc: 1.4, knock: 8 };

// ---------------------------------------------------------------- Godzilla −1.0: macroexplosión al tocar al primer enemigo
function gzM1BeamTick() {
  const b = P.breath; if (!b || !b.m1 || b.phase !== 'fire' || b.boomed) return;
  const e0 = b.eye || 14, ox = P.x + Math.cos(b.ang) * e0, oy = P.y + Math.sin(b.ang) * e0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), W = beamWidthNow() * (b.wide || 1) * 0.5;
  let best = null, bd = b.len;
  for (const e of enemies) { if (e.dead) continue; const dx = e.x - ox, dy = e.y - oy, al = dx * ux + dy * uy; if (al < 0 || al > bd) continue; if (Math.abs(dx * -uy + dy * ux) < W + e.r) { bd = al; best = e; } }
  const full = b.len >= (b.maxLen || 950) - 5 || b.t < b.total - 0.6;
  if (!best && !full) return;
  b.boomed = true; const x = best ? best.x : ox + ux * b.len, y = best ? best.y : oy + uy * b.len, R = 250 * (1 + (P.gzBoomR || 0)), Q = P;
  b.t = Math.min(b.t, 0.35); P.gzBurn = Math.max(0, 20 - (P.gzBurnCut || 0)); P.gzBurnT = game.t;
  rfx({ k: 'gzm1mark', x, y, life: 0.6 }); rkGlow(x, y, 60, 0.6, GZ_ICE);   // el punto del impacto se hincha un instante…
  later(0.55, () => withPlayer(Q, () => {   // …y estalla
    const mult = (P.gzGinza ? 1.5 : 1) * P.wDmg;
    for (const e of enemies) if (!e.dead && d2(e.x, e.y, x, y) < (R + e.r) ** 2) { const d = Math.hypot(e.x - x, e.y - y) || 1; damageEnemy(e, (e.type === 'jefe' ? 600 : 520) * mult); if (!e.dead && e.type !== 'jefe') { e.x += (e.x - x) / d * 90; e.y += (e.y - y) / d * 90; } }
    gzMacroBoom(x, y, R);
    if (P.gzGinza) zones.push({ type: 'rad', x, y, r: R * 0.8, t: 0, life: 6, tick: 0, dps: 35 });
    if (P.gzBlackRain) H.zone({ x, y }, R * 0.7, 30, 5, '#1f2937');
  }));
}
function gzMacroBoom(x, y, R) {
  rfx({ k: 'gzmacro', x, y, R, life: 2.4 }); kfx({ k: 'gzcrater', x, y, r: R * 0.55, life: 8, rot: Math.random() * TAU }); kfx({ k: 'nuke', x, y, life: 3.4, blue: 1 });   // hongo nuclear (dibujo de 25-kaiju.js, en azul)
  rkGlow(x, y, R * 1.3, 0.6, GZ_ICE); rkGlow(x, y, R * 0.6, 0.35, GZ_W); rkSparks(x, y, 20, 520, GZ_ICE);
  for (let i = 0; i < 18; i++) rkChunk(x, y, Math.random() * TAU, rand(200, 420), i % 2 ? '#44403c' : '#57534e');
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; kjDust(x + Math.cos(a) * R * 0.4, y + Math.sin(a) * R * 0.4, 50, 2.2, Math.cos(a) * 160, Math.sin(a) * 160); }
  game.flash = Math.max(game.flash, 0.6); game.shake = Math.max(game.shake, 26); sfx('nuke');
}

// ---------------------------------------------------------------- Shin: cola suelta como un fideo y defensa por delante
function gzNoodle(x, y, a, t, Q, upd) {   // cola larga y floja: una onda la recorre y se queda atrás al girar
  if (Q && upd) { if (Q._gzLagA === undefined) Q._gzLagA = a; Q._gzLagA += angDiff(a, Q._gzLagA) * 0.07; }
  const lag = Q && Q._gzLagA !== undefined ? angDiff(a, Q._gzLagA) : 0, n = 14, L = 4.6, pts = [];
  let ang = a + Math.PI, px = x - Math.cos(a) * 9, py = y - Math.sin(a) * 9; pts.push({ x: px, y: py });
  for (let i = 1; i <= n; i++) { const k = i / n; ang += Math.sin(t * 3.1 - i * 0.55) * 0.3 * (0.3 + k) - lag * 0.16 * (0.4 + k); px += Math.cos(ang) * L; py += Math.sin(ang) * L; pts.push({ x: px, y: py }); }
  return pts;
}
function gzTailTip(Q) { const K = Q.r / 14, p = gzNoodle(0, 0, Q.angle, game.t, Q, false), tp = p[p.length - 1]; return { x: Q.x + tp.x * K, y: Q.y + tp.y * K }; }
function gzBackOnly(Q, b) {   // devuelve true si la bala rebota (le da por delante o por los lados)
  if (gzOf(Q) !== 'shin' || (Q.gzForm || 1) < 3) return false;
  const along = (b.x - Q.x) * Math.cos(Q.angle) + (b.y - Q.y) * Math.sin(Q.angle);
  if (along < -Q.r * 0.25) return false;   // por la espalda sí le duele
  rkSparks(b.x, b.y, 4, 200, '252,165,165'); rkGlow(b.x, b.y, 18, 0.12, '248,113,113'); return true;
}
// ---------------------------------------------------------------- dibujo de la ficha (tamaño base r = 14)
function gzPlate(x, y, ang, s, fill, line, glow, gc, up) {   // placa dorsal en forma de hoja dentada, vista desde arriba
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (up) ctx.scale(1 + up * 0.5, 1 + up * 0.5);
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow; ctx.drawImage(rkGlowSpr(gc), -s * 2.6, -s * 2.6, s * 5.2, s * 5.2); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(s * 1.5, 0); ctx.lineTo(s * 0.4, -s * 0.5); ctx.lineTo(s * 0.55, -s * 1.05); ctx.lineTo(-s * 0.2, -s * 0.55); ctx.lineTo(-s * 0.9, -s * 0.7); ctx.lineTo(-s * 0.6, 0); ctx.lineTo(-s * 0.9, s * 0.7); ctx.lineTo(-s * 0.2, s * 0.55); ctx.lineTo(s * 0.55, s * 1.05); ctx.lineTo(s * 0.4, s * 0.5); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 1.1, -s * 0.05); ctx.lineTo(s * 0.3, -s * 0.45); ctx.lineTo(s * 0.4, -s * 0.85); ctx.lineTo(-s * 0.2, -s * 0.4); ctx.lineTo(-s * 0.5, -s * 0.05); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();   // cara iluminada (luz de arriba a la izquierda)
  ctx.beginPath(); ctx.moveTo(s * 1.1, s * 0.05); ctx.lineTo(s * 0.4, s * 0.85); ctx.lineTo(-s * 0.5, s * 0.05); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();   // cara en sombra
  ctx.restore();
}
function gzThorn(x, y, ang, s, fill, line, glow, gc, up) {   // placa de Minus One: espina alta y dentada como una astilla de hueso, con un hueco en la base
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (up) ctx.scale(1 + up * 0.5, 1 + up * 0.5);
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow; ctx.drawImage(rkGlowSpr(gc), -s * 2.6, -s * 2.6, s * 5.2, s * 5.2); ctx.restore(); }
  const half = [[s * 0.55, s * 0.32], [s * 0.75, s * 0.95], [-s * 0.05, s * 0.48], [-s * 0.2, s * 1.2], [-s * 0.75, s * 0.45], [-s * 1.15, s * 0.62], [-s * 0.95, 0]];
  ctx.beginPath(); ctx.moveTo(s * 1.8, 0); for (const [u, v] of half) ctx.lineTo(u, -v); for (let i = half.length - 2; i >= 0; i--) ctx.lineTo(half[i][0], half[i][1]); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 1.5, -s * 0.04); ctx.lineTo(s * 0.5, -s * 0.28); ctx.lineTo(s * 0.62, -s * 0.8); ctx.lineTo(-s * 0.1, -s * 0.4); ctx.lineTo(-s * 0.6, -s * 0.05); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();   // cara iluminada
  ctx.beginPath(); ctx.moveTo(s * 1.5, s * 0.04); ctx.lineTo(s * 0.6, s * 0.85); ctx.lineTo(-s * 0.6, s * 0.05); ctx.closePath(); ctx.fillStyle = 'rgba(60,40,20,.3)'; ctx.fill();   // cara en sombra (pardo)
  ctx.beginPath(); ctx.ellipse(-s * 0.35, 0, s * 0.32, s * 0.15, 0, 0, TAU); ctx.fillStyle = 'rgba(20,14,10,.75)'; ctx.fill();   // hueco en la base
  ctx.restore();
}
// silueta de cada Godzilla (Shin y Earth usan la de siempre): tw/tl tronco, tail grosor de la cola, tk cola más larga,
// leg muslos, arm grosor del brazo, claw largo de las garras, ps tamaño de las placas, head forma de la cabeza
const GZ_SH = {
  mv: { tw: 14, tl: 14.5, tail: 12.5, tk: 1, leg: [7, 5.8, 9.5], arm: 6.5, claw: 4.5, ps: 1.12, head: 'square' },
  m1: { tw: 12, tl: 14, tail: 10.5, tk: 1.05, leg: [7.8, 6.2, 9], arm: 5, claw: 5, ps: 1.2, head: 'brow' },
  ult: { tw: 10.5, tl: 15.5, tail: 11, tk: 1.3, leg: [9.5, 7.2, 10.5], arm: 5, claw: 6.5, ps: 1, head: 'long' },
};
function gzMix(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; }
const GZ_LOOK = {   // colores de cada estilo y forma
  mv: { body: '#2f3338', dark: '#16181b', plate: '#c9cdd2', pline: '#3b3f45', glow: '#9fd3ff', gc: GZ_BLUE, eye: '#fbbf24' },
  fire: { body: '#2a1a14', dark: '#0f0805', plate: '#fdba74', pline: '#7c2d12', glow: '#fff7ed', gc: GZ_FIRE, eye: '#fde68a' },
  m1: { body: '#2b2f33', dark: '#111315', plate: '#ebe5d6', pline: '#5b4a3a', glow: '#e0f2fe', gc: GZ_ICE, eye: '#e2e8f0' },   // piel casi negra y espinas color hueso
  s1: { body: '#7a6243', dark: '#3d2c1a', plate: '#a08060', pline: '#4a3826', glow: '#e9d5ff', gc: GZ_PURP, eye: '#f8fafc' },
  s2: { body: '#8c4536', dark: '#4a1f17', plate: '#b5654f', pline: '#4a1f17', glow: '#e9d5ff', gc: GZ_PURP, eye: '#f8fafc' },
  s3: { body: '#2a1a17', dark: '#0d0706', plate: '#3a2420', pline: '#120807', glow: '#f5d0fe', gc: GZ_PURP, eye: '#fef2f2' },
};
function gzSkin(s, x, y, a, L) {   // textura propia: agallas (MonsterVerse), piel de queloide con tonos pardos (Minus One), escamas (Última)
  const g = ctx, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, P2 = (u, v) => [x + ca * u + px * v, y + sa * u + py * v];
  g.save();
  if (s === 'mv') {   // agallas a los lados del cuello
    g.strokeStyle = 'rgba(8,10,12,.85)'; g.lineWidth = 1; g.lineCap = 'round';
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const [x0, y0] = P2(6 + k * 1.8, sd * 7.5), [x1, y1] = P2(7.2 + k * 1.8, sd * 10); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x - ca * 2, y - sa * 2, 10, 9, a, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
  } else if (s === 'm1') {   // queloide: bultos claros y surcos, y los costados pardos
    g.strokeStyle = 'rgba(122,98,72,.38)'; g.lineWidth = 2; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x - ca * 1.5, y - sa * 1.5, 12.6, 10.6, a, sd > 0 ? 0.5 : Math.PI + 0.5, sd > 0 ? Math.PI - 0.5 : TAU - 0.5); g.stroke(); }
    for (let k = 0; k < 16; k++) { const [bx, by] = P2((skHash(k, 21) - 0.5) * 22, (skHash(k, 23) - 0.5) * 18), r = 0.7 + skHash(k, 25) * 1.1; g.fillStyle = k % 3 ? 'rgba(110,116,122,.55)' : 'rgba(10,10,12,.5)'; g.beginPath(); g.arc(bx, by, r, 0, TAU); g.fill(); }
  } else if (s === 'ult') {   // escamas gruesas en filas
    g.strokeStyle = 'rgba(160,175,195,.28)'; g.lineWidth = 0.8;
    for (let r2 = -2; r2 <= 2; r2++) for (let k = -3; k <= 2; k++) { const [bx, by] = P2(k * 4 + (r2 % 2) * 2, r2 * 3.6); g.beginPath(); g.arc(bx, by, 1.8, a + Math.PI * 0.35, a + Math.PI * 1.65); g.stroke(); }
  }
  g.restore();
}
function gzHeadMV(hx, hy, a, L, fill) {   // MonsterVerse: cabeza pequeña, cuadrada y chata, de oso
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-4, -6.2); ctx.lineTo(4.5, -5.4); ctx.quadraticCurveTo(7.8, -4.8, 7.8, 0); ctx.quadraticCurveTo(7.8, 4.8, 4.5, 5.4); ctx.lineTo(-4, 6.2); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = L.dark; ctx.lineWidth = 2; ctx.stroke();
  hrect(3.4, -3.4, 4, 6.8, 'rgba(0,0,0,.3)', null, 0, 1.5);   // hocico chato
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(-3, -5, 6, 2.2);   // frente plana
  ctx.restore();
}
function gzHeadM1(hx, hy, a, L, fill) {   // Minus One: cabeza más pequeña y redonda, mandíbula fuerte con dientes que asoman
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  hell(0.5, 0, 7, 5.4, 0, fill, L.dark, 2); hell(4.2, 0, 3.4, 3.4, 0, 'rgba(0,0,0,.3)');
  ctx.fillStyle = '#e7e2d6'; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(3.2 + k * 1.4, sd * 3.2); ctx.lineTo(3.9 + k * 1.4, sd * 4.4); ctx.lineTo(4.6 + k * 1.4, sd * 3.2); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function gzHeadUlt(hx, hy, a, L, fill, t) {   // Última: hocico largo de dinosaurio, ojos muy juntos y la boca enorme llena de dientes
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-3.5, -5.2); ctx.quadraticCurveTo(4, -4.6, 11.5, -2.4); ctx.quadraticCurveTo(13, 0, 11.5, 2.4); ctx.quadraticCurveTo(4, 4.6, -3.5, 5.2); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = L.dark; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#120a08'; ctx.lineWidth = 1.1; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(2, sd * 3.4); ctx.quadraticCurveTo(7, sd * 3.2, 12, sd * 1.2); ctx.stroke(); }   // comisura de la boca
  ctx.fillStyle = '#f1ede4'; for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const u = 3.5 + k * 1.7, v = 3.3 - k * 0.38; ctx.beginPath(); ctx.moveTo(u - 0.6, sd * v); ctx.lineTo(u, sd * (v + 1.3)); ctx.lineTo(u + 0.6, sd * v); ctx.closePath(); ctx.fill(); }   // filas de dientes
  hell(5, 0, 4.5, 1.2, 0, 'rgba(255,255,255,.12)');
  ctx.restore();
}
function gzDraw(c, x, y, a, o) {
  const Q = o.pl, s = gzOf(Q), form = s === 'shin' ? (Q ? Q.gzForm || 1 : 3) : 0, fire = s === 'mv' && o.red, burn = s === 'm1' && Q && Q.gzBurn > 0;
  const dors = s === 'shin' && Q && Q.gzDorsal > 0, L = GZ_LOOK[s === 'shin' ? 's' + Math.min(3, form) : fire ? 'fire' : s], lit = dors ? 1 : o.lit || 0, t = o.t || 0, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
  const tail = s === 'shin' ? gzNoodle(x, y, a, t, Q, true) : kaijuTail(x, y, a, t, o.tailAim), crawl = form === 1, long = crawl ? 1.25 : 1, sh = GZ_SH[s];
  if (sh && sh.tk !== 1) for (const q of tail) { q.x = tail[0].x + (q.x - tail[0].x) * sh.tk; q.y = tail[0].y + (q.y - tail[0].y) * sh.tk; }   // Última: cola larga que barre
  // Retratos: enroscar la cola en el marco sin alterar la trayectoria del combate.
  if (o.curvedPortrait) {
    const n = tail.length - 1, bend = s === 'shin' ? 3.9 : s === 'ult' ? 3.45 : 2.96;
    for (let i = 1; i <= n; i++) {
      const theta = a + Math.PI + bend * (i / n) ** 1.38;
      const len = (s === 'shin' ? 61 : s === 'ult' ? 54 : 47) / n;
      tail[i].x = tail[i-1].x + Math.cos(theta) * len;
      tail[i].y = tail[i-1].y + Math.sin(theta) * len;
    }
  }
  // cola gruesa que se afina
  ctx.lineCap = 'round';
  for (let i = 0; i < tail.length - 1; i++) { const w = s === 'shin' ? Math.max(1.8, (form >= 3 ? 12 : 10) * 1.15 * (1 - i / tail.length)) : (sh ? sh.tail : form >= 3 ? 12 : 10) - i * (sh ? sh.tail * 0.08 : 0.8); ctx.strokeStyle = L.dark; ctx.lineWidth = w + 2.5; ctx.beginPath(); ctx.moveTo(tail[i].x, tail[i].y); ctx.lineTo(tail[i + 1].x, tail[i + 1].y); ctx.stroke(); ctx.strokeStyle = L.body; ctx.lineWidth = w; ctx.stroke(); }
  if (form === 4) { const tp = tail[tail.length - 1]; for (let k = 0; k < 4; k++) { const aa = k * 1.6 + t * 2; hcirc(tp.x + Math.cos(aa) * 3, tp.y + Math.sin(aa) * 3, 2, '#7f1d1d', '#000', 0.6); } }   // cola que se abre en figuras
  // piernas
  for (const sd of [-1, 1]) hell(x - ca * 6 + px * sd * (sh ? sh.leg[2] : 9), y - sa * 6 + py * sd * (sh ? sh.leg[2] : 9), sh ? sh.leg[0] : crawl ? 5 : 6.5, sh ? sh.leg[1] : crawl ? 3.5 : 5, a, L.body, L.dark, 1.5);
  if (s === 'mv') for (const sd of [-1, 1]) hell(x + ca * 4 + px * sd * 10.5, y + sa * 4 + py * sd * 10.5, 6, 5, a, L.body, L.dark, 1.5);   // MonsterVerse: hombros anchos de oso
  // torso (alargado en la 1.ª forma de Shin)
  ctx.beginPath(); ctx.ellipse(x - ca * 1.5, y - sa * 1.5, (sh ? sh.tl : 14) * long, (sh ? sh.tw : 12) * (crawl ? 0.8 : 1), a, 0, TAU); ctx.fillStyle = o.hurtFlash > 0 ? '#fca5a5' : L.body; ctx.fill(); ctx.strokeStyle = L.dark; ctx.lineWidth = 2.5; ctx.stroke();
  shadeBall(x, y, 13);
  const X = GZ_X[s], xc = X && X.crack ? X.crack(Q, t) : null;
  if (X && X.body) X.body(x, y, a, t, Q, L, o);
  if (sh) gzSkin(s, x, y, a, L);
  if (s === 'shin' && form >= 3 || fire || xc) {   // grietas brillantes (magma de Shin, fuego del modo Burning, estilos nuevos)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = fire ? '#fb923c' : xc || '#ef4444'; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 7);
    for (let k = 0; k < 6; k++) { const aa = a + k * 1.05 + 0.3, r0 = 4, r1 = 11; ctx.beginPath(); ctx.moveTo(x + Math.cos(aa) * r0, y + Math.sin(aa) * r0); ctx.lineTo(x + Math.cos(aa + 0.3) * (r0 + r1) / 2, y + Math.sin(aa + 0.3) * (r0 + r1) / 2); ctx.lineTo(x + Math.cos(aa) * r1, y + Math.sin(aa) * r1); ctx.stroke(); }
    ctx.restore();
  }
  if (s === 'shin' && form <= 2) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) hell(x + ca * (6 - k * 3) + px * sd * (10 - k * 0.5), y + sa * (6 - k * 3) + py * sd * (10 - k * 0.5), 2.6, 1.3, a + sd * 0.4, '#dc2626', '#7f1d1d', 0.6);   // branquias rojas
  // brazos y garras (Shin tiene bracitos sin garras que se usen)
  const sw = o.swing || 1, rc = o.recoil || 0, armS = s === 'shin' ? 0.55 : 1, aw = sh ? sh.arm : 5.5, cl = sh ? sh.claw : 4.5;
  if (!crawl) for (const sd of [-1, 1]) {
    const ext = s !== 'shin' && sd === sw ? rc * 7 : 0, hx = x + ca * (11 + ext) + px * sd * 11 * armS, hy = y + sa * (11 + ext) + py * sd * 11 * armS;
    ctx.strokeStyle = L.dark; ctx.lineWidth = aw * armS; ctx.beginPath(); ctx.moveTo(x + ca * 2 + px * sd * 10 * armS, y + sa * 2 + py * sd * 10 * armS); ctx.lineTo(hx, hy); ctx.stroke(); ctx.strokeStyle = L.body; ctx.lineWidth = (aw - 1.5) * armS; ctx.stroke();
    if (s !== 'shin') { ctx.strokeStyle = '#e7e5e4'; ctx.lineWidth = 1.4; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + ca * cl + px * k * 2, hy + sa * cl + py * k * 2); ctx.stroke(); } }
  }
  // placas dorsales: tres filas, de la nuca a la cola; se encienden de la cola a la cabeza al cargar el aliento
  const plates = [];
  const PS = (X && X.plate ? X.plate : 1) * (sh ? sh.ps : 1);
  for (let i = tail.length - 2; i >= 1; i--) plates.push({ x: tail[i].x, y: tail[i].y, s: (1.6 + (tail.length - i) * 0.3) * PS, ang: Math.atan2(tail[i].y - tail[i + 1].y, tail[i].x - tail[i + 1].x), side: 0 });
  for (let k = 0; k < 4; k++) { const d = -10 + k * 4.5; plates.push({ x: x + ca * d, y: y + sa * d, s: ((s === 'm1' ? 5.6 : 4.8) - Math.abs(k - 1.5) * 0.4) * PS, ang: a, side: 0 }); }
  const n = plates.length, side = [];
  for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const d = -8 + k * 5; side.push({ x: x + ca * d + px * sd * 4.2, y: y + sa * d + py * sd * 4.2, s: 2.8, ang: a, i: n - 4 + k }); }
  const rise = s === 'm1' && Q && Q.breath ? lit : 0;   // Minus One: las placas suben al cargar
  const drawP = (p, i) => { const on = lit > 0 && i < lit * n, sh2 = form === 4 || fire ? 0.6 : 0, idle = s === 'ult' ? 0.13 + 0.05 * Math.sin(t * 3 + i) : sh2 * 0.5; ((X && X.plateFn) || (s === 'm1' ? gzThorn : gzPlate))(p.x, p.y, p.ang, p.s, on ? (L.lglow || L.glow) : (fire ? gzMix('#fdba74', '#fff7ed', 0.3 + 0.3 * Math.sin(t * 6 + i)) : L.plate), L.pline, on ? (X && X.scale ? 0.45 : 0.9) : idle, s === 'shin' && Q && (Q.breath || dors) ? GZ_PURP : (L.lgc || L.gc), on ? rise * 0.9 : 0); };   // Última: las aletas brillan en azul siempre
  side.forEach(p => drawP(p, p.i)); plates.forEach(drawP);
  // cabeza (cada estilo con su forma)
  const hx = x + ca * (s === 'mv' ? 12 : 13) * long, hy = y + sa * (s === 'mv' ? 12 : 13) * long, hs = s === 'shin' ? (form === 1 ? 1.05 : 0.8) : 1, hurtC = o.hurtFlash > 0 ? '#fca5a5' : L.body;
  if (s === 'mv') gzHeadMV(hx, hy, a, L, hurtC);
  else if (s === 'm1') gzHeadM1(hx, hy, a, L, hurtC);
  else if (s === 'ult') gzHeadUlt(hx, hy, a, L, hurtC, t);
  else if (X && X.headShape) X.headShape(hx, hy, a, L, hurtC, t);
  else {
    ctx.beginPath(); ctx.ellipse(hx, hy, 7.5 * hs, 6 * hs, a, 0, TAU); ctx.fillStyle = hurtC; ctx.fill(); ctx.strokeStyle = L.dark; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(hx + ca * 4 * hs, hy + sa * 4 * hs, 4.2 * hs, 3.6 * hs, a, 0, TAU); ctx.fillStyle = L.dark; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;   // hocico
  }
  if (burn) { ctx.save(); ctx.beginPath(); ctx.ellipse(hx + ca * 2, hy + sa * 2, 6, 5, a, 0, TAU); ctx.fillStyle = '#0b0705'; ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 0.9; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 9); for (let k = 0; k < 4; k++) { const aa = a + k * 1.6; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(aa) * 5, hy + Math.sin(aa) * 5); ctx.stroke(); } ctx.restore(); }   // cara quemada
  const eyeR = s === 'shin' && form === 1 ? 2.3 : 1.4, eyeW = s === 'mv' ? 4.4 : s === 'ult' ? 1.9 : s === 'm1' ? 3.2 : 3.6, eyeF = s === 'ult' ? 2.5 : 1.5;
  for (const sd of [-1, 1]) { hcirc(hx + ca * eyeF + px * sd * eyeW * hs, hy + sa * eyeF + py * sd * eyeW * hs, eyeR, burn ? '#fb923c' : L.eye, '#000', 0.6); if (eyeR > 2) hcirc(hx + ca * 1.8 + px * sd * 3.6 * hs, hy + sa * 1.8 + py * sd * 3.6 * hs, 0.9, '#000'); }
  if (s === 'm1') for (const sd of [-1, 1]) { ctx.strokeStyle = '#0d0f11'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx + ca * 0.2 + px * sd * 1.6, hy + sa * 0.2 + py * sd * 1.6); ctx.lineTo(hx + ca * 2.6 + px * sd * 4.6, hy + sa * 2.6 + py * sd * 4.6); ctx.stroke(); }   // Minus One: cejas de hueso que le dan cara de enfado
  if (X && X.head) X.head(hx, hy, a, t, Q, L, o);
  if (s === 'shin' && form >= 3 && Q && Q.breath) {   // Shin: la mandíbula de abajo se parte en dos y se abre hacia los lados
    const b = Q.breath, op = b.phase === 'charge' ? Math.min(1, (1 - b.t / b.total) * 1.6) : 1, jx = hx + ca * 3 * hs, jy = hy + sa * 3 * hs;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = op * 0.8; ctx.drawImage(rkGlowSpr(GZ_PURP), jx + ca * 5 - 9, jy + sa * 5 - 9, 18, 18); ctx.restore();
    for (const sd of [-1, 1]) { const aa = a + sd * (0.15 + op * 0.75), ex = jx + Math.cos(aa) * 9 * hs, ey = jy + Math.sin(aa) * 9 * hs, bx = jx + px * sd * 2.5, by = jy + py * sd * 2.5; ctx.beginPath(); ctx.moveTo(bx - ca * 2, by - sa * 2); ctx.lineTo(ex, ey); ctx.lineTo(bx + ca * 2 + px * sd * 2, by + sa * 2 + py * sd * 2); ctx.closePath(); ctx.fillStyle = L.body; ctx.fill(); ctx.strokeStyle = L.dark; ctx.lineWidth = 1; ctx.stroke(); }
  }
  if (o.mouth > 0 && (s === 'mv' || s === 'shin')) { const mx = hx + ca * 7 * hs, my = hy + sa * 7 * hs, gc = s === 'shin' ? GZ_PURP : fire ? GZ_FIRE : L.gc; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const mr = 4 + o.mouth * 12; ctx.drawImage(rkGlowSpr(gc), mx - mr, my - mr, mr * 2, mr * 2); ctx.drawImage(rkGlowSpr(GZ_W), mx - mr * 0.4, my - mr * 0.4, mr * 0.8, mr * 0.8); ctx.restore(); }
  return true;
}
HEROES.gzmini = { head: '#2a1a17', suit: '#2a1a17', line: '#0d0706', fist: '#2a1a17',   // mini Godzilla humanoide: cráneo negro alargado con grietas rojas
  weapon(g) { const b = g.rc * 4; for (const s of [-1, 1]) { hhand(9 + (s === g.swing ? b : 0), s * g.r * 0.7, '#2a1a17', '#7f1d1d', 3); } },
  top(g) { const r = g.r; hell(r * 0.3, 0, r * 0.9, r * 0.55, 0, '#1a0f0d', '#000', 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-r * 0.5, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke(); ctx.restore(); },
  face(g) { const r = g.r; for (const s of [-1, 1]) hcirc(r * 0.7, s * r * 0.25, 1, '#fecaca'); } };

// ---------------------------------------------------------------- efectos en el suelo y en el aire
function gzVis(Q) { const X = Q && Q.c && Q.c.id === 'kaiju' ? GZ_X[gzOf(Q)] : null; return X && X.scale || 1; }   // tamaño de dibujo de cada estilo (Earth es enorme)
function gzK(Q) { return Q.c.r / 14 * gzVis(Q); }   // de unidades del dibujo a píxeles del mundo
const GZ_CH = { mv: GZ_BLUE, shin: GZ_PURP, m1: GZ_ICE, ult: '210,235,255', earth: '125,211,252' };   // color de la carga de cada estilo
function gzChargeRGB(Q) { const s = gzOf(Q); return s === 'mv' && Q.redMode > 0 ? GZ_FIRE : GZ_CH[s] || GZ_ICE; }
const GZ_RINGS = [[12, 12], [28, 18], [46, 15], [66, 24], [88, 20], [112, 30], [140, 26]];   // Última: los 7 anillos (distancia a la boca, radio)
function gzChargeFx(Q, cx, cy) {   // la carga del aliento, como en cada película (debajo del cuerpo; lo de encima va en gzChargeAir)
  const b = Q.breath, prog = 1 - b.t / b.total, s = gzOf(Q), g = ctx, x = Q.x - cx, y = Q.y - cy, ca = Math.cos(Q.angle), sa = Math.sin(Q.angle), K = gzK(Q), k1 = K / 1.857, col = gzChargeRGB(Q), lo = OPT.fx === 'bajo';
  const nLit = Math.floor(Math.min(1, prog / (s === 'm1' ? 0.5 : 0.6)) * 10);
  if (nLit > (Q._gzLit || 0)) {   // cada placa que se enciende, de la cola a la nuca
    const d = 30 - nLit * 4.2, wx = Q.x - ca * d * K, wy = Q.y - sa * d * K;
    rkGlow(wx, wy, (s === 'm1' ? 34 : 22) * k1, 0.18, col);
    if (s === 'm1') { rkSparks(wx, wy, 4, 160, GZ_ICE); game.shake = Math.max(game.shake, 3 + nLit * 0.4); rfx({ k: 'gzclac', x: wx, y: wy - 10, life: 0.4 }); kjDust(wx, wy, 16, 0.5); }   // Minus One: la placa sale de golpe, «¡clac!»
    else if ((s === 'mv' || s === 'earth') && Q._gzLitX !== undefined) rkBolt(Q._gzLitX, Q._gzLitY, wx, wy, 0.15, s === 'earth' ? '224,247,255' : GZ_ICE);   // el chispazo salta de placa en placa
    else if (s === 'ult' && !lo) rkSparks(wx, wy, 3, 90, '230,240,255');
    Q._gzLitX = wx; Q._gzLitY = wy;
  }
  Q._gzLit = nLit;
  g.save(); g.globalCompositeOperation = 'lighter';   // la luz de la espalda en el suelo, que crece con la carga
  const gr = (44 + prog * 46) * K / 1.857 * (1 + 0.05 * Math.sin(game.t * 30)); g.globalAlpha = 0.1 + prog * 0.28; g.drawImage(rkGlowSpr(col), x - ca * 10 * K - gr, y - sa * 10 * K - gr, gr * 2, gr * 2);
  g.restore();
  if (s === 'mv') {   // MonsterVerse: electricidad estática que corre por las placas mientras se encienden
    if (Math.random() < 0.15 + prog * 0.45) { const a = Q.angle + Math.PI + rand(-0.5, 0.5), d = rand(6, 30) * K, a2 = a + rand(-0.6, 0.6), d2 = d + rand(8, 16) * K; rkBolt(Q.x + Math.cos(a) * d, Q.y + Math.sin(a) * d, Q.x + Math.cos(a2) * d2, Q.y + Math.sin(a2) * d2, 0.08, Math.random() < 0.5 ? GZ_ICE : col); }
  } else if (s === 'shin') {   // la mandíbula se abre: humo negro y fuego que se ensancha y al final se estrecha en luz morada
    const mx = Q.x + ca * (Q.r + 8), my = Q.y + sa * (Q.r + 8);
    if (prog < 0.75) { if (Math.random() < 0.8) rfx({ k: 'gzfire', x: mx, y: my, vx: ca * rand(90, 180) + rand(-60, 60), vy: sa * rand(90, 180) + rand(-60, 60), drag: 0.3, life: rand(0.6, 1), s: rand(14, 22), smoke: prog < 0.35 || Math.random() < 0.4 }); }
    else { g.save(); g.globalCompositeOperation = 'lighter'; const w = (1 - (prog - 0.75) / 0.25) * 40 + 6; g.globalAlpha = 0.6; g.translate(mx - cx, my - cy); g.rotate(Q.angle); g.drawImage(rkGlowSpr(GZ_PURP), 0, -w / 2, 140, w); g.restore(); }
  } else if (s === 'm1' && prog > 0.5 && prog < 0.95) {   // Minus One: con las placas arriba, se traga la energía por la boca
    const m = gzMouthAt(Q, 0), n = Math.random() < (lo ? 0.35 : 0.7) ? 1 : 0;
    for (let i = 0; i < n; i++) { const a = Q.angle + rand(-1.5, 1.5), d = rand(70, 150) * k1; rfx({ k: 'gzsuck', x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d, o: Q, life: rand(0.45, 0.65), w: rand(0.8, 1.5), dust: Math.random() < 0.25, sp: Math.random() < 0.5 ? 1 : -1 }); }
    if (Math.random() < 0.35) { const a = Q.angle + rand(-1.2, 1.2), d = rand(40, 90) * k1; kjDust(m.x + Math.cos(a) * d, m.y + Math.sin(a) * d, 18, 0.5, -Math.cos(a) * 120, -Math.sin(a) * 120); }   // el polvo del suelo también va hacia la boca
    if (prog > 0.8) game.shake = Math.max(game.shake, 2 + (prog - 0.8) * 20);
  } else if (s === 'earth') {   // Earth: el amplificador de las placas chisporrotea; la energía se junta delante de la boca
    if (Math.random() < 0.3 + prog * 0.5) { const d1 = rand(-28, 4) * K, d2 = d1 + rand(5, 12) * K, j = rand(-4, 4) * K, px = -sa, py = ca; rkBolt(Q.x + ca * d1 + px * j, Q.y + sa * d1 + py * j, Q.x + ca * d2 - px * j, Q.y + sa * d2 - py * j, 0.09, Math.random() < 0.5 ? '224,247,255' : col); }
  }
}
function gzMouthAt(Q, ext) { const K = gzK(Q), d = (20 + (ext || 0)) * K; return { x: Q.x + Math.cos(Q.angle) * d, y: Q.y + Math.sin(Q.angle) * d }; }   // la boca (o un punto delante) en el mundo
function gzReleaseFx(Q) {   // el instante en que suelta el aliento
  const s = gzOf(Q), b = Q.breath, a = b.ang, ux = Math.cos(a), uy = Math.sin(a), e = b.eye || 14, ox = Q.x + ux * e, oy = Q.y + uy * e, col = gzChargeRGB(Q);
  if (s === 'm1') {   // ¡pum!: lo suelta todo de golpe
    rfx({ k: 'gzboom', x: ox, y: oy, a, life: 0.5 }); rkRing(ox, oy, 10, 190, 0.45, 9, GZ_ICE, 0); rkGlow(ox, oy, 150, 0.3, GZ_ICE); rkGlow(ox, oy, 60, 0.2, GZ_W);
    for (let i = 0; i < 10; i++) { const aa = a + Math.PI + rand(-1.3, 1.3); kjDust(Q.x + Math.cos(aa) * Q.r, Q.y + Math.sin(aa) * Q.r, 30, 0.9, Math.cos(aa) * 160, Math.sin(aa) * 160); }   // el retroceso levanta polvo detrás
    for (let i = 0; i < 6; i++) rkChunk(ox, oy, a + rand(-1.2, 1.2), rand(120, 260), i % 2 ? '#57534e' : '#292524');
    game.flash = Math.max(game.flash, 0.3); game.shake = Math.max(game.shake, 18);
  } else if (s === 'ult') {   // los anillos se encienden a la vez y el rayo los atraviesa
    for (const [d] of GZ_RINGS) rkGlow(ox + ux * d, oy + uy * d, 40, 0.2, GQ_BLW);
    rkGlow(ox, oy, 70, 0.25, GQ_BLU); game.shake = Math.max(game.shake, 10);
  } else if (s === 'earth') {   // el punto de energía revienta en el rayo de partículas
    rkRing(ox, oy, 8, 120, 0.4, 5, col, 0); rkGlow(ox, oy, 90, 0.25, col); rkGlow(ox, oy, 36, 0.18, GZ_W); rkSparks(ox, oy, 10, 300, '224,247,255'); game.shake = Math.max(game.shake, 12);
  } else {   // MonsterVerse y Shin: fogonazo en la boca
    rkGlow(ox, oy, 80, 0.22, col); rkGlow(ox, oy, 30, 0.14, GZ_W); rkSparks(ox, oy, 6, 260, s === 'shin' ? '233,213,255' : GZ_ICE, a, 0.8); game.shake = Math.max(game.shake, 9);
  }
}
function gzChargeAir(Q, cx, cy) {   // lo que se ve encima del cuerpo: la boca que brilla, los anillos de Última, el punto de Earth
  const b = Q.breath, s = gzOf(Q), g = ctx, K = gzK(Q), k1 = K / 1.857, t = game.t, col = gzChargeRGB(Q), charge = b.phase === 'charge', prog = charge ? 1 - b.t / b.total : 1;
  const a = charge ? Q.angle : b.ang, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, fade = charge ? 1 : Math.min(1, b.t * 3, (b.total - b.t) * 6 + 0.3);
  const mx = Q.x + Math.cos(Q.angle) * 20 * K - cx, my = Q.y + Math.sin(Q.angle) * 20 * K - cy;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (charge && s === 'mv' && prog > 0.45) {   // la luz azul se escapa entre los dientes y salta en chispazos cortos
    const p = (prog - 0.45) / 0.55, r = (5 + p * 13) * k1 * (1 + 0.15 * Math.sin(t * 40));
    g.globalAlpha = p; g.drawImage(rkGlowSpr(col), mx - r * 1.8, my - r * 1.8, r * 3.6, r * 3.6); g.drawImage(rkGlowSpr(GZ_W), mx - r * 0.5, my - r * 0.5, r, r);
    g.strokeStyle = `rgb(${GZ_ICE})`; g.lineWidth = 1.2; g.globalAlpha = p * 0.8;
    for (let k = 0; k < 3; k++) { const aa = Q.angle + (Math.random() - 0.5) * 2.2, l = r * rand(1.2, 2.2); g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(aa + rand(-0.3, 0.3)) * l * 0.5, my + Math.sin(aa + rand(-0.3, 0.3)) * l * 0.5); g.lineTo(mx + Math.cos(aa) * l, my + Math.sin(aa) * l); g.stroke(); }
  }
  if (charge && s === 'm1' && prog > 0.5) {   // la bola de energía crece en la boca; justo antes de soltarla se comprime
    const p = Math.min(1, (prog - 0.5) / 0.4), sq = prog > 0.9 ? 1 - (prog - 0.9) / 0.1 * 0.45 : 1, r = (6 + p * 16) * k1 * sq * (1 + 0.12 * Math.sin(t * 50));
    g.globalAlpha = 0.9; g.drawImage(rkGlowSpr(GZ_ICE), mx - r * 2.2, my - r * 2.2, r * 4.4, r * 4.4); g.drawImage(rkGlowSpr(GZ_W), mx - r * 0.8, my - r * 0.8, r * 1.6, r * 1.6);
    if (prog > 0.9) { g.globalAlpha = (prog - 0.9) / 0.1; g.drawImage(rkGlowSpr(GZ_W), mx - r * 1.4, my - r * 1.4, r * 2.8, r * 2.8); }
  }
  if (s === 'ult') {   // Última: siete anillos de luz de distintos tamaños delante de la boca (lentes); el rayo pasa por dentro
    const ox = Q.x + ux * (b.eye || 20 * K) - cx, oy = Q.y + uy * (b.eye || 20 * K) - cy;
    if (charge && prog < 0.75) { const p = prog / 0.75, r = (4 + p * 10) * (1 + 0.1 * Math.sin(t * 40)); g.globalAlpha = p; g.drawImage(rkGlowSpr('210,235,255'), mx - r * 2, my - r * 2, r * 4, r * 4); g.drawImage(rkGlowSpr(GZ_W), mx - r * 0.6, my - r * 0.6, r * 1.2, r * 1.2); }   // boca con luz blanca azulada
    GZ_RINGS.forEach(([d, R], k) => {
      const p0 = 0.3 + k * 0.075, ap = charge ? (prog - p0) / 0.09 : 1; if (ap <= 0) return;
      const pop = Math.min(1, ap), sc = (pop < 1 ? rkOut(pop) * (1 + 0.3 * Math.sin(pop * Math.PI)) : 1) * (1 + 0.05 * Math.sin(t * 18 + k * 1.7)), rr = R * sc, rx = ox + ux * d, ry = oy + uy * d, spin = t * (k % 2 ? 5 : -4) + k;
      const al = fade * (pop < 1 ? 0.6 + pop * 0.4 : 1);
      g.save(); g.translate(rx, ry); g.rotate(a);
      g.globalAlpha = al * 0.35; g.drawImage(rkGlowSpr(GQ_BLU), -rr * 0.7, -rr * 1.3, rr * 1.4, rr * 2.6);   // halo azul
      g.globalAlpha = al * 0.45; g.strokeStyle = `rgb(${GQ_BLU})`; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, rr * 0.3, rr, 0, 0, TAU); g.stroke();
      g.globalAlpha = al; g.strokeStyle = '#f0f7ff'; g.lineWidth = charge ? 1.8 : 2.6; g.stroke();
      g.strokeStyle = '#bcd8ff'; g.lineWidth = 2.4;   // marcas que giran por el borde del anillo
      for (let m = 0; m < 6; m++) { const th = spin + m * TAU / 6; g.beginPath(); g.ellipse(0, 0, rr * 0.3, rr * 1.18, 0, th, th + 0.35); g.stroke(); }
      if (pop < 1) { g.globalAlpha = (1 - pop); g.drawImage(rkGlowSpr(GZ_W), -rr, -rr, rr * 2, rr * 2); }   // destello al aparecer
      if (!charge) { g.globalAlpha = fade * 0.5; g.drawImage(rkGlowSpr(GQ_BLW), -rr * 0.9, -rr * 0.9, rr * 1.8, rr * 1.8); }   // el rayo se enciende al pasar por el anillo
      g.restore();
    });
  }
  if (s === 'earth') {   // Earth: el rayo nace en un punto justo delante de la boca, no en la boca
    const ox = Q.x + ux * (b.eye || 26 * K) - cx, oy = Q.y + uy * (b.eye || 26 * K) - cy;
    if (charge && prog > 0.2) {
      const p = (prog - 0.2) / 0.8, r = (3 + p * 13) * (1 + 0.2 * Math.sin(t * 55)) * k1 * 0.6;
      g.globalAlpha = p; g.drawImage(rkGlowSpr(col), ox - r * 3, oy - r * 3, r * 6, r * 6); g.drawImage(rkGlowSpr(GZ_W), ox - r, oy - r, r * 2, r * 2);
      for (let k = 0; k < 6; k++) { const th = t * (7 + k) + k * 1.05, rr = r * (2.2 + 0.5 * Math.sin(t * 9 + k)); g.globalAlpha = p * 0.9; g.fillStyle = '#e0f7ff'; g.beginPath(); g.arc(ox + Math.cos(th) * rr, oy + Math.sin(th) * rr * 0.6, 1.3, 0, TAU); g.fill(); }   // partículas cargadas que dan vueltas
      g.strokeStyle = '#e0f7ff'; g.lineWidth = 1.3;   // arcos de las mandíbulas al punto
      for (const sd of [-1, 1]) { if (Math.random() > 0.35 + p * 0.5) continue; const jx = mx + px * sd * 5 * K, jy = my + py * sd * 5 * K; g.globalAlpha = 0.6 + p * 0.4; g.beginPath(); g.moveTo(jx, jy); for (let i = 1; i < 4; i++) { const f = i / 4; g.lineTo(jx + (ox - jx) * f + rand(-5, 5), jy + (oy - jy) * f + rand(-5, 5)); } g.lineTo(ox, oy); g.stroke(); }
    }
  }
  g.restore();
}
function drawGodzillaGround(cx, cy) {
  const g = ctx;
  for (const o of KFX) { if (o.k !== 'gzpool') continue; const f = o.t / o.life, r = o.rr * Math.min(1, f * 8) * (f > 0.85 ? (1 - f) / 0.15 : 1), x = o.x - cx, y = o.y - cy; g.save(); g.fillStyle = 'rgba(127,29,29,.7)'; g.beginPath(); for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU, rr = r * (0.85 + 0.15 * Math.sin(o.seed + i * 2.3)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); g.fillStyle = 'rgba(248,113,113,.35)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.25, r * 0.35, r * 0.18, -0.5, 0, TAU); g.fill(); g.restore(); }   // charcos de sangre de Shin
  for (const o of KFX) { if (o.k !== 'gzcrater') continue; const f = o.t / o.life, x = o.x - cx, y = o.y - cy; g.save(); g.globalAlpha = 0.7 * (f < 0.8 ? 1 : (1 - f) / 0.2); g.drawImage(lvDarkSpr(), x - o.r * 1.6, y - o.r * 1.6, o.r * 3.2, o.r * 3.2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 0.7 - f * 1.5); g.drawImage(rkGlowSpr(GZ_BLUE), x - o.r, y - o.r, o.r * 2, o.r * 2); g.restore(); }
  for (const Q of players) {
    if (Q.dead || Q.c.id !== 'kaiju') continue;
    if (!Q.breath) { Q._gzLit = 0; Q._gzLitX = undefined; Q._gzFired = 0; }
    else if (Q.breath.phase === 'charge') { Q._gzFired = 0; gzChargeFx(Q, cx, cy); }
    else if (!Q._gzFired) { Q._gzFired = 1; gzReleaseFx(Q); }
    { const X = GZ_X[gzOf(Q)]; if (X && X.ground) X.ground(Q, cx, cy); }
    if (gzOf(Q) === 'm1' && !(Q.gzBurn > 0) && Q.hp < Q.maxHp && Math.random() < 0.25) rfx({ k: 'gzheal', x: Q.x + rand(-Q.r, Q.r), y: Q.y + rand(-Q.r, Q.r), life: 0.6 });   // regenerándose
    if (gzOf(Q) === 'm1' && Q.gzBurn > 0 && Math.random() < 0.3) rkSmoke(Q.x + Math.cos(Q.angle) * Q.r, Q.y + Math.sin(Q.angle) * Q.r, 10, 0.8, 20);   // cara quemada humeando
  }
  for (const o of RFX) {
    if (o.t < 0 || o.k !== 'gzpulse') continue;   // pulso nuclear: onda lenta y gruesa que avanza
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy, R = o.R * Math.min(1, o.t / .9), al = f < 0.75 ? 1 : 1 - (f - 0.75) / 0.25;
    Fulgor.corona(x,y,R,o.t,al,false);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.35 * al; g.fillStyle = 'rgba(251,146,60,.25)'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
    for (const [w, a2, c] of [[46, 0.25, GZ_FIRE], [18, 0.55, GZ_GOLD], [5, 0.95, GZ_W]]) { g.globalAlpha = a2 * al; g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); }
    for (let k = 1; k <= 3; k++) { g.globalAlpha = 0.3 * al / k; g.strokeStyle = `rgb(${GZ_FIRE})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, Math.max(0, R - k * 34), 0, TAU); g.stroke(); }   // ondas que la siguen
    g.restore();
  }
}
function gzThinBeam(g, x0, y0, x1, y1, al) {   // rayo de Shin: muy fino, recto y limpio
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const [w, a2, c] of [[11, 0.22, GZ_PURP], [4, 0.85, '216,180,254'], [1.4, 1, GZ_W]]) { g.globalAlpha = a2 * al; g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.globalAlpha = al; g.drawImage(rkGlowSpr(GZ_PURP), x0 - 12, y0 - 12, 24, 24); g.drawImage(rkGlowSpr(GZ_W), x1 - 9, y1 - 9, 18, 18); g.drawImage(rkGlowSpr(GZ_PURP), x1 - 22, y1 - 22, 44, 44); g.restore();
}
function gzShinBeam(Q, b, cx, cy, fade) {   // aliento de Shin por la boca y por la cola (lo llama 14-aspecto.js en vez del rayo común)
  const e = b.eye || 14, ox = Q.x + Math.cos(b.ang) * e - cx, oy = Q.y + Math.sin(b.ang) * e - cy;
  gzThinBeam(ctx, ox, oy, ox + Math.cos(b.ang) * b.len, oy + Math.sin(b.ang) * b.len, fade);
  if (b.tail) { const tip = kaijuTailTip(); gzThinBeam(ctx, tip.x - cx, tip.y - cy, tip.x - cx + Math.cos(b.tailAng) * b.len * 0.8, tip.y - cy + Math.sin(b.tailAng) * b.len * 0.8, fade); }
  if (Math.random() < 0.4) rkSparks(Q.x + Math.cos(b.ang) * (e + b.len), Q.y + Math.sin(b.ang) * (e + b.len), 2, 200, '216,180,254');
}
function drawGodzillaAir(cx, cy) {
  const g = ctx;
  for (const Q of players) { if (Q.dead || Q.c.id !== 'kaiju') continue; const X = GZ_X[gzOf(Q)]; if (X && X.air) { X.air(Q, cx, cy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } if (Q.breath) gzChargeAir(Q, cx, cy); }
  for (const Q of players) if (!Q.dead && Q.c.id === 'kaiju' && gzOf(Q) === 'shin' && Q.gzDorsal > 0) { const x = Q.x - cx - Math.cos(Q.angle) * 10, y = Q.y - cy - Math.sin(Q.angle) * 10, r = 60 + 10 * Math.sin(game.t * 20); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75; g.drawImage(rkGlowSpr(GZ_PURP), x - r, y - r, r * 2, r * 2); g.globalAlpha = 0.5; g.drawImage(rkGlowSpr(GZ_W), x - r * 0.35, y - r * 0.35, r * 0.7, r * 0.7); g.restore(); }   // la espalda brilla durante los rayos dorsales
  for (const Q of players) if (!Q.dead && Q.c.id === 'kaiju' && gzOf(Q) === 'mv' && Q.redMode > 0 && Math.random() < 0.5) { const a = Math.random() * TAU, d = rand(4, 26); rfx({ k: 'gzember', x: Q.x + Math.cos(a) * d, y: Q.y + Math.sin(a) * d, vx: rand(-20, 20), vy: rand(-60, -20), drag: 0.4, life: rand(0.5, 0.9) }); }   // modo fuego: ascuas
  for (const o of RFX) {
    if (o.t < 0 || o.k.charCodeAt(0) !== 103 || o.k.charCodeAt(1) !== 122 || o.k === 'gzpulse') continue;   // solo las 'gz…'
    const f = o.t / o.life, x = o.x - cx, y = o.y - cy;
    if (o.k === 'gzblood') { g.save(); g.globalAlpha = f > 0.6 ? (1 - f) / 0.4 : 1; g.fillStyle = '#991b1b'; g.beginPath(); g.arc(x, y - (o.z || 0), o.s, 0, TAU); g.fill(); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(x - o.s * 0.3, y - (o.z || 0) - o.s * 0.3, o.s * 0.4, 0, TAU); g.fill(); g.restore(); }
    else if (o.k === 'gzfire') { const s = o.s * (0.6 + f * 1.2); g.save(); if (o.smoke) { g.globalAlpha = 0.6 * (1 - f); g.drawImage(rkSmokeSpr(), x - s, y - s, s * 2, s * 2); } else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * (1 - f); g.drawImage(rkGlowSpr(f < 0.4 ? GZ_GOLD : GZ_FIRE), x - s, y - s, s * 2, s * 2); } g.restore(); }
    else if (o.k === 'gzember') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(rkGlowSpr(GZ_FIRE), x - 5, y - 5, 10, 10); g.fillStyle = '#fff7ed'; g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); g.restore(); }
    else if (o.k === 'gzheal') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(f * Math.PI) * 0.8; g.fillStyle = '#bae6fd'; gmTwinkle(g, x, y - f * 12, 3); g.restore(); }
    else if (o.k === 'gzclac') { g.save(); g.globalAlpha = 1 - f; g.font = '900 11px Segoe UI, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#0f172a'; g.strokeText('¡CLAC!', x, y - f * 10); g.fillStyle = '#e0f2fe'; g.fillText('¡CLAC!', x, y - f * 10); g.restore(); }
    else if (o.k === 'gzsuck') {   // Minus One: energía (o polvo) que entra en la boca en espiral, cada vez más deprisa
      const Q = o.o; if (!Q || !Q.breath) continue; const m = gzMouthAt(Q, 0), mx = m.x - cx, my = m.y - cy, rx = x - mx, ry = y - my;
      const at = q => { const p = q * q, an = p * 1.1 * (o.sp || 1), c = Math.cos(an), sn = Math.sin(an), k = 1 - p; return [mx + (rx * c - ry * sn) * k, my + (rx * sn + ry * c) * k]; };
      const [x1, y1] = at(f), [x0, y0] = at(Math.max(0, f - 0.1));
      g.save();
      if (o.dust) { g.globalAlpha = 0.5 * (1 - f * 0.5); g.drawImage(kjDustSpr(), x1 - 6, y1 - 6, 12, 12); }
      else { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.globalAlpha = 0.2 + f * 0.8; g.strokeStyle = `rgb(${GZ_ICE})`; g.lineWidth = o.w * (1.4 + f); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = o.w * 0.7; g.stroke(); }
      g.restore();
    }
    else if (o.k === 'gzboom') {   // Minus One: el «¡pum!» al soltarlo, una onda en abanico hacia delante y otra alrededor
      const R = 40 + rkOut(f) * 200, al = 1 - f; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(o.a);
      g.globalAlpha = al * 0.5; g.drawImage(rkGlowSpr(GZ_ICE), -R * 0.3, -R * 0.7, R * 1.2, R * 1.4);
      for (const [w, a2, c] of [[22, 0.3, GZ_ICE], [7, 0.8, GZ_W]]) { g.globalAlpha = al * a2; g.strokeStyle = `rgb(${c})`; g.lineWidth = w * (1 - f * 0.6); g.beginPath(); g.arc(0, 0, R, -0.95, 0.95); g.stroke(); }
      g.globalAlpha = al * 0.35; g.strokeStyle = `rgb(${GZ_ICE})`; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * 0.55, 0, TAU); g.stroke();
      g.globalAlpha = Math.max(0, 1 - f * 4); g.drawImage(rkGlowSpr(GZ_W), -50, -50, 100, 100);
      g.restore();
    }
    else if (o.k === 'gzbite') {   // mandíbulas: dos filas de dientes que se cierran
      const p = Math.min(1, f / 0.35), gap = o.s * (1 - rkOut(p)) + 2, al = f < 0.6 ? 1 : (1 - f) / 0.4;
      g.save(); g.translate(x, y); g.rotate(o.a); g.globalAlpha = al;
      for (const sd of [-1, 1]) { g.fillStyle = '#1e293b'; g.beginPath(); g.ellipse(0, sd * (gap + 4), o.s * 0.9, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#f1f5f9'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * 5 - 2.5, sd * (gap + 1)); g.lineTo(k * 5, sd * (gap - 4)); g.lineTo(k * 5 + 2.5, sd * (gap + 1)); g.closePath(); g.fill(); } }
      if (p >= 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * 0.8; g.drawImage(rkGlowSpr(GZ_ICE), -o.s, -o.s, o.s * 2, o.s * 2); }
      g.restore();
    }
    else if (o.k === 'gzlaser') { const ex = x + Math.cos(o.a) * o.L, ey = y + Math.sin(o.a) * o.L, al = f < 0.7 ? 1 : (1 - f) / 0.3; gzThinBeam(g, x, y, ex, ey, al); }
    else if (o.k === 'gzsteam') { const s2 = o.s * (0.6 + f * 1.3); g.save(); g.globalAlpha = (o.foam ? 0.55 : 0.45) * (1 - f); g.drawImage(hkDustSpr(), x - s2, y - s2, s2 * 2, s2 * 2); if (!o.foam) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * (1 - f); g.drawImage(rkGlowSpr('248,113,113'), x - s2 * 0.6, y - s2 * 0.6, s2 * 1.2, s2 * 1.2); } g.restore(); }
    else if (o.k === 'gzm1mark') { const p = f, r = 10 + p * 40 + Math.sin(game.t * 60) * 3; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + p * 0.5; g.drawImage(rkGlowSpr(GZ_ICE), x - r * 2, y - r * 2, r * 4, r * 4); g.drawImage(rkGlowSpr(GZ_W), x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4); g.globalAlpha = 1 - p; g.strokeStyle = '#e0f2fe'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 70 * (1 - p) + r, 0, TAU); g.stroke(); g.restore(); }   // punto que se hincha antes de estallar
    else if (o.k === 'gzx') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy, d = o.R * 0.75; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(qx + Math.cos(o.a) * d, qy + Math.sin(o.a) * d); g.rotate(o.a); g.globalAlpha = 1 - f; g.strokeStyle = '#e0f2fe'; g.lineWidth = 3; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-14, sd * -14); g.lineTo(14, sd * 14); g.stroke(); } g.drawImage(rkGlowSpr(GZ_ICE), -22, -22, 44, 44); g.restore(); }   // destello de la cruz
    else if (o.k === 'gzcell') {   // carne que burbujea y crece (regeneración de Minus One)
      const Q = o.o; if (!Q) continue; const p = Math.sin(Math.min(1, f) * Math.PI), bx = Q.x - cx + Math.cos(o.a) * o.d, by = Q.y - cy + Math.sin(o.a) * o.d, r = o.s * p;
      g.save(); g.fillStyle = '#9d3a52'; g.beginPath(); g.arc(bx, by, r, 0, TAU); g.fill(); g.fillStyle = '#f9a8d4'; g.beginPath(); g.arc(bx - r * 0.3, by - r * 0.3, r * 0.4, 0, TAU); g.fill(); g.restore();
    }
    else if (o.k === 'gzbutt') { const Q = o.o, qx = (Q ? Q.x : o.x) - cx, qy = (Q ? Q.y : o.y) - cy; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.strokeStyle = '#fecaca'; g.lineWidth = 3; g.beginPath(); g.arc(qx, qy, 40 + f * 30, o.a - 0.6, o.a + 0.6); g.stroke(); g.restore(); }
    else if (o.k === 'gzdorsal') {   // rayo dorsal morado, fino y largo
      const ex = x + Math.cos(o.a) * o.L, ey = y + Math.sin(o.a) * o.L, al = 1 - f;
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [w, a2, c] of [[9, 0.35, GZ_PURP], [3, 0.9, '245,208,254'], [1.2, 1, GZ_W]]) { g.globalAlpha = a2 * al; g.strokeStyle = `rgb(${c})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); }
      g.globalAlpha = al; g.drawImage(rkGlowSpr(GZ_PURP), ex - 14, ey - 14, 28, 28); g.restore();
    } else if (o.k === 'gzmacro') {   // macroexplosión: destello, cúpula azul blanca, onda de choque y anillo de humo negro
      const R = o.R, fl = Math.max(0, 1 - f * 6), dome = Math.min(1, f * 4) * (f < 0.5 ? 1 : Math.max(0, 1 - (f - 0.5) / 0.3)), wave = R * 1.6 * rkOut(Math.min(1, f / 0.55)), smoke = Math.min(1, f * 2.5) * (f > 0.6 ? (1 - f) / 0.4 : 1);
      g.save();
      g.globalAlpha = 0.75 * smoke; g.drawImage(rkSmokeSpr(), x - R * 1.15, y - R * 1.15, R * 2.3, R * 2.3);   // hongo visto desde arriba: humo negro
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = dome; g.drawImage(rkGlowSpr(GZ_BLUE), x - R * 0.9, y - R * 0.9, R * 1.8, R * 1.8); g.drawImage(rkGlowSpr(GZ_W), x - R * 0.45, y - R * 0.45, R * 0.9, R * 0.9);
      g.globalAlpha = fl; g.drawImage(rkGlowSpr(GZ_W), x - R * 1.6, y - R * 1.6, R * 3.2, R * 3.2);
      const wa = f < 0.55 ? 1 : 1 - (f - 0.55) / 0.45; g.globalAlpha = 0.8 * wa; g.strokeStyle = `rgb(${GZ_ICE})`; g.lineWidth = 10; g.beginPath(); g.arc(x, y, wave, 0, TAU); g.stroke(); g.globalAlpha = 0.4 * wa; g.lineWidth = 34; g.stroke();
      g.restore();
    }
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------- rayos atómicos propios de cada estilo (encima del rayo común)
function gzBeamFx(Q, b, cx, cy, w, fade) {
  if (GZ_X[gzOf(Q)] && GZ_X[gzOf(Q)].beam) { GZ_X[gzOf(Q)].beam(Q, b, cx, cy, w, fade); return; }
  const st = gzOf(Q), g = ctx, e = b.eye || 14, ox = Q.x + Math.cos(b.ang) * e - cx, oy = Q.y + Math.sin(b.ang) * e - cy, L = b.len || 0, ux = Math.cos(b.ang), uy = Math.sin(b.ang), px = -uy, py = ux, t = game.t;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (st === 'mv') {   // King of the Monsters: pulsos de energía que recorren el rayo y corona de rayos en la boca
    const fire = Q.redMode > 0, c1 = fire ? GZ_FIRE : GZ_BLUE, c2 = fire ? GZ_GOLD : GZ_ICE;
    for (let k = 0; k < 9; k++) { const d = (t * 1600 + k * L / 9) % Math.max(1, L), s2 = w * (0.9 + 0.3 * Math.sin(k * 2.1 + t * 30)); g.globalAlpha = fade * 0.9; g.drawImage(rkGlowSpr(c2), ox + ux * d - s2, oy + uy * d - s2, s2 * 2, s2 * 2); }
    for (let k = 0; k < 10; k++) { const a = b.ang + (k - 4.5) * 0.18 + Math.sin(t * 40 + k) * 0.05, l = w * (1.3 + 0.6 * Math.sin(t * 25 + k * 1.7)); g.globalAlpha = fade * 0.7; g.strokeStyle = `rgb(${c1})`; g.lineWidth = 2; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(a) * l, oy + Math.sin(a) * l); g.stroke(); }
    g.globalAlpha = fade * 0.5; g.strokeStyle = `rgb(${c2})`; g.lineWidth = 2; g.beginPath(); g.arc(ox, oy, w * (1.1 + 0.25 * Math.sin(t * 22)), 0, TAU); g.stroke();
  } else if (st === 'm1') {   // Minus One: rayo blanco y grueso, ondas de presión que avanzan y cono de choque desde la boca
    g.globalAlpha = fade * 0.85; g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.55; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + ux * L, oy + uy * L); g.stroke();
    for (let k = 0; k < 6; k++) { const p2 = (t * 1.6 + k / 6) % 1, d = p2 * L, R2 = w * (0.8 + p2 * 0.9); g.globalAlpha = fade * (1 - p2) * 0.85; g.strokeStyle = `rgb(${GZ_ICE})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(ox + ux * d, oy + uy * d, R2 * 0.35, R2, b.ang, -Math.PI / 2, Math.PI / 2); g.stroke(); }
    for (const sd of [-1, 1]) { g.globalAlpha = fade * 0.45; g.strokeStyle = `rgb(${GZ_ICE})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + ux * Math.min(L, 260) + px * sd * w * 2.2, oy + uy * Math.min(L, 260) + py * sd * w * 2.2); g.stroke(); }
    for (let k = 0; k < 5; k++) { const d = (t * 300 + k * 60) % 300, j = Math.sin(t * 50 + k) * w * 0.9; g.globalAlpha = fade * 0.25; g.strokeStyle = '#e0f2fe'; g.lineWidth = 1; g.beginPath(); g.moveTo(ox + ux * d + px * (w * 1.4 + j), oy + uy * d + py * (w * 1.4 + j)); g.lineTo(ox + ux * (d + 30) + px * (w * 1.4 - j), oy + uy * (d + 30) + py * (w * 1.4 - j)); g.stroke(); }   // aire que tiembla por el calor
    g.globalAlpha = fade; g.drawImage(rkGlowSpr(GZ_W), ox - w * 1.6, oy - w * 1.6, w * 3.2, w * 3.2);
  }
  g.restore();
}
