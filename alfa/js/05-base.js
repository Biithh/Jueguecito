'use strict';
// =============================================================== la base (lobby): zonas para elegir personaje, probarlo, elegir mapa, invitar y jugar
const ARENA = { x: 1960, y: 560, w: 590, h: 590 }, AR_DX = ARENA.x - 990, AR_DY = ARENA.y - 290;   // zona de pruebas: a la derecha de la base, abierta por la izquierda (mira al centro)
const LOBBY = {
  start: { x: 1040, y: 232, name: '¡A la batalla!', col: '#f97316' },
  chars: { x: 240, y: 250, name: 'Personajes', col: '#facc15', e: 'cambiar de personaje' },
  train: { x: 2255, y: 830, name: 'Zona de pruebas', col: '#4ade80' },
  ult: { x: 2460, y: 1075, name: 'Pedestal', col: '#a855f7', e: 'cargar la ulti' },
  maps: { x: 228, y: 860, name: 'Mesa de mapas', col: '#38bdf8', e: 'elegir mapa' },
  net: { x: 1500, y: 264, name: 'Ordenador', col: '#c084fc', e: 'jugar con amigos' },
  chamber: { x: 1700, y: 264 },   // cápsula del teletransportador (se entra por la puerta)
  opts: { x: 660, y: 1478, name: 'Ajustes', col: '#94a3b8', e: 'opciones' },
  ach: { x: 1040, y: 1470, name: 'Vitrina de logros', col: '#facc15', e: 'ver los logros' },
  perks: { x: 2070, y: 1065, name: 'Banco de mejoras', col: '#4ade80', e: 'probar mejoras' },
  syn: { x: 262, y: 1478, name: 'Tablón de sinergias', col: '#fde68a', e: 'ver sinergias' },
  gacha: { x: 1470, y: 1494, name: 'Gachapón', col: '#f472b6', e: 'conseguir personajes' },
  hielo: { x: 2170, y: 1430, name: 'Reino Helado', col: '#7dd3fc', e: 'derretir el Reino Helado' },   // modo incremental (130-deshielo.js)
};
let lobbyPanel = null, lobbyAnim = null;
function spawnDummies() {
  for (const [x0, y0] of [[1090, 400], [1220, 380], [1350, 380], [1480, 400]]) { const x = x0 + AR_DX, y = y0 + AR_DY, e = spawnEnemy('tanque', { x, y }); e.dummy = true; e.home = [x, y]; e.hp = e.maxHp = 5000; e.r = 20; e.speed = 0; e.elite = false; }
  // dos muñecos que disparan en línea recta (para probar escudos, bloqueos y curas)…
  for (const [x0, y0, a] of [[1040, 540, 0], [1525, 630, Math.PI]]) { const x = x0 + AR_DX, y = y0 + AR_DY, e = spawnEnemy('tanque', { x, y }); e.dummy = true; e.shooter = a; e.shootCd = 1; e.home = [x, y]; e.hp = e.maxHp = 5000; e.r = 18; e.speed = 0; e.elite = false; }
  // …y dos aliados de pruebas con poca vida, para probar a curar
  allies = allies.filter(a => !a.dummyAlly);
  for (const [x0, y0] of [[1230, 740], [1370, 740]]) { const x = x0 + AR_DX, y = y0 + AR_DY; allies.push({ c: CHARS[0], x, y, home: [x, y], r: 18, hp: 40, maxHp: 100, t: 1e9, angle: -Math.PI / 2, fireCd: 0, hurtCd: 0, swing: 1, recoil: 0, dummyAlly: true, o: null }); }
}
function stationNear(o, R) { let best = null, bd = (R || 135) ** 2; for (const k of ['chars', 'maps', 'net', 'opts', 'ult', 'ach', 'perks', 'syn', 'gacha', 'hielo']) { if ((k === 'ult' || k === 'perks') && d2(o.x, o.y, LOBBY[k].x, LOBBY[k].y) > 96 * 96) continue; const s2 = LOBBY[k], q = d2(o.x, o.y, s2.x, s2.y); if (q < bd) { bd = q; best = k; } } return best; }
function openPanel(id) {
  if (id === 'menu' && tuto && tuto.i === 1) { tuto.i = 2; tuto.flash = 1; tuto.shots0 = stats.shots; tuto.ab0 = stats.abilities; tuto.ult0 = stats.ults; }
  if (OPT.snd !== 'clasico') sfx('uiabre'); lobbyPanel = id; keys.clear(); tappedKeys.clear(); mouse.down = false;
  if (id === 'menu') { buildMenu(); showDetail(lastCharIdx || 0); }
  if (id === 'mapsPanel') buildMapButtons();
  if (id === 'netPanel') refreshNetPanel();
  if (id === 'achPanel') achTab('ach');
  if (id === 'perkPanel') buildPerkPanel();
  if (id === 'synPanel') buildSynPanel();
  if (id === 'gachaPanel') { gachaTab('pull'); buildGachaPanel(); }
  showOverlay(id); for (const q of $(id).querySelectorAll('.maps,.synlist,.achs,.gshop')) conMas(q);
}
// truco para desbloquear todos los personajes: el código de siempre con el teclado o, en el móvil, tocar 7 veces seguidas el título VESTUARIO; luego pide la contraseña
// modo developer: el código (o los 7 toques) ya no desbloquea solo; pide la contraseña
const DEV_HASH = '823d21fc';   // huella de la contraseña (no se guarda en claro)
function devHash(t) { let h = 0x811c9dc5; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); }
function askDevPassword() {
  konami = []; if ($('devBox')) return;
  const box = document.createElement('div'); box.id = 'devBox';
  box.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.75);backdrop-filter:blur(4px)';
  box.innerHTML = `<div style="background:#0f172a;border:2px solid #38bdf8;border-radius:14px;padding:20px 22px;width:min(340px,90vw);text-align:center;color:#e2e8f0;font-family:Segoe UI,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)">
    <div style="font-size:20px;font-weight:800;color:#7dd3fc;margin-bottom:4px">Modo developer</div>
    <div style="font-size:13px;color:#94a3b8;margin-bottom:12px">Escribe la contraseña para activar el modo developer</div>
    <input id="devPass" type="password" autocomplete="off" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #334155;background:#020617;color:#fff;font-size:16px;text-align:center">
    <div id="devMsg" style="height:18px;margin:8px 0;font-size:13px;color:#fca5a5"></div>
    <div style="display:flex;gap:8px;justify-content:center"><button class="btn" id="devNo">Cancelar</button><button class="btn primary" id="devOk">Entrar</button></div></div>`;
  document.body.appendChild(box);
  const inp = $('devPass'), close = () => box.remove();
  const ok = () => { if (devHash(inp.value) === DEV_HASH) { close(); store('asedio_dev', '1'); unlockAllChars(); } else { $('devMsg').textContent = 'Contraseña incorrecta'; inp.value = ''; inp.focus(); } };
  $('devOk').addEventListener('click', ok); $('devNo').addEventListener('click', close);
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(); });
  box.addEventListener('pointerdown', e => { if (e.target === box) close(); });
  setTimeout(() => inp.focus(), 30);
}
function unlockAllChars() { store('asedio_todos', '1'); konami = []; buildMenu(); sfx('level'); $('bestText').textContent = 'Modo developer: todos los personajes, dinero infinito y el modo Laboratorio en el selector de mapas.'; buildModeButtons(); pintaMonedas(); if ($('menu').classList.contains('show') || lobbyPanel === 'menu') showDetail(lastCharIdx || 0); }
{ let taps = [];
  $('menuTitle').style.touchAction = 'manipulation';
  $('menuTitle').addEventListener('pointerup', () => { const now = performance.now(); taps = taps.filter(t => now - t < 5000); taps.push(now);
    if (taps.length >= 7) { taps = []; askDevPassword(); } else if (taps.length >= 4) $('bestText').textContent = `…${7 - taps.length}`; }); }
