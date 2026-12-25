'use strict';
// =============================================================== estado
let state = 'menu';   // menu | playing | levelup | paused | dead | gameover
// P es el jugador "activo": el que está actuando en ese momento. En el modo online el anfitrión simula a los dos
// jugadores y va cambiando P (y su cámara, ratón y teclas) a cada uno, así todo funciona igual para los dos.
let P = null, game = null, me = null, players = [];
// listas cuyos elementos recuerdan qué jugador los creó (balas, zonas, cortes...)
class OA extends Array {
  push(...xs) { for (const x of xs) if (x && typeof x === 'object' && !x.o && P) x.o = P; return super.push(...xs); }
}
let enemies = [], bullets = new OA(), ebullets = [], gems = [], items = [], particles = [], texts = [], bolts = [], rings = [], hazards = [];
let blockList = [];
let slashes = new OA(), timers = new OA(), zones = new OA(), walls = new OA(), markers = new OA(), allies = new OA(), decals = [], minions = new OA(), ghosts = new OA();
let stats = null;
// tipos de disparo de Tinta (se cambia con la habilidad)
const INK_SHOTS = [
  { name: 'Gota azul',   color: '#3b82f6', dmg: 6,  rate: 8,   speed: 820, spread: 0.05, n: 1, range: 600 },
  { name: 'Salpicón',    color: '#ef4444', dmg: 5,  rate: 3,   speed: 700, spread: 0.24, n: 5, range: 250 },
  { name: 'Rastreadora', color: '#22c55e', dmg: 4,  rate: 6,   speed: 480, spread: 0.1,  n: 1, range: 700, homing: 4.5 },
  { name: 'Bumerán',     color: '#facc15', dmg: 9,  rate: 2.2, speed: 600, spread: 0,    n: 1, range: 360, boomer: true },
  { name: 'Perforante',  color: '#c084fc', dmg: 18, rate: 1.6, speed: 900, spread: 0,    n: 1, range: 800, pierce: 99, size: 9 },
];
const cam = { x: 0, y: 0 };
let keys = new Set();
let tappedKeys = new Set();
let mouse = { x: 0, y: 0, rx: 0, ry: 0, down: false, tap: 0, strumTap: false, tapTime: 0 };
let lastCharIdx = 0, cardsReadyAt = 0;
let autoAimOn = store('asedio_auto') === '1';   // autoapuntado (tecla P, se dispara con L)

// rueda de reacciones (mantener F): se elige con el ratón y se envía al soltar
const EMOTES = ['👍', '😂', '😮', '😡', '❤️', '👋', '🆘', '🎉'];
let emoteWheel = null;
function emoteSel() {
  if (!emoteWheel) return -1;
  const dx = mouse.rx - emoteWheel.x, dy = mouse.ry - emoteWheel.y;
  if (Math.hypot(dx, dy) < 30) return -1;
  return ((Math.round(Math.atan2(dy, dx) / (TAU / EMOTES.length)) % EMOTES.length) + EMOTES.length) % EMOTES.length;
}
function closeEmoteWheel(send) {
  const i = send ? emoteSel() : -1;
  emoteWheel = null;
  if (i < 0 || !me) return;
  if (state === 'netguest') netSend({ k: 'ev', e: 'emo', i });
  else { me.emote = { i, t: 2.6 }; asP(me, () => sfx('pickup')); }
}
// cambia el jugador activo solo para dibujarlo
function asP(Q, fn) { const prev = P; P = Q; try { return fn(); } finally { P = prev; } }
// cambia el jugador activo con su cámara, pantalla, ratón y teclas (para simularlo)
function withPlayer(Q, fn) {
  if (!Q || !Q.inp) return asP(Q, fn);
  const prev = { P, cx: cam.x, cy: cam.y, VW, VH, mouse, keys, tappedKeys };
  P = Q; cam.x = Q.view.x; cam.y = Q.view.y; VW = Q.view.w; VH = Q.view.h;
  mouse = Q.inp.mouse; keys = Q.inp.keys; tappedKeys = Q.inp.tapped;
  mouse.x = Q.inp.aimX - cam.x; mouse.y = Q.inp.aimY - cam.y;
  try { return fn(); }
  finally {
    Q.view.x = cam.x; Q.view.y = cam.y;
    P = prev.P; cam.x = prev.cx; cam.y = prev.cy; VW = prev.VW; VH = prev.VH; mouse = prev.mouse; keys = prev.keys; tappedKeys = prev.tappedKeys;
  }
}
const alivePlayers = () => players.filter(q => !q.dead);
function nearestPlayer(x, y) {
  let best = null, bd = Infinity;
  for (const q of players) { if (q.dead) continue; const dd = d2(q.x, q.y, x, y) * (q.burrow ? 9 : 1); if (dd < bd) { bd = dd; best = q; } }
  return best;
}
// el objetivo del autoapuntado: el enemigo más cercano que se vea
function autoTarget() {
  let best = null, bd = 900 * 900;
  for (const e of enemies) {
    if (e.dead || e.ghostly || e.charm > 0 || e.pk === 'pilar' || e.vsQ && e.vsQ.stealth > 0) continue;
    const dd = d2(e.x, e.y, P.x, P.y) - (e.type === 'jefe' ? 4000 : 0);
    if (dd < bd) { bd = dd; best = e; }
  }
  return best;
}

function xpFor(level) { return Math.floor(4 + level * 3 + level * level * 0.35); }
function magSize() { return Math.max(1, Math.round(P.c.mag * P.magMult)) + P.magBonus; }
function reloadTime() { return (P.c.reload || 1.5) / P.reloadMult; }
function abilityCd() { return P.c.ability.cd * P.cdMult * P.abCdMult * (P.synCd || 1); }
function beatLen() { return 60 / ((P.c.bpm || 120) + P.bpmBonus); }
function inBubble(x, y, r) { for (const z of zones) if (z.type === 'bubble' && d2(z.x, z.y, x, y) < (z.r - r) ** 2) return true; return false; }
const infActive = () => P.c.id === 'infinito' && !(P.infDown > 0) && P.inf > 0;
function invulnerable() { return Jefes.quieto() || P.fusIn > 0 || P.duoB > 0 || P.duoI > 0 || P.cae > 0 || P.vi > 0 || P.baja > 0 || (P.fusKind && !P.fusLead) || P.dead || (game && game.inspect) || (game && game.mode === 'hielo') || (game && game.mode === 'lab' && LAB.god && !game.lobby) || infActive() || P.shield > 0 || P.nuAlt > 0 || (P.spin > 0 && !!SPIN_EL[P.c.id]) || !!P.dash || !!P.rush || !!P.flight || P.submerged || P.burrow || !!P.jump || P.star > 0 || P.ball > 0 || (P.spiderSense && P.swingFast) || P.jackpot > 0 || P.mechDrop || !!P.zip || P.upper > 0 || P.tornado > 0 || P.aku > 0 || !!P.tunnel || P.pbub > 0 || P.brawl > 0 || P.kbd > 0 || P.champ > 0 || P.flyF > 0 || P.copter > 0 || P.alienX > 0 || P.pose > 0 || !!P.projRun || P.sgFly > 0 || inBubble(P.x, P.y, P.r); }
// tipos de brote del Jardinero
const SPROUTS = [
  { id: 'fuego', color: '#ef4444' }, { id: 'agua', color: '#3b82f6' }, { id: 'electrico', color: '#facc15' }, { id: 'roca', color: '#78716c' },
  { id: 'veneno', color: '#f5f5f4' }, { id: 'fuerte', color: '#a855f7' }, { id: 'hielo', color: '#a5f3fc' }, { id: 'volador', color: '#f9a8d4' },
];
function randSprout() { return SPROUTS[Math.floor(Math.random() * SPROUTS.length)]; }
function sproutBullet(x, y, a, speed, dmg, extra) {
  const s = randSprout();
  return bulletOut(x, y, a, speed, dmg * (s.id === 'fuerte' ? 3 : s.id === 'roca' ? 1.3 : 1), Object.assign({
    life: 1, r: 6, color: s.color, knock: s.id === 'roca' ? 45 : 2, style: 'sprout', sprout: s.id }, extra || {}));
}
function applySprout(e, kind, x, y) {
  if (kind === 'fuego') applyDot(e, 8 * P.wDmg, 4, '#f97316');
  else if (kind === 'agua') e.slow = Math.max(e.slow, 2);
  else if (kind === 'electrico') { stun(e, 0.8); bolts.push({ w: P?.c?.id, pts: [{ x: e.x - 8, y: e.y - 14 }, { x: e.x + 5, y: e.y - 2 }, { x: e.x - 3, y: e.y + 10 }], t: 0, life: 0.15 }); }
  else if (kind === 'veneno') {   // como mucho dos charcos en el mismo sitio: si ya los hay, el más viejo vuelve a empezar
    const L = zones.filter(z => z.type === 'puddle' && z.jdV && z.t < z.life && d2(z.x, z.y, x, y) < 46 * 46).sort((p, q) => q.t - p.t);
    if (L.length > 1) L[0].t = Math.min(L[0].t, 0.4); else zones.push({ type: 'puddle', jdV: 1, x, y, r: 55, t: 0, life: 4, tick: 0, dps: 18 * P.wDmg });
  }
  else if (kind === 'hielo') { e.slow = Math.max(e.slow, 3); stun(e, 0.4); }
  else if (kind === 'volador' && e.type !== 'jefe') { const a = Math.atan2(e.y - P.y, e.x - P.x); e.carry = { t: 0.9, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 }; }
}
function ultBuff(id) { return P.ultBuff && P.ultBuff.id === id ? P.ultBuff : null; }

