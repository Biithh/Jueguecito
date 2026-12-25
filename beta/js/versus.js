'use strict';
// =============================================================== modo versus (24-12-2026, beta): duelo al mejor de tres
//   Contra un amigo en línea (o hasta tres: todos contra todos) o, si no hay nadie conectado, contra la máquina.
//   Cómo funciona: las técnicas solo saben pegar a los de la lista `enemies`, así que cada jugador lleva pegado un «blanco» invisible (type 'jefe', e.vsQ = su jugador).
//   Para su propio dueño ese blanco está muerto; para los demás, vivo. Lo que recibe (daño, aturdir, frenar, empujar…) pasa a su jugador en tras().
//   · game.vs   lo que viaja al invitado: f fase (1 presentación, 2 cuenta atrás, 3 pelea, 4 K.O., 5 final), t segundos en ella, fin cuánto dura, r ronda, g quién gana (idx o -1), w0…w3 rondas ganadas, tl lo que queda de ronda
//   · norma()   iguala el daño de todos (versus-datos.js); aplica() pone un tope para que nadie caiga de un solo golpe
//   · piensa()  la máquina: un jugador más, con las teclas y el ratón puestos por ella
//   El dibujo está en versus-vista.js.
const Versus = (() => {
  const { sin, cos, max, min, hypot, abs, atan2, round, floor, sqrt } = Math, sat = v => max(0, min(1, v));
  const PRES = 3.4, SUELTA = 2.75, CAEN = 2.25, CUENTA = 2.3, KO = 3.5, RONDA = 90, SUBITA = 20, R0 = 540, R1 = 210, ENTRE = .25;
  const DIF = [{ n: 'Fácil', err: .3, re: .42, hab: 2.6, dm: .6, esq: 0, oro: 40 }, { n: 'Normal', err: .15, re: .24, hab: 1.2, dm: .85, esq: .5, oro: 80 }, { n: 'Difícil', err: .06, re: .11, hab: .35, dm: 1, esq: 1, oro: 130 }];
  const B = new Map(); let TU = null, dentro = false, dadas = null;   // blancos · a quién le toca · devolviendo un golpe · copias de las balas rivales
  const on = () => !!(game && game.vs), V = () => game.vs, pelea = () => on() && game.vs.f === 3, dif = () => DIF[OPT.vsD ?? 1] || DIF[1], vivos = () => players.filter(q => !q.dead), deIdx = i => players.find(q => q.idx === i);
  // ---------------------------------------------------------------- blancos
  function blanco(Q) {
    let e = B.get(Q); if (e) return e;
    e = { type: 'jefe', kind: 'rival', vsQ: Q, _id: 9000001 + Q.idx, id: 9000001 + Q.idx, x: Q.x, y: Q.y, r: Q.r, t: ETYPES.jefe, wob: 0, flash: 0, stun: 0, slow: 0, frozen: 0, seed: .5, speed: 0, dmg: 0, dmgScale: 0, xp: 0, _v: [] };
    Object.defineProperty(e, 'dead', { enumerable: true, configurable: true, get: () => Q.dead || P === Q || TU === Q || !players.includes(Q), set(v) { if (v) golpe(e, 1e4, false, true); } });
    Object.defineProperty(e, 'hp', { enumerable: true, configurable: true, get: () => Q.hp, set(n) { const d = Q.hp - n; if (d > 0) golpe(e, d, false, true); } });
    Object.defineProperty(e, 'maxHp', { enumerable: true, configurable: true, get: () => Q.maxHp, set() {} });
    B.set(Q, e); return e;
  }
  function pon() {   // cada fotograma: los blancos siguen en la lista y pegados a su jugador
    for (const Q of [...B.keys()]) if (!players.includes(Q)) B.delete(Q);
    enemies = enemies.filter(e => !e.vsQ); for (const Q of players) { const e = blanco(Q); e.x = e._x = Q.x; e.y = e._y = Q.y; e.r = Q.r; enemies.push(e); }
  }
  // Lo que otro no te puede dar: ni curas ni escudos del rival. Y en la muerte súbita no se cura nadie
  function vigila(Q) {
    for (const k of ['hp', 'shield', 'extraHp', 'bDmg', 'bSpd', 'bRate']) { let v = Q[k]; Object.defineProperty(Q, k, { enumerable: true, configurable: true, get: () => v, set(n) { if (n > (v || 0) && ((TU && TU !== Q) || (k === 'hp' && pelea() && V().ms))) return; v = n; } }); }
  }
  // ---------------------------------------------------------------- daño
  function norma(A) {   // todos pegan parecido por segundo; al que más pega en la partida normal se le deja una pizca
    const u = VERSUS_DATOS[A.skin] ?? VERSUS_DATOS[A.c.id] ?? 90, cerca = A.c.kind === 'melee' || A.c.kind === 'spin';
    return clamp(25 / u * (u / 90) ** .18, .07, .8) * (cerca ? 1.12 : 1) * (VERSUS_AJUSTE[A.skin] ?? VERSUS_AJUSTE[A.c.id] ?? 1) * (A.bot ? dif().dm : 1);
  }
  function golpe(e, d, crit) {
    const Q = e.vsQ, A = P; if (!pelea() || A === Q || TU === Q || Q.dead || !(d > 0)) return; if (!dentro) d *= norma(A);
    e._ac = (e._ac || 0) + d; e._de = A; if (crit) e._cr = 1; e.flash = .08; Q.hurtFlash = max(Q.hurtFlash || 0, .07); Fulgor.hit(A, e, d, crit);
  }
  function aplica(e, dt) {
    const Q = e.vsQ, t = game.t; let inv = false; withPlayer(Q, () => { inv = invulnerable(); }); e._iv = inv ? (e._iv || 0) + dt : max(0, (e._iv || 0) - dt * .6);
    if (!(e._ac > 0) || t - (e._ult ?? -9) < ENTRE) return; let d = e._ac; const A = e._de, crit = e._cr; e._ac = 0; e._cr = 0; if (Q.dead) return;
    if (Q.inf > 0 && inv) { Q.inf -= d * (Q.sixEyes ? .25 : .5); Q.infHit = .3; }   // Infinito de Gojo: se gasta parando golpes
    if (inv || Q.hurtCd > 0) { if (!(e._iv > 3)) { if (!(e._av > t)) { e._av = t + .7; addText(Q.x, Q.y - Q.r - 20, 'Sin efecto', '#cbd5e1', 12, true, .5); } return; } d *= .35; }   // nadie es intocable más de 3 s seguidos
    const M = Q.mechOn && Q.mechMax ? Q.mechMax : Q.maxHp, ul = A && ultLocked(A); e._v = e._v.filter(q => t - q[0] < 4); const s4 = e._v.reduce((s, q) => s + q[1], 0), s1 = e._v.reduce((s, q) => s + (t - q[0] < 1 ? q[1] : 0), 0);
    d = min(d, M * (ul ? .34 : .2) - s1, M * (ul ? .62 : .42) - s4); if (d < 1) return; e._v.push([t, d]); e._ult = t; d *= 1 - min(.4, (Q.armor || 0) * .04);
    const ar = Q.armor, sh = game.shake; Q.armor = 0; dentro = true;
    try { withPlayer(Q, () => { if (P.hurtCd > 0) P.hurtCd = 0; curAttacker = A ? blanco(A) : null; hurt(d); curAttacker = null; }); } finally { dentro = false; Q.armor = ar; }
    if (Q.hurtCd > 0 && Q.hurtCd <= .6) Q.hurtCd = 0; game.shake = max(sh, min(9, d / M * 70)); if (crit) burst(Q.x, Q.y, '#fde047', 6, 200, 3);
    if (A && A !== Q) { A.vsG = (A.vsG || 0) + d; if (!ultLocked(A)) A.ult = min(1, A.ult + d / M * .42); } if (!ultLocked(Q)) Q.ult = min(1, Q.ult + d / M * .3);
    if (d > M * .05) { let x = e._hx || 0, y = e._hy || 0; if (!(t - (e._hT ?? -9) < .4) && A) { x = Q.x - A.x; y = Q.y - A.y; } const h = hypot(x, y); if (h > .01) Choque.empuja(Q, x / h * min(430, d / M * 2700), y / h * min(430, d / M * 2700), .12); }
  }
  function estados(e, dt) {   // lo que las técnicas le han puesto al blanco pasa a su jugador, suavizado
    const Q = e.vsQ, t = game.t, a = max(e.stun || 0, e.frozen || 0); if (a > .05 && !(Q._vsIm > t) && !Choque.pasa(Q)) { Q.vsSt = min(.8, a); Q.vsFr = e.frozen > 0 ? 1 : 0; Q._vsIm = t + Q.vsSt + 2.4; }
    const l = max(e.slow || 0, e.scared || 0, e.confuse || 0, e.charm || 0); if (l > 0) Q.vsSl = max(Q.vsSl || 0, min(1.6, l)); else if (Q.vsSl > 0) Q.vsSl = max(0, Q.vsSl - dt);
    e.stun = e.frozen = e.slow = e.scared = e.confuse = e.charm = 0; e.carry = null; e.ghostly = false; e.guard = e.inv = e.salt = e.air = 0;
    if (e.dot) { const k = e.dot; k.t -= dt; k.tick -= dt; if (k.tick <= 0) { k.tick = .5; const o = players.includes(k.o) ? k.o : players.find(q => q !== Q); if (o && o !== Q) asP(o, () => damageEnemy(e, k.dps * .5 * P.dmgMult, true)); } Q.vsDo = k.color || '#f97316'; if (k.t <= 0) e.dot = null; } else if (Q.vsDo) Q.vsDo = '';
    const x = e.x - e._x, y = e.y - e._y, h = hypot(x, y); if (h > .5 && !Choque.pasa(Q)) { const k = min(1, 620 * dt / h); Q.x += x * k; Q.y += y * k; pushOutSolids(Q); }   // agarres y tirones
    e.flash -= dt;
  }
  // ---------------------------------------------------------------- balas: las del rival se pueden parar y devolver como las de un enemigo
  function turno(Q) {
    if (!on()) return; TU = Q;
    if (dadas) { for (const c of dadas.l) { const b = c.vsB; if (b.dead) continue; if (c.dead || c.life <= 0 || !ebullets.includes(c)) { b.dead = true; continue; }
      if (c.vx * c.vx0 + c.vy * c.vy0 < 0) { b.o = dadas.q; b.vx = c.vx; b.vy = c.vy; b.hit = []; b.target = null; b.homing = 0; b.boomer = false; } else if (c.x !== c.x0 || c.y !== c.y0) { b.x += clamp(c.x - c.x0, -12, 12); b.y += clamp(c.y - c.y0, -12, 12); } } ebullets = ebullets.filter(b => !b.vsB); dadas = null; }
    if (!Q || !pelea()) return; const l = [], k = new Map(); for (const b of bullets) { if (b.dead || b.o === Q) continue; let n = k.get(b.o); if (n === undefined) k.set(b.o, n = norma(b.o)); l.push({ x: b.x, y: b.y, x0: b.x, y0: b.y, vx: b.vx, vy: b.vy, vx0: b.vx, vy0: b.vy, r: b.r || 6, dmg: (b.dmg || 10) * n, life: 9, color: b.color, vsB: b, src: blanco(b.o) }); }
    if (l.length) { ebullets.push(...l); dadas = { q: Q, l }; }
  }
  function paran() {   // muros, escudos y barreras del rival
    for (const b of bullets) {
      if (b.dead || !b.o) continue; const n = (b.dmg || 10) * norma(b.o);
      for (const w of walls) if (w.o !== b.o && segDist(b.x, b.y, w).d < (b.r || 6) + 8) b.dead = true;
      for (const z of blockList) if (z.o !== b.o && abs(b.x - z.x) < 20 + b.r && abs(b.y - z.y) < 20 + b.r) { b.dead = true; z.hp -= n; }
      for (const z of zones) if (z.shell && z.hp > 0 && z.o !== b.o && d2(b.x, b.y, z.x, z.y) < (z.r + b.r) ** 2) { b.dead = true; z.hp -= n; break; }
      for (const Q of players) { if (Q === b.o || Q.dead || b.dead) continue; const h = hypot(b.x - Q.x, b.y - Q.y);
        if (Q.barrier > 0 && h < 85 && h > 20 && abs(angDiff(atan2(b.y - Q.y, b.x - Q.x), Q.angle)) < .95) { b.dead = true; Q.barrierHp -= n * 1.4; }
        else if (Q.spin > 0 && SPIN_EL[Q.c.id] && h < 110) b.dead = true;
        else if (h < Q.r + b.r + 14 && !b.boomer && capBlock(Q, { x: b.x, y: b.y, vx: b.vx, vy: b.vy, dmg: b.dmg || 10 })) b.dead = true; }
      if (b.dead) burst(b.x, b.y, b.color || '#fff', 4, 120, 2);
    }
  }
  // ---------------------------------------------------------------- partida
  const FUERA = new Set(['idx', 'inp', 'view', 'skinReq', 'autoAim', 'bot', 'emote', '_ia']);
  function deCero(Q, x, y) {   // el mismo objeto, como recién creado (los demás guardan referencias a él)
    const base = CHARS.find(c => c.id === (Q.c.de || Q.c.id)), sk = Q.skin; for (const k of Object.keys(Q)) if (!FUERA.has(k)) delete Q[k];
    const idx = Q.idx, au = Q.autoAim; Object.assign(Q, makePlayer(base, x, y)); Q.idx = idx; Q.autoAim = au; if (Q !== me && sk && !Q.skinReq) Q.skinReq = sk; initPlayerExtras(Q);
  }
  const vida = v => round(375 * sqrt(v / 125));
  function prepara(Q) {
    Q.maxHp = Q.hp = vida(Q.maxHp); if (Q.mechMax) Q.mechMax = Q.mechHp = round(vida(Q.mechMax) * .75); Q.evoSec = true; Q.secCd = 0; Q.syn = new Set(); Q.pendingUps = 0; Q.vsSt = Q.vsSl = Q.vsG = 0;
    if (Q.c.id === 'thanos') Q.stones = ['poder', 'espacio', 'realidad'];   // aquí no hay mapas en los que ir a buscarlas
    vigila(Q);
  }
  function creaBot() {
    const L = CHARS.map((c, i) => i).filter(i => CHARS[i].id !== me.c.id && CHARS[i].id !== me.c.de && !(prestado(CHARS[i].id))), k = CHARS.findIndex(c => c.id === OPT.vsR), i = k >= 0 ? k : L[floor(Math.random() * L.length)];
    const Q = makePlayer(CHARS[i], me.x + 200, me.y); Q.idx = 1; Q.bot = 1; Q.skinReq = ''; initPlayerExtras(Q);
    Q.inp = { keys: new Set(), tapped: new Set(), mouse: { x: 0, y: 0, rx: 0, ry: 0, down: false, tap: 0, strumTap: false, tapTime: 0 }, aimX: Q.x + 100, aimY: Q.y }; Q.view = { x: Q.x - 640, y: Q.y - 360, w: 1280, h: 720 }; players = players.concat([Q]);
  }
  const sinBot = () => { players = players.filter(q => !q.bot); };
  function sitio() {   // el claro más despejado del mapa, y cada uno en un lado
    let m = null, nota = 1e9; const W = WORLD.w, H = WORLD.h, C = (ftOn() && FT_DATA[curBiome].copa) || [], m0 = min(R0 + 60, W / 2 - 1), m1 = min(R0 + 60, H / 2 - 1); pfUpdate();
    for (let i = 0; i < 260; i++) { const a = i * 2.4, d = .0625 * sqrt(i), x = clamp(W / 2 + cos(a) * d * W / 2, m0, W - m0), y = clamp(H / 2 + sin(a) * d * H / 2, m1, H - m1); let n = hypot(x - W / 2, y - H / 2) / 500;
      for (let k = 0; k < 90; k++) { const b = k * 2.4, r = R0 * .97 * sqrt(k / 90), u = x + cos(b) * r, v = y + sin(b) * r, p = 1.7 - r / R0; if (!libre(u, v, 24)) n += p; else for (const o of C) if (d2(u, v, o[0], o[1]) < o[2] * o[2] * .6) { n += p * .4; break; } } if (n < nota) { nota = n; m = { x, y }; } }
    sitio.nota = nota; return m;
  }
  const libre = (x, y, r) => sitioLibre(x, y, r) && (!pfOn || pfReachable(x, y));
  function coloca() {
    const a = game.arena, n = players.length, L = [...players].sort((p, q) => p.idx - q.idx); pfUpdate();
    L.forEach((Q, i) => { const g = Math.PI + i * TAU / n; let x = a.x + cos(g) * 235, y = a.y + sin(g) * 235; for (let k = 0; k < 90; k++) { const b = k * 2.4, d = 15 * sqrt(k), X = a.x + cos(g) * 235 + cos(b) * d, Y = a.y + sin(g) * 235 + sin(b) * d; if (libre(X, Y, k < 60 ? 60 : Q.r)) { x = X; y = Y; break; } }
      Q.x = Q.capX0 = x; Q.y = Q.capY0 = y; Q.angle = atan2(a.y - y, a.x - x); Q.aimX = a.x; Q.aimY = a.y; if (Q.inp) { Q.inp.aimX = a.x; Q.inp.aimY = a.y; } });
    updateCam();
  }
  function limpia() { enemies = []; bullets = new OA(); ebullets = []; gems = []; items = []; particles = []; texts = []; bolts = []; rings = []; hazards = []; slashes = new OA(); timers = new OA(); zones = new OA(); walls = new OA(); markers = new OA(); allies = new OA(); minions = new OA(); ghosts = new OA(); dadas = null; TU = null; B.clear(); game.flash = 0; }
  function fase(f, fin) { const v = V(); v.f = f; v.t = 0; v.fin = fin || 0; v.e = 0; }
  function ronda() { const v = V(); v.tl = RONDA; v.ms = 0; v.g = -1; v.ki = -1; v.pf = 0; game.arena = { x: game.arena.x, y: game.arena.y, r: R0, target: R0 }; for (const g of net.peers) { g.last = {}; g.ch = {}; } for (const Q of players) prepara(Q); coloca(); pon(); }
  function monta() {   // newGame ya ha creado a los jugadores (y a los invitados)
    if (net.role === 'guest') return; if (players.length > 2) sinBot(); limpia(); const otra = on(); game.vs = { f: 1, t: 0, fin: PRES, r: 1, g: -1, tl: RONDA, ki: -1, kx: 0, ky: 0, ka: 0, pf: 0, ms: 0, e: 0, w0: 0, w1: 0, w2: 0, w3: 0 };
    game.phase = 'duelo'; game.phaseT = game.spawnT = game.itemT = 1e9; game.banner = 0; game.bannerText = ''; game.portal = game.inv = game.res = null; if (players.length < 2) creaBot(); game.vs.bot = players.some(q => q.bot) ? 1 + (OPT.vsD ?? 1) : 0;
    if (otra) for (const Q of players) deCero(Q, Q.x, Q.y); game.arena = Object.assign(sitio(), { r: R0, target: R0 }); ronda(); showOverlay(null); state = 'playing'; sfx('vspres');
  }
  function siguiente() { V().r++; limpia(); for (const Q of players) deCero(Q, Q.x, Q.y); ronda(); fase(2, .55 + CUENTA); }
  function cae(Q) {   // lo llama playerDown
    const v = V(), e = B.get(Q), A = e && e._de; if (v.f < 3) { Q.hp = Q.maxHp; return; } Q.dead = true; Q.respawnT = 1e9; if (v.f !== 3) return; const q = vivos(); v.ki = Q.idx; v.kx = round(Q.x); v.ky = round(Q.y); v.ka = +(A && A !== Q ? atan2(Q.y - A.y, Q.x - A.x) : Q.angle + Math.PI).toFixed(2);
    if (q.length < 2) acaba(q[0]); else { addText(Q.x, Q.y - 40, 'Eliminado', '#fca5a5', 20, true, 1.6); sfx('vsko'); }
  }
  function acaba(G) { const v = V(); v.g = G ? G.idx : -1; v.pf = G && G.hp >= G.maxHp - 1 && !(G.mechMax && G.mechHp < G.mechMax) ? 1 : 0; if (G) v['w' + G.idx]++; fase(4, KO); ebullets = []; sfx('vsko'); game.shake = max(game.shake, 14); game.flash = max(game.flash, .12); }
  const gano = Q => (V()['w' + Q.idx] || 0) >= 2;
  function reloj(dt) {   // con el tiempo de verdad, no el de la cámara lenta
    const v = V(); v.t += dt; if (players.length < 2 && v.f < 5) { v.g = players[0].idx; v.solo = 1; fase(5); premio(); return; }
    if (v.f === 1) { if (!v.e && v.t >= SUELTA) { v.e = 1; Capsula.cae(); } if (v.t >= PRES) fase(2, CAEN + CUENTA - (PRES - SUELTA)); }
    else if (v.f === 2) { const q = v.fin - v.t; if (!v.e && q < CUENTA - .1) { v.e = 1; sfx('vsronda'); } if (q <= 0) { fase(3); sfx('vspelea'); } }
    else if (v.f === 3) {
      v.tl -= dt; const u = RONDA - v.tl; game.arena.target = R0 + (R1 - R0) * sat((u - 22) / 45); if (!v.ms && v.tl < SUBITA) { v.ms = 1; sfx('vssubita'); }
      for (const Q of players) if (!Q.dead && !ultLocked(Q)) Q.ult = min(1, Q.ult + dt / 42 * (Q.ultMult || 1));
      if (v.tl <= 0) { v.tl = 0; const L = vivos().sort((a, b) => b.hp / b.maxHp - a.hp / a.maxHp), e = L.length > 1 && abs(L[0].hp / L[0].maxHp - L[1].hp / L[1].maxHp) < .004; v.fuera = 1; acaba(e ? null : L[0]); }
    } else if (v.f === 4) { if (v.t >= KO) { const G = deIdx(v.g); if (G && gano(G)) { fase(5); premio(); } else siguiente(); } }
    else if (v.f === 5) { if (v.t > .9 && !v.e) { v.e = 1; if (net.role !== 'guest') { mouse.down = false; panel(); } } }
  }
  function premio() {   // cada uno cobra en su pantalla
    const v = V(), si = v.g === me.idx, n = v.solo ? 40 : si ? v.bot ? DIF[v.bot - 1].oro : 120 : 30; v._oro = n; setCoins(getCoins() + n); const [a, b] = (store('asedio_vs') || '0,0').split(',').map(Number); if (!v.solo) store('asedio_vs', si ? `${a + 1},${b}` : `${a},${b + 1}`); sfx(si ? 'vsgana' : 'vspierde');
  }
  const ritmo = () => { if (!on() || game.vs.f !== 4) return 1; const s = sat((game.vs.t - .85) / .5); return .13 + .87 * s * s; };
  // ---------------------------------------------------------------- enganches del bucle (11-bucle.js)
  function antes(dt) { pon(); paran(); if (pelea()) for (const Q of players) if (Q.bot) piensa(Q, dt); else if (Q.dead) continue; }
  function tras(dt) {
    turno(null); for (const e of [...B.values()]) { if (e.vsQ.dead) continue; if (pelea()) { estados(e, dt); aplica(e, dt); } else { e._ac = 0; e.stun = e.slow = e.frozen = 0; e.dot = null; } }
    const L = vivos().filter(q => !Choque.pasa(q)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j], x = q.x - p.x, y = q.y - p.y, h = hypot(x, y) || 1, s = (p.r + q.r) * .9 - h; if (s > 0) { const k = min(5, s) / 2 / h; p.x -= x * k; p.y -= y * k; q.x += x * k; q.y += y * k; pushOutSolids(p); pushOutSolids(q); } }
  }
  // dentro de withPlayer(Q): true = este fotograma no se mueve ni actúa
  function frena(dt) {
    const v = V(); if (P.dead) { P.flightBuzz = null; updateCam(dt); return true; }
    if (v.f !== 3 && v.f !== 4) { P.moving = false; tappedKeys.clear(); updateCam(dt); const R = rival(P); if (R && v.f < 3) { P.angle = atan2(R.y - P.y, R.x - P.x); P.aimX = R.x; P.aimY = R.y; } return true; }
    const para = players.some(o => o !== P && !o.dead && (o.tstop > 0 || o.timeStop > 0)) && !(P.tstop > 0 || P.timeStop > 0); P._vsTs = para ? (P._vsTs || 0) + dt : 0; if (para && P._vsTs < 1.6) { P.moving = false; tappedKeys.clear(); updateCam(dt); return true; }   // tiempo parado: como mucho 1,6 s
    if (players.some(o => o !== P && !o.dead && (o.sande > 0 || o.chaosSlow > 0))) P.vsSl = max(P.vsSl || 0, .1);
    if (P.vsSt > 0) { P.vsSt -= dt; if (Choque.pasa(P)) P.vsSt = 0; else { P.moving = false; tappedKeys.clear(); updateCam(dt); return true; } }
    return false;
  }
  const quieto = () => on() && game.vs.f !== 3 && !(game.vs.f === 4 && game.vs.t > 1), lento = Q => on() && Q.vsSl > 0 ? .55 : 1;
  function rival(Q) { let m = null, d = 1e18; for (const o of players) if (o !== Q && !o.dead) { const k = d2(o.x, o.y, Q.x, Q.y); if (k < d) { d = k; m = o; } } return m; }
  // ---------------------------------------------------------------- la máquina
  function piensa(Q, dt) {
    const I = Q.inp, M = I.mouse, K = I.keys, D = dif(), T = rival(Q), m = Q._ia || (Q._ia = { h: [], s: 1, d: -1, dt: 0, nh: 1.2, nc: 2.5, nu: .8, st: 0 }), t = game.t; if (!T || Q.dead) { K.clear(); M.down = false; return; }
    if (m.ronda !== V().r) { m.ronda = V().r; m.h = []; m.nh = 1; m.nc = 2; m.lx = T.x; m.ly = T.y; m.hold = 0; }
    m.h.push([t, T.x, T.y]); while (m.h.length > 2 && t - m.h[1][0] > D.re) m.h.shift(); const [t0, hx, hy] = m.h[0], oculto = T.stealth > 0 || T.submerged || T.burrow || T.tunnel; if (!oculto) { m.lx = hx; m.ly = hy; }
    const c = Q.c, al = (AIX[c.id]?.alcance?.(Q) || c.range || 520) * (Q.rangeMult || 1), cuerpo = c.kind === 'melee' || c.kind === 'spin' || al < 175, reach = cuerpo ? max(58, (c.reach || min(al, 90)) * (Q.reachMult || 1)) : min(al, 470), dx = m.lx - Q.x, dy = m.ly - Q.y, d = hypot(dx, dy) || 1, tapado = losBlocked(Q.x, Q.y, m.lx, m.ly);
    // apunta con retraso, un poco por delante de donde vas y con pulso humano
    const pr = cuerpo ? 0 : min(.6, d / 820) * (1 - D.err * 1.6), k = 1 / max(.05, t - t0), vx = oculto ? 0 : clamp((T.x - hx) * k, -420, 420), vy = oculto ? 0 : clamp((T.y - hy) * k, -420, 420), ax = m.lx + vx * (pr + D.re * .7), ay = m.ly + vy * (pr + D.re * .7), a = atan2(ay - Q.y, ax - Q.x) + D.err * (.65 * sin(t * 1.31 + Q.idx) + .35 * sin(t * 3.7)), da = max(60, hypot(ax - Q.x, ay - Q.y)); I.aimX = Q.x + cos(a) * da; I.aimY = Q.y + sin(a) * da;
    // hacia dónde anda: 16 direcciones con nota
    if ((m.dt -= dt) <= 0) { m.dt = .11; if (Math.random() < .05) m.s = -m.s; const A = game.arena, floja = Q.hp < Q.maxHp * .3 ? 1.25 : 1, ideal = tapado ? 40 : cuerpo ? reach * .62 : clamp(reach * .62, 170, 320) * floja; let mejor = -1, nota = -1e9;
      const Bs = D.esq ? bullets.filter(b => !b.dead && b.o !== Q && d2(b.x, b.y, Q.x, Q.y) < 300 * 300 && (Q.x - b.x) * b.vx + (Q.y - b.y) * b.vy > 0) : [], mk = D.esq ? markers.filter(o => o.o !== Q && d2(o.x, o.y, Q.x, Q.y) < ((o.r || 60) + 70) ** 2) : [];
      for (let i = -1; i < 8; i++) { const b = i * TAU / 8, u = i < 0 ? 0 : cos(b), v = i < 0 ? 0 : sin(b), x = Q.x + u * 58, y = Q.y + v * 58; let n = -abs(hypot(m.lx - x, m.ly - y) - ideal) / (cuerpo || tapado ? 45 : 80); if (i >= 0 && !sitioLibre(x, y, Q.r)) n -= 5; if (i >= 0 && !sitioLibre(Q.x + u * 30, Q.y + v * 30, Q.r)) n -= 4; n += .55 * m.s * (u * -dy + v * dx) / d;
        const h = hypot(x - A.x, y - A.y); if (h > A.r - 70) n -= (h - A.r + 70) / 22; for (const o of Bs) { const s = o.vx * o.vx + o.vy * o.vy || 1, q = clamp(((x - o.x) * o.vx + (y - o.y) * o.vy) / s, 0, .6), e = hypot(o.x + o.vx * q - x, o.y + o.vy * q - y); if (e < Q.r + (o.r || 6) + 14) n -= 1.5 * D.esq; } for (const o of mk) if (hypot(o.x - x, o.y - y) < (o.r || 60) + Q.r) n -= 2.2 * D.esq; if (i === m.d) n += .16; if (n > nota) { nota = n; mejor = i; } }
      m.d = mejor; const v = hypot(Q.x - (m.px ?? Q.x), Q.y - (m.py ?? Q.y)); m.px = Q.x; m.py = Q.y; if (m.d >= 0 && v < 4) { if (++m.st > 5) { m.st = 0; m.s = -m.s; m.d = floor(Math.random() * 8); m.dt = .4; } } else m.st = 0; }
    K.clear(); if (m.d >= 0) { const b = m.d * TAU / 8, u = cos(b), v = sin(b); if (u > .3) K.add('KeyD'); if (u < -.3) K.add('KeyA'); if (v > .3) K.add('KeyS'); if (v < -.3) K.add('KeyW'); }
    if (AIX[c.id]?.recarga && t > (m.armaT || 0)) { m.armaT = t + 2.5 + 3 * Math.random(); asP(Q, () => AIX[c.id].recarga(d < 130 ? 2 + (Math.random() < .5) : Q.armaN ? 0 : 1)); }   // la máquina también cambia de arma
    M.down = !oculto && !tapado && d < reach + T.r + (cuerpo ? 6 : 20); if (M.down && c.kind === 'strum') { M.strumTap = true; M.tapTime = t; }
    // técnicas
    m.nh -= dt; m.nc -= dt; const cd = c.ability && c.ability.cd || c.abCd; const haz = fn => { try { withPlayer(Q, fn); } catch (er) { console.error(er); } };
    if (m.hold > 0) { if ((m.hold -= dt) <= 0) haz(releaseAbility); } else if (m.nh <= 0 && !(Q.abCd > 0) && !oculto && d < 460) { haz(useAbility); m.hold = c.id === 'mancha' ? .8 : .42; m.nh = (cd ? .5 : 4) + rand(.4, 1.4) * D.hab; }
    if (m.nc <= 0 && !(Q.secCd > 0) && !oculto && d < 420) { haz(useSecond); m.nc = .9 + rand(.6, 1.8) * D.hab; }
    if (Q.ult >= 1 && d < 430) { if ((m.nu -= dt) <= 0) { haz(useUlt); m.nu = rand(.3, 1.2) * (1 + D.hab); } }
  }
  // ---------------------------------------------------------------- invitado
  function red(s) {   // con cada foto del anfitrión, antes de aplicar a los jugadores
    const v = game.vs; if (!s) { if (v) { game.vs = null; for (const Q of players) deCero(Q, Q.x, Q.y); } return; }
    if (!v || v.r !== s.r || s.f < v.f && s.f < 3) { for (const Q of players) { deCero(Q, Q.x, Q.y); Q.evoSec = true; } particles = []; texts = []; rings = []; ghosts = new OA(); if (!v) sfx('vspres'); } if (v && v.f === s.f) { if (abs(v.t - s.t) < .3) s.t = v.t + (s.t - v.t) * .2; s._oro = v._oro; s._c = v._c; }
    game.vs = s; if (s.f === 5 && (!v || v.f !== 5)) premio();
  }
  function redBlancos() { if (on()) pon(); }   // para el autoapuntado y las marcas de su pantalla
  function redPaso(dt) { if (on()) game.vs.t += dt; }
  // ---------------------------------------------------------------- mesa de mapas
  function opciones(el) {
    const L = CHARS.filter(c => !(prestado(c.id))).map(c => [c.name, c.id]).sort((a, b) => a[0].localeCompare(b[0], 'es')), [a, b] = (store('asedio_vs') || '0,0').split(','), hay = net.role === 'host' && net.peers.length;
    const d = document.createElement('div'); d.className = 'vsop'; d.innerHTML = hay ? '<b class="vsok">Tu amigo está conectado: os enfrentáis entre vosotros.</b>' : `<label>Rival <select id="vsR"><option value="">Al azar</option>${L.map(q => `<option value="${q[1]}"${OPT.vsR === q[1] ? ' selected' : ''}>${q[0]}</option>`).join('')}</select></label><span class="vsdif">${DIF.map((q, i) => `<button data-i="${i}" class="${(OPT.vsD ?? 1) === i ? 'sel' : ''}">${q.n}</button>`).join('')}</span>`;
    if (+a || +b) { const s = document.createElement('small'); s.textContent = `Duelos: ${a} ganados · ${b} perdidos`; d.append(s); } el.append(d); if (hay) return;
    d.querySelector('#vsR').addEventListener('change', e => { OPT.vsR = e.target.value; saveOpt(); }); d.querySelectorAll('.vsdif button').forEach(x => x.addEventListener('click', () => { OPT.vsD = +x.dataset.i; saveOpt(); d.querySelectorAll('.vsdif button').forEach(y => y.classList.toggle('sel', y === x)); sfx('pickup'); }));
  }
  // ---------------------------------------------------------------- final
  function panel() {
    if (!overlays.includes('vsPanel')) { overlays.push('vsPanel'); const p = document.createElement('div'); p.className = 'overlay'; p.id = 'vsPanel'; p.innerHTML = '<div class="btns"><button class="btn primary" id="vsOtra">Revancha (Enter)</button><button class="btn" id="vsBase">Volver a la base (Esc)</button></div>'; document.body.append(p); $('vsOtra').onclick = otra; $('vsBase').onclick = base; }
    $('vsOtra').textContent = players.length < 2 ? 'Otro duelo (Enter)' : V().bot && !OPT.vsR ? 'Otro rival (Enter)' : 'Revancha (Enter)'; showOverlay('vsPanel');
  }
  const final = () => on() && game.vs.f === 5 && game.vs.e && state === 'playing';
  function otra() { if (!final()) return; if (game.vs.bot && !OPT.vsR) sinBot(); monta(); }
  function base() { showOverlay(null); goMenu(); }
  window.addEventListener('keydown', e => { if (!final() || net.role === 'guest' || e.repeat) return; if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.stopImmediatePropagation(); otra(); } else if (e.code === 'Escape') { e.stopImmediatePropagation(); base(); } }, true);
  return { on, sitio, monta, sinBot, blanco, golpe, turno, antes, tras, reloj, ritmo, frena, quieto, lento, cae, rival, red, redBlancos, redPaso, opciones, final, DIF, RONDA, get V() { return game && game.vs; } };
})();