function closePanel() { if (lobbyPanel && OPT.snd !== 'clasico') sfx('uicierra'); lobbyPanel = null; keys.clear(); mouse.down = false; showOverlay(null); teclasVuelven(); }
// teclas que de verdad están pulsadas: al cerrar un panel, quitar la pausa o empezar otra partida se sigue andando sin tener que volver a pulsar
const fisicas = new Set();
function teclasVuelven() { for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']) if (fisicas.has(c)) keys.add(c); if (joy.on) joyKeys(); }
function sueltaTodo() {   // la ventana pierde el foco: ya no llegarán los «soltar», así que se da todo por soltado
  closeEmoteWheel(false); toolWheel = null; keys.clear(); fisicas.clear(); mouse.down = false; joy.id = null; joy.on = false; joyKeys();
  for (const el of document.querySelectorAll('#touchUI .tb.down')) el.classList.remove('down');
  if (!me) return; me.qHeld = 0; if (state === 'netguest') guestEv('abUp'); else withPlayer(me, releaseAbility);
}
function lobbyPanelKey(e, num) {
  if (e.code === 'Escape') { closePanel(); return; }
  if (lobbyPanel === 'menu') {
    konami.push(e.code); if (konami.length > 11) konami.shift();
    if (konami.join(',') === 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,KeyB,KeyA,Enter') { askDevPassword(); return; }
    if (num !== undefined && !e.repeat && num < CHARS.length) showDetail(num);
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat && $('btnPlay') && !$('btnPlay').disabled) $('btnPlay').click();
  }
  if (lobbyPanel === 'netPanel' && (e.code === 'Enter' || e.code === 'NumpadEnter') && document.activeElement && document.activeElement.id === 'joinCode') $('btnJoin').click();
}
function refreshNetPanel() {
  const guest = net.role === 'guest' && net.conn && net.conn.open;
  $('netHostBox').style.display = guest ? 'none' : ''; $('netJoinBox').style.display = guest ? 'none' : ''; $('netLeaveBox').style.display = guest ? '' : 'none';
  $('netCodeBig').textContent = net.role === 'host' && net.code ? net.code : '';
  const A = players.filter(q => q && q.c).slice(0, 4), S = $('netSeats'), firma = A.map(q => q.c.id).join() + guest;   // los cuatro sitios de la base: quién está y cuántos caben
  if (S.dataset.f !== firma) { S.dataset.f = firma; S.style.display = guest ? 'none' : ''; S.innerHTML = [0, 1, 2, 3].map(i => A[i] ? `<div class="on"><canvas width="132" height="132"></canvas><em>${i ? A[i].c.name : 'Tú'}</em></div>` : '<div><i>+</i><em>Libre</em></div>').join(''); [...S.querySelectorAll('canvas')].forEach((c, i) => c.getContext('2d').drawImage(hudCara(A[i].c, 132, 1), 0, 0)); }
  $('netPanelSub').textContent = guest ? 'Estás en la base de un amigo' : net.role === 'host' && net.code ? `Tus amigos pueden venir con el código ${net.code}` : 'Juega con amigos (hasta 4)';
}
$('btnMenuClose').addEventListener('click', closePanel);
$('btnMapsClose').addEventListener('click', closePanel);
$('btnInspect').addEventListener('click', () => { closePanel(); const k = OPT.map === 'aleatorio' ? MAP_KEYS[Math.floor(Math.random() * MAP_KEYS.length)] : OPT.map; newGame(lastCharIdx, false, k); });
$('btnNetClose').addEventListener('click', closePanel);
$('btnAchClose').addEventListener('click', closePanel);
$('btnGachaClose').addEventListener('click', closePanel); for (const n of [1, 5, 10]) $('gacha' + n).addEventListener('click', () => doGacha(n)); $('gachaCv').addEventListener('click', ev => gachaClick(ev)); $('gachaReveal').addEventListener('click', () => revealAll());
$('gTabPull').addEventListener('click', () => gachaTab('pull')); $('gTabShop').addEventListener('click', () => gachaTab('shop'));
$('tabAch').addEventListener('click', () => achTab('ach')); $('tabBest').addEventListener('click', () => achTab('best'));
$('btnPerkClose').addEventListener('click', closePanel);
$('btnSynClose').addEventListener('click', closePanel);
$('btnPerkReset').addEventListener('click', () => { if (state === 'netguest') return; lobbyPick(lastCharIdx); openPanel('perkPanel'); addText(me.x, me.y - 50, 'Sin mejoras', '#94a3b8', 15, true, 1); });
$('btnLeave').addEventListener('click', leaveFriend);
// cambiar de personaje dentro de la base
function lobbyPick(i) {
  closePanel();
  const c = CHARS[i];
  lastCharIdx = i; store('asedio_pj', String(i));
  if (state === 'netguest') { guestJoin(i); return; }   // en la base de un amigo: se lo pido al anfitrión
  const old = me, x = old.x, y = old.y;
  P = me = makePlayer(c, x, y); me.idx = 0; me.autoAim = autoAimOn; initPlayerExtras(me);
  players = players.map(q => q === old ? me : q);
  const keep = q => q.o !== old;
  bullets = bullets.filter(keep); zones = zones.filter(keep); slashes = slashes.filter(keep); allies = allies.filter(a => a.dummyAlly || keep(a)); minions = minions.filter(keep); timers = timers.filter(keep);
  rings.push({ x, y, r: 0, max: 80, t: 0, life: 0.5, color: c.color }); burst(x, y, c.color, 18, 200, 4);
  addText(x, y - 44, c.name, c.color, 20, true, 1.2); sfx('level');
  if (net.role === 'host') sendPlayerList();
}
function giveLobbyUlt(Q) {   // el pedestal de la arena llena la ulti
  if (!Q || Q.dead || d2(Q.x, Q.y, LOBBY.ult.x, LOBBY.ult.y) > 90 * 90) return;
  Q.ult = 1; Q.ultReadyShown = true;
  rings.push({ x: LOBBY.ult.x, y: LOBBY.ult.y, r: 0, max: 90, t: 0, life: 0.5, color: '#c084fc' });
  asP(Q, () => { addText(Q.x, Q.y - 44, MOBILE ? '¡Ulti cargada!' : '¡Ulti cargada! Pulsa Q', '#e9d5ff', 17, true, 1.2); burst(Q.x, Q.y, '#c084fc', 16, 200, 4); });
  sfx('jackpot');
}
function lobbyInteract() {
  if (lobbyAnim) return;
  const st = stationNear(me);
  if (!st) return;
  if (st === 'chars') openPanel('menu');
  else if (st === 'maps') { if (state === 'netguest') addText(me.x, me.y - 40, 'El mapa lo elige el anfitrión', '#94a3b8', 14, true, 1); else openPanel('mapsPanel'); }
  else if (st === 'net') openPanel('netPanel');
  else if (st === 'opts') openOptions();
  else if (st === 'ach') openPanel('achPanel');
  else if (st === 'gacha') openPanel('gachaPanel');
  else if (st === 'hielo') { if (state === 'netguest') addText(me.x, me.y - 40, 'Solo en tu propia base', '#94a3b8', 14, true, 1); else dhOpen(); }
  else if (st === 'syn') openPanel('synPanel');
  else if (st === 'perks') { if (state === 'netguest') addText(me.x, me.y - 40, 'Solo en tu propia base', '#94a3b8', 14, true, 1); else openPanel('perkPanel'); }
  else if (st === 'ult') { if (state === 'netguest') guestEv('lobult'); else giveLobbyUlt(me); }
  sfx('pickup');
}
// teletransportador: al poner el código te metes en la máquina, se cierra y apareces en la base de tu amigo
function startJoinAnim() {
  if (state !== 'playing' || !game || !game.lobby) { netJoin(); return; }
  closePanel();
  net.joinErr = null;
  lobbyAnim = { phase: 'in', t: 0, sx: me.x, sy: me.y };
  netJoin();
}
function leaveFriend() {
  closePanel();
  try { netSend({ k: 'leave' }); } catch (e) {}
  const c = net.conn; net.conn = null; net.role = null;
  try { if (net.fast) net.fast.close(); } catch (e) {} net.fast = null;
  try { if (c) c.close(); } catch (e) {}
  try { if (net.peer) net.peer.destroy(); } catch (e) {} net.peer = null;
  newGame(lastCharIdx, true);
  lobbyAnim = { phase: 'arrive', t: 0 };
  banner('¡De vuelta en tu base!', '');
}
function lobbyUpdate(dt) {
  const A = lobbyAnim, M = LOBBY.chamber;
  if (A) {
    A.t += dt; keys.clear(); mouse.down = false;
    if (A.phase === 'in') {   // entra en la máquina
      const f = Math.min(1, A.t / 0.6); me.x = A.sx + (M.x - A.sx) * f; me.y = A.sy + (M.y - A.sy) * f;
      if (f >= 1) { A.phase = 'wait'; A.t = 0; sfx('wall'); }
    } else if (A.phase === 'wait') {   // puerta cerrada: esperando a la conexión
      me.x = M.x; me.y = M.y;
      if (net.conn && net.conn.open) { A.phase = 'tp'; A.t = 0; sfx('magic'); sfx('ult'); }
      else if (net.joinErr || A.t > 12) { A.phase = 'fail'; A.t = 0; banner('No se ha podido conectar', net.joinErr || 'Tu amigo no responde'); sfx('hurt'); }
    } else if (A.phase === 'tp') {   // destello y teletransporte
      me.x = M.x; me.y = M.y; game.flash = Math.max(game.flash, A.t * 0.8);
      if (Math.random() < 0.8) particles.push({ x: M.x + rand(-30, 30), y: M.y + rand(-50, 50), vx: 0, vy: -rand(100, 300), t: 0, life: 0.5, color: Math.random() < 0.5 ? '#e9d5ff' : '#c084fc', size: 5 });
      if (A.t > 0.7) { lobbyAnim = null; game.flash = 1; guestJoin(lastCharIdx); net.waitMsg = 'Entrando en la base de tu amigo…'; return; }
    } else if (A.phase === 'war') {   // el remolino te traga: giras hacia el centro mientras encoges y todo se vuelve luz
      const S = LOBBY.start, f = Math.min(1, A.t / 0.55), k = 1 - f * f, a = Math.atan2(A.sy - S.y, A.sx - S.x) - f * f * 5, d = Math.hypot(A.sx - S.x, A.sy - S.y) * k; me.x = S.x + Math.cos(a) * d; me.y = S.y + Math.sin(a) * d; me.angle = a - 1.8; me.vx = me.vy = 0;
      if (f >= 1) { lobbyAnim = null; PASO.portal = true; newGame(lastCharIdx); return; }
    } else if (A.phase === 'fail') { if (A.t > 0.6) { me.y = M.y + 74; lobbyAnim = null; } }
    else if (A.phase === 'arrive') { if (A.t > 0.6) lobbyAnim = null; }
  }
  // portal de batalla: el anfitrión (o tú jugando solo) entra y empieza la partida en el mapa elegido
  const S = LOBBY.start;
  if (!lobbyAnim && net.role !== 'guest' && me && !me.dead && d2(me.x, me.y, S.x, S.y) < 55 * 55) { lobbyAnim = { phase: 'war', t: 0, sx: me.x, sy: me.y }; if (OPT.snd === 'clasico') { sfx('ult'); sfx('magic'); } else sfx('uiparte'); }
}
function doorFrac() {   // 0 = puerta abierta, 1 = cerrada
  const A = lobbyAnim; if (!A) return 0;
  if (A.phase === 'in') return Math.max(0, (A.t - 0.35) / 0.25);
  if (A.phase === 'wait' || A.phase === 'tp') return 1;
  if (A.phase === 'fail') return Math.max(0, 1 - A.t / 0.4);
  return 0;
}
function drawLobbyFloor(cx, cy) { ctx.save(); ctx.translate(-cx, -cy); cdGround(); ctx.restore(); ctx.globalAlpha = 1; }   // lo que se mueve en el suelo de la base; el decorado es una foto (134-ciudadela.js)
const ST_ICON = { 'Gachapón': 0, 'Personajes': 1, '¡A la batalla!': 2, 'Zona de pruebas': 3, 'Pedestal': 4, 'Da ulti': 4, 'Mesa de mapas': 5, 'Ordenador': 6, 'Teletransportador': 7, 'Ajustes': 8, 'Vitrina de logros': 9, 'Banco de mejoras': 10, 'Tablón de sinergias': 11, 'Reino Helado': 12 };
// símbolo modelado de cada sitio (arte/enseres.py, hoja «lugares»: 4×3; el 12 es el copo de fx-iconos), de lado s y centrado en (x, y)
function stSimbolo(g, i, x, y, s) { const im = artGet(i === 12 ? 'fx-iconos' : 'fx-lugares'); if (!im) return; const n = (im.naturalWidth || im.width) / (i === 12 ? 8 : 4), c = i === 12 ? 4 : i % 4, f = i === 12 ? 1 : i >> 2; g.imageSmoothingQuality = 'high'; g.drawImage(im, c * n, f * n, n, n, x - s / 2, y - s / 2, s, s); }
const ST_OPEN = {}, ST_SEEN = [];   // cuánto está abierta cada placa (0-1) y qué placas se ven ahora mismo
function lbHueco(x, y, w, h) {   // aparta una placa de las que ya están puestas y de las esquinas donde van tu ficha, la pausa y las monedas
  const e = VW / innerWidth, paseo = game.lobby, L = paseo ? [[0, 0, (MOBILE ? 106 : 158) * e, (MOBILE ? 90 : 62) * e], [0, 0, (MOBILE ? 56 : 0) * e, (MOBILE ? 108 : 0) * e], [VW - (MOBILE ? 92 : 134) * e, 0, VW, 46 * e]] : [];
  for (let n = 0; n < 4; n++) { let ok = true; for (const o of LB_PLACAS) { const dx = (o[2] + w) / 2 + 6 - Math.abs(o[0] - x), dy = (o[3] + h) / 2 + 5 - Math.abs(o[1] - y); if (dx > 0 && dy > 0) { ok = false; y += (y < o[1] ? -1 : 1) * dy; } } for (const [a, b, c, d] of L) if (x + w / 2 > a && x - w / 2 < c && y - h / 2 < d && y + h / 2 > b) { ok = false; y = d + h / 2 + 4; } if (ok) break; }
  return [x, y];
}
function stationLabel(x, y, text, col, sub) {   // placa: de lejos, pequeña y discreta; al acercarte se abre y cuenta para qué sirve
  const g = ctx, ic = ST_ICON[text] ?? 4, d = me ? Math.hypot(x + cam.x - me.x, y + cam.y - me.y) : 999, F = 'px "Segoe UI Emoji", Segoe UI, sans-serif', o = ST_OPEN[text] || (ST_OPEN[text] = { on: false, n: 0, a: 1, t: game.t });
  const dt = clamp(game.t - o.t, 0, 0.1); o.t = game.t; o.on = d < (o.on ? 275 : 225); o.n = clamp(o.n + (o.on ? dt : -dt) * 5, 0, 1); const n = o.n * o.n * (3 - 2 * o.n); ST_SEEN.push(text);
  g.save(); g.textBaseline = 'middle'; g.font = 'bold 14.5' + F; const w1 = g.measureText(text).width; g.font = '600 12' + F; const w2 = sub ? g.measureText(sub).width : 0;
  const r = 11 + 4 * n, tx = r * 2 + 8, w = tx + w1 + Math.max(0, w2 - w1) * n + 14, h = r * 2 + (sub ? 12 * n : 0), fuera = x < -6 || x > VW + 6; if (!fuera) x = clamp(x, w / 2 + 8, VW - w / 2 - 8); const [px, py] = lbHueco(x, y - 4, w, h); x = px; y = py + 4; const bx = x - w / 2, by = y - h / 2 - 4; LB_PLACAS.push([x, y - 4, w, h]);
  const cover = me && Math.abs(me.x - cam.x - x) < w / 2 + 14 && Math.abs(me.y - cam.y - y) < h / 2 + 26; o.a += ((fuera ? 0 : cover ? 0.22 : 1) - o.a) * Math.min(1, dt * 9); const A = o.a;   // si te tapa, se aclara
  g.shadowColor = 'rgba(10,6,24,.55)'; g.shadowBlur = 8 * DPR; g.shadowOffsetY = 3 * DPR; g.globalAlpha = (0.84 + 0.14 * n) * A; const q = g.createLinearGradient(0, by, 0, by + h); q.addColorStop(0, '#352e52'); q.addColorStop(1, '#1c1830'); g.fillStyle = q; rrect(bx, by, w, h, r); g.fill(); g.shadowColor = 'transparent';
  g.globalAlpha = (0.5 + 0.5 * n) * A; g.strokeStyle = '#e8c37a'; g.lineWidth = 1.4; rrect(bx + 0.7, by + 0.7, w - 1.4, h - 1.4, r - 0.7); g.stroke(); g.globalAlpha = A;
  const cy = by + h / 2; g.fillStyle = shade(col, -0.45); g.beginPath(); g.arc(bx + r, cy, r - 3, 0, TAU); g.fill(); g.strokeStyle = col; g.lineWidth = 1.6; g.stroke(); g.textAlign = 'center'; stSimbolo(g, ic, bx + r, cy, (r - 2) * 2.35);
  rrect(bx, by, w, h, r); g.clip(); g.textAlign = 'left'; g.fillStyle = '#fff6e0'; g.font = 'bold 14.5' + F; g.fillText(text, bx + tx, cy + 1 - (sub ? 8 * n : 0)); if (sub && n > 0) { g.globalAlpha = n * n * A; g.fillStyle = '#c9c0e2'; g.font = '600 12' + F; g.fillText(sub, bx + tx, cy + 10 + 10 * (1 - n)); }
  g.restore();
}
// ---------- guía de la base: chapas en el borde de la pantalla que señalan cada sitio, aviso de «pulsa E» y tutorial
const GUIDE = [['start', 'Batalla', 2], ['chars', 'Personajes', 1], ['maps', 'Mapas', 5], ['train', 'Pruebas', 3], ['net', 'Amigos', 6]];
const EDGE_CH = []; let EDGE_T = -1;
const LB_PLACAS = [];   // placas de estación pintadas en este fotograma: [x, y, ancho, alto]
function edgeChip(wx, wy, label, col, big, ico = -1) {
  const x = wx - cam.x, y = wy - cam.y, m = 70, sube = tuto || state === 'netguest' ? 0 : lobbyHud.k || 0, top = tuto ? 105 : 76 - 38 * sube + (hudEst() ? 68 * (1 - sube) : 0); if (x > m && x < VW - m && y > top && y < VH - 110) return false;
  const cx2 = VW / 2, cy2 = VH / 2, a = Math.atan2(y - cy2, x - cx2), k = Math.min((VW / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (VH / 2 - (a < 0 ? 100 - 62 * sube : 100)) / Math.abs(Math.sin(a) || 1e-6)), kx = cx2 + Math.cos(a) * k, py0 = Math.max(top, cy2 + Math.sin(a) * k); let px = kx, py = py0;
  ctx.font = `bold ${big ? 15 : 12}px "Segoe UI Emoji", Segoe UI, sans-serif`; const w = ctx.measureText(label).width + 20 + (ico < 0 ? 0 : 19), h = big ? 30 : 24; ctx.textAlign = 'center';
  if (EDGE_T !== game.t) { EDGE_T = game.t; EDGE_CH.length = 0; } { const dir = kx < cx2 ? 1 : -1; for (let n = 0; n < 5; n++) { const o = EDGE_CH.find(q => Math.abs(q[1] - py) < 28 && Math.abs(q[0] - px) < (q[2] + w) / 2 + 8); if (!o) break; px = o[0] + dir * ((o[2] + w) / 2 + 9); } EDGE_CH.push([px, py, w]); } if (MOBILE) { const e = VW / innerWidth; if (px - w / 2 < 62 * e && py - h / 2 < 112 * e) py = 126 * e; } if (!big && !tuto) [px, py] = lbHueco(px, py, w, h);   // si dos señales caen en el mismo sitio, se ponen en fila
  if (!big && LB_PLACAS.some(o => Math.abs(o[0] - px) < (o[2] + w) / 2 + 6 && Math.abs(o[1] - py) < (o[3] + h) / 2 + 6)) return true;   // no se monta sobre la placa de una estación
  ctx.fillStyle = big ? col : 'rgba(24,20,40,.94)'; rrect(px - w / 2, py - h / 2, w, h, h / 2); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = big ? '#0b0e12' : '#fff'; ctx.fillText(label, px + (ico < 0 ? 0 : 10), py + (big ? 5 : 4)); if (ico >= 0) stSimbolo(ctx, ico, px - w / 2 + 16, py, 22);
  const ax = px + Math.cos(a) * (w / 2 + 12), ay = py + Math.sin(a) * (h / 2 + 12); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * 9, ay + Math.sin(a) * 9); ctx.lineTo(ax + Math.cos(a + 2.4) * 8, ay + Math.sin(a + 2.4) * 8); ctx.lineTo(ax + Math.cos(a - 2.4) * 8, ay + Math.sin(a - 2.4) * 8); ctx.fill();
  return true;
}
const TUTO = [
  { t: 'Muévete con W A S D (o las flechas)', m: 'Arrastra el dedo por la parte izquierda para moverte', ok: T => Math.hypot(me.x - T.x0, me.y - T.y0) > 160 },
  { t: 'Ve a PERSONAJES y pulsa E para elegir con quién juegas', m: 'Ve a PERSONAJES y toca «Usar» para elegir con quién juegas', st: 'chars', ok: () => lobbyPanel === 'menu' },
  { t: 'Ve a la ZONA DE PRUEBAS y ataca a los muñecos con el clic izquierdo', m: 'Ve a la ZONA DE PRUEBAS: al acercarte a un muñeco disparas solo', st: 'train', ok: T => stats.shots > T.shots0 },
  { t: 'Usa tu habilidad con ESPACIO o clic derecho', m: 'Toca el botón redondo de tu habilidad, abajo a la derecha', st: 'train', ok: T => stats.abilities > T.ab0 },
  { t: 'Sube al PEDESTAL morado para cargar la ulti y úsala con Q', m: 'Sube al PEDESTAL morado para cargar la ulti y toca su botón', st: 'ult', ok: T => stats.ults > T.ult0 },
  { t: 'Elige mapa en la MESA DE MAPAS si quieres… ¡y entra en el portal A LA BATALLA!', st: 'start', ok: () => false },
];
let tuto = null;
function tutoStart() { store('asedio_tuto', ''); tuto = { i: 0, x0: me ? me.x : 0, y0: me ? me.y : 0, shots0: stats ? stats.shots : 0, ab0: stats ? stats.abilities : 0, ult0: stats ? stats.ults : 0, flash: 0 }; }
function tutoSalta() { tutoEnd(); if (me) addText(me.x, me.y - 50, 'Tutorial saltado (puedes repetirlo en Ajustes)', '#94a3b8', 14, true, 1.6); }
function tutoToque(X, Y) { const c = tuto && game.lobby && !lobbyPanel && tuto.caja; if (!c || X < c[0] + c[2] * 0.55 || X > c[0] + c[2] || Y < c[1] || Y > c[1] + c[3]) return false; tutoSalta(); return true; }   // en el móvil se salta tocando la tarjeta
function tutoEnd() { tuto = null; store('asedio_tuto', '1'); }
function tutoCheck() { if (!tuto || !me || !TUTO[tuto.i]) return; if (TUTO[tuto.i].ok(tuto)) { tuto.i++; tuto.flash = 1; tuto.x0 = me.x; tuto.y0 = me.y; tuto.shots0 = stats.shots; tuto.ab0 = stats.abilities; tuto.ult0 = stats.ults; sfx('ready'); if (tuto.i >= TUTO.length) tutoEnd(); } }
let guiaA = 0;
function drawLobbyGuide() {
  tutoCheck();   // también con un panel abierto (así cuenta abrir «Personajes»)
  if (lobbyPanel || lobbyAnim || !me || cdCineOn()) return;
  if (tuto === null && store('asedio_tuto') !== '1' && state !== 'netguest') tutoStart();
  const st = stationNear(me);
  if (st && LOBBY[st].e) {   // aviso grande de lo que hace la E
    const txt = LOBBY[st].e[0].toUpperCase() + LOBBY[st].e.slice(1); ctx.font = 'bold 17px Segoe UI, sans-serif'; const w = ctx.measureText(txt).width + 76 + (MOBILE ? 26 : 0), kw = MOBILE ? 56 : 30, x = VW / 2 - w / 2, y = VH - (MOBILE && VH > VW ? 172 * VW / innerWidth : 150);   // en vertical, por encima de los botones redondos
   
    ctx.fillStyle = 'rgba(10,14,20,.9)'; rrect(x, y, w, 40, 20); ctx.fill(); ctx.strokeStyle = LOBBY[st].col; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f8fafc'; rrect(x + 8, y + 7, kw, 26, 7); ctx.fill(); ctx.fillStyle = '#0b0e12'; ctx.textAlign = 'center'; ctx.fillText(MOBILE ? 'Usar' : 'E', x + 8 + kw / 2, y + 26); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 20 + kw, y + 26);
  }
  const target = tuto && TUTO[tuto.i] ? TUTO[tuto.i].st : null;
  const enArena = ARENA.x < cam.x + VW - 120 && ARENA.x + ARENA.w > cam.x + 120 && ARENA.y < cam.y + VH - 60 && ARENA.y + ARENA.h > cam.y + 40;   // si ya se ve la arena, su chapa sobra (tapaba el Banco de mejoras)
  const guia = GUIDE.filter(([k]) => k !== target && !(k === 'train' && enArena) && !(k !== 'net' && cdSee(LOBBY[k].x, LOBBY[k].y, k === 'train' ? 190 : 70)) && !(k === 'net' && cdSee(1600, 264, 0))).sort((a, b) => d2(LOBBY[a[0]].x, LOBBY[a[0]].y, me.x, me.y) - d2(LOBBY[b[0]].x, LOBBY[b[0]].y, me.x, me.y)).slice(0, tuto ? 5 : 3);
  guiaA += ((tuto ? 1 : stationNear(me, 210) ? 0 : 0.92) - guiaA) * 0.1;   // junto a una estación las señales se apagan: se montaban sobre su placa
  ctx.save(); ctx.globalAlpha = guiaA; if (guiaA > 0.03) for (const [k, label, ico] of guia) edgeChip(LOBBY[k].x, LOBBY[k].y, label, LOBBY[k].col, false, ico); ctx.restore();
  if (tuto) {
    const C = TUTO[tuto.i], tx = MOBILE && C.m ? C.m : C.t; ctx.font = 'bold 17px Segoe UI, sans-serif'; const wt = ctx.measureText(tx).width, w = Math.min(VW - 40, Math.max(620, wt + 48)), x = VW / 2 - w / 2, y = 18; tuto.flash = Math.max(0, tuto.flash - 0.02);
    ctx.fillStyle = 'rgba(8,12,18,.92)'; rrect(x, y, w, 62, 14); ctx.fill(); ctx.strokeStyle = tuto.flash > 0 ? '#4ade80' : '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.textAlign = 'left'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.fillStyle = '#facc15'; ctx.fillText(`TUTORIAL · paso ${tuto.i + 1} de ${TUTO.length}`, x + 16, y + 22);
    ctx.textAlign = 'right'; ctx.fillStyle = '#94a3b8'; ctx.fillText(MOBILE ? 'Toca aquí para saltarlo ✕' : 'T: saltar tutorial', x + w - 16, y + 22); tuto.caja = [x, y, w, 62];
    ctx.textAlign = 'center'; ctx.font = `bold ${Math.min(17, 17 * (w - 28) / wt).toFixed(1)}px Segoe UI, sans-serif`; ctx.fillStyle = '#fff'; ctx.fillText(tx, VW / 2, y + 47);
    if (C.st) { const L = LOBBY[C.st]; if (!edgeChip(L.x, L.y, 'AQUÍ', '#facc15', true)) { const sx = L.x - cam.x, sy = Math.max(125, L.y - cam.y - 150) + Math.sin(game.t * 6) * 8; ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(sx, sy + 22); ctx.lineTo(sx - 16, sy); ctx.lineTo(sx - 6, sy); ctx.lineTo(sx - 6, sy - 22); ctx.lineTo(sx + 6, sy - 22); ctx.lineTo(sx + 6, sy); ctx.lineTo(sx + 16, sy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#0b0e12'; ctx.lineWidth = 2; ctx.stroke(); } }
  }
  ctx.textAlign = 'left';
}
function drawLobby(cx, cy) {   // lo vivo de cada estación (134-ciudadela.js) y su placa
  const L = LOBBY, guest = state === 'netguest', A = lobbyAnim, lab = (k, dy, sub, name, col, dx = 0) => L[k].y - cy > -14 && L[k].y - cy < VH + (dy < 0 ? 70 : -20) && L[k].x - cx > -40 && L[k].x - cx < VW + 40 && cdLabel(L[k].x + dx - cx, L[k].y + dy - cy, name || L[k].name, col || L[k].col, sub);
  const mapName = guest ? (net.hostMap ? (net.hostMap === 'aleatorio' ? 'Mapa al azar' : (BIOMES[net.hostMap] || {}).name) : '') : OPT.map === 'aleatorio' ? 'Mapa al azar' : BIOMES[OPT.map].name, full = me && me.ult >= 1, nAch = achCount();
  ctx.save(); ctx.translate(-cx, -cy); cdGuia(ctx, game.t);
  cdVest(L.chars.x, L.chars.y); cdMapa(L.maps.x, L.maps.y); cdTablon(L.syn.x, L.syn.y); cdAjustes(L.opts.x, L.opts.y, lbNear('opts')); cdVitrina(L.ach.x, L.ach.y);
  cdGacha(L.gacha.x, L.gacha.y, lbNear('gacha')); cdTele(A && (A.phase === 'wait' || A.phase === 'tp'), doorFrac()); cdPedestal(L.ult.x, L.ult.y, full); cdBanco(L.perks.x, L.perks.y);
  ctx.restore(); ctx.globalAlpha = 1;
  lab('start', me && L.start.y - 112 - cy < 112 && L.start.y + 170 - cy < VH - 150 ? 158 : -112, mapName ? (!guest && curMode !== 'normal' ? `${MODES[curMode].name} · ` : '') + (!guest && curMode === 'diario' ? 'desafío de hoy' : `Mapa: ${mapName}`) + (guest ? ' · lo abre el anfitrión' : ' · entra para empezar') : '');
  lab('chars', -146, 'Cambia de personaje'); lab('maps', -106, mapName);
  cdLabel(1600 - cx, 172 - cy, 'Teletransportador', L.net.col, guest ? 'Usa el ordenador para volver a tu base' : 'Usa el ordenador: invita a amigos o ve a su base');
  lab('ult', -64, full ? (MOBILE ? 'Ya la tienes: toca «Ulti»' : 'Ya la tienes: pulsa Q') : '', 'Da ulti', '#d8b4fe'); cdLabel(L.train.x - cx, ARENA.y - 14 - cy, L.train.name, L.train.col, 'Muñecos, disparos y aliados para probar'); lab('perks', 62, 'Prueba las mejoras', '', '', -18);
  lab('opts', -96, ''); lab('ach', -116, `${nAch}/${ACH.length} logros`); lab('gacha', -118, `Consigue personajes · ${miles(getFrags())} fragmentos`); lab('syn', -108, 'Qué personajes combinan');
  const p = dhStationPct(); lab('hielo', -128, p >= 1 ? '¡Derretido del todo!' : p > 0 ? `Derretido: ${dhPct(p)}` : 'Rompe el glaciar con tu personaje');
  // (el aviso de la tecla E lo pone drawLobbyGuide, abajo)
  if (me && !A && !lobbyPanel && guest && d2(me.x, me.y, L.start.x, L.start.y) < 140 * 140) { ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fdba74'; ctx.fillText('Solo el anfitrión puede empezar la partida', me.x - cx, me.y - cy - 34); }
}
// muñeco de pruebas modelado en 3D (arte/munecos.py): 0 espantapájaros, 1 tirador, 2 paciente en camilla; `k` es la escala, `luz` el destello del golpe y `atras` el retroceso del cañón
function drawMuneco(x, y, i, k, rot, luz, atras) {
  const im = artGet('fx-munecos'); if (!im) return false; const g = ctx, c = im.naturalHeight, s = 75 * k; g.save(); g.globalAlpha *= 0.42; g.drawImage(cdSoft('24,14,4'), x - s * (i === 2 ? 0.62 : 0.8) + 9, y - s * (i === 2 ? 0.95 : 0.55) + 11, s * (i === 2 ? 1.24 : 1.6), s * (i === 2 ? 1.9 : 1.1)); g.restore();
  g.save(); g.translate(x, y); g.rotate(rot); g.translate(0, -(atras || 0)); g.imageSmoothingQuality = 'high'; g.drawImage(im, i * c, 0, c, c, -s, -s, s * 2, s * 2); if (luz > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = luz; g.drawImage(im, i * c, 0, c, c, -s, -s, s * 2, s * 2); } g.restore(); return true;
}
// muñeco de pruebas: poste de madera con una diana de paja, vida y daño por segundo
function drawDummy(e, x, y) {
  const now = game.t;
  if (e._lastHp !== undefined && e.hp < e._lastHp) { (e._dl || (e._dl = [])).push([now, e._lastHp - e.hp]); }
  e._lastHp = e.hp;
  if (e._dl) { while (e._dl.length && now - e._dl[0][0] > 3) e._dl.shift(); }
  const dps = e._dl && e._dl.length ? e._dl.reduce((a, q) => a + q[1], 0) / 3 : 0;
  const sh = e.flash > 0 ? Math.sin(now * 80) * 3 : 0, tilt = e.flash > 0 ? Math.sin(now * 60) * 0.08 : 0;
  const foto = drawMuneco(x + sh, y, e.shooter !== undefined ? 1 : 0, 0.8, Math.sin(now * 1.3 + x) * 0.03 + tilt + (e.shooter !== undefined ? e.shooter - Math.PI / 2 : 0), e.flash > 0 ? 0.65 : 0, e.shooter !== undefined ? 6 * clamp(1 - (e.shootCd || 0) / 0.35, 0, 1) : 0);
  const S = foto ? null : rkSpr('muneco' + (e.shooter !== undefined ? 's' : ''), 120, (g, Z) => {   // espantapájaros de entrenamiento visto desde arriba: travesaño, hombros de saco, peto con diana y sombrero de paja
    const c = Z / 2; g.translate(c, c); let sd = 7; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, shd = (x0, y0, x1, y1, a, b2) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b2); return q; };
    g.fillStyle = shd(0, -5, 0, 5, '#b07a42', '#6b4322'); g.strokeStyle = '#3a2413'; g.lineWidth = 2; cdRR(g, -46, -4.5, 92, 9, 3); g.fill(); g.stroke(); g.strokeStyle = 'rgba(58,36,19,.45)'; g.lineWidth = 1; for (const v of [-1.6, 1.4]) { g.beginPath(); g.moveTo(-44, v); g.lineTo(44, v + 0.6); g.stroke(); }
    for (const q of [-1, 1]) for (let i = 0; i < 16; i++) { const a = (rn() - 0.5) * 1.3 + (q < 0 ? Math.PI : 0), l = 8 + rn() * 9; g.strokeStyle = ['#f0cf6a', '#d9ad45', '#b98a2e'][i % 3]; g.lineWidth = 1.8; g.beginPath(); g.moveTo(q * 36, (rn() - 0.5) * 7); g.lineTo(q * 36 + Math.cos(a) * l, Math.sin(a) * l); g.stroke(); }
    const sk = g.createRadialGradient(-9, -10, 3, 0, 0, 34); sk.addColorStop(0, '#f3e2bd'); sk.addColorStop(0.55, '#d8bd8a'); sk.addColorStop(1, '#9d7b48'); g.fillStyle = sk; g.strokeStyle = '#4a321a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-33, -8); g.bezierCurveTo(-24, -19, 24, -19, 33, -8); g.bezierCurveTo(38, 0, 37, 8, 31, 11); g.bezierCurveTo(16, 21, -16, 21, -31, 11); g.bezierCurveTo(-37, 8, -38, 0, -33, -8); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(94,64,28,.5)'; g.lineWidth = 1.1; for (let i = -28; i < 30; i += 5) { g.beginPath(); g.moveTo(i, -13); g.quadraticCurveTo(i + 2, 0, i, 13); g.stroke(); } g.strokeStyle = '#7b4a22'; g.lineWidth = 3; for (const q of [-25, 25]) { g.beginPath(); g.moveTo(q, -13); g.lineTo(q * 0.92, 14); g.stroke(); }
    g.fillStyle = e.shooter !== undefined ? '#3f6ea8' : '#b5332f'; g.strokeStyle = '#3a1512'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-14, 10); g.quadraticCurveTo(0, 18, 14, 10); g.lineTo(18, 25); g.lineTo(6, 20); g.lineTo(-3, 27); g.lineTo(-10, 20); g.lineTo(-19, 23); g.closePath(); g.fill(); g.stroke();   // pañuelo
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU + rn() * 0.08, l = 22 + rn() * 5; g.strokeStyle = ['#e9c65c', '#c99a35', '#f5dd8a', '#a87a26'][i % 4]; g.lineWidth = 2.4; g.beginPath(); g.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); }   // ala del sombrero
    g.strokeStyle = 'rgba(122,84,24,.55)'; g.lineWidth = 1.2; for (const q of [13, 17, 21]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); }
    const cp = g.createRadialGradient(-4, -5, 1, 0, 0, 12); cp.addColorStop(0, '#fbe9a4'); cp.addColorStop(0.7, '#d9ad45'); cp.addColorStop(1, '#94691f'); g.fillStyle = cp; g.strokeStyle = e.shooter !== undefined ? '#2c4f80' : '#8f2422'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 10.5, 0, TAU); g.fill(); g.stroke(); });
  if (!foto) { const g = ctx, sw = Math.sin(now * 1.3 + x) * 0.03; g.save(); g.fillStyle = 'rgba(28,16,6,.3)'; g.beginPath(); g.ellipse(x + 9, y + 11, 34, 17, 0, 0, TAU); g.fill();
    if (e.shooter !== undefined) { g.save(); g.translate(x, y); g.rotate(e.shooter); const k = clamp(1 - (e.shootCd || 0) / 0.35, 0, 1); g.fillStyle = '#5b4a3a'; g.strokeStyle = '#21180f'; g.lineWidth = 2; cdRR(g, 16 - k * 4, -6, 22, 12, 3); g.fill(); g.stroke(); g.fillStyle = '#e2a63f'; g.fillRect(31 - k * 4, -7, 5, 14); g.restore(); }   // cañoncito de madera
    g.translate(x + sh, y); g.rotate(sw + tilt + (e.shooter !== undefined ? e.shooter - Math.PI / 2 : 0)); g.drawImage(S, -60, -60, 120, 120); if (e.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.65; g.drawImage(S, -60, -60, 120, 120); } g.restore(); }
  const f = Math.max(0, e.hp / e.maxHp); efVidaAliado(ctx, x, y - 51, 50, f, '#4ade80', '');
  if (dps > 0) { const g = ctx, a = Math.round(dps).toString(), b = ' daño/s', Y = y + 54; g.save(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '900 15px Segoe UI, sans-serif'; const wa = g.measureText(a).width; g.font = '700 11.5px Segoe UI, sans-serif'; const wb = g.measureText(b).width, W = wa + wb + 20, X = x - W / 2;   // placa a los pies: arriba quedan solo la vida y las cifras de cada golpe
    g.globalAlpha = Math.min(1, dps / 4 + 0.4); g.fillStyle = 'rgba(12,14,22,.8)'; cdRR(g, X, Y - 11, W, 22, 11); g.fill(); g.strokeStyle = 'rgba(253,230,138,.55)'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#ffe48a'; g.font = '900 15px Segoe UI, sans-serif'; g.fillText(a, X + 10, Y + 1); g.fillStyle = '#e6e9f2'; g.font = '700 11.5px Segoe UI, sans-serif'; g.fillText(b, X + 10 + wa, Y + 1.5); g.restore(); }
}
function drawInspectHud() {
  panel(VW / 2 - 260, 18, 520, 50);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`Inspeccionando: ${BIOMES[curBiome].name}` + (curBiome === 'agencia' ? ` · ${ERAS[curEra].name}` : ''), VW / 2, 42);
  ctx.font = '13px Segoe UI, sans-serif'; ctx.fillStyle = '#94a3b8';
  ctx.fillText(`Sin enemigos y a toda velocidad · Tab: siguiente mapa (Mayús+Tab: anterior) · Esc: volver a la base · (${Math.round(P.x)}, ${Math.round(P.y)})`, VW / 2, 60);
  ctx.textAlign = 'left';
}
const lobbyHud = { v: -9e9, t0: 0, k: 0 };   // k: 1 cuando el cartel de arriba ya se ha ido
function drawLobbyHud() {
  if (cdCineOn()) return;   // mientras la luz va al portal, sin carteles
  const host = state === 'netguest' ? 'la base de tu amigo' : 'tu base';
  const now = performance.now(); if (now - lobbyHud.v > 1500) lobbyHud.t0 = now; lobbyHud.v = now;   // al llegar se lee entero; a los pocos segundos se recoge en una píldora para no tapar la plaza. En el tutorial no sale: ese cartel ya dice qué hacer
  if (!tuto) {
    const est = hudEst(); if (est) { ctx.save(); ctx.translate(0, 58); }   // en vertical, debajo de la ficha y las monedas
    const k = 1 - clamp((now - lobbyHud.t0 - 3200) / 450, 0, 1), e = k * k * (3 - 2 * k), nom = state === 'netguest' ? 'Base de tu amigo' : 'Tu base'; ctx.textAlign = 'center'; ctx.font = 'bold 15px Segoe UI, sans-serif'; const w0 = ctx.measureText(nom).width + 36, w = w0 + (420 - w0) * e, va = state === 'netguest' ? 1 : clamp((lobbyHud.t0 + 5200 - now) / 500, 0, 1); lobbyHud.k = 1 - va;   // en la tuya, la píldora también se va: las señales suben a su sitio y el rótulo de la plaza queda libre
    if (va > 0) { ctx.save(); ctx.globalAlpha *= va;
    panel(VW / 2 - w / 2, 18, w, 28 + 22 * e); ctx.fillStyle = '#fff'; ctx.font = `bold ${15 + 5 * e}px Segoe UI, sans-serif`; ctx.fillText(nom, VW / 2, 37.5 + 4.5 * e); ctx.restore(); }
    if (e > 0.6) { ctx.save(); ctx.globalAlpha *= (e - 0.6) / 0.4; ctx.font = '13px Segoe UI, sans-serif'; ctx.fillStyle = '#94a3b8'; ctx.fillText(`Acércate a un sitio y ${MOBILE ? 'toca Usar' : 'pulsa E'} · ${players.length} jugador${players.length > 1 ? 'es' : ''} en ${host}`, VW / 2, 60); ctx.restore(); }
    if (est) ctx.restore();
  }
  drawLobbyGuide();
  const best = parseFloat(store('asedio_mejor') || '0'), mon = `${miles(getCoins())} monedas`; ctx.textAlign = 'right'; ctx.font = 'bold 16px Segoe UI, sans-serif'; { const w = Math.max(ctx.measureText(mon).width, best > 0 ? 142 : 0) + 28; panel(VW - w - 6, 18, w, best > 0 ? 50 : 34); }
  ctx.fillStyle = '#facc15'; ctx.fillText(mon, VW - 20, 40); if (best > 0) { ctx.font = '13px Segoe UI, sans-serif'; ctx.fillStyle = '#94a3b8'; ctx.fillText(`Mejor tiempo: ${fmtTime(best)}`, VW - 20, 58); }
  ctx.textAlign = 'left';
}
// ---------- subir de nivel (en el modo online, la partida espera a que los dos jugadores elijan)
function rollChoices() {
  const pool = [];
  for (const u of UPGRADES) if (!u.ok || u.ok()) pool.push({ type: 'gen', u, w: 1 });
  for (const p of P.perks) {
    if ((P.perkLv[p.id] || 0) >= p.max || (p.ok && !p.ok())) continue;
    if (p.tier === 3 && P.level < 8) continue;         // las legendarias solo a partir del nivel 8
    if (p.tier === 2 && P.level < 3) continue;         // las normales a partir del nivel 3
    if (p.tier === 4 && P.level < 4) continue;         // las evoluciones a partir del nivel 4
    pool.push({ type: 'perk', p, w: p.tier === 3 ? 0.9 : p.tier === 4 ? 1.4 : p.tier === 1 ? 1.3 : 1.7 });
  }
  const picks = [];
  while (picks.length < 3 && pool.length) { const it = pickWeighted(pool); pool.splice(pool.indexOf(it), 1); picks.push(it); }
  P.choices = picks.map(it => {
    if (it.type === 'perk') return it;
    const r = pickWeighted(RARITIES);
    let v = it.u.base * r.mult;
    if (it.u.int) v = Math.max(1, Math.floor(v));
    return { type: 'gen', u: it.u, r, v };
  });
  // datos de las tarjetas (se pueden mandar por la red)
  return {
    title: P.freeUps > 0 ? '¡Cofre abierto!' : `¡Nivel ${P.level - P.pendingUps + 1}!`,
    cards: P.choices.map(ch => {
      if (ch.type === 'perk') {
        const lv = P.perkLv[ch.p.id] || 0, tier = ch.p.tier || 2, gold = tier === 3, evo = tier === 4, ik = iconFor(ch.p.name, ch.p.desc);
        return { border: gold ? '#facc15' : evo ? '#c084fc' : P.c.color, gold, label: gold ? `★ Legendaria de ${P.c.name}` : evo ? `◆ Evolución · ${ch.p.kind === 'Segunda ulti' ? '2.ª ulti' : ch.p.kind}` : tier === 1 ? `Mejora menor de ${P.c.name}` : `Mejora de ${P.c.name}`,
                 labelCol: gold ? '#facc15' : evo ? '#c084fc' : P.c.color, name: ch.p.name, nameCol: P.c.color, desc: tacTx(ch.p.desc),
                 change: caCambio(ch.p, lv), ik, ic: ICON_COLOR[ik] || P.c.color };
      }
      const [a, b] = ch.u.show(ch.v), ik = iconFor(ch.u.name);
      return { border: ch.r.color, gold: false, label: ch.r.name, labelCol: ch.r.color, name: ch.u.name, nameCol: '', desc: esTxt(ch.u.desc(ch.v)), change: `${esTxt(a)} → <b>${esTxt(b)}</b>`, ik, ic: ICON_COLOR[ik] };
    }),
  };
}
function showCards(data, onPick) {
  $('luTitle').textContent = data.title;
  { const n = me ? me.pendingUps || 0 : 0; $('luSub').textContent = (MOBILE ? 'Toca una mejora' : 'Elige una mejora (clic o teclas 1, 2, 3)') + (n > 1 ? ` · te quedan ${n}` : '') + (players.length < 2 && !MOBILE ? ' · Esc: guardarlas para luego' : ''); }
  const wrap = $('upCards');
  wrap.innerHTML = '';
  data.cards.forEach((cd, i) => {
    const el = document.createElement('button');
    el.className = 'card up' + (cd.gold ? ' legendary' : '');
    el.style.borderColor = cd.border; el.style.setProperty('--rc', cd.border); el.style.animationDelay = (i * 0.07) + 's';
    el.innerHTML = `<div class="key">${i + 1}</div><div class="up-arte">${iconHtml(cd.ik, cd.border, cd.gold, 'grande')}</div><div class="rarity" style="color:${cd.labelCol}">${cd.label}</div>
      <div class="up-name"${cd.nameCol ? ` style="color:${cd.nameCol}"` : ''}>${cd.name}</div><div class="up-desc">${esTxt(cd.desc)}</div>
      <div class="up-change">${cd.change}</div>`;
    iconPinta(el); el.addEventListener('click', () => onPick(i));
    wrap.appendChild(el);
  });
  cardsReadyAt = performance.now() + 350;
  levelUpPick = onPick;
  showOverlay('levelup');
}
let levelUpPick = null;
function showWaiting(text) {
  $('luTitle').textContent = 'Esperando…';
  $('luSub').textContent = text;
  $('upCards').innerHTML = '';
  levelUpPick = null;
  showOverlay('levelup');
}
function openLevelUp() {
  game.wantLevel = false;
  state = 'levelup';
  mouse.down = false;
  for (const Q of players) if (Q.pendingUps > 0 && !Q.choices) offerChoices(Q);
  if (!(me.pendingUps > 0)) showWaiting('Tu compañero está eligiendo su mejora. La partida sigue cuando termine.');
}
function offerChoices(Q) {
  const data = withPlayer(Q, rollChoices);
  if (Q === me) { showCards(data, i => chooseUpgrade(i)); sfx(OPT.snd === 'clasico' ? 'level' : 'uicartas'); }
  else netSendTo(grOf(Q), { k: 'lu', d: data });
}
function chooseUpgrade(i) {
  if (state !== 'levelup' || performance.now() < cardsReadyAt || !me.choices) return;
  if (OPT.snd !== 'clasico') sfx('uielige'); applyChoice(me, i);
}
function applyChoice(Q, i) {
  const ch = Q.choices && Q.choices[i];
  if (!ch) return;
  Q.choices = null;
  withPlayer(Q, () => {
    let name, color, icon, gold = false;
    if (ch.type === 'perk') { ch.p.apply(); P.perkLv[ch.p.id] = (P.perkLv[ch.p.id] || 0) + 1; if (ch.p.id === 'evo_sec') P.secNew = game.t; name = ch.p.name; color = P.c.color; icon = iconFor(ch.p.name, ch.p.desc); gold = ch.p.tier === 3; }
    else { ch.u.apply(ch.v); name = ch.u.name; color = null; icon = iconFor(ch.u.name); }
    const prev = P.upgrades[name];
    P.upgrades[name] = { n: prev ? prev.n + 1 : 1, color, icon, ic: ICON_COLOR[icon] || '#facc15', gold };
    P.pendingUps--;
    if (P.freeUps > 0) P.freeUps--;
    addText(P.x, P.y - 40, name, color || '#4ade80', 18, true);
  });
  if (Q.pendingUps > 0) offerChoices(Q);
  else if (Q === me) { if (players.some(q => q.pendingUps > 0)) showWaiting('Tu compañero está eligiendo su mejora. La partida sigue cuando termine.'); }
  else if (players.some(q => q.pendingUps > 0)) netSendTo(grOf(Q), { k: 'luw' });
  if (!players.some(q => q.pendingUps > 0)) {
    showOverlay(null); state = 'playing';
    if (net.role === 'host') netSend({ k: 'lud' });
  }
}
// ---------- iconos de las mejoras
const ICON_BY_NAME = { 'Ojo certero': 'crosshair', 'Golpe brutal': 'puno', 'Potencia': 'sword', 'Gatillo rápido': 'fast', 'Manos rápidas': 'reload',
  'Cargador ampliado': 'ammo', 'Botas ligeras': 'boot', 'Corazón fuerte': 'heart', 'Regeneración': 'heartplus', 'Imán': 'magnet', 'Tormenta': 'bolt',
  'Pólvora': 'bomb', 'Escarcha': 'snow', 'Vampirismo': 'drop', 'Perforación': 'pierce', 'Multidisparo': 'multi', 'Armadura': 'shield',
  'Sabiduría': 'book', 'Concentración': 'hourglass', 'Furia acumulada': 'flame', 'Subidón': 'bateria', 'Cura rápida': 'botiquin', 'Segundo aire': 'ala', 'Última resistencia': 'casco',
  'Espíritu de equipo': 'clones', 'Brazos largos': 'reach', 'Munición gruesa': 'bala', 'Rebote': 'rebote', 'Espinas': 'espinas', 'Ejecutor': 'hacha', 'Adrenalina': 'jeringa', 'Segunda oportunidad': 'fenix',
  'Alto calibre': 'bala', 'Constructor veloz': 'f0+crono', 'Barricada con pinchos': 'f0+espinas', 'Karma': 'calavera', 'Archimago': 'corona', 'Orbe gigante': 'grande', 'Orbes veloces': 'fast', 'Orbe persistente': 'pierce',
  'Tinta pegajosa': 'drop', 'Patada voladora': 'boot', 'Ojo que brilla': 'ojo', 'Racha de 365 días': 'corona', 'Protector de racha': 'shield', 'Meta diaria': 'crosshair', 'Comodín plano': 'corona', 'Baraja trucada': 'ojo', '20/20': 'ojo', 'Fichas extra': 'moneda', 'Multi +': 'bateria', 'Giro encadenado': 'tornado', 'Rey del subsuelo': 'corona', 'Puñado grande': 'doble',
  'Cuchara doblada': 'magnet', 'Romper botellas': 'bomb', 'Sed de sangre': 'drop', 'Vampiro': 'drop', 'Muerte en vida': 'heart', 'Más bolas': 'doble', 'Doble bola': 'doble' };
