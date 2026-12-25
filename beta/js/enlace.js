'use strict';
// =============================================================== enlace (beta): que la conexión aguante
// Lo que rodea a 15-online.js para que nadie se quede colgado:
//   · Enlace.toca(g)    ha llegado algo (g = invitado, en el anfitrión). Si pasan CORTE ms sin noticias, esa conexión se da por perdida
//   · en otra pestaña   el navegador deja de pintar y la partida se paraba para todos: el anfitrión sigue simulando con el reloj de un hilo aparte
//   · código            si el servidor de códigos se corta un momento, el anfitrión vuelve a apuntarse con el mismo código
//   · versión           dos copias distintas del juego (el .exe de antes y la web de ahora) no se entienden: se avisa en vez de entrar
const Enlace = (() => {
  const CORTE = 12000, AVISO = 2500, RAPIDO = 4000, ahora = () => performance.now();
  const version = (() => { let h = 2166136261; for (const ch of 'r3|' + CHARS.filter(c => !c.fijo).map(c => c.id).join()) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0).toString(36); })();   // cambia sola si cambia la lista de personajes; «r3» se sube a mano si cambia lo que se mandan
  const OTRA = 'Tu amigo y tú tenéis copias distintas del juego. Abrid los dos la misma: en este panel tiene que saliros la misma versión.';
  { const el = $('netVer'); if (el) el.textContent = version.toUpperCase(); }
  let ult = 0, tic = ahora();
  const toca = (g, rapido) => { const t = ahora(); if (g) { g.vio = t; if (rapido) g.vioF = t; } else { ult = t; if (rapido) net.vioF = t; } };
  const cierra = c => { try { if (c) c.close(); } catch (e) {} };
  function suelta() { const p = net.peer, c = net.conn, f = net.fast; net.peer = net.conn = net.fast = null; net.role = null; net.hola = false; cierra(f); cierra(c); try { if (p) p.destroy(); } catch (e) {} }
  // el invitado se queda sin anfitrión, o no le dejan entrar: vuelve a su base
  function fuera(motivo, sub) {
    if (net.role !== 'guest') return; const dentro = state === 'netguest' || !!net.finG; net.finG = 0; net.colaG = null; suelta(); net.joinErr = motivo; netStatus(motivo);
    if (lobbyAnim && lobbyAnim.phase === 'tp') { lobbyAnim.phase = 'wait'; lobbyAnim.t = 0; }   // estaba a punto de cruzar: la máquina se abre y lo cuenta
    if (dentro) { showOverlay(null); lobbyPanel = null; newGame(lastCharIdx, true); banner('Has vuelto a tu base', sub || motivo); }
  }
  function quita(g, motivo) {   // el anfitrión da por perdido a un invitado
    if (!net.peers.includes(g)) return; net.peers = net.peers.filter(q => q !== g); removeGuest(g.idx); cierra(g.fast); cierra(g.conn); hostStatus(motivo || `El jugador ${g.idx + 1} se ha desconectado.`);
  }
  function otraCopia(g) { quita(g, 'Un amigo ha intentado entrar con otra copia del juego. Usad los dos la misma.'); banner('Tu amigo tiene otra copia del juego', 'Abrid los dos la misma versión'); }
  function apunta(peer) {   // el código vale mientras el anfitrión esté apuntado en el servidor: si se corta, vuelve a apuntarse
    let n = 0, reloj = 0; const otra = () => { reloj = 0; if (net.peer !== peer || peer.destroyed || !peer.disconnected) return; n++; try { peer.reconnect(); } catch (e) {} };
    peer.on('open', () => { n = 0; }); peer.on('disconnected', () => { if (!reloj) reloj = setTimeout(otra, Math.min(15000, 1000 + 2000 * n)); });
  }
  setInterval(() => {
    const t = ahora(), hueco = t - tic; tic = t;
    if (hueco > 4000) { ult = t; net.vioF = t; for (const g of net.peers) g.vio = g.vioF = t; return; }   // el que se había parado era este equipo: cuenta nueva
    if (net.role === 'host') for (const g of net.peers.slice()) {
      if (g.vio && t - g.vio > CORTE) quita(g);
      else if (g.fast && g.vioF && t - g.vioF > RAPIDO && t - g.vio < RAPIDO) { const f = g.fast; g.fast = null; cierra(f); }
    } else if (net.role === 'guest' && net.conn && net.hola) {
      if (state === 'netguest' && game.waiting && !net.espera) {   // pidió entrar y no le abren: lo vuelve a pedir, y si no hay manera, a su base
        if (t - net.tJoin > 20000) { fuera('Tu amigo no te ha abierto la puerta. Que genere otro código y probad otra vez.'); return; }
        if (t - net.tPide > 4000) { net.tPide = t; netSend({ k: 'join', c: net.cJoin, ci: CHARS[net.cJoin].id, v: version, vw: VW, vh: VH, sk: skJoinTag(net.cJoin), eco: Eco.para(CHARS[net.cJoin]) }); }
      }
      if (t - ult > CORTE) fuera('Se ha perdido la conexión con tu amigo.');
      else if (net.fast) { if (t - net.vioF > RAPIDO) { const f = net.fast; net.fast = null; cierra(f); } else if (t - net.vioF > 1500) sendRaw(net.conn, { k: 'pi', t }); }   // el canal rápido no contesta: se sigue por el normal
    }
  }, 1000);
  // el que se va avisa: si no, los demás tardarían en enterarse
  window.addEventListener('pagehide', () => { try { if (net.role === 'host') netSend({ k: 'adios' }); else if (net.role === 'guest') netSend({ k: 'leave' }); } catch (e) {} });
  // mientras espera a que le abran, puede volverse: Esc, o un toque en el móvil
  const vuelve = e => { if (Rescate.on || !(state === 'netguest' && game.waiting || net.finG === 1) || (e.type === 'keydown' ? e.code !== 'Escape' : !/Toca/.test(net.waitMsg || '') || document.querySelector('.overlay.show'))) return; e.stopImmediatePropagation(); if (net.finG) vete(); else leaveFriend(); };
  window.addEventListener('keydown', vuelve, true); window.addEventListener('touchstart', vuelve, true);
  // ---------- lo que el invitado puede hacer por su cuenta: irse en mitad de la partida, o al acabar sin esperar a nadie
  const paga = (kl, w, t) => Math.floor((kl || 0) * .8 + w * 15 + t / 3);
  function pausa() { if (state !== 'netguest' || game.waiting) return; mouse.down = false; keys.clear(); Paneles.pausa(me, game.lobby ? 'Estás en la base de tu amigo.' : 'Estás en la partida de tu amigo: no se para mientras miras esto.'); $('btnQuit').textContent = 'Salir y volver a mi base'; showOverlay('pause'); }
  function sale() { if (state !== 'netguest') return; let got = 0; if (!game.lobby && !game.waiting) { got = Math.floor(paga(stats.kills, game.wave, game.t) * Math.min(1, (ahora() - (net.tDentro || 0)) / 1000 / Math.max(1, game.t)));   // solo por el rato que ha estado
      setCoins(getCoins() + got); } leaveFriend(); if (got) addText(me.x, me.y - 78, `+${got} monedas`, '#facc15', 17, true, 2.6); }
  const vete = () => { const f = () => { net.finG = 0; net.colaG = null; leaveFriend(); lobbyAnim = null; }; net.finG = 3; Rescate.va(f); };   // el invitado se vuelve a su base por su cuenta, también en la nave
  // el invitado al acabar la partida: la misma escena y el mismo panel que el anfitrión. Su sitio en la próxima ya queda pedido
  function fin(m, got) {
    const c = CHARS[lastCharIdx]; net.finG = 1; net.colaG = null; net.cJoin = lastCharIdx; net.espera = 0; netSend({ k: 'join', c: lastCharIdx, ci: c.id, v: version, vw: VW, vh: VH, sk: skJoinTag(lastCharIdx), eco: Eco.para(c) });
    if (m.sg) Baldosas.trae(m.sg); mouse.down = false; keys.clear(); state = 'gameover'; game.shake = 0; Caida.tumba(players); Caida.guarda(); $('btnAgain').textContent = 'Seguir con mi amigo'; $('btnMenu').textContent = 'Volver a mi base'; net.waitMsg = 'La nave llegará cuando tu amigo elija a dónde ir. ' + (MOBILE ? 'Toca la pantalla para volver a tu base.' : 'Pulsa Esc para volver a tu base.');
    Caida.panelFinal({ quit: !me.dead, t: m.t, record: false, mejor: fmtTime(Math.max(m.t, parseFloat(store('asedio_mejor') || '0'))), modo: (MODES[m.md] || MODES.normal).name, mapa: BIOMES[curBiome].name, sig: m.sg && BIOMES[m.sg].name, ganas: got, total: getCoins(), mejoras: Object.keys(me.upgrades || {}).length ? upgradesHtml().replace('Mejoras: ', '') : '', mas: [['Nivel', me.level]], grandes: [['Oleada', m.w, ['shield', '#6fb7ff']], ['Enemigos', m.kl || 0, ['sword', '#ff7a5c']], ['Jefes', m.b || 0, ['star', '#ffcf4a']]] });
    if (!me.dead) $('overTitle').textContent = 'La partida ha terminado'; showOverlay('over');
  }
  function espera() { if (net.finG) { showOverlay(null); return; } showOverlay(null); net.waitMsg = 'Esperando a que tu amigo vuelva a la base o empiece otra partida. ' + (MOBILE ? 'Toca la pantalla para volver a la tuya.' : 'Pulsa Esc para volver a la tuya.'); }
  function final(m, got, S, nivel) {   // la misma pantalla que ve el anfitrión; en cuanto él sigue, se quita sola
    espera(); Caida.guarda(); $('overTitle').textContent = 'La partida ha terminado'; $('recordText').textContent = '';
    $('overStats').innerHTML = [['Personaje', me.c.name], ['Nivel', nivel], ['Tiempo', fmtTime(m.t)], ['Oleada', m.w], ['Enemigos eliminados', m.kl || 0], ['Jefes derrotados', m.b || 0]].map(r => `<div>${r[0]} <b>${r[1]}</b></div>`).join('');
    $('overList').innerHTML = `<div class="earn">+${got} monedas</div>Cuando tu amigo vuelva a la base o empiece otra, entrarás con él.`; $('btnAgain').textContent = 'Esperar a mi amigo'; $('btnMenu').textContent = 'Volver a mi base'; showOverlay('over');
  }
  // ---------- anfitrión en otra pestaña o con la ventana tapada
  let hilo = null, paso = 0;
  const hace = () => document.hidden && net.role === 'host' && netOn() && players.length > 1;
  function tic2() {
    if (!hace()) { para(); return; } const t = ahora(), dt = Math.min(.05, (t - paso) / 1000); if (dt <= 0) return; paso = t; lastT = t;
    try { if (state === 'playing') update(dt); else if (state === 'dead') { updateEffects(dt); game.deathT -= dt; if (game.deathT <= 0) showGameOver(); } if (game && state !== 'menu' && state !== 'gameover') netHostTick(dt); } catch (e) { console.error(e); }
  }
  function para() { if (!hilo) return; if (hilo.terminate) hilo.terminate(); else clearInterval(hilo.id); hilo = null; lastT = ahora(); }
  function arranca() {
    if (hilo || !hace()) return; paso = ahora();
    try { const u = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)'], { type: 'text/javascript' })); hilo = new Worker(u); hilo.onmessage = tic2; URL.revokeObjectURL(u); } catch (e) { hilo = { id: setInterval(tic2, 25) }; }
  }
  document.addEventListener('visibilitychange', () => document.hidden ? arranca() : para()); setInterval(arranca, 1000);
  // ---------- avisos en la pantalla del invitado
  function aviso() {
    if (state !== 'netguest' || game.waiting) return; const mudo = ahora() - ult > AVISO, s = mudo ? 'Sin señal de tu amigo… esperando' : net.pausa ? 'El anfitrión ha pausado la partida' : ''; if (!s) return;
    ctx.save(); ctx.font = 'bold 17px "Segoe UI", sans-serif'; const w = ctx.measureText(s).width + 48, y = Math.max(150, VH * .34); panel(VW / 2 - w / 2, y, w, 44); ctx.fillStyle = mudo ? '#fca5a5' : '#e9d5ff'; ctx.textAlign = 'center'; ctx.fillText(s, VW / 2, y + 28); ctx.restore();
  }
  return { fin, vete, pausa, sale, espera, final, version, OTRA, otraCopia, toca, suelta, fuera, quita, apunta, aviso };
})();