function makePlayer(c, x, y) {
  return {
    idx: 0, dead: false, respawnT: 0, upgrades: {}, pendingUps: 0, freeUps: 0, ults: 0, ultReadyShown: false, aimX: 0, aimY: 0, autoAim: false,
    mechOn: c.id === 'pilota', mechHp: 0, mechMax: 0, paint: 100, submerged: false, diveHold: false, slot: null, jackpot: 0, luckDmg: 0, luckSpeed: 0,
    c, perks: PERKS[c.id], perkLv: {}, x: x, y: y, r: c.r,
    hp: c.hp, maxHp: c.hp, speed: c.speed,
    dmgMult: 1, wDmg: 1, rateMult: 1, reloadMult: 1, magMult: 1, magBonus: 0,
    critChance: 0.05, critDmg: 1.5, pierce: 0, extraProj: 0,
    lightning: c.lightning || 0, explode: c.id === 'mechakaiju' ? 0.3 : 0, freeze: 0, lifesteal: 0, regen: 0,
    magnet: 130, armor: 0, cuero: 0, xpMult: 1, cdMult: 1, abCdMult: 1, ult: 0, ultMult: 1, ultBuff: null,
    // propias de personaje
    wallLen: 1, wallLife: 0, extraPellets: 0, dashExplode: false, tacticalReload: false, pointBlank: 0,
    orbHits: c.hits || 0, orbCount: 1, orbSpeed: 1, orbSize: 1, stormExtra: 0,
    tailBeam: false, beamExtra: 0, beamWidth: 1, beamDmg: 1, beamThin: false, reachMult: 1, aura: 0, redMode: 0,
    strumFull: false, comboCap: 0.5, soloExtra: 0, bpmBonus: 0, perfectWin: 0.085, combo: 0, bestCombo: 0,
    fanExtra: 0, boomerCount: 1, smokeMult: 1, inkSlow: false, chainDash: false, trail: false, trailT: 0, dashRange: 1, sonic: false,
    soulMult: 1, soulShield: false, trapMult: 1, poison: false, panMult: 1, panStun: 1.5, foodChance: 0, burnKnives: false,
    flight: null, forgeSel: c.id === 'yo' ? 13 : 0, forgeHold: null, turret: null, cloneMult: 1, forgeLong: 1, frostFast: false, chargeT: 0, timeStop: 0, spinSaw: null, sawOn: 0, fireBreath: null, barrierHp: 500, carAng: 0, portalCd: 0, mode: 'pistolas', barrier: 0, barrierExtra: 0, gatling: 0, hist: [], histT: 0,
    arrowExtra: 0, cloneExtra: 0, cloneLong: false, missileExtra: 0, sawHeal: 0.5, sawAcc: 0, sawFrenzy: false, burnMult: 1, iceStun: false,
    portalBoom: false, runeBoom: false, fireMult: 1, swordBeam: false, blinkBomb: false,
    constructIdx: 0, saw: null, windup: null, kiCharge: null, orbiters: null, huntCombo: 0, huntT: 0, curse: 0, untouchable: false, acidBlood: 0,
    shoulder: 0, shoulderT: 1, stealth: 0, stealthExtra: 0, transform: 0, rangeMult: 1, noSelfDmg: false, flashChance: 0.12, flashRush: false, rushBuff: 0, queuedStrum: null,
    tripleT: 0, tripleExtra: 0, spikeMult: 1, shotIdx: 0, rush: null, spinCharge: null, chargeRate: 1, ghost: null, inkBeam: null,
    ammo: c.mag || 0, reloading: false, reloadT: 0, reloadTotal: 1,
    fireCd: 0, strumCd: 0, hurtCd: 0, fury: 0, shield: 0, abCd: 0, boost: 0,
    dash: null, breath: null, solo: null,
    level: 1, xp: 0, xpNext: xpFor(1), angle: 0, recoil: 0, hurtFlash: 0, swing: 1, moving: false,
  };
}
function newGame(idx, lobby, inspect) {
  Taller.original=false;
  const daily = !lobby && !inspect && curMode === 'diario' && net.role !== 'guest' ? dailySpec() : null;
  if (daily) idx = daily.idx;   // el desafío diario te presta su personaje
  if (!daily && !isUnlocked(CHARS[idx].id)) { if (lobby) idx = 0; else { openPanel('menu'); showDetail(idx); return; } }
  if (!daily) { lastCharIdx = idx; store('asedio_pj', String(idx)); }
  lobbyPanel = null; lobbyAnim = null;
  if (net.role === 'guest' && net.conn && net.conn.open) { guestJoin(idx); return; }
  curBiome = lobby ? 'base' : inspect || (daily ? daily.map : OPT.map === 'aleatorio' ? MAP_KEYS[Math.floor(Math.random() * MAP_KEYS.length)] : OPT.map);
  curEra = 'oficina'; setWorldSize();
  const c = CHARS[idx];
  P = me = makePlayer(c, WORLD.w / 2, WORLD.h / 2);
  P.autoAim = autoAimOn;
  initPlayerExtras(P);
  players = [P];
  enemies = []; bullets = new OA(); ebullets = []; gems = []; items = []; particles = []; texts = []; bolts = []; rings = []; hazards = [];
  slashes = new OA(); timers = new OA(); zones = new OA(); walls = new OA(); markers = new OA(); allies = new OA(); decals = []; minions = new OA(); motes = []; ghosts = new OA(); genProps();
  stats = { kills: 0, damage: 0, crits: 0, bolts: 0, items: 0, shots: 0, maxHit: 0, reloads: 0, bosses: 0, abilities: 0, ults: 0, perfects: 0 };
  game = { t: 0, wave: 1, phase: 'fight', phaseT: FIGHT_LEN, spawnT: 1.2, itemT: 10, banner: 2.5, bannerText: 'Oleada 1', bannerSub: '',
           shake: 0, flash: 0, deathT: 0, arena: null, bossCount: 0, boss: null,
           stamp: performance.now(), beatFlash: 0, lobby: !!lobby, inspect: !!inspect };
  if (inspect) { game.phase = 'rest'; game.phaseT = 1e9; banner(BIOMES[curBiome].name, 'Modo inspección · Tab: siguiente mapa · Esc: volver a la base'); }
  if (lobby) { P.x = 1040; P.y = 1000; game.banner = 0; game.phase = 'rest'; game.phaseT = 1e9; spawnDummies(); }
  else if (tuto) tutoEnd();   // al entrar en batalla el tutorial se da por hecho
  if (!lobby && !inspect) startMode(daily);
  if (inspect) achFlag('inspector');
  keys.clear(); tappedKeys.clear(); mouse.down = false; mouse.tap = 0; mouse.strumTap = false;
  mapExtras();
  updateCam();
  showOverlay(null);
  state = 'playing';
  if (net.role === 'host') for (const g of net.peers) spawnGuest(g);
  if (!lobby && !inspect && game.mode === 'versus') Versus.monta();
}
// valores que dependen del personaje al empezar
function initPlayerExtras(Q) {
  skInit(Q);   // skin elegida (108-skins.js)
  if (Q.c.id === 'pilota') { Q.mechOn = true; Q.mechMax = Q.mechHp = 220; Q.r = 22; }
  if (Q.c.id === 'mancha') Q.paint = 100;
  if (Q.c.id === 'topo') Q.burrow = true;   // empieza bajo tierra
  if (Q.c.id === 'infinito') Q.inf = 100;
  if (Q.c.id === 'kaiju') gzInit(Q);   // estilo de Godzilla (84-godzilla.js)
  if (Q.c.id === 'minero') { Q.blocks = 24; Q.tier = 0; Q.mined = 0; }
  if (Q.c.id === 'espartano') Q.axeState = 'hand';
  if (Q.c.id === 'remolino') { Q.fruit = 0; Q.masks = 1; }
  if (Q.c.id === 'taladro') Q.spiral = 0;
  if (Q.c.id === 'omni') { Q.alien = -1; Q.alienN = 0; }
  if (Q.c.id === 'verde') Q.ira = 0;
  if (Q.c.id === 'sonrisa') Q.grin = 0;
  if (Q.c.id === 'aura') Q.aura = Q.auraBase || 0;
  if (Q.c.id === 'tusk') { Q.tuskKills = Q.tuskKills || 0; Q.act = 1; }
  if (Q.c.id === 'blaster') { Q.combo = 0; Q.cstep = 0; }
  if (Q.c.id === 'proyector') Q.accel = Q.accelBase || 0;
  if (Q.c.id === 'thanos' && !Q.stones) Q.stones = [];
}

// =============================================================== pantallas
const overlays = ['menu', 'levelup', 'pause', 'over', 'forge', 'options', 'mapsPanel', 'netPanel', 'achPanel', 'perkPanel', 'synPanel', 'gachaPanel'];
function showOverlay(id) { for (const o of overlays) $(o).classList.toggle('show', o === id); }

let menuSel = 0, konami = [];
// ---------- monedas y personajes bloqueados
const PRICES = {   // los más caros: Thanos, Kaiju y el Coloso
  recluta: 0, escopetera: 0, mago: 0, rockera: 1800, mono: 1800, chef: 1800, tinta: 2400, sombra: 2400, espina: 2700,
  caballerito: 2700, centella: 3600, cazador: 3600, jardinero: 3600, elastico: 3600, cadena: 3600, explorador: 3600, motosierra: 3900, escarcha: 3900,
  acechador: 4200, prodigio: 4200, shinobi: 4200, velocista: 4200, hechicero: 4200, mercenario: 4500, boxeador: 4800, forjadora: 4800, paladin: 4800,
  armadura: 5400, tronador: 5400, titan: 6000, guerrero: 6600, kaiju: 27000, tahur: 4500, mancha: 4800, pilota: 5700, lobo: 5100,
  tirano: 5400, demonio: 5400, topo: 4800, paragon: 6000, aracnido: 5700, psiquico: 5400, embaucador: 4200, cibernetico: 5400, visor: 5100,
  triplet: 4500, cientifico: 5400, voltio: 5100, giro: 5100, saltarin: 5100, gloton: 5700, cazadora: 5700, segador: 6000, anima: 6000,
  infinito: 6600, respiro: 5400, capitan: 5700, verdugo: 6000, huesos: 5400, karateka: 5400, minero: 5700, taladro: 6000, caos: 5700,
  come: 5100, remolino: 5100, espartano: 6300, hermano: 6300, cazaespectros: 5700, coloso: 25000, conejo: 5100, aventurero: 5400, perrito: 5700,
  gema: 5700, arrendajo: 5100, mapache: 5100, omni: 7200, garras: 6000, rayo: 5700, esponja: 5100, verde: 7200, furia: 6600,
  sonrisa: 6600, aura: 6000, tusk: 7200, gyro: 6300, blaster: 7800, proyector: 7200, impostor: 5400, isaac: 5700, thanos: 30000, josuke: 6600, aang: 7200, frieren: 6600, gambito: 6300, gatobotas: 5700, deepseek: 6600, siri: 6300, alexa: 6000, piccolo: 6600, bakugo: 6600, mrbeast: 6600, doom: 7200, joker: 7200, genji: 6600, shangchi: 6600, angel: 6000, medico: 6000, ingeniero: 6000, ritmo: 6300, escudera: 6300, doraemon: 7200, bola: 7200, estrella: 7500, golem: 6600, mechakaiju: 24000, glacial: 6000, subaru: 6600, enten: 7200, claude: 6000, chatgpt: 6000, grok: 6300, gemini: 6300, copilot: 6000, perplexity: 6000, metaai: 6000, duo: 5400, vegeta: 7500, mecamaru: 7200, broly: 9000, balatro: 6300, madeline: 5700, miku: 6000, peacemaker: 6000, kai: 5100, cole: 5100, jay: 5100, zane: 5100, reyhielo: 6000, gunter: 5700, lich: 8400, tron: 6600, dio: 8400 };