const ICON_REGLAS = [   // lo que cuenta la mejora → su símbolo: primero lo más concreto, después las familias
  ['minigun|cañón triple|ametrallad', 'minigun'], ['tambor', 'tambor'], ['cargador|munici', 'ammo'], ['sobrecargad', 'bateria'], ['^barrido', 'barrido'], ['de largo alcance', 'reach'], ['spinjitzu|tornado|torbellino|remolino|giro cortante', 'tornado'],
  ['muro|barricada', 'shield'], ['moneda|dinero|botín', 'moneda'], ['experiencia', 'book'], ['karma|calavera|alma|muerte', 'calavera'],
  ['^[^—]*(definitiv|desatad|desatado|perpetu|legendari|leyenda|maestro|maestra|monarca|señor|príncipe|campe[óo]n|infinit|eterno|eterna|réquiem|el más fuerte|world is mine|salvaje|despertad)[^—]*—', 'corona'],
  ['veneno|envenen|ácid|corrosiv|babas|ipecac|radiactiv', 'veneno'], ['congel|hielo|escarcha|frío', 'snow'], ['fuego|quem|llama|infierno|brasas', 'flame'], ['rayo|trueno|eléctr', 'bolt'], ['explo|bomba|granada', 'bomb'],
  ['pinch|espin|púa', 'espinas'], ['rebot', 'rebote'], ['onda|estallido sónico', 'onda'], ['calibre|escopeta|pistola mejorada|cañones de fusión', 'bala'], ['puñet|puños|golpe a', 'puno'],
  ['1 proyectil más', 'doble'], ['atravies|perfora', 'pierce'], ['(^|[^a-zñáéíóú])(1|una|dos|2|3|tres) [a-zñáéíóú ]{3,24} (más|a la vez)( cada| en |,|\\.| y todas|$)|\\+\\d (perdigones|granos)|salen \\d|canciones a la vez', 'doble'],
  ['clon|ejército|brotes|golemitas|súbdit|compañer', 'clones'], ['menos de daño|menos por golpe|piel dura|blindaje|menos daño', 'casco'], ['escudo|barrera|invencible|burbuja|intocable', 'shield'],
  ['vida máxima', 'heart'], ['regresar|revi[vr]|regeneras', 'fenix'], ['cura', 'botiquin'], ['vida', 'heartplus'], ['recarga (un|el|al)|se recarga|a menudo|recargas', 'crono'],
  ['máquina|trucad|motor|repulsores|cañón|torre|torreta|varita|mochila|visor', 'engranaje'], ['instinto|sentido|ojo|ventana', 'ojo'], ['velocidad de movimiento|pies|correr|vas un|muelle', 'boot'], ['velocidad de ataque|cadencia|rápid|veloz|ráfaga', 'fast'],
  ['más grande|más ancho|gigante|enorme|área|radio|círculo', 'grande'], ['alcance|largo|lejos|brazos', 'reach'], ['orbe|proyectil|lanzas|dardo|bumer|cuchillo|misil|runa|gota|bala', 'multi'],
  ['crít|probabilidad|acert|punter|apunt', 'crosshair'], ['daño|fuerte|potente|pesado|filo|afilad|golpe|tajo|espada|corte|garra|mordis', 'sword'], ['velocidad|salt|parpade|embest|rodar|vuel|desliz|camina', 'boot'], ['protec|resist|defen|aguant', 'shield'],
  ['dura|segundos|\\d s\\b|tiempo|cada vez menos', 'hourglass'], ['atrae|recoge|absor|consigues', 'magnet'], ['dos|doble|tres|cuatro|veces|más|otro|otra', 'clones']].map(([a, k]) => [new RegExp(a), k]);
