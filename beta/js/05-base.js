'use strict';
// =============================================================== la base (lobby): zonas para elegir personaje, probarlo, elegir mapa, invitar y jugar
const ARENA = { x: 1690, y: 505, w: 590, h: 590 }, AR_DX = ARENA.x - 990, AR_DY = ARENA.y - 290;   // zona de pruebas: a la derecha de la base, abierta por la izquierda (mira al centro)
const LOBBY = {
  start: { x: 800, y: 230, name: '¡A la batalla!', col: '#f97316' },
  chars: { x: 330, y: 480, name: 'Personajes', col: '#facc15', e: 'cambiar de personaje' },
  train: { x: 1985, y: 775, name: 'Zona de pruebas', col: '#4ade80' },
  ult: { x: 2190, y: 1030, name: 'Pedestal', col: '#a855f7', e: 'cargar la ulti' },
  maps: { x: 330, y: 1150, name: 'Mesa de mapas', col: '#38bdf8', e: 'elegir mapa' },
  net: { x: 1200, y: 420, name: 'Ordenador', col: '#c084fc', e: 'jugar con amigos' },
  chamber: { x: 1410, y: 400 },   // cápsula del teletransportador (se entra por la puerta)
  opts: { x: 800, y: 1420, name: 'Ajustes', col: '#94a3b8', e: 'opciones' },
  ach: { x: 500, y: 1420, name: 'Vitrina de logros', col: '#facc15', e: 'ver los logros' },
  perks: { x: 1810, y: 1015, name: 'Banco de mejoras', col: '#4ade80', e: 'probar mejoras' },
  syn: { x: 180, y: 820, name: 'Tablón de sinergias', col: '#fde68a', e: 'ver sinergias' },
  gacha: { x: 1240, y: 1250, name: 'Gachapón', col: '#f472b6', e: 'conseguir personajes' },
  hielo: { x: 1720, y: 1360, name: 'Reino Helado', col: '#7dd3fc', e: 'derretir el Reino Helado' },   // modo incremental (130-deshielo.js)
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
function stationNear(o, R) { let best = null, bd = (R || 135) ** 2; for (const k of ['chars', 'maps', 'net', 'opts', 'ult', 'ach', 'perks', 'syn', 'gacha', 'hielo']) { if ((k === 'ult' || k === 'perks') && d2(o.x, o.y, LOBBY[k].x, LOBBY[k].y) > 75 * 75) continue; const s2 = LOBBY[k], q = d2(o.x, o.y, s2.x, s2.y); if (q < bd) { bd = q; best = k; } } return best; }
function openPanel(id) {
  if (id === 'menu' && tuto && tuto.i === 1) { tuto.i = 2; tuto.flash = 1; tuto.shots0 = stats.shots; tuto.ab0 = stats.abilities; tuto.ult0 = stats.ults; }
  lobbyPanel = id; keys.clear(); tappedKeys.clear(); mouse.down = false;
  if (id === 'menu') { buildMenu(); showDetail(lastCharIdx || 0); }
  if (id === 'mapsPanel') buildMapButtons();
  if (id === 'netPanel') refreshNetPanel();
  if (id === 'achPanel') achTab('ach');
  if (id === 'perkPanel') buildPerkPanel();
  if (id === 'synPanel') buildSynPanel();
  if (id === 'gachaPanel') { gachaTab('pull'); buildGachaPanel(); }
  showOverlay(id);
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
    <div style="font-size:20px;font-weight:800;color:#7dd3fc;margin-bottom:4px">🛠️ Modo developer</div>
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
function unlockAllChars() { store('asedio_todos', '1'); konami = []; buildMenu(); sfx('level'); $('bestText').textContent = '🛠️ Modo developer: todos los personajes, dinero infinito y el modo Laboratorio en el selector de mapas.'; buildModeButtons(); $('coinsText').textContent = `${getCoins()} monedas`; if ($('menu').classList.contains('show') || lobbyPanel === 'menu') showDetail(lastCharIdx || 0); }
{ let taps = [];
  $('menuTitle').style.touchAction = 'manipulation';
  $('menuTitle').addEventListener('pointerup', () => { const now = performance.now(); taps = taps.filter(t => now - t < 5000); taps.push(now);
    if (taps.length >= 7) { taps = []; askDevPassword(); } else if (taps.length >= 4) $('bestText').textContent = `…${7 - taps.length}`; }); }
function closePanel() { lobbyPanel = null; keys.clear(); mouse.down = false; showOverlay(null); }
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
  asP(Q, () => { addText(Q.x, Q.y - 44, '¡Ulti cargada! Pulsa Q', '#e9d5ff', 17, true, 1.2); burst(Q.x, Q.y, '#c084fc', 16, 200, 4); });
  sfx('jackpot');
}
function lobbyInteract() {
  if(game.preview){giveLobbyUlt(me);return}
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
  if(game.preview){me.x=clamp(me.x,ARENA.x+36,ARENA.x+ARENA.w-36);me.y=clamp(me.y,ARENA.y+36,ARENA.y+ARENA.h-36);return}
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
    } else if (A.phase === 'fail') { if (A.t > 0.6) { me.y = M.y + 120; lobbyAnim = null; } }
    else if (A.phase === 'arrive') { if (A.t > 0.6) lobbyAnim = null; }
  }
  // portal de batalla: el anfitrión (o tú jugando solo) entra y empieza la partida en el mapa elegido
  const S = LOBBY.start;
  if (!lobbyAnim && net.role !== 'guest' && me && !me.dead && d2(me.x, me.y, S.x, S.y) < 55 * 55) { sfx('ult'); newGame(lastCharIdx); }
}
function doorFrac() {   // 0 = puerta abierta, 1 = cerrada
  const A = lobbyAnim; if (!A) return 0;
  if (A.phase === 'in') return Math.max(0, (A.t - 0.35) / 0.25);
  if (A.phase === 'wait' || A.phase === 'tp') return 1;
  if (A.phase === 'fail') return Math.max(0, 1 - A.t / 0.4);
  return 0;
}
function drawLobbyFloor(cx, cy) {
  ctx.save(); ctx.translate(-cx, -cy);
  lbUnder();   // luz de color bajo cada estación (38-base.js)
  // alfombra central y caminos hacia cada zona
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const roads = () => { for (const k of ['start', 'chars', 'syn', 'maps', 'ach', 'opts', 'gacha', 'net', 'hielo']) { ctx.beginPath(); ctx.moveTo(800, 800); ctx.lineTo(LOBBY[k].x, LOBBY[k].y); ctx.stroke(); }   // un camino recto a cada zona, sin cruces
    ctx.beginPath(); ctx.moveTo(800, 800); ctx.lineTo(ARENA.x + 40, 800); ctx.stroke(); };   // y uno recto a la entrada de la zona de pruebas
  lbRoads(roads);   // caminos de piedra con luces y pulsos (38-base.js)
  // camino a la batalla: flechas naranjas que se mueven hacia el portal
  { const S = LOBBY.start; ctx.strokeStyle = 'rgba(249,115,22,.5)'; ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(800, 800); ctx.lineTo(S.x, S.y); ctx.stroke();
    ctx.fillStyle = 'rgba(255,237,213,.9)'; for (let k = 0; k < 6; k++) { const f = ((game.t * 0.35 + k / 6) % 1), y = 700 - f * (700 - S.y - 90); ctx.globalAlpha = Math.sin(f * Math.PI); ctx.beginPath(); ctx.moveTo(800, y - 14); ctx.lineTo(820, y + 10); ctx.lineTo(800, y + 2); ctx.lineTo(780, y + 10); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1; }
  ctx.strokeStyle = 'rgba(148,163,184,.0)'; ctx.lineWidth = 70;
  ctx.fillStyle = '#11151c'; ctx.beginPath(); ctx.ellipse(800, 807, 178, 127, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4c1d95'; ctx.beginPath(); ctx.ellipse(800, 800, 170, 120, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(250,204,21,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(800, 800, 145, 98, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(250,204,21,.85)'; ctx.font = 'bold 30px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ASEDIO', 800, 800);
  lbHub();
  window.nexo?.portal();
  for (const k of ['start', 'chars', 'maps', 'net', 'opts', 'ach', 'syn', 'gacha', 'hielo']) {   // cada sitio, sobre una plataforma de su color
    const s2 = LOBBY[k], R = k === 'net' ? 100 : k === 'start' ? 135 : k === 'syn' || k === 'ach' ? 95 : k === 'gacha' || k === 'hielo' ? 115 : 125;
    ctx.fillStyle = '#11151c'; ctx.beginPath(); ctx.arc(s2.x, s2.y + 6, R + 8, 0, TAU); ctx.fill();
    const pg = ctx.createRadialGradient(s2.x, s2.y, R * 0.2, s2.x, s2.y, R); pg.addColorStop(0, s2.col + '66'); pg.addColorStop(1, s2.col + '2e'); ctx.fillStyle = '#2a3140'; ctx.beginPath(); ctx.arc(s2.x, s2.y, R, 0, TAU); ctx.fill(); ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = s2.col; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = s2.col + '88'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.arc(s2.x, s2.y, R - 14, 0, TAU); ctx.stroke(); ctx.setLineDash([]); lbPad(s2, R, k); }
  // arena de pruebas: todo el suelo de arena rastrillada
  ctx.save(); ctx.translate(AR_DX, AR_DY);
  { const ax = 990, ay = 290 + 18, aw = 590 - 18, ah = 590 - 36;
    const sg = ctx.createLinearGradient(0, ay, 0, ay + ah); sg.addColorStop(0, '#e0b45e'); sg.addColorStop(1, '#c99a45'); ctx.fillStyle = sg; ctx.fillRect(ax, ay, aw, ah);
    ctx.save(); ctx.beginPath(); ctx.rect(ax, ay, aw, ah); ctx.clip();
    let sd = 99; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 700; i++) { ctx.fillStyle = rn() < 0.5 ? 'rgba(120,80,30,.22)' : 'rgba(255,240,200,.25)'; ctx.fillRect(ax + rn() * aw, ay + rn() * ah, 2, 2); }
    ctx.strokeStyle = 'rgba(140,95,40,.25)'; ctx.lineWidth = 2; for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc(1285, 390, 80 + k * 34, 0.1, Math.PI - 0.1); ctx.stroke(); }
    // carriles de tiro de los muñecos que disparan y zona de aliados
    ctx.fillStyle = 'rgba(239,68,68,.10)'; ctx.fillRect(ax, 524, aw, 32); ctx.fillRect(ax, 614, aw, 32); ctx.strokeStyle = 'rgba(185,28,28,.35)'; ctx.setLineDash([14, 10]); ctx.strokeRect(ax, 524, aw, 32); ctx.strokeRect(ax, 614, aw, 32); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(59,130,246,.12)'; rrect(1160, 690, 280, 100, 16); ctx.fill(); ctx.strokeStyle = 'rgba(37,99,235,.4)'; ctx.stroke();
    ctx.fillStyle = 'rgba(90,60,20,.55)'; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('MUÑECOS QUIETOS', 1285, 335); ctx.fillText('LÍNEAS DE TIRO (te disparan)', 1285, 598); ctx.fillText('ALIADOS PARA CURAR', 1300, 808);   // marcas del rastrillo
    for (let i = 0; i < 9; i++) { const x = ax + rn() * aw, y = ay + 120 + rn() * (ah - 140); ctx.fillStyle = 'rgba(110,70,25,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 5, 3, rn() * 3, 0, TAU); ctx.fill(); }   // huellas
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(ax, ay, aw, 10); }
  ctx.restore();
  ctx.restore();
}
const ST_ICON = { 'Gachapón': '🎰', 'Personajes': '👤', '¡A la batalla!': '⚔', 'Zona de pruebas': '🎯', 'Pedestal': '✦', 'Mesa de mapas': '🗺', 'Ordenador': '🖥', 'Teletransportador': '🌀', 'Ajustes': '⚙', 'Vitrina de logros': '🏆', 'Banco de mejoras': '⬆', 'Tablón de sinergias': '⚡', 'Reino Helado': '❄' };
function stationLabel(x, y, text, col, sub) {   // placa oscura con icono, nombre y para qué sirve
  const ic = ST_ICON[text] || ''; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 17px Segoe UI, sans-serif'; const w1 = ctx.measureText((ic ? ic + '  ' : '') + text).width; ctx.font = 'bold 12px Segoe UI, sans-serif'; const w2 = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 26, h = sub ? 46 : 30, bx = x - w / 2, by = y - 21;
  ctx.fillStyle = 'rgba(10,14,20,.86)'; rrect(bx, by, w, h, 10); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(10,14,20,.86)'; ctx.beginPath(); ctx.moveTo(x - 8, by + h - 1); ctx.lineTo(x, by + h + 9); ctx.lineTo(x + 8, by + h - 1); ctx.fill();
  ctx.font = 'bold 17px "Segoe UI Emoji", Segoe UI, sans-serif'; ctx.fillStyle = col; ctx.fillText((ic ? ic + '  ' : '') + text, x, y);
  if (sub) { ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.fillStyle = '#cbd5e1'; ctx.fillText(sub, x, y + 17); }
}
// ---------- guía de la base: chapas en el borde de la pantalla que señalan cada sitio, aviso de «pulsa E» y tutorial
const GUIDE = [['start', '⚔ Batalla'], ['chars', '👤 Personajes'], ['maps', '🗺 Mapas'], ['train', '🎯 Pruebas'], ['net', '🖥 Amigos']];
function edgeChip(wx, wy, label, col, big) {
  const x = wx - cam.x, y = wy - cam.y, m = 70, top = tuto ? 165 : 90; if (x > m && x < VW - m && y > top && y < VH - 110) return false;
  const cx2 = VW / 2, cy2 = VH / 2, a = Math.atan2(y - cy2, x - cx2), k = Math.min((VW / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (VH / 2 - 100) / Math.abs(Math.sin(a) || 1e-6)), px = cx2 + Math.cos(a) * k, py = Math.max(top, cy2 + Math.sin(a) * k);
  ctx.font = `bold ${big ? 15 : 12}px "Segoe UI Emoji", Segoe UI, sans-serif`; const w = ctx.measureText(label).width + 20, h = big ? 30 : 24; ctx.textAlign = 'center';
  ctx.fillStyle = big ? col : 'rgba(10,14,20,.82)'; rrect(px - w / 2, py - h / 2, w, h, h / 2); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = big ? '#0b0e12' : col; ctx.fillText(label, px, py + (big ? 5 : 4));
  const ax = px + Math.cos(a) * (w / 2 + 12), ay = py + Math.sin(a) * (h / 2 + 12); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * 9, ay + Math.sin(a) * 9); ctx.lineTo(ax + Math.cos(a + 2.4) * 8, ay + Math.sin(a + 2.4) * 8); ctx.lineTo(ax + Math.cos(a - 2.4) * 8, ay + Math.sin(a - 2.4) * 8); ctx.fill();
  return true;
}
const TUTO = [
  { t: 'Muévete con W A S D (o las flechas)', ok: T => Math.hypot(me.x - T.x0, me.y - T.y0) > 160 },
  { t: 'Ve a PERSONAJES y pulsa E para elegir con quién juegas', st: 'chars', ok: () => lobbyPanel === 'menu' },
  { t: 'Ve a la ZONA DE PRUEBAS y ataca a los muñecos con el clic izquierdo', st: 'train', ok: T => stats.shots > T.shots0 },
  { t: 'Usa tu habilidad con ESPACIO o clic derecho', st: 'train', ok: T => stats.abilities > T.ab0 },
  { t: 'Sube al PEDESTAL morado para cargar la ulti y úsala con Q', st: 'ult', ok: T => stats.ults > T.ult0 },
  { t: 'Elige mapa en la MESA DE MAPAS si quieres… ¡y entra en el portal A LA BATALLA!', st: 'start', ok: () => false },
];
let tuto = null;
function tutoStart() { store('asedio_tuto', ''); tuto = { i: 0, x0: me ? me.x : 0, y0: me ? me.y : 0, shots0: stats ? stats.shots : 0, ab0: stats ? stats.abilities : 0, ult0: stats ? stats.ults : 0, flash: 0 }; }
function tutoEnd() { tuto = null; store('asedio_tuto', '1'); }
function tutoCheck() { if (!tuto || !me || !TUTO[tuto.i]) return; if (TUTO[tuto.i].ok(tuto)) { tuto.i++; tuto.flash = 1; tuto.x0 = me.x; tuto.y0 = me.y; tuto.shots0 = stats.shots; tuto.ab0 = stats.abilities; tuto.ult0 = stats.ults; sfx('ready'); if (tuto.i >= TUTO.length) tutoEnd(); } }
function drawLobbyGuide() {
  tutoCheck();   // también con un panel abierto (así cuenta abrir «Personajes»)
  if (lobbyPanel || lobbyAnim || !me) return;
  if (tuto === null && store('asedio_tuto') !== '1' && state !== 'netguest') tutoStart();
  const st = stationNear(me);
  if (st && LOBBY[st].e) {   // aviso grande de lo que hace la E
    const txt = LOBBY[st].e[0].toUpperCase() + LOBBY[st].e.slice(1); ctx.font = 'bold 17px Segoe UI, sans-serif'; const w = ctx.measureText(txt).width + 76, x = VW / 2 - w / 2, y = VH - 150;
    ctx.fillStyle = 'rgba(10,14,20,.9)'; rrect(x, y, w, 40, 20); ctx.fill(); ctx.strokeStyle = LOBBY[st].col; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f8fafc'; rrect(x + 8, y + 7, 30, 26, 7); ctx.fill(); ctx.fillStyle = '#0b0e12'; ctx.textAlign = 'center'; ctx.fillText('E', x + 23, y + 26); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 50, y + 26);
  }
  const target = tuto && TUTO[tuto.i] ? TUTO[tuto.i].st : null;
  for (const [k, label] of GUIDE) if (k !== target) edgeChip(LOBBY[k].x, LOBBY[k].y, label, LOBBY[k].col, false);
  if (tuto) {
    const C = TUTO[tuto.i], w = Math.min(VW - 40, 620), x = VW / 2 - w / 2, y = 78; tuto.flash = Math.max(0, tuto.flash - 0.02);
    ctx.fillStyle = 'rgba(8,12,18,.92)'; rrect(x, y, w, 62, 14); ctx.fill(); ctx.strokeStyle = tuto.flash > 0 ? '#4ade80' : '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.textAlign = 'left'; ctx.font = 'bold 12px Segoe UI, sans-serif'; ctx.fillStyle = '#facc15'; ctx.fillText(`TUTORIAL · paso ${tuto.i + 1} de ${TUTO.length}`, x + 16, y + 22);
    ctx.textAlign = 'right'; ctx.fillStyle = '#94a3b8'; ctx.fillText('T: saltar tutorial', x + w - 16, y + 22);
    ctx.textAlign = 'center'; ctx.font = 'bold 17px Segoe UI, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(C.t, VW / 2, y + 47);
    if (C.st) { const L = LOBBY[C.st]; if (!edgeChip(L.x, L.y, '➤ AQUÍ', '#facc15', true)) { const sx = L.x - cam.x, sy = Math.max(185, L.y - cam.y - 150) + Math.sin(game.t * 6) * 8; ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(sx, sy + 22); ctx.lineTo(sx - 16, sy); ctx.lineTo(sx - 6, sy); ctx.lineTo(sx - 6, sy - 22); ctx.lineTo(sx + 6, sy - 22); ctx.lineTo(sx + 6, sy); ctx.lineTo(sx + 16, sy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#0b0e12'; ctx.lineWidth = 2; ctx.stroke(); } }
  }
  ctx.textAlign = 'left';
}
function drawLobby(cx, cy) {
  const t = game.t;
  // portal de batalla
  { const S = LOBBY.start, x = S.x - cx, y = S.y - cy, mapName = state === 'netguest' ? (net.hostMap ? (net.hostMap === 'aleatorio' ? 'Mapa al azar' : (BIOMES[net.hostMap] || {}).name) : '') : OPT.map === 'aleatorio' ? 'Mapa al azar' : BIOMES[OPT.map].name;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 10, x, y, 110); g.addColorStop(0, 'rgba(255,237,213,.9)'); g.addColorStop(0.4, 'rgba(249,115,22,.55)'); g.addColorStop(1, 'rgba(249,115,22,0)'); ctx.fillStyle = g; circle(x, y, 110); ctx.fill();
    ctx.lineWidth = 5; for (let k = 0; k < 3; k++) { const a0 = t * (2 + k) + k * 2; ctx.strokeStyle = k % 2 ? '#fde68a' : '#f97316'; ctx.beginPath(); ctx.arc(x, y, 45 + k * 10, a0, a0 + 4); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = '#44403c'; ctx.fillRect(x - 80, y - 75, 16, 120); ctx.fillRect(x + 64, y - 75, 16, 120); ctx.fillRect(x - 80, y - 85, 160, 18);
    stationLabel(x, y - 100, S.name, S.col, mapName ? (state !== 'netguest' && curMode !== 'normal' ? `${MODES[curMode].name} · ` : '') + (state !== 'netguest' && curMode === 'diario' ? 'desafío de hoy' : `Mapa: ${mapName}`) + (state === 'netguest' ? ' · lo abre el anfitrión' : ' · entra para empezar') : '');
  }
  // vestuario: holograma del personaje
  { const S = LOBBY.chars, x = S.x - cx, y = S.y - cy;
    ctx.fillStyle = '#1f2937'; circle(x, y, 46); ctx.fill(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; circle(x, y, 46); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.55 + 0.15 * Math.sin(t * 3); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(250,204,21,.25)'; circle(x, y, 40); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.85; drawAvatar(me.c, x, y - 4, t * 1.5, { t, scale: 1.6, noShadow: true }); ctx.restore();
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3, c = CHARS[(k * 11 + 3) % CHARS.length]; ctx.save(); ctx.globalAlpha = 0.5; drawAvatar(c, x + Math.cos(a) * 85, y + Math.sin(a) * 85, a + Math.PI, { t, scale: 0.8, noShadow: true }); ctx.restore(); }
    stationLabel(x, y - 105, S.name, S.col, 'Cambia de personaje'); }
  // arena de pruebas: entradas rojas, estandarte y el pedestal que da la ulti
  { const S = LOBBY.train;
    { const U = LOBBY.ult, x = U.x - cx, y = U.y - cy, full = me && me.ult >= 1;   // pedestal de la ulti
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 16, 30, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f5f5f4'; ctx.beginPath(); ctx.ellipse(x, y + 8, 28, 13, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e7e5e4'; ctx.fillRect(x - 16, y - 8, 32, 16); ctx.beginPath(); ctx.ellipse(x, y - 8, 16, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
      const bob = Math.sin(t * 3) * 4; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(x, y - 30 + bob, 2, x, y - 30 + bob, 32); gg.addColorStop(0, 'rgba(233,213,255,.9)'); gg.addColorStop(1, 'rgba(168,85,247,0)'); ctx.fillStyle = gg; circle(x, y - 30 + bob, 32); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#a855f7'; circle(x, y - 30 + bob, 12); ctx.fill(); ctx.fillStyle = '#e9d5ff'; circle(x - 4, y - 34 + bob, 4); ctx.fill();
      stationLabel(x, y - 58, 'Da ulti', '#d8b4fe', full ? 'Ya la tienes: pulsa Q' : ''); }
    stationLabel(S.x - cx, ARENA.y - 26 - cy, S.name, S.col, 'Muñecos, disparos y aliados para probar'); }
  // mesa de mapas: globo holográfico
  { const S = LOBBY.maps, x = S.x - cx, y = S.y - cy;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(56,189,248,.7)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x, y - 10, 26 * Math.abs(Math.cos(t + k * 0.6)), 26, 0, 0, TAU); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(x, y - 10, 26, 8, 0, 0, TAU); ctx.stroke(); ctx.restore();
    const mn = state === 'netguest' ? (net.hostMap ? (net.hostMap === 'aleatorio' ? 'Mapa al azar' : (BIOMES[net.hostMap] || {}).name) : '') : OPT.map === 'aleatorio' ? 'Mapa al azar' : BIOMES[OPT.map].name;
    stationLabel(x, y - 85, S.name, S.col, mn); }
  // teletransportador: ordenador conectado con cables a la cápsula
  { const S = LOBBY.net, C = LOBBY.chamber, px = S.x - cx, py = S.y - cy, x = C.x - cx, y = C.y - cy, df = doorFrac(), busy = lobbyAnim && (lobbyAnim.phase === 'wait' || lobbyAnim.phase === 'tp');
    // sombra de los dos aparatos
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(px + 4, py + 58, 46, 12, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 6, y + 104, 96, 18, 0, 0, TAU); ctx.fill();
    // cables (con una luz que viaja cuando está conectando)
    const cab = [[-30, 0], [0, 6], [26, 10]];
    for (const [dy0, dy1] of cab) {
      const x0 = px + 34, y0 = py + dy0 * 0.5, x1 = x - 86, y1 = y + dy1 + dy0 * 0.4;
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0 + 40, y0 + 40, x1 - 40, y1 + 40, x1, y1); ctx.stroke();
      ctx.strokeStyle = '#4c1d95'; ctx.lineWidth = 3; ctx.stroke();
      if (busy || (net.role === 'host' && net.code)) { const f = (t * (busy ? 1.6 : 0.5) + dy0 * 0.01 + 1) % 1, it = 1 - f, bx = it ** 3 * x0 + 3 * it * it * f * (x0 + 40) + 3 * it * f * f * (x1 - 40) + f ** 3 * x1, by = it ** 3 * y0 + 3 * it * it * f * (y0 + 40) + 3 * it * f * f * (y1 + 40) + f ** 3 * y1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(216,180,254,.9)'; circle(bx, by, 4); ctx.fill(); ctx.restore(); }
    }
    // ordenador: torre con pantalla y teclado
    const tg = ctx.createLinearGradient(px - 36, 0, px + 36, 0); tg.addColorStop(0, '#374151'); tg.addColorStop(1, '#1f2937');
    ctx.fillStyle = tg; ctx.fillRect(px - 34, py - 62, 68, 112); ctx.strokeStyle = '#0b0d10'; ctx.lineWidth = 2.5; ctx.strokeRect(px - 34, py - 62, 68, 112);
    ctx.fillStyle = '#0b1020'; ctx.fillRect(px - 27, py - 55, 54, 50); ctx.strokeStyle = '#6d28d9'; ctx.lineWidth = 1.5; ctx.strokeRect(px - 27, py - 55, 54, 50);
    ctx.fillStyle = '#a78bfa'; for (let k = 0; k < 7; k++) { if (Math.sin(t * 3 + k * 1.7) > -0.2) ctx.fillRect(px - 22 + (k * 13) % 44, py - 50 + (k * 7) % 22, 3, 3); }   // lucecitas
    ctx.fillStyle = '#e9d5ff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const scr = busy ? 'CONECTANDO' : net.role === 'host' && net.code ? net.code : state === 'netguest' ? 'EN LÍNEA' : 'LISTO';
    ctx.fillText(scr, px, py - 18);
    ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.moveTo(px - 26, py + 40); ctx.lineTo(px + 26, py + 40); ctx.lineTo(px + 30, py + 18); ctx.lineTo(px - 22, py + 14); ctx.closePath(); ctx.fill();   // teclado
    ctx.fillStyle = '#4b5563'; for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 7; c2++) ctx.fillRect(px - 20 + c2 * 6.5 + r * 1.5, py + 18 + r * 7, 4.5, 4);
    ctx.fillStyle = net.role === 'host' && net.code ? '#4ade80' : busy ? '#facc15' : '#ef4444'; circle(px + 26, py - 2, 2.5); ctx.fill();
    // cápsula: carcasa redondeada con la puerta en medio
    const W2 = 172, H2 = 200, x0 = x - 86, y0 = y - 100;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(192,132,252,${0.12 + 0.08 * Math.sin(t * 4) + (busy ? 0.15 : 0)})`; ctx.beginPath(); ctx.ellipse(x, y, 130, 140, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(x0, y0 + 20); ctx.quadraticCurveTo(x0, y0, x0 + 20, y0); ctx.lineTo(x0 + W2 - 70, y0); ctx.quadraticCurveTo(x0 + W2, y0, x0 + W2, y0 + 70); ctx.lineTo(x0 + W2, y0 + H2 - 60); ctx.quadraticCurveTo(x0 + W2, y0 + H2, x0 + W2 - 70, y0 + H2); ctx.lineTo(x0 + 20, y0 + H2); ctx.quadraticCurveTo(x0, y0 + H2, x0, y0 + H2 - 20); ctx.closePath();
    const cg = ctx.createLinearGradient(x0, 0, x0 + W2, 0); cg.addColorStop(0, '#4b5563'); cg.addColorStop(0.5, '#9ca3af'); cg.addColorStop(1, '#374151');
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(31,41,55,.5)'; ctx.lineWidth = 1.5; for (const yy of [y0 + 26, y0 + H2 - 26]) { ctx.beginPath(); ctx.moveTo(x0 + 10, yy); ctx.lineTo(x0 + W2 - 22, yy); ctx.stroke(); }
    for (let k = 0; k < 5; k++) { ctx.fillStyle = Math.sin(t * 5 + k) > 0 ? '#c084fc' : '#4c1d95'; circle(x0 + 26 + k * 24, y0 + 13, 3.5); ctx.fill(); }
    // hueco de la puerta
    const dx0 = x - 36, dy0 = y - 64, dw = 72, dh = 128;
    ctx.fillStyle = '#0f0a1f'; ctx.fillRect(dx0, dy0, dw, dh);
    ctx.save(); ctx.beginPath(); ctx.rect(dx0, dy0, dw, dh); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { const f = (t * 0.6 + k / 4) % 1; ctx.strokeStyle = `rgba(216,180,254,${0.55 * (1 - f)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, dw * 0.5 * f, dh * 0.5 * f, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
    if (df > 0) {   // la puerta se cierra deslizándose desde los dos lados
      const half = dw / 2 * Math.min(1, df);
      for (const side of [0, 1]) { const xx = side ? dx0 + dw - half : dx0; const pg = ctx.createLinearGradient(xx, 0, xx + half, 0); pg.addColorStop(0, '#6d28d9'); pg.addColorStop(1, '#4c1d95'); ctx.fillStyle = pg; ctx.fillRect(xx, dy0, half, dh); ctx.fillStyle = 'rgba(233,213,255,.35)'; ctx.fillRect(side ? xx : xx + half - 3, dy0, 3, dh); }
    }
    ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 3; ctx.strokeRect(dx0, dy0, dw, dh);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(dx0 - 6, dy0 + dh, dw + 12, 8);   // escalón
    stationLabel((px + x) / 2, y0 - 22, 'Teletransportador', S.col, state === 'netguest' ? 'Usa el ordenador para volver a tu base' : 'Usa el ordenador: invita a amigos o ve a su base'); }
  // ajustes
  { const S = LOBBY.opts, x = S.x - cx, y = S.y - cy; ctx.fillStyle = '#374151'; ctx.fillRect(x - 24, y - 16, 48, 32); ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2; ctx.strokeRect(x - 24, y - 16, 48, 32);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t); ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; for (let k = 0; k < 8; k++) { ctx.rotate(TAU / 8); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(11, 0); ctx.stroke(); } circle(0, 0, 6); ctx.stroke(); ctx.restore();
    stationLabel(x, y - 32, S.name, S.col, ''); }
  { const S = LOBBY.ach, x = S.x - cx, y = S.y - cy, n = achCount();   // vitrina: mueble de madera con trofeos que se van llenando
    ctx.fillStyle = 'rgba(250,204,21,.08)'; circle(x, y, 120); ctx.fill();
    ctx.fillStyle = '#5b3a1a'; ctx.fillRect(x - 70, y - 40, 140, 72); ctx.strokeStyle = '#3f2a14'; ctx.lineWidth = 3; ctx.strokeRect(x - 70, y - 40, 140, 72);
    ctx.fillStyle = 'rgba(186,230,253,.18)'; ctx.fillRect(x - 64, y - 34, 128, 60); ctx.fillStyle = '#3f2a14'; ctx.fillRect(x - 64, y - 6, 128, 3);
    const slots = 12, got = Math.round(slots * n / ACH.length);
    for (let k = 0; k < slots; k++) { const tx = x - 55 + (k % 6) * 22, ty = y - 18 + Math.floor(k / 6) * 28; if (k < got) { ctx.fillStyle = k % 3 === 0 ? '#facc15' : k % 3 === 1 ? '#e5e7eb' : '#d97706'; ctx.beginPath(); ctx.moveTo(tx - 6, ty - 8); ctx.lineTo(tx + 6, ty - 8); ctx.lineTo(tx + 3, ty); ctx.lineTo(tx - 3, ty); ctx.closePath(); ctx.fill(); ctx.fillRect(tx - 1.5, ty, 3, 5); ctx.fillRect(tx - 5, ty + 5, 10, 3); } else { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(tx - 5, ty + 5, 10, 3); } }
    stationLabel(x, y - 56, S.name, S.col, `${n}/${ACH.length} logros`); }
  { const S = LOBBY.gacha, x = S.x - cx, y = S.y - cy;   // la máquina del gachapón
    drawGachaMachine(x, y - 30, 0.85, Math.sin(t * 1.5) * 0.3, 0, t); stationLabel(x, y - 145, S.name, S.col, `Consigue personajes · 💎 ${getFrags()}`); }
  { const S = LOBBY.hielo, x = S.x - cx, y = S.y - cy;   // Reino Helado: bloque de hielo con el castillo dentro y la cerilla (130-deshielo.js)
    if (x > -200 && y > -200 && x < VW + 200 && y < VH + 200) { const p = dhStationDraw(x, y, t); stationLabel(x, y - 112, S.name, S.col, p >= 1 ? '🌷 ¡Derretido del todo!' : p > 0 ? `Derretido: ${dhPct(p)}` : 'Rompe el glaciar con tu personaje'); } }
  { const S = LOBBY.syn, x = S.x - cx, y = S.y - cy;   // tablón de sinergias: un corcho con fotos unidas por hilos
    ctx.fillStyle = 'rgba(253,230,138,.08)'; circle(x, y, 110); ctx.fill();
    ctx.fillStyle = '#5b3a1a'; ctx.fillRect(x - 54, y - 34, 108, 68); ctx.fillStyle = '#b45309'; ctx.fillRect(x - 48, y - 28, 96, 56);
    const pins = [[-30, -12], [0, 10], [28, -14], [-12, 16], [32, 14]]; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.5; ctx.beginPath(); pins.forEach(([px, py], i) => i ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py)); ctx.stroke();
    pins.forEach(([px, py], i) => { ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + px - 8, y + py - 9, 16, 18); ctx.fillStyle = CHARS[(i * 17) % CHARS.length].color; ctx.fillRect(x + px - 6, y + py - 7, 12, 10); ctx.fillStyle = '#ef4444'; circle(x + px, y + py - 9, 2.5); ctx.fill(); });
    stationLabel(x, y - 50, S.name, S.col, 'Qué personajes combinan'); }
  { const S = LOBBY.perks, x = S.x - cx, y = S.y - cy;   // banco de mejoras: una mesa con cartas brillantes
    ctx.fillStyle = 'rgba(74,222,128,.1)'; circle(x, y, 70); ctx.fill();
    ctx.fillStyle = '#374151'; ctx.fillRect(x - 40, y - 22, 80, 44); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2; ctx.strokeRect(x - 40, y - 22, 80, 44);
    for (let k = 0; k < 3; k++) { const cxx = x - 24 + k * 24, bob = Math.sin(t * 3 + k) * 3; ctx.fillStyle = ['#c084fc', '#facc15', '#60a5fa'][k]; ctx.fillRect(cxx - 8, y - 14 + bob, 16, 22); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(cxx - 5, y - 10 + bob, 10, 3); }
    stationLabel(x, y - 40, S.name, S.col, 'Prueba las mejoras'); }
  // aviso "E" junto a la zona más cercana
  if (me && !lobbyAnim && !lobbyPanel) {
    const st = stationNear(me);
    if (st) { const S = LOBBY[st]; ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)'; const tx = `E: ${S.e}`; ctx.strokeText(tx, me.x - cx, me.y - cy - 34); ctx.fillStyle = '#fde68a'; ctx.fillText(tx, me.x - cx, me.y - cy - 34); }
    if (state === 'netguest' && d2(me.x, me.y, LOBBY.start.x, LOBBY.start.y) < 140 * 140) { ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.fillStyle = '#fdba74'; ctx.fillText('Solo el anfitrión puede empezar la partida', me.x - cx, me.y - cy - 34); }
  }
}
// muñeco de pruebas: poste de madera con una diana de paja, vida y daño por segundo
function drawDummy(e, x, y) {
  const now = game.t;
  if (e._lastHp !== undefined && e.hp < e._lastHp) { (e._dl || (e._dl = [])).push([now, e._lastHp - e.hp]); }
  e._lastHp = e.hp;
  if (e._dl) { while (e._dl.length && now - e._dl[0][0] > 3) e._dl.shift(); }
  const dps = e._dl && e._dl.length ? e._dl.reduce((a, q) => a + q[1], 0) / 3 : 0;
  const sh = e.flash > 0 ? Math.sin(now * 80) * 3 : 0, tilt = e.flash > 0 ? Math.sin(now * 60) * 0.08 : 0;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 24, 20, 6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5b3a1e'; ctx.fillRect(x - 3, y - 4, 6, 30);   // poste
  ctx.save(); ctx.translate(x + sh, y - 10); ctx.rotate(tilt);
  ctx.fillStyle = '#78350f'; ctx.fillRect(-24, -12, 48, 5);   // brazos
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-15, -20, 30, 36, 6); else ctx.rect(-15, -20, 30, 36);   // saco
  ctx.fillStyle = e.flash > 0 ? '#ffffff' : '#ece4d4'; ctx.fill(); ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,113,108,.5)'; ctx.lineWidth = 1; for (let k = -14; k < 16; k += 7) { ctx.beginPath(); ctx.moveTo(-15, k); ctx.lineTo(15, k + 1); ctx.stroke(); }
  ctx.fillStyle = '#ece4d4'; ctx.beginPath(); ctx.arc(0, -27, 9, 0, TAU); ctx.fill(); ctx.stroke();   // cabeza
  ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(8, -18); ctx.stroke();   // cuerda
  for (const [r, c] of [[9, '#dc2626'], [6, '#f8fafc'], [3, '#dc2626']]) { ctx.fillStyle = c; circle(0, -1, r); ctx.fill(); }   // diana roja
  ctx.restore();
  const w = 50, f = Math.max(0, e.hp / e.maxHp); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - w / 2, y - 54, w, 6); ctx.fillStyle = '#4ade80'; ctx.fillRect(x - w / 2, y - 54, w * f, 6);
  if (dps > 0) { ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; const tx = `${Math.round(dps)} de daño/s`; ctx.strokeText(tx, x, y - 62); ctx.fillStyle = '#fde68a'; ctx.fillText(tx, x, y - 62); }
}
function drawInspectHud() {
  panel(VW / 2 - 260, 18, 520, 50);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`Inspeccionando: ${BIOMES[curBiome].name}` + (curBiome === 'agencia' ? ` · ${ERAS[curEra].name}` : ''), VW / 2, 42);
  ctx.font = '13px Segoe UI, sans-serif'; ctx.fillStyle = '#94a3b8';
  if(Entornos.themes[curBiome])ctx.fillText('I · Comparar ('+(Taller.original?'Alpha 3':'Alpha 4')+')     Tab · Siguiente mapa     Esc · Volver',VW/2,60);else ctx.fillText(`Sin enemigos y a toda velocidad · Tab: siguiente mapa (Mayús+Tab: anterior) · Esc: volver a la base · (${Math.round(P.x)}, ${Math.round(P.y)})`, VW / 2, 60);
  ctx.textAlign = 'left';
}
function drawLobbyHud() {
  const host = state === 'netguest' ? 'la base de tu amigo' : 'tu base';
  panel(VW / 2 - 210, 18, 420, 50);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Segoe UI, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(state === 'netguest' ? 'Base de tu amigo' : 'El Nexo · Observatorio', VW / 2, 42);
  ctx.font = '13px Segoe UI, sans-serif'; ctx.fillStyle = '#94a3b8';
  ctx.fillText(`Acércate a un sitio y pulsa E · ${players.length} jugador${players.length > 1 ? 'es' : ''} en ${host}`, VW / 2, 60);
  drawLobbyGuide();
  ctx.textAlign = 'right'; ctx.font = 'bold 16px Segoe UI, sans-serif'; ctx.fillStyle = '#facc15'; ctx.fillText(`${getCoins()} monedas`, VW - 20, 40);
  const best = parseFloat(store('asedio_mejor') || '0'); if (best > 0) { ctx.font = '13px Segoe UI, sans-serif'; ctx.fillStyle = '#94a3b8'; ctx.fillText(`Mejor tiempo: ${fmtTime(best)}`, VW - 20, 58); }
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
        return { border: gold ? '#facc15' : evo ? '#c084fc' : P.c.color, gold, label: gold ? `★ Legendaria de ${P.c.name}` : evo ? `◆ Evolución · ${ch.p.kind}` : tier === 1 ? `Mejora menor de ${P.c.name}` : `Mejora de ${P.c.name}`,
                 labelCol: gold ? '#facc15' : evo ? '#c084fc' : P.c.color, name: ch.p.name, nameCol: P.c.color, desc: ch.p.desc,
                 change: ch.p.max > 1 ? `Nivel ${lv} → <b>${lv + 1}</b> (máx. ${ch.p.max})` : '<b>Nueva</b>', ik, ic: ICON_COLOR[ik] || P.c.color };
      }
      const [a, b] = ch.u.show(ch.v), ik = iconFor(ch.u.name);
      return { border: ch.r.color, gold: false, label: ch.r.name, labelCol: ch.r.color, name: ch.u.name, nameCol: '', desc: ch.u.desc(ch.v), change: `${a} → <b>${b}</b>`, ik, ic: ICON_COLOR[ik] };
    }),
  };
}
function showCards(data, onPick) {
  $('luTitle').textContent = data.title;
  { const n = me ? me.pendingUps || 0 : 0; $('luSub').textContent = 'Elige una mejora (clic o teclas 1, 2, 3)' + (n > 1 ? ` · te quedan ${n}` : '') + (players.length < 2 ? ' · Esc: guardarlas para luego' : ''); }
  const wrap = $('upCards');
  wrap.innerHTML = '';
  data.cards.forEach((cd, i) => {
    const el = document.createElement('button');
    el.className = 'card up' + (cd.gold ? ' legendary' : '');
    el.style.borderColor = cd.border; el.style.setProperty('--rc', cd.border); el.style.animationDelay = (i * 0.07) + 's';
    el.innerHTML = `<div class="key">${i + 1}</div><canvas class="upicon"></canvas><div class="rarity" style="color:${cd.labelCol}">${cd.label}</div>
      <div class="up-name"${cd.nameCol ? ` style="color:${cd.nameCol}"` : ''}>${cd.name}</div><div class="up-desc">${cd.desc}</div>
      <div class="up-change">${cd.change}</div>`;
    paintCardIcon(el, cd.ik, cd.ic, cd.gold);
    el.addEventListener('click', () => onPick(i));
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
  if (Q === me) { showCards(data, i => chooseUpgrade(i)); sfx('level'); }
  else netSendTo(grOf(Q), { k: 'lu', d: data });
}
function chooseUpgrade(i) {
  if (state !== 'levelup' || performance.now() < cardsReadyAt || !me.choices) return;
  applyChoice(me, i);
}
function applyChoice(Q, i) {
  const ch = Q.choices && Q.choices[i];
  if (!ch) return;
  Q.choices = null;
  withPlayer(Q, () => {
    let name, color, icon, gold = false;
    if (ch.type === 'perk') { ch.p.apply(); P.perkLv[ch.p.id] = (P.perkLv[ch.p.id] || 0) + 1; name = ch.p.name; color = P.c.color; icon = iconFor(ch.p.name, ch.p.desc); gold = ch.p.tier === 3; }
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
const ICON_BY_NAME = { 'Ojo certero': 'crosshair', 'Golpe brutal': 'burst', 'Potencia': 'sword', 'Gatillo rápido': 'fast', 'Manos rápidas': 'reload',
  'Cargador ampliado': 'ammo', 'Botas ligeras': 'boot', 'Corazón fuerte': 'heart', 'Regeneración': 'heartplus', 'Imán': 'magnet', 'Tormenta': 'bolt',
  'Pólvora': 'bomb', 'Escarcha': 'snow', 'Vampirismo': 'drop', 'Perforación': 'pierce', 'Multidisparo': 'multi', 'Armadura': 'shield',
  'Sabiduría': 'book', 'Concentración': 'hourglass', 'Furia acumulada': 'flame' };
function iconFor(name, desc) {
  if (ICON_BY_NAME[name]) return ICON_BY_NAME[name];
  const d = (name + ' ' + (desc || '')).toLowerCase();
  const rules = [['congel|hielo|escarcha|frío', 'snow'], ['fuego|quem|llama|infierno', 'flame'], ['rayo|trueno|eléctr', 'bolt'], ['explo|bomba|granada', 'bomb'],
    ['veneno|ácido|acido|sangre', 'drop'], ['clon|ejército|brotes', 'clones'], ['escudo|barrera|invencible|burbuja|intocable', 'shield'],
    ['cura|vida', 'heart'], ['tiempo de espera|a menudo|recarg', 'hourglass'], ['velocidad de ataque|cadencia|rápid|veloz|ráfaga', 'fast'],
    ['alcance|largo|lejos|brazos', 'reach'], ['orbe|proyectil|lanzas|dardo|bumer|cuchillo|misil|runa|onda|puño|gota|bala', 'multi'],
    ['crít', 'crosshair'], ['daño|fuerte|potente|pesado|filo|afilad', 'sword'], ['velocidad|pies|correr', 'boot']];
  for (const [re, k] of rules) if (new RegExp(re).test(d)) return k;
  return 'star';
}
const ICON_COLOR = { sword: '#f87171', burst: '#f87171', crosshair: '#f87171', bomb: '#fb923c', flame: '#fb923c', bolt: '#facc15', pierce: '#f87171', multi: '#f87171',
  heart: '#4ade80', heartplus: '#4ade80', drop: '#a3e635', boot: '#38bdf8', fast: '#38bdf8', reach: '#38bdf8', hourglass: '#c084fc', book: '#c084fc',
  star: '#facc15', magnet: '#c084fc', snow: '#7dd3fc', shield: '#93c5fd', clones: '#c084fc', reload: '#c084fc', ammo: '#fde68a' };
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
function iconCanvas(k, col, gold) {
  const key = k + col + (gold ? 'g' : '');
  if (iconCache.has(key)) return iconCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = 96;
  withCtx(c.getContext('2d'), () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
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
  const sz = 26, gap = 4, maxW = Math.max(sz, VW - 560), perRow = Math.max(1, Math.floor((maxW + gap) / (sz + gap)));
  const rows = Math.ceil(list.length / perRow);
  list.forEach(([name, u], i) => {
    const row = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, list.length - row * perRow);
    const x = VW / 2 - (inRow * (sz + gap) - gap) / 2 + col * (sz + gap), y = VH - 14 - (rows - row) * (sz + gap);
    ctx.drawImage(iconCanvas(u.icon || 'star', u.ic || '#facc15', u.gold), x, y, sz, sz);
    if (u.n > 1) { ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'right'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(u.n, x + sz, y + sz); ctx.fillStyle = '#fff'; ctx.fillText(u.n, x + sz, y + sz); }
  });
}
function upgradesHtml() {
  const names = Object.keys(P.upgrades);
  if (!names.length) return 'Sin mejoras todavía.';
  return 'Mejoras: ' + names.map(n => {
    const u = P.upgrades[n];
    return `<span${u.color ? ` style="color:${u.color};border-color:${u.color}"` : ''}><img src="${iconUrl(u.icon || 'star', u.ic || '#facc15', u.gold)}" alt="">${n}${u.n > 1 ? ' ×' + u.n : ''}</span>`;
  }).join('');
}
function pauseGame() {
  if (state !== 'playing' || (game && game.lobby)) return;
  if (game.mode === 'hielo') { dhPause(); return; }   // el Reino Helado tiene su propia pausa
  state = 'paused';
  mouse.down = false; keys.clear();
  $('pauseList').innerHTML = `${P.c.name} · ${P.c.weapon} · Nivel ${P.level}<br>` + upgradesHtml();
  showOverlay('pause');
}
function resumeGame() { if (state !== 'paused') return; state = 'playing'; showOverlay(null); }
function showGameOver(quit) {
  const firstTrial=game.trial&&!game.rewarded;
  window.nexo?.reward();
  state = 'gameover';
  $('overTitle').textContent = quit ? 'Has salido de la partida' : 'Has caído';
  let earned = 0;
  if (!game.rewarded) { game.rewarded = true; earned = game.mode === 'lab' ? 0 : runCoins() - (stats.spent || 0); setCoins(getCoins() + earned); game.earned = earned; if (game.mode !== 'lab') achRunEnd(); } else earned = game.earned || 0;
  const bestKey = 'asedio_best_' + P.c.id, bestChar = parseFloat(store(bestKey) || '0');
  if (game.t > bestChar) store(bestKey, String(game.t));
  if (net.role === 'host' && players.length > 1) { netSend({ k: 'over', t: game.t, w: game.wave, kl: stats.kills, b: stats.bosses }); for (const g of net.peers) g.char = null; players = players.filter(q => q === me); }
  const best = parseFloat(store('asedio_mejor') || '0');
  const record = game.t > best;
  if (record) store('asedio_mejor', String(game.t));
  $('recordText').textContent = record ? '¡Nuevo récord!' : `Récord: ${fmtTime(best)}`;
  const rows = [
    ['Personaje', P.c.name], ['Modo', game.trial?Retos.defs[game.trial.i][0]:game.ruta ? 'Expedición' : (MODES[game.mode] || MODES.normal).name], ['Tiempo', fmtTime(game.t)],
    ['Oleada', game.wave], ['Nivel', P.level],
    ['Enemigos eliminados', stats.kills], ['Jefes derrotados', stats.bosses],
    ['Daño total', Math.round(stats.damage).toLocaleString('es-ES')], ['Golpe más fuerte', Math.round(stats.maxHit)],
    ['Críticos', stats.crits], ['Rayos caídos', stats.bolts],
    ['Habilidad usada', stats.abilities + ' veces'], ['Ultis lanzadas', P.ults],
    ['Objetos recogidos', stats.items], ['Mapa', BIOMES[curBiome].name],
    ['Mejor tiempo con ' + P.c.name, fmtTime(Math.max(bestChar, game.t))], ['Monedas totales', getCoins()],
  ];
  if (P.c.kind === 'strum') rows.push(['«¡Perfecto!»', stats.perfects], ['Mejor combo', P.bestCombo]);
  if(firstTrial)Retos.record();
  $('overStats').innerHTML = rows.map(r => `<div>${r[0]} <b>${r[1]}</b></div>`).join('');
  $('overList').innerHTML = `<div class="earn">+${earned} monedas (enemigos, oleadas, jefes y tiempo)</div>` + upgradesHtml();
  showOverlay('over');
}
function openOptions() {
  $('optVol').value = OPT.vol; $('optShake').value = String(OPT.shake); $('optVoices').value = OPT.voices === 0 || OPT.voices === false ? '0' : '1'; $('optNums').value = OPT.nums; $('optDiff').value = OPT.diff; $('optDark').value = String(OPT.dark); $('optFx').value = OPT.fx || 'alto';
  openPanel('options');
}
$('btnOptions').addEventListener('click', openOptions);
for (const [id, key, num] of [['optVol', 'vol', true], ['optVoices', 'voices', true], ['optShake', 'shake', true], ['optNums', 'nums', false], ['optDiff', 'diff', false], ['optDark', 'dark', true], ['optFx', 'fx', false]]) {
  $(id).addEventListener('input', () => { OPT[key] = num ? parseFloat($(id).value) : $(id).value; saveOpt(); if (key === 'vol') sfx('pickup'); });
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
$('btnQuit').addEventListener('click', () => { if (game && P && !game.rewarded) showGameOver(true); else goMenu(); });
$('btnAgain').addEventListener('click', () => game.trial?Retos.launch(game.trial.i):game.ruta?nexo.retry():newGame(lastCharIdx));
$('btnMenu').addEventListener('click', goMenu);

// =============================================================== controles
window.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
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
    if (e.code === 'KeyT' && !e.repeat && tuto && game.lobby) { tutoEnd(); addText(me.x, me.y - 50, 'Tutorial saltado (puedes repetirlo en Ajustes)', '#94a3b8', 14, true, 1.6); }
    if (e.code === 'KeyC' && !e.repeat) { if (P && P.c.id === 'espina' && state === 'playing') toolWheel = { x: VW / 2, y: VH / 2, t0: performance.now() }; else useSecond(); }
    if (e.code === 'KeyP' && !e.repeat) toggleAutoAim();
    if (e.code === 'KeyL' && !e.repeat && P.autoAim) autoFire(true);
    if (e.code === 'Escape') { if (game.inspect) { goMenu(); return; } if ($('forge').classList.contains('show')) closeForge(); else pauseGame(); }
    if(e.code==='KeyI'&&game.inspect&&Entornos.themes[curBiome]&&!e.repeat)Taller.original=!Taller.original;
    if (e.code === 'Tab' && game.inspect) { Taller.original=false;const i = MAP_KEYS.indexOf(curBiome), n = MAP_KEYS.length; travelTo(MAP_KEYS[(i + (e.shiftKey ? n - 1 : 1)) % n]); }
  } else if (state === 'forge') {
    if (e.code === 'Escape') closeForge();
  } else if (state === 'paused') {
    if (e.code === 'Escape') resumeGame();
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
    if (num !== undefined && !e.repeat && num < CHARS.length) { showDetail(num); $('detail').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat && $('btnPlay') && !$('btnPlay').disabled) $('btnPlay').click();
  } else if (state === 'gameover') {
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) game.trial?Retos.launch(game.trial.i):game.ruta?nexo.retry():newGame(lastCharIdx);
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
  keys.delete(e.code);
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
window.addEventListener('blur', () => { closeEmoteWheel(false); toolWheel = null; keys.clear(); mouse.down = false; if (!netOn()) pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !netOn()) pauseGame(); });

// =============================================================== utilidades de juego
function updateCam(dt) {
  const tx = VW >= WORLD.w ? (WORLD.w - VW) / 2 : clamp(P.x - VW / 2, 0, WORLD.w - VW);
  const ty = VH >= WORLD.h ? (WORLD.h - VH) / 2 : clamp(P.y - VH / 2, 0, WORLD.h - VH);
  if (!dt) { cam.x = tx; cam.y = ty; return; }
  const k = 1 - Math.exp(-dt * 12);      // la cámara sigue al jugador con suavidad
  const lean = curBiome === 'barco' && game ? (game.tilt || 0) * 130 : 0;   // con el barco inclinado, la cámara cae hacia ese lado
  cam.x += (tx + lean - cam.x) * k; cam.y += (ty - cam.y) * k;
}
function mouseWorld() { return { x: mouse.x + cam.x, y: mouse.y + cam.y }; }
function onScreen(e, pad) { pad = pad || 40; return e.x > cam.x - pad && e.x < cam.x + VW + pad && e.y > cam.y - pad && e.y < cam.y + VH + pad; }
// cura a todos los jugadores (y aliados) de alrededor: n fijo + frac de su vida máxima
function healAround(x, y, R, n, col, frac) {
  for (const Q of players) if (!Q.dead && d2(Q.x, Q.y, x, y) < R * R) asP(Q, () => heal(n + (frac || 0) * Q.maxHp));
  for (const a of allies) if (a.hp > 0 && a.maxHp && d2(a.x, a.y, x, y) < R * R) a.hp = Math.min(a.maxHp, a.hp + n + (frac || 0) * a.maxHp);
  if (col) { rings.push({ x, y, r: 0, max: R, t: 0, life: 0.45, color: col }); for (let k = 0; k < 10; k++) { const a = Math.random() * TAU, d = Math.random() * R * 0.8; particles.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: 0, vy: -50, t: 0, life: 0.8, color: '#4ade80', size: 4 }); } }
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
  if (P.c.id === 'medico') { if (P.uber > 0) { P.uber -= dt; if (P.kritzUber) { P.bDmg = Math.max(P.bDmg || 0, 0.3); if (!self && T) T.bDmg = Math.max(T.bDmg || 0, 0.3); } if (!self && T) T.shield = Math.max(T.shield || 0, Math.min(P.uber, 0.3)); if (P.uber < 0) P.uber = 0; } }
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
  for (let k = 0; k < 3; k++) rings.push({ x: lead.x, y: lead.y, r: 0, max: 220 - k * 50, t: 0, life: 0.5 + k * 0.1, color: k % 2 ? '#fff' : FUS_INFO[kind].col });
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
    later(0.7, () => { explosionAt(t.x, t.y, 1100 * P.wDmg, 420, '#a78bfa'); for (let k = 0; k < 6; k++) rings.push({ x: t.x, y: t.y, r: 0, max: 420 - k * 50, t: 0, life: 0.6 + k * 0.08, color: ['#f87171', '#fb923c', '#fde047', '#4ade80', '#60a5fa', '#c084fc'][k] }); game.shake = 30; game.flash = 0.6; });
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
  ctx.strokeStyle = F.col; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -game.t * 30; ctx.beginPath(); ctx.moveTo(me.x - cx, me.y - cy); ctx.lineTo(Q.x - cx, Q.y - cy); ctx.stroke(); ctx.setLineDash([]);
}
function drawHealBeams(cx, cy) {
  drawFusionHints(cx, cy);
  for (const Q of players) {   // auras: canción de Lúcio y reagrupaos de Brigitte
    if (Q.dead) continue;
    if (Q.c.id === 'ritmo') { const R = 280 * (Q.songR || 1) * (Q.amp > 0 ? 1.3 : 1), col = Q.song === 1 ? '250,204,21' : '74,222,128', x = Q.x - cx, y = Q.y - cy;
      ctx.save(); ctx.strokeStyle = `rgba(${col},.35)`; ctx.lineWidth = 2; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -game.t * 40; circle(x, y, R); ctx.stroke(); ctx.setLineDash([]);
      for (let k = 0; k < 3; k++) { const ph = (game.t * 0.9 + k / 3) % 1; ctx.strokeStyle = `rgba(${col},${0.4 * (1 - ph)})`; ctx.lineWidth = 3; circle(x, y, R * ph); ctx.stroke(); }
      for (const T of players) if (!T.dead && T !== Q && d2(T.x, T.y, Q.x, Q.y) < R * R) { ctx.fillStyle = `rgba(${col},.8)`; ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♪', T.x - cx + Math.sin(game.t * 4) * 8, T.y - cy - T.r - 10 - ((game.t * 30) % 14)); }
      ctx.restore(); }
    // Enten: los peces del Pez dorado y los espejos del Espejo carmesí los dibuja 92-enten.js
    if (Q.think > 0 || Q.r100 > 0) {   // el aura de Vegeta la dibuja 88-vegeta.js y la de Broly 50-broly.js
      const x = Q.x - cx, y = Q.y - cy, col = Q.think > 0 ? '217,119,87' : Q.lssj > 0 ? '74,222,128' : Q.r100 > 0 ? '249,168,212' : '56,189,248', R = Q.r * (Q.lssj > 0 ? 2.4 : 2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const aa = k * TAU / 7 + game.t * 2, fl = 0.8 + 0.3 * Math.sin(game.t * 12 + k * 2); ctx.fillStyle = `rgba(${col},.22)`; ctx.beginPath(); ctx.moveTo(x + Math.cos(aa - 0.4) * Q.r, y + Math.sin(aa - 0.4) * Q.r); ctx.lineTo(x + Math.cos(aa) * R * fl, y + Math.sin(aa) * R * fl); ctx.lineTo(x + Math.cos(aa + 0.4) * Q.r, y + Math.sin(aa + 0.4) * Q.r); ctx.fill(); }
      ctx.fillStyle = `rgba(${col},.15)`; circle(x, y, Q.r * 1.5); ctx.fill(); ctx.restore();
      if (Q.r100 > 0) { ctx.fillStyle = '#f9a8d4'; ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('100 %', x, y - Q.r * 2.3); } }
    if (Q.c.id === 'subaru' && Q.parryT > 0) { const x = Q.x - cx, y = Q.y - cy; ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); circle(x, y, Q.r + 10 + Math.sin(game.t * 20) * 2); ctx.stroke(); ctx.restore(); }
    if (Q.c.id === 'escudera' && Q.rally > 0) { const x = Q.x - cx, y = Q.y - cy; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.1 * Math.sin(game.t * 6); ctx.fillStyle = '#fbbf24'; circle(x, y, Q.r + 14); ctx.fill(); ctx.globalAlpha = 0.3; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; circle(x, y, 400); ctx.stroke(); ctx.restore(); }
  }
  for (const Q of players) {
    if (!Q.dead && Q.beamAlly) { const sx = Q.x - cx, sy = Q.y - cy, tx = Q.beamAlly[0] - cx, ty = Q.beamAlly[1] - cy, col = Q.c.id === 'angel' ? '#fde047' : '#ef4444'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[12, 0.18], [6, 0.4], [2.5, 0.95]]) { ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + tx) / 2 + Math.sin(game.t * 5) * 14, (sy + ty) / 2, tx, ty); ctx.stroke(); } ctx.restore(); }
    if (Q.dead || (Q.c.id !== 'angel' && Q.c.id !== 'medico') || !Q.beamTs) continue;
    const ang = Q.c.id === 'angel', sx = Q.x - cx + Math.cos(Q.angle) * 18, sy = Q.y - cy + Math.sin(Q.angle) * 18;
    for (const ti of Q.beamTs) {
      const T = ti < 0 ? Q : players.find(o => o.idx === ti); if (!T || T.dead) continue;
      const col = ang ? (Q.beamDmgMode && T === players.find(o => o.idx === Q.beamIdx) ? '#60a5fa' : '#fde047') : (Q.uber > 0 ? '#fde68a' : '#ef4444');
      const tx = T.x - cx, ty = T.y - cy;
      if (ang) { drawAgBeam(Q, T, sx, sy, tx, ty, col === '#60a5fa'); continue; }   // 65-angel.js
      drawMdBeam(Q, T, sx, sy, tx, ty); continue;   // pistola de curación del Médico (66-medico.js)
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (T === Q) {   // rayo sobre uno mismo: anillo que gira
        ctx.strokeStyle = col; ctx.globalAlpha = 0.55; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tx, ty, Q.r + 10, game.t * 4, game.t * 4 + Math.PI * 1.4); ctx.stroke();
        ctx.globalAlpha = 0.25; ctx.fillStyle = col; circle(tx, ty, Q.r + 6); ctx.fill(); ctx.restore(); continue;
      }
      const mx = (sx + tx) / 2 + Math.sin(game.t * 5) * 14, my = (sy + ty) / 2 + Math.cos(game.t * 4) * 14;
      for (const [w, a] of [[12, 0.18], [6, 0.4], [2.5, 0.95]]) { ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke(); }
      for (let k = 0; k < 5; k++) { const f = ((game.t * 1.6 + k / 5) % 1), px = (1 - f) * (1 - f) * sx + 2 * (1 - f) * f * mx + f * f * tx, py = (1 - f) * (1 - f) * sy + 2 * (1 - f) * f * my + f * f * ty; ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff'; circle(px, py, 3); ctx.fill(); }
      ctx.globalAlpha = 0.35; ctx.fillStyle = col; circle(tx, ty, T.r + 8); ctx.fill();
      ctx.restore();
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
  if (texts.length > 170) texts.shift();
  texts.push({ x, y, txt: String(txt), color, size: size || 13, bold: !!bold, t: 0, life: life || 0.8 });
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
  Bocas.bind(b);
  bullets.push(b);
  return b;
}