function getCoins() { if (store('asedio_dev') === '1') return 999999; return parseInt(store('asedio_monedas') || '0', 10) || 0; }   // modo developer: dinero infinito
function setCoins(v) { if (store('asedio_dev') === '1') return; store('asedio_monedas', String(Math.max(0, Math.floor(v)))); }   // en modo developer no se gasta nada
function getUnlocked() { try { return JSON.parse(store('asedio_desbloqueados') || '[]'); } catch (e) { return []; } }
const oculto = id => id === 'yo' && !getUnlocked().includes(id);   // el personaje secreto (secreto.js): hasta que se consigue, como si no existiera; ni el modo developer lo enseña
const aLaVista = () => CHARS.filter(c => !oculto(c.id));
function isUnlocked(id) { return !oculto(id) && (!PRICES[id] || store('asedio_todos') === '1' || getUnlocked().includes(id)); }


// =============================================================== sinergias
// entre personajes del mismo equipo (cerca uno del otro) y de un personaje en un mapa concreto
const AVENGERS = ['tronador', 'armadura', 'verde', 'aracnido', 'hechicero', 'garras', 'estrella'], SORCERERS = ['infinito', 'boxeador', 'proyector', 'hermano', 'mecamaru'];
const SYNERGIES = [
  { id: 'aventura', chars: ['aventurero', 'perrito'], name: '¡Hora de aventuras!', desc: 'Juntos pegan un 20 % más. Cuando Jake se hace gigante, Finn recibe un escudo de 3 s.' },
  { id: 'oooh', chars: ['arrendajo', 'mapache'], name: '¡Ooooooh!', desc: 'Van un 15 % más rápido, y cada 25 enemigos que matan juntos sueltan un grito que aturde alrededor.' },
  { id: 'boda', chars: ['sonrisa', 'aura'], name: 'Recién casados', desc: 'El aura de The Aura Farmer hace crecer la sonrisa de Lord Verity el doble de rápido y sus súbditos pegan más. Si uno lanza la ulti cerca del otro, explosión de corazones que cura un 30 % a los dos.' },
  { id: 'rotacion', chars: ['tusk', 'gyro'], name: 'Rotación dorada', desc: 'Las uñas de Tusk ganan rotación dorada (+30 % de daño) y los actos suben un 25 % antes. Las bolas de Gyro aturden más.' },
  { id: 'maestro', chars: ['infinito', 'boxeador'], name: 'Maestro y alumno', desc: 'El Destello oscuro sale el doble de veces y el dominio de Gojo dura 3 s más.' },
  { id: 'amigos', chars: ['hermano', 'boxeador'], name: 'Mejores amigos', desc: 'La palmada de Aoi Todo también intercambia su sitio con el de Itadori, y los dos pegan un 10 % más.' },
  { id: 'hechiceros', group: SORCERERS, min: 2, name: 'Hechiceros', desc: 'Cada hechicero del equipo hace que los dominios duren 1 s más y aguanten más golpes.' },
  { id: 'vengadores', group: AVENGERS, min: 2, name: 'Vengadores reunidos', desc: 'Cada Vengador del equipo da un 8 % más de daño a todos los Vengadores.' },
  { id: 'inevitable', chars: ['thanos'], with: AVENGERS, name: 'Inevitable', desc: 'Los Vengadores pegan un 20 % más cerca de Thanos, y los portales llevan más a menudo a las gemas que le faltan.' },
  { id: 'inmortales', chars: ['mercenario', 'garras'], name: 'Inmortales', desc: 'Los dos regeneran 2 de vida por segundo.' },
  { id: 'rivales', chars: ['centella', 'caos'], name: 'Rivales', desc: 'Van un 20 % más rápido y la ulti se carga un 25 % antes.' },
  { id: 'liga', chars: ['sombra', 'paragon'], name: 'La Liga', desc: 'Los batarangs aturden y Superman pega un 15 % más.' },
  { id: 'superman', chars: ['coloso', 'paragon'], name: 'Soy Superman', desc: 'La máquina de guerra del Gigante de Hierro dura 4 s más.' },
  { id: 'fuegohielo', chars: ['cadena', 'escarcha'], name: 'Fuego y hielo', desc: 'Un enemigo congelado y quemado a la vez explota.' },
  // las de los personajes nuevos (efectos genéricos: dmg, spd, cd, regen y, en grupos, por cada miembro)
  { id: 'saiyan', group: ['guerrero', 'vegeta', 'broly'], min: 2, dmgPer: 0.1, ultPer: 0.002, name: 'Orgullo saiyan', desc: 'Cada saiyan del equipo da un 10 % más de daño a todos los saiyans y la ulti se carga antes.' },
  { id: 'ninjago', group: ['kai', 'cole', 'jay', 'zane'], min: 2, cdPer: 0.08, name: '¡Ninjago!', desc: 'Cada ninja del equipo hace que las habilidades de todos los ninjas vuelvan un 8 % antes.' },
  { id: 'overwatch', group: ['angel', 'ritmo', 'escudera', 'paladin', 'bola', 'segador'], min: 2, regenPer: 0.8, name: 'Los héroes nunca mueren', desc: 'Cada héroe de Overwatch del equipo hace que todos ellos regeneren 0,8 de vida por segundo.' },
  { id: 'mk', chars: ['cadena', 'glacial'], dmg: 1.2, name: 'Mortal Kombat', desc: 'Fuego contra hielo: los dos pegan un 20 % más cuando luchan cerca.' },
  { id: 'medicos', chars: ['angel', 'medico'], regen: 2, name: 'Médicos de guardia', desc: 'Los dos regeneran 2 de vida por segundo.' },
  { id: 'ia', chars: ['claude', 'chatgpt', 'grok', 'gemini', 'copilot', 'perplexity', 'metaai'], cd: 0.85, name: 'Inteligencias artificiales', desc: 'Calculan juntos: habilidades un 15 % antes.' },
  { id: 'musica', chars: ['miku', 'ritmo'], spd: 1.15, name: 'Dúo musical', desc: 'Van un 15 % más rápido al ritmo de la música.' },
  { id: 'gunter', chars: ['reyhielo', 'gunter'], dmg: 1.25, name: 'Mi querido Gunter', desc: 'El Rey Hielo y su pingüino favorito pegan un 25 % más.' },
  { id: 'ooo2', chars: ['aventurero', 'reyhielo'], spd: 1.15, name: '¡Devuélveme a la princesa!', desc: 'Finn va un 15 % más rápido persiguiendo al Rey Hielo… y el Rey Hielo huyendo.' },
  { id: 'titanes', chars: ['golem', 'mechakaiju'], dmg: 1.15, name: 'Titanes', desc: 'Los dos gigantes pegan un 15 % más.' },
];
const MAP_SYN = [
  { char: 'elastico', map: 'barco', name: 'Rey de los piratas', desc: 'No resbala cuando el barco se inclina y pega un 20 % más.' },
  { char: 'furia', map: 'barco', name: 'Isla de Berk', desc: 'El vuelo dura el doble.' },
  { char: 'respiro', map: 'tren', name: 'Tren infinito', desc: 'Pega un 25 % más y regenera vida.' },
  { char: 'minero', map: 'cubos', name: 'En casa', desc: 'Doble de bloques al picar, el agua no le frena y la lava le hace la mitad.' },
  { char: 'saltarin', map: 'reino', name: 'Su reino', desc: 'Los bloques ? le dan siempre algo bueno y las tuberías no tienen espera.' },
  { char: 'explorador', map: 'bosque', name: 'El elegido', desc: 'La espada del templo le dura el doble.' },
  { char: 'tirano', map: 'estrella', name: 'Lord de la estación', desc: 'Torretas a mitad de precio y el superláser no le daña.' },
  { char: 'aracnido', map: 'ciudad', name: 'Vecino amigable', desc: 'Va un 25 % más rápido entre los edificios.' },
  { char: 'kaiju', map: 'ciudad', name: 'Monstruo en la ciudad', desc: 'Pega un 30 % más.' },
  { char: 'cazaespectros', map: 'cementerio', name: '¿A quién vas a llamar?', desc: 'Pega un 30 % más a los fantasmas del pueblo.' },
  { char: 'acechador', map: 'nave', name: 'Polizón', desc: 'El sigilo dura 5 s más.' },
  { char: 'mago', map: 'hogwarts', name: 'Alumno aventajado', desc: 'Habilidades un 25 % antes y los cuadros no le disparan.' },
  { char: 'hechicero', map: 'hogwarts', name: 'Alumno aventajado', desc: 'Habilidades un 25 % antes y los cuadros no le disparan.' },
  { char: 'espartano', map: 'nieve', name: 'Fimbulwinter', desc: 'Pega un 20 % más en el frío.' },
  { char: 'tusk', map: 'desierto', name: 'Carrera por el desierto', desc: 'Va un 20 % más rápido.' },
  { char: 'gyro', map: 'desierto', name: 'Carrera por el desierto', desc: 'Va un 20 % más rápido.' },
  { char: 'rayo', map: 'desierto', name: 'Ruta 66', desc: 'Va un 20 % más rápido.' },
  { char: 'guerrero', map: 'namek', dmg: 1.2, name: 'Planeta Namek', desc: 'Pega un 20 % más.' },
  { char: 'vegeta', map: 'namek', dmg: 1.2, name: 'Planeta Namek', desc: 'Pega un 20 % más.' },
  { char: 'broly', map: 'namek', dmg: 1.2, name: 'Planeta Namek', desc: 'Pega un 20 % más.' },
  { char: 'glacial', map: 'nieve', dmg: 1.2, name: 'Lin Kuei', desc: 'Pega un 20 % más en el frío.' },
  { char: 'glacial', map: 'hielo', dmg: 1.2, name: 'Lin Kuei', desc: 'Pega un 20 % más en el frío.' },
  { char: 'reyhielo', map: 'ooo', dmg: 1.2, name: 'Rey de Ooo', desc: 'Pega un 20 % más en su tierra.' },
  { char: 'aventurero', map: 'ooo', spd: 1.2, name: 'En casa', desc: 'Va un 20 % más rápido.' },
  { char: 'infinito', map: 'shibuya', dmg: 1.2, name: 'Incidente de Shibuya', desc: 'Pega un 20 % más.' },
  { char: 'boxeador', map: 'shibuya', dmg: 1.2, name: 'Incidente de Shibuya', desc: 'Pega un 20 % más.' },
  { char: 'espartano', map: 'coliseo', dmg: 1.2, name: 'Arena de los dioses', desc: 'Pega un 20 % más.' },
  { char: 'kai', map: 'futuro', cd: 0.8, name: 'Nueva Ninjago', desc: 'Habilidades un 20 % antes.' },
];
const SYN_R2 = 420 * 420;   // distancia para que funcionen las de pareja
const vaFam = Q => Q.c.de || Q.c.id;   // id del personaje, también si juega con una variante (variantes.js)
function synPartners(Q, ids) { return players.filter(o => o !== Q && !o.dead && ids.includes(o.c.de || o.c.id) && d2(o.x, o.y, Q.x, Q.y) < SYN_R2); }
function synergyUpdate(dt) {   // cada medio segundo recalcula qué sinergias tiene activas cada jugador
  game.synT = (game.synT || 0) - dt;
  if (game.synT <= 0) {
    game.synT = 0.5;
    for (const Q of players) {
      const prev = Q.syn || new Set(), now = new Set(); let dmg = 1, spd = 1, cd = 1;
      if (!Q.dead) {
        for (const S of SYNERGIES) {
          if (S.group) { const n = players.filter(o => !o.dead && S.group.includes(vaFam(o))).length; if (S.group.includes(vaFam(Q)) && n >= S.min) { now.add(S.id); if (S.id === 'vengadores') dmg *= 1 + 0.08 * n; if (S.dmgPer) dmg *= 1 + S.dmgPer * n; if (S.cdPer) cd *= Math.max(0.5, 1 - S.cdPer * n); Q.synN = Q.synN || {}; Q.synN[S.id] = n; Q.synHech = S.id === 'hechiceros' ? n : Q.synHech; } continue; }
          if (S.with) { if (vaFam(Q) === 'thanos' && players.some(o => !o.dead && S.with.includes(vaFam(o)))) now.add(S.id); else if (S.with.includes(vaFam(Q)) && synPartners(Q, ['thanos']).length) { now.add(S.id); dmg *= 1.2; } continue; }
          if (!S.chars.includes(vaFam(Q))) continue;
          if (!synPartners(Q, S.chars.filter(k => k !== vaFam(Q))).length) continue;
          now.add(S.id); if (S.dmg) dmg *= S.dmg; if (S.spd) spd *= S.spd; if (S.cd) cd *= S.cd;
          if (S.id === 'aventura') dmg *= 1.2; if (S.id === 'oooh') spd *= 1.15; if (S.id === 'amigos') dmg *= 1.1; if (S.id === 'rivales') spd *= 1.2;
          if (S.id === 'rotacion' && vaFam(Q) === 'tusk') dmg *= 1.3; if (S.id === 'liga' && vaFam(Q) === 'paragon') dmg *= 1.15;
        }
        if (!now.has('hechiceros')) Q.synHech = 0;
        for (const M of MAP_SYN) if (M.char === vaFam(Q) && M.map === curBiome && !game.lobby) {
          now.add('map:' + M.map); if (M.dmg) dmg *= M.dmg; if (M.spd) spd *= M.spd; if (M.cd) cd *= M.cd;
          if (['elastico', 'kaiju', 'cazaespectros', 'espartano', 'respiro'].includes(vaFam(Q))) dmg *= vaFam(Q) === 'kaiju' || vaFam(Q) === 'cazaespectros' ? 1.3 : vaFam(Q) === 'respiro' ? 1.25 : 1.2;
          if (['aracnido'].includes(vaFam(Q))) spd *= 1.25; if (['tusk', 'gyro', 'rayo'].includes(vaFam(Q))) spd *= 1.2; if (['mago', 'hechicero'].includes(vaFam(Q))) cd *= 0.75;
        }
      }
      for (const id of now) if (!prev.has(id) && !game.lobby) {   // aviso al formarse
        const S = SYNERGIES.find(q => q.id === id) || MAP_SYN.find(q => 'map:' + q.map === id && q.char === vaFam(Q));
        if (S) asP(Q, () => { const tx = '⚡ Sinergia: ' + S.name; if (!Q.fusKind && !texts.some(o => o.txt === tx && d2(o.x, o.y, Q.x, Q.y - 62) < 320 ** 2)) addText(Q.x, Q.y - 62, tx, '#fde68a', 15, true, 1.6); rings.push({ x: Q.x, y: Q.y, r: 0, max: 70, t: 0, life: 0.4, color: '#fde68a' }); });
      }
      Q.syn = now; Q.synDmg = dmg; Q.synSpd = spd; Q.synCd = cd;
    }
  }
  for (const Q of players) {   // efectos que van por tiempo
    if (Q.dead || !Q.syn) continue;
    if (Q.syn.has('inmortales')) Q.hp = Math.min(Q.maxHp, Q.hp + 2 * dt);
    for (const S of SYNERGIES) if (Q.syn.has(S.id)) { const n = (Q.synN && Q.synN[S.id]) || 1; if (S.regen) Q.hp = Math.min(Q.maxHp, Q.hp + S.regen * dt); if (S.regenPer) Q.hp = Math.min(Q.maxHp, Q.hp + S.regenPer * n * dt); if (S.ultPer) Q.ult = Math.min(1, Q.ult + S.ultPer * n * dt); }
    if (Q.syn.has('map:tren') && vaFam(Q) === 'respiro') Q.hp = Math.min(Q.maxHp, Q.hp + 2 * dt);
    if (Q.syn.has('rivales') && !ultLocked(Q)) Q.ult = Math.min(1, Q.ult + 0.004 * dt);
    if (Q.syn.has('aventura') && vaFam(Q) === 'perrito') { if (Q.giant > 0 && !Q.synGiant) for (const o of synPartners(Q, ['aventurero'])) o.shield = Math.max(o.shield || 0, 3); Q.synGiant = Q.giant > 0; }
    if (Q.syn.has('oooh') && vaFam(Q) === 'arrendajo') { const k = stats.kills; if (Q.synK === undefined) Q.synK = k; if (k - Q.synK >= 25) { Q.synK = k; for (const o of [Q].concat(synPartners(Q, ['mapache']))) asP(o, () => { H.stun(220, 1.2, '#60a5fa'); addText(o.x, o.y - 50, '¡OOOOOOH!', '#93c5fd', 20, true, 1); }); sfx('whistle'); } }
  }
  if (players.some(Q => Q.syn && Q.syn.has('fuegohielo'))) {   // congelado + quemado = explosión
    game.fhT = (game.fhT || 0) - dt;
    if (game.fhT <= 0) { game.fhT = 0.3; const Q = players.find(q => q.syn && q.syn.has('fuegohielo')); for (const e of enemies) if (!e.dead && e.dot && ((e.frozen || 0) > 0 || (e.slow || 0) > 0.5) && !e.fhBoom) { e.fhBoom = true; asP(Q, () => explosionAt(e.x, e.y, 60 * Q.wDmg, 90, '#93c5fd')); } }
  }
}
function synHas(Q, id) { return !!(Q && Q.syn && Q.syn.has(id)); }
function bodaHearts() {   // Recién casados: al lanzar la ulti cerca de la pareja, corazones que curan a los dos
  if (!synHas(P, 'boda')) return;
  for (const o of [P].concat(synPartners(P, ['sonrisa', 'aura']))) { o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.3); for (let k = 0; k < 14; k++) { const a = Math.random() * TAU; particles.push({ x: o.x, y: o.y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140 - 60, t: 0, life: 0.9, color: k % 2 ? '#f472b6' : '#fda4af', size: 6 }); } addText(o.x, o.y - 50, '♥ +30 %', '#f9a8d4', 16, true, 1); }
}
function buildSynPanel() {
  const wrap = $('synList'); wrap.innerHTML = '';
  const tit = (t, d) => { const h = document.createElement('div'); h.className = 'syntit'; h.innerHTML = `<b>${t}</b><span>${d}</span>`; wrap.appendChild(h); };
  const DUOS = Duos.L.map(d => ({ name: d.n, desc: d.como, chars: [d.a, d.b], duo: 1 }));   // ultis combinadas (duos.js)
  tit('Ultis combinadas', 'Saltan solas cuando las técnicas de los dos coinciden. También valen con un aliado rescatado: lanza tu ulti a su lado.');
  for (const S of DUOS.concat(SYNERGIES)) {
    if (S === SYNERGIES[0]) tit('Sinergias', 'Ventajas por jugar cerca de ciertos compañeros.');
    const ids = S.group || (S.with ? S.chars.concat(['tronador']) : S.chars);
    const row = document.createElement('div'); row.className = 'synrow';
    const icons = document.createElement('div'); icons.className = 'synicons';
    ids.forEach((id, k) => {
      const i = CHARS.findIndex(c => c.id === id); if (i < 0) return;
      if (k) { const plus = document.createElement('span'); plus.className = 'synplus'; plus.textContent = S.with && k === 1 ? '+ Vengadores' : '+'; icons.appendChild(plus); if (S.with && k === 1) return; }
      const b = document.createElement('button'); b.className = 'synchar' + (isUnlocked(id) ? '' : ' locked'); b.title = isUnlocked(id) ? 'Jugar con ' + CHARS[i].name : 'Bloqueado';
      b.innerHTML = `<canvas width="96" height="96"></canvas><span style="color:${CHARS[i].color}">${CHARS[i].name}</span>`;
      b.addEventListener('click', () => { if (!isUnlocked(id)) { addText(me.x, me.y - 40, `${CHARS[i].name} está bloqueado (vestuario)`, '#fca5a5', 14, true, 1.2); return; } if (state === 'netguest') { closePanel(); lastCharIdx = i; guestJoin(i); return; } lobbyPick(i); });
      icons.appendChild(b);
      const pc = b.querySelector('canvas').getContext('2d'); pc.setTransform(2, 0, 0, 2, 0, 0); withCtx(pc, () => drawAvatar(CHARS[i], 24, 25, 0.5, { t: 1.3, scale: 0.9 }));
    });
    const info = document.createElement('div'); info.className = 'syninfo'; if (S.duo) row.classList.add('duo'); info.innerHTML = `<b>⚡ ${S.name}</b><span>${S.desc}</span>`;
    row.appendChild(icons); row.appendChild(info); wrap.appendChild(row);
  }
}
// =============================================================== modos de juego
const MODES = {
  normal: { name: 'Normal', col: '#94a3b8', desc: 'Oleadas con descansos y un jefe cada 5 oleadas.' },
  jefes: { name: 'Jefe tras jefe', col: '#ef4444', desc: 'Solo jefes, uno detrás de otro y cada vez más fuertes. Más monedas por partida.' },
  horda: { name: 'Horda infinita', col: '#f97316', desc: 'Sin descansos: las oleadas se encadenan, salen más enemigos y los jefes llegan igual. ¿Cuánto aguantas?' },
  caos: { name: 'Caos', col: '#c084fc', desc: 'Cada 30 s cambia una regla al azar: enemigos gigantes, todo explota, el doble de daño para todos…' },
  versus: { name: '⚔ Versus', col: '#fb7185', desc: '<b>Duelo al mejor de tres.</b> Contra un amigo en línea o contra la máquina. Vida y daño igualados, la C desde el principio y la ulti se carga sola. El círculo se va cerrando.' },
  diario: { name: 'Desafío diario', col: '#facc15', desc: '' },
  lab: { name: '🛠️ Laboratorio', col: '#38bdf8', dev: true, desc: 'Modo developer: entras al mapa sin oleadas y desde un panel pones los enemigos y jefes que quieras. Inmortal, sin esperas… para probarlo todo. No da monedas.' },
};
let curMode = MODES[store('asedio_modo')] && (!MODES[store('asedio_modo')].dev || store('asedio_dev') === '1') ? store('asedio_modo') : 'normal';
const CHAOS = {
  gigantes: { name: 'Gigantes', desc: 'Los enemigos salen enormes y con el doble de vida' },
  mini: { name: 'Miniaturas', desc: 'Enemigos diminutos, rápidos y frágiles' },
  rapidos: { name: 'A toda prisa', desc: 'Los enemigos van un 50 % más rápido' },
  explosivos: { name: 'Todo explota', desc: 'Cada enemigo que muere explota y daña a los de alrededor' },
  cristal: { name: 'Cañón de cristal', desc: 'Todo el mundo hace el doble de daño, tú también lo recibes' },
  lluvia: { name: 'Tormenta', desc: 'Caen rayos sin parar alrededor tuyo que dañan a los enemigos' },
  turbo: { name: 'Turbo', desc: 'Todo el mundo va más rápido' },
  oro: { name: 'Fiebre del oro', desc: 'La experiencia vale el doble' },
  vampiro: { name: 'Vampiros', desc: 'Cada enemigo eliminado te cura 1' },
};
const CHAOS_KEYS = Object.keys(CHAOS);
function rule(k) { return !!(game && game.mode && (game.chaos === k || (game.daily && game.daily.includes(k)))); }
function todayKey() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function dailySpec() {   // lo mismo para todo el mundo el mismo día
  const seed = todayKey(); let h = seed;
  const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  rnd(); rnd();
  let idx = Math.floor(rnd() * CHARS.length); if (Secreto.es(CHARS[idx].id)) idx = 0; const map = MAP_KEYS[Math.floor(rnd() * MAP_KEYS.length)];
  const r1 = CHAOS_KEYS[Math.floor(rnd() * CHAOS_KEYS.length)]; let r2 = r1; while (r2 === r1) r2 = CHAOS_KEYS[Math.floor(rnd() * CHAOS_KEYS.length)];
  return { seed, idx, map, rules: [r1, r2] };
}
function dailyText() { const d = dailySpec(); return `Hoy juegas con <b>${CHARS[d.idx].name}</b> en <b>${BIOMES[d.map].name}</b> con dos reglas: <b>${CHAOS[d.rules[0]].name}</b> (${CHAOS[d.rules[0]].desc.toLowerCase()}) y <b>${CHAOS[d.rules[1]].name}</b> (${CHAOS[d.rules[1]].desc.toLowerCase()}). La primera partida del día da el doble de monedas. Mejor de hoy: ${fmtTime(parseFloat(store('asedio_diario_' + d.seed) || '0'))}.`; }
function buildModeButtons() {
  const wrap = $('modeButtons'); if (!wrap) return; wrap.innerHTML = '';
  for (const k in MODES) {
    if (MODES[k].dev && !isDev()) continue;   // el laboratorio solo con el modo developer
    const b = document.createElement('button'); b.textContent = MODES[k].name; b.style.color = curMode === k ? MODES[k].col : '';
    if (curMode === k) b.classList.add('sel');
    b.addEventListener('click', () => { curMode = k; store('asedio_modo', k); buildMapButtons(); sfx('pickup'); });
    wrap.appendChild(b);
  }
  const ms = MAP_SYN.filter(q => q.map === OPT.map); $('modeDesc').innerHTML = (curMode === 'diario' ? dailyText() : MODES[curMode].desc) + (ms.length && curMode !== 'diario' ? `<br><span style="color:#fde68a">⚡ Sinergias en este mapa: ${ms.map(q => `<b>${CHARS.find(c => c.id === q.char).name}</b> (${q.name}: ${q.desc.toLowerCase()})`).join(' · ')}</span>` : '');
  $('mapsPanel').classList.toggle('esvs', curMode === 'versus');
  if (curMode === 'versus') { $('modeDesc').innerHTML = MODES.versus.desc; Versus.opciones($('modeDesc')); }
  const mi = BIOMES[OPT.map] && BIOMES[OPT.map].mi; if (curMode !== 'versus' && mi != null && curMode !== 'diario') $('modeDesc').innerHTML += `<br><span style="color:${Mitos.worlds[mi][3]}">Santuarios: pisa uno y ganas <b>${Mitos.worlds[mi][4]}</b> (cada 14 s).</span>`;
  $('mapaNom').textContent = curMode === 'diario' ? 'Desafío diario' : OPT.map === 'aleatorio' ? 'Mapa al azar' : BIOMES[OPT.map].name; mapaVivo();
  $('mapButtons').style.opacity = curMode === 'diario' ? 0.35 : 1; $('mapButtons').style.pointerEvents = curMode === 'diario' ? 'none' : '';
}
function startMode(daily) {
  game.mode = curMode === 'diario' && !daily ? 'normal' : curMode;
  if (game.mode === 'jefes') { game.phase = 'rest'; game.phaseT = 4; banner('Jefe tras jefe', 'El primer jefe llega en 4 s'); }
  else if (game.mode === 'lab') labStart();
  else if (game.mode === 'versus') game.banner = 0;
  else if (game.mode === 'horda') banner('Horda infinita', 'Sin descansos. Aguanta todo lo que puedas');
  else if (game.mode === 'caos') { game.chaosT = 25; banner('Modo caos', 'Cada 30 s cambia una regla'); }
  else if (game.mode === 'diario') {
    game.daily = daily.rules; game.dailySeed = daily.seed; game.dailyFirst = store('asedio_diario_hecho') !== String(daily.seed);
    store('asedio_diario_hecho', String(daily.seed));
    banner('Desafío diario', daily.rules.map(k => CHAOS[k].name).join(' + '));
  }
}
function modeTick(dt) {
  if (game.mode === 'caos') {
    game.chaosT -= dt;
    if (game.chaosT <= 0) {
      game.chaosT = 30; let k = game.chaos; while (k === game.chaos) k = CHAOS_KEYS[Math.floor(Math.random() * CHAOS_KEYS.length)];
      game.chaos = k; banner('¡Caos! ' + CHAOS[k].name, CHAOS[k].desc); game.flash = 0.25; sfx('jackpot');
    }
  }
  if (rule('lluvia')) { game.rainT = (game.rainT || 0) - dt; if (game.rainT <= 0) { game.rainT = 1.2; const a = Math.random() * TAU, d = rand(80, 420); lightningAt(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 30 + game.wave * 4); } }
  game.achT = (game.achT || 0) - dt; if (game.achT <= 0) { game.achT = 1; achCheck(); }
}