function iconFamilias(d) { const r = []; for (const [re, k] of ICON_REGLAS) if (re.test(d) && !r.includes(k)) r.push(k); return r; }   // todos los símbolos que le irían bien, del más concreto al más general
function iconFamilia(d) { return iconFamilias(d)[0] || 'star'; }
function iconPosibles(name, desc) {   // iconos posibles de una mejora, el mejor primero
  const d = (name + ' ' + (desc || '')).toLowerCase(), d0 = (name + ' — ' + (desc || '')).toLowerCase(), F = iconFamilias(d0); if (ICON_BY_NAME[name]) return [ICON_BY_NAME[name], ...F]; if (/con la tecla/.test(d) && /nueva habilidad/.test(d)) return ['f1'];   // f0, f1 y f2: el icono propio de la habilidad, la C y la ulti (Fulgor.icono)
  const chapas = (k, t, sola) => { const f = iconFamilias(t).map(q => k + '+' + q); return sola ? [k, ...f] : [...f, k]; };
  if (/mejora la ulti/.test(d)) return chapas('f2', d0.replace(/«[^»]*»/, ''), 1); if (/mejora «/.test(d)) return chapas('f0', d0.replace(/«[^»]*»/, ''), 1);
  { const c = P && P.c, ev = c && typeof EVO !== 'undefined' && EVO[c.id]; if (c) for (const [k, n] of [['f2', c.ult && c.ult.name], ['f1', ev && ev.sec && ev.sec[0]], ['f0', c.ability && c.ability.name]]) if (n && n.length > 3) for (const q of n.toLowerCase().split(' / ').map(q => q.replace(/[¡!¿?]/g, ''))) if (d.includes(q)) return chapas(k, d0.split(q).join('')); }   // habla de una técnica suya: lleva su emblema y, en la esquina, qué le mejora
  return F.length ? F : ['star'];
}
const ICON_PJ = new Map();
function iconFor(name, desc) {   // un personaje no repite icono: si dos mejoras suyas piden el mismo, la segunda se queda con el siguiente que le vaya bien
  const c = P && P.c, L = c && typeof PERKS !== 'undefined' && PERKS[c.id]; if (!L || !L.some(q => q.name === name)) return iconPosibles(name, desc)[0];
  const id = c.id + (c.skin || '') + L.length; let M = ICON_PJ.get(id); if (!M) { M = new Map(); const uso = new Set(); for (const q of L) { const O = iconPosibles(q.name, typeof q.desc === 'string' ? q.desc : ''), k = O.find(o => !uso.has(o)) || O[0]; uso.add(k); if (!M.has(q.name)) M.set(q.name, k); } ICON_PJ.set(id, M); }
  return M.get(name);
}
const ICON_COLOR = { sword: '#f87171', burst: '#f87171', crosshair: '#f87171', bomb: '#fb923c', flame: '#fb923c', bolt: '#facc15', pierce: '#f87171', multi: '#f87171',
  heart: '#4ade80', heartplus: '#4ade80', drop: '#a3e635', boot: '#38bdf8', fast: '#38bdf8', reach: '#38bdf8', hourglass: '#c084fc', book: '#c084fc',
  star: '#facc15', magnet: '#c084fc', snow: '#7dd3fc', shield: '#93c5fd', clones: '#c084fc', reload: '#c084fc', ammo: '#fde68a', tambor: '#fde68a', minigun: '#fbbf24', bala: '#fb923c', puno: '#f87171', hacha: '#f87171', espinas: '#94a3b8', rebote: '#38bdf8', ala: '#7dd3fc', fenix: '#fb923c', jeringa: '#fb923c',
  doble: '#60a5fa', onda: '#38bdf8', grande: '#4ade80', barrido: '#60a5fa', bateria: '#a3e635', tornado: '#2dd4bf', crono: '#c084fc', corona: '#facc15', calavera: '#e879f9', veneno: '#a3e635', casco: '#93c5fd', engranaje: '#94a3b8', ojo: '#c084fc', botiquin: '#f87171' };
function drawIconShape(k, s) {   // dibuja el símbolo centrado en (0,0) con tamaño s
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const L = (pts, close) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)); if (close) ctx.closePath(); };
  switch (k) {
    case 'sword': ctx.lineWidth = s * 0.16; L([[-0.6, 0.6], [0.65, -0.65]]); ctx.stroke(); ctx.lineWidth = s * 0.14; L([[-0.55, 0.15], [-0.15, 0.55]]); ctx.stroke(); break;
    case 'burst': ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 0.35 : 0.8; ctx.lineTo(Math.cos(a) * r * s, Math.sin(a) * r * s); } ctx.closePath(); ctx.fill(); break;
    case 'crosshair': ctx.lineWidth = s * 0.13; circle(0, 0, s * 0.5); ctx.stroke(); L([[0, -0.8], [0, -0.25]]); ctx.stroke(); L([[0, 0.8], [0, 0.25]]); ctx.stroke(); L([[-0.8, 0], [-0.25, 0]]); ctx.stroke(); L([[0.8, 0], [0.25, 0]]); ctx.stroke(); break;
    case 'fast': ctx.lineWidth = s * 0.17; L([[-0.6, -0.5], [-0.1, 0], [-0.6, 0.5]]); ctx.stroke(); L([[0.05, -0.5], [0.55, 0], [0.05, 0.5]]); ctx.stroke(); break;
    case 'reload': ctx.lineWidth = s * 0.15; ctx.beginPath(); ctx.arc(0, 0, s * 0.55, -0.3, Math.PI * 1.55); ctx.stroke(); L([[0.55, -0.55], [0.55, -0.1], [0.1, -0.15]], true); ctx.fill(); break;
    case 'ammo': for (const x of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo((x - 0.14) * s, 0.6 * s); ctx.lineTo((x - 0.14) * s, -0.2 * s); ctx.quadraticCurveTo(x * s, -0.75 * s, (x + 0.14) * s, -0.2 * s); ctx.lineTo((x + 0.14) * s, 0.6 * s); ctx.closePath(); ctx.fill(); } break;
    case 'boot': L([[-0.35, -0.7], [0.1, -0.7], [0.1, 0.1], [0.7, 0.25], [0.7, 0.6], [-0.35, 0.6]], true); ctx.fill(); break;
    case 'heart': case 'heartplus':
      ctx.beginPath(); ctx.moveTo(0, 0.7 * s); ctx.bezierCurveTo(-0.9 * s, 0.05 * s, -0.55 * s, -0.75 * s, 0, -0.3 * s); ctx.bezierCurveTo(0.55 * s, -0.75 * s, 0.9 * s, 0.05 * s, 0, 0.7 * s); ctx.fill();
      if (k === 'heartplus') { ctx.fillStyle = '#0b0e12'; ctx.fillRect(-0.08 * s, -0.25 * s, 0.16 * s, 0.6 * s); ctx.fillRect(-0.3 * s, -0.03 * s, 0.6 * s, 0.16 * s); } break;
    case 'magnet': ctx.lineWidth = s * 0.3; ctx.beginPath(); ctx.arc(0, -0.05 * s, s * 0.45, Math.PI, 0); ctx.stroke(); L([[-0.45, -0.05], [-0.45, 0.6]]); ctx.stroke(); L([[0.45, -0.05], [0.45, 0.6]]); ctx.stroke(); break;
    case 'bolt': L([[0.15, -0.85], [-0.45, 0.1], [-0.02, 0.1], [-0.2, 0.85], [0.45, -0.15], [0.03, -0.15]], true); ctx.fill(); break;
    case 'bomb': circle(-0.05 * s, 0.15 * s, s * 0.55); ctx.fill(); ctx.lineWidth = s * 0.12; L([[0.25, -0.3], [0.55, -0.7]]); ctx.stroke(); break;
    case 'snow': ctx.lineWidth = s * 0.12; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; L([[Math.cos(a) * 0.8, Math.sin(a) * 0.8], [-Math.cos(a) * 0.8, -Math.sin(a) * 0.8]]); ctx.stroke(); } break;
    case 'drop': ctx.beginPath(); ctx.moveTo(0, -0.8 * s); ctx.quadraticCurveTo(0.65 * s, 0.05 * s, 0.45 * s, 0.4 * s); ctx.arc(0, 0.3 * s, 0.47 * s, 0.2, Math.PI - 0.2); ctx.quadraticCurveTo(-0.65 * s, 0.05 * s, 0, -0.8 * s); ctx.fill(); break;
    case 'pierce': ctx.lineWidth = s * 0.14; L([[-0.8, 0], [0.7, 0]]); ctx.stroke(); L([[0.8, 0], [0.4, -0.3], [0.4, 0.3]], true); ctx.fill(); ctx.lineWidth = s * 0.1; L([[-0.1, -0.6], [-0.1, 0.6]]); ctx.stroke(); break;
    case 'multi': ctx.lineWidth = s * 0.13; for (const a of [-0.5, 0, 0.5]) { L([[-0.6, 0.5 * a * 0.4], [0.55 * Math.cos(a), 0.55 * Math.sin(a) * 1.2]]); ctx.stroke(); } break;
    case 'shield': L([[0, -0.8], [0.65, -0.5], [0.55, 0.25], [0, 0.8], [-0.55, 0.25], [-0.65, -0.5]], true); ctx.fill(); break;
    case 'book': ctx.fillRect(-0.6 * s, -0.65 * s, 1.2 * s, 1.3 * s); ctx.fillStyle = '#0b0e12'; ctx.fillRect(-0.45 * s, -0.35 * s, 0.9 * s, 0.1 * s); ctx.fillRect(-0.45 * s, -0.05 * s, 0.9 * s, 0.1 * s); break;
    case 'hourglass': L([[-0.5, -0.7], [0.5, -0.7], [0, 0], [0.5, 0.7], [-0.5, 0.7], [0, 0]], true); ctx.fill(); break;
    case 'flame': ctx.beginPath(); ctx.moveTo(0, -0.85 * s); ctx.bezierCurveTo(0.6 * s, -0.2 * s, 0.6 * s, 0.7 * s, 0, 0.75 * s); ctx.bezierCurveTo(-0.6 * s, 0.7 * s, -0.55 * s, 0, -0.15 * s, -0.25 * s); ctx.bezierCurveTo(-0.1 * s, 0.05 * s, 0.05 * s, -0.4 * s, 0, -0.85 * s); ctx.fill(); break;
    case 'reach': ctx.lineWidth = s * 0.14; L([[-0.75, 0], [0.75, 0]]); ctx.stroke(); L([[-0.8, 0], [-0.45, -0.3], [-0.45, 0.3]], true); ctx.fill(); L([[0.8, 0], [0.45, -0.3], [0.45, 0.3]], true); ctx.fill(); break;
    case 'clones': for (const [x, y] of [[-0.45, 0.25], [0.45, 0.25], [0, -0.3]]) { circle(x * s, y * s, s * 0.3); ctx.fill(); } break;
    default: ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.38 : 0.85; ctx.lineTo(Math.cos(a) * r * s, Math.sin(a) * r * s); } ctx.closePath(); ctx.fill();
  }
}
const iconCache = new Map();
// símbolos modelados (arte/enseres.py, hoja «iconos»): 8 columnas x 6 filas de 128
function conMas(el) {   // lista con desplazamiento: mientras quede algo por ver, su borde de abajo se difumina (y el de arriba si ya se ha bajado)
  if (!el) return; const mira = () => { const q = el.scrollHeight - el.clientHeight; el.classList.toggle('masAb', q - el.scrollTop > 6); el.classList.toggle('masAr', q > 6 && el.scrollTop > 6); };
  if (!el._mas) { el._mas = true; el.addEventListener('scroll', mira, { passive: true }); if (window.ResizeObserver) { const o = new ResizeObserver(mira); o.observe(el); for (const c of el.children) o.observe(c); } } mira();
}
const EF_ICONO = ['sword', 'burst', 'crosshair', 'fast', 'reload', 'ammo', 'boot', 'heart', 'heartplus', 'magnet', 'bolt', 'bomb', 'snow', 'drop', 'pierce', 'multi', 'shield', 'book', 'hourglass', 'flame', 'reach', 'clones', 'star', 'moneda', 'tambor', 'minigun', 'bala', 'puno', 'hacha', 'espinas', 'rebote', 'ala', 'fenix', 'jeringa', 'doble', 'onda', 'grande', 'barrido', 'bateria', 'tornado', 'crono', 'corona', 'calavera', 'veneno', 'casco', 'engranaje', 'ojo', 'botiquin'];
function iconHtml(k, col, gold, cls = '') { if (/^f[012]/.test(k)) return `<canvas class="icf ${cls}" data-s="${k[1]}"${k[2] ? ` data-c="${k.slice(3)}"` : ''} width="132" height="132"></canvas>`; if (k === 'gem') return `<i class="ic3 gema ${cls}" style="--c:${col}"></i>`; const i = Math.max(0, EF_ICONO.includes(k) ? EF_ICONO.indexOf(k) : 22); return `<i class="ic3 ${cls}${gold ? ' oro' : ''}" style="--c:${col};--px:${(i % 8) / 7 * 100}%;--py:${Math.floor(i / 8) / 5 * 100}%"></i>`; }
function iconPinta(el) { for (const c of el.querySelectorAll('canvas.icf')) { const g = c.getContext('2d'); g.clearRect(0, 0, 132, 132); g.drawImage(Fulgor.icono(me || P, +c.dataset.s), 0, 0); if (c.dataset.c) iconChapa(g, c.dataset.c, 132); } }   // pinta los iconos de acción que deja iconHtml
function iconChapa(g, k, S) {   // chapa en la esquina: qué le mejora a esa técnica. El símbolo va suelto sobre un disco oscuro, sin marco, para que se lea a 32 px
  const im = artGet('fx-iconos'), i = EF_ICONO.indexOf(k), r = S * .29, x = S - r - S * .015; g.save(); g.imageSmoothingQuality = 'high'; g.beginPath(); g.arc(x, x, r, 0, TAU); g.fillStyle = '#0d1324'; g.fill(); g.lineWidth = S * .035; g.strokeStyle = ICON_COLOR[k] || '#facc15'; g.stroke();
  if (im && i >= 0) { const c = im.width / 8, d = r * 1.62; g.drawImage(im, i % 8 * c, Math.floor(i / 8) * c, c, c, x - d / 2, x - d / 2, d, d); } else { const q = iconCanvas(k, ICON_COLOR[k] || '#facc15', false), d = r * 1.5; g.drawImage(q, x - d / 2, x - d / 2, d, d); } g.restore();
}
function iconCanvas(k, col, gold) {
  if (/^f[012]/.test(k)) {
    const b = Fulgor.icono(P, +k[1]); if (!k[2]) return b;
    if (b._ch && b._ch[k]) return b._ch[k]; const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d'); g.drawImage(b, 0, 0); iconChapa(g, k.slice(3), b.width); if (artGet('fx-iconos')) (b._ch = b._ch || {})[k] = c; return c;
  }
  const gem = k === 'gem', im = artGet(gem ? 'fx-gemas' : 'fx-iconos'), key = k + col + (gold ? 'g' : '') + (im ? 'm' : '');
  if (iconCache.has(key)) return iconCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 96;
  withCtx(c.getContext('2d'), () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (im) {   // azulejo con su color, el símbolo modelado y un filo de metal
      const i = Math.max(0, EF_ICONO.includes(k) ? EF_ICONO.indexOf(k) : 22), K = (im.naturalWidth || im.width) / (gem ? 6 : 8), G = ctx.createRadialGradient(48, 38, 6, 48, 48, 62), h = gold ? '#e0a010' : col.startsWith('#') ? col : '#94a3b8'; G.addColorStop(0, shadeColor(h, -0.25)); G.addColorStop(0.6, shadeColor(h, -0.62)); G.addColorStop(1, shadeColor(h, -0.85)); ctx.fillStyle = 'rgba(0,0,0,.55)'; rrect(4, 6, 88, 88, 20); ctx.fill(); ctx.fillStyle = G; rrect(4, 3, 88, 88, 20); ctx.fill();
      ctx.drawImage(cdSoft('0,0,6'), 14, 26, 70, 66); ctx.imageSmoothingQuality = 'high'; if (gem) ctx.drawImage(im, 0, 0, K, K, 10, 8, 76, 76); else ctx.drawImage(im, (i % 8) * K, Math.floor(i / 8) * K, K, K, 10, 8, 76, 76); const F = ctx.createLinearGradient(0, 3, 0, 91); F.addColorStop(0, gold ? '#fff3b8' : shadeColor(h, 0.55)); F.addColorStop(0.5, gold ? '#e0a010' : h); F.addColorStop(1, shadeColor(h, -0.6)); ctx.strokeStyle = F; ctx.lineWidth = gold ? 6 : 4; rrect(6, 5, 84, 84, 18); ctx.stroke(); return;
    }
    ctx.fillStyle = '#0b0e12'; ctx.strokeStyle = gold ? '#facc15' : col; ctx.lineWidth = gold ? 7 : 4;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(5, 5, 86, 86, 18); else ctx.rect(5, 5, 86, 86); ctx.fill(); ctx.stroke();
    const g = ctx.createRadialGradient(36, 30, 4, 48, 48, 50); g.addColorStop(0, shadeColor(col.startsWith('#') ? col : '#ffffff', -0.55)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(8, 8, 80, 80);
    ctx.translate(48, 48); ctx.fillStyle = col; ctx.strokeStyle = col;
    drawIconShape(k, 30);
  });
  iconCache.set(key, c);
  return c;
}
const iconUrlCache = new Map();
function iconUrl(k, col, gold) { const key = k + col + (gold ? 'g' : ''); if (!iconUrlCache.has(key)) iconUrlCache.set(key, iconCanvas(k, col, gold).toDataURL()); return iconUrlCache.get(key); }
function paintCardIcon(el, k, col, gold) { const cvs = el.querySelector('canvas.upicon'); if (!cvs) return; cvs.width = cvs.height = 96; cvs.getContext('2d').drawImage(iconCanvas(k, col, gold), 0, 0); }
// fila de iconos de lo que llevas, abajo en el centro
function drawUpgradeRow() {
  const list = Object.entries(P.upgrades);
  if (!list.length) return;
  if (VW < 760) return;   // en una ventana estrecha no cabe entre los paneles: está en la pausa
  const sz = 26, gap = 4, maxW = Math.max(sz, VW - 560), perRow = Math.max(1, Math.floor((maxW + gap) / (sz + gap)));
  const rows = Math.ceil(list.length / perRow);
  list.forEach(([name, u], i) => {
    const row = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, list.length - row * perRow);
    const x = VW / 2 - (inRow * (sz + gap) - gap) / 2 + col * (sz + gap), y = VH - 14 - (rows - row) * (sz + gap);
    ctx.drawImage(iconCanvas(u.icon || 'star', u.ic || '#facc15', u.gold), x, y, sz, sz);
    if (u.n > 1) { ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'right'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(u.n, x + sz, y + sz); ctx.fillStyle = '#fff'; ctx.fillText(u.n, x + sz, y + sz); }
  });
}
function mejorasPropias() {   // pausa sin mejoras: las suyas, apagadas, para saber qué puede salir
  const L = (P.perks || PERKS[P.c.id] || []).slice(0, 8); return L.length ? `<em class="vacio pr">Las propias de ${P.c.name} que pueden salirte:</em>` + L.map(u => { const k = u.icon || iconFor(u.name, u.desc), c = u.color || u.ic || '#facc15'; return `<span class="mej falta" style="--mc:${c}">${iconHtml(k, c, false)}<b>${u.name}</b></span>`; }).join('') : '';
}
function upgradesHtml(fin) {
  const names = Object.keys(P.upgrades);
  if (!names.length) return `<em class="vacio">${fin ? 'Esta vez no has elegido ninguna mejora.' : 'Todavía no llevas ninguna. Al subir de nivel eliges una mejora y se queda aquí.'}</em>${fin ? '' : mejorasPropias()}`;
  return names.map(n => {
    const u = P.upgrades[n];
    return `<span class="mej"${u.color ? ` style="--mc:${u.color}"` : ''}>${iconHtml(u.icon || 'star', u.color || u.ic || '#facc15', u.gold)}<b>${n}</b>${u.n > 1 ? `<u>×${u.n}</u>` : ''}</span>`;
  }).join('');
}
function pauseGame() {
  if (state !== 'playing' || (game && game.lobby)) return;
  if (game.mode === 'hielo') { dhPause(); return; }   // el Reino Helado tiene su propia pausa
  state = 'paused';
  mouse.down = false; keys.clear();
  $('pauseGrandes').innerHTML = [['Tiempo', 'hourglass', '#38bdf8', fmtTime(game.t)], ['Oleada', 'flame', '#f97316', game.wave], ['Eliminados', 'sword', '#f43f5e', stats.kills], ['Daño total', 'burst', '#facc15', miles(stats.damage)]].map(g => `<div style="--c:${g[2]}">${iconHtml(g[1], g[2], false)}<b>${g[3]}</b><em>${g[0]}</em></div>`).join(''); iconPinta($('pauseGrandes'));
  fichaHtml('pause'); $('pauseList').innerHTML = upgradesHtml(); iconPinta($('pauseList'));
  showOverlay('pause'); listaMas($('pauseList'));
}
function fichaHtml(id) {   // ficha del personaje en la pausa y al final: retrato, nombre, arma, nivel y sus tres acciones
  const c = P.c, el = $(id + 'Ficha'), n = Object.values(P.upgrades).reduce((s, u) => s + (u.n || 1), 0); el.style.setProperty('--pc', c.color);
  const S2 = c.id === 'paragon' ? 'Soplido helado' : P.evoSec && EVO[c.id] && EVO[c.id].sec ? EVO[c.id].sec[0] : '';
  el.innerHTML = `<canvas class="cara" width="300" height="300"></canvas><div class="fn">${c.name}</div><div class="fa">${c.weapon}</div><div class="fl"><span>Nivel <b>${P.level}</b></span><span><b>${n}</b> mejora${n === 1 ? '' : 's'}</span></div><div class="fh"><div><canvas width="132" height="132"></canvas><em>${c.ability.name}</em></div>${S2 ? `<div><canvas width="132" height="132"></canvas><em>${S2}</em></div>` : ''}<div><canvas width="132" height="132"></canvas><em>${c.ult.name}</em></div></div>`;
  const [a, ...L] = el.querySelectorAll('canvas'); a.getContext('2d').drawImage(hudCara(c, 300, 1), 0, 0); L.forEach((q, i) => q.getContext('2d').drawImage(Fulgor.icono(P, L.length === 3 ? i : i * 2), 0, 0));
}
function cuentaHasta(el, v, fmt, ms = 900) {   // las cifras del final suben hasta su valor
  const t0 = performance.now(), paso = now => { const u = Math.min(1, (now - t0) / ms); el.textContent = fmt(v * (1 - Math.pow(1 - u, 3))); if (u < 1 && el.isConnected) requestAnimationFrame(paso); }; paso(t0);
}
function resumeGame() { if (state !== 'paused') return; state = 'playing'; showOverlay(null); teclasVuelven(); }
function showGameOver(quit) {
  state = 'gameover';
  $('overTitle').textContent = quit ? 'Has salido de la partida' : 'Has caído'; const G = !quit && P.golpe, gk = G && (G.k.startsWith('jefe:') || ETYPES[G.k]) ? G.k : null;
  $('overPor').style.display = gk ? '' : 'none'; if (gk) { $('overPor').innerHTML = `<canvas></canvas><span>Te ha derribado ${gk.startsWith('jefe:') ? '' : /^(Babos|Araña)/.test(bestiaryName(gk)) ? 'una ' : 'un '}<b>${bestiaryName(gk)}</b></span>`; $('overPor').classList.toggle('jefe', gk.startsWith('jefe:')); bestiaryIcon(gk, $('overPor').querySelector('canvas'), false); }
  let earned = 0;
  if (!game.rewarded) { game.rewarded = true; earned = game.mode === 'lab' ? 0 : runCoins() - (stats.spent || 0); setCoins(getCoins() + earned); game.earned = earned; if (game.mode !== 'lab') achRunEnd(); } else earned = game.earned || 0;
  const bestKey = 'asedio_best_' + P.c.id, bestChar = parseFloat(store(bestKey) || '0');
  if (game.t > bestChar) store(bestKey, String(game.t));
  if (net.role === 'host' && players.length > 1) { netSend({ k: 'over', t: game.t, w: game.wave, kl: stats.kills, b: stats.bosses, df: game.dfMin }); for (const g of net.peers) g.char = null; players = players.filter(q => q === me); }
  const best = parseFloat(store('asedio_mejor') || '0');
  const record = game.t > best;
  if (record) { store('asedio_mejor', String(game.t)); CD.fiestaP = true; }   // en la base te esperan fuegos artificiales
  if (record) $('overTitle').textContent = '¡Nuevo récord!';
  $('recordText').textContent = record ? (best > 0 ? `Tu marca anterior: ${fmtTime(best)}` : 'Tu primera marca en el tablero') : best > 0 ? `Récord: ${fmtTime(best)}` : '';
  const rows = [
    ['Personaje', P.c.name], ['Modo', (MODES[game.mode] || MODES.normal).name], ['Tiempo', fmtTime(game.t)],
    ['Oleada', game.wave], ['Nivel', P.level],
    ['Enemigos eliminados', stats.kills], ['Jefes derrotados', stats.bosses],
    ['Daño total', miles(stats.damage)], ['Golpe más fuerte', miles(stats.maxHit)],
    ['Críticos', stats.crits], ['Rayos caídos', stats.bolts],
    ['Habilidad usada', stats.abilities + ' veces'], ['Ultis lanzadas', P.ults],
    ['Objetos recogidos', stats.items], ['Mapa', BIOMES[curBiome].name],
    ['Mejor tiempo con ' + P.c.name, fmtTime(Math.max(bestChar, game.t))], ['Monedas totales', miles(getCoins())],
  ];
  if (P.c.kind === 'strum') rows.push(['«¡Perfecto!»', stats.perfects], ['Mejor combo', P.bestCombo]);
  const grandes = [['Tiempo', 'hourglass', '#38bdf8', game.t, fmtTime], ['Oleada', 'flame', '#f97316', game.wave, v => String(Math.round(v))], ['Eliminados', 'sword', '#f43f5e', stats.kills, v => String(Math.round(v))], ['Daño total', 'burst', '#facc15', stats.damage, v => miles(v)]], fuera = new Set(['Personaje', 'Tiempo', 'Oleada', 'Enemigos eliminados', 'Daño total', 'Nivel']);
  fichaHtml('over'); $('over').classList.toggle('record', record);
  $('overGrandes').innerHTML = grandes.map(g => `<div style="--c:${g[2]};--n:${Math.max(6, g[4](g[3]).length)}">${iconHtml(g[1], g[2], false)}<b></b><em>${g[0]}</em></div>`).join(''); [...$('overGrandes').querySelectorAll('b')].forEach((el, i) => cuentaHasta(el, grandes[i][3], grandes[i][4], 700 + i * 200));
  $('overStats').innerHTML = rows.filter(r => !fuera.has(r[0]) && r[1] !== 0 && r[1] !== '0 veces').map(r => `<div>${r[0]} <b>${r[1]}</b></div>`).join('');
  $('overEarn').innerHTML = `${iconHtml('moneda', '#facc15', true)}<b></b> monedas${game.mode === 'lab' ? '' : `<small>Dificultad ${dfTexto()}${game.dfVar ? ' · la más baja que has usado' : ''}</small>`}`; cuentaHasta($('overEarn').querySelector('b'), earned, v => (v < 0 ? '−' : '+') + Math.abs(Math.round(v)), 1300);
  $('overList').innerHTML = upgradesHtml(true); iconPinta($('overList')); caFinal(quit);   // 167-cartas.js
  finDesde = performance.now(); finEscena(quit, gk, record); showOverlay('over');
}
function opSegmentos() {   // cada desplegable de Opciones pasa a ser una fila de botones; el <select> sigue debajo y guarda el valor
  for (const s of document.querySelectorAll('.opts select')) { let d = s.nextElementSibling; if (!d) { d = document.createElement('div'); d.className = 'seg'; for (const o of s.options) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = o.value; b.textContent = o.textContent; b.addEventListener('click', ev => { ev.preventDefault(); s.value = b.dataset.v; s.dispatchEvent(new Event('input')); opSegmentos(); if (!['optVol', 'optSnd'].includes(s.id)) sfx(OPT.snd === 'clasico' ? 'pickup' : 'uielige'); }); d.appendChild(b); } s.after(d); } for (const b of d.children) b.classList.toggle('on', b.dataset.v === s.value); }
  for (const v of [$('optVol'), $('optAmb')]) v.style.setProperty('--v', v.value + '%');
}
function openOptions() {
  $('optVol').value = OPT.vol; $('optAmb').value = OPT.amb === undefined ? 60 : OPT.amb; $('optSnd').value = OPT.snd || 'nuevo'; $('optRep').value = String(OPT.rep || 1); $('optShake').value = String(OPT.shake); $('optVoices').value = OPT.voices === 0 || OPT.voices === false ? '0' : '1'; $('optNums').value = OPT.nums; $('optDiff').value = OPT.diff; $('optDark').value = String(OPT.dark); $('optFx').value = OPT.fx || 'alto';
  $('btnTuto').hidden = !(game && game.lobby && state !== 'netguest');   // en mitad de una partida no se puede repetir
  opSegmentos(); openPanel('options');
}
$('btnOptions').addEventListener('click', openOptions);
for (const [id, key, num] of [['optVol', 'vol', true], ['optAmb', 'amb', true], ['optSnd', 'snd', false], ['optRep', 'rep', true], ['optVoices', 'voices', true], ['optShake', 'shake', true], ['optNums', 'nums', false], ['optDiff', 'diff', false], ['optDark', 'dark', true], ['optFx', 'fx', false]]) {
  $(id).addEventListener('input', () => { OPT[key] = num ? parseFloat($(id).value) : $(id).value; saveOpt(); opSegmentos(); if (key === 'vol' || key === 'snd') sfx(OPT.snd === 'clasico' ? 'pickup' : 'uielige'); });
}
$('btnTuto').addEventListener('click', () => { if (game && game.lobby && state !== 'netguest') { tutoStart(); closePanel(); } });
$('btnExport').addEventListener('click', () => {
  const data = { juego: 'asedio', fecha: new Date().toISOString(), datos: {} };
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('asedio_')) data.datos[k] = localStorage.getItem(k); } } catch (e) { }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = 'asedio-partida.json'; document.body.appendChild(a); a.click(); a.remove();
  $('saveMsg').textContent = 'Partida exportada: guarda bien el archivo «asedio-partida.json».';
});
$('btnImport').addEventListener('click', () => $('fileImport').click());
$('fileImport').addEventListener('change', ev => {
  const f = ev.target.files[0]; if (!f) return; const rd = new FileReader();
  rd.onload = () => { try { const d = JSON.parse(rd.result); if (!d || d.juego !== 'asedio' || !d.datos) throw 0; if (!confirm('Esto sustituye tu partida actual (monedas, personajes y logros) por la del archivo. ¿Seguir?')) return;
      for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('asedio_')) localStorage.removeItem(k); }
      for (const k in d.datos) if (k.startsWith('asedio_')) localStorage.setItem(k, String(d.datos[k])); location.reload();
    } catch (e) { $('saveMsg').textContent = 'Ese archivo no es una partida de Asedio válida.'; } };
  rd.readAsText(f); ev.target.value = '';
});
$('btnOptBack').addEventListener('click', () => { if (lobbyPanel === 'options') closePanel(); else { state = 'paused'; showOverlay('pause'); } });
$('btnResume').addEventListener('click', resumeGame);
$('btnPauseOpt').addEventListener('click', () => { openOptions(); lobbyPanel = null; });   // desde la pausa: «Volver» regresa a la pausa
$('btnQuit').addEventListener('click', () => { if (game && P && !game.rewarded) showGameOver(true); else goMenu(); });
let finDesde = 0;   // cuándo salieron los resultados: medio segundo sin hacer caso, para que un clic o una tecla del combate no se los salte
const finListo = () => state !== 'gameover' || performance.now() - finDesde > 550;
$('btnAgain').addEventListener('click', () => { if (finListo()) newGame(lastCharIdx); });
$('btnMenu').addEventListener('click', () => { if (finListo()) goMenu(); });