// =============================================================== logros
const ACH = [
  { id: 'sangre', name: 'Primera sangre', desc: 'Elimina a tu primer enemigo', c: 20, t: x => x.k >= 1 },
  { id: 'cien', name: 'Centenar', desc: 'Elimina a 100 enemigos en una partida', c: 50, t: x => x.k >= 100 },
  { id: 'quinientos', name: 'Exterminador', desc: 'Elimina a 500 enemigos en una partida', c: 120, t: x => x.k >= 500 },
  { id: 'mil', name: 'Mil bajas', desc: 'Elimina a 1000 enemigos en una partida', c: 250, t: x => x.k >= 1000 },
  { id: 'tot5k', name: 'Veterano', desc: 'Elimina a 5000 enemigos en total', c: 150, t: x => x.tk >= 5000 },
  { id: 'tot25k', name: 'Leyenda viva', desc: 'Elimina a 25 000 enemigos en total', c: 500, t: x => x.tk >= 25000 },
  { id: 'jefe1', name: 'Matagigantes', desc: 'Derrota a tu primer jefe', c: 80, t: x => x.b >= 1 },
  { id: 'jefe3', name: 'Triple corona', desc: 'Derrota a 3 jefes en una partida', c: 200, t: x => x.b >= 3 },
  { id: 'jefe25', name: 'Cazador de jefes', desc: 'Derrota a 25 jefes en total', c: 300, t: x => x.tb >= 25 },
  { id: 'ola10', name: 'Resistente', desc: 'Llega a la oleada 10', c: 100, t: x => x.w >= 10 },
  { id: 'ola20', name: 'Incansable', desc: 'Llega a la oleada 20', c: 250, t: x => x.w >= 20 },
  { id: 'ola30', name: 'Inmortal', desc: 'Llega a la oleada 30', c: 500, t: x => x.w >= 30 },
  { id: 'min10', name: 'Diez minutos', desc: 'Aguanta 10 minutos en una partida', c: 150, t: x => x.t >= 600 },
  { id: 'min20', name: 'Media hora casi', desc: 'Aguanta 20 minutos en una partida', c: 300, t: x => x.t >= 1200 },
  { id: 'nivel20', name: 'Bien entrenado', desc: 'Llega al nivel 20 en una partida', c: 150, t: x => x.lv >= 20 },
  { id: 'nivel40', name: 'Al máximo', desc: 'Llega al nivel 40 en una partida', c: 300, t: x => x.lv >= 40 },
  { id: 'golpe1k', name: 'Pegada', desc: 'Haz un golpe de más de 1000 de daño', c: 100, t: x => x.hit >= 1000 },
  { id: 'golpe10k', name: 'Golpe apocalíptico', desc: 'Haz un golpe de más de 10 000 de daño', c: 300, t: x => x.hit >= 10000 },
  { id: 'crit500', name: 'Ojo de halcón', desc: '500 críticos en una partida', c: 100, t: x => x.cr >= 500 },
  { id: 'ultis10', name: 'Ulti tras ulti', desc: 'Lanza 10 ultis en una partida', c: 120, t: x => x.u >= 10 },
  { id: 'partidas10', name: 'Enganchado', desc: 'Juega 10 partidas', c: 60, t: x => x.tg >= 10 },
  { id: 'partidas100', name: 'No puedo parar', desc: 'Juega 100 partidas', c: 400, t: x => x.tg >= 100 },
  { id: 'pjs10', name: 'Versátil', desc: 'Juega con 10 personajes distintos', c: 100, t: x => x.nch >= 10 },
  { id: 'pjs30', name: 'Todoterreno', desc: 'Juega con 30 personajes distintos', c: 300, t: x => x.nch >= 30 },
  { id: 'rico', name: 'Ahorrador', desc: 'Junta 10 000 monedas', c: 200, t: x => x.coins >= 10000 },
  { id: 'leg', name: 'Legendario', desc: 'Consigue una mejora legendaria', c: 80, t: x => x.leg },
  { id: 'evo', name: 'Evolución', desc: 'Consigue una evolución de personaje', c: 60, t: x => x.evo },
  { id: 'intocable', name: 'Intocable', desc: 'Termina una oleada (de la 3 en adelante) sin recibir daño', c: 150, flag: true },
  { id: 'revive', name: 'De vuelta', desc: 'Usa la segunda oportunidad', c: 60, t: x => x.rev },
  { id: 'online', name: 'Mejor en compañía', desc: 'Juega una partida con amigos', c: 100, t: x => x.pl > 1 },
  { id: 'combo100', name: 'Combo imparable', desc: 'Llega a 100 de combo con Speed Blaster', c: 200, t: x => x.combo >= 100 },
  { id: 'act4', name: 'Rotación infinita', desc: 'Llega al ACT 4 con Tusk', c: 200, t: x => x.act >= 4 },
  { id: 'alienx', name: 'Todopoderoso', desc: 'Conviértete en Alien X', c: 100, t: x => x.alx },
  { id: 'dorado', name: 'Las 7 esmeraldas', desc: 'Usa la Súper forma dorada con Sonic', c: 100, t: x => x.sup },
  { id: 'netherita', name: 'Pico definitivo', desc: 'Consigue el pico de netherita con Steve', c: 200, t: x => x.c === 'minero' && x.tier >= 4 },
  { id: 'aura100', name: 'Aura máxima', desc: 'Llega a 100 de aura con The Aura Farmer', c: 80, t: x => x.c === 'aura' && x.aura >= 100 },
  { id: 'modojefes', name: 'Desfile de jefes', desc: 'Derrota a 5 jefes en Jefe tras jefe', c: 300, t: x => x.mode === 'jefes' && x.b >= 5 },
  { id: 'modohorda', name: 'Sin respiro', desc: 'Llega a la oleada 15 en Horda infinita', c: 300, t: x => x.mode === 'horda' && x.w >= 15 },
  { id: 'modocaos', name: 'Amo del caos', desc: 'Aguanta 10 minutos en modo Caos', c: 250, t: x => x.mode === 'caos' && x.t >= 600 },
  { id: 'diario', name: 'Cada día', desc: 'Aguanta 5 minutos en un desafío diario', c: 150, t: x => x.mode === 'diario' && x.t >= 300 },
  { id: 'inspector', name: 'Turista', desc: 'Inspecciona un mapa desde la Mesa de mapas', c: 20, flag: true },
];
function achGot() { try { return JSON.parse(store('asedio_logros') || '{}'); } catch (e) { return {}; } }
function achCount() { return Object.keys(achGot()).filter(k => ACH.some(a => a.id === k)).length; }
function achTotals() { try { return Object.assign({ kills: 0, bosses: 0, games: 0, chars: [] }, JSON.parse(store('asedio_tot') || '{}')); } catch (e) { return { kills: 0, bosses: 0, games: 0, chars: [] }; } }
let achToasts = [];
function achUnlock(a) {
  if (game && (game.mode === 'lab' || game.mode === 'hielo') && !game.lobby) return;   // en el laboratorio y en el Reino Helado no se ganan logros
  const got = achGot(); if (got[a.id]) return;
  got[a.id] = Date.now(); store('asedio_logros', JSON.stringify(got));
  setCoins(getCoins() + a.c); achToasts.push({ a, t: 4 }); sfx('jackpot');
}
function achFlag(id) { const a = ACH.find(q => q.id === id); if (a && !(achGot()[id])) achUnlock(a); }
function achCtx(Q, remote) {
  const T = remote ? { kills: -1e9, bosses: -1e9, games: -1e9, chars: [] } : achTotals(); Q = Q || me || P; const pk = Q && Q.perkLv ? Q.perkLv : {};
  return { k: stats.kills, b: stats.bosses, w: game.wave, t: game.t, lv: Q.level, hit: stats.maxHit, cr: stats.crits, u: Q.ults || 0, mode: game.mode || 'normal', c: vaFam(Q), pl: players.length,
    tk: T.kills + stats.kills, tb: T.bosses + stats.bosses, tg: T.games, nch: remote ? 0 : new Set(T.chars.concat([vaFam(Q)])).size, coins: remote ? 0 : getCoins(),
    leg: !!pk.leg, evo: !!(pk.evo_ab || pk.evo_sec || pk.evo_ult), rev: !!Q.reviveUsed, combo: Q.combo || 0, act: Q.act || 0, alx: !!Q.alienX, sup: Q.superForm > 0, tier: Q.tier || 0, aura: Q.aura || 0 };
}
function achCheck() {
  if (!game || game.lobby || game.inspect || !me || state !== 'playing') return;
  const x = achCtx(), got = achGot();
  for (const a of ACH) if (!got[a.id] && a.t && a.t(x)) achUnlock(a);
  if (net.role === 'host') for (const Q of players) {   // los invitados también consiguen los logros de la partida
    if (Q === me || !Q.inp) continue; const g = grOf(Q); if (!g) continue;
    Q.achSent = Q.achSent || new Set(); const xq = achCtx(Q, true);
    for (const a of ACH) if (a.t && !Q.achSent.has(a.id) && a.t(xq)) { Q.achSent.add(a.id); netSendTo(g, { k: 'ach', id: a.id }); }
  }
}
function achFlagFor(Q, id) { if (Q === me) achFlag(id); else if (net.role === 'host') { const g = grOf(Q); if (g) netSendTo(g, { k: 'ach', id }); } }
function achGuestEnd(m) {   // invitado: al acabar la partida suma sus totales y mira los logros de totales
  const T = achTotals(); T.kills += m.kl || 0; T.bosses += m.b || 0; T.games++; if (me && !T.chars.includes(vaFam(me))) T.chars.push(vaFam(me)); store('asedio_tot', JSON.stringify(T));
  const x = { k: 0, b: 0, w: 0, t: 0, lv: 0, hit: 0, cr: 0, u: 0, mode: '', c: '', pl: 0, tk: T.kills, tb: T.bosses, tg: T.games, nch: T.chars.length, coins: getCoins(), leg: false, evo: false, rev: false, combo: 0, act: 0, alx: false, sup: false, tier: 0, aura: 0 };
  const got = achGot(); for (const a of ACH) if (!got[a.id] && a.t && a.t(x)) achUnlock(a);
}
function achRunEnd() {   // al acabar la partida se suman los totales
  if (!game || game.lobby || game.inspect) return;
  achCheck();
  const T = achTotals(); T.kills += stats.kills; T.bosses += stats.bosses; T.games++; if (me && !T.chars.includes(vaFam(me))) T.chars.push(vaFam(me));
  store('asedio_tot', JSON.stringify(T));
  if (game.mode === 'diario' && game.dailySeed) { const k = 'asedio_diario_' + game.dailySeed; if (game.t > parseFloat(store(k) || '0')) store(k, String(game.t)); }
  achCheck();
}
function buildPerkPanel() {   // todas las mejoras del personaje (y las genéricas) para probarlas en la base
  const Q = me; if (!Q) return;
  const own = Q.perks.map(p => ({ kind: 'perk', p })), gen = UPGRADES.map(u => ({ kind: 'gen', u }));
  const items = own.concat(gen);
  $('perkSub').textContent = `${Q.c.name}: haz clic para ponerte una mejora (cada una hasta su máximo) y pruébala con los muñecos`;
  $('perkList').innerHTML = items.map((it, i) => {
    if (it.kind === 'perk') {
      const p = it.p, lv = Q.perkLv[p.id] || 0, full = lv >= p.max, tag = p.tier === 3 ? '★ Legendaria' : p.tier === 4 ? '◆ Evolución' : 'De ' + Q.c.name;
      const bc = p.tier === 3 ? '#facc15' : p.tier === 4 ? '#c084fc' : Q.c.color, head = i === 0 ? `<h3 class="perkhead" style="color:${Q.c.color}">Mejoras únicas de ${Q.c.name}</h3>` : '';
      return head + `<div class="ach${lv ? ' ok' : ''}" data-i="${i}" style="cursor:${full ? 'default' : 'pointer'};opacity:${full ? 0.75 : 1};border:2px solid ${bc};box-shadow:0 0 10px ${bc}55${p.tier === 3 ? ';background:linear-gradient(135deg,rgba(250,204,21,.12),rgba(0,0,0,0))' : ''}">${Mejoras.html(iconFor(p.name, p.desc), ICON_COLOR[iconFor(p.name, p.desc)] || Q.c.color, p.tier === 3)}<b style="color:${bc}">${p.tier === 3 ? '★ ' : ''}${p.name}</b><span>${p.desc}</span><i>${tag} · ${lv}/${p.max}${full ? ' (máximo)' : ''}</i></div>`;
    }
    const u = it.u, okk = !u.ok || u.ok(), n = (Q.upgrades[u.name] || {}).n || 0, head = i === own.length ? '<h3 class="perkhead" style="color:#94a3b8">Mejoras generales (para todos)</h3>' : '';
    return head + `<div class="ach${n ? ' ok' : ''}" data-i="${i}" style="cursor:${okk ? 'pointer' : 'default'};opacity:${okk ? 1 : 0.5}">${Mejoras.html(iconFor(u.name), ICON_COLOR[iconFor(u.name)])}<b>${u.name}</b><span>${u.desc(u.base)}</span><i>General · puesta ${n} veces${okk ? '' : ' (al máximo o no sirve)'}</i></div>`;
  }).join('');
  for (const el of $('perkList').querySelectorAll('.ach')) el.addEventListener('click', () => {
    const it = items[+el.dataset.i];
    withPlayer(Q, () => {
      let name, color = null, gold = false;
      if (it.kind === 'perk') { const p = it.p; if ((P.perkLv[p.id] || 0) >= p.max) return; p.apply(); P.perkLv[p.id] = (P.perkLv[p.id] || 0) + 1; name = p.name; color = P.c.color; gold = p.tier === 3; }
      else { const u = it.u; if (u.ok && !u.ok()) return; let v = u.base; if (u.int) v = Math.max(1, Math.floor(v)); u.apply(v); name = u.name; }
      const icon = iconFor(name), prev = P.upgrades[name]; P.upgrades[name] = { n: prev ? prev.n + 1 : 1, color, icon, ic: ICON_COLOR[icon] || '#facc15', gold };
      addText(P.x, P.y - 40, name, color || '#4ade80', 16, true); sfx('level');
    });
    buildPerkPanel();
  });
}
function buildAchPanel() {
  const got = achGot(), n = achCount();
  $('achSub').textContent = `${n} de ${ACH.length} logros · cada uno da monedas`;
  $('achList').innerHTML = ACH.map(a => `<div class="ach${got[a.id] ? ' ok' : ''}"><b>${got[a.id] ? '🏆 ' : ''}${a.name}</b><span>${a.desc}</span><i>${got[a.id] ? 'Conseguido · ' : ''}+${a.c} monedas</i></div>`).join('');
}
function drawAchToasts(dt) {
  if (!achToasts.length || game.du) return;   // esperan a que se vaya el rótulo de la ulti combinada
  const T = achToasts[0]; T.t -= dt; if (T.t <= 0) { achToasts.shift(); return; }
  const w = 300, x = VW / 2 - w / 2, y = 96, al = Math.min(1, T.t * 2, (4 - T.t) * 4);
  ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(30,24,6,.92)'; ctx.fillRect(x, y, w, 52); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, 52);
  ctx.textAlign = 'center'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.fillStyle = '#facc15'; ctx.fillText(`🏆 ¡Logro conseguido! +${T.a.c} monedas`, VW / 2, y + 18);
  ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(T.a.name, VW / 2, y + 40); ctx.restore();
}