// =============================================================== controles
let conTab = false; window.addEventListener('pointerdown', () => { conTab = false; }, true);   // ¿se está moviendo por el menú con el tabulador?
window.addEventListener('keydown', e => {
  fisicas.add(e.code);
  const pan = document.querySelector('.overlay.show'), foco = pan && document.activeElement, enBot = foco && foco !== pan && pan.contains(foco);
  if (e.code === 'Tab') conTab = !!pan;
  if (pan && conTab && enBot && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) return;   // con el foco puesto a tabulador, Intro y Espacio pulsan ese botón y nada más
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code) && !(pan && e.code !== 'Space')) e.preventDefault();   // en un menú, el tabulador y las flechas hacen lo suyo: moverse, desplazar la lista y mover los controles
  if (pan && e.code.startsWith('Arrow') && !enBot) { const l = [pan, ...pan.querySelectorAll('*')].find(q => q.scrollHeight > q.clientHeight + 8 && /auto|scroll/.test(getComputedStyle(q).overflowY)); if (l && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) { l.scrollBy({ top: e.code === 'ArrowDown' ? 90 : -90 }); e.preventDefault(); } }
  if (e.code === 'KeyM') { SFX.muted = !SFX.muted; store('asedio_mute', SFX.muted ? '1' : '0'); }
  const num = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Digit8: 7, Digit9: 8, Digit0: 9,
                Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad7: 6, Numpad8: 7, Numpad9: 8, Numpad0: 9 }[e.code];
  if (lobbyPanel) { lobbyPanelKey(e, num); return; }
  if (e.code === 'KeyF' && !e.repeat && (state === 'playing' || state === 'netguest') && me) { emoteWheel = { x: VW / 2, y: VH / 2 }; return; }
  if (state === 'netguest') { guestKey(e); return; }
  if (state === 'playing') {
    keys.add(e.code); tappedKeys.add(e.code);
    if (e.code === 'KeyR') startReload();
    if (e.code === 'Space' && !e.repeat) useAbility();
    if (e.code === 'KeyQ' && !e.repeat) { if (hasAltUlt(P)) P.qHeld = performance.now(); else useUlt(); }
    if (e.code === 'KeyG' && !e.repeat && P) tryFuse();
    if (e.code === 'KeyV' && !e.repeat && me && me.pendingUps > 0 && !game.lobby) game.wantLevel = true;   // gastar las mejoras guardadas
    if (e.code === 'KeyT' && !e.repeat && tuto && game.lobby) tutoSalta();
    if (e.code === 'KeyC' && !e.repeat) { if (P && P.c.id === 'espina' && state === 'playing') toolWheel = { x: VW / 2, y: VH / 2, t0: performance.now() }; else useSecond(); }
    if (e.code === 'KeyP' && !e.repeat) toggleAutoAim();
    if (e.code === 'KeyL' && !e.repeat && P.autoAim) autoFire(true);
    if (e.code === 'Escape') { if (game.inspect) { goMenu(); return; } if ($('forge').classList.contains('show')) closeForge(); else pauseGame(); }
    if (e.code === 'Tab' && game.inspect) { const i = MAP_KEYS.indexOf(curBiome), n = MAP_KEYS.length; travelTo(MAP_KEYS[(i + (e.shiftKey ? n - 1 : 1)) % n]); }
  } else if (state === 'forge') {
    if (e.code === 'Escape') closeForge();
  } else if (state === 'paused') {
    if (e.code === 'Escape') { if ($('options').classList.contains('show')) $('btnOptBack').click(); else resumeGame(); }   // de Opciones se vuelve a la pausa, no al combate
  } else if (state === 'levelup') {
    if (e.code === 'Escape' && players.length < 2 && net.role !== 'host') { me.choices = null; showOverlay(null); state = 'playing'; return; }   // guardar las mejoras para luego
    if (num !== undefined && num < 3 && !e.repeat && levelUpPick && performance.now() >= cardsReadyAt) levelUpPick(num);
  } else if (state === 'menu') {
    if (document.activeElement && document.activeElement.id === 'joinCode') return;
    konami.push(e.code); if (konami.length > 11) konami.shift();
    if (konami.join(',') === 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,KeyB,KeyA,Enter') {
      askDevPassword();
      return;
    }
    // con los números se elige personaje; para jugar (o comprarlo) hay que pulsar el botón o Enter
    if (num !== undefined && !e.repeat && num < CHARS.length) { showDetail(num); }
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat && $('btnPlay') && !$('btnPlay').disabled) $('btnPlay').click();
  } else if (state === 'gameover') {
    if (!finListo()) return;
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) newGame(lastCharIdx);
    if (e.code === 'Escape' && !e.repeat) goMenu();
  }
});
function hasAltUlt(Q) { return !!(Q && Q.evoUlt && EVO[Q.c.id] && EVO[Q.c.id].ult && EVO[Q.c.id].ult[3]); }
function ultSwitch() {   // mantener Q: cambia entre la ulti original y la segunda
  if (!hasAltUlt(P)) return;
  P.ultAlt = P.ultAlt === 1 ? 0 : 1; const nm = P.ultAlt === 1 ? EVO[P.c.id].ult[0] : P.c.ult.name;
  addText(P.x, P.y - 52, 'Ulti: ' + nm, '#e9d5ff', 17, true, 1.1); rings.push({ x: P.x, y: P.y, r: 0, max: 60, t: 0, life: 0.3, color: '#c084fc' }); sfx('reload');
}
window.addEventListener('keyup', e => {
  keys.delete(e.code); fisicas.delete(e.code);
  if (e.code === 'KeyQ' && state === 'playing' && P && P.qHeld) { const held = performance.now() - P.qHeld; P.qHeld = 0; if (held > 350) ultSwitch(); else useUlt(); }
  if (e.code === 'KeyF') { closeEmoteWheel(true); return; }
  if (e.code === 'KeyC' && toolWheel) { const tw = toolWheel, i = toolSel(); toolWheel = null; if (performance.now() - tw.t0 > 230 && i >= 0) pickSilkTool(i); else if (state === 'netguest') guestEv('sec'); else useSecond(); return; }
  if (state === 'netguest') { guestKeyUpQ(e); guestKeyUp(e); return; }
  if (e.code === 'Space') releaseAbility();
  if (e.code === 'KeyL' && P && P.autoAim) autoFire(false);
});
// autoapuntado: apunta solo al enemigo más cercano y se dispara manteniendo E
function toggleAutoAim() {
  autoAimOn = !autoAimOn; store('asedio_auto', autoAimOn ? '1' : '0');
  if (me) me.autoAim = autoAimOn;
  if (!autoAimOn) { mouse.down = false; mouse.x = mouse.rx; mouse.y = mouse.ry; }
  if (me) addText(me.x, me.y - 44, autoAimOn ? 'Autoapuntado activado · dispara con L' : 'Autoapuntado desactivado', autoAimOn ? '#f87171' : '#94a3b8', 16, true, 1.4);
  sfx('reload');
}
function autoFire(on) {
  if (on) {
    mouse.down = true; mouse.tap = 0.25;
    if (P && P.c.kind === 'strum') { mouse.strumTap = true; mouse.tapTime = game.t + Math.min(0.05, (performance.now() - game.stamp) / 1000); }
  } else mouse.down = false;
}
cv.addEventListener('mousemove', e => { mouse.rx = e.clientX / ZOOM; mouse.ry = e.clientY / ZOOM; if (!(P && P.autoAim)) { mouse.x = mouse.rx; mouse.y = mouse.ry; if (mouse.down && !(e.buttons & 1) && state !== 'netguest') mouse.down = false; } });   // si se perdió el «soltar» (menú contextual, cambio de ventana), el botón real manda
cv.addEventListener('mousedown', e => {
  if (performance.now() < ptSorda) return;   // el doble clic en la portada no dispara en la base
  mouse.rx = e.clientX / ZOOM; mouse.ry = e.clientY / ZOOM;
  if (!(P && P.autoAim)) { mouse.x = mouse.rx; mouse.y = mouse.ry; }
  if (emoteWheel) return;
  if (state === 'netguest') { guestMouse(e, true); return; }
  if (state !== 'playing') return;
  if (e.button === 0) {
    mouse.down = true; mouse.tap = 0.25;
    if (P.c.kind === 'strum') { mouse.strumTap = true; mouse.tapTime = game.t + Math.min(0.05, (performance.now() - game.stamp) / 1000); }
  } else if (e.button === 2) {
    if (!P.autoAim) P.angle = Math.atan2(mouse.y + cam.y - P.y, mouse.x + cam.x - P.x);
    useAbility();
  }
});
window.addEventListener('mouseup', e => { if (e.button === 0 || (!(e.buttons & 1) && !(P && P.autoAim))) mouse.down = false; if (state === 'netguest') { guestMouse(e, false); return; } if (e.button === 2) releaseAbility(); });
window.addEventListener('contextmenu', e => { if (e.target === cv || state === 'playing') e.preventDefault(); });   // sin menú del navegador mientras juegas (se comía el «soltar» del clic izquierdo)
window.addEventListener('blur', () => { sueltaTodo(); if (!netOn()) pauseGame(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; sueltaTodo(); if (!netOn()) pauseGame(); });

// =============================================================== utilidades de juego
let camAlza = 0;
function updateCam(dt) {
  const mg = curBiome === 'base' ? 250 : 0;   // en la base la cámara asoma por encima de la muralla: se ve el mar de nubes
  const mv = MOBILE && !mg && dhOn(), li = FT_LINDE[curBiome] && ftOn(curBiome) ? 64 : curBiome === 'agencia' ? 104 : 0, mx = mv ? 190 : mg || li, my = mv ? 80 : mg || li;   // en el móvil, el Reino Helado asoma por el borde: los botones no tapan al personaje en las esquinas
  const fc = P === me && dhOn() && DHX.win ? dhFoco() : 0;
  const tx = VW >= WORLD.w + mg * 2 ? (WORLD.w - VW) / 2 : clamp(P.x + (fc ? (DH_CASTLE.x - P.x) * fc : 0) - VW / 2, -mx, WORLD.w + mx - VW);
  const ty = VH >= WORLD.h + mg * 2 ? (WORLD.h - VH) / 2 : clamp(P.y + (fc ? (DH_CASTLE.y - P.y) * fc : 0) - VH / 2, -my, WORLD.h + my - VH);
  if (!dt) { cam.x = tx; cam.y = ty; return; }
  const cc = curBiome === 'base' ? cdCine(tx, ty) : null; if (cc) { const q = 1 - Math.exp(-dt * 7); cam.x += (cc[0] - cam.x) * q; cam.y += (cc[1] - cam.y) * q; return; }   // al elegir mapa, la cámara acompaña a la luz hasta el portal
  const k = 1 - Math.exp(-dt * 12);      // la cámara sigue al jugador con suavidad
  const lean = curBiome === 'barco' && game ? (game.tilt || 0) * 130 : 0;   // con el barco inclinado, la cámara cae hacia ese lado
  let alza = 0; const rh = game && !game.lobby && dhOn() && DHX.boss, B = game && !game.lobby && (game.boss || rh); if (B && !B.dead && Math.abs(B.x - P.x) < VW * 0.36) { const top = B.y - (B.r || 62) * 1.25 - ty, hueco = 132; if (top < hueco) alza = Math.min(VH * 0.21, hueco - top) * clamp((top + 260) / 130, 0, 1); }   // el jefe justo encima: la cámara sube un poco para que no lo tape el marcador
  camAlza += (alza - camAlza) * (1 - Math.exp(-dt * (alza > camAlza ? 2.6 : 0.7)));   // baja despacio: si el jefe va y viene por arriba, no cabecea
  const ay = clamp(ty - camAlza, Math.min(ty, -my), ty);
  cam.x += (tx + lean - cam.x) * k; cam.y += (ay - cam.y) * k;
}
function mouseWorld() { return { x: mouse.x + cam.x, y: mouse.y + cam.y }; }
function onScreen(e, pad) { pad = pad || 40; return e.x > cam.x - pad && e.x < cam.x + VW + pad && e.y > cam.y - pad && e.y < cam.y + VH + pad; }
// cura a todos los jugadores (y aliados) de alrededor: n fijo + frac de su vida máxima
function healAround(x, y, R, n, col, frac) {
  for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, x, y) < R * R) asP(Q, () => heal(n + (frac || 0) * Q.maxHp));
  for (const a of allies) if (a.hp > 0 && a.maxHp && d2(a.x, a.y, x, y) < R * R) a.hp = Math.min(a.maxHp, a.hp + n + (frac || 0) * a.maxHp);
  if (col) { if (players.length > 1 || allies.length) rings.push({ x, y, r: 0, max: R, t: 0, life: 0.45, color: col });   // el aro enseña hasta dónde cura a los demás: jugando solo parecía un golpe que atravesaba enemigos sin dañarlos
    for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, d = Math.random() * R * 0.8; particles.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: 0, vy: -50, t: 0, life: 0.8, color: '#4ade80', size: 4 }); } }
}
// ---------- Ingeniero: edificios
function engBuild(k, m) {
  const old = zones.filter(z => z.o === P && z.type === 'eng' && !z.mini && z.kind === ['sentry', 'disp', 'tele'][k]).sort((a, b) => a.t - b.t); if (old.length >= (k === 0 && P.twoSentries ? 2 : 1)) old[old.length - 1].life = old[old.length - 1].t;   // quita el más viejo
  const a = P.angle + (k === 1 ? 1.5 : 0), bx = clamp(P.x + Math.cos(a) * 60, 30, WORLD.w - 30), by = clamp(P.y + Math.sin(a) * 60, 30, WORLD.h - 30);
  if (k === 0) zones.push({ type: 'eng', kind: 'sentry', lvl: P.fastBuild === 3 ? 3 : P.fastBuild ? 2 : 1, x: bx, y: by, r: 18, t: 0, life: 45, cd: 0, ang: a, rk: 0 });
  else if (k === 1) zones.push({ type: 'eng', kind: 'disp', x: bx, y: by, r: 150 * (P.dispPow > 1 ? 1.2 : 1), t: 0, life: 45, tick: 0 });
  else { let tx = m.x, ty = m.y; const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1; if (d > 650) { tx = P.x + dx / d * 650; ty = P.y + dy / d * 650; } for (let q = 0; q < 30 && obstacleAt(tx, ty); q++) { tx -= dx / d * 20; ty -= dy / d * 20; }
    zones.push({ type: 'eng', kind: 'tele', x: P.x, y: P.y, x2: clamp(tx, 30, WORLD.w - 30), y2: clamp(ty, 30, WORLD.h - 30), r: 26, t: 0, life: 45 }); }
  addText(P.x, P.y - 44, ['Torreta', 'Dispensador', 'Teletransportador'][k], '#fde68a', 15, true, 0.8); burst(bx, by, '#f59e0b', 10, 150, 3); sfx('reload');
}
function supportTick(dt) {   // edificios del ingeniero, canción de Lúcio, Brigitte, la bola y el capitán
  const id = P.c.id;
  if (id === 'ingeniero' || id === 'mecamaru' || id === 'claude') for (const z of zones) {
    if (z.o !== P || z.type !== 'eng') continue;
    if (z.kind === 'sentry') {
      if (!z.mini && z.lvl < 3 && z.t > (z.lvl === 1 ? 8 : 18)) { z.lvl++; rings.push({ x: z.x, y: z.y, r: 0, max: 40, t: 0, life: 0.3, color: '#fde68a' }); }
      z.cd -= dt; z.rk -= dt; const e = nearestEnemy(z.x, z.y, z.mini ? 380 : 500);
      if (e) { z.ang = Math.atan2(e.y - z.y, e.x - z.x); const pw = P.sentryPow || 1;
        if (z.cd <= 0) { z.cd = (z.mini ? 0.3 : z.lvl === 1 ? 0.32 : 0.16) / pw; bulletOut(z.x + Math.cos(z.ang) * 20, z.y + Math.sin(z.ang) * 20, z.ang + rand(-0.04, 0.04), 850, (z.mini ? 6 : 10) * pw * P.wDmg, { life: 0.7, r: 3.5, color: '#fde68a', knock: 3, style: 'tracer' }); }
        if (z.lvl >= 3 && !z.mini && z.rk <= 0) { z.rk = 2; for (const s2 of [-1, 1]) bulletOut(z.x, z.y, z.ang + s2 * 0.2, 520, 40 * pw * P.wDmg, { life: 1.6, r: 7, color: '#ef4444', knock: 10, style: 'missile', homing: 4, boom: { r: 80, k: 1 } }); } }
    } else if (z.kind === 'disp') {
      z.tick -= dt; if (z.tick <= 0) { z.tick = 0.5; for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, z.x, z.y) < z.r * z.r) { Q.hp = Math.min(Q.maxHp, Q.hp + (5 + Q.maxHp * 0.02) * (P.dispPow || 1)); if (Q.c.mag && !Q.reloading) Q.ammo = Math.max(Q.ammo || 0, asP(Q, () => magSize())); } }
    } else if (z.kind === 'tele') {
      for (const Q of players) if (!Q.dead && !(Q.teleCd > game.t) && d2(Q.x, Q.y, z.x, z.y) < 28 * 28) { Q.teleCd = game.t + 2; Q.x = z.x2; Q.y = z.y2 + 1; rings.push({ x: z.x2, y: z.y2, r: 0, max: 60, t: 0, life: 0.4, color: '#f59e0b' }); rings.push({ x: z.x, y: z.y, r: 60, max: 0, t: 0, life: 0.4, color: '#f59e0b' }); asP(Q, () => sfx('dash')); }
    }
  }
  if (id === 'ritmo') {
    if (P.amp > 0) P.amp -= dt;
    const R = 280 * (P.songR || 1) * (P.amp > 0 ? 1.3 : 1), k = P.amp > 0 ? 2 : 1;
    for (const Q of players) { if (Q.dead || d2(Q.x, Q.y, P.x, P.y) > R * R) continue;
      if (P.song === 1 || P.remix) Q.bSpd = Math.max(Q.bSpd || 0, 0.25); if ((P.song !== 1 || P.remix) && Q.hp < Q.maxHp) { Q.hp = Math.min(Q.maxHp, Q.hp + (14 + P.level * 0.8 + Q.maxHp * 0.025) * (P.songHeal || 1) * k * dt); if (Math.random() < dt * 6) particles.push({ x: Q.x + rand(-12, 12), y: Q.y + rand(-8, 8), vx: 0, vy: -50, t: 0, life: 0.6, color: '#4ade80', size: 4, plus: true }); } }
    if (P.song !== 1 || P.remix) for (const A of allies) { if (!(A.hp > 0) || !A.maxHp || A.hp >= A.maxHp || d2(A.x, A.y, P.x, P.y) > R * R) continue; A.hp = Math.min(A.maxHp, A.hp + (14 + P.level * 0.8 + A.maxHp * 0.025) * (P.songHeal || 1) * k * dt); if (Math.random() < dt * 6) particles.push({ x: A.x + rand(-10, 10), y: A.y + rand(-8, 8), vx: 0, vy: -50, t: 0, life: 0.6, color: '#4ade80', size: 3 }); }   // también cura a los aliados (clones, súbditos, muñecos de la zona de pruebas…)
  }
  if (id === 'escudera' && P.rally > 0) { P.rally -= dt; P.rallyT = (P.rallyT || 0) - dt; if (P.rallyT <= 0) { P.rallyT = 0.5; healAround(P.x, P.y, 400, 5 + P.maxHp * 0.01, null); } }
  if (id === 'bola' && P.hball > 0) {
    P.hball -= dt; if (!P.rollShoot) P.fireCd = Math.max(P.fireCd, 0.1);
    if (P.rollMines) { P.mineT = (P.mineT || 0) - dt; if (P.mineT <= 0) { P.mineT = 1; zones.push({ type: 'mine', x: P.x, y: P.y, tx: P.x, ty: P.y, r: 16, t: 0, life: 20, armed: false }); } }
    for (const e of enemies) { if (e.dead || (e.rollCd || 0) > game.t || d2(e.x, e.y, P.x, P.y) > (P.r + e.r + 8) ** 2) continue; e.rollCd = game.t + 0.45; damageEnemy(e, (30 + P.level * 2) * (P.rollPow || 1) * P.wDmg); stun(e, 0.4);
      if (e.type !== 'jefe') { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; for (let q = 0; q < 6; q++) { const nx = e.x + dx / d * 20, ny = e.y + dy / d * 20; if (obstacleAt(nx, ny)) break; e.x = nx; e.y = ny; } } }
    if (P.hball <= 0) { P.hball = 0; H.nova(160, 50, '#94a3b8', 0.8); game.shake = Math.max(game.shake, 10); }
  }
  if (id === 'bola') for (const z of zones) if (z.o === P && z.type === 'mine') {
    if (!z.armed) { const f = Math.min(1, z.t / 0.5); z.x = z.x + (z.tx - z.x) * Math.min(1, dt * 8); z.y = z.y + (z.ty - z.y) * Math.min(1, dt * 8); if (f >= 1) z.armed = true; continue; }
    if (enemies.some(e => !e.dead && d2(e.x, e.y, z.x, z.y) < (e.r + 30) ** 2)) { explosionAt(z.x, z.y, 90 * P.wDmg, 95, '#f59e0b', true); wbMineBoom(z); z.life = z.t; }
  }
  if (id === 'estrella' && P.capUlt > 0) P.capUlt -= dt;
}
// el escudo del capitán bloquea los disparos que le llegan de frente y los devuelve
function capBlock(Q, b) {
  if (!(Q.c.id === 'estrella' || Q.brigShield) || (Q.c.id === 'estrella' && bullets.some(x => x.boomer && x.o === Q))) return false;
  const off = Math.abs(angDiff(Math.atan2(b.y - Q.y, b.x - Q.x), Q.angle)); if (!Q.allBlock && off > (Q.wideBlock ? 1.4 : 0.95)) return false;
  asP(Q, () => { bulletOut(b.x, b.y, Math.atan2(-b.vy, -b.vx), 650, b.dmg * 1.5 * P.wDmg, { life: 1, r: 5, color: '#93c5fd', knock: 6, style: 'tracer' }); if (Q.c.id === 'estrella') cqBlock(Q, b); else burst(b.x, b.y, '#93c5fd', 5, 120, 2); });
  return true;
}
// ---------- rayo sanador (Ángel y Médico)
function beamTarget(Q) {   // el compañero del rayo (o uno mismo si no hay)
  const R = 460; let T = Q.beamIdx >= 0 ? players.find(o => o.idx === Q.beamIdx) : null;
  if (T && (T.dead || T === Q || d2(T.x, T.y, Q.x, Q.y) > (R + 80) ** 2)) T = null;
  if (!T) { const cand = players.filter(o => o !== Q && !o.dead && d2(o.x, o.y, Q.x, Q.y) < R * R); if (Q.c.id === 'medico') cand.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp); else cand.sort((a, b) => d2(a.x, a.y, Q.x, Q.y) - d2(b.x, b.y, Q.x, Q.y)); T = cand[0] || null; }
  return T || Q;
}
function healBeamTick(dt) {
  if (game.lobby && !game.arena) { P.beamIdx = -1; return; }
  P.beamAlly = null; if (beamTarget(P) === P) { const da = allies.filter(a => a.dummyAlly && d2(a.x, a.y, P.x, P.y) < 460 * 460).sort((a, b) => a.hp - b.hp)[0]; if (da) { da.hp = Math.min(da.maxHp, da.hp + 34 * dt); P.beamAlly = [da.x, da.y]; P.beamIdx = -1; P.beamTs = []; return; } }
  const T = beamTarget(P), self = T === P, ang = P.c.id === 'angel', boost = P.valk > 0 ? 2 : P.uber > 0 ? 3 : 1;
  P.beamIdx = self ? -1 : T.idx;
  const targets = ang && (P.valk > 0 || P.angelAll) ? players.filter(o => !o.dead && d2(o.x, o.y, P.x, P.y) < 650 * 650) : [T];
  P.beamTs = targets.map(o => o === P ? -1 : o.idx);
  let healed = 0; P.beamDmgMode = false;
  for (const Q of targets) {
    const full = Q.hp >= Q.maxHp - 0.5, rate = (ang ? 28 : 38) * (P.beamPow || 1) * boost * (Q === P ? 0.5 : 1) * (1 + P.level * 0.04);
    if (P.angelAll && Q === P && targets.length === 1) Q.bDmg = Math.max(Q.bDmg || 0, 0.25);
    if (full && (ang || P.kritz)) { Q.bDmg = Math.max(Q.bDmg || 0, 0.25); if (Q === T) P.beamDmgMode = true; continue; }
    const b = Q.hp; Q.hp = Math.min(Q.maxHp, Q.hp + rate * dt); healed += Q.hp - b;
    Q.healAcc = (Q.healAcc || 0) + (Q.hp - b); if (Q.healAcc >= 12) { addText(Q.x, Q.y - 30, '+' + Math.round(Q.healAcc), '#4ade80', 13); Q.healAcc = 0; }
  }
  if (P.c.id === 'angel' && P.valk > 0) { P.valk -= dt; if (P.valk <= 0) P.valk = 0; }
  if (P.c.id === 'medico') { if (P.uber > 0) { const u0 = P.uber; P.uber -= dt; if (u0 > 0 && P.uber <= 0) sfx('ulmedfin'); else if ((u0 > 2 && P.uber <= 2) || (u0 > 1 && P.uber <= 1)) sfx('ulmedtic'); else if (Math.floor(u0) !== Math.floor(P.uber)) sfx('ulmedpulso'); if (P.kritzUber) { P.bDmg = Math.max(P.bDmg || 0, 0.3); if (!self && T) T.bDmg = Math.max(T.bDmg || 0, 0.3); } if (!self && T) T.shield = Math.max(T.shield || 0, Math.min(P.uber, 0.3)); if (P.uber < 0) P.uber = 0; } }
  if (healed > 0 && !self && !ultLocked(P)) P.ult = Math.min(1, P.ult + healed / (P.c.id === 'medico' ? 700 / (P.uberFast || 1) : 1100) * P.ultMult);
}

// =============================================================== fusiones (dos jugadores se unen en un solo cuerpo)
// Los dos pulsan G estando juntos. Fusionados, los dos mueven y atacan desde el mismo cuerpo; si los dos pulsan C a la vez, ataque conjunto (una vez por fusión).
const FUSIONS = [
  { a: 'guerrero', b: 'vegeta', kind: 'gogeta', name: 'Gogeta', joint: 'Rompedor de polvo estelar', col: '#a78bfa' },
  { a: 'perrito', b: 'aventurero', kind: 'jakefinn', name: 'Jake con Finn dentro', joint: 'Locura total', col: '#facc15' },
  { a: 'claude', b: 'chatgpt', kind: 'claudegpt', name: 'ClaudeGPT', joint: 'Respuesta definitiva', col: '#d97757' },
];
const FUS_INFO = { gogeta: FUSIONS[0], vegito: { kind: 'vegito', name: 'Vegito', joint: 'Final Kamehameha', col: '#38bdf8' }, jakefinn: FUSIONS[1], claudegpt: FUSIONS[2] };
const FUS_TIME = 30, FUS_CD = 40;
function fusionFor(A, B) { for (const F of FUSIONS) if ((A.c.id === F.a && B.c.id === F.b) || (A.c.id === F.b && B.c.id === F.a)) return F; return null; }
function fusionPartner(Q) { for (const o of players) if (o !== Q && !o.dead && !o.fusKind && fusionFor(Q, o) && d2(o.x, o.y, Q.x, Q.y) < 190 * 190) return o; return null; }
function tryFuse() {
  if (P.dead || P.fusKind || game.lobby) return;
  if (P.fusCd > 0) { addText(P.x, P.y - 44, `Fusión en ${Math.ceil(P.fusCd)} s`, '#94a3b8', 13, true, 0.7); return; }
  const Q = fusionPartner(P); if (!Q) { addText(P.x, P.y - 44, 'Acércate a tu compañero de fusión', '#94a3b8', 13, true, 0.8); return; }
  P.fuseAsk = game.t; addText(P.x, P.y - 48, '¡Fu… sión!', '#fde68a', 16, true, 0.9);
  if (Q.fuseAsk && game.t - Q.fuseAsk < 1.6 && !(Q.fusCd > 0)) startFusion(P, Q);
}
function startFusion(A, B) {
  const F = fusionFor(A, B); let kind = F.kind;
  if (kind === 'gogeta' && (A.hp < A.maxHp * 0.5 || B.hp < B.maxHp * 0.5)) kind = 'vegito';   // heridos: no hay tiempo de danza, pendientes Potara
  const lead = A.idx < B.idx ? A : B, fol = lead === A ? B : A;
  for (const Q of [lead, fol]) { Q.fusKind = kind; Q.fusT = FUS_TIME; Q.fusUsed = false; Q.fusC = -9; Q.fuseAsk = 0; Q.fusLead = Q === lead; Q.fusWith = (Q === lead ? fol : lead).idx; Q.hp = Math.min(Q.maxHp, Q.hp + Q.maxHp * 0.3); }
  fol.x = lead.x; fol.y = lead.y; lead.fx = lead.x; lead.fy = lead.y;
  banner('¡FUSIÓN! ' + FUS_INFO[kind].name, 'Pulsad C los dos a la vez: ' + FUS_INFO[kind].joint); game.flash = 0.5; game.shake = 16;
  for (let k = 0; k < 1; k++) rings.push({ x: lead.x, y: lead.y, r: 0, max: 220 - k * 50, t: 0, life: 0.5 + k * 0.1, color: k % 2 ? '#fff' : FUS_INFO[kind].col });
  for (const e of enemies) if (!e.dead && d2(e.x, e.y, lead.x, lead.y) < 220 * 220) stun(e, 1.2);
  sfx('jackpot');
}
function endFusion(lead) {
  const fol = players.find(q => q.idx === lead.fusWith);
  for (const Q of [lead, fol]) if (Q) { Q.fusKind = null; Q.fusT = 0; Q.fusCd = FUS_CD; Q.fusFrenzy = 0; }
  if (fol) { fol.x = clamp(lead.x + 34, 20, WORLD.w - 20); fol.y = lead.y; }
  burst(lead.x, lead.y, '#fde68a', 22, 240, 5); addText(lead.x, lead.y - 50, 'La fusión se ha acabado', '#e5e7eb', 14, true, 1.2);
}
function fusionTick(dt) {
  for (const Q of players) { if (Q.fusCd > 0) Q.fusCd -= dt; }
  for (const A of players) {
    if (!A.fusKind || !A.fusLead) continue;
    const B = players.find(q => q.idx === A.fusWith);
    if (!B || A.dead || B.dead || !B.fusKind) { endFusion(A); continue; }
    const nx = A.x + (B.x - A.fx), ny = A.y + (B.y - A.fy);   // el compañero también mueve el cuerpo
    if (!obstacleAt(nx, ny)) { A.x = clamp(nx, A.r, WORLD.w - A.r); A.y = clamp(ny, A.r, WORLD.h - A.r); }
    B.x = A.x; B.y = A.y; A.fx = A.x; A.fy = A.y;
    A.fusT -= dt; B.fusT = A.fusT;
    if (A.fusFrenzy > 0) { A.fusFrenzy -= dt; B.fusFrenzy = A.fusFrenzy; A.frzT = (A.frzT || 0) - dt; if (A.frzT <= 0) { A.frzT = 0.22; asP(A, () => { const a = Math.random() * TAU, R = 190; for (const e of enemies) if (!e.dead && d2(e.x, e.y, P.x, P.y) < (R + e.r) ** 2) damageEnemy(e, 60 * P.wDmg); slashes.push({ x: P.x, y: P.y, ang: a, arc: 1.4, range: R, t: 0, life: 0.2, style: 'punch', big: true, follow: true }); game.shake = Math.max(game.shake, 4); }); } }
    if (A.fusT <= 0) endFusion(A);
  }
}
function fusionC() {   // los dos pulsan C casi a la vez
  if (P.fusUsed) { addText(P.x, P.y - 44, 'Ya habéis usado el ataque conjunto', '#94a3b8', 13, true, 0.8); return; }
  P.fusC = game.t; const Q = players.find(q => q.idx === P.fusWith); if (!Q) return;
  if (game.t - Q.fusC < 0.6) { const lead = P.fusLead ? P : Q; P.fusUsed = Q.fusUsed = true; asP(lead, () => jointAttack(P.fusKind)); }
  else addText(P.x, P.y - 48, '¡Los dos a la vez!', '#fde68a', 14, true, 0.6);
}
function jointAttack(kind) {
  banner('¡' + FUS_INFO[kind].joint.toUpperCase() + '!', FUS_INFO[kind].name); game.flash = 0.5; game.shake = 24; sfx('ult', 'guerrero');
  if (kind === 'gogeta') {   // esfera arcoíris que lo borra todo
    const t = H.aim(520); zones.push({ type: 'stardust', x: P.x, y: P.y, sx: P.x, sy: P.y, tx: t.x, ty: t.y, r: 30, t: 0, life: 0.7 });
    later(0.7, () => { explosionAt(t.x, t.y, 1100 * P.wDmg, 420, '#a78bfa'); for (let k = 0; k < 6; k += 3) rings.push({ x: t.x, y: t.y, r: 0, max: 420 - k * 50, t: 0, life: 0.6 + k * 0.08, color: ['#f87171', '#fb923c', '#fde047', '#4ade80', '#60a5fa', '#c084fc'][k] }); game.shake = 30; game.flash = 0.6; });
  } else if (kind === 'vegito') {
    P.breath = { phase: 'charge', t: 0.7, total: 0.7, fireT: 3.2, ang: P.angle, tick: 0, len: 0, mult: 4.5, wide: 4.8, pal: 'blue', maxLen: 2400 };
  } else if (kind === 'jakefinn') {
    P.fusFrenzy = 8; H.say('¡¡AAAAAH!!', '#facc15');
  } else {   // ClaudeGPT
    const list = enemies.filter(e => !e.dead && onScreen(e, 0)); list.forEach((e, i) => later(Math.min(1.8, i * 0.04), () => { if (!e.dead) { lightningAt(e.x, e.y, 260 * P.wDmg); bulletOut(P.x, P.y, Math.atan2(e.y - P.y, e.x - P.x), 900, 120 * P.wDmg, { life: 1, r: 8, color: i % 2 ? '#10a37f' : '#d97757', style: 'spark', homing: 8, hitsLeft: 3 }); } }));
    for (const Q of players) if (!Q.dead) { Q.hp = Q.maxHp; Q.shield = Math.max(Q.shield || 0, 3); } H.nova(360, 200, '#d97757', 1.5);
  }
}
function drawFusion(Q, x, y, a) {
  const kind = Q.fusKind, r = 22, t = game.t, I = FUS_INFO[kind];
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 8; k++) { const aa = k * TAU / 8 + t * 2, fl = 1.7 + 0.35 * Math.sin(t * 12 + k * 2); ctx.fillStyle = I.col + '44'; ctx.beginPath(); ctx.moveTo(x + Math.cos(aa - 0.35) * r, y + Math.sin(aa - 0.35) * r); ctx.lineTo(x + Math.cos(aa) * r * fl, y + Math.sin(aa) * r * fl); ctx.lineTo(x + Math.cos(aa + 0.35) * r, y + Math.sin(aa + 0.35) * r); ctx.fill(); } ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x + 4, y + r * 0.7, r * 1.3, r * 0.6, 0, 0, TAU); ctx.fill();
  const fz = Q.fusFrenzy > 0, sh = kind === 'jakefinn' && fz ? Math.sin(t * 40) * 2 : 0;
  drawAvatar(FUS_C[kind], x + sh, y, a, { pl: Q, big: true, t, moving: Q.moving, recoil: Q.recoil, swing: Q.swing, hurtFlash: Q.hurtFlash, scale: kind === 'jakefinn' ? (fz ? 1.3 : 1.12) : 1.12 });
  ctx.textAlign = 'center'; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)'; const lab = `${I.name} · ${Math.ceil(Q.fusT)} s`; ctx.strokeText(lab, x, y - r - 30); ctx.fillStyle = I.col; ctx.fillText(lab, x, y - r - 30);
  if (!Q.fusUsed) { ctx.font = 'bold 11px Segoe UI, sans-serif'; const h2 = 'C los dos a la vez: ' + I.joint; ctx.strokeText(h2, x, y - r - 15); ctx.fillStyle = '#fde68a'; ctx.fillText(h2, x, y - r - 15); }
  ctx.textAlign = 'left';
}
function drawFusionHints(cx, cy) {   // aviso de que podéis fusionaros
  if (!me || me.dead || me.fusKind || game.lobby || me.fusCd > 0) return; const Q = fusionPartner(me); if (!Q) return; const F = fusionFor(me, Q);
  const x = (me.x + Q.x) / 2 - cx, y = Math.min(me.y, Q.y) - cy - 62, txt = `G los dos: fusión → ${F.name}`; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; const w = ctx.measureText(txt).width + 22;
  ctx.fillStyle = 'rgba(10,14,20,.88)'; rrect(x - w / 2, y - 16, w, 24, 12); ctx.fill(); ctx.strokeStyle = F.col; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fde68a'; ctx.fillText(txt, x, y + 1); ctx.textAlign = 'left';
  ctx.strokeStyle = F.col; efHilo(ctx, me.x - cx, me.y - cy, Q.x - cx, Q.y - cy, 3);
}
function drawHealBeams(cx, cy) {
  drawFusionHints(cx, cy);
  for (const Q of players) {   // auras: canción de Lúcio y reagrupaos de Brigitte
    if (Q.dead) continue;
    if (Q.c.id === 'ritmo') { const R = 280 * (Q.songR || 1) * (Q.amp > 0 ? 1.3 : 1), col = Q.song === 1 ? '250,204,21' : '74,222,128', x = Q.x - cx, y = Q.y - cy;
      ctx.save(); ctx.strokeStyle = `rgb(${col})`; ctx.globalAlpha = 0.45; efAlcance(ctx, x, y, R); ctx.globalAlpha = 1;
      for (let k = 0; k < 3; k++) { const ph = (game.t * 0.9 + k / 3) % 1; efOnda(ctx, x, y, R * ph, ph, `rgb(${col})`, 0.4 * (1 - ph), true); }
      for (const T of players) if (!T.dead && T !== Q && d2(T.x, T.y, Q.x, Q.y) < R * R) { ctx.globalAlpha = 0.9; efNota(ctx, T.x - cx + Math.sin(game.t * 4) * 8, T.y - cy - T.r - 14 - ((game.t * 30) % 14), 7.5, `rgb(${col})`); ctx.globalAlpha = 1; }
      ctx.restore(); }
    // Enten: los peces del Pez dorado y los espejos del Espejo carmesí los dibuja 92-enten.js
    if (Q.think > 0 || Q.r100 > 0) {   // el aura de Vegeta la dibuja 88-vegeta.js y la de Broly 50-broly.js
      const x = Q.x - cx, y = Q.y - cy;
      efPoder(ctx, x, y, Q.r, Q.think > 0 ? 'coral' : 'rosa', Math.min(1, (Q.think || Q.r100) * 2) * 0.9, game.t); }
    if (Q.c.id === 'subaru' && Q.parryT > 0) { const x = Q.x - cx, y = Q.y - cy; efReloj(ctx, x, y, Q.r + 26, clamp(Q.parryT / (1 + (Q.parryLong || 0)), 0, 1), game.t); }
    if (Q.c.id === 'escudera' && Q.rally > 0) { const x = Q.x - cx, y = Q.y - cy, al = Math.min(1, Q.rally * 2); efAura(ctx, x, y, 400, '#fbbf24', 0.55 * al, game.t); efPoder(ctx, x, y, Q.r, 'oro', 0.85 * al, game.t); }
  }
  for (const Q of players) {
    if (!Q.dead && Q.beamAlly) { const sx = Q.x - cx, sy = Q.y - cy, tx = Q.beamAlly[0] - cx, ty = Q.beamAlly[1] - cy, col = Q.c.id === 'angel' ? '#fde047' : '#ef4444'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[12, 0.18], [6, 0.4], [2.5, 0.95]]) { ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + tx) / 2 + Math.sin(game.t * 5) * 14, (sy + ty) / 2, tx, ty); ctx.stroke(); } ctx.restore(); }
    if (Q.dead || (Q.c.id !== 'angel' && Q.c.id !== 'medico') || !Q.beamTs) continue;
    const ang = Q.c.id === 'angel', sx = Q.x - cx + Math.cos(Q.angle) * 18, sy = Q.y - cy + Math.sin(Q.angle) * 18, E = ang ? null : emisorDe(Q);
    for (const ti of Q.beamTs) {
      const T = ti < 0 ? Q : players.find(o => o.idx === ti); if (!T || T.dead) continue;
      const col = ang ? (Q.beamDmgMode && T === players.find(o => o.idx === Q.beamIdx) ? '#60a5fa' : '#fde047') : (Q.uber > 0 ? '#fde68a' : '#ef4444');
      const tx = T.x - cx, ty = T.y - cy;
      if (ang) { drawAgBeam(Q, T, sx, sy, tx, ty, col === '#60a5fa'); continue; }   // 65-angel.js
      drawMdBeam(Q, T, E ? E[0] - cx : sx, E ? E[1] - cy : sy, tx, ty, E ? E[2] : undefined);   // pistola de curación del Médico (66-medico.js)
    }
  }
}
function heal(n) {
  const before = P.hp;
  P.hp = Math.min(P.maxHp, P.hp + n);
  const got = P.hp - before;
  if (got >= 1) addText(P.x, P.y - 28, '+' + Math.round(got), '#4ade80', 14);
}
function addText(x, y, txt, color, size, bold, life) {
  if (texts.length > 170) texts.shift(); const letras = /[a-zñáéíóú]{3}/i.test(txt);
  const nudo = s => String(s).replace(/[¡!]/g, ''), yo = nudo(txt); if (letras) for (const o of texts) if (nudo(o.txt) === yo && o.t < 1 && Math.abs(o.x - x) < 60 && Math.abs(o.y - y) < 70) { o.life = Math.max(o.life, Math.min(1.6, o.t + 0.4)); return; }   // el mismo aviso otra vez: se queda el que hay
  for (const o of texts) if (o.t < 0.3 && o._l !== letras && Math.abs(o.x - x) < 70 && Math.abs(o.y - y) < 23) { if (letras) y = o.y - 25; else if (!/!$/.test(txt)) y = o.y + 24; }   // un aviso y una cifra nunca en la misma línea
  if (letras) for (const o of texts) if (o.t > 0.12 && Math.abs(o.x - x) < 110 && Math.abs(o.y - y) < (me && Math.abs(x - me.x) < 60 && y < me.y && y > me.y - 90 ? 100 : 40) && /[a-zñáéíóú]{3}/i.test(o.txt)) o.life = Math.min(o.life, o.t + 0.1);   // un rótulo nuevo en el mismo sitio retira al anterior: antes se pisaban
  if (!letras) for (let i = texts.length - 1, n = 0; i >= 0 && n < 14; i--, n++) { const o = texts[i]; if (!o._l && o.t < 0.28 && Math.abs(o.x - x) < 20 && Math.abs(o.y - y) < 14) { const k = (o._k || 0) + 1; x += (k % 2 ? 1 : -1) * (14 + 8 * (k >> 1)); y -= 9; texts.push({ x, y, txt: String(txt), color, size: size || 13, bold: !!bold, t: 0, life: life || 0.8, _l: letras, _k: k }); return; } }   // golpes muy seguidos: las cifras se abren en abanico
  texts.push({ x, y, txt: String(txt), color, size: size || 13, bold: !!bold, t: 0, life: life || 0.8, _l: letras });
}
function burst(x, y, color, n, speed, size) {
  const rec = net.role === 'host' && game && players.length > 1;
  if (rec) { if (!net.bursts) net.bursts = []; if (net.bursts.length < 120) net.bursts.push([Math.round(x), Math.round(y), color, n, Math.round(speed), size || 3]); }
  burstLocal(x, y, color, n, speed, size);
  if (rec) for (let i = Math.max(0, particles.length - Math.ceil(n || 0)); i < particles.length; i++) if (particles[i]) particles[i]._s = 1;   // no se mandan una a una
}
function burstLocal(x, y, color, n, speed, size) {
  const few = OPT.fx === 'bajo' || autoFew;
  if (few) n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) {
    if (particles.length > (few ? 350 : 900)) particles.shift();
    const a = Math.random() * TAU, s = rand(speed * 0.3, speed);
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(0.3, 0.6), color, size: size || 3 });
  }
}
function later(t, fn) { timers.push({ t, fn }); }
function nearestEnemy(x, y, maxD, exclude) {
  let best = null, bd = maxD * maxD;
  for (const e of enemies) {
    if (e.dead || e.charm > 0 || (exclude && exclude.includes(e))) continue;
    const dd = d2(x, y, e.x, e.y);
    if (dd < bd) { bd = dd; best = e; }
  }
  return best;
}
function applyDot(e, dps, t, color) {
  if (e.dead) return;
  if (!e.dot || e.dot.dps <= dps) e.dot = { dps, t, color, tick: e.dot ? e.dot.tick : 0.5, o: P };
  else e.dot.t = Math.max(e.dot.t, t);
}
function stun(e, t) { if (!e.dead) e.stun = Math.max(e.stun || 0, e.type === 'jefe' ? t * 0.5 : t); }
function bulletOut(x, y, a, speed, dmg, opts) {
  const b = Object.assign({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, sp: speed, dmg, life: 1, hitsLeft: 1, hit: [],
                            r: 4, color: '#fff', knock: 4, style: 'tracer', rot: a }, opts || {});
  if (P && P.projScale > 1 && b.r < 30) b.r *= P.projScale;
  if (P && P.ricochet && !b.boomer && !b.infinite) b.ric = P.ricochet;
  if (P && P.r100 > 0 && P.c.id === 'embaucador' && b.saltStun) { b.style = 'psy'; b.color = '#e879f9'; b.saltStun = false; b.r = Math.max(b.r, 8); b.hitsLeft = Math.max(b.hitsLeft, 3); b.dmg *= 1.5; }   // al 100 %: disparos psíquicos como Mob
  bullets.push(b);
  return b;
}