function runCoins() {
  if (!game || !stats) return 0;
  const df = DIFF[OPT.diff] || DIFF.normal;
  const mm = { jefes: 1.3, horda: 1.25, caos: 1.25, diario: game.dailyFirst ? 2 : 1 }[game.mode] || 1;
  return Math.floor((stats.kills + game.wave * 15 + stats.bosses * 120 + game.t / 3 + (stats.goldBonus || 0)) * df.coins * mm)+(game.trial?.won?150:0);
}
const BIOME_KEYS = ['bosque', 'desierto', 'nieve', 'cementerio', 'ciudad', 'pantano', 'cristal', 'laberinto', 'agencia', 'nave', 'reino', 'estrella', 'cubos', 'tren', 'barco', 'hogwarts', 'coliseo', 'shibuya', 'super', 'namek', 'jurasico', 'camping', 'ooo', 'sanctum', 'claro', 'aleatorio'];
const MAP_KEYS = BIOME_KEYS.filter(k => k !== 'aleatorio');
// miniatura de un mapa: se genera aparte (sin tocar el mapa actual) y se guarda
const MAP_THUMBS = {};
function mapThumb(k) {
  if (MAP_THUMBS[k]) return MAP_THUMBS[k];
  const S = 150, c = document.createElement('canvas'); c.width = S * 2; c.height = S * 2; const g = c.getContext('2d'); g.scale(2, 2);
  if (k === 'aleatorio') { g.fillStyle = '#1f2937'; g.fillRect(0, 0, S, S); g.fillStyle = '#e5e7eb'; g.font = 'bold 80px Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', S / 2, S / 2 + 4); return (MAP_THUMBS[k] = c); }
  if (ftOn(k) && !FT[k].sinfoto) { ftThumb(k, g, S); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(1, 1, S - 2, S - 2); return (MAP_THUMBS[k] = c); }
  const save = { props, mapWalls, mapRooms, mapDoors, baseWalls, solids, curBiome, w: WORLD.w, h: WORLD.h, curEra };
  try {
    curBiome = k; genProps();
    const B = BIOMES[k], sc = S / WORLD.w;
    g.fillStyle = B.base; g.fillRect(0, 0, S, S);
    let sd = 3; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 18; i++) { const x = rn() * S, y = rn() * S, r = 10 + rn() * 26, gr = g.createRadialGradient(x, y, 0, x, y, r), col = i % 2 ? B.patches[0] : B.patches[1]; gr.addColorStop(0, `rgba(${col},.6)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    if(B.mi>=4){g.save();g.scale(sc,sc);sueloAtlas(g,B.mi,0,0,0,WORLD.w,WORLD.h);g.restore()}
    if (k === 'coliseo') { g.fillStyle = '#5b4a3a'; g.fillRect(0, 0, S, S); g.fillStyle = '#c9a66b'; g.beginPath(); g.arc(COLI.x * sc, COLI.y * sc, COLI.R * sc, 0, TAU); g.fill(); g.strokeStyle = '#d6d3d1'; g.lineWidth = 3; g.stroke(); }
    if (k === 'shibuya') { g.fillStyle = '#2a2c31'; g.fillRect(0, 0, S, S); g.fillStyle = '#3f3f46'; g.fillRect(0, SHIB_TRACK.y0 * sc, S, (SHIB_TRACK.y1 - SHIB_TRACK.y0) * sc); g.fillStyle = 'rgba(248,250,252,.7)'; g.fillRect(1250 * sc, 1250 * sc, 700 * sc, 700 * sc); }
    if (k === 'ooo') { const cs = ['#bae6fd', '#f9a8d4', '#5fae52', '#241b36', '#b91c1c']; OOO_Z.forEach((q, i) => { g.fillStyle = cs[i]; g.fillRect(0, q[1] * sc, S, (q[2] - q[1]) * sc); }); }
    if (k === 'sanctum') { g.fillStyle = '#3f7a4a'; g.fillRect(0, 0, S, S); const pl = ['#ec4899', '#38bdf8', '#f8fafc', '#4ade80']; for (let q = 0; q < 12; q++) { g.fillStyle = pl[q % 4]; g.beginPath(); g.moveTo(S / 2, S / 2); g.arc(S / 2, S / 2, S * 0.46, q * TAU / 12, (q + 0.9) * TAU / 12); g.fill(); } g.fillStyle = '#d6d3d1'; g.beginPath(); g.arc(S / 2, S / 2, S * 0.12, 0, TAU); g.fill(); }
    if (k === 'claro') { g.fillStyle = '#565c58'; g.fillRect(0, 0, S, S); g.fillStyle = '#4f9a48'; g.fillRect(S / 2 - GLADE * sc, S / 2 - GLADE * sc, GLADE * 2 * sc, GLADE * 2 * sc); }
    if (k === 'camping') { g.fillStyle = '#16233a'; g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(255,236,170,.5)'; g.beginPath(); g.moveTo(S / 2, S / 2); g.arc(S / 2, S / 2, S * 0.45, -0.5, 0.5); g.fill(); g.fillStyle = '#f97316'; g.beginPath(); g.arc(S * 0.3, S * 0.7, 5, 0, TAU); g.fill(); }
    if (k === 'jurasico') { g.fillStyle = '#2f5a2a'; g.fillRect(0, 0, S, S); g.strokeStyle = '#facc15'; g.lineWidth = 2; for (const pen of [JP.rex, JP.rap]) g.strokeRect(pen.x * sc, pen.y * sc, pen.w * sc, pen.h * sc); g.fillStyle = '#a16207'; g.fillRect(1330 * sc, 1120 * sc, 540 * sc, 260 * sc); }
    if (k === 'namek') { g.fillStyle = '#1d6b5c'; g.fillRect(0, 0, S, S); for (const q of NAMEK_ISL) { g.fillStyle = '#5fbf6a'; g.beginPath(); g.arc(q.x * sc, q.y * sc, q.r * sc, 0, TAU); g.fill(); } }
    if (k === 'tren') { g.fillStyle = '#4d7c34'; g.fillRect(0, 0, S, S); g.fillStyle = '#6b6259'; g.fillRect((TRAIN.x0 - 110) * sc, 0, (TRAIN.x1 - TRAIN.x0 + 220) * sc, S); for (const w of TRAIN_W) { g.fillStyle = '#334155'; g.fillRect(TRAIN.x0 * sc, w.y0 * sc, (TRAIN.x1 - TRAIN.x0) * sc, (w.y1 - w.y0) * sc); } g.fillStyle = '#3b82f6'; g.beginPath(); g.moveTo(TRAIN.x0 * sc, (TRAIN.y0 + 120) * sc); g.quadraticCurveTo(1600 * sc, (TRAIN.y0 - 260) * sc, TRAIN.x1 * sc, (TRAIN.y0 + 120) * sc); g.fill(); }
    if (k === 'barco') { g.fillStyle = '#082030'; g.fillRect(0, 0, S, S); g.fillStyle = '#7c5530'; g.beginPath(); g.ellipse(SHIP.x * sc, SHIP.y * sc, SHIP.a * sc, SHIP.b * sc, 0, 0, TAU); g.fill(); g.strokeStyle = '#3f2a14'; g.lineWidth = 3; g.stroke(); }
    if(typeof Entornos!=='undefined'&&Entornos.themes[k]){
      g.save();g.scale(sc,sc);withCtx(g,()=>Entornos.floor(0,0,WORLD.w,WORLD.h,true));g.restore()
    }
    if (mapRooms) for (const rm of mapRooms) { g.fillStyle = ERAS[rm.era].floor; g.fillRect(rm.x * sc, rm.y * sc, rm.w * sc, rm.h * sc); }
    g.fillStyle = k === 'laberinto' ? '#cdb862' : k === 'nave' ? '#6b7280' : k === 'nieve' ? '#e0f2fe' : k === 'hogwarts' ? '#78716c' : k === 'shibuya' ? '#1f2937' : k === 'super' ? '#9ca3af' : '#6b4a2a';
    for (const w of mapWalls) g.fillRect(w.x * sc, w.y * sc, Math.max(1, w.w * sc), Math.max(1, w.h * sc));
    for (const p of props) { const sp = propSprite(p.kind, p.v), d = Math.max(2, sp.S * p.s * sc * 1.6); g.drawImage(sp.cv, p.x * sc - d / 2, p.y * sc - d / 2, d, d); }
    for (const p of props) if (p.kind === 'tree' || p.kind === 'pine' || p.kind === 'cubetree') { const sp = propSprite(p.kind === 'pine' ? 'pinecanopy' : p.kind === 'cubetree' ? 'cubecanopy' : 'canopy', p.v), d = sp.S * p.s * sc * 1.6; g.globalAlpha = 0.9; g.drawImage(sp.cv, p.x * sc - d / 2, p.y * sc - d / 2, d, d); g.globalAlpha = 1; }
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(1, 1, S - 2, S - 2);
  } catch (e) { console.error(e); }
  props = save.props; mapWalls = save.mapWalls; mapRooms = save.mapRooms; mapDoors = save.mapDoors; baseWalls = save.baseWalls; solids = save.solids; curBiome = save.curBiome; WORLD.w = save.w; WORLD.h = save.h; curEra = save.curEra;
  buildSolidGrid();
  return (MAP_THUMBS[k] = c);
}
function mapaMini(k, g, S) {   // miniatura: la foto del mapa; «al azar» es un mosaico de nueve con una interrogación
  if (k !== 'aleatorio') { if (ftOn(k) && !FT[k].sinfoto) ftThumb(k, g, S); else g.drawImage(mapThumb(k), 0, 0, S, S); return; }
  const L = ['reino', 'nieve', 'ciudad', 'namek', 'hogwarts', 'desierto', 'cristal', 'sanctum', 'ooo'], s = S / 3, pinta = () => { L.forEach((m, i) => { const im = ARTS[m + '-s']; if (im && im.ok) g.drawImage(im, im.naturalWidth * 0.22, im.naturalWidth * 0.22, im.naturalWidth * 0.5, im.naturalWidth * 0.5, (i % 3) * s, Math.floor(i / 3) * s, s, s); }); g.fillStyle = 'rgba(8,10,24,.42)'; g.fillRect(0, 0, S, S); g.font = `900 italic ${S * 0.66}px "Segoe UI", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = S * 0.06; g.strokeStyle = '#2a1204'; g.strokeText('?', S / 2, S * 0.42); const G = g.createLinearGradient(0, S * 0.14, 0, S * 0.68); G.addColorStop(0, '#fff'); G.addColorStop(0.5, '#ffd45e'); G.addColorStop(1, '#ff8a1f'); g.fillStyle = G; g.fillText('?', S / 2, S * 0.42); };
  for (const m of L) artGet(m + '-s'); pinta(); for (const m of L) { const im = ARTS[m + '-s']; if (!im.ok) im.addEventListener('load', () => setTimeout(pinta, 60), { once: true }); }
}
let mapaRaf = 0;
function mapaVivo() {   // vista grande del mapa elegido: un vuelo lento por encima de la foto; «al azar» y el desafío van pasando de uno a otro
  cancelAnimationFrame(mapaRaf); const cv = $('mapaCv'), g = cv.getContext('2d'), W = cv.width, H = cv.height, az = OPT.map === 'aleatorio' || curMode === 'diario', t0 = performance.now(), L = az ? MAP_KEYS.filter(k => ftOn(k) && !FT[k].sinfoto) : [OPT.map]; let last = 0;
  const foto = (k, t, al) => { const im = (!az && !MOBILE && artGet(ftNom(k) + '-m')) || artGet(ftNom(k) + '-s'); if (!im) return; const N = im.naturalWidth, C = FT_DATA[k].caja ? im.naturalHeight : N, z = 0.62 - 0.05 * Math.cos(t * 0.21), w = N * z, h = Math.min(C, w * H / W), x = (N - w) * (0.5 + 0.42 * Math.sin(t * 0.17)), y = (C - h) * (0.5 + 0.42 * Math.sin(t * 0.13 + 1)); g.globalAlpha = al; g.drawImage(im, x, y, w, h, 0, 0, W, H); };
  const paso = now => { if (!$('mapsPanel').classList.contains('show')) return; mapaRaf = requestAnimationFrame(paso); if (now - last < 30) return; last = now; const t = (now - t0) / 1000, i = Math.floor(t / 1.6), f = (t / 1.6) % 1; g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.fillStyle = '#0c1018'; g.fillRect(0, 0, W, H); if (!ftOn(L[0]) || FT[L[0]].sinfoto) { g.drawImage(mapThumb(L[0]), 0, -(W - H) / 2, W, W); return; }
    foto(L[(i * 7) % L.length], t, 1); if (az && f > 0.75) foto(L[((i + 1) * 7) % L.length], t, (f - 0.75) * 4); g.globalAlpha = 1; const G = g.createLinearGradient(0, H * 0.62, 0, H); G.addColorStop(0, 'rgba(6,8,16,0)'); G.addColorStop(1, 'rgba(6,8,16,.88)'); g.fillStyle = G; g.fillRect(0, 0, W, H); }; mapaRaf = requestAnimationFrame(paso);
}
function buildMapButtons() {
  buildModeButtons();
  const wrap = $('mapButtons'); wrap.innerHTML = ''; $('mapsPanel').querySelectorAll(':scope > .btn, :scope > .nxrow').forEach(b => $('mapExtra').append(b));
  for (const k of BIOME_KEYS) {
    const b = document.createElement('button');
    b.className = 'mapbtn';
    const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 264; mapaMini(k, cv2.getContext('2d'), 264);
    b.appendChild(cv2); const lb = document.createElement('span'); lb.textContent = k === 'aleatorio' ? 'Mapa al azar' : BIOMES[k].name; b.appendChild(lb);
    if (OPT.map === k) b.classList.add('sel');
    b.addEventListener('click', () => { OPT.map = k; saveOpt(); buildMapButtons(); if (k !== 'aleatorio' && !game) curBiome = k; });   // en la base solo se guarda la elección
    wrap.appendChild(b);
  }
}
function showDetail(i) {
  if (oculto(CHARS[i].id)) i = 0; if (menuSel !== i) Armario.cierra(); menuSel = i;
  queueMicrotask(()=>window.nexo?.detail(i));
  const c = skView(CHARS[i]);   // con la skin elegida (108-skins.js)
  document.querySelectorAll('.tile').forEach(t => { const k = +t.dataset.i; t.classList.toggle('sel', k === i); t.style.borderColor = k === i ? c.color : ''; });
  const names = ['Vida', 'Velocidad', 'Potencia', 'Alcance'], cols = ['#ef4444', '#38bdf8', '#facc15', '#a3e635'];
  $('detail').style.borderColor = c.color;
  const rl = ROLES.find(q => q[0] === roleOf(c.id));
  $('detail').innerHTML = `<h3 style="color:${c.color}">${c.name} <small>${c.weapon} · <span style="color:${rl[2]}">${rl[1]}</span></small></h3>
    <div><div class="dd">${c.desc}</div>
      ${c.passive ? `<div class="ab"><b style="color:${c.color}">Pasiva · ${c.passive.name}</b>${c.passive.desc}</div>` : ''}
      ${c.id === 'kaiju' ? gzStyleHtml() : ''}${SKINS[c.de || c.id] && c.atlas==null ? skStyleHtml(c.de || c.id) : ''}
      <div class="ab"><b style="color:${c.color}">Clic derecho · ${c.ability.name}</b>${c.ability.desc}</div>
      <div class="ab"><b style="color:${c.color}">Q · Ulti: ${c.ult.name}</b>${c.ult.desc}</div></div>
    <div>${c.bars.map((b, k) => `<div class="bar-row"><span>${names[k]}</span><div class="bar"><i style="width:${Math.round(clamp(b, 0.05, 1) * 100)}%;background:${cols[k]}"></i></div></div>`).join('')}
      ${Armario.boton(c) || (isUnlocked(c.id) ? `<button class="btn primary play" id="btnPlay">Elegir a ${c.name} (Enter)</button>`
        : `<button class="btn play" id="btnPlay" disabled style="opacity:.7;cursor:default;border-color:${RARITY[charRarity(c.id)].col}">🎰 Consíguelo en el gachapón · <span style="color:${RARITY[charRarity(c.id)].col}">${RARITY[charRarity(c.id)].name}</span> (o ${RARITY[charRarity(c.id)].cost} 💎)</button>`)}</div>`;
  $('btnPlay').addEventListener('click', () => { if (!Armario.pulsa(c) && isUnlocked(c.id)) lobbyPick(i); });
  if (c.id === 'kaiju') gzStyleBind();
  if (SKINS[c.de || c.id]) skStyleBind(c.de || c.id);
}
// categorías del vestuario
const ROLES = [['tanque', '🛡 Tanques y defensa', '#60a5fa'], ['dano', '⚔ Ataque y daño', '#f87171'], ['apoyo', '✚ Apoyo y sanadores', '#4ade80']];
const ROLE_OF = {};
for (const id of ['paladin', 'coloso', 'verde', 'kaiju', 'pilota', 'garras', 'thanos', 'paragon', 'espartano', 'motosierra', 'bola', 'estrella', 'golem', 'mechakaiju', 'broly', 'cole']) ROLE_OF[id] = 'tanque';
for (const id of ['chef', 'gema', 'jardinero', 'forjadora', 'hechicero', 'cazaespectros', 'rockera', 'embaucador', 'angel', 'medico', 'ingeniero', 'ritmo', 'escudera', 'claude', 'copilot', 'metaai', 'miku', 'mecamaru', 'doraemon', 'aang', 'frieren']) ROLE_OF[id] = 'apoyo';
ROLE_OF.siri='apoyo';
ROLE_OF.alexa='tanque';
ROLE_OF.gatobotas='dano';
const roleOf = id => ROLE_OF[id] || 'dano';
function buildMenu() {
  const wrap = $('tiles');
  wrap.innerHTML = '';
  const order = []; for (const [r, label, col] of ROLES) { order.push({ head: label, col }); CHARS.forEach((c, i) => { if (roleOf(c.id) === r && !oculto(c.id)) order.push({ c, i }); }); }
  order.forEach(({ c, i, head, col }) => {
    if (head) { const h = document.createElement('div'); h.className = 'rolehead'; h.style.color = col; h.textContent = head; wrap.appendChild(h); return; }
    const el = document.createElement('button'); el.dataset.i = i;
    const locked = !isUnlocked(c.id);
    el.className = 'tile' + (locked ? ' locked' : '');
    el.innerHTML = `<span class="key">${i < 9 ? i + 1 : i === 9 ? 0 : ''}</span><canvas width="128" height="128"></canvas><span class="tn" style="color:${c.color}">${c.name}</span><span class="tw${locked ? ' rar' : ''}"${locked ? ` style="color:${RARITY[charRarity(c.id)].col}"` : ''}>${locked ? '🎰 ' + RARITY[charRarity(c.id)].name : c.weapon}</span>`;
    // al hacer clic solo se elige: para jugar o comprar hay que bajar al botón de la ficha
    el.addEventListener('click', () => { showDetail(i); $('detail').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    wrap.appendChild(el);
    const pc = el.querySelector('canvas').getContext('2d');
    pc.setTransform(2, 0, 0, 2, 0, 0);
    withCtx(pc, () => drawAvatar(skView(c), 33, 34, 0.5, { t: 1.3, scale: 1.15 }));
  });
  showDetail(menuSel);
  window.nexo?.filter();
  const best = parseFloat(store('asedio_mejor') || '0');
  $('bestText').textContent = best > 0 ? `Tu mejor tiempo: ${fmtTime(best)}` : '';
  $('coinsText').textContent = `${getCoins()} monedas`;
  buildMapButtons();
}
function goMenu() { newGame(lastCharIdx || 0, true); }   // ya no hay menú: se vuelve a la base

